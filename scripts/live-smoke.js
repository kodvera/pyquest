// Canlı Supabase'e karşı katıl/ayrıl doğrulaması (C-testi). Yalnız elle: npm run live:smoke [-- --dry-run]. CI'da koşmaz.
// Her koşu rastgele bir TEST-e2e-* takma adı ve bellek içi kimlik kullanır, sonunda kendini siler.
// Kullanıcının gerçek kimliğine (Electron localStorage, %APPDATA%) erişmez: leaderboard.js bellek içi bir depoyla yüklenir.
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { setTimeout: sleep } = require('node:timers/promises');
const { loadLeaderboard } = require('../tests/helpers/leaderboard-env');

const DRY = process.argv.includes('--dry-run');
const GAP_MS = 4000; // sunucu yazma aralığı 3,5 sn (rate_limited)
const LEAVE_WARNING = 'Sunucuya ulaşılamadı; verilerin silinmedi. İnternete bağlanıp tekrar dene.';
const IDENTITY_GONE = ['not_joined', 'forbidden', 'bad_identity'];
// Sunucu 3–16 karakter kabul eder: "TEST-e2e-" + 7 hex = 16.
const NICK = `TEST-e2e-${crypto.randomBytes(4).toString('hex').slice(0, 7)}`;

function readConfig() {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'leaderboard-config.js'), 'utf8'), ctx);
  const { url, anonKey } = ctx.window.PYQUEST_LEADERBOARD || {};
  if (!url || !anonKey) throw new Error('leaderboard-config.js içinde url/anonKey yok');
  return { url, anonKey };
}

// Her isteği sayar; son yanıtı ad başına saklar; hub_join gövdesinden kimliği yakalar (temizlik için).
const net = { count: 0, failNext: false, last: {}, created: null };
async function countingFetch(url, init) {
  net.count += 1;
  const name = url.split('/').pop();
  if (net.failNext) { net.failNext = false; throw new TypeError('fetch failed (benzetim)'); }
  if (DRY) throw new Error(`--dry-run: ağ isteği yasak (${name})`);
  const body = JSON.parse(init.body);
  if (name === 'hub_join') net.created = { playerId: body.p_id, secret: body.p_secret };
  // vm içindeki zaman aşımı devre dışı (setTimeout boş); gerçek ağ için 15 sn sınır.
  let res;
  try {
    res = await globalThis.fetch(url, { ...init, signal: AbortSignal.timeout(15000) });
  } catch (error) {
    net.last[name] = { status: 'yok', json: `${error.message} ${error.cause?.code || error.cause?.message || ''}`.trim() };
    throw error;
  }
  const text = await res.text();
  let json = null;
  try { json = text ? JSON.parse(text) : null; } catch (_) { json = text.slice(0, 200); }
  net.last[name] = { status: res.status, json };
  return { ok: res.ok, status: res.status, text: async () => text };
}

class CheckError extends Error {
  constructor(message, rpcName) { super(message); this.rpcName = rpcName; }
}
const must = (cond, message, rpcName) => { if (!cond) throw new CheckError(message, rpcName); };
const isRateLimited = (name) => net.last[name]?.json?.message === 'rate_limited';

// rate_limited dönerse bekleyip en çok 3 kez yeniden dener.
async function retrying(name, attempt) {
  for (let i = 0; ; i += 1) {
    const result = await attempt();
    if (result || !isRateLimited(name) || i >= 3) return result;
    console.log(`  … ${name}: rate_limited, ${GAP_MS / 1000} sn bekleniyor (${i + 1}/3)`);
    await sleep(GAP_MS);
  }
}

async function main() {
  const cfg = readConfig();
  const confirm = () => true;
  const app = loadLeaderboard({ config: cfg, fetch: countingFetch, confirm });
  const { STORE_KEY, rpc } = app.api;
  let deleted = false;
  // Ctrl+C finally'yi atlar; test kaydı oluştuysa yine silinir.
  process.once('SIGINT', async () => {
    if (net.created && !deleted) await cleanup(cfg, rpc);
    process.exit(130);
  });

  const checks = [
    ['Onaysız istek yok', async () => {
      must(app.hub.active() === false, 'kimlik yokken active() true');
      must(await app.api.join(NICK) === false, 'onaysız join true döndü');
      must(await app.api.join(NICK, null, false) === false, 'onay=false ile join true döndü');
      must(await app.api.flush() === false, 'kimliksiz flush true döndü');
      must(await app.hub.state() === null, 'kimliksiz hub.state() veri döndü');
      const err = await app.hub.call('hub_state').catch((e) => e);
      must(err?.code === 'not_joined', `kimliksiz call: ${err?.code}`);
      must(net.count === 0, `${net.count} istek atıldı`);
      return '0 istek';
    }],
    ['Katıl', async () => {
      const ok = await retrying('hub_join', () => app.api.join(NICK, null, true));
      const last = net.last.hub_join;
      must(ok === true && last?.status === 200, 'join başarısız', 'hub_join');
      must(last.json?.ok === true && last.json?.created === true, 'yanıt ok/created değil', 'hub_join');
      // Sözleşme §2: yanıtlar player_id içermez; player_id yalnız kayıt sonrası yerel kimlikte bulunur.
      const local = JSON.parse(app.data.get(STORE_KEY) || 'null');
      must(local?.playerId === net.created?.playerId && local.nickname === NICK, 'yerel geçici kimlik yazılmadı');
      return `HTTP 200, created, player_id ${local.playerId.slice(0, 8)}…`;
    }],
    ['Listelendi', async () => {
      await sleep(GAP_MS);
      const state = await app.hub.call('hub_state');
      must(state?.me?.nickname === NICK, `hub_state.me.nickname = ${state?.me?.nickname}`, 'hub_state');
      return `hub_state.me.nickname = ${NICK}`;
    }],
    ['Ayrıl', async () => {
      await sleep(GAP_MS);
      const ok = await retrying('delete_player', () => app.api.leave());
      must(ok === true && net.last.delete_player?.status === 200, 'leave başarısız', 'delete_player');
      deleted = true;
      // Aynı kimlikle sunucuya doğrudan sor: kayıt kalmadıysa not_joined/forbidden döner.
      const err = await rpc(cfg, 'hub_state', { p_id: net.created.playerId, p_secret: net.created.secret }, countingFetch).then(() => null, (e) => e);
      must(err && IDENTITY_GONE.includes(err.code), `silme sonrası hub_state: ${err ? err.code : 'kayıt hâlâ var'}`, 'hub_state');
      return `delete_player 200; hub_state → ${err.code} (kayıt yok)`;
    }],
    ['Ayrıldıktan sonra istek yok', async () => {
      const before = net.count;
      must(!app.data.has(STORE_KEY), 'yerel kimlik silinmedi');
      must(app.hub.active() === false, 'active() hâlâ true');
      must(await app.api.flush() === false, 'flush true döndü');
      must(await app.hub.state() === null, 'hub.state() veri döndü');
      const err = await app.hub.call('hub_state').catch((e) => e);
      must(err?.code === 'not_joined', `call: ${err?.code}`);
      must(net.count === before, `${net.count - before} istek atıldı`);
      return '0 istek';
    }],
    ['Ağ hatası', async () => {
      // Sunucuda olmayan sahte kimlik; fetch ilk çağrıda TypeError fırlatır, gerçek ağa çıkılmaz.
      const fake = { playerId: crypto.randomUUID(), secret: crypto.randomBytes(32).toString('hex'), nickname: NICK };
      const said = [];
      const t = (text, vars) => { said.push(text); return String(text).replace(/\{(\w+)\}/g, (m, k) => (vars && k in vars ? vars[k] : m)); };
      const off = loadLeaderboard({ config: cfg, fetch: countingFetch, confirm, t, stored: { [STORE_KEY]: JSON.stringify(fake) } });
      const before = net.count;
      net.failNext = true;
      must(await off.api.leave() === false, 'leave false dönmedi');
      must(net.count === before + 1 && !net.failNext, 'sarmalayıcı tam bir kez çağrılmadı');
      must(off.data.has(STORE_KEY), 'yerel kimlik silindi');
      must(said.includes(LEAVE_WARNING), 'uyarı metni üretilmedi');
      return `false, kimlik duruyor, uyarı: "${LEAVE_WARNING}"`;
    }],
  ];

  if (DRY) {
    console.log(`--dry-run: sunucu ${new URL(cfg.url).host}, test takma adı ${NICK}. Plan:`);
    checks.forEach(([name], i) => console.log(`  ${i + 1}. ${name}`));
    // Ağ gerektirmeyen ilk kontrol gerçekten koşulur; sayaç 0 kalmalı.
    globalThis.fetch = () => { net.count += 1; throw new Error('--dry-run: global fetch çağrıldı'); };
    const result = await checks[0][1]();
    console.log(`✔ 1. ${checks[0][0]} (${result})`);
    must(net.count === 0, `dry-run ${net.count} istek attı`);
    console.log('✔ dry-run: 0 ağ isteği');
    return 0;
  }

  console.log(`Canlı sunucu: ${new URL(cfg.url).host}  test takma adı: ${NICK}`);
  let passed = 0;
  try {
    for (const [i, [name, run]] of checks.entries()) {
      try {
        const detail = await run();
        passed += 1;
        console.log(`✔ ${i + 1}. ${name} — ${detail}`);
      } catch (error) {
        console.log(`✖ ${i + 1}. ${name} — ${error.message}`);
        const last = error.rpcName && net.last[error.rpcName];
        if (last) console.log(`  ${error.rpcName}: HTTP ${last.status} ${JSON.stringify(last.json)}`);
        break;
      }
    }
  } finally {
    // Güvenlik ağı: test kaydı oluştuysa ve silinmediyse burada silinir.
    if (net.created && !deleted) await cleanup(cfg, rpc);
  }
  console.log(`${passed}/${checks.length}`);
  return passed === checks.length ? 0 : 1;
}

async function cleanup(cfg, rpc) {
  for (let i = 0; i < 4; i += 1) {
    if (i) await sleep(GAP_MS);
    try {
      await rpc(cfg, 'delete_player', { p_id: net.created.playerId, p_secret: net.created.secret }, countingFetch);
      console.log(`  temizlik: ${NICK} silindi`);
      return;
    } catch (error) {
      if (IDENTITY_GONE.includes(error.code)) { console.log(`  temizlik: ${NICK} sunucuda yok`); return; }
    }
  }
  console.log(`✖ temizlik başarısız: takma ad ${NICK}, player_id ${net.created.playerId} — elle silin`);
}

main().then((code) => { process.exitCode = code; }, (error) => {
  console.log(`✖ ${error.message}`);
  process.exitCode = 1;
});
