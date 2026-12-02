// Mağaza: PyCoin ile kozmetik eşya satın alma, kuşanma, ayrıntı penceresi, Günün Fırsatı ve Sürpriz Sandık.
// Saf mantık (fırsat, indirim, geri sayım, sandık, düğme durumu, kilit, önizleme) node'da test edilir; çizim yalnızca tarayıcıda.
if (typeof EN === 'object') Object.assign(EN, {
  'Mağaza yükleniyor': 'Shop is loading',
  'PyCoin bakiyen': 'Your PyCoin balance',
  'PyCoin nasıl kazanılır?': 'How do I earn PyCoin?',
  'Kazandığın her XP = 1 PyCoin. Günlük görevler, başarımlar ve patron zaferleri ekstra PyCoin verir.': 'Every XP you earn = 1 PyCoin. Daily quests, achievements and boss wins give extra PyCoin.',
  'Toplam kazanılan: {n}': 'Total earned: {n}',
  'Tümü': 'All', 'Avatarlar': 'Avatars', 'Çerçeveler': 'Frames', 'Unvanlar': 'Titles', 'Temalar': 'Themes', 'Rozetler': 'Badges',
  'Kategori': 'Category',
  'Sıradan': 'Common', 'Nadir': 'Rare', 'Destansı': 'Epic', 'Efsanevi': 'Legendary',
  'Satın al': 'Buy', 'Sahipsin': 'Owned', 'Kuşan': 'Equip', 'Kuşanıldı': 'Equipped',
  '{n}. seviyede açılır': 'Unlocks at level {n}', 'Görev ödülü': 'Quest reward', 'Lig ödülü': 'League reward', 'Satılık değil': 'Not for sale',
  'Günlük görevlerden kazanılır.': 'Earned from daily quests.',
  'Seviye atladıkça ücretsiz açılır.': 'Unlocks for free as you level up.',
  '{n} PyCoin daha lazım': '{n} more PyCoin needed',
  '{name} satın al, {n} PyCoin': 'Buy {name} for {n} PyCoin',
  '{name} kuşan': 'Equip {name}',
  '{name} ayrıntıları': '{name} details',
  '{name} artık senin!': '{name} is yours!',
  '{name} kuşanıldı.': '{name} equipped.',
  'Satın alma başarısız oldu.': 'Purchase failed.',
  'Satın almayı onayla': 'Confirm purchase',
  '„{name}“ eşyasını {n} PyCoin\'e almak istiyor musun? Kalan bakiye: {m}': 'Buy “{name}” for {n} PyCoin? Remaining balance: {m}',
  'Vazgeç': 'Cancel',
  'Bu eşya zaten sende.': 'You already own this item.',
  'Yeterli PyCoin yok: {n} PyCoin daha lazım.': 'Not enough PyCoin: you need {n} more.',
  'Fiyat az önce değişti. Lütfen yeniden dene.': 'The price just changed. Please try again.',
  'Günün Fırsatı': 'Deal of the Day',
  '%{n} indirim': '{n}% off',
  'Yenilenmesine': 'Refreshes in',
  'Eski fiyat {n}': 'Old price {n}',
  'Sürpriz Sandık': 'Surprise Chest',
  'Sahip olmadığın satılık eşyalardan biri çıkar. Aynı eşya asla iki kez düşmez.': 'You get one of the shop items you do not own yet. The same item never drops twice.',
  'Olasılıklar': 'Odds',
  'Sandığı aç': 'Open chest',
  'Sandığı aç, {n} PyCoin': 'Open the chest for {n} PyCoin',
  'Sandığı açmak istiyor musun?': 'Open the chest?',
  'Sandık {n} PyCoin. Kalan bakiye: {m}': 'The chest costs {n} PyCoin. Remaining balance: {m}',
  'Bütün satılık eşyalar sende. Sandık kapalı.': 'You own every shop item. The chest is closed.',
  'Sandık açılıyor…': 'Opening the chest…',
  'Sandıktan {name} çıktı!': '{name} came out of the chest!',
  'Kapat': 'Close',
  'Dene': 'Try',
  'Tema 8 saniye önizleniyor.': 'Previewing the theme for 8 seconds.',
  'Kaynak': 'Source', 'Durum': 'Status', 'Fiyat': 'Price', 'Nadirlik': 'Rarity',
  'Mağaza': 'Shop', 'Seviye ödülü': 'Level reward', 'Başlangıç eşyası': 'Starter item', 'Sandık': 'Chest',
  'Satın alınabilir': 'Available to buy', 'Ücretsiz açık': 'Unlocked for free',
  'Bu kategoride henüz eşya yok.': 'No items in this category yet.',
  'Başka bir kategoriye göz at.': 'Take a look at another category.',
  'Tümünü göster': 'Show all',
  'Öğrenci': 'Student',
});

(function attachShop(root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PyQuestShop = api;
})(globalThis, (root) => {
  const DEAL_PERCENT = 30;
  const CHEST_PRICE = 250;
  const TRIAL_MS = 8000;
  const RARITIES = ['common', 'rare', 'epic', 'legendary'];
  const CHEST_WEIGHTS = { common: 60, rare: 25, epic: 12, legendary: 3 };
  const RARITY_LABELS = { common: 'Sıradan', rare: 'Nadir', epic: 'Destansı', legendary: 'Efsanevi' };
  const SOURCE_LABELS = { shop: 'Mağaza', level: 'Seviye ödülü', quest: 'Görev ödülü', league: 'Lig ödülü', default: 'Başlangıç eşyası' };

  // ---------- Saf mantık ----------
  const isForSale = (item) => !!item && item.source === 'shop' && Number(item.price) > 0;
  const rarityOf = (item) => (RARITIES.includes(item?.rarity) ? item.rarity : 'common');

  function dateKey(date = new Date()) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }

  // FNV-1a: aynı gün anahtarı hep aynı sayıyı verir.
  function hashString(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i += 1) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  // Sahiplikten bağımsız: gün içinde satın alınsa da fırsat değişmez.
  function dailyDeal(items, date = new Date()) {
    const pool = (items || []).filter(isForSale).sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    return pool.length ? pool[hashString(dateKey(date)) % pool.length] : null;
  }

  // Fırsat yerel gece yarısı değişir.
  function msUntilNextDay(now = new Date()) {
    return Math.max(0, new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now);
  }

  function formatCountdown(ms) {
    const s = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
    return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((v) => String(v).padStart(2, '0')).join(':');
  }

  function discountedPrice(price, percent = DEAL_PERCENT) {
    const p = Math.max(0, Math.floor(Number(price) || 0));
    return Math.max(p > 0 ? 1 : 0, Math.round((p * (100 - percent)) / 100));
  }

  function priceOf(item, deal) {
    return deal && item && deal.id === item.id ? discountedPrice(item.price) : Math.floor(Number(item?.price) || 0);
  }

  // Satın alma teklifi: fiyat yalnızca katalog + fırsattan hesaplanır.
  function purchaseQuote(item, deal, coins) {
    const price = priceOf(item, deal);
    const balance = Math.max(0, Math.floor(Number(coins) || 0));
    return { price, remaining: balance - price, ok: isForSale(item) && balance >= price };
  }

  // Aynı anda tek satın alma / sandık işlemi: meşgulken gelen çağrı hiçbir şey yapmadan false döner.
  function createLock() {
    let busy = false;
    return {
      get busy() { return busy; },
      async run(task) {
        if (busy) return false;
        busy = true;
        try { await task(); return true; } finally { busy = false; }
      },
    };
  }

  function chestPool(items, owns) {
    return (items || []).filter((item) => isForSale(item) && !owns(item.id));
  }

  // Yalnızca havuzda bulunan nadirlikler arasında normalize edilir; toplam 100.
  function chestOdds(pool) {
    const present = RARITIES.filter((r) => pool.some((item) => (item.rarity || 'common') === r));
    const total = present.reduce((sum, r) => sum + CHEST_WEIGHTS[r], 0);
    return present.map((r) => ({ rarity: r, percent: Math.round((CHEST_WEIGHTS[r] / total) * 1000) / 10 }));
  }

  function pickChest(pool, rng = Math.random) {
    if (!pool || !pool.length) return null;
    const groups = RARITIES.map((r) => ({ r, items: pool.filter((item) => (item.rarity || 'common') === r) })).filter((g) => g.items.length);
    const total = groups.reduce((sum, g) => sum + CHEST_WEIGHTS[g.r], 0);
    let roll = Math.min(Math.max(rng(), 0), 0.999999) * total;
    const group = groups.find((g) => (roll -= CHEST_WEIGHTS[g.r]) < 0) || groups[groups.length - 1];
    return group.items[Math.min(group.items.length - 1, Math.floor(Math.min(Math.max(rng(), 0), 0.999999) * group.items.length))];
  }

  // ctx: { coins, level, owned, equipped, price }. Dönen kind: equipped | equip | buy | short | level | quest | unavailable.
  function buttonState(item, ctx) {
    const unlockLevel = Number(item.unlockLevel) || 0;
    const free = item.source === 'default' || (unlockLevel > 0 && ctx.level >= unlockLevel);
    if (ctx.owned || free) return { kind: ctx.equipped ? 'equipped' : 'equip', free: !ctx.owned };
    if (isForSale(item)) return ctx.coins >= ctx.price ? { kind: 'buy' } : { kind: 'short', missing: ctx.price - ctx.coins };
    if (unlockLevel > 0) return { kind: 'level', level: unlockLevel };
    if (item.source === 'quest') return { kind: 'quest' };
    return { kind: 'unavailable' };
  }

  // Ayrıntı penceresinde ne çizileceği: avatar seçili çerçeveyle, çerçeve mevcut avatarla, unvan ad + rozetle.
  function previewSpec(item, equipped = {}) {
    const avatar = equipped.avatar || 'avatar-python';
    switch (item?.slot) {
      case 'avatar': return { kind: 'avatar', avatar: item.id, frame: equipped.frame || null };
      case 'frame': return { kind: 'avatar', avatar, frame: item.id };
      case 'title': return { kind: 'title', avatar, frame: equipped.frame || null, title: item.id };
      case 'theme': return { kind: 'theme', theme: item.themeId || item.id.replace(/^theme-/, '') };
      case 'badge': return { kind: 'badge', badge: item.id };
      default: return { kind: 'none' };
    }
  }

  const pure = {
    DEAL_PERCENT, CHEST_PRICE, CHEST_WEIGHTS, TRIAL_MS, isForSale, dateKey, dailyDeal, msUntilNextDay, formatCountdown,
    discountedPrice, priceOf, purchaseQuote, createLock, chestPool, chestOdds, pickChest, buttonState, previewSpec,
  };
  if (typeof root.document === 'undefined') return { ...pure, render() {} };

  // ---------- Arayüz ----------
  const FILTERS = [
    { id: 'all', label: 'Tümü' }, { id: 'avatar', label: 'Avatarlar' }, { id: 'frame', label: 'Çerçeveler' },
    { id: 'title', label: 'Unvanlar' }, { id: 'theme', label: 'Temalar' }, { id: 'badge', label: 'Rozetler' },
  ];
  const lock = createLock();
  let filter = 'all';
  let counter = null; // bakiye sayacı: { from, to, start }
  let countdownTimer = null;
  let trial = null; // tema denemesi: { prev, timer }
  let liveEl = null;

  const fmt = (n) => Number(n).toLocaleString(typeof LOCALE === 'string' ? LOCALE : 'tr-TR');
  // Üst düzey `const` ile tanımlanan globaller window üzerinde olmaz; ikisine de bakılır.
  const Eco = () => root.PyQuestEconomy || (typeof PyQuestEconomy !== 'undefined' ? PyQuestEconomy : undefined);
  const Cat = () => root.PyQuestCatalog || (typeof PyQuestCatalog !== 'undefined' ? PyQuestCatalog : undefined);
  const Cosmetics = () => root.PyQuestCosmetics || (typeof PyQuestCosmetics !== 'undefined' ? PyQuestCosmetics : undefined);
  const UI = () => root.PyQuestUI;
  const reducedMotion = () => (UI()?.reducedMotion ? !!UI().reducedMotion() : !!root.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const sfx = (name) => { try { if (typeof SoundFX !== 'undefined') SoundFX[name]?.(); } catch (_) { /* ses yoksa sessiz geç */ } };
  const toast = (text, kind, icon) => { if (typeof Animator !== 'undefined') Animator.showToast?.(text, kind, icon); };
  const level = () => Number(root.PyQuestApp?.level?.()) || 1;
  const nameOf = (item) => Cat()?.nameOf?.(item) || item.name || item.id;
  const descOf = (item) => Cat()?.descOf?.(item) || item.desc || '';
  const themeId = (item) => item.themeId || item.id.replace(/^theme-/, '');
  const shopItems = () => (Cat()?.ITEMS || []).filter((item) => item && item.id && item.slot !== 'effect');
  const profileName = () => (typeof root.getProfileName === 'function' ? root.getProfileName() : t('Öğrenci'));

  function make(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  // 🪙 (Emoji 13) Windows 10 yazı tipinde yok; madeni para CSS ile çizilir (styles.css .pq-coin).
  function coinIcon(extra = '') {
    const el = make('span', `pq-coin ${extra}`.trim());
    el.setAttribute('aria-hidden', 'true');
    return el;
  }

  function announce(text) { if (liveEl) { liveEl.textContent = ''; liveEl.textContent = text; } }

  function isEquipped(item) {
    if (item.slot === 'theme') return (trial ? trial.prev : document.documentElement.dataset.skin) === themeId(item);
    return Eco()?.equipped(item.slot) === item.id;
  }

  function previewOf(item) {
    try {
      const el = Cosmetics()?.preview?.(item);
      if (el instanceof root.HTMLElement) return el;
    } catch (_) { /* önizleme hatası kartı bozmasın */ }
    return make('span', 'shop-glyph', item.glyph && !/^[a-z]/i.test(item.glyph) ? item.glyph : '✦');
  }

  // Ayrıntı penceresi için büyük önizleme (previewSpec'e göre).
  function bigPreview(item) {
    const box = make('div', `shop-detail-stage shop-detail-${item.slot}`);
    box.setAttribute('aria-hidden', 'true');
    const cos = Cosmetics();
    const eco = Eco();
    const spec = previewSpec(item, { avatar: eco?.equipped('avatar'), frame: eco?.equipped('frame') });
    try {
      if (spec.kind === 'avatar' && cos) cos.renderAvatar(box.appendChild(make('div', 'shop-detail-avatar')), { avatar: spec.avatar, frame: spec.frame, size: 112, initial: profileName() });
      else if (spec.kind === 'title' && cos) {
        const id = make('div', 'shop-detail-identity');
        const av = make('div', 'shop-detail-avatar');
        cos.renderAvatar(av, { avatar: spec.avatar, frame: spec.frame, size: 64, initial: profileName() });
        const text = make('div', 'shop-detail-id-text');
        text.append(make('strong', 'shop-detail-username', profileName()), cos.titleBadge(spec.title));
        id.append(av, text);
        box.appendChild(id);
      } else if (spec.kind === 'badge' && cos) box.appendChild(cos.badgeChip(spec.badge));
      else box.appendChild(previewOf(item));
    } catch (_) { box.replaceChildren(previewOf(item)); }
    return box;
  }

  // Bakiye sayacı: satın alma iki olay yayar (harcama + eşya); devam eden animasyon yeniden çizimde sürer.
  function easeAt(c, now) {
    const k = c.start ? Math.min(1, (now - c.start) / 700) : 1;
    return { k, value: Math.round(c.from + (c.to - c.from) * (1 - (1 - k) ** 3)) };
  }
  function animateCount(el, to) {
    const now = performance.now();
    if (!counter || reducedMotion()) counter = { from: to, to, start: 0 };
    else if (counter.to !== to) counter = { from: easeAt(counter, now).value, to, start: now };
    const step = (time) => {
      const { k, value } = easeAt(counter, time);
      el.textContent = fmt(value);
      if (k < 1 && el.isConnected) requestAnimationFrame(step);
    };
    step(now);
  }

  function cardsOf(itemId) {
    return document.querySelectorAll(`#shop-root [data-key="${CSS.escape(itemId)}"], #shop-root [data-key="deal:${CSS.escape(itemId)}"]`);
  }

  function celebrate(item, message, price) {
    sfx('success');
    toast(message, 'gold', 'trophy');
    announce(message);
    if (reducedMotion()) return;
    cardsOf(item.id).forEach((card) => {
      card.classList.add('is-sparkle');
      setTimeout(() => card.classList.remove('is-sparkle'), 1200);
      if (typeof Animator !== 'undefined') Animator.burst?.(card.querySelector('.shop-preview') || card, 16);
    });
    if (price && typeof Animator !== 'undefined') Animator.floatText?.(document.getElementById('shop-balance-amount'), `-${fmt(price)}`);
  }

  function fail(message) {
    toast(message, 'info', 'info');
    announce(message);
  }

  function equipItem(item, free) {
    if (item.slot === 'theme') { endTrial(); root.applyTheme?.(themeId(item)); } // önce tema: equip olayının yeniden çizimi doğru temayı görür
    if (!Eco().equip(item.slot, item.id, free)) return;
    sfx('click');
    announce(t('{name} kuşanıldı.', { name: nameOf(item) }));
  }

  // Satın alma yalnız buradan: eşya ve fiyat katalogdan, fırsat bugünün tarihinden hesaplanır (DOM'dan okunmaz).
  function purchase(itemId) {
    return lock.run(async () => {
      const eco = Eco();
      const item = Cat()?.get?.(itemId);
      if (!eco || !item) { fail(t('Satın alma başarısız oldu.')); return; }
      if (eco.owns(item.id)) { fail(t('Bu eşya zaten sende.')); return; }
      const quote = purchaseQuote(item, dailyDeal(shopItems()), eco.coins());
      if (!quote.ok) {
        fail(isForSale(item) ? t('Yeterli PyCoin yok: {n} PyCoin daha lazım.', { n: fmt(-quote.remaining) }) : t('Satın alma başarısız oldu.'));
        return;
      }
      const yes = await UI().confirm({
        title: t('Satın almayı onayla'),
        message: t('„{name}“ eşyasını {n} PyCoin\'e almak istiyor musun? Kalan bakiye: {m}', { name: nameOf(item), n: fmt(quote.price), m: fmt(quote.remaining) }),
        confirmLabel: t('Satın al'), cancelLabel: t('Vazgeç'),
      });
      if (!yes) return;
      // Onay beklerken gün ya da bakiye değişmiş olabilir: onaylanan fiyattan farklıysa satma.
      const fresh = purchaseQuote(item, dailyDeal(shopItems()), eco.coins());
      if (fresh.price !== quote.price) { fail(t('Fiyat az önce değişti. Lütfen yeniden dene.')); refresh(); return; }
      if (!fresh.ok) { fail(t('Yeterli PyCoin yok: {n} PyCoin daha lazım.', { n: fmt(-fresh.remaining) })); refresh(); return; }
      if (!eco.buy(item.id, fresh.price)) { fail(eco.owns(item.id) ? t('Bu eşya zaten sende.') : t('Satın alma başarısız oldu.')); refresh(); return; }
      celebrate(item, t('{name} artık senin!', { name: nameOf(item) }), fresh.price);
    });
  }

  function openChest() {
    return lock.run(async () => {
      const eco = Eco();
      if (!eco || !chestPool(shopItems(), eco.owns).length) return;
      if (eco.coins() < CHEST_PRICE) { fail(t('Yeterli PyCoin yok: {n} PyCoin daha lazım.', { n: fmt(CHEST_PRICE - eco.coins()) })); return; }
      const yes = await UI().confirm({
        title: t('Sandığı açmak istiyor musun?'),
        message: t('Sandık {n} PyCoin. Kalan bakiye: {m}', { n: fmt(CHEST_PRICE), m: fmt(eco.coins() - CHEST_PRICE) }),
        confirmLabel: t('Sandığı aç'), cancelLabel: t('Vazgeç'),
      });
      if (!yes) return;
      const prize = pickChest(chestPool(shopItems(), eco.owns)); // onaydan sonra yeniden seç: bu arada eşya alınmış olabilir
      if (!prize || !eco.spend(CHEST_PRICE, 'chest')) { fail(t('Satın alma başarısız oldu.')); refresh(); return; }
      eco.grant(prize.id, 'chest');
      await revealChest(prize);
    });
  }

  function chestArt(className) {
    const art = make('div', `shop-chest-art ${className || ''}`.trim());
    art.setAttribute('aria-hidden', 'true');
    art.append(make('span', 'shop-chest-lid'), make('span', 'shop-chest-base'), make('span', 'shop-chest-lock'));
    return art;
  }

  // Sallanma (520ms) -> açılma + nadirlik ışığı -> eşya kartı (ortak ödül sunumu). Reduced-motion'da doğrudan kart.
  function revealChest(prize) {
    const message = t('Sandıktan {name} çıktı!', { name: nameOf(prize) });
    const stage = make('div', `shop-reveal rarity-${rarityOf(prize)}`);
    stage.tabIndex = -1;
    const card = make('div', 'shop-reveal-card');
    const pv = make('div', 'shop-preview');
    pv.setAttribute('aria-hidden', 'true');
    pv.appendChild(previewOf(prize));
    card.append(pv, rarityTag(prize.rarity), make('h4', 'shop-reveal-name', nameOf(prize)), make('p', 'shop-desc', descOf(prize)));
    const status = make('p', 'shop-reveal-msg', t('Sandık açılıyor…'));
    status.setAttribute('role', 'status');
    stage.append(make('div', 'shop-reveal-glow'), chestArt('shop-reveal-chest'), card, status);
    const result = UI().modal({
      title: t('Sürpriz Sandık'), body: stage, className: 'shop-modal shop-reveal-modal',
      actions: [{ label: t('Kapat'), kind: 'ghost', value: null }, { label: t('Kuşan'), kind: 'primary', value: 'equip' }],
    });
    const bar = stage.closest('.pq-modal-card')?.querySelector('.pq-modal-actions');
    let shown = false;
    const finish = () => {
      if (shown) return;
      shown = true;
      stage.classList.remove('is-shaking', 'is-opening');
      stage.classList.add('is-revealed');
      status.textContent = message;
      if (bar) { bar.style.visibility = ''; bar.querySelector('.duo-cyan')?.focus(); }
      celebrate(prize, message);
    };
    if (reducedMotion()) finish();
    else {
      if (bar) bar.style.visibility = 'hidden'; // yer tutar: pencere boyu zıplamaz
      stage.focus();
      stage.classList.add('is-shaking');
      setTimeout(() => { if (!shown) stage.classList.replace('is-shaking', 'is-opening'); }, 520);
      setTimeout(finish, 900);
    }
    return result.then((value) => {
      finish(); // erken kapatılsa da kutlama ve bildirim gelir
      if (value === 'equip') equipItem(prize, false);
    });
  }

  // Tema denemesi: kaydetmeden uygular; 8 sn sonra ya da pencere kapanınca eski tema döner.
  function startTrial(item) {
    if (!root.applyTheme) return;
    if (!trial) trial = { prev: document.documentElement.dataset.skin };
    clearTimeout(trial.timer);
    root.applyTheme(themeId(item), false);
    trial.timer = setTimeout(endTrial, TRIAL_MS);
    announce(t('Tema 8 saniye önizleniyor.'));
  }
  function endTrial() {
    if (!trial) return;
    clearTimeout(trial.timer);
    root.applyTheme?.(trial.prev, false);
    trial = null;
  }

  function statusText(state, ctx) {
    switch (state.kind) {
      case 'equipped': return t('Kuşanıldı');
      case 'equip': return ctx.owned ? t('Sahipsin') : t('Ücretsiz açık');
      case 'buy': return t('Satın alınabilir');
      case 'short': return t('{n} PyCoin daha lazım', { n: fmt(state.missing) });
      case 'level': return t('{n}. seviyede açılır', { n: state.level });
      case 'quest': return t('Günlük görevlerden kazanılır.');
      default: return t('Satılık değil');
    }
  }

  function openDetail(itemId) {
    const eco = Eco();
    const item = Cat()?.get?.(itemId);
    if (!eco || !item || !UI()) return;
    const deal = dailyDeal(shopItems());
    const ctx = contextFor(item, deal, eco);
    const state = buttonState(item, ctx);
    const r = rarityOf(item);
    const body = make('div', `shop-detail rarity-${r}`);
    const info = make('div', 'shop-detail-info');
    const facts = make('dl', 'shop-detail-facts');
    const fact = (label, value) => {
      const row = make('div', 'shop-detail-fact');
      const dd = make('dd');
      if (value instanceof root.Node) dd.appendChild(value); else dd.textContent = value;
      row.append(make('dt', '', label), dd);
      facts.appendChild(row);
    };
    fact(t('Nadirlik'), rarityTag(r));
    fact(t('Kaynak'), t(SOURCE_LABELS[item.source] || 'Mağaza'));
    if (isForSale(item) && !ctx.owned) fact(t('Fiyat'), priceTag(item, deal, false));
    fact(t('Durum'), statusText(state, ctx));
    info.append(make('p', 'shop-detail-desc', descOf(item)), facts);
    body.append(bigPreview(item), info);

    const actions = [{ label: t('Kapat'), kind: 'ghost', value: null }];
    if (item.slot === 'theme' && state.kind !== 'equipped' && root.applyTheme) {
      actions.push({ label: t('Dene'), kind: 'ghost', onClick: () => { startTrial(item); return false; } });
    }
    if (state.kind === 'buy') actions.push({ label: t('Satın al'), kind: 'primary', value: 'buy' });
    if (state.kind === 'equip') actions.push({ label: t('Kuşan'), kind: 'primary', value: 'equip' });
    UI().modal({ title: nameOf(item), body, actions, className: 'shop-modal shop-detail-modal' }).then((value) => {
      endTrial();
      if (value === 'buy') purchase(item.id);
      else if (value === 'equip') equipItem(item, state.free);
    });
  }

  function actionArea(item, ctx, hintSuffix = '') {
    const wrap = make('div', 'shop-action');
    const state = buttonState(item, ctx);
    const name = nameOf(item);
    const button = make('button', 'duo-btn small-btn');
    button.type = 'button';
    const hint = make('p', 'shop-hint');
    hint.id = `shop-hint-${item.id}${hintSuffix}`;
    const disable = (label, hintText) => {
      button.textContent = label;
      button.classList.add('duo-ghost', 'is-disabled');
      button.setAttribute('aria-disabled', 'true');
      if (hintText) { hint.textContent = hintText; button.setAttribute('aria-describedby', hint.id); }
    };
    switch (state.kind) {
      case 'equipped': disable(t('Kuşanıldı')); button.classList.add('is-equipped'); break;
      case 'equip':
        button.textContent = t('Kuşan');
        button.classList.add('duo-ghost');
        button.setAttribute('aria-label', t('{name} kuşan', { name }));
        button.addEventListener('click', () => equipItem(item, state.free));
        break;
      case 'buy':
        button.textContent = t('Satın al');
        button.classList.add('duo-cyan');
        button.setAttribute('aria-label', t('{name} satın al, {n} PyCoin', { name, n: ctx.price }));
        button.addEventListener('click', () => purchase(item.id));
        break;
      case 'short': disable(t('Satın al'), t('{n} PyCoin daha lazım', { n: fmt(state.missing) })); break;
      case 'level': disable(t('{n}. seviyede açılır', { n: state.level }), t('Seviye atladıkça ücretsiz açılır.')); break;
      case 'quest': disable(t('Görev ödülü'), t('Günlük görevlerden kazanılır.')); break;
      default: disable(t('Satılık değil'));
    }
    wrap.append(button);
    if (hint.textContent) wrap.appendChild(hint);
    return wrap;
  }

  function rarityTag(rarity) {
    const r = RARITIES.includes(rarity) ? rarity : 'common';
    return make('span', `shop-rarity rarity-${r}`, t(RARITY_LABELS[r]));
  }

  function priceTag(item, deal, owned) {
    const el = make('p', 'shop-price');
    if (owned) { el.append(make('span', 'shop-owned', t('Sahipsin'))); return el; }
    if (!isForSale(item)) return el;
    const price = priceOf(item, deal);
    el.append(coinIcon(), make('strong', '', fmt(price)));
    if (price !== Number(item.price)) {
      const old = make('s', 'shop-old-price', fmt(item.price));
      old.setAttribute('aria-label', t('Eski fiyat {n}', { n: item.price }));
      el.appendChild(old);
    }
    return el;
  }

  // Hiyerarşi: önizleme -> nadirlik -> ad -> fiyat -> eylem. Ad düğmesi tüm kartı kaplar (ayrıntı penceresi).
  function itemCard(item, deal, ctx) {
    const r = rarityOf(item);
    const card = make('article', `shop-card rarity-${r}${ctx.owned ? ' is-owned' : ''}${ctx.equipped ? ' is-equipped' : ''}`);
    card.dataset.key = item.id;
    const title = make('h4', 'shop-name');
    title.id = `shop-name-${item.id}`;
    const open = make('button', 'shop-card-open', nameOf(item));
    open.type = 'button';
    open.setAttribute('aria-haspopup', 'dialog');
    open.title = t('{name} ayrıntıları', { name: nameOf(item) });
    open.addEventListener('click', () => openDetail(item.id));
    title.appendChild(open);
    card.setAttribute('aria-labelledby', title.id);
    const pv = make('div', 'shop-preview');
    pv.setAttribute('aria-hidden', 'true');
    pv.appendChild(previewOf(item));
    const body = make('div', 'shop-body');
    body.append(rarityTag(r), title, priceTag(item, deal, ctx.owned), actionArea(item, ctx));
    card.append(pv, body);
    return card;
  }

  function contextFor(item, deal, eco) {
    return { coins: eco.coins(), level: level(), owned: eco.owns(item.id), equipped: isEquipped(item), price: priceOf(item, deal) };
  }

  function dealSection(deal, eco) {
    const ctx = contextFor(deal, deal, eco);
    const box = make('section', `shop-feature shop-deal rarity-${rarityOf(deal)}`);
    box.dataset.key = `deal:${deal.id}`;
    box.setAttribute('aria-labelledby', 'shop-deal-title');
    const head = make('div', 'shop-feature-head');
    const h = make('h3', '', t('Günün Fırsatı'));
    h.id = 'shop-deal-title';
    head.append(h, make('span', 'shop-deal-badge', t('%{n} indirim', { n: DEAL_PERCENT })));

    const stage = make('button', 'shop-deal-preview shop-preview');
    stage.type = 'button';
    stage.setAttribute('aria-label', t('{name} ayrıntıları', { name: nameOf(deal) }));
    stage.setAttribute('aria-haspopup', 'dialog');
    stage.appendChild(previewOf(deal));
    stage.addEventListener('click', () => openDetail(deal.id));

    const info = make('div', 'shop-deal-info');
    const name = make('h4', 'shop-deal-name', nameOf(deal));
    const price = priceTag(deal, deal, ctx.owned);
    price.classList.add('shop-deal-price');
    const clock = make('p', 'shop-countdown');
    const time = make('time', '', formatCountdown(msUntilNextDay()));
    time.id = 'shop-countdown-time';
    clock.append(make('span', '', t('Yenilenmesine')), time);
    info.append(rarityTag(deal.rarity), name, make('p', 'shop-desc', descOf(deal)), price, actionArea(deal, ctx, '-deal'), clock);
    const dealBody = make('div', 'shop-deal-body');
    dealBody.append(stage, info);
    box.append(head, dealBody);
    return box;
  }

  function startCountdown() {
    clearInterval(countdownTimer);
    countdownTimer = setInterval(() => {
      const el = document.getElementById('shop-countdown-time');
      if (!el || !isOpen()) { clearInterval(countdownTimer); return; } // render geri sayımı yeniden başlatır
      const ms = msUntilNextDay();
      el.textContent = formatCountdown(ms);
      if (ms < 1000) setTimeout(refresh, 1200); // gece yarısı: yeni fırsat
    }, 1000);
  }

  function chestSection(eco) {
    const box = make('section', 'shop-feature shop-chest');
    box.setAttribute('aria-labelledby', 'shop-chest-title');
    const head = make('div', 'shop-feature-head');
    const h = make('h3', '', t('Sürpriz Sandık'));
    h.id = 'shop-chest-title';
    const cost = make('span', 'shop-price');
    cost.append(coinIcon(), make('strong', '', fmt(CHEST_PRICE)));
    head.append(h, cost);
    const row = make('div', 'shop-chest-row');
    const text = make('div', 'shop-chest-text');
    text.appendChild(make('p', 'shop-desc', t('Sahip olmadığın satılık eşyalardan biri çıkar. Aynı eşya asla iki kez düşmez.')));
    row.append(chestArt(), text);
    box.append(head, row);
    const pool = chestPool(shopItems(), eco.owns);
    const button = make('button', 'duo-btn small-btn');
    button.type = 'button';
    button.textContent = t('Sandığı aç');
    const disable = (hintText, closed) => {
      button.classList.add('duo-ghost', 'is-disabled');
      button.setAttribute('aria-disabled', 'true');
      const hint = make('p', 'shop-hint', hintText);
      hint.id = 'shop-chest-hint';
      button.setAttribute('aria-describedby', hint.id);
      text.append(button, hint);
      if (closed) box.classList.add('is-closed');
      return box;
    };
    if (!pool.length) return disable(t('Bütün satılık eşyalar sende. Sandık kapalı.'), true);
    const odds = make('dl', 'shop-odds');
    odds.setAttribute('aria-label', t('Olasılıklar'));
    chestOdds(pool).forEach(({ rarity, percent }) => {
      const odd = make('div', `shop-odd rarity-${rarity}`);
      odd.append(make('dt', '', t(RARITY_LABELS[rarity])), make('dd', '', `%${fmt(percent)}`));
      odds.appendChild(odd);
    });
    text.append(make('p', 'shop-odds-title', t('Olasılıklar')), odds);
    const coins = eco.coins();
    if (coins < CHEST_PRICE) return disable(t('{n} PyCoin daha lazım', { n: fmt(CHEST_PRICE - coins) }));
    button.classList.add('duo-cyan');
    button.dataset.key = 'chest';
    button.setAttribute('aria-label', t('Sandığı aç, {n} PyCoin', { n: CHEST_PRICE }));
    button.addEventListener('click', openChest);
    text.appendChild(button);
    return box;
  }

  function walletStrip(eco) {
    const strip = make('section', 'shop-wallet');
    strip.setAttribute('aria-label', t('PyCoin bakiyen'));
    const balance = make('div', 'shop-balance');
    const amount = make('strong', 'shop-balance-amount');
    amount.id = 'shop-balance-amount';
    balance.append(coinIcon('shop-coin-lg'), amount, make('span', 'shop-balance-unit', 'PyCoin'));
    const info = make('div', 'shop-wallet-info');
    info.append(make('h3', '', t('PyCoin nasıl kazanılır?')),
      make('p', '', t('Kazandığın her XP = 1 PyCoin. Günlük görevler, başarımlar ve patron zaferleri ekstra PyCoin verir.')),
      make('p', 'shop-earned', t('Toplam kazanılan: {n}', { n: fmt(eco.totalEarned()) })));
    strip.append(balance, info);
    animateCount(amount, eco.coins());
    return strip;
  }

  function filterBar(items) {
    const bar = make('div', 'shop-filters');
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', t('Kategori'));
    FILTERS.forEach((f) => {
      const count = f.id === 'all' ? items.length : items.filter((item) => item.slot === f.id).length;
      const b = make('button', `shop-filter${filter === f.id ? ' active' : ''}`);
      b.type = 'button';
      b.dataset.key = `filter-${f.id}`;
      b.setAttribute('aria-pressed', String(filter === f.id));
      b.append(make('span', '', t(f.label)), make('span', 'shop-filter-count', String(count)));
      b.addEventListener('click', () => { filter = f.id; sfx('click'); refresh(); });
      bar.appendChild(b);
    });
    return bar;
  }

  function render() {
    const host = document.getElementById('shop-root');
    if (!host) return;
    const focusKey = document.activeElement?.closest?.('#shop-root [data-key]')?.dataset.key;
    const catalog = Cat();
    const eco = Eco();
    host.replaceChildren();
    host.classList.add('shop-root');
    liveEl = make('div', 'shop-sr-only');
    liveEl.setAttribute('role', 'status');
    liveEl.setAttribute('aria-live', 'polite');
    if (!catalog || !Array.isArray(catalog.ITEMS) || !eco) {
      const loading = make('div', 'shop-loading');
      loading.append(make('h3', 'shop-sr-only', t('Mağaza yükleniyor')), UI()?.skeleton ? UI().skeleton(4) : make('p', '', t('Mağaza yükleniyor')));
      host.append(loading, liveEl);
      return;
    }
    const items = shopItems();
    const deal = dailyDeal(items);
    const features = make('div', 'shop-features');
    if (deal) features.appendChild(dealSection(deal, eco));
    features.appendChild(chestSection(eco));
    const grid = make('div', 'shop-grid');
    const visible = items.filter((item) => filter === 'all' || item.slot === filter);
    visible.forEach((item) => grid.appendChild(itemCard(item, deal, contextFor(item, deal, eco))));
    if (!visible.length) {
      grid.appendChild(UI()?.emptyState ? UI().emptyState({
        icon: '✦', title: t('Bu kategoride henüz eşya yok.'), text: t('Başka bir kategoriye göz at.'),
        actionLabel: t('Tümünü göster'), onAction: () => { filter = 'all'; refresh(); },
      }) : make('p', 'shop-empty-line', t('Bu kategoride henüz eşya yok.')));
    }
    host.append(walletStrip(eco), features, filterBar(items), grid, liveEl);
    if (deal) startCountdown();
    if (focusKey) {
      const sel = `[data-key="${CSS.escape(focusKey)}"]`;
      (host.querySelector(`${sel} .shop-action button`) || host.querySelector(sel))?.focus({ preventScroll: true });
    }
  }

  // Görünüm açıkken bakiye/sahiplik değişirse yeniden çiz (canlı bildirim metni korunur).
  function refresh() {
    const live = liveEl?.textContent;
    render();
    if (live && liveEl) liveEl.textContent = live;
  }

  const isOpen = () => !!document.getElementById('view-shop')?.classList.contains('active') && !!document.getElementById('shop-root');
  root.addEventListener?.('pyquest:economy', () => { if (isOpen()) refresh(); });

  return { ...pure, render };
});
