// Otomatik yerel yedek: gerçek dosyalarla, geçici klasörde.
const { test, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { createBackups } = require('../backup');
const { parseBackup } = require('../practice');

let dir;
beforeEach(() => { dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pyquest yedek ş-')), 'backups'); });
afterEach(() => fs.rmSync(path.dirname(dir), { recursive: true, force: true }));

// safeStorage benzeri: base64 çıktı, base64 olmayan girdide hata.
const flip = (text) => [...text].reverse().join('');
const encrypt = (text) => Buffer.from(flip(text)).toString('base64');
const decrypt = (text) => {
  if (typeof text !== 'string' || !/^[A-Za-z0-9+/]+=*$/.test(text)) throw new Error('base64 değil');
  return flip(Buffer.from(text, 'base64').toString());
};
const sha256 = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const store = (version = '1.0.0') => createBackups({ dir, version, encrypt, decrypt });
const progress = (xp, extra = {}) => Object.entries({ pyquest_done: '[1,2]', pyquest_xp: String(xp), ...extra });
const files = () => (fs.existsSync(dir) ? fs.readdirSync(dir).sort() : []);
const raw = (file) => JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
const data = (file) => JSON.parse(decrypt(raw(file).enc.data));
const rewrite = (file, change) => { const backup = raw(file); change(backup); fs.writeFileSync(path.join(dir, file), JSON.stringify(backup)); };
const quiet = (t) => t.mock.method(console, 'warn', () => {});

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
  rewrite(files()[2], (backup) => { backup.enc.data = encrypt(JSON.stringify(Object.fromEntries(progress(7000)))); }); // çözülür, özet tutmaz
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

test('the ranking secret is never stored as plain text and the file loads from the settings screen', (t) => {
  const file = store().save(progress(50, { pyquest_lb_v1: '{"secret":"gizli-anahtar"}' }), 'kapanis');
  const text = fs.readFileSync(file, 'utf8');
  assert.doesNotMatch(text, /gizli-anahtar|pyquest_lb_v1/);
  assert.deepEqual(Object.fromEntries(parseBackup(store().importText(text).text)), Object.fromEntries(progress(50)));
  // Başka Windows hesabı: şifreli ilerleme çözülemez, yedek atlanır, sessizce boş ilerleme yüklenmez.
  const warn = quiet(t);
  const other = createBackups({ dir, version: '1.0.0', encrypt, decrypt: () => { throw new Error('başka hesap'); } });
  assert.throws(() => other.open([], null), /okunamadı/);
  assert.ok(warn.mock.callCount() > 0);
});

test('privacy: a new backup file has no progress, nickname or settings in plain text', () => {
  const file = store().save(progress(4321, { pyquest_profile_name_v1: 'GizliTakmaAd', pyquest_streak: '17', pyquest_lang_v1: 'tr' }), 'kapanis');
  const text = JSON.stringify(JSON.parse(fs.readFileSync(file, 'utf8')));
  for (const word of ['pyquest_done', 'pyquest_xp', 'pyquest_profile_name_v1', 'GizliTakmaAd', '4321', 'pyquest_streak']) {
    assert.ok(!text.includes(word), `${word} düz metin olarak yedekte`);
  }
  const backup = JSON.parse(text);
  assert.equal(backup.format, 'pyquest-backup-v2');
  assert.equal(backup.encrypted, true);
  assert.equal(backup.sha256, sha256([backup.enc.data, backup.enc.device]));
  assert.equal(backup.data, undefined);
});

test('v2 round trip: the restored records equal the saved ones, identity included', () => {
  const saved = progress(50, { pyquest_lb_v1: '{"secret":"s"}', pyquest_profile_name_v1: 'Ada' });
  store().save(saved, 'kapanis');
  assert.equal(raw(files()[0]).enc.device.length > 0, true);
  assert.deepEqual(Object.fromEntries(store().open([], null).entries), Object.fromEntries(saved));
});

test('an old v1 backup still restores, with its encrypted identity', () => {
  const v1 = { pyquest_done: '[1,2,3]', pyquest_xp: '120' };
  const device = encrypt(JSON.stringify([['pyquest_lb_v1', '{"secret":"eski"}']]));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, '000001-2026-11-30-kapanis.json'), JSON.stringify({
    format: 'pyquest-backup-v1', createdAt: '2026-11-30T10:00:00.000Z', appVersion: '2.0.0', reason: 'kapanis',
    fingerprint: 'x', sha256: sha256([v1, device]), device, data: v1,
  }));
  const { entries, createdAt } = store().open([], null);
  assert.equal(createdAt, '2026-11-30T10:00:00.000Z');
  assert.deepEqual(Object.fromEntries(entries), { ...v1, pyquest_lb_v1: '{"secret":"eski"}' });
  // Yeni yedek v2 yazılır, eski v1 dosyası yerinde kalır.
  store().save(progress(130), 'kapanis');
  assert.deepEqual(files().map((file) => raw(file).format), ['pyquest-backup-v1', 'pyquest-backup-v2']);
});

test('v2 with undecryptable enc.data is skipped with a warning and an older backup is used', (t) => {
  store().save(progress(40), 'guncelleme');
  store().save(progress(50), 'guncelleme');
  store().save(progress(60), 'guncelleme');
  // Özet doğru, içerik çözülemez: base64 değil / çözülen metin JSON değil.
  rewrite(files()[2], (backup) => { backup.enc.data = '%%% base64 değil %%%'; backup.sha256 = sha256([backup.enc.data, backup.enc.device]); });
  rewrite(files()[1], (backup) => { backup.enc.data = encrypt('{yarım'); backup.sha256 = sha256([backup.enc.data, backup.enc.device]); });
  const warn = quiet(t);
  assert.equal(Object.fromEntries(store().open([], null).entries).pyquest_xp, '40');
  assert.ok(warn.mock.calls.some((call) => /çözülemedi/.test(call.arguments[0])));
  assert.equal(files().length, 3, 'unreadable backups are kept');
});

test('a v2 file whose checksum does not match is skipped', () => {
  store().save(progress(50), 'guncelleme');
  store().save(progress(60), 'guncelleme');
  rewrite(files()[1], (backup) => { backup.sha256 = '0'.repeat(64); });
  assert.equal(Object.fromEntries(store().open([], null).entries).pyquest_xp, '50');
});

test('without encryption the backup is written unencrypted with encrypted:false and no identity, and still restores', (t) => {
  const warn = quiet(t);
  const plain = createBackups({ dir, version: '1.0.0', encrypt: () => null, decrypt: () => { throw new Error('yok'); } });
  plain.save(progress(50, { pyquest_lb_v1: '{"secret":"gizli-anahtar"}' }), 'kapanis');
  const backup = raw(files()[0]);
  assert.equal(backup.format, 'pyquest-backup-v2');
  assert.equal(backup.encrypted, false);
  assert.equal(backup.enc, undefined);
  assert.doesNotMatch(JSON.stringify(backup), /gizli-anahtar|pyquest_lb_v1/);
  assert.ok(warn.mock.calls.some((call) => /Şifreleme kullanılamıyor/.test(call.arguments[0])));
  assert.deepEqual(Object.fromEntries(plain.open([], null).entries), Object.fromEntries(progress(50)));
});

test('a backup whose encrypted content does not read back is not kept and older backups stay', () => {
  store().save(progress(50), 'guncelleme');
  const before = files();
  const lying = createBackups({ dir, version: '2.0.0', encrypt, decrypt: (text) => decrypt(text).replace('60', '61') });
  assert.throws(() => lying.save(progress(60), 'guncelleme'), /doğrulanamadı/);
  assert.deepEqual(files(), before);
  assert.equal(fs.existsSync(path.join(dir, 'yazilan.tmp')), false);
  // Kimlik geri çözülürken hata: yine doğrulama hatası, geçici dosya kalmaz.
  let calls = 0;
  const throwing = createBackups({ dir, version: '2.0.0', encrypt, decrypt: (text) => { calls += 1; if (calls > 1) throw new Error('boom'); return decrypt(text); } });
  assert.throws(() => throwing.save(progress(70, { pyquest_lb_v1: '{"secret":"s"}' }), 'guncelleme'), /doğrulanamadı/);
  assert.deepEqual(files(), before);
});

test('an unencrypted backup with the same data is replaced by an encrypted one once encryption works', (t) => {
  quiet(t);
  createBackups({ dir, version: '1.0.0', encrypt: () => null, decrypt }).save(progress(50), 'kapanis');
  assert.ok(store().save(progress(50), 'kapanis'), 'same data, but now encrypted');
  assert.equal(raw(files().at(-1)).encrypted, true);
  assert.equal(store().save(progress(50), 'kapanis'), null, 'no duplicate once encrypted');
});

test('manual export is encrypted, has no identity and imports only where it can be decrypted', () => {
  const { buildBackup } = require('../practice');
  const entries = progress(50, { pyquest_profile_name_v1: 'Ada', pyquest_lb_v1: '{"secret":"s"}' });
  const text = store().exportText(buildBackup(entries));
  assert.doesNotMatch(text, /pyquest_|Ada|"secret"/);
  assert.equal(JSON.parse(text).format, 'pyquest-backup-v2');
  const expected = Object.fromEntries(entries.filter(([key]) => key !== 'pyquest_lb_v1'));
  assert.deepEqual(Object.fromEntries(parseBackup(store().importText(text).text)), expected);
  const other = createBackups({ dir, version: '1.0.0', encrypt, decrypt: () => { throw new Error('başka hesap'); } });
  assert.deepEqual(other.importText(text), { locked: true });
  // Eski v1 dışa aktarımı ve şifresiz v2 olduğu gibi okunur.
  const v1 = buildBackup(entries);
  assert.deepEqual(Object.fromEntries(parseBackup(other.importText(v1).text)), expected);
  const plain = createBackups({ dir, version: '1.0.0', encrypt: () => null, decrypt });
  assert.deepEqual(Object.fromEntries(parseBackup(other.importText(plain.exportText(v1)).text)), expected);
  assert.throws(() => parseBackup(store().importText('bozuk').text));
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

test('portable export opens on another computer with the password, and only with it', () => {
  const { buildBackup } = require('../practice');
  const entries = progress(50, { pyquest_profile_name_v1: 'Ada', pyquest_lb_v1: '{"secret":"s"}' });
  const text = store().exportPortable(buildBackup(entries), 'gizli-parola-1');
  assert.doesNotMatch(text, /pyquest_|Ada|"secret"|gizli-parola/);
  assert.equal(JSON.parse(text).format, 'pyquest-backup-portable-v1');
  // Başka bilgisayar: bu hesabın anahtarı (DPAPI) hiç çalışmıyor.
  const other = createBackups({ dir, version: '1.0.0', encrypt: () => null, decrypt: () => { throw new Error('başka hesap'); } });
  assert.deepEqual(other.importText(text), { needsPassword: true });
  assert.deepEqual(other.importText(text, 'yanlis-parola'), { wrongPassword: true });
  const expected = Object.fromEntries(entries.filter(([key]) => key !== 'pyquest_lb_v1'));
  assert.deepEqual(Object.fromEntries(parseBackup(other.importText(text, 'gizli-parola-1').text)), expected);
});

test('a changed portable file is rejected and short passwords are refused', () => {
  const { buildBackup } = require('../practice');
  const v1 = buildBackup(progress(50));
  assert.throws(() => store().exportPortable(v1, 'kisa'), /8 karakter/);
  assert.throws(() => store().exportPortable(v1, undefined), /8 karakter/);
  const file = JSON.parse(store().exportPortable(v1, 'gizli-parola-1'));
  const tampered = { ...file, createdAt: '2020-01-01T00:00:00.000Z' };
  assert.deepEqual(store().importText(JSON.stringify(tampered), 'gizli-parola-1'), { wrongPassword: true });
  const flipped = { ...file, data: Buffer.from(Buffer.from(file.data, 'base64').map((byte, i) => (i === 0 ? byte ^ 1 : byte))).toString('base64') };
  assert.deepEqual(store().importText(JSON.stringify(flipped), 'gizli-parola-1'), { wrongPassword: true });
  // Tanınmayan şifreleme ayarı: dosya geçersiz sayılır.
  assert.throws(() => parseBackup(store().importText(JSON.stringify({ ...file, kdf: { ...file.kdf, N: 2 } }), 'gizli-parola-1').text));
});
