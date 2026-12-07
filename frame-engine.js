// Prosedürel avatar çerçevesi motoru.
// Çizim birimi: merkez (0,0), avatar yarıçapı 100; tuval her yönde 150 birim (avatarın 1,5 katı).
// Her çerçeve zamanın saf fonksiyonudur (durum tutmaz): aynı t aynı kareyi verir.
// register(id, { draw(g, t, H), overFace? }) — overFace verilmezse yüz bölgesi motor tarafından temizlenir.
(function attachFrameEngine(root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PyQuestFrames = api;
})(globalThis, (root) => {
  const TAU = Math.PI * 2;
  const EXTENT = 150;
  const HOLE = 92;      // yüzün açık kalan yarıçapı
  const SMALL = 32;     // bu boy ve altı hareketsiz
  const FPS = 30;
  const STILL_T = 1.7;  // durağan karenin zamanı

  const defs = new Map();
  // Zayıf anahtarlı: sayfadan kalkan tuval bellekte tutulmaz (gözlemci de tutmaz).
  const items = new WeakMap(); // tuval -> kayıt
  const live = new Set();
  let observer = null;
  let raf = 0;
  let last = 0;
  let bound = false;

  // ---------- çizim yardımcıları (H) ----------
  const hash = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 0.5) * 43758.5453; return x - Math.floor(x); };
  const rgba = (hex, a = 1) => {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, a))})`;
  };
  const circle = (g, x, y, r) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); };
  const H = Object.freeze({
    TAU,
    HOLE,
    EXTENT,
    hash,
    rgba,
    circle,
    clamp: (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
    lerp: (a, b, p) => a + (b - a) * p,
    wave: (t, hz = 1, offset = 0) => 0.5 + 0.5 * Math.sin(t * hz * TAU + offset),
    polar: (angle, r) => [Math.cos(angle) * r, Math.sin(angle) * r],
    ring(g, r, width, style, from = 0, to = TAU) {
      g.beginPath(); g.arc(0, 0, Math.max(0, r), from, to); g.lineWidth = width; g.strokeStyle = style; g.stroke();
    },
    // Yumuşak ışık lekesi (shadowBlur yerine bunu kullan: ucuzdur). color '#rrggbb'.
    glow(g, x, y, r, color, alpha = 1) {
      if (!(r > 0)) return;
      const fill = g.createRadialGradient(x, y, 0, x, y, r);
      fill.addColorStop(0, rgba(color, alpha));
      fill.addColorStop(0.4, rgba(color, alpha * 0.45));
      fill.addColorStop(1, rgba(color, 0));
      g.fillStyle = fill;
      circle(g, x, y, r);
      g.fill();
    },
    // Durumsuz parçacıklar: fn(faz 0..1, sıra, rastgele(k)).
    particles(count, t, speed, fn, seed = 0) {
      for (let i = 0; i < count; i += 1) {
        const rand = (k) => hash(i + seed * 101, k);
        fn((t * speed * (0.7 + rand(1) * 0.6) + rand(0)) % 1, i, rand);
      }
    },
    star(g, x, y, outer, inner, points = 4, rot = 0) {
      g.beginPath();
      for (let i = 0; i < points * 2; i += 1) {
        const a = rot + (i * Math.PI) / points;
        const r = i % 2 ? inner : outer;
        if (i) g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        else g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      }
      g.closePath();
    },
  });

  // ---------- çizim ----------
  // Tuval kenarına taşan çizimler düz bir çizgiyle kesilmesin diye son 12 birimde söner.
  const EDGES = [[-EXTENT, 0, 12 - EXTENT, 0], [EXTENT, 0, EXTENT - 12, 0], [0, -EXTENT, 0, 12 - EXTENT], [0, EXTENT, 0, EXTENT - 12]];
  const register = (id, def) => { defs.set(id, def); };
  const has = (id) => defs.has(id);
  const ids = () => [...defs.keys()];

  // Saydam bir katmanın tamamına çizer. size: karenin piksel kenarı.
  function render(g, id, size, t = STILL_T) {
    const def = defs.get(id);
    if (!def) return false;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, size, size);
    g.save();
    try {
      g.translate(size / 2, size / 2);
      g.scale(size / (EXTENT * 2), size / (EXTENT * 2));
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.save();
      def.draw(g, t, H);
      g.restore();
      if (!def.overFace) {
        g.globalCompositeOperation = 'destination-out';
        g.fillStyle = '#000';
        circle(g, 0, 0, HOLE);
        g.fill();
      }
      g.globalCompositeOperation = 'destination-out';
      for (const [x0, y0, x1, y1] of EDGES) {
        const fade = g.createLinearGradient(x0, y0, x1, y1);
        fade.addColorStop(0, 'rgba(0,0,0,1)');
        fade.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = fade;
        g.fillRect(-EXTENT, -EXTENT, EXTENT * 2, EXTENT * 2);
      }
    } finally {
      g.restore();
    }
    return true;
  }

  // Dışa aktarma için: avatarRadius piksel yarıçaplı avatara oturan hazır katman (tuval).
  function layer(id, avatarRadius, t = STILL_T) {
    if (!defs.has(id) || !root.document) return null;
    const canvas = root.document.createElement('canvas');
    canvas.width = canvas.height = Math.max(1, Math.round((avatarRadius * EXTENT * 2) / 100));
    render(canvas.getContext('2d'), id, canvas.width, t);
    return canvas;
  }

  // ---------- canlı tuvaller ----------
  // Varsayılan sistem ayarını izler; kullanıcı Ayarlar'dan açıkça seçerse o geçerlidir.
  const MOTION_KEY = 'pyquest_frame_motion_v1'; // 'on' | 'off'
  const systemReduced = () => Boolean(root.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    || root.document?.documentElement?.classList?.contains('reduce-motion'));
  const reduced = () => {
    let choice = null;
    try { choice = root.localStorage?.getItem(MOTION_KEY); } catch (_) { /* depo yoksa sistem ayarı */ }
    if (choice === 'on') return false;
    return choice === 'off' || systemReduced();
  };
  const motionEnabled = () => !reduced();

  function drop(item) {
    live.delete(item);
    items.delete(item.canvas);
    observer?.unobserve(item.canvas);
  }

  function paint(item, t) {
    const g = item.canvas.getContext('2d');
    if (!g) return;
    try {
      render(g, item.id, item.canvas.width, t);
    } catch (error) {
      drop(item); // bozuk bir çizici saniyede 30 kez hata basmasın
      root.console?.warn?.(`frame ${item.id}`, error);
    }
  }

  function fit(item) {
    const dpr = Math.min(root.devicePixelRatio || 1, 2);
    const px = Math.max(1, Math.round((item.canvas.clientWidth || (item.size * EXTENT) / 100) * dpr));
    if (Math.abs(px - item.canvas.width) > 2) item.canvas.width = item.canvas.height = px;
  }

  const animates = (item) => item.visible && item.size > SMALL && !reduced()
    && (item.mode === 'auto' || (item.mode === 'hover' && item.hover));

  function tick(now) {
    raf = 0;
    if (root.document.hidden) return;
    if (now - last >= 1000 / FPS - 2) {
      last = now;
      for (const item of live) {
        if (!item.canvas.isConnected) { live.delete(item); continue; }
        paint(item, now / 1000);
      }
    }
    start();
  }

  function start() {
    if (!raf && live.size && root.requestAnimationFrame) raf = root.requestAnimationFrame(tick);
  }

  function sync(item) {
    if (animates(item)) live.add(item); else live.delete(item);
    start();
  }

  function bind() {
    if (bound) return;
    bound = true;
    root.document.addEventListener('visibilitychange', start);
    if (typeof root.IntersectionObserver !== 'function') return;
    observer = new root.IntersectionObserver((entries) => {
      for (const entry of entries) {
        const item = items.get(entry.target);
        if (!item) continue;
        item.visible = entry.isIntersecting;
        if (item.visible) { fit(item); paint(item, STILL_T); sync(item); }
        else live.delete(item);
      }
    });
  }

  // host: position:relative bir öğe. mode: 'auto' | 'hover' (play ile) | 'still'.
  // Görünür olana kadar hiçbir şey çizilmez.
  function mount(host, id, { size = 40, mode = 'auto' } = {}) {
    if (!defs.has(id) || !root.document) return null;
    bind();
    const canvas = root.document.createElement('canvas');
    canvas.className = 'pqf-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.width = canvas.height = 1;
    host.appendChild(canvas);
    const item = { canvas, id, size: Number(size) || 40, mode, hover: false, visible: false };
    items.set(canvas, item);
    if (observer) observer.observe(canvas);
    else { fit(item); paint(item, STILL_T); }
    return canvas;
  }

  // 'hover' modundaki tuvali başlatır/durdurur.
  function play(canvas, on) {
    const item = items.get(canvas);
    if (!item) return;
    item.hover = Boolean(on);
    sync(item);
    if (!item.hover && item.visible) paint(item, STILL_T);
  }

  const onPage = () => [...(root.document?.querySelectorAll('canvas.pqf-canvas') || [])];

  function setMotion(on) {
    try { root.localStorage.setItem(MOTION_KEY, on ? 'on' : 'off'); } catch (_) { return; }
    for (const canvas of onPage()) {
      const item = items.get(canvas);
      if (!item) continue;
      sync(item);
      if (item.visible && !animates(item)) paint(item, STILL_T);
    }
    // eski CSS çerçeveleri de aynı anahtara uyar
    root.document?.querySelectorAll('.cos-framed').forEach((node) => node.classList.toggle('cos-still', !motionEnabled()));
  }

  const stats = () => ({ mounted: onPage().length, live: live.size });

  return { register, has, ids, render, layer, mount, play, stats, motionEnabled, systemReduced, setMotion, H, EXTENT, SMALL };
});
