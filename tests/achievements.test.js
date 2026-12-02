const { test } = require('node:test');
const assert = require('node:assert/strict');
const A = require('../achievements');

const TODAY = '2026-12-01';
const has = (...mods) => (name) => mods.includes(name);
const byId = (list, id) => list.find((a) => a.id === id);

test('defines 15-30 custom achievements with valid rarity, metric and unique ids', () => {
  assert.ok(A.DEFS.length >= 15 && A.DEFS.length <= 30);
  assert.equal(new Set(A.DEFS.map((d) => d.id)).size, A.DEFS.length);
  for (const d of A.DEFS) {
    assert.ok(A.RARITIES.includes(d.rarity), d.id);
    assert.ok(d.title && d.desc && d.icon, d.id);
    assert.ok(d.target === 'all' || (Number.isInteger(d.target) && d.target > 0), d.id);
  }
  // Ödül rozetleri katalogda gerçekten var.
  const { PyQuestCatalog } = require('../catalog');
  for (const d of A.DEFS.filter((x) => x.badge)) assert.ok(PyQuestCatalog.get(d.badge), d.badge);
});

test('old, missing or corrupt data normalizes without crashing', () => {
  const empty = A.normalize(null);
  assert.deepEqual(empty, { counters: { correct: 0, games: 0, perfect: 0, night: 0 }, bosses: [], best: { streak: 0, topTen: 0, league: 0, champion: 0, weekXp: 0 }, unlocked: {} });
  for (const bad of ['x', 42, [], { counters: 'x', bosses: 'y', unlocked: [] }]) assert.deepEqual(A.normalize(bad), empty);
  const mixed = A.normalize({ counters: { correct: 7, games: -2, night: 1.5 }, bosses: ['a', 'a', 3, ''], unlocked: { 'xp-1000': TODAY, bad: 'yesterday', n: 5 } });
  assert.equal(mixed.counters.correct, 7);
  assert.equal(mixed.counters.games, 0);
  assert.equal(mixed.counters.night, 0);
  assert.deepEqual(mixed.bosses, ['a']);
  assert.deepEqual(mixed.unlocked, { 'xp-1000': TODAY });
});

test('events update counters: correct answers, night runs, games, unique bosses', () => {
  const d = A.normalize(null);
  const noon = new Date(2026, 11, 1, 12);
  const late = new Date(2026, 11, 1, 23, 30);
  const early = new Date(2026, 11, 2, 4, 59);
  assert.equal(A.recordEvent(d, 'exercise', { correct: true, mode: 'practice' }, noon), true);
  assert.equal(A.recordEvent(d, 'exercise', { correct: true, mode: 'review' }, noon), false, 'review answers count once, via review event');
  assert.equal(A.recordEvent(d, 'exercise', { correct: false, mode: 'exam' }, noon), false);
  A.recordEvent(d, 'review', { correct: true }, noon);
  assert.equal(d.counters.correct, 2);
  assert.equal(A.recordEvent(d, 'code-run', { ok: true }, noon), false);
  A.recordEvent(d, 'code-run', { ok: true }, late);
  A.recordEvent(d, 'code-run', { ok: false }, early);
  assert.equal(d.counters.night, 2);
  assert.equal(A.isNight(22), true);
  assert.equal(A.isNight(5), false);
  A.recordEvent(d, 'game-finished', { score: 4, max: 5, perfect: false }, noon);
  A.recordEvent(d, 'game-finished', { score: 5, max: 5 }, noon);
  A.recordEvent(d, 'game-finished', { perfect: true }, noon);
  assert.deepEqual([d.counters.games, d.counters.perfect], [3, 2]);
  assert.equal(A.recordEvent(d, 'boss-defeated', { bossId: 'b1' }, noon), true);
  assert.equal(A.recordEvent(d, 'boss-defeated', { bossId: 'b1' }, noon), false);
  assert.equal(A.recordEvent(d, 'boss-defeated', {}, noon), false);
  assert.deepEqual(d.bosses, ['b1']);
  assert.equal(A.recordEvent(d, 'unknown', {}, noon), false);
});

test('conditions are evaluated with progress; module-bound achievements hide without the module', () => {
  const d = A.normalize({ counters: { correct: 7 } });
  const env = { lessons: 12, xp: 730, streak: 2, owned: 3, bought: 1, chests: 0, questStreak: 0 };
  const list = A.evaluate(d, env);
  assert.equal(byId(list, 'first-boss'), undefined);
  assert.equal(byId(list, 'games-5'), undefined);
  assert.deepEqual([byId(list, 'xp-1000').value, byId(list, 'xp-1000').target], [730, 1000]);
  assert.deepEqual([byId(list, 'correct-100').value, byId(list, 'correct-100').target], [7, 100]);
  assert.equal(byId(list, 'lessons-10').value, 10, 'value is capped at the target');

  const full = A.evaluate(d, { ...env, has: has('PyQuestGames', 'PyQuestBosses') });
  assert.ok(byId(full, 'games-5'));
  assert.equal(byId(full, 'all-bosses'), undefined, 'without a boss list "all bosses" is not measurable');
  const withBosses = A.evaluate({ ...d, bosses: ['a', 'b'] }, { ...env, has: has('PyQuestBosses'), bossTotal: 3 });
  assert.deepEqual([byId(withBosses, 'all-bosses').value, byId(withBosses, 'all-bosses').target], [2, 3]);

  // Ders rozetleri listenin başında, kilit durumu dışarıdan gelir.
  const lessons = A.evaluate(d, { badges: [{ id: 'first_blood', unlocked: true }, { id: 'loop_hero', unlocked: false, progress: { value: 3, target: 9 } }] });
  assert.deepEqual(lessons.slice(0, 2).map((a) => [a.id, a.kind, a.value, a.def.rarity]), [['first_blood', 'lesson', 1, 'common'], ['loop_hero', 'lesson', 0, 'rare']]);
  assert.deepEqual(lessons[1].progress, { value: 3, target: 9 });
});

test('best study streak is remembered even after the live streak resets', () => {
  const d = A.normalize({ best: { streak: 8 } });
  const list = A.evaluate(d, { streak: 1 });
  assert.equal(byId(list, 'streak-7').value, 7);
  assert.deepEqual(A.unlockNew(d, list, TODAY).filter((id) => id.startsWith('streak-')), ['streak-3', 'streak-7']);
});

test('an achievement unlocks once, with a date, and pays its reward only on that transition', () => {
  const d = A.normalize(null);
  const env = { lessons: 10, xp: 1200, chests: 1 };
  const first = A.unlockNew(d, A.evaluate(d, env), TODAY);
  assert.deepEqual(first.sort(), ['first-chest', 'lessons-10', 'xp-1000']);
  assert.equal(d.unlocked['xp-1000'], TODAY);
  assert.deepEqual(A.unlockNew(d, A.evaluate(d, env), '2026-12-05'), [], 'no second unlock, no second reward');
  assert.equal(d.unlocked['xp-1000'], TODAY, 'unlock date is not overwritten');
  // Kayıttan geri yüklenince de tekrar ödül yok.
  const reloaded = A.normalize(JSON.parse(JSON.stringify(d)));
  assert.deepEqual(A.unlockNew(reloaded, A.evaluate(reloaded, env), TODAY), []);
  assert.deepEqual(A.rewardFor('first-chest'), { coins: A.COINS.common, badge: 'badge-quest-master' });
  assert.deepEqual(A.rewardFor('xp-1000'), { coins: A.COINS.rare, badge: null });
  assert.deepEqual(A.rewardFor('engineer'), { coins: A.COINS.legendary, badge: null });
});

test('turning the clock back cannot re-unlock or re-reward anything', () => {
  const d = A.normalize(null);
  A.unlockNew(d, A.evaluate(d, { xp: 5000 }), '2026-12-10');
  // Saat geri alındı: aynı koşul, daha eski bir tarih.
  assert.deepEqual(A.unlockNew(d, A.evaluate(d, { xp: 5000 }), '2026-11-01'), []);
  assert.equal(d.unlocked['xp-5000'], '2026-12-10');
});

test('dateKey uses the local calendar day', () => {
  assert.equal(A.dateKey(new Date(2026, 0, 5, 23, 59)), '2026-01-05');
});

const HUB_IDS = ['hub-top-10', 'league-promoted', 'league-gold', 'league-diamond', 'week-champion', 'week-xp-1000'];
const hubOnly = (list) => list.filter((a) => HUB_IDS.includes(a.id)).map((a) => a.id);

test('competitive achievements are hidden until joined, and stay visible once unlocked', () => {
  const d = A.normalize(null);
  assert.deepEqual(hubOnly(A.evaluate(d, {})), []);
  assert.deepEqual(hubOnly(A.evaluate(d, { hub: true })), HUB_IDS);
  d.unlocked['league-gold'] = TODAY;
  assert.deepEqual(hubOnly(A.evaluate(d, {})), ['league-gold']);
});

test('hub state unlocks competitive achievements once; later drops or bad data take nothing away', () => {
  const d = A.normalize(null);
  const unlockedNow = () => A.unlockNew(d, A.evaluate(d, { hub: true }), TODAY).filter((id) => HUB_IDS.includes(id));
  for (const bad of [null, {}, { me: 'x' }, { me: { rank: null, best_rank: 0, league: -1, week_xp: 'x' }, rewards: 'x', last_result: null }]) {
    assert.equal(A.recordEvent(d, 'hub-state', bad), false);
  }
  assert.equal(A.recordEvent(d, 'hub-state', { me: { rank: 11, best_rank: 11, league: 0, week_xp: 999 } }), true);
  assert.deepEqual(unlockedNow(), []);
  // İki kişilik ligde birincilik şampiyonluk sayılmaz.
  A.recordEvent(d, 'hub-state', { me: { rank: 12, best_rank: 10, league: 1 }, last_result: { place: 1, group_size: 2, league_before: 0, league_after: 1, xp: 1000 } });
  assert.deepEqual(unlockedNow(), ['hub-top-10', 'league-promoted', 'week-xp-1000']);
  const champ = { me: { league: 1 }, rewards: [{ place: 1, group_size: 3, league_before: 1, league_after: 2, xp: 10 }] };
  A.recordEvent(d, 'hub-state', champ);
  assert.deepEqual(unlockedNow(), ['league-gold', 'week-champion']);
  assert.equal(A.recordEvent(d, 'hub-state', champ), false);
  assert.equal(A.recordEvent(d, 'hub-state', { me: { rank: 500, league: 0, week_xp: 0 } }), false);
  const reloaded = A.normalize(JSON.parse(JSON.stringify(d)));
  assert.equal(reloaded.best.league, 2);
  assert.deepEqual(hubOnly(A.evaluate(reloaded, { hub: true }).filter((a) => !reloaded.unlocked[a.id])), ['league-diamond']);
  assert.deepEqual(A.unlockNew(reloaded, A.evaluate(reloaded, { hub: true }), TODAY).filter((id) => HUB_IDS.includes(id)), []);
});
