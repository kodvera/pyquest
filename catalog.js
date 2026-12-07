// Kozmetik kataloğu (avatar, çerçeve, unvan, rozet) ve bunları çizen yardımcılar.
// PyQuestCatalog veri + kurallar (node'da require edilebilir); PyQuestCosmetics yalnızca tarayıcıda DOM üretir.
if (typeof EN === 'object') Object.assign(EN, {
  'Yaygın': 'Common', 'Nadir': 'Rare', 'Destansı': 'Epic', 'Efsanevi': 'Legendary',
  'Sıra Dışı': 'Uncommon', 'Mitik': 'Mythic', 'Sınırlı': 'Limited',
  'Avatar: {name}': 'Avatar: {name}', '{avatar}, {frame} çerçeve': '{avatar}, {frame} frame',
  'Unvan: {name}': 'Title: {name}', 'Rozet: {name}': 'Badge: {name}',
});

(function attachCatalog(root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else { root.PyQuestCatalog = api.PyQuestCatalog; root.PyQuestCosmetics = api.PyQuestCosmetics; }
})(globalThis, (root) => {
  // Canvas çerçeveleri: tarayıcıda frame-catalog.js önce yüklenir, testlerde require edilir.
  const FrameData = root.PyQuestFrameData || (typeof require === 'function' ? require('./frame-catalog.js') : null);
  const RARITY = {
    common: { name: 'Yaygın', en: 'Common', color: '#9baec4' },
    uncommon: { name: 'Sıra Dışı', en: 'Uncommon', color: '#4cc38a' },
    rare: { name: 'Nadir', en: 'Rare', color: '#4d86f7' },
    epic: { name: 'Destansı', en: 'Epic', color: '#a78bfa' },
    legendary: { name: 'Efsanevi', en: 'Legendary', color: '#e5b968' },
    mythic: { name: 'Mitik', en: 'Mythic', color: '#f0716b' },
    limited: { name: 'Sınırlı', en: 'Limited', color: '#5ad1e6' },
  };

  // [id, glyph, ad, en, açıklama, enDesc, fiyat, nadirlik, kaynak, açılış seviyesi]
  const AVATARS = [
    ['python', '🐍', 'Piton', 'Python', 'Her şey bir yılanla başladı.', 'It all started with a snake.', 0, 'common', 'default'],
    ['robot', '🤖', 'Robot', 'Robot', 'Bip bop, kod çalışıyor.', 'Beep boop, code is running.', 0, 'common', 'default'],
    ['fox', '🦊', 'Kurnaz Tilki', 'Clever Fox', 'Her hatanın kısayolunu bilir.', 'Knows a shortcut around every bug.', 0, 'common', 'level', 3],
    ['owl', '🦉', 'Gece Baykuşu', 'Night Owl', 'En iyi kod gece yarısı yazılır.', 'The best code is written at midnight.', 0, 'rare', 'level', 5],
    ['rocket', '🚀', 'Roket', 'Rocket', 'Programın kalkışa hazır.', 'Your program is ready for lift-off.', 0, 'rare', 'level', 8],
    ['alien', '👾', 'Piksel Uzaylı', 'Pixel Alien', 'Eski oyunlardan kaçıp geldi.', 'Escaped from a retro arcade game.', 0, 'epic', 'level', 12],
    ['wizard', '🧙', 'Kod Büyücüsü', 'Code Wizard', 'Tek satırla mucize yaratır.', 'Works miracles in a single line.', 0, 'epic', 'level', 16],
    ['dragon', '🐉', 'Ejderha', 'Dragon', 'Python ustalarının bekçisi.', 'Guardian of the Python masters.', 0, 'legendary', 'level', 20],
    ['coffee', '☕', 'Kahve Kupası', 'Coffee Mug', 'Kahveyi koda dönüştürür.', 'Turns coffee into code.', 80, 'common', 'shop'],
    ['hacker-cat', '😼', 'Hacker Kedi', 'Hacker Cat', 'Klavyenin üstünde uyur, yine de derler.', 'Sleeps on the keyboard, still compiles.', 120, 'common', 'shop'],
    ['octopus', '🐙', 'Çok Görevli Ahtapot', 'Multitasking Octopus', 'Sekiz kolla sekiz sekme.', 'Eight arms, eight tabs.', 150, 'common', 'shop'],
    ['ghost', '👻', 'Bug Hayaleti', 'Bug Ghost', 'Sadece demo sırasında görünür.', 'Only shows up during demos.', 200, 'rare', 'shop'],
    ['ninja', '🗡️', 'Kod Ninja', 'Code Ninja', 'Sessizce gelir, hatayı düzeltir.', 'Arrives silently, fixes the bug.', 250, 'rare', 'shop'],
    ['brain', '🧠', 'Büyük Beyin', 'Big Brain', 'Algoritmaları rüyasında çözer.', 'Solves algorithms in its sleep.', 300, 'rare', 'shop'],
    ['unicorn', '🦄', 'Tek Boynuz', 'Unicorn', 'İlk denemede çalışan kod kadar nadir.', 'As rare as code that works first try.', 450, 'epic', 'shop'],
    ['penguin', '🐧', 'Terminal Pengueni', 'Terminal Penguin', 'Görevlerini aksatmayanlara.', 'For those who never skip a quest.', 0, 'rare', 'quest'],
    ['dino', '🦖', 'Eski Kod Dinozoru', 'Legacy Dino', 'Uzun görev serisinin ödülü.', 'Reward for a long quest streak.', 0, 'epic', 'quest'],
  ];
  const FRAMES = [
    ['simple', 'Sade Halka', 'Simple Ring', 'Temiz ve şık.', 'Clean and neat.', 0, 'common', 'default'],
    ['pixel', 'Piksel Kenar', 'Pixel Edge', '8-bit nostaljisi.', '8-bit nostalgia.', 100, 'common', 'shop'],
    ['neon', 'Neon Camgöbeği', 'Cyan Neon', 'Karanlıkta parlar.', 'Glows in the dark.', 150, 'rare', 'shop'],
    ['ice', 'Buz Kristali', 'Ice Crystal', 'Soğukkanlı kodcular için.', 'For cool-headed coders.', 220, 'rare', 'shop'],
    ['matrix', 'Matrix Yeşili', 'Matrix Green', 'Yeşil karakter yağmuru.', 'A rain of green characters.', 0, 'rare', 'level', 10],
    ['gold', 'Altın Çerçeve', 'Gold Frame', 'Parlak ve gösterişli.', 'Shiny and showy.', 450, 'epic', 'shop'],
    ['fire', 'Ateş Çemberi', 'Ring of Fire', 'Kodun alev alıyor.', 'Your code is on fire.', 500, 'epic', 'shop'],
    ['rainbow', 'Gökkuşağı Girdabı', 'Rainbow Swirl', 'Dönen renk çemberi.', 'A spinning ring of colour.', 1000, 'legendary', 'shop'],
    ['galaxy', 'Yıldızlı Galaksi', 'Starry Galaxy', 'Avatarın bir galaksinin ortasında.', 'Your avatar at the heart of a galaxy.', 1200, 'legendary', 'shop'],
    ['glitch', 'Glitch', 'Glitch', 'Sistemde bir hata var... ama havalı.', 'Something is broken... in a cool way.', 0, 'legendary', 'quest'],
  ];
  const TITLES = [
    ['rookie', 'Çaylak Kodcu', 'Rookie Coder', 'Her usta bir gün çaylaktı.', 'Every master was once a rookie.', 0, 'common', 'default'],
    ['print', 'Print Ustası', 'Print Master', 'print() ile her şeyi çözer.', 'Solves everything with print().', 0, 'common', 'level', 2],
    ['indent', 'Indent Ninja', 'Indent Ninja', 'Dört boşluk, sıfır hata.', 'Four spaces, zero errors.', 0, 'common', 'level', 4],
    ['loop', 'Döngü Ustası', 'Loop Master', 'for ve while emrinde.', 'for and while at your command.', 0, 'rare', 'level', 7],
    ['list', 'Liste Lordu', 'List Lord', 'Köşeli parantezlerin hâkimi.', 'Ruler of square brackets.', 0, 'rare', 'level', 10],
    ['syntax', 'Syntax Sihirbazı', 'Syntax Sorcerer', 'SyntaxError ondan korkar.', 'SyntaxError fears this one.', 0, 'epic', 'level', 15],
    ['legend', 'Python Efsanesi', 'Python Legend', 'Yolun sonuna yaklaşanlara.', 'For those near the end of the road.', 0, 'legendary', 'level', 25],
    ['bug-hunter', 'Bug Avcısı', 'Bug Hunter', 'Hiçbir hata kaçamaz.', 'No bug escapes.', 150, 'common', 'shop'],
    ['night-owl', 'Gece Kuşu Geliştirici', 'Night Owl Developer', 'Gece 2, hâlâ kodluyor.', '2 a.m., still coding.', 200, 'rare', 'shop'],
    ['semicolon', 'Noktalı Virgül Kaçkını', 'Semicolon Escapee', 'Python sayesinde özgür.', 'Set free by Python.', 250, 'rare', 'shop'],
    ['recursion', 'Recursion Gezgini', 'Recursion Explorer', 'Recursion Gezgini olmak için önce Recursion Gezgini ol.', 'To become a Recursion Explorer, first become a Recursion Explorer.', 350, 'rare', 'shop'],
    ['error-whisperer', 'Hata Fısıldayan', 'Error Whisperer', 'Hata mesajlarını tek bakışta anlar.', 'Understands error messages at a glance.', 600, 'epic', 'shop'],
    ['oracle', 'Kod Kâhini', 'Code Oracle', 'Çıktıyı çalıştırmadan bilir.', 'Knows the output before running it.', 1200, 'legendary', 'shop'],
    ['streak-beast', 'Seri Canavarı', 'Streak Beast', 'Günlük görev serisini bozmayanlara.', 'For those who never break the quest streak.', 0, 'epic', 'quest'],
    ['treasure', 'Hazine Avcısı', 'Treasure Hunter', 'Çok sayıda görev tamamlayanlara.', 'For completing lots of quests.', 0, 'rare', 'quest'],
    ['weekly-champion', 'Haftanın Şampiyonu', 'Weekly Champion', 'Ligini haftanın birincisi olarak bitirenlere.', 'For finishing a week at the top of your league.', 0, 'epic', 'league'],
  ];
  const BADGES = [
    ['streak-7', '🔥', '7 Gün Görev Serisi', '7-Day Quest Streak', '7 gün üst üste günlük görev tamamla.', 'Finish daily quests 7 days in a row.', 0, 'epic', 'quest'],
    ['first-buy', '🛍️', 'İlk Alışveriş', 'First Purchase', 'Mağazadan ilk eşyanı al.', 'Buy your first item from the shop.', 0, 'common', 'quest'],
    ['collector', '💎', 'Koleksiyoncu', 'Collector', 'Birçok kozmetik eşya topla.', 'Collect lots of cosmetic items.', 0, 'epic', 'quest'],
    ['quest-master', '🎯', 'Görev Ustası', 'Quest Master', 'Bir günün tüm görevlerini bitir.', 'Finish every quest of a day.', 0, 'rare', 'quest'],
    ['night-shift', '🌙', 'Gece Mesaisi', 'Night Shift', 'Gece geç saatte kod çalıştır.', 'Run code late at night.', 0, 'rare', 'quest'],
    ['caffeine', '☕', 'Kafein Destekli', 'Caffeine Powered', 'Kodun yakıtı kahve.', 'Coffee is the fuel of code.', 120, 'common', 'shop'],
    ['zero-bug', '🐞', 'Sıfır Bug', 'Zero Bugs', 'Böceklere geçit yok.', 'No bugs allowed.', 400, 'epic', 'shop'],
    ['golden-snake', '🏆', 'Altın Piton', 'Golden Python', 'Vitrinin en parlak rozeti.', 'The shiniest badge in your showcase.', 1000, 'legendary', 'shop'],
    ['league-silver', '🥈', 'Gümüş Lig Rozeti', 'Silver League Badge', 'Gümüş Ligine yükselenlere.', 'For reaching the Silver League.', 0, 'rare', 'league'],
    ['league-gold', '🥇', 'Altın Lig Rozeti', 'Gold League Badge', 'Altın Ligine yükselenlere.', 'For reaching the Gold League.', 0, 'rare', 'league'],
    ['league-platinum', '💠', 'Platin Lig Rozeti', 'Platinum League Badge', 'Platin Ligine yükselenlere.', 'For reaching the Platinum League.', 0, 'epic', 'league'],
    ['league-diamond', '🔷', 'Elmas Lig Rozeti', 'Diamond League Badge', 'Elmas Ligine yükselenlere.', 'For reaching the Diamond League.', 0, 'epic', 'league'],
    ['league-master', '🎖️', 'Usta Lig Rozeti', 'Master League Badge', 'Usta Ligine yükselenlere.', 'For reaching the Master League.', 0, 'legendary', 'league'],
    ['league-grandmaster', '👑', 'Büyük Usta Lig Rozeti', 'Grandmaster League Badge', 'Büyük Usta Ligine yükselenlere.', 'For reaching the Grandmaster League.', 0, 'legendary', 'league'],
  ];

  const make = (slot, withGlyph) => (row) => {
    const [id, ...rest] = row;
    const glyph = withGlyph ? rest.shift() : undefined;
    const [name, en, desc, enDesc, price, rarity, source, unlockLevel] = rest;
    const item = { id: `${slot}-${id}`, slot, name, en, desc, enDesc, price, rarity, source };
    if (glyph) item.glyph = glyph;
    if (unlockLevel) item.unlockLevel = unlockLevel;
    if (slot === 'frame') item.category = 'classic';
    return item;
  };
  const ITEMS = [
    ...AVATARS.map(make('avatar', true)),
    ...FRAMES.map(make('frame', false)),
    ...(FrameData ? FrameData.items() : []),
    ...TITLES.map(make('title', false)),
    ...BADGES.map(make('badge', true)),
  ];
  const byId = new Map(ITEMS.map((item) => [item.id, item]));

  const isEn = () => typeof LANG !== 'undefined' && LANG === 'en';
  const tr = (text, vars) => (typeof t === 'function' ? t(text, vars) : text.replace(/\{(\w+)\}/g, (m, k) => (vars && k in vars ? vars[k] : m)));

  const PyQuestCatalog = {
    RARITY,
    CATEGORIES: FrameData ? FrameData.CATEGORIES : {},
    ITEMS,
    // Şu an mağazada satın alınabilir mi? (sınırlı sürümlerin son günü dahil)
    onSale(item, now = new Date()) {
      if (!item || item.source !== 'shop' || !(item.price > 0) || item.isAvailable === false) return false;
      if (!item.availableUntil) return true;
      const day = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      return day <= item.availableUntil;
    },
    get: (id) => byId.get(id) || null,
    bySlot: (slot) => ITEMS.filter((item) => item.slot === slot),
    nameOf: (item) => (item ? (isEn() ? item.en : item.name) : ''),
    descOf: (item) => (item ? (isEn() ? item.enDesc : item.desc) || '' : ''),
    // owns: PyQuestEconomy.owns gibi bir fonksiyon, ya da kimlik dizisi/Set.
    isAvailable(item, { level = 1, owns } = {}) {
      if (!item) return false;
      if (item.source === 'default') return true;
      if (item.unlockLevel && Number(level) >= item.unlockLevel) return true;
      if (typeof owns === 'function') return Boolean(owns(item.id));
      return Boolean(owns && (owns.has ? owns.has(item.id) : owns.includes(item.id)));
    },
  };

  // ---------- DOM (yalnızca tarayıcı) ----------
  const el = (tag, className, text) => {
    const node = root.document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const rarityVar = (node, item) => node.style.setProperty('--cos-rarity', `var(--rarity-${item?.rarity || 'common'}, ${RARITY[item?.rarity || 'common'].color})`);
  // Animasyonlu çerçeveler sistem "hareketi azalt" istiyorsa durur.
  const motionOff = () => (globalThis.PyQuestFrames ? !globalThis.PyQuestFrames.motionEnabled()
    : Boolean(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches));

  // Kullanıcının kendi fotoğrafı (yalnız bu bilgisayarda). Başkalarının avatarında photo: null verilir.
  const ownPhoto = () => {
    try {
      const value = globalThis.localStorage?.getItem('pyquest_photo_v1');
      return /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(value || '') ? value : null;
    } catch (_) { return null; }
  };

  function avatarNode({ avatar, frame, size = 40, initial, frameMode = 'auto', photo = ownPhoto() } = {}) {
    const face = PyQuestCatalog.get(avatar);
    const ring = PyQuestCatalog.get(frame);
    const wrap = el('span', 'cos-avatar');
    wrap.style.setProperty('--cos-size', `${Number(size) || 40}px`);
    const painted = Boolean(ring && ring.slot === 'frame' && globalThis.PyQuestFrames?.has(ring.id));
    if (painted) wrap.classList.add('cos-fx', `cos-${ring.id}`);
    else if (ring && ring.slot === 'frame') {
      wrap.classList.add('cos-framed', `cos-${ring.id}`);
      if (motionOff()) wrap.classList.add('cos-still');
    }
    const fallback = String(initial || '').trim().charAt(0).toLocaleUpperCase(isEn() ? 'en' : 'tr') || 'P';
    const inner = el('span', photo ? 'cos-avatar-face' : 'cos-avatar-face cos-avatar-initial', photo ? '' : fallback);
    if (photo) {
      const img = el('img', 'cos-avatar-photo');
      img.src = photo;
      img.alt = '';
      inner.appendChild(img);
    }
    inner.setAttribute('aria-hidden', 'true');
    wrap.appendChild(inner);
    if (painted) globalThis.PyQuestFrames.mount(wrap, ring.id, { size: Number(size) || 40, mode: frameMode });
    const label = tr('Avatar: {name}', { name: face ? PyQuestCatalog.nameOf(face) : fallback });
    wrap.setAttribute('role', 'img');
    wrap.setAttribute('aria-label', ring ? tr('{avatar}, {frame} çerçeve', { avatar: label, frame: PyQuestCatalog.nameOf(ring) }) : label);
    return wrap;
  }

  const PyQuestCosmetics = {
    // el'in içeriğini avatar + çerçeve ile değiştirir; çizilen düğümü döndürür.
    renderAvatar(target, options) {
      const node = avatarNode(options);
      target.replaceChildren(node);
      return node;
    },
    titleBadge(titleId) {
      const item = PyQuestCatalog.get(titleId);
      const node = el('span', `cos-title cos-r-${item ? item.rarity : 'common'}`, PyQuestCatalog.nameOf(item));
      rarityVar(node, item);
      node.setAttribute('aria-label', tr('Unvan: {name}', { name: PyQuestCatalog.nameOf(item) }));
      return node;
    },
    badgeChip(badgeId) {
      const item = PyQuestCatalog.get(badgeId);
      const node = el('span', `cos-badge-chip cos-r-${item ? item.rarity : 'common'}`);
      rarityVar(node, item);
      node.setAttribute('aria-label', tr('Rozet: {name}', { name: PyQuestCatalog.nameOf(item) }));
      const name = el('span', 'cos-badge-name', PyQuestCatalog.nameOf(item));
      name.setAttribute('aria-hidden', 'true');
      node.append(name);
      return node;
    },
    // Izgara kartları çerçeveyi yalnız üzerine gelince/odaklanınca oynatır (frameMode 'hover').
    bindFramePlay(node) {
      const play = (on) => node.querySelectorAll('.pqf-canvas').forEach((canvas) => root.PyQuestFrames?.play(canvas, on));
      node.addEventListener('pointerenter', () => play(true));
      node.addEventListener('pointerleave', () => play(false));
      node.addEventListener('focusin', () => play(true));
      node.addEventListener('focusout', (event) => { if (!node.contains(event.relatedTarget)) play(false); });
      return node;
    },
    // Kart önizlemesi: dekoratiftir (aria-hidden); kart adı ayrıca yazmalı.
    // Tüm türler aynı kare sahnede (cos-scene; boyutu kabın genişliği belirler, stili shop.css'te).
    // Avatar kuşanılmış çerçeveyle, çerçeve kuşanılmış avatarla çizilir.
    // frameMode: ızgarada 'hover' (bindFramePlay ile), tek başına vitrinde 'auto'.
    preview(item, { frameMode = 'hover' } = {}) {
      const box = el('div', `cos-preview cos-scene cos-preview-${item?.slot || 'empty'} cos-r-${item?.rarity || 'common'}`);
      box.setAttribute('aria-hidden', 'true');
      rarityVar(box, item);
      if (!item) return box;
      const eco = typeof PyQuestEconomy !== 'undefined' ? PyQuestEconomy : root.PyQuestEconomy;
      const worn = (slot) => { try { return eco?.equipped?.(slot) || null; } catch (_) { return null; } };
      const sceneAvatar = (options) => {
        const node = avatarNode({ ...options, size: 52, frameMode });
        node.style.setProperty('--cos-size', '56cqi'); // sahneyle ölçeklenir
        return node;
      };
      if (item.slot === 'avatar') box.appendChild(sceneAvatar({ avatar: item.id }));
      else if (item.slot === 'frame') box.appendChild(sceneAvatar({ avatar: worn('avatar') || 'avatar-python', frame: item.id }));
      else if (item.slot === 'title') {
        box.appendChild(PyQuestCosmetics.titleBadge(item.id));
        // Dar sahnede (≤72px) yazı yerine etiket simgesi gösterilir (shop.css @container).
        const icons = typeof Icons !== 'undefined' ? Icons : root.Icons;
        const tag = el('span', 'cos-pv-icon');
        if (icons?.svg) tag.innerHTML = icons.svg('tag', 20);
        box.appendChild(tag);
      } else if (item.slot === 'badge') box.appendChild(el('span', 'cos-medal', PyQuestCatalog.nameOf(item).charAt(0)));
      box.querySelectorAll('[aria-label]').forEach((node) => { node.removeAttribute('aria-label'); node.removeAttribute('role'); });
      return box;
    },
  };

  return { PyQuestCatalog, PyQuestCosmetics };
});
