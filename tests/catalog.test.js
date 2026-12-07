const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// themes.js düz bir tarayıcı betiği; THEMES'i bir sanal bağlamda okuruz.
const context = {};
vm.runInNewContext(`${fs.readFileSync(path.join(__dirname, '..', 'themes.js'), 'utf8')}\nthis.THEMES = THEMES; this.themeById = themeById;`, context);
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
    assert.ok(['shop', 'level', 'quest', 'default', 'league', 'title'].includes(item.source), item.id);
    for (const key of ['name', 'en', 'desc', 'enDesc']) assert.ok(typeof item[key] === 'string' && item[key].trim(), `${item.id}.${key}`);
    if (item.slot === 'avatar' || item.slot === 'badge') assert.equal(Boolean(item.glyph), item.source !== 'league', item.id); // lig rozetleri amblem kullanır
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
  assert.equal(count('theme'), 0);
});

test('prices fit the source and the economy ranges', () => {
  Catalog.ITEMS.forEach((item) => {
    assert.ok(Number.isInteger(item.price), item.id);
    if (item.source === 'shop') assert.ok(item.price >= 50 && item.price <= (item.slot === 'frame' ? 50000 : 2000), `${item.id}: ${item.price}`);
    else assert.equal(item.price, 0, item.id);
    if (item.source === 'level') assert.ok(Number.isInteger(item.unlockLevel) && item.unlockLevel >= 2, item.id);
    if (item.rarity === 'legendary' && item.source === 'shop') assert.ok(item.price >= 800, item.id);
    if (item.rarity === 'mythic' && item.source === 'shop') assert.ok(item.price >= 1500, item.id);
    // Hareketli çerçeveler kısa sürede alınamasın.
    if (item.source === 'shop' && (item.animationType === 'canvas' || ['frame-rainbow', 'frame-galaxy'].includes(item.id))) {
      assert.ok(item.price >= { common: 1500, uncommon: 3000, rare: 6000, epic: 12000, legendary: 25000, mythic: 50000, limited: 20000 }[item.rarity], item.id);
    }
  });
});

test('only the dark and light themes remain; old theme ids fall back by mode', () => {
  assert.deepEqual([...context.THEMES.map((t) => t.id)], ['dark', 'light']);
  context.THEMES.forEach((t) => assert.equal(t.price, undefined, t.id));
  for (const id of ['light', 'paper', 'mint', 'sakura']) assert.equal(context.themeById(id).id, 'light', id);
  for (const id of ['dark', 'midnight', 'ide', 'ocean', 'forest', 'sunset', 'emerald', 'matrix', 'synthwave', 'gold-palace', 'nope', null]) {
    assert.equal(context.themeById(id).id, 'dark', String(id));
  }
});

test('frame colour blocks exist in cosmetics.css', () => {
  const css = fs.readFileSync(path.join(__dirname, '..', 'cosmetics.css'), 'utf8');
  // canvas çerçeveleri frames.test.js'te denetlenir
  Catalog.bySlot('frame').filter((item) => item.animationType !== 'canvas')
    .forEach((item) => assert.ok(css.includes(`.cos-${item.id}`), item.id));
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
