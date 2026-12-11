const test = require('node:test');
const assert = require('node:assert');
const Titles = require('../titles.js');
const Catalog = require('../catalog.js').PyQuestCatalog;

const { ITEMS } = Titles;
const earnedItems = ITEMS.filter((i) => i.source === 'title');
const none = () => false;

test('60+ unique, complete title definitions in 6 categories and all rarities', () => {
  assert.ok(ITEMS.length >= 60);
  assert.equal(new Set(ITEMS.map((i) => i.id)).size, ITEMS.length);
  assert.equal(new Set(ITEMS.map((i) => i.en)).size, ITEMS.length);
  ITEMS.forEach((i) => {
    assert.ok(i.name && i.en && i.desc && i.enDesc && Titles.CATEGORIES[i.category] && Titles.RARITIES.includes(i.rarity), i.id);
    assert.ok(Titles.requirementOf(i) && !Titles.requirementOf(i).includes('{'), i.id);
    assert.equal(Catalog.get(i.id), i);
  });
  assert.equal(new Set(ITEMS.map((i) => i.category)).size, 6);
  assert.equal(new Set(ITEMS.map((i) => i.rarity)).size, 7);
});

test('every earned title stays locked below its target and unlocks at it', () => {
  earnedItems.forEach((item) => {
    const at = (n) => (item.metric === 'founding' ? { startDate: '2026-12-01', lessons: n } : { [item.metric]: n });
    if (item.metric === 'titles') {
      // diğer koleksiyon unvanları önce: yoksa kontrol sırasında açılıp sayıyı artırırlar
      const pool = earnedItems.filter((i) => i !== item).sort((a, b) => (b.metric === 'titles') - (a.metric === 'titles'));
      const owned = new Set(pool.slice(0, item.target).map((i) => i.id));
      assert.ok(Titles.newlyEarned({}, (id) => owned.has(id)).includes(item), item.id);
      owned.delete([...owned].at(-1));
      assert.ok(!Titles.newlyEarned({}, (id) => owned.has(id)).includes(item), item.id);
      return;
    }
    assert.ok(!Titles.newlyEarned(at(item.target - 1), none).includes(item), item.id);
    assert.ok(Titles.newlyEarned(at(item.target), none).includes(item), item.id);
  });
});

test('no progress or bad data unlocks nothing; owned titles are not granted twice', () => {
  assert.deepEqual(Titles.newlyEarned({}, none), []);
  assert.deepEqual(Titles.newlyEarned({ lessons: -5, correct: 'x', startDate: 'x' }, none), []);
  assert.ok(!Titles.newlyEarned({ lessons: 1 }, (id) => id === 'title-first-steps').some((i) => i.id === 'title-first-steps'));
  assert.deepEqual(Titles.newlyEarned({ startDate: '2027-07-01', lessons: 30 }, none).filter((i) => i.metric === 'founding'), []);
});

test('targets are reachable with the real curriculum and server id format', () => {
  const vm = require('node:vm');
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..');
  const files = [...fs.readFileSync(path.join(root, 'index.html'), 'utf8').matchAll(/src="((?:i18n[^"]*|lessons[^"]*|guides[^"]*)\.js)"/g)].map((m) => m[1]);
  const context = { localStorage: { getItem: () => null } };
  context.window = context;
  vm.createContext(context);
  vm.runInContext(`${files.map((f) => fs.readFileSync(path.join(root, f), 'utf8')).join(';')}
;this.max = { lessons: LESSONS.length, py: LESSONS.filter((l) => l.track !== 'js').length, exams: CHAPTERS.length };`, context);
  const max = { ...context.max, bosses: require('../bosses.js').BOSSES.length };
  earnedItems.filter((i) => i.metric in max).forEach((i) => assert.ok(i.target <= max[i.metric], `${i.id}: ${i.target} > ${max[i.metric]}`));
  ITEMS.forEach((i) => assert.match(i.id, /^[a-z0-9-]{1,40}$/));
});
