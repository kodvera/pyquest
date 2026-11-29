// Ek Python dersleri. Her dersin Türkçe (tr) ve İngilizce (en) metni yan yana durur.
// En alanında kod verilmezse Türkçe kod kullanılır.
function lessonFields(c) {
  const out = {};
  const map = { short: 'shortTitle', title: 'title', desc: 'description', task: 'task', hint: 'hint', starter: 'starterCode', solution: 'solution', out: 'expectedOutput', steps: 'animData', inputs: 'inputs' };
  Object.keys(map).forEach((key) => { if (c[key] !== undefined) out[map[key]] = c[key]; });
  if (c.quiz) out.blockQuiz = { prompt: c.quiz[0] };
  if (c.quiz && c.quiz[1]) {
    out.blockQuiz.answer = c.quiz[1];
    out.blockQuiz.tokens = [...c.quiz[1], ...c.quiz[2]];
  }
  return out;
}

function addLesson(id, chapter, xp, tr, en) {
  LESSONS.push({ id, chapter, xp, animType: 'steps', ...lessonFields(tr), en: lessonFields(en) });
}

CHAPTERS.push({
  id: 'toolbox',
  title: 'Bölüm 4: Python Alet Çantası',
  subtitle: 'Hazır modüller, sıralama, JSON ve mini proje',
  color: '#2fbf9b',
  badge: 'Uzman',
  en: { title: 'Part 4: The Python Toolbox', subtitle: 'Modules, sorting, JSON and a mini project', badge: 'Expert' },
});

addLesson(16, 'beginner', 50, {
  short: 'Yorumlar', title: 'Koda Not Bırak: Yorumlar',
  desc: '<p><code>#</code> işaretinden sonrasını Python okumaz. Buna <strong>yorum</strong> denir.</p><p>Yorumlar, kodun arasına bıraktığın yapışkan notlar gibidir. Gelecekteki sen teşekkür eder.</p>',
  task: 'İkinci satırı yoruma çevir. Ekranda yalnızca "Hazır" ve "Başla" görünsün.',
  hint: 'Susturmak istediğin satırın en başına # koy.',
  starter: 'print("Hazır")\nprint("Bu satır görünmesin")\nprint("Başla")',
  solution: 'print("Hazır")\n# print("Bu satır görünmesin")\nprint("Başla")',
  out: 'Hazır\nBaşla',
  steps: [['# selamlama', 'Python bu satırı atlar.'], ['print("Merhaba")', 'Bu satır çalışır.'], ['x = 5  # puan', 'Yorum satır sonuna da yazılabilir.']],
  quiz: ['Satır sonuna yorum eklenmiş bir atama kur:', ['puan', '=', '10', '# başlangıç'], ['//', '--']],
}, {
  short: 'Comments', title: 'Leave Notes in Code: Comments',
  desc: '<p>Python ignores everything after the <code>#</code> sign. This is a <strong>comment</strong>.</p><p>Comments are sticky notes inside your code. Your future self will thank you.</p>',
  task: 'Turn the second line into a comment. Only "Ready" and "Go" should appear.',
  hint: 'Put # at the very start of the line you want to silence.',
  starter: 'print("Ready")\nprint("Hide this line")\nprint("Go")',
  solution: 'print("Ready")\n# print("Hide this line")\nprint("Go")',
  out: 'Ready\nGo',
  steps: [['# greeting', 'Python skips this line.'], ['print("Hello")', 'This line runs.'], ['x = 5  # score', 'A comment can also end a line.']],
  quiz: ['Build an assignment with a comment at the end:', ['score', '=', '10', '# start value'], ['//', '--']],
});

addLesson(18, 'beginner', 70, {
  short: 'Dönüşüm', title: 'Tür Dönüştürme: int() ve str()',
  desc: '<p><code>"5"</code> bir yazıdır, <code>5</code> ise sayıdır. Yazıları toplarsan yan yana yapışırlar.</p><p><code>int()</code> yazıyı sayıya, <code>str()</code> sayıyı yazıya çevirir.</p>',
  task: 'a ve b yazılarını sayıya çevirip toplamlarını yazdır. Sonuç 12 olmalı.',
  hint: 'Her değişkeni toplamadan önce int() içine al.',
  starter: 'a = "7"\nb = "5"\nprint(a + b)',
  solution: 'a = "7"\nb = "5"\nprint(int(a) + int(b))',
  out: '12',
  steps: [['"7" + "5"', 'Sonuç "75": yazılar birleşti.'], ['int("7")', 'Yazı sayıya dönüştü: 7'], ['int("7") + int("5")', 'Artık matematik: 12']],
  quiz: ['yas yazısını sayıya çeviren satırı kur:', ['sayi', '=', 'int(', 'yas', ')'], ['str(', 'print']],
}, {
  short: 'Converting', title: 'Type Conversion: int() and str()',
  desc: '<p><code>"5"</code> is text, while <code>5</code> is a number. Adding text just glues it together.</p><p><code>int()</code> turns text into a number and <code>str()</code> turns a number into text.</p>',
  task: 'Convert a and b to numbers and print their sum. The result should be 12.',
  hint: 'Wrap each variable in int() before adding.',
  steps: [['"7" + "5"', 'Result "75": the texts were glued.'], ['int("7")', 'Text became a number: 7'], ['int("7") + int("5")', 'Now it is math: 12']],
  quiz: ['Build a line that turns the text age into a number:', ['number', '=', 'int(', 'age', ')'], ['str(', 'print']],
});

addLesson(17, 'beginner', 70, {
  short: 'Metinler', title: 'Metinlerin Süper Güçleri',
  desc: '<p>Metinlerin hazır yetenekleri vardır. <code>.upper()</code> büyük harfe, <code>.lower()</code> küçük harfe çevirir.</p><p><code>len()</code> karakter sayısını söyler.</p>',
  task: 'kelime değişkenini büyük harfle, ardından karakter sayısını yazdır.',
  hint: 'Büyük harf için kelime.upper(), uzunluk için len(kelime) kullan.',
  starter: 'kelime = "python"\nprint(kelime)',
  solution: 'kelime = "python"\nprint(kelime.upper())\nprint(len(kelime))',
  out: 'PYTHON\n6',
  steps: [['"kod".upper()', '"KOD" olur.'], ['"KOD".lower()', '"kod" olur.'], ['len("kod")', '3 karakter var.']],
  quiz: ['ad değişkenini büyük harfle yazdır:', ['print(', 'ad', '.upper()', ')'], ['.big()', 'len(']],
}, {
  short: 'Strings', title: 'String Superpowers',
  desc: '<p>Strings come with built-in skills. <code>.upper()</code> makes capitals and <code>.lower()</code> makes small letters.</p><p><code>len()</code> counts the characters.</p>',
  task: 'Print word in capitals, then print its length.',
  hint: 'Use word.upper() for capitals and len(word) for the length.',
  starter: 'word = "python"\nprint(word)',
  solution: 'word = "python"\nprint(word.upper())\nprint(len(word))',
  steps: [['"code".upper()', 'It becomes "CODE".'], ['"CODE".lower()', 'It becomes "code".'], ['len("code")', 'There are 4 characters.']],
  quiz: ['Print the name variable in capitals:', ['print(', 'name', '.upper()', ')'], ['.big()', 'len(']],
});

addLesson(19, 'beginner', 80, {
  short: 'and / or', title: 'Mantık Kapıları: and, or, not',
  desc: '<p><code>and</code> iki koşul da doğruysa <code>True</code> verir. <code>or</code> için biri yeterlidir.</p><p><code>not</code> sonucu tersine çevirir.</p>',
  task: 'yas 12 ve izin True. İkisi de uygunsa (yas >= 10 ve izin) "Oyuna gir" yazdır.',
  hint: 'if satırında iki koşulu and ile bağla.',
  starter: 'yas = 12\nizin = True\n# koşulu yaz\n',
  solution: 'yas = 12\nizin = True\nif yas >= 10 and izin:\n    print("Oyuna gir")',
  out: 'Oyuna gir',
  steps: [['True and False', 'Sonuç False: ikisi de gerekli.'], ['True or False', 'Sonuç True: biri yeter.'], ['not True', 'Sonuç False.']],
  quiz: ['İki koşulu birlikte kontrol et:', ['if', 'yas > 10', 'and', 'izin', ':'], ['&&', 'then']],
}, {
  short: 'and / or', title: 'Logic Gates: and, or, not',
  desc: '<p><code>and</code> is <code>True</code> only when both sides are true. For <code>or</code>, one side is enough.</p><p><code>not</code> flips the result.</p>',
  task: 'age is 12 and allowed is True. If age >= 10 and allowed, print "Enter game".',
  hint: 'Join the two conditions with and in your if line.',
  starter: 'age = 12\nallowed = True\n# write the condition\n',
  solution: 'age = 12\nallowed = True\nif age >= 10 and allowed:\n    print("Enter game")',
  out: 'Enter game',
  steps: [['True and False', 'False: both are required.'], ['True or False', 'True: one is enough.'], ['not True', 'The result is False.']],
  quiz: ['Check two conditions together:', ['if', 'age > 10', 'and', 'allowed', ':'], ['&&', 'then']],
});

addLesson(20, 'intermediate', 90, {
  short: 'Toplayıcı', title: 'Döngüyle Biriktir',
  desc: '<p>Bir kumbara düşün: her turda içine para atarsın. Buna <strong>biriktirme</strong> deseni denir.</p><p>Döngüden önce <code>toplam = 0</code> yaz, içeride <code>toplam += i</code> ile artır.</p>',
  task: '1’den 10’a kadar (10 dahil) sayıların toplamını yazdır.',
  hint: 'range’in bitiş sayısı dahil değildir. Toplamı döngüden sonra yazdır.',
  starter: 'toplam = 0\nfor i in range(1, 11):\n    pass\nprint(toplam)',
  solution: 'toplam = 0\nfor i in range(1, 11):\n    toplam += i\nprint(toplam)',
  out: '55',
  steps: [['toplam = 0', 'Kumbara boş.'], ['toplam += 1', 'Kumbarada 1 var.'], ['toplam += 2', 'Kumbarada 3 var.']],
  quiz: ['Toplamı i kadar artıran satırı kur:', ['toplam', '+=', 'i'], ['=+', '++']],
}, {
  short: 'Accumulator', title: 'Collect with a Loop',
  desc: '<p>Think of a piggy bank: every round you drop in a coin. This is the <strong>accumulator</strong> pattern.</p><p>Write <code>total = 0</code> before the loop and grow it with <code>total += i</code> inside.</p>',
  task: 'Print the sum of the numbers from 1 to 10 (10 included).',
  hint: 'The end of range is not included. Print the total after the loop.',
  starter: 'total = 0\nfor i in range(1, 11):\n    pass\nprint(total)',
  solution: 'total = 0\nfor i in range(1, 11):\n    total += i\nprint(total)',
  steps: [['total = 0', 'The bank is empty.'], ['total += 1', 'It holds 1.'], ['total += 2', 'It holds 3.']],
  quiz: ['Build the line that grows total by i:', ['total', '+=', 'i'], ['=+', '++']],
});

addLesson(21, 'intermediate', 90, {
  short: 'break', title: 'Döngüyü Yönet: break ve continue',
  desc: '<p><code>continue</code> bu turu atlar. <code>break</code> döngüyü tamamen bitirir.</p><p>Bir şarkı listesinde “sonraki” ve “durdur” tuşları gibidir.</p>',
  task: '1–10 arasında 3’ü atla, 6’ya gelince dur. 1, 2, 4, 5 yazdır.',
  hint: 'Önce 3 için continue, sonra 6 için break kontrolü yaz. print en sonda kalsın.',
  starter: 'for i in range(1, 11):\n    print(i)',
  solution: 'for i in range(1, 11):\n    if i == 3:\n        continue\n    if i == 6:\n        break\n    print(i)',
  out: '1\n2\n4\n5',
  steps: [['i = 2', 'Yazdırılır.'], ['i = 3 → continue', 'Bu tur atlanır.'], ['i = 6 → break', 'Döngü biter.']],
  quiz: ['i 5 olunca döngüyü bitir:', ['if', 'i == 5', ':', 'break'], ['continue', 'stop']],
}, {
  short: 'break', title: 'Steer the Loop: break and continue',
  desc: '<p><code>continue</code> skips this round. <code>break</code> ends the loop completely.</p><p>They are the “next” and “stop” buttons of a playlist.</p>',
  task: 'Loop 1–10, skip 3 and stop at 6. Print 1, 2, 4, 5.',
  hint: 'Check 3 with continue first, then 6 with break. Keep print last.',
  steps: [['i = 2', 'It is printed.'], ['i = 3 → continue', 'This round is skipped.'], ['i = 6 → break', 'The loop ends.']],
  quiz: ['End the loop when i is 5:', ['if', 'i == 5', ':', 'break'], ['continue', 'stop']],
});

addLesson(22, 'intermediate', 100, {
  short: 'Dilimleme', title: 'Liste Dilimleme',
  desc: '<p>Listeden bir parça kesebilirsin: <code>liste[1:3]</code>. Başlangıç dahil, bitiş hariçtir.</p><p><code>liste[-1]</code> son elemanı verir.</p>',
  task: 'harfler listesinin ilk üç elemanını, sonra son elemanını yazdır.',
  hint: 'İlk üç için [:3], son eleman için [-1] kullan.',
  starter: 'harfler = ["a", "b", "c", "d", "e"]\n',
  solution: 'harfler = ["a", "b", "c", "d", "e"]\nprint(harfler[:3])\nprint(harfler[-1])',
  out: "['a', 'b', 'c']\ne",
  steps: [['x[0:2]', '0 ve 1. elemanlar.'], ['x[2:]', '2’den sona kadar.'], ['x[-1]', 'En sondaki eleman.']],
  quiz: ['Listenin son elemanını yazdır:', ['print(', 'liste', '[-1]', ')'], ['[last]', '[0]']],
}, {
  short: 'Slicing', title: 'List Slicing',
  desc: '<p>You can cut a piece out of a list: <code>items[1:3]</code>. The start is included, the end is not.</p><p><code>items[-1]</code> gives the last item.</p>',
  task: 'Print the first three letters, then the last one.',
  hint: 'Use [:3] for the first three and [-1] for the last.',
  starter: 'letters = ["a", "b", "c", "d", "e"]\n',
  solution: 'letters = ["a", "b", "c", "d", "e"]\nprint(letters[:3])\nprint(letters[-1])',
  steps: [['x[0:2]', 'Items 0 and 1.'], ['x[2:]', 'From 2 to the end.'], ['x[-1]', 'The very last item.']],
  quiz: ['Print the last item of the list:', ['print(', 'items', '[-1]', ')'], ['[last]', '[0]']],
});

addLesson(23, 'intermediate', 100, {
  short: 'Liste Araçları', title: 'Liste Araçları: sort, remove, in',
  desc: '<p><code>.sort()</code> listeyi sıralar, <code>.remove()</code> bir elemanı siler.</p><p><code>in</code> ise “içinde var mı?” sorusunu sorar.</p>',
  task: 'puanlar listesinden 0’ı sil, sırala ve yazdır. Sonra 90 var mı yazdır.',
  hint: 'remove(0), sonra sort(). Son satırda 90 in puanlar ifadesini yazdır.',
  starter: 'puanlar = [70, 0, 90, 50]\nprint(puanlar)',
  solution: 'puanlar = [70, 0, 90, 50]\npuanlar.remove(0)\npuanlar.sort()\nprint(puanlar)\nprint(90 in puanlar)',
  out: '[50, 70, 90]\nTrue',
  steps: [['x.remove(0)', '0 listeden çıkar.'], ['x.sort()', 'Küçükten büyüğe dizilir.'], ['90 in x', 'Sonuç True veya False.']],
  quiz: ['Listeyi sıralayan satırı kur:', ['sayilar', '.sort()'], ['.order()', 'sort[']],
}, {
  short: 'List Tools', title: 'List Tools: sort, remove, in',
  desc: '<p><code>.sort()</code> orders a list and <code>.remove()</code> deletes an item.</p><p><code>in</code> asks “is it inside?”.</p>',
  task: 'Remove 0 from scores, sort it and print. Then print whether 90 is inside.',
  hint: 'remove(0), then sort(). On the last line print 90 in scores.',
  starter: 'scores = [70, 0, 90, 50]\nprint(scores)',
  solution: 'scores = [70, 0, 90, 50]\nscores.remove(0)\nscores.sort()\nprint(scores)\nprint(90 in scores)',
  steps: [['x.remove(0)', '0 leaves the list.'], ['x.sort()', 'Smallest to largest.'], ['90 in x', 'The result is True or False.']],
  quiz: ['Build the line that sorts the list:', ['numbers', '.sort()'], ['.order()', 'sort[']],
});

addLesson(24, 'intermediate', 100, {
  short: 'items()', title: 'Sözlükte Gezinmek',
  desc: '<p><code>.items()</code> sözlüğün her anahtar ve değerini çift olarak verir.</p><p><code>for ad, puan in skorlar.items():</code> ile ikisini birden alırsın.</p>',
  task: 'Her oyuncuyu "Ada: 90" biçiminde alt alta yazdır.',
  hint: 'items() ile döngü kur ve f-string kullan.',
  starter: 'skorlar = {"Ada": 90, "Can": 75}\n',
  solution: 'skorlar = {"Ada": 90, "Can": 75}\nfor ad, puan in skorlar.items():\n    print(f"{ad}: {puan}")',
  out: 'Ada: 90\nCan: 75',
  steps: [['skorlar.items()', 'Çiftler hazır.'], ['ad="Ada", puan=90', 'İlk tur.'], ['ad="Can", puan=75', 'İkinci tur.']],
  quiz: ['Anahtar ve değeri birlikte gez:', ['for', 'k, v', 'in', 'd.items()', ':'], ['d.keys', 'of']],
}, {
  short: 'items()', title: 'Looping a Dictionary',
  desc: '<p><code>.items()</code> hands you every key and value as a pair.</p><p><code>for name, score in scores.items():</code> grabs both at once.</p>',
  task: 'Print each player as "Ada: 90", one per line.',
  hint: 'Loop over items() and use an f-string.',
  starter: 'scores = {"Ada": 90, "Can": 75}\n',
  solution: 'scores = {"Ada": 90, "Can": 75}\nfor name, score in scores.items():\n    print(f"{name}: {score}")',
  steps: [['scores.items()', 'Pairs are ready.'], ['name="Ada", score=90', 'First round.'], ['name="Can", score=75', 'Second round.']],
  quiz: ['Loop over keys and values together:', ['for', 'k, v', 'in', 'd.items()', ':'], ['d.keys', 'of']],
});

addLesson(25, 'intermediate', 90, {
  short: 'Tuple', title: 'Değişmeyen Liste: tuple',
  desc: '<p><strong>Tuple</strong> parantezle yazılır ve sonradan değiştirilemez. Harita koordinatı gibi sabit bilgiler için idealdir.</p><p><code>x, y = konum</code> ile parçalarına ayırabilirsin.</p>',
  task: 'konum tuple’ını x ve y’ye ayır. x + y toplamını yazdır.',
  hint: 'Eşittirin soluna iki isim yaz, sağına tuple’ı koy.',
  starter: 'konum = (3, 4)\n',
  solution: 'konum = (3, 4)\nx, y = konum\nprint(x + y)',
  out: '7',
  steps: [['konum = (3, 4)', 'İki değerli sabit paket.'], ['x, y = konum', 'Paket açıldı.'], ['x + y', 'Sonuç 7.']],
  quiz: ['İki değerli bir tuple oluştur:', ['renk', '=', '(', '255, 0', ')'], ['[', '{']],
}, {
  short: 'Tuple', title: 'The Unchangeable List: tuple',
  desc: '<p>A <strong>tuple</strong> uses parentheses and cannot be changed later. It is perfect for fixed data such as map coordinates.</p><p><code>x, y = position</code> unpacks it.</p>',
  task: 'Unpack position into x and y. Print x + y.',
  hint: 'Put two names left of the equals sign and the tuple on the right.',
  starter: 'position = (3, 4)\n',
  solution: 'position = (3, 4)\nx, y = position\nprint(x + y)',
  steps: [['position = (3, 4)', 'A fixed pack of two.'], ['x, y = position', 'The pack is opened.'], ['x + y', 'The result is 7.']],
  quiz: ['Create a tuple with two values:', ['color', '=', '(', '255, 0', ')'], ['[', '{']],
});

addLesson(26, 'intermediate', 100, {
  short: 'Kümeler', title: 'Tekrarsız Kutu: set',
  desc: '<p><strong>Küme (set)</strong> her değerden yalnızca bir tane tutar. Tekrarları temizlemek için birebirdir.</p><p>Sıralı görmek için <code>sorted()</code> kullan.</p>',
  task: 'sayilar listesindeki tekrarları temizle ve sıralı yazdır.',
  hint: 'Önce set() ile tekrarları sil, sonucu sorted() içine ver.',
  starter: 'sayilar = [3, 1, 3, 2, 1]\nprint(sayilar)',
  solution: 'sayilar = [3, 1, 3, 2, 1]\nprint(sorted(set(sayilar)))',
  out: '[1, 2, 3]',
  steps: [['[3, 1, 3]', 'Listede tekrar var.'], ['set([3, 1, 3])', '3 yalnızca bir kez kalır.'], ['sorted(...)', 'Sıralı liste döner.']],
  quiz: ['Listeden küme oluştur:', ['tekil', '=', 'set(', 'liste', ')'], ['list(', 'unique(']],
}, {
  short: 'Sets', title: 'The No-Repeat Box: set',
  desc: '<p>A <strong>set</strong> keeps only one copy of each value. It is great for removing duplicates.</p><p>Use <code>sorted()</code> to see it in order.</p>',
  task: 'Remove the duplicates from numbers and print them sorted.',
  hint: 'Remove repeats with set(), then pass the result to sorted().',
  starter: 'numbers = [3, 1, 3, 2, 1]\nprint(numbers)',
  solution: 'numbers = [3, 1, 3, 2, 1]\nprint(sorted(set(numbers)))',
  steps: [['[3, 1, 3]', 'The list has a repeat.'], ['set([3, 1, 3])', '3 stays only once.'], ['sorted(...)', 'You get an ordered list.']],
  quiz: ['Create a set from a list:', ['unique', '=', 'set(', 'items', ')'], ['list(', 'only(']],
});

addLesson(27, 'intermediate', 110, {
  short: 'Varsayılan', title: 'Varsayılan Parametreler',
  desc: '<p>Parametreye baştan bir değer verebilirsin: <code>def selam(ad="dostum")</code>.</p><p>Değer gönderilmezse bu <strong>varsayılan</strong> kullanılır.</p>',
  task: 'selam fonksiyonunun varsayılan adı "dostum" olsun. Önce boş, sonra "Ece" ile çağır.',
  hint: 'Parantez içinde ad="dostum" yaz. Sonra fonksiyonu iki kez çağır.',
  starter: 'def selam(ad):\n    print(f"Selam {ad}")\n',
  solution: 'def selam(ad="dostum"):\n    print(f"Selam {ad}")\n\nselam()\nselam("Ece")',
  out: 'Selam dostum\nSelam Ece',
  steps: [['def selam(ad="dostum")', 'Yedek değer hazır.'], ['selam()', 'Yedek kullanılır.'], ['selam("Ece")', 'Gönderilen değer kullanılır.']],
  quiz: ['Varsayılan değerli fonksiyon başlığı kur:', ['def', 'guc', '(us=2)', ':'], ['function', '(us:2)']],
}, {
  short: 'Defaults', title: 'Default Parameters',
  desc: '<p>A parameter can start with a value: <code>def greet(name="friend")</code>.</p><p>If nothing is sent, this <strong>default</strong> is used.</p>',
  task: 'Give greet a default name of "friend". Call it empty, then with "Ece".',
  hint: 'Write name="friend" inside the parentheses. Then call it twice.',
  starter: 'def greet(name):\n    print(f"Hi {name}")\n',
  solution: 'def greet(name="friend"):\n    print(f"Hi {name}")\n\ngreet()\ngreet("Ece")',
  out: 'Hi friend\nHi Ece',
  steps: [['def greet(name="friend")', 'A backup value is ready.'], ['greet()', 'The backup is used.'], ['greet("Ece")', 'Your value is used.']],
  quiz: ['Build a function header with a default:', ['def', 'power', '(exp=2)', ':'], ['function', '(exp:2)']],
});

addLesson(28, 'advanced', 130, {
  short: 'raise', title: 'Kendi Hatanı Fırlat: raise',
  desc: '<p><code>raise</code> ile “bu kabul edilemez” diyebilirsin.</p><p><code>except ValueError as hata:</code> yalnızca o tür hatayı yakalar ve mesajını verir.</p>',
  task: 'yas negatifse "Yaş negatif olamaz" mesajıyla ValueError fırlat. Yakalayıp mesajı yazdır.',
  hint: 'try içinde if yas < 0 kontrolü yap ve raise ValueError("...") yaz.',
  starter: 'yas = -3\ntry:\n    print(yas)\nexcept ValueError as hata:\n    print(hata)',
  solution: 'yas = -3\ntry:\n    if yas < 0:\n        raise ValueError("Yaş negatif olamaz")\n    print(yas)\nexcept ValueError as hata:\n    print(hata)',
  out: 'Yaş negatif olamaz',
  steps: [['if yas < 0', 'Sorun fark edildi.'], ['raise ValueError(...)', 'Hata fırlatıldı.'], ['except ValueError', 'Hata yakalandı.']],
  quiz: ['Bir ValueError fırlat:', ['raise', 'ValueError(', '"hatalı"', ')'], ['throw', 'return']],
}, {
  short: 'raise', title: 'Throw Your Own Error: raise',
  desc: '<p>With <code>raise</code> you can say “this is not acceptable”.</p><p><code>except ValueError as error:</code> catches only that kind and gives you its message.</p>',
  task: 'If age is negative, raise ValueError with "Age cannot be negative". Catch it and print the message.',
  hint: 'Inside try, check if age < 0 and write raise ValueError("...").',
  starter: 'age = -3\ntry:\n    print(age)\nexcept ValueError as error:\n    print(error)',
  solution: 'age = -3\ntry:\n    if age < 0:\n        raise ValueError("Age cannot be negative")\n    print(age)\nexcept ValueError as error:\n    print(error)',
  out: 'Age cannot be negative',
  out: 'Age cannot be negative',
  steps: [['if age < 0', 'The problem is spotted.'], ['raise ValueError(...)', 'The error is thrown.'], ['except ValueError', 'The error is caught.']],
  quiz: ['Throw a ValueError:', ['raise', 'ValueError(', '"bad"', ')'], ['throw', 'return']],
});

addLesson(29, 'advanced', 130, {
  short: 'Dict Comp', title: 'Sözlük Üreteci',
  desc: '<p>Liste üreteci gibi, sözlüğü de tek satırda kurabilirsin.</p><p><code>{x: x * x for x in range(1, 4)}</code> sonucu <code>{1: 1, 2: 4, 3: 9}</code> olur.</p>',
  task: 'kelimeler listesinden {kelime: uzunluk} sözlüğü üretip yazdır.',
  hint: 'Süslü parantez içinde anahtar: değer for ... sırasını izle. Uzunluk için len() kullan.',
  starter: 'kelimeler = ["kod", "python"]\n',
  solution: 'kelimeler = ["kod", "python"]\nprint({k: len(k) for k in kelimeler})',
  out: "{'kod': 3, 'python': 6}",
  steps: [['{k: len(k) ...}', 'Her kelime anahtar olur.'], ['"kod": 3', 'İlk çift.'], ['"python": 6', 'İkinci çift.']],
  quiz: ['Sayıları iki katıyla eşle:', ['{', 'n: n*2', 'for n in', 'sayilar', '}'], ['[', 'while']],
}, {
  short: 'Dict Comp', title: 'Dictionary Comprehension',
  desc: '<p>Like list comprehension, you can build a dictionary in one line.</p><p><code>{x: x * x for x in range(1, 4)}</code> gives <code>{1: 1, 2: 4, 3: 9}</code>.</p>',
  task: 'Build and print a {word: length} dictionary from words.',
  hint: 'Inside braces write key: value for ... . Use len() for the length.',
  starter: 'words = ["code", "python"]\n',
  solution: 'words = ["code", "python"]\nprint({w: len(w) for w in words})',
  out: "{'code': 4, 'python': 6}",
  steps: [['{w: len(w) ...}', 'Each word becomes a key.'], ['"code": 4', 'First pair.'], ['"python": 6', 'Second pair.']],
  quiz: ['Map numbers to their double:', ['{', 'n: n*2', 'for n in', 'numbers', '}'], ['[', 'while']],
});

addLesson(30, 'advanced', 150, {
  short: 'Miras', title: 'Kalıtım: Sınıftan Sınıf Üret',
  desc: '<p>Bir sınıf, başka bir sınıfın yeteneklerini devralabilir. Buna <strong>kalıtım</strong> denir.</p><p><code>class Kedi(Hayvan):</code> yazınca Kedi, Hayvan’ın metodlarını da kullanır.</p>',
  task: 'Kedi sınıfı Hayvan’dan türesin ve ses() "Miyav" döndürsün. tanit() sonucunu yazdır.',
  hint: 'Parantez içine üst sınıfın adını yaz. İçinde ses metodunu yeniden tanımla.',
  starter: 'class Hayvan:\n    def ses(self):\n        return "..."\n\n    def tanit(self):\n        return "Sesim: " + self.ses()\n\n# Kedi sınıfını yaz\n',
  solution: 'class Hayvan:\n    def ses(self):\n        return "..."\n\n    def tanit(self):\n        return "Sesim: " + self.ses()\n\nclass Kedi(Hayvan):\n    def ses(self):\n        return "Miyav"\n\nprint(Kedi().tanit())',
  out: 'Sesim: Miyav',
  steps: [['class Hayvan', 'Ortak özellikler burada.'], ['class Kedi(Hayvan)', 'Kedi hepsini devralır.'], ['def ses(self)', 'Kedi sesi değiştirir.']],
  quiz: ['Hayvan’dan türeyen sınıf başlığı kur:', ['class', 'Kopek', '(Hayvan)', ':'], ['extends', 'def']],
}, {
  short: 'Inheritance', title: 'Inheritance: Classes from Classes',
  desc: '<p>A class can take over the skills of another class. This is <strong>inheritance</strong>.</p><p>With <code>class Cat(Animal):</code>, Cat can use Animal’s methods too.</p>',
  task: 'Make Cat inherit from Animal and let sound() return "Meow". Print introduce().',
  hint: 'Put the parent class name in parentheses. Redefine sound inside.',
  starter: 'class Animal:\n    def sound(self):\n        return "..."\n\n    def introduce(self):\n        return "I say: " + self.sound()\n\n# write the Cat class\n',
  solution: 'class Animal:\n    def sound(self):\n        return "..."\n\n    def introduce(self):\n        return "I say: " + self.sound()\n\nclass Cat(Animal):\n    def sound(self):\n        return "Meow"\n\nprint(Cat().introduce())',
  out: 'I say: Meow',
  steps: [['class Animal', 'Shared features live here.'], ['class Cat(Animal)', 'Cat inherits everything.'], ['def sound(self)', 'Cat changes the sound.']],
  quiz: ['Build a class header that inherits Animal:', ['class', 'Dog', '(Animal)', ':'], ['extends', 'def']],
});

addLesson(31, 'toolbox', 130, {
  short: 'Modüller', title: 'Hazır Güçler: import',
  desc: '<p>Python’un hazır alet kutuları vardır; bunlara <strong>modül</strong> denir.</p><p><code>import math</code> dedikten sonra <code>math.sqrt()</code> ve <code>math.pi</code> kullanabilirsin.</p>',
  task: '81’in karekökünü ve pi sayısını 2 basamakla yazdır.',
  hint: 'Karekök için math.sqrt, yuvarlamak için round(sayı, 2) kullan.',
  starter: 'import math\n',
  solution: 'import math\nprint(math.sqrt(81))\nprint(round(math.pi, 2))',
  out: '9.0\n3.14',
  steps: [['import math', 'Alet kutusu açıldı.'], ['math.sqrt(81)', 'Sonuç 9.0'], ['round(math.pi, 2)', 'Sonuç 3.14']],
  quiz: ['math modülünü içeri al:', ['import', 'math'], ['include', 'using']],
}, {
  short: 'Modules', title: 'Ready-Made Power: import',
  desc: '<p>Python ships with toolboxes called <strong>modules</strong>.</p><p>After <code>import math</code> you can use <code>math.sqrt()</code> and <code>math.pi</code>.</p>',
  task: 'Print the square root of 81 and pi rounded to 2 digits.',
  hint: 'Use math.sqrt for the root and round(number, 2) to round.',
  steps: [['import math', 'The toolbox is open.'], ['math.sqrt(81)', 'The result is 9.0'], ['round(math.pi, 2)', 'The result is 3.14']],
  quiz: ['Bring in the math module:', ['import', 'math'], ['include', 'using']],
});

addLesson(32, 'toolbox', 130, {
  short: 'enumerate', title: 'Akıllı Döngü: enumerate ve zip',
  desc: '<p><code>enumerate()</code> her elemana sıra numarası verir.</p><p><code>zip()</code> iki listeyi fermuar gibi yan yana eşler.</p>',
  task: 'Ürünleri 1’den numaralayıp fiyatlarıyla "1. Kalem 10" biçiminde yazdır.',
  hint: 'enumerate(zip(...), 1) kullan. İçteki çifti parantezle aç.',
  starter: 'urunler = ["Kalem", "Defter"]\nfiyatlar = [10, 25]\n',
  solution: 'urunler = ["Kalem", "Defter"]\nfiyatlar = [10, 25]\nfor no, (urun, fiyat) in enumerate(zip(urunler, fiyatlar), 1):\n    print(f"{no}. {urun} {fiyat}")',
  out: '1. Kalem 10\n2. Defter 25',
  steps: [['zip(a, b)', 'Çiftler oluşur.'], ['enumerate(..., 1)', 'Numara 1’den başlar.'], ['no, (urun, fiyat)', 'Hepsi birlikte alınır.']],
  quiz: ['Listeyi numaralayarak gez:', ['for', 'i, x', 'in', 'enumerate(liste)', ':'], ['zip(liste)', 'range']],
}, {
  short: 'enumerate', title: 'Smart Loops: enumerate and zip',
  desc: '<p><code>enumerate()</code> gives every item a number.</p><p><code>zip()</code> pairs two lists like a zipper.</p>',
  task: 'Number the items from 1 and print them with prices as "1. Pen 10".',
  hint: 'Use enumerate(zip(...), 1). Unpack the inner pair with parentheses.',
  starter: 'items = ["Pen", "Notebook"]\nprices = [10, 25]\n',
  solution: 'items = ["Pen", "Notebook"]\nprices = [10, 25]\nfor no, (item, price) in enumerate(zip(items, prices), 1):\n    print(f"{no}. {item} {price}")',
  out: '1. Pen 10\n2. Notebook 25',
  steps: [['zip(a, b)', 'Pairs are made.'], ['enumerate(..., 1)', 'Numbering starts at 1.'], ['no, (item, price)', 'Everything arrives together.']],
  quiz: ['Loop over a list with numbers:', ['for', 'i, x', 'in', 'enumerate(items)', ':'], ['zip(items)', 'range']],
});

addLesson(33, 'toolbox', 140, {
  short: 'lambda', title: 'Özel Sıralama: sorted ve lambda',
  desc: '<p><code>sorted(liste, key=...)</code> neye göre sıralayacağını sorar.</p><p><strong>lambda</strong> adsız, tek satırlık küçük fonksiyondur: <code>lambda o: o[1]</code>.</p>',
  task: 'Oyuncuları puana göre büyükten küçüğe sırala ve isimleri yazdır.',
  hint: 'key olarak ikinci elemanı ver ve reverse=True ekle.',
  starter: 'oyuncular = [("Ada", 70), ("Can", 95), ("Ece", 85)]\n',
  solution: 'oyuncular = [("Ada", 70), ("Can", 95), ("Ece", 85)]\nfor ad, puan in sorted(oyuncular, key=lambda o: o[1], reverse=True):\n    print(ad)',
  out: 'Can\nEce\nAda',
  steps: [['lambda o: o[1]', 'Her kayıttan puanı alır.'], ['reverse=True', 'Büyükten küçüğe.'], ['Can, Ece, Ada', 'Skor tablosu hazır.']],
  quiz: ['İkinci elemana göre sırala:', ['sorted(', 'veri', ',', 'key=', 'lambda x: x[1]', ')'], ['by=', 'def']],
}, {
  short: 'lambda', title: 'Custom Sorting: sorted and lambda',
  desc: '<p><code>sorted(items, key=...)</code> asks what to sort by.</p><p>A <strong>lambda</strong> is a tiny nameless function: <code>lambda p: p[1]</code>.</p>',
  task: 'Sort players by score from high to low and print the names.',
  hint: 'Use the second item as key and add reverse=True.',
  starter: 'players = [("Ada", 70), ("Can", 95), ("Ece", 85)]\n',
  solution: 'players = [("Ada", 70), ("Can", 95), ("Ece", 85)]\nfor name, score in sorted(players, key=lambda p: p[1], reverse=True):\n    print(name)',
  steps: [['lambda p: p[1]', 'Takes the score of each record.'], ['reverse=True', 'High to low.'], ['Can, Ece, Ada', 'The leaderboard is ready.']],
  quiz: ['Sort by the second item:', ['sorted(', 'data', ',', 'key=', 'lambda x: x[1]', ')'], ['by=', 'def']],
});

addLesson(34, 'toolbox', 150, {
  short: 'JSON', title: 'Veri Paylaşımı: JSON',
  desc: '<p><strong>JSON</strong>, uygulamaların veri alışverişinde kullandığı yazı biçimidir.</p><p><code>json.loads()</code> yazıyı sözlüğe, <code>json.dumps()</code> sözlüğü yazıya çevirir.</p>',
  task: 'Gelen veriyi sözlüğe çevir, seviyeyi 1 artır ve yeni seviyeyi yazdır.',
  hint: 'json.loads ile çevir, sonra sözlükteki "seviye" değerini artır.',
  starter: 'import json\nveri = \'{"ad": "Ada", "seviye": 4}\'\n',
  solution: 'import json\nveri = \'{"ad": "Ada", "seviye": 4}\'\noyuncu = json.loads(veri)\noyuncu["seviye"] += 1\nprint(oyuncu["seviye"])',
  out: '5',
  steps: [['\'{"seviye": 4}\'', 'Bu henüz yalnızca yazı.'], ['json.loads(veri)', 'Artık bir sözlük.'], ['oyuncu["seviye"] += 1', 'Değer güncellendi.']],
  quiz: ['JSON yazısını sözlüğe çevir:', ['d', '=', 'json.loads(', 'metin', ')'], ['json.dumps(', 'dict.read(']],
}, {
  short: 'JSON', title: 'Sharing Data: JSON',
  desc: '<p><strong>JSON</strong> is the text format apps use to exchange data.</p><p><code>json.loads()</code> turns text into a dictionary and <code>json.dumps()</code> does the reverse.</p>',
  task: 'Turn the data into a dictionary, raise level by 1 and print it.',
  hint: 'Convert with json.loads, then increase the "level" value.',
  starter: 'import json\ndata = \'{"name": "Ada", "level": 4}\'\n',
  solution: 'import json\ndata = \'{"name": "Ada", "level": 4}\'\nplayer = json.loads(data)\nplayer["level"] += 1\nprint(player["level"])',
  steps: [['\'{"level": 4}\'', 'So far it is only text.'], ['json.loads(data)', 'Now it is a dictionary.'], ['player["level"] += 1', 'The value is updated.']],
  quiz: ['Turn JSON text into a dictionary:', ['d', '=', 'json.loads(', 'text', ')'], ['json.dumps(', 'dict.read(']],
});

addLesson(35, 'toolbox', 220, {
  short: 'Proje: Sepet', title: 'Mini Proje: Alışveriş Sepeti',
  desc: '<p>Öğrendiklerini birleştirme zamanı: liste, sözlük, döngü, fonksiyon ve koşul.</p><p>Sepetin toplamını hesaplayan bir fonksiyon yazacaksın. 100 ve üstü alışverişe <strong>10 indirim</strong> var.</p>',
  task: 'toplam(sepet) fonksiyonu fiyat × adet toplasın; toplam 100 veya üstüyse 10 düşsün. Sonucu yazdır.',
  hint: 'Biriktirme desenini kullan. İndirim kontrolü döngüden sonra gelir.',
  starter: 'sepet = [\n    {"ad": "Kitap", "fiyat": 40, "adet": 2},\n    {"ad": "Kalem", "fiyat": 10, "adet": 3},\n]\n\ndef toplam(sepet):\n    tutar = 0\n    return tutar\n\nprint(toplam(sepet))',
  solution: 'sepet = [\n    {"ad": "Kitap", "fiyat": 40, "adet": 2},\n    {"ad": "Kalem", "fiyat": 10, "adet": 3},\n]\n\ndef toplam(sepet):\n    tutar = 0\n    for urun in sepet:\n        tutar += urun["fiyat"] * urun["adet"]\n    if tutar >= 100:\n        tutar -= 10\n    return tutar\n\nprint(toplam(sepet))',
  out: '100',
  steps: [['40 × 2', 'Kitaplar: 80'], ['10 × 3', 'Kalemler: 30, toplam 110'], ['110 - 10', 'İndirimli toplam: 100']],
  quiz: ['Her ürünün tutarını ekle:', ['tutar', '+=', 'u["fiyat"]', '*', 'u["adet"]'], ['+', '=+']],
}, {
  short: 'Project: Cart', title: 'Mini Project: Shopping Cart',
  desc: '<p>Time to combine it all: lists, dictionaries, loops, functions and conditions.</p><p>Write a function that totals a cart. Orders of 100 or more get <strong>10 off</strong>.</p>',
  task: 'total(cart) should add price × count; subtract 10 if it reaches 100. Print the result.',
  hint: 'Use the accumulator pattern. The discount check comes after the loop.',
  starter: 'cart = [\n    {"name": "Book", "price": 40, "count": 2},\n    {"name": "Pen", "price": 10, "count": 3},\n]\n\ndef total(cart):\n    amount = 0\n    return amount\n\nprint(total(cart))',
  solution: 'cart = [\n    {"name": "Book", "price": 40, "count": 2},\n    {"name": "Pen", "price": 10, "count": 3},\n]\n\ndef total(cart):\n    amount = 0\n    for item in cart:\n        amount += item["price"] * item["count"]\n    if amount >= 100:\n        amount -= 10\n    return amount\n\nprint(total(cart))',
  steps: [['40 × 2', 'Books: 80'], ['10 × 3', 'Pens: 30, total 110'], ['110 - 10', 'Discounted total: 100']],
  quiz: ['Add the cost of each item:', ['amount', '+=', 'i["price"]', '*', 'i["count"]'], ['+', '=+']],
});

CHAPTERS.push({
  id: 'projects',
  title: 'Bölüm 5: Projeler',
  subtitle: 'Kullanıcıyla konuşan gerçek programlar',
  color: '#e77fa6',
  badge: 'Proje',
  en: { title: 'Part 5: Projects', subtitle: 'Real programs that talk to the user', badge: 'Project' },
});

addLesson(36, 'beginner', 70, {
  short: 'input()', title: 'Kullanıcıyla Konuş: input()',
  desc: '<p><code>input()</code> kullanıcıdan yazı ister ve onu geri verir.</p><p>Parantez içine soru yazabilirsin: <code>ad = input("Adın: ")</code>.</p>',
  task: '"Adın: " diye sor, cevabı ad değişkenine koy ve "Merhaba <ad>" yazdır.',
  hint: 'input() sonucunu bir değişkende sakla. Sonra print’e "Merhaba" ile değişkeni virgülle ver.',
  starter: 'ad = "?"\nprint("Merhaba", ad)',
  solution: 'ad = input("Adın: ")\nprint("Merhaba", ad)',
  out: 'Adın: Ada\nMerhaba Ada', inputs: ['Ada'],
  steps: [['input("Adın: ")', 'Soru ekrana gelir.'], ['Ada', 'Kullanıcı yazar.'], ['ad = "Ada"', 'Cevap değişkene girer.']],
  quiz: ['Kullanıcıdan adını al:', ['ad', '=', 'input(', '"Adın: "', ')'], ['print(', 'read(']],
}, {
  short: 'input()', title: 'Talk to the User: input()',
  desc: '<p><code>input()</code> asks the user for text and hands it back.</p><p>You can put a question inside: <code>name = input("Name: ")</code>.</p>',
  task: 'Ask "Name: ", store the answer in name and print "Hello <name>".',
  hint: 'Keep the result of input() in a variable. Then pass "Hello" and the variable to print, separated by a comma.',
  starter: 'name = "?"\nprint("Hello", name)',
  solution: 'name = input("Name: ")\nprint("Hello", name)',
  out: 'Name: Ada\nHello Ada', inputs: ['Ada'],
  steps: [['input("Name: ")', 'The question appears.'], ['Ada', 'The user types.'], ['name = "Ada"', 'The answer is stored.']],
  quiz: ['Ask the user for a name:', ['name', '=', 'input(', '"Name: "', ')'], ['print(', 'read(']],
});

addLesson(37, 'projects', 200, {
  short: 'Hesap Makinesi', title: 'Proje: Hesap Makinesi',
  desc: '<p>İki sayı ve bir işlem iste. İşleme göre sonucu hesapla.</p><p><code>input()</code> her zaman yazı verir; hesap için <code>int()</code> gerekir.</p>',
  task: '"Sayı 1: ", "Sayı 2: " ve "İşlem: " sor. +, - ve * işlemlerinden uygun sonucu yazdır.',
  hint: 'Sayıları int(input(...)) ile al. İşlemi if / elif / else ile seç.',
  starter: 'a = int(input("Sayı 1: "))\nb = int(input("Sayı 2: "))\nislem = input("İşlem: ")\n# sonucu yazdır\n',
  solution: 'a = int(input("Sayı 1: "))\nb = int(input("Sayı 2: "))\nislem = input("İşlem: ")\nif islem == "+":\n    print(a + b)\nelif islem == "-":\n    print(a - b)\nelse:\n    print(a * b)',
  out: 'Sayı 1: 6\nSayı 2: 7\nİşlem: *\n42', inputs: ['6', '7', '*'],
  steps: [['int(input(...))', 'Sayılar alınır.'], ['islem == "+"', 'İşlem seçilir.'], ['print(sonuç)', 'Cevap gösterilir.']],
  quiz: ['Kullanıcıdan sayı al:', ['a', '=', 'int(', 'input(', '"Sayı: "', '))'], ['str(', 'read(']],
}, {
  short: 'Calculator', title: 'Project: Calculator',
  desc: '<p>Ask for two numbers and an operation, then calculate the result.</p><p><code>input()</code> always returns text; math needs <code>int()</code>.</p>',
  task: 'Ask "Number 1: ", "Number 2: " and "Operation: ". Print the result for +, - or *.',
  hint: 'Read numbers with int(input(...)). Choose with if / elif / else.',
  starter: 'a = int(input("Number 1: "))\nb = int(input("Number 2: "))\nop = input("Operation: ")\n# print the result\n',
  solution: 'a = int(input("Number 1: "))\nb = int(input("Number 2: "))\nop = input("Operation: ")\nif op == "+":\n    print(a + b)\nelif op == "-":\n    print(a - b)\nelse:\n    print(a * b)',
  out: 'Number 1: 6\nNumber 2: 7\nOperation: *\n42', inputs: ['6', '7', '*'],
  steps: [['int(input(...))', 'Numbers are read.'], ['op == "+"', 'The operation is chosen.'], ['print(result)', 'The answer is shown.']],
  quiz: ['Read a number from the user:', ['a', '=', 'int(', 'input(', '"Number: "', '))'], ['str(', 'read(']],
});

addLesson(38, 'projects', 220, {
  short: 'Tahmin Oyunu', title: 'Proje: Sayı Tahmin Oyunu',
  desc: '<p>Gizli sayıyı bulana kadar soran bir oyun yap.</p><p><code>while True:</code> sonsuz döner; doğru tahminde <code>break</code> ile çıkarsın.</p>',
  task: 'Her tahminde "Daha büyük" ya da "Daha küçük" de. Bilince "Bildin! Deneme: <sayı>" yazdır.',
  hint: 'Döngü içinde tahmini al, sayacı artır ve üç durumu kontrol et.',
  starter: 'gizli = 7\ndeneme = 0\n# oyunu yaz\n',
  solution: 'gizli = 7\ndeneme = 0\nwhile True:\n    tahmin = int(input("Tahmin: "))\n    deneme += 1\n    if tahmin < gizli:\n        print("Daha büyük")\n    elif tahmin > gizli:\n        print("Daha küçük")\n    else:\n        print(f"Bildin! Deneme: {deneme}")\n        break',
  out: 'Tahmin: 3\nDaha büyük\nTahmin: 9\nDaha küçük\nTahmin: 7\nBildin! Deneme: 3', inputs: ['3', '9', '7'],
  steps: [['tahmin = 3', 'Daha büyük'], ['tahmin = 9', 'Daha küçük'], ['tahmin = 7', 'Bildin! Döngü biter.']],
  quiz: ['Sonsuz döngü başlat:', ['while', 'True', ':'], ['for', 'False']],
}, {
  short: 'Guessing Game', title: 'Project: Number Guessing Game',
  desc: '<p>Build a game that asks until the secret number is found.</p><p><code>while True:</code> loops forever; leave with <code>break</code> on a correct guess.</p>',
  task: 'Say "Higher" or "Lower" after each guess. When found, print "Correct! Tries: <number>".',
  hint: 'Inside the loop read the guess, raise the counter and check three cases.',
  starter: 'secret = 7\ntries = 0\n# write the game\n',
  solution: 'secret = 7\ntries = 0\nwhile True:\n    guess = int(input("Guess: "))\n    tries += 1\n    if guess < secret:\n        print("Higher")\n    elif guess > secret:\n        print("Lower")\n    else:\n        print(f"Correct! Tries: {tries}")\n        break',
  out: 'Guess: 3\nHigher\nGuess: 9\nLower\nGuess: 7\nCorrect! Tries: 3', inputs: ['3', '9', '7'],
  steps: [['guess = 3', 'Higher'], ['guess = 9', 'Lower'], ['guess = 7', 'Correct! The loop ends.']],
  quiz: ['Start an endless loop:', ['while', 'True', ':'], ['for', 'False']],
});

addLesson(39, 'projects', 240, {
  short: 'Yapılacaklar', title: 'Proje: Yapılacaklar Listesi',
  desc: '<p>Kullanıcı <code>bitti</code> yazana kadar görev topla.</p><p>Sonra görevleri numaralı olarak göster.</p>',
  task: '"Görev: " diye sor ve listeye ekle. "bitti" gelince listeyi "1. görev" biçiminde yazdır.',
  hint: 'while True içinde önce "bitti" kontrolü yap. Yazdırırken enumerate kullan.',
  starter: 'gorevler = []\n# görevleri topla ve yazdır\n',
  solution: 'gorevler = []\nwhile True:\n    gorev = input("Görev: ")\n    if gorev == "bitti":\n        break\n    gorevler.append(gorev)\nfor no, g in enumerate(gorevler, 1):\n    print(f"{no}. {g}")',
  out: 'Görev: ödev yap\nGörev: kitap oku\nGörev: bitti\n1. ödev yap\n2. kitap oku', inputs: ['ödev yap', 'kitap oku', 'bitti'],
  steps: [['input("Görev: ")', 'Görev alınır.'], ['append(gorev)', 'Listeye eklenir.'], ['enumerate', 'Numaralı yazdırılır.']],
  quiz: ['Görevi listeye ekle:', ['gorevler', '.append(', 'gorev', ')'], ['.add(', 'push']],
}, {
  short: 'To-Do List', title: 'Project: To-Do List',
  desc: '<p>Collect tasks until the user types <code>done</code>.</p><p>Then show them as a numbered list.</p>',
  task: 'Ask "Task: " and add each to a list. On "done", print them as "1. task".',
  hint: 'Inside while True check for "done" first. Use enumerate to print.',
  starter: 'tasks = []\n# collect and print the tasks\n',
  solution: 'tasks = []\nwhile True:\n    task = input("Task: ")\n    if task == "done":\n        break\n    tasks.append(task)\nfor no, item in enumerate(tasks, 1):\n    print(f"{no}. {item}")',
  out: 'Task: homework\nTask: read\nTask: done\n1. homework\n2. read', inputs: ['homework', 'read', 'done'],
  steps: [['input("Task: ")', 'A task is read.'], ['append(task)', 'It joins the list.'], ['enumerate', 'Printed with numbers.']],
  quiz: ['Add the task to the list:', ['tasks', '.append(', 'task', ')'], ['.add(', 'push']],
});
