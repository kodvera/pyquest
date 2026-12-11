// Rekabet Merkezi çekirdeği ve dünya sıralaması: isteğe bağlı (opt-in). Sunucu: Supabase (PostgREST RPC), düz fetch.
// Sözleşme: docs/hub-contract.md. Katılmamış ya da sunucu yapılandırılmamışsa HİÇBİR ağ isteği atılmaz.
// Gönderilenler: takma ad, kuşanılan avatar/çerçeve/unvan kimlikleri ve etkinlik kimlikleri. XP sayısı gönderilmez.
// Saf mantık node'da require edilebilir (tests/leaderboard.test.js); DOM kodu yalnızca tarayıcıda çalışır.
(function attachLeaderboard(root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PyQuestLeaderboard = api;
})(globalThis, (root) => {
  const STORE_KEY = 'pyquest_lb_v1';
  const CACHE_KEY = 'pyquest_lb_cache_v1';
  const QUEUE_KEY = 'pyquest_hub_queue_v1';
  // { playerId, profile, lost }: sunucuya en son gönderilen profil ve "sunucuda kaydım yok" işareti. Gizli veri içermez.
  const SYNC_KEY = 'pyquest_hub_sync_v1';
  const SCOPES = ['all', 'week'];
  const SECTIONS = ['board', 'league', 'friends'];
  const LEAGUES = Object.freeze([
    ['bronze', 'Bronz', 'Bronze'], ['silver', 'Gümüş', 'Silver'], ['gold', 'Altın', 'Gold'], ['platinum', 'Platin', 'Platinum'],
    ['diamond', 'Elmas', 'Diamond'], ['master', 'Usta', 'Master'], ['grandmaster', 'Büyük Usta', 'Grandmaster'],
  ].map(([id, trName, en]) => Object.freeze({ id, tr: trName, en })));
  const KINDS = ['lesson', 'exam', 'boss', 'review'];
  const QUEUE_MAX = 200;
  const BATCH_SIZE = 20;
  const DAY_MS = 86400000;
  const LOCKED_TTL_MS = 7 * DAY_MS;
  const LOCKED_RETRY_MS = 600000;
  const WRITE_GAP_MS = 3500;
  const ENQUEUE_DEBOUNCE_MS = 5000;
  const BACKOFF_MS = [30000, 120000, 600000];
  const STATE_TTL_MS = 30000;
  const MAX_XP = 10_000_000;
  const FETCH_TIMEOUT_MS = 8000;
  const ID_RE = /^[a-z0-9-]{1,40}$/;
  const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
  const SECRET_RE = /^[0-9a-f]{64}$/;
  const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  const FRIEND_CODE_RE = /^[0-9A-HJKMNP-TV-Z]{8}$/;
  const NICK_CHARS_RE = /^[A-Za-z0-9_çğıöşüÇĞİÖŞÜ-]+$/;
  // Küçük kara liste; sunucudaki pq_nickname_ok ile aynı tutulmalı.
  const BAD_PARTS = ['orospu', 'yarrak', 'siktir', 'sikerim', 'sikik', 'amcık', 'amcik', 'pezevenk', 'kahpe', 'fuck', 'shit', 'bitch', 'admin', 'moderator'];
  const BAD_WORDS = ['amk', 'aq', 'sik', 'göt', 'got', 'piç', 'pic', 'mal', 'gerizekalı'];
  const IDENTITY_CODES = ['bad_identity', 'not_joined', 'forbidden'];
  const SERVER_CODES = [...IDENTITY_CODES, 'bad_nickname', 'nickname_taken', 'bad_cosmetic', 'bad_values', 'bad_scope', 'bad_code', 'rate_limited', 'no_reward', 'server_busy'];
  const READ_ONLY = ['hub_state', 'hub_leaderboard', 'hub_friends'];

  const tr = (text, vars) => (typeof root.t === 'function' ? root.t(text, vars)
    : String(text).replace(/\{(\w+)\}/g, (m, k) => (vars && k in vars ? vars[k] : m)));
  const toInt = (value, max) => Math.min(max, Math.max(0, Math.floor(Number(value)) || 0));
  const intOrNull = (value, min = 1, max = MAX_XP) => (Number.isInteger(value) && value >= min && value <= max ? value : null);
  const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
  const idOrNull = (value) => (typeof value === 'string' && ID_RE.test(value) ? value : null);

  // ---------- Saf mantık ----------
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

  // Kuşanılan kozmetik kimlikleri; geçersiz değer null gider.
  function cosmeticIds(equipped) {
    const get = (slot) => idOrNull(isObject(equipped) ? equipped[slot] : null);
    return { avatar: get('avatar'), frame: get('frame'), title: get('title') };
  }

  // İlk katılımdaki geçmiş aktarımı: yalnız etkinlik kimlikleri.
  function buildProgress({ doneIds, exams, bosses } = {}) {
    const refs = (list, max) => [...new Set(list.map(String).filter((ref) => ID_RE.test(ref)))].slice(0, max);
    const keysWhere = (map, ok) => (isObject(map) ? Object.keys(map).filter((key) => ok(map[key])) : []);
    return {
      lessons: refs(Array.isArray(doneIds) || doneIds instanceof Set ? [...doneIds] : [], 300),
      exams: refs(keysWhere(exams, (e) => e?.passed), 100),
      bosses: refs(keysWhere(bosses, (b) => b?.wins > 0), 100),
    };
  }

  function joinPayload(identity, { equipped, ...progress } = {}) {
    const own = cosmeticIds(equipped);
    return {
      p_id: identity.playerId, p_secret: identity.secret, p_nickname: String(identity.nickname).trim(),
      p_avatar: own.avatar, p_frame: own.frame, p_title: own.title, p_progress: buildProgress(progress),
    };
  }

  // ---------- Etkinlik kuyruğu ----------
  const cleanQueue = (queue) => (Array.isArray(queue) ? queue.filter((e) => isObject(e) && KINDS.includes(e.kind)
    && typeof e.ref === 'string' && ID_RE.test(e.ref) && Number.isFinite(e.at)) : []);
  const utcDay = (ms) => Math.floor(ms / DAY_MS);
  const entryKey = (e) => `${e.kind}|${e.ref}|${e.at}`;
  const without = (queue, entries) => { const gone = new Set(entries.map(entryKey)); return queue.filter((e) => !gone.has(entryKey(e))); };

  // Aynı etkinlik iki kez eklenmez (tekrar cevabı: günde bir). Taşarsa önce en eski tekrar atılır.
  function addToQueue(queue, { kind, ref, assist } = {}, now = Date.now()) {
    const list = cleanQueue(queue);
    const id = typeof ref === 'number' || typeof ref === 'string' ? String(ref) : '';
    if (!KINDS.includes(kind) || !ID_RE.test(id)) return list;
    if (list.some((e) => e.kind === kind && e.ref === id && (kind !== 'review' || utcDay(e.at) === utcDay(now)))) return list;
    list.push({ kind, ref: id, ...(kind === 'lesson' ? { assist: toInt(assist, 3) } : {}), at: now });
    while (list.length > QUEUE_MAX) list.splice(Math.max(0, list.findIndex((e) => e.kind === 'review')), 1);
    return list;
  }

  const nextBatch = (queue, now = Date.now()) => cleanQueue(queue).filter((e) => !(e.after > now)).slice(0, BATCH_SIZE);

  // Sunucuya giden etkinlikler: XP sayısı asla yoktur.
  const reportEvents = (batch) => batch.map(({ kind, ref, assist }) => (kind === 'lesson' ? { kind, ref, assist: toInt(assist, 3) } : { kind, ref }));

  // hub_report sonuçlarını kuyruğa uygular (sözleşme §3).
  function applyResults(queue, batch, results, now = Date.now()) {
    const status = new Map((Array.isArray(results) ? results : []).filter(isObject).map((r) => [r.i, r.status]));
    const outcome = new Map(batch.map((e, i) => [entryKey(e), status.get(i)]));
    return cleanQueue(queue).map((e) => {
      const key = entryKey(e);
      if (!outcome.has(key)) return e;
      const result = outcome.get(key);
      if (['awarded', 'duplicate', 'unknown', 'invalid'].includes(result)) return null;
      if (result === 'locked' && now - e.at > LOCKED_TTL_MS) return null;
      return { ...e, after: result === 'capped' ? (utcDay(now) + 1) * DAY_MS : now + LOCKED_RETRY_MS };
    }).filter(Boolean);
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

  // ---------- Sunucu verisi (güvenilmez) temizliği ----------
  function sanitizeCard(row) {
    if (!isObject(row) || typeof row.nickname !== 'string' || !NICK_CHARS_RE.test(row.nickname)
      || [...row.nickname].length < 3 || [...row.nickname].length > 16) return null;
    return {
      nickname: row.nickname, ...cosmeticIds(row),
      level: Math.max(1, toInt(row.level, MAX_XP)), xp: toInt(row.xp, MAX_XP), league: toInt(row.league, LEAGUES.length - 1),
      creator: row.creator === true,
    };
  }

  function sanitizeRows(data) {
    if (!Array.isArray(data)) return [];
    return data.slice(0, 100).map((row) => {
      const card = sanitizeCard(row);
      const place = card && intOrNull(row.place);
      if (!place) return null;
      return { ...card, place, change: intOrNull(row.change, -MAX_XP), week_xp: intOrNull(row.week_xp, 0), me: row.me === true };
    }).filter(Boolean);
  }

  const dateOrNull = (value) => (typeof value === 'string' && DATE_RE.test(value) ? value : null);
  const clockFields = (data) => ({
    server_time: toInt(data?.server_time, Number.MAX_SAFE_INTEGER), week_start: dateOrNull(data?.week_start),
    week_end: toInt(data?.week_end, Number.MAX_SAFE_INTEGER), season: toInt(data?.season, 100000),
  });

  function sanitizeBoard(data) {
    const champs = isObject(data?.champions) ? data.champions : {};
    return {
      rows: sanitizeRows(data?.rows),
      champions: {
        week_start: dateOrNull(champs.week_start),
        rows: (Array.isArray(champs.rows) ? champs.rows.slice(0, LEAGUES.length) : []).map((row) => {
          const card = sanitizeCard(row);
          return card && { ...card, week_xp: toInt(row.week_xp, MAX_XP) };
        }).filter(Boolean),
      },
    };
  }

  function sanitizeResult(row) {
    const week = isObject(row) ? dateOrNull(row.week_start) : null;
    if (!week) return null;
    return {
      week_start: week, league_before: toInt(row.league_before, 6), league_after: toInt(row.league_after, 6),
      outcome: idOrNull(row.outcome), place: intOrNull(row.place), group_size: toInt(row.group_size, MAX_XP), xp: toInt(row.xp, MAX_XP),
    };
  }

  function sanitizeState(data) {
    const card = sanitizeCard(data?.me);
    if (!card) return null;
    const me = data.me;
    const league = isObject(data.league) ? data.league : {};
    const last = sanitizeResult(data.last_result);
    return {
      me: {
        ...card, rank: intOrNull(me.rank), change: intOrNull(me.change, -MAX_XP), best_rank: intOrNull(me.best_rank),
        lessons: toInt(me.lessons, MAX_XP), py_lessons: toInt(me.py_lessons, MAX_XP), bosses: toInt(me.bosses, MAX_XP),
        streak: toInt(me.streak, MAX_XP), week_xp: toInt(me.week_xp, MAX_XP),
        friend_code: typeof me.friend_code === 'string' && FRIEND_CODE_RE.test(me.friend_code) ? me.friend_code : null,
      },
      league: {
        tier: toInt(league.tier, 6), size: toInt(league.size, MAX_XP), place: intOrNull(league.place),
        promote: toInt(league.promote, MAX_XP), demote: toInt(league.demote, MAX_XP),
        promote_min_xp: toInt(league.promote_min_xp, MAX_XP), rows: sanitizeRows(league.rows),
      },
      rewards: (Array.isArray(data.rewards) ? data.rewards.slice(0, 10) : []).map((row) => {
        const base = sanitizeResult(row);
        return base && { ...base, coins: toInt(row.coins, 100000), items: (Array.isArray(row.items) ? row.items : []).filter(idOrNull) };
      }).filter(Boolean),
      last_result: last && { ...last, claimed: data.last_result.claimed === true },
      ...clockFields(data),
    };
  }

  // Haftanın UTC Pazartesi tarihi (sunucudaki week_start ile aynı biçim).
  function weekKey(ms) {
    const day = utcDay(ms);
    return new Date((day - ((day + 3) % 7)) * DAY_MS).toISOString().slice(0, 10);
  }

  // Sunucu saatine göre hafta sonuna kalan süre (ms).
  const timeLeft = ({ serverOffsetMs, weekEnd }, now = Date.now()) => Math.max(0, weekEnd - (now + serverOffsetMs));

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
    const texts = {
      offline: 'İnternet yok. Bağlanınca yenile.',
      timeout: 'Sunucu yanıt vermedi. Biraz sonra yenile.',
      nickname_taken: 'Bu takma ad alınmış, başka bir ad seç.',
      bad_nickname: 'Bu takma ad kullanılamaz, başka bir ad seç.',
      bad_identity: 'Kimlik bilgin bozulmuş. Yeniden katılman gerekiyor.',
      not_joined: 'Sunucuda kaydın bulunamadı. Yeniden katılabilirsin.',
      forbidden: 'Sunucuda kaydın bulunamadı. Yeniden katılabilirsin.',
      rate_limited: 'Çok sık istek gönderildi. Biraz sonra tekrar dene.',
      bad_code: 'Geçersiz arkadaş kodu.',
      no_reward: 'Bu hafta için alınacak ödül yok.',
      server_busy: 'Sunucu şu an meşgul. Biraz sonra tekrar dene.',
    };
    if (Object.hasOwn(texts, code)) return texts[code];
    if (SERVER_CODES.includes(code)) return 'Sunucu bu isteği reddetti.';
    return 'Sunucu hatası. Biraz sonra tekrar dene.';
  }

  const pure = {
    SCOPES, STORE_KEY, CACHE_KEY, QUEUE_KEY, SYNC_KEY, LEAGUES, validateNickname, newIdentity, validIdentity,
    cosmeticIds, buildProgress, joinPayload, addToQueue, nextBatch, reportEvents, applyResults,
    isConfigured, sanitizeCard, sanitizeRows, sanitizeBoard, sanitizeState, weekKey, timeLeft, rpc, errorText,
  };

  // ---------- Durum ve ağ ----------
  const store = () => root.localStorage;
  const config = () => root.PYQUEST_LEADERBOARD;
  function readJSON(key) {
    try { return JSON.parse(store().getItem(key)); } catch (_) { return null; }
  }
  function writeJSON(key, value) {
    try { store().setItem(key, JSON.stringify(value)); } catch (_) { /* depo yazılamazsa uygulama çalışmaya devam eder */ }
  }
  function readIdentity() {
    const value = readJSON(STORE_KEY);
    return validIdentity(value) ? value : null;
  }
  function syncInfo(identity) {
    const info = readJSON(SYNC_KEY);
    return identity && info?.playerId === identity.playerId ? info : {};
  }
  function active() {
    const identity = isConfigured(config()) ? readIdentity() : null;
    return Boolean(identity) && !syncInfo(identity).lost;
  }
  const sameIdentity = (identity) => readIdentity()?.playerId === identity.playerId;
  const readQueue = () => cleanQueue(readJSON(QUEUE_KEY));

  const ui = { section: 'board', scope: 'all', loading: false, error: '', offline: false, board: null, boardScope: '', at: 0, syncError: '', joining: false, joinError: '', joinDraft: '', consent: false, animated: '', rolledWeek: 0, tab: null, period: 'week' };
  // consent bilerek yalnız bellekte: her katılımda veri gönderimi yeniden açıkça onaylanır (eski bir onay sessizce yeniden kullanılmaz).
  const hubClock = { serverOffsetMs: 0, weekEnd: 0, season: 0 };
  const hub = { state: null, at: 0, gen: 0, pending: null, pendingGen: -1 };
  let timer = null;
  let ticker = null;
  let inflight = null;
  let failures = 0;
  let loadSeq = 0;
  let pendingIdentity = null; // yanıtı kaybolan katılım aynı kimlikle yinelenir (sunucuda yetim kayıt kalmasın)
  let bound = false;

  const clock = () => ({ ...hubClock });
  function noteClock(data) {
    const c = clockFields(data);
    if (c.server_time && c.week_end) Object.assign(hubClock, { serverOffsetMs: c.server_time - Date.now(), weekEnd: c.week_end, season: c.season });
  }
  const dropState = () => { hub.at = 0; hub.gen += 1; };

  function announce(detail) {
    if (typeof root.dispatchEvent === 'function' && typeof root.CustomEvent === 'function') {
      root.dispatchEvent(new root.CustomEvent('pyquest:hub-state', { detail }));
    }
  }

  function forgetSession() {
    clearTimeout(timer);
    failures = 0;
    dropState();
    hub.state = null;
    loadSeq += 1;
    Object.assign(ui, { section: 'board', loading: false, error: '', offline: false, board: null, boardScope: '', at: 0, syncError: '' });
  }

  // Sunucu bu kimliği tanımıyor: istekler durur, katılım ekranı yeniden gösterilir. Kimlik, yeni katılıma kadar silinmez.
  function markLost(identity, code) {
    writeJSON(SYNC_KEY, { playerId: identity.playerId, lost: true });
    forgetSession();
    ui.joinError = tr(errorText(code));
    announce(null);
    paint(true);
  }

  // Katılmamış ya da yapılandırılmamışsa istek atılmaz. Hata: error.code (sözleşme §2).
  async function call(name, params = {}) {
    if (!active()) throw rpcError('not_joined');
    const identity = readIdentity();
    const body = name === 'hub_leaderboard' ? { ...params } : { ...params, p_id: identity.playerId, p_secret: identity.secret };
    if (!READ_ONLY.includes(name)) dropState();
    try {
      const data = await rpc(config(), name, body);
      noteClock(data);
      if (!READ_ONLY.includes(name)) dropState();
      return data;
    } catch (error) {
      if (IDENTITY_CODES.includes(error.code) && sameIdentity(identity) && active()) markLost(identity, error.code);
      throw error;
    }
  }

  // En çok 30 sn önbellek; yeni yanıt pyquest:hub-state olayıyla duyurulur. Hata ya da katılmamışsa null.
  function hubState() {
    if (!active()) return Promise.resolve(null);
    if (hub.state && Date.now() - hub.at < STATE_TTL_MS) return Promise.resolve(hub.state);
    if (hub.pending && hub.pendingGen === hub.gen) return hub.pending;
    const identity = readIdentity();
    const gen = hub.gen;
    const request = call('hub_state').then((data) => {
      const next = sameIdentity(identity) ? sanitizeState(data) : null;
      if (!next) return null;
      hub.state = next;
      hub.at = gen === hub.gen ? Date.now() : 0;
      root.PyQuestEconomy?.setCreator?.(next.me.creator);
      announce(next);
      return next;
    }).catch(() => null).finally(() => { if (hub.pending === request) hub.pending = null; });
    Object.assign(hub, { pending: request, pendingGen: gen });
    return request;
  }

  function localProfile() {
    const doneIds = typeof completedIds !== 'undefined' && completedIds instanceof Set ? completedIds : readJSON('pyquest_done');
    const eco = root.PyQuestEconomy;
    const equipped = {};
    if (eco && typeof eco.equipped === 'function') ['avatar', 'frame', 'title'].forEach((slot) => { equipped[slot] = eco.equipped(slot); });
    return { equipped, doneIds, exams: readJSON('pyquest_exams_v1'), bosses: readJSON('pyquest_bosses_v1') };
  }
  const profileSignature = (identity, profile) => {
    const own = cosmeticIds(profile.equipped);
    return [identity.nickname, own.avatar, own.frame, own.title].join('|');
  };

  // hub_join: katılım, takma ad/kozmetik güncelleme ve kimlik başına bir kez geçmiş aktarımı.
  async function sendJoin(identity) {
    const queued = readQueue();
    const profile = localProfile();
    const payload = joinPayload(identity, profile);
    // Biten ders listesi yalnız ilk aktarımda gider; profil güncellemesinde boş gönderilir.
    if (syncInfo(identity).profile) payload.p_progress = { lessons: [], exams: [], bosses: [] };
    const data = await rpc(config(), 'hub_join', payload);
    noteClock(data);
    dropState();
    writeJSON(SYNC_KEY, { playerId: identity.playerId, profile: profileSignature(identity, profile) });
    return { data, queued };
  }

  function schedule(ms) {
    clearTimeout(timer);
    if (active()) timer = setTimeout(() => { flush(); }, ms);
  }
  // Kuyrukta bekleyen varsa: hazır olan 3,5 sn sonra, ertelenen zamanı gelince.
  function scheduleDue() {
    const queue = readQueue();
    if (!queue.length) return;
    const now = Date.now();
    schedule(Math.max(WRITE_GAP_MS, Math.min(...queue.map((e) => (e.after > now ? e.after - now : 0)))));
  }

  async function runFlush() {
    const identity = readIdentity();
    let batch = [];
    try {
      if (syncInfo(identity).profile !== profileSignature(identity, localProfile())) {
        const { data, queued } = await sendJoin(identity);
        if (!sameIdentity(identity)) return false;
        // Aktarım şimdi yapıldıysa önceden kuyruktakileri zaten kapsar.
        if (data?.backfill) writeJSON(QUEUE_KEY, without(readQueue(), queued));
      } else {
        batch = nextBatch(readQueue());
        if (batch.length) {
          const data = await call('hub_report', { p_events: reportEvents(batch) });
          if (!sameIdentity(identity)) return false;
          writeJSON(QUEUE_KEY, applyResults(readQueue(), batch, data?.results));
          if (Array.isArray(data?.results) && data.results.some((r) => r?.status === 'awarded')) {
            ui.at = 0;
            hubState().then(() => { if (isVisible()) paint(); });
          }
        }
      }
      failures = 0;
      ui.syncError = '';
      scheduleDue();
      return true;
    } catch (error) {
      if (!sameIdentity(identity)) return false;
      if (IDENTITY_CODES.includes(error.code)) {
        if (active()) markLost(identity, error.code);
        return false;
      }
      if (error.code === 'rate_limited') {
        schedule(WRITE_GAP_MS);
      } else if (error.code === 'bad_values' && batch.length) {
        writeJSON(QUEUE_KEY, without(readQueue(), batch)); // istemci hatası: bu istek atılır
        scheduleDue();
      } else {
        ui.syncError = tr('İlerlemen gönderilemedi: {msg}', { msg: tr(errorText(error.code)) });
        schedule(BACKOFF_MS[Math.min(failures, BACKOFF_MS.length - 1)]);
        failures += 1;
      }
      if (isVisible()) paint();
      return false;
    }
  }

  // Aynı anda tek gönderim. Katılmamışsa hiçbir şey yapmaz.
  function flush() {
    if (!active()) return Promise.resolve(false);
    if (inflight) return inflight;
    clearTimeout(timer);
    inflight = runFlush().finally(() => { inflight = null; });
    return inflight;
  }

  // Katılmamışken de kuyruğa yazılır; gönderim katıldıktan sonra.
  function enqueue(event) {
    writeJSON(QUEUE_KEY, addToQueue(readQueue(), event));
    schedule(ENQUEUE_DEBOUNCE_MS);
  }

  const currentWeek = () => weekKey(Date.now() + hubClock.serverOffsetMs);
  function readCache(scope) {
    const entry = readJSON(CACHE_KEY)?.[scope];
    if (!isObject(entry) || entry.week !== currentWeek()) return null; // geçen haftanın listesi gösterilmez
    return { board: sanitizeBoard(entry.board), at: Math.max(0, Number(entry.at) || 0) };
  }
  function writeCache(scope, board) {
    const cache = readJSON(CACHE_KEY);
    const next = isObject(cache) ? cache : {};
    next[scope] = { week: currentWeek(), at: Date.now(), board };
    writeJSON(CACHE_KEY, next);
  }

  async function load(scope = ui.scope) {
    if (!active()) return;
    loadSeq += 1;
    const seq = loadSeq;
    Object.assign(ui, { loading: true, error: '' });
    paint();
    try {
      const [data] = await Promise.all([call('hub_leaderboard', { p_scope: scope, p_limit: 50 }), hubState()]);
      if (seq !== loadSeq) return;
      const board = sanitizeBoard(data);
      Object.assign(ui, { board, boardScope: scope, at: Date.now(), offline: false });
      writeCache(scope, board);
    } catch (error) {
      if (seq !== loadSeq) return;
      const cached = readCache(scope);
      if (cached && (error.code === 'offline' || error.code === 'timeout')) Object.assign(ui, { ...cached, boardScope: scope, offline: true });
      else Object.assign(ui, { board: null, boardScope: scope, offline: false, error: tr(errorText(error.code)) });
    } finally {
      if (seq === loadSeq) { ui.loading = false; paint(); }
    }
  }

  const toast = (text, icon) => (typeof Animator !== 'undefined' ? Animator : null)?.showToast(escapeHtml(text), 'success', icon);

  async function join(nickname, input, consent = ui.consent) {
    const nick = String(nickname || '').trim();
    const problem = validateNickname(nick);
    if (problem) { ui.joinError = tr(problem); paint(); input?.focus(); return false; }
    if (consent !== true) { ui.joinError = tr('Katılmak için önce onay kutusunu işaretle.'); paint(); return false; }
    if (!isConfigured(config()) || ui.joining) return false;
    Object.assign(ui, { joining: true, joinError: '' });
    paint();
    pendingIdentity = { ...(pendingIdentity || newIdentity()), nickname: nick };
    const identity = pendingIdentity;
    try {
      const { data, queued } = await sendJoin(identity);
      // Kayıt sunucuda oluşmadan yerel kimlik saklanmaz.
      store().setItem(STORE_KEY, JSON.stringify(identity));
      pendingIdentity = null;
      forgetSession();
      writeJSON(QUEUE_KEY, without(readQueue(), queued)); // geçmiş aktarımı kapsıyor
      Object.assign(ui, { joining: false, consent: false });
      toast(tr('Sıralamaya katıldın!'), 'trophy');
      const imported = toInt(data?.backfill?.xp, MAX_XP);
      if (imported) toast(tr('Geçmiş ilerlemen aktarıldı: {n} XP', { n: imported }), 'check');
      scheduleDue();
      load();
      return true;
    } catch (error) {
      if (IDENTITY_CODES.includes(error.code)) pendingIdentity = null;
      Object.assign(ui, { joining: false, joinError: tr(errorText(error.code)) });
      paint();
      return false;
    }
  }

  async function leave() {
    const identity = readIdentity();
    if (!identity) return null;
    const ask = (message, confirmLabel) => (root.PyQuestUI?.confirm
      ? root.PyQuestUI.confirm({ title: tr('Sıralamadan ayrıl'), message, confirmLabel, danger: true })
      : Promise.resolve(typeof root.confirm !== 'function' || root.confirm(message)));
    // İki adım: silme geri alınamaz.
    if (!(await ask(tr('Sıralamadan ayrılıp sunucudaki tüm verini silmek istiyor musun?'), tr('Devam')))) return null; // null: vazgeçildi, false: silinemedi
    if (!(await ask(tr('Bu geri alınamaz: sunucudaki kaydın, lig geçmişin ve arkadaş bağlantıların kalıcı olarak silinir. Bu cihazdaki ilerlemen kalır.'), tr('Ayrıl ve sil')))) return null;
    await inflight?.catch(() => {}); // süren hub_join silmeden sonra kaydı yeniden oluşturmasın
    try {
      await rpc(config(), 'delete_player', { p_id: identity.playerId, p_secret: identity.secret });
    } catch (error) {
      if (!IDENTITY_CODES.includes(error.code)) {
        ui.syncError = tr('Sunucuya ulaşılamadı; verilerin silinmedi. İnternete bağlanıp tekrar dene.');
        paint(true);
        return false;
      }
      // Sunucu kimliği tanımıyorsa yerel veri yine temizlenir.
    }
    forgetSession();
    [STORE_KEY, CACHE_KEY, QUEUE_KEY, SYNC_KEY].forEach((key) => store().removeItem(key));
    Object.assign(ui, { consent: false, syncError: '' });
    toast(tr('Sıralamadan ayrıldın, verilerin silindi.'), 'check');
    announce(null);
    paint(true);
    return true;
  }

  // ---------- Arayüz (yalnız textContent; sunucu verisi asla innerHTML'e girmez) ----------
  const doc = root.document;
  const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const host = () => doc && doc.getElementById('leaderboard-root');
  const isVisible = () => Boolean(host()?.closest('.view.active'));
  const locale = () => (typeof LOCALE === 'string' ? LOCALE : 'tr-TR');
  const fmt = (n) => Number(n).toLocaleString(locale());
  const leagueName = (tier) => LEAGUES[tier][typeof LANG === 'string' && LANG === 'en' ? 'en' : 'tr'];
  const SECTION_LABELS = { board: 'Sıralama', league: 'Ligim', friends: 'Arkadaşlar' };
  const SCOPE_LABELS = { all: 'Tüm Zamanlar', week: 'Haftalık' };

  function el(tag, cls, text) {
    const node = doc.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function button(cls, text, onClick, id) {
    const node = el('button', cls, text);
    node.type = 'button';
    if (id) node.id = id;
    node.addEventListener('click', onClick);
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
      // Yalnız kürsüdeki üç avatar canlı; liste satırları durağan.
      try { root.PyQuestCosmetics.renderAvatar(box, { photo: null, avatar, frame, size, initial, frameMode: size >= 56 ? 'auto' : 'still' }); return box; } catch (_) { box.textContent = ''; }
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

  function whoNode(row, isMe) {
    const who = el('span', 'lb-who');
    who.appendChild(el('span', 'lb-name', row.nickname));
    if (isMe) who.appendChild(el('span', 'lb-you', tr('Sen')));
    if (row.creator && root.PyQuestCosmetics?.creatorBadge) who.appendChild(root.PyQuestCosmetics.creatorBadge());
    const title = titleFor(row);
    if (title) who.appendChild(title);
    return who;
  }

  // ▲n yükseldi, ▼n düştü, "yeni" bugün listeye girdi (sunucu 00:00 UTC sırasıyla karşılaştırır).
  function changeNode(change) {
    const kind = change === null ? 'new' : change > 0 ? 'up' : change < 0 ? 'down' : 'same';
    const text = { new: tr('Yeni'), up: `▲${change}`, down: `▼${-change}`, same: '–' }[kind];
    const label = {
      new: tr('Bugün listeye yeni girdi'), up: tr('{n} sıra yükseldi', { n: change }),
      down: tr('{n} sıra düştü', { n: -change }), same: tr('Sıra değişmedi'),
    }[kind];
    const node = el('span', `lb-change is-${kind}`, text);
    node.setAttribute('role', 'img');
    node.setAttribute('aria-label', label);
    node.title = label;
    return node;
  }

  const scoreOf = (row) => tr('{n} XP', { n: fmt(ui.scope === 'week' ? row.week_xp || 0 : row.xp) });
  // Lig adı yanında yazar; amblem süstür.
  function levelNode(row, text) {
    const node = el('span', 'lb-level');
    node.append(root.PyQuestLeagueEmblem.create(row.league, { size: 'xs', decorative: true }), el('span', '', text));
    return node;
  }
  const metaOf = (row) => `${tr('Seviye {n}', { n: row.level })} · ${leagueName(row.league)}`;

  function rowNode(row, isMe) {
    const li = el('li', `lb-row${isMe ? ' lb-me' : ''}`);
    const rank = el('span', 'lb-rank', row.place ? String(row.place) : '–');
    if (row.place) rank.setAttribute('aria-label', tr('{rank}. sıra', { rank: row.place }));
    li.append(rank, ui.scope === 'all' ? changeNode(row.change) : el('span', 'lb-change'),
      avatarFor(row, 34), whoNode(row, isMe), levelNode(row, metaOf(row)), el('span', 'lb-score', scoreOf(row)));
    return li;
  }

  // Okuma sırası 1-2-3; görsel dizilim (2-1-3) CSS ile.
  function podium(rows, isMe, animate) {
    const list = el('ol', `lb-podium${animate ? ' lb-enter' : ''}`);
    list.setAttribute('aria-label', tr('İlk üç'));
    rows.forEach((row) => {
      const li = el('li', `lb-champ lb-place-${row.place}${isMe(row) ? ' lb-me' : ''}`);
      const medal = el('span', 'lb-medal', String(row.place));
      medal.setAttribute('aria-label', tr('{rank}. sıra', { rank: row.place }));
      li.append(avatarFor(row, 56), medal, whoNode(row, isMe(row)), levelNode(row, metaOf(row)), el('strong', 'lb-score', scoreOf(row)));
      if (ui.scope === 'all') li.appendChild(changeNode(row.change));
      list.appendChild(li);
    });
    return list;
  }

  function tabList({ ids, labels, selected, prefix, label, panel, onSelect }) {
    const list = el('div', 'lb-tabs');
    list.setAttribute('role', 'tablist');
    list.setAttribute('aria-label', tr(label));
    ids.forEach((id, i) => {
      const isOn = id === selected;
      const btn = button(`lb-tab${isOn ? ' is-active' : ''}`, tr(labels[id]), () => onSelect(id), `${prefix}-${id}`);
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(isOn));
      btn.setAttribute('aria-controls', panel);
      btn.tabIndex = isOn ? 0 : -1;
      btn.addEventListener('keydown', (event) => {
        const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: ids.length - 1 }[event.key];
        if (to === undefined) return;
        event.preventDefault();
        const next = ids[(to + ids.length) % ids.length];
        onSelect(next);
        host()?.querySelector(`#${prefix}-${next}`)?.focus();
      });
      list.appendChild(btn);
    });
    return list;
  }

  function selectSection(section) {
    if (section === ui.section) return;
    ui.section = section;
    paint(true);
    if (section === 'board' && (ui.boardScope !== ui.scope || Date.now() - ui.at > 60000)) load();
  }

  function selectScope(scope) {
    if (scope === ui.scope) return;
    ui.scope = scope;
    const cached = readCache(scope);
    Object.assign(ui, cached ? { ...cached, boardScope: scope } : { board: null, boardScope: '', at: 0 }, { error: '', offline: false });
    load(scope);
  }

  function countdownText() {
    const total = Math.floor(timeLeft(hubClock) / 1000);
    const pad = (n) => String(n).padStart(2, '0');
    const time = `${pad(Math.floor(total / 3600) % 24)}:${pad(Math.floor(total / 60) % 60)}:${pad(total % 60)}`;
    return tr('Haftanın bitmesine: {time}', { time: tr('{d}g {time}', { d: Math.floor(total / 86400), time }) });
  }

  function countdown() {
    const box = el('div', 'lb-season');
    const left = el('span', 'lb-countdown', countdownText());
    box.append(el('strong', '', tr('Sezon {n}', { n: hubClock.season })), left);
    ticker = setInterval(() => {
      if (!left.isConnected) { clearInterval(ticker); return; }
      if (!isVisible()) return;
      left.textContent = countdownText();
      // Hafta bitti: yeni listeyi bir kez iste.
      if (!timeLeft(hubClock) && ui.rolledWeek !== hubClock.weekEnd) { ui.rolledWeek = hubClock.weekEnd; dropState(); load(); }
    }, 1000);
    return box;
  }

  function championsBlock(champions) {
    const box = el('section', 'lb-card lb-champions');
    box.appendChild(el('h3', '', tr('Geçen haftanın şampiyonları')));
    if (!champions.rows.length) { box.appendChild(el('p', 'lb-hint', tr('Henüz tamamlanan bir hafta yok.'))); return box; }
    const list = el('ul', 'lb-champion-list');
    champions.rows.forEach((row) => {
      const li = el('li', 'lb-champion');
      const text = el('span', 'lb-champion-text');
      text.append(levelNode(row, tr('{league} Ligi', { league: leagueName(row.league) })), whoNode(row, false));
      li.append(avatarFor(row, 34), text, el('span', 'lb-score', tr('{n} XP', { n: fmt(row.week_xp) })));
      list.appendChild(li);
    });
    box.appendChild(list);
    return box;
  }

  function boardPanel(identity) {
    const panel = el('div', 'lb-panel');
    panel.id = 'lb-board';
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', `lb-scope-${ui.scope}`);
    const showing = ui.boardScope === ui.scope ? ui.board : null;
    const status = el('p', 'lb-status');
    status.setAttribute('role', 'status');
    if (ui.loading && !showing) status.textContent = tr('Yükleniyor…');
    else if (ui.error) { status.textContent = ui.error; status.classList.add('is-error'); }
    else if (ui.offline) { status.textContent = tr('İnternet yok — son yüklenen liste gösteriliyor'); status.classList.add('is-warn'); }
    else if (ui.at && showing) status.textContent = tr('Son güncelleme: {time}', { time: new Date(ui.at).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' }) });
    if (hubClock.weekEnd) panel.appendChild(countdown());
    panel.appendChild(status);
    if (!showing) {
      if (ui.loading && root.PyQuestUI?.skeleton) panel.appendChild(root.PyQuestUI.skeleton(5));
      else if (ui.error) {
        const box = el('div', 'lb-empty');
        box.append(el('p', '', tr('Liste yüklenemedi. Bu arada kendi rekorlarına bakabilirsin.')), localLink());
        panel.appendChild(box);
      }
      return panel;
    }
    const nick = identity.nickname.toLowerCase();
    const isMe = (row) => row.nickname.toLowerCase() === nick;
    if (!showing.rows.length) {
      const box = el('div', 'lb-empty');
      const actions = el('div', 'lb-empty-actions');
      actions.append(button('duo-btn duo-cyan small-btn', tr('Derse git'), startLesson), localLink());
      box.append(el('p', '', tr(ui.scope === 'week' ? 'Bu hafta kimse XP kazanmadı. Sen başlat!' : 'Bu dönemde henüz kimse puan almadı. İlk sen ol!')), actions);
      panel.appendChild(box);
    }
    else {
      // Kürsü yalnız ilk üç değişince yeniden canlanır.
      const key = `${ui.scope}|${showing.rows.slice(0, 3).map((r) => r.nickname).join()}`;
      panel.appendChild(podium(showing.rows.slice(0, 3), isMe, key !== ui.animated));
      ui.animated = key;
      const list = el('ol', 'lb-list');
      list.setAttribute('aria-label', tr(SCOPE_LABELS[ui.scope]));
      showing.rows.slice(3).forEach((row) => list.appendChild(rowNode(row, isMe(row))));
      panel.appendChild(list);
    }
    const me = hub.state?.me;
    if (me && !showing.rows.some(isMe)) {
      const mine = el('div', 'lb-mine');
      // shortcut: sözleşmede haftalık genel sıra yok; haftalık listede kendi sıran "–" görünür.
      if (ui.scope === 'week' ? me.week_xp > 0 : me.rank) {
        mine.appendChild(el('ol', 'lb-list')).appendChild(rowNode({ ...me, place: ui.scope === 'all' ? me.rank : null }, true));
      } else mine.appendChild(el('p', 'lb-empty', tr('Bu dönemde henüz puanın yok.')));
      panel.appendChild(mine);
    }
    panel.appendChild(championsBlock(showing.champions));
    return panel;
  }

  // Lig ve arkadaş bölümlerini hub-league.js çizer.
  function foreignPanel(section) {
    const panel = el('div', 'lb-panel');
    const empty = () => {
      panel.textContent = '';
      const text = tr('Bu bölüm henüz hazır değil.');
      panel.appendChild(root.PyQuestUI?.emptyState ? root.PyQuestUI.emptyState({ title: tr(SECTION_LABELS[section]), text }) : el('p', 'lb-empty', text));
    };
    const method = section === 'league' ? 'renderLeague' : 'renderFriends';
    // fill, kap belgeye eklendikten sonra çağrılır.
    const fill = () => {
      const league = root.PyQuestHubLeague;
      if (typeof league?.[method] !== 'function') { empty(); return; }
      const fail = (error) => { console.error(error); empty(); };
      try { Promise.resolve(league[method](panel)).catch(fail); } catch (error) { fail(error); }
    };
    return { panel, fill };
  }

  function setupCard() {
    const card = el('section', 'lb-card lb-notice');
    card.append(el('h3', '', tr('Sunucu henüz yapılandırılmadı')),
      el('p', '', tr('Sıralama sunucusu ayarlanınca burada dünya sıralamasını göreceksin. Şu an hiçbir veri gönderilmiyor.')), localLink());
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
    input.value = ui.joinDraft;
    input.addEventListener('input', () => { ui.joinDraft = input.value; });
    const hint = el('p', 'lb-hint', tr('3–16 karakter: harf, rakam, _ veya -'));
    hint.id = 'lb-nick-hint';
    const error = el('p', 'lb-error', ui.joinError);
    error.id = 'lb-join-error';
    error.setAttribute('role', 'alert');
    if (ui.joinError) input.setAttribute('aria-invalid', 'true');
    const btn = el('button', 'duo-btn duo-cyan', tr(ui.joining ? 'Katılınıyor…' : 'Katıl'));
    btn.type = 'submit';
    btn.disabled = ui.joining || !ui.consent;
    form.addEventListener('submit', (event) => { event.preventDefault(); join(input.value, input); });
    const row = el('div', 'lb-join-row');
    row.append(input, btn);
    const box = el('input');
    Object.assign(box, { id: 'lb-consent', type: 'checkbox', checked: ui.consent });
    box.addEventListener('change', () => { ui.consent = box.checked; btn.disabled = ui.joining || !ui.consent; });
    const boxLabel = el('label', '', tr('Takma adım, ilerleme kimliklerim ve kozmetik seçimlerim dünya sıralaması sunucusuna gönderilecek.'));
    boxLabel.htmlFor = 'lb-consent';
    const privacy = el('button', 'lb-link', tr('Gizlilik'));
    privacy.type = 'button';
    privacy.addEventListener('click', () => doc.getElementById('privacy-dialog')?.showModal());
    const consentRow = el('div', 'lb-consent');
    consentRow.append(box, boxLabel, privacy);
    form.append(label, row, hint, consentRow, error);
    card.append(heading,
      el('p', 'lb-privacy', tr('Katılırsan sunucuya şunlar gönderilir: takma adın; kuşandığın avatar/çerçeve/unvan kimlikleri; bir kez, bitirdiğin derslerin, geçtiğin sınavların ve yendiğin patronların kimlikleri; sonrasında her yeni ders (ipucu kullanım düzeyiyle), sınav, ilk patron zaferi ve doğru tekrar cevabı; arkadaş eklersen arkadaş kodu. Rastgele üretilen bir kimlik ve gizli anahtar da isteklerle gider.')),
      el('p', '', tr('Takma adın, avatar/çerçeve/unvanın, seviyen, XP puanın ve ligin diğer oyunculara görünür. E-posta, gerçek ad, yazdığın kod veya cihaz bilgisi gönderilmez; sunucu sağlayıcısı her internet isteğinde olduğu gibi IP adresini görebilir.')),
      el('p', 'lb-hint', tr('XP sunucuda hesaplanır, ama dersler bu cihazda çalıştığı için sunucu onları gerçekten yaptığını doğrulayamaz.')),
      el('p', 'lb-hint', tr('Katılmak isteğe bağlıdır; istediğin zaman ayrılıp sunucudaki verini silebilirsin.')),
      form, localLink());
    return card;
  }

  // ---------- Kendi rekorların: yalnız bu cihazdaki veri. Bu yol load/flush/rpc çağırmaz: ağ isteği yok. ----------
  const TAB_KEY = 'pyquest_lb_tab_v1';
  const TABS = ['world', 'local'];
  const TAB_LABELS = { world: 'Dünya', local: 'Kendi rekorların' };
  const PERIODS = ['week', 'month', 'all'];
  const PERIOD_LABELS = { week: 'Haftalık', month: 'Aylık', all: 'Tüm Zamanlar' };
  // shortcut: "Tüm zamanlar" grafiği son 30 günü gösterir (geçmiş 90 gün tutulur); haftalık toplam grafiği istenirse eklenir.
  const PERIOD_DAYS = { week: 7, month: 30, all: 30 };
  function readTab() {
    let saved = null;
    try { saved = store().getItem(TAB_KEY); } catch (_) { /* depo yoksa varsayılan */ }
    return TABS.includes(saved) ? saved : (isConfigured(config()) ? 'world' : 'local');
  }
  function selectTab(tab) {
    if (tab === ui.tab) return;
    ui.tab = tab;
    try { store().setItem(TAB_KEY, tab); } catch (_) { /* seçim hatırlanmazsa sorun değil */ }
    render();
  }
  function selectPeriod(period) {
    if (period === ui.period) return;
    ui.period = period;
    paint(true);
  }
  const startLesson = () => root.openLesson?.(root.nextLessonIndex?.() ?? 0);
  const localLink = () => button('duo-btn duo-ghost small-btn lb-to-local', tr('Kendi rekorlarını gör'), () => selectTab('local'));
  const dateOf = (key) => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d); };
  const shortDate = (key) => dateOf(key).toLocaleDateString(locale(), { day: 'numeric', month: 'short' });
  const xpText = (n) => tr('{n} XP', { n: fmt(n) });

  function deltaNode(cmp, week) {
    if (cmp.percent === null) return el('p', 'lb-delta is-new', tr('Yeni dönem — kıyaslanacak önceki veri yok'));
    const n = Math.abs(cmp.percent);
    if (cmp.percent > 0) return el('p', 'lb-delta is-up', tr(week ? '+%{n} geçen haftaya göre' : '+%{n} önceki 30 güne göre', { n }));
    if (cmp.percent < 0) return el('p', 'lb-delta is-down', tr(week ? '-%{n} geçen haftaya göre' : '-%{n} önceki 30 güne göre', { n }));
    return el('p', 'lb-delta', tr(week ? 'Geçen haftayla aynı' : 'Önceki 30 günle aynı'));
  }

  function chartNode(rec, goal, days) {
    const card = el('section', 'lb-card');
    const head = el('div', 'lb-chart-head');
    head.append(el('h3', '', tr('Günlük XP')), el('span', 'lb-chart-legend', tr('Hedef {n} XP', { n: fmt(goal) })));
    card.appendChild(head);
    const peak = Math.max(goal, ...rec.series.map((d) => d.xp));
    const chart = el('div', 'lb-chart');
    chart.setAttribute('role', 'img');
    chart.setAttribute('aria-label', tr('Son {d} günde günlük XP: toplam {n} XP, günlük hedef {goal} XP.', { d: days, n: fmt(rec.total), goal: fmt(goal) }));
    chart.style.setProperty('--lb-cols', String(days));
    const bars = el('div', 'lb-chart-bars');
    const labels = el('div', 'lb-chart-labels');
    const weekday = new Intl.DateTimeFormat(locale(), { weekday: 'short' });
    rec.series.forEach((d, i) => {
      const bar = el('div', `lb-chart-bar${d.xp ? '' : ' is-empty'}${d.today ? ' is-today' : ''}`);
      bar.style.height = `${d.xp ? Math.max(4, (d.xp / peak) * 100) : 2}%`;
      bar.title = `${shortDate(d.key)}: ${xpText(d.xp)}`;
      bars.appendChild(bar);
      const date = dateOf(d.key);
      labels.appendChild(el('span', d.today ? 'is-today' : '', days === 7 ? weekday.format(date).replace('.', '') : (i % 5 === 4 ? String(date.getDate()) : '')));
    });
    const line = el('div', 'lb-chart-goal');
    line.style.bottom = `${(goal / peak) * 100}%`;
    bars.appendChild(line);
    chart.append(bars, labels);
    card.append(chart, el('p', 'lb-hint', tr('Son {d} günün {n} gününde günlük hedefini tuttun.', { d: days, n: rec.goalDays })));
    return card;
  }

  function recordsNode(bests, streak) {
    const card = el('section', 'lb-card');
    card.appendChild(el('h3', '', tr('Kişisel rekorlar')));
    if (!bests.activeDays) {
      card.appendChild(el('p', 'lb-hint', tr('Son 90 günde kayıtlı etkinlik yok — bir ders bitir, rekorların burada birikir.')));
      return card;
    }
    const list = el('ul', 'lb-records');
    const item = (label, value, sub) => {
      const li = el('li', 'lb-record');
      li.append(el('span', 'lb-record-label', label), el('strong', 'lb-record-value', value), el('span', 'lb-record-sub', sub));
      list.appendChild(li);
    };
    item(tr('En iyi gün'), xpText(bests.bestDay.xp), shortDate(bests.bestDay.key));
    item(tr('En iyi hafta'), xpText(bests.bestWeek.xp), tr('{date} haftası', { date: shortDate(bests.bestWeek.start) }));
    item(tr('En uzun seri'), tr('{n} gün', { n: streak.longest }), tr('Şu anki seri: {n} gün', { n: streak.current }));
    item(tr('Aktif gün'), fmt(bests.activeDays), tr('son 90 günde'));
    card.appendChild(list);
    return card;
  }

  function renderLocal() {
    const core = root.PyQuestCore;
    const today = new Date();
    const history = readJSON('pyquest_activity_v1');
    const totalXp = toInt(store().getItem('pyquest_xp'), MAX_XP);
    const bests = core.personalBests(history, { today });
    const wrap = el('div', 'lb-local');
    if (!bests.activeDays && !totalXp) {
      const empty = el('div', 'lb-empty lb-local-empty');
      empty.append(el('p', '', tr('Henüz kaydın yok — ilk dersini bitir.')), button('duo-btn duo-cyan', tr('Derse başla'), startLesson, 'lb-local-start'));
      wrap.appendChild(empty);
      return wrap;
    }
    const period = ui.period;
    const days = PERIOD_DAYS[period];
    const goal = Number(root.getDailyGoal?.()) || 100;
    wrap.appendChild(tabList({ ids: PERIODS, labels: PERIOD_LABELS, selected: period, prefix: 'lb-period', label: 'Dönem', panel: 'lb-local-body', onSelect: selectPeriod }));
    const body = el('div', 'lb-local-body');
    body.id = 'lb-local-body';
    body.setAttribute('role', 'tabpanel');
    body.setAttribute('aria-labelledby', `lb-period-${period}`);
    const head = el('section', 'lb-card lb-big-card');
    if (period === 'all') {
      head.append(el('p', 'lb-hint', tr('Toplam XP')), el('strong', 'lb-big', xpText(totalXp)), el('p', 'lb-delta', tr('Son 90 günde {n} XP', { n: fmt(bests.totalXp) })));
    } else {
      const cmp = core.comparePeriods(history, { today, days });
      head.append(el('p', 'lb-hint', tr(days === 7 ? 'Son 7 gün' : 'Son 30 gün')), el('strong', 'lb-big', xpText(cmp.current)), deltaNode(cmp, days === 7));
    }
    body.append(head, chartNode(core.recordsFor(history, { today, days, goal }), goal, days), recordsNode(bests, core.streakStats(history, today)),
      el('p', 'lb-hint', tr('Yalnız bu cihazdaki verilerin gösterilir; sunucuya istek atılmaz.')));
    wrap.appendChild(body);
    return wrap;
  }

  // force: lig/arkadaş bölümü yalnız görünüm açılınca ve bölüm değişince yeniden çizilir (odak ve girdiler korunur).
  function paint(force) {
    const target = host();
    if (!target) return;
    if (!ui.tab) ui.tab = readTab();
    const local = ui.tab === 'local';
    const identity = active() ? readIdentity() : null;
    const key = `${ui.tab}|${identity ? `${identity.playerId}|${ui.section}` : ''}`;
    // Yerel görünüm arka plan senkronundan (flush/load bitişi) etkilenmez: yeniden çizim yok, çubuklar titremez.
    if (!force && target.dataset.key === key && (local || (identity && ui.section !== 'board'))) return;
    target.dataset.key = key;
    const focused = target.contains(doc.activeElement) ? doc.activeElement.id : '';
    const scroll = target.querySelector('.lb-body')?.scrollTop || 0;
    clearInterval(ticker);
    target.textContent = '';
    target.classList.add('lb-root');

    const top = el('header', 'path-topbar lb-topbar');
    const titles = el('div');
    titles.append(el('h2', '', tr('Sıralama')), el('p', '', local ? tr('Kendi rekorların: yalnız bu cihazdaki ilerlemen.') : tr('Haftalık XP\'ye göre lig sıralaması. Sezon pazar günü kapanır.')));
    top.appendChild(titles);
    const actions = el('div', 'lb-actions');
    if (identity && !local && hubClock.weekEnd) {
      const days = Math.max(0, Math.ceil(timeLeft(hubClock) / 86400000));
      actions.appendChild(el('span', 'lb-pill', tr('Sezon kapanışına {n} gün', { n: days })));
    }
    if (identity && !local && ui.section !== 'friends') actions.appendChild(button('duo-btn duo-ghost small-btn', tr('Arkadaşlar'), () => selectSection('friends'), 'lb-open-friends'));
    if (identity && !local && ui.section === 'board') {
      const refresh = button('duo-btn duo-ghost small-btn lb-refresh', tr('Yenile'), () => { flush(); dropState(); load(); }, 'lb-refresh');
      refresh.disabled = ui.loading;
      actions.appendChild(refresh);
    }
    top.appendChild(actions);

    const body = el('div', 'lb-body');
    const main = el('div', 'lb-section');
    main.id = 'lb-mode-panel';
    main.setAttribute('role', 'tabpanel');
    main.setAttribute('aria-labelledby', `lb-mode-${ui.tab}`);
    body.append(tabList({ ids: TABS, labels: TAB_LABELS, selected: ui.tab, prefix: 'lb-mode', label: 'Sıralama türü', panel: 'lb-mode-panel', onSelect: selectTab }), main);
    let foreign = null;
    if (local) main.appendChild(renderLocal());
    else if (!isConfigured(config())) main.appendChild(setupCard());
    else if (!identity) main.appendChild(joinCard());
    else {
      main.appendChild(tabList({ ids: SECTIONS, labels: SECTION_LABELS, selected: ui.section, prefix: 'lb-section', label: 'Rekabet merkezi bölümleri', panel: 'lb-section-panel', onSelect: selectSection }));
      const section = el('div', 'lb-section');
      section.id = 'lb-section-panel';
      section.setAttribute('role', 'tabpanel');
      section.setAttribute('aria-labelledby', `lb-section-${ui.section}`);
      if (ui.syncError) { const sync = el('p', 'lb-status is-error', ui.syncError); sync.setAttribute('role', 'alert'); section.appendChild(sync); }
      if (ui.section === 'board') {
        section.append(tabList({ ids: SCOPES, labels: SCOPE_LABELS, selected: ui.scope, prefix: 'lb-scope', label: 'Sıralama dönemi', panel: 'lb-board', onSelect: selectScope }), boardPanel(identity));
      } else {
        foreign = foreignPanel(ui.section);
        section.appendChild(foreign.panel);
      }
      const foot = el('footer', 'lb-foot');
      foot.append(el('p', 'lb-hint', tr('{name} adıyla katıldın.', { name: identity.nickname })),
        button('duo-btn duo-ghost small-btn lb-leave', tr('Sıralamadan ayrıl ve verilerimi sil'), leave, 'lb-leave'));
      main.append(section, foot);
    }
    target.append(top, body);
    body.scrollTop = scroll;
    foreign?.fill();
    if (focused) target.querySelector(`#${focused}`)?.focus();
  }

  // Görünüm açılınca app.js çağırır.
  function render() {
    paint(true);
    if (ui.tab !== 'world' || !active() || ui.section !== 'board' || ui.loading || (ui.boardScope === ui.scope && Date.now() - ui.at <= 60000)) return;
    const cached = readCache(ui.scope);
    if (cached && !ui.board) Object.assign(ui, { ...cached, boardScope: ui.scope });
    load();
  }

  // Uygulama açılışında bir kez (tekrar çağrılması zararsız).
  function init() {
    if (!bound && typeof root.addEventListener === 'function') {
      bound = true;
      const on = (name, fn) => root.addEventListener(name, (event) => fn(event?.detail || {}));
      on('pyquest:lesson-complete', (d) => enqueue({ kind: 'lesson', ref: d.lesson?.id, assist: d.assist }));
      on('pyquest:exam-passed', (d) => enqueue({ kind: 'exam', ref: d.chapterId }));
      on('pyquest:boss-defeated', (d) => { if (d.firstTime === true) enqueue({ kind: 'boss', ref: d.bossId }); });
      on('pyquest:review', (d) => { if (d.correct === true) enqueue({ kind: 'review', ref: d.lessonId }); });
      on('pyquest:economy', (d) => { if (d.reason === 'equip') schedule(ENQUEUE_DEBOUNCE_MS); });
      on('online', () => { failures = 0; flush(); });
    }
    if (!active()) return Promise.resolve(false);
    return flush().then(hubState).then(Boolean);
  }

  root.PyQuestHub = Object.freeze({ active, state: hubState, call, clock, LEAGUES });

  return { ...pure, init, render, flush, join, leave };
});
