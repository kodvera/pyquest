// PyQuest unvanları: kayıt defteri, açılma kuralları ve Unvan Koleksiyonu ekranı.
// Yeni unvan = DEFS'e bir satır + title-icons.js'e bir çizim. Sahiplik ve kuşanma PyQuestEconomy'dedir.
if (typeof EN !== 'undefined') {
  Object.assign(EN, {
    'Unvanlar': 'Titles', 'Unvan koleksiyonu': 'Title collection', 'Kazanılan unvan': 'Earned title',
    'Öğrenme': 'Learning', 'Programlama': 'Programming', 'İstikrar': 'Consistency', 'Meydan Okuma': 'Challenge', 'Özel': 'Special',
    'Özel seri': 'Exclusive', 'Tümü': 'All', 'Kazanılan': 'Unlocked', 'Kilitli': 'Locked', 'Kategori': 'Category', 'Nadirlik': 'Rarity',
    'Tüm nadirlikler': 'All rarities', 'Unvan ara': 'Search titles', 'Kuşan': 'Equip', 'Çıkar': 'Unequip', 'Kuşanıldı': 'Equipped',
    'Kapat': 'Close', 'Koşul': 'Requirement', 'İlerleme': 'Progress', 'Durum': 'Status', 'Kazanıldı: {date}': 'Unlocked: {date}',
    'Kazanıldı': 'Unlocked', 'Henüz unvan kuşanmadın': 'No title equipped yet', 'Aşağıdan kazandığın bir unvanı seç.': 'Pick a title you have unlocked below.',
    'Eşleşen unvan yok': 'No matching titles', 'Aramayı ya da filtreleri değiştir.': 'Try another search or filter.', 'Filtreleri temizle': 'Clear filters',
    '{n}/{total} unvan': '{n}/{total} titles', 'Yeni unvan: {name}': 'New title: {name}', '{n} yeni unvan kazandın!': 'You unlocked {n} new titles!',
    'Gizli koşul': 'Hidden requirement', '{n} ders tamamla': 'Complete {n} lessons', '{n} Python dersi tamamla': 'Complete {n} Python lessons',
    '{n}. seviyeye ulaş': 'Reach level {n}', '{n} günlük seriye ulaş': 'Reach a {n}-day streak', '{n} farklı günde çalış': 'Study on {n} different days',
    'Toplam {n} saat çalış': 'Study for {n} hours in total', '{n} alıştırmayı doğru çöz': 'Solve {n} exercises correctly', '{n} mini oyun bitir': 'Finish {n} mini games',
    '{n} mini oyunu kusursuz bitir': 'Finish {n} mini games flawlessly', '{n} patron yen': 'Defeat {n} bosses', '{n} bölüm sınavı geç': 'Pass {n} chapter exams',
    '{n} gece çalıştırması yap (22:00–05:00)': 'Run code {n} times at night (22:00–05:00)', '{n} görev sandığı aç': 'Open {n} quest chests',
    '{n} günlük görev serisi yap': 'Reach a {n}-day quest streak', '{n} başarım aç': 'Unlock {n} achievements', '{n} unvan kazan': 'Earn {n} titles',
    'Dünya sıralamasında ilk 10’a gir': 'Reach the world top 10', 'Haftalık ligini birinci bitir': 'Finish a league week in first place',
    '1 Temmuz 2027’den önce başla ve {n} ders tamamla': 'Start before 1 July 2027 and complete {n} lessons',
    'Seviye {n} ödülü': 'Level {n} reward', 'Mağazadan satın alınır': 'Bought in the shop', 'Görev serisi ödülü': 'Quest reward', 'Lig ödülü': 'League reward', 'Başlangıç unvanı': 'Starter title',
  });
}

(function attachTitles(root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PyQuestTitles = api;
})(globalThis, (root) => {
  const CATEGORIES = { learning: 'Öğrenme', python: 'Python', programming: 'Programlama', consistency: 'İstikrar', challenge: 'Meydan Okuma', special: 'Özel' };
  const RARITIES = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic', 'limited'];
  const FOUNDING_UNTIL = '2027-06-30';

  // [id, ad, en, açıklama, enDesc, kategori, nadirlik, ölçüt, hedef]
  // Ölçüt 'default' | 'level-reward' | 'shop' | 'quest' | 'league' ise unvan eski yoldan gelir (hedef: seviye ya da fiyat).
  const DEFS = [
    ['rookie', 'Çaylak Kodcu', 'Rookie Coder', 'Her usta bir gün çaylaktı.', 'Every master was once a rookie.', 'python', 'common', 'default'],
    ['print', 'Print Ustası', 'Print Master', 'print() ile her şeyi çözer.', 'Solves everything with print().', 'python', 'common', 'level-reward', 2],
    ['indent', 'Indent Ninja', 'Indent Ninja', 'Dört boşluk, sıfır hata.', 'Four spaces, zero errors.', 'python', 'common', 'level-reward', 4],
    ['loop', 'Döngü Ustası', 'Loop Master', 'for ve while emrinde.', 'for and while at your command.', 'python', 'rare', 'level-reward', 7],
    ['list', 'Liste Lordu', 'List Lord', 'Köşeli parantezlerin hâkimi.', 'Ruler of square brackets.', 'python', 'rare', 'level-reward', 10],
    ['syntax', 'Syntax Sihirbazı', 'Syntax Sorcerer', 'SyntaxError ondan korkar.', 'SyntaxError fears this one.', 'python', 'epic', 'level-reward', 15],
    ['legend', 'Python Efsanesi', 'Python Legend', 'Yolun sonuna yaklaşanlara.', 'For those near the end of the road.', 'python', 'legendary', 'level-reward', 25],
    ['bug-hunter', 'Bug Avcısı', 'Bug Hunter', 'Hiçbir hata kaçamaz.', 'No bug escapes.', 'programming', 'common', 'shop', 150],
    ['night-owl', 'Gece Kuşu Geliştirici', 'Night Owl Developer', 'Gece 2, hâlâ kodluyor.', '2 a.m., still coding.', 'programming', 'rare', 'shop', 200],
    ['semicolon', 'Noktalı Virgül Kaçkını', 'Semicolon Escapee', 'Python sayesinde özgür.', 'Set free by Python.', 'programming', 'rare', 'shop', 250],
    ['recursion', 'Recursion Gezgini', 'Recursion Explorer', 'Recursion Gezgini olmak için önce Recursion Gezgini ol.', 'To become a Recursion Explorer, first become a Recursion Explorer.', 'programming', 'rare', 'shop', 350],
    ['error-whisperer', 'Hata Fısıldayan', 'Error Whisperer', 'Hata mesajlarını tek bakışta anlar.', 'Understands error messages at a glance.', 'programming', 'epic', 'shop', 600],
    ['oracle', 'Kod Kâhini', 'Code Oracle', 'Çıktıyı çalıştırmadan bilir.', 'Knows the output before running it.', 'programming', 'legendary', 'shop', 1200],
    ['streak-beast', 'Seri Canavarı', 'Streak Beast', 'Günlük görev serisini bozmayanlara.', 'For those who never break the quest streak.', 'consistency', 'epic', 'quest'],
    ['treasure', 'Hazine Avcısı', 'Treasure Hunter', 'Çok sayıda görev tamamlayanlara.', 'For completing lots of quests.', 'challenge', 'rare', 'quest'],
    ['weekly-champion', 'Haftanın Şampiyonu', 'Weekly Champion', 'Ligini haftanın birincisi olarak bitirenlere.', 'For finishing a week at the top of your league.', 'special', 'epic', 'league'],

    ['first-steps', 'İlk Adımlar', 'First Steps', 'Yolculuk tek bir dersle başlar.', 'The journey starts with one lesson.', 'learning', 'common', 'lessons', 1],
    ['curious-mind', 'Meraklı Zihin', 'Curious Mind', 'Bir sonraki dersi merak eder.', 'Always wonders what comes next.', 'learning', 'common', 'lessons', 5],
    ['knowledge-seeker', 'Bilgi Avcısı', 'Knowledge Seeker', 'Öğrenmenin peşini bırakmaz.', 'Never stops looking for more.', 'learning', 'uncommon', 'lessons', 20],
    ['dedicated-learner', 'Adanmış Öğrenci', 'Dedicated Learner', 'Düzenli emek, kalıcı bilgi.', 'Steady effort, lasting knowledge.', 'learning', 'uncommon', 'studyHours', 10],
    ['scholar', 'Âlim', 'Scholar', 'Sınavlarla kendini kanıtladı.', 'Proven through examination.', 'learning', 'rare', 'exams', 5],
    ['intellectual', 'Entelektüel', 'The Intellectual', 'Derinlemesine anlamayı seçer.', 'Chooses depth over speed.', 'learning', 'rare', 'exams', 10],
    ['grand-scholar', 'Büyük Âlim', 'Grand Scholar', 'Akademinin seçkinlerinden.', 'Among the academy’s finest.', 'learning', 'epic', 'level', 25],
    ['eternal-student', 'Ebedi Öğrenci', 'Eternal Student', 'Öğrenmenin sonu yoktur.', 'Learning has no finish line.', 'learning', 'epic', 'studyHours', 50],
    ['knowledge-master', 'Bilgi Ustası', 'Knowledge Master', 'Müfredatın büyük kısmına hâkim.', 'Commands most of the curriculum.', 'learning', 'legendary', 'lessons', 120],
    ['enlightened-mind', 'Aydınlanmış Zihin', 'Enlightened Mind', 'Tüm taşlar yerine oturdu.', 'Everything has fallen into place.', 'learning', 'mythic', 'exams', 19],

    ['py-apprentice', 'Python Çırağı', 'Python Apprentice', 'Piton yoluna ilk ciddi adım.', 'The first serious step on the Python path.', 'python', 'common', 'py', 10],
    ['py-explorer', 'Python Kâşifi', 'Python Explorer', 'Dilin köşelerini keşfediyor.', 'Exploring the corners of the language.', 'python', 'uncommon', 'py', 25],
    ['py-developer', 'Python Geliştiricisi', 'Python Developer', 'Artık gerçek programlar yazıyor.', 'Writes real programs now.', 'python', 'rare', 'py', 50],
    ['py-specialist', 'Python Uzmanı', 'Python Specialist', 'İleri konularda rahat.', 'At home in advanced topics.', 'python', 'rare', 'py', 75],
    ['py-master', 'Python Ustası', 'Python Master', 'Yüz dersin ustalığı.', 'The mastery of a hundred lessons.', 'python', 'epic', 'py', 100],
    ['py-virtuoso', 'Python Virtüözü', 'Python Virtuoso', 'Kodu müzik gibi akar.', 'Code that flows like music.', 'python', 'epic', 'py', 115],
    ['py-architect', 'Python Mimarı', 'Python Architect', 'Tüm Python müfredatını kurdu.', 'Has built through the whole Python curriculum.', 'python', 'legendary', 'py', 122],
    ['code-alchemist', 'Kod Simyacısı', 'Code Alchemist', 'Basit satırlardan altın üretir.', 'Turns plain lines into gold.', 'python', 'legendary', 'correct', 750],
    ['pythonic-one', 'Pythonik Olan', 'The Pythonic One', 'Güzel, açık, sade.', 'Beautiful, explicit, simple.', 'python', 'mythic', 'level', 60],

    ['code-explorer', 'Kod Kâşifi', 'Code Explorer', 'Çalıştırıp görmekten korkmaz.', 'Not afraid to run and see.', 'programming', 'common', 'correct', 10],
    ['code-craftsman', 'Kod Zanaatkârı', 'Code Craftsman', 'Her satırı özenle işler.', 'Shapes every line with care.', 'programming', 'uncommon', 'correct', 75],
    ['debugging-specialist', 'Hata Ayıklama Uzmanı', 'Debugging Specialist', 'Hatanın izini sürer.', 'Follows the trail of every bug.', 'programming', 'rare', 'games', 25],
    ['logic-master', 'Mantık Ustası', 'Logic Master', 'Doğru ile yanlışı ayırır.', 'Tells true from false.', 'programming', 'rare', 'perfect', 5],
    ['algorithmist', 'Algoritmacı', 'Algorithmist', 'Adımları düğüm düğüm kurar.', 'Builds solutions node by node.', 'programming', 'epic', 'perfect', 20],
    ['code-engineer', 'Kod Mühendisi', 'Code Engineer', 'Sağlam yapılar kurar.', 'Builds things that hold.', 'programming', 'epic', 'level', 20],
    ['software-architect', 'Yazılım Mimarı', 'Software Architect', 'Önce plan, sonra kod.', 'Plan first, code second.', 'programming', 'epic', 'level', 30],
    ['master-coder', 'Usta Kodlayıcı', 'Master Coder', 'Klavyesi ikinci dili.', 'The keyboard is a second language.', 'programming', 'legendary', 'level', 40],
    ['digital-architect', 'Dijital Mimar', 'Digital Architect', 'İki dilde de inşa eder.', 'Builds in more than one language.', 'programming', 'legendary', 'lessons', 130],
    ['compiler', 'Derleyici', 'The Compiler', 'Kodu zihninde çalıştırır.', 'Runs code in their head.', 'programming', 'mythic', 'correct', 1500],

    ['first-streak', 'İlk Seri', 'First Streak', 'Üç gün üst üste.', 'Three days in a row.', 'consistency', 'common', 'streak', 3],
    ['consistent-mind', 'İstikrarlı Zihin', 'Consistent Mind', 'Bir hafta hiç aksamadı.', 'A full week without a miss.', 'consistency', 'uncommon', 'streak', 7],
    ['daily-practitioner', 'Günlük Pratikçi', 'Daily Practitioner', 'Her gün biraz kod.', 'A little code every day.', 'consistency', 'uncommon', 'activeDays', 20],
    ['relentless-learner', 'Yılmaz Öğrenci', 'Relentless Learner', 'İki hafta kesintisiz.', 'Two unbroken weeks.', 'consistency', 'rare', 'streak', 14],
    ['unstoppable', 'Durdurulamaz', 'Unstoppable', 'Üç haftadır tempo düşmedi.', 'Three weeks at full pace.', 'consistency', 'rare', 'streak', 21],
    ['iron-discipline', 'Demir Disiplin', 'Iron Discipline', 'Otuz gün, sıfır mazeret.', 'Thirty days, zero excuses.', 'consistency', 'epic', 'streak', 30],
    ['persistent-soul', 'Sebatkâr Ruh', 'Persistent Soul', 'Altmış ayrı günde geri döndü.', 'Came back on sixty separate days.', 'consistency', 'epic', 'activeDays', 60],
    ['marathoner', 'Maratoncu', 'The Marathoner', 'Uzun mesafe koşucusu.', 'Runs the long distance.', 'consistency', 'legendary', 'streak', 60],
    ['never-give-up', 'Asla Pes Etme', 'Never Give Up', 'Yüz saatlik emek.', 'A hundred hours of work.', 'consistency', 'legendary', 'studyHours', 100],
    ['legendary-dedication', 'Efsanevi Adanmışlık', 'Legendary Dedication', 'Yüz gün üst üste.', 'A hundred days in a row.', 'consistency', 'mythic', 'streak', 100],

    ['challenger', 'Meydan Okuyan', 'The Challenger', 'Arenaya adım attı.', 'Stepped into the arena.', 'challenge', 'common', 'games', 5],
    ['problem-solver', 'Problem Çözücü', 'Problem Solver', 'Sorun görünce kolları sıvar.', 'Rolls up their sleeves at a problem.', 'challenge', 'common', 'correct', 25],
    ['challenge-hunter', 'Meydan Avcısı', 'Challenge Hunter', 'Elli meydan okuma geride.', 'Fifty challenges behind them.', 'challenge', 'uncommon', 'correct', 50],
    ['puzzle-breaker', 'Bulmaca Kıran', 'Puzzle Breaker', 'İlk patron bulmacasını kırdı.', 'Broke the first boss puzzle.', 'challenge', 'uncommon', 'bosses', 1],
    ['logic-hunter', 'Mantık Avcısı', 'Logic Hunter', 'Kusursuz oyunun peşinde.', 'Chasing the flawless game.', 'challenge', 'rare', 'perfect', 10],
    ['elite-solver', 'Seçkin Çözücü', 'Elite Solver', 'Yüz doğru çözüm.', 'A hundred correct solutions.', 'challenge', 'rare', 'correct', 100],
    ['critical-thinker', 'Eleştirel Düşünür', 'Critical Thinker', 'Cevaptan önce soruyu tartar.', 'Weighs the question before the answer.', 'challenge', 'epic', 'correct', 250],
    ['master-strategist', 'Usta Stratejist', 'Master Strategist', 'Üç patronu da hesapla devirdi.', 'Took down bosses by design.', 'challenge', 'epic', 'bosses', 3],
    ['impossible-conqueror', 'İmkânsızı Aşan', 'Impossible Conqueror', 'Aşılmaz denileni aştı.', 'Overcame the insurmountable.', 'challenge', 'legendary', 'bosses', 5],
    ['ultimate-solver', 'Nihai Çözücü', 'Ultimate Solver', 'Bin doğru çözüm.', 'A thousand correct solutions.', 'challenge', 'mythic', 'correct', 1000],

    ['founding-member', 'Kurucu Üye', 'Founding Member', 'PyQuest’in ilk döneminden.', 'Here since PyQuest’s first era.', 'special', 'limited', 'founding', 1],
    ['early-pioneer', 'Erken Öncü', 'Early Pioneer', 'İlk dönemde iz bıraktı.', 'Left a mark in the first era.', 'special', 'limited', 'founding', 25],
    ['veteran', 'PyQuest Kıdemlisi', 'PyQuest Veteran', 'Yüz günlük birikim.', 'A hundred days of experience.', 'special', 'legendary', 'activeDays', 100],
    ['community-legend', 'Topluluk Efsanesi', 'Community Legend', 'Dünyanın ilk onunda.', 'Among the world’s top ten.', 'special', 'legendary', 'topTen', 1],
    ['the-architect', 'Mimar', 'The Architect', 'Kimliğini unvan unvan inşa etti.', 'Built an identity title by title.', 'special', 'legendary', 'titles', 30],
    ['legendary-mind', 'Efsanevi Zihin', 'Legendary Mind', 'Ellinci seviyenin ışığı.', 'The light of level fifty.', 'special', 'mythic', 'level', 50],
    ['hidden-genius', 'Gizli Deha', 'Hidden Genius', 'Kimse bakmazken parlar.', 'Shines when nobody is watching.', 'special', 'epic', 'night', 25],
    ['chosen-one', 'Seçilmiş Kişi', 'The Chosen One', 'Her başarımın izinde.', 'Walks the path of every achievement.', 'special', 'mythic', 'achievements', 25],
    ['eternal-legend', 'Ebedi Efsane', 'Eternal Legend', 'Bir yıl boyunca her gün.', 'Every day for a year.', 'special', 'mythic', 'streak', 365],
    ['grandmaster', 'Büyük Usta', 'Grandmaster', 'Koleksiyonun zirvesi.', 'The summit of the collection.', 'special', 'mythic', 'titles', 50],
  ];

  const LEGACY = { default: 'default', 'level-reward': 'level', shop: 'shop', quest: 'quest', league: 'league' };
  const HIDDEN = new Set(['title-hidden-genius']);
  const ITEMS = DEFS.map(([id, name, en, desc, enDesc, category, rarity, how, value = 0], index) => {
    const source = LEGACY[how] || 'title';
    const item = {
      id: `title-${id}`, slot: 'title', name, en, desc, enDesc, category, rarity, source,
      price: source === 'shop' ? value : 0, priority: RARITIES.indexOf(rarity) * 1000 + index,
    };
    if (source === 'level') item.unlockLevel = value;
    if (source === 'title') { item.metric = how; item.target = value; }
    return item;
  });

  const REQUIREMENTS = {
    lessons: '{n} ders tamamla', py: '{n} Python dersi tamamla', level: '{n}. seviyeye ulaş', streak: '{n} günlük seriye ulaş',
    activeDays: '{n} farklı günde çalış', studyHours: 'Toplam {n} saat çalış', correct: '{n} alıştırmayı doğru çöz', games: '{n} mini oyun bitir',
    perfect: '{n} mini oyunu kusursuz bitir', bosses: '{n} patron yen', exams: '{n} bölüm sınavı geç', night: '{n} gece çalıştırması yap (22:00–05:00)',
    achievements: '{n} başarım aç', titles: '{n} unvan kazan', topTen: 'Dünya sıralamasında ilk 10’a gir', founding: '1 Temmuz 2027’den önce başla ve {n} ders tamamla',
  };
  const LEGACY_REQUIREMENTS = { default: 'Başlangıç unvanı', level: 'Seviye {n} ödülü', shop: 'Mağazadan satın alınır', quest: 'Görev serisi ödülü', league: 'Lig ödülü' };

  const tr = (text, vars) => (typeof root.t === 'function' ? root.t(text, vars) : text.replace(/\{(\w+)\}/g, (m, k) => (vars && k in vars ? vars[k] : m)));
  const requirementOf = (item) => (item.metric
    ? tr(REQUIREMENTS[item.metric], { n: item.target })
    : tr(LEGACY_REQUIREMENTS[item.source], { n: item.unlockLevel }));

  const num = (v) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Math.floor(Number(v)) : 0);
  // stats: ham ilerleme sayıları. founding ölçütü: dönem içinde başlayanın ders sayısı.
  const valueOf = (item, stats) => (item.metric === 'founding'
    ? (/^\d{4}-\d{2}-\d{2}$/.test(stats.startDate || '') && stats.startDate <= FOUNDING_UNTIL ? num(stats.lessons) : 0)
    : num(stats[item.metric]));

  // Hak edilen ama henüz sahip olunmayan unvanlar. 'titles' ölçütü yeni açılanları da sayar.
  function newlyEarned(stats, owns) {
    const earned = [];
    const has = new Set(ITEMS.filter((i) => i.source === 'title' && owns(i.id)).map((i) => i.id));
    let again = true;
    while (again) {
      again = false;
      for (const item of ITEMS) {
        if (!item.metric || has.has(item.id) || valueOf(item, { ...stats, titles: has.size }) < item.target) continue;
        has.add(item.id);
        earned.push(item);
        again = true;
      }
    }
    return earned;
  }

  const pure = { CATEGORIES, RARITIES, DEFS, ITEMS, FOUNDING_UNTIL, requirementOf, valueOf, newlyEarned, items: () => ITEMS };
  if (!root.document) return pure;

  // ---------- Tarayıcı ----------
  const Eco = () => root.PyQuestEconomy;
  const Cat = () => root.PyQuestCatalog;
  const read = (key, fallback) => {
    try { return JSON.parse(root.localStorage.getItem(key)) ?? fallback; } catch (_) { return fallback; }
  };

  // Yalnız uygulamanın kendi ilerleme kayıtlarından okur; ayrı bir sayaç tutmaz.
  function stats() {
    const done = [].concat(read('pyquest_done', [])).filter((id) => typeof LESSONS === 'undefined' || LESSONS.some((l) => l.id === id));
    const js = typeof LESSONS === 'undefined' ? new Set() : new Set(LESSONS.filter((l) => l.track === 'js').map((l) => l.id));
    const ach = root.PyQuestAchievements;
    const data = ach ? ach.normalize(read(ach.KEY, null)) : { counters: {}, bosses: [], best: {} };
    const xp = num(root.PyQuestApp?.xp?.() ?? root.localStorage.getItem('pyquest_xp'));
    return {
      lessons: new Set(done).size,
      py: new Set(done.filter((id) => !js.has(id))).size,
      level: Math.floor(xp / 200) + 1,
      streak: Math.max(num(data.best.streak), num(root.localStorage.getItem('pyquest_streak'))),
      activeDays: Object.values(read('pyquest_activity_v1', {})).filter((v) => num(v)).length,
      studyHours: Math.floor(num(root.localStorage.getItem('pyquest_study_seconds_v1')) / 3600),
      correct: data.counters.correct, games: data.counters.games, perfect: data.counters.perfect, night: data.counters.night,
      bosses: data.bosses.length,
      exams: Object.values(read('pyquest_exams_v1', {})).filter((e) => e?.passed).length,
      achievements: ach?.counts?.().unlocked,
      topTen: data.best.topTen,
      startDate: root.localStorage.getItem('pyquest_activity_start_v1'),
    };
  }

  const fresh = new Set(); // bu oturumda açılanlar: kartta açılma animasyonu
  let busy = false;
  function check() {
    if (busy || !Eco()) return [];
    busy = true;
    let granted = [];
    try {
      granted = newlyEarned(stats(), Eco().owns).filter((item) => Eco().grant(item.id, 'title'));
    } finally { busy = false; }
    granted.forEach((item) => fresh.add(item.id));
    if (granted.length) {
      const toast = (text) => { if (typeof Animator !== 'undefined') Animator.showToast(text); };
      if (granted.length > 3) toast(tr('{n} yeni unvan kazandın!', { n: granted.length }));
      else granted.forEach((item) => toast(tr('Yeni unvan: {name}', { name: Cat().nameOf(item) })));
      if (visible()) render();
    }
    return granted;
  }

  const owned = (item) => Cat().isAvailable(item, { level: stats().level, owns: Eco().owns });
  const equippedId = () => Eco().equipped('title');
  function equip(id) {
    const item = id ? Cat().get(id) : null;
    if (id && (!item || !owned(item))) return false;
    return Eco().equip('title', id, Boolean(item && (item.source === 'default' || item.unlockLevel)));
  }

  const el = (tag, className, text) => {
    const node = root.document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const button = (className, text, onClick) => {
    const node = el('button', className, text);
    node.type = 'button';
    node.addEventListener('click', onClick);
    return node;
  };
  const rarityName = (r) => (r === 'limited' ? tr('Özel seri') : tr(Cat().RARITY[r].name));
  const dateText = (iso) => (iso ? new Date(iso).toLocaleDateString(typeof LOCALE !== 'undefined' ? LOCALE : 'tr-TR') : '');

  // TitleIcon: nadirlik çerçevesi içinde amblem.
  function titleIcon(item, size = 32) {
    const node = el('span', `ttl-icon ttl-r-${item.rarity}`);
    node.style.setProperty('--cos-rarity', Cat().RARITY[item.rarity].color);
    node.style.setProperty('--ttl-size', `${size}px`);
    node.setAttribute('aria-hidden', 'true');
    node.innerHTML = root.PyQuestTitleIcons.svg(item.id, size);
    return node;
  }

  function card(item, has) {
    const worn = equippedId() === item.id;
    const node = button(`ttl-card ttl-r-${item.rarity}${has ? '' : ' is-locked'}${worn ? ' is-equipped' : ''}${fresh.has(item.id) ? ' is-new' : ''}`, undefined, () => preview(item.id));
    node.dataset.title = item.id;
    node.style.setProperty('--cos-rarity', Cat().RARITY[item.rarity].color);
    const text = el('span', 'ttl-card-text');
    text.append(el('strong', null, Cat().nameOf(item)), el('span', 'ttl-rarity', rarityName(item.rarity)));
    const status = el('span', 'ttl-status', worn ? tr('Kuşanıldı') : has ? tr('Kazanıldı') : HIDDEN.has(item.id) ? tr('Gizli koşul') : requirementOf(item));
    node.append(titleIcon(item, 32), text, status);
    return node;
  }

  // TitlePreview: ayrıntı, koşul, ilerleme ve kuşan/çıkar.
  async function preview(id) {
    const item = Cat().get(id);
    const has = owned(item);
    const worn = equippedId() === id;
    const body = el('div', 'ttl-preview');
    const facts = el('dl', 'ttl-facts');
    const fact = (label, value) => facts.append(el('dt', null, label), el('dd', null, value));
    fact(tr('Kategori'), tr(CATEGORIES[item.category]));
    fact(tr('Nadirlik'), rarityName(item.rarity));
    fact(tr('Koşul'), !has && HIDDEN.has(id) ? tr('Gizli koşul') : requirementOf(item));
    if (!has && item.metric && !HIDDEN.has(id) && item.target > 1) {
      const values = stats();
      values.titles = ITEMS.filter((i) => i.source === 'title' && Eco().owns(i.id)).length;
      fact(tr('İlerleme'), `${Math.min(valueOf(item, values), item.target)} / ${item.target}`);
    }
    const when = Eco().acquiredAt(id);
    fact(tr('Durum'), has ? (when ? tr('Kazanıldı: {date}', { date: dateText(when) }) : tr('Kazanıldı')) : tr('Kilitli'));
    body.append(titleIcon(item, 96), el('p', null, Cat().descOf(item)), facts);
    const actions = [{ label: tr('Kapat'), value: 'close', kind: 'ghost' }];
    if (has) actions.push({ label: tr(worn ? 'Çıkar' : 'Kuşan'), value: worn ? 'off' : 'on', kind: 'primary' });
    const choice = await root.PyQuestUI.modal({ title: Cat().nameOf(item), body, actions, className: 'ttl-modal' });
    if (choice === 'on' || choice === 'off') {
      equip(choice === 'on' ? id : null);
      render();
      root.document.querySelector(`#titles-root [data-title="${id}"]`)?.focus();
    }
  }

  // EquippedTitle: koleksiyonun üstündeki aktif unvan paneli.
  function equippedPanel() {
    const item = Cat().get(equippedId());
    const panel = el('section', 'ttl-equipped');
    const text = el('div', 'ttl-card-text');
    if (item) {
      panel.style.setProperty('--cos-rarity', Cat().RARITY[item.rarity].color);
      text.append(el('strong', null, Cat().nameOf(item)), el('span', 'ttl-rarity', rarityName(item.rarity)), el('span', 'ttl-status', Cat().descOf(item)));
      panel.append(titleIcon(item, 48), text, button('duo-btn duo-ghost small-btn', tr('Çıkar'), () => { equip(null); render(); }));
    } else {
      text.append(el('strong', null, tr('Henüz unvan kuşanmadın')), el('span', 'ttl-status', tr('Aşağıdan kazandığın bir unvanı seç.')));
      panel.append(text);
    }
    return panel;
  }

  const view = { category: 'all', rarity: 'all', status: 'all', query: '' };
  const host = () => root.document.getElementById('titles-root');
  const visible = () => Boolean(host()?.closest('.view.active'));

  // TitleCollection
  function fill(grid, counter) {
    const level = stats().level;
    const has = (item) => Cat().isAvailable(item, { level, owns: Eco().owns });
    const query = view.query.trim().toLocaleLowerCase('tr');
    const list = ITEMS.filter((item) => (view.category === 'all' || item.category === view.category)
      && (view.rarity === 'all' || item.rarity === view.rarity)
      && (view.status === 'all' || has(item) === (view.status === 'owned'))
      && (!query || `${Cat().nameOf(item)} ${Cat().descOf(item)}`.toLocaleLowerCase('tr').includes(query)))
      .sort((a, b) => has(b) - has(a) || a.priority - b.priority);
    counter.textContent = tr('{n}/{total} unvan', { n: ITEMS.filter(has).length, total: ITEMS.length });
    grid.replaceChildren(...list.map((item) => card(item, has(item))));
    if (!list.length) {
      grid.append(root.PyQuestUI.emptyState({
        icon: '', title: tr('Eşleşen unvan yok'), text: tr('Aramayı ya da filtreleri değiştir.'), actionLabel: tr('Filtreleri temizle'),
        onAction: () => { Object.assign(view, { category: 'all', rarity: 'all', status: 'all', query: '' }); render(); },
      }));
    }
  }

  function render() {
    const box = host();
    if (!box) return;
    const grid = el('div', 'ttl-grid');
    const counter = el('span', 'ttl-count');
    const bar = el('div', 'ttl-toolbar');
    const search = el('input', 'ttl-search');
    search.type = 'search';
    search.value = view.query;
    search.placeholder = tr('Unvan ara');
    search.setAttribute('aria-label', tr('Unvan ara'));
    search.addEventListener('input', () => { view.query = search.value; fill(grid, counter); });
    const select = (key, label, options) => {
      const node = el('select', 'ttl-select');
      node.setAttribute('aria-label', label);
      options.forEach(([value, text]) => node.append(new Option(text, value, false, view[key] === value)));
      node.addEventListener('change', () => { view[key] = node.value; fill(grid, counter); });
      return node;
    };
    bar.append(search,
      select('category', tr('Kategori'), [['all', `${tr('Kategori')}: ${tr('Tümü')}`], ...Object.entries(CATEGORIES).map(([k, v]) => [k, tr(v)])]),
      select('rarity', tr('Nadirlik'), [['all', tr('Tüm nadirlikler')], ...RARITIES.map((r) => [r, rarityName(r)])]),
      select('status', tr('Durum'), [['all', `${tr('Durum')}: ${tr('Tümü')}`], ['owned', tr('Kazanılan')], ['locked', tr('Kilitli')]]),
      counter);
    box.replaceChildren(equippedPanel(), bar, grid);
    fill(grid, counter);
  }

  let started = false;
  function init() {
    if (started) return;
    started = true;
    ['exercise', 'review', 'code-run', 'game-finished', 'boss-defeated', 'xp', 'lesson-complete', 'achievement', 'hub-state', 'economy']
      .forEach((name) => root.addEventListener(`pyquest:${name}`, () => check()));
    check();
  }

  return { ...pure, init, check, stats, equip, render, preview, titleIcon, open: () => root.PyQuestApp?.switchView('titles') };
});
