// Uygulamayı geçici bir profille açar; kullanıcının gerçek %APPDATA%\PyQuest verisine asla dokunmaz.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { _electron: electron } = require('@playwright/test');

const repo = path.join(__dirname, '..');
const newProfile = () => fs.mkdtempSync(path.join(os.tmpdir(), 'pyquest-e2e-'));
const same = (a, b) => fs.realpathSync.native(a).toLowerCase() === fs.realpathSync.native(b).toLowerCase();

async function launch(profile) {
  const env = { ...process.env };
  delete env.ELECTRON_RUN_AS_NODE;
  const app = await electron.launch({ args: ['.', `--user-data-dir=${profile}`, '--disable-gpu'], cwd: repo, env });
  // Profil izolasyonu tutmadıysa hiçbir şeye tıklamadan dur.
  const userData = await app.evaluate(({ app: electronApp }) => electronApp.getPath('userData'));
  if (!same(userData, profile)) {
    await app.close();
    throw new Error(`userData geçici profil değil: ${userData}`);
  }
  try {
    const page = await app.firstWindow();
    // app.js başlangıcının sonunda kurulur: arayüz hazır.
    await page.waitForFunction(() => document.readyState === 'complete' && window.PyQuestApp);
    return { app, page };
  } catch (error) {
    await app.close();
    throw error;
  }
}

const removeProfile = (profile) => fs.rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });

module.exports = { launch, newProfile, removeProfile };
