const test = require('node:test');
const assert = require('node:assert/strict');

const data = new Map();
globalThis.localStorage = {
  getItem: (key) => (data.has(key) ? data.get(key) : null),
  setItem: (key, value) => data.set(key, String(value)),
  removeItem: (key) => data.delete(key),
};
const E = require('../economy.js');
const { PyQuestCatalog: Cat } = require('../catalog.js');
const NOW = new Date(2026, 11, 7, 12);

test.beforeEach(() => data.clear());

test('PyCoin eklenir, harcanır, yetmezse hiçbir şey değişmez', () => {
  assert.equal(E.addCoins(120), 120);
  assert.equal(E.addCoins(-5), 120);
  assert.equal(E.spend(200), false);
  assert.equal(E.coins(), 120);
  assert.equal(E.spend(20), true);
  assert.equal(E.coins(), 100);
  assert.equal(E.totalEarned(), 120);
});

// buy() artık yalnız gerçek katalog eşyasını, bugünkü geçerli fiyattan satar (eski sahte kimlikler yerine gerçek eşyalar).
test('satın alma tek sefer olur ve parayı bir kez düşer', () => {
  const a = Cat.get('frame-pixel');
  const b = Cat.get('frame-gold');
  const price = E.priceFor(a, NOW);
  E.addCoins(price + 50);
  assert.equal(E.buy(a.id, price, NOW), true);
  assert.equal(E.buy(a.id, price, NOW), false);
  assert.equal(E.coins(), 50);
  assert.equal(E.buy(b.id, E.priceFor(b, NOW), NOW), false, 'bakiye yetmez');
  assert.deepEqual(E.inventory(), [a.id]);
});

test('sahip olunmayan eşya kuşanılamaz; free ve null çalışır', () => {
  assert.equal(E.equip('avatar', 'avatar-robot'), false);
  // free yalnız varsayılan/seviyesi gelmiş gerçek eşyada geçerli (eski sahte 'avatar-snake' yerine varsayılan avatar).
  assert.equal(E.equip('avatar', 'avatar-python', true), true);
  assert.equal(E.equipped('avatar'), 'avatar-python');
  assert.equal(E.equip('avatar', null), true);
  assert.equal(E.equipped('avatar'), null);
  assert.equal(E.equip('nope', 'x', true), false);
});

test('bozuk kayıtlar sıfır/boş sayılır', () => {
  data.set('pyquest_coins_v1', 'abc');
  data.set('pyquest_inventory_v1', '{bad');
  data.set('pyquest_equipped_v1', '[1]');
  assert.equal(E.coins(), 0);
  assert.deepEqual(E.inventory(), []);
  assert.equal(E.equipped('avatar'), null);
});

test('dinleyici değişikliği alır', () => {
  const reasons = [];
  const off = E.onChange((state, reason) => reasons.push([state.coins, reason]));
  E.addCoins(5, 'quest');
  off();
  E.addCoins(5);
  assert.deepEqual(reasons, [[5, 'quest']]);
});

test('kaldırılan temalar: bedeli bir kez iade edilir, envanter ve kuşanılanlar temizlenir', () => {
  E.addCoins(100);
  data.set(E.KEYS.inventory, JSON.stringify(['avatar-robot', 'theme-matrix', 'theme-gold-palace', 'theme-unknown']));
  data.set(E.KEYS.equipped, JSON.stringify({ avatar: 'avatar-robot', theme: 'theme-matrix' }));
  assert.equal(E.removeThemeItems(), 1300); // 400 + 900; fiyatı bilinmeyen tema 0
  assert.equal(E.coins(), 1400);
  assert.equal(E.totalEarned(), 100, 'iade kazanç sayılmaz');
  assert.deepEqual(E.inventory(), ['avatar-robot']);
  assert.deepEqual(E.snapshot().equipped, { avatar: 'avatar-robot' });
  assert.equal(E.removeThemeItems(), 0, 'ikinci çağrı iade etmez');
  assert.equal(E.coins(), 1400);
});

test('kaldırılan temalar: yazma hatasında hiçbir şey değişmez', () => {
  data.set(E.KEYS.coins, '50');
  data.set(E.KEYS.inventory, JSON.stringify(['theme-sakura']));
  const setItem = globalThis.localStorage.setItem;
  globalThis.localStorage.setItem = (key, value) => { if (key === E.KEYS.coins && value !== '50') throw new Error('quota'); setItem(key, value); };
  try {
    assert.equal(E.removeThemeItems(), 0);
  } finally {
    globalThis.localStorage.setItem = setItem;
  }
  assert.equal(E.coins(), 50);
  assert.deepEqual(E.inventory(), ['theme-sakura']);
  assert.equal(E.removeThemeItems(), 350);
  assert.equal(E.coins(), 400);
});

test('yapımcı: sınırsız bakiye, her eşyaya sahip, gerçek bakiye korunur', () => {
  E.addCoins(40);
  E.setCreator(true);
  assert.equal(E.isCreator(), true);
  assert.ok(E.coins() > 1e8);
  assert.equal(E.owns('frame-gold'), true);
  assert.equal(E.owns('olmayan-esya'), false);
  assert.equal(E.equip('frame', 'frame-gold'), true);
  assert.equal(E.spend(5000), true);
  E.addCoins(10);
  E.setCreator(false);
  assert.equal(E.coins(), 50, 'yapımcı kapanınca gerçek bakiye döner');
  assert.equal(E.owns('frame-gold'), false);
});
