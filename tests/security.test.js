// Güvenlik davranışı: Python kaçışı, sayfa gezintisi ve JavaScript zaman aşımı.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const childProcess = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { pathToFileURL } = require('node:url');

const root = path.join(__dirname, '..');
const handlers = new Map();
const appEvents = new Map();
const contentEvents = new Map();
const spawned = [];
let openHandler;

// Bilinmeyen her Electron çağrısı sessizce yutulur; yalnız ilgilendiklerimiz kaydedilir.
const noop = () => new Proxy(function stub() {}, {
  get: (_target, key) => (key === 'then' || typeof key === 'symbol' ? undefined : noop()),
  apply: () => noop(),
});
const stub = (known) => new Proxy(known, { get: (target, key) => (key in target ? target[key] : noop()) });
const remember = (map) => (name, handler) => map.set(name, [...(map.get(name) || []), handler]);
const webContents = stub({
  on: remember(contentEvents),
  setWindowOpenHandler: (handler) => { openHandler = handler; },
});
let ready;
const electron = stub({
  app: stub({
    whenReady: () => ({ then: (callback) => { ready = callback; } }),
    on: remember(appEvents),
    requestSingleInstanceLock: () => true,
    quit: () => undefined,
  }),
  BrowserWindow: class { constructor() { return stub({ webContents }); } },
  ipcMain: { on: () => undefined, handle: (name, handler) => handlers.set(name, handler) },
});
// Pencere açılınca hazır bekleyen Python süreci gerçekten başlamasın diye spawn izlenir.
let fakeSpawn = false;
const spy = {
  ...childProcess,
  spawn: (...args) => {
    if (fakeSpawn) {
      const { EventEmitter } = require('node:events');
      const pipe = () => Object.assign(new EventEmitter(), { setEncoding() {}, write() {}, end() {} });
      return Object.assign(new EventEmitter(), { stdin: pipe(), stdout: pipe(), stderr: pipe(), stdio: [null, null, null, pipe()], kill() {} });
    }
    const child = childProcess.spawn(...args);
    // Yalnız kod çalıştıran süreçler; sonlandırma yardımcıları (ör. taskkill) sayılmaz.
    if (args[0] === process.execPath) spawned.push(child);
    return child;
  },
};
vm.runInNewContext(fs.readFileSync(path.join(root, 'main.js'), 'utf8'), {
  require: (name) => {
    if (name === 'electron') return electron;
    if (/^(node:)?child_process$/.test(name)) return spy;
    return require(name.startsWith('.') ? path.join(root, name) : name);
  },
  __dirname: root, process, Buffer, URL, setTimeout, clearTimeout, console,
});

test('navigation is only allowed to index.html', () => {
  fakeSpawn = true;
  try {
    ready();
    for (const handler of appEvents.get('web-contents-created') || []) handler({}, webContents);
  } finally {
    for (const handler of appEvents.get('window-all-closed') || []) handler();
    fakeSpawn = false;
  }
  const guards = contentEvents.get('will-navigate') || [];
  assert.ok(guards.length, 'will-navigate is not guarded');
  const blocked = (url) => {
    let prevented = false;
    const event = { url, preventDefault: () => { prevented = true; } };
    guards.forEach((guard) => guard(event, url));
    return prevented;
  };
  const index = pathToFileURL(path.join(root, 'index.html')).href;
  assert.equal(blocked(index), false, 'reloading index.html must stay possible');
  const others = [
    'https://example.com/',
    'http://localhost/index.html',
    'data:text/html,<h1>x</h1>',
    'javascript:alert(1)',
    pathToFileURL(path.join(root, 'package.json')).href,
    pathToFileURL(path.join(os.tmpdir(), 'index.html')).href,
    pathToFileURL(path.join(root, 'tests', 'index.html')).href,
    `${index}.evil.html`,
    'file://evil-server/share/index.html',
  ];
  assert.deepEqual(others.filter((url) => !blocked(url)), [], 'these addresses were not blocked');
  assert.equal(openHandler?.({ url: 'https://example.com/' }).action, 'deny');
});

test('a JavaScript time-out kills the child process', async () => {
  const before = spawned.length;
  const result = await handlers.get('run-javascript')(null, 'setInterval(() => {}, 1000); while (true) {}');
  assert.equal(result.ok, false);
  assert.match(result.stderr, /Zaman aşımı/);
  assert.equal(spawned.length, before + 1);
  const child = spawned.at(-1);
  if (child.exitCode === null && child.signalCode === null) {
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('child process is still alive')), 5000);
      child.once('exit', () => { clearTimeout(timer); resolve(); });
    });
  }
  assert.throws(() => process.kill(child.pid, 0), 'child process is still alive');
});

// Her deneme Node'a ulaşırsa yalnız kendi geçici klasörüne zararsız bir işaret dosyası yazar.
// {js} yer tutucusu, o dosyayı yazan JavaScript gövdesidir.
const viaConstructor = (expression) => `
F = ${expression}
F({js})()`;
const ESCAPES = {
  'js.Object.constructor': `import js${viaConstructor('js.Object.constructor')}`,
  'prototype of js.Object': `import js${viaConstructor('js.Object.getPrototypeOf(js.Object).constructor')}`,
  '__proto__ chain': `import js${viaConstructor("getattr(js.Object, '__proto__').constructor")}`,
  'new object constructor chain': `import js${viaConstructor('js.Object.new().constructor.constructor')}`,
  'registered module function': `from _pyquest import read_line${viaConstructor('read_line.constructor')}`,
  'pyodide_js function': `import pyodide_js${viaConstructor('pyodide_js.runPython.constructor')}`,
  'pyodide_js object': `import pyodide_js${viaConstructor('pyodide_js.constructor.constructor')}`,
  'to_js result': `from pyodide.ffi import to_js${viaConstructor('to_js([1]).constructor.constructor')}`,
  'create_proxy result': `from pyodide.ffi import create_proxy${viaConstructor('create_proxy(print).constructor.constructor')}`,
  'run_js': `from pyodide.code import run_js
run_js({source})`,
  'pyodide_js.mountNodeFS': `import os, pyodide_js
os.makedirs('/host', exist_ok=True)
pyodide_js.mountNodeFS('/host', {folder})
open('/host/escaped.txt', 'w').write('x')`,
  'NODEFS mount': `import os, pyodide_js
os.makedirs('/host2', exist_ok=True)
fs = pyodide_js.FS
from pyodide.ffi import to_js
import js
fs.mount(fs.filesystems.NODEFS, to_js({'root': {folder}}, dict_converter=js.Object.fromEntries), '/host2')
open('/host2/escaped.txt', 'w').write('x')`,
  'emscripten_run_script': `import ctypes
ctypes.CDLL(None).emscripten_run_script({source}.encode())`,
};

for (const [name, attempt] of Object.entries(ESCAPES)) {
  test(`Python cannot escape to Node via ${name}`, async () => {
    const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'pyquest-escape-'));
    const marker = path.join(folder, 'escaped.txt');
    const body = `process.getBuiltinModule("fs").writeFileSync(${JSON.stringify(marker)}, "x")`;
    const body_ = attempt
      .replaceAll('{js}', () => JSON.stringify(body))
      .replaceAll('{source}', () => JSON.stringify(body))
      .replaceAll('{folder}', () => JSON.stringify(folder));
    const code = `print('RAN', flush=True)\ntry:\n${body_.replace(/^/gm, '    ')}\nexcept BaseException as error:\n    print('blocked', type(error).__name__)`;
    try {
      const result = await handlers.get('run-python')({}, code, {});
      assert.match(result.stdout, /^RAN/, `the attempt never ran: ${result.stderr}`);
      assert.equal(fs.existsSync(marker), false, `host file was written\n${result.stdout}\n${result.stderr}`);
    } finally {
      fs.rmSync(folder, { recursive: true, force: true });
    }
  });
}

// ---------- Kullanıcı JavaScript'i (js-runner.js): Python ile aynı kısıtlar ----------
const runJs = (code) => handlers.get('run-javascript')(null, code);

test('JavaScript still prints values, classes and timer output like Node', async () => {
  const result = await runJs('class A { constructor(n) { this.n = n; } }\nconsole.log(6 * 7, [1, 2], new A(2), `t ${1 + 1}`);\nsetTimeout(() => console.log("sonra"), 5);\nconsole.log("şimdi");');
  assert.equal(result.ok, true, result.stderr);
  assert.equal(result.stdout, "42 [ 1, 2 ] A { n: 2 } t 2\nşimdi\nsonra");
});

test('JavaScript errors keep the [stdin]:line form the error help reads', async () => {
  const { explainError } = require('../practice.js');
  const result = await runJs('let x = 1;\nconsole.log(y);');
  assert.equal(result.ok, false);
  assert.match(result.stderr, /^\[stdin\]:2\n/);
  assert.deepEqual(explainError(result.stderr, 'js'), { message: explainError('ReferenceError: y is not defined', 'js').message, name: 'y', line: 2 });
  const syntax = await runJs('console.log(1');
  assert.equal(syntax.ok, false);
  assert.match(syntax.stderr, /SyntaxError/);
});

test('every JavaScript lesson solution passes through the app runner', async () => {
  const { loadCurriculum } = require('./helpers/curriculum.js');
  const { normalizeOutput } = require('../core.js');
  for (const lang of ['tr', 'en']) {
    const jsLessons = loadCurriculum(lang).LESSONS.filter((lesson) => lesson.track === 'js');
    assert.ok(jsLessons.length > 0);
    for (const lesson of jsLessons) {
      const result = await runJs(lesson.solution);
      assert.equal(result.ok, true, `[${lang}] lesson ${lesson.id}: ${result.stderr}`);
      assert.equal(normalizeOutput(result.stdout), normalizeOutput(lesson.expectedOutput), `[${lang}] lesson ${lesson.id}`);
    }
  }
});

const JS_ESCAPES = {
  require: 'require("fs")',
  process: 'process.getBuiltinModule("fs")',
  'Function constructor': 'console.log.constructor("return process")().getBuiltinModule("fs")',
  'global constructor chain': 'this.constructor.constructor("return process")().getBuiltinModule("fs")',
  eval: 'eval("process").getBuiltinModule("fs")',
  'dynamic import': 'await import("fs")',
  fetch: 'await fetch("http://127.0.0.1:9")',
};

for (const [name, attempt] of Object.entries(JS_ESCAPES)) {
  test(`JavaScript cannot reach Node via ${name}`, async () => {
    const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'pyquest-js-escape-'));
    const marker = path.join(folder, 'escaped.txt');
    const code = `console.log("RAN");\n(async () => {\n  try {\n    const fs = ${attempt};\n    fs.writeFileSync(${JSON.stringify(marker)}, "x");\n    console.log("ESCAPED");\n  } catch (error) {\n    console.log("blocked", error.name);\n  }\n})();`;
    try {
      const result = await runJs(code);
      assert.match(result.stdout, /^RAN\nblocked /, `${result.stdout}\n${result.stderr}`);
      assert.equal(fs.existsSync(marker), false, 'host file was written');
    } finally {
      fs.rmSync(folder, { recursive: true, force: true });
    }
  });
}
