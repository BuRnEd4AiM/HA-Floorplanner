"""Die PNGs von make_pictures.cjs als kleine JPGs für docs/ideen-5.39, mit großer Nummer im Bild („Bild 4 · NEU · …“, rot = heute,
grün = neu; der Besitzer, 2026-11-12: „bitte gebe den bilder nummern ich versteh das sonst nicht“).
    python3 docs/ideen-5.39/to_jpg.py <ordner der PNGs> docs/ideen-5.39
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
# (PNG, JPG, Text im Bild)
JOBS = [
    ("01-heute", "01-heute", "Bild 1 · HEUTE · keine Wahl, alle Videos klassisch"),
    ("02-neu-frage", "02-neu-im-internet", "Bild 2 · NEU · im Internet geöffnet: oben wählen"),
    ("03-neu-klassisch", "03-neu-aus-app-klassisch", "Bild 3 · NEU · aus der App, du hast „Klassisch“"),
    ("04-neu-neu", "04-neu-aus-app-neu", "Bild 4 · NEU · aus der App, du hast „Neu“"),
    ("05-neu-video", "05-neu-video", "Bild 5 · NEU · Video mit der neuen Leiste"),
    ("06-neu-video-fehlt", "06-neu-video-fehlt-noch", "Bild 6 · NEU · Video fehlt noch in „Neu“"),
    ("07-neu-in-der-app", "07-neu-in-der-app", "Bild 7 · NEU · so in der App (🎬 Anleitung)"),
]


def label(im, text, new):
    size = max(28, im.width // 34)
    f = ImageFont.truetype(FONT, size)
    d = ImageDraw.Draw(im)
    text = text.replace('🎬 ', '')                       # (DejaVu hat kein Emoji)
    l, t, r, b = d.textbbox((0, 0), text, font=f)
    pad = size // 2
    x, y = size // 2, im.height - (b - t) - 2 * pad - size // 2       # unten links: oben stehen Titel und Schalter
    d.rounded_rectangle((x, y, x + r - l + 2 * pad, y + b - t + 2 * pad), radius=size // 2,
                        fill=(46, 160, 87) if new else (205, 70, 60), outline=(255, 255, 255), width=3)
    d.text((x + pad - l, y + pad - t), text, font=f, fill=(255, 255, 255))
    return im


S, D = Path(sys.argv[1]), Path(sys.argv[2])
for src, dst, text in JOBS:
    im = Image.open(S / f"{src}.png").convert("RGB")
    if im.width > 1400:
        im = im.resize((1400, round(im.height * 1400 / im.width)), Image.LANCZOS)
    label(im, text, "HEUTE" not in text)
    im.save(D / f"{dst}.jpg", quality=80, optimize=True)
    print(dst, im.size, (D / f"{dst}.jpg").stat().st_size // 1024, "KB")
