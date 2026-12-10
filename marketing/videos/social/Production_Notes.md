# Üretim notları: PyQuest — LEVEL UP (2026-12-10)

## Çıktı
- `PyQuest_Level_Up_Trailer.mp4`: 60,000 sn, 3600 kare, 1080x1920 (9:16), 60/1 fps, H.264 High yuv420p, 6,6 Mbps, AAC LC 48 kHz stereo, -14,0 LUFS, -1,8 dBTP. Git dışında (`.gitignore`).
- `Voiceover.wav`: yalnız anlatım, 48 kHz, 60 sn, film zamanına yerleştirilmiş (git dışında).
- `PyQuest_Level_Up.srt` (14 Türkçe satır), `Script.md`, `Thumbnail.png` (49,62 sn karesi: LEVEL UP. ve dolan seviye çubuğu, 1080x1920).
- Kaynak: `F:\pyquest-tanitim\video6` (`mc/`, `rm/`, `port/`, `hf/`).
- Önceki film (Code Your Future) dosyaları `Code_Your_Future/` alt klasörüne taşındı; aynı adlı dosyalar çakışıyordu.

## Üç sistem, gerçekte ne yaptı
| Sistem | Sürüm | Görevi | Kanıt |
|---|---|---|---|
| Motion Canvas | 3.17.2 | Üç plaka: kod tüneli + satırların P'yi doldurması (0–12), gerçek ekran duvarında kamera montajı (39–48), seviye çubuğu → logo imleci ve final (48–60) | `mc/src/scenes/{hook,montage,final}.tsx`; PNG dizisi (720 + 540 + 720 kare), ffmpeg ile H.264 |
| Remotion | 4.0.549 | Tipografi katmanı: STOP SCROLLING, YOUR FUTURE IS WAITING, THIS IS PYQUEST, 8 kinetik başlık, +90 XP sayacı, LEVEL 15→16, LEVEL UP, kapanış | `rm/src/Type.tsx`; `npx remotion render Type` referans render'ı |
| HyperFrames | 0.10.23 | Ana kompozisyon ve nihai render: gerçek ekran çekimleri ve kamera, rozet açılışı, lig merdiveni, MC plakaları, tipografi alt kompozisyonu, altyazı, ses | `hf/index.html`, `hf/assets/film.js`, `hyperframes render --fps 60 --quality delivery` |

Remotion katmanı `remotion-to-hyperframes` ile HyperFrames'e port edildi (`hf/compositions/type.html`). Lint: 0 engel, 1 uyarı (`delayRender`, düşürüldü). Eval: iki render arasında 3600 karede SSIM ortalama 0,99972, p05 0,99862, en düşük 0,99714 (kare 3027; eşik 0,90). Ayrıntı: `port/TRANSLATION_NOTES.md`.

Motion Canvas'ın kendi başsız render'ı yok. Editör tarayıcı panelinde çalışırken panel kapanınca render durdu; final sahnesi `mc/render-headless.cjs` ile başsız Chrome'da (puppeteer-core) editörün Render düğmesine basılarak render edildi (720 kare, 48 sn).

Montaj plakasına hareket bulanıklığı ffmpeg `tmix` (3 kare, 1-2-1 ağırlık) ile verildi; kare sayısı ve 60 fps korunur. Uygulama çekimleri arasındaki kesmelerde giren çekim 0,16 sn bulanıklık ve itmeyle açılır.

## Görüntü
- Uygulama ekranları gerçek: PyQuest'ten 2026-12-08'de alınmış 3840x2160 PNG'ler ve kare kare 60 fps kayıtlar (`kod.mp4`, `seviye.mp4`, `lig.mp4`). O tarihten sonraki tek uygulama değişikliği Yapımcı hesabı; gösterilen ekranları etkilemez. Profil "Deniz" örnek veridir, diğer oyuncu adları uydurmadır; sıralama yerel sahte sunucudan gelir.
- Sayılar ekrandan: +90 XP "Ders tamamlandı!" penceresinden, Seviye 15 → 16 "Seviye atladın!" penceresinden.
- Lig amblemleri uygulamanın kendi SVG'leri (`assets/leagues`, 2026-12-10'da yeniden kopyalandı); adlar `leaderboard.js`'ten. Fatih (conqueror) sunucuda henüz olmadığı için gösterilmedi.
- Logo: `marketing/logo/pyquest-logo-video.svg` yolları birebir (P gövdesi, > oku, #8B93F0 imleç çubuğu). Yay 48 parçalı çokgenle çizildi.
- Açılıştaki kod satırları uygulama ekranı değildir, hikâye için yazıldı.
- Renkler: #08090D, #FFFFFF, #7774FF; Inter ve JetBrains Mono yerel woff2.

## Ses
- Seslendirme: ElevenLabs, Brian (`nPczCjzI2devNBz1zQrb`), `eleven_multilingual_v2`, Türkçe, hız 1,05, 14 ayrı cümle (~410 karakter). Scribe dökümü metinle kelime kelime eşleşti (Python, PyQuest, XP doğru).
- Müzik ve efektler `hf/tools/sound.mjs` ile sentezlendi (A minör, 120 BPM; dışarıdan örnek ya da lisanslı müzik yok). 124 efekt, zamanları görsel olaylardan (`hf/tools/cues.mjs`).
- Anlatım sırasında müzik %50 kısılır; master -14 LUFS, tepe -1,8 dBTP.

## Kalite kontrol
- `tools/qc.mjs`: çözünürlük, 60/1 fps, 3600 kare, 60,000 sn, H.264/yuv420p, AAC 48 kHz, -14 LUFS, -1,8 dBTP geçti.
- Benzersiz kare: 8 bölümün 4'ü tam geçti (3,5 / 28,2 / 40 / 45,8 sn). Geçmeyen 4 bölümde (4,5 / 13 / 48,2 / 50,5) fark dizisi düzgünce azalıyor: yavaşlayan hareket, kayıttaki tuş araları ve seviye çubuğunun vuruşlar arası beklemesi. 30→60 kopyasının değişken sıfır deseni yok.
- Koyu bölümler (blackdetect): 37,98–39,1 (bilinçli nefes, mor çizgi ve yükselen ses), 4,8–6,07 (tünelden P'ye geçiş; P ekranın küçük bir bölümü), 50,6–51,43 (çubuk logoya dönüşürken), 1,98–2,17.
- `hyperframes check`: geçti, 0 hata. Uyarılar: 15 güvenli alan (büyük kelimeler ve altyazı TikTok/Shorts kenarlarına yakın; içerik y 290–1242 aralığında), 5 lig adı 0,4 sn'den kısa ekranda (tırmanış hareketi bilinçli), taşma bilgileri (uygulama düzlemi bilinçli büyük).
- Gözle incelendi: her sahneden en az iki kare, geçişler. Bulunup düzeltilenler: başlıklar ve altyazı platform güvenli alanı dışındaydı (başlık üstü 200 → 290, altyazı 1240 → 1110; iki logo 60 px yukarı); montajda altyazı yokken alt karartma vardı; lig amblemleri küçüktü.
- Ses bir insan tarafından dinlenmedi; yalnız ölçüldü ve dökümü alındı.

## Bilinmesi gereken
- ElevenLabs ücretsiz planı ticari kullanıma uygun değil (ADR-103). Ücretli reklamda kullanmadan önce lisanslı plan gerekir.
- Son seslendirme cümlesi ("PyQuest. Bir sonraki seviyen şimdi başlıyor.") briefte yoktu; sloganın Türkçesi olarak eklendi.
