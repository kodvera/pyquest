// Yayın denetimi. Hiçbir şey yayınlamaz, etiketlemez, sürüm numarası değiştirmez.
//   node scripts/release.js check  derlemeden önce: sürüm, package-lock, CHANGELOG, etiket, temiz çalışma alanı
//   node scripts/release.js notes  derlemeden sonra: dist/ dosyalarını denetler, RELEASE_NOTES.md ve SHA256SUMS.txt yazar
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
// CHANGELOG başlığı → sürüm notu başlığı; notlarda bu sırayla çıkar.
const HEADINGS = {
  Added: 'Yeni özellikler / New features',
  Changed: 'İyileştirmeler / Improvements',
  Deprecated: 'Kullanımdan kalkacaklar / Deprecated',
  Removed: 'Kaldırılanlar / Removed',
  Fixed: 'Hata düzeltmeleri / Bug fixes',
  Security: 'Güvenlik / Security',
  'Known issues': 'Bilinen sorunlar / Known issues',
};

const isDate = (text) => /^\d{4}-\d{2}-\d{2}$/.test(text)
  && !Number.isNaN(Date.parse(text)) && new Date(text).toISOString().startsWith(text);

function isNewer(a, b) {
  const [x, y] = [a, b].map((version) => version.split('.').map(Number));
  const i = x.findIndex((part, index) => part !== y[index]);
  return i !== -1 && x[i] > y[i];
}

// İlk bölüm her zaman [Unreleased]; biçim bozuksa hata fırlatır.
function parseChangelog(text) {
  const sections = text.replaceAll('\r\n', '\n').split(/^## /m).slice(1).map((block) => {
    const [title, ...lines] = block.split('\n');
    const [, version, date] = title.match(/^\[([^\]]+)\](?: - (\S+))?$/) || [];
    assert.ok(version, `CHANGELOG: geçersiz başlık "## ${title}"`);
    const [intro, ...parts] = lines.join('\n').split(/^### /m);
    const groups = {};
    for (const part of parts) {
      const [name, ...body] = part.split('\n');
      assert.ok(Object.hasOwn(HEADINGS, name), `CHANGELOG ${version}: bilinmeyen başlık "### ${name}"`);
      assert.ok(!Object.hasOwn(groups, name), `CHANGELOG ${version}: "### ${name}" iki kez var`);
      groups[name] = body.join('\n').trim();
      assert.match(groups[name], /^- \S/m, `CHANGELOG ${version}: "### ${name}" boş`);
    }
    return { version, date, intro: intro.trim(), groups };
  });
  assert.equal(sections[0]?.version, 'Unreleased', 'CHANGELOG: ilk bölüm "## [Unreleased]" olmalı');
  assert.equal(sections[0].date, undefined, 'CHANGELOG: [Unreleased] tarih almaz');
  sections.slice(1).forEach(({ version, date, groups }, i, released) => {
    assert.match(version, SEMVER, `CHANGELOG: "${version}" MAJOR.MINOR.PATCH değil`);
    assert.ok(isDate(date || ''), `CHANGELOG ${version}: tarih YYYY-MM-DD olmalı`);
    assert.ok(Object.keys(groups).length, `CHANGELOG ${version}: bölüm boş`);
    if (i) assert.ok(isNewer(released[i - 1].version, version), `CHANGELOG: ${version}, ${released[i - 1].version} sürümünden eski olmalı`);
  });
  return sections;
}

function findRelease(sections, version) {
  const [unreleased, latest] = sections;
  assert.equal(latest?.version, version, `CHANGELOG'da en üstteki sürüm ${latest?.version}, package.json ${version}`);
  assert.ok(!unreleased.intro && !Object.keys(unreleased.groups).length,
    `CHANGELOG [Unreleased] dolu: sürüm numarasını yükselt ve maddeleri yeni sürüm başlığının altına taşı`);
  return latest;
}

function releaseNotes({ version, date, intro, groups }, sha256) {
  const installer = `PyQuest-Setup-${version}.exe`;
  return [
    `# PyQuest ${version}`,
    `**Sürüm / Version:** ${version}  \n**Tarih / Release date:** ${date}`,
    intro,
    ...Object.entries(HEADINGS).filter(([name]) => groups[name]).map(([name, title]) => `## ${title}\n\n${groups[name]}`),
    `## İndirme / Download\n\n\`${installer}\` (Windows 10/11, 64 bit)\n\nSHA-256: \`${sha256}\``,
  ].filter(Boolean).join('\n\n') + '\n';
}

const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();

function check(version) {
  assert.match(version, SEMVER, `package.json sürümü "${version}" MAJOR.MINOR.PATCH değil`);
  const lock = JSON.parse(read('package-lock.json'));
  assert.deepEqual([lock.version, lock.packages[''].version], [version, version], 'package-lock.json sürümü farklı: npm install --package-lock-only');
  const tag = `v${version}`;
  if (git('tag', '--list', tag)) {
    assert.equal(git('rev-parse', `${tag}^{commit}`), git('rev-parse', 'HEAD'), `${tag} etiketi başka bir commit'te: bu sürüm zaten çıkmış, numarayı yükselt`);
  }
  findRelease(parseChangelog(read('CHANGELOG.md')), version);
  assert.equal(git('status', '--porcelain'), '', 'Commit edilmemiş dosyalar var');
  console.log(`✔ ${tag} yayına hazır`);
}

function notes(version) {
  const release = findRelease(parseChangelog(read('CHANGELOG.md')), version);
  const dist = path.join(root, 'dist');
  const installer = `PyQuest-Setup-${version}.exe`;
  const latest = read('dist/latest.yml');
  const field = (name) => latest.match(new RegExp(`^${name}: (.+)$`, 'm'))?.[1].trim();
  const bytes = fs.readFileSync(path.join(dist, installer));
  assert.ok(fs.existsSync(path.join(dist, `${installer}.blockmap`)), `${installer}.blockmap yok`);
  assert.deepEqual([field('version'), field('path'), field('sha512')],
    [version, installer, createHash('sha512').update(bytes).digest('base64')], 'latest.yml kurulum dosyasıyla uyuşmuyor');
  for (const file of [installer, 'win-unpacked/PyQuest.exe']) {
    const info = execFileSync('powershell.exe', ['-NoProfile', '-Command', '$v = (Get-Item -LiteralPath $env:PQ_EXE).VersionInfo; "$($v.ProductName) $($v.FileVersion)"'],
      { encoding: 'utf8', env: { ...process.env, PQ_EXE: path.join(dist, file) } }).trim();
    assert.equal(info, `PyQuest ${version}`, `${file} dosya bilgisi yanlış`);
  }
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  fs.writeFileSync(path.join(dist, 'SHA256SUMS.txt'), `${sha256}  ${installer}\n`);
  fs.writeFileSync(path.join(dist, 'RELEASE_NOTES.md'), releaseNotes(release, sha256));
  console.log(`✔ ${installer}, latest.yml ve dosya bilgileri ${version}\n✔ dist/RELEASE_NOTES.md ve dist/SHA256SUMS.txt yazıldı`);
}

module.exports = { SEMVER, parseChangelog, findRelease, releaseNotes };

if (require.main === module) {
  const command = { check, notes }[process.argv[2]];
  try {
    assert.ok(command, 'Kullanım: node scripts/release.js check | notes');
    command(require('../package.json').version);
  } catch (error) {
    console.error(`✖ ${error.message}`);
    process.exitCode = 1;
  }
}
