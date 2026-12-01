"""The JPGs of the fifth answer to #786 from the PNGs of make_pictures.js: before (vorher-*.png) and after (nachher-*.png) side by side,
half size, with a caption each.
    python3 docs/antworten/786/5/to_jpg.py <folder with the PNGs>"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

src, out = Path(sys.argv[1]), Path(__file__).resolve().parent
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
for name in ("1-vorne", "2-hinten", "3-dach"):
    tiles = []
    for who, label, col in (("vorher", "Vorher (bis 5.41.2)", (255, 120, 120)), ("nachher", "Nachher (5.41.3)", (120, 235, 140))):
        t = Image.open(src / f"{who}-{name}.png").convert("RGB")
        t = t.resize((t.width // 2, t.height // 2), Image.LANCZOS)
        head = 56
        c = Image.new("RGB", (t.width, t.height + head), (24, 32, 44))
        c.paste(t, (0, head))
        ImageDraw.Draw(c).text((16, 12), label, fill=col, font=ImageFont.truetype(BOLD, 28))
        tiles.append(c)
    gap = 12
    both = Image.new("RGB", (tiles[0].width * 2 + gap, tiles[0].height), (255, 255, 255))
    both.paste(tiles[0], (0, 0)); both.paste(tiles[1], (tiles[0].width + gap, 0))
    both.save(out / f"{name}.jpg", quality=80)
    print(name, both.size)
