const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { testsFor } = require('../practice');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const source = [...read('index.html').matchAll(/<script src="([^"]+)"><\/script>/g)]
  .map((match) => match[1])
  .filter((file) => /^(i18n.*|lessons.*|guides.*)\.js$/.test(file))
  .map(read).join('\n;');
const load = (lang) => vm.runInNewContext(`${source}
;localizeCurriculum('${lang}', LESSONS, CHAPTERS, BADGES);({ LESSONS, CHAPTERS })`);

const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
// HEAD 46f737e'deki dersler ve bölümler. Kayıtlı ilerleme bu kimliklere bağlı.
const OLD_IDS = [...range(1, 99), ...range(101, 112), 120, 121, 122];
const OLD_CHAPTERS = ['beginner', 'intermediate', 'advanced', 'toolbox', 'projects', 'functions-pro', 'data-pro', 'text-pro',
  'iter-pro', 'oop-pro', 'errors-pro', 'files-pro', 'pro-practices', 'capstone', 'js-basics', 'js-core'];
const SAMPLES = [1, 36, 20, 10, 11, 49, 14, 81, 93, 98];

test('lesson ids are unique and all 114 old ids remain', () => {
  const ids = [...load('tr').LESSONS].map((lesson) => lesson.id);
  assert.equal(OLD_IDS.length, 114);
  assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), [], 'duplicate ids');
  assert.deepEqual(OLD_IDS.filter((id) => !ids.includes(id)), [], 'old ids were removed');
});

test('new lessons are not added to old chapters', () => {
  const added = [...load('tr').LESSONS].filter((lesson) => !OLD_IDS.includes(lesson.id));
  assert.deepEqual(added.filter((lesson) => OLD_CHAPTERS.includes(lesson.chapter)).map((lesson) => `${lesson.id}:${lesson.chapter}`), []);
});

for (const lang of ['tr', 'en']) {
  test(`[${lang}] prerequisites exist and come earlier`, () => {
    const lessons = [...load(lang).LESSONS];
    const position = new Map(lessons.map((lesson, i) => [lesson.id, i]));
    const bad = [];
    lessons.forEach((lesson, i) => {
      if (lesson.prereqs === undefined) return;
      assert.ok(Array.isArray(lesson.prereqs), `lesson ${lesson.id}: prereqs must be a list of lesson ids`);
      for (const id of lesson.prereqs) if (!(position.get(id) < i)) bad.push(`${lesson.id} -> ${id}`);
    });
    assert.deepEqual(bad, []);
  });

  test(`[${lang}] the ten sample lessons state goals, prerequisites and tests`, () => {
    const { LESSONS } = load(lang);
    const missing = [];
    for (const id of SAMPLES) {
      const lesson = LESSONS.find((item) => item.id === id);
      if (!lesson.goals?.length) missing.push(`${id}: goals`);
      // İlk dersin ön koşulu boş liste olabilir, diğerlerinde en az bir ders beklenir.
      if (!Array.isArray(lesson.prereqs) || (id !== 1 && !lesson.prereqs.length)) missing.push(`${id}: prereqs`);
      if (!testsFor(id, lang, lesson).length) missing.push(`${id}: tests`);
    }
    assert.deepEqual(missing, []);
  });
}

test('the bank lesson rejects negative amounts and keeps balances', (t) => {
  const python = ['python', 'py'].find((command) => spawnSync(command, ['--version'], { timeout: 3000 }).status === 0);
  if (!python) {
    t.skip('Python is not installed on this machine');
    return;
  }
  const probe = `
def _probe():
    accepted = []
    actions = {
        'deposit': lambda: bank.accounts['Ada'].deposit(-5),
        'withdraw': lambda: bank.accounts['Ada'].withdraw(-5),
        'transfer': lambda: bank.transfer('Ada', 'Can', -5),
    }
    for name, action in actions.items():
        before = [(a.balance, list(a.history)) for a in bank.accounts.values()]
        try:
            action()
            accepted.append(name)
        except Exception:
            if before != [(a.balance, list(a.history)) for a in bank.accounts.values()]:
                accepted.append(name + ' changed data')
    print('PROBE', accepted)
_probe()
`;
  const lesson = load('tr').LESSONS.find((item) => item.id === 98);
  const result = spawnSync(python, ['-c', `${lesson.solution}\n${probe}`], { encoding: 'utf8', timeout: 8000 });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /PROBE \[\]\s*$/, result.stdout);
});
