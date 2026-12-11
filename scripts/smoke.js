// Paketlenmiş uygulamayı gerçekten açıp dener: node scripts/smoke.js <PyQuest.exe yolu>
// Geçici bir profil kullanır; kullanıcının %APPDATA%\pyquest verisine dokunmaz.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { setTimeout: sleep } = require('node:timers/promises');
const { createDriver } = require('./driver.js');

const exe = path.resolve(process.argv[2] || 'dist/win-unpacked/PyQuest.exe');
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'pyquest-smoke-'));
const { open, running, waitFor } = createDriver(exe, profile);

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
    document.getElementById('code-editor').value = LESSONS[0].solution;
    const run = document.getElementById('run-code');
    run.click();
    while (run.disabled) await new Promise((resolve) => setTimeout(resolve, 100));
    return { done: localStorage.getItem('pyquest_done'), xp: Number(localStorage.getItem('pyquest_xp')), status: document.getElementById('term-status').textContent };
  })()`);
  assert.equal(lesson.done, '[1]', JSON.stringify(lesson));
  assert.ok(lesson.xp > 0);
  step(`ders 1 tamamlandı, ${lesson.xp} XP`);
  await app.evaluate("pyquestAPI.runPython('while True: pass'); 0", false);
  await sleep(500);
  await app.close();
  step('kod çalışırken kapanış, geride süreç kalmadı');

  app = await open();
  const progress = () => app.evaluate("({ done: [...completedIds], xp: PyQuestApp.xp() })");
  const expected = { done: [1], xp: lesson.xp };
  assert.deepEqual(await progress(), expected);
  await app.close();
  step('ilerleme yeniden açılışta duruyor');

  const backups = fs.readdirSync(path.join(profile, 'backups'));
  assert.equal(backups.length, 1, `Gereksiz yedek: ${backups}`);
  // Dosya şifreli (v2): içerik aşağıda, veritabanı bozulunca uygulamanın yedekten geri yüklemesiyle doğrulanır.
  const backupText = fs.readFileSync(path.join(profile, 'backups', backups[0]), 'utf8');
  const backupFile = JSON.parse(backupText);
  assert.equal(backupFile.format, 'pyquest-backup-v2');
  assert.equal(typeof backupFile.enc?.data, 'string');
  assert.doesNotMatch(backupText, /pyquest_done|pyquest_xp/);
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
