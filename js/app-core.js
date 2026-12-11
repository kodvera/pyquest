// PyQuest Ana Uygulama Mantığı: ortak durum, ilerleme, XP/seri, HUD ve kenar paneli.
// Diğer app-*.js modüllerinden hiçbir şey import etmez; yukarı yönlü çağrılar hooks üzerinden yapılır.

// app.js doldurur (openLesson, switchView, renderDashboard, renderStats, renderSettings): döngüsel import olmasın diye.
export const hooks = {};

export function readStoredJSON(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || 'null');
    // Bozuk kayıt: tür (nesne/dizi) beklenenden farklıysa varsayılana dön.
    const sameShape = value !== null && typeof value === typeof fallback && Array.isArray(value) === Array.isArray(fallback);
    return sameShape ? value : fallback;
  } catch (_) {
    return fallback;
  }
}

function storedNumber(key, fallback = 0) {
  const value = Number(localStorage.getItem(key) ?? fallback);
  return Number.isFinite(value) && value >= 0 ? value : fallback;
}

localizeCurriculum(LANG, LESSONS, CHAPTERS, BADGES);
translatePage();

export const TRACKS = { python: { name: 'Python', file: 'main.py' }, js: { name: 'JavaScript', file: 'main.js' } };
export let track = localStorage.getItem('pyquest_track_v1') === 'js' ? 'js' : 'python';
export const trackLessons = () => LESSONS.filter((lesson) => lesson.track === track);
// Index (in LESSONS) of the first unfinished lesson of the active track, else its last one.
export function nextLessonIndex() {
  const list = trackLessons();
  return LESSONS.indexOf(list.find((lesson) => !completedIds.has(lesson.id)) || list[list.length - 1]);
}
export function formatStudyTime(seconds) {
  const text = PyQuestCore.formatDuration(seconds);
  return LANG === 'en' ? text.replace('sa', 'h').replace('dk', 'min') : text;
}

const storedDone = readStoredJSON('pyquest_done', []);
export let completedIds = new Set(Array.isArray(storedDone) ? storedDone.filter((id) => LESSONS.some((lesson) => lesson.id === id)) : []);
export let xp = storedNumber('pyquest_xp');
export let activityHistory = readStoredJSON('pyquest_activity_v1', {});
export let activityTrackingStart = localStorage.getItem('pyquest_activity_start_v1') || todayKey();
localStorage.setItem('pyquest_activity_start_v1', activityTrackingStart);
export let totalStudySeconds = storedNumber('pyquest_study_seconds_v1');
const lastLessonId = Number(localStorage.getItem('pyquest_last_lesson_id') || '0');
const savedLessonIndex = LESSONS.findIndex((lesson) => lesson.id === lastLessonId);
export let currentLessonIdx = savedLessonIndex >= 0 && !completedIds.has(lastLessonId) && LESSONS[savedLessonIndex].track === track
  ? savedLessonIndex
  : nextLessonIndex();
let lastStudyTick = Date.now();
let lastUserActivity = Date.now();
let wasVisible = document.visibilityState === 'visible';

// İçe aktarılan let bağları başka modülden atanamaz; yazmalar bu fonksiyonlardan geçer.
export function setCompletedIds(value) { completedIds = value; }
export function setXp(value) { xp = value; }
export function setActivityHistory(value) { activityHistory = value; }
export function setActivityTrackingStart(value) { activityTrackingStart = value; }
export function setTotalStudySeconds(value) { totalStudySeconds = value; }
export function setCurrentLessonIdx(value) { currentLessonIdx = value; }

// Tema: 'dark' ya da 'light' (themes.js); eski tema kimlikleri themeById ile bunlardan birine döner.
export function applyTheme(id, persist = true) {
  const theme = themeById(id);
  document.documentElement.dataset.theme = theme.id;
  document.documentElement.style.colorScheme = theme.id;
  if (persist) localStorage.setItem('pyquest_theme_v1', theme.id);
}
// Kayıtlı eski tema (ör. 'sakura') dark/light olarak yeniden yazılır; kaldırılan canlı arka plan ayarı silinir.
const savedTheme = localStorage.getItem('pyquest_theme_v1');
applyTheme(savedTheme, savedTheme !== null);
localStorage.removeItem('pyquest_bg');

export function getProfileName() {
  const name = localStorage.getItem('pyquest_profile_name_v1');
  return name && name.trim() ? name.trim().slice(0, 32) : t('Öğrenci');
}

export function flushStudyTime() {
  if (studyTimeFrozen) return; // yedek geri yüklenirken eski süre üstüne yazılmasın
  const now = Date.now();
  const elapsed = Math.min(60, Math.max(0, Math.floor((now - lastStudyTick) / 1000)));
  if (wasVisible && now - lastUserActivity < 5 * 60 * 1000 && elapsed > 0) {
    totalStudySeconds += elapsed;
    localStorage.setItem('pyquest_study_seconds_v1', String(totalStudySeconds));
    document.querySelectorAll('[data-study-time]').forEach((element) => {
      element.textContent = formatStudyTime(totalStudySeconds);
    });
  }
  lastStudyTick = now;
  wasVisible = document.visibilityState === 'visible';
}

['pointerdown', 'keydown', 'input', 'scroll'].forEach((eventName) => {
  document.addEventListener(eventName, () => { lastUserActivity = Date.now(); }, { passive: true });
});
document.addEventListener('visibilitychange', () => {
  flushStudyTime();
  lastStudyTick = Date.now();
  wasVisible = document.visibilityState === 'visible';
});
window.addEventListener('beforeunload', flushStudyTime);
window.setInterval(flushStudyTime, 15000);

// Günlük Seri & Günlük XP Hedefi Yönetimi
export function todayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function daysBetween(aStr, bStr) {
  const a = new Date(`${aStr}T00:00:00`);
  const b = new Date(`${bStr}T00:00:00`);
  return Math.round((b - a) / 86400000);
}

export function getStreak() {
  const last = localStorage.getItem('pyquest_last_date');
  if (!last) return 0;
  const streak = storedNumber('pyquest_streak');
  const diff = daysBetween(last, todayKey());
  return diff > 1 ? 0 : streak;
}

export function getDailyXP() {
  const savedDate = localStorage.getItem('pyquest_daily_date');
  if (savedDate !== todayKey()) return 0;
  return storedNumber('pyquest_daily_xp');
}

export function getDailyGoal() {
  const savedGoal = Number(localStorage.getItem('pyquest_daily_goal') || '100');
  return Number.isFinite(savedGoal) ? Math.min(1000, Math.max(20, savedGoal)) : 100;
}

function recordDailyActivity(earnedXp) {
  const today = todayKey();
  const last = localStorage.getItem('pyquest_last_date');
  let streak = storedNumber('pyquest_streak', 1);

  if (!last) {
    streak = 1;
  } else {
    const diff = daysBetween(last, today);
    if (diff === 1) {
      streak += 1;
      Animator.showToast(t('{n} günlük seri yakalandı!', { n: streak }), 'success', 'flame');
    } else if (diff > 1) {
      streak = 1;
    }
  }
  localStorage.setItem('pyquest_streak', String(streak));
  localStorage.setItem('pyquest_last_date', today);

  const prevDaily = getDailyXP();
  const nextDaily = prevDaily + earnedXp;
  localStorage.setItem('pyquest_daily_date', today);
  localStorage.setItem('pyquest_daily_xp', String(nextDaily));
  activityHistory[today] = Math.max(0, Number(activityHistory[today]) || 0) + earnedXp;
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 90);
  const cutoffKey = `${cutoff.getFullYear()}-${String(cutoff.getMonth() + 1).padStart(2, '0')}-${String(cutoff.getDate()).padStart(2, '0')}`;
  Object.keys(activityHistory).forEach((dateKey) => {
    if (dateKey < cutoffKey) delete activityHistory[dateKey];
  });
  localStorage.setItem('pyquest_activity_v1', JSON.stringify(activityHistory));
  if (prevDaily < getDailyGoal() && nextDaily >= getDailyGoal()) {
    setTimeout(() => {
      Animator.showToast(t('Günlük {n} XP hedefini tamamladın!', { n: getDailyGoal() }), 'success', 'target');
    }, 900);
  }
  return streak;
}

// Python Syntax Highlighter (1:1 character alignment with textarea)
export function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

const SYNTAX = {
  python: {
    re: /(#[^\n]*|f?(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(?:def|class|if|elif|else|for|while|break|continue|raise|lambda|in|and|or|not|return|try|except|finally|pass|import|from|as|with|True|False|None)\b|\b(?:print|range|len|type|int|str|float|bool|list|dict|set|sorted|enumerate|zip|self)\b|\b\d+(?:\.\d+)?\b)/g,
    kw: /^(def|class|if|elif|else|for|while|break|continue|raise|lambda|in|and|or|not|return|try|except|finally|pass|import|from|as|with|True|False|None)$/,
    fn: /^(print|range|len|type|int|str|float|bool|list|dict|set|sorted|enumerate|zip|self)$/,
  },
  js: {
    re: /(\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:const|let|var|function|class|if|else|for|while|break|continue|return|new|this|typeof|of|in|true|false|null|undefined)\b|\b(?:console|log|push|map|filter|join|length|constructor)\b|\b\d+(?:\.\d+)?\b)/g,
    kw: /^(const|let|var|function|class|if|else|for|while|break|continue|return|new|this|typeof|of|in|true|false|null|undefined)$/,
    fn: /^(console|log|push|map|filter|join|length|constructor)$/,
  },
};

export function highlightCode(code, language = 'python') {
  const syntax = SYNTAX[language];
  const tokenRe = new RegExp(syntax.re.source, 'g');
  let out = '';
  let lastIdx = 0;
  let match;
  while ((match = tokenRe.exec(code)) !== null) {
    if (match.index > lastIdx) {
      out += escapeHtml(code.slice(lastIdx, match.index));
    }
    const tok = match[0];
    let cls = 'tok-num';
    if (tok.startsWith('#') || tok.startsWith('//')) cls = 'tok-cmt';
    else if (/^f?["'`]/.test(tok)) cls = 'tok-str';
    else if (syntax.kw.test(tok)) cls = 'tok-kw';
    else if (syntax.fn.test(tok)) cls = 'tok-fn';

    out += `<span class="${cls}">${escapeHtml(tok)}</span>`;
    lastIdx = tokenRe.lastIndex;
  }
  if (lastIdx < code.length) {
    out += escapeHtml(code.slice(lastIdx));
  }
  return out + (code.endsWith('\n') ? ' ' : '');
}

// HUD & Sound
const hudStreak = document.getElementById('hud-streak');
const hudXp = document.getElementById('hud-xp');
const hudLevel = document.getElementById('hud-level');
const hudXpBar = document.getElementById('hud-xp-bar');
const hudXpNext = document.getElementById('hud-xp-next');
const hudXpProgressbar = document.getElementById('hud-xp-progressbar');
const pathProgressPill = document.getElementById('path-progress-pill');
const navBadgeCount = document.getElementById('nav-badge-count');
const badgesProgressPill = document.getElementById('badges-progress-pill');
export const soundBtn = document.getElementById('sound-toggle');
const soundIco = document.getElementById('sound-ico');
const soundLabel = document.getElementById('sound-label');

export function updateSoundBtn() {
  const muted = SoundFX.isMuted();
  soundIco.innerHTML = Icons.svg(muted ? 'volumeOff' : 'volumeOn', 16);
  soundLabel.textContent = t(muted ? 'Sesler Kapalı' : 'Sesler Açık');
  soundBtn.setAttribute('aria-pressed', String(muted));
}
soundBtn.onclick = () => {
  SoundFX.toggleMute();
  updateSoundBtn();
};

export function updateCoinHUD() {
  const coins = window.PyQuestEconomy?.coins() ?? 0;
  document.getElementById('hud-coins').textContent = new Intl.NumberFormat(LOCALE).format(coins);
}
window.addEventListener('pyquest:economy', updateCoinHUD);

export function updateHUD() {
  const level = Math.floor(xp / 200) + 1;
  const remainder = xp % 200;
  const pct = (remainder / 200) * 100;
  const streak = getStreak();

  const fmt = new Intl.NumberFormat(LOCALE);
  hudStreak.textContent = t('{n} gün', { n: streak });
  hudXp.textContent = fmt.format(xp);
  updateCoinHUD();
  hudLevel.textContent = level;
  hudXpBar.style.width = `${pct}%`;
  hudXpNext.textContent = `${fmt.format(xp)} / ${fmt.format(level * 200)} XP`;
  hudXpNext.title = t('Sonraki seviyeye {n} XP', { n: 200 - remainder });
  hudXpProgressbar.setAttribute('aria-valuenow', String(remainder));
  const list = trackLessons();
  pathProgressPill.textContent = t('{done} / {total} ders', { done: list.filter((l) => completedIds.has(l.id)).length, total: list.length });

  const counts = window.PyQuestAchievements?.counts?.();
  const unlockedCount = counts ? counts.unlocked : BADGES.filter((b) => b.check(completedIds)).length;
  navBadgeCount.textContent = unlockedCount;
  navBadgeCount.classList.toggle('hidden', unlockedCount === 0);
  if (badgesProgressPill) {
    badgesProgressPill.textContent = counts
      ? t('{done} / {total} başarım', { done: counts.unlocked, total: counts.total })
      : t('{done} / {total} Rozet', { done: unlockedCount, total: BADGES.length });
  }
}
window.addEventListener('pyquest:achievement', () => updateHUD());

// Right Companion Sidebar
export function updateSidebar() {
  const nextIdx = nextLessonIndex();
  const nextLesson = LESSONS[nextIdx];
  const list = trackLessons();
  const doneCount = list.filter((l) => completedIds.has(l.id)).length;

  document.getElementById('side-next-title').textContent = nextLesson.title;
  document.getElementById('side-next-xp').textContent = `+${nextLesson.xp} XP`;
  document.getElementById('side-next-desc').textContent = nextLesson.task;

  const tipEl = document.getElementById('mascot-tip');
  if (completedIds.size === 0) {
    tipEl.textContent = t('Hoş geldin! İlk dersin sadece 2 dakika sürer — hemen başlayalım.');
  } else if (doneCount < list.length) {
    const left = list.filter((l) => l.chapter === nextLesson.chapter && !completedIds.has(l.id)).length;
    tipEl.textContent = t('Harika gidiyorsun! Bu bölümü bitirmeye {n} ders kaldı.', { n: left });
  } else {
    tipEl.textContent = t('Bu yolu tamamen bitirdin! Diğer dili veya Kod Laboratuvarı’nı dene.');
  }

  document.getElementById('side-start-btn').onclick = () => hooks.openLesson(nextIdx);

  // Daily Goal
  const dailyXp = getDailyXP();
  const dailyGoal = getDailyGoal();
  const dailyPct = Math.min(100, Math.round((dailyXp / dailyGoal) * 100));
  document.getElementById('daily-goal-text').textContent = `${dailyXp} / ${dailyGoal} XP`;
  document.getElementById('daily-goal-bar').style.width = `${dailyPct}%`;
  document.getElementById('daily-goal-sub').textContent =
    dailyXp >= dailyGoal
      ? t('Bugünkü hedef tamamlandı, süpersin!')
      : t('Hedefe ulaşmak için {n} XP daha kazan.', { n: dailyGoal - dailyXp });

  // Next Badge
  const nextBadge = BADGES.find((b) => !b.check(completedIds)) || BADGES[BADGES.length - 1];
  const allUnlocked = BADGES.every((b) => b.check(completedIds));
  document.getElementById('side-badge-ico').innerHTML = Icons.badgeIcon(nextBadge.id, 22);
  document.getElementById('side-badge-title').textContent = allUnlocked ? t('Tüm Rozetler Açıldı!') : nextBadge.title;
  document.getElementById('side-badge-desc').textContent = nextBadge.desc;
  document.getElementById('side-badge-meta').textContent = `${BADGES.filter((b) => b.check(completedIds)).length} / ${BADGES.length}`;
}

export function setTrack(nextTrack) {
  track = nextTrack === 'js' ? 'js' : 'python';
  localStorage.setItem('pyquest_track_v1', track);
}
// Oyunlaştırma modülleri (görevler, mağaza, profil, sıralama) bu olayları dinler.
export function emitGameEvent(name, detail) {
  window.dispatchEvent(new CustomEvent(`pyquest:${name}`, { detail }));
}

export function awardXp(amount) {
  const oldLevel = Math.floor(xp / 200) + 1;
  xp += amount;
  localStorage.setItem('pyquest_xp', String(xp));
  recordDailyActivity(amount);
  updateHUD();
  Animator.floatText(document.getElementById('hud-xp'), `+${amount} XP`);
  updateSidebar();
  const newLevel = Math.floor(xp / 200) + 1;
  window.PyQuestEconomy?.addCoins(amount, 'xp');
  emitGameEvent('xp', { amount, total: xp, level: newLevel });
  if (newLevel > oldLevel) emitGameEvent('level-up', { level: newLevel, previous: oldLevel });
  if (newLevel > oldLevel && !window.PyQuestLevelUp) {
    setTimeout(() => {
      SoundFX.levelUp();
      Animator.showToast(t('Seviye {n}’e ulaştın!', { n: newLevel }), 'info', 'grad');
    }, 450);
  }
}
