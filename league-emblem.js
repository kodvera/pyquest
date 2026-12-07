// LeagueEmblem: lig amblemlerinin tek kaynağı. Çizimler assets/leagues/<id>.svg (scripts/gen-league-emblems.js üretir), stil hub-league.css.
if (typeof EN !== 'undefined') Object.assign(EN, {
  '{name} Ligi (kilitli)': '{name} League (locked)',
  '{name} Ligi (yakında)': '{name} League (coming soon)',
  '{name} Ligi (mevcut ligin)': '{name} League (your league)',
});

(function attachLeagueEmblem(root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PyQuestLeagueEmblem = api;
})(globalThis, (root) => {
  // Sıra = sunucudaki lig numarası. İlk 7'si PyQuestHub.LEAGUES ile aynıdır; conqueror sunucuda henüz yok.
  const RANKS = Object.freeze(['bronze', 'silver', 'gold', 'platinum', 'diamond', 'master', 'grandmaster', 'conqueror']);
  const UPCOMING = Object.freeze({ id: 'conqueror', tr: 'Fatih', en: 'Conqueror' });
  const SIZES = Object.freeze({ xs: 20, sm: 28, md: 40, lg: 64, xl: 104 });
  const STATES = { locked: '{name} Ligi (kilitli)', upcoming: '{name} Ligi (yakında)', current: '{name} Ligi (mevcut ligin)' };

  const tr = (text, vars) => (typeof root.t === 'function' ? root.t(text, vars) : text.replace(/\{(\w+)\}/g, (m, k) => (vars && k in vars ? vars[k] : m)));

  // Kimlik ('gold') ya da lig numarası (2) → numara; bilinmeyen değer en alt lige düşer.
  function tierOf(rank) {
    const tier = typeof rank === 'string' ? RANKS.indexOf(rank) : Math.floor(Number(rank));
    return Math.max(0, Math.min(RANKS.length - 1, tier || 0));
  }
  const srcOf = (rank) => `assets/leagues/${RANKS[tierOf(rank)]}.svg`;
  function nameOf(rank) {
    const id = RANKS[tierOf(rank)];
    const entry = id === UPCOMING.id ? UPCOMING : root.PyQuestHub?.LEAGUES?.find((l) => l.id === id);
    return entry ? entry[typeof LANG !== 'undefined' && LANG === 'en' ? 'en' : 'tr'] : '';
  }

  // state: 'current' | 'locked' | 'upcoming' | ''. decorative: yanında lig adı yazıyorsa ekran okuyucu ikinci kez okumaz.
  function create(rank, { size = 'md', state = '', animated = false, tooltip = !!state, decorative = false, className = '' } = {}) {
    const tier = tierOf(rank);
    const doc = root.document;
    const node = doc.createElement('span');
    node.className = ['le', `le-${size in SIZES ? size : 'md'}`, `hl-tier-${tier}`, state && `is-${state}`, animated && 'is-animated', className].filter(Boolean).join(' ');
    const label = tr(STATES[state] || '{name} Ligi', { name: nameOf(tier) });
    if (decorative) node.setAttribute('aria-hidden', 'true');
    else { node.setAttribute('role', 'img'); node.setAttribute('aria-label', label); }
    if (tooltip) node.title = label;
    const img = doc.createElement('img');
    img.src = srcOf(tier);
    img.alt = '';
    img.draggable = false;
    node.appendChild(img);
    if (animated) {
      const layer = (name) => { const span = doc.createElement('span'); span.className = name; node.appendChild(span); };
      layer('le-shine');
      if (tier >= 6) for (let i = 0; i < (tier === 7 ? 6 : 4); i += 1) layer('le-spark');
    }
    return node;
  }

  return { RANKS, UPCOMING, SIZES, tierOf, srcOf, nameOf, create };
});
