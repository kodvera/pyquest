const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { normalizeOutput } = require('../core');
const { missingRequirements, testsFor, buildExercises, errorMessages } = require('../practice');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
// The lesson files, in the order index.html loads them.
const files = [...read('index.html').matchAll(/<script src="([^"]+)"><\/script>/g)]
  .map((match) => match[1])
  .filter((file) => /^(i18n.*|lessons.*|guides.*)\.js$/.test(file));

function loadCurriculum(lang) {
  const source = files.map(read).join('\n;');
  return vm.runInNewContext(`${source}
;localizeCurriculum('${lang}', LESSONS, CHAPTERS, BADGES);
({ LESSONS, CHAPTERS, BADGES, EN, LESSON_ORDER })`);
}

function findPython() {
  for (const command of ['python', 'py']) {
    const result = spawnSync(command, ['--version'], { encoding: 'utf8', timeout: 3000 });
    if (!result.error && result.status === 0) return command;
  }
  return null;
}
const python = findPython();

// The app echoes typed input like a terminal; the system interpreter needs the same.
const ECHO_INPUT = `import builtins
_read = builtins.input
def _echo(prompt=''):
    value = _read(prompt)
    print(value)
    return value
builtins.input = _echo
`;

function run(lesson, code, inputs = lesson.inputs || []) {
  const isJs = lesson.track === 'js';
  const args = isJs ? ['-'] : ['-c', ECHO_INPUT + code];
  return spawnSync(isJs ? process.execPath : python, args, {
    input: isJs ? code : inputs.map((line) => `${line}\n`).join(''),
    encoding: 'utf8',
    timeout: 8000,
    cwd: fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'pyquest-')),
    env: { ...process.env, PYTHONIOENCODING: 'utf-8' },
  });
}

test('every lesson id is unique, ordered and belongs to a chapter', () => {
  const { LESSONS, CHAPTERS, LESSON_ORDER } = loadCurriculum('tr');
  assert.ok(LESSONS.filter((lesson) => lesson.track === 'python').length >= 55);
  assert.equal(LESSONS.filter((lesson) => lesson.track === 'js').length, 12);
  assert.equal(new Set(LESSONS.map((lesson) => lesson.id)).size, LESSONS.length);
  for (const lesson of LESSONS) {
    assert.ok(LESSON_ORDER.includes(lesson.id), `lesson ${lesson.id} is missing from LESSON_ORDER`);
    assert.ok(CHAPTERS.some((chapter) => chapter.id === lesson.chapter), `lesson ${lesson.id}`);
  }
  for (const chapter of CHAPTERS) assert.ok(LESSONS.some((lesson) => lesson.chapter === chapter.id), `empty chapter ${chapter.id}`);
});

test('every lesson, chapter and badge has English text', () => {
  const { LESSONS, CHAPTERS, BADGES } = loadCurriculum('tr');
  for (const lesson of LESSONS) {
    for (const field of ['title', 'shortTitle', 'description', 'task', 'hint', 'blockQuiz', 'animData']) {
      assert.ok(lesson.en?.[field], `lesson ${lesson.id} is missing English ${field}`);
    }
    if (lesson.guide) assert.ok(lesson.en.guide && lesson.en.checks, `lesson ${lesson.id} is missing the English guide`);
  }
  for (const item of [...CHAPTERS, ...BADGES]) assert.ok(item.en?.title, `${item.id} is missing English text`);
});

test('every translated interface string has an English entry', () => {
  const { EN } = loadCurriculum('tr');
  const missing = [];
  for (const message of errorMessages) if (EN[message] === undefined) missing.push(message);
  for (const file of ['app.js', ...fs.readdirSync(path.join(root, 'js')).map((name) => `js/${name}`), 'animations.js', 'study.js']) {
    for (const match of read(file).matchAll(/\bt\('((?:\\.|[^'\\])*)'/g)) {
      if (EN[match[1]] === undefined) missing.push(match[1]);
    }
  }
  assert.deepEqual(missing, []);
});

for (const lang of ['tr', 'en']) {
  test(`[${lang}] every Python lesson teaches in depth and asks concept questions`, () => {
    for (const lesson of loadCurriculum(lang).LESSONS.filter((item) => item.track === 'python')) {
      const label = `[${lang}] lesson ${lesson.id}`;
      assert.ok(Array.isArray(lesson.guide) && lesson.guide.length >= 4, `${label} needs a detailed guide`);
      assert.ok(lesson.checks?.length >= 2, `${label} needs at least two concept checks`);
      for (const [question, options, answer, why] of lesson.checks) {
        assert.ok(question && why, `${label} check is incomplete`);
        assert.ok(options[answer] !== undefined, `${label} check answer out of range: ${question}`);
        assert.equal(new Set(options).size, options.length, `${label} check has duplicate options: ${question}`);
      }
      for (const block of lesson.guide) {
        if (block && block.ex !== undefined) assert.ok(lesson.examples?.[block.ex], `${label} refers to a missing example`);
      }
    }
  });

  test(`[${lang}] solutions, hidden tests and guide examples run correctly`, (t) => {
    if (!python) {
      t.skip('Python is not installed on this machine');
      return;
    }
    for (const lesson of loadCurriculum(lang).LESSONS) {
      const label = `[${lang}] lesson ${lesson.id}`;
      const solved = run(lesson, lesson.solution);
      assert.ifError(solved.error);
      assert.equal(solved.status, 0, `${label} exited with an error: ${solved.stderr}`);
      assert.equal(normalizeOutput(solved.stdout), normalizeOutput(lesson.expectedOutput), `${label} output did not match`);

      const started = run(lesson, lesson.starterCode);
      assert.ok(
        started.status !== 0 || normalizeOutput(started.stdout) !== normalizeOutput(lesson.expectedOutput),
        `${label} starter code already passes`,
      );
      assert.notEqual(lesson.hint.replace(/\s/g, ''), lesson.solution.replace(/\s/g, ''), `${label} hint is the solution`);
      // Spread: lesson.need comes from the vm context, so its arrays have another prototype.
      assert.deepEqual([...missingRequirements(lesson.solution, lesson.id, lesson.track, lesson.need)], [], `${label} solution misses a required construct`);
      for (const extra of testsFor(lesson.id, lang, lesson)) {
        const code = extra.append ? `${lesson.solution}\n${extra.append}` : lesson.solution;
        const checked = run(lesson, code, extra.inputs || lesson.inputs || []);
        const expected = extra.append ? `${lesson.expectedOutput}\n${extra.out}` : extra.out;
        assert.equal(normalizeOutput(checked.stdout), normalizeOutput(expected), `${label} hidden test: ${checked.stderr}`);
      }
      for (const block of lesson.guide || []) {
        const code = block && (block.code || (block.ex !== undefined && lesson.examples[block.ex]));
        if (!code) continue;
        const example = run(lesson, code, block.inputs || []);
        assert.equal(example.status, 0, `${label} guide example failed:\n${code}\n${example.stderr}`);
      }
      const exercises = buildExercises(lesson);
      assert.ok(exercises.length >= 3, `${label} has only ${exercises.length} exercises`);
      for (const token of lesson.blockQuiz.answer) assert.ok(lesson.blockQuiz.tokens.includes(token), `${label} quiz token ${token}`);
    }
  });
}

test('English lessons show no Turkish in the simulation steps', () => {
  for (const lesson of loadCurriculum('en').LESSONS.filter((item) => item.animType === 'steps' && item.track === 'python')) {
    for (const [code, caption] of lesson.animData) {
      assert.doesNotMatch(`${code} ${caption}`, /[çğışöüÇĞİŞÖÜ]/, `lesson ${lesson.id}: ${code}`);
    }
  }
});
