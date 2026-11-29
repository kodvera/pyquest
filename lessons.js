// Beginner -> Intermediate -> Advanced Müfredat Verisi
const CHAPTERS = [
  {
    id: 'beginner',
    title: 'Bölüm 1: Python Temelleri',
    subtitle: 'Sıfırdan kodlamanın yapı taşlarını keşfet',
    color: '#2cc7e8',
    badge: 'Başlangıç',
  },
  {
    id: 'intermediate',
    title: 'Bölüm 2: Döngüler ve Veri Yapıları',
    subtitle: 'Otomasyon, listeler, sözlükler ve fonksiyonlar',
    color: '#4d86f7',
    badge: 'Orta',
  },
  {
    id: 'advanced',
    title: 'Bölüm 3: İleri Seviye & Mühendislik',
    subtitle: 'Hata yönetimi, OOP ve algoritma ustalığı',
    color: '#7a8eea',
    badge: 'İleri',
  },
];

const LESSONS = [
  // ==================== BÖLÜM 1: BEGINNER ====================
  {
    id: 1,
    chapter: 'beginner',
    icon: '🚀',
    shortTitle: 'İlk Sözün',
    title: '1. Merhaba Python! (print)',
    xp: 50,
    description: `
      <p>Bir robota "Merhaba!" diye konuştuğunu hayal et. Python'da bunu <code>print("Merhaba!")</code> ile yaparız — tıpkı bir megafonla mesaj vermek gibi.</p>
      <p>Metni tırnak içine alırız (<code>"..."</code>), ki Python bunu bir komut değil, gösterilecek yazı (string) olarak anlasın.</p>
    `,
    animType: 'print-flow',
    animData: { code: 'print("Merhaba Python!")', output: 'Merhaba Python!' },
    blockQuiz: {
      prompt: 'Ekrana "Selam Dünya" yazdıran Python satırını bloklara dokunarak oluştur:',
      tokens: ['print', '(', '"Selam Dünya"', ')', 'input', '123'],
      answer: ['print', '(', '"Selam Dünya"', ')'],
    },
    task: 'Ekrana tam olarak "Merhaba Python!" yazdır.',
    hint: 'Ekranda bir mesaj göstermek için print() komutunu ve tırnak içindeki yazıyı kullan.',
    starterCode: '# İlk Python kodunu buraya yaz!\nprint("Merhaba Dünya")',
    solution: 'print("Merhaba Python!")',
    expectedOutput: 'Merhaba Python!',
  },
  {
    id: 2,
    chapter: 'beginner',
    icon: '📦',
    shortTitle: 'Değişkenler',
    title: '2. Değişkenler: Değerlere İsim Etiketi',
    xp: 60,
    description: `
      <p>Bir oyunda oyuncunun canını, puanını veya adını hatırlamak isteriz. Python'da bir değere verdiğin isme <strong>değişken</strong> denir; bu ismi değere yapıştırılmış bir <strong>etiket</strong> gibi düşün.</p>
      <p><code>isim = "Ahmet"</code> yazdığında bilgisayara şunu dersin: <em>"<code>"Ahmet"</code> değerine <code>isim</code> etiketini yapıştır."</em></p>
    `,
    animType: 'memory-boxes',
    animData: [
      { name: 'kahraman', value: '"PyQuest"', type: 'str' },
      { name: 'seviye', value: '1', type: 'int' },
      { name: 'enerji', value: '100', type: 'int' },
    ],
    blockQuiz: {
      prompt: 'puan adlı değişkene 250 değerini atayan kodu kur:',
      tokens: ['puan', '=', '250', 'print', '"250"', '=='],
      answer: ['puan', '=', '250'],
    },
    task: 'oyuncu adında bir değişken oluştur, değerini "Mühendis" yap ve print(oyuncu) ile ekrana yazdır.',
    hint: 'Değişkene bir isim ver, eşittirle bir metin ata, sonra print ile o ismi yazdır.',
    starterCode: 'oyuncu = "Çaylak"\nprint(oyuncu)',
    solution: 'oyuncu = "Mühendis"\nprint(oyuncu)',
    expectedOutput: 'Mühendis',
  },
  {
    id: 3,
    chapter: 'beginner',
    icon: '🏷️',
    shortTitle: 'Veri Tipleri',
    title: '3. Veri Tipleri (str, int, float, bool)',
    xp: 60,
    description: `
      <p>Python verinin türünü otomatik anlar. Bunu bir pazar etiketi gibi düşünebilirsin: her ürünün üzerinde ne olduğu yazar.</p>
      <p>En temel 4 veri tipi şunlardır:</p>
      <ul>
        <li><code>str</code> (Metin): <code>"Python"</code> — Tırnak içindeki her şey</li>
        <li><code>int</code> (Tam Sayı): <code>42</code>, <code>-5</code></li>
        <li><code>float</code> (Ondalıklı): <code>3.14</code>, <code>9.5</code></li>
        <li><code>bool</code> (Mantıksal): <code>True</code> veya <code>False</code></li>
      </ul>
    `,
    animType: 'type-sorter',
    animData: [
      { val: '"Kod"', type: 'str', color: '#fbbf24' },
      { val: '2026', type: 'int', color: '#38bdf8' },
      { val: '3.14', type: 'float', color: '#a78bfa' },
      { val: 'True', type: 'bool', color: '#4d86f7' },
    ],
    blockQuiz: {
      prompt: 'Python’da "Doğru" anlamına gelen mantıksal (bool) değeri seçerek atamayı tamamla:',
      tokens: ['aktif_mi', '=', 'True', '"True"', 'true', '1'],
      answer: ['aktif_mi', '=', 'True'],
    },
    task: 'yas = 20 ve pi = 3.14 değişkenlerini tanımla; ekrana print(type(yas).__name__) ve print(type(pi).__name__) çıktılarını yazdır.',
    hint: 'İki değişken oluştur. type(...).__name__ ifadesiyle tür adını öğrenip print ile göster.',
    starterCode: 'yas = 20\npi = 3.14\n# type(...).__name__ tipin adını verir\nprint(type(yas).__name__)',
    solution: 'yas = 20\npi = 3.14\nprint(type(yas).__name__)\nprint(type(pi).__name__)',
    expectedOutput: 'int\nfloat',
  },
  {
    id: 4,
    chapter: 'beginner',
    icon: '🧮',
    shortTitle: 'Matematik',
    title: '4. Matematik ve Operatörler',
    xp: 70,
    description: `
      <p>Python güçlü bir hesap makinesidir. Dört temel işlem dışında yazılımda çok işine yarayan 3 özel operatör daha vardır:</p>
      <p>Bunları birer "sihirli tuş" gibi düşünebilirsin: her biri matematikte sık kullanılan ama klavyede tek tuşu olmayan işlemleri tek harfle yapar.</p>
      <ul>
        <li><code>**</code> Üs alma: <code>2 ** 3</code> → <code>8</code> (2'nin 3. kuvveti)</li>
        <li><code>//</code> Tam bölme: <code>10 // 3</code> → <code>3</code> (sadece pay, kalan atılır)</li>
        <li><code>%</code> Mod (Kalan bulma): <code>10 % 3</code> → <code>1</code> (çift/tek ayırır, döngülerde çok işe yarar)</li>
      </ul>
    `,
    animType: 'math-pipeline',
    animData: { left: '17', op: '%', right: '5', result: '2', explain: '17 ÷ 5 = 3, Kalan = 2' },
    blockQuiz: {
      prompt: '3 üssü 4 işlemini hesaplayıp ekrana yazdıran kodu kur:',
      tokens: ['print(', '3', '**', '4', ')', '^', '*'],
      answer: ['print(', '3', '**', '4', ')'],
    },
    task: '25 sayısının 4 ile bölümünden kalanı (%) ve 2 üzeri 5 sonucunu (**) alt alta yazdır.',
    hint: 'Kalan için % işaretini, üs için ** işaretini kullan. Her işlemi ayrı print ile yazdır.',
    starterCode: '# 25 mod 4 ve 2 üssü 5 hesapla\nprint(25 % 4)\n',
    solution: 'print(25 % 4)\nprint(2 ** 5)',
    expectedOutput: '1\n32',
  },
  {
    id: 5,
    chapter: 'beginner',
    icon: '✨',
    shortTitle: 'f-String',
    title: '5. f-String ile Akıllı Metinler',
    xp: 70,
    description: `
      <p>Bir davetiye kartına isim yazarken her seferinde baştan yazmazsın; boşluğa adı koyarsın. f-string de bu işi yapar: metnin içine değişkeni yerleştirir.</p>
      <p>Metnin başına <code>f</code> koy, değişkeni <code>{süslü_parantez}</code> içine yaz. Örneğin: <code>f"Seviye: {seviye}"</code> → <code>"Seviye: 5"</code> olur.</p>
    `,
    animType: 'fstring-merge',
    animData: { varName: 'dil', varVal: '"Python"', template: 'f"Ben {dil} öğreniyorum!"', result: '"Ben Python öğreniyorum!"' },
    blockQuiz: {
      prompt: 'puan değişkenini metnin içine yerleştiren f-string kodunu kur:',
      tokens: ['print(', 'f"Puan: {puan}"', ')', '"Puan: {puan}"', 'f'],
      answer: ['print(', 'f"Puan: {puan}"', ')'],
    },
    task: 'ad = "Ada" ve skor = 95 değişkenlerini kullanarak f-string ile ekrana "Ada: 95 puan" yazdır.',
    hint: 'Metnin başına f koy. Değişkenleri { } içine yazarak metnin içine yerleştir.',
    starterCode: 'ad = "Ada"\nskor = 95\nprint(f"...")',
    solution: 'ad = "Ada"\nskor = 95\nprint(f"{ad}: {skor} puan")',
    expectedOutput: 'Ada: 95 puan',
  },
  {
    id: 6,
    chapter: 'beginner',
    icon: '🔀',
    shortTitle: 'if / else',
    title: '6. Karar Mekanizması (if / elif / else)',
    xp: 80,
    description: `
      <p>Bir trafik ışığına yaklaştığını hayal et: yeşilse geç, sarıysa yavaşla, kırmızıysa dur. Programlar da <code>if</code>, <code>elif</code>, <code>else</code> ile bu kararları verir.</p>
      <p>Python'da <strong>girinti (4 boşluk)</strong> kararın içindeki kodları belirtir. <code>if</code> ilk koşul, <code>elif</code> diğer koşul, <code>else</code> ise hiçbiri tutmazsa çalışacak yoldur.</p>
    `,
    animType: 'branch-if',
    animData: { condition: 'hiz > 120', value: 'hiz = 135', trueText: 'Hız Cezası!', falseText: 'Normal Sürüş' },
    blockQuiz: {
      prompt: 'yas 18 veya büyükse koşulunu doğru şekilde kur:',
      tokens: ['if', 'yas', '>=', '18', ':', '=>', ';'],
      answer: ['if', 'yas', '>=', '18', ':'],
    },
    task: 'sicaklik = 32 olsun. Eğer sicaklik >= 30 ise "Çok Sıcak", elif sicaklik >= 15 ise "Ilık", else ise "Soğuk" yazdır.',
    hint: 'Önce if ile en yüksek sıcaklığı kontrol et. Sonra elif ile ortasını. Hiçbiri tutmazsa else devreye girer.',
    starterCode: 'sicaklik = 32\nif sicaklik >= 30:\n    # Burayı tamamla\n    pass\n',
    solution: 'sicaklik = 32\nif sicaklik >= 30:\n    print("Çok Sıcak")\nelif sicaklik >= 15:\n    print("Ilık")\nelse:\n    print("Soğuk")',
    expectedOutput: 'Çok Sıcak',
  },

  // ==================== BÖLÜM 2: INTERMEDIATE ====================
  {
    id: 7,
    chapter: 'intermediate',
    icon: '🔁',
    shortTitle: 'for Döngüsü',
    title: '7. Tekrarın Gücü: for Döngüsü',
    xp: 90,
    description: `
      <p>Aynı kodu 100 kez alt alta yazmak yerine <code>for</code> döngüsü kullanırız! <code>range(1, 5)</code> ifadesi 1'den başlar, 5'e <strong>kadar</strong> (5 hariç: 1, 2, 3, 4) sayılar üretir.</p>
    `,
    animType: 'loop-track',
    animData: [
      { step: 'Tur 1', val: 'i = 1' },
      { step: 'Tur 2', val: 'i = 2' },
      { step: 'Tur 3', val: 'i = 3' },
      { step: 'Tur 4', val: 'i = 4' },
    ],
    blockQuiz: {
      prompt: '0’dan 4’e kadar 5 kez dönen for döngüsü başlığını kur:',
      tokens: ['for', 'i', 'in', 'range(5)', ':', 'while', 'range(4)'],
      answer: ['for', 'i', 'in', 'range(5)', ':'],
    },
    task: 'for döngüsü ve range(1, 5) kullanarak ekrana alt alta her sayının karesini (1, 4, 9, 16) yazdır.',
    hint: 'range(1, 5) sana 1’den 4’e kadar sayılar verir. Her sayıyı kendisiyle çarpıp yazdır.',
    starterCode: 'for i in range(1, 5):\n    print(i)\n',
    solution: 'for i in range(1, 5):\n    print(i * i)',
    expectedOutput: '1\n4\n9\n16',
  },
  {
    id: 8,
    chapter: 'intermediate',
    icon: '⏳',
    shortTitle: 'while Döngüsü',
    title: '8. Koşullu Döngü: while',
    xp: 90,
    description: `
      <p><code>while</code> döngüsü, belirlenen koşul <code>True</code> olduğu sürece dönmeye devam eder. Sayaç değişkenini güncellemeyi unutursan sonsuz döngüye girersin!</p>
    `,
    animType: 'while-cycle',
    animData: [
      { cond: 'sayac > 0 (3 > 0 ✓)', out: '3' },
      { cond: 'sayac > 0 (2 > 0 ✓)', out: '2' },
      { cond: 'sayac > 0 (1 > 0 ✓)', out: '1' },
      { cond: 'sayac > 0 (0 > 0 ✕)', out: 'Bitti!' },
    ],
    blockQuiz: {
      prompt: 'can değişkeni 0’dan büyük olduğu sürece çalışan while satırını kur:',
      tokens: ['while', 'can', '>', '0', ':', 'for', '<'],
      answer: ['while', 'can', '>', '0', ':'],
    },
    task: 'sayac = 3 ile başla. while döngüsü ile 3, 2, 1 yazdır, döngü bitince "Ateş!" yazdır.',
    hint: 'Döngüden sonraki print satırı girintisiz olmalı. Böylece yalnızca bir kez çalışır.',
    starterCode: 'sayac = 3\nwhile sayac > 0:\n    print(sayac)\n    sayac -= 1\n',
    solution: 'sayac = 3\nwhile sayac > 0:\n    print(sayac)\n    sayac -= 1\nprint("Ateş!")',
    expectedOutput: '3\n2\n1\nAteş!',
  },
  {
    id: 9,
    chapter: 'intermediate',
    icon: '🚂',
    shortTitle: 'Listeler',
    title: '9. Listeler ve İndeksler (list)',
    xp: 100,
    description: `
      <p>Listeler birden fazla veriyi sırayla tutan tren vagonları gibidir: <code>diller = ["Python", "JS", "C++"]</code>.</p>
      <p><strong>Altın Kural:</strong> Programlamada saymaya <strong>0'dan</strong> başlanır! Yani <code>diller[0]</code> ilk elemandır. Sonuna yeni eleman eklemek için <code>.append()</code> kullanılır.</p>
    `,
    animType: 'list-train',
    animData: [
      { idx: 0, val: '"Elma"' },
      { idx: 1, val: '"Muz"' },
      { idx: 2, val: '"Çilek"' },
    ],
    blockQuiz: {
      prompt: 'meyveler listesine "Kivi" ekleyen kodu kur:',
      tokens: ['meyveler', '.append(', '"Kivi"', ')', '.add(', 'push'],
      answer: ['meyveler', '.append(', '"Kivi"', ')'],
    },
    task: 'sayilar = [10, 20, 30] listesine .append(40) ile 40 ekle, sonra ilk elemanı ve listenin uzunluğunu (len) alt alta yazdır.',
    hint: 'Önce .append() ile ekle. İlk elemanın indeksi 0’dır. Uzunluk için len() kullan.',
    starterCode: 'sayilar = [10, 20, 30]\n# 40 ekle, sayilar[0] ve len(sayilar) yazdır\n',
    solution: 'sayilar = [10, 20, 30]\nsayilar.append(40)\nprint(sayilar[0])\nprint(len(sayilar))',
    expectedOutput: '10\n4',
  },
  {
    id: 10,
    chapter: 'intermediate',
    icon: '📖',
    shortTitle: 'Sözlükler',
    title: '10. Sözlükler (dict — Anahtar: Değer)',
    xp: 100,
    description: `
      <p>Listelerde sırayla (0, 1, 2) erişiriz; <strong>sözlüklerde (dict)</strong> ise isim/anahtar ile erişiriz! Gerçek projelerde JSON verileri hep sözlük gibidir.</p>
      <p>Örnek: <code>kullanici = {"ad": "Ece", "rol": "Admin"}</code> → <code>kullanici["ad"]</code> bize <code>"Ece"</code> verir.</p>
    `,
    animType: 'dict-map',
    animData: [
      { key: '"ad"', val: '"Ece"' },
      { key: '"seviye"', val: '12' },
      { key: '"pro"', val: 'True' },
    ],
    blockQuiz: {
      prompt: 'araba sözlüğünden "marka" bilgisini okuyan kodu kur:',
      tokens: ['print(', 'araba', '["marka"]', ')', '[0]', '.marka'],
      answer: ['print(', 'araba', '["marka"]', ')'],
    },
    task: 'profil = {"ad": "Ali", "puan": 80} sözlüğündeki "puan" değerini 100 yap ve ekrana profil["puan"] yazdır.',
    hint: 'Köşeli parantezle anahtarı seç. Sonra = ile yeni değeri ata.',
    starterCode: 'profil = {"ad": "Ali", "puan": 80}\n# puanı 100 yap ve yazdır\n',
    solution: 'profil = {"ad": "Ali", "puan": 80}\nprofil["puan"] = 100\nprint(profil["puan"])',
    expectedOutput: '100',
  },
  {
    id: 11,
    chapter: 'intermediate',
    icon: '⚙️',
    shortTitle: 'Fonksiyonlar',
    title: '11. Fonksiyonlar (def & return)',
    xp: 110,
    description: `
      <p>Büyük yazılımlar küçük, tekrar kullanılabilir parçalardan oluşur. <code>def</code> ile kendi komutunu (fonksiyonunu) tanımlarsın.</p>
      <p><code>return</code> ise fonksiyonun ürettiği sonucu dışarıya geri fırlatır!</p>
    `,
    animType: 'func-machine',
    animData: { input: 'kare(5)', fnName: 'def kare(x): return x*x', output: '25' },
    blockQuiz: {
      prompt: 'topla adında a ve b parametreleri alan fonksiyon tanımını kur:',
      tokens: ['def', 'topla', '(a, b)', ':', 'function', 'return'],
      answer: ['def', 'topla', '(a, b)', ':'],
    },
    task: 'iki_kati(n) adlı bir fonksiyon yaz; n * 2 değerini return etsin. Ardından print(iki_kati(21)) yazdır.',
    hint: 'Fonksiyonun içinde pass yerine return yaz. Gelen sayıyı 2 ile çarp.',
    starterCode: 'def iki_kati(n):\n    # return kullan\n    pass\n\nprint(iki_kati(21))',
    solution: 'def iki_kati(n):\n    return n * 2\n\nprint(iki_kati(21))',
    expectedOutput: '42',
  },

  // ==================== BÖLÜM 3: ADVANCED ====================
  {
    id: 12,
    chapter: 'advanced',
    icon: '🛡️',
    shortTitle: 'Hata Yönetimi',
    title: '12. Çökme Önleyici: try / except',
    xp: 120,
    description: `
      <p>Profesyonel yazılımlarda hatalar programı çökertmez; yakalanır! Örneğin bir sayıyı 0'a bölersen <code>ZeroDivisionError</code> oluşur.</p>
      <p>Riskli kodu <code>try:</code> içine, hata olursa çalışacak B planını <code>except:</code> içine yazarız.</p>
    `,
    animType: 'try-shield',
    animData: { risky: '10 / 0', error: 'ZeroDivisionError', catch: 'except: "Sıfıra bölünemez!"' },
    blockQuiz: {
      prompt: 'Hata yakalama bloğunun doğru anahtar kelimelerini sıraya koy:',
      tokens: ['try:', 'riskli_is()', 'except:', 'hata_coz()', 'catch:', 'finally'],
      answer: ['try:', 'riskli_is()', 'except:', 'hata_coz()'],
    },
    task: 'try içinde 10 / 0 işlemini dene; except bloğunda ekrana "Hata yakalandı" yazdır.',
    hint: 'try:\n    x = 10 / 0\nexcept:\n    print("Hata yakalandı")',
    starterCode: 'try:\n    sonuc = 10 / 0\nexcept:\n    # Buraya yaz\n    pass\n',
    solution: 'try:\n    sonuc = 10 / 0\nexcept:\n    print("Hata yakalandı")',
    expectedOutput: 'Hata yakalandı',
  },
  {
    id: 13,
    chapter: 'advanced',
    icon: '⚡',
    shortTitle: 'List Comp',
    title: '13. Tek Satırda Güç: List Comprehension',
    xp: 130,
    description: `
      <p>Python geliştiricilerinin en sevdiği kısayol! 4 satırlık döngü yerine tek satırda yeni liste üretebilirsin:</p>
      <p><code>[x * 2 for x in range(1, 4)]</code> → <code>[2, 4, 6]</code></p>
      <p>İçine <code>if</code> filtresi bile ekleyebilirsin!</p>
    `,
    animType: 'list-comp',
    animData: { src: '[1, 2, 3, 4]', rule: 'x * 10 if x % 2 == 0', result: '[20, 40]' },
    blockQuiz: {
      prompt: '1’den 3’e sayıların karesini alan List Comprehension yapısını kur:',
      tokens: ['[', 'x**2', 'for x in', 'range(1, 4)', ']', 'while'],
      answer: ['[', 'x**2', 'for x in', 'range(1, 4)', ']'],
    },
    task: 'List comprehension kullanarak 1 ile 6 arasındaki (6 dahil değil) çift sayıların listesini oluştur ve print() ile yazdır.',
    hint: 'Köşeli parantezde sırayla yaz: eklenecek değer, for, sonra if. Çift sayının 2’ye bölümünden kalan 0’dır.',
    starterCode: 'ciftler = []  # Boş listeyi list comprehension ile değiştir\nprint(ciftler)',
    solution: 'ciftler = [x for x in range(1, 6) if x % 2 == 0]\nprint(ciftler)',
    expectedOutput: '[2, 4]',
  },
  {
    id: 14,
    chapter: 'advanced',
    icon: '🏗️',
    shortTitle: 'OOP Sınıflar',
    title: '14. Nesne Yönelimli Programlama (class)',
    xp: 150,
    description: `
      <p>Yazılım mühendisliğinin kalbi <strong>OOP (Object-Oriented Programming)</strong>'dir! Bir <code>class</code> (sınıf), tıpkı bir araba fabrikasındaki kalıp/plan gibidir.</p>
      <p><code>__init__</code> metodu yeni bir nesne doğduğunda çalışan kurucu fonksiyondur; <code>self</code> ise o nesnenin kendisini temsil eder.</p>
    `,
    animType: 'oop-factory',
    animData: { blueprint: 'class Kahraman', obj1: 'k1 = Kahraman("Zeynep")', obj2: 'k2 = Kahraman("Can")' },
    blockQuiz: {
      prompt: 'Robot sınıfının kurucu metodunu (__init__) doğru şekilde kur:',
      tokens: ['def', '__init__', '(self, ad)', ':', 'self.ad', 'class'],
      answer: ['def', '__init__', '(self, ad)', ':'],
    },
    task: 'Araba sınıfı oluştur. __init__(self, marka) ile self.marka = marka yap. a = Araba("Togg") oluşturup print(a.marka) yazdır.',
    hint: 'Sınıfı fonksiyon gibi çağırıp markayı ver. Sonucu değişkende sakla ve .marka ile yazdır.',
    starterCode: 'class Araba:\n    def __init__(self, marka):\n        self.marka = marka\n\n# "Togg" nesnesi oluştur ve markasını yazdır\n',
    solution: 'class Araba:\n    def __init__(self, marka):\n        self.marka = marka\n\na = Araba("Togg")\nprint(a.marka)',
    expectedOutput: 'Togg',
  },
  {
    id: 15,
    chapter: 'advanced',
    icon: '🏆',
    shortTitle: 'FizzBuzz Final',
    title: '15. Mühendislik Finali: Mini FizzBuzz',
    xp: 200,
    description: `
      <p>Tebrikler, son göreve geldin! <strong>FizzBuzz</strong>, gerçek yazılım mühendisliği mülakatlarında sorulan klasik bir algoritmadır.</p>
      <p>1'den 16'ya kadar (16 dahil değil) sayıları gezerken:</p>
      <ul>
        <li>Hem 3'e hem 5'e bölünüyorsa <code>FizzBuzz</code></li>
        <li>Sadece 3'e bölünüyorsa <code>Fizz</code></li>
        <li>Sadece 5'e bölünüyorsa <code>Buzz</code></li>
        <li>Hiçbirine bölünmüyorsa sayının kendisini yazdır!</li>
      </ul>
    `,
    animType: 'loop-track',
    animData: [
      { step: '1', val: '1' },
      { step: '2', val: '2' },
      { step: '3', val: 'Fizz' },
      { step: '4', val: '4' },
      { step: '5', val: 'Buzz' },
    ],
    blockQuiz: {
      prompt: 'Bir sayının hem 3’e hem 5’e tam bölündüğünü kontrol eden koşulu kur:',
      tokens: ['if', 'n % 3 == 0', 'and', 'n % 5 == 0', ':', 'or', '!='],
      answer: ['if', 'n % 3 == 0', 'and', 'n % 5 == 0', ':'],
    },
    task: '1’den 15’e kadar (15 dahil) sayılar için FizzBuzz kuralını çalıştırıp alt alta yazdır.',
    hint: 'Önce en özel durumu kontrol et: sayı hem 3’e hem 5’e bölünüyor mu? İki koşulu and ile birleştir.',
    starterCode: 'for n in range(1, 16):\n    if n % 3 == 0:\n        print("Fizz")\n    elif n % 5 == 0:\n        print("Buzz")\n    else:\n        print(n)\n',
    solution: 'for n in range(1, 16):\n    if n % 3 == 0 and n % 5 == 0:\n        print("FizzBuzz")\n    elif n % 3 == 0:\n        print("Fizz")\n    elif n % 5 == 0:\n        print("Buzz")\n    else:\n        print(n)',
    expectedOutput: '1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz',
  },
];

const chapterDone = (done, chapterId) => LESSONS.filter((l) => l.chapter === chapterId).every((l) => done.has(l.id));

const BADGES = [
  { id: 'first_blood', icon: '🌱', title: 'İlk Adım', desc: 'İlk dersini tamamla', en: { title: 'First Step', desc: 'Complete your first lesson' }, check: (done) => done.size >= 1 },
  { id: 'beginner_master', icon: '🔥', title: 'Temel Usta', desc: 'Python Bölüm 1’i bitir', en: { title: 'Basics Master', desc: 'Finish Python Part 1' }, check: (done) => chapterDone(done, 'beginner') },
  { id: 'loop_hero', icon: '⚙️', title: 'Veri & Döngü Kahramanı', desc: 'Python Bölüm 2’yi bitir', en: { title: 'Data & Loop Hero', desc: 'Finish Python Part 2' }, check: (done) => chapterDone(done, 'intermediate') },
  { id: 'advanced_master', icon: '🛡️', title: 'İleri Seviye Usta', desc: 'Python Bölüm 3’ü bitir', en: { title: 'Advanced Master', desc: 'Finish Python Part 3' }, check: (done) => chapterDone(done, 'advanced') },
  { id: 'engineer', icon: '🏆', title: 'Python Mühendisi', desc: 'Temel Python bölümlerinin tümünü tamamla', en: { title: 'Python Engineer', desc: 'Complete every core Python chapter' }, check: (done) => CHAPTERS.filter((c) => !c.track && !c.extra).every((c) => chapterDone(done, c.id)) },
  { id: 'oop_master', icon: '🧩', title: 'Nesne Mimarı', desc: 'İleri OOP bölümünü bitir', en: { title: 'Object Architect', desc: 'Finish the advanced OOP part' }, check: (done) => chapterDone(done, 'oop-pro') },
  { id: 'algorithmist', icon: '📈', title: 'Algoritmacı', desc: 'Profesyonel Python ve Algoritmalar bölümünü bitir', en: { title: 'Algorithmist', desc: 'Finish Professional Python and Algorithms' }, check: (done) => chapterDone(done, 'pro-practices') },
  { id: 'exam_champion', icon: '🎓', title: 'Sınav Şampiyonu', desc: 'Tüm Python bölüm sınavlarını geç', en: { title: 'Exam Champion', desc: 'Pass every Python part exam' }, check: () => typeof allExamsPassed === 'function' && allExamsPassed() },
  { id: 'js_starter', icon: '⚡', title: 'JavaScript Kaşifi', desc: 'JavaScript Bölüm 1’i bitir', en: { title: 'JavaScript Explorer', desc: 'Finish JavaScript Part 1' }, check: (done) => chapterDone(done, 'js-basics') },
  { id: 'js_master', icon: '🎖️', title: 'JavaScript Ustası', desc: 'Tüm JavaScript derslerini tamamla', en: { title: 'JavaScript Master', desc: 'Complete every JavaScript lesson' }, check: (done) => chapterDone(done, 'js-basics') && chapterDone(done, 'js-core') },
];
