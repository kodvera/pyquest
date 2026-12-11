const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { SEMVER, parseChangelog, findRelease, releaseNotes } = require('../scripts/release.js');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const { version, build } = JSON.parse(read('package.json'));

test('package.json is the only version source', () => {
  assert.match(version, SEMVER);
  const lock = JSON.parse(read('package-lock.json'));
  assert.deepEqual([lock.version, lock.packages[''].version], [version, version]);
  assert.equal(build.nsis.artifactName, 'PyQuest-Setup-${version}.${ext}');
  assert.equal(build.buildVersion, undefined);
  assert.match(read('main.js'), /handle\('app-version', \(\) => require\('\.\/package\.json'\)\.version\)/);
  for (const file of ['main.js', 'preload.js', 'app.js', ...fs.readdirSync(path.join(__dirname, '..', 'js')).map((name) => `js/${name}`), 'study.js', 'index.html', 'build/installer.nsh', '.github/workflows/release.yml']) {
    assert.ok(!read(file).includes(version), `${file} repeats the version number`);
  }
});

test('CHANGELOG.md is valid and its latest release is the package.json version', () => {
  assert.equal(parseChangelog(read('CHANGELOG.md'))[1].version, version);
});

const log = (body) => `# Changelog\n\n## [Unreleased]\n\n${body}`;
const good = '## [1.10.0] - 2026-12-07\n\nGiriş.\n\n### Known issues\n\n- Sorun.\n\n### Added\n\n- Yeni.\n\n## [1.9.0] - 2026-12-01\n\n### Fixed\n\n- Eski.\n';

test('malformed changelogs are rejected', () => {
  assert.equal(parseChangelog(log(good).replaceAll('\n', '\r\n')).length, 3);
  for (const [from, to] of [
    ['## [Unreleased]\n', ''], ['2026-12-07', '2026-02-30'], [' - 2026-12-07', ''], ['[1.10.0]', '[1.10]'], ['[1.10.0]', '[v1.10.0]'],
    ['[1.10.0]', '[1.9.0]'], ['[1.10.0]', '[1.8.0]'], ['### Added', '### New'], ['- Yeni.', ''], ['### Known issues', '### Added'], ['## [1.10.0]', '## 1.10.0'],
  ]) assert.throws(() => parseChangelog(log(good).replace(from, to)), /CHANGELOG/, `${from} -> ${to}`);
});

test('a release needs its own section and an empty Unreleased', () => {
  assert.equal(findRelease(parseChangelog(log(good)), '1.10.0').date, '2026-12-07');
  assert.throws(() => findRelease(parseChangelog(log(good)), '1.11.0'), /en üstteki/);
  assert.throws(() => findRelease(parseChangelog(log(`### Added\n\n- X\n\n${good}`)), '1.10.0'), /Unreleased/);
});

test('release notes hold only that release, in a fixed order', () => {
  const notes = releaseNotes(findRelease(parseChangelog(log(good)), '1.10.0'), 'abc123');
  assert.deepEqual(notes.match(/^#+ .*$/gm), ['# PyQuest 1.10.0', '## Yeni özellikler / New features', '## Bilinen sorunlar / Known issues', '## İndirme / Download']);
  for (const text of ['2026-12-07', 'Giriş.', 'PyQuest-Setup-1.10.0.exe', 'abc123']) assert.ok(notes.includes(text), text);
  assert.ok(!notes.includes('Eski.'));
});
