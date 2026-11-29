const { test } = require('node:test');
const assert = require('node:assert/strict');
const { normalizeOutput, formatDuration, getWeeklyActivity, getSkillLevel } = require('../core');

test('normalizes Windows CRLF output before exact comparison', () => {
  assert.equal(normalizeOutput('one\r\ntwo\r\n'), 'one\ntwo');
});

test('keeps internal blank output lines while trimming the outside', () => {
  assert.equal(normalizeOutput('\r\nfirst\r\n\r\nlast\r\n'), 'first\n\nlast');
});

test('handles empty or null output', () => {
  assert.equal(normalizeOutput(''), '');
  assert.equal(normalizeOutput(null), '');
});

test('formats study time without showing seconds', () => {
  assert.equal(formatDuration(0), '0 dk');
  assert.equal(formatDuration(3599), '59 dk');
  assert.equal(formatDuration(3600), '1 sa');
  assert.equal(formatDuration(3660), '1 sa 1 dk');
});

test('builds a real seven-day activity series and fills missing days with zero', () => {
  const history = { '2026-11-26': 60, '2026-11-28': 120 };
  const series = getWeeklyActivity(history, new Date(2026, 10, 28));
  assert.equal(series.length, 7);
  assert.deepEqual(series.map((day) => day.key), [
    '2026-11-22', '2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27', '2026-11-28',
  ]);
  assert.deepEqual(series.map((day) => day.xp), [0, 0, 0, 0, 60, 0, 120]);
  assert.equal(series.at(-1).today, true);
  const withStartDate = getWeeklyActivity(history, new Date(2026, 10, 28), '2026-11-26');
  assert.deepEqual(withStartDate.map((day) => day.tracked), [false, false, false, false, true, true, true]);
});

test('maps completed lessons to the three curriculum levels', () => {
  assert.equal(getSkillLevel(2, 15).label, 'Başlangıç');
  assert.equal(getSkillLevel(6, 15).label, 'Orta');
  assert.equal(getSkillLevel(11, 15).label, 'İleri');
  assert.equal(getSkillLevel(15, 15).label, 'Tamamlandı');
});
