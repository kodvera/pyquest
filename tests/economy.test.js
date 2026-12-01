const test = require('node:test');
const assert = require('node:assert/strict');

const data = new Map();
globalThis.localStorage = {
  getItem: (key) => (data.has(key) ? data.get(key) : null),
  setItem: (key, value) => data.set(key, String(value)),
  removeItem: (key) => data.delete(key),
};
const E = require('../economy.js');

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

test('satın alma tek sefer olur ve parayı bir kez düşer', () => {
  E.addCoins(300);
  assert.equal(E.buy('avatar-robot', 200), true);
  assert.equal(E.buy('avatar-robot', 200), false);
  assert.equal(E.coins(), 100);
  assert.equal(E.buy('frame-gold', 150), false);
  assert.deepEqual(E.inventory(), ['avatar-robot']);
});

test('sahip olunmayan eşya kuşanılamaz; free ve null çalışır', () => {
  assert.equal(E.equip('avatar', 'avatar-robot'), false);
  assert.equal(E.equip('avatar', 'avatar-snake', true), true);
  assert.equal(E.equipped('avatar'), 'avatar-snake');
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
