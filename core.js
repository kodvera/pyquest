(function attachCore(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PyQuestCore = api;
})(globalThis, () => {
// ---- Kendi rekorların (yerel sıralama): saf; girdi pyquest_activity_v1 biçimi { 'YYYY-MM-DD': xp } ----
const KEEP_DAYS = 90; // app-core.js recordDailyActivity ile aynı: bugün + önceki 90 gün tutulur
const keyOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const shift = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const parseKey = (key) => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d); };
// Biçimi doğru ve takvimde var olan gün ('2026-02-30' değil).
const isKey = (key) => typeof key === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(key) && key === keyOf(parseKey(key));
// today: Date aynen, 'YYYY-MM-DD' → o günün yerel gece yarısı, geçersiz/eksik → şimdi.
const toDate = (value) => {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
  return isKey(value) ? parseKey(value) : new Date();
};
// Geçerli anahtar, pozitif sonlu XP, [bugün-90, bugün] aralığı; bozuk girdiler sessizce atılır.
function cleanHistory(history, day) {
  const today = toDate(day);
  const from = keyOf(shift(today, -KEEP_DAYS));
  const to = keyOf(today);
  const out = {};
  if (!history || typeof history !== 'object') return out;
  for (const [key, raw] of Object.entries(history)) {
    const xp = Number(raw);
    if (isKey(key) && key >= from && key <= to && Number.isFinite(xp) && xp > 0) out[key] = Math.floor(xp);
  }
  return out;
}
// Bugün dahil son `days` gün (eskiden yeniye). goal verilirse hedefi tutan gün sayısı da döner.
function recordsFor(history, { today: day, days = 7, goal = 0 } = {}) {
  const today = toDate(day);
  const clean = cleanHistory(history, today);
  const series = [];
  for (let ago = days - 1; ago >= 0; ago -= 1) {
    const key = keyOf(shift(today, -ago));
    series.push({ key, xp: clean[key] || 0, today: ago === 0 });
  }
  const active = series.filter((d) => d.xp > 0);
  const total = active.reduce((sum, d) => sum + d.xp, 0);
  return {
    total,
    activeDays: active.length,
    bestDay: active.reduce((best, d) => Math.max(best, d.xp), 0),
    average: active.length ? Math.round(total / active.length) : 0,
    goalDays: goal > 0 ? series.filter((d) => d.xp >= goal).length : 0,
    series,
  };
}
// Bu dönem ile hemen önceki aynı uzunluktaki dönem. Önceki dönem boşsa yüzde yok (null).
function comparePeriods(history, { today: day, days = 7 } = {}) {
  const today = toDate(day);
  const current = recordsFor(history, { today, days }).total;
  const previous = recordsFor(history, { today: shift(today, -days), days }).total;
  const delta = current - previous;
  return { current, previous, delta, percent: previous > 0 ? Math.round((delta / previous) * 100) : null };
}
const mondayOf = (key) => { const d = parseKey(key); return keyOf(shift(d, -((d.getDay() + 6) % 7))); };
function personalBests(history, { today: day } = {}) {
  const today = toDate(day);
  const clean = cleanHistory(history, today);
  const keys = Object.keys(clean).sort();
  const weeks = {};
  let bestDay = null;
  for (const key of keys) {
    if (!bestDay || clean[key] > bestDay.xp) bestDay = { key, xp: clean[key] };
    const start = mondayOf(key);
    weeks[start] = (weeks[start] || 0) + clean[key];
  }
  let bestWeek = null;
  for (const start of Object.keys(weeks).sort()) if (!bestWeek || weeks[start] > bestWeek.xp) bestWeek = { start, xp: weeks[start] };
  return { bestDay, bestWeek, totalXp: keys.reduce((sum, k) => sum + clean[k], 0), activeDays: keys.length };
}
// Seri: bugün ya da dün etkinlik varsa süren ardışık günler (getStreak gibi dünkü seri bugün hâlâ canlı).
function streakStats(history, day) {
  const today = toDate(day);
  const clean = cleanHistory(history, today);
  const keys = Object.keys(clean).sort();
  let longest = 0;
  let run = 0;
  let prev = null;
  for (const key of keys) {
    run = prev && keyOf(shift(parseKey(prev), 1)) === key ? run + 1 : 1;
    longest = Math.max(longest, run);
    prev = key;
  }
  let current = 0;
  let cursor = clean[keyOf(today)] ? today : shift(today, -1);
  while (clean[keyOf(cursor)]) { current += 1; cursor = shift(cursor, -1); }
  return { current, longest, activeDays: keys.length };
}
return {
  recordsFor, comparePeriods, personalBests, streakStats,
  normalizeOutput(value) {
    return String(value ?? '').replace(/\r\n?/g, '\n').trim();
  },
  formatDuration(seconds) {
    const safeSeconds = Math.max(0, Number(seconds) || 0);
    const minutes = Math.floor(safeSeconds / 60);
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    if (hours && remainingMinutes) return `${hours} sa ${remainingMinutes} dk`;
    if (hours) return `${hours} sa`;
    return `${minutes} dk`;
  },
  getWeeklyActivity(history = {}, today = new Date(), trackingStart = null, locale = 'tr-TR') {
    const days = [];
    for (let ago = 6; ago >= 0; ago -= 1) {
      const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - ago);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      const tracked = !trackingStart || key >= trackingStart;
      const value = Number(history?.[key]);
      days.push({
        key,
        label: new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(date).replace('.', ''),
        xp: tracked && Number.isFinite(value) ? Math.max(0, value) : 0,
        today: ago === 0,
        tracked,
      });
    }
    return days;
  },
  getSkillLevel(completed, total) {
    const count = Math.max(0, Number(completed) || 0);
    const size = Math.max(0, Number(total) || 0);
    if (size > 0 && count >= size) return { id: 'complete', label: 'Tamamlandı' };
    const ratio = size ? count / size : 0;
    if (ratio < 0.4) return { id: 'beginner', label: 'Başlangıç' };
    if (ratio < 0.7) return { id: 'intermediate', label: 'Orta' };
    return { id: 'advanced', label: 'İleri' };
  },
  // Seri kartı: mesaj kimliği (start | good | keep) ve bugün henüz etkinlik yoksa risk.
  streakSummary(streak, activeToday) {
    const days = Math.max(0, Math.floor(Number(streak) || 0));
    return { days, message: days === 0 ? 'start' : days < 3 ? 'good' : 'keep', atRisk: !activeToday };
  },
  // Bugünün hedefi: aynı gün ve yol için kayıtlı hedef aynen kalır (tamamlananlar ✓ olur);
  // yoksa startId'den itibaren en çok `max` tamamlanmamış ders seçilir. Yol bittiyse ids boştur.
  todayTargets(stored, { today, track, ids = [], done = new Set(), startId, max = 3 } = {}) {
    const known = new Set(ids);
    if (stored && stored.date === today && stored.track === track && Array.isArray(stored.ids)
      && stored.ids.length && stored.ids.every((id) => known.has(id))) return stored;
    const from = Math.max(0, ids.indexOf(startId));
    const picked = ids.slice(from).filter((id) => !done.has(id)).slice(0, max);
    return { date: today, track, ids: picked, celebrated: false };
  },
  // İlk açılış turu bir kez ve yalnız yeni kullanıcıya; 'done' yazılınca ya da ilerleme varsa açılmaz.
  shouldShowOnboarding(value, hasProgress = false) {
    return value !== 'done' && !hasProgress;
  },
  // Tur düğmesi → sonraki adım. Atla/kapat (null) yalnız işaretler; son adımdaki İleri dersi açar.
  onboardingStep(step, action, total = 3) {
    if (action === 'next' && step >= total - 1) return { done: true, start: true };
    if (action === 'next') return { step: step + 1 };
    if (action === 'back') return { step: Math.max(0, step - 1) };
    return { done: true, start: false };
  },
};
});
