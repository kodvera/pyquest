// Fantastik, Efsane ve Mitolojik çerçeveleri. Sözleşme: frame-engine.js başındaki açıklama.
(function paintFrames(F) {
  const PI = Math.PI;
  const TAU = PI * 2;
  const UP = -PI / 2;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const sstep = (a, b, x) => { const k = clamp01((x - a) / (b - a)); return k * k * (3 - 2 * k); };
  const bell = (p) => Math.sin(PI * clamp01(p));
  const lerp = (a, b, p) => a + (b - a) * p;
  const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, p, al = 1) => {
    const x = rgb(a); const y = rgb(b); const q = clamp01(p);
    return `rgba(${x.map((v, i) => Math.round(v + (y[i] - v) * q)).join(',')},${clamp01(al)})`;
  };
  const grad = (gr, stops) => { stops.forEach(([o, c]) => gr.addColorStop(clamp01(o), c)); return gr; };
  const lin = (g, x0, y0, x1, y1, stops) => grad(g.createLinearGradient(x0, y0, x1, y1), stops);
  const rad = (g, x, y, r0, r1, stops) => grad(g.createRadialGradient(x, y, r0, x, y, r1), stops);
  const pol = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
  function annulus(g, r0, r1) { g.beginPath(); g.arc(0, 0, r1, 0, TAU); g.arc(0, 0, r0, 0, TAU, true); g.closePath(); }
  function sector(g, r0, r1, a0, a1) { g.beginPath(); g.arc(0, 0, r1, a0, a1); g.arc(0, 0, r0, a1, a0, true); g.closePath(); }
  function poly(g, pts) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); }
  // Eğri boyunca kalınlığı değişen şerit (ejder gövdesi, kuyruk tüyleri, kollar).
  function normals(P) {
    return P.map((p, i) => {
      const a = P[Math.max(0, i - 1)]; const b = P[Math.min(P.length - 1, i + 1)];
      const dx = b[0] - a[0]; const dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1;
      return [dy / l, -dx / l];
    });
  }
  function tube(g, P, N, W, scale = 1, shift = 0, pad = 0) {
    g.beginPath();
    for (let i = 0; i < P.length; i += 1) {
      const d = W[i] * shift + W[i] * scale + pad;
      const x = P[i][0] + N[i][0] * d; const y = P[i][1] + N[i][1] * d;
      if (i) g.lineTo(x, y); else g.moveTo(x, y);
    }
    for (let i = P.length - 1; i >= 0; i -= 1) {
      const d = W[i] * shift - W[i] * scale - pad;
      g.lineTo(P[i][0] + N[i][0] * d, P[i][1] + N[i][1] * d);
    }
    g.closePath();
  }
  const curve = (n, fn) => { const P = []; for (let i = 0; i <= n; i += 1) P.push(fn(i / n)); return P; };
  function sparkle(g, H, x, y, s, color, a) {
    if (a <= 0.02) return;
    H.glow(g, x, y, s * 2, color, a * 0.45);
    g.globalAlpha = clamp01(a);
    H.star(g, x, y, s, s * 0.16, 4, 0);
    g.fillStyle = '#ffffff'; g.fill();
    g.globalAlpha = 1;
  }
  function sphere(g, x, y, r, light, mid, dark, edge) {
    g.beginPath(); g.arc(x, y, r, 0, TAU);
    g.fillStyle = rad(g, x - r * 0.35, y - r * 0.4, r * 0.05, r * 1.25, [[0, light], [0.45, mid], [1, dark]]);
    g.fill();
    if (edge) { g.lineWidth = Math.max(0.6, r * 0.12); g.strokeStyle = edge; g.stroke(); }
  }
  // Kabaşon taş: yuva + taş + parlama.
  function jewel(g, x, y, r, col, dark, shape = 'round', rot = 0) {
    g.save(); g.translate(x, y); g.rotate(rot);
    const path = (k) => {
      g.beginPath();
      if (shape === 'rhomb') { g.moveTo(0, -k * 1.15); g.lineTo(k * 0.85, 0); g.lineTo(0, k * 1.15); g.lineTo(-k * 0.85, 0); g.closePath(); }
      else if (shape === 'oval') g.ellipse(0, 0, k * 1.25, k * 0.9, 0, 0, TAU);
      else g.arc(0, 0, k, 0, TAU);
    };
    path(r + 1.8);
    g.fillStyle = lin(g, -r, -r, r, r, [[0, '#fff1b8'], [0.5, '#d9a43a'], [1, '#7a4c0a']]); g.fill();
    g.lineWidth = 0.8; g.strokeStyle = '#4a2e06'; g.stroke();
    path(r);
    g.fillStyle = rad(g, -r * 0.3, -r * 0.35, 0, r * 1.5, [[0, '#ffffff'], [0.22, col], [1, dark]]); g.fill();
    g.lineWidth = 0.6; g.strokeStyle = dark; g.stroke();
    g.beginPath(); g.ellipse(-r * 0.32, -r * 0.38, r * 0.34, r * 0.18, -0.6, 0, TAU);
    g.fillStyle = 'rgba(255,255,255,0.8)'; g.fill();
    g.restore();
  }
  const GOLD = [[0, '#6e440a'], [0.25, '#d6a033'], [0.48, '#fff4c4'], [0.62, '#f2c94c'], [1, '#7a4e0c']];

  // ---------------- Peri Tozu ----------------
  function butterfly(g, s, flap, c1, c2, edge) {
    const open = 0.22 + 0.78 * Math.abs(Math.cos(flap));
    for (const side of [-1, 1]) {
      g.save(); g.scale(s, s * side * open);
      g.beginPath();
      g.moveTo(-1, -1); g.bezierCurveTo(-4, -7, -7, -13, -11, -12); g.bezierCurveTo(-15, -9, -10, -2, -2, 0); g.closePath();
      g.fillStyle = rad(g, 0, 0, 1, 15, [[0, '#ffffff'], [0.35, c1], [1, c2]]); g.fill();
      g.lineWidth = 1 / s; g.strokeStyle = edge; g.stroke();
      g.beginPath();
      g.moveTo(1, -1); g.bezierCurveTo(4, -8, 12, -13, 12, -18); g.bezierCurveTo(11, -22, 2, -20, -2, -13); g.quadraticCurveTo(-3, -6, 0, -1); g.closePath();
      g.fillStyle = rad(g, 0, 0, 1, 21, [[0, '#ffffff'], [0.3, c1], [0.85, c2], [1, edge]]); g.fill(); g.stroke();
      g.beginPath(); g.arc(8, -16, 1.6, 0, TAU); g.arc(4, -14, 1, 0, TAU); g.arc(-8, -10, 1.3, 0, TAU);
      g.fillStyle = 'rgba(255,255,255,0.95)'; g.fill();
      g.restore();
    }
    g.beginPath(); g.ellipse(0, 0, 7 * s, 1.8 * s, 0, 0, TAU); g.fillStyle = edge; g.fill();
    g.beginPath(); g.moveTo(6 * s, -0.5 * s); g.quadraticCurveTo(10 * s, -2 * s, 12 * s, -4.5 * s);
    g.moveTo(6 * s, 0.5 * s); g.quadraticCurveTo(10 * s, 2 * s, 12 * s, 4.5 * s);
    g.lineWidth = 0.9; g.strokeStyle = edge; g.stroke();
  }
  function leaf(g, x, y, ang, L, w, fill, edge) {
    g.save(); g.translate(x, y); g.rotate(ang);
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * 0.45, -w, L, 0); g.quadraticCurveTo(L * 0.45, w, 0, 0); g.closePath();
    g.fillStyle = fill; g.fill(); g.lineWidth = 0.8; g.strokeStyle = edge; g.stroke();
    g.restore();
  }
  F.register('frame-fairy-dust', {
    draw(g, t, H) {
      annulus(g, 92, 146);
      g.fillStyle = rad(g, 0, 0, 92, 146, [[0, H.rgba('#ffb8f0', 0.5)], [0.4, H.rgba('#b9a6ff', 0.2)], [1, H.rgba('#9fe8ff', 0)]]);
      g.fill();
      annulus(g, 94, 114);
      g.fillStyle = rad(g, 0, 0, 94, 114, [[0, H.rgba('#5a3a8a', 0.9)], [0.35, H.rgba('#c8a8ff', 0.75)], [0.7, H.rgba('#9fe8e0', 0.55)], [1, H.rgba('#6a8ad8', 0.15)]]);
      g.fill();
      // iç içe geçen iki sarmaşık
      [[0, '#d9a8ff'], [PI, '#8fe8d8']].forEach(([ph, col]) => {
        g.beginPath();
        for (let i = 0; i <= 144; i += 1) {
          const a = (i / 144) * TAU; const r = 106 + 5 * Math.sin(a * 9 + ph + t * 0.5);
          if (i) g.lineTo(Math.cos(a) * r, Math.sin(a) * r); else g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        g.closePath(); g.lineWidth = 5.4; g.strokeStyle = '#3c2358'; g.stroke();
        g.lineWidth = 3; g.strokeStyle = col; g.stroke();
      });
      for (let i = 0; i < 18; i += 1) {
        const a = (i / 18) * TAU + 0.1; const out = i % 2 ? 1 : -1;
        const [x, y] = pol(a, 106 + 5 * Math.sin(a * 9 + t * 0.5));
        leaf(g, x, y, a + PI / 2 + out * 0.9, 15, 5.5, out > 0 ? '#9ee6b8' : '#7fd0c4', '#2a4a48');
      }
      // çiçekler
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * TAU + 0.45; const [x, y] = pol(a, 113);
        const bloom = 1 + 0.1 * Math.sin(t * 1.4 + i);
        g.save(); g.translate(x, y); g.rotate(a + t * 0.15);
        for (let k = 0; k < 5; k += 1) {
          g.rotate(TAU / 5);
          g.beginPath(); g.ellipse(5.5 * bloom, 0, 5.5 * bloom, 3.4, 0, 0, TAU);
          g.fillStyle = rad(g, 0, 0, 0, 9, [[0, '#fff4fb'], [0.6, '#ffb3e6'], [1, '#d66bc0']]); g.fill();
          g.lineWidth = 0.7; g.strokeStyle = '#7a2c6a'; g.stroke();
        }
        sphere(g, 0, 0, 2.4, '#fffbd0', '#ffd34a', '#c07a10');
        g.restore();
      }
      H.particles(18, t, 0.22, (p, i, rand) => {
        const [x, y] = pol(rand(2) * TAU + p * 0.5, 98 + rand(3) * 48);
        sparkle(g, H, x, y - p * 8, 2 + rand(4) * 3.5, rand(5) > 0.5 ? '#ffc8f4' : '#a8f0ff', bell(p));
      }, 3);
      // ışık kelebekleri ve parıltı izleri
      const pos = (i, tt) => pol(tt * 0.3 + (i * TAU) / 3 + 0.3 * Math.sin(tt * 0.8 + i * 2), 126 + 6 * Math.sin(tt * 1.1 + i * 2.3));
      const pals = [['#ff9ee6', '#c03aa8'], ['#8fe6ff', '#2a86c8'], ['#d4b0ff', '#7a3ad6']];
      for (let i = 0; i < 3; i += 1) {
        for (let k = 12; k >= 1; k -= 1) {
          const [x, y] = pos(i, t - k * 0.11);
          const jx = 4 * Math.sin(k * 2.1 + t * 2); const jy = 4 * Math.cos(k * 1.7 + t * 1.6);
          sparkle(g, H, x + jx, y + jy, 3.4 * (1 - k / 14), pals[i][0], (1 - k / 13) * (0.6 + 0.4 * Math.sin(t * 4 + k)));
        }
      }
      for (let i = 0; i < 3; i += 1) {
        const [x, y] = pos(i, t); const [x1, y1] = pos(i, t + 0.05); const [x0, y0] = pos(i, t - 0.05);
        H.glow(g, x, y, 32, pals[i][0], 0.5);
        g.save(); g.translate(x, y); g.rotate(Math.atan2(y1 - y0, x1 - x0));
        butterfly(g, 1.4, t * TAU * 1.7 + i * 2, pals[i][0], pals[i][1], '#2a1440');
        g.restore();
      }
    },
  });

  // ---------------- Kadim Rün ----------------
  const RUNE = [[0, -9, 6, -4], [0, -9, -6, -4], [0, -3, 6, 2], [0, -3, -6, 2], [0, 2, 6, 8], [0, 2, -6, 8], [-5, -6, 5, 6], [5, -6, -5, 6], [0, 9, 6, 4], [-6, -9, 0, -3]];
  function runePath(g, H, i) {
    g.beginPath(); g.moveTo(0, -9); g.lineTo(0, 9);
    const picks = new Set([Math.floor(H.hash(i, 1) * 10), Math.floor(H.hash(i, 2) * 10)]);
    if (H.hash(i, 3) > 0.45) picks.add(Math.floor(H.hash(i, 4) * 10));
    picks.forEach((k) => { const s = RUNE[k]; g.moveTo(s[0], s[1]); g.lineTo(s[2], s[3]); });
  }
  F.register('frame-ancient-rune', {
    draw(g, t, H) {
      const rot = t * 0.12;
      const p = (t / 9 + 0.42) % 1;
      const lit = (p / 0.7) * 12; const master = 1 - sstep(0.8, 0.97, p);
      const level = (i) => sstep(i, i + 1, lit) * master;
      const glowAll = Math.min(12, lit) / 12 * master;
      annulus(g, 92, 148);
      g.fillStyle = rad(g, 0, 0, 92, 148, [[0, H.rgba('#0b1a22', 0.55)], [0.5, H.rgba('#1fb8e0', 0.12 + 0.18 * glowAll)], [1, H.rgba('#1fb8e0', 0)]]);
      g.fill();
      g.save(); g.rotate(rot);
      // taş bloklar
      const n = 12; const gap = 0.035;
      for (let i = 0; i < n; i += 1) {
        const a0 = (i * TAU) / n + gap / 2; const a1 = a0 + TAU / n - gap; const mid = (a0 + a1) / 2;
        const L = Math.cos(mid + rot + PI * 0.75);
        sector(g, 96, 131, a0, a1);
        g.fillStyle = rad(g, 0, 0, 96, 131, [[0, '#3e372e'], [0.3, '#7d7262'], [0.62, mix('#8f846f', '#a59a84', H.hash(i, 5))], [1, '#4c443a']]);
        g.fill();
        g.fillStyle = L > 0 ? `rgba(255,236,200,${0.14 * L})` : `rgba(0,0,0,${-0.22 * L})`; g.fill();
        g.lineWidth = 1.5; g.strokeStyle = '#1e1a15'; g.stroke();
        g.beginPath(); g.arc(0, 0, 129.6, a0 + 0.01, a1 - 0.01);
        g.strokeStyle = `rgba(255,240,210,${0.25 + 0.3 * Math.max(0, L)})`; g.lineWidth = 1.2; g.stroke();
        // çatlaklar
        g.beginPath();
        let [cx, cy] = pol(a0 + (a1 - a0) * H.hash(i, 6), 131);
        g.moveTo(cx, cy);
        for (let k = 1; k <= 3; k += 1) {
          [cx, cy] = pol(a0 + (a1 - a0) * H.hash(i, 6 + k), 131 - k * 5);
          g.lineTo(cx, cy);
        }
        g.strokeStyle = 'rgba(25,20,15,0.8)'; g.lineWidth = 0.8; g.stroke();
        // rün
        const lv = level(i);
        g.save(); g.translate(...pol(mid, 113.5)); g.rotate(mid + PI / 2);
        if (lv > 0.01) H.glow(g, 0, 0, 22, '#2fe0ff', 0.55 * lv);
        runePath(g, H, i);
        g.lineWidth = 3.4; g.strokeStyle = '#17130f'; g.stroke();
        if (lv > 0.01) {
          g.lineWidth = 4.2; g.strokeStyle = H.rgba('#19b8e8', 0.55 * lv); g.stroke();
          g.lineWidth = 1.8; g.strokeStyle = mix('#5fe6ff', '#f0ffff', bell(lit - i - 0.2), lv); g.stroke();
        } else {
          g.save(); g.translate(0.7, 0.7); runePath(g, H, i); g.lineWidth = 0.9; g.strokeStyle = 'rgba(255,240,210,0.25)'; g.stroke(); g.restore();
        }
        g.restore();
      }
      // dört kilit taşı
      for (let k = 0; k < 4; k += 1) {
        g.save(); g.rotate((k * PI) / 2);
        poly(g, [[100, -15], [134, -14], [150, 0], [134, 14], [100, 15]]);
        g.fillStyle = lin(g, 0, -15, 0, 15, [[0, '#b4a890'], [0.45, '#857a66'], [1, '#3e372e']]); g.fill();
        g.lineWidth = 1.6; g.strokeStyle = '#1e1a15'; g.stroke();
        g.beginPath(); g.moveTo(101, -14); g.lineTo(134, -13); g.lineTo(148, 0);
        g.strokeStyle = 'rgba(255,240,215,0.5)'; g.lineWidth = 1.2; g.stroke();
        poly(g, [[106, -9], [130, -8], [140, 0], [130, 8], [106, 9]]);
        g.lineWidth = 1; g.strokeStyle = 'rgba(20,16,12,0.6)'; g.stroke();
        const e = 0.35 + 0.65 * glowAll * (0.75 + 0.25 * Math.sin(t * 2 + k));
        H.glow(g, 124, 0, 20, '#38e8ff', 0.7 * e);
        poly(g, [[114, 0], [124, -6.5], [134, 0], [124, 6.5]]);
        g.fillStyle = lin(g, 114, -6, 134, 6, [[0, mix('#2a7a8a', '#ffffff', e)], [0.5, mix('#1f5a6a', '#7ff0ff', e)], [1, '#0a3040']]); g.fill();
        g.lineWidth = 1; g.strokeStyle = '#0a2a33'; g.stroke();
        g.restore();
      }
      g.restore();
      // bronz iç halka
      annulus(g, 92, 97.5);
      g.fillStyle = rad(g, 0, 0, 92, 97.5, [[0, '#4a3010'], [0.5, '#c89a4a'], [1, '#5a3a12']]); g.fill();
      H.particles(14, t, 0.3, (q, i, rand) => {
        const [x, y] = pol(rand(2) * TAU + q * 0.4, 112 + q * 38);
        const a = bell(q) * (0.25 + 0.75 * glowAll);
        H.glow(g, x, y, 6, '#5ff0ff', a * 0.8);
        g.fillStyle = H.rgba('#e8ffff', a); g.fillRect(x - 1, y - 1, 2, 2);
      }, 7);
    },
  });

  // ---------------- Gizemli Portal ----------------
  F.register('frame-mystic-portal', {
    draw(g, t, H) {
      const spin = t * 0.45;
      H.glow(g, 0, 0, 150, '#7a2cff', 0.45);
      // girdap kütlesi: dönen konik bantlar
      annulus(g, 92, 134);
      const cg = g.createConicGradient ? g.createConicGradient(-spin * 1.3, 0, 0) : null;
      if (cg) {
        for (let k = 0; k <= 12; k += 1) cg.addColorStop(k / 12, k % 2 ? '#2a0a66' : '#6a1ec8');
        g.fillStyle = cg; g.fill();
      }
      g.fillStyle = rad(g, 0, 0, 92, 134, [[0, 'rgba(255,220,255,0.55)'], [0.25, 'rgba(60,10,140,0.1)'], [0.8, 'rgba(10,2,30,0.35)'], [1, 'rgba(10,2,30,0.95)']]); g.fill();
      H.ring(g, 134, 1.4, '#14042e');
      const arms = (count, off, w0, r0, r1, curl, pad, fill, edge) => {
        for (let k = 0; k < count; k += 1) {
          const a0 = (k * TAU) / count - spin + off;
          const Pt = curve(26, (s) => pol(a0 + curl * s * (1.25 - 0.25 * s), r0 - (r0 - r1) * s));
          const Wt = Pt.map((_, j) => w0 * Math.pow(Math.sin(PI * Math.min(1, (j / 26) * 1.04)), 0.6) + 0.3);
          tube(g, Pt, normals(Pt), Wt, 1, 0, pad);
          g.fillStyle = fill; g.fill();
          if (edge) { g.lineWidth = 1.1; g.strokeStyle = edge; g.stroke(); }
        }
      };
      const violet = rad(g, 0, 0, 92, 150, [[0, '#ffffff'], [0.15, '#f4c6ff'], [0.45, '#c04cff'], [0.8, '#6a1ed8'], [1, '#3a0c90']]);
      arms(7, 0, 9, 150, 93, 1.6, 0, violet, '#1c0446');
      arms(7, 0.02, 2.6, 146, 95, 1.6, 0, rad(g, 0, 0, 92, 150, [[0, '#ffffff'], [0.4, '#ffe0ff'], [1, H.rgba('#ff9ae8', 0.4)]]));
      arms(7, PI / 7, 4, 140, 94, 1.8, 0, rad(g, 0, 0, 92, 140, [[0, '#e8fdff'], [0.35, '#55d0ff'], [1, '#2a50d8']]), H.rgba('#0a1a50', 0.9));
      // ters dönen büyü yazısı halkası
      g.save(); g.rotate(-spin * 0.6);
      g.setLineDash([3, 4, 9, 4]); H.ring(g, 120, 2, H.rgba('#ffe8ff', 0.75)); g.setLineDash([]);
      for (let k = 0; k < 6; k += 1) {
        const [x, y] = pol((k * TAU) / 6, 120);
        H.star(g, x, y, 4.5, 1.6, 4, (k * TAU) / 6); g.fillStyle = '#fff0ff'; g.fill();
        g.lineWidth = 0.8; g.strokeStyle = '#3a0a6a'; g.stroke();
      }
      g.restore();
      // iç dudak
      annulus(g, 92, 101);
      g.fillStyle = rad(g, 0, 0, 92, 101, [[0, '#ffffff'], [0.4, '#e8b0ff'], [1, H.rgba('#8a2cff', 0)]]); g.fill();
      H.particles(20, t, 0.55, (p, i, rand) => {
        const th = rand(2) * TAU - spin + p * 1.1; const r = 100 + p * 50;
        const [x0, y0] = pol(th - 0.1, r - 8); const [x, y] = pol(th, r);
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y);
        g.lineWidth = 1.8; g.strokeStyle = H.rgba(rand(3) > 0.5 ? '#ffe0ff' : '#b8f4ff', bell(p) * 0.95); g.stroke();
        g.fillStyle = H.rgba('#ffffff', bell(p)); g.fillRect(x - 1, y - 1, 2, 2);
      }, 11);
    },
  });

  // ---------------- Buz Muhafızı ----------------
  function shard(g, ang, r0, len, w, glint) {
    g.save(); g.rotate(ang);
    const tip = r0 + len; const mid = r0 + len * 0.68;
    poly(g, [[r0, 0], [r0, -w * 0.55], [mid, -w], [tip, 0]]);
    g.fillStyle = lin(g, r0, 0, tip, 0, [[0, '#a8dcf8'], [1, '#f6feff']]); g.fill();
    poly(g, [[r0, 0], [r0, w * 0.55], [mid, w], [tip, 0]]);
    g.fillStyle = lin(g, r0, 0, tip, 0, [[0, '#1f5a96'], [0.6, '#4d98d6'], [1, '#9fd8f6']]); g.fill();
    poly(g, [[mid, -w], [tip, 0], [mid, w], [mid + (tip - mid) * 0.35, 0]]);
    g.fillStyle = 'rgba(255,255,255,0.28)'; g.fill();
    g.beginPath(); g.moveTo(r0, -w * 0.55); g.lineTo(mid, -w); g.lineTo(tip, 0); g.lineTo(mid, w); g.lineTo(r0, w * 0.55);
    g.lineWidth = 1.3; g.strokeStyle = '#0f2c50'; g.stroke();
    g.beginPath(); g.moveTo(r0, 0); g.lineTo(tip, 0); g.moveTo(mid, -w); g.lineTo(mid + (tip - mid) * 0.35, 0); g.lineTo(mid, w);
    g.lineWidth = 0.7; g.strokeStyle = 'rgba(255,255,255,0.75)'; g.stroke();
    if (glint > 0.02) {
      g.beginPath(); g.moveTo(r0 + len * 0.2, -w * 0.45); g.lineTo(tip - 1, -0.5);
      g.lineWidth = 1.6; g.strokeStyle = `rgba(255,255,255,${glint})`; g.stroke();
    }
    g.restore();
  }
  function flake(g, x, y, s, rot, a) {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.beginPath();
    for (let k = 0; k < 6; k += 1) {
      const c = Math.cos((k * PI) / 3); const sn = Math.sin((k * PI) / 3);
      g.moveTo(0, 0); g.lineTo(c * s, sn * s);
      const bx = c * s * 0.55; const by = sn * s * 0.55; const c2 = Math.cos((k * PI) / 3 + 0.7) * s * 0.3; const s2 = Math.sin((k * PI) / 3 + 0.7) * s * 0.3;
      const c3 = Math.cos((k * PI) / 3 - 0.7) * s * 0.3; const s3 = Math.sin((k * PI) / 3 - 0.7) * s * 0.3;
      g.moveTo(bx, by); g.lineTo(bx + c2, by + s2); g.moveTo(bx, by); g.lineTo(bx + c3, by + s3);
    }
    g.lineWidth = 1.8; g.strokeStyle = `rgba(30,90,150,${0.55 * a})`; g.stroke();
    g.lineWidth = 0.8; g.strokeStyle = `rgba(255,255,255,${a})`; g.stroke();
    g.restore();
  }
  F.register('frame-frost-guardian', {
    draw(g, t, H) {
      H.glow(g, 0, -118, 80, '#8fe0ff', 0.5);
      // süzülen ayaz
      for (let k = 0; k < 7; k += 1) {
        const a = (k * TAU) / 7 + t * 0.07 * (k % 2 ? 1 : -1);
        const [x, y] = pol(a, 120 + 8 * Math.sin(t * 0.5 + k));
        g.save(); g.translate(x, y); g.rotate(a + PI / 2); g.scale(2.3, 1);
        H.glow(g, 0, 0, 16, '#cfefff', 0.32); g.restore();
      }
      annulus(g, 92, 107);
      g.fillStyle = rad(g, 0, 0, 92, 107, [[0, '#4f8fc4'], [0.45, '#d8f2ff'], [0.75, '#9fd0f0'], [1, '#3a78b0']]); g.fill();
      H.ring(g, 107, 1.4, '#0f2c50');
      // ayaz dokusu
      g.beginPath();
      for (let k = 0; k < 40; k += 1) {
        const a = (k * TAU) / 40; const [x0, y0] = pol(a, 98); const [x1, y1] = pol(a + 0.04, 104);
        g.moveTo(x0, y0); g.lineTo(x1, y1);
      }
      g.lineWidth = 0.7; g.strokeStyle = 'rgba(255,255,255,0.7)'; g.stroke();
      const sweep = ((t / 4.5) % 1) * 2.4 - 1.2;
      const glint = (a) => Math.pow(bell((a - UP - sweep) / 0.5 + 0.5), 2);
      // halka çevresindeki küçük kristaller
      for (let k = 0; k < 24; k += 1) {
        const a = (k * TAU) / 24 + PI / 24;
        if (Math.abs(Math.atan2(Math.sin(a - UP), Math.cos(a - UP))) < 0.75) continue;
        shard(g, a, 103, 9 + 7 * H.hash(k, 2) + (k % 2 ? 0 : 4), 4.5, glint(a) * 0.6);
      }
      // kristal taç
      const crown = [[-0.68, 13, 5], [0.68, 13, 5], [-0.56, 19, 6], [0.56, 19, 6], [-0.42, 26, 7], [0.42, 26, 7], [-0.25, 36, 8.5], [0.25, 36, 8.5], [-0.11, 30, 6], [0.11, 30, 6], [0, 47, 10.5]];
      crown.forEach(([da, len, w]) => shard(g, UP + da, 102, len * (1 + 0.025 * Math.sin(t * 1.3 + da * 9)), w, glint(UP + da)));
      sparkle(g, H, 0, -149 + 0.5, 6 * (0.5 + 0.5 * Math.sin(t * 1.5)), '#bff0ff', 0.4 + 0.6 * H.wave(t, 0.4));
      H.particles(16, t, 0.12, (p, i, rand) => {
        const [x, y] = pol(rand(2) * TAU, 104 + p * 44);
        flake(g, x + 6 * Math.sin(p * 6 + i), y + p * 10, 2.6 + rand(3) * 3.2, t * 0.6 * (rand(4) - 0.5) + i, bell(p));
      }, 5);
    },
  });

  // ---------------- Güneş Patlaması ----------------
  F.register('frame-solar-flare', {
    draw(g, t, H) {
      annulus(g, 92, 150);
      g.fillStyle = rad(g, 0, 0, 92, 150, [[0, H.rgba('#fff2b0', 0.9)], [0.25, H.rgba('#ffb02e', 0.55)], [0.6, H.rgba('#ff5a1a', 0.18)], [1, H.rgba('#ff3a0a', 0)]]);
      g.fill();
      const rays = (count, off, base, hw, lenFn, fill) => {
        g.beginPath();
        for (let i = 0; i < count; i += 1) {
          const a = off + (i * TAU) / count + 0.04 * Math.sin(t * 0.7 + i);
          const L = lenFn(i); const bend = 0.07 * Math.sin(t * 1.6 + i * 2.3);
          const [x0, y0] = pol(a - hw, base); const [x1, y1] = pol(a + hw, base);
          const [tx, ty] = pol(a + bend, L);
          const [c0x, c0y] = pol(a - hw * 0.4 + bend * 0.6, lerp(base, L, 0.55));
          const [c1x, c1y] = pol(a + hw * 0.4 + bend * 0.6, lerp(base, L, 0.55));
          g.moveTo(x0, y0); g.quadraticCurveTo(c0x, c0y, tx, ty); g.quadraticCurveTo(c1x, c1y, x1, y1); g.closePath();
        }
        g.fillStyle = fill; g.fill();
      };
      rays(20, 0, 104, 0.12, (i) => 132 + 14 * H.hash(i, 1) + 8 * Math.sin(t * 1.3 + i * 1.7),
        rad(g, 0, 0, 100, 150, [[0, '#ffd23a'], [0.45, '#ff7a1a'], [1, H.rgba('#c4200a', 0)]]));
      rays(20, PI / 20, 106, 0.08, (i) => 118 + 8 * H.hash(i, 2) + 6 * Math.sin(t * 2.1 + i * 2.9),
        rad(g, 0, 0, 104, 130, [[0, '#fffbe0'], [0.4, '#ffd84a'], [1, H.rgba('#ff8a1a', 0)]]));
      // plazma yayları
      const loops = [];
      for (let j = 0; j < 3; j += 1) {
        const ph = t / 5.5 + j / 3 + 0.1; const p = ph % 1; const cyc = Math.floor(ph);
        const c = (j * TAU) / 3 + (H.hash(cyc * 3 + j, 4) - 0.5) * 1.4 - 0.6; const sp = 0.2 + 0.08 * H.hash(cyc + j, 5);
        loops.push({ p, c, sp, h: 44 * sstep(0, 0.55, p), a: Math.sqrt(bell(p)) });
      }
      const bez = (L) => {
        const [ax, ay] = pol(L.c - L.sp, 108); const [bx, by] = pol(L.c + L.sp, 108);
        const [c0x, c0y] = pol(L.c - L.sp * 1.5, 108 + L.h * 1.55); const [c1x, c1y] = pol(L.c + L.sp * 1.5, 108 + L.h * 1.55);
        return { ax, ay, bx, by, c0x, c0y, c1x, c1y };
      };
      loops.forEach((L) => {
        const b = bez(L);
        [[11, '#b8240a', 0.5], [6.5, '#ff7a18', 0.85], [2.6, '#fff2a8', 1]].forEach(([w, col, al]) => {
          g.beginPath(); g.moveTo(b.ax, b.ay); g.bezierCurveTo(b.c0x, b.c0y, b.c1x, b.c1y, b.bx, b.by);
          g.lineWidth = w; g.strokeStyle = H.rgba(col, al * L.a); g.stroke();
        });
        for (let k = 0; k < 4; k += 1) {
          const s = (t * 0.5 + k / 4) % 1; const u = 1 - s;
          const x = u * u * u * b.ax + 3 * u * u * s * b.c0x + 3 * u * s * s * b.c1x + s * s * s * b.bx;
          const y = u * u * u * b.ay + 3 * u * u * s * b.c0y + 3 * u * s * s * b.c1y + s * s * s * b.by;
          H.glow(g, x, y, 7, '#fff6c0', L.a * 0.9);
        }
      });
      // güneş yüzeyi
      annulus(g, 92, 113);
      g.fillStyle = rad(g, 0, 0, 92, 113, [[0, '#fffbe0'], [0.35, '#ffe066'], [0.75, '#ff9a1a'], [1, '#d8460c']]); g.fill();
      H.ring(g, 113, 1.6, '#8a2404');
      g.beginPath();
      for (let k = 0; k < 16; k += 1) {
        const a = (k * TAU) / 16 + t * 0.08 + H.hash(k, 7); const r = 101 + 8 * H.hash(k, 8);
        g.moveTo(...pol(a, r)); g.arc(0, 0, r, a, a + 0.15 + 0.1 * Math.sin(t + k));
      }
      g.lineWidth = 1.4; g.strokeStyle = 'rgba(255,250,220,0.65)'; g.stroke();
      H.particles(14, t, 0.4, (p, i, rand) => {
        const [x, y] = pol(rand(2) * TAU + p * 0.3, 112 + p * 38);
        H.glow(g, x, y, 5, '#ffd06a', bell(p));
        g.fillStyle = H.rgba('#fffbe0', bell(p)); g.fillRect(x - 1, y - 1, 2, 2);
      }, 9);
    },
  });

  // ---------------- Kraliyet Tacı ----------------
  F.register('frame-royal-crown', {
    draw(g, t, H) {
      H.glow(g, 0, -120, 70, '#ffd86a', 0.35);
      annulus(g, 92, 113);
      g.fillStyle = rad(g, 0, 0, 92, 113, [[0, '#3a040c'], [0.4, '#9a1028'], [0.65, '#d02642'], [1, '#4a0610']]); g.fill();
      g.beginPath();
      for (let k = 0; k < 36; k += 1) {
        const a = (k * TAU) / 36; g.moveTo(...pol(a, 95)); g.quadraticCurveTo(...pol(a + 0.05, 103), ...pol(a, 111));
      }
      g.lineWidth = 1.2; g.strokeStyle = 'rgba(40,0,8,0.45)'; g.stroke();
      annulus(g, 111, 122);
      g.fillStyle = rad(g, 0, 0, 111, 122, GOLD); g.fill();
      g.lineWidth = 1; g.strokeStyle = '#3e2604'; g.stroke();
      annulus(g, 92, 96);
      g.fillStyle = rad(g, 0, 0, 92, 96, GOLD); g.fill();
      // halkadaki inciler ve taşlar
      for (let k = 0; k < 40; k += 1) {
        const a = (k * TAU) / 40;
        if (Math.abs(Math.atan2(Math.sin(a - UP), Math.cos(a - UP))) < 0.7) continue;
        sphere(g, ...pol(a, 125.5), 2.6, '#ffffff', '#ece6d8', '#8f8778', 'rgba(60,50,40,0.6)');
      }
      const ring = [['#ff4a6a', '#5a0010', 'oval'], ['#4a8cff', '#0a1a5a', 'round'], ['#3ee08a', '#04401e', 'rhomb']];
      for (let k = 0; k < 7; k += 1) {
        const a = UP + 0.95 + (k * (TAU - 1.9)) / 6; const [c, d, s] = ring[k % 3];
        jewel(g, ...pol(a, 116.5), 4.2, c, d, s, a + PI / 2);
      }
      // taç
      const HW = 0.6; const tips = [[-0.5, 129], [-0.25, 139], [0, 145], [0.25, 139], [0.5, 129]];
      const crownPath = () => {
        g.beginPath(); g.moveTo(...pol(UP - HW, 92)); g.lineTo(...pol(UP - HW, 107));
        let prev = [-HW, 107];
        tips.forEach(([a, r], i) => {
          g.quadraticCurveTo(...pol(UP + lerp(prev[0], a, 0.85), lerp(prev[1], r, 0.15)), ...pol(UP + a, r));
          const v = i < 4 ? [(a + tips[i + 1][0]) / 2, 111] : [HW, 107];
          g.quadraticCurveTo(...pol(UP + lerp(a, v[0], 0.15), lerp(r, v[1], 0.85)), ...pol(UP + v[0], v[1]));
          prev = v;
        });
        g.lineTo(...pol(UP + HW, 92)); g.arc(0, 0, 92, UP + HW, UP - HW, true); g.closePath();
      };
      g.beginPath(); g.ellipse(0, -113, 44, 19, 0, 0, TAU);
      g.fillStyle = rad(g, -10, -134, 2, 56, [[0, '#ff6a82'], [0.45, '#b0142e'], [1, '#3a040c']]); g.fill();
      g.lineWidth = 1; g.strokeStyle = '#2a0208'; g.stroke();
      crownPath();
      g.fillStyle = lin(g, 0, -146, 0, -98, [[0, '#fff8d0'], [0.3, '#f6cf56'], [0.65, '#c88a1c'], [1, '#6e440a']]); g.fill();
      g.fillStyle = lin(g, -72, 0, 72, 0, [[0, 'rgba(60,30,0,0.5)'], [0.3, 'rgba(255,255,255,0.15)'], [0.5, 'rgba(255,255,255,0)'], [1, 'rgba(60,30,0,0.55)']]); g.fill();
      g.lineWidth = 1.8; g.strokeStyle = '#3e2604'; g.stroke();
      // sivri uçlardaki oyma çizgileri
      g.beginPath();
      tips.forEach(([a, r]) => { g.moveTo(...pol(UP + a, 109)); g.lineTo(...pol(UP + a, r - 18)); });
      g.lineWidth = 1.2; g.strokeStyle = 'rgba(110,60,8,0.7)'; g.stroke();
      // taç bandı
      sector(g, 92, 107, UP - HW, UP + HW);
      g.fillStyle = lin(g, 0, -117, 0, -96, [[0, '#fff2b0'], [0.4, '#e8b440'], [1, '#8a5a10']]); g.fill();
      g.lineWidth = 1.3; g.strokeStyle = '#3e2604'; g.stroke();
      g.beginPath();
      for (let k = 0; k <= 26; k += 1) { const a = UP - HW + 0.02 + (k * (HW * 2 - 0.04)) / 26; g.moveTo(...pol(a, 104.5)); g.arc(...pol(a, 104.5), 1, 0, TAU); }
      g.fillStyle = '#fff6d0'; g.fill();
      const gems = [[0, 5.5, '#ff2a4a', '#5a0010', 'oval'], [-0.25, 4.4, '#3a7cff', '#08164a', 'round'], [0.25, 4.4, '#3a7cff', '#08164a', 'round'], [-0.47, 3.8, '#2ee080', '#04401e', 'rhomb'], [0.47, 3.8, '#2ee080', '#04401e', 'rhomb']];
      gems.forEach(([a, r, c, d, s]) => jewel(g, ...pol(UP + a, 98.5), r, c, d, s, a));
      tips.forEach(([a, r], i) => {
        if (i === 2) return;
        jewel(g, ...pol(UP + a, r - 13), 3.4, i % 2 ? '#3a7cff' : '#2ee080', i % 2 ? '#08164a' : '#04401e', 'rhomb', a);
        sphere(g, ...pol(UP + a, r + 1.5), 3.8, '#ffffff', '#eee8da', '#8f8778', '#4a4034');
      });
      jewel(g, 0, -126, 5.5, '#ff2a4a', '#5a0010', 'rhomb', 0);
      sphere(g, 0, -145, 4.4, '#ffffff', '#ffe08a', '#9a6a14', '#4a2e06');
      // kayan parlama
      g.save(); crownPath(); g.clip();
      const sx = lerp(-120, 120, (t / 4) % 1);
      g.fillStyle = lin(g, sx - 18, -150, sx + 18, -96, [[0, 'rgba(255,255,255,0)'], [0.5, 'rgba(255,255,255,0.7)'], [1, 'rgba(255,255,255,0)']]);
      g.fillRect(-80, -150, 160, 60);
      g.restore();
      for (let k = 0; k < 5; k += 1) {
        const ph = (t * 0.45 + k * 0.37) % 1; const [a] = gems[k];
        const [x, y] = pol(UP + a, 98.5);
        sparkle(g, H, x + 2, y - 2, 6 * bell(ph / 0.3), '#fff0c0', bell(ph / 0.3));
      }
      H.particles(10, t, 0.25, (p, i, rand) => {
        const [x, y] = pol(UP + (rand(2) - 0.5) * 1.6, 120 + rand(3) * 26);
        sparkle(g, H, x, y - p * 10, 3, '#ffe9a0', bell(p) * 0.9);
      }, 13);
    },
  });

  // ---------------- Altın İmparator ----------------
  F.register('frame-golden-emperor', {
    draw(g, t, H) {
      const rot = t * 0.05;
      H.glow(g, 0, 0, 150, '#ffcf4a', 0.35);
      g.beginPath();
      for (let i = 0; i < 32; i += 1) {
        const a = rot + (i * TAU) / 32; const long = i % 2 === 0; const hw = long ? 0.05 : 0.035;
        g.moveTo(...pol(a - hw, 100)); g.lineTo(...pol(a, long ? 149 : 132)); g.lineTo(...pol(a + hw, 100));
      }
      g.closePath();
      g.fillStyle = rad(g, 0, 0, 100, 150, [[0, '#fff1b0'], [0.35, '#f5c542'], [0.8, H.rgba('#c8860f', 0.45)], [1, H.rgba('#a8700c', 0.1)]]); g.fill();
      g.lineWidth = 0.6; g.strokeStyle = H.rgba('#7a4e0c', 0.55); g.stroke();
      annulus(g, 94, 106);
      g.fillStyle = rad(g, 0, 0, 94, 106, GOLD); g.fill();
      g.lineWidth = 1; g.strokeStyle = '#4a2e06'; g.stroke();
      // kurdele
      for (const side of [-1, 1]) {
        const P = curve(14, (s) => [side * (6 + s * 22 + 4 * Math.sin(s * 5 + t * 1.6)), 112 + s * 34]);
        const W = P.map((_, i) => 4.5 - i * 0.12);
        tube(g, P, normals(P), W);
        g.fillStyle = lin(g, 0, 110, 0, 148, [[0, '#d42a3a'], [1, '#7a0a18']]); g.fill();
        g.lineWidth = 1; g.strokeStyle = '#3a0408'; g.stroke();
      }
      // defne dalları
      const N = 12;
      for (const side of [-1, 1]) {
        g.save(); g.scale(side, 1);
        g.beginPath(); g.arc(0, 0, 114, PI / 2 - 0.16, UP + 0.3, true);
        g.lineWidth = 2.4; g.strokeStyle = '#6e440a'; g.stroke();
        for (let k = 0; k < N; k += 1) {
          const th = lerp(PI / 2 - 0.22, UP + 0.34, k / (N - 1)); const sc = lerp(1.15, 0.62, k / (N - 1));
          const [x, y] = pol(th, 114); const tang = Math.atan2(-Math.cos(th), Math.sin(th));
          const shine = Math.pow(H.wave(t, 0.3, -k * 0.45 + (side > 0 ? 0 : PI * 0.5)), 8);
          for (const o of [0.62, -0.62]) {
            const L = 24 * sc; const w = 7.5 * sc;
            g.save(); g.translate(x, y); g.rotate(tang + o);
            g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * 0.45, -w, L, 0); g.quadraticCurveTo(L * 0.45, w, 0, 0); g.closePath();
            g.fillStyle = lin(g, 0, -w, 0, w, o > 0 ? [[0, '#fff6c8'], [0.45, '#eab83c'], [1, '#8a5a0e']] : [[0, '#ffe9a0'], [0.5, '#c8901e'], [1, '#6e440a']]);
            g.fill();
            if (shine > 0.02) { g.fillStyle = `rgba(255,255,240,${0.75 * shine})`; g.fill(); }
            g.lineWidth = 0.9; g.strokeStyle = '#4a2e06'; g.stroke();
            g.beginPath(); g.moveTo(1, 0); g.lineTo(L * 0.85, 0); g.lineWidth = 0.7; g.strokeStyle = '#7a4e0c'; g.stroke();
            g.restore();
          }
          if (k % 3 === 1) sphere(g, ...pol(th + 0.03, 122), 2.4, '#fffbe0', '#f2c040', '#7a4e0c', '#4a2e06');
        }
        g.restore();
      }
      // tepe güneşi ve alt madalyon
      g.save(); g.translate(0, -128); g.rotate(t * 0.2);
      H.glow(g, 0, 0, 26, '#fff0a0', 0.7);
      H.star(g, 0, 0, 15, 6, 8, 0);
      g.fillStyle = rad(g, -3, -3, 1, 16, [[0, '#ffffff'], [0.4, '#ffd84a'], [1, '#a8700c']]); g.fill();
      g.lineWidth = 1.1; g.strokeStyle = '#4a2e06'; g.stroke();
      g.restore();
      jewel(g, 0, -128, 4.4, '#ff2a4a', '#5a0010', 'round');
      g.beginPath(); g.arc(0, 112, 11, 0, TAU);
      g.fillStyle = rad(g, -3, 108, 1, 13, [[0, '#fff6c8'], [0.5, '#e0a832'], [1, '#6e440a']]); g.fill();
      g.lineWidth = 1.2; g.strokeStyle = '#3e2604'; g.stroke();
      jewel(g, 0, 112, 5, '#ff2a4a', '#5a0010', 'round');
      H.particles(16, t, 0.2, (p, i, rand) => {
        const [x, y] = pol(rand(2) * TAU, 108 + rand(3) * 40);
        sparkle(g, H, x, y - p * 12, 2.5 + rand(4) * 2.5, '#ffe080', bell(p));
      }, 17);
    },
  });

  // ---------------- Elmas Hale ----------------
  const shade = (v) => (v < 0.5 ? mix('#2e4864', '#9fbad4', v * 2) : mix('#9fbad4', '#ffffff', (v - 0.5) * 2));
  function brilliant(g, H, x, y, R, rot, light, seed) {
    const vo = []; const vt = []; const vm = [];
    for (let k = 0; k < 8; k += 1) {
      const a = rot + (k * PI) / 4;
      vo.push([x + Math.cos(a) * R, y + Math.sin(a) * R]);
      vt.push([x + Math.cos(a + PI / 8) * R * 0.56, y + Math.sin(a + PI / 8) * R * 0.56]);
      vm.push([x + Math.cos(a + PI / 8) * R, y + Math.sin(a + PI / 8) * R]);
    }
    g.beginPath(); g.arc(x, y, R + 1.2, 0, TAU); g.fillStyle = '#1c2c3e'; g.fill();
    const facet = (pts, v, k) => {
      poly(g, pts);
      if (v > 0.86 && H.hash(seed, k) > 0.45) g.fillStyle = `hsl(${Math.round((k * 47 + light * 70 + seed * 30) % 360)},90%,${Math.round(62 + 20 * v)}%)`;
      else g.fillStyle = shade(v);
      g.fill();
    };
    for (let k = 0; k < 8; k += 1) {
      const a = rot + (k * PI) / 4;
      const k1 = (k + 1) % 8;
      facet([vo[k], vm[k], vt[k]], 0.5 + 0.5 * Math.cos(a * 3 - light * 1.3 + 1), k * 3);
      facet([vm[k], vo[k1], vt[k]], 0.5 + 0.5 * Math.cos(a * 3 + 1.2 - light * 1.3 + 1), k * 3 + 1);
      facet([vt[(k + 7) % 8], vo[k], vt[k]], 0.5 + 0.5 * Math.cos(a * 2 + light), k * 3 + 2);
    }
    poly(g, vt);
    const lx = Math.cos(light) * R * 0.5; const ly = Math.sin(light) * R * 0.5;
    g.fillStyle = lin(g, x - lx, y - ly, x + lx, y + ly, [[0, '#ffffff'], [0.5, '#c4dcf0'], [1, '#6f8fae']]); g.fill();
    g.beginPath();
    for (let k = 0; k < 8; k += 1) { g.moveTo(...vt[k]); g.lineTo(...vo[k]); g.lineTo(...vt[(k + 7) % 8]); g.moveTo(...vt[k]); g.lineTo(...vm[k]); }
    g.lineWidth = 0.45; g.strokeStyle = 'rgba(20,40,60,0.45)'; g.stroke();
    g.beginPath(); g.arc(x, y, R, 0, TAU); g.lineWidth = 1; g.strokeStyle = '#1a2a3c'; g.stroke();
  }
  function marquise(g, ang, r0, len, w, light) {
    g.save(); g.rotate(ang);
    const tip = r0 + len; const m = r0 + len * 0.42;
    const halves = [[[r0, 0], [m, -w], [tip, 0]], [[r0, 0], [m, w], [tip, 0]]];
    halves.forEach((h, i) => {
      g.beginPath(); g.moveTo(...h[0]); g.quadraticCurveTo(h[1][0] - len * 0.1, h[1][1], h[1][0], h[1][1]); g.quadraticCurveTo(h[1][0] + len * 0.35, h[1][1] * 0.9, ...h[2]); g.lineTo(m, 0); g.closePath();
      g.fillStyle = shade(0.5 + 0.5 * Math.cos(light + i * 2.2 + ang * 2)); g.fill();
    });
    poly(g, [[r0 + len * 0.18, 0], [m, -w * 0.45], [tip - len * 0.2, 0], [m, w * 0.45]]);
    g.fillStyle = shade(0.6 + 0.4 * Math.cos(light * 1.3 + ang)); g.fill();
    g.beginPath(); g.moveTo(r0, 0); g.quadraticCurveTo(m - len * 0.1, -w, m, -w); g.quadraticCurveTo(m + len * 0.35, -w * 0.9, tip, 0);
    g.quadraticCurveTo(m + len * 0.35, w * 0.9, m, w); g.quadraticCurveTo(m - len * 0.1, w, r0, 0); g.closePath();
    g.lineWidth = 1; g.strokeStyle = '#1a2a3c'; g.stroke();
    g.restore();
  }
  F.register('frame-diamond-halo', {
    draw(g, t, H) {
      const light = t * 0.9;
      H.glow(g, 0, -120, 70, '#d8ecff', 0.55);
      annulus(g, 92, 148);
      g.fillStyle = rad(g, 0, 0, 92, 148, [[0, H.rgba('#bcd8ff', 0.35)], [1, H.rgba('#bcd8ff', 0)]]); g.fill();
      // prizma ışınları
      const fan = (t / 5) % 1; const fa = bell(fan / 0.6);
      if (fa > 0.01) {
        const cols = ['#ff4a4a', '#ffa82a', '#ffe84a', '#4aff8a', '#4ab8ff', '#9a5aff'];
        cols.forEach((c, i) => {
          const a = UP - 0.9 + fan * 1.8 + (i - 2.5) * 0.045;
          g.beginPath(); g.moveTo(0, -124); g.lineTo(...pol(a - 0.02, 150).map((v, j) => v + (j ? -124 : 0) * 0)); g.lineTo(...pol(a + 0.02, 150)); g.closePath();
          g.fillStyle = H.rgba(c, 0.35 * fa); g.fill();
        });
      }
      annulus(g, 96, 106);
      g.fillStyle = rad(g, 0, 0, 96, 106, [[0, '#5a6a7c'], [0.4, '#f4f8fc'], [0.7, '#b8c4d0'], [1, '#4a5868']]); g.fill();
      g.lineWidth = 0.9; g.strokeStyle = '#26323e'; g.stroke();
      for (let k = 0; k < 10; k += 1) {
        const a = UP + 0.8 + (k * (TAU - 1.6)) / 9;
        marquise(g, a, 113, 34 - (k % 2) * 9, 7.5 - (k % 2) * 1.2, light);
      }
      for (let k = 0; k < 18; k += 1) {
        const a = (k * TAU) / 18;
        if (Math.abs(Math.atan2(Math.sin(a - UP), Math.cos(a - UP))) < 0.4) continue;
        brilliant(g, H, ...pol(a, 111), 8.5, a, light + k, k);
      }
      for (const s of [-1, 1]) {
        const a = UP + s * 0.36; const [x, y] = pol(a, 117);
        for (let k = 0; k < 4; k += 1) sphere(g, ...pol((k * PI) / 2 + PI / 4, 12.5).map((v, j) => v + (j ? y : x)), 2, '#ffffff', '#c8d4e0', '#5a6a7c', '#26323e');
        brilliant(g, H, x, y, 11, a, light * 1.2 + s, 30 + s);
      }
      for (let k = 0; k < 6; k += 1) sphere(g, ...pol((k * PI) / 3 + PI / 6, 19.5).map((v, j) => v + (j ? -124 : 0)), 2.6, '#ffffff', '#c8d4e0', '#5a6a7c', '#26323e');
      brilliant(g, H, 0, -124, 18, PI / 8, light * 1.1, 50);
      for (let k = 0; k < 6; k += 1) {
        const e = Math.pow(Math.max(0, Math.sin(t * 1.3 + k * 2.1)), 10);
        const a = k === 0 ? null : (k * TAU) / 6 + 0.3;
        const [x, y] = a === null ? [-6, -130] : pol(a, 111);
        sparkle(g, H, x, y, 11 * e, '#e8f4ff', e);
      }
    },
  });

  // ---------------- Anka Alevi ----------------
  const FIRE = [[0, '#fff2b0'], [0.35, '#ffb82a'], [0.7, '#ff5a14'], [1, '#a8160a']];
  function feather(g, x, y, ang, len, w, curl, pal) {
    g.save(); g.translate(x, y); g.rotate(ang);
    g.beginPath(); g.moveTo(0, -w * 0.3);
    g.quadraticCurveTo(len * 0.5, -w * 1.15, len, curl);
    g.quadraticCurveTo(len * 0.55, w * 1.05, 0, w * 0.3); g.closePath();
    g.fillStyle = lin(g, 0, 0, len, 0, pal); g.fill();
    g.lineWidth = 0.9; g.strokeStyle = '#4a0a04'; g.stroke();
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * 0.5, curl * 0.3, len * 0.88, curl * 0.85);
    g.lineWidth = 0.8; g.strokeStyle = 'rgba(255,245,200,0.75)'; g.stroke();
    g.restore();
  }
  function wing(g, t, flap) {
    const S = [58, -56];
    const rows = [
      { n: 11, a0: -1.72, a1: 0.38, len: (k) => 62 + 26 * Math.sin(PI * (k / 10) * 0.9 + 0.2), w: 8, off: 0, pal: [[0, '#ffd86a'], [0.35, '#ff7a1a'], [0.75, '#d42a10'], [1, '#5a0804']] },
      { n: 9, a0: -1.45, a1: 0.2, len: (k) => 48 + 10 * Math.sin(PI * (k / 8)), w: 7.5, off: 10, pal: [[0, '#fff0a0'], [0.45, '#ffa82a'], [1, '#e0400e']] },
      { n: 7, a0: -1.2, a1: 0.02, len: () => 32, w: 7, off: 22, pal: [[0, '#fffbe0'], [0.5, '#ffd84a'], [1, '#ff8a1a']] },
    ];
    rows.forEach((row, ri) => {
      for (let k = 0; k < row.n; k += 1) {
        const a = lerp(row.a0, row.a1, k / (row.n - 1)) + flap * (1 + k * 0.06);
        const fl = 1 + 0.05 * Math.sin(t * 5 + k * 1.3 + ri);
        const bx = S[0] + Math.cos(a) * row.off; const by = S[1] + Math.sin(a) * row.off;
        feather(g, bx, by, a, row.len(k) * fl, row.w, 3 * Math.sin(t * 3 + k + ri), row.pal);
      }
    });
  }
  F.register('frame-phoenix-flame', {
    draw(g, t, H) {
      const flap = 0.11 * Math.sin(t * 1.6);
      H.glow(g, 100, -80, 70, '#ff7a1a', 0.45);
      H.glow(g, -100, -80, 70, '#ff7a1a', 0.45);
      H.glow(g, 0, 118, 50, '#ff5a14', 0.4);
      annulus(g, 92, 104);
      g.fillStyle = rad(g, 0, 0, 92, 104, [[0, '#ffe08a'], [0.5, '#ff7a1a'], [1, '#8a1a06']]); g.fill();
      // kuyruk tüyleri: avatarın altından aşağı sarkıp kıvrılan alev tüyleri
      [[-98, 118, 0.8], [98, 118, 0.8], [-58, 142, 1], [58, 142, 1], [0, 149, 0.75]].forEach(([dx, dy, sc], k) => {
        const sw = 6 * Math.sin(t * 1.3 + k * 1.1);
        const S = [dx * 0.06, 97]; const C = [dx * 0.3 + sw * 0.5, Math.min(150, dy + 14)]; const E = [dx + sw, dy - 12 * Math.abs(dx) / 98];
        const P = curve(22, (s) => [0, 1].map((j) => (1 - s) * (1 - s) * S[j] + 2 * (1 - s) * s * C[j] + s * s * E[j]));
        const W = P.map((_, i) => { const s = i / 22; return 0.8 + 10 * sc * Math.sin(PI * Math.pow(s, 0.75)) * (1 - 0.25 * s); });
        const N = normals(P);
        tube(g, P, N, W, 1, 0, 1); g.fillStyle = '#4a0a04'; g.fill();
        tube(g, P, N, W);
        g.fillStyle = lin(g, S[0], S[1], E[0], E[1], [[0, '#fff2b0'], [0.3, '#ffa82a'], [0.7, '#e0400e'], [1, '#8a1408']]); g.fill();
        tube(g, P, N, W, 0.16, 0); g.fillStyle = 'rgba(255,248,210,0.8)'; g.fill();
        g.beginPath();
        for (let i = 4; i < 19; i += 2) {
          const [x, y] = P[i]; const [nx, ny] = N[i]; const [tx, ty] = [-ny, nx];
          g.moveTo(x, y); g.lineTo(x + nx * W[i] * 0.9 + tx * 4, y + ny * W[i] * 0.9 + ty * 4);
          g.moveTo(x, y); g.lineTo(x - nx * W[i] * 0.9 + tx * 4, y - ny * W[i] * 0.9 + ty * 4);
        }
        g.lineWidth = 0.7; g.strokeStyle = 'rgba(90,10,4,0.5)'; g.stroke();
        const [ex, ey] = P[17]; const ang = Math.atan2(N[17][1], N[17][0]) + PI / 2;
        g.beginPath(); g.ellipse(ex, ey, 6 * sc, 4.2 * sc, ang, 0, TAU); g.fillStyle = '#ffe066'; g.fill();
        g.lineWidth = 0.8; g.strokeStyle = '#4a0a04'; g.stroke();
        g.beginPath(); g.arc(ex, ey, 2.6 * sc, 0, TAU); g.fillStyle = '#b8100a'; g.fill();
        g.beginPath(); g.arc(ex, ey, 1.2 * sc, 0, TAU); g.fillStyle = '#20124a'; g.fill();
      });
      // kanatlar
      wing(g, t, -flap);
      g.save(); g.scale(-1, 1); wing(g, t + 0.3, -flap); g.restore();
      // baş ve tepelik
      const by = -2 * Math.sin(t * 1.6);
      const neck = curve(10, (s) => [Math.sin(s * 2) * 4, -88 - s * 30 + by * s]);
      const NW = neck.map((_, i) => 9 - i * 0.35);
      tube(g, neck, normals(neck), NW, 1, 0, 1); g.fillStyle = '#4a0a04'; g.fill();
      tube(g, neck, normals(neck), NW); g.fillStyle = lin(g, 0, -90, 0, -120, [[0, '#ff7a1a'], [1, '#ffd86a']]); g.fill();
      const hx = 3; const hy = -124 + by;
      [[-2.35, 24], [-2.0, 30], [-1.7, 22]].forEach(([a, L], i) => feather(g, hx - 2, hy - 4, a + 0.06 * Math.sin(t * 2 + i), L, 5, 2 * Math.sin(t * 3 + i), FIRE));
      g.beginPath(); g.ellipse(hx, hy, 10, 8, -0.2, 0, TAU);
      g.fillStyle = rad(g, hx - 3, hy - 3, 1, 12, [[0, '#fff6c8'], [0.5, '#ffb02a'], [1, '#d4400e']]); g.fill();
      g.lineWidth = 1.1; g.strokeStyle = '#4a0a04'; g.stroke();
      poly(g, [[hx + 8, hy - 4], [hx + 21, hy + 1], [hx + 8, hy + 3]]);
      g.fillStyle = lin(g, hx + 8, hy - 4, hx + 8, hy + 3, [[0, '#fff2a0'], [1, '#c88a1c']]); g.fill();
      g.lineWidth = 1; g.strokeStyle = '#4a2a04'; g.stroke();
      g.beginPath(); g.arc(hx + 4, hy - 2.5, 2, 0, TAU); g.fillStyle = '#1a0402'; g.fill();
      g.beginPath(); g.arc(hx + 4.6, hy - 3.1, 0.7, 0, TAU); g.fillStyle = '#ffffff'; g.fill();
      H.particles(22, t, 0.35, (p, i, rand) => {
        const [x0, y0] = pol(UP + (rand(2) - 0.5) * 3.6, 100 + rand(3) * 40);
        const x = x0 + 6 * Math.sin(p * 7 + i); const y = y0 - p * 36;
        H.glow(g, x, y, 5 + rand(4) * 3, '#ff9a2a', bell(p) * 0.8);
        g.fillStyle = mix('#fff6c0', '#ff4a10', p, bell(p)); g.fillRect(x - 1.2, y - 1.2, 2.4, 2.4);
      }, 19);
    },
  });

  // ---------------- Ay Tutulması ----------------
  F.register('frame-lunar-eclipse', {
    draw(g, t, H) {
      const offA = t * 0.25 + 2.2;
      annulus(g, 92, 140);
      g.fillStyle = rad(g, 0, 0, 92, 140, [[0, H.rgba('#141a36', 0.95)], [0.45, H.rgba('#1e2650', 0.6)], [1, H.rgba('#2a3466', 0)]]); g.fill();
      annulus(g, 92, 138);
      g.fillStyle = rad(g, 0, 0, 96, 138, [[0, H.rgba('#ff8a4a', 0.6)], [0.3, H.rgba('#c4502a', 0.3)], [1, H.rgba('#8a2a10', 0)]]); g.fill();
      H.particles(12, t, 0.15, (p, i, rand) => {
        const [x, y] = pol(rand(2) * TAU, 114 + rand(3) * 34);
        sparkle(g, H, x, y, 2 + rand(4) * 2, '#cfe0ff', bell(p) * 0.9);
      }, 23);
      // taç ışınları (inci renkli ince akıntılar)
      g.beginPath();
      for (let k = 0; k < 18; k += 1) {
        const a = (k * TAU) / 18 + t * 0.03 + 0.2 * H.hash(k, 3); const L = 128 + 18 * H.hash(k, 4) + 5 * Math.sin(t * 0.7 + k);
        g.moveTo(...pol(a - 0.07, 106)); g.quadraticCurveTo(...pol(a + 0.02, (106 + L) / 2), ...pol(a + 0.04, L)); g.quadraticCurveTo(...pol(a + 0.03, (106 + L) / 2), ...pol(a + 0.07, 106));
      }
      g.fillStyle = rad(g, 0, 0, 104, 148, [[0, H.rgba('#ffd2a8', 0.75)], [0.4, H.rgba('#e08a5a', 0.35)], [1, H.rgba('#c06040', 0)]]); g.fill();
      // tutulan ayın bakır hilali
      const [ox, oy] = pol(offA, 9);
      g.beginPath(); g.arc(0, 0, 110, 0, TAU); g.arc(ox, oy, 102, 0, TAU, true); g.closePath();
      g.fillStyle = rad(g, 0, 0, 92, 110, [[0, '#4a140a'], [0.45, '#a8461e'], [0.85, '#f2a060'], [1, '#ffd8a8']]); g.fill();
      H.ring(g, 110, 1.2, '#2a0a04');
      // evre tacı
      for (let k = 0; k < 9; k += 1) {
        const a = lerp(PI + 0.5, TAU - 0.5, k / 8); const d = Math.abs(k - 4) / 4;
        const rm = 6.5 + 3.5 * (1 - d); const [x, y] = pol(a, 134 + (1 - d) * 1);
        g.save(); g.beginPath(); g.arc(x, y, rm, 0, TAU);
        g.fillStyle = rad(g, x - rm * 0.3, y - rm * 0.3, 0, rm * 1.2, [[0, '#fffbf0'], [0.6, '#e4ded0'], [1, '#9a9282']]); g.fill();
        g.clip();
        const sh = (k < 4 ? -1 : 1) * d * 2.2 * rm + 0.6 * Math.sin(t * 0.5) * rm * (1 - d);
        g.beginPath(); g.arc(x + sh, y, rm * 1.02, 0, TAU);
        g.fillStyle = H.rgba(d < 0.01 ? '#9a3a18' : '#3a1a20', 0.92); g.fill();
        g.restore();
        g.beginPath(); g.arc(x, y, rm, 0, TAU); g.lineWidth = 0.8; g.strokeStyle = '#1a1a2a'; g.stroke();
      }
      // gece bulutları
      [[0.5, 1.0], [1.12, 1.2], [1.95, 1.15], [2.6, 0.95], [3.5, 0.7]].forEach(([a0, sc], k) => {
        const a = a0 + 0.06 * Math.sin(t * 0.3 + k * 1.9);
        const [x, y] = pol(a, 126 + 3 * Math.sin(t * 0.5 + k));
        const puffs = [[-15, 3, 8], [-6, -4, 10], [6, -3, 9], [15, 3, 7], [0, 4, 9]];
        g.save(); g.translate(x, y); g.scale(sc, sc);
        g.beginPath(); puffs.forEach(([px, py, r]) => { g.moveTo(px + r, py + 2); g.arc(px, py + 2, r, 0, TAU); });
        g.fillStyle = 'rgba(14,18,44,0.85)'; g.fill();
        g.beginPath(); puffs.forEach(([px, py, r]) => { g.moveTo(px + r, py); g.arc(px, py, r, 0, TAU); });
        g.fillStyle = lin(g, 0, -14, 0, 12, [[0, 'rgba(214,220,250,0.95)'], [0.45, 'rgba(130,140,200,0.9)'], [1, 'rgba(50,56,110,0.9)']]); g.fill();
        g.restore();
      });
      // elmas yüzük ışığı
      const b = 0.6 + 0.4 * H.wave(t, 0.15);
      const [bx, by] = pol(offA + PI, 109);
      H.glow(g, bx, by, 34, '#ffe6c8', 0.8 * b);
      g.globalAlpha = b; H.star(g, bx, by, 22, 2, 4, offA + PI); g.fillStyle = '#ffffff'; g.fill(); g.globalAlpha = 1;
      g.beginPath(); g.arc(bx, by, 3.6, 0, TAU); g.fillStyle = '#ffffff'; g.fill();
    },
  });

  // ---------------- Göksel Yörünge ----------------
  function planet(g, x, y, r, pal, ringed, banded) {
    if (ringed) {
      g.beginPath(); g.ellipse(x, y, r * 2.1, r * 0.6, -0.35, PI, TAU);
      g.lineWidth = r * 0.35; g.strokeStyle = '#7a6040'; g.stroke(); g.lineWidth = r * 0.2; g.strokeStyle = '#f0d8a0'; g.stroke();
    }
    sphere(g, x, y, r, pal[0], pal[1], pal[2], 'rgba(10,10,30,0.8)');
    if (banded) {
      g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip();
      g.beginPath(); g.moveTo(x - r, y - r * 0.3); g.lineTo(x + r, y - r * 0.15); g.moveTo(x - r, y + r * 0.3); g.lineTo(x + r, y + r * 0.42);
      g.lineWidth = r * 0.2; g.strokeStyle = 'rgba(120,60,20,0.45)'; g.stroke(); g.restore();
    }
    if (ringed) {
      g.beginPath(); g.ellipse(x, y, r * 2.1, r * 0.6, -0.35, 0, PI);
      g.lineWidth = r * 0.35; g.strokeStyle = '#7a6040'; g.stroke(); g.lineWidth = r * 0.2; g.strokeStyle = '#f0d8a0'; g.stroke();
    }
  }
  F.register('frame-celestial-orbit', {
    draw(g, t, H) {
      H.glow(g, 0, 0, 150, '#5a6aff', 0.3);
      annulus(g, 92, 105);
      g.fillStyle = rad(g, 0, 0, 92, 105, [[0, '#060a24'], [0.6, '#16206a'], [1, '#0a0f36']]); g.fill();
      H.ring(g, 105, 1.4, '#e8c878');
      H.ring(g, 92.5, 1, '#e8c878');
      // usturlap halkası
      annulus(g, 105, 116);
      g.fillStyle = rad(g, 0, 0, 105, 116, [[0, '#7a5a1a'], [0.35, '#f0d488'], [0.6, '#c89a3a'], [1, '#5a3a0a']]); g.fill();
      g.lineWidth = 0.9; g.strokeStyle = '#2a1a04'; g.stroke();
      g.save(); g.rotate(-t * 0.05);
      g.beginPath();
      for (let k = 0; k < 72; k += 1) { const a = (k * TAU) / 72; const L = k % 6 === 0 ? 7 : 3.5; g.moveTo(...pol(a, 106)); g.lineTo(...pol(a, 106 + L)); }
      g.lineWidth = 0.8; g.strokeStyle = '#3a2606'; g.stroke();
      for (let k = 0; k < 12; k += 1) { const [x, y] = pol((k * TAU) / 12 + PI / 12, 112.5); H.star(g, x, y, 2.6, 1, 4, 0); g.fillStyle = '#fffbe0'; g.fill(); }
      g.restore();
      // takımyıldızlar
      for (let c = 0; c < 3; c += 1) {
        const p = (t / 9 + c / 3 + 0.12) % 1;
        const draw = sstep(0.02, 0.4, p); const fade = 1 - sstep(0.82, 0.99, p);
        const base = (c * TAU) / 3 + 0.5;
        const pts = [];
        for (let k = 0; k < 5; k += 1) pts.push(pol(base + k * 0.2 + (H.hash(c * 9 + k, 1) - 0.5) * 0.12, 124 + H.hash(c * 9 + k, 2) * 22));
        const segs = (pts.length - 1) * draw;
        g.beginPath(); g.moveTo(...pts[0]);
        for (let k = 1; k < pts.length; k += 1) {
          const f = clamp01(segs - (k - 1)); if (f <= 0) break;
          g.lineTo(lerp(pts[k - 1][0], pts[k][0], f), lerp(pts[k - 1][1], pts[k][1], f));
        }
        g.lineWidth = 1; g.strokeStyle = H.rgba('#cfe0ff', 0.75 * fade); g.stroke();
        pts.forEach(([x, y], k) => {
          const tw = 0.55 + 0.45 * Math.sin(t * 1.7 + k * 2 + c);
          g.beginPath(); g.arc(x, y, 1.6, 0, TAU); g.fillStyle = '#ffffff'; g.fill();
          g.lineWidth = 0.7; g.strokeStyle = 'rgba(20,30,80,0.7)'; g.stroke();
          sparkle(g, H, x, y, 3 + 3 * tw * fade, '#bcd0ff', tw);
        });
      }
      const orbits = [
        { rx: 147, ry: 40, rot: -0.42, sp: 0.32, ph: 1.0, r: 13, pal: ['#fff2d0', '#e0b060', '#6a4210'], ringed: true },
        { rx: 140, ry: 54, rot: 0.55, sp: -0.25, ph: 4.4, r: 10, pal: ['#ffd0b0', '#e0603a', '#5a1608'], banded: true },
        { rx: 128, ry: 30, rot: 1.5, sp: 0.45, ph: 0.4, r: 8, pal: ['#e8fbff', '#58b8f0', '#0a3a6a'] },
      ];
      orbits.forEach((o) => {
        g.save(); g.rotate(o.rot);
        g.beginPath(); g.ellipse(0, 0, o.rx, o.ry, 0, 0, TAU);
        g.lineWidth = 3; g.strokeStyle = 'rgba(6,10,40,0.45)'; g.stroke();
        g.lineWidth = 1.1; g.strokeStyle = 'rgba(255,230,170,0.85)'; g.stroke();
        g.setLineDash([2, 7]); g.lineDashOffset = -t * 12 * Math.sign(o.sp);
        g.lineWidth = 1.6; g.strokeStyle = 'rgba(255,255,255,0.4)'; g.stroke(); g.setLineDash([]);
        g.restore();
      });
      orbits.forEach((o) => {
        const ph = o.ph + t * o.sp; const lx = Math.cos(ph) * o.rx; const ly = Math.sin(ph) * o.ry;
        const x = lx * Math.cos(o.rot) - ly * Math.sin(o.rot); const y = lx * Math.sin(o.rot) + ly * Math.cos(o.rot);
        const sc = 0.85 + 0.15 * Math.sin(ph);
        H.glow(g, x, y, o.r * 2.6, o.pal[1], 0.45);
        planet(g, x, y, o.r * sc, o.pal, o.ringed, o.banded);
      });
    },
  });

  // ---------------- Karanlık Madde ----------------
  F.register('frame-dark-matter', {
    draw(g, t, H) {
      const lobes = [0, 1, 2, 3, 4].map((j) => ({ c: (j * TAU) / 5 + 0.3 + t * 0.07 * (j % 2 ? 1 : -0.6), A: 24 + 8 * Math.sin(t * 0.6 + j * 1.7), w: 0.38 + 0.06 * Math.sin(t * 0.45 + j) }));
      const rb = (th) => {
        let r = 108 + 2.5 * Math.sin(th * 7 + t * 0.9);
        lobes.forEach((L) => { const d = Math.atan2(Math.sin(th - L.c), Math.cos(th - L.c)); r += L.A * Math.exp(-(d * d) / (L.w * L.w)); });
        return r;
      };
      const outline = (extra) => {
        g.beginPath();
        for (let i = 0; i <= 120; i += 1) { const th = (i / 120) * TAU; const [x, y] = pol(th, rb(th) + extra); if (i) g.lineTo(x, y); else g.moveTo(x, y); }
        g.closePath();
      };
      H.glow(g, 0, 0, 150, '#6a2cff', 0.3);
      // bükülmüş yıldız ışığı
      g.beginPath();
      for (let k = 0; k < 16; k += 1) {
        const a = H.hash(k, 1) * TAU - t * 0.04; const r = 126 + H.hash(k, 2) * 22; const L = 0.06 + 0.1 * H.hash(k, 3);
        g.moveTo(...pol(a, r)); g.arc(0, 0, r, a, a + L);
      }
      g.lineWidth = 1.2; g.strokeStyle = 'rgba(220,200,255,0.6)'; g.stroke();
      outline(7); g.lineWidth = 4; g.strokeStyle = H.rgba('#9a5aff', 0.3); g.stroke();
      // lifler
      for (let k = 0; k < 14; k += 1) {
        const a = (k * TAU) / 14 + 0.15 + 0.1 * Math.sin(t * 0.5 + k);
        const r0 = rb(a) - 3; const len = 20 + 22 * H.hash(k, 4);
        const P = curve(10, (s) => pol(a + (0.18 * Math.sin(s * 4 + t * 1.1 + k) + (H.hash(k, 5) - 0.5) * 0.5) * s, r0 + s * len));
        const W = P.map((_, i) => 1.4 * (1 - i / 10) + 0.15);
        tube(g, P, normals(P), W); g.fillStyle = H.rgba('#c89cff', 0.85); g.fill();
        const q = (t * 0.6 + k * 0.31) % 1; const [fx, fy] = P[Math.round(q * 10)];
        H.glow(g, fx, fy, 5, '#e8d0ff', bell(q));
      }
      g.beginPath(); outline(0);
      g.arc(0, 0, 92, 0, TAU, true);
      g.fillStyle = rad(g, 0, 0, 92, 148, [[0, '#020005'], [0.4, '#0c041e'], [0.7, '#22094a'], [1, '#5a22a8']]); g.fill();
      outline(0); g.lineWidth = 2; g.strokeStyle = '#b77bff'; g.stroke();
      // kütleçekimsel mercek yayları
      lobes.forEach((L, j) => {
        const r = rb(L.c) + 9; const sw = 0.3 + 0.08 * Math.sin(t * 0.8 + j);
        g.beginPath(); g.arc(0, 0, r, L.c - sw, L.c + sw);
        g.lineWidth = 3.5; g.strokeStyle = H.rgba('#7a3aff', 0.45); g.stroke();
        g.lineWidth = 1.3; g.strokeStyle = H.rgba('#f0e0ff', 0.6 + 0.3 * Math.sin(t * 1.2 + j * 2)); g.stroke();
      });
      // iç girdaplar
      g.beginPath();
      for (let k = 0; k < 7; k += 1) {
        const a0 = (k * TAU) / 7 + t * 0.12;
        for (let j = 0; j <= 12; j += 1) { const s = j / 12; const th = a0 + s * 0.9; const [x, y] = pol(th, lerp(98, rb(th) - 6, s * 0.9)); if (j) g.lineTo(x, y); else g.moveTo(x, y); }
      }
      g.lineWidth = 1; g.strokeStyle = 'rgba(140,80,240,0.45)'; g.stroke();
      // uydu küreler
      for (let k = 0; k < 3; k += 1) {
        const a = (k * TAU) / 3 + t * 0.22 + 1; const [x, y] = pol(a, 136 + 6 * Math.sin(t * 0.7 + k));
        sphere(g, x, y, 5.5 + k, '#3a1a6a', '#120628', '#020005');
        g.beginPath(); g.arc(x, y, 6.6 + k, a + PI * 0.7, a + PI * 1.3, true); g.lineWidth = 1.3; g.strokeStyle = '#c89cff'; g.stroke();
      }
      H.ring(g, 94, 2, H.rgba('#d8b8ff', 0.8));
    },
  });

  // ---------------- Ejder Sarmalı ----------------
  F.register('frame-dragon-coil', {
    draw(g, t, H) {
      const n = 100; const th0 = -1.2 + 0.04 * Math.sin(t * 0.7); const span = 5.25;
      const P = []; const W = [];
      for (let i = 0; i <= n; i += 1) {
        const s = i / n; const th = th0 - (1 - s) * span;
        const wv = 7 * Math.sin(s * 15 - t * 2.2) * sstep(0, 0.12, s) * (1 - sstep(0.78, 0.92, s));
        const R = 116 + wv + 12 * sstep(0.86, 1, s);
        P.push(pol(th, R)); W.push(1.6 + 10 * sstep(0, 0.4, s) - 1.5 * sstep(0.86, 0.97, s));
      }
      const N = normals(P);
      // inci
      const [hx, hy] = P[n]; const [hnx, hny] = N[n];
      const hd = Math.atan2(hnx, -hny) - 0.15 + 0.05 * Math.sin(t * 1.1);
      const px = hx + Math.cos(hd) * 60 + 3 * Math.sin(t * 0.9); const py = hy + Math.sin(hd) * 60 + 3 * Math.sin(t * 1.3);
      H.glow(g, px, py, 30, '#bfe8ff', 0.6);
      // sırt yüzgeci
      g.beginPath();
      for (let i = 8; i <= n - 10; i += 1) {
        const [x, y] = P[i]; const [nx, ny] = N[i];
        const h = i % 3 === 0 ? W[i] * (0.9 + 0.25 * Math.sin(i * 0.5 - t * 3)) : 0;
        const tx = -ny; const ty = nx;
        const d = W[i] + h;
        const fx = x + nx * d - tx * h * 0.6; const fy = y + ny * d - ty * h * 0.6;
        if (i === 8) g.moveTo(x + nx * W[i] * 0.5, y + ny * W[i] * 0.5);
        g.lineTo(fx, fy);
      }
      for (let i = n - 10; i >= 8; i -= 1) g.lineTo(P[i][0] + N[i][0] * W[i] * 0.5, P[i][1] + N[i][1] * W[i] * 0.5);
      g.closePath();
      g.fillStyle = rad(g, 0, 0, 110, 145, [[0, '#ff8a3a'], [0.5, '#d4321a'], [1, '#6a0a06']]); g.fill();
      g.lineWidth = 1; g.strokeStyle = '#3a0604'; g.stroke();
      // gövde
      tube(g, P, N, W, 1, 0, 1.4); g.fillStyle = '#061a0e'; g.fill();
      tube(g, P, N, W);
      g.fillStyle = rad(g, 0, 0, 100, 140, [[0, '#0e4a28'], [0.35, '#1f8a4e'], [0.55, '#3cb868'], [0.8, '#1a6a3c'], [1, '#0a3a1e']]); g.fill();
      tube(g, P, N, W, 0.32, -0.62);
      g.fillStyle = lin(g, -120, -120, 120, 120, [[0, '#ffe08a'], [0.5, '#e0a432'], [1, '#b07a1c']]); g.fill();
      g.beginPath();
      for (let i = 4; i <= n; i += 2) {
        const [x, y] = P[i]; const [nx, ny] = N[i];
        g.moveTo(x - nx * W[i] * 0.94, y - ny * W[i] * 0.94); g.lineTo(x - nx * W[i] * 0.3, y - ny * W[i] * 0.3);
      }
      g.lineWidth = 0.8; g.strokeStyle = '#6a400c'; g.stroke();
      // pullar
      g.beginPath();
      for (let i = 3; i <= n - 2; i += 1) {
        const [x, y] = P[i]; const [nx, ny] = N[i]; const ang = Math.atan2(nx, -ny);
        const rows = W[i] > 6 ? [-0.05, 0.5] : [0.2];
        rows.forEach((o, j) => {
          const off = (i + j) % 2 ? 0 : 0.5;
          const cx = x + nx * W[i] * o + -ny * off; const cy = y + ny * W[i] * o + nx * off;
          const rr = W[i] * 0.3;
          g.moveTo(cx + Math.cos(ang + PI / 2) * rr, cy + Math.sin(ang + PI / 2) * rr);
          g.arc(cx, cy, rr, ang + PI / 2, ang + PI * 1.5);
        });
      }
      g.lineWidth = 0.75; g.strokeStyle = 'rgba(4,30,14,0.75)'; g.stroke();
      tube(g, P, N, W, 0.14, 0.45); g.fillStyle = 'rgba(200,255,215,0.45)'; g.fill();
      // pençeler
      [0.36, 0.7].forEach((s, j) => {
        const i = Math.round(s * n); const [x, y] = P[i]; const [nx, ny] = N[i]; const tx = -ny; const ty = nx;
        const sw = 2 * Math.sin(t * 1.5 + j);
        const leg = [[x + nx * W[i] * 0.5, y + ny * W[i] * 0.5], [x + nx * (W[i] + 9) - tx * 5, y + ny * (W[i] + 9) - ty * 5], [x + nx * (W[i] + 13 + sw) + tx * 3, y + ny * (W[i] + 13 + sw) + ty * 3]];
        const LW = [4, 3.2, 2.4];
        tube(g, leg, normals(leg), LW, 1, 0, 1.2); g.fillStyle = '#061a0e'; g.fill();
        tube(g, leg, normals(leg), LW); g.fillStyle = '#2a9a58'; g.fill();
        const [fx, fy] = leg[2];
        g.beginPath();
        [-0.6, 0, 0.6].forEach((o) => {
          const a = Math.atan2(ny, nx) + o; g.moveTo(fx, fy); g.quadraticCurveTo(fx + Math.cos(a) * 5, fy + Math.sin(a) * 5, fx + Math.cos(a + 0.6) * 6.5, fy + Math.sin(a + 0.6) * 6.5);
        });
        g.lineWidth = 1.5; g.strokeStyle = '#f0e0b0'; g.stroke();
      });
      // kuyruk püskülü
      {
        const [x, y] = P[1]; const [nx, ny] = N[1]; const back = Math.atan2(-nx, ny);
        [-0.5, 0, 0.5].forEach((o, k) => feather(g, x, y, back + o + 0.1 * Math.sin(t * 2 + k), 22 - Math.abs(o) * 8, 5, 2 * Math.sin(t * 3 + k), [[0, '#ffb04a'], [0.6, '#d4321a'], [1, '#6a0a06']]));
      }
      // baş
      g.save(); g.translate(hx, hy); g.rotate(hd); g.scale(1.35, 1.35);
      // yele
      g.beginPath(); g.moveTo(-2, -8);
      for (let k = 0; k < 6; k += 1) {
        const a = -2.2 + k * 0.32; const L = 15 + 3 * Math.sin(t * 2 + k);
        g.lineTo(-4 + Math.cos(a) * L, Math.sin(a) * L * 0.9); g.lineTo(-4 + Math.cos(a + 0.16) * 6, Math.sin(a + 0.16) * 6);
      }
      g.closePath(); g.fillStyle = lin(g, 0, -15, -18, 10, [[0, '#ff8a3a'], [1, '#8a1408']]); g.fill();
      g.lineWidth = 0.9; g.strokeStyle = '#3a0604'; g.stroke();
      const horn = (bx, by, k, dark) => {
        const hp = curve(8, (s) => [bx - s * 22 * k, by - s * 13 * k - Math.sin(s * PI) * 3]);
        const hw = hp.map((_, i) => 2.6 * (1 - i / 8) + 0.2);
        tube(g, hp, normals(hp), hw, 1, 0, 0.8); g.fillStyle = '#2a1a06'; g.fill();
        tube(g, hp, normals(hp), hw); g.fillStyle = dark ? '#b89a68' : lin(g, bx, by, bx - 20, by - 12, [[0, '#fff6dc'], [1, '#c8a060']]); g.fill();
      };
      horn(3, -7, 0.85, true);
      // çene
      const jaw = 0.14 + 0.07 * Math.sin(t * 1.3);
      g.save(); g.translate(-2, 3); g.rotate(jaw);
      poly(g, [[0, 0], [25, -1], [24, 3], [4, 6]]); g.fillStyle = '#5a0a10'; g.fill();
      g.beginPath(); g.moveTo(0, 1); g.lineTo(25, 0); g.quadraticCurveTo(24, 5, 18, 5.5); g.lineTo(2, 7); g.closePath();
      g.fillStyle = '#1f7a44'; g.fill(); g.lineWidth = 1; g.strokeStyle = '#061a0e'; g.stroke();
      g.beginPath(); for (let k = 0; k < 4; k += 1) { g.moveTo(8 + k * 4, 0.6); g.lineTo(9.5 + k * 4, -2.2); g.lineTo(11 + k * 4, 0.6); }
      g.fillStyle = '#ffffff'; g.fill();
      g.restore();
      // kafatası
      g.beginPath(); g.moveTo(-6, -7); g.quadraticCurveTo(3, -14, 13, -9); g.lineTo(27, -6); g.quadraticCurveTo(33, -5, 32, -1);
      g.lineTo(21, 1.5); g.quadraticCurveTo(8, 4.5, -6, 7); g.closePath();
      g.fillStyle = lin(g, 0, -13, 0, 7, [[0, '#6ee09a'], [0.45, '#2a9a58'], [1, '#0e4a28']]); g.fill();
      g.lineWidth = 1.2; g.strokeStyle = '#061a0e'; g.stroke();
      g.beginPath(); g.moveTo(4, -10.5); g.quadraticCurveTo(10, -12, 15, -8.5); g.lineWidth = 1.6; g.strokeStyle = '#0a3a1e'; g.stroke();
      g.beginPath(); for (let k = 0; k < 4; k += 1) { g.moveTo(14 + k * 4, -7 + k * 0.3); g.arc(15 + k * 4, -6.4 + k * 0.3, 1.3, PI, 0); }
      g.lineWidth = 0.6; g.strokeStyle = 'rgba(4,30,14,0.7)'; g.stroke();
      g.beginPath(); g.arc(29, -3.5, 0.9, 0, TAU); g.fillStyle = '#061a0e'; g.fill();
      H.glow(g, 8, -6.5, 8, '#ffd23a', 0.6);
      g.beginPath(); g.ellipse(8, -6.5, 3.4, 1.9, -0.15, 0, TAU); g.fillStyle = '#ffd23a'; g.fill();
      g.lineWidth = 0.7; g.strokeStyle = '#2a1404'; g.stroke();
      g.beginPath(); g.ellipse(8.3, -6.5, 0.6, 1.7, -0.15, 0, TAU); g.fillStyle = '#1a0a02'; g.fill();
      horn(0, -9, 1, false);
      // bıyıklar
      for (let k = 0; k < 2; k += 1) {
        g.beginPath(); g.moveTo(30, -1 + k * 2);
        g.bezierCurveTo(20, 10 + k * 4 + 3 * Math.sin(t * 1.6 + k), 0, 12 + 4 * Math.sin(t * 1.4 + k), -22, 8 + k * 6 + 5 * Math.sin(t * 1.2 + k * 2));
        g.lineWidth = 2.4; g.strokeStyle = '#4a2e06'; g.stroke(); g.lineWidth = 1.2; g.strokeStyle = '#f2cf6a'; g.stroke();
      }
      g.restore();
      sphere(g, px, py, 7, '#ffffff', '#cfeaff', '#5a7aa8', '#1a2a4a');
      g.beginPath(); g.arc(px, py, 4, t * 1.5, t * 1.5 + 2.4); g.lineWidth = 1; g.strokeStyle = 'rgba(255,255,255,0.9)'; g.stroke();
    },
  });

  // ---------------- Boşluk Gezgini ----------------
  F.register('frame-void-walker', {
    draw(g, t, H) {
      const tilt = -0.2;
      g.save(); g.rotate(tilt);
      // jetler
      const jet = 0.5 + 0.2 * Math.sin(t * 0.9);
      for (const s of [-1, 1]) {
        poly(g, [[-7, s * 92], [7, s * 92], [1.5, s * 150], [-1.5, s * 150]]);
        g.fillStyle = lin(g, 0, s * 92, 0, s * 150, [[0, H.rgba('#cfeaff', jet)], [1, H.rgba('#6ab0ff', 0)]]); g.fill();
      }
      const disc = (clipFront) => {
        g.save();
        if (clipFront) { g.beginPath(); g.rect(-150, 0, 300, 60); g.clip(); }
        g.scale(1, 0.27);
        annulus(g, 96, 148);
        g.fillStyle = rad(g, 0, 0, 96, 148, [[0, '#fff8e0'], [0.12, '#ffd27a'], [0.35, '#ff8a2a'], [0.7, '#a82a0c'], [0.92, '#4a0c04'], [1, H.rgba('#2a0602', 0)]]); g.fill();
        g.beginPath();
        for (let k = 0; k < 26; k += 1) {
          const r = 100 + 46 * H.hash(k, 1); const a = H.hash(k, 2) * TAU + t * 1.5 * Math.pow(110 / r, 1.5);
          g.moveTo(...pol(a, r)); g.arc(0, 0, r, a, a + 0.5 + 0.4 * H.hash(k, 3));
        }
        g.lineWidth = 1.6; g.strokeStyle = 'rgba(255,240,200,0.55)'; g.stroke();
        annulus(g, 96, 148);
        g.fillStyle = lin(g, -148, 0, 148, 0, [[0, 'rgba(255,255,230,0.35)'], [0.5, 'rgba(255,255,255,0)'], [1, 'rgba(40,0,0,0.3)']]); g.fill();
        g.restore();
      };
      H.glow(g, 0, 0, 150, '#ff7a2a', 0.25);
      annulus(g, 92, 108); g.fillStyle = '#050203'; g.fill();
      disc(false);
      // bükülen arka disk: tepe ve alt yaylar
      g.beginPath(); g.arc(0, 0, 126, PI, TAU); g.arc(0, 0, 103, TAU, PI, true); g.closePath();
      g.fillStyle = rad(g, 0, 0, 103, 127, [[0, '#fffbe8'], [0.2, '#ffc060'], [0.55, '#e0561a'], [0.85, '#7a1a06'], [1, H.rgba('#5a1004', 0)]]); g.fill();
      g.beginPath(); g.arc(0, 0, 113, 0.15, PI - 0.15); g.arc(0, 0, 103, PI - 0.15, 0.15, true); g.closePath();
      g.fillStyle = rad(g, 0, 0, 103, 115, [[0, H.rgba('#ffe0a0', 0.85)], [0.5, H.rgba('#ff7a2a', 0.5)], [1, H.rgba('#7a1a06', 0)]]); g.fill();
      disc(true);
      g.restore();
      H.ring(g, 102.5, 1.6, '#fff2d0');
      H.particles(16, t, 0.3, (p, i, rand) => {
        const r = 150 - p * 54; const a = rand(2) * TAU + p * p * 2.2;
        const tail = 0.04 + p * 0.25;
        const al = sstep(0, 0.15, p) * (1 - sstep(0.8, 1, p));
        g.beginPath(); g.arc(0, 0, r, a - tail, a); g.lineWidth = 1.4; g.strokeStyle = H.rgba('#cfe4ff', al * 0.7); g.stroke();
        const [x, y] = pol(a, r);
        g.fillStyle = H.rgba('#ffffff', al); g.fillRect(x - 1.2, y - 1.2, 2.4, 2.4);
      }, 29);
    },
  });
})(typeof module === 'object' && module.exports ? require('./frame-engine.js') : globalThis.PyQuestFrames);
