// Kozmetik mağazası: satın alma bütünlüğü, kuşanma kuralları, edinme tarihi, sandık havuzu ve süzme/sıralama/arama.
const { test } = require('node:test');
const assert = require('node:assert/strict');

const data = new Map();
globalThis.localStorage = {
  getItem: (key) => (data.has(key) ? data.get(key) : null),
  setItem: (key, value) => data.set(key, String(value)),
  removeItem: (key) => data.delete(key),
};
const E = require('../economy.js');
const shop = require('../shop.js');
const P = require('../practice.js');
const { PyQuestCatalog: Cat } = require('../catalog.js');

const NOW = new Date(2026, 11, 7, 12);
const get = (id) => Cat.get(id);
// Bugünün fırsatı olmayan, satıştaki bir çerçeve (fiyat = katalog fiyatı).
const deal = shop.dailyDeal(Cat.ITEMS, NOW);
const plain = Cat.ITEMS.find((i) => i.slot === 'frame' && i.animationType === 'canvas' && Cat.onSale(i, NOW) && !i.availableUntil && i.id !== deal.id);

test.beforeEach(() => { data.clear(); delete globalThis.PyQuestApp; });

test('purchase: success charges the catalog price once and records the acquisition date', () => {
  E.addCoins(99999);
  assert.equal(E.buy(plain.id, plain.price, NOW), true);
  assert.equal(E.coins(), 99999 - plain.price);
  assert.ok(E.owns(plain.id));
  assert.equal(E.acquiredAt(plain.id), NOW.toISOString());
});

test('purchase: insufficient balance changes nothing', () => {
  E.addCoins(plain.price - 1);
  assert.equal(E.buy(plain.id, plain.price, NOW), false);
  assert.equal(E.coins(), plain.price - 1);
  assert.equal(E.owns(plain.id), false);
  assert.equal(E.acquiredAt(plain.id), null);
});

test('purchase: duplicate, wrong, low, fractional and negative prices are rejected', () => {
  E.addCoins(99999);
  for (const price of [plain.price - 1, 1, 0, -plain.price, plain.price + 1, plain.price + 0.5, 'abc', NaN]) {
    assert.equal(E.buy(plain.id, price, NOW), false, String(price));
  }
  assert.equal(E.coins(), 99999);
  assert.equal(E.buy(plain.id, plain.price, NOW), true);
  assert.equal(E.buy(plain.id, plain.price, NOW), false, 'already owned');
  assert.equal(E.coins(), 99999 - plain.price);
});

test('purchase: deal item sells only at the deal price that day', () => {
  E.addCoins(99999);
  const discounted = shop.discountedPrice(deal.price);
  assert.notEqual(discounted, deal.price);
  assert.equal(E.buy(deal.id, deal.price, NOW), false, 'full price is not the valid price today');
  assert.equal(E.buy(deal.id, discounted, NOW), true);
  assert.equal(E.coins(), 99999 - discounted);
});

test('purchase: unknown ids, level frames, quest items and expired limited editions are not sold', () => {
  E.addCoins(99999);
  assert.equal(E.buy('frame-does-not-exist', 100, NOW), false);
  const levelFrames = Cat.ITEMS.filter((i) => i.slot === 'frame' && i.source === 'level' && i.animationType === 'canvas');
  assert.equal(levelFrames.length, 5);
  levelFrames.forEach((item) => {
    assert.equal(E.buy(item.id, 0, NOW), false, item.id);
    assert.equal(E.buy(item.id, shop.discountedPrice(1200), NOW), false, item.id);
  });
  assert.equal(E.buy('title-streak-beast', 0, NOW), false);
  const limited = Cat.ITEMS.find((i) => i.rarity === 'limited' && i.availableUntil);
  const lastDay = new Date(`${limited.availableUntil}T23:00:00`);
  const after = new Date(lastDay.getTime() + 2 * 3600 * 1000);
  assert.equal(E.buy(limited.id, E.priceFor(limited, after), after), false, 'expired');
  assert.equal(E.buy(limited.id, E.priceFor(limited, lastDay), lastDay), true, 'last day still on sale');
});

test('purchase is atomic: a failed storage write rolls everything back', () => {
  E.addCoins(99999);
  const setItem = globalThis.localStorage.setItem;
  globalThis.localStorage.setItem = (key, value) => { if (key === E.KEYS.acquired) throw new Error('quota'); setItem(key, value); };
  try {
    assert.equal(E.buy(plain.id, plain.price, NOW), false);
  } finally {
    globalThis.localStorage.setItem = setItem;
  }
  assert.equal(E.coins(), 99999);
  assert.equal(E.owns(plain.id), false);
  assert.equal(data.get(E.KEYS.acquired), undefined);
});

test('chest: never gives frames, limited, level or off-sale items; charges the chest price atomically', () => {
  const pool = shop.chestPool(Cat.ITEMS, () => false, NOW);
  assert.ok(pool.length > 0);
  pool.forEach((item) => {
    assert.ok(Cat.onSale(item, NOW), item.id);
    assert.notEqual(item.rarity, 'limited', item.id);
    assert.notEqual(item.slot, 'frame', item.id);
    assert.ok(!item.availableUntil && item.source === 'shop', item.id);
  });
  const odds = shop.chestOdds(pool);
  assert.ok(!odds.some((o) => o.rarity === 'limited'));
  assert.equal(Math.round(odds.reduce((s, o) => s + o.percent, 0)), 100);
  // Gösterilen olasılık gerçek çekilişle aynı ağırlıkları kullanır.
  const counts = {};
  let seed = 1;
  const rng = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 20000; i += 1) { const r = shop.pickChest(pool, rng).rarity; counts[r] = (counts[r] || 0) + 1; }
  odds.forEach((o) => assert.ok(Math.abs((counts[o.rarity] || 0) / 200 - o.percent) < 1.5, `${o.rarity}: ${(counts[o.rarity] || 0) / 200} vs ${o.percent}`));

  E.addCoins(shop.CHEST_PRICE);
  const limited = Cat.ITEMS.find((i) => i.rarity === 'limited');
  assert.equal(E.openChest(limited.id, NOW), false, 'limited never from chest');
  assert.equal(E.openChest(plain.id, NOW), false, 'shop frame never from chest');
  assert.equal(E.openChest('frame-diamond-halo', NOW), false, 'level frame never from chest');
  assert.equal(E.openChest(pool[0].id, NOW), true);
  assert.equal(E.coins(), 0);
  assert.equal(E.openChest(pool[1].id, NOW), false, 'no balance left');
});

test('equip: slot must match, item must be owned; free only for default or reached level items', () => {
  globalThis.PyQuestApp = { level: () => 3 };
  assert.equal(E.equip('frame', plain.id), false, 'not owned');
  assert.equal(E.equip('frame', plain.id, true), false, 'free does not unlock shop items');
  assert.equal(E.equip('frame', 'frame-gearworks', true), false, 'level 8 frame at level 3');
  assert.equal(E.equip('frame', 'frame-porcelain', true), true, 'level 3 frame at level 3');
  assert.equal(E.equip('avatar', 'frame-porcelain', true), false, 'wrong slot');
  assert.equal(E.equip('avatar', 'avatar-python', true), true, 'default item');
  assert.equal(E.equip('frame', 'frame-made-up', true), false, 'unknown id');
  E.addCoins(99999);
  E.buy(plain.id, plain.price, NOW);
  assert.equal(E.equip('avatar', plain.id), false, 'owned but wrong slot');
  assert.equal(E.equip('frame', plain.id), true);
  assert.equal(E.equipped('frame'), plain.id);
  assert.equal(E.equip('frame', null), true);
  assert.equal(E.equipped('frame'), null);
  delete globalThis.PyQuestApp;
  data.set('pyquest_xp', String(7 * 200)); // seviye 8 (PyQuestApp yoksa kayıtlı XP'den)
  assert.equal(E.equip('frame', 'frame-gearworks', true), true);
});

test('acquisition date: grant records it, old saves stay valid, backup/restore keeps it', () => {
  data.set(E.KEYS.inventory, JSON.stringify(['avatar-ninja'])); // eski kayıt: tarih anahtarı yok
  assert.equal(E.acquiredAt('avatar-ninja'), null);
  assert.equal(E.owns('avatar-ninja'), true);
  assert.equal(E.grant('badge-collector', 'achievement', NOW), true);
  assert.equal(E.acquiredAt('badge-collector'), NOW.toISOString());
  assert.equal(E.acquiredAt('avatar-ninja'), null);
  data.set(E.KEYS.acquired, '{bad');
  assert.equal(E.acquiredAt('badge-collector'), null, 'corrupt map reads as empty');
  data.set(E.KEYS.acquired, JSON.stringify({ 'badge-collector': NOW.toISOString() }));

  const backup = P.buildBackup([...data.entries()]);
  const restored = new Map(P.parseBackup(backup));
  assert.equal(restored.get(E.KEYS.acquired), data.get(E.KEYS.acquired));
  data.clear();
  restored.forEach((value, key) => data.set(key, value));
  assert.equal(E.acquiredAt('badge-collector'), NOW.toISOString());
  assert.ok(Object.values(E.KEYS).includes('pyquest_acquired_v1'), 'progress reset clears it (app.js uses KEYS)');
  const bad = JSON.stringify({ format: 'pyquest-backup-v1', data: { pyquest_acquired_v1: '{"x":"not a date"}' } });
  assert.throws(() => P.parseBackup(bad));
});

test('search folds Turkish case and accents across both languages', () => {
  assert.equal(shop.foldText('IŞIK İçin ĞÜÇ'), 'isik icin guc');
  const item = { name: 'Işıltılı Çerçeve', en: 'Shiny Frame', desc: 'Göz alıcı', enDesc: 'Eye-catching' };
  assert.ok(shop.matchesSearch(item, 'isilti'));
  assert.ok(shop.matchesSearch(item, 'IŞILTI'));
  assert.ok(shop.matchesSearch(item, 'goz cerceve'));
  assert.ok(shop.matchesSearch(item, 'eye'));
  assert.ok(shop.matchesSearch(item, '  '));
  assert.equal(shop.matchesSearch(item, 'ateş'), false);
});

test('filter by slot, category, rarity, new and limited', () => {
  const items = Cat.ITEMS;
  const neon = shop.filterItems(items, { slot: 'frame', category: 'neon' });
  assert.ok(neon.length >= 4 && neon.every((i) => i.category === 'neon'));
  assert.ok(shop.filterItems(items, { rarity: 'mythic' }).every((i) => i.rarity === 'mythic'));
  assert.ok(shop.filterItems(items, { onlyNew: true }).every((i) => i.isNew));
  const limited = shop.filterItems(items, { onlyLimited: true });
  assert.ok(limited.length >= 3 && limited.every((i) => i.rarity === 'limited'));
  assert.equal(shop.filterItems(items, {}).length, items.length);
  assert.deepEqual(shop.filterItems(items, { query: 'zzzz-nothing' }), []);
});

test('sort by price, rarity and newest is stable; unpriced items sink in price-asc', () => {
  const list = [
    { id: 'a', price: 300, rarity: 'rare' }, { id: 'b', price: 0, rarity: 'mythic' },
    { id: 'c', price: 100, rarity: 'common', isNew: true }, { id: 'd', price: 300, rarity: 'epic' },
  ];
  const ids = (sorted) => sorted.map((i) => i.id);
  assert.deepEqual(ids(shop.sortItems(list, 'price-asc')), ['c', 'a', 'd', 'b']);
  assert.deepEqual(ids(shop.sortItems(list, 'price-desc')), ['a', 'd', 'c', 'b']);
  assert.deepEqual(ids(shop.sortItems(list, 'rarity')), ['b', 'd', 'a', 'c']);
  assert.deepEqual(ids(shop.sortItems(list, 'newest')), ['c', 'd', 'b', 'a']);
  assert.deepEqual(ids(shop.sortItems(list, 'default')), ['a', 'b', 'c', 'd']);
  assert.deepEqual(ids(list), ['a', 'b', 'c', 'd'], 'input not mutated');
});

test('inventory lists owned and unlocked items, frames first, newest acquisition first', () => {
  const owned = ['avatar-ninja', plain.id, 'frame-pixel'];
  const dates = { [plain.id]: '2026-12-01T10:00:00.000Z', 'frame-pixel': '2026-12-05T10:00:00.000Z' };
  const list = shop.inventoryItems(Cat.ITEMS, { owns: (id) => owned.includes(id), level: 3, acquiredAt: (id) => dates[id] || null });
  const ids = list.map((i) => i.id);
  assert.equal(list[0].slot, 'frame');
  assert.ok(ids.indexOf('frame-pixel') < ids.indexOf(plain.id), 'newer first');
  assert.ok(ids.includes('frame-porcelain'), 'level 3 frame unlocked');
  assert.ok(!ids.includes('frame-gearworks'), 'level 8 frame locked');
  assert.ok(ids.includes('avatar-python') && ids.includes('avatar-ninja'));
  const lastFrame = ids.map((id) => get(id).slot).lastIndexOf('frame');
  assert.ok(list.slice(0, lastFrame + 1).every((i) => i.slot === 'frame'));
});

test('button state: expired limited edition and the level frames', () => {
  const ctx = { coins: 9999, level: 1, owned: false, equipped: false, price: 1500 };
  const limited = Cat.ITEMS.find((i) => i.rarity === 'limited');
  assert.equal(shop.buttonState(limited, { ...ctx, now: new Date(2027, 2, 1) }).kind, 'expired');
  assert.equal(shop.buttonState(limited, { ...ctx, now: NOW }).kind, 'buy');
  assert.deepEqual(shop.buttonState(get('frame-diamond-halo'), ctx), { kind: 'level', level: 40 });
  assert.deepEqual(shop.buttonState(get('frame-diamond-halo'), { ...ctx, level: 40 }), { kind: 'equip', free: true });
});
