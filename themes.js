// Yalnız iki görünüm: koyu ve açık. Renkler styles.css'teki :root[data-theme] bloklarında.
// swatch: ayarlardaki küçük önizlemenin renkleri [zemin, yüzey, vurgu, çizgi].
const THEMES = [
  {
    id: 'dark', name: 'Koyu', en: 'Dark',
    desc: 'Grafit yüzeyler, gece çalışmaya uygun', enDesc: 'Graphite surfaces, easy at night',
    swatch: ['#08090a', '#17181c', '#6e78e8', '#26282f'],
  },
  {
    id: 'light', name: 'Açık', en: 'Light',
    desc: 'Beyaz yüzeyler, gündüz için', enDesc: 'White surfaces for daytime',
    swatch: ['#f7f8fa', '#ffffff', '#5a63d6', '#e6e8ed'],
  },
];

// Eski sürümlerdeki açık zeminli temalar 'light'a, kalan eski temalar 'dark'a döner.
// index.html'deki açılış betiği de aynı listeyi kullanır (tests/qa-security.test.js denetler).
const LIGHT_THEME_IDS = ['light', 'paper', 'mint', 'sakura'];
const themeById = (id) => THEMES.find((theme) => theme.id === id) || THEMES[LIGHT_THEME_IDS.includes(id) ? 1 : 0];
