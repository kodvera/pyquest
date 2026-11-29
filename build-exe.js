const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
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

// 1. Generate a crisp 64x64 gradient PyQuest icon (PNG + ICO)
function generateIcon() {
  const size = 64;
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) {
    const rowStart = y * (size * 4 + 1);
    raw[rowStart] = 0; // filter none
    for (let x = 0; x < size; x++) {
      const px = rowStart + 1 + x * 4;
      const dx = x - 31.5;
      const dy = y - 31.5;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist <= 30) {
        // Rounded badge gradient (#2CC7E8 -> #4D86F7)
        const t = (x + y) / (2 * size);
        let r = Math.round(44 * (1 - t) + 77 * t);
        let g = Math.round(199 * (1 - t) + 134 * t);
        let b = Math.round(232 * (1 - t) + 247 * t);
        // Inner white "P" / snake emblem
        const inBar = x >= 22 && x <= 28 && y >= 16 && y <= 48;
        const inTop = x >= 22 && x <= 40 && y >= 16 && y <= 22;
        const inMid = x >= 22 && x <= 40 && y >= 29 && y <= 35;
        const inRight = x >= 35 && x <= 42 && y >= 18 && y <= 33;
        if (inBar || inTop || inMid || inRight) {
          r = 255; g = 255; b = 255;
        }
        raw[px] = r;
        raw[px + 1] = g;
        raw[px + 2] = b;
        raw[px + 3] = 255;
      } else {
        raw[px] = 0; raw[px + 1] = 0; raw[px + 2] = 0; raw[px + 3] = 0;
      }
    }
  }

  function crc32(buf) {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
      c ^= buf[i];
      for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
    return (c ^ 0xffffffff) >>> 0;
  }

  function chunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const t = Buffer.from(type);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
    return Buffer.concat([len, t, data, crc]);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const idat = zlib.deflateSync(raw);
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ]);

  fs.writeFileSync(path.join(rootDir, 'icon.png'), png);

  // Wrap PNG inside a Windows .ico container
  const icoHeader = Buffer.alloc(6);
  icoHeader.writeUInt16LE(0, 0);
  icoHeader.writeUInt16LE(1, 2);
  icoHeader.writeUInt16LE(1, 4);
  const icoEntry = Buffer.alloc(16);
  icoEntry[0] = size;
  icoEntry[1] = size;
  icoEntry[4] = 1;
  icoEntry[6] = 32;
  icoEntry.writeUInt32LE(png.length, 8);
  icoEntry.writeUInt32LE(22, 12);
  fs.writeFileSync(path.join(rootDir, 'icon.ico'), Buffer.concat([icoHeader, icoEntry, png]));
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

console.log('1/4 İkon oluşturuluyor...');
generateIcon();

console.log('2/4 PyQuest-App klasörü hazırlanıyor...');
if (!fs.existsSync(path.join(electronDist, 'electron.exe'))) {
  // Electron 45+ npm install sırasında indirmez; ilk `npx electron` ya da `npx install-electron` indirir.
  throw new Error('electron.exe bulunamadı: ' + electronDist + '\nÖnce `npx install-electron` çalıştır.');
}

const appFiles = [
  'package.json',
  'main.js',
  'preload.js',
  'py-runner.js',
  'practice.js',
  'study.js',
  'index.html',
  'core.js',
  'styles.css',
  'icons.js',
  'sound.js',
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
  'app.js',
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

// Rename electron.exe -> PyQuest.exe
const oldExe = path.join(outDir, 'electron.exe');
const newExe = path.join(outDir, 'PyQuest.exe');
fs.renameSync(oldExe, newExe);

// Remove default_app.asar if present so resources/app runs directly
const defaultAsar = path.join(outDir, 'resources', 'default_app.asar');
if (fs.existsSync(defaultAsar)) fs.rmSync(defaultAsar);

console.log('3/4 Uygulama dosyaları paketleniyor...');
const appDest = path.join(outDir, 'resources', 'app');
fs.mkdirSync(appDest, { recursive: true });


for (const f of appFiles) {
  fs.copyFileSync(path.join(rootDir, f), path.join(appDest, f));
}

// Gömülü Python: çalıştırıcının ihtiyaç duyduğu paketler.
for (const name of ['pyodide', 'ws']) {
  const source = path.join(rootDir, 'node_modules', name);
  if (fs.existsSync(source)) copyDirSync(source, path.join(appDest, 'node_modules', name));
}

console.log('4/4 Masaüstü kısayolu oluşturuluyor...');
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
