// Oyun ekonomisi: PyCoin cüzdanı, envanter ve kuşanılan kozmetikler.
// Mağaza (shop.js), günlük görevler (quests.js) ve profil (profile.js) yalnızca bu API'yi kullanır.
// Veri yalnızca bu bilgisayardaki localStorage'da durur.
(function attachEconomy(root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PyQuestEconomy = api;
})(globalThis, (root) => {
  const KEYS = {
    coins: 'pyquest_coins_v1',          // harcanabilir PyCoin (sayı)
    earned: 'pyquest_coins_earned_v1',  // toplam kazanılan PyCoin (sayı)
    inventory: 'pyquest_inventory_v1',  // sahip olunan eşya kimlikleri (JSON dizi)
    equipped: 'pyquest_equipped_v1',    // yuva -> eşya kimliği (JSON nesne)
    acquired: 'pyquest_acquired_v1',    // eşya kimliği -> edinme tarihi (ISO); eski kayıtlarda yoktur
  };
  const SLOTS = ['avatar', 'frame', 'title', 'badge', 'effect'];
  const listeners = new Set();
  const store = () => root.localStorage;
  // Katalog ve mağaza kuralları tarayıcıda bu dosyadan sonra yüklenir: çağrı anında aranır.
  const nodeRequire = (file) => (typeof require === 'function' ? require(file) : null);
  const catalog = () => root.PyQuestCatalog || nodeRequire('./catalog.js')?.PyQuestCatalog || null;
  const shopRules = () => root.PyQuestShop || nodeRequire('./shop.js') || null;
  const level = () => {
    const app = root.PyQuestApp;
    if (app && typeof app.level === 'function') return Number(app.level()) || 1;
    return Math.floor((Number(store().getItem('pyquest_xp')) || 0) / 200) + 1;
  };

  function readNumber(key) {
    const value = Number(store().getItem(key));
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  }
  function readJSON(key, fallback, check) {
    try {
      const value = JSON.parse(store().getItem(key));
      return check(value) ? value : fallback;
    } catch (_) {
      return fallback;
    }
  }
  const isPlainObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

  function emit(reason) {
    const state = snapshot();
    listeners.forEach((listener) => { try { listener(state, reason); } catch (_) { /* dinleyici hatası ekonomiyi bozmasın */ } });
    if (typeof root.dispatchEvent === 'function' && typeof root.CustomEvent === 'function') {
      root.dispatchEvent(new root.CustomEvent('pyquest:economy', { detail: { ...state, reason } }));
    }
  }

  // Yapımcı: sunucu hub_state'te creator=true döndürünce leaderboard.js işaretler; çevrimdışı da geçerli kalsın diye saklanır.
  // shortcut: yerel bayrak elle yazılabilir, ama cüzdan zaten yerel (aşağıya bkz.); herkese görünen unvanı yalnız sunucu verir.
  const CREATOR_KEY = 'pyquest_creator_v1';
  const CREATOR_COINS = 999999999;
  const isCreator = () => store().getItem(CREATOR_KEY) === '1';
  function setCreator(on) {
    if (Boolean(on) === isCreator()) return;
    if (on) store().setItem(CREATOR_KEY, '1'); else store().removeItem(CREATOR_KEY);
    emit('creator');
  }
  // Yapımcıda bakiye düşülmez; saklanan gerçek bakiye olduğu gibi kalır.
  const debit = (n) => (isCreator() ? [] : [[KEYS.coins, String(coins() - n)]]);

  function coins() { return isCreator() ? CREATOR_COINS : readNumber(KEYS.coins); }
  function totalEarned() { return readNumber(KEYS.earned); }
  function inventory() { return readJSON(KEYS.inventory, [], (v) => Array.isArray(v) && v.every((id) => typeof id === 'string')); }
  function equippedMap() { return readJSON(KEYS.equipped, {}, (v) => isPlainObject(v) && Object.values(v).every((id) => typeof id === 'string')); }
  function acquiredMap() { return readJSON(KEYS.acquired, {}, (v) => isPlainObject(v) && Object.values(v).every((d) => typeof d === 'string')); }
  function acquiredAt(id) { return acquiredMap()[id] || null; }
  function snapshot() { return { coins: coins(), earned: totalEarned(), inventory: inventory(), equipped: equippedMap() }; }

  function addCoins(amount, reason = 'earn') {
    const n = Math.floor(Number(amount));
    if (!Number.isFinite(n) || n <= 0) return coins();
    store().setItem(KEYS.coins, String(readNumber(KEYS.coins) + n));
    store().setItem(KEYS.earned, String(totalEarned() + n));
    emit(reason);
    return coins();
  }

  // Yeterli PyCoin yoksa hiçbir şey değişmez ve false döner.
  function spend(amount, reason = 'spend') {
    const n = Math.floor(Number(amount));
    if (!Number.isFinite(n) || n < 0 || n > coins() || !commit(debit(n))) return false;
    emit(reason);
    return true;
  }

  function owns(id) { return inventory().includes(id) || (isCreator() && Boolean(catalog()?.get(id))); }

  // Ya hepsi yazılır ya hiçbiri: bir yazma hatasında önceki değerler geri konur.
  function commit(writes) {
    const before = writes.map(([key]) => store().getItem(key));
    try {
      writes.forEach(([key, value]) => store().setItem(key, value));
      return true;
    } catch (_) {
      writes.forEach(([key], i) => { try { if (before[i] === null) store().removeItem(key); else store().setItem(key, before[i]); } catch (_) { /* yapılacak başka şey yok */ } });
      return false;
    }
  }
  const grantWrites = (id, now) => [
    [KEYS.inventory, JSON.stringify([...inventory(), id])],
    [KEYS.acquired, JSON.stringify({ ...acquiredMap(), [id]: now.toISOString() })],
  ];

  function grant(id, reason = 'grant', now = new Date()) {
    if (typeof id !== 'string' || !id || owns(id) || !commit(grantWrites(id, now))) return false;
    emit(reason);
    return true;
  }

  // Bugünkü geçerli fiyat: katalog fiyatı ya da Günün Fırsatı indirimi (shop.js ile aynı kural).
  function priceFor(item, now = new Date()) {
    const rules = shopRules();
    const cat = catalog();
    if (!rules || !cat) return Math.floor(Number(item?.price) || 0);
    return rules.priceOf(item, rules.dailyDeal(cat.ITEMS, now));
  }

  // Bedeli düşüp eşyayı tek yazımda verir. Yalnız katalogda olan, şu an satışta olan, sahip olunmayan
  // eşya, bugünkü geçerli fiyattan ve bakiye yetiyorsa alınır; aksi halde hiçbir şey değişmez.
  // shortcut: cüzdan renderer'daki localStorage'da; elle düzenlemeye karşı koruma yok (ana sürece taşımak IPC değişikliği ister).
  function buy(id, price, now = new Date()) {
    const cat = catalog();
    const item = cat?.get(id);
    const n = Number(price);
    if (!item || !cat.onSale(item, now) || owns(id) || !Number.isInteger(n) || n <= 0 || n !== priceFor(item, now) || n > coins()) return false;
    if (!commit([...debit(n), ...grantWrites(id, now)])) return false;
    emit('buy');
    return true;
  }

  // Sürpriz Sandık: sabit sandık bedeli + satıştaki, sınırlı olmayan, sahip olunmayan tek eşya; tek yazım.
  function openChest(id, now = new Date()) {
    const cat = catalog();
    const rules = shopRules();
    const item = cat?.get(id);
    const cost = Number(rules?.CHEST_PRICE);
    if (!item || !rules?.chestEligible?.(item, now) || owns(id) || !(cost > 0) || cost > coins()) return false;
    if (!commit([...debit(cost), ...grantWrites(id, now)])) return false;
    emit('chest');
    return true;
  }

  function equipped(slot) { return equippedMap()[slot] || null; }

  // Varsayılan eşya ya da seviyesi gelmiş seviye ödülü envantere girmeden kuşanılabilir.
  function freeUnlocked(item) {
    const unlock = Number(item.unlockLevel) || 0;
    return item.source === 'default' || (unlock > 0 && level() >= unlock);
  }

  // id null ise yuva boşaltılır. Eşya katalogda olmalı, yuvası tutmalı ve sahip olunmalı
  // (free=true yalnız varsayılan ya da seviyesi gelmiş eşyalar için geçerlidir).
  function equip(slot, id, free = false) {
    if (!SLOTS.includes(slot)) return false;
    const map = equippedMap();
    if (id === null) delete map[slot];
    else {
      const item = typeof id === 'string' ? catalog()?.get(id) : null;
      if (!item || item.slot !== slot || !(owns(id) || (free && freeUnlocked(item)))) return false;
      map[slot] = id;
    }
    store().setItem(KEYS.equipped, JSON.stringify(map));
    emit('equip');
    return true;
  }

  // Satılık temalar kaldırıldı: envanterdeki theme-* eşyaları silinir, mağaza fiyatları bir kez iade edilir.
  // Eşyalar envanterden kalktığı için ikinci çağrı 0 döner. İade kazanç sayılmaz (earned değişmez).
  const REMOVED_THEME_PRICES = { 'theme-matrix': 400, 'theme-synthwave': 600, 'theme-gold-palace': 900, 'theme-sakura': 350 };
  function removeThemeItems() {
    const isTheme = (id) => id.startsWith('theme-');
    const owned = inventory();
    const map = equippedMap();
    const themes = owned.filter(isTheme);
    if (!themes.length && !('theme' in map)) return 0;
    const refund = themes.reduce((sum, id) => sum + (REMOVED_THEME_PRICES[id] || 0), 0);
    delete map.theme;
    const keys = [KEYS.inventory, KEYS.coins, KEYS.equipped];
    const before = keys.map((key) => store().getItem(key));
    try {
      store().setItem(KEYS.inventory, JSON.stringify(owned.filter((id) => !isTheme(id))));
      store().setItem(KEYS.coins, String(coins() + refund));
      store().setItem(KEYS.equipped, JSON.stringify(map));
    } catch (_) {
      // Yarım kalan göç geri alınır (iade ya kaybolmasın ya iki kez yapılmasın); sonraki açılışta yeniden denenir.
      keys.forEach((key, i) => { try { if (before[i] === null) store().removeItem(key); else store().setItem(key, before[i]); } catch (_) { /* yapılacak başka şey yok */ } });
      return 0;
    }
    emit('refund');
    return refund;
  }

  function onChange(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  return { KEYS, SLOTS, isCreator, setCreator, coins, totalEarned, inventory, acquiredAt, snapshot, addCoins, spend, owns, grant, priceFor, buy, openChest, equipped, equip, removeThemeItems, onChange };
});
