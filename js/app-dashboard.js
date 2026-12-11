// Panel, istatistikler, ayarlar (ilerleme sıfırlama dahil), komut paleti ve dil değiştirme.
import {
  setCompletedIds, setXp, setActivityHistory, setActivityTrackingStart, setTotalStudySeconds, trackLessons, completedIds,
  track, nextLessonIndex, TRACKS, getDailyGoal, getDailyXP, getStreak, xp, getProfileName, activityHistory,
  activityTrackingStart, formatStudyTime, totalStudySeconds, updateSidebar, soundBtn, updateCoinHUD, todayKey, updateHUD,
  flushStudyTime, daysBetween, readStoredJSON,
} from './app-core.js';
import { openLesson } from './app-lesson.js';
import { snippetDialog } from './app-sandbox.js';
import { switchView, createWeeklyActivityCard, createChapterProgressCard } from './app-nav.js';

export function saveProfileName(name) {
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

export function renderDashboard() {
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
    dashStat(t('Seri'), t('{n} gün', { n: streak }), t(daily > 0 ? 'Bugün korundu' : 'Sürdürmek için bugün XP kazan')),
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

  main.prepend(createTodayCard());
  const columns = dashEl('div', `dash-columns${side.childElementCount ? '' : ' no-side'}`);
  columns.append(main);
  if (side.childElementCount) columns.append(side);
  // Seri, geri dönmenin bir numaralı sebebi: grid'de ilk kart.
  grid.append(createStreakCard(streak, week), stats, columns);
  if (document.getElementById('view-dashboard')?.classList.contains('active')) showOnboarding();
}

// Büyük seri kartı: sayı + alev, son 7 gün şeridi, motivasyon ve bugün henüz çalışılmadıysa uyarı.
function createStreakCard(streak, week) {
  const last = localStorage.getItem('pyquest_last_date');
  const info = PyQuestCore.streakSummary(streak, Boolean(last) && daysBetween(last, todayKey()) === 0);
  const card = dashEl('section', `dash-panel dash-streak${info.atRisk ? ' is-risk' : ''}`);
  const count = dashEl('div', 'dash-streak-count');
  const flame = dashEl('span', 'dash-streak-flame');
  flame.setAttribute('aria-hidden', 'true');
  flame.innerHTML = Icons.svg('flame', 28);
  count.append(flame, dashEl('strong', 'dash-streak-value', t('{n} gün', { n: info.days })));
  const message = { start: t('Bugün başla, seriyi kur'), good: t('İyi başlangıç!'), keep: t('Seriyi kırma!') }[info.message];
  const copy = dashEl('div', 'dash-streak-copy');
  copy.append(dashEl('span', 'dash-overline', t('Seri')), count, dashEl('p', 'dash-streak-text', message));

  const dots = dashEl('ol', 'day-dots');
  dots.setAttribute('aria-label', t('Son 7 gün'));
  week.forEach((day) => {
    const done = day.xp > 0;
    const item = dashEl('li', `day-dot${done ? ' is-done' : ''}${day.today ? ' is-today' : ''}${day.tracked ? '' : ' is-off'}`);
    item.setAttribute('aria-label', `${day.label}: ${t(done ? 'Çalışıldı' : 'Çalışılmadı')}`);
    const mark = dashEl('span', 'day-dot-mark');
    if (done) mark.innerHTML = Icons.svg('check', 10);
    item.append(mark, dashEl('span', 'day-dot-label', day.label));
    dots.appendChild(item);
  });
  card.append(copy, dots);

  const nextIdx = nextLessonIndex();
  if (info.atRisk && nextIdx >= 0) {
    const warn = dashEl('div', 'dash-streak-warn');
    warn.append(dashEl('span', '', t('Bugün henüz çalışmadın')), dashButton(t('1 ders bitir'), 'duo-btn duo-cyan small-btn', () => openLesson(nextIdx)));
    card.appendChild(warn);
  }
  return card;
}

// Bugünün hedefi: gün içinde sabit kalan en çok 3 ders; ders bitince canlı güncellenir.
const TODAY_GOAL_KEY = 'pyquest_today_goal_v1';

function todayGoal() {
  const goal = PyQuestCore.todayTargets(readStoredJSON(TODAY_GOAL_KEY, {}), {
    today: todayKey(), track, ids: trackLessons().map((lesson) => lesson.id), done: completedIds, startId: LESSONS[nextLessonIndex()]?.id,
  });
  localStorage.setItem(TODAY_GOAL_KEY, JSON.stringify(goal));
  return goal;
}

function createTodayCard() {
  const list = trackLessons();
  if (list.length && list.every((lesson) => completedIds.has(lesson.id))) {
    const card = dashPanel(t('Tebrikler, {track} yolunu bitirdin!', { track: TRACKS[track].name }), '');
    card.classList.add('dash-today', 'is-complete');
    card.appendChild(dashButton(t('Tekrarlara git'), 'duo-btn duo-cyan small-btn dash-panel-link', () => switchView('review')));
    return card;
  }
  const lessons = todayGoal().ids.map((id) => LESSONS.find((lesson) => lesson.id === id)).filter(Boolean);
  const doneCount = lessons.filter((lesson) => completedIds.has(lesson.id)).length;
  if (doneCount === lessons.length) {
    const card = dashPanel(t('Bugünün hedefi tamam!'), `${doneCount} / ${lessons.length}`);
    card.classList.add('dash-today', 'is-complete');
    card.appendChild(dashEl('p', 'dash-today-text', t('Yarın devam et — serin korunuyor.')));
    return card;
  }
  const card = dashPanel(t('Bugünün hedefi — {n} ders', { n: lessons.length }), `${doneCount} / ${lessons.length}`);
  card.classList.add('dash-today');
  const rows = dashEl('ol', 'dash-today-list');
  const current = lessons.find((lesson) => !completedIds.has(lesson.id));
  lessons.forEach((lesson) => {
    const isDone = completedIds.has(lesson.id);
    const idx = LESSONS.indexOf(lesson);
    const row = dashButton('', `dash-today-row${isDone ? ' is-done' : ''}${lesson === current ? ' is-next' : ''}`, () => openLesson(idx));
    row.setAttribute('aria-label', `${lesson.name || lesson.title}: ${t(isDone ? 'Tamamlandı' : 'Tamamlanmadı')}`);
    const mark = dashEl('span', 'dash-check');
    mark.setAttribute('role', 'img');
    mark.setAttribute('aria-label', t(isDone ? 'Tamamlandı' : 'Tamamlanmadı'));
    if (isDone) mark.innerHTML = Icons.svg('check', 10);
    row.append(mark, dashEl('span', 'dash-path-title', lesson.name || lesson.title));
    if (lesson === current) row.appendChild(dashEl('span', 'dash-pill is-accent', t('Şimdi')));
    const item = dashEl('li');
    item.appendChild(row);
    rows.appendChild(item);
  });
  card.append(dashBar(doneCount, lessons.length, t('Bugünün hedefi')), rows);
  return card;
}

// Hedef açılışta kurulur: Genel Bakış'a uğramadan bitirilen dersler de bugüne sayılır.
todayGoal();

window.addEventListener('pyquest:lesson-complete', () => {
  const goal = readStoredJSON(TODAY_GOAL_KEY, {});
  if (goal.date === todayKey() && !goal.celebrated && Array.isArray(goal.ids) && goal.ids.length && goal.ids.every((id) => completedIds.has(id))) {
    localStorage.setItem(TODAY_GOAL_KEY, JSON.stringify({ ...goal, celebrated: true }));
    Animator.launchConfetti(); // kendi içinde prefers-reduced-motion'a uyar
    Animator.showToast(t('Bugünün hedefi tamam!'), 'gold', 'trophy');
  }
  document.querySelector('#dashboard-grid .dash-today')?.replaceWith(createTodayCard());
});

// İlk açılış turu: Genel Bakış ilk kez açıldığında 3 adım; Atla yalnız işaretler, Hemen başla ders 1'i açar.
const ONBOARDING_KEY = 'pyquest_onboarding_v1';
let onboardingOpen = false;

async function showOnboarding() {
  if (onboardingOpen || !window.PyQuestUI) return;
  if (!PyQuestCore.shouldShowOnboarding(localStorage.getItem(ONBOARDING_KEY), completedIds.size > 0)) {
    localStorage.setItem(ONBOARDING_KEY, 'done');
    return;
  }
  onboardingOpen = true;
  const steps = [
    { icon: 'rocket', title: t('PyQuest’e hoş geldin'), text: t('Python’u yazarak öğren. Her ders: kısa anlatım → animasyon → alıştırma → kod.') },
    { icon: 'terminal', title: t('Kodunu burada çalıştır'), text: t('Korkma, bozamazsın: her şey bu cihazda.'), hint: t('Çalıştırmak için Ctrl+Enter') },
    { icon: 'flame', title: t('Her gün bir ders'), text: t('Her gün bir ders bitir, serini büyüt. İlk hedefin: 1 ders.') },
  ];
  let step = 0;
  try {
    for (;;) {
      const s = steps[step];
      const body = dashEl('div', 'onb-step');
      const icon = dashEl('span', 'onb-icon');
      icon.setAttribute('aria-hidden', 'true');
      icon.innerHTML = Icons.svg(s.icon, 32);
      body.append(icon, dashEl('p', 'onb-text', s.text));
      if (s.hint) body.appendChild(dashEl('p', 'onb-hint dash-mono', s.hint));
      body.appendChild(dashEl('span', 'dash-caption onb-count', t('Adım {n} / {total}', { n: step + 1, total: steps.length })));
      const last = step === steps.length - 1;
      const actions = [{ label: t('Atla'), kind: 'ghost', value: 'skip' }];
      if (step > 0) actions.push({ label: t('Geri'), kind: 'ghost', value: 'back' });
      actions.push({ label: t(last ? 'Hemen başla' : 'İleri'), kind: 'primary', value: 'next' });
      const next = PyQuestCore.onboardingStep(step, await PyQuestUI.modal({ title: s.title, body, actions, className: 'pq-onboarding', dismissible: false }), steps.length);
      if (next.done) {
        localStorage.setItem(ONBOARDING_KEY, 'done');
        if (next.start) openLesson(Math.max(0, LESSONS.indexOf(trackLessons()[0])));
        return;
      }
      step = next.step;
    }
  } finally {
    onboardingOpen = false;
  }
}

export function renderStats() {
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

export function renderSettings() {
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

  const world = settingsPanel(t('Dünya sıralaması'));
  if (window.PyQuestHub?.active()) {
    const leave = actionButton(t('Katılımdan ayrıl ve verimi sil'), 'duo-ghost danger-action', () => {});
    leave.id = 'leave-leaderboard';
    PyQuestHold.holdToConfirm(leave, {
      onConfirm: async () => {
        const result = await window.PyQuestLeaderboard.leave();
        if (result) renderSettings();
        else if (result === false) window.alert(t('Sunucuya ulaşılamadı; verilerin silinmedi. İnternete bağlanıp tekrar dene.'));
      },
    });
    world.appendChild(settingRow(t('Katılımdan ayrıl ve verimi sil'), t('Bu geri alınamaz: sunucudaki kaydın, lig geçmişin ve arkadaş bağlantıların kalıcı olarak silinir. Bu cihazdaki ilerlemen kalır.'), leave));
  } else {
    world.appendChild(settingRow(t('Katılmadın'), t('Sıralama sunucusuna hiçbir veri gönderilmiyor.')));
  }
  right.appendChild(world);

  const resetButton = actionButton(t('İlerlemeyi sıfırla'), 'duo-ghost danger-action', () => {});
  resetButton.id = 'reset-progress';
  PyQuestHold.holdToConfirm(resetButton, { onConfirm: () => {
    if (window.pyquestAPI?.backupNow?.('sifirlama') === false) { window.alert(t('Otomatik yedek alınamadı, hiçbir kayıt değiştirilmedi. Diskte boş yer olduğundan emin ol.')); return; }
    ['pyquest_done', 'pyquest_xp', 'pyquest_streak', 'pyquest_last_date', 'pyquest_daily_date', 'pyquest_daily_xp', 'pyquest_activity_v1', 'pyquest_activity_start_v1', 'pyquest_study_seconds_v1', 'pyquest_last_lesson_id', STUDY_KEY, REVIEW_KEY, EXAM_KEY,
      ...Object.values(PyQuestEconomy.KEYS), 'pyquest_quests_v1', 'pyquest_quest_streak_v1', 'pyquest_profile_showcase_v1',
      'pyquest_bosses_v1', 'pyquest_hub_queue_v1', 'pyquest_path_seen_v1', 'pyquest_learnstats_v1', 'pyquest_games_v1', 'pyquest_achievements_v1', 'pyquest_profile_recent_v1', TODAY_GOAL_KEY]
      .forEach((key) => localStorage.removeItem(key));
    updateCoinHUD();
    setCompletedIds(new Set());
    setXp(0);
    setActivityHistory({});
    setActivityTrackingStart(todayKey());
    setTotalStudySeconds(0);
    localStorage.setItem('pyquest_activity_start_v1', activityTrackingStart);
    localStorage.setItem('pyquest_study_seconds_v1', '0');
    updateHUD();
    updateSidebar();
    updateReviewBadge();
    openLesson(0);
    switchView('settings');
  } });
  const danger = settingsPanel(t('Tehlikeli bölge'), 'danger');
  danger.appendChild(settingRow(t('İlerlemeyi sıfırla'), t('Ders, XP, PyCoin, eşya ve seri kayıtlarını bu cihazdan siler; önce otomatik yedek alınır.'), resetButton));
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
    { label: t('Öğrenme yolu'), detail: t('Ders haritası'), run: () => switchView('path') },
    { label: t('Kod Laboratuvarı'), detail: 'Python Playground', run: () => switchView('sandbox') },
    { label: t('Tekrar'), detail: t('Bugünün soruları'), run: () => switchView('review') },
    { label: t('Günlük görevler'), detail: t('Bugünün görevleri ve ödüller'), run: () => switchView('quests') },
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
  if (next === LANG || !canLeaveExam(() => setLanguage(next))) return;
  flushStudyTime();
  localStorage.setItem('pyquest_lang_v1', next);
  window.location.reload();
}
document.querySelector('#lang-toggle span:not(.btn-ico)').textContent = LANG === 'tr' ? 'English' : 'Türkçe';
document.getElementById('lang-toggle').addEventListener('click', () => setLanguage(LANG === 'tr' ? 'en' : 'tr'));
