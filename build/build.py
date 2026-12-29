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
# Beige palette = styles.css with its blue colours swapped for warm ones, scoped to
# html[data-palette="beige"]. Generated, so later edits to styles.css flow into beige.
PALETTE_RGB = {
    (14,165,233): (176,122,69), (56,189,248): (200,153,98), (125,211,252): (218,186,146),
    (186,230,253): (236,216,190), (2,132,199): (138,90,45), (12,42,72): (72,50,28),
    (16,34,52): (44,32,20), (22,46,70): (52,38,24), (8,20,32): (26,18,10),
    (7,16,26): (22,15,8), (10,26,40): (30,22,12),
}
PALETTE_HEX = {
    "#0ea5e9": "#b07a45", "#38bdf8": "#c8995f", "#0284c7": "#8a5a2b",
    "#f3f9fd": "#faf6ee", "#dfeef9": "#f0e6d6", "#cde3f4": "#e6d6bc",
    "#e4f0f9": "#f5eee3", "#e8f2f9": "#f4ede2", "#d9eaf6": "#ece1cf",
    "#0c1e2e": "#2a1d10", "#0b1520": "#17110a", "#102030": "#1f170d",
    "#0e2031": "#1a1409", "#0a1522": "#15100a", "#070f18": "#0f0b06",
    "#eef6fc": "#f7f0e6", "#b8cfe3": "#d8c6ab", "#f0f9ff": "#fbf4e8",
    "#5a738a": "#7d6a52", "#2b4156": "#4a3b28", "#c4d7e8": "#dccbb0",
    "#7f9bb3": "#a08a70", "#a9c5dc": "#cfbca0",
}
_RGBA_RE = re.compile(r"rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)", re.I)
_HEX_RE = re.compile(r"#[0-9a-fA-F]{6}\b")


def recolor(text):
    def rgba_sub(m):
        rgb = tuple(int(m.group(i)) for i in (1, 2, 3))
        if rgb not in PALETTE_RGB:
            return m.group(0)
        r, g, bl = PALETTE_RGB[rgb]
        a = m.group(4)
        return f"rgba({r},{g},{bl},{a})" if a is not None else f"rgb({r},{g},{bl})"
    text = _RGBA_RE.sub(rgba_sub, text)
    return _HEX_RE.sub(lambda m: PALETTE_HEX.get(m.group(0).lower(), m.group(0)), text)


def _beige_selector(sel):
    dark = 'html[data-theme="dark"]'
    out = []
    for part in sel.split(","):
        p = part.strip()
        if p == ":root":
            out.append('html[data-palette="beige"]')
        elif p.startswith(dark):
            out.append('html[data-palette="beige"][data-theme="dark"]' + p[len(dark):])
        else:
            out.append('html[data-palette="beige"] ' + p)
    return ", ".join(out)


def write_palette_css():
    import tinycss2
    src = (ROOT / "assets/css/styles.css").read_text(encoding="utf-8")
    rules = tinycss2.parse_stylesheet(src, skip_comments=True, skip_whitespace=True)
    out = []

    def one(rule):
        sel = tinycss2.serialize(rule.prelude).strip()
        if "snow" in sel:
            return None
        body = tinycss2.serialize(rule.content).strip()
        new = recolor(body)
        if new == body:
            return None
        return f"{_beige_selector(sel)} {{{new}}}"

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
    header = ("/* GENERATED by build/build.py from assets/css/styles.css. Do not edit.\n"
              "   Beige glass palette: every rule of styles.css that uses a blue colour,\n"
              "   recoloured and scoped to html[data-palette=\"beige\"] (dark: + [data-theme=\"dark\"]). */\n")
    (ROOT / "assets/css/theme-beige.css").write_text(header + "\n".join(out) + "\n", encoding="utf-8")
    return len(out)


if __name__ == "__main__":
    import datetime
    TODAY = datetime.date.today().isoformat()
    write_translations_js()
    print("beige rules:", write_palette_css())
    (ROOT / "ar").mkdir(exist_ok=True)
    (ROOT / "index.html").write_text(bake_page("en"), encoding="utf-8")
    (ROOT / "ar/index.html").write_text(bake_page("ar"), encoding="utf-8")
    build_og_image()
    build_sitemap()
    build_cv()
    pdf = build_cv_pdf()
    print("built:", "index.html, ar/index.html, cv.html, sitemap.xml, robots.txt, og-image.png,", pdf.name)
