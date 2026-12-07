const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const mainSource = fs.readFileSync(path.join(root, 'main.js'), 'utf8');
const isPackageJson = (p) => typeof p === 'string' && path.basename(p) === 'package.json';

// Loads main.js with a fake package.json (whether read via require or fs) and records shell.openExternal calls.
function loadMain(pkg) {
  const handlers = new Map();
  const opened = [];
  const electron = {
    app: { whenReady: () => ({ then: () => undefined }), on: () => undefined, quit: () => undefined, requestSingleInstanceLock: () => true, getVersion: () => '0.0.0' },
    BrowserWindow: class BrowserWindow {},
    ipcMain: { on: () => undefined, handle: (name, handler) => handlers.set(name, handler) },
    shell: { openExternal: async (url) => { opened.push(url); } },
  };
  const fakeFs = {
    ...fs,
    readFileSync: (p, ...rest) => isPackageJson(p) ? JSON.stringify(pkg) : fs.readFileSync(p, ...rest),
  };
  const fakeRequire = (name) => {
    if (name === 'electron') return electron;
    if (isPackageJson(name)) return JSON.parse(JSON.stringify(pkg));
    if (name === 'fs' || name === 'node:fs') return fakeFs;
    return require(name);
  };
  vm.runInNewContext(mainSource, { require: fakeRequire, __dirname: root, process, Buffer, setTimeout, clearTimeout, console, URL });
  return { handlers, opened };
}

async function openContact(pkg) {
  const { handlers, opened } = loadMain(pkg);
  const handler = handlers.get('open-contact');
  assert.equal(typeof handler, 'function', 'open-contact handler is registered');
  try { await handler(); } catch { /* rejecting an unsafe URL is acceptable; only opening it is not */ }
  return opened;
}

test('main.js no longer contains a personal e-mail or mailto link', () => {
  assert.doesNotMatch(mainSource, /mailto:/i);
  assert.doesNotMatch(mainSource, /@gmail\.com/i);
});

test('open-contact opens the GitHub bugs.url from package.json', async () => {
  const url = 'https://github.com/example/pyquest/issues';
  assert.deepEqual(await openContact({ name: 'pyquest', version: '1.0.0', bugs: { url } }), [url]);
});

test('open-contact does not open unsafe or missing bugs.url values', async () => {
  const unsafe = [
    {},
    { bugs: {} },
    { bugs: { url: '' } },
    { bugs: { url: 'mailto:someone@example.com' } },
    { bugs: { url: 'http://github.com/example/pyquest/issues' } },
    { bugs: { url: 'https://github.com.evil.example/x' } },
    { bugs: { url: 'https://evil.example/https://github.com/' } },
    { bugs: { url: 'javascript:alert(1)' } },
    { bugs: { url: 'file:///C:/Windows/System32/calc.exe' } },
  ];
  for (const extra of unsafe) {
    const opened = await openContact({ name: 'pyquest', version: '1.0.0', ...extra });
    assert.deepEqual(opened, [], `must not open for ${JSON.stringify(extra)}`);
  }
});
