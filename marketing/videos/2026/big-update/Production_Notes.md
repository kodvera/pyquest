# Üretim notları: PyQuest Büyük Güncelleme (2026-12-08)

- Çıktı: `PyQuest_Big_Update_60s.mp4`, 60,000 sn, 3600 kare, 1920x1080, 60/1 fps, H.264 High yuv420p, 9,9 Mbps, AAC 48 kHz stereo, -14,0 LUFS, -1,8 dBTP.
- Kaynak proje: `F:\pyquest-tanitim\video4` (HyperFrames 0.10.23). MP4 ve WAV git dışında.
- Görüntü: PyQuest 2.0.0 uygulamasından 3840x2160. Profil ("Deniz") örnek veridir, diğer oyuncu adları uydurmadır, sıralama yerel sahte sunucudan gelir; canlı sunucuya istek gitmedi. Açılıştaki `ogrenme.py` ekranı uygulama değil, hikâye için çizildi.
- Unvan amblemleri, lig amblemleri ve çerçeveler uygulamanın kendi dosyalarından çizildi. Logo, `icon.png`'den elle vektöre çevrildi.
- Ses: ElevenLabs, Brian, `eleven_multilingual_v2`, 16 ayrı cümle. Final mikste Scribe dökümü metinle eşleşti.
- Müzik ve efektler `tools/sound.mjs` ile sentezlendi; dışarıdan örnek ya da lisanslı müzik yok.

## Kontrol
- `tools/qc.mjs`: tüm teknik kontroller geçti. Gerçek 60 fps testi, 30 fps'ten kopyalanmış bir sürümü reddettiği görülerek sınandı.
- Sahne ve geçiş kareleri gözle incelendi. Bulunup düzeltilenler: sönük final, kısa kalan Büyük Usta, üst üste binen geçişler.
- Ses bir insan tarafından dinlenmedi; yalnız ölçüldü ve dökümü alındı.

## Bilinmesi gereken
- Ses ElevenLabs ücretsiz planıyla üretildi; ücretli reklamda kullanmadan önce ticari lisanslı plan gerekir.

## Dikey sürüm (9:16)

`PyQuest_Big_Update_60s_9x16.mp4`: 1080x1920, 60 fps, 3600 kare. Ses, metin ve zamanlama yatay sürümle aynı; yalnız kadraj ve yerleşim değişti. Kaynak: `F:\pyquest-tanitim\video4-dikey` (`uyarla.py` yatay kaynaktan üretir). `qc.mjs` kontrolleri geçti.
