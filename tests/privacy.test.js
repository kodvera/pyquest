// Gizlilik: belge, Hakkında'daki özet diyaloğu, katılımda açık onay ve ayrılınca yerel kimliğin silinmesi.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const CFG = { url: 'https://abcdefgh.supabase.co', anonKey: 'sb_publishable_test123' };
const identity = { playerId: '123e4567-e89b-42d3-a456-426614174000', secret: 'a'.repeat(64), nickname: 'Kodcu_Ali' };

// leaderboard.js tarayıcıdaki gibi yüklenir; fetch bir sayaçla değiştirilir.
function load(stored = {}, { confirms = [] } = {}) {
  const data = new Map(Object.entries(stored));
  const calls = [];
  const asked = [];
  const ctx = {
    PYQUEST_LEADERBOARD: CFG,
    localStorage: { getItem: (k) => (data.has(k) ? data.get(k) : null), setItem: (k, v) => data.set(k, String(v)), removeItem: (k) => data.delete(k) },
    fetch: async (url, init) => {
      calls.push({ name: url.split('/').pop(), body: JSON.parse(init.body) });
      return { ok: true, text: async () => JSON.stringify(true) };
    },
    confirm: (message) => { asked.push(message); return confirms.length ? confirms.shift() : true; },
    addEventListener: () => {}, dispatchEvent: () => {},
    CustomEvent: class { constructor(type) { this.type = type; } },
    setTimeout: () => 0, clearTimeout: () => {},
    crypto: crypto.webcrypto, AbortController, atob,
  };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(read('leaderboard.js'), ctx);
  return { api: ctx.PyQuestLeaderboard, hub: ctx.PyQuestHub, calls, asked, data };
}

test('docs/PRIVACY.md: iki dil, gönderilen veri ve silme hakkı', () => {
  const doc = read('docs/PRIVACY.md');
  assert.match(doc, /^## Türkçe$/m);
  assert.match(doc, /^## English$/m);
  for (const word of [/takma ad/i, /nickname/i, /player_id/, /p_secret/, /delete_player/, /sil/i, /delete/i, /localStorage/, /backups/]) assert.match(doc, word);
  assert.match(doc, /github\.com\/kodvera\/pyquest\/issues/, 'iletişim package.json bugs.url ile aynı');
  assert.equal(JSON.parse(read('package.json')).bugs.url, 'https://github.com/kodvera/pyquest/issues');
});

test('index.html: #privacy-dialog Hakkında ekranından açılır, iki dili de içerir', () => {
  const html = read('index.html');
  const dialog = html.match(/<dialog[^>]*id="privacy-dialog"[\s\S]*?<\/dialog>/);
  assert.ok(dialog, '#privacy-dialog yok');
  assert.match(dialog[0], /<div lang="tr">[\s\S]*takma ad/i);
  assert.match(dialog[0], /<div lang="en">[\s\S]*nickname/i);
  const start = html.indexOf('id="view-about"');
  const about = html.slice(start, html.indexOf('<section class="view"', start));
  assert.match(about, /id="about-privacy"/);
  assert.match(read('study.js'), /getElementById\('about-privacy'\)\.addEventListener\('click', \(\) => document\.getElementById\('privacy-dialog'\)\.showModal\(\)\)/);
  assert.match(read('i18n.js'), /closest\('textarea, script, #privacy-dialog'\)/, 'translatePage statik iki dilli metni atlar');
  assert.match(read('styles.css'), /html\[lang="en"\] \.privacy-dialog \[lang="tr"\]/);
});

test('katılım: onay olmadan fetch çağrılmaz; onayla tek hub_join gider', async () => {
  const app = load();
  assert.equal(await app.api.join('Yeni_Oyuncu'), false, 'varsayılan: onay yok');
  assert.equal(await app.api.join('Yeni_Oyuncu', null, false), false);
  assert.equal(await app.api.join('Yeni_Oyuncu', null, 'true'), false, 'yalnız gerçek true onaydır');
  assert.equal(app.calls.length, 0);
  assert.equal(app.data.has('pyquest_lb_v1'), false);
  assert.equal(await app.api.join('Yeni_Oyuncu', null, true), true);
  assert.equal(app.calls[0].name, 'hub_join', 'ilk istek katılımdan sonra');
  assert.equal(app.hub.active(), true);
});

test('Katıl düğmesi onay kutusuna bağlı ve onay saklanmaz', () => {
  const source = read('leaderboard.js');
  assert.match(source, /btn\.disabled = ui\.joining \|\| !ui\.consent;/);
  assert.match(source, /type: 'checkbox', checked: ui\.consent/);
  assert.doesNotMatch(source, /setItem\([^)]*consent/, 'onay localStorage\'a yazılmaz');
});

test('ayrılma: iki onay, delete_player, yerel kimlik silinir; sonra ağ isteği yok', async () => {
  const stored = { pyquest_lb_v1: JSON.stringify(identity), pyquest_hub_queue_v1: '[]', pyquest_lb_cache_v1: '{}', pyquest_hub_sync_v1: '{}' };
  const vazgec = load(stored, { confirms: [true, false] });
  assert.equal(await vazgec.api.leave(), null, 'ikinci adımda vazgeçilirse silinmez');
  assert.equal(vazgec.asked.length, 2);
  assert.equal(vazgec.calls.length, 0);
  assert.ok(vazgec.data.has('pyquest_lb_v1'));

  const app = load(stored);
  assert.equal(await app.api.leave(), true);
  assert.deepEqual(app.calls.map((c) => c.name), ['delete_player']);
  assert.deepEqual(app.calls[0].body, { p_id: identity.playerId, p_secret: identity.secret });
  for (const key of Object.keys(stored)) assert.equal(app.data.has(key), false, key);
  assert.equal(app.hub.active(), false);
  assert.equal(await app.api.flush(), false);
  await assert.rejects(app.hub.call('hub_leaderboard', { p_scope: 'all' }), { code: 'not_joined' });
  assert.equal(app.calls.length, 1, 'ayrıldıktan sonra istek yok');
});

test('Ayarlar: katılmışsa "Katılımdan ayrıl ve verimi sil" leave() çağırır', () => {
  const source = read('js/app-dashboard.js');
  assert.match(source, /window\.PyQuestHub\?\.active\(\)/);
  assert.match(source, /t\('Katılımdan ayrıl ve verimi sil'\)[\s\S]*?window\.PyQuestLeaderboard\.leave\(\)/);
});

test('npm run i18n sonrası i18n/ değişmez', () => {
  execFileSync(process.execPath, [path.join(root, 'scripts', 'gen-i18n.js')], { cwd: root });
  for (const lang of ['tr', 'en']) {
    const dict = JSON.parse(read(`i18n/${lang}.json`));
    assert.equal(read(`i18n/${lang}.js`).replace(/\r\n/g, '\n'), `// ÜRETİLMİŞ — elle düzenlemeyin; npm run i18n (kaynak: i18n/${lang}.json)\nglobalThis.PYQUEST_I18N_${lang.toUpperCase()} = ${JSON.stringify(dict, null, 2)};\n`);
    for (const key of ['Gizlilik', 'Katılımdan ayrıl ve verimi sil', 'Takma adım, ilerleme kimliklerim ve kozmetik seçimlerim dünya sıralaması sunucusuna gönderilecek.']) assert.ok(dict[key], key);
  }
});
