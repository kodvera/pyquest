// Mevcut derslerin detaylı anlatımı (guide) ve kavram soruları (checks).
// guide blokları: "metin", { h }, { code, inputs }, { tip }, { warn }, { list }, { sum }.
// checks: [soru, [seçenekler], doğru seçeneğin sırası, açıklama].
function addGuide(id, tr, en) {
  const lesson = LESSONS.find((item) => item.id === id);
  Object.assign(lesson, tr);
  lesson.en = { ...lesson.en, ...en };
}

addGuide(1, {
  guide: [
    { h: "Program nedir?" },
    "Program, bilgisayara sırayla verilen komutlar listesidir. Python bu komutları **yukarıdan aşağıya**, satır satır çalıştırır.",
    "`print()` bir **fonksiyondur**: parantezin içine verdiğin değeri ekrana yazar. Yazıyı tırnak içine almalısın; tırnaksız kelimeleri Python bir isim (değişken) sanır.",
    { code: 'print("Merhaba")\nprint("Python öğreniyorum")\nprint(7)' },
    "Sayıları tırnaksız yazabilirsin. Virgülle birden fazla değer verirsen aralarına boşluk koyar:",
    { code: 'print("Yaşım:", 12)\nprint("A", "B", "C")' },
    { warn: "`Print` ile `print` aynı değildir. Python büyük-küçük harfe duyarlıdır." },
    { tip: "Tek tırnak `'...'` ve çift tırnak `\"...\"` aynı işi yapar. Birini seç ve hep onu kullan." },
    { sum: ["`print()` ekrana yazar.", "Metinler tırnak içinde yazılır.", "Kod yukarıdan aşağıya çalışır."] },
  ],
  checks: [
    ["Hangisi ekrana Selam yazar?", ["print(\"Selam\")", "print(Selam)", "Print(\"Selam\")", "echo \"Selam\""], 0, "Metin tırnak içinde olmalı ve `print` küçük harfle yazılmalı."],
    ["`print(\"A\", \"B\")` ne yazar?", ["A B", "AB", "A,B", "\"A\" \"B\""], 0, "Virgülle verilen değerlerin arasına `print` bir boşluk koyar."],
  ],
}, {
  guide: [
    { h: "What is a program?" },
    "A program is a list of instructions for the computer. Python runs them **from top to bottom**, one line at a time.",
    "`print()` is a **function**: it shows whatever you put inside the parentheses. Text must be in quotes; without quotes Python thinks the word is a name (a variable).",
    { code: 'print("Hello")\nprint("I am learning Python")\nprint(7)' },
    "Numbers need no quotes. If you pass several values separated by commas, print puts a space between them:",
    { code: 'print("Age:", 12)\nprint("A", "B", "C")' },
    { warn: "`Print` is not the same as `print`. Python is case sensitive." },
    { tip: "Single quotes `'...'` and double quotes `\"...\"` do the same job. Pick one and stay consistent." },
    { sum: ["`print()` writes to the screen.", "Text goes inside quotes.", "Code runs from top to bottom."] },
  ],
  checks: [
    ["Which one prints Hi?", ["print(\"Hi\")", "print(Hi)", "Print(\"Hi\")", "echo \"Hi\""], 0, "Text must be in quotes and `print` is lowercase."],
    ["What does `print(\"A\", \"B\")` show?", ["A B", "AB", "A,B", "\"A\" \"B\""], 0, "print puts a space between comma-separated values."],
  ],
});

addGuide(16, {
  guide: [
    "Yorumlar kodu okuyan **insanlar** içindir. Python `#` işaretinden satır sonuna kadar her şeyi görmezden gelir.",
    { code: '# Bu satır çalışmaz\nprint("Bu çalışır")  # satır sonu yorumu' },
    { h: "İyi yorum nasıl yazılır?" },
    { list: ["Kodun **ne** yaptığını değil, **neden** yaptığını anlat.", "Kısa tut, kodla birlikte güncelle.", "Denemek için bir satırı geçici olarak yoruma alabilirsin."] },
    { tip: "Çok satırlı açıklamalar için her satırın başına `#` koy. Editörlerde bunun kısayolu genelde Ctrl+/ tuşudur." },
    { sum: ["`#` sonrası çalışmaz.", "Yorum, kodu anlaşılır kılar.", "Satırı yoruma almak hızlı bir test yöntemidir."] },
  ],
  checks: [
    ["`x = 5  # puan` satırında Python neyi çalıştırır?", ["Yalnızca x = 5", "Tüm satırı", "Hiçbirini", "Yalnızca # puan"], 0, "`#` işaretinden sonrası yorumdur, öncesi normal koddur."],
    ["İyi bir yorum genelde neyi anlatır?", ["Kodun neden böyle yazıldığını", "Her satırın tekrarını", "Değişkenlerin harflerini", "Hiçbir şeyi"], 0, "Kod ne yaptığını zaten gösterir; yorum niyeti ve nedeni açıklar."],
  ],
}, {
  guide: [
    "Comments are for **people** reading the code. Python ignores everything from `#` to the end of the line.",
    { code: '# This line does not run\nprint("This runs")  # end-of-line comment' },
    { h: "Writing good comments" },
    { list: ["Explain **why**, not just **what**.", "Keep it short and update it with the code.", "You can comment out a line temporarily to test something."] },
    { tip: "For several lines, start each one with `#`. Most editors use Ctrl+/ as a shortcut." },
    { sum: ["Nothing after `#` runs.", "Comments make code easier to understand.", "Commenting out a line is a quick way to test."] },
  ],
  checks: [
    ["In `x = 5  # score`, what does Python run?", ["Only x = 5", "The whole line", "Nothing", "Only # score"], 0, "Everything after `#` is a comment; the part before it is normal code."],
    ["What does a good comment usually explain?", ["Why the code is written this way", "Each line again", "The letters of the variables", "Nothing"], 0, "The code already shows what it does; a comment explains the intent."],
  ],
});

addGuide(2, {
  guide: [
    { h: "Atama: =" },
    "`=` işareti matematikteki eşitlik değildir; **sağdaki değeri soldaki isme bağlar**. Bir değişkenin değerini istediğin zaman değiştirebilirsin.",
    { code: 'puan = 10\nprint(puan)\npuan = puan + 5\nprint(puan)' },
    { h: "İsimlendirme kuralları" },
    { list: ["Harf veya `_` ile başlar, rakamla başlayamaz.", "Boşluk içeremez: `oyuncu_adi` yaz, `oyuncu adi` değil.", "Python’da kelimeleri alt çizgiyle ayırmak gelenektir (snake_case).", "`print`, `if`, `for` gibi özel kelimeler isim olamaz."] },
    { code: 'oyuncu_adi = "Ada"\ncan = 3\nprint(oyuncu_adi, can)' },
    { warn: "Tanımlanmamış bir değişkeni kullanırsan `NameError` alırsın. Önce ata, sonra kullan." },
    { sum: ["Değişken, bir değere verilen addır.", "`=` atama yapar.", "Anlamlı isimler kodu okunur kılar."] },
  ],
  checks: [
    ["Hangisi geçerli bir değişken adı?", ["toplam_puan", "2puan", "toplam puan", "for"], 0, "Rakamla başlamaz, boşluk içermez ve özel kelime değildir."],
    ["`x = 3` sonra `x = x + 2` çalışınca x kaç olur?", ["5", "3", "2", "Hata verir"], 0, "Sağ taraf önce hesaplanır (3 + 2), sonuç tekrar x’e atanır."],
  ],
}, {
  guide: [
    { h: "Assignment: =" },
    "The `=` sign is not mathematical equality; it **binds the value on the right to the name on the left**. You can change a variable’s value at any time.",
    { code: 'score = 10\nprint(score)\nscore = score + 5\nprint(score)' },
    { h: "Naming rules" },
    { list: ["Start with a letter or `_`, never a digit.", "No spaces: write `player_name`, not `player name`.", "Python joins words with underscores (snake_case).", "Keywords such as `print`, `if`, `for` cannot be names."] },
    { code: 'player_name = "Ada"\nlives = 3\nprint(player_name, lives)' },
    { warn: "Using a variable before assigning it raises `NameError`. Assign first, then use." },
    { sum: ["A variable is a name for a value.", "`=` assigns.", "Meaningful names make code readable."] },
  ],
  checks: [
    ["Which is a valid variable name?", ["total_score", "2score", "total score", "for"], 0, "It does not start with a digit, has no spaces and is not a keyword."],
    ["After `x = 3` and `x = x + 2`, what is x?", ["5", "3", "2", "Error"], 0, "The right side is evaluated first (3 + 2) and stored back in x."],
  ],
});

addGuide(3, {
  guide: [
    "Her değerin bir **türü** vardır. Tür, o değerle neler yapabileceğini belirler: sayıları toplarsın, metinleri birleştirirsin.",
    { code: 'print(type("Kod"))\nprint(type(42))\nprint(type(3.5))\nprint(type(True))' },
    { h: "Dört temel tür" },
    { list: ["`str`: metin, tırnak içinde.", "`int`: tam sayı, ondalık noktası yok.", "`float`: ondalıklı sayı; ayraç olarak **nokta** kullanılır.", "`bool`: `True` veya `False`, büyük harfle başlar."] },
    { code: 'print(7 / 2)\nprint(7 + 2)\nprint("7" + "2")' },
    { warn: "`/` bölmesinin sonucu her zaman `float` olur: `6 / 2` sonucu `3.0`’dır." },
    { sum: ["`type()` bir değerin türünü verir.", "`\"5\"` metin, `5` sayıdır.", "Mantıksal değerler `True` ve `False`’tur."] },
  ],
  checks: [
    ["`3.0` hangi türdendir?", ["float", "int", "str", "bool"], 0, "Ondalık noktası olan sayılar `float` türündendir."],
    ["`\"10\"` ile `10` aynı şey midir?", ["Hayır; biri metin, biri sayı", "Evet, ikisi de sayı", "Evet, ikisi de metin", "Python ayırt edemez"], 0, "Tırnak içindeki her şey metindir (`str`)."],
  ],
}, {
  guide: [
    "Every value has a **type**. The type decides what you can do with it: you add numbers and join text.",
    { code: 'print(type("Code"))\nprint(type(42))\nprint(type(3.5))\nprint(type(True))' },
    { h: "The four basic types" },
    { list: ["`str`: text, inside quotes.", "`int`: whole number, no decimal point.", "`float`: decimal number, written with a **dot**.", "`bool`: `True` or `False`, capitalised."] },
    { code: 'print(7 / 2)\nprint(7 + 2)\nprint("7" + "2")' },
    { warn: "`/` always gives a `float`: `6 / 2` is `3.0`." },
    { sum: ["`type()` tells you the type.", "`\"5\"` is text, `5` is a number.", "Booleans are `True` and `False`."] },
  ],
  checks: [
    ["What type is `3.0`?", ["float", "int", "str", "bool"], 0, "Numbers with a decimal point are `float`."],
    ["Are `\"10\"` and `10` the same?", ["No; one is text, one is a number", "Yes, both are numbers", "Yes, both are text", "Python cannot tell"], 0, "Anything in quotes is text (`str`)."],
  ],
});

addGuide(18, {
  guide: [
    "Bazen bir türü diğerine çevirmen gerekir. Örneğin klavyeden gelen her şey metindir; hesap yapmak için sayıya çevirmelisin.",
    { code: 'yas = "12"\nprint(int(yas) + 1)\nprint(str(5) + " elma")\nprint(float("2.5") * 2)' },
    { h: "Dönüşüm fonksiyonları" },
    { list: ["`int(x)`: tam sayıya çevirir. `int(3.9)` ondalığı **atar**, sonuç 3’tür.", "`float(x)`: ondalıklı sayıya çevirir.", "`str(x)`: metne çevirir.", "`bool(x)`: 0 ve boş metin `False`, diğerleri `True` olur."] },
    { code: 'print(int(3.9))\nprint(round(3.9))\nprint(bool(0), bool("a"))' },
    { warn: "`int(\"merhaba\")` `ValueError` verir: yalnızca rakamlardan oluşan metin sayıya çevrilebilir." },
    { sum: ["Metin + sayı doğrudan toplanamaz.", "`int()`, `float()`, `str()` dönüştürür.", "`int()` yuvarlamaz, keser."] },
  ],
  checks: [
    ["`int(\"4\") + 1` sonucu nedir?", ["5", "41", "\"5\"", "Hata"], 0, "`int(\"4\")` sayıya döner, sonra 1 eklenir."],
    ["`int(2.8)` kaçtır?", ["2", "3", "2.8", "Hata"], 0, "`int()` ondalık kısmı atar, yuvarlama yapmaz."],
  ],
}, {
  guide: [
    "Sometimes you must turn one type into another. Everything typed on the keyboard is text, so you convert it before doing math.",
    { code: 'age = "12"\nprint(int(age) + 1)\nprint(str(5) + " apples")\nprint(float("2.5") * 2)' },
    { h: "Conversion functions" },
    { list: ["`int(x)`: to a whole number. `int(3.9)` **drops** the decimals, giving 3.", "`float(x)`: to a decimal number.", "`str(x)`: to text.", "`bool(x)`: 0 and empty text are `False`; everything else is `True`."] },
    { code: 'print(int(3.9))\nprint(round(3.9))\nprint(bool(0), bool("a"))' },
    { warn: "`int(\"hello\")` raises `ValueError`: only text made of digits can become a number." },
    { sum: ["Text + number cannot be added directly.", "`int()`, `float()`, `str()` convert.", "`int()` truncates, it does not round."] },
  ],
  checks: [
    ["What is `int(\"4\") + 1`?", ["5", "41", "\"5\"", "Error"], 0, "`int(\"4\")` becomes a number, then 1 is added."],
    ["What is `int(2.8)`?", ["2", "3", "2.8", "Error"], 0, "`int()` drops the decimal part; it does not round."],
  ],
});

addGuide(36, {
  guide: [
    "`input()` programı durdurur, kullanıcının yazıp Enter’a basmasını bekler ve yazılanı **metin** olarak döndürür.",
    { code: 'ad = input("Adın ne? ")\nprint("Tanıştığımıza memnun oldum,", ad)', inputs: ["Ada"] },
    { h: "Sayı almak" },
    "Gelen değer her zaman `str` olduğu için hesap yapmadan önce çevir:",
    { code: 'yas = int(input("Yaşın: "))\nprint("Seneye", yas + 1, "olacaksın")', inputs: ["12"] },
    { tip: "Sorunun sonuna bir boşluk koy (`\"Adın: \"`), böylece cevap yapışık görünmez." },
    { warn: "Kullanıcı sayı yerine harf yazarsa `int()` hata verir. Bunu ileride `try` ile yakalamayı öğreneceksin." },
    { sum: ["`input()` her zaman metin döndürür.", "Sayı için `int(input())` kullan.", "Parantez içindeki yazı soruyu gösterir."] },
  ],
  checks: [
    ["`x = input()` sonrası x’in türü nedir?", ["str", "int", "float", "Kullanıcıya göre değişir"], 0, "`input()` her zaman metin döndürür, sayı yazılsa bile."],
    ["Kullanıcıdan alınan sayıya 1 eklemek için hangisi doğru?", ["int(input()) + 1", "input() + 1", "input(int) + 1", "str(input()) + 1"], 0, "Önce metni `int()` ile sayıya çevirmek gerekir."],
  ],
}, {
  guide: [
    "`input()` pauses the program, waits for the user to type and press Enter, and returns what was typed as **text**.",
    { code: 'name = input("What is your name? ")\nprint("Nice to meet you,", name)', inputs: ["Ada"] },
    { h: "Reading numbers" },
    "The result is always a `str`, so convert it before doing math:",
    { code: 'age = int(input("Your age: "))\nprint("Next year you will be", age + 1)', inputs: ["12"] },
    { tip: "End the question with a space (`\"Name: \"`) so the answer does not stick to it." },
    { warn: "If the user types letters instead of a number, `int()` fails. You will learn to catch this with `try` later." },
    { sum: ["`input()` always returns text.", "Use `int(input())` for numbers.", "The text in parentheses is the prompt."] },
  ],
  checks: [
    ["After `x = input()`, what is the type of x?", ["str", "int", "float", "Depends on the user"], 0, "`input()` always returns text, even when digits are typed."],
    ["Which correctly adds 1 to a number typed by the user?", ["int(input()) + 1", "input() + 1", "input(int) + 1", "str(input()) + 1"], 0, "Convert the text with `int()` first."],
  ],
});

addGuide(4, {
  guide: [
    "Python’daki aritmetik operatörler: `+`, `-`, `*`, `/`, ayrıca `//` (tam bölme), `%` (kalan) ve `**` (üs).",
    { code: 'print(17 // 5)\nprint(17 % 5)\nprint(2 ** 10)\nprint(17 / 5)' },
    { h: "İşlem önceliği" },
    "Matematikteki gibi: önce `**`, sonra `* / // %`, en son `+ -`. Parantez her zaman önce hesaplanır.",
    { code: 'print(2 + 3 * 4)\nprint((2 + 3) * 4)' },
    { h: "% neden önemli?" },
    { list: ["Çift/tek kontrolü: `sayi % 2 == 0`.", "Bir sayının son basamağı: `sayi % 10`.", "Döngüde her 3 adımda bir iş yapmak: `i % 3 == 0`."] },
    { tip: "`x += 5`, `x = x + 5` ile aynıdır. `-=`, `*=`, `/=` de vardır." },
    { sum: ["`//` tam bölüm, `%` kalan verir.", "`**` üs alır.", "Şüphedeysen parantez kullan."] },
  ],
  checks: [
    ["`10 % 4` kaçtır?", ["2", "2.5", "4", "0"], 0, "10’un içinde 2 tane 4 var (8), kalan 2."],
    ["`2 + 3 * 2` sonucu nedir?", ["8", "10", "12", "7"], 0, "Çarpma önce yapılır: 3 * 2 = 6, sonra 2 + 6 = 8."],
  ],
}, {
  guide: [
    "Python’s arithmetic operators are `+`, `-`, `*`, `/`, plus `//` (floor division), `%` (remainder) and `**` (power).",
    { code: 'print(17 // 5)\nprint(17 % 5)\nprint(2 ** 10)\nprint(17 / 5)' },
    { h: "Operator precedence" },
    "Like in math: `**` first, then `* / // %`, then `+ -`. Parentheses always come first.",
    { code: 'print(2 + 3 * 4)\nprint((2 + 3) * 4)' },
    { h: "Why % matters" },
    { list: ["Even/odd check: `number % 2 == 0`.", "Last digit of a number: `number % 10`.", "Doing something every 3rd step: `i % 3 == 0`."] },
    { tip: "`x += 5` means `x = x + 5`. There are also `-=`, `*=` and `/=`." },
    { sum: ["`//` gives the quotient, `%` the remainder.", "`**` is power.", "When in doubt, use parentheses."] },
  ],
  checks: [
    ["What is `10 % 4`?", ["2", "2.5", "4", "0"], 0, "4 fits into 10 twice (8), leaving 2."],
    ["What is `2 + 3 * 2`?", ["8", "10", "12", "7"], 0, "Multiplication first: 3 * 2 = 6, then 2 + 6 = 8."],
  ],
});

addGuide(5, {
  guide: [
    "f-string, metnin içine değişken ve hatta hesap yerleştirmenin en okunur yoludur. Tırnaktan önce `f` yaz, değerleri `{}` içine koy.",
    { code: 'ad = "Ada"\nyas = 12\nprint(f"{ad} {yas} yaşında")\nprint(f"Seneye {yas + 1} olacak")' },
    { h: "Sayı biçimlendirme" },
    "Süslü parantezin içinde `:` ile biçim verebilirsin:",
    { code: 'pi = 3.14159\nprint(f"{pi:.2f}")\nprint(f"{1234567:,}")\nprint(f"[{7:>3}]")' },
    { list: ["`:.2f` virgülden sonra 2 basamak.", "`:,` binlik ayraç.", "`:>3` 3 karakterlik alana sağa yaslar."] },
    { warn: "`f` harfini unutursan `{ad}` olduğu gibi ekrana çıkar." },
    { sum: ["`f\"...{değer}...\"` biçimi.", "`{}` içinde hesap yapılabilir.", "`:` sonrası biçim belirtir."] },
  ],
  checks: [
    ["`x = 3` iken `f\"{x * 2}\"` ne üretir?", ["6", "x * 2", "{x * 2}", "33"], 0, "Süslü parantez içindeki ifade hesaplanır."],
    ["`f\"{2.5:.2f}\"` ne üretir?", ["2.50", "2.5", "3", "2"], 0, "`.2f` her zaman iki ondalık basamak gösterir."],
  ],
}, {
  guide: [
    "f-strings are the most readable way to put variables, even calculations, inside text. Put `f` before the quote and values inside `{}`.",
    { code: 'name = "Ada"\nage = 12\nprint(f"{name} is {age}")\nprint(f"Next year: {age + 1}")' },
    { h: "Formatting numbers" },
    "Inside the braces, add a format after `:`:",
    { code: 'pi = 3.14159\nprint(f"{pi:.2f}")\nprint(f"{1234567:,}")\nprint(f"[{7:>3}]")' },
    { list: ["`:.2f` two digits after the point.", "`:,` thousands separator.", "`:>3` right-align in 3 characters."] },
    { warn: "Forget the `f` and `{name}` is printed literally." },
    { sum: ["The form is `f\"...{value}...\"`.", "You can calculate inside `{}`.", "A format comes after `:`."] },
  ],
  checks: [
    ["With `x = 3`, what does `f\"{x * 2}\"` produce?", ["6", "x * 2", "{x * 2}", "33"], 0, "The expression inside braces is evaluated."],
    ["What does `f\"{2.5:.2f}\"` produce?", ["2.50", "2.5", "3", "2"], 0, "`.2f` always shows two decimal places."],
  ],
});

addGuide(17, {
  guide: [
    "Metinler (`str`) birçok hazır **metotla** gelir. Metot, bir değerin üzerinde nokta ile çağrılan fonksiyondur: `metin.upper()`.",
    { code: 'ad = "  Ada Lovelace "\nprint(ad.strip())\nprint(ad.upper())\nprint(ad.lower())\nprint(len(ad))' },
    { h: "Metinler değişmez" },
    "Metotlar orijinal metni değiştirmez, **yeni** bir metin döndürür. Sonucu kullanmak için bir değişkene ata:",
    { code: 'kelime = "python"\nkelime.upper()\nprint(kelime)\nkelime = kelime.upper()\nprint(kelime)' },
    { list: ["`.title()` her kelimenin ilk harfini büyütür.", "`.replace(a, b)` a yerine b koyar.", "`.count(x)` x’in kaç kez geçtiğini sayar."] },
    { sum: ["Metot = değer.metot()", "Metinler değişmez; sonucu ata.", "`len()` uzunluğu verir."] },
  ],
  checks: [
    ["`s = \"hi\"; s.upper()` sonrası s nedir?", ["\"hi\"", "\"HI\"", "None", "Hata"], 0, "Metinler değişmez; `upper()` yeni metin döndürür ama atanmadı."],
    ["`len(\"kod\")` kaçtır?", ["3", "2", "4", "\"kod\""], 0, "Üç karakter var."],
  ],
}, {
  guide: [
    "Strings (`str`) come with many built-in **methods**. A method is a function called on a value with a dot: `text.upper()`.",
    { code: 'name = "  Ada Lovelace "\nprint(name.strip())\nprint(name.upper())\nprint(name.lower())\nprint(len(name))' },
    { h: "Strings are immutable" },
    "Methods do not change the original; they return a **new** string. Assign the result to keep it:",
    { code: 'word = "python"\nword.upper()\nprint(word)\nword = word.upper()\nprint(word)' },
    { list: ["`.title()` capitalises every word.", "`.replace(a, b)` puts b in place of a.", "`.count(x)` counts how often x appears."] },
    { sum: ["Method = value.method()", "Strings are immutable; assign the result.", "`len()` gives the length."] },
  ],
  checks: [
    ["After `s = \"hi\"; s.upper()`, what is s?", ["\"hi\"", "\"HI\"", "None", "Error"], 0, "Strings are immutable; `upper()` returns a new string that was not assigned."],
    ["What is `len(\"code\")`?", ["4", "3", "5", "\"code\""], 0, "There are four characters."],
  ],
});

addGuide(6, {
  guide: [
    "Koşul ifadeleri programın karar vermesini sağlar. Koşul `True` ise altındaki **girintili blok** çalışır.",
    { h: "Karşılaştırma operatörleri" },
    { list: ["`==` eşit mi, `!=` eşit değil mi.", "`<`, `>`, `<=`, `>=` büyüklük karşılaştırması.", "Sonuç her zaman `True` veya `False`’tur."] },
    { code: 'puan = 72\nif puan >= 85:\n    print("Pekiyi")\nelif puan >= 70:\n    print("İyi")\nelse:\n    print("Çalışmaya devam")' },
    "Python koşulları **yukarıdan aşağıya** dener ve ilk doğru olanı çalıştırır; diğerlerine bakmaz. Bu yüzden en dar koşulu önce yaz.",
    { warn: "`=` atama, `==` karşılaştırmadır. `if x = 5:` yazmak `SyntaxError` verir." },
    { tip: "Girinti Python’da zorunludur. Aynı bloktaki satırlar aynı miktar (4 boşluk) içeride olmalı." },
    { sum: ["`if` / `elif` / `else` sırası.", "Yalnızca ilk doğru dal çalışır.", "Blok, girintiyle belirlenir."] },
  ],
  checks: [
    ["`x = 10` iken hangisi yazdırılır?\n`if x > 5: print(\"A\")` / `elif x > 8: print(\"B\")`", ["Yalnızca A", "Yalnızca B", "A ve B", "Hiçbiri"], 0, "İlk doğru dal çalışır, sonra `elif` atlanır."],
    ["Eşitlik kontrolü için hangisi kullanılır?", ["==", "=", "===", ":="], 0, "Python’da eşitlik `==` ile kontrol edilir."],
  ],
}, {
  guide: [
    "Conditions let a program make decisions. If the condition is `True`, the **indented block** under it runs.",
    { h: "Comparison operators" },
    { list: ["`==` equal, `!=` not equal.", "`<`, `>`, `<=`, `>=` compare sizes.", "The result is always `True` or `False`."] },
    { code: 'grade = 72\nif grade >= 85:\n    print("Excellent")\nelif grade >= 70:\n    print("Good")\nelse:\n    print("Keep practising")' },
    "Python tries the conditions **top to bottom** and runs only the first true one. Put the narrowest condition first.",
    { warn: "`=` assigns, `==` compares. `if x = 5:` is a `SyntaxError`." },
    { tip: "Indentation is required in Python. Lines in the same block must be indented the same (4 spaces)." },
    { sum: ["The order is `if` / `elif` / `else`.", "Only the first true branch runs.", "Indentation defines the block."] },
  ],
  checks: [
    ["With `x = 10`, what prints?\n`if x > 5: print(\"A\")` / `elif x > 8: print(\"B\")`", ["Only A", "Only B", "A and B", "Nothing"], 0, "The first true branch runs; the `elif` is skipped."],
    ["Which checks equality?", ["==", "=", "===", ":="], 0, "Python checks equality with `==`."],
  ],
});

addGuide(19, {
  guide: [
    "Birden fazla koşulu birleştirmek için mantıksal operatörler kullanılır.",
    { list: ["`a and b`: ikisi de doğruysa `True`.", "`a or b`: en az biri doğruysa `True`.", "`not a`: sonucu tersine çevirir."] },
    { code: 'yas = 15\nbilet = True\nprint(yas >= 12 and bilet)\nprint(yas < 10 or bilet)\nprint(not bilet)' },
    { h: "Aralık kontrolü" },
    "Python’da karşılaştırmaları zincirleyebilirsin; bu, `and` ile yazmaktan daha okunurdur:",
    { code: 'sicaklik = 22\nprint(18 <= sicaklik <= 26)' },
    { tip: "`and` ilk yanlışı görünce durur, `or` ilk doğruyu görünce durur. Buna kısa devre denir." },
    { sum: ["`and` hepsini, `or` birini ister.", "`not` tersine çevirir.", "`a <= x <= b` aralık kontrolüdür."] },
  ],
  checks: [
    ["`True and False` sonucu nedir?", ["False", "True", "None", "Hata"], 0, "`and` için iki tarafın da doğru olması gerekir."],
    ["`not (5 > 3)` sonucu nedir?", ["False", "True", "5", "3"], 0, "5 > 3 doğru, `not` bunu yanlışa çevirir."],
  ],
}, {
  guide: [
    "Logical operators combine several conditions.",
    { list: ["`a and b`: `True` if both are true.", "`a or b`: `True` if at least one is true.", "`not a`: flips the result."] },
    { code: 'age = 15\nticket = True\nprint(age >= 12 and ticket)\nprint(age < 10 or ticket)\nprint(not ticket)' },
    { h: "Range checks" },
    "Python lets you chain comparisons, which reads better than using `and`:",
    { code: 'temp = 22\nprint(18 <= temp <= 26)' },
    { tip: "`and` stops at the first false value, `or` at the first true one. This is called short-circuiting." },
    { sum: ["`and` needs all, `or` needs one.", "`not` flips.", "`a <= x <= b` checks a range."] },
  ],
  checks: [
    ["What is `True and False`?", ["False", "True", "None", "Error"], 0, "`and` needs both sides to be true."],
    ["What is `not (5 > 3)`?", ["False", "True", "5", "3"], 0, "5 > 3 is true; `not` makes it false."],
  ],
});

addGuide(7, {
  guide: [
    "`for` döngüsü bir **dizinin** her elemanı için bloğu bir kez çalıştırır. Dizi bir liste, metin ya da `range()` olabilir.",
    { code: 'for harf in "kod":\n    print(harf)\nfor meyve in ["elma", "armut"]:\n    print(meyve)' },
    { h: "range() üç biçimde" },
    { list: ["`range(5)` → 0, 1, 2, 3, 4", "`range(2, 6)` → 2, 3, 4, 5", "`range(0, 10, 3)` → 0, 3, 6, 9 (adım 3)"] },
    { code: 'for i in range(10, 0, -3):\n    print(i)' },
    { warn: "Bitiş değeri **dahil değildir**. 1’den 10’a kadar saymak için `range(1, 11)` yaz." },
    { tip: "Döngü değişkeninin adını anlamlı seç: sayı için `i`, öğrenci için `ogrenci` gibi." },
    { sum: ["`for x in dizi:` her eleman için çalışır.", "`range(başla, bitir, adım)`.", "Bitiş dahil değildir."] },
  ],
  checks: [
    ["`list(range(1, 4))` nedir?", ["[1, 2, 3]", "[1, 2, 3, 4]", "[0, 1, 2, 3]", "[4]"], 0, "Başlangıç dahil, bitiş hariçtir."],
    ["`for c in \"ab\": print(c)` kaç satır yazar?", ["2", "1", "3", "0"], 0, "Metindeki her karakter için bir tur döner."],
  ],
}, {
  guide: [
    "A `for` loop runs its block once for each item of a **sequence**: a list, a string or a `range()`.",
    { code: 'for letter in "code":\n    print(letter)\nfor fruit in ["apple", "pear"]:\n    print(fruit)' },
    { h: "range() in three forms" },
    { list: ["`range(5)` → 0, 1, 2, 3, 4", "`range(2, 6)` → 2, 3, 4, 5", "`range(0, 10, 3)` → 0, 3, 6, 9 (step 3)"] },
    { code: 'for i in range(10, 0, -3):\n    print(i)' },
    { warn: "The end value is **not included**. To count 1 to 10 write `range(1, 11)`." },
    { tip: "Name the loop variable meaningfully: `i` for a number, `student` for a student." },
    { sum: ["`for x in sequence:` runs per item.", "`range(start, stop, step)`.", "The stop value is excluded."] },
  ],
  checks: [
    ["What is `list(range(1, 4))`?", ["[1, 2, 3]", "[1, 2, 3, 4]", "[0, 1, 2, 3]", "[4]"], 0, "Start included, stop excluded."],
    ["How many lines does `for c in \"ab\": print(c)` print?", ["2", "1", "3", "0"], 0, "One round per character."],
  ],
});

addGuide(20, {
  guide: [
    "Biriktirme deseni, programlamanın en sık kullanılan kalıplarındandır: döngüden önce bir başlangıç değeri, döngü içinde güncelleme, döngüden sonra sonuç.",
    { code: 'toplam = 0\nadet = 0\nfor n in range(10, 41, 10):\n    toplam += n\n    adet += 1\nprint(toplam)\nprint(toplam / adet)' },
    { h: "Başka biriktirmeler" },
    { list: ["Sayaç: `adet = 0`, koşul doğruysa `adet += 1`.", "En büyük: `en_buyuk = 0` ile başla (sayılar negatif değilse), daha büyüğü görünce güncelle.", "Metin: `sonuc = \"\"`, her turda ekle."] },
    { code: 'en_buyuk = 0\nfor i in range(1, 8):\n    kalan = i * 7 % 10\n    if kalan > en_buyuk:\n        en_buyuk = kalan\nprint(en_buyuk)' },
    { tip: "Python’da bunların hazırları da var: `sum()`, `max()`, `min()`. Ama mantığını bilmek seni güçlü kılar." },
    { sum: ["Başlat → döngüde güncelle → sonucu kullan.", "Toplam, sayaç, en büyük hep bu desendir."] },
  ],
  checks: [
    ["Toplam bulmak için değişken döngüden önce neye eşitlenir?", ["0", "1", "Boş metin", "None"], 0, "Toplama işleminde etkisiz eleman 0’dır."],
    ["Biriktirici döngü **içinde** sıfırlanırsa ne olur?", ["Her turda sıfırlanır, sonuç yanlış olur", "Daha hızlı çalışır", "Hiçbir şey değişmez", "Hata verir"], 0, "Başlangıç değeri döngüden önce bir kez verilmelidir."],
  ],
}, {
  guide: [
    "The accumulator pattern is one of the most common in programming: a starting value before the loop, an update inside it, a result after it.",
    { code: 'total = 0\ncount = 0\nfor n in range(10, 41, 10):\n    total += n\n    count += 1\nprint(total)\nprint(total / count)' },
    { h: "Other accumulators" },
    { list: ["Counter: `count = 0`, then `count += 1` when a condition holds.", "Maximum: start with `best = 0` (for non-negative numbers), update when you see a bigger one.", "Text: `result = \"\"`, add to it every round."] },
    { code: 'biggest = 0\nfor i in range(1, 8):\n    rest = i * 7 % 10\n    if rest > biggest:\n        biggest = rest\nprint(biggest)' },
    { tip: "Python has built-ins for these: `sum()`, `max()`, `min()`. Knowing the logic still makes you stronger." },
    { sum: ["Start → update in the loop → use the result.", "Totals, counters and maximums all follow this pattern."] },
  ],
  checks: [
    ["For a sum, what is the variable set to before the loop?", ["0", "1", "Empty text", "None"], 0, "0 is the neutral value for addition."],
    ["What happens if the accumulator is reset **inside** the loop?", ["It resets every round and the result is wrong", "It runs faster", "Nothing changes", "An error"], 0, "The start value must be set once, before the loop."],
  ],
});

addGuide(8, {
  guide: [
    "`while`, koşul doğru olduğu sürece döner. Kaç tur döneceğini önceden bilmediğinde kullanılır: kullanıcı doğru cevabı verene kadar, para bitene kadar…",
    { code: 'para = 100\nhafta = 0\nwhile para > 0:\n    para -= 30\n    hafta += 1\nprint(hafta, "haftada bitti")' },
    { h: "for mu while mı?" },
    { list: ["Belirli sayıda tur veya bir listeyi gezmek → `for`.", "Bir koşul değişene kadar → `while`."] },
    { warn: "Koşulu değiştiren bir satır yoksa döngü **sonsuza kadar** döner. PyQuest 5 saniye sonra durdurur; gerçek programlar durmaz." },
    { code: 'n = 1\nwhile n < 100:\n    n *= 2\nprint(n)' },
    { sum: ["`while koşul:` koşul doğruyken döner.", "Koşulu değiştirmeyi unutma.", "Tur sayısı belli değilse `while`."] },
  ],
  checks: [
    ["`while` döngüsü ne zaman durur?", ["Koşul False olduğunda", "10 turdan sonra", "Hiç durmaz", "İlk turda"], 0, "Her turdan önce koşul kontrol edilir; yanlışsa döngü biter."],
    ["`x = 5` ve `while x > 0: x -= 2` kaç tur döner?", ["3", "2", "5", "Sonsuz"], 0, "5 → 3 → 1 → -1: üç tur."],
  ],
}, {
  guide: [
    "`while` loops as long as its condition is true. Use it when you do not know the number of rounds in advance: until the user answers correctly, until the money runs out…",
    { code: 'money = 100\nweeks = 0\nwhile money > 0:\n    money -= 30\n    weeks += 1\nprint("Gone after", weeks, "weeks")' },
    { h: "for or while?" },
    { list: ["A fixed number of rounds or walking a list → `for`.", "Until a condition changes → `while`."] },
    { warn: "Without a line that changes the condition the loop runs **forever**. PyQuest stops it after 5 seconds; real programs do not." },
    { code: 'n = 1\nwhile n < 100:\n    n *= 2\nprint(n)' },
    { sum: ["`while condition:` loops while true.", "Remember to change the condition.", "Unknown number of rounds → `while`."] },
  ],
  checks: [
    ["When does a `while` loop stop?", ["When the condition becomes False", "After 10 rounds", "Never", "After the first round"], 0, "The condition is checked before every round."],
    ["With `x = 5` and `while x > 0: x -= 2`, how many rounds?", ["3", "2", "5", "Infinite"], 0, "5 → 3 → 1 → -1: three rounds."],
  ],
});

addGuide(21, {
  guide: [
    "`break` ve `continue` döngünün akışını değiştirir.",
    { list: ["`break`: döngüyü **hemen bitirir**, döngüden sonraki satıra geçer.", "`continue`: bu turun kalanını atlar, **sonraki tura** geçer."] },
    { code: 'for sayi in [3, 8, -1, 5]:\n    if sayi < 0:\n        print("Negatif bulundu, duruyorum")\n        break\n    print(sayi)' },
    { code: 'for i in range(1, 8):\n    if i % 2 == 0:\n        continue\n    print(i)' },
    { tip: "Arama yaparken aradığını bulduğun anda `break` ile çıkmak gereksiz turları önler." },
    { warn: "`break` yalnızca **içinde bulunduğu** döngüyü bitirir; iç içe döngülerde dıştakini etkilemez." },
    { sum: ["`break` = dur.", "`continue` = bu turu atla.", "İkisi de genelde bir `if` içinde kullanılır."] },
  ],
  checks: [
    ["`continue` ne yapar?", ["Bu turun kalanını atlar", "Döngüyü bitirir", "Programı kapatır", "Döngüyü baştan başlatır"], 0, "Sonraki turla devam eder."],
    ["İç içe iki döngüde iç döngüdeki `break` neyi bitirir?", ["Yalnızca iç döngüyü", "İki döngüyü de", "Programı", "Dış döngüyü"], 0, "`break` sadece en yakın döngüyü etkiler."],
  ],
}, {
  guide: [
    "`break` and `continue` change the flow of a loop.",
    { list: ["`break`: **ends** the loop immediately and continues after it.", "`continue`: skips the rest of this round and goes to the **next** one."] },
    { code: 'for number in [3, 8, -1, 5]:\n    if number < 0:\n        print("Found a negative, stopping")\n        break\n    print(number)' },
    { code: 'for i in range(1, 8):\n    if i % 2 == 0:\n        continue\n    print(i)' },
    { tip: "When searching, `break` as soon as you find the item to avoid useless rounds." },
    { warn: "`break` only ends the loop it is **inside**; in nested loops the outer one keeps going." },
    { sum: ["`break` = stop.", "`continue` = skip this round.", "Both usually sit inside an `if`."] },
  ],
  checks: [
    ["What does `continue` do?", ["Skips the rest of this round", "Ends the loop", "Closes the program", "Restarts the loop"], 0, "It moves on to the next round."],
    ["In two nested loops, what does `break` in the inner loop end?", ["Only the inner loop", "Both loops", "The program", "The outer loop"], 0, "`break` affects only the closest loop."],
  ],
});

addGuide(9, {
  guide: [
    "Liste, sıralı ve **değiştirilebilir** bir koleksiyondur. Köşeli parantezle yazılır ve farklı türleri bir arada tutabilir.",
    { code: 'liste = ["Ada", 12, True]\nprint(liste[0])\nprint(liste[-1])\nliste[1] = 13\nprint(liste)' },
    { h: "Sık kullanılan işlemler" },
    { list: ["`liste.append(x)` sona ekler.", "`len(liste)` eleman sayısını verir.", "`x in liste` eleman var mı diye bakar.", "Negatif indeks sondan sayar: `-1` son eleman."] },
    { code: 'alisveris = []\nalisveris.append("süt")\nalisveris.append("ekmek")\nprint(len(alisveris), "süt" in alisveris)' },
    { warn: "Olmayan bir indekse ulaşmak `IndexError` verir. 3 elemanlı listenin son indeksi 2’dir." },
    { sum: ["İndeks 0’dan başlar.", "Listeler değiştirilebilir.", "`append`, `len`, `in` temel araçlardır."] },
  ],
  checks: [
    ["`x = [5, 6, 7]` için `x[-1]` nedir?", ["7", "5", "6", "Hata"], 0, "Negatif indeks sondan sayar."],
    ["`x = [1, 2]` iken `x[2]` ne olur?", ["IndexError", "2", "None", "0"], 0, "İki elemanlı listede geçerli indeksler 0 ve 1’dir."],
  ],
}, {
  guide: [
    "A list is an ordered, **mutable** collection. It uses square brackets and can mix types.",
    { code: 'items = ["Ada", 12, True]\nprint(items[0])\nprint(items[-1])\nitems[1] = 13\nprint(items)' },
    { h: "Everyday operations" },
    { list: ["`items.append(x)` adds to the end.", "`len(items)` counts the items.", "`x in items` checks membership.", "Negative indexes count from the end: `-1` is the last item."] },
    { code: 'shopping = []\nshopping.append("milk")\nshopping.append("bread")\nprint(len(shopping), "milk" in shopping)' },
    { warn: "Reading an index that does not exist raises `IndexError`. The last index of a 3-item list is 2." },
    { sum: ["Indexes start at 0.", "Lists are mutable.", "`append`, `len`, `in` are the basics."] },
  ],
  checks: [
    ["For `x = [5, 6, 7]`, what is `x[-1]`?", ["7", "5", "6", "Error"], 0, "Negative indexes count from the end."],
    ["With `x = [1, 2]`, what does `x[2]` do?", ["IndexError", "2", "None", "0"], 0, "Valid indexes for two items are 0 and 1."],
  ],
});

addGuide(22, {
  guide: [
    "Dilimleme `liste[başla:bitir:adım]` biçimindedir ve **yeni bir liste** döndürür. Aynısı metinlerde de çalışır.",
    { code: 'x = [10, 20, 30, 40, 50]\nprint(x[1:4])\nprint(x[:2])\nprint(x[3:])\nprint(x[::2])\nprint(x[::-1])' },
    { list: ["Başlangıç yazılmazsa 0 kabul edilir.", "Bitiş yazılmazsa sona kadar gider.", "Adım `-1` ise ters çevirir."] },
    { code: 'kelime = "python"\nprint(kelime[:3])\nprint(kelime[::-1])' },
    { tip: "`x[:]` listenin bir kopyasını üretir; ileride bunun neden önemli olduğunu göreceksin." },
    { sum: ["`[başla:bitir]` bitiş hariç.", "`[::-1]` ters çevirir.", "Dilim her zaman yeni liste verir."] },
  ],
  checks: [
    ["`\"merhaba\"[1:3]` nedir?", ["\"er\"", "\"me\"", "\"erh\"", "\"m\""], 0, "1 ve 2. indeksler alınır; 3 dahil değildir."],
    ["`[1, 2, 3][::-1]` nedir?", ["[3, 2, 1]", "[1, 2, 3]", "[3]", "Hata"], 0, "Adım -1 listeyi tersten okur."],
  ],
}, {
  guide: [
    "Slicing uses `items[start:stop:step]` and returns a **new list**. It works on strings too.",
    { code: 'x = [10, 20, 30, 40, 50]\nprint(x[1:4])\nprint(x[:2])\nprint(x[3:])\nprint(x[::2])\nprint(x[::-1])' },
    { list: ["Missing start means 0.", "Missing stop means up to the end.", "A step of `-1` reverses."] },
    { code: 'word = "python"\nprint(word[:3])\nprint(word[::-1])' },
    { tip: "`x[:]` makes a copy of the list; you will see later why that matters." },
    { sum: ["`[start:stop]` excludes stop.", "`[::-1]` reverses.", "A slice is always a new list."] },
  ],
  checks: [
    ["What is `\"hello\"[1:3]`?", ["\"el\"", "\"he\"", "\"ell\"", "\"h\""], 0, "Indexes 1 and 2 are taken; 3 is excluded."],
    ["What is `[1, 2, 3][::-1]`?", ["[3, 2, 1]", "[1, 2, 3]", "[3]", "Error"], 0, "A step of -1 reads backwards."],
  ],
});

addGuide(23, {
  guide: [
    "Listeleri yönetmek için en çok kullanılan metotlar:",
    { list: ["`.sort()` listeyi **yerinde** sıralar ve `None` döndürür.", "`sorted(liste)` sıralanmış **yeni** liste döndürür.", "`.remove(x)` ilk x’i siler.", "`.reverse()` ters çevirir."] },
    { code: 'puanlar = [40, 90, 10]\nyeni = sorted(puanlar)\nprint(puanlar, yeni)\npuanlar.sort(reverse=True)\nprint(puanlar)' },
    { warn: "`liste = liste.sort()` yazarsan liste `None` olur. `sort()` sonucu döndürmez, listeyi değiştirir." },
    { code: 'harfler = ["b", "a", "b"]\nharfler.remove("b")\nprint(harfler)\nprint("z" in harfler)' },
    { tip: "Olmayan bir elemanı `remove` etmek `ValueError` verir; önce `in` ile kontrol et." },
    { sum: ["`sort()` yerinde, `sorted()` yeni liste.", "`remove` ilk eşleşeni siler.", "`in` üyelik kontrolüdür."] },
  ],
  checks: [
    ["`x = [3, 1]; y = x.sort()` sonrası y nedir?", ["None", "[1, 3]", "[3, 1]", "Hata"], 0, "`sort()` listeyi yerinde değiştirir ve `None` döndürür."],
    ["`[1, 2, 1].remove(1)` sonrası liste?", ["[2, 1]", "[2]", "[1, 2]", "[1, 1]"], 0, "Yalnızca ilk eşleşen eleman silinir."],
  ],
}, {
  guide: [
    "The most used methods for managing lists:",
    { list: ["`.sort()` sorts **in place** and returns `None`.", "`sorted(items)` returns a **new** sorted list.", "`.remove(x)` deletes the first x.", "`.reverse()` reverses."] },
    { code: 'scores = [40, 90, 10]\nnew = sorted(scores)\nprint(scores, new)\nscores.sort(reverse=True)\nprint(scores)' },
    { warn: "`items = items.sort()` sets items to `None`. `sort()` changes the list instead of returning it." },
    { code: 'letters = ["b", "a", "b"]\nletters.remove("b")\nprint(letters)\nprint("z" in letters)' },
    { tip: "Removing a missing item raises `ValueError`; check with `in` first." },
    { sum: ["`sort()` in place, `sorted()` new list.", "`remove` deletes the first match.", "`in` checks membership."] },
  ],
  checks: [
    ["After `x = [3, 1]; y = x.sort()`, what is y?", ["None", "[1, 3]", "[3, 1]", "Error"], 0, "`sort()` sorts in place and returns `None`."],
    ["After `[1, 2, 1].remove(1)` the list is?", ["[2, 1]", "[2]", "[1, 2]", "[1, 1]"], 0, "Only the first match is removed."],
  ],
});

addGuide(10, {
  guide: [
    "Sözlük (`dict`) değerleri **anahtarlarla** saklar. Bir telefon rehberi gibi: isimle (anahtar) numaraya (değer) ulaşırsın.",
    { code: 'ogrenci = {"ad": "Ece", "sinif": 6}\nprint(ogrenci["ad"])\nogrenci["sinif"] = 7\nogrenci["okul"] = "Atatürk"\nprint(ogrenci)' },
    { h: "Önemli kurallar" },
    { list: ["Anahtarlar benzersizdir; aynı anahtara yeniden atama eskisinin üzerine yazar.", "Anahtar genelde metin veya sayıdır.", "`anahtar in sozluk` anahtar var mı diye bakar.", "`len()` anahtar sayısını verir."] },
    { warn: "Olmayan anahtarı `[]` ile okumak `KeyError` verir. Güvenli okuma için `sozluk.get(anahtar, varsayılan)` kullan." },
    { code: 'fiyat = {"elma": 10}\nprint(fiyat.get("armut", 0))\nprint("elma" in fiyat)' },
    { sum: ["`{anahtar: değer}` biçimi.", "Değere `sozluk[anahtar]` ile ulaşılır.", "`get()` hata vermeden okur."] },
  ],
  checks: [
    ["`d = {\"a\": 1}` için `d[\"b\"]` ne olur?", ["KeyError", "None", "0", "\"b\""], 0, "Olmayan anahtarı `[]` ile okumak hata verir."],
    ["`d.get(\"b\", 5)` ne döndürür (b yoksa)?", ["5", "None", "KeyError", "\"b\""], 0, "`get` anahtar yoksa ikinci argümanı döndürür."],
  ],
}, {
  guide: [
    "A dictionary (`dict`) stores values by **key**, like a phone book: you look up a name (key) to get a number (value).",
    { code: 'student = {"name": "Ece", "grade": 6}\nprint(student["name"])\nstudent["grade"] = 7\nstudent["school"] = "Central"\nprint(student)' },
    { h: "Key rules" },
    { list: ["Keys are unique; assigning to an existing key overwrites it.", "Keys are usually text or numbers.", "`key in d` checks if a key exists.", "`len()` counts the keys."] },
    { warn: "Reading a missing key with `[]` raises `KeyError`. Use `d.get(key, default)` to read safely." },
    { code: 'price = {"apple": 10}\nprint(price.get("pear", 0))\nprint("apple" in price)' },
    { sum: ["The form is `{key: value}`.", "Read with `d[key]`.", "`get()` reads without errors."] },
  ],
  checks: [
    ["With `d = {\"a\": 1}`, what does `d[\"b\"]` do?", ["KeyError", "None", "0", "\"b\""], 0, "Reading a missing key with `[]` fails."],
    ["What does `d.get(\"b\", 5)` return if b is missing?", ["5", "None", "KeyError", "\"b\""], 0, "`get` returns the second argument when the key is missing."],
  ],
});

addGuide(24, {
  guide: [
    "Bir sözlükte üç şekilde gezinebilirsin:",
    { list: ["`for k in d:` veya `d.keys()` → anahtarlar", "`d.values()` → değerler", "`d.items()` → (anahtar, değer) çiftleri"] },
    { code: 'stok = {"kalem": 12, "silgi": 0, "defter": 5}\nfor urun, adet in stok.items():\n    if adet == 0:\n        print(urun, "tükendi")\nprint(sum(stok.values()))' },
    "`for urun, adet in ...` satırında çift, iki değişkene **açılır** (unpacking).",
    { tip: "Python 3.7’den beri sözlükler ekleme sırasını korur; döngü elemanları eklediğin sırayla verir." },
    { warn: "Döngü içinde sözlüğe eleman ekleyip silmek hata verir. Değiştireceksen önce bir kopya üzerinde gez." },
    { sum: ["`items()` anahtar ve değeri birlikte verir.", "`values()` ile toplam ve ortalama kolaydır."] },
  ],
  checks: [
    ["`{\"a\": 1, \"b\": 2}.values()` hangi değerleri verir?", ["1 ve 2", "a ve b", "(a, 1) ve (b, 2)", "Hiçbiri"], 0, "`values()` yalnızca değerleri verir."],
    ["`for k, v in d.items()` satırında k nedir?", ["Anahtar", "Değer", "Sıra numarası", "Sözlük"], 0, "Her çiftin ilki anahtar, ikincisi değerdir."],
  ],
}, {
  guide: [
    "You can walk a dictionary in three ways:",
    { list: ["`for k in d:` or `d.keys()` → keys", "`d.values()` → values", "`d.items()` → (key, value) pairs"] },
    { code: 'stock = {"pen": 12, "eraser": 0, "notebook": 5}\nfor item, count in stock.items():\n    if count == 0:\n        print(item, "is sold out")\nprint(sum(stock.values()))' },
    "In `for item, count in ...` each pair is **unpacked** into two variables.",
    { tip: "Since Python 3.7 dictionaries keep insertion order; loops give items in the order you added them." },
    { warn: "Adding or deleting keys while looping over a dict raises an error. Loop over a copy if you need to change it." },
    { sum: ["`items()` gives key and value together.", "`values()` makes totals and averages easy."] },
  ],
  checks: [
    ["Which values does `{\"a\": 1, \"b\": 2}.values()` give?", ["1 and 2", "a and b", "(a, 1) and (b, 2)", "None"], 0, "`values()` gives only the values."],
    ["In `for k, v in d.items()`, what is k?", ["The key", "The value", "The position", "The dictionary"], 0, "The first of each pair is the key."],
  ],
});

addGuide(25, {
  guide: [
    "Tuple, liste gibi sıralıdır ama **değiştirilemez** (immutable). Değişmemesi gereken veriler için güvenli bir kaptır: koordinat, RGB rengi, tarih.",
    { code: 'nokta = (3, 4)\nprint(nokta[0])\nx, y = nokta\nprint(x * y)' },
    { h: "Neden tuple?" },
    { list: ["Yanlışlıkla değiştirilemez.", "Sözlük anahtarı olabilir (liste olamaz).", "Bazı hazır komutlar iki sonucu birden tuple olarak verir (ör. `divmod`: bölüm ve kalan)."] },
    { code: 'sonuc = divmod(17, 5)\nprint(sonuc)\nbolum, kalan = sonuc\nprint(bolum, kalan)' },
    { warn: "Tek elemanlı tuple için virgül şarttır: `(5,)`. `(5)` sadece bir sayıdır." },
    { tip: "Değer takası tek satırda: `a, b = b, a`." },
    { sum: ["Tuple = değiştirilemeyen liste.", "Açma (unpacking): `x, y = nokta`.", "Birden fazla değeri bir arada taşır."] },
  ],
  checks: [
    ["`t = (1, 2); t[0] = 5` ne olur?", ["TypeError", "t (5, 2) olur", "t (1, 2, 5) olur", "Hiçbir şey"], 0, "Tuple değiştirilemez."],
    ["`a, b = 1, 2` sonrası `a, b = b, a` çalışınca a nedir?", ["2", "1", "(1, 2)", "Hata"], 0, "Sağ taraf önce tuple olarak hazırlanır, sonra açılır: değerler yer değiştirir."],
  ],
}, {
  guide: [
    "A tuple is ordered like a list but **immutable**. It is a safe container for data that should not change: coordinates, RGB colours, dates.",
    { code: 'point = (3, 4)\nprint(point[0])\nx, y = point\nprint(x * y)' },
    { h: "Why tuples?" },
    { list: ["They cannot be changed by accident.", "They can be dictionary keys (lists cannot).", "Some built-ins hand back two results as a tuple (e.g. `divmod`: quotient and remainder)."] },
    { code: 'result = divmod(17, 5)\nprint(result)\nquotient, rest = result\nprint(quotient, rest)' },
    { warn: "A one-item tuple needs a comma: `(5,)`. `(5)` is just a number." },
    { tip: "Swap values in one line: `a, b = b, a`." },
    { sum: ["Tuple = an unchangeable list.", "Unpacking: `x, y = point`.", "Carries several values together."] },
  ],
  checks: [
    ["What happens with `t = (1, 2); t[0] = 5`?", ["TypeError", "t becomes (5, 2)", "t becomes (1, 2, 5)", "Nothing"], 0, "Tuples cannot be changed."],
    ["After `a, b = 1, 2` and `a, b = b, a`, what is a?", ["2", "1", "(1, 2)", "Error"], 0, "The right side is built as a tuple first, then unpacked: the values swap."],
  ],
});

addGuide(26, {
  guide: [
    "Küme (`set`) sırasız bir koleksiyondur ve her değerden **yalnızca bir tane** tutar. Üyelik kontrolü (`in`) listelere göre çok daha hızlıdır.",
    { code: 'etiketler = {"python", "kod", "python"}\nprint(len(etiketler))\netiketler.add("oyun")\nprint("kod" in etiketler)' },
    { h: "Küme işlemleri" },
    { code: 'a = {1, 2, 3}\nb = {2, 3, 4}\nprint(sorted(a | b))\nprint(sorted(a & b))\nprint(sorted(a - b))' },
    { list: ["`|` birleşim: ikisinde de olanların hepsi.", "`&` kesişim: ortak olanlar.", "`-` fark: a’da olup b’de olmayanlar."] },
    { warn: "Boş küme `{}` ile değil `set()` ile oluşturulur; `{}` boş sözlüktür." },
    { sum: ["Küme tekrarı otomatik siler.", "Sırası yoktur, indekslenemez.", "Birleşim, kesişim, fark kolaydır."] },
  ],
  checks: [
    ["`len({1, 1, 2})` kaçtır?", ["2", "3", "1", "Hata"], 0, "Kümede tekrar eden değer bir kez tutulur."],
    ["Boş küme nasıl oluşturulur?", ["set()", "{}", "[]", "()"], 0, "`{}` boş sözlük üretir."],
  ],
}, {
  guide: [
    "A `set` is an unordered collection that keeps **only one** of each value. Membership checks (`in`) are much faster than with lists.",
    { code: 'tags = {"python", "code", "python"}\nprint(len(tags))\ntags.add("game")\nprint("code" in tags)' },
    { h: "Set operations" },
    { code: 'a = {1, 2, 3}\nb = {2, 3, 4}\nprint(sorted(a | b))\nprint(sorted(a & b))\nprint(sorted(a - b))' },
    { list: ["`|` union: everything in either.", "`&` intersection: what they share.", "`-` difference: in a but not in b."] },
    { warn: "Create an empty set with `set()`, not `{}`; `{}` is an empty dictionary." },
    { sum: ["Sets drop duplicates automatically.", "No order, no indexing.", "Union, intersection and difference are easy."] },
  ],
  checks: [
    ["What is `len({1, 1, 2})`?", ["2", "3", "1", "Error"], 0, "A repeated value is stored once."],
    ["How do you create an empty set?", ["set()", "{}", "[]", "()"], 0, "`{}` makes an empty dictionary."],
  ],
});

addGuide(11, {
  guide: [
    "Fonksiyon, bir işi paketleyip ona isim verdiğin yeniden kullanılabilir koddur. Aynı kodu kopyalamak yerine bir kez yazar, istediğin kadar çağırırsın.",
    { code: 'def kare(x):\n    return x * x\n\nprint(kare(4))\nprint(kare(9) + kare(1))' },
    { h: "Parametre, argüman, return" },
    { list: ["**Parametre**: tanımdaki isim (`x`).", "**Argüman**: çağırırken verilen değer (`4`).", "**return**: sonucu çağırana geri verir ve fonksiyonu bitirir."] },
    { h: "print ile return farkı" },
    { code: 'def yaz(x):\n    print(x * 2)\n\ndef dondur(x):\n    return x * 2\n\nsonuc1 = yaz(5)\nsonuc2 = dondur(5)\nprint(sonuc1, sonuc2)' },
    "`print` sadece ekrana yazar; değer geri gelmez (`None`). `return` ise sonucu başka hesaplarda kullanmanı sağlar.",
    { warn: "`return` sonrasındaki satırlar çalışmaz." },
    { sum: ["`def ad(parametre):` tanımlar.", "`return` değer döndürür.", "return yoksa fonksiyon `None` döndürür."] },
  ],
  checks: [
    ["`return` olmayan bir fonksiyon ne döndürür?", ["None", "0", "Boş metin", "Hata verir"], 0, "Python otomatik olarak `None` döndürür."],
    ["`def f(a): ...` tanımındaki `a` nedir?", ["Parametre", "Argüman", "Dönüş değeri", "Modül"], 0, "Tanımdaki isimlere parametre, çağrıdaki değerlere argüman denir."],
  ],
}, {
  guide: [
    "A function packages a job under a name so you can reuse it. Instead of copying code, you write it once and call it as often as you like.",
    { code: 'def square(x):\n    return x * x\n\nprint(square(4))\nprint(square(9) + square(1))' },
    { h: "Parameter, argument, return" },
    { list: ["**Parameter**: the name in the definition (`x`).", "**Argument**: the value given in the call (`4`).", "**return**: hands the result back and ends the function."] },
    { h: "print versus return" },
    { code: 'def show(x):\n    print(x * 2)\n\ndef give(x):\n    return x * 2\n\nresult1 = show(5)\nresult2 = give(5)\nprint(result1, result2)' },
    "`print` only writes to the screen; nothing comes back (`None`). `return` lets you use the result in further calculations.",
    { warn: "Lines after `return` never run." },
    { sum: ["`def name(parameter):` defines.", "`return` gives back a value.", "Without return a function returns `None`."] },
  ],
  checks: [
    ["What does a function without `return` return?", ["None", "0", "Empty text", "An error"], 0, "Python returns `None` automatically."],
    ["In `def f(a): ...`, what is `a`?", ["A parameter", "An argument", "The return value", "A module"], 0, "Names in the definition are parameters; values in the call are arguments."],
  ],
});

addGuide(27, {
  guide: [
    "Parametreye varsayılan değer verirsen, çağıran o değeri göndermek zorunda kalmaz. Ayrıca argümanları **isimle** de verebilirsin.",
    { code: 'def indirim(fiyat, oran=10):\n    return fiyat - fiyat * oran / 100\n\nprint(indirim(200))\nprint(indirim(200, 25))\nprint(indirim(oran=50, fiyat=80))' },
    { list: ["Varsayılanlı parametreler, varsayılansızlardan **sonra** gelmelidir.", "İsimli argümanlar sırayı önemsiz kılar ve kodu okunur yapar."] },
    { warn: "Varsayılan değer olarak liste gibi değiştirilebilir bir şey verme (`def f(x=[])`). Liste tüm çağrılarda **paylaşılır**. Yerine `x=None` kullan ve içeride yeni liste oluştur." },
    { code: 'def ekle(oge, liste=None):\n    if liste is None:\n        liste = []\n    liste.append(oge)\n    return liste\n\nprint(ekle(1))\nprint(ekle(2))' },
    { sum: ["`param=değer` varsayılan verir.", "İsimli argüman: `f(oran=5)`.", "Değiştirilebilir varsayılandan kaçın."] },
  ],
  checks: [
    ["Hangi tanım hatalıdır?", ["def f(a=1, b):", "def f(a, b=1):", "def f(a=1, b=2):", "def f(a, b):"], 0, "Varsayılansız parametre, varsayılanlıdan sonra gelemez."],
    ["`def f(x=[])` neden tehlikelidir?", ["Aynı liste tüm çağrılarda paylaşılır", "Liste varsayılan olamaz", "Daha yavaştır", "Hata verir"], 0, "Varsayılan değer fonksiyon tanımlanırken bir kez oluşturulur."],
  ],
}, {
  guide: [
    "Give a parameter a default value and callers can leave it out. You can also pass arguments **by name**.",
    { code: 'def discount(price, rate=10):\n    return price - price * rate / 100\n\nprint(discount(200))\nprint(discount(200, 25))\nprint(discount(rate=50, price=80))' },
    { list: ["Parameters with defaults must come **after** those without.", "Keyword arguments make order irrelevant and code readable."] },
    { warn: "Never use a mutable default such as a list (`def f(x=[])`). The list is **shared** across calls. Use `x=None` and create a new list inside." },
    { code: 'def add(item, items=None):\n    if items is None:\n        items = []\n    items.append(item)\n    return items\n\nprint(add(1))\nprint(add(2))' },
    { sum: ["`param=value` sets a default.", "Keyword argument: `f(rate=5)`.", "Avoid mutable defaults."] },
  ],
  checks: [
    ["Which definition is invalid?", ["def f(a=1, b):", "def f(a, b=1):", "def f(a=1, b=2):", "def f(a, b):"], 0, "A parameter without a default cannot follow one with a default."],
    ["Why is `def f(x=[])` dangerous?", ["The same list is shared by all calls", "Lists cannot be defaults", "It is slower", "It raises an error"], 0, "The default is created once, when the function is defined."],
  ],
});
