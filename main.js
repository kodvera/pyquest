const { app, BrowserWindow, dialog, ipcMain, safeStorage, shell } = require('electron');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { fileURLToPath } = require('url');
const { createBackups } = require(path.join(__dirname, 'backup.js'));
const { createUpdater } = require(path.join(__dirname, 'updater.js'));

const MAX_OUTPUT_CHARS = 200_000;
const MAX_CODE_CHARS = 100_000;
const EXECUTION_TIMEOUT_MS = 5_000;
const STARTUP_TIMEOUT_MS = 30_000;
const INPUT_IDLE_TIMEOUT_MS = 5 * 60_000;
const PYTHON_VERSION = 'Python 3.14';
// Geri bildirim adresi package.json'daki bugs.url'den; yalnız GitHub adresine izin verilir.
const CONTACT_URL = (() => {
  const url = require(path.join(__dirname, 'package.json')).bugs?.url;
  return typeof url === 'string' && url.startsWith('https://github.com/') ? url : null;
})();

const INDEX_PATH = path.join(__dirname, 'index.html');

// Karşılaştırma dosya yolu üzerinden: Chromium ve Node aynı adresi farklı kodlayabilir.
function isAppPage(url) {
  try {
    const file = path.resolve(fileURLToPath(url));
    return process.platform === 'win32' ? file.toLowerCase() === INDEX_PATH.toLowerCase() : file === INDEX_PATH;
  } catch {
    return false;
  }
}

let mainWindow;
let keepSpare = false; // set once the window exists, so tests never leave a process behind
let spare = null;
const activeRuns = new Map(); // runId -> { sendInput, stop }
let runningCount = 0; // Python ve JavaScript; güncelleme çalışan kodu kesmez

function createWindow() {
  app.setAppUserModelId('com.kodvera.pyquest'); // package.json build.appId ile aynı olmalı: sabitlenen kısayol pencereyle eşleşir
  mainWindow = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 900,
    minHeight: 620,
    backgroundColor: '#08090A',
    title: 'PyQuest — Python Öğrenme Alanı',
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      devTools: !app.isPackaged,
    },
  });

  mainWindow.setMenuBarVisibility(false);
  // The app never opens other pages: block popups and navigation away from index.html.
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!isAppPage(url)) event.preventDefault();
  });
  mainWindow.loadFile(INDEX_PATH);
  keepSpare = true;
  spare = spare || startPythonProcess();
}

if (app.requestSingleInstanceLock()) {
  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });
  app.whenReady().then(createWindow);
} else {
  app.quit();
}

app.on('window-all-closed', () => {
  keepSpare = false;
  if (spare) spare.child.kill();
  spare = null;
  if (process.platform !== 'darwin') app.quit();
});

function getRunnerEnvironment() {
  const allowed = ['PATH', 'SYSTEMROOT', 'WINDIR', 'TEMP', 'TMP', 'USERPROFILE', 'HOMEDRIVE', 'HOMEPATH'];
  const env = {};
  for (const [key, value] of Object.entries(process.env)) {
    if (allowed.includes(key.toUpperCase())) env[key] = value;
  }
  env.ELECTRON_RUN_AS_NODE = '1';
  return env;
}

// Both languages run on the Node.js bundled inside Electron, so nothing extra needs installing.
function startRunner(args, stdio, options) {
  const child = spawn(process.execPath, args, { windowsHide: true, env: getRunnerEnvironment(), stdio, ...options });
  child.stdin.on('error', () => {}); // the process may exit before reading; 'close' reports it
  return child;
}

// Loading Python takes a moment, so one process is prepared before it is needed.
function startPythonProcess() {
  const script = path.join(__dirname, 'py-runner.js');
  // Kullanıcı Python'u JavaScript'e sızsa bile: yazma, alt süreç, worker ve eklenti yok; yalnızca bu iki yol okunur.
  // eval/Function da kapalıdır. İzin modeli ağı kısıtlamaz; onu py-runner.js kapatır.
  const child = startRunner([
    '--permission',
    `--allow-fs-read=${script}`,
    `--allow-fs-read=${path.join(__dirname, 'node_modules', 'pyodide')}`,
    '--disallow-code-generation-from-strings',
    script,
  ], ['pipe', 'pipe', 'pipe', 'pipe']);
  const runner = { child, ready: false, onControl: null };
  let buffered = '';
  child.stdio[3].setEncoding('utf8');
  child.stdio[3].on('data', (data) => {
    buffered += data;
    const lines = buffered.split('\n');
    buffered = lines.pop();
    lines.forEach((line) => {
      if (line === 'ready') runner.ready = true;
      if (runner.onControl) runner.onControl(line);
    });
  });
  child.on('error', () => {});
  return runner;
}

// Kullanıcı JavaScript süreci (izin modeli alt süreci engellese de) kendi grubuyla birlikte sonlandırılır.
function killTree(child) {
  if (child.exitCode !== null || child.signalCode !== null || !child.pid) return;
  if (process.platform !== 'win32') {
    try {
      process.kill(-child.pid, 'SIGKILL'); // the runner leads its own process group
    } catch {
      child.kill('SIGKILL');
    }
    return;
  }
  // shortcut: taskkill cannot find children once their parent has exited; a Windows job object would.
  const killer = spawn(path.join(process.env.SystemRoot || 'C:/Windows', 'System32', 'taskkill.exe'),
    ['/pid', String(child.pid), '/t', '/f'], { windowsHide: true, stdio: 'ignore' });
  killer.on('error', () => child.kill());
  killer.on('exit', (code) => { if (code) child.kill(); });
}

// Collects output and enforces the output and time limits of one run.
function watchProcess(child, terminate = () => child.kill()) {
  let stdout = '';
  let stderr = '';
  let finished = false;
  let timer;
  let resolve;
  const promise = new Promise((done) => { resolve = done; });

  const finish = (result, shouldTerminate = false) => {
    if (finished) return;
    finished = true;
    clearTimeout(timer);
    if (shouldTerminate) terminate();
    resolve({ ok: false, notFound: false, stdout: stdout.trimEnd(), stderr: stderr.trimEnd(), ...result });
  };
  const fail = (message) => {
    stderr += `\n${message}`;
    finish({}, true);
  };
  const arm = (ms, message) => {
    clearTimeout(timer);
    timer = setTimeout(() => fail(message), ms);
  };
  const append = (stream, text) => {
    if (finished) return;
    const allowed = Math.max(0, MAX_OUTPUT_CHARS - (stream === 'stdout' ? stdout : stderr).length);
    if (stream === 'stdout') stdout += text.slice(0, allowed);
    else stderr += text.slice(0, allowed);
    if (text.length > allowed) fail(`[Çıktı sınırı: Her akış için en fazla ${MAX_OUTPUT_CHARS} karakter.]`);
  };

  child.stdout.setEncoding('utf8');
  child.stderr.setEncoding('utf8');
  child.stdout.on('data', (data) => append('stdout', data));
  child.stderr.on('data', (data) => append('stderr', data));
  child.on('close', (exitCode) => finish({ ok: exitCode === 0 }));
  child.on('error', (error) => {
    stderr = `Kod çalıştırılamadı: ${error.message}`;
    finish({});
  });

  return {
    promise,
    arm,
    pause: () => clearTimeout(timer),
    stop: () => fail('[Çalıştırma durduruldu.]'),
    output: () => stdout,
  };
}

const timeoutMessage = () => `[Zaman aşımı: Kod ${EXECUTION_TIMEOUT_MS / 1000} saniyeden uzun sürdü.]`;

// options.inputs answers input() in order; options.interactive asks the window instead.
function runPython(code, options, sender) {
  const runner = spare && !spare.child.killed && spare.child.exitCode === null ? spare : startPythonProcess();
  spare = null;
  const watch = watchProcess(runner.child);
  const queue = Array.isArray(options.inputs) ? options.inputs.map(String) : [];
  const runId = typeof options.runId === 'string' ? options.runId : null;
  const send = (line) => runner.child.stdin.write(`${JSON.stringify(line)}\n`);

  const begin = () => {
    watch.arm(EXECUTION_TIMEOUT_MS, timeoutMessage());
    send(code);
  };
  runner.onControl = (message) => {
    if (message === 'ready') begin();
    if (message !== 'input') return;
    if (queue.length) {
      send(queue.shift());
    } else if (options.interactive && sender && runId) {
      watch.arm(INPUT_IDLE_TIMEOUT_MS, '[Girdi beklenirken süre doldu.]');
      // A short delay lets the prompt printed just before input() arrive first.
      setTimeout(() => {
        if (activeRuns.has(runId)) sender.send('run-input-request', { runId, stdout: watch.output() });
      }, 30);
    } else {
      runner.child.stdin.end(); // no more input: Python raises EOFError
    }
  };
  if (runId) {
    activeRuns.set(runId, {
      sendInput: (line) => {
        watch.arm(EXECUTION_TIMEOUT_MS, timeoutMessage());
        send(line);
      },
      stop: watch.stop,
    });
  }
  if (runner.ready) begin();
  else watch.arm(STARTUP_TIMEOUT_MS, 'Python başlatılamadı.');

  return watch.promise.finally(() => {
    if (runId) activeRuns.delete(runId);
    if (keepSpare && !spare) spare = startPythonProcess();
  });
}

// Python'daki gibi kısıtlı: yalnızca js-runner.js okunur; yazma, alt süreç, worker, eklenti ve eval/Function yok.
// Kod js-runner.js'te require, process ve ağ olmayan ayrı bir vm bağlamında çalışır.
function runJavaScript(code) {
  const script = path.join(__dirname, 'js-runner.js');
  const child = startRunner([
    '--permission',
    `--allow-fs-read=${script}`,
    '--disallow-code-generation-from-strings',
    script,
  ], ['pipe', 'pipe', 'pipe'], { detached: process.platform !== 'win32' });
  const watch = watchProcess(child, () => killTree(child));
  watch.arm(EXECUTION_TIMEOUT_MS, timeoutMessage());
  child.stdin.end(code, 'utf8');
  return watch.promise;
}

function rejectCode(code) {
  if (typeof code !== 'string') {
    return { ok: false, notFound: false, stdout: '', stderr: 'Kod metin biçiminde olmalı.' };
  }
  if (code.length > MAX_CODE_CHARS) {
    return { ok: false, notFound: false, stdout: '', stderr: 'Kod 100.000 karakter sınırını aşıyor.' };
  }
  return null;
}

// Only the app's own page may call these. Real IPC events always carry senderFrame (tests call without it).
function handle(channel, listener) {
  ipcMain.handle(channel, (event, ...args) => {
    if (event && 'senderFrame' in event && !isAppPage(event.senderFrame?.url)) {
      throw new Error(`İzin verilmeyen gönderen: ${channel}`);
    }
    return listener(event, ...args);
  });
}

// ---------- Kullanıcı verisi ----------
let backupStore;
const backupDir = () => path.join(app.getPath('userData'), 'backups');
const backups = () => (backupStore ||= createBackups({
  dir: backupDir(),
  version: require(path.join(__dirname, 'package.json')).version,
  // Windows hesabına bağlı şifre (DPAPI). Kullanılamıyorsa ilerleme 'encrypted: false' ile düz yazılır, sıralama kimliği hiç yazılmaz.
  encrypt: (text) => (safeStorage.isEncryptionAvailable() ? safeStorage.encryptString(text).toString('base64') : null),
  decrypt: (text) => safeStorage.decryptString(Buffer.from(text, 'base64')),
}));

// Eşzamanlı kanallar: sayfa betikleri kayıtlara dokunmadan önce ve pencere kapanırken yanıt beklenir.
function handleSync(channel, listener) {
  ipcMain.on(channel, (event, ...args) => {
    // İlk atama yanıtı gönderir: yalnız bir kez ve her durumda atanır, yanıtsız kalan sendSync sayfayı dondurur.
    event.returnValue = isAppPage(event.senderFrame?.url) ? listener(...args) : null;
  });
}

handleSync('data-open', (entries, savedVersion) => {
  try {
    return { version: require(path.join(__dirname, 'package.json')).version, restore: backups().open(entries, savedVersion) };
  } catch (error) {
    console.error(error);
    const english = entries.some(([key, value]) => key === 'pyquest_lang_v1' && value === 'en');
    const choice = dialog.showMessageBoxSync({
      type: 'warning',
      title: 'PyQuest',
      message: english ? 'Your progress could not be backed up or restored.' : 'İlerlemen yedeklenemedi ya da yedekten geri yüklenemedi.',
      detail: `${backupDir()}\n${error.message}\n\n${english ? 'Nothing was changed. Free some disk space or check this folder, then open PyQuest again.' : 'Hiçbir kayıt değiştirilmedi. Diskte yer aç ya da bu klasörü kontrol et, sonra PyQuest’i yeniden aç.'}`,
      buttons: english ? ['Quit', 'Open anyway'] : ['Kapat', 'Yine de aç'],
      defaultId: 0,
      cancelId: 0,
      noLink: true,
    });
    if (choice === 0) app.exit(1);
    return null; // sürüm işareti yazılmaz, sonraki açılışta yeniden denenir
  }
});
handleSync('data-save', (entries, reason) => {
  if (!['kapanis', 'sifirlama', 'yukleme'].includes(reason)) return false;
  try {
    backups().save(entries, reason);
    return true;
  } catch (error) {
    console.error(error);
    return false;
  }
});
handleSync('data-restore-failed', (message) => {
  dialog.showErrorBox('PyQuest', `Yedek geri yüklenemedi / Restore failed: ${message}\n${backupDir()}`);
  app.exit(1);
});

// Ayarlar > Yedek indir / Yedekten yükle: dosya içeriği şifrelenir ya da çözülür; doğrulama sayfada parseBackup'tadır.
handle('backup-export', (_event, text) => backups().exportText(String(text)));
// Taşınabilir yedek: kullanıcının parolasıyla şifrelenir, başka bilgisayarda da açılır. Parola hiçbir yere yazılmaz.
handle('backup-export-portable', (_event, text, password) => backups().exportPortable(String(text), String(password ?? '')));
handle('backup-import', (_event, text, password) => backups().importText(String(text), typeof password === 'string' ? password : undefined));

handle('python-status', () => ({ available: true, command: 'gömülü', version: PYTHON_VERSION }));
// Only the fixed support address can be opened, never a URL sent by the page.
handle('open-contact', () => CONTACT_URL && shell.openExternal(CONTACT_URL));
// package.json, not app.getVersion(): that returns Electron's version when started from another entry point.
handle('app-version', () => require('./package.json').version);
const counted = (promise) => {
  runningCount += 1;
  return promise.finally(() => { runningCount -= 1; });
};
handle('run-javascript', (_event, code) => rejectCode(code) || counted(runJavaScript(code)));
handle('run-python', (event, code, options) => (
  rejectCode(code) || counted(runPython(code, options || {}, event && event.sender))
));
handle('run-input', (_event, runId, line) => {
  const run = activeRuns.get(runId);
  if (run) run.sendInput(String(line).slice(0, 10_000));
});
handle('run-stop', (_event, runId) => {
  const run = activeRuns.get(runId);
  if (run) run.stop();
});

// ---------- Güncelleme ----------
// app-update.yml yalnız kurulum dosyasıyla kurulan kopyada bulunur; kaynak kod ve zip paket kendini güncellemez.
const updates = createUpdater({
  version: require(path.join(__dirname, 'package.json')).version,
  supported: app.isPackaged === true && fs.existsSync(path.join(process.resourcesPath, 'app-update.yml')),
  load: () => require('electron-updater').autoUpdater,
  onChange: (state) => { if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send('update-state', state); },
});
handle('update-get', () => updates.state());
handle('update-check', () => updates.check());
handle('update-download', () => updates.download());
handle('update-busy', () => runningCount > 0);
handle('update-install', () => {
  if (runningCount) return 'busy';
  if (!updates.prepareInstall()) return 'not-ready';
  mainWindow.close(); // normal kapanış yolu: beforeunload yedeği, Python sürecinin kapanması, app.quit
  return 'ok';
});
app.on('will-quit', () => updates.installOnQuit());
