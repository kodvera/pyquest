// Dil desteği: Türkçe kaynak metin anahtardır. Sözlük i18n/*.json, i18n/*.js olarak önceden yüklenir (npm run i18n).
const LANG = (() => {
  try { return localStorage.getItem('pyquest_lang_v1') === 'en' ? 'en' : 'tr'; } catch (_) { return 'tr'; }
})();
const LOCALE = LANG === 'en' ? 'en-GB' : 'tr-TR';
const TR = globalThis.PYQUEST_I18N_TR || {};
const EN = globalThis.PYQUEST_I18N_EN || {};
const DICT = LANG === 'en' ? EN : TR;

function t(text, vars) {
  const out = DICT[text] !== undefined ? DICT[text] : text;
  return vars ? out.replace(/\{(\w+)\}/g, (match, key) => (key in vars ? vars[key] : match)) : out;
}

// main.js ürettiği Türkçe uyarıları İngilizceye çevirir.
function localizeRunnerText(text) {
  if (LANG !== 'en') return text;
  return String(text)
    .replace(/\[Çıktı sınırı: Her akış için en fazla (\d+) karakter\.\]/, '[Output limit: at most $1 characters per stream.]')
    .replace(/\[Zaman aşımı: Kod (\d+) saniyeden uzun sürdü\.\]/, '[Timeout: the code ran longer than $1 seconds.]')
    .replace('[Çalıştırma durduruldu.]', '[Run stopped.]')
    .replace('[Girdi beklenirken süre doldu.]', '[Timed out waiting for input.]')
    .replace('Python başlatılamadı', 'Could not start Python')
    .replace('Kod 100.000 karakter sınırını aşıyor.', 'The code exceeds the 100,000 character limit.')
    .replace('Kod çalıştırılamadı: ', 'Could not run the code: ');
}

// Sayfadaki sabit metinleri bir kez çevirir (dil değişince sayfa yeniden yüklenir).
function translatePage() {
  document.documentElement.lang = LANG;
  if (LANG !== 'en') return;
  document.title = t(document.title);
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.parentElement.closest('textarea, script, #privacy-dialog')) continue; // gizlilik metni iki dilde statik
    const key = node.nodeValue.trim().replace(/\s+/g, ' ');
    if (EN[key] !== undefined) node.nodeValue = node.nodeValue.replace(node.nodeValue.trim(), EN[key]);
  }
  document.querySelectorAll('[title], [aria-label], [placeholder]').forEach((element) => {
    ['title', 'aria-label', 'placeholder'].forEach((name) => {
      const value = element.getAttribute(name);
      if (value && EN[value] !== undefined) element.setAttribute(name, EN[value]);
    });
  });
}

// Ders sırası (id'ler değişmez; yeni dersler konusuna göre araya girer).
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const LESSON_ORDER = [
  1, 16, 2, 3, 18, 36, 4, 5, 17, 6, 19,
  7, 20, 8, 21, 9, 22, 23, 10, 24, 25, 26, 11, 27,
  12, 28, 13, 29, 14, 30, 15,
  31, 32, 33, 34, 35,
  37, 38, 39,
  ...range(40, 99), 120, 121, 122,
  ...range(123, 142),
  ...range(101, 112),
];

// Dersleri seçili dile göre hazırlar, sıralar ve yol içinde numaralandırır.
function localizeCurriculum(lang, lessons, chapters, badges) {
  if (lang === 'en') {
    // İngilizce hedefi olmayan derste Türkçe hedef görünmesin.
    lessons.forEach((lesson) => { if (!lesson.en?.goals) delete lesson.goals; });
    [...lessons, ...chapters, ...badges].forEach((item) => Object.assign(item, item.en));
  }
  const rank = (id) => (LESSON_ORDER.includes(id) ? LESSON_ORDER.indexOf(id) : 10_000 + id);
  lessons.sort((a, b) => rank(a.id) - rank(b.id));
  const counts = {};
  lessons.forEach((lesson) => {
    lesson.track = chapters.find((chapter) => chapter.id === lesson.chapter).track || 'python';
    counts[lesson.track] = (counts[lesson.track] || 0) + 1;
    lesson.number = counts[lesson.track];
    lesson.name = lesson.title.replace(/^\d+\.\s*/, '');
    lesson.title = `${lesson.number}. ${lesson.name}`;
  });
}

