// "Seviye atladın!" ekranı: pyquest:level-up olayını dinler, açılan seviye ödüllerini gösterir.
// Art arda gelen seviye atlamaları tek ekranda birleşir; ders kutlama penceresi açıksa kapanması beklenir.
// Saf mantık node'da require edilebilir; DOM kodu yalnızca tarayıcıda çalışır. profile.js'ten sonra yüklenir.
if (typeof EN === 'object') Object.assign(EN, {
  'Seviye atladın!': 'You levelled up!',
  'Seviye {a} → {b}': 'Level {a} → {b}',
  'Bu seviyede açılan ödüller': 'Rewards unlocked at this level',
  'Bu seviyelerde açılan ödüller': 'Rewards unlocked at these levels',
  'Sıradaki ödül Seviye {n}’de seni bekliyor.': 'Your next reward is waiting at level {n}.',
  'Öğrenmeye devam et, yeni ödüller yolda.': 'Keep learning, more rewards are on the way.',
  'Profilde gör': 'View in profile',
  'Yeni seviye: {n}': 'New level: {n}',
});

(function attachLevelUp(root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PyQuestLevelUp = api;
})(globalThis, (root) => {
  // ---------- Saf mantık ----------
  // Bekleyen seviye atlamasıyla yenisini birleştirir: en eski "previous", en yüksek "level".
  function mergeLevelUp(pending, detail) {
    const level = Math.floor(Number(detail && detail.level));
    if (!Number.isFinite(level) || level < 2) return pending || null;
    const prevRaw = Math.floor(Number(detail.previous));
    const previous = Number.isFinite(prevRaw) && prevRaw >= 1 && prevRaw < level ? prevRaw : level - 1;
    if (!pending) return { level, previous };
    return { level: Math.max(pending.level, level), previous: Math.min(pending.previous, previous) };
  }

  // previous < unlockLevel <= level aralığında açılan seviye ödülleri, seviyeye göre sıralı.
  const unlockedBetween = (items, previous, level) => (items || [])
    .filter((item) => item && item.source === 'level' && item.unlockLevel > previous && item.unlockLevel <= level)
    .sort((a, b) => a.unlockLevel - b.unlockLevel);

  const pure = { mergeLevelUp, unlockedBetween };
  if (typeof root.document === 'undefined') return pure;

  // ---------- Tarayıcı ----------
  const doc = root.document;
  const tr = (text, vars) => (typeof root.t === 'function' ? root.t(text, vars) : text.replace(/\{(\w+)\}/g, (m, k) => (vars && k in vars ? vars[k] : m)));
  const Cat = () => root.PyQuestCatalog;
  const Profile = () => root.PyQuestProfile;
  const UI = () => root.PyQuestUI;
  // SoundFX / Animator betiklerde `const` ile tanımlı: window'da değil, ortak global kapsamda durur.
  const Sfx = () => (typeof SoundFX !== 'undefined' ? SoundFX : root.SoundFX);
  const Anim = () => (typeof Animator !== 'undefined' ? Animator : root.Animator);
  const items = () => (Cat() && Array.isArray(Cat().ITEMS) ? Cat().ITEMS : []);
  const nameOf = (item) => (Cat() ? Cat().nameOf(item) : item.name);
  const reduced = () => (UI() ? UI().reducedMotion() : root.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const el = (tag, cls, text) => {
    const node = doc.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  let pending = null;
  let showing = false;
  let timer = null;

  const celebration = () => doc.getElementById('celebrate');
  const celebrationOpen = () => { const c = celebration(); return Boolean(c && !c.classList.contains('hidden')); };

  // Ders kutlaması açıksa kapanana kadar bekler (sınıf değişimini izler), sonra kısa bir nefes payı.
  function whenClear(fn) {
    if (!celebrationOpen()) { fn(); return; }
    const observer = new MutationObserver(() => {
      if (celebrationOpen()) return;
      observer.disconnect();
      root.setTimeout(fn, 250);
    });
    observer.observe(celebration(), { attributes: true, attributeFilter: ['class'] });
  }

  // study.js kutlamayı XP'den 500 ms sonra açar; bu yüzden kontrol ondan biraz sonra yapılır.
  function schedule(delay = 700) {
    root.clearTimeout(timer);
    timer = root.setTimeout(() => whenClear(show), delay);
  }

  function countUp(node, from, to) {
    if (reduced() || to - from < 1) { node.textContent = String(to); return; }
    const start = root.performance.now();
    const duration = Math.min(900, 300 + (to - from) * 150);
    const step = (now) => {
      const p = Math.min(1, (now - start) / duration);
      node.textContent = String(Math.round(from + (to - from) * (1 - (1 - p) ** 3)));
      if (p < 1) root.requestAnimationFrame(step);
    };
    node.textContent = String(from);
    root.requestAnimationFrame(step);
  }

  function rewardRow(item) {
    const li = el('li', 'pql-reward');
    const rarity = Cat() && Cat().RARITY && Cat().RARITY[item.rarity];
    const box = el('span', 'pql-reward-preview');
    // Ortak kare sahne; dar sahnede unvan kendiliğinden etiket simgesine döner (catalog.js + shop.css).
    if (root.PyQuestCosmetics) { try { box.appendChild(root.PyQuestCosmetics.preview(item, { frameMode: 'auto' })); } catch (_) { /* önizlemesiz */ } }
    const copy = el('span', 'pql-reward-copy');
    copy.append(el('strong', '', nameOf(item)), el('small', '', [rarity ? (typeof LANG !== 'undefined' && LANG === 'en' ? rarity.en : rarity.name) : '', tr('Seviye {n}', { n: item.unlockLevel })].filter(Boolean).join(' · ')));
    li.append(box, copy);
    return li;
  }

  async function show() {
    if (showing || !pending) return;
    if (!UI()) { pending = null; return; }
    const { level, previous } = pending;
    pending = null;
    showing = true;

    const rewards = unlockedBetween(items(), previous, level);
    if (Profile() && typeof Profile().recordRecent === 'function') Profile().recordRecent(rewards.map((item) => item.id));

    const body = el('div', 'pql-body');
    const medal = el('div', 'pql-medal');
    const num = el('span', 'pql-number', String(level));
    num.setAttribute('aria-hidden', 'true');
    medal.appendChild(num);
    const sr = el('p', 'pql-sr', tr('Yeni seviye: {n}', { n: level }));
    body.append(medal, sr);
    if (level - previous > 1) body.appendChild(el('p', 'pql-jump', tr('Seviye {a} → {b}', { a: previous, b: level })));

    if (rewards.length) {
      body.appendChild(el('h4', 'pql-heading', tr(level - previous > 1 ? 'Bu seviyelerde açılan ödüller' : 'Bu seviyede açılan ödüller')));
      const list = el('ul', 'pql-rewards');
      rewards.forEach((item) => list.appendChild(rewardRow(item)));
      body.appendChild(list);
    } else {
      const next = Profile() && typeof Profile().nextReward === 'function' ? Profile().nextReward(items(), (level - 1) * 200) : null;
      body.appendChild(el('p', 'pql-next', next ? tr('Sıradaki ödül Seviye {n}’de seni bekliyor.', { n: next.level }) : tr('Öğrenmeye devam et, yeni ödüller yolda.')));
    }

    const actions = [];
    if (rewards.length && root.PyQuestApp) actions.push({ label: tr('Profilde gör'), kind: 'ghost', value: 'profile', onClick: () => root.PyQuestApp.switchView('profile') });
    actions.push({ label: tr('Harika!'), kind: 'primary', value: 'ok' });

    const closed = UI().modal({ title: tr('Seviye atladın!'), body, actions, className: `pql-modal${reduced() ? ' pql-still' : ''}` });
    countUp(num, previous, level);
    if (Sfx() && typeof Sfx().levelUp === 'function') Sfx().levelUp();
    if (Anim() && typeof Anim().launchConfetti === 'function') Anim().launchConfetti();
    try { await closed; } finally {
      showing = false;
      if (pending) schedule(200);
    }
  }

  let bound = false;
  function init() {
    if (bound) return;
    bound = true;
    root.addEventListener('pyquest:level-up', (event) => {
      pending = mergeLevelUp(pending, event.detail);
      if (!showing) schedule();
    });
  }

  return { ...pure, init };
});
