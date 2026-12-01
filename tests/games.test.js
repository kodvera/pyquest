const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const G = require('../games');

// Sabit tohumlu rastgele sayı üreteci (tekrarlanabilir testler).
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
}

// ---------- Gerçek Python 3 doğrulaması ----------
// Tüm içerik tek bir Python sürecine JSON ile gönderilir; kodlar ayrı ad alanlarında exec edilir.
const HARNESS = String.raw`
import sys, json, io, contextlib, itertools
data = json.loads(sys.stdin.buffer.read().decode("utf-8"))
def run(src):
    buf = io.StringIO()
    try:
        code = compile(src, "<oyun>", "exec")
        with contextlib.redirect_stdout(buf):
            exec(code, {"__name__": "__main__"})
        return {"ok": True, "out": buf.getvalue(), "err": None}
    except BaseException as e:
        return {"ok": False, "out": buf.getvalue(), "err": type(e).__name__}
res = {"version": sys.version.split()[0]}
res["output"] = [run(s) for s in data["output"]]
res["bugs"] = [[run(b), run(f)] for b, f in data["bugs"]]
puzzles = []
for lines, expected in data["puzzles"]:
    winners = []
    for perm in sorted(set(itertools.permutations(lines))):
        r = run("\n".join(perm))
        if r["ok"] and r["out"].rstrip("\n") == expected:
            winners.append(list(perm))
    puzzles.append(winners)
res["puzzles"] = puzzles
res["pairs"] = [{"repr": repr(eval(a)), "btype": type(eval(b)).__name__, "atype": type(eval(a)).__name__ if k == "eval" else None} for a, b, k in data["pairs"]]
print(json.dumps(res))
`;

function findPython() {
  for (const cmd of ['python', 'python3', 'py']) {
    const r = spawnSync(cmd, ['--version'], { encoding: 'utf8' });
    if (r.status === 0 && /Python 3\./.test(`${r.stdout}${r.stderr}`)) return cmd;
  }
  return null;
}
const PY = findPython();
let pyResult = null;
function python() {
  if (pyResult) return pyResult;
  const input = JSON.stringify({
    output: G.OUTPUT.map((q) => q.c.join('\n')),
    bugs: G.BUGS.map((q) => [q.c.join('\n'), q.c.map((line, i) => (i === q.b ? q.f : line)).join('\n')]),
    puzzles: G.PUZZLES.map((p) => [p.c, p.o]),
    pairs: G.PAIRS.map((p) => [p.a, p.b, p.k]),
  });
  const r = spawnSync(PY, ['-I', '-c', HARNESS], { input, encoding: 'utf8', timeout: 120000, env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
  assert.equal(r.status, 0, r.stderr);
  pyResult = JSON.parse(r.stdout);
  return pyResult;
}
const pyTest = (name, fn) => test(name, { skip: PY ? false : 'Python 3 bulunamadı' }, fn);
const outOf = (r) => r.out.replace(/\n$/, '');

// ---------- İçerik yapısı ----------
test('every game has enough content at every difficulty', () => {
  for (const [bank, min] of [[G.OUTPUT, 25], [G.BUGS, 20], [G.PUZZLES, 18], [G.PAIRS, 24]]) {
    assert.ok(bank.length >= min, `${bank.length} >= ${min}`);
    assert.equal(new Set(bank.map((q) => q.id)).size, bank.length, 'ids are unique');
    for (const level of G.LEVELS) assert.ok(bank.filter((q) => q.l === level).length >= 5, `${level} has 5+ items`);
  }
  assert.ok(G.MAZES.length >= 5);
});

test('output questions have exactly one correct answer among 4 distinct choices', () => {
  for (const q of G.OUTPUT) {
    assert.equal(q.w.length, 3, q.id);
    assert.equal(new Set([q.o, ...q.w]).size, 4, `${q.id} choices are distinct`);
    assert.ok(q.e && q.e.length > 10, `${q.id} has an explanation`);
    const { choices, answer } = G.outputChoices(q, rng(7));
    assert.equal(choices.length, 4);
    assert.equal(choices[answer], q.o);
    assert.equal(choices.filter((c) => c === q.o).length, 1);
  }
});

test('bug hunter items point at a real line with a different fix', () => {
  for (const q of G.BUGS) {
    assert.ok(Number.isInteger(q.b) && q.b >= 0 && q.b < q.c.length, q.id);
    assert.notEqual(q.c[q.b], q.f, q.id);
    assert.ok(q.g && q.e && q.r, q.id);
  }
});

// ---------- Python ile doğrulama ----------
pyTest('Python: every Output Master answer is the real output and no distractor is', () => {
  const res = python();
  G.OUTPUT.forEach((q, i) => {
    const r = res.output[i];
    assert.ok(r.ok, `${q.id} runs: ${r.err}`);
    assert.equal(outOf(r), q.o, q.id);
    assert.ok(!q.w.includes(outOf(r)), `${q.id} distractor equals the real output`);
  });
});

pyTest('Python: each bug fails as described and the one-line fix gives the goal output', () => {
  const res = python();
  G.BUGS.forEach((q, i) => {
    const [buggy, fixed] = res.bugs[i];
    assert.ok(fixed.ok, `${q.id} fixed code runs: ${fixed.err}`);
    assert.equal(outOf(fixed), q.o, `${q.id} fixed output`);
    if (q.r === 'output') {
      assert.ok(buggy.ok, `${q.id} buggy code should run: ${buggy.err}`);
      assert.notEqual(outOf(buggy), q.o, `${q.id} buggy output must differ`);
    } else {
      assert.equal(buggy.err, q.r, `${q.id} raises ${q.r}`);
    }
  });
});

pyTest('Python: each puzzle has exactly one line order that prints the expected output', () => {
  const res = python();
  G.PUZZLES.forEach((p, i) => {
    assert.deepEqual(res.puzzles[i], [p.c], `${p.id} has a unique solution`);
  });
});

pyTest('Python: memory pairs are true and type labels are correct', () => {
  const res = python();
  G.PAIRS.forEach((p, i) => {
    const r = res.pairs[i];
    assert.equal(r.btype, p.t, `${p.id} type of b`);
    if (p.k === 'eval') {
      assert.equal(r.repr, p.b, `${p.id} repr(a) == b`);
      assert.equal(r.atype, p.t, `${p.id} type of a`);
    } else {
      assert.equal(p.k, 'type');
      assert.equal(p.a, p.t, `${p.id} type name`);
    }
  });
  console.log(`# Python ${res.version}: ${G.OUTPUT.length} çıktı, ${G.BUGS.length} hata, ${G.PUZZLES.length} yapboz, ${G.PAIRS.length} eşleşme doğrulandı`);
});

// ---------- Hafıza destesi ----------
test('memory decks are unambiguous and every pair appears twice', () => {
  for (let seed = 1; seed <= 200; seed += 1) {
    for (const [level, size] of [['easy', 6], ['medium', 6], ['hard', 8], ...G.LEVELS.map((l) => [l, G.rulesFor('memory', l).pairs])]) {
      const deck = G.buildDeck(level, size, rng(seed));
      assert.equal(deck.length, size * 2);
      assert.equal(new Set(deck.map((c) => c.text)).size, deck.length, 'card texts are unique');
      const pairs = [...new Set(deck.map((c) => c.pair))].map((id) => G.PAIRS.find((p) => p.id === id));
      pairs.forEach((p) => assert.equal(deck.filter((c) => c.pair === p.id).length, 2));
      for (const p of pairs.filter((x) => x.k === 'type')) {
        assert.ok(!pairs.some((q) => q !== p && q.t === p.a), `${p.a} would match two cards (seed ${seed})`);
      }
    }
  }
  assert.equal(G.memoryPoints(6, 6), 100);
  assert.equal(G.memoryPoints(8, 6), 84);
  assert.equal(G.memoryPoints(100, 6), 10);
});

// ---------- Kod Yapbozu ----------
test('puzzle check accepts only the correct order and shuffles never start solved', () => {
  for (const p of G.PUZZLES) {
    assert.ok(G.checkPuzzle(p, p.c.slice()).solved);
    const swapped = p.c.slice();
    [swapped[0], swapped[1]] = [swapped[1], swapped[0]];
    const res = G.checkPuzzle(p, swapped);
    assert.equal(res.solved, false);
    assert.equal(res.correct, p.c.length - 2);
    assert.equal(G.checkPuzzle(p, p.c.slice(1)).solved, false, 'missing line');
    for (let seed = 1; seed <= 50; seed += 1) {
      const order = G.puzzleShuffle(p, rng(seed));
      assert.deepEqual([...order].sort((a, b) => a - b), p.c.map((_, i) => i));
      assert.equal(G.checkPuzzle(p, order.map((i) => p.c[i])).solved, false, `${p.id} seed ${seed}`);
    }
  }
  assert.equal(G.puzzlePoints(0), 10);
  assert.equal(G.puzzlePoints(1), 7);
  assert.equal(G.puzzlePoints(9), 2);
});

// ---------- Kod Labirenti yorumlayıcısı ----------
test('maze: every sample solution solves its level within par and the limit', () => {
  for (const m of G.MAZES) {
    const res = G.runMaze(m, m.sample);
    assert.ok(res.ok && res.solved, `${m.id}: ${res.error && res.error.msg}`);
    assert.equal(res.count, m.par, m.id);
    assert.ok(m.par <= m.limit, m.id);
    assert.equal(m.grid.join('').split('S').length - 1, 1);
    assert.equal(m.grid.join('').split('G').length - 1, 1);
    assert.ok(m.grid.every((row) => row.length === m.grid[0].length), `${m.id} is rectangular`);
  }
  assert.equal(G.mazePoints(3, G.MAZES[0]), 15);
  assert.equal(G.mazePoints(4, G.MAZES[0]), 10);
});

test('maze: walls, map edges and unfinished programs', () => {
  const corridor = { grid: ['S..G'], limit: 10, par: 3 };
  const wall = G.runMaze(G.MAZES[1], 'ileri()\nileri()\nileri()');
  assert.equal(wall.ok, false);
  assert.equal(wall.error.msg, 'Robot duvara çarptı.');
  assert.equal(wall.error.line, 3);
  assert.equal(wall.trace.length, 3, 'start + two moves before the crash');
  const edge = G.runMaze(corridor, 'sola_don()\nileri()');
  assert.equal(edge.error.msg, 'Robot haritanın dışına çıkamaz.');
  const short = G.runMaze(corridor, 'ileri()');
  assert.equal(short.ok, true);
  assert.equal(short.solved, false);
  const turned = G.runMaze(corridor, 'saga_don()\nsağa_dön()\nsola_don()\nsola_don()\nfor k in range(3):\n    ileri()  # yorum');
  assert.ok(turned.solved, 'aliases and comments work');
  assert.deepEqual(turned.trace.at(-1), { r: 0, c: 3, dir: 0, line: 6 });
});

test('maze: infinite loops and huge loops stop at the step limit', () => {
  const corridor = { grid: ['S..G'], limit: 10, par: 3 };
  const spin = G.runMaze(corridor, 'while not hedefte():\n    sola_don()');
  assert.equal(spin.ok, false);
  assert.equal(spin.error.msg, 'Robot çok uzun çalıştı; sonsuz döngü olabilir.');
  assert.ok(spin.trace.length <= G.MAX_STEPS + 1);
  const nested = G.runMaze(corridor, 'for a in range(20):\n    for b in range(20):\n        for c in range(20):\n            sola_don()');
  assert.equal(nested.error.msg, 'Robot çok uzun çalıştı; sonsuz döngü olabilir.');
  const zero = G.runMaze(corridor, 'for i in range(0):\n    ileri()');
  assert.ok(zero.ok && !zero.solved);
});

test('maze: parser rejects unknown code, bad indentation and over-limit programs', () => {
  const corridor = { grid: ['S..G'], limit: 3, par: 3 };
  const cases = [
    ['', 'Program boş. Bir komut ekle.', 1],
    ['# sadece yorum', 'Program boş. Bir komut ekle.', 1],
    ['__import__("os").system("calc")', 'Bilinmeyen komut: {cmd}', 1],
    ['ileri()\nprint(1)', 'Bilinmeyen komut: {cmd}', 2],
    ['ileri', 'Bilinmeyen komut: {cmd}', 1],
    ['  ileri()', 'Girinti 4 boşluğun katı olmalı.', 1],
    ['ileri()\n    ileri()', 'Beklenmeyen girinti.', 2],
    ['for i in range(3):\nileri()', 'Blok boş: bu satırdan sonra 4 boşluk içeride bir komut olmalı.', 1],
    ['while not hedefte():', 'Blok boş: bu satırdan sonra 4 boşluk içeride bir komut olmalı.', 1],
    ['for i in range(21):\n    ileri()', 'range() içine 0 ile 20 arasında bir sayı yaz.', 1],
    ['for i in range(n):\n    ileri()', 'Bilinmeyen komut: {cmd}', 1],
    ['while True:\n    ileri()', 'Bilinmeyen komut: {cmd}', 1],
  ];
  for (const [src, msg, line] of cases) {
    const res = G.runMaze(corridor, src);
    assert.equal(res.ok, false, src);
    assert.equal(res.error.msg, msg, src);
    assert.equal(res.error.line, line, src);
  }
  const tooMany = G.runMaze(corridor, 'ileri()\nileri()\nileri()\nsola_don()');
  assert.equal(tooMany.error.msg, 'En fazla {n} komut kullanabilirsin (şu an {count}).');
  assert.deepEqual(tooMany.error.vars, { n: 3, count: 4 });
  const long = G.parseMaze(Array(G.MAX_LINES + 1).fill('ileri()').join('\n'));
  assert.equal(long.error.msg, 'Seviye kodu {n} satırı geçemez.');
  assert.equal(G.parseMaze('ileri()\r\n\tileri()').error.msg, 'Beklenmeyen girinti.', 'tab counts as 4 spaces');
  assert.equal(G.parseMaze('for i in range(2):\n    ileri()\n    sola_don()\nileri()').count, 4);
});

// ---------- Ödül tavanı ve skor kaydı ----------
const DAY = '2026-12-01';
test('each game rewards only its first 3 finishes per day', () => {
  const s = G.freshState(DAY);
  const xp = [1, 2, 3, 4].map(() => G.recordFinish(s, { game: 'bug', score: 60, max: 60 }).xp);
  assert.deepEqual(xp, [20, 20, 20, 0]);
  assert.equal(G.rewardsLeft(s, 'bug'), 0);
  assert.equal(G.rewardsLeft(s, 'output'), 3);
  assert.equal(s.daily.xp, 60);
});

test('total game XP per day is capped across all games', () => {
  const s = G.freshState(DAY);
  let total = 0;
  for (const game of G.GAMES) for (let i = 0; i < 3; i += 1) total += G.recordFinish(s, { game, score: 50, max: 100 }).xp;
  assert.equal(total, G.DAILY_XP_CAP);
  assert.equal(G.xpLeft(s), 0);
  assert.equal(G.recordFinish(G.freshState(DAY), { game: 'output', score: 0, max: 170 }).xp, 0, 'no XP for score 0');
  assert.equal(G.recordFinish(G.freshState(DAY), { game: 'output', score: 1, max: 170 }).xp, 2, 'minimum 2 XP');
  assert.equal(G.recordFinish(G.freshState(DAY), { game: 'output', score: 999, max: 170 }).xp, 20, 'score above max is clamped');
  assert.equal(G.recordFinish(G.freshState(DAY), { game: 'hack', score: 10, max: 10 }).xp, 0, 'unknown game');
});

test('best scores and maze progress are saved; a new day resets only the daily counters', () => {
  const s = G.freshState(DAY);
  assert.equal(G.recordFinish(s, { game: 'memory', score: 84, max: 100 }).newBest, true);
  assert.equal(G.recordFinish(s, { game: 'memory', score: 60, max: 100 }).newBest, false);
  assert.equal(s.best.memory, 84);
  assert.equal(G.mazeUnlocked(s, 1), false);
  G.recordFinish(s, { game: 'maze', score: 10, max: 15, mazeId: 'm1', mazeCount: 5 });
  G.recordFinish(s, { game: 'maze', score: 15, max: 15, mazeId: 'm1', mazeCount: 3 });
  G.recordFinish(s, { game: 'maze', score: 10, max: 15, mazeId: 'm1', mazeCount: 4 });
  assert.equal(s.maze.m1, 3, 'fewest commands is kept');
  assert.equal(s.best.maze, 1, 'maze best = solved levels');
  assert.equal(G.mazeUnlocked(s, 1), true);
  const stored = JSON.parse(JSON.stringify(s));
  const same = G.normalizeState(stored, DAY);
  assert.deepEqual(same, s);
  const tomorrow = G.normalizeState(stored, '2026-12-02');
  assert.deepEqual(tomorrow.daily, { date: '2026-12-02', finishes: {}, xp: 0 });
  assert.equal(tomorrow.best.memory, 84);
  assert.equal(tomorrow.maze.m1, 3);
});

test('corrupt or tampered save data cannot crash or raise the cap', () => {
  for (const bad of [null, 'x', 42, [], { best: 'x' }, { daily: { date: DAY, finishes: [], xp: 'a' } }]) {
    assert.deepEqual(G.normalizeState(bad, DAY), G.freshState(DAY));
  }
  const tampered = G.normalizeState({ best: { output: -5, bug: 'x', puzzle: 30 }, level: 'god', maze: { m1: 3, evil: 9 }, daily: { date: DAY, finishes: { output: -3 }, xp: -100 } }, DAY);
  assert.deepEqual(tampered.best, { puzzle: 30 });
  assert.deepEqual(tampered.maze, { m1: 3 });
  assert.equal(tampered.level, null);
  assert.equal(tampered.daily.xp, 0);
  assert.equal(G.rewardsLeft(tampered, 'output'), 3);
});

// ---------- Zorluk ve puanlama ----------
test('difficulty picks, recommendation and combo scoring', () => {
  assert.equal(G.recommendLevel(0), 'easy');
  assert.equal(G.recommendLevel(12), 'medium');
  assert.equal(G.recommendLevel(40), 'hard');
  for (const level of G.LEVELS) {
    const picked = G.pickItems(G.OUTPUT, level, 10, rng(3));
    assert.equal(picked.length, 10);
    assert.equal(new Set(picked).size, 10);
    assert.ok(picked.every((q) => q.l === level), level);
  }
  const all = G.pickItems(G.BUGS, 'easy', 12, rng(5));
  assert.equal(all.length, 12, 'fills from the nearest level');
  assert.ok(all.slice(0, 7).every((q) => q.l === 'easy'));
  assert.ok(all.slice(7).every((q) => q.l === 'medium'));
  assert.deepEqual([1, 2, 3, 6, 7, 20].map(G.comboPoints), [10, 12, 14, 20, 20, 20]);
  assert.equal(G.outputMax(10), 170);
});

// ---------- Zorluk kuralları, yıldız ve öneri ----------
test('difficulty rules really differ and fit the content pools', () => {
  const r = (game) => G.LEVELS.map((l) => G.rulesFor(game, l));
  const [oe, om, oh] = r('output');
  assert.ok(oe.time > om.time && om.time > oh.time, 'less time on harder levels');
  const [be, , bh] = r('bug');
  assert.ok(be.tries > bh.tries, 'fewer tries on hard');
  const puzzles = r('puzzle').map((x) => x.count);
  assert.ok(puzzles[0] < puzzles[2]);
  const mem = r('memory');
  assert.ok(mem[0].pairs < mem[1].pairs && mem[1].pairs < mem[2].pairs, 'more cards on harder levels');
  assert.ok(mem[0].peek > mem[2].peek, 'shorter peek on hard');
  const maze = r('maze');
  assert.ok(maze[0].reveal < maze[2].reveal && maze[0].tip && !maze[2].tip);
  for (const level of G.LEVELS) {
    for (const [game, bank, key] of [['output', G.OUTPUT, 'count'], ['bug', G.BUGS, 'count'], ['puzzle', G.PUZZLES, 'count']]) {
      const n = G.rulesFor(game, level)[key];
      const picked = G.pickItems(bank, level, n, rng(9));
      assert.equal(picked.length, n, `${game} ${level}`);
      assert.ok(picked.every((q) => q.l === level), `${game} ${level} stays in its own pool`);
    }
  }
  assert.deepEqual(G.rulesFor('output', 'god'), G.rulesFor('output', 'medium'), 'unknown level falls back to medium');
});

test('stars follow the score ratio and suggestions move one level', () => {
  assert.deepEqual([[170, 170], [153, 170], [102, 170], [51, 170], [50, 170], [0, 170], [5, 0]].map(([s, m]) => G.starsFor(s, m)), [3, 3, 2, 1, 0, 0, 3]);
  assert.equal(G.suggestLevel('easy', 3, false), 'medium');
  assert.equal(G.suggestLevel('hard', 3, false), null);
  assert.equal(G.suggestLevel('medium', 2, false), null);
  assert.equal(G.suggestLevel('medium', 1, false), 'easy');
  assert.equal(G.suggestLevel('hard', 3, true), 'medium', 'timeout counts as failure');
  assert.equal(G.suggestLevel('easy', 0, true), null);
  assert.equal(G.suggestLevel('x', 3, false), null);
});
