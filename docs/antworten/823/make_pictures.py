"""The pictures of the answer to #823 (rhiermei: red tiles on the house, the dormers clad in zinc grey sheet metal), in German like the
issue: 1 the demo house before and with 5.38.0 (all dormers zinc grey standing seam, cheeks and front sheet metal), 2 the fields in the
roof editor („Farbe & Deckung“ → „Gauben“).

    python3 docs/antworten/823/make_pictures.py <demo .html> <out folder>

The demo: `cd demo && npm ci && node build.mjs` (demo/floorplan3d-demo.html, not committed). Playwright with the preinstalled Chromium."""
import sys
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

DEMO, OUT = sys.argv[1], sys.argv[2]
CAM = "window.__fp.camAt(-2, 12, -11, 5, 3)"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/opt/pw-browsers/chromium", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    pg = b.new_page(viewport={"width": 1500, "height": 940}, device_scale_factor=2, locale="de-DE", timezone_id="Europe/Berlin")
    pg.goto(f"file://{DEMO}?debug=1&mode=edit&skytime=11:00")
    pg.wait_for_function("window.__fp && window.__fp.ready()", timeout=90000); pg.wait_for_timeout(2500)
    roof = pg.evaluate("window.__fp.layout.floors.findIndex((f) => f.kind === 'roof')")
    pg.evaluate(f"window.__fp.switchFloor({roof})"); pg.wait_for_timeout(1500)
    pg.evaluate("window.__fp.layout.floors.find((f) => f.kind === 'roof').roof.cover = 'tiles'; window.__fp.rebuild()")   # red tiles, as at rhiermei's

    def view(name):
        pg.evaluate(CAM); pg.wait_for_timeout(3000)
        r = pg.locator("#view").bounding_box()
        pg.screenshot(path=f"{OUT}/{name}", clip={"x": r["x"] + 150, "y": r["y"] + 300, "width": 900, "height": r["height"] - 300})
        return f"{OUT}/{name}"

    before = view("_before.png")
    # the roof editor: „Farbe & Deckung“ → „Gauben“, as the owner of the house would tap it
    fid = pg.evaluate("window.__fp.layout.floors.find((f) => f.kind === 'roof').id")
    pg.evaluate(f"window.__fp.select('roof', '{fid}:roof')"); pg.wait_for_selector("#roofEd", timeout=10000); pg.wait_for_timeout(800)
    pg.click(".roofEd .v2Sec[data-sec=look] > .hd"); pg.wait_for_timeout(500)
    pg.click("#re-dormerLookOwn"); pg.wait_for_timeout(1200)
    pg.click("#re-dormerLookSwatches [data-key=zinc]"); pg.wait_for_timeout(1200)
    pg.select_option("#re-dormerCover", "metal"); pg.wait_for_timeout(1200)
    pg.select_option("#re-dormerCheeks", "metal"); pg.wait_for_timeout(1500)
    after = view("_after.png")
    sec = pg.locator(".roofEd .v2Sec[data-sec=look]")
    sec.scroll_into_view_if_needed(); pg.wait_for_timeout(500)
    r = sec.bounding_box()
    pg.screenshot(path=f"{OUT}/_fields.png", clip={"x": r["x"] - 8, "y": r["y"] - 8, "width": r["width"] + 16, "height": r["height"] + 16})
    b.close()

font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 40)
BG = (24, 28, 36)
# 1: before and after, side by side, with a label each
a, c = Image.open(before), Image.open(after)
pad, top = 24, 84
img = Image.new("RGB", (a.width + c.width + 3 * pad, a.height + top + pad), BG)
d = ImageDraw.Draw(img)
for k, (pic, label, col) in enumerate(((a, "Ohne Einstellung: Gauben wie das Dach", (200, 90, 80)), (c, "5.38.0: Gauben aus Blech", (90, 190, 120)))):
    x = pad + k * (a.width + pad)
    img.paste(pic, (x, top))
    d.text((x, 22), label, fill=col, font=font)
img.convert("RGB").save(f"{OUT}/1-gauben-blech.jpg", quality=82)
# 2: the fields
Image.open(f"{OUT}/_fields.png").convert("RGB").save(f"{OUT}/2-einstellungen.jpg", quality=85)
for n in ("_before.png", "_after.png", "_fields.png"):
    import os; os.remove(f"{OUT}/{n}")
print("ok")
