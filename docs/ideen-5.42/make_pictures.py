"""Die Bilder für docs/ideen-5.42 (Symbole: Emojis | Icons, #865) aus der gebauten Demo:
    cd demo && node build.mjs /tmp/demo.html; python3 docs/ideen-5.42/make_pictures.py <ordner>   (DEMO unten anpassen)
    python3 docs/ideen-5.42/to_jpg.py <ordner> docs/ideen-5.42
"""
import sys
from playwright.sync_api import sync_playwright
DEMO = "file:///tmp/demo.html"
OUT = sys.argv[1]
ARGS = ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
def settings(pg):
    pg.click("#settingsBtn"); pg.wait_for_timeout(700); pg.click("#sgNav [data-group=general]"); pg.wait_for_timeout(500)
def close(pg):
    pg.evaluate("document.querySelector('#settingsDialog[open] .dlgClose')?.click()"); pg.wait_for_timeout(1500)
def card(pg, name):
    rid = pg.locator(f".rtTile[data-room]:has-text('{name}')").first.get_attribute("data-room")
    pg.evaluate("(id) => window.__fp.openRoomPanel(id)", rid); pg.wait_for_timeout(1800)
with sync_playwright() as p:
    b = p.chromium.launch(args=ARGS)
    pg = b.new_page(viewport={"width": 1400, "height": 860}, device_scale_factor=1, locale="de-DE")
    pg.goto(DEMO + "?debug=1&mode=live"); pg.wait_for_function("window.__fp && window.__fp.ready()", timeout=90000); pg.wait_for_timeout(2500)
    pg.screenshot(path=f"{OUT}/emoji-all.png")
    card(pg, "Wohnzimmer"); pg.screenshot(path=f"{OUT}/emoji-card.png"); pg.keyboard.press("Escape"); pg.wait_for_timeout(800)
    settings(pg)
    pg.click(".segBtns[data-for=setSymbols] button[data-value=icons]"); pg.wait_for_timeout(1200)
    pg.locator(".segBtns[data-for=setSymbols]").scroll_into_view_if_needed(); pg.wait_for_timeout(300)
    pg.screenshot(path=f"{OUT}/icons-settings.png")
    close(pg)
    pg.screenshot(path=f"{OUT}/icons-all.png")
    card(pg, "Wohnzimmer"); pg.screenshot(path=f"{OUT}/icons-card.png")
    b.close()
