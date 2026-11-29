<p align="center"><img src="icon.png" width="128" alt="PyQuest logosu" /></p>

# PyQuest

[![Tests](https://github.com/kodvera/pyquest/actions/workflows/test.yml/badge.svg)](https://github.com/kodvera/pyquest/actions/workflows/test.yml)

PyQuest, Python'u sıfırdan profesyonel seviyeye öğreten bir Electron masaüstü kodlama akademisidir. 19 bölümde 122 Python dersi ve 2 bölümde 12 JavaScript dersi içerir; arayüz ve dersler Türkçe ve İngilizcedir. Python kodu uygulamaya gömülü Pyodide (Python 3.14) ile çalışır, ayrıca Python kurmak gerekmez.

![PyQuest öğrenme yolu: Python Temelleri bölümünün ders kartları ve günlük hedef paneli](assets/screenshots/ogrenme-yolu.jpg)

## English

PyQuest is a free, open-source desktop app that teaches Python from zero to a professional level. The interface and every lesson are available in **Turkish and English**; the app was built first for Turkish-speaking learners, who have few structured, hands-on Python resources in their own language.

### Why PyQuest

Many beginners watch hours of video tutorials but get stuck the moment they write code on their own. PyQuest makes every lesson active: you read a short explanation, practise with quick exercises, then write and run real code that is checked immediately.

### Highlights

- **122 Python lessons in 19 chapters**, from `print()` to OOP, testing, SQLite, packaging and `async`/`await`, plus 12 JavaScript lessons
- **Learn → Practise → Code** in every lesson: guide with runnable examples, concept questions and block quizzes, then a coding task
- **Instant feedback**: output comparison, required constructs and hidden tests; error messages are explained in plain language
- **Python built in**: code runs on bundled [Pyodide](https://pyodide.org/) (Python 3.14), so learners do not need to install Python, and it works offline
- **Motivation and memory**: XP, streaks, badges, chapter exams and a spaced-repetition review queue
- **Private by design**: no account, no telemetry; progress stays on the device and can be exported as a backup file
- **Accessible**: keyboard navigation, 4.5:1 text contrast in all 9 themes, reduced-motion support

### Download (Windows)

Get the latest zip from [Releases](https://github.com/kodvera/pyquest/releases/latest), extract it and open `PyQuest.exe`. The app is not code-signed yet, so Windows SmartScreen may warn you: choose **More info → Run anyway**. Each release lists the SHA-256 checksum of the zip.

### Run from source

Requires Node.js 22.15 or newer.

```bash
npm ci
npm start   # launch the app
npm test    # 68 tests: lesson solutions, sandbox, storage, build
```

### How it works

- **Electron** shell with plain HTML/CSS/JS (no framework or bundler). Lessons are data files (`lessons*.js`, `guides*.js`).
- Learner code runs in a **separate process** with a time limit and output cap, so an infinite loop never freezes the app.
- The Python process is **sandboxed**: Node's permission model plus a lockdown of Node APIs after Pyodide loads, so lesson code cannot read or write your files, start processes or reach the network. Tests cover known escape paths.
- JavaScript lessons run on Node with your user's permissions; the app says so before you run them.

### Quality

Every Python lesson solution, hidden test and guide example is executed in CI on each push (both Turkish and English versions), together with security, storage and build tests.

### Contributing

Bug reports and lesson ideas are welcome via [GitHub Issues](https://github.com/kodvera/pyquest/issues). Please run `npm test` before opening a pull request.

## Özellikler

- Her ders: **Öğren** (detaylı anlatım, çalıştırılabilir örnekler, ipucu/dikkat kutuları, özet) → **Alıştır** (kavram soruları ve 5 alıştırma türü) → **Kodla** (gerçek görev, gizli testler)
- Her bölümün sonunda 10 soruluk **Bölüm Sınavı**; geçmek için %70 gerekir
- **Tekrar** ekranı tamamlanan dersleri aralıklı olarak yeniden sorar
- Animasyonlar, blok quizleri, XP ve rozet sistemi
- Ders yolu araması, Ctrl+K komut paleti ve kaldığın derse devam
- Kod düzenleyici: satır numarası, Python renklendirmesi, otomatik girinti, Ctrl+Enter ile çalıştırma, Ctrl+S ile kaydetme
- Playground: kod parçaları ve son 12 çalıştırma yerel geçmişte tutulur
- 9 tema (6 koyu, 3 açık); canlı arka plan temayla birlikte değişir
- Daraltılabilir kenar çubuğu ve cihazda saklanan profil adı
- Kod yazarken klavye sesi (Mekanik, Yumuşak, Daktilo), ses seviyesi ayarı ve doğru cevap efektleri
- Haftalık XP grafiği yalnızca bu sürümün kaydettiği veriyi gösterir; geçmiş günler uydurulmaz
- Etkin süre, uygulama görünürken ve son etkileşim 5 dakika içindeyken sayılır
- AI Mentor bağlı değildir ve sahte cevap üretmez; yerleşik ders açıklamaları ve ipuçları kullanılabilir

### Yerel ilerleme

Tüm ilerleme bu cihazda saklanır; hesap veya sunucu yoktur. Ders taslakları ve Playground kodu otomatik kaydedilir. Arayüz verileri `pyquest_*_v1` anahtarlarında tutulur; var olan ders, XP, seri ve hedef kayıtları güncellemelerde sıfırlanmaz. İlerlemeyi sıfırlama seçeneği uygulama içinde onay ister.

## Ekran görüntüleri

![Genel bakış ekranı: kaldığın ders, XP, günlük hedef ve öğrenme yolları](assets/screenshots/genel-bakis.jpg)

![Ders ekranı, Öğren adımı: dersin hedefleri ve çalıştırılabilir örnekler](assets/screenshots/ders-ogren.jpg)

![Ders ekranı, Kodla adımı: kod çalıştırıldı, terminalde "Görev Tamam" görünüyor](assets/screenshots/kodla-gorev-tamam.jpg)

![Açık tema (Gün Işığı) ile öğrenme yolu](assets/screenshots/acik-tema.jpg)

## Müfredat

### Python (122 ders)

| Bölüm | Başlık | Ders |
|---|---|---|
| 1 | Python Temelleri | 11 |
| 2 | Döngüler ve Veri Yapıları | 13 |
| 3 | İleri Seviye & Mühendislik | 7 |
| 4 | Python Alet Çantası | 5 |
| 5 | Projeler | 3 |
| 6 | Fonksiyonlarda Ustalık | 8 |
| 7 | Veri Yapılarında Derinlik | 8 |
| 8 | Metin İşleme | 5 |
| 9 | Yineleyiciler ve Üreteçler | 5 |
| 10 | İleri Nesne Yönelimli Programlama | 10 |
| 11 | Hata Yönetimi, Test ve Kayıt | 5 |
| 12 | Dosyalar ve Standart Kütüphane | 7 |
| 13 | Profesyonel Python ve Algoritmalar | 10 |
| 14 | Bitirme Projeleri | 5 |
| 15 | Modern Python ve Komut Satırı | 4 |
| 16 | Hata Ayıklama ve Test | 5 |
| 17 | Git ve Paketleme | 4 |
| 18 | SQLite ile Veritabanı | 5 |
| 19 | Eşzamanlılık: async ve await | 2 |

Bölüm 15-19 ek bölümlerdir; "Python Mühendisi" rozeti için gerekmez.

### JavaScript (12 ders)

| Bölüm | Başlık | Ders |
|---|---|---|
| 1 | JavaScript Temelleri | 6 |
| 2 | Veri ve Fonksiyonlar | 6 |

## Gereksinimler

- Node.js ve npm
- Testler için Node.js 22.15 veya üstü (test süreci `--permission` ve `module.registerHooks` desteği ister)
- İsteğe bağlı: sistemde Python. `npm test` ders çözümlerini ayrıca sistemdeki Python ile sınar; Python yoksa bu testler atlanır.

Uygulamayı kullanmak için Python kurmak gerekmez.

## Kurulum ve çalıştırma

### İndir

En son sürümü [Releases](https://github.com/kodvera/pyquest/releases/latest) sayfasından indir: zip'i çıkar, PyQuest.exe'yi aç. Python kurmana gerek yok. Windows SmartScreen imzasız uygulama uyarısı verebilir: Ek bilgi → Yine de çalıştır.

### Kaynaktan çalıştır

```bash
npm ci        # bağımlılıkları package-lock.json'a göre kurar
npm start     # uygulamayı başlatır
npm test      # testleri çalıştırır (node --test)
```

`npm test`, her dersin iki dildeki çözümünü, İngilizce metinlerin eksiksizliğini, müfredat yapısını ve Python/JavaScript çalıştırıcısını sınar.

### Windows paketi

```bash
npm run pack
```

Paket `PyQuest-App` klasörüne çıkar, gömülü Python'ı içerir ve masaüstüne kısayol koyar. Var olan `PyQuest-App` klasörü varsayılan olarak korunur ve paketleme durur. Yedek aldıktan sonra bilerek değiştirmek için `npm run pack -- --replace-existing` kullan; bu seçenek mevcut klasörü silip yeniden oluşturur.

## Güvenlik notu

- **Python** ayrı bir süreçte ve sanal dosya sistemiyle, yalıtılmış olarak çalışır. Süreç Node izin modeliyle (`--permission`) başlatılır: dosya yazamaz, alt süreç açamaz, ana bilgisayarın dosyalarını okuyamaz. `eval`/`Function` ve ek modül yükleme kapalıdır. Bu katmanlar bilinen kaçış yollarını (`js`, `pyodide_js`, `ctypes`, `data:` içe aktarma) engeller; yine de tam bir güvenlik sandbox'ı değildir.
- **JavaScript** dersleri yalıtılmış değildir; kod yerel kullanıcı hesabının tam yetkisiyle çalışır.
- Süre ve çıktı sınırları vardır. Kaynağını bilmediğin kodu çalıştırma.

## Proje yapısı

```
main.js              Electron ana süreci
preload.js           Ana süreç ile arayüz arasındaki köprü
index.html           Arayüz iskeleti
styles.css           Stiller
app.js               Uygulama akışı ve ekranlar
core.js              Ortak yardımcılar
i18n.js              Türkçe/İngilizce arayüz metinleri
icons.js, themes.js, sound.js, animations.js
                     Simgeler, temalar, sesler ve animasyonlar
lessons.js           Bölüm 1-3, ders/bölüm/rozet verisi
lessons-python.js    Bölüm 4-5
lessons-pro*.js      Bölüm 6-19 (profesyonel ve ek bölümler)
lessons-en.js        Ders ve bölümlerin İngilizce metinleri
lessons-js.js        JavaScript bölümleri
guides.js, guides-2.js
                     Ders anlatımları ve kavram soruları
practice.js          Öğrenme mantığı: kod kontrolü, hata açıklama, alıştırma üretme, tekrar takvimi
study.js             Ders adımları, alıştırma kartları, tekrar oturumu ve bölüm sınavı
py-runner.js         Pyodide tabanlı Python çalıştırıcı
build-exe.js         Windows paketleme betiği (npm run pack)
design-system/       Tasarım belirteçleri (tokens)
tests/               node --test testleri
icon.ico, icon.png   Uygulama simgeleri
LICENSE              MIT lisansı
```

## Katkı

Katkılar memnuniyetle karşılanır.

1. Depoyu çatalla (fork) ve yeni bir dal aç.
2. Değişikliğini yap; ders ve arayüz metinlerini Türkçe ve İngilizce olarak birlikte güncelle.
3. `npm test` ile testlerin geçtiğini doğrula.
4. Ne değiştiğini ve nasıl test ettiğini anlatan bir pull request aç.

Hata ve önerileri [GitHub Issues](https://github.com/kodvera/pyquest/issues) üzerinden bildir.

## Lisans

MIT. Ayrıntılar için [LICENSE](LICENSE) dosyasına bak.
