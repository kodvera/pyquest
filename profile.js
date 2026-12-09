// Profil sayfası: avatar, çerçeve, unvan, özel rozet vitrini, tema kısayolu ve seviye ödül yolu.
// Saf mantık (seviye ödülleri, vitrin, kilit durumu) node'da require edilebilir; DOM kodu yalnızca tarayıcıda çalışır.
// Katalog (PyQuestCatalog / PyQuestCosmetics) yoksa sayfa çökmeden sade görünür.
if (typeof EN === 'object') Object.assign(EN, {
  'Profil': 'Profile',
  'Görünümünü kişiselleştir, ödüllerini sergile': 'Customize your look, show off your rewards',
  'Profil adı': 'Profile name',
  'Kaydet': 'Save',
  'Ad kaydedildi.': 'Name saved.',
  'Seviye {n}': 'Level {n}',
  '{n} XP': '{n} XP',
  'Sonraki seviyeye {n} XP': '{n} XP to next level',
  'PyCoin': 'PyCoin',
  'Günlük seri': 'Day streak',
  'Vitrin': 'Showcase',
  'Henüz sergilenecek rozet yok.': 'No badges to show yet.',
  'Avatar': 'Avatar',
  'Çerçeveler': 'Frames',
  'Unvanlar': 'Titles',
  'Özel rozetler': 'Special badges',
  'Unvan yok': 'No title',
  'Çerçeve yok': 'No frame',
  'Baş harf': 'Initial',
  'Mağazada {n} PyCoin': 'In shop: {n} PyCoin',
  'Görev ödülü': 'Quest reward',
  'Kilitli': 'Locked',
  '{name}: kilitli, {reason}': '{name}: locked, {reason}',
  '{name}: kilitli, Seviye {n} olunca açılır': '{name}: locked, unlocks at level {n}',
  '{name}: kilitli, mağazada {n} PyCoin. Mağazayı açar.': '{name}: locked, {n} PyCoin in the shop. Opens the shop.',
  '{name}: kilitli, günlük görevlerle kazanılır': '{name}: locked, earned from daily quests',
  'Vitrine en fazla 3 rozet seç ({n}/3).': 'Pick up to 3 badges for your showcase ({n}/3).',
  'Vitrin dolu. Önce bir rozeti çıkar.': 'Showcase is full. Remove a badge first.',
  'XP ile açılan ödüller': 'Rewards unlocked with XP',
  'Seviye {n} için {xp} XP kaldı': '{xp} XP left for level {n}',
  'Tüm seviye ödüllerini açtın!': 'You unlocked every level reward!',
  'Yeni ödül açıldı: {name}': 'New reward unlocked: {name}',
  'Kozmetik kataloğu yüklenemedi; yalnızca temel profil gösteriliyor.': 'The cosmetics catalog could not be loaded; showing the basic profile only.',
  'Bu bölümde henüz eşya yok.': 'No items in this section yet.',
  'Kazanıldı': 'Earned',
  'Ödül yok': 'No reward',
  'Toplam XP': 'Total XP',
  'XP ödül yolu': 'XP reward path',
  'Sıradaki ödüle ilerleme': 'Progress to the next reward',
  'Bu seviyede {n} ödül var. Hangisine bakmak istersin?': 'There are {n} rewards at this level. Which one do you want to see?',
  'Kuşan': 'Equip',
  'Kuşanıldı': 'Equipped',
  'Mağazaya git': 'Go to shop',
  'Son kazanılan ödüller': 'Recently earned rewards',
  'Henüz ödül yok': 'No rewards yet',
  'Ders bitirip seviye atladıkça ödüller burada görünür.': 'Rewards show up here as you finish lessons and level up.',
  'Kazanılan başarımlar': 'Achievements earned',
  'İlk dersini bitirince ilk başarımın burada parlayacak.': 'Finish your first lesson and your first achievement will shine here.',
  'Öğrenme istatistikleri': 'Learning stats',
  'Etkin süre': 'Active time',
  '{h} sa {m} dk': '{h} h {m} min',
  '{m} dk': '{m} min',
  '{n} gün': '{n} days',
  'Toplam PyCoin kazancı': 'Total PyCoin earned',
  'Tamamlanan görev': 'Quests completed',
  'Başarımlardan kazanılır': 'Earned from achievements',
  '{name}: kilitli, başarımlardan kazanılır': '{name}: locked, earned from achievements',
  'Profil kartını kaydet': 'Save profile card',
  'Profil kartı hazır.': 'Profile card is ready.',
  'Profil kartı oluşturulamadı.': 'Could not create the profile card.',
  'Profil kartı hazırlanıyor…': 'Preparing the profile card…',
  'Seviye': 'Level',
  'Tamamlanan ders': 'Lessons completed',
  'Lig ödülü': 'League reward',
  '{name}: kilitli, haftalık lig ödülü olarak kazanılır': '{name}: locked, earned as a weekly league reward',
  'Rekabet profili': 'Competitive profile',
  'Sunucunun doğruladığı değerler': 'Server-verified values',
  '{name} Ligi': '{name} League',
  'Sunucu seviyesi': 'Server level',
  'Sunucu XP': 'Server XP',
  'Genel sıra': 'Global rank',
  'Haftalık lig sırası': 'Weekly league rank',
  'Kişisel rekorlar': 'Personal records',
  'En iyi genel sıra': 'Best global rank',
  'Bu haftanın XP’si': 'XP this week',
  'Sunucu serisi': 'Server streak',
  'Sunucudaki dersler': 'Lessons on server',
  'Yenilen patron': 'Bosses defeated',
  'Arkadaş kodu': 'Friend code',
  'Profili düzenle': 'Edit profile',
  'Toplam {n} dersten': 'Out of {n} lessons',
  'En uzun seri': 'Longest streak',
  'Şu anki seri: {n} gün': 'Current streak: {n} days',
  'Çalışma geçmişi': 'Study history',
  'Son 12 hafta': 'Last 12 weeks',
  'Az': 'Less',
  'Çok': 'More',
  'Rozetler': 'Badges',
  'Başarımlar': 'Achievements',
  '{a} / {b} açıldı': '{a} / {b} unlocked',
  'Açıldı': 'Unlocked',
});

(function attachProfile(root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PyQuestProfile = api;
})(globalThis, (root) => {
  const SHOWCASE_KEY = 'pyquest_profile_showcase_v1';
  const SHOWCASE_MAX = 3;
  const XP_PER_LEVEL = 200;
  const RECENT_KEY = 'pyquest_profile_recent_v1';
  const RECENT_MAX = 12;

  // ---------- Saf mantık ----------
  const levelOf = (xp) => Math.floor(Math.max(0, Number(xp) || 0) / XP_PER_LEVEL) + 1;

  // Seviye 1..max(20, en yüksek ödül seviyesi) için { level, items } şeridi.
  function rewardTrack(items, minLevels = 20) {
    const rewards = (items || []).filter((item) => item && item.source === 'level' && Number(item.unlockLevel) > 0);
    const top = Math.max(minLevels, ...rewards.map((item) => item.unlockLevel));
    return Array.from({ length: top }, (_, i) => ({ level: i + 1, items: rewards.filter((item) => item.unlockLevel === i + 1) }));
  }

  // Henüz açılmamış ilk ödüllü seviye; yoksa null.
  function nextReward(items, xp) {
    const level = levelOf(xp);
    const step = rewardTrack(items, 0).find((entry) => entry.level > level && entry.items.length);
    return step ? { level: step.level, items: step.items, xpLeft: (step.level - 1) * XP_PER_LEVEL - Math.max(0, Number(xp) || 0) } : null;
  }

  // prevLevel < unlockLevel <= newLevel olan seviye ödülleri (seviye atlayınca açılanlar).
  const newRewards = (items, prevLevel, newLevel) => (items || [])
    .filter((item) => item && item.source === 'level' && item.unlockLevel > prevLevel && item.unlockLevel <= newLevel);

  // Kilit durumu: { unlocked, free (sahip olmadan kuşanılır), kind: 'owned'|'default'|'level'|'shop'|'quest'|'locked', level?, price? }
  function lockInfo(item, { level = 1, owns = () => false } = {}) {
    if (owns(item.id)) return { unlocked: true, free: false, kind: 'owned' };
    if (item.source === 'default') return { unlocked: true, free: true, kind: 'default' };
    if (item.unlockLevel) {
      return level >= item.unlockLevel
        ? { unlocked: true, free: true, kind: 'level', level: item.unlockLevel }
        : { unlocked: false, free: false, kind: 'level', level: item.unlockLevel };
    }
    if (item.source === 'shop' && item.price > 0) return { unlocked: false, free: false, kind: 'shop', price: item.price };
    if (item.source === 'league') return { unlocked: false, free: false, kind: 'league' };
    // Görev kaynaklı rozetler (badge-*) başarımlardan verilir.
    if (item.source === 'quest') return { unlocked: false, free: false, kind: item.slot === 'badge' ? 'achievement' : 'quest' };
    return { unlocked: false, free: false, kind: 'locked' };
  }

  // Kilitli eşyanın kısa etiketi; tr = t(text, vars) benzeri çevirici.
  function lockLabel(info, tr) {
    if (info.unlocked) return '';
    if (info.kind === 'level') return tr('Seviye {n}', { n: info.level });
    if (info.kind === 'shop') return tr('Mağazada {n} PyCoin', { n: info.price });
    if (info.kind === 'quest') return tr('Görev ödülü');
    if (info.kind === 'achievement') return tr('Başarımlardan kazanılır');
    if (info.kind === 'league') return tr('Lig ödülü');
    return tr('Kilitli');
  }

  // Vitrin: yinelenmeyen, açık (isUnlocked) kimlikler, en fazla 3.
  function normalizeShowcase(ids, isUnlocked) {
    if (!Array.isArray(ids)) return [];
    return [...new Set(ids.filter((id) => typeof id === 'string' && isUnlocked(id)))].slice(0, SHOWCASE_MAX);
  }

  // Vitrinde aç/kapa; dolu vitrine ekleme reddedilir ({ ids, full }).
  function toggleShowcase(ids, id) {
    if (ids.includes(id)) return { ids: ids.filter((x) => x !== id), full: false };
    if (ids.length >= SHOWCASE_MAX) return { ids, full: true };
    return { ids: [...ids, id], full: false };
  }

  // Sıradaki ödüle ilerleme yüzdesi: son açılan ödül seviyesinden (yoksa 1) sıradakine.
  function rewardProgress(items, xp) {
    const next = nextReward(items, xp);
    if (!next) return null;
    const level = levelOf(xp);
    const from = Math.max(1, ...rewardTrack(items, 0).filter((s) => s.items.length && s.level <= level).map((s) => s.level));
    const span = (next.level - from) * XP_PER_LEVEL;
    const got = Math.max(0, Number(xp) || 0) - (from - 1) * XP_PER_LEVEL;
    return { ...next, from, pct: Math.max(0, Math.min(100, Math.round((got / span) * 100))) };
  }

  // Son ödüller kaydı: [{ id, at }], en yeni başta, kimlik tekrarı yok, en fazla RECENT_MAX.
  const normalizeRecent = (raw) => (Array.isArray(raw) ? raw : [])
    .filter((e) => e && typeof e.id === 'string' && e.id && Number.isFinite(Number(e.at)))
    .map((e) => ({ id: e.id, at: Number(e.at) }))
    .filter((e, i, list) => list.findIndex((x) => x.id === e.id) === i)
    .slice(0, RECENT_MAX);
  function pushRecent(list, ids, at = Date.now()) {
    const add = [...new Set((Array.isArray(ids) ? ids : [ids]).filter((id) => typeof id === 'string' && id))];
    return normalizeRecent([...add.map((id) => ({ id, at })), ...normalizeRecent(list).filter((e) => !add.includes(e.id))]);
  }
  // Envanterde yeni beliren kimlikler (eklenme sırasıyla).
  const addedIds = (prev, next) => (Array.isArray(next) ? next : []).filter((id) => !(prev || []).includes(id));

  // Gösterilecek son ödüller: önce kayıt, sonra envanter (en yeni sonda) ve açık seviye ödülleri (yüksek seviye önce).
  function recentRewardIds(recent, inventory, levelItems, level, limit = 6) {
    const fromLevels = (levelItems || []).filter((i) => i.source === 'level' && i.unlockLevel <= level)
      .sort((a, b) => b.unlockLevel - a.unlockLevel).map((i) => i.id);
    const ids = [...normalizeRecent(recent).map((e) => e.id), ...[...(inventory || [])].reverse(), ...fromLevels];
    return [...new Set(ids)].slice(0, limit);
  }

  // Saniye -> { h, m } (etkin çalışma süresi gösterimi).
  function splitDuration(seconds) {
    const total = Math.floor(Math.max(0, Number(seconds) || 0) / 60);
    return { h: Math.floor(total / 60), m: total % 60 };
  }

  // Ölçüye sığmayan metni "…" ile kısaltır; measure(metin) -> piksel. Emoji/vekil çiftleri bölünmez.
  function fitText(text, maxWidth, measure) {
    const value = String(text ?? '');
    if (measure(value) <= maxWidth) return value;
    const chars = Array.from(value);
    while (chars.length && measure(`${chars.join('')}…`) > maxWidth) chars.pop();
    return `${chars.join('')}…`;
  }

  // hub_state -> profil kartı verisi; oturum yoksa ya da veri bozuksa null. Bilinmeyen sayı null kalır ("–").
  function hubProfile(state, leagues) {
    const me = state && state.me;
    if (!me || typeof me !== 'object') return null;
    const int = (v, min = 0) => (Number.isInteger(v) && v >= min ? v : null);
    const tier = int(me.league);
    if (tier === null || int(me.xp) === null) return null;
    const table = state.league && typeof state.league === 'object' ? state.league : {};
    const code = typeof me.friend_code === 'string' && /^[0-9A-Z]{8}$/.test(me.friend_code) ? me.friend_code : null;
    return {
      tier, league: (Array.isArray(leagues) && leagues[tier]) || null,
      xp: me.xp, level: int(me.level, 1) || levelOf(me.xp),
      rank: int(me.rank, 1), bestRank: int(me.best_rank, 1),
      weekPlace: int(table.place, 1), weekSize: int(table.size, 1),
      weekXp: int(me.week_xp), streak: int(me.streak), lessons: int(me.lessons), bosses: int(me.bosses),
      friendCode: code && `${code.slice(0, 4)}-${code.slice(4)}`,
    };
  }

  const pure = {
    hubProfile, fitText, SHOWCASE_KEY, SHOWCASE_MAX, RECENT_KEY, RECENT_MAX, levelOf, rewardTrack, nextReward, rewardProgress, newRewards, lockInfo, lockLabel,
    normalizeShowcase, toggleShowcase, normalizeRecent, pushRecent, addedIds, recentRewardIds, splitDuration,
  };
  if (typeof root.document === 'undefined') return pure;

  // ---------- Tarayıcı ----------
  const doc = root.document;
  const tr = (text, vars) => (typeof root.t === 'function' ? root.t(text, vars) : text.replace(/\{(\w+)\}/g, (m, k) => (vars && k in vars ? vars[k] : m)));
  const Eco = () => root.PyQuestEconomy;
  const Cat = () => root.PyQuestCatalog;
  const Cos = () => root.PyQuestCosmetics;
  const lang = () => (typeof LANG === 'string' ? LANG : 'tr');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // Icons / SoundFX / Animator betiklerde `const` ile tanımlı: window'da değil, ortak global kapsamda durur.
  const fmtNum = (n) => new Intl.NumberFormat(typeof LOCALE === 'string' ? LOCALE : 'tr-TR').format(Number(n) || 0);
  const Icn = () => (typeof Icons !== 'undefined' ? Icons : root.Icons);
  const Sfx = () => (typeof SoundFX !== 'undefined' ? SoundFX : root.SoundFX);
  const Anim = () => (typeof Animator !== 'undefined' ? Animator : root.Animator);
  const icon = (name, size) => (Icn() ? Icn().svg(name, size) : '');

  const currentXp = () => (root.PyQuestApp && typeof root.PyQuestApp.xp === 'function'
    ? Number(root.PyQuestApp.xp()) || 0
    : Number(root.localStorage.getItem('pyquest_xp')) || 0);
  const currentLevel = () => levelOf(currentXp());
  const owns = (id) => Boolean(Eco() && Eco().owns(id));
  const equipped = (slot) => (Eco() ? Eco().equipped(slot) : null);
  const items = () => (Cat() && Array.isArray(Cat().ITEMS) ? Cat().ITEMS.filter((i) => i.slot !== 'avatar') : []);
  const bySlot = (slot) => (Cat() && typeof Cat().bySlot === 'function' ? Cat().bySlot(slot) : items().filter((i) => i.slot === slot)) || [];
  const getItem = (id) => (id && Cat() && typeof Cat().get === 'function' ? Cat().get(id) : items().find((i) => i.id === id)) || null;
  const nameOf = (item) => (Cat() && typeof Cat().nameOf === 'function' ? Cat().nameOf(item) : (lang() === 'en' && item.en) || item.name);
  const info = (item) => lockInfo(item, { level: currentLevel(), owns });
  const profileName = () => (typeof getProfileName === 'function' ? getProfileName() : tr('Öğrenci'));
  const initial = () => profileName().slice(0, 1).toLocaleUpperCase(typeof LOCALE === 'string' ? LOCALE : 'tr-TR');

  function readShowcase() {
    let raw = [];
    try { raw = JSON.parse(root.localStorage.getItem(SHOWCASE_KEY)); } catch (_) { /* bozuk kayıt: boş vitrin */ }
    return normalizeShowcase(raw, (id) => { const item = getItem(id); return Boolean(item && item.slot === 'badge' && info(item).unlocked); });
  }
  const saveShowcase = (ids) => root.localStorage.setItem(SHOWCASE_KEY, JSON.stringify(ids));

  function readRecent() {
    try { return normalizeRecent(JSON.parse(root.localStorage.getItem(RECENT_KEY))); } catch (_) { return []; }
  }
  // levelup.js da bunu çağırır (seviye ödülleri envantere girmediği için).
  function recordRecent(ids) {
    const add = (Array.isArray(ids) ? ids : [ids]).filter(Boolean);
    if (!add.length) return;
    try { root.localStorage.setItem(RECENT_KEY, JSON.stringify(pushRecent(readRecent(), add))); } catch (_) { /* depolama dolu: liste güncellenmez */ }
  }

  const rarityOf = (item) => (Cat() && Cat().RARITY && item && Cat().RARITY[item.rarity]) || null;
  const rarityName = (item) => { const r = rarityOf(item); return r ? (lang() === 'en' ? r.en : r.name) : ''; };
  const descOf = (item) => (Cat() && typeof Cat().descOf === 'function' ? Cat().descOf(item) : (lang() === 'en' && item.enDesc) || item.desc || '');
  const rarityColor = (item) => { const r = rarityOf(item); return r ? `var(--rarity-${item.rarity}, ${r.color})` : ''; };
  const setRarity = (node, item) => { const c = rarityColor(item); if (c) node.style.setProperty('--pqp-rarity', c); };

  function el(tag, cls, text) {
    const node = doc.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function drawAvatar(target, size) {
    const avatar = equipped('avatar');
    const frame = equipped('frame');
    if (Cos() && typeof Cos().renderAvatar === 'function') {
      target.textContent = '';
      Cos().renderAvatar(target, { avatar, frame, size, initial: initial() });
      return true;
    }
    target.textContent = initial();
    return false;
  }

  function titleNode(titleId) {
    if (!titleId) return null;
    if (Cos() && typeof Cos().titleBadge === 'function') return Cos().titleBadge(titleId);
    const item = getItem(titleId);
    return item ? el('span', 'pqp-title-chip', nameOf(item)) : null;
  }

  // ---------- Kenar çubuğu ----------
  function refreshSidebar() {
    const avatarEl = doc.querySelector('.profile-card .profile-avatar') || doc.querySelector('.profile-avatar');
    if (avatarEl) avatarEl.classList.toggle('pqp-has-cosmetic', drawAvatar(avatarEl, 30));
    const copy = doc.querySelector('.profile-card .profile-copy');
    if (!copy) return;
    copy.querySelector('.pqp-sidebar-title')?.remove();
    const node = titleNode(equipped('title'));
    copy.classList.toggle('pqp-has-title', Boolean(node));
    if (node) {
      const wrap = el('span', 'pqp-sidebar-title');
      wrap.appendChild(node);
      copy.querySelector('strong')?.after(wrap);
    }
  }

  // ---------- Profil sayfası ----------
  let liveRegion = null;
  function announce(text) { if (liveRegion) liveRegion.textContent = text; }

  function lockedAria(item, state) {
    const name = nameOf(item);
    if (state.kind === 'level') return tr('{name}: kilitli, Seviye {n} olunca açılır', { name, n: state.level });
    if (state.kind === 'shop') return tr('{name}: kilitli, mağazada {n} PyCoin. Mağazayı açar.', { name, n: state.price });
    if (state.kind === 'quest') return tr('{name}: kilitli, günlük görevlerle kazanılır', { name });
    if (state.kind === 'achievement') return tr('{name}: kilitli, başarımlardan kazanılır', { name });
    if (state.kind === 'league') return tr('{name}: kilitli, haftalık lig ödülü olarak kazanılır', { name });
    return tr('{name}: kilitli, {reason}', { name, reason: tr('Kilitli') });
  }

  function itemPreview(item) {
    if (Cos() && typeof Cos().preview === 'function') {
      try { const node = Cos().preview(item); if (node) return node; } catch (_) { /* sade önizlemeye düş */ }
    }
    return el('span', 'pqp-glyph', nameOf(item).slice(0, 1));
  }

  // Bir seçenek kartı; onPick açık seçenekte, kilitli mağaza eşyasında mağazaya gider.
  function optionButton({ id, label, preview, pressed, state, item, onPick }) {
    const btn = el('button', 'pqp-option');
    btn.type = 'button';
    btn.dataset.pqpId = id;
    btn.setAttribute('aria-pressed', String(pressed));
    if (item) setRarity(btn, item);
    const box = el('span', 'pqp-option-preview');
    box.appendChild(preview);
    btn.append(box, el('span', 'pqp-option-name', label));
    if (state && !state.unlocked) {
      btn.classList.add('is-locked');
      btn.setAttribute('aria-label', lockedAria(item, state));
      const tag = el('span', 'pqp-lock');
      tag.innerHTML = icon('lock', 12);
      tag.append(el('span', '', lockLabel(state, tr)));
      btn.appendChild(tag);
      btn.addEventListener('click', () => {
        if (state.kind === 'shop' && root.PyQuestApp) root.PyQuestApp.switchView('shop');
        else announce(lockedAria(item, state));
      });
    } else {
      btn.addEventListener('click', onPick);
    }
    if (Cos() && typeof Cos().bindFramePlay === 'function') Cos().bindFramePlay(btn); // ızgara çerçeveleri yalnız üzerine gelince oynar
    return btn;
  }

  function section(title, hint) {
    const box = el('section', 'pqp-section dash-card');
    const head = el('div', 'pqp-section-head');
    const h = el('h3', '', title);
    h.id = `pqp-h-${Math.random().toString(36).slice(2, 8)}`;
    head.appendChild(h);
    if (hint) head.appendChild(el('span', 'pqp-hint', hint));
    const grid = el('div', 'pqp-grid');
    grid.setAttribute('role', 'group');
    grid.setAttribute('aria-labelledby', h.id);
    box.append(head, grid);
    return { box, grid };
  }

  function equip(slot, item) {
    const ok = Eco() && Eco().equip(slot, item ? item.id : null, item ? info(item).free : false);
    if (ok && Sfx()) Sfx().click();
  }

  // Tek seçimli kuşanma ızgarası (avatar/çerçeve/unvan); noneLabel varsa "yok" seçeneği başta.
  function slotSection(slot, title, noneLabel) {
    // Unvanlarda yalnız sahip olunanlar; tamamı Unvan Koleksiyonu ekranında.
    const list = bySlot(slot).filter((item) => slot !== 'title' || info(item).unlocked);
    const { box, grid } = section(title);
    if (slot === 'title' && window.PyQuestTitles) {
      const all = el('button', 'duo-btn duo-ghost small-btn', tr('Unvan koleksiyonu'));
      all.type = 'button';
      all.addEventListener('click', () => window.PyQuestTitles.open());
      box.insertBefore(all, grid);
    }
    const current = equipped(slot);
    if (noneLabel) {
      grid.appendChild(optionButton({
        id: `${slot}-none`, label: noneLabel, preview: el('span', 'pqp-glyph pqp-none', slot === 'avatar' ? initial() : '–'),
        pressed: !current, onPick: () => equip(slot, null),
      }));
    }
    list.forEach((item) => {
      const state = info(item);
      grid.appendChild(optionButton({
        id: item.id, label: nameOf(item), preview: itemPreview(item), pressed: current === item.id, state, item,
        onPick: () => equip(slot, item),
      }));
    });
    if (!list.length) grid.appendChild(el('p', 'pqp-empty', tr('Bu bölümde henüz eşya yok.')));
    return box;
  }

  function showcaseSection() {
    const ids = readShowcase();
    const { box, grid } = section(tr('Özel rozetler'), tr('Vitrine en fazla 3 rozet seç ({n}/3).', { n: ids.length }));
    const list = bySlot('badge');
    list.forEach((item) => {
      grid.appendChild(optionButton({
        id: item.id, label: nameOf(item), preview: itemPreview(item), pressed: ids.includes(item.id), state: info(item), item,
        onPick: () => {
          const next = toggleShowcase(readShowcase(), item.id);
          if (next.full) { announce(tr('Vitrin dolu. Önce bir rozeti çıkar.')); return; }
          saveShowcase(next.ids);
          if (Sfx()) Sfx().click();
          render();
        },
      }));
    });
    if (!list.length) grid.appendChild(el('p', 'pqp-empty', tr('Bu bölümde henüz eşya yok.')));
    return box;
  }

  // Ödül ayrıntısı penceresi: önizleme, nadirlik, açıklama, açılış seviyesi, durum; açıksa kuşanma.
  function showReward(item) {
    if (!item || !root.PyQuestUI) return;
    const state = info(item);
    const xp = currentXp();
    const body = el('div', 'pqp-reward-detail');
    setRarity(body, item);
    const stage = el('div', `pqp-reward-stage${state.unlocked ? ' is-earned' : ''}`);
    stage.appendChild(itemPreview(item));
    const meta = el('div', 'pqp-reward-meta');
    const tags = el('div', 'pqp-reward-tags');
    if (rarityName(item)) tags.appendChild(el('span', 'pqp-rarity', rarityName(item)));
    if (item.unlockLevel) tags.appendChild(el('span', 'pqp-tag', tr('Seviye {n}', { n: item.unlockLevel })));
    meta.appendChild(tags);
    if (descOf(item)) meta.appendChild(el('p', 'pqp-reward-desc', descOf(item)));
    const status = el('p', `pqp-reward-status ${state.unlocked ? 'is-open' : 'is-locked'}`);
    status.textContent = state.unlocked
      ? tr('Kazanıldı')
      : state.kind === 'level' ? tr('Seviye {n} için {xp} XP kaldı', { n: state.level, xp: Math.max(0, (state.level - 1) * XP_PER_LEVEL - xp) })
        : lockLabel(state, tr);
    meta.appendChild(status);
    body.append(stage, meta);

    const actions = [{ label: tr('Kapat'), kind: 'ghost', value: 'close' }];
    const wearable = ['avatar', 'frame', 'title'].includes(item.slot);
    if (state.unlocked && wearable) {
      const on = equipped(item.slot) === item.id;
      actions.push({ label: on ? tr('Kuşanıldı') : tr('Kuşan'), kind: 'primary', value: 'equip', onClick: () => { if (!on) equip(item.slot, item); } });
    } else if (!state.unlocked && state.kind === 'shop' && root.PyQuestApp) {
      actions.push({ label: tr('Mağazaya git'), kind: 'primary', value: 'shop', onClick: () => root.PyQuestApp.switchView('shop') });
    }
    root.PyQuestUI.modal({ title: nameOf(item), body, actions, className: 'pqp-reward-modal' });
  }

  let seenLevel = null; // ödül yolunun son çizildiği seviye (yalnız bellekte)
  function rewardsSection() {
    const all = items();
    const xp = currentXp();
    const level = levelOf(xp);
    const next = rewardProgress(all, xp);
    const box = el('section', 'pqp-section dash-card pqp-rewards');
    const head = el('div', 'pqp-section-head');
    head.append(el('h3', '', tr('XP ödül yolu')),
      el('span', 'pqp-hint', next ? tr('Seviye {n} için {xp} XP kaldı', { n: next.level, xp: next.xpLeft }) : tr('Tüm seviye ödüllerini açtın!')));
    box.appendChild(head);
    if (next) {
      const goal = el('div', 'pqp-goal');
      const bar = el('div', 'pqp-goal-bar');
      bar.setAttribute('role', 'progressbar');
      bar.setAttribute('aria-label', tr('Sıradaki ödüle ilerleme'));
      bar.setAttribute('aria-valuemin', '0');
      bar.setAttribute('aria-valuemax', '100');
      bar.setAttribute('aria-valuenow', String(next.pct));
      const fill = el('span');
      fill.style.width = `${next.pct}%`;
      bar.appendChild(fill);
      const label = el('span', 'pqp-goal-label', `${tr('Sıradaki')}: ${next.items.map(nameOf).join(', ')}`);
      goal.append(label, bar, el('span', 'pqp-goal-pct', `%${next.pct}`));
      box.appendChild(goal);
    }
    const strip = el('ol', 'pqp-track');
    rewardTrack(all).forEach((step) => {
      const node = el('li', 'pqp-step');
      const earned = step.level <= level;
      const isNext = next && step.level === next.level;
      node.classList.toggle('is-earned', earned);
      node.classList.toggle('is-next', Boolean(isNext));
      node.classList.toggle('is-empty', !step.items.length);
      node.classList.toggle('is-fresh', earned && step.items.length > 0 && seenLevel !== null && step.level > seenLevel);
      const names = step.items.map(nameOf).join(', ');
      const status = earned ? tr('Kazanıldı') : isNext ? tr('Sıradaki') : tr('Kilitli');
      const label = `${tr('Seviye {n}', { n: step.level })}: ${names || tr('Ödül yok')} (${status})`;
      const prev = el('span', 'pqp-step-items');
      prev.setAttribute('aria-hidden', 'true');
      step.items.slice(0, 2).forEach((item) => prev.appendChild(itemPreview(item)));
      const num = el('span', 'pqp-step-level', String(step.level));
      num.setAttribute('aria-hidden', 'true');
      if (step.items.length) {
        // Ödüllü basamak tıklanır: ilk ödülün ayrıntısı (birden çoksa sırayla seçilebilir).
        const btn = el('button', 'pqp-step-btn');
        btn.type = 'button';
        btn.dataset.pqpId = `step-${step.level}`;
        btn.setAttribute('aria-label', label);
        if (isNext) btn.setAttribute('aria-current', 'step');
        btn.append(prev, num);
        if (Cos() && typeof Cos().bindFramePlay === 'function') Cos().bindFramePlay(btn);
        btn.addEventListener('click', () => (step.items.length > 1 ? pickReward(step) : showReward(step.items[0])));
        node.appendChild(btn);
      } else {
        node.setAttribute('aria-label', label);
        node.append(prev, num);
      }
      strip.appendChild(node);
    });
    box.appendChild(strip);
    seenLevel = level;
    return box;
  }

  // Aynı seviyede birden çok ödül: önce hangisinin açılacağını sor.
  async function pickReward(step) {
    const value = await root.PyQuestUI.modal({
      title: tr('Seviye {n}', { n: step.level }),
      body: tr('Bu seviyede {n} ödül var. Hangisine bakmak istersin?', { n: step.items.length }),
      actions: step.items.map((item) => ({ label: nameOf(item), kind: 'ghost', value: item.id })),
    });
    if (value) showReward(getItem(value));
  }

  function rewardCard(item, at) {
    const btn = el('button', 'pqp-recent-card');
    btn.type = 'button';
    btn.dataset.pqpId = `recent-${item.id}`;
    setRarity(btn, item);
    const box = el('span', 'pqp-recent-preview');
    box.appendChild(itemPreview(item)); // dar sahnede unvan kendiliğinden etiket simgesine döner
    const copy = el('span', 'pqp-recent-copy');
    copy.append(el('strong', '', nameOf(item)), el('small', '', [rarityName(item), at ? new Date(at).toLocaleDateString(typeof LOCALE === 'string' ? LOCALE : 'tr-TR') : ''].filter(Boolean).join(' · ')));
    btn.append(box, copy);
    btn.addEventListener('click', () => showReward(item));
    return btn;
  }

  function recentSection() {
    const box = el('section', 'pqp-section dash-card pqp-recent');
    box.appendChild(el('h3', 'pqp-card-title', tr('Son kazanılan ödüller')));
    const recent = readRecent();
    const ids = recentRewardIds(recent, Eco() ? Eco().inventory() : [], items(), currentLevel(), 6);
    const list = ids.map(getItem).filter(Boolean);
    if (!list.length) {
      box.appendChild(root.PyQuestUI
        ? root.PyQuestUI.emptyState({ icon: '🎁', title: tr('Henüz ödül yok'), text: tr('Ders bitirip seviye atladıkça ödüller burada görünür.') })
        : el('p', 'pqp-empty', tr('Henüz ödül yok')));
      return box;
    }
    const grid = el('div', 'pqp-recent-grid');
    list.forEach((item) => grid.appendChild(rewardCard(item, recent.find((e) => e.id === item.id)?.at)));
    box.appendChild(grid);
    return box;
  }

  function achievementsSection() {
    const box = el('section', 'pqp-panel pqp-ach-panel');
    const lessonBadges = typeof BADGES !== 'undefined' ? BADGES : [];
    let all = null;
    try { all = root.PyQuestAchievements?.all?.() || null; } catch (_) { all = null; }
    // achievements.js yoksa yalnız ders rozetleri.
    if (!Array.isArray(all)) {
      all = lessonBadges.map((b) => ({ id: b.id, kind: 'lesson', icon: '', title: b.title, desc: b.desc || '',
        unlocked: typeof completedIds !== 'undefined' && (() => { try { return !!b.check(completedIds); } catch (_) { return false; } })() }));
    }
    all = all.filter((a) => a.unlocked).concat(all.filter((a) => !a.unlocked));
    const open = all.filter((a) => a.unlocked).length;
    const head = el('div', 'pqp-panel-head');
    head.append(el('h3', '', tr('Başarımlar')), el('span', 'pqp-caption', tr('{a} / {b} açıldı', { a: open, b: all.length })));
    box.appendChild(head);
    if (!all.length) {
      box.appendChild(el('p', 'pqp-empty', tr('İlk dersini bitirince ilk başarımın burada parlayacak.')));
      return box;
    }
    const grid = el('ul', 'pqp-ach-grid');
    all.forEach((a) => {
      const li = el('li', `pqp-ach-tile ${a.unlocked ? 'is-open' : 'is-locked'}`);
      const ico = el('span', 'pqp-ach-icon');
      ico.setAttribute('aria-hidden', 'true');
      ico.innerHTML = a.kind === 'lesson' ? (Icn() ? Icn().badgeIcon(a.id, 20) : '') : icon(a.icon, 20); // Icons: uygulamanın kendi SVG'si
      li.append(ico, el('strong', 'pqp-ach-name', a.title), el('p', 'pqp-caption', a.desc), pill(a.unlocked ? 'success' : 'neutral', tr(a.unlocked ? 'Açıldı' : 'Kilitli')));
      grid.appendChild(li);
    });
    box.appendChild(grid);
    return box;
  }

  function statsSection() {
    const box = el('section', 'pqp-section dash-card pqp-learn');
    box.appendChild(el('h3', 'pqp-card-title', tr('Öğrenme istatistikleri')));
    const done = typeof completedIds !== 'undefined' && completedIds instanceof Set ? completedIds.size : 0;
    const { h, m } = splitDuration(root.localStorage.getItem('pyquest_study_seconds_v1'));
    const streak = typeof getStreak === 'function' ? getStreak() : 0;
    const rows = [
      ['book', tr('Tamamlanan ders'), String(done)],
      ['clock', tr('Etkin süre'), h ? tr('{h} sa {m} dk', { h, m }) : tr('{m} dk', { m })],
      ['flame', tr('Günlük seri'), tr('{n} gün', { n: streak })],
      ['coin', tr('Toplam PyCoin kazancı'), fmtNum(Eco() ? Eco().totalEarned() : 0)],
    ];
    let quests = null;
    try { quests = root.PyQuestQuests?.stats?.().completedTotal; } catch (_) { quests = null; }
    if (Number.isFinite(quests)) rows.push(['target', tr('Tamamlanan görev'), String(quests)]);
    const list = el('dl', 'pqp-learn-grid');
    rows.forEach(([ico, term, value]) => {
      const row = el('div', 'pqp-learn-item');
      const mark = el('span', ico === 'coin' ? 'pq-coin' : 'pqp-learn-icon');
      mark.setAttribute('aria-hidden', 'true');
      if (ico !== 'coin') mark.innerHTML = icon(ico, 16);
      const dt = el('dt', '', term);
      dt.prepend(mark);
      row.append(dt, el('dd', '', value));
      list.appendChild(row);
    });
    box.appendChild(list);
    return box;
  }

  // ---------- Rekabet profili (PyQuestHub; katılmamış ya da çevrimdışıysa hiç çizilmez) ----------
  let hubData = null; // son hub_state (yalnız bellekte)
  const hubActive = () => { try { return Boolean(root.PyQuestHub && root.PyQuestHub.active()); } catch (_) { return false; } };
  const hubView = () => (hubActive() ? hubProfile(hubData, root.PyQuestHub.LEAGUES) : null);

  // Yalnız görünen veri değişince yeniden çizer (server_time her yanıtta farklıdır).
  let hubShown = 'null';
  function setHub(state) {
    hubData = state;
    if (JSON.stringify(hubView()) !== hubShown && profileVisible()) render();
  }
  function refreshHub() {
    if (!hubActive()) return;
    try { Promise.resolve(root.PyQuestHub.state()).then(setHub, () => setHub(null)); } catch (_) { setHub(null); }
  }

  function statList(rows) {
    const list = el('dl', 'pqp-learn-grid');
    rows.forEach(([term, value]) => {
      const row = el('div', 'pqp-learn-item');
      row.append(el('dt', '', term), el('dd', '', value));
      list.appendChild(row);
    });
    return list;
  }

  function hubSection() {
    const data = hubView();
    hubShown = JSON.stringify(data);
    if (!data) return null;
    const num = (v) => (v === null ? '–' : fmtNum(v));
    const place = (v) => (v === null ? '–' : `#${fmtNum(v)}`);
    const box = el('section', 'pqp-section dash-card pqp-hub');
    const head = el('div', 'pqp-section-head');
    head.append(el('h3', '', tr('Rekabet profili')), el('span', 'pqp-hint', tr('Sunucunun doğruladığı değerler')));
    box.appendChild(head);

    const id = el('div', 'pqp-hub-id');
    if (data.league) {
      const chip = el('span', 'pqp-league');
      chip.append(root.PyQuestLeagueEmblem.create(data.tier, { size: 'lg', animated: true, decorative: true }), el('strong', '', tr('{name} Ligi', { name: lang() === 'en' ? data.league.en : data.league.tr })));
      id.appendChild(chip);
    }
    if (data.friendCode) {
      const code = el('span', 'pqp-friend-code');
      code.append(el('span', '', tr('Arkadaş kodu')), el('code', '', data.friendCode));
      id.appendChild(code);
    }
    box.appendChild(id);

    const week = data.weekPlace === null || data.weekSize === null ? place(data.weekPlace) : `${place(data.weekPlace)} / ${fmtNum(data.weekSize)}`;
    box.append(
      statList([[tr('Sunucu seviyesi'), num(data.level)], [tr('Sunucu XP'), num(data.xp)], [tr('Genel sıra'), place(data.rank)], [tr('Haftalık lig sırası'), week]]),
      el('h4', 'pqp-hub-sub', tr('Kişisel rekorlar')),
      statList([[tr('En iyi genel sıra'), place(data.bestRank)], [tr('Bu haftanın XP’si'), num(data.weekXp)],
        [tr('Sunucu serisi'), data.streak === null ? '–' : tr('{n} gün', { n: data.streak })],
        [tr('Sunucudaki dersler'), num(data.lessons)], [tr('Yenilen patron'), num(data.bosses)]]),
    );
    return box;
  }

  const pill = (tone, text) => el('span', `pqp-pill pqp-pill-${tone}`, text);

  const PHOTO_KEY = 'pyquest_photo_v1';
  // Ortadan kare kırpıp 256 px JPEG'e indirir; depoda küçük kalır.
  async function squarePhoto(file) {
    if (file.size > 10 * 1024 * 1024) throw new Error('too large');
    const bitmap = await createImageBitmap(file);
    const side = Math.min(bitmap.width, bitmap.height);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    canvas.getContext('2d').drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 256, 256);
    bitmap.close();
    return canvas.toDataURL('image/jpeg', 0.85);
  }

  function hero() {
    const xp = currentXp();
    const level = levelOf(xp);
    const rest = xp % XP_PER_LEVEL;
    const card = el('section', 'pqp-id');
    card.setAttribute('aria-label', tr('Profil'));

    const avatar = el('div', 'pqp-id-avatar');
    drawAvatar(avatar, 72);
    const photoBox = el('div', 'pqp-photo-actions');
    const file = el('input');
    Object.assign(file, { type: 'file', accept: 'image/png,image/jpeg,image/webp', hidden: true });
    const upload = el('button', 'pqp-btn', tr('Fotoğraf yükle'));
    upload.type = 'button';
    upload.addEventListener('click', () => file.click());
    const remove = el('button', 'pqp-btn', tr('Fotoğrafı kaldır'));
    remove.type = 'button';
    const redraw = () => {
      remove.hidden = !localStorage.getItem(PHOTO_KEY);
      avatar.textContent = '';
      drawAvatar(avatar, 72);
      refreshSidebar();
    };
    remove.hidden = !localStorage.getItem(PHOTO_KEY);
    remove.addEventListener('click', () => { localStorage.removeItem(PHOTO_KEY); redraw(); });
    file.addEventListener('change', async () => {
      const [picked] = file.files;
      file.value = '';
      if (!picked) return;
      try {
        localStorage.setItem(PHOTO_KEY, await squarePhoto(picked));
        redraw();
        announce(tr('Fotoğraf kaydedildi.'));
      } catch (_) {
        Animator?.showToast?.(tr('Bu görsel yüklenemedi.'), 'error');
      }
    });
    photoBox.append(avatar, upload, remove, file);

    const main = el('div', 'pqp-id-main');
    const form = el('form', 'pqp-name-form');
    const label = el('label', 'sr-only pqp-sr', tr('Profil adı'));
    label.htmlFor = 'pqp-name-input';
    const input = el('input', 'pqp-name-input');
    Object.assign(input, { id: 'pqp-name-input', type: 'text', maxLength: 32, value: profileName(), autocomplete: 'off', spellcheck: false });
    const save = el('button', 'pqp-name-save', tr('Kaydet'));
    save.type = 'submit';
    form.append(label, input, save);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (typeof saveProfileName === 'function') saveProfileName(input.value);
      refreshSidebar(); // saveProfileName avatarı baş harfle ezer
      input.value = profileName();
      announce(tr('Ad kaydedildi.'));
      avatar.textContent = '';
      drawAvatar(avatar, 72);
    });

    const hub = hubView();
    const badges = el('div', 'pqp-id-badges');
    badges.appendChild(pill('accent', tr('Seviye {n}', { n: level })));
    if (hub && hub.league) {
      const league = pill('reward', tr('{name} Ligi', { name: lang() === 'en' ? hub.league.en : hub.league.tr }));
      league.prepend(root.PyQuestLeagueEmblem.create(hub.tier, { size: 'xs', decorative: true }));
      badges.appendChild(league);
    }
    if (Eco()?.isCreator?.() && Cos()?.creatorBadge) { const slot = el('span', 'pqp-hero-title'); slot.appendChild(Cos().creatorBadge()); badges.appendChild(slot); }
    const titleEl = titleNode(equipped('title'));
    if (titleEl) { const slot = el('span', 'pqp-hero-title'); slot.appendChild(titleEl); badges.appendChild(slot); }
    const nameRow = el('div', 'pqp-id-namerow');
    nameRow.append(form, badges);
    main.appendChild(nameRow);

    if (hub && hub.friendCode) {
      const meta = el('p', 'pqp-caption', `${tr('Arkadaş kodu')} `);
      meta.appendChild(el('code', 'pqp-mono', hub.friendCode));
      main.appendChild(meta);
    }

    const bar = el('div', 'pqp-xp-bar');
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-label', tr('{n} XP', { n: xp }));
    bar.setAttribute('aria-valuemin', '0');
    bar.setAttribute('aria-valuemax', String(XP_PER_LEVEL));
    bar.setAttribute('aria-valuenow', String(rest));
    const fill = el('div', 'pqp-xp-fill');
    fill.style.width = `${(rest / XP_PER_LEVEL) * 100}%`;
    bar.appendChild(fill);
    main.append(bar, el('p', 'pqp-caption pqp-mono', `${fmtNum(rest)} / ${fmtNum(XP_PER_LEVEL)} XP · ${tr('Sonraki seviyeye {n} XP', { n: XP_PER_LEVEL - rest })}`));

    const edit = el('button', 'pqp-btn', tr('Profili düzenle'));
    edit.type = 'button';
    edit.dataset.pqpId = 'edit-name';
    edit.addEventListener('click', () => { input.focus(); input.select(); });

    card.append(photoBox, main, edit);
    return card;
  }

  // Dört özet kart; veri olmayan alt yazı çizilmez.
  function statCards() {
    const xp = currentXp();
    const done = typeof completedIds !== 'undefined' && completedIds instanceof Set ? completedIds.size : 0;
    const total = typeof LESSONS !== 'undefined' && Array.isArray(LESSONS) ? LESSONS.length : 0;
    const streak = typeof getStreak === 'function' ? getStreak() : 0;
    let best = 0;
    try { best = Number(root.PyQuestAchievements?.bestStreak?.()) || 0; } catch (_) { best = 0; }
    best = Math.max(best, streak);
    const cards = [
      [tr('Toplam XP'), fmtNum(xp), ''],
      [tr('Tamamlanan ders'), fmtNum(done), total ? tr('Toplam {n} dersten', { n: total }) : ''],
      [tr('En uzun seri'), tr('{n} gün', { n: best }), tr('Şu anki seri: {n} gün', { n: streak })],
      [tr('PyCoin'), fmtNum(Eco() ? Eco().coins() : 0), '', 'reward'],
    ];
    const row = el('dl', 'pqp-stat-row');
    cards.forEach(([term, value, cap, tone]) => {
      const c = el('div', 'pqp-stat');
      const dd = el('dd', `pqp-stat-value${tone ? ` is-${tone}` : ''}`, value);
      c.append(el('dt', 'pqp-overline', term), dd);
      if (cap) c.appendChild(el('dd', 'pqp-caption', cap));
      row.appendChild(c);
    });
    return row;
  }

  // Son 12 hafta: pyquest_activity_v1 ({ 'YYYY-AA-GG': xp }); hiç etkinlik yoksa panel çizilmez.
  function heatmapPanel() {
    let map = {};
    try { map = JSON.parse(root.localStorage.getItem('pyquest_activity_v1')) || {}; } catch (_) { map = {}; }
    if (typeof map !== 'object') map = {};
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(today);
    start.setDate(start.getDate() - ((today.getDay() + 6) % 7) - 77); // pazartesi başlar, 12 hafta
    const days = [];
    let max = 0;
    for (let i = 0; i < 84; i += 1) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const v = d <= today ? Math.max(0, Number(map[key]) || 0) : null;
      if (v > max) max = v;
      days.push([key, v]);
    }
    if (!max) return null;
    const box = el('section', 'pqp-panel');
    const head = el('div', 'pqp-panel-head');
    head.append(el('h3', '', tr('Çalışma geçmişi')), el('span', 'pqp-caption', tr('Son 12 hafta')));
    const grid = el('div', 'pqp-heat');
    grid.setAttribute('role', 'img');
    grid.setAttribute('aria-label', tr('Çalışma geçmişi'));
    days.forEach(([key, v]) => {
      const lvl = v === null ? -1 : v === 0 ? 0 : Math.min(3, Math.ceil((v / max) * 3));
      const cell = el('span', `pqp-heat-cell${lvl < 0 ? ' is-future' : ` lvl-${lvl}`}`);
      if (lvl >= 0) cell.title = `${key} · ${fmtNum(v)} XP`;
      grid.appendChild(cell);
    });
    const legend = el('div', 'pqp-heat-legend pqp-caption');
    legend.appendChild(el('span', '', tr('Az')));
    [0, 1, 2, 3].forEach((n) => legend.appendChild(el('span', `pqp-heat-cell lvl-${n}`)));
    legend.appendChild(el('span', '', tr('Çok')));
    box.append(head, grid, legend);
    return box;
  }

  // Kazanılan rozetler: vitrindeki özel rozetler + açılan ders rozetleri.
  function badgesPanel() {
    const list = el('ul', 'pqp-badge-list');
    readShowcase().forEach((id) => {
      const item = getItem(id);
      if (!item) return;
      const li = el('li', 'pqp-pill pqp-pill-neutral');
      li.appendChild(Cos() && typeof Cos().badgeChip === 'function' ? Cos().badgeChip(id) : itemPreview(item));
      li.appendChild(el('span', '', nameOf(item)));
      list.appendChild(li);
    });
    if (typeof BADGES !== 'undefined' && typeof completedIds !== 'undefined') {
      BADGES.filter((b) => { try { return b.check(completedIds); } catch (_) { return false; } }).forEach((b) => {
        const li = el('li', 'pqp-pill pqp-pill-accent');
        const ico = el('span', 'pqp-pill-icon');
        ico.setAttribute('aria-hidden', 'true');
        ico.innerHTML = Icn() ? Icn().badgeIcon(b.id, 16) : esc(b.icon || ''); // Icons.badgeIcon: uygulamanın kendi SVG'si
        li.append(ico, el('span', '', lang() === 'en' && b.en ? b.en.title : b.title));
        list.appendChild(li);
      });
    }
    if (!list.children.length) return null;
    const box = el('section', 'pqp-panel');
    const head = el('div', 'pqp-panel-head');
    head.appendChild(el('h3', '', tr('Rozetler')));
    box.append(head, list);
    return box;
  }

  // ---------- Paylaşılabilir profil kartı (1200x630 PNG) ----------
  // Yalnız canvas: ad ve unvan gibi metinler fillText ile çizilir (HTML yok). Logo uygulamanın kendi icon.png'si,
  // renkler o anki temanın CSS değişkenlerinden okunur. Dış kaynak yüklenmez.
  // shortcut: halka renkleri cosmetics.css'teki çerçevelerin yaklaşık kopyası; yeni çerçeve eklenince buraya da ekle.
  const FRAME_RING = {
    'frame-pixel': ['#8b7bff', '#2cc7e8', '#8b7bff', '#2cc7e8'],
    'frame-neon': ['#2cc7e8'],
    'frame-ice': ['#f0f9ff', '#7dd3fc', '#a5b4fc', '#e0f2fe', '#f0f9ff'],
    'frame-matrix': ['#22e55c', '#0b3d1a', '#22e55c', '#0b3d1a', '#22e55c'],
    'frame-gold': ['#fff3c4', '#e5b968', '#a8741a', '#f7d98a', '#b8862b', '#fff3c4'],
    'frame-fire': ['#ff4d00', '#ffb000', '#ff2a6d', '#ff7a00', '#ff4d00'],
    'frame-rainbow': ['#ff5f6d', '#ffc371', '#7cf29a', '#2cc7e8', '#8b7bff', '#f472b6', '#ff5f6d'],
    'frame-galaxy': ['#1e1b4b', '#6d28d9', '#2563eb', '#db2777', '#1e1b4b'],
    'frame-glitch': ['#ff2a6d', '#ff2a6d', '#2cc7e8', '#2cc7e8'],
  };
  const CARD_W = 1200;
  const CARD_H = 630;
  const EMOJI_FONT = '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';

  function loadLogo() {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null); // logo yoksa kart yine çizilir
      img.src = 'icon.png';
    });
  }

  async function drawProfileCard() {
    const canvas = doc.createElement('canvas');
    canvas.width = CARD_W;
    canvas.height = CARD_H;
    const ctx = canvas.getContext('2d');
    const css = root.getComputedStyle(doc.documentElement);
    const v = (name, fallback) => css.getPropertyValue(name).trim() || fallback;
    const family = root.getComputedStyle(doc.body).fontFamily || 'sans-serif';
    const font = (weight, size) => `${weight} ${size}px ${family}`;
    // Herhangi bir CSS rengini saydamlıkla yeniden yazar (canvas rengi #rrggbb ya da rgba(...) olarak normalleştirir).
    const rgba = (color, alpha) => {
      ctx.fillStyle = '#000000';
      ctx.fillStyle = color;
      const n = String(ctx.fillStyle);
      if (n[0] === '#') { const i = parseInt(n.slice(1, 7), 16); return `rgba(${i >> 16}, ${(i >> 8) & 255}, ${i & 255}, ${alpha})`; }
      const m = n.match(/[\d.]+/g) || [0, 0, 0];
      return `rgba(${m[0]}, ${m[1]}, ${m[2]}, ${alpha})`;
    };
    const c = {
      bg: v('--bg-app', '#060914'), card: v('--bg-solid-card', '#111a2e'), border: v('--border-default', 'rgba(255,255,255,0.12)'),
      text: v('--text-primary', '#ffffff'), text2: v('--text-secondary', '#c8d3e6'), muted: v('--text-muted', '#8d9ab3'),
      accent: v('--accent-primary', '#2cc7e8'), accent2: v('--accent-blue', '#8b7bff'), onBrand: v('--on-brand', '#071321'),
    };
    const rarityTone = (item) => v(`--rarity-${item.rarity}`, rarityOf(item)?.color || c.accent);
    if (doc.fonts && doc.fonts.ready) await doc.fonts.ready;
    const logo = await loadLogo();
    const fit = (text, max) => fitText(text, max, (s) => ctx.measureText(s).width);

    // Zemin + kart paneli (düz), köşede hafif vurgu ışığı
    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, CARD_W, CARD_H);
    ctx.beginPath();
    ctx.roundRect(40, 40, CARD_W - 80, CARD_H - 80, 28);
    ctx.fillStyle = c.card;
    ctx.fill();
    ctx.save();
    ctx.clip();
    const light = ctx.createRadialGradient(250, 330, 0, 250, 330, 460);
    light.addColorStop(0, rgba(c.accent, 0.18));
    light.addColorStop(1, rgba(c.accent, 0));
    ctx.fillStyle = light;
    ctx.fillRect(40, 40, CARD_W - 80, CARD_H - 80);
    ctx.restore();
    ctx.lineWidth = 2;
    ctx.strokeStyle = c.border;
    ctx.beginPath();
    ctx.roundRect(40, 40, CARD_W - 80, CARD_H - 80, 28);
    ctx.stroke();

    // Üst satır: logo + PyQuest, sağda depo adresi
    ctx.textBaseline = 'middle';
    if (logo) ctx.drawImage(logo, 80, 76, 48, 48);
    ctx.fillStyle = c.text;
    ctx.font = font(700, 28);
    ctx.textAlign = 'left';
    ctx.fillText('PyQuest', logo ? 140 : 80, 100);
    ctx.fillStyle = c.muted;
    ctx.font = font(600, 20);
    ctx.textAlign = 'right';
    ctx.fillText('github.com/kodvera/pyquest', CARD_W - 80, 100);

    // Avatar + çerçeve halkası
    const ax = 250;
    const ay = 335;
    const ringId = equipped('frame');
    // Canvas çerçeveleri (frame-engine) avatarın üstüne ortalanarak çizilir; renk tablosu yalnız eski CSS çerçeveleri için.
    const fx = ringId && root.PyQuestFrames && root.PyQuestFrames.has(ringId) ? root.PyQuestFrames.layer(ringId, 124) : null;
    const ring = fx ? null : FRAME_RING[ringId];
    ctx.beginPath();
    ctx.arc(ax, ay, 130, 0, Math.PI * 2);
    if (ring && ring.length > 1) {
      const grad = ctx.createConicGradient(-Math.PI / 2, ax, ay);
      ring.forEach((color, i) => grad.addColorStop(i / (ring.length - 1), color));
      ctx.fillStyle = grad;
    } else ctx.fillStyle = ring ? ring[0] : (ringId && !fx ? rgba(c.text, 0.3) : rgba(c.text, 0.12));
    ctx.fill();
    const photo = await new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = localStorage.getItem('pyquest_photo_v1') || '';
    });
    const face = null;
    ctx.beginPath();
    ctx.arc(ax, ay, ringId && !fx ? 114 : 124, 0, Math.PI * 2);
    if (face && face.glyph) ctx.fillStyle = c.bg;
    else {
      const brand = ctx.createLinearGradient(ax - 120, ay - 120, ax + 120, ay + 120);
      brand.addColorStop(0, c.accent);
      brand.addColorStop(1, c.accent2);
      ctx.fillStyle = brand;
    }
    ctx.fill();
    ctx.textAlign = 'center';
    if (face && face.glyph) {
      ctx.font = `112px ${EMOJI_FONT}`;
      ctx.fillStyle = c.text;
      ctx.fillText(face.glyph, ax, ay + 6);
    } else {
      ctx.font = font(800, 104);
      ctx.fillStyle = c.onBrand;
      ctx.fillText(initial(), ax, ay + 4);
    }
    if (photo) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(ax, ay, ringId && !fx ? 114 : 124, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(photo, ax - 124, ay - 124, 248, 248);
      ctx.restore();
    }
    if (fx) ctx.drawImage(fx, ax - fx.width / 2, ay - fx.height / 2);

    // Seviye hapı (avatarın altında)
    const xp = currentXp();
    const level = levelOf(xp);
    ctx.font = font(800, 24);
    const pill = tr('Seviye {n}', { n: level });
    const pw = ctx.measureText(pill).width + 44;
    ctx.beginPath();
    ctx.roundRect(ax - pw / 2, ay + 112, pw, 46, 23);
    ctx.fillStyle = c.accent;
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = c.card;
    ctx.stroke();
    ctx.fillStyle = c.onBrand;
    ctx.fillText(pill, ax, ay + 136);

    // Sağ sütun: ad, unvan, istatistikler, vitrin
    const x0 = 450;
    const colW = CARD_W - 80 - x0;
    ctx.textAlign = 'left';
    ctx.fillStyle = c.text;
    ctx.font = font(800, 56);
    ctx.fillText(fit(profileName(), colW), x0, 196);

    const title = getItem(equipped('title'));
    if (title) {
      const tone = rarityTone(title);
      ctx.font = font(650, 22);
      const label = fit(nameOf(title), colW - 40);
      const tw = ctx.measureText(label).width + 36;
      ctx.beginPath();
      ctx.roundRect(x0, 236, tw, 40, 20);
      ctx.fillStyle = rgba(tone, 0.16);
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = rgba(tone, 0.6);
      ctx.stroke();
      ctx.fillStyle = tone;
      ctx.fillText(label, x0 + 18, 257);
    }

    const done = typeof completedIds !== 'undefined' && completedIds instanceof Set ? completedIds.size : 0;
    const streak = typeof getStreak === 'function' ? Number(getStreak()) || 0 : 0;
    const stats = [
      [tr('Seviye'), String(level)],
      [tr('Toplam XP'), xp.toLocaleString(typeof LOCALE === 'string' ? LOCALE : 'tr-TR')],
      [tr('Tamamlanan ders'), String(done)],
      [tr('Günlük seri'), tr('{n} gün', { n: streak })],
    ];
    const gap = 16;
    const bw = (colW - gap * (stats.length - 1)) / stats.length;
    stats.forEach(([label, value], i) => {
      const bx = x0 + i * (bw + gap);
      ctx.beginPath();
      ctx.roundRect(bx, 304, bw, 108, 16);
      ctx.fillStyle = rgba(c.text, 0.05);
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = c.border;
      ctx.stroke();
      ctx.fillStyle = c.text;
      ctx.font = font(800, 36);
      ctx.fillText(fit(value, bw - 36), bx + 18, 344);
      ctx.fillStyle = c.muted;
      ctx.font = font(600, 15);
      ctx.fillText(fit(label, bw - 30), bx + 18, 386);
    });

    ctx.fillStyle = c.muted;
    ctx.font = font(650, 18);
    ctx.fillText(tr('Vitrin'), x0, 448);
    const shelf = readShowcase().map(getItem).filter(Boolean);
    if (!shelf.length) {
      ctx.fillStyle = c.text2;
      ctx.font = font(500, 20);
      ctx.fillText(tr('Henüz sergilenecek rozet yok.'), x0, 494);
    }
    let cx = x0;
    shelf.forEach((badge) => {
      const tone = rarityTone(badge);
      ctx.font = font(650, 20);
      const label = fit(nameOf(badge), 220);
      const w = ctx.measureText(label).width + 84;
      if (cx + w > x0 + colW) return;
      ctx.beginPath();
      ctx.roundRect(cx, 470, w, 52, 26);
      ctx.fillStyle = rgba(tone, 0.14);
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = rgba(tone, 0.55);
      ctx.stroke();
      ctx.font = font(650, 20);
      ctx.fillStyle = c.text;
      ctx.fillText(label, cx + 56, 496);
      cx += w + 12;
    });
    return canvas;
  }

  // Kartı çizip PNG olarak indirir (<a download> + toDataURL; yeni bağımlılık yok).
  async function saveProfileCard(button) {
    if (button) button.disabled = true;
    announce(tr('Profil kartı hazırlanıyor…'));
    try {
      const canvas = await drawProfileCard();
      const link = doc.createElement('a');
      link.href = canvas.toDataURL('image/png');
      link.download = 'pyquest-profil-karti.png';
      doc.body.appendChild(link);
      link.click();
      link.remove();
      announce(tr('Profil kartı hazır.'));
    } catch (_) {
      announce(tr('Profil kartı oluşturulamadı.'));
      if (Anim() && typeof Anim().showToast === 'function') Anim().showToast(esc(tr('Profil kartı oluşturulamadı.')), 'info', 'info');
    } finally {
      if (button) button.disabled = false;
    }
  }

  function render() {
    const host = doc.getElementById('profile-root');
    if (!host) return;
    const focusedId = doc.activeElement && doc.activeElement.closest && doc.activeElement.closest('#profile-root [data-pqp-id]')?.dataset.pqpId;
    const scroller = host.querySelector('.pqp-body');
    const scrollTop = scroller ? scroller.scrollTop : 0;

    host.textContent = '';
    host.classList.add('pqp-root');
    const top = el('header', 'path-topbar');
    const titles = el('div');
    titles.append(el('h2', '', tr('Profil')), el('p', '', tr('Görünümünü kişiselleştir, ödüllerini sergile')));
    const saveCard = el('button', 'duo-btn duo-ghost small-btn pqp-card-save');
    saveCard.type = 'button';
    saveCard.dataset.pqpId = 'card-save';
    saveCard.innerHTML = icon('award', 16);
    saveCard.append(el('span', '', tr('Profil kartını kaydet')));
    saveCard.addEventListener('click', () => saveProfileCard(saveCard));
    top.append(titles, saveCard);

    const body = el('div', 'pqp-body');
    liveRegion = el('p', 'pqp-sr');
    liveRegion.setAttribute('role', 'status');
    liveRegion.setAttribute('aria-live', 'polite');
    const side = el('div', 'pqp-side');
    [heatmapPanel(), badgesPanel()].forEach((p) => { if (p) side.appendChild(p); });
    const cols = el('div', 'pqp-cols');
    cols.appendChild(achievementsSection());
    if (side.children.length) cols.appendChild(side);
    body.append(liveRegion, hero(), statCards(), cols);
    const hub = hubSection();
    if (hub) body.appendChild(hub);
    if (!Cat()) body.appendChild(el('p', 'pqp-notice', tr('Kozmetik kataloğu yüklenemedi; yalnızca temel profil gösteriliyor.')));
    else {
      body.append(statsSection(), recentSection(), rewardsSection(), slotSection('frame', tr('Çerçeveler'), tr('Çerçeve yok')),
        slotSection('title', tr('Unvanlar'), tr('Unvan yok')), showcaseSection());
    }
    host.append(top, body);
    body.scrollTop = scrollTop;

    const track = body.querySelector('.pqp-track');
    const nextStep = track && track.querySelector('.is-next');
    if (nextStep) track.scrollLeft = Math.max(0, nextStep.offsetLeft - track.clientWidth / 2);
    if (focusedId) host.querySelector(`[data-pqp-id="${CSS.escape(focusedId)}"]`)?.focus();
  }

  const profileVisible = () => Boolean(doc.getElementById('profile-root')?.closest('.view.active'));

  let lastLevel = null;
  let bound = false;
  function onXp(event) {
    const level = Number(event.detail && event.detail.level) || currentLevel();
    // Seviye ekranı (levelup.js) varsa ödüller orada gösterilir; yoksa eski bildirimler.
    if (lastLevel !== null && level > lastLevel && !root.PyQuestLevelUp) {
      newRewards(items(), lastLevel, level).forEach((item, i) => {
        root.setTimeout(() => Anim() && Anim().showToast(esc(tr('Yeni ödül açıldı: {name}', { name: nameOf(item) })), 'gold', 'award'), 1200 + i * 600);
      });
    }
    lastLevel = level;
    refreshSidebar();
    // Sayfa burada çizilmez: awardXp hemen önce PyCoin verir ve pyquest:economy zaten yeniden çizer.
  }

  // Tekrar çağrılabilir: dinleyiciler bir kez bağlanır, kenar çubuğu her seferinde yenilenir.
  function init() {
    if (!bound) {
      bound = true;
      lastLevel = currentLevel();
      root.addEventListener('pyquest:xp', onXp);
      root.addEventListener('pyquest:hub-state', (event) => setHub(event.detail || null));
      let lastInventory = Eco() ? Eco().inventory() : [];
      root.addEventListener('pyquest:economy', (event) => {
        const inv = Array.isArray(event.detail?.inventory) ? event.detail.inventory : lastInventory;
        recordRecent(addedIds(lastInventory, inv));
        lastInventory = inv;
        refreshSidebar();
        if (profileVisible()) render();
      });
    }
    refreshSidebar();
  }

  // Sayfa açılışı (app.js): hemen çiz, sunucu verisini arkadan tazele. İç yeniden çizimler ağa gitmez.
  const open = () => { render(); refreshHub(); };

  return { ...pure, init, render: open, refreshSidebar, recordRecent, readRecent, showReward, drawProfileCard, saveProfileCard };
});
