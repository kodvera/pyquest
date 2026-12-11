// build-exe.js sahte dosya sistemiyle çalıştırılır: hiçbir şey paketlenmez, kopyalananlar kaydedilir.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

function packagedFiles() {
  const copied = new Set();
  const fakeFs = {
    existsSync: () => true, mkdirSync() {}, writeFileSync() {}, rmSync() {}, renameSync() {},
    readdirSync: (dir, options) => (dir.startsWith(path.join(root, 'assets')) ? fs.readdirSync(dir, options) : []),
    readFileSync: fs.readFileSync, statSync: fs.statSync,
    copyFileSync: (from) => copied.add(path.relative(root, from).replaceAll('\\', '/')),
    cpSync: (from) => copied.add(path.relative(root, from).replaceAll('\\', '/')),
  };
  const modules = { fs: fakeFs, path, zlib: require('node:zlib'), child_process: { execSync() {}, execFileSync() {}, spawnSync: () => ({ status: 0 }) } };
  vm.runInNewContext(read('build-exe.js'), {
    require: (name) => {
      const found = modules[name.replace(/^node:/, '')];
      if (!found) throw new Error(`build-exe.js requires ${name}; add a safe fake to this test`);
      return found;
    },
    __dirname: root, Buffer, console: { log() {}, warn() {}, error() {} },
    process: { argv: ['node', 'build-exe.js', '--replace-existing'], env: { USERPROFILE: 'C:/fake' }, exit() {} },
  });
  return copied;
}

const local = (text) => [...text.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^":]+)"/g)].map((match) => match[1]);

test('everything index.html loads exists and is packaged', () => {
  const copied = packagedFiles();
  const used = local(read('index.html'));
  assert.ok(used.includes('app.js') && used.includes('styles.css'));
  assert.deepEqual(used.filter((file) => !fs.existsSync(path.join(root, file))), [], 'missing on disk');
  assert.deepEqual(used.filter((file) => !copied.has(file)), [], 'missing from the package');
  const { RANKS, srcOf } = require('../league-emblem');
  assert.deepEqual(RANKS.map(srcOf).filter((file) => !copied.has(file)), [], 'league emblem missing from the package');
});

test('every packaged file exists, including local modules the app requires', () => {
  const copied = packagedFiles();
  assert.deepEqual([...copied].filter((file) => !fs.existsSync(path.join(root, file))), []);
  const needed = ['package.json', 'index.html', 'main.js', 'preload.js', 'py-runner.js'];
  for (const file of copied) {
    if (!file.endsWith('.js')) continue;
    for (const match of read(file).matchAll(/(?:require\(|path\.join\(__dirname, )'(?:\.\/)?([\w./-]+?\.(?:js|json|html|png|ico))'/g)) needed.push(match[1]);
    // ES modules (app.js -> js/app-*.js) give import paths relative to their own folder.
    for (const match of read(file).matchAll(/^(?:import|export)\b[^;]*?\bfrom '(\.{1,2}\/[\w./-]+\.js)'|^import '(\.{1,2}\/[\w./-]+\.js)'/gm)) {
      needed.push(path.posix.join(path.posix.dirname(file), match[1] || match[2]));
    }
  }
  assert.deepEqual([...new Set(needed)].filter((file) => !copied.has(file)), []);
});

test('the user data folder stays %APPDATA%/pyquest', () => {
  // Electron klasör adını üst düzey productName'den, yoksa name'den alır; değişirse ilerleme kaybolmuş görünür.
  const { name, productName } = JSON.parse(read('package.json'));
  assert.deepEqual([name, productName], ['pyquest', undefined]);
  assert.doesNotMatch(read('main.js'), /setPath\(|app\.setName|app\.name\s*=/);
});

test('the installer packages everything the zip package does and keeps user data', () => {
  const { build } = JSON.parse(read('package.json'));
  const matches = (file, pattern) => path.posix.matchesGlob(file, pattern);
  const included = (file) => file === 'package.json' // electron-builder always adds it
    || (build.files.some((pattern) => !pattern.startsWith('!') && matches(file, pattern))
      && !build.files.some((pattern) => pattern.startsWith('!') && matches(file, pattern.slice(1))));
  const appFiles = [...packagedFiles()].filter((file) => !file.startsWith('node_modules/'));
  assert.deepEqual(appFiles.filter((file) => !included(file)), []);
  assert.equal(included('build-exe.js'), false);
  assert.equal(build.nsis.deleteAppDataOnUninstall, false);
  // build/installer.nsh owns the optional desktop shortcut; electron-builder must not add a second one.
  assert.equal(build.nsis.createDesktopShortcut, false);
  assert.match(read(build.nsis.include), /CreateShortCut "\$newDesktopLink"/);
  assert.doesNotMatch(read(build.nsis.include), /\$APPDATA/);
  // After an update Explorer could not open the Start menu shortcut, so the app is started directly.
  assert.ok(read(build.nsis.include).includes('StrCpy $launchLink "$INSTDIR'));
  // The uninstaller wipes its folder, so both the wizard and silent installs must check for foreign files.
  assert.equal(read(build.nsis.include).match(/\$\{DirState\} \$INSTDIR/g).length, 2);
  assert.ok(read('main.js').includes(`setAppUserModelId('${build.appId}')`));
});
