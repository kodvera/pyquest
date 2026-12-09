# Üretim notları: PyQuest — Code Your Future (2026-12-09)

## Çıktı
- `PyQuest_Cinematic_Introduction.mp4`: 60,000 sn, 3600 kare, 1080x1920 (9:16), 60/1 fps, H.264 High yuv420p, ~4 Mbps, AAC LC 48 kHz stereo, -14,0 LUFS, -1,8 dBTP. Git dışında (`.gitignore`: `marketing/**/*.mp4`).
- `Subtitles.srt` (19 Türkçe satır), `Script.md`, `Thumbnail.png` (son kare, 1080x1920).
- Kaynak: `F:\pyquest-tanitim\video5` (`mc/`, `rm/`, `port/`, `hf/`).

## Üç sistem, gerçekte ne yaptı
| Sistem | Sürüm | Görevi | Kanıt |
|---|---|---|---|
| Motion Canvas | 3.17.2 | Üç geometri plakası: kod alanı + kırılma (0–7,5), LEARN/BUILD/LEVEL UP geometrisi (32,5–45), final çerçeveleri ve mor ışık (45–60) | `mc/src/scenes/*.tsx`; editörden PNG dizisi (451 + 750 + 901 kare), ffmpeg ile H.264 |
| Remotion | 4.0.549 | Tipografi katmanı: başlık, MEET PYQUEST, 9 özellik etiketi, kinetik LEARN/BUILD/LEVEL UP, kapanış yazıları | `rm/src/Type.tsx`; `npx remotion render Type` referans render'ı |
| HyperFrames | 0.10.23 | Ana kompozisyon ve nihai render: logo açılışı, gerçek ekran çekimleri ve kamera, MC plakaları, tipografi alt kompozisyonu, altyazı, ses | `hf/index.html`, `hf/assets/film.js`, `hyperframes render --fps 60 --quality delivery` |

Remotion katmanı `remotion-to-hyperframes` skill'iyle HyperFrames'e port edildi (`hf/compositions/type.html`): lint 0 engel, 1 uyarı (`delayRender`, düşürüldü). Eval: Remotion ve HyperFrames render'ları arasında 3600 karede SSIM ortalama 0,99944, en düşük 0,99786 (eşik 0,90). Karelerin çoğu boş olduğu için ortalama şişkindir; en düşük değer daha anlamlıdır.

Nihai video HyperFrames ile render edildi, Remotion ile değil: tipografi Remotion'da yazıldı ve doğrulanmış port olarak ana kompozisyona girdi. Motion Canvas'ın başsız (headless) render'ı yok; render editörde Render düğmesiyle başlatıldı.

## Görüntü
- Uygulama ekranları gerçek: PyQuest 2.0.0'dan 2026-12-08'de alınmış 3840x2160 PNG'ler ve 60 fps kayıtlar (`kod.mp4`, `seviye.mp4`, `lig.mp4`). O tarihten sonra uygulama kodu değişmedi (yalnız pazarlama commit'leri). Profil "Deniz" örnek veridir, diğer oyuncu adları uydurmadır; sıralama yerel sahte sunucudan gelir.
- Logo: `marketing/logo/pyquest-sembol-seffaf.svg` (2026-12-08 geometrik P monogramı), yolu birebir kullanıldı.
- Açılıştaki kod satırları ve S4 geometrisi uygulama ekranı değildir, hikâye için çizildi.
- Renkler: #08090D, #FFFFFF, #7774FF; Inter ve JetBrains Mono yerel woff2.

## Ses
- Seslendirme: ElevenLabs, Brian, `eleven_multilingual_v2`, Türkçe, 19 ayrı cümle (~460 karakter). Scribe dökümü metinle birebir eşleşti.
- Müzik ve efektler `hf/tools/sound.mjs` ile sentezlendi (E minör, 120 BPM; dışarıdan örnek ya da lisanslı müzik yok). Efekt zamanları görsel olaylardan (`hf/tools/cues.mjs`).
- Kökler: anlatım -17,9 LUFS, müzik -22,9, efekt -25,8; anlatım sırasında müzik %50 kısılır.

## Kalite kontrol
- `tools/qc.mjs`: çözünürlük, 60/1 fps, 3600 kare, süre, H.264/yuv420p, AAC 48 kHz, -14 LUFS, -1,8 dBTP geçti.
- Benzersiz kare: 10 bölümün 8'i tam geçti. 33,6 sn (19/36) ve 34,6 sn (18/36) LEARN tutuşu ve yavaş başlayan çubuk dolumu; 25 sn (30/36) lig çekiminde yavaş kamera. 30→60 kopya değil; diğer hareketli bölümler 36/36.
- Siyah bölümler: 0–0,47 sn (brief gereği karanlık açılış) ve 44,68–45,47 sn (S4 sonunda çöküş, final darbesinden önce).
- Gözle incelendi: her sahneden en az iki kare, geçişler. Bulunup düzeltilenler: logo maskesi P'yi açmıyordu; LEARN imleci harfleri izlemiyordu; kürsü taban çizgileri erken görünüyordu; altyazı sahne kesmesini geçiyordu; metinler platform güvenli alanı dışındaydı (y 288–1248'e taşındı); açılışta kamera başlığın arkasını erken dolduruyordu.
- Ses bir insan tarafından dinlenmedi; yalnız ölçüldü ve dökümü alındı.

## Bilinmesi gereken
- ElevenLabs ücretsiz planı ticari kullanıma uygun değil (ADR-103). Ücretli reklamda kullanmadan önce lisanslı plan gerekir.
- Kalan HyperFrames uyarısı: ortalanmış başlıklar TikTok'un sağ sütun sınırına (x 780, y > 840) yakın; altyazı x 110–970 aralığında.
