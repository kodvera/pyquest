// Minimal, Neon, Siberpunk ve Oyun çerçeveleri. Sözleşme: frame-engine.js başındaki açıklama.
(function paintFrames(F) {
  const TAU = Math.PI * 2;
  const PI = Math.PI;
  const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  // Faz uçlarında 0'a inen zarf: parçacıklar aniden belirip kaybolmasın.
  const fade = (p, e = 0.15) => cl(Math.min(p / e, (1 - p) / e));
  const P = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
  const wrap = (a) => a - TAU * Math.floor((a + PI) / TAU);
  const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const mix = (a, b, p, al = 1) => {
    const A = rgb(a), B = rgb(b), q = cl(p);
    return `rgba(${A.map((v, i) => Math.round(v + (B[i] - v) * q)).join(',')},${cl(al)})`;
  };
  function lin(g, x0, y0, x1, y1, stops) {
    const s = g.createLinearGradient(x0, y0, x1, y1);
    stops.forEach(([o, c]) => s.addColorStop(o, c));
    return s;
  }
  function rad(g, x, y, r0, r1, stops) {
    const s = g.createRadialGradient(x, y, Math.max(0, r0), x, y, Math.max(0, r1));
    stops.forEach(([o, c]) => s.addColorStop(o, c));
    return s;
  }
  function sector(g, r0, r1, a0, a1) {
    g.beginPath(); g.arc(0, 0, r1, a0, a1); g.arc(0, 0, Math.max(0, r0), a1, a0, true); g.closePath();
  }
  function poly(g, pts, close) {
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    if (close) g.closePath();
  }
  // Hacimli halka: dış çizgi, çapraz ışık, silindirik gölge, parlak çizgi.
  function bevel(g, H, r, w, hi, mid, lo, edge) {
    H.ring(g, r, w + 2.4, edge);
    H.ring(g, r, w, lin(g, -r * 0.7, -r * 0.7, r * 0.7, r * 0.7, [[0, hi], [0.5, mid], [1, lo]]));
    H.ring(g, r, w, rad(g, 0, 0, r - w / 2, r + w / 2, [[0, 'rgba(0,0,0,0.38)'], [0.38, 'rgba(255,255,255,0.14)'], [0.6, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,0.42)']]));
    H.ring(g, r - w * 0.16, Math.max(0.6, w * 0.13), lin(g, -r, -r, r * 0.4, r * 0.4, [[0, 'rgba(255,255,255,0.9)'], [1, 'rgba(255,255,255,0)']]));
  }
  function sphere(g, x, y, r, hi, mid, lo) {
    const s = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
    s.addColorStop(0, hi); s.addColorStop(0.45, mid); s.addColorStop(1, lo);
    g.fillStyle = s; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  }
  function conicArc(g, H, r, w, a0, span, color, alpha) {
    const c = g.createConicGradient(a0, 0, 0);
    const e = span / TAU;
    c.addColorStop(0, H.rgba(color, 0));
    c.addColorStop(e * 0.5, H.rgba(color, alpha));
    c.addColorStop(e, H.rgba(color, 0));
    c.addColorStop(1, H.rgba(color, 0));
    H.ring(g, r, w, c, a0, a0 + span);
  }
  function bolt4(g, H, x, y, s, color, a, rot = 0) {
    H.star(g, x, y, s, s * 0.18, 4, rot);
    g.fillStyle = H.rgba(color, a); g.fill();
  }

  // ===================== MİNİMAL =====================

  F.register('frame-hairline-orbit', {
    draw(g, t, H) {
      const rot = -0.5 + 0.05 * Math.sin(t * 0.5);
      const RX = 138, RY = 108, cr = Math.cos(rot), sr = Math.sin(rot);
      const at = (a) => { const x = RX * Math.cos(a), y = RY * Math.sin(a); return [x * cr - y * sr, x * sr + y * cr]; };
      H.glow(g, 0, 0, 150, '#6f93d8', 0.1);
      const hair = (draw, w, col, a) => { draw(); g.lineWidth = w + 2.2; g.strokeStyle = H.rgba('#1b2232', 0.35 * a); g.stroke(); g.lineWidth = w; g.strokeStyle = H.rgba(col, a); g.stroke(); };
      // yörüngenin arka yarısı (soluk)
      hair(() => { g.beginPath(); g.ellipse(0, 0, RX, RY, rot, PI, TAU); }, 1.3, '#9fb3d6', 0.45);
      bevel(g, H, 97, 4.5, '#ffffff', '#b3bdcd', '#4b566a', '#1b2130');
      // saat indeksleri
      for (let i = 0; i < 24; i += 1) {
        const a = (i * TAU) / 24, major = i % 6 === 0;
        g.save(); g.rotate(a);
        if (major) { H.star(g, 106, 0, 3.4, 1.4, 4, 0); g.fillStyle = '#1b2130'; g.fill(); H.star(g, 106, 0, 2.4, 0.9, 4, 0); g.fillStyle = '#e8eef8'; g.fill(); }
        else { g.fillStyle = H.rgba('#7f90b0', 0.85); g.fillRect(103.5, -0.5, 3, 1); }
        g.restore();
      }
      // ikinci saç çizgisi: ters dönen, uçları incelen yay
      const a2 = -t * 0.21 + 2.4;
      conicArc(g, H, 119, 3.6, a2, 3.9, '#1b2232', 0.35);
      conicArc(g, H, 119, 1.5, a2, 3.9, '#d6e4ff', 1);
      const [mx, my] = P(a2 + 1.95, 119);
      H.star(g, mx, my, 4.5, 1.2, 4, a2 + 1.95); g.fillStyle = '#1b2232'; g.fill();
      H.star(g, mx, my, 3.4, 0.8, 4, a2 + 1.95); g.fillStyle = '#eef4ff'; g.fill();
      // ön yarı
      hair(() => { g.beginPath(); g.ellipse(0, 0, RX, RY, rot, 0, PI); }, 1.7, '#e4ecfb', 0.95);
      // boncuk + kuyruk
      const a = (t * TAU) / 6 + 0.35, z = Math.sin(a);
      const size = 6.2 + 2.4 * z, br = 0.7 + 0.3 * z;
      for (let k = 14; k >= 1; k -= 1) {
        const [x0, y0] = at(a - k * 0.045), [x1, y1] = at(a - (k - 1) * 0.045);
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1);
        g.lineWidth = size * 1.1 * (1 - k / 15); g.strokeStyle = H.rgba('#b9d0ff', 0.55 * (1 - k / 15) * br); g.stroke();
      }
      const [bx, by] = at(a);
      g.globalCompositeOperation = 'lighter';
      H.glow(g, bx, by, 26 + 6 * z, '#8fb6ff', 0.45 * br);
      g.globalCompositeOperation = 'source-over';
      H.circle(g, bx, by, size + 1.2); g.fillStyle = '#1b2232'; g.fill();
      sphere(g, bx, by, size, '#ffffff', mix('#9fb8e6', '#d7e5ff', br), '#334466');
    },
  });

  F.register('frame-twin-arc', {
    draw(g, t, H) {
      const b = H.wave(t, 0.2, -PI / 2 + 0.6);
      const e = b * b * (3 - 2 * b);
      const span = 1.18 - 0.5 * e, r0 = 99 + 8 * e, w = 12;
      H.glow(g, 0, 0, 148, '#1fb58a', 0.12);
      H.ring(g, 95.5, 1.2, H.rgba('#c7d6cf', 0.6));
      for (const side of [0, PI]) {
        const a0 = side - span, a1 = side + span;
        sector(g, r0 - 1.6, r0 + w + 1.6, a0 - 0.018, a1 + 0.018); g.fillStyle = '#04211a'; g.fill();
        sector(g, r0, r0 + w, a0, a1);
        g.fillStyle = rad(g, 0, 0, r0, r0 + w, [[0, '#06443a'], [0.35, '#1fa37f'], [0.55, '#36c99c'], [1, '#0a5a47']]); g.fill();
        g.fillStyle = lin(g, -110, -110, 110, 110, [[0, 'rgba(255,255,255,0.28)'], [0.5, 'rgba(255,255,255,0)'], [1, 'rgba(0,10,8,0.35)']]); g.fill();
        H.ring(g, r0 + w * 0.42, 1.6, H.rgba('#dffff3', 0.75), a0 + 0.05, a1 - 0.05);
        H.ring(g, r0 + w * 0.8, 0.9, H.rgba('#03291f', 0.6), a0 + 0.08, a1 - 0.08);
        // altın iç çizgi ve gecikmeli dış uydu yayı
        H.ring(g, r0 - 3.2, 1.4, '#3a2a08', a0 + 0.06, a1 - 0.06);
        H.ring(g, r0 - 3.2, 0.7, '#f6dc8a', a0 + 0.06, a1 - 0.06);
        const e2 = H.wave(t, 0.2, -PI / 2 + 0.1), s2 = span * (0.55 + 0.2 * (1 - e2)), ro = r0 + w + 7 + 3 * e2;
        H.ring(g, ro, 3.2, '#04211a', side - s2, side + s2);
        H.ring(g, ro, 1.6, lin(g, 0, -ro, 0, ro, [[0, '#fff1bf'], [0.5, '#d9ad4c'], [1, '#8a6420']]), side - s2, side + s2);
        // ortadaki zümrüt kaboşon
        const [cx, cy] = P(side, ro + 5);
        g.save(); g.translate(cx, cy); g.rotate(side);
        g.beginPath(); g.ellipse(0, 0, 7.2, 9.6, 0, 0, TAU); g.fillStyle = '#3a2a08'; g.fill();
        g.beginPath(); g.ellipse(0, 0, 6, 8.4, 0, 0, TAU); g.fillStyle = lin(g, -6, -8, 6, 8, [[0, '#fff1bf'], [0.5, '#d9ad4c'], [1, '#7a5418']]); g.fill();
        g.beginPath(); g.ellipse(0, 0, 4, 6.2, 0, 0, TAU);
        g.fillStyle = rad(g, -1.2, -2, 0.3, 6.5, [[0, '#d8fff0'], [0.35, '#2fd39f'], [1, '#05402f']]); g.fill();
        g.restore();
        // köşeli uçlar ve altın kapaklar
        for (const [end, dir] of [[a0, 1], [a1, -1]]) {
          g.save(); g.rotate(end);
          const x0 = r0 - 5, x1 = r0 + w + 9;
          g.beginPath(); g.moveTo(x0, 0); g.lineTo(x1, 0); g.lineTo(x1 - 3, dir * 6); g.lineTo(x0, dir * 6); g.closePath();
          g.fillStyle = '#04211a'; g.fill();
          g.beginPath(); g.moveTo(x0 + 1, dir * 1); g.lineTo(x1 - 1.5, dir * 1); g.lineTo(x1 - 3.5, dir * 4.8); g.lineTo(x0 + 1, dir * 4.8); g.closePath();
          g.fillStyle = lin(g, x0, 0, x1, 0, [[0, '#7a5a1c'], [0.5, '#f6dc8a'], [1, '#a7792a']]); g.fill();
          H.star(g, x1 + 5, dir * 2.5, 5, 2.2, 4, 0); g.fillStyle = '#3a2a08'; g.fill();
          H.star(g, x1 + 5, dir * 2.5, 3.6, 1.4, 4, 0); g.fillStyle = '#ffe9a8'; g.fill();
          g.restore();
        }
      }
      // aralıkta beliren nefes taşları
      for (const a of [-PI / 2, PI / 2]) {
        const [x, y] = P(a, 106 + 4 * e), s = 2 + 4.5 * e;
        H.star(g, x, y, s + 1.4, (s + 1.4) * 0.45, 4, 0); g.fillStyle = H.rgba('#04211a', e); g.fill();
        H.star(g, x, y, s, s * 0.42, 4, 0); g.fillStyle = H.rgba('#ffe9a8', e); g.fill();
      }
    },
  });

  F.register('frame-dot-halo', {
    draw(g, t, H) {
      const crest = (t * TAU) / 5 - 2.2;
      const k = (a) => {
        const d = wrap(a - crest), d2 = wrap(a - crest - PI);
        return (d > 0 ? Math.exp(-((d / 0.22) ** 2)) : Math.exp(-((d / 0.95) ** 2))) + 0.3 * Math.exp(-((d2 / 0.5) ** 2));
      };
      H.ring(g, 107, 1, H.rgba('#8a6a40', 0.55));
      const rows = [[40, 101, 2.1, 0.5, 2], [40, 113, 3.1, 0, 6], [20, 125, 1.7, 0.25, 12]];
      g.globalCompositeOperation = 'lighter';
      for (const [n, r, , off, lift] of rows) {
        for (let i = 0; i < n; i += 1) {
          const a = ((i + off) * TAU) / n, q = k(a);
          if (q < 0.15) continue;
          const [x, y] = P(a, r + lift * q);
          H.glow(g, x, y, 8 + 14 * q, '#ffbf55', 0.35 * q);
        }
      }
      g.globalCompositeOperation = 'source-over';
      for (const [n, r, s0, off, lift] of rows) {
        for (let i = 0; i < n; i += 1) {
          const a = ((i + off) * TAU) / n, q = cl(k(a));
          if (r > 120 && q < 0.05) continue;
          const rr = s0 * (r > 120 ? q * 1.6 : 1 + 0.9 * q);
          const [x, y] = P(a, r + lift * q);
          H.circle(g, x, y, rr + 0.9); g.fillStyle = H.rgba('#2a1806', r > 120 ? q : 0.9); g.fill();
          H.circle(g, x, y, rr); g.fillStyle = q > 0.5 ? mix('#ffd88a', '#ffffff', (q - 0.5) * 2) : mix('#a8743a', '#ffd88a', q * 2); g.fill();
          H.circle(g, x - rr * 0.32, y - rr * 0.35, rr * 0.38); g.fillStyle = H.rgba('#fff6e0', 0.35 + 0.6 * q); g.fill();
        }
      }
      H.particles(10, t, 0.5, (p, i, rand) => {
        const a = crest - rand(2) * 0.9, [x, y] = P(a, 116 + p * 30);
        bolt4(g, H, x, y, 2.5 + rand(3) * 2, '#ffe2a0', fade(p, 0.3) * 0.9, p * 2);
      }, 3);
    },
  });

  F.register('frame-porcelain', {
    draw(g, t, H) {
      const tube = (r, w) => {
        H.ring(g, r, w + 2.2, '#8a96ab');
        H.ring(g, r, w, '#e6ebf2');
        H.ring(g, r, w, rad(g, 0, 0, r - w / 2, r + w / 2, [[0, 'rgba(90,104,130,0.55)'], [0.3, 'rgba(90,104,130,0)'], [0.6, 'rgba(90,104,130,0)'], [1, 'rgba(70,82,105,0.6)']]));
        H.ring(g, r, w, lin(g, -r, -r, r, r, [[0, 'rgba(255,255,255,0.5)'], [0.5, 'rgba(255,255,255,0)'], [0.75, 'rgba(60,72,98,0.1)'], [1, 'rgba(60,72,98,0.45)']]));
        H.ring(g, r - w * 0.14, w * 0.17, lin(g, -r, -r, r * 0.5, r * 0.5, [[0, 'rgba(255,255,255,1)'], [1, 'rgba(255,255,255,0.15)']]));
      };
      H.glow(g, 0, 0, 150, '#a9c0ee', 0.12);
      // gömük bant ve kobalt sarmaşık
      sector(g, 102, 114, 0, TAU); g.fillStyle = rad(g, 0, 0, 102, 114, [[0, '#c6ceda'], [0.5, '#e6ebf2'], [1, '#c9d1dd']]); g.fill();
      // kobalt fırça deseni: kemerler, noktalar, ince bordürler
      H.ring(g, 104, 0.8, '#2348a8'); H.ring(g, 112.2, 0.8, '#2348a8');
      g.beginPath();
      for (let i = 0; i < 28; i += 1) {
        const a = (i * TAU) / 28, [x, y] = P(a, 104.5), s = a - PI / 2 - 0.15;
        g.moveTo(x + 4.6 * Math.cos(s), y + 4.6 * Math.sin(s)); g.arc(x, y, 4.6, s, a + PI / 2 + 0.15);
      }
      g.lineWidth = 1.1; g.strokeStyle = '#2348a8'; g.stroke();
      g.beginPath();
      for (let i = 0; i < 28; i += 1) { const [x, y] = P(((i + 0.5) * TAU) / 28, 109.6); g.moveTo(x + 1.3, y); g.arc(x, y, 1.3, 0, TAU); }
      for (let i = 0; i < 28; i += 1) { const [x, y] = P((i * TAU) / 28, 105.2); g.moveTo(x + 1.5, y); g.arc(x, y, 1.5, 0, TAU); }
      g.fillStyle = '#2d55bd'; g.fill();
      tube(97, 9);
      tube(120, 13);
      H.ring(g, 127.8, 1.3, '#c9a24a');
      H.ring(g, 127.8, 0.5, H.rgba('#fff0c0', 0.8));
      // dört inci
      for (let i = 0; i < 4; i += 1) {
        const [x, y] = P(PI / 4 + (i * PI) / 2, 133);
        H.circle(g, x, y, 4.6); g.fillStyle = '#8a96ab'; g.fill();
        sphere(g, x, y, 3.8, '#ffffff', '#e6ebf3', '#9aa6bb');
        H.circle(g, x, y, 1.1); g.fillStyle = '#2348a8'; g.fill();
      }
      // gezen parıltı
      const ga = (t * TAU) / 8 - 3.55;
      g.globalCompositeOperation = 'lighter';
      for (const [r, w] of [[120, 13], [97, 9]]) conicArc(g, H, r, w + 6, ga - 0.7, 1.4, '#9fb8ff', 0.35);
      g.globalCompositeOperation = 'source-over';
      for (const [r, w] of [[120, 13], [97, 9]]) {
        conicArc(g, H, r - w * 0.12, w * 0.5, ga - 0.45, 0.9, '#ffffff', 1);
        conicArc(g, H, r + w * 0.28, w * 0.22, ga - 0.3, 0.6, '#ffffff', 0.8);
      }
      const [sx, sy] = P(ga, 118);
      g.globalCompositeOperation = 'lighter';
      H.glow(g, sx, sy, 22, '#cfe0ff', 0.6);
      g.globalCompositeOperation = 'source-over';
      bolt4(g, H, sx, sy, 11, '#8a9fc8', 0.5, 0);
      bolt4(g, H, sx, sy, 9, '#ffffff', 1, 0);
    },
  });

  // ===================== NEON =====================

  const ECG = [[-1, 0], [-0.75, 3], [-0.55, 0], [-0.22, 0], [-0.12, -6], [0, 24], [0.11, -11], [0.22, 0], [0.5, 0], [0.7, 5], [0.88, 0], [1, 0]];
  F.register('frame-neon-pulse', {
    draw(g, t, H) {
      const tau = (t + 0.5) % 1.1;
      const gs = (x, c, s) => Math.exp(-(((x - c) / s) ** 2));
      const lub = gs(tau, 0, 0.07) + gs(tau, 1.1, 0.07), dub = gs(tau, 0.24, 0.08);
      const IA = 0.55 + 0.45 * lub + 0.12 * dub, IB = 0.55 + 0.45 * dub + 0.12 * lub;
      const arcPts = (r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => [a0 + ((a1 - a0) * i) / n, r]);
      // A: pembe, U dönüşlü çift tüp
      const A = [...arcPts(103, 2.05, 5.2, 60)];
      for (let i = 1; i < 8; i += 1) { const u = (i / 8) * PI; A.push([5.2 + 0.06 * Math.sin(u), 108.5 - 5.5 * Math.cos(u)]); }
      A.push(...arcPts(114, 5.2, 3.75, 30));
      // B: camgöbeği, EKG çizgili tüp
      const c = 6.62, wd = 0.3;
      const B = [...arcPts(109, 5.42, c - wd, 18)];
      ECG.forEach(([u, dr]) => B.push([c + u * wd, 109 + dr]));
      B.push(...arcPts(109, c + wd, 7.98, 22));
      const toXY = (pts) => pts.map(([a, r]) => P(a, r));
      const pa = toXY(A), pb = toXY(B);
      // füme akrilik arka plaka
      sector(g, 94, 124, 0, TAU);
      g.fillStyle = rad(g, 0, 0, 94, 124, [[0, 'rgba(20,12,30,0.92)'], [0.5, 'rgba(34,22,48,0.88)'], [1, 'rgba(14,8,22,0.92)']]); g.fill();
      H.ring(g, 124, 1.2, H.rgba('#6c5a8a', 0.8));
      H.ring(g, 122.6, 0.8, lin(g, -120, -120, 60, 60, [[0, 'rgba(255,255,255,0.45)'], [1, 'rgba(255,255,255,0)']]));
      // kablolar ve elektrotlar
      const cap = (pts, end, col) => {
        const [x, y] = end ? pts[pts.length - 1] : pts[0], [qx, qy] = end ? pts[pts.length - 2] : pts[1];
        const ang = Math.atan2(y - qy, x - qx);
        const d = Math.hypot(x, y), ox = x / d, oy = y / d;
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + ox * 26 + Math.cos(ang) * 10, y + oy * 26 + Math.sin(ang) * 10, x + ox * 36, y + oy * 36);
        g.lineWidth = 2.6; g.strokeStyle = '#141018'; g.stroke(); g.lineWidth = 1.2; g.strokeStyle = '#4a3f58'; g.stroke();
        g.save(); g.translate(x, y); g.rotate(ang);
        g.fillStyle = '#0e0b12'; g.fillRect(-2, -5.6, 10, 11.2);
        g.fillStyle = lin(g, 0, -5, 0, 5, [[0, '#8a8396'], [0.35, '#d7d2df'], [1, '#2e2936']]); g.fillRect(-1, -4.6, 8, 9.2);
        g.fillStyle = H.rgba(col, 0.6); g.fillRect(-1, -4.6, 1.4, 9.2);
        g.restore();
      };
      const tubeDraw = (pts, col, dim, I) => {
        poly(g, pts);
        g.lineWidth = 7.5; g.strokeStyle = '#08060c'; g.stroke();
        g.lineWidth = 5.6; g.strokeStyle = dim; g.stroke();
        g.globalCompositeOperation = 'lighter';
        g.lineWidth = 24; g.strokeStyle = H.rgba(col, 0.08 * I); g.stroke();
        g.lineWidth = 12; g.strokeStyle = H.rgba(col, 0.2 * I); g.stroke();
        g.globalCompositeOperation = 'source-over';
        g.lineWidth = 4.2; g.strokeStyle = mix(dim, col, 0.35 + 0.65 * I); g.stroke();
        g.lineWidth = 1.7; g.strokeStyle = mix(col, '#ffffff', 0.25 + 0.65 * I, 0.6 + 0.4 * I); g.stroke();
      };
      cap(pa, 0, '#ff3d9a'); cap(pa, 1, '#ff3d9a'); cap(pb, 0, '#2ee8ff'); cap(pb, 1, '#2ee8ff');
      tubeDraw(pa, '#ff3d9a', '#5a1236', IA);
      tubeDraw(pb, '#2ee8ff', '#0d4652', IB);
      // tutucu kelepçeler
      for (const [a, r] of [[2.7, 103], [4.4, 103], [4.4, 114], [5.9, 109], [7.5, 109]]) {
        g.save(); g.rotate(a); g.fillStyle = '#0c0a10'; g.fillRect(r - 6, -2, 12, 4);
        g.fillStyle = '#5e566c'; g.fillRect(r - 5.4, -1.2, 10.8, 1.2); g.restore();
      }
      // kalp atışı dalgası
      const w = (tau % 1.1) / 1.1;
      g.globalCompositeOperation = 'lighter';
      H.ring(g, 112 + w * 36, 2 + 4 * (1 - w), H.rgba('#ff3d9a', 0.35 * (1 - w) ** 2));
      const w2 = ((tau + 0.86) % 1.1) / 1.1;
      H.ring(g, 112 + w2 * 36, 2 + 4 * (1 - w2), H.rgba('#2ee8ff', 0.3 * (1 - w2) ** 2));
      const [px, py] = P(c, 133);
      H.glow(g, px, py, 30, '#2ee8ff', 0.35 * IB);
      g.globalCompositeOperation = 'source-over';
    },
  });

  F.register('frame-soundwave', {
    draw(g, t, H) {
      const N = 64;
      const kick = (s) => { const x = (s * 2) % 1; return Math.exp(-x * 6); };
      const lvl = (j, s) => cl(0.12 + 0.55 * (0.5 + 0.5 * Math.sin(s * (2.3 + (j % 5) * 0.41) + j * 1.3)) * (0.55 + 0.45 * Math.sin(s * 1.37 + j * 0.47))
        + kick(s) * ((j / 32) ** 2) * 0.55 + 0.12 * Math.sin(s * 5.1 + j * 2.7) ** 2);
      const R0 = 107;
      H.glow(g, 0, 0, 150, '#7b3cff', 0.18);
      // hoparlör kenarı
      bevel(g, H, 99, 9, '#5d5a72', '#2a2638', '#0b0a12', '#05040a');
      H.ring(g, 104.8, 1.4, lin(g, -100, -100, 100, 100, [[0, '#ffffff'], [0.5, '#8d8aa8'], [1, '#3a3650']]));
      const bars = [], peaks = [];
      for (let i = 0; i < N; i += 1) {
        const j = Math.min(i, N - i), a = -PI / 2 + (i * TAU) / N;
        const h = 3 + 34 * lvl(j, t);
        let pk = 0;
        for (let k = 0; k < 9; k += 1) pk = Math.max(pk, 3 + 34 * lvl(j, t - k * 0.06) - 70 * (k * 0.06) ** 2);
        bars.push([a, h]); peaks.push([a, pk]);
      }
      const path = () => { g.beginPath(); bars.forEach(([a, h]) => { const [x0, y0] = P(a, R0), [x1, y1] = P(a, R0 + h); g.moveTo(x0, y0); g.lineTo(x1, y1); }); };
      path();
      g.lineWidth = 7; g.strokeStyle = '#120a26'; g.stroke();
      g.lineWidth = 4.4; g.strokeStyle = rad(g, 0, 0, R0, R0 + 38, [[0, '#5b2cff'], [0.45, '#2fa8ff'], [0.8, '#4ff7ff'], [1, '#ffffff']]); g.stroke();
      g.globalCompositeOperation = 'lighter';
      g.lineWidth = 11; g.strokeStyle = H.rgba('#3aa0ff', 0.14); g.stroke();
      g.globalCompositeOperation = 'source-over';
      g.lineWidth = 1.1; g.strokeStyle = 'rgba(255,255,255,0.35)';
      g.beginPath(); bars.forEach(([a, h]) => { const [x0, y0] = P(a - 0.012, R0 + 1), [x1, y1] = P(a - 0.012, R0 + h - 1); g.moveTo(x0, y0); g.lineTo(x1, y1); }); g.stroke();
      // tepe noktaları
      peaks.forEach(([a, h]) => {
        const [x, y] = P(a, R0 + h + 4.5);
        H.circle(g, x, y, 2.3); g.fillStyle = '#120a26'; g.fill();
        H.circle(g, x, y, 1.4); g.fillStyle = '#f4f0ff'; g.fill();
      });
      // dönen kesik halka
      g.save(); g.rotate(t * 0.25); g.setLineDash([2, 6]);
      H.ring(g, 147, 1.2, H.rgba('#9c7bff', 0.5)); g.restore();
    },
  });

  F.register('frame-plasma-reactor', {
    draw(g, t, H) {
      H.glow(g, 0, 0, 152, '#b03cff', 0.3);
      // kanal
      sector(g, 99, 125, 0, TAU);
      g.fillStyle = rad(g, 0, 0, 99, 125, [[0, '#07030e'], [0.5, '#1d0b30'], [1, '#07030e']]); g.fill();
      // kaynayan plazma
      g.globalCompositeOperation = 'lighter';
      const strands = [['#ff3dd0', 0], ['#9b5cff', 1], ['#ff7ae6', 2]];
      strands.forEach(([col, s]) => {
        g.beginPath();
        for (let i = 0; i <= 96; i += 1) {
          const a = (i / 96) * TAU;
          const r = 112 + 5.5 * Math.sin(a * 5 + t * (1.9 + s * 0.7) + s * 2.1) + 3 * Math.sin(a * 11 - t * 3.1 + s * 1.7) + 1.5 * Math.sin(a * 23 + t * 5 + s);
          const [x, y] = P(a, r);
          if (i) g.lineTo(x, y); else g.moveTo(x, y);
        }
        g.lineWidth = 12; g.strokeStyle = H.rgba(col, 0.16); g.stroke();
        g.lineWidth = 4.5; g.strokeStyle = H.rgba(col, 0.55); g.stroke();
        g.lineWidth = 1.4; g.strokeStyle = 'rgba(255,240,255,0.85)'; g.stroke();
      });
      for (let i = 0; i < 9; i += 1) {
        const a = H.hash(i, 1) * TAU + t * (0.6 + H.hash(i, 2) * 0.9) * (i % 2 ? 1 : -1);
        const [x, y] = P(a, 112 + 4 * Math.sin(t * 2 + i));
        H.glow(g, x, y, 12 + 6 * H.wave(t, 0.7, i), '#ffb0f4', 0.55);
      }
      g.globalCompositeOperation = 'source-over';
      // cam parıltısı ve kenarlar
      H.ring(g, 99, 2.6, '#3b3550'); H.ring(g, 125, 2.6, '#3b3550');
      H.ring(g, 123, 1.2, H.rgba('#ffffff', 0.35), PI * 1.05, PI * 1.55);
      H.ring(g, 101, 1, H.rgba('#ffffff', 0.25), PI * 1.1, PI * 1.45);
      // elektromıknatıs bobinleri
      const pulse = (i) => 0.5 + 0.5 * Math.sin(t * 2.4 - i * 1.05);
      for (let i = 0; i < 6; i += 1) {
        const ang = (i * TAU) / 6 - PI / 2 + PI / 6 + t * 0.08;
        g.save(); g.rotate(ang);
        g.beginPath(); g.roundRect(92, -13, 46, 26, 4); g.fillStyle = '#0d0b14'; g.fill();
        g.beginPath(); g.roundRect(93.5, -11.5, 43, 23, 3);
        g.fillStyle = lin(g, 0, -12, 0, 12, [[0, '#9aa3b8'], [0.3, '#e4e8f0'], [0.55, '#6b7389'], [1, '#262a36']]); g.fill();
        g.fillStyle = lin(g, 0, -9, 0, 9, [[0, '#ffd2a0'], [0.3, '#d9782e'], [0.7, '#8c3f12'], [1, '#3e1806']]);
        g.fillRect(100, -9, 29, 18);
        g.beginPath();
        for (let x = 101.5; x < 129; x += 2.4) { g.moveTo(x, -9); g.lineTo(x - 0.8, 9); }
        g.lineWidth = 0.8; g.strokeStyle = 'rgba(40,12,0,0.6)'; g.stroke();
        g.globalCompositeOperation = 'lighter';
        g.fillStyle = H.rgba('#ff5ae0', 0.35 * pulse(i)); g.fillRect(100, -9, 29, 18);
        g.globalCompositeOperation = 'source-over';
        for (const [bx, by] of [[96.5, -8], [96.5, 8], [133.5, -8], [133.5, 8]]) { H.circle(g, bx, by, 1.8); g.fillStyle = '#2b2f3c'; g.fill(); H.circle(g, bx - 0.4, by - 0.5, 0.8); g.fillStyle = '#f2f4f8'; g.fill(); }
        // dış emitör ucu
        g.beginPath(); g.moveTo(138, -7); g.lineTo(146, -4); g.lineTo(146, 4); g.lineTo(138, 7); g.closePath(); g.fillStyle = '#1a1724'; g.fill();
        H.circle(g, 143, 0, 2.6); g.fillStyle = mix('#7a2a8a', '#ffd0fa', pulse(i)); g.fill();
        g.restore();
      }
      // kıvılcımlar
      H.particles(16, t, 0.55, (p, i, rand) => {
        const a0 = rand(2) * TAU + t * 0.1, sw = (rand(3) - 0.5) * 0.9;
        const pos = (q) => P(a0 + sw * q, 116 + q * 44);
        const [x, y] = pos(p), [x1, y1] = pos(Math.max(0, p - 0.09));
        const al = fade(p, 0.2);
        g.beginPath(); g.moveTo(x1, y1); g.lineTo(x, y);
        g.lineWidth = 2.6; g.strokeStyle = H.rgba('#5a0f60', 0.5 * al); g.stroke();
        g.lineWidth = 1.4; g.strokeStyle = mix('#ff6ae0', '#fff2ff', 1 - p, al); g.stroke();
      }, 7);
    },
  });

  // Tırtıklı yıldırım: iki nokta arasında, ortada en geniş sapma.
  function jag(H, seed, x0, y0, x1, y1, n, amp) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
    const pts = [[x0, y0]];
    for (let k = 1; k < n; k += 1) {
      const u = k / n, off = (H.hash(seed, k) - 0.5) * 2 * amp * Math.sin(u * PI);
      pts.push([x0 + dx * u + nx * off, y0 + dy * u + ny * off]);
    }
    pts.push([x1, y1]);
    return pts;
  }
  function zap(g, H, pts, a, w = 1) {
    poly(g, pts);
    g.lineJoin = 'miter'; g.miterLimit = 3;
    g.globalCompositeOperation = 'lighter';
    g.lineWidth = 12 * w; g.strokeStyle = H.rgba('#3f7dff', 0.18 * a); g.stroke();
    g.lineWidth = 5 * w; g.strokeStyle = H.rgba('#7fb4ff', 0.45 * a); g.stroke();
    g.globalCompositeOperation = 'source-over';
    g.lineWidth = 3 * w; g.strokeStyle = H.rgba('#1c3aa8', 0.85 * a); g.stroke();
    g.lineWidth = 1.4 * w; g.strokeStyle = H.rgba('#f4f9ff', a); g.stroke();
    g.lineJoin = 'round';
  }

  F.register('frame-electric-storm', {
    draw(g, t, H) {
      const RODS = 8, rodA = (i) => (i * TAU) / RODS + PI / 8;
      // fırtına bulutu
      H.glow(g, 0, 0, 150, '#2a4cff', 0.22);
      for (let i = 0; i < 26; i += 1) {
        const a = (i * TAU) / 26 + t * 0.05 * (i % 2 ? 1 : -0.6) + H.hash(i, 1) * 0.3;
        const cr = 112 + H.hash(i, 2) * 12 + 3 * Math.sin(t * 0.7 + i), [x, y] = P(a, cr);
        const s = Math.min(22 + H.hash(i, 3) * 13, 149 - cr);
        g.fillStyle = rad(g, x, y, 0, s, [[0, 'rgba(86,104,176,0.55)'], [0.55, 'rgba(70,88,156,0.3)'], [1, 'rgba(60,76,140,0)']]);
        H.circle(g, x, y, s); g.fill();
        g.fillStyle = rad(g, x - s * 0.25, y - s * 0.3, 0, s * 0.55, [[0, 'rgba(120,140,200,0.28)'], [1, 'rgba(120,140,200,0)']]);
        H.circle(g, x - s * 0.25, y - s * 0.3, s * 0.55); g.fill();
      }
      // yıldırım kanalları (her biri ~0.5 sn görünür; toplam ~2.4 çakma/sn)
      const bolts = [];
      [[1.3, 0.95], [1.6, 1.72], [1.9, 0.4], [2.3, 1.3]].forEach(([per, off], c) => {
        const s = Math.floor((t + off) / per), life = (t + off) - s * per;
        if (life > 0.5) return;
        const env = life < 0.035 ? life / 0.035 : (1 - (life - 0.035) / 0.465) ** 1.3;
        bolts.push([s * 7 + c * 101, env]);
      });
      g.globalCompositeOperation = 'lighter';
      bolts.forEach(([seed, env]) => {
        const i = Math.floor(H.hash(seed, 1) * RODS), [x, y] = P(rodA(i) + 0.3, 128);
        H.glow(g, x, y, 80, '#6f9cff', 0.5 * env);
      });
      g.globalCompositeOperation = 'source-over';
      bevel(g, H, 99, 10, '#8f9cc0', '#262e48', '#0a0e1c', '#03050c');
      H.ring(g, 95, 1.6, H.rgba('#6fa8ff', 0.55 + 0.3 * H.wave(t, 0.4)));
      // paratoner dikenleri
      for (let i = 0; i < RODS; i += 1) {
        g.save(); g.rotate(rodA(i));
        g.beginPath(); g.moveTo(102, -5); g.lineTo(130, -1.2); g.lineTo(130, 1.2); g.lineTo(102, 5); g.closePath();
        g.fillStyle = '#080b14'; g.fill();
        g.beginPath(); g.moveTo(103, -3.8); g.lineTo(129, -0.6); g.lineTo(129, 0.6); g.lineTo(103, 3.8); g.closePath();
        g.fillStyle = lin(g, 0, -4, 0, 4, [[0, '#dfe6f5'], [0.45, '#7d88a6'], [1, '#2a3146']]); g.fill();
        g.fillStyle = '#c58a3a'; g.fillRect(108, -4.2, 3, 8.4);
        g.restore();
        const [ox, oy] = P(rodA(i), 133), ch = 0.5 + 0.5 * Math.sin(t * 1.6 + i * 1.3);
        g.globalCompositeOperation = 'lighter';
        H.glow(g, ox, oy, 14, '#5d9bff', 0.3 + 0.3 * ch);
        g.globalCompositeOperation = 'source-over';
        H.circle(g, ox, oy, 5.3); g.fillStyle = '#0a1028'; g.fill();
        sphere(g, ox, oy, 4.4, '#ffffff', mix('#4f86ff', '#bcd6ff', ch), '#14246a');
      }
      // halka boyunca sürünen yumuşak arklar
      for (let c = 0; c < 2; c += 1) {
        const a0 = t * 0.6 * (c ? -1 : 1) + c * PI, pts = [];
        for (let k = 0; k <= 16; k += 1) {
          const a = a0 + k * 0.065, r = 105 + 5 * Math.sin(t * 7 + k * 1.9 + c * 3) * Math.sin((k / 16) * PI);
          pts.push(P(a, r));
        }
        zap(g, H, pts, 0.85, 0.75);
      }
      // ana yıldırımlar
      bolts.forEach(([seed, env]) => {
        const i = Math.floor(H.hash(seed, 1) * RODS), [x0, y0] = P(rodA(i), 133);
        if (H.hash(seed, 2) < 0.5) {
          const pts = [];
          for (let k = 0; k <= 12; k += 1) {
            const u = k / 12, a = H.lerp(rodA(i), rodA(i + 1), u);
            const r = 133 + 10 * Math.sin(u * PI) + (k % 12 ? (H.hash(seed, k + 5) - 0.5) * 12 * Math.sin(u * PI) : 0);
            pts.push(P(a, r));
          }
          zap(g, H, pts, env, 1.3);
          const [fx, fy] = pts[5], [tx, ty] = P(rodA(i) + 0.4, 152);
          zap(g, H, jag(H, seed + 3, fx, fy, tx, ty, 5, 5), env * 0.85, 0.75);
          const [gx, gy] = pts[8], [ux, uy] = P(rodA(i) + 0.62, 104);
          zap(g, H, jag(H, seed + 4, gx, gy, ux, uy, 5, 5), env * 0.8, 0.65);
        } else {
          const end = rodA(i) + (H.hash(seed, 3) - 0.5) * 0.5, [x1, y1] = P(end, 152);
          const main = jag(H, seed, x0, y0, x1, y1, 7, 7);
          zap(g, H, main, env, 1.4);
          for (const [k, d] of [[2, -1], [4, 1]]) {
            const [fx, fy] = main[k], [tx, ty] = P(end + d * 0.32, 150);
            zap(g, H, jag(H, seed + k, fx, fy, tx, ty, 4, 4), env * 0.85, 0.6);
          }
          const [bx, by] = P(rodA(i), 104);
          zap(g, H, jag(H, seed + 9, x0, y0, bx, by, 4, 3), env * 0.7, 0.5);
        }
        H.particles(6, env * 3, 1, (p, k, rand) => {
          const [sx, sy] = P(rodA(i) + (rand(2) - 0.5) * 0.4, 133 + rand(3) * 16);
          bolt4(g, H, sx, sy, 3 + rand(4) * 3, '#e6f0ff', env, rand(5));
        }, seed);
      });
    },
  });

  // ===================== SİBERPUNK =====================

  F.register('frame-cyber-core', {
    draw(g, t, H) {
      const CY = '#27e0ff', AM = '#ffb02e', BG = '#08141b';
      H.glow(g, 0, 0, 150, '#0fb4d8', 0.14);
      const slant = (r0, r1, a0, a1, sl) => {
        g.beginPath(); g.arc(0, 0, r1, a0 + sl, a1); g.lineTo(...P(a1 - sl, r0)); g.arc(0, 0, r0, a1 - sl, a0, true); g.closePath();
      };
      // iç katman: veri bitli eğimli paneller
      const rA = t * 0.12;
      const step = Math.floor(t * 2.5);
      for (let s = 0; s < 5; s += 1) {
        const a0 = rA + (s * TAU) / 5, a1 = a0 + TAU / 5 - 0.16;
        slant(96, 112, a0, a1, 0.05);
        g.fillStyle = '#02080c'; g.lineWidth = 3.4; g.strokeStyle = '#02080c'; g.stroke(); g.fill();
        g.fillStyle = rad(g, 0, 0, 96, 112, [[0, '#0b2633'], [0.5, '#123848'], [1, '#081a23']]); g.fill();
        g.lineWidth = 1.3; g.strokeStyle = CY; g.stroke();
        g.save();
        for (let k = 0; k < 14; k += 1) {
          const a = a0 + 0.1 + k * ((a1 - a0 - 0.2) / 13);
          const on = H.hash(s * 31 + k - step, 4) > 0.45;
          g.save(); g.rotate(a);
          g.fillStyle = on ? CY : H.rgba(CY, 0.18); g.fillRect(101, -1.6, k % 4 === 0 ? 7 : 4, 3.2);
          g.restore();
        }
        g.restore();
        // panel köşesi amber
        g.save(); g.rotate(a1 - 0.04); g.fillStyle = AM; g.fillRect(104, -1, 7, 2); g.restore();
      }
      // tarayıcı süpürme
      const sw = t * 1.3;
      const cg = g.createConicGradient(sw - 0.9, 0, 0);
      cg.addColorStop(0, H.rgba(CY, 0)); cg.addColorStop(0.9 / TAU, H.rgba(CY, 0.45)); cg.addColorStop(0.9 / TAU + 0.001, H.rgba(CY, 0)); cg.addColorStop(1, H.rgba(CY, 0));
      g.globalCompositeOperation = 'lighter'; H.ring(g, 104, 16, cg); g.globalCompositeOperation = 'source-over';
      // ölçek
      const rB = -t * 0.2;
      g.beginPath();
      for (let i = 0; i < 90; i += 1) {
        const a = rB + (i * TAU) / 90, L = i % 15 === 0 ? 8 : i % 5 === 0 ? 5 : 2.5;
        const [x0, y0] = P(a, 116), [x1, y1] = P(a, 116 + L); g.moveTo(x0, y0); g.lineTo(x1, y1);
      }
      g.lineWidth = 2.6; g.strokeStyle = '#02080c'; g.stroke();
      g.lineWidth = 1.1; g.strokeStyle = H.rgba(CY, 0.85); g.stroke();
      // dış basamaklı segmentler (ters yön)
      for (let s = 0; s < 3; s += 1) {
        const a0 = rB + (s * TAU) / 3 + 0.2, a1 = a0 + 1.35, col = s === 0 ? AM : CY;
        const pts = [P(a0, 128), P(a0 + 0.05, 133)];
        for (let k = 0; k <= 20; k += 1) pts.push(P(a0 + 0.05 + (k / 20) * (a1 - a0 - 0.5), 133));
        pts.push(P(a1 - 0.4, 138), P(a1, 138));
        poly(g, pts); g.lineWidth = 5.4; g.strokeStyle = '#02080c'; g.stroke();
        g.lineWidth = 2.6; g.strokeStyle = col; g.stroke();
        const [ex, ey] = P(a1 + 0.06, 138);
        H.circle(g, ex, ey, 3.2); g.fillStyle = '#02080c'; g.fill(); H.circle(g, ex, ey, 2); g.fillStyle = col; g.fill();
      }
      // hedefleme köşeleri
      const lock = 136 + 4 * Math.sin(t * 2.2);
      for (let q = 0; q < 4; q += 1) {
        g.save(); g.rotate(PI / 4 + (q * PI) / 2);
        const d = lock;
        g.beginPath(); g.moveTo(d - 12, -12); g.lineTo(d, 0); g.lineTo(d - 12, 12);
        g.lineWidth = 6; g.strokeStyle = '#02080c'; g.stroke();
        g.lineWidth = 3; g.strokeStyle = q === 1 ? AM : CY; g.stroke();
        H.circle(g, d - 3, 0, 1.6); g.fillStyle = '#e8fbff'; g.fill();
        g.restore();
      }
      // okuma paneli
      g.save(); g.translate(...P(0.62, 126)); g.rotate(0.62 - PI / 2 + PI);
      g.fillStyle = '#02080c'; g.fillRect(-15, -5, 30, 10);
      g.strokeStyle = CY; g.lineWidth = 1; g.strokeRect(-14, -4, 28, 8);
      for (let k = 0; k < 6; k += 1) { const h = 1 + 5 * H.wave(t, 0.6 + k * 0.13, k); g.fillStyle = k === 5 ? AM : CY; g.fillRect(-12 + k * 4.2, 3 - h, 2.6, h); }
      g.restore();
      H.ring(g, 94.5, 1, H.rgba(CY, 0.5));
    },
  });

  F.register('frame-glitch-protocol', {
    draw(g, t, H) {
      const step = Math.floor(t / 0.36);
      const G = 0.35 + 0.65 * Math.max(0, Math.sin(t * 1.3)) ** 2;
      const split = 2.5 + 4.5 * G;
      const ringBody = () => {
        sector(g, 99, 121, 0, TAU);
      };
      const drawMain = () => {
        ringBody(); g.fillStyle = '#15151d'; g.fill();
        sector(g, 99, 121, 0, TAU);
        g.fillStyle = lin(g, 0, -121, 0, 121, [[0, 'rgba(255,255,255,0.12)'], [0.5, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,0.06)']]); g.fill();
        H.ring(g, 102, 1.6, '#f4f4ff');
        H.ring(g, 118.5, 1.2, H.rgba('#f4f4ff', 0.6));
        g.save(); g.setLineDash([1.5, 3.5, 6, 3.5]); H.ring(g, 113, 3.2, '#e8e8f4'); g.restore();
        for (let i = 0; i < 6; i += 1) {
          g.save(); g.rotate(i * 1.047 + 0.3);
          g.fillStyle = i % 2 ? '#ff2a6d' : '#2af0ff'; g.fillRect(105, -6, 4, 12);
          g.fillStyle = '#f4f4ff'; g.fillRect(105, 7, 4, 2); g.restore();
        }
      };
      // bantlar
      let y = -150, b = 0;
      while (y < 150) {
        const h = 10 + Math.floor(H.hash(b, 1) * 4) * 8;
        const moving = H.hash(b, step + 2) < 0.45;
        const dx = moving ? (H.hash(b * 3 + 1, step) - 0.5) * 2 * 22 * G : 0;
        g.save();
        g.beginPath(); g.rect(-150, y, 300, h + 0.5); g.clip();
        g.translate(dx, 0);
        g.save(); g.translate(-split, 0); ringBody(); g.fillStyle = H.rgba('#ff1f5a', 0.95); g.fill(); g.restore();
        g.save(); g.translate(split, 0); ringBody(); g.fillStyle = H.rgba('#16e8ff', 0.95); g.fill(); g.restore();
        drawMain();
        g.restore();
        if (moving && Math.abs(dx) > 6) {
          g.fillStyle = H.rgba('#f4f4ff', 0.85); g.fillRect(dx > 0 ? 70 + dx : -70 + dx - 50, y, 50, 1.2);
        }
        y += h; b += 1;
      }
      // tarama çizgisi
      const sy = -125 + ((t * 70) % 250);
      g.save(); sector(g, 99, 121, 0, TAU); g.clip();
      g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(180,255,255,0.5)'; g.fillRect(-150, sy, 300, 2.2);
      g.restore();
      // bozuk veri blokları
      const cols = ['#f4f4ff', '#ff2a6d', '#2af0ff', '#ffe14a'];
      for (let i = 0; i < 14; i += 1) {
        if (H.hash(i, step) > 0.6) continue;
        const a = H.hash(i, step + 0.5) * TAU, [x, y2] = P(a, 124 + H.hash(i, step + 1.5) * 20);
        const w = 4 + Math.floor(H.hash(i, 9) * 4) * 5, hh = 3 + Math.floor(H.hash(i, 8) * 3) * 2.5;
        g.fillStyle = '#0a0a10'; g.fillRect(x - 1, y2 - 1, w + 2, hh + 2);
        g.fillStyle = cols[i % 4]; g.fillRect(x, y2, w, hh);
        if (w > 12) { g.fillStyle = '#0a0a10'; g.fillRect(x + 3, y2 + 1, 2, hh - 2); g.fillRect(x + 8, y2 + 1, 1, hh - 2); }
      }
      // piksel gürültüsü
      for (let i = 0; i < 24; i += 1) {
        const a = H.hash(i + 50, step) * TAU, [x, y2] = P(a, 100 + H.hash(i + 50, step + 3) * 40);
        g.fillStyle = i % 3 ? H.rgba('#f4f4ff', 0.9) : '#ff2a6d'; g.fillRect(Math.round(x / 3) * 3, Math.round(y2 / 3) * 3, 3, 3);
      }
    },
  });

  F.register('frame-digital-ghost', {
    draw(g, t, H) {
      const L = 0.3 + 0.32 * (0.5 - 0.5 * Math.cos((t * TAU) / 9));
      const spin = t * 0.35;
      const scanY = -130 + ((t * 55) % 260);
      const field = (x, y, n) => {
        const ang = Math.atan2(y, x);
        const v = 0.5 - y / 250 + 0.22 * Math.cos(ang - spin);
        return cl((v * 0.85 + n * 0.5 - (1.1 - L)) * 3.2);
      };
      // projektör ışını
      g.beginPath(); g.moveTo(-18, 124); g.lineTo(18, 124); g.lineTo(70, 92); g.lineTo(-70, 92); g.closePath();
      g.fillStyle = lin(g, 0, 124, 0, 92, [[0, 'rgba(40,220,255,0.35)'], [1, 'rgba(40,220,255,0)']]); g.fill();
      g.globalCompositeOperation = 'lighter';
      H.glow(g, 0, 0, 150, '#14b8e0', 0.16);
      g.globalCompositeOperation = 'source-over';
      // piksel kabuk
      const C = 6;
      for (let iy = -21; iy < 21; iy += 1) {
        for (let ix = -21; ix < 21; ix += 1) {
          const cx = ix * C + C / 2, cy = iy * C + C / 2, d = Math.hypot(cx, cy);
          if (d < 94 || d > 125) continue;
          const n = H.hash(ix * 7.13 + iy * 13.7, 3);
          const p = field(cx, cy, n);
          if (p >= 0.98) continue;
          const rise = p * p * 34, s = (C - 0.9) * (1 - p * 0.55);
          const scan = Math.exp(-(((cy - scanY) / 9) ** 2));
          const edge = d > 120 || d < 98 ? 0.25 : 0;
          g.globalAlpha = (1 - p) * (iy % 2 ? 0.62 : 0.9);
          g.fillStyle = scan > 0.3 ? '#d8fcff' : edge ? '#0a7fa0' : '#14b6dc';
          g.fillRect(cx - s / 2 + Math.sin(iy + t) * p * 4, cy - s / 2 - rise, s, s);
        }
      }
      g.globalAlpha = 1;
      // kabuk kenarları (sağlam kısım)
      for (let k = 0; k < 72; k += 1) {
        const a0 = (k * TAU) / 72, a1 = a0 + TAU / 72 + 0.002, [x, y] = P(a0 + TAU / 144, 126);
        const p = field(x, y, 0.5);
        if (p > 0.95) continue;
        H.ring(g, 126.5, 1.8, H.rgba('#0b6f8a', 1 - p), a0, a1);
        H.ring(g, 126.5, 0.8, H.rgba('#b6f6ff', 1 - p), a0, a1);
        H.ring(g, 93.5, 1.4, H.rgba('#9ef2ff', 0.8 * (1 - p)), a0, a1);
      }
      // kaçan pikseller
      H.particles(18, t, 0.35, (p, i, rand) => {
        const x0 = (rand(2) - 0.5) * 200, x = x0 + Math.sin(p * 6 + i) * 6;
        const y = -60 - Math.sqrt(Math.max(0, 125 * 125 - x0 * x0)) * 0.6 - p * 70;
        const s = 2 + Math.floor(rand(3) * 3) * 1.5;
        g.fillStyle = H.rgba(i % 4 ? '#5fe6ff' : '#e6fdff', fade(p, 0.25) * 0.9);
        g.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, s, s);
      }, 5);
      // projektör tabanı
      g.beginPath(); g.moveTo(-24, 124); g.lineTo(24, 124); g.lineTo(32, 140); g.lineTo(-32, 140); g.closePath();
      g.fillStyle = '#05141b'; g.fill();
      g.beginPath(); g.moveTo(-22.5, 125.5); g.lineTo(22.5, 125.5); g.lineTo(30, 138.5); g.lineTo(-30, 138.5); g.closePath();
      g.fillStyle = lin(g, -30, 0, 30, 0, [[0, '#1d2c36'], [0.35, '#6d8496'], [0.6, '#2b3d4a'], [1, '#0e1820']]); g.fill();
      g.beginPath(); g.ellipse(0, 124.5, 18, 3.2, 0, 0, TAU); g.fillStyle = '#05141b'; g.fill();
      g.beginPath(); g.ellipse(0, 124.3, 15, 2.2, 0, 0, TAU); g.fillStyle = mix('#3fd6ff', '#e8fdff', H.wave(t, 0.5)); g.fill();
      for (let k = -2; k <= 2; k += 1) { H.circle(g, k * 8, 133, 1.2); g.fillStyle = k === 0 ? '#5fe6ff' : '#0a87a8'; g.fill(); }
    },
  });

  F.register('frame-crimson-shadow', {
    draw(g, t, H) {
      const spin = t * 0.9, NB = 5;
      H.glow(g, 0, 0, 150, '#c0102a', 0.22);
      // kızıl iz (kuyruğa doğru incelen) + üstünde kara duman
      for (let b = 0; b < NB; b += 1) {
        const tipA = spin + (b * TAU) / NB - 0.72, c = g.createConicGradient(tipA - 1.0, 0, 0);
        c.addColorStop(0, 'rgba(120,8,26,0)'); c.addColorStop(0.9 / TAU, 'rgba(200,20,48,0.55)'); c.addColorStop(1 / TAU, 'rgba(200,20,48,0)'); c.addColorStop(1, 'rgba(200,20,48,0)');
        H.ring(g, 128, 22, c, tipA - 1.0, tipA);
      }
      for (let b = 0; b < NB; b += 1) {
        const tipA = spin + (b * TAU) / NB - 0.72;
        for (let k = 12; k >= 1; k -= 1) {
          const a = tipA - k * 0.075, tw = Math.sin(t * 2.3 + k * 0.7 + b);
          const cr = 133 - k * 0.9 + tw * (1.5 + k * 0.4), [x, y] = P(a, cr);
          const s = Math.min(9 + k * 1.6, 149 - cr), al = (1 - k / 13) * 0.75;
          g.fillStyle = rad(g, x, y, 0, s, [[0, `rgba(8,1,3,${al})`], [0.55, `rgba(14,2,5,${al * 0.5})`], [1, 'rgba(14,2,5,0)']]);
          H.circle(g, x, y, s); g.fill();
        }
      }
      // siyah lake halka
      bevel(g, H, 99, 10, '#5a1a22', '#1c0508', '#070102', '#000000');
      H.ring(g, 104.2, 1.2, H.rgba('#ff2440', 0.85));
      H.ring(g, 94.6, 1, H.rgba('#ff2440', 0.5));
      // kılıçlar
      for (let b = 0; b < NB; b += 1) {
        g.save(); g.rotate(spin + (b * TAU) / NB);
        const pt = (a, r) => P(a, r);
        const root0 = pt(0.1, 100), c1 = pt(0.06, 142), c2 = pt(-0.32, 153), tip = pt(-0.72, 144);
        const c3 = pt(-0.48, 128), c4 = pt(-0.2, 112), root1 = pt(-0.2, 100);
        g.beginPath(); g.moveTo(...root0); g.bezierCurveTo(...c1, ...c2, ...tip); g.bezierCurveTo(...c3, ...c4, ...root1); g.closePath();
        g.lineWidth = 3; g.strokeStyle = '#0a0103'; g.stroke();
        g.fillStyle = lin(g, ...pt(0, 104), ...tip, [[0, '#2a0207'], [0.35, '#8e0c22'], [0.7, '#e3223f'], [1, '#ffc2ca']]); g.fill();
        // sırt gölgesi
        g.beginPath(); g.moveTo(...pt(-0.04, 104)); g.bezierCurveTo(...pt(-0.12, 122), ...pt(-0.36, 136), ...tip); g.bezierCurveTo(...c3, ...c4, ...root1); g.closePath();
        g.fillStyle = 'rgba(20,0,4,0.45)'; g.fill();
        // keskin ön kenar
        g.beginPath(); g.moveTo(...root0); g.bezierCurveTo(...c1, ...c2, ...tip);
        g.lineWidth = 1.5; g.strokeStyle = lin(g, ...pt(0, 104), ...tip, [[0, 'rgba(255,120,140,0.2)'], [0.6, 'rgba(255,210,218,0.95)'], [1, 'rgba(255,255,255,1)']]); g.stroke();
        // oluk
        g.beginPath(); g.moveTo(...pt(-0.03, 106)); g.bezierCurveTo(...pt(-0.06, 124), ...pt(-0.26, 136), ...pt(-0.46, 139));
        g.lineWidth = 1; g.strokeStyle = 'rgba(30,0,6,0.7)'; g.stroke();
        // kabza
        const [hx, hy] = pt(-0.04, 101);
        H.circle(g, hx, hy, 4.6); g.fillStyle = '#050001'; g.fill();
        sphere(g, hx, hy, 3.4, '#ff9aa8', '#b3122a', '#300008');
        g.restore();
      }
      // korlar
      H.particles(12, t, 0.45, (p, i, rand) => {
        const a = rand(2) * TAU + spin * 0.6 - p * 0.8, [x, y] = P(a, 108 + p * 42);
        H.circle(g, x, y, 1.6 * (1 - p) + 0.5); g.fillStyle = mix('#ffd0d6', '#ff1838', p, fade(p, 0.2)); g.fill();
      }, 11);
    },
  });

  // ===================== OYUN =====================

  const HEART = ['.oo...oo.', 'orro.orro', 'orwrrrrro', 'orrrrrrro', '.orrrrdo.', '..orrdo..', '...odo...', '....o....'];
  const STAR = ['....o....', '...oyo...', '...oyo...', 'oooywyooo', 'oyyyyyyyo', '.oyyyydo.', '..oyydo..', '.oyyodyo.', '.oo...oo.'];
  const COIN = ['..oooo..', '.oywyyo.', 'oywyydyo', 'oywyydyo', 'oyyyydyo', 'oyyyydyo', '.oyyddo.', '..oooo..'];
  const PAL = { o: '#1a0b1e', r: '#ff3355', w: '#fff0d0', d: '#c0153c', y: '#ffd23a' };
  const PAL_STAR = { ...PAL, d: '#e08a00', w: '#fffbe0' };
  const PAL_COIN = { ...PAL, d: '#c98200', w: '#fff6c8' };
  function bitmap(g, rows, pal, cx, cy, px, sx = 1) {
    const h = rows.length, w = rows[0].length;
    for (let j = 0; j < h; j += 1) {
      for (let i = 0; i < w; i += 1) {
        const c = rows[j][i];
        if (c === '.') continue;
        g.fillStyle = pal[c];
        g.fillRect(cx + (i - w / 2) * px * sx, cy + (j - h / 2) * px, px * sx + (sx > 0 ? 0.3 : -0.3), px + 0.3);
      }
    }
  }

  F.register('frame-pixel-quest', {
    draw(g, t, H) {
      const PX = 4;
      const sweep = wrap(t * 1.2);
      const batches = { o: [], s: [], b: [], h: [], w: [] };
      for (let iy = -30; iy < 30; iy += 1) {
        for (let ix = -30; ix < 30; ix += 1) {
          const x = ix * PX + PX / 2, y = iy * PX + PX / 2, d = Math.hypot(x, y);
          if (d < 97 || d >= 115) continue;
          let key;
          if (d >= 111 || d < 101) key = 'o';
          else {
            const l = (-x - y) / (d * 1.414);
            key = l > 0.45 ? 'h' : l < -0.45 ? 's' : 'b';
            if (Math.abs(wrap(Math.atan2(y, x) - sweep)) < 0.07 && d < 108) key = 'w';
          }
          batches[key].push([x - PX / 2, y - PX / 2]);
        }
      }
      const colors = { o: '#1a0b2e', s: '#3d22a8', b: '#6a46ff', h: '#a993ff', w: '#ffffff' };
      Object.keys(batches).forEach((k) => {
        g.beginPath(); batches[k].forEach(([x, y]) => g.rect(x, y, PX + 0.2, PX + 0.2));
        g.fillStyle = colors[k]; g.fill();
      });
      // dört mücevher
      for (let q = 0; q < 4; q += 1) {
        const [x, y] = P((q * PI) / 2 - PI / 2, 106);
        const gx = Math.round(x / PX) * PX, gy = Math.round(y / PX) * PX;
        g.fillStyle = '#1a0b2e'; g.fillRect(gx - 8, gy - 4, 16, 8); g.fillRect(gx - 4, gy - 8, 8, 16);
        g.fillStyle = '#2ee6a0'; g.fillRect(gx - 4, gy - 4, 8, 8);
        g.fillStyle = '#c8ffe8'; g.fillRect(gx - 4, gy - 4, 4, 4);
      }
      // yörüngedeki simgeler
      const icons = [[HEART, PAL], [COIN, PAL_COIN], [STAR, PAL_STAR], [HEART, PAL], [COIN, PAL_COIN], [STAR, PAL_STAR]];
      icons.forEach(([rows, pal], i) => {
        const a = (i * TAU) / 6 + t * 0.32 - 0.3;
        const r = 127 + 3 * Math.sin(t * 2.4 + i * 1.7);
        const [x, y] = P(a, r);
        const qx = Math.round(x / 1.5) * 1.5, qy = Math.round(y / 1.5) * 1.5;
        let sx = 1;
        if (rows === COIN) { const c = Math.cos(t * 3 + i); sx = Math.sign(c || 1) * Math.max(0.2, Math.round(Math.abs(c) * 4) / 4); }
        g.fillStyle = 'rgba(10,4,20,0.35)';
        g.fillRect(qx - (rows[0].length * 3.8) / 2 + 2, qy - (rows.length * 3.8) / 2 + 2, rows[0].length * 3.8 * Math.abs(sx), rows.length * 3.8);
        bitmap(g, rows, pal, qx, qy, 3.8, sx);
      });
      // piksel pırıltıları
      H.particles(8, t, 0.6, (p, i, rand) => {
        const [x, y] = P(rand(2) * TAU + t * 0.1, 118 + rand(3) * 28);
        const gx = Math.round(x / 2) * 2, gy = Math.round(y / 2) * 2, f = fade(p, 0.35);
        const s = f > 0.6 ? 2 : 1;
        g.fillStyle = H.rgba(i % 2 ? '#ffffff' : '#ffe680', f);
        g.fillRect(gx - 1, gy - 1 - s * 2, 2, 2 + s * 4 - 2 + 2); g.fillRect(gx - 1 - s * 2, gy - 1, 2 + s * 4, 2);
      }, 2);
    },
  });

  F.register('frame-checkpoint', {
    draw(g, t, H) {
      const N = 24, T = (t + 1.5) % 6, gap = 0.035;
      let lit, f = 1, drain = 1, party = 0;
      if (T < 4.2) { const n = (T / 4.2) * N; lit = Math.floor(n); f = n - lit; }
      else if (T < 5.4) { lit = N; party = (T - 4.2) / 1.2; }
      else { lit = N; drain = 1 - (T - 5.4) / 0.6; }
      // çerçeve
      bevel(g, H, 109, 25, '#6d7488', '#2c313e', '#10131a', '#05060a');
      for (let q = 0; q < 4; q += 1) {
        const [x, y] = P(PI / 4 + (q * PI) / 2, 127);
        H.circle(g, x, y, 4.4); g.fillStyle = '#05060a'; g.fill();
        sphere(g, x, y, 3.5, '#f2f4f8', '#8a92a6', '#2a2f3c');
        g.beginPath(); g.moveTo(x - 2, y - 2); g.lineTo(x + 2, y + 2); g.lineWidth = 0.9; g.strokeStyle = '#2a2f3c'; g.stroke();
      }
      const shade = rad(g, 0, 0, 100, 118, [[0, 'rgba(0,0,0,0.35)'], [0.45, 'rgba(255,255,255,0)'], [0.7, 'rgba(255,255,255,0.32)'], [1, 'rgba(0,0,0,0.25)']]);
      for (let k = 0; k < N; k += 1) {
        const a0 = -PI / 2 + (k * TAU) / N + gap, a1 = a0 + TAU / N - gap * 2;
        sector(g, 100, 118, a0, a1); g.fillStyle = '#0b0d12'; g.fill();
        g.lineWidth = 0.8; g.strokeStyle = 'rgba(120,130,150,0.35)'; g.stroke();
        const on = k < lit ? 1 : k === lit ? f : 0;
        if (on <= 0) continue;
        const pop = k === lit ? 1 + (1 - on) * 0.0 : 1;
        const base = mix('#22d07a', '#d6f53a', k / (N - 1));
        const gold = Math.sin(party * PI);
        sector(g, 101 - (pop - 1) * 4, 117 + (pop - 1) * 4, a0 + 0.01, a1 - 0.01);
        const ripple = party > 0 ? 0.5 + 0.5 * Math.sin(party * 10 - k * 0.6) : 0;
        g.fillStyle = party > 0 ? mix('#ffc21a', '#fff3b0', ripple * gold) : base;
        g.globalAlpha = drain * (k === lit ? cl(on * 1.5) : 1);
        g.fill(); g.fillStyle = shade; g.fill();
        if (k === lit) { g.fillStyle = H.rgba('#ffffff', 0.45 * (1 - on)); g.fill(); }
        g.globalAlpha = 1;
      }
      if (party > 0) {
        g.globalCompositeOperation = 'lighter';
        H.ring(g, 109, 22, H.rgba('#ffcc33', 0.3 * Math.sin(party * PI)));
        g.globalCompositeOperation = 'source-over';
        H.particles(14, party, 1, (p, i, rand) => {
          const [x, y] = P(rand(2) * TAU, 118 + party * 30 * (0.6 + rand(3)));
          bolt4(g, H, x, y, 3 + rand(4) * 3, i % 2 ? '#fff3b0' : '#7dff9a', Math.sin(party * PI), rand(5));
        }, 4);
      }
      // bayrak direği
      const bx = 70, by = -97, top = -141;
      g.beginPath(); g.moveTo(bx - 6, by + 4); g.lineTo(bx + 6, by + 4); g.lineTo(bx + 3, by - 4); g.lineTo(bx - 3, by - 4); g.closePath();
      g.fillStyle = '#05060a'; g.fill();
      g.fillStyle = '#05060a'; g.fillRect(bx - 2.6, top, 5.2, by - top);
      g.fillStyle = lin(g, bx - 2, 0, bx + 2, 0, [[0, '#6b7385'], [0.4, '#f2f4f8'], [1, '#3a4050']]); g.fillRect(bx - 1.6, top, 3.2, by - top);
      H.circle(g, bx, top - 1, 4.4); g.fillStyle = '#05060a'; g.fill();
      sphere(g, bx, top - 1, 3.5, '#fff6c8', '#f0b820', '#7a4a06');
      // dalgalanan dama bayrak
      const FW = 48, FH = 27, cols = 6, rws = 4;
      const fy = top + 2;
      const pos = (u, v) => {
        const x = u * FW, wv = Math.sin(x * 0.15 - t * 5.2), amp = 4.2 * u;
        return [bx + 1.6 + x - Math.abs(wv) * 1.2 * u, fy + v * FH + wv * amp + u * 3];
      };
      const slope = (u) => Math.cos(u * FW * 0.15 - t * 5.2);
      g.beginPath();
      for (let i = 0; i <= cols; i += 1) { const p = pos(i / cols, 0); if (i) g.lineTo(...p); else g.moveTo(...p); }
      for (let i = cols; i >= 0; i -= 1) g.lineTo(...pos(i / cols, 1));
      g.closePath(); g.lineWidth = 2.4; g.strokeStyle = '#05060a'; g.stroke();
      for (let i = 0; i < cols; i += 1) {
        for (let j = 0; j < rws; j += 1) {
          const u0 = i / cols, u1 = (i + 1) / cols, v0 = j / rws, v1 = (j + 1) / rws;
          poly(g, [pos(u0, v0), pos(u1, v0), pos(u1, v1), pos(u0, v1)], true);
          const lite = 0.5 + 0.5 * slope((u0 + u1) / 2);
          g.fillStyle = (i + j) % 2 ? mix('#15181f', '#4a5060', lite * 0.6) : mix('#b9bfcc', '#ffffff', lite);
          g.fill(); g.lineWidth = 0.4; g.strokeStyle = g.fillStyle; g.stroke();
        }
      }
    },
  });

  F.register('frame-boss-horns', {
    draw(g, t, H) {
      const heat = 0.6 + 0.25 * Math.sin(t * 3.1) + 0.15 * Math.sin(t * 7.3);
      H.glow(g, 0, -10, 150, '#ff4a00', 0.25);
      // için için yanan aura
      const tongue = (i, scale, cols, seed) => {
        const a = (i * TAU) / 30 + H.hash(i, seed) * 0.12;
        const [bx, by] = P(a, 104);
        const top = Math.max(0, -Math.sin(a));
        const h = (14 + 16 * H.hash(i, seed + 1)) * (0.75 + 0.25 * Math.sin(t * (4 + H.hash(i, 2) * 3) + i)) * (1 + 0.7 * top) * scale;
        let dx = Math.cos(a), dy = Math.sin(a) - 0.9;
        const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
        const sway = Math.sin(t * 3.7 + i * 1.3) * 4;
        const tx = bx + dx * h - dy * sway, ty = by + dy * h + dx * sway;
        const nx = -Math.sin(a) * 7 * scale, ny = Math.cos(a) * 7 * scale;
        g.beginPath(); g.moveTo(bx + nx, by + ny);
        g.quadraticCurveTo(bx + dx * h * 0.6 + nx * 0.8, by + dy * h * 0.6 + ny * 0.8, tx, ty);
        g.quadraticCurveTo(bx + dx * h * 0.6 - nx * 0.8, by + dy * h * 0.6 - ny * 0.8, bx - nx, by - ny);
        g.closePath();
        g.fillStyle = lin(g, bx, by, tx, ty, cols); g.fill();
      };
      for (let i = 0; i < 30; i += 1) tongue(i, 1.25, [[0, '#5a0800'], [0.5, '#c62a00'], [1, 'rgba(255,90,0,0)']], 1);
      for (let i = 0; i < 30; i += 1) tongue(i + 0.5, 0.8, [[0, '#ff5a00'], [0.55, '#ffb020'], [1, 'rgba(255,230,120,0)']], 4);
      // dikenli alt yaka
      for (let k = -2; k <= 2; k += 1) {
        g.save(); g.rotate(PI / 2 + k * 0.36);
        g.beginPath(); g.moveTo(104, -6); g.lineTo(126 - Math.abs(k) * 3, 0); g.lineTo(104, 6); g.closePath();
        g.fillStyle = '#0c0606'; g.fill();
        g.beginPath(); g.moveTo(105, -4.6); g.lineTo(123 - Math.abs(k) * 3, 0); g.lineTo(105, 1); g.closePath();
        g.fillStyle = '#6a5a58'; g.fill();
        g.restore();
      }
      // obsidyen halka ve lav çatlakları
      bevel(g, H, 101, 13, '#6a5550', '#241a1a', '#0a0606', '#000000');
      g.beginPath();
      for (let c = 0; c < 11; c += 1) {
        const a = (c * TAU) / 11 + 0.2;
        for (let k = 0; k <= 4; k += 1) {
          const [x, y] = P(a + (H.hash(c, k) - 0.5) * 0.07, 95.5 + k * 2.8);
          if (k) g.lineTo(x, y); else g.moveTo(x, y);
        }
      }
      g.lineWidth = 2.2; g.strokeStyle = H.rgba('#ff5a00', 0.5 * heat); g.stroke();
      g.lineWidth = 0.9; g.strokeStyle = mix('#ff8a20', '#ffe9a0', heat); g.stroke();
      // boynuzlar
      const horn = () => {
        const B = [[44, -88], [104, -96], [156, -122], [108, -148]];
        const bz = (u) => {
          const v = 1 - u;
          return [0, 1].map((d) => v * v * v * B[0][d] + 3 * v * v * u * B[1][d] + 3 * v * u * u * B[2][d] + u * u * u * B[3][d]);
        };
        const L = [], R = [], C = [];
        const n = 26;
        for (let i = 0; i <= n; i += 1) {
          const u = i / n, [x, y] = bz(u), [x2, y2] = bz(Math.min(1, u + 0.01)), [x1, y1] = bz(Math.max(0, u - 0.01));
          let tx = x2 - x1, ty = y2 - y1; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
          const w = 18 * (1 - u) ** 0.75 + 0.4;
          C.push([x, y, tx, ty, w]);
          L.push([x - ty * w, y + tx * w]); R.push([x + ty * w, y - tx * w]);
        }
        const outline = [...L, ...R.reverse()];
        R.reverse();
        poly(g, outline, true); g.lineWidth = 3.2; g.strokeStyle = '#0c0504'; g.stroke();
        g.fillStyle = lin(g, B[0][0], B[0][1], B[3][0], B[3][1], [[0, '#4a3628'], [0.25, '#d9c7a5'], [0.6, '#a08866'], [0.85, '#4a3426'], [1, '#160c08']]); g.fill();
        // gölge yanı (L: alt-dış taraf)
        poly(g, [...L, ...C.map(([x, y]) => [x, y]).reverse()], true);
        g.fillStyle = 'rgba(40,14,6,0.45)'; g.fill();
        // halka sırtları
        for (let i = 2; i < n - 5; i += 2) {
          const [x, y, tx, ty, w] = C[i];
          g.beginPath(); g.moveTo(x - ty * w * 0.95, y + tx * w * 0.95);
          g.quadraticCurveTo(x + tx * 4, y + ty * 4, x + ty * w * 0.95, y - tx * w * 0.95);
          g.lineWidth = 1.5; g.strokeStyle = 'rgba(30,14,8,0.55)'; g.stroke();
          g.beginPath(); g.moveTo(x - ty * w * 0.6 + tx * 1.6, y + tx * w * 0.6 + ty * 1.6);
          g.quadraticCurveTo(x + tx * 5.6, y + ty * 5.6, x + ty * w * 0.9 + tx * 1.6, y - tx * w * 0.9 + ty * 1.6);
          g.lineWidth = 0.9; g.strokeStyle = 'rgba(255,240,210,0.4)'; g.stroke();
        }
        // ateş kenar ışığı
        poly(g, L.slice(0, 20));
        g.lineWidth = 2; g.strokeStyle = H.rgba('#ff6a10', 0.55 + 0.35 * heat); g.stroke();
        poly(g, R.slice(2, 18));
        g.lineWidth = 1.2; g.strokeStyle = 'rgba(255,248,230,0.55)'; g.stroke();
      };
      const sway = 0.015 * Math.sin(t * 1.3);
      g.save(); g.rotate(sway); horn(); g.restore();
      g.save(); g.scale(-1, 1); g.rotate(sway); horn(); g.restore();
      // yükselen kıvılcımlar
      H.particles(18, t, 0.4, (p, i, rand) => {
        const x0 = (rand(2) - 0.5) * 230, y0 = 60 - rand(3) * 80;
        const x = x0 + Math.sin(p * 7 + i) * 8, y = y0 - p * 120;
        if (Math.hypot(x, y) < 96) return;
        const al = fade(p, 0.25);
        H.circle(g, x, y, 2.2 * (1 - p * 0.6)); g.fillStyle = H.rgba('#3a0a00', 0.4 * al); g.fill();
        H.circle(g, x, y, 1.4 * (1 - p * 0.6)); g.fillStyle = mix('#fff0a0', '#ff4a00', p, al); g.fill();
      }, 9);
    },
  });

  F.register('frame-champion-wings', {
    draw(g, t, H) {
      const beat = Math.sin(t * TAU * 0.5 + 0.3);
      // tanrı ışınları
      g.save(); g.rotate(t * 0.08);
      const rays = rad(g, 0, 0, 90, 150, [[0, 'rgba(255,200,70,0.16)'], [1, 'rgba(255,200,70,0)']]);
      for (let i = 0; i < 16; i += 1) {
        const a = (i * TAU) / 16;
        g.beginPath(); g.moveTo(...P(a - 0.03, 90)); g.lineTo(...P(a - 0.09, 150)); g.lineTo(...P(a + 0.09, 150)); g.lineTo(...P(a + 0.03, 90)); g.closePath();
        g.fillStyle = rays; g.fill();
      }
      g.restore();
      H.glow(g, 0, 0, 150, '#ffb820', 0.3);
      // kanatlar
      const wing = () => {
        g.save(); g.translate(86, 2); g.rotate(-0.14 * beat);
        const spread = 1 + 0.1 * beat;
        for (let k = 7; k >= 0; k -= 1) {
          const ang = (-1.42 + (k / 7) * 1.85) * spread, L = 76 - k * 5.2, w = 11.5 - k * 0.5;
          g.save(); g.rotate(ang);
          const pts = [[0, -w * 0.5], [L * 0.55, -w * 0.62], [L * 0.8, -w * 0.4], [L, 0], [L * 0.8, w * 0.42], [L * 0.62, w * 0.3], [L * 0.55, w * 0.5], [0, w * 0.45]];
          poly(g, pts, true); g.lineWidth = 2.8; g.strokeStyle = '#2e1a00'; g.stroke();
          g.fillStyle = lin(g, 0, -w * 0.6, 0, w * 0.6, [[0, '#fff3b8'], [0.4, '#f2c443'], [0.75, '#b67c12'], [1, '#6a4200']]); g.fill();
          // mekanik panel: koyu oluk, enerji hattı, perçinler
          g.beginPath(); g.moveTo(6, -w * 0.05); g.lineTo(L * 0.82, -w * 0.05);
          g.lineWidth = 2.6; g.strokeStyle = '#4a2c00'; g.stroke();
          g.lineWidth = 1.1; g.strokeStyle = mix('#5fb8ff', '#e8f6ff', 0.5 + 0.5 * Math.sin(t * 3 - k * 0.6)); g.stroke();
          g.beginPath(); g.moveTo(3, -w * 0.38); g.lineTo(L * 0.55, -w * 0.5); g.lineTo(L * 0.78, -w * 0.3);
          g.lineWidth = 0.9; g.strokeStyle = 'rgba(255,252,230,0.95)'; g.stroke();
          g.fillStyle = '#4a2c00'; g.fillRect(L * 0.34, -w * 0.45, 1.3, w * 0.85);
          H.circle(g, L * 0.16, w * 0.22, 1.2); g.fillStyle = '#fff6d0'; g.fill();
          g.restore();
        }
        // omuz zırhı
        g.beginPath(); g.moveTo(-6, -14); g.lineTo(20, -18); g.lineTo(28, -4); g.lineTo(18, 12); g.lineTo(-4, 12); g.closePath();
        g.lineWidth = 2.6; g.strokeStyle = '#2e1a00'; g.stroke();
        g.fillStyle = lin(g, 0, -18, 10, 12, [[0, '#fff6c8'], [0.45, '#e8b630'], [1, '#7a4c04']]); g.fill();
        H.circle(g, 9, -2, 5.2); g.fillStyle = '#2e1a00'; g.fill();
        sphere(g, 9, -2, 4.2, '#d8f0ff', '#2f7dff', '#0a1f66');
        g.restore();
      };
      wing();
      g.save(); g.scale(-1, 1); wing(); g.restore();
      // altın halka
      bevel(g, H, 100, 10, '#fff4c2', '#e0a82e', '#7a4a06', '#2e1a00');
      for (let i = 0; i < 24; i += 1) {
        const [x, y] = P((i * TAU) / 24, 100);
        H.circle(g, x, y, 1.1); g.fillStyle = 'rgba(80,46,0,0.6)'; g.fill();
      }
      const [rx, ry] = [0, 104];
      g.save(); g.translate(rx, ry); g.rotate(PI / 4);
      g.fillStyle = '#2e1a00'; g.fillRect(-7, -7, 14, 14);
      g.fillStyle = lin(g, -6, -6, 6, 6, [[0, '#ffb0b8'], [0.4, '#e0182e'], [1, '#5a0010']]); g.fillRect(-5.6, -5.6, 11.2, 11.2);
      g.restore();
      // zafer yıldızı
      const sy = -126 + 2 * Math.sin(t * 1.6), so = 19 + 1 * Math.sin(t * 3.2);
      g.globalCompositeOperation = 'lighter';
      H.glow(g, 0, sy, 46, '#ffcf40', 0.55);
      g.globalCompositeOperation = 'source-over';
      g.save(); g.translate(0, sy); g.rotate(t * 0.4);
      bolt4(g, H, 0, 0, 40, '#ffe58a', 0.55, 0);
      bolt4(g, H, 0, 0, 26, '#fff8d8', 0.6, PI / 4);
      g.restore();
      const V = [];
      for (let i = 0; i < 10; i += 1) V.push(P(-PI / 2 + (i * PI) / 5, i % 2 ? so * 0.45 : so));
      poly(g, V.map(([x, y]) => [x, y + sy]), true); g.lineWidth = 3; g.strokeStyle = '#3a2300'; g.stroke();
      for (let i = 0; i < 10; i += 1) {
        const a = V[i], b = V[(i + 1) % 10];
        poly(g, [[0, sy], [a[0], a[1] + sy], [b[0], b[1] + sy]], true);
        g.fillStyle = i % 2 ? '#d99a14' : '#ffeaa0'; g.fill();
      }
      H.circle(g, 0, sy, 3); g.fillStyle = '#fffbe8'; g.fill();
      // altın yaldız yağmuru
      H.particles(16, t, 0.3, (p, i, rand) => {
        const x = (rand(2) - 0.5) * 280 + Math.sin(p * 5 + i) * 6, y = -140 + p * 270;
        if (Math.hypot(x, y) < 96) return;
        const tw = 0.6 + 0.4 * Math.sin(t * 4 + i * 2);
        bolt4(g, H, x, y, (2.5 + rand(3) * 3) * tw, i % 3 ? '#ffe27a' : '#ffffff', fade(p, 0.2), p * 3);
      }, 6);
    },
  });
})(typeof module === 'object' && module.exports ? require('./frame-engine.js') : globalThis.PyQuestFrames);
