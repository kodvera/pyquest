// Paketlenmiş PyQuest.exe'yi verilen profille açar ve DevTools üzerinden sürer (smoke.js, try-update.js).
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn, execFileSync } = require('node:child_process');
const { setTimeout: sleep } = require('node:timers/promises');

function createDriver(exe, profile) {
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
    const child = spawn(exe, [`--user-data-dir=${profile}`, '--remote-debugging-port=0', '--enable-logging=file', `--log-file=${path.join(profile, 'chromium.log')}`], { env, cwd: os.tmpdir(), stdio: 'ignore' });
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
      // Sayfa süreci çökerse yanıt hiç gelmez; deneme sonsuza dek beklemesin.
      const { result, error } = await Promise.race([reply, sleep(60_000, null, { ref: false }).then(() => { throw new Error(`Sayfa yanıt vermiyor (çökmüş olabilir), kayıt: ${path.join(profile, 'chromium.log')}`); })]);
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
    return { evaluate, close, child };
  }

  return { open, running, waitFor, powershell };
}

module.exports = { createDriver };
