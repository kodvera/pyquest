const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const B = require('../bosses');
const { missingRequirements } = require('../practice');
const { normalizeOutput } = require('../core');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const files = [...read('index.html').matchAll(/<script src="([^"]+)"><\/script>/g)]
  .map((match) => match[1])
  .filter((file) => /^(i18n.*|lessons.*|guides.*)\.js$/.test(file));
const { LESSONS, CHAPTERS } = vm.runInNewContext(`${files.map(read).join('\n;')}
;localizeCurriculum('tr', LESSONS, CHAPTERS, BADGES);
({ LESSONS, CHAPTERS })`);

test('at least 5 bosses, each bound to real Python chapters with enough lessons', () => {
  assert.ok(B.BOSSES.length >= 5);
  const ids = B.BOSSES.map((b) => b.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const boss of B.BOSSES) {
    for (const ch of boss.chapters) assert.ok(CHAPTERS.some((c) => c.id === ch), `${boss.id}: ${ch}`);
    assert.ok(B.questionLessons(boss, LESSONS).length >= 3, boss.id);
    assert.ok(boss.tasks.length >= 1 && boss.tasks.length <= 2, boss.id);
    assert.ok(boss.xp >= 150 && boss.xp <= 300, boss.id);
    // Emoji 13+ yok: tüm glifler Unicode 6.0 (U+1F300–U+1F5FF / U+1F600–) bloklarında, tek kod noktası.
    assert.equal([...boss.glyph].length, 1);
    assert.ok(boss.glyph.codePointAt(0) < 0x1F680, boss.glyph);
  }
});

test('lock: every lesson of the bound chapters must be done; remaining count is shown', () => {
  const boss = B.byId('oop-kingdom');
  const chapterIds = LESSONS.filter((l) => l.chapter === 'oop-pro').map((l) => l.id);
  let p = B.progressFor(boss, LESSONS, new Set());
  assert.deepEqual([p.unlocked, p.remaining, p.total], [false, chapterIds.length, chapterIds.length]);
  p = B.progressFor(boss, LESSONS, new Set(chapterIds.slice(1)));
  assert.deepEqual([p.unlocked, p.remaining], [false, 1]);
  p = B.progressFor(boss, LESSONS, new Set(chapterIds));
  assert.deepEqual([p.unlocked, p.remaining], [true, 0]);
  // Müfredatta olmayan bölüm asla açılmaz.
  assert.equal(B.progressFor({ chapters: ['nope'] }, LESSONS, new Set(chapterIds)).unlocked, false);
});

test('damage and lives: all correct + final kills, quiz alone never kills, 3 wrong loses', () => {
  const boss = B.byId('error-dragon');
  let s = B.newBattle(boss, 6);
  assert.deepEqual([s.hp, s.lives, s.phase], [160, 3, 'quiz']);
  assert.equal(B.hitDamage(boss, 6), 18);
  for (let i = 0; i < 6; i += 1) s = B.answer(s, true, boss);
  assert.equal(s.hp, 160 - 6 * 18);
  assert.ok(s.hp > 0);
  assert.equal(s.phase, 'final');
  assert.equal(B.answer(s, true, boss), s, 'no quiz answers in the final phase');
  s = B.finalAttack(s, false);
  assert.deepEqual([s.lives, s.phase, s.result], [2, 'final', null]);
  s = B.finalAttack(s, true);
  assert.deepEqual([s.hp, s.result, s.phase], [0, 'won', 'over']);
  assert.equal(B.finalAttack(s, true), s);

  let l = B.newBattle(boss, 6);
  l = B.answer(l, false, boss);
  l = B.answer(l, true, boss);
  l = B.answer(l, false, boss);
  assert.deepEqual([l.lives, l.result], [1, null]);
  l = B.answer(l, false, boss);
  assert.deepEqual([l.lives, l.result, l.phase], [0, 'lost', 'over']);
  assert.equal(B.answer(l, true, boss), l);

  let f = { ...B.newBattle(boss, 1), phase: 'final', lives: 1 };
  f = B.finalAttack(f, false);
  assert.deepEqual([f.lives, f.result], [0, 'lost']);
});

test('first victory rewards once; repeats only update the record', () => {
  const boss = B.byId('loop-dungeon');
  let r = B.recordWin({}, boss.id, 2, 90);
  assert.equal(r.firstTime, true);
  assert.deepEqual(B.rewardFor(boss, r.firstTime), { xp: 150, coins: 50, item: 'title-loop' });
  r = B.recordWin(r.store, boss.id, 1, 120);
  assert.deepEqual([r.firstTime, r.improved], [false, false]);
  assert.deepEqual(B.rewardFor(boss, r.firstTime), { xp: 0, coins: 0, item: null });
  r = B.recordWin(r.store, boss.id, 3, 60);
  assert.deepEqual([r.firstTime, r.improved], [false, true]);
  assert.deepEqual(r.store[boss.id], { wins: 3, bestLives: 3, bestSeconds: 60 });
  // Bozuk veya bilinmeyen kayıtlar temizlenir; kayıt sonradan bozulsa da ilk zafer tekrar verilmez.
  assert.deepEqual(B.normalizeStore(null), {});
  assert.deepEqual(B.normalizeStore([1]), {});
  assert.deepEqual(B.normalizeStore({ ghost: { wins: 1 }, 'loop-dungeon': { wins: 'x' } }), {});
  const norm = B.normalizeStore({ 'loop-dungeon': { wins: 2, bestLives: 9, bestSeconds: -5 } });
  assert.deepEqual(norm, { 'loop-dungeon': { wins: 2, bestLives: 3, bestSeconds: 0 } });
  assert.equal(B.recordWin(norm, 'loop-dungeon', 1, 10).firstTime, false);
});

test('reward items exist in the catalog when defined', () => {
  const { PyQuestCatalog } = require('../catalog');
  for (const boss of B.BOSSES) if (boss.item) assert.ok(PyQuestCatalog.get(boss.item), boss.item);
});

test('starter code is not already a solution and solutions meet the requirements', () => {
  for (const boss of B.BOSSES) {
    for (const task of boss.tasks) {
      assert.deepEqual(missingRequirements(task.solution, null, 'python', task.need), [], `${boss.id}: ${task.expected}`);
      assert.ok(task.prompt && task.en && task.expected, boss.id);
    }
  }
});

const python = ['python', 'python3', 'py'].find((cmd) => spawnSync(cmd, ['--version'], { encoding: 'utf8' }).status === 0);
test('code task solutions really print the expected output (CPython)', { skip: !python && 'python bulunamadı' }, () => {
  for (const boss of B.BOSSES) {
    for (const task of boss.tasks) {
      const ok = spawnSync(python, ['-I', '-c', task.solution], { encoding: 'utf8', env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
      assert.equal(ok.status, 0, ok.stderr);
      assert.equal(normalizeOutput(ok.stdout), normalizeOutput(task.expected), `${boss.id}`);
      // Başlangıç kodu tek başına görevi çözmemeli.
      const starter = spawnSync(python, ['-I', '-c', task.starter], { encoding: 'utf8' });
      const solved = starter.status === 0 && normalizeOutput(starter.stdout) === normalizeOutput(task.expected)
        && missingRequirements(task.starter, null, 'python', task.need).length === 0;
      assert.equal(solved, false, `${boss.id} starter already solves: ${task.expected}`);
    }
  }
});
