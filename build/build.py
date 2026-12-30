#!/usr/bin/env python3
"""
Build the site into the web-A98 folder (GitHub Pages serves the result).

Sources:
  build/content/strings.yaml  all visible text, Arabic (ar) and English (en)
  build/content/site.yaml     facts: links, keywords, credentials, CV facts
  build/src/index.src.html    page markup (the bilingual page)
  build/src/cv.src.html       CV page head/styles
  build/templates/*.j2        Jinja2 templates (CV body)

Outputs:
  index.html, ar/index.html, cv.html, sitemap.xml, robots.txt,
  assets/js/translations.js, assets/img/og-image.png, assets/cv/CV-Abdullah-mohamed.pdf

Run:  python3 build/build.py
"""
import json, pathlib, re, sys
import yaml
from bs4 import BeautifulSoup
from jinja2 import Environment, FileSystemLoader, select_autoescape
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
SITE = yaml.safe_load((HERE / "content/site.yaml").read_text(encoding="utf-8"))
STR = yaml.safe_load((HERE / "content/strings.yaml").read_text(encoding="utf-8"))
BASE = SITE["base_url"]
AR_URL = BASE + "ar/"
TAG = re.compile(r"<[^>]+>")
AR_MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"]
EN_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]


def plain(s):
    return re.sub(r"\s+", " ", TAG.sub("", s)).strip()


def fmt_date(d, lang, fmt=None):
    y, m, day = d.year, d.month, d.day
    if fmt == "year":
        return str(y)
    if lang == "ar":
        return f"{day} {AR_MONTHS[m-1]} {y}"
    return f"{EN_MONTHS[m-1]} {day}, {y}"


def name_of(item, lang):
    return item[lang] if isinstance(item, dict) else item


# ---------------------------------------------------------------- JS strings
def write_translations_js():
    body = json.dumps(STR, ensure_ascii=False, indent=2)
    (ROOT / "assets/js/translations.js").write_text("const translations = " + body + ";\n", encoding="utf-8")


# ---------------------------------------------------------------- JSON-LD
def json_ld(lang):
    url = AR_URL if lang == "ar" else BASE
    pid = BASE + "#person"
    creds = []
    for c in SITE["credentials"]:
        item = {"@type": "EducationalOccupationalCredential", "name": name_of(c["name"], lang),
                "credentialCategory": c["category"],
                "recognizedBy": {"@type": "Organization", "name": name_of(c["issuer"], lang)},
                "dateCreated": c["date"].isoformat()[:4] if c.get("date_format") == "year" else c["date"].isoformat()}
        if c.get("id"):
            item["identifier"] = c["id"]
        if c.get("url"):
            item["url"] = c["url"]
        creds.append(item)
    nums = sorted(int(k[5:]) for k in STR[lang] if re.fullmatch(r"faq_q\d+", k))
    faq = [{"@type": "Question", "name": STR[lang][f"faq_q{i}"],
            "acceptedAnswer": {"@type": "Answer", "text": plain(STR[lang][f"faq_a{i}"])}} for i in nums]
    graph = [
        {"@type": "Person", "@id": pid, "name": name_of(SITE["name"], lang),
         "alternateName": SITE["alternate_names"] + ([SITE["name"]["ar"]] if lang == "en" else [SITE["name"]["en"]]),
         "url": BASE, "image": BASE + "assets/img/portrait.png",
         "jobTitle": name_of(SITE["job_title"], lang),
         "description": plain(STR[lang]["hero_copy"]),
         "nationality": {"@type": "Country", "name": "Egypt"},
         "knowsAbout": list(dict.fromkeys(SITE["keywords"][lang] + SITE.get("knows_about_extra", {}).get(lang, []))), "knowsLanguage": ["Arabic", "English"],
         "hasCredential": creds, "sameAs": [s["url"] for s in SITE["socials"]]},
        {"@type": "WebSite", "@id": BASE + "#website", "url": BASE, "name": SITE["handle"],
         "inLanguage": ["en", "ar"], "publisher": {"@id": pid}},
        {"@type": "ProfilePage", "@id": url + "#profile", "url": url, "name": STR[lang]["meta_title_index"],
         "isPartOf": {"@id": BASE + "#website"}, "about": {"@id": pid}, "mainEntity": {"@id": pid}, "inLanguage": lang},
        {"@type": "FAQPage", "@id": url + "#faq", "inLanguage": lang, "mainEntity": faq},
    ]
    return json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False, indent=2)


# ---------------------------------------------------------------- HTML pages
def bake_page(lang):
    src = (HERE / "src/index.src.html").read_text(encoding="utf-8")
    soup = BeautifulSoup(src, "html.parser")
    root = soup.find("html")
    root["lang"] = lang
    root["dir"] = "rtl" if lang == "ar" else "ltr"
    if lang == "ar":
        root["data-force-lang"] = "ar"
    elif root.has_attr("data-force-lang"):
        del root["data-force-lang"]

    for el in soup.select("[data-key]"):
        key = el.get("data-key")
        if key not in STR[lang]:
            continue
        val = STR[lang][key]
        if el.name in ("input", "textarea"):
            el["placeholder"] = val
        elif re.search(r"<[a-z][\s\S]*>", val):
            el.clear()
            el.append(BeautifulSoup(val, "html.parser"))
        else:
            el.string = val

    for el in soup.select("[data-attr]"):
        for pair in el["data-attr"].split(";"):
            attr, _, key = pair.strip().partition(":")
            if key in STR[lang]:
                el[attr] = STR[lang][key]
        del el["data-attr"]

    def meta(attr, name, content):
        tag = soup.find("meta", attrs={attr: name})
        if tag is None:
            tag = soup.new_tag("meta")
            tag[attr] = name
            soup.head.append(tag)
        tag["content"] = content

    title = STR[lang]["meta_title_index"]
    desc = STR[lang]["meta_desc_index"]
    og_img = BASE + "assets/img/og-image.png"
    soup.title.string = title
    meta("name", "description", desc)
    meta("name", "keywords", ", ".join(SITE["keywords"][lang]))
    meta("name", "robots", "index, follow, max-image-preview:large")
    meta("name", "author", name_of(SITE["name"], lang))
    meta("property", "og:title", title)
    meta("property", "og:description", desc)
    meta("property", "og:url", AR_URL if lang == "ar" else BASE)
    meta("property", "og:locale", "ar_EG" if lang == "ar" else "en_US")
    meta("property", "og:image", og_img)
    meta("name", "twitter:title", title)
    meta("name", "twitter:description", desc)
    meta("name", "twitter:image", og_img)

    for link in soup.find_all("link", rel=["canonical", "alternate", "me"]):
        link.decompose()
    head = soup.head
    head.append(soup.new_tag("link", rel="canonical", href=AR_URL if lang == "ar" else BASE))
    for hl, href in [("ar", AR_URL), ("en", BASE), ("x-default", BASE)]:
        head.append(soup.new_tag("link", rel="alternate", hreflang=hl, href=href))
    for s in SITE["socials"]:
        head.append(soup.new_tag("link", rel="me", href=s["url"]))

    prefix = "../" if lang == "ar" else ""
    for tag in soup.find_all(True):
        for attr in ("src", "href"):
            v = tag.get(attr)
            if isinstance(v, str) and (v.startswith("assets/") or v.startswith("cv.html")):
                tag[attr] = prefix + v

    ld = soup.find("script", type="application/ld+json")
    if ld is None:
        ld = soup.new_tag("script", type="application/ld+json")
        head.append(ld)
    ld.string = json_ld(lang)
    return str(soup)


# ---------------------------------------------------------------- image + sitemap + robots
def font(bold, size):
    path = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
    return ImageFont.truetype(path, size)


def build_og_image():
    W, H = 1200, 630
    bg, ink, mute, accent = (246, 243, 236), (22, 20, 15), (111, 106, 94), (184, 68, 42)
    img = Image.new("RGB", (W, H), bg)
    d = ImageDraw.Draw(img)
    portrait = Image.open(ROOT / "assets/img/portrait.png").convert("RGBA").resize((360, 360))
    img.paste(portrait, (W - 360 - 70, (H - 360) // 2), portrait)
    text_left, text_max = 70, 600

    def fit(text, bold, start):
        size = start
        while size > 20:
            f = font(bold, size)
            if d.textlength(text, font=f) <= text_max:
                return f
            size -= 2
        return font(bold, 20)

    f_name = min(fit("Abdullah", True, 80), fit("Mohammed Hussein", True, 80), key=lambda f: f.size)
    y = 150
    d.text((text_left, y), "Abdullah", font=f_name, fill=ink)
    y += f_name.size + 6
    d.text((text_left, y), "Mohammed Hussein", font=f_name, fill=ink)
    y += f_name.size + 26
    f_role = fit("PVC Mold Designer & PowerMill Programmer", False, 34)
    d.text((text_left, y), "PVC Mold Designer & PowerMill Programmer", font=f_role, fill=ink)
    y += f_role.size + 14
    f_tag = fit("CAD/CAM · SOLIDWORKS · CNC · Egypt", True, 28)
    d.text((text_left, y), "CAD/CAM · SOLIDWORKS · CNC · Egypt", font=f_tag, fill=accent)
    y += f_tag.size + 34
    d.rectangle([text_left, y, text_left + 120, y + 6], fill=accent)
    y += 34
    f_url = fit("abdullah191298.github.io/web-a98", False, 24)
    d.text((text_left, y), "abdullah191298.github.io/web-a98", font=f_url, fill=mute)
    img.save(ROOT / "assets/img/og-image.png", optimize=True)


def build_sitemap():
    def block(loc):
        return f"""  <url>
    <loc>{loc}</loc>
    <lastmod>{TODAY}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
    <xhtml:link rel="alternate" hreflang="en" href="{BASE}"/>
    <xhtml:link rel="alternate" hreflang="ar" href="{AR_URL}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="{BASE}"/>
  </url>"""
    xml = ('<?xml version="1.0" encoding="UTF-8"?>\n'
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
           + block(BASE) + "\n" + block(AR_URL) + "\n</urlset>\n")
    (ROOT / "sitemap.xml").write_text(xml, encoding="utf-8")
    (ROOT / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {BASE}sitemap.xml\n", encoding="utf-8")


# ---------------------------------------------------------------- CV
def cv_context():
    creds = []
    for c in SITE["credentials"]:
        if c["category"] == "diploma":
            continue
        creds.append({"name": c["name"]["en"],
                      "issuer": name_of(c["issuer"], "ar"),
                      "date": fmt_date(c["date"], "ar", c.get("date_format")),
                      "received": c.get("received", False)})
    return {"name": SITE["name"]["ar"], "phones": SITE["phones"], "handle": SITE["handle_display"],
            "education": SITE["cv"]["education"], "languages": SITE["cv"]["languages"],
            "certificates": creds, "base_url": BASE}


def build_cv(bake_only=False):
    env = Environment(loader=FileSystemLoader(HERE / "templates"), autoescape=select_autoescape(["html"]))
    body = env.get_template("cv_body.html.j2").render(**cv_context())
    src = (HERE / "src/cv.src.html").read_text(encoding="utf-8")
    start = src.index('<main class="page">')
    end = src.index("</main>", start) + len("</main>")
    html = src[:start] + body + src[end:]
    (ROOT / "cv.html").write_text(html, encoding="utf-8")


def build_cv_pdf():
    from weasyprint import HTML
    out = ROOT / "assets/cv/CV-Abdullah-mohamed.pdf"
    out.parent.mkdir(parents=True, exist_ok=True)
    HTML(filename=str(ROOT / "cv.html")).write_pdf(str(out))
    return out


# ---------------------------------------------------------------- main
# ---------------------------------------------------------------- palettes
# Each extra palette = styles.css with its colours swapped, scoped to
# html[data-palette="<name>"] (dark: + [data-theme="dark"]). Generated from styles.css,
# so later edits flow into every palette. Snow is the base and is not generated.
#
# Source colours (the blues of styles.css) map to palette colours. The same source
# colour is used in both modes in some rules, so each source key maps to one target.

def _map(pairs):
    """pairs: list of (source, target); source as 'r,g,b' or '#rrggbb'."""
    rgb, hx = {}, {}
    for src, dst in pairs:
        if src.startswith('#'):
            hx[src.lower()] = dst
        else:
            rgb[tuple(int(x) for x in src.split(','))] = tuple(int(x) for x in dst.split(','))
    return rgb, hx

def _hex2rgb(h):
    return ",".join(str(int(h[i:i+2], 16)) for i in (1, 3, 5))

# source keys shared by all palettes
_SRC = [
    '14,165,233', '56,189,248', '125,211,252', '186,230,253', '2,132,199', '12,42,72',
    '16,34,52', '22,46,70', '8,20,32', '7,16,26', '10,26,40',
    '#f3f9fd', '#dfeef9', '#cde3f4', '#e4f0f9', '#e8f2f9', '#d9eaf6', '#0c1e2e', '#2b4156',
    '#5a738a', '#eef6fc', '#b8cfe3', '#0b1520', '#102030', '#0e2031', '#0a1522', '#070f18',
    '#c4d7e8', '#7f9bb3', '#a9c5dc', '#0ea5e9', '#38bdf8', '#0284c7',
]

def _palette(vals):
    """vals: dict source-key -> target (hex or 'r,g,b'). Returns (rgb_map, hex_map)."""
    pairs = []
    for k in _SRC:
        t = vals[k]
        if not t.startswith('#'):
            t = '#%02x%02x%02x' % tuple(int(x) for x in t.split(','))
        if k.startswith('#'):
            pairs.append((k, t))
        else:
            pairs.append((k, ",".join(str(int(t[i:i+2], 16)) for i in (1, 3, 5))))
    return _map(pairs)

PALETTES = {
    "beige": {
        "meta": "#f4ece0",
        "rgb": None, "hex": None, "extra": "",
        "vals": {
            '14,165,233': '#b07a45', '56,189,248': '200,153,98', '125,211,252': '218,186,146', '186,230,253': '#ecd8be',
            '2,132,199': '138,90,45', '12,42,72': '#48321c',
            '16,34,52': '#2c2014', '22,46,70': '#342618', '8,20,32': '#1a120a', '7,16,26': '#160f08', '10,26,40': '#1e160c',
            '#f3f9fd': '#faf6ee', '#dfeef9': '#f0e6d6', '#cde3f4': '#e6d6bc', '#e4f0f9': '#f5eee3', '#e8f2f9': '#f4ede2',
            '#d9eaf6': '#ece1cf', '#0c1e2e': '#2a1d10', '#2b4156': '#4a3b28', '#5a738a': '#7d6a52', '#eef6fc': '#f7f0e6',
            '#b8cfe3': '#d8c6ab', '#0b1520': '#17110a', '#102030': '#1f170d', '#0e2031': '#1a1409', '#0a1522': '#15100a',
            '#070f18': '#0f0b06', '#c4d7e8': '#dccbb0', '#7f9bb3': '#a08a70', '#a9c5dc': '#cfbca0',
            '#0ea5e9': '#b07a45', '#38bdf8': '#c8995f', '#0284c7': '#8a5a2b',
        },
    },
    "blueprint": {
        "meta": "#e8f0fc",
        "extra": (
            # faint engineering grid over the ambient background (light and dark tint)
            'html[data-palette="blueprint"] body::after{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;'
            'background-image:linear-gradient(rgba(29,78,216,.09) 1px,transparent 1px),linear-gradient(90deg,rgba(29,78,216,.09) 1px,transparent 1px);'
            'background-size:40px 40px}\n'
            'html[data-palette="blueprint"][data-theme="dark"] body::after{'
            'background-image:linear-gradient(rgba(125,211,252,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(125,211,252,.08) 1px,transparent 1px)}'
        ),
        "vals": {
            '14,165,233': '#1d4ed8', '56,189,248': '#7dd3fc', '125,211,252': '#93c5fd', '186,230,253': '#bfdbfe',
            '2,132,199': '#1e40af', '12,42,72': '#0f172a',
            '16,34,52': '#0e2448', '22,46,70': '#14305c', '8,20,32': '#06122a', '7,16,26': '#050e20', '10,26,40': '#0a1f3d',
            '#f3f9fd': '#eef4ff', '#dfeef9': '#dbe8fb', '#cde3f4': '#c3d7f2', '#e4f0f9': '#e8f0fc', '#e8f2f9': '#e9f0fb',
            '#d9eaf6': '#d6e4f7', '#0c1e2e': '#0f1f3d', '#2b4156': '#2a3f66', '#5a738a': '#56708f', '#eef6fc': '#f1f6ff',
            '#b8cfe3': '#b5c8e6', '#0b1520': '#0a1a33', '#102030': '#0f2445', '#0e2031': '#0c2347', '#0a1522': '#081a33',
            '#070f18': '#06142b', '#c4d7e8': '#c6d8f2', '#7f9bb3': '#7d93bb', '#a9c5dc': '#a3bde0',
            '#0ea5e9': '#1d4ed8', '#38bdf8': '#7dd3fc', '#0284c7': '#1e40af',
        },
    },
    "graphite": {
        "meta": "#e7e9ec",
        "extra": (
            # squarer containers, like machined metal plates
            'html[data-palette="graphite"] :is(.card,.stat,.slide,.step,.dir-item,.contact-card,.social-card,'
            '.spatial-profile-card,.spatial-proj-card,.empty-state){border-radius:10px !important}'
        ),
        "vals": {
            '14,165,233': '#475569', '56,189,248': '#94a3b8', '125,211,252': '#cbd5e1', '186,230,253': '#e2e8f0',
            '2,132,199': '#334155', '12,42,72': '#1e2227',
            '16,34,52': '#1e2126', '22,46,70': '#282c33', '8,20,32': '#14161a', '7,16,26': '#101215', '10,26,40': '#181b20',
            '#f3f9fd': '#f4f5f7', '#dfeef9': '#e6e9ed', '#cde3f4': '#d4d9e0', '#e4f0f9': '#e7e9ec', '#e8f2f9': '#e8eaee',
            '#d9eaf6': '#dde1e6', '#0c1e2e': '#1c1f24', '#2b4156': '#3a4150', '#5a738a': '#6b7280', '#eef6fc': '#f3f4f6',
            '#b8cfe3': '#c4cad4', '#0b1520': '#15171b', '#102030': '#1c1f24', '#0e2031': '#191c21', '#0a1522': '#121417',
            '#070f18': '#0c0e11', '#c4d7e8': '#cbd0d8', '#7f9bb3': '#8a929e', '#a9c5dc': '#b3bcc8',
            '#0ea5e9': '#4b5563', '#38bdf8': '#94a3b8', '#0284c7': '#334155',
        },
    },
    "mint": {
        "meta": "#e2f5ee",
        "rgb": None, "hex": None, "extra": "",
        "vals": {
            '14,165,233': '#0f766e', '56,189,248': '#5eead4', '125,211,252': '#99f6e4', '186,230,253': '#ccfbf1',
            '2,132,199': '#115e59', '12,42,72': '#062824',
            '16,34,52': '#102421', '22,46,70': '#16322e', '8,20,32': '#08160f', '7,16,26': '#060f0d', '10,26,40': '#0a1c19',
            '#f3f9fd': '#f0faf6', '#dfeef9': '#dcf3ec', '#cde3f4': '#c4e8dc', '#e4f0f9': '#e2f5ee', '#e8f2f9': '#e6f6f0',
            '#d9eaf6': '#d6eee6', '#0c1e2e': '#0c2a25', '#2b4156': '#2e4f47', '#5a738a': '#5f7d74', '#eef6fc': '#effaf6',
            '#b8cfe3': '#b6d9cd', '#0b1520': '#0a1f1b', '#102030': '#102a24', '#0e2031': '#0d2a23', '#0a1522': '#081815',
            '#070f18': '#060f0d', '#c4d7e8': '#c3e2d6', '#7f9bb3': '#7fa898', '#a9c5dc': '#a6cfbd',
            '#0ea5e9': '#0f766e', '#38bdf8': '#5eead4', '#0284c7': '#115e59',
        },
    },
}

_RGBA_RE = re.compile(r"rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)", re.I)
_HEX_RE = re.compile(r"#[0-9a-fA-F]{6}\b")


def _recolor(text, rgb_map, hex_map):
    def rgba_sub(m):
        rgb = tuple(int(m.group(i)) for i in (1, 2, 3))
        if rgb not in rgb_map:
            return m.group(0)
        r, g, bl = rgb_map[rgb]
        a = m.group(4)
        return f"rgba({r},{g},{bl},{a})" if a is not None else f"rgb({r},{g},{bl})"
    text = _RGBA_RE.sub(rgba_sub, text)
    return _HEX_RE.sub(lambda m: hex_map.get(m.group(0).lower(), m.group(0)), text)


def _scope(sel, name):
    scope = f'html[data-palette="{name}"]'
    dark = 'html[data-theme="dark"]'
    out = []
    for part in sel.split(","):
        p = part.strip()
        if p == ":root":
            out.append(scope)
        elif p.startswith(dark):
            out.append(scope + '[data-theme="dark"]' + p[len(dark):])
        else:
            out.append(scope + ' ' + p)
    return ", ".join(out)


def write_palette_css():
    import tinycss2
    src = (ROOT / "assets/css/styles.css").read_text(encoding="utf-8")
    rules = tinycss2.parse_stylesheet(src, skip_comments=True, skip_whitespace=True)
    out = []
    for name, cfg in PALETTES.items():
        rgb_map, hex_map = _palette(cfg["vals"])
        def one(rule):
            sel = tinycss2.serialize(rule.prelude).strip()
            if "snow" in sel:
                return None
            body = tinycss2.serialize(rule.content).strip()
            new = _recolor(body, rgb_map, hex_map)
            if new == body:
                return None
            return f"{_scope(sel, name)} {{{new}}}"
        out.append(f"/* ---- palette: {name} ---- */")
        for rule in rules:
            if rule.type == "qualified-rule":
                r = one(rule)
                if r:
                    out.append(r)
            elif rule.type == "at-rule" and rule.lower_at_keyword == "media":
                inner = [x for x in (one(q) for q in tinycss2.parse_rule_list(rule.content, skip_comments=True, skip_whitespace=True) if q.type == "qualified-rule") if x]
                if inner:
                    q = tinycss2.serialize(rule.prelude).strip()
                    out.append(f"@media {q} {{\n" + "\n".join(inner) + "\n}")
        if cfg["extra"]:
            out.append(cfg["extra"])
    header = ("/* GENERATED by build/build.py from assets/css/styles.css. Do not edit.\n"
              "   Extra palettes (beige, blueprint, graphite, mint): colour-swapped copies of the\n"
              "   blue rules, scoped to html[data-palette=\"<name>\"]. Snow is the base in styles.css. */\n")
    (ROOT / "assets/css/theme-palettes.css").write_text(header + "\n".join(out) + "\n", encoding="utf-8")
    return sum(1 for x in out if x.startswith(("html[", "@media")))

PALETTE_META = {name: cfg["meta"] for name, cfg in PALETTES.items()}
PALETTE_META["snow"] = "#e4f0f9"


if __name__ == "__main__":
    import datetime
    TODAY = datetime.date.today().isoformat()
    write_translations_js()
    print("palette rules:", write_palette_css())
    (ROOT / "ar").mkdir(exist_ok=True)
    (ROOT / "index.html").write_text(bake_page("en"), encoding="utf-8")
    (ROOT / "ar/index.html").write_text(bake_page("ar"), encoding="utf-8")
    build_og_image()
    build_sitemap()
    build_cv()
    pdf = build_cv_pdf()
    print("built:", "index.html, ar/index.html, cv.html, sitemap.xml, robots.txt, og-image.png,", pdf.name)
