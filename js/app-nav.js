// Gezinme: switchView, kenar çubuğu, öğrenme yolu, rozetler ve haftalık/bölüm kartları.
import {
  hooks, updateSidebar, completedIds, readStoredJSON, track, nextLessonIndex, setTrack, updateHUD, activityHistory,
  activityTrackingStart, TRACKS,
} from './app-core.js';
import { openLesson } from './app-lesson.js';

// Navigation
const navBtns = document.querySelectorAll('.nav-btn');
const views = document.querySelectorAll('.view');

export function switchView(viewName, silent = false) {
  if (viewName !== 'exam' && !canLeaveExam(() => switchView(viewName, silent))) return;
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
  if (viewName === 'dashboard') hooks.renderDashboard();
  if (viewName === 'stats') {
    hooks.renderStats();
    window.PyQuestLearnStats?.renderInto(document.getElementById('stats-grid'));
  }
  if (viewName === 'settings') hooks.renderSettings();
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

export function createWeeklyActivityCard() {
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

export function createChapterProgressCard() {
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
