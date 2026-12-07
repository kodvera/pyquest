// Draws the league emblems: node scripts/gen-league-emblems.js → assets/leagues/<id>.svg
// Metal is shaded per facet from its edge normal, so every emblem shares one light (top, slightly left).
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, '..', 'assets', 'leagues');
const LIGHT = [-0.38, -0.925];
const CX = 128;

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const n1 = (v) => String(Math.round(v * 10) / 10);
const clamp = (v) => Math.max(0, Math.min(1, v));
// Palette: colours from deepest shadow to specular; t in 0..1.
function ramp(pal, t) {
  const x = clamp(t) * (pal.length - 1);
  const i = Math.min(pal.length - 2, Math.floor(x));
  const a = hex(pal[i]);
  const b = hex(pal[i + 1]);
  return `#${a.map((v, k) => Math.round(v + (b[k] - v) * (x - i)).toString(16).padStart(2, '0')).join('')}`;
}

const METAL = {
  copper: ['#1c0d06', '#4a2411', '#85441f', '#b8693a', '#e39a66', '#ffd9b5'],
  copperDark: ['#140904', '#2e160b', '#56290f', '#7c421f', '#a5643a', '#d99a6c'],
  silver: ['#1a2029', '#465160', '#7f8c9c', '#b4bfcb', '#e0e7ee', '#ffffff'],
  steel: ['#10151d', '#263343', '#42566c', '#66809a', '#95aec4', '#d7e6f3'],
  gold: ['#2b1702', '#6e4206', '#b57a10', '#e6ad26', '#ffdc6b', '#fff8d2'],
  goldDark: ['#1c0f02', '#432705', '#75480a', '#a86f14', '#d69d32', '#ffdf8a'],
  platinum: ['#0d2329', '#33545c', '#6f979f', '#aacdd2', '#dcf2f3', '#ffffff'],
  teal: ['#04181e', '#07363f', '#0b5c68', '#168b97', '#46c5cb', '#b4fbf7'],
  violet: ['#12062a', '#2f1260', '#55289b', '#8250cf', '#b78df2', '#f0e2ff'],
  violetDark: ['#0a0418', '#1b0a38', '#341460', '#54258c', '#7f4cba', '#c39bee'],
  orchid: ['#1d1830', '#4b4270', '#8378ab', '#b8aed6', '#e3ddf3', '#ffffff'],
  crimson: ['#22020a', '#560616', '#8e0f26', '#c4203a', '#ee5560', '#ffb9ae'],
  onyx: ['#030304', '#0c0c10', '#191a20', '#2c2d36', '#4b4d59', '#9a9ba8'],
};
const GEM = {
  amber: ['#4f1400', '#a33a00', '#ee7a08', '#ffb52e', '#ffe38a', '#fffbe2'],
  ice: ['#1c3f6e', '#3c73b0', '#7db2e2', '#b7dcf7', '#e3f5ff', '#ffffff'],
  topaz: ['#6b2c00', '#b85c00', '#f59a0c', '#ffc93d', '#ffeb9a', '#fffdee'],
  cyan: ['#013a4d', '#037a92', '#12b9cb', '#5fe6e8', '#b9fbf6', '#ffffff'],
  diamond: ['#0c2f86', '#1f62cf', '#4a9cf5', '#8fceff', '#d2efff', '#ffffff'],
  amethyst: ['#4a0670', '#8f16bd', '#cf3df0', '#ee86ff', '#fbcfff', '#ffffff'],
  ruby: ['#5c0016', '#a80a2d', '#e8284c', '#ff6f7e', '#ffbfc0', '#ffffff'],
};

function emblem(draw) {
  const defs = [];
  let body = '';
  const put = (s) => { body += s; };
  const d = (pts) => `M${pts.map((p) => `${n1(p[0])} ${n1(p[1])}`).join('L')}Z`;
  const lin = (a, b, stops) => {
    const id = `g${defs.length}`;
    defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${n1(a[0])}" y1="${n1(a[1])}" x2="${n1(b[0])}" y2="${n1(b[1])}">${stops.map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}"${op === undefined ? '' : ` stop-opacity="${op}"`}/>`).join('')}</linearGradient>`);
    return `url(#${id})`;
  };
  const rad = (x, y, r, stops) => {
    const id = `g${defs.length}`;
    defs.push(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}">${stops.map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}"${op === undefined ? '' : ` stop-opacity="${op}"`}/>`).join('')}</radialGradient>`);
    return `url(#${id})`;
  };
  const fill = (pts, f, extra = '') => put(`<path d="${d(pts)}" fill="${f}"${extra}/>`);

  // Half outline (dx from the axis, y; top to bottom) → closed clockwise polygon.
  const sym = (half) => [...half.map(([x, y]) => [CX + x, y]), ...half.filter(([x]) => x).reverse().map(([x, y]) => [CX - x, y])];
  const side = (pts, s) => (s > 0 ? pts.map(([x, y]) => [CX + x, y]) : pts.map(([x, y]) => [CX - x, y]).reverse());
  const area = (p) => p.reduce((sum, a, i) => { const b = p[(i + 1) % p.length]; return sum + a[0] * b[1] - b[0] * a[1]; }, 0);
  const cw = (p) => (area(p) > 0 ? p : [...p].reverse());
  const normal = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; };
  function inset(p, by) {
    return p.map((b, i) => {
      const a = p[(i + p.length - 1) % p.length];
      const c = p[(i + 1) % p.length];
      const u = normal(a, b);
      const v = normal(b, c);
      const k = Math.max(0.28, 1 + u[0] * v[0] + u[1] * v[1]); // limits the mitre on needle corners
      return [b[0] - ((u[0] + v[0]) / k) * by, b[1] - ((u[1] + v[1]) / k) * by];
    });
  }
  const lit = (nrm, sign = 1) => 0.46 + 0.4 * sign * (nrm[0] * LIGHT[0] + nrm[1] * LIGHT[1]);
  const box = (p) => [Math.min(...p.map((q) => q[0])), Math.min(...p.map((q) => q[1])), Math.max(...p.map((q) => q[0])), Math.max(...p.map((q) => q[1]))];

  // Contact shadow of a part on what lies beneath it.
  const shadow = (p, dy = 5, o = 0.45) => put(`<path d="${d(p)}" transform="translate(0 ${dy})" fill="#000" opacity="${o}" filter="url(#s)"/>`);
  const outline = (p, c, w = 3) => put(`<path d="${d(p)}" fill="${c}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`);

  // Chamfer between a polygon and its inset; sign -1 sinks instead of raising. Returns the inset.
  function bevel(poly, by, pal, sign = 1, gain = 1) {
    const p = cw(poly);
    const q = inset(p, by);
    fill(p, ramp(pal, 0.35));
    p.forEach((a, i) => {
      const j = (i + 1) % p.length;
      const t = lit(normal(a, p[j]), sign) * gain;
      const long = Math.hypot(p[j][0] - a[0], p[j][1] - a[1]) > 14;
      const f = long ? lin(a, p[j], [[0, ramp(pal, t + 0.1)], [0.38, ramp(pal, t + 0.2)], [0.52, ramp(pal, t - 0.05)], [1, ramp(pal, t + 0.03)]]) : ramp(pal, t);
      put(`<path d="${d([a, p[j], q[j], q[i]])}" fill="${f}" stroke="${ramp(pal, t)}" stroke-width=".35"/>`);
    });
    // Glint along ridges that face the light.
    const glints = p.map((a, i) => [lit(normal(a, p[(i + 1) % p.length]), sign), q[i], q[(i + 1) % p.length]]).filter(([t]) => t > 0.56);
    if (glints.length) put(`<path d="${glints.map(([, a, b]) => `M${n1(a[0])} ${n1(a[1])}L${n1(b[0])} ${n1(b[1])}`).join('')}" fill="none" stroke="${ramp(pal, 1)}" stroke-width="1.3" stroke-linecap="round" opacity=".8"/>`);
    return q;
  }
  // Flat metal face with a soft diagonal sheen.
  function face(p, pal, lo = 0.3, hi = 0.62) {
    const b = box(p);
    fill(p, lin([b[0], b[1]], [b[0] + (b[2] - b[0]) * 0.55, b[3]], [[0, ramp(pal, hi)], [0.3, ramp(pal, (lo + hi) / 2)], [0.46, ramp(pal, hi + 0.06)], [0.62, ramp(pal, lo + 0.06)], [1, ramp(pal, lo)]]));
  }
  // Raised part: shadow, outline, chamfer, face.
  function part(poly, by, pal, o = {}) {
    const p = cw(poly);
    if (o.shadow !== false) shadow(p, o.dy);
    outline(p, ramp(pal, 0), o.line);
    const q = bevel(p, by, pal, 1, o.gain);
    face(q, pal, o.lo, o.hi);
    return q;
  }
  // Frame with a sunken panel in another material. Returns the panel polygon.
  function frame(poly, w, pal, panel, o = {}) {
    const q = part(poly, w * 0.42, pal, o);
    const r = inset(q, w * 0.34);
    const s = bevel(r, w * 0.3, pal, -1, 0.92);
    const b = box(s);
    fill(s, lin([CX, b[1]], [CX, b[3]], [[0, ramp(panel, o.p0 ?? 0.22)], [0.5, ramp(panel, o.p1 ?? 0.42)], [1, ramp(panel, o.p2 ?? 0.16)]]));
    put(`<path d="${d(s)}" fill="none" stroke="#000" stroke-width="1.6" opacity=".5"/>`);
    return s;
  }

  // Curved blade with a centre ridge: [top root, control, tip, control, bottom root] for the right side; s mirrors it.
  function blade([a, c1, tip, c2, b], pal, s, o = {}) {
    const m = ([x, y]) => [CX + x * s, y];
    const mix = (u, v, k = 0.5) => [u[0] + (v[0] - u[0]) * k, u[1] + (v[1] - u[1]) * k];
    const k = o.ridge ?? 0.45;
    const r = mix(a, b, k);
    const cr = mix(c1, c2, k);
    const P = (q) => { const v = m(q); return `${n1(v[0])} ${n1(v[1])}`; };
    const whole = `M${P(a)}Q${P(c1)} ${P(tip)}Q${P(c2)} ${P(b)}Z`;
    const lift = (s < 0 ? 0.06 : 0) + (o.lift || 0);
    put(`<path d="${whole}" transform="translate(0 4)" fill="#000" opacity=".4" filter="url(#s)"/>`);
    if (o.trim) put(`<path d="${whole}" fill="none" stroke="${ramp(o.trim, 0)}" stroke-width="13" stroke-linejoin="round"/><path d="${whole}" fill="none" stroke="${lin(m(b), m(tip), [[0, ramp(o.trim, 0.4)], [0.5, ramp(o.trim, 0.85)], [0.7, ramp(o.trim, 0.55)], [1, ramp(o.trim, 0.95)]])}" stroke-width="9" stroke-linejoin="round"/>`);
    put(`<path d="${whole}" fill="${ramp(pal, 0)}" stroke="${ramp(pal, 0)}" stroke-width="3" stroke-linejoin="round"/>`);
    put(`<path d="M${P(a)}Q${P(c1)} ${P(tip)}Q${P(cr)} ${P(r)}Z" fill="${lin(m(r), m(tip), [[0, ramp(pal, 0.42 + lift)], [0.35, ramp(pal, 0.66 + lift)], [0.6, ramp(pal, 0.86 + lift)], [0.78, ramp(pal, 0.62 + lift)], [1, ramp(pal, 0.8 + lift)]])}"/>`);
    put(`<path d="M${P(r)}Q${P(cr)} ${P(tip)}Q${P(c2)} ${P(b)}Z" fill="${lin(m(r), m(tip), [[0, ramp(pal, 0.14 + lift)], [0.45, ramp(pal, 0.36 + lift)], [0.75, ramp(pal, 0.24 + lift)], [1, ramp(pal, 0.45 + lift)]])}"/>`);
    put(`<path d="M${P(r)}Q${P(cr)} ${P(tip)}" fill="none" stroke="${ramp(pal, 1)}" stroke-width="1.1" opacity=".75"/>`);
  }

  // Cut stone: girdle polygon → table polygon, facets shaded by direction, inner light from below.
  function gem(poly, pal, o = {}) {
    const p = cw(poly);
    const b = box(p);
    const c = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
    const k = o.table ?? 0.56;
    const q = p.map((v) => [c[0] + (v[0] - c[0]) * k, c[1] + (v[1] - c[1]) * k]);
    outline(p, o.edge || ramp(pal, 0), o.line ?? 2.6);
    p.forEach((a, i) => {
      const j = (i + 1) % p.length;
      const nrm = normal(a, p[j]);
      const t = 0.5 + 0.34 * (nrm[0] * LIGHT[0] + nrm[1] * LIGHT[1]) + (i % 2 ? 0.06 : -0.04);
      const mid = [(a[0] + p[j][0]) / 2, (a[1] + p[j][1]) / 2];
      const qm = [(q[i][0] + q[j][0]) / 2, (q[i][1] + q[j][1]) / 2];
      put(`<path d="${d([a, mid, qm, q[i]])}" fill="${ramp(pal, t + 0.07)}"/><path d="${d([mid, p[j], q[j], qm])}" fill="${ramp(pal, t - 0.07)}"/>`);
    });
    const h = b[3] - b[1];
    fill(q, lin([c[0] - h * 0.12, b[1]], [c[0] + h * 0.12, b[3]], [[0, ramp(pal, 0.34)], [0.45, ramp(pal, 0.56)], [1, ramp(pal, 0.8)]]));
    fill(q, rad(c[0], c[1] + h * 0.16, h * 0.34, [[0, ramp(pal, 1), 0.95], [0.4, ramp(pal, 0.8), 0.5], [1, ramp(pal, 0.6), 0]]));
    // Light half of the table, then one crisp window reflection.
    const top = q.reduce((m, v) => (v[1] < m[1] ? v : m));
    const bot = q.reduce((m, v) => (v[1] > m[1] ? v : m));
    fill([...q.filter((v) => v[0] < c[0] - 0.5), bot, top].sort((u, v) => Math.atan2(u[1] - c[1], u[0] - c[0] + 1) - Math.atan2(v[1] - c[1], v[0] - c[0] + 1)), '#fff', ' opacity=".16"');
    put(`<path d="${d(q)}" fill="none" stroke="${ramp(pal, 0.92)}" stroke-width="${o.fine ?? 1.1}" opacity=".85"/>`);
    const w = b[2] - b[0];
    fill([[c[0] - w * 0.17, c[1] - h * 0.13], [c[0] - w * 0.03, c[1] - h * 0.2], [c[0] - w * 0.05, c[1] - h * 0.05], [c[0] - w * 0.17, c[1] + h * 0.02]], '#fff', ' opacity=".82"');
  }
  // Long crystal shard standing on (x, y), leaning by deg.
  function shard(x, y, len, w, deg, pal, o = {}) {
    const r = (deg * Math.PI) / 180;
    const at = (u, v) => [CX + x + u * Math.cos(r) + v * Math.sin(r), y + u * Math.sin(r) - v * Math.cos(r)];
    const L = [at(-w, 0), at(-w * 1.15, len * 0.5), at(0, len)];
    const R = [at(w, 0), at(w * 1.1, len * 0.42), at(0, len)];
    const ridge = [at(w * 0.16, 0), at(w * 0.15, len * 0.46)];
    const t = 0.5 - (deg / 90) * 0.18 + (o.lift || 0);
    outline([L[0], L[1], L[2], R[1], R[0]], ramp(pal, 0), 3);
    const g = (k) => lin(at(0, 0), at(0, len), [[0, ramp(pal, t + k - 0.25)], [0.6, ramp(pal, t + k)], [1, ramp(pal, t + k + 0.18)]]);
    fill([L[0], L[1], ridge[1], ridge[0]], g(0.18));
    fill([ridge[0], ridge[1], R[1], R[0]], g(-0.14));
    fill([L[1], L[2], ridge[1]], ramp(pal, t + 0.42));
    fill([L[2], R[1], ridge[1]], ramp(pal, t + 0.08));
    put(`<path d="M${[ridge[0], ridge[1], L[2]].map((p) => p.map(n1).join(' ')).join('L')}M${[ridge[1], L[1]].map((p) => p.map(n1).join(' ')).join('L')}" fill="none" stroke="#fff" stroke-width="1" opacity=".7"/>`);
  }
  const disc = (x, y, r, pal) => put(`<circle cx="${n1(x)}" cy="${n1(y)}" r="${r}" fill="${ramp(pal, 0)}"/><circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r * 0.8)}" fill="${rad(x - r * 0.3, y - r * 0.4, r * 1.2, [[0, ramp(pal, 1)], [0.4, ramp(pal, 0.65)], [1, ramp(pal, 0.2)]])}"/>`);
  // Engraved seam: dark cut with a lit lower lip.
  const seam = (pts, pal) => {
    const line = `M${pts.map((p) => `${n1(p[0])} ${n1(p[1])}`).join('L')}`;
    put(`<path d="${line}" fill="none" stroke="${ramp(pal, 0)}" stroke-width="2"/><path d="${line}" transform="translate(.9 1.2)" fill="none" stroke="${ramp(pal, 0.85)}" stroke-width=".8" opacity=".6"/>`);
  };
  const star = (x, y, n, R, r, pal, turn = 0) => {
    const at = (i, rr) => [x + Math.sin((i * Math.PI) / n + turn) * rr, y - Math.cos((i * Math.PI) / n + turn) * rr];
    const pts = Array.from({ length: n * 2 }, (_, i) => at(i, i % 2 ? r : typeof R === 'function' ? R(i / 2) : R));
    shadow(pts, 3, 0.6);
    outline(pts, ramp(pal, 0), 2.6);
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length];
      const t = lit(normal(p, q)) + 0.06;
      fill([[x, y], p, q], ramp(pal, i % 2 ? t - 0.08 : t + 0.16));
    });
  };
  const both = (f) => { f(-1); f(1); };
  draw({ put, sym, side, part, frame, bevel, face, inset, blade, gem, shard, disc, seam, star, both, shadow, outline, fill, lin, rad, ramp, d });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><defs><filter id="s" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter>${defs.join('')}</defs>${body}</svg>\n`;
}

const M = METAL;
const EMBLEMS = {
  // Squat heater shield: thick copper, rivets, one amber stone.
  bronze: ({ sym, side, part, frame, gem, disc, seam, both }) => {
    both((s) => {
      part(side([[58, 44], [98, 34], [108, 60], [100, 120], [76, 168], [50, 180]], s), 8, M.copperDark);
      seam(side([[74, 84], [104, 78]], s), M.copperDark);
      seam(side([[74, 126], [98, 122]], s), M.copperDark);
    });
    part(sym([[0, 20], [22, 34], [46, 36], [46, 66], [0, 70]]), 6, M.copper);
    frame(sym([[0, 44], [34, 54], [76, 46], [80, 112], [58, 172], [0, 226]]), 26, M.copper, M.copperDark, { p0: 0.12, p1: 0.34, p2: 0.1 });
    part(sym([[0, 168], [34, 136], [34, 154], [0, 190]]), 4, M.copper);
    part(sym([[0, 74], [34, 98], [34, 130], [0, 162]]), 7, M.copper);
    gem(sym([[0, 90], [20, 106], [20, 124], [0, 146]]), GEM.amber);
    both((s) => [[66, 60], [69, 108], [50, 162]].forEach(([x, y]) => disc(128 + x * s, y, 5, M.copper)));
  },

  // Tall kite shield between two pairs of polished scythes.
  silver: ({ sym, side, part, frame, gem, blade, both }) => {
    both((s) => {
      blade([[60, 178], [104, 170], [104, 124], [84, 150], [58, 150]], M.silver, s, { lift: -0.12 });
      blade([[40, 214], [78, 208], [86, 168], [64, 186], [40, 184]], M.silver, s, { lift: -0.16 });
      blade([[62, 150], [128, 108], [94, 24], [92, 84], [62, 96]], M.silver, s);
    });
    frame(sym([[0, 38], [30, 58], [74, 50], [72, 118], [50, 178], [0, 232]]), 24, M.silver, M.steel, { p0: 0.5, p1: 0.36, p2: 0.14 });
    part(sym([[0, 10], [13, 36], [28, 52], [15, 66], [0, 84]]), 8, M.silver);
    part(sym([[0, 76], [38, 128], [0, 208]]), 9, M.silver);
    gem(sym([[0, 94], [25, 128], [0, 182]]), GEM.ice, { table: 0.5 });
    gem(sym([[0, 34], [8, 47], [0, 64]]), GEM.ice, { table: 0.4, line: 1.6 });
    both((s) => gem(side([[86, 98], [93, 110], [86, 126], [79, 110]], s), GEM.ice, { table: 0.4, line: 1.6 }));
  },

  // Hexagonal crest with three stepped wing plates a side.
  gold: ({ sym, side, part, frame, gem, seam, both }) => {
    both((s) => {
      part(side([[34, 156], [90, 152], [76, 178], [34, 180]], s), 6, M.goldDark);
      part(side([[40, 124], [108, 112], [94, 146], [40, 158]], s), 7, M.gold, { lo: 0.26, hi: 0.5 });
      part(side([[40, 84], [84, 66], [122, 24], [114, 90], [98, 110], [40, 130]], s), 9, M.gold);
      seam(side([[58, 116], [92, 98], [106, 58]], s), M.gold);
    });
    part(sym([[0, 172], [38, 160], [50, 180], [0, 240]]), 10, M.goldDark, { hi: 0.7 });
    part(sym([[0, 14], [14, 40], [40, 30], [48, 72], [0, 76]]), 8, M.gold);
    frame(sym([[0, 48], [56, 82], [56, 154], [0, 196]]), 28, M.gold, M.goldDark, { p0: 0.16, p1: 0.42, p2: 0.12 });
    gem(sym([[0, 86], [24, 108], [24, 134], [0, 162]]), GEM.topaz);
    gem(sym([[0, 26], [6, 36], [0, 48]]), GEM.topaz, { table: 0.4, line: 1.6 });
  },

  // Two facing brackets hold a floating cyan prism: an open insignia, no shield.
  platinum: ({ sym, side, part, gem, blade, both, fill, rad }) => {
    both((s) => {
      blade([[76, 96], [112, 72], [104, 12], [88, 56], [56, 66]], M.teal, s);
      blade([[70, 176], [116, 160], [126, 108], [104, 136], [80, 140]], M.teal, s);
    });
    fill(sym([[0, 50], [60, 124], [0, 210]]), rad(128, 128, 78, [[0, '#4fe9ee', 0.5], [1, '#4fe9ee', 0]]));
    both((s) => {
      part(side([[20, 24], [58, 46], [106, 122], [62, 194], [8, 244], [12, 206], [40, 170], [66, 122], [42, 78], [20, 60]], s), 9, M.platinum);
      part(side([[58, 80], [84, 122], [58, 162], [72, 122]], s), 3, M.teal, { shadow: false, hi: 0.8, line: 2 });
    });
    gem(sym([[0, 62], [28, 98], [28, 140], [0, 190]]), GEM.cyan, { table: 0.58 });
    gem(sym([[0, 14], [10, 32], [0, 52]]), GEM.cyan, { table: 0.4, line: 2 });
  },

  // A brilliant-cut stone in a burst of shards, gripped by a steel claw.
  diamond: ({ sym, side, part, shard, both, put, fill, outline, lin, ramp }) => {
    const G = GEM.diamond;
    both((s) => {
      shard(48 * s, 128, 76, 10, 66 * s, G, { lift: -0.2 });
      shard(36 * s, 124, 112, 14, 40 * s, G, { lift: -0.08 });
    });
    both((s) => shard(18 * s, 112, 78, 11, 17 * s, G, { lift: -0.16 }));
    shard(0, 112, 108, 17, 0, G, { lift: 0.06 });
    both((s) => part(side([[92, 112], [104, 124], [62, 186], [0, 248], [0, 226], [52, 172]], s), 6, M.silver));
    // Stone: table, crown, girdle, pavilion.
    const stone = [[0, 84], [46, 84], [80, 120], [0, 222]];
    outline(sym(stone), ramp(G, 0), 4);
    const C = (x, y) => [128 + x, y];
    const f = (pts, t) => fill(pts.map(([x, y]) => C(x, y)), lin(C(pts[0][0], pts[0][1]), C(pts[2][0], pts[2][1]), [[0, ramp(G, t + 0.1)], [1, ramp(G, t - 0.1)]]));
    f([[-46, 84], [-24, 104], [-80, 120]], 0.86); f([[-46, 84], [0, 84], [-24, 104]], 0.68); f([[0, 84], [24, 104], [-24, 104]], 0.94);
    f([[0, 84], [46, 84], [24, 104]], 0.6); f([[46, 84], [80, 120], [24, 104]], 0.48);
    f([[-80, 120], [-24, 104], [-36, 124]], 0.6); f([[-24, 104], [0, 126], [-36, 124]], 0.82); f([[-24, 104], [24, 104], [0, 126]], 0.72);
    f([[24, 104], [36, 124], [0, 126]], 0.55); f([[24, 104], [80, 120], [36, 124]], 0.36);
    f([[-80, 120], [-36, 124], [0, 222]], 0.5); f([[-36, 124], [0, 126], [0, 222]], 0.76); f([[0, 126], [36, 124], [0, 222]], 0.44); f([[36, 124], [80, 120], [0, 222]], 0.2);
    fill([C(-36, 124), C(-20, 125), C(0, 190), C(0, 222)], '#fff', ' opacity=".42"');
    fill([C(14, 126), C(24, 125), C(4, 196)], '#fff', ' opacity=".22"');
    put('<path d="M48 120L92 124L128 126L164 124L208 120M82 84L104 104L152 104L174 84M104 104L92 124M104 104L128 126L152 104L164 124M92 124L128 222L164 124M128 126V222" fill="none" stroke="#fff" stroke-width="1.1" stroke-linejoin="round" opacity=".72"/>');
    part(sym([[0, 206], [16, 218], [0, 250]]), 5, M.silver);
  },

  // Crescents closing around a three-point crown blade.
  master: ({ sym, side, part, frame, gem, blade, both, put, lin, ramp }) => {
    put(`<circle cx="128" cy="124" r="70" fill="${ramp(M.violetDark, 0.12)}" stroke="${ramp(M.violetDark, 0)}" stroke-width="16"/><circle cx="128" cy="124" r="70" fill="none" stroke="${lin([70, 60], [190, 190], [[0, ramp(M.violet, 0.95)], [0.4, ramp(M.violet, 0.45)], [0.6, ramp(M.violet, 0.7)], [1, ramp(M.violet, 0.2)]])}" stroke-width="10"/>`);
    both((s) => {
      blade([[0, 246], [124, 214], [116, 62], [94, 164], [0, 204]], M.violet, s, { ridge: 0.4 });
      blade([[20, 214], [96, 182], [92, 44], [70, 138], [20, 176]], M.orchid, s, { ridge: 0.42, lift: -0.06 });
    });
    frame(sym([[0, 8], [21, 84], [60, 44], [46, 142], [0, 218]]), 19, M.orchid, M.violet, { p0: 0.16, p1: 0.4, p2: 0.12 });
    part(sym([[0, 56], [9, 100], [22, 124], [0, 160]]), 6, M.orchid);
    gem(sym([[0, 106], [12, 124], [0, 148]]), GEM.amethyst, { table: 0.5, line: 2 });
    part(sym([[0, 206], [18, 220], [0, 252]]), 6, M.violet);
    both((s) => gem(side([[84, 150], [90, 160], [80, 174], [76, 160]], s), GEM.amethyst, { table: 0.4, line: 1.6 }));
  },

  // Crimson enamel shield on four golden feathers a side.
  grandmaster: ({ sym, side, part, frame, gem, blade, star, both }) => {
    both((s) => {
      blade([[42, 196], [88, 186], [102, 146], [78, 164], [42, 166]], M.crimson, s, { lift: 0.04 });
      blade([[42, 172], [104, 158], [116, 106], [86, 132], [42, 138]], M.gold, s, { lift: -0.06 });
      blade([[42, 144], [112, 126], [124, 64], [92, 98], [42, 106]], M.gold, s);
      blade([[42, 112], [108, 90], [122, 14], [86, 62], [42, 70]], M.gold, s, { lift: 0.04 });
    });
    both((s) => part(side([[0, 214], [34, 196], [58, 204], [66, 222], [40, 220], [0, 246]], s), 6, M.gold));
    frame(sym([[0, 54], [62, 46], [58, 142], [42, 186], [0, 222]]), 24, M.gold, M.crimson, { p0: 0.36, p1: 0.62, p2: 0.24 });
    part(sym([[0, 38], [76, 34], [66, 60], [0, 66]]), 6, M.gold);
    part(sym([[0, 6], [24, 46], [0, 88]]), 7, M.gold);
    star(128, 130, 8, (i) => (i % 4 === 0 ? 48 : i % 2 === 0 ? 34 : 25), 11, M.gold);
    gem(sym([[0, 120], [8, 130], [0, 142]]), GEM.ruby, { table: 0.4, line: 1.4 });
    gem(sym([[0, 28], [9, 44], [0, 62]]), GEM.ruby, { table: 0.42, line: 1.8 });
    gem(sym([[0, 196], [10, 212], [0, 234]]), GEM.ruby, { table: 0.42, line: 3, edge: M.gold[1] });
  },

  // Obsidian lozenge, crowned, before a golden sunburst with black-and-gold wings.
  conqueror: ({ sym, side, part, frame, gem, blade, star, both }) => {
    star(128, 122, 16, (i) => (i % 2 ? 96 : 116), 70, M.gold);
    both((s) => {
      blade([[30, 212], [94, 204], [104, 164], [78, 178], [34, 184]], M.onyx, s, { trim: M.gold, lift: 0.02 });
      blade([[38, 186], [116, 176], [119, 112], [90, 144], [44, 154]], M.onyx, s, { trim: M.gold, lift: 0.06 });
      blade([[44, 154], [114, 136], [110, 52], [88, 104], [52, 116]], M.onyx, s, { trim: M.gold, lift: 0.1 });
    });
    both((s) => part(side([[0, 252], [0, 222], [56, 168], [78, 164], [58, 200], [24, 224]], s), 6, M.gold));
    frame(sym([[0, 46], [80, 130], [0, 216]]), 19, M.gold, M.onyx, { p0: 0.5, p1: 0.2, p2: 0.42 });
    part(sym([[0, 2], [11, 34], [34, 14], [36, 42], [58, 32], [48, 72], [0, 84]]), 7, M.gold);
    star(128, 134, 4, (i) => (i % 2 ? 38 : 48), 13, M.gold);
    gem(sym([[0, 112], [15, 134], [0, 160]]), GEM.topaz, { table: 0.5, line: 2 });
    gem(sym([[0, 34], [10, 51], [0, 72]]), GEM.ruby, { table: 0.42, line: 2 });
  },
};

if (require.main === module) {
  fs.mkdirSync(OUT, { recursive: true });
  for (const [id, draw] of Object.entries(EMBLEMS)) {
    const svg = emblem(draw);
    if (/NaN|undefined/.test(svg)) throw new Error(`bad geometry: ${id}`);
    fs.writeFileSync(path.join(OUT, `${id}.svg`), svg);
    console.log(id, `${(svg.length / 1024).toFixed(1)} KB`);
  }
}
