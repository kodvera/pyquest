const test = require('node:test');
const assert = require('node:assert');
const { PATHS, svg } = require('../title-icons');

const KEYS = `rookie print indent loop list syntax legend bug-hunter night-owl semicolon recursion error-whisperer oracle streak-beast treasure weekly-champion
first-steps knowledge-seeker curious-mind dedicated-learner scholar grand-scholar eternal-student knowledge-master intellectual enlightened-mind
py-apprentice py-explorer py-developer py-specialist py-virtuoso py-master py-architect code-alchemist pythonic-one
code-explorer code-craftsman logic-master algorithmist debugging-specialist code-engineer software-architect master-coder digital-architect compiler
first-streak consistent-mind daily-practitioner relentless-learner unstoppable iron-discipline persistent-soul marathoner never-give-up legendary-dedication
challenge-hunter problem-solver puzzle-breaker logic-hunter elite-solver critical-thinker master-strategist challenger impossible-conqueror ultimate-solver
founding-member early-pioneer veteran community-legend the-architect legendary-mind hidden-genius chosen-one eternal-legend grandmaster`.split(/\s+/);

// Walks a path and returns every end/control point in absolute coordinates.
function points(d) {
  const ARGS = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
  assert.match(d, /^[Mm][MmLlHhVvCcSsQqTtAaZz\d\s.-]*$/, d);
  const out = [];
  let x = 0, y = 0, start = [0, 0];
  for (const [, cmd, rest] of d.matchAll(/([a-z])([^a-z]*)/gi)) {
    const up = cmd.toUpperCase();
    const rel = cmd !== up;
    const nums = (rest.match(/-?(\d+(\.\d+)?|\.\d+)/g) || []).map(Number);
    const n = ARGS[up];
    if (!n) { [x, y] = start; continue; }
    assert.ok(nums.length && nums.length % n === 0, `bad argument count for ${cmd} in ${d}`);
    for (let i = 0; i < nums.length; i += n) {
      const a = nums.slice(i, i + n);
      const bx = rel ? x : 0, by = rel ? y : 0;
      if (up === 'H') x = bx + a[0];
      else if (up === 'V') y = by + a[0];
      else {
        for (let j = up === 'A' ? 5 : 0; j < n - 2; j += 2) out.push([bx + a[j], by + a[j + 1]]);
        x = bx + a[n - 2];
        y = by + a[n - 1];
      }
      if (up === 'M' && i === 0) start = [x, y];
      out.push([x, y]);
    }
  }
  return out;
}

const inside = (v, what) => assert.ok(v >= 1.5 - 1e-6 && v <= 22.5 + 1e-6, `${what}: ${v} out of bounds`);

test('exactly the 75 title keys', () => {
  assert.strictEqual(KEYS.length, 75);
  assert.deepStrictEqual(Object.keys(PATHS).sort(), [...KEYS].sort());
});

test('all drawings are distinct', () => {
  assert.strictEqual(new Set(Object.values(PATHS).map((s) => s.replace(/\s+/g, ''))).size, 75);
});

test('only allowed elements and attributes, coordinates in bounds, small', () => {
  const ATTRS = /^(d|cx|cy|r|rx|ry|x|y|width|height|points|fill|stroke|stroke-width|opacity|transform)$/;
  for (const [key, markup] of Object.entries(PATHS)) {
    assert.strictEqual(markup.replace(/<(path|circle|rect|polygon|ellipse)( [a-z-]+="[^"<>]*")*\/>/g, ''), '', key);
    for (const [, name, value] of markup.matchAll(/ ([a-z-]+)="([^"]*)"/g)) {
      assert.match(name, ATTRS, key);
      if (name === 'd') for (const [px, py] of points(value)) { inside(px, key); inside(py, key); }
    }
    for (const [el] of markup.matchAll(/<(circle|ellipse|rect)[^>]*>/g)) {
      const a = Object.fromEntries([...el.matchAll(/ ([a-z]+)="([\d.]+)"/g)].map((m) => [m[1], Number(m[2])]));
      const box = el.startsWith('<rect')
        ? [a.x, a.y, a.x + a.width, a.y + a.height]
        : [a.cx - (a.r ?? a.rx), a.cy - (a.r ?? a.ry), a.cx + (a.r ?? a.rx), a.cy + (a.r ?? a.ry)];
      box.forEach((v) => inside(v, key));
    }
    assert.ok(Buffer.byteLength(svg(key, 48)) < 1500, `${key} too large`);
  }
});

test('svg() accepts prefixed ids and rejects unknown ones', () => {
  assert.strictEqual(svg('title-rookie', 16), svg('rookie', 16));
  assert.match(svg('rookie'), /^<svg class="title-icon" viewBox="0 0 24 24" width="24" height="24" .*<\/svg>$/);
  for (const bad of ['nope', 'toString', '__proto__', '', undefined]) assert.strictEqual(svg(bad), '');
});
