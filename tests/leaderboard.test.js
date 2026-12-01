// Dünya sıralaması: saf mantık ve "izin/ayar yoksa ağ isteği yok" garantisi.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const LB = require('../leaderboard');

const CFG = { url: 'https://abcdefgh.supabase.co', anonKey: 'sb_publishable_test123' };
const identity = { playerId: '123e4567-e89b-42d3-a456-426614174000', secret: 'a'.repeat(64), nickname: 'Kodcu_Ali' };

test('dönem anahtarları yerel saatte, hafta Pazartesi başlar', () => {
  assert.deepEqual(LB.periodKeys(new Date(2026, 10, 30)), { day: '2026-11-30', week: '2026-11-30', month: '2026-11-01' }); // Pazartesi
  assert.deepEqual(LB.periodKeys(new Date(2026, 11, 6, 23, 59)), { day: '2026-12-06', week: '2026-11-30', month: '2026-12-01' }); // Pazar
  assert.equal(LB.periodKeys(new Date(2026, 0, 1)).week, '2025-12-29');
});

test('dönem toplamları etkinlik geçmişinden hesaplanır ve sınırlara kırpılır', () => {
  const now = new Date(2026, 11, 2); // Çarşamba
  const history = { '2026-11-29': 50, '2026-11-30': 20, '2026-12-01': 30, '2026-12-02': 10, '2026-12-03': 999, bozuk: 5, '2026-11-15': -4 };
  assert.deepEqual(LB.periodTotals(history, now), { xp_day: 10, xp_week: 60, xp_month: 40 });
  assert.deepEqual(LB.periodTotals({ '2026-12-02': 99999 }, now), { xp_day: 3000, xp_week: 15000, xp_month: 50000 });
  assert.deepEqual(LB.periodTotals(null, now), { xp_day: 0, xp_week: 0, xp_month: 0 });
});

test('takma ad doğrulama', () => {
  for (const ok of ['abc', 'Kodcu_Ali', 'çiğdem-99', 'ŞİRİN', 'a'.repeat(16)]) assert.equal(LB.validateNickname(ok), '', ok);
  assert.match(LB.validateNickname('ab'), /3–16/);
  assert.match(LB.validateNickname('a'.repeat(17)), /3–16/);
  assert.match(LB.validateNickname('ali veli'), /yalnızca/);
  assert.match(LB.validateNickname('<script>'), /yalnızca/);
  assert.match(LB.validateNickname('AMK'), /kullanılamaz/);
  assert.match(LB.validateNickname('xOrospuX'), /kullanılamaz/);
});

test('gönderim yükü yalnız izin verilen alanları içerir', () => {
  const payload = LB.buildPayload({
    identity,
    xpTotal: 450.7,
    doneIds: new Set(['p1', 'p2', 'j1']),
    lessons: [{ id: 'p1' }, { id: 'p2', track: 'python' }, { id: 'j1', track: 'js' }],
    equipped: { avatar: 'avatar-robot', frame: '<img onerror=x>', title: null, theme: 'theme-x' },
    history: { '2026-11-30': 40 },
    now: new Date(2026, 10, 30, 10),
  });
  assert.deepEqual(payload, {
    p_id: identity.playerId, p_secret: identity.secret, p_nickname: 'Kodcu_Ali',
    p_avatar: 'avatar-robot', p_frame: null, p_title: null,
    p_xp_total: 450, p_lessons_done: 3, p_py_lessons_done: 2,
    p_day_key: '2026-11-30', p_xp_day: 40, p_week_key: '2026-11-30', p_xp_week: 40, p_month_key: '2026-11-01', p_xp_month: 40,
  });
});

test('yalnız supabase.co adresi ve gizli olmayan anahtar yapılandırma sayılır', () => {
  const jwt = (role) => `x.${Buffer.from(JSON.stringify({ role })).toString('base64url')}.y`;
  assert.equal(LB.isConfigured({ url: '', anonKey: '' }), false);
  assert.equal(LB.isConfigured(undefined), false);
  assert.equal(LB.isConfigured(CFG), true);
  assert.equal(LB.isConfigured({ url: 'https://abc.supabase.co/', anonKey: jwt('anon') }), true);
  assert.equal(LB.isConfigured({ url: 'https://abc.supabase.co', anonKey: jwt('service_role') }), false);
  assert.equal(LB.isConfigured({ url: 'https://abc.supabase.co', anonKey: 'sb_secret_abc' }), false);
  assert.equal(LB.isConfigured({ url: 'http://abc.supabase.co', anonKey: 'k' }), false);
  assert.equal(LB.isConfigured({ url: 'https://evil.com/abc.supabase.co', anonKey: 'k' }), false);
});

test('sunucu yanıtı temizlenir', () => {
  const rows = LB.sanitizeRows([
    { rank: 1, nickname: 'Ayşe', avatar: 'avatar-cat', frame: 'javascript:x', title: 'title-pro', level: 3, score: '120', xp_total: 500, py_lessons_done: 4 },
    { rank: 2, nickname: '<b>hack</b>', score: 10 },
    { rank: 0, nickname: 'Sıfır', score: 1 },
    { rank: 3, nickname: 'Eksi', score: -5, level: -2 },
    null,
  ]);
  assert.deepEqual(rows, [
    { rank: 1, nickname: 'Ayşe', avatar: 'avatar-cat', frame: null, title: 'title-pro', level: 3, score: 120, xp_total: 500, py_lessons_done: 4 },
    { rank: 3, nickname: 'Eksi', avatar: null, frame: null, title: null, level: 1, score: 0, xp_total: 0, py_lessons_done: 0 },
  ]);
  assert.deepEqual(LB.sanitizeRows({ not: 'array' }), []);
  assert.deepEqual(LB.sanitizeRank([{ rank: 7, score: 30, total: 99 }]), { rank: 7, score: 30, total: 99 });
  assert.equal(LB.sanitizeRank([]), null);
});

test('rpc: doğru uç nokta, başlıklar ve hata kodları', async () => {
  const calls = [];
  const ok = async (url, init) => { calls.push({ url, init }); return { ok: true, text: async () => '[]' }; };
  assert.deepEqual(await LB.rpc(CFG, 'top_players', { period: 'day' }, ok), []);
  assert.equal(calls[0].url, 'https://abcdefgh.supabase.co/rest/v1/rpc/top_players');
  assert.equal(calls[0].init.headers.apikey, CFG.anonKey);
  assert.equal(calls[0].init.headers.Authorization, undefined);
  assert.equal(calls[0].init.credentials, 'omit');

  const reject = async () => ({ ok: false, status: 400, text: async () => JSON.stringify({ message: 'nickname_taken' }) });
  await assert.rejects(LB.rpc(CFG, 'submit_score', {}, reject), { code: 'nickname_taken' });
  const boom = async () => ({ ok: false, status: 500, text: async () => '<html>' });
  await assert.rejects(LB.rpc(CFG, 'submit_score', {}, boom), { code: 'http_500' });
  const offline = async () => { throw new TypeError('Failed to fetch'); };
  await assert.rejects(LB.rpc(CFG, 'submit_score', {}, offline), { code: 'offline' });
  const hang = (_url, init) => new Promise((_, rejectFn) => init.signal.addEventListener('abort', () => rejectFn(new Error('aborted'))));
  await assert.rejects(LB.rpc(CFG, 'submit_score', {}, hang, 20), { code: 'timeout' });
  await assert.rejects(LB.rpc({ url: '', anonKey: '' }, 'x', {}, ok), { code: 'not_configured' });
});

// Tarayıcıdaki gibi window'a yüklenir; fetch casusu ile ağ isteği sayılır.
function loadInBrowserLike({ config, stored }) {
  const data = new Map(Object.entries(stored || {}));
  const fetchCalls = [];
  const listeners = {};
  const ctx = {
    PYQUEST_LEADERBOARD: config,
    localStorage: { getItem: (k) => (data.has(k) ? data.get(k) : null), setItem: (k, v) => data.set(k, String(v)), removeItem: (k) => data.delete(k) },
    fetch: async (url, init) => { fetchCalls.push({ url, body: JSON.parse(init.body) }); return { ok: true, text: async () => '{"ok":true}' }; },
    addEventListener: (name, fn) => { (listeners[name] ||= []).push(fn); },
    crypto: crypto.webcrypto, AbortController, setTimeout, clearTimeout, atob,
  };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'leaderboard.js'), 'utf8'), ctx);
  return { api: ctx.PyQuestLeaderboard, fetchCalls, listeners };
}

test('yapılandırılmamışsa ve katılmamışsa hiçbir ağ isteği atılmaz', async () => {
  const joined = { pyquest_lb_v1: JSON.stringify(identity), pyquest_activity_v1: '{}' };
  const cases = [
    { config: { url: '', anonKey: '' }, stored: joined },       // katılmış ama sunucu yok
    { config: CFG, stored: {} },                                 // sunucu var ama katılmamış
    { config: undefined, stored: {} },                           // ikisi de yok
  ];
  for (const c of cases) {
    const { api, fetchCalls } = loadInBrowserLike(c);
    assert.equal(await api.init(), false);
    assert.equal(await api.submitNow(), false);
    api.render();
    assert.equal(fetchCalls.length, 0);
  }
});

test('katılmış ve yapılandırılmışsa açılışta bir kez gönderir', async () => {
  const { api, fetchCalls, listeners } = loadInBrowserLike({
    config: CFG,
    stored: { pyquest_lb_v1: JSON.stringify(identity), pyquest_xp: '420', pyquest_done: '["x"]' },
  });
  assert.equal(await api.init(), true);
  assert.equal(fetchCalls.length, 1);
  assert.match(fetchCalls[0].url, /\/rest\/v1\/rpc\/submit_score$/);
  assert.equal(fetchCalls[0].body.p_xp_total, 420);
  assert.equal(fetchCalls[0].body.p_nickname, 'Kodcu_Ali');
  assert.equal(listeners['pyquest:xp'].length, 1);
});

test('yeni kimlik: UUID ve 64 haneli onaltılık gizli anahtar', () => {
  const id = LB.newIdentity(crypto.webcrypto);
  assert.ok(LB.validIdentity({ ...id, nickname: 'abc' }));
  assert.notEqual(id.secret, LB.newIdentity(crypto.webcrypto).secret);
});

test('istemcideki gönderim sınırları SQL şemasıyla aynı', () => {
  const sql = fs.readFileSync(path.join(__dirname, '..', 'server', 'supabase-schema.sql'), 'utf8');
  for (const [name, limit] of [['p_xp_day', 3000], ['p_xp_week', 15000], ['p_xp_month', 50000], ['p_xp_total', 100000], ['p_lessons_done', 200]]) {
    assert.ok(sql.includes(`${name} > ${limit}`), `${name} > ${limit}`);
  }
  assert.ok(!/grant[^;]*on table public\.players/i.test(sql), 'players tablosuna doğrudan yetki verilmemeli');
});
