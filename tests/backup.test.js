// Otomatik yerel yedek: gerçek dosyalarla, geçici klasörde.
const { test, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createBackups } = require('../backup');
const { parseBackup } = require('../practice');

let dir;
beforeEach(() => { dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pyquest yedek ş-')), 'backups'); });
afterEach(() => fs.rmSync(path.dirname(dir), { recursive: true, force: true }));

const flip = (text) => [...text].reverse().join('');
const store = (version = '1.0.0') => createBackups({ dir, version, encrypt: flip, decrypt: flip });
const progress = (xp, extra = {}) => Object.entries({ pyquest_done: '[1,2]', pyquest_xp: String(xp), ...extra });
const files = () => (fs.existsSync(dir) ? fs.readdirSync(dir).sort() : []);
const data = (file) => JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')).data;

test('a fresh install and a normal launch write no backup', () => {
  assert.equal(store().open([], null), null);
  assert.equal(store().open(progress(50), '1.0.0'), null);
  assert.deepEqual(files(), []);
});

test('a version change, also from a version without backups, saves the data first', () => {
  assert.equal(store('1.2.0').open(progress(50), null), null);
  assert.equal(store('1.3.0').open(progress(80), '1.2.0'), null);
  assert.deepEqual(files().map((file) => [file.slice(0, 6), file.slice(18), data(file).pyquest_xp]),
    [['000001', 'guncelleme.json', '50'], ['000002', 'guncelleme.json', '80']]);
});

test('closing saves only when something other than the study timer changed', () => {
  const first = store().save(progress(50), 'kapanis');
  assert.ok(first);
  assert.equal(store().save(progress(50, { pyquest_study_seconds_v1: '99' }).reverse(), 'kapanis'), null);
  assert.ok(store().save(progress(60), 'kapanis'));
  assert.deepEqual(files().map((file) => data(file).pyquest_xp), ['60'], 'one closing backup per day');
});

test('lost storage is restored from the newest valid backup; damaged files are skipped and kept', () => {
  store().save(progress(50), 'guncelleme');
  store().save(progress(60, { pyquest_lb_v1: '{"secret":"gizli"}' }), 'guncelleme');
  store().save(progress(70), 'guncelleme');
  const newest = path.join(dir, files()[2]);
  fs.writeFileSync(newest, fs.readFileSync(newest, 'utf8').replace('"70"', '"7000"')); // geçerli JSON, yanlış özet
  const { entries } = store().open([['pyquest_activity_start_v1', '2026-12-07']], null);
  assert.deepEqual(Object.fromEntries(entries), Object.fromEntries(progress(60, { pyquest_lb_v1: '{"secret":"gizli"}' })));
  fs.writeFileSync(path.join(dir, '000009-2026-12-07-kapanis.json'), '{"format":"pyq'); // yarım yazılmış
  store().save(progress(61), 'kapanis');
  assert.ok(fs.existsSync(newest) && fs.existsSync(path.join(dir, '000009-2026-12-07-kapanis.json')));
  assert.ok(files().some((file) => file.startsWith('000010-')));
});

test('repeated resets of the same data do not push out the useful backup', () => {
  store().save(progress(9000), 'yukleme');
  store().save(progress(3000), 'sifirlama');
  for (let i = 0; i < 5; i += 1) store().save([['pyquest_activity_start_v1', '2026-12-07']], 'sifirlama');
  assert.deepEqual(files().map((file) => data(file).pyquest_xp), ['9000', '3000', undefined]);
});

test('existing progress is never replaced by a backup, and unreadable backups are reported', () => {
  store().save(progress(500), 'kapanis');
  assert.equal(store().open(progress(10), null), null);
  files().forEach((file) => fs.writeFileSync(path.join(dir, file), 'bozuk'));
  assert.throws(() => store().open([], null), /okunamadı/);
});

test('old backups are removed, but the one with the most XP stays', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date(2026, 0, 1, 12) });
  store().save(progress(9000), 'sifirlama');
  for (let i = 0; i < 12; i += 1) {
    t.mock.timers.tick(24 * 3600 * 1000);
    store().save(progress(i), 'kapanis');
    store().save(progress(i + 0.5), 'kapanis');
    store().save(progress(i), 'sifirlama');
    store().save(progress(i), 'yukleme');
  }
  const count = (reason) => files().filter((file) => file.includes(reason)).length;
  assert.deepEqual([count('kapanis'), count('sifirlama'), count('yukleme')], [7, 4, 3]);
  assert.equal(data(files()[0]).pyquest_xp, '9000');
  // Saat geri alınsa da en son yazılan yedek en yenidir.
  t.mock.timers.setTime(new Date(2020, 0, 1).getTime());
  store().save(progress(777), 'kapanis');
  assert.equal(Object.fromEntries(store().open([], null).entries).pyquest_xp, '777');
});

test('the ranking secret is never stored as plain text and the file loads from the settings screen', () => {
  const file = store().save(progress(50, { pyquest_lb_v1: '{"secret":"gizli-anahtar"}' }), 'kapanis');
  const text = fs.readFileSync(file, 'utf8');
  assert.doesNotMatch(text, /gizli-anahtar|pyquest_lb_v1/);
  assert.deepEqual(Object.fromEntries(parseBackup(text)), Object.fromEntries(progress(50)));
  const other = createBackups({ dir, version: '1.0.0', encrypt: flip, decrypt: () => { throw new Error('başka hesap'); } });
  assert.deepEqual(Object.fromEntries(other.open([], null).entries), Object.fromEntries(progress(50)));
});

test('a failed write throws and leaves the earlier backups in place', (t) => {
  store().save(progress(50), 'guncelleme');
  const before = files();
  t.mock.method(fs, 'writeFileSync', () => { throw Object.assign(new Error('ENOSPC'), { code: 'ENOSPC' }); });
  assert.throws(() => store('2.0.0').open(progress(60), '1.0.0'), /ENOSPC/);
  t.mock.restoreAll();
  assert.deepEqual(files(), before);
  assert.throws(() => store().save([['baska_anahtar', 'x']], 'kapanis'), /Geçersiz/);
});
