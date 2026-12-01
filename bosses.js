// Patron Savaşları: bölüm konularına bağlı patronlar, soru turları ve kodla final saldırısı.
// Saf mantık (veri, hasar/can hesabı, kilit, kayıt) node'da require edilebilir; arayüz yalnız tarayıcıda çalışır.
// Kayıt: localStorage 'pyquest_bosses_v1' = { [bossId]: { wins, bestLives, bestSeconds } }.
if (typeof EN === 'object') Object.assign(EN, {
  'Patron Savaşları': 'Boss Battles',
  'Bölümleri bitir, patronları yen. Doğru cevap patrona vurur, yanlış cevap can götürür; son darbeyi kodla indirirsin.': 'Finish chapters, defeat bosses. Right answers hit the boss, wrong ones cost a life; you land the final blow with code.',
  'Döngü Zindanı': 'Loop Dungeon', 'Fonksiyon Kalesi': 'Function Castle', 'Veri Yapıları Labirenti': 'Data Structure Labyrinth',
  'OOP Krallığı': 'OOP Kingdom', 'Hata Ejderi': 'Error Dragon',
  'Sonsuz döngülerin içinde bekleyen bir iskelet.': 'A skeleton waiting inside endless loops.',
  'Her kapısı bir fonksiyon çağrısıyla açılan kale.': 'A castle where every gate opens with a function call.',
  'Listeler, sözlükler ve kuyruklardan örülmüş bir labirent.': 'A maze woven from lists, dicts and queues.',
  'Sınıfların ve nesnelerin hüküm sürdüğü krallık.': 'A kingdom ruled by classes and objects.',
  'Yakalanmamış her hatadan güç alan ejder.': 'A dragon fed by every uncaught exception.',
  'Kilitli': 'Locked', '{n} ders kaldı': '{n} lessons left', 'Yenildi': 'Defeated', 'Hazır': 'Ready',
  'Savaşa gir': 'Enter battle', 'Yeniden savaş': 'Fight again', 'Bölümler: {list}': 'Chapters: {list}',
  'İlk zafer ödülü: {xp} XP + {coins} PyCoin': 'First victory reward: {xp} XP + {coins} PyCoin',
  'En iyi: {lives} can · {time}': 'Best: {lives} lives · {time}',
  'Tur {n} / {total}': 'Round {n} / {total}', 'Final saldırısı': 'Final attack',
  'Patron canı': 'Boss health', 'Canların: {n} / {max}': 'Your lives: {n} / {max}',
  'Geri çekil': 'Retreat', 'Savaştan çekilmek istiyor musun?': 'Retreat from battle?',
  'Bu savaştaki ilerlemen kaybolur.': 'Your progress in this battle will be lost.',
  'Çekil': 'Retreat', 'Savaşa devam': 'Keep fighting', 'Sıradaki tur': 'Next round', 'Final saldırısına geç': 'Go to the final attack',
  'Son darbe: kodun beklenen çıktıyı üretirse patron düşer. Yanlışsa bir can kaybedersin.': 'Final blow: if your code prints the expected output, the boss falls. If not, you lose a life.',
  'Beklenen çıktı': 'Expected output', 'Saldır (kodu çalıştır)': 'Attack (run code)', 'Çalışıyor...': 'Running...',
  'Kodunu buraya yaz': 'Write your code here', 'Kod düzenleyici': 'Code editor',
  'Kodunda şunlar olmalı: {list}': 'Your code must contain: {list}',
  'Çıktı beklenenle aynı değil.': 'The output does not match the expected one.',
  'Zafer!': 'Victory!', 'Yenilgi': 'Defeat', '{boss} yenildi.': '{boss} has been defeated.',
  'Kalan can: {lives} · Süre: {time}': 'Lives left: {lives} · Time: {time}',
  '+{xp} XP ve +{coins} PyCoin kazandın.': 'You earned +{xp} XP and +{coins} PyCoin.',
  'Yeni eşya: {name}': 'New item: {name}',
  'Bu patronu daha önce yendin; tekrar zaferler ödül vermez ama rekorun güncellenir.': 'You have beaten this boss before; repeat wins give no reward, but your record is updated.',
  'Yeni rekor!': 'New record!',
  'Canların bitti. Zorlandığın dersleri tekrar et ve yeniden dene.': 'You ran out of lives. Review the lessons you struggled with and try again.',
  'Patronlara dön': 'Back to bosses', 'Tekrar dene': 'Try again', 'Kodun çalıştırılamadı.': 'Your code could not run.',
  'Bu patronun soruları hazırlanamadı.': 'Questions for this boss could not be prepared.',
  'Kurallar': 'Rules', 'Bağlı bölüm': 'Linked chapter', 'İlk zafer ödülü': 'First victory reward', 'Rekorun': 'Your record',
  '{n} soru turu: her doğru cevap patrona {dmg} hasar verir.': '{n} question rounds: every right answer deals {dmg} damage.',
  'Yanlış cevap bir can götürür; {n} canın var.': 'A wrong answer costs a life; you have {n} lives.',
  'Son darbe bir kod görevi: kodun beklenen çıktıyı üretirse patron düşer.': 'The final blow is a code task: if your code prints the expected output, the boss falls.',
  'Kısayollar: kod düzenleyicide Tab 4 boşluk ekler, Ctrl + Enter saldırır.': 'Shortcuts: Tab inserts 4 spaces in the editor, Ctrl + Enter attacks.',
  'Patron canı: {hp}': 'Boss health: {hp}', 'Can': 'Lives', 'Tur': 'Round', 'Final': 'Final',
  'Patronun bölümündeki dersleri tekrar et: {list}': 'Review the lessons of this boss’s chapter: {list}',
});

(function attachBosses(root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PyQuestBosses = api;
})(globalThis, (root) => {
  const KEY = 'pyquest_bosses_v1';
  const MAX_LIVES = 3;
  const ROUNDS = 6;
  const QUIZ_SHARE = 0.7; // soruların toplam hasarı; kalan can final saldırısında biter

  // Kod görevleri: { prompt, en, starter, expected, need }. Çözümler tests/bosses.test.js'te Python ile doğrulanır.
  const BOSSES = [
    {
      id: 'loop-dungeon', glyph: '\u{1F480}', name: 'Döngü Zindanı', desc: 'Sonsuz döngülerin içinde bekleyen bir iskelet.',
      chapters: ['intermediate'], focus: [7, 20, 8, 21, 9, 22, 23], hp: 100, xp: 150, coins: 50, item: 'title-loop',
      tasks: [
        {
          prompt: 'for döngüsüyle 1\'den 5\'e kadar (5 dahil) sayıların karelerinin toplamını hesapla ve yazdır.',
          en: 'Use a for loop to add up the squares of the numbers 1 to 5 (inclusive) and print the total.',
          starter: 'total = 0\n', expected: '55', need: ['for'],
          solution: 'total = 0\nfor i in range(1, 6):\n    total += i * i\nprint(total)',
        },
        {
          prompt: 'while döngüsüyle 10\'dan başlayıp 2\'şer azalarak 10, 8, 6, 4, 2 sayılarını alt alta yazdır.',
          en: 'Use a while loop to print 10, 8, 6, 4, 2 on separate lines, counting down by 2.',
          starter: 'n = 10\n', expected: '10\n8\n6\n4\n2', need: ['while'],
          solution: 'n = 10\nwhile n > 0:\n    print(n)\n    n -= 2',
        },
      ],
    },
    {
      id: 'function-castle', glyph: '\u{1F3F0}', name: 'Fonksiyon Kalesi', desc: 'Her kapısı bir fonksiyon çağrısıyla açılan kale.',
      chapters: ['functions-pro'], hp: 120, xp: 200, coins: 75, item: 'avatar-wizard',
      tasks: [
        {
          prompt: '*args ile istediği kadar sayı alan ve toplamını döndüren add fonksiyonunu yaz; print(add(1, 2, 3, 4)) yazdır.',
          en: 'Write an add function that takes any number of values with *args and returns their sum; print add(1, 2, 3, 4).',
          starter: 'def add(*args):\n    pass\n\nprint(add(1, 2, 3, 4))\n', expected: '10', need: ['def', '*', 'return'],
          solution: 'def add(*args):\n    total = 0\n    for n in args:\n        total += n\n    return total\n\nprint(add(1, 2, 3, 4))',
        },
        {
          prompt: 'Kendini çağıran (özyinelemeli) factorial(n) fonksiyonunu yaz ve print(factorial(5)) yazdır.',
          en: 'Write a recursive factorial(n) function that calls itself and print factorial(5).',
          starter: 'def factorial(n):\n    pass\n\nprint(factorial(5))\n', expected: '120', need: ['def', 'return'],
          solution: 'def factorial(n):\n    if n <= 1:\n        return 1\n    return n * factorial(n - 1)\n\nprint(factorial(5))',
        },
      ],
    },
    {
      id: 'data-labyrinth', glyph: '\u{1F300}', name: 'Veri Yapıları Labirenti', desc: 'Listeler, sözlükler ve kuyruklardan örülmüş bir labirent.',
      chapters: ['data-pro'], hp: 120, xp: 200, coins: 75, item: 'title-list',
      tasks: [
        {
          prompt: 'collections.Counter ile words listesindeki en sık kelimeyi ve kaç kez geçtiğini aralarında boşlukla yazdır.',
          en: 'Use collections.Counter to print the most common word in the words list and its count, separated by a space.',
          starter: 'from collections import Counter\nwords = "apple pear apple cherry apple pear".split()\n',
          expected: 'apple 3', need: ['Counter('],
          solution: 'from collections import Counter\nwords = "apple pear apple cherry apple pear".split()\nword, count = Counter(words).most_common(1)[0]\nprint(word, count)',
        },
        {
          prompt: 'collections.deque ile [1, 2, 3, 4, 5] dizisini 2 adım sağa döndür ve list() ile liste olarak yazdır.',
          en: 'Use collections.deque to rotate [1, 2, 3, 4, 5] two steps to the right and print it as a list with list().',
          starter: 'from collections import deque\n', expected: '[4, 5, 1, 2, 3]', need: ['deque(', '.rotate'],
          solution: 'from collections import deque\nq = deque([1, 2, 3, 4, 5])\nq.rotate(2)\nprint(list(q))',
        },
      ],
    },
    {
      id: 'oop-kingdom', glyph: '\u{1F451}', name: 'OOP Krallığı', desc: 'Sınıfların ve nesnelerin hüküm sürdüğü krallık.',
      chapters: ['oop-pro'], hp: 140, xp: 250, coins: 100, item: 'frame-matrix',
      tasks: [
        {
          prompt: 'Kenar uzunluğunu __init__ ile saklayan Square sınıfı yaz; area() metodu alanı döndürsün. print(Square(4).area()) yazdır.',
          en: 'Write a Square class that stores its side in __init__ and has an area() method that returns the area. Print Square(4).area().',
          starter: 'class Square:\n    pass\n\nprint(Square(4).area())\n', expected: '16', need: ['class', '__init__', 'def area'],
          solution: 'class Square:\n    def __init__(self, side):\n        self.side = side\n\n    def area(self):\n        return self.side * self.side\n\nprint(Square(4).area())',
        },
        {
          prompt: 'x ve y saklayan Point sınıfına __str__ ekle; print(Point(2, 3)) çıktısı (2, 3) olsun.',
          en: 'Add __str__ to a Point class that stores x and y so that print(Point(2, 3)) shows (2, 3).',
          starter: 'class Point:\n    def __init__(self, x, y):\n        self.x = x\n        self.y = y\n\nprint(Point(2, 3))\n',
          expected: '(2, 3)', need: ['__str__', 'return'],
          solution: 'class Point:\n    def __init__(self, x, y):\n        self.x = x\n        self.y = y\n\n    def __str__(self):\n        return f"({self.x}, {self.y})"\n\nprint(Point(2, 3))',
        },
      ],
    },
    {
      id: 'error-dragon', glyph: '\u{1F409}', name: 'Hata Ejderi', desc: 'Yakalanmamış her hatadan güç alan ejder.',
      chapters: ['errors-pro'], hp: 160, xp: 300, coins: 150, item: 'avatar-dragon',
      tasks: [
        {
          prompt: 'values listesindeki her öğeyi int() ile çevir; çevrilemeyenleri try/except ValueError ile atla ve toplamı yazdır.',
          en: 'Convert every item of values with int(); skip the ones that fail using try/except ValueError and print the total.',
          starter: 'values = ["4", "x", "6", "?", "10"]\ntotal = 0\n', expected: '20', need: ['try', 'except', 'ValueError'],
          solution: 'values = ["4", "x", "6", "?", "10"]\ntotal = 0\nfor v in values:\n    try:\n        total += int(v)\n    except ValueError:\n        pass\nprint(total)',
        },
        {
          prompt: 'check_age(age) negatif yaşta raise ile ValueError fırlatsın. check_age(-5) çağrısını try/except ile yakala ve print(type(error).__name__) yazdır.',
          en: 'Make check_age(age) raise ValueError for a negative age. Catch check_age(-5) with try/except and print(type(error).__name__).',
          starter: 'def check_age(age):\n    pass\n', expected: 'ValueError', need: ['raise', 'except'],
          solution: 'def check_age(age):\n    if age < 0:\n        raise ValueError("negative age")\n    return age\n\ntry:\n    check_age(-5)\nexcept ValueError as error:\n    print(type(error).__name__)',
        },
      ],
    },
  ];

  // ---------- Saf mantık ----------
  const byId = (id) => BOSSES.find((boss) => boss.id === id) || null;

  // Kilit: bağlı bölümlerin tüm dersleri tamamlanmalı. Bölüm müfredatta yoksa total 0 ve kilitli kalır.
  function progressFor(boss, lessons, done) {
    const list = lessons.filter((lesson) => boss.chapters.includes(lesson.chapter));
    const finished = list.filter((lesson) => done.has(lesson.id)).length;
    return { total: list.length, done: finished, remaining: list.length - finished, unlocked: list.length > 0 && finished === list.length };
  }

  // Soru havuzu: odak dersleri (varsa) yoksa bölümün tüm dersleri.
  function questionLessons(boss, lessons) {
    const list = lessons.filter((lesson) => boss.chapters.includes(lesson.chapter));
    const focused = boss.focus ? list.filter((lesson) => boss.focus.includes(lesson.id)) : [];
    return focused.length ? focused : list;
  }

  const hitDamage = (boss, rounds = ROUNDS) => Math.floor((boss.hp * QUIZ_SHARE) / Math.max(1, rounds));

  function newBattle(boss, rounds = ROUNDS) {
    return { bossId: boss.id, maxHp: boss.hp, hp: boss.hp, lives: MAX_LIVES, round: 0, rounds, phase: rounds > 0 ? 'quiz' : 'final', result: null };
  }

  // Soru turu: doğru -> hasar (soru turları patronu öldürmez), yanlış -> bir can. Can biterse yenilgi.
  function answer(state, correct, boss) {
    if (state.result || state.phase !== 'quiz') return state;
    const next = { ...state, round: state.round + 1 };
    if (correct) next.hp = Math.max(1, state.hp - hitDamage(boss, state.rounds));
    else next.lives = state.lives - 1;
    if (next.lives <= 0) { next.lives = 0; next.result = 'lost'; next.phase = 'over'; } else if (next.round >= state.rounds) next.phase = 'final';
    return next;
  }

  // Final saldırısı: çalışan doğru kod patronun kalan canını bitirir; yanlışsa bir can gider ve yeniden denenir.
  function finalAttack(state, ok) {
    if (state.result || state.phase !== 'final') return state;
    if (ok) return { ...state, hp: 0, result: 'won', phase: 'over' };
    const lives = state.lives - 1;
    return lives <= 0 ? { ...state, lives: 0, result: 'lost', phase: 'over' } : { ...state, lives };
  }

  function normalizeStore(raw) {
    const out = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    BOSSES.forEach(({ id }) => {
      const r = raw[id];
      if (!r || typeof r !== 'object') return;
      const int = (v, min, max) => (Number.isFinite(Number(v)) ? Math.min(max, Math.max(min, Math.floor(Number(v)))) : min);
      const wins = int(r.wins, 0, 1e6);
      if (wins > 0) out[id] = { wins, bestLives: int(r.bestLives, 0, MAX_LIVES), bestSeconds: int(r.bestSeconds, 0, 1e7) };
    });
    return out;
  }

  // Zafer kaydı: firstTime yalnız ilk zaferde true; ödül buna bağlı (tekrar zaferde ödül yok).
  function recordWin(store, bossId, lives, seconds) {
    const before = store[bossId];
    const sec = Math.max(0, Math.floor(seconds));
    const firstTime = !before;
    const record = before
      ? { wins: before.wins + 1, bestLives: Math.max(before.bestLives, lives), bestSeconds: Math.min(before.bestSeconds || sec, sec) }
      : { wins: 1, bestLives: lives, bestSeconds: sec };
    const improved = !before || lives > before.bestLives || sec < before.bestSeconds;
    return { store: { ...store, [bossId]: record }, firstTime, improved };
  }

  const rewardFor = (boss, firstTime) => (firstTime ? { xp: boss.xp, coins: boss.coins, item: boss.item || null } : { xp: 0, coins: 0, item: null });

  const formatTime = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

  const api = { KEY, MAX_LIVES, ROUNDS, BOSSES, byId, progressFor, questionLessons, hitDamage, newBattle, answer, finalAttack, normalizeStore, recordWin, rewardFor, formatTime };
  if (typeof document === 'undefined') return api;

  // ---------- Arayüz ----------
  const tx = (text, vars) => (typeof root.t === 'function' ? root.t(text, vars) : text);
  const isEn = () => typeof LANG !== 'undefined' && LANG === 'en';
  const UI = () => root.PyQuestUI;
  const el = (tag, cls, text) => UI().el(tag, cls, text);
  const sfx = () => (typeof SoundFX !== 'undefined' ? SoundFX : null);
  const anim = () => (typeof Animator !== 'undefined' ? Animator : null);
  const lessons = () => (typeof LESSONS !== 'undefined' ? LESSONS : []);
  const done = () => (typeof completedIds !== 'undefined' ? completedIds : new Set());
  const chapterTitle = (id) => {
    const chapter = (typeof CHAPTERS !== 'undefined' ? CHAPTERS : []).find((c) => c.id === id);
    return chapter ? chapter.title.replace(/^[^:]+: /, '') : id;
  };

  function readStore() {
    try { return normalizeStore(JSON.parse(root.localStorage.getItem(KEY))); } catch (_) { return {}; }
  }
  const writeStore = (store) => { try { root.localStorage.setItem(KEY, JSON.stringify(store)); } catch (_) { /* depolama doluysa kayıt atlanır */ } };

  let battle = null; // { boss, state, questions, startedAt }

  const hostEl = () => document.getElementById('bosses-root');

  function render() {
    const host = hostEl();
    if (!host) return;
    battle = null;
    host.innerHTML = '';
    host.classList.add('boss-root');
    const head = el('header', 'boss-head');
    head.append(el('h2', '', tx('Patron Savaşları')), el('p', 'boss-sub', tx('Bölümleri bitir, patronları yen. Doğru cevap patrona vurur, yanlış cevap can götürür; son darbeyi kodla indirirsin.')));
    const grid = el('div', 'boss-grid');
    const store = readStore();
    BOSSES.forEach((boss) => grid.appendChild(bossCard(boss, store[boss.id])));
    host.append(head, grid);
  }

  function bossCard(boss, record) {
    const progress = progressFor(boss, lessons(), done());
    const card = el('article', `boss-card${progress.unlocked ? '' : ' locked'}${record ? ' defeated' : ''}`);
    const glyph = el('div', 'boss-glyph', boss.glyph);
    glyph.setAttribute('aria-hidden', 'true');
    const status = record ? tx('Yenildi') : progress.unlocked ? tx('Hazır') : tx('Kilitli');
    const chip = el('span', `boss-chip${record ? ' won' : progress.unlocked ? ' ready' : ''}`, status);
    const body = el('div', 'boss-card-body');
    body.append(el('h3', '', tx(boss.name)), el('p', 'boss-desc', tx(boss.desc)),
      el('p', 'boss-meta', tx('Bölümler: {list}', { list: boss.chapters.map(chapterTitle).join(', ') })));
    if (!progress.unlocked) {
      const bar = el('div', 'boss-progress');
      bar.setAttribute('role', 'progressbar');
      bar.setAttribute('aria-valuemin', '0');
      bar.setAttribute('aria-valuemax', String(progress.total));
      bar.setAttribute('aria-valuenow', String(progress.done));
      bar.setAttribute('aria-label', tx('{n} ders kaldı', { n: progress.remaining }));
      const fill = el('div');
      fill.style.transform = `scaleX(${progress.total ? progress.done / progress.total : 0})`;
      bar.appendChild(fill);
      body.append(bar, el('p', 'boss-meta', tx('{n} ders kaldı', { n: progress.remaining })));
    }
    if (record) body.appendChild(el('p', 'boss-meta', tx('En iyi: {lives} can · {time}', { lives: record.bestLives, time: formatTime(record.bestSeconds) })));
    else {
      const reward = el('p', 'boss-reward');
      reward.append(el('span', '', tx('İlk zafer ödülü: {xp} XP + {coins} PyCoin', { xp: boss.xp, coins: boss.xp + boss.coins })), coinIcon());
      body.appendChild(reward);
    }
    card.append(chip, glyph, body);
    if (progress.unlocked) {
      const button = el('button', `duo-btn small-btn ${record ? 'duo-ghost' : 'duo-cyan'}`, tx(record ? 'Yeniden savaş' : 'Savaşa gir'));
      button.type = 'button';
      button.addEventListener('click', () => showIntro(boss.id));
      card.appendChild(button);
    }
    return card;
  }

  function coinIcon() {
    const coin = el('span', 'pq-coin');
    coin.setAttribute('aria-hidden', 'true');
    return coin;
  }

  const views = () => root.PyQuestGames && root.PyQuestGames.views;

  // Başlangıç ekranı: patron, bağlı bölüm, kurallar, ödül/rekor, büyük "Savaşa gir".
  function showIntro(bossId) {
    const boss = byId(bossId);
    const host = hostEl();
    const v = views();
    if (!boss || !host || !progressFor(boss, lessons(), done()).unlocked) return;
    if (!v) { startBattle(bossId); return; }
    battle = null;
    const record = readStore()[boss.id];
    const chapterBlock = el('div', 'game-block');
    chapterBlock.appendChild(el('h3', 'game-block-title', tx('Bağlı bölüm')));
    chapterBlock.appendChild(v.ruleList(boss.chapters.map((c) => ['book', chapterTitle(c)])));
    const rewardRow = el('p', 'boss-reward');
    if (record) rewardRow.append(el('span', '', tx('En iyi: {lives} can · {time}', { lives: record.bestLives, time: formatTime(record.bestSeconds) })));
    else rewardRow.append(el('span', '', tx('{xp} XP + {coins} PyCoin', { xp: boss.xp, coins: boss.xp + boss.coins })), coinIcon());
    chapterBlock.appendChild(el('h3', 'game-block-title', tx(record ? 'Rekorun' : 'İlk zafer ödülü')));
    chapterBlock.appendChild(rewardRow);
    host.innerHTML = '';
    const card = v.introCard({
      art: v.art(null, boss.glyph),
      kicker: tx('Patron Savaşları'),
      title: tx(boss.name),
      desc: tx(boss.desc),
      howTitle: tx('Kurallar'),
      howTo: [
        tx('{n} soru turu: her doğru cevap patrona {dmg} hasar verir.', { n: ROUNDS, dmg: hitDamage(boss) }),
        tx('Yanlış cevap bir can götürür; {n} canın var.', { n: MAX_LIVES }),
        tx('Son darbe bir kod görevi: kodun beklenen çıktıyı üretirse patron düşer.'),
      ],
      blocks: [chapterBlock],
      stats: [
        { label: tx('Patron canı'), value: boss.hp, iconName: 'heart' },
        { label: tx('Can'), value: MAX_LIVES, iconName: 'shield' },
        { label: tx('Tur'), value: `${ROUNDS} + ${tx('Final')}`, iconName: 'list' },
      ],
      keys: tx('Kısayollar: kod düzenleyicide Tab 4 boşluk ekler, Ctrl + Enter saldırır.'),
      startLabel: tx(record ? 'Yeniden savaş' : 'Savaşa gir'),
      onStart: () => startBattle(boss.id),
      backLabel: tx('Patronlara dön'),
      onBack: render,
    });
    host.appendChild(card);
    card.querySelector('.game-start-btn')?.focus();
  }

  function startBattle(bossId) {
    const boss = byId(bossId);
    const host = hostEl();
    if (!boss || !host || !progressFor(boss, lessons(), done()).unlocked) return;
    let questions = [];
    try { questions = root.PyQuestPractice.examQuestions(questionLessons(boss, lessons()), Math.random, ROUNDS); } catch (error) { console.error(error); }
    if (!questions.length) {
      anim()?.showToast(tx('Bu patronun soruları hazırlanamadı.'), 'error', 'alert');
      return;
    }
    const tasks = boss.tasks;
    battle = { boss, state: newBattle(boss, questions.length), questions, task: tasks[Math.floor(Math.random() * tasks.length)], startedAt: Date.now() };
    host.innerHTML = '';
    const arena = el('section', 'boss-arena');
    arena.setAttribute('aria-label', tx(boss.name));
    const top = el('div', 'boss-arena-top game-top');
    const v = views();
    const onRetreat = () => leaveBattle().then((ok) => { if (ok) render(); });
    const retreat = v ? v.button(tx('Geri çekil'), 'duo-ghost', onRetreat, 'arrowLeft') : el('button', 'duo-btn duo-ghost small-btn', tx('Geri çekil'));
    retreat.type = 'button';
    if (!v) retreat.addEventListener('click', onRetreat);
    const title = el('div', 'game-top-title');
    title.appendChild(el('h2', 'game-title', tx(boss.name)));
    const round = el('div', 'game-stat');
    round.append(el('span', 'game-stat-label', tx('Tur')), el('strong', 'game-stat-value boss-round'));
    const stats = el('div', 'game-stats');
    stats.appendChild(round);
    top.append(retreat, title, stats);

    const foe = el('div', 'boss-foe');
    const glyph = el('div', 'boss-glyph big', boss.glyph);
    glyph.setAttribute('aria-hidden', 'true');
    const hpWrap = el('div', 'boss-hp');
    hpWrap.setAttribute('role', 'progressbar');
    hpWrap.setAttribute('aria-label', tx('Patron canı'));
    hpWrap.setAttribute('aria-valuemin', '0');
    hpWrap.setAttribute('aria-valuemax', String(boss.hp));
    hpWrap.appendChild(el('div', 'boss-hp-fill'));
    const hpText = el('span', 'boss-hp-text');
    const name = el('h3', '', tx(boss.name));
    foe.append(glyph, el('div', 'boss-foe-info'));
    foe.lastChild.append(name, hpWrap, hpText);
    const lives = el('p', 'boss-lives');
    lives.setAttribute('aria-live', 'polite');
    const stage = el('div', 'boss-stage');
    stage.id = 'boss-stage';
    arena.append(top, foe, lives, stage);
    host.appendChild(arena);
    updateHud();
    nextRound();
  }

  function updateHud(hit) {
    const host = hostEl();
    if (!battle || !host) return;
    const { state, boss } = battle;
    const fill = host.querySelector('.boss-hp-fill');
    const bar = host.querySelector('.boss-hp');
    fill.style.transform = `scaleX(${state.hp / state.maxHp})`;
    bar.setAttribute('aria-valuenow', String(state.hp));
    host.querySelector('.boss-hp-text').textContent = `${state.hp} / ${state.maxHp}`;
    const hearts = host.querySelector('.boss-lives');
    hearts.textContent = '';
    for (let i = 0; i < MAX_LIVES; i += 1) {
      const heart = el('span', `boss-heart${i < state.lives ? '' : ' lost'}`);
      heart.setAttribute('aria-hidden', 'true');
      if (typeof Icons !== 'undefined') heart.innerHTML = Icons.svg('heart', 22); else heart.textContent = '♥';
      hearts.appendChild(heart);
    }
    hearts.appendChild(el('span', 'boss-sr', tx('Canların: {n} / {max}', { n: state.lives, max: MAX_LIVES })));
    if (hit && !UI().reducedMotion()) {
      const target = hit === 'boss' ? host.querySelector('.boss-foe') : hearts;
      target.classList.remove('boss-shake');
      void target.offsetWidth;
      target.classList.add('boss-shake');
      if (hit === 'boss') anim()?.floatText?.(host.querySelector('.boss-glyph.big'), `-${hitDamage(boss, state.rounds)}`);
    }
  }

  function nextRound() {
    if (!battle) return;
    const { state } = battle;
    if (state.phase === 'final') return renderFinal();
    if (state.phase === 'over') return finish();
    const stage = document.getElementById('boss-stage');
    const { lesson, exercise } = battle.questions[state.round];
    hostEl().querySelector('.boss-round').textContent = `${state.round + 1}/${state.rounds}`;
    const exHost = el('div', 'boss-exercise');
    exHost.id = 'boss-exercise-root';
    stage.innerHTML = '';
    stage.appendChild(exHost);
    let answered = false;
    const card = root.renderExercise(exHost, exercise, lesson, {
      counter: tx('Tur {n} / {total}', { n: state.round + 1, total: state.rounds }),
      retry: false,
      onAnswer: (correct) => {
        if (answered || !battle) return;
        answered = true;
        battle.state = answer(battle.state, correct, battle.boss);
        updateHud(correct ? 'boss' : 'player');
        if (battle.state.phase === 'over') return finish();
        const next = el('button', 'duo-btn duo-cyan', tx(battle.state.phase === 'final' ? 'Final saldırısına geç' : 'Sıradaki tur'));
        next.type = 'button';
        next.addEventListener('click', nextRound);
        card.appendChild(next);
      },
    });
    card.tabIndex = -1;
    card.focus({ preventScroll: false });
  }

  function renderFinal() {
    const stage = document.getElementById('boss-stage');
    const { task } = battle;
    hostEl().querySelector('.boss-round').textContent = tx('Final');
    stage.innerHTML = '';
    const card = el('section', 'quiz-card boss-final');
    card.append(el('div', 'quiz-head'), el('p', 'boss-final-note', tx('Son darbe: kodun beklenen çıktıyı üretirse patron düşer. Yanlışsa bir can kaybedersin.')),
      el('p', 'quiz-prompt', isEn() ? task.en : task.prompt));
    card.firstChild.appendChild(el('span', 'head-title', tx('Final saldırısı')));
    const expectedLabel = el('p', 'boss-meta', tx('Beklenen çıktı'));
    card.append(expectedLabel, el('pre', 'exercise-code', task.expected));
    const editor = el('textarea', 'boss-editor');
    editor.spellcheck = false;
    editor.setAttribute('aria-label', tx('Kod düzenleyici'));
    editor.value = `# ${tx('Kodunu buraya yaz')}\n${task.starter}`;
    editor.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); run.click(); return; }
      if (event.key !== 'Tab' || event.shiftKey) return; // Shift+Tab odaktan çıkmaya izin verir
      event.preventDefault();
      editor.setRangeText('    ', editor.selectionStart, editor.selectionEnd, 'end');
    });
    const out = el('pre', 'boss-output');
    out.setAttribute('aria-live', 'polite');
    const run = el('button', 'duo-btn duo-cyan', tx('Saldır (kodu çalıştır)'));
    run.type = 'button';
    run.addEventListener('click', async () => {
      if (!battle || run.disabled) return;
      const code = editor.value;
      const missing = root.PyQuestPractice.missingRequirements(code, null, 'python', task.need);
      if (missing.length) { // eksik yapı bir ipucudur, can götürmez
        out.textContent = tx('Kodunda şunlar olmalı: {list}', { list: missing.join(', ') });
        return;
      }
      run.disabled = true;
      run.textContent = tx('Çalışıyor...');
      let res;
      try { res = await root.pyquestAPI.runPython(code, {}); } catch (error) { res = { ok: false, stdout: '', stderr: String(error?.message || error) }; }
      run.disabled = false;
      run.textContent = tx('Saldır (kodu çalıştır)');
      if (!battle) return; // savaş bu sırada bırakıldı
      root.dispatchEvent(new CustomEvent('pyquest:code-run', { detail: { ok: Boolean(res.ok), where: 'boss', track: 'python' } }));
      const ok = Boolean(res.ok) && root.PyQuestCore.normalizeOutput(res.stdout) === root.PyQuestCore.normalizeOutput(task.expected);
      out.textContent = [res.stdout, res.stderr].filter(Boolean).join('\n') || tx('Kodun çalıştırılamadı.');
      if (res.ok && !ok) out.textContent += `\n\n${tx('Çıktı beklenenle aynı değil.')}`;
      battle.state = finalAttack(battle.state, ok);
      updateHud(ok ? 'boss' : 'player');
      if (ok) sfx()?.success?.(); else sfx()?.error?.();
      if (battle.state.phase === 'over') finish();
    });
    card.append(editor, run, out);
    stage.appendChild(card);
    editor.focus();
  }

  function finish() {
    if (!battle || battle.finished) return;
    battle.finished = true;
    const { boss, state, startedAt } = battle;
    const seconds = Math.round((Date.now() - startedAt) / 1000);
    const won = state.result === 'won';
    const chips = [{ text: tx('Kalan can: {lives} · Süre: {time}', { lives: state.lives, time: formatTime(seconds) }), icon: 'heart' }];
    let reward = null;
    let rewardNote = '';
    let extra = null;
    if (won) {
      // Önce kayıt yazılır, sonra ödül verilir: çift tıklama veya hata aynı ödülü iki kez vermez.
      const { store, firstTime, improved } = recordWin(readStore(), boss.id, state.lives, seconds);
      writeStore(store);
      const prize = rewardFor(boss, firstTime);
      if (firstTime) {
        root.PyQuestApp?.awardXp(prize.xp);
        root.PyQuestEconomy?.addCoins(prize.coins, 'boss');
        reward = { xp: prize.xp, coins: prize.xp + prize.coins }; // awardXp her XP için 1 PyCoin de verir
        const item = prize.item && root.PyQuestCatalog?.get(prize.item);
        if (item && root.PyQuestEconomy?.grant(item.id, 'boss')) {
          extra = el('div', 'boss-item');
          const preview = root.PyQuestCosmetics?.preview?.(item);
          if (preview) extra.appendChild(preview);
          extra.appendChild(el('span', '', tx('Yeni eşya: {name}', { name: root.PyQuestCatalog.nameOf(item) })));
        }
        sfx()?.fanfare?.();
        if (!UI().reducedMotion()) anim()?.launchConfetti?.();
      } else {
        rewardNote = tx('Bu patronu daha önce yendin; tekrar zaferler ödül vermez ama rekorun güncellenir.');
        if (improved) chips.unshift({ text: tx('Yeni rekor!'), kind: 'best', icon: 'trophy' });
      }
      root.dispatchEvent(new CustomEvent('pyquest:boss-defeated', { detail: { bossId: boss.id, firstTime } }));
    }
    battle = null;
    const host = hostEl();
    const v = views();
    if (!host) return;
    if (!v) { render(); return; }
    host.innerHTML = '';
    const back = { label: tx('Patronlara dön'), kind: won ? 'primary' : 'ghost', icon: 'grid', onClick: render };
    const again = { label: tx(won ? 'Yeniden savaş' : 'Tekrar dene'), kind: won ? 'ghost' : 'primary', icon: 'replay', onClick: () => startBattle(boss.id) };
    const opts = {
      art: v.art(null, boss.glyph),
      kicker: tx(boss.name),
      title: tx(won ? 'Zafer!' : 'Yenilgi'),
      failed: !won,
      stars: won ? state.lives : 0,
      chips,
      reward,
      rewardNote,
      extra,
      message: won ? tx('{boss} yenildi.', { boss: tx(boss.name) }) : tx('Canların bitti. Zorlandığın dersleri tekrar et ve yeniden dene.'),
      tip: won ? null : { text: tx('Patronun bölümündeki dersleri tekrar et: {list}', { list: boss.chapters.map(chapterTitle).join(', ') }) },
      actions: won ? [back, again] : [again, back],
    };
    const card = v.resultCard(opts);
    card.classList.add(won ? 'boss-won' : 'boss-lost');
    host.appendChild(card);
    card.querySelector('.game-result-actions .duo-btn')?.focus();
  }

  // Savaş sürerken çıkış onayı; true dönerse savaş bırakılır.
  async function leaveBattle() {
    if (!battle || battle.finished) return true;
    const ok = await UI().confirm({ title: tx('Savaştan çekilmek istiyor musun?'), message: tx('Bu savaştaki ilerlemen kaybolur.'), confirmLabel: tx('Çekil'), cancelLabel: tx('Savaşa devam'), danger: true });
    if (ok) battle = null;
    return ok;
  }

  // Yan menüden başka ekrana geçerken de uyar (app.js'e dokunmadan, yakalama aşamasında).
  // shortcut: yalnız .nav-btn tıklamalarını yakalar; klavye kısayolu/komut paleti için app.js isBattleActive() kontrolü gerekir.
  document.addEventListener('click', (event) => {
    const nav = event.target.closest?.('.nav-btn');
    if (!nav || !battle || battle.finished || nav.dataset.view === 'bosses') return;
    event.stopPropagation();
    event.preventDefault();
    leaveBattle().then((ok) => { if (ok) root.PyQuestApp?.switchView(nav.dataset.view); });
  }, true);

  return { ...api, render, showIntro, startBattle, isBattleActive: () => Boolean(battle && !battle.finished), leaveBattle };
});
