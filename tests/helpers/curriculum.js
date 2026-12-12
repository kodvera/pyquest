// Ders verisini index.html'in yükleme sırasıyla okur ve verilen dile yerelleştirir (curriculum.test.js ile aynı yol).
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..', '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const files = [...read('index.html').matchAll(/<script src="([^"]+)"><\/script>/g)]
  .map((match) => match[1])
  .filter((file) => /^(i18n.*|lessons.*|guides.*)\.js$/.test(file));

function loadCurriculum(lang) {
  return vm.runInNewContext(`${files.map(read).join('\n;')}
;localizeCurriculum('${lang}', LESSONS, CHAPTERS, BADGES);
({ LESSONS, CHAPTERS })`);
}

module.exports = { loadCurriculum };
