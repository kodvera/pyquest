// i18n tek kaynak: i18n/tr.json + en.json, üretilen i18n/*.js ve çağrı yerleri.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { build, dir } = require('../scripts/gen-i18n');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const tr = JSON.parse(read('i18n/tr.json'));
const en = JSON.parse(read('i18n/en.json'));
// Kök ve js/ altındaki uygulama betikleri (ders içerikleri sözlük kullanmaz).
const appScripts = fs.readdirSync(root).filter((f) => f.endsWith('.js'))
  .concat(fs.readdirSync(path.join(root, 'js')).filter((f) => f.endsWith('.js')).map((f) => `js/${f}`));

test('tr.json and en.json have exactly the same keys', () => {
  assert.deepEqual(Object.keys(tr).sort(), Object.keys(en).sort());
  for (const [key, value] of Object.entries(tr)) assert.equal(value, key, 'Türkçe değer anahtarın kendisi olmalı');
});

test('no translation is empty or whitespace', () => {
  for (const dict of [tr, en]) {
    for (const [key, value] of Object.entries(dict)) {
      assert.ok(key.trim() && typeof value === 'string' && value.trim(), `boş değer: ${JSON.stringify(key)}`);
    }
  }
});

test('no two keys differ only by letter case', () => {
  const seen = new Map();
  for (const key of Object.keys(en)) {
    const folded = key.toLocaleLowerCase('tr-TR');
    assert.ok(!seen.has(folded), `çift anahtar: ${JSON.stringify(seen.get(folded))} / ${JSON.stringify(key)}`);
    seen.set(folded, key);
  }
});

test('generated i18n/*.js match i18n/*.json (run npm run i18n)', () => {
  for (const [lang, text] of Object.entries(build())) {
    const onDisk = fs.readFileSync(path.join(dir, `${lang}.js`), 'utf8').replace(/\r\n/g, '\n');
    assert.equal(onDisk, text, `i18n/${lang}.js eski; npm run i18n çalıştır`);
  }
});

test('no script adds translations with Object.assign(EN, ...)', () => {
  assert.deepEqual(appScripts.filter((file) => read(file).includes('Object.assign(EN,')), []);
});

test('every literal t()/tr()/tx() key in the app has a translation', () => {
  const missing = [];
  for (const file of appScripts) {
    for (const match of read(file).matchAll(/\b(?:t|tr|tx)\(\s*'((?:[^'\\]|\\.)*)'\s*[,)]/g)) {
      const key = match[1].replace(/\\'/g, "'");
      if (!(key in en)) missing.push(`${file}: ${key}`);
    }
  }
  assert.deepEqual(missing, []);
});

test('index.html loads the dictionaries before i18n.js', () => {
  const html = read('index.html');
  const at = (src) => html.indexOf(`<script src="${src}"></script>`);
  assert.ok(at('i18n/tr.js') > 0 && at('i18n/tr.js') < at('i18n.js'));
  assert.ok(at('i18n/en.js') > 0 && at('i18n/en.js') < at('i18n.js'));
});
