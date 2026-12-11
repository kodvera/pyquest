# Rekabet Merkezi (Competitive Learning Hub) — sunucu sözleşmesi

Server: `server/migrations/002_competitive_hub.sql`, which runs after 001 (`server/supabase-schema.sql`).
XP catalog generator: `node server/gen-hub-catalog.js`. Static checks: `tests/hub-schema.test.js`.

**Contents:** 1. Deployment · 2. Calling convention · 3. RPCs · 4. XP table and caps · 5. Leagues and seasons ·
6. Rewards · 7. Rank change, highlighting, achievements · 8. Client sync rules · 9. Remaining cheating surface ·
10. File-ownership plan

## 1. Deployment

1. 001 is already applied on the live project. In the Supabase SQL Editor, paste the **whole** of
   `002_competitive_hub.sql` and run it. It is one transaction (`begin … commit`), it is idempotent, and it never deletes rows.
2. Whenever a lesson, boss or exam XP value changes in the app: run `node server/gen-hub-catalog.js`, then re-run 002.
   The catalog is upserted (`on conflict … do update`).
3. After 002, `submit_score`, `top_players` and `my_rank` are **revoked** from `anon`/`authenticated`. Their functions
   and the old columns (`xp_total`, `xp_day`, …) stay in place, unused. `delete_player` stays granted (redefined in 002 with the shared advisory lock), and every new table
   has `on delete cascade` to `players`, so "leave and delete my data" still removes everything.
4. Released 1.0.0 builds have no server config, so they are unaffected. The current branch's `leaderboard.js` calls the
   revoked functions and must move to this contract before release (piece A below).

### Canlı sunucu doğrulaması (live server check)

`npm run live:smoke` runs `scripts/live-smoke.js` against the server in `leaderboard-config.js`: it joins with a random
`TEST-e2e-xxxxxxx` nickname and an in-memory identity, checks `hub_state`, leaves with `delete_player`, confirms the record is gone,
and deletes itself in a `finally` if a step fails (it prints the nickname and `player_id` if even that fails). It also checks that no
request goes out before consent or after leaving, and that a network error on leave keeps the local identity. It never reads the
app's real storage. `npm run live:smoke -- --dry-run` prints the plan and sends no request. Run it by hand only; it is not in CI.

## 2. Calling convention

- `POST {url}/rest/v1/rpc/<name>`, JSON body with the named parameters below, headers exactly as in
  `leaderboard.js#rpc`. Every hub function is VOLATILE, so it must be called with POST (it may settle the week).
- Identity is the existing one: `pyquest_lb_v1 = { playerId, secret, nickname }`. `p_id` is the uuid and `p_secret`
  is 64 lowercase hex characters. Every player-specific call verifies `sha256(secret)`.
- Errors come back as HTTP 400 with `{"message": "<code>"}`:

| code | meaning | client action |
|---|---|---|
| `bad_identity` | malformed id/secret | treat local identity as corrupt; offer re-join |
| `not_joined` | no such player on server | offer re-join (server data was deleted) |
| `forbidden` | secret mismatch | same as `not_joined` |
| `bad_nickname` / `nickname_taken` | nickname rules (same as 001) | show message |
| `bad_cosmetic` | cosmetic id not `^[a-z0-9-]{1,40}$` | send `null` |
| `bad_values` | malformed `p_events` / `p_progress` / claim args | client bug: drop the request |
| `bad_scope` | `hub_leaderboard` scope not `all`/`week` | client bug |
| `bad_code` | friend code is not 8 Crockford base32 characters after normalising | show "invalid code" |
| `rate_limited` | write calls are less than 3 s apart, 30 new players per minute globally, 20 friend lookups per day, or the week-boundary race | retry after 3.5 s (friend lookups: tomorrow) |
| `no_reward` | no result row for that week | drop the pending claim |
| `server_busy` | 5 friend-code collisions in a row (practically never) | retry later |

- Every response except `hub_claim` and `hub_friend_*` also contains the clock:
  `server_time` (epoch ms), `week_start` (`YYYY-MM-DD`, Monday, UTC), `week_end` (epoch ms of next Monday 00:00 UTC),
  `season` (integer; season 1 = week starting 2026-11-30).
  **Countdown** = `week_end - (Date.now() + (server_time - localTimeWhenResponseArrived))`.
- Public player card (`card` below): `{ nickname, avatar, frame, title, level, xp, league }`.
  `xp` is server-verified all-time XP, `level = floor(xp/200)+1`, and `league` is 0..6.
  Responses **never** contain `player_id`, `secret_hash`, or another player's friend code (except friends you added yourself).

## 3. RPCs

The list below is machine-checked by `tests/hub-schema.test.js`: names, parameter order, grants.

```
hub_join(p_id uuid, p_secret text, p_nickname text, p_avatar text, p_frame text, p_title text, p_progress jsonb)
hub_report(p_id uuid, p_secret text, p_events jsonb)
hub_state(p_id uuid, p_secret text)
hub_leaderboard(p_scope text, p_limit int)
hub_claim(p_id uuid, p_secret text, p_week date, p_nonce uuid)
hub_friend_add(p_id uuid, p_secret text, p_code text)
hub_friend_remove(p_id uuid, p_secret text, p_code text)
hub_friends(p_id uuid, p_secret text)
delete_player(p_id uuid, p_secret text)
```

### hub_join — join, or update nickname/cosmetics (+ one-time backfill)

Creates the player if absent; otherwise verifies the secret and updates nickname/avatar/frame/title (write-rate-limited).
The first successful call per identity performs the **backfill** from `p_progress`:
`{ "lessons": [1, 2, 17], "exams": ["beginner"], "bosses": ["loop-dungeon"] }`, with at most 300 / 100 / 100 entries.
Send `p_progress` on every join (it is ignored after the first). An existing 001 player gets backfilled on their first hub_join.

```json
{ "ok": true, "created": true, "friend_code": "38FHEGDT", "xp": 6000, "level": 31, "league": 0,
  "backfill": { "xp": 6000, "items": 62 },   // null when already backfilled earlier
  "server_time": 0, "week_start": "2026-11-30", "week_end": 0, "season": 1 }
```

### hub_report — report learning activities (never XP numbers)

`p_events`: 1–20 objects, processed in order: `{ "kind": "lesson"|"exam"|"boss"|"review", "ref": "<id>", "assist": 0..3 }`.
`ref` is the lesson id (number or string), the chapter id (exam), the boss id, or the lesson id (review).
`assist` is lessons only; it is `readStudyState(id).assist`, and XP = `round(base × [1, 1, 0.8, 0.4][assist])`,
the same as `PyQuestPractice.xpFor`.

```json
{ "results": [ { "i": 0, "status": "awarded", "xp": 50, "weekly": true } ],
  "xp": 132, "level": 1, "league": 0, "week_xp": 132, ...clock }
```

| status | meaning | queue action |
|---|---|---|
| `awarded` | XP granted (`weekly` false once the day's weekly cap was crossed) | remove |
| `duplicate` | this activity was already rewarded (or the lesson was already reviewed today) | remove |
| `unknown` | id not in the server catalog (old or new app version) | remove |
| `invalid` | malformed element | remove |
| `locked` | requirements missing (exam/boss: all chapter lessons; review: lesson not completed) | keep; drop after 7 days |
| `capped` | daily cap reached | keep; retry after next 00:00 UTC |

### hub_state — me, my league table, pending rewards

```json
{ "me": { ...card, "rank": 2, "change": 1, "best_rank": 2, "lessons": 3, "py_lessons": 3, "bosses": 0,
          "streak": 1, "week_xp": 132, "friend_code": "T8BE5N5V" },
  "league": { "tier": 0, "size": 6, "place": 1, "promote": 2, "demote": 0, "promote_min_xp": 100,
              "rows": [ { ...card, "place": 1, "week_xp": 132, "me": true } ] },   // top 50 of my league this week
  "rewards": [ { "week_start": "2026-11-23", "league_before": 0, "league_after": 1, "outcome": "promoted",
                 "place": 1, "group_size": 6, "xp": 500, "coins": 120,
                 "items": ["badge-league-silver", "title-weekly-champion"] } ],     // unclaimed, newest first, max 10
  "last_result": { "week_start": "...", "league_before": 0, "league_after": 1, "outcome": "promoted",
                   "place": 1, "group_size": 6, "xp": 500, "claimed": false },     // or null
  ...clock }
```

`rank`, `change`, `place` and `last_result` may be `null`. `streak` counts consecutive UTC days with a live awarded
activity, ending today or yesterday (backfill does not count). Read calls are not rate-limited.

### hub_leaderboard — public (no identity)

`p_scope`: `"all"` (all-time server XP) or `"week"` (this week's XP, all leagues). `p_limit`: 1–100, default 50.

```json
{ "scope": "all",
  "rows": [ { ...card, "place": 1, "change": 0, "week_xp": null } ],   // week scope: change null, week_xp set
  "champions": { "week_start": "2026-11-23", "rows": [ { ...card, "league": 0, "week_xp": 500 } ] },  // place 1 of each league in the week right before the current one; week_start null and rows [] if that week has no results
  ...clock }
```

### hub_claim — weekly reward, once

`p_nonce`: a uuid the client creates and **persists before** calling (see §8).

```json
{ "week_start": "2026-11-23", "grant": true, "coins": 120, "items": ["badge-league-silver"] }
```

`grant: true` means this nonce owns the claim (first call, or a retry with the same nonce). `grant: false` means
the reward was claimed with a different nonce, so do not grant it.

### hub_friend_add / hub_friend_remove / hub_friends

The code is normalised server-side: case-insensitive, `-` and spaces ignored, O→0, I/L→1. Display it as `XXXX-XXXX`.

- `hub_friend_add` → `{ "status": "added"|"already"|"self"|"limit"|"not_found", "friend": { ...card, "friend_code" } }`.
  There is no `friend` when the status is `not_found`.
- `hub_friend_remove` → `{ "removed": true|false }`.
- `hub_friends` → `{ "rows": [ { ...card, "place", "week_xp", "friend_code", "me" } ], ...clock }`. The rows are me
  plus the people I added, sorted by this week's XP, then all-time XP.

Friendship is one-way ("following"): the other person is not notified and does not see you. The limit is 50 friends.
Lookups are capped at 20 per player per UTC day, and failed lookups count. The counter is committed without
raising, so it cannot be rolled back. The code space is 32⁸ ≈ 1.1·10¹², with 40 random bits from `gen_random_uuid`.

## 4. XP table and caps (server is authoritative)

| activity | XP | rule |
|---|---|---|
| lesson | catalog `xp` (50–300, same as `lessons*.js`) × assist factor | once per lesson, ever |
| chapter exam | 150 (`EXAM_XP`) | once per chapter; all lessons of that chapter must be in the ledger |
| boss first win | boss `xp` (150–300, `bosses.js`) | once per boss; all lessons of the boss chapters must be in the ledger |
| review (correct answer) | 10 (`REVIEW_XP`) | lesson must be completed; once per lesson per UTC day; max 20 per day |
| backfill (first join) | catalog XP, **total capped at 6000** | all-time only, never weekly or league; does not count for the streak |

Not counted on the server (local only): mini games, daily quest XP, chest/achievement coins. These are either derived from the
activities above or not verifiable as learning. Local XP and server XP will therefore differ; the hub always shows server XP.

Daily caps (UTC day, live activities only): **30** lesson/exam/boss awards and **20** reviews. Weekly credit stops once the day's
weekly XP reaches **1500** (the activity that crosses the line still counts weekly); later activities still give all-time XP.
Write calls (`hub_join`, `hub_report`, `hub_friend_*`) must be at least 3 s apart per player.

## 5. Leagues and seasons

| tier | id | name TR / EN |
|---|---|---|
| 0 | bronze | Bronz / Bronze |
| 1 | silver | Gümüş / Silver |
| 2 | gold | Altın / Gold |
| 3 | platinum | Platin / Platinum |
| 4 | diamond | Elmas / Diamond |
| 5 | master | Usta / Master |
| 6 | grandmaster | Büyük Usta / Grandmaster |

- A season is one week, from Monday 00:00 UTC to the next Monday 00:00 UTC.
- Weekly competition happens within the player's league. Each league is a single group (shortcut: no cohorts; split into groups of 30
  if a league passes about 1000 weekly players). Only players with weekly XP above 0 take part. The order is weekly XP desc, then whoever reached it first.
- At settlement, with n participants in a league:
  - Promote: the top `ceil(0.2·n)`, if the tier is below 6 **and** weekly XP is at least 100. A lone active player therefore climbs one tier per active week.
  - Demote: the bottom `floor(0.2·n)`, only if the tier is above 0 **and** n ≥ 5. Small groups never demote.
  - Inactive players (no weekly XP) keep their league and get no result row and no reward.
- Settlement needs no cron. Every hub call first runs `pq_settle_due()`: if a past week in `pq_seasons` is unsettled, it takes advisory lock
  735001 (exclusive), settles the weeks in order, and marks them `settled_at`. Results go in with `on conflict do nothing`, under a recheck while
  locked. Writers hold the same lock shared while writing weekly XP, so no XP can land in a week that is being settled. The `rate_limited` guard covers
  transactions that straddle Monday 00:00. Lock order is always advisory lock first, then row locks, so these locks cannot deadlock each other. Own-row locks are `FOR NO KEY UPDATE`, which does not conflict with the `KEY SHARE` lock taken by `pq_friends` FK checks. `delete_player` is redefined in 002 (same signature, behaviour and grants) to take the advisory lock shared, so a delete cannot race settlement. If 001 is re-run, re-run 002 afterwards.
- Champions: place 1 of each league of the previous week only (`hub_leaderboard.champions`; empty when nobody played last week), plus the `title-weekly-champion` item when n ≥ 3.

## 6. Rewards (granted locally only from a `hub_claim` response with `grant: true`)

| condition | PyCoin | item |
|---|---|---|
| took part (by league before settlement) | 20 / 30 / 40 / 60 / 80 / 110 / 150 for tiers 0–6 | — |
| place 1 / 2 / 3, only if n ≥ 3 | +100 / +60 / +30 | — |
| promoted to tier t | — | `badge-league-<id of t>` |
| place 1 and n ≥ 3 | — | `title-weekly-champion` |

**New catalog ids the catalog owner must add to `catalog.js`** (none exist yet; the test checks this list against SQL):

- `badge-league-silver`
- `badge-league-gold`
- `badge-league-platinum`
- `badge-league-diamond`
- `badge-league-master`
- `badge-league-grandmaster`
- `title-weekly-champion`

Use a **new `source: 'league'`**, not `'quest'`: `quests.js:321` hands out every non-badge `source: 'quest'` item as a quest-streak
reward. `shop.js` (isForSale) already refuses non-`shop` sources. `profile.js#unlockInfo` needs a `'league'` branch, which belongs to piece C.
Grant with `PyQuestEconomy.addCoins(coins, 'league')` and `PyQuestEconomy.grant(id, 'league')` (grant is idempotent per item).

## 7. Rank change, highlighting, achievements

- Rank change is computed on the server. The first hub call of each UTC day snapshots everyone's all-time rank (`snap_rank`, and `best_rank = min`).
  `change = snap_rank - place`: positive means moved up since 00:00 UTC, `null` means new today. Show ▲n / ▼n / "yeni".
  The league table shows the promotion and demotion zones instead (`promote` / `demote` counts).
- Highlight "me" with `league.rows[].me` and `hub_friends.rows[].me`. In `hub_leaderboard`, highlight the row whose `nickname` equals my nickname
  (case-insensitive unique). If I am outside the top N, append my own row from `hub_state.me.rank`.
- Podium: places 1–3 of `hub_leaderboard` rows.
- Achievements (`achievements.js`, local): "Top 10" unlocks when `me.best_rank <= 10` or `me.rank <= 10`. First lesson, streak and
  high score already exist or stay local.

## 8. Client sync rules

- No network at all unless the server is configured **and** the user joined. This is unchanged from 001.
- **Offline queue** `pyquest_hub_queue_v1`: an array of `{ kind, ref, assist?, at }`, max 200 entries (drop the oldest `review` first).
  - Enqueue on `pyquest:lesson-complete` (`lesson.id`, `assist`), the exam-passed event (chapter id), `pyquest:boss-defeated` with
    `firstTime: true` (`bossId`), and `pyquest:review` with `correct: true` (`lessonId`).
  - Enqueue even if not joined; send nothing until joined. On join, clear the queue, because backfill covers it.
- **Flush**: send the first ≤ 20 entries via `hub_report`, then apply the per-index statuses from the table in §3. On `rate_limited`, retry after 3.5 s.
  On `offline`/`timeout`/`http_5xx`, back off 30 s → 2 min → 10 min. Never run two flushes at once. Flush triggers: app start, after each enqueue
  (debounce 5 s), on `online`, and after the opening `hub_state`.
- Idempotency: the server dedupes by activity, so resending is always safe and nothing needs a client-side "sent" flag.
- **Claim**: before calling, persist `pyquest_hub_claims_v1[week_start] = { nonce, granted: false }`. On `grant: true` and `granted: false`:
  grant coins and items, then set `granted: true` (in that order, one synchronous block). On `grant: false`, mark it done without granting.
  On a network error, retry later with **the same nonce**. Never create a second nonce for a week that already has one.
- Cache public lists with a key per scope and week, like `pyquest_lb_cache_v1`. The countdown uses the server clock (§2).
- Backup files (`practice.js#buildBackup`) must keep excluding `pyquest_lb_v1`. The hub keys hold no secrets and may be backed up, but restoring
  `pyquest_hub_claims_v1` from an old backup is harmless, because the server refuses a foreign nonce.

## 9. Remaining cheating surface (be honest in UI and README)

The app runs entirely on the user's machine, and the server cannot see code execution. So:

1. **Fake completions.** A script with the player's own secret can report any catalog lesson, exam or boss without doing it. The limits are 30 awards
   and 1500 weekly XP per UTC day. The catalog is finite (18,970 lesson XP + 3,150 exam + 1,100 boss), so all-time XP stops growing once it is exhausted;
   after that only reviews (at most 200 XP per day) add weekly XP.
2. **Backfill.** A brand-new identity can claim up to 6000 all-time XP instantly. It gets no weekly or league credit.
3. **Sybil accounts.** New identities are free (limited only by 30 joins per minute globally, with no per-IP limit). They can farm weekly placements in
   low leagues and inflate group size. Rewards are cosmetic and local only.
4. **Local rewards.** PyCoin and items live in `localStorage`, so anyone can edit them directly. The server claim only stops an honest client from
   granting twice.
5. **Reviews.** One correct review per lesson per day is trusted as reported.

Mitigations that would need more infrastructure, and are not done: Edge Function + CAPTCHA on join, per-IP limits, server-side code checking,
and outlier review (`pq_xp_ledger` holds all the data needed).

## 10. File-ownership plan (client work, three parallel pieces, no shared files)

All three pieces only talk to each other through `window.PyQuestHub` (owned by A) and the window event `pyquest:hub-state`
(detail = the sanitised `hub_state` response). B and C can start right away against this API, using a stub in their tests.

```
PyQuestHub.active()                    -> boolean (configured && joined)
PyQuestHub.state()                     -> Promise<hubState|null>   (cached ≤ 30 s, emits pyquest:hub-state)
PyQuestHub.call(name, params)          -> Promise<json>  (adds p_id/p_secret, maps errors to codes as in §2)
PyQuestHub.clock()                     -> { serverOffsetMs, weekEnd, season }
PyQuestHub.LEAGUES                     -> [{ id:'bronze', tr:'Bronz', en:'Bronze' }, …]   (tiers 0..6)
```

**Piece A: hub core and global leaderboard.** Edits `leaderboard.js`, `leaderboard.css`, `study.js` (one line: emit
`exam-passed` `{ chapterId }` in `finishExam` when passed for the first time), `tests/leaderboard.test.js` and `tests/qa-security.test.js`.
It implements the identity (unchanged), join + backfill payload (`pyquest_done`, `pyquest_exams_v1`, `pyquest_bosses_v1`), the queue and flush,
`PyQuestHub`, the global/weekly leaderboard with the animated top-3 podium, ▲▼ change, my highlighted row, the season countdown and champions,
and the error texts for the new codes. It also removes the `submit_score` path.

**Piece B: leagues, rewards, friends.** Owns new files `hub-league.js`, `hub-league.css` and `tests/hub-league.test.js`, and edits `catalog.js`
and `tests/catalog.test.js`. It builds the league view (tier identity: colour and emblem per league from `league-emblem.js`, zones, promotion/demotion animation from
`last_result`), the claim flow (§8), the seven new catalog items with `source: 'league'`, and the friends panel (my code + copy, add/remove,
friends ranking).

**Piece C: profile, achievements, quests.** Edits `profile.js`, `profile.css`, `achievements.js`, `achievements.css`, `quests.js`,
`tests/profile.test.js`, `tests/achievements.test.js` and `tests/quests.test.js`. Profile card: league badge, server XP/level, rank,
lessons, streak and friend code from `pyquest:hub-state`. Local badges stay local. It adds the `'league'` source to `unlockInfo`, the Top 10
achievement, and optionally one daily quest type for the hub (for example "earn weekly XP"). Quest completion is never reported to the server.

**Orchestrator (index.html, app.js, i18n.js, build-exe.js):**

- `app.js#completeLesson`: add `assist: readStudyState(lesson.id).assist` to the `lesson-complete` event detail.
- `index.html`: `<link rel="stylesheet" href="hub-league.css">` and `<script src="hub-league.js"></script>` after `leaderboard.js`.
  Add a league/friends container inside `#view-leaderboard`, or as a tab that piece B renders into. The CSP stays `connect-src 'self' https://*.supabase.co`.
- `build-exe.js`: add `hub-league.js` and `hub-league.css` to the packaged file list.
- `i18n.js`: nothing; modules add their own `EN` strings.
- Docs: `server/KURULUM.md` step 2 must say to run `migrations/002_competitive_hub.sql` after `supabase-schema.sql`, and to check the `hub_*` functions.
- Applying 002 to the live Supabase project is a production operation and needs the user's approval.
