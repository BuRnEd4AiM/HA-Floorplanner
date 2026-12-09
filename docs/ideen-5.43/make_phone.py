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
    ph = b.new_page(**p.devices["iPhone 13"], locale="de-DE")
    errs = []; ph.on("pageerror", lambda e: errs.append(str(e)))
    ph.goto(DEMO + "?debug=1&mode=live"); ph.wait_for_function("window.__fp && window.__fp.ready()", timeout=90000); ph.wait_for_timeout(2500)
    ph.evaluate("document.querySelector('#settingsBtn').click()"); ph.wait_for_timeout(800)
    ph.evaluate("document.querySelector('#sgNav [data-group=general]')?.click()"); ph.wait_for_timeout(400)
    ph.evaluate("document.querySelector('.segBtns[data-for=setSymbols] button[data-value=icons]').click()"); ph.wait_for_timeout(1200)
    ph.evaluate("document.querySelector('#settingsDialog[open] .dlgClose')?.click()"); ph.wait_for_timeout(1500)
    ph.screenshot(path=O + "p2-phone.png")
    ph.click("[data-tab=more]") if ph.locator("[data-tab=more]").count() else None
    ph.wait_for_timeout(1200); ph.screenshot(path=O + "p2-phone-more.png")
    print("errors", errs[:3])
    b.close()
