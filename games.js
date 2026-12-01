// Mini Oyunlar: Çıktı Ustası, Hata Avcısı, Kod Yapbozu, Kod Labirenti, Python Hafıza Oyunu.
// İçerik bankaları ve saf mantık (labirent yorumlayıcısı, yapboz kontrolü, ödül tavanı, skor kaydı)
// node'da require edilebilir; tüm Python çıktıları tests/games.test.js içinde gerçek Python 3 ile doğrulanır.
// Veri yalnızca localStorage: pyquest_games_v1. XP yalnız PyQuestApp.awardXp ile (her XP 1 PyCoin de verir).
if (typeof EN === 'object') Object.assign(EN, {
  'Mini Oyunlar': 'Mini Games',
  'Kısa oyunlarla Python pratiği yap. Her yanlıştan sonra kısa bir açıklama göreceksin.': 'Practise Python with short games. After every mistake you get a short explanation.',
  'Zorluk': 'Difficulty',
  'Kolay': 'Easy',
  'Orta': 'Medium',
  'Zor': 'Hard',
  'Önerilen: {level} (tamamladığın {n} Python dersine göre)': 'Recommended: {level} (based on your {n} completed Python lessons)',
  'Önerilen': 'Recommended',
  'Bugünkü oyun XP’si: {xp} / {cap}': 'Game XP today: {xp} / {cap}',
  'En iyi skor: {n}': 'Best score: {n}',
  'Henüz oynamadın': 'Not played yet',
  'Bugün kalan ödül hakkı: {n} / {max}': 'Rewards left today: {n} / {max}',
  'Oyna': 'Play',
  'Oyunlara dön': 'Back to games',
  'Çıktı Ustası': 'Output Master',
  'Kodu oku, çıktısını 4 şıktan seç. 60 saniye, art arda doğrular kombo kazandırır.': 'Read the code and pick its output from 4 choices. 60 seconds; correct streaks build a combo.',
  'Hata Avcısı': 'Bug Hunter',
  'Hatalı satıra tıkla, sonra hatanın nedenini ve düzeltmesini öğren.': 'Click the buggy line, then learn why it fails and how to fix it.',
  'Kod Yapbozu': 'Code Puzzle',
  'Karışık satırları doğru sıraya diz. Girintiler ipucudur.': 'Put the shuffled lines in the right order. Indentation is a clue.',
  'Kod Labirenti': 'Code Maze',
  'Robotu hedefe götüren kısa bir program yaz: ileri(), döngüler, while.': 'Write a short program that takes the robot to the goal: ileri(), loops, while.',
  'Python Hafıza Oyunu': 'Python Memory',
  'Kavramla örneğini eşleştir. Ne kadar az hamle, o kadar çok puan.': 'Match each concept with its example. Fewer moves, more points.',
  'Süre': 'Time',
  'Skor': 'Score',
  'Kombo': 'Combo',
  'Soru {i} / {n}': 'Question {i} / {n}',
  'Bu kod ne yazdırır?': 'What does this code print?',
  'Doğru!': 'Correct!',
  'Yanlış. Doğru cevap:': 'Wrong. Correct answer:',
  'Devam': 'Continue',
  'Süre doldu!': 'Time is up!',
  'Amaç: {goal}': 'Goal: {goal}',
  'Hatalı satırı bul': 'Find the buggy line',
  'Satır {n}': 'Line {n}',
  'Bu satır sorunsuz.': 'This line is fine.',
  'İpucu: program çalışınca {err} hatası veriyor.': 'Hint: running the program raises {err}.',
  'İpucu: program hata vermiyor ama çıktısı yanlış.': 'Hint: the program runs but its output is wrong.',
  'Hatalı satır bulundu!': 'Bug found!',
  'Hatalı satır buydu.': 'This was the buggy line.',
  'Düzeltilmiş hali:': 'Fixed version:',
  'Bulmaca {i} / {n}': 'Puzzle {i} / {n}',
  'Beklenen çıktı:': 'Expected output:',
  'Yukarı taşı': 'Move up',
  'Aşağı taşı': 'Move down',
  'Satırı seç, Alt + ok tuşlarıyla taşı ya da sürükle.': 'Select a line and move it with Alt + arrow keys, or drag it.',
  'Kontrol et': 'Check',
  'Çözümü göster': 'Show solution',
  '{n} / {total} satır doğru yerde.': '{n} / {total} lines are in the right place.',
  'Doğru sıra!': 'Correct order!',
  'Doğru sıra buydu.': 'This was the correct order.',
  '{line}. satır taşındı: {pos}. sıra': 'Line moved to position {pos}',
  'Seviye {n}': 'Level {n}',
  'Komutlar': 'Commands',
  'Programın': 'Your program',
  'Çalıştır': 'Run',
  'Sıfırla': 'Reset',
  'En fazla {n} komut': 'At most {n} commands',
  '{n} komut kullandın': 'You used {n} commands',
  'Robot hedefe ulaştı!': 'The robot reached the goal!',
  'Robot hedefe ulaşamadı. Program bitti ama robot hedefte değil.': 'The program ended but the robot is not on the goal.',
  'Kilitli: önce önceki seviyeyi çöz': 'Locked: solve the previous level first',
  'Çözüldü': 'Solved',
  'Girinti için 4 boşluk kullan. Komut düğmeleri imlecin olduğu yere ekler.': 'Use 4 spaces for indentation. Command buttons insert at the cursor.',
  'Labirent': 'Maze',
  'robot': 'robot',
  'hedef': 'goal',
  'duvar': 'wall',
  'yol': 'path',
  'Hamle': 'Moves',
  'Eşleşen': 'Matched',
  'Kapalı kart': 'Hidden card',
  'Eşleşmedi.': 'Not a match.',
  'Eşleşti!': 'Match!',
  'Oyun bitti': 'Game over',
  'Skorun: {score} / {max}': 'Your score: {score} / {max}',
  'Kusursuz!': 'Perfect!',
  'Yeni en iyi skor!': 'New best score!',
  'En iyi skorun: {n}': 'Your best: {n}',
  'Kazandın: +{xp} XP ve +{xp} PyCoin': 'Earned: +{xp} XP and +{xp} PyCoin',
  'Bugünkü ödül hakkın doldu; bu oyun yine de pratik sayılır.': 'Today’s rewards are used up; this game still counts as practice.',
  'Tekrar oyna': 'Play again',
  'Sonraki seviye': 'Next level',
  'Lobiye dön': 'Back to lobby',
  'Satır {line}: {msg}': 'Line {line}: {msg}',
  'Robot duvara çarptı.': 'The robot hit a wall.',
  'Robot haritanın dışına çıkamaz.': 'The robot cannot leave the map.',
  'Robot çok uzun çalıştı; sonsuz döngü olabilir.': 'The robot ran too long; this may be an infinite loop.',
  'Bilinmeyen komut: {cmd}': 'Unknown command: {cmd}',
  'Girinti 4 boşluğun katı olmalı.': 'Indentation must be a multiple of 4 spaces.',
  'Beklenmeyen girinti.': 'Unexpected indentation.',
  'Blok boş: bu satırdan sonra 4 boşluk içeride bir komut olmalı.': 'Empty block: indent a command 4 spaces under this line.',
  'range() içine 0 ile 20 arasında bir sayı yaz.': 'Put a number between 0 and 20 inside range().',
  'Program boş. Bir komut ekle.': 'The program is empty. Add a command.',
  'En fazla {n} komut kullanabilirsin (şu an {count}).': 'You can use at most {n} commands (now {count}).',
  'Seviye kodu {n} satırı geçemez.': 'The program cannot exceed {n} lines.',
  'program çalıştırılıyor': 'running program',
  // v1 başlangıç / sonuç ekranları
  'Soru': 'Question', 'Bulmaca': 'Puzzle', 'Seviye': 'Level', 'Komut sınırı': 'Command limit', 'Hatalı deneme': 'Failed runs',
  'Çık': 'Exit', 'Oyundan çık': 'Exit the game', 'Oyundan çıkmak istiyor musun?': 'Leave the game?',
  'Bu turdaki ilerlemen kaydedilmez ve ödül verilmez.': 'Progress in this round is not saved and earns no reward.', 'Oyuna devam': 'Keep playing',
  'Nasıl oynanır?': 'How to play', 'Bu zorlukta': 'At this difficulty', 'Henüz yok': 'None yet', 'Çözülen seviye': 'Levels solved',
  'Bugünkü ödül hakkı': 'Rewards left today', 'Bugün kalan oyun XP’si': 'Game XP left today', 'Başla': 'Start',
  'Kazandın': 'Earned', '{n} / 3 yıldız': '{n} / 3 stars', 'İpucu': 'Tip', 'Örnek çözüm': 'Sample solution',
  'Labirent bu sefer çözülemedi': 'The maze was not solved this time', 'Bu sefer olmadı': 'Not this time', 'Tebrikler!': 'Well done!',
  'Yeni seviye çözüldü!': 'New level solved!', 'Yeni rekor!': 'New record!', 'Ödül için en az bir puan gerekir.': 'You need at least one point to earn a reward.',
  'Daha zoru dene: {level}': 'Try harder: {level}', 'Daha kolayı dene: {level}': 'Try easier: {level}',
  'Her deneme öğrenmenin bir parçası. Bir tur daha dene; bu sefer daha iyi gidecek!': 'Every attempt is part of learning. Try one more round; it will go better this time!',
  'Satırları doğru sıraya diz': 'Put the lines in the right order',
  'Kodu oku, ekrana ne yazacağını tahmin et.': 'Read the code and predict what it prints.',
  'Koddaki hatalı satırı bul, nedenini öğren.': 'Find the buggy line and learn why it fails.',
  'Karışık satırları çalışan bir programa dönüştür.': 'Turn shuffled lines into a working program.',
  'Robotu hedefe götüren programı yaz.': 'Write the program that takes the robot to the goal.',
  'Kavramları örnekleriyle eşleştir.': 'Match concepts with their examples.',
  'Kodu satır satır oku ve çıktısını tahmin et.': 'Read the code line by line and predict its output.',
  '4 şıktan birini seç; her cevaptan sonra kısa bir açıklama görürsün.': 'Pick one of 4 choices; every answer comes with a short explanation.',
  'Art arda doğrular kombo puanı getirir; açıklamayı okurken süre durur.': 'Correct streaks earn combo points; the timer pauses while you read the explanation.',
  'Kodun amacını oku, sonra hatalı satıra tıkla.': 'Read what the code should do, then click the buggy line.',
  'İlk denemede bulursan 10, ikinci denemede 5 puan alırsın.': 'Find it on the first try for 10 points, on the second for 5.',
  'Her sorudan sonra düzeltilmiş satırı ve nedenini görürsün.': 'After each question you see the fixed line and why.',
  'Satırları beklenen çıktıyı verecek sıraya diz.': 'Order the lines so they print the expected output.',
  'Girintiler ipucudur: içerideki satır üstündeki bloğa aittir.': 'Indentation is a clue: an indented line belongs to the block above it.',
  '“Kontrol et” kaç satırın doğru yerde olduğunu söyler; her yanlış deneme puanı düşürür.': '“Check” tells you how many lines are in place; every wrong check lowers the score.',
  'Robotu yeşil hedefe götüren bir program yaz.': 'Write a program that takes the robot to the green goal.',
  'Komutlar: ileri(), sola_don(), saga_don(), for döngüsü ve while not hedefte().': 'Commands: ileri(), sola_don(), saga_don(), a for loop and while not hedefte().',
  'Örnek çözüm kadar az komutla bitirirsen tam puan alırsın.': 'Finish with as few commands as the sample solution for full points.',
  'Kartları ikişer ikişer aç ve kavramı örneğiyle eşleştir.': 'Flip two cards at a time and match each concept with its example.',
  'Örnek: len([1, 2, 3]) ile 3 bir çifttir.': 'Example: len([1, 2, 3]) and 3 are a pair.',
  'Ne kadar az hamle, o kadar çok puan.': 'Fewer moves, more points.',
  'Kısayollar: 1–4 şık seçer, Enter devam eder.': 'Shortcuts: 1–4 picks a choice, Enter continues.',
  'Kısayollar: Tab ile satırlar arasında gez, Enter ile seç.': 'Shortcuts: Tab moves between lines, Enter picks one.',
  'Kısayollar: ↑/↓ satır seçer, Alt + ↑/↓ satırı taşır.': 'Shortcuts: ↑/↓ selects a line, Alt + ↑/↓ moves it.',
  'Kısayollar: Ctrl + Enter programı çalıştırır.': 'Shortcuts: Ctrl + Enter runs the program.',
  'Kısayollar: Tab ile kartlar arasında gez, Enter ya da Boşluk kartı açar.': 'Shortcuts: Tab moves between cards, Enter or Space flips one.',
  'Değişkenlerin değerini her satırda bir kenara yazarak ilerle. Zorlanıyorsan bir alt zorlukla ısın.': 'Track each variable’s value line by line. If it feels hard, warm up on an easier level.',
  'Önce hata türünü düşün: NameError yazım, TypeError tür uyuşmazlığı; çıktı yanlışsa mantık hatası vardır.': 'Think about the error type first: NameError is a typo, TypeError a type mismatch; a wrong output means a logic bug.',
  'Önce tanımları (değişken, def, class) yukarı koy; girintili satırları ait oldukları bloğun altına yerleştir.': 'Put definitions (variables, def, class) first; place indented lines under the block they belong to.',
  'Açılan her kartın yerini aklında tut; yeni bir kart açınca eşini önce hatırladığın yerde ara.': 'Remember where every opened card is; when you flip a new one, look for its pair where you remember it.',
  'Havuz: değişkenler, metinler, işlemler': 'Pool: variables, strings, operators',
  'Havuz: döngüler, listeler, sözlükler': 'Pool: loops, lists, dictionaries',
  'Havuz: fonksiyonlar, sınıflar, hatalar': 'Pool: functions, classes, errors',
  '{n} soru': '{n} questions', '{s} saniye süre': '{s} seconds',
  'Yanlış satırdan sonra ipucu ve ikinci hak': 'A hint and a second try after a wrong line',
  'Tek tahmin hakkı, ipucu yok': 'One guess, no hints',
  '{n} bulmaca': '{n} puzzles', '{a}–{b} satırlık kodlar': '{a}–{b} line programs',
  '{n} seviye, sırayla açılır': '{n} levels, unlocked in order',
  'Seviye ipucu baştan görünür': 'The level tip is shown from the start',
  'İpucu yalnız hatalı denemeden sonra': 'Tips only after a failed run',
  'Örnek çözüm {n} hatalı denemeden sonra açılır': 'The sample solution unlocks after {n} failed runs',
  '{n} kart ({p} çift)': '{n} cards ({p} pairs)', 'Eşleşmeyen kartlar {s} sn açık kalır': 'Unmatched cards stay open for {s} s',
});

(function attachGames(root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PyQuestGames = api;
})(globalThis, (root) => {
  const KEY = 'pyquest_games_v1';
  const GAMES = ['output', 'bug', 'puzzle', 'maze', 'memory'];
  const LEVELS = ['easy', 'medium', 'hard'];
  const DAILY_FINISHES = 3;   // oyun başına günde ödüllü bitiriş
  const DAILY_XP_CAP = 60;    // tüm oyunlar için günlük XP tavanı
  const FINISH_XP = 20;       // tek bitirişte en fazla XP

  // ---------- İçerik: Çıktı Ustası ----------
  // c: kod satırları, o: gerçek çıktı (Python 3.12 ile doğrulandı), w: 3 yanlış şık, e: kısa açıklama.
  const OUTPUT = [
    { id: 'o1', l: 'easy', c: ['print(7 // 2)'], o: '3', w: ['3.5', '4', '3.0'], e: '// tam bölmedir: sonucu aşağı yuvarlar, iki int için int döner.' },
    { id: 'o2', l: 'easy', c: ['print(7 % 3)'], o: '1', w: ['2', '0', '2.33'], e: '% kalanı verir: 7 = 3 × 2 + 1.' },
    { id: 'o3', l: 'easy', c: ['print(2 ** 3)'], o: '8', w: ['6', '9', '5'], e: '** üs almadır: 2 × 2 × 2 = 8.' },
    { id: 'o4', l: 'easy', c: ['print("Py" * 3)'], o: 'PyPyPy', w: ['Py3', 'Py Py Py', 'TypeError'], e: 'Bir metni sayıyla çarpmak metni o kadar kez yan yana ekler.' },
    { id: 'o5', l: 'easy', c: ['x = 5', 'x = x + 2', 'print(x)'], o: '7', w: ['5', '52', 'x + 2'], e: 'Sağ taraf önce hesaplanır (5 + 2), sonra x yeni değeri alır.' },
    { id: 'o6', l: 'easy', c: ['print(len("merhaba"))'], o: '7', w: ['6', '8', 'merhaba'], e: 'len() metindeki karakter sayısını verir: m-e-r-h-a-b-a = 7.' },
    { id: 'o7', l: 'easy', c: ['ad = "Ada"', 'print(f"Selam {ad}!")'], o: 'Selam Ada!', w: ['Selam {ad}!', 'Selam ad!', 'Selam Ada'], e: 'f-string içinde {ad} değişkenin değeriyle değiştirilir.' },
    { id: 'o8', l: 'easy', c: ['print("3" + "4")'], o: '34', w: ['7', '3 4', 'TypeError'], e: 'Tırnak içindeki sayılar metindir; + metinleri birleştirir.' },
    { id: 'o9', l: 'easy', c: ['print(10 / 4)'], o: '2.5', w: ['2', '2.0', '3'], e: '/ her zaman ondalıklı (float) sonuç verir.' },
    { id: 'o10', l: 'easy', c: ['print(int("12") + 3)'], o: '15', w: ['123', '12 3', 'TypeError'], e: 'int("12") metni 12 sayısına çevirir, sonra toplama yapılır.' },
    { id: 'o11', l: 'medium', c: ['for i in range(3):', '    print(i)'], o: '0\n1\n2', w: ['1\n2\n3', '0\n1\n2\n3', '3'], e: 'range(3) 0’dan başlar ve 3’ü dahil etmez: 0, 1, 2.' },
    { id: 'o12', l: 'medium', c: ['sayilar = [4, 8, 15]', 'print(sayilar[-1])'], o: '15', w: ['4', '8', 'IndexError'], e: 'Negatif indeks sondan sayar: -1 son eleman.' },
    { id: 'o13', l: 'medium', c: ['s = "python"', 'print(s[1:4])'], o: 'yth', w: ['pyt', 'ytho', 'pyth'], e: 'Dilimleme [1:4] 1, 2, 3. indeksleri alır; bitiş dahil değildir.' },
    { id: 'o14', l: 'medium', c: ['toplam = 0', 'for n in range(1, 5):', '    toplam += n', 'print(toplam)'], o: '10', w: ['15', '6', '4'], e: 'range(1, 5) = 1, 2, 3, 4; toplamları 10.' },
    { id: 'o15', l: 'medium', c: ['x = 7', 'if x > 5:', '    print("büyük")', 'elif x > 3:', '    print("orta")', 'else:', '    print("küçük")'], o: 'büyük', w: ['orta', 'büyük\norta', 'küçük'], e: 'if/elif zincirinde yalnız ilk doğru koşulun bloğu çalışır.' },
    { id: 'o16', l: 'medium', c: ['d = {"a": 1, "b": 2}', 'print(d.get("c", 0))'], o: '0', w: ['None', 'KeyError', '2'], e: 'get() anahtar yoksa hata vermez, verilen varsayılanı (0) döner.' },
    { id: 'o17', l: 'medium', c: ['liste = [3, 1, 2]', 'liste.sort()', 'print(liste)'], o: '[1, 2, 3]', w: ['[3, 1, 2]', 'None', '[3, 2, 1]'], e: 'sort() listeyi yerinde küçükten büyüğe sıralar.' },
    { id: 'o18', l: 'medium', c: ['print(bool(""), bool("0"))'], o: 'False True', w: ['False False', 'True True', 'True False'], e: 'Boş metin False’tur; "0" boş olmayan bir metin olduğu için True.' },
    { id: 'o19', l: 'medium', c: ['i = 0', 'while i < 3:', '    i += 1', 'print(i)'], o: '3', w: ['2', '4', '0'], e: 'Döngü i 3 olunca koşul yanlış olur ve durur; sonra 3 yazılır.' },
    { id: 'o20', l: 'medium', c: ['print(sorted({3, 1, 3, 2}))'], o: '[1, 2, 3]', w: ['[1, 2, 3, 3]', '{1, 2, 3}', '[3, 1, 2]'], e: 'Küme tekrarları atar; sorted() sıralı bir liste döner.' },
    { id: 'o21', l: 'hard', c: ['def f(x, y=2):', '    return x * y', 'print(f(3), f(3, 3))'], o: '6 9', w: ['6 6', '9 9', '5 6'], e: 'y verilmezse varsayılan 2 kullanılır: 3×2 ve 3×3.' },
    { id: 'o22', l: 'hard', c: ['a = [1, 2]', 'b = a', 'b.append(3)', 'print(a)'], o: '[1, 2, 3]', w: ['[1, 2]', '[3]', 'None'], e: 'b = a kopya oluşturmaz; ikisi de aynı listeyi gösterir.' },
    { id: 'o23', l: 'hard', c: ['print([x * x for x in range(4) if x % 2 == 0])'], o: '[0, 4]', w: ['[0, 1, 4, 9]', '[4]', '[1, 9]'], e: 'Yalnız çift x’ler (0 ve 2) alınır, kareleri 0 ve 4.' },
    { id: 'o24', l: 'hard', c: ['t = (1, 2, 3)', 'a, *b = t', 'print(b)'], o: '[2, 3]', w: ['(2, 3)', '2', '[1, 2, 3]'], e: 'Yıldızlı değişken kalan elemanları her zaman bir listede toplar.' },
    { id: 'o25', l: 'hard', c: ['def kare():', '    for i in range(3):', '        yield i * i', 'print(list(kare()))'], o: '[0, 1, 4]', w: ['[0, 1, 2]', '[1, 4, 9]', '0 1 4'], e: 'yield her adımda bir değer üretir; list() hepsini toplar.' },
    { id: 'o26', l: 'hard', c: ['try:', '    print(1 / 0)', 'except ZeroDivisionError:', '    print("sıfıra bölme")', 'finally:', '    print("bitti")'], o: 'sıfıra bölme\nbitti', w: ['bitti', 'sıfıra bölme', 'ZeroDivisionError'], e: 'Hata except bloğunda yakalanır; finally her durumda çalışır.' },
    { id: 'o27', l: 'hard', c: ['kelimeler = ["kivi", "elma", "muz"]', 'print(sorted(kelimeler, key=len))'], o: "['muz', 'kivi', 'elma']", w: ["['elma', 'kivi', 'muz']", "['muz', 'elma', 'kivi']", "['kivi', 'elma', 'muz']"], e: 'Uzunluğa göre sıralanır; eşit uzunluktakiler (kivi, elma) eski sıralarını korur.' },
    { id: 'o28', l: 'hard', c: ['for i, harf in enumerate("ab", 1):', '    print(i, harf)'], o: '1 a\n2 b', w: ['0 a\n1 b', 'a 1\nb 2', '1 ab'], e: 'enumerate(…, 1) saymaya 1’den başlar ve (sıra, eleman) çifti verir.' },
    { id: 'o29', l: 'hard', c: ['class Sayac:', '    def __init__(self):', '        self.n = 0', '    def artir(self):', '        self.n += 1', '        return self', 's = Sayac()', 's.artir().artir()', 'print(s.n)'], o: '2', w: ['1', '0', 'AttributeError'], e: 'artir() nesnenin kendisini döndürdüğü için çağrılar zincirlenir: iki kez artar.' },
    { id: 'o30', l: 'hard', c: ['x = 10', 'def degistir():', '    x = 5', 'degistir()', 'print(x)'], o: '10', w: ['5', 'None', 'UnboundLocalError'], e: 'Fonksiyon içindeki x yerel bir değişkendir; dıştaki x değişmez.' },
  ];

  // ---------- İçerik: Hata Avcısı ----------
  // c: satırlar, b: hatalı satır indeksi, f: düzeltme (o satırın yerine), o: düzeltilmiş kodun çıktısı,
  // r: hatalı kodun verdiği hata adı ya da 'output' (çalışır ama çıktı yanlış), g: kodun amacı, e: açıklama.
  const BUGS = [
    { id: 'b1', l: 'easy', g: 'Ece’yi selamlamalı.', c: ['ad = "Ece"', 'print("Merhaba " + Ad)'], b: 1, f: 'print("Merhaba " + ad)', o: 'Merhaba Ece', r: 'NameError', e: 'Python büyük/küçük harfe duyarlıdır: ad ile Ad farklı isimlerdir.' },
    { id: 'b2', l: 'easy', g: 'Yaşa göre "genç" ya da "yetişkin" yazmalı.', c: ['yas = 15', 'if yas >= 18', '    print("yetişkin")', 'else:', '    print("genç")'], b: 1, f: 'if yas >= 18:', o: 'genç', r: 'SyntaxError', e: 'if satırı iki nokta (:) ile bitmelidir; blok ondan sonra başlar.' },
    { id: 'b3', l: 'easy', g: '"Yaşın: 20" yazmalı.', c: ['yas = 20', 'print("Yaşın: " + yas)'], b: 1, f: 'print("Yaşın: " + str(yas))', o: 'Yaşın: 20', r: 'TypeError', e: 'Metinle sayı + ile birleştirilemez; str() ile sayıyı metne çevir.' },
    { id: 'b4', l: 'easy', g: 'Listenin son elemanını yazdırmalı.', c: ['sayilar = [1, 2, 3]', 'print(sayilar[3])'], b: 1, f: 'print(sayilar[2])', o: '3', r: 'IndexError', e: 'İndeksler 0’dan başlar; 3 elemanlı listenin son indeksi 2’dir.' },
    { id: 'b5', l: 'easy', g: '0, 1, 2 sayılarını yazdırmalı.', c: ['for i in range(3):', 'print(i)'], b: 1, f: '    print(i)', o: '0\n1\n2', r: 'IndentationError', e: 'Döngü gövdesi 4 boşluk içeride olmalıdır.' },
    { id: 'b6', l: 'easy', g: 'x 10 ise "on" yazmalı.', c: ['x = 10', 'if x = 10:', '    print("on")'], b: 1, f: 'if x == 10:', o: 'on', r: 'SyntaxError', e: '= değer atar; karşılaştırma için == kullanılır.' },
    { id: 'b7', l: 'easy', g: 'Metni büyük harfle yazdırmalı: PYTHON.', c: ["mesaj = 'Python'", 'print(mesaj.upper)'], b: 1, f: 'print(mesaj.upper())', o: 'PYTHON', r: 'output', e: 'Metodu çalıştırmak için parantez gerekir; parantezsiz yalnız metodun kendisi yazılır.' },
    { id: 'b8', l: 'medium', g: '1’den 4’e kadar sayıların toplamını (10) yazdırmalı.', c: ['toplam = 0', 'for n in range(1, 5):', '    toplam = n', 'print(toplam)'], b: 2, f: '    toplam += n', o: '10', r: 'output', e: 'toplam = n her turda eski değeri siler; += ile üzerine eklemek gerekir.' },
    { id: 'b9', l: 'medium', g: '3, 2, 1 diye geri saymalı.', c: ['sayac = 3', 'while sayac >= 0:', '    print(sayac)', '    sayac -= 1'], b: 1, f: 'while sayac > 0:', o: '3\n2\n1', r: 'output', e: '>= 0 koşulu 0’ı da yazdırır; döngü sayac 0 olmadan durmalı.' },
    { id: 'b10', l: 'medium', g: '4’ün karesini (16) yazdırmalı.', c: ['def kare(x):', '    x * x', 'print(kare(4))'], b: 1, f: '    return x * x', o: '16', r: 'output', e: 'return yoksa fonksiyon None döner; hesaplanan değeri return ile geri ver.' },
    { id: 'b11', l: 'medium', g: 'Ece’nin notunu yazdırmalı.', c: ['notlar = {"ali": 80, "ece": 95}', 'print(notlar["Ece"])'], b: 1, f: 'print(notlar["ece"])', o: '95', r: 'KeyError', e: 'Sözlük anahtarları birebir eşleşmelidir; "Ece" ile "ece" farklıdır.' },
    { id: 'b12', l: 'medium', g: 'Sıralanmış listeyi yazdırmalı.', c: ['liste = [3, 1, 2]', 'liste = liste.sort()', 'print(liste)'], b: 1, f: 'liste.sort()', o: '[1, 2, 3]', r: 'output', e: 'sort() listeyi yerinde sıralar ve None döner; sonucu geri atama.' },
    { id: 'b13', l: 'medium', g: 'İlk harfi büyütüp "Kitap" yazmalı.', c: ['kelime = "kitap"', 'kelime[0] = "K"', 'print(kelime)'], b: 1, f: 'kelime = "K" + kelime[1:]', o: 'Kitap', r: 'TypeError', e: 'Metinler değiştirilemez (immutable); yeni bir metin oluşturmalısın.' },
    { id: 'b14', l: 'medium', g: '7’nin iki katını (14) yazdırmalı.', c: ['metin = "7"', 'sonuc = metin * 2', 'print(sonuc)'], b: 1, f: 'sonuc = int(metin) * 2', o: '14', r: 'output', e: '"7" * 2 metni tekrarlar ("77"); önce int() ile sayıya çevir.' },
    { id: 'b15', l: 'medium', g: '4 ile 6’nın ortalamasını (5.0) yazdırmalı.', c: ['def ortalama(a, b):', '    return a + b / 2', 'print(ortalama(4, 6))'], b: 1, f: '    return (a + b) / 2', o: '5.0', r: 'output', e: 'Bölme toplamadan önce yapılır; toplamı paranteze al.' },
    { id: 'b16', l: 'hard', g: 'Her çağrı yeni bir liste döndürmeli: [1] sonra [2].', c: ['def ekle(oge, liste=[]):', '    liste.append(oge)', '    return liste', 'print(ekle(1))', 'print(ekle(2))'], b: 0, f: 'def ekle(oge, liste=None):\n    if liste is None:\n        liste = []', o: '[1]\n[2]', r: 'output', e: 'Varsayılan liste bir kez oluşturulur ve çağrılar arasında paylaşılır; None kullan.' },
    { id: 'b17', l: 'hard', g: 'Kedinin adıyla miyavlamalı.', c: ['class Kedi:', '    def __init__(self, ad):', '        ad = ad', '    def selam(self):', '        return "Miyav, ben " + self.ad', 'print(Kedi("Tekir").selam())'], b: 2, f: '        self.ad = ad', o: 'Miyav, ben Tekir', r: 'AttributeError', e: 'Değeri nesneye saklamak için self.ad’a atamalısın; ad = ad hiçbir şey saklamaz.' },
    { id: 'b18', l: 'hard', g: 'Kenarı 3 olan karenin alanını (9) yazdırmalı.', c: ['class Kare:', '    def alan(kenar):', '        return kenar * kenar', 'print(Kare().alan(3))'], b: 1, f: '    def alan(self, kenar):', o: '9', r: 'TypeError', e: 'Metotların ilk parametresi nesnenin kendisi olan self’tir.' },
    { id: 'b19', l: 'hard', g: 'Sayacı bir artırıp 1 yazdırmalı.', c: ['sayac = 0', 'def artir():', '    sayac += 1', 'artir()', 'print(sayac)'], b: 2, f: '    global sayac\n    sayac += 1', o: '1', r: 'UnboundLocalError', e: 'Fonksiyon içinde dıştaki değişkeni değiştirmek için global bildirimi gerekir.' },
    { id: 'b20', l: 'hard', g: 'Geçersiz sayıda 0 yazmalı.', c: ['try:', '    sayi = int("on")', 'except TypeError:', '    sayi = 0', 'print(sayi)'], b: 2, f: 'except ValueError:', o: '0', r: 'ValueError', e: 'int("on") ValueError verir; yanlış hata türünü yakalarsan program çöker.' },
    { id: 'b21', l: 'hard', g: 'İsimleri yaşlarıyla eşleştirmeli: ada 30, can 25.', c: ['isimler = ["ada", "can"]', 'yaslar = [30, 25]', 'for isim, yas in isimler, yaslar:', '    print(isim, yas)'], b: 2, f: 'for isim, yas in zip(isimler, yaslar):', o: 'ada 30\ncan 25', r: 'output', e: 'İki listeyi eleman eleman eşlemek için zip() kullanılır.' },
    { id: 'b22', l: 'hard', g: '4! = 24 yazdırmalı.', c: ['def faktoriyel(n):', '    if n == 0:', '        return 0', '    return n * faktoriyel(n - 1)', 'print(faktoriyel(4))'], b: 2, f: '        return 1', o: '24', r: 'output', e: 'Özyinelemenin temel durumu 0! = 1’dir; 0 dönerse her çarpım 0 olur.' },
    { id: 'b23', l: 'hard', g: 'Sözlüğün anahtar ve değerlerini yazdırmalı.', c: ['d = {"a": 1, "b": 2}', 'for k, v in d:', '    print(k, v)'], b: 1, f: 'for k, v in d.items():', o: 'a 1\nb 2', r: 'ValueError', e: 'Sözlükte for yalnız anahtarları gezer; çiftler için .items() gerekir.' },
  ];

  // ---------- İçerik: Kod Yapbozu ----------
  // c: doğru sıradaki satırlar (girinti dahil), o: çıktı, e: yanlış denemede gösterilen ipucu.
  // Testler, tüm sıralamalar içinde bu çıktıyı yalnız doğru sıranın verdiğini Python ile doğrular.
  const PUZZLES = [
    { id: 'p1', l: 'easy', c: ['ad = "Deniz"', 'selam = "Merhaba " + ad', 'print(selam)'], o: 'Merhaba Deniz', e: 'Bir değişkeni kullanmadan önce tanımlaman gerekir.' },
    { id: 'p2', l: 'easy', c: ['sayi = 4', 'sayi = sayi * 3', 'print(sayi)'], o: '12', e: 'Önce değişken oluşturulur, sonra güncellenir, en son yazdırılır.' },
    { id: 'p3', l: 'easy', c: ['x = 8', 'if x > 5:', '    print("büyük")'], o: 'büyük', e: 'İçeride (girintili) olan satır if’in altına gelir.' },
    { id: 'p4', l: 'easy', c: ['for i in range(3):', '    print(i)', 'print("bitti")'], o: '0\n1\n2\nbitti', e: 'Girintisiz print döngü bittikten sonra bir kez çalışır.' },
    { id: 'p5', l: 'easy', c: ['meyveler = ["elma"]', 'meyveler.append("armut")', 'print(meyveler)'], o: "['elma', 'armut']", e: 'append() listenin sonuna ekler; liste önce var olmalı.' },
    { id: 'p6', l: 'easy', c: ['toplam = 0', 'for n in [2, 4, 6]:', '    toplam += n', 'print(toplam)'], o: '12', e: 'Toplayıcı değişken döngüden önce 0 ile başlatılır.' },
    { id: 'p7', l: 'medium', c: ['def selamla(ad):', '    return "Selam " + ad', 'print(selamla("Can"))'], o: 'Selam Can', e: 'Fonksiyon çağrılmadan önce def ile tanımlanmalıdır.' },
    { id: 'p8', l: 'medium', c: ['sayi = 7', 'if sayi % 2 == 0:', '    print("çift")', 'else:', '    print("tek")'], o: 'tek', e: 'else her zaman if bloğundan sonra gelir.' },
    { id: 'p9', l: 'medium', c: ['sozluk = {}', 'sozluk["a"] = 1', 'sozluk["b"] = 2', 'print(sozluk)'], o: "{'a': 1, 'b': 2}", e: 'Sözlük, anahtarları eklenme sırasıyla tutar.' },
    { id: 'p10', l: 'medium', c: ['kelime = "kod"', 'for harf in kelime:', '    print(harf.upper())'], o: 'K\nO\nD', e: 'for bir metni harf harf gezer; gövde girintilidir.' },
    { id: 'p11', l: 'medium', c: ['sayilar = [5, 3, 9]', 'en_buyuk = sayilar[0]', 'for n in sayilar:', '    if n > en_buyuk:', '        en_buyuk = n', 'print(en_buyuk)'], o: '9', e: 'İç içe bloklar: if döngünün, atama da if’in içinde.' },
    { id: 'p12', l: 'medium', c: ['i = 1', 'while i <= 3:', '    print(i)', '    i += 1'], o: '1\n2\n3', e: 'while döngüsünde sayaç önce kullanılır, sonra artırılır.' },
    { id: 'p13', l: 'medium', c: ['def topla(*sayilar):', '    sonuc = 0', '    for s in sayilar:', '        sonuc += s', '    return sonuc', 'print(topla(1, 2, 3))'], o: '6', e: 'return döngü bittikten sonra, fonksiyon girintisinde gelir.' },
    { id: 'p14', l: 'hard', c: ['class Hesap:', '    def __init__(self, bakiye):', '        self.bakiye = bakiye', 'h = Hesap(100)', 'h.bakiye += 50', 'print(h.bakiye)'], o: '150', e: 'Önce sınıf tanımlanır, sonra nesne oluşturulup kullanılır.' },
    { id: 'p15', l: 'hard', c: ['try:', '    sayi = int("abc")', '    print("sayı:", sayi)', 'except ValueError as hata:', '    print("hata:", type(hata).__name__)', 'finally:', '    print("kontrol bitti")'], o: 'hata: ValueError\nkontrol bitti', e: 'Sıra her zaman try → except → finally’dir; hata çıkınca try’ın kalanı atlanır.' },
    { id: 'p16', l: 'hard', c: ['kareler = [n * n for n in range(1, 4)]', 'for k in kareler:', '    print(k)'], o: '1\n4\n9', e: 'Liste üreteci tek satırda listeyi oluşturur; sonra gezilir.' },
    { id: 'p17', l: 'hard', c: ['def sayac():', '    n = 0', '    while n < 3:', '        n += 1', '        yield n', 'print(list(sayac()))'], o: '[1, 2, 3]', e: 'Üreteç önce sayacı artırır, sonra değeri yield ile verir.' },
    { id: 'p18', l: 'hard', c: ['kelimeler = ["bir", "iki", "bir"]', 'sayim = dict.fromkeys(kelimeler, 0)', 'for k in kelimeler:', '    sayim[k] += 1', 'print(sayim)'], o: "{'bir': 2, 'iki': 1}", e: 'Sayım sözlüğü listeden oluşturulur, sonra döngüde artırılır.' },
    { id: 'p19', l: 'hard', c: ['from math import sqrt', 'kenar = sqrt(16)', 'print(kenar)'], o: '4.0', e: 'import satırı, içe aktarılan isim kullanılmadan önce gelir.' },
    { id: 'p20', l: 'hard', c: ['sayilar = [4, 1, 3]', 'sirali = sorted(sayilar, reverse=True)', 'print(sirali[0], sirali[-1])'], o: '4 1', e: 'sorted() yeni bir liste döner; ondan sonra elemanlara erişilir.' },
  ];

  // ---------- İçerik: Kod Labirenti ----------
  // '#' duvar, '.' yol, 'S' başlangıç (robot sağa bakar), 'G' hedef. limit: en fazla komut, par: örnek çözümün komut sayısı.
  const MAZES = [
    { id: 'm1', grid: ['S..G'], limit: 5, par: 3, tip: 'ileri() robotu baktığı yönde bir kare ilerletir.',
      sample: 'ileri()\nileri()\nileri()' },
    { id: 'm2', grid: ['S..#', '##.#', '##.G'], limit: 9, par: 7, tip: 'saga_don() ve sola_don() robotu olduğu yerde 90 derece döndürür.',
      sample: 'ileri()\nileri()\nsaga_don()\nileri()\nileri()\nsola_don()\nileri()' },
    { id: 'm3', grid: ['S......G'], limit: 3, par: 2, tip: 'Tekrarlanan komutları for i in range(n): bloğuna koy; gövde 4 boşluk içeride.',
      sample: 'for i in range(7):\n    ileri()' },
    { id: 'm4', grid: ['S.###', '#..##', '##..#', '###.G'], limit: 7, par: 6, tip: 'Merdiven deseni: dön, ilerle, geri dön, ilerle. Bunu döngüyle tekrarla.',
      sample: 'ileri()\nfor i in range(3):\n    saga_don()\n    ileri()\n    sola_don()\n    ileri()' },
    { id: 'm5', grid: ['S.........G'], limit: 2, par: 2, tip: 'while not hedefte(): koşul doğru oldukça tekrarlar; kaç adım olduğunu bilmen gerekmez.',
      sample: 'while not hedefte():\n    ileri()' },
    { id: 'm6', grid: ['S...', '###.', '###.', 'G...'], limit: 6, par: 6, tip: 'İç içe döngü: içteki döngü bir kenarı yürür, dıştaki bunu tekrarlar.',
      sample: 'for i in range(2):\n    for j in range(3):\n        ileri()\n    saga_don()\nwhile not hedefte():\n    ileri()' },
    { id: 'm7', grid: ['S####', '..###', '#..##', '##..#', '###.G'], limit: 5, par: 5, tip: 'while gövdesinde birden çok komut olabilir; koşul her turun başında kontrol edilir.',
      sample: 'while not hedefte():\n    saga_don()\n    ileri()\n    sola_don()\n    ileri()' },
    { id: 'm8', grid: ['S.....', '#####.', '......', '.#####', '.....G'], limit: 15, par: 14, tip: 'Uzun yolu parçalara böl: her düz kenar için bir döngü kullan.',
      sample: 'for i in range(5):\n    ileri()\nsaga_don()\nfor i in range(2):\n    ileri()\nsaga_don()\nfor i in range(5):\n    ileri()\nsola_don()\nfor i in range(2):\n    ileri()\nsola_don()\nwhile not hedefte():\n    ileri()' },
  ];

  // ---------- İçerik: Python Hafıza Oyunu ----------
  // a: kavram ya da ifade, b: eşi, t: b’nin Python tipi (type(b).__name__), k: 'eval' (a’nın repr değeri b) ya da 'type' (a, b’nin tipi).
  const PAIRS = [
    { id: 'h1', l: 'easy', k: 'eval', a: 'len([1, 2, 3])', b: '3', t: 'int', e: 'len() listedeki eleman sayısını verir.' },
    { id: 'h2', l: 'easy', k: 'eval', a: '"ab" * 2', b: "'abab'", t: 'str', e: 'Metin × sayı metni tekrarlar.' },
    { id: 'h3', l: 'easy', k: 'eval', a: '2 ** 4', b: '16', t: 'int', e: '** üs alır: 2⁴ = 16.' },
    { id: 'h4', l: 'easy', k: 'eval', a: '19 % 5', b: '4', t: 'int', e: '% kalanı verir: 19 = 5 × 3 + 4.' },
    { id: 'h5', l: 'easy', k: 'eval', a: '"Python"[0]', b: "'P'", t: 'str', e: 'İndeks 0 ilk karakterdir.' },
    { id: 'h6', l: 'easy', k: 'eval', a: 'abs(-7)', b: '7', t: 'int', e: 'abs() mutlak değeri verir.' },
    { id: 'h7', l: 'easy', k: 'type', a: 'list', b: '[1, 2]', t: 'list', e: 'Köşeli parantez liste oluşturur.' },
    { id: 'h8', l: 'easy', k: 'type', a: 'str', b: '"merhaba"', t: 'str', e: 'Tırnak içindeki her şey metindir (str).' },
    { id: 'h9', l: 'easy', k: 'type', a: 'float', b: '3.14', t: 'float', e: 'Ondalık noktalı sayılar float’tır.' },
    { id: 'h10', l: 'medium', k: 'eval', a: '"Python"[-1]', b: "'n'", t: 'str', e: '-1 son karakteri verir.' },
    { id: 'h11', l: 'medium', k: 'eval', a: '[1, 2, 3][1:]', b: '[2, 3]', t: 'list', e: '[1:] 1. indeksten sona kadar dilimler.' },
    { id: 'h12', l: 'medium', k: 'eval', a: 'list(range(3))', b: '[0, 1, 2]', t: 'list', e: 'range(3) 0’dan 3’e kadar (3 hariç) sayar.' },
    { id: 'h13', l: 'medium', k: 'eval', a: '"a,b".split(",")', b: "['a', 'b']", t: 'list', e: 'split() metni ayraçtan bölüp liste yapar.' },
    { id: 'h14', l: 'medium', k: 'eval', a: '"-".join(["x", "y"])', b: "'x-y'", t: 'str', e: 'join() listeyi aradaki metinle birleştirir.' },
    { id: 'h15', l: 'medium', k: 'eval', a: 'max([4, 9, 2])', b: '9', t: 'int', e: 'max() en büyük elemanı verir.' },
    { id: 'h16', l: 'medium', k: 'eval', a: 'sum([1, 2, 3, 4])', b: '10', t: 'int', e: 'sum() elemanları toplar.' },
    { id: 'h17', l: 'medium', k: 'type', a: 'dict', b: '{"ad": "Ece"}', t: 'dict', e: 'Süslü parantez ve anahtar: değer çiftleri sözlüktür.' },
    { id: 'h18', l: 'medium', k: 'type', a: 'tuple', b: '(1, 2)', t: 'tuple', e: 'Normal parantez ve virgül demet (tuple) oluşturur.' },
    { id: 'h19', l: 'hard', k: 'eval', a: 'int("7") + 1', b: '8', t: 'int', e: 'int() metni sayıya çevirir, sonra toplanır.' },
    { id: 'h20', l: 'hard', k: 'eval', a: 'str(5) + "5"', b: "'55'", t: 'str', e: 'str(5) metindir; + iki metni birleştirir.' },
    { id: 'h21', l: 'hard', k: 'eval', a: 'bool([])', b: 'False', t: 'bool', e: 'Boş liste False sayılır.' },
    { id: 'h22', l: 'hard', k: 'eval', a: '3 > 2 and 1 < 5', b: 'True', t: 'bool', e: 'and, iki taraf da doğruysa True verir.' },
    { id: 'h23', l: 'hard', k: 'eval', a: 'round(2.567, 1)', b: '2.6', t: 'float', e: 'round(x, 1) bir ondalık basamağa yuvarlar.' },
    { id: 'h24', l: 'hard', k: 'eval', a: '{"a": 1}.get("b")', b: 'None', t: 'NoneType', e: 'get() anahtar yoksa None döner.' },
    { id: 'h25', l: 'hard', k: 'eval', a: 'len({1, 1, 2})', b: '2', t: 'int', e: 'Küme tekrarları atar: {1, 2}.' },
    { id: 'h26', l: 'hard', k: 'eval', a: '20 // 3', b: '6', t: 'int', e: '// tam bölmedir: 20 / 3 = 6.66 → 6.' },
    { id: 'h27', l: 'hard', k: 'type', a: 'set', b: '{1, 2}', t: 'set', e: 'Anahtarsız süslü parantez küme (set) oluşturur.' },
    { id: 'h28', l: 'hard', k: 'type', a: 'int', b: '42', t: 'int', e: 'Ondalıksız tam sayılar int’tir.' },
  ];

  // ---------- Saf yardımcılar ----------
  const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  const nonNeg = (v) => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  const code = (item) => item.c.join('\n');

  function dateKey(date = new Date()) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
  function shuffle(list, rng = Math.random) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  // Seçilen zorluktan n öğe; yetmezse en yakın zorluklardan tamamlar.
  function pickItems(bank, level, n, rng = Math.random) {
    const target = Math.max(0, LEVELS.indexOf(level));
    const byDistance = [0, 1, 2].flatMap((d) => shuffle(bank.filter((it) => Math.abs(LEVELS.indexOf(it.l) - target) === d), rng));
    return byDistance.slice(0, n);
  }
  function recommendLevel(completedPython) {
    if (completedPython < 12) return 'easy';
    if (completedPython < 40) return 'medium';
    return 'hard';
  }

  // Çıktı Ustası: şıklar karışık; doğru şıkkın indeksi döner.
  function outputChoices(item, rng = Math.random) {
    const choices = shuffle([item.o, ...item.w], rng);
    return { choices, answer: choices.indexOf(item.o) };
  }
  // Kombo puanı: art arda k. doğru için 10 + 2 × min(k-1, 5).
  const comboPoints = (combo) => 10 + 2 * Math.min(Math.max(combo, 1) - 1, 5);
  const outputMax = (n) => Array.from({ length: n }, (_, i) => comboPoints(i + 1)).reduce((s, v) => s + v, 0);

  // Kod Yapbozu: karıştır (çözülmüş halde başlamasın), kontrol et.
  function puzzleShuffle(item, rng = Math.random) {
    const order = item.c.map((_, i) => i);
    for (let tries = 0; tries < 20; tries += 1) {
      const s = shuffle(order, rng);
      if (!checkPuzzle(item, s.map((i) => item.c[i])).solved) return s;
    }
    return order.slice(1).concat(order[0]);
  }
  function checkPuzzle(item, lines) {
    const correct = lines.filter((line, i) => line === item.c[i]).length;
    return { solved: lines.length === item.c.length && correct === item.c.length, correct, total: item.c.length };
  }
  const puzzlePoints = (wrongChecks) => Math.max(2, 10 - 3 * wrongChecks);

  // Hafıza: deste; bir 'type' kartının tipi, destedeki başka bir kartın tipiyle aynıysa (ör. list ↔ [2, 3]) iki eşleşme mümkün olurdu, o yüzden alınmaz.
  function buildDeck(level, pairs = 6, rng = Math.random) {
    const chosen = [];
    for (const p of pickItems(PAIRS, level, PAIRS.length, rng)) {
      if (chosen.length >= pairs) break;
      const clash = chosen.some((q) => (p.k === 'type' && q.t === p.a) || (q.k === 'type' && p.t === q.a));
      if (!clash) chosen.push(p);
    }
    return shuffle(chosen.flatMap((p) => [{ pair: p.id, text: p.a }, { pair: p.id, text: p.b }]), rng);
  }
  const memoryPoints = (moves, pairs) => Math.max(10, 100 - 8 * Math.max(0, moves - pairs));

  // ---------- Kod Labirenti yorumlayıcısı ----------
  // Yalnız şu komutlar: ileri(), sola_don(), saga_don(), for <ad> in range(<0-20>):, while not hedefte():
  // Python çalıştırılmaz; metin satır satır ayrıştırılır. eval/Function yok.
  const MAX_LINES = 60;
  const MAX_STEPS = 500;
  const DIRS = [[0, 1], [1, 0], [0, -1], [-1, 0]]; // doğu, güney, batı, kuzey (saat yönü)

  function mazeError(line, msg, vars) { return { error: { line, msg, vars } }; }

  // Döner: { program: [düğüm], count } ya da { error: { line, msg, vars } }
  function parseMaze(source) {
    const raw = String(source == null ? '' : source).replace(/\r/g, '').replace(/\t/g, '    ').split('\n');
    if (raw.length > MAX_LINES) return mazeError(MAX_LINES + 1, 'Seviye kodu {n} satırı geçemez.', { n: MAX_LINES });
    const lines = [];
    raw.forEach((text, i) => {
      const body = text.replace(/#.*$/, '').replace(/\s+$/, '');
      if (!body.trim()) return;
      const indent = body.length - body.trimStart().length;
      lines.push({ no: i + 1, indent, text: body.trim() });
    });
    if (!lines.length) return mazeError(1, 'Program boş. Bir komut ekle.');
    let pos = 0;
    let count = 0;
    function block(indent) {
      const out = [];
      while (pos < lines.length) {
        const ln = lines[pos];
        if (ln.indent < indent) break;
        if (ln.indent % 4 !== 0) return mazeError(ln.no, 'Girinti 4 boşluğun katı olmalı.');
        if (ln.indent > indent) return mazeError(ln.no, 'Beklenmeyen girinti.');
        pos += 1;
        count += 1;
        let m;
        if (/^ileri\(\)$/.test(ln.text)) out.push({ op: 'move', line: ln.no });
        else if (/^sola_d[oö]n\(\)$/.test(ln.text)) out.push({ op: 'left', line: ln.no });
        else if (/^sa[gğ]a_d[oö]n\(\)$/.test(ln.text)) out.push({ op: 'right', line: ln.no });
        else if ((m = /^for\s+[A-Za-z_]\w*\s+in\s+range\(\s*(\d+)\s*\)\s*:$/.exec(ln.text))) {
          const times = Number(m[1]);
          if (times > 20) return mazeError(ln.no, 'range() içine 0 ile 20 arasında bir sayı yaz.');
          const inner = blockAfter(ln);
          if (inner.error) return inner;
          out.push({ op: 'for', times, body: inner, line: ln.no });
        } else if (/^while\s+not\s+hedefte\(\)\s*:$/.test(ln.text)) {
          const inner = blockAfter(ln);
          if (inner.error) return inner;
          out.push({ op: 'while', body: inner, line: ln.no });
        } else return mazeError(ln.no, 'Bilinmeyen komut: {cmd}', { cmd: ln.text.slice(0, 40) });
      }
      return out;
    }
    function blockAfter(header) {
      const next = lines[pos];
      if (!next || next.indent <= header.indent) return mazeError(header.no, 'Blok boş: bu satırdan sonra 4 boşluk içeride bir komut olmalı.');
      return block(header.indent + 4);
    }
    const program = block(0);
    if (program.error) return program;
    if (pos < lines.length) return mazeError(lines[pos].no, 'Beklenmeyen girinti.');
    return { program, count };
  }

  function findCell(grid, ch) {
    for (let r = 0; r < grid.length; r += 1) {
      const c = grid[r].indexOf(ch);
      if (c >= 0) return { r, c };
    }
    return null;
  }

  // Döner: { ok, solved, count, trace: [{r, c, dir, line}], error? }. trace[0] başlangıç durumudur.
  function runMaze(level, source, { maxSteps = MAX_STEPS } = {}) {
    const parsed = parseMaze(source);
    const start = findCell(level.grid, 'S');
    const goal = findCell(level.grid, 'G');
    const robot = { r: start.r, c: start.c, dir: 0 };
    const trace = [{ ...robot, line: 0 }];
    if (parsed.error) return { ok: false, solved: false, count: 0, trace, error: parsed.error };
    if (level.limit && parsed.count > level.limit) {
      return { ok: false, solved: false, count: parsed.count, trace, error: { line: 0, msg: 'En fazla {n} komut kullanabilirsin (şu an {count}).', vars: { n: level.limit, count: parsed.count } } };
    }
    let steps = 0;
    const atGoal = () => robot.r === goal.r && robot.c === goal.c;
    function exec(nodes) {
      for (const node of nodes) {
        steps += 1;
        if (steps > maxSteps) throw { line: node.line, msg: 'Robot çok uzun çalıştı; sonsuz döngü olabilir.' };
        if (node.op === 'move') {
          const r = robot.r + DIRS[robot.dir][0];
          const c = robot.c + DIRS[robot.dir][1];
          if (r < 0 || r >= level.grid.length || c < 0 || c >= level.grid[r].length) throw { line: node.line, msg: 'Robot haritanın dışına çıkamaz.' };
          if (level.grid[r][c] === '#') throw { line: node.line, msg: 'Robot duvara çarptı.' };
          robot.r = r; robot.c = c;
          trace.push({ ...robot, line: node.line });
        } else if (node.op === 'left' || node.op === 'right') {
          robot.dir = (robot.dir + (node.op === 'right' ? 1 : 3)) % 4;
          trace.push({ ...robot, line: node.line });
        } else if (node.op === 'for') {
          for (let i = 0; i < node.times; i += 1) exec(node.body);
        } else if (node.op === 'while') {
          while (!atGoal()) {
            steps += 1;
            if (steps > maxSteps) throw { line: node.line, msg: 'Robot çok uzun çalıştı; sonsuz döngü olabilir.' };
            exec(node.body);
          }
        }
      }
    }
    try {
      exec(parsed.program);
    } catch (err) {
      if (!err || typeof err.msg !== 'string') throw err;
      return { ok: false, solved: false, count: parsed.count, trace, error: err };
    }
    return { ok: true, solved: atGoal(), count: parsed.count, trace };
  }
  const mazePoints = (count, level) => (count <= level.par ? 15 : 10);

  // ---------- Kayıt ve ödül ----------
  function freshState(date) {
    return { best: {}, maze: {}, level: null, daily: { date, finishes: {}, xp: 0 } };
  }
  function normalizeState(raw, date) {
    const s = freshState(date);
    if (!isObj(raw)) return s;
    GAMES.forEach((g) => { if (isObj(raw.best) && nonNeg(raw.best[g])) s.best[g] = nonNeg(raw.best[g]); });
    if (isObj(raw.maze)) MAZES.forEach((m) => { if (nonNeg(raw.maze[m.id])) s.maze[m.id] = nonNeg(raw.maze[m.id]); });
    if (LEVELS.includes(raw.level)) s.level = raw.level;
    const d = raw.daily;
    // Saat geri alınırsa (kayıtlı gün bugünden ileride) o günün tavanı korunur.
    if (isObj(d) && typeof d.date === 'string' && d.date >= date && isObj(d.finishes)) {
      s.daily.date = d.date;
      GAMES.forEach((g) => { if (nonNeg(d.finishes[g])) s.daily.finishes[g] = Math.min(nonNeg(d.finishes[g]), 99); });
      s.daily.xp = Math.min(nonNeg(d.xp), DAILY_XP_CAP);
    }
    return s;
  }
  function rewardsLeft(state, game) { return Math.max(0, DAILY_FINISHES - (state.daily.finishes[game] || 0)); }
  function xpLeft(state) { return Math.max(0, DAILY_XP_CAP - state.daily.xp); }

  // Bitirişi kaydeder (state'i değiştirir). Döner: { xp, newBest, best }.
  // XP yalnız oyunun ilk 3 bitirişinde ve günlük toplam tavan içinde verilir; skor 0 ise XP yok.
  function recordFinish(state, { game, score, max, mazeId, mazeCount }) {
    if (!GAMES.includes(game)) return { xp: 0, newBest: false, best: 0 };
    const s = Math.max(0, Math.floor(Number(score) || 0));
    const m = Math.max(1, Math.floor(Number(max) || 1));
    let xp = 0;
    if (rewardsLeft(state, game) > 0 && s > 0) xp = Math.min(Math.max(2, Math.round((FINISH_XP * Math.min(s, m)) / m)), xpLeft(state));
    state.daily.finishes[game] = (state.daily.finishes[game] || 0) + 1;
    state.daily.xp += xp;
    const prev = state.best[game] || 0;
    let newBest = false;
    if (game === 'maze') {
      if (mazeId && nonNeg(mazeCount) && (!state.maze[mazeId] || mazeCount < state.maze[mazeId])) state.maze[mazeId] = nonNeg(mazeCount);
      state.best.maze = Object.keys(state.maze).length; // labirentte "en iyi" = çözülen seviye sayısı
      newBest = state.best.maze > prev;
    } else if (s > prev) {
      state.best[game] = s;
      newBest = true;
    }
    return { xp, newBest, best: state.best[game] || 0 };
  }
  function mazeUnlocked(state, index) { return index === 0 || !!state.maze[MAZES[index - 1].id]; }

  // ---------- Zorluk kuralları ----------
  // Her zorluk soru havuzunu (pickItems), sayıyı ve süre/hak gibi kuralları değiştirir; başlangıç ekranı bunları gösterir.
  const RULES = {
    output: { easy: { count: 8, time: 75 }, medium: { count: 10, time: 60 }, hard: { count: 10, time: 45 } },
    bug: { easy: { count: 5, tries: 2 }, medium: { count: 6, tries: 2 }, hard: { count: 7, tries: 1 } },
    puzzle: { easy: { count: 3 }, medium: { count: 4 }, hard: { count: 5 } },
    maze: { easy: { tip: true, reveal: 1 }, medium: { tip: true, reveal: 2 }, hard: { tip: false, reveal: 3 } },
    memory: { easy: { pairs: 6, peek: 1400 }, medium: { pairs: 8, peek: 1100 }, hard: { pairs: 10, peek: 800 } },
  };
  const rulesFor = (game, level) => (RULES[game] && (RULES[game][level] || RULES[game].medium)) || {};
  // Yıldız: skor oranına göre 0–3; 0 yıldız başarısızlık ekranıdır.
  function starsFor(score, max) {
    const r = Math.max(0, Number(score) || 0) / Math.max(1, Number(max) || 1);
    return r >= 0.9 ? 3 : r >= 0.6 ? 2 : r >= 0.3 ? 1 : 0;
  }
  // Sonuç ekranındaki zorluk önerisi: 3 yıldızda bir üst, başarısızlıkta ya da 1 yıldızda bir alt zorluk.
  function suggestLevel(level, stars, failed) {
    const i = LEVELS.indexOf(level);
    if (i < 0) return null;
    if (!failed && stars === 3 && i < LEVELS.length - 1) return LEVELS[i + 1];
    if ((failed || stars <= 1) && i > 0) return LEVELS[i - 1];
    return null;
  }

  // ---------- Tarayıcı katmanı ----------
  /* global t, highlightCode */
  const tr = (text, vars) => (typeof t === 'function' ? t(text, vars) : text);
  // Uygulama globalleri (Icons, SoundFX, Animator, LESSONS, completedIds) const/let ile tanımlı; window'da değiller.
  /* global Icons, SoundFX, Animator, LESSONS, completedIds, LOCALE */
  function glob(name) {
    switch (name) {
      case 'Icons': return typeof Icons !== 'undefined' ? Icons : root.Icons;
      case 'SoundFX': return typeof SoundFX !== 'undefined' ? SoundFX : root.SoundFX;
      case 'Animator': return typeof Animator !== 'undefined' ? Animator : root.Animator;
      case 'LESSONS': return typeof LESSONS !== 'undefined' ? LESSONS : root.LESSONS;
      case 'completedIds': return typeof completedIds !== 'undefined' ? completedIds : root.completedIds;
      default: return undefined;
    }
  }
  const doc = () => root.document;
  let cleanup = null;      // açık oyunun zamanlayıcılarını durdurur
  let current = null;      // { game, mazeIndex? }

  function load() {
    let raw = null;
    try { raw = JSON.parse(root.localStorage.getItem(KEY)); } catch (_) { raw = null; }
    return normalizeState(raw, dateKey());
  }
  function save(state) { try { root.localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) { /* depolama yoksa kayıt atlanır */ } }

  function completedPython() {
    const done = glob('completedIds') instanceof Set ? glob('completedIds') : new Set();
    const lessons = Array.isArray(glob('LESSONS')) ? glob('LESSONS') : [];
    return lessons.filter((l) => l && l.track !== 'js' && done.has(l.id)).length;
  }
  function currentLevel(state) { return state.level || recommendLevel(completedPython()); }
  const levelName = (l) => tr({ easy: 'Kolay', medium: 'Orta', hard: 'Zor' }[l]);
  function setLevel(l) { const s = load(); s.level = l; save(s); }

  function el(tag, className, text) {
    if (root.PyQuestUI) return root.PyQuestUI.el(tag, className, text);
    const node = doc().createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  const iconCache = new Map();
  function icon(name, size = 20) {
    const span = el('span', 'game-icon');
    span.setAttribute('aria-hidden', 'true');
    const icons = glob('Icons');
    if (icons && typeof icons.svg === 'function') {
      // SVG ayrıştırması bir kez; sonraki kullanımlar kopyalanır.
      const key = `${name}:${size}`;
      if (!iconCache.has(key)) { const tpl = document.createElement('template'); tpl.innerHTML = icons.svg(name, size); iconCache.set(key, tpl.content); }
      span.appendChild(iconCache.get(key).cloneNode(true));
    }
    return span;
  }
  function button(label, kind, onClick, iconName) {
    const b = el('button', `duo-btn small-btn ${kind || 'duo-ghost'}`);
    b.type = 'button';
    if (iconName) b.appendChild(icon(iconName, 16));
    b.appendChild(el('span', '', label));
    if (onClick) b.addEventListener('click', onClick);
    return b;
  }
  // Oyun/patron görseli: ikon (ya da patron glifi) + CSS halkaları.
  function art(iconName, glyph) {
    const box = el('div', `game-art${glyph ? ' is-glyph' : ''}`);
    box.setAttribute('aria-hidden', 'true');
    if (glyph) box.appendChild(el('span', 'game-art-glyph', glyph));
    else box.appendChild(icon(iconName, 36));
    return box;
  }
  // Kod bloğu: içerik bizim sabit bankamızdan; highlightCode HTML'i kaçışlı üretir.
  function codeBlock(text, className = 'game-code') {
    const pre = el('pre', className);
    const c = el('code');
    if (typeof highlightCode === 'function') c.innerHTML = highlightCode(text, 'python');
    else c.textContent = text;
    pre.appendChild(c);
    return pre;
  }
  function sound(name, arg) { try { const fx = glob('SoundFX'); if (fx && typeof fx[name] === 'function') fx[name](arg); } catch (_) { /* ses yoksa sessiz */ } }
  const reduced = () => (root.PyQuestUI ? root.PyQuestUI.reducedMotion() : false);
  function feedback(box, kind, title, parts = []) {
    box.replaceChildren();
    box.className = `game-feedback is-${kind}`;
    const head = el('strong', 'game-feedback-title');
    head.append(icon(kind === 'ok' ? 'check' : 'info', 16), el('span', '', title));
    box.appendChild(head);
    parts.forEach((p) => box.appendChild(typeof p === 'string' ? el('p', '', p) : p));
  }
  function stat(label, value, iconName) {
    const box = el('div', 'game-stat');
    const lab = el('span', 'game-stat-label');
    if (iconName) lab.appendChild(icon(iconName, 12));
    lab.appendChild(el('span', '', label));
    box.appendChild(lab);
    const v = el('strong', 'game-stat-value', String(value));
    box.appendChild(v);
    return { box, set: (x) => { v.textContent = String(x); } };
  }

  const META = {
    output: {
      title: 'Çıktı Ustası', desc: 'Kodu oku, çıktısını 4 şıktan seç. 60 saniye, art arda doğrular kombo kazandırır.', icon: 'terminal',
      intro: 'Kodu oku, ekrana ne yazacağını tahmin et.',
      how: ['Kodu satır satır oku ve çıktısını tahmin et.', '4 şıktan birini seç; her cevaptan sonra kısa bir açıklama görürsün.', 'Art arda doğrular kombo puanı getirir; açıklamayı okurken süre durur.'],
      keys: 'Kısayollar: 1–4 şık seçer, Enter devam eder.',
      tip: 'Değişkenlerin değerini her satırda bir kenara yazarak ilerle. Zorlanıyorsan bir alt zorlukla ısın.',
    },
    bug: {
      title: 'Hata Avcısı', desc: 'Hatalı satıra tıkla, sonra hatanın nedenini ve düzeltmesini öğren.', icon: 'search',
      intro: 'Koddaki hatalı satırı bul, nedenini öğren.',
      how: ['Kodun amacını oku, sonra hatalı satıra tıkla.', 'İlk denemede bulursan 10, ikinci denemede 5 puan alırsın.', 'Her sorudan sonra düzeltilmiş satırı ve nedenini görürsün.'],
      keys: 'Kısayollar: Tab ile satırlar arasında gez, Enter ile seç.',
      tip: 'Önce hata türünü düşün: NameError yazım, TypeError tür uyuşmazlığı; çıktı yanlışsa mantık hatası vardır.',
    },
    puzzle: {
      title: 'Kod Yapbozu', desc: 'Karışık satırları doğru sıraya diz. Girintiler ipucudur.', icon: 'puzzle',
      intro: 'Karışık satırları çalışan bir programa dönüştür.',
      how: ['Satırları beklenen çıktıyı verecek sıraya diz.', 'Girintiler ipucudur: içerideki satır üstündeki bloğa aittir.', '“Kontrol et” kaç satırın doğru yerde olduğunu söyler; her yanlış deneme puanı düşürür.'],
      keys: 'Kısayollar: ↑/↓ satır seçer, Alt + ↑/↓ satırı taşır.',
      tip: 'Önce tanımları (değişken, def, class) yukarı koy; girintili satırları ait oldukları bloğun altına yerleştir.',
    },
    maze: {
      title: 'Kod Labirenti', desc: 'Robotu hedefe götüren kısa bir program yaz: ileri(), döngüler, while.', icon: 'map',
      intro: 'Robotu hedefe götüren programı yaz.',
      how: ['Robotu yeşil hedefe götüren bir program yaz.', 'Komutlar: ileri(), sola_don(), saga_don(), for döngüsü ve while not hedefte().', 'Örnek çözüm kadar az komutla bitirirsen tam puan alırsın.'],
      keys: 'Kısayollar: Ctrl + Enter programı çalıştırır.',
      tip: '',
    },
    memory: {
      title: 'Python Hafıza Oyunu', desc: 'Kavramla örneğini eşleştir. Ne kadar az hamle, o kadar çok puan.', icon: 'layers',
      intro: 'Kavramları örnekleriyle eşleştir.',
      how: ['Kartları ikişer ikişer aç ve kavramı örneğiyle eşleştir.', 'Örnek: len([1, 2, 3]) ile 3 bir çifttir.', 'Ne kadar az hamle, o kadar çok puan.'],
      keys: 'Kısayollar: Tab ile kartlar arasında gez, Enter ya da Boşluk kartı açar.',
      tip: 'Açılan her kartın yerini aklında tut; yeni bir kart açınca eşini önce hatırladığın yerde ara.',
    },
  };
  const POOL = {
    easy: 'Havuz: değişkenler, metinler, işlemler',
    medium: 'Havuz: döngüler, listeler, sözlükler',
    hard: 'Havuz: fonksiyonlar, sınıflar, hatalar',
  };
  // Başlangıç ekranında "bu zorlukta ne değişir" satırları: [ikon, metin].
  function ruleLines(game, level) {
    const r = rulesFor(game, level);
    const lines = [];
    if (game === 'output') lines.push(['list', tr('{n} soru', { n: r.count })], ['clock', tr('{s} saniye süre', { s: r.time })]);
    else if (game === 'bug') lines.push(['list', tr('{n} soru', { n: r.count })], ['bulb', r.tries > 1 ? tr('Yanlış satırdan sonra ipucu ve ikinci hak') : tr('Tek tahmin hakkı, ipucu yok')]);
    else if (game === 'puzzle') {
      const lens = PUZZLES.filter((p) => p.l === level).map((p) => p.c.length);
      lines.push(['list', tr('{n} bulmaca', { n: r.count })], ['layers', tr('{a}–{b} satırlık kodlar', { a: Math.min(...lens), b: Math.max(...lens) })]);
    } else if (game === 'maze') {
      lines.push(['map', tr('{n} seviye, sırayla açılır', { n: MAZES.length })],
        ['bulb', r.tip ? tr('Seviye ipucu baştan görünür') : tr('İpucu yalnız hatalı denemeden sonra')],
        ['key', tr('Örnek çözüm {n} hatalı denemeden sonra açılır', { n: r.reveal })]);
    } else if (game === 'memory') {
      const sec = (r.peek / 1000).toLocaleString(typeof LOCALE === 'string' ? LOCALE : undefined);
      lines.push(['grid', tr('{n} kart ({p} çift)', { n: r.pairs * 2, p: r.pairs })], ['clock', tr('Eşleşmeyen kartlar {s} sn açık kalır', { s: sec })]);
    }
    if (game !== 'maze') lines.push(['book', tr(POOL[level])]);
    return lines;
  }

  function host() { return doc() && doc().getElementById('games-root'); }
  function stop() { if (cleanup) { try { cleanup(); } catch (_) { /* yoksay */ } } cleanup = null; }

  // Zorluk seçici (lobi ve başlangıç ekranı ortak).
  function levelPicker(level, onPick) {
    const diff = el('fieldset', 'games-diff');
    diff.appendChild(el('legend', '', tr('Zorluk')));
    const seg = el('div', 'games-seg');
    const rec = recommendLevel(completedPython());
    LEVELS.forEach((l) => {
      const label = el('label', 'games-seg-opt');
      const input = el('input');
      input.type = 'radio';
      input.name = 'games-level';
      input.value = l;
      input.checked = l === level;
      input.addEventListener('change', () => { setLevel(l); onPick(l); host()?.querySelector(`input[name="games-level"][value="${l}"]`)?.focus(); });
      label.appendChild(input);
      label.appendChild(el('span', '', levelName(l)));
      if (l === rec) label.appendChild(el('small', 'games-rec', tr('Önerilen')));
      seg.appendChild(label);
    });
    diff.appendChild(seg);
    return diff;
  }

  // ---------- Ortak ekran parçaları (patron savaşları da kullanır) ----------
  // Başlangıç ekranı: görsel, başlık, nasıl oynanır, ek bloklar, özet değerler, kısayol ipucu, büyük Başla.
  function introCard({ art: artNode, kicker, title, desc, howTitle, howTo = [], blocks = [], stats = [], keys, startLabel, onStart, backLabel, onBack }) {
    const card = el('section', 'game-intro');
    card.setAttribute('aria-label', title);
    const back = button(backLabel, 'duo-ghost game-back', onBack, 'arrowLeft');
    const hero = el('div', 'game-intro-hero');
    const copy = el('div', 'game-intro-copy');
    if (kicker) copy.appendChild(el('p', 'game-kicker', kicker));
    copy.appendChild(el('h2', 'game-intro-title', title));
    if (desc) copy.appendChild(el('p', 'game-intro-desc', desc));
    hero.append(artNode, copy);
    const cols = el('div', 'game-intro-cols');
    const how = el('div', 'game-block');
    how.appendChild(el('h3', 'game-block-title', howTitle || tr('Nasıl oynanır?')));
    const ol = el('ol', 'game-how');
    howTo.forEach((h) => ol.appendChild(el('li', '', h)));
    how.appendChild(ol);
    cols.append(how, ...blocks);
    const dl = el('dl', 'game-intro-stats');
    stats.forEach(({ label, value, iconName }) => {
      const d = el('div', 'game-intro-stat');
      const dt = el('dt');
      if (iconName) dt.appendChild(icon(iconName, 14));
      dt.appendChild(el('span', '', label));
      d.append(dt, el('dd', '', String(value)));
      dl.appendChild(d);
    });
    const foot = el('div', 'game-intro-foot');
    const k = el('p', 'game-keys');
    if (keys) k.append(icon('info', 14), el('span', '', keys));
    const start = el('button', 'duo-btn duo-cyan game-start-btn');
    start.type = 'button';
    start.append(icon('play', 18), el('span', '', startLabel));
    start.addEventListener('click', onStart);
    foot.append(k, start);
    card.append(back, hero, cols);
    if (stats.length) card.appendChild(dl);
    card.appendChild(foot);
    return card;
  }
  function ruleList(lines) {
    const ul = el('ul', 'game-rules');
    lines.forEach(([ic, text]) => { const li = el('li'); li.append(icon(ic, 14), el('span', '', text)); ul.appendChild(li); });
    return ul;
  }
  function coinIcon() { const c = el('span', 'pq-coin'); c.setAttribute('aria-hidden', 'true'); return c; }

  // Sonuç ekranı: yıldız, skor, rozetler, ödül (ya da not), cesaretlendirme + ipucu, eylemler.
  function resultCard({ art: artNode, kicker, title, failed = false, stars = null, score = null, chips = [], reward = null, rewardNote = '', message = '', tip = null, extra = null, actions = [] }) {
    const card = el('section', `game-result-screen${failed ? ' is-failed' : ''}`);
    card.setAttribute('aria-labelledby', 'game-result-title');
    card.appendChild(artNode);
    if (kicker) card.appendChild(el('p', 'game-kicker', kicker));
    const h = el('h2', 'game-result-title', title);
    h.id = 'game-result-title';
    card.appendChild(h);
    if (stars !== null) {
      const row = el('div', 'game-stars');
      row.setAttribute('role', 'img');
      row.setAttribute('aria-label', tr('{n} / 3 yıldız', { n: stars }));
      for (let i = 0; i < 3; i += 1) {
        const s = el('span', `game-star${i < stars ? ' is-on' : ''}`);
        s.style.setProperty('--i', String(i));
        s.appendChild(icon('star', 30));
        row.appendChild(s);
      }
      card.appendChild(row);
    }
    if (score) {
      const sc = el('p', 'game-result-score');
      sc.append(el('span', 'game-result-label', score.label || tr('Skor')), el('strong', '', String(score.value)));
      if (score.max !== undefined) sc.appendChild(el('span', 'game-result-max', `/ ${score.max}`));
      card.appendChild(sc);
    }
    if (chips.length) {
      const row = el('div', 'game-chips');
      chips.forEach((c) => {
        const chip = el('span', `game-chip${c.kind ? ` is-${c.kind}` : ''}`);
        if (c.icon) chip.appendChild(icon(c.icon, 14));
        chip.appendChild(el('span', '', c.text));
        row.appendChild(chip);
      });
      card.appendChild(row);
    }
    if (reward) {
      const r = el('p', 'game-reward');
      r.append(el('span', 'game-reward-label', tr('Kazandın')), el('span', 'game-reward-pill', `+${reward.xp} XP`));
      const coin = el('span', 'game-reward-pill is-coin', `+${reward.coins} PyCoin`);
      coin.appendChild(coinIcon());
      r.appendChild(coin);
      card.appendChild(r);
    } else if (rewardNote) card.appendChild(el('p', 'game-reward-note', rewardNote));
    if (extra) card.appendChild(extra);
    if (message) card.appendChild(el('p', 'game-result-msg', message));
    if (tip && (tip.text || tip.code)) {
      const box = el('div', 'game-tip');
      const head = el('strong', 'game-tip-title');
      head.append(icon('bulb', 16), el('span', '', tip.title || tr('İpucu')));
      box.appendChild(head);
      if (tip.text) box.appendChild(el('p', '', tip.text));
      if (tip.code) box.appendChild(codeBlock(tip.code, 'game-code is-small'));
      card.appendChild(box);
    }
    const bar = el('div', 'game-result-actions');
    actions.forEach((a) => {
      const b = button(a.label, a.kind === 'primary' ? 'duo-cyan' : 'duo-ghost', a.onClick, a.icon);
      if (a.kind === 'primary') b.classList.remove('small-btn');
      bar.appendChild(b);
    });
    card.appendChild(bar);
    return card;
  }

  // ---------- Lobi ----------
  function renderLobby() {
    stop();
    current = null;
    const root0 = host();
    if (!root0) return;
    const state = load();
    const level = currentLevel(state);
    const rec = recommendLevel(completedPython());
    root0.replaceChildren();
    root0.className = 'games';

    const head = el('header', 'games-head');
    const copy = el('div');
    copy.appendChild(el('h2', '', tr('Mini Oyunlar')));
    copy.appendChild(el('p', 'games-sub', tr('Kısa oyunlarla Python pratiği yap. Her yanlıştan sonra kısa bir açıklama göreceksin.')));
    head.appendChild(copy);
    const daily = el('div', 'games-daily');
    daily.appendChild(el('span', '', tr('Bugünkü oyun XP’si: {xp} / {cap}', { xp: state.daily.xp, cap: DAILY_XP_CAP })));
    const bar = el('div', 'games-bar');
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-valuemin', '0');
    bar.setAttribute('aria-valuemax', String(DAILY_XP_CAP));
    bar.setAttribute('aria-valuenow', String(state.daily.xp));
    bar.setAttribute('aria-label', tr('Bugünkü oyun XP’si: {xp} / {cap}', { xp: state.daily.xp, cap: DAILY_XP_CAP }));
    const fill = el('span', 'games-bar-fill');
    fill.style.width = `${Math.round((state.daily.xp / DAILY_XP_CAP) * 100)}%`;
    bar.appendChild(fill);
    daily.appendChild(bar);
    head.appendChild(daily);
    root0.appendChild(head);

    const diff = levelPicker(level, () => renderLobby());
    diff.appendChild(el('p', 'games-hint', tr('Önerilen: {level} (tamamladığın {n} Python dersine göre)', { level: levelName(rec), n: completedPython() })));
    root0.appendChild(diff);

    const grid = el('div', 'games-grid');
    GAMES.forEach((g) => {
      const meta = META[g];
      const card = el('article', 'game-card');
      card.dataset.game = g;
      const top = el('div', 'game-card-top');
      const badge = el('span', 'game-card-icon');
      badge.appendChild(icon(meta.icon, 20));
      top.appendChild(badge);
      top.appendChild(el('h3', '', tr(meta.title)));
      card.appendChild(top);
      card.appendChild(el('p', 'game-card-desc', tr(meta.desc)));
      const info = el('ul', 'game-card-info');
      const best = state.best[g] || 0;
      info.appendChild(el('li', '', g === 'maze'
        ? `${tr('Çözüldü')}: ${Object.keys(state.maze).length} / ${MAZES.length}`
        : (best ? tr('En iyi skor: {n}', { n: best }) : tr('Henüz oynamadın'))));
      info.appendChild(el('li', '', tr('Bugün kalan ödül hakkı: {n} / {max}', { n: xpLeft(state) > 0 ? rewardsLeft(state, g) : 0, max: DAILY_FINISHES })));
      card.appendChild(info);
      const play = button(tr('Oyna'), 'duo-cyan', () => renderIntro(g), 'play');
      play.setAttribute('aria-label', `${tr('Oyna')}: ${tr(meta.title)}`);
      card.appendChild(play);
      grid.appendChild(card);
    });
    root0.appendChild(grid);
  }

  // ---------- Başlangıç ekranı ----------
  function renderIntro(game, opts = {}) {
    stop();
    current = null;
    const root0 = host();
    if (!root0 || !META[game]) return;
    const state = load();
    const level = currentLevel(state);
    const meta = META[game];
    root0.replaceChildren();
    root0.className = `games is-intro game-${game}`;
    const levelBlock = el('div', 'game-block');
    levelBlock.appendChild(el('h3', 'game-block-title', tr('Bu zorlukta')));
    levelBlock.appendChild(levelPicker(level, () => renderIntro(game, opts)));
    levelBlock.appendChild(ruleList(ruleLines(game, level)));
    const solved = Object.keys(state.maze).length;
    const best = game === 'maze' ? `${solved} / ${MAZES.length}` : (state.best[game] ? String(state.best[game]) : tr('Henüz yok'));
    const left = xpLeft(state) > 0 ? rewardsLeft(state, game) : 0;
    const card = introCard({
      art: art(meta.icon),
      kicker: tr('Mini Oyunlar'),
      title: tr(meta.title),
      desc: tr(meta.intro),
      howTo: meta.how.map((h) => tr(h)),
      blocks: [levelBlock],
      stats: [
        { label: game === 'maze' ? tr('Çözülen seviye') : tr('En iyi skor'), value: best, iconName: 'trophy' },
        { label: tr('Bugünkü ödül hakkı'), value: `${left} / ${DAILY_FINISHES}`, iconName: 'gem' },
        { label: tr('Bugün kalan oyun XP’si'), value: `${xpLeft(state)} / ${DAILY_XP_CAP}`, iconName: 'zap' },
      ],
      keys: tr(meta.keys),
      startLabel: tr('Başla'),
      onStart: () => startGame(game, opts),
      backLabel: tr('Oyunlara dön'),
      onBack: renderLobby,
    });
    root0.appendChild(card);
    if (!root0.contains(doc().activeElement)) card.querySelector('.game-start-btn').focus();
  }

  // ---------- Oyun ekranı iskeleti: tutarlı üst şerit + ilerleme çubuğu + gövde ----------
  function shell(game, stats = [], level = null) {
    stop();
    const root0 = host();
    root0.replaceChildren();
    root0.className = `games is-playing game-${game}`;
    const top = el('div', 'game-top');
    const exit = button(tr('Çık'), 'duo-ghost game-exit', confirmExit, 'arrowLeft');
    exit.setAttribute('aria-label', tr('Oyundan çık'));
    const title = el('div', 'game-top-title');
    title.append(icon(META[game].icon, 18), el('h2', 'game-title', tr(META[game].title)));
    if (level) title.appendChild(el('span', `game-level-pill is-${level}`, levelName(level)));
    const bar = el('div', 'game-stats');
    stats.forEach((s) => bar.appendChild(s.box));
    top.append(exit, title, bar);
    const track = el('div', 'game-track');
    track.setAttribute('aria-hidden', 'true');
    const fill = el('span', 'game-track-fill');
    track.appendChild(fill);
    const body = el('div', 'game-body');
    root0.append(top, track, body);
    const progress = (done, total) => { fill.style.transform = `scaleX(${total ? Math.min(1, done / total) : 0})`; };
    progress(0, 1);
    return { body, progress };
  }

  async function confirmExit() {
    const ui = root.PyQuestUI;
    const ok = !ui || await ui.confirm({
      title: tr('Oyundan çıkmak istiyor musun?'),
      message: tr('Bu turdaki ilerlemen kaydedilmez ve ödül verilmez.'),
      confirmLabel: tr('Çık'), cancelLabel: tr('Oyuna devam'), danger: true,
    });
    if (ok && host()?.classList.contains('is-playing')) renderLobby();
  }

  function startGame(game, opts = {}) {
    current = { game, ...opts };
    const level = currentLevel(load());
    if (game === 'output') playOutput(level);
    else if (game === 'bug') playBug(level);
    else if (game === 'puzzle') playPuzzle(level);
    else if (game === 'maze') playMaze(opts.mazeIndex ?? firstOpenMaze(), level);
    else if (game === 'memory') playMemory(level);
  }
  function firstOpenMaze() {
    const s = load();
    const i = MAZES.findIndex((m) => !s.maze[m.id]);
    return i < 0 ? 0 : i;
  }

  function finish(game, score, max, perfect, extra = {}) {
    stop();
    const state = load();
    const level = currentLevel(state);
    const res = recordFinish(state, { game, score, max, mazeId: extra.mazeId, mazeCount: extra.mazeCount });
    save(state);
    if (res.xp > 0 && root.PyQuestApp && typeof root.PyQuestApp.awardXp === 'function') root.PyQuestApp.awardXp(res.xp);
    try { root.dispatchEvent(new root.CustomEvent('pyquest:game-finished', { detail: { game, score, max, perfect: !!perfect } })); } catch (_) { /* yoksay */ }
    const stars = starsFor(score, max);
    const failed = !!extra.timedOut || stars === 0;
    if (!failed && (perfect || res.newBest)) sound('success');
    if (perfect && !reduced() && glob('Animator')?.launchConfetti) glob('Animator').launchConfetti();
    renderResult({ game, level, score, max, perfect, stars, failed, timedOut: !!extra.timedOut, res, mazeIndex: extra.mazeIndex });
  }

  const ENCOURAGE = 'Her deneme öğrenmenin bir parçası. Bir tur daha dene; bu sefer daha iyi gidecek!';
  // o: { game, level, score, max, perfect, stars, failed, timedOut, gaveUp, res, mazeIndex }
  function renderResult(o) {
    const root0 = host();
    if (!root0) return;
    current = { game: o.game, result: true };
    root0.replaceChildren();
    root0.className = `games is-result game-${o.game}`;
    const meta = META[o.game];
    const title = o.timedOut ? tr('Süre doldu!')
      : o.gaveUp ? tr('Labirent bu sefer çözülemedi')
        : o.failed ? tr('Bu sefer olmadı')
          : o.perfect ? tr('Kusursuz!') : tr('Tebrikler!');
    const chips = [];
    if (o.res && o.res.newBest) chips.push({ text: o.game === 'maze' ? tr('Yeni seviye çözüldü!') : tr('Yeni rekor!'), kind: 'best', icon: 'trophy' });
    else if (o.res && o.game !== 'maze') chips.push({ text: tr('En iyi skorun: {n}', { n: o.res.best }), icon: 'trophy' });
    if (o.game !== 'maze') chips.push({ text: levelName(o.level), icon: 'activity' });
    let rewardNote = '';
    if (o.res && o.res.xp <= 0) rewardNote = o.score > 0 ? tr('Bugünkü ödül hakkın doldu; bu oyun yine de pratik sayılır.') : tr('Ödül için en az bir puan gerekir.');
    let tip = null;
    if (o.failed) {
      const lvl = o.game === 'maze' ? MAZES[o.mazeIndex] : null;
      tip = lvl ? { text: tr(lvl.tip), code: o.gaveUp ? lvl.sample : '', title: o.gaveUp ? tr('Örnek çözüm') : tr('İpucu') } : { text: tr(meta.tip) };
    }
    const actions = [];
    const again = { label: tr('Tekrar oyna'), kind: 'primary', icon: 'replay', onClick: () => startGame(o.game, o.game === 'maze' ? { mazeIndex: o.mazeIndex } : {}) };
    if (o.game === 'maze' && !o.failed && o.mazeIndex + 1 < MAZES.length) {
      actions.push({ label: tr('Sonraki seviye'), kind: 'primary', icon: 'arrowRight', onClick: () => startGame('maze', { mazeIndex: o.mazeIndex + 1 }) }, { ...again, kind: 'ghost' });
    } else actions.push(again);
    actions.push({ label: tr('Oyunlara dön'), kind: 'ghost', icon: 'grid', onClick: renderLobby });
    const sug = o.game === 'maze' ? null : suggestLevel(o.level, o.stars, o.failed);
    if (sug) {
      const harder = LEVELS.indexOf(sug) > LEVELS.indexOf(o.level);
      actions.push({
        label: tr(harder ? 'Daha zoru dene: {level}' : 'Daha kolayı dene: {level}', { level: levelName(sug) }),
        kind: 'ghost', icon: harder ? 'zap' : 'sprout',
        onClick: () => { setLevel(sug); renderIntro(o.game); },
      });
    }
    const card = resultCard({
      art: art(meta.icon),
      kicker: tr(meta.title),
      title,
      failed: o.failed,
      stars: o.gaveUp ? null : o.stars,
      score: o.gaveUp ? null : { value: o.score, max: o.max },
      chips,
      reward: o.res && o.res.xp > 0 ? { xp: o.res.xp, coins: o.res.xp } : null,
      rewardNote,
      message: o.failed ? tr(ENCOURAGE) : '',
      tip,
      actions,
    });
    root0.appendChild(card);
    card.querySelector('.game-result-actions .duo-btn')?.focus();
  }

  // ---------- 1. Çıktı Ustası ----------
  function playOutput(level) {
    const rules = rulesFor('output', level);
    const items = pickItems(OUTPUT, level, rules.count);
    const max = outputMax(items.length);
    const qS = stat(tr('Soru'), `1/${items.length}`, 'list');
    const time = stat(tr('Süre'), rules.time, 'clock');
    const scoreS = stat(tr('Skor'), 0, 'star');
    const comboS = stat(tr('Kombo'), '×0', 'flame');
    const { body, progress } = shell('output', [qS, time, scoreS, comboS], level);
    let index = 0; let score = 0; let combo = 0; let correctCount = 0; let left = rules.time; let paused = false; let ended = false;
    const timer = root.setInterval(() => {
      // görünüm kapalıyken ya da bir pencere (çıkış onayı) açıkken süre durur
      if (paused || ended || !host() || host().offsetParent === null || doc().querySelector('dialog[open]')) return;
      left -= 1;
      time.set(left);
      time.box.classList.toggle('is-low', left <= 10);
      if (left <= 0) end(true);
    }, 1000);
    let keyHandler = null;
    cleanup = () => { root.clearInterval(timer); if (keyHandler) doc().removeEventListener('keydown', keyHandler); };

    function end(timeout) {
      if (ended) return;
      ended = true;
      finish('output', score, max, correctCount === items.length, { timedOut: timeout });
    }
    function show() {
      if (index >= items.length) { end(false); return; }
      const item = items[index];
      const { choices, answer } = outputChoices(item);
      qS.set(`${index + 1}/${items.length}`);
      progress(index, items.length);
      body.replaceChildren();
      body.appendChild(el('h3', 'game-q', tr('Bu kod ne yazdırır?')));
      body.appendChild(codeBlock(code(item)));
      const list = el('div', 'game-choices');
      list.setAttribute('role', 'group');
      list.setAttribute('aria-label', tr('Bu kod ne yazdırır?'));
      const fb = el('div', 'game-feedback');
      fb.setAttribute('aria-live', 'polite');
      const buttons = choices.map((text, i) => {
        const b = el('button', 'game-choice');
        b.type = 'button';
        b.appendChild(el('kbd', 'game-key', String(i + 1)));
        b.appendChild(el('pre', 'game-choice-text', text));
        b.addEventListener('click', () => pickAnswer(i));
        list.appendChild(b);
        return b;
      });
      body.appendChild(list);
      body.appendChild(fb);
      buttons[0].focus();
      let answered = false;
      function pickAnswer(i) {
        if (answered || ended) return;
        answered = true;
        paused = true; // açıklama okunurken süre durur
        buttons.forEach((b, j) => { b.disabled = true; if (j === answer) b.classList.add('is-right'); });
        if (i === answer) {
          combo += 1; correctCount += 1;
          score += comboPoints(combo);
          sound(combo > 1 ? 'combo' : 'success', combo);
          feedback(fb, 'ok', tr('Doğru!'), [tr(item.e)]);
        } else {
          combo = 0;
          buttons[i].classList.add('is-wrong');
          sound('error');
          const right = el('pre', 'game-inline-code', item.o);
          feedback(fb, 'bad', tr('Yanlış. Doğru cevap:'), [right, tr(item.e)]);
        }
        scoreS.set(score);
        comboS.set(`×${combo}`);
        comboS.box.classList.toggle('is-hot', combo >= 3);
        progress(index + 1, items.length);
        const next = button(tr('Devam'), 'duo-cyan', () => { paused = false; index += 1; show(); }, 'arrowRight');
        fb.appendChild(next);
        next.focus();
      }
      if (keyHandler) doc().removeEventListener('keydown', keyHandler);
      keyHandler = (e) => {
        if (e.altKey || e.ctrlKey || e.metaKey || doc().querySelector('dialog[open]')) return;
        const n = Number(e.key);
        if (n >= 1 && n <= 4 && !answered) { e.preventDefault(); pickAnswer(n - 1); }
      };
      doc().addEventListener('keydown', keyHandler);
    }
    show();
  }

  // ---------- 2. Hata Avcısı ----------
  function playBug(level) {
    const rules = rulesFor('bug', level);
    const items = pickItems(BUGS, level, rules.count);
    const max = items.length * 10;
    const qS = stat(tr('Soru'), `1/${items.length}`, 'list');
    const scoreS = stat(tr('Skor'), 0, 'star');
    const { body, progress } = shell('bug', [qS, scoreS], level);
    let index = 0; let score = 0; let firstTry = 0;
    function show() {
      if (index >= items.length) { finish('bug', score, max, firstTry === items.length); return; }
      const item = items[index];
      let misses = 0; let done = false;
      qS.set(`${index + 1}/${items.length}`);
      progress(index, items.length);
      body.replaceChildren();
      body.appendChild(el('h3', 'game-q', tr('Hatalı satırı bul')));
      body.appendChild(el('p', 'game-goal', tr('Amaç: {goal}', { goal: item.g })));
      const list = el('ol', 'bug-lines');
      const fb = el('div', 'game-feedback');
      fb.setAttribute('aria-live', 'polite');
      const rows = item.c.map((line, i) => {
        const li = el('li');
        const b = el('button', 'bug-line');
        b.type = 'button';
        b.setAttribute('aria-label', `${tr('Satır {n}', { n: i + 1 })}: ${line.trim()}`);
        b.appendChild(el('span', 'bug-no', String(i + 1)));
        const c = el('code', 'bug-code');
        if (typeof highlightCode === 'function') c.innerHTML = highlightCode(line, 'python');
        else c.textContent = line;
        b.appendChild(c);
        b.addEventListener('click', () => pick(i));
        li.appendChild(b);
        list.appendChild(li);
        return b;
      });
      body.appendChild(list);
      body.appendChild(fb);
      rows[0].focus();
      function reveal(found) {
        done = true;
        rows.forEach((b) => { b.disabled = true; });
        rows[item.b].classList.add('is-right');
        const fix = el('div', 'bug-fix');
        fix.appendChild(el('span', '', tr('Düzeltilmiş hali:')));
        fix.appendChild(codeBlock(item.f, 'game-code is-small'));
        feedback(fb, found ? 'ok' : 'bad', found ? tr('Hatalı satır bulundu!') : tr('Hatalı satır buydu.'), [tr(item.e), fix]);
        progress(index + 1, items.length);
        const next = button(tr('Devam'), 'duo-cyan', () => { index += 1; show(); }, 'arrowRight');
        fb.appendChild(next);
        next.focus();
      }
      function pick(i) {
        if (done || rows[i].disabled) return;
        if (i === item.b) {
          const pts = misses === 0 ? 10 : 5;
          score += pts;
          if (misses === 0) firstTry += 1;
          scoreS.set(score);
          sound('success');
          reveal(true);
          return;
        }
        misses += 1;
        sound('error');
        rows[i].classList.add('is-wrong');
        rows[i].disabled = true;
        if (misses >= rules.tries) { reveal(false); return; }
        const hint = item.r === 'output'
          ? tr('İpucu: program hata vermiyor ama çıktısı yanlış.')
          : tr('İpucu: program çalışınca {err} hatası veriyor.', { err: item.r });
        feedback(fb, 'bad', tr('Bu satır sorunsuz.'), [hint]);
        rows.find((b) => !b.disabled)?.focus();
      }
    }
    show();
  }

  // ---------- 3. Kod Yapbozu ----------
  function playPuzzle(level) {
    const rules = rulesFor('puzzle', level);
    const items = pickItems(PUZZLES, level, rules.count);
    const max = items.length * 10;
    const qS = stat(tr('Bulmaca'), `1/${items.length}`, 'list');
    const scoreS = stat(tr('Skor'), 0, 'star');
    const { body, progress } = shell('puzzle', [qS, scoreS], level);
    let index = 0; let score = 0; let clean = 0;
    function show() {
      if (index >= items.length) { finish('puzzle', score, max, clean === items.length); return; }
      const item = items[index];
      let order = puzzleShuffle(item).map((i) => item.c[i]);
      let wrong = 0; let done = false; let dragFrom = -1;
      qS.set(`${index + 1}/${items.length}`);
      progress(index, items.length);
      body.replaceChildren();
      body.appendChild(el('h3', 'game-q', tr('Satırları doğru sıraya diz')));
      const expect = el('div', 'puzzle-expect');
      expect.appendChild(el('span', '', tr('Beklenen çıktı:')));
      expect.appendChild(el('pre', 'game-inline-code', item.o));
      body.appendChild(expect);
      body.appendChild(el('p', 'game-hint', tr('Satırı seç, Alt + ok tuşlarıyla taşı ya da sürükle.')));
      const list = el('ol', 'puzzle-lines');
      const live = el('p', 'sr-only');
      live.setAttribute('aria-live', 'polite');
      const fb = el('div', 'game-feedback');
      fb.setAttribute('aria-live', 'polite');
      const actions = el('div', 'game-actions');
      const check = button(tr('Kontrol et'), 'duo-cyan', onCheck, 'check');
      const giveUp = button(tr('Çözümü göster'), 'duo-ghost', () => complete(false), 'key');
      actions.append(giveUp, check);

      function move(from, to, focus = true) {
        if (done || to < 0 || to >= order.length || from === to) return;
        const [line] = order.splice(from, 1);
        order.splice(to, 0, line);
        draw(focus ? to : -1);
        live.textContent = tr('{line}. satır taşındı: {pos}. sıra', { line: from + 1, pos: to + 1 });
      }
      function draw(focusIndex = -1) {
        list.replaceChildren();
        order.forEach((line, i) => {
          const li = el('li', 'puzzle-line');
          li.tabIndex = 0;
          li.draggable = !done;
          li.setAttribute('aria-label', `${i + 1}. ${line.trim()}`);
          li.appendChild(el('span', 'puzzle-grip', '⋮⋮')).setAttribute('aria-hidden', 'true');
          const c = el('code', 'puzzle-code');
          if (typeof highlightCode === 'function') c.innerHTML = highlightCode(line, 'python');
          else c.textContent = line;
          li.appendChild(c);
          const up = button('', 'duo-ghost puzzle-move', () => move(i, i - 1), 'chevLeft');
          up.setAttribute('aria-label', `${tr('Yukarı taşı')}: ${line.trim()}`);
          up.disabled = done || i === 0;
          const down = button('', 'duo-ghost puzzle-move is-down', () => move(i, i + 1), 'chevLeft');
          down.setAttribute('aria-label', `${tr('Aşağı taşı')}: ${line.trim()}`);
          down.disabled = done || i === order.length - 1;
          li.append(up, down);
          li.addEventListener('keydown', (e) => {
            if (e.target !== li) return;
            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
              e.preventDefault();
              const to = i + (e.key === 'ArrowUp' ? -1 : 1);
              if (e.altKey) move(i, to);
              else list.children[to]?.focus();
            }
          });
          li.addEventListener('dragstart', (e) => { dragFrom = i; li.classList.add('is-dragging'); try { e.dataTransfer.setData('text/plain', String(i)); e.dataTransfer.effectAllowed = 'move'; } catch (_) { /* yoksay */ } });
          li.addEventListener('dragend', () => { li.classList.remove('is-dragging'); dragFrom = -1; });
          li.addEventListener('dragover', (e) => { if (dragFrom >= 0) { e.preventDefault(); li.classList.add('is-over'); } });
          li.addEventListener('dragleave', () => li.classList.remove('is-over'));
          li.addEventListener('drop', (e) => { e.preventDefault(); li.classList.remove('is-over'); if (dragFrom >= 0) move(dragFrom, i, false); });
          if (done) li.classList.add(item.c[i] === line ? 'is-right' : 'is-wrong');
          list.appendChild(li);
        });
        if (focusIndex >= 0) list.children[focusIndex]?.focus();
      }
      function onCheck() {
        const res = checkPuzzle(item, order);
        if (res.solved) { complete(true); return; }
        wrong += 1;
        sound('error');
        feedback(fb, 'bad', tr('{n} / {total} satır doğru yerde.', { n: res.correct, total: res.total }), [tr(item.e)]);
      }
      function complete(solved) {
        done = true;
        if (solved) {
          const pts = puzzlePoints(wrong);
          score += pts;
          if (wrong === 0) clean += 1;
          scoreS.set(score);
          sound('success');
        } else order = item.c.slice();
        draw();
        actions.replaceChildren();
        progress(index + 1, items.length);
        feedback(fb, solved ? 'ok' : 'bad', solved ? tr('Doğru sıra!') : tr('Doğru sıra buydu.'), [tr(item.e)]);
        const next = button(tr('Devam'), 'duo-cyan', () => { index += 1; show(); }, 'arrowRight');
        fb.appendChild(next);
        next.focus();
      }
      body.append(list, live, actions, fb);
      draw(0);
    }
    show();
  }

  // ---------- 4. Kod Labirenti ----------
  function playMaze(levelIndex, level) {
    const rules = rulesFor('maze', level);
    const state = load();
    let mi = Math.min(Math.max(0, levelIndex), MAZES.length - 1);
    if (!mazeUnlocked(state, mi)) mi = firstOpenMaze();
    current = { game: 'maze', mazeIndex: mi };
    const lvl = MAZES[mi];
    const levelS = stat(tr('Seviye'), `${mi + 1}/${MAZES.length}`, 'map');
    const limitS = stat(tr('Komut sınırı'), lvl.limit, 'list');
    const triesS = stat(tr('Hatalı deneme'), 0, 'activity');
    const { body, progress } = shell('maze', [levelS, limitS, triesS], level);
    progress(Object.keys(state.maze).length, MAZES.length);
    let anim = null;
    let fails = 0;
    cleanup = () => { if (anim) root.clearTimeout(anim); };

    const levels = el('nav', 'maze-levels');
    levels.setAttribute('aria-label', tr('Labirent'));
    MAZES.forEach((m, i) => {
      const open = mazeUnlocked(state, i);
      const b = button(String(i + 1), `duo-ghost maze-level${i === mi ? ' is-current' : ''}${state.maze[m.id] ? ' is-solved' : ''}`, () => startGame('maze', { mazeIndex: i }), open ? (state.maze[m.id] ? 'check' : '') : 'lock');
      b.disabled = !open;
      b.setAttribute('aria-label', `${tr('Seviye {n}', { n: i + 1 })}${state.maze[m.id] ? ` – ${tr('Çözüldü')}` : ''}${open ? '' : ` – ${tr('Kilitli: önce önceki seviyeyi çöz')}`}`);
      if (i === mi) b.setAttribute('aria-current', 'step');
      levels.appendChild(b);
    });
    body.appendChild(levels);

    const layout = el('div', 'maze-layout');
    const left = el('div', 'maze-board-wrap');
    left.appendChild(el('h3', 'game-q', `${tr('Seviye {n}', { n: mi + 1 })} · ${tr('En fazla {n} komut', { n: lvl.limit })}`));
    if (rules.tip) left.appendChild(el('p', 'game-hint', tr(lvl.tip)));
    const board = el('div', 'maze-board');
    board.setAttribute('role', 'img');
    board.style.setProperty('--cols', String(lvl.grid[0].length));
    const cells = [];
    lvl.grid.forEach((row, r) => {
      cells.push([]);
      [...row].forEach((ch) => {
        const cell = el('div', `maze-cell${ch === '#' ? ' is-wall' : ''}${ch === 'G' ? ' is-goal' : ''}`);
        cells[r].push(cell);
        board.appendChild(cell);
      });
    });
    // Robot: ok ikonu, yön transform ile döner.
    const robot = el('div', 'maze-robot');
    robot.setAttribute('aria-hidden', 'true');
    robot.appendChild(icon('arrowRight', 20));
    left.appendChild(board);
    layout.appendChild(left);

    const right = el('div', 'maze-editor');
    right.appendChild(el('h3', 'game-q', tr('Komutlar')));
    const palette = el('div', 'maze-palette');
    const editorId = 'maze-code';
    const label = el('label', 'game-q', tr('Programın'));
    label.htmlFor = editorId;
    const area = el('textarea', 'maze-code');
    area.id = editorId;
    area.spellcheck = false;
    area.rows = 10;
    area.value = '';
    area.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); if (!run.disabled) onRun(); } });
    function insert(snippet) {
      const start = area.selectionStart ?? area.value.length;
      const before = area.value.slice(0, start);
      const lineStart = before.lastIndexOf('\n') + 1;
      const currentLine = before.slice(lineStart);
      const indent = (/^ */.exec(currentLine) || [''])[0];
      const prefix = currentLine.trim() ? `\n${indent}` : '';
      const text = prefix + snippet.split('\n').join(`\n${indent}`);
      area.setRangeText(text, start, area.selectionEnd ?? start, 'end');
      area.focus();
    }
    [['ileri()', 'ileri()'], ['sola_don()', 'sola_don()'], ['saga_don()', 'saga_don()'],
      ['for i in range(n):', 'for i in range(2):\n    '], ['while not hedefte():', 'while not hedefte():\n    ']]
      .forEach(([labelText, snippet]) => palette.appendChild(button(labelText, 'duo-ghost maze-cmd', () => insert(snippet))));
    right.appendChild(palette);
    right.appendChild(label);
    right.appendChild(area);
    right.appendChild(el('p', 'game-hint', tr('Girinti için 4 boşluk kullan. Komut düğmeleri imlecin olduğu yere ekler.')));
    const actions = el('div', 'game-actions');
    const giveUp = button(tr('Çözümü göster'), 'duo-ghost', () => {
      stop();
      renderResult({ game: 'maze', level, failed: true, gaveUp: true, score: 0, max: 15, stars: 0, res: null, mazeIndex: mi });
    }, 'key');
    giveUp.hidden = true;
    const reset = button(tr('Sıfırla'), 'duo-ghost', () => { if (anim) root.clearTimeout(anim); place(resStart); fb.replaceChildren(); fb.className = 'game-feedback'; run.disabled = false; }, 'replay');
    const run = button(tr('Çalıştır'), 'duo-cyan', onRun, 'play');
    actions.append(giveUp, reset, run);
    right.appendChild(actions);
    const fb = el('div', 'game-feedback');
    fb.setAttribute('aria-live', 'polite');
    right.appendChild(fb);
    layout.appendChild(right);
    body.appendChild(layout);

    const resStart = { ...findCell(lvl.grid, 'S'), dir: 0 };
    function place(p) {
      cells.forEach((row) => row.forEach((c) => c.classList.remove('is-visited')));
      cells[p.r][p.c].appendChild(robot);
      robot.style.setProperty('--turn', `${p.dir * 90}deg`);
    }
    function describeBoard() {
      board.setAttribute('aria-label', lvl.grid.map((row) => [...row].map((ch) => (ch === '#' ? tr('duvar') : ch === 'G' ? tr('hedef') : ch === 'S' ? tr('robot') : tr('yol'))).join(', ')).join('; '));
    }
    describeBoard();
    place(resStart);
    area.focus();

    function onRun() {
      if (anim) root.clearTimeout(anim);
      const res = runMaze(lvl, area.value);
      run.disabled = true;
      fb.replaceChildren(); fb.className = 'game-feedback';
      fb.appendChild(el('span', 'sr-only', tr('program çalıştırılıyor')));
      let step = 0;
      const failed = () => {
        fails += 1;
        triesS.set(fails);
        if (fails >= rules.reveal) giveUp.hidden = false;
      };
      const done = () => {
        run.disabled = false;
        if (res.error) {
          sound('error');
          failed();
          const msg = tr(res.error.msg, res.error.vars);
          feedback(fb, 'bad', res.error.line ? tr('Satır {line}: {msg}', { line: res.error.line, msg }) : msg, [tr(lvl.tip)]);
        } else if (!res.solved) {
          sound('error');
          failed();
          feedback(fb, 'bad', tr('Robot hedefe ulaşamadı. Program bitti ama robot hedefte değil.'), [tr(lvl.tip)]);
        } else {
          feedback(fb, 'ok', tr('Robot hedefe ulaştı!'), [tr('{n} komut kullandın', { n: res.count })]);
          finish('maze', mazePoints(res.count, lvl), 15, res.count <= lvl.par, { mazeId: lvl.id, mazeCount: res.count, mazeIndex: mi });
        }
      };
      if (reduced()) { place(res.trace[res.trace.length - 1]); done(); return; }
      const tick = () => {
        const p = res.trace[step];
        place(p);
        res.trace.slice(0, step).forEach((q) => cells[q.r][q.c].classList.add('is-visited'));
        step += 1;
        if (step < res.trace.length) anim = root.setTimeout(tick, 260);
        else anim = root.setTimeout(done, 200);
      };
      tick();
    }
  }

  // ---------- 5. Python Hafıza Oyunu ----------
  function playMemory(level) {
    const rules = rulesFor('memory', level);
    const deck = buildDeck(level, rules.pairs);
    const pairs = deck.length / 2;
    const matchedS = stat(tr('Eşleşen'), `0/${pairs}`, 'check');
    const movesS = stat(tr('Hamle'), 0, 'repeat');
    const { body, progress } = shell('memory', [matchedS, movesS], level);
    const byId = Object.fromEntries(PAIRS.map((p) => [p.id, p]));
    let moves = 0; let matched = 0; let open = []; let busy = false; let timer = null;
    cleanup = () => { if (timer) root.clearTimeout(timer); };
    const grid = el('div', `memory-grid${pairs > 8 ? ' is-wide' : ''}`);
    const fb = el('div', 'game-feedback');
    fb.setAttribute('aria-live', 'polite');
    const cards = deck.map((card, i) => {
      const b = el('button', 'memory-card');
      b.type = 'button';
      const face = el('code', 'memory-face', card.text);
      const back = el('span', 'memory-back');
      back.setAttribute('aria-hidden', 'true');
      back.appendChild(icon('sparkles', 20));
      b.append(back, face);
      b.setAttribute('aria-label', `${tr('Kapalı kart')} ${i + 1}`);
      b.addEventListener('click', () => flip(i));
      grid.appendChild(b);
      return b;
    });
    body.append(grid, fb);
    cards[0].focus();
    function setOpen(i, on) {
      cards[i].classList.toggle('is-open', on);
      cards[i].setAttribute('aria-label', on ? deck[i].text : `${tr('Kapalı kart')} ${i + 1}`);
    }
    function flip(i) {
      if (busy || open.includes(i) || cards[i].classList.contains('is-matched')) return;
      setOpen(i, true);
      open.push(i);
      if (open.length < 2) return;
      moves += 1;
      movesS.set(moves);
      const [a, b] = open;
      const p = byId[deck[a].pair];
      if (deck[a].pair === deck[b].pair) {
        matched += 1;
        [a, b].forEach((k) => { cards[k].classList.add('is-matched'); cards[k].disabled = true; });
        matchedS.set(`${matched}/${pairs}`);
        progress(matched, pairs);
        sound('success');
        feedback(fb, 'ok', tr('Eşleşti!'), [`${p.a} → ${p.b}: ${tr(p.e)}`]);
        open = [];
        if (matched === pairs) timer = root.setTimeout(() => finish('memory', memoryPoints(moves, pairs), 100, moves === pairs), 500);
        else cards.find((c) => !c.disabled)?.focus();
        return;
      }
      sound('error');
      // Yanlıştan sonra kısa açıklama: ilk açılan kartın doğru eşi.
      feedback(fb, 'bad', tr('Eşleşmedi.'), [`${p.a} → ${p.b}: ${tr(p.e)}`]);
      busy = true;
      [a, b].forEach((k) => cards[k].classList.add('is-miss'));
      timer = root.setTimeout(() => { [a, b].forEach((k) => cards[k].classList.remove('is-miss')); setOpen(a, false); setOpen(b, false); open = []; busy = false; }, rules.peek);
    }
  }

  function render() {
    if (!host()) return;
    try {
      if (current && current.game && host().classList.contains('is-playing')) return; // oynanan oyunu sekme değişiminde sıfırlama
      renderLobby();
    } catch (err) {
      host().replaceChildren(el('p', 'games-sub', String(err && err.message ? err.message : err)));
    }
  }

  return {
    KEY, GAMES, LEVELS, DAILY_FINISHES, DAILY_XP_CAP, FINISH_XP, MAX_STEPS, MAX_LINES,
    OUTPUT, BUGS, PUZZLES, MAZES, PAIRS, RULES,
    dateKey, shuffle, pickItems, recommendLevel, outputChoices, comboPoints, outputMax,
    puzzleShuffle, checkPuzzle, puzzlePoints, buildDeck, memoryPoints,
    parseMaze, runMaze, mazePoints, freshState, normalizeState, rewardsLeft, xpLeft, recordFinish, mazeUnlocked,
    rulesFor, starsFor, suggestLevel,
    render, renderLobby, renderIntro, startGame,
    // Patron savaşları aynı başlangıç/sonuç ekranlarını kullanır (bosses.js).
    views: { introCard, resultCard, ruleList, art, icon, button },
  };
});
