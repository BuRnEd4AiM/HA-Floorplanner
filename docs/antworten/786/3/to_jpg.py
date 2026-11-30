"""The JPGs of the third answer to #786 from the PNGs of make_pictures.js: 1 at half size, 2 = 2a and 2b side by side with a caption each.
    python3 docs/antworten/786/3/to_jpg.py <folder with the PNGs>"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

src, out = Path(sys.argv[1]), Path(__file__).resolve().parent
im = Image.open(src / "1-vordach-loeschen.png").convert("RGB")
im.resize((im.width // 2, im.height // 2), Image.LANCZOS).save(out / "1-vordach-loeschen.jpg", quality=80)
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
box = (330, 400, 2180, 1680)                                     # the 3D picture without the bars and the side panel (device pixels)
parts = [("2a-weiteres-dach.png", "A", "Weiteres Dach: „+ Vordach (Pultdach vor dem Haus)“", "Etage „Dachstuhl“, über die ganze Seite unter der Traufe"),
         ("2b-vordach-tuer.png", "B", "Gerät „Vordach“ = „+ Vordach über die Tür“", "klein, über der Haustür, auf zwei Pfosten")]
tiles = []
for name, letter, title, sub in parts:
    t = Image.open(src / name).convert("RGB").crop(box)
    t = t.resize((t.width * 2 // 3, t.height * 2 // 3), Image.LANCZOS)
    head = 120
    c = Image.new("RGB", (t.width, t.height + head), (24, 32, 44))
    c.paste(t, (0, head))
    d = ImageDraw.Draw(c)
    d.ellipse((18, 18, 98, 98), fill=(255, 59, 107), outline=(255, 255, 255), width=4)
    f = ImageFont.truetype(BOLD, 50)
    d.text((58, 58), letter, fill=(255, 255, 255), font=f, anchor="mm")
    d.text((118, 22), title, fill=(255, 255, 255), font=ImageFont.truetype(BOLD, 30))
    d.text((118, 66), sub, fill=(200, 212, 228), font=ImageFont.truetype(REG, 27))
    tiles.append(c)
gap = 16
w = sum(t.width for t in tiles) + gap
both = Image.new("RGB", (w, tiles[0].height), (255, 255, 255))
both.paste(tiles[0], (0, 0)); both.paste(tiles[1], (tiles[0].width + gap, 0))
both.save(out / "2-zwei-vordaecher.jpg", quality=80)
print("ok", both.size)
