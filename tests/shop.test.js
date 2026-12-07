const { test } = require('node:test');
const assert = require('node:assert/strict');
const shop = require('../shop');

const ITEMS = [
  { id: 'avatar-robot', slot: 'avatar', price: 120, rarity: 'common', source: 'shop' },
  { id: 'frame-gold', slot: 'frame', price: 400, rarity: 'rare', source: 'shop' },
  { id: 'title-guru', slot: 'title', price: 900, rarity: 'epic', source: 'shop' },
  { id: 'frame-neon', slot: 'frame', price: 1200, rarity: 'legendary', source: 'shop' },
  { id: 'badge-star', slot: 'badge', price: 0, rarity: 'rare', source: 'quest' },
  { id: 'avatar-cat', slot: 'avatar', price: 0, rarity: 'common', source: 'level', unlockLevel: 5 },
  { id: 'avatar-default', slot: 'avatar', price: 0, rarity: 'common', source: 'default' },
];
const ownsOf = (ids) => (id) => ids.includes(id);

test('deal of the day is stable within a day and only picks shop items', () => {
  const morning = shop.dailyDeal(ITEMS, new Date(2026, 10, 30, 8, 0));
  const night = shop.dailyDeal([...ITEMS].reverse(), new Date(2026, 10, 30, 23, 59));
  assert.equal(morning.id, night.id);
  assert.ok(shop.isForSale(morning));
  const picks = new Set();
  for (let d = 1; d <= 30; d += 1) picks.add(shop.dailyDeal(ITEMS, new Date(2026, 0, d)).id);
  assert.ok(picks.size > 1, 'deal should rotate across days');
  assert.equal(shop.dailyDeal([], new Date()), null);
});

test('discount rounds to whole PyCoin and never reaches zero for a paid item', () => {
  assert.equal(shop.discountedPrice(100), 70);
  assert.equal(shop.discountedPrice(125), 88); // 87.5 -> 88
  assert.equal(shop.discountedPrice(1), 1);
  assert.equal(shop.discountedPrice(0), 0);
  const deal = ITEMS[1];
  assert.equal(shop.priceOf(deal, deal), 280);
  assert.equal(shop.priceOf(ITEMS[0], deal), 120);
});

test('chest pool skips owned and non-shop items; empty pool gives null', () => {
  const pool = shop.chestPool(ITEMS, ownsOf(['avatar-robot']));
  assert.deepEqual(pool.map((i) => i.id).sort(), ['frame-gold', 'frame-neon', 'title-guru']);
  assert.equal(shop.pickChest(shop.chestPool(ITEMS, ownsOf(ITEMS.map((i) => i.id)))), null);
  assert.equal(shop.pickChest([]), null);
});

test('chest never gives an owned item, for any random roll', () => {
  const owned = ['avatar-robot', 'title-guru'];
  const pool = shop.chestPool(ITEMS, ownsOf(owned));
  for (let i = 0; i < 500; i += 1) {
    const prize = shop.pickChest(pool);
    assert.ok(prize && !owned.includes(prize.id));
  }
  for (const r of [0, 0.5, 0.999999, 1, -1]) assert.ok(pool.includes(shop.pickChest(pool, () => r)));
});

test('chest odds cover only rarities left in the pool and sum to 100', () => {
  const odds = shop.chestOdds(shop.chestPool(ITEMS, ownsOf([])));
  assert.deepEqual(odds.map((o) => o.rarity), ['common', 'rare', 'epic', 'legendary']); // havuzdakiler, düşükten yükseğe
  assert.equal(Math.round(odds.reduce((s, o) => s + o.percent, 0)), 100);
  const onlyEpic = shop.chestOdds([ITEMS[2]]);
  assert.deepEqual(onlyEpic, [{ rarity: 'epic', percent: 100 }]);
  assert.equal(shop.pickChest(shop.chestPool(ITEMS, ownsOf([])), () => 0).rarity, 'common');
  assert.equal(shop.pickChest(shop.chestPool(ITEMS, ownsOf([])), () => 0.99).rarity, 'legendary');
});

test('button state covers buy, short, owned, equipped, level, quest and default', () => {
  const ctx = (o) => ({ coins: 0, level: 1, owned: false, equipped: false, price: 0, ...o });
  assert.deepEqual(shop.buttonState(ITEMS[0], ctx({ coins: 120, price: 120 })), { kind: 'buy' });
  assert.deepEqual(shop.buttonState(ITEMS[0], ctx({ coins: 100, price: 120 })), { kind: 'short', missing: 20 });
  assert.deepEqual(shop.buttonState(ITEMS[0], ctx({ owned: true })), { kind: 'equip', free: false });
  assert.deepEqual(shop.buttonState(ITEMS[0], ctx({ owned: true, equipped: true })), { kind: 'equipped', free: false });
  assert.deepEqual(shop.buttonState(ITEMS[5], ctx({ level: 4 })), { kind: 'level', level: 5 });
  assert.deepEqual(shop.buttonState(ITEMS[5], ctx({ level: 5 })), { kind: 'equip', free: true });
  assert.deepEqual(shop.buttonState(ITEMS[4], ctx()), { kind: 'quest' });
  assert.deepEqual(shop.buttonState(ITEMS[6], ctx()), { kind: 'equip', free: true });
});

test('deal countdown counts down to local midnight and formats as HH:MM:SS', () => {
  assert.equal(shop.msUntilNextDay(new Date(2026, 11, 1, 18, 47, 27)), (5 * 3600 + 12 * 60 + 33) * 1000);
  assert.equal(shop.formatCountdown(shop.msUntilNextDay(new Date(2026, 11, 1, 18, 47, 27))), '05:12:33');
  assert.equal(shop.formatCountdown(shop.msUntilNextDay(new Date(2026, 11, 31, 23, 59, 59, 500))), '00:00:00');
  assert.equal(shop.formatCountdown(24 * 3600 * 1000), '24:00:00');
  assert.equal(shop.formatCountdown(-5), '00:00:00');
  assert.equal(shop.formatCountdown(NaN), '00:00:00');
});

test('purchase quote uses catalog price and deal discount, never anything else', () => {
  const deal = ITEMS[1];
  assert.deepEqual(shop.purchaseQuote(ITEMS[1], deal, 500), { price: 280, remaining: 220, ok: true });
  assert.deepEqual(shop.purchaseQuote(ITEMS[0], deal, 100), { price: 120, remaining: -20, ok: false });
  assert.equal(shop.purchaseQuote(ITEMS[4], deal, 9999).ok, false, 'quest items are not for sale');
  assert.equal(shop.purchaseQuote({ ...ITEMS[0], price: -50 }, null, 9999).ok, false, 'negative price is not for sale');
  assert.equal(shop.purchaseQuote(ITEMS[0], null, '120').ok, true);
});

test('lock lets only one purchase run at a time, then frees itself (also after errors)', async () => {
  const lock = shop.createLock();
  let runs = 0;
  let release;
  const first = lock.run(() => new Promise((r) => { runs += 1; release = r; }));
  assert.equal(lock.busy, true);
  assert.equal(await lock.run(() => { runs += 1; }), false, 'double click is ignored');
  release();
  assert.equal(await first, true);
  assert.equal(runs, 1);
  assert.equal(lock.busy, false);
  await assert.rejects(lock.run(() => { throw new Error('boom'); }));
  assert.equal(lock.busy, false, 'error does not leave the lock stuck');
  assert.equal(await lock.run(() => { runs += 1; }), true);
  assert.equal(runs, 2);
});

test('double buy through economy charges once (lock + economy.buy)', async () => {
  const data = {};
  globalThis.localStorage = { getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); }, removeItem: (k) => { delete data[k]; } };
  delete require.cache[require.resolve('../economy')];
  const eco = require('../economy');
  // economy.buy yalnız gerçek katalog eşyasını geçerli fiyattan satar: sahte ITEMS[1] yerine gerçek frame-gold.
  const { PyQuestCatalog: Cat } = require('../catalog');
  const real = Cat.get('frame-gold');
  const deal = shop.dailyDeal(Cat.ITEMS);
  eco.addCoins(500);
  const lock = shop.createLock();
  let paid = 0;
  const buy = () => lock.run(async () => {
    const q = shop.purchaseQuote(real, deal, eco.coins());
    await Promise.resolve(); // onay penceresi bekleniyor
    if (q.ok && eco.buy(real.id, q.price)) paid = q.price;
  });
  await Promise.all([buy(), buy(), buy()]);
  assert.ok(paid > 0);
  assert.equal(eco.coins(), 500 - paid);
  assert.equal(eco.buy(real.id, paid), false, 'owned item cannot be bought again');
  assert.equal(eco.coins(), 500 - paid);
  delete globalThis.localStorage;
});

test('preview spec shows items with the user\'s current look', () => {
  const eq = { avatar: 'avatar-robot', frame: 'frame-gold' };
  assert.deepEqual(shop.previewSpec(ITEMS[0], eq), { kind: 'avatar', avatar: 'avatar-robot', frame: 'frame-gold' });
  assert.deepEqual(shop.previewSpec({ id: 'avatar-cat', slot: 'avatar' }, {}), { kind: 'avatar', avatar: 'avatar-cat', frame: null });
  assert.deepEqual(shop.previewSpec(ITEMS[1], { avatar: 'avatar-cat' }), { kind: 'avatar', avatar: 'avatar-cat', frame: 'frame-gold' });
  assert.deepEqual(shop.previewSpec(ITEMS[1], {}), { kind: 'avatar', avatar: 'avatar-python', frame: 'frame-gold' });
  assert.deepEqual(shop.previewSpec(ITEMS[2], eq), { kind: 'title', avatar: 'avatar-robot', frame: 'frame-gold', title: 'title-guru' });
  // Temalar mağazadan kaldırıldı: eski bir tema kaydı önizleme üretmez.
  assert.deepEqual(shop.previewSpec({ id: 'theme-x', slot: 'theme' }), { kind: 'none' });
  assert.deepEqual(shop.previewSpec(ITEMS[4]), { kind: 'badge', badge: 'badge-star' });
  assert.deepEqual(shop.previewSpec(null), { kind: 'none' });
});
