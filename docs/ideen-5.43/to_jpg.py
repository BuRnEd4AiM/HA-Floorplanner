"""Die PNGs als kleine JPGs für docs/ideen-5.43 (Symbole: Icons überall, Phase 2), mit großer Nummer im Bild (rot = vorher, grün = neu;
der Besitzer, 2026-11-12: „bitte gebe den bilder nummern ich versteh das sonst nicht“).
    python3 docs/ideen-5.43/to_jpg.py <ordner der PNGs> docs/ideen-5.43
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
JOBS = [
    ("icons-card", "01-vorher-5.42-nur-ein-teil", "Bild 1 · VORHER (5.42.0) · Icons nur zum Teil"),
    ("p2-card", "02-neu-alles-icons", "Bild 2 · NEU · alles Icons"),
    ("p2-household", "03-neu-seite-haushalt", "Bild 3 · NEU · auch die Seiten (Haushalt)"),
    ("p2-phone-both", "04-neu-handy", "Bild 4 · NEU · Handy-App"),
]


def label(im, text, new):
    size = max(26, im.width // 36)
    f = ImageFont.truetype(FONT, size)
    d = ImageDraw.Draw(im)
    l, t, r, b = d.textbbox((0, 0), text, font=f)
    pad = size // 2
    x, y = size // 2, size // 2
    d.rounded_rectangle((x, y, x + r - l + 2 * pad, y + b - t + 2 * pad), radius=size // 2,
                        fill=(46, 160, 87) if new else (205, 70, 60), outline=(255, 255, 255), width=3)
    d.text((x + pad - l, y + pad - t), text, font=f, fill=(255, 255, 255))
    return im


S, D = Path(sys.argv[1]), Path(sys.argv[2])
for src, dst, text in JOBS:
    im = Image.open(S / f"{src}.png").convert("RGB")
    if im.width > 1400:
        im = im.resize((1400, round(im.height * 1400 / im.width)), Image.LANCZOS)
    label(im, text, "VORHER" not in text)
    im.save(D / f"{dst}.jpg", quality=80, optimize=True)
    print(dst, im.size, (D / f"{dst}.jpg").stat().st_size // 1024, "KB")
