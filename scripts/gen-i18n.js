// i18n/tr.json + i18n/en.json → i18n/tr.js + i18n/en.js (klasik betik; file:// altında fetch gerekmez).
const fs = require('node:fs');
const path = require('node:path');

const dir = path.join(__dirname, '..', 'i18n');

// Her dil için üretilecek betik metnini döndürür; anahtar kümeleri farklıysa durur.
function build() {
  const read = (lang) => JSON.parse(fs.readFileSync(path.join(dir, `${lang}.json`), 'utf8'));
  const dicts = { tr: read('tr'), en: read('en') };
  const differ = Object.keys(dicts.tr).filter((k) => !(k in dicts.en))
    .concat(Object.keys(dicts.en).filter((k) => !(k in dicts.tr)));
  if (differ.length) throw new Error(`tr.json ve en.json anahtarları farklı: ${differ.slice(0, 10).join(' | ')}`);
  const out = {};
  for (const [lang, dict] of Object.entries(dicts)) {
    out[lang] = `// ÜRETİLMİŞ — elle düzenlemeyin; npm run i18n (kaynak: i18n/${lang}.json)\n`
      + `globalThis.PYQUEST_I18N_${lang.toUpperCase()} = ${JSON.stringify(dict, null, 2)};\n`;
  }
  return out;
}

if (require.main === module) {
  const out = build();
  for (const [lang, text] of Object.entries(out)) fs.writeFileSync(path.join(dir, `${lang}.js`), text);
  console.log(`i18n: ${Object.keys(JSON.parse(fs.readFileSync(path.join(dir, 'en.json'), 'utf8'))).length} anahtar yazıldı.`);
}

module.exports = { build, dir };
