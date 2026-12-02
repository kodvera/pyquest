const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// themes.js düz bir tarayıcı betiği; THEMES'i bir sanal bağlamda okuyup globale koyarız.
const context = {};
vm.runInNewContext(`${fs.readFileSync(path.join(__dirname, '..', 'themes.js'), 'utf8')}\nthis.THEMES = THEMES;`, context);
globalThis.THEMES = context.THEMES;
const { PyQuestCatalog: Catalog } = require('../catalog');
const { SLOTS } = require('../economy');

test('every item id is unique and follows the slot prefix', () => {
  const ids = Catalog.ITEMS.map((item) => item.id);
  assert.equal(new Set(ids).size, ids.length);
  Catalog.ITEMS.forEach((item) => assert.ok(item.id.startsWith(`${item.slot}-`), item.id));
});

test('every item has a valid slot, rarity, source and both names', () => {
  Catalog.ITEMS.forEach((item) => {
    assert.ok(SLOTS.includes(item.slot), item.id);
    assert.ok(Catalog.RARITY[item.rarity], item.id);
    assert.ok(['shop', 'level', 'quest', 'default', 'league'].includes(item.source), item.id);
    for (const key of ['name', 'en', 'desc', 'enDesc']) assert.ok(typeof item[key] === 'string' && item[key].trim(), `${item.id}.${key}`);
    if (item.slot === 'avatar' || item.slot === 'badge') assert.ok(item.glyph, item.id);
  });
  Object.values(Catalog.RARITY).forEach((r) => {
    assert.match(r.color, /^#[0-9a-f]{6}$/i);
    assert.ok(r.name && r.en);
  });
});

test('each slot has the expected amount of content', () => {
  const count = (slot) => Catalog.bySlot(slot).length;
  assert.ok(count('avatar') >= 14);
  assert.ok(count('frame') >= 8);
  assert.ok(count('title') >= 12);
  assert.ok(count('badge') >= 8);
  assert.ok(count('theme') >= 3);
});

test('prices fit the source and the economy ranges', () => {
  Catalog.ITEMS.forEach((item) => {
    assert.ok(Number.isInteger(item.price), item.id);
    if (item.source === 'shop') assert.ok(item.price >= 50 && item.price <= 1500, `${item.id}: ${item.price}`);
    else assert.equal(item.price, 0, item.id);
    if (item.source === 'level') assert.ok(Number.isInteger(item.unlockLevel) && item.unlockLevel >= 2, item.id);
    if (item.rarity === 'legendary' && item.source === 'shop') assert.ok(item.price >= 800, item.id);
  });
});

test('paid themes exist in THEMES and the original nine stay free', () => {
  const themeItems = Catalog.bySlot('theme');
  themeItems.forEach((item) => {
    const theme = context.THEMES.find((t) => `theme-${t.id}` === item.id);
    assert.ok(theme, item.id);
    assert.equal(theme.price, item.price);
  });
  assert.equal(themeItems.length, context.THEMES.filter((t) => t.price > 0).length);
  const original = ['dark', 'midnight', 'ide', 'ocean', 'forest', 'sunset', 'light', 'paper', 'mint'];
  original.forEach((id) => assert.equal(context.THEMES.find((t) => t.id === id).price, undefined, id));
  assert.equal(new Set(context.THEMES.map((t) => t.id)).size, context.THEMES.length);
});

test('paid theme colour blocks exist in cosmetics.css', () => {
  const css = fs.readFileSync(path.join(__dirname, '..', 'cosmetics.css'), 'utf8');
  Catalog.bySlot('theme').forEach((item) => assert.ok(css.includes(`[data-skin="${item.themeId}"]`), item.id));
  Catalog.bySlot('frame').forEach((item) => assert.ok(css.includes(`.cos-${item.id}`), item.id));
});

test('isAvailable: default, level, owned and locked items', () => {
  const get = (id) => Catalog.get(id);
  assert.equal(Catalog.isAvailable(get('avatar-python'), { level: 1, owns: () => false }), true);
  assert.equal(Catalog.isAvailable(get('avatar-dragon'), { level: 19, owns: () => false }), false);
  assert.equal(Catalog.isAvailable(get('avatar-dragon'), { level: 20, owns: () => false }), true);
  assert.equal(Catalog.isAvailable(get('avatar-ninja'), { level: 50, owns: () => false }), false);
  assert.equal(Catalog.isAvailable(get('avatar-ninja'), { level: 1, owns: (id) => id === 'avatar-ninja' }), true);
  assert.equal(Catalog.isAvailable(get('avatar-ninja'), { owns: ['avatar-ninja'] }), true);
  assert.equal(Catalog.isAvailable(get('badge-streak-7'), { level: 99, owns: new Set() }), false);
  assert.equal(Catalog.isAvailable(null, { level: 99 }), false);
});

test('get, bySlot and name helpers', () => {
  assert.equal(Catalog.get('nope'), null);
  assert.equal(Catalog.get('title-rookie').slot, 'title');
  assert.equal(Catalog.nameOf(Catalog.get('title-rookie')), 'Çaylak Kodcu');
  assert.equal(Catalog.nameOf(null), '');
  assert.ok(Catalog.descOf(Catalog.get('frame-gold')).length > 0);
});

test('league rewards: exactly the ids the hub contract lists, all source league', () => {
  const ids = Catalog.ITEMS.filter((item) => item.source === 'league').map((item) => item.id).sort();
  assert.deepEqual(ids, [
    ...['silver', 'gold', 'platinum', 'diamond', 'master', 'grandmaster'].map((tier) => `badge-league-${tier}`),
    'title-weekly-champion',
  ].sort());
});
