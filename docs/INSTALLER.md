# Windows kurulum dosyası

`PyQuest-Setup-<sürüm>.exe`, electron-builder + NSIS ile üretilir. Windows 10/11 64 bit içindir. Node.js ve Python kurmak gerekmez.

## Komutlar

| Komut | Ne yapar |
| --- | --- |
| `npm ci` | Bağımlılıkları kurar |
| `npm start` | Geliştirme: kaynaktan çalıştırır |
| `npm run dist:dir` | Kurulumsuz üretim paketi: `dist/win-unpacked/` |
| `npm run dist` | Kurulum dosyası: `dist/PyQuest-Setup-<sürüm>.exe` |
| `npm run smoke` | `dist/win-unpacked` paketini geçici profille açıp dener |
| `npm run release:check` | Yayın öncesi denetim: sürüm, `package-lock.json`, `CHANGELOG.md`, etiket, temiz çalışma alanı |
| `npm run release:build` | Denetim, test, kurulum dosyası, smoke ve sürüm notu; hiçbir şey yayınlamaz |
| `npm run release:notes` | Var olan derlemeyi denetler; `dist/RELEASE_NOTES.md` ve `dist/SHA256SUMS.txt` yazar |
| `npm run pack` | Eski klasör paketi (`PyQuest-App`), değişmedi |

Kurulu bir kopyayı denemek için: `node scripts/smoke.js "<kurulum klasörü>\PyQuest.exe"`.

İlk derleme Electron ve NSIS'i GitHub'dan indirir. Electron indirilemiyorsa eldeki kopya kullanılabilir (PowerShell'de tırnaklar gerekli):

```powershell
npm run dist -- "-c.electronDist=F:\pyquest\node_modules\electron\dist"
```

## Kararlar

- **PyInstaller yok.** Ayrı bir Python sunucusu yoktur; Python, Pyodide (WASM) ile Electron'un kendi alt sürecinde çalışır ve pakete girer.
- **`asar: false`.** Python süreci Node izin modeliyle yalnız `py-runner.js` ve `pyodide` klasörünü okur. Dosyalar diskte açık durunca bu yollar geliştirmedekiyle aynı kalır. electron-builder bu yüzden uyarı yazar.
- **`runAsNode` sigortası açık kalır**; kod çalıştırıcılar `ELECTRON_RUN_AS_NODE` ile başlar. `NODE_OPTIONS` ve `--inspect` kapalıdır. Geliştirici araçları paketli uygulamada kapalıdır.
- **`appId` (`com.kodvera.pyquest`) değiştirilmez**: Windows güncellemeyi ve kaldırmayı bununla eşler.

## Kurulum sihirbazı (`build/installer.nsh`)

- **Masaüstü kısayolu oluştur** kutusu varsayılan olarak işaretlidir. Kısayolu electron-builder değil bu dosya oluşturur ve siler (`createDesktopShortcut: false`). Sessiz kurulumda kapatmak için: `PyQuest-Setup-<sürüm>.exe /S --no-desktop-shortcut`.
- **Dolu klasör koruması.** Kaldırıcı kurulum klasörünü tümüyle siler. PyQuest'e ait olmayan dolu bir klasör seçilirse sihirbaz içinde `PyQuest` alt klasörü açar ve yolu gösterir; sessiz kurulum (`/S /D=...`) kurmadan çıkar (kod 2). Yarım kalmış bir kurulum da yabancı klasör sayılır: önce kalan dosyaları sil. Kurulum klasörüne sonradan koyulan dosyalar kaldırmada silinir.
- Kaldırma, electron-builder'ın `%LOCALAPPDATA%\pyquest-updater` içine bıraktığı kurulum kopyasını da siler.

## Kullanıcı verisi

İlerleme, XP, ayarlar ve sıralama kimliği `%APPDATA%\pyquest` içindeki localStorage'dadır; kurulum klasöründe veri yoktur. Güncelleme ve kaldırma bu klasöre dokunmaz (`deleteAppDataOnUninstall: false`). Zip sürümü de aynı klasörü kullanır. `package.json` içindeki `name` değişirse ya da üst düzey `productName` eklenirse klasör de değişir ve ilerleme kaybolmuş görünür; `tests/build.test.js` bunu denetler.

### Otomatik yedekler (`backup.js`)

Yedekler `%APPDATA%\pyquest\backups` içindedir: `<sıra>-<tarih>-<neden>.json`.

| Neden | Ne zaman | Kaç tane kalır |
| --- | --- | --- |
| `guncelleme` | Kayıtları en son başka bir sürüm açtıysa, sayfa betikleri çalışmadan önce | 3 |
| `sifirlama`, `yukleme` | İlerlemeyi sıfırlama ve yedekten yükleme öncesi; yedek alınamazsa işlem yapılmaz | 3'er |
| `kapanis` | Pencere kapanırken ve açıkken 10 dakikada bir, süre sayaçları dışında bir kayıt değiştiyse | Günde 1, son 7 kullanım günü |

- En yüksek XP'li yedek hiç silinmez. Bozuk dosyalar sayılmaz ve silinmez.
- Yedek, localStorage içeriğinin kopyasıdır; açık LevelDB dosyaları kopyalanmaz. Dosya geçici adla yazılır, SHA-256 ile doğrulanır, sonra adını alır.
- **Kendiliğinden kurtarma:** depoda sürüm işareti (`pyquest-data-version`) ve ilerleme yoksa en yeni sağlam yedek geri yüklenir. İlerleme varsa yedek asla üstüne yazılmaz.
- **Elle kurtarma:** Ayarlar > Yedekten yükle ile bu klasörden bir dosya seç.
- Sıralama kimliği yedekte yalnız Windows hesabına bağlı şifreyle (`safeStorage`) durur; elle yüklemede geri gelmez.
- **Her şeyi silmek:** uygulamayı kaldır, sonra `%APPDATA%\pyquest` klasörünü elle sil. Kaldırıcı bunu kendiliğinden yapmaz.

## Yayın

Sürümün tek kaynağı `package.json` içindeki `version` alanıdır. Uygulama, kurulum dosyasının adı, exe bilgileri ve `latest.yml` onu okur; başka yere sürüm numarası yazma. Numara `MAJOR.MINOR.PATCH`: uyumsuz ya da çok büyük değişiklik, yeni özellik, yalnız hata düzeltmesi.

1. `npm version <x.y.z> --no-git-tag-version` (`package-lock.json` da güncellenir).
2. `CHANGELOG.md`: `[Unreleased]` maddelerini `## [x.y.z] - YYYY-MM-DD` başlığının altına taşı, üstte boş `[Unreleased]` bırak. Başlıklar: `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, `Security`, `Known issues`. Commit.
3. `npm run release:build` ve [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md). `dist/RELEASE_NOTES.md` GitHub sürüm notudur; `CHANGELOG.md` bölümünden üretilir, elle düzenleme.
4. **Yayın onayı:** `git tag v<x.y.z>` ve yalnız bu etiketi gönder: `git push origin v<x.y.z>` (`--tags` değil; yerelde eski `v3.0.x` etiketleri olabilir). `release.yml` aynı adımları çalıştırır ve **taslak** sürüm açar.
5. Taslağı kontrol et ve GitHub'da elle yayınla. GitHub Actions yoksa `dist/` içindeki kurulum dosyası, `.blockmap`, `latest.yml` ve `SHA256SUMS.txt` elle yüklenir.

## Otomatik güncelleme

`updater.js` (ana süreç, `electron-updater`) ve `update.js` (arayüz). Kaynak: GitHub Releases, `package.json` `build.publish`. Derleme bu bilgiyi `resources/app-update.yml` dosyasına yazar; bu dosyanın olmadığı kopya (kaynak kod, zip paket) denetim yapmaz.

1. Açılıştan 30 saniye sonra, sonra saatte bir bakılır; "güncel" yanıtından sonraki 4 saat içinde yeni istek atılmaz. Elle: Ayarlar > Hakkında.
2. `latest.yml` sıkı denetlenir: `X.Y.Z` sürümü, tam `PyQuest-Setup-<sürüm>.exe` adı (başka adres olamaz), SHA-512. Eski sürüme dönülmez, ön sürümler yok sayılır.
3. Kullanıcı **İndir** deyince iner; SHA-512 tutmazsa dosya silinir. Kesilen indirme **Yeniden dene** ile baştan başlar. 2 dakika veri gelmezse iptal edilir.
4. **Yeniden başlat ve kur**: kod çalışıyorsa reddedilir; pencere kapanır (yedek alınır), Python süreci kapanır, sonra sessiz kurulum başlar ve uygulama yeniden açılır. Uygulamayı normal kapatmak kurulum başlatmaz.

Uygulamada GitHub anahtarı yoktur; depo herkese açık olmalıdır. Taslak sürümler kullanıcıya görünmez. Yayında "Set as the latest release" işaretli olmalı: istemci yalnız o sürümü okur. `latest.yml`, `.exe` ve `.blockmap` aynı sürümde bulunmalı.

**Kanal:** `updater.js` içindeki `CHANNEL`. `'beta'` yapılırsa ön sürümler izlenir (`scripts/release.js` bugün yalnız `X.Y.Z` kabul eder).

**Deneme:** `npm run test:update` iki paket üretir, eskisini ayrı bir adla kurar, yerel sunucudan günceller ve siler. Sonuç `dist/try-update.log` dosyasında kalır. Electron inmediyse `npm run test:update -- --electron-dist=<klasör>`.

**İmzalama (sonraki aşama):** Sertifika eklenince electron-builder yayıncı adını `app-update.yml` dosyasına yazar ve electron-updater sonraki güncellemelerin imzasını kendiliğinden denetler. İmzasızken güvence HTTPS, GitHub hesabı ve SHA-512'dir; GitHub hesabını ele geçiren sahte güncelleme yayınlayabilir.
