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
  };
  const SLOTS = ['avatar', 'frame', 'title', 'theme', 'badge', 'effect'];
  const listeners = new Set();
  const store = () => root.localStorage;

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

  function coins() { return readNumber(KEYS.coins); }
  function totalEarned() { return readNumber(KEYS.earned); }
  function inventory() { return readJSON(KEYS.inventory, [], (v) => Array.isArray(v) && v.every((id) => typeof id === 'string')); }
  function equippedMap() { return readJSON(KEYS.equipped, {}, (v) => isPlainObject(v) && Object.values(v).every((id) => typeof id === 'string')); }
  function snapshot() { return { coins: coins(), earned: totalEarned(), inventory: inventory(), equipped: equippedMap() }; }

  function addCoins(amount, reason = 'earn') {
    const n = Math.floor(Number(amount));
    if (!Number.isFinite(n) || n <= 0) return coins();
    store().setItem(KEYS.coins, String(coins() + n));
    store().setItem(KEYS.earned, String(totalEarned() + n));
    emit(reason);
    return coins();
  }

  // Yeterli PyCoin yoksa hiçbir şey değişmez ve false döner.
  function spend(amount, reason = 'spend') {
    const n = Math.floor(Number(amount));
    if (!Number.isFinite(n) || n < 0 || n > coins()) return false;
    store().setItem(KEYS.coins, String(coins() - n));
    emit(reason);
    return true;
  }

  function owns(id) { return inventory().includes(id); }

  function grant(id, reason = 'grant') {
    if (typeof id !== 'string' || !id || owns(id)) return false;
    store().setItem(KEYS.inventory, JSON.stringify([...inventory(), id]));
    emit(reason);
    return true;
  }

  // Fiyatı düşüp eşyayı tek adımda verir; zaten sahipse veya para yetmezse false.
  function buy(id, price) {
    if (owns(id) || !spend(price, 'buy')) return false;
    return grant(id, 'buy');
  }

  function equipped(slot) { return equippedMap()[slot] || null; }

  // id null ise yuva boşaltılır. Sahip olunmayan eşya kuşanılamaz (free=true: ücretsiz/seviye ödülü).
  function equip(slot, id, free = false) {
    if (!SLOTS.includes(slot)) return false;
    const map = equippedMap();
    if (id === null) delete map[slot];
    else if (typeof id === 'string' && (free || owns(id))) map[slot] = id;
    else return false;
    store().setItem(KEYS.equipped, JSON.stringify(map));
    emit('equip');
    return true;
  }

  function onChange(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  return { KEYS, SLOTS, coins, totalEarned, inventory, snapshot, addCoins, spend, owns, grant, buy, equipped, equip, onChange };
});
