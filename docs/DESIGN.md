# DESIGN.md — Design Guide

This is the design contract for the site. The source of truth for exact values is `assets/css/styles.css`. If the two disagree, fix this file to match the CSS (or the CSS to match this file, if the change was unintended).

**Agents may change the design when requested.** After any visual change, update this file in the same turn (see `AGENTS.md`, Section 11).

---

## 1. Concept

A calm editorial style: light paper background, large heavy headings, rounded cards, one accent color used sparingly, and a dark footer to close the page. Visitors should feel calm and professional, not overwhelmed.

**Principles:**
- **Generous spacing.** Wide margins, nothing crowded.
- **Clear contrast.** Dark text on light paper. Color is used for details.
- **One accent.** Burnt orange (`--accent`) for numbers, hover, and emphasis. Never a large background for long text.
- **Light motion.** Gentle fade-in, card lift, counters. Nothing that distracts.
- **One page.** Sections are separated by thin rules and generous space. Navigation jumps within the page.

---

## 2. Colors

| Token | Value | Usage |
|---|---|---|
| `--paper` | `#f6f3ec` | Main page background |
| `--paper-2` | `#efeadf` | Secondary background (arrow circle, hover) |
| `--surface` | `#fffdf8` | Card and input backgrounds |
| `--ink` | `#16140f` | Primary text, primary buttons, dark slides, footer background |
| `--ink-2` | `#3a372f` | Secondary text (paragraphs) |
| `--mute` | `#6f6a5e` | Light text and labels |
| `--line` | `#dcd6c8` | Borders and dividers |
| `--accent` | `#b8442a` | Numbers, hover, underline, footer headings |

**Rules:**
- Ink for text, primary buttons, dark slides, and the footer.
- Accent for small numbers (`01`, `02`), the active tab underline, button hover, FAQ `+` icon, and footer column headings. Do not use it as a background for long text.
- Text on dark backgrounds uses `#d9d4c6` (secondary) or the paper color (primary). Not pure white.
- Footer link opacity: `0.85`, full on hover.

---

## 3. Typography

**One typeface: Cairo** (Google Fonts), weights 400 to 800. Supports Arabic and Latin.

| Use | Weight | Size |
|---|---|---|
| Name (Hero) | 800 | `clamp(3.2rem, 9.5vw, 8rem)`, `letter-spacing: -0.04em` |
| Page or section title (`h2.page-title`) | 800 | `clamp(2.8rem, 8vw, 6.5rem)` |
| Subsection title (`.section-title`) | 800 | `clamp(1.8rem, 4vw, 2.6rem)` |
| Card title | 800 | `1.6rem` |
| Lead paragraph | 400 | `clamp(1.05rem, 1.5vw, 1.25rem)`, line-height 1.9 |
| Body text | 400 | `1rem` to `1.05rem`, line-height 1.8 to 2 |
| Small labels, card meta | 600 | `0.85rem` to `0.95rem` |
| Counter numbers (`.stat-num`) | 800 | `clamp(2.6rem, 5vw, 3.6rem)` |
| Footer headings | 700 | `0.8rem`, uppercase, letter-spacing `0.08em`, accent color |

**Rules:**
- Large headings use slightly negative letter-spacing.
- Never use a weight above 800.
- Never use a second typeface.

---

## 4. Shape and Spacing

- **Border radius:**
  - Cards, stats, steps: `20px`
  - Large blocks (empty state, slide): `24px`
  - Buttons, pills, tabs, to-top button: `999px`
  - Inputs: `16px`
  - Certificate images: `14px`
  - Profile photo: `50%`
- **Borders:** `1px solid var(--line)`. Thicker only on focus.
- **Shadows:** soft and wide, only on card hover. Example: `0 18px 40px -22px rgba(22,20,15,.35)`.
- **Section separators:** `1px solid var(--line)` top border, `72px` margin above, `72px` padding below. The Home section has no separator.
- **Max widths:** 680px paragraphs, 820px empty state and FAQ, 960px contact and cards, 1000 to 1100px hero, 1100px skills grid.
- **Footer padding:** `64px` top, `24px` bottom bar, horizontal `clamp(20px, 5vw, 64px)`.

---

## 5. Components

### Header (`.titlebar`)
- 72px tall (64px on mobile).
- Handle (`Abdullah191298`) on the left, weight 800, 20px.
- Language switch on the right: a pill with a thin border. The active button is filled with `--ink`.

### Tabs (`.tabbar`)
- Sticky bar, slightly transparent background, light blur, 56px tall (50px on mobile).
- Normal tab: `--mute`. Hover: `--ink`, with an underline that grows from the side.
- Active tab (set by scroll tracking): `--ink`, weight 700, the number turns `--accent`, underline fully visible.
- A small number (`01` to `06`) before each label.
- Anchors scroll below the sticky bar (`scroll-margin-top: 90px`).

### Sections (`.section`)
- Each section is a full block with a thin top rule (except Home) and 72px spacing.
- Titles: `h2.page-title` (large) or `.section-title` (medium).

### Hero (Home)
- Kicker row: role line and the `alias` pill.
- Large name, then a paragraph with a highlighted strong word (soft accent underline).
- Chips: outlined pills.
- Profile photo: 300px circle at the top right on screens wider than 1100px. 260px centered on smaller screens. 200px on mobile.

### Directory tiles (`.dir-item`)
- Four tiles in a two-column grid. Each has a name, a description, and a round arrow icon.
- Hover: lift 4px, border turns `--ink`, arrow icon turns dark and rotates.

### Stats (`.stats` and `.stat`)
- Six stat cards in a three-column grid (two rows). One column on mobile.
- Number: 800, large. Label below: 500, `--mute`.
- Numbers count up from zero when the Home section enters view (1.6s, ease-out cubic).

### Cards (`.card`, `.contact-card`)
- `--surface` background, thin border, 20px radius.
- Hover: lift 4px, soft shadow.
- `.card-meta`: label on the left, number on the right in accent.
- `.card.wide`: spans both columns of the skills grid.
- Certificate cards add `.cert-img` (full width, 14px radius) and a date line (`.cert-date`).

### Steps (`.steps` and `.step`)
- Four columns desktop, two columns at 900px, one column on mobile.
- Number in accent, title 800 at 1.2rem.

### Slider (`.slider`)
- Slides have an `--ink` background, paper text, 24px radius, 40px padding.
- Round controls (52px) on each side, dots (10px) in the middle. Active dot grows and turns ink.
- Slides fade up when changed. Auto-advance every 6 seconds. Swipe supported on touch screens.

### Buttons (`.btn`)
- Pill (`999px`), `1px solid var(--ink)`.
- Hover: an accent layer slides up from below, the button lifts 2px, and text turns paper.
- `.btn-primary`: ink background, paper text. Hover turns accent.
- Inside the dark empty state: paper border and text.

### Contact
- Contact grid: two columns (see Known Issues in AGENTS.md about the third card).
- Phone and handle values use `.contact-value` with a 2px accent underline. Hover fills with accent.
- Social links: pill buttons with a thin border.
- Form inputs: full `--line` border, 16px radius, `--surface` background. Focus: ink border and a soft 4px ring. Mobile inputs use 16px text.
- FAQ: `<details>` items in a surface card. The `+` icon is accent and rotates 45 degrees when open.

### Guide Bot (`.bot`, A98)
- Fixed in the bottom-end corner, 20px from the edges (12px on mobile). Stacked vertically: up arrow, name circle, down arrow.
- Name circle: 44px (38px on mobile), ink background, paper text "A98" (800, 12px). Hover scales it to 1.06. Open state: accent background.
- Arrow buttons: 34px circles (30px on mobile), surface background, 1px line border, accent arrow (800, 16px). Hover: ink fill. Disabled: 35% opacity.
- Menu: opens beside the circle (60px from the end edge). Surface background, 1px line border, 18px radius, 14px padding, two groups (Language, Theme).
- Segmented control: pill container with a 1px line border. Options are flat pills, active option filled with ink and paper text.

### Footer (`.site-footer`)
- Dark block: `--ink` background, paper text, `margin-top: 96px`.
- Top area: two columns (brand on the left, three link columns on the right, 1fr and 2fr). Desktop only.
- Brand block: handle (800, 1.6rem) and a tagline in `#d9d4c6`.
- Link columns: accent uppercase headings. Links are paper with 0.85 opacity, full on hover in accent.
- Bottom bar: thin top rule (14% paper), copyright on the left, and a **back-to-top pill** (`.to-top`) on the right. Hover fills with accent and turns text ink.
- Responsive:
  - Up to 900px: brand and columns stack in one column.
  - Up to 720px: link columns become two columns. The bottom bar stacks with the to-top button first.
  - Up to 480px: link columns become one column.

---

## 5.1 Theme (Day and Night)

| Token | Day | Night |
|---|---|---|
| `--paper` | `#f6f3ec` | `#14130f` |
| `--paper-2` | `#efeadf` | `#1f1d18` |
| `--surface` | `#fffdf8` | `#1c1a15` |
| `--ink` | `#16140f` | `#f3efe6` |
| `--ink-2` | `#3a372f` | `#d6d0c2` |
| `--mute` | `#6f6a5e` | `#9d978a` |
| `--line` | `#dcd6c8` | `#3a372f` |
| `--accent` | `#b8442a` | `#e4704f` |
| `--block-bg` (empty state, slides, footer) | `#16140f` (ink) | `#2b2821` |
| `--block-fg` | `#f6f3ec` | `#f3efe6` |
| `--block-muted` | `#d9d4c6` | `#cfc9ba` |

- Night is set by `data-theme="dark"` on `<html>`, and `color-scheme: dark` is applied.
- Inverted blocks use the block tokens, so they stay readable in both themes.
- Images keep their own colors. The certificate frame stays white.

## 6. Motion

All motion uses one easing:

```css
--ease: cubic-bezier(.2, .7, .2, 1);
```

| Motion | Duration | Usage |
|---|---|---|
| Fade and rise on scroll | 0.9s | `.reveal` → `.in`, elements entering the viewport |
| Card lift | 0.5s | Card hover |
| Button fill | 0.45s | Button hover |
| Tab underline | 0.4s | Tab hover and active |
| Slide change | 0.6s | Slider fade-up |
| Counter | 1.6s | Home stats (JavaScript, ease-out cubic) |
| Typewriter | about 22ms per character (faster for very long blocks, max about 6s) | Explanatory text only (intro, lead, long paragraphs, card and step descriptions, FAQ answers). Characters are typed one by one, line by line, in reading order (English and Arabic). The block height is locked during typing so the page does not jump. A blinking accent caret (`.typing`) shows while typing. Headings never type. Skipped under reduced motion |

**Rules:**
- No motion longer than 1.6s.
- All motion is disabled under `prefers-reduced-motion`.
- Motion supports content. It does not decorate.

---

## 7. Responsive

| Breakpoint | Change |
|---|---|
| Above 1100px | Profile photo absolutely positioned beside the name |
| Up to 900px | Cards and contact become one column, steps become two columns, footer top stacks |
| Up to 720px | Header 64px, tabs 50px, most grids one column, footer link columns two columns, smaller padding |
| Up to 480px | Footer columns one column, smallest button and chip sizes |

**Rules:**
- Horizontal padding: `clamp(20px, 5vw, 64px)`.
- Tabs scroll horizontally with no visible scrollbar.
- Form inputs use 16px text on mobile.

---

## 8. RTL and LTR

- Default `dir="ltr"` (English). Arabic switches to `dir="rtl"`.
- Latin words inside Arabic text are wrapped in `<span class="ltr">`.
- Phone numbers and the handle always use `direction: ltr`.
- Cards, chips, and footer columns mirror through `dir`.

---

## 9. Accessibility

- Every image has a descriptive `alt`.
- Icon-only buttons have an `aria-label`.
- Focus ring: `outline: 2px solid var(--accent)`, `outline-offset: 3px`.
- Text and background contrast is readable.
- `<html lang>` and `dir` update with the language.
- No information is conveyed by color alone.

---

## 10. Before Changing the Design

- Use existing colors, fonts, radii, and easing from this file. If you need something new, add it here.
- Test at 1440px, 720px, and 390px.
- Confirm motion turns off with `prefers-reduced-motion`.
- Confirm both Arabic and English read correctly.
- Update this file in the same turn.

---

## 11. Changelog (Design)

- 2026-12-11: Editorial light theme (paper, ink, accent). Single-page layout with anchored sections. Six-number stat grid with counters. Skills cards with one full-width card. Certificate cards with images. Dark multi-column footer with back-to-top pill.
- 2026-12-11: Added the A98 guide bot panel (fixed bottom-end, section indicator, up and down buttons, collapse toggle).
- 2026-12-11: Guide bot simplified to a name circle with an arrow above and below. No text.
- 2026-12-11: Added day and night themes (tokens and inverted block tokens). Bot menu added with language and theme controls.
- 2026-12-11: Fixed night-mode nav bar (background now follows the theme token instead of a fixed light color). Added typewriter effect to headings and intro text.
- 2026-12-11: Typewriter limited to explanatory text. Headings stay static.
- 2026-12-11: Long paragraphs now fill in word by word across all lines at once (no line-by-line typing). Layout is reserved.
- 2026-12-11: Typewriter now types character by character, line by line, in reading order, for English and Arabic. The next line starts only after the previous one is complete.
- 2026-12-11: Team section uses the same structure as Skills and Certificates (page-body header, two-column card grid).
- 2026-12-11: Team cards are compact (scoped under `#team`): 18px padding, 1.05rem title, 0.82rem text, 3 columns desktop / 2 tablet / 1 phone.
- 2026-12-20: Glass layer added (same colors). Cards, stats, steps, FAQ, team/contact cards, chips, filter buttons, bot panel and controls use a frosted fill (`--glass-fill`, 56% paper tint, blur 18px). Light colour blobs (accent tints) sit behind the page. Footer and tab bar are frosted. Night theme has its own glass tokens. Colours and fonts did not change.

