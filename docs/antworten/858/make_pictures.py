"""The picture of the answer to #858 (rhiermei: the concrete railing of his balcony beside the house, three walls of 0.9 m outside the
roof, was not drawn): a small house like his (gable roof, ridge along z, its size set by hand to the house, on a knee wall of 1 m) with
the balcony beside it, before (5.41.4) and with 5.41.5, in German like the issue.

    python3 docs/antworten/858/make_pictures.py <demo .html before> <demo .html after> <out folder>

The demo: `cd demo && npm ci && node build.mjs` (demo/floorplan3d-demo.html; it is checked in: the one of 5.41.4 is the picture
before, build it from 5.41.5 for after). Playwright with the preinstalled Chromium."""
import io
import sys
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

BEFORE, AFTER, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
HOUSE = """() => {
  const fp = window.__fp, L = fp.layout;
  const W = (id, a, b, t, h) => ({ id, a, b, thickness: t, ...(h ? { height: h } : {}), openings: [] });
  const eg = { id: 'eg', name: 'Erdgeschoss', devices: [], blocks: [], stairs: [],
    walls: [W('h1', [1.64, 0], [9.64, 0], 0.3), W('h2', [9.64, 0], [9.64, 8], 0.3), W('h3', [9.64, 8], [1.64, 8], 0.3), W('h4', [1.64, 8], [1.64, 0], 0.3),
      W('b1', [0, 2], [0, 5], 0.2, 0.9), W('b2', [0, 2], [1.64, 2], 0.2, 0.9), W('b3', [0, 5], [1.64, 5], 0.2, 0.9)],
    rooms: [{ id: 'r1', name: 'Wohnen', points: [[1.64, 0], [9.64, 0], [9.64, 8], [1.64, 8]] }, { id: 'r2', name: 'Balkon', points: [[0, 2], [1.64, 2], [1.64, 5], [0, 5]] }] };
  const dach = { id: 'dach', name: 'Dach', kind: 'roof', walls: [], rooms: [], devices: [], blocks: [], stairs: [],
    roof: { type: 'gable', pitch: 40, overhang: 0.4, ridge: 'z', knee: 1, box: { x0: 1.64, x1: 9.64, z0: 0, z1: 8 } } };
  L.floors.splice(0, L.floors.length, eg, dach);
  fp.switchFloor(0); fp.rebuild();
}"""


def shot(demo):
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        pg = b.new_page(viewport={"width": 1200, "height": 800}, device_scale_factor=2, locale="de-DE", timezone_id="Europe/Berlin")
        pg.goto(f"file://{demo}?debug=1&mode=live&skytime=11:00")
        pg.wait_for_function("window.__fp && window.__fp.ready()", timeout=120000); pg.wait_for_timeout(2000)
        pg.evaluate(HOUSE); pg.wait_for_timeout(2500)
        pg.evaluate("window.__fp.camAt(-6, 2.5, 3.5, 3, 3.5)"); pg.wait_for_timeout(3000)   # from the balcony's side, a little above it
        png = pg.screenshot(clip={"x": 280, "y": 150, "width": 720, "height": 320})
        b.close()
    return Image.open(io.BytesIO(png)).convert("RGB")


font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 44)
a, c = shot(BEFORE), shot(AFTER)
pad, top = 28, 92
img = Image.new("RGB", (a.width + c.width + 3 * pad, a.height + top + pad), (24, 28, 36))
d = ImageDraw.Draw(img)
for k, (pic, label, col) in enumerate(((a, "Vorher (5.41.4)", (220, 100, 90)), (c, "Mit 5.41.5", (90, 200, 120)))):
    x = pad + k * (a.width + pad)
    img.paste(pic, (x, top))
    d.text((x, 24), label, fill=col, font=font)
img.save(f"{OUT}/1-vorher-nachher.jpg", quality=82)
print("ok")
