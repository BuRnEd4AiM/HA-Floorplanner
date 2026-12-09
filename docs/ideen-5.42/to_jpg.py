"""Die PNGs von make_pictures.py als kleine JPGs für docs/ideen-5.42 (Symbole: Emojis | Icons, #865), mit großer Nummer im Bild
(rot = heute, grün = neu; der Besitzer, 2026-11-12: „bitte gebe den bilder nummern ich versteh das sonst nicht“).
    python3 docs/ideen-5.42/to_jpg.py <ordner der PNGs> docs/ideen-5.42
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
JOBS = [
    ("emoji-card", "01-heute-emojis", "Bild 1 · HEUTE · Symbole: Emojis"),
    ("icons-card", "02-neu-icons", "Bild 2 · NEU · Symbole: Icons"),
    ("icons-settings", "03-neu-einstellung", "Bild 3 · NEU · ⚙ Allgemein → Symbole"),
]


def label(im, text, new, at_top=False):
    size = max(26, im.width // 36)
    f = ImageFont.truetype(FONT, size)
    d = ImageDraw.Draw(im)
    text = text.replace('⚙ ', '')                        # (DejaVu hat kein Emoji)
    l, t, r, b = d.textbbox((0, 0), text, font=f)
    pad = size // 2
    x = size // 2
    y = size // 2 if at_top else im.height - (b - t) - 2 * pad - size // 2
    d.rounded_rectangle((x, y, x + r - l + 2 * pad, y + b - t + 2 * pad), radius=size // 2,
                        fill=(46, 160, 87) if new else (205, 70, 60), outline=(255, 255, 255), width=3)
    d.text((x + pad - l, y + pad - t), text, font=f, fill=(255, 255, 255))
    return im


S, D = Path(sys.argv[1]), Path(sys.argv[2])
for src, dst, text in JOBS:
    im = Image.open(S / f"{src}.png").convert("RGB")
    label(im, text, "HEUTE" not in text, at_top=True)
    im.save(D / f"{dst}.jpg", quality=80, optimize=True)
    print(dst, im.size, (D / f"{dst}.jpg").stat().st_size // 1024, "KB")

# Bild 4: nah dran, links heute, rechts neu: der Kopf der Raumkarte (doppelt so groß) und darunter die Reiter-Leiste
a, n = Image.open(S / "emoji-card.png").convert("RGB"), Image.open(S / "icons-card.png").convert("RGB")
head = (1050, 112, 1390, 310)
bar = (0, 795, 1400, 860)
W = 1400
hw, hh, bh = 2 * (head[2] - head[0]), 2 * (head[3] - head[1]), bar[3] - bar[1]
out = Image.new("RGB", (W, 145 + hh + 30 + 2 * (34 + bh + 16) + 10), (24, 28, 36))
d = ImageDraw.Draw(out)
small = ImageFont.truetype(FONT, 24)
out.paste(a.crop(head).resize((hw, hh), Image.LANCZOS), (W // 2 - hw - 10, 145))
out.paste(n.crop(head).resize((hw, hh), Image.LANCZOS), (W // 2 + 10, 145))
d.text((W // 2 - hw - 10, 110), "HEUTE (Emojis)", font=small, fill=(240, 120, 110))
d.text((W // 2 + 10, 110), "NEU (Icons)", font=small, fill=(110, 210, 140))
y = 145 + hh + 30
for im, txt, col in ((a, "Leiste HEUTE (Emojis)", (240, 120, 110)), (n, "Leiste NEU (Icons)", (110, 210, 140))):
    d.text((12, y), txt, font=small, fill=col)
    out.paste(im.crop(bar), (0, y + 34))
    y += 34 + bh + 16
label(out, "Bild 4 · nah dran", True, at_top=True)
out.save(D / "04-nah-dran.jpg", quality=82, optimize=True)
print("04-nah-dran", out.size, (D / "04-nah-dran.jpg").stat().st_size // 1024, "KB")
