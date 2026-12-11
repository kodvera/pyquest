// Gerçek güncelleme denemesi: iki kurulum dosyası üretir, eskisini kurar, yerel sunucudan yenisine günceller.
//   node scripts/try-update.js [--electron-dist=<klasör>] [--reuse: önceki denemenin paketlerini kullan]
// GitHub'a hiçbir şey göndermez. Ayrı appId, ad ve klasör kullanır: gerçek PyQuest kurulumuna ve verisine dokunmaz.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { setTimeout: sleep } = require('node:timers/promises');
const { createDriver } = require('./driver.js');

const root = path.join(__dirname, '..');
const NAME = 'pyquest-updatetest';
const OLD = '0.0.1';
const NEW = '0.0.2';
const PORT = 48_123;
const work = path.join(root, 'dist', 'update-test');
const installDir = path.join(work, 'PyQuest Kurulu'); // boşluklu yol da denenir
const exe = path.join(installDir, 'PyQuest.exe');
const profile = path.join(process.env.APPDATA, NAME);
const cache = path.join(process.env.LOCALAPPDATA, `${NAME}-updater`);
const logFile = path.join(root, 'dist', 'try-update.log'); // sonuç kaydı; deneme bitince de kalır
const log = (text) => {
  fs.mkdirSync(path.dirname(logFile), { recursive: true });
  fs.appendFileSync(logFile, `${new Date().toISOString()} ${text}\n`);
  console.log(text);
};
const step = (text) => log(`✔ ${text}`);
const { open, running, waitFor, powershell } = createDriver(exe, profile);

function build(version) {
  if (process.argv.includes('--reuse') && fs.existsSync(path.join(work, version, 'latest.yml'))) return step(`${version} paketi hazır`);
  const electronDist = process.argv.find((arg) => arg.startsWith('--electron-dist='))?.slice('--electron-dist='.length);
  execFileSync(process.execPath, [path.join(root, 'node_modules/electron-builder/cli.js'), '--win', 'nsis', '--x64', '--publish', 'never',
    `-c.extraMetadata.version=${version}`, `-c.extraMetadata.name=${NAME}`, `-c.appId=com.kodvera.${NAME}`,
    '-c.nsis.shortcutName=PyQuest Update Test', '-c.compression=store', `-c.directories.output=${path.join(work, version)}`,
    ...(electronDist ? [`-c.electronDist=${electronDist}`] : [])], { cwd: root, stdio: ['ignore', 'ignore', 'inherit'] });
  return step(`${version} paketi üretildi`);
}

// GitHub Releases'in electron-updater'ın kullandığı adresleri. mode her senaryoda değişir.
let mode = 'ok';
let installerRequests = 0;
const server = http.createServer((request, response) => {
  const { pathname } = new URL(request.url, 'http://x');
  const send = (body) => response.end(body);
  const version = mode === 'none' ? OLD : NEW;
  if (mode === 'http500') { response.statusCode = 500; return send(''); }
  if (pathname.endsWith('/releases.atom')) {
    return send(`<?xml version="1.0"?><feed><entry><title>PyQuest ${version}</title><link href="http://127.0.0.1/kodvera/pyquest/releases/tag/v${version}"/>
      <content type="html">&lt;h2&gt;Yenilikler&lt;/h2&gt;&lt;ul&gt;&lt;li&gt;Deneme notu&lt;img src=x onerror="window.hacked=1"&gt;&lt;/li&gt;&lt;/ul&gt;</content></entry></feed>`);
  }
  if (pathname.endsWith('/releases/latest')) return send(JSON.stringify({ tag_name: `v${version}` }));
  if (pathname.endsWith('/latest.yml')) {
    const yml = fs.readFileSync(path.join(work, version, 'latest.yml'), 'utf8');
    return send(mode === 'badmeta' ? yml.replaceAll(`PyQuest-Setup-${NEW}.exe`, 'http://127.0.0.1:1/evil.exe') : mode === 'garbage' ? '<html>not yaml: [' : yml);
  }
  if (pathname.endsWith(`/PyQuest-Setup-${NEW}.exe`)) {
    installerRequests += 1;
    const bytes = fs.readFileSync(path.join(work, NEW, `PyQuest-Setup-${NEW}.exe`));
    if (mode === 'corrupt') bytes[bytes.length >> 1] ^= 0xff;
    response.setHeader('Content-Length', bytes.length);
    let sent = 0;
    const chunk = Math.ceil(bytes.length / 30);
    const timer = setInterval(() => {
      if (mode === 'cut' && sent > bytes.length / 3) { clearInterval(timer); response.destroy(); return; }
      response.write(bytes.subarray(sent, sent += chunk));
      if (sent >= bytes.length) { clearInterval(timer); response.end(); }
    }, mode === 'corrupt' ? 20 : 250);
    return undefined;
  }
  response.statusCode = 404;
  return send('');
});
const listen = () => new Promise((resolve) => { server.listen(PORT, '127.0.0.1', resolve); });

function uninstall() {
  const uninstaller = fs.existsSync(installDir) && fs.readdirSync(installDir).find((file) => /^Uninstall .*\.exe$/.test(file));
  // _?= kaldırıcının kendini geçici klasöre kopyalamadan çalışıp beklenmesini sağlar.
  if (uninstaller) execFileSync(path.join(installDir, uninstaller), ['/S', `_?=${installDir}`], { windowsVerbatimArguments: true });
}

(async () => {
  fs.rmSync(logFile, { force: true });
  assert.equal(running(), 0, 'Deneme kopyası zaten açık');
  uninstall();
  for (const dir of [process.argv.includes('--reuse') ? installDir : work, profile, cache]) fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
  build(OLD);
  build(NEW);
  execFileSync(path.join(work, OLD, `PyQuest-Setup-${OLD}.exe`), ['/S', '--no-desktop-shortcut', `/D=${installDir}`], { windowsVerbatimArguments: true });
  const config = path.join(installDir, 'resources', 'app-update.yml');
  assert.match(fs.readFileSync(config, 'utf8'), /provider: github/);
  fs.writeFileSync(config, `provider: github\nowner: kodvera\nrepo: pyquest\nprotocol: http\nhost: 127.0.0.1:${PORT}\nupdaterCacheDirName: ${NAME}-updater\n`);
  step(`${OLD} kuruldu`);

  let app = await open();
  const status = async () => app.evaluate('pyquestAPI.update.get()');
  const check = async () => { await app.evaluate('pyquestAPI.update.check().then(() => 0)'); return status(); };
  const click = (label) => app.evaluate(`(() => {
    const button = [...document.querySelectorAll('button')].find((b) => b.textContent === ${JSON.stringify(label)} && b.offsetParent);
    button?.click(); return Boolean(button); })()`);
  const reach = (name) => waitFor(name, async () => { const s = await status(); return s.status === name && s; }, 120_000);

  assert.equal(await app.evaluate('pyquestAPI.getVersion()'), OLD);
  assert.equal((await check()).reason, 'offline');
  assert.equal((await app.evaluate("pyquestAPI.runPython('print(1)')")).stdout, '1');
  step('sunucu yokken uygulama açılıyor, Python çalışıyor, denetim "bağlantı yok" diyor');

  await listen();
  mode = 'none';
  assert.equal((await check()).status, 'none');
  step('güncelleme yok');
  mode = 'http500';
  assert.equal((await check()).reason, 'server');
  step('sunucu hatası');
  for (mode of ['badmeta', 'garbage']) assert.equal((await check()).reason, 'invalid', mode);
  step('geçersiz sürüm bilgisi reddedildi');

  mode = 'ok';
  await app.evaluate("switchView('settings')");
  assert.ok(await click('Güncellemeleri denetle'));
  await waitFor('ayrıntı penceresi', () => app.evaluate("Boolean(document.querySelector('.update-modal[open]'))"));
  const text = await app.evaluate("document.querySelector('.update-modal').innerText");
  assert.ok([OLD, NEW, 'Deneme notu'].every((part) => text.includes(part)), text);
  assert.equal(await app.evaluate('window.hacked === undefined && !document.querySelector(".update-notes img")'), true);
  assert.ok(await app.evaluate("!document.getElementById('update-pill').hidden"));
  step('elle denetim: pencere, iki sürüm ve zararsızlaştırılmış notlar');

  mode = 'cut';
  assert.ok(await click('İndir'));
  assert.equal((await reach('error')).reason, 'offline');
  step('yarıda kesilen indirme');
  mode = 'corrupt';
  assert.ok(await click('Yeniden dene'));
  await waitFor('bozuk dosya', async () => (await status()).reason === 'invalid', 120_000);
  assert.ok(!fs.existsSync(path.join(cache, 'pending', `PyQuest-Setup-${NEW}.exe`)));
  step('bozuk dosya SHA-512 ile reddedildi');

  mode = 'ok';
  installerRequests = 0;
  assert.ok(await click('Yeniden dene'));
  const half = await waitFor('ilerleme', async () => { const s = await status(); return s.percent > 10 && s; }, 60_000);
  assert.equal(half.status, 'downloading');
  await app.evaluate('pyquestAPI.update.download().then(() => 0)');
  const lesson = await app.evaluate(`(async () => {
    openLesson(0); saveStudyState(LESSONS[0].id, { practice: true }); document.getElementById('code-editor').value = LESSONS[0].solution;
    const run = document.getElementById('run-code'); run.click();
    while (run.disabled) await new Promise((resolve) => setTimeout(resolve, 100));
    return Number(localStorage.getItem('pyquest_xp')); })()`);
  assert.ok(lesson > 0);
  await reach('ready');
  assert.equal(installerRequests, 1, 'aynı dosya iki kez indirildi');
  step(`indirme tamam (%${half.percent} iken ders bitirildi, tek istek)`);

  await app.evaluate("pyquestAPI.runPython('while True: pass'); 0", false);
  await sleep(300);
  assert.equal(await app.evaluate('pyquestAPI.update.install()'), 'busy');
  await app.evaluate("pyquestAPI.runPython('1').then(() => new Promise((r) => setTimeout(r, 6000)))");
  step('kod çalışırken yeniden başlatma reddedildi');

  app.evaluate("[...document.querySelectorAll('button')].find((b) => b.textContent === 'Yeniden başlat ve kur').click()", false).catch(() => {});
  await waitFor('eski sürümün kapanması', () => app.child.exitCode !== null, 30_000);
  assert.equal(app.child.exitCode, 0);
  const packageJson = path.join(installDir, 'resources', 'app', 'package.json');
  const installed = () => { try { return JSON.parse(fs.readFileSync(packageJson, 'utf8')).version; } catch { return null; } };
  await waitFor('yeni sürümün kurulması', () => installed() === NEW, 180_000);
  await waitFor('uygulamanın kendiliğinden açılması', () => running() > 0, 60_000);
  step(`${NEW} kuruldu ve kendiliğinden açıldı`);
  await waitFor('yeni sürümün penceresi', () => powershell(`@(Get-Process PyQuest -ErrorAction SilentlyContinue | Where-Object { $_.Path -eq '${exe}' -and $_.MainWindowHandle -ne 0 }).Count`) === '1', 120_000);
  await sleep(10_000); // ilk açılışta virüs taraması sayfayı geciktirir
  powershell(`Get-Process PyQuest | Where-Object { $_.Path -eq '${exe}' -and $_.MainWindowHandle -ne 0 } | ForEach-Object { [void]$_.CloseMainWindow() }`);
  await waitFor('kapanış', () => running() === 0, 30_000);

  assert.match(fs.readFileSync(config, 'utf8'), /owner: kodvera\s+repo: pyquest/);
  assert.doesNotMatch(fs.readFileSync(config, 'utf8'), /http:|127\.0\.0\.1/);
  app = await open();
  assert.equal(await app.evaluate('pyquestAPI.getVersion()'), NEW);
  assert.deepEqual(await app.evaluate('({ done: [...completedIds], xp, restored: pyquestAPI.restoredFrom })'), { done: [1], xp: lesson, restored: null });
  assert.equal((await app.evaluate("pyquestAPI.runPython('print(6 * 7)')")).stdout, '42');
  assert.ok(fs.readdirSync(path.join(profile, 'backups')).length > 0);
  await app.close();
  step('ilerleme, yedek ve gömülü Python güncellemeden sonra yerinde');

  uninstall();
  assert.ok(!fs.existsSync(cache), 'kaldırıcı güncelleme önbelleğini bıraktı');
  assert.ok(fs.existsSync(profile), 'kaldırıcı kullanıcı verisini sildi');
  step('kaldırma önbelleği sildi, kullanıcı verisini korudu');
  for (const dir of [work, profile]) fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
  log('BAŞARILI: bütün adımlar geçti');
  process.exit(0);
})().catch((error) => {
  log(`BAŞARISIZ: ${error.stack}\nKalanlar: ${work}, ${profile}`);
  process.exit(1);
});
