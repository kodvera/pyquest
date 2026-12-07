// PyQuest Ana Uygulama Mantığı
function readStoredJSON(key, fallback) {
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

const TRACKS = { python: { name: 'Python', file: 'main.py' }, js: { name: 'JavaScript', file: 'main.js' } };
let track = localStorage.getItem('pyquest_track_v1') === 'js' ? 'js' : 'python';
const trackLessons = () => LESSONS.filter((lesson) => lesson.track === track);
// Index (in LESSONS) of the first unfinished lesson of the active track, else its last one.
function nextLessonIndex() {
  const list = trackLessons();
  return LESSONS.indexOf(list.find((lesson) => !completedIds.has(lesson.id)) || list[list.length - 1]);
}
function formatStudyTime(seconds) {
  const text = PyQuestCore.formatDuration(seconds);
  return LANG === 'en' ? text.replace('sa', 'h').replace('dk', 'min') : text;
}

const storedDone = readStoredJSON('pyquest_done', []);
let completedIds = new Set(Array.isArray(storedDone) ? storedDone.filter((id) => LESSONS.some((lesson) => lesson.id === id)) : []);
let xp = storedNumber('pyquest_xp');
let activityHistory = readStoredJSON('pyquest_activity_v1', {});
let activityTrackingStart = localStorage.getItem('pyquest_activity_start_v1') || todayKey();
localStorage.setItem('pyquest_activity_start_v1', activityTrackingStart);
let totalStudySeconds = storedNumber('pyquest_study_seconds_v1');
const lastLessonId = Number(localStorage.getItem('pyquest_last_lesson_id') || '0');
const savedLessonIndex = LESSONS.findIndex((lesson) => lesson.id === lastLessonId);
let currentLessonIdx = savedLessonIndex >= 0 && !completedIds.has(lastLessonId) && LESSONS[savedLessonIndex].track === track
  ? savedLessonIndex
  : nextLessonIndex();
let lastStudyTick = Date.now();
let lastUserActivity = Date.now();
let wasVisible = document.visibilityState === 'visible';

// Tema: 'dark' ya da 'light' (themes.js); eski tema kimlikleri themeById ile bunlardan birine döner.
function applyTheme(id, persist = true) {
  const theme = themeById(id);
  document.documentElement.dataset.theme = theme.id;
  document.documentElement.style.colorScheme = theme.id;
  if (persist) localStorage.setItem('pyquest_theme_v1', theme.id);
}
// Kayıtlı eski tema (ör. 'sakura') dark/light olarak yeniden yazılır; kaldırılan canlı arka plan ayarı silinir.
const savedTheme = localStorage.getItem('pyquest_theme_v1');
applyTheme(savedTheme, savedTheme !== null);
localStorage.removeItem('pyquest_bg');

function getProfileName() {
  const name = localStorage.getItem('pyquest_profile_name_v1');
  return name && name.trim() ? name.trim().slice(0, 32) : t('Öğrenci');
}

function saveProfileName(name) {
  const cleanName = String(name || '').trim().replace(/[<>]/g, '').slice(0, 32) || t('Öğrenci');
  // The default name is not stored, so it follows the chosen language.
  if (cleanName === t('Öğrenci')) localStorage.removeItem('pyquest_profile_name_v1');
  else localStorage.setItem('pyquest_profile_name_v1', cleanName);
  const label = document.getElementById('profile-name');
  if (label) label.textContent = cleanName;
  const avatar = document.querySelector('.profile-avatar');
  if (avatar) avatar.textContent = cleanName.slice(0, 1).toLocaleUpperCase(LOCALE);
  const greeting = document.getElementById('dashboard-greeting');
  if (greeting) greeting.textContent = dashboardGreeting(cleanName);
  window.PyQuestProfile?.refreshSidebar?.();
}

function flushStudyTime() {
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
function todayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function daysBetween(aStr, bStr) {
  const a = new Date(`${aStr}T00:00:00`);
  const b = new Date(`${bStr}T00:00:00`);
  return Math.round((b - a) / 86400000);
}

function getStreak() {
  const last = localStorage.getItem('pyquest_last_date');
  if (!last) return 0;
  const streak = storedNumber('pyquest_streak');
  const diff = daysBetween(last, todayKey());
  return diff > 1 ? 0 : streak;
}

function getDailyXP() {
  const savedDate = localStorage.getItem('pyquest_daily_date');
  if (savedDate !== todayKey()) return 0;
  return storedNumber('pyquest_daily_xp');
}

function getDailyGoal() {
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
function escapeHtml(s) {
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

function highlightCode(code, language = 'python') {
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

// Navigation
const navBtns = document.querySelectorAll('.nav-btn');
const views = document.querySelectorAll('.view');

function switchView(viewName, silent = false) {
  if (viewName !== 'exam' && !canLeaveExam()) return;
  // Patron savaşı sürerken başka ekrana geçmeden önce onay iste.
  if (viewName !== 'bosses' && window.PyQuestBosses?.isBattleActive?.()) {
    window.PyQuestBosses.leaveBattle().then((ok) => { if (ok) switchView(viewName, silent); });
    return;
  }
  if (!silent) SoundFX.click();
  const leaving = document.activeElement?.closest('.view');
  navBtns.forEach((b) => {
    const isActive = b.dataset.view === viewName;
    b.classList.toggle('active', isActive);
    if (isActive) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
  // Profil menüde değil; açıkken alttaki profil kartı etkin görünür.
  const profileCard = document.getElementById('profile-settings');
  profileCard.classList.toggle('active', viewName === 'profile');
  if (viewName === 'profile') profileCard.setAttribute('aria-current', 'page');
  else profileCard.removeAttribute('aria-current');
  views.forEach((v) => v.classList.toggle('active', v.id === `view-${viewName}`));
  // Odaklı öğe gizlenen ekranda kaldıysa odak body'ye düşmesin.
  if (leaving && leaving.id !== `view-${viewName}`) document.getElementById('main-viewport').focus({ preventScroll: true });
  if (viewName !== 'lesson') Animator.stopAutoPlay();
  if (viewName === 'path') {
    renderPath();
    updateSidebar();
  }
  if (viewName === 'badges') {
    if (window.PyQuestAchievements) window.PyQuestAchievements.render(document.getElementById('badges-grid'));
    else renderBadges();
  }
  if (viewName === 'dashboard') renderDashboard();
  if (viewName === 'stats') {
    renderStats();
    window.PyQuestLearnStats?.renderInto(document.getElementById('stats-grid'));
  }
  if (viewName === 'settings') renderSettings();
  if (viewName === 'review') renderReview();
  if (viewName === 'about') renderAbout();
  if (viewName === 'quests') window.PyQuestQuests?.render();
  if (viewName === 'shop') window.PyQuestShop?.render();
  if (viewName === 'profile') window.PyQuestProfile?.render();
  if (viewName === 'titles') { window.PyQuestTitles?.check(); window.PyQuestTitles?.render(); }
  if (viewName === 'leaderboard') window.PyQuestLeaderboard?.render();
  if (viewName === 'games') window.PyQuestGames?.render();
  if (viewName === 'bosses') window.PyQuestBosses?.render();
}

navBtns.forEach((btn) => {
  btn.onclick = () => switchView(btn.dataset.view);
});

const appShell = document.getElementById('app-shell');
const sidebarToggle = document.getElementById('sidebar-toggle');
function setSidebarCollapsed(collapsed, persist = true) {
  appShell.classList.toggle('sidebar-collapsed', collapsed);
  sidebarToggle.setAttribute('aria-expanded', String(!collapsed));
  sidebarToggle.setAttribute('aria-label', t(collapsed ? 'Kenar çubuğunu genişlet' : 'Kenar çubuğunu daralt'));
  sidebarToggle.title = t(collapsed ? 'Kenar çubuğunu genişlet' : 'Kenar çubuğunu daralt');
  sidebarToggle.innerHTML = Icons.svg(collapsed ? 'chevRight' : 'chevLeft', 16);
  navBtns.forEach((button) => {
    if (button.classList.contains('nav-mini')) return; // simge düğmesi: title her zaman var
    const label = button.querySelector('span:not(.nav-icon):not(.nav-badge)')?.textContent.trim();
    if (collapsed && label) button.title = label;
    else button.removeAttribute('title');
  });
  if (persist) localStorage.setItem('pyquest_sidebar_collapsed_v1', String(collapsed));
}
// 900px altında kendiliğinden daralır; kullanıcının kayıtlı tercihi değişmez, geniş pencerede geri gelir.
const narrowWindow = window.matchMedia('(max-width: 899px)');
const applySidebarPreference = () => setSidebarCollapsed(narrowWindow.matches || localStorage.getItem('pyquest_sidebar_collapsed_v1') === 'true', false);
applySidebarPreference();
narrowWindow.addEventListener('change', applySidebarPreference);
sidebarToggle.addEventListener('click', () => {
  setSidebarCollapsed(!appShell.classList.contains('sidebar-collapsed'), !narrowWindow.matches);
});
document.getElementById('profile-settings').addEventListener('click', () => switchView('profile'));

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
const soundBtn = document.getElementById('sound-toggle');
const soundIco = document.getElementById('sound-ico');
const soundLabel = document.getElementById('sound-label');

function updateSoundBtn() {
  const muted = SoundFX.isMuted();
  soundIco.innerHTML = Icons.svg(muted ? 'volumeOff' : 'volumeOn', 16);
  soundLabel.textContent = t(muted ? 'Sesler Kapalı' : 'Sesler Açık');
  soundBtn.setAttribute('aria-pressed', String(muted));
}
soundBtn.onclick = () => {
  SoundFX.toggleMute();
  updateSoundBtn();
};

function updateCoinHUD() {
  const coins = window.PyQuestEconomy?.coins() ?? 0;
  document.getElementById('hud-coins').textContent = new Intl.NumberFormat(LOCALE).format(coins);
}
window.addEventListener('pyquest:economy', updateCoinHUD);

function updateHUD() {
  const level = Math.floor(xp / 200) + 1;
  const remainder = xp % 200;
  const pct = (remainder / 200) * 100;
  const streak = getStreak();

  const fmt = new Intl.NumberFormat(LOCALE);
  hudStreak.textContent = t('{n} Gün', { n: streak });
  hudXp.textContent = fmt.format(xp);
  updateCoinHUD();
  hudLevel.textContent = level;
  hudXpBar.style.width = `${pct}%`;
  hudXpNext.textContent = `${fmt.format(xp)} / ${fmt.format(level * 200)} XP`;
  hudXpNext.title = t('Sonraki seviyeye {n} XP', { n: 200 - remainder });
  hudXpProgressbar.setAttribute('aria-valuenow', String(remainder));
  const list = trackLessons();
  pathProgressPill.textContent = t('{done} / {total} Ders', { done: list.filter((l) => completedIds.has(l.id)).length, total: list.length });

  const counts = window.PyQuestAchievements?.counts?.();
  const unlockedCount = counts ? counts.unlocked : BADGES.filter((b) => b.check(completedIds)).length;
  navBadgeCount.textContent = unlockedCount;
  navBadgeCount.classList.toggle('hidden', unlockedCount === 0);
  if (badgesProgressPill) {
    badgesProgressPill.textContent = counts
      ? t('{done} / {total} Başarım', { done: counts.unlocked, total: counts.total })
      : t('{done} / {total} Rozet', { done: unlockedCount, total: BADGES.length });
  }
}
window.addEventListener('pyquest:achievement', () => updateHUD());

// Right Companion Sidebar
function updateSidebar() {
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

  document.getElementById('side-start-btn').onclick = () => openLesson(nextIdx);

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

// Learning Path: chapter hero cards + an alternating timeline of lesson cards
const pathContainer = document.getElementById('path-container');

function createJourneyItem(lesson, localIdx, globalIdx, activeIdx, chapterTitle) {
  const isDone = completedIds.has(lesson.id);
  const isCurrent = globalIdx === activeIdx && !isDone;
  const state = isDone ? 'done' : isCurrent ? 'current' : 'open';
  const stateText = t(isDone ? 'Tamamlandı' : isCurrent ? 'Sıradaki' : 'Açık');

  const wrap = document.createElement('div');
  wrap.className = `path-node-wrap journey-item ${localIdx % 2 ? 'right' : 'left'} ${state}`;
  wrap.dataset.searchText = `${lesson.title} ${lesson.task} ${chapterTitle}`.toLocaleLowerCase(LOCALE);
  wrap.style.setProperty('--i', localIdx);

  const rail = document.createElement('div');
  rail.className = 'journey-rail';
  rail.innerHTML = `<span class="journey-dot">${isDone ? Icons.svg('check', 16) : `<span>${lesson.number}</span>`}</span>`;

  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'journey-card';
  card.setAttribute('aria-label', t('{n}. Ders: {title} ({state})', { n: lesson.number, title: lesson.shortTitle, state: stateText }));
  card.onclick = () => openLesson(globalIdx);

  const icon = document.createElement('span');
  icon.className = 'journey-icon';
  icon.innerHTML = Icons.lessonIcon(lesson.id, 22);

  const body = document.createElement('span');
  body.className = 'journey-body';
  const kicker = document.createElement('span');
  kicker.className = 'journey-kicker';
  kicker.textContent = t('Ders {n} · {state}', { n: lesson.number, state: stateText });
  const title = document.createElement('strong');
  title.textContent = lesson.name;
  const task = document.createElement('span');
  task.className = 'journey-task';
  task.textContent = lesson.task;
  body.append(kicker, title, task);

  const meta = document.createElement('span');
  meta.className = 'journey-meta';
  meta.innerHTML = `<span class="journey-xp">+${lesson.xp} XP</span>`;
  if (isCurrent) meta.insertAdjacentHTML('beforeend', `<span class="journey-cta">${t('Başla')} ${Icons.svg('arrowRight', 14)}</span>`);

  card.append(icon, body, meta);
  // Kartın karşı sütununda soluk büyük ders numarası (yalnız görsel)
  const ghost = document.createElement('span');
  ghost.className = 'journey-ghost';
  ghost.setAttribute('aria-hidden', 'true');
  ghost.textContent = String(lesson.number).padStart(2, '0');
  wrap.append(rail, card, ghost);
  return wrap;
}

// Bölüm sonu patronları: patron, bağlı bölümlerinden yolda en son gelenin ardından gösterilir.
function bossesByEndChapter(chapters) {
  const map = new Map();
  (window.PyQuestBosses?.BOSSES || []).forEach((boss) => {
    const last = chapters.filter((ch) => boss.chapters.includes(ch.id)).pop();
    if (last) map.set(last.id, [...(map.get(last.id) || []), boss]);
  });
  return map;
}

function readBossRecords() {
  try { return window.PyQuestBosses.normalizeStore(JSON.parse(localStorage.getItem(window.PyQuestBosses.KEY))); } catch (_) { return {}; }
}

function createBossEndCard(boss, chapter, records) {
  const progress = window.PyQuestBosses.progressFor(boss, LESSONS, completedIds);
  const state = records[boss.id] ? 'passed' : progress.unlocked ? 'ready' : 'locked';
  const card = document.createElement('button');
  card.type = 'button';
  card.className = `exam-card boss-end-card ${state}`;
  card.style.setProperty('--chapter-accent', chapter.color);
  const icon = document.createElement('span');
  icon.className = 'exam-icon';
  icon.innerHTML = Icons.svg(state === 'locked' ? 'lock' : state === 'passed' ? 'check' : 'shield', 22);
  const body = document.createElement('span');
  body.className = 'journey-body';
  const kicker = document.createElement('span');
  kicker.className = 'journey-kicker';
  kicker.textContent = t('Patron Savaşı');
  const title = document.createElement('strong');
  title.textContent = t('Bölüm sonu: {name}', { name: t(boss.name) });
  const status = document.createElement('span');
  status.className = 'journey-task';
  status.textContent = state === 'locked' ? t('{n} ders kaldı', { n: progress.remaining })
    : state === 'passed' ? `${t('Yenildi')} ✓` : t(boss.desc);
  body.append(kicker, title, status);
  card.append(icon, body);
  if (state === 'ready') card.insertAdjacentHTML('beforeend', `<span class="journey-cta">${t('Savaşa gir')} ${Icons.svg('arrowRight', 14)}</span>`);
  card.disabled = state === 'locked';
  card.addEventListener('click', () => {
    switchView('bosses');
    if (state === 'ready') {
      const bosses = window.PyQuestBosses;
      if (bosses.showIntro) bosses.showIntro(boss.id);
      else bosses.startBattle?.(boss.id);
    }
  });
  return card;
}

// Yeni tamamlanan bölümler (bir kez). Anahtar ilk kez oluşurken eski tamamlamalar sessizce kaydedilir.
const PATH_SEEN_KEY = 'pyquest_path_seen_v1';
function takeNewlyCompletedChapters(completeIds) {
  const firstRun = localStorage.getItem(PATH_SEEN_KEY) === null;
  const seen = new Set(readStoredJSON(PATH_SEEN_KEY, []));
  const fresh = completeIds.filter((id) => !seen.has(id));
  if (firstRun || fresh.length) localStorage.setItem(PATH_SEEN_KEY, JSON.stringify([...seen, ...fresh]));
  return firstRun ? [] : fresh.slice(-1); // birden çok (ör. yedek yükleme) ise yalnız sonuncusu kutlanır
}

function scrollPathToCurrent(keepUserScroll = false) {
  // Not scrollIntoView: it would also scroll the overflow-hidden app shell.
  // Ölçüm rAF'te: görünüm değişiminin zaten gerektirdiği tek yerleşim hesabını paylaşır.
  requestAnimationFrame(() => {
    if (keepUserScroll && pathContainer.scrollTop > 0) return;
    const current = pathContainer.querySelector('.journey-item.current');
    if (!current) return;
    const offset = current.getBoundingClientRect().top - pathContainer.getBoundingClientRect().top;
    pathContainer.scrollTop += offset - pathContainer.clientHeight / 3;
  });
}

// Yol yalnız verisi değişince yeniden çizilir (yaklaşık 2.700 düğüm).
let pathRenderKey = '';
function renderPath() {
  const key = [track, completedIds.size, nextLessonIndex(), LANG,
    localStorage.getItem(window.PyQuestBosses?.KEY), localStorage.getItem(EXAM_KEY)].join('|');
  if (key === pathRenderKey && pathContainer.firstChild) {
    scrollPathToCurrent(true);
    return;
  }
  pathRenderKey = key;
  pathContainer.innerHTML = '';
  const activeIdx = nextLessonIndex();
  document.querySelectorAll('[data-track]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.track === track));
  });

  const chapters = CHAPTERS.filter((ch) => (ch.track || 'python') === track);
  const endBosses = bossesByEndChapter(chapters);
  const bossRecords = endBosses.size ? readBossRecords() : {};
  const completeChapters = [];
  const banners = new Map();
  chapters.forEach((ch, chIdx) => {
    const chLessons = LESSONS.filter((l) => l.chapter === ch.id);
    const chDone = chLessons.filter((l) => completedIds.has(l.id)).length;
    const chPct = chLessons.length ? Math.round((chDone / chLessons.length) * 100) : 0;
    const chXp = chLessons.reduce((sum, l) => sum + l.xp, 0);
    if (chPct === 100) completeChapters.push(ch.id);

    const banner = document.createElement('section');
    banner.className = `chapter-banner chapter-hero${chPct === 100 ? ' complete' : ''}`;
    banner.style.setProperty('--chapter-accent', ch.color);
    banner.dataset.n = String(chIdx + 1).padStart(2, '0');
    const segments = chLessons.map((l) => {
      const state = completedIds.has(l.id) ? 'done' : LESSONS.indexOf(l) === activeIdx ? 'current' : '';
      return `<span class="${state}"></span>`;
    }).join('');
    banner.innerHTML = `
      <div class="chapter-hero-copy">
        <div class="chapter-kicker-row">
          <span class="chapter-kicker">${t('Bölüm {n} · {level}', { n: chIdx + 1, level: ch.badge })}</span>
          ${chPct === 100 ? `<span class="chapter-done-badge">${Icons.svg('check', 12)} ${t('Tamamlandı')}</span>` : ''}
        </div>
        <h3>${ch.title.replace(/^[^:]+: /, '')}</h3>
        <p>${ch.subtitle}</p>
        <div class="chapter-meta">
          <span>${Icons.svg('book', 13)} ${t('{n} ders', { n: chLessons.length })}</span>
          <span>${Icons.svg('gem', 13)} ${chXp} XP</span>
          <span>${Icons.svg('check', 13)} ${t('{n} tamamlandı', { n: chDone })}</span>
        </div>
      </div>
      <div class="chapter-ring" role="img" aria-label="${t('Bölüm ilerlemesi yüzde {n}', { n: chPct })}">
        <strong>${chPct}%</strong>
      </div>
      <div class="chapter-segments" aria-hidden="true">${segments}</div>`;
    pathContainer.appendChild(banner);
    banners.set(ch.id, banner);

    const stage = document.createElement('div');
    stage.className = 'nodes-stage journey';
    stage.style.setProperty('--chapter-accent', ch.color);
    stage.style.setProperty('--n', chLessons.length);
    chLessons.forEach((lesson, localIdx) => {
      stage.appendChild(createJourneyItem(lesson, localIdx, LESSONS.indexOf(lesson), activeIdx, ch.title));
    });
    pathContainer.appendChild(stage);
    pathContainer.appendChild(createExamCard(ch, chLessons));
    (endBosses.get(ch.id) || []).forEach((boss) => pathContainer.appendChild(createBossEndCard(boss, ch, bossRecords)));
  });

  takeNewlyCompletedChapters(completeChapters).forEach((id) => {
    const banner = banners.get(id);
    banner.classList.add('just-completed');
    const done = (event) => {
      if (event.target !== banner) return; // halka/rozet animasyonları da kabarcıklanır
      banner.classList.remove('just-completed');
      banner.removeEventListener('animationend', done);
    };
    banner.addEventListener('animationend', done);
    const chapter = CHAPTERS.find((ch) => ch.id === id);
    Animator.showToast(t('Bölüm tamamlandı: {name}', { name: chapter.title.replace(/^[^:]+: /, '') }), 'success', 'trophy');
  });

  applyLessonFilter();
  scrollPathToCurrent();
}

function applyLessonFilter() {
  const input = document.getElementById('lesson-search');
  if (!input) return;
  const query = input.value.trim().toLocaleLowerCase(LOCALE);
  let matches = 0;
  pathContainer.querySelectorAll('.exam-card').forEach((card) => { card.hidden = Boolean(query); });
  pathContainer.querySelectorAll('.nodes-stage').forEach((stage) => {
    let stageMatches = 0;
    stage.querySelectorAll('.path-node-wrap').forEach((wrap) => {
      const visible = !query || wrap.dataset.searchText.includes(query);
      wrap.hidden = !visible;
      if (visible) stageMatches += 1;
    });
    matches += stageMatches;
    stage.classList.toggle('search-active', Boolean(query));
    stage.hidden = Boolean(query) && stageMatches === 0;
    const banner = stage.previousElementSibling;
    if (banner?.classList.contains('chapter-banner')) banner.hidden = Boolean(query) && stageMatches === 0;
  });
  let emptyState = document.getElementById('path-search-empty');
  if (query && matches === 0) {
    if (!emptyState) {
      emptyState = document.createElement('div');
      emptyState.id = 'path-search-empty';
      emptyState.className = 'path-empty-state';
      pathContainer.appendChild(emptyState);
    }
    emptyState.textContent = t('“{q}” ile eşleşen ders yok.', { q: input.value.trim() });
  } else if (emptyState) {
    emptyState.remove();
  }
}

document.getElementById('lesson-search')?.addEventListener('input', applyLessonFilter);
document.getElementById('lesson-search')?.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    event.currentTarget.value = '';
    applyLessonFilter();
  }
});

document.getElementById('continue-btn').onclick = () => openLesson(nextLessonIndex());

function setTrack(nextTrack) {
  track = nextTrack === 'js' ? 'js' : 'python';
  localStorage.setItem('pyquest_track_v1', track);
}
document.querySelectorAll('[data-track]').forEach((button) => {
  button.addEventListener('click', () => {
    SoundFX.click();
    setTrack(button.dataset.track);
    renderPath();
    updateSidebar();
    updateHUD();
  });
});

document.getElementById('back-to-path').onclick = () => switchView('path');

// Lesson Studio Elements
const stepBar = document.getElementById('lesson-step-bar');
const stepLabel = document.getElementById('lesson-step-label');
const chapterBadge = document.getElementById('lesson-chapter-badge');
const xpPill = document.getElementById('lesson-xp-pill');
const lessonTitle = document.getElementById('lesson-title');
const lessonDesc = document.getElementById('lesson-desc');
const animStage = document.getElementById('anim-stage');
const animCaption = document.getElementById('anim-caption');
const stageTimelineFill = document.getElementById('stage-timeline-fill');
const playAnimIco = document.getElementById('play-anim-ico');
const playAnimLabel = document.getElementById('play-anim-label');

function updatePlayBtn(playing) {
  playAnimIco.innerHTML = Icons.svg(playing ? 'pause' : 'play', 14);
  playAnimLabel.textContent = t(playing ? 'Duraklat' : 'Oynat');
}
const lessonTask = document.getElementById('lesson-task');
const hintBtn = document.getElementById('hint-btn');
const hintBox = document.getElementById('hint-box');
const codeEditor = document.getElementById('code-editor');
const codeHighlight = document.getElementById('code-highlight');
const lineNumbers = document.getElementById('line-numbers');
const consoleOut = document.getElementById('console-out');
const outputDiff = document.getElementById('output-diff');
const diffExpected = document.getElementById('diff-expected');
const diffActual = document.getElementById('diff-actual');
const termStatus = document.getElementById('term-status');
const errorHelp = document.getElementById('error-help');
const victoryBar = document.getElementById('victory-bar');

function syncEditorVisuals(editor, numEl, highlightEl) {
  const count = editor.value.split('\n').length;
  numEl.textContent = Array.from({ length: count }, (_, i) => i + 1).join('\n');
  highlightEl.innerHTML = highlightCode(editor.value, highlightEl === codeHighlight ? LESSONS[currentLessonIdx].track : 'python');
}

function lessonDraftKey(lessonId) {
  // Code differs between languages, so English drafts are kept separately.
  return `pyquest_lesson_draft_v1_${LANG === 'en' ? 'en_' : ''}${lessonId}`;
}

function saveLessonDraft(value = codeEditor.value) {
  const lesson = LESSONS[currentLessonIdx];
  if (lesson) localStorage.setItem(lessonDraftKey(lesson.id), value);
}

function bindCodeEditor(editor, numEl, highlightEl, onRun, onChange = () => {}, onSave = () => {}) {
  editor.addEventListener('input', () => {
    syncEditorVisuals(editor, numEl, highlightEl);
    onChange(editor.value);
  });
  editor.addEventListener('scroll', () => {
    numEl.scrollTop = editor.scrollTop;
    highlightEl.scrollTop = editor.scrollTop;
    highlightEl.scrollLeft = editor.scrollLeft;
  });
  // Esc'ten sonraki Tab / Shift+Tab editörden çıkar (klavye tuzağı olmasın).
  const hint = document.getElementById(editor.getAttribute('aria-describedby'));
  let tabLeaves = false;
  const setTabLeaves = (value) => {
    if (tabLeaves === value) return;
    tabLeaves = value;
    hint.textContent = t(value ? 'Şimdi Tab ile editörden çıkabilirsin' : 'Esc, sonra Tab → editörden çık');
    hint.classList.toggle('armed', value);
  };
  editor.addEventListener('blur', () => setTabLeaves(false));
  editor.addEventListener('keydown', (e) => {
    SoundFX.keyFromEvent(e);
    if (e.key === 'Escape') { setTabLeaves(true); return; }
    if (e.key === 'Shift' || (e.key === 'Tab' && tabLeaves)) return;
    setTabLeaves(false);
    // insertText keeps Ctrl+Z working and fires 'input', which syncs and saves.
    const insert = (text) => document.execCommand('insertText', false, text);
    if (e.key === 'Tab') {
      e.preventDefault();
      const { selectionStart: s, selectionEnd: end, value } = editor;
      if (value.slice(s, end).includes('\n')) {
        const from = value.slice(0, s).lastIndexOf('\n') + 1;
        const to = value[end - 1] === '\n' ? end - 1 : end;
        editor.setSelectionRange(from, to);
        insert(value.slice(from, to).replace(/^/gm, '    '));
        editor.setSelectionRange(from, editor.selectionEnd);
      } else {
        insert('    ');
      }
    } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      onRun();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      onSave();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const line = editor.value.slice(0, editor.selectionStart).split('\n').pop();
      const indent = (line.match(/^\s*/) || [''])[0] + (/[:{[(]$/.test(line.trimEnd()) ? '    ' : '');
      insert(`\n${indent}`);
    }
  });
}

function setStepProgress(step) {
  stepBar.style.width = `${(step / 3) * 100}%`;
  stepLabel.textContent = t('Adım {n}/3', { n: step });
}

function openLesson(idx) {
  if (!canLeaveExam()) return;
  const safeIndex = Math.max(0, Math.min(LESSONS.length - 1, Number(idx) || 0));
  currentLessonIdx = safeIndex;
  const lesson = LESSONS[safeIndex];
  localStorage.setItem('pyquest_last_lesson_id', String(lesson.id));
  const ch = CHAPTERS.find((c) => c.id === lesson.chapter);
  if (lesson.track !== track) setTrack(lesson.track);
  document.getElementById('lesson-filename').textContent = TRACKS[lesson.track].file;
  document.getElementById('lesson-runtime').textContent = lesson.track === 'python' ? t('Python · Pyodide') : TRACKS.js.name;
  document.getElementById('prev-lesson-btn').disabled = LESSONS[safeIndex - 1]?.track !== lesson.track;
  updateHUD();

  chapterBadge.textContent = ch.title;
  xpPill.textContent = `+${lesson.xp} XP`;
  lessonTitle.textContent = lesson.title;
  lessonDesc.innerHTML = lesson.description;
  renderGuide(lesson, document.getElementById('lesson-guide'));
  document.querySelector('.studio-left').scrollTop = 0;
  lessonTask.textContent = lesson.task;
  hintBox.classList.add('hidden');
  hintBtn.setAttribute('aria-expanded', 'false');

  const savedDraft = localStorage.getItem(lessonDraftKey(lesson.id));
  codeEditor.value = savedDraft === null ? lesson.starterCode : savedDraft;
  syncEditorVisuals(codeEditor, lineNumbers, codeHighlight);

  consoleOut.textContent = t('Kodu çalıştırmak için "Çalıştır" butonuna bas (veya Ctrl+Enter)...');
  outputDiff.classList.add('hidden');
  termStatus.textContent = t('Hazır');
  termStatus.className = 'term-status';
  victoryBar.classList.add('hidden');
  errorHelp.classList.add('hidden');
  document.getElementById('input-note').textContent = lesson.inputs
    ? t('Bu derste input() cevapları otomatik verilir: {list}', { list: lesson.inputs.join(', ') })
    : '';

  renderLessonMeta(lesson);

  switchView('lesson');
  const ready = completedIds.has(lesson.id) || readStudyState(lesson.id).practice;
  setLessonStep(ready ? 'code' : 'learn');
  Animator.renderStage(animStage, lesson, animCaption, stageTimelineFill, updatePlayBtn);
  if (ready) Animator.stopAutoPlay();
  startPractice(lesson);
  updateAssistUI(lesson);
}

document.getElementById('play-anim').onclick = () => {
  SoundFX.click();
  const playing = Animator.togglePlay();
  updatePlayBtn(playing);
};

document.getElementById('replay-anim').onclick = () => {
  SoundFX.click();
  Animator.renderStage(animStage, LESSONS[currentLessonIdx], animCaption, stageTimelineFill, updatePlayBtn);
};

document.getElementById('step-anim').onclick = () => {
  SoundFX.snap();
  Animator.stepStage(animStage, LESSONS[currentLessonIdx], animCaption);
};

// Code Editor Interactions
bindCodeEditor(
  codeEditor,
  lineNumbers,
  codeHighlight,
  runLessonCode,
  (value) => saveLessonDraft(value),
  () => Animator.showToast(t('Ders taslağı bu cihazda kaydedildi.'), 'info', 'check'),
);

function canReplaceDraft(nextCode) {
  const current = codeEditor.value;
  if (current === nextCode || current === LESSONS[currentLessonIdx].starterCode) return true;
  return window.confirm(t('Yazdığın kod silinip yerine yenisi gelsin mi?'));
}

document.getElementById('lesson-load-starter').onclick = () => {
  if (!canReplaceDraft(LESSONS[currentLessonIdx].starterCode)) return;
  codeEditor.value = LESSONS[currentLessonIdx].starterCode;
  saveLessonDraft(codeEditor.value);
  syncEditorVisuals(codeEditor, lineNumbers, codeHighlight);
};

document.getElementById('copy-lesson-code').onclick = async () => {
  try {
    await navigator.clipboard.writeText(codeEditor.value);
    Animator.showToast(t('Kod panoya kopyalandı.'), 'info', 'check');
  } catch (_) {
    codeEditor.focus();
    codeEditor.select();
    document.execCommand('copy');
    codeEditor.setSelectionRange(codeEditor.value.length, codeEditor.value.length);
    Animator.showToast(t('Kod panoya kopyalandı.'), 'info', 'check');
  }
};

hintBtn.onclick = () => {
  SoundFX.click();
  const lesson = LESSONS[currentLessonIdx];
  const { assist } = readStudyState(lesson.id);
  // 1. basış ipucunu açar, 2. basış büyük ipucunu verir, sonrakiler açıp kapatır.
  if (assist === 1 && !hintBox.classList.contains('hidden')) raiseAssist(lesson, 2);
  else if (assist === 0) raiseAssist(lesson, 1);
  else hintBox.classList.toggle('hidden');
  if (assist < 2) hintBox.classList.remove('hidden');
  hintBtn.setAttribute('aria-expanded', String(!hintBox.classList.contains('hidden')));
  updateAssistUI(lesson);
};

document.getElementById('solution-btn').onclick = () => {
  SoundFX.click();
  const lesson = LESSONS[currentLessonIdx];
  const costsXp = !completedIds.has(lesson.id) && readStudyState(lesson.id).assist < 3;
  if (costsXp) {
    const replaces = codeEditor.value !== lesson.solution && codeEditor.value !== lesson.starterCode;
    const message = [
      t('Çözümü görürsen bu dersten {full} XP yerine {xp} XP kazanırsın.', { full: lesson.xp, xp: PyQuestPractice.xpFor(lesson.xp, 3) }),
      replaces ? t('Yazdığın kod silinip yerine yenisi gelsin mi?') : t('Çözüm gösterilsin mi?'),
    ].join('\n');
    if (!window.confirm(message)) return;
  } else if (!canReplaceDraft(lesson.solution)) return;
  codeEditor.value = LESSONS[currentLessonIdx].solution;
  saveLessonDraft(codeEditor.value);
  syncEditorVisuals(codeEditor, lineNumbers, codeHighlight);
  raiseAssist(LESSONS[currentLessonIdx], 3);
  updateAssistUI(LESSONS[currentLessonIdx]);
};

document.getElementById('reset-code').onclick = () => {
  SoundFX.click();
  const lesson = LESSONS[currentLessonIdx];
  if (codeEditor.value !== lesson.starterCode && !window.confirm(t('Bu dersteki taslak başlangıç koduna döndürülsün mü?'))) return;
  localStorage.removeItem(lessonDraftKey(lesson.id));
  codeEditor.value = lesson.starterCode;
  syncEditorVisuals(codeEditor, lineNumbers, codeHighlight);
};

// Oyunlaştırma modülleri (görevler, mağaza, profil, sıralama) bu olayları dinler.
function emitGameEvent(name, detail) {
  window.dispatchEvent(new CustomEvent(`pyquest:${name}`, { detail }));
}

function awardXp(amount) {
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

function completeLesson(lesson, runBtn) {
  const prevBadges = new Set(BADGES.filter((b) => b.check(completedIds)).map((b) => b.id));
  const earned = PyQuestPractice.xpFor(lesson.xp, readStudyState(lesson.id).assist);
  completedIds.add(lesson.id);
  localStorage.setItem('pyquest_done', JSON.stringify([...completedIds]));
  scheduleLesson(lesson.id, true, true);
  awardXp(earned);
  updateReviewBadge();
  Animator.flyCoinsToHUD(runBtn, document.getElementById('xp-target'), 7);
  setTimeout(() => showCelebration(lesson, earned), 500);
  emitGameEvent('lesson-complete', { lesson, earned, assist: readStudyState(lesson.id).assist });
  // Başarım modülü yüklüyse rozet bildirimini o gösterir (çift bildirim olmasın).
  if (!window.PyQuestAchievements) BADGES.forEach((b) => {
    if (!prevBadges.has(b.id) && b.check(completedIds)) {
      setTimeout(() => {
        SoundFX.badge();
        Animator.showToast(t('Yeni Rozet: {title}', { title: b.title }), 'gold', 'trophy');
      }, 700);
    }
  });
}

// Doğru çıktıdan sonra: istenen yapılar ve gizli testler. Sorun varsa açıklamasını döndürür.
async function verifySolution(lesson, code) {
  const missing = PyQuestPractice.missingRequirements(code, lesson.id, lesson.track, lesson.need);
  if (missing.length) {
    return t('Çıktı doğru, ama görev şunları kullanmanı istiyor: {list}', { list: missing.join('  ') });
  }
  const normalize = PyQuestCore.normalizeOutput;
  for (const test of PyQuestPractice.testsFor(lesson.id, LANG, lesson)) {
    const source = test.append ? `${code}\n${test.append}` : code;
    const runner = runnerFor(test.inputs ? { ...lesson, inputs: test.inputs } : lesson);
    const result = await runner(source);
    const expected = test.append ? `${lesson.expectedOutput}\n${test.out}` : test.out;
    if (!result.ok || normalize(result.stdout) !== normalize(expected)) {
      return t('Gizli test geçmedi: kodun başka değerlerle de doğru çalışmalı.');
    }
  }
  return null;
}

async function runLessonCode() {
  const lesson = LESSONS[currentLessonIdx];
  const runBtn = document.getElementById('run-code');
  if (runBtn.disabled) return;
  const hadFocus = document.activeElement === runBtn;
  runBtn.disabled = true;
  termStatus.textContent = t('Çalışıyor...');
  termStatus.className = 'term-status';
  outputDiff.classList.add('hidden');
  errorHelp.classList.add('hidden');
  const fail = (status) => {
    SoundFX.error();
    termStatus.textContent = status;
    termStatus.className = 'term-status err';
    victoryBar.classList.add('hidden');
  };

  try {
    const code = codeEditor.value;
    const res = await runnerFor(lesson)(code);
    if (LESSONS[currentLessonIdx] !== lesson) return; // user moved to another lesson meanwhile

    emitGameEvent('code-run', { ok: Boolean(res.ok), where: 'lesson', track: lesson.track });
    if (!res.ok) {
      consoleOut.textContent = [res.stdout, localizeRunnerText(res.stderr)].filter(Boolean).join('\n') || t('Hata oluştu.');
      showErrorHelp(errorHelp, res.stderr, lesson.track);
      fail(t('{lang} Hatası', { lang: TRACKS[lesson.track].name }));
      return;
    }
    const actual = PyQuestCore.normalizeOutput(res.stdout);
    const expected = PyQuestCore.normalizeOutput(lesson.expectedOutput);
    consoleOut.textContent = res.stdout || t('(Çıktı yok)');
    if (actual !== expected) {
      fail(t('Çıktı beklenenden farklı'));
      diffExpected.textContent = expected;
      diffActual.textContent = actual || t('(boş)');
      outputDiff.classList.remove('hidden');
      return;
    }
    const problem = await verifySolution(lesson, code);
    if (LESSONS[currentLessonIdx] !== lesson) return;
    if (problem) {
      fail(t('Bir adım kaldı'));
      errorHelp.innerHTML = '';
      errorHelp.appendChild(make('p', '', problem));
      errorHelp.classList.remove('hidden');
      return;
    }
    if (!completedIds.has(lesson.id) && !readStudyState(lesson.id).practice) {
      termStatus.textContent = t('Önce alıştırmaları bitir');
      Animator.showToast(t('Kodun doğru! Alıştırmaları bitir, sonra tekrar çalıştır.'), 'info', 'puzzle');
      return;
    }
    termStatus.textContent = t('Görev Tamam');
    termStatus.className = 'term-status ok';
    victoryBar.classList.remove('hidden');
    SoundFX.success();
    Animator.launchConfetti();
    if (!completedIds.has(lesson.id)) completeLesson(lesson, runBtn);
    updateStepProgress();
  } finally {
    runBtn.disabled = false;
    if (hadFocus && document.activeElement === document.body) runBtn.focus();
  }
}

document.getElementById('run-code').onclick = runLessonCode;

document.getElementById('next-lesson-btn').onclick = () => {
  if (LESSONS[currentLessonIdx + 1]?.track === LESSONS[currentLessonIdx].track) {
    openLesson(currentLessonIdx + 1);
  } else {
    switchView('badges');
  }
};

document.getElementById('prev-lesson-btn').onclick = () => {
  if (LESSONS[currentLessonIdx - 1]?.track === LESSONS[currentLessonIdx].track) openLesson(currentLessonIdx - 1);
};

// Sandbox View
const sandboxEditor = document.getElementById('sandbox-editor');
const sandboxHighlight = document.getElementById('sandbox-highlight');
const sandboxLineNumbers = document.getElementById('sandbox-line-numbers');
const sandboxOut = document.getElementById('sandbox-out');
const sandboxStatus = document.getElementById('sandbox-status');
const sandboxRunBtn = document.getElementById('sandbox-run');

const SANDBOX_TPLS = {
  calc: `def hesapla(a, b, op):\n    if op == "+": return a + b\n    if op == "*": return a * b\n    return "Bilinmeyen"\n\nprint("Toplam:", hesapla(12, 8, "+"))\nprint("Çarpım:", hesapla(12, 8, "*"))`,
  pattern: `for i in range(1, 7):\n    bosluk = " " * (6 - i)\n    yildiz = "* " * i\n    print(bosluk + yildiz)`,
  oop: `class Ogrenci:\n    def __init__(self, ad, bolum):\n        self.ad = ad\n        self.bolum = bolum\n\n    def tanit(self):\n        print(f"Merhaba, ben {self.ad} ({self.bolum})")\n\no = Ogrenci("Zeynep", "Yazılım Müh.")\no.tanit()`,
};

let sandboxLibraryMode = 'snippets';
if (LANG === 'en') {
  Object.assign(SANDBOX_TPLS, {
    calc: `def calculate(a, b, op):\n    if op == "+": return a + b\n    if op == "*": return a * b\n    return "Unknown"\n\nprint("Sum:", calculate(12, 8, "+"))\nprint("Product:", calculate(12, 8, "*"))`,
    oop: `class Student:\n    def __init__(self, name, major):\n        self.name = name\n        self.major = major\n\n    def introduce(self):\n        print(f"Hi, I am {self.name} ({self.major})")\n\ns = Student("Zeynep", "Software Eng.")\ns.introduce()`,
  });
  sandboxEditor.value = '# Write any Python code here!\nfor i in range(1, 6):\n    print("*" * i)\n';
}

const savedSandboxDraft = localStorage.getItem('pyquest_sandbox_draft_v1');
if (savedSandboxDraft !== null) sandboxEditor.value = savedSandboxDraft;

function getSandboxItems(key) {
  return readStoredJSON(key, []).filter((item) => item && typeof item === 'object' && typeof item.code === 'string');
}

function saveSandboxDraft(value = sandboxEditor.value) {
  localStorage.setItem('pyquest_sandbox_draft_v1', value);
}

const snippetDialog = document.getElementById('snippet-dialog');
const snippetNameInput = document.getElementById('snippet-name');

// Electron has no window.prompt(), so the name is asked in a native <dialog>.
function askSnippetName() {
  return new Promise((resolve) => {
    snippetNameInput.value = t('Yeni Python parçası');
    snippetDialog.returnValue = '';
    snippetDialog.addEventListener('close', () => {
      resolve(snippetDialog.returnValue === 'save' ? snippetNameInput.value : null);
    }, { once: true });
    snippetDialog.showModal();
    snippetNameInput.select();
  });
}

async function saveSandboxSnippet() {
  const code = sandboxEditor.value.trim();
  if (!code) {
    Animator.showToast(t('Kaydetmeden önce kod yaz.'), 'info', 'fileCode');
    return;
  }
  const name = await askSnippetName();
  if (name === null) return;
  const cleanName = name.trim().slice(0, 60);
  if (!cleanName) return;
  const snippets = getSandboxItems('pyquest_sandbox_snippets_v1');
  snippets.unshift({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name: cleanName, code: code.slice(0, 20000), savedAt: new Date().toISOString() });
  localStorage.setItem('pyquest_sandbox_snippets_v1', JSON.stringify(snippets.slice(0, 30)));
  renderSandboxLibrary('snippets');
  document.getElementById('sandbox-library').open = true;
  Animator.showToast(t('Kod parçası bu cihazda saklandı.'), 'info', 'check');
}

function renderSandboxLibrary(mode = sandboxLibraryMode) {
  sandboxLibraryMode = mode;
  const list = document.getElementById('sandbox-library-list');
  if (!list) return;
  document.querySelectorAll('[data-library-tab]').forEach((tab) => {
    const selected = tab.dataset.libraryTab === mode;
    tab.classList.toggle('active', selected);
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    if (selected) list.setAttribute('aria-labelledby', tab.id);
  });
  list.innerHTML = '';
  const items = mode === 'history'
    ? getSandboxItems('pyquest_sandbox_history_v1')
    : getSandboxItems('pyquest_sandbox_snippets_v1');
  if (!items.length) {
    const empty = document.createElement('p');
    empty.className = 'library-empty';
    empty.textContent = t(mode === 'history' ? 'Henüz çalıştırma geçmişi yok.' : 'Kaydettiğin kod parçaları burada görünür.');
    list.appendChild(empty);
    return;
  }
  items.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'library-item';
    const load = document.createElement('button');
    load.type = 'button';
    load.className = 'library-load';
    const title = document.createElement('strong');
    const ranAt = new Date(item.ranAt);
    const when = Number.isNaN(ranAt.getTime()) ? '' : new Intl.DateTimeFormat(LOCALE, { dateStyle: 'short', timeStyle: 'short' }).format(ranAt);
    title.textContent = mode === 'history'
      ? [t(item.ok ? 'Başarılı' : 'Hata'), when].filter(Boolean).join(' · ')
      : String(item.name || '');
    const preview = document.createElement('code');
    preview.textContent = String(item.code || '').split('\n')[0].slice(0, 88);
    load.append(title, preview);
    load.addEventListener('click', () => {
      sandboxEditor.value = String(item.code || '');
      saveSandboxDraft();
      syncEditorVisuals(sandboxEditor, sandboxLineNumbers, sandboxHighlight);
      sandboxEditor.focus();
    });
    row.appendChild(load);
    if (mode === 'snippets') {
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'library-remove';
      remove.textContent = t('Sil');
      remove.setAttribute('aria-label', t('{name} parçasını sil', { name: item.name }));
      remove.addEventListener('click', () => {
        if (!window.confirm(t('“{name}” kod parçası silinsin mi?', { name: item.name }))) return;
        const remaining = getSandboxItems('pyquest_sandbox_snippets_v1').filter((entry) => entry.id !== item.id);
        localStorage.setItem('pyquest_sandbox_snippets_v1', JSON.stringify(remaining));
        renderSandboxLibrary('snippets');
      });
      row.appendChild(remove);
    }
    list.appendChild(row);
  });
}

document.querySelectorAll('[data-library-tab]').forEach((tab) => {
  tab.addEventListener('click', () => renderSandboxLibrary(tab.dataset.libraryTab));
});
document.getElementById('sandbox-save-snippet').addEventListener('click', saveSandboxSnippet);

const sandboxInputRow = document.getElementById('sandbox-input-row');
const sandboxInput = document.getElementById('sandbox-input');
const sandboxStopBtn = document.getElementById('sandbox-stop');
const sandboxHelp = document.getElementById('sandbox-error-help');
let sandboxRunId = null;

window.pyquestAPI.onInputRequest(({ runId, stdout }) => {
  if (runId !== sandboxRunId) return;
  sandboxOut.textContent = stdout;
  sandboxStatus.textContent = t('Girdi bekleniyor');
  sandboxInputRow.classList.remove('hidden');
  sandboxInput.value = '';
  sandboxInput.focus();
});
sandboxInputRow.addEventListener('submit', (event) => {
  event.preventDefault();
  sandboxInputRow.classList.add('hidden');
  sandboxStatus.textContent = t('Çalışıyor...');
  window.pyquestAPI.sendInput(sandboxRunId, sandboxInput.value);
});
sandboxStopBtn.addEventListener('click', () => window.pyquestAPI.stopRun(sandboxRunId));

async function runSandboxCode() {
  if (sandboxRunBtn.disabled) return;
  SoundFX.click();
  sandboxRunBtn.disabled = true;
  sandboxStatus.textContent = t('Çalışıyor...');
  sandboxStatus.className = 'term-status';
  sandboxOut.textContent = t('Çalıştırılıyor...');
  sandboxHelp.classList.add('hidden');
  sandboxRunId = `sandbox-${Date.now()}`;
  sandboxStopBtn.classList.remove('hidden');

  try {
    const code = sandboxEditor.value;
    const res = await safeRun(() => window.pyquestAPI.runPython(code, { interactive: true, runId: sandboxRunId }));
    const errorText = localizeRunnerText(res.stderr);
    sandboxOut.textContent = res.ok ? (res.stdout || t('(Çıktı yok)')) : [res.stdout, errorText].filter(Boolean).join('\n');
    showErrorHelp(sandboxHelp, res.ok ? '' : res.stderr, 'python');
    sandboxStatus.textContent = res.ok ? t('Başarılı') : t('{lang} Hatası', { lang: 'Python' });
    sandboxStatus.className = `term-status ${res.ok ? 'ok' : 'err'}`;
    const history = getSandboxItems('pyquest_sandbox_history_v1');
    history.unshift({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ranAt: new Date().toISOString(),
      code: code.slice(0, 20000),
      ok: Boolean(res.ok),
      output: String(res.ok ? res.stdout : res.stderr).slice(0, 2000),
    });
    localStorage.setItem('pyquest_sandbox_history_v1', JSON.stringify(history.slice(0, 12)));
    if (document.getElementById('sandbox-library').open) renderSandboxLibrary('history');
    emitGameEvent('code-run', { ok: Boolean(res.ok), where: 'sandbox', track: 'python' });
    if (res.ok) SoundFX.snap();
    else SoundFX.error();
  } finally {
    sandboxRunBtn.disabled = false;
    sandboxRunId = null;
    sandboxInputRow.classList.add('hidden');
    sandboxStopBtn.classList.add('hidden');
  }
}

bindCodeEditor(sandboxEditor, sandboxLineNumbers, sandboxHighlight, runSandboxCode, saveSandboxDraft, () => {
  saveSandboxDraft();
  Animator.showToast(t('Playground taslağı kaydedildi.'), 'info', 'check');
});
syncEditorVisuals(sandboxEditor, sandboxLineNumbers, sandboxHighlight);
renderSandboxLibrary('snippets');

document.querySelectorAll('[data-tpl]').forEach((btn) => {
  btn.onclick = () => {
    SoundFX.click();
    sandboxEditor.value = SANDBOX_TPLS[btn.dataset.tpl];
    saveSandboxDraft();
    syncEditorVisuals(sandboxEditor, sandboxLineNumbers, sandboxHighlight);
  };
});

document.getElementById('sandbox-clear').onclick = () => {
  if (sandboxEditor.value && !window.confirm(t('Playground taslağı temizlensin mi?'))) return;
  SoundFX.click();
  sandboxEditor.value = '';
  saveSandboxDraft('');
  syncEditorVisuals(sandboxEditor, sandboxLineNumbers, sandboxHighlight);
  sandboxOut.textContent = t('Sonuçlar burada görünecek...');
  sandboxStatus.textContent = t('Hazır');
  sandboxStatus.className = 'term-status';
};

sandboxRunBtn.onclick = runSandboxCode;

function bindTerminalResizer(handle, container, initialHeight, minHeight, maxHeight) {
  if (!handle || !container) return;
  let startY = 0;
  const storageKey = 'pyquest_terminal_height_v1';
  let height = Math.max(minHeight, Math.min(maxHeight, Number(localStorage.getItem(storageKey)) || initialHeight));
  let startHeight = height;
  const setHeight = (value) => {
    height = Math.max(minHeight, Math.min(maxHeight, value));
    container.style.setProperty('--terminal-height', `${height}px`);
    handle.setAttribute('aria-valuenow', String(height));
    localStorage.setItem(storageKey, String(height));
  };
  setHeight(height);
  handle.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    startY = event.clientY;
    startHeight = height;
    handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener('pointermove', (event) => {
    if (!handle.hasPointerCapture(event.pointerId)) return;
    setHeight(startHeight + startY - event.clientY);
  });
  handle.addEventListener('pointerup', (event) => {
    if (handle.hasPointerCapture(event.pointerId)) handle.releasePointerCapture(event.pointerId);
  });
  handle.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    setHeight(height + (event.key === 'ArrowUp' ? 16 : -16));
  });
}

function bindSandboxResizer(handle, grid) {
  if (!handle || !grid) return;
  let startX = 0;
  const storageKey = 'pyquest_sandbox_editor_width_v1';
  let percent = Math.max(35, Math.min(72, Number(localStorage.getItem(storageKey)) || 60));
  let startPercent = percent;
  const setPercent = (value) => {
    percent = Math.max(35, Math.min(72, value));
    grid.style.setProperty('--sandbox-editor-width', `${percent}%`);
    handle.setAttribute('aria-valuenow', String(Math.round(percent)));
    localStorage.setItem(storageKey, String(percent));
  };
  setPercent(percent);
  handle.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    startX = event.clientX;
    startPercent = percent;
    handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener('pointermove', (event) => {
    if (!handle.hasPointerCapture(event.pointerId)) return;
    const width = grid.getBoundingClientRect().width;
    if (!width) return;
    setPercent(startPercent + ((event.clientX - startX) / width) * 100);
  });
  handle.addEventListener('pointerup', (event) => {
    if (handle.hasPointerCapture(event.pointerId)) handle.releasePointerCapture(event.pointerId);
  });
  handle.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    setPercent(percent + (event.key === 'ArrowRight' ? 3 : -3));
  });
}

bindTerminalResizer(document.getElementById('lesson-terminal-splitter'), document.querySelector('#view-lesson .ide-box'), 180, 120, 360);
bindSandboxResizer(document.getElementById('sandbox-resizer'), document.querySelector('.sandbox-grid'));

// Badges View
function renderBadges() {
  const grid = document.getElementById('badges-grid');
  grid.innerHTML = '';
  BADGES.forEach((b, idx) => {
    const unlocked = b.check(completedIds);
    const card = document.createElement('div');
    card.className = `badge-card ${unlocked ? 'unlocked' : 'locked'}`;
    card.style.animationDelay = `${idx * 45}ms`;
    card.innerHTML = `
      <div class="badge-emblem">${unlocked ? Icons.badgeIcon(b.id, 34) : Icons.svg('lock', 30)}</div>
      <h4>${b.title}</h4>
      <p>${b.desc}</p>
      <span class="badge-status">${t(unlocked ? 'Kazanıldı' : 'Kilitli')}</span>
    `;
    grid.appendChild(card);
  });
}

function createWeeklyActivityCard() {
  const card = document.createElement('section');
  card.className = 'dash-card activity-card span-2';
  const head = document.createElement('div');
  head.className = 'section-heading';
  const title = document.createElement('h3');
  title.textContent = t('Haftalık XP');
  const days = PyQuestCore.getWeeklyActivity(activityHistory, new Date(), activityTrackingStart, LOCALE);
  const tracked = days.filter((day) => day.tracked);
  const total = tracked.reduce((sum, day) => sum + day.xp, 0);
  const subtitle = document.createElement('span');
  subtitle.textContent = t('{n} XP · son 7 gün', { n: total });
  head.append(title, subtitle);
  card.appendChild(head);

  const chart = document.createElement('div');
  chart.className = 'weekly-chart';
  chart.setAttribute('role', 'img');
  chart.setAttribute('aria-label', t('Son 7 günde {xp} XP kaydedildi. {days} gün izleniyor.', { xp: total, days: tracked.length }));
  const peak = Math.max(100, ...tracked.map((day) => day.xp));
  days.forEach((day) => {
    const column = document.createElement('div');
    column.className = 'activity-day';
    const exact = day.tracked ? `${day.xp} XP` : t('Kayıt yok');
    column.title = `${day.label}: ${exact}`;
    const value = document.createElement('span');
    value.className = 'activity-value';
    value.textContent = day.tracked && day.xp ? String(day.xp) : '';
    const track = document.createElement('div');
    track.className = 'activity-track';
    const bar = document.createElement('div');
    bar.className = `chart-bar${day.today ? ' today' : ''}${day.tracked ? '' : ' untracked'}`;
    bar.style.height = day.tracked ? `${day.xp ? Math.max(8, (day.xp / peak) * 100) : 4}%` : '0%';
    track.appendChild(bar);
    const label = document.createElement('span');
    label.className = `activity-label${day.today ? ' today' : ''}`;
    label.textContent = day.label;
    column.append(value, track, label);
    chart.appendChild(column);
  });
  card.appendChild(chart);
  const note = document.createElement('p');
  note.className = 'chart-note';
  note.textContent = tracked.length < 7
    ? t('Kayıt bu sürümle başladı; {n} gün için geçmiş veri yok.', { n: 7 - tracked.length })
    : t(total > 0 ? 'XP, ders tamamlandığında kaydedilir.' : 'Henüz haftalık XP kaydı yok. Bir ders tamamlayınca grafik güncellenir.');
  card.appendChild(note);
  return card;
}

function createChapterProgressCard() {
  const card = document.createElement('section');
  card.className = 'dash-card chapter-progress-card span-3';
  const head = document.createElement('div');
  head.className = 'section-heading';
  const title = document.createElement('h3');
  title.textContent = t('Öğrenme yolları');
  const detail = document.createElement('span');
  detail.textContent = t('{done} / {total} ders', { done: completedIds.size, total: LESSONS.length });
  head.append(title, detail);
  card.appendChild(head);
  CHAPTERS.forEach((chapter) => {
    const lessons = LESSONS.filter((lesson) => lesson.chapter === chapter.id);
    const completed = lessons.filter((lesson) => completedIds.has(lesson.id)).length;
    const row = document.createElement('div');
    row.className = 'chapter-progress-item';
    row.style.setProperty('--chapter-accent', chapter.color);
    const name = document.createElement('span');
    name.className = 'chapter-progress-name';
    name.textContent = `${TRACKS[chapter.track || 'python'].name} · ${chapter.title.replace(/^[^:]+: /, '')}`;
    const count = document.createElement('span');
    count.className = 'chapter-progress-count';
    count.textContent = `${completed} / ${lessons.length}`;
    const track = document.createElement('div');
    track.className = 'chapter-progress-track';
    const fill = document.createElement('div');
    fill.className = 'chapter-progress-fill';
    fill.style.width = `${lessons.length ? (completed / lessons.length) * 100 : 0}%`;
    track.appendChild(fill);
    row.append(name, count, track);
    card.appendChild(row);
  });
  return card;
}

function dashboardGreeting(name) {
  const hour = new Date().getHours();
  return `${t(hour < 12 ? 'Günaydın' : hour < 18 ? 'İyi günler' : 'İyi akşamlar')}, ${name}`;
}

function dashEl(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function dashButton(label, className, onClick) {
  const button = dashEl('button', className, label);
  button.type = 'button';
  button.addEventListener('click', onClick);
  return button;
}

function dashPanel(title, caption) {
  const panel = dashEl('section', 'dash-panel');
  const head = dashEl('div', 'dash-panel-head');
  head.append(dashEl('h3', '', title), dashEl('span', 'dash-caption', caption));
  panel.appendChild(head);
  return panel;
}

function dashBar(value, max, label) {
  const bar = dashEl('div', 'dash-bar');
  bar.setAttribute('role', 'progressbar');
  bar.setAttribute('aria-label', label);
  bar.setAttribute('aria-valuemin', '0');
  bar.setAttribute('aria-valuemax', String(max));
  bar.setAttribute('aria-valuenow', String(Math.min(value, max)));
  const fill = dashEl('div', 'dash-bar-fill');
  fill.style.width = `${max ? Math.min(100, (value / max) * 100) : 0}%`;
  bar.appendChild(fill);
  return bar;
}

function dashStat(label, value, caption, valueTone = '', captionTone = '') {
  const card = dashEl('div', 'dash-stat');
  card.append(
    dashEl('span', 'dash-overline', label),
    dashEl('strong', `dash-stat-value${valueTone ? ` is-${valueTone}` : ''}`, value),
    dashEl('span', `dash-caption${captionTone ? ` is-${captionTone}` : ''}`, caption),
  );
  return card;
}

function renderDashboard() {
  const grid = document.getElementById('dashboard-grid');
  if (!grid) return;
  grid.innerHTML = '';
  const fmt = new Intl.NumberFormat(LOCALE);

  const list = trackLessons();
  const doneCount = list.filter((lesson) => completedIds.has(lesson.id)).length;
  const hasIncomplete = doneCount < list.length;
  const savedIndex = LESSONS.findIndex((lesson) => lesson.id === Number(localStorage.getItem('pyquest_last_lesson_id')));
  const resumeIndex = savedIndex >= 0 && LESSONS[savedIndex].track === track && !completedIds.has(LESSONS[savedIndex].id)
    ? savedIndex
    : nextLessonIndex();
  const resumeLesson = LESSONS[resumeIndex];
  const chapters = CHAPTERS.filter((ch) => (ch.track || 'python') === track);
  const chapterIdx = chapters.findIndex((ch) => ch.id === resumeLesson.chapter);
  const chapterLessons = LESSONS.filter((lesson) => lesson.chapter === resumeLesson.chapter);
  const chapterDone = chapterLessons.filter((lesson) => completedIds.has(lesson.id)).length;
  const chapterName = chapterIdx >= 0 ? chapters[chapterIdx].title.replace(/^[^:]+: /, '') : TRACKS[track].name;
  const goal = getDailyGoal();
  const daily = getDailyXP();
  const streak = getStreak();
  const level = Math.floor(xp / 200) + 1;
  const quests = window.PyQuestQuests?.state?.().quests || [];
  const questsDone = quests.filter((q) => q.done).length;

  // Header: greeting, today's goal, streak badge and the two main actions.
  const greeting = document.getElementById('dashboard-greeting');
  if (greeting) greeting.textContent = dashboardGreeting(getProfileName());
  // Kullanıcının avatarı (kuşanılan çerçeveyle) selamlamanın yanında; ortak bileşen PyQuestCosmetics.
  const dashHead = document.querySelector('#view-dashboard .dash-head');
  if (dashHead && window.PyQuestCosmetics && window.PyQuestEconomy) {
    let face = dashHead.querySelector('.dash-avatar');
    if (!face) {
      face = dashEl('span', 'dash-avatar');
      face.setAttribute('aria-hidden', 'true');
      dashHead.prepend(face);
    }
    try {
      PyQuestCosmetics.renderAvatar(face, { avatar: PyQuestEconomy.equipped('avatar'), frame: PyQuestEconomy.equipped('frame'), size: 48, initial: getProfileName(), frameMode: 'auto' });
    } catch (_) { face.remove(); }
  }
  const subtitle = document.getElementById('dashboard-subtitle');
  if (subtitle) {
    const parts = [daily >= goal ? t('Bugünkü hedef tamamlandı') : t('Günlük hedefe {n} XP kaldı', { n: goal - daily })];
    if (quests.length) parts.push(t('{done} / {total} görev tamamlandı', { done: questsDone, total: quests.length }));
    subtitle.textContent = parts.join(' · ');
  }
  const actions = document.getElementById('dashboard-actions');
  if (actions) {
    actions.querySelectorAll('.dash-dyn').forEach((node) => node.remove());
    if (streak > 0) actions.prepend(dashEl('span', 'dash-pill is-reward dash-dyn', t('{n} günlük seri', { n: streak })));
    actions.append(
      dashButton(t('Tekrar'), 'duo-btn duo-ghost dash-dyn', () => switchView('review')),
      dashButton(t(hasIncomplete ? 'Derse devam et' : 'Son derse dön'), 'duo-btn duo-cyan dash-dyn', () => openLesson(resumeIndex)),
    );
  }

  // Stats row
  const week = PyQuestCore.getWeeklyActivity(activityHistory, new Date(), activityTrackingStart, LOCALE);
  const weekXp = week.filter((day) => day.tracked).reduce((sum, day) => sum + day.xp, 0);
  const stats = dashEl('div', 'dash-stats');
  stats.append(
    weekXp > 0
      ? dashStat(t('Toplam XP'), fmt.format(xp), t('+{n} bu hafta', { n: fmt.format(weekXp) }), '', 'success')
      : dashStat(t('Toplam XP'), fmt.format(xp), t('Seviye {n}', { n: level })),
    dashStat(t('Seri'), t('{n} Gün', { n: streak }), t(daily > 0 ? 'Bugün korundu' : 'Sürdürmek için bugün XP kazan')),
    dashStat('PyCoin', fmt.format(window.PyQuestEconomy?.coins() ?? 0), t('Mağazada harcanabilir'), 'reward'),
    dashStat(t('Günlük hedef'), `${daily} / ${goal} XP`, t('{n}% tamamlandı', { n: Math.min(100, Math.round((daily / goal) * 100)) }), '', daily >= goal ? 'success' : ''),
  );

  // Left column: resume panel + the next lessons on the path.
  const main = dashEl('div', 'dash-main');
  const resume = dashPanel(t('Kaldığın yerden devam et'), chapterIdx >= 0 ? t('Bölüm {n} · {level}', { n: chapterIdx + 1, level: chapterName }) : chapterName);
  resume.classList.add('dash-resume');
  const progress = dashEl('div', 'dash-progress-row');
  progress.append(dashBar(chapterDone, chapterLessons.length, t('Bölüm ilerlemesi')), dashEl('span', 'dash-caption dash-mono', `${chapterDone} / ${chapterLessons.length}`));
  const resumeActions = dashEl('div', 'dash-resume-actions');
  resumeActions.append(
    dashButton(t(hasIncomplete ? 'Devam et' : 'Son derse dön'), 'duo-btn duo-cyan', () => openLesson(resumeIndex)),
    dashEl('span', 'dash-pill is-reward', `+${resumeLesson.xp} XP`),
  );
  resume.append(dashEl('h2', 'dash-resume-title', resumeLesson.title), dashEl('p', 'dash-resume-text', resumeLesson.task), progress, resumeActions);

  const pos = list.indexOf(resumeLesson);
  const start = Math.max(0, Math.min(pos - 1, list.length - 4));
  const pathPanel = dashPanel(t('Öğrenme yolu'), chapterIdx >= 0 ? t('Bölüm {n} / {total}', { n: chapterIdx + 1, total: chapters.length }) : '');
  const rows = dashEl('ol', 'dash-path');
  list.slice(start, start + 4).forEach((lesson) => {
    const idx = LESSONS.indexOf(lesson);
    const isDone = completedIds.has(lesson.id);
    const isNext = idx === resumeIndex && !isDone;
    const chapterNo = chapters.findIndex((ch) => ch.id === lesson.chapter) + 1;
    const inChapter = LESSONS.filter((l) => l.chapter === lesson.chapter).indexOf(lesson) + 1;
    const row = dashButton('', `dash-path-row${isNext ? ' is-next' : ''}`, () => openLesson(idx));
    row.append(
      dashEl('span', 'dash-path-index dash-mono', `${String(chapterNo).padStart(2, '0')}.${inChapter}`),
      dashEl('span', 'dash-path-title', lesson.name),
      dashEl('span', `dash-pill ${isDone ? 'is-success' : isNext ? 'is-accent' : 'is-neutral'}`, t(isDone ? 'Tamamlandı' : isNext ? 'Sıradaki' : 'Açık')),
    );
    const item = dashEl('li');
    item.appendChild(row);
    rows.appendChild(item);
  });
  pathPanel.appendChild(rows);
  main.append(resume, pathPanel);

  // Right column: today's quests. The weekly league needs the network, so it is not shown here.
  const side = dashEl('div', 'dash-side');
  if (quests.length) {
    const panel = dashPanel(t('Günlük görevler'), `${questsDone} / ${quests.length}`);
    const items = dashEl('ul', 'dash-quests');
    quests.forEach((q) => {
      const item = dashEl('li', q.done ? 'is-done' : '');
      const mark = dashEl('span', 'dash-check');
      mark.setAttribute('role', 'img');
      mark.setAttribute('aria-label', t(q.done ? 'Tamamlandı' : 'Tamamlanmadı'));
      if (q.done) mark.innerHTML = Icons.svg('check', 10);
      item.append(mark, dashEl('span', 'dash-quest-title', t(q.title)), dashEl('span', 'dash-pill is-reward', `+${q.xp} XP`));
      items.appendChild(item);
    });
    panel.append(items, dashButton(t('Görevlere git'), 'duo-btn duo-ghost small-btn dash-panel-link', () => switchView('quests')));
    side.appendChild(panel);
  }

  const columns = dashEl('div', `dash-columns${side.childElementCount ? '' : ' no-side'}`);
  columns.append(main);
  if (side.childElementCount) columns.append(side);
  grid.append(stats, columns);
}

function renderStats() {
  const grid = document.getElementById('stats-grid');
  if (!grid) return;
  grid.innerHTML = '';
  const list = trackLessons();
  const doneCount = list.filter((lesson) => completedIds.has(lesson.id)).length;
  const unlocked = BADGES.filter((badge) => badge.check(completedIds)).length;
  const skill = PyQuestCore.getSkillLevel(doneCount, list.length);
  grid.append(
    createSummaryCard(t('Müfredat'), `${doneCount} / ${list.length}`, t('{n}% tamamlandı', { n: Math.round((doneCount / list.length) * 100) }), 'blue'),
    createSummaryCard(t('Toplam deneyim'), `${xp} XP`, t('Seviye {n}', { n: Math.floor(xp / 200) + 1 }), 'cyan'),
    createSummaryCard(t('Etkin süre'), formatStudyTime(totalStudySeconds), t('İşlem görünür ve etkileşimliyken'), 'violet', true),
    createSummaryCard(t('{lang} seviyesi', { lang: TRACKS[track].name }), t(skill.label), t('Tamamlanan derslere göre'), 'blue'),
    createSummaryCard(t('Günlük XP'), `${getDailyXP()} XP`, t('Hedef: {n} XP', { n: getDailyGoal() }), 'cyan'),
    createSummaryCard(t('Rozetler ve seri'), `${unlocked} / ${BADGES.length}`, t('{n} günlük seri', { n: getStreak() }), 'green'),
    createWeeklyActivityCard(),
    createChapterProgressCard(),
  );
}

function createSummaryCard(label, value, detail, color = '', isStudyTime = false) {
  const card = document.createElement('article');
  card.className = 'dash-card metric-card';
  const title = document.createElement('div');
  title.className = 'dash-label';
  title.textContent = label;
  const main = document.createElement('strong');
  main.className = `dash-value ${color}`;
  main.textContent = value;
  if (isStudyTime) main.dataset.studyTime = 'true';
  const sub = document.createElement('div');
  sub.className = 'dash-sub';
  sub.textContent = detail;
  card.append(title, main, sub);
  return card;
}

function renderSettings() {
  const root = document.getElementById('settings-scroll');
  if (!root) return;
  root.innerHTML = '';
  const left = make('div', 'set-col');
  const right = make('div', 'set-col');
  root.append(left, right);

  const look = settingsPanel(t('Görünüm'));
  look.append(
    make('span', 'set-caption', t('Tema')),
    themePicker(),
    settingRow(t('Çerçeve animasyonları'),
      PyQuestFrames.systemReduced() ? t('Windows animasyonları kapalı. Açarsan çerçeveler yine de oynar.') : t('Avatar çerçevelerinin hareketi.'),
      settingToggle(t('Çerçeve animasyonları'), PyQuestFrames.motionEnabled, () => PyQuestFrames.setMotion(!PyQuestFrames.motionEnabled()))),
    settingRow(t('Dil'), t('Değişince uygulama yeniden yüklenir.'),
      segmentedButtons(t('Dil'), [['tr', 'Türkçe'], ['en', 'English']], LANG, setLanguage)),
  );
  left.appendChild(look);

  const goalInput = document.createElement('input');
  goalInput.type = 'number';
  goalInput.min = '20';
  goalInput.max = '1000';
  goalInput.step = '10';
  goalInput.value = String(getDailyGoal());
  goalInput.setAttribute('aria-label', t('Günlük XP hedefi'));
  const goalStatus = document.createElement('span');
  goalStatus.className = 'settings-status';
  goalStatus.setAttribute('role', 'status');
  goalInput.addEventListener('change', () => {
    const value = Number(goalInput.value);
    if (!Number.isFinite(value) || value < 20 || value > 1000) {
      goalStatus.textContent = t('20–1000 arasında bir sayı gir.');
      return;
    }
    const goal = Math.round(value);
    localStorage.setItem('pyquest_daily_goal', String(goal));
    goalInput.value = String(goal);
    goalStatus.textContent = t('Kaydedildi');
    updateSidebar();
    renderDashboard();
    renderStats();
  });
  const sound = settingsPanel(t('Ses ve hedef'));
  sound.append(
    settingRow(t('Ses efektleri'), t('Uygulamadaki tüm sesleri açar veya kapatır.'),
      settingToggle(t('Ses efektleri'), () => !SoundFX.isMuted(), () => soundBtn.click())),
    ...soundRows(),
    settingRow(t('Günlük XP hedefi'), t('Hedef 20 ile 1000 XP arasında olabilir.'), goalInput, goalStatus),
  );
  left.appendChild(sound);

  const profileInput = document.createElement('input');
  profileInput.id = 'profile-name-input';
  profileInput.name = 'profile-name';
  profileInput.type = 'text';
  profileInput.autocomplete = 'nickname';
  profileInput.maxLength = 32;
  profileInput.value = getProfileName();
  profileInput.setAttribute('aria-label', t('Görünen ad'));
  const profileStatus = document.createElement('span');
  profileStatus.className = 'settings-status';
  profileStatus.setAttribute('role', 'status');
  profileInput.addEventListener('change', () => {
    saveProfileName(profileInput.value);
    profileInput.value = getProfileName();
    profileStatus.textContent = t('Kaydedildi');
  });
  const profile = settingsPanel(t('Yerel profil'));
  profile.appendChild(settingRow(t('Görünen ad'), t('Adın bu cihazda saklanır; hesap veya bulut eşitlemesi yok.'), profileInput, profileStatus));
  right.appendChild(profile);

  const data = settingsPanel(t('Veri ve yedekleme'));
  data.appendChild(backupRow());
  right.appendChild(data);

  const resetButton = actionButton(t('İlerlemeyi sıfırla'), 'duo-ghost danger-action', () => {
    if (!window.confirm(t('Ders ilerlemesi, XP, PyCoin, eşyalar, görevler, seri ve etkin süre kayıtları silinsin mi? Önce bu cihaza otomatik bir yedek alınır.'))) return;
    if (window.pyquestAPI?.backupNow?.('sifirlama') === false) { window.alert(t('Otomatik yedek alınamadı, hiçbir kayıt değiştirilmedi. Diskte boş yer olduğundan emin ol.')); return; }
    ['pyquest_done', 'pyquest_xp', 'pyquest_streak', 'pyquest_last_date', 'pyquest_daily_date', 'pyquest_daily_xp', 'pyquest_activity_v1', 'pyquest_activity_start_v1', 'pyquest_study_seconds_v1', 'pyquest_last_lesson_id', STUDY_KEY, REVIEW_KEY, EXAM_KEY,
      ...Object.values(PyQuestEconomy.KEYS), 'pyquest_quests_v1', 'pyquest_quest_streak_v1', 'pyquest_profile_showcase_v1',
      'pyquest_bosses_v1', 'pyquest_hub_queue_v1', 'pyquest_path_seen_v1', 'pyquest_learnstats_v1', 'pyquest_games_v1', 'pyquest_achievements_v1', 'pyquest_profile_recent_v1']
      .forEach((key) => localStorage.removeItem(key));
    updateCoinHUD();
    completedIds = new Set();
    xp = 0;
    activityHistory = {};
    activityTrackingStart = todayKey();
    totalStudySeconds = 0;
    localStorage.setItem('pyquest_activity_start_v1', activityTrackingStart);
    localStorage.setItem('pyquest_study_seconds_v1', '0');
    updateHUD();
    updateSidebar();
    updateReviewBadge();
    openLesson(0);
    switchView('settings');
  });
  const danger = settingsPanel(t('Tehlikeli bölge'), 'danger');
  danger.appendChild(settingRow(t('İlerlemeyi sıfırla'), t('Ders, XP, PyCoin, eşya ve seri kayıtlarını bu cihazdan siler.'), resetButton));
  right.appendChild(danger);

  const version = make('span', 'set-value', '…');
  window.pyquestAPI?.getVersion?.().then((value) => { version.textContent = String(value); }).catch(() => {});
  const pythonStatus = make('span', 'set-row-caption', t('Python aranıyor…'));
  if (window.pyquestAPI && window.pyquestAPI.getPythonStatus) {
    window.pyquestAPI.getPythonStatus().then((result) => {
      if (!pythonStatus.isConnected) return;
      pythonStatus.textContent = t('{version} PyQuest’in içinde hazır. Ayrıca kurulum gerekmez.', result);
      pythonStatus.classList.toggle('status-ok', result.available);
      pythonStatus.classList.toggle('status-warn', !result.available);
    }).catch(() => {
      pythonStatus.textContent = t('Python durumu denetlenemedi.');
    });
  } else {
    pythonStatus.textContent = t('Python durumu denetlenemedi.');
  }
  const about = settingsPanel(t('Hakkında'));
  about.append(
    settingRow('PyQuest', t('© 2026 Salyh Gurbanow. Tüm hakları saklıdır.')),
    settingRow(t('Sürüm'), '', version),
    ...(window.PyQuestUpdate ? [window.PyQuestUpdate.settingsRow()] : []),
    settingRow(t('Python'), pythonStatus),
    settingRow(t('Kod çalıştırma güvenliği'), t('Python gömülü yorumlayıcıda, ayrı bir sanal dosya sistemiyle çalışır; yine de tam bir güvenlik sandbox’ı sayılmaz. JavaScript kodu Windows hesabının izinleriyle çalışır. Yalnızca kendin yazdığın veya incelediğin kodu çalıştır.')),
    settingRow(t('AI mentor'), t('Bu uygulamada bir AI sağlayıcısı bağlı değil. Çalışmayan sahte bir sohbet yerine ders açıklamaları ve ipuçları kullanılabilir.')),
  );
  right.appendChild(about);
}

function openCommandPalette() {
  if (document.getElementById('command-overlay') || !document.getElementById('celebrate').classList.contains('hidden')) return;
  const overlay = document.createElement('div');
  const opener = document.activeElement;
  const trigger = document.getElementById('cmd-trigger');
  overlay.id = 'command-overlay';
  overlay.className = 'command-overlay';
  overlay.innerHTML = `<div class="command-dialog" role="dialog" aria-modal="true" aria-labelledby="command-title" tabindex="-1"><label id="command-title" for="command-search">${t('PyQuest içinde ara')}</label><input id="command-search" type="search" placeholder="${t('Ders veya ekran ara…')}" autocomplete="off" aria-controls="command-results"><div class="command-results" id="command-results" role="group" aria-label="${t('Arama sonuçları')}"></div><p class="command-hint">${t('↑ ↓ ile gez, Enter ile aç, Esc ile kapat')}</p></div>`;
  document.body.appendChild(overlay);
  trigger?.setAttribute('aria-expanded', 'true');
  const search = overlay.querySelector('#command-search');
  const results = overlay.querySelector('#command-results');
  const commands = [
    { label: t('Genel Bakış'), detail: t('Öğrenme çalışma alanı'), run: () => switchView('dashboard') },
    { label: t('Öğrenme Yolu'), detail: t('Ders haritası'), run: () => switchView('path') },
    { label: t('Kod Laboratuvarı'), detail: 'Python Playground', run: () => switchView('sandbox') },
    { label: t('Tekrar'), detail: t('Bugünün soruları'), run: () => switchView('review') },
    { label: t('Günlük Görevler'), detail: t('Bugünün görevleri ve ödüller'), run: () => switchView('quests') },
    { label: t('Mağaza'), detail: 'PyCoin', run: () => switchView('shop') },
    { label: t('Mini Oyunlar'), detail: t('Oynayarak pratik yap'), run: () => switchView('games') },
    { label: t('Patron Savaşları'), detail: t('Bölüm sonu görevleri'), run: () => switchView('bosses') },
    { label: t('Sıralama'), detail: t('Dünya sıralaması'), run: () => switchView('leaderboard') },
    { label: t('Profil'), detail: t('Avatar, çerçeve ve unvan'), run: () => switchView('profile') },
    { label: t('Başarımlar'), detail: t('Rozetler'), run: () => switchView('badges') },
    { label: t('Unvanlar'), detail: t('Unvan koleksiyonu'), run: () => switchView('titles') },
    { label: t('İstatistikler'), detail: t('Öğrenme ilerlemesi'), run: () => switchView('stats') },
    { label: t('Ayarlar'), detail: t('Hedef ve tercihler'), run: () => switchView('settings') },
    { label: t('Hakkında'), detail: t('Geliştirici ve iletişim'), run: () => switchView('about') },
    ...LESSONS.map((lesson, index) => ({
      label: lesson.title,
      detail: `${TRACKS[lesson.track].name} · ${t('Ders {n}', { n: lesson.number })}`,
      run: () => openLesson(index),
    })),
  ];
  const close = (restoreFocus = true) => {
    overlay.remove();
    document.removeEventListener('keydown', onKeyDown);
    trigger?.setAttribute('aria-expanded', 'false');
    if (restoreFocus && opener && opener.isConnected) opener.focus();
  };
  const onKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    const options = Array.from(results.querySelectorAll('.command-option'));
    const activeIndex = options.indexOf(document.activeElement);
    if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && options.length) {
      event.preventDefault();
      const nextIndex = event.key === 'ArrowDown'
        ? (activeIndex + 1 + options.length) % options.length
        : (activeIndex <= 0 ? options.length - 1 : activeIndex - 1);
      options[nextIndex].focus();
    } else if (event.key === 'Enter' && document.activeElement === search && options.length) {
      event.preventDefault();
      options[0].click();
    } else if ((event.key === 'Enter' || event.key === ' ') && activeIndex >= 0) {
      event.preventDefault();
      options[activeIndex].click();
    } else if (event.key === 'Tab') {
      const focusable = [search, ...options];
      const index = focusable.indexOf(document.activeElement);
      if (event.shiftKey && index <= 0) {
        event.preventDefault();
        focusable[focusable.length - 1].focus();
      } else if (!event.shiftKey && index === focusable.length - 1) {
        event.preventDefault();
        search.focus();
      }
    }
  };
  const drawResults = () => {
    const query = search.value.trim().toLocaleLowerCase(LOCALE);
    const matches = commands.filter((item) => `${item.label} ${item.detail}`.toLocaleLowerCase(LOCALE).includes(query));
    results.innerHTML = '';
    if (!matches.length) {
      const empty = document.createElement('p');
      empty.className = 'command-empty';
      empty.textContent = t('Eşleşme bulunamadı.');
      results.appendChild(empty);
      return;
    }
    matches.slice(0, 12).forEach((item) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'command-option';
      const label = document.createElement('span');
      label.textContent = item.label;
      const detail = document.createElement('small');
      detail.textContent = item.detail;
      button.append(label, detail);
      button.addEventListener('click', () => { close(); item.run(); });
      results.appendChild(button);
    });
  };
  overlay.addEventListener('click', (event) => { if (event.target === overlay) close(); });
  search.addEventListener('input', drawResults);
  document.addEventListener('keydown', onKeyDown);
  drawResults();
  search.focus();
}

document.getElementById('cmd-trigger')?.addEventListener('click', openCommandPalette);
document.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    if (snippetDialog.open) return;
    openCommandPalette();
  }
});

function setLanguage(next) {
  if (next === LANG || !canLeaveExam()) return;
  flushStudyTime();
  localStorage.setItem('pyquest_lang_v1', next);
  window.location.reload();
}
document.querySelector('#lang-toggle span:not(.btn-ico)').textContent = LANG === 'tr' ? 'English' : 'Türkçe';
document.getElementById('lang-toggle').addEventListener('click', () => setLanguage(LANG === 'tr' ? 'en' : 'tr'));

// Init
Icons.hydrate();
updateSoundBtn();
const themeRefund = PyQuestEconomy.removeThemeItems();
if (themeRefund > 0) Animator.showToast(t('Temalar kaldırıldı; satın aldığın temalar için {n} PyCoin iade edildi.', { n: themeRefund }), 'info', 'info');
if (window.pyquestAPI?.restoredFrom) Animator.showToast(t('Kayıtların okunamadı; {date} tarihli otomatik yedek geri yüklendi.', { date: new Date(window.pyquestAPI.restoredFrom).toLocaleString(LANG) }), 'info', 'info');
updateHUD();
saveProfileName(getProfileName());
openLesson(currentLessonIdx);
switchView('path', true);
updateReviewBadge();

window.PyQuestApp = {
  awardXp,
  xp: () => xp,
  level: () => Math.floor(xp / 200) + 1,
  switchView,
};
// Bir modülün hatası uygulamanın geri kalanını durdurmasın.
[window.PyQuestQuests, window.PyQuestProfile, window.PyQuestLeaderboard, window.PyQuestAchievements, window.PyQuestLearnStats, window.PyQuestLevelUp, window.PyQuestTitles].forEach((mod) => {
  try { mod?.init?.(); } catch (error) { console.error(error); }
});
