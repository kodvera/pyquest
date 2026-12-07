const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const Emblem = require('../league-emblem');
const { LEAGUES } = require('../leaderboard');
const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

function fakeDocument() {
  const createElement = (tag) => {
    const node = { tag, className: '', attrs: {}, children: [] };
    node.setAttribute = (k, v) => { node.attrs[k] = v; };
    node.appendChild = (child) => { node.children.push(child); return child; };
    return node;
  };
  return { createElement };
}

test('ranks follow the server leagues; only conqueror is extra', () => {
  assert.deepEqual(Emblem.RANKS.slice(0, LEAGUES.length), LEAGUES.map((l) => l.id));
  assert.deepEqual(Emblem.RANKS.slice(LEAGUES.length), [Emblem.UPCOMING.id]);
});

test('rank ids and tier numbers map to the same asset; bad values fall back to bronze', () => {
  Emblem.RANKS.forEach((id, tier) => {
    assert.equal(Emblem.srcOf(id), `assets/leagues/${id}.svg`);
    assert.equal(Emblem.srcOf(tier), Emblem.srcOf(id));
  });
  for (const bad of [undefined, null, NaN, -3, 'wood']) assert.equal(Emblem.tierOf(bad), 0);
  assert.equal(Emblem.tierOf(99), 7);
});

test('every emblem is a distinct, scalable, self-contained SVG without text or a backdrop', () => {
  const files = Emblem.RANKS.map((id) => read(Emblem.srcOf(id)));
  assert.equal(new Set(files).size, 8);
  files.forEach((svg, i) => {
    assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 256 256">/, Emblem.RANKS[i]);
    assert.doesNotMatch(svg, /<(text|image|script|rect)\b|href=|NaN|undefined/, Emblem.RANKS[i]);
    assert.ok(svg.length < 40 * 1024, Emblem.RANKS[i]);
    const ids = new Set([...svg.matchAll(/ id="(\w+)"/g)].map((m) => m[1]));
    [...svg.matchAll(/url\(#(\w+)\)/g)].forEach((m) => assert.ok(ids.has(m[1]), m[1]));
  });
});

test('create: size, state, tooltip and animation layers', () => {
  globalThis.document = fakeDocument();
  globalThis.PyQuestHub = { LEAGUES };
  try {
    const gold = Emblem.create('gold', { size: 'lg', state: 'locked' });
    assert.equal(gold.className, 'le le-lg hl-tier-2 is-locked');
    assert.equal(gold.title, 'Altın Ligi (kilitli)');
    assert.equal(gold.attrs['aria-label'], gold.title);
    assert.equal(gold.children.length, 1);
    const quiet = Emblem.create(0, { decorative: true });
    assert.deepEqual(quiet.attrs, { 'aria-hidden': 'true' });
    assert.equal(quiet.title, undefined);
    assert.equal(Emblem.create(2, { animated: true }).children.length, 2);
    assert.equal(Emblem.create(6, { animated: true }).children.length, 6);
    assert.equal(Emblem.create(7, { animated: true, state: 'upcoming' }).title, 'Fatih Ligi (yakında)');
  } finally { delete globalThis.document; delete globalThis.PyQuestHub; }
});

test('no league emoji is left in the league modules', () => {
  for (const file of ['hub-league.js', 'leaderboard.js', 'league-emblem.js', 'profile.js']) assert.doesNotMatch(read(file), /🥉|🥈|🥇|💠|💎|🎖|👑|🔷/u, file);
  assert.doesNotMatch(read('catalog.js'), /'league-\w+', '[^']/);
});
