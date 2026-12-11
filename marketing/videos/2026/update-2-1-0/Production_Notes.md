# Yapım notları — Güncelleme 2.1.0 (Video 7, 2026-12-11)

## Çıktı
- `PyQuest_Update_2_1_0_60s.mp4` (git dışında, `.gitignore`): 1080x1920, 60/1 fps, 3600 kare, 60,000 sn, H.264 High yuv420p 5,1 Mbps, AAC 48 kHz stereo.
- Ses: -14 LUFS, gerçek tepe -1,6 dBTP (`tools/qc.mjs` ölçümü). Siyah bölüm yok, sessizlik yok.
- Benzersiz kare denetimi: 15, 22,4, 44,5 sn'de 36/36, 48,5 sn'de 60/60.
- `PyQuest_Update_2_1_0.srt` (17 satır), `Voiceover.wav` (git dışında), `Thumbnails/`.

## Kaynak
- Proje: `F:\pyquest-tanitim\video7\hf` (HyperFrames 0.10.23; video5 yapısı: `film.js` saf `draw(t)`, kamera anahtarları `assets/shots.js`).
- Çekim: `F:\pyquest-tanitim\video7\footage-tools` (`s-*.js`, `runall.sh`), uygulama `main` 05cfc0e. 3840x2160, 60 fps kare kare (sanal saat). Yalıtılmış userData, yerel sahte Supabase (PGlite). `net-proof-v7-*.json`: gerçek ağa 0 istek. Katılım yapan çekimlerde canlı Supabase adresine giden istekler CDP ile yakalanıp yerelde yanıtlandı; canlı sunucuya hiçbir istek ulaşmadı.
- Oyuncu adı uydurma ("Pito", `pito_kodlar`).

## Ses
- ElevenLabs Brian (`nPczCjzI2devNBz1zQrb`), `eleven_multilingual_v2`, stability 0.45, similarity 0.8, style 0.25, hız 1,0. 17 cümle, ~530 karakter (07 bir kez yeniden üretildi). Scribe dökümü metinle kelime kelime eşleşti ("Pay-Kuest" → "Pi Quest" olarak döküldü, beklenen).
- Müzik ve efektler sentez (`tools/sound.mjs`): 120 BPM, D minör, ölçüler çift saniyelerde; giriş basılı tutma süresince yükselen uğultu, final melodisi F majöre çözülür.
- Ücretsiz ElevenLabs planı ticari kullanıma uygun değil (ADR-103): ücretli reklamdan önce plan yükseltilmeli.

## Bilinen ve kabul edilen
- `hyperframes check`: 0 hata. TikTok sağ kenar güvenli alan uyarıları (ortalanmış altyazı, "PyQuest", CTA) video 6'daki gibi kabul edildi.
- `basili-tut.mp4`'te onaydan sonra Ayarlar > Hakkında paneli (gerçek ad) beliriyor; filmde sayfa zemin rengiyle (#080A09) kapatıldı, hiçbir karede görünmüyor (kare kontrolüyle doğrulandı).
- 2.1.0 henüz yayımlanmadı (`package.json` 2.0.0, CHANGELOG `[Unreleased]`). Video sürüm çıkınca kullanılmalı.

## Düzeltilenler (render arası)
- Logo açılışlarında 0,5 sn boş siyah: süpürme yolun ortasından başlatıldı.
- 22 sn kesmesinde önceki ekran (Öğrenme yolu) görünüyordu: `rekorlar.mp4` 1,05 sn'den başlatıldı.
- "Bugünün hedefi: tek ders." yanlıştı (hedef günde en çok 3 ders): "Her gün küçük bir hedef." oldu.
