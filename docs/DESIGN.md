# DESIGN.md — Design Guide (current)

This is the design contract. Exact values live in `assets/css/styles.css` (base, Snow palette), `assets/css/theme-palettes.css` (generated palettes) and `build/src/index.src.html` (markup). If this file and the CSS disagree, fix this file to match the CSS, or fix the CSS if the design changed on purpose.

Agents may change the design when asked. Any visual change must update this file in the same turn and pass the desktop and phone check (`docs/AGENTS.md`, Section 0).

---

## 1. Concept

Sky Blue Spatial Glass. A soft sky-blue light with frosted glass panels, heavy Arabic and Latin headings, rounded shapes, and one sky-blue accent. Motion is light. The snow palette adds falling snowflakes and a snow layer on the glass surfaces (see `docs/SNOW-THEME.md`).

Principles:
- Generous spacing. Nothing crowded.
- Clear contrast for text. Colour is for details.
- One accent per palette, used for numbers, hover, underlines and highlights. Never a large background for long text.
- Frosted panels over a soft colour ambient. Text must meet contrast on the panel colour.
- Light motion. Fade-in, card lift, counters, typing for explanatory text. Nothing that distracts.

---

## 2. Palettes and Modes

The site has five palettes and two modes. Each palette has a day and a night version. Night is the same palette with darker colours, not a separate theme.

| Palette (`data-palette`) | Day | Night | Accent (day / night) |
|---|---|---|---|
| `snow` (default) | Sky-blue glass, falling snow | Deep navy glass, falling snow | `#0ea5e9` / `#38bdf8` |
| `beige` | Warm beige glass | Dark brown glass | `#b07a45` / `#c8995f` |
| `blueprint` | Blueprint paper with a faint grid | Navy with a sky grid | `#1d4ed8` / `#7dd3fc` |
| `graphite` | Steel grey glass, squarer containers | Charcoal with silver | `#475569` / `#94a3b8` |
| `mint` | Mint glass | Dark green with mint | `#0f766e` / `#5eead4` |

The mode is `data-theme` (`light` or `dark`). The palette is `data-palette`. Both are saved in the browser (`site-theme`, `site-palette`) and applied before the first paint. See `docs/THEMES.md`.

### Snow palette tokens (base in `styles.css`)

| Token | Day | Night |
|---|---|---|
| `--paper` | `#e8f2f9` | `#0b1520` |
| `--paper-2` | `#d9eaf6` | `#102030` |
| `--surface` | `rgba(255,255,255,.46)` | `rgba(16,34,52,.48)` |
| `--ink` | `#0c1e2e` | `#eef6fc` |
| `--ink-2` | `#2b4156` | `#c4d7e8` |
| `--mute` | `#5a738a` | `#7f9bb3` |
| `--line` | `rgba(255,255,255,.68)` | `rgba(125,211,252,.18)` |
| `--accent` | `#0ea5e9` | `#38bdf8` |
| `--block-bg` | `rgba(10,26,40,.80)` | `rgba(8,20,32,.78)` |
| `--block-fg` | `#eef6fc` | `#eef6fc` |
| `--block-muted` | `#b8cfe3` | `#a9c5dc` |
| `--block-line` | `rgba(186,230,253,.28)` | `rgba(125,211,252,.22)` |

Rules:
- Ink for text and primary buttons. Accent for small numbers (`01`, `02`), the active tab, button hover, and highlights.
- Text on dark or inverted blocks uses the block tokens, never plain white.
- Do not hard-code colours on structural elements. Use tokens. The generated palettes rewrite the blue values of `styles.css`, so a blue written into a new rule is recoloured for every palette.

---

## 3. Glass Layer

Tokens (snow palette, day / night):
- `--glass-fill`: `rgba(255,255,255,.44)` / `rgba(16,34,52,.46)`
- `--glass-fill-strong` (hover): `rgba(255,255,255,.64)` / `rgba(22,46,70,.64)`
- `--glass-border`: `rgba(255,255,255,.72)` / `rgba(125,211,252,.18)`
- `--glass-blur`: `blur(24px) saturate(165%)`
- `--glass-shadow`: soft shadow plus a thin top highlight

Applied to: cards (`.card`), directory tiles (`.dir-item`), stats (`.stat`), steps (`.step`), FAQ items, contact and social cards, the profile card and project cards in the hero, the empty-state panel, slides, the bot menu, badges, pills, filter buttons, and the tab bar.

Background: a soft colour ambient behind the page (`body::before`), with light glows in the corners. Blueprint adds a fixed engineering grid on top.

The bot's name circle stays solid ink (no glass).

---

## 4. Typography

One typeface: **Cairo** (Google Fonts), weights 400–800. Supports Arabic and Latin. It is loaded with an `@import` in `styles.css`. Offline, the system font is used.

| Use | Weight | Size |
|---|---|---|
| Name (hero) | 800 | `clamp(3.2rem, 9.5vw, 8rem)`, letter-spacing `-0.04em` |
| Page or section title (`h2.page-title`) | 800 | `clamp(2.8rem, 8vw, 6.5rem)` |
| Subsection title (`.section-title`) | 800 | `clamp(1.8rem, 4vw, 2.6rem)` |
| Card title (`h3`) | 800 | `1.6rem` |
| Lead | 400 | `clamp(1.05rem, 1.5vw, 1.25rem)`, line-height 1.9 |
| Body | 400 | `1rem`–`1.05rem`, line-height 1.8–2 |
| Labels and card meta | 600 | `0.85rem`–`0.95rem` |
| Counter numbers | 800 | `clamp(2.6rem, 5vw, 3.6rem)` |
| Footer headings | 700 | `0.8rem`, uppercase, letter-spacing `0.08em`, accent |
| Phone lines | 600 | `1.05rem`, nowrap, left to right |

Rules: no weight above 800; no second typeface; headings may use slight negative letter-spacing.

---

## 5. Shape and Spacing

Measured from the cascaded CSS:
- Radius: cards 22px; stats 20px; steps and directory tiles 20px; slides and the empty-state block 24px; hero profile card 24px; social and contact cards 18px; bot menu 18px; footer 28px on its top corners; tabs, pills, badges, buttons, title bar and tab bar 999px; the bot avatar 50%.
- Borders: `1px solid var(--line)`. Thicker only for focus.
- Section separators: `1px` top line, 72px margin above and padding below. The home section has none.
- Max widths: paragraphs 680px; empty state and FAQ 820px; contact and cards 960px; skills grid 960–1100px; hero 1000–1100px.
- Horizontal padding everywhere: `clamp(20px, 5vw, 64px)`.

---

## 6. Components

**Header (`.titlebar`)** — 72px (64px on phones). Handle on the left (800, 20px). EN/AR switch on the right (pill with two buttons; active is ink-filled). The logo (`assets/img/logo.svg`) shows before the handle, with the animated 3D version (`logo3d.js`) when WebGL runs.

**Tabs (`.tabbar`)** — sticky, 56px (50px on phones), frosted. Order: Home, About, Skills, Certificates, Projects, Team, Contact. Each tab has a two-digit number (01–07) before its label; keep the numbers in sequence. Normal tab in `--mute`; hover in ink with an underline; active tab in ink, weight 700, number in accent.

**Guide bot (`.bot`)** — fixed bottom-end. Desktop: up arrow, ink name circle "A98" (44px), down arrow (34px circles, glass). Phones: a compact frosted pill at the bottom centre. The menu opens beside the circle with three groups: Language (EN / AR), Theme (five palettes, wrapping to two rows), and Mode (Day / Night). The menu is the only place that changes palette and mode.

**Hero** — kicker line, large name, description with a soft accent highlight on the strong word, outlined chips, and the profile photo at the top right above 1100px (centred below, 200px on phones). Under the hero: the profile card (`.spatial-profile-card`) and project cards (`.spatial-proj-card`), both glass.

**Directory tiles (`.dir-item`)** — two columns, glass, round arrow button, hover lifts and the arrow rotates.

**Stats (`.stats`)** — three columns (two rows for six stats), one column on phones. Number 800 in ink; label 500 in `--mute`.

**Cards (`.card`)** — glass panel, 34px padding, `.card-meta` row (label on the left, accent number on the right), `h3` title, description, optional chips or image.
- Skills grid: two columns; the CAD/CAM card is full width (`.card.wide`).
- Certificates: three columns on desktop (`.card-grid`), one column below 900px. Each card has an image, a date line, and a "Verify certificate" button where a link exists. Certificate images have a language-specific `alt` (`cert_alt_1..7` in `strings.yaml`).
- Team: compact cards (18px padding, 1.05rem title, 0.82rem text), three columns desktop, two tablet, one phone. Filter buttons above the grid.
- Languages: two matching cards under Skills.
- Qualifications: two cards inside About.

**Steps (`.steps`)** — four columns, two at 900px, one on phones. Number in accent.

**Slider (`.slider`)** — slides on `--block-bg` with 24px radius; round controls (52px); dots (10px), active dot grows and turns ink.

**Empty state (projects)** — inverted block with an accent kicker. Text on `--block-muted`.

**FAQ (`details.faq-item`)** — glass panels; the `+` marker is accent and rotates 45° when open. Ten items.

**Phone lines (`.phone-lines`)** — the contact answer's two numbers in a left-to-right flex row, 600 weight, ink, nowrap. Numbers are never reversed.

**Contact** — phone cards and the handle card (`.contact-value` with a 2px accent underline), social cards (brand icon tile, name, handle, arrow).

**Footer (`.site-footer`)** — dark frosted block with 28px top corners, three link columns (accent headings), a thin rule, copyright, and the logo beside the handle.

**Snow (snow palette only)** — falling snowflakes on a canvas behind the content, and a snow layer inside each glass surface (`.has-snow::before`). Details in `docs/SNOW-THEME.md`.

---

## 7. Motion

One easing for everything: `cubic-bezier(.2, .7, .2, 1)`.

| Motion | Duration | Use |
|---|---|---|
| Fade and rise on scroll | 0.9s | elements entering the view |
| Card lift | 0.5s | card hover |
| Button fill | 0.45s | button hover |
| Tab underline | 0.4s | tab hover and active |
| Slide change | 0.6s | slider |
| Counter | 1.6s | home stats (ease-out cubic, in JavaScript) |
| Typewriter | about 22ms per character (max about 6s per block) | explanatory text only; About paragraphs one after another |

Rules: no motion longer than 1.6s except the typewriter; the typewriter never runs on headings; reduced motion disables all motion and shows text at once.

---

## 8. Responsive

| Width | Change |
|---|---|
| Above 1100px | profile photo beside the name |
| Up to 900px | cards, contact, and certificates go to one column; steps to two; footer stacks |
| Up to 720px | header 64px, tabs 50px, most grids one column, footer link columns two, bot becomes a bottom bar, smaller padding |
| Up to 480px | footer one column; smallest button and chip sizes |

Tabs scroll horizontally without a visible scrollbar. No horizontal page scroll at any width (checked).

---

## 9. RTL and LTR

- Default `dir="ltr"` (English). Arabic page and language switch use `dir="rtl"`.
- Latin words inside Arabic text are wrapped in `.ltr` or `<bdi dir="ltr">`.
- Phone numbers, the handle, and URLs always render left to right (`direction: ltr`).
- Cards, chips, and footer columns mirror with `dir`.

---

## 10. Accessibility

- Every image has a descriptive `alt`. Icon-only buttons have an `aria-label`.
- Focus ring: `outline: 2px solid var(--accent)`, `outline-offset: 3px`.
- Text meets contrast on its panel colour, including glass panels (check after any change to glass opacity).
- `<html lang>` and `dir` update with the language.
- No information is conveyed by colour alone.
- Reduced-motion preference is respected.

---

## 11. Changelog (design)

- 2026-12-11: Editorial light theme with one accent; single-page layout; counters; slider; team filter; footer.
- 2026-12-17: Certificates and languages cards; qualifications in About; compact team cards; CV page.
- 2026-12-20: Glass layer over the same colours; certificates in three columns; languages as cards; phone lines block; FAQ to ten items; WebP images.
- 2026-12-21: Certificate cards have one layout: image first (fixed 4:3 frame, white, object-fit contain), then title (2 lines), description (3 lines), date, tags, and the verify button pinned to the bottom. Cards in a row have equal height. Applies to all screen sizes.
- 2026-12-23: Headings reduced to 70%: hero name `clamp(2.24rem, 6.65vw, 5.6rem)`, page and section titles `clamp(1.96rem, 5.6vw, 4.55rem)`, subsection titles `clamp(1.26rem, 2.8vw, 1.82rem)`. Set at the end of `styles.css` (overrides the earlier values, including the mobile media rules).
- 2026-12-23: Logo follows the name everywhere the name is written: the hero name (CSS `::after`), the name in the About paragraph (`span.nm` / `strong.nm`), the CV header (`img.name-logo`), and the footer brand. The logo is 0.5em tall (half the type size) and 0.845em wide (its own proportion), with a 0.22em gap. The header shows the handle, not the name, so it has no logo.
- 2026-12-23: Logo size set to 50% of the type size (height 0.5em) in the hero, About text, footer, and CV header.
- 2026-12-23: Social accounts are cards (`.social-card`): 46px white icon tile with the brand SVG, name in 700, handle in 500 (LTR), accent arrow, glass panel, lift on hover. One column under 480px.
- 2026-12-24: Default theme is now the beige day palette (original colours). The network image sits under a beige veil (rgba paper .9) as a faint texture. The night theme stays available from the bot menu.
- 2026-12-24: Background is the beige paper with the 3D hex network drawn on top (`bg3d.js`, canvas `canvas.bg3d`). Lines are ink at low alpha, hubs are the accent colour, so the network matches the beige palette. The network image is no longer used in the day theme (it stays only for the night theme).
- 2026-12-24: 3D background is a honeycomb of hexagonal prisms (`bg3d.js`): each cell has a hexagonal top and bottom ring joined by six vertical edges, shared corners merged. Radius 3 cells on desktop (2 on phones).
- 2026-12-24: Night theme reverted to its original palette: the network image background and the night-only overrides added today were removed (image file deleted). The 3D honeycomb network stays on both themes.
