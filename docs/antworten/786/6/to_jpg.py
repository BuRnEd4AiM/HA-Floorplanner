"""The JPGs of the sixth answer to #786 from the PNGs of make_pictures.js: before (vorher-*.png) and after (nachher-*.png) side by side,
half size, with a caption each; on the ridge picture a dashed line at the middle of the house; the pictures of the new version alone with
round numbers where to tap.
    python3 docs/antworten/786/6/to_jpg.py <folder with the PNGs>"""
import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

src, out = Path(sys.argv[1]), Path(__file__).resolve().parent
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
RED, GREEN, YELLOW = (255, 120, 120), (120, 235, 140), (255, 214, 0)


def caption(t, label, col, head=56):
    c = Image.new("RGB", (t.width, t.height + head), (24, 32, 44))
    c.paste(t, (0, head))
    ImageDraw.Draw(c).text((16, 12), label, fill=col, font=ImageFont.truetype(BOLD, 28))
    return c


def middle_line(t, x):
    """a dashed yellow line from top to bottom at x (the middle of the house), with „Mitte des Hauses“"""
    d = ImageDraw.Draw(t)
    for y in range(40, t.height, 28):
        d.line([(x, y), (x, min(y + 16, t.height))], fill=YELLOW, width=4)
    f = ImageFont.truetype(BOLD, 22)
    d.text((x + 10, 44), "Mitte des Hauses", fill=YELLOW, font=f, stroke_width=3, stroke_fill=(0, 0, 0))


def marker(t, x, y, n):
    """a round number n at (x, y)"""
    d, r = ImageDraw.Draw(t), 26
    d.ellipse([x - r, y - r, x + r, y + r], fill=(230, 40, 40), outline=(255, 255, 255), width=4)
    f = ImageFont.truetype(BOLD, 30)
    w = d.textlength(str(n), font=f)
    d.text((x - w / 2, y - 19), str(n), fill=(255, 255, 255), font=f)


def frame(t, b, pad=6):
    ImageDraw.Draw(t).rounded_rectangle([b["x"] - pad, b["y"] - pad, b["x"] + b["w"] + pad, b["y"] + b["h"] + pad], radius=12, outline=(230, 40, 40), width=5)


for name, line in (("1-first", True), ("2-luecke", False)):
    tiles = []
    for who, label, col in (("vorher", "Vorher (bis 5.41.3)", RED), ("nachher", "Nachher (5.41.4)", GREEN)):
        t = Image.open(src / f"{who}-{name}.png").convert("RGB")
        if line:
            middle_line(t, json.loads((src / f"{who}-{name}.json").read_text())["mid"] * 2)   # the PNG has twice the pixels
        t = t.resize((t.width // 2, t.height // 2), Image.LANCZOS)
        tiles.append(caption(t, label, col))
    gap = 12
    both = Image.new("RGB", (tiles[0].width * 2 + gap, tiles[0].height), (255, 255, 255))
    both.paste(tiles[0], (0, 0)); both.paste(tiles[1], (tiles[0].width + gap, 0))
    both.save(out / f"{name}.jpg", quality=80)
    print(name, both.size)

# the roof's panel: „Größe selbst festlegen“ (1)
t = Image.open(src / "nachher-3-groesse.png").convert("RGB")
b = {k: v * 2 for k, v in json.loads((src / "nachher-3-groesse.json").read_text()).items()}
frame(t, b)
marker(t, b["x"] - 44, b["y"] + b["h"] / 2, 1)
t = t.crop((max(0, int(b["x"]) - 110), max(0, int(b["y"]) - 520), min(t.width, int(b["x"]) + 900), min(t.height, int(b["y"]) + 420)))
t = t.resize((t.width // 2, t.height // 2), Image.LANCZOS)
t.save(out / "3-groesse.jpg", quality=80)
print("3-groesse", t.size)

# his house without the plateau, the floors „Aufeinander“
t = Image.open(src / "nachher-4-gelaende.png").convert("RGB")
t = caption(t.resize((t.width // 2, t.height // 2), Image.LANCZOS), "Ohne Plateau, Boden vorne 65 cm tiefer", GREEN)
t.save(out / "4-gelaende.jpg", quality=80)
print("4-gelaende", t.size)

# the menu „Ansicht“: „Aufeinander“ (2), the button „Ansicht“ (1)
t = Image.open(src / "nachher-5-aufeinander.png").convert("RGB")
j = json.loads((src / "nachher-5-aufeinander.json").read_text())
k, btn = ({kk: v * 2 for kk, v in j[n].items()} for n in ("k", "btn"))
pad = Image.new("RGB", (t.width + 100, t.height), (24, 32, 44))
pad.paste(t, (0, 0))
frame(pad, k); frame(pad, btn)
marker(pad, btn["x"] + btn["w"] + 40, btn["y"] + btn["h"] / 2, 1)
marker(pad, k["x"] + k["w"] + 40, k["y"] + k["h"] / 2, 2)
pad = pad.resize((pad.width // 2, pad.height // 2), Image.LANCZOS)
pad.save(out / "5-aufeinander.jpg", quality=80)
print("5-aufeinander", pad.size)
