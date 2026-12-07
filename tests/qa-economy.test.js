// QA: ekonomi uçtan uca kontrolleri (tek ödül, bozuk veri, saat geri alma).
// { todo } işaretli testler bilinen hataları belgeler: çalışır, raporlanır ama paketi kırmaz.
const test = require('node:test');
const assert = require('node:assert/strict');

const data = new Map();
globalThis.localStorage = {
  getItem: (key) => (data.has(key) ? data.get(key) : null),
  setItem: (key, value) => data.set(key, String(value)),
  removeItem: (key) => data.delete(key),
};
const E = require('../economy.js');
globalThis.PyQuestEconomy = E;
const A = require('../achievements.js');
const G = require('../games.js');
const Q = require('../quests.js');
const B = require('../bosses.js');

test.beforeEach(() => {
  data.clear();
  globalThis.completedIds = new Set();
  globalThis.BADGES = [{ id: 'first_blood', title: 'İlk', desc: '', check: (done) => done.size >= 1 }];
  globalThis.LESSONS = [{ id: 1, chapter: 'beginner', track: 'python' }];
});

test('bozuk/elle değiştirilmiş cüzdan değerleri 0 ya da tam sayıya iner', () => {
  for (const [raw, want] of [['-5', 0], ['abc', 0], ['1e400', 0], ['Infinity', 0], ['12.9', 12], ['', 0], [' 7 ', 7]]) {
    data.set(E.KEYS.coins, raw);
    assert.equal(E.coins(), want, raw);
  }
  data.set(E.KEYS.inventory, '{"a":1}');
  assert.deepEqual(E.inventory(), []);
  data.set(E.KEYS.inventory, '[1,"x"]');
  assert.deepEqual(E.inventory(), []);
  data.set(E.KEYS.equipped, '[]');
  assert.equal(E.equipped('avatar'), null);
});

test('harcama: negatif, NaN, kesirli ve bakiyeyi aşan tutar reddedilir', () => {
  E.addCoins(100);
  assert.equal(E.spend(-1), false);
  assert.equal(E.spend(NaN), false);
  assert.equal(E.spend('1e400'), false);
  assert.equal(E.spend(101), false);
  assert.equal(E.coins(), 100);
  // Gerçek katalog eşyası ve bugünkü geçerli fiyatı (buy() artık sahte kimlik/fiyat kabul etmez).
  const now = new Date(2026, 11, 7, 12);
  const item = require('../catalog.js').PyQuestCatalog.get('frame-pixel');
  const price = E.priceFor(item, now);
  assert.equal(E.buy(item.id, price, now), true);
  assert.equal(E.buy(item.id, price, now), false, 'aynı eşya ikinci kez satın alınamaz');
  assert.equal(E.coins(), 100 - price);
});

test('başarım ödülü yalnız bir kez verilir (art arda check)', () => {
  globalThis.completedIds = new Set([1]);
  const first = A.check();
  assert.ok(first.includes('first_blood'));
  const coins = E.coins();
  assert.equal(coins, A.rewardFor('first_blood').coins);
  assert.deepEqual(A.check(), []);
  assert.equal(E.coins(), coins);
});

test('başarım kaydı silinirse (İlerlemeyi sıfırla benzeri) ödül yeniden verilir: cüzdan da silindiği sürece tutarlı', () => {
  globalThis.completedIds = new Set([1]);
  A.check();
  data.delete(A.KEY);
  A.check();
  assert.equal(E.coins(), 2 * A.rewardFor('first_blood').coins, 'yalnız başarım anahtarı silinirse ödül tekrarlanır');
});

test('gözlem XP 60 / PyCoin 180: oyun tavanı 60 XP + "Oyun Sever" (40) + "Kusursuz" (80)', () => {
  assert.equal(G.DAILY_XP_CAP + A.rewardFor('games-5').coins + A.rewardFor('perfect-game').coins, 180);
});

test('mini oyun günlük XP tavanı aynı gün aşılamaz', () => {
  const s = G.freshState('2026-12-01');
  let total = 0;
  for (let i = 0; i < 50; i += 1) total += G.recordFinish(s, { game: G.GAMES[i % G.GAMES.length], score: 10, max: 10 }).xp;
  assert.equal(total, G.DAILY_XP_CAP);
});

test('mini oyun: saat bir gün geri alınınca günlük tavan sıfırlanmamalı', () => {
  const s = G.freshState('2026-12-02');
  G.recordFinish(s, { game: G.GAMES[0], score: 10, max: 10 });
  G.recordFinish(s, { game: G.GAMES[1], score: 10, max: 10 });
  G.recordFinish(s, { game: G.GAMES[2], score: 10, max: 10 });
  const saved = JSON.parse(JSON.stringify(s));
  const back = G.normalizeState(saved, '2026-12-01');
  assert.equal(G.xpLeft(back), G.xpLeft(s));
});

test('görevler: saat geri alınınca yeni gün/ödül hakkı doğmaz', () => {
  const st = Q.normalizeState({ date: '2026-12-02', progress: { solve: 3 }, claimed: ['solve'], chest: false, studyBase: 0 }, '2026-12-01', 0);
  assert.equal(st.date, '2026-12-02');
  assert.equal(Q.claim(st, 'solve'), null);
});

test('görev ödülü tek seferlik; sandık yalnız tüm görevler bitince ve bir kez', () => {
  const st = Q.normalizeState(null, '2026-12-01', 0);
  for (const q of Q.questsFor(st.date)) st.progress[q.id] = q.target;
  for (const q of Q.questsFor(st.date)) {
    assert.ok(Q.claim(st, q.id));
    assert.equal(Q.claim(st, q.id), null);
  }
  assert.deepEqual(Q.claimChest(st), { coins: 100 });
  assert.equal(Q.claimChest(st), null);
});

test('patron: ödül yalnız ilk zaferde', () => {
  const boss = B.BOSSES[0];
  const one = B.recordWin({}, boss.id, 3, 60);
  assert.equal(one.firstTime, true);
  const two = B.recordWin(one.store, boss.id, 3, 50);
  assert.equal(two.firstTime, false);
  assert.deepEqual(B.rewardFor(boss, two.firstTime), { xp: 0, coins: 0, item: null });
  // bozuk kayıt (wins:0) ödülü yeniden açar: yalnız elle düzenlemede olur.
  assert.deepEqual(B.normalizeStore({ [boss.id]: { wins: 0 } }), {});
});
