"""Beispielbilder docs/ideen-5.39 (2026-11-30): ein Standbild „so sähe das Video mit ✨ Neu aus“ für einige Anleitungs-Videos, mit
genau der Szene des Videos (seine prep aus tools/guide/clips_edit.py), dann die neue Leiste an und das Fenster / die Tür angeklickt.
Nur für die Beispielbilder, nicht für die echte Anleitung.
    python3 docs/ideen-5.39/v2_stills.py <ordner>          (schreibt <ordner>/<id>.v2.jpg, 960 × 540 wie die Vorschaubilder)
"""
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools" / "guide"))
import recorder  # noqa: E402
import clips_edit  # noqa: E402,F401  (fills recorder.CLIPS)
from PIL import Image  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

# Video: (das angeklickte Teil, der Abschnitt der neuen Leiste, der offen sein soll)
JOBS = {
    "window-setup": ("guideWin", "panes"),
    "window-tilt": ("guideWin", "contact"),
    "window-fixed": ("guideWin", "fixed"),
    "door-shutter": ("u7", "shutter"),
}

out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p, tempfile.TemporaryDirectory() as tmp:
    b = p.chromium.launch(args=recorder.ARGS)
    for cid, (part, sec) in JOBS.items():
        c = recorder.CLIPS[cid]
        r = recorder.Rec(b, c, "de", 1, tmp)
        pg = r.open()
        if c.prep:
            c.prep(r)
        pg.click("#uiSwitch [data-ui=v2]")
        pg.wait_for_timeout(700)
        xy = pg.evaluate(f"window.__fp.openingCenter('{part}')")
        pg.mouse.click(xy["x"], xy["y"])
        pg.wait_for_timeout(1500)
        pg.evaluate("""(s) => { const e = document.querySelector(`.v2Sec[data-sec=${s}]`); if (!e) return;
          if (!e.classList.contains('open')) e.querySelector(':scope > .hd').click();
          e.scrollIntoView({ block: 'start', behavior: 'instant' }); }""", sec)
        pg.wait_for_timeout(1200)
        png = Path(tmp) / f"{cid}.png"
        pg.screenshot(path=str(png))
        r.ctx.close()
        im = Image.open(png).convert("RGB").resize((960, 540), Image.LANCZOS)
        im.save(out / f"{cid}.v2.jpg", quality=82)
        print(cid, "ok")
    b.close()
