-- PyQuest Rekabet Merkezi (Competitive Learning Hub) — göç 002. Önce 001 (server/supabase-schema.sql) uygulanmış olmalı.
-- Supabase SQL Editor'e tamamını yapıştırıp bir kez çalıştırın. Tekrar çalıştırmak güvenlidir; mevcut satırlar korunur.
-- Sözleşme: docs/hub-contract.md. Ders/patron/sınav XP kataloğu: node server/gen-hub-catalog.js (alttaki işaretli blok).
--
-- Güvenlik modeli:
--  * İstemci XP SAYISI GÖNDERMEZ. Etkinlik bildirir (ders kimliği, patron kimliği, bölüm sınavı, günlük tekrar);
--    XP'yi sunucu kendi kataloğundan (pq_catalog) belirler. Her etkinlik bir kez ödüllenir (pq_xp_ledger benzersiz anahtarı).
--  * Eski istemci-XP yolu (submit_score) ve istemci-XP'si okuyan top_players/my_rank anon'a kapatılır. Eski sütunlar silinmez.
--  * Tüm tablolarda RLS açık, politika yok, anon/authenticated yetkileri geri alınmış. Erişim yalnızca hub_* fonksiyonları ile.
--  * Haftalık sezon cron'suz kapanır: her istek önce pq_settle_due() çağırır (danışma kilidi + hafta anahtarı, tek sefer).
--  * Kilit sırası (kilitlenme önlemi): danışma kilidi (735001) HER ZAMAN satır kilitlerinden önce alınır.
--    Yazanlar paylaşımlı, sezon kapanışı ve günlük sıra fotoğrafı özel kilit alır.

begin;

-- ---------- 1. players: yeni sütunlar (eski xp_total vb. olduğu gibi kalır, artık yazılmaz) ----------
alter table public.players
  add column if not exists hub_xp        int not null default 0 check (hub_xp >= 0),
  add column if not exists hub_xp_at     timestamptz not null default now(),
  add column if not exists league        smallint not null default 0 check (league between 0 and 6),
  add column if not exists friend_code   text check (friend_code ~ '^[0-9A-HJKMNP-TV-Z]{8}$'),
  add column if not exists backfilled_at timestamptz,
  add column if not exists write_at      timestamptz,
  add column if not exists friend_tries  int not null default 0,
  add column if not exists friend_day    date,
  add column if not exists snap_rank     int,
  add column if not exists best_rank     int,
  -- Yapımcı unvanı: yalnız SQL Editor'den elle verilir (KURULUM.md); hiçbir hub_* fonksiyonu yazmaz.
  add column if not exists is_creator    boolean not null default false;

create unique index if not exists players_friend_code_idx on public.players (friend_code);
-- Genel sıralama: Limit -> WindowAgg -> Index Scan (players_hub_rank_idx); kendi sıram: aynı indeksle sayım (O(sıra)).
create index if not exists players_hub_rank_idx on public.players (hub_xp desc, hub_xp_at, player_id) where hub_xp > 0;

-- ---------- 2. Yeni tablolar ----------
-- XP kataloğu: kind 'lesson' (ref = ders kimliği), 'exam' (ref = bölüm), 'boss' (ref = patron), 'review' (ref '*').
-- requires: tüm dersleri bitmiş olması gereken bölümler.
create table if not exists public.pq_catalog (
  kind     text not null check (kind in ('lesson', 'exam', 'boss', 'review')),
  ref      text not null check (ref ~ '^([a-z0-9-]{1,40}|\*)$'),
  xp       int  not null check (xp between 0 and 1000),
  chapter  text,
  track    text,
  requires text[] not null default '{}',
  primary key (kind, ref)
);

-- Defter: her ödüllü etkinlik bir satır. (player_id, kind, ref) benzersiz = aynı etkinlik iki kez ödül vermez.
-- review ref'i 'YYYY-AA-GG:<ders>' biçimindedir (ders başına günde bir tekrar).
create table if not exists public.pq_xp_ledger (
  id         bigint generated always as identity primary key,
  player_id  uuid not null references public.players (player_id) on delete cascade,
  kind       text not null,
  ref        text not null,
  xp         int  not null check (xp >= 0),
  weekly     boolean not null,
  source     text not null check (source in ('live', 'backfill')),
  on_day     date not null,
  created_at timestamptz not null default now(),
  unique (player_id, kind, ref)
);
create index if not exists pq_xp_ledger_player_day_idx on public.pq_xp_ledger (player_id, on_day);

create table if not exists public.pq_seasons (
  week_start date primary key,          -- Pazartesi, UTC
  settled_at timestamptz
);
create index if not exists pq_seasons_open_idx on public.pq_seasons (week_start) where settled_at is null;

-- Haftalık puan; league = oyuncunun o haftadaki ligi (haftanın ilk etkinliğinde, önceki hafta kapandıktan sonra yazılır).
create table if not exists public.pq_week_scores (
  week_start date not null,
  player_id  uuid not null references public.players (player_id) on delete cascade,
  league     smallint not null,
  xp         int not null default 0,
  xp_at      timestamptz not null default now(),
  primary key (week_start, player_id)
);
-- Lig tablosu: Limit -> WindowAgg -> Index Scan (pq_week_scores_league_idx). Haftalık genel: pq_week_scores_week_idx.
create index if not exists pq_week_scores_league_idx on public.pq_week_scores (week_start, league, xp desc, xp_at, player_id);
create index if not exists pq_week_scores_week_idx on public.pq_week_scores (week_start, xp desc, xp_at, player_id);
create index if not exists pq_week_scores_player_idx on public.pq_week_scores (player_id);

create table if not exists public.pq_week_results (
  week_start    date not null,
  player_id     uuid not null references public.players (player_id) on delete cascade,
  league_before smallint not null,
  league_after  smallint not null,
  place         int not null,
  group_size    int not null,
  xp            int not null,
  outcome       text not null check (outcome in ('promoted', 'stayed', 'demoted')),
  coins         int not null,
  items         text[] not null default '{}',
  claimed_at    timestamptz,
  claim_nonce   uuid,
  primary key (week_start, player_id)
);
create index if not exists pq_week_results_player_idx on public.pq_week_results (player_id, week_start desc);
create index if not exists pq_week_results_champ_idx on public.pq_week_results (week_start, place);

-- Tek yönlü arkadaş listesi (kodu bilen ekler). Karşı taraf yalnızca herkese açık kart bilgisini paylaşır.
create table if not exists public.pq_friends (
  player_id  uuid not null references public.players (player_id) on delete cascade,
  friend_id  uuid not null references public.players (player_id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (player_id, friend_id),
  check (player_id <> friend_id)
);
create index if not exists pq_friends_friend_idx on public.pq_friends (friend_id);

create table if not exists public.pq_snap_days (
  snap_day date primary key,
  taken_at timestamptz not null default now()
);

alter table public.pq_catalog      enable row level security;
alter table public.pq_xp_ledger    enable row level security;
alter table public.pq_seasons      enable row level security;
alter table public.pq_week_scores  enable row level security;
alter table public.pq_week_results enable row level security;
alter table public.pq_friends      enable row level security;
alter table public.pq_snap_days    enable row level security;
revoke all on table public.pq_catalog      from public, anon, authenticated;
revoke all on table public.pq_xp_ledger    from public, anon, authenticated;
revoke all on table public.pq_seasons      from public, anon, authenticated;
revoke all on table public.pq_week_scores  from public, anon, authenticated;
revoke all on table public.pq_week_results from public, anon, authenticated;
revoke all on table public.pq_friends      from public, anon, authenticated;
revoke all on table public.pq_snap_days    from public, anon, authenticated;
revoke all on sequence public.pq_xp_ledger_id_seq from public, anon, authenticated;

-- ---------- 3. Katalog (ÜRETİLMİŞ — elle düzenlemeyin; node server/gen-hub-catalog.js) ----------
-- >>> hub catalog (node server/gen-hub-catalog.js) >>>
insert into public.pq_catalog (kind, ref, xp, chapter, track, requires) values
  ('lesson', '1', 50, 'beginner', 'python', '{}'),
  ('lesson', '2', 60, 'beginner', 'python', '{}'),
  ('lesson', '3', 60, 'beginner', 'python', '{}'),
  ('lesson', '4', 70, 'beginner', 'python', '{}'),
  ('lesson', '5', 70, 'beginner', 'python', '{}'),
  ('lesson', '6', 80, 'beginner', 'python', '{}'),
  ('lesson', '7', 90, 'intermediate', 'python', '{}'),
  ('lesson', '8', 90, 'intermediate', 'python', '{}'),
  ('lesson', '9', 100, 'intermediate', 'python', '{}'),
  ('lesson', '10', 100, 'intermediate', 'python', '{}'),
  ('lesson', '11', 110, 'intermediate', 'python', '{}'),
  ('lesson', '12', 120, 'advanced', 'python', '{}'),
  ('lesson', '13', 130, 'advanced', 'python', '{}'),
  ('lesson', '14', 150, 'advanced', 'python', '{}'),
  ('lesson', '15', 200, 'advanced', 'python', '{}'),
  ('lesson', '16', 50, 'beginner', 'python', '{}'),
  ('lesson', '18', 70, 'beginner', 'python', '{}'),
  ('lesson', '17', 70, 'beginner', 'python', '{}'),
  ('lesson', '19', 80, 'beginner', 'python', '{}'),
  ('lesson', '20', 90, 'intermediate', 'python', '{}'),
  ('lesson', '21', 90, 'intermediate', 'python', '{}'),
  ('lesson', '22', 100, 'intermediate', 'python', '{}'),
  ('lesson', '23', 100, 'intermediate', 'python', '{}'),
  ('lesson', '24', 100, 'intermediate', 'python', '{}'),
  ('lesson', '25', 90, 'intermediate', 'python', '{}'),
  ('lesson', '26', 100, 'intermediate', 'python', '{}'),
  ('lesson', '27', 110, 'intermediate', 'python', '{}'),
  ('lesson', '28', 130, 'advanced', 'python', '{}'),
  ('lesson', '29', 130, 'advanced', 'python', '{}'),
  ('lesson', '30', 150, 'advanced', 'python', '{}'),
  ('lesson', '31', 130, 'toolbox', 'python', '{}'),
  ('lesson', '32', 130, 'toolbox', 'python', '{}'),
  ('lesson', '33', 140, 'toolbox', 'python', '{}'),
  ('lesson', '34', 150, 'toolbox', 'python', '{}'),
  ('lesson', '35', 220, 'toolbox', 'python', '{}'),
  ('lesson', '36', 70, 'beginner', 'python', '{}'),
  ('lesson', '37', 200, 'projects', 'python', '{}'),
  ('lesson', '38', 220, 'projects', 'python', '{}'),
  ('lesson', '39', 240, 'projects', 'python', '{}'),
  ('lesson', '40', 140, 'functions-pro', 'python', '{}'),
  ('lesson', '41', 130, 'functions-pro', 'python', '{}'),
  ('lesson', '42', 130, 'functions-pro', 'python', '{}'),
  ('lesson', '43', 150, 'functions-pro', 'python', '{}'),
  ('lesson', '44', 140, 'functions-pro', 'python', '{}'),
  ('lesson', '45', 150, 'functions-pro', 'python', '{}'),
  ('lesson', '46', 160, 'functions-pro', 'python', '{}'),
  ('lesson', '47', 130, 'functions-pro', 'python', '{}'),
  ('lesson', '48', 120, 'data-pro', 'python', '{}'),
  ('lesson', '49', 160, 'data-pro', 'python', '{}'),
  ('lesson', '50', 140, 'data-pro', 'python', '{}'),
  ('lesson', '51', 130, 'data-pro', 'python', '{}'),
  ('lesson', '52', 130, 'data-pro', 'python', '{}'),
  ('lesson', '53', 140, 'data-pro', 'python', '{}'),
  ('lesson', '54', 150, 'data-pro', 'python', '{}'),
  ('lesson', '55', 150, 'data-pro', 'python', '{}'),
  ('lesson', '56', 130, 'text-pro', 'python', '{}'),
  ('lesson', '57', 130, 'text-pro', 'python', '{}'),
  ('lesson', '58', 140, 'text-pro', 'python', '{}'),
  ('lesson', '59', 170, 'text-pro', 'python', '{}'),
  ('lesson', '60', 220, 'text-pro', 'python', '{}'),
  ('lesson', '61', 130, 'iter-pro', 'python', '{}'),
  ('lesson', '62', 160, 'iter-pro', 'python', '{}'),
  ('lesson', '63', 140, 'iter-pro', 'python', '{}'),
  ('lesson', '64', 140, 'iter-pro', 'python', '{}'),
  ('lesson', '65', 160, 'iter-pro', 'python', '{}'),
  ('lesson', '66', 140, 'oop-pro', 'python', '{}'),
  ('lesson', '67', 150, 'oop-pro', 'python', '{}'),
  ('lesson', '68', 150, 'oop-pro', 'python', '{}'),
  ('lesson', '69', 150, 'oop-pro', 'python', '{}'),
  ('lesson', '70', 160, 'oop-pro', 'python', '{}'),
  ('lesson', '71', 160, 'oop-pro', 'python', '{}'),
  ('lesson', '72', 170, 'oop-pro', 'python', '{}'),
  ('lesson', '73', 150, 'oop-pro', 'python', '{}'),
  ('lesson', '74', 130, 'oop-pro', 'python', '{}'),
  ('lesson', '75', 140, 'oop-pro', 'python', '{}'),
  ('lesson', '76', 140, 'errors-pro', 'python', '{}'),
  ('lesson', '77', 150, 'errors-pro', 'python', '{}'),
  ('lesson', '78', 120, 'errors-pro', 'python', '{}'),
  ('lesson', '79', 170, 'errors-pro', 'python', '{}'),
  ('lesson', '80', 140, 'errors-pro', 'python', '{}'),
  ('lesson', '81', 140, 'files-pro', 'python', '{}'),
  ('lesson', '82', 140, 'files-pro', 'python', '{}'),
  ('lesson', '83', 150, 'files-pro', 'python', '{}'),
  ('lesson', '84', 140, 'files-pro', 'python', '{}'),
  ('lesson', '85', 140, 'files-pro', 'python', '{}'),
  ('lesson', '86', 120, 'files-pro', 'python', '{}'),
  ('lesson', '87', 150, 'files-pro', 'python', '{}'),
  ('lesson', '88', 130, 'pro-practices', 'python', '{}'),
  ('lesson', '89', 160, 'pro-practices', 'python', '{}'),
  ('lesson', '90', 150, 'pro-practices', 'python', '{}'),
  ('lesson', '91', 140, 'pro-practices', 'python', '{}'),
  ('lesson', '92', 160, 'pro-practices', 'python', '{}'),
  ('lesson', '93', 170, 'pro-practices', 'python', '{}'),
  ('lesson', '94', 160, 'pro-practices', 'python', '{}'),
  ('lesson', '95', 150, 'pro-practices', 'python', '{}'),
  ('lesson', '96', 140, 'pro-practices', 'python', '{}'),
  ('lesson', '97', 160, 'pro-practices', 'python', '{}'),
  ('lesson', '98', 260, 'capstone', 'python', '{}'),
  ('lesson', '99', 260, 'capstone', 'python', '{}'),
  ('lesson', '120', 240, 'capstone', 'python', '{}'),
  ('lesson', '121', 240, 'capstone', 'python', '{}'),
  ('lesson', '122', 300, 'capstone', 'python', '{}'),
  ('lesson', '123', 150, 'modern-pro', 'python', '{}'),
  ('lesson', '124', 170, 'modern-pro', 'python', '{}'),
  ('lesson', '125', 160, 'modern-pro', 'python', '{}'),
  ('lesson', '126', 180, 'modern-pro', 'python', '{}'),
  ('lesson', '127', 150, 'debug-test', 'python', '{}'),
  ('lesson', '128', 170, 'debug-test', 'python', '{}'),
  ('lesson', '129', 160, 'debug-test', 'python', '{}'),
  ('lesson', '130', 170, 'debug-test', 'python', '{}'),
  ('lesson', '131', 170, 'debug-test', 'python', '{}'),
  ('lesson', '132', 170, 'tooling-pro', 'python', '{}'),
  ('lesson', '133', 180, 'tooling-pro', 'python', '{}'),
  ('lesson', '134', 170, 'tooling-pro', 'python', '{}'),
  ('lesson', '135', 170, 'tooling-pro', 'python', '{}'),
  ('lesson', '136', 160, 'database-pro', 'python', '{}'),
  ('lesson', '137', 180, 'database-pro', 'python', '{}'),
  ('lesson', '138', 190, 'database-pro', 'python', '{}'),
  ('lesson', '139', 190, 'database-pro', 'python', '{}'),
  ('lesson', '140', 220, 'database-pro', 'python', '{}'),
  ('lesson', '141', 200, 'concurrency-pro', 'python', '{}'),
  ('lesson', '142', 230, 'concurrency-pro', 'python', '{}'),
  ('lesson', '101', 50, 'js-basics', 'js', '{}'),
  ('lesson', '102', 60, 'js-basics', 'js', '{}'),
  ('lesson', '103', 60, 'js-basics', 'js', '{}'),
  ('lesson', '104', 70, 'js-basics', 'js', '{}'),
  ('lesson', '105', 80, 'js-basics', 'js', '{}'),
  ('lesson', '106', 90, 'js-basics', 'js', '{}'),
  ('lesson', '107', 100, 'js-core', 'js', '{}'),
  ('lesson', '108', 100, 'js-core', 'js', '{}'),
  ('lesson', '109', 110, 'js-core', 'js', '{}'),
  ('lesson', '110', 130, 'js-core', 'js', '{}'),
  ('lesson', '111', 150, 'js-core', 'js', '{}'),
  ('lesson', '112', 200, 'js-core', 'js', '{}'),
  ('exam', 'beginner', 150, 'beginner', 'python', '{beginner}'),
  ('exam', 'intermediate', 150, 'intermediate', 'python', '{intermediate}'),
  ('exam', 'advanced', 150, 'advanced', 'python', '{advanced}'),
  ('exam', 'toolbox', 150, 'toolbox', 'python', '{toolbox}'),
  ('exam', 'projects', 150, 'projects', 'python', '{projects}'),
  ('exam', 'functions-pro', 150, 'functions-pro', 'python', '{functions-pro}'),
  ('exam', 'data-pro', 150, 'data-pro', 'python', '{data-pro}'),
  ('exam', 'text-pro', 150, 'text-pro', 'python', '{text-pro}'),
  ('exam', 'iter-pro', 150, 'iter-pro', 'python', '{iter-pro}'),
  ('exam', 'oop-pro', 150, 'oop-pro', 'python', '{oop-pro}'),
  ('exam', 'errors-pro', 150, 'errors-pro', 'python', '{errors-pro}'),
  ('exam', 'files-pro', 150, 'files-pro', 'python', '{files-pro}'),
  ('exam', 'pro-practices', 150, 'pro-practices', 'python', '{pro-practices}'),
  ('exam', 'capstone', 150, 'capstone', 'python', '{capstone}'),
  ('exam', 'modern-pro', 150, 'modern-pro', 'python', '{modern-pro}'),
  ('exam', 'debug-test', 150, 'debug-test', 'python', '{debug-test}'),
  ('exam', 'tooling-pro', 150, 'tooling-pro', 'python', '{tooling-pro}'),
  ('exam', 'database-pro', 150, 'database-pro', 'python', '{database-pro}'),
  ('exam', 'concurrency-pro', 150, 'concurrency-pro', 'python', '{concurrency-pro}'),
  ('exam', 'js-basics', 150, 'js-basics', 'js', '{js-basics}'),
  ('exam', 'js-core', 150, 'js-core', 'js', '{js-core}'),
  ('boss', 'loop-dungeon', 150, null, 'python', '{intermediate}'),
  ('boss', 'function-castle', 200, null, 'python', '{functions-pro}'),
  ('boss', 'data-labyrinth', 200, null, 'python', '{data-pro}'),
  ('boss', 'oop-kingdom', 250, null, 'python', '{oop-pro}'),
  ('boss', 'error-dragon', 300, null, 'python', '{errors-pro}'),
  ('review', '*', 10, null, null, '{}')
on conflict (kind, ref) do update
  set xp = excluded.xp, chapter = excluded.chapter, track = excluded.track, requires = excluded.requires;
-- <<< hub catalog <<<

-- ---------- 4. Yardımcılar (dışarı açılmaz) ----------
create or replace function public.pq_week_of(p_ts timestamptz)
returns date
language sql
stable
set search_path = ''
as $$
  select date_trunc('week', p_ts at time zone 'utc')::date;
$$;

-- Herkese açık oyuncu kartı: player_id, gizli özet, arkadaş kodu YOK.
create or replace function public.pq_card(p public.players)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('nickname', p.nickname, 'avatar', p.avatar, 'frame', p.frame, 'title', p.title,
                            'level', p.hub_xp / 200 + 1, 'xp', p.hub_xp, 'league', p.league, 'creator', p.is_creator);
$$;

-- [terfi edecek ilk N, düşecek son N]. Çok az oyuncuda: tek kişi bile terfi edebilir, 5 kişiden azsa kimse düşmez.
create or replace function public.pq_zone(p_league int, p_n int)
returns int[]
language sql
immutable
set search_path = ''
as $$
  select array[
    case when p_league < 6 then ceil(p_n * 0.2)::int else 0 end,
    case when p_league > 0 and p_n >= 5 then floor(p_n * 0.2)::int else 0 end];
$$;

create or replace function public.pq_list(p jsonb)
returns setof text
language sql
immutable
set search_path = ''
as $$
  select jsonb_array_elements_text(case when jsonb_typeof(p) = 'array' then p else '[]'::jsonb end);
$$;

-- Bölümlerin tüm dersleri defterde mi?
create or replace function public.pq_requirements_met(p_player uuid, p_requires text[])
returns boolean
language sql
stable
set search_path = ''
as $$
  select not exists (
    select 1 from public.pq_catalog c
    where c.kind = 'lesson' and c.chapter = any (p_requires)
      and not exists (select 1 from public.pq_xp_ledger l
                      where l.player_id = p_player and l.kind = 'lesson' and l.ref = c.ref));
$$;

-- 8 karakter Crockford base32 (40 rastgele bit; uuid v4'ün sabit bitleri olan 6. ve 8. baytlar atlanır).
create or replace function public.pq_new_friend_code()
returns text
language sql
volatile
set search_path = ''
as $$
  select string_agg(substr('0123456789ABCDEFGHJKMNPQRSTVWXYZ', get_byte(s.b, u.i) % 32 + 1, 1), '' order by u.o)
  from (select uuid_send(gen_random_uuid()) as b) s,
       unnest(array[0, 1, 2, 3, 4, 5, 7, 9]) with ordinality as u(i, o);
$$;

-- Kimlik doğrulama. p_mode: 'read' (kilit yok), 'lock' (satır kilidi), 'write' (kilit + 3 sn yazma aralığı).
create or replace function public.pq_auth(p_id uuid, p_secret text, p_mode text)
returns public.players
language plpgsql
set search_path = ''
as $$
declare
  v_me public.players%rowtype;
begin
  if p_id is null or p_secret is null or p_secret !~ '^[0-9a-f]{64}$' then
    raise exception 'bad_identity' using errcode = 'P0001';
  end if;
  if p_mode = 'read' then
    select * into v_me from public.players where player_id = p_id;
  else
    select * into v_me from public.players where player_id = p_id for no key update;
  end if;
  if not found then
    raise exception 'not_joined' using errcode = 'P0001';
  end if;
  if v_me.secret_hash <> encode(sha256(convert_to(p_secret, 'UTF8')), 'hex') then
    raise exception 'forbidden' using errcode = 'P0001';
  end if;
  if p_mode = 'write' then
    if v_me.write_at > now() - interval '3 seconds' then
      raise exception 'rate_limited' using errcode = 'P0001';
    end if;
    update public.players set write_at = now() where player_id = p_id;
  end if;
  return v_me;
end;
$$;

-- Defter + toplamlar. Etkinlik zaten varsa false (hiçbir şey değişmez).
create or replace function public.pq_award(p_player uuid, p_league smallint, p_kind text, p_ref text,
                                           p_xp int, p_weekly boolean, p_source text)
returns boolean
language plpgsql
set search_path = ''
as $$
declare
  v_week date := public.pq_week_of(now());
  v_n int;
begin
  insert into public.pq_xp_ledger (player_id, kind, ref, xp, weekly, source, on_day)
  values (p_player, p_kind, p_ref, p_xp, p_weekly and p_xp > 0, p_source, (now() at time zone 'utc')::date)
  on conflict (player_id, kind, ref) do nothing;
  get diagnostics v_n = row_count;
  if v_n = 0 then
    return false;
  end if;
  if p_xp > 0 then
    update public.players set hub_xp = hub_xp + p_xp, hub_xp_at = now() where player_id = p_player;
    if p_weekly then
      insert into public.pq_seasons (week_start) values (v_week) on conflict (week_start) do nothing;
      insert into public.pq_week_scores as w (week_start, player_id, league, xp, xp_at)
      values (v_week, p_player, p_league, p_xp, now())
      on conflict (week_start, player_id) do update set xp = w.xp + excluded.xp, xp_at = excluded.xp_at;
    end if;
  end if;
  return true;
end;
$$;

-- Bir haftayı kapatır: lig başına sıralama, terfi/düşme, ödül satırları. Yalnızca pq_settle_due çağırır (kilit altında).
-- shortcut: lig başına tek grup (kohort yok); bir ligde haftada ~1000+ aktif oyuncu olunca 30'luk gruplara böl.
create or replace function public.pq_settle_week(p_week date)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if exists (select 1 from public.pq_seasons s where s.week_start = p_week and s.settled_at is not null) then
    return;
  end if;
  insert into public.pq_week_results (week_start, player_id, league_before, league_after, place, group_size,
                                      xp, outcome, coins, items)
  select p_week, s.player_id, s.league, s.league + s.delta, s.place, s.n, s.xp,
         case s.delta when 1 then 'promoted' when -1 then 'demoted' else 'stayed' end,
         coalesce((array[20, 30, 40, 60, 80, 110, 150])[s.league + 1], 0)
           + case when s.n >= 3 then coalesce((array[100, 60, 30])[s.place], 0) else 0 end,
         array_remove(array[
           case when s.delta = 1 then (array[null, 'badge-league-silver', 'badge-league-gold', 'badge-league-platinum',
                                             'badge-league-diamond', 'badge-league-master', 'badge-league-grandmaster'])[s.league + 2] end,
           case when s.place = 1 and s.n >= 3 then 'title-weekly-champion' end], null)
  from (
    select g.player_id, g.league, g.xp, g.place, g.n,
           case
             when g.place <= (public.pq_zone(g.league, g.n))[1] and g.xp >= 100 then 1
             when g.place > g.n - (public.pq_zone(g.league, g.n))[2] then -1
             else 0
           end as delta
    from (
      select w.player_id, w.league::int as league, w.xp,
             (row_number() over (partition by w.league order by w.xp desc, w.xp_at, w.player_id))::int as place,
             (count(*) over (partition by w.league))::int as n
      from public.pq_week_scores w
      where w.week_start = p_week and w.xp > 0
    ) g
  ) s
  on conflict (week_start, player_id) do nothing;

  update public.players p set league = r.league_after
  from public.pq_week_results r
  where r.week_start = p_week and r.player_id = p.player_id and r.league_after <> r.league_before;

  update public.pq_seasons set settled_at = now() where week_start = p_week;
end;
$$;

-- Cron'suz, tembel ve tek seferlik kapanış: biten ve kapanmamış her hafta sırayla kapatılır.
create or replace function public.pq_settle_due()
returns void
language plpgsql
set search_path = ''
as $$
declare
  v_week date := public.pq_week_of(now());
  v_ws date;
begin
  if not exists (select 1 from public.pq_seasons s where s.settled_at is null and s.week_start < v_week) then
    return;
  end if;
  perform pg_advisory_xact_lock(735001);
  for v_ws in
    select s.week_start from public.pq_seasons s where s.settled_at is null and s.week_start < v_week order by s.week_start
  loop
    perform public.pq_settle_week(v_ws);
  end loop;
end;
$$;

-- Günlük sıra fotoğrafı (UTC gününün ilk isteğinde): sıra değişimi = snap_rank - güncel sıra.
create or replace function public.pq_snapshot_due()
returns void
language plpgsql
set search_path = ''
as $$
declare
  v_today date := (now() at time zone 'utc')::date;
  v_n int;
begin
  if exists (select 1 from public.pq_snap_days d where d.snap_day = v_today) then
    return;
  end if;
  perform pg_advisory_xact_lock(735001);
  insert into public.pq_snap_days (snap_day) values (v_today) on conflict (snap_day) do nothing;
  get diagnostics v_n = row_count;
  if v_n = 0 then
    return;
  end if;
  update public.players p
     set snap_rank = x.place, best_rank = least(coalesce(p.best_rank, x.place), x.place)
  from (select q.player_id, (row_number() over (order by q.hub_xp desc, q.hub_xp_at, q.player_id))::int as place
        from public.players q where q.hub_xp > 0) x
  where p.player_id = x.player_id;
end;
$$;

create or replace function public.pq_clock()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'server_time', (extract(epoch from now()) * 1000)::bigint,
    'week_start', public.pq_week_of(now()),
    'week_end', (extract(epoch from ((public.pq_week_of(now()) + 7)::timestamp at time zone 'utc')) * 1000)::bigint,
    'season', (public.pq_week_of(now()) - date '2026-11-30') / 7 + 1);
$$;

-- ---------- 5. RPC: katıl / profil güncelle (+ tek seferlik geçmiş aktarımı) ----------
create or replace function public.hub_join(
  p_id uuid, p_secret text, p_nickname text, p_avatar text, p_frame text, p_title text, p_progress jsonb default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hash text;
  v_me public.players%rowtype;
  v_created boolean := false;
  v_code text;
  v_try int := 0;
  v_cat public.pq_catalog%rowtype;
  v_left int := 6000;   -- geçmiş aktarımı tavanı (yalnız tüm zamanlar)
  v_xp int;
  v_given int := 0;
  v_count int := 0;
  v_backfill jsonb := null;
  v_n int := 0;
begin
  if p_id is null or p_secret is null or p_secret !~ '^[0-9a-f]{64}$' then
    raise exception 'bad_identity' using errcode = 'P0001';
  end if;
  if not public.pq_nickname_ok(p_nickname) then
    raise exception 'bad_nickname' using errcode = 'P0001';
  end if;
  if (p_avatar is not null and p_avatar !~ '^[a-z0-9-]{1,40}$')
     or (p_frame is not null and p_frame !~ '^[a-z0-9-]{1,40}$')
     or (p_title is not null and p_title !~ '^[a-z0-9-]{1,40}$') then
    raise exception 'bad_cosmetic' using errcode = 'P0001';
  end if;
  if p_progress is not null and (jsonb_typeof(p_progress) <> 'object'
     or coalesce(jsonb_array_length(case when jsonb_typeof(p_progress -> 'lessons') = 'array' then p_progress -> 'lessons' end), 0) > 300
     or coalesce(jsonb_array_length(case when jsonb_typeof(p_progress -> 'exams') = 'array' then p_progress -> 'exams' end), 0) > 100
     or coalesce(jsonb_array_length(case when jsonb_typeof(p_progress -> 'bosses') = 'array' then p_progress -> 'bosses' end), 0) > 100) then
    raise exception 'bad_values' using errcode = 'P0001';
  end if;

  v_hash := encode(sha256(convert_to(p_secret, 'UTF8')), 'hex');
  -- NO KEY UPDATE: pq_friends FK denetimlerinin KEY SHARE kilidiyle çakışmaz (karşılıklı arkadaş eklemede kilitlenme olmaz).
  select * into v_me from public.players where player_id = p_id for no key update;
  if not found then
    -- shortcut: IP bazlı sınır yok (001 ile aynı küresel sınır); kötüye kullanım artarsa Edge Function + CAPTCHA.
    if (select count(*) from public.players q where q.created_at > now() - interval '1 minute') >= 30 then
      raise exception 'rate_limited' using errcode = 'P0001';
    end if;
    begin
      insert into public.players (player_id, secret_hash, nickname, avatar, frame, title, write_at)
      values (p_id, v_hash, p_nickname, p_avatar, p_frame, p_title, now())
      on conflict (player_id) do nothing;
      get diagnostics v_n = row_count;
    exception when unique_violation then
      raise exception 'nickname_taken' using errcode = 'P0001';
    end;
    v_created := v_n = 1;
    if not v_created then
      -- Aynı yeni kimlikle eşzamanlı ikinci katılım: mevcut kimlik gibi devam et (gizli anahtar + hız sınırı).
      select * into v_me from public.players where player_id = p_id for no key update;
    end if;
  end if;
  if not v_created then
    if v_me.secret_hash <> v_hash then
      raise exception 'forbidden' using errcode = 'P0001';
    end if;
    if v_me.write_at > now() - interval '3 seconds' then
      raise exception 'rate_limited' using errcode = 'P0001';
    end if;
    begin
      update public.players set nickname = p_nickname, avatar = p_avatar, frame = p_frame, title = p_title, write_at = now()
      where player_id = p_id;
    exception when unique_violation then
      raise exception 'nickname_taken' using errcode = 'P0001';
    end;
  end if;

  select q.friend_code into v_code from public.players q where q.player_id = p_id;
  while v_code is null loop
    v_try := v_try + 1;
    if v_try > 5 then
      raise exception 'server_busy' using errcode = 'P0001';
    end if;
    v_code := public.pq_new_friend_code();
    begin
      update public.players set friend_code = v_code where player_id = p_id;
    exception when unique_violation then
      v_code := null;
    end;
  end loop;

  -- Geçmiş aktarımı: kimlik başına bir kez, yalnız katalogda olanlar, yalnız tüm zamanlar XP'si (haftalık/lig değil), tavanlı.
  if (select q.backfilled_at from public.players q where q.player_id = p_id) is null then
    for v_cat in
      select c.* from public.pq_catalog c
      where (c.kind = 'lesson' and c.ref in (select public.pq_list(p_progress -> 'lessons')))
         or (c.kind = 'exam' and c.ref in (select public.pq_list(p_progress -> 'exams')))
         or (c.kind = 'boss' and c.ref in (select public.pq_list(p_progress -> 'bosses')))
      order by case c.kind when 'lesson' then 0 when 'exam' then 1 else 2 end, length(c.ref), c.ref
    loop
      if v_cat.kind <> 'lesson' and not public.pq_requirements_met(p_id, v_cat.requires) then
        continue;
      end if;
      v_xp := least(v_cat.xp, v_left);
      if public.pq_award(p_id, 0::smallint, v_cat.kind, v_cat.ref, v_xp, false, 'backfill') then
        v_left := v_left - v_xp;
        v_given := v_given + v_xp;
        v_count := v_count + 1;
      end if;
    end loop;
    update public.players set backfilled_at = now() where player_id = p_id;
    v_backfill := jsonb_build_object('xp', v_given, 'items', v_count);
  end if;

  select * into v_me from public.players where player_id = p_id;
  return jsonb_build_object('ok', true, 'created', v_created, 'friend_code', v_me.friend_code,
    'xp', v_me.hub_xp, 'level', v_me.hub_xp / 200 + 1, 'league', v_me.league, 'backfill', v_backfill)
    || public.pq_clock();
end;
$$;

-- ---------- 6. RPC: etkinlik bildir ----------
-- p_events: [{ "kind": "lesson"|"boss"|"exam"|"review", "ref": "17", "assist": 0..3 }] (1..20 öğe, sırayla işlenir).
create or replace function public.hub_report(p_id uuid, p_secret text, p_events jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me public.players%rowtype;
  v_today date := (now() at time zone 'utc')::date;
  v_week date := public.pq_week_of(now());
  v_awards int;
  v_reviews int;
  v_wxp int;
  v_review_xp int;
  v_i int;
  v_e jsonb;
  v_kind text;
  v_ref text;
  v_assist text;
  v_cat public.pq_catalog%rowtype;
  v_status text;
  v_xp int;
  v_weekly boolean;
  v_results jsonb := '[]'::jsonb;
  v_week_xp int;
begin
  if p_events is null or jsonb_typeof(p_events) <> 'array' or jsonb_array_length(p_events) not between 1 and 20 then
    raise exception 'bad_values' using errcode = 'P0001';
  end if;
  perform public.pq_settle_due();
  perform pg_advisory_xact_lock_shared(735001);
  select * into v_me from public.pq_auth(p_id, p_secret, 'write');
  -- Hafta sınırı yarışı (Pazartesi 00:00 UTC): önceki hafta, satır kilidini beklerken başka bir işlemle açılmış ve henüz
  -- kapanmamışsa ya da bu işlemin haftası (now() = işlem başlangıcı) zaten kapanmışsa yazma; istemci 'rate_limited' ile yeniden dener.
  if exists (select 1 from public.pq_seasons s
             where (s.week_start < v_week and s.settled_at is null) or (s.week_start = v_week and s.settled_at is not null)) then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;

  select count(*) filter (where l.kind <> 'review'), count(*) filter (where l.kind = 'review'),
         coalesce(sum(l.xp) filter (where l.weekly), 0)
    into v_awards, v_reviews, v_wxp
  from public.pq_xp_ledger l
  where l.player_id = p_id and l.on_day = v_today and l.source = 'live';
  select c.xp into v_review_xp from public.pq_catalog c where c.kind = 'review' and c.ref = '*';

  for v_i in 0 .. jsonb_array_length(p_events) - 1 loop
    v_e := p_events -> v_i;
    v_kind := v_e ->> 'kind';
    v_ref := v_e ->> 'ref';
    v_assist := v_e ->> 'assist';
    v_status := null;
    v_xp := 0;
    v_weekly := false;
    if jsonb_typeof(v_e) <> 'object' or v_kind is null or v_kind not in ('lesson', 'boss', 'exam', 'review')
       or v_ref is null or v_ref !~ '^[a-z0-9-]{1,40}$' or (v_assist is not null and v_assist !~ '^[0-3]$') then
      v_status := 'invalid';
    else
      select c.* into v_cat from public.pq_catalog c
      where c.kind = case when v_kind = 'review' then 'lesson' else v_kind end and c.ref = v_ref;
      if not found or (v_kind = 'review' and v_review_xp is null) then
        v_status := 'unknown';
      elsif v_kind = 'review' then
        if not exists (select 1 from public.pq_xp_ledger l where l.player_id = p_id and l.kind = 'lesson' and l.ref = v_ref) then
          v_status := 'locked';
        elsif exists (select 1 from public.pq_xp_ledger l
                      where l.player_id = p_id and l.kind = 'review' and l.ref = v_today::text || ':' || v_ref) then
          v_status := 'duplicate';
        elsif v_reviews >= 20 then
          v_status := 'capped';
        else
          v_xp := v_review_xp;
          v_weekly := v_wxp < 1500;
          if public.pq_award(p_id, v_me.league, 'review', v_today::text || ':' || v_ref, v_xp, v_weekly, 'live') then
            v_status := 'awarded';
            v_reviews := v_reviews + 1;
          else
            v_status := 'duplicate';
          end if;
        end if;
      else
        if exists (select 1 from public.pq_xp_ledger l where l.player_id = p_id and l.kind = v_kind and l.ref = v_ref) then
          v_status := 'duplicate';
        elsif not public.pq_requirements_met(p_id, v_cat.requires) then
          v_status := 'locked';
        elsif v_awards >= 30 then
          v_status := 'capped';
        else
          v_xp := case when v_kind = 'lesson'
                       then round(v_cat.xp * (array[1, 1, 0.8, 0.4])[coalesce(v_assist, '0')::int + 1])::int
                       else v_cat.xp end;
          v_weekly := v_wxp < 1500;
          if public.pq_award(p_id, v_me.league, v_kind, v_ref, v_xp, v_weekly, 'live') then
            v_status := 'awarded';
            v_awards := v_awards + 1;
          else
            v_status := 'duplicate';
          end if;
        end if;
      end if;
    end if;
    if v_status <> 'awarded' then
      v_xp := 0;
      v_weekly := false;
    elsif v_weekly then
      v_wxp := v_wxp + v_xp;
    end if;
    v_results := v_results || jsonb_build_array(jsonb_build_object('i', v_i, 'status', v_status, 'xp', v_xp, 'weekly', v_weekly));
  end loop;

  select * into v_me from public.players where player_id = p_id;
  select w.xp into v_week_xp from public.pq_week_scores w where w.week_start = v_week and w.player_id = p_id;
  return jsonb_build_object('results', v_results, 'xp', v_me.hub_xp, 'level', v_me.hub_xp / 200 + 1,
    'league', v_me.league, 'week_xp', coalesce(v_week_xp, 0)) || public.pq_clock();
end;
$$;

-- ---------- 7. RPC: herkese açık sıralama ----------
-- p_scope: 'all' (tüm zamanlar, sunucu XP'si) | 'week' (bu haftanın XP'si, tüm ligler).
create or replace function public.hub_leaderboard(p_scope text default 'all', p_limit int default 50)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_lim int := least(greatest(coalesce(p_limit, 50), 1), 100);
  v_week date := public.pq_week_of(now());
  v_rows jsonb;
  v_champ_week date;
  v_champs jsonb;
begin
  if p_scope is null or p_scope not in ('all', 'week') then
    raise exception 'bad_scope' using errcode = 'P0001';
  end if;
  perform public.pq_settle_due();
  perform public.pq_snapshot_due();

  if p_scope = 'all' then
    select coalesce(jsonb_agg(t.card || jsonb_build_object('place', t.place, 'change', t.snap_rank - t.place,
                                                           'week_xp', null) order by t.place), '[]'::jsonb)
      into v_rows
    from (
      select public.pq_card(p) as card, p.snap_rank,
             (row_number() over (order by p.hub_xp desc, p.hub_xp_at, p.player_id))::int as place
      from public.players p
      where p.hub_xp > 0
      order by p.hub_xp desc, p.hub_xp_at, p.player_id
      limit v_lim
    ) t;
  else
    select coalesce(jsonb_agg(t.card || jsonb_build_object('place', t.place, 'change', null, 'week_xp', t.week_xp)
                              order by t.place), '[]'::jsonb)
      into v_rows
    from (
      select public.pq_card(p) as card, w.xp as week_xp,
             (row_number() over (order by w.xp desc, w.xp_at, w.player_id))::int as place
      from public.pq_week_scores w
      join public.players p on p.player_id = w.player_id
      where w.week_start = v_week and w.xp > 0
      order by w.xp desc, w.xp_at, w.player_id
      limit v_lim
    ) t;
  end if;

  -- Yalnızca hemen önceki hafta (kapanmışsa); daha eskiyse şampiyon gösterilmez (week_start null).
  select s.week_start into v_champ_week from public.pq_seasons s where s.week_start = v_week - 7 and s.settled_at is not null;
  select coalesce(jsonb_agg(public.pq_card(p) || jsonb_build_object('league', r.league_before, 'week_xp', r.xp)
                            order by r.league_before desc), '[]'::jsonb)
    into v_champs
  from public.pq_week_results r
  join public.players p on p.player_id = r.player_id
  where r.week_start = v_champ_week and r.place = 1;

  return jsonb_build_object('scope', p_scope, 'rows', v_rows,
    'champions', jsonb_build_object('week_start', v_champ_week, 'rows', v_champs)) || public.pq_clock();
end;
$$;

-- ---------- 8. RPC: oyuncunun durumu (profil, sıra, lig tablosu, bekleyen ödüller) ----------
create or replace function public.hub_state(p_id uuid, p_secret text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me public.players%rowtype;
  v_today date := (now() at time zone 'utc')::date;
  v_week date := public.pq_week_of(now());
  v_rank int;
  v_wrow public.pq_week_scores%rowtype;
  v_has_week boolean;
  v_n int;
  v_zone int[];
  v_place int;
  v_rows jsonb;
  v_rewards jsonb;
  v_last jsonb;
  v_lessons int;
  v_py int;
  v_bosses int;
  v_streak int;
begin
  perform public.pq_settle_due();
  perform public.pq_snapshot_due();
  select * into v_me from public.pq_auth(p_id, p_secret, 'read');

  if v_me.hub_xp > 0 then
    select count(*)::int + 1 into v_rank from public.players q
    where q.hub_xp > 0
      and (q.hub_xp > v_me.hub_xp
           or (q.hub_xp = v_me.hub_xp and (q.hub_xp_at < v_me.hub_xp_at
               or (q.hub_xp_at = v_me.hub_xp_at and q.player_id < v_me.player_id))));
  end if;

  select * into v_wrow from public.pq_week_scores w where w.week_start = v_week and w.player_id = p_id;
  v_has_week := found and v_wrow.xp > 0;
  select count(*)::int into v_n from public.pq_week_scores w
  where w.week_start = v_week and w.league = v_me.league and w.xp > 0;
  v_zone := public.pq_zone(v_me.league, v_n);
  if v_has_week then
    select count(*)::int + 1 into v_place from public.pq_week_scores w
    where w.week_start = v_week and w.league = v_me.league and w.xp > 0
      and (w.xp > v_wrow.xp or (w.xp = v_wrow.xp and (w.xp_at < v_wrow.xp_at
           or (w.xp_at = v_wrow.xp_at and w.player_id < v_wrow.player_id))));
  end if;

  select coalesce(jsonb_agg(t.card || jsonb_build_object('place', t.place, 'week_xp', t.week_xp, 'me', t.me)
                            order by t.place), '[]'::jsonb)
    into v_rows
  from (
    select public.pq_card(p) as card, w.xp as week_xp, w.player_id = p_id as me,
           (row_number() over (order by w.xp desc, w.xp_at, w.player_id))::int as place
    from public.pq_week_scores w
    join public.players p on p.player_id = w.player_id
    where w.week_start = v_week and w.league = v_me.league and w.xp > 0
    order by w.xp desc, w.xp_at, w.player_id
    limit 50
  ) t;

  select coalesce(jsonb_agg(jsonb_build_object('week_start', r.week_start, 'league_before', r.league_before,
           'league_after', r.league_after, 'outcome', r.outcome, 'place', r.place, 'group_size', r.group_size,
           'xp', r.xp, 'coins', r.coins, 'items', to_jsonb(r.items)) order by r.week_start desc), '[]'::jsonb)
    into v_rewards
  from (select * from public.pq_week_results r0
        where r0.player_id = p_id and r0.claimed_at is null order by r0.week_start desc limit 10) r;

  select jsonb_build_object('week_start', r.week_start, 'league_before', r.league_before, 'league_after', r.league_after,
           'outcome', r.outcome, 'place', r.place, 'group_size', r.group_size, 'xp', r.xp, 'claimed', r.claimed_at is not null)
    into v_last
  from public.pq_week_results r where r.player_id = p_id order by r.week_start desc limit 1;

  select count(*) filter (where l.kind = 'lesson'), count(*) filter (where l.kind = 'lesson' and c.track = 'python'),
         count(*) filter (where l.kind = 'boss')
    into v_lessons, v_py, v_bosses
  from public.pq_xp_ledger l
  left join public.pq_catalog c on c.kind = l.kind and c.ref = l.ref
  where l.player_id = p_id and l.kind in ('lesson', 'boss');

  with d as (
    select distinct l.on_day from public.pq_xp_ledger l
    where l.player_id = p_id and l.source = 'live' and l.on_day > v_today - 400
  ), g as (
    select d.on_day, d.on_day + (row_number() over (order by d.on_day desc))::int as grp from d
  )
  select count(*)::int into v_streak from g
  where g.grp = (select max(d.on_day) + 1 from d) and (select max(d.on_day) from d) >= v_today - 1;

  return jsonb_build_object(
    'me', public.pq_card(v_me) || jsonb_build_object(
      'rank', v_rank, 'change', v_me.snap_rank - v_rank, 'best_rank', least(v_me.best_rank, v_rank),
      'lessons', v_lessons, 'py_lessons', v_py, 'bosses', v_bosses, 'streak', v_streak,
      'week_xp', case when v_has_week then v_wrow.xp else 0 end, 'friend_code', v_me.friend_code),
    'league', jsonb_build_object('tier', v_me.league, 'size', v_n, 'place', v_place,
      'promote', v_zone[1], 'demote', v_zone[2], 'promote_min_xp', 100, 'rows', v_rows),
    'rewards', v_rewards,
    'last_result', v_last) || public.pq_clock();
end;
$$;

-- ---------- 9. RPC: haftalık ödülü al (tek sefer; aynı nonce ile tekrar = aynı yanıt) ----------
create or replace function public.hub_claim(p_id uuid, p_secret text, p_week date, p_nonce uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me public.players%rowtype;
  v_coins int;
  v_items text[];
  v_nonce uuid;
  v_grant boolean;
begin
  if p_week is null or p_nonce is null then
    raise exception 'bad_values' using errcode = 'P0001';
  end if;
  perform public.pq_settle_due();
  select * into v_me from public.pq_auth(p_id, p_secret, 'lock');
  update public.pq_week_results r set claimed_at = now(), claim_nonce = p_nonce
  where r.week_start = p_week and r.player_id = p_id and r.claimed_at is null
  returning r.coins, r.items into v_coins, v_items;
  if found then
    v_grant := true;
  else
    select r.coins, r.items, r.claim_nonce into v_coins, v_items, v_nonce
    from public.pq_week_results r where r.week_start = p_week and r.player_id = p_id;
    if not found then
      raise exception 'no_reward' using errcode = 'P0001';
    end if;
    v_grant := coalesce(v_nonce = p_nonce, false);
  end if;
  return jsonb_build_object('week_start', p_week, 'grant', v_grant, 'coins', v_coins, 'items', to_jsonb(v_items));
end;
$$;

-- ---------- 10. RPC: arkadaşlar (kodla ekle/çıkar, sıralama) ----------
-- Deneme sayacı hata FIRLATMADAN güncellenir (fırlatsa geri alınır ve kod taraması sınırsız olurdu).
create or replace function public.hub_friend_add(p_id uuid, p_secret text, p_code text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me public.players%rowtype;
  v_today date := (now() at time zone 'utc')::date;
  v_code text := translate(upper(regexp_replace(coalesce(p_code, ''), '[^0-9A-Za-z]', '', 'g')), 'OIL', '011');
  v_friend public.players%rowtype;
  v_status text;
begin
  if v_code !~ '^[0-9A-HJKMNP-TV-Z]{8}$' then
    raise exception 'bad_code' using errcode = 'P0001';
  end if;
  select * into v_me from public.pq_auth(p_id, p_secret, 'write');
  if v_me.friend_day = v_today and v_me.friend_tries >= 20 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;
  update public.players
     set friend_tries = case when friend_day = v_today then friend_tries + 1 else 1 end, friend_day = v_today
   where player_id = p_id;

  select * into v_friend from public.players q where q.friend_code = v_code;
  if not found then
    return jsonb_build_object('status', 'not_found');
  end if;
  if v_friend.player_id = p_id then
    v_status := 'self';
  elsif exists (select 1 from public.pq_friends f where f.player_id = p_id and f.friend_id = v_friend.player_id) then
    v_status := 'already';
  elsif (select count(*) from public.pq_friends f where f.player_id = p_id) >= 50 then
    v_status := 'limit';
  else
    insert into public.pq_friends (player_id, friend_id) values (p_id, v_friend.player_id)
    on conflict (player_id, friend_id) do nothing;
    v_status := 'added';
  end if;
  return jsonb_build_object('status', v_status, 'friend', public.pq_card(v_friend) || jsonb_build_object('friend_code', v_code));
end;
$$;

create or replace function public.hub_friend_remove(p_id uuid, p_secret text, p_code text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me public.players%rowtype;
  v_code text := translate(upper(regexp_replace(coalesce(p_code, ''), '[^0-9A-Za-z]', '', 'g')), 'OIL', '011');
  v_n int;
begin
  if v_code !~ '^[0-9A-HJKMNP-TV-Z]{8}$' then
    raise exception 'bad_code' using errcode = 'P0001';
  end if;
  select * into v_me from public.pq_auth(p_id, p_secret, 'write');
  delete from public.pq_friends f
  using public.players q
  where f.player_id = p_id and f.friend_id = q.player_id and q.friend_code = v_code;
  get diagnostics v_n = row_count;
  return jsonb_build_object('removed', v_n > 0);
end;
$$;

-- Ben + eklediğim arkadaşlar; bu haftanın XP'sine, eşitlikte tüm zamanlara göre.
create or replace function public.hub_friends(p_id uuid, p_secret text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me public.players%rowtype;
  v_week date := public.pq_week_of(now());
  v_rows jsonb;
begin
  perform public.pq_settle_due();
  select * into v_me from public.pq_auth(p_id, p_secret, 'read');
  select coalesce(jsonb_agg(t.card || jsonb_build_object('place', t.place, 'week_xp', t.week_xp,
                                                         'friend_code', t.friend_code, 'me', t.me) order by t.place), '[]'::jsonb)
    into v_rows
  from (
    select public.pq_card(p) as card, p.friend_code, p.player_id = p_id as me, coalesce(w.xp, 0) as week_xp,
           (row_number() over (order by coalesce(w.xp, 0) desc, p.hub_xp desc, p.player_id))::int as place
    from public.players p
    left join public.pq_week_scores w on w.week_start = v_week and w.player_id = p.player_id
    where p.player_id = p_id
       or p.player_id in (select f.friend_id from public.pq_friends f where f.player_id = p_id)
  ) t;
  return jsonb_build_object('rows', v_rows) || public.pq_clock();
end;
$$;

-- ---------- 11. delete_player (001'deki ile aynı imza/davranış) + paylaşımlı danışma kilidi ----------
-- Sezon kapanışı (özel kilit) sürerken silme beklesin; yoksa kapanış silinen oyuncu için FK hatası (23503) alabilir.
-- Not: 001 bundan sonra yeniden çalıştırılırsa kilitsiz sürüme döner; ardından 002'yi de yeniden çalıştırın.
create or replace function public.delete_player(p_id uuid, p_secret text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count int;
begin
  if p_id is null or p_secret is null or p_secret !~ '^[0-9a-f]{64}$' then
    raise exception 'bad_identity' using errcode = 'P0001';
  end if;
  perform pg_advisory_xact_lock_shared(735001);
  delete from public.players
   where player_id = p_id and secret_hash = encode(sha256(convert_to(p_secret, 'UTF8')), 'hex');
  get diagnostics v_count = row_count;
  return v_count > 0;
end;
$$;

-- ---------- 12. Yetkiler ----------
-- Eski istemci-XP yolu kapatılır (fonksiyonlar ve veriler silinmez). delete_player açık kalır (bölüm 11; yeni tablolar CASCADE ile silinir).
revoke all on function public.submit_score(uuid, text, text, text, text, text, int, int, int, date, int, date, int, date, int)
  from public, anon, authenticated;
revoke all on function public.top_players(text, int, date) from public, anon, authenticated;
revoke all on function public.my_rank(uuid, text, date) from public, anon, authenticated;

revoke all on function public.pq_week_of(timestamptz) from public, anon, authenticated;
revoke all on function public.pq_card(public.players) from public, anon, authenticated;
revoke all on function public.pq_zone(int, int) from public, anon, authenticated;
revoke all on function public.pq_list(jsonb) from public, anon, authenticated;
revoke all on function public.pq_requirements_met(uuid, text[]) from public, anon, authenticated;
revoke all on function public.pq_new_friend_code() from public, anon, authenticated;
revoke all on function public.pq_auth(uuid, text, text) from public, anon, authenticated;
revoke all on function public.pq_award(uuid, smallint, text, text, int, boolean, text) from public, anon, authenticated;
revoke all on function public.pq_settle_week(date) from public, anon, authenticated;
revoke all on function public.pq_settle_due() from public, anon, authenticated;
revoke all on function public.pq_snapshot_due() from public, anon, authenticated;
revoke all on function public.pq_clock() from public, anon, authenticated;

revoke all on function public.hub_join(uuid, text, text, text, text, text, jsonb) from public, anon, authenticated;
revoke all on function public.hub_report(uuid, text, jsonb) from public, anon, authenticated;
revoke all on function public.hub_leaderboard(text, int) from public, anon, authenticated;
revoke all on function public.hub_state(uuid, text) from public, anon, authenticated;
revoke all on function public.hub_claim(uuid, text, date, uuid) from public, anon, authenticated;
revoke all on function public.hub_friend_add(uuid, text, text) from public, anon, authenticated;
revoke all on function public.hub_friend_remove(uuid, text, text) from public, anon, authenticated;
revoke all on function public.hub_friends(uuid, text) from public, anon, authenticated;
grant execute on function public.hub_join(uuid, text, text, text, text, text, jsonb) to anon, authenticated;
grant execute on function public.hub_report(uuid, text, jsonb) to anon, authenticated;
grant execute on function public.hub_leaderboard(text, int) to anon, authenticated;
grant execute on function public.hub_state(uuid, text) to anon, authenticated;
grant execute on function public.hub_claim(uuid, text, date, uuid) to anon, authenticated;
grant execute on function public.hub_friend_add(uuid, text, text) to anon, authenticated;
grant execute on function public.hub_friend_remove(uuid, text, text) to anon, authenticated;
grant execute on function public.hub_friends(uuid, text) to anon, authenticated;
revoke all on function public.delete_player(uuid, text) from public, anon, authenticated;
grant execute on function public.delete_player(uuid, text) to anon, authenticated;

commit;
