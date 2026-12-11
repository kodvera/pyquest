// Rekabet merkezi çekirdeği: saf mantık, etkinlik kuyruğu ve "izin/ayar yoksa ağ isteği yok" garantisi.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const LB = require('../leaderboard');

const CFG = { url: 'https://abcdefgh.supabase.co', anonKey: 'sb_publishable_test123' };
const identity = { playerId: '123e4567-e89b-42d3-a456-426614174000', secret: 'a'.repeat(64), nickname: 'Kodcu_Ali' };
const DAY = 86400000;
const NOON = Date.UTC(2026, 11, 2, 12); // Çarşamba
const plain = (value) => JSON.parse(JSON.stringify(value)); // vm bağlamından gelen nesneler

test('takma ad doğrulama', () => {
  for (const ok of ['abc', 'Kodcu_Ali', 'çiğdem-99', 'ŞİRİN', 'a'.repeat(16)]) assert.equal(LB.validateNickname(ok), '', ok);
  assert.match(LB.validateNickname('ab'), /3–16/);
  assert.match(LB.validateNickname('a'.repeat(17)), /3–16/);
  assert.match(LB.validateNickname('ali veli'), /yalnızca/);
  assert.match(LB.validateNickname('<script>'), /yalnızca/);
  assert.match(LB.validateNickname('AMK'), /kullanılamaz/);
  assert.match(LB.validateNickname('xOrospuX'), /kullanılamaz/);
});

test('katılım yükü: kimlik, kozmetik ve etkinlik kimlikleri; XP alanı yok', () => {
  const payload = LB.joinPayload(identity, {
    equipped: { avatar: 'avatar-robot', frame: '<img onerror=x>', title: null, theme: 'theme-x' },
    doneIds: new Set([1, 2, 17]),
    exams: { beginner: { passed: true, best: 90 }, loops: { passed: false } },
    bosses: { 'loop-dungeon': { wins: 2 }, 'error-dragon': { wins: 0 } },
    xpTotal: 999,
  });
  assert.deepEqual(payload, {
    p_id: identity.playerId, p_secret: identity.secret, p_nickname: 'Kodcu_Ali',
    p_avatar: 'avatar-robot', p_frame: null, p_title: null,
    p_progress: { lessons: ['1', '2', '17'], exams: ['beginner'], bosses: ['loop-dungeon'] },
  });
  const huge = LB.buildProgress({ doneIds: Array.from({ length: 500 }, (_, i) => i) });
  assert.equal(huge.lessons.length, 300);
});

test('kuyruk: aynı etkinlik bir kez, tekrar günde bir, geçersiz olay atılır', () => {
  let q = LB.addToQueue(null, { kind: 'lesson', ref: 7, assist: 2 }, NOON);
  q = LB.addToQueue(q, { kind: 'lesson', ref: '7', assist: 0 }, NOON + 1);
  q = LB.addToQueue(q, { kind: 'review', ref: 7 }, NOON);
  q = LB.addToQueue(q, { kind: 'review', ref: 7 }, NOON + 1000);
  q = LB.addToQueue(q, { kind: 'review', ref: 7 }, NOON + DAY);
  for (const bad of [{ kind: 'xp', ref: '1' }, { kind: 'lesson' }, { kind: 'exam', ref: 'A B' }]) q = LB.addToQueue(q, bad, NOON);
  assert.deepEqual(q.map((e) => [e.kind, e.ref, e.assist]), [['lesson', '7', 2], ['review', '7', undefined], ['review', '7', undefined]]);
});

test('kuyruk: en çok 200; önce en eski tekrar düşer', () => {
  let q = [];
  q = LB.addToQueue(q, { kind: 'lesson', ref: 'first' }, NOON);
  q = LB.addToQueue(q, { kind: 'review', ref: 'old-review' }, NOON);
  for (let i = 0; i < 199; i += 1) q = LB.addToQueue(q, { kind: 'lesson', ref: `l${i}` }, NOON);
  assert.equal(q.length, 200);
  assert.equal(q[0].ref, 'first');
  assert.ok(!q.some((e) => e.ref === 'old-review'));
  q = LB.addToQueue(q, { kind: 'lesson', ref: 'last' }, NOON);
  assert.equal(q.length, 200);
  assert.ok(!q.some((e) => e.ref === 'first'), 'tekrar yoksa en eski düşer');
});

test('gönderilen olaylarda XP/zaman yok; parti en çok 20 ve ertelenenler atlanır', () => {
  const q = Array.from({ length: 30 }, (_, i) => ({ kind: 'lesson', ref: `${i}`, assist: 9, at: NOON, xp: 500 }));
  q[0].after = NOON + 1000;
  const batch = LB.nextBatch(q, NOON);
  assert.equal(batch.length, 20);
  assert.equal(batch[0].ref, '1');
  assert.deepEqual(LB.reportEvents([batch[0], { kind: 'boss', ref: 'b', at: 1, xp: 3 }]),
    [{ kind: 'lesson', ref: '1', assist: 3 }, { kind: 'boss', ref: 'b' }]);
});

test('sonuç durumları kuyruğa sözleşmedeki gibi uygulanır', () => {
  const q = ['awarded', 'duplicate', 'unknown', 'invalid', 'locked', 'locked', 'capped', 'missing']
    .map((status, i) => ({ kind: 'lesson', ref: `${status}${i}`, at: i === 5 ? NOON - 8 * DAY : NOON }));
  const results = ['awarded', 'duplicate', 'unknown', 'invalid', 'locked', 'locked', 'capped'].map((status, i) => ({ i, status }));
  const extra = { kind: 'exam', ref: 'later', at: NOON }; // istek sürerken eklenen kayıt korunur
  const next = LB.applyResults([...q, extra], q, results, NOON);
  assert.deepEqual(next.map((e) => e.ref), ['locked4', 'capped6', 'missing7', 'later']);
  assert.equal(next[1].after, Date.UTC(2026, 11, 3));
  assert.ok(next[0].after > NOON && next[2].after > NOON);
  assert.equal(next[3].after, undefined);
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

test('hub_state yanıtı temizlenir', () => {
  const card = { nickname: 'Ayşe', avatar: 'javascript:x', level: 2, xp: 300, league: 99 };
  const s = LB.sanitizeState({
    me: { ...card, rank: 4, change: -2, best_rank: null, friend_code: '38FHEGDT', player_id: 'x' },
    league: { tier: 1, rows: [{ ...card, place: 1, week_xp: 50, me: true }, { nickname: '<b>', place: 2 }] },
    rewards: [{ week_start: '2026-11-30', coins: 20, items: ['badge-league-silver', '<x>'] }, { week_start: 'bozuk' }],
    last_result: null, server_time: 5, week_start: '2026-11-30', week_end: 10, season: 1,
  });
  assert.equal(s.me.avatar, null);
  assert.equal(s.me.league, 6);
  assert.equal(s.me.change, -2);
  assert.equal(s.me.best_rank, null);
  assert.equal(s.me.player_id, undefined);
  assert.equal(s.league.rows.length, 1);
  assert.deepEqual(s.rewards.map((r) => r.items), [['badge-league-silver']]);
  assert.equal(s.season, 1);
  assert.equal(LB.sanitizeState({}), null);
});

test('hafta anahtarı UTC Pazartesi; geri sayım sunucu saatini kullanır', () => {
  assert.equal(LB.weekKey(Date.UTC(2026, 10, 30)), '2026-11-30');
  assert.equal(LB.weekKey(Date.UTC(2026, 11, 6, 23, 59)), '2026-11-30');
  assert.equal(LB.weekKey(Date.UTC(2026, 11, 7)), '2026-12-07');
  assert.equal(LB.timeLeft({ serverOffsetMs: 500, weekEnd: 10000 }, 1000), 8500);
  assert.equal(LB.timeLeft({ serverOffsetMs: 0, weekEnd: 10 }, 1000), 0);
});

test('rpc: doğru uç nokta, başlıklar ve hata kodları', async () => {
  const calls = [];
  const ok = async (url, init) => { calls.push({ url, init }); return { ok: true, text: async () => '[]' }; };
  assert.deepEqual(await LB.rpc(CFG, 'hub_state', {}, ok), []);
  assert.equal(calls[0].url, 'https://abcdefgh.supabase.co/rest/v1/rpc/hub_state');
  assert.equal(calls[0].init.method, 'POST');
  assert.equal(calls[0].init.headers.apikey, CFG.anonKey);
  assert.equal(calls[0].init.headers.Authorization, undefined);
  assert.equal(calls[0].init.credentials, 'omit');

  for (const code of ['nickname_taken', 'not_joined', 'no_reward', 'server_busy']) {
    const reject = async () => ({ ok: false, status: 400, text: async () => JSON.stringify({ message: code }) });
    await assert.rejects(LB.rpc(CFG, 'x', {}, reject), { code });
  }
  const boom = async () => ({ ok: false, status: 500, text: async () => '<html>' });
  await assert.rejects(LB.rpc(CFG, 'x', {}, boom), { code: 'http_500' });
  const offline = async () => { throw new TypeError('Failed to fetch'); };
  await assert.rejects(LB.rpc(CFG, 'x', {}, offline), { code: 'offline' });
  const hang = (_url, init) => new Promise((_, rejectFn) => init.signal.addEventListener('abort', () => rejectFn(new Error('aborted'))));
  await assert.rejects(LB.rpc(CFG, 'x', {}, hang, 20), { code: 'timeout' });
  await assert.rejects(LB.rpc({ url: '', anonKey: '' }, 'x', {}, ok), { code: 'not_configured' });
});

// Tarayıcıdaki gibi window'a yüklenir; fetch casusu ile istekler sayılır, zamanlayıcılar elle çalıştırılır.
function loadInBrowserLike({ config = CFG, stored = {}, respond } = {}) {
  const data = new Map(Object.entries(stored));
  const calls = [];
  const events = [];
  const listeners = {};
  const timers = new Map();
  let nextTimer = 0;
  const ctx = {
    PYQUEST_LEADERBOARD: config,
    localStorage: { getItem: (k) => (data.has(k) ? data.get(k) : null), setItem: (k, v) => data.set(k, String(v)), removeItem: (k) => data.delete(k) },
    fetch: async (url, init) => {
      const call = { name: url.split('/').pop(), body: JSON.parse(init.body) };
      calls.push(call);
      const reply = (await respond?.(call)) || {};
      if (reply.offline) throw new TypeError('Failed to fetch');
      if (reply.error) return { ok: false, status: reply.status || 400, text: async () => JSON.stringify({ message: reply.error }) };
      return { ok: true, text: async () => JSON.stringify(reply.data || { ok: true }) };
    },
    addEventListener: (name, fn) => { (listeners[name] ||= []).push(fn); },
    dispatchEvent: (event) => { events.push(event); (listeners[event.type] || []).forEach((fn) => fn(event)); },
    CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail; } },
    setTimeout: (fn, ms) => { nextTimer += 1; timers.set(nextTimer, { fn, ms }); return nextTimer; },
    clearTimeout: (id) => timers.delete(id),
    crypto: crypto.webcrypto, AbortController, atob,
  };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'leaderboard.js'), 'utf8'), ctx);
  const emit = (name, detail) => ctx.dispatchEvent({ type: `pyquest:${name}`, detail });
  const read = (key) => JSON.parse(data.get(key) ?? 'null');
  const delays = () => [...timers.values()].map((t) => t.ms).filter((ms) => ms !== 8000);
  // Bekleyen gönderim zamanlayıcısını çalıştırır ve gönderimin bitmesini bekler.
  const tick = async () => {
    const [id, timer] = [...timers].find(([, t]) => t.ms !== 8000);
    timers.delete(id);
    timer.fn();
    await new Promise((resolve) => setImmediate(resolve));
    await new Promise((resolve) => setImmediate(resolve));
  };
  return { api: ctx.PyQuestLeaderboard, hub: ctx.PyQuestHub, calls, events, listeners, data, read, emit, delays, tick };
}

// Katılmış ve profili sunucuya gönderilmiş kullanıcı.
const synced = (extra = {}) => ({
  pyquest_lb_v1: JSON.stringify(identity),
  pyquest_hub_sync_v1: JSON.stringify({ playerId: identity.playerId, profile: 'Kodcu_Ali|||' }),
  ...extra,
});
const queued = (...refs) => JSON.stringify(refs.map((ref) => ({ kind: 'lesson', ref, assist: 0, at: Date.now() })));

test('yapılandırılmamışsa ve katılmamışsa hiçbir ağ isteği atılmaz; etkinlik yine kuyruğa girer', async () => {
  const cases = [
    { config: { url: '', anonKey: '' }, stored: synced() }, // katılmış ama sunucu yok
    { config: CFG, stored: {} },                            // sunucu var ama katılmamış
    { config: null, stored: {} },                           // ikisi de yok
  ];
  for (const c of cases) {
    const app = loadInBrowserLike(c);
    assert.equal(await app.api.init(), false);
    app.emit('lesson-complete', { lesson: { id: 3 }, assist: 1 });
    app.listeners.online.forEach((fn) => fn({}));
    assert.equal(await app.api.flush(), false);
    app.api.render();
    assert.equal(app.hub.active(), false);
    assert.equal(await app.hub.state(), null);
    await assert.rejects(app.hub.call('hub_leaderboard', { p_scope: 'all' }), { code: 'not_joined' });
    assert.equal(app.calls.length, 0);
    assert.deepEqual(app.delays(), []);
    assert.equal(app.read('pyquest_hub_queue_v1')[0].ref, '3');
  }
});

test('olaylar kuyruğa girer; yalnız ilk patron zaferi ve doğru tekrar; yük XP içermez', async () => {
  const app = loadInBrowserLike({
    stored: synced(),
    respond: ({ name, body }) => (name === 'hub_report' ? { data: { results: body.p_events.map((_, i) => ({ i, status: 'duplicate' })) } } : null),
  });
  await app.api.init();
  app.emit('lesson-complete', { lesson: { id: 3, xp: 100 }, earned: 80, assist: 2 });
  app.emit('exam-passed', { chapterId: 'beginner' });
  app.emit('boss-defeated', { bossId: 'loop-dungeon', firstTime: false });
  app.emit('boss-defeated', { bossId: 'error-dragon', firstTime: true });
  app.emit('review', { lessonId: 3, correct: false });
  app.emit('review', { lessonId: 4, correct: true });
  assert.deepEqual(app.delays(), [5000], 'tek bekleyen gönderim');
  app.calls.length = 0;
  await app.tick();
  assert.equal(app.calls.length, 1);
  assert.deepEqual(app.calls[0], {
    name: 'hub_report',
    body: {
      p_events: [{ kind: 'lesson', ref: '3', assist: 2 }, { kind: 'exam', ref: 'beginner' }, { kind: 'boss', ref: 'error-dragon' }, { kind: 'review', ref: '4' }],
      p_id: identity.playerId, p_secret: identity.secret,
    },
  });
  assert.deepEqual(app.read('pyquest_hub_queue_v1'), []);
  assert.deepEqual(app.delays(), []);
});

test('çevrimdışı: kuyruk korunur, 30 sn → 2 dk → 10 dk; bağlanınca aynı olay yeniden gider', async () => {
  let online = false;
  const app = loadInBrowserLike({
    stored: synced({ pyquest_hub_queue_v1: queued('1') }),
    respond: () => (online ? { data: { results: [{ i: 0, status: 'awarded' }] } } : { offline: true }),
  });
  assert.equal(await app.api.flush(), false);
  assert.deepEqual(app.delays(), [30000]);
  await app.tick();
  assert.deepEqual(app.delays(), [120000]);
  await app.tick();
  await app.tick();
  assert.deepEqual(app.delays(), [600000]);
  assert.equal(app.read('pyquest_hub_queue_v1').length, 1);
  online = true;
  assert.equal(await app.api.flush(), true);
  assert.deepEqual(app.read('pyquest_hub_queue_v1'), []);
  const reports = app.calls.filter((c) => c.name === 'hub_report');
  assert.deepEqual(reports.at(-1).body.p_events, reports[0].body.p_events);
});

test('rate_limited 3,5 sn sonra; bad_values partiyi atar; aynı anda tek gönderim', async () => {
  let error = 'rate_limited';
  const app = loadInBrowserLike({ stored: synced({ pyquest_hub_queue_v1: queued('1') }), respond: () => ({ error }) });
  const first = app.api.flush();
  assert.equal(app.api.flush(), first);
  await first;
  assert.equal(app.calls.length, 1);
  assert.deepEqual(app.delays(), [3500]);
  error = 'bad_values';
  await app.api.flush();
  assert.deepEqual(app.read('pyquest_hub_queue_v1'), []);
});

test('001 oyuncusu: önce hub_join (geçmişle), aktarılan kuyruk temizlenir; kozmetik değişmedikçe yinelenmez', async () => {
  const app = loadInBrowserLike({
    stored: { pyquest_lb_v1: JSON.stringify(identity), pyquest_done: '[1,2]', pyquest_hub_queue_v1: queued('1') },
    respond: ({ name }) => (name === 'hub_join' ? { data: { ok: true, backfill: { xp: 100, items: 2 } } } : null),
  });
  await app.api.flush();
  assert.equal(app.calls[0].name, 'hub_join');
  assert.deepEqual(app.calls[0].body.p_progress.lessons, ['1', '2']);
  assert.deepEqual(app.read('pyquest_hub_queue_v1'), []);
  await app.api.flush();
  assert.equal(app.calls.length, 1);
});

test('katılım: başarısızsa kimlik saklanmaz ve yeniden deneme aynı kimliği kullanır', async () => {
  let reply = { offline: true };
  const app = loadInBrowserLike({
    stored: { pyquest_hub_queue_v1: queued('1') },
    respond: ({ name }) => (name === 'hub_join' ? reply : null),
  });
  assert.equal(await app.api.join('Yeni_Oyuncu', null, true), false);
  assert.equal(app.read('pyquest_lb_v1'), null);
  assert.equal(app.read('pyquest_hub_queue_v1').length, 1);
  reply = { data: { ok: true, backfill: { xp: 50, items: 1 } } };
  assert.equal(await app.api.join('Yeni_Oyuncu', null, true), true);
  const joins = app.calls.filter((c) => c.name === 'hub_join');
  assert.equal(joins[0].body.p_id, joins[1].body.p_id);
  assert.equal(app.read('pyquest_lb_v1').playerId, joins[1].body.p_id);
  assert.deepEqual(app.read('pyquest_hub_queue_v1'), []);
  assert.equal(app.hub.active(), true);
  assert.ok(!JSON.stringify(app.read('pyquest_hub_sync_v1')).includes(app.read('pyquest_lb_v1').secret));
});

test('PyQuestHub.state: 30 sn önbellek, olay yayını, kimlik eklenir; herkese açık listeye kimlik eklenmez', async () => {
  const app = loadInBrowserLike({
    stored: synced(),
    respond: ({ name }) => (name === 'hub_state' ? { data: { me: { nickname: 'Kodcu_Ali', xp: 10 }, server_time: Date.now(), week_end: Date.now() + DAY, season: 3 } } : null),
  });
  const [a, b] = await Promise.all([app.hub.state(), app.hub.state()]);
  assert.equal(a, b);
  await app.hub.state();
  assert.equal(app.calls.length, 1);
  assert.equal(app.events.filter((e) => e.type === 'pyquest:hub-state').length, 1);
  assert.equal(app.hub.clock().season, 3);
  await app.hub.call('hub_leaderboard', { p_scope: 'all', p_limit: 50 });
  assert.deepEqual(app.calls[1].body, { p_scope: 'all', p_limit: 50 });
  await app.hub.call('hub_friend_add', { p_code: 'ABC', p_id: 'sahte' });
  assert.equal(app.calls[2].body.p_id, identity.playerId);
  await app.hub.state();
  assert.equal(app.calls.length, 4, 'yazma sonrası önbellek geçersiz');
  assert.deepEqual(plain(app.hub.LEAGUES.map((l) => l.id)), ['bronze', 'silver', 'gold', 'platinum', 'diamond', 'master', 'grandmaster']);
});

test('sunucu kimliği tanımıyorsa istekler durur, kuyruk ve kimlik silinmez', async () => {
  const app = loadInBrowserLike({ stored: synced({ pyquest_hub_queue_v1: queued('1') }), respond: () => ({ error: 'not_joined' }) });
  assert.equal(await app.api.flush(), false);
  assert.equal(app.hub.active(), false);
  assert.equal(await app.api.flush(), false);
  assert.equal(app.calls.length, 1);
  assert.equal(app.read('pyquest_hub_queue_v1').length, 1);
  assert.ok(app.read('pyquest_lb_v1'));
});

test('ayrılma: sunucuya ulaşılamazsa veri kalır; başarılıysa hub anahtarları silinir', async () => {
  let reply = { offline: true };
  const app = loadInBrowserLike({ stored: synced({ pyquest_hub_queue_v1: queued('1') }), respond: () => reply });
  await app.api.leave();
  assert.ok(app.read('pyquest_lb_v1'));
  reply = { data: true };
  await app.api.leave();
  assert.equal(app.calls.at(-1).name, 'delete_player');
  assert.deepEqual([...app.data.keys()], []);
});

test('eski XP gönderim yolu kaldırıldı; yeni kimlik biçimi geçerli', () => {
  const source = fs.readFileSync(path.join(__dirname, '..', 'leaderboard.js'), 'utf8');
  assert.doesNotMatch(source, /submit_score|top_players|my_rank|p_xp/);
  const id = LB.newIdentity(crypto.webcrypto);
  assert.ok(LB.validIdentity({ ...id, nickname: 'abc' }));
  assert.notEqual(id.secret, LB.newIdentity(crypto.webcrypto).secret);
  const study = fs.readFileSync(path.join(__dirname, '..', 'study.js'), 'utf8');
  assert.match(study, /passed && !before\?\.passed\) \{\s+emitGameEvent\('exam-passed', \{ chapterId: chapter\.id \}\)/);
});

test('yapımcı bayrağı yalnız tam true ise geçer', () => {
  const base = { nickname: 'Yapimci', level: 1, xp: 0, league: 0 };
  assert.equal(LB.sanitizeCard({ ...base, creator: true }).creator, true);
  assert.equal(LB.sanitizeCard({ ...base, creator: 'true' }).creator, false);
  assert.equal(LB.sanitizeCard(base).creator, false);
});
