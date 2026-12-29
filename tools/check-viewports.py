"""
Desktop + phone check for the site.

Usage (serve the site first, e.g. `python3 -m http.server 8000` in the site folder):
    python3 tools/check-viewports.py http://localhost:8000

What it does:
  * opens index.html, ar/index.html and cv.html on a desktop (1440x900) and a phone (390x844)
  * fails on JavaScript errors, failed requests, and horizontal scrolling
  * saves screenshots to tools/out/ so you can look at them before delivering
"""
import os, sys
from playwright.sync_api import sync_playwright

BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8000").rstrip("/")
PAGES = ["index.html", "ar/index.html", "cv.html"]
VIEWS = {
    "desktop": dict(viewport={"width": 1440, "height": 900}, device_scale_factor=1),
    "phone": dict(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True),
}
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "out")
os.makedirs(OUT, exist_ok=True)

problems = []
with sync_playwright() as p:
    browser = p.chromium.launch()
    for view, cfg in VIEWS.items():
        for page_path in PAGES:
            ctx = browser.new_context(**cfg)
            pg = ctx.new_page()
            errors = []
            pg.on("pageerror", lambda e: errors.append(f"JS error: {e}"))
            pg.on("console", lambda m: errors.append(f"console error: {m.text}") if m.type == "error" and "ERR_NAME_NOT_RESOLVED" not in m.text else None)
            pg.on("requestfailed", lambda r: errors.append(f"request failed: {r.url}") if "fonts.g" not in r.url else None)
            pg.goto(f"{BASE}/{page_path}", wait_until="load")
            pg.wait_for_timeout(1200)
            overflow = pg.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")
            if overflow > 1:
                errors.append(f"horizontal scroll: {overflow}px")
            name = page_path.replace("/", "_").replace(".html", "")
            pg.screenshot(path=os.path.join(OUT, f"{name}-{view}.png"), full_page=False)
            status = "OK" if not errors else "PROBLEM"
            print(f"[{status}] {view:8} {page_path}")
            for e in errors:
                print("    -", e)
                problems.append((view, page_path, e))
            ctx.close()
    browser.close()

print(f"\nScreenshots: {OUT}")
print("All checks passed." if not problems else f"{len(problems)} problem(s) found.")
sys.exit(1 if problems else 0)
