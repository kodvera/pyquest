# Gizlilik / Privacy

Uygulama içindeki kısa hâli: Hakkında → Gizlilik (`index.html`, `#privacy-dialog`).
Short in-app version: About → Privacy (`index.html`, `#privacy-dialog`).

## Türkçe

### Kısaca
PyQuest hesap istemez. Dünya sıralamasına katılmazsan hiçbir verin bu cihazdan çıkmaz.

### Bu cihazda kalanlar
- Ders ilerlemesi, XP, PyCoin, eşyalar, görevler, seri, ayarlar: tarayıcı deposu (`localStorage`).
- Otomatik yedekler: `%APPDATA%\PyQuest\backups\` (Electron `userData` klasörü). Yalnız bu cihazdadır, hiçbir yere gönderilmez.
  Yedekler (`pyquest-backup-v2`) Windows hesabına bağlı şifreyle (`safeStorage`) şifrelenir: ilerleme (XP, tamamlanan dersler, takma ad, seri, ayarlar) `enc.data`, katıldıysan sıralama kimliği ayrıca `enc.device` alanında durur; dosyada düz metin olarak görünmez. Ayarlar > Yedek indir ile alınan dosya da şifrelidir, sıralama kimliğini hiç içermez ve yalnız aynı bilgisayardaki aynı Windows hesabında açılır.
  Şifreleme kullanılamazsa (ör. Linux'ta anahtarlık yoksa) ilerleme yedeği `encrypted: false` işaretiyle şifresiz yazılır, sıralama kimliği hiç yazılmaz; aynı veriler zaten `localStorage`'da şifresiz durur. Eski (`pyquest-backup-v1`) yedeklerde ilerleme şifresizdir; yeni yedekler geldikçe çoğu silinir, ama en yüksek XP'li yedek ve az alınan sıfırlama/yükleme yedekleri uzun süre kalabilir. Bunları `backups` klasöründen elle silebilirsin.

- Sıralama → Kendi rekorların ekranı yalnız bu cihazdaki veriyi gösterir; sunucuya istek atmaz.

### Dünya sıralaması (isteğe bağlı)
Sunucu: `leaderboard-config.js` içindeki Supabase projesi.

**Ne zaman:** Yalnız Sıralama ekranında takma adını yazıp onay kutusunu işaretledikten ve "Katıl" dedikten sonra.
Katılmadan hiçbir ağ isteği atılmaz (`leaderboard.js`: `active()` kimlik yoksa `false` döner; testler: `tests/leaderboard.test.js`, `tests/privacy.test.js`).
Onay her katılımda yeniden sorulur, hatırlanmaz.

**Sunucuya gidenler:**
- takma ad (`nickname`, 3–16 karakter),
- `player_id`: rastgele üretilmiş UUID,
- `p_secret`: 64 hex karakterlik gizli anahtar (sıralama kimliğin; sunucu yalnız SHA-256 özetini saklar),
- kuşandığın avatar, çerçeve ve unvan kimlikleri,
- ilerleme etkinlik kimlikleri: katılırken bir kez bitirdiğin ders, geçtiğin sınav ve yendiğin patron kimlikleri; sonra her yeni ders (ipucu kullanım düzeyiyle), sınav, ilk patron zaferi ve doğru tekrar cevabı,
- arkadaş eklersen arkadaş kodu.

**Gitmeyenler:** e-posta, ad-soyad, yazdığın Python kodu, ders kodları/içerikleri, XP sayısı (XP'yi sunucu etkinliklerden kendisi hesaplar; istemci XP göndermez).
IP adresini biz toplamayız. Ancak sunucu sağlayıcısı (Supabase) her internet isteğinde olduğu gibi IP adresini görebilir ve kendi kayıtlarında tutabilir; bu kayıtlar bizim kontrolümüzde değildir.

**Kimler görür:** takma adın, avatar/çerçeve/unvanın, seviyen, XP'n ve ligin diğer oyunculara görünür.

**Ne kadar süre:** sunucudaki `players` satırı (ve ona bağlı lig, ödül, arkadaş kayıtları) sen silene kadar kalır.

### Silme hakkı
Ayarlar → Dünya sıralaması → **"Katılımdan ayrıl ve verimi sil"** (Sıralama ekranının altında da var).
İki kez onay istenir; ardından sunucuda `delete_player` çalışır ve `players` satırın silinir, bağlı tüm kayıtlar `on delete cascade` ile gider.
Bu cihazdaki sıralama kimliği, önbellek ve gönderim kuyruğu da silinir. Ayrılmadan önce alınmış otomatik yedeklerde şifreli kimlik, o yedekler sırası gelip silinene kadar kalır (son 7 kullanım gününün kapanış yedekleri ile güncelleme, sıfırlama ve yükleme öncesi yedeklerin her türden son 3 tanesi tutulur); sunucudaki kayıt silindiği için artık bir şeye erişmez. Ayrıldıktan sonra uygulama sunucuya istek atmaz.
Sunucuya ulaşılamazsa hiçbir şey silinmez ve tekrar denemen istenir.

### İletişim
https://github.com/kodvera/pyquest/issues (Hakkında → Bize ulaşın).

## English

### In short
PyQuest needs no account. If you do not join the world leaderboard, none of your data leaves this device.

### Stays on this device
- Lesson progress, XP, PyCoin, items, quests, streak, settings: browser storage (`localStorage`).
- Automatic backups: `%APPDATA%\PyQuest\backups\` (the Electron `userData` folder). They stay on this device and are never sent anywhere.
  Backups (`pyquest-backup-v2`) are encrypted with a key bound to your Windows account (`safeStorage`): progress (XP, completed lessons, nickname, streak, settings) is in `enc.data` and, if you joined, the leaderboard identity separately in `enc.device`; none of it appears as plain text in the file. A file saved with Settings > Download backup is encrypted too, never includes the leaderboard identity and opens only on the same computer and Windows account.
  If encryption is not available (for example on Linux without a keyring), the progress backup is written unencrypted and marked `encrypted: false`, and the leaderboard identity is not written at all; the same data is already stored unencrypted in `localStorage`. Older (`pyquest-backup-v1`) backups keep progress unencrypted; most are deleted as new backups arrive, but the one with the most XP and rare reset or import backups can stay for a long time. You can delete them by hand from the `backups` folder.

- Leaderboard → Your records shows only the data on this device; it sends no request to the server.

### World leaderboard (optional)
Server: the Supabase project in `leaderboard-config.js`.

**When:** only after you type a nickname on the Leaderboard screen, tick the consent box and press "Join".
Before that, no network request is made (`leaderboard.js`: `active()` is `false` without an identity; tests: `tests/leaderboard.test.js`, `tests/privacy.test.js`).
Consent is asked again on every join; it is not remembered.

**Sent to the server:**
- nickname (3–16 characters),
- `player_id`: a randomly generated UUID,
- `p_secret`: a 64-hex-character secret (your leaderboard identity; the server keeps only its SHA-256 hash),
- the IDs of your equipped avatar, frame and title,
- progress event IDs: once on joining, the IDs of lessons finished, exams passed and bosses beaten; afterwards each new lesson (with the hint level used), exam, first boss win and correct review answer,
- a friend code, if you add a friend.

**Not sent:** email, full name, the Python code you write, lesson code or content, your XP number (the server computes XP from the events; the client never sends XP).
We do not collect your IP address. The hosting provider (Supabase) can see it, as with any internet request, and may keep it in its own logs; those logs are not under our control.

**Who sees it:** your nickname, avatar/frame/title, level, XP and league are visible to other players.

**How long:** your `players` row on the server (and its league, reward and friend records) stays until you delete it.

### Right to delete
Settings → World leaderboard → **"Leave and delete my data"** (also at the bottom of the Leaderboard screen).
You confirm twice; the server then runs `delete_player`, which deletes your `players` row, and every linked record goes with it via `on delete cascade`.
The leaderboard identity, cache and send queue on this device are deleted too. Automatic backups taken before you left keep the encrypted identity until they rotate out (the closing backups of the last 7 days of use and the last 3 of each update, reset and import backup are kept); since the server record is gone, it no longer gives access to anything. After you leave, the app sends no requests to the server.
If the server cannot be reached, nothing is deleted and you are asked to try again.

### Contact
https://github.com/kodvera/pyquest/issues (About → Contact us).
