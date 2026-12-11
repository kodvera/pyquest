// Kendi rekorların: core.js saf hesapları (recordsFor, comparePeriods, personalBests, streakStats).
const test = require('node:test');
const assert = require('node:assert/strict');
const { recordsFor, comparePeriods, personalBests, streakStats, getWeeklyActivity } = require('../core.js');

const today = new Date(2026, 11, 10); // Perşembe, 10 Aralık 2026
const key = (ago) => {
  const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - ago);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const hist = (pairs) => Object.fromEntries(pairs.map(([ago, xp]) => [key(ago), xp]));

test('recordsFor: toplam, aktif gün, en iyi gün, ortalama, hedef günleri', () => {
  const r = recordsFor(hist([[0, 30], [2, 120], [6, 50], [7, 999]]), { today, days: 7, goal: 50 });
  assert.equal(r.total, 200);
  assert.equal(r.activeDays, 3);
  assert.equal(r.bestDay, 120);
  assert.equal(r.average, 67);
  assert.equal(r.goalDays, 2);
  assert.equal(r.series.length, 7);
  assert.equal(r.series[6].key, key(0));
  assert.equal(r.series[6].today, true);
  assert.equal(recordsFor({}, { today, days: 30 }).average, 0);
});

test('recordsFor: bozuk veri ve 90 gün dışı yok sayılır', () => {
  const r = recordsFor({ [key(1)]: 'abc', [key(2)]: -5, [key(3)]: Infinity, '2026-13-01': 50, 'x': 5, [key(-1)]: 70, [key(91)]: 40, [key(90)]: 10 }, { today, days: 100 });
  assert.equal(r.total, 10);
  for (const bad of [null, undefined, 'str', 42]) assert.equal(recordsFor(bad, { today }).total, 0);
});

test('comparePeriods: yüzde, sıfıra bölme yok', () => {
  assert.deepEqual(comparePeriods(hist([[0, 134], [8, 100]]), { today, days: 7 }), { current: 134, previous: 100, delta: 34, percent: 34 });
  assert.deepEqual(comparePeriods(hist([[1, 88], [10, 100]]), { today, days: 7 }), { current: 88, previous: 100, delta: -12, percent: -12 });
  assert.deepEqual(comparePeriods(hist([[0, 50]]), { today, days: 7 }), { current: 50, previous: 0, delta: 50, percent: null });
  assert.equal(comparePeriods({}, { today, days: 30 }).percent, null);
  // 30 günlük: önceki dönem 30–59 gün önce
  assert.deepEqual(comparePeriods(hist([[29, 10], [30, 20], [59, 20], [60, 500]]), { today, days: 30 }), { current: 10, previous: 40, delta: -30, percent: -75 });
});

test('personalBests: en iyi gün/hafta (Pazartesi başlar), boş ve bozuk veri', () => {
  // 7 Aralık 2026 Pazartesi; 6 Aralık Pazar önceki haftaya aittir.
  const h = { '2026-12-06': 100, '2026-12-07': 60, '2026-12-08': 70, '2026-12-01': 90, 'kötü': 1000 };
  const b = personalBests(h, { today });
  assert.deepEqual(b.bestDay, { key: '2026-12-06', xp: 100 });
  assert.deepEqual(b.bestWeek, { start: '2026-11-30', xp: 190 });
  assert.equal(b.totalXp, 320);
  assert.equal(b.activeDays, 4);
  assert.deepEqual(personalBests({}, { today }), { bestDay: null, bestWeek: null, totalXp: 0, activeDays: 0 });
  assert.equal(personalBests({ [key(95)]: 500 }, { today }).bestDay, null);
  // Pazartesi başlayan hafta: Pazartesi kendi haftasının başı
  assert.equal(personalBests({ '2026-12-07': 5 }, { today }).bestWeek.start, '2026-12-07');
});

test('streakStats: mevcut seri, kırık seri, en uzun seri', () => {
  assert.deepEqual(streakStats(hist([[0, 1], [1, 1], [2, 1], [5, 1], [6, 1], [7, 1], [8, 1]]), today), { current: 3, longest: 4, activeDays: 7 });
  // Bugün henüz yok ama dün var: seri sürer
  assert.equal(streakStats(hist([[1, 1], [2, 1]]), today).current, 2);
  // Dün de yok: kırık
  assert.equal(streakStats(hist([[2, 1], [3, 1]]), today).current, 0);
  assert.deepEqual(streakStats({}, today), { current: 0, longest: 0, activeDays: 0 });
  // Ay sınırını aşan seri
  assert.equal(streakStats({ '2026-11-30': 1, '2026-12-01': 1 }, today).longest, 2);
});

test('recordsFor 7 gün getWeeklyActivity ile aynı günleri ve toplamı verir', () => {
  const h = hist([[0, 10], [3, 20], [6, 30], [7, 40]]);
  const weekly = getWeeklyActivity(h, today);
  const r = recordsFor(h, { today, days: 7 });
  assert.deepEqual(r.series.map((d) => d.key), weekly.map((d) => d.key));
  assert.equal(r.total, weekly.reduce((s, d) => s + d.xp, 0));
});

test("string today ('YYYY-MM-DD') Date ile aynı sonucu verir; geçersiz today şimdiye düşer", () => {
  const h = { ...hist([[0, 30], [1, 40], [3, 50], [9, 70], [40, 20]]), '2026-02-30': 99, '2026-1-05': 99 };
  const s = '2026-12-10';
  assert.deepEqual(recordsFor(h, { today: s, days: 7, goal: 40 }), recordsFor(h, { today, days: 7, goal: 40 }));
  assert.deepEqual(comparePeriods(h, { today: s, days: 7 }), comparePeriods(h, { today, days: 7 }));
  assert.deepEqual(personalBests(h, { today: s }), personalBests(h, { today }));
  assert.deepEqual(streakStats(h, s), streakStats(h, today));
  // Saatli Date de aynı güne düşer.
  assert.deepEqual(streakStats(h, new Date(2026, 11, 10, 23, 59)), streakStats(h, today));
  // Geçersiz değerler (takvimde olmayan gün, yanlış biçim, Invalid Date) → şimdi.
  const now = recordsFor({}, { days: 1 }).series[0].key;
  for (const bad of ['2026-02-30', '10.12.2026', new Date('x'), null, 42]) assert.equal(recordsFor({}, { today: bad, days: 1 }).series[0].key, now);
  // Geçersiz anahtarlar sessizce atılır.
  assert.equal(personalBests(h, { today: s }).totalXp, 210);
});
