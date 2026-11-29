const { test } = require('node:test');
const assert = require('node:assert/strict');
const P = require('../practice');

test('required constructs ignore comments and string contents', () => {
  assert.deepEqual(P.missingRequirements('# for döngüsü\nprint("for")', 7), ['for']);
  assert.deepEqual(P.missingRequirements('for i in range(3):\n    print(i)', 7), []);
  assert.deepEqual(P.missingRequirements('print(42)', 11), ['def', 'return']);
  assert.deepEqual(P.missingRequirements('console.log(`${a}`);', 104, 'js'), []);
});

test('explains common errors with the user line number', () => {
  const help = P.explainError('Traceback...\n  File "main.py", line 2, in <module>\nNameError: name \'y\' is not defined');
  assert.equal(help.line, 2);
  assert.equal(help.name, 'y');
  assert.match(help.message, /tanımlı değil/);
  assert.match(P.explainError('SyntaxError: expected \':\'').message, /iki nokta/);
  assert.equal(P.explainError('[stdin]:3\nReferenceError: abc is not defined', 'js').line, 3);
  assert.equal(P.explainError('something else'), null);
});

test('exercises have exactly one built-in correct answer', () => {
  const lesson = {
    id: 7, track: 'python', expectedOutput: '1\n4', solution: 'x = []\nfor i in range(1, 3):\n    print(i * i)',
    blockQuiz: { prompt: 'p', tokens: ['for', 'i', 'x'], answer: ['for', 'i'] },
  };
  for (let round = 0; round < 25; round += 1) {
    const all = Object.fromEntries(P.buildExercises(lesson).map((item) => [item.type, item]));
    assert.deepEqual(Object.keys(all), ['blocks', 'predict', 'fill', 'order', 'bug']);
    assert.equal(all.predict.options.filter((option) => option === all.predict.answer).length, 1);
    assert.equal(all.fill.code.replace('_____', all.fill.answer), lesson.solution);
    assert.equal(new Set(all.fill.options).size, all.fill.options.length);
    assert.notEqual(all.order.lines.join('\n'), lesson.solution);
    const changed = all.bug.lines.map((line, i) => line !== lesson.solution.split('\n')[i]);
    assert.deepEqual(changed.map((value, i) => (value ? i : null)).filter((i) => i !== null), [all.bug.answer]);
  }
});

test('help lowers the XP', () => {
  assert.deepEqual([0, 1, 2, 3].map((level) => P.xpFor(100, level)), [100, 100, 80, 40]);
});

test('review spacing grows on success and restarts on a mistake', () => {
  const first = P.nextReview(undefined, true, '2026-12-30');
  assert.deepEqual(first, { box: 1, due: '2027-01-02' });
  assert.deepEqual(P.nextReview(first, false, '2027-01-02'), { box: 0, due: '2027-01-03' });
  assert.equal(P.nextReview({ box: 4 }, true, '2027-01-01').box, 4);
  assert.deepEqual(P.dueLessons({ 1: { box: 0, due: '2027-01-01' }, 2: { box: 1, due: '2027-02-01' } }, [1, 2, 3], '2027-01-05'), [3, 1]);
});

test('backup round-trips only PyQuest keys and rejects foreign files', () => {
  const text = P.buildBackup([['pyquest_xp', '50'], ['other', 'x']]);
  assert.deepEqual(P.parseBackup(text), [['pyquest_xp', '50']]);
  assert.throws(() => P.parseBackup('{"data":{}}'));
  assert.throws(() => P.parseBackup('{"format":"pyquest-backup-v1","data":{"evil":"1"}}'));
  assert.throws(() => P.parseBackup('not json'));
});
