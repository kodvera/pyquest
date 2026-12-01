const { test } = require('node:test');
const assert = require('node:assert/strict');
const L = require('../learnstats');

const DAY = '2026-12-01';

test('study seconds: first sighting is only a baseline, then daily diffs; resets and huge jumps are ignored', () => {
  const s = L.emptyState();
  L.addStudy(s, 5000, DAY);
  assert.equal(s.days[DAY], undefined);
  L.addStudy(s, 5300, DAY);
  L.addStudy(s, 5360, L.shiftDay(DAY, 1));
  assert.equal(s.days[DAY].s, 300);
  assert.equal(s.days['2026-12-02'].s, 60);
  L.addStudy(s, 0, DAY); // ilerleme sıfırlandı
  assert.equal(s.lastTotal, 0);
  L.addStudy(s, 100000, DAY); // 6 saatten büyük sıçrama sayılmaz
  assert.equal(s.days[DAY].s, 300);
  L.addStudy(s, 100030, DAY);
  assert.equal(s.days[DAY].s, 330);
});

test('answers merge per topic and per day', () => {
  const s = L.emptyState();
  L.recordAnswer(s, 'beginner', true, DAY);
  L.recordAnswer(s, 'beginner', false, DAY);
  L.recordAnswer(s, 'oop-pro', true, '2026-11-30');
  L.recordAnswer(s, null, true, DAY); // bilinmeyen ders: yalnız gün sayılır
  L.recordLesson(s, DAY);
  L.recordRun(s, false, DAY);
  L.recordRun(s, true, DAY);
  L.recordReview(s, DAY);
  assert.deepEqual(s.topics, { beginner: { c: 1, w: 1 }, 'oop-pro': { c: 1, w: 0 } });
  assert.deepEqual(s.days[DAY], { s: 0, c: 2, w: 1, l: 1, r: 2, re: 1, rv: 1 });
  const sum = L.summary(s, DAY);
  assert.deepEqual([sum.correct, sum.wrong, sum.answers], [2, 1, 3]);
  assert.equal(Math.round(sum.rate * 100), 67);
  assert.equal(sum.weekWrong, 1);
});

test('only the last 60 days are kept', () => {
  const s = L.emptyState();
  for (let i = 0; i < 90; i += 1) L.recordAnswer(s, 'x', true, L.shiftDay(DAY, -i));
  L.prune(s, DAY);
  const keys = Object.keys(s.days).sort();
  assert.equal(keys.length, 60);
  assert.equal(keys[0], L.shiftDay(DAY, -59));
  assert.equal(keys.at(-1), DAY);
  assert.deepEqual(s.topics.x, { c: 90, w: 0 }, 'topic totals are cumulative');
});

test('topic ranking: minimum answers, weak below 80%, top 3 each, no overlap', () => {
  const topics = {
    a: { c: 10, w: 0 }, b: { c: 9, w: 1 }, c: { c: 8, w: 2 }, d: { c: 7, w: 1 },
    e: { c: 2, w: 3 }, f: { c: 3, w: 3 }, g: { c: 1, w: 9 }, h: { c: 7, w: 3 }, tiny: { c: 0, w: 4 },
  };
  const { best, weak } = L.rankTopics(topics);
  assert.deepEqual(best.map((t) => t.id), ['a', 'b', 'd']);
  assert.deepEqual(weak.map((t) => t.id), ['g', 'e', 'f']);
  assert.ok(!weak.some((t) => t.id === 'tiny'));
  assert.equal(L.rate(0, 0), 0);
  assert.equal(L.rate(3, 1), 0.75);
});

test('daily goal suggestion and last-7-days series', () => {
  const s = L.emptyState();
  assert.deepEqual(L.suggestGoal(s, DAY), { minutes: 15, based: false });
  s.days[DAY] = { s: 20 * 60, c: 0, w: 0, l: 0, r: 0, re: 0, rv: 0 };
  s.days[L.shiftDay(DAY, -2)] = { s: 40 * 60, c: 0, w: 0, l: 0, r: 0, re: 0, rv: 0 };
  s.days[L.shiftDay(DAY, -10)] = { s: 9999, c: 0, w: 0, l: 0, r: 0, re: 0, rv: 0 };
  assert.deepEqual(L.suggestGoal(s, DAY), { minutes: 35, based: true }); // ort 30 * 1.1 = 33 -> 35
  s.days[DAY].s = 5 * 3600;
  assert.equal(L.suggestGoal(s, DAY).minutes, 60);
  const sum = L.summary(s, DAY);
  assert.equal(sum.last7.length, 7);
  assert.equal(sum.last7[6].key, DAY);
  assert.equal(sum.last7[6].today, true);
  assert.equal(sum.weekSeconds, 5 * 3600 + 40 * 60);
  assert.equal(sum.prevWeekSeconds, 9999);
});

test('empty or corrupt data gives an empty summary without crashing', () => {
  for (const bad of [null, 'x', 42, [], { days: 'x', topics: [1] }, { days: { nope: {}, '2026-12-01': 'x' }, topics: { a: 'x' } }]) {
    const s = L.normalize(bad);
    const sum = L.summary(s, DAY);
    assert.equal(sum.hasData, false);
    assert.deepEqual([sum.correct, sum.wrong, sum.rate, sum.best.length, sum.weak.length], [0, 0, 0, 0, 0]);
  }
  const s = L.normalize({ lastTotal: '120', days: { [DAY]: { s: -5, c: '3', w: 1.7 } }, topics: { a: { c: 2, w: -1 } } });
  assert.deepEqual(s, { lastTotal: 120, days: { [DAY]: { s: 0, c: 3, w: 1, l: 0, r: 0, re: 0, rv: 0 } }, topics: { a: { c: 2, w: 0 } } });
  assert.equal(L.normalize({ lastTotal: null }).lastTotal, null);
});
