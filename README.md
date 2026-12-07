<p align="center"><img src="icon.png" width="128" alt="PyQuest logosu" /></p>

# PyQuest

[![Tests](https://github.com/kodvera/pyquest/actions/workflows/test.yml/badge.svg)](https://github.com/kodvera/pyquest/actions/workflows/test.yml)

PyQuest, Python'u sıfırdan profesyonel seviyeye öğreten bir Electron masaüstü kodlama akademisidir. 19 bölümde 122 Python dersi ve 2 bölümde 12 JavaScript dersi içerir; arayüz ve dersler Türkçe ve İngilizcedir. Python kodu uygulamaya gömülü Pyodide (Python 3.14) ile çalışır, ayrıca Python kurmak gerekmez. Günlük görevler, PyCoin mağazası, mini oyunlar ve patron savaşları öğrenmeyi oyunlaştırır.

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
- **Motivation and memory**: XP, levels, streaks, chapter exams and a spaced-repetition review queue
- **Gamified practice**: daily quests, a PyCoin shop (Deal of the Day, Mystery Chest), profile customisation (avatar, frame, title) with a level reward track, an achievements gallery, 5 mini games, boss battles, per-topic learning statistics and the Competitive Hub (weekly leagues, opt-in)
- **"Report card" design (1.1)**: an ink-and-paper interface with ruled sheets and a grade-column layout; finished lessons, chapters, achievements and quests get a red ink stamp. No glow, no gradients, one dark and one light appearance
- **Private by default**: no account and no telemetry. Progress stays on the device and can be exported as a backup file. The network is used only for update checks on GitHub and the optional World Leaderboard (see below)
- **Accessible**: keyboard navigation, visible focus, reduced-motion support, text contrast of at least 4.5:1 in both the dark and the light appearance

### Privacy and the World Leaderboard

By default PyQuest sends no personal data anywhere. The installed app asks GitHub for the latest version shortly after it starts and at most every few hours; GitHub sees your IP address, as with any web request, and nothing about you or your progress is sent. Updates are downloaded and installed only when you choose to. The World Leaderboard is opt-in: `leaderboard-config.js` points to the project's Supabase server (public key only), but nothing is sent until you choose **Join** ([server setup guide, Turkish](server/KURULUM.md)). When you join, the app sends your nickname, a random player ID and secret, the IDs of your equipped avatar, frame and title, and (once) the IDs of the lessons you finished, exams you passed and bosses you beat; afterwards each new lesson (with the hint-assist level), exam, first boss win and correct review answer, plus friend codes if you add friends. The app never sends XP numbers: the server calculates XP, leagues and rankings itself, although it cannot verify that code was really run on your device. Your nickname, cosmetics, level, XP and league are visible to other players. No email, real name, code or device information is sent; the server provider can see your IP address. You can leave at any time and delete your entry from the server.

### Download (Windows)

Download `PyQuest-Setup-<version>.exe` from [Releases](https://github.com/kodvera/pyquest/releases/latest) and run it (releases up to 1.1.0 are a zip: extract it and open `PyQuest.exe`). Windows 10/11 64-bit; nothing else to install, and uninstalling keeps your progress. The app is not code-signed yet, so Windows SmartScreen may warn you: choose **More info → Run anyway**. Each release lists the SHA-256 checksum of the download.

### Run from source

Requires Node.js 22.15 or newer.

```bash
npm ci
npm start   # launch the app
npm test    # 277 tests: lesson solutions, sandbox, storage, build, gamification
```

See [CHANGELOG.md](CHANGELOG.md) for what changed in each version.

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
- Animasyonlar, blok quizleri, XP ve seviye sistemi
- **Günlük Görevler**: her gün 4 görev + 1 bonus görev, XP ve PyCoin ödülü, hepsi bitince günlük sandık ve görev serisi ödülleri
- **Mağaza**: kazanılan her XP 1 PyCoin verir; PyCoin ile avatar, çerçeve, unvan ve rozet alınır. **Günün Fırsatı** her gün bir eşyada %30 indirim yapar; **Sürpriz Sandık** rastgele bir eşya verir ve olasılıklarını gösterir
- **Profil**: avatar, çerçeve, unvan ve rozet vitrini; **XP ödül yolu** hangi seviyede neyin açılacağını gösterir, seviye atlayınca "Seviye atladın!" ekranı açılır
- **Başarımlar galerisi**: ders rozetleri ve seri, mağaza, görev, mini oyun ve patron başarımları; nadirlik, ilerleme ve kazanılma tarihi
- **Mini Oyunlar** (5 oyun): Çıktı Ustası, Hata Avcısı, Kod Yapbozu, Kod Labirenti, Python Hafıza Oyunu; üç zorluk ve günlük XP tavanı
- **Patron Savaşları**: Döngü Zindanı, Fonksiyon Kalesi, Veri Yapıları Labirenti, OOP Krallığı, Hata Ejderi; ilgili bölüm bitince açılır, soru turlarının ardından son darbe kodla indirilir
- **Öğrenme İstatistikleri**: konu bazında doğru/yanlış, son 7 günün çalışma süresi, zayıf konular için tekrar kısayolu
- İsteğe bağlı çevrimiçi **Dünya Sıralaması** (sen katılmadan hiçbir veri gönderilmez, aşağıya bak)
- Ders yolu araması, Ctrl+K komut paleti ve kaldığın derse devam
- Kod düzenleyici: satır numarası, Python renklendirmesi, otomatik girinti, Ctrl+Enter ile çalıştırma, Ctrl+S ile kaydetme
- Playground: kod parçaları ve son 12 çalıştırma yerel geçmişte tutulur
- **Karne tasarımı** (1.1): mürekkep ve kâğıt; ince çizgili yapraklar, not sütunu gibi hizalı rakamlar, biten ders, bölüm, başarım ve görevlere kırmızı mürekkep mühür. Parlama ve renk geçişi yok; koyu ve açık görünüm Ayarlar'dan seçilir
- Daraltılabilir kenar çubuğu ve cihazda saklanan profil adı
- Kod yazarken klavye sesi (Mekanik, Yumuşak, Daktilo), ses seviyesi ayarı ve doğru cevap efektleri
- Haftalık XP grafiği yalnızca bu sürümün kaydettiği veriyi gösterir; geçmiş günler uydurulmaz
- Etkin süre, uygulama görünürken ve son etkileşim 5 dakika içindeyken sayılır
- AI Mentor bağlı değildir ve sahte cevap üretmez; yerleşik ders açıklamaları ve ipuçları kullanılabilir

### Yerel ilerleme

Tüm ilerleme (PyCoin, eşyalar, görevler ve başarımlar dahil) bu cihazda saklanır; hesap açmak gerekmez. Ders taslakları ve Playground kodu otomatik kaydedilir. Arayüz verileri `pyquest_*_v1` anahtarlarında tutulur; var olan ders, XP, seri ve hedef kayıtları güncellemelerde sıfırlanmaz. İlerlemeyi sıfırlama seçeneği uygulama içinde onay ister. Otomatik yedekler aynı cihazda, `%APPDATA%/pyquest/backups` klasöründe durur ve Ayarlar > Yedekten yükle ile açılabilir.

Sıralama kimliği ve gizli anahtarı yalnızca bu cihazda kalır: dışa aktarılan yedeğe yazılmaz ve yedek geri yüklenirken değişmez.

### Gizlilik ve Dünya Sıralaması

Uygulama varsayılan olarak hiçbir yere kişisel veri göndermez. Kurulu uygulama açılıştan kısa süre sonra ve en sık birkaç saatte bir GitHub'a son sürümü sorar; GitHub her web isteğinde olduğu gibi IP adresini görür, sen ya da ilerlemen hakkında bilgi gönderilmez. Güncelleme yalnız sen istersen iner ve kurulur. Dünya Sıralaması isteğe bağlıdır: `leaderboard-config.js` projenin Supabase sunucusunu gösterir (yalnızca herkese açık anahtar), ama sen **Katıl** demedikçe sıralama sunucusuna hiçbir istek atılmaz.

**Katıl** dersen (sunucu kurulumu: [server/KURULUM.md](server/KURULUM.md)) şunlar gönderilir: takma ad, rastgele oyuncu kimliği ve gizli anahtar, kuşandığın avatar/çerçeve/unvan kimlikleri ve (bir kez) bitirdiğin derslerin, geçtiğin sınavların, yendiğin patronların kimlikleri; sonrasında her yeni ders (ipucu kullanım düzeyiyle), sınav, ilk patron zaferi ve doğru tekrar cevabı; arkadaş eklersen arkadaş kodu. Uygulama XP sayısı göndermez; XP, lig ve sıralamayı sunucu hesaplar (ancak kodun cihazında gerçekten çalıştığını doğrulayamaz). Takma adın, kozmetiklerin, seviyen, XP'n ve ligin diğer oyunculara görünür. E-posta, gerçek ad, yazdığın kod ve cihaz bilgisi gönderilmez; sunucu sağlayıcısı IP adresini görebilir. İstediğin zaman ayrılıp sunucudaki kaydını silebilirsin.

## Ekran görüntüleri

![Genel bakış ekranı: kaldığın ders, XP, günlük hedef ve günün görevleri](assets/screenshots/genel-bakis.jpg)

![Ders ekranı, Öğren adımı: dersin hedefleri ve çalıştırılabilir örnekler](assets/screenshots/ders-ogren.jpg)

![Ders ekranı, Kodla adımı: kod çalıştırıldı, terminalde "Görev Tamam" görünüyor](assets/screenshots/kodla-gorev-tamam.jpg)

![Açık görünüm ile öğrenme yolu](assets/screenshots/acik-tema.jpg)

![Günlük görevler: ilerleme çubukları, XP ve PyCoin ödülleri, görev serisi](assets/screenshots/gunluk-gorevler.jpg)

![Mağaza: PyCoin bakiyesi, Günün Fırsatı, Sürpriz Sandık ve eşya kartları](assets/screenshots/magaza.jpg)

![Profil: avatar, çerçeve, unvan, rozet vitrini ve öğrenme istatistikleri](assets/screenshots/profil.jpg)

![Mini oyunlar: beş oyun kartı ve zorluk seçimi](assets/screenshots/mini-oyunlar.jpg)

![Patron savaşları: açılmış ve kilitli patronlar ile ödülleri](assets/screenshots/patron-savaslari.jpg)

Görüntüler 1.1.0 sürümünden, örnek verilerle alınmıştır.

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

En son sürümü [Releases](https://github.com/kodvera/pyquest/releases/latest) sayfasından indir: `PyQuest-Setup-<sürüm>.exe` dosyasını çalıştır (1.1.0 ve öncesi zip'tir: çıkar, PyQuest.exe'yi aç). Windows 10/11 64 bit; Python kurmana gerek yok. Kaldırınca ilerlemen silinmez. Windows SmartScreen imzasız uygulama uyarısı verebilir: Ek bilgi → Yine de çalıştır.

### Kaynaktan çalıştır

```bash
npm ci        # bağımlılıkları package-lock.json'a göre kurar
npm start     # uygulamayı başlatır
npm test      # testleri çalıştırır (node --test)
```

`npm test` (277 test), her dersin iki dildeki çözümünü, İngilizce metinlerin eksiksizliğini, müfredat yapısını, Python/JavaScript çalıştırıcısını ve oyunlaştırma modüllerini (ekonomi, mağaza, görevler, profil, başarımlar, mini oyunlar, patronlar, sıralama) sınar.

Sürüm notları [CHANGELOG.md](CHANGELOG.md), yayın öncesi kontrol listesi [docs/RELEASE_CHECKLIST.md](docs/RELEASE_CHECKLIST.md) dosyasındadır.

### Windows paketi

```bash
npm run dist   # dist/PyQuest-Setup-<sürüm>.exe
npm run smoke  # üretilen paketi açıp dener
```

Ayrıntılar ve yayın adımları: [docs/INSTALLER.md](docs/INSTALLER.md).

Kurulumsuz klasör paketi için `npm run pack`: paket `PyQuest-App` klasörüne çıkar, gömülü Python'ı içerir ve masaüstüne kısayol koyar. Var olan `PyQuest-App` klasörü varsayılan olarak korunur ve paketleme durur. Yedek aldıktan sonra bilerek değiştirmek için `npm run pack -- --replace-existing` kullan; bu seçenek mevcut klasörü silip yeniden oluşturur.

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
ui.js                Ortak modal, onay penceresi ve boş durum bileşenleri
economy.js           PyCoin cüzdanı, envanter ve kuşanılan eşyalar
catalog.js           Kozmetik eşya kataloğu ve çizim yardımcıları
quests.js, shop.js, profile.js, levelup.js, achievements.js
                     Günlük görevler, mağaza, profil, seviye ekranı, başarımlar
games.js, bosses.js, learnstats.js
                     Mini oyunlar, patron savaşları, öğrenme istatistikleri
leaderboard.js       İsteğe bağlı Dünya Sıralaması
leaderboard-config.js
                     Sıralama sunucusu ayarı (adres ve herkese açık anahtar)
server/              Supabase şeması ve kurulum rehberi (KURULUM.md)
build-exe.js         Kurulumsuz klasör paketi (npm run pack)
scripts/smoke.js
                     Paketlenmiş uygulamayı açıp deneyen betik (npm run smoke)
docs/                Yayın kontrol listesi ve ekran görüntüsü listesi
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
