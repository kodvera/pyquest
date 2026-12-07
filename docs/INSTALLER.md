# Windows kurulum dosyası

`PyQuest-Setup.exe`, electron-builder + NSIS ile üretilir. Windows 10/11 64 bit içindir. Node.js ve Python kurmak gerekmez.

## Komutlar

| Komut | Ne yapar |
| --- | --- |
| `npm ci` | Bağımlılıkları kurar |
| `npm start` | Geliştirme: kaynaktan çalıştırır |
| `npm run dist:dir` | Kurulumsuz üretim paketi: `dist/win-unpacked/` |
| `npm run dist` | Kurulum dosyası: `dist/PyQuest-Setup.exe` |
| `npm run smoke` | `dist/win-unpacked` paketini geçici profille açıp dener |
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

- **Masaüstü kısayolu oluştur** kutusu varsayılan olarak işaretlidir. Kısayolu electron-builder değil bu dosya oluşturur ve siler (`createDesktopShortcut: false`). Sessiz kurulumda kapatmak için: `PyQuest-Setup.exe /S --no-desktop-shortcut`.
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

1. `npm version <x.y.z> --no-git-tag-version`, `CHANGELOG.md` güncellemesi, commit.
2. [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md).
3. `git tag v<x.y.z>` ve etiketi gönder. `.github/workflows/release.yml` test eder, derler, paketi dener ve **taslak** sürüm açar.
4. Taslakta yalnız SHA-256 satırı vardır: `CHANGELOG.md` bölümünü ekle, kontrol et ve GitHub'da yayınla.

## Otomatik güncelleme (kapalı)

Uygulamada güncelleme kodu yoktur; `electron-updater` kurulu değildir. Derleme, ileride gereken `latest.yml`, `.blockmap` ve `app-update.yml` dosyalarını şimdiden üretir. Açmadan önce:

1. Kod imzalama sertifikası al. İmzasız güncellemede yayıncı doğrulanamaz.
2. En az bir sürümü bu iş akışıyla yayınla. `latest.yml` her sürümde bulunmalı.
3. `electron-updater` bağımlılığını ekle; yalnız `app.isPackaged` iken ana süreçte denetle, indirmeden önce kullanıcıya sor.
4. README'deki "varsayılan olarak veri gönderilmez" metnini güncelle; denetim GitHub'a istek atar.
5. Eski sürümden yenisine güncellemeyi gerçek kurulumla dene.
