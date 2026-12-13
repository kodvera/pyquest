// Kullanıcı JavaScript'i çalıştırıcısı. main.js bunu ayrı bir Node sürecinde, Python'daki gibi
// --permission ve kod üretimi yasağıyla açar: dosya yazma, alt süreç, worker ve eklenti yok.
// Kod stdin'den gelir ve ayrı bir vm bağlamında çalışır: orada require, process, import ve ağ yoktur;
// yalnız console, setTimeout/setInterval ve dilin kendi nesneleri vardır.
'use strict'; // gevşek mod çerçeveleri yığın izinden çağıranları sızdırabilir
const fs = require('fs');
const util = require('util');
const vm = require('vm');
const { registerHooks } = require('module');

const FILE = '[stdin]'; // hata açıklaması (practice.explainError) satırı "[stdin]:N" biçiminde arar
const sleeper = new Int32Array(new SharedArrayBuffer(4));

function writeAll(fd, text) {
  const buffer = Buffer.from(text);
  let offset = 0;
  while (offset < buffer.length) {
    try {
      offset += fs.writeSync(fd, buffer, offset);
    } catch (error) {
      if (error.code !== 'EAGAIN') process.exit(1);
      Atomics.wait(sleeper, 0, 0, 5);
    }
  }
}

// Node'un kendi biçimine yakın: "[stdin]:satır", o satırın kodu, boş satır, "Tür: mesaj".
function describeError(error, source) {
  if (error === null || (typeof error !== 'object' && typeof error !== 'function')) {
    return `Uncaught ${util.inspect(error)}`;
  }
  let stack = '';
  let name = 'Error';
  let message = '';
  try { stack = String(error.stack || ''); } catch { /* okunamayan stack */ }
  try { name = String(error.name || name); } catch { /* okunamayan ad */ }
  try { message = String(error.message ?? ''); } catch { /* okunamayan mesaj */ }
  const where = stack.match(/\[stdin\]:(\d+)(?::(\d+))?/);
  const head = name + (message ? `: ${message}` : '');
  if (!where) return head;
  const line = Number(where[1]);
  const code = source.split('\n')[line - 1] ?? '';
  return `${FILE}:${line}\n${code}\n\n${head}${where[2] ? `\n    at ${FILE}:${line}:${where[2]}` : ''}`;
}

function fail(error, source) {
  writeAll(2, `${describeError(error, source)}\n`);
  process.exit(1);
}

// Kullanıcı koduna verilen tek dış nesneler. Hepsi katı moddadır; zamanlayıcılar Node nesnesi değil sayı döndürür.
function createSandbox(source) {
  const timers = new Map();
  let nextId = 1;
  const guard = (callback, args) => () => {
    try { callback(...args); } catch (error) { fail(error, source); }
  };
  const schedule = (repeat) => (callback, delay, ...args) => {
    if (typeof callback !== 'function') throw new TypeError('The "callback" argument must be of type function');
    const id = nextId;
    nextId += 1;
    const run = guard(callback, args);
    const ms = Number(delay) || 0;
    timers.set(id, repeat ? setInterval(run, ms) : setTimeout(() => { timers.delete(id); run(); }, ms));
    return id;
  };
  const cancel = (id) => {
    const timer = timers.get(id);
    if (!timer) return;
    clearTimeout(timer);
    timers.delete(id);
  };
  const print = (fd) => (...args) => writeAll(fd, `${util.format(...args)}\n`);
  const console = {
    log: print(1), info: print(1), debug: print(1),
    error: print(2), warn: print(2),
  };
  return {
    console,
    setTimeout: schedule(false),
    setInterval: schedule(true),
    clearTimeout: cancel,
    clearInterval: cancel,
  };
}

// Kod çalışmadan önce: modül yükleme, ağ ve süreç kapıları kapanır (asıl koruma süreç bayraklarıdır).
function lockDown() {
  registerHooks({ resolve: (specifier) => { throw new Error(`Modül yükleme kapalı: ${specifier.slice(0, 80)}`); } });
  for (const key of ['binding', '_linkedBinding', 'getBuiltinModule', 'dlopen', 'kill', '_kill', '_debugProcess']) delete process[key];
  for (const key of ['fetch', 'WebSocket', 'EventSource']) delete globalThis[key];
  Object.defineProperty(Error, 'prepareStackTrace', { value: undefined, writable: false, configurable: false });
}

function run(source) {
  const context = vm.createContext(createSandbox(source), {
    name: 'PyQuest JavaScript',
    codeGeneration: { strings: false, wasm: false },
  });
  process.on('uncaughtException', (error) => fail(error, source));
  lockDown();
  let script;
  try {
    script = new vm.Script(source, { filename: FILE });
  } catch (error) {
    fail(error, source);
    return;
  }
  try {
    script.runInContext(context);
  } catch (error) {
    fail(error, source);
  }
}

const chunks = [];
process.stdin.on('data', (chunk) => chunks.push(chunk));
process.stdin.on('end', () => run(Buffer.concat(chunks).toString('utf8')));
