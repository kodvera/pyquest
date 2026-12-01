// Ortak arayüz parçaları: modal, onay penceresi, boş durum, yükleniyor iskeleti.
// Mağaza, profil, görevler, oyunlar ve patron savaşları aynı pencereleri kullanır.
(function attachUI(root) {
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  const tx = (text, vars) => (typeof root.t === 'function' ? root.t(text, vars) : text);

  // modal({ title, body: Node|string, actions: [{ label, kind: 'primary'|'ghost'|'danger', value, onClick }], className, dismissible })
  // Promise döner: tıklanan eylemin value değeri, kapatılırsa null.
  function modal({ title, body, actions = [], className = '', dismissible = true } = {}) {
    return new Promise((resolve) => {
      const dialog = el('dialog', `pq-modal ${className}`.trim());
      dialog.setAttribute('aria-labelledby', 'pq-modal-title');
      const card = el('div', 'pq-modal-card');
      if (title) card.appendChild(el('h3', 'pq-modal-title', title)).id = 'pq-modal-title';
      if (body) {
        const content = el('div', 'pq-modal-body');
        if (typeof body === 'string') content.appendChild(el('p', '', body));
        else content.appendChild(body);
        card.appendChild(content);
      }
      const bar = el('div', 'pq-modal-actions');
      let done = false;
      const close = (value) => {
        if (done) return;
        done = true;
        dialog.close();
        dialog.remove();
        resolve(value);
      };
      actions.forEach((action) => {
        const kind = action.kind === 'primary' ? 'duo-cyan' : action.kind === 'danger' ? 'duo-ghost danger-action' : 'duo-ghost';
        const button = el('button', `duo-btn small-btn ${kind}`, action.label);
        button.type = 'button';
        button.addEventListener('click', async () => {
          if (action.onClick && (await action.onClick()) === false) return;
          close(action.value ?? action.label);
        });
        bar.appendChild(button);
      });
      if (actions.length) card.appendChild(bar);
      dialog.appendChild(card);
      dialog.addEventListener('cancel', (event) => {
        event.preventDefault();
        if (dismissible) close(null);
      });
      if (dismissible) dialog.addEventListener('click', (event) => { if (event.target === dialog) close(null); });
      document.body.appendChild(dialog);
      dialog.showModal();
      (bar.querySelector('.duo-cyan') || bar.querySelector('button') || card).focus?.();
    });
  }

  // Evet/Hayır onayı; true/false döner.
  async function confirm({ title, message, confirmLabel = tx('Onayla'), cancelLabel = tx('Vazgeç'), danger = false } = {}) {
    const value = await modal({
      title,
      body: message,
      actions: [
        { label: cancelLabel, kind: 'ghost', value: false },
        { label: confirmLabel, kind: danger ? 'danger' : 'primary', value: true },
      ],
    });
    return value === true;
  }

  function emptyState({ icon = '✨', title, text, actionLabel, onAction } = {}) {
    const box = el('div', 'pq-empty');
    box.appendChild(el('div', 'pq-empty-icon', icon)).setAttribute('aria-hidden', 'true');
    if (title) box.appendChild(el('h3', '', title));
    if (text) box.appendChild(el('p', '', text));
    if (actionLabel && onAction) {
      const button = el('button', 'duo-btn duo-cyan small-btn', actionLabel);
      button.type = 'button';
      button.addEventListener('click', onAction);
      box.appendChild(button);
    }
    return box;
  }

  function skeleton(rows = 3) {
    const box = el('div', 'pq-skeleton');
    box.setAttribute('aria-busy', 'true');
    box.setAttribute('aria-label', tx('Yükleniyor'));
    for (let i = 0; i < rows; i += 1) box.appendChild(el('div', 'pq-skeleton-row'));
    return box;
  }

  const reducedMotion = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    || document.documentElement.classList.contains('reduce-motion');

  root.PyQuestUI = { el, modal, confirm, emptyState, skeleton, reducedMotion };
})(globalThis);
