# Dünya sıralaması kurulumu (Supabase)

PyQuest'in "Dünya sıralaması" özelliği ücretsiz bir Supabase projesi kullanır. Kurulum yapılmadıkça
uygulama "Sunucu henüz yapılandırılmadı" der ve **hiçbir ağ isteği atmaz**. Kullanıcı ayrıca
"Katıl" demedikçe de hiçbir veri gönderilmez.

> **UYARI: SERVICE_ROLE ANAHTARINI ASLA UYGULAMAYA KOYMAYIN.**
> **service_role (ya da `sb_secret_...`) anahtarı tüm güvenlik kurallarını atlar. Uygulama dosyalarına,
> `leaderboard-config.js`'e, git deposuna veya ekran görüntüsüne GİRMEMELİDİR.**
> Uygulamaya yalnızca **anon public** (ya da `sb_publishable_...`) anahtarı yazılır. Bu anahtar herkese
> açıktır; uygulamanın içinde durması normaldir. (Uygulama service_role anahtarını tanırsa zaten kullanmayı reddeder.)

## 1. Ücretsiz proje açın

1. <https://supabase.com> adresinde hesap açın ve **New project** deyin.
2. Proje adı (ör. `pyquest-siralama`), güçlü bir veritabanı parolası ve size yakın bir bölge seçin.
3. Plan olarak **Free** yeterlidir. Projenin hazırlanmasını bekleyin (1–2 dakika).

## 2. Şemayı çalıştırın

1. Sol menüden **SQL Editor** → **New query**.
2. Bu klasördeki `supabase-schema.sql` dosyasının tamamını yapıştırın ve **Run** deyin.
3. Hata çıkmamalı. Dosyayı tekrar çalıştırmak güvenlidir (tablo/fonksiyonlar yeniden oluşturulur, veri silinmez).
4. Kontrol: **Table Editor**'de `players` tablosu görünür; **Database → Functions**'da `submit_score`,
   `delete_player`, `top_players`, `my_rank` vardır.

### 2b. Rekabet merkezi geçişi (002)

1. Aynı **SQL Editor**'de yeni bir sorgu açın.
2. `server/migrations/002_competitive_hub.sql` dosyasının tamamını yapıştırıp **Run** deyin (önce `supabase-schema.sql` çalışmış olmalı).
3. Hata çıkmamalı; dosyayı tekrar çalıştırmak güvenlidir, mevcut veriler silinmez.
4. Kontrol: **Database → Functions** listesinde adı `hub_` ile başlayan fonksiyonlar görünür.

Bu geçişten sonra uygulama XP sayısı göndermez; XP sunucuda hesaplanır. Ayrıntı: `docs/hub-contract.md`.
Yeni ders eklendiğinde `node server/gen-hub-catalog.js` ile XP kataloğunu yenileyip 002'yi yeniden çalıştırın.

### 2c. Yapımcı unvanı (yalnız sizin hesabınız)

002'yi çalıştırdıktan sonra SQL Editor'de kendi takma adınızla:

```sql
update public.players set is_creator = true where nickname = 'TAKMA_ADINIZ';
```

Bu hesap sıralamada herkese **Yapımcı** unvanıyla görünür; uygulama bir sonraki senkronda o bilgisayarda
sınırsız PyCoin ve mağazadaki tüm eşyaları açar. Geri almak için `false` yazın. Bayrağı yalnız SQL Editor
verebilir; uygulama ya da anon anahtarı bu sütunu değiştiremez.

## 3. Adres ve anon anahtarını alın

1. **Project Settings → API** (yeni panelde **Project Settings → API Keys** ve **Data API**).
2. **Project URL**'yi kopyalayın: `https://<proje-kimliği>.supabase.co`
3. **anon public** anahtarını (ya da **Publishable key**, `sb_publishable_...`) kopyalayın.
   **service_role / secret anahtarına dokunmayın.**

## 4. Uygulamaya yazın

Proje kökündeki `leaderboard-config.js` dosyasını açın:

```js
window.PYQUEST_LEADERBOARD = { url: 'https://<proje-kimliği>.supabase.co', anonKey: '<anon public anahtarı>' };
```

Uygulamayı yeniden başlatın, **Dünya sıralaması** sayfasında bir takma adla **Katıl** deyin.
Yalnızca `https://<ad>.supabase.co` biçimindeki adresler kabul edilir (uygulamanın güvenlik politikası
yalnızca bu adreslere bağlantıya izin verir).

## Ne gönderilir, ne saklanır?

- Gönderilen: takma ad, toplam XP, günlük/haftalık/aylık XP, tamamlanan ders sayıları, kuşanılan
  avatar/çerçeve/unvan kimlikleri. Seviye sunucuda XP'den hesaplanır.
- Gönderilmeyen: e-posta, gerçek ad, profil adı, yazılan kod, cihaz bilgisi.
- Uygulama rastgele bir oyuncu kimliği ve 32 baytlık gizli anahtar üretir (`pyquest_lb_v1`).
  Sunucu gizli anahtarın yalnızca SHA-256 özetini saklar.
- "Sıralamadan ayrıl ve verilerimi sil" düğmesi sunucudaki satırı tamamen siler.

## Hile hakkında dürüst not

XP uygulamanın içinde (istemcide) hesaplanır. Bu yüzden **hile tamamen önlenemez**: kararlı biri
yerel veriyi değiştirip sınırların içinde kalan sahte puanlar gönderebilir. Sunucudaki sınırlar
(günde en fazla 3.000 XP, haftada 15.000, ayda 50.000, toplam 100.000, en fazla 200 ders, 20 saniyede
bir gönderim, toplam XP'nin geriye gitmemesi) yalnızca **bariz** hileyi engeller.
Kötü niyetli bir kayıt görürseniz Supabase panelinde **Table Editor → players**'tan satırı silebilirsiniz.

Diğer bilinen sınırlar:

- Yeni oyuncu kaydı için IP tabanlı sınır yoktur; çok sayıda sahte kayıt açılabilir. Gerekirse
  Supabase'in ağ kısıtlamalarını ya da bir Edge Function ile ek doğrulamayı değerlendirin.
- Takma ad kara listesi küçüktür; uygunsuz adları panelden silebilirsiniz.
- Toplam XP geriye giderse (yedekten eski kayıt geri yükleme, sıfırlama) gönderim reddedilmez;
  sunucudaki yüksek değer korunur.

## Sorun giderme

- **"Sunucu henüz yapılandırılmadı"**: `url` veya `anonKey` boş, adres `https://...supabase.co` değil
  ya da yanlışlıkla service_role anahtarı yazılmış.
- **"Sunucu bu isteği reddetti"**: şema eksik/eski olabilir; `supabase-schema.sql`'i yeniden çalıştırın.
- **"İnternet yok"**: bağlantı yoksa son yüklenen liste gösterilir; bağlanınca **Yenile** deyin.
- Ücretsiz Supabase projeleri uzun süre kullanılmazsa duraklatılabilir; panelden yeniden başlatın.
