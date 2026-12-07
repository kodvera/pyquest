// Paketlenmiş uygulamayı gerçekten açıp dener: node scripts/smoke.js <PyQuest.exe yolu>
// Geçici bir profil kullanır; kullanıcının %APPDATA%\pyquest verisine dokunmaz.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn, execFileSync } = require('node:child_process');
const { setTimeout: sleep } = require('node:timers/promises');

const exe = path.resolve(process.argv[2] || 'dist/win-unpacked/PyQuest.exe');
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'pyquest-smoke-'));
// Geliştirici araçları olmayan bir PC gibi: PATH'te yalnız Windows var, Node ve Python yok.
const system32 = path.join(process.env.SystemRoot, 'System32');
const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^(path|python.*|node_.*|electron_.*)$/i.test(key)));
env.PATH = system32;

const powershell = (command) => execFileSync(path.join(system32, 'WindowsPowerShell/v1.0/powershell.exe'), ['-NoProfile', '-Command', command], { encoding: 'utf8' }).trim();
// Yalnız denenen exe'nin süreçleri; kullanıcının açık olan başka PyQuest'i sayılmaz.
const running = () => Number(powershell(`@(Get-CimInstance Win32_Process -Filter "Name='${path.basename(exe)}'" | Where-Object ExecutablePath -eq '${exe.replaceAll("'", "''")}').Count`));

async function waitFor(what, check, ms = 40_000) {
  for (const end = Date.now() + ms; Date.now() < end; await sleep(250)) {
    const value = await check();
    if (value) return value;
  }
  throw new Error(`Zaman aşımı: ${what}`);
}

async function open() {
  fs.rmSync(path.join(profile, 'DevToolsActivePort'), { force: true });
  const child = spawn(exe, [`--user-data-dir=${profile}`, '--remote-debugging-port=0'], { env, cwd: os.tmpdir(), stdio: 'ignore' });
  child.on('error', (error) => { throw error; });
  const page = await waitFor('pencere', async () => {
    try {
      const port = fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0];
      return (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((target) => target.url.endsWith('index.html'));
    } catch { return null; }
  });
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  const pending = new Map();
  let id = 0;
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    pending.get(message.id)?.(message);
    pending.delete(message.id);
  };
  const evaluate = async (expression, awaitPromise = true) => {
    const reply = new Promise((resolve) => { pending.set(++id, resolve); });
    socket.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, awaitPromise, returnByValue: true } }));
    const { result, error } = await reply;
    if (error || result.exceptionDetails) throw new Error(JSON.stringify(error || result.exceptionDetails));
    return result.result.value;
  };
  await waitFor('arayüz', () => evaluate("document.readyState === 'complete' && typeof runLessonCode === 'function'"));
  const close = async () => {
    evaluate('window.close()', false).catch(() => {});
    await waitFor('uygulamanın kapanması', () => child.exitCode !== null, 15_000);
    socket.close();
    await waitFor('alt süreçlerin kapanması', () => running() === 0, 10_000);
  };
  return { evaluate, close };
}

(async () => {
  assert.ok(fs.existsSync(exe), `Bulunamadı: ${exe}`);
  assert.equal(running(), 0, 'Denenecek uygulama zaten açık, önce kapat.');
  const step = (text) => console.log(`✔ ${text}`);

  let app = await open();
  step('açılış (PATH içinde Node ve Python yok)');
  const version = require('../package.json').version;
  assert.equal(await app.evaluate('pyquestAPI.getVersion()'), version);
  await app.evaluate("switchView('settings')");
  await waitFor('Ayarlar > Hakkında sürümü', () => app.evaluate(`[...document.querySelectorAll('#view-settings .set-value')].some((el) => el.textContent === '${version}')`), 5_000);
  step(`sürüm ${version}, Ayarlar > Hakkında`);
  const python = await app.evaluate("pyquestAPI.runPython('import sys; print(sys.version_info[:2], \"ğüş\")')");
  assert.equal(python.stdout, '(3, 14) ğüş', python.stderr);
  step('gömülü Python');
  const js = await app.evaluate("pyquestAPI.runJavaScript('console.log(6 * 7)')");
  assert.equal(js.stdout, '42', js.stderr);
  step('JavaScript çalıştırıcı');
  const lesson = await app.evaluate(`(async () => {
    openLesson(0);
    saveStudyState(LESSONS[0].id, { practice: true });
    codeEditor.value = LESSONS[0].solution;
    await runLessonCode();
    return { done: localStorage.getItem('pyquest_done'), xp: Number(localStorage.getItem('pyquest_xp')), status: termStatus.textContent };
  })()`);
  assert.equal(lesson.done, '[1]', JSON.stringify(lesson));
  assert.ok(lesson.xp > 0);
  step(`ders 1 tamamlandı, ${lesson.xp} XP`);
  await app.evaluate("pyquestAPI.runPython('while True: pass'); 0", false);
  await sleep(500);
  await app.close();
  step('kod çalışırken kapanış, geride süreç kalmadı');

  app = await open();
  const progress = () => app.evaluate("({ done: [...completedIds], xp })");
  const expected = { done: [1], xp: lesson.xp };
  assert.deepEqual(await progress(), expected);
  await app.close();
  step('ilerleme yeniden açılışta duruyor');

  const backups = fs.readdirSync(path.join(profile, 'backups'));
  assert.equal(backups.length, 1, `Gereksiz yedek: ${backups}`);
  assert.equal(JSON.parse(fs.readFileSync(path.join(profile, 'backups', backups[0]), 'utf8')).data.pyquest_done, '[1]');
  const database = path.join(profile, 'Local Storage', 'leveldb');
  fs.readdirSync(database).forEach((file) => fs.writeFileSync(path.join(database, file), 'bozuk'));
  app = await open();
  assert.deepEqual(await progress(), expected);
  assert.ok(await app.evaluate('pyquestAPI.restoredFrom'));
  await app.close();
  app = await open();
  assert.deepEqual([await progress(), await app.evaluate('pyquestAPI.restoredFrom')], [expected, null]);
  await app.close();
  step('bozulan veritabanı otomatik yedekten geri geldi');
  fs.rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
})().catch((error) => {
  console.error(error, `\nProfil: ${profile}`);
  process.exit(1);
});
