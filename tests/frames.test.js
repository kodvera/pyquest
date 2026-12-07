const { test } = require('node:test');
const assert = require('node:assert/strict');
const Data = require('../frame-catalog');
const Engine = require('../frame-engine');
require('../frame-art-a');
require('../frame-art-b');
require('../frame-art-c');

const items = Data.items();

// Gerçek tuvalin hata fırlattığı durumları taklit eden sahte 2D bağlam.
function stubContext() {
  const ink = { count: 0 };
  const finite = (...n) => n.forEach((v) => assert.ok(Number.isFinite(v), `finite: ${v}`));
  const radius = (r) => assert.ok(Number.isFinite(r) && r >= 0, `radius: ${r}`);
  const gradient = { addColorStop(offset, color) { assert.ok(offset >= 0 && offset <= 1, `stop: ${offset}`); assert.ok(typeof color === 'string' && !/NaN|undefined/.test(color), `color: ${color}`); } };
  const special = {
    arc: (x, y, r) => { finite(x, y); radius(r); },
    ellipse: (x, y, rx, ry) => { finite(x, y); radius(rx); radius(ry); },
    createRadialGradient: (x0, y0, r0, x1, y1, r1) => { finite(x0, y0, x1, y1); radius(r0); radius(r1); return gradient; },
    createLinearGradient: (...n) => { finite(...n); return gradient; },
    createConicGradient: (...n) => { finite(...n); return gradient; },
    moveTo: (x, y) => finite(x, y),
    lineTo: (x, y) => finite(x, y),
    getLineDash: () => [],
    measureText: () => ({ width: 10 }),
  };
  const store = {};
  const g = new Proxy(store, {
    get(target, key) {
      if (key in target) return target[key];
      // motorun yüz deliği ve kenar sönümü (destination-out) çizim sayılmaz
      if (['fill', 'stroke', 'fillRect', 'strokeRect', 'fillText', 'drawImage'].includes(key)) return () => { if (target.globalCompositeOperation !== 'destination-out') ink.count += 1; };
      return special[key] || (() => {});
    },
    set(target, key, value) { target[key] = value; return true; },
  });
  return { g, ink };
}

test('at least 40 canvas frames, unique, 4+ per category', () => {
  assert.ok(items.length >= 40);
  assert.equal(new Set(items.map((i) => i.id)).size, items.length);
  Object.keys(Data.CATEGORIES).filter((c) => c !== 'classic')
    .forEach((c) => assert.ok(items.filter((i) => i.category === c).length >= 4, c));
  items.forEach((i) => assert.match(i.id, /^[a-z0-9-]{1,40}$/)); // sunucu kuralı
});

for (const file of ['a', 'b', 'c']) {
  test(`frame-art-${file} paints every frame assigned to it`, () => {
    items.filter((i) => i.assetPath.startsWith(`frame-art-${file}.js`)).forEach((item) => {
      assert.ok(Engine.has(item.id), `no renderer: ${item.id}`);
      for (const t of [0, 0.37, 1.7, 5.5, 61.3, 100000.25]) {
        const { g, ink } = stubContext();
        assert.doesNotThrow(() => Engine.render(g, item.id, 200, t), `${item.id} t=${t}`);
        assert.ok(ink.count > 0, `${item.id} draws nothing at t=${t}`);
      }
    });
  });
}

test('every renderer belongs to a catalog frame', () => {
  const known = new Set(items.map((i) => i.id));
  Engine.ids().forEach((id) => assert.ok(known.has(id), id));
});
