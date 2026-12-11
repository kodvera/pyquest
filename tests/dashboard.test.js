// Genel Bakış: seri kartı, bugünün hedefi ve ilk açılış turu için saf kurallar (core.js).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { streakSummary, todayTargets, shouldShowOnboarding, onboardingStep, getWeeklyActivity } = require('../core');

test('streak card message for 0, 1 and 7 days', () => {
  assert.deepEqual(streakSummary(0, false), { days: 0, message: 'start', atRisk: true });
  assert.deepEqual(streakSummary(1, true), { days: 1, message: 'good', atRisk: false });
  assert.deepEqual(streakSummary(2, true).message, 'good');
  assert.deepEqual(streakSummary(7, false), { days: 7, message: 'keep', atRisk: true });
  assert.equal(streakSummary('bozuk', true).days, 0);
  assert.equal(streakSummary(-3, true).days, 0);
});

test('week strip ignores broken, missing and future activity entries', () => {
  const today = new Date(2026, 11, 11);
  const history = { '2026-12-11': 30, '2026-12-10': 'x', '2026-12-09': -5, '2026-12-12': 99, '2027-01-01': 50 };
  const week = getWeeklyActivity(history, today);
  assert.equal(week.length, 7);
  assert.equal(week[6].key, '2026-12-11');
  assert.equal(week[6].today, true);
  assert.deepEqual(week.map((d) => d.xp), [0, 0, 0, 0, 0, 0, 30]);
  assert.ok(week.every((d) => d.key <= '2026-12-11'), 'gelecek gün şeritte yok');
  assert.deepEqual(getWeeklyActivity(null, today).map((d) => d.xp), [0, 0, 0, 0, 0, 0, 0]);
  assert.deepEqual(getWeeklyActivity(undefined, today).map((d) => d.xp), [0, 0, 0, 0, 0, 0, 0]);
});

test('today targets pick up to 3 unfinished lessons from the next one', () => {
  const base = { today: '2026-12-11', track: 'python', ids: [1, 2, 3, 4, 5, 6] };
  assert.deepEqual(todayTargets(null, { ...base, done: new Set([1, 3]), startId: 2 }).ids, [2, 4, 5]);
  assert.deepEqual(todayTargets(null, { ...base, done: new Set([1, 2, 3, 4]), startId: 5 }).ids, [5, 6]);
  // Bilinmeyen başlangıç: yolun başından.
  assert.deepEqual(todayTargets(null, { ...base, done: new Set(), startId: 99 }).ids, [1, 2, 3]);
});

test('today targets are kept for the same day so finished rows stay as done', () => {
  const stored = { date: '2026-12-11', track: 'python', ids: [2, 3, 4], celebrated: false };
  const args = { today: '2026-12-11', track: 'python', ids: [1, 2, 3, 4, 5, 6], done: new Set([1, 2, 3, 4]), startId: 5 };
  assert.equal(todayTargets(stored, args), stored);
  // Yeni gün, başka yol ya da bozuk kayıt: yeniden seçilir.
  assert.deepEqual(todayTargets(stored, { ...args, today: '2026-12-12' }).ids, [5, 6]);
  assert.deepEqual(todayTargets({ ...stored, track: 'js' }, args).ids, [5, 6]);
  assert.deepEqual(todayTargets({ ...stored, ids: 'x' }, args).ids, [5, 6]);
  assert.deepEqual(todayTargets({ ...stored, ids: [2, 999] }, args).ids, [5, 6]);
});

test('today targets are empty when the whole path is finished', () => {
  const goal = todayTargets(null, { today: '2026-12-11', track: 'python', ids: [1, 2], done: new Set([1, 2]), startId: 2 });
  assert.deepEqual(goal, { date: '2026-12-11', track: 'python', ids: [], celebrated: false });
});

test('onboarding shows once: missing value shows, done hides', () => {
  assert.equal(shouldShowOnboarding(null), true);
  assert.equal(shouldShowOnboarding(''), true);
  assert.equal(shouldShowOnboarding('done'), false);
  // Güncelleyen eski kullanıcı turu görmez.
  assert.equal(shouldShowOnboarding(null, true), false);
});

test('onboarding steps: skip never opens a lesson, start on the last step does', () => {
  assert.deepEqual(onboardingStep(0, 'next'), { step: 1 });
  assert.deepEqual(onboardingStep(1, 'back'), { step: 0 });
  assert.deepEqual(onboardingStep(0, 'back'), { step: 0 });
  assert.deepEqual(onboardingStep(1, 'skip'), { done: true, start: false });
  assert.deepEqual(onboardingStep(0, null), { done: true, start: false });
  assert.deepEqual(onboardingStep(2, 'next'), { done: true, start: true });
});
