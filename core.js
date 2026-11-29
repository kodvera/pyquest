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
      const value = Number(history[key]);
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
}));
