// Adım adım simülatör + konfeti
const Animator = (() => {
  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let currentSteps = [];
  let visibleCount = 0;
  let playTimer = null;
  let isPlaying = false;
  let activeStage = null;
  let activeLesson = null;
  let activeCaption = null;
  let activeTimeline = null;
  let onPlayStateChange = null;

  function el(cls, html, delay = 0) {
    const node = document.createElement('div');
    node.className = cls;
    node.style.animationDelay = prefersReducedMotion() ? '0s' : `${delay}s`;
    node.innerHTML = html;
    return node;
  }

  function arrow(delay = 0) {
    return el('k-arrow', '➔', delay);
  }

  function buildStageItems(lesson) {
    const d = lesson.animData;
    const items = [];

    switch (lesson.animType) {
      case 'steps':
        d.forEach(([code, note]) => items.push({ node: el('k-pill', escapeHtml(code), 0), caption: note }));
        break;

      case 'print-flow':
        items.push({ node: el('k-pill glow-purple', d.code, 0), caption: t('1. Python print() komutunu okur.') });
        items.push({ node: arrow(0), caption: '' });
        items.push({ node: el('k-pill glow-green', t('Çıktı: {v}', { v: d.output }), 0), caption: t('2. Metni terminale yazar.') });
        break;

      case 'memory-boxes':
        d.forEach((v) => {
          items.push({
            node: el('k-box', `<div class="k-tag">${v.name}</div><div class="k-val">${v.value}</div><div class="k-type">${v.type}</div>`, 0),
            caption: t('Bellekte "{name}" kutusuna {value} ({type}) atandı.', v),
          });
        });
        break;

      case 'type-sorter':
        d.forEach((item) => {
          const box = el('k-box', `<div class="k-val" style="color:${item.color}">${item.val}</div><div class="k-type">${item.type}</div>`, 0);
          box.style.borderColor = item.color;
          items.push({ node: box, caption: t('{value} değeri {type} tipindedir.', { value: item.val, type: item.type }) });
        });
        break;

      case 'math-pipeline':
        items.push({ node: el('k-pill', `${d.left} ${d.op} ${d.right}`, 0), caption: t('1. İfade hesaplanıyor...') });
        items.push({ node: arrow(0), caption: '' });
        items.push({ node: el('k-pill glow-green', `= ${d.result}`, 0), caption: t('2. Sonuç: {v}', { v: d.result }) });
        items.push({ node: el('k-pill', d.explain, 0), caption: d.explain });
        break;

      case 'fstring-merge':
        items.push({ node: el('k-box', `<div class="k-tag">${d.varName}</div><div class="k-val">${d.varVal}</div>`, 0), caption: t('1. Değişken değeri okunur.') });
        items.push({ node: arrow(0), caption: '' });
        items.push({ node: el('k-pill glow-purple', d.template, 0), caption: t('2. Süslü parantez içine yerleştirilir.') });
        items.push({ node: arrow(0), caption: '' });
        items.push({ node: el('k-pill glow-green', d.result, 0), caption: t('3. Nihai metin: {v}', { v: d.result }) });
        break;

      case 'branch-if':
        items.push({ node: el('k-pill', d.value, 0), caption: t('1. Değer kontrol edilir.') });
        items.push({ node: arrow(0), caption: '' });
        items.push({ node: el('k-pill glow-purple', `${d.condition} ?`, 0), caption: t('2. Koşul sınanır: {v}', { v: d.condition }) });
        items.push({ node: arrow(0), caption: '' });
        items.push({ node: el('k-pill glow-green', `True: ${d.trueText}`, 0), caption: t('Doğruysa: {v}', { v: d.trueText }) });
        items.push({ node: el('k-pill glow-red', `False: ${d.falseText}`, 0), caption: t('Yanlışsa: {v}', { v: d.falseText }) });
        break;

      case 'loop-track':
      case 'while-cycle':
        d.forEach((item, i) => {
          const label = item.step ? `${item.step}: ${item.val}` : `${item.cond} → ${item.out}`;
          const isLast = i === d.length - 1;
          items.push({
            node: el(`k-pill ${isLast ? 'glow-green' : ''}`, label, 0),
            caption: t('Adım {n}: {label}', { n: i + 1, label }),
          });
        });
        break;

      case 'list-train':
        d.forEach((item) => {
          items.push({
            node: el('k-box', `<div class="k-tag">${t('indeks [{n}]', { n: item.idx })}</div><div class="k-val">${item.val}</div>`, 0),
            caption: t('Listenin {n}. indeksinde {v} var.', { n: item.idx, v: item.val }),
          });
        });
        break;

      case 'dict-map':
        d.forEach((item) => {
          items.push({
            node: el('k-box', `<div class="k-tag">${t('Anahtar: {v}', { v: item.key })}</div><div class="k-val">${item.val}</div>`, 0),
            caption: t('{key} anahtarı {value} değerine eşleşir.', { key: item.key, value: item.val }),
          });
        });
        break;

      case 'func-machine':
        items.push({ node: el('k-pill', t('Girdi: {v}', { v: d.input }), 0), caption: t('1. Parametre fonksiyona girer.') });
        items.push({ node: arrow(0), caption: '' });
        items.push({ node: el('k-pill glow-purple', d.fnName, 0), caption: t('2. Fonksiyon gövdesi çalışır.') });
        items.push({ node: arrow(0), caption: '' });
        items.push({ node: el('k-pill glow-green', t('Çıktı: {v}', { v: d.output }), 0), caption: t('3. return sonucu: {v}', { v: d.output }) });
        break;

      case 'try-shield':
        items.push({ node: el('k-pill glow-red', `${d.risky} (${d.error})`, 0), caption: t('1. try bloğunda hata oluştu.') });
        items.push({ node: arrow(0), caption: '' });
        items.push({ node: el('k-pill glow-green', d.catch, 0), caption: t('2. except bloğu çökmeyi önledi!') });
        break;

      case 'list-comp':
        items.push({ node: el('k-pill', d.src, 0), caption: t('1. Kaynak liste taranır.') });
        items.push({ node: arrow(0), caption: '' });
        items.push({ node: el('k-pill glow-purple', d.rule, 0), caption: t('2. Kural ve filtre uygulanır.') });
        items.push({ node: arrow(0), caption: '' });
        items.push({ node: el('k-pill glow-green', d.result, 0), caption: t('3. Yeni liste: {v}', { v: d.result }) });
        break;

      case 'oop-factory':
        items.push({ node: el('k-pill glow-purple', t('Kalıp: {v}', { v: d.blueprint }), 0), caption: t('1. Sınıf kalıbı tanımlanır.') });
        items.push({ node: arrow(0), caption: '' });
        items.push({ node: el('k-box', `<div class="k-tag">${t('Nesne {n}', { n: 1 })}</div><div class="k-val">${d.obj1}</div>`, 0), caption: t('2. İlk nesne üretildi.') });
        items.push({ node: el('k-box', `<div class="k-tag">${t('Nesne {n}', { n: 2 })}</div><div class="k-val">${d.obj2}</div>`, 0), caption: t('3. İkinci nesne üretildi.') });
        break;
    }

    return items;
  }

  function stopAutoPlay() {
    if (playTimer) clearInterval(playTimer);
    playTimer = null;
    isPlaying = false;
    if (onPlayStateChange) onPlayStateChange(false);
  }

  function updateTimeline() {
    if (!activeTimeline || !currentSteps.length) return;
    const pct = Math.round((visibleCount / currentSteps.length) * 100);
    activeTimeline.style.width = `${pct}%`;
  }

  function advanceOne() {
    if (!activeStage || !activeLesson) return;
    if (!currentSteps.length || visibleCount >= currentSteps.length) {
      currentSteps = buildStageItems(activeLesson);
      visibleCount = 0;
      activeStage.innerHTML = '';
    }
    while (visibleCount < currentSteps.length) {
      const item = currentSteps[visibleCount];
      activeStage.querySelectorAll('.k-active-step').forEach((n) => n.classList.remove('k-active-step'));
      if (item.caption) item.node.classList.add('k-active-step');
      activeStage.appendChild(item.node);
      visibleCount++;
      updateTimeline();
      if (item.caption) {
        if (activeCaption) activeCaption.textContent = item.caption;
        break;
      }
    }
  }

  function startAutoPlay() {
    stopAutoPlay();
    if (prefersReducedMotion()) {
      while (visibleCount < currentSteps.length) advanceOne();
      return;
    }
    isPlaying = true;
    if (onPlayStateChange) onPlayStateChange(true);
    if (visibleCount === 0) advanceOne();
    playTimer = setInterval(() => {
      if (visibleCount >= currentSteps.length) {
        // Brief pause on full frame, then loop cleanly like an explainer video
        currentSteps = buildStageItems(activeLesson);
        visibleCount = 0;
        activeStage.innerHTML = '';
        updateTimeline();
      }
      advanceOne();
    }, 1250);
  }

  function renderStage(stage, lesson, captionEl, timelineEl, playCb) {
    activeStage = stage;
    activeLesson = lesson;
    activeCaption = captionEl;
    activeTimeline = timelineEl || document.getElementById('stage-timeline-fill');
    if (playCb) onPlayStateChange = playCb;

    currentSteps = buildStageItems(lesson);
    visibleCount = 0;
    stage.innerHTML = '';
    updateTimeline();
    startAutoPlay();
  }

  function stepStage(stage, lesson, captionEl) {
    stopAutoPlay();
    activeStage = stage;
    activeLesson = lesson;
    activeCaption = captionEl;
    advanceOne();
  }

  function togglePlay() {
    if (isPlaying) {
      stopAutoPlay();
      return false;
    }
    startAutoPlay();
    return true;
  }

  function flyCoinsToHUD(fromEl, toEl, count = 6) {
    if (prefersReducedMotion()) return;
    const fx = document.getElementById('fx-layer');
    if (!fromEl || !toEl || !fx) return;
    const fromRect = fromEl.getBoundingClientRect();
    const toRect = toEl.getBoundingClientRect();
    if (!toRect.width) return; // the XP card is hidden on short windows

    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const coin = document.createElement('div');
        coin.className = 'flying-coin';
        coin.innerHTML = Icons.svg('gem', 18);
        const startX = fromRect.left + fromRect.width / 2 + (Math.random() * 40 - 20);
        const startY = fromRect.top + fromRect.height / 2;
        coin.style.left = `${startX}px`;
        coin.style.top = `${startY}px`;
        fx.appendChild(coin);

        requestAnimationFrame(() => {
          const dx = toRect.left + toRect.width / 2 - startX;
          const dy = toRect.top + toRect.height / 2 - startY;
          coin.style.transform = `translate(${dx}px, ${dy}px) scale(0.5)`;
          coin.style.opacity = '0.2';
        });

        SoundFX.coin();
        setTimeout(() => coin.remove(), 780);
      }, i * 80);
    }
  }

  function launchConfetti() {
    if (prefersReducedMotion()) return;
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#39c98a', '#2cc7e8', '#e5b968', '#4d86f7', '#f27777'];
    const particles = Array.from({ length: 70 }, () => ({
      x: canvas.width * (0.3 + Math.random() * 0.4),
      y: canvas.height * 0.6,
      vx: (Math.random() - 0.5) * 14,
      vy: -(Math.random() * 12 + 6),
      size: Math.random() * 7 + 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI,
    }));

    function frame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.38;
        p.rot += 0.12;
        if (p.y < canvas.height + 20) {
          alive = true;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
          ctx.restore();
        }
      });
      if (alive) requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    requestAnimationFrame(frame);
  }

  function showToast(message, variant = 'gold', iconName = 'trophy') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast toast-${variant}`;
    toast.innerHTML = `${Icons.svg(iconName, 18)}<span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('toast-leaving');
      setTimeout(() => toast.remove(), 220);
    }, 3400);
  }

  // Küçük parçacık patlaması (doğru cevap) ve yükselen yazı (+XP).
  function burst(element, count = 14) {
    if (prefersReducedMotion() || !element) return;
    const rect = element.getBoundingClientRect();
    const colors = ['var(--accent-primary)', 'var(--accent-blue)', 'var(--accent-success)', 'var(--accent-warning)'];
    for (let i = 0; i < count; i += 1) {
      const dot = document.createElement('span');
      dot.className = 'burst-dot';
      const angle = (Math.PI * 2 * i) / count;
      const distance = 40 + Math.random() * 50;
      dot.style.left = `${rect.left + rect.width / 2}px`;
      dot.style.top = `${rect.top + Math.min(rect.height / 2, 60)}px`;
      dot.style.background = colors[i % colors.length];
      dot.style.setProperty('--dx', `${Math.cos(angle) * distance}px`);
      dot.style.setProperty('--dy', `${Math.sin(angle) * distance}px`);
      document.body.appendChild(dot);
      setTimeout(() => dot.remove(), 700);
    }
  }

  function floatText(element, text) {
    if (prefersReducedMotion() || !element) return;
    const rect = element.getBoundingClientRect();
    if (!rect.width) return;
    const label = document.createElement('span');
    label.className = 'float-text';
    label.textContent = text;
    label.style.left = `${rect.left + rect.width / 2 - 20}px`;
    label.style.top = `${rect.top}px`;
    document.body.appendChild(label);
    setTimeout(() => label.remove(), 1050);
  }

  return { renderStage, stepStage, togglePlay, stopAutoPlay, flyCoinsToHUD, launchConfetti, showToast, burst, floatText };
})();
