// js/app-core.js is an ES module for the renderer; here it is loaded with just enough fake browser globals.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const store = new Map([['pyquest_xp', '150'], ['pyquest_daily_goal', '1000']]);
const events = [];
const toasts = [];
const element = () => ({
  style: {}, dataset: {}, textContent: '', innerHTML: '', title: '',
  classList: { toggle() {}, add() {}, remove() {} }, setAttribute() {}, removeAttribute() {},
});
const lessons = [{ id: 1, track: 'python', title: '1. A', xp: 10, task: '', chapter: 1 }, { id: 2, track: 'python', title: '2. B', xp: 10, task: '', chapter: 1 }];
Object.assign(globalThis, {
  LANG: 'tr', LOCALE: 'tr-TR', LESSONS: lessons, CHAPTERS: [{ id: 1 }], BADGES: [{ id: 'b', title: 'B', desc: '', check: () => false }],
  localizeCurriculum() {}, translatePage() {}, themeById: (id) => ({ id: id === 'light' ? 'light' : 'dark' }),
  t: (text) => text,
  Icons: { svg: () => '', badgeIcon: () => '' },
  Animator: { showToast: (text) => toasts.push(text), floatText() {} },
  SoundFX: { isMuted: () => false },
  document: {
    visibilityState: 'visible', documentElement: element(),
    getElementById: element, querySelectorAll: () => [], addEventListener() {},
  },
  window: { addEventListener() {}, setInterval() {}, dispatchEvent: (event) => events.push(event), PyQuestLevelUp: {} },
});
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: (key) => store.delete(key),
  },
});

const load = import(pathToFileURL(path.join(__dirname, '..', 'js', 'app-core.js')).href);
const dayKey = (offset) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

test('readStoredJSON returns the fallback for corrupt or wrongly shaped data', async () => {
  const { readStoredJSON } = await load;
  store.set('pq_test', '{bad json');
  assert.deepEqual(readStoredJSON('pq_test', { ok: 1 }), { ok: 1 });
  store.set('pq_test', '[1,2]');
  assert.deepEqual(readStoredJSON('pq_test', {}), {});
  assert.deepEqual(readStoredJSON('pq_test', []), [1, 2]);
  store.delete('pq_test');
  assert.deepEqual(readStoredJSON('pq_test', []), []);
});

test('getStreak keeps the streak for today or yesterday and drops it after a missed day', async () => {
  const { getStreak, todayKey } = await load;
  assert.equal(todayKey(), dayKey(0));
  store.delete('pyquest_last_date');
  assert.equal(getStreak(), 0);
  store.set('pyquest_streak', '4');
  for (const [offset, expected] of [[0, 4], [-1, 4], [-2, 0], [-10, 0]]) {
    store.set('pyquest_last_date', dayKey(offset));
    assert.equal(getStreak(), expected, `last activity ${offset} days ago`);
  }
});

test('awardXp sums XP, levels up every 200 XP and extends a consecutive streak', async () => {
  const core = await load;
  store.set('pyquest_last_date', dayKey(-1));
  store.set('pyquest_streak', '4');
  assert.equal(core.xp, 150);
  events.length = 0;
  core.awardXp(60);
  core.awardXp(189);
  assert.equal(core.xp, 399);
  core.awardXp(1);
  assert.equal(core.xp, 400);
  assert.equal(store.get('pyquest_xp'), '400');
  assert.equal(store.get('pyquest_daily_xp'), '250');
  assert.equal(store.get('pyquest_streak'), '5');
  assert.equal(core.getStreak(), 5);
  const xpEvents = events.filter((event) => event.type === 'pyquest:xp').map((event) => event.detail);
  assert.deepEqual(xpEvents, [{ amount: 60, total: 210, level: 2 }, { amount: 189, total: 399, level: 2 }, { amount: 1, total: 400, level: 3 }]);
  const levelUps = events.filter((event) => event.type === 'pyquest:level-up').map((event) => event.detail);
  assert.deepEqual(levelUps, [{ level: 2, previous: 1 }, { level: 3, previous: 2 }]);
});

test('a missed day resets the streak to 1 on the next XP', async () => {
  const core = await load;
  store.set('pyquest_last_date', dayKey(-3));
  store.set('pyquest_streak', '9');
  core.awardXp(5);
  assert.equal(store.get('pyquest_streak'), '1');
  assert.equal(core.getStreak(), 1);
});
