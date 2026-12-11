(function attachCore(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PyQuestCore = api;
})(globalThis, () => ({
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
}));
