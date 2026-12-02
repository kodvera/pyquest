// QA: sıralama kimliği, sunucu verisi temizliği ve yedek dosyası.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const L = require('../leaderboard.js');
const P = require('../practice.js');

test('sunucudan gelen satırlar: HTML/uzun/garip takma ad ve sahte kimlikler atılır', () => {
  const rows = L.sanitizeRows([
    { place: 1, nickname: '<img src=x onerror=alert(1)>', level: 3, xp: 5 },
    { place: 2, nickname: 'iyi_oyuncu', avatar: 'javascript:alert(1)', frame: '../x', level: 1e9, xp: -5, league: 1e12 },
    { place: 0, nickname: 'sifirsira' },
    null, 'x',
  ]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].nickname, 'iyi_oyuncu');
  assert.equal(rows[0].avatar, null);
  assert.equal(rows[0].frame, null);
  assert.equal(rows[0].xp, 0);
  assert.equal(rows[0].league, L.LEAGUES.length - 1);
});

test('yapılandırma: yalnız https *.supabase.co ve gizli olmayan anahtar', () => {
  const service = `x.${Buffer.from(JSON.stringify({ role: 'service_role' })).toString('base64url')}.y`;
  assert.equal(L.isConfigured({ url: 'https://abc.supabase.co', anonKey: service }), false);
  assert.equal(L.isConfigured({ url: 'https://abc.supabase.co', anonKey: 'sb_secret_123' }), false);
  assert.equal(L.isConfigured({ url: 'http://abc.supabase.co', anonKey: 'sb_publishable_1' }), false);
  assert.equal(L.isConfigured({ url: 'https://abc.supabase.co.evil.com', anonKey: 'sb_publishable_1' }), false);
  assert.equal(L.isConfigured({ url: 'https://abc.supabase.co', anonKey: 'sb_publishable_1' }), true);
});

test('takma ad: sunucu regex ve kara listesiyle aynı sonuç', () => {
  for (const bad of ['ab', 'a'.repeat(17), 'a b c', '<b>x</b>', 'admin123', 'AMK', 'x‮yz']) assert.notEqual(L.validateNickname(bad), '', bad);
  for (const good of ['Ayşe_99', 'kod-ci', 'İlker']) assert.equal(L.validateNickname(good), '', good);
});

test('istek zaman aşımı: yanıt vermeyen sunucu "timeout" ile biter', async () => {
  const hang = (_url, { signal }) => new Promise((_, reject) => signal.addEventListener('abort', () => reject(new Error('abort'))));
  await assert.rejects(L.rpc({ url: 'https://abc.supabase.co', anonKey: 'sb_publishable_1' }, 'hub_state', {}, hang, 20), { code: 'timeout' });
});

test('yedek dosyası sıralama gizli anahtarını içermemeli', () => {
  const identity = { playerId: crypto.randomUUID(), secret: 'a'.repeat(64), nickname: 'oyuncu1' };
  const text = P.buildBackup([[L.STORE_KEY, JSON.stringify(identity)], ['pyquest_xp', '10']]);
  assert.ok(!text.includes(identity.secret));
});

test('CSP: inline betik özeti index.html ile eşleşir, connect-src yalnız self + supabase', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const csp = html.match(/Content-Security-Policy" content="([^"]+)"/)[1];
  const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => crypto.createHash('sha256').update(m[1]).digest('base64'));
  for (const hash of inline) assert.ok(csp.includes(`'sha256-${hash}'`), hash);
  assert.match(csp, /connect-src 'self' https:\/\/\*\.supabase\.co(;|$)/);
  assert.doesNotMatch(csp, /unsafe-eval/);
});

test('açılış betiği: açık temalar (LIGHT_THEME_IDS) ilk boyamada light işaretlenmeli', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const src = fs.readFileSync(path.join(__dirname, '..', 'themes.js'), 'utf8');
  const lightIds = src.match(/const LIGHT_THEME_IDS = \[([^\]]*)\]/)[1].match(/[\w-]+/g);
  const map = html.match(/l=\{([^}]*)\}/)[1];
  assert.deepEqual(map.split(',').map((pair) => pair.split(':')[0]).sort(), [...lightIds].sort());
  assert.doesNotMatch(html, /dataset\.skin/);
});
