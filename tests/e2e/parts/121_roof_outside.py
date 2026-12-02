"""5.41.5 (#858, rhiermei: „Seit dem Update von 5.38.0 auf 5.41.4 fehlt bei unserem Balkon die Betonbrüstung“): with the roof on a knee
wall the walls under it are cut at its slopes (#260). The main roof counted everywhere, as if its slope went on down beyond the eave, and
cut the low walls of a balcony beside the house (a railing of 0.9 m) down to nothing. Now a roof cuts only over its box with the overhang.
Checked in the picture: the pixels where the railing stands change when it is hidden (it is drawn); those of a house wall above the slope
do not (it is still cut there).
"""
import io
from PIL import Image, ImageChops

saved_ro = api_admin("api/layout")                  # put back at the end
set0_ro = api("api/settings")
set_setting("theme", "dark"); set_setting("language", "de"); set_setting("units", "metric")
def put_ro(body):
    urllib.request.urlopen(urllib.request.Request(BASE + "api/layout", data=json.dumps(body).encode(), method="PUT",
                                                  headers={"Content-Type": "application/json", "X-Remote-User-Name": "admin"})).read()
W_ro = lambda i, a, c, h=2.6, t=0.3: {"id": i, "a": a, "b": c, "thickness": t, "height": h, "openings": []}
fl_ro = lambda fid, name, kind, walls, rooms, **more: {"id": fid, "name": name, "kind": kind, "walls": walls, "rooms": rooms, "devices": [], "blocks": [], "holes": [], "stairs": [], **more}
house_ro = [W_ro("roh1", [1.64, 0], [9.64, 0]), W_ro("roh2", [9.64, 0], [9.64, 8]), W_ro("roh3", [9.64, 8], [1.64, 8]), W_ro("roh4", [1.64, 8], [1.64, 0])]
rail_ro = [W_ro("rob1", [0, 2], [0, 5], 0.9, 0.2), W_ro("rob2", [0, 2], [1.64, 2], 0.9, 0.2), W_ro("rob3", [0, 5], [1.64, 5], 0.9, 0.2)]
# as at rhiermei's: a gable roof with its ridge along z, its size set by hand to the house, the balcony at x 0 … 1.64 beside it
put_ro({"version": 1, "floors": [
    fl_ro("roEG", "Erdgeschoss", "floor", house_ro + rail_ro, [{"id": "ro_w", "name": "Wohnen", "points": [[1.64, 0], [9.64, 0], [9.64, 8], [1.64, 8]]},
                                                              {"id": "ro_b", "name": "Balkon", "points": [[0, 2], [1.64, 2], [1.64, 5], [0, 5]]}]),
    fl_ro("roDach", "Dach", "roof", [], [], roof={"type": "gable", "pitch": 40, "overhang": 0.4, "ridge": "z", "knee": 1.0,
                                                  "box": {"x0": 1.64, "x1": 9.64, "z0": 0, "z1": 8}})]})
pgR = b.new_page(viewport={"width": 1300, "height": 900}, extra_http_headers={"X-Remote-User-Name": "admin"})
errs_ro = []
pgR.on("pageerror", lambda e: errs_ro.append("PAGEERROR " + str(e)))
pgR.goto(BASE + "?debug=1&mode=edit"); pgR.wait_for_function("window.__fp && window.__fp.ready()", timeout=60000); pgR.wait_for_timeout(1200)
pgR.evaluate("() => { const fp = window.__fp; Object.assign(fp.settings(), { cutaway: false, seeThrough: false }); fp.switchFloor(0); fp.rebuild(); }")
pgR.wait_for_timeout(1500)
cut_ro = pgR.evaluate("() => ['rob1', 'rob2', 'rob3', 'roh4'].map((id) => window.__fp.roofCut(id))")
check("roof outside (#858): the walls of the ground floor are cut at the roof on its knee wall, the railing's too", all(n > 0 for n in cut_ro), cut_ro)

def middle_ro():
    """the middle of the 3D view (where the camera looks), as a picture"""
    r = pgR.locator("#view").bounding_box()
    cx, cy = r["x"] + r["width"] / 2, r["y"] + r["height"] / 2
    return Image.open(io.BytesIO(pgR.screenshot(clip={"x": cx - 20, "y": cy - 20, "width": 40, "height": 40}))).convert("RGB")
def drawn_ro(wid, cam):
    """how much of the middle of the view changes when wall wid is hidden (0: it is not drawn there)"""
    pgR.evaluate(f"() => window.__fp.camAt({cam})"); pgR.wait_for_timeout(1200)
    a = middle_ro()
    pgR.evaluate(f"() => {{ window.__fp.scene.traverse((o) => {{ if (o.userData?.id === '{wid}') o.visible = false; }}); window.__fp.frame(); }}"); pgR.wait_for_timeout(1200)
    c = middle_ro()
    pgR.evaluate(f"() => {{ window.__fp.scene.traverse((o) => {{ if (o.userData?.id === '{wid}') o.visible = true; }}); window.__fp.frame(); }}"); pgR.wait_for_timeout(600)
    d = ImageChops.difference(a, c).convert("L")
    return sum(1 for v in d.tobytes() if v > 12) / (d.width * d.height)

rail_px = drawn_ro("rob1", "-4, 1.6, 3.5, 0, 3.5, 0.45")      # the railing's outer wall, 1.64 m in front of the house (the eave 1.24 m)
check("roof outside (#858): the railing beside the house is drawn (before, the slope going on beyond the eave cut it away)", rail_px > 0.2, rail_px)
house_px = drawn_ro("roh4", "-3, 2.6, 6.5, 1.64, 6.5, 2.2")     # the house wall under the eave, 2.2 m up: above the slope (about 1.3 m there)
check("… the wall of the house is still cut above the slope", house_px < 0.02, house_px)
check("roof outside: no error on the page", not errs_ro, errs_ro)
pgR.close()
put_ro(saved_ro)
for k in ("theme", "language", "units"):
    set_setting(k, set0_ro.get(k, ""))
