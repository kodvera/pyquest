const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const Q = require('../quests');
const { REQUIRED } = require('../practice');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const files = [...read('index.html').matchAll(/<script src="([^"]+)"><\/script>/g)]
  .map((match) => match[1])
  .filter((file) => /^(i18n.*|lessons.*|guides.*)\.js$/.test(file));
const { LESSONS } = vm.runInNewContext(`${files.map(read).join('\n;')}
;localizeCurriculum('tr', LESSONS, CHAPTERS, BADGES);
({ LESSONS })`);

const DAY = '2026-11-30';
const fresh = (date = DAY, seconds = 0) => Q.freshState(date, seconds);
const finishAll = (state) => Q.questsFor(state.date).forEach((q) => { state.progress[q.id] = q.target; });

test('every day has 4 fixed quests plus one deterministic bonus', () => {
  const quests = Q.questsFor(DAY);
  assert.deepEqual(quests.slice(0, 4).map((q) => q.id), ['solve', 'loop', 'study', 'review']);
  assert.ok(quests[4].bonus && quests[4].id.startsWith('bonus-'));
  assert.equal(Q.bonusFor(DAY).id, Q.bonusFor(DAY).id);
  const week = new Set(Array.from({ length: 7 }, (_, i) => Q.bonusFor(`2026-12-0${i + 1}`).id));
  assert.ok(week.size > 1, 'bonus rotates');
});

test('a new day or corrupt data starts from scratch without crashing', () => {
  const s = fresh('2026-11-29', 100);
  s.progress.solve = 3;
  s.claimed.push('solve');
  const next = Q.normalizeState(JSON.parse(JSON.stringify(s)), DAY, 500);
  assert.deepEqual(next, fresh(DAY, 500));
  for (const bad of [null, 'x', 42, [], { date: DAY }, { date: DAY, progress: { a: 'x' }, claimed: [], studyBase: 0 }]) {
    assert.deepEqual(Q.normalizeState(bad, DAY, 7), fresh(DAY, 7));
  }
  const same = Q.normalizeState(JSON.parse(JSON.stringify(s)), '2026-11-29', 0);
  assert.equal(same.progress.solve, 3);
});

test('questions, loop lessons, reviews and bonus events update progress', () => {
  const lessons = { 7: LESSONS.find((l) => l.id === 7), 1: LESSONS.find((l) => l.id === 1) };
  const ctx = { lesson: (id) => lessons[id] || null, completed: (id) => id === 1, loopsDone: false, required: REQUIRED };
  const s = fresh();
  Q.applyEvent(s, 'exercise', { correct: true, lessonId: 2, track: 'python', mode: 'practice' }, ctx);
  Q.applyEvent(s, 'exercise', { correct: true, lessonId: 101, track: 'js', mode: 'practice' }, ctx);
  Q.applyEvent(s, 'exercise', { correct: false, lessonId: 2, track: 'python', mode: 'practice' }, ctx);
  Q.applyEvent(s, 'exercise', { correct: true, lessonId: 1, track: 'python', mode: 'review' }, ctx); // review olayıyla sayılır
  assert.equal(s.progress.solve, 1);
  assert.equal(s.progress.review, undefined);
  assert.deepEqual(Q.applyEvent(s, 'review', { lessonId: 1, correct: true }, ctx), ['review']);
  assert.equal(s.progress.solve, 2);
  Q.applyEvent(s, 'exercise', { correct: true, lessonId: 2, track: 'python', mode: 'exam' }, ctx);
  assert.ok(Q.isDone(s, 'solve'));
  Q.applyEvent(s, 'exercise', { correct: true, lessonId: 2, track: 'python', mode: 'exam' }, ctx);
  assert.equal(s.progress.solve, 3, 'progress is capped at the target');

  assert.deepEqual(Q.applyEvent(s, 'lesson-complete', { lesson: lessons[1] }, ctx).includes('loop'), false);
  assert.deepEqual(Q.applyEvent(s, 'lesson-complete', { lesson: lessons[7] }, ctx).includes('loop'), true);
});

test('loop quest falls back to a correct loop review once every loop lesson is done', () => {
  const lesson7 = LESSONS.find((l) => l.id === 7);
  const ctx = { lesson: () => lesson7, completed: () => true, loopsDone: false, required: REQUIRED };
  const s = fresh();
  Q.applyEvent(s, 'review', { lessonId: 7, correct: true }, ctx);
  assert.equal(Q.isDone(s, 'loop'), false);
  Q.applyEvent(s, 'review', { lessonId: 7, correct: false }, { ...ctx, loopsDone: true });
  assert.equal(Q.isDone(s, 'loop'), false);
  Q.applyEvent(s, 'review', { lessonId: 7, correct: true }, { ...ctx, loopsDone: true });
  assert.equal(Q.isDone(s, 'loop'), true);
});

// Havuzdaki her bonus için onu getiren bir gün bulur.
function bonusDays() {
  const byBonus = {};
  const want = Q.bonusPool().length;
  for (let d = 0; d < 400 && Object.keys(byBonus).length < want; d += 1) {
    const date = new Date(2026, 0, 1 + d);
    byBonus[Q.bonusFor(Q.dateKey(date)).id] ||= Q.dateKey(date);
  }
  return byBonus;
}

test('bonus quests count sandbox runs, XP (not reward XP), lessons and answers', () => {
  const byBonus = bonusDays();
  assert.equal(Object.keys(byBonus).length, 6, 'without games/bosses modules the pool has 6 measurable quests');
  assert.ok(!('bonus-game' in byBonus) && !('bonus-boss' in byBonus));
  let s = fresh(byBonus['bonus-sandbox']);
  Q.applyEvent(s, 'code-run', { ok: true, where: 'lesson' });
  Q.applyEvent(s, 'code-run', { ok: false, where: 'sandbox' });
  Q.applyEvent(s, 'code-run', { ok: true, where: 'sandbox' });
  assert.equal(s.progress['bonus-sandbox'], 1);
  s = fresh(byBonus['bonus-xp']);
  Q.applyEvent(s, 'xp', { amount: 40 }, { ignoreXp: true });
  Q.applyEvent(s, 'xp', { amount: 30 }, {});
  assert.equal(s.progress['bonus-xp'], 30);
  s = fresh(byBonus['bonus-lesson']);
  assert.deepEqual(Q.applyEvent(s, 'lesson-complete', { lesson: LESSONS[0] }, { required: REQUIRED }), ['bonus-lesson']);
  s = fresh(byBonus['bonus-answers']);
  Q.applyEvent(s, 'review', { lessonId: 1, correct: true }, {});
  assert.equal(s.progress['bonus-answers'], 1);
  s = fresh(byBonus['bonus-lesson-runs']);
  Q.applyEvent(s, 'code-run', { ok: true, where: 'sandbox' });
  Q.applyEvent(s, 'code-run', { ok: false, where: 'lesson' });
  Q.applyEvent(s, 'code-run', { ok: true, where: 'lesson' });
  assert.equal(s.progress['bonus-lesson-runs'], 1);
  s = fresh(byBonus['bonus-review']);
  Q.applyEvent(s, 'review', { lessonId: 1, correct: false }, {});
  Q.applyEvent(s, 'exercise', { correct: true, lessonId: 1, track: 'python', mode: 'review' }, {}); // çift sayılmaz
  assert.equal(s.progress['bonus-review'], 1);
});

test('mini game and boss quests join the pool only when their modules are loaded', () => {
  globalThis.PyQuestGames = {};
  globalThis.PyQuestBosses = {};
  try {
    const byBonus = bonusDays();
    assert.equal(Object.keys(byBonus).length, 8);
    let s = fresh(byBonus['bonus-game']);
    assert.deepEqual(Q.applyEvent(s, 'game-finished', { game: 'x', score: 3, max: 5, perfect: false }), ['bonus-game']);
    s = fresh(byBonus['bonus-boss']);
    assert.deepEqual(Q.applyEvent(s, 'boss-defeated', { bossId: 'b1', firstTime: false }), ['bonus-boss']);
  } finally {
    delete globalThis.PyQuestGames;
    delete globalThis.PyQuestBosses;
  }
});

test('turning the clock back keeps the later day: no fresh quests, no second reward', () => {
  const s = fresh('2026-12-02');
  s.progress.solve = 3;
  assert.ok(Q.claim(s, 'solve'));
  const back = Q.normalizeState(JSON.parse(JSON.stringify(s)), '2026-12-01', 0);
  assert.equal(back.date, '2026-12-02');
  assert.equal(Q.claim(back, 'solve'), null, 'already claimed reward stays claimed');
  // Gerçek zaman ileri gidince yeni gün normal başlar.
  assert.deepEqual(Q.normalizeState(JSON.parse(JSON.stringify(s)), '2026-12-03', 9), fresh('2026-12-03', 9));
  // Bozuk tarih "gelecek" sayılmaz.
  assert.deepEqual(Q.normalizeState({ ...s, date: 'zzzz' }, DAY, 0), fresh(DAY, 0));
});

test('stats: old streak records stay valid and new fields grow', () => {
  const old = Q.normalizeStreak({ count: 4, lastDate: '2026-11-29' }); // v3 biçimi
  assert.deepEqual(old, { count: 4, lastDate: '2026-11-29', best: 4, fullDays: 4, completed: 20, chests: 0 });
  assert.deepEqual(Q.streakStats(old, '2026-11-30'), { completedTotal: 20, fullDays: 4, bestStreak: 4, currentStreak: 4, chestsOpened: 0 });
  const kept = Q.normalizeStreak({ count: 1, lastDate: DAY, best: 9, fullDays: 12, completed: 70, chests: 5 });
  assert.equal(kept.best, 9);
  assert.equal(kept.completed, 70);
  const bad = Q.normalizeStreak({ count: 2, lastDate: DAY, best: -1, fullDays: 'x', completed: 1.5, chests: null });
  assert.deepEqual(bad, { count: 2, lastDate: DAY, best: 2, fullDays: 2, completed: 10, chests: 0 });
  const { streak } = Q.recordFullDay(old, '2026-11-30');
  assert.equal(streak.count, 5);
  assert.equal(streak.best, 5);
  assert.equal(streak.fullDays, 5);
  assert.equal(Q.recordFullDay({ ...streak, best: 20 }, '2026-12-01').streak.best, 20, 'best never shrinks');
});

test('study time counts the difference and never goes negative', () => {
  const s = fresh(DAY, 1000);
  assert.deepEqual(Q.applyStudy(s, 1300), []);
  assert.equal(s.progress.study, 300);
  Q.applyStudy(s, 0); // yedek geri yükleme / sıfırlama
  assert.equal(s.progress.study, 300);
  assert.equal(s.studyBase, -300);
  Q.applyStudy(s, 100);
  assert.equal(s.progress.study, 400);
  assert.deepEqual(Q.applyStudy(s, 400), ['study']);
  assert.equal(s.progress.study, 600);
  Q.applyStudy(s, 5);
  assert.equal(s.progress.study, 600);
});

test('a reward can be claimed only once and only when the quest is done', () => {
  const s = fresh();
  assert.equal(Q.claim(s, 'solve'), null);
  s.progress.solve = 3;
  assert.deepEqual(Q.claim(s, 'solve'), { xp: 20, coins: 15 });
  assert.equal(Q.claim(s, 'solve'), null);
  assert.equal(Q.claim(s, 'nope'), null);
  assert.equal(Q.unclaimedCount(s), 0);
  assert.equal(Q.claimChest(s), null);
  finishAll(s);
  assert.equal(Q.unclaimedCount(s), 5); // 4 görev + sandık
  assert.deepEqual(Q.claimChest(s), { coins: Q.CHEST_COINS });
  assert.equal(Q.claimChest(s), null);
});

test('quest streak grows on consecutive full days and resets after a gap', () => {
  let streak = Q.normalizeStreak('bozuk');
  assert.deepEqual(streak, { count: 0, lastDate: null, best: 0, fullDays: 0, completed: 0, chests: 0 });
  const days = ['2026-11-28', '2026-11-29', '2026-11-30'];
  let milestone = null;
  for (const day of days) ({ streak, milestone } = Q.recordFullDay(streak, day));
  assert.equal(streak.count, 3);
  assert.equal(milestone.days, 3);
  assert.equal(Q.recordFullDay(streak, '2026-11-30').milestone, null, 'same day is not counted twice');
  assert.equal(Q.currentStreak(streak, '2026-12-01'), 3);
  assert.equal(Q.currentStreak(streak, '2026-12-02'), 0);
  ({ streak } = Q.recordFullDay(streak, '2026-12-02'));
  assert.equal(streak.count, 1);
  assert.deepEqual(Q.MILESTONES.map((m) => m.days), [3, 7, 14, 30]);
  assert.equal(Q.nextMilestone(3).days, 7);
});

test('isLoopLesson finds real loop lessons and skips non-loop and JS lessons', () => {
  const byId = (id) => LESSONS.find((l) => l.id === id);
  for (const id of [7, 8, 20, 21]) assert.ok(Q.isLoopLesson(byId(id), REQUIRED), `lesson ${id}`);
  for (const id of [1, 2, 3]) assert.equal(Q.isLoopLesson(byId(id), REQUIRED), false, `lesson ${id}`);
  assert.ok(LESSONS.filter((l) => l.track === 'js').every((l) => !Q.isLoopLesson(l, REQUIRED)));
  assert.equal(Q.isLoopLesson({ id: 999, solution: 'print("wait for it")' }), false);
  assert.equal(Q.isLoopLesson(null), false);
});

test('countdown formats time until local midnight', () => {
  assert.equal(Q.formatCountdown((5 * 3600 + 12 * 60 + 33) * 1000), '05:12:33');
  assert.equal(Q.formatCountdown(-5), '00:00:00');
  assert.equal(Q.msToMidnight(new Date(2026, 10, 30, 23, 59, 0)), 60000);
});

test('league items are never handed out as quest streak rewards', () => {
  globalThis.PyQuestCatalog = { ITEMS: [
    { id: 'title-league', slot: 'title', source: 'league', rarity: 'common' },
    { id: 'badge-quest', slot: 'badge', source: 'quest', rarity: 'common' },
    { id: 'avatar-quest', slot: 'avatar', source: 'quest', rarity: 'rare' },
  ] };
  try {
    assert.deepEqual(Q.questItems().map((i) => i.id), ['avatar-quest']);
  } finally { delete globalThis.PyQuestCatalog; }
});

test('a finished quest card gets the completion animation class exactly once', () => {
  const node = () => ({
    className: '', children: [], style: {}, dataset: {}, offsetParent: {},
    append(...kids) { this.children.push(...kids); }, appendChild(kid) { this.children.push(kid); },
    prepend(kid) { this.children.unshift(kid); }, setAttribute() {}, addEventListener() {},
    set innerHTML(_) { this.children = []; },
  });
  const host = node();
  const store = new Map();
  const listeners = {};
  const sandbox = {
    localStorage: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)) },
    document: { createElement: node, getElementById: (id) => (id === 'quests-root' ? host : null), querySelectorAll: () => [] },
    addEventListener: (name, fn) => { listeners[name] = fn; }, setInterval: () => 0,
  };
  vm.runInNewContext(read('quests.js'), sandbox);
  const api = sandbox.PyQuestQuests;
  api.init();
  const finishReview = () => listeners['pyquest:review']({ detail: { lessonId: 1, correct: true } });
  const cards = (cls) => host.children[1].children.filter((card) => card.className.includes(cls)).length;
  host.offsetParent = null; // ekran kapalıyken biten görev, ilk açılışta bir kez oynar
  finishReview();
  api.render();
  assert.deepEqual([cards('is-done'), cards('just-done')], [1, 1]);
  api.render();
  assert.deepEqual([cards('is-done'), cards('just-done')], [1, 0]);
  assert.match(read('quests.css'), /\.quest-card\.just-done [^{]*\{ animation: quest-pop/);
});
