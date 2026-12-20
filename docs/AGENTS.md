# AGENTS.md — Working Guide for This Site

This file is for AI agents and developers who edit this site. Read it fully before making any change. It is also the agent's instruction to keep the documentation up to date (see Section 0).

---

## 0. Agent Responsibilities (Read First)

1. **You are allowed to change the design.** When the owner asks for a visual change (layout, colors, fonts, buttons, animation, footer, sections), you may edit `assets/css/styles.css` and `index.html`. Follow `docs/DESIGN.md` for tokens and patterns. If the owner asks for something that breaks a rule in `DESIGN.md`, do it, then update `DESIGN.md` to record the new rule.
2. **Update the docs after every change.** Every time you change the site (content, design, behavior, structure, or translations), you must update:
   - `docs/AGENTS.md`: if you changed structure, content, rules, sections, keys, or workflow.
   - `docs/DESIGN.md`: if you changed any color, font, size, spacing, component, or motion.
   - Section 12 (Changelog) of this file: add one dated line describing the change.
   Do this in the same turn as the change. Do not leave docs out of date.
3. **Keep the docs in English.** Arabic text inside the site (visible content) stays Arabic.
4. **Keep the package complete.** After edits, the delivered folder must still be `web-A98/` with the same structure (Section 1), and the zip `web-A98.zip` must be rebuilt.
5. **Do not invent facts.** Numbers, dates, certificates, and links come only from the owner.

---

## 0.1 Delivery and Documentation Location Rule

- **Docs live in one place only:** `web-A98/docs/`. Never create copies of `AGENTS.md` or `DESIGN.md` anywhere else in the outputs folder.
- **Deliver one archive:** when presenting results, present only `web-A98.zip`. Do not present `docs/` files separately, and do not present the folder's files one by one. Presenting them separately causes duplicate copies in the user's view.
- **Rebuild the archive** after every change, so it always contains the latest docs.

---

## 1. Overview

A personal site for **Abdullah Mohammed Hussein**. Handle: **`Abdullah191298`** (never use `A98`).

- **Single page** (`index.html`) with anchored sections.
- **Bilingual:** English is the default, Arabic is available via the EN/AR switch.
- **No framework and no build step.** Plain HTML, CSS, and JavaScript.
- Role on the site: plastic mold designer and PowerMill programmer, working in CAD/CAM, currently focused on **PVC molds** (never "slipper molds").

```
web-A98/
├── index.html                    ← The only page. Contains all sections, the footer, and the JSON-LD Person block.
├── ar/index.html                 ← Arabic version (static copy of index.html with Arabic text, Arabic keywords, Arabic JSON-LD)
├── sitemap.xml                   ← Both URLs (en and ar) with hreflang alternates. Update lastmod when content changes.
├── robots.txt                    ← Allows all and points to sitemap.xml.
├── cv.html                       ← Full CV page (print-ready). Has a PDF button and a back-to-site link (hidden when printing).
├── assets/cv/CV-Abdullah-mohamed.pdf ← One-page A4 PDF of cv.html (download name: "CV-Abdullah mohamed.pdf"). Regenerate when the CV changes.
├── tools/check-viewports.py      ← Desktop and phone check: JS errors, failed requests, horizontal scroll, screenshots.
├── assets/
│   ├── css/styles.css            ← All styling
│   ├── js/
│   │   ├── bot.js            ← A98 guide bot (current section, up/down buttons)
│   │   ├── translations.js       ← All visible text, Arabic (ar) and English (en)
│   │   ├── main.js               ← Language switch, copy buttons, WhatsApp form, meta titles
│   │   └── enhancements.js       ← Scroll reveal, counters, slider, active-tab tracking
│   └── img/
│       ├── portrait.png          ← Profile photo (transparent PNG, 600×600)
│       ├── cert-cswp.png         ← CSWP certificate
│       ├── cert-claude-code.png  ← Claude Code in Action certificate
│       └── cert-1m-prompters.png ← 1 Million Prompters certificate
└── docs/
    ├── AGENTS.md                 ← This file
    └── DESIGN.md                 ← Design guide
```

**Script load order in `index.html` matters:**

```html
<script src="assets/js/translations.js"></script>   <!-- first -->
<script src="assets/js/main.js" defer></script>
<script src="assets/js/enhancements.js" defer></script>
<script src="assets/js/bot.js" defer></script>
```

`translations.js` must load before `main.js`, because `main.js` reads the global `translations` object.

---

## 2. Sections and Navigation

| Section | `id` | Header tab | Footer link |
|---|---|---|---|
| Home (hero, stats, directory) | `home` | 01 | yes |
| About (long bio, steps, facts) | `about` | 02 | yes |
| Skills (cards, slider) | `skills` | 03 | yes |
| Projects (coming-soon block) | `projects` | 04 | yes |
| Certificates (3 cards) | `certificates` | 05 | yes |
| Team (seven members: name and role, intro text) | `team` | 06 | yes |
| Contact (phones, handle, form, FAQ) | `contact` | 07 | yes |

**Rules:**
- Every section is `<section id="…" class="section">`.
- Header tabs use `href="#id"`, and the ID must match exactly.
- If you add a section, add it to **both** the header tabs and the footer's "Sections" column, and give it a `data-key` title.
- Do not use `.html` links. The site is one page.
- Active-tab tracking is automatic (`enhancements.js`), as long as IDs match.
- The "back to top" control in the footer links to `#home`.

---

## 3. Translation System

Every visible text has a `data-key`, and its value lives in `translations.js` under both `ar` and `en`.

```html
<h2 data-key="page_about_title">About me</h2>
```

```js
ar: { page_about_title: "نبذة عني" },
en: { page_about_title: "About me" }
```

**Rules:**
1. Every visible text needs a `data-key` **and** an entry in both `ar` and `en`.
2. Keys must be unique in `index.html`. Search before adding.
3. Text that contains HTML (`<strong>`, `<span class="ltr">`) is inserted with `innerHTML` automatically.
4. Form placeholders are translated when the field has a `data-key`.
5. Page metadata keys: `meta_title_index` (title, OG, Twitter) and `meta_desc_index` (description).

**Default language:** English. `<html>` is `lang="en" dir="ltr"` to avoid an Arabic flash. The choice is saved in `localStorage` under `site-lang`.

**Latin words inside Arabic text** must be wrapped in `<span class="ltr">` (e.g. `C#`, `SOLIDWORKS`, `PowerMill`, `AI`), so the word order stays correct.

---

## 4. Current Content (Source of Truth)

### Home
- Name: `عبدالله محمد حسين` / `Abdullah Mohammed Hussein`.
- Kicker (role line above the name): "مصمم ومبرمج" / "Designer & Programmer".
- Description under the name: "مصمم ومبرمج CAD CAM، أعمل في قوالب PVC و قطع الغيار. بحب البرمجة والتعديلات، وبطوّر ملفات الماكروز في PowerMill وSOLIDWORKS."
- Chips: PowerMill, SOLIDWORKS, plastic molds, CAD/CAM.
- **Stats (6), counting up on scroll:**

| Number | Meaning (AR / EN) |
|---|---|
| `2` | years of experience since 2024 / years of experience since 2024 |
| `300+` | PVC molds designed |
| `25+` | spare parts produced |
| `3` | machines designed |
| `100+` | Excel sheets built |
| `3` | companies worked with |

Stat numbers must be a number optionally followed by `+`. Anything else will not animate.

### About
- A long bio in five paragraphs (`about_prose_1` to `about_prose_5`).
- "How I work" section with four numbered steps (`step_1` to `step_4`).
- Facts list (name, role, stack, handle, alias, focus).
- Software listed: SOLIDWORKS, PowerMill, CorelDRAW, Microsoft Office, Blender. Programming: Python and C#.
- Fields: CAD/CAM manufacturing, AI-powered software development, accounting, information systems.

### Skills
- Card 01: **SOLIDWORKS** (spare parts, PVC molds).
- Card 02: **CNC programming with PowerMill**.
- Card 03: **Software development with AI**. Uses Python and C#, and develops macros for SOLIDWORKS and PowerMill.
- Card 04 (full width, `.card.wide`): **CAD/CAM**, using SOLIDWORKS, PowerMill, and AI.
- The Python card was removed. Python and C# are now part of Card 03.
- A 3-slide slider ("How I work"): precision, clean code, continuous learning. Each slide needs a matching `.dot`.

### Certificates (3 cards, in this order)
1. **CSWP**, SOLIDWORKS Design Professional, Dassault Systèmes. Issued **7 Nov 2026**. Verification: `cv.virtualtester.com/qr/?b=SLDWRKS&i=C-HB6AKZVFCR`.
2. **Claude Code in Action**, Anthropic. Certificate No. `6rtow7zr9a87`. Received **31 May 2026** (`cert_2_date`). Verification: `verify.skilljar.com/c/6rtow7zr9a87`.
3. **1 Million Prompters**, Dubai Future Foundation and Dubai Centre for AI. Issued **20 April 2026** (`cert_3_date`). Verification: `omp.dub.ai/certificate/dG1zKsXuAxrb`.

Never invent a certificate date.

### Projects
- A "coming soon" block. No real projects are published yet. Do not invent projects.

### Contact
- WhatsApp: `+20 101 201 2544` (`wa.me/201012012544`).
- Second number: `+20 111 807 1739` (`wa.me/201118071739`), with call, WhatsApp, and copy buttons.
- Handle card: `Abdullah191298`. Its button opens a Google search for the handle in a new tab (it does not copy).
- Social: GitHub, LinkedIn, X, Instagram, Pinterest (`pinterest.com/abdullah191298`), and two Facebook pages: personal (`facebook.com/@abdullah191298`, label `fb_personal`) and business (`facebook.com/CADCAMCREATOR/`, label `fb_work`).
- WhatsApp contact form: builds a prefilled message in `main.js` and opens `wa.me`. No data is sent to any server.
- FAQ: three native `<details>` items.
- Pinterest: not yet provided. Do not add a link without the owner's URL.

### Footer
- Dark footer (`.site-footer`), three columns: **Sections** (links to all sections), **Contact** (both phones and the handle search), **Follow** (LinkedIn, Instagram, Facebook personal and business, Pinterest, GitHub, X).
- Brand block: handle and a tagline.
- Bottom bar: copyright line and a **back-to-top** pill (`#home`).

---

## 4.1 A98 Guide Bot and Controls Menu

- A small fixed widget in the bottom-end corner: an up arrow, a circle with the name **A98** (a button), and a down arrow.
- Up arrow scrolls to the previous section, down arrow scrolls to the next. Each disables at the first and last section.
- Clicking the **A98 circle** opens a menu beside it with two controls:
  - **Language:** EN / AR. These buttons use the `lang-btn` class, so `main.js` handles them and keeps the header switch in sync.
  - **Theme:** Day (نهار) / Night (ليل). Sets `data-theme="dark"` on `<html>` for night, and removes it for day.
- The menu closes on outside click or Escape.
- The theme is saved in `localStorage` under `site-theme`. A small inline script in `<head>` applies it before the stylesheet loads, so there is no flash.
- Current section is the last section whose top is above 40% of the viewport height (`assets/js/bot.js`).
- Sections are read from `section.section` in DOM order.
- Translation keys used by the bot: `bot_prev`, `bot_next`, `menu_lang`, `menu_theme`, `theme_day`, `theme_night`.
- The name "A98" is the only permitted use of "A98" in the project. The owner's handle is still `Abdullah191298`.

### Theme rules (for agents)
- Day tokens are in `:root`. Night tokens are in `html[data-theme="dark"]`.
- Inverted blocks (empty state, slides, footer) use `--block-bg`, `--block-fg`, `--block-muted`, `--block-line`. Do not hard-code their colors.
- Any new color must have a value in both themes, and must be added to `DESIGN.md`.

## 5. Common Tasks (How-To)

### Add a certificate
1. Copy the image to `assets/img/cert-NAME.png`.
2. In `#certificates .card-grid`, add an `<article class="card">` with `.card-meta` (next number), `<h2>`, `<p data-key="cert_N_desc">`, `<img class="cert-img">`, optional chips, and a verify button.
3. Add `cert_N_desc` and `cert_N_verify` to both languages.
4. Update Section 4 of this file.

### Add a stat
1. Add a `<li class="stat">` with a `.stat-num` (number with optional `+`) and a `<span class="stat-label" data-key="stat_N_label">`.
2. Add `stat_N_label` in both languages.
3. Update Section 4 and `DESIGN.md` if the grid changes.

### Add a skill card
1. Add an `<article class="card">` inside `#skills .card-grid`. Use `card wide` for a full-width card.
2. Keep the card numbering sequential.

### Add a slide
1. Add a `.slide` inside `.slides`.
2. Add a matching `.dot` inside `.dots`.
3. Add the title and description keys in both languages.

### Change the footer
- Columns are in `.footer-cols`, each a `.footer-col`. Keep three columns on desktop (CSS collapses them on smaller screens).
- Section links must use the same `href="#id"` values as the header tabs.

### Change design
- Edit `assets/css/styles.css`, following `docs/DESIGN.md`.
- If you introduce a new color, font weight, radius, or motion value, add it to `DESIGN.md`.

---

## 6. General Editing Rules

1. **Handle:** `Abdullah191298` only. Never `A98`.
2. **Domain** in OG tags: `https://a98.dev/`. Do not change unless the owner asks.
3. **Tone:** Arabic follows the site's existing tone. English is simple and direct.
4. **No invented numbers, dates, certificates, projects, or links.**
5. **No extra personal details** (birth date, exact location, family) unless the owner asks.
6. **Keep the code style:** English class names, minimal comments, no frameworks.
7. **Keep the cleanup rule:** no leftover "A98" (except the bot name, see 4.1), "slipper", "شباشب", or old page files.

---

## 7. Testing Checklist

- [ ] Every header tab and every footer section link jumps to the correct section.
- [ ] The active header tab changes while scrolling.
- [ ] EN/AR switch translates everything and updates `dir`.
- [ ] The chosen language persists after reload.
- [ ] The six stat numbers count up when the Home section appears.
- [ ] The slider responds to arrows, dots, and swipe.
- [ ] The WhatsApp form rejects empty fields.
- [ ] All certificate images show, and verification links open in a new tab.
- [ ] Footer back-to-top returns to the top.
- [ ] Layout works at 1440px, 720px, and 390px.
- [ ] No `A98` text anywhere.

---

## 8. Warnings

- **Do not delete `data-key` attributes.** This breaks translation.
- **Do not change script order** in `index.html`.
- **Do not add `localStorage` or `sessionStorage` to new features** without a reason. The language choice is the only stored value.
- **The profile photo** must stay a transparent PNG. The circle comes from CSS (`border-radius: 50%`).
- **Keep `translations.js` valid JavaScript.** After any edit, check the syntax.

---

## 9. Known Issues and Notes

- The contact section has three cards in a two-column grid, which leaves one card alone on the last row. Fix it by making the third card full width, and record the change in `DESIGN.md`.
- Pinterest link is missing (waiting for the owner's URL).
- The site has not been tested in a real browser by the agent. Ask the owner for a screenshot if something looks off.

---

## 10. Design Ownership

- The agent may change the visual design when requested.
- `docs/DESIGN.md` is the design contract. Read it before design work.
- After any design change, update `DESIGN.md` in the same turn.

---

## 11. Maintenance Rule (Mandatory)

After **every** update to the site, the agent must:

1. Update the relevant section of this file (Sections 2 to 9).
2. Update `docs/DESIGN.md` if any visual rule changed.
3. Add a changelog line in Section 12.
4. Rebuild `web-A98.zip`.

If you skip these steps, the next agent will work from wrong information. Treat the docs as part of the deliverable.

---

## 12. Changelog

- 2026-12-11: Single-page site with anchored sections. Six real stats with counters. Three certificates (CSWP, Claude Code in Action, 1 Million Prompters). Two phone numbers and handle search button. Multi-column footer with back-to-top. Handle changed from `A98` to `Abdullah191298`. "Slipper molds" replaced by "PVC molds". Default language set to English.
- 2026-12-11: Documentation kept only inside `web-A98/docs/`. Delivery rule added: present only `web-A98.zip`, never separate copies of the docs.
- 2026-12-11: Python card removed from Skills. Card 03 (AI) now describes Python, C#, and macro development for SOLIDWORKS and PowerMill. Skill cards renumbered 01 to 04.
- 2026-12-11: Added the A98 guide bot (`assets/js/bot.js`). It shows the current section and has up and down buttons to move between sections. Bot name "A98" is an exception to the handle rule.
- 2026-12-11: Guide bot simplified to up arrow, name circle "A98", and down arrow. No text. Unused bot text keys removed.
- 2026-12-11: Bot name circle now opens a menu with language (EN/AR) and theme (Day/Night) controls. Night theme added with `html[data-theme="dark"]` tokens. Theme saved in `localStorage` as `site-theme`.
- 2026-12-11: Night-mode nav bug fixed: `.tabbar` background used a fixed light color, so it stayed light in night mode. It now uses `color-mix(in srgb, var(--paper) 92%, transparent)`. Rule for agents: never hard-code light colors on structural elements. Use theme tokens. Added a typewriter effect (`enhancements.js`) to `.hero-title`, `.page-title`, `.section-title`, `.hero-copy`, `.page-lead`, and `.section-lead`.
- 2026-12-11: Typewriter effect changed. Headings (`.hero-title`, `.page-title`, `.section-title`) stay static. Explanatory text types in: `.hero-copy`, `.page-lead`, `.section-lead`, `.prose p`, `.card p`, `.step p`, `.slide p`, `.faq-item p`, `.contact-note`, `.empty-state p`, `.dir-desc`. Rule for agents: do not add the typewriter to headings or labels.
- 2026-12-11: Typing effect rewritten. Words are wrapped in `span.tw` at load time and fade in at random moments across the whole paragraph, so all lines fill in together and the layout does not jump. Words are kept whole so Arabic stays joined. Do not split text per character (breaks Arabic).
- 2026-12-11: Typewriter set to character-by-character, line-by-line typing for English and Arabic. Text stays in one text node per block (keeps Arabic joined). Block height is locked while typing. Do not wrap characters or words in spans for this effect.
- 2026-12-11: Home kicker changed to "مصمم ومبرمج" / "Designer & Programmer". Description under the name now opens with "مصمم ومبرمج CAD CAM" / "Designer & programmer".
- 2026-12-11: Home description rewritten to: "مصمم ومبرمج CAD CAM، أعمل في قوالب PVC و قطع الغيار..." (English text kept in translations.js).
- 2026-12-11: Stats updated: PVC molds 450, spare parts 150, machines 3.
- 2026-12-11: Plus sign added to all six home stats (2+, 450+, 150+, 3+, 100+, 3+).
- 2026-12-11: Plus sign removed from years (2), machines (3), and companies (3). Kept on PVC molds (450+), spare parts (150+), and Excel sheets (100+).
- 2026-12-11: Added "Team" section (`id="team"`, tab 07, footer link) after Contact. Six cards: name and role only. Phone numbers not added yet.
- 2026-12-11: Added sixth team member: محمد عطيه / Mohamed Attia, مبرمج ومشغل CNC / Programmer & CNC operator.
- 2026-12-11: Developer wording replaced everywhere (visible text, page titles, meta, OG, Twitter): "مطوّر برمجيات" → "مصمم ومبرمج", "Software Developer" → "Designer & Programmer".
- 2026-12-11: Team section aligned with other sections: same header structure (`.page-body`), two-column card grid (`.card-grid.cols-2`), same section spacing and divider. All team keys verified in both `ar` and `en`.
- 2026-12-11: Team section moved inside `<main class="terminal">` (it was placed after `</main>`, so it lost the page's side padding). Rule: every content section must sit inside `<main>`; only the header, the footer, and the guide bot sit outside it.
- 2026-12-11: Team section moved before Contact (tabs and footer updated: Team 06, Contact 07). Team intro text added. Seventh member added: أحمد السباعي / Ahmed El-Sebaie (مهندس جودة وللإلكترونيات / Quality & electronics engineer).
- 2026-12-11: Team filter added (الكل، شركات، مهندسين، فنيين، مصممين، مبرمجين). Each team card has `data-cats` (space-separated: companies, engineers, technicians, designers, programmers). Filter logic in `enhancements.js`; buttons use `.filter-btn`. Keep `data-cats` on every new team card.
- 2026-12-11: Team cards made compact: 3 columns on desktop, 2 on tablet, 1 on phones. Smaller padding, title, and text (scoped under `#team`).
- 2026-12-11: About section paragraphs type one after another: the `.prose` block is the unit, and each paragraph starts only after the previous one finishes. Other text blocks type on their own.
- 2026-12-11: About paragraphs stay hidden (`visibility: hidden`, layout kept) from page load until their turn in the sequence. Each one is shown when its typing starts.
- 2026-12-11: Admin panel and all in-site editing features removed (`admin.html`, `assets/js/admin.js`, `assets/data/overrides.json`). `main.js` renders directly from `translations.js` again.
- 2026-12-11: Facebook page added to the Contact social links and the footer Follow column: `https://www.facebook.com/CADCAMCREATOR/`.
- 2026-12-11: Pinterest added (contact and footer). Facebook split into personal and business pages. Certificate dates added: Claude Code in Action received 31 May 2026, 1 Million Prompters issued 20 April 2026.
- 2026-12-11: SEO: `sitemap.xml` and `robots.txt` added. JSON-LD `Person` block in `index.html` head (name, job title, knows-about, credentials with dates and verification links, sameAs for all social pages). Keywords meta and description now include PVC molds, PowerMill, CAD CAM Egypt. Canonical and og:url point to https://abdullah191298.github.io/web-a98/. Rule: if the site moves to a custom domain, update BASE in canonical, og:url, sitemap, robots, and the JSON-LD url/image.
- 2026-12-11: Google understanding improved. One JSON-LD `@graph` in `index.html`: Person (@id `#person`), WebSite, ProfilePage, FAQPage (English Q&A that match the visible English text). Share image `assets/img/og-image.png` (1200x630) used by og:image and twitter:image. og:type is profile. Card titles are h3 (section titles h2, page name h1). Rule: keep the FAQ JSON-LD in sync with the English FAQ text in translations.js.
- 2026-12-16: Arabic search version added at `/ar/` (`ar/index.html`). It is generated from `index.html` with the Arabic values from `translations.js`, so Google reads Arabic text without JavaScript. Its `<html>` has `data-force-lang="ar"`, so `main.js` keeps it Arabic and does not overwrite the visitor's saved language. Sitemap lists both URLs with hreflang (en, ar, x-default). The English `index.html` was not changed.
  - **Rule:** after any change to `index.html` or `translations.js`, regenerate `ar/index.html` (same process: copy the markup, bake the `ar` values, update Arabic keywords and JSON-LD, fix `assets/` paths to `../assets/`).
  - Arabic keywords (in `ar/index.html`): عبدالله محمد حسين، Abdullah Mohammed Hussein، Abdullah Mohamed، Abdullah191298، Abdullah CAD CAM، CAD CAM، CAD CAM مصر، مصمم، مبرمج CNC، CNC، مصمم قوالب PVC، مبرمج PowerMill، SOLIDWORKS.
- 2026-12-16: Team member 1 updated: حسن محمد / Hassan Mohamed, مهندس إنتاج / Production engineer. Filter categories: engineers, designers, programmers (kept on request). Both `index.html` and `ar/index.html` updated. Team cards now use h3.
- 2026-12-16: Hassan Mohamed kept in the designers and programmers filters, as requested.
- 2026-12-16: Home stats updated: PVC molds 300+, spare parts 30+ (both `index.html` and `ar/index.html`).
- 2026-12-16: Spare parts stat changed to 25+ (both pages).
- 2026-12-17: CV added. `cv.html` (print-ready, from the owner's CV file) and `assets/cv/cv.pdf` (A4, 2 pages). Only a "عرض السيرة الذاتية" button on the Home hero and in the Contact section (both `index.html` and `ar/index.html`). The download button lives only on `cv.html`. Key: `cv_view`.
  - **Rule:** when the CV changes, update `cv.html`, regenerate `assets/cv/CV-Abdullah-mohamed.pdf` (print to A4, one page, backgrounds on), and keep the CV consistent with the certificates section.
- 2026-12-17: CV PDF fits on one A4 page; download file name "CV-Abdullah mohamed.pdf". Phone numbers in the CV header are isolated LTR (they were scrambled on phones). Site bot on phones became a compact bottom bar so it does not cover the cards.
- 2026-12-17: **Mandatory review for every change:** run `python3 tools/check-viewports.py <site URL>` (serve the folder first). Look at the screenshots in `tools/out/` for both desktop (1440) and phone (390). Do not deliver a change until both pass. Check phone numbers, buttons, and the bot on the phone screenshot.
- 2026-12-17: Added from the CV: (1) Education block (`.quals`) inside About, before "How I work", two cards (BSc Information Systems, Technical drawing diploma); (2) ICDL card as certificate 04 after 1 Million Prompters; (3) Languages block (`.langs`) under the Skills cards: Arabic (native), English (basic). Keys: quals_title, qual_1/2_title/meta, cert_4_desc, langs_title, lang_1/2_name/level. Both pages updated.
- 2026-12-17: ICDL card (certificate 04) now has its certificate image (`assets/img/cert-icdl.jpg`), issue date 1 March 2023 (2023-03-01), and a verification button (Edraak: https://programs.edraak.org/learn/verify-certificate/1b59ac82ac654190a52466379740e1cf/?lang=en). Added to the Person credentials in JSON-LD. **Open point:** the certificate image shows "1/2/2023" (read as 1 March 2023 per the owner). The CV says 2016 for ICDL, so the CV needs the same date.
- 2026-12-17: Added certificate 05: Engineering Drawing Diploma (industrial draftsman track, 3-year double-education system, score 542/600, 2016). Image `assets/img/cert-diploma.jpg`. No online verification link. Added to JSON-LD credentials. Keys: cert_5_title, cert_5_desc, cert_5_date. **Open point:** the certificate is issued by the Ministry of Education (وزارة التربية والتعليم) and the school is المدرسة الثانوية الفنية للتعليم المزدوج - حلوان. The CV and About section say "قطاع التدريب - وزارة الإنتاج الحربي / مصنع 99". Confirm which issuer should be shown.
- 2026-12-17: ICDL date changed to 1 March 2023 (translations `cert_4_date`, JSON-LD `dateCreated` 2023-03-01, both pages).
- 2026-12-17: Added certificate 06: Certified SOLIDWORKS Professional Course (Training Sector, Ministry of Military Production; Technical High School for Dual Education), 2016. Image `assets/img/cert-solidworks-course.jpg`. No online verification link. Added to JSON-LD credentials. Keys: cert_6_title, cert_6_desc, cert_6_date. The name on this certificate is spelled "Abdallah Mohamed Hussien" (owner's spelling, kept as on the certificate).
- 2026-12-17: Added certificate 07: Introduction to Graphic Design (Edraak), 15 November 2022. Image `assets/img/cert-graphic-design.jpg`. Verification: https://programs.edraak.org/learn/verify-certificate/e518f8c0d0ec4b64b1b07cb96c92faff/?lang=en. Added to JSON-LD credentials (dateCreated 2022-11-15). Keys: cert_7_title, cert_7_desc, cert_7_date, cert_7_verify.
- 2026-12-17: CV (`cv.html` + PDF) now lists all seven certificates (with ICDL dated 1 March 2023 and the SOLIDWORKS course 2016). **Rule (mandatory):** the CV is updated with every change to the site's content: certificates, education, skills, experience, languages, contacts. Update `cv.html`, regenerate `assets/cv/CV-Abdullah-mohamed.pdf` (one A4 page), and check it on the desktop/phone check script as well.
- 2026-12-17: Diploma issuer unified everywhere (site, Arabic page, CV, JSON-LD) to "قطاع التدريب - وزارة الإنتاج الحربي", as on the owner's instruction. The certificate image itself is unchanged.
- 2026-12-17: Removed Python, C#, and web development from the site and the CV. Replaced with "مطور برمجيات باستخدام AI" / "Software developer using AI". Skills card 03 now describes AI-assisted software development and SOLIDWORKS/PowerMill macros. Changed: meta descriptions (about, skills, home), FAQ (question and answer), About paragraph 3, home description and stack line, structured data (knowsAbout, FAQ), CV summary and tags. Unused Python/C#/web translation keys removed.
- 2026-12-17: CV header now has the profile photo (`assets/img/portrait.png`, round, accent border) next to the name. Sizes: 92px screen, 78px print, 72px phone. PDF stays one A4 page.

## 14. Python Build Pipeline (read first, from 2026-12-20)

The site is now **generated by Python**. The GitHub Pages output is still plain static files.

- **Sources (edit these):**
  - `build/content/strings.yaml`: all visible text, Arabic (`ar`) and English (`en`). Keys must exist in both languages.
  - `build/content/site.yaml`: links, keywords, credentials (certificates, diploma, course), phones, CV education and languages.
  - `build/src/index.src.html`: page markup and layout (the bilingual page).
  - `build/src/cv.src.html`: CV page head and styles.
  - `build/templates/cv_body.html.j2`: CV body (Jinja2).
- **Build:** `python3 build/build.py` (from the site folder). It writes: `index.html`, `ar/index.html`, `cv.html`, `sitemap.xml`, `robots.txt`, `assets/js/translations.js`, `assets/img/og-image.png`, `assets/cv/CV-Abdullah-mohamed.pdf`.
- **Libraries:** PyYAML (data), Jinja2 (CV template), BeautifulSoup (bakes Arabic/English text into the page for crawlers), Pillow (share image), WeasyPrint (CV PDF, one A4 page). Playwright is used for the desktop/phone check.
- **Do not hand-edit** `index.html`, `ar/index.html`, `cv.html`, `sitemap.xml`, `robots.txt`, `assets/js/translations.js`, or the PDF. They are overwritten on the next build.
- **Always:** after a change, run the build, then `python3 tools/check-viewports.py <URL>`, then check the desktop and phone screenshots.
- **Known fix (2026-12-20):** `hero_copy` had been dropped from `translations.js` during an earlier cleanup. It is restored in `strings.yaml`, so the build keeps it.
- 2026-12-20: Removed the "facts" block (name, role, stack, handle, alias, focus) from the About section. The Languages block (`.langs`, under Skills) stays.
- 2026-12-20: Google Search Console verification file added at the site root: `googleef3d15da0fd40021.html`. Keep it at the root and do not delete it, or verification will fail.

