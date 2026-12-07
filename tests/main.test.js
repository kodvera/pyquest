const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const handlers = new Map();
const electron = {
  app: { whenReady: () => ({ then: () => undefined }), on: () => undefined, quit: () => undefined, requestSingleInstanceLock: () => true },
  BrowserWindow: class BrowserWindow {},
  ipcMain: { on: () => undefined, handle: (name, handler) => handlers.set(name, handler) },
};
const mainSource = fs.readFileSync(path.join(__dirname, '..', 'main.js'), 'utf8');
vm.runInNewContext(mainSource, {
  require: (name) => name === 'electron' ? electron : require(name),
  __dirname: path.resolve(__dirname, '..'),
  process,
  Buffer,
  setTimeout,
  clearTimeout,
  console,
});

const python = (code, options, sender) => handlers.get('run-python')({ sender }, code, options);

test('reports the embedded interpreter', async () => {
  const status = await handlers.get('python-status')();
  assert.equal(status.available, true);
  assert.match(status.version, /^Python /);
});

test('Python runner returns Unicode output from long source', async () => {
  const result = await python(`#${'a'.repeat(40000)}\nprint("Çalıştı ş")\nprint("€" * 30000)`);
  assert.equal(result.ok, true, result.stderr);
  assert.equal(result.stdout, `Çalıştı ş\n${'€'.repeat(30000)}`);
});

test('Python errors point at the user file', async () => {
  const result = await python('x = 1\nprint(y)');
  assert.equal(result.ok, false);
  assert.match(result.stderr, /main\.py", line 2/);
  assert.match(result.stderr, /NameError/);
});

test('input() reads the given values in order and then reports EOF', async () => {
  const result = await python('a = input("a? ")\nb = input()\nprint(a + b)', { inputs: ['Şe', 'ker'] });
  assert.equal(result.stdout, 'a? Şe\nker\nŞeker', result.stderr);
  const empty = await python('input()');
  assert.match(empty.stderr, /EOFError/);
});

test('interactive runs ask the window for input', async () => {
  const requests = [];
  const sender = {
    send: (_channel, request) => {
      requests.push(request.stdout);
      handlers.get('run-input')(null, request.runId, 'Ada');
    },
  };
  const result = await python('ad = input("Adın: ")\nprint("Selam", ad)', { interactive: true, runId: 'r1' }, sender);
  assert.deepEqual(requests, ['Adın: ']);
  assert.equal(result.stdout, 'Adın: Ada\nSelam Ada', result.stderr);
});

test('infinite loops are stopped', async () => {
  const result = await python('while True:\n    pass');
  assert.equal(result.ok, false);
  assert.match(result.stderr, /Zaman aşımı/);
});

test('user code cannot reach the host environment', async () => {
  process.env.PYQUEST_TEST_SECRET = 'should-not-reach-python';
  const result = await python("import os\nprint(os.getenv('PYQUEST_TEST_SECRET', 'missing'))\nimport js\nprint(hasattr(js, 'process'))");
  delete process.env.PYQUEST_TEST_SECRET;
  assert.equal(result.stdout, 'missing\nFalse', result.stderr);
});

test('Python runner rejects oversized output and source', async () => {
  const output = await python('print("x" * 250001)');
  assert.equal(output.ok, false);
  assert.match(output.stderr, /Çıktı sınırı/);
  assert.ok(output.stdout.length <= 200000);
  const source = await python('x'.repeat(100001));
  assert.match(source.stderr, /100\.000 karakter sınırını/);
});

test('JavaScript runner executes code from stdin', async () => {
  const ok = await handlers.get('run-javascript')(null, 'console.log("Çalıştı");');
  assert.equal(ok.ok, true, ok.stderr);
  assert.equal(ok.stdout, 'Çalıştı');
  const broken = await handlers.get('run-javascript')(null, 'nope(');
  assert.equal(broken.ok, false);
});

test('unittest.main finds tests written in the user code', async () => {
  const code = 'import unittest\nclass T(unittest.TestCase):\n    def test_a(self):\n        self.assertEqual(1, 1)\nr = unittest.main(argv=["x"], exit=False).result\nprint(r.testsRun)';
  const result = await python(code);
  assert.equal(result.stdout, '1', result.stderr);
});
