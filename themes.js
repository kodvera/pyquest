// Yalnız iki görünüm: koyu ve açık. Renkler styles.css'teki :root[data-theme] bloklarında.
// swatch: ayarlardaki küçük önizlemenin renkleri [zemin, yüzey, vurgu, çizgi].
const THEMES = [
  {
    id: 'dark', name: 'Koyu', en: 'Dark',
    desc: 'Grafit yüzeyler, gece çalışmaya uygun', enDesc: 'Graphite surfaces, easy at night',
    swatch: ['#0b0e14', '#1e2430', '#6f9bf2', '#272e3b'],
  },
  {
    id: 'light', name: 'Açık', en: 'Light',
    desc: 'Beyaz yüzeyler, gündüz için', enDesc: 'White surfaces for daytime',
    swatch: ['#eeebe3', '#ffffff', '#2350c4', '#e8e4db'],
  },
];

// Eski sürümlerdeki açık zeminli temalar 'light'a, kalan eski temalar 'dark'a döner.
// index.html'deki açılış betiği de aynı listeyi kullanır (tests/qa-security.test.js denetler).
const LIGHT_THEME_IDS = ['light', 'paper', 'mint', 'sakura'];
const themeById = (id) => THEMES.find((theme) => theme.id === id) || THEMES[LIGHT_THEME_IDS.includes(id) ? 1 : 0];
