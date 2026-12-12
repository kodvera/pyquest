// Beklenen çıktıyı kopyalayıp print("...") ile dersi geçmek engellenir; doğru çözümler engellenmez.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const P = require('../practice.js');
const { loadCurriculum } = require('./helpers/curriculum.js');

const lesson = {
  track: 'python',
  expectedOutput: '1\n4\n9\n16',
  solution: 'for i in range(1, 5):\n    print(i * i)',
};

test('printing the expected output as text is caught', () => {
  assert.deepEqual(P.copiedOutputLines('print("1\\n4\\n9\\n16")', lesson), ['1', '4', '9', '16']);
  assert.deepEqual(P.copiedOutputLines("for i in range(1):\n    print('1')\nprint(4)\nprint(9)\nprint(16)", lesson), ['1', '4', '9', '16']);
  assert.deepEqual(P.copiedOutputLines('print("""1\n4\n9\n16""")', lesson), ['1', '4', '9', '16']);
  assert.deepEqual(P.copiedOutputLines("print(r'16')", lesson), ['16']);
});

test('real solutions, comments and computed f-strings are not caught', () => {
  assert.deepEqual(P.copiedOutputLines(lesson.solution, lesson), []);
  assert.deepEqual(P.copiedOutputLines('kare = [i ** 2 for i in range(1, 5)]\nfor k in kare:\n    print(k)  # "16"', lesson), []);
  assert.deepEqual(P.copiedOutputLines('for i in range(1, 5):\n    print(f"{i * i}")', lesson), []);
  const greet = { track: 'python', expectedOutput: 'Ada: 95 puan', solution: 'isim = "Ada"\npuan = 95\nprint(f"{isim}: {puan} puan")' };
  assert.deepEqual(P.copiedOutputLines('print("Ada: 95 puan")', greet), ['Ada: 95 puan']);
  assert.deepEqual(P.copiedOutputLines('isim = "Ada"\nprint(isim + ": " + str(95) + " puan")', greet), []);
  assert.deepEqual(P.copiedOutputLines('print(f"Ada: 95 puan")', greet), ['Ada: 95 puan'], 'an f-string with nothing computed is still a copy');
});

test('text the lesson itself prints is allowed', () => {
  const hello = { track: 'python', expectedOutput: 'Merhaba Python!', solution: 'print("Merhaba Python!")' };
  assert.deepEqual(P.copiedOutputLines("print('Merhaba Python!')", hello), []);
});

test('JavaScript strings and template literals', () => {
  const js = { track: 'js', expectedOutput: '10', solution: 'function ikiKati(x) { return x * 2; }\nconsole.log(ikiKati(5));' };
  assert.deepEqual(P.copiedOutputLines('console.log("10");', js), ['10']);
  assert.deepEqual(P.copiedOutputLines('console.log(10);', js), ['10']);
  assert.deepEqual(P.copiedOutputLines('console.log(`10`);', js), ['10']);
  assert.deepEqual(P.copiedOutputLines('const x = 5;\nconsole.log(`${x * 2}`); // "10"', js), []);
});

// Her ders, her iki dilde: resmi çözüm hiç engellenmez; gizli testi olmayan derslerde çıktıyı kopyalamak engellenir.
// Kalan dersler çıktıyı zaten kendisi yazdırır (ör. print("Merhaba")); onları yalnız istenen yapılar (need) korur.
const PRINTING_IS_THE_TASK = [2, 6, 12, 16, 19, 28, 33, 61, 101, 105, 111];

for (const lang of ['tr', 'en']) {
  test(`[${lang}] no lesson solution is flagged, and copying the output fails every other lesson`, () => {
    const open = [];
    for (const item of loadCurriculum(lang).LESSONS) {
      assert.deepEqual(P.copiedOutputLines(item.solution, item), [], `lesson ${item.id} solution flagged`);
      const cheat = item.track === 'js' ? `console.log(${JSON.stringify(item.expectedOutput)});` : `print(${JSON.stringify(item.expectedOutput)})`;
      const hidden = P.testsFor(item.id, lang, item).length > 0;
      if (!hidden && P.copiedOutputLines(cheat, item).length === 0) open.push(item.id);
    }
    assert.deepEqual(open.sort((a, b) => a - b), PRINTING_IS_THE_TASK);
  });
}
