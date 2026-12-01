const { test } = require('node:test');
const assert = require('node:assert/strict');
const L = require('../levelup');

const ITEMS = [
  { id: 'title-print', source: 'level', unlockLevel: 2 },
  { id: 'avatar-fox', source: 'level', unlockLevel: 3 },
  { id: 'title-indent', source: 'level', unlockLevel: 4 },
  { id: 'avatar-owl', source: 'level', unlockLevel: 5 },
  { id: 'avatar-coffee', source: 'shop', price: 80 },
];

test('seviye aralığında açılan ödüller (alt sınır hariç, üst dahil)', () => {
  assert.deepEqual(L.unlockedBetween(ITEMS, 2, 3).map((i) => i.id), ['avatar-fox']);
  assert.deepEqual(L.unlockedBetween(ITEMS, 1, 5).map((i) => i.id), ['title-print', 'avatar-fox', 'title-indent', 'avatar-owl']);
  assert.deepEqual(L.unlockedBetween([...ITEMS].reverse(), 3, 5).map((i) => i.id), ['title-indent', 'avatar-owl']);
  assert.deepEqual(L.unlockedBetween(ITEMS, 5, 9), []);
  assert.deepEqual(L.unlockedBetween(null, 1, 9), []);
});

test('art arda seviye atlamaları tek ekranda birleşir', () => {
  let p = L.mergeLevelUp(null, { level: 3, previous: 2 });
  assert.deepEqual(p, { level: 3, previous: 2 });
  p = L.mergeLevelUp(p, { level: 4, previous: 3 });
  p = L.mergeLevelUp(p, { level: 5, previous: 4 });
  assert.deepEqual(p, { level: 5, previous: 2 });
  assert.deepEqual(L.unlockedBetween(ITEMS, p.previous, p.level).map((i) => i.id), ['avatar-fox', 'title-indent', 'avatar-owl']);
});

test('bozuk olay bekleyeni bozmaz; eksik previous level-1 sayılır', () => {
  assert.equal(L.mergeLevelUp(null, null), null);
  assert.equal(L.mergeLevelUp(null, { level: 'x' }), null);
  assert.equal(L.mergeLevelUp(null, { level: 1 }), null);
  assert.deepEqual(L.mergeLevelUp(null, { level: 6 }), { level: 6, previous: 5 });
  assert.deepEqual(L.mergeLevelUp(null, { level: 6, previous: 9 }), { level: 6, previous: 5 });
  const keep = { level: 4, previous: 3 };
  assert.equal(L.mergeLevelUp(keep, {}), keep);
});
