// Rekabet Merkezi XP kataloğunu uygulama verisinden üretir ve 002 göçündeki işaretli bloğa yazar.
// Kullanım: node server/gen-hub-catalog.js        Ders/patron/sınav XP'si değişince çalıştırın, göçü yeniden uygulayın.
// tests/hub-schema.test.js göçteki bloğun bu çıktıyla aynı olduğunu denetler.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const MIGRATION = path.join(__dirname, 'migrations', '002_competitive_hub.sql');
const BEGIN = '-- >>> hub catalog (node server/gen-hub-catalog.js) >>>';
const END = '-- <<< hub catalog <<<';
const SAFE = /^[a-z0-9-]{1,40}$/;

// Ders dosyaları index.html'deki sırayla (tests/curriculum.test.js ile aynı yöntem).
function loadData() {
  const files = [...read('index.html').matchAll(/<script src="([^"]+)"><\/script>/g)]
    .map((match) => match[1])
    .filter((file) => /^(i18n.*|lessons.*|guides.*)\.js$/.test(file));
  const { LESSONS, CHAPTERS } = vm.runInNewContext(`${files.map(read).join('\n;')}\n;({ LESSONS, CHAPTERS })`);
  const { BOSSES } = require('../bosses.js');
  const study = read('study.js');
  const constant = (name) => Number(study.match(new RegExp(`const ${name} = (\\d+);`))[1]);
  return { LESSONS, CHAPTERS, BOSSES, EXAM_XP: constant('EXAM_XP'), REVIEW_XP: constant('REVIEW_XP') };
}

// [kind, ref, xp, chapter, track, requires]
function catalogRows(data = loadData()) {
  const { LESSONS, CHAPTERS, BOSSES, EXAM_XP, REVIEW_XP } = data;
  const trackOf = (chapterId) => (CHAPTERS.find((ch) => ch.id === chapterId) || {}).track || 'python';
  const rows = LESSONS.map((l) => ['lesson', String(l.id), l.xp, l.chapter, trackOf(l.chapter), []]);
  CHAPTERS.filter((ch) => LESSONS.some((l) => l.chapter === ch.id))
    .forEach((ch) => rows.push(['exam', ch.id, EXAM_XP, ch.id, ch.track || 'python', [ch.id]]));
  BOSSES.forEach((b) => rows.push(['boss', b.id, b.xp, null, 'python', b.chapters]));
  rows.push(['review', '*', REVIEW_XP, null, null, []]);
  for (const [kind, ref, xp, chapter, , requires] of rows) {
    if (!(ref === '*' || SAFE.test(ref)) || !Number.isInteger(xp) || xp < 0 || xp > 1000
      || (chapter && !SAFE.test(chapter)) || !requires.every((id) => SAFE.test(id))) throw new Error(`bad catalog row ${kind}:${ref}`);
  }
  return rows;
}

function catalogSql(rows = catalogRows()) {
  const str = (v) => (v === null ? 'null' : `'${v}'`);
  const values = rows.map(([kind, ref, xp, chapter, track, requires]) =>
    `  (${str(kind)}, ${str(ref)}, ${xp}, ${str(chapter)}, ${str(track)}, '{${requires.join(',')}}')`);
  return [
    BEGIN,
    'insert into public.pq_catalog (kind, ref, xp, chapter, track, requires) values',
    `${values.join(',\n')}`,
    'on conflict (kind, ref) do update',
    '  set xp = excluded.xp, chapter = excluded.chapter, track = excluded.track, requires = excluded.requires;',
    END,
  ].join('\n');
}

function currentBlock(sql) {
  const start = sql.indexOf(BEGIN);
  const end = sql.indexOf(END);
  if (start < 0 || end < start) throw new Error('catalog markers missing in 002_competitive_hub.sql');
  return sql.slice(start, end + END.length);
}

if (require.main === module) {
  const sql = fs.readFileSync(MIGRATION, 'utf8');
  fs.writeFileSync(MIGRATION, sql.replace(currentBlock(sql), catalogSql()));
  console.log(`pq_catalog: ${catalogRows().length} rows written to ${path.relative(root, MIGRATION)}`);
}

module.exports = { MIGRATION, loadData, catalogRows, catalogSql, currentBlock };
