# Değişiklik günlüğü / Changelog

Bu dosya [Keep a Changelog](https://keepachangelog.com/tr-TR/1.1.0/) biçimini izler; sürümler [Semantic Versioning](https://semver.org/lang/tr/) kullanır.
Daha eski sürümlerin notları [GitHub Releases](https://github.com/kodvera/pyquest/releases) sayfasındadır.

## [Unreleased]

## [2.2.0] - 2026-12-13

Güvenlik ve yedek güncellemesi: ilerlemeni başka bilgisayara taşıyabileceğin parolalı yedek, kopyayla geçilemeyen dersler ve daha kısıtlı çalışan JavaScript. İlerlemen aynı kalır.

### Added

- **Taşınabilir yedek** (Ayarlar > Yedek dosyası): ilerlemeni senin seçtiğin parolayla şifreli bir dosyaya kaydeder; dosya başka bilgisayarda da parolayla açılır. Parola en az 8 karakter; yanlış parola reddedilir, hiçbir şey silinmez. Eski "Yedek indir" dosyaları ve otomatik yedekler aynen çalışır.

### Fixed

- Bir ders, beklenen çıktıyı kopyalayıp `print("...")` ile yazdırarak geçilemez; PyQuest sonucu kodla hesaplamanı ister.

### Security

- JavaScript kodu Python kodu gibi ayrı ve kısıtlı bir süreçte çalışır: dosyalara yazamaz, ağa ve başka programlara erişemez. Ayarlar'daki kod güvenliği açıklaması buna göre güncellendi.

## [2.1.0] - 2026-12-11

İlk gün güncellemesi: yeni başlayanlar için kısa bir tur ve günlük hedef, kendi rekorların ve daha görünür gizlilik. İlerlemen aynı kalır.

### Added

- **İlk açılış turu**: üç adımlık kısa tur; atlanabilir.
- **Bugünün hedefi**: Genel Bakış'ta gün boyu sabit kalan en çok 3 derslik hedef; dersler bitince canlı işaretlenir, hedef tamamlanınca kutlama.
- **Seri kartı**: Genel Bakış'ta serin ve son 7 günün hangi günlerinde çalıştığın.
- **Kendi rekorların** (Sıralama): en iyi gün, en iyi hafta, en uzun seri, aktif gün sayısı ve günlük XP grafiği. Yalnız bu cihazdaki verilerden hesaplanır, sunucuya istek atılmaz. Dünya listesi yüklenemezse buradan rekorlarına bakabilirsin.
- **Gizlilik özeti** (Ayarlar): dünya sıralamasına katılırsan hangi verilerin gönderildiği tek ekranda.
- **Basılı tut onayı**: İlerlemeyi sıfırla ve Katılımdan ayrıl ve verimi sil 3 saniye basılı tutulunca çalışır; erken bırakmak hiçbir şeyi silmez. Klavyede Space ile de çalışır.

### Changed

- Dünya sıralamasına katılmak için açık onay kutusunu işaretlemek gerekir.
- Sıralamadan ayrılınca sunucudaki kaydın, lig geçmişin ve arkadaş bağlantıların silinir; bu cihazdaki ilerlemen kalır.
- Düğmeler: işlem sürerken yükleniyor göstergesi (genişlik sabit, düğme kaymaz) ve daha belirgin üzerine gelme durumu.

### Security

- **Otomatik yedekler şifreli** (`pyquest-backup-v2`): ilerleme de sıralama kimliği de Windows hesabına bağlı şifreyle saklanır. Ayarlar > Yedek indir ile alınan dosya da şifrelidir ve yalnız aynı bilgisayarda, aynı Windows hesabında açılır. Eski yedekler okunmaya devam eder.

## [2.0.0] - 2026-12-08

Büyük güncelleme: PyQuest artık kurulum dosyasıyla kurulur ve kendini uygulama içinden güncelleyebilir. Yeni tasarım, unvanlar, lig amblemleri ve hareketli çerçeveler de bu sürümde. İlerlemen aynı kalır.

### Added

- **Kozmetik mağazası ve hareketli avatar çerçeveleri**: 44 çerçeve, 7 nadirlik, envanter ve çerçeve animasyonu ayarı.
- **Profil fotoğrafı**: isteğe bağlı, kendi fotoğrafını yükle ya da kaldır.
- Ayarlar > Hakkında bölümünde uygulama adı ve telif bilgisi.
- **Windows kurulum dosyası** (`PyQuest-Setup-<sürüm>.exe`): klasör seçimi, isteğe bağlı masaüstü kısayolu, Başlat menüsü kısayolu, kaldırıcı. Node.js ya da Python kurmak gerekmez; güncelleme ve kaldırma ilerlemeni silmez.
- **Uygulama içinden güncelleme**: PyQuest yeni sürümü GitHub'dan denetler, sürüm notlarını gösterir, sen istersen arka planda indirir ve onayınla yeniden başlayıp kurar. Elle denetim: Ayarlar > Hakkında. Zip paket ve önceki sürümler için yeni kurulum dosyası bir kez elle kurulmalı.
- **Otomatik yerel yedek**: güncelleme, sıfırlama ve yedekten yükleme öncesinde ve değişiklik olan günlerde kapanışta. Kayıt deposu bozulursa ilerleme son sağlam yedekten kendiliğinden geri gelir.
- **Unvan koleksiyonu**: 75 unvan, her biri özgün SVG amblemli; 6 kategori ve 7 nadirlik. İlerlemene göre açılır; arama, filtre, kuşanma ve ayrıntı ekranı. Kuşanılan unvan profilde ve sıralamada amblemiyle görünür.
- **Lig amblemleri**: emoji lig simgelerinin yerine her lig için özgün metalik SVG amblem (Bronz'dan Büyük Usta'ya 7 lig ve yakında gelecek Fatih). Sıralama, Ligim, Arkadaşlar, profil ve lig rozetlerinde aynı amblem; Ligim kartında sonraki lig ve basamak çizgisi, lig yükselince geçiş animasyonu. Lig kuralları değişmedi.

### Changed

- **Yeni tasarım dili** (Karne yerine): gri ölçek ve indigo vurgu; kenar çubuğu, Genel Bakış, Öğrenme Yolu, Ders, Ayarlar, Sıralama ve Profil ekranları yeniden düzenlendi.
- İlerlemeyi sıfırlama ve yedekten yükleme önce otomatik yedek alır; yedek alınamazsa hiçbir kayıt değişmez.
- Paketli uygulamada geliştirici araçları kapalı.
- **Hareketli çerçeveler artık uzun vadeli hedef**: mağaza fiyatları 1.500 ile 50.000 PyCoin arası (önceden 100 ile 2.000). Çerçeveler Sürpriz Sandık'tan çıkmaz. Sahip olduğun çerçeveler sende kalır.

### Removed

- Profildeki emoji avatarlar.

### Fixed

- Kayıt deposu silinir ya da bozulursa ilerleme kayboluyordu; artık son sağlam yedekten geri gelir.
- Yanlışlıkla yapılan sıfırlama ya da yedekten yükleme geri alınamıyordu; artık öncesinde otomatik yedek var.
- Yayından önceki denemelerde bulunup giderildi: profil fotoğrafı düğmesinin görünmemesi, kapanışta yedeğin yazılmaması, güncellemeden sonra uygulamanın yeniden açılmaması, kaldırınca geride 119 MB kurulum kopyası kalması, kaldırmanın dolu bir klasördeki başka dosyaları silebilmesi.

### Known issues

- Kurulum dosyası henüz imzalı değil; Windows SmartScreen uyarı gösterebilir.

## [1.1.0] - 2026-12-02

Büyük arayüz güncellemesi: PyQuest baştan sona yeniden tasarlandı. Dersler, içerik ve ilerlemen aynı kalır.

### Changed

- **Yeni "Karne" tasarımı**: Türk okul karnesinden esinlenen mürekkep ve kâğıt dünyası. Mürekkep siyahı zemin, sıcak kâğıt beyazı yazılar, tükenmez kalem mavisi tek vurgu rengi; açık görünümde karne kâğıdı beyazı.
- Kart yığınları yerine ince çizgili yapraklar ve gerçek tablolar: Genel Bakış'ta tek satırlık "not satırı", öğrenme yolları, görevler, mağaza, başarımlar ve sıralama tabloları; rakamlar not sütunu gibi sağa hizalı.
- **Mühür**: biten ders, bölüm, başarım ve görevlere kırmızı mürekkep mühür basılır; ders bitince kutlama penceresinde kısa bir basılma hareketi.
- Parlamalar, renk geçişleri, cam efektleri, büyük harfli etiketler ve sürekli dönen süs animasyonları kaldırıldı. Hareket yalnız bir şey değiştiğinde ve kısa.
- Daha güçlü başlıklar, okunaklı ders metni (satır uzunluğu sınırlı), klavye odağı her yerde görünür, metin kontrastı en az 4.5:1.
- **Yeni logo**: minimalist "P" simgesi (uygulama, pencere ve exe).
- Görünüm artık iki seçenek: **Koyu** ve **Açık** (Ayarlar).

### Removed

- Hazır ve satılık temalar (Aurora, Zümrüt, Matrix, Synthwave, Altın Saray, Kiraz Çiçeği vb.) ve mağazadaki Temalar sekmesi. Satın aldığın temaların PyCoin'i bir kez iade edilir; seçili temana en yakın görünüm (Koyu ya da Açık) otomatik seçilir.
- Hareketli "canlı arka plan" ve düğmesi.

## [1.0.1] - 2026-12-02

### Added

- **Rekabet Merkezi**: şampiyonluk podyumu, sıra değişimi, Bronz'dan Büyük Usta'ya haftalık ligler (yükselme/düşme), sezon geri sayımı, geçen haftanın şampiyonları, bir kez alınabilen haftalık ödüller, arkadaş koduyla arkadaş sıralaması, profilde rekabet bilgileri ve rekabet başarımları.
- Veritabanı geçişi `server/migrations/002_competitive_hub.sql` (mevcut veriler korunur).

### Changed

- Dünya Sıralaması bir Supabase sunucusuna bağlı (`leaderboard-config.js`, yalnızca herkese açık anahtar). Kullanıcı **Katıl** demedikçe hiçbir veri gönderilmez.

### Security

- Uygulama artık XP sayısı göndermez; XP'yi sunucu kendi ders kataloğundan hesaplar, her etkinliği bir kez ödüllendirir ve günlük sınır uygular. İstemcinin XP bildirdiği eski yol kapatıldı. Kod cihazda çalıştığı için derslerin gerçekten yapıldığı doğrulanamaz.

## [1.0.0] - 2026-12-01

> Sürüm numaralandırması bu sürümle 1.0.0'dan yeniden başlıyor. GitHub'daki eski `v3.0.0` ve `v3.0.1` yayınları önceki numaralandırmaya aittir.

Oyunlaştırma sürümü. Tüm yeni veriler yalnızca bu cihazdaki `localStorage`'da (`pyquest_*_v1` anahtarları) tutulur; tek istisna isteğe bağlı Dünya Sıralaması'dır (aşağıda **Security**).

### Added

- **PyCoin ekonomisi** (`economy.js`): kazanılan her XP 1 PyCoin verir; cüzdan, envanter ve kuşanılan eşyalar (`avatar`, `frame`, `title`, `theme`, `badge`, `effect` yuvaları). Kenar çubuğunda PyCoin göstergesi.
- **Kozmetik kataloğu** (`catalog.js`): avatar, çerçeve, unvan, rozet ve satılık temalar; dört nadirlik (Yaygın, Nadir, Destansı, Efsanevi). Bazı eşyalar seviye atlayınca ücretsiz açılır, bazıları yalnızca görev/patron ödülüdür.
- **Günlük Görevler** (`quests.js`): her gün 4 sabit görev + 1 bonus görev, XP ve PyCoin ödülü; hepsi bitince günlük sandık (100 PyCoin); 3/7/14/30 günlük görev serisi ödülleri. Genel bakış ekranına görev kartı.
- **Mağaza** (`shop.js`): PyCoin ile satın alma ve kuşanma, onay penceresi, eşya ayrıntısı; **Günün Fırsatı** (günde bir eşyada %30 indirim, geri sayım); **Sürpriz Sandık** (250 PyCoin, nadirlik olasılıkları ekranda gösterilir).
- **Profil** (`profile.js`): avatar, çerçeve, unvan, özel rozet vitrini ve tema seçimi; **XP ödül yolu** (hangi seviyede ne açıldığı). Kenar çubuğundaki profil düğmesi artık Profil ekranını açar.
- **"Seviye atladın!" ekranı** (`levelup.js`): açılan seviye ödüllerini gösterir; art arda gelen seviye atlamalarını tek ekranda birleştirir.
- **Başarımlar galerisi** (`achievements.js`): ders rozetlerine ek olarak seri, mağaza, sandık, XP, patron, mini oyun, doğru cevap ve görev serisi başarımları; nadirlik, ilerleme çubuğu, kazanılma tarihi, filtre ve sıralama. Her başarımın ödülü bir kez verilir.
- **Mini Oyunlar** (`games.js`): Çıktı Ustası, Hata Avcısı, Kod Yapbozu, Kod Labirenti, Python Hafıza Oyunu; üç zorluk seviyesi ve tamamlanan Python derslerine göre önerilen seviye; en iyi skor kaydı.
- **Patron Savaşları** (`bosses.js`): Döngü Zindanı, Fonksiyon Kalesi, Veri Yapıları Labirenti, OOP Krallığı, Hata Ejderi. İlgili bölüm bitince açılır; soru turları ve kodla final saldırısı; ilk zaferde XP, PyCoin ve eşya ödülü. Savaş sürerken ekran değiştirmek onay ister.
- **Öğrenme İstatistikleri** (`learnstats.js`): konu (bölüm) bazında doğru/yanlış, son 7 günün çalışma süresi, bu hafta / geçen hafta karşılaştırması, zayıf konular için "Tekrar et" kısayolu ve günlük hedef önerisi.
- **Zümrüt** teması (ücretsiz, koyu yeşil). Mağazada satılan temalar: Matrix, Synthwave, Altın Saray, Kiraz Çiçeği.
- **Dünya Sıralaması** (`leaderboard.js`, isteğe bağlı): günlük / haftalık / aylık / tüm zamanlar listesi, kendi sıran, sıralamadan ayrılıp sunucudaki veriyi silme. Sunucu: Supabase; kurulum `server/KURULUM.md` ve `server/supabase-schema.sql`.
- Ödül tavanları: mini oyunlarda günlük XP tavanı (60 XP) ve oyun başına günde 3 ödüllü bitiriş; patron ödülü yalnızca ilk zaferde; görev, sandık ve başarım ödülleri bir kez alınabilir.
- Ortak arayüz bileşenleri (`ui.js`): modal, onay penceresi, boş durum ve yükleniyor iskeleti.
- Yeni uygulama olayları: `pyquest:xp`, `pyquest:level-up`, `pyquest:lesson-complete`, `pyquest:exercise`, `pyquest:review`, `pyquest:code-run`, `pyquest:economy`, `pyquest:game-finished`, `pyquest:boss-defeated`, `pyquest:achievement`.
- Yeni testler: `tests/achievements`, `bosses`, `catalog`, `economy`, `games`, `leaderboard`, `learnstats`, `levelup`, `profile`, `quests`, `shop`.

### Changed

- **Kenar çubuğu** üç gruba indi: *Öğren* (Genel Bakış, Öğrenme Yolu, Aktif Ders, Tekrar, Kod Laboratuvarı), *Oyna* (Günlük Görevler, Mini Oyunlar, Patron Savaşları), *İlerleme* (Başarımlar, İstatistikler, Sıralama, Mağaza). Profil alttaki profil kartından, Ayarlar ve Hakkında alt satırdaki simge düğmelerinden açılır. Etkin sayfa belirgin vurgu çubuğuyla gösterilir; 900 px altı genişlikte kenar çubuğu kendiliğinden daralır.
- **Öğrenme Yolu**: her bölümün sonunda o bölüme bağlı patron kartı (kilitli / Savaşa gir / Yenildi), açılışta dolan ilerleme halkası, tamamlanan bölüm rozeti ve tek seferlik kutlama (`pyquest_path_seen_v1`). Yol yalnız veri değişince yeniden çizilir; açılış süresi ölçümde ~108 ms'den ~41 ms'ye (4x yavaş CPU'da ~790 ms'den ~280 ms'ye) indi.
- **Mini oyunlar**: her oyuna başlangıç ekranı (nasıl oynanır, zorluk kuralları, en iyi skor, ödül hakkı), ortak üst şerit, 1–3 yıldızlı başarı / başarısızlık ekranları; zorluk seviyeleri artık soru sayısı, süre, hak ve kart sayısını gerçekten değiştirir. Patron savaşları aynı görsel dile geçti.
- **Mağaza ve profil**: tüm eşya önizlemeleri ortak bir kare sahnede; tema önizlemesi temanın küçük arayüz maketi; uzun unvanlar taşmaz; tek tip ödül sunumu animasyonu. Profil sayfasında **"Profil kartını kaydet"** (1200x630 PNG).
- **Tasarım sistemi**: kalıcı parıltılar ve kart gradyanları kaldırıldı (parıltı yalnız ödül anında); sayfa / bölüm / kart / meta tipografi ölçeği; ikonlar tek çizgi kalınlığında; tutarlı kart boşlukları, hover ve basma durumları.
- Başarımlar ekranı ve başlıktaki sayaç, yalnız ders rozetleri yerine tüm başarımları sayar (`{done} / {total} Başarım`).
- İstatistikler ekranı, mevcut kartların ardından öğrenme istatistiklerini gösterir.
- Seviye atlama bildirimi yeni ekranla değişti; ders rozeti bildirimi başarım modülü tarafından gösterilir (çift bildirim yok).
- Ayarlar'daki tema listesi: satın alınmamış mağaza temaları kilitli görünür ve tıklanınca Mağaza'yı açar.
- **İlerlemeyi sıfırla** artık PyCoin, eşyalar, görevler, başarımlar, mini oyun, patron, profil vitrini ve öğrenme istatistiği kayıtlarını da siler; satın alınmış tema etkinse ücretsiz temaya döner. Sıralama kimliği (`pyquest_lb_v1`) bu işlemle silinmez; onun için Sıralama ekranındaki "ayrıl ve verilerimi sil" kullanılır.
- Yedek içe aktarma, PyCoin, envanter ve kuşanılan eşya kayıtlarının biçimini doğrular.
- `npm run pack` yeni dosyaları pakete ekler.

### Fixed

- 3.0.1'de yayımlanmış bir hata için bu adayda doğrulanmış bir düzeltme yok. Yayından önce düzeltme eklenirse buraya yazılır.

### Security

- İçerik Güvenlik Politikası (CSP) `connect-src 'self' https://*.supabase.co` ile genişletildi. Başka hiçbir dış adrese bağlantı izni yok.
- Sıralama yalnızca kullanıcı **Katıl** dedikten sonra ve `leaderboard-config.js` doldurulmuşsa ağ isteği atar. Depodaki `leaderboard-config.js` boştur; bu hâliyle özellik kapalıdır ve hiçbir istek gönderilmez.
- Katılınca gönderilenler: takma ad, rastgele oyuncu kimliği ve gizli anahtar (sunucudaki kaydı yalnızca sahibi güncelleyip silebilsin diye), toplam XP, günlük/haftalık/aylık XP, tamamlanan ders ve Python dersi sayıları, kuşanılan avatar/çerçeve/unvan kimlikleri. E-posta, gerçek ad, kod veya cihaz bilgisi gönderilmez.
- Uygulama yalnızca `https://<proje>.supabase.co` adresini ve gizli olmayan (anon / publishable) anahtarı kabul eder; `service_role` ve `sb_secret_` anahtarlarını reddeder.
- Takma ad 3–16 karakterle (harf, rakam, `_`, `-`) sınırlıdır; gönderilen XP ve ders sayıları üst sınırlarla kırpılır. Sunucudan gelen veriler `textContent` ile gösterilir.
- Sıralama kimliği ve gizli anahtarı (`pyquest_lb_v1`, `pyquest_lb_cache_v1`) yedeğe yazılmaz ve geri yüklemede korunur.
