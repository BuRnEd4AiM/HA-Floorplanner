"""The pictures of the answer to #820 (a home battery storage was "change the battery" in the Haus-Check), in English like the issue:
1 the Haus-Check before and after 5.37.5 with the demo's home battery at 9 %, 2 the device overview at "Battery" (its level, no red),
3 the tick "🔕 Don't watch" on a device with an empty battery and the Haus-Check after it.

    python3 docs/antworten/820/make_pictures.py <demo with the old code .html> <demo with 5.37.5 .html> <out folder>

The demos: `cd demo && node build.mjs <file>` (the old one with devicelist.js of 5.37.4), both with the demo's home battery set to report
like a Solarbank: in demo/demo-data.js 'sensor.batterie_ladung' with state '9' and dc: 'battery' (only for the pictures, not committed).
Playwright with the preinstalled Chromium."""
import sys
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

OLD, NEW, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
BG = (24, 28, 36)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/opt/pw-browsers/chromium", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
    pg = b.new_page(viewport={"width": 1400, "height": 860}, device_scale_factor=2, locale="en-US", timezone_id="Europe/Berlin")

    def open_(demo, mode):
        pg.goto(f"file://{demo}?debug=1&mode={mode}&skytime=13:00")
        pg.wait_for_function("window.__fp && window.__fp.ready()", timeout=90000); pg.wait_for_timeout(2500)

    def shot(sel, name, pad=10):
        r = pg.locator(sel).first.bounding_box()
        pg.screenshot(path=f"{OUT}/{name}", clip={"x": r["x"] - pad, "y": r["y"] - pad, "width": r["width"] + 2 * pad, "height": r["height"] + 2 * pad})
        return f"{OUT}/{name}"

    def house_check(name):
        pg.click("#tabBar [data-tab=check]"); pg.wait_for_timeout(1500)
        return shot("[data-page=check] .hcSec >> nth=0", name)

    # 1: the Haus-Check, urgent: before (5.37.4) and after (5.37.5)
    hc = []
    for i, demo in enumerate([OLD, NEW]):
        open_(demo, "live")
        hc.append(house_check(f"_1{i}.png"))
    # 2: the device overview at "Battery": the batteries to change first, the home battery with its level, not red
    open_(NEW, "live")
    pg.click("#devicesPill"); pg.wait_for_timeout(800)
    pg.locator("#devicePanel .pill", has_text="Battery").first.click(); pg.wait_for_timeout(1000)
    row = pg.locator("#devicePanel", has_text="Hausbatterie").locator("text=Hausbatterie").first
    row.scroll_into_view_if_needed(); pg.wait_for_timeout(400)
    dl = shot("#devicePanel", "_2.png", 4)
    # 3: a device with an empty battery (the humidity sensor in the cellar, 8 %): the tick "🔕 Don't watch", then the Haus-Check
    open_(NEW, "edit")
    pg.evaluate("window.__fp.switchFloor(0)"); pg.wait_for_timeout(500)
    pg.evaluate("window.__fp.select('device', 'k_d9')"); pg.wait_for_timeout(1000)
    pg.locator("#devNoWatch").check(); pg.wait_for_timeout(800)
    pg.locator("#devNoWatch").scroll_into_view_if_needed(); pg.wait_for_timeout(400)
    body = pg.locator("#propsBody").bounding_box(); lb = pg.locator("label:has(#devNoWatch)").bounding_box(); hint = pg.locator("#devNoWatchHint").bounding_box()
    top = max(body["y"], lb["y"] - 120)
    clip = {"x": body["x"] - 6, "y": top - 6, "width": body["width"] + 12, "height": hint["y"] + hint["height"] + 14 - top}
    pg.screenshot(path=f"{OUT}/_3a.png", clip=clip)
    frame = [(v - o) * 2 for v, o in ((lb["x"] - 6, clip["x"]), (lb["y"] - 6, clip["y"]), (hint["x"] + hint["width"] + 6, clip["x"]), (hint["y"] + hint["height"] + 6, clip["y"]))]
    pg.click("#modeSwitch [data-mode=live]"); pg.wait_for_timeout(1200)
    after = house_check("_3b.png")
    b.close()


def label(img, text, color):
    top = 50
    out = Image.new("RGB", (img.width, img.height + top), BG)
    out.paste(img, (0, top))
    d = ImageDraw.Draw(out)
    w = d.textlength(text, font_size=26)
    d.rounded_rectangle((8, 6, 30 + w, top - 6), 8, fill=color)
    d.text((19, 11), text, fill=(255, 255, 255), font_size=26)
    return out


def side_by_side(a, c, path, gap=40):
    out = Image.new("RGB", (a.width + c.width + gap, max(a.height, c.height)), BG)
    out.paste(a, (0, 0)); out.paste(c, (a.width + gap, 0))
    out.save(path, quality=85)


a, c = (Image.open(x).convert("RGB") for x in hc)
side_by_side(label(a, "5.37.4 (before)", (190, 50, 50)), label(c, "5.37.5 (now)", (40, 150, 70)), f"{OUT}/1-house-check-before-after.jpg")
Image.open(dl).convert("RGB").save(f"{OUT}/2-devices-battery.jpg", quality=85)
im = Image.open(f"{OUT}/_3a.png").convert("RGB")
ImageDraw.Draw(im).rounded_rectangle(tuple(frame), 12, outline=(230, 60, 60), width=6)
side_by_side(label(im, "1  Edit mode: the device, tick it", (40, 110, 200)), label(Image.open(after).convert("RGB"), "2  House check: gone", (40, 150, 70)),
             f"{OUT}/3-dont-watch.jpg")
