const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const rootDir = __dirname;
const electronDist = path.join(rootDir, 'node_modules', 'electron', 'dist');
const outDir = path.join(rootDir, 'PyQuest-App');
const replaceExisting = process.argv.includes('--replace-existing');

if (fs.existsSync(outDir) && !replaceExisting) {
  throw new Error(
    'Mevcut PyQuest-App klasörü korunuyor. Önce yedek al; sonra `npm run pack -- --replace-existing` ile bilinçli olarak değiştir.',
  );
}

function copyDirSync(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDirSync(s, d);
    else fs.copyFileSync(s, d);
  }
}

// icon.png ve icon.ico depodaki logo dosyalarıdır; derleme onları olduğu gibi kopyalar.

console.log('1/3 PyQuest-App klasörü hazırlanıyor...');
if (!fs.existsSync(path.join(electronDist, 'electron.exe'))) {
  // Electron 45+ npm install sırasında indirmez; ilk `npx electron` ya da `npx install-electron` indirir.
  throw new Error('electron.exe bulunamadı: ' + electronDist + '\nÖnce `npx install-electron` çalıştır.');
}

const appFiles = [
  'package.json',
  'main.js',
  'preload.js',
  'backup.js',
  'updater.js',
  'update.js',
  'py-runner.js',
  'js-runner.js',
  'practice.js',
  'study.js',
  'index.html',
  'core.js',
  'styles.css',
  'icons.js',
  'sound.js',
  'i18n/tr.js',
  'i18n/en.js',
  'i18n.js',
  'themes.js',
  'lessons.js',
  'lessons-python.js',
  'lessons-pro.js',
  'lessons-pro-2.js',
  'lessons-pro-3.js',
  'lessons-pro-4.js',
  'lessons-pro-5.js',
  'lessons-pro-6.js',
  'guides.js',
  'guides-2.js',
  'lessons-en.js',
  'lessons-js.js',
  'animations.js',
  'ui.js',
  'ui.css',
  'levelup.js',
  'levelup.css',
  'achievements.js',
  'achievements.css',
  'learnstats.js',
  'learnstats.css',
  'games.js',
  'games.css',
  'bosses.js',
  'bosses.css',
  'economy.js',
  'frame-catalog.js',
  'frame-engine.js',
  'frame-art-a.js',
  'frame-art-b.js',
  'frame-art-c.js',
  'title-icons.js',
  'league-emblem.js',
  'titles.js',
  'catalog.js',
  'leaderboard-config.js',
  'leaderboard.js',
  'hub-league.js',
  'hub-league.css',
  'quests.js',
  'shop.js',
  'profile.js',
  'cosmetics.css',
  'frames.css',
  'shop.css',
  'quests.css',
  'profile.css',
  'leaderboard.css',
  'path.css',
  'lesson.css',
  'settings.css',
  'dashboard.css',
  'titles.css',
  'update.css',
  'app.js',
  'js/app-core.js',
  'js/app-lesson.js',
  'js/app-sandbox.js',
  'js/app-nav.js',
  'js/app-dashboard.js',
  'js/hold-confirm.js',
  'icon.png',
  'icon.ico',
  'LICENSE',
];

// Eski paketi silmeden önce her kaynak dosyanın var olduğunu denetle; eksik varsa hiçbir şey silinmez.
const missing = appFiles.filter((f) => !fs.existsSync(path.join(rootDir, f)));
if (missing.length) throw new Error(`Eksik kaynak dosyalar, paket oluşturulmadı: ${missing.join(', ')}`);

if (fs.existsSync(outDir)) {
  if (!process.argv.includes('--replace-existing')) {
    throw new Error(
      `Mevcut PyQuest-App klasörü korunuyor. Yedek aldıktan sonra bilinçli olarak değiştirmek için: node build-exe.js --replace-existing`,
    );
  }
  fs.rmSync(outDir, { recursive: true, force: true });
}
copyDirSync(electronDist, outDir);
// Electron'un 55 dil dosyasından yalnız uygulamanın dilleri kalır (~48 MB küçülür); eksik dilde en-US kullanılır.
const localesDir = path.join(outDir, 'locales');
if (fs.existsSync(localesDir)) {
  fs.readdirSync(localesDir).filter((f) => !['tr.pak', 'en-US.pak'].includes(f)).forEach((f) => fs.rmSync(path.join(localesDir, f)));
}

// Rename electron.exe -> PyQuest.exe
const oldExe = path.join(outDir, 'electron.exe');
const newExe = path.join(outDir, 'PyQuest.exe');
fs.renameSync(oldExe, newExe);

// Remove default_app.asar if present so resources/app runs directly
const defaultAsar = path.join(outDir, 'resources', 'default_app.asar');
if (fs.existsSync(defaultAsar)) fs.rmSync(defaultAsar);

console.log('2/3 Uygulama dosyaları paketleniyor...');
const appDest = path.join(outDir, 'resources', 'app');
fs.mkdirSync(appDest, { recursive: true });


for (const f of appFiles) {
  fs.mkdirSync(path.dirname(path.join(appDest, f)), { recursive: true });
  fs.copyFileSync(path.join(rootDir, f), path.join(appDest, f));
}
copyDirSync(path.join(rootDir, 'assets', 'leagues'), path.join(appDest, 'assets', 'leagues'));

// Gömülü Python: çalıştırıcının ihtiyaç duyduğu paketler.
for (const name of ['pyodide', 'ws']) {
  const source = path.join(rootDir, 'node_modules', name);
  if (fs.existsSync(source)) copyDirSync(source, path.join(appDest, 'node_modules', name));
}

console.log('3/3 Masaüstü kısayolu oluşturuluyor...');
const desktopDir = path.join(process.env.USERPROFILE, 'Desktop');
const lnkPath = path.join(desktopDir, 'PyQuest.lnk');
const icoPath = path.join(appDest, 'icon.ico');

const psScript = `
$ws = New-Object -ComObject WScript.Shell
$s = $ws.CreateShortcut('${lnkPath.replace(/'/g, "''")}')
$s.TargetPath = '${newExe.replace(/'/g, "''")}'
$s.WorkingDirectory = '${outDir.replace(/'/g, "''")}'
$s.IconLocation = '${icoPath.replace(/'/g, "''")}'
$s.Description = 'PyQuest - İnteraktif Python Akademisi'
$s.Save()
`;

execSync(`powershell -NoProfile -Command "${psScript.replace(/\r?\n/g, '; ')}"`, { stdio: 'inherit' });
console.log('✅ Tamamlandı! PyQuest.exe hazır:', newExe);
