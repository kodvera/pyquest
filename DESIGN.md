---
name: PyQuest
description: Karne, a school report card at night. Ruled ink sheets, hairlines, one ballpoint-blue accent and a crimson stamp for what is earned.
colors:
  ink-0: "#07090D"
  ink-1-rail: "#0B0E14"
  ink-2-page: "#10141C"
  ink-3-sheet: "#161B25"
  ink-4-raised: "#1E2430"
  ink-5-hover: "#272E3B"
  ink-6: "#343C4B"
  ink-7: "#4A5262"
  ink-8: "#6E747F"
  paper-text: "#ECE8DF"
  paper-text-secondary: "#A9A59C"
  paper-text-muted: "#928E85"
  ballpoint-blue: "#6F9BF2"
  ballpoint-blue-hover: "#8DB1F6"
  ballpoint-ink: "#0B1530"
  stamp-crimson: "#C2453B"
  success: "#4FB286"
  warning-coin: "#D6A24A"
  danger: "#E5534B"
  danger-text: "#F08A84"
  karne-paper-page: "#F6F4EE"
  karne-paper-sheet: "#FFFFFF"
  karne-paper-rail: "#EEEBE3"
  karne-paper-raised: "#F0EDE6"
  karne-paper-hover: "#E8E4DB"
  karne-ink-text: "#191C23"
  karne-ink-text-secondary: "#4A4D55"
  karne-ink-text-muted: "#65676E"
  ballpoint-blue-light: "#2350C4"
  ballpoint-blue-light-hover: "#1B3FA0"
  stamp-crimson-light: "#A9352C"
  success-light: "#1F7A4F"
  warning-light: "#8F6210"
  danger-light: "#C2362F"
typography:
  page-title:
    fontFamily: "Segoe UI Variable Display, Segoe UI Variable, Segoe UI, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  hero-title:
    fontFamily: "Segoe UI Variable Display, Segoe UI Variable, Segoe UI, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Segoe UI Variable Display, Segoe UI Variable, Segoe UI, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1.25
  section:
    fontFamily: "Segoe UI Variable Text, Segoe UI Variable, Segoe UI, Inter, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: 1.55
  body:
    fontFamily: "Segoe UI Variable Text, Segoe UI Variable, Segoe UI, Inter, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.55
  lesson-prose:
    fontFamily: "Segoe UI Variable Text, Segoe UI Variable, Segoe UI, Inter, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.65
  meta:
    fontFamily: "Segoe UI Variable Text, Segoe UI Variable, Segoe UI, Inter, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.55
  caption:
    fontFamily: "Segoe UI Variable Text, Segoe UI Variable, Segoe UI, Inter, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.55
  code:
    fontFamily: "Cascadia Code, Cascadia Mono, Consolas, JetBrains Mono, monospace"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.55
rounded:
  xs: "4px"
  md: "6px"
  lg: "8px"
  xl: "10px"
  full: "9999px"
spacing:
  1: "4px"
  2: "8px"
  3: "12px"
  4: "16px"
  5: "20px"
  6: "24px"
  7: "32px"
  8: "40px"
  9: "48px"
  10: "64px"
components:
  button-primary:
    backgroundColor: "{colors.paper-text}"
    textColor: "{colors.ink-2-page}"
    rounded: "{rounded.md}"
    height: "36px"
    padding: "0 16px"
  button-primary-hero:
    backgroundColor: "{colors.paper-text}"
    textColor: "{colors.ink-2-page}"
    rounded: "{rounded.md}"
    height: "40px"
    padding: "0 20px"
  button-secondary:
    backgroundColor: "{colors.ink-4-raised}"
    textColor: "{colors.paper-text}"
    rounded: "{rounded.md}"
    height: "36px"
    padding: "0 16px"
  nav-item:
    textColor: "{colors.paper-text-secondary}"
    rounded: "{rounded.md}"
    height: "32px"
    padding: "0 8px"
  nav-item-active:
    backgroundColor: "{colors.ink-4-raised}"
    textColor: "{colors.paper-text}"
    rounded: "{rounded.md}"
    height: "32px"
  sheet:
    backgroundColor: "{colors.ink-3-sheet}"
    textColor: "{colors.paper-text}"
    rounded: "{rounded.lg}"
    padding: "20px"
  sheet-hero:
    backgroundColor: "{colors.ink-3-sheet}"
    textColor: "{colors.paper-text}"
    rounded: "{rounded.xl}"
    padding: "32px"
  tab-group:
    backgroundColor: "{colors.ink-3-sheet}"
    rounded: "{rounded.lg}"
    padding: "3px"
  tab-active:
    backgroundColor: "{colors.ink-4-raised}"
    textColor: "{colors.paper-text}"
    rounded: "{rounded.md}"
    height: "32px"
    padding: "0 12px"
  input:
    backgroundColor: "{colors.ink-4-raised}"
    textColor: "{colors.paper-text}"
    rounded: "{rounded.md}"
    height: "32px"
    padding: "0 12px"
---

# Design System: PyQuest

## Overview

**Creative North Star: "Karne" (the report card at night)**

PyQuest is a Turkish school report card read late in the evening. The learner opens it to see where they stand: what is done, what is next, what each chapter scored. Surfaces are ink-black with a cold blue cast; text is warm paper white; structure comes from hairline rules, not from shadows or tinted boxes. Figures sit in right-aligned tabular columns like a grade column. Completion is stamped (the mühür), so it reads as official and earned. The rest of the time the interface is quiet, so the lesson and the code stay the hero.

There are two appearances and no more: dark (default, the ink cover) and light (karne paper). Both come from the same semantic tokens; screens never branch on appearance. There are no purchasable themes and no skins. Density is calm and desktop-first (Electron window, about 1280 to 1600 px); the dashboard content is capped near 1376px and centred.

The system refuses the category default of a grey dashboard of identical rounded cards with one accent and glowing gamification.

**Key Characteristics:**
- Eleven-step ink ramp as the tonal base; depth is a step in tone plus a hairline, never a shadow.
- One accent, ballpoint blue, for selection, progress and focus. Crimson belongs to the stamp only.
- Ruled sheets and tables (one container, hairline rows) instead of card grids.
- Two weights (400, 600) in Segoe UI Variable; figures always tabular.
- Everything snaps to a 4px base (spacing steps 4 to 64).
- Completion is stamped once; there is no persistent animation anywhere.

## Colors

An ink-and-paper palette: cold ink-black grounds, warm paper text, a single ballpoint-blue accent, and a crimson reserved for the stamp. Light appearance is karne paper with the same roles. Values below are the dark values; light values are the `-light` / `karne-*` tokens in the frontmatter, switched through `:root[data-theme="light"]` onto the same semantic variables.

### Primary
- **Ballpoint Blue** (`ballpoint-blue`; light `ballpoint-blue-light`): active nav icon, progress fills, today's chart bar, focus ring (hover step `ballpoint-blue-hover`), text selection tint, caret. Text on a blue fill uses `ballpoint-ink` (white in light).
- **Stamp Crimson** (`stamp-crimson`; light `stamp-crimson-light`): the stamp mark and nothing else.

### Secondary
- None. Success green, coin amber and danger red are status colors, not brand voices.

### Neutral
- **Ink ramp** (`ink-1-rail` rail, `ink-2-page` page, `ink-3-sheet` sheet/card, `ink-4-raised` input, active row and raised state, `ink-5-hover` hover): the only tonal surfaces. `ink-0`, `ink-6`, `ink-7`, `ink-8` complete the eleven-step ramp (with the two paper-text steps) and are defined; only some are used as surfaces. Light: `karne-paper-rail`, `karne-paper-page`, `karne-paper-sheet`, `karne-paper-raised`, `karne-paper-hover`.
- **Paper text** (`paper-text` primary, `paper-text-secondary`, `paper-text-muted`; light `karne-ink-text*`): warm off-white on ink, ink on paper.
- **Hairlines**: the text colour at low alpha, not a separate palette. Dark: 7% subtle, 10% default, 16% strong of `#ECE8DF`. Light: 8%, 12%, 18% of `#191C23`. Subtle separates rows, default outlines sheets, strong marks the active/raised state.
- **Terminal ground** `#0D1016` dark, `#FAF9F6` light (code output).

### Status
- **Success** (`success` / `success-light`): completed lessons, passed checks. **Warning / coin** (`warning-coin`, light `#C29234` for the coin). **Danger** (`danger`, text `danger-text`).
- Rarity colors (common, rare, epic, legendary) and code-syntax colors exist as separate token sets for achievements and the editor; they are content colors, not UI accents.

### Named Rules
**The One Ink Rule.** Ballpoint blue is the only accent. It marks what is selected, primary progress and focus. If two things on a screen are blue, one of them is wrong.
**The Stamp-Only Crimson Rule.** Crimson appears only inside the stamp mask. Never as a button, badge, border or error color (errors use danger).
**The Hairline Rule.** Lines are the text colour at 7 to 16% alpha. No coloured borders, no solid grey borders.

## Typography

**Display Font:** Segoe UI Variable Display (falls back to Segoe UI Variable, Segoe UI, system-ui)
**Body Font:** Segoe UI Variable Text (falls back to Segoe UI Variable, Segoe UI, Inter, system-ui)
**Mono Font:** Cascadia Code (Cascadia Mono, Consolas, JetBrains Mono, monospace) for code, terminal, invite codes
No web fonts; the app is offline and strict-CSP. Turkish glyphs come from the system faces.

**Character:** One humanist family doing everything, split by optical size (Display for titles, Text for reading). Hierarchy comes from size and a 400/600 weight jump, not from colour or case.

### Hierarchy
- **Hero title** (600, 28px, 1.25, -0.01em): the dashboard "next lesson" title.
- **Page title** (600, 24px, 1.25, -0.01em): page headings, goal figure, celebrate dialog title.
- **Title** (600, 20px, 1.25): sheet titles, chapter title, grade figures in the grade row (600).
- **Section** (600, 15px): section headings, card titles.
- **Body** (400, 14px, 1.55): default text. Lesson prose is 15px at 1.65, max width 70ch.
- **Meta** (400, 13px) and **Caption** (400, 12px): secondary lines, counts, kickers-turned-meta, table cells.
- **Code** (400, 14px, Cascadia): editor, terminal, codes.
- A 500 weight is used in places (nav active, small buttons, tags, figures); the contract says two weights, the build carries a third. See drift note.

### Named Rules
**The Grade Column Rule.** Any number that can be compared with another (XP, counts, scores, rank) is tabular (`font-variant-numeric: tabular-nums`) and right-aligned.
**The Sentence Case Rule.** Labels are sentence case at 0 letter-spacing. No uppercase, no tracked small caps, no eyebrow above a title. Meta lines come after the title, never before.

## Layout

Shell: a fixed ink rail on the left (248px, 64px collapsed) beside the page. Top bar 60px, page head 76px. The rail is `ink-1`, the page `ink-2`, sheets `ink-3`, so the three read as steps without borders doing the work (the rail does carry one subtle hairline).

Dashboard: 4-column grid, 20px column gap, 24px row gap, page padding 24px 32px 40px, content centred above a 1376px cap. Row 1: next-lesson sheet (columns 1 to 3) and the daily goal (column 4). Row 2: the four figures as one ruled grade row. Then quests and weekly activity (two columns each), then chapter progress as a ruled table across all columns. Path view: content column plus a 272px right panel. Spacing is the 4px scale (4, 8, 12, 16, 20, 24, 32, 40, 48, 64); sheet padding 20px, hero sheet 32px, row padding 12 to 16px.

Breakpoints: only ad-hoc `max-height` rules (760px, 680px) for the rail, plus `container-type: inline-size` on the path column. A formal breakpoint scale is undefined (belirsiz).

## Elevation & Depth

Flat. Depth is tonal (page `ink-2` to sheet `ink-3` to raised `ink-4` to hover `ink-5`) plus a hairline. At rest no surface carries a shadow (`--shadow-card` is none in dark; light carries a 1px 2px 5% shadow on shared cards, a small residual). Real shadows exist only for things that float above the page.

### Shadow Vocabulary
- **Float** (dark `0 12px 32px rgba(0,0,0,0.45)`, light `0 8px 24px rgba(25,28,35,0.12)`): toasts, popovers, dialogs only.
- **Scrim** (dark `rgba(7,9,13,0.66)`, light `rgba(25,28,35,0.32)`), no backdrop blur.

### Named Rules
**The Tone-Plus-Hairline Rule.** Raise a thing by moving it one ramp step up and giving it a full hairline. No shadow, no glow, no blur, no glass.

## Shapes

Small, sober radii: 4px for tags and bar caps, 6px for buttons, nav items, inputs and tabs, 8px for sheets, 10px for hero sheets and dialogs, full only for progress tracks, avatars and scrollbar thumbs. Borders are 1px hairlines. Ruled tables and the grade row drop radius to 0 and keep only block borders; the achievement grid overlaps cell borders by 1px so a single line shows between cells. Icons are 12/14/16/20px line icons. The mühür is the one decorative form: a round double-ring.

## Components

### Ruled sheet (container)
The unit of structure. One surface (`ink-3`), 1px default hairline, 8px radius (10px for the hero sheet and dialogs), no shadow. Lists inside it are rows separated by subtle hairlines (quests, bosses, games, leaderboard, shop, chapter progress), not separate cards. Hover moves the border to strong or the row to raised tone; nothing moves.

### Grade row
The dashboard's four figures as one continuous band: top and bottom strong hairlines, subtle column rules, label left (13px secondary), figure right (20px, 600, tabular). No card background.

### Chapter progress table
Name | 4px bar | count, with the count right-aligned and primary-coloured, subtle hairline between rows, a default hairline under the heading.

### Note line (not satırı)
Secondary text line beneath a title: 12 to 13px muted, sentence case, tabular numbers, after the title. In the next-lesson sheet it is a `continue-meta` line separated by a subtle top hairline. There is no separate "note" component class; this is a pattern (belirsiz as a named component).

### Buttons
- **Shape:** 6px radius, 36px high (32px small, 40px in the hero sheet), 1px transparent border, 14px/500 label with 8px icon gap.
- **Primary:** paper-white fill with ink text in dark, ink fill with white text in light (`#ECE8DF` on `#10141C`, hover `#FFFFFF`; light `#191C23`, hover `#2E323B`). Not blue.
- **Secondary:** raised tone, default hairline, strong hairline on hover.
- **Danger:** secondary with danger-text colour and a 35% danger border.
- **States:** focus-visible 2px focus ring, 2px offset; press `scale(0.98)`; disabled 50% opacity; loading keeps width with a spinner over the label.

### Navigation (rail)
32px rows, 6px radius, secondary text, 16px muted icon, sentence-case group labels. **Active = raised tint (`ink-4`) + full strong hairline + accent-blue icon**, text goes primary at 500. Hover is the hover tone. No side bar, no underline.

### Tabs and segmented filters
A hairline-framed track (`ink-3`, 3px padding, 8px radius) holding 32px buttons with 6px radius. **Active = raised tone + strong hairline** (as an inset 1px ring in the library and filter variants, a real border in step tabs). Inactive are muted text.

### Inputs
32px (36px page-level), `ink-4` fill, default hairline (strong inside the terminal row), 6px radius, mono face where the content is code. Focus: border becomes accent, caret is accent; keyboard focus draws the 2px ring.

### Progress
4px track in hover tone with an accent fill; the daily goal track is 6px. The chapter ring is a 6px stroke, accent while in progress and success when complete, filling from 0 on entry. Weekly chart: muted bars, today in accent, quarter-line rules over a strong baseline.

### The stamp (mühür, signature)
A round double-ring ink stamp with a check at its centre, drawn as one SVG mask (`--stamp-mark`, 64x64 viewBox): outer ring 3px stroke, inner ring 1.5px, both with broken dash patterns so the ink looks slightly uneven; 4px rounded check. Painted with `--stamp` through the mask, rotated -8deg, 0.9 opacity, no glow or shadow.
- **Where (only on completion):** completed lessons on the path (28px, top-right of the card), finished chapter badge (22px, before the label), unlocked achievements (22px, bottom-right of the cell), completed quests (26px, top-right of the row, with extra right padding), lesson-complete dialog (88px, replaces the trophy).
- **Motion:** `pq-stamp-in`, 200ms, ease-out: from rotate(-8deg) scale(1.35), opacity 0 to rotate(-8deg) scale(1), opacity 0.9. It runs in the lesson-complete dialog (120ms delay) and when a chapter is newly completed. Static marks on the path, achievements and quests do not animate. Reduced motion: durations collapse to 0.01ms and the dialog stamp animation is removed, so it appears pressed.

### Motion
Durations 150ms (fast), 200ms (mid), 220ms (slow); one easing, `cubic-bezier(0.16, 1, 0.3, 1)`. View change fades in 200ms; toasts 4px translate and fade; path rows enter staggered at 35ms for the first 12 only. Motion is state feedback and the stamp; there is no looping or ambient motion apart from the loading spinner.

## Do's and Don'ts

### Do:
- **Do** build lists and tables as one ruled sheet with subtle row hairlines and right-aligned tabular figures.
- **Do** mark the active state as raised tone (`ink-4`) + full strong hairline + accent icon.
- **Do** use the stamp only where something is completed, via `--stamp-mark` and `--stamp`.
- **Do** use semantic tokens (`--bg-*`, `--text-*`, `--border-*`, `--accent-*`) so dark and light both work.
- **Do** keep keyboard focus visible (2px `--focus-ring`, 2px offset) and text at 4.5:1 or better.
- **Do** respect reduced motion and keep Turkish glyphs rendering in every face used.

### Don't:
- **Don't** use glow, bloom, coloured shadows or pulsing highlights. Reward emphasis is a hairline or the stamp.
- **Don't** use gradients or colour transitions as decoration (the one gradient in chrome is a dashed path line and the chart's quarter-line grid, both hairline devices).
- **Don't** use glass, backdrop blur or translucent panels.
- **Don't** put an eyebrow or kicker (small uppercase or tracked label) above a title; no uppercase labels.
- **Don't** make a wall of identical rounded cards; group related rows into one sheet.
- **Don't** mark active or selected with a coloured side bar or left border.
- **Don't** add themes, skins, purchasable appearances or animated backgrounds. There are two appearances: dark and light.
- **Don't** use crimson, or any second saturated accent, outside the stamp.
- **Don't** put the stamp on anything that is not a completion, and don't animate it twice.
