// Mevsimlik, Doğa ve Teknoloji çerçeveleri. Sözleşme: frame-engine.js başındaki açıklama.
(function paintFrames(F) {
  const H = F.H;
  const { PI, sin, cos, abs, min, max, pow, floor, hypot, atan2 } = Math;
  const TAU = PI * 2;
  const { rgba, clamp, lerp } = H;
  const fract = (x) => x - floor(x);
  const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
  const fade = (p, e = 0.15) => clamp(min(p / e, (1 - p) / e));
  const P = (a, r) => [cos(a) * r, sin(a) * r];

  // ---------- ortak çizim yardımcıları ----------
  const grad = (k, stops) => { stops.forEach(([o, c]) => k.addColorStop(o, c)); return k; };
  const lin = (g, x0, y0, x1, y1, stops) => grad(g.createLinearGradient(x0, y0, x1, y1), stops);
  const rad = (g, x0, y0, r0, x1, y1, r1, stops) => grad(g.createRadialGradient(x0, y0, r0, x1, y1, r1), stops);
  // Merkezden radyal geçiş; duraklar mutlak yarıçapla verilir.
  const radR = (g, r0, r1, stops) => rad(g, 0, 0, r0, 0, 0, r1, stops.map(([r, c]) => [clamp((r - r0) / (r1 - r0)), c]));
  const at = (r, a) => (typeof r === 'function' ? r(a) : r);
  const polar = (g, rf, n = 96, from = 0, to = TAU, move = true) => {
    for (let i = 0; i <= n; i += 1) {
      const a = from + ((to - from) * i) / n; const r = at(rf, a);
      if (i || !move) g.lineTo(cos(a) * r, sin(a) * r); else g.moveTo(cos(a) * r, sin(a) * r);
    }
  };
  // İç ve dış yarıçap arasındaki kapalı halka; ikisi de açıya bağlı fonksiyon olabilir.
  const band = (g, rIn, rOut, n = 96) => {
    g.beginPath(); polar(g, rOut, n); g.closePath();
    polar(g, rIn, n, TAU, 0); g.closePath();
  };
  const halo = (g, r0, r1, color, a) => {
    g.fillStyle = radR(g, r0, r1, [[r0, rgba(color, 0)], [r0 + (r1 - r0) * 0.22, rgba(color, a)], [r1, rgba(color, 0)]]);
    H.circle(g, 0, 0, r1); g.fill();
  };
  const leaf = (g, x, y, ang, L, W, light, dark, edge) => {
    g.save(); g.translate(x, y); g.rotate(ang);
    g.beginPath(); g.moveTo(0, 0);
    g.bezierCurveTo(L * 0.25, -W * 1.15, L * 0.7, -W * 0.95, L, 0);
    g.bezierCurveTo(L * 0.7, W * 0.95, L * 0.25, W * 1.15, 0, 0);
    g.fillStyle = lin(g, 0, -W, 0, W, [[0, light], [1, dark]]); g.fill();
    g.lineWidth = 0.9; g.strokeStyle = edge; g.stroke();
    g.beginPath(); g.moveTo(1, 0); g.quadraticCurveTo(L * 0.5, -W * 0.1, L * 0.9, 0);
    [0.28, 0.48, 0.68].forEach((v) => {
      g.moveTo(L * v, 0); g.lineTo(L * (v + 0.15), -W * 0.55);
      g.moveTo(L * v, 0); g.lineTo(L * (v + 0.15), W * 0.55);
    });
    g.strokeStyle = 'rgba(225,255,205,0.5)'; g.lineWidth = 0.6; g.stroke();
    g.restore();
  };
  const metal = (g, R, c) => lin(g, -R, -R, R, R, [[0, c[0]], [0.3, c[1]], [0.55, c[2]], [0.72, c[3]], [1, c[4]]]);

  // =============== MEVSİMLİK ===============

  // ---- Sakura: çiçekli dal, açan çiçekler, süzülen yapraklar ----
  const blossom = (g, x, y, R, rot) => {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.fillStyle = rad(g, 0, 0, 0, 0, 0, R, [[0, '#d8467f'], [0.32, '#f59abf'], [0.75, '#ffdbe9'], [1, '#fff6fa']]);
    g.strokeStyle = 'rgba(176,56,106,0.7)'; g.lineWidth = 0.8;
    for (let k = 0; k < 5; k += 1) {
      g.save(); g.rotate((k * TAU) / 5);
      g.beginPath(); g.moveTo(0, 0);
      g.bezierCurveTo(-R * 0.62, -R * 0.25, -R * 0.62, -R * 0.95, -R * 0.2, -R);
      g.lineTo(0, -R * 0.84);
      g.lineTo(R * 0.2, -R);
      g.bezierCurveTo(R * 0.62, -R * 0.95, R * 0.62, -R * 0.25, 0, 0);
      g.fill(); g.stroke();
      g.restore();
    }
    H.circle(g, 0, 0, R * 0.22); g.fillStyle = '#b8235f'; g.fill();
    g.beginPath();
    for (let k = 0; k < 8; k += 1) { const [sx, sy] = P(k * 0.785 + 0.3, R * 0.5); g.moveTo(0, 0); g.lineTo(sx, sy); }
    g.strokeStyle = '#f7c6da'; g.lineWidth = 0.7; g.stroke();
    g.fillStyle = '#ffcf3d';
    for (let k = 0; k < 8; k += 1) { const [sx, sy] = P(k * 0.785 + 0.3, R * 0.5); H.circle(g, sx, sy, R * 0.07 + 0.3); g.fill(); }
    g.restore();
  };
  const bud = (g, x, y, ang, s) => {
    g.save(); g.translate(x, y); g.rotate(ang);
    g.beginPath(); g.ellipse(s * 0.9, 0, s, s * 0.62, 0, 0, TAU);
    g.fillStyle = lin(g, 0, -s, 0, s, [[0, '#ffc2da'], [1, '#e0548c']]); g.fill();
    g.strokeStyle = 'rgba(160,40,90,0.7)'; g.lineWidth = 0.7; g.stroke();
    g.beginPath(); g.moveTo(0, 0); g.lineTo(s * 0.7, -s * 0.5); g.lineTo(s * 0.45, 0); g.lineTo(s * 0.7, s * 0.5); g.closePath();
    g.fillStyle = '#5f8a3a'; g.fill();
    g.restore();
  };
  F.register('frame-sakura-bloom', {
    draw(g, t) {
      halo(g, 86, 150, '#ff8fbf', 0.22);
      H.ring(g, 95.5, 2.6, lin(g, -100, -100, 100, 100, [[0, '#f7b6cf'], [0.5, '#ffe4ee'], [1, '#d97aa2']]));
      H.ring(g, 98.4, 1, 'rgba(178,72,118,0.65)');
      H.ring(g, 93.6, 1, 'rgba(178,72,118,0.45)');

      const sway = 0.04 * sin(t * 0.7);
      const spine = (s) => P(lerp(0.2 * PI, 1.42 * PI, s) + sway * s * s, 146 - 36 * smooth(0, 0.22, s) + 3.5 * sin(s * 19) - 3 * smooth(0.8, 1, s));
      const N = 48; const inner = []; const outer = [];
      for (let i = 0; i <= N; i += 1) {
        const s = i / N; const [x, y] = spine(s); const [x2, y2] = spine(s + 0.01); const [x1, y1] = spine(s - 0.01);
        const d = hypot(x2 - x1, y2 - y1) || 1; const nx = -(y2 - y1) / d; const ny = (x2 - x1) / d;
        const w = 1.6 + 7.6 * pow(1 - s, 1.1) + 1.1 * sin(s * 31) * (1 - s);
        inner.push([x + nx * w, y + ny * w]); outer.push([x - nx * w, y - ny * w]);
      }
      // dallar (ana dal + sürgünler)
      const twigs = [[0.3, 24, 0.5], [0.47, 19, -0.45], [0.64, 25, 0.42], [0.82, 18, -0.5]].map(([s, len, tilt], i) => {
        const [bx, by] = spine(s); const ba = atan2(by, bx) + tilt + 0.06 * sin(t * 1.1 + i * 2);
        const [cx, cy] = P(ba - tilt * 0.6, len * 0.55); const [ex, ey] = P(ba, len);
        return { bx, by, cx: bx + cx, cy: by + cy, ex: bx + ex, ey: by + ey, ang: ba };
      });
      g.lineCap = 'round';
      twigs.forEach((w) => {
        g.beginPath(); g.moveTo(w.bx, w.by); g.quadraticCurveTo(w.cx, w.cy, w.ex, w.ey);
        g.strokeStyle = '#2a150f'; g.lineWidth = 3.6; g.stroke();
        g.strokeStyle = '#5a3628'; g.lineWidth = 2.2; g.stroke();
      });
      g.beginPath();
      inner.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      for (let i = outer.length - 1; i >= 0; i -= 1) g.lineTo(outer[i][0], outer[i][1]);
      g.closePath();
      g.fillStyle = lin(g, -130, -130, 130, 130, [[0, '#7c4c3a'], [0.5, '#4d2c22'], [1, '#2b1610']]);
      g.fill(); g.strokeStyle = '#1e0e09'; g.lineWidth = 1; g.stroke();
      g.beginPath();
      outer.forEach(([x, y], i) => { const [ix, iy] = inner[i]; const hx = lerp(x, ix, 0.3); const hy = lerp(y, iy, 0.3); if (i) g.lineTo(hx, hy); else g.moveTo(hx, hy); });
      g.strokeStyle = 'rgba(222,170,140,0.55)'; g.lineWidth = 1; g.stroke();
      // yapraklar ve tomurcuklar
      [[0.36, 0.9, 13], [0.58, -0.8, 12], [0.74, 0.7, 11], [0.16, -0.7, 12]].forEach(([s, tilt, L], i) => {
        const [x, y] = spine(s); leaf(g, x, y, atan2(y, x) + tilt + 0.1 * sin(t * 1.2 + i), L, L * 0.38, '#9ad66a', '#3f7d2b', '#2f5a20');
      });
      [[0.22, 0.7, 4.5], [0.9, -0.6, 4], [0.52, 0.9, 4]].forEach(([s, tilt, sz], i) => {
        const [x, y] = spine(s); bud(g, x, y, atan2(y, x) + tilt + 0.08 * sin(t * 1.3 + i), sz);
      });
      // çiçekler
      const flowers = [];
      twigs.forEach((w, i) => {
        const [dx, dy] = P(w.ang + 1.4, 11);
        flowers.push([w.cx + dx * 0.4, w.cy + dy * 0.4, 11.5], [w.ex, w.ey, 17 - (i % 2) * 2]);
      });
      [[0.06, 9, 15], [0.18, 10, 12], [0.4, 7, 14], [0.56, 6, 15], [0.72, 7, 13], [0.95, 3, 11]].forEach(([s, off, R]) => {
        const [x, y] = spine(s); const a = atan2(y, x); flowers.push([x + cos(a) * off, y + sin(a) * off, R]);
      });
      flowers.forEach(([x, y, R], i) => blossom(g, x, y, R * (0.96 + 0.04 * sin(t * 1.4 + i)), i * 1.31 + 0.09 * sin(t * 1.1 + i * 0.7)));
      // süzülen yapraklar
      H.particles(11, t, 0.085, (p, i, r) => {
        const x = -165 + r(2) * 270 + p * 70 + 14 * sin(p * TAU * 1.5 + r(3) * 6);
        const y = -158 + p * 316;
        const d = hypot(x, y); if (d < 94) return;
        g.save(); g.globalAlpha = fade(p, 0.12) * smooth(94, 104, d);
        g.translate(x, y); g.rotate(p * TAU * (r(4) > 0.5 ? 1.2 : -1.2) + r(5) * 6);
        g.scale(0.25 + 0.75 * abs(cos(p * TAU * 2.2 + r(6) * 6)), 1);
        const s = 4 + r(7) * 2.5;
        g.beginPath(); g.moveTo(0, s); g.bezierCurveTo(-s, s * 0.4, -s * 0.8, -s, -s * 0.2, -s); g.lineTo(0, -s * 0.75); g.lineTo(s * 0.2, -s);
        g.bezierCurveTo(s * 0.8, -s, s, s * 0.4, 0, s);
        g.fillStyle = '#f8a6c8'; g.fill(); g.strokeStyle = 'rgba(176,56,106,0.6)'; g.lineWidth = 0.7; g.stroke();
        g.restore();
      }, 3);
    },
  });

  // ---- Balkabağı Gecesi: oyulmuş balkabakları, yarasalar, mor sis ----
  const pumpkin = (g, x, y, w, h, flick, tilt) => {
    g.save(); g.translate(x, y); g.rotate(tilt);
    H.glow(g, 0, 0, w * 1.9, '#ff8a1a', 0.3 * flick);
    // sap
    g.beginPath(); g.moveTo(-w * 0.1, -h * 0.8); g.quadraticCurveTo(-w * 0.12, -h * 1.15, w * 0.08, -h * 1.38);
    g.lineTo(w * 0.22, -h * 1.28); g.quadraticCurveTo(w * 0.08, -h * 1.08, w * 0.12, -h * 0.8); g.closePath();
    g.fillStyle = lin(g, -w * 0.1, 0, w * 0.2, 0, [[0, '#7d8a34'], [1, '#3a4512']]); g.fill();
    g.strokeStyle = '#26300a'; g.lineWidth = 1; g.stroke();
    // dilimler: dıştan içe
    [[-0.58, 0.48], [0.58, 0.48], [-0.3, 0.62], [0.3, 0.62], [0, 0.55]].forEach(([dx, rx]) => {
      g.beginPath(); g.ellipse(dx * w, 0, rx * w, h, 0, 0, TAU);
      g.fillStyle = rad(g, dx * w - rx * w * 0.35, -h * 0.4, 0, dx * w, 0, h * 1.25, [[0, '#ffc867'], [0.45, '#f27d1c'], [0.85, '#b14a0b'], [1, '#6e2604']]);
      g.fill(); g.strokeStyle = '#4f1a03'; g.lineWidth = 1.1; g.stroke();
    });
    // yüz
    const face = () => {
      g.beginPath();
      g.moveTo(-w * 0.52, -h * 0.02); g.lineTo(-w * 0.14, -h * 0.02); g.lineTo(-w * 0.33, -h * 0.46); g.closePath();
      g.moveTo(w * 0.52, -h * 0.02); g.lineTo(w * 0.14, -h * 0.02); g.lineTo(w * 0.33, -h * 0.46); g.closePath();
      g.moveTo(-w * 0.08, h * 0.16); g.lineTo(w * 0.08, h * 0.16); g.lineTo(0, -h * 0.04); g.closePath();
      [[-0.62, 0.22], [-0.32, 0.36], [-0.24, 0.5], [-0.14, 0.39], [0.14, 0.39], [0.24, 0.5], [0.32, 0.36], [0.62, 0.22],
        [0.44, 0.58], [0.16, 0.72], [0.07, 0.58], [-0.03, 0.74], [-0.44, 0.58]].forEach(([px, py], i) => (i ? g.lineTo(px * w, py * h) : g.moveTo(px * w, py * h)));
      g.closePath();
    };
    face(); g.fillStyle = '#2e0e03'; g.fill();
    g.save(); g.translate(w * 0.03, h * 0.05); face();
    g.globalAlpha = 0.55 + 0.45 * flick;
    g.fillStyle = rad(g, 0, h * 0.15, 0, 0, h * 0.15, w * 0.8, [[0, '#fff7b8'], [0.45, '#ffc21f'], [1, '#e2620a']]); g.fill();
    g.restore();
    g.restore();
  };
  const bat = (g, x, y, s, f, rot) => {
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
    g.beginPath(); g.moveTo(0, -4);
    g.lineTo(1.5, -5.8); g.lineTo(1.9, -3);
    g.quadraticCurveTo(6, -5 - 6 * f, 13, -1 - 7 * f);
    g.quadraticCurveTo(11, -1 - 4 * f, 9.5, 1.5 - 4 * f);
    g.quadraticCurveTo(7.5, -0.5 - 2.5 * f, 5.5, 2 - 2 * f);
    g.quadraticCurveTo(3.5, 0.5 - f, 1.8, 3.5);
    g.quadraticCurveTo(0, 6, -1.8, 3.5);
    g.quadraticCurveTo(-3.5, 0.5 - f, -5.5, 2 - 2 * f);
    g.quadraticCurveTo(-7.5, -0.5 - 2.5 * f, -9.5, 1.5 - 4 * f);
    g.quadraticCurveTo(-11, -1 - 4 * f, -13, -1 - 7 * f);
    g.quadraticCurveTo(-6, -5 - 6 * f, -1.9, -3);
    g.lineTo(-1.5, -5.8); g.closePath();
    g.fillStyle = '#1c0f2b'; g.fill();
    g.strokeStyle = 'rgba(196,156,255,0.85)'; g.lineWidth = 0.7; g.stroke();
    g.fillStyle = '#ffd23a'; H.circle(g, -0.8, -1.6, 0.55); g.fill(); H.circle(g, 0.8, -1.6, 0.55); g.fill();
    g.restore();
  };
  F.register('frame-pumpkin-night', {
    draw(g, t) {
      halo(g, 88, 150, '#7b3fd1', 0.42);
      // gece halkası
      H.ring(g, 97, 8, lin(g, 0, -100, 0, 100, [[0, '#2a1645'], [1, '#4d2577']]));
      H.ring(g, 101.3, 1.2, '#a274e8'); H.ring(g, 93, 1, 'rgba(162,116,232,0.6)');
      // yıldızlar
      for (let i = 0; i < 14; i += 1) {
        const [x, y] = P(PI + PI * H.hash(i, 1), 106 + 38 * H.hash(i, 2));
        g.globalAlpha = 0.3 + 0.7 * H.wave(t, 0.2 + 0.3 * H.hash(i, 3), i);
        H.star(g, x, y, 2.6, 0.7, 4, 0); g.fillStyle = '#f3e6ff'; g.fill();
      }
      g.globalAlpha = 1;
      // hilal
      const [mx, my] = P(1.2 * PI, 126);
      H.glow(g, mx, my, 34, '#fff1b8', 0.35);
      g.save(); g.beginPath(); g.rect(-150, -150, 300, 300); g.arc(mx + 6, my - 4, 12, 0, TAU, true); g.clip();
      H.circle(g, mx, my, 14); g.fillStyle = rad(g, mx - 4, my - 4, 0, mx, my, 14, [[0, '#fffbe2'], [1, '#f2d27a']]); g.fill();
      g.strokeStyle = '#b48a2a'; g.lineWidth = 1; g.stroke();
      g.restore();
      // arka sis
      const fog = (k, a) => {
        for (let i = 0; i < 8; i += 1) {
          const ang = 0.5 * PI + (i - 3.5) * 0.34 + 0.14 * sin(t * 0.33 + i * 1.9 + k * 3);
          const [x, y] = P(ang, 118 + 10 * sin(i * 2.3 + k) + 4 * sin(t * 0.5 + i));
          H.glow(g, x, y, 26 + 6 * H.hash(i, k + 5), '#9a62e6', a);
        }
      };
      fog(0, 0.5);
      // sarmaşık
      g.beginPath(); polar(g, (a) => 112 + 5 * sin(a * 9), 40, 0.12 * PI, 0.88 * PI);
      g.strokeStyle = '#2f4a16'; g.lineWidth = 2.2; g.stroke();
      [[0.16, 1], [0.84, -1], [0.38, 1], [0.62, -1]].forEach(([u, m], i) => {
        const [x, y] = P(u * PI, 114); leaf(g, x, y, u * PI + m * 1.2 + 0.1 * sin(t + i), 13, 5, '#7cb342', '#2e5a14', '#1f3a0c');
      });
      const fl = (i) => 0.75 + 0.25 * (0.5 * sin(t * 6.1 + i * 2) + 0.5 * sin(t * 9.7 + i));
      pumpkin(g, ...P(0.73 * PI, 117), 21, 16, fl(1), 0.4);
      pumpkin(g, ...P(0.27 * PI, 118), 19, 14.5, fl(2), -0.4);
      pumpkin(g, 0, 122 + 0.8 * sin(t * 1.3), 30, 22, fl(0), 0.03 * sin(t * 0.9));
      fog(1, 0.28);
      // yarasalar
      for (let i = 0; i < 4; i += 1) {
        const a = -0.5 * PI + (i - 1.5) * 0.62 + 0.28 * sin(t * 0.55 + i * 1.7);
        const r = 126 + 12 * sin(t * 0.8 + i * 2.1);
        const [x, y] = P(a, r);
        bat(g, x, y + 3 * sin(t * 2.2 + i), 1.6 + 0.4 * H.hash(i, 9), sin(t * 8.5 + i * 1.3), 0.25 * cos(t * 0.55 + i * 1.7));
      }
    },
  });

  // ---- Kar Küresi: cam küre, kaide, kar yığınları, çam dalları ----
  const flake = (g, x, y, s, rot) => {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.beginPath();
    for (let k = 0; k < 6; k += 1) {
      const [ax, ay] = P((k * PI) / 3, s); const [bx, by] = P((k * PI) / 3, s * 0.55);
      g.moveTo(0, 0); g.lineTo(ax, ay);
      const [c1x, c1y] = P((k * PI) / 3 + 0.6, s * 0.35); const [c2x, c2y] = P((k * PI) / 3 - 0.6, s * 0.35);
      g.moveTo(bx + c1x, by + c1y); g.lineTo(bx, by); g.lineTo(bx + c2x, by + c2y);
    }
    g.strokeStyle = 'rgba(70,110,160,0.75)'; g.lineWidth = 2.4; g.stroke();
    g.strokeStyle = '#ffffff'; g.lineWidth = 1.1; g.stroke();
    g.restore();
  };
  const sprig = (g, x, y, ang, len, sway) => {
    g.save(); g.translate(x, y); g.rotate(ang + sway);
    const up = cos(ang) < 0 ? 1 : -1; // dünyada yukarı bakan yan
    g.beginPath(); g.moveTo(0, 0); g.lineTo(len, 0);
    g.strokeStyle = '#4a2e1c'; g.lineWidth = 2.2; g.stroke();
    const needles = (col, wd, sh) => {
      g.beginPath();
      for (let d = 3; d < len; d += 2.3) {
        const n = 10 * (1 - (d / len) * 0.55);
        g.moveTo(d, 0); g.lineTo(d + n * 0.55, -n + sh); g.moveTo(d, 0); g.lineTo(d + n * 0.55, n + sh);
      }
      g.moveTo(len - 1, 0); g.lineTo(len + 6, 0);
      g.strokeStyle = col; g.lineWidth = wd; g.stroke();
    };
    needles('#123d27', 2, 0); needles('#3f9460', 0.9, -0.6);
    g.fillStyle = '#ffffff'; g.strokeStyle = 'rgba(90,125,170,0.8)'; g.lineWidth = 0.8;
    for (let d = 6; d < len; d += 7) {
      g.beginPath(); g.ellipse(d + 2, up * 4.5, 4.2 - d / len * 1.5, 2.2, 0, 0, TAU); g.fill(); g.stroke();
    }
    g.restore();
  };
  F.register('frame-snowfall', {
    draw(g, t) {
      halo(g, 88, 150, '#7fc4ff', 0.3);
      const gy = 96; // kaidenin üst kenarı
      // cam küre gövdesi
      band(g, 92, 114);
      g.fillStyle = radR(g, 92, 114, [[92, 'rgba(170,215,255,0.06)'], [106, 'rgba(170,215,255,0.24)'], [114, 'rgba(225,242,255,0.55)']]); g.fill();
      // küre içindeki kar ve minik çamlar
      g.save(); band(g, 92, 113); g.clip();
      g.beginPath(); g.moveTo(-120, 150);
      for (let x = -120; x <= 120; x += 8) g.lineTo(x, 68 + 5 * sin(x * 0.08 + 1) - 0.0006 * x * x * 4);
      g.lineTo(120, 150); g.closePath();
      g.fillStyle = lin(g, 0, 50, 0, 100, [[0, '#ffffff'], [1, '#c9dcef']]); g.fill();
      g.strokeStyle = 'rgba(100,135,180,0.8)'; g.lineWidth = 1; g.stroke();
      [[-80, 60, 16], [-66, 66, 11], [78, 58, 17]].forEach(([x, y, h]) => {
        g.beginPath();
        for (let k = 0; k < 3; k += 1) { const yy = y - k * h * 0.28; const ww = h * (0.42 - k * 0.1); g.moveTo(x - ww, yy); g.lineTo(x, yy - h * 0.5); g.lineTo(x + ww, yy); }
        g.fillStyle = '#1f6040'; g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 0.8; g.stroke();
      });
      H.particles(26, t, 0.07, (p, i, r) => {
        const a = r(2) * TAU + p * TAU * (r(3) > 0.5 ? 1 : -1);
        const [x, y] = P(a, 95 + r(4) * 16 + 2 * sin(p * TAU * 3 + i));
        g.globalAlpha = 0.9 * fade(fract(p * 2 + r(5)), 0.2);
        H.circle(g, x, y, 1 + r(6) * 1.1); g.fillStyle = '#ffffff'; g.fill();
        g.strokeStyle = 'rgba(90,125,170,0.6)'; g.lineWidth = 0.5; g.stroke();
      }, 4);
      g.globalAlpha = 1;
      g.restore();
      // cam kenarı ve parlamalar
      H.ring(g, 114, 2.4, '#5f86b3'); H.ring(g, 112, 1, 'rgba(255,255,255,0.7)'); H.ring(g, 93, 1, 'rgba(120,160,205,0.6)');
      g.lineCap = 'round';
      H.ring(g, 106, 5, 'rgba(255,255,255,0.8)', 1.1 * PI, 1.36 * PI);
      H.ring(g, 106, 4, 'rgba(255,255,255,0.7)', 1.43 * PI, 1.5 * PI);
      H.ring(g, 108, 2, 'rgba(255,255,255,0.5)', -0.05 * PI, 0.12 * PI);
      // kaide
      g.beginPath(); g.moveTo(-66, gy + 8); g.lineTo(66, gy + 8); g.lineTo(84, 136); g.lineTo(-84, 136); g.closePath();
      g.fillStyle = lin(g, -84, 0, 84, 0, [[0, '#3a0d14'], [0.3, '#8f2433'], [0.5, '#b8394a'], [0.7, '#7d1d2b'], [1, '#2e0a10']]); g.fill();
      g.strokeStyle = '#2a070c'; g.lineWidth = 1.2; g.stroke();
      const gold = lin(g, -90, 0, 90, 0, [[0, '#6b4710'], [0.35, '#f4d27a'], [0.5, '#fff3c4'], [0.65, '#d9a53a'], [1, '#5c3c0c']]);
      g.beginPath(); g.moveTo(-70, gy); g.quadraticCurveTo(0, gy + 10, 70, gy); g.lineTo(70, gy + 9); g.quadraticCurveTo(0, gy + 18, -70, gy + 9); g.closePath();
      g.fillStyle = gold; g.fill(); g.strokeStyle = '#4a300a'; g.lineWidth = 1; g.stroke();
      g.beginPath(); g.rect(-90, 134, 180, 8); g.fillStyle = gold; g.fill(); g.stroke();
      // kaide süsü: altın kar tanesi
      g.save(); g.translate(0, 122); g.rotate(t * 0.2);
      g.beginPath(); for (let k = 0; k < 6; k += 1) { const [x, y] = P((k * PI) / 3, 7); g.moveTo(0, 0); g.lineTo(x, y); }
      g.strokeStyle = '#ffe08a'; g.lineWidth = 1.6; g.stroke(); g.restore();
      // çam dalları ve kar yığınları
      sprig(g, -76, 132, PI + 0.62, 58, 0.04 * sin(t * 1.1));
      sprig(g, -70, 138, PI + 0.2, 50, 0.04 * sin(t * 1.3 + 1));
      sprig(g, 76, 132, -0.62, 58, 0.04 * sin(t * 1.2 + 2));
      sprig(g, 70, 138, -0.2, 50, 0.04 * sin(t * 1.0 + 3));
      g.fillStyle = 'rgba(200,30,40,1)';
      [[-84, 128], [-80, 133], [84, 128], [79, 133], [-88, 132]].forEach(([x, y]) => {
        H.circle(g, x, y, 2.6); g.fillStyle = '#d42a3a'; g.fill(); g.strokeStyle = '#5a0a12'; g.lineWidth = 0.7; g.stroke();
        H.circle(g, x - 0.8, y - 0.8, 0.8); g.fillStyle = '#ffd0d0'; g.fill();
      });
      [[-1, 0], [1, 0]].forEach(([m]) => {
        g.beginPath(); g.moveTo(m * 60, 144);
        g.quadraticCurveTo(m * 66, 128, m * 80, 133); g.quadraticCurveTo(m * 90, 122, m * 100, 134);
        g.quadraticCurveTo(m * 110, 134, m * 108, 144); g.closePath();
        g.fillStyle = lin(g, 0, 122, 0, 146, [[0, '#ffffff'], [1, '#c3d6ea']]); g.fill();
        g.strokeStyle = 'rgba(90,125,170,0.85)'; g.lineWidth = 1; g.stroke();
      });
      // yağan taneler
      H.particles(13, t, 0.06, (p, i, r) => {
        const x = -140 + r(2) * 280 + 10 * sin(p * TAU * 2 + r(3) * 6); const y = -156 + p * 300;
        const d = hypot(x, y); if (d < 114 || y > 120) return;
        g.globalAlpha = fade(p, 0.1) * smooth(114, 126, d);
        flake(g, x, y, 3.2 + r(4) * 3, p * TAU * (r(5) - 0.5) * 2);
      }, 5);
      g.globalAlpha = 1;
    },
  });

  // ---- Yeni Yıl: patlayan havai fişekler, altın ampullü halka ----
  const BURSTS = [
    [-0.74, 116, 36, 2.6, 0.42, '#ffb000', '#ff3d7f'],
    [-0.26, 116, 38, 3.0, 0.56, '#18b4ff', '#ffffff'],
    [0.25, 118, 32, 2.8, 0.12, '#ff4a26', '#ffd23f'],
    [0.76, 118, 34, 3.2, 0.74, '#9b4dff', '#20e0a0'],
    [-0.5, 122, 25, 2.7, 0.3, '#16d46e', '#ffe066'],
    [1.0, 122, 25, 3.4, 0.9, '#ff3d7f', '#ffffff'],
  ];
  F.register('frame-new-year', {
    draw(g, t) {
      halo(g, 88, 150, '#ffb02e', 0.25);
      // kurdeleler
      [[0.36, 1, '#ff3d7f', '#9c1446'], [0.64, -1, '#21b8ff', '#0b5c8a']].forEach(([a, m, c1, c2], j) => {
        const [sx, sy] = P(a * PI, 99); const L = []; const R = [];
        for (let i = 0; i <= 22; i += 1) {
          const s = i / 22; const x = sx + m * s * 20 + 6 * sin(s * 9 - t * 2.1 + j); const y = sy + s * 44;
          const w = (0.6 + 3 * abs(cos(s * 7 - t * 1.6 + j))) * (1 - s * 0.4);
          L.push([x - w, y]); R.push([x + w, y]);
        }
        g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        for (let i = R.length - 1; i >= 0; i -= 1) g.lineTo(R[i][0], R[i][1]);
        g.closePath(); g.fillStyle = lin(g, sx - 20, 0, sx + 20, 0, [[0, c2], [0.5, c1], [1, c2]]); g.fill();
        g.strokeStyle = rgba(c2, 0.9); g.lineWidth = 0.7; g.stroke();
      });
      // altın halka ve ampuller
      H.ring(g, 98, 9, metal(g, 100, ['#6b4710', '#ffe08a', '#b8860b', '#fff1b8', '#7a5410']));
      H.ring(g, 102.8, 1.2, '#4a300a'); H.ring(g, 93.3, 1.2, '#4a300a');
      for (let i = 0; i < 28; i += 1) {
        const a = (i / 28) * TAU; const [x, y] = P(a, 98);
        const b = pow(0.5 + 0.5 * cos(a * 4 - t * 1.6), 3);
        H.circle(g, x, y, 2.6); g.fillStyle = '#3d2706'; g.fill();
        H.circle(g, x, y, 1.9); g.fillStyle = '#c99a2e'; g.fill();
        g.globalAlpha = b; g.fillStyle = '#fffbe6'; g.fill(); g.globalAlpha = 1;
        if (b > 0.05) H.glow(g, x, y, 7, '#ffd76a', 0.55 * b);
      }
      // havai fişekler
      g.lineCap = 'round';
      BURSTS.forEach(([a, r, R, per, q0, c1, c2], n) => {
        const q = fract(t / per + q0 - 1.7 / per);
        const [cx, cy] = P(a * PI, r); const [lx, ly] = P(a * PI, 100);
        if (q < 0.2) {
          const k = q / 0.2; const e = 1 - pow(1 - k, 2); const e0 = 1 - pow(1 - max(0, k - 0.3), 2);
          const x = lerp(lx, cx, e); const y = lerp(ly, cy, e);
          g.beginPath(); g.moveTo(lerp(lx, cx, e0), lerp(ly, cy, e0)); g.lineTo(x, y);
          g.strokeStyle = rgba('#ffe7b0', 0.85 * fade(k, 0.2)); g.lineWidth = 1.8; g.stroke();
          H.glow(g, x, y, 6, '#fff3c4', fade(k, 0.2));
          return;
        }
        const k = (q - 0.2) / 0.8; const e = 1 - pow(1 - k, 3); const e2 = 1 - pow(1 - max(0, k - 0.1), 3);
        const alpha = pow(1 - k, 1.1) * smooth(0, 0.04, k);
        if (k < 0.6) H.glow(g, cx, cy, R * 1.35, c1, 0.5 * (1 - k / 0.6));
        const drop = (kk) => 16 * kk * kk;
        [[18, 1, c1, 2.6], [10, 0.55, c2, 1.8]].forEach(([N, sc, col, wd], layer) => {
          g.beginPath();
          for (let j = 0; j < N; j += 1) {
            const ang = (j / N) * TAU + n + layer * 0.3; const rr = R * sc * (j % 2 ? 0.88 : 1);
            const x = cx + cos(ang) * rr * e; const y = cy + sin(ang) * rr * e + drop(k);
            g.moveTo(cx + cos(ang) * rr * e2 * 0.75, cy + sin(ang) * rr * e2 * 0.75 + drop(max(0, k - 0.1))); g.lineTo(x, y);
          }
          g.strokeStyle = rgba('#2a1030', alpha * 0.45); g.lineWidth = wd + 1.8; g.stroke();
          g.strokeStyle = rgba(col, alpha); g.lineWidth = wd; g.stroke();
          for (let j = 0; j < N; j += 1) {
            const ang = (j / N) * TAU + n + layer * 0.3; const rr = R * sc * (j % 2 ? 0.88 : 1);
            const tw = k > 0.5 ? 0.55 + 0.45 * sin(j * 7 + t * 11) : 1;
            H.circle(g, cx + cos(ang) * rr * e, cy + sin(ang) * rr * e + drop(k), wd * 0.6);
            g.fillStyle = rgba('#fffdf0', alpha * tw); g.fill();
          }
        });
      });
      // konfeti
      const pal = ['#ff3d7f', '#21b8ff', '#ffc21f', '#30e08a', '#a45bff'];
      H.particles(16, t, 0.09, (p, i, r) => {
        const x = -140 + r(2) * 280 + 10 * sin(p * TAU * 2 + r(3) * 6); const y = -152 + p * 300;
        const d = hypot(x, y); if (d < 96) return;
        g.save(); g.globalAlpha = fade(p, 0.1) * smooth(96, 106, d);
        g.translate(x, y); g.rotate(p * TAU * 3 + r(4) * 6); g.scale(1, 0.2 + 0.8 * abs(cos(p * TAU * 4 + r(5) * 6)));
        g.fillStyle = pal[floor(r(6) * 5)]; g.fillRect(-2, -3, 4, 6);
        g.restore();
      }, 6);
    },
  });

  // ---- Kuzey Işıkları: gece göğü, dalgalanan perdeler, ladin siluetleri ----
  F.register('frame-aurora', {
    draw(g, t) {
      g.fillStyle = radR(g, 88, 148, [[88, 'rgba(8,16,48,0.97)'], [120, 'rgba(12,26,70,0.85)'], [148, 'rgba(12,26,70,0)']]);
      H.circle(g, 0, 0, 148); g.fill();
      for (let i = 0; i < 26; i += 1) {
        const [x, y] = P(PI + 1.15 * PI * H.hash(i, 1) - 0.07 * PI, 100 + 42 * H.hash(i, 2));
        g.globalAlpha = 0.25 + 0.75 * H.wave(t, 0.15 + 0.3 * H.hash(i, 3), i * 2);
        H.circle(g, x, y, 0.6 + H.hash(i, 4) * 0.9); g.fillStyle = '#ffffff'; g.fill();
      }
      g.globalAlpha = 1;
      H.ring(g, 94, 1.2, 'rgba(120,200,255,0.55)');
      // üç ayrı ışık perdesi: dalgalı parlak alt kenar, yukarı uzanan ışık telleri
      [[1.1, 1.9, 114, 28, 2.1, 0.5], [0.82, 1.55, 99, 42, 0, 0.7], [1.32, 2.18, 104, 38, 4.2, 0.7]].forEach(([s, e, base, hgt, ph, alpha]) => {
        const from = s * PI; const to = e * PI;
        const taper = (a) => pow(clamp(sin((PI * (a - from)) / (to - from))), 0.6);
        const rL = (a) => base + 6 * sin(5 * a + t * 0.7 + ph) + 3 * sin(11 * a - t * 1.1 + ph);
        const rT = (a) => rL(a) + 2 + hgt * taper(a) * (0.6 + 0.25 * sin(3 * a - t * 0.5 + ph) + 0.15 * sin(9 * a + t * 0.9));
        const col = radR(g, base - 8, base + hgt + 8, [[base - 8, 'rgba(90,255,180,1)'], [base + hgt * 0.35, 'rgba(60,235,160,0.8)'], [base + hgt * 0.7, 'rgba(140,100,255,0.55)'], [base + hgt + 8, 'rgba(230,90,255,0)']]);
        g.beginPath(); polar(g, rT, 70, from, to); polar(g, rL, 70, to, from, false); g.closePath();
        g.globalAlpha = alpha * 0.55; g.fillStyle = col; g.fill();
        g.beginPath();
        for (let j = 0; j <= 46; j += 1) {
          const a = lerp(from, to, j / 46); const r0 = rL(a); const r1 = lerp(r0, rT(a), 0.75 + 0.25 * sin(j * 2.7 + t * 0.8));
          g.moveTo(cos(a) * r0, sin(a) * r0); g.lineTo(cos(a) * r1, sin(a) * r1);
        }
        g.globalAlpha = alpha; g.strokeStyle = col; g.lineWidth = 1.6; g.stroke();
        g.beginPath(); polar(g, (a) => rL(a) + 1, 70, from, to);
        g.globalAlpha = alpha; g.strokeStyle = 'rgba(200,255,230,0.9)'; g.lineWidth = 1.4; g.stroke();
      });
      g.globalAlpha = 1;
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let j = 0; j < 5; j += 1) {
        const a = j * 1.26 + t * 0.12 * (j % 2 ? 1 : -1);
        H.glow(g, ...P(a, 116), 26, j % 2 ? '#b26bff' : '#3dffb0', 0.3 + 0.2 * H.wave(t, 0.2, j));
      }
      g.restore();
      // tepe ve ladinler
      const hill = (x) => 106 + x * x * 0.0019 + 3 * sin(x * 0.07);
      g.save(); H.circle(g, 0, 0, 142); g.clip();
      g.beginPath(); g.moveTo(-150, hill(-150));
      for (let x = -150; x <= 150; x += 10) g.lineTo(x, hill(x));
      g.lineTo(150, 150); g.lineTo(-150, 150); g.closePath();
      g.fillStyle = lin(g, 0, 100, 0, 145, [[0, '#13243a'], [1, '#08111d']]); g.fill();
      g.strokeStyle = 'rgba(190,230,255,0.75)'; g.lineWidth = 1.2; g.stroke();
      [[-104, 22], [-88, 30], [-70, 20], [-50, 26], [-28, 18], [32, 20], [52, 28], [72, 22], [90, 31], [108, 21]].forEach(([x, h]) => {
        const y = hill(x) + 3;
        g.beginPath(); g.moveTo(x, y - h);
        for (let k = 1; k <= 4; k += 1) { const yy = y - h + (h * k) / 4; const ww = (h * 0.2 * k) / 1.6 + 1.5; g.lineTo(x + ww, yy); g.lineTo(x + ww * 0.45, yy - 0.5); }
        for (let k = 4; k >= 1; k -= 1) { const yy = y - h + (h * k) / 4; const ww = (h * 0.2 * k) / 1.6 + 1.5; g.lineTo(x - ww * 0.45, yy - 0.5); g.lineTo(x - ww, yy); }
        g.closePath(); g.fillStyle = '#071019'; g.fill();
        g.strokeStyle = 'rgba(120,255,200,0.45)'; g.lineWidth = 0.7; g.stroke();
      });
      g.restore();
    },
  });

  // =============== DOĞA ===============

  // ---- Zümrüt Aura: sarmaşık yaprakları ve ateş böcekleri ----
  F.register('frame-emerald-aura', {
    draw(g, t) {
      halo(g, 86, 150, '#22c56b', 0.36);
      const v1 = (a) => 108 + 6 * sin(5 * a + 0.35 * sin(t * 0.6));
      const v2 = (a) => 108 - 6 * sin(5 * a + 0.9 + 0.35 * sin(t * 0.5));
      [v2, v1].forEach((v) => {
        g.beginPath(); polar(g, v, 140);
        g.strokeStyle = '#22350e'; g.lineWidth = 6; g.stroke();
        g.strokeStyle = '#5f8a2c'; g.lineWidth = 3.6; g.stroke();
        g.strokeStyle = 'rgba(200,240,140,0.6)'; g.lineWidth = 0.8; g.stroke();
      });
      // kıvrık filizler
      for (let i = 0; i < 6; i += 1) {
        const a0 = (i / 6) * TAU + 0.4; const [bx, by] = P(a0, v1(a0)); const out = a0 + 0.3;
        g.beginPath(); g.moveTo(bx, by);
        for (let k = 1; k <= 18; k += 1) {
          const s = k / 18; const ang = out + s * 5.5 + 0.2 * sin(t * 0.9 + i); const rr = 16 * (1 - s * 0.75);
          g.lineTo(bx + cos(a0) * 12 * s + cos(ang) * rr * s, by + sin(a0) * 12 * s + sin(ang) * rr * s);
        }
        g.strokeStyle = '#6f9f35'; g.lineWidth = 1.1; g.stroke();
      }
      // yapraklar
      const shades = [['#5be38a', '#0b6b34'], ['#9be36a', '#2a7418'], ['#2fd59a', '#06553a']];
      for (let i = 0; i < 22; i += 1) {
        const a = (i / 22) * TAU + 0.12 * H.hash(i, 1); const v = i % 2 ? v1 : v2; const [x, y] = P(a, v(a));
        const side = i % 3 === 0 ? -1 : 1;
        const big = sin(a + 0.9) > 0.55 || sin(a - 2.4) > 0.8; // iki yaprak kümesi çerçeveden taşar
        const L = 19 + 10 * H.hash(i, 2) + (big ? 11 : 0);
        const ang = a + side * (0.5 + 0.35 * H.hash(i, 3)) + 0.13 * sin(t * 1.15 + i * 1.3);
        const [c1, c2] = shades[i % 3];
        leaf(g, x, y, ang, L, L * 0.4, c1, c2, '#06301a');
      }
      // ateş böcekleri
      for (let i = 0; i < 10; i += 1) {
        const a = (i / 10) * TAU + 0.4 * sin(t * 0.23 + i * 1.7) + t * 0.05;
        const r = 126 + 14 * sin(t * 0.37 + i * 2.3);
        const x = cos(a) * r + 4 * sin(t * 1.3 + i); const y = sin(a) * r + 4 * cos(t * 1.1 + i * 2);
        const b = pow(H.wave(t, 0.3 + 0.15 * H.hash(i, 7), i * 2.1), 3);
        H.glow(g, x, y, 16, '#d9ff4a', 0.75 * b);
        H.circle(g, x, y, 1.9); g.fillStyle = '#2b3a0c'; g.fill();
        H.circle(g, x, y, 1.9); g.fillStyle = rgba('#f7ffb0', 0.2 + 0.8 * b); g.fill();
      }
    },
  });

  // ---- Okyanus Gelgiti: dönen dalga katmanları, köpük kıvrımları, baloncuklar ----
  F.register('frame-ocean-tide', {
    draw(g, t) {
      halo(g, 88, 150, '#1fa3ff', 0.3);
      // baloncuklar (arkada)
      const bubbles = (seed, from) => H.particles(9, t, 0.1, (p, i, r) => {
        const x = -115 + r(2) * 230 + 5 * sin(p * TAU * 2 + r(3) * 6); const y = 140 - p * 290;
        const d = hypot(x, y); if (d < from) return;
        const s = 1.8 + r(4) * 3.5 + p * 1.5;
        g.globalAlpha = fade(p, 0.12) * smooth(from, from + 12, d);
        H.circle(g, x, y, s); g.fillStyle = 'rgba(190,240,255,0.25)'; g.fill();
        g.strokeStyle = '#2b8fc4'; g.lineWidth = 1; g.stroke();
        H.circle(g, x - s * 0.35, y - s * 0.35, s * 0.28); g.fillStyle = '#ffffff'; g.fill();
      }, seed);
      // Kırılan dalga: yerel x = ileri (saat yönü teğet), yerel y = dışa doğru.
      const breaker = (a0, R0, s, hS, c1, c2, k) => {
        const [x, y] = P(a0, R0);
        g.save(); g.translate(x, y); g.transform(-sin(a0) * s, cos(a0) * s, cos(a0) * s * hS, sin(a0) * s * hS, 0, 0);
        g.beginPath(); g.moveTo(-36, -10);
        g.bezierCurveTo(-14, -6, -2, 8, 10, 24);
        g.bezierCurveTo(16, 33, 30, 37, 37, 29);
        g.bezierCurveTo(41, 24, 37, 17, 31, 19);
        g.bezierCurveTo(25, 21, 19, 10, 26, -10);
        g.closePath();
        g.fillStyle = lin(g, 0, -10, 0, 36, [[0, c1], [0.7, c2], [1, '#9eeaf5']]); g.fill();
        g.strokeStyle = 'rgba(3,30,70,0.75)'; g.lineWidth = 1.3 / s; g.stroke();
        g.beginPath(); g.moveTo(-22, -3); g.bezierCurveTo(-8, 1, 0, 9, 7, 18);
        g.strokeStyle = 'rgba(170,235,255,0.5)'; g.lineWidth = 1.3 / s; g.stroke();
        g.beginPath(); g.moveTo(5, 19); g.bezierCurveTo(14, 32, 30, 37, 37, 29); g.bezierCurveTo(41, 24, 37, 17, 31, 19);
        g.strokeStyle = '#ffffff'; g.lineWidth = 3 / s; g.stroke();
        g.fillStyle = '#ffffff';
        for (let j = 0; j < 4; j += 1) { H.circle(g, 39 + j * 3.6, 30 - j * 2.6 + 1.5 * sin(t * 2.2 + k + j), 1.8 - j * 0.35); g.fill(); }
        g.restore();
      };
      bubbles(7, 112);
      for (let k = 0; k < 7; k += 1) breaker(((k + 0.5) / 7) * TAU + t * 0.12, 106, 0.82, 0.95, '#062a5e', '#1660b0', k);
      for (let k = 0; k < 7; k += 1) breaker((k / 7) * TAU + t * 0.2, 101, 1, 0.92 + 0.12 * sin(t * 1.1 + k * 2), '#0a4a94', '#2fb4e2', k + 9);
      const rIn = (a) => 107 + 2 * sin(7 * a - t * 1.4);
      band(g, 92, rIn, 120); g.fillStyle = radR(g, 92, 110, [[92, '#0a3f80'], [110, '#2a9fd8']]); g.fill();
      g.beginPath(); polar(g, rIn, 120); g.strokeStyle = 'rgba(3,30,70,0.7)'; g.lineWidth = 2.2; g.stroke();
      g.strokeStyle = 'rgba(235,252,255,0.85)'; g.lineWidth = 1.1; g.stroke();
      H.ring(g, 93, 1.2, 'rgba(3,30,70,0.7)');
      g.globalAlpha = 1;
      bubbles(8, 116);
      g.globalAlpha = 1;
      // parıltılar
      for (let i = 0; i < 6; i += 1) {
        const b = pow(H.wave(t, 0.35, i * 1.9), 6);
        if (b < 0.02) continue;
        const [x, y] = P(i * 1.05 + t * 0.22, 112);
        g.globalAlpha = b; H.star(g, x, y, 5, 0.9, 4, 0); g.fillStyle = '#ffffff'; g.fill();
      }
      g.globalAlpha = 1;
    },
  });

  // ---- Zehirli Enerji: damlayan asit, fokurdayan kabarcıklar ----
  F.register('frame-toxic-energy', {
    draw(g, t) {
      halo(g, 88, 150, '#7dff2a', 0.32);
      const rOut = (a) => 109 + 3.5 * sin(4 * a + t * 1.1) + 2 * sin(9 * a - t * 0.9) + 1.4 * sin(14 * a + t * 0.7) + 5 * max(0, sin(a));
      const slime = radR(g, 92, 120, [[92, '#1d6a09'], [97, '#58d81a'], [103, '#b4ff5c'], [110, '#3fb512'], [120, '#123f04']]);
      const drip = (a, per, off, wd) => {
        const p = fract(t / per + off);
        const x0 = cos(a) * (rOut(a) - 3); const y0 = sin(a) * (rOut(a) - 3);
        let L;
        if (p < 0.72) L = 5 + 35 * pow(p / 0.72, 2);
        else {
          const k = (p - 0.72) / 0.28; L = lerp(40, 5, smooth(0, 1, k));
          const dy = y0 + 38 + 150 * k * k; const rr = wd * 0.7;
          g.globalAlpha = 1 - k;
          g.beginPath(); g.moveTo(x0, dy - rr * 2.4); g.quadraticCurveTo(x0 + rr, dy - rr * 0.5, x0 + rr, dy);
          g.arc(x0, dy, rr, 0, PI); g.quadraticCurveTo(x0 - rr, dy - rr * 0.5, x0, dy - rr * 2.4);
          g.fillStyle = '#7dea2a'; g.fill(); g.strokeStyle = '#195a06'; g.lineWidth = 1; g.stroke();
          g.globalAlpha = 1;
        }
        const rb = wd * (0.55 + 0.25 * min(1, L / 30));
        g.beginPath(); g.moveTo(x0 - wd, y0 - 3);
        g.bezierCurveTo(x0 - wd * 0.35, y0 + L * 0.35, x0 - rb, y0 + L - rb * 1.8, x0 - rb, y0 + L - rb);
        g.arc(x0, y0 + L - rb, rb, PI, 0, true);
        g.bezierCurveTo(x0 + rb, y0 + L - rb * 1.8, x0 + wd * 0.35, y0 + L * 0.35, x0 + wd, y0 - 3);
        g.closePath();
        g.fillStyle = lin(g, x0 - wd, 0, x0 + wd, 0, [[0, '#2d8f0c'], [0.4, '#a8ff50'], [1, '#2a7d0a']]); g.fill();
        g.strokeStyle = '#174f05'; g.lineWidth = 1.1; g.stroke();
        H.circle(g, x0 - rb * 0.35, y0 + L - rb * 1.3, rb * 0.28); g.fillStyle = 'rgba(255,255,255,0.8)'; g.fill();
      };
      [[-0.05, 5.0, 0.62, 5], [0.06, 4.2, 0.1, 6.5], [0.17, 4.9, 0.4, 5.5], [0.27, 5.1, 0.75, 7.5], [0.4, 3.8, 0.95, 6.5], [0.5, 4.4, 0.52, 5],
        [0.6, 4.6, 0.3, 8], [0.72, 5.4, 0.8, 6], [0.83, 4.1, 0.15, 5.5], [0.93, 4.4, 0.58, 7], [1.05, 5.8, 0.42, 5]]
        .forEach(([a, per, off, wd]) => drip(a * PI, per, off, wd));
      band(g, 92, rOut, 120); g.fillStyle = slime; g.fill();
      g.beginPath(); polar(g, rOut, 120); g.strokeStyle = '#123f04'; g.lineWidth = 1.8; g.stroke();
      // sıvının içindeki kabarcıklar
      for (let i = 0; i < 12; i += 1) {
        const a = (i / 12) * TAU + t * 0.08 * (i % 2 ? 1 : -1.3) + H.hash(i, 5); const [x, y] = P(a, 98 + 7 * H.hash(i, 6));
        const s = 1.2 + 2 * H.hash(i, 7);
        H.circle(g, x, y, s); g.fillStyle = 'rgba(30,110,10,0.45)'; g.fill();
        H.circle(g, x - s * 0.3, y - s * 0.3, s * 0.35); g.fillStyle = 'rgba(230,255,200,0.8)'; g.fill();
      }
      H.ring(g, 93, 1.2, '#174f05');
      g.lineCap = 'round';
      H.ring(g, 102, 2.4, 'rgba(255,255,255,0.6)', 1.08 * PI, 1.38 * PI);
      H.ring(g, 102, 2.4, 'rgba(255,255,255,0.45)', 1.47 * PI, 1.56 * PI);
      H.ring(g, 101, 1.6, 'rgba(255,255,255,0.35)', 1.7 * PI, 1.8 * PI);
      // kabarcıklar
      for (let i = 0; i < 9; i += 1) {
        const per = 2.4 + H.hash(i, 1) * 1.8; const p = fract(t / per + H.hash(i, 2));
        const a = (i / 9) * TAU + 0.3 * H.hash(i, 3); const base = rOut(a) - 1;
        const mx = 4 + 3.5 * H.hash(i, 4);
        if (p < 0.82) {
          const rb = mx * pow(p / 0.82, 0.7); const [x, y] = P(a, base + rb * 0.5);
          H.circle(g, x, y, rb); g.fillStyle = 'rgba(190,255,110,0.55)'; g.fill();
          g.strokeStyle = '#2c8a0a'; g.lineWidth = 1; g.stroke();
          H.circle(g, x - rb * 0.35, y - rb * 0.35, rb * 0.3); g.fillStyle = 'rgba(255,255,255,0.9)'; g.fill();
        } else {
          const k = (p - 0.82) / 0.18; const [x, y] = P(a, base + mx * 0.5);
          g.globalAlpha = 1 - k;
          g.beginPath();
          for (let j = 0; j < 6; j += 1) {
            const ang = (j / 6) * TAU + i; const r0 = mx * (0.8 + k * 0.8); const r1 = r0 + 3 + k * 2;
            g.moveTo(x + cos(ang) * r0, y + sin(ang) * r0); g.lineTo(x + cos(ang) * r1, y + sin(ang) * r1);
          }
          g.strokeStyle = '#4fd615'; g.lineWidth = 1.4; g.stroke();
          g.globalAlpha = 1;
        }
      }
      // buhar
      H.particles(10, t, 0.18, (p, i, r) => {
        const [bx, by] = P(PI + r(2) * PI, 108); const x = bx + 8 * sin(p * TAU + r(3) * 6); const y = by - p * 40;
        g.globalAlpha = 0.5 * fade(p, 0.25); H.circle(g, x, y, 2 + p * 4); g.fillStyle = '#9bff5a'; g.fill();
      }, 8);
      g.globalAlpha = 1;
    },
  });

  // ---- Dikenli Gül: dikenli sarmal üzerinde açan güller ----
  const rose = (g, x, y, R, open, rot) => {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.fillStyle = '#2d5a22';
    for (let k = 0; k < 5; k += 1) {
      g.save(); g.rotate((k * TAU) / 5 + 0.3);
      g.beginPath(); g.moveTo(-R * 0.18, 0); g.quadraticCurveTo(-R * 0.2, -R * 0.9, 0, -R * 1.22); g.quadraticCurveTo(R * 0.2, -R * 0.9, R * 0.18, 0); g.fill();
      g.restore();
    }
    const layer = (n, dist, pr, off, c0, c1, c2) => {
      g.fillStyle = rad(g, 0, 0, 0, 0, 0, dist + pr, [[0, c0], [0.6, c1], [1, c2]]); // dönmeye duyarsız: tek geçiş yeter
      g.strokeStyle = '#3a0010'; g.lineWidth = 0.8;
      for (let k = 0; k < n; k += 1) {
        const [ex, ey] = P((k * TAU) / n + off - PI / 2, dist);
        g.beginPath(); g.ellipse(ex, ey, pr, pr * 1.05, (k * TAU) / n + off, 0, TAU);
        g.fill(); g.stroke();
      }
    };
    layer(5, R * 0.5 * open, R * 0.52, 0, '#5a0414', '#c4162f', '#ff5a68');
    layer(5, R * 0.3 * open, R * 0.42, PI / 5, '#4a0010', '#a8102a', '#f0404f');
    layer(3, R * 0.14 * open, R * 0.3, 0.5, '#3a000c', '#8c0c22', '#e03548');
    g.beginPath();
    for (let k = 0; k <= 20; k += 1) { const s = k / 20; const [px, py] = P(s * 9 + rot, R * 0.24 * s); if (k) g.lineTo(px, py); else g.moveTo(px, py); }
    g.strokeStyle = '#2a0008'; g.lineWidth = 1.2; g.stroke();
    g.restore();
  };
  F.register('frame-thorn-rose', {
    draw(g, t) {
      halo(g, 88, 150, '#d0173f', 0.3);
      H.ring(g, 95, 2, '#2a120c');
      const rot = t * 0.05;
      const sA = (a) => 107 + 7 * sin(6 * (a - rot));
      const sB = (a) => 107 - 7 * sin(6 * (a - rot));
      const stem = (rf, from, to) => {
        g.beginPath(); polar(g, rf, max(6, floor((to - from) * 40)), from, to);
        g.strokeStyle = '#0f220c'; g.lineWidth = 7; g.stroke();
        g.strokeStyle = '#2f5a24'; g.lineWidth = 4.6; g.stroke();
        g.strokeStyle = 'rgba(150,200,110,0.7)'; g.lineWidth = 1.3; g.stroke();
      };
      const thorns = (rf, sgn) => {
        g.beginPath();
        for (let k = 0; k < 28; k += 1) {
          const a = (k / 28) * TAU + rot + (sgn > 0 ? 0 : 0.11); const r = rf(a); const out = k % 2 ? 1 : -1;
          const [bx, by] = P(a, r + out * 1.8); const [tx, ty] = P(a + 0.06 * sgn, r + out * 9);
          const [l1x, l1y] = P(a - 0.025, r); const [l2x, l2y] = P(a + 0.025, r);
          g.moveTo(l1x, l1y); g.quadraticCurveTo(bx, by, tx, ty); g.lineTo(l2x, l2y); g.closePath();
        }
        g.fillStyle = '#4a2414'; g.fill(); g.strokeStyle = '#b07a52'; g.lineWidth = 0.6; g.stroke();
      };
      thorns(sB, -1); stem(sB, 0, TAU);
      thorns(sA, 1); stem(sA, 0, TAU);
      for (let k = 0; k < 6; k += 1) { const a0 = rot + (k * PI) / 3; stem(sB, a0 + 0.02, a0 + PI / 6 - 0.02); }
      // gül yaprakları
      [[-0.42, 1], [-0.06, -1], [0.5, 1], [0.97, -1], [0.7, -1], [1.3, 1], [0.1, 1]].forEach(([u, m], i) => {
        const a = u * PI + rot; const [x, y] = P(a, sA(a));
        leaf(g, x, y, a + m * 0.85 + 0.1 * sin(t + i), 23, 8.5, '#5aa840', '#123a10', '#0a2208');
      });
      // güller: iki küme ve tek bir gül
      [[-0.32, 116, 22], [-0.16, 123, 14], [0.6, 117, 23], [0.76, 122, 17], [0.88, 114, 12], [1.22, 113, 15]].forEach(([u, r, R], i) => {
        const a = u * PI + rot; const [x, y] = P(a, r);
        rose(g, x, y, R, 0.82 + 0.18 * H.wave(t, 0.12, i * 1.7), i * 1.9 + 0.08 * sin(t * 0.7 + i));
      });
      // düşen yapraklar
      H.particles(6, t, 0.08, (p, i, r) => {
        const x = -130 + r(2) * 260 + 18 * sin(p * TAU + r(3) * 6); const y = -40 + p * 190; const d = hypot(x, y);
        if (d < 100) return;
        g.save(); g.globalAlpha = fade(p, 0.15) * smooth(100, 112, d); g.translate(x, y); g.rotate(p * 8 + r(4) * 6);
        g.scale(0.3 + 0.7 * abs(cos(p * TAU * 1.6 + r(5) * 6)), 1);
        g.beginPath(); g.ellipse(0, 0, 4.5, 3.2, 0, 0, TAU); g.fillStyle = '#c4162f'; g.fill(); g.strokeStyle = '#4a0010'; g.lineWidth = 0.7; g.stroke();
        g.restore();
      }, 9);
    },
  });

  // ---- Magma Çekirdeği: çatlak kaya halkası, sızan lav, yükselen közler ----
  F.register('frame-magma-core', {
    draw(g, t) {
      halo(g, 88, 150, '#ff5a1f', 0.4);
      band(g, 92, 124);
      g.fillStyle = radR(g, 92, 124, [[92, '#fff0a0'], [102, '#ffa21f'], [113, '#ea4a0c'], [124, '#7a1205']]); g.fill();
      for (let j = 0; j < 6; j += 1) H.glow(g, ...P(j * 1.05 + t * 0.25, 108), 24, '#ffe27a', 0.35 + 0.25 * H.wave(t, 0.25, j));
      const N = 10;
      const edge = (i) => (i / N) * TAU + 0.36 * (H.hash(i % N, 1) - 0.5);
      for (let i = 0; i < N; i += 1) {
        const gap = 0.05 + 0.025 * H.wave(t, 0.12, i * 1.3);
        const a0 = edge(i) + gap; const a1 = edge(i + 1) - gap;
        g.beginPath();
        const [s0x, s0y] = P(a0, 92); g.moveTo(s0x, s0y);
        g.arc(0, 0, 92, a0, a1);
        const K = 6;
        for (let k = K; k >= 0; k -= 1) {
          const a = lerp(a0, a1, k / K); const jag = k === 0 || k === K ? 0.6 : 1;
          const r = 112 + jag * 15 * H.hash(i * 7 + k, 4) + (k === 0 || k === K ? -4 : 0);
          g.lineTo(cos(a) * r, sin(a) * r);
        }
        g.closePath();
        g.fillStyle = lin(g, -120, -120, 120, 120, [[0, '#6a4a40'], [0.45, '#3a2620'], [1, '#160c09']]);
        g.fill(); g.strokeStyle = '#0d0605'; g.lineWidth = 1.3; g.stroke();
        // üst kenar ışığı
        g.beginPath();
        for (let k = K; k >= 0; k -= 1) {
          const a = lerp(a0, a1, k / K); const jag = k === 0 || k === K ? 0.6 : 1;
          const r = 112 + jag * 15 * H.hash(i * 7 + k, 4) + (k === 0 || k === K ? -4 : 0) - 1.6;
          if (k === K) g.moveTo(cos(a) * r, sin(a) * r); else g.lineTo(cos(a) * r, sin(a) * r);
        }
        g.strokeStyle = 'rgba(255,190,150,0.3)'; g.lineWidth = 1; g.stroke();
        // kaya içi çatlaklar
        const am = lerp(a0, a1, 0.3 + 0.4 * H.hash(i, 6));
        g.beginPath(); let [px, py] = P(am, 94); g.moveTo(px, py);
        for (let k = 1; k <= 4; k += 1) { [px, py] = P(am + 0.06 * (H.hash(i, k + 10) - 0.5) * 2, 94 + k * 5.5); g.lineTo(px, py); }
        const pulse = 0.5 + 0.5 * H.wave(t, 0.3, i);
        g.strokeStyle = rgba('#ff7a1a', 0.6 + 0.4 * pulse); g.lineWidth = 2; g.stroke();
        g.strokeStyle = rgba('#fff0a0', pulse); g.lineWidth = 0.7; g.stroke();
      }
      // yarıklardan sızan lav
      [2, 4, 7].forEach((i, n) => {
        const a = edge(i); const [x0, y0] = P(a, 116); const p = fract(t / (5 + n) + n * 0.37);
        const L = 6 + 20 * smooth(0, 0.7, p) - 20 * smooth(0.75, 1, p); const w = 3.2;
        g.beginPath(); g.moveTo(x0 - w, y0); g.quadraticCurveTo(x0 - w * 0.6, y0 + L * 0.7, x0, y0 + L);
        g.quadraticCurveTo(x0 + w * 0.6, y0 + L * 0.7, x0 + w, y0); g.closePath();
        g.fillStyle = lin(g, 0, y0, 0, y0 + L, [[0, '#fff0a0'], [0.5, '#ff8a1f'], [1, '#d23a08']]); g.fill();
      });
      // gap ışıltısı
      for (let i = 0; i < N; i += 1) H.glow(g, ...P(edge(i), 112), 13, '#ff6a1a', 0.35 + 0.25 * H.wave(t, 0.2, i * 2));
      // kopup süzülen kaya parçaları
      for (let i = 0; i < 5; i += 1) {
        const a = (i / 5) * TAU + 0.5 + 0.05 * sin(t * 0.4 + i); const [x, y] = P(a, 134 + 3 * sin(t * 0.8 + i * 2));
        g.save(); g.translate(x, y); g.rotate(t * 0.3 * (i % 2 ? 1 : -1) + i);
        g.beginPath();
        for (let k = 0; k < 5; k += 1) { const [vx, vy] = P((k / 5) * TAU, 4 + 3 * H.hash(i, k + 20)); if (k) g.lineTo(vx, vy); else g.moveTo(vx, vy); }
        g.closePath(); g.fillStyle = '#3a2620'; g.fill(); g.strokeStyle = '#ff7a1a'; g.lineWidth = 1.2; g.stroke();
        g.restore();
      }
      // közler
      H.particles(16, t, 0.22, (p, i, r) => {
        const [bx, by] = P(r(2) * TAU, 116); const x = bx + 10 * sin(p * TAU + r(3) * 6) * p; const y = by - p * 50;
        const d = hypot(x, y); if (d < 96) return;
        const fl = 0.6 + 0.4 * sin(t * 9 + i * 3);
        g.globalAlpha = fade(p, 0.15) * fl;
        H.circle(g, x, y, 1.2 + r(4) * 1.3); g.fillStyle = '#ffb347'; g.fill();
        H.circle(g, x, y, 0.6 + r(4) * 0.6); g.fillStyle = '#fff3c0'; g.fill();
      }, 11);
      g.globalAlpha = 1;
    },
  });

  // =============== TEKNOLOJİ ===============

  // ---- Dişli Düzeneği: birbirine geçen pirinç dişliler ----
  const gearPath = (g, N, rRoot, rTip, ph) => {
    const hp = PI / N;
    g.beginPath();
    for (let k = 0; k < N; k += 1) {
      const a = ph + k * 2 * hp;
      g.lineTo(cos(a - 0.62 * hp) * rRoot, sin(a - 0.62 * hp) * rRoot);
      g.lineTo(cos(a - 0.34 * hp) * rTip, sin(a - 0.34 * hp) * rTip);
      g.arc(0, 0, rTip, a - 0.34 * hp, a + 0.34 * hp);
      g.lineTo(cos(a + 0.62 * hp) * rRoot, sin(a + 0.62 * hp) * rRoot);
      g.arc(0, 0, rRoot, a + 0.62 * hp, a + 1.38 * hp);
    }
    g.closePath();
  };
  const BRASS = ['#6b4510', '#f6d37c', '#a8761f', '#ffe9a8', '#5a3a0c'];
  const COPPER = ['#5a200a', '#f2a073', '#a3461c', '#ffc9a6', '#4a1a08'];
  const STEEL = ['#3e4a56', '#dfe7ef', '#7f8d9b', '#f4f8fc', '#36414c'];
  const MESH = 4; // modül: diş adımı yarıçapı = MESH * N / 2
  const smallGear = (g, x, y, N, ph, col) => {
    const R = (MESH * N) / 2;
    g.save(); g.translate(x, y);
    gearPath(g, N, R - 4.5, R + 4, ph);
    for (let k = 0; k < 5; k += 1) {
      const s = ph + (k * TAU) / 5 + 0.22; const e = s + TAU / 5 - 0.44;
      g.moveTo(cos(s) * R * 0.68, sin(s) * R * 0.68); g.arc(0, 0, R * 0.68, s, e); g.arc(0, 0, R * 0.36, e, s, true); g.closePath();
    }
    g.fillStyle = metal(g, R, col); g.fill('evenodd');
    g.strokeStyle = rgba(col[4], 1); g.lineWidth = 1.2; g.stroke();
    g.beginPath(); g.arc(0, 0, R - 6.5, 0, TAU); g.strokeStyle = 'rgba(255,245,215,0.45)'; g.lineWidth = 1; g.stroke();
    H.circle(g, 0, 0, R * 0.26); g.fillStyle = rad(g, -2, -2, 0, 0, 0, R * 0.26, [[0, '#ffffff'], [0.5, col[2]], [1, col[4]]]); g.fill();
    g.stroke();
    H.star(g, 0, 0, R * 0.12, R * 0.12, 3, ph); g.fillStyle = col[4]; g.fill();
    g.restore();
  };
  F.register('frame-gearworks', {
    draw(g, t) {
      halo(g, 88, 150, '#ffbf4a', 0.22);
      const N1 = 54; const R1 = (MESH * N1) / 2; // 108
      const ph1 = t * 0.22;
      // uydu dişliler: ana çarkla tam kavrama için faz hesaplanır
      const mesh = (phA, NA, a, NB) => a + PI - PI / NB - (phA - a) * (NA / NB);
      [[-0.25 * PI, 12, COPPER], [0.75 * PI, 16, BRASS], [0.22 * PI, 10, STEEL]].forEach(([a, N, col], i) => {
        const R2 = (MESH * N) / 2; const [x, y] = P(a, R1 + R2);
        const ph2 = mesh(ph1, N1, a, N);
        if (i === 0) { // bakır dişliye geçen küçük çelik dişli
          const a3 = -0.7 * PI; const N3 = 8; const [dx, dy] = P(a3, R2 + (MESH * N3) / 2);
          smallGear(g, x + dx, y + dy, N3, mesh(ph2, N, a3, N3), STEEL);
        }
        smallGear(g, x, y, N, ph2, col);
      });
      // ana halka dişli
      gearPath(g, N1, R1 - 4.5, R1 + 4, ph1);
      g.moveTo(92, 0); g.arc(0, 0, 92, 0, TAU);
      g.fillStyle = metal(g, 112, BRASS); g.fill('evenodd');
      g.strokeStyle = '#3d2808'; g.lineWidth = 1.2; g.stroke();
      H.ring(g, 99.5, 7, lin(g, -100, 100, 100, -100, [[0, '#5a3a0c'], [0.5, '#c89434'], [1, '#4a2e08']]));
      H.ring(g, 103.2, 1, 'rgba(255,240,190,0.7)'); H.ring(g, 95.8, 1, 'rgba(40,24,4,0.8)');
      for (let k = 0; k < 18; k += 1) {
        const [x, y] = P(ph1 + (k * TAU) / 18, 99.5);
        H.circle(g, x, y, 2.1); g.fillStyle = rad(g, x - 0.7, y - 0.7, 0, x, y, 2.1, [[0, '#fff6d0'], [0.6, '#c08a28'], [1, '#4a2e08']]); g.fill();
      }
    },
  });

  // ---- Kuantum Halkası: üç boyutlu yörüngelerde elektronlar ----
  F.register('frame-quantum-ring', {
    draw(g, t) {
      halo(g, 88, 150, '#5b6cff', 0.3);
      const orbits = [0, 1, 2].map((k) => ({ tilt: (k * PI) / 3 + t * 0.07, w: [1.5, 1.2, 1.8][k], off: k * 2.1, col: ['#2ee6ff', '#ff4fd8', '#ffc23e'][k] }));
      const pt = (o, u) => { const x = 138 * cos(u); const y = 48 * sin(u); return [x * cos(o.tilt) - y * sin(o.tilt), x * sin(o.tilt) + y * cos(o.tilt)]; };
      const path = (o, from, to) => { g.beginPath(); for (let i = 0; i <= 40; i += 1) { const [x, y] = pt(o, lerp(from, to, i / 40)); if (i) g.lineTo(x, y); else g.moveTo(x, y); } };
      const electron = (o, u, front) => {
        if ((sin(u) > 0) !== front) return;
        for (let j = 16; j >= 1; j -= 1) {
          const [x, y] = pt(o, u - j * 0.045); const f = 1 - j / 16;
          H.circle(g, x, y, 0.8 + 3.4 * f); g.fillStyle = rgba(o.col, 0.65 * f * f); g.fill();
        }
        const [x, y] = pt(o, u); const z = 0.8 + 0.3 * sin(u);
        H.glow(g, x, y, 22 * z, o.col, 0.75);
        H.circle(g, x, y, 5.6 * z); g.fillStyle = rad(g, x - 1.5, y - 1.5, 0, x, y, 5.6 * z, [[0, '#ffffff'], [0.45, '#ffffff'], [1, o.col]]); g.fill();
        g.strokeStyle = 'rgba(20,24,70,0.8)'; g.lineWidth = 0.8; g.stroke();
      };
      orbits.forEach((o) => {
        path(o, PI, TAU); g.strokeStyle = 'rgba(30,40,110,0.5)'; g.lineWidth = 2.6; g.stroke();
        g.strokeStyle = rgba(o.col, 0.4); g.lineWidth = 1.1; g.stroke();
      });
      const ELEC = [0, TAU / 3, (2 * TAU) / 3];
      orbits.forEach((o) => ELEC.forEach((e) => electron(o, t * o.w + o.off + e, false)));
      // hassas ölçek halkası
      H.ring(g, 96, 7, radR(g, 92, 100, [[92, '#0f1640'], [100, '#2a3796']]));
      H.ring(g, 99.6, 1, '#8fa0ff'); H.ring(g, 92.6, 1, '#4b5cd8');
      g.beginPath();
      for (let i = 0; i < 72; i += 1) { const a = (i / 72) * TAU - t * 0.1; const L = i % 6 ? 2.5 : 5; g.moveTo(cos(a) * 93.5, sin(a) * 93.5); g.lineTo(cos(a) * (93.5 + L), sin(a) * (93.5 + L)); }
      g.strokeStyle = '#c9d2ff'; g.lineWidth = 0.8; g.stroke();
      g.lineCap = 'round';
      H.ring(g, 104, 1.6, 'rgba(143,160,255,0.9)', -t * 0.6, -t * 0.6 + 1.2);
      H.ring(g, 104, 1.6, 'rgba(143,160,255,0.9)', -t * 0.6 + PI, -t * 0.6 + PI + 1.2);
      orbits.forEach((o) => {
        path(o, 0, PI); g.strokeStyle = 'rgba(20,28,90,0.6)'; g.lineWidth = 3.4; g.stroke();
        g.strokeStyle = rgba(o.col, 0.95); g.lineWidth = 1.6; g.stroke();
      });
      orbits.forEach((o) => ELEC.forEach((e) => electron(o, t * o.w + o.off + e, true)));
      // kuantum kıvılcımları
      for (let i = 0; i < 6; i += 1) {
        const p = fract(t * 0.3 + H.hash(i, 1)); const [x, y] = P(H.hash(i + floor(t * 0.3 + H.hash(i, 1)) * 7, 2) * TAU, 112 + 30 * H.hash(i, 3));
        g.globalAlpha = sin(p * PI); H.star(g, x, y, 4, 0.8, 4, 0); g.fillStyle = '#e6ebff'; g.fill();
      }
      g.globalAlpha = 1;
    },
  });

  // ---- Holografik Devre: devre yolları, veri nabızları, yongalar ----
  // Sabit devre geometrisi (H.hash ile deterministik; durum değil).
  const TRACES = Array.from({ length: 26 }, (_, i) => {
    const h = (k) => H.hash(i + 40, k);
    const a = (i / 26) * TAU + 0.1 * (h(1) - 0.5);
    const p0 = P(a, 103);
    let pts;
    if (h(9) < 0.3) pts = [p0, P(a, 112 + 8 * h(4))];
    else {
      const r1 = 107 + 7 * h(2); const s = h(3) > 0.5 ? 1 : -1; const L2 = 8 + 9 * h(4); const L3 = 5 + 12 * h(5);
      const p1 = P(a, r1); const d = P(a + (s * PI) / 4, L2);
      const p2 = [p1[0] + d[0], p1[1] + d[1]]; const e = P(a, L3);
      pts = [p0, p1, p2, [p2[0] + e[0], p2[1] + e[1]]];
    }
    const segs = pts.slice(1).map((q, k) => hypot(q[0] - pts[k][0], q[1] - pts[k][1]));
    return { pts, segs, total: segs.reduce((x, y) => x + y, 0), speed: 0.35 + 0.4 * h(6), off: h(7), via: h(8) > 0.6 };
  });
  F.register('frame-holo-circuit', {
    draw(g, t) {
      halo(g, 88, 150, '#22d3ee', 0.26);
      const ga = t * 0.35;
      const holo = lin(g, ...P(ga, -140), ...P(ga, 140), [[0, '#22d3ee'], [0.35, '#a78bfa'], [0.6, '#f472b6'], [1, '#22d3ee']]);
      // devre yolları
      g.lineCap = 'round'; g.lineJoin = 'round';
      const trace = (tr) => { g.moveTo(...tr.pts[0]); tr.pts.slice(1).forEach((q) => g.lineTo(...q)); };
      g.beginPath(); TRACES.forEach(trace); g.strokeStyle = 'rgba(4,22,36,0.9)'; g.lineWidth = 5; g.stroke();
      g.strokeStyle = holo; g.lineWidth = 2.4; g.stroke();
      TRACES.forEach((tr) => {
        const [x, y] = tr.pts[tr.pts.length - 1];
        if (tr.via) { g.beginPath(); g.rect(x - 3.6, y - 3.6, 7.2, 7.2); } else H.circle(g, x, y, 4);
        g.fillStyle = '#061624'; g.fill(); g.strokeStyle = holo; g.lineWidth = 1.8; g.stroke();
        H.circle(g, x, y, 1.4); g.fillStyle = '#bff8ff'; g.fill();
      });
      // veri nabızları
      TRACES.forEach((tr) => {
        const p = fract(t * tr.speed + tr.off); const { segs, pts } = tr; const last = segs.length - 1;
        const pos = (f) => {
          let d = f * tr.total;
          for (let k = 0; k <= last; k += 1) { if (d <= segs[k] || k === last) { const u = clamp(d / segs[k]); return [lerp(pts[k][0], pts[k + 1][0], u), lerp(pts[k][1], pts[k + 1][1], u)]; } d -= segs[k]; }
          return pts[last + 1];
        };
        const a = fade(p, 0.15); const [x, y] = pos(p); const [bx, by] = pos(max(0, p - 0.18));
        g.beginPath(); g.moveTo(bx, by); g.lineTo(x, y); g.strokeStyle = rgba('#e6fdff', 0.8 * a); g.lineWidth = 1.8; g.stroke();
        H.glow(g, x, y, 9, '#4fe6ff', 0.8 * a);
        H.circle(g, x, y, 1.7); g.fillStyle = rgba('#ffffff', a); g.fill();
      });
      // taban halka
      band(g, 92, 104); g.fillStyle = '#081a2c'; g.fill();
      H.ring(g, 103.4, 1.4, holo); H.ring(g, 92.8, 1.2, holo);
      for (let i = 0; i < 48; i += 1) {
        const a0 = (i / 48) * TAU + 0.02; const b = pow(0.5 + 0.5 * cos(i * 0.52 - t * 2.2), 4);
        H.ring(g, 98, 3, rgba('#22d3ee', 0.2 + 0.8 * b), a0, a0 + TAU / 48 - 0.05);
      }
      // yongalar
      [[-0.6 * PI, 127], [0.1 * PI, 128], [0.66 * PI, 128]].forEach(([a, r], i) => {
        const [x, y] = P(a, r);
        g.save(); g.translate(x, y); g.rotate(a + PI / 2);
        g.beginPath();
        for (let k = -2; k <= 2; k += 1) { g.moveTo(k * 4, -6); g.lineTo(k * 4, -9.5); g.moveTo(k * 4, 6); g.lineTo(k * 4, 9.5); }
        g.strokeStyle = '#9fb3c8'; g.lineWidth = 1.4; g.stroke();
        g.beginPath(); g.rect(-11, -6.5, 22, 13);
        g.fillStyle = lin(g, 0, -6, 0, 6, [[0, '#1a2c44'], [1, '#07111e']]); g.fill(); g.strokeStyle = holo; g.lineWidth = 1.2; g.stroke();
        const sh = fract(t * 0.4 + i * 0.33) * 44 - 22;
        g.save(); g.clip(); g.beginPath(); g.moveTo(sh - 3, -7); g.lineTo(sh + 3, -7); g.lineTo(sh - 1, 7); g.lineTo(sh - 7, 7); g.closePath();
        g.fillStyle = 'rgba(180,240,255,0.35)'; g.fill(); g.restore();
        H.circle(g, -7.5, -3, 1.1); g.fillStyle = '#22d3ee'; g.fill();
        g.restore();
      });
      // hologram tarama bandı
      g.save(); band(g, 92, 148); g.clip();
      const sy = -150 + fract(t * 0.22) * 300;
      g.fillStyle = lin(g, 0, sy - 10, 0, sy + 10, [[0, 'rgba(34,211,238,0)'], [0.5, 'rgba(160,240,255,0.18)'], [1, 'rgba(34,211,238,0)']]);
      g.fillRect(-150, sy - 10, 300, 20);
      g.restore();
    },
  });

  // ---- Kozmik Kaşif: roket, halkalı gezegen, yıldız tozu ----
  const rocket = (g, x, y, ang, t) => {
    g.save(); g.translate(x, y); g.rotate(ang); g.scale(1.45, 1.45);
    const fl = 1 + 0.18 * sin(t * 12) + 0.1 * sin(t * 17);
    g.beginPath(); g.moveTo(-14, -4.5); g.quadraticCurveTo(-14 - 10 * fl, -2, -14 - 15 * fl, 0); g.quadraticCurveTo(-14 - 10 * fl, 2, -14, 4.5); g.closePath();
    g.fillStyle = lin(g, -14, 0, -14 - 15 * fl, 0, [[0, '#ffe36b'], [0.5, '#ff8a1f'], [1, 'rgba(255,60,20,0)']]); g.fill();
    g.beginPath(); g.moveTo(-14, -2.4); g.quadraticCurveTo(-14 - 6 * fl, 0, -14, 2.4); g.fillStyle = '#fffbe0'; g.fill();
    // kanatçıklar
    g.beginPath(); g.moveTo(-6, -5.5); g.lineTo(-15, -12); g.lineTo(-16, -5); g.lineTo(-13, -4); g.closePath();
    g.moveTo(-6, 5.5); g.lineTo(-15, 12); g.lineTo(-16, 5); g.lineTo(-13, 4); g.closePath();
    g.fillStyle = lin(g, 0, -12, 0, 12, [[0, '#ff5a64'], [1, '#a8121e']]); g.fill(); g.strokeStyle = '#3a0810'; g.lineWidth = 0.9; g.stroke();
    // gövde
    g.beginPath(); g.moveTo(-14, -6); g.lineTo(6, -6); g.quadraticCurveTo(15, -6, 21, 0); g.quadraticCurveTo(15, 6, 6, 6); g.lineTo(-14, 6); g.quadraticCurveTo(-16.5, 0, -14, -6); g.closePath();
    g.fillStyle = lin(g, 0, -6, 0, 6, [[0, '#ffffff'], [0.45, '#e3e9f4'], [1, '#7f8aa3']]); g.fill();
    g.strokeStyle = '#262c40'; g.lineWidth = 1; g.stroke();
    g.beginPath(); g.moveTo(9, -5.6); g.quadraticCurveTo(15, -6, 21, 0); g.quadraticCurveTo(15, 6, 9, 5.6); g.quadraticCurveTo(10.5, 0, 9, -5.6); g.closePath();
    g.fillStyle = lin(g, 0, -6, 0, 6, [[0, '#ff6a72'], [1, '#9c0f1c']]); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-13, 0); g.lineTo(-5, 0); g.strokeStyle = '#a8121e'; g.lineWidth = 1.6; g.stroke();
    H.circle(g, 1, 0, 3.4); g.fillStyle = rad(g, 0, -1, 0, 1, 0, 3.4, [[0, '#d8f4ff'], [0.5, '#4aa8f0'], [1, '#164a9c']]); g.fill();
    g.strokeStyle = '#262c40'; g.lineWidth = 1.3; g.stroke();
    H.circle(g, 0, -1.2, 0.9); g.fillStyle = '#ffffff'; g.fill();
    g.restore();
  };
  F.register('frame-cosmic-explorer', {
    draw(g, t) {
      band(g, 90, 134);
      g.fillStyle = radR(g, 90, 140, [[90, '#140c3c'], [112, '#24185e'], [128, 'rgba(36,24,94,0.6)'], [140, 'rgba(36,24,94,0)']]); g.fill();
      [['#ff4fb0', 0.4], ['#4f9dff', 0.45], ['#9b5cff', 0.4], ['#ff4fb0', 0.3]].forEach(([c, a], j) => H.glow(g, ...P(j * 1.7 + t * 0.06, 114), 34, c, a));
      for (let i = 0; i < 34; i += 1) {
        const [x, y] = P(H.hash(i, 1) * TAU + t * 0.02, 96 + 46 * H.hash(i, 2));
        g.globalAlpha = 0.35 + 0.65 * H.wave(t, 0.2 + 0.4 * H.hash(i, 3), i);
        if (i % 6 === 0) { H.star(g, x, y, 3.6, 0.7, 4, 0); g.fillStyle = '#ffffff'; g.fill(); } else { H.circle(g, x, y, 0.6 + H.hash(i, 4)); g.fillStyle = '#ffffff'; g.fill(); }
      }
      g.globalAlpha = 1;
      H.ring(g, 92.6, 1.2, 'rgba(160,140,255,0.8)');
      // ay
      const [mx, my] = P(0.8 * PI, 124);
      H.circle(g, mx, my, 10); g.fillStyle = rad(g, mx - 3, my - 3, 0, mx, my, 10, [[0, '#f2f2f6'], [0.7, '#a6a8b8'], [1, '#5c5e70']]); g.fill();
      g.strokeStyle = '#2b2d40'; g.lineWidth = 1; g.stroke();
      [[-3, 2, 2.2], [3, -2, 1.6], [2, 4, 1.2]].forEach(([dx, dy, r]) => { H.circle(g, mx + dx, my + dy, r); g.fillStyle = 'rgba(80,82,100,0.6)'; g.fill(); });
      // halkalı gezegen
      const [px, py] = P(-0.27 * PI, 121); const pr = 21; const tilt = -0.42;
      const ringArc = (from, to) => {
        g.beginPath(); g.ellipse(px, py, 40, 9.5, tilt, from, to); g.strokeStyle = '#3a2540'; g.lineWidth = 6.5; g.stroke();
        g.strokeStyle = lin(g, px - 40, py, px + 40, py, [[0, '#a8865a'], [0.5, '#fff0cc'], [1, '#b8946a']]); g.lineWidth = 4; g.stroke();
        g.beginPath(); g.ellipse(px, py, 33, 7.6, tilt, from, to); g.strokeStyle = 'rgba(255,240,210,0.75)'; g.lineWidth = 1.4; g.stroke();
      };
      ringArc(PI, TAU);
      H.glow(g, px, py, pr * 1.8, '#ffb070', 0.3);
      g.save(); H.circle(g, px, py, pr); g.clip();
      g.translate(px, py); g.rotate(tilt);
      g.fillStyle = lin(g, 0, -pr, 0, pr, [[0, '#f6c27a'], [0.2, '#d9824a'], [0.36, '#f8dca4'], [0.55, '#c46a3c'], [0.72, '#eebd7d'], [1, '#a95530']]);
      g.fillRect(-pr, -pr, pr * 2, pr * 2);
      const sx = -pr * 1.4 + fract(t * 0.05) * pr * 2.8;
      g.beginPath(); g.ellipse(sx, 5, 5, 2.4, 0, 0, TAU); g.fillStyle = 'rgba(150,50,30,0.7)'; g.fill();
      g.restore();
      H.circle(g, px, py, pr);
      g.fillStyle = rad(g, px - 8, py - 8, 2, px, py, pr, [[0, 'rgba(255,255,255,0.35)'], [0.55, 'rgba(255,255,255,0)'], [1, 'rgba(30,10,50,0.6)']]); g.fill();
      g.strokeStyle = '#3a2540'; g.lineWidth = 1.2; g.stroke();
      ringArc(0, PI);
      // roket ve yıldız tozu izi
      const phi = t * 0.42 + 0.95 * PI - 1.7 * 0.42; const orbitR = 119;
      for (let j = 22; j >= 1; j -= 1) {
        const a = phi - j * 0.045; const f = 1 - j / 22;
        const [x, y] = P(a, orbitR + 4 * sin(j * 1.7 + t * 3) * (1 - f));
        g.globalAlpha = f * (0.5 + 0.5 * sin(j * 2.3 + t * 6));
        if (j % 4 === 0) { H.star(g, x, y, 2.6 * f + 1, 0.5, 4, 0); g.fillStyle = '#ffe9a8'; } else { H.circle(g, x, y, 0.6 + 1.6 * f); g.fillStyle = j % 2 ? '#ffd27a' : '#bfe0ff'; }
        g.fill();
      }
      g.globalAlpha = 1;
      const [rx, ry] = P(phi, orbitR);
      rocket(g, rx, ry, phi + PI / 2 + 0.06 * sin(t * 1.4), t);
    },
  });
})(typeof module === 'object' && module.exports ? require('./frame-engine.js') : globalThis.PyQuestFrames);
