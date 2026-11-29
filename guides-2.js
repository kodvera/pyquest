// Mevcut derslerin detaylı anlatımı, ikinci kısım (hata yönetimi, üreteçler, OOP, alet çantası, projeler).
addGuide(12, {
  guide: [
    "Hata (exception), program çalışırken oluşan beklenmedik bir durumdur. Yakalanmazsa program durur. `try` / `except` ile hatayı yakalayıp programı ayakta tutarsın.",
    { code: 'try:\n    sayi = int("abc")\nexcept ValueError:\n    print("Bu bir sayı değil")\nprint("Program devam ediyor")' },
    { h: "Belirli hatayı yakala" },
    "Sadece beklediğin hatayı yakala. Çıplak `except:` tüm hataları, hatta yazım yanlışlarını da yutar ve sorunu gizler.",
    { code: 'for deger in ["10", "0", "x"]:\n    try:\n        print(100 / int(deger))\n    except ZeroDivisionError:\n        print("Sıfıra bölünemez")\n    except ValueError:\n        print("Geçersiz sayı")' },
    { list: ["`ValueError`: değer uygun değil.", "`ZeroDivisionError`: sıfıra bölme.", "`KeyError`, `IndexError`: olmayan anahtar/indeks.", "`TypeError`: yanlış türle işlem."] },
    { sum: ["Riskli kod `try` içine.", "Beklenen hata türünü yakala.", "Program hatadan sonra devam eder."] },
  ],
  checks: [
    ["`int(\"x\")` hangi hatayı verir?", ["ValueError", "TypeError", "KeyError", "ZeroDivisionError"], 0, "Değer sayıya çevrilecek biçimde değil."],
    ["Çıplak `except:` neden önerilmez?", ["Beklenmeyen hataları da gizler", "Yavaştır", "Python’da yoktur", "Sadece bir kez çalışır"], 0, "Yazım hatası gibi gerçek sorunları da yutar."],
  ],
}, {
  guide: [
    "An exception is an unexpected situation while the program runs. If nobody catches it, the program stops. `try` / `except` catches it and keeps the program alive.",
    { code: 'try:\n    number = int("abc")\nexcept ValueError:\n    print("That is not a number")\nprint("The program keeps going")' },
    { h: "Catch the specific error" },
    "Catch only the errors you expect. A bare `except:` swallows everything, even typos, and hides problems.",
    { code: 'for value in ["10", "0", "x"]:\n    try:\n        print(100 / int(value))\n    except ZeroDivisionError:\n        print("Cannot divide by zero")\n    except ValueError:\n        print("Invalid number")' },
    { list: ["`ValueError`: an unsuitable value.", "`ZeroDivisionError`: division by zero.", "`KeyError`, `IndexError`: missing key or index.", "`TypeError`: an operation on the wrong type."] },
    { sum: ["Risky code goes in `try`.", "Catch the expected error type.", "The program continues after the error."] },
  ],
  checks: [
    ["Which error does `int(\"x\")` raise?", ["ValueError", "TypeError", "KeyError", "ZeroDivisionError"], 0, "The value cannot be converted to a number."],
    ["Why is a bare `except:` discouraged?", ["It hides unexpected errors", "It is slow", "Python has no such thing", "It runs only once"], 0, "It also swallows real problems such as typos."],
  ],
});

addGuide(28, {
  guide: [
    "`raise` ile kendin hata fırlatırsın. Bir fonksiyon geçersiz bir girdiyle karşılaşınca sessizce yanlış sonuç vermek yerine **yüksek sesle** başarısız olmalıdır.",
    { code: 'def kare_kok(x):\n    if x < 0:\n        raise ValueError("Negatif sayının karekökü yok")\n    return x ** 0.5\n\ntry:\n    print(kare_kok(16))\n    print(kare_kok(-4))\nexcept ValueError as hata:\n    print("Hata:", hata)' },
    "`except ... as hata` ile hata nesnesini yakalayıp mesajını kullanabilirsin.",
    { tip: "Hata mesajını kullanıcının ne yapması gerektiğini anlatacak şekilde yaz." },
    { sum: ["`raise HataTürü(\"mesaj\")`.", "Geçersiz girdide erken başarısız ol.", "`as` ile mesaja eriş."] },
  ],
  checks: [
    ["`raise` ne yapar?", ["Bir hata oluşturup fırlatır", "Hatayı yakalar", "Programı yeniden başlatır", "Değer döndürür"], 0, "Hatayı yakalamak `except`’in işidir."],
    ["`except ValueError as e:` satırında e nedir?", ["Yakalanan hata nesnesi", "Hata türünün adı", "Satır numarası", "Bir metin"], 0, "`str(e)` hata mesajını verir."],
  ],
}, {
  guide: [
    "`raise` lets you throw an error yourself. When a function gets invalid input, it should fail **loudly** instead of quietly returning a wrong result.",
    { code: 'def square_root(x):\n    if x < 0:\n        raise ValueError("Negative numbers have no square root")\n    return x ** 0.5\n\ntry:\n    print(square_root(16))\n    print(square_root(-4))\nexcept ValueError as error:\n    print("Error:", error)' },
    "With `except ... as error` you catch the error object and can use its message.",
    { tip: "Write error messages that tell the user what to do." },
    { sum: ["`raise ErrorType(\"message\")`.", "Fail early on invalid input.", "Use `as` to reach the message."] },
  ],
  checks: [
    ["What does `raise` do?", ["Creates and throws an error", "Catches an error", "Restarts the program", "Returns a value"], 0, "Catching is the job of `except`."],
    ["In `except ValueError as e:`, what is e?", ["The caught error object", "The name of the error type", "The line number", "A string"], 0, "`str(e)` gives the message."],
  ],
});

addGuide(13, {
  guide: [
    "List comprehension, bir listeden yeni liste üretmenin kısa ve okunur yoludur. Okuma sırası: **ne** → **nereden** → **hangi koşulla**.",
    { code: 'sayilar = [1, 2, 3, 4, 5, 6]\nkareler = [n * n for n in sayilar]\nciftler = [n for n in sayilar if n % 2 == 0]\nprint(kareler)\nprint(ciftler)' },
    "Bu, aşağıdaki döngünün aynısıdır:",
    { code: 'ciftler = []\nfor n in [1, 2, 3, 4, 5, 6]:\n    if n % 2 == 0:\n        ciftler.append(n)\nprint(ciftler)' },
    { code: 'isimler = ["ada", "can"]\nprint([ad.title() for ad in isimler])' },
    { tip: "Bir comprehension tek satıra sığmıyor ya da iç içe karışıklaşıyorsa normal döngü daha okunur." },
    { sum: ["`[ifade for x in dizi if koşul]`.", "Dönüştürme ve filtreleme bir arada.", "Okunurluk önce gelir."] },
  ],
  checks: [
    ["`[x * 2 for x in range(3)]` nedir?", ["[0, 2, 4]", "[2, 4, 6]", "[0, 1, 2]", "[0, 2]"], 0, "range(3) 0, 1, 2 üretir; her biri 2 ile çarpılır."],
    ["`[x for x in [1, 2, 3] if x > 1]` nedir?", ["[2, 3]", "[1, 2, 3]", "[3]", "[True, True]"], 0, "Koşulu sağlayan elemanlar kalır."],
  ],
}, {
  guide: [
    "A list comprehension is a short, readable way to build a new list from another. Read it as: **what** → **from where** → **under which condition**.",
    { code: 'numbers = [1, 2, 3, 4, 5, 6]\nsquares = [n * n for n in numbers]\nevens = [n for n in numbers if n % 2 == 0]\nprint(squares)\nprint(evens)' },
    "It is exactly the same as this loop:",
    { code: 'evens = []\nfor n in [1, 2, 3, 4, 5, 6]:\n    if n % 2 == 0:\n        evens.append(n)\nprint(evens)' },
    { code: 'names = ["ada", "can"]\nprint([name.title() for name in names])' },
    { tip: "If a comprehension does not fit on one line or gets nested and confusing, a normal loop reads better." },
    { sum: ["`[expression for x in sequence if condition]`.", "Transform and filter at once.", "Readability first."] },
  ],
  checks: [
    ["What is `[x * 2 for x in range(3)]`?", ["[0, 2, 4]", "[2, 4, 6]", "[0, 1, 2]", "[0, 2]"], 0, "range(3) gives 0, 1, 2; each is doubled."],
    ["What is `[x for x in [1, 2, 3] if x > 1]`?", ["[2, 3]", "[1, 2, 3]", "[3]", "[True, True]"], 0, "Only items that pass the condition stay."],
  ],
});

addGuide(29, {
  guide: [
    "Aynı fikir sözlükler ve kümeler için de geçerlidir. Sözlükte `anahtar: değer` çifti yazılır.",
    { code: 'fiyatlar = {"elma": 10, "armut": 20}\nzamli = {urun: fiyat * 2 for urun, fiyat in fiyatlar.items()}\nprint(zamli)\nprint({n: n ** 2 for n in range(1, 4)})' },
    { code: 'kelimeler = ["kod", "Kod", "KOD", "oyun"]\nprint(sorted({k.lower() for k in kelimeler}))' },
    "Süslü parantezle ama `:` olmadan yazılırsa **küme** üretilir (set comprehension).",
    { tip: "İki listeyi sözlüğe çevirmenin en kısa yolu: `dict(zip(anahtarlar, degerler))`." },
    { sum: ["`{k: v for ...}` sözlük üretir.", "`{x for ...}` küme üretir.", "`.items()` ile mevcut sözlüğü dönüştür."] },
  ],
  checks: [
    ["`{x: 0 for x in \"ab\"}` nedir?", ["{'a': 0, 'b': 0}", "{0: 'a', 0: 'b'}", "['a', 'b']", "{'ab': 0}"], 0, "Her harf bir anahtar olur, değeri 0."],
    ["`{x % 2 for x in range(5)}` kaç eleman içerir?", ["2", "5", "3", "1"], 0, "Sonuçlar 0 ve 1; küme tekrarları atar."],
  ],
}, {
  guide: [
    "The same idea works for dictionaries and sets. A dictionary comprehension writes a `key: value` pair.",
    { code: 'prices = {"apple": 10, "pear": 20}\ndoubled = {item: price * 2 for item, price in prices.items()}\nprint(doubled)\nprint({n: n ** 2 for n in range(1, 4)})' },
    { code: 'words = ["code", "Code", "CODE", "game"]\nprint(sorted({w.lower() for w in words}))' },
    "Braces without `:` produce a **set** (set comprehension).",
    { tip: "The quickest way to turn two lists into a dictionary: `dict(zip(keys, values))`." },
    { sum: ["`{k: v for ...}` builds a dict.", "`{x for ...}` builds a set.", "Use `.items()` to transform an existing dict."] },
  ],
  checks: [
    ["What is `{x: 0 for x in \"ab\"}`?", ["{'a': 0, 'b': 0}", "{0: 'a', 0: 'b'}", "['a', 'b']", "{'ab': 0}"], 0, "Each letter becomes a key with value 0."],
    ["How many items does `{x % 2 for x in range(5)}` have?", ["2", "5", "3", "1"], 0, "The results are 0 and 1; a set drops duplicates."],
  ],
});

addGuide(14, {
  guide: [
    "Sınıf (class), veriyi ve o veri üzerinde çalışan fonksiyonları bir arada tutan bir **kalıptır**. Kalıptan üretilen her şeye **nesne** (object) denir.",
    { code: 'class Kopek:\n    def __init__(self, ad, yas):\n        self.ad = ad\n        self.yas = yas\n\n    def havla(self):\n        return f"{self.ad}: Hav!"\n\nk1 = Kopek("Karabaş", 3)\nk2 = Kopek("Pamuk", 1)\nprint(k1.havla())\nprint(k2.ad, k2.yas)' },
    { h: "Temel kavramlar" },
    { list: ["`__init__` nesne oluşturulurken otomatik çalışır (kurucu).", "`self` o anki nesnenin kendisidir; her metodun ilk parametresidir.", "`self.ad` gibi değişkenlere **nitelik** (attribute) denir.", "Sınıfın içindeki fonksiyonlara **metot** denir."] },
    { tip: "Sınıf adları BüyükHarfleBaşlar (PascalCase), metot ve nitelikler kucuk_harf_ile yazılır." },
    { sum: ["Sınıf = kalıp, nesne = üretilen örnek.", "`__init__` başlangıç değerlerini kurar.", "`self` ile nesnenin verisine ulaşılır."] },
  ],
  checks: [
    ["`self` nedir?", ["Metodun çağrıldığı nesne", "Sınıfın adı", "Bir anahtar kelime olan global değişken", "Modül"], 0, "Python, `k1.havla()` çağrısında k1’i self olarak verir."],
    ["`__init__` ne zaman çalışır?", ["Nesne oluşturulurken", "Program bitince", "Her metot çağrısında", "Hiçbir zaman otomatik değil"], 0, "`Kopek(\"Karabaş\", 3)` yazınca çalışır."],
  ],
}, {
  guide: [
    "A class is a **blueprint** that bundles data with the functions that work on it. Everything made from the blueprint is an **object**.",
    { code: 'class Dog:\n    def __init__(self, name, age):\n        self.name = name\n        self.age = age\n\n    def bark(self):\n        return f"{self.name}: Woof!"\n\nd1 = Dog("Rex", 3)\nd2 = Dog("Fluffy", 1)\nprint(d1.bark())\nprint(d2.name, d2.age)' },
    { h: "Core ideas" },
    { list: ["`__init__` runs automatically when an object is created (the constructor).", "`self` is the current object; it is every method’s first parameter.", "Variables such as `self.name` are **attributes**.", "Functions inside a class are **methods**."] },
    { tip: "Class names use PascalCase; methods and attributes use snake_case." },
    { sum: ["Class = blueprint, object = instance.", "`__init__` sets starting values.", "`self` reaches the object’s data."] },
  ],
  checks: [
    ["What is `self`?", ["The object the method was called on", "The class name", "A global keyword variable", "A module"], 0, "In `d1.bark()`, Python passes d1 as self."],
    ["When does `__init__` run?", ["When an object is created", "When the program ends", "On every method call", "Never automatically"], 0, "It runs when you write `Dog(\"Rex\", 3)`."],
  ],
});

addGuide(30, {
  guide: [
    "Kalıtım (inheritance), bir sınıfın başka bir sınıfın nitelik ve metotlarını **devralmasıdır**. Ortak kodu üst sınıfa yazar, farklı olanı alt sınıfta değiştirirsin.",
    { code: 'class Sekil:\n    def __init__(self, ad):\n        self.ad = ad\n\n    def alan(self):\n        return 0\n\n    def ozet(self):\n        return f"{self.ad}: {self.alan()}"\n\nclass Kare(Sekil):\n    def __init__(self, kenar):\n        super().__init__("Kare")\n        self.kenar = kenar\n\n    def alan(self):\n        return self.kenar ** 2\n\nprint(Kare(4).ozet())' },
    { list: ["`class Kare(Sekil)`: Kare, Sekil’den türer.", "Alt sınıf metodu yeniden yazabilir (override).", "`super()` üst sınıfın metoduna ulaşır."] },
    { tip: "Kalıtım “bir türüdür” ilişkisi kurar: Kare bir Şekildir. Bu ilişki yoksa kalıtım yerine nesneleri birleştir (composition)." },
    { sum: ["Ortak davranış üst sınıfta.", "Override ile özelleştir.", "`super()` ile üst sınıfı kullan."] },
  ],
  checks: [
    ["`class B(A)` ne anlama gelir?", ["B, A’dan türer", "A, B’den türer", "B, A’nın bir nesnesidir", "A ve B aynıdır"], 0, "Parantez içindeki sınıf üst sınıftır."],
    ["`super().__init__(...)` ne yapar?", ["Üst sınıfın kurucusunu çağırır", "Nesneyi siler", "Sınıfı kopyalar", "Yeni sınıf tanımlar"], 0, "Üst sınıfın başlangıç işlerinin de yapılmasını sağlar."],
  ],
}, {
  guide: [
    "Inheritance lets one class **take over** the attributes and methods of another. Put shared code in the parent and change what differs in the child.",
    { code: 'class Shape:\n    def __init__(self, name):\n        self.name = name\n\n    def area(self):\n        return 0\n\n    def summary(self):\n        return f"{self.name}: {self.area()}"\n\nclass Square(Shape):\n    def __init__(self, side):\n        super().__init__("Square")\n        self.side = side\n\n    def area(self):\n        return self.side ** 2\n\nprint(Square(4).summary())' },
    { list: ["`class Square(Shape)`: Square inherits from Shape.", "A child can rewrite a method (override).", "`super()` reaches the parent’s method."] },
    { tip: "Inheritance models an “is a” relationship: a Square is a Shape. Without that relationship, combine objects instead (composition)." },
    { sum: ["Shared behaviour in the parent.", "Customise with overrides.", "Use the parent through `super()`."] },
  ],
  checks: [
    ["What does `class B(A)` mean?", ["B inherits from A", "A inherits from B", "B is an object of A", "A and B are the same"], 0, "The class in parentheses is the parent."],
    ["What does `super().__init__(...)` do?", ["Calls the parent’s constructor", "Deletes the object", "Copies the class", "Defines a new class"], 0, "It makes sure the parent’s setup also runs."],
  ],
});

addGuide(15, {
  guide: [
    "FizzBuzz basit görünür ama **koşul sırasını** doğru kurmayı ölçer. 15 hem 3’e hem 5’e bölünür; önce 3 kontrol edilirse yanlışlıkla sadece Fizz yazılır.",
    { code: 'for n in [9, 10, 15]:\n    if n % 15 == 0:\n        print("FizzBuzz")\n    elif n % 3 == 0:\n        print("Fizz")\n    elif n % 5 == 0:\n        print("Buzz")' },
    { h: "Problem çözme adımları" },
    { list: ["Problemi kendi cümlelerinle yaz.", "Küçük örneklerle beklenen çıktıyı elle bul.", "En özel durumu önce ele al.", "Kodu yaz, örneklerle test et."] },
    { tip: "Hem 3’e hem 5’e bölünmek, 15’e bölünmekle aynıdır: `n % 15 == 0`." },
    { sum: ["Özel durum önce.", "`%` bölünebilirliği test eder.", "Çözümden önce örneklerle düşün."] },
  ],
  checks: [
    ["Koşullar `%3`, `%5`, `%15` sırasıyla yazılırsa 15 için ne yazılır?", ["Fizz", "FizzBuzz", "Buzz", "15"], 0, "İlk doğru dal çalışır: 15 % 3 == 0."],
    ["`n % 3 == 0` ne anlama gelir?", ["n, 3’e tam bölünür", "n, 3’ten büyüktür", "n, 3’tür", "n tektir"], 0, "Kalan 0 ise tam bölünür."],
  ],
}, {
  guide: [
    "FizzBuzz looks simple but tests whether you order **conditions** correctly. 15 divides by both 3 and 5; if you check 3 first you print only Fizz.",
    { code: 'for n in [9, 10, 15]:\n    if n % 15 == 0:\n        print("FizzBuzz")\n    elif n % 3 == 0:\n        print("Fizz")\n    elif n % 5 == 0:\n        print("Buzz")' },
    { h: "Problem-solving steps" },
    { list: ["Restate the problem in your own words.", "Work out the expected output for small examples by hand.", "Handle the most specific case first.", "Write the code and test it on the examples."] },
    { tip: "Divisible by both 3 and 5 means divisible by 15: `n % 15 == 0`." },
    { sum: ["Specific case first.", "`%` tests divisibility.", "Think with examples before coding."] },
  ],
  checks: [
    ["If conditions are written `%3`, `%5`, `%15` in that order, what prints for 15?", ["Fizz", "FizzBuzz", "Buzz", "15"], 0, "The first true branch runs: 15 % 3 == 0."],
    ["What does `n % 3 == 0` mean?", ["n divides evenly by 3", "n is greater than 3", "n is 3", "n is odd"], 0, "A remainder of 0 means it divides evenly."],
  ],
});

addGuide(31, {
  guide: [
    "Python “piller dahil” bir dildir: standart kütüphanede yüzlerce hazır **modül** gelir. Bir modülü kullanmak için `import` edersin.",
    { code: 'import math\nprint(math.sqrt(49))\nprint(math.floor(3.7), math.ceil(3.2))\n\nfrom random import choice\nprint(choice(["a"]))' },
    { h: "import biçimleri" },
    { list: ["`import math` → `math.sqrt()` diye kullanılır; nereden geldiği bellidir.", "`from math import sqrt` → doğrudan `sqrt()`.", "`import datetime as dt` → kısa takma ad."] },
    { warn: "`from modul import *` kullanma: hangi ismin nereden geldiği belirsizleşir." },
    { tip: "Hazır modüllerin dışındaki paketler `pip install paket` ile kurulur (ör. requests, numpy)." },
    { sum: ["`import` modülü yükler.", "Standart kütüphane çok zengindir.", "Takma ad: `as`."] },
  ],
  checks: [
    ["`from math import pi` sonrası pi nasıl kullanılır?", ["pi", "math.pi", "import.pi", "math(pi)"], 0, "`from ... import` ismi doğrudan getirir."],
    ["Standart kütüphane dışındaki paketler nasıl kurulur?", ["pip install paket", "import install", "python add", "Kurulamaz"], 0, "pip, Python’un paket yöneticisidir."],
  ],
}, {
  guide: [
    "Python comes “batteries included”: the standard library ships hundreds of ready-made **modules**. You `import` a module to use it.",
    { code: 'import math\nprint(math.sqrt(49))\nprint(math.floor(3.7), math.ceil(3.2))\n\nfrom random import choice\nprint(choice(["a"]))' },
    { h: "Ways to import" },
    { list: ["`import math` → use `math.sqrt()`; the origin stays clear.", "`from math import sqrt` → call `sqrt()` directly.", "`import datetime as dt` → a short alias."] },
    { warn: "Avoid `from module import *`: it hides where names come from." },
    { tip: "Packages outside the standard library are installed with `pip install package` (e.g. requests, numpy)." },
    { sum: ["`import` loads a module.", "The standard library is rich.", "Alias with `as`."] },
  ],
  checks: [
    ["After `from math import pi`, how do you use pi?", ["pi", "math.pi", "import.pi", "math(pi)"], 0, "`from ... import` brings the name in directly."],
    ["How do you install packages outside the standard library?", ["pip install package", "import install", "python add", "You cannot"], 0, "pip is Python’s package manager."],
  ],
});

addGuide(32, {
  guide: [
    "Python’da “i sayacı” tutmak yerine `enumerate` ve `zip` kullanmak hem daha kısa hem daha az hatalıdır.",
    { code: 'renkler = ["kırmızı", "yeşil"]\nfor i, renk in enumerate(renkler, start=1):\n    print(i, renk)' },
    { code: 'adlar = ["Ada", "Can", "Ece"]\nnotlar = [90, 75, 82]\nfor ad, notu in zip(adlar, notlar):\n    print(f"{ad:<4}{notu}")\nprint(dict(zip(adlar, notlar)))' },
    { warn: "`zip` en kısa listenin sonunda durur; fazla elemanlar sessizce atlanır." },
    { tip: "`range(len(liste))` yazıyorsan büyük ihtimalle `enumerate` istiyorsundur." },
    { sum: ["`enumerate` sıra numarası ekler.", "`zip` listeleri eşler.", "`dict(zip(a, b))` sözlük kurar."] },
  ],
  checks: [
    ["`list(enumerate(\"ab\"))` nedir?", ["[(0, 'a'), (1, 'b')]", "[(1, 'a'), (2, 'b')]", "['a', 'b']", "[0, 1]"], 0, "Varsayılan başlangıç 0’dır."],
    ["`list(zip([1, 2, 3], \"ab\"))` kaç eleman içerir?", ["2", "3", "5", "1"], 0, "zip en kısa diziye göre durur."],
  ],
}, {
  guide: [
    "Instead of keeping an index counter, use `enumerate` and `zip`: shorter and less error-prone.",
    { code: 'colours = ["red", "green"]\nfor i, colour in enumerate(colours, start=1):\n    print(i, colour)' },
    { code: 'names = ["Ada", "Can", "Ece"]\ngrades = [90, 75, 82]\nfor name, grade in zip(names, grades):\n    print(f"{name:<4}{grade}")\nprint(dict(zip(names, grades)))' },
    { warn: "`zip` stops at the end of the shortest list; extra items are silently dropped." },
    { tip: "If you are writing `range(len(items))`, you probably want `enumerate`." },
    { sum: ["`enumerate` adds a counter.", "`zip` pairs lists.", "`dict(zip(a, b))` builds a dictionary."] },
  ],
  checks: [
    ["What is `list(enumerate(\"ab\"))`?", ["[(0, 'a'), (1, 'b')]", "[(1, 'a'), (2, 'b')]", "['a', 'b']", "[0, 1]"], 0, "The default start is 0."],
    ["How many items does `list(zip([1, 2, 3], \"ab\"))` have?", ["2", "3", "5", "1"], 0, "zip stops at the shortest sequence."],
  ],
});

addGuide(33, {
  guide: [
    "`sorted`, `min`, `max` fonksiyonlarına `key=` ile **neye göre** karşılaştıracaklarını söyleyebilirsin. `key`, her elemana uygulanan bir fonksiyondur.",
    { code: 'kelimeler = ["muz", "ananas", "elma"]\nprint(sorted(kelimeler))\nprint(sorted(kelimeler, key=len))\nprint(max(kelimeler, key=len))' },
    { h: "lambda" },
    "`lambda x: x[1]` tek satırlık, isimsiz bir fonksiyondur. Kısa `key` fonksiyonları için idealdir.",
    { code: 'urunler = [("kalem", 5), ("çanta", 120), ("defter", 30)]\nfor ad, fiyat in sorted(urunler, key=lambda u: u[1], reverse=True):\n    print(ad, fiyat)' },
    { tip: "Birden fazla ölçüte göre sıralamak için tuple döndür: `key=lambda o: (o[1], o[0])`." },
    { sum: ["`key=` neye göre sıralanacağını belirler.", "`lambda` kısa isimsiz fonksiyondur.", "`reverse=True` büyükten küçüğe."] },
  ],
  checks: [
    ["`sorted([\"bb\", \"a\", \"ccc\"], key=len)` nedir?", ["['a', 'bb', 'ccc']", "['ccc', 'bb', 'a']", "['a', 'ccc', 'bb']", "[1, 2, 3]"], 0, "Uzunluğa göre küçükten büyüğe sıralanır."],
    ["`(lambda x: x * 3)(2)` kaçtır?", ["6", "5", "8", "Hata"], 0, "lambda 2’yi alır ve 3 ile çarpar."],
  ],
}, {
  guide: [
    "`sorted`, `min` and `max` accept `key=` to say **what** to compare. `key` is a function applied to every item.",
    { code: 'words = ["banana", "fig", "apple"]\nprint(sorted(words))\nprint(sorted(words, key=len))\nprint(max(words, key=len))' },
    { h: "lambda" },
    "`lambda x: x[1]` is a one-line nameless function, ideal for short `key` functions.",
    { code: 'products = [("pen", 5), ("bag", 120), ("notebook", 30)]\nfor name, price in sorted(products, key=lambda p: p[1], reverse=True):\n    print(name, price)' },
    { tip: "To sort by several criteria, return a tuple: `key=lambda p: (p[1], p[0])`." },
    { sum: ["`key=` decides what to sort by.", "`lambda` is a short nameless function.", "`reverse=True` sorts high to low."] },
  ],
  checks: [
    ["What is `sorted([\"bb\", \"a\", \"ccc\"], key=len)`?", ["['a', 'bb', 'ccc']", "['ccc', 'bb', 'a']", "['a', 'ccc', 'bb']", "[1, 2, 3]"], 0, "Sorted by length, shortest first."],
    ["What is `(lambda x: x * 3)(2)`?", ["6", "5", "8", "Error"], 0, "The lambda takes 2 and multiplies it by 3."],
  ],
});

addGuide(34, {
  guide: [
    "JSON (JavaScript Object Notation), programların veri alışverişinde kullandığı evrensel metin biçimidir. Web API’leri, ayar dosyaları ve kayıtlar genelde JSON’dur.",
    { code: 'import json\noyuncu = {"ad": "Ada", "seviye": 3, "esyalar": ["kılıç"]}\nmetin = json.dumps(oyuncu, ensure_ascii=False)\nprint(metin)\ngeri = json.loads(metin)\nprint(geri["esyalar"][0])' },
    { h: "Python ↔ JSON eşleşmesi" },
    { list: ["dict ↔ nesne `{}`", "list ↔ dizi `[]`", "str, int, float ↔ metin, sayı", "True/False/None ↔ true/false/null"] },
    { tip: "`json.dumps(veri, indent=2)` çıktıyı okunur biçimde girintiler." },
    { warn: "JSON’da metinler her zaman **çift tırnak** kullanır; tek tırnaklı metin geçersizdir." },
    { sum: ["`dumps`: Python → metin.", "`loads`: metin → Python.", "Dosyalar için `dump` ve `load` vardır."] },
  ],
  checks: [
    ["`json.loads('[1, 2]')` ne döndürür?", ["Bir Python listesi", "Bir metin", "Bir sözlük", "Hata"], 0, "JSON dizisi Python listesine dönüşür."],
    ["Python’daki `None` JSON’da nasıl yazılır?", ["null", "None", "nil", "\"\""], 0, "JSON’da boş değer `null`’dır."],
  ],
}, {
  guide: [
    "JSON (JavaScript Object Notation) is the universal text format programs use to exchange data. Web APIs, config files and saves are usually JSON.",
    { code: 'import json\nplayer = {"name": "Ada", "level": 3, "items": ["sword"]}\ntext = json.dumps(player)\nprint(text)\nback = json.loads(text)\nprint(back["items"][0])' },
    { h: "Python ↔ JSON mapping" },
    { list: ["dict ↔ object `{}`", "list ↔ array `[]`", "str, int, float ↔ string, number", "True/False/None ↔ true/false/null"] },
    { tip: "`json.dumps(data, indent=2)` pretty-prints the output." },
    { warn: "JSON strings always use **double quotes**; single-quoted text is invalid." },
    { sum: ["`dumps`: Python → text.", "`loads`: text → Python.", "Files use `dump` and `load`."] },
  ],
  checks: [
    ["What does `json.loads('[1, 2]')` return?", ["A Python list", "A string", "A dictionary", "An error"], 0, "A JSON array becomes a Python list."],
    ["How is Python’s `None` written in JSON?", ["null", "None", "nil", "\"\""], 0, "JSON’s empty value is `null`."],
  ],
});

[
  [35,
    ["Bu proje, şimdiye kadar öğrendiğin parçaları **birlikte** kullanmayı öğretir: veri yapısı (sözlük listesi), döngü, koşul ve fonksiyon.",
      { h: "Gerçek bir yazılımcı gibi çalış" },
      { list: ["Önce veriyi incele: her ürün `fiyat` ve `adet` taşıyor.", "Fonksiyonun girdisini ve çıktısını netleştir: sepet girer, sayı çıkar.", "Küçük adımlarla yaz: önce toplam, sonra indirim.", "Kenar durumları düşün: boş sepet 0 döndürmeli."] },
      { code: 'sepet = [{"fiyat": 30, "adet": 2}]\ntutar = 0\nfor urun in sepet:\n    tutar += urun["fiyat"] * urun["adet"]\nprint(tutar)' },
      { tip: "Fonksiyon yalnızca hesaplasın, ekrana yazmasın. Böylece sonucunu test edebilir ve başka yerde kullanabilirsin." },
      { sum: ["Veri → işlem → sonuç.", "Hesaplayan fonksiyon `return` eder.", "Kenar durumları test et."] }],
    ["This project trains you to use the pieces together: a data structure (a list of dicts), a loop, a condition and a function.",
      { h: "Work like a real developer" },
      { list: ["Inspect the data first: every item has `price` and `count`.", "Pin down input and output: a cart goes in, a number comes out.", "Build in small steps: the total first, then the discount.", "Think about edge cases: an empty cart should return 0."] },
      { code: 'cart = [{"price": 30, "count": 2}]\namount = 0\nfor item in cart:\n    amount += item["price"] * item["count"]\nprint(amount)' },
      { tip: "Let the function only calculate, not print. Then you can test its result and reuse it." },
      { sum: ["Data → process → result.", "A calculating function `return`s.", "Test edge cases."] }],
    [["Hesaplama yapan bir fonksiyon sonucu nasıl vermelidir?", ["return ile", "print ile", "global değişkenle", "input ile"], 0, "`return` sonucun başka yerlerde kullanılmasını ve test edilmesini sağlar."],
      ["Boş sepet için doğru toplam nedir?", ["0", "None", "Hata", "10"], 0, "Döngü hiç dönmez, başlangıç değeri 0 kalır."]],
    [["How should a calculating function give its result?", ["With return", "With print", "Through a global variable", "With input"], 0, "`return` lets the result be reused and tested."],
      ["What is the correct total for an empty cart?", ["0", "None", "Error", "10"], 0, "The loop never runs, so the start value 0 remains."]]],
  [37,
    ["Kullanıcıdan gelen veriyle çalışmak, gerçek programların temelidir. Bu projede veriyi **al → çevir → karar ver → yazdır** akışını kuruyorsun.",
      { code: 'a = int(input("Sayı 1: "))\nb = int(input("Sayı 2: "))\nprint("Toplam:", a + b)', inputs: ["4", "5"] },
      { h: "Sağlam programlar" },
      "Gerçek bir hesap makinesi bilinmeyen işlemi ve sıfıra bölmeyi de ele alır. Sözlükle işlemleri eşleştirmek uzun `elif` zincirinden daha temiz olabilir:",
      { code: 'islemler = {"+": lambda x, y: x + y, "*": lambda x, y: x * y}\nprint(islemler["*"](6, 7))' },
      { sum: ["`input` → `int` → hesap.", "Her işlem için bir dal.", "Beklenmeyen girdiyi düşün."] }],
    ["Working with user input is the heart of real programs. Here you build the flow **read → convert → decide → print**.",
      { code: 'a = int(input("Number 1: "))\nb = int(input("Number 2: "))\nprint("Sum:", a + b)', inputs: ["4", "5"] },
      { h: "Robust programs" },
      "A real calculator also handles unknown operations and division by zero. Mapping operations in a dictionary can be cleaner than a long `elif` chain:",
      { code: 'operations = {"+": lambda x, y: x + y, "*": lambda x, y: x * y}\nprint(operations["*"](6, 7))' },
      { sum: ["`input` → `int` → calculate.", "One branch per operation.", "Plan for unexpected input."] }],
    [["`input()` ile gelen \"6\" ile hesap yapmak için ne gerekir?", ["int() ile çevirmek", "Hiçbir şey", "str() ile çevirmek", "len() almak"], 0, "Gelen değer metindir."],
      ["Uzun `elif` zinciri yerine işlemleri neyle eşleyebilirsin?", ["Sözlükle", "Kümeyle", "Tuple ile", "Hiçbiriyle"], 0, "Anahtar işlem işareti, değer bir fonksiyon olabilir."]],
    [["What is needed to calculate with \"6\" coming from `input()`?", ["Convert with int()", "Nothing", "Convert with str()", "Take len()"], 0, "The value arrives as text."],
      ["What can replace a long `elif` chain of operations?", ["A dictionary", "A set", "A tuple", "Nothing"], 0, "The key can be the operator and the value a function."]]],
  [38,
    ["Oyun döngüsü (game loop) neredeyse her oyunun kalbidir: **girdi al → durumu güncelle → sonucu göster → bitti mi?**",
      { code: 'deneme = 0\nfor tahmin in [3, 7]:\n    deneme += 1\n    if tahmin == 7:\n        print("Bildin!", deneme)\n        break' },
      { h: "Gerçek oyunda rastgele sayı" },
      "Gizli sayıyı her seferinde farklı yapmak için `random` modülü kullanılır. Test ederken `random.seed()` ile sonuçları sabitleyebilirsin:",
      { code: 'import random\nrandom.seed(42)\nprint(random.randint(1, 100))' },
      { sum: ["`while True` + `break` oyun döngüsüdür.", "Sayaçla deneme sayısını tut.", "`random.randint(a, b)` a ve b dahil."] }],
    ["The game loop sits at the heart of nearly every game: **read input → update state → show result → finished?**",
      { code: 'tries = 0\nfor guess in [3, 7]:\n    tries += 1\n    if guess == 7:\n        print("Correct!", tries)\n        break' },
      { h: "Randomness in a real game" },
      "To make the secret different every time, use the `random` module. While testing, fix the results with `random.seed()`:",
      { code: 'import random\nrandom.seed(42)\nprint(random.randint(1, 100))' },
      { sum: ["`while True` + `break` is a game loop.", "Count tries with a counter.", "`random.randint(a, b)` includes a and b."] }],
    [["`random.randint(1, 3)` hangi değerleri verebilir?", ["1, 2 ve 3", "1 ve 2", "0, 1, 2", "Sadece 2"], 0, "randint iki ucu da dahil eder."],
      ["`while True` döngüsünden nasıl çıkılır?", ["break ile", "continue ile", "pass ile", "Çıkılamaz"], 0, "Koşul hep doğru olduğu için çıkış `break` ile yapılır."]],
    [["Which values can `random.randint(1, 3)` give?", ["1, 2 and 3", "1 and 2", "0, 1, 2", "Only 2"], 0, "randint includes both ends."],
      ["How do you leave a `while True` loop?", ["With break", "With continue", "With pass", "You cannot"], 0, "The condition is always true, so you exit with `break`."]]],
  [39,
    ["Yapılacaklar listesi, **CRUD** (oluştur, oku, güncelle, sil) mantığının en basit örneğidir. Gerçek uygulamaların çoğu bu dört işlem üzerine kuruludur.",
      { code: 'gorevler = []\ngorevler.append("ödev")\ngorevler.append("spor")\ngorevler.remove("ödev")\nfor no, g in enumerate(gorevler, 1):\n    print(no, g)' },
      { h: "Sentinel (bitiş işareti)" },
      "Kullanıcı özel bir kelime (`bitti`) yazana kadar veri toplamak yaygın bir desendir. Bu kelime listeye eklenmemelidir; kontrolü eklemeden **önce** yap.",
      { tip: "Bir sonraki adımda bu listeyi bir dosyaya kaydedip program kapansa bile saklamayı öğreneceksin." },
      { sum: ["Listeye ekle, gez, numaralandır.", "Bitiş kelimesini önce kontrol et.", "CRUD gerçek uygulamaların temelidir."] }],
    ["A to-do list is the simplest example of **CRUD** (create, read, update, delete). Most real applications are built on these four operations.",
      { code: 'tasks = []\ntasks.append("homework")\ntasks.append("sport")\ntasks.remove("homework")\nfor no, task in enumerate(tasks, 1):\n    print(no, task)' },
      { h: "Sentinel value" },
      "Collecting data until the user types a special word (`done`) is a common pattern. The word must not be added; check it **before** appending.",
      { tip: "Later you will save this list to a file so it survives when the program closes." },
      { sum: ["Append, loop, number.", "Check the sentinel first.", "CRUD is the basis of real apps."] }],
    [["CRUD’daki D neyi ifade eder?", ["Silme (Delete)", "Veri (Data)", "Döngü", "Sözlük"], 0, "Create, Read, Update, Delete."],
      ["\"bitti\" kelimesi listeye eklenmesin diye kontrol ne zaman yapılmalı?", ["Eklemeden önce", "Eklemeden sonra", "Döngüden sonra", "Hiç"], 0, "Önce kontrol edip `break` ile çıkılır."]],
    [["What does the D in CRUD stand for?", ["Delete", "Data", "Do", "Dict"], 0, "Create, Read, Update, Delete."],
      ["When should you check for \"done\" so it is not added?", ["Before appending", "After appending", "After the loop", "Never"], 0, "Check first, then leave with `break`."]]],
].forEach(([id, trGuide, enGuide, trChecks, enChecks]) => {
  addGuide(id, { guide: trGuide, checks: trChecks }, { guide: enGuide, checks: enChecks });
});

// ---------- Örnek dersler: hedefler, ön bilgiler, derinleştirme ve gizli testler ----------
// tr/en: { goals, more: özetten önce eklenecek rehber blokları, tests?, need? }
function deepenLesson(id, prereqs, tr, en) {
  const lesson = LESSONS.find((item) => item.id === id);
  lesson.prereqs = prereqs;
  [[lesson, tr], [lesson.en, en]].forEach(([target, { more, ...fields }]) => {
    Object.assign(target, fields);
    const summary = target.guide.findIndex((block) => block.sum);
    target.guide.splice(summary, 0, ...more);
  });
}

deepenLesson(1, [], {
  goals: ['`print()` ile ekrana metin ve sayı yazdırmak', 'Metin ile sayı arasındaki yazım farkını görmek', 'İlk `SyntaxError` ve `NameError` mesajlarını tanımak'],
  need: ['print'],
  tests: [{ out: 'Merhaba Python!' }],
  more: [
    { h: 'Satır satır' },
    { code: 'print("Sipariş alındı")\nprint("Toplam:", 120, "TL")' },
    { list: ['1. satır: `print` fonksiyonu tırnak içindeki metni olduğu gibi yazar.', '2. satır: iki metin ve bir sayı virgülle verilir; Python aralarına boşluk koyar.'] },
    { h: 'Gerçek hayattan' },
    'Yazar kasa fişi, terminaldeki “yükleniyor” mesajı ve program kayıtları (log) hep ekrana yazı basmakla başlar.',
    { h: 'Sık yapılan hatalar' },
    { list: ['Tırnağı kapatmamak: `print("Merhaba)` → `SyntaxError`.', 'Parantezi unutmak: `print "Merhaba"` → `SyntaxError`.', 'Metni tırnaksız yazmak: `print(Merhaba)` → `NameError`.', 'Büyük harf: `Print(...)` → `NameError`.'] },
  ],
}, {
  goals: ['Print text and numbers with `print()`', 'See how text and numbers are written differently', 'Recognise your first `SyntaxError` and `NameError`'],
  tests: [{ out: 'Hello Python!' }],
  more: [
    { h: 'Line by line' },
    { code: 'print("Order received")\nprint("Total:", 120, "USD")' },
    { list: ['Line 1: `print` shows the quoted text exactly as written.', 'Line 2: two texts and a number are separated by commas; Python puts spaces between them.'] },
    { h: 'In real life' },
    'A shop receipt, a “loading” message in a terminal and program logs all start with printing text.',
    { h: 'Common mistakes' },
    { list: ['An unclosed quote: `print("Hello)` → `SyntaxError`.', 'Missing parentheses: `print "Hello"` → `SyntaxError`.', 'Text without quotes: `print(Hello)` → `NameError`.', 'Capital letter: `Print(...)` → `NameError`.'] },
  ],
});

deepenLesson(36, [2, 18], {
  goals: ['`input()` ile kullanıcıdan metin almak', 'Cevabı bir değişkende saklayıp kullanmak', 'Sayı gerektiğinde `int()` ile dönüştürmek'],
  need: ['input', 'print'],
  tests: [{ inputs: ['Can'], out: 'Adın: Can\nMerhaba Can' }, { inputs: ['Zeynep'], out: 'Adın: Zeynep\nMerhaba Zeynep' }],
  more: [
    { h: 'Satır satır' },
    { code: 'sehir = input("Şehrin: ")\nprint("Güzel yer:", sehir)', inputs: ['İzmir'] },
    { list: ['1. satır: soru ekrana yazılır, program bekler; yazılan metin `sehir` değişkenine bağlanır.', '2. satır: sabit metin ile değişken virgülle yan yana yazdırılır.'] },
    { h: 'Gerçek hayattan' },
    'Giriş ekranında kullanıcı adı sormak veya kurulum sihirbazının “hangi klasöre kurulsun?” sorusu aynı mantıktır.',
    { h: 'Sık yapılan hatalar' },
    { list: ['Cevabı saklamamak: yalnızca `input()` yazarsan cevap kaybolur.', 'Değişkeni tırnak içine almak: `print("ad")` değeri değil `ad` kelimesini yazar.', 'Sayıyı çevirmeden toplamak: `input() + 1` → `TypeError`.'] },
  ],
}, {
  goals: ['Read text from the user with `input()`', 'Store the answer in a variable and use it', 'Convert with `int()` when you need a number'],
  tests: [{ inputs: ['Can'], out: 'Name: Can\nHello Can' }, { inputs: ['Zeynep'], out: 'Name: Zeynep\nHello Zeynep' }],
  more: [
    { h: 'Line by line' },
    { code: 'city = input("Your city: ")\nprint("Nice place:", city)', inputs: ['Izmir'] },
    { list: ['Line 1: the question appears and the program waits; the typed text is bound to `city`.', 'Line 2: fixed text and the variable are printed side by side using a comma.'] },
    { h: 'In real life' },
    'Asking for a user name on a login screen, or an installer asking which folder to use, works the same way.',
    { h: 'Common mistakes' },
    { list: ['Not storing the answer: a bare `input()` loses it.', 'Quoting the variable: `print("name")` prints the word `name`, not the value.', 'Adding without converting: `input() + 1` → `TypeError`.'] },
  ],
});

deepenLesson(20, [2, 7], {
  goals: ['Biriktirme desenini kurmak: başlat, güncelle, kullan', '`+=` operatörünü kullanmak', 'Aynı desenle sayaç tutmak'],
  need: ['for', 'range', '+='],
  tests: [{ append: 'print(toplam)', out: '55' }],
  more: [
    { h: 'Satır satır' },
    { code: 'cift_adedi = 0\nfor i in range(1, 21):\n    if i % 2 == 0:\n        cift_adedi += 1\nprint(cift_adedi)' },
    { list: ['1. satır: sayaç döngüden **önce** sıfırlanır.', '2. satır: `i` sırayla 1’den 20’ye kadar değer alır.', '3-4. satırlar: sayı çiftse sayaç 1 artar.', '5. satır: girintisiz olduğu için döngü bittikten sonra bir kez çalışır.'] },
    { h: 'Gerçek hayattan' },
    'Sepet toplamı, oyundaki skor, günlük adım sayısı: hepsi küçük parçaları tek bir değerde biriktirir.',
    { h: 'Sık yapılan hatalar' },
    { list: ['Başlangıç değerini döngünün içine yazmak: her turda sıfırlanır.', '`print` satırını girintili bırakmak: her turda yazdırır.', '`range(1, 10)` yazıp 10’u unutmak.'] },
  ],
}, {
  goals: ['Build the accumulator pattern: start, update, use', 'Use the `+=` operator', 'Count things with the same pattern'],
  tests: [{ append: 'print(total)', out: '55' }],
  more: [
    { h: 'Line by line' },
    { code: 'even_count = 0\nfor i in range(1, 21):\n    if i % 2 == 0:\n        even_count += 1\nprint(even_count)' },
    { list: ['Line 1: the counter is set to zero **before** the loop.', 'Line 2: `i` takes the values 1 to 20 in turn.', 'Lines 3-4: the counter grows by 1 for even numbers.', 'Line 5: not indented, so it runs once after the loop.'] },
    { h: 'In real life' },
    'A cart total, a game score and a daily step count all collect small pieces into one value.',
    { h: 'Common mistakes' },
    { list: ['Putting the start value inside the loop: it resets every round.', 'Leaving `print` indented: it prints every round.', 'Writing `range(1, 10)` and losing 10.'] },
  ],
});

deepenLesson(10, [2, 9], {
  goals: ['Anahtar-değer çiftleriyle sözlük kurmak', 'Değer okumak, güncellemek ve eklemek', '`get()` ile güvenli okumak'],
  need: ['profil['],
  tests: [{ append: 'print(profil)', out: "{'ad': 'Ali', 'puan': 100}" }],
  more: [
    { h: 'Satır satır' },
    { code: 'stok = {"kalem": 12}\nstok["kalem"] = stok["kalem"] - 2\nstok["defter"] = 5\nprint(stok)' },
    { list: ['1. satır: tek anahtarlı sözlük kurulur.', '2. satır: eski değer okunur, 2 eksiltilip aynı anahtara yazılır.', '3. satır: olmayan anahtara atama yeni çift ekler.', '4. satır: sözlüğün tamamı yazdırılır.'] },
    { h: 'Gerçek hayattan' },
    'Kullanıcı profili, ürün stoğu ve internetten gelen JSON verisi sözlük yapısındadır.',
    { h: 'Sık yapılan hatalar' },
    { list: ['Anahtarı tırnaksız yazmak: `profil[puan]` → `NameError`.', 'Sıra numarasıyla okumaya çalışmak: `profil[0]` → `KeyError`.', 'Anahtar yazımını karıştırmak: `"Puan"` ile `"puan"` farklıdır.'] },
  ],
}, {
  goals: ['Build a dictionary from key-value pairs', 'Read, update and add values', 'Read safely with `get()`'],
  need: ['profile['],
  tests: [{ append: 'print(profile)', out: "{'name': 'Ali', 'score': 100}" }],
  more: [
    { h: 'Line by line' },
    { code: 'stock = {"pen": 12}\nstock["pen"] = stock["pen"] - 2\nstock["notebook"] = 5\nprint(stock)' },
    { list: ['Line 1: a dictionary with one key.', 'Line 2: the old value is read, reduced by 2 and written back to the same key.', 'Line 3: assigning to a missing key adds a new pair.', 'Line 4: the whole dictionary is printed.'] },
    { h: 'In real life' },
    'A user profile, product stock and JSON data from the web are all shaped like dictionaries.',
    { h: 'Common mistakes' },
    { list: ['Key without quotes: `profile[score]` → `NameError`.', 'Reading by position: `profile[0]` → `KeyError`.', 'Mixing spellings: `"Score"` and `"score"` differ.'] },
  ],
});

deepenLesson(11, [2, 4], {
  goals: ['`def` ile fonksiyon tanımlayıp çağırmak', '`return` ile sonuç döndürmek', '`print` ile `return` farkını açıklamak'],
  need: ['def', 'return'],
  tests: [{ append: 'print(iki_kati(5))', out: '10' }, { append: 'print(iki_kati(-4) + 1)', out: '-7' }],
  more: [
    { h: 'Satır satır' },
    { code: 'def kdvli(fiyat):\n    vergi = fiyat * 20 / 100\n    return fiyat + vergi\n\nprint(kdvli(50))' },
    { list: ['1. satır: `kdvli` adlı fonksiyon tanımlanır; henüz hiçbir şey çalışmaz.', '2-3. satırlar: girintili gövde; vergi hesaplanır ve toplam geri verilir.', '5. satır: çağrı. `50`, `fiyat` olur; dönen `60.0` yazdırılır.'] },
    { h: 'Gerçek hayattan' },
    'Vergi hesabı veya şifre kontrolü gibi bir kural tek fonksiyonda durur; değişince tek yerde düzeltilir.',
    { h: 'Sık yapılan hatalar' },
    { list: ['`return` yerine `print` yazmak: sonuç başka hesapta kullanılamaz.', 'Fonksiyonu tanımlayıp çağırmamak.', 'Parantezsiz çağırmak: `kdvli` fonksiyonun kendisidir, `kdvli(50)` onu çalıştırır.', 'Tanımdan önce çağırmak → `NameError`.'] },
  ],
}, {
  goals: ['Define and call a function with `def`', 'Send a result back with `return`', 'Explain the difference between `print` and `return`'],
  tests: [{ append: 'print(double(5))', out: '10' }, { append: 'print(double(-4) + 1)', out: '-7' }],
  more: [
    { h: 'Line by line' },
    { code: 'def with_tax(price):\n    tax = price * 20 / 100\n    return price + tax\n\nprint(with_tax(50))' },
    { list: ['Line 1: defines `with_tax`; nothing runs yet.', 'Lines 2-3: the indented body computes the tax and returns the total.', 'Line 5: the call. `50` becomes `price`; the returned `60.0` is printed.'] },
    { h: 'In real life' },
    'A rule such as a tax calculation lives in one function, so a change is made in one place.',
    { h: 'Common mistakes' },
    { list: ['Using `print` instead of `return`: the result cannot be reused.', 'Defining a function but never calling it.', 'Calling without parentheses: `with_tax` is the function itself, `with_tax(50)` runs it.', 'Calling before the definition → `NameError`.'] },
  ],
});

deepenLesson(14, [2, 11], {
  goals: ['`class` ve `__init__` ile kendi türünü tanımlamak', '`self` üzerinden nitelik saklamak', 'Bir sınıftan birden çok bağımsız nesne üretmek'],
  need: ['class', '__init__', 'self.marka'],
  tests: [{ append: 'print(Araba("Anadol").marka)', out: 'Anadol' }],
  more: [
    { h: 'Satır satır' },
    { code: 'class Sayac:\n    def __init__(self, baslangic):\n        self.deger = baslangic\n\n    def artir(self):\n        self.deger += 1\n\ns = Sayac(10)\ns.artir()\nprint(s.deger)' },
    { list: ['`class Sayac:` yeni türü tanımlar.', '`__init__`, `Sayac(10)` yazıldığında çalışır ve 10’u nesneye kaydeder.', '`artir` o nesnenin değerini değiştirir.', '`s.artir()` çağrısında `self`, `s` nesnesidir.'] },
    { h: 'Gerçek hayattan' },
    'Bir mağaza uygulamasında `Urun`, `Musteri` ve `Siparis` sınıfları verileri ve davranışları bir arada tutar.',
    { h: 'Sık yapılan hatalar' },
    { list: ['Metotta `self` parametresini unutmak → `TypeError`.', '`self.marka = marka` yerine `marka = marka` yazmak: değer nesneye kaydedilmez.', '`__init__` yerine `_init_` yazmak (iki alt çizgi gerekir).'] },
  ],
}, {
  goals: ['Define your own type with `class` and `__init__`', 'Store attributes on `self`', 'Create several independent objects from one class'],
  need: ['class', '__init__', 'self.brand'],
  tests: [{ append: 'print(Car("Anadol").brand)', out: 'Anadol' }],
  more: [
    { h: 'Line by line' },
    { code: 'class Counter:\n    def __init__(self, start):\n        self.value = start\n\n    def increase(self):\n        self.value += 1\n\nc = Counter(10)\nc.increase()\nprint(c.value)' },
    { list: ['`class Counter:` defines a new type.', '`__init__` runs on `Counter(10)` and stores 10 on the object.', '`increase` changes that object’s value.', 'In `c.increase()`, `self` is the object `c`.'] },
    { h: 'In real life' },
    'In a shop application, `Product`, `Customer` and `Order` classes keep data and behaviour together.',
    { h: 'Common mistakes' },
    { list: ['Forgetting `self` in a method → `TypeError`.', 'Writing `brand = brand` instead of `self.brand = brand`: nothing is stored on the object.', 'Writing `_init_` instead of `__init__` (two underscores).'] },
  ],
});

deepenLesson(49, [9, 11], {
  goals: ['Takma ad ile kopya arasındaki farkı açıklamak', 'Yüzeysel ve derin kopyayı ayırt etmek', 'Fonksiyona verilen listenin neden değiştiğini anlamak'],
  need: ['deepcopy'],
  tests: [{ append: 'original[1].append(7)\nprint(deep[1], shallow[1])', out: '[3, 4] [3, 4, 7]' }],
  more: [
    { h: 'Satır satır (görevdeki kod)' },
    { list: ['`alias = original`: kopya yok, aynı listeye ikinci isim.', '`shallow = original.copy()`: dış liste yeni, iç listeler ortak.', '`deep = copy.deepcopy(original)`: iç listeler de kopyalanır.', '`original[0].append(99)`: ortak iç listeyi gören `alias` ve `shallow` değişir, `deep` değişmez.'] },
    { h: 'Gerçek hayattan' },
    'Bir ayar şablonundan her kullanıcıya ayrı ayar üretirken yüzeysel kopya kullanırsan bir kullanıcının değişikliği herkese yansıyabilir.',
    { h: 'Sık yapılan hatalar' },
    { list: ['`b = a` ile yedek aldığını sanmak.', 'İç içe veride `copy()` yeterli sanmak.', '`import copy` satırını unutmak → `NameError`.'] },
  ],
}, {
  goals: ['Explain the difference between an alias and a copy', 'Tell shallow and deep copies apart', 'Understand why a list passed to a function changes'],
  tests: [{ append: 'original[1].append(7)\nprint(deep[1], shallow[1])', out: '[3, 4] [3, 4, 7]' }],
  more: [
    { h: 'Line by line (the task code)' },
    { list: ['`alias = original`: no copy, a second name for the same list.', '`shallow = original.copy()`: a new outer list, shared inner lists.', '`deep = copy.deepcopy(original)`: inner lists are copied too.', '`original[0].append(99)`: `alias` and `shallow`, which see the shared inner list, change; `deep` does not.'] },
    { h: 'In real life' },
    'If you build per-user settings from a template with a shallow copy, one user’s change can show up for everyone.',
    { h: 'Common mistakes' },
    { list: ['Thinking `b = a` makes a backup.', 'Assuming `copy()` is enough for nested data.', 'Forgetting `import copy` → `NameError`.'] },
  ],
});

deepenLesson(81, [7, 12, 32], {
  goals: ['`with open()` ile dosya okumak ve yazmak', '`r`, `w`, `a` kiplerini ayırt etmek', 'Dosyayı satır satır işlemek'],
  need: ['with', 'open(', 'for'],
  tests: [{ append: 'with open("notes.txt", encoding="utf-8") as check_file:\n    print(len(check_file.readlines()))', out: '3' }],
  more: [
    { h: 'Satır satır (görevdeki kalıp)' },
    { list: ['İlk `with`: `"w"` kipi dosyayı sıfırdan oluşturur; `write` satır sonunu (`\\n`) kendisi eklemez.', 'İkinci `with`: `"a"` kipi sona ekler.', 'Üçüncü `with`: kip verilmediği için okuma. `enumerate(file, 1)` satırları 1’den numaralar.', '`line.strip()`: satır sonundaki `\\n` karakterini temizler.'] },
    { h: 'Gerçek hayattan' },
    'Uygulama kayıtları (log) `"a"` kipiyle eklenir; bir rapor her seferinde `"w"` ile yeniden üretilir.',
    { h: 'Sık yapılan hatalar' },
    { list: ['Eklemek isterken `"w"` kullanıp içeriği silmek.', '`\\n` yazmayı unutup satırları birleştirmek.', '`with` bloğu bittikten sonra dosyadan okumaya çalışmak → `ValueError`.'] },
  ],
}, {
  goals: ['Read and write files with `with open()`', 'Tell the modes `r`, `w` and `a` apart', 'Process a file line by line'],
  tests: [{ append: 'with open("notes.txt", encoding="utf-8") as check_file:\n    print(len(check_file.readlines()))', out: '3' }],
  more: [
    { h: 'Line by line (the task pattern)' },
    { list: ['First `with`: `"w"` creates the file from scratch; `write` does not add the newline (`\\n`) for you.', 'Second `with`: `"a"` appends to the end.', 'Third `with`: no mode means reading. `enumerate(file, 1)` numbers lines from 1.', '`line.strip()`: removes the trailing `\\n`.'] },
    { h: 'In real life' },
    'Application logs are appended with `"a"`; a report is rebuilt each time with `"w"`.',
    { h: 'Common mistakes' },
    { list: ['Using `"w"` when you meant to append, wiping the content.', 'Forgetting `\\n` and gluing lines together.', 'Reading after the `with` block has ended → `ValueError`.'] },
  ],
});

deepenLesson(93, [8, 9, 11, 92], {
  goals: ['İkili aramayı `low`, `high`, `mid` ile yazmak', 'Neden O(log n) olduğunu açıklamak', 'En kötü durum adım sayısını `n.bit_length()` ile hesaplamak'],
  tests: [
    { append: 'print(binary_search([1, 3, 5], 3)[0])', out: '1' },
    { append: 'print(binary_search([], 3)[0])', out: '-1' },
    { append: 'print(binary_search(list(range(1024)), 1023))', out: '(1023, 11)' },
  ],
  more: [
    { h: 'Satır satır' },
    { list: ['`low, high = 0, len(items) - 1`: aranacak alanın iki ucu.', '`while low <= high`: alanda en az bir eleman varken sür.', '`mid = (low + high) // 2`: ortadaki indeks (tam sayı).', '`low = mid + 1` veya `high = mid - 1`: bakılan eleman alandan çıkar; döngü bu sayede biter.'] },
    { h: 'Gerçek hayattan' },
    'Veritabanı indeksleri ve hatayı başlatan sürümü arayan `git bisect` aynı “yarıya indir” fikrini kullanır.',
    { h: 'Sık yapılan hatalar' },
    { list: ['Sırasız listede aramak: sonuç sessizce yanlış çıkar.', '`while low < high` yazıp son elemanı kaçırmak.', '`low = mid` yazıp sonsuz döngüye girmek.'] },
  ],
}, {
  goals: ['Write binary search with `low`, `high`, `mid`', 'Explain why it is O(log n)', 'Compute the worst-case step count with `n.bit_length()`'],
  tests: [
    { append: 'print(binary_search([1, 3, 5], 3)[0])', out: '1' },
    { append: 'print(binary_search([], 3)[0])', out: '-1' },
    { append: 'print(binary_search(list(range(1024)), 1023))', out: '(1023, 11)' },
  ],
  more: [
    { h: 'Line by line' },
    { list: ['`low, high = 0, len(items) - 1`: the two ends of the search range.', '`while low <= high`: continue while the range holds at least one item.', '`mid = (low + high) // 2`: the middle index (an integer).', '`low = mid + 1` or `high = mid - 1`: the checked item leaves the range, which is why the loop ends.'] },
    { h: 'In real life' },
    'Database indexes and `git bisect`, which hunts for the version that broke something, use the same halving idea.',
    { h: 'Common mistakes' },
    { list: ['Searching an unsorted list: the answer is silently wrong.', 'Writing `while low < high` and missing the last item.', 'Writing `low = mid` and looping forever.'] },
  ],
});

deepenLesson(98, [10, 14, 28, 77], {
  goals: ['Sorumlulukları `Account` ve `Bank` sınıflarına ayırmak', 'Geçersiz tutarları durum değişmeden reddetmek', 'Transferi atomik (ya hep ya hiç) yapmak'],
  more: [
    { h: 'Satır satır: transfer' },
    { list: ['`sender = self.accounts[source]`: gönderen bulunur; yoksa `KeyError`.', '`receiver = self.accounts[target]`: alıcı da **para hareket etmeden** bulunur.', '`sender.withdraw(amount)`: tutar ve bakiye denetlenir; hata olursa burada durulur.', '`receiver.deposit(amount)`: tutar zaten doğrulandığı için güvenle yatırılır.'] },
    { h: 'Gerçek hayattan' },
    'Gerçek sistemler bu “ya hep ya hiç” garantisini veritabanı işlemleriyle (transaction) sağlar.',
    { h: 'Sık yapılan hatalar' },
    { list: ['Negatif tutarı kontrol etmemek: negatif transfer parayı ters yöne taşır.', 'Önce parayı çekip sonra hedefi aramak: hedef yoksa para kaybolur.', 'Bakiyeyi değiştirdikten sonra kontrol yapmak.'] },
  ],
}, {
  goals: ['Split responsibilities between `Account` and `Bank`', 'Reject invalid amounts before any state changes', 'Make a transfer atomic (all or nothing)'],
  more: [
    { h: 'Line by line: transfer' },
    { list: ['`sender = self.accounts[source]`: find the sender; `KeyError` if missing.', '`receiver = self.accounts[target]`: find the receiver too, **before money moves**.', '`sender.withdraw(amount)`: checks the amount and balance; an error stops here.', '`receiver.deposit(amount)`: safe, because the amount is already validated.'] },
    { h: 'In real life' },
    'Real systems get this all-or-nothing guarantee from database transactions.',
    { h: 'Common mistakes' },
    { list: ['Not checking negative amounts: a negative transfer moves money backwards.', 'Withdrawing before looking up the target: money vanishes if it is missing.', 'Checking after the balance has already changed.'] },
  ],
});
