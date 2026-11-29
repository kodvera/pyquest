// Tema listesi. Renk değişkenleri styles.css'teki [data-skin] bloklarında;
// burada ad, önizleme renkleri ve canlı arka planın (BgEngine) paleti var.
// 'dark' ve 'light' kimlikleri eski kayıtlarla uyum için korunur.
const THEMES = [
  {
    id: 'dark', mode: 'dark', name: 'Aurora', en: 'Aurora',
    desc: 'Mor ve camgöbeği kuzey ışıkları', enDesc: 'Purple and cyan northern lights',
    swatch: ['#060914', '#111a2e', '#2cc7e8', '#8b7bff'],
    bg: { base: '#060914', blend: 'lighter', alpha: 0.34, stars: true, blobs: ['44, 199, 232', '77, 134, 247', '124, 92, 252', '20, 184, 166', '192, 72, 230'] },
  },
  {
    id: 'midnight', mode: 'dark', name: 'Gece Yarısı', en: 'Midnight',
    desc: 'Saf siyah, OLED ekranlar için', enDesc: 'True black for OLED screens',
    swatch: ['#000000', '#0c0c10', '#7dd3fc', '#c4b5fd'],
    bg: { base: '#000000', blend: 'lighter', alpha: 0.12, stars: true, blobs: ['125, 211, 252', '99, 102, 241', '196, 181, 253', '56, 189, 248', '129, 140, 248'] },
  },
  {
    id: 'ide', mode: 'dark', name: 'Kod Editörü', en: 'Code Editor',
    desc: 'Profesyonel IDE görünümü', enDesc: 'A professional IDE look',
    swatch: ['#0f172a', '#1b2336', '#22c55e', '#38bdf8'],
    bg: { base: '#0b1120', blend: 'lighter', alpha: 0.14, stars: false, blobs: ['34, 197, 94', '56, 189, 248', '71, 85, 105', '129, 140, 248', '51, 65, 85'] },
  },
  {
    id: 'ocean', mode: 'dark', name: 'Okyanus', en: 'Ocean',
    desc: 'Derin mavi ve turkuaz', enDesc: 'Deep blue and turquoise',
    swatch: ['#031a24', '#08303f', '#22d3ee', '#2dd4bf'],
    bg: { base: '#02131b', blend: 'lighter', alpha: 0.3, stars: false, blobs: ['34, 211, 238', '14, 116, 144', '45, 212, 191', '56, 189, 248', '8, 145, 178'] },
  },
  {
    id: 'forest', mode: 'dark', name: 'Orman', en: 'Forest',
    desc: 'Yosun yeşili ve kehribar', enDesc: 'Moss green and amber',
    swatch: ['#07130d', '#10261a', '#34d399', '#fbbf24'],
    bg: { base: '#050f09', blend: 'lighter', alpha: 0.26, stars: true, blobs: ['52, 211, 153', '21, 128, 61', '163, 230, 53', '217, 119, 6', '13, 148, 136'] },
  },
  {
    id: 'sunset', mode: 'dark', name: 'Gün Batımı', en: 'Sunset',
    desc: 'Pembe, turuncu ve mor', enDesc: 'Pink, orange and violet',
    swatch: ['#12071f', '#231236', '#f472b6', '#fb923c'],
    bg: { base: '#0e0518', blend: 'lighter', alpha: 0.3, stars: true, blobs: ['244, 114, 182', '251, 146, 60', '167, 139, 250', '236, 72, 153', '124, 58, 237'] },
  },
  {
    id: 'light', mode: 'light', name: 'Gün Işığı', en: 'Daylight',
    desc: 'Aydınlık ve ferah', enDesc: 'Bright and airy',
    swatch: ['#eef2fb', '#ffffff', '#087f9b', '#6a4fd6'],
    bg: { base: '#eef2fb', blend: 'source-over', alpha: 0.3, stars: false, blobs: ['125, 211, 252', '147, 177, 255', '196, 181, 253', '153, 246, 228', '244, 182, 247'] },
  },
  {
    id: 'paper', mode: 'light', name: 'Kâğıt', en: 'Paper',
    desc: 'Sıcak, göz yormayan krem', enDesc: 'Warm, easy-on-the-eyes cream',
    swatch: ['#f6f0e2', '#fffcf4', '#b45309', '#0f766e'],
    bg: { base: '#f6f0e2', blend: 'source-over', alpha: 0.22, stars: false, blobs: ['253, 186, 116', '252, 211, 77', '153, 246, 228', '254, 215, 170', '214, 211, 209'] },
  },
  {
    id: 'mint', mode: 'light', name: 'Nane', en: 'Mint',
    desc: 'Serin camgöbeği ve yeşil', enDesc: 'Cool cyan and green',
    swatch: ['#ecfeff', '#ffffff', '#0891b2', '#059669'],
    bg: { base: '#ecfeff', blend: 'source-over', alpha: 0.28, stars: false, blobs: ['103, 232, 249', '110, 231, 183', '165, 243, 252', '153, 246, 228', '186, 230, 253'] },
  },
];

const themeById = (id) => THEMES.find((theme) => theme.id === id) || THEMES[0];
