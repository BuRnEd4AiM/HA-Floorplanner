"""Bilder für docs/ideen-5.43 (Symbole: Icons überall, Phase 2) aus der gebauten Demo:
    cd demo && node build.mjs /tmp/demo.html; python3 docs/ideen-5.43/make_pictures.py <ordner>; python3 docs/ideen-5.43/make_phone.py <ordner>
    python3 docs/ideen-5.43/to_jpg.py <ordner> docs/ideen-5.43   (Bild 1, „vorher“, ist icons-card.png aus docs/ideen-5.42/make_pictures.py mit 5.42.0)
"""
import sys
from playwright.sync_api import sync_playwright
DEMO = "file:///tmp/demo.html"
ARGS = ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
O = sys.argv[1].rstrip("/") + "/"
with sync_playwright() as p:
    b = p.chromium.launch(args=ARGS)
    pg = b.new_page(viewport={"width": 1400, "height": 860}, locale="de-DE")
    errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(DEMO + "?debug=1&mode=live"); pg.wait_for_function("window.__fp && window.__fp.ready()", timeout=90000); pg.wait_for_timeout(2000)
    pg.click("#settingsBtn"); pg.wait_for_timeout(600); pg.click("#sgNav [data-group=general]"); pg.wait_for_timeout(300)
    pg.click(".segBtns[data-for=setSymbols] button[data-value=icons]"); pg.wait_for_timeout(1000)
    pg.click("#sgNav [data-group=alarm]"); pg.wait_for_timeout(600); pg.screenshot(path=O + "p2-settings.png")
    pg.evaluate("document.querySelector('#settingsDialog[open] .dlgClose')?.click()"); pg.wait_for_timeout(1200)
    pg.screenshot(path=O + "p2-live.png")
    rid = pg.locator(".rtTile[data-room]:has-text('Wohnzimmer')").first.get_attribute("data-room")
    pg.evaluate("(id) => window.__fp.openRoomPanel(id)", rid); pg.wait_for_timeout(1800); pg.screenshot(path=O + "p2-card.png")
    pg.keyboard.press("Escape"); pg.wait_for_timeout(600)
    for tab in ("today", "household"):
        pg.click(f"#tabBar [data-tab={tab}]"); pg.wait_for_timeout(2000); pg.screenshot(path=O + f"p2-{tab}.png")
    pg.click("#tabBar [data-tab=house]"); pg.wait_for_timeout(800)
    # back to emojis: no icon of the automatic swap may stay
    pg.click("#settingsBtn"); pg.wait_for_timeout(600); pg.click("#sgNav [data-group=general]"); pg.wait_for_timeout(300)
    pg.click(".segBtns[data-for=setSymbols] button[data-value=emoji]"); pg.wait_for_timeout(1000)
    pg.evaluate("document.querySelector('#settingsDialog[open] .dlgClose')?.click()"); pg.wait_for_timeout(1000)
    print("after back to emojis: auto icons", pg.evaluate("document.querySelectorAll('svg.ico').length"), "html.icons", pg.evaluate("document.documentElement.classList.contains('icons')"))
    print("errors", errs[:3])
    b.close()
