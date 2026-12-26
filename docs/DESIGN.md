# DESIGN.md — Design Guide (current)

This is the design contract. Exact values live in `assets/css/styles.css`. If this file and the CSS disagree, fix this file to match the CSS (or fix the CSS if the change was a mistake).

Agents may change the design when asked. Any visual change must update this file in the same turn, and must pass the desktop and phone check (`docs/AGENTS.md`, Section 10).

---

## 1. Concept

Calm editorial style with a frosted-glass layer. Light paper background, large heavy headings, rounded panels, one burnt-orange accent used sparingly, and a dark frosted footer. A night theme is available. Visitors should feel calm and professional, not overwhelmed.

Principles:
- Generous spacing. Nothing crowded.
- Clear contrast. Dark text on light paper. Colour is for details.
- One accent. Burnt orange for numbers, hover, underlines, and highlights. Never a large background for long text.
- Frosted panels over a soft colour light. Blur helps the layers read, so text must always meet contrast on the panel colour.
- Light motion. Fade-in, card lift, counters, and typing for explanatory text. Nothing that distracts.

---

## 2. Colours

| Token | Day | Night | Use |
|---|---|---|---|
| `--paper` | `#f6f3ec` | `#14130f` | page background |
| `--paper-2` | `#efeadf` | `#1f1d18` | secondary background (arrow circles, hover) |
| `--surface` | `#fffdf8` | `#1c1a15` | cards, inputs, menus |
| `--ink` | `#16140f` | `#f3efe6` | primary text, primary buttons, bot circle |
| `--ink-2` | `#3a372f` | `#d6d0c2` | paragraph text |
| `--mute` | `#6f6a5e` | `#9d978a` | labels, meta text |
| `--line` | `#dcd6c8` | `#3a372f` | borders and dividers |
| `--accent` | `#b8442a` | `#e4704f` | numbers, hover, underline, highlights |
| `--block-bg` | `#16140f` | `#2b2821` | inverted blocks (empty state, slides, footer) |
| `--block-fg` | `#f6f3ec` | `#f3efe6` | text on inverted blocks |
| `--block-muted` | `#d9d4c6` | `#cfc9ba` | secondary text on inverted blocks |
| `--block-line` | `rgba(246,243,236,.35)` | `rgba(243,239,230,.25)` | lines on inverted blocks |

Rules:
- Ink for text and primary buttons. Accent for small numbers (`01`, `02`), the active tab underline, and button hover.
- Text on dark or inverted blocks uses the block tokens, never plain white.
- Do not hard-code light colours on structural elements. Use tokens.

---

## 3. Glass Layer

Tokens (day / night):
- `--glass-fill`: `rgba(255,253,248,.56)` / `rgba(28,26,21,.55)`
- `--glass-fill-strong` (hover): `rgba(255,253,248,.72)` / `rgba(28,26,21,.72)`
- `--glass-border`: `rgba(255,255,255,.62)` / `rgba(255,255,255,.12)`
- `--glass-blur`: `blur(18px) saturate(140%)`
- `--glass-shadow`: soft shadow plus a thin top highlight

Applied to: cards (`.card`), directory tiles (`.dir-item`), stats (`.stat`), steps (`.step`), FAQ items, contact cards, the empty-state panel, slides, the bot menu, chips, tags, filter buttons, the language switch, primary and default buttons, the tab bar (frosted at 62% paper), and the footer (frosted dark).

Background: a soft colour light behind the page (accent tints at the top-left and right, and a faint warm tint at the bottom).

The bot's name circle stays solid ink (no glass).

---

## 4. Typography

One typeface: **Cairo** (Google Fonts), weights 400–800. Supports Arabic and Latin.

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

- Radius: cards, stats, steps, team and contact cards 20px; large blocks 24px; buttons, pills, tabs, to-top button 999px; inputs 16px; certificate images 14px; profile photo 50%.
- Borders: `1px solid var(--line)`. Thicker only for focus.
- Section separators: `1px` top line, 72px margin above and padding below. The Home section has none.
- Max widths: paragraphs 680px; empty state and FAQ 820px; contact and cards 960px; skills grid 960–1100px; hero 1000–1100px.
- Horizontal padding everywhere: `clamp(20px, 5vw, 64px)`.

---

## 6. Components

**Header (`.titlebar`)** — 72px (64px on phones). Handle on the left (800, 20px). EN/AR switch on the right (pill with two buttons; active is ink-filled).

**Tabs (`.tabbar`)** — sticky, 56px (50px on phones), frosted. Normal tab in `--mute`; hover in ink with an underline that grows; active tab in ink, weight 700, number in accent, full underline. Numbers 01–07 before each label.

**Guide bot (`.bot`)** — fixed bottom-end. Desktop: up arrow, ink name circle "A98" (44px), down arrow (34px circles, glass). Phones: a compact frosted pill at the bottom centre. The menu opens beside the circle with Language and Theme segmented controls.

**Hero** — kicker line, large name, description with a soft accent highlight on the strong word, outlined chips, and the 300px profile photo at the top right above 1100px (centred below, 200px on phones).

**Directory tiles (`.dir-item`)** — two columns, glass, round arrow button, hover lifts and the arrow rotates.

**Stats (`.stats`)** — three columns (two rows for six stats), one column on phones. Number 800 with accent-free ink; label 500 in `--mute`.

**Cards (`.card`)** — glass panel, 34px padding, `.card-meta` row (label on the left, accent number on the right), `h3` title, description, optional chips or image.
- Skills grid: two columns; the CAD/CAM card is full width (`.card.wide`).
- Certificates: three columns on desktop (`.card-grid`), one column below 900px. Each card has an image, a date line, and a "Verify certificate" button where a link exists.
- Team: compact cards (18px padding, 1.05rem title, 0.82rem text), three columns desktop, two tablet, one phone. Filter buttons above the grid.
- Languages: two matching cards under Skills.
- Qualifications: two cards inside About.

**Steps (`.steps`)** — four columns, two at 900px, one on phones. Number in accent.

**Slider (`.slider`)** — slides on `--block-bg` with 24px radius; round controls (52px); dots (10px), active dot grows and turns ink.

**Empty state (projects)** — inverted block with an accent kicker. Text on `--block-muted`.

**FAQ (`details.faq-item`)** — glass panels; the `+` marker is accent and rotates 45° when open. Ten items.

**Phone lines (`.phone-lines`)** — the contact answer's two numbers in a left-to-right flex row, 600 weight, ink, nowrap. Numbers are never placed inline in Arabic sentences.

**Contact** — phone cards and the handle card (`.contact-value` with a 2px accent underline), social cards (brand icon tile, name, handle, arrow), and the WhatsApp form. Inputs have a full line border, 16px radius, surface fill, ink focus ring, and 16px text on phones (prevents zoom on iOS).

**Footer (`.site-footer`)** — dark frosted block with 28px top corners, three link columns (accent headings), a thin rule, copyright, and a pill "back to top" button.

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
