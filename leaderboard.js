// Dünya sıralaması: isteğe bağlı (opt-in) çevrimiçi sıralama. Sunucu: Supabase (PostgREST RPC), düz fetch.
// Katılmamış ya da sunucu yapılandırılmamışsa HİÇBİR ağ isteği atılmaz.
// Gönderilenler: takma ad, seviye/XP/ders sayıları, kuşanılan avatar/çerçeve/unvan kimlikleri. Başka bir şey yok.
// Saf mantık node'da require edilebilir (tests/leaderboard.test.js); DOM kodu yalnızca tarayıcıda çalışır.
if (typeof EN === 'object') Object.assign(EN, {
  'Dünya sıralaması': 'World leaderboard',
  'Dünyadaki PyQuest öğrencileriyle yarış': 'Compete with PyQuest learners around the world',
  'Sunucu henüz yapılandırılmadı': 'Server not configured yet',
  'Sıralama sunucusu ayarlanınca burada dünya sıralamasını göreceksin. Şu an hiçbir veri gönderilmiyor.':
    'Once the leaderboard server is set up you will see the world ranking here. No data is being sent right now.',
  'Sıralamaya katıl': 'Join the leaderboard',
  'Sıralamaya katılırsan takma adın, seviye/XP sayıların ve seçtiğin avatar/çerçeve/unvan kimlikleri sunucuya gönderilir. E-posta, gerçek ad, kod veya cihaz bilgisi gönderilmez.':
    'If you join, your nickname, level/XP numbers and the IDs of your chosen avatar/frame/title are sent to the server. No email, real name, code or device information is sent.',
  'Katılmak isteğe bağlıdır; istediğin zaman ayrılıp sunucudaki verini silebilirsin.':
    'Joining is optional; you can leave and delete your data on the server at any time.',
  'Takma ad': 'Nickname',
  '3–16 karakter: harf, rakam, _ veya -': '3–16 characters: letters, digits, _ or -',
  'Katıl': 'Join',
  'Katılınıyor…': 'Joining…',
  'Takma ad 3–16 karakter olmalı.': 'Nickname must be 3–16 characters.',
  'Takma adda yalnızca harf, rakam, _ ve - kullanılabilir.': 'Nickname can only contain letters, digits, _ and -.',
  'Bu takma ad kullanılamaz, başka bir ad seç.': 'This nickname is not allowed, pick another one.',
  'Bu takma ad alınmış, başka bir ad seç.': 'This nickname is taken, pick another one.',
  'Sıralamaya katıldın!': 'You joined the leaderboard!',
  'Günlük': 'Daily',
  'Haftalık': 'Weekly',
  'Aylık': 'Monthly',
  'Tüm Zamanlar': 'All time',
  'En başarılı Python öğrencileri': 'Top Python learners',
  'Sıralama dönemi': 'Leaderboard period',
  'Yenile': 'Refresh',
  'Yükleniyor…': 'Loading…',
  'Bu dönemde henüz kimse puan almadı. İlk sen ol!': 'Nobody has scored in this period yet. Be the first!',
  'İnternet yok — son yüklenen liste gösteriliyor': 'No internet — showing the last loaded list',
  'İnternet yok. Bağlanınca yenile.': 'No internet. Refresh once you are connected.',
  'Sunucu yanıt vermedi. Biraz sonra yenile.': 'The server did not respond. Refresh in a moment.',
  'Sunucu hatası. Biraz sonra tekrar dene.': 'Server error. Try again in a moment.',
  'Sunucu bu isteği reddetti.': 'The server rejected this request.',
  'Skor gönderilemedi: {msg}': 'Score could not be sent: {msg}',
  'Son güncelleme: {time}': 'Last updated: {time}',
  'Sen': 'You',
  'Sıran: {rank}': 'Your rank: {rank}',
  'Bu dönemde henüz puanın yok.': 'You have no points in this period yet.',
  '{n} XP': '{n} XP',
  '{n} ders': '{n} lessons',
  'Seviye {n}': 'Level {n}',
  '{rank}. sıra': 'Rank {rank}',
  '{name} adıyla katıldın.': 'You joined as {name}.',
  'Sıralamadan ayrıl ve verilerimi sil': 'Leave the leaderboard and delete my data',
  'Sıralamadan ayrılıp sunucudaki tüm verini silmek istiyor musun?': 'Leave the leaderboard and delete all your data on the server?',
  'Sıralamadan ayrıl': 'Leave the leaderboard',
  'Ayrıl ve sil': 'Leave and delete',
  'Sıralamadan ayrıldın, verilerin silindi.': 'You left the leaderboard, your data was deleted.',
  'Sunucuya ulaşılamadı; verilerin silinmedi. İnternete bağlanıp tekrar dene.':
    'Could not reach the server; your data was not deleted. Connect to the internet and try again.',
});

(function attachLeaderboard(root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PyQuestLeaderboard = api;
})(globalThis, (root) => {
  const STORE_KEY = 'pyquest_lb_v1';
  const CACHE_KEY = 'pyquest_lb_cache_v1';
  const PERIODS = ['day', 'week', 'month', 'all', 'lessons'];
  // Sunucudaki sınırlarla aynı (server/supabase-schema.sql).
  const LIMITS = { xp_day: 3000, xp_week: 15000, xp_month: 50000, xp_total: 100000, lessons: 200 };
  const XP_PER_LEVEL = 200;
  const SUBMIT_DEBOUNCE_MS = 30000;
  const FETCH_TIMEOUT_MS = 8000;
  const ID_RE = /^[a-z0-9-]{1,40}$/;
  const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
  const SECRET_RE = /^[0-9a-f]{64}$/;
  const NICK_CHARS_RE = /^[A-Za-z0-9_çğıöşüÇĞİÖŞÜ-]+$/;
  // Küçük kara liste; sunucudaki pq_nickname_ok ile aynı tutulmalı.
  const BAD_PARTS = ['orospu', 'yarrak', 'siktir', 'sikerim', 'sikik', 'amcık', 'amcik', 'pezevenk', 'kahpe', 'fuck', 'shit', 'bitch', 'admin', 'moderator'];
  const BAD_WORDS = ['amk', 'aq', 'sik', 'göt', 'got', 'piç', 'pic', 'mal', 'gerizekalı'];
  const SERVER_CODES = ['bad_identity', 'bad_nickname', 'bad_cosmetic', 'bad_values', 'bad_period', 'forbidden', 'rate_limited', 'nickname_taken'];

  const tr = (text, vars) => (typeof root.t === 'function' ? root.t(text, vars)
    : String(text).replace(/\{(\w+)\}/g, (m, k) => (vars && k in vars ? vars[k] : m)));
  const toInt = (value, max) => Math.min(max, Math.max(0, Math.floor(Number(value)) || 0));

  // ---------- Saf mantık ----------
  const pad = (n) => String(n).padStart(2, '0');
  const dateKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  // Yerel saate göre dönem anahtarları; hafta Pazartesi başlar.
  function periodKeys(now = new Date()) {
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
    return { day: dateKey(now), week: dateKey(monday), month: dateKey(new Date(now.getFullYear(), now.getMonth(), 1)) };
  }

  // history: pyquest_activity_v1 = { 'YYYY-MM-DD': xp }. Sunucu sınırlarına kırpılır (meşru ağır kullanıcı reddedilmesin).
  function periodTotals(history, now = new Date()) {
    const keys = periodKeys(now);
    const sums = { xp_day: 0, xp_week: 0, xp_month: 0 };
    if (history && typeof history === 'object') {
      Object.keys(history).forEach((key) => {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(key) || key > keys.day) return;
        const xp = Math.max(0, Math.floor(Number(history[key])) || 0);
        if (key === keys.day) sums.xp_day += xp;
        if (key >= keys.week) sums.xp_week += xp;
        if (key >= keys.month) sums.xp_month += xp;
      });
    }
    return {
      xp_day: Math.min(sums.xp_day, LIMITS.xp_day),
      xp_week: Math.min(sums.xp_week, LIMITS.xp_week),
      xp_month: Math.min(sums.xp_month, LIMITS.xp_month),
    };
  }

  // Boş dize = geçerli; aksi halde Türkçe hata metni (gösterirken tr() ile çevrilir).
  function validateNickname(name) {
    const nick = String(name ?? '').trim();
    if ([...nick].length < 3 || [...nick].length > 16) return 'Takma ad 3–16 karakter olmalı.';
    if (!NICK_CHARS_RE.test(nick)) return 'Takma adda yalnızca harf, rakam, _ ve - kullanılabilir.';
    const lower = nick.toLocaleLowerCase('tr-TR');
    const plain = nick.toLowerCase();
    if (BAD_WORDS.includes(lower) || BAD_WORDS.includes(plain)
      || BAD_PARTS.some((part) => lower.includes(part) || plain.includes(part))) return 'Bu takma ad kullanılamaz, başka bir ad seç.';
    return '';
  }

  // Gizli anahtar yalnız bu cihazda (pyquest_lb_v1) durur; yedeğe yazılmaz, gösterilmez. Sunucuda SHA-256 özeti saklanır.
  function newIdentity(cryptoObj = root.crypto) {
    const bytes = new Uint8Array(32);
    cryptoObj.getRandomValues(bytes);
    return { playerId: cryptoObj.randomUUID(), secret: Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('') };
  }

  function validIdentity(value) {
    return Boolean(value && typeof value === 'object' && UUID_RE.test(value.playerId) && SECRET_RE.test(value.secret)
      && typeof value.nickname === 'string' && !validateNickname(value.nickname));
  }

  // RPC submit_score gövdesi. Seviye sunucuda xp_total'dan hesaplanır, gönderilmez.
  function buildPayload({ identity, xpTotal, doneIds, lessons, equipped, history, now = new Date() }) {
    const done = new Set(Array.isArray(doneIds) || doneIds instanceof Set ? doneIds : []);
    const list = Array.isArray(lessons) ? lessons : [];
    const lessonsDone = Math.min(done.size, LIMITS.lessons);
    const pyDone = Math.min(list.filter((l) => l && done.has(l.id) && (l.track || 'python') === 'python').length, lessonsDone);
    const cosmetic = (slot) => {
      const id = equipped && typeof equipped === 'object' ? equipped[slot] : null;
      return typeof id === 'string' && ID_RE.test(id) ? id : null;
    };
    const keys = periodKeys(now);
    const totals = periodTotals(history, now);
    return {
      p_id: identity.playerId,
      p_secret: identity.secret,
      p_nickname: String(identity.nickname).trim(),
      p_avatar: cosmetic('avatar'),
      p_frame: cosmetic('frame'),
      p_title: cosmetic('title'),
      p_xp_total: toInt(xpTotal, LIMITS.xp_total),
      p_lessons_done: lessonsDone,
      p_py_lessons_done: pyDone,
      p_day_key: keys.day,
      p_xp_day: totals.xp_day,
      p_week_key: keys.week,
      p_xp_week: totals.xp_week,
      p_month_key: keys.month,
      p_xp_month: totals.xp_month,
    };
  }

  function decodeJwtRole(key) {
    try {
      const part = key.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(root.atob(part.padEnd(part.length + ((4 - (part.length % 4)) % 4), '='))).role || '';
    } catch (_) { return ''; }
  }
  const isJwt = (key) => key.split('.').length === 3;

  // Yalnızca https://<proje>.supabase.co (CSP connect-src ile aynı) ve gizli olmayan anahtar kabul edilir.
  function isConfigured(cfg) {
    if (!cfg || typeof cfg.url !== 'string' || typeof cfg.anonKey !== 'string') return false;
    const key = cfg.anonKey.trim();
    if (!key || /^sb_secret_/i.test(key) || (isJwt(key) && decodeJwtRole(key) === 'service_role')) return false;
    return /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(cfg.url.trim());
  }

  // Sunucudan gelen listeyi güvenilmez veri olarak temizler.
  function sanitizeRows(data) {
    if (!Array.isArray(data)) return [];
    return data.slice(0, 100).map((row) => {
      if (!row || typeof row !== 'object' || typeof row.nickname !== 'string' || !NICK_CHARS_RE.test(row.nickname)
        || [...row.nickname].length < 3 || [...row.nickname].length > 16) return null;
      const rank = Math.floor(Number(row.rank));
      if (!Number.isFinite(rank) || rank < 1) return null;
      const id = (v) => (typeof v === 'string' && ID_RE.test(v) ? v : null);
      return {
        rank,
        nickname: row.nickname,
        avatar: id(row.avatar),
        frame: id(row.frame),
        title: id(row.title),
        level: Math.max(1, toInt(row.level, 1000)),
        score: toInt(row.score, LIMITS.xp_total),
        xp_total: toInt(row.xp_total, LIMITS.xp_total),
        py_lessons_done: toInt(row.py_lessons_done, LIMITS.lessons),
      };
    }).filter(Boolean);
  }

  function sanitizeRank(data) {
    const row = Array.isArray(data) ? data[0] : data;
    if (!row || typeof row !== 'object') return null;
    const rank = Math.floor(Number(row.rank));
    if (!Number.isFinite(rank) || rank < 1) return null;
    return { rank, score: toInt(row.score, LIMITS.xp_total), total: toInt(row.total, 10_000_000) };
  }

  function rpcError(code) {
    const error = new Error(code);
    error.code = code;
    return error;
  }

  // PostgREST RPC çağrısı; 8 sn zaman aşımı. Hata kodları: offline, timeout, http_<durum> ya da sunucu kodu.
  async function rpc(cfg, name, body, fetchImpl = root.fetch, timeoutMs = FETCH_TIMEOUT_MS) {
    if (!isConfigured(cfg)) throw rpcError('not_configured');
    const key = cfg.anonKey.trim();
    const headers = { 'Content-Type': 'application/json', apikey: key };
    // Eski tip anon anahtarı JWT'dir ve Authorization'da da gönderilir; yeni "sb_publishable_" anahtarı yalnız apikey'de.
    if (isJwt(key)) headers.Authorization = `Bearer ${key}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      let res;
      try {
        res = await fetchImpl(`${cfg.url.trim().replace(/\/+$/, '')}/rest/v1/rpc/${name}`, {
          method: 'POST', headers, body: JSON.stringify(body), signal: controller.signal, credentials: 'omit', cache: 'no-store',
        });
      } catch (_) {
        throw rpcError(controller.signal.aborted ? 'timeout' : 'offline');
      }
      let data = null;
      try { const text = await res.text(); data = text ? JSON.parse(text) : null; } catch (_) { data = null; }
      if (!res.ok) {
        const message = data && typeof data.message === 'string' ? data.message : '';
        throw rpcError(SERVER_CODES.includes(message) ? message : `http_${res.status}`);
      }
      return data;
    } finally {
      clearTimeout(timer);
    }
  }

  function errorText(code) {
    if (code === 'offline') return 'İnternet yok. Bağlanınca yenile.';
    if (code === 'timeout') return 'Sunucu yanıt vermedi. Biraz sonra yenile.';
    if (code === 'nickname_taken') return 'Bu takma ad alınmış, başka bir ad seç.';
    if (code === 'bad_nickname') return 'Bu takma ad kullanılamaz, başka bir ad seç.';
    if (SERVER_CODES.includes(code)) return 'Sunucu bu isteği reddetti.';
    return 'Sunucu hatası. Biraz sonra tekrar dene.';
  }

  const pure = {
    PERIODS, LIMITS, STORE_KEY, CACHE_KEY, dateKey, periodKeys, periodTotals, validateNickname, newIdentity, validIdentity,
    buildPayload, isConfigured, sanitizeRows, sanitizeRank, rpc, errorText,
  };

  // ---------- Durum ve ağ ----------
  const store = () => root.localStorage;
  const config = () => root.PYQUEST_LEADERBOARD;
  function readJSON(key) {
    try { return JSON.parse(store().getItem(key)); } catch (_) { return null; }
  }
  function readIdentity() {
    const value = readJSON(STORE_KEY);
    return validIdentity(value) ? value : null;
  }
  const active = () => isConfigured(config()) && Boolean(readIdentity());

  const state = { period: 'day', loading: false, error: '', offline: false, rows: null, mine: null, at: 0, period_loaded: null, syncError: '', joining: false, joinError: '', joinDraft: '' };
  let submitTimer = null;
  let inflight = null;
  let bound = false;

  function readCache(period) {
    const cache = readJSON(CACHE_KEY);
    const entry = cache && typeof cache === 'object' ? cache[period] : null;
    if (!entry || typeof entry !== 'object') return null;
    const keys = periodKeys();
    if (keys[period] && entry.key !== keys[period]) return null; // dünkü günlük liste bugüne gösterilmez
    return { rows: sanitizeRows(entry.rows), mine: sanitizeRank(entry.mine), at: Math.max(0, Number(entry.at) || 0) };
  }
  function writeCache(period, rows, mine) {
    const cache = readJSON(CACHE_KEY);
    const next = cache && typeof cache === 'object' && !Array.isArray(cache) ? cache : {};
    next[period] = { key: periodKeys()[period] || null, at: Date.now(), rows, mine };
    try { store().setItem(CACHE_KEY, JSON.stringify(next)); } catch (_) { /* önbellek yazılamazsa liste yine gösterilir */ }
  }

  function localStats() {
    const lessons = typeof LESSONS !== 'undefined' && Array.isArray(LESSONS) ? LESSONS : [];
    let doneIds = typeof completedIds !== 'undefined' && completedIds instanceof Set ? completedIds : readJSON('pyquest_done');
    if (!(doneIds instanceof Set) && !Array.isArray(doneIds)) doneIds = [];
    const xpTotal = root.PyQuestApp && typeof root.PyQuestApp.xp === 'function'
      ? root.PyQuestApp.xp() : Number(store().getItem('pyquest_xp')) || 0;
    const eco = root.PyQuestEconomy;
    const equipped = {};
    if (eco && typeof eco.equipped === 'function') ['avatar', 'frame', 'title'].forEach((slot) => { equipped[slot] = eco.equipped(slot); });
    return { xpTotal, doneIds, lessons, equipped, history: readJSON('pyquest_activity_v1') || {} };
  }

  function retryLater(ms) {
    clearTimeout(submitTimer);
    submitTimer = setTimeout(() => { submitNow(); }, ms);
  }

  // Katılmamış ya da yapılandırılmamışsa hiçbir şey yapmaz (ağ isteği yok). Sonuç: true/false.
  function submitNow() {
    if (!active()) return Promise.resolve(false);
    if (inflight) return inflight;
    clearTimeout(submitTimer);
    const identity = readIdentity();
    inflight = rpc(config(), 'submit_score', buildPayload({ identity, ...localStats() }))
      .then(() => { state.syncError = ''; return true; })
      .catch((error) => {
        if (error.code === 'rate_limited') { retryLater(21000); return false; }
        state.syncError = tr('Skor gönderilemedi: {msg}', { msg: tr(errorText(error.code)) });
        return false;
      })
      .finally(() => { inflight = null; if (isVisible()) paint(); });
    return inflight;
  }

  function scheduleSubmit() {
    if (!active()) return;
    clearTimeout(submitTimer);
    submitTimer = setTimeout(() => { submitNow(); }, SUBMIT_DEBOUNCE_MS);
  }

  async function load(period = state.period) {
    if (!active()) return;
    state.loading = true;
    state.error = '';
    paint();
    const cfg = config();
    const identity = readIdentity();
    const key = periodKeys()[period] || null;
    try {
      const [rows, mine] = await Promise.all([
        rpc(cfg, 'top_players', { period, lim: 50, p_key: key }),
        rpc(cfg, 'my_rank', { p_id: identity.playerId, period, p_key: key }),
      ]);
      if (state.period !== period) return;
      Object.assign(state, { rows: sanitizeRows(rows), mine: sanitizeRank(mine), at: Date.now(), offline: false, period_loaded: period });
      writeCache(period, state.rows, state.mine);
    } catch (error) {
      if (state.period !== period) return;
      const cached = readCache(period);
      const noNet = error.code === 'offline' || error.code === 'timeout';
      if (cached && noNet) Object.assign(state, { ...cached, offline: true, period_loaded: period });
      else Object.assign(state, { rows: null, mine: null, offline: false, period_loaded: period, error: tr(errorText(error.code)) });
    } finally {
      if (state.period === period) { state.loading = false; paint(); }
    }
  }

  async function join(nickname, input) {
    const nick = String(nickname || '').trim();
    const problem = validateNickname(nick);
    if (problem) { state.joinError = tr(problem); paint(); input?.focus(); return; }
    if (!isConfigured(config())) return;
    state.joining = true;
    state.joinError = '';
    paint();
    const identity = { ...newIdentity(), nickname: nick };
    try {
      await rpc(config(), 'submit_score', buildPayload({ identity, ...localStats() }));
      store().setItem(STORE_KEY, JSON.stringify(identity));
      (typeof Animator !== 'undefined' ? Animator : null)?.showToast(escapeHtml(tr('Sıralamaya katıldın!')), 'success', 'trophy');
      state.joining = false;
      state.rows = null;
      load();
    } catch (error) {
      // Kayıt sunucuda oluşmadıysa yerel kimlik saklanmaz; kullanıcı yeniden deneyebilir.
      state.joining = false;
      state.joinError = tr(errorText(error.code));
      paint();
    }
  }

  async function leave() {
    const identity = readIdentity();
    if (!identity) return;
    const ask = root.PyQuestUI?.confirm
      ? root.PyQuestUI.confirm({ title: tr('Sıralamadan ayrıl'), message: tr('Sıralamadan ayrılıp sunucudaki tüm verini silmek istiyor musun?'), confirmLabel: tr('Ayrıl ve sil'), danger: true })
      : Promise.resolve(typeof root.confirm !== 'function' || root.confirm(tr('Sıralamadan ayrılıp sunucudaki tüm verini silmek istiyor musun?')));
    if (!(await ask)) return;
    try {
      await rpc(config(), 'delete_player', { p_id: identity.playerId, p_secret: identity.secret });
    } catch (error) {
      if (!SERVER_CODES.includes(error.code)) {
        state.syncError = tr('Sunucuya ulaşılamadı; verilerin silinmedi. İnternete bağlanıp tekrar dene.');
        paint();
        return;
      }
      // Sunucu reddettiyse (ör. kayıt zaten yok) yerel veri yine temizlenir.
    }
    clearTimeout(submitTimer);
    store().removeItem(STORE_KEY);
    store().removeItem(CACHE_KEY);
    Object.assign(state, { rows: null, mine: null, at: 0, period_loaded: null, syncError: '', error: '', offline: false });
    (typeof Animator !== 'undefined' ? Animator : null)?.showToast(escapeHtml(tr('Sıralamadan ayrıldın, verilerin silindi.')), 'success', 'check');
    paint();
  }

  // ---------- Arayüz (yalnız textContent; sunucu verisi asla innerHTML'e girmez) ----------
  const doc = root.document;
  const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const host = () => doc && doc.getElementById('leaderboard-root');
  const isVisible = () => Boolean(host()?.closest('.view.active'));
  const locale = () => (typeof LOCALE === 'string' ? LOCALE : 'tr-TR');
  const fmt = (n) => Number(n).toLocaleString(locale());
  const TAB_LABELS = { day: 'Günlük', week: 'Haftalık', month: 'Aylık', all: 'Tüm Zamanlar', lessons: 'En başarılı Python öğrencileri' };

  function el(tag, cls, text) {
    const node = doc.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function avatarFor(row, size) {
    const box = el('span', 'lb-avatar');
    box.setAttribute('aria-hidden', 'true');
    const cat = root.PyQuestCatalog;
    const known = (id) => (id && cat && typeof cat.get === 'function' && cat.get(id) ? id : null);
    const avatar = known(row.avatar);
    const frame = known(row.frame);
    const initial = [...row.nickname][0].toLocaleUpperCase(locale());
    if ((avatar || frame) && typeof root.PyQuestCosmetics?.renderAvatar === 'function') {
      try { root.PyQuestCosmetics.renderAvatar(box, { avatar, frame, size, initial }); return box; } catch (_) { box.textContent = ''; }
    }
    box.classList.add('lb-initial');
    box.textContent = initial;
    return box;
  }

  function titleFor(row) {
    const cat = root.PyQuestCatalog;
    if (!row.title || !cat || typeof cat.get !== 'function' || !cat.get(row.title) || typeof root.PyQuestCosmetics?.titleBadge !== 'function') return null;
    try { return root.PyQuestCosmetics.titleBadge(row.title); } catch (_) { return null; }
  }

  const scoreText = (score) => (state.period === 'lessons' ? tr('{n} ders', { n: fmt(score) }) : tr('{n} XP', { n: fmt(score) }));

  function rowNode(row, isMe) {
    const li = el('li', `lb-row${row.rank <= 3 ? ` lb-top lb-top-${row.rank}` : ''}${isMe ? ' lb-me' : ''}`);
    const rank = el('span', 'lb-rank', String(row.rank));
    rank.setAttribute('aria-label', tr('{rank}. sıra', { rank: row.rank }));
    const who = el('span', 'lb-who');
    const name = el('span', 'lb-name', row.nickname);
    if (isMe) name.appendChild(el('span', 'lb-you', tr('Sen')));
    who.appendChild(name);
    const title = titleFor(row);
    if (title) who.appendChild(title);
    li.append(rank, avatarFor(row, 34), who, el('span', 'lb-level', tr('Seviye {n}', { n: row.level })), el('span', 'lb-score', scoreText(row.score)));
    return li;
  }

  function tabs() {
    const list = el('div', 'lb-tabs');
    list.setAttribute('role', 'tablist');
    list.setAttribute('aria-label', tr('Sıralama dönemi'));
    PERIODS.forEach((period) => {
      const selected = period === state.period;
      const btn = el('button', `lb-tab${selected ? ' is-active' : ''}`, tr(TAB_LABELS[period]));
      btn.type = 'button';
      btn.id = `lb-tab-${period}`;
      btn.dataset.period = period;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(selected));
      btn.setAttribute('aria-controls', 'lb-panel');
      btn.tabIndex = selected ? 0 : -1;
      btn.addEventListener('click', () => selectPeriod(period));
      btn.addEventListener('keydown', (event) => {
        const i = PERIODS.indexOf(period);
        const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: PERIODS.length - 1 }[event.key];
        if (to === undefined) return;
        event.preventDefault();
        selectPeriod(PERIODS[(to + PERIODS.length) % PERIODS.length], true);
      });
      list.appendChild(btn);
    });
    return list;
  }

  function selectPeriod(period, focus) {
    if (!PERIODS.includes(period)) return;
    if (period !== state.period) {
      state.period = period;
      const cached = readCache(period);
      Object.assign(state, cached ? { ...cached, period_loaded: period } : { rows: null, mine: null, period_loaded: null });
      load(period);
    }
    paint();
    if (focus) host()?.querySelector(`#lb-tab-${period}`)?.focus();
  }

  function setupCard() {
    const card = el('section', 'lb-card lb-notice');
    card.append(el('h3', '', tr('Sunucu henüz yapılandırılmadı')),
      el('p', '', tr('Sıralama sunucusu ayarlanınca burada dünya sıralamasını göreceksin. Şu an hiçbir veri gönderilmiyor.')));
    return card;
  }

  function joinCard() {
    const card = el('section', 'lb-card lb-join');
    card.setAttribute('aria-labelledby', 'lb-join-title');
    const heading = el('h3', '', tr('Sıralamaya katıl'));
    heading.id = 'lb-join-title';
    const form = el('form', 'lb-join-form');
    form.noValidate = true;
    const label = el('label', 'lb-label', tr('Takma ad'));
    label.htmlFor = 'lb-nickname';
    const input = el('input', 'lb-input');
    Object.assign(input, { id: 'lb-nickname', type: 'text', maxLength: 16, autocomplete: 'off', spellcheck: false });
    input.setAttribute('aria-describedby', 'lb-nick-hint lb-join-error');
    // Profil adı (gerçek ad olabilir) bilerek önerilmez.
    input.value = state.joinDraft;
    input.addEventListener('input', () => { state.joinDraft = input.value; });
    const hint = el('p', 'lb-hint', tr('3–16 karakter: harf, rakam, _ veya -'));
    hint.id = 'lb-nick-hint';
    const error = el('p', 'lb-error', state.joinError);
    error.id = 'lb-join-error';
    error.setAttribute('role', 'alert');
    if (state.joinError) input.setAttribute('aria-invalid', 'true');
    const btn = el('button', 'duo-btn duo-cyan', tr(state.joining ? 'Katılınıyor…' : 'Katıl'));
    btn.type = 'submit';
    btn.disabled = state.joining;
    form.addEventListener('submit', (event) => { event.preventDefault(); if (!state.joining) join(input.value, input); });
    const row = el('div', 'lb-join-row');
    row.append(input, btn);
    form.append(label, row, hint, error);
    card.append(heading,
      el('p', 'lb-privacy', tr('Sıralamaya katılırsan takma adın, seviye/XP sayıların ve seçtiğin avatar/çerçeve/unvan kimlikleri sunucuya gönderilir. E-posta, gerçek ad, kod veya cihaz bilgisi gönderilmez.')),
      el('p', 'lb-hint', tr('Katılmak isteğe bağlıdır; istediğin zaman ayrılıp sunucudaki verini silebilirsin.')),
      form);
    return card;
  }

  function boardPanel(identity) {
    const panel = el('section', 'lb-panel');
    panel.id = 'lb-panel';
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', `lb-tab-${state.period}`);
    const status = el('p', 'lb-status');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    const showing = state.period_loaded === state.period && state.rows;
    if (state.loading && !showing) status.textContent = tr('Yükleniyor…');
    else if (state.error) { status.textContent = state.error; status.classList.add('is-error'); }
    else if (state.offline) { status.textContent = tr('İnternet yok — son yüklenen liste gösteriliyor'); status.classList.add('is-warn'); }
    else if (state.at && showing) status.textContent = tr('Son güncelleme: {time}', { time: new Date(state.at).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' }) });
    panel.appendChild(status);
    if (state.syncError) { const sync = el('p', 'lb-status is-error', state.syncError); sync.setAttribute('role', 'alert'); panel.appendChild(sync); }

    if (showing) {
      if (!state.rows.length) panel.appendChild(el('p', 'lb-empty', tr('Bu dönemde henüz kimse puan almadı. İlk sen ol!')));
      else {
        const list = el('ol', 'lb-list');
        list.setAttribute('aria-label', tr(TAB_LABELS[state.period]));
        const meInList = state.rows.some((row) => row.nickname.toLowerCase() === identity.nickname.toLowerCase());
        state.rows.forEach((row) => list.appendChild(rowNode(row, row.nickname.toLowerCase() === identity.nickname.toLowerCase())));
        panel.appendChild(list);
        if (!meInList) {
          const mine = el('div', 'lb-mine');
          if (state.mine) {
            const me = rowNode({ rank: state.mine.rank, nickname: identity.nickname, level: Math.floor(Math.max(0, Number(root.PyQuestApp?.xp?.()) || 0) / XP_PER_LEVEL) + 1,
              score: state.mine.score, ...ownCosmetics() }, true);
            me.setAttribute('aria-label', tr('Sıran: {rank}', { rank: state.mine.rank }));
            mine.appendChild(el('ol', 'lb-list')).appendChild(me);
          } else mine.appendChild(el('p', 'lb-empty', tr('Bu dönemde henüz puanın yok.')));
          panel.appendChild(mine);
        }
      }
    }
    return panel;
  }

  function ownCosmetics() {
    const eco = root.PyQuestEconomy;
    const get = (slot) => { const id = eco && typeof eco.equipped === 'function' ? eco.equipped(slot) : null; return typeof id === 'string' && ID_RE.test(id) ? id : null; };
    return { avatar: get('avatar'), frame: get('frame'), title: get('title') };
  }

  function paint() {
    const target = host();
    if (!target) return;
    const focusedPeriod = doc.activeElement?.closest?.('#leaderboard-root .lb-tab')?.dataset.period;
    const focusedInput = doc.activeElement?.id === 'lb-nickname';
    target.textContent = '';
    target.classList.add('lb-root');
    const configured = isConfigured(config());
    const identity = configured ? readIdentity() : null;

    const top = el('header', 'path-topbar lb-topbar');
    const titles = el('div');
    titles.append(el('h2', '', tr('Dünya sıralaması')), el('p', '', tr('Dünyadaki PyQuest öğrencileriyle yarış')));
    top.appendChild(titles);
    if (identity) {
      const refresh = el('button', 'duo-btn duo-ghost small-btn lb-refresh', tr('Yenile'));
      refresh.type = 'button';
      refresh.disabled = state.loading;
      refresh.addEventListener('click', () => { submitNow(); load(); });
      top.appendChild(refresh);
    }

    const body = el('div', 'lb-body');
    if (!configured) body.appendChild(setupCard());
    else if (!identity) body.appendChild(joinCard());
    else {
      body.append(tabs(), boardPanel(identity));
      const foot = el('footer', 'lb-foot');
      const leaveBtn = el('button', 'duo-btn duo-ghost small-btn lb-leave', tr('Sıralamadan ayrıl ve verilerimi sil'));
      leaveBtn.type = 'button';
      leaveBtn.addEventListener('click', leave);
      foot.append(el('p', 'lb-hint', tr('{name} adıyla katıldın.', { name: identity.nickname })), leaveBtn);
      body.appendChild(foot);
    }
    target.append(top, body);
    if (focusedPeriod) target.querySelector(`#lb-tab-${focusedPeriod}`)?.focus();
    if (focusedInput) target.querySelector('#lb-nickname')?.focus();
  }

  // Görünüm açılınca app.js çağırır.
  function render() {
    if (active() && !state.loading && (state.period_loaded !== state.period || Date.now() - state.at > 60000)) {
      const cached = readCache(state.period);
      if (cached && !state.rows) Object.assign(state, { ...cached, period_loaded: state.period });
      load();
      return;
    }
    paint();
  }

  // Uygulama açılışında bir kez (tekrar çağrılması zararsız).
  function init() {
    if (!bound && typeof root.addEventListener === 'function') {
      bound = true;
      root.addEventListener('pyquest:xp', scheduleSubmit);
    }
    return submitNow();
  }

  return { ...pure, init, render, submitNow };
});
