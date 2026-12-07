const { test } = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createUpdater, assertValid, reasonOf } = require('../updater.js');
const { shouldAutoCheck, isSnoozed } = require('../update.js');

const root = path.join(__dirname, '..');
const sha512 = `${'A'.repeat(86)}==`;
const info = (version = '1.2.0', file = {}) => ({ version, files: [{ url: `PyQuest-Setup-${version}.exe`, sha512, ...file }], releaseNotes: '<p>Not</p>' });

function setup({ result = { isUpdateAvailable: true, updateInfo: info() }, download = async () => {}, ...options } = {}) {
  const fake = Object.assign(new EventEmitter(), { checks: 0, downloads: 0, installs: [] });
  fake.checkForUpdates = async () => {
    fake.checks += 1;
    const value = typeof result === 'function' ? await result() : result;
    let cancel;
    const cancelled = new Promise((_resolve, reject) => { cancel = () => reject(new Error('cancelled')); });
    cancelled.catch(() => {});
    return { ...value, cancellationToken: { cancel, cancelled } };
  };
  fake.downloadUpdate = (token) => { fake.downloads += 1; return download(fake, token); };
  fake.quitAndInstall = (...args) => fake.installs.push(args);
  const states = [];
  const updates = createUpdater({ version: '1.1.0', supported: true, load: () => fake, onChange: (state) => states.push(state), ...options });
  return { fake, states, updates };
}

test('nothing downloads or installs without the user, and downgrades stay off', async () => {
  const { fake, updates } = setup();
  assert.equal((await updates.check()).status, 'available');
  assert.deepEqual([fake.autoDownload, fake.autoInstallOnAppQuit, fake.allowDowngrade, fake.allowPrerelease, fake.disableWebInstaller, fake.disableDifferentialDownload],
    [false, false, false, false, true, true]);
  updates.installOnQuit();
  assert.equal(updates.prepareInstall(), false);
  assert.deepEqual([fake.downloads, fake.installs.length], [0, 0]);
});

test('download reports progress once at a time, then installs only after consent', async () => {
  let finish;
  const { fake, states, updates } = setup({
    download: (f) => new Promise((resolve) => {
      f.emit('download-progress', { percent: 41.9, transferred: 42, total: 100 });
      finish = resolve;
    }),
  });
  await updates.check();
  const first = updates.download();
  assert.equal((await updates.download()).status, 'downloading');
  assert.equal((await updates.check()).status, 'downloading');
  while (!finish) await new Promise(setImmediate);
  assert.deepEqual(states.at(-1), { current: '1.1.0', status: 'downloading', version: '1.2.0', notes: '<p>Not</p>', percent: 41, transferred: 42, total: 100 });
  finish();
  assert.equal((await first).status, 'ready');
  assert.equal(fake.downloads, 1);
  assert.equal(fake.listenerCount('download-progress'), 0);
  updates.installOnQuit(); // "Daha sonra" deyip kapatan kullanıcıda kurulum başlamaz
  assert.equal(fake.installs.length, 0);
  assert.equal(updates.prepareInstall(), true);
  updates.installOnQuit();
  assert.deepEqual(fake.installs, [[true, true]]);
});

test('no update, offline, failed and stalled downloads are reported and can be retried', async () => {
  assert.equal((await setup({ result: { isUpdateAvailable: false, updateInfo: info('1.1.0') } }).updates.check()).status, 'none');

  const offline = setup({ result: () => { throw new Error('net::ERR_INTERNET_DISCONNECTED'); } });
  assert.deepEqual(await offline.updates.check(), { current: '1.1.0', status: 'error', step: 'check', reason: 'offline' });

  let attempt = 0;
  const { updates } = setup({
    stallMs: 20,
    download: async (_fake, token) => {
      attempt += 1;
      if (attempt === 1) throw Object.assign(new Error('sha512 checksum mismatch'), { code: 'ERR_CHECKSUM_MISMATCH' });
      if (attempt === 2) await token.cancelled;
    },
  });
  await updates.check();
  assert.equal((await updates.download()).reason, 'invalid');
  assert.equal((await updates.download()).reason, 'offline');
  assert.equal((await updates.download()).status, 'ready');

  let calls = 0;
  const hung = setup({ checkMs: 20, result: () => (++calls === 1 ? new Promise(() => {}) : { isUpdateAvailable: false }) });
  const request = hung.fake.checkForUpdates;
  hung.fake.checkForUpdates = () => (hung.fake.checkForUpdatesPromise ||= request()); // kütüphane gibi: süren isteği paylaşır
  assert.equal((await hung.updates.check()).reason, 'offline');
  assert.equal((await hung.updates.check()).status, 'none');
});

test('untrusted or malformed metadata is rejected before anything downloads', async () => {
  const bad = [
    info('1.2'), info('v1.2.0'), info('1.2.0-beta.1'), info('../../x'), { version: '1.2.0' }, { version: '1.2.0', files: [] },
    info('1.2.0', { url: 'http://example.com/PyQuest-Setup-1.2.0.exe' }), info('1.2.0', { url: 'https://example.com/PyQuest-Setup-1.2.0.exe' }),
    info('1.2.0', { url: 'PyQuest-Setup-9.9.9.exe' }), info('1.2.0', { sha512: undefined }), info('1.2.0', { sha512: 'AAAA' }),
    { ...info(), files: [...info().files, { url: 'other.exe', sha512 }] },
  ];
  for (const updateInfo of bad) {
    const { fake, updates } = setup({ result: { isUpdateAvailable: true, updateInfo } });
    assert.equal((await updates.check()).reason, 'invalid', JSON.stringify(updateInfo));
    await updates.download();
    assert.equal(fake.downloads, 0);
  }
  assertValid(info());
  assertValid(info('1.2.0-beta.1'), 'beta');
});

test('error reasons', () => {
  const reason = (message, code) => reasonOf(Object.assign(new Error(message), { code }));
  assert.equal(reason('write', 'ENOSPC'), 'disk');
  assert.equal(reason('Cannot parse releases feed: HttpError: 429\nXML:\nERR_CONNECTION', 'ERR_UPDATER_INVALID_RELEASE_FEED'), 'server');
  assert.equal(reason('Cannot find latest.yml: HttpError: 404', 'ERR_UPDATER_CHANNEL_FILE_NOT_FOUND'), 'server');
  assert.equal(reason('x', 'ERR_UPDATER_INVALID_UPDATE_INFO'), 'invalid');
  assert.equal(reason('net::ERR_CONNECTION_RESET'), 'offline');
  assert.equal(reason('net::ERR_CONTENT_LENGTH_MISMATCH'), 'offline');
});

test('source and zip copies never load electron-updater', async () => {
  const updates = createUpdater({ version: '1.1.0', supported: false, load: () => assert.fail('loaded') });
  assert.equal((await updates.check()).status, 'unsupported');
  assert.equal((await updates.download()).status, 'unsupported');
});

test('automatic checks are limited and "remind me later" lasts a day for that version only', () => {
  const hour = 3_600_000;
  const now = 1_000 * hour;
  assert.equal(shouldAutoCheck({}, now), true);
  assert.equal(shouldAutoCheck({ upToDateAt: now - 3 * hour }, now), false);
  assert.equal(shouldAutoCheck({ upToDateAt: now - 5 * hour }, now), true);
  assert.equal(shouldAutoCheck({ upToDateAt: now + hour }, now), true);
  const saved = { laterVersion: '1.2.0', laterAt: now - 23 * hour };
  assert.equal(isSnoozed(saved, '1.2.0', now), true);
  assert.equal(isSnoozed(saved, '1.3.0', now), false);
  assert.equal(isSnoozed(saved, '1.2.0', now + 2 * hour), false);
});

test('installed builds update only from this GitHub repository over HTTPS', () => {
  const { build, dependencies, repository } = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const { provider, owner, repo, protocol, host, token } = build.publish;
  assert.equal(`https://${provider}.com/${owner}/${repo}.git`, repository.url);
  assert.deepEqual([protocol, host, token], [undefined, undefined, undefined]);
  assert.ok(dependencies['electron-updater'], 'must be a production dependency, or the installer leaves it out');
});

test('main.js does not restart for an update while user code is running', async () => {
  const handlers = new Map();
  const listeners = {};
  let closed = 0;
  let finish;
  const electron = {
    app: { whenReady: () => ({ then: () => {} }), on: (name, fn) => { listeners[name] = fn; }, quit() {}, requestSingleInstanceLock: () => true },
    BrowserWindow: class {}, ipcMain: { on() {}, handle: (name, fn) => handlers.set(name, fn) }, shell: {},
  };
  const calls = [];
  const context = vm.createContext({
    require: (name) => {
      if (name === 'electron') return electron;
      if (path.basename(name) === 'updater.js') return { createUpdater: () => ({ prepareInstall: () => calls.push('prepare') > 0, installOnQuit: () => calls.push('install') }) };
      return require(name === './package.json' ? '../package.json' : name);
    },
    __dirname: root, process, Buffer, setTimeout, clearTimeout, console, URL,
  });
  vm.runInContext(fs.readFileSync(path.join(root, 'main.js'), 'utf8'), context);
  context.close = () => { closed += 1; };
  context.pending = new Promise((resolve) => { finish = resolve; });
  vm.runInContext('mainWindow = { close, isDestroyed: () => false }; runJavaScript = () => pending;', context);
  const run = handlers.get('run-javascript')(null, '1');
  assert.equal(handlers.get('update-busy')(null), true);
  assert.equal(handlers.get('update-install')(null), 'busy');
  finish();
  await run;
  assert.equal(handlers.get('update-install')(null), 'ok');
  assert.equal(closed, 1);
  assert.deepEqual(calls, ['prepare']); // kurulum programı pencere kapanmadan başlamaz
  listeners['will-quit']();
  assert.deepEqual(calls, ['prepare', 'install']);
});
