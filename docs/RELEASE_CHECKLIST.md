# Yayın öncesi kontrol listesi

Her sürümden önce sırayla işaretle. Bir madde başarısızsa yayına çıkma.

## 1. Kod ve testler

- [ ] Çalışma dalı güncel, `git status` temiz (yalnızca bilerek eklenen dosyalar).
- [ ] `npm ci` hatasız.
- [ ] `npm test` çalıştı ve **0 fail**. Sonuç satırlarını (`# tests`, `# pass`, `# fail`, `# skipped`) sürüm notuna kopyala. Atlanan (skipped) testlerin nedeni biliniyor (ör. sistemde Python yok).
- [ ] README'deki test sayısı `npm test` çıktısıyla aynı.
- [ ] GitHub Actions'taki Tests iş akışı son commit için yeşil.

## 2. Sürüm numarası

- [ ] `package.json` içindeki `version` yeni sürüme yükseltildi (ör. `1.0.0`).
- [ ] `package-lock.json` aynı sürümü gösteriyor (`npm install --package-lock-only`).
- [ ] `CHANGELOG.md`: `[Unreleased]` başlığı `## [1.0.0] - YYYY-MM-DD` olarak değiştirildi, üstüne boş bir `[Unreleased]` açıldı.
- [ ] Bilinen sorunlar `### Known issues` altında.
- [ ] `npm run release:check` hatasız.

## 3. Dünya Sıralaması (Supabase)

İki yoldan biri seçilir; hangisi seçildiyse sürüm notunda açıkça yazılır.

**A. Sıralama kapalı yayın**
- [ ] `leaderboard-config.js` içinde `url: ''` ve `anonKey: ''`. Uygulama Sıralama ekranında "Sunucu henüz yapılandırılmadı" diyor ve hiçbir ağ isteği atmıyor (Geliştirici Araçları → Network boş).

**B. Sıralama açık yayın**
- [ ] `server/KURULUM.md` adımları uygulandı; `server/supabase-schema.sql` hatasız çalıştı; `players` tablosu ve `submit_score`, `delete_player`, `top_players`, `my_rank` fonksiyonları var.
- [ ] `leaderboard-config.js` içinde yalnızca `https://<proje>.supabase.co` adresi ve **anon / publishable** anahtar var. `service_role` veya `sb_secret_` anahtarı dosyada, depoda, ekran görüntüsünde ya da sürüm notunda **yok**.
- [ ] Temiz bir profille: katıl → listede görün → ayrıl → sunucuda kaydın silindiğini Table Editor'de doğrula.
- [ ] Katılmadan önce ağ isteği atılmadığını Network sekmesinde doğrula.

## 4. Gizlilik metni

- [ ] README (Türkçe ve English bölümü) gerçek davranışla aynı: varsayılan olarak yalnız GitHub'a sürüm sorulur; yalnızca sıralamaya katılınca takma ad, rastgele oyuncu kimliği/gizli anahtar, XP ve ders sayıları ile kozmetik kimlikleri gönderilir.
- [ ] Uygulama içindeki katılma penceresindeki metin ile README çelişmiyor.
- [ ] `CHANGELOG.md` **Security** bölümü güncel.

## 5. Paketleme

- [ ] `npm run release:build` hatasız bitti ([INSTALLER.md](INSTALLER.md)); etiket gönderilince `release.yml` bunları kendisi yapar.
- [ ] `build-exe.js` içindeki `appFiles` listesi tüm yeni `.js`/`.css` dosyalarını içeriyor (yeni dosya eklendiyse kontrol et; `tests/build.test.js` de bakar).
- [ ] `dist/` içinde `PyQuest-Setup-<sürüm>.exe`, `.blockmap`, `latest.yml`, `SHA256SUMS.txt` ve `RELEASE_NOTES.md` var.

## 6. Temiz makinede deneme

Node.js, Python ve önceki PyQuest kurulu olmayan bir Windows 10/11 makinesinde (veya yeni bir Windows kullanıcı hesabında):

- [ ] `PyQuest-Setup-<sürüm>.exe` kuruluyor (SmartScreen uyarısı beklenir: Ek bilgi → Yine de çalıştır); klasör seçimi, iki kısayol ve açılış çalışıyor.
- [ ] Önceki sürümün üzerine kurulunca ve kaldırıp yeniden kurunca ilerleme duruyor.
- [ ] İlk derste Python kodu çalışıyor (gömülü Pyodide).
- [ ] Türkçe/İngilizce geçişi tüm yeni ekranlarda çalışıyor: Günlük Görevler, Mağaza, Profil, Başarımlar, Mini Oyunlar, Patron Savaşları, İstatistikler, Sıralama.
- [ ] Mağazadan bir eşya al, kuşan; uygulamayı kapatıp aç, eşya ve PyCoin yerinde.
- [ ] Windows 10'da emoji/simgeler boş kutu olarak görünmüyor.
- [ ] Yeni temalarda (Zümrüt ve mağaza temaları) metin okunaklı; kontrast 4.5:1 hedefini karşılıyor.
- [ ] `prefers-reduced-motion` açıkken (Windows: Ayarlar → Erişilebilirlik → Görsel efektler → Animasyon efektleri kapalı) animasyonlar kapanıyor.

## 7. Eski kullanıcı verisi ve yedekler

- [ ] 3.0.1 ile ilerleme kaydedilmiş bir profille yeni sürüm açıldığında ders, XP, seri ve hedefler **sıfırlanmıyor**.
- [ ] 3.0.1'de dışa aktarılmış bir yedek dosyası yeni sürümde içe aktarılabiliyor.
- [ ] Eski paket klasörleri ve yedekler (ör. `PyQuest-App` yedeği, önceki sürüm zip'leri, kullanıcı yedek dosyaları) **silinmedi**; yeni paket ayrı bir klasöre/ada çıkarıldı.

## 8. Ekran görüntüleri

- [ ] [`docs/SCREENSHOTS.md`](SCREENSHOTS.md) listesindeki görüntüler yeni sürümle yeniden alındı ve `assets/screenshots/` altına kondu.
- [ ] Görüntülerde gerçek ad, e-posta, gerçek takma ad veya anahtar yok.

## 9. GitHub sürümü

- [ ] Etiket: `v1.0.0` (sürüm numarasıyla aynı). Yalnız bu etiket gönderildi (`--tags` değil); yayında "Set as the latest release" işaretli olmalı.
- [ ] Sürüm notu `RELEASE_NOTES.md` ile aynı; `npm test` sonucu ve sıralamanın açık/kapalı olduğu yazıldı.
- [ ] Taslak sürümde `PyQuest-Setup-<sürüm>.exe`, `.blockmap`, `latest.yml` ve `SHA256SUMS.txt` var; SHA-256 değeri notta:

  ```powershell
  Get-FileHash .\PyQuest-Setup-<sürüm>.exe -Algorithm SHA256
  ```

- [ ] Yüklenen kurulum dosyası indirilip SHA-256 tekrar hesaplandı, notla aynı.
- [ ] `npm run test:update` yayından önce geçti; yayından sonra bir önceki kurulu sürüm Ayarlar > Hakkında > Güncellemeleri denetle ile yenisini buldu ve kurdu.
- [ ] Önceki sürümler ve varlıkları silinmedi.
- [ ] README'deki "Releases" bağlantısı yeni sürümü açıyor.
