# PyQuest UI System

## Direction

A quiet, desktop-first Python workbench: Linear's restrained hierarchy, IDE-like code/terminal surfaces, and a course map that keeps learning progress visible. Keep the app original; do not mimic a specific brand.

## Tokens

| Role | Token | Value |
|---|---|---|
| App background | `--bg-app` | `#0B1220` |
| Deep surface | `--bg-deep` | `#070D18` |
| Surface | `--bg-surface` | `#111C2D` |
| Elevated surface | `--bg-elevated` | `#18263B` |
| Hover surface | `--bg-hover` | `#22334B` |
| Terminal | `--bg-terminal` | `#0E1725` |
| Primary text | `--text-primary` | `#EEF4FC` |
| Secondary text | `--text-secondary` | `#C3D0E0` |
| Muted text | `--text-muted` | `#9BAEC4` |
| Border | `--border-default` | `#2B3B52` |
| Primary action | `--accent-primary` | `#2CC7E8` |
| Secondary action | `--accent-blue` | `#4D86F7` |
| Success only | `--accent-success` | `#39C98A` |
| Warning | `--accent-warning` | `#E5B968` |
| Error | `--accent-danger` | `#F27777` |

Light mode remaps semantic tokens to slate-white surfaces and deep-navy text. Never use green as a brand/action color; reserve it for completed/success states.

## Type

- UI: `Segoe UI Variable`, then `Segoe UI`, system sans-serif.
- Code: `Cascadia Code`, then `Consolas`, monospace.
- Scale: 12 / 13 / 14 / 16 / 20 / 28 px. Body copy uses 1.55 line-height.
- Use tabular numerals for XP, timers, and chart labels.

## Layout and components

- 240 px sidebar, collapsible to 64 px; one content viewport with consistent 24 px gutters.
- Lesson view remains a two-pane workbench: teaching/quiz at left, editor/terminal at right.
- Playground keeps editor and output side-by-side; its saved snippets/history are secondary, not competing columns.
- 4/8 px spacing rhythm; 6/8/12 px radii; 1 px borders; restrained shadows only for menus/dialogs.
- A screen gets one clear primary action. Secondary controls stay quiet.
- Use SVG icons, visible focus rings, native buttons/labels, and text labels alongside status colors.
- Honor `prefers-reduced-motion`; animate opacity/transform only and keep short transitions interruptible.

## Data integrity

- Do not reset or migrate existing `pyquest_*` localStorage keys.
- New activity history, code drafts, snippets, theme, and profile name use separate versioned keys.
- Weekly charts must show recorded XP only; missing days are zero, not synthetic history.
- No AI-mentor UI is shown until a real provider/configuration exists.

## Search note

The UI/UX Pro Max design-system lookup was tried twice; its built-in palette kept returning green as the primary accent, which conflicts with the explicit brief. This brief-specific token set is a deliberate fallback, with green restricted to success states.

## v3: Aurora glass (28 Kasım 2026)

- UI/UX Pro Max veritabanı bu ürün için Claymorphism + Comic Neue önerdi; kullanıcı çocuksu görünüm istemediği için reddedildi. Seçilen stil: **Aurora UI** + koyu cam yüzeyler (Linear/Raycast hissi).
- Arka plan: `animations.js` içindeki `BgEngine`, yarım çözünürlükte ~30 fps aurora + yıldız çizer. Sistem "hareketi azalt" açıksa varsayılan olarak sabit kalır; kullanıcı "Canlı Sahne" ile açabilir (`pyquest_bg`).
- Yüzeyler yarı saydam: `--bg-surface`, `--bg-deep`, `--glass` (backdrop blur). Kod editörü ve terminal okunabilirlik için neredeyse opak kalır.
- Marka geçişi `--grad-brand` (cyan → mavi → mor) yalnızca ana eylem, ilerleme çubukları ve aktif öğelerde kullanılır. Yeşil yine yalnızca başarı içindir.
- Öğrenme Yolu: bölüm kartı (ilerleme halkası) + iki yana açılan ders kartları ve zaman çizgisi. Dar alanda tek sütuna iner (`@container`).
- Tüm v3 kuralları `styles.css` sonundaki "v3 — Aurora glass layer" bölümündedir.

## v4: Temalar ve ses (29 Kasım 2026)

- UI/UX Pro Max renk veritabanından alınanlar: IDE paleti (#0F172A zemin, #1B2336 kart, #22C55E çalıştır yeşili) → **Kod Editörü** teması; bitki/doğa paleti (#15803D + #D97706) → **Orman**; sağlık camgöbeği (#ECFEFF, #164E63, #0891B2) → **Nane**.
- Toplam 9 tema: Aurora, Gece Yarısı (OLED), Kod Editörü, Okyanus, Orman, Gün Batımı, Gün Işığı, Kâğıt, Nane. Kimlikler `themes.js` içinde; `dark` ve `light` eski kayıtlarla uyum için korunur.
- Her tema yalnızca token değiştirir (`[data-skin="..."]`). Vurgu renkleri `--accent-rgb`, `--accent2-rgb`, `--accent3-rgb` olarak "r, g, b" biçiminde tutulur; sözdizimi renkleri `--syn-*`.
- Ses: veritabanının "geri bildirimi aşırı kullanma" kuralına uygun olarak klavye sesi kısa (≈35 ms), hafif ve tuş basılı tutulunca seyreltilir; ayarlardan kapatılabilir ve seviyesi ayarlanabilir.
