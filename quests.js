// Günlük Görevler: her gün yenilenen 4 sabit görev + 1 bonus, ödül alma, günlük sandık ve görev serisi.
// Saf mantık (tarih, ilerleme, isLoopLesson, seri, ödül hakkı) node'da require edilebilir; arayüz yalnızca tarayıcıda çalışır.
// Veri yalnızca localStorage'da: pyquest_quests_v1 ve pyquest_quest_streak_v1.
if (typeof EN === 'object') Object.assign(EN, {
  'Günlük Görevler': 'Daily Quests',
  'Bugünün görevleri': 'Today’s quests',
  '3 Python sorusu çöz': 'Solve 3 Python questions',
  '1 döngü görevi tamamla': 'Complete 1 loop lesson',
  'Döngü içeren bir tekrar sorusunu doğru cevapla': 'Correctly answer a review question about loops',
  '10 dakika kod yaz': 'Code for 10 minutes',
  'Bir önceki dersini tekrar et': 'Review one of your earlier lessons',
  'Kod Laboratuvarı’nda 3 kod çalıştır': 'Run 3 programs in the Code Lab',
  '50 XP kazan': 'Earn 50 XP',
  'Yeni bir ders tamamla': 'Complete a new lesson',
  '5 soruyu doğru cevapla': 'Answer 5 questions correctly',
  'Doğru cevapladığın alıştırma ve tekrar soruları sayılır.': 'Correct exercise and review answers count.',
  'Döngü (for / while) konulu bir dersi bitir.': 'Finish a lesson about loops (for / while).',
  'Tekrar ekranında ya da ders alıştırmasında, döngü dersinden bir soruyu doğru cevapla.': 'In Review or a lesson exercise, correctly answer a question from a loop lesson.',
  'Uygulamada etkin olarak çalıştığın süre sayılır.': 'Your active study time in the app counts.',
  'Tekrar ekranında bir soru cevapla ya da bitirdiğin bir derste alıştırma çöz.': 'Answer a question in Review or solve an exercise in a finished lesson.',
  'Kod Laboratuvarı’nda hatasız çalışan kodlar sayılır.': 'Programs that run without errors in the Code Lab count.',
  'Ders, tekrar ve alıştırmalardan kazandığın XP sayılır.': 'XP from lessons, reviews and exercises counts.',
  'Henüz bitirmediğin bir dersi tamamla.': 'Finish a lesson you have not completed yet.',
  'Python ya da JavaScript, her doğru cevap sayılır.': 'Python or JavaScript, every correct answer counts.',
  'Bonus': 'Bonus',
  'Ödülü al': 'Claim reward',
  'Alındı': 'Claimed',
  'Devam ediyor': 'In progress',
  'Tamamlandı': 'Completed',
  'Görev tamamlandı! Ödülünü al': 'Quest complete! Claim your reward',
  'Ödül alındı: +{xp} XP, +{coins} PyCoin': 'Reward claimed: +{xp} XP, +{coins} PyCoin',
  'Yeni görevler {time} sonra': 'New quests in {time}',
  'Görev serisi': 'Quest streak',
  'Görev serisi (tüm görevler)': 'Quest streak (all quests)',
  '{n} gün': '{n} days',
  'Günlük sandık': 'Daily chest',
  'Tüm görevleri bitir, sandığı aç: +{coins} PyCoin': 'Finish every quest to open the chest: +{coins} PyCoin',
  'Sandığı aç': 'Open chest',
  'Sandık açıldı: +{coins} PyCoin': 'Chest opened: +{coins} PyCoin',
  'Bugünün sandığı açıldı. Yarın yine gel!': 'Today’s chest is open. Come back tomorrow!',
  '{done} / {total} görev': '{done} / {total} quests',
  'Görevlere git': 'Go to quests',
  'Sıradaki seri ödülü: {n}. gün': 'Next streak reward: day {n}',
  '{n} günlük görev serisi! +{coins} PyCoin': '{n}-day quest streak! +{coins} PyCoin',
  'Seri ödülü: {name}': 'Streak reward: {name}',
  '{m} / {t} dk': '{m} / {t} min',
  'Bir mini oyun bitir': 'Finish a mini game',
  'Mini Oyunlar ekranındaki herhangi bir oyunu sonuna kadar oyna.': 'Play any game in Mini Games to the end.',
  'Bir patronu yen': 'Defeat a boss',
  'Patron Savaşları ekranında bir patronu yen (tekrar yenmek de sayılır).': 'Defeat a boss in Boss Battles (beating one again counts too).',
  'Derste 3 kodu hatasız çalıştır': 'Run 3 lesson programs without errors',
  'Ders ekranındaki editörde hatasız çalışan kodlar sayılır.': 'Programs that run without errors in the lesson editor count.',
  'Tekrar ekranında 3 soru cevapla': 'Answer 3 questions in Review',
  'Doğru ya da yanlış, Tekrar ekranında cevapladığın her soru sayılır.': 'Right or wrong, every question you answer in Review counts.',
  'Harika!': 'Awesome!',
  'Bugünün tüm görevlerini bitirdin. Yarın yeni görevler seni bekliyor.': 'You finished every quest today. New quests are waiting for you tomorrow.',
  'Görev serisi: {n} gün': 'Quest streak: {n} days',
});

(function attachQuests(root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PyQuestQuests = api;
})(globalThis, (root) => {
  const KEYS = { quests: 'pyquest_quests_v1', streak: 'pyquest_quest_streak_v1', study: 'pyquest_study_seconds_v1' };
  const CHEST_COINS = 100;
  // Seri eşikleri: PyCoin her zaman, eşya katalogdaki source:'quest' eşyalarından (nadirliğe göre) sıradaki.
  const MILESTONES = [
    { days: 3, coins: 150, item: 0 },
    { days: 7, coins: 300, item: 1 },
    { days: 14, coins: 600, item: 2 },
    { days: 30, coins: 1200, item: 3 },
  ];
  const FIXED = [
    { id: 'solve', title: '3 Python sorusu çöz', desc: 'Doğru cevapladığın alıştırma ve tekrar soruları sayılır.', icon: 'puzzle', target: 3, xp: 20, coins: 15 },
    { id: 'loop', title: '1 döngü görevi tamamla', desc: 'Döngü (for / while) konulu bir dersi bitir.', icon: 'repeat', target: 1, xp: 25, coins: 20 },
    { id: 'study', title: '10 dakika kod yaz', desc: 'Uygulamada etkin olarak çalıştığın süre sayılır.', icon: 'clock', target: 600, xp: 20, coins: 15 },
    { id: 'review', title: 'Bir önceki dersini tekrar et', desc: 'Tekrar ekranında bir soru cevapla ya da bitirdiğin bir derste alıştırma çöz.', icon: 'replay', target: 1, xp: 15, coins: 10 },
  ];
  const BONUS = [
    { id: 'bonus-sandbox', title: 'Kod Laboratuvarı’nda 3 kod çalıştır', desc: 'Kod Laboratuvarı’nda hatasız çalışan kodlar sayılır.', icon: 'flask', target: 3, xp: 30, coins: 25 },
    { id: 'bonus-xp', title: '50 XP kazan', desc: 'Ders, tekrar ve alıştırmalardan kazandığın XP sayılır.', icon: 'bolt', target: 50, xp: 30, coins: 25 },
    { id: 'bonus-lesson', title: 'Yeni bir ders tamamla', desc: 'Henüz bitirmediğin bir dersi tamamla.', icon: 'book', target: 1, xp: 30, coins: 25 },
    { id: 'bonus-answers', title: '5 soruyu doğru cevapla', desc: 'Python ya da JavaScript, her doğru cevap sayılır.', icon: 'target', target: 5, xp: 30, coins: 25 },
    { id: 'bonus-lesson-runs', title: 'Derste 3 kodu hatasız çalıştır', desc: 'Ders ekranındaki editörde hatasız çalışan kodlar sayılır.', icon: 'terminal', target: 3, xp: 30, coins: 25 },
    { id: 'bonus-review', title: 'Tekrar ekranında 3 soru cevapla', desc: 'Doğru ya da yanlış, Tekrar ekranında cevapladığın her soru sayılır.', icon: 'replay', target: 3, xp: 30, coins: 25 },
    // requires: o modül yüklü değilse görev havuza girmez (ölçülemeyen görev çıkmasın).
    { id: 'bonus-game', title: 'Bir mini oyun bitir', desc: 'Mini Oyunlar ekranındaki herhangi bir oyunu sonuna kadar oyna.', icon: 'star', target: 1, xp: 30, coins: 25, requires: 'PyQuestGames' },
    { id: 'bonus-boss', title: 'Bir patronu yen', desc: 'Patron Savaşları ekranında bir patronu yen (tekrar yenmek de sayılır).', icon: 'shield', target: 1, xp: 40, coins: 35, requires: 'PyQuestBosses' },
  ];
  const DAILY_COUNT = FIXED.length + 1;

  // ---------- Saf mantık ----------
  function dateKey(date = new Date()) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
  function daysBetween(a, b) {
    return Math.round((new Date(`${b}T00:00:00`) - new Date(`${a}T00:00:00`)) / 86400000);
  }
  function bonusPool() { return BONUS.filter((q) => !q.requires || root[q.requires]); }
  function bonusFor(date) {
    const pool = bonusPool();
    const hash = [...String(date)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
    return pool[hash % pool.length];
  }
  function questsFor(date) {
    return [...FIXED, { ...bonusFor(date), bonus: true }];
  }

  // Ders "döngü dersi" mi? Yalnız Python. need/REQUIRED'da for/while, başlıkta "döngü/loop"
  // ya da çözüm/başlangıç kodunda satır başında bir for/while deyimi (metin içindeki "for" sayılmaz).
  // Bölüm adına bakılmaz: "Döngüler ve Veri Yapıları" bölümünde döngüsüz dersler de var.
  function isLoopLesson(lesson, required = {}) {
    if (!lesson || typeof lesson !== 'object' || lesson.track === 'js') return false;
    const need = Array.isArray(lesson.need) ? lesson.need : (required && required[lesson.id]) || [];
    if (need.some((item) => item === 'for' || item === 'while')) return true;
    if (/döngü|loop/iu.test(`${lesson.shortTitle || ''} ${lesson.title || ''}`)) return true;
    return /^[ \t]*(for|while)\b[^\n]*:/m.test(`${lesson.solution || ''}\n${lesson.starterCode || ''}`);
  }

  const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);

  function freshState(date, studySeconds) {
    return { date, progress: {}, claimed: [], chest: false, studyBase: num(studySeconds) };
  }
  // Bozuk ya da eski günün verisi gelirse bugünün temiz durumu döner.
  // Kayıtlı gün bugünden ileride ise (saat geri alındı) o gün korunur: yeni gün, dolayısıyla yeni ödül hakkı doğmaz.
  function normalizeState(raw, date, studySeconds) {
    const ok = isObj(raw) && typeof raw.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.date) && raw.date >= date
      && isObj(raw.progress) && Array.isArray(raw.claimed)
      && Object.values(raw.progress).every((v) => Number.isFinite(v)) && Number.isFinite(raw.studyBase);
    return ok ? { ...raw, chest: raw.chest === true, claimed: raw.claimed.filter((id) => typeof id === 'string') } : freshState(date, studySeconds);
  }

  function questDef(state, id) { return questsFor(state.date).find((q) => q.id === id) || null; }
  function progressOf(state, id) { return Math.max(0, num(state.progress[id])); }
  function isDone(state, id) { const q = questDef(state, id); return !!q && progressOf(state, id) >= q.target; }
  function allDone(state) { return questsFor(state.date).every((q) => isDone(state, q.id)); }

  // Değerleri ekler; yalnız bugünün listesindeki görevler değişir. Yeni tamamlananların kimliklerini döner.
  function bump(state, changes) {
    const finished = [];
    for (const [id, amount] of Object.entries(changes)) {
      const q = questDef(state, id);
      if (!q || !(amount > 0) || isDone(state, id)) continue;
      state.progress[id] = Math.min(q.target, progressOf(state, id) + amount);
      if (isDone(state, id)) finished.push(id);
    }
    return finished;
  }

  // ctx: { lesson(id) -> ders|null, completed(id) -> bool, loopsDone: bool, required, ignoreXp: bool }
  function applyEvent(state, type, detail = {}, ctx = {}) {
    const d = isObj(detail) ? detail : {};
    const lesson = (id) => (typeof ctx.lesson === 'function' ? ctx.lesson(id) : null);
    const loopAlt = (id) => !!ctx.loopsDone && isLoopLesson(lesson(id), ctx.required);
    const c = {};
    if (type === 'exercise' && d.mode !== 'review') { // Tekrar cevapları 'review' olayından sayılır; çift sayım olmasın.
      if (d.correct === true && d.track === 'python') c.solve = 1;
      if (d.correct === true) c['bonus-answers'] = 1;
      if (typeof ctx.completed === 'function' && ctx.completed(d.lessonId)) c.review = 1;
      if (d.correct === true && loopAlt(d.lessonId)) c.loop = 1;
    } else if (type === 'review') {
      c.review = 1;
      const l = lesson(d.lessonId);
      if (d.correct === true && l && l.track !== 'js') c.solve = 1;
      if (d.correct === true) c['bonus-answers'] = 1;
      if (d.correct === true && loopAlt(d.lessonId)) c.loop = 1;
      c['bonus-review'] = 1;
    } else if (type === 'lesson-complete') {
      if (isLoopLesson(d.lesson, ctx.required)) c.loop = 1;
      if (d.lesson) c['bonus-lesson'] = 1;
    } else if (type === 'code-run') {
      if (d.ok === true && d.where === 'sandbox') c['bonus-sandbox'] = 1;
      if (d.ok === true && d.where === 'lesson') c['bonus-lesson-runs'] = 1;
    } else if (type === 'game-finished') {
      c['bonus-game'] = 1;
    } else if (type === 'boss-defeated') {
      c['bonus-boss'] = 1;
    } else if (type === 'xp') {
      if (!ctx.ignoreXp) c['bonus-xp'] = num(d.amount);
    }
    return bump(state, c);
  }

  // Etkin süre farkı: değer düşerse (yedek geri yükleme, sıfırlama) kazanılmış ilerleme korunur, anlık görüntü kaydırılır.
  function applyStudy(state, seconds) {
    const s = num(seconds);
    const q = questDef(state, 'study');
    const earned = Math.min(q.target, progressOf(state, 'study'));
    if (s - state.studyBase < earned) state.studyBase = s - earned;
    return bump(state, { study: s - state.studyBase - earned });
  }

  // Ödül hakkı: tamamlanmış ve alınmamış ise ödülü döner ve alındı işaretler; yoksa null.
  function claim(state, id) {
    const q = questDef(state, id);
    if (!q || !isDone(state, id) || state.claimed.includes(id)) return null;
    state.claimed.push(id);
    return { xp: q.xp, coins: q.coins };
  }
  function claimChest(state) {
    if (state.chest || !allDone(state)) return null;
    state.chest = true;
    return { coins: CHEST_COINS };
  }
  function unclaimedCount(state) {
    return questsFor(state.date).filter((q) => isDone(state, q.id) && !state.claimed.includes(q.id)).length
      + (allDone(state) && !state.chest ? 1 : 0);
  }

  // Seri: tüm görevlerin bittiği art arda günler. Kayıt geriye uyumlu genişletildi:
  // best (en iyi seri), fullDays (tam gün), completed (biten görev), chests (açılan sandık).
  // Eski { count, lastDate } kaydında bilinmeyen alanlar alt sınırla tahmin edilir.
  function normalizeStreak(raw) {
    if (!(isObj(raw) && Number.isInteger(raw.count) && raw.count >= 0 && (raw.lastDate === null || typeof raw.lastDate === 'string'))) {
      return { count: 0, lastDate: null, best: 0, fullDays: 0, completed: 0, chests: 0 };
    }
    const atLeast = (v, min) => (Number.isInteger(v) && v >= min ? v : min);
    const fullDays = atLeast(raw.fullDays, raw.count);
    return {
      count: raw.count, lastDate: raw.lastDate, best: atLeast(raw.best, raw.count), fullDays,
      completed: atLeast(raw.completed, fullDays * DAILY_COUNT), chests: atLeast(raw.chests, 0),
    };
  }
  function streakStats(streak, today) {
    return {
      completedTotal: streak.completed, fullDays: streak.fullDays, bestStreak: streak.best,
      currentStreak: currentStreak(streak, today), chestsOpened: streak.chests,
    };
  }
  function currentStreak(streak, today) {
    if (!streak.lastDate) return 0;
    const gap = daysBetween(streak.lastDate, today);
    return gap === 0 || gap === 1 ? streak.count : 0;
  }
  // Bugünü "tam gün" olarak kaydeder. Döner: { streak, milestone|null }. Aynı gün ikinci kez sayılmaz.
  function recordFullDay(streak, today) {
    if (streak.lastDate === today) return { streak, milestone: null };
    const count = currentStreak(streak, today) + 1;
    return {
      streak: { ...streak, count, lastDate: today, best: Math.max(num(streak.best), count), fullDays: num(streak.fullDays) + 1 },
      milestone: MILESTONES.find((m) => m.days === count) || null,
    };
  }
  function nextMilestone(count) { return MILESTONES.find((m) => m.days > count) || null; }

  function msToMidnight(now = new Date()) {
    return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now;
  }
  function formatCountdown(ms) {
    const s = Math.max(0, Math.floor(ms / 1000));
    return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((v) => String(v).padStart(2, '0')).join(':');
  }

  // ---------- Tarayıcı katmanı ----------
  const tr = (text, vars) => (typeof root.t === 'function' ? root.t(text, vars) : text);
  // Icons, Animator, SoundFX, LOCALE üst düzey const: window'a bağlı değiller, adla okunur.
  /* global Icons, Animator, SoundFX, LOCALE */
  const G = {
    get Icons() { return typeof Icons !== 'undefined' ? Icons : root.Icons; },
    get Animator() { return typeof Animator !== 'undefined' ? Animator : root.Animator; },
    get SoundFX() { return typeof SoundFX !== 'undefined' ? SoundFX : root.SoundFX; },
    get LOCALE() { return typeof LOCALE !== 'undefined' ? LOCALE : root.LOCALE; },
  };
  const store = () => root.localStorage;
  let started = false;
  let claiming = false;
  const justFinished = new Set(); // kartın tamamlanma animasyonu bir kez oynasın
  const justClaimed = new Set();

  function readJSON(key) {
    try { return JSON.parse(store().getItem(key)); } catch (_) { return null; }
  }
  function studySeconds() { return num(store().getItem(KEYS.study)); }
  function load() {
    const today = dateKey();
    return normalizeState(readJSON(KEYS.quests), today, studySeconds());
  }
  function save(state) { store().setItem(KEYS.quests, JSON.stringify(state)); }
  function loadStreak() { return normalizeStreak(readJSON(KEYS.streak)); }
  function saveStreak(streak) { store().setItem(KEYS.streak, JSON.stringify(streak)); }
  // Profil ve başarımlar için: { completedTotal, fullDays, bestStreak, currentStreak, chestsOpened }
  function stats() { return streakStats(loadStreak(), load().date); }

  // LESSONS (lessons.js) ve completedIds (app.js) üst düzey const/let: window'a bağlı değiller, adla okunur.
  /* global LESSONS, completedIds */
  function allLessons() {
    if (typeof LESSONS !== 'undefined' && Array.isArray(LESSONS)) return LESSONS;
    return Array.isArray(root.LESSONS) ? root.LESSONS : [];
  }
  function required() { return (root.PyQuestPractice && root.PyQuestPractice.REQUIRED) || {}; }
  function completedSet() {
    if (typeof completedIds !== 'undefined' && completedIds instanceof Set) return completedIds;
    return root.completedIds instanceof Set ? root.completedIds : new Set();
  }
  function loopsDone() {
    const loops = allLessons().filter((l) => isLoopLesson(l, required()));
    return loops.length > 0 && loops.every((l) => completedSet().has(l.id));
  }
  function context() {
    return {
      lesson: (id) => allLessons().find((l) => l.id === id) || null,
      completed: (id) => completedSet().has(id),
      loopsDone: loopsDone(),
      required: required(),
      ignoreXp: claiming,
    };
  }
  function loopCopy() {
    return loopsDone()
      ? { title: 'Döngü içeren bir tekrar sorusunu doğru cevapla', desc: 'Tekrar ekranında ya da ders alıştırmasında, döngü dersinden bir soruyu doğru cevapla.' }
      : null;
  }

  function questItems() {
    const order = Object.keys((root.PyQuestCatalog && root.PyQuestCatalog.RARITY) || {}); // düşükten yükseğe, 7 nadirlik
    const items =root.PyQuestCatalog && Array.isArray(root.PyQuestCatalog.ITEMS) ? root.PyQuestCatalog.ITEMS : [];
    // Rozet eşyaları başarımlara ayrıldı (achievements.js verir); seri ödülü olarak dağıtılmaz.
    return items.filter((i) => i && i.source === 'quest' && i.slot !== 'badge').sort((a, b) => order.indexOf(a.rarity) - order.indexOf(b.rarity));
  }
  function itemName(item) {
    const cat = root.PyQuestCatalog;
    return cat && typeof cat.nameOf === 'function' ? cat.nameOf(item) : item.name || item.id;
  }

  function toast(text, kind = 'gold', icon = 'trophy') {
    if (G.Animator && typeof G.Animator.showToast === 'function') G.Animator.showToast(text, kind, icon);
  }
  function celebrate() {
    try { G.SoundFX && G.SoundFX.success && G.SoundFX.success(); } catch (_) { /* ses yoksa sessiz */ }
    if (G.Animator && typeof G.Animator.launchConfetti === 'function') G.Animator.launchConfetti();
  }

  function updateBadge(state = load()) {
    const badge = root.document && root.document.getElementById('nav-quests-count');
    if (!badge) return;
    const n = unclaimedCount(state);
    badge.textContent = String(Math.min(n, 99));
    badge.classList.toggle('hidden', n === 0);
  }

  // Bugünün durumunu yükler, süre ilerlemesini ve (varsa) olayı işler, kaydeder ve bildirir.
  function sync(change) {
    const s = load();
    const finished = applyStudy(s, studySeconds());
    if (change) finished.push(...change(s));
    afterProgress(s, finished);
    return s;
  }

  // İlerleme sonrası: kaydet, yeni bitenleri bildir, tam günü seriye işle, ekranı tazele.
  function afterProgress(state, finished) {
    save(state);
    if (!finished.length) return;
    finished.forEach((id) => justFinished.add(id));
    toast(tr('Görev tamamlandı! Ödülünü al'), 'success', 'target');
    let streak = loadStreak();
    streak.completed += finished.length;
    let milestone = null;
    if (allDone(state)) ({ streak, milestone } = recordFullDay(streak, state.date));
    saveStreak(streak);
    if (milestone) giveMilestone(milestone);
    updateBadge(state);
    refreshView();
  }

  function giveMilestone(m) {
    const eco = root.PyQuestEconomy;
    if (eco) eco.addCoins(m.coins, 'quest-streak');
    toast(tr('{n} günlük görev serisi! +{coins} PyCoin', { n: m.days, coins: m.coins }), 'gold', 'flame');
    const item = questItems()[m.item];
    if (item && eco && eco.grant(item.id, 'quest-streak')) {
      setTimeout(() => toast(tr('Seri ödülü: {name}', { name: itemName(item) }), 'gold', 'award'), 600);
    }
    celebrate();
  }

  function onEvent(type) {
    return (event) => {
      try {
        sync((s) => applyEvent(s, type, event && event.detail, context()));
      } catch (_) { /* görev sistemi uygulamayı asla bozmasın */ }
    };
  }

  function tick() {
    if (root.document.hidden) return;
    const viewRoot = root.document.getElementById('quests-root');
    const countdown = root.document.querySelectorAll('[data-quest-countdown]');
    const shownDate = viewRoot && viewRoot.dataset.date;
    if (shownDate && shownDate < dateKey()) refreshView(); // saat geri alınınca her saniye yeniden çizmesin
    countdown.forEach((el) => { el.textContent = tr('Yeni görevler {time} sonra', { time: formatCountdown(msToMidnight()) }); });
  }

  function init() {
    if (started || !root.addEventListener) return;
    started = true;
    [['exercise', 'pyquest:exercise'], ['review', 'pyquest:review'], ['lesson-complete', 'pyquest:lesson-complete'],
      ['code-run', 'pyquest:code-run'], ['xp', 'pyquest:xp'], ['game-finished', 'pyquest:game-finished'],
      ['boss-defeated', 'pyquest:boss-defeated']].forEach(([type, name]) => root.addEventListener(name, onEvent(type)));
    // Etkin süre app.js'te 15 sn'de bir yazılır; aynı aralıkla kontrol edilir.
    root.setInterval(() => { try { sync(); } catch (_) { /* yoksay */ } }, 15000);
    root.setInterval(tick, 1000);
    try { updateBadge(sync()); } catch (_) { /* yoksay */ }
  }

  function state() {
    const s = sync();
    const loop = loopCopy();
    return {
      date: s.date,
      quests: questsFor(s.date).map((q) => ({
        id: q.id, bonus: !!q.bonus, icon: q.icon, target: q.target, xp: q.xp, coins: q.coins,
        title: q.id === 'loop' && loop ? loop.title : q.title,
        desc: q.id === 'loop' && loop ? loop.desc : q.desc,
        progress: progressOf(s, q.id), done: isDone(s, q.id), claimed: s.claimed.includes(q.id),
      })),
      chest: { coins: CHEST_COINS, available: allDone(s) && !s.chest, claimed: s.chest },
      streak: currentStreak(loadStreak(), s.date),
      unclaimed: unclaimedCount(s),
    };
  }

  // ---------- DOM ----------
  function el(tag, className, text) {
    const node = root.document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function icon(name, size = 18) {
    const span = el('span', 'quest-icon');
    span.setAttribute('aria-hidden', 'true');
    if (G.Icons && typeof G.Icons.svg === 'function') span.innerHTML = G.Icons.svg(name, size);
    return span;
  }
  function bar(value, max, label) {
    const outer = el('div', 'quest-bar');
    outer.setAttribute('role', 'progressbar');
    outer.setAttribute('aria-valuemin', '0');
    outer.setAttribute('aria-valuemax', String(max));
    outer.setAttribute('aria-valuenow', String(value));
    outer.setAttribute('aria-label', label);
    const fill = el('span', 'quest-bar-fill');
    fill.style.width = `${Math.round((Math.min(value, max) / max) * 100)}%`;
    outer.appendChild(fill);
    return outer;
  }
  function countdownEl(tag) {
    const node = el(tag, 'quest-countdown', tr('Yeni görevler {time} sonra', { time: formatCountdown(msToMidnight()) }));
    node.setAttribute('data-quest-countdown', '');
    return node;
  }
  function progressText(q) {
    return q.id === 'study'
      ? tr('{m} / {t} dk', { m: Math.floor(q.progress / 60), t: q.target / 60 })
      : `${q.progress} / ${q.target}`;
  }
  function rewardEl(xp, coins) {
    const node = el('span', 'quest-reward', `+${xp} XP · +${xp + coins} PyCoin `); // XP de 1:1 PyCoin getirir
    const coin = el('span', 'pq-coin');
    coin.setAttribute('aria-hidden', 'true');
    node.appendChild(coin);
    return node;
  }

  // Ödül uçuşu: düğmeden yükselen +XP yazısı ve HUD'daki PyCoin sayacına uçan simgeler.
  function flyReward(fromEl, xp, coins) {
    const A = G.Animator;
    if (!A || !fromEl) return;
    if (xp && typeof A.floatText === 'function') A.floatText(fromEl, `+${xp} XP`);
    if (coins && typeof A.flyCoinsToHUD === 'function') A.flyCoinsToHUD(fromEl, root.document.getElementById('hud-coins'), 5);
  }

  function claimQuest(id, button) {
    const s = load();
    const reward = claim(s, id);
    if (!reward) return;
    save(s);
    claiming = true; // ödül XP'si "50 XP kazan" bonusuna sayılmasın
    try { if (root.PyQuestApp && root.PyQuestApp.awardXp) root.PyQuestApp.awardXp(reward.xp); } finally { claiming = false; }
    if (root.PyQuestEconomy) root.PyQuestEconomy.addCoins(reward.coins, 'quest');
    flyReward(button, reward.xp, reward.xp + reward.coins);
    justClaimed.add(id);
    celebrate();
    toast(tr('Ödül alındı: +{xp} XP, +{coins} PyCoin', { xp: reward.xp, coins: reward.xp + reward.coins }), 'gold', 'trophy');
    updateBadge();
    refreshView();
  }
  function openChest(button) {
    const s = load();
    const reward = claimChest(s);
    if (!reward) return;
    save(s);
    const streak = loadStreak();
    streak.chests += 1;
    saveStreak(streak);
    if (root.PyQuestEconomy) root.PyQuestEconomy.addCoins(reward.coins, 'quest-chest');
    flyReward(button, 0, reward.coins);
    celebrate();
    try { G.SoundFX && G.SoundFX.badge && G.SoundFX.badge(); } catch (_) { /* yoksay */ }
    updateBadge();
    refreshView();
    showChestModal(reward, currentStreak(streak, s.date));
  }

  function showChestModal(reward, streakDays) {
    const UI = root.PyQuestUI;
    if (!UI || typeof UI.modal !== 'function') {
      toast(tr('Sandık açıldı: +{coins} PyCoin', reward), 'gold', 'gem');
      return;
    }
    const body = el('div', 'quest-chest-reveal');
    const art = el('div', 'quest-chest-art');
    art.appendChild(icon('box', 44));
    const amount = el('p', 'quest-chest-amount', `+${reward.coins} PyCoin `);
    const coin = el('span', 'pq-coin');
    coin.setAttribute('aria-hidden', 'true');
    amount.appendChild(coin);
    body.append(art, amount, el('p', 'quest-desc', tr('Bugünün tüm görevlerini bitirdin. Yarın yeni görevler seni bekliyor.')));
    if (streakDays > 0) body.appendChild(el('p', 'quest-chest-streak', tr('Görev serisi: {n} gün', { n: streakDays })));
    UI.modal({ title: tr('Sandık açıldı: +{coins} PyCoin', reward), body, className: 'quest-chest-modal', actions: [{ label: tr('Harika!'), kind: 'primary', value: true }] });
  }

  function questCard(q) {
    const fresh = justFinished.has(q.id) && !q.claimed;
    const claimedNow = justClaimed.has(q.id);
    justFinished.delete(q.id);
    justClaimed.delete(q.id);
    const card = el('article', `quest-card${q.done ? ' is-done' : ''}${q.claimed ? ' is-claimed' : ''}${q.bonus ? ' is-bonus' : ''}${fresh ? ' just-done' : ''}${claimedNow ? ' just-claimed' : ''}`);
    const head = el('div', 'quest-card-head');
    const copy = el('div', 'quest-copy');
    const title = el('h3', 'quest-title', tr(q.title));
    if (q.bonus) title.prepend(el('span', 'quest-tag', tr('Bonus')));
    copy.append(title, el('p', 'quest-desc', tr(q.desc)));
    head.append(icon(q.done ? 'check' : q.icon, 20), copy, rewardEl(q.xp, q.coins));
    const foot = el('div', 'quest-card-foot');
    foot.append(bar(q.progress, q.target, tr(q.title)), el('span', 'quest-count', progressText(q)));
    if (q.claimed) foot.appendChild(el('span', 'quest-status', tr('Alındı')));
    else if (q.done) {
      const btn = el('button', 'duo-btn duo-cyan small-btn quest-claim', tr('Ödülü al'));
      btn.type = 'button';
      btn.addEventListener('click', () => claimQuest(q.id, btn));
      foot.appendChild(btn);
    } else foot.appendChild(el('span', 'quest-status muted', tr('Devam ediyor')));
    card.append(head, foot);
    return card;
  }

  function render() {
    const host = root.document && root.document.getElementById('quests-root');
    if (!host) return;
    let s;
    try { s = state(); } catch (_) { return; }
    host.innerHTML = '';
    host.dataset.date = s.date;

    const top = el('section', 'quest-top');
    const heading = el('div', 'quest-heading');
    heading.append(el('h2', '', tr('Günlük Görevler')), countdownEl('p'));
    const streak = el('div', 'quest-streak');
    const next = nextMilestone(s.streak);
    const streakCopy = el('div');
    streakCopy.append(el('span', 'quest-streak-label', tr('Görev serisi (tüm görevler)')), el('strong', '', tr('{n} gün', { n: s.streak })));
    if (next) streakCopy.appendChild(el('small', '', tr('Sıradaki seri ödülü: {n}. gün', { n: next.days })));
    streak.append(icon('flame', 22), streakCopy);
    top.append(heading, streak);

    const list = el('section', 'quest-list');
    s.quests.forEach((q) => list.appendChild(questCard(q)));

    const doneCount = s.quests.filter((q) => q.done).length;
    const chest = el('section', `quest-chest${s.chest.available ? ' is-ready' : ''}${s.chest.claimed ? ' is-claimed' : ''}`);
    const chestCopy = el('div', 'quest-copy');
    chestCopy.append(
      el('h3', 'quest-title', tr('Günlük sandık')),
      el('p', 'quest-desc', s.chest.claimed ? tr('Bugünün sandığı açıldı. Yarın yine gel!') : tr('Tüm görevleri bitir, sandığı aç: +{coins} PyCoin', { coins: s.chest.coins })),
    );
    chest.append(icon('box', 26), chestCopy);
    if (s.chest.available) {
      const btn = el('button', 'duo-btn duo-cyan quest-claim', tr('Sandığı aç'));
      btn.type = 'button';
      btn.addEventListener('click', () => openChest(btn));
      chest.appendChild(btn);
    } else if (!s.chest.claimed) chest.appendChild(el('span', 'quest-count', tr('{done} / {total} görev', { done: doneCount, total: s.quests.length })));

    host.append(top, list, chest);
  }

  // Genel Bakış için kompakt kart (ödül düğmesi yok; görev ekranına götürür).
  function dashboardCard() {
    const s = state();
    const card = el('section', 'dash-card span-2 quest-dash');
    const head = el('div', 'quest-dash-head');
    head.append(el('span', 'dash-label', tr('Bugünün görevleri')), countdownEl('span'));
    const list = el('ul', 'quest-dash-list');
    s.quests.forEach((q) => {
      const li = el('li', q.done ? 'is-done' : '');
      li.append(icon(q.done ? 'check' : q.icon, 14), el('span', 'quest-dash-title', tr(q.title)), bar(q.progress, q.target, tr(q.title)), el('span', 'quest-count', progressText(q)));
      list.appendChild(li);
    });
    const btn = el('button', 'duo-btn duo-cyan small-btn quest-dash-go', tr('Görevlere git'));
    btn.type = 'button';
    btn.addEventListener('click', () => root.PyQuestApp && root.PyQuestApp.switchView && root.PyQuestApp.switchView('quests'));
    card.append(head, list, btn);
    return card;
  }

  function refreshView() {
    const host = root.document && root.document.getElementById('quests-root');
    if (host && host.offsetParent !== null) render();
  }

  return {
    KEYS, MILESTONES, CHEST_COINS, FIXED, BONUS,
    init, render, state, stats, dashboardCard, questItems,
    dateKey, daysBetween, questsFor, bonusFor, bonusPool, streakStats, isLoopLesson, freshState, normalizeState, applyEvent, applyStudy,
    isDone, allDone, claim, claimChest, unclaimedCount, normalizeStreak, currentStreak, recordFullDay, nextMilestone,
    msToMidnight, formatCountdown,
  };
});
