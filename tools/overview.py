"""
Full-page overview of the site: one tall image per view (desktop and phone).

Usage (serve the site folder first, e.g. `python3 -m http.server 8000`):
    python3 tools/overview.py http://localhost:8000 <output folder>

Scrolls the page once so every reveal, counter, and typing effect finishes,
then takes a full-page screenshot.
"""
import os, sys
from playwright.sync_api import sync_playwright

BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8000").rstrip("/")
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "out")
os.makedirs(OUT, exist_ok=True)

FORCE_SHOWN = """
  *,*::before,*::after{transition:none!important;animation:none!important}
  .reveal,.js .reveal{opacity:1!important;transform:none!important}
"""

VIEWS = {
    "desktop": dict(viewport={"width": 1440, "height": 900}, device_scale_factor=1),
    "phone": dict(viewport={"width": 390, "height": 844}, device_scale_factor=1, is_mobile=True, has_touch=True),
}

with sync_playwright() as p:
    browser = p.chromium.launch()
    for view, cfg in VIEWS.items():
        for page_path, name in [("index.html", "home"), ("ar/index.html", "home-ar")]:
            ctx = browser.new_context(**cfg)
            pg = ctx.new_page()
            pg.goto(f"{BASE}/{page_path}", wait_until="load")
            pg.wait_for_timeout(800)
            height = pg.evaluate("() => document.body.scrollHeight")
            for y in range(0, height + 900, 500):
                pg.evaluate(f"() => window.scrollTo(0, {y})")
                pg.wait_for_timeout(90)
            pg.evaluate("() => window.scrollTo(0, 0)")
            pg.wait_for_timeout(1500)
            pg.add_style_tag(content=FORCE_SHOWN)
            pg.wait_for_timeout(300)
            path = os.path.join(OUT, f"overview-{name}-{view}.png")
            pg.screenshot(path=path, full_page=True)
            print("saved", path, pg.evaluate("() => document.body.scrollHeight"), "px tall")
            ctx.close()
    browser.close()
