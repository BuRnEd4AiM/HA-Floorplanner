#!/usr/bin/env python3
"""The video guide: a short video for every feature, filmed automatically in the demo, and a page to search them.

Record (needs the demo: cd demo && npm ci && node build.mjs; pip install playwright pillow; ffmpeg):
  python3 tools/make_guide.py --list                      the clips (id, group, title)
  python3 tools/make_guide.py lights rooms                record these clips (German) into /tmp/guide-videos
  python3 tools/make_guide.py --lang de,en --out DIR      record every clip in both languages into DIR/<lang>/
  python3 tools/make_guide.py --shard 2/6 ...             only every 6th clip, starting with the 2nd (CI runs 6 at once per language)
  python3 tools/make_guide.py --slow 1 lights             a quick try (choppier video: the page is filmed in real time)
Build the page (GitHub Pages, workflow "Video guide" and "Demo"):
  python3 tools/make_guide.py --site _site/guide --videos DIR
      writes DIR's videos, guide.json (titles, steps, search words of every clip that has a video) and index.html there
      (page.html with the search, search.js; more search words and words with the same meaning: tools/guide/tags.py).

A clip is a function in tools/guide/clips_*.py (see tools/guide/README.md): it says what happens (r.say), moves and clicks
(r.click, r.drag, r.type ...). Every new feature of the add-on gets a clip there (.claude/CLAUDE.md).
"""
import argparse
import datetime
import importlib
import json
import os
import re
import shutil
import sys
import tempfile
import time
import traceback
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools" / "guide"))

import recorder  # noqa: E402  (after the path above)

PAGE = ROOT / "tools" / "guide" / "page.html"
SEARCH = ROOT / "tools" / "guide" / "search.js"     # the search of the page, put into index.html (one file, works without internet)
EXTS = (".mp4", ".jpg", ".prev.mp4", ".small.mp4")     # the files of a clip: the video, its picture, the preview, the copy for the add-on
LANGS = ("de", "en")

# the groups of the page, in this order
CATS = [
    {"id": "start", "de": "Erste Schritte", "en": "First steps", "icon": "🧭"},
    {"id": "live", "de": "Bedienen", "en": "Control", "icon": "💡"},
    {"id": "pages", "de": "Seiten", "en": "Pages", "icon": "🗂️"},
    {"id": "edit", "de": "Plan zeichnen", "en": "Drawing the plan", "icon": "✏️"},
    {"id": "dash", "de": "Seiten gestalten", "en": "Designing pages", "icon": "🧩"},
    {"id": "settings", "de": "Einstellungen", "en": "Settings", "icon": "⚙️"},
    {"id": "phone", "de": "Handy und Tablet", "en": "Phone and tablet", "icon": "📱"},
]


def load_clips():
    for f in sorted((ROOT / "tools" / "guide").glob("clips_*.py")):
        importlib.import_module(f.stem)
    cats = [c["id"] for c in CATS]
    for c in recorder.CLIPS.values():
        assert c.cat in cats, f"clip {c.id}: unknown group {c.cat}"
        assert re.fullmatch(r"[a-z0-9-]+", c.id), f"clip {c.id}: only a-z, 0-9 and - in an id"
        for k in ("title", "desc"):
            assert set(getattr(c, k)) == set(LANGS), f"clip {c.id}: {k} needs {LANGS}"
    return recorder.CLIPS


def load_features():
    """every feature of the add-on and its clips (tools/guide/features.py)"""
    import features
    return features.F


def load_tags():
    """more search words for every clip and the words with the same meaning (tools/guide/tags.py)"""
    import tags
    return tags.TAGS, tags.SYN


def search_meta(clips=None):
    """what the search knows of every clip besides its title and description: its search words (keys, tags.py) and the names of
    the features it shows (features.py), in both languages"""
    clips = clips or load_clips()
    tg, _ = load_tags()
    feats = load_features()
    return {c.id: {"tags": tg.get(c.id, {"de": "", "en": ""}),
                   "feat": {lang: [x[lang] for x in feats if c.id in x["clips"]] for lang in LANGS}} for c in clips.values()}


def page_html():
    """index.html of the site: page.html with the search (search.js) in it"""
    page = PAGE.read_text()
    assert page.count("<!-- search.js -->") == 1, "page.html needs the line <!-- search.js --> where the search goes"
    return page.replace("<!-- search.js -->", "<script>\n" + SEARCH.read_text() + "</script>")


def version():
    m = re.search(r'^version:\s*"?([\d.]+)', (ROOT / "floorplan3d" / "config.yaml").read_text(), re.M)
    return m.group(1) if m else "?"


def uis_of(c, ui="auto"):
    """the panels clip c is filmed with: "auto": „Klassisch“, and „✨ Neu“ too when the clip says both (5.41.0); "classic" or "v2": only
    that one ("v2" only for a clip with both)"""
    if ui == "classic":
        return ["classic"]
    if ui == "v2":
        return ["v2"] if c.both else []
    return ["classic", "v2"] if c.both else ["classic"]


def record_all(ids, langs, out, slow, keep_going, ui="auto"):
    from playwright.sync_api import sync_playwright
    from compose import make_video
    clips = load_clips()
    if not recorder.DEMO.exists():
        sys.exit(f"{recorder.DEMO} is missing: cd demo && npm ci && node build.mjs")
    failed = []
    chrome = os.environ.get("CHROME") or ("/opt/pw-browsers/chromium" if Path("/opt/pw-browsers/chromium").exists() else None)
    with sync_playwright() as p, tempfile.TemporaryDirectory() as tmp:
        b = p.chromium.launch(**({"executable_path": chrome} if chrome else {}), args=recorder.ARGS)
        for lang in langs:
            d = Path(out) / lang
            d.mkdir(parents=True, exist_ok=True)
            for cid, u in [(cid, u) for cid in ids for u in uis_of(clips[cid], ui)]:
                c, name = clips[cid], cid if u == "classic" else f"{cid}.v2"     # the video with „✨ Neu“: <id>.v2.*
                t = time.time()
                print(f"[{lang}] {name} …", flush=True)
                try:
                    res = recorder.record(b, c, lang, slow, tmp, u)
                    dur = make_video(res, d / f"{name}.mp4", d / f"{name}.jpg", d / f"{name}.prev.mp4", d / f"{name}.small.mp4")
                    info = {"id": cid, "lang": lang, "steps": res["steps"], "duration": dur, "version": version(),
                            "date": datetime.date.today().isoformat(), "slow": slow, "panel": res.get("panel"), "ui": u}
                    (d / f"{name}.json").write_text(json.dumps(info, ensure_ascii=False, indent=1) + "\n")
                    mb = (d / f"{name}.mp4").stat().st_size / 1e6
                    print(f"[{lang}] {name}: {dur:.1f} s video, {mb:.1f} MB, {len(res['frames'])} screen pictures, {time.time() - t:.0f} s", flush=True)
                except Exception:
                    traceback.print_exc()
                    failed.append(f"{lang}/{name}")
                    if not keep_going:
                        break
                    try:  # the browser can be gone after a bad clip: a new one for the next
                        b.close()
                    except Exception:
                        pass
                    b = p.chromium.launch(**({"executable_path": chrome} if chrome else {}), args=recorder.ARGS)
        b.close()
    if failed:
        print("FAILED: " + " ".join(failed))
    return failed


def build_site(site, videos):
    """the page of the guide with every clip that has a video (in at least one language)"""
    clips = load_clips()
    site, videos = Path(site), Path(videos) if videos else None
    site.mkdir(parents=True, exist_ok=True)
    items = []
    more = search_meta(clips)
    for c in sorted(clips.values(), key=lambda c: ([x["id"] for x in CATS].index(c.cat), c.order)):
        it = {**c.meta(), **more[c.id], "v": {}, "v2": {}}
        for lang in LANGS:
            # "v": the video (with the panel it was filmed with); "v2": the same with „✨ Neu“ (<id>.v2.*, 5.39.0) when the main one
            # shows the classic panel (docs/ideen-5.39). The page picks the one of the viewer's panel.
            for key, name in (("v", c.id), ("v2", f"{c.id}.v2")):
                j = videos / lang / f"{name}.json" if videos else None
                if not (j and j.exists() and (videos / lang / f"{name}.mp4").exists()) or (key == "v2" and lang not in it["v"]):
                    continue
                info = json.loads(j.read_text())
                small = videos / lang / f"{name}.small.mp4"
                it[key][lang] = {"steps": info["steps"], "duration": info["duration"], "version": info.get("version"), "date": info.get("date"),
                                 "kb": round(small.stat().st_size / 1024) if small.exists() else 0, "panel": info.get("panel")}
                (site / lang).mkdir(exist_ok=True)
                for ext in EXTS:
                    src = videos / lang / f"{name}{ext}"
                    if src.exists() and src.resolve() != (site / lang / f"{name}{ext}").resolve():
                        shutil.copyfile(src, site / lang / f"{name}{ext}")
        if not it["v2"]:
            del it["v2"]
        if it["v"]:
            items.append(it)
    have = {it["id"] for it in items}
    feats = [{"id": x["id"], "group": x["group"], "de": x["de"], "en": x["en"], "clips": [c for c in x["clips"] if c in have], "why": x["why"]}
             for x in load_features()]
    data = {"cats": CATS, "clips": items, "features": feats, "syn": load_tags()[1],
            "built": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="minutes"), "version": version()}
    (site / "guide.json").write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")))
    (site / "index.html").write_text(page_html())
    print(f"{site}: {len(items)} of {len(clips)} clips have a video")
    return data


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("clips", nargs="*", help="clip ids (none: all)")
    ap.add_argument("--lang", default="de", help="de, en or de,en")
    ap.add_argument("--out", default="/tmp/guide-videos")
    ap.add_argument("--slow", type=float, default=float(os.environ.get("GUIDE_SLOW", 2)))
    ap.add_argument("--shard", help="i/n: only every n-th clip, starting with the i-th (1-based)")
    ap.add_argument("--keep-going", action="store_true", help="go on after a clip that failed")
    ap.add_argument("--ui", default="auto", choices=["auto", "classic", "v2"],
                    help="the edit panel: auto (classic, and ✨ Neu too for a clip with both=True), classic or v2 only")
    ap.add_argument("--list", action="store_true")
    ap.add_argument("--site")
    ap.add_argument("--videos")
    a = ap.parse_args()
    if a.site:
        build_site(a.site, a.videos)
        return
    clips = load_clips()
    if a.list:
        for c in clips.values():
            print(f"{c.id:22} {c.cat:9} {c.title['de']}")
        return
    ids = a.clips or list(clips)
    bad = [i for i in ids if i not in clips]
    if bad:
        sys.exit("unknown clips: " + " ".join(bad))
    if a.shard:
        i, n = map(int, a.shard.split("/"))
        ids = ids[i - 1::n]
    failed = record_all(ids, [x for x in a.lang.split(",") if x], a.out, a.slow, a.keep_going or len(ids) > 1, a.ui)
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
