// Yıkıcı eylemler için "basılı tut" onayı: fare/dokunma ya da Enter/Space ms boyunca basılı kalınca onConfirm çalışır.
// Yarıda bırakılırsa hiçbir şey olmaz. Klasik betik; saf mantık node testleri için module.exports ile de verilir.
(function attachHold(root) {
  const holdProgress = (elapsed, ms) => (ms > 0 ? Math.min(1, Math.max(0, elapsed / ms)) : 1);
  const isHoldKey = (key) => key === 'Enter' || key === ' ';
  const tx = (text, vars) => (typeof root.t === 'function' ? root.t(text, vars) : text.replace('{n}', vars?.n));

  // Yükleniyor durumu: genişlik kilitlenir, metin kalır, başa dönen ikon gelir (styles.css .is-loading).
  function setLoading(button, on) {
    if (on) button.style.minWidth = `${button.offsetWidth}px`;
    else button.style.minWidth = '';
    button.classList.toggle('is-loading', on);
    if (on) button.setAttribute('aria-busy', 'true');
    else button.removeAttribute('aria-busy');
  }

  let hintSeq = 0;
  function holdToConfirm(button, { ms = 3000, onConfirm } = {}) {
    const hint = document.createElement('span');
    hint.id = `pq-hold-hint-${(hintSeq += 1)}`;
    hint.hidden = true; // gizli ama aria-describedby ile okunur; adın parçası olmaz
    hint.textContent = tx('Onaylamak için {n} saniye basılı tutun', { n: Math.round(ms / 1000) });
    button.appendChild(hint);
    button.setAttribute('aria-describedby', hint.id);
    button.classList.add('hold-btn');

    let start = 0;
    let frame = 0;
    let timer = 0;
    let busy = false;
    const paint = (value) => button.style.setProperty('--hold-progress', String(value));
    const stop = () => {
      clearTimeout(timer);
      root.cancelAnimationFrame?.(frame);
      start = 0;
      paint(0);
      button.classList.remove('is-holding');
    };
    const tick = () => {
      if (!start) return;
      paint(holdProgress(performance.now() - start, ms));
      frame = root.requestAnimationFrame(tick);
    };
    const finish = async () => {
      stop();
      if (!button.isConnected) return; // basılı tutarken düğme yeniden çizildiyse onay sayılmaz
      busy = true;
      setLoading(button, true);
      try { await onConfirm?.(); } finally {
        busy = false;
        if (button.isConnected) setLoading(button, false);
      }
    };
    const begin = () => {
      if (start || busy || button.disabled) return;
      start = performance.now();
      button.classList.add('is-holding');
      // Onay zamanlayıcıdan gelir; arka planda kısılan animasyon karesine bağlı değil.
      timer = setTimeout(finish, ms);
      frame = root.requestAnimationFrame(tick);
    };

    // Erken bırakınca görünür ipucu: fareyle tıklayan da basılı tutması gerektiğini görür.
    const release = () => {
      if (start) (typeof Animator !== 'undefined' ? Animator : null)?.showToast(hint.textContent, 'info', 'info');
      stop();
    };
    button.addEventListener('pointerdown', (event) => { if (event.button === 0) begin(); });
    button.addEventListener('pointerup', release);
    ['pointerleave', 'pointercancel', 'blur'].forEach((type) => button.addEventListener(type, stop));
    button.addEventListener('keydown', (event) => {
      if (!isHoldKey(event.key)) return;
      event.preventDefault(); // Enter/Space tıklama üretmesin
      if (!event.repeat) begin();
    });
    button.addEventListener('keyup', (event) => {
      if (!isHoldKey(event.key)) return;
      event.preventDefault();
      release();
    });
    button.addEventListener('contextmenu', (event) => event.preventDefault()); // dokunmatik uzun basış menüsü açmasın
    return button;
  }

  const api = { holdToConfirm, holdProgress, isHoldKey, setLoading };
  root.PyQuestHold = api;
  if (typeof module !== 'undefined') module.exports = api;
})(globalThis);
