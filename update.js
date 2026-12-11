// Güncelleme arayüzü: kenar çubuğu bildirimi, ayrıntı penceresi ve Ayarlar > Hakkında satırı. İşi updater.js yapar.
(function attachUpdate(root) {
  const START_DELAY = 30_000;
  const HOUR = 3_600_000;
  const CHECK_EVERY = 4 * HOUR;
  const LATER = 24 * HOUR;
  const STORE = 'pyquest-update'; // 'pyquest_' ile başlamaz: yedeğe girmez, sıfırlama silmez

  const within = (elapsed, limit) => elapsed >= 0 && elapsed < limit; // saat geri alınırsa kayıt geçersiz sayılır
  const shouldAutoCheck = (saved, now) => !within(now - saved.upToDateAt, CHECK_EVERY);
  const isSnoozed = (saved, version, now) => saved.laterVersion === version && within(now - saved.laterAt, LATER);

  if (typeof module === 'object' && module.exports) module.exports = { shouldAutoCheck, isSnoozed };
  const api = root.pyquestAPI?.update;
  if (!api) return;

  const { el, modal } = root.PyQuestUI;
  const pill = document.getElementById('update-pill');
  const pillText = document.getElementById('update-pill-text');
  let state = { status: 'idle', current: '' };
  let dialog = null; // { draw } açık ayrıntı penceresi
  let row = null; // { draw } Ayarlar satırı
  let announced = '';

  const load = () => {
    try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (_) { return {}; }
  };
  const save = (change) => {
    try { localStorage.setItem(STORE, JSON.stringify({ ...load(), ...change })); } catch (_) { /* yalnız hatırlatma ayarı */ }
  };

  const REASONS = {
    offline: 'Bağlantı kurulamadı ya da kesildi. İnternetini denetleyip yeniden dene.',
    server: 'Güncelleme sunucusundan yanıt alınamadı. Daha sonra yeniden dene.',
    invalid: 'Güncelleme doğrulanamadı, bu yüzden kurulmayacak. Daha sonra yeniden dene.',
    disk: 'Diskte yeterli yer yok. Yer açıp yeniden dene.',
  };

  function describe() {
    switch (state.status) {
      case 'unsupported': return t('Bu kopya kendini güncelleyemez. Yeni sürümü GitHub’daki kurulum dosyasıyla kur.');
      case 'checking': return t('Güncelleme denetleniyor…');
      case 'none': return t('PyQuest güncel.');
      case 'available': return t('Yeni sürüm var: {v}', { v: state.version });
      case 'downloading': return t('{v} indiriliyor: %{p}', { v: state.version, p: state.percent });
      case 'ready': return t('{v} kurulmaya hazır.', { v: state.version });
      case 'installing': return t('PyQuest kapanıyor; güncelleme kurulunca yeniden açılacak.');
      case 'error': return t(REASONS[state.reason] || REASONS.server);
      default: return t('Yeni sürümler GitHub’dan denetlenir.');
    }
  }

  // Notlar GitHub'dan HTML olarak gelir. Belge çalıştırılmaz; yalnız düz metni alınıp yeniden kurulur.
  function notesView(html) {
    const box = el('div', 'update-notes');
    box.tabIndex = 0;
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', t('Sürüm notları'));
    let list = null;
    new DOMParser().parseFromString(html, 'text/html').body.querySelectorAll('h1,h2,h3,h4,p,li').forEach((node) => {
      const text = node.textContent.trim();
      if (!text || node.parentElement.closest('li')) return;
      if (node.tagName === 'LI') {
        list = list || box.appendChild(el('ul'));
        list.appendChild(el('li', '', text));
        return;
      }
      list = null;
      box.appendChild(el(node.tagName === 'P' ? 'p' : 'h4', '', text));
    });
    if (!box.childElementCount) box.appendChild(el('p', '', t('Bu sürüm için not yok.')));
    return box;
  }

  function button(label, kind, onClick) {
    const node = el('button', `duo-btn small-btn ${kind}`, label);
    node.type = 'button';
    node.addEventListener('click', onClick);
    return node;
  }

  async function install(message) {
    const refuse = () => { message.textContent = t('Önce çalışan kodun bitmesini bekle ya da onu durdur.'); };
    if (await api.isBusy()) return refuse(); // kurulamayacaksa sınav ve savaş bırakılmaz
    // Süren sınav ya da patron savaşı varsa önce kendi onayı sorulur.
    if (!canLeaveExam(() => install(message)) || (await root.PyQuestBosses?.leaveBattle?.()) === false) return;
    if ((await api.install()) === 'busy') refuse();
  }

  function openDetails() {
    if (dialog || !state.version) return;
    const body = el('div', 'update-body');
    const versions = el('dl', 'update-versions');
    const notes = el('div');
    const message = el('p', 'update-message');
    message.setAttribute('role', 'status');
    const track = el('div', 'lesson-progress-track');
    track.setAttribute('role', 'progressbar');
    track.setAttribute('aria-label', t('İndirme'));
    track.setAttribute('aria-valuemin', '0');
    track.setAttribute('aria-valuemax', '100');
    const fill = track.appendChild(el('div', 'lesson-progress-fill'));
    const amount = el('p', 'update-amount');
    const bar = el('div', 'pq-modal-actions');
    body.append(versions, notes, message, track, amount, bar);
    const close = () => body.closest('dialog')?.dispatchEvent(new Event('cancel', { cancelable: true }));
    const later = () => {
      save({ laterVersion: state.version, laterAt: Date.now() });
      close();
      drawPill();
    };
    let drawn = '';
    let shown = null;

    const draw = () => {
      const downloading = state.status === 'downloading';
      track.hidden = amount.hidden = !downloading;
      if (downloading) {
        const mb = (bytes) => (bytes / 1_048_576).toLocaleString(LOCALE, { maximumFractionDigits: 1 });
        fill.style.width = `${state.percent}%`;
        track.setAttribute('aria-valuenow', String(state.percent));
        amount.textContent = t('%{p}', { p: state.percent }) + (state.total ? ` · ${mb(state.transferred)} / ${mb(state.total)} MB` : '');
      }
      if (state.version && shown !== `${state.version}${state.notes}`) {
        shown = `${state.version}${state.notes}`;
        versions.replaceChildren(
          el('dt', '', t('Yüklü sürüm')), el('dd', '', state.current),
          el('dt', '', t('Yeni sürüm')), el('dd', '', state.version),
        );
        notes.replaceChildren(notesView(state.notes || ''));
      }
      if (drawn === state.status) return; // ilerleme gelirken düğmeler yeniden kurulmaz, odak kaybolmaz
      const hadFocus = drawn && (bar.contains(document.activeElement) || document.activeElement === document.body);
      drawn = state.status;
      message.textContent = {
        available: t('İndirme arka planda sürer; bu sırada çalışmaya devam edebilirsin.'),
        downloading: t('Bu pencereyi kapatabilirsin, indirme sürer.'),
        ready: t('İndirildi ve doğrulandı. PyQuest kapanır, güncellenir ve yeniden açılır; bir dakika kadar sürebilir. İlerlemen korunur.'),
      }[state.status] || describe();
      message.classList.toggle('status-warn', state.status === 'error');
      const start = () => {
        save({ laterVersion: '' }); // indirmeyi isteyen, sonucunu da görmeli
        api.download();
      };
      bar.replaceChildren(...({
        available: () => [button(t('Daha sonra hatırlat'), 'duo-ghost', later), button(t('İndir'), 'duo-cyan', start)],
        downloading: () => [button(t('Arka planda sürdür'), 'duo-ghost', close)],
        ready: () => [button(t('Daha sonra hatırlat'), 'duo-ghost', later), button(t('Yeniden başlat ve kur'), 'duo-cyan', () => install(message))],
        error: () => [button(t('Kapat'), 'duo-ghost', close), button(t('Yeniden dene'), 'duo-cyan', start)],
        installing: () => [],
      }[state.status] || (() => [button(t('Kapat'), 'duo-ghost', close)]))());
      if (hadFocus) bar.querySelector('button:last-child')?.focus();
    };
    dialog = { draw };
    draw();
    modal({ title: t('PyQuest güncellemesi'), body, className: 'update-modal' }).then(() => { dialog = null; });
    bar.querySelector('button:last-child')?.focus();
  }

  function drawPill() {
    const wanted = ['available', 'downloading', 'ready'].includes(state.status) || (state.status === 'error' && state.step === 'download');
    pill.hidden = !wanted || (state.status !== 'downloading' && isSnoozed(load(), state.version, Date.now()));
    if (pill.hidden) return;
    pillText.textContent = {
      available: t('Güncelleme var: {v}', { v: state.version }),
      downloading: t('İndiriliyor: %{p}', { p: state.percent }),
      ready: t('Güncelleme hazır'),
      error: t('Güncelleme indirilemedi'),
    }[state.status];
    pill.title = pillText.textContent;
    pill.setAttribute('aria-label', pillText.textContent);
  }

  function settingsRow() {
    const caption = el('span', 'set-row-caption');
    caption.setAttribute('role', 'status');
    const action = button('', 'duo-ghost', () => (state.version ? openDetails() : check(true)));
    const draw = () => {
      caption.textContent = describe();
      caption.classList.toggle('status-warn', state.status === 'error');
      action.textContent = state.version ? t('Ayrıntılar') : t('Güncellemeleri denetle');
      action.hidden = state.status === 'unsupported';
      action.disabled = state.status === 'checking';
    };
    row = { draw };
    draw();
    return settingRow(t('Güncelleme'), caption, action);
  }

  function apply(next) {
    state = next;
    drawPill();
    dialog?.draw();
    row?.draw();
  }

  async function check(manual) {
    apply(await api.check());
    if (state.status === 'none') save({ upToDateAt: Date.now() });
    if (state.status !== 'available') return;
    if (manual) openDetails();
    else if (!pill.hidden && announced !== state.version) {
      announced = state.version;
      Animator.showToast(t('Yeni sürüm var: {v}', { v: state.version }), 'info', 'download');
    }
  }

  const autoCheck = () => {
    if (['idle', 'none', 'error'].includes(state.status) && !state.version && shouldAutoCheck(load(), Date.now())) check(false);
    else drawPill(); // erteleme süresi dolmuş olabilir
  };

  pill.addEventListener('click', openDetails);
  api.onState(apply);
  api.get().then((current) => { if (state.status === 'idle') apply(current); }).catch(() => {});
  setTimeout(autoCheck, START_DELAY);
  setInterval(autoCheck, HOUR);

  root.PyQuestUpdate = { settingsRow, openDetails };
})(globalThis);
