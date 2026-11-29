
// Ek bölümler 15-19: modern Python, hata ayıklama ve test, Git ve paketleme, SQLite, eşzamanlılık.
// Dersler yalnızca yeni bölümlerdedir; id 123'ten başlar. Kod iki dilde ortaktır (İngilizce isimler).
// Bu dosya lessons-pro.js'teki proChapter / proLesson yardımcılarını kullanır ve lessons-en.js'ten ÖNCE yüklenir.
// Her derste: goals (hedefler), prereqs (ön koşul ders id'leri), gizli testler (tests) ve rehber (guide) vardır.
// Gömülü Python 3.14 (Pyodide) üzerinde doğrulandı. Thread, subprocess ve asyncio.run çalışmadığı için
// ilgili konular kavramsal anlatılır ya da saf Python ile benzetilir.
const py = (strings, ...values) => String.raw(strings, ...values).replace(/^\n|\n$/g, '');

// Bölümler "extra": mevcut "Python Mühendisi" rozetini ve bölüm sınavı şampiyonluğunu geriye dönük kilitlemez.
proChapter('modern-pro', '#06b6d4',
  ['Bölüm 15: Modern Python ve Komut Satırı', 'match/case ile desen eşleme, argparse ile komut satırı araçları', 'Uzman'],
  ['Part 15: Modern Python and the Command Line', 'Pattern matching with match/case and command-line tools with argparse', 'Expert']);
proChapter('debug-test', '#ef4444',
  ['Bölüm 16: Hata Ayıklama ve Test', 'Traceback okuma, pdb, pytest tarzı testler, unittest ve mock', 'Uzman'],
  ['Part 16: Debugging and Testing', 'Reading tracebacks, pdb, pytest-style tests, unittest and mock', 'Expert']);
proChapter('tooling-pro', '#8b5cf6',
  ['Bölüm 17: Git ve Paketleme', 'Git’in çalışma modeli, paket yapısı, pyproject.toml ve sürümleme', 'Uzman'],
  ['Part 17: Git and Packaging', 'How Git works, package layout, pyproject.toml and versioning', 'Expert']);
proChapter('database-pro', '#22c55e',
  ['Bölüm 18: SQLite ile Veritabanı', 'SQL, güvenli sorgular, işlemler, JOIN ve depo sınıfı', 'Uzman'],
  ['Part 18: Databases with SQLite', 'SQL, safe queries, transactions, JOIN and a repository class', 'Expert']);
proChapter('concurrency-pro', '#f97316',
  ['Bölüm 19: Eşzamanlılık: async ve await', 'Eşyordamlar ve olay döngüsünün çalışma mantığı', 'Uzman'],
  ['Part 19: Concurrency: async and await', 'Coroutines and how an event loop works', 'Expert']);
['modern-pro', 'debug-test', 'tooling-pro', 'database-pro', 'concurrency-pro'].forEach((id) => {
  CHAPTERS.find((chapter) => chapter.id === id).extra = true;
});

// ======================= BÖLÜM 15: MODERN PYTHON VE KOMUT SATIRI =======================
proLesson(123, 'modern-pro', 150, {
  prereqs: [6, 11, 19],
  starter: py`
def describe(command):
    return "unknown"

for command in ["start", "stop", "pause", "exit", "quit", "dance"]:
    print(command, "->", describe(command))`,
  solution: py`
def describe(command):
    match command:
        case "start":
            return "starting"
        case "stop" | "pause":
            return "waiting"
        case "exit" | "quit":
            return "bye"
        case _:
            return "unknown"

for command in ["start", "stop", "pause", "exit", "quit", "dance"]:
    print(command, "->", describe(command))`,
  out: 'start -> starting\nstop -> waiting\npause -> waiting\nexit -> bye\nquit -> bye\ndance -> unknown',
  need: ['match', 'case'],
  tests: [{ append: 'print(describe("STOP"))\nprint(describe(5))', out: 'unknown\nunknown' }],
  examples: [
    py`
def grade(score):
    match score:
        case 100:
            return "perfect"
        case n if n >= 50:
            return "pass"
        case _:
            return "fail"

print(grade(100), grade(70), grade(10))`,
    py`
def one_only(x):
    match x:
        case 1:
            return "one"

print(one_only(1), one_only(2))`,
  ],
  steps: ['match command:', 'case "stop" | "pause":', 'case _:  (nothing else matched)'],
  quiz: [['case', '"stop"', '|', '"pause"', ':'], ['case "stop" or "pause":', 'elif']],
}, {
  short: 'match / case', title: 'match / case: Desen Eşleme (Python 3.10+)',
  intro: 'Bir değeri birçok olasılıkla karşılaştırmak için uzun `if / elif` zincirleri yazarsın. `match` ifadesi aynı işi daha okunur yapar: değeri sırayla `case` desenleriyle karşılaştırır ve ilk uyanın bloğunu çalıştırır. Bu özellik **Python 3.10** ile geldi; PyQuest’in gömülü Python 3.14 sürümünde çalışır.',
  goals: ['`match` ve `case` ile bir değeri desenlerle karşılaştırmak', '`|` ile birden çok değeri tek `case` içinde birleştirmek', '`_` ile “hiçbiri uymadı” durumunu yakalamak', '`case n if ...` ile koşullu (guard) desen yazmak'],
  task: 'describe(command) fonksiyonunu match ile yaz: "start" → "starting", "stop" veya "pause" → "waiting", "exit" veya "quit" → "bye", başka her şey → "unknown".',
  hint: 'Her seçenek için bir `case` yaz. Birden çok değeri `|` ile ayır. Son `case _:` her şeye uyar.',
  guide: [
    { h: 'match nasıl çalışır?' },
    'Python `match` satırındaki değeri alır ve `case` desenlerini **yukarıdan aşağıya** dener. İlk uyan desenin bloğu çalışır, diğerlerine bakılmaz. Hiçbiri uymazsa ve `case _` yoksa hiçbir şey olmaz.',
    { ex: 1 },
    { h: 'Desen türleri (bu derste)' },
    { list: ['**Sabit**: `case "start":` değer tam olarak eşitse uyar.', '**Veya**: `case "stop" | "pause":` iki değerden biri yeterlidir.', '**Joker**: `case _:` her şeye uyar; genelde son sıraya yazılır.', '**Yakalama + koşul**: `case n if n >= 50:` değeri `n` adına bağlar, koşul doğruysa uyar.'] },
    { ex: 0 },
    { h: 'Satır satır' },
    { list: ['`match command:` karşılaştırılacak değer `command`’dır.', '`case "start":` büyük-küçük harfe duyarlıdır; `"STOP"` bu desene uymaz.', '`return` ilk uyan dalda fonksiyonu bitirir; aşağıdaki desenler denenmez.', '`case _:` en sondadır; tanımadığımız komutlar buraya düşer.'] },
    { h: 'Gerçek hayattan' },
    'Komut yorumlayıcıları (“start”, “stop”), oyunlardaki tuş eşlemeleri ve HTTP durum kodlarına göre davranış seçmek `match` için tipik yerlerdir.',
    { h: 'Sık yapılan hatalar' },
    { list: ['`case "stop" or "pause":` yazmak: desenlerde `or` değil `|` kullanılır.', '`case _:` koymayı unutmak: bilinmeyen değerde fonksiyon sessizce `None` döndürür.', '`case _:` satırını başa yazmak: her şeye uyduğu için altındakilere hiç sıra gelmez.', 'Bir değişken adını sabit sanmak: `case limit:` değeri karşılaştırmaz, yeni bir ad **yakalar**.'] },
    { warn: '`match/case` Python 3.9 ve öncesinde `SyntaxError` verir. Eski sürümü hedefleyen projelerde `if / elif` kullanmaya devam et.' },
    { sum: ['`match` değeri `case` desenleriyle sırayla karşılaştırır.', '`|` birden çok seçeneği birleştirir, `_` geri kalan her şeyi yakalar.', 'Python 3.10 ve üstü gerekir.'] },
  ],
  checks: [
    ['`case "a" | "b":` ne anlama gelir?', ['"a" veya "b" ise uyar', '"a" ve "b" ise uyar', '"a" + "b" değerini arar', 'Sözdizimi hatasıdır'], 0, '`|` desenlerde “veya” demektir.'],
    ['Hiçbir `case` uymazsa ve `case _` yoksa ne olur?', ['Hiçbir şey çalışmaz, program devam eder', 'ValueError fırlatılır', 'İlk case çalışır', 'Program kapanır'], 0, 'match bloğu sessizce atlanır; bu yüzden `case _` koymak güvenlidir.'],
    ['`match` hangi Python sürümüyle geldi?', ['3.10', '2.7', '3.6', '3.14’te kaldırıldı'], 0, 'Desen eşleme PEP 634 ile Python 3.10’a eklendi.'],
  ],
  steps: ['Değer match’e verilir.', 'Desenler sırayla denenir.', 'Hiçbiri uymazsa joker devreye girer.'],
  quiz: 'stop veya pause için tek bir case satırı kur:',
}, {
  short: 'match / case', title: 'match / case: Pattern Matching (Python 3.10+)',
  intro: 'To compare one value with many possibilities you write long `if / elif` chains. The `match` statement does the same job more readably: it tries the value against `case` patterns in order and runs the block of the first one that fits. It arrived in **Python 3.10** and works in the Python 3.14 embedded in PyQuest.',
  goals: ['Compare a value with patterns using `match` and `case`', 'Combine several values in one `case` with `|`', 'Catch “nothing matched” with `_`', 'Write a guarded pattern with `case n if ...`'],
  task: 'Write describe(command) with match: "start" → "starting", "stop" or "pause" → "waiting", "exit" or "quit" → "bye", anything else → "unknown".',
  hint: 'Write one `case` per option. Separate several values with `|`. The last `case _:` fits everything.',
  guide: [
    { h: 'How match works' },
    'Python takes the value on the `match` line and tries the `case` patterns **from top to bottom**. The first pattern that fits runs its block and the rest are skipped. If none fits and there is no `case _`, nothing happens.',
    { ex: 1 },
    { h: 'Pattern kinds (in this lesson)' },
    { list: ['**Literal**: `case "start":` fits when the value is exactly equal.', '**Or**: `case "stop" | "pause":` either value is enough.', '**Wildcard**: `case _:` fits anything; usually last.', '**Capture + guard**: `case n if n >= 50:` binds the value to `n` and fits if the condition is true.'] },
    { ex: 0 },
    { h: 'Line by line' },
    { list: ['`match command:` the value being compared is `command`.', '`case "start":` is case sensitive; `"STOP"` does not fit that pattern.', '`return` ends the function in the first matching branch; later patterns are not tried.', '`case _:` comes last; commands we do not know fall into it.'] },
    { h: 'In real life' },
    'Command interpreters (“start”, “stop”), key mappings in games and choosing behaviour from HTTP status codes are typical places for `match`.',
    { h: 'Common mistakes' },
    { list: ['Writing `case "stop" or "pause":`: patterns use `|`, not `or`.', 'Forgetting `case _:`: an unknown value makes the function quietly return `None`.', 'Putting `case _:` first: it fits everything, so the cases below never get a turn.', 'Mistaking a name for a constant: `case limit:` does not compare, it **captures** into a new name.'] },
    { warn: '`match/case` is a `SyntaxError` in Python 3.9 and older. For projects targeting older versions keep using `if / elif`.' },
    { sum: ['`match` tries `case` patterns in order.', '`|` joins options, `_` catches the rest.', 'Needs Python 3.10 or newer.'] },
  ],
  checks: [
    ['What does `case "a" | "b":` mean?', ['Fits if the value is "a" or "b"', 'Fits if the value is "a" and "b"', 'Looks for the value "a" + "b"', 'It is a syntax error'], 0, '`|` means “or” in patterns.'],
    ['What happens if no `case` fits and there is no `case _`?', ['Nothing runs and the program continues', 'ValueError is raised', 'The first case runs', 'The program exits'], 0, 'The match block is silently skipped, so `case _` is the safe habit.'],
    ['Which Python version introduced `match`?', ['3.10', '2.7', '3.6', 'Removed in 3.14'], 0, 'Pattern matching was added to Python 3.10 by PEP 634.'],
  ],
  steps: ['The value goes into match.', 'Patterns are tried in order.', 'The wildcard catches the rest.'],
  quiz: 'Build one case line for stop or pause:',
});

proLesson(124, 'modern-pro', 170, {
  prereqs: [123, 73, 24],
  starter: py`
from dataclasses import dataclass

@dataclass
class Point:
    x: int
    y: int

def handle(event):
    return "ignored"

events = [{"type": "click", "pos": (3, 4)}, {"type": "key", "key": "a"}, Point(0, 0), Point(5, 0), [9, 8, 7], "noise"]
for event in events:
    print(handle(event))`,
  solution: py`
from dataclasses import dataclass

@dataclass
class Point:
    x: int
    y: int

def handle(event):
    match event:
        case {"type": "click", "pos": (x, y)}:
            return f"click at {x},{y}"
        case {"type": "key", "key": key}:
            return f"key {key}"
        case Point(x=0, y=0):
            return "origin"
        case Point(x=x, y=0):
            return f"on x axis at {x}"
        case [first, *rest]:
            return f"{len(rest) + 1} items, first {first}"
        case _:
            return "ignored"

events = [{"type": "click", "pos": (3, 4)}, {"type": "key", "key": "a"}, Point(0, 0), Point(5, 0), [9, 8, 7], "noise"]
for event in events:
    print(handle(event))`,
  out: 'click at 3,4\nkey a\norigin\non x axis at 5\n3 items, first 9\nignored',
  need: ['match', 'case', 'Point('],
  tests: [{ append: 'print(handle([]))\nprint(handle({"type": "click"}))\nprint(handle(Point(2, 3)))\nprint(handle(["only"]))', out: 'ignored\nignored\nignored\n1 items, first only' }],
  examples: [
    py`
def first_and_rest(items):
    match items:
        case []:
            return "empty"
        case [only]:
            return f"one item: {only}"
        case [first, *rest]:
            return f"{first} then {len(rest)} more"

print(first_and_rest([]), first_and_rest([1]), first_and_rest([1, 2, 3]), first_and_rest("abc"))`,
    py`
config = {"mode": "dark", "size": 12, "extra": True}
match config:
    case {"mode": mode, "size": size}:
        print(mode, size)`,
  ],
  steps: ['case {"type": "key", "key": k}', 'case Point(x=0, y=0)', 'case [first, *rest]'],
  quiz: [['case', '[first, *rest]', ':'], ['case [first, rest*]:', 'if']],
}, {
  short: 'Yapısal desenler', title: 'match ile Yapıyı Eşlemek: Liste, Sözlük, Sınıf',
  intro: '`match` yalnızca sabitleri değil **verinin şeklini** de eşleyebilir: liste uzunluğu, sözlükteki anahtarlar, bir sınıfın nitelikleri. Eşleşirken parçalar aynı anda değişkenlere bağlanır. Böylece bir `if` zinciri, `isinstance` ve indeksleme tek bir okunur `case` içinde toplanır.',
  goals: ['Liste desenleriyle (`[first, *rest]`) dizileri eşlemek', 'Sözlük desenleriyle gerekli anahtarları kontrol edip değerleri yakalamak', 'Sınıf desenleriyle (`Point(x=0, y=0)`) nesnelerin niteliklerini eşlemek', 'Desen sırasının sonucu nasıl değiştirdiğini açıklamak'],
  task: 'handle(event) fonksiyonunu tamamla: tıklama sözlüğü → "click at x,y", tuş sözlüğü → "key a", Point(0, 0) → "origin", y’si 0 olan Point → "on x axis at x", dolu liste → "<n> items, first <ilk>", geri kalan → "ignored".',
  hint: 'Özel desenleri genel olanlardan önce yaz. Sözlük deseni `{"type": "click", "pos": (x, y)}` ilgili anahtarlar varsa uyar; fazladan anahtarlar sorun olmaz.',
  guide: [
    { h: 'Liste (dizi) desenleri' },
    '`[first, *rest]` en az bir elemanlı bir diziyle eşleşir; ilk eleman `first`, kalanlar yeni bir liste olarak `rest` adına bağlanır. `[]` boş listeye, `[only]` tek elemanlı listeye uyar. **Metinler dizi deseniyle eşleşmez**: `"abc"` bir liste gibi ayrıştırılmaz.',
    { ex: 0 },
    { h: 'Sözlük desenleri' },
    'Desendeki anahtarların hepsi sözlükte varsa uyar. Sözlükte fazladan anahtarlar olabilir. Değerler sabit olabilir (`"type": "click"`) ya da bir ada bağlanabilir (`"key": key`).',
    { ex: 1 },
    { h: 'Sınıf desenleri' },
    '`Point(x=0, y=0)` önce nesnenin `Point` olup olmadığına, sonra niteliklerine bakar. `Point(x=x, y=0)` ise `y` sıfırsa `x` niteliğini yeni bir ada bağlar.',
    { h: 'Satır satır' },
    { list: ['`{"type": "click", "pos": (x, y)}`: sözlük, `type` değeri `"click"`, `pos` iki elemanlı bir demet.', '`Point(x=0, y=0)` önce, `Point(x=x, y=0)` sonra gelir; sıra tersine olsaydı orijin de “x ekseninde” sayılırdı.', '`[first, *rest]` sondan bir önce: Point ve sözlükler zaten daha önce yakalandı.', '`case _` hiçbirine uymayanları, örneğin `"noise"` metnini ve boş listeyi karşılar.'] },
    { h: 'Gerçek hayattan' },
    'API’den gelen JSON olayları (`{"type": "click", ...}`), komut satırı argüman listeleri ve soyut sözdizimi ağaçları bu desenlerle işlenir.',
    { h: 'Sık yapılan hatalar' },
    { list: ['Genel deseni özel desenin üstüne yazmak: özel `case` hiç çalışmaz.', 'Sözlük deseninde anahtarı tırnaksız yazmak.', 'Sınıf deseninde parantezi unutup `case Point:` yazmak (bu bir yakalamadır, tür kontrolü yapmaz).', 'Metnin liste gibi eşleşeceğini sanmak.'] },
    { sum: ['Desenler verinin şeklini eşler ve parçaları adlara bağlar.', 'Liste: `[a, *rest]`, sözlük: `{"k": v}`, sınıf: `Sinif(nitelik=değer)`.', 'Özelden genele doğru sırala.'] },
  ],
  checks: [
    ['`case [first, *rest]:` boş listeyle (`[]`) eşleşir mi?', ['Hayır, en az bir eleman gerekir', 'Evet, first None olur', 'Evet, rest boş kalır', 'Hata verir'], 0, 'İlk elemanı bağlamak için en az bir eleman bulunmalıdır; boş liste `case []` ile yakalanır.'],
    ['Sözlük deseni `{"type": "key"}` içinde fazladan anahtarlar olan bir sözlüğe uyar mı?', ['Evet, fazladan anahtarlar önemsenmez', 'Hayır, anahtarlar birebir aynı olmalı', 'Yalnızca anahtar sayısı eşitse', 'Hata verir'], 0, 'Desendeki anahtarların bulunması yeterlidir.'],
    ['`case Point(x=0, y=0)` neye bakar?', ['Nesnenin Point olup olmadığına ve niteliklerine', 'Sadece sınıf adına', 'Sadece nitelik adlarına', 'Nesneyi oluşturur'], 0, 'Sınıf deseni hem türü hem nitelik değerlerini kontrol eder.'],
  ],
  steps: ['Sözlük deseni anahtarları ve değerleri eşler.', 'Sınıf deseni türü ve nitelikleri kontrol eder.', 'Liste deseni ilk elemanı ve kalanı ayırır.'],
  quiz: 'İlk elemanı ve kalanı ayıran liste desenini kur:',
}, {
  short: 'Structural patterns', title: 'Matching Shapes with match: Lists, Dicts, Classes',
  intro: '`match` can match not only constants but the **shape of data**: a list’s length, the keys in a dictionary, the attributes of a class. Parts are bound to variables while matching. An `if` chain, `isinstance` and indexing collapse into one readable `case`.',
  goals: ['Match sequences with list patterns (`[first, *rest]`)', 'Check required keys and capture values with dict patterns', 'Match object attributes with class patterns (`Point(x=0, y=0)`)', 'Explain how pattern order changes the result'],
  task: 'Complete handle(event): click dict → "click at x,y", key dict → "key a", Point(0, 0) → "origin", a Point with y 0 → "on x axis at x", a non-empty list → "<n> items, first <first>", everything else → "ignored".',
  hint: 'Write specific patterns before general ones. The dict pattern `{"type": "click", "pos": (x, y)}` fits when those keys exist; extra keys are fine.',
  guide: [
    { h: 'List (sequence) patterns' },
    '`[first, *rest]` matches a sequence with at least one item; the first goes to `first` and the remaining ones to a new list `rest`. `[]` fits an empty list and `[only]` a one-item list. **Strings do not match sequence patterns**: `"abc"` is not unpacked like a list.',
    { ex: 0 },
    { h: 'Dict patterns' },
    'A dict pattern fits when all its keys exist in the dictionary. The dictionary may hold extra keys. Values may be constants (`"type": "click"`) or bound to a name (`"key": key`).',
    { ex: 1 },
    { h: 'Class patterns' },
    '`Point(x=0, y=0)` first checks that the object is a `Point`, then its attributes. `Point(x=x, y=0)` binds the `x` attribute to a new name if `y` is zero.',
    { h: 'Line by line' },
    { list: ['`{"type": "click", "pos": (x, y)}`: a dict whose `type` is `"click"` and `pos` is a two-item tuple.', '`Point(x=0, y=0)` comes before `Point(x=x, y=0)`; in the other order the origin would count as “on the x axis”.', '`[first, *rest]` comes later: Points and dicts were already caught.', '`case _` takes the rest, for example the string `"noise"` and the empty list.'] },
    { h: 'In real life' },
    'JSON events from an API (`{"type": "click", ...}`), command-line argument lists and syntax trees are processed with these patterns.',
    { h: 'Common mistakes' },
    { list: ['Putting a general pattern above a specific one: the specific `case` never runs.', 'Writing dict keys without quotes.', 'Forgetting parentheses and writing `case Point:` (that is a capture, not a type check).', 'Expecting a string to match like a list.'] },
    { sum: ['Patterns match the shape of data and bind its parts to names.', 'List: `[a, *rest]`, dict: `{"k": v}`, class: `Class(attr=value)`.', 'Order from specific to general.'] },
  ],
  checks: [
    ['Does `case [first, *rest]:` match an empty list (`[]`)?', ['No, at least one item is needed', 'Yes, first becomes None', 'Yes, rest stays empty', 'It raises an error'], 0, 'Binding the first item needs at least one item; an empty list is caught by `case []`.'],
    ['Does the dict pattern `{"type": "key"}` fit a dictionary with extra keys?', ['Yes, extra keys are ignored', 'No, keys must be identical', 'Only if the key count is equal', 'It raises an error'], 0, 'It is enough that the pattern’s keys exist.'],
    ['What does `case Point(x=0, y=0)` check?', ['That the object is a Point and its attributes', 'Only the class name', 'Only the attribute names', 'It creates the object'], 0, 'A class pattern checks both the type and the attribute values.'],
  ],
  steps: ['A dict pattern matches keys and values.', 'A class pattern checks type and attributes.', 'A list pattern splits first and the rest.'],
  quiz: 'Build the list pattern that splits the first item from the rest:',
});

proLesson(125, 'modern-pro', 160, {
  prereqs: [11, 36, 24],
  starter: py`
import argparse

def build_parser():
    parser = argparse.ArgumentParser(prog="greet", description="Greets people")
    parser.add_argument("name")
    return parser

parser = build_parser()
args = parser.parse_args(["Ada", "--times", "2", "--shout"])
for _ in range(args.times):
    text = f"Hello {args.name}"
    print(text.upper() if args.shout else text)
print(parser.parse_args(["Can"]))`,
  solution: py`
import argparse

def build_parser():
    parser = argparse.ArgumentParser(prog="greet", description="Greets people")
    parser.add_argument("name")
    parser.add_argument("--times", type=int, default=1)
    parser.add_argument("--shout", action="store_true")
    return parser

parser = build_parser()
args = parser.parse_args(["Ada", "--times", "2", "--shout"])
for _ in range(args.times):
    text = f"Hello {args.name}"
    print(text.upper() if args.shout else text)
print(parser.parse_args(["Can"]))`,
  out: 'HELLO ADA\nHELLO ADA\nNamespace(name=\'Can\', times=1, shout=False)',
  need: ['add_argument', 'parse_args', 'type=int'],
  tests: [{ append: 'extra = build_parser().parse_args(["X", "--times", "3"])\nprint(extra.times, type(extra.times).__name__, extra.shout)', out: '3 int False' }],
  examples: [
    py`
import argparse

parser = argparse.ArgumentParser(prog="demo", exit_on_error=False)
parser.add_argument("--n", type=int)
try:
    parser.parse_args(["--n", "abc"])
except argparse.ArgumentError as error:
    print(error)`,
    py`
import argparse

parser = argparse.ArgumentParser(prog="demo")
parser.add_argument("--level", choices=["low", "high"], default="low")
parser.add_argument("-v", "--verbose", action="store_true")
print(parser.parse_args([]))
print(parser.parse_args(["--level", "high", "-v"]))`,
  ],
  steps: ['parser.add_argument("name")', 'parser.parse_args(["Ada", "--times", "2"])', 'args.name == "Ada", args.times == 2'],
  quiz: [['parser.add_argument(', '"--times"', ',', 'type=int', ')'], ['parser.add("--times")', 'type=number']],
}, {
  short: 'argparse', title: 'Komut Satırı Araçları: argparse',
  intro: 'Gerçek Python programları çoğu zaman terminalden `python greet.py Ada --times 2` gibi **argümanlarla** çalıştırılır. `argparse` modülü bu argümanları tanımlamanı, türlerini kontrol etmeni ve otomatik `--help` metni üretmeni sağlar. PyQuest’te terminal olmadığı için argümanları `parse_args([...])` içine bir liste olarak veririz; gerçek programda bu liste `sys.argv`’den gelir.',
  goals: ['`ArgumentParser` oluşturup konumsal ve isteğe bağlı argüman tanımlamak', '`type`, `default` ve `action="store_true"` seçeneklerini kullanmak', '`parse_args` sonucunu (`Namespace`) okumak', 'Geçersiz girdide argparse’ın hata verdiğini bilmek'],
  task: 'build_parser içine `--times` (tam sayı, varsayılan 1) ve `--shout` (verilirse True olan bayrak) argümanlarını ekle. Program iki kez büyük harfle “HELLO ADA” yazmalı.',
  hint: '`parser.add_argument("--times", type=int, default=1)` ve `parser.add_argument("--shout", action="store_true")` kullan.',
  guide: [
    { h: 'Neden argparse?' },
    'Elle `sys.argv` ayrıştırmak hataya açıktır. `argparse` hangi argümanın beklendiğini, türünü, varsayılanını ve yardım metnini tek yerde tanımlar; kullanıcı yanlış girerse anlaşılır bir hata mesajıyla programı durdurur.',
    { h: 'Üç temel argüman türü' },
    { list: ['**Konumsal**: `add_argument("name")` zorunludur ve sırayla verilir.', '**İsteğe bağlı**: adı `--` ile başlar: `add_argument("--times", type=int, default=1)`.', '**Bayrak**: `action="store_true"` argüman verilirse `True`, verilmezse `False` olur.'] },
    { ex: 1 },
    { h: 'Satır satır' },
    { list: ['`ArgumentParser(prog="greet", ...)`: programın adı ve açıklaması; `--help` çıktısında görünür.', '`type=int`: gelen metin otomatik tam sayıya çevrilir; çevrilemezse hata verilir.', '`parse_args([...])`: listeyi ayrıştırır ve `args.name`, `args.times` gibi niteliklere sahip bir `Namespace` döndürür.', 'Tire içeren adlar alt çizgiye dönüşür: `--dry-run` → `args.dry_run`.'] },
    { ex: 0 },
    { h: 'Gerçek hayattan' },
    'pip, git ve pytest gibi araçların hepsi komut satırı argümanlarını böyle ayrıştırır. Kendi yazdığın otomasyon betikleri de aynı yöntemle `--help` verir.',
    { h: 'Sık yapılan hatalar' },
    { list: ['Konumsal argümanı `--` ile tanımlamak: artık zorunlu olmaz.', '`type=int` yazmayı unutmak: değer metin kalır ve `args.times * 2` metni tekrarlar.', 'Normal bir programda hata olursa `parse_args` programı `SystemExit` ile kapatır; testte bunu `exit_on_error=False` ile yakalayabilirsin.', '`args.dry-run` yazmak: nitelik adı `args.dry_run` olur.'] },
    { warn: 'Gerçek bir terminalde `parse_args()` argümansız çağrılır ve `sys.argv[1:]` kullanılır. Bu derste liste vermemizin nedeni yalnızca PyQuest’in terminali olmamasıdır.' },
    { sum: ['`add_argument` argümanları tanımlar; `parse_args` ayrıştırır.', '`type`, `default`, `choices`, `store_true` en sık seçeneklerdir.', 'Sonuç bir `Namespace` nesnesidir.'] },
  ],
  checks: [
    ['`add_argument("--shout", action="store_true")` verilmezse `args.shout` ne olur?', ['False', 'True', 'None', 'Hata verir'], 0, '`store_true` bayrağı yoksa `False` değerini taşır.'],
    ['`add_argument("--times")` için `type=int` verilmezse `args.times` hangi türde olur?', ['str', 'int', 'float', 'bool'], 0, 'Komut satırından gelen her şey önce metindir; `type` dönüştürür.'],
    ['`--dry-run` seçeneğine koddan nasıl ulaşılır?', ['args.dry_run', 'args.dry-run', 'args["--dry-run"]', 'args.dryrun'], 0, 'Tireler alt çizgiye çevrilir.'],
  ],
  steps: ['Argüman tanımlanır.', 'Liste ayrıştırılır.', 'Değerler Namespace içinde.'],
  quiz: 'Tam sayı türünde --times argümanını tanımla:',
}, {
  short: 'argparse', title: 'Command-Line Tools: argparse',
  intro: 'Real Python programs are often started in a terminal with **arguments**, as in `python greet.py Ada --times 2`. The `argparse` module lets you declare those arguments, check their types and get an automatic `--help` text. PyQuest has no terminal, so we pass the arguments to `parse_args([...])` as a list; in a real program that list comes from `sys.argv`.',
  goals: ['Create an `ArgumentParser` with positional and optional arguments', 'Use `type`, `default` and `action="store_true"`', 'Read the `parse_args` result (a `Namespace`)', 'Know that argparse reports invalid input with an error'],
  task: 'Add `--times` (integer, default 1) and `--shout` (a flag that is True when given) to build_parser. The program should print “HELLO ADA” in capitals twice.',
  hint: 'Use `parser.add_argument("--times", type=int, default=1)` and `parser.add_argument("--shout", action="store_true")`.',
  guide: [
    { h: 'Why argparse?' },
    'Parsing `sys.argv` by hand is error prone. `argparse` declares which arguments are expected, their types, defaults and help text in one place; if the user gets it wrong the program stops with a clear error message.',
    { h: 'Three basic kinds of argument' },
    { list: ['**Positional**: `add_argument("name")` is required and given in order.', '**Optional**: the name starts with `--`: `add_argument("--times", type=int, default=1)`.', '**Flag**: `action="store_true"` gives `True` when the argument is present and `False` otherwise.'] },
    { ex: 1 },
    { h: 'Line by line' },
    { list: ['`ArgumentParser(prog="greet", ...)`: the program name and description shown by `--help`.', '`type=int`: incoming text is converted to an integer; if it cannot be, an error is reported.', '`parse_args([...])` parses the list and returns a `Namespace` with attributes such as `args.name` and `args.times`.', 'Dashes become underscores: `--dry-run` → `args.dry_run`.'] },
    { ex: 0 },
    { h: 'In real life' },
    'pip, git and pytest all parse command-line arguments like this. Your own automation scripts can offer `--help` the same way.',
    { h: 'Common mistakes' },
    { list: ['Declaring a positional argument with `--`: it is no longer required.', 'Forgetting `type=int`: the value stays text and `args.times * 2` repeats the text.', 'In a normal program an error makes `parse_args` end the program with `SystemExit`; in tests you can catch it with `exit_on_error=False`.', 'Writing `args.dry-run`: the attribute is `args.dry_run`.'] },
    { warn: 'In a real terminal `parse_args()` is called with no arguments and uses `sys.argv[1:]`. We pass a list in this lesson only because PyQuest has no terminal.' },
    { sum: ['`add_argument` declares, `parse_args` parses.', '`type`, `default`, `choices`, `store_true` are the most common options.', 'The result is a `Namespace` object.'] },
  ],
  checks: [
    ['If `add_argument("--shout", action="store_true")` is not given, what is `args.shout`?', ['False', 'True', 'None', 'An error'], 0, 'A `store_true` flag is `False` when absent.'],
    ['Without `type=int`, what type is `args.times` for `add_argument("--times")`?', ['str', 'int', 'float', 'bool'], 0, 'Everything from the command line starts as text; `type` converts it.'],
    ['How do you reach the `--dry-run` option in code?', ['args.dry_run', 'args.dry-run', 'args["--dry-run"]', 'args.dryrun'], 0, 'Dashes are turned into underscores.'],
  ],
  steps: ['An argument is declared.', 'The list is parsed.', 'Values live in the Namespace.'],
  quiz: 'Declare an integer --times argument:',
});

proLesson(126, 'modern-pro', 180, {
  prereqs: [125, 10, 24],
  starter: py`
import argparse

parser = argparse.ArgumentParser(prog="todo")
sub = parser.add_subparsers(dest="command", required=True)
add = sub.add_parser("add")
add.add_argument("title")
add.add_argument("--priority", choices=["low", "high"], default="low")
done = sub.add_parser("done")
done.add_argument("number", type=int)

tasks = []

def run(argv):
    args = parser.parse_args(argv)
    return "todo"

print(run(["add", "Write tests", "--priority", "high"]))
print(run(["add", "Sleep"]))
print(run(["done", "1"]))
print(tasks)`,
  solution: py`
import argparse

parser = argparse.ArgumentParser(prog="todo")
sub = parser.add_subparsers(dest="command", required=True)
add = sub.add_parser("add")
add.add_argument("title")
add.add_argument("--priority", choices=["low", "high"], default="low")
done = sub.add_parser("done")
done.add_argument("number", type=int)

tasks = []

def run(argv):
    args = parser.parse_args(argv)
    if args.command == "add":
        tasks.append({"title": args.title, "priority": args.priority, "done": False})
        return f"added {args.title}"
    task = tasks[args.number - 1]
    task["done"] = True
    return f"finished {task['title']}"

print(run(["add", "Write tests", "--priority", "high"]))
print(run(["add", "Sleep"]))
print(run(["done", "1"]))
print(tasks)`,
  out: 'added Write tests\nadded Sleep\nfinished Write tests\n[{\'title\': \'Write tests\', \'priority\': \'high\', \'done\': True}, {\'title\': \'Sleep\', \'priority\': \'low\', \'done\': False}]',
  need: ['add_subparsers', 'choices', 'args.command'],
  tests: [{ append: 'print(run(["add", "Extra"]))\nprint(len(tasks), tasks[2]["priority"])\ntry:\n    run(["add", "Bad", "--priority", "urgent"])\nexcept SystemExit:\n    print("rejected")', out: 'added Extra\n3 low\nrejected' }],
  examples: [
    py`
import argparse

parser = argparse.ArgumentParser(prog="tool")
sub = parser.add_subparsers(dest="command")
sub.add_parser("start")
sub.add_parser("stop")
print(parser.parse_args(["stop"]).command)
print(parser.parse_args([]).command)`,
    py`
import argparse

parser = argparse.ArgumentParser(prog="tool")
parser.set_defaults(level="info")
parser.add_argument("--level", choices=["info", "debug"])
print(parser.parse_args(["--level", "debug"]).level)
print(parser.parse_args([]).level)`,
  ],
  steps: ['todo add "Yaz"  →  command = "add"', 'todo done 1  →  command = "done"', 'args.command picks the branch'],
  quiz: [['sub', '=', 'parser.add_subparsers(', 'dest="command"', ')'], ['parser.add_command(', 'dest=command']],
}, {
  short: 'Alt komutlar', title: 'argparse ile Alt Komutlar (git commit tarzı)',
  intro: '`git add`, `git commit`, `pip install`: bu araçlarda ilk sözcük bir **alt komuttur** ve her alt komutun kendi argümanları vardır. `argparse` bunu `add_subparsers` ile destekler. Bu derste küçük bir `todo` aracının komut yapısını kurup görev listesini yönetiyorsun.',
  goals: ['`add_subparsers` ile alt komutları tanımlamak', 'Her alt komuta kendi argümanlarını eklemek', '`choices` ile geçerli değerleri sınırlamak', '`args.command` ile doğru işlemi seçmek'],
  task: 'run(argv) fonksiyonunu yaz: "add" komutu görevi tasks listesine {"title", "priority", "done": False} olarak ekleyip "added <başlık>" döndürsün; "done" komutu numaralı görevi tamamlayıp "finished <başlık>" döndürsün.',
  hint: '`args.command == "add"` ise `args.title` ve `args.priority` hazırdır. "done" için `tasks[args.number - 1]` görevi verir.',
  guide: [
    { h: 'Alt komut yapısı' },
    'Ana ayrıştırıcıya `add_subparsers(dest="command")` ile bir alt komut grubu eklenir; her `add_parser("ad")` yeni bir alt komut oluşturur ve kendi `add_argument` çağrılarını alır. Seçilen alt komutun adı `args.command` içinde durur.',
    { ex: 0 },
    { h: 'Satır satır' },
    { list: ['`required=True`: alt komut verilmezse argparse hata verir (verilmeseydi `args.command` `None` olurdu).', '`add.add_argument("--priority", choices=["low", "high"], default="low")`: yalnızca iki değer kabul edilir, verilmezse `"low"` olur.', '`done.add_argument("number", type=int)`: `"1"` otomatik `1` olur; liste indeksi için `number - 1` kullanılır.', '`run(argv)` listeyi ayrıştırır, sonra `args.command`’a göre dallanır.'] },
    { h: 'Varsayılanlar' },
    '`parser.set_defaults(...)` ile her ayrıştırma için varsayılan değer verebilirsin:',
    { ex: 1 },
    { h: 'Gerçek hayattan' },
    '`git`, `docker`, `pip` ve `kubectl` aynı yapıyı kullanır: bir ana program, altında alt komutlar, her birinin kendi seçenekleri.',
    { h: 'Sık yapılan hatalar' },
    { list: ['`dest="command"` yazmayı unutmak: hangi alt komutun seçildiğini bilemezsin.', '`choices` dışında bir değer girilince `SystemExit` ile programın kapandığını beklememek.', 'Alt komutun argümanını ana parser’a eklemek: `todo --priority high add X` gibi yanlış yerde aranır.', 'Görev numarasını 1’den başlatıp indeks için 1 çıkarmayı unutmak.'] },
    { sum: ['`add_subparsers(dest=...)` + `add_parser(...)` alt komutları kurar.', 'Her alt komutun argümanları ayrıdır.', '`choices` geçerli değerleri sınırlar.'] },
  ],
  checks: [
    ['`args.command` neyi tutar?', ['Seçilen alt komutun adını', 'Programın adını', 'İlk konumsal argümanı', 'Hata kodunu'], 0, '`dest="command"` ile verdiğimiz isim alt komut adını saklar.'],
    ['`choices=["low", "high"]` dışında bir değer verilirse ne olur?', ['argparse hata verip programı sonlandırır', 'Değer sessizce kabul edilir', 'İlk seçenek kullanılır', 'None döner'], 0, 'Geçersiz seçimde argparse bir hata mesajı yazar ve `SystemExit` yükseltir.'],
    ['`add_subparsers(dest="command", required=True)` içinde `required=True` ne sağlar?', ['Alt komut verilmezse hata çıkar', 'Her alt komut zorunlu çalışır', 'Argümanlar büyük harf olur', 'Hiçbir şey'], 0, 'Aksi halde `args.command` boş (`None`) kalabilir.'],
  ],
  steps: ['Alt komut seçilir.', 'Kendi argümanları ayrıştırılır.', 'Kod komuta göre dallanır.'],
  quiz: 'Alt komut grubunu kur:',
}, {
  short: 'Subcommands', title: 'Subcommands with argparse (git commit style)',
  intro: '`git add`, `git commit`, `pip install`: in these tools the first word is a **subcommand** and each subcommand has its own arguments. `argparse` supports this with `add_subparsers`. In this lesson you build the command layout of a small `todo` tool and manage a task list.',
  goals: ['Declare subcommands with `add_subparsers`', 'Give each subcommand its own arguments', 'Limit valid values with `choices`', 'Pick the right action with `args.command`'],
  task: 'Write run(argv): the "add" command appends {"title", "priority", "done": False} to the tasks list and returns "added <title>"; the "done" command finishes the numbered task and returns "finished <title>".',
  hint: 'If `args.command == "add"`, `args.title` and `args.priority` are ready. For "done", `tasks[args.number - 1]` gives the task.',
  guide: [
    { h: 'The subcommand layout' },
    'You attach a subcommand group to the main parser with `add_subparsers(dest="command")`; each `add_parser("name")` creates a subcommand that gets its own `add_argument` calls. The chosen subcommand’s name is stored in `args.command`.',
    { ex: 0 },
    { h: 'Line by line' },
    { list: ['`required=True`: argparse reports an error if no subcommand is given (otherwise `args.command` would be `None`).', '`add.add_argument("--priority", choices=["low", "high"], default="low")`: only two values are accepted and `"low"` is the default.', '`done.add_argument("number", type=int)`: `"1"` automatically becomes `1`; use `number - 1` for a list index.', '`run(argv)` parses the list and then branches on `args.command`.'] },
    { h: 'Defaults' },
    '`parser.set_defaults(...)` gives a default value for every parse:',
    { ex: 1 },
    { h: 'In real life' },
    '`git`, `docker`, `pip` and `kubectl` use the same layout: one main program, subcommands under it, each with its own options.',
    { h: 'Common mistakes' },
    { list: ['Forgetting `dest="command"`: you cannot tell which subcommand was chosen.', 'Not expecting `SystemExit` when a value outside `choices` is entered.', 'Adding a subcommand’s argument to the main parser: it is then looked for in the wrong place.', 'Numbering tasks from 1 but forgetting to subtract 1 for the index.'] },
    { sum: ['`add_subparsers(dest=...)` + `add_parser(...)` build subcommands.', 'Each subcommand has its own arguments.', '`choices` limits valid values.'] },
  ],
  checks: [
    ['What does `args.command` hold?', ['The name of the chosen subcommand', 'The program name', 'The first positional argument', 'The error code'], 0, 'The name given with `dest="command"` stores the subcommand name.'],
    ['What happens when a value outside `choices=["low", "high"]` is given?', ['argparse reports an error and ends the program', 'The value is silently accepted', 'The first choice is used', 'None is returned'], 0, 'On an invalid choice argparse prints an error message and raises `SystemExit`.'],
    ['What does `required=True` in `add_subparsers(dest="command", required=True)` do?', ['Raises an error if no subcommand is given', 'Forces every subcommand to run', 'Makes arguments uppercase', 'Nothing'], 0, 'Otherwise `args.command` could stay `None`.'],
  ],
  steps: ['A subcommand is chosen.', 'Its own arguments are parsed.', 'Code branches on the command.'],
  quiz: 'Build the subcommand group:',
});

// ======================= BÖLÜM 16: HATA AYIKLAMA VE TEST =======================
proLesson(127, 'debug-test', 150, {
  prereqs: [76, 13, 56],
  starter: py`
import traceback

def parse_age(text):
    return int(text)

def load(record):
    return parse_age(record["age"])

def diagnose(record):
    return "?"

print(diagnose({"age": "12"}))
print(diagnose({"age": "twelve"}))
print(diagnose({}))`,
  solution: py`
import traceback

def parse_age(text):
    return int(text)

def load(record):
    return parse_age(record["age"])

def diagnose(record):
    try:
        return load(record)
    except Exception as error:
        frames = traceback.extract_tb(error.__traceback__)
        path = " > ".join(frame.name for frame in frames)
        return f"{type(error).__name__} in {path}"

print(diagnose({"age": "12"}))
print(diagnose({"age": "twelve"}))
print(diagnose({}))`,
  out: '12\nValueError in diagnose > load > parse_age\nKeyError in diagnose > load',
  need: ['traceback', 'extract_tb', 'except'],
  tests: [{ append: 'print(diagnose({"age": None}))\nprint(diagnose({"age": "7"}) + 1)', out: 'TypeError in diagnose > load > parse_age\n8' }],
  examples: [
    py`
def divide(a, b):
    return a / b

def average(numbers):
    return divide(sum(numbers), len(numbers))

try:
    average([])
except ZeroDivisionError as error:
    print(type(error).__name__, "-", error)`,
    py`
import traceback

try:
    [].pop()
except IndexError as error:
    print(traceback.format_exception_only(error)[0].strip())`,
  ],
  steps: ['average([])', 'divide(0, 0)', 'ZeroDivisionError: division by zero'],
  quiz: [['error.__traceback__'], ['error.stack', 'error.lines']],
}, {
  short: 'Traceback', title: 'Hata Mesajlarını Okumak: Traceback',
  intro: 'Python hata verdiğinde bir **traceback** (iz) yazar: hatanın hangi fonksiyon çağrılarından geçerek oluştuğunu gösterir. İyi bir geliştirici hatayı **alttan yukarı** okur: son satır hatanın türünü ve nedenini, üstündeki satırlar yolu anlatır. Bu derste traceback’i okumayı ve program içinden `traceback` modülüyle incelemeyi öğreniyorsun.',
  goals: ['Bir traceback’in satırlarını alttan yukarı okumak', 'Hata türünü ve mesajını ayırt etmek', '`error.__traceback__` ve `traceback.extract_tb` ile çağrı yolunu elde etmek', 'Hatayı yutmak yerine ayrıntılı kayıt tutmanın değerini açıklamak'],
  task: 'diagnose(record) load(record) sonucunu döndürsün. Hata olursa "<HataTürü> in <işlev1 > işlev2>" biçiminde, hatanın geçtiği fonksiyonların adlarını " > " ile birleştirerek döndürsün.',
  hint: '`traceback.extract_tb(error.__traceback__)` her çağrı için bir kare döndürür; `frame.name` fonksiyon adıdır.',
  guide: [
    { h: 'Traceback nasıl okunur?' },
    { list: ['**En alttaki satır** hatanın türü ve mesajıdır (`ZeroDivisionError: division by zero`). Önce bunu oku.', '**Yukarıdaki satırlar** çağrı yolunu gösterir: en üstte programın başladığı yer, en altta hatanın oluştuğu fonksiyon.', 'Her çağrı için dosya, satır numarası ve o satırın kodu yazılır.', 'Kendi dosyanın satırı (`main.py`) genellikle düzeltmen gereken yerdir.'] },
    { ex: 0 },
    { h: 'Satır satır: bu dersin kodu' },
    { list: ['`except Exception as error`: hatayı `error` adına bağlar; program çökmek yerine devam eder.', '`error.__traceback__` hatanın taşıdığı iz nesnesidir.', '`traceback.extract_tb(...)` izi kare listesine çevirir: her karede `name` (fonksiyon adı) bulunur.', '`" > ".join(...)` adları `diagnose > load > parse_age` biçiminde birleştirir. İlk kare hatayı yakalayan fonksiyondur.'] },
    { ex: 1 },
    { h: 'Gerçek hayattan' },
    'Üretimdeki bir sunucu çöktüğünde elinizde yalnızca log dosyası vardır. İyi bir hata kaydı, traceback’i ve değişken değerlerini içerir; hatayı yeniden üretmeden bulmanızı sağlar.',
    { h: 'Sık yapılan hatalar' },
    { list: ['Traceback’i yukarıdan okumaya başlamak ve asıl mesajı kaçırmak.', 'Hatayı `except: pass` ile yutmak: sorun görünmez olur ve daha sonra çok daha zor bulunur.', 'Her şeyi `except Exception` ile yakalayıp hata türünü yazdırmamak.', 'Satır numarasındaki kodu değil, bir üst satırdaki kodu suçlamak: hata bazen önceki satırdaki yanlış değerden doğar.'] },
    { tip: 'Hata mesajını kopyalayıp arama motoruna yapıştırmak çoğu zaman en hızlı çözümdür. Kendi dosya yollarını ve kişisel verileri silmeyi unutma.' },
    { sum: ['Traceback’i alttan yukarı oku.', '`error.__traceback__` ve `traceback.extract_tb` çağrı yolunu verir.', 'Hataları yutma; türünü ve yolunu kaydet.'] },
  ],
  checks: [
    ['Bir traceback’te önce hangi satıra bakmalısın?', ['En alttaki satıra (hata türü ve mesaj)', 'En üstteki satıra', 'Ortadaki satıra', 'Hiçbirine'], 0, 'Son satır neyin ters gittiğini söyler; üstündekiler nerede olduğunu gösterir.'],
    ['`except: pass` neden tehlikelidir?', ['Hatayı gizler, sorun fark edilmez', 'Programı yavaşlatır', 'Sözdizimi hatasıdır', 'Hata türünü değiştirir'], 0, 'Sessizce yutulan hatalar sonradan çok daha zor bulunur.'],
    ['`traceback.extract_tb(error.__traceback__)` neyi döndürür?', ['Çağrı yolundaki karelerin listesini', 'Hata mesajını', 'Hatanın satır numarasını yalnızca', 'Programın çıktısını'], 0, 'Her kare bir fonksiyon çağrısını (ad, satır, kod) temsil eder.'],
  ],
  steps: ['Hata en derinde oluşur.', 'Çağıranlara doğru yukarı çıkar.', 'except bloğu yakalar, iz okunur.'],
  quiz: 'Hatanın taşıdığı izi al:',
}, {
  short: 'Traceback', title: 'Reading Error Messages: Traceback',
  intro: 'When Python fails it prints a **traceback**: the chain of function calls the error passed through. A good developer reads it **bottom to top**: the last line gives the error type and cause, the lines above describe the path. In this lesson you learn to read a traceback and inspect it from code with the `traceback` module.',
  goals: ['Read the lines of a traceback bottom to top', 'Tell the error type from its message', 'Get the call path with `error.__traceback__` and `traceback.extract_tb`', 'Explain why detailed error logging beats swallowing errors'],
  task: 'diagnose(record) should return the result of load(record). On an error it returns "<ErrorType> in <func1 > func2>": the names of the functions the error passed through, joined with " > ".',
  hint: '`traceback.extract_tb(error.__traceback__)` returns one frame per call; `frame.name` is the function name.',
  guide: [
    { h: 'How to read a traceback' },
    { list: ['**The last line** is the error type and message (`ZeroDivisionError: division by zero`). Read it first.', '**The lines above** show the call path: the program’s start at the top, the function where it failed at the bottom.', 'Each call lists the file, line number and the code on that line.', 'The line from your own file (`main.py`) is usually where you must fix something.'] },
    { ex: 0 },
    { h: 'Line by line: this lesson’s code' },
    { list: ['`except Exception as error`: binds the error to `error`; the program continues instead of crashing.', '`error.__traceback__` is the trace object the error carries.', '`traceback.extract_tb(...)` turns it into a list of frames; each frame has a `name` (the function name).', '`" > ".join(...)` joins the names into `diagnose > load > parse_age`. The first frame is the function that caught the error.'] },
    { ex: 1 },
    { h: 'In real life' },
    'When a production server fails, a log file is all you have. A good error record contains the traceback and variable values, so you can find the bug without reproducing it.',
    { h: 'Common mistakes' },
    { list: ['Reading the traceback from the top and missing the real message.', 'Swallowing errors with `except: pass`: the problem becomes invisible and much harder to find later.', 'Catching everything with `except Exception` and not printing the error type.', 'Blaming the code on the reported line only: the cause is sometimes a wrong value created on an earlier line.'] },
    { tip: 'Pasting the error message into a search engine is often the fastest fix. Remember to remove your own file paths and personal data.' },
    { sum: ['Read a traceback bottom to top.', '`error.__traceback__` and `traceback.extract_tb` give the call path.', 'Do not swallow errors; record their type and path.'] },
  ],
  checks: [
    ['Which line of a traceback do you read first?', ['The last line (error type and message)', 'The first line', 'The middle line', 'None of them'], 0, 'The last line says what went wrong; the lines above show where.'],
    ['Why is `except: pass` dangerous?', ['It hides the error so the problem goes unnoticed', 'It slows the program down', 'It is a syntax error', 'It changes the error type'], 0, 'Silently swallowed errors are much harder to find later.'],
    ['What does `traceback.extract_tb(error.__traceback__)` return?', ['A list of frames along the call path', 'The error message', 'Only the line number of the error', 'The program’s output'], 0, 'Each frame represents one function call (name, line, code).'],
  ],
  steps: ['The error starts deepest.', 'It travels up to the callers.', 'except catches it and the trace is read.'],
  quiz: 'Get the trace the error carries:',
});

proLesson(128, 'debug-test', 170, {
  prereqs: [127, 8, 11],
  starter: py`
import io
import pdb

def total(prices):
    result = 0
    for price in prices:
        result += price
    return result

def watch(function, argument, commands):
    return None, []

answer, shown = watch(total, [4, 6], "n\nn\nn\np result\nn\nn\np result\nc\n")
print(answer)
print(shown)`,
  solution: py`
import io
import pdb

def total(prices):
    result = 0
    for price in prices:
        result += price
    return result

def watch(function, argument, commands):
    script = io.StringIO(commands)
    out = io.StringIO()
    debugger = pdb.Pdb(stdin=script, stdout=out, nosigint=True, readrc=False)
    debugger.use_rawinput = False
    answer = debugger.runcall(function, argument)
    lines = [line[6:] for line in out.getvalue().splitlines() if line.startswith("(Pdb) ") and not line.startswith("(Pdb) >")]
    return answer, [line for line in lines if line]

answer, shown = watch(total, [4, 6], "n\nn\nn\np result\nn\nn\np result\nc\n")
print(answer)
print(shown)`,
  out: '10\n[\'4\', \'10\']',
  need: ['pdb.Pdb', 'runcall'],
  tests: [{ append: 'print(watch(total, [1, 2], "p prices\\nc\\n"))\nprint(watch(total, [5], "n\\nn\\nn\\np price\\nc\\n"))', out: '(3, [\'[1, 2]\'])\n(5, [\'5\'])' }],
  examples: [
    py`
def average(numbers):
    total = sum(numbers)
    count = len(numbers)
    return total / count

# breakpoint() would stop here in a real terminal; PyQuest cannot take commands.
print(average([2, 4]))`,
  ],
  steps: ['n   (next line)', 'p result   (print the value)', 'c   (continue)'],
  quiz: [['pdb.Pdb(', 'stdin=script', ',', 'stdout=out', ')'], ['pdb.run(', 'stdin=out']],
}, {
  short: 'pdb', title: 'Hata Ayıklayıcı: pdb ile Adım Adım İlerlemek',
  intro: 'Bir hatayı bulmak için koda sürekli `print` eklemek yavaştır. **Hata ayıklayıcı** (debugger) programı satır satır yürütür, o anda değişkenlerin değerini gösterir. Python’un hazır ayıklayıcısı `pdb`’dir. Gerçek bir terminalde koda `breakpoint()` yazarsan program orada durur ve komut bekler. PyQuest’te komut girmek için terminal olmadığından, ayıklayıcıya komutları **önceden yazılmış bir betik** olarak veriyoruz; mantık birebir aynıdır.',
  goals: ['`n`, `p`, `c` gibi temel pdb komutlarını bilmek', 'Bir fonksiyonu `pdb.Pdb(...).runcall` ile adım adım çalıştırmak', 'Bir değişkenin tur tur nasıl değiştiğini ayıklayıcıyla izlemek', '`print` ile ayıklamanın sınırlarını açıklamak'],
  task: 'watch(function, argument, commands) fonksiyonunu yaz: komutları StringIO ile pdb’ye ver, çıktıyı başka bir StringIO’ya yazdır, `runcall` ile fonksiyonu çalıştır ve (sonuç, yazdırılan değerler) döndür.',
  hint: '`pdb.Pdb(stdin=..., stdout=..., nosigint=True, readrc=False)` oluştur ve `use_rawinput = False` yap. `(Pdb) ` ile başlayan ama `(Pdb) >` ile başlamayan satırlar `p` komutlarının cevabıdır.',
  guide: [
    { h: 'Temel pdb komutları' },
    { list: ['`n` (next): sıradaki satıra geç; fonksiyon çağrılarının içine girmez.', '`s` (step): çağrılan fonksiyonun içine gir.', '`p ifade` (print): ifadenin değerini yazdır, örneğin `p result`.', '`c` (continue): bir sonraki kesme noktasına ya da programın sonuna kadar devam et.', '`l` (list): çevredeki kaynak kodu göster. `q`: çık.'] },
    { ex: 0 },
    { h: 'Satır satır: bu dersin kodu' },
    { list: ['`io.StringIO(commands)`: komutları klavyeden gelmiş gibi okutan bir metin akışı.', '`stdout=out`: ayıklayıcının yazdıklarını ekrana değil `out` içine toplar.', '`use_rawinput = False`: komutlar `input()` yerine `stdin` akışından okunur.', '`runcall(function, argument)`: fonksiyonu ilk satırında durdurup ayıklayıcı altında çalıştırır ve sonucunu döndürür.', '`n n n p result`: üç satır ilerle, sonra `result` değerini yazdır: 4. Sonraki turda 10.'] },
    { h: 'Gerçek hayattan' },
    'Karmaşık bir hesapta “ikinci turda neden 10 yerine 9 çıktı?” sorusu, tek tek `print` eklemeden bir ayıklayıcıyla dakikalar içinde cevaplanır. IDE’lerin (VS Code, PyCharm) görsel ayıklayıcıları aynı fikre dayanır.',
    { h: 'Sık yapılan hatalar' },
    { list: ['`n` ile `s` karıştırmak: `n` fonksiyonun içine girmez, hata içerdeyse onu atlarsın.', '`breakpoint()` satırını sürüme göndermeden silmeyi unutmak.', 'Değeri yazdırmadan önce atamanın çalışmasını beklememek: `p` yalnızca **şimdiye kadar** çalışan satırları görür.', 'Ayıklayıcıyı kapatmadan (`c` veya `q` olmadan) bırakmak.'] },
    { warn: 'PyQuest’te `breakpoint()` yazarsan ayıklayıcı komut okuyamaz ve çıkış onayı ister. Bu yüzden derste komutlar önceden yazılmış bir akıştan veriliyor. Gerçek terminalde ya da bir IDE’de `breakpoint()` normal çalışır.' },
    { sum: ['`n`, `s`, `p`, `c` temel komutlardır.', 'Ayıklayıcı programı satır satır yürütüp değerleri gösterir.', '`breakpoint()` gerçek terminalde etkileşimli ayıklama başlatır.'] },
  ],
  checks: [
    ['pdb’de `n` ve `s` arasındaki fark nedir?', ['`s` çağrılan fonksiyonun içine girer, `n` girmez', 'İkisi aynıdır', '`n` programı sonlandırır', '`s` değeri yazdırır'], 0, '`n` bir fonksiyon çağrısını tek adımda geçer; `s` içine girer.'],
    ['`p result` komutu ne yapar?', ['`result` ifadesinin o anki değerini yazdırır', 'result değişkenini siler', 'Programı durdurur', 'result’a 0 atar'], 0, '`p` “print” kısaltmasıdır; ifadeyi hesaplayıp gösterir.'],
    ['Ayıklayıcıyla `print` eklemeye göre ne kazanırsın?', ['Kodu değiştirmeden istediğin anda herhangi bir değere bakabilirsin', 'Program daha hızlı çalışır', 'Hatalar otomatik düzelir', 'Kodun yedeği alınır'], 0, 'Ayıklayıcı kodu değiştirmeden etkileşimli inceleme sağlar.'],
  ],
  steps: ['Satır satır ilerle.', 'Değeri yazdır.', 'Devam et.'],
  quiz: 'pdb’ye komut akışı ve çıktı akışı ver:',
}, {
  short: 'pdb', title: 'The Debugger: Stepping Through Code with pdb',
  intro: 'Adding `print` calls again and again is a slow way to find a bug. A **debugger** runs the program line by line and shows variable values at that moment. Python’s built-in debugger is `pdb`. In a real terminal you write `breakpoint()` in your code and the program stops there and waits for commands. PyQuest has no terminal for typing commands, so we feed the debugger a **pre-written command script**; the logic is exactly the same.',
  goals: ['Know the basic pdb commands `n`, `p` and `c`', 'Run a function step by step with `pdb.Pdb(...).runcall`', 'Watch how a variable changes round by round with a debugger', 'Explain the limits of `print` debugging'],
  task: 'Write watch(function, argument, commands): feed the commands to pdb through a StringIO, send its output to another StringIO, run the function with `runcall` and return (result, printed values).',
  hint: 'Create `pdb.Pdb(stdin=..., stdout=..., nosigint=True, readrc=False)` and set `use_rawinput = False`. Lines starting with `(Pdb) ` but not `(Pdb) >` are answers to `p` commands.',
  guide: [
    { h: 'Basic pdb commands' },
    { list: ['`n` (next): go to the next line; does not step into function calls.', '`s` (step): step into the called function.', '`p expression` (print): show the value of an expression, e.g. `p result`.', '`c` (continue): run on to the next breakpoint or the end of the program.', '`l` (list): show the source around the current line. `q`: quit.'] },
    { ex: 0 },
    { h: 'Line by line: this lesson’s code' },
    { list: ['`io.StringIO(commands)`: a text stream that feeds commands as if typed on a keyboard.', '`stdout=out`: collects what the debugger writes into `out` instead of the screen.', '`use_rawinput = False`: commands are read from the `stdin` stream instead of `input()`.', '`runcall(function, argument)`: stops the function on its first line, runs it under the debugger and returns its result.', '`n n n p result`: step three lines, then print `result`: 4. In the next round, 10.'] },
    { h: 'In real life' },
    'In a complex calculation, “why did round two give 9 instead of 10?” is answered in minutes with a debugger instead of adding `print` after `print`. The visual debuggers in IDEs (VS Code, PyCharm) rest on the same idea.',
    { h: 'Common mistakes' },
    { list: ['Mixing up `n` and `s`: `n` does not enter a function, so you skip over a bug inside it.', 'Forgetting to remove a `breakpoint()` line before shipping.', 'Not expecting `p` to see only lines that have **already** run.', 'Leaving the debugger open (no `c` or `q`).'] },
    { warn: 'In PyQuest a `breakpoint()` cannot read commands and asks to quit. That is why this lesson feeds commands from a pre-written stream. In a real terminal or an IDE `breakpoint()` works normally.' },
    { sum: ['`n`, `s`, `p`, `c` are the basic commands.', 'A debugger runs the program line by line and shows values.', '`breakpoint()` starts interactive debugging in a real terminal.'] },
  ],
  checks: [
    ['What is the difference between `n` and `s` in pdb?', ['`s` steps into the called function, `n` does not', 'They are identical', '`n` ends the program', '`s` prints a value'], 0, '`n` passes a function call in one step; `s` enters it.'],
    ['What does the `p result` command do?', ['Prints the current value of the expression `result`', 'Deletes the variable result', 'Stops the program', 'Sets result to 0'], 0, '`p` is short for “print”; it evaluates and shows the expression.'],
    ['What do you gain over adding `print`?', ['You can inspect any value at any moment without changing the code', 'The program runs faster', 'Bugs fix themselves', 'The code is backed up'], 0, 'A debugger allows interactive inspection without editing the code.'],
  ],
  steps: ['Step line by line.', 'Print the value.', 'Continue.'],
  quiz: 'Give pdb an input stream and an output stream:',
});

proLesson(129, 'debug-test', 160, {
  prereqs: [78, 79, 51],
  starter: py`
def slug(title):
    return title.lower()

def test_simple():
    assert slug("Hello World") == "hello-world"

def test_spaces():
    assert slug("  many   spaces  ") == "many-spaces"

def test_empty():
    assert slug("") == ""

def run_tests():
    return []

for name, status in run_tests():
    print(name, status)`,
  solution: py`
def slug(title):
    return "-".join(title.lower().split())

def test_simple():
    assert slug("Hello World") == "hello-world"

def test_spaces():
    assert slug("  many   spaces  ") == "many-spaces"

def test_empty():
    assert slug("") == ""

def run_tests():
    results = []
    for name, function in list(globals().items()):
        if name.startswith("test_") and callable(function):
            try:
                function()
                results.append((name, "passed"))
            except AssertionError:
                results.append((name, "failed"))
    return results

for name, status in run_tests():
    print(name, status)`,
  out: 'test_simple passed\ntest_spaces passed\ntest_empty passed',
  need: ['assert', 'globals', 'startswith'],
  tests: [{ append: 'def test_extra():\n    assert slug("A B") == "a-b"\n\ndef test_bad():\n    assert 1 == 2\n\nresults = dict(run_tests())\nprint(len(results), results["test_extra"], results["test_bad"])', out: '5 passed failed' }],
  examples: [
    py`
def add(a, b):
    return a + b

cases = [(1, 2, 3), (0, 0, 0), (-1, 1, 0)]
for a, b, expected in cases:
    assert add(a, b) == expected, f"add({a}, {b}) should be {expected}"
print("all cases passed")`,
    py`
try:
    assert 2 + 2 == 5, "arithmetic broke"
except AssertionError as error:
    print("failed:", error)`,
  ],
  steps: ['def test_x(): assert f(1) == 2', 'runner finds names starting with test_', 'AssertionError → failed'],
  quiz: [['assert', 'slug("A B")', '==', '"a-b"'], ['assertEqual(', 'expect']],
}, {
  short: 'pytest tarzı', title: 'pytest Tarzı Testler: Düz assert ve Test Bulucu',
  intro: 'En çok kullanılan Python test aracı **pytest**’tir. Onun gücü yalın bir fikirdir: `test_` ile başlayan fonksiyonlar yazarsın, içlerinde düz `assert` kullanırsın; araç bu fonksiyonları kendisi bulup çalıştırır. pytest ayrı bir pakettir ve PyQuest’in içinde kurulu değildir; bu derste aynı fikri küçük bir test bulucuyla kendin kuruyorsun. Sonra pytest’i bilgisayarına kurduğunda her şey tanıdık gelecek.',
  goals: ['`test_` ile başlayan fonksiyonlarla test yazmak', 'Düz `assert` ifadesinin neden yeterli olduğunu anlamak', '`globals()` ile test fonksiyonlarını otomatik bulmak', 'Başarılı ve başarısız testleri ayırıp raporlamak'],
  task: 'slug(title) başlığı küçük harfe çevirip boşluklarla bölsün ve "-" ile birleştirsin. run_tests() `test_` ile başlayan her fonksiyonu çalıştırıp (ad, "passed" veya "failed") listesini döndürsün.',
  hint: '`globals()` o anki dosyadaki tüm adları verir. `AssertionError` yakalanırsa test başarısızdır. Boşlukları temizlemek için `split()` kullan.',
  guide: [
    { h: 'Test nedir, assert ne yapar?' },
    'Bir test, kodunu belirli girdilerle çalıştırıp sonucun beklenen olduğunu **kanıtlayan** küçük bir fonksiyondur. `assert koşul` koşul doğruysa hiçbir şey yapmaz, yanlışsa `AssertionError` fırlatır; sonuna `, "mesaj"` ekleyebilirsin.',
    { ex: 1 },
    { h: 'pytest ne yapar?' },
    { list: ['`test_*.py` dosyalarındaki `test_` ile başlayan fonksiyonları bulur.', 'Her birini çalıştırır; `AssertionError` fırlatanı “failed” sayar.', 'Başarısız `assert`’in iki tarafındaki değerleri ayrıntılı gösterir.', '`@pytest.mark.parametrize` ile aynı testi çok girdiyle çalıştırır; benzerini aşağıdaki döngüyle yapabilirsin.'] },
    { ex: 0 },
    { h: 'Satır satır: test bulucu' },
    { list: ['`globals().items()` dosyadaki tüm ad-değer çiftleridir; `list(...)` ile kopya alırız çünkü döngü sırasında sözlük değişebilir.', '`name.startswith("test_") and callable(function)`: yalnızca test fonksiyonlarını seçer.', '`function()` testi çalıştırır; hata çıkmazsa başarılıdır.', '`except AssertionError`: yalnızca `assert` hatasını “failed” sayar; başka bir hata testin kendi kodundaki bir sorundur.'] },
    { h: 'Gerçek hayattan' },
    'Her kod değişikliğinden sonra yüzlerce test saniyeler içinde çalışır. Böylece bir şeyi bozduğunda hemen haberin olur. Ekipler testleri her commit’te otomatik çalıştırır (CI).',
    { h: 'Sık yapılan hatalar' },
    { list: ['Test fonksiyonunun adını `test_` ile başlatmamak: bulucu onu görmez.', 'Testin içine `print` koyup çıktıya bakmak: otomatik doğrulama yapmaz; `assert` kullan.', 'Tek bir testte çok şeyi birden doğrulamak: hangisinin bozulduğu anlaşılmaz.', '`assert (koşul, "mesaj")` yazmak: demet her zaman doğru sayılır; parantezsiz yaz.'] },
    { warn: '`python -O` ile çalıştırılan programlarda `assert` ifadeleri atlanır. Bu yüzden `assert`’i testlerde kullan, kullanıcı girdisini doğrulamak için değil.' },
    { sum: ['Test = beklentiyi kanıtlayan fonksiyon; `assert` onu ifade eder.', 'Test araçları `test_` ile başlayan fonksiyonları otomatik bulur.', 'pytest bu fikrin ayrıntılı ve güçlü halidir.'] },
  ],
  checks: [
    ['Test fonksiyonu yanlış bir sonuç bulursa `assert` ne yapar?', ['AssertionError fırlatır', 'Sessizce False yazar', 'Programı donanımdan kapatır', 'Değeri düzeltir'], 0, 'Başarısızlık bir istisna olarak bildirilir; test aracı onu yakalar.'],
    ['Bir test aracı hangi fonksiyonları test sayar (pytest kuralı)?', ['Adı `test_` ile başlayanları', 'Adında `check` geçenleri', 'Parametre almayan tüm fonksiyonları', 'Büyük harfle başlayanları'], 0, 'İsim kuralı, aracın testleri otomatik bulmasını sağlar.'],
    ['`assert (x == 1, "mesaj")` neden hatalıdır?', ['Demet her zaman doğru sayılır; test asla başarısız olmaz', 'Sözdizimi hatasıdır', 'Mesaj yazdırılamaz', 'x değişir'], 0, 'Dolu bir demet doğrudur; `assert x == 1, "mesaj"` biçimini kullan.'],
  ],
  steps: ['Test yazılır.', 'Bulucu test_ adlarını çalıştırır.', 'AssertionError başarısızlıktır.'],
  quiz: 'slug("A B") sonucunu doğrulayan satırı kur:',
}, {
  short: 'pytest style', title: 'pytest-Style Tests: Plain assert and a Test Finder',
  intro: 'The most widely used Python test tool is **pytest**. Its strength is a plain idea: you write functions whose names start with `test_`, use plain `assert` inside them, and the tool finds and runs those functions itself. pytest is a separate package and is not installed inside PyQuest; in this lesson you build the same idea with a small test finder. When you later install pytest on your computer, everything will feel familiar.',
  goals: ['Write tests as functions starting with `test_`', 'Understand why a plain `assert` is enough', 'Find test functions automatically with `globals()`', 'Separate and report passed and failed tests'],
  task: 'slug(title) should lowercase the title, split on whitespace and join with "-". run_tests() runs every function whose name starts with `test_` and returns a list of (name, "passed" or "failed").',
  hint: '`globals()` gives every name in the current file. If `AssertionError` is caught, the test failed. Use `split()` to clean up spaces.',
  guide: [
    { h: 'What is a test, what does assert do?' },
    'A test is a small function that runs your code with chosen inputs and **proves** the result is what you expect. `assert condition` does nothing when the condition is true and raises `AssertionError` when it is false; you can add `, "message"` at the end.',
    { ex: 1 },
    { h: 'What does pytest do?' },
    { list: ['It finds functions starting with `test_` in `test_*.py` files.', 'It runs each; a function that raises `AssertionError` counts as “failed”.', 'For a failing `assert` it shows the values on both sides in detail.', '`@pytest.mark.parametrize` runs the same test with many inputs; you can do something similar with the loop below.'] },
    { ex: 0 },
    { h: 'Line by line: the test finder' },
    { list: ['`globals().items()` are all name-value pairs in the file; we wrap it in `list(...)` because the dictionary can change during the loop.', '`name.startswith("test_") and callable(function)`: picks only test functions.', '`function()` runs the test; no error means it passed.', '`except AssertionError`: only an `assert` failure counts as “failed”; any other error is a problem in the test’s own code.'] },
    { h: 'In real life' },
    'After every code change hundreds of tests run in seconds, so you learn at once if you broke something. Teams run tests automatically on every commit (CI).',
    { h: 'Common mistakes' },
    { list: ['Not starting a test name with `test_`: the finder never sees it.', 'Putting a `print` in a test and eyeballing it: that does not verify anything automatically; use `assert`.', 'Checking too many things in one test: you cannot tell which one broke.', 'Writing `assert (condition, "message")`: a tuple is always true; write it without parentheses.'] },
    { warn: 'Programs started with `python -O` skip `assert` statements. Use `assert` in tests, not to validate user input.' },
    { sum: ['A test is a function that proves an expectation; `assert` expresses it.', 'Test tools find functions starting with `test_` automatically.', 'pytest is the detailed, powerful form of this idea.'] },
  ],
  checks: [
    ['What does `assert` do when a test finds a wrong result?', ['Raises AssertionError', 'Quietly prints False', 'Shuts down the hardware', 'Fixes the value'], 0, 'A failure is reported as an exception that the test tool catches.'],
    ['Which functions does a test tool treat as tests (the pytest rule)?', ['Those whose name starts with `test_`', 'Those with `check` in the name', 'All functions that take no parameters', 'Those starting with a capital letter'], 0, 'The naming rule lets the tool find tests automatically.'],
    ['Why is `assert (x == 1, "message")` wrong?', ['A non-empty tuple is always true, so the test never fails', 'It is a syntax error', 'The message cannot be printed', 'It changes x'], 0, 'Use the form `assert x == 1, "message"`.'],
  ],
  steps: ['A test is written.', 'The finder runs test_ names.', 'AssertionError means failure.'],
  quiz: 'Build the line that verifies slug("A B"):',
});

proLesson(130, 'debug-test', 170, {
  prereqs: [79, 129],
  starter: py`
import io
import unittest

class Cart:
    def __init__(self):
        self.items = []

    def add(self, name, price, qty=1):
        if price <= 0 or qty < 1:
            raise ValueError("price and quantity must be positive")
        self.items.append((name, price, qty))

    def total(self):
        return sum(price * qty for _, price, qty in self.items)

class TestCart(unittest.TestCase):
    def test_total(self):
        self.assertEqual(self.cart.total(), 10)

suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestCart)
result = unittest.TextTestRunner(stream=io.StringIO()).run(suite)
print("tests:", result.testsRun, "failures:", len(result.failures), "errors:", len(result.errors))`,
  solution: py`
import io
import unittest

class Cart:
    def __init__(self):
        self.items = []

    def add(self, name, price, qty=1):
        if price <= 0 or qty < 1:
            raise ValueError("price and quantity must be positive")
        self.items.append((name, price, qty))

    def total(self):
        return sum(price * qty for _, price, qty in self.items)

class TestCart(unittest.TestCase):
    def setUp(self):
        self.cart = Cart()
        self.cart.add("pen", 5, 2)

    def test_total(self):
        self.assertEqual(self.cart.total(), 10)

    def test_invalid(self):
        for price, qty in [(0, 1), (-1, 1), (5, 0)]:
            with self.subTest(price=price, qty=qty):
                self.assertRaises(ValueError, self.cart.add, "x", price, qty)

    def test_setup_is_fresh(self):
        self.assertEqual(len(self.cart.items), 1)

suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestCart)
result = unittest.TextTestRunner(stream=io.StringIO()).run(suite)
print("tests:", result.testsRun, "failures:", len(result.failures), "errors:", len(result.errors))`,
  out: 'tests: 3 failures: 0 errors: 0',
  need: ['setUp', 'subTest', 'assertRaises'],
  tests: [{ append: 'Cart.total = lambda self: 0\nfresh = unittest.defaultTestLoader.loadTestsFromTestCase(TestCart)\nbroken = unittest.TextTestRunner(stream=io.StringIO()).run(fresh)\nprint("caught the bug:", len(broken.failures) >= 1)', out: 'caught the bug: True' }],
  examples: [
    py`
import io
import unittest

class TestMath(unittest.TestCase):
    def setUp(self):
        self.numbers = [1, 2, 3]

    def tearDown(self):
        self.numbers = None

    def test_sum(self):
        self.assertEqual(sum(self.numbers), 6)

    def test_each_positive(self):
        for n in self.numbers:
            with self.subTest(n=n):
                self.assertGreater(n, 0)

suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestMath)
result = unittest.TextTestRunner(stream=io.StringIO()).run(suite)
print(result.testsRun, result.wasSuccessful())`,
  ],
  steps: ['setUp()   (fresh object for each test)', 'subTest   (many cases in one loop)', 'run(suite) → tests / failures / errors'],
  quiz: [['def', 'setUp(self):', 'self.cart', '=', 'Cart()'], ['def init(self):', 'self.cart == Cart']],
}, {
  short: 'setUp ve subTest', title: 'unittest’i Derinleştirmek: setUp, subTest ve Testi Test Etmek',
  intro: 'Testler çoğaldıkça aynı hazırlık kodu her testte tekrar eder. `unittest` bunun için `setUp` (her testten önce çalışır) ve `tearDown` (sonra çalışır) sunar. `subTest` ise tek bir testte birçok durumu ayrı ayrı raporlar. Son olarak önemli bir soru: **testlerin gerçekten hata yakalıyor mu?** Kodu bilerek bozup testlerin başarısız olduğunu görmek bunu kanıtlar.',
  goals: ['`setUp` ile her teste temiz bir başlangıç durumu vermek', '`subTest` ile bir döngüdeki her durumu ayrı doğrulamak', '`assertRaises` ile hata beklemek', 'Kodu bilerek bozarak testlerin hata yakaladığını doğrulamak'],
  task: 'TestCart sınıfına setUp ekle (self.cart = Cart(); içine "pen", 5, 2 ekle). test_invalid testinde (0, 1), (-1, 1) ve (5, 0) için subTest ile ValueError beklenmesini kur. test_setup_is_fresh sepette tek ürün olduğunu doğrulasın.',
  hint: '`setUp` her test metodundan önce çalıştığı için `self.cart` her testte yenidir. `self.assertRaises(ValueError, self.cart.add, "x", price, qty)` çağrıyı ve hatayı birlikte kontrol eder.',
  guide: [
    { h: 'Hazırlık ve temizlik' },
    { list: ['`setUp(self)`: **her test metodundan önce** çalışır; testlerin birbirinden bağımsız olmasını sağlar.', '`tearDown(self)`: her testten sonra çalışır (dosya silmek, bağlantı kapatmak için).', 'Bir testin değiştirdiği veri diğerini etkilememeli: sıra değişse bile sonuç aynı olmalı.'] },
    { ex: 0 },
    { h: 'subTest: çok durum, tek test' },
    '`with self.subTest(price=price, qty=qty):` bloğu içinde bir doğrulama başarısız olsa bile döngü devam eder ve **her başarısız durum ayrı** raporlanır; mesajda hangi değerlerin kötü olduğu görünür.',
    { h: 'Satır satır' },
    { list: ['`setUp`: önce sepeti kur, içine bir ürün koy; her test aynı başlangıçtan çıkar.', '`self.assertRaises(ValueError, self.cart.add, "x", price, qty)`: `cart.add("x", price, qty)` çağrılır ve `ValueError` beklenir; fırlatılmazsa test başarısız olur.', '`result.testsRun`: üç test metodu çalışır (subTest’ler ayrı test sayılmaz).', '“Testi test etmek”: `Cart.total` bilerek sıfır döndürecek şekilde bozulur; `test_total` başarısız olmalıdır, olmazsa testin değeri yoktur.'] },
    { h: 'Gerçek hayattan' },
    'Mutasyon testi denen yaklaşım kodu otomatik bozup testlerin hatayı yakalayıp yakalamadığını ölçer. Burada aynı fikri elle uyguluyoruz.',
    { h: 'Sık yapılan hatalar' },
    { list: ['`setUp` yerine sınıf düzeyinde bir liste tanımlamak: testler aynı listeyi paylaşıp birbirini bozar.', '`assertRaises(ValueError, self.cart.add("x", 0, 1))` yazmak: çağrı henüz `assertRaises` içine girmeden çalışır ve hata testi çökertir; fonksiyonu ve argümanlarını ayrı ver.', '`setUp` içindeki hata yüzünden bütün testlerin “error” vermesine şaşırmak.', 'Test metodunun adını `test_` ile başlatmamak: çalışmaz.'] },
    { sum: ['`setUp` her test için temiz başlangıç, `tearDown` temizlik sağlar.', '`subTest` döngüdeki her durumu ayrı raporlar.', 'İyi bir test, kod bozulunca başarısız olan testtir.'] },
  ],
  checks: [
    ['`setUp` ne zaman çalışır?', ['Her test metodundan önce', 'Yalnızca bir kez, en başta', 'Tüm testlerden sonra', 'Yalnızca başarısız testlerde'], 0, 'Her test taze bir ortamdan başlasın diye her metottan önce çalışır.'],
    ['`self.assertRaises(ValueError, f, 1)` neyi yapar?', ['f(1) çağrısını yapıp ValueError bekler', 'f’yi 1 kez çağırır ve sonucu yazdırır', 'ValueError sınıfını oluşturur', 'f’yi tanımlar'], 0, 'Fonksiyon ve argümanları ayrı verilir; hata fırlatılmazsa test başarısız olur.'],
    ['Testlerin hata yakaladığını nasıl kanıtlarsın?', ['Kodu bilerek bozup testlerin başarısız olduğunu görerek', 'Testleri daha çok çalıştırarak', 'Testlere print ekleyerek', 'Testleri silerek'], 0, 'Hiç başarısız olmayan bir test hiçbir şeyi korumuyor olabilir.'],
  ],
  steps: ['Her test yeni sepetle başlar.', 'Her durum ayrı raporlanır.', 'Sonuçlar sayılır.'],
  quiz: 'Her testten önce yeni sepet kuran metodu yaz:',
}, {
  short: 'setUp and subTest', title: 'Going Deeper with unittest: setUp, subTest and Testing the Tests',
  intro: 'As tests multiply, the same preparation code repeats in each one. `unittest` offers `setUp` (runs before every test) and `tearDown` (runs after). `subTest` reports many cases separately within one test. Finally an important question: **do your tests really catch bugs?** Breaking the code on purpose and seeing the tests fail proves it.',
  goals: ['Give every test a clean start with `setUp`', 'Check every case in a loop separately with `subTest`', 'Expect errors with `assertRaises`', 'Verify the tests catch bugs by breaking the code on purpose'],
  task: 'Add setUp to TestCart (self.cart = Cart(); add "pen", 5, 2). In test_invalid, use subTest to expect ValueError for (0, 1), (-1, 1) and (5, 0). test_setup_is_fresh should verify the cart holds a single item.',
  hint: '`setUp` runs before every test method, so `self.cart` is new in each test. `self.assertRaises(ValueError, self.cart.add, "x", price, qty)` checks the call and the error together.',
  guide: [
    { h: 'Preparation and clean-up' },
    { list: ['`setUp(self)`: runs **before every test method**; keeps tests independent.', '`tearDown(self)`: runs after every test (delete files, close connections).', 'Data changed by one test must not affect another: the result should be the same in any order.'] },
    { ex: 0 },
    { h: 'subTest: many cases, one test' },
    'Inside `with self.subTest(price=price, qty=qty):` a failing check does not stop the loop and **each failing case is reported separately**, with the offending values in the message.',
    { h: 'Line by line' },
    { list: ['`setUp`: build the cart and put one item in it; every test starts from the same point.', '`self.assertRaises(ValueError, self.cart.add, "x", price, qty)`: calls `cart.add("x", price, qty)` and expects `ValueError`; if none is raised the test fails.', '`result.testsRun`: three test methods run (subTests do not count as tests).', '“Testing the test”: `Cart.total` is broken on purpose to return zero; `test_total` must fail, otherwise the test has no value.'] },
    { h: 'In real life' },
    'An approach called mutation testing automatically breaks code to measure whether the tests catch it. Here we apply the same idea by hand.',
    { h: 'Common mistakes' },
    { list: ['A class-level list instead of `setUp`: tests share the same list and break each other.', 'Writing `assertRaises(ValueError, self.cart.add("x", 0, 1))`: the call runs before `assertRaises` and the error crashes the test; pass the function and its arguments separately.', 'Being surprised that an error inside `setUp` makes every test report “error”.', 'Not starting a test method name with `test_`: it never runs.'] },
    { sum: ['`setUp` gives a clean start and `tearDown` cleans up.', '`subTest` reports each case in a loop separately.', 'A good test is one that fails when the code breaks.'] },
  ],
  checks: [
    ['When does `setUp` run?', ['Before every test method', 'Once at the very beginning', 'After all tests', 'Only for failing tests'], 0, 'It runs before each method so every test starts in a fresh environment.'],
    ['What does `self.assertRaises(ValueError, f, 1)` do?', ['Calls f(1) and expects a ValueError', 'Calls f once and prints the result', 'Creates the ValueError class', 'Defines f'], 0, 'The function and its arguments are passed separately; if no error is raised the test fails.'],
    ['How do you prove your tests catch bugs?', ['Break the code on purpose and see the tests fail', 'Run the tests more often', 'Add prints to the tests', 'Delete the tests'], 0, 'A test that never fails might protect nothing.'],
  ],
  steps: ['Every test starts with a new cart.', 'Each case is reported separately.', 'Results are counted.'],
  quiz: 'Write the method that builds a new cart before each test:',
});

proLesson(131, 'debug-test', 170, {
  prereqs: [130, 11, 14],
  starter: py`
from unittest.mock import Mock

def checkout(gateway, amount):
    return "?"

ok = Mock()
ok.charge.return_value = True
no = Mock()
no.charge.return_value = False
print(checkout(ok, 30))
print(checkout(no, 30))
print(checkout(ok, 0))
print(ok.charge.call_count)
ok.charge.assert_called_once_with(30)
print("verified")`,
  solution: py`
from unittest.mock import Mock

def checkout(gateway, amount):
    if amount <= 0:
        return "invalid"
    return "paid" if gateway.charge(amount) else "declined"

ok = Mock()
ok.charge.return_value = True
no = Mock()
no.charge.return_value = False
print(checkout(ok, 30))
print(checkout(no, 30))
print(checkout(ok, 0))
print(ok.charge.call_count)
ok.charge.assert_called_once_with(30)
print("verified")`,
  out: 'paid\ndeclined\ninvalid\n1\nverified',
  need: ['Mock', 'return_value', 'assert_called_once_with'],
  tests: [{ append: 'ok.charge.reset_mock()\nprint(checkout(ok, -5), ok.charge.called)\nprint(checkout(ok, 7), ok.charge.call_args)', out: 'invalid False\npaid call(7)' }],
  examples: [
    py`
from unittest.mock import patch
import random

def roll_two():
    return random.randint(1, 6) + random.randint(1, 6)

with patch("random.randint", return_value=4):
    print(roll_two())
print(1 <= roll_two() <= 12)`,
    py`
from unittest.mock import Mock

sender = Mock()
sender.send("ada", "hi")
sender.send("can", "yo")
print(sender.send.call_count)
print(sender.send.call_args_list[0])`,
  ],
  steps: ['Mock()   (a fake object)', 'charge.return_value = True', 'assert_called_once_with(30)'],
  quiz: [['gateway', '=', 'Mock(', ')'], ['Fake.real(', 'pay']],
}, {
  short: 'Mock', title: 'Sahte Nesneler: unittest.mock',
  intro: 'Gerçek bir ödeme servisini testte çağıramazsın: yavaştır, paraya mal olur ve sonucu kontrol edemezsin. Çözüm: servisin yerine geçen **sahte nesne** (mock). `unittest.mock.Mock` her metodu çağrılabilen, ne döndüreceğini senin belirlediğin ve nasıl çağrıldığını kaydeden bir nesnedir. Böylece iş mantığını dış dünyadan bağımsız test edersin.',
  goals: ['`Mock()` ile sahte bir bağımlılık oluşturmak', '`return_value` ile sahte nesnenin cevabını belirlemek', '`call_count` ve `assert_called_once_with` ile çağrıları doğrulamak', '`patch` ile gerçek bir fonksiyonu geçici olarak değiştirmek'],
  task: 'checkout(gateway, amount) tutar sıfır veya negatifse "invalid" döndürsün (ödeme servisi çağrılmasın); değilse gateway.charge(amount) True ise "paid", değilse "declined" döndürsün.',
  hint: 'Önce tutarı kontrol et ve erken dön; böylece `charge` hiç çağrılmaz. Sonra `gateway.charge(amount)` sonucuna göre karar ver.',
  guide: [
    { h: 'Neden sahte nesne?' },
    'Test; hızlı, tekrarlanabilir ve dış dünyadan bağımsız olmalıdır. E-posta, ödeme, ağ ve veritabanı gibi bağımlılıkların yerine `Mock` koyarsın. `Mock` her niteliğe ve metoda otomatik cevap verir; sen yalnızca ilgilendiğin davranışı ayarlarsın.',
    { ex: 1 },
    { h: 'Satır satır' },
    { list: ['`ok = Mock()`: boş bir sahte nesne. `ok.charge` otomatik olarak yeni bir sahte metot olur.', '`ok.charge.return_value = True`: `charge(...)` çağrılınca `True` döner.', '`checkout(ok, 0)`: tutar geçersiz olduğu için servis çağrılmaz; `call_count` bunu kanıtlar (yalnızca ilk çağrı sayıldı: 1).', '`assert_called_once_with(30)`: tam olarak bir kez ve `30` ile çağrıldığını doğrular; değilse `AssertionError`.'] },
    { h: 'patch: gerçeğin yerini geçici almak' },
    '`patch("random.randint", return_value=4)` bloğu içinde `random.randint` her zaman 4 döndürür; blok bitince gerçek fonksiyon geri gelir. Rastgele veya saate bağlı kodu böyle sabitlersin.',
    { ex: 0 },
    { h: 'Gerçek hayattan' },
    'Bir sipariş sistemi testinde gerçek kart çekmek yerine sahte ödeme servisi kullanılır; “ödeme reddedilirse sipariş iptal edilir mi?” sorusu saniyeler içinde denenir.',
    { h: 'Sık yapılan hatalar' },
    { list: ['Her şeyi mock’lamak: test yalnızca mock’un ayarını doğrular, gerçek davranışı değil.', '`patch` ile yanlış adı değiştirmek: kodun **kullandığı** yeri değiştir (`random.randint` çağrılıyorsa `"random.randint"`).', '`return_value` ayarlamayı unutmak: `Mock` döndürülür ve bu her zaman “doğru” sayılır.', '`assert_called_once_with` ile argüman sırasını ya da türünü yanlış yazmak.'] },
    { sum: ['`Mock` dış bağımlılığın yerine geçen sahte nesnedir.', '`return_value` cevabı, `call_count` ve `assert_called...` çağrıları doğrular.', '`patch` bir fonksiyonu blok boyunca değiştirir.'] },
  ],
  checks: [
    ['`Mock()` nesnesinde `m.charge.return_value = True` ne yapar?', ['`m.charge(...)` çağrılınca True döndürür', 'charge metodunu siler', 'Mock’u True yapar', 'Hata fırlatır'], 0, 'Sahte metodun döndüreceği değeri belirler.'],
    ['`assert_called_once_with(30)` ne zaman başarısız olur?', ['Metot hiç çağrılmadıysa, birden fazla çağrıldıysa ya da farklı argümanla çağrıldıysa', 'Yalnızca hiç çağrılmadıysa', 'Hiçbir zaman', 'Yalnızca 30 ile çağrıldıysa'], 0, 'Tam olarak bir çağrı ve doğru argüman beklenir.'],
    ['Testte neden gerçek ödeme servisi yerine mock kullanılır?', ['Hızlı, ücretsiz ve tekrarlanabilir olsun diye', 'Mock daha doğru çalışır', 'Gerçek servis Python’da çalışmaz', 'Testler kısalsın diye yalnızca'], 0, 'Dış bağımlılıklar testleri yavaş, pahalı ve belirsiz yapar.'],
  ],
  steps: ['Sahte nesne kurulur.', 'Cevabı ayarlanır.', 'Çağrılar doğrulanır.'],
  quiz: 'Sahte bir ödeme servisi oluştur:',
}, {
  short: 'Mock', title: 'Fake Objects: unittest.mock',
  intro: 'In a test you cannot call a real payment service: it is slow, it costs money and you cannot control its answer. The fix is a **fake object** (a mock) that stands in for the service. `unittest.mock.Mock` is an object whose every method can be called, whose return values you choose and which records how it was called. That lets you test business logic independently of the outside world.',
  goals: ['Create a fake dependency with `Mock()`', 'Set the fake’s answer with `return_value`', 'Verify calls with `call_count` and `assert_called_once_with`', 'Replace a real function temporarily with `patch`'],
  task: 'checkout(gateway, amount) should return "invalid" if the amount is zero or negative (the gateway must not be called); otherwise "paid" if gateway.charge(amount) is True, else "declined".',
  hint: 'Check the amount first and return early, so `charge` is never called. Then decide from the result of `gateway.charge(amount)`.',
  guide: [
    { h: 'Why fake objects?' },
    'A test should be fast, repeatable and independent of the outside world. For dependencies such as e-mail, payments, networks and databases you put a `Mock` in their place. A `Mock` answers every attribute and method automatically; you set up only the behaviour you care about.',
    { ex: 1 },
    { h: 'Line by line' },
    { list: ['`ok = Mock()`: an empty fake object. `ok.charge` automatically becomes a new fake method.', '`ok.charge.return_value = True`: calling `charge(...)` returns `True`.', '`checkout(ok, 0)`: the amount is invalid so the gateway is not called; `call_count` proves it (only the first call counted: 1).', '`assert_called_once_with(30)`: verifies it was called exactly once with `30`; otherwise `AssertionError`.'] },
    { h: 'patch: temporarily replacing the real thing' },
    'Inside `patch("random.randint", return_value=4)` the function `random.randint` always returns 4; when the block ends the real function is back. This is how you pin down random or clock-dependent code.',
    { ex: 0 },
    { h: 'In real life' },
    'When testing an order system a fake payment service replaces a real card charge; “is the order cancelled if payment is declined?” is answered in seconds.',
    { h: 'Common mistakes' },
    { list: ['Mocking everything: the test only verifies the mock’s setup, not real behaviour.', 'Patching the wrong name: patch the place the code **uses** (`"random.randint"` if the code calls `random.randint`).', 'Forgetting `return_value`: a `Mock` is returned, which always counts as “true”.', 'Getting the argument order or type wrong in `assert_called_once_with`.'] },
    { sum: ['`Mock` is a fake object replacing an outside dependency.', '`return_value` sets the answer; `call_count` and `assert_called...` verify calls.', '`patch` swaps a function for the length of a block.'] },
  ],
  checks: [
    ['What does `m.charge.return_value = True` do on a `Mock()`?', ['Makes `m.charge(...)` return True', 'Deletes the charge method', 'Makes the mock True', 'Raises an error'], 0, 'It sets the value the fake method returns.'],
    ['When does `assert_called_once_with(30)` fail?', ['If the method was never called, called more than once or called with other arguments', 'Only if it was never called', 'Never', 'Only if it was called with 30'], 0, 'Exactly one call with the right argument is expected.'],
    ['Why use a mock instead of the real payment service in a test?', ['To be fast, free and repeatable', 'A mock works more accurately', 'The real service does not run in Python', 'Only to make tests shorter'], 0, 'Outside dependencies make tests slow, costly and unpredictable.'],
  ],
  steps: ['A fake object is created.', 'Its answer is set.', 'Calls are verified.'],
  quiz: 'Create a fake payment gateway:',
});

// ======================= BÖLÜM 17: GIT VE PAKETLEME =======================
proLesson(132, 'tooling-pro', 170, {
  prereqs: [10, 56, 8],
  starter: py`
import hashlib

repo = {}

def commit(message, files, parent=None):
    content = f"{message}|{sorted(files.items())}|{parent}"
    commit_id = hashlib.sha1(content.encode()).hexdigest()[:7]
    repo[commit_id] = {"message": message, "files": dict(files), "parent": parent}
    return commit_id

def log(head):
    return []

def changed_files(old_id, new_id):
    return []

first = commit("add readme", {"README.md": "hi"})
second = commit("add code", {"README.md": "hi", "app.py": "print(1)"}, first)
third = commit("fix typo", {"README.md": "hello", "app.py": "print(1)"}, second)
for line in log(third):
    print(line)
print(changed_files(second, third))`,
  solution: py`
import hashlib

repo = {}

def commit(message, files, parent=None):
    content = f"{message}|{sorted(files.items())}|{parent}"
    commit_id = hashlib.sha1(content.encode()).hexdigest()[:7]
    repo[commit_id] = {"message": message, "files": dict(files), "parent": parent}
    return commit_id

def log(head):
    lines = []
    while head is not None:
        lines.append(f"{head} {repo[head]['message']}")
        head = repo[head]["parent"]
    return lines

def changed_files(old_id, new_id):
    old = repo[old_id]["files"]
    new = repo[new_id]["files"]
    names = set(old) | set(new)
    return sorted(name for name in names if old.get(name) != new.get(name))

first = commit("add readme", {"README.md": "hi"})
second = commit("add code", {"README.md": "hi", "app.py": "print(1)"}, first)
third = commit("fix typo", {"README.md": "hello", "app.py": "print(1)"}, second)
for line in log(third):
    print(line)
print(changed_files(second, third))`,
  out: '1eabdb9 fix typo\n2014f83 add code\n2b8439f add readme\n[\'README.md\']',
  need: ['while', 'set('],
  tests: [{ append: 'fourth = commit("rename", {"a.py": "1"}, third)\nprint(len(log(fourth)), changed_files(third, fourth))\nprint(log(first))', out: '4 [\'README.md\', \'a.py\', \'app.py\']\n[\'2b8439f add readme\']' }],
  examples: [
    py`
import hashlib

print(hashlib.sha1(b"hello").hexdigest()[:7])
print(hashlib.sha1(b"hello").hexdigest()[:7] == hashlib.sha1(b"hello").hexdigest()[:7])
print(hashlib.sha1(b"hellO").hexdigest()[:7])`,
    py`
old = {"a.py": "1", "b.py": "2"}
new = {"a.py": "1", "b.py": "3", "c.py": "4"}
added = sorted(set(new) - set(old))
removed = sorted(set(old) - set(new))
modified = sorted(n for n in set(old) & set(new) if old[n] != new[n])
print(added, removed, modified)`,
  ],
  steps: ['commit   (content + parent)', 'id = sha1(content)[:7]', 'log: follow parent links'],
  quiz: [['head', '=', 'repo[head][', '"parent"', ']'], ['repo.next(head)', 'next']],
}, {
  short: 'Git modeli', title: 'Git Nasıl Çalışır? Commit Zincirini Kendin Kur',
  intro: '**Git** kodunun tarihçesini tutan bir sürüm kontrol sistemidir. Komutları ezberlemek yerine içindeki fikri anlarsan her şey kolaylaşır: Git bir **commit** zinciri tutar. Her commit dosyaların o andaki halini, bir mesajı ve bir **üst commit**’i (parent) saklar. Commit’in kimliği, içeriğinin **özetinden (hash)** üretilir. PyQuest’te `git` komutu çalışmaz (uygulama alt süreç başlatamaz), bu yüzden aynı modeli sözlük ve `hashlib` ile kuruyoruz.',
  goals: ['Bir commit’in mesaj, dosya içeriği ve üst commit içerdiğini açıklamak', 'Commit kimliğinin içerikten hash ile üretildiğini anlamak', '`log` benzeri bir geçmiş yürüyüşü yazmak', 'İki commit arasında değişen dosyaları bulmak'],
  task: 'log(head) head’den başlayıp üst commit’leri izleyerek her commit için "<kimlik> <mesaj>" satırı döndürsün (en yeni önce). changed_files(old_id, new_id) iki commit arasında eklenen, silinen veya içeriği değişen dosyaların sıralı adlarını döndürsün.',
  hint: '`log` için `while head is not None` kullan ve her turda `head = repo[head]["parent"]` yap. `changed_files` için iki sözlüğün anahtar kümelerini birleştir ve `old.get(ad) != new.get(ad)` olanları seç.',
  guide: [
    { h: 'Git’in temel fikri' },
    { list: ['**Commit**: projenin bir andaki tam görüntüsü + mesaj + üst commit.', '**Üst commit (parent)**: commit’leri bir zincire bağlar; geçmiş bu zincirdir.', '**Hash**: içerikten üretilen kısa kimlik. İçerik bir harf değişirse kimlik tamamen değişir; bu yüzden geçmiş sessizce değiştirilemez.', '**Çalışma alanı ve staging**: `git add` değişikliği hazırlar, `git commit` kalıcı hale getirir.'] },
    { ex: 0 },
    { h: 'Gerçek Git komutları (terminalde)' },
    { list: ['`git init` yeni depo başlatır, `git status` durumu gösterir.', '`git add dosya` ve `git commit -m "mesaj"` bir commit oluşturur.', '`git log --oneline` bu derste yazdığımız `log` fonksiyonunun gerçek karşılığıdır.', '`git diff` ve `git show` iki hal arasındaki farkı gösterir.', '`.gitignore` dosyası, takip edilmemesi gereken dosyaları (şifreler, `__pycache__`) listeler.'] },
    { h: 'Satır satır' },
    { list: ['`hashlib.sha1(content.encode()).hexdigest()[:7]`: mesaj, dosyalar ve üst commit’ten 7 karakterlik kimlik üretir (Git de kısa hash gösterir).', '`while head is not None`: üst commit kalmayana kadar geriye yürür.', '`set(old) | set(new)`: iki sürümdeki tüm dosya adları.', '`old.get(name) != new.get(name)`: dosya yeni, silinmiş ya da değişmişse farklıdır.'] },
    { ex: 1 },
    { h: 'Gerçek hayattan' },
    'Bir hata çıktığında `git log` ve `git diff` ile “bu satırı kim, ne zaman, neden değiştirdi?” sorusunu cevaplarsın. Ekipler aynı depoyu bu zincir sayesinde birleştirir.',
    { h: 'Sık yapılan hatalar' },
    { list: ['Parola veya anahtarları commit etmek: geçmişten silmek zordur, `.gitignore` kullan.', 'Tek bir devasa commit yapmak: küçük, anlamlı commit’ler geçmişi okunur kılar.', 'Anlamsız mesajlar (“düzeltme”): “fatura toplamı KDV ile hesaplanıyor” gibi neden anlat.', '`git add` adımını unutmak: dosyalar hazırlık alanına eklenmezse commit’e girmez.'] },
    { warn: 'PyQuest içinde gerçek `git` çalıştıramazsın. Komutları kendi bilgisayarında bir klasörde dene: `git init`, bir dosya ekle, `git add .`, `git commit -m "ilk"`.' },
    { sum: ['Git bir commit zinciridir; her commit içerik, mesaj ve üst commit saklar.', 'Kimlik içerikten hash ile üretilir.', '`git log` zinciri yürür, `git diff` iki hali karşılaştırır.'] },
  ],
  checks: [
    ['Commit kimliği (hash) nasıl üretilir?', ['Commit içeriğinin özetinden', 'Rastgele bir sayıdan', 'Saat saniyesinden', 'Dosya adından'], 0, 'İçerik değişirse hash de değişir; bu geçmişin bütünlüğünü korur.'],
    ['Üst commit (parent) neden saklanır?', ['Commit’leri bir geçmiş zincirine bağlamak için', 'Dosyaları sıkıştırmak için', 'Parolaları saklamak için', 'Kodu çalıştırmak için'], 0, 'Zincir sayesinde `git log` geriye doğru yürüyebilir.'],
    ['`.gitignore` ne işe yarar?', ['Git’in takip etmeyeceği dosyaları belirler', 'Commit’leri siler', 'Hataları gizler', 'Dosyaları şifreler'], 0, 'Parolalar ve geçici dosyalar depoya girmesin diye listelenir.'],
  ],
  steps: ['Commit içerik ve üst commit tutar.', 'Kimlik içerikten üretilir.', 'Geçmiş zincir izlenerek okunur.'],
  quiz: 'Üst commit’e geçen satırı kur:',
}, {
  short: 'Git model', title: 'How Git Works: Build a Commit Chain Yourself',
  intro: '**Git** is a version control system that keeps your code’s history. Instead of memorising commands, understand the idea and everything gets easier: Git stores a chain of **commits**. Each commit keeps the files as they were, a message and a **parent commit**. The commit’s identity is made from a **hash** of its content. The `git` command cannot run in PyQuest (the app cannot start subprocesses), so we build the same model with a dictionary and `hashlib`.',
  goals: ['Explain that a commit holds a message, file contents and a parent', 'Understand that a commit id is a hash of its content', 'Write a `log`-like history walk', 'Find the files that changed between two commits'],
  task: 'log(head) should start at head and follow parent commits, returning a line "<id> <message>" for each (newest first). changed_files(old_id, new_id) returns the sorted names of files added, removed or changed between two commits.',
  hint: 'For `log` use `while head is not None` and set `head = repo[head]["parent"]` each round. For `changed_files` combine the two key sets and pick names where `old.get(name) != new.get(name)`.',
  guide: [
    { h: 'Git’s core idea' },
    { list: ['**Commit**: a full snapshot of the project + a message + a parent commit.', '**Parent**: links commits into a chain; history is that chain.', '**Hash**: a short id made from the content. Change one letter and the id changes completely, so history cannot be altered silently.', '**Working area and staging**: `git add` prepares a change, `git commit` makes it permanent.'] },
    { ex: 0 },
    { h: 'Real Git commands (in a terminal)' },
    { list: ['`git init` starts a repository, `git status` shows the state.', '`git add file` and `git commit -m "message"` create a commit.', '`git log --oneline` is the real counterpart of the `log` function we write here.', '`git diff` and `git show` display the difference between two states.', 'A `.gitignore` file lists files that must not be tracked (secrets, `__pycache__`).'] },
    { h: 'Line by line' },
    { list: ['`hashlib.sha1(content.encode()).hexdigest()[:7]`: makes a 7-character id from the message, files and parent (Git shows short hashes too).', '`while head is not None`: walks back until no parent is left.', '`set(old) | set(new)`: every file name in either version.', '`old.get(name) != new.get(name)`: the file is new, removed or changed.'] },
    { ex: 1 },
    { h: 'In real life' },
    'When a bug appears, `git log` and `git diff` answer “who changed this line, when and why?”. Teams merge work on the same repository thanks to this chain.',
    { h: 'Common mistakes' },
    { list: ['Committing passwords or keys: removing them from history is hard, use `.gitignore`.', 'One huge commit: small, meaningful commits keep history readable.', 'Meaningless messages (“fix”): explain why, such as “invoice total now includes VAT”.', 'Forgetting `git add` and expecting the commit to hold the change.'] },
    { warn: 'You cannot run real `git` inside PyQuest. Try the commands on your own computer in a folder: `git init`, add a file, `git add .`, `git commit -m "first"`.' },
    { sum: ['Git is a chain of commits; each stores content, a message and a parent.', 'The id is a hash of the content.', '`git log` walks the chain, `git diff` compares two states.'] },
  ],
  checks: [
    ['How is a commit id (hash) produced?', ['From a digest of the commit’s content', 'From a random number', 'From the current second', 'From the file name'], 0, 'If the content changes the hash changes, which protects the integrity of history.'],
    ['Why is the parent commit stored?', ['To link commits into a history chain', 'To compress files', 'To store passwords', 'To run code'], 0, 'The chain lets `git log` walk backwards.'],
    ['What is `.gitignore` for?', ['It names files Git must not track', 'It deletes commits', 'It hides errors', 'It encrypts files'], 0, 'Passwords and temporary files are listed so they stay out of the repository.'],
  ],
  steps: ['A commit keeps content and a parent.', 'The id is made from the content.', 'History is read by following the chain.'],
  quiz: 'Build the line that moves to the parent commit:',
});

proLesson(133, 'tooling-pro', 180, {
  prereqs: [132, 8, 42],
  starter: py`
history = {}
branches = {"main": None}
current = "main"

def commit(message):
    commit_id = f"c{len(history) + 1}"
    history[commit_id] = {"message": message, "parent": branches[current]}
    branches[current] = commit_id
    return commit_id

def switch(name, create=False):
    global current
    if create:
        branches[name] = branches[current]
    current = name

def ancestors(commit_id):
    result = []
    while commit_id is not None:
        result.append(commit_id)
        commit_id = history[commit_id]["parent"]
    return result

def merge(name):
    return "?"

commit("start")
switch("feature", create=True)
commit("add search")
commit("add filters")
switch("main")
print(branches)
print(merge("feature"))
print(branches["main"], ancestors(branches["main"]))
switch("fix", create=True)
commit("hotfix")
switch("main")
commit("docs")
print(merge("fix"))`,
  solution: py`
history = {}
branches = {"main": None}
current = "main"

def commit(message):
    commit_id = f"c{len(history) + 1}"
    history[commit_id] = {"message": message, "parent": branches[current]}
    branches[current] = commit_id
    return commit_id

def switch(name, create=False):
    global current
    if create:
        branches[name] = branches[current]
    current = name

def ancestors(commit_id):
    result = []
    while commit_id is not None:
        result.append(commit_id)
        commit_id = history[commit_id]["parent"]
    return result

def merge(name):
    mine = branches[current]
    theirs = branches[name]
    if mine == theirs:
        return "up to date"
    if mine in ancestors(theirs):
        branches[current] = theirs
        return "fast-forward"
    return "diverged"

commit("start")
switch("feature", create=True)
commit("add search")
commit("add filters")
switch("main")
print(branches)
print(merge("feature"))
print(branches["main"], ancestors(branches["main"]))
switch("fix", create=True)
commit("hotfix")
switch("main")
commit("docs")
print(merge("fix"))`,
  out: '{\'main\': \'c1\', \'feature\': \'c3\'}\nfast-forward\nc3 [\'c3\', \'c2\', \'c1\']\ndiverged',
  need: ['def merge', 'ancestors('],
  tests: [{ append: 'switch("x", create=True)\nprint(merge("main"))\ncommit("more")\nswitch("main")\nprint(merge("x"), branches["main"])', out: 'up to date\nfast-forward c6' }],
  examples: [
    py`
branches = {"main": "c1", "feature": "c3"}
print(branches["feature"])
branches["feature"] = "c4"
print(branches)`,
    py`
parents = {"c3": "c2", "c2": "c1", "c1": None}
node = "c3"
path = []
while node:
    path.append(node)
    node = parents[node]
print(" <- ".join(path))`,
  ],
  steps: ['branch   (a name pointing at a commit)', 'fast-forward: pointer moves ahead', 'diverged: needs a real merge'],
  quiz: [['branches[current]', '=', 'theirs'], ['branches.merge(', 'theirs.current']],
}, {
  short: 'Git dalları', title: 'Git Dalları ve Birleştirme: Dal Bir İşaretçidir',
  intro: 'Git’te **dal (branch)** ağır bir kopya değildir; yalnızca bir commit’i gösteren **bir isimdir**. Bu yüzden dal açmak ve silmek anında olur. İki dalı birleştirmek (**merge**) çoğu zaman yalnızca işaretçiyi ileri taşımaktır (fast-forward); iki dal birbirinden ayrı commit’ler aldıysa gerçek bir birleştirme ve olası **çakışma** gerekir. Bu derste dal ve merge mantığını sözlüklerle kuruyorsun.',
  goals: ['Dalın bir commit işaretçisi olduğunu açıklamak', 'Yeni dal açmanın ve dal değiştirmenin ne yaptığını göstermek', '“Atasında mı?” sorusuyla fast-forward mümkün mü karar vermek', 'Ayrışmış (diverged) dalların neden gerçek birleştirme gerektirdiğini açıklamak'],
  task: 'merge(name) geçerli dalı `name` dalıyla birleştirsin. İki dal aynı commit’i gösteriyorsa "up to date"; geçerli dalın commit’i `name` dalının atası ise geçerli dalı ileri alıp "fast-forward"; aksi halde "diverged" döndürsün.',
  hint: 'Geçerli dalın commit’i (`branches[current]`) `ancestors(branches[name])` listesinde varsa `name` dalı onun devamıdır. Önce eşitliği kontrol et.',
  guide: [
    { h: 'Dal = isimli işaretçi' },
    '`branches` sözlüğü dal adından commit kimliğine gider. Yeni dal açmak sözlüğe aynı commit’i gösteren yeni bir anahtar eklemektir; `commit` ise geçerli dalın işaretçisini yeni commit’e kaydırır.',
    { ex: 0 },
    { h: 'Birleştirme türleri' },
    { list: ['**Up to date**: iki dal zaten aynı noktada.', '**Fast-forward**: hedef dal geçerli dalın devamıdır; işaretçi ileri kayar, yeni commit gerekmez.', '**Diverged**: iki dal ortak bir atadan sonra ayrı commit aldı; Git yeni bir **merge commit** oluşturur ve aynı satırlar değiştiyse **çakışma** (conflict) çözülmelidir.'] },
    { ex: 1 },
    { h: 'Satır satır' },
    { list: ['`global current`: fonksiyon içinde modül düzeyindeki `current` adını değiştirmek için gerekir.', '`ancestors(commit_id)` bir commit’ten geriye doğru tüm atalarını verir.', '`mine in ancestors(theirs)`: bizim commit, hedef dalın geçmişinde duruyorsa hedef bizim devamımızdır.', 'Son bölümde `fix` ve `main` ayrı commit aldığı için `diverged` çıkar.'] },
    { h: 'Gerçek Git komutları' },
    { list: ['`git switch -c yeni-dal` dal açar ve geçer; `git switch main` dönmek içindir.', '`git merge yeni-dal` birleştirir.', '`git branch` dalları listeler, `git branch -d` siler.', 'Çakışmada dosyadaki `<<<<<<<` işaretlerini düzenleyip yeniden commit edersin.'] },
    { h: 'Gerçek hayattan' },
    'Her özellik için ayrı dal açılır; bitince `main` ile birleştirilir. Böylece yarım iş asla ana koda karışmaz ve ekip üyeleri birbirini engellemez.',
    { h: 'Sık yapılan hatalar' },
    { list: ['Yanlış dalda commit yapmak: önce `git status` ile hangi dalda olduğuna bak.', 'Uzun yaşayan dallar açmak: birleştirme çakışmaları büyür.', 'Çakışma işaretlerini temizlemeden commit etmek.', 'Merge’den önce güncel `main`’i almamak.'] },
    { sum: ['Dal, bir commit’i gösteren isimdir.', 'Atası mı? Evet: fast-forward. Hayır: gerçek merge.', 'Küçük, kısa ömürlü dallar çakışmayı azaltır.'] },
  ],
  checks: [
    ['Git’te dal nedir?', ['Bir commit’i gösteren isim', 'Projenin tam kopyası', 'Bir dosya', 'Bir sunucu'], 0, 'Bu yüzden dal açmak çok hızlıdır.'],
    ['Hangi durumda fast-forward mümkündür?', ['Geçerli dal, hedef dalın atasıysa', 'Dallar farklı dosyalara dokunduysa', 'Her zaman', 'Hiçbir zaman'], 0, 'Hedef dal bizim devamımızsa yalnızca işaretçi ileri taşınır.'],
    ['“Diverged” iki dal için ne anlama gelir?', ['İkisi de ortak atadan sonra ayrı commit aldı', 'Biri silindi', 'İkisi aynı commit’te', 'Biri boş'], 0, 'Gerçek bir merge commit gerekir ve çakışma çıkabilir.'],
  ],
  steps: ['Dal bir isimdir.', 'Atası mı diye bakılır.', 'Değilse gerçek merge gerekir.'],
  quiz: 'Geçerli dalı hedef commit’e ilerlet:',
}, {
  short: 'Git branches', title: 'Git Branches and Merging: A Branch Is a Pointer',
  intro: 'In Git a **branch** is not a heavy copy; it is just **a name pointing at a commit**. That is why creating and deleting branches is instant. **Merging** two branches is often just moving a pointer forward (fast-forward); if both branches received their own commits, a real merge and possible **conflicts** are needed. In this lesson you build branch and merge logic with dictionaries.',
  goals: ['Explain that a branch is a commit pointer', 'Show what creating a branch and switching do', 'Decide whether a fast-forward is possible by asking “is it an ancestor?”', 'Explain why diverged branches need a real merge'],
  task: 'merge(name) merges branch `name` into the current branch. If both point at the same commit return "up to date"; if the current branch’s commit is an ancestor of `name`’s, move the current branch forward and return "fast-forward"; otherwise return "diverged".',
  hint: 'If the current branch’s commit (`branches[current]`) is in `ancestors(branches[name])`, branch `name` continues from it. Check equality first.',
  guide: [
    { h: 'A branch = a named pointer' },
    'The `branches` dictionary maps a branch name to a commit id. Creating a branch adds a new key pointing at the same commit; `commit` moves the current branch’s pointer to the new commit.',
    { ex: 0 },
    { h: 'Kinds of merge' },
    { list: ['**Up to date**: both branches are already at the same point.', '**Fast-forward**: the target branch continues the current one; the pointer moves ahead and no new commit is needed.', '**Diverged**: the two branches got separate commits after a common ancestor; Git creates a **merge commit** and, if the same lines changed, a **conflict** must be resolved.'] },
    { ex: 1 },
    { h: 'Line by line' },
    { list: ['`global current`: needed to change the module-level `current` name inside a function.', '`ancestors(commit_id)` gives all ancestors of a commit going backwards.', '`mine in ancestors(theirs)`: if our commit is in the target’s history, the target continues from us.', 'In the last part `fix` and `main` got separate commits, so the result is `diverged`.'] },
    { h: 'Real Git commands' },
    { list: ['`git switch -c new-branch` creates and switches; `git switch main` goes back.', '`git merge new-branch` merges.', '`git branch` lists branches, `git branch -d` deletes one.', 'On a conflict you edit the `<<<<<<<` markers in the file and commit again.'] },
    { h: 'In real life' },
    'A branch is opened for every feature and merged into `main` when done. Half-finished work never mixes into the main code and teammates do not block each other.',
    { h: 'Common mistakes' },
    { list: ['Committing on the wrong branch: check with `git status` which branch you are on.', 'Keeping long-lived branches: merge conflicts grow.', 'Committing without removing conflict markers.', 'Not pulling the latest `main` before merging.'] },
    { sum: ['A branch is a name pointing at a commit.', 'Ancestor? Yes: fast-forward. No: a real merge.', 'Small, short-lived branches reduce conflicts.'] },
  ],
  checks: [
    ['What is a branch in Git?', ['A name pointing at a commit', 'A full copy of the project', 'A file', 'A server'], 0, 'That is why creating a branch is so fast.'],
    ['When is a fast-forward possible?', ['When the current branch is an ancestor of the target', 'When the branches touch different files', 'Always', 'Never'], 0, 'If the target continues from us only the pointer moves.'],
    ['What does “diverged” mean for two branches?', ['Both got their own commits after a common ancestor', 'One was deleted', 'Both are at the same commit', 'One is empty'], 0, 'A real merge commit is needed and conflicts may appear.'],
  ],
  steps: ['A branch is a name.', 'Check whether it is an ancestor.', 'If not, a real merge is needed.'],
  quiz: 'Move the current branch to the target commit:',
});

proLesson(134, 'tooling-pro', 170, {
  prereqs: [87, 81, 82],
  starter: py`
import importlib
import os
import sys

os.makedirs("minishop", exist_ok=True)
with open("minishop/__init__.py", "w", encoding="utf-8") as f:
    f.write("")
with open("minishop/prices.py", "w", encoding="utf-8") as f:
    f.write("RATE = 0.2\n")

sys.path.insert(0, os.getcwd())
importlib.invalidate_caches()
import minishop
from minishop import prices

print(minishop.with_tax(50))
print(prices.RATE)
print(minishop.__name__, prices.__name__)
print(sorted(name for name in os.listdir("minishop") if name.endswith(".py")))`,
  solution: py`
import importlib
import os
import sys

os.makedirs("minishop", exist_ok=True)
with open("minishop/__init__.py", "w", encoding="utf-8") as f:
    f.write("from .prices import with_tax\n")
with open("minishop/prices.py", "w", encoding="utf-8") as f:
    f.write("RATE = 0.2\n\ndef with_tax(price):\n    return round(price * (1 + RATE), 2)\n")

sys.path.insert(0, os.getcwd())
importlib.invalidate_caches()
import minishop
from minishop import prices

print(minishop.with_tax(50))
print(prices.RATE)
print(minishop.__name__, prices.__name__)
print(sorted(name for name in os.listdir("minishop") if name.endswith(".py")))`,
  out: '60.0\n0.2\nminishop minishop.prices\n[\'__init__.py\', \'prices.py\']',
  need: ['sys.path', 'import', 'makedirs'],
  tests: [{ append: 'print(minishop.with_tax(100))\nimport minishop.prices as same\nprint(same is prices, same.RATE == prices.RATE)', out: '120.0\nTrue True' }],
  examples: [
    py`
import sys

print(type(sys.path).__name__)
print(len(sys.path) > 0)
import math
print(math.__name__, hasattr(math, "__file__") or True)`,
    py`
import os

os.makedirs("pkgdemo/sub", exist_ok=True)
for path in ["pkgdemo/__init__.py", "pkgdemo/sub/__init__.py", "pkgdemo/sub/tools.py"]:
    with open(path, "w", encoding="utf-8") as f:
        f.write("")
print(sorted(os.listdir("pkgdemo")))
print(sorted(os.listdir("pkgdemo/sub")))`,
  ],
  steps: ['minishop/   (a folder)', '__init__.py → makes it a package', 'import minishop.prices'],
  quiz: [['from', '.prices', 'import', 'with_tax'], ['import .prices', 'as']],
}, {
  short: 'Paket yapısı', title: 'Paket Yapısı: Klasör, __init__.py ve import',
  intro: 'Program büyüdükçe kodu tek dosyada tutamazsın. Python’da bir **modül** bir `.py` dosyasıdır; birden çok modülü içeren bir **klasör** ise **paket** (package) olur. Klasörün içindeki `__init__.py` dosyası, o klasörün bir paket olduğunu söyler ve paket içe aktarılırken çalışır. Bu derste kodla küçük bir paket oluşturup içe aktarıyorsun; gerçek projede bu dosyaları bir editörde yazarsın.',
  goals: ['Modül, paket ve `__init__.py` kavramlarını ayırmak', '`sys.path`’in importların nereye bakacağını belirlediğini bilmek', 'Pakette göreli import (`from .prices import ...`) kullanmak', 'Bir paketin dosya düzenini planlamak'],
  task: '`minishop/__init__.py` dosyasının içine `from .prices import with_tax` yaz; `minishop/prices.py` içine `RATE = 0.2` ve fiyata vergi ekleyip 2 basamağa yuvarlayan `with_tax(price)` fonksiyonunu ekle. Böylece `minishop.with_tax(50)` 60.0 vermeli.',
  hint: 'Dosya içeriğini `f.write(...)` ile yaz; satır sonları için `\\n` kullan. `__init__.py` içindeki nokta (`.prices`) “aynı paketteki prices modülü” demektir.',
  guide: [
    { h: 'Modül ve paket' },
    { list: ['**Modül**: tek bir `.py` dosyası (`prices.py`).', '**Paket**: `__init__.py` içeren klasör (`minishop/`). Alt paketler de olabilir.', '**import minishop**: paketin `__init__.py` dosyası çalışır; orada yazdıkların `minishop.` ile erişilir olur.', '**from .prices import with_tax**: noktalı (göreli) import, “bu paketin içindeki prices modülü” demektir.'] },
    { ex: 1 },
    { h: 'Python modülü nerede arar?' },
    '`sys.path` bir klasör listesidir; `import` sırayla bu klasörlere bakar. Çalıştığın klasör genelde listededir; başka bir yeri eklemek için `sys.path.insert(0, yol)` yazılır. Yeni dosya oluşturduktan sonra `importlib.invalidate_caches()` Python’a klasörü yeniden taramasını söyler.',
    { ex: 0 },
    { h: 'Satır satır' },
    { list: ['`os.makedirs("minishop", exist_ok=True)`: klasörü oluşturur, varsa hata vermez.', '`__init__.py` içindeki tek satır, `with_tax`’i paketin dışına açar: kullanıcı `minishop.prices.with_tax` yerine `minishop.with_tax` yazar.', '`round(price * (1 + RATE), 2)`: 50 → 60.0.', '`minishop.__name__` paketin adıdır; `prices.__name__` tam yol olan `minishop.prices` olur.'] },
    { h: 'Gerçek proje düzeni' },
    { list: ['`src/minishop/__init__.py`, `prices.py`: paketin kodu.', '`tests/test_prices.py`: testler.', '`pyproject.toml`: adı, sürümü ve bağımlılıkları anlatır (sonraki ders).', '`README.md` ve `.gitignore`: açıklama ve takip dışı dosyalar.'] },
    { h: 'Gerçek hayattan' },
    'pip ile kurduğun `requests`, `numpy` gibi kütüphanelerin hepsi paketlerdir. Kendi kodunu paket yaptığında başka projelerde de `import` edebilirsin.',
    { h: 'Sık yapılan hatalar' },
    { list: ['`__init__.py` olmayan klasör: modern Python yine de çalıştırabilir (ad alanı paketi) ama araçlar şaşırabilir; ekle.', 'Kendi dosyana standart kütüphane adı vermek (`random.py`, `json.py`): gerçek modülü gölgeler.', 'Döngüsel import: `a` `b`’yi, `b` de `a`’yı içe aktarırsa hata alırsın.', 'Dosyayı çalıştırdığın klasör `sys.path`’te değilse `ModuleNotFoundError` alırsın.'] },
    { sum: ['Modül = dosya, paket = `__init__.py` olan klasör.', '`sys.path` importun arama listesidir.', 'Göreli import: `from .modul import ad`.'] },
  ],
  checks: [
    ['Bir klasörü paket yapan geleneksel dosya hangisidir?', ['__init__.py', 'main.py', 'setup.txt', 'package.json'], 0, '`__init__.py` klasörü paket olarak işaretler ve import edilince çalışır.'],
    ['`from .prices import with_tax` içindeki nokta ne anlama gelir?', ['Aynı paketin içindeki prices modülü', 'Üst klasör', 'Ondalık sayı', 'Her şey'], 0, 'Tek nokta göreli import’tur: “bu paketten”.'],
    ['`import` modülü nerede arar?', ['`sys.path` içindeki klasörlerde', 'Sadece internette', 'Sadece masaüstünde', 'Rastgele yerlerde'], 0, '`sys.path` arama sırasını belirleyen klasör listesidir.'],
  ],
  steps: ['Klasör oluşur.', '__init__.py onu paket yapar.', 'Modül import edilir.'],
  quiz: 'Pakette göreli import satırını kur:',
}, {
  short: 'Package layout', title: 'Package Layout: Folders, __init__.py and import',
  intro: 'As a program grows you cannot keep the code in one file. In Python a **module** is a `.py` file; a **folder** holding several modules becomes a **package**. The `__init__.py` file inside says the folder is a package and runs when the package is imported. In this lesson you create and import a small package with code; in a real project you would write these files in an editor.',
  goals: ['Tell module, package and `__init__.py` apart', 'Know that `sys.path` decides where imports look', 'Use a relative import (`from .prices import ...`) in a package', 'Plan the file layout of a package'],
  task: 'Write `from .prices import with_tax` into `minishop/__init__.py`; in `minishop/prices.py` add `RATE = 0.2` and a function `with_tax(price)` that adds tax and rounds to 2 decimals. Then `minishop.with_tax(50)` must give 60.0.',
  hint: 'Write the file contents with `f.write(...)` and use `\\n` for line breaks. The dot in `.prices` means “the prices module in the same package”.',
  guide: [
    { h: 'Module and package' },
    { list: ['**Module**: a single `.py` file (`prices.py`).', '**Package**: a folder containing `__init__.py` (`minishop/`). It may hold sub-packages.', '**import minishop**: runs the package’s `__init__.py`; what you write there becomes available as `minishop.`.', '**from .prices import with_tax**: a dotted (relative) import meaning “the prices module inside this package”.'] },
    { ex: 1 },
    { h: 'Where does Python look for modules?' },
    '`sys.path` is a list of folders; `import` checks them in order. The folder you run from is usually in it; to add another place write `sys.path.insert(0, path)`. After creating new files, `importlib.invalidate_caches()` tells Python to rescan the folders.',
    { ex: 0 },
    { h: 'Line by line' },
    { list: ['`os.makedirs("minishop", exist_ok=True)`: creates the folder and does not fail if it exists.', 'The one line in `__init__.py` exposes `with_tax` at package level: users write `minishop.with_tax` instead of `minishop.prices.with_tax`.', '`round(price * (1 + RATE), 2)`: 50 → 60.0.', '`minishop.__name__` is the package name; `prices.__name__` is the full path `minishop.prices`.'] },
    { h: 'A real project layout' },
    { list: ['`src/minishop/__init__.py`, `prices.py`: the package code.', '`tests/test_prices.py`: tests.', '`pyproject.toml`: name, version and dependencies (next lesson).', '`README.md` and `.gitignore`: description and untracked files.'] },
    { h: 'In real life' },
    'Libraries you install with pip, such as `requests` and `numpy`, are all packages. Once your code is a package you can import it in other projects too.',
    { h: 'Common mistakes' },
    { list: ['A folder without `__init__.py`: modern Python may still import it (a namespace package) but tools can get confused; add the file.', 'Naming your file after a standard module (`random.py`, `json.py`): it shadows the real one.', 'Circular imports: if `a` imports `b` and `b` imports `a` you get an error.', 'Getting `ModuleNotFoundError` when the folder you run from is not in `sys.path`.'] },
    { sum: ['Module = file, package = folder with `__init__.py`.', '`sys.path` is the import search list.', 'Relative import: `from .module import name`.'] },
  ],
  checks: [
    ['Which file traditionally makes a folder a package?', ['__init__.py', 'main.py', 'setup.txt', 'package.json'], 0, '`__init__.py` marks the folder as a package and runs on import.'],
    ['What does the dot in `from .prices import with_tax` mean?', ['The prices module inside the same package', 'The parent folder', 'A decimal number', 'Everything'], 0, 'A single dot is a relative import: “from this package”.'],
    ['Where does `import` look for a module?', ['In the folders of `sys.path`', 'Only on the internet', 'Only on the desktop', 'In random places'], 0, '`sys.path` is the list of folders that sets the search order.'],
  ],
  steps: ['A folder is created.', '__init__.py makes it a package.', 'A module is imported.'],
  quiz: 'Build the relative import line inside the package:',
});

proLesson(135, 'tooling-pro', 170, {
  prereqs: [134, 51, 13],
  starter: py`
import tomllib

config_text = """
[project]
name = "minishop"
version = "1.2.0"
dependencies = ["requests>=2.0"]

[tool.pytest]
testpaths = ["tests"]
"""

def bump(version, part):
    return version

data = tomllib.loads(config_text)
project = data["project"]
print(project["name"], project["version"])
print(data["project"]["dependencies"])
for part in ["patch", "minor", "major"]:
    print(part, bump(project["version"], part))
print("1.10.0" > "1.9.0", (1, 10, 0) > (1, 9, 0))`,
  solution: py`
import tomllib

config_text = """
[project]
name = "minishop"
version = "1.2.0"
dependencies = ["requests>=2.0"]

[tool.pytest]
testpaths = ["tests"]
"""

def bump(version, part):
    major, minor, patch = (int(piece) for piece in version.split("."))
    if part == "major":
        return f"{major + 1}.0.0"
    if part == "minor":
        return f"{major}.{minor + 1}.0"
    return f"{major}.{minor}.{patch + 1}"

data = tomllib.loads(config_text)
project = data["project"]
print(project["name"], project["version"])
print(data["project"]["dependencies"])
for part in ["patch", "minor", "major"]:
    print(part, bump(project["version"], part))
print("1.10.0" > "1.9.0", (1, 10, 0) > (1, 9, 0))`,
  out: 'minishop 1.2.0\n[\'requests>=2.0\']\npatch 1.2.1\nminor 1.3.0\nmajor 2.0.0\nFalse True',
  need: ['tomllib.loads', 'bump'],
  tests: [{ append: 'print(bump("0.9.9", "patch"), bump("1.9.9", "minor"), bump("1.2.3", "major"))', out: '0.9.10 1.10.0 2.0.0' }],
  examples: [
    py`
import tomllib

text = "title = 'demo'\n[server]\nport = 8080\ndebug = true\ntags = ['a', 'b']\n"
data = tomllib.loads(text)
print(data["server"]["port"] + 1, data["server"]["debug"], data["server"]["tags"])`,
    py`
def parse(version):
    return tuple(int(piece) for piece in version.split("."))

versions = ["1.10.0", "1.2.0", "1.9.3"]
print(sorted(versions))
print(sorted(versions, key=parse))`,
  ],
  steps: ['[project]   (name, version)', 'version.split(".") → 3 numbers', 'bump → MAJOR.MINOR.PATCH'],
  quiz: [['data', '=', 'tomllib.loads(', 'text', ')'], ['tomllib.read(', 'json']],
}, {
  short: 'pyproject ve sürüm', title: 'pyproject.toml ve Anlamsal Sürümleme (SemVer)',
  intro: 'Bir projenin adı, sürümü ve bağımlılıkları standart bir dosyada, **`pyproject.toml`**’da yazılır. Dosya **TOML** biçimindedir: okunaklı, `[bölüm]` başlıkları ve `anahtar = değer` satırları olan bir ayar dili. Python 3.11’den beri `tomllib` modülü TOML’u okur. Sürüm numaraları ise **anlamsal sürümleme** (`MAJOR.MINOR.PATCH`) kuralına uyar; bu derste ikisini birlikte öğreniyorsun.',
  goals: ['`pyproject.toml` dosyasının ne için kullanıldığını açıklamak', '`tomllib.loads` ile TOML metnini sözlüğe çevirmek', 'Anlamsal sürümleme kurallarını uygulayan `bump` yazmak', 'Sürümleri metin olarak değil sayı grubu olarak karşılaştırmak'],
  task: 'bump(version, part) sürümü artırsın: "patch" → son sayıyı 1 artır; "minor" → ortadakini artırıp sonuncuyu 0 yap; "major" → ilkini artırıp diğerlerini 0 yap.',
  hint: '`version.split(".")` metni üç parçaya ayırır; her birini `int()` ile sayıya çevir. Üst parçayı artırınca alttakiler sıfırlanır.',
  guide: [
    { h: 'pyproject.toml nedir?' },
    { list: ['`[project]`: paket adı, sürüm, açıklama, Python sürümü, bağımlılıklar.', '`[build-system]`: paketi hangi araçla derleyeceğin.', '`[tool.xxx]`: pytest, ruff gibi araçların ayarları.', 'Gerçek terminalde `pip install .` bu dosyayı okuyup paketi kurar.'] },
    { ex: 0 },
    { h: 'Anlamsal sürümleme' },
    { list: ['**PATCH** (1.2.**3**): geriye uyumlu hata düzeltmesi.', '**MINOR** (1.**3**.0): geriye uyumlu yeni özellik.', '**MAJOR** (**2**.0.0): geriye uyumsuz değişiklik; kullanıcıların kodu bozulabilir.', 'Bağımlılık `requests>=2.0` “2.0 veya daha yenisi” demektir.'] },
    { ex: 1 },
    { h: 'Satır satır' },
    { list: ['`tomllib.loads(config_text)`: metni iç içe sözlüklere çevirir; `data["project"]["version"]` metindir.', '`major, minor, patch = (int(piece) for piece in version.split("."))`: üç parçayı sayıya çevirip ayrı adlara açar.', '`return f"{major + 1}.0.0"`: major artınca diğerleri sıfırlanır.', 'Son satır: metin olarak `"1.10.0" > "1.9.0"` yanlış (False) çıkar, çünkü karşılaştırma harf harf yapılır; sayı demetleri doğru (True) sonuç verir.'] },
    { h: 'Gerçek hayattan' },
    'Bir kütüphanenin 2.0.0’a çıkması “yükseltmeden önce değişiklik notlarını oku” demektir. Bağımlılık ayarlarında `>=1.2,<2` gibi sınırlar bu kurala güvenir.',
    { h: 'Sık yapılan hatalar' },
    { list: ['Sürümleri metin olarak karşılaştırmak: `"1.10"` ile `"1.9"` yanlış sıralanır.', 'Major artarken minor ve patch’i sıfırlamayı unutmak.', 'TOML’da metni tırnaksız yazmak: `name = minishop` hata verir.', '`tomllib` Python 3.11 öncesinde yoktur; eski sürümde `tomli` paketi gerekir.'] },
    { warn: '`tomllib` Python 3.11 ve üstünde standart kütüphanededir ve yalnızca **okur**. TOML yazmak için ayrı bir paket gerekir.' },
    { sum: ['`pyproject.toml` projenin adını, sürümünü ve bağımlılıklarını tutar.', '`tomllib.loads` TOML’u sözlüğe çevirir.', 'SemVer: MAJOR.MINOR.PATCH; sürümleri sayı grubu olarak karşılaştır.'] },
  ],
  checks: [
    ['Geriye uyumsuz bir değişiklikte hangi sürüm parçası artar?', ['MAJOR', 'MINOR', 'PATCH', 'Hiçbiri'], 0, 'MAJOR artışı kullanıcıları “kodun bozulabilir” diye uyarır.'],
    ['`"1.10.0" > "1.9.0"` metin karşılaştırması ne verir?', ['False, çünkü "1" < "9" harf harf karşılaştırılır', 'True', 'Hata', 'None'], 0, 'Doğru karşılaştırma için sürümleri `(1, 10, 0)` gibi sayı demetine çevir.'],
    ['`tomllib` ne yapar?', ['TOML metnini okuyup sözlüğe çevirir', 'TOML dosyası yazar', 'Paket kurar', 'Sürümü artırır'], 0, 'Yalnızca okur; yazma için başka paket gerekir.'],
  ],
  steps: ['TOML sözlüğe çevrilir.', 'Sürüm üç sayıya ayrılır.', 'Artırınca alttakiler sıfırlanır.'],
  quiz: 'TOML metnini sözlüğe çevir:',
}, {
  short: 'pyproject and versions', title: 'pyproject.toml and Semantic Versioning (SemVer)',
  intro: 'A project’s name, version and dependencies are written in a standard file, **`pyproject.toml`**. It uses the **TOML** format: a readable settings language with `[section]` headers and `key = value` lines. Since Python 3.11 the `tomllib` module reads TOML. Version numbers follow **semantic versioning** (`MAJOR.MINOR.PATCH`); in this lesson you learn both together.',
  goals: ['Explain what `pyproject.toml` is used for', 'Turn TOML text into a dictionary with `tomllib.loads`', 'Write a `bump` that applies semantic versioning rules', 'Compare versions as number groups, not as text'],
  task: 'bump(version, part) should raise the version: "patch" → add 1 to the last number; "minor" → add 1 to the middle one and set the last to 0; "major" → add 1 to the first and set the others to 0.',
  hint: '`version.split(".")` splits the text into three parts; convert each with `int()`. When a higher part grows, the lower ones reset to zero.',
  guide: [
    { h: 'What is pyproject.toml?' },
    { list: ['`[project]`: package name, version, description, Python version, dependencies.', '`[build-system]`: which tool builds the package.', '`[tool.xxx]`: settings for tools such as pytest and ruff.', 'In a real terminal `pip install .` reads this file and installs the package.'] },
    { ex: 0 },
    { h: 'Semantic versioning' },
    { list: ['**PATCH** (1.2.**3**): a backward-compatible bug fix.', '**MINOR** (1.**3**.0): a backward-compatible new feature.', '**MAJOR** (**2**.0.0): a breaking change; users’ code may stop working.', 'A dependency `requests>=2.0` means “2.0 or newer”.'] },
    { ex: 1 },
    { h: 'Line by line' },
    { list: ['`tomllib.loads(config_text)`: turns the text into nested dictionaries; `data["project"]["version"]` is a string.', '`major, minor, patch = (int(piece) for piece in version.split("."))`: converts the three parts to numbers and unpacks them into separate names.', '`return f"{major + 1}.0.0"`: when major grows the others reset.', 'Last line: as text `"1.10.0" > "1.9.0"` is wrong (False) because comparison goes character by character; number tuples give the right answer (True).'] },
    { h: 'In real life' },
    'A library reaching 2.0.0 means “read the change notes before upgrading”. Dependency limits such as `>=1.2,<2` rely on this rule.',
    { h: 'Common mistakes' },
    { list: ['Comparing versions as text: `"1.10"` and `"1.9"` sort wrongly.', 'Forgetting to reset minor and patch when major grows.', 'Writing text without quotes in TOML: `name = minishop` is an error.', '`tomllib` does not exist before Python 3.11; older versions need the `tomli` package.'] },
    { warn: '`tomllib` is in the standard library from Python 3.11 and only **reads**. Writing TOML needs a separate package.' },
    { sum: ['`pyproject.toml` holds a project’s name, version and dependencies.', '`tomllib.loads` turns TOML into a dictionary.', 'SemVer: MAJOR.MINOR.PATCH; compare versions as number groups.'] },
  ],
  checks: [
    ['Which version part grows for a breaking change?', ['MAJOR', 'MINOR', 'PATCH', 'None'], 0, 'A MAJOR bump warns users that their code may break.'],
    ['What does the text comparison `"1.10.0" > "1.9.0"` give?', ['False, because it compares character by character ("1" < "9")', 'True', 'An error', 'None'], 0, 'For a correct comparison turn versions into number tuples such as `(1, 10, 0)`.'],
    ['What does `tomllib` do?', ['Reads TOML text into a dictionary', 'Writes TOML files', 'Installs packages', 'Raises the version'], 0, 'It only reads; writing needs another package.'],
  ],
  steps: ['TOML becomes a dictionary.', 'The version splits into three numbers.', 'Raising a part resets the lower ones.'],
  quiz: 'Turn TOML text into a dictionary:',
});

// ======================= BÖLÜM 18: SQLITE İLE VERİTABANI =======================
proLesson(136, 'database-pro', 160, {
  prereqs: [25, 24, 11],
  starter: py`
import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT NOT NULL, year INTEGER)")

# add the three books, then print them ordered by year

print(conn.execute("SELECT COUNT(*) FROM books").fetchone()[0])`,
  solution: py`
import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT NOT NULL, year INTEGER)")

conn.execute("INSERT INTO books (title, year) VALUES ('Dune', 1965)")
conn.execute("INSERT INTO books (title, year) VALUES ('Neuromancer', 1984)")
conn.execute("INSERT INTO books (title, year) VALUES ('Foundation', 1951)")

for title, year in conn.execute("SELECT title, year FROM books ORDER BY year"):
    print(year, title)
print(conn.execute("SELECT COUNT(*) FROM books").fetchone()[0])`,
  out: '1951 Foundation\n1965 Dune\n1984 Neuromancer\n3',
  need: ['sqlite3', 'execute', 'fetchone'],
  tests: [{ append: 'print(conn.execute("SELECT COUNT(*) FROM books WHERE year > 1960").fetchone()[0])\nprint(conn.execute("SELECT title FROM books ORDER BY year DESC LIMIT 1").fetchone())', out: '2\n(\'Neuromancer\',)' }],
  examples: [
    py`
import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE t (a INTEGER, b TEXT)")
conn.execute("INSERT INTO t VALUES (1, 'x')")
conn.execute("INSERT INTO t VALUES (2, 'y')")
cursor = conn.execute("SELECT a, b FROM t WHERE a >= 1")
print(cursor.fetchone())
print(cursor.fetchall())
print(cursor.fetchone())`,
    py`
import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE t (a INTEGER)")
try:
    conn.execute("INSERT INTO nothing VALUES (1)")
except sqlite3.OperationalError as error:
    print("SQL error:", error)`,
  ],
  steps: ['CREATE TABLE   (schema)', 'INSERT INTO   (rows)', 'SELECT ... ORDER BY   (read)'],
  quiz: [['conn.execute(', '"SELECT * FROM books"', ')'], ['conn.run(', 'conn.select(']],
}, {
  short: 'SQLite temel', title: 'SQLite: Tablo Oluştur, Satır Ekle, Sorgula',
  intro: '**Veritabanı**, verileri düzenli tablolarda saklayan ve hızlı sorgulayan sistemdir. **SQLite**, ayrı bir sunucu gerektirmeyen, tek dosyada çalışan bir veritabanıdır ve Python’un standart kütüphanesinde (`sqlite3`) hazır gelir. Telefon uygulamaları, tarayıcılar ve küçük web siteleri bunu kullanır. Dil olarak **SQL** konuşulur: `CREATE TABLE`, `INSERT`, `SELECT`. Bu derste veriyi bellekte (`:memory:`) tutuyoruz; bir dosya adı verirsen kalıcı olur.',
  goals: ['`sqlite3.connect` ile veritabanına bağlanmak', '`CREATE TABLE` ile tablo, `INSERT` ile satır eklemek', '`SELECT` ile okumak, `ORDER BY` ile sıralamak ve `COUNT(*)` ile saymak', '`fetchone` ve `fetchall` ile sonuçları Python’a almak'],
  task: 'books tablosuna üç kitap ekle: Dune (1965), Neuromancer (1984), Foundation (1951). Sonra kitapları yıla göre artan sırada "yıl başlık" biçiminde yazdır ve toplam kitap sayısını göster.',
  hint: '`conn.execute("INSERT INTO books (title, year) VALUES (\'Dune\', 1965)")` biçiminde üç kez ekle. SQL’de metinler tek tırnak içindedir. Sıralamak için `ORDER BY year`.',
  guide: [
    { h: 'Veritabanı, tablo, satır' },
    { list: ['**Tablo**: sütunları (alanları) olan bir liste; `books` tablosunun `id`, `title`, `year` sütunları var.', '**Satır**: tablodaki bir kayıt (bir kitap).', '**PRIMARY KEY**: her satırı benzersiz yapan sütun; `INTEGER PRIMARY KEY` otomatik artar.', '**NOT NULL**: boş bırakılamaz; boş bırakırsan SQLite hata verir.'] },
    { ex: 0 },
    { h: 'Temel SQL komutları' },
    { list: ['`CREATE TABLE ad (sütun TÜR, ...)` tablo oluşturur.', '`INSERT INTO tablo (sütunlar) VALUES (değerler)` satır ekler.', '`SELECT sütunlar FROM tablo WHERE koşul ORDER BY sütun` okur.', '`SELECT COUNT(*) FROM tablo` satır sayısını verir; `LIMIT n` en çok n satır getirir.'] },
    { h: 'Satır satır' },
    { list: ['`sqlite3.connect(":memory:")`: bellekte geçici bir veritabanı açar ve bağlantıyı döndürür.', '`conn.execute(sql)`: SQL’i çalıştırır ve bir imleç (cursor) döndürür.', '`for title, year in conn.execute("SELECT ...")`: imleç üzerinde gezilir; her satır bir demettir ve açılır.', '`.fetchone()[0]`: tek satırı alır, ilk sütununu okur.'] },
    { ex: 1 },
    { h: 'Gerçek hayattan' },
    'Bir not uygulaması, oyun skor tablosu veya küçük bir envanter programı verisini SQLite dosyasında tutar; dosya uygulamayla birlikte taşınır.',
    { h: 'Sık yapılan hatalar' },
    { list: ['SQL metnini çift tırnaklı Python metni içinde tek tırnaksız yazmak: SQL’de metin değerleri tek tırnak ister.', 'Tablo yokken sorgu çalıştırmak: `OperationalError`.', '`ORDER BY` unutmak: satır sırası garanti değildir.', '`:memory:` veritabanının program bitince silindiğini unutmak.'] },
    { warn: 'Veritabanı sorgusuna kullanıcı girdisini metin birleştirerek koyma. Bunun doğrusunu ve nedenini bir sonraki derste göreceksin.' },
    { sum: ['SQLite tek dosyalık, sunucusuz bir veritabanıdır.', '`CREATE TABLE`, `INSERT`, `SELECT` temel üç komuttur.', '`execute` SQL çalıştırır, `fetchone/fetchall` sonucu alır.'] },
  ],
  checks: [
    ['SQLite’ın en belirgin özelliği nedir?', ['Ayrı bir sunucu gerektirmeden tek dosyada çalışır', 'Yalnızca internette çalışır', 'Sadece sayıları saklar', 'Python dışında kullanılamaz'], 0, 'Python ile birlikte gelir ve sunucu kurulumu gerektirmez.'],
    ['`SELECT * FROM books ORDER BY year DESC LIMIT 1` neyi getirir?', ['En yeni yıllı tek kitabı', 'En eski kitabı', 'Tüm kitapları', 'Hiçbir şeyi'], 0, '`DESC` büyükten küçüğe sıralar, `LIMIT 1` yalnızca ilk satırı alır.'],
    ['Veritabanında `PRIMARY KEY` ne işe yarar?', ['Her satırı benzersiz tanımlar', 'Verileri şifreler', 'Tabloyu siler', 'Sütunu gizler'], 0, 'Bir satıra güvenle ulaşmak için benzersiz bir kimlik gerekir.'],
  ],
  steps: ['Tablo şeması tanımlanır.', 'Satırlar eklenir.', 'Sorgu sonucu okunur.'],
  quiz: 'Tüm kitapları getiren sorguyu çalıştır:',
}, {
  short: 'SQLite basics', title: 'SQLite: Create a Table, Add Rows, Query',
  intro: 'A **database** stores data in organised tables and queries it fast. **SQLite** is a database that needs no separate server and lives in one file; it comes built into Python’s standard library (`sqlite3`). Phone apps, browsers and small websites use it. The language spoken is **SQL**: `CREATE TABLE`, `INSERT`, `SELECT`. In this lesson data lives in memory (`:memory:`); give a file name to make it persistent.',
  goals: ['Connect to a database with `sqlite3.connect`', 'Create a table with `CREATE TABLE` and add rows with `INSERT`', 'Read with `SELECT`, sort with `ORDER BY`, count with `COUNT(*)`', 'Bring results into Python with `fetchone` and `fetchall`'],
  task: 'Add three books to the books table: Dune (1965), Neuromancer (1984), Foundation (1951). Then print the books in ascending year order as "year title" and show the total number of books.',
  hint: 'Add each with `conn.execute("INSERT INTO books (title, year) VALUES (\'Dune\', 1965)")`. Text values in SQL use single quotes. To sort use `ORDER BY year`.',
  guide: [
    { h: 'Database, table, row' },
    { list: ['**Table**: a list with columns (fields); the `books` table has `id`, `title`, `year` columns.', '**Row**: one record in the table (one book).', '**PRIMARY KEY**: the column that makes each row unique; `INTEGER PRIMARY KEY` counts up automatically.', '**NOT NULL**: cannot be left empty; SQLite raises an error if you try.'] },
    { ex: 0 },
    { h: 'Basic SQL statements' },
    { list: ['`CREATE TABLE name (column TYPE, ...)` creates a table.', '`INSERT INTO table (columns) VALUES (values)` adds a row.', '`SELECT columns FROM table WHERE condition ORDER BY column` reads.', '`SELECT COUNT(*) FROM table` gives the row count; `LIMIT n` returns at most n rows.'] },
    { h: 'Line by line' },
    { list: ['`sqlite3.connect(":memory:")`: opens a temporary in-memory database and returns the connection.', '`conn.execute(sql)`: runs the SQL and returns a cursor.', '`for title, year in conn.execute("SELECT ...")`: iterates over the cursor; each row is a tuple and gets unpacked.', '`.fetchone()[0]`: takes a single row and reads its first column.'] },
    { ex: 1 },
    { h: 'In real life' },
    'A notes app, a game high-score table or a small inventory program keeps its data in a SQLite file that travels with the app.',
    { h: 'Common mistakes' },
    { list: ['Forgetting single quotes around text values inside SQL.', 'Querying a table that does not exist: `OperationalError`.', 'Omitting `ORDER BY`: row order is not guaranteed.', 'Forgetting that an `:memory:` database disappears when the program ends.'] },
    { warn: 'Never build a database query by gluing user input into the text. You will see the right way, and why, in the next lesson.' },
    { sum: ['SQLite is a single-file, serverless database.', '`CREATE TABLE`, `INSERT`, `SELECT` are the three core statements.', '`execute` runs SQL, `fetchone/fetchall` get the result.'] },
  ],
  checks: [
    ['What is SQLite’s most notable property?', ['It runs in a single file without a separate server', 'It only works online', 'It stores only numbers', 'It cannot be used outside Python'], 0, 'It ships with Python and needs no server setup.'],
    ['What does `SELECT * FROM books ORDER BY year DESC LIMIT 1` return?', ['The single newest book', 'The oldest book', 'All books', 'Nothing'], 0, '`DESC` sorts high to low and `LIMIT 1` keeps the first row.'],
    ['What is a `PRIMARY KEY` for?', ['It uniquely identifies each row', 'It encrypts the data', 'It deletes the table', 'It hides a column'], 0, 'To reach a row reliably you need a unique identity.'],
  ],
  steps: ['The table schema is defined.', 'Rows are added.', 'The query result is read.'],
  quiz: 'Run the query that fetches all books:',
});

proLesson(137, 'database-pro', 180, {
  prereqs: [136, 24, 11],
  starter: py`
import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE users (name TEXT, role TEXT)")
conn.executemany("INSERT INTO users VALUES (?, ?)", [("ada", "admin"), ("can", "user")])

def find_unsafe(name):
    query = f"SELECT name, role FROM users WHERE name = '{name}'"
    return conn.execute(query).fetchall()

def find(name):
    query = f"SELECT name, role FROM users WHERE name = '{name}'"
    return conn.execute(query).fetchall()

attack = "x' OR '1'='1"
print(len(find_unsafe(attack)))
print(len(find(attack)))
print(find("ada"))`,
  solution: py`
import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE users (name TEXT, role TEXT)")
conn.executemany("INSERT INTO users VALUES (?, ?)", [("ada", "admin"), ("can", "user")])

def find_unsafe(name):
    query = f"SELECT name, role FROM users WHERE name = '{name}'"
    return conn.execute(query).fetchall()

def find(name):
    return conn.execute("SELECT name, role FROM users WHERE name = ?", (name,)).fetchall()

attack = "x' OR '1'='1"
print(len(find_unsafe(attack)))
print(len(find(attack)))
print(find("ada"))`,
  out: '2\n0\n[(\'ada\', \'admin\')]',
  need: ['def find', 'execute'],
  tests: [{ append: 'print(len(find("x\' --")))\nprint(find("can"))\nprint(find("o\'brien"))', out: '0\n[(\'can\', \'user\')]\n[]' }],
  examples: [
    py`
import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE t (name TEXT, age INTEGER)")
conn.execute("INSERT INTO t VALUES (:name, :age)", {"name": "Ece", "age": 12})
print(conn.execute("SELECT * FROM t WHERE age > :min", {"min": 10}).fetchall())`,
    py`
import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE t (name TEXT)")
name = "O'Brien"
try:
    conn.execute(f"INSERT INTO t VALUES ('{name}')")
except sqlite3.OperationalError as error:
    print("broken query:", error)
conn.execute("INSERT INTO t VALUES (?)", (name,))
print(conn.execute("SELECT name FROM t").fetchall())`,
  ],
  steps: ['f-string   (data becomes SQL code)', '? placeholder   (data stays data)', '(name,)   (one-item tuple)'],
  quiz: [['conn.execute(', '"... WHERE name = ?"', ',', '(name,)', ')'], ['f"... WHERE name = {name}"', 'conn.run(']],
}, {
  short: 'Güvenli sorgular', title: 'Güvenli Sorgular: Parametreler ve SQL Enjeksiyonu',
  intro: 'Kullanıcının yazdığı bir ismi SQL metnine **yapıştırarak** sorgu kurarsan, kötü niyetli biri isim yerine SQL kodu yazabilir. Bu saldırıya **SQL enjeksiyonu** denir ve gerçek dünyada en yaygın güvenlik açıklarındandır. Çözüm çok basit: değerleri sorgu metnine koyma, **`?` yer tutucularıyla** ayrı gönder. Veritabanı onları her zaman “veri” olarak ele alır, hiçbir zaman “kod” olarak değil.',
  goals: ['SQL enjeksiyonunun nasıl çalıştığını açıklamak', '`?` yer tutucuları ve değer demetiyle güvenli sorgu yazmak', 'Adlandırılmış parametreleri (`:ad`) kullanmak', 'Tırnak içeren verilerin (O’Brien) neden güvenli eklendiğini anlamak'],
  task: 'find(name) fonksiyonunu f-string yerine `?` yer tutucusuyla yeniden yaz. Saldırı metni `x\' OR \'1\'=\'1` artık hiçbir satır döndürmemeli; "ada" için ("ada", "admin") gelmeli.',
  hint: 'Sorgu metninde `WHERE name = ?` yaz ve değeri ikinci argüman olarak tek elemanlı bir demetle ver: `(name,)` — virgül şart.',
  guide: [
    { h: 'Saldırı nasıl çalışır?' },
    'Güvensiz sorguda `name` yerine `x\' OR \'1\'=\'1` gelirse sorgu `WHERE name = \'x\' OR \'1\'=\'1\'` olur; koşul her satır için doğrudur ve tüm kullanıcılar sızar. Bir saldırgan aynı yolla tabloyu silebilir veya parolaları okuyabilir.',
    { ex: 1 },
    { h: 'Doğru yol: parametreler' },
    { list: ['`execute("... WHERE name = ?", (name,))`: değer sorgudan **ayrı** gönderilir.', 'Birden çok değer için `?` sayısı kadar eleman içeren demet verilir.', 'Adlandırılmış biçim: `:ad` ve `{"ad": değer}` sözlüğü okunabilirliği artırır.', 'Yer tutucular yalnızca **değerler** içindir; tablo ve sütun adları yer tutucuyla verilemez.'] },
    { ex: 0 },
    { h: 'Satır satır' },
    { list: ['`find_unsafe` bilerek güvensiz bırakıldı: çıktının 2 olması iki kullanıcının da döndüğünü gösterir.', '`find`: yer tutuculu sorgu, saldırı metnini düz bir isim olarak arar; eşleşen kimse olmadığı için 0 satır döner.', '`(name,)`: Python’da tek elemanlı demet için virgül gerekir; `(name)` yalnızca parantezli bir metindir.', '`executemany`: aynı komutu birçok değer demetiyle çalıştırır.'] },
    { h: 'Gerçek hayattan' },
    'Giriş formları, arama kutuları ve URL parametreleri hep kullanıcıdan gelir. Bu yüzden her veritabanı kütüphanesinin ilk güvenlik kuralı “sorguyu birleştirme, parametre kullan”dır.',
    { h: 'Sık yapılan hatalar' },
    { list: ['`f"..."` veya `+` ile değer birleştirmek (en tehlikeli hata).', '`(name)` yazıp virgülü unutmak: sqlite3 “yanlış sayıda bağlama” hatası verir.', '`?` ile tablo adı parametrelemeye çalışmak: tablo adları izin verilenler listesiyle doğrulanmalıdır.', 'Yalnızca tırnakları temizleyip güvende olduğunu sanmak: kaçış işlemini elle yapma, parametre kullan.'] },
    { warn: 'Bu ders güvenlik temelini anlatır. Gerçek uygulamalarda ayrıca parola saklama, yetkilendirme ve girdi doğrulaması gerekir; bunlar tek bir ders kadar basit değildir.' },
    { sum: ['Kullanıcı verisini sorgu metnine birleştirme.', '`?` yer tutucusu + değer demeti: veri her zaman veri kalır.', '`(name,)`: tek elemanlı demette virgül şart.'] },
  ],
  checks: [
    ['SQL enjeksiyonu neden olur?', ['Kullanıcı verisi sorgu metnine birleştirilip kod gibi çalıştığı için', 'Veritabanı yavaş olduğu için', 'Tablo çok büyük olduğu için', 'İnternet bağlantısı yüzünden'], 0, 'Veri ile kod ayrılmadığında saldırgan sorguyu değiştirebilir.'],
    ['`execute("... WHERE id = ?", (5))` neden hatalıdır?', ['`(5)` demet değil sayıdır; `(5,)` yazılmalı', 'Hiç hata yoktur', '`?` kullanılamaz', 'Sayılar kabul edilmez'], 0, 'Tek elemanlı demet için virgül şarttır.'],
    ['Hangi öğe `?` ile parametrelenebilir?', ['Değerler', 'Tablo adları', 'Sütun adları', 'SQL anahtar sözcükleri'], 0, 'Yer tutucular yalnızca değerler içindir.'],
  ],
  steps: ['Birleştirilen metin kod olur.', 'Yer tutucu veriyi ayrı tutar.', 'Tek elemanlı demet: (name,).'],
  quiz: 'Yer tutuculu güvenli sorguyu kur:',
}, {
  short: 'Safe queries', title: 'Safe Queries: Parameters and SQL Injection',
  intro: 'If you build a query by **gluing** a user’s typed name into the SQL text, a malicious user can type SQL code instead of a name. This attack is called **SQL injection** and is one of the most common security holes in the real world. The fix is simple: do not put values into the query text, send them separately with **`?` placeholders**. The database always treats them as “data”, never as “code”.',
  goals: ['Explain how SQL injection works', 'Write a safe query with `?` placeholders and a value tuple', 'Use named parameters (`:name`)', 'Understand why data with quotes (O’Brien) is inserted safely'],
  task: 'Rewrite find(name) with a `?` placeholder instead of an f-string. The attack text `x\' OR \'1\'=\'1` must now return no rows; "ada" must return ("ada", "admin").',
  hint: 'Write `WHERE name = ?` in the query text and pass the value as the second argument in a one-item tuple: `(name,)` — the comma is required.',
  guide: [
    { h: 'How the attack works' },
    'In the unsafe query, if `name` is `x\' OR \'1\'=\'1`, the query becomes `WHERE name = \'x\' OR \'1\'=\'1\'`; the condition is true for every row and all users leak. An attacker can use the same trick to drop the table or read passwords.',
    { ex: 1 },
    { h: 'The right way: parameters' },
    { list: ['`execute("... WHERE name = ?", (name,))`: the value is sent **separately** from the query.', 'For several values give a tuple with as many items as `?` marks.', 'Named form: `:name` and a `{"name": value}` dictionary read better.', 'Placeholders are for **values** only; table and column names cannot be passed as placeholders.'] },
    { ex: 0 },
    { h: 'Line by line' },
    { list: ['`find_unsafe` is left unsafe on purpose: the printed 2 shows both users came back.', '`find`: the placeholder query searches the attack text as a plain name; nobody matches, so 0 rows come back.', '`(name,)`: a one-item tuple in Python needs a comma; `(name)` is just a parenthesised string.', '`executemany`: runs the same statement for many value tuples.'] },
    { h: 'In real life' },
    'Login forms, search boxes and URL parameters all come from users. That is why the first security rule of every database library is “do not concatenate, use parameters”.',
    { h: 'Common mistakes' },
    { list: ['Joining values with `f"..."` or `+` (the most dangerous mistake).', 'Writing `(name)` and forgetting the comma: sqlite3 reports a wrong number of bindings.', 'Trying to parameterise a table name with `?`: table names must be checked against an allowed list.', 'Stripping quotes and thinking you are safe: do not escape by hand, use parameters.'] },
    { warn: 'This lesson covers the security basics. Real applications also need password storage, authorisation and input validation, which take more than one lesson.' },
    { sum: ['Never concatenate user data into query text.', '`?` placeholder + value tuple: data always stays data.', '`(name,)`: a one-item tuple needs the comma.'] },
  ],
  checks: [
    ['Why does SQL injection happen?', ['User data is glued into the query text and runs as code', 'The database is slow', 'The table is too big', 'Because of the internet connection'], 0, 'When data and code are not separated an attacker can change the query.'],
    ['Why is `execute("... WHERE id = ?", (5))` wrong?', ['`(5)` is a number, not a tuple; write `(5,)`', 'There is no error', '`?` cannot be used', 'Numbers are not accepted'], 0, 'A one-item tuple needs a comma.'],
    ['What can be parameterised with `?`', ['Values', 'Table names', 'Column names', 'SQL keywords'], 0, 'Placeholders are only for values.'],
  ],
  steps: ['Glued text becomes code.', 'A placeholder keeps data apart.', 'A one-item tuple: (name,).'],
  quiz: 'Build the safe query with a placeholder:',
});

proLesson(138, 'database-pro', 190, {
  prereqs: [137, 77, 76],
  starter: py`
import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE accounts (owner TEXT PRIMARY KEY, balance INTEGER CHECK (balance >= 0))")
conn.executemany("INSERT INTO accounts VALUES (?, ?)", [("ada", 100), ("can", 20)])
conn.commit()

def transfer(source, target, amount):
    conn.execute("UPDATE accounts SET balance = balance - ? WHERE owner = ?", (amount, source))
    conn.execute("UPDATE accounts SET balance = balance + ? WHERE owner = ?", (amount, target))
    return "ok"

print(transfer("ada", "can", 30))
print(transfer("can", "ada", 500))
print(transfer("ada", "nobody", 10))
print(conn.execute("SELECT owner, balance FROM accounts ORDER BY owner").fetchall())`,
  solution: py`
import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE accounts (owner TEXT PRIMARY KEY, balance INTEGER CHECK (balance >= 0))")
conn.executemany("INSERT INTO accounts VALUES (?, ?)", [("ada", 100), ("can", 20)])
conn.commit()

def transfer(source, target, amount):
    try:
        with conn:
            for owner, delta in ((source, -amount), (target, amount)):
                cursor = conn.execute("UPDATE accounts SET balance = balance + ? WHERE owner = ?", (delta, owner))
                if cursor.rowcount != 1:
                    raise LookupError(owner)
        return "ok"
    except (sqlite3.IntegrityError, LookupError):
        return "rejected"

print(transfer("ada", "can", 30))
print(transfer("can", "ada", 500))
print(transfer("ada", "nobody", 10))
print(conn.execute("SELECT owner, balance FROM accounts ORDER BY owner").fetchall())`,
  out: 'ok\nrejected\nrejected\n[(\'ada\', 70), (\'can\', 50)]',
  need: ['with conn', 'rowcount', 'IntegrityError'],
  tests: [{ append: 'print(transfer("can", "ada", 50), transfer("can", "ada", 1))\nprint(conn.execute("SELECT owner, balance FROM accounts ORDER BY owner").fetchall())', out: 'ok rejected\n[(\'ada\', 120), (\'can\', 0)]' }],
  examples: [
    py`
import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE t (n INTEGER)")
try:
    with conn:
        conn.execute("INSERT INTO t VALUES (1)")
        raise RuntimeError("boom")
except RuntimeError:
    pass
print(conn.execute("SELECT COUNT(*) FROM t").fetchone()[0])
with conn:
    conn.execute("INSERT INTO t VALUES (2)")
print(conn.execute("SELECT COUNT(*) FROM t").fetchone()[0])`,
    py`
import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE t (n INTEGER)")
conn.executemany("INSERT INTO t VALUES (?)", [(1,), (2,), (3,)])
cursor = conn.execute("UPDATE t SET n = n * 10 WHERE n >= 2")
print(cursor.rowcount)
cursor = conn.execute("DELETE FROM t WHERE n = 1")
print(cursor.rowcount, conn.execute("SELECT n FROM t ORDER BY n").fetchall())`,
  ],
  steps: ['with conn   (commit or rollback)', 'rowcount != 1   (raise)', 'except   ("rejected")'],
  quiz: [['with', 'conn', ':'], ['conn.commit', 'try']],
}, {
  short: 'İşlemler', title: 'İşlemler (Transaction): Ya Hep Ya Hiç',
  intro: 'Banka transferinde iki adım vardır: göndereni azalt, alıcıyı artır. İkisinden yalnızca biri gerçekleşirse para yoktan var olur ya da kaybolur. Veritabanlarında bunu **işlem (transaction)** çözer: bir grup komut ya **tamamen** uygulanır (`commit`) ya da **hiç uygulanmaz** (`rollback`). Python’da `with conn:` bloğu bunu otomatik yapar: blok hatasız biterse commit, hata çıkarsa rollback.',
  goals: ['İşlem (transaction), commit ve rollback kavramlarını açıklamak', '`with conn:` ile otomatik commit/rollback kullanmak', '`CHECK` kısıtının `IntegrityError` ile ihlali yakaladığını görmek', '`rowcount` ile güncellemenin gerçekten bir satırı etkilediğini doğrulamak'],
  task: 'transfer(source, target, amount) iki UPDATE’i `with conn:` içinde çalıştırsın. Etkilenen satır sayısı 1 değilse (hesap yoksa) hata fırlatsın. `IntegrityError` ya da bu hata yakalanırsa "rejected", başarılıysa "ok" döndürsün. Hiçbir durumda yarım değişiklik kalmamalı.',
  hint: 'Güncelleme sonucundaki imleçte `rowcount` etkilenen satır sayısıdır. İki güncellemeyi bir döngüde yapabilirsin: gönderene `-tutar`, alıcıya `+tutar`.',
  guide: [
    { h: 'Transaction nedir?' },
    { list: ['Birbirine bağlı komutların **bölünemez** bir grubudur.', '`commit`: değişiklikleri kalıcı yapar.', '`rollback`: grup içindeki tüm değişiklikleri geri alır.', 'Bu özelliğe **atomiklik** denir (ACID’in “A”sı).'] },
    { ex: 0 },
    { h: 'İki koruma katmanı' },
    { list: ['**CHECK (balance >= 0)**: bakiye eksiye düşerse veritabanı `IntegrityError` verir ve işlem geri alınır.', '**rowcount kontrolü**: var olmayan hesaba yapılan `UPDATE` hata vermez, sadece 0 satırı etkiler; bunu kodda yakalamazsan para kaybolur.'] },
    { ex: 1 },
    { h: 'Satır satır' },
    { list: ['`with conn:` bloğu hatasız biterse `commit`, hata çıkarsa `rollback` yapar. Bağlantıyı **kapatmaz**.', '`for owner, delta in ((source, -amount), (target, amount))`: iki güncellemeyi tek mantıkla yazar.', '`cursor.rowcount != 1`: gönderen ya da alıcı yoksa `LookupError` fırlatılır; `with` bunu görüp tüm değişikliği geri alır.', '`except (sqlite3.IntegrityError, LookupError)`: iki başarısızlık türü de “rejected” olur.', 'Sonuç: 500’lük çekim CHECK’e takılır ve “nobody” transferinde gönderenin parası geri gelir.'] },
    { h: 'Gerçek hayattan' },
    'Sipariş + stok düşümü, para transferi, rezervasyon… birden çok tabloyu birlikte değiştiren her iş akışı işlem içinde yapılır.',
    { h: 'Sık yapılan hatalar' },
    { list: ['`commit()` çağırmayı unutmak: veriler bağlantı kapanınca kaybolur.', 'Hata yakalayıp `rollback` yapmadan devam etmek: yarım değişiklik kalır.', '`rowcount` kontrol etmemek: var olmayan kayıtlara yapılan güncelleme sessizce başarılı sayılır.', '`with conn` bloğunun bağlantıyı da kapattığını sanmak: kapatmaz.'] },
    { sum: ['İşlem: ya hep ya hiç.', '`with conn:` hatasız bitince commit, hatada rollback yapar.', '`CHECK` kısıtı ve `rowcount` kontrolü geçersiz durumları yakalar.'] },
  ],
  checks: [
    ['Bir işlemde hata çıkarsa `with conn:` ne yapar?', ['Tüm değişiklikleri geri alır (rollback)', 'Yarım değişiklikleri kalıcı yapar', 'Bağlantıyı siler', 'Hiçbir şey yapmaz'], 0, 'Hatasız bitmeyen blok rollback ile sonuçlanır.'],
    ['Var olmayan bir hesaba `UPDATE` ne yapar?', ['Hata vermez, 0 satırı etkiler', 'IntegrityError verir', 'Yeni hesap açar', 'Tüm tabloyu siler'], 0, 'Bu yüzden `rowcount` kontrol edilmelidir.'],
    ['`CHECK (balance >= 0)` ihlal edilince hangi hata gelir?', ['sqlite3.IntegrityError', 'KeyError', 'SyntaxError', 'ZeroDivisionError'], 0, 'Kısıt ihlalleri bütünlük hatası olarak bildirilir.'],
  ],
  steps: ['Blok başlar.', 'Güncellemeler ve kontroller çalışır.', 'Hata varsa her şey geri alınır.'],
  quiz: 'Otomatik commit/rollback bloğunu aç:',
}, {
  short: 'Transactions', title: 'Transactions: All or Nothing',
  intro: 'A bank transfer has two steps: decrease the sender, increase the receiver. If only one of them happens, money appears or vanishes. In databases a **transaction** solves this: a group of statements is either applied **completely** (`commit`) or **not at all** (`rollback`). In Python a `with conn:` block does this automatically: commit if the block ends cleanly, rollback if an error occurs.',
  goals: ['Explain transaction, commit and rollback', 'Use `with conn:` for automatic commit/rollback', 'See a `CHECK` constraint catch violations with `IntegrityError`', 'Verify with `rowcount` that an update really touched one row'],
  task: 'transfer(source, target, amount) runs both UPDATEs inside `with conn:`. If the number of affected rows is not 1 (the account does not exist) it raises an error. If `IntegrityError` or that error is caught it returns "rejected", on success "ok". No half-done change may remain in any case.',
  hint: 'On the cursor returned by an update, `rowcount` is the number of affected rows. You can do both updates in a loop: `-amount` for the sender, `+amount` for the receiver.',
  guide: [
    { h: 'What is a transaction?' },
    { list: ['An **indivisible** group of related statements.', '`commit`: makes the changes permanent.', '`rollback`: undoes all changes in the group.', 'This property is called **atomicity** (the “A” in ACID).'] },
    { ex: 0 },
    { h: 'Two layers of protection' },
    { list: ['**CHECK (balance >= 0)**: if a balance would go negative the database raises `IntegrityError` and the transaction is rolled back.', '**rowcount check**: an `UPDATE` on a missing account raises no error, it just touches 0 rows; if you do not catch that in code, money vanishes.'] },
    { ex: 1 },
    { h: 'Line by line' },
    { list: ['A `with conn:` block commits if it ends cleanly and rolls back on an error. It does **not** close the connection.', '`for owner, delta in ((source, -amount), (target, amount))`: writes both updates with one piece of logic.', '`cursor.rowcount != 1`: if the sender or receiver is missing, `LookupError` is raised; `with` sees it and undoes every change.', '`except (sqlite3.IntegrityError, LookupError)`: both kinds of failure become “rejected”.', 'Result: the 500 withdrawal hits the CHECK, and in the “nobody” transfer the sender’s money comes back.'] },
    { h: 'In real life' },
    'Order + stock deduction, money transfers, reservations… every workflow that changes several tables together runs inside a transaction.',
    { h: 'Common mistakes' },
    { list: ['Forgetting `commit()`: data is lost when the connection closes.', 'Catching an error and carrying on without `rollback`: a half-done change remains.', 'Not checking `rowcount`: an update on a missing record counts silently as success.', 'Thinking a `with conn` block also closes the connection: it does not.'] },
    { sum: ['A transaction is all or nothing.', '`with conn:` commits when clean and rolls back on an error.', 'A `CHECK` constraint and a `rowcount` check catch invalid states.'] },
  ],
  checks: [
    ['What does `with conn:` do if an error occurs inside the transaction?', ['Rolls back all changes', 'Makes half-done changes permanent', 'Deletes the connection', 'Nothing'], 0, 'A block that does not end cleanly ends in a rollback.'],
    ['What does an `UPDATE` on a non-existent account do?', ['Raises no error and affects 0 rows', 'Raises IntegrityError', 'Opens a new account', 'Deletes the whole table'], 0, 'That is why `rowcount` must be checked.'],
    ['Which error appears when `CHECK (balance >= 0)` is violated?', ['sqlite3.IntegrityError', 'KeyError', 'SyntaxError', 'ZeroDivisionError'], 0, 'Constraint violations are reported as integrity errors.'],
  ],
  steps: ['The block starts.', 'Updates and checks run.', 'On an error everything is undone.'],
  quiz: 'Open the automatic commit/rollback block:',
});

proLesson(139, 'database-pro', 190, {
  prereqs: [138, 53],
  starter: py`
import sqlite3

conn = sqlite3.connect(":memory:")
conn.executescript("""
CREATE TABLE authors (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT, author_id INTEGER, pages INTEGER);
INSERT INTO authors (name) VALUES ('Ada'), ('Can'), ('Ece');
INSERT INTO books (title, author_id, pages) VALUES
  ('Python Basics', 1, 200), ('Clean Code', 1, 300), ('SQL Intro', 2, 150);
""")

def report():
    return []

for name, count, pages in report():
    print(name, count, pages)`,
  solution: py`
import sqlite3

conn = sqlite3.connect(":memory:")
conn.executescript("""
CREATE TABLE authors (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT, author_id INTEGER, pages INTEGER);
INSERT INTO authors (name) VALUES ('Ada'), ('Can'), ('Ece');
INSERT INTO books (title, author_id, pages) VALUES
  ('Python Basics', 1, 200), ('Clean Code', 1, 300), ('SQL Intro', 2, 150);
""")

def report():
    query = """
        SELECT authors.name, COUNT(books.id), COALESCE(SUM(books.pages), 0)
        FROM authors
        LEFT JOIN books ON books.author_id = authors.id
        GROUP BY authors.id
        ORDER BY COALESCE(SUM(books.pages), 0) DESC
    """
    return conn.execute(query).fetchall()

for name, count, pages in report():
    print(name, count, pages)`,
  out: 'Ada 2 500\nCan 1 150\nEce 0 0',
  need: ['report', 'fetchall'],
  tests: [{ append: 'conn.execute("INSERT INTO books (title, author_id, pages) VALUES (\'Big\', 3, 900)")\nprint(report()[0])\nprint(len(report()))', out: '(\'Ece\', 1, 900)\n3' }],
  examples: [
    py`
import sqlite3

conn = sqlite3.connect(":memory:")
conn.executescript("""
CREATE TABLE sales (city TEXT, amount INTEGER);
INSERT INTO sales VALUES ('Ankara', 10), ('Izmir', 5), ('Ankara', 7);
""")
print(conn.execute("SELECT city, SUM(amount) FROM sales GROUP BY city ORDER BY city").fetchall())
print(conn.execute("SELECT city, COUNT(*) FROM sales GROUP BY city HAVING COUNT(*) > 1").fetchall())`,
    py`
import sqlite3

conn = sqlite3.connect(":memory:")
conn.executescript("""
CREATE TABLE a (id INTEGER, name TEXT);
CREATE TABLE b (a_id INTEGER, note TEXT);
INSERT INTO a VALUES (1, 'x'), (2, 'y');
INSERT INTO b VALUES (1, 'n1');
""")
print(conn.execute("SELECT a.name, b.note FROM a JOIN b ON b.a_id = a.id").fetchall())
print(conn.execute("SELECT a.name, b.note FROM a LEFT JOIN b ON b.a_id = a.id").fetchall())`,
  ],
  steps: ['JOIN   (combine tables)', 'GROUP BY   (one row per group)', 'COUNT / SUM   (per group)'],
  quiz: [['LEFT JOIN', 'books', 'ON', 'books.author_id = authors.id'], ['LEFT MERGE', 'WITH']],
}, {
  short: 'JOIN ve GROUP BY', title: 'Tabloları Birleştirmek: JOIN ve GROUP BY',
  intro: 'Gerçek veritabanlarında bilgi tek tabloda durmaz: yazarlar bir tabloda, kitaplar başka bir tabloda saklanır ve kitap, yazarına bir **yabancı anahtarla** (`author_id`) bağlanır. **JOIN** bu tabloları sorguda yan yana getirir; **GROUP BY** satırları gruplayıp her grup için `COUNT`, `SUM` gibi özetler üretir. İkisi birlikte raporlamanın temelidir.',
  goals: ['Yabancı anahtarla tabloların nasıl ilişkilendiğini açıklamak', '`JOIN` ve `LEFT JOIN` farkını söylemek', '`GROUP BY` ile `COUNT` ve `SUM` özetleri hesaplamak', '`COALESCE` ile boş (NULL) değerleri 0’a çevirmek'],
  task: 'report() her yazar için (ad, kitap sayısı, toplam sayfa) satırı döndürsün; kitabı olmayan yazar da listede 0 ve 0 ile yer alsın; sonuç toplam sayfaya göre çoktan aza sıralansın.',
  hint: 'Yazarları kitaplara `LEFT JOIN` ile bağla (kitapsız yazar kaybolmasın). `GROUP BY authors.id` kullan; `SUM` kitapsız yazar için NULL verdiğinden `COALESCE(SUM(books.pages), 0)` yaz.',
  guide: [
    { h: 'İlişkili tablolar' },
    'Bir kitabın yazar adını her satıra tekrar yazmak yerine yazarı ayrı tabloda tutarız; `books.author_id` yazarın `authors.id` değerini gösterir. Böylece bir yazarın adı değişirse tek yerde güncellenir.',
    { ex: 1 },
    { h: 'JOIN türleri' },
    { list: ['`JOIN` (INNER JOIN): yalnızca **iki tarafta da eşleşen** satırları verir.', '`LEFT JOIN`: soldaki tablonun **tüm** satırlarını verir; eşleşme yoksa sağ sütunlar `NULL` (Python’da `None`) olur.', '`ON books.author_id = authors.id`: eşleştirme koşulu.'] },
    { h: 'GROUP BY ve özet fonksiyonlar' },
    { list: ['`GROUP BY sütun`: aynı değere sahip satırları tek satırda toplar.', '`COUNT(*)`, `SUM(x)`, `AVG(x)`, `MIN(x)`, `MAX(x)` her grup için hesaplanır.', '`HAVING`: grup sonuçlarını süzer (`WHERE` gruplamadan önce, `HAVING` sonra çalışır).'] },
    { ex: 0 },
    { h: 'Satır satır' },
    { list: ['`FROM authors LEFT JOIN books ON ...`: her yazar için kitapları getirir; Ece’nin kitabı olmadığı için sağ taraf boş gelir.', '`COUNT(books.id)`: yalnızca boş olmayan kitap kimliklerini sayar; Ece için 0.', '`COALESCE(SUM(books.pages), 0)`: `SUM` boş kümede NULL verir; `COALESCE` onu 0 yapar.', '`conn.executescript(...)`: birden çok SQL komutunu tek seferde çalıştırır (veri hazırlamak için uygundur).'] },
    { h: 'Gerçek hayattan' },
    '“Müşteri başına sipariş sayısı ve toplam tutar”, “şehir başına satış”, “her kategoride kaç ürün var?” soruları JOIN ve GROUP BY ile cevaplanır.',
    { h: 'Sık yapılan hatalar' },
    { list: ['Kitapsız yazarları kaybetmek: `JOIN` yerine `LEFT JOIN` gerekir.', '`COUNT(*)` kullanıp LEFT JOIN’de kitapsız yazara 1 yazdırmak: boş satır da sayılır; `COUNT(books.id)` kullan.', 'GROUP BY’da olmayan bir sütunu özetlemeden seçmek.', '`WHERE` ile toplam süzmeye çalışmak: toplamlar için `HAVING` gerekir.'] },
    { sum: ['Yabancı anahtar tabloları ilişkilendirir.', '`JOIN` eşleşenleri, `LEFT JOIN` soldaki tüm satırları getirir.', '`GROUP BY` + `COUNT/SUM` grup başına özet üretir.'] },
  ],
  checks: [
    ['`LEFT JOIN` ile `JOIN` arasındaki fark nedir?', ['LEFT JOIN soldaki tablonun eşleşmesi olmayan satırlarını da getirir', 'Fark yoktur', 'LEFT JOIN daha yavaştır ama aynı sonucu verir', 'JOIN tüm satırları getirir'], 0, 'Eşleşmesi olmayan satırlar için sağ taraf NULL gelir.'],
    ['Grupları süzmek için hangi anahtar sözcük kullanılır?', ['HAVING', 'WHERE', 'FILTER', 'LIMIT'], 0, '`WHERE` gruplamadan önce, `HAVING` gruplamadan sonra çalışır.'],
    ['`SUM(x)` hiç satır olmayan bir grupta ne verir?', ['NULL', '0', 'Hata', '1'], 0, 'Bu yüzden `COALESCE(SUM(x), 0)` kullanılır.'],
  ],
  steps: ['Tablolar yabancı anahtarla bağlanır.', 'Satırlar gruplanır.', 'Her grup için özet hesaplanır.'],
  quiz: 'Kitapları yazarlara sol birleştirmeyle bağla:',
}, {
  short: 'JOIN and GROUP BY', title: 'Combining Tables: JOIN and GROUP BY',
  intro: 'In real databases information does not live in one table: authors sit in one table, books in another, and a book is tied to its author by a **foreign key** (`author_id`). **JOIN** puts those tables side by side in a query; **GROUP BY** groups rows and produces summaries such as `COUNT` and `SUM` for each group. Together they are the basis of reporting.',
  goals: ['Explain how tables relate through a foreign key', 'Tell `JOIN` and `LEFT JOIN` apart', 'Compute `COUNT` and `SUM` summaries with `GROUP BY`', 'Turn empty (NULL) values into 0 with `COALESCE`'],
  task: 'report() returns a row (name, book count, total pages) for each author; an author with no books still appears with 0 and 0; the result is sorted by total pages, highest first.',
  hint: 'Join authors to books with `LEFT JOIN` (so a book-less author does not vanish). Use `GROUP BY authors.id`; since `SUM` gives NULL for a book-less author write `COALESCE(SUM(books.pages), 0)`.',
  guide: [
    { h: 'Related tables' },
    'Instead of repeating the author’s name on every book row we keep authors in a separate table; `books.author_id` points at the author’s `authors.id`. If an author’s name changes it is updated in one place.',
    { ex: 1 },
    { h: 'Kinds of JOIN' },
    { list: ['`JOIN` (INNER JOIN): returns only rows that **match on both sides**.', '`LEFT JOIN`: returns **all** rows of the left table; where there is no match the right columns are `NULL` (`None` in Python).', '`ON books.author_id = authors.id`: the matching condition.'] },
    { h: 'GROUP BY and summary functions' },
    { list: ['`GROUP BY column`: collapses rows with the same value into one row.', '`COUNT(*)`, `SUM(x)`, `AVG(x)`, `MIN(x)`, `MAX(x)` are computed per group.', '`HAVING`: filters group results (`WHERE` runs before grouping, `HAVING` after).'] },
    { ex: 0 },
    { h: 'Line by line' },
    { list: ['`FROM authors LEFT JOIN books ON ...`: fetches the books of every author; Ece has no books so the right side comes back empty.', '`COUNT(books.id)`: counts only non-empty book ids; 0 for Ece.', '`COALESCE(SUM(books.pages), 0)`: `SUM` over nothing gives NULL; `COALESCE` turns it into 0.', '`conn.executescript(...)`: runs several SQL statements at once (handy for preparing data).'] },
    { h: 'In real life' },
    '“Orders and total amount per customer”, “sales per city”, “how many products in each category?” are answered with JOIN and GROUP BY.',
    { h: 'Common mistakes' },
    { list: ['Losing book-less authors: you need `LEFT JOIN`, not `JOIN`.', 'Using `COUNT(*)` with a LEFT JOIN and getting 1 for a book-less author: the empty row is counted too; use `COUNT(books.id)`.', 'Selecting a column that is not in GROUP BY without summarising it.', 'Trying to filter totals with `WHERE`: totals need `HAVING`.'] },
    { sum: ['A foreign key relates tables.', '`JOIN` returns matches, `LEFT JOIN` all rows of the left table.', '`GROUP BY` + `COUNT/SUM` gives a per-group summary.'] },
  ],
  checks: [
    ['What is the difference between `LEFT JOIN` and `JOIN`?', ['LEFT JOIN also returns left rows that have no match', 'There is none', 'LEFT JOIN is slower but gives the same result', 'JOIN returns all rows'], 0, 'For rows with no match the right side is NULL.'],
    ['Which keyword filters groups?', ['HAVING', 'WHERE', 'FILTER', 'LIMIT'], 0, '`WHERE` runs before grouping, `HAVING` after.'],
    ['What does `SUM(x)` give for a group with no rows?', ['NULL', '0', 'An error', '1'], 0, 'That is why `COALESCE(SUM(x), 0)` is used.'],
  ],
  steps: ['Tables are tied by a foreign key.', 'Rows are grouped.', 'A summary is computed per group.'],
  quiz: 'Attach books to authors with a left join:',
});

proLesson(140, 'database-pro', 220, {
  prereqs: [138, 137, 14, 77],
  starter: py`
import sqlite3

class NoteRepository:
    def __init__(self, path=":memory:"):
        self.conn = sqlite3.connect(path)
        self.conn.execute("CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY, title TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0)")

    def add(self, title):
        return None

    def mark_done(self, note_id):
        pass

    def pending(self):
        return []

    def count(self):
        return 0

repo = NoteRepository()
first = repo.add("write tests")
second = repo.add("ship it")
repo.mark_done(first)
print(repo.pending())
print(repo.count())
try:
    repo.mark_done(99)
except KeyError as error:
    print("missing", error.args[0])`,
  solution: py`
import sqlite3

class NoteRepository:
    def __init__(self, path=":memory:"):
        self.conn = sqlite3.connect(path)
        self.conn.execute("CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY, title TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0)")

    def add(self, title):
        with self.conn:
            cursor = self.conn.execute("INSERT INTO notes (title) VALUES (?)", (title,))
        return cursor.lastrowid

    def mark_done(self, note_id):
        with self.conn:
            cursor = self.conn.execute("UPDATE notes SET done = 1 WHERE id = ?", (note_id,))
        if cursor.rowcount == 0:
            raise KeyError(note_id)

    def pending(self):
        rows = self.conn.execute("SELECT title FROM notes WHERE done = 0 ORDER BY id").fetchall()
        return [title for (title,) in rows]

    def count(self):
        return self.conn.execute("SELECT COUNT(*) FROM notes").fetchone()[0]

repo = NoteRepository()
first = repo.add("write tests")
second = repo.add("ship it")
repo.mark_done(first)
print(repo.pending())
print(repo.count())
try:
    repo.mark_done(99)
except KeyError as error:
    print("missing", error.args[0])`,
  out: '[\'ship it\']\n2\nmissing 99',
  need: ['class', 'lastrowid', 'rowcount', 'with self.conn'],
  tests: [{ append: 'print(repo.add("x"), repo.pending())\nrepo.mark_done(second)\nprint(repo.pending(), repo.count())', out: '3 [\'ship it\', \'x\']\n[\'x\'] 3' }],
  examples: [
    py`
import sqlite3

conn = sqlite3.connect(":memory:")
conn.row_factory = sqlite3.Row
conn.execute("CREATE TABLE t (id INTEGER PRIMARY KEY, title TEXT)")
conn.execute("INSERT INTO t (title) VALUES ('a')")
row = conn.execute("SELECT * FROM t").fetchone()
print(row["title"], row["id"], tuple(row))`,
    py`
import sqlite3
from contextlib import closing

with closing(sqlite3.connect(":memory:")) as conn:
    conn.execute("CREATE TABLE t (n INTEGER)")
    with conn:
        conn.execute("INSERT INTO t VALUES (1)")
    print(conn.execute("SELECT n FROM t").fetchall())`,
  ],
  steps: ['Class owns the connection', 'add / mark_done / pending = the only SQL', 'callers never see SQL'],
  quiz: [['return', 'cursor.lastrowid'], ['cursor.last_id', 'print']],
}, {
  short: 'Depo sınıfı', title: 'Veritabanını Sınıfla Sarmak: Depo (Repository) Deseni',
  intro: 'Uygulamanın her yerine SQL cümleleri dağıtırsan veritabanını değiştirmek ya da bir sorguyu düzeltmek kâbus olur. **Depo (repository) deseni** bütün veritabanı erişimini tek bir sınıfa toplar: dışarıdan `repo.add("not")` gibi anlamlı metotlar çağrılır, SQL ise sınıfın içinde saklıdır. Bu derste önceki derslerin hepsini (parametreli sorgular, işlemler, `rowcount`, özel hata) küçük bir not deposunda birleştiriyorsun.',
  goals: ['SQL erişimini tek bir sınıfta toplamanın nedenini açıklamak', '`lastrowid` ile eklenen satırın kimliğini almak', 'İşlem ve parametrelerle güvenli `add` ve `mark_done` yazmak', 'Bulunamayan kayıt için `KeyError` fırlatmak'],
  task: 'NoteRepository sınıfının metotlarını tamamla: add(title) notu ekleyip kimliğini döndürsün; mark_done(id) notu tamamlandı (done = 1) yapsın, kayıt yoksa KeyError(id) fırlatsın; pending() tamamlanmamış notların başlıklarını ekleme sırasıyla listelesin; count() toplam not sayısını döndürsün.',
  hint: 'Değiştiren metotlarda `with self.conn:` kullan ve değerleri `?` ile ver. `cursor.lastrowid` eklenen satırın kimliğidir; `cursor.rowcount == 0` kaydın bulunmadığını gösterir.',
  guide: [
    { h: 'Depo deseni neden?' },
    { list: ['**Tek yer**: SQL değişirse yalnızca sınıf değişir.', '**Okunabilirlik**: çağıran kod `repo.pending()` der, SQL bilmesi gerekmez.', '**Test**: gerçek veritabanı yerine `:memory:` veya sahte depo verebilirsin.', '**Güvenlik**: parametreler ve işlemler tek yerde doğru yapılır.'] },
    { ex: 0 },
    { h: 'Satır satır' },
    { list: ['`__init__`: bağlantıyı açar ve tablo yoksa oluşturur (`IF NOT EXISTS`). `path` verirsen veri dosyada kalıcı olur.', '`add`: `with self.conn:` ile ekleme işlemde yapılır; `cursor.lastrowid` yeni notun `id` değeridir.', '`mark_done`: güncelleme sonucu 0 satırsa kayıt yoktur ve `KeyError` fırlatılır; çağıran bunu yakalayabilir.', '`pending`: `fetchall` demet listesi verir; `for (title,) in rows` her demeti açıp başlığı alır.', '`count`: `COUNT(*)` tek satır, tek sütundur.'] },
    { ex: 1 },
    { h: 'Gerçek hayattan' },
    'Web uygulamaları, masaüstü programları ve botlar verilerini böyle katmanlara ayırır: arayüz, iş mantığı ve veri erişimi. SQLite’tan başka bir veritabanına geçince yalnızca depo sınıfı yeniden yazılır.',
    { h: 'Sık yapılan hatalar' },
    { list: ['Depo içinde `print` yapmak veya kullanıcıyla konuşmak: depo yalnızca veriyle ilgilenir.', 'SQL’i f-string ile kurmak (enjeksiyon).', 'Hata durumunda `None` döndürüp sessiz geçmek: bulunamayan kayıt için açık bir hata daha güvenlidir.', 'Bağlantıyı hiç kapatmamak: uzun yaşayan programlarda `close()` metodu ekle.'] },
    { tip: 'Sonraki adım: `row_factory = sqlite3.Row` ile satırlara `satır["title"]` biçiminde erişmek, notlara tarih sütunu eklemek ve bu depoyu `argparse` komutlarıyla (`todo add`, `todo done`) birleştirmek.' },
    { sum: ['Depo deseni veritabanı erişimini tek sınıfta toplar.', '`lastrowid` yeni kimliği, `rowcount` etkilenen satırı verir.', 'Eksik kayıt için açık bir hata fırlat.'] },
  ],
  checks: [
    ['Depo (repository) deseninin başlıca faydası nedir?', ['SQL ve veri erişimi tek yerde toplanır', 'Programı otomatik hızlandırır', 'Veritabanı gereksiz hale gelir', 'Testleri gereksiz kılar'], 0, 'Bu, değişiklikleri ve testleri kolaylaştırır.'],
    ['`cursor.lastrowid` neyi verir?', ['Son eklenen satırın kimliğini', 'Toplam satır sayısını', 'Silinen satır sayısını', 'Tablo adını'], 0, 'Ekleme sonrası yeni kaydın id değerini almanın yoludur.'],
    ['Bulunamayan kayıtta neden `None` yerine `KeyError` fırlatılır?', ['Hata gizlenmesin, çağıran açıkça haberdar olsun diye', 'Python `None` döndürmeyi yasakladığı için', 'Daha hızlı çalıştığı için', 'Veritabanı bunu istediği için'], 0, 'Sessiz başarısızlık hataları saklar; açık hata erken fark edilir.'],
  ],
  steps: ['Sınıf bağlantıyı sahiplenir.', 'Tüm SQL metotların içindedir.', 'Çağıran SQL görmez.'],
  quiz: 'Yeni notun kimliğini döndür:',
}, {
  short: 'Repository', title: 'Wrapping the Database in a Class: The Repository Pattern',
  intro: 'If you scatter SQL statements all over an application, changing the database or fixing a query becomes a nightmare. The **repository pattern** gathers all database access in one class: callers use meaningful methods such as `repo.add("note")` while the SQL stays hidden inside. In this lesson you combine everything from the earlier lessons (parameterised queries, transactions, `rowcount`, a specific error) in a small notes repository.',
  goals: ['Explain why SQL access is gathered in one class', 'Get the id of an inserted row with `lastrowid`', 'Write a safe `add` and `mark_done` with transactions and parameters', 'Raise `KeyError` for a record that is not found'],
  task: 'Complete NoteRepository: add(title) inserts a note and returns its id; mark_done(id) sets done = 1 and raises KeyError(id) if the record does not exist; pending() lists the titles of unfinished notes in insertion order; count() returns the total number of notes.',
  hint: 'In methods that change data use `with self.conn:` and pass values with `?`. `cursor.lastrowid` is the id of the inserted row; `cursor.rowcount == 0` means the record was not found.',
  guide: [
    { h: 'Why the repository pattern?' },
    { list: ['**One place**: if the SQL changes only the class changes.', '**Readability**: calling code says `repo.pending()` and needs no SQL.', '**Testing**: you can pass `:memory:` or a fake repository instead of the real database.', '**Safety**: parameters and transactions are done right in one place.'] },
    { ex: 0 },
    { h: 'Line by line' },
    { list: ['`__init__`: opens the connection and creates the table if missing (`IF NOT EXISTS`). Give a `path` and the data persists in a file.', '`add`: the insert runs in a transaction with `with self.conn:`; `cursor.lastrowid` is the new note’s `id`.', '`mark_done`: if the update touches 0 rows the record does not exist and `KeyError` is raised; the caller can catch it.', '`pending`: `fetchall` gives a list of tuples; `for (title,) in rows` unpacks each tuple to get the title.', '`count`: `COUNT(*)` is one row with one column.'] },
    { ex: 1 },
    { h: 'In real life' },
    'Web apps, desktop programs and bots split their code like this: interface, business logic and data access. Moving from SQLite to another database means rewriting only the repository class.',
    { h: 'Common mistakes' },
    { list: ['Printing or talking to the user inside the repository: it should only handle data.', 'Building SQL with f-strings (injection).', 'Returning `None` on failure and moving on silently: an explicit error for a missing record is safer.', 'Never closing the connection: add a `close()` method for long-running programs.'] },
    { tip: 'Next steps: read rows as `row["title"]` with `row_factory = sqlite3.Row`, add a date column to notes and combine this repository with `argparse` commands (`todo add`, `todo done`).' },
    { sum: ['The repository pattern gathers database access in one class.', '`lastrowid` gives the new id, `rowcount` the affected rows.', 'Raise an explicit error for a missing record.'] },
  ],
  checks: [
    ['What is the main benefit of the repository pattern?', ['SQL and data access are gathered in one place', 'It speeds the program up automatically', 'It makes the database unnecessary', 'It makes tests unnecessary'], 0, 'This makes changes and testing easier.'],
    ['What does `cursor.lastrowid` give?', ['The id of the last inserted row', 'The total row count', 'The number of deleted rows', 'The table name'], 0, 'It is how you get the new record’s id after an insert.'],
    ['Why raise `KeyError` instead of returning `None` for a missing record?', ['So the error is not hidden and the caller is clearly informed', 'Python forbids returning None', 'It runs faster', 'The database requires it'], 0, 'Silent failure hides bugs; an explicit error is noticed early.'],
  ],
  steps: ['The class owns the connection.', 'All SQL lives inside the methods.', 'Callers never see SQL.'],
  quiz: 'Return the id of the new note:',
});

// ======================= BÖLÜM 19: EŞZAMANLILIK: ASYNC VE AWAIT =======================
// asyncio.run, thread ve subprocess gömülü çalıştırıcıda çalışmaz; bu yüzden bu bölüm
// eşyordam (coroutine) mekanizmasını saf Python ile, elle sürerek öğretir.
proLesson(141, 'concurrency-pro', 200, {
  prereqs: [62, 11, 76],
  starter: py`
class Pause:
    def __await__(self):
        yield

async def fetch(name, steps):
    log = []
    for step in range(steps):
        log.append(f"{name}{step}")
        await Pause()
    return log

def run(coroutine):
    return None

coro = fetch("a", 1)
print(type(coro).__name__)
coro.close()
print(run(fetch("a", 3)))`,
  solution: py`
class Pause:
    def __await__(self):
        yield

async def fetch(name, steps):
    log = []
    for step in range(steps):
        log.append(f"{name}{step}")
        await Pause()
    return log

def run(coroutine):
    while True:
        try:
            coroutine.send(None)
        except StopIteration as stop:
            return stop.value

coro = fetch("a", 1)
print(type(coro).__name__)
coro.close()
print(run(fetch("a", 3)))`,
  out: 'coroutine\n[\'a0\', \'a1\', \'a2\']',
  need: ['send', 'StopIteration', 'while'],
  tests: [{ append: 'print(run(fetch("b", 0)))\nasync def double(x):\n    await Pause()\n    return x * 2\n\nasync def both():\n    return await double(2) + await double(5)\n\nprint(run(both()))', out: '[]\n14' }],
  examples: [
    py`
async def hello():
    return "hi"

coro = hello()
print(type(coro).__name__)
try:
    coro.send(None)
except StopIteration as stop:
    print("finished with", stop.value)`,
    py`
class Pause:
    def __await__(self):
        yield

async def worker():
    print("one")
    await Pause()
    print("two")

coro = worker()
coro.send(None)
print("paused in the middle")
try:
    coro.send(None)
except StopIteration:
    print("done")`,
  ],
  steps: ['async def f()   (makes a coroutine)', 'await Pause()   (hands control back)', 'send(None)   (resume until the next pause)'],
  quiz: [['coroutine', '.send(', 'None', ')'], ['.run(', 'next']],
}, {
  short: 'async / await', title: 'async ve await: Eşyordamlar Nasıl Çalışır?',
  intro: 'Bir program çoğu zaman **beklemekle** vakit geçirir: ağdan yanıt, dosyadan okuma, bir zamanlayıcı. Beklerken hiçbir şey yapmamak israftır. `async def` ile tanımlanan fonksiyonlar **eşyordam (coroutine)** üretir: `await` noktasında kendini **durdurup** kontrolü geri verebilen bir fonksiyon. Bu derste gerçek `asyncio` kullanmadan, eşyordamı elle ilerleterek mekanizmayı anlıyorsun. PyQuest’in gömülü çalıştırıcısında `asyncio.run` çalışmadığı için bu yol hem dürüst hem öğreticidir.',
  goals: ['`async def` fonksiyonunun çağrıldığında bir eşyordam nesnesi döndürdüğünü görmek', '`await` noktasının kontrolü geri verdiğini açıklamak', '`send(None)` ile eşyordamı bir sonraki duraklamaya kadar ilerletmek', 'Dönüş değerinin `StopIteration.value` içinde geldiğini bilmek'],
  task: 'run(coroutine) eşyordamı bitene kadar `send(None)` ile ilerletsin ve eşyordamın dönüş değerini döndürsün.',
  hint: 'Bir `while True` döngüsünde `coroutine.send(None)` çağır. Eşyordam bitince `StopIteration` fırlatılır; dönüş değeri `.value` niteliğindedir.',
  guide: [
    { h: 'async def ne yapar?' },
    '`async def` ile tanımlanan bir fonksiyonu **çağırmak** gövdeyi çalıştırmaz; bir **eşyordam nesnesi** döndürür. Gövde, nesne ilerletildiğinde çalışır. Gerçek programlarda bunu `asyncio` olay döngüsü yapar.',
    { ex: 0 },
    { h: 'await ve duraklama' },
    '`await ifade` “bu işlem bitene kadar beklemem gerekiyor; bu sırada başka işlere izin ver” demektir. Eşyordam durur, kontrol çağırana döner ve sonra kaldığı yerden devam eder. Bu derste duraklama noktasını kendimiz yazdık: `Pause` sınıfı `__await__` içinde `yield` eder.',
    { ex: 1 },
    { h: 'Satır satır' },
    { list: ['`fetch("a", 3)`: gövde henüz çalışmaz; `coroutine` türünde bir nesne döner.', '`await Pause()`: her turun sonunda duraklar ve `send` çağrısını geri döndürür.', '`coroutine.send(None)`: eşyordamı bir sonraki duraklamaya kadar ilerletir.', 'Gövde bitince `return` değeri `StopIteration` hatasının `.value` niteliğine konur; `run` bunu yakalayıp döndürür.', '`coro.close()`: hiç çalıştırılmayan eşyordamı temiz kapatır; kapatmazsak Python “never awaited” uyarısı verir.'] },
    { h: 'Gerçek asyncio (kendi bilgisayarında)' },
    { list: ['`asyncio.run(main())` bir olay döngüsü başlatır ve eşyordamı sürer.', '`await asyncio.sleep(1)` beklerken diğer görevlerin çalışmasına izin verir.', '`await asyncio.gather(a(), b())` birden çok eşyordamı birlikte yürütür.', 'Bu çağrılar PyQuest’in gömülü çalıştırıcısında çalışmaz; kendi bilgisayarında dene.'] },
    { h: 'Gerçek hayattan' },
    'Bir web sunucusu binlerce bağlantıyı tek iş parçacığında yönetir: bir isteğin yanıtını beklerken diğerlerine hizmet eder. Chat botları, API istemcileri ve oyun sunucuları `async/await` kullanır.',
    { h: 'Sık yapılan hatalar' },
    { list: ['`async def` fonksiyonu normal çağırıp sonucu beklemek: eşyordam nesnesi döner, değer değil.', '`await`’i `async def` dışında kullanmak: `SyntaxError`.', 'Eşyordam içinde `time.sleep` gibi engelleyen çağrılar yapmak: tüm olay döngüsünü dondurur.', '`await` yazmayı unutmak: iş hiç çalışmaz ve “never awaited” uyarısı çıkar.'] },
    { warn: '`async/await` aynı anda **birden çok işlemci çekirdeği** kullanmaz; beklemeyi verimli kullanır. Ağır hesaplamalar için çok süreçli (multiprocessing) çözümler gerekir.' },
    { sum: ['`async def` bir eşyordam nesnesi üretir; `await` kontrolü geri verir.', '`send(None)` eşyordamı ilerletir; sonuç `StopIteration.value` içindedir.', 'asyncio bu mekanizmayı bir olay döngüsüyle otomatikleştirir.'] },
  ],
  checks: [
    ['`async def f(): ...` fonksiyonunu `f()` diye çağırınca ne olur?', ['Gövde çalışmaz; bir eşyordam nesnesi döner', 'Gövde hemen çalışır', 'SyntaxError olur', 'None döner'], 0, 'Eşyordam ilerletilene (await edilene) kadar gövde başlamaz.'],
    ['`await` ne işe yarar?', ['Beklerken kontrolü geri verip başka işlere izin verir', 'Programı sonlandırır', 'Değişkeni siler', 'Kodu hızlandırır'], 0, 'Bekleme süresi başka görevler için kullanılabilir.'],
    ['Eşyordamın `return` değeri nerede görünür?', ['`StopIteration` hatasının `.value` niteliğinde', '`send` çağrısının dönüşünde her zaman', 'Global bir değişkende', 'Hiçbir yerde'], 0, 'Gövde bitince StopIteration fırlatılır ve dönüş değerini taşır.'],
  ],
  steps: ['Eşyordam oluşturulur.', 'await noktasında durur.', 'send ile devam ettirilir.'],
  quiz: 'Eşyordamı bir adım ilerlet:',
}, {
  short: 'async / await', title: 'async and await: How Coroutines Work',
  intro: 'A program often spends its time **waiting**: for a network reply, a file read, a timer. Doing nothing while waiting is wasteful. Functions defined with `async def` produce **coroutines**: functions that can **pause** at an `await` point and hand control back. In this lesson you understand the mechanism by driving a coroutine by hand, without the real `asyncio`. Since `asyncio.run` does not work in PyQuest’s embedded runner, this route is both honest and instructive.',
  goals: ['See that calling an `async def` function returns a coroutine object', 'Explain that an `await` point hands control back', 'Advance a coroutine to its next pause with `send(None)`', 'Know that the return value arrives in `StopIteration.value`'],
  task: 'run(coroutine) should advance the coroutine with `send(None)` until it finishes and return the coroutine’s return value.',
  hint: 'In a `while True` loop call `coroutine.send(None)`. When the coroutine finishes it raises `StopIteration`; the return value is in its `.value` attribute.',
  guide: [
    { h: 'What does async def do?' },
    '**Calling** a function defined with `async def` does not run the body; it returns a **coroutine object**. The body runs when the object is advanced. In real programs the `asyncio` event loop does that.',
    { ex: 0 },
    { h: 'await and pausing' },
    '`await expression` says “I have to wait for this to finish; meanwhile let other work run”. The coroutine pauses, control returns to the caller, and later it continues where it left off. In this lesson we wrote the pause point ourselves: the `Pause` class does a `yield` in `__await__`.',
    { ex: 1 },
    { h: 'Line by line' },
    { list: ['`fetch("a", 3)`: the body does not run yet; an object of type `coroutine` comes back.', '`await Pause()`: pauses at the end of each round and makes the `send` call return.', '`coroutine.send(None)`: advances the coroutine to its next pause.', 'When the body ends, its `return` value is put into the `.value` of a `StopIteration` error; `run` catches it and returns it.', '`coro.close()`: closes a never-run coroutine cleanly; otherwise Python warns “never awaited”.'] },
    { h: 'Real asyncio (on your own computer)' },
    { list: ['`asyncio.run(main())` starts an event loop and drives the coroutine.', '`await asyncio.sleep(1)` lets other tasks run while waiting.', '`await asyncio.gather(a(), b())` runs several coroutines together.', 'These calls do not work in PyQuest’s embedded runner; try them on your own computer.'] },
    { h: 'In real life' },
    'A web server serves thousands of connections on one thread: while one request waits for a reply it serves the others. Chat bots, API clients and game servers use `async/await`.',
    { h: 'Common mistakes' },
    { list: ['Calling an `async def` function normally and expecting a value: you get a coroutine object.', 'Using `await` outside `async def`: `SyntaxError`.', 'Blocking calls such as `time.sleep` inside a coroutine: they freeze the whole event loop.', 'Forgetting `await`: the work never runs and a “never awaited” warning appears.'] },
    { warn: '`async/await` does not use **several processor cores** at once; it uses waiting time efficiently. Heavy calculations need multiprocessing solutions.' },
    { sum: ['`async def` makes a coroutine object; `await` hands control back.', '`send(None)` advances it; the result is in `StopIteration.value`.', 'asyncio automates this mechanism with an event loop.'] },
  ],
  checks: [
    ['What happens when you call `f()` for `async def f(): ...`?', ['The body does not run; a coroutine object comes back', 'The body runs at once', 'A SyntaxError', 'None comes back'], 0, 'The body does not start until the coroutine is advanced (awaited).'],
    ['What is `await` for?', ['It hands control back while waiting so other work can run', 'It ends the program', 'It deletes a variable', 'It speeds up the code'], 0, 'Waiting time can be used by other tasks.'],
    ['Where does a coroutine’s `return` value appear?', ['In the `.value` of the `StopIteration` error', 'Always in the result of `send`', 'In a global variable', 'Nowhere'], 0, 'When the body ends StopIteration is raised and carries the return value.'],
  ],
  steps: ['A coroutine is created.', 'It pauses at await.', 'send resumes it.'],
  quiz: 'Advance the coroutine by one step:',
});

proLesson(142, 'concurrency-pro', 230, {
  prereqs: [141, 55],
  starter: py`
from collections import deque

class Pause:
    def __await__(self):
        yield

async def worker(name, rounds, log):
    for i in range(rounds):
        log.append(f"{name}{i}")
        await Pause()
    return rounds

def run_all(tasks):
    return {}

log = []
results = run_all({"a": worker("a", 2, log), "b": worker("b", 3, log)})
print(log)
print(results)`,
  solution: py`
from collections import deque

class Pause:
    def __await__(self):
        yield

async def worker(name, rounds, log):
    for i in range(rounds):
        log.append(f"{name}{i}")
        await Pause()
    return rounds

def run_all(tasks):
    queue = deque(tasks.items())
    finished = {}
    while queue:
        name, coroutine = queue.popleft()
        try:
            coroutine.send(None)
        except StopIteration as stop:
            finished[name] = stop.value
        else:
            queue.append((name, coroutine))
    return finished

log = []
results = run_all({"a": worker("a", 2, log), "b": worker("b", 3, log)})
print(log)
print(results)`,
  out: '[\'a0\', \'b0\', \'a1\', \'b1\', \'b2\']\n{\'a\': 2, \'b\': 3}',
  need: ['deque', 'popleft', 'send', 'StopIteration'],
  tests: [{ append: 'log2 = []\nprint(run_all({"x": worker("x", 1, log2), "y": worker("y", 1, log2), "z": worker("z", 0, log2)}), log2)', out: '{\'z\': 0, \'x\': 1, \'y\': 1} [\'x0\', \'y0\']' }],
  examples: [
    py`
from collections import deque

queue = deque(["a", "b", "c"])
first = queue.popleft()
queue.append(first)
print(list(queue))`,
    py`
import threading

try:
    threading.Thread(target=print).start()
except RuntimeError as error:
    print("no threads here:", error)`,
  ],
  steps: ['queue = [a, b]   (the ready tasks)', 'popleft + send   (give one task a turn)', 'append back, or store its result'],
  quiz: [['name', ',', 'coroutine', '=', 'queue.popleft()'], ['queue.pop(0)', 'queue.get()']],
}, {
  short: 'Mini olay döngüsü', title: 'Kendi Olay Döngünü Yaz: Görevleri Sırayla Çalıştır',
  intro: '`asyncio`’nun kalbinde basit bir fikir vardır: bir **kuyrukta** bekleyen görevler (eşyordamlar) vardır; olay döngüsü sırayla birine **bir adım** çalışma hakkı verir, görev `await`’te durunca onu kuyruğun sonuna koyar ve sıradakine geçer. Bitenler kuyruktan çıkar. Bu derste bu döngüyü yirmi satırda kendin yazıyorsun; böylece `asyncio.run`’ın içeride ne yaptığını görürsün.',
  goals: ['Olay döngüsünü “kuyruktan al, bir adım çalıştır, sonuna ekle” olarak açıklamak', '`deque.popleft` ile görev kuyruğu yönetmek', 'Birden çok eşyordamın adım adım iç içe ilerlediğini göstermek', 'Thread, async ve süreçlerin farkını özetlemek'],
  task: 'run_all(tasks) bir {ad: eşyordam} sözlüğü alsın. Görevleri sırayla birer adım çalıştırsın (`send(None)`); duranları kuyruğun sonuna eklesin, bitenlerin dönüş değerini {ad: sonuç} olarak toplayıp döndürsün.',
  hint: '`deque(tasks.items())` ile kuyruğu kur. Döngüde `popleft()` ile bir görev al; `send(None)` hata vermeden dönerse `queue.append` ile geri koy, `StopIteration` gelirse `stop.value`’yu kaydet.',
  guide: [
    { h: 'Olay döngüsü nedir?' },
    { list: ['Hazır görevlerin bulunduğu bir **kuyruk** tutar.', 'Sıradaki görevi alır ve `send(None)` ile **bir adım** ilerletir.', 'Görev `await`’te durursa kuyruğun **sonuna** ekler; bittiyse sonucunu saklar.', 'Kuyruk boşalınca iş biter. Adil sıra (round robin) sayesinde hiçbir görev açlıktan ölmez.'] },
    { ex: 0 },
    { h: 'Satır satır' },
    { list: ['`deque(tasks.items())`: `(ad, eşyordam)` çiftlerinin çift uçlu kuyruğu; `popleft` baştan almak için hızlıdır.', '`coroutine.send(None)` hata vermezse görev yalnızca durdu demektir: `else:` kolunda kuyruğa geri konur.', '`except StopIteration as stop`: görev bitti; `stop.value` işin dönüş değeridir.', 'Sonuç: `a` ve `b` kayıtları iç içe görünür (a0, b0, a1, b1, b2). İşler gerçekten sırayla bölüşülüyor.', 'Hiç tur atmayan `z` ilk denemede biter ve diğerlerinden önce sonuç sözlüğüne girer.'] },
    { h: 'Thread, async, süreç: hangisi ne zaman?' },
    { list: ['**async/await**: çok sayıda bekleme ağırlıklı iş (ağ, dosya). Tek iş parçacığı, düşük maliyet.', '**threading**: bekleme ağırlıklı iş ve engelleyen kütüphaneler; Python’un GIL’i yüzünden hesaplamayı hızlandırmaz.', '**multiprocessing**: gerçekten paralel hesaplama; her süreç ayrı Python’dur.', 'PyQuest’in gömülü çalıştırıcısında yeni thread ve süreç başlatılamaz; aşağıdaki örnek bunu gösterir.'] },
    { ex: 1 },
    { h: 'Gerçek hayattan' },
    'Bir sunucu aynı anda 10.000 bağlantıyı yönetirken her biri için ayrı thread açmak yerine olay döngüsü kullanır. Tarayıcıdaki JavaScript da aynı modelle çalışır.',
    { h: 'Sık yapılan hatalar' },
    { list: ['Bir görevde engelleyen çağrı yapmak: tüm kuyruk bekler.', 'Bitmeyen bir görevi kuyruğa geri koymaya devam etmek: sonsuz döngü; gerçek sistemlerde zaman aşımı eklenir.', 'Paylaşılan bir veriyi (burada `log`) farkında olmadan değiştirmek: sıra bilinmiyorsa sonuç değişir.', 'Async’in her işi hızlandıracağını sanmak: yalnızca bekleme süresini kullanır.'] },
    { warn: 'Bu mini döngü eğitim amaçlıdır: zamanlayıcı, hata yayılımı ve iptal desteği yoktur. Gerçek projelerde `asyncio` kullan.' },
    { sum: ['Olay döngüsü: kuyruktan al, bir adım çalıştır, durduysa sona ekle.', '`deque.popleft` + `send` + `StopIteration` bunun tamamıdır.', 'async bekleme için, multiprocessing hesaplama için uygundur.'] },
  ],
  checks: [
    ['Olay döngüsü durmuş bir görevi ne yapar?', ['Kuyruğun sonuna ekler ve sıradakine geçer', 'Siler', 'Hemen yeniden çalıştırır', 'Programı bitirir'], 0, 'Adil sıra için durmuş görev sona eklenir.'],
    ['`StopIteration.value` bu döngüde neyi verir?', ['Bitmiş görevin dönüş değerini', 'Hata mesajını', 'Kuyruk uzunluğunu', 'Görev adını'], 0, 'Eşyordam bitince dönüş değeri bu şekilde taşınır.'],
    ['Ağır bir matematik hesabını paralel hızlandırmak için en uygun yaklaşım hangisidir?', ['multiprocessing (ayrı süreçler)', 'async/await', 'time.sleep', 'Daha çok print'], 0, 'async yalnızca bekleme süresini verimli kullanır; hesaplama için ayrı süreçler gerekir.'],
  ],
  steps: ['Görevler kuyruğa girer.', 'Her görev bir adım çalışır.', 'Biten sonucunu bırakır.'],
  quiz: 'Kuyruğun başındaki görevi al:',
}, {
  short: 'Mini event loop', title: 'Write Your Own Event Loop: Running Tasks in Turn',
  intro: 'At the heart of `asyncio` is a simple idea: tasks (coroutines) wait in a **queue**; the event loop gives one of them **one step** at a time, and when the task pauses at an `await` it goes to the back of the queue and the next one runs. Finished tasks leave the queue. In this lesson you write this loop yourself in about twenty lines, so you see what `asyncio.run` does inside.',
  goals: ['Describe the event loop as “take from the queue, run one step, add to the end”', 'Manage a task queue with `deque.popleft`', 'Show several coroutines advancing step by step, interleaved', 'Summarise the difference between threads, async and processes'],
  task: 'run_all(tasks) takes a {name: coroutine} dictionary. It runs the tasks in turn, one step each (`send(None)`); paused ones go to the back of the queue, and the return values of finished ones are collected into {name: result} and returned.',
  hint: 'Build the queue with `deque(tasks.items())`. In the loop take one task with `popleft()`; if `send(None)` returns without an error put it back with `queue.append`, and if `StopIteration` arrives store `stop.value`.',
  guide: [
    { h: 'What is an event loop?' },
    { list: ['It keeps a **queue** of ready tasks.', 'It takes the next task and advances it **one step** with `send(None)`.', 'If the task pauses at an `await` it goes to the **end** of the queue; if it finished its result is stored.', 'When the queue is empty the work is done. Fair turn-taking (round robin) means no task starves.'] },
    { ex: 0 },
    { h: 'Line by line' },
    { list: ['`deque(tasks.items())`: a double-ended queue of `(name, coroutine)` pairs; `popleft` is fast for taking from the front.', 'If `coroutine.send(None)` raises no error the task merely paused: it goes back to the queue in the `else:` branch.', '`except StopIteration as stop`: the task finished; `stop.value` is its return value.', 'Result: the records of `a` and `b` look interleaved (a0, b0, a1, b1, b2). The work really is shared in turns.', '`z`, which never loops, finishes on its first try and reaches the results before the others.'] },
    { h: 'Thread, async, process: which when?' },
    { list: ['**async/await**: many waiting-heavy jobs (network, files). One thread, low cost.', '**threading**: waiting-heavy jobs and blocking libraries; because of Python’s GIL it does not speed up calculation.', '**multiprocessing**: truly parallel calculation; each process is a separate Python.', 'PyQuest’s embedded runner cannot start new threads or processes; the example below shows it.'] },
    { ex: 1 },
    { h: 'In real life' },
    'When a server handles 10,000 connections at once it uses an event loop instead of opening a thread for each. JavaScript in the browser works with the same model.',
    { h: 'Common mistakes' },
    { list: ['Making a blocking call in one task: the whole queue waits.', 'Keeping a never-ending task in the queue: an endless loop; real systems add timeouts.', 'Changing shared data (here `log`) without noticing: if the order is unknown the result changes.', 'Assuming async speeds up every job: it only uses waiting time.'] },
    { warn: 'This mini loop is for teaching: it has no timers, error propagation or cancellation. Use `asyncio` in real projects.' },
    { sum: ['Event loop: take from the queue, run one step, add to the end if paused.', '`deque.popleft` + `send` + `StopIteration` is the whole thing.', 'async suits waiting, multiprocessing suits calculation.'] },
  ],
  checks: [
    ['What does the event loop do with a paused task?', ['Adds it to the end of the queue and moves on to the next', 'Deletes it', 'Runs it again immediately', 'Ends the program'], 0, 'A paused task goes to the end for fair turns.'],
    ['What does `StopIteration.value` give in this loop?', ['The finished task’s return value', 'The error message', 'The queue length', 'The task name'], 0, 'That is how a finished coroutine’s return value is carried.'],
    ['Which approach fits speeding up a heavy calculation in parallel?', ['multiprocessing (separate processes)', 'async/await', 'time.sleep', 'More print calls'], 0, 'async only uses waiting time well; calculation needs separate processes.'],
  ],
  steps: ['Tasks enter the queue.', 'Each task runs one step.', 'A finished one leaves its result.'],
  quiz: 'Take the task at the front of the queue:',
});
