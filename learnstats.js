// Öğrenme istatistikleri: konu (bölüm) bazında doğru/yanlış, günlük çalışma süresi, haftalık ilerleme.
// Saf mantık node'da require edilebilir; init/renderInto yalnız tarayıcıda.
// Kayıt: localStorage 'pyquest_learnstats_v1' = { lastTotal, days: { 'YYYY-MM-DD': { s, c, w, l, r, re, rv } }, topics: { chapterId: { c, w } } }
// s: saniye, c/w: doğru/yanlış alıştırma, l: biten ders, r/re: kod çalıştırma / hatalı, rv: tekrar sorusu.
if (typeof EN === 'object') Object.assign(EN, {
  'Günlük öğrenme süresi': 'Daily study time', 'Bu hafta {time} · geçen hafta {prev}': 'This week {time} · last week {prev}',
  'Son 7 günde günlük çalışma süresi. Bu hafta toplam {time}.': 'Daily study time over the last 7 days. {time} in total this week.',
  'Doğru cevap oranı': 'Correct answer rate', '{c} doğru / {n} cevap': '{c} correct / {n} answers',
  'Yanlış cevaplar': 'Wrong answers', 'Bu hafta {n} yanlış': '{n} wrong this week',
  'En başarılı konular': 'Strongest topics', 'Geliştirilmesi gereken konular': 'Topics to improve',
  'En az {n} cevap verilen konular burada görünür.': 'Topics with at least {n} answers appear here.',
  'Zayıf konu yok, harika gidiyorsun!': 'No weak topics, great job!',
  'Tekrar et': 'Review', '{topic} konusunu tekrar et': 'Review {topic}',
  'Günlük hedef önerisi': 'Suggested daily goal', 'Günde {n} dakika': '{n} minutes a day',
  'Son günlerdeki ortalamana göre.': 'Based on your recent average.', 'Düzenli başlamak için iyi bir hedef.': 'A good target to start a habit.',
  'Henüz öğrenme verisi yok': 'No learning data yet',
  'Alıştırma çözdükçe konu bazında başarın ve çalışma sürelerin burada görünecek.': 'As you solve exercises, your per-topic results and study time will appear here.',
  'Derse başla': 'Start a lesson', '{n} dk': '{n} min', '{h} sa {m} dk': '{h} h {m} min',
});

(function attachLearnStats(root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PyQuestLearnStats = api;
})(globalThis, (root) => {
  const KEY = 'pyquest_learnstats_v1';
  const STUDY_KEY = 'pyquest_study_seconds_v1';
  const KEEP_DAYS = 60;
  const MIN_ANSWERS = 5;
  const WEAK_RATE = 0.8;
  const MAX_GAP = 6 * 3600; // tek seferde eklenecek en uzun süre (saat değişimi/bozuk veri koruması)

  const dayKey = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  function shiftDay(key, delta) {
    const [y, m, d] = key.split('-').map(Number);
    return dayKey(new Date(y, m - 1, d + delta));
  }
  const DAY_FIELDS = ['s', 'c', 'w', 'l', 'r', 're', 'rv'];
  const count = (v) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Math.floor(Number(v)) : 0);
  const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

  const emptyState = () => ({ lastTotal: null, days: {}, topics: {} });

  function normalize(raw) {
    const state = emptyState();
    if (!isObj(raw)) return state;
    if (Number.isFinite(Number(raw.lastTotal)) && raw.lastTotal !== null) state.lastTotal = count(raw.lastTotal);
    if (isObj(raw.days)) {
      Object.entries(raw.days).forEach(([key, day]) => {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(key) || !isObj(day)) return;
        state.days[key] = Object.fromEntries(DAY_FIELDS.map((f) => [f, count(day[f])]));
      });
    }
    if (isObj(raw.topics)) {
      Object.entries(raw.topics).forEach(([id, topic]) => {
        if (isObj(topic) && id.length <= 64) state.topics[id] = { c: count(topic.c), w: count(topic.w) };
      });
    }
    return state;
  }

  function day(state, key) {
    if (!state.days[key]) state.days[key] = Object.fromEntries(DAY_FIELDS.map((f) => [f, 0]));
    return state.days[key];
  }

  // Son KEEP_DAYS gün tutulur (bugün dahil).
  function prune(state, today, keep = KEEP_DAYS) {
    const oldest = shiftDay(today, -(keep - 1));
    Object.keys(state.days).forEach((key) => { if (key < oldest) delete state.days[key]; });
    return state;
  }

  // Toplam çalışma sayacındaki artışı bugüne yazar. İlk görüşte yalnızca taban alınır.
  function addStudy(state, total, today) {
    const now = count(total);
    if (state.lastTotal !== null && now > state.lastTotal) {
      const diff = now - state.lastTotal;
      if (diff <= MAX_GAP) day(state, today).s += diff;
    }
    state.lastTotal = now; // sıfırlamada (now < lastTotal) yeni taban
    return state;
  }

  function recordAnswer(state, topicId, correct, today) {
    const d = day(state, today);
    if (correct) d.c += 1; else d.w += 1;
    if (topicId) {
      const topic = state.topics[topicId] || (state.topics[topicId] = { c: 0, w: 0 });
      if (correct) topic.c += 1; else topic.w += 1;
    }
    return state;
  }
  function recordLesson(state, today) { day(state, today).l += 1; return state; }
  function recordRun(state, ok, today) { const d = day(state, today); d.r += 1; if (!ok) d.re += 1; return state; }
  function recordReview(state, today) { day(state, today).rv += 1; return state; }

  const rate = (c, w) => (c + w ? c / (c + w) : 0);

  // En az minAnswers cevaplı konular: oranı WEAK_RATE altında olanlar zayıf, diğerleri başarılı.
  function rankTopics(topics, minAnswers = MIN_ANSWERS) {
    const list = Object.entries(topics)
      .map(([id, { c, w }]) => ({ id, correct: c, wrong: w, total: c + w, rate: rate(c, w) }))
      .filter((topic) => topic.total >= minAnswers);
    const weak = list.filter((t) => t.rate < WEAK_RATE).sort((a, b) => a.rate - b.rate || b.total - a.total).slice(0, 3);
    const best = list.filter((t) => t.rate >= WEAK_RATE).sort((a, b) => b.rate - a.rate || b.total - a.total).slice(0, 3);
    return { best, weak };
  }

  // Son 7 aktif günün ortalaması * 1.1, 5'e yuvarlanır, 10–60 dk; veri yoksa 15 dk.
  function suggestGoal(state, today) {
    const active = Array.from({ length: 7 }, (_, i) => state.days[shiftDay(today, -i)]?.s || 0).filter((s) => s >= 60);
    if (!active.length) return { minutes: 15, based: false };
    const avg = active.reduce((a, b) => a + b, 0) / active.length / 60;
    return { minutes: Math.min(60, Math.max(10, Math.round((avg * 1.1) / 5) * 5)), based: true };
  }

  function summary(state, today) {
    const sumDays = (from, n, field) => Array.from({ length: n }, (_, i) => state.days[shiftDay(today, -(from + i))]?.[field] || 0).reduce((a, b) => a + b, 0);
    const topics = Object.values(state.topics);
    const correct = topics.reduce((a, t) => a + t.c, 0);
    const wrong = topics.reduce((a, t) => a + t.w, 0);
    return {
      last7: Array.from({ length: 7 }, (_, i) => { const key = shiftDay(today, i - 6); return { key, seconds: state.days[key]?.s || 0, today: key === today }; }),
      weekSeconds: sumDays(0, 7, 's'),
      prevWeekSeconds: sumDays(7, 7, 's'),
      weekWrong: sumDays(0, 7, 'w'),
      correct, wrong, answers: correct + wrong, rate: rate(correct, wrong),
      ...rankTopics(state.topics),
      goal: suggestGoal(state, today),
      hasData: correct + wrong > 0 || Object.values(state.days).some((d) => d.s > 0 || d.l > 0),
    };
  }

  const api = { KEY, KEEP_DAYS, MIN_ANSWERS, dayKey, shiftDay, emptyState, normalize, prune, addStudy, recordAnswer, recordLesson, recordRun, recordReview, rate, rankTopics, suggestGoal, summary };
  if (typeof document === 'undefined') return api;

  // ---------- Tarayıcı ----------
  const tx = (text, vars) => (typeof root.t === 'function' ? root.t(text, vars) : text);
  const el = (tag, cls, text) => root.PyQuestUI.el(tag, cls, text);
  const store = () => root.localStorage;

  function load() {
    try { return normalize(JSON.parse(store().getItem(KEY))); } catch (_) { return emptyState(); }
  }
  function save(state) {
    try { store().setItem(KEY, JSON.stringify(prune(state, dayKey()))); } catch (_) { /* depolama doluysa atlanır */ }
  }
  const studyTotal = () => count(store().getItem(STUDY_KEY));
  // Her güncellemede önce çalışma süresi örneklenir, sonra olay yazılır.
  function update(fn) {
    const state = load();
    const today = dayKey();
    addStudy(state, studyTotal(), today);
    fn?.(state, today);
    save(state);
    return state;
  }

  const chapterOf = (lessonId) => (typeof LESSONS !== 'undefined' ? LESSONS.find((l) => l.id === lessonId)?.chapter : null) || null;
  const chapterTitle = (id) => {
    const chapter = (typeof CHAPTERS !== 'undefined' ? CHAPTERS : []).find((c) => c.id === id);
    return chapter ? chapter.title : id;
  };

  let started = false;
  function init() {
    if (started) return;
    started = true;
    update();
    // pyquest:review ayrıca pyquest:exercise (mode 'review') de yayar; doğru/yanlış yalnız exercise'tan sayılır.
    root.addEventListener('pyquest:exercise', (e) => update((s, today) => recordAnswer(s, chapterOf(e.detail?.lessonId), Boolean(e.detail?.correct), today)));
    root.addEventListener('pyquest:review', () => update(recordReview));
    root.addEventListener('pyquest:code-run', (e) => update((s, today) => recordRun(s, Boolean(e.detail?.ok), today)));
    root.addEventListener('pyquest:lesson-complete', () => update(recordLesson));
    setInterval(() => update(), 60000);
  }

  function formatDuration(seconds) {
    const min = Math.round(seconds / 60);
    return min >= 60 ? tx('{h} sa {m} dk', { h: Math.floor(min / 60), m: min % 60 }) : tx('{n} dk', { n: min });
  }

  function card(title, cls = '') {
    const node = el('section', `dash-card ls-card ${cls}`.trim());
    node.dataset.learnstats = 'true';
    const head = el('div', 'section-heading');
    head.appendChild(el('h3', '', title));
    node.appendChild(head);
    return node;
  }

  function metric(title, value, detail, color) {
    const node = el('article', 'dash-card metric-card ls-card');
    node.dataset.learnstats = 'true';
    node.append(el('div', 'dash-label', title), el('strong', `dash-value ${color}`, value), el('div', 'dash-sub', detail));
    return node;
  }

  function timeCard(sum) {
    const node = card(tx('Günlük öğrenme süresi'), 'span-2');
    node.querySelector('.section-heading').appendChild(el('span', '', tx('Bu hafta {time} · geçen hafta {prev}', { time: formatDuration(sum.weekSeconds), prev: formatDuration(sum.prevWeekSeconds) })));
    const chart = el('div', 'weekly-chart');
    chart.setAttribute('role', 'img');
    chart.setAttribute('aria-label', tx('Son 7 günde günlük çalışma süresi. Bu hafta toplam {time}.', { time: formatDuration(sum.weekSeconds) }));
    const peak = Math.max(600, ...sum.last7.map((d) => d.seconds));
    const fmt = new Intl.DateTimeFormat(typeof LOCALE !== 'undefined' ? LOCALE : 'tr-TR', { weekday: 'short' });
    sum.last7.forEach((d) => {
      const [y, m, dd] = d.key.split('-').map(Number);
      const label = fmt.format(new Date(y, m - 1, dd));
      const column = el('div', 'activity-day');
      column.title = `${label}: ${formatDuration(d.seconds)}`;
      const track = el('div', 'activity-track');
      const bar = el('div', `chart-bar ls-bar${d.today ? ' today' : ''}`);
      bar.style.height = `${d.seconds ? Math.max(8, (d.seconds / peak) * 100) : 4}%`;
      track.appendChild(bar);
      column.append(el('span', 'activity-value', d.seconds >= 60 ? String(Math.round(d.seconds / 60)) : ''), track, el('span', `activity-label${d.today ? ' today' : ''}`, label));
      chart.appendChild(column);
    });
    node.appendChild(chart);
    return node;
  }

  function topicCard(title, list, { weak, hasBest }) {
    const node = card(title, weak ? 'ls-weak' : 'ls-best');
    if (!list.length) {
      node.appendChild(el('p', 'dash-sub', weak && hasBest ? tx('Zayıf konu yok, harika gidiyorsun!') : tx('En az {n} cevap verilen konular burada görünür.', { n: MIN_ANSWERS })));
      return node;
    }
    const ul = el('ul', 'ls-topics');
    list.forEach((topic) => {
      const li = el('li', 'ls-topic');
      const info = el('div', 'ls-topic-info');
      const name = chapterTitle(topic.id);
      info.append(el('span', 'ls-topic-name', name), el('span', 'ls-topic-meta', `${Math.round(topic.rate * 100)}% · ${tx('{c} doğru / {n} cevap', { c: topic.correct, n: topic.total })}`));
      const meter = el('div', 'ls-meter');
      const fill = el('div');
      fill.style.transform = `scaleX(${topic.rate})`;
      meter.appendChild(fill);
      info.appendChild(meter);
      li.appendChild(info);
      if (weak) {
        const button = el('button', 'duo-btn duo-ghost small-btn', tx('Tekrar et'));
        button.type = 'button';
        button.setAttribute('aria-label', tx('{topic} konusunu tekrar et', { topic: name }));
        button.addEventListener('click', () => root.PyQuestApp?.switchView('review'));
        li.appendChild(button);
      }
      ul.appendChild(li);
    });
    node.appendChild(ul);
    return node;
  }

  // İstatistikler ekranında mevcut kartlardan SONRA ekler; tekrar çağrılınca eski kartlarını değiştirir.
  function renderInto(grid) {
    if (!grid) return;
    grid.querySelectorAll('[data-learnstats]').forEach((node) => node.remove());
    const sum = summary(update(), dayKey());
    if (!sum.hasData) {
      const wrap = el('section', 'dash-card span-3 ls-card');
      wrap.dataset.learnstats = 'true';
      wrap.appendChild(root.PyQuestUI.emptyState({
        icon: '\u{1F4CA}', title: tx('Henüz öğrenme verisi yok'),
        text: tx('Alıştırma çözdükçe konu bazında başarın ve çalışma sürelerin burada görünecek.'),
        actionLabel: tx('Derse başla'), onAction: () => root.PyQuestApp?.switchView('path'),
      }));
      grid.appendChild(wrap);
      return;
    }
    grid.append(
      timeCard(sum),
      metric(tx('Doğru cevap oranı'), `${Math.round(sum.rate * 100)}%`, tx('{c} doğru / {n} cevap', { c: sum.correct, n: sum.answers }), 'green'),
      metric(tx('Yanlış cevaplar'), String(sum.wrong), tx('Bu hafta {n} yanlış', { n: sum.weekWrong }), 'blue'),
      metric(tx('Günlük hedef önerisi'), tx('Günde {n} dakika', { n: sum.goal.minutes }), tx(sum.goal.based ? 'Son günlerdeki ortalamana göre.' : 'Düzenli başlamak için iyi bir hedef.'), 'cyan'),
      topicCard(tx('En başarılı konular'), sum.best, { weak: false }),
      topicCard(tx('Geliştirilmesi gereken konular'), sum.weak, { weak: true, hasBest: sum.best.length > 0 }),
    );
  }

  return { ...api, init, renderInto };
});
