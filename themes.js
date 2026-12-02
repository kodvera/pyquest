// Yalnız iki görünüm: koyu ve açık. Renkler styles.css'teki :root[data-theme] bloklarında.
// swatch: ayarlardaki küçük önizlemenin renkleri [zemin, yüzey, vurgu, çizgi].
const THEMES = [
  {
    id: 'dark', name: 'Koyu', en: 'Dark',
    desc: 'Grafit yüzeyler, gece çalışmaya uygun', enDesc: 'Graphite surfaces, easy at night',
    swatch: ['#111316', '#24282e', '#5bbfd3', '#2c3038'],
  },
  {
    id: 'light', name: 'Açık', en: 'Light',
    desc: 'Beyaz yüzeyler, gündüz için', enDesc: 'White surfaces for daytime',
    swatch: ['#f1f3f6', '#ffffff', '#0e7a8f', '#d9dde4'],
  },
];

// Eski sürümlerdeki açık zeminli temalar 'light'a, kalan eski temalar 'dark'a döner.
// index.html'deki açılış betiği de aynı listeyi kullanır (tests/qa-security.test.js denetler).
const LIGHT_THEME_IDS = ['light', 'paper', 'mint', 'sakura'];
const themeById = (id) => THEMES.find((theme) => theme.id === id) || THEMES[LIGHT_THEME_IDS.includes(id) ? 1 : 0];
