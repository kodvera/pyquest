// Başarımlar: ders rozetleri (lessons.js BADGES) + özel başarımlar; nadirlik, ilerleme, kazanılma tarihi, tek seferlik ödül.
// Saf mantık (veri normalizasyonu, olay sayaçları, koşul değerlendirme) node'da require edilebilir; arayüz yalnız tarayıcıda.
// Veri: localStorage pyquest_achievements_v1 = { counters, bosses, best, unlocked: { id: 'YYYY-AA-GG' } }.
if (typeof EN === 'object') Object.assign(EN, {
  'Çalışkan Öğrenci': 'Diligent Student', '10 ders tamamla': 'Complete 10 lessons',
  'Ders Maratoncusu': 'Lesson Marathoner', '50 ders tamamla': 'Complete 50 lessons',
  'Isınma Turu': 'Warm-up Lap', '3 günlük çalışma serisi yakala': 'Reach a 3-day study streak',
  'Haftalık Ritim': 'Weekly Rhythm', '7 günlük çalışma serisi yakala': 'Reach a 7-day study streak',
  'Durdurulamaz': 'Unstoppable', '30 günlük çalışma serisi yakala': 'Reach a 30-day study streak',
  'İlk Alışveriş': 'First Purchase', 'Mağazadan ilk eşyanı satın al': 'Buy your first item from the shop',
  'Küçük Koleksiyon': 'Small Collection', '5 kozmetik eşyaya sahip ol': 'Own 5 cosmetic items',
  'Koleksiyoncu': 'Collector', '15 kozmetik eşyaya sahip ol': 'Own 15 cosmetic items',
  'Hazine Sandığı': 'Treasure Chest', 'İlk günlük sandığını aç': 'Open your first daily chest',
  'Bin XP': 'Thousand XP', 'Toplam 1000 XP kazan': 'Earn 1000 XP in total',
  'XP Fırtınası': 'XP Storm', 'Toplam 5000 XP kazan': 'Earn 5000 XP in total',
  'Patron Avcısı': 'Boss Hunter', 'İlk patronunu yen': 'Defeat your first boss',
  'Patronların Patronu': 'Boss of Bosses', 'Tüm patronları yen': 'Defeat every boss',
  'Oyun Sever': 'Game Lover', '5 mini oyun bitir': 'Finish 5 mini games',
  'Kusursuz': 'Flawless', 'Bir mini oyunu tam puanla bitir': 'Finish a mini game with a perfect score',
  'Keskin Nişancı': 'Sharpshooter', '100 soruyu doğru cevapla': 'Answer 100 questions correctly',
  'Gece Kuşu': 'Night Owl', '22:00 ile 05:00 arasında kod çalıştır': 'Run code between 22:00 and 05:00',
  'Görev Serisi': 'Quest Streak', '7 gün üst üste tüm günlük görevleri bitir': 'Finish every daily quest 7 days in a row',
  'Başarım açıldı: {name}': 'Achievement unlocked: {name}',
  '{n} başarım açıldı!': '{n} achievements unlocked!',
  '{done} / {total} başarım': '{done} / {total} achievements',
  'Tümü': 'All', 'Kazanılan': 'Unlocked', 'Kilitli': 'Locked', 'Kazanıldı': 'Unlocked',
  'Varsayılan sıra': 'Default order', 'Nadirlik (yüksekten)': 'Rarity (highest first)', 'Sırala': 'Sort',
  'Başarım filtresi': 'Achievement filter',
  'Kazanıldı: {date}': 'Unlocked: {date}', 'Henüz kazanılmadı': 'Not unlocked yet',
  'Koşul': 'Condition', 'İlerleme': 'Progress', 'Ödül': 'Reward', 'Nadirlik': 'Rarity', 'Durum': 'Status',
  'Rozet: {name}': 'Badge: {name}', 'Kapat': 'Close',
  'İlk On': 'Top Ten', 'Genel sıralamada ilk 10’a gir': 'Reach the global top 10',
  'İlk Yükseliş': 'First Promotion', 'İlk kez bir üst lige yüksel': 'Get promoted to a higher league for the first time',
  'Altın Lig': 'Gold League', 'Altın Lig’e ulaş': 'Reach the Gold League',
  'Elmas Lig': 'Diamond League', 'Elmas Lig’e ulaş': 'Reach the Diamond League',
  'Haftanın Şampiyonu': 'Weekly Champion', 'En az 3 kişilik ligde haftayı birinci bitir': 'Finish a week first in a league of at least 3',
  'Haftanın Yıldızı': 'Star of the Week', 'Bir haftada 1000 XP topla': 'Collect 1000 XP in a single week',
  'Bu filtrede başarım yok': 'No achievements in this filter',
  'Ders bitir, görev yap, kod çalıştır: başarımlar kendiliğinden açılır.': 'Finish lessons, do quests, run code: achievements unlock on their own.',
});

(function attachAchievements(root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PyQuestAchievements = api;
})(globalThis, (root) => {
  const KEY = 'pyquest_achievements_v1';
  const RARITIES = ['common', 'rare', 'epic', 'legendary'];
  const COINS = { common: 20, rare: 40, epic: 80, legendary: 150 };
  // Ders rozetleri: nadirlik ve (varsa) ilerlemesi gösterilecek bölüm.
  const LESSON_BADGES = {
    first_blood: { rarity: 'common' }, beginner_master: { rarity: 'rare', chapter: 'beginner' },
    loop_hero: { rarity: 'rare', chapter: 'intermediate' }, advanced_master: { rarity: 'epic', chapter: 'advanced' },
    engineer: { rarity: 'legendary' }, oop_master: { rarity: 'epic', chapter: 'oop-pro' },
    algorithmist: { rarity: 'epic', chapter: 'pro-practices' }, exam_champion: { rarity: 'legendary' },
    js_starter: { rarity: 'rare', chapter: 'js-basics' }, js_master: { rarity: 'epic' },
  };
  // metric: değer kaynağı; target 'all' = patron sayısı; badge: katalogdan verilecek rozet; requires: modül yoksa gizli.
  const DEFS = [
    { id: 'lessons-10', icon: 'book', rarity: 'common', metric: 'lessons', target: 10, title: 'Çalışkan Öğrenci', desc: '10 ders tamamla' },
    { id: 'lessons-50', icon: 'grad', rarity: 'rare', metric: 'lessons', target: 50, title: 'Ders Maratoncusu', desc: '50 ders tamamla' },
    { id: 'streak-3', icon: 'flame', rarity: 'common', metric: 'streak', target: 3, title: 'Isınma Turu', desc: '3 günlük çalışma serisi yakala' },
    { id: 'streak-7', icon: 'flame', rarity: 'rare', metric: 'streak', target: 7, title: 'Haftalık Ritim', desc: '7 günlük çalışma serisi yakala' },
    { id: 'streak-30', icon: 'flame', rarity: 'legendary', metric: 'streak', target: 30, title: 'Durdurulamaz', desc: '30 günlük çalışma serisi yakala' },
    { id: 'first-buy', icon: 'tag', rarity: 'common', metric: 'bought', target: 1, title: 'İlk Alışveriş', desc: 'Mağazadan ilk eşyanı satın al', badge: 'badge-first-buy' },
    { id: 'items-5', icon: 'box', rarity: 'rare', metric: 'owned', target: 5, title: 'Küçük Koleksiyon', desc: '5 kozmetik eşyaya sahip ol' },
    { id: 'items-15', icon: 'gem', rarity: 'epic', metric: 'owned', target: 15, title: 'Koleksiyoncu', desc: '15 kozmetik eşyaya sahip ol', badge: 'badge-collector' },
    { id: 'first-chest', icon: 'box', rarity: 'common', metric: 'chests', target: 1, title: 'Hazine Sandığı', desc: 'İlk günlük sandığını aç', badge: 'badge-quest-master' },
    { id: 'xp-1000', icon: 'bolt', rarity: 'rare', metric: 'xp', target: 1000, title: 'Bin XP', desc: 'Toplam 1000 XP kazan' },
    { id: 'xp-5000', icon: 'zap', rarity: 'epic', metric: 'xp', target: 5000, title: 'XP Fırtınası', desc: 'Toplam 5000 XP kazan' },
    { id: 'first-boss', icon: 'shield', rarity: 'rare', metric: 'bosses', target: 1, title: 'Patron Avcısı', desc: 'İlk patronunu yen', requires: 'PyQuestBosses' },
    { id: 'all-bosses', icon: 'trophy', rarity: 'legendary', metric: 'bosses', target: 'all', title: 'Patronların Patronu', desc: 'Tüm patronları yen', requires: 'PyQuestBosses' },
    { id: 'games-5', icon: 'star', rarity: 'rare', metric: 'games', target: 5, title: 'Oyun Sever', desc: '5 mini oyun bitir', requires: 'PyQuestGames' },
    { id: 'perfect-game', icon: 'sparkles', rarity: 'epic', metric: 'perfect', target: 1, title: 'Kusursuz', desc: 'Bir mini oyunu tam puanla bitir', requires: 'PyQuestGames' },
    { id: 'correct-100', icon: 'target', rarity: 'epic', metric: 'correct', target: 100, title: 'Keskin Nişancı', desc: '100 soruyu doğru cevapla' },
    { id: 'night-owl', icon: 'clock', rarity: 'rare', metric: 'night', target: 1, title: 'Gece Kuşu', desc: '22:00 ile 05:00 arasında kod çalıştır', badge: 'badge-night-shift' },
    { id: 'quest-streak-7', icon: 'award', rarity: 'epic', metric: 'questStreak', target: 7, title: 'Görev Serisi', desc: '7 gün üst üste tüm günlük görevleri bitir', badge: 'badge-streak-7' },
    // Rekabet başarımları (hub_state). hub: yalnız yarışmaya katılınca ya da açıldıktan sonra görünür.
    { id: 'hub-top-10', icon: 'trophy', rarity: 'epic', metric: 'topTen', target: 1, title: 'İlk On', desc: 'Genel sıralamada ilk 10’a gir', hub: true },
    { id: 'league-promoted', icon: 'bolt', rarity: 'rare', metric: 'league', target: 1, title: 'İlk Yükseliş', desc: 'İlk kez bir üst lige yüksel', hub: true },
    { id: 'league-gold', icon: 'shield', rarity: 'epic', metric: 'league', target: 2, title: 'Altın Lig', desc: 'Altın Lig’e ulaş', hub: true },
    { id: 'league-diamond', icon: 'gem', rarity: 'legendary', metric: 'league', target: 4, title: 'Elmas Lig', desc: 'Elmas Lig’e ulaş', hub: true },
    { id: 'week-champion', icon: 'award', rarity: 'legendary', metric: 'champion', target: 1, title: 'Haftanın Şampiyonu', desc: 'En az 3 kişilik ligde haftayı birinci bitir', hub: true },
    { id: 'week-xp-1000', icon: 'star', rarity: 'epic', metric: 'weekXp', target: 1000, title: 'Haftanın Yıldızı', desc: 'Bir haftada 1000 XP topla', hub: true },
  ];
  const REWARD_BADGES = new Set(DEFS.map((d) => d.badge).filter(Boolean));

  // ---------- Saf mantık ----------
  const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  const count = (v) => (Number.isInteger(v) && v > 0 ? v : 0);
  const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

  function dateKey(date = new Date()) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
  // Bozuk/eksik alanlar sıfırlanır; geçerli alanlar korunur (eski ya da elle düzenlenmiş kayıt uygulamayı bozmaz).
  function normalize(raw) {
    const r = isObj(raw) ? raw : {};
    const c = isObj(r.counters) ? r.counters : {};
    const b = isObj(r.best) ? r.best : {};
    const unlocked = {};
    if (isObj(r.unlocked)) Object.entries(r.unlocked).forEach(([id, d]) => { if (typeof d === 'string' && DATE_RE.test(d)) unlocked[id] = d; });
    return {
      counters: { correct: count(c.correct), games: count(c.games), perfect: count(c.perfect), night: count(c.night) },
      bosses: Array.isArray(r.bosses) ? [...new Set(r.bosses.filter((id) => typeof id === 'string' && id))] : [],
      best: { streak: count(b.streak), topTen: count(b.topTen), league: count(b.league), champion: count(b.champion), weekXp: count(b.weekXp) },
      unlocked,
    };
  }
  const isNight = (hour) => hour >= 22 || hour < 5;

  // hub_state -> en iyi rekabet değerleri (yalnız yükselir; sonradan düşme ya da çevrimdışılık silmez).
  function recordHub(best, state) {
    if (!isObj(state.me)) return false;
    const me = state.me;
    const weeks = [state.last_result, ...(Array.isArray(state.rewards) ? state.rewards : [])].filter(isObj);
    const seen = {
      topTen: [me.rank, me.best_rank].some((r) => count(r) && r <= 10) ? 1 : 0,
      league: Math.max(count(me.league), ...weeks.map((w) => Math.max(count(w.league_before), count(w.league_after)))),
      champion: weeks.some((w) => w.place === 1 && count(w.group_size) >= 3) ? 1 : 0,
      weekXp: Math.max(count(me.week_xp), ...weeks.map((w) => count(w.xp))),
    };
    let changed = false;
    Object.entries(seen).forEach(([key, value]) => { if (value > best[key]) { best[key] = value; changed = true; } });
    return changed;
  }

  // Olayı sayaçlara işler; değişiklik olduysa true.
  function recordEvent(data, type, detail, now = new Date()) {
    const d = isObj(detail) ? detail : {};
    const c = data.counters;
    if (type === 'hub-state') return recordHub(data.best, d);
    if (type === 'exercise') {
      if (d.correct !== true || d.mode === 'review') return false; // tekrar cevabı 'review' olayıyla sayılır
      c.correct += 1;
    } else if (type === 'review') {
      if (d.correct !== true) return false;
      c.correct += 1;
    } else if (type === 'code-run') {
      if (!isNight(now.getHours())) return false;
      c.night += 1;
    } else if (type === 'game-finished') {
      c.games += 1;
      const max = Number(d.max);
      if (d.perfect === true || (max > 0 && Number(d.score) >= max)) c.perfect += 1;
    } else if (type === 'boss-defeated') {
      if (typeof d.bossId !== 'string' || !d.bossId || data.bosses.includes(d.bossId)) return false;
      data.bosses.push(d.bossId);
    } else return false;
    return true;
  }

  // env: { hub (katılmış mı), lessons, xp, streak, owned, bought, chests, questStreak, bossTotal, has(moduleName), badges: [{id, unlocked, value?, target?}] }
  // Döner: [{ id, kind: 'lesson'|'custom', def, value, target }] — yalnız gösterilebilir başarımlar.
  function evaluate(data, env = {}) {
    const values = {
      lessons: count(env.lessons), xp: count(env.xp), streak: Math.max(data.best.streak, count(env.streak)),
      owned: count(env.owned), bought: count(env.bought), chests: count(env.chests), questStreak: count(env.questStreak),
      bosses: data.bosses.length, games: data.counters.games, perfect: data.counters.perfect,
      correct: data.counters.correct, night: data.counters.night,
      topTen: data.best.topTen, league: data.best.league, champion: data.best.champion, weekXp: data.best.weekXp,
    };
    const has = typeof env.has === 'function' ? env.has : () => false;
    const list = (Array.isArray(env.badges) ? env.badges : []).map((b) => ({
      id: b.id, kind: 'lesson', def: { rarity: (LESSON_BADGES[b.id] || {}).rarity || 'rare' },
      value: b.unlocked ? 1 : 0, target: 1, progress: b.progress || null,
    }));
    DEFS.forEach((def) => {
      if (def.requires && !has(def.requires)) return;
      if (def.hub && !env.hub && !data.unlocked[def.id]) return;
      const target = def.target === 'all' ? count(env.bossTotal) : def.target;
      if (!target) return; // ölçülemiyorsa (ör. patron listesi yok) gösterilmez
      list.push({ id: def.id, kind: 'custom', def, value: Math.min(values[def.metric], target), target });
    });
    return list;
  }

  // Koşulu sağlanan ve daha önce açılmamış başarımları açar (tarih damgası); yeni açılan kimlikleri döner.
  // Ödül yalnız bu geçişte verilir: kayıtta "unlocked" olan bir başarım bir daha ödül üretmez.
  function unlockNew(data, list, today) {
    const fresh = [];
    list.forEach((a) => {
      if (a.value >= a.target && !data.unlocked[a.id]) {
        data.unlocked[a.id] = today;
        fresh.push(a.id);
      }
    });
    return fresh;
  }
  function rewardFor(id) {
    const def = DEFS.find((d) => d.id === id);
    const rarity = def ? def.rarity : (LESSON_BADGES[id] || {}).rarity || 'rare';
    return { coins: COINS[rarity], badge: def && def.badge ? def.badge : null };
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
  let busy = false;
  let filter = 'all';
  let sort = 'default';
  let lastGrid = null;

  function load() {
    try { return normalize(JSON.parse(store().getItem(KEY))); } catch (_) { return normalize(null); }
  }
  function save(data) { store().setItem(KEY, JSON.stringify(data)); }
  function readNum(key) { const n = Number(store().getItem(key)); return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0; }

  /* global BADGES, LESSONS, completedIds */
  function lessonBadges() {
    const badges = Array.isArray(root.BADGES) ? root.BADGES : (typeof BADGES !== 'undefined' ? BADGES : []);
    const lessons = Array.isArray(root.LESSONS) ? root.LESSONS : (typeof LESSONS !== 'undefined' ? LESSONS : []);
    const done = completed();
    return badges.map((b) => {
      let unlocked = false;
      try { unlocked = !!b.check(done); } catch (_) { /* kontrol hatası kilitli sayılır */ }
      const chapter = (LESSON_BADGES[b.id] || {}).chapter;
      let progress = null;
      if (chapter) {
        const inChapter = lessons.filter((l) => l.chapter === chapter);
        if (inChapter.length) progress = { value: inChapter.filter((l) => done.has(l.id)).length, target: inChapter.length };
      } else if (b.id === 'first_blood') progress = { value: Math.min(done.size, 1), target: 1 };
      return { id: b.id, unlocked, progress, source: b };
    });
  }
  function completed() {
    // completedIds app.js'te let olarak tanımlı (window'a bağlı değil); global kapsamdan okunur.
    if (root.completedIds instanceof Set) return root.completedIds;
    if (typeof completedIds !== 'undefined' && completedIds instanceof Set) return completedIds;
    return new Set();
  }

  function environment() {
    const eco = root.PyQuestEconomy;
    const cat = root.PyQuestCatalog;
    const inv = eco ? eco.inventory() : [];
    const quests = root.PyQuestQuests && typeof root.PyQuestQuests.stats === 'function' ? root.PyQuestQuests.stats() : {};
    const bosses = root.PyQuestBosses && Array.isArray(root.PyQuestBosses.BOSSES) ? root.PyQuestBosses.BOSSES.length : 0;
    const app = root.PyQuestApp;
    return {
      lessons: completed().size,
      xp: app && typeof app.xp === 'function' ? app.xp() : readNum('pyquest_xp'),
      streak: readNum('pyquest_streak'),
      owned: inv.filter((id) => !REWARD_BADGES.has(id) && cat?.get(id)?.source !== 'title').length, // başarım rozetleri koleksiyon sayısını şişirmesin
      bought: cat ? inv.filter((id) => (cat.get(id) || {}).source === 'shop').length : 0,
      chests: count(quests.chestsOpened),
      questStreak: count(quests.bestStreak),
      bossTotal: bosses,
      hub: !!(root.PyQuestHub && root.PyQuestHub.active()),
      has: (name) => !!root[name],
      badges: lessonBadges(),
    };
  }

  function list() {
    const data = load();
    const env = environment();
    if (env.streak > data.best.streak) { data.best.streak = env.streak; save(data); }
    return { data, items: evaluate(data, env) };
  }

  function nameOf(item) {
    if (item.kind === 'lesson') {
      const b = lessonBadges().find((x) => x.id === item.id);
      return b ? b.source.title : item.id;
    }
    return tr(item.def.title);
  }
  function descOf(item) {
    if (item.kind === 'lesson') {
      const b = lessonBadges().find((x) => x.id === item.id);
      return b ? b.source.desc : '';
    }
    return tr(item.def.desc);
  }

  function grantReward(id) {
    const eco = root.PyQuestEconomy;
    const reward = rewardFor(id);
    const cat = root.PyQuestCatalog;
    if (eco && reward.badge && (!cat || cat.get(reward.badge))) eco.grant(reward.badge, 'achievement');
    if (eco) eco.addCoins(reward.coins, 'achievement');
    if (typeof root.dispatchEvent === 'function' && typeof root.CustomEvent === 'function') {
      root.dispatchEvent(new root.CustomEvent('pyquest:achievement', { detail: { id } }));
    }
  }

  function announce(ids, items) {
    const A = G.Animator;
    if (!A || typeof A.showToast !== 'function' || !ids.length) return;
    try { G.SoundFX && G.SoundFX.badge && G.SoundFX.badge(); } catch (_) { /* ses yoksa sessiz */ }
    if (ids.length > 3) { A.showToast(tr('{n} başarım açıldı!', { n: ids.length }), 'gold', 'award'); return; }
    ids.forEach((id, i) => {
      const item = items.find((x) => x.id === id);
      root.setTimeout(() => A.showToast(tr('Başarım açıldı: {name}', { name: item ? nameOf(item) : id }), 'gold', 'award'), i * 500);
    });
  }

  // Koşulları değerlendirir; yenileri önce kaydeder, sonra ödüllendirir (iki kez ödül verilemez).
  function check() {
    if (busy) return [];
    busy = true;
    const all = [];
    try {
      for (let pass = 0; pass < 3; pass += 1) { // ödül rozeti yeni bir koleksiyon başarımını açabilir
        const { data, items } = list();
        const fresh = unlockNew(data, items, dateKey());
        if (!fresh.length) break;
        save(data);
        fresh.forEach(grantReward);
        announce(fresh, items);
        all.push(...fresh);
      }
    } finally { busy = false; }
    if (all.length) refresh();
    return all;
  }

  function onEvent(type) {
    return (event) => {
      try {
        if (busy) return;
        const data = load();
        if (recordEvent(data, type, event && event.detail, new Date())) save(data);
        check();
      } catch (_) { /* başarımlar uygulamayı asla bozmasın */ }
    };
  }

  function init() {
    if (started || !root.addEventListener) return;
    started = true;
    [['exercise', 'pyquest:exercise'], ['review', 'pyquest:review'], ['code-run', 'pyquest:code-run'],
      ['game-finished', 'pyquest:game-finished'], ['boss-defeated', 'pyquest:boss-defeated'],
      ['xp', 'pyquest:xp'], ['lesson-complete', 'pyquest:lesson-complete'], ['economy', 'pyquest:economy'],
      ['hub-state', 'pyquest:hub-state']]
      .forEach(([type, name]) => root.addEventListener(name, onEvent(type)));
    try { check(); } catch (_) { /* yoksay */ }
  }

  function unlocked() {
    const { data, items } = list();
    return items.filter((a) => data.unlocked[a.id]).map((a) => ({ id: a.id, date: data.unlocked[a.id] }));
  }
  function counts() {
    const { data, items } = list();
    return { unlocked: items.filter((a) => data.unlocked[a.id]).length, total: items.length };
  }

  // ---------- DOM ----------
  function el(tag, className, text) {
    const node = root.document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function rarityName(r) {
    const cat = root.PyQuestCatalog;
    const info = cat && cat.RARITY && cat.RARITY[r];
    return info ? tr(info.name) : r;
  }
  function rarityColor(r) {
    const cat = root.PyQuestCatalog;
    return cat && cat.RARITY && cat.RARITY[r] ? cat.RARITY[r].color : '';
  }
  function formatDate(d) {
    const date = new Date(`${d}T00:00:00`);
    try { return date.toLocaleDateString(G.LOCALE || undefined, { day: 'numeric', month: 'short', year: 'numeric' }); } catch (_) { return d; }
  }
  function emblem(item, size) {
    const box = el('span', 'ach-emblem');
    box.setAttribute('aria-hidden', 'true');
    const I = G.Icons;
    if (I) box.innerHTML = item.kind === 'lesson' ? I.badgeIcon(item.id, size) : I.svg(item.def.icon, size);
    return box;
  }
  function progressOf(item) {
    if (item.kind === 'lesson') return item.progress;
    return item.target > 1 ? { value: item.value, target: item.target } : null;
  }
  function bar(p, label) {
    const outer = el('div', 'ach-bar');
    outer.setAttribute('role', 'progressbar');
    outer.setAttribute('aria-valuemin', '0');
    outer.setAttribute('aria-valuemax', String(p.target));
    outer.setAttribute('aria-valuenow', String(p.value));
    outer.setAttribute('aria-label', label);
    const fill = el('span', 'ach-bar-fill');
    fill.style.width = `${Math.round((Math.min(p.value, p.target) / p.target) * 100)}%`;
    outer.appendChild(fill);
    return outer;
  }

  function card(item, date) {
    const isOpen = !!date;
    const btn = el('button', `ach-card ${isOpen ? 'is-unlocked' : 'is-locked'} rarity-${item.def.rarity}`);
    btn.type = 'button';
    const color = rarityColor(item.def.rarity);
    if (color) btn.style.setProperty('--ach-rarity', color);
    const name = nameOf(item);
    const head = el('div', 'ach-card-head');
    head.append(emblem(item, 26), el('span', 'ach-rarity', rarityName(item.def.rarity)));
    btn.append(head, el('h4', 'ach-title', name), el('p', 'ach-desc', descOf(item)));
    const p = progressOf(item);
    if (!isOpen && p) {
      const row = el('div', 'ach-progress');
      row.append(bar(p, name), el('span', 'ach-count', `${p.value} / ${p.target}`));
      btn.appendChild(row);
    }
    btn.appendChild(el('span', 'ach-status', isOpen ? tr('Kazanıldı: {date}', { date: formatDate(date) }) : tr('Kilitli')));
    btn.addEventListener('click', () => openDetail(item, date));
    return btn;
  }

  function openDetail(item, date) {
    const UI = root.PyQuestUI;
    if (!UI || typeof UI.modal !== 'function') return;
    const reward = rewardFor(item.id);
    const body = el('div', `ach-detail rarity-${item.def.rarity}${date ? ' is-unlocked' : ''}`);
    const color = rarityColor(item.def.rarity);
    if (color) body.style.setProperty('--ach-rarity', color);
    body.appendChild(emblem(item, 40));
    const rows = el('dl', 'ach-detail-rows');
    const row = (label, value) => { rows.append(el('dt', '', label)); const dd = el('dd'); if (typeof value === 'string') dd.textContent = value; else dd.appendChild(value); rows.append(dd); };
    row(tr('Nadirlik'), rarityName(item.def.rarity));
    row(tr('Koşul'), descOf(item));
    const p = progressOf(item);
    if (p) row(tr('İlerleme'), date ? `${p.target} / ${p.target}` : `${p.value} / ${p.target}`);
    const rewardNode = el('span', 'ach-reward', `+${reward.coins} PyCoin `);
    const coin = el('span', 'pq-coin');
    coin.setAttribute('aria-hidden', 'true');
    rewardNode.appendChild(coin);
    const cat = root.PyQuestCatalog;
    const badgeItem = reward.badge && cat ? cat.get(reward.badge) : null;
    if (badgeItem) rewardNode.appendChild(root.document.createTextNode(` · ${tr('Rozet: {name}', { name: cat.nameOf(badgeItem) })}`));
    row(tr('Ödül'), rewardNode);
    row(tr('Durum'), date ? tr('Kazanıldı: {date}', { date: formatDate(date) }) : tr('Henüz kazanılmadı'));
    body.appendChild(rows);
    UI.modal({ title: nameOf(item), body, className: 'ach-modal', actions: [{ label: tr('Kapat'), kind: 'primary', value: true }] });
  }

  function segmented(options, current, onPick, label) {
    const group = el('div', 'ach-filter');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', label);
    options.forEach(([value, text]) => {
      const b = el('button', `ach-filter-btn${value === current ? ' is-active' : ''}`, text);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(value === current));
      b.addEventListener('click', () => onPick(value));
      group.appendChild(b);
    });
    return group;
  }

  function render(gridEl) {
    const grid = gridEl || (root.document && root.document.getElementById('badges-grid'));
    if (!grid) return;
    lastGrid = grid;
    check();
    const { data, items } = list();
    const done = items.filter((a) => data.unlocked[a.id]).length;
    grid.innerHTML = '';
    grid.classList.add('ach-grid');

    const bar0 = el('div', 'ach-toolbar');
    const summary = el('div', 'ach-summary');
    summary.append(el('strong', '', tr('{done} / {total} başarım', { done, total: items.length })),
      bar({ value: done, target: Math.max(1, items.length) }, tr('{done} / {total} başarım', { done, total: items.length })));
    const controls = el('div', 'ach-controls');
    controls.appendChild(segmented([['all', tr('Tümü')], ['unlocked', tr('Kazanılan')], ['locked', tr('Kilitli')]], filter,
      (v) => { filter = v; render(grid); }, tr('Başarım filtresi')));
    const select = el('select', 'ach-sort');
    select.setAttribute('aria-label', tr('Sırala'));
    [['default', tr('Varsayılan sıra')], ['rarity', tr('Nadirlik (yüksekten)')]].forEach(([v, text]) => {
      const o = el('option', '', text);
      o.value = v;
      o.selected = v === sort;
      select.appendChild(o);
    });
    select.addEventListener('change', () => { sort = select.value; render(grid); });
    controls.appendChild(select);
    bar0.append(summary, controls);
    grid.appendChild(bar0);

    let shown = items.filter((a) => (filter === 'all' ? true : filter === 'unlocked' ? !!data.unlocked[a.id] : !data.unlocked[a.id]));
    if (sort === 'rarity') shown = shown.map((a, i) => [a, i]).sort((x, y) => RARITIES.indexOf(y[0].def.rarity) - RARITIES.indexOf(x[0].def.rarity) || x[1] - y[1]).map(([a]) => a);
    if (!shown.length && root.PyQuestUI) {
      const empty = root.PyQuestUI.emptyState({ icon: '', title: tr('Bu filtrede başarım yok'), text: tr('Ders bitir, görev yap, kod çalıştır: başarımlar kendiliğinden açılır.') });
      empty.classList.add('ach-empty');
      grid.appendChild(empty);
      return;
    }
    shown.forEach((a) => grid.appendChild(card(a, data.unlocked[a.id])));
  }

  function refresh() {
    if (lastGrid && lastGrid.isConnected && lastGrid.offsetParent !== null) render(lastGrid);
  }

  // Profil ekranı için: tüm başarımlar (kilitli dahil) ve kaydedilmiş en uzun seri.
  function all() {
    const { data, items } = list();
    return items.map((a) => ({ id: a.id, kind: a.kind, icon: a.kind === 'lesson' ? '' : a.def.icon, title: nameOf(a), desc: descOf(a), unlocked: !!data.unlocked[a.id] }));
  }
  function bestStreak() { return list().data.best.streak || 0; }

  return {
    KEY, DEFS, COINS, LESSON_BADGES, RARITIES,
    init, render, unlocked, counts, check, all, bestStreak,
    normalize, recordEvent, evaluate, unlockNew, rewardFor, isNight, dateKey,
  };
});
