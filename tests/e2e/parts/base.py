"""The test house, built through the interface: every part works in it, so it always runs first.

First start (language, design, welcome card, example house), walls, doors and windows, a GLB model, devices with entities,
light ball and LED strip, the entity search, settings (language, design, units), live mode with a service call, reload,
the 2D editor, background image, placeholder block, stairs, rooms, door swing, floors (basement, roof, dormers), wall stop,
the library, pictures on walls and the whole-house view. The main page `pg` stays open: its console errors are checked at the end.
"""
fresh = api("api/settings")                     # a brand-new install, before anything below changes a setting
# --- first start: language follows the browser, dark design, welcome card on the empty house, default names
check("first start: the language follows the browser and the design is dark", fresh["language"] == "auto" and fresh["theme"] == "dark", (fresh["language"], fresh["theme"]))
pgF = b.new_page(viewport={"width": 1400, "height": 850}, extra_http_headers={"X-Remote-User-Name": "admin"}, welcome=True)
pgF.goto(BASE + "?debug=1&mode=edit"); pgF.wait_for_timeout(1800)
check("first start: the welcome card is shown on an empty house", pgF.locator("#welcome").is_visible())
check("first start: the interface is in the language of the browser (English)", "Draw walls" in pgF.inner_text("#welDraw") and pgF.get_attribute("html", "lang") == "en")
check("first start: the default floor name follows the language", pgF.evaluate("window.__fp.layout.floors[0].name") == "Ground floor", pgF.evaluate("window.__fp.layout.floors[0].name"))
check("first start: the design is dark", pgF.evaluate("document.documentElement.dataset.theme") == "dark")
pgF.click("#welDraw"); pgF.wait_for_timeout(500)
check("first start: 'Draw walls' closes the card and picks the wall tool", not pgF.locator("#welcome").is_visible() and pgF.evaluate("document.body.dataset.tool") == "wall")
pgF.wait_for_timeout(1700)
check("first start (5.25.0): 'Draw walls' opens 🧭 First steps, small in the corner while the wall tool draws", pgF.locator("#firstSteps.mini").is_visible()
      and "First steps" in pgF.inner_text("#firstSteps"))
pgF.close()
pgE = b.new_page(viewport={"width": 1400, "height": 850}, extra_http_headers={"X-Remote-User-Name": "admin"}, welcome=True)
pgE.goto(BASE + "?mode=edit"); pgE.wait_for_timeout(1500)
pgE.click("#welExample"); pgE.wait_for_timeout(2500)
hs = api_admin("api/houses")
check("first start: 'Try the example house' creates and opens it", any(h["name"] == "Example house" for h in hs) and not pgE.locator("#welcome").is_visible(), hs)
pgE.evaluate("fetch('api/houses').then(r => r.json()).then(l => Promise.all(l.filter(h => h.name === 'Example house').map(h => fetch('api/houses/' + h.id, {method: 'DELETE'}))))"); pgE.wait_for_timeout(500)
pgE.close()
set_setting("language", "de")               # the older checks were written for the German interface and the hologram design
set_setting("theme", "holo")
set_setting("placeSelect", False)           # ... and place several devices with single clicks
set_setting("roomLabels", False)            # ... and tap the devices' balls in live mode: the devices, not the room labels (#430, 26_look checks those)
pg = b.new_page(viewport={"width": 1400, "height": 850}, extra_http_headers={"X-Remote-User-Name": "admin"})
pg.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
pg.on("pageerror", lambda e: errors.append("PAGEERROR " + str(e)))
pg.goto(BASE + "?debug=1"); pg.wait_for_timeout(1500)

box = pg.locator("#view").bounding_box()
cx, cy = box["x"] + box["width"]/2, box["y"] + box["height"]/2
pg.evaluate("window.__fp.topDown()"); pg.wait_for_timeout(300)

# --- walls: a 6x4 m room (2 cm... snapped to 25 cm grid); scale: read from two clicks
pg.click("button[data-tool=wall]")
pts = [(-150,-100),(150,-100),(150,100),(-150,100),(-150,-100)]
for x, y in pts:
    pg.mouse.click(cx+x, cy+y); pg.wait_for_timeout(100)
pg.keyboard.press("Escape")
lay = pg.evaluate("window.__fp.layout")
walls = lay["floors"][0]["walls"]
check("4 walls drawn", len(walls) == 4, len(walls))

# --- openings: door on wall 0, window on wall 1
pg.click("button[data-tool=opening]")
s0 = pg.evaluate(f"window.__fp.screenOf('{walls[0]['id']}')")
pg.mouse.move(s0["x"], s0["y"]); pg.wait_for_timeout(150)
pg.mouse.click(s0["x"], s0["y"]); pg.wait_for_timeout(200)
pg.click("#openingPalette button[data-opening=window]")
s1 = pg.evaluate(f"window.__fp.screenOf('{walls[1]['id']}')")
pg.mouse.move(s1["x"], s1["y"]); pg.wait_for_timeout(150)
pg.mouse.click(s1["x"], s1["y"]); pg.wait_for_timeout(200)
walls = pg.evaluate("window.__fp.layout")["floors"][0]["walls"]
ops = [o for w in walls for o in w["openings"]]
check("door + window placed", sorted(o["type"] for o in ops) == ["door", "window"], ops)
# overlap must be rejected
pg.mouse.click(s1["x"], s1["y"]); pg.wait_for_timeout(150)
walls = pg.evaluate("window.__fp.layout")["floors"][0]["walls"]
check("overlapping window rejected", sum(len(w["openings"]) for w in walls) == 2)

# --- GLB upload and placement
pg.click("button[data-tool=device]")
pg.set_input_files("#modelFile", f"{S}/tri.glb"); pg.wait_for_timeout(800)
models = api("api/models")
check("GLB uploaded", [m["name"] for m in models if not m.get("builtin")] == ["tri"], [m["name"] for m in models if not m.get("builtin")])
pg.mouse.click(cx-80, cy+20); pg.wait_for_timeout(500)

# --- entity-linked devices
pg.click("#paletteGrid button:nth-child(1)")   # light
pg.select_option("#entitySelect", "light.wohnzimmer")
pg.mouse.click(cx-30, cy-20); pg.wait_for_timeout(300)
pg.click("#paletteGrid button:nth-child(4)")   # sensor
pg.select_option("#entitySelect", "sensor.temp")
pg.mouse.click(cx+40, cy-20); pg.wait_for_timeout(300)
devs = pg.evaluate("window.__fp.layout")["floors"][0]["devices"]
check("3 devices placed", len(devs) == 3, [d["type"] for d in devs])
check("custom model device type", any(d["type"] == "glb:tri" for d in devs))
check("entities bound", {d["entity"] for d in devs} == {"", "light.wohnzimmer", "sensor.temp"}, devs)

# --- light ball / LED strip devices
pg.click("button[data-tool=device]"); pg.select_option("#entitySelect", "")
pg.click('#paletteGrid button:has-text("Lichtkugel")'); pg.mouse.click(cx-120, cy-60); pg.wait_for_timeout(300)
pg.click('#paletteGrid button:has-text("LED-Streifen")'); pg.mouse.click(cx-120, cy+60); pg.wait_for_timeout(300)
types = [d["type"] for d in pg.evaluate("window.__fp.layout")["floors"][0]["devices"]]
check("light ball and LED strip placeable", "orb" in types and "strip" in types, types)

# --- searchable entity picker in the properties panel
pg.click("button[data-tool=select]"); pg.mouse.click(cx+40, cy-20); pg.wait_for_timeout(400)
pg.fill(".entPicker input", "temp"); pg.wait_for_timeout(200)
opts = pg.eval_on_selector_all(".entPicker .entItem", "els => els.map(e => e.dataset.id)")
check("entity search filters the list", "sensor.temp" in opts and "light.wohnzimmer" not in opts, opts)
pg.fill(".entPicker input", "wohnzimmer"); pg.keyboard.press("Enter"); pg.wait_for_timeout(300)
sel = pg.evaluate("window.__fp.layout")["floors"][0]["devices"]
check("Enter in search assigns first match", any(d["entity"] == "light.wohnzimmer" for d in sel) and not any(d["entity"] == "sensor.temp" for d in sel), [d["entity"] for d in sel])

# --- settings: English + light theme + imperial
pg.click("#settingsBtn"); pg.wait_for_timeout(200)
open_setting(pg, "#setWallHeight")
pg.fill("#setWallHeight", "2.2"); pg.press("#setWallHeight", "Tab"); pg.wait_for_timeout(400)
hs = {w["height"] for w in pg.evaluate("window.__fp.layout")["floors"][0]["walls"]}
check("wall height setting applies to existing walls", hs == {2.2}, hs)
open_setting(pg, "#setLanguage")
pg.select_option("#setLanguage", "en"); pg.select_option("#setTheme", "light"); pg.select_option("#setUnits", "imperial")
pg.wait_for_timeout(600)
check("language switched", pg.inner_text("button[data-tool=wall]") == "Wall", pg.inner_text("button[data-tool=wall]"))
check("theme switched", pg.evaluate("document.documentElement.dataset.theme") == "light")
check("temperature / humidity buttons stay visible in the light theme", pg.is_visible("#modeBar"))
pg.click("#settingsDialog menu button"); pg.wait_for_timeout(300)
for _ in range(25):                               # each choice saves on its own: on a slow machine the last save is still on its way (#660)
    st = api("api/settings")
    if st["language"] == "en" and st["theme"] == "light" and st["units"] == "imperial":
        break
    pg.wait_for_timeout(200)
check("settings persisted", st["language"] == "en" and st["theme"] == "light" and st["units"] == "imperial", st)

# --- live mode: tap light -> popup -> toggle
pg.click("#modeSwitch button[data-mode=live]"); pg.wait_for_timeout(500)
light = next(d for d in devs if d["entity"] == "light.wohnzimmer")
s = pg.evaluate(f"window.__fp.screenOf('{light['id']}')")
pg.mouse.click(s["x"], s["y"]); pg.wait_for_timeout(400)
check("live popup shows", pg.is_visible("#livePopup"))
check("popup has entity", "light.wohnzimmer" in pg.inner_text("#livePopup"), pg.inner_text("#livePopup"))
check("popup lists the scenes the light belongs to", pg.locator("#livePopup .sceneList button", has_text="Gaming").count() == 1, pg.inner_text("#livePopup"))
pg.click("#livePopup .actions button:nth-child(3)"); pg.wait_for_timeout(900)
check("service called", ["light", "toggle", "light.wohnzimmer"] in ha_calls(), ha_calls())
rid = pg.evaluate("""() => { const f = window.__fp.layout.floors.find(f => f.devices.some(d => d.entity === 'light.wohnzimmer')); const d = f.devices.find(d => d.entity === 'light.wohnzimmer');
  const r = { id: 'rp_test', name: 'Testraum', color: '#8a7f70', points: [[d.x - 3, d.z - 3], [d.x + 3, d.z - 3], [d.x + 3, d.z + 3], [d.x - 3, d.z + 3]] }; f.rooms.push(r); return r.id; }""")
pg.evaluate(f"window.__fp.openRoomPanel({rid!r})"); pg.wait_for_timeout(300)
nmore = pg.locator("#roomPanel .rp-more").count()
if nmore:
    pg.locator("#roomPanel .rp-more").first.click(); pg.wait_for_timeout(300)
check("room panel unfolds colours and scenes of a light", nmore > 0 and pg.locator("#roomPanel .rp-ctl .swatches").count() == 1, (rid, nmore))
pg.screenshot(path=f"{S}/live.png")

# --- persisted and reloadable
pg.wait_for_timeout(1800)
pg.goto(BASE + "?debug=1&mode=live"); pg.wait_for_timeout(1500)
lay = pg.evaluate("window.__fp.layout")["floors"][0]
check("layout survives reload", len(lay["walls"]) == 4 and len(lay["devices"]) == 5)
check("reload in live mode", pg.evaluate("document.body.classList.contains('live')"))
check("live mode shows only 3D (view toggles hidden)", pg.evaluate("document.body.classList.contains('viewlock')") and not pg.is_visible("#view2d") and not pg.is_visible("#viewSplit"))
api_set = pg.evaluate("fetch('api/settings').then(r=>r.json()).then(s=>fetch('api/settings',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({...s,userViews:{admin:'all'}})}).then(r=>r.status))")
pg.goto(BASE + "?debug=1&mode=live"); pg.wait_for_timeout(1500)
check("user with view 'all' can switch views in live mode", api_set == 200 and pg.is_visible("#view2d") and pg.is_visible("#viewSplit"), api_set)
users = pg.evaluate("fetch('api/users').then(r=>r.json())")
check("users endpoint answers for editors", isinstance(users, list), users)
pg.click("#modeSwitch button[data-mode=edit]"); pg.wait_for_timeout(300)
pg.click("#view3d"); pg.wait_for_timeout(600)
pg.screenshot(path=f"{S}/edit3d.png")
# --- 2D blueprint editor works on the same layout as the 3D view
pg2 = b.new_page(viewport={"width": 1400, "height": 850}, extra_http_headers={"X-Remote-User-Name": "admin"})
pg2.on("pageerror", lambda e: errors.append("PAGEERROR " + str(e)))
pg2.goto(BASE + "?debug=1&mode=edit"); pg2.wait_for_timeout(1500)
pg2.click("#view2d"); pg2.wait_for_timeout(500)
check("2D plan visible", pg2.is_visible("#plan2d") and pg2.evaluate("getComputedStyle(document.querySelector('#view')).visibility") == "hidden")
n0 = len(pg2.evaluate("window.__fp.layout.floors[0].walls"))
pg2.click("button[data-tool=wall]")
for (x, z) in [(-2, -2), (-2, 2)]:
    c = pg2.evaluate(f"window.__fp.plan().toClient({x},{z})"); pg2.mouse.click(*c); pg2.wait_for_timeout(100)
pg2.keyboard.press("Escape")
n1 = len(pg2.evaluate("window.__fp.layout.floors[0].walls"))
check("wall drawn in 2D", n1 == n0 + 1, (n0, n1))
pg2.click("#viewSplit"); pg2.wait_for_timeout(500)
check("split view shows both", pg2.is_visible("#plan2d") and pg2.evaluate("getComputedStyle(document.querySelector('#view')).visibility") == "visible")
# --- background image: upload, calibrate scale, move, opacity, remove
import struct, zlib
def png(w, h):
    raw = b"".join(b"\x00" + b"\x40\x80\xc0" * w for _ in range(h))
    chunk = lambda t, d: struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(raw)) + chunk(b"IEND", b"")
Path(f"{S}/bg.png").write_bytes(png(200, 100))
pg2.click("#bgPanel > summary"); pg2.wait_for_timeout(200)
pg2.set_input_files("#bgFile", f"{S}/bg.png")
try:                                                  # the upload, then the plan: on a slow runner more than the 900 ms waited before (#826)
    pg2.wait_for_function("window.__fp.layout.floors[0].bg && document.querySelectorAll('#plan2d image').length === 1", timeout=15000)
except Exception:
    pass
pg2.wait_for_timeout(300)
bg = pg2.evaluate("window.__fp.layout.floors[0].bg")
check("background image uploaded and stored on the floor", bg and bg["ar"] == 0.5 and bg["w"] == 12, bg)
check("background image is drawn in the 2D plan", pg2.locator("#plan2d image").count() == 1)
check("background file is served", bool(bg) and pg2.evaluate(f"fetch('api/backgrounds/{bg['img']}').then(r => r.headers.get('content-type'))") == "image/png")
pg2.once("dialog", lambda d: d.accept("13.1234"))   # units are imperial here: 13.1234 ft = 4 m
pg2.click("#bgCalib"); pg2.wait_for_timeout(200)
for (x, z) in [(0, 0), (2, 0)]:
    c = pg2.evaluate(f"window.__fp.plan().toClient({x},{z})"); pg2.mouse.click(*c); pg2.wait_for_timeout(150)
bg = pg2.evaluate("window.__fp.layout.floors[0].bg")
check("calibration scales the image (2 m clicked = 4 m real -> width x2)", abs(bg["w"] - 24) < 0.5, bg)
pg2.click("#bgMove"); pg2.wait_for_timeout(200)
x0 = bg["x"]
c = pg2.evaluate("window.__fp.plan().toClient(1,1)")
pg2.mouse.move(*c); pg2.mouse.down(); pg2.mouse.move(c[0] + 80, c[1] + 40, steps=5); pg2.mouse.up(); pg2.wait_for_timeout(200)
bg2 = pg2.evaluate("window.__fp.layout.floors[0].bg")
check("image can be dragged", bg2["x"] > x0 + 0.1, (x0, bg2["x"]))
b3 = pg2.evaluate("window.__fp.layout.floors[0].bg")
corner = pg2.evaluate(f"window.__fp.plan().toClient({b3['x']},{b3['z']})")          # top-left handle (the far corner is off screen)
far = lambda b: (b["x"] + b["w"], b["z"] + b["w"] * b["ar"])
pg2.mouse.move(*corner); pg2.mouse.down(); pg2.mouse.move(corner[0] + 60, corner[1] + 30, steps=6); pg2.mouse.up(); pg2.wait_for_timeout(250)
b4 = pg2.evaluate("window.__fp.layout.floors[0].bg")
check("image can be resized at a corner (opposite corner stays)", b4["w"] < b3["w"] - 0.1 and abs(far(b4)[0] - far(b3)[0]) < 0.02 and abs(far(b4)[1] - far(b3)[1]) < 0.02, (b3, b4))
pg2.keyboard.press("Escape")
pg2.fill("#bgOpacity", "0.8"); pg2.wait_for_timeout(300)
check("opacity changes", pg2.evaluate("window.__fp.layout.floors[0].bg.op") == 0.8)
pg2.wait_for_timeout(1800)
check("background persisted with the layout", api("api/layout")["floors"][0].get("bg", {}).get("img") == bg["img"])
pg2.click("#bgRemove"); pg2.wait_for_timeout(200)
check("background removed", pg2.evaluate("window.__fp.layout.floors[0].bg") is None and pg2.locator("#plan2d image").count() == 0)
pg2.wait_for_timeout(1800)
# --- placeholder block for the floor below (created automatically on the first floor)
fl0 = pg2.evaluate("window.__fp.layout.floors.length")
pg2.click("button[data-tool=block]"); pg2.wait_for_timeout(200)
corners = [(-2.5, -2), (2.5, -2), (2.5, 2), (-2.5, 2), (-2.5, -2)]
for (x, z) in corners:
    c = pg2.evaluate(f"window.__fp.plan().toClient({x},{z})"); pg2.mouse.click(*c); pg2.wait_for_timeout(120)
lay = pg2.evaluate("window.__fp.layout")
check("block: floor below created and holds the block", len(lay["floors"]) == fl0 + 1 and len(lay["floors"][0]["blocks"]) == 1 and lay["floors"][1]["walls"], (fl0, len(lay["floors"])))
check("block is drawn hatched in 2D and exists in 3D", pg2.locator('#plan2d polygon[fill="url(#hatch)"]').count() >= 1 and pg2.evaluate(f"window.__fp.has('{lay['floors'][0]['blocks'][0]['id']}')"))
# --- stairs: place, flip to 'comes from below' (opening in this floor), stairwell preset, delete, undo
pg2.click("button[data-tool=stairs]"); pg2.wait_for_timeout(200)
pg2.click("#stairTypes button[data-stair=U]")
c = pg2.evaluate("window.__fp.plan().toClient(0,0)"); pg2.mouse.click(*c); pg2.wait_for_timeout(300)
fl = pg2.evaluate("window.__fp.layout")["floors"][1]
check("U stair placed and selected", len(fl["stairs"]) == 1 and fl["stairs"][0]["type"] == "U" and pg2.evaluate(f"window.__fp.has('{fl['stairs'][0]['id']}')"), fl["stairs"])
pg2.select_option("#propsBody select >> nth=0", "down"); pg2.wait_for_timeout(300)
check("'comes from below' cuts an opening into this floor", pg2.evaluate("window.__fp.layout.floors[1].stairs[0].dir") == "down" and pg2.evaluate("window.__fp.holeCount(1)") == 1)
w0, r0 = len(fl["walls"]), len(fl["rooms"])
pg2.click("button[data-tool=stairs]"); pg2.click("#stairTypes button[data-stair=shaft]")
c = pg2.evaluate("window.__fp.plan().toClient(-1.5,-0.5)"); pg2.mouse.click(*c); pg2.wait_for_timeout(300)
fl = pg2.evaluate("window.__fp.layout")["floors"][1]
doors = sum(1 for w in fl["walls"] for o in w["openings"] if o["type"] == "door")
check("stairwell preset adds 4 walls, a room, a door and a stair", len(fl["walls"]) == w0 + 4 and len(fl["rooms"]) == r0 + 1 and len(fl["stairs"]) == 2 and doors >= 2, (len(fl["walls"]), w0, doors))
pg2.keyboard.press("Delete"); pg2.wait_for_timeout(200)
check("stair can be deleted", len(pg2.evaluate("window.__fp.layout.floors[1].stairs")) == 1)
pg2.keyboard.press("Control+z"); pg2.wait_for_timeout(200)
check("undo brings the stair back", len(pg2.evaluate("window.__fp.layout.floors[1].stairs")) == 2)
# --- rooms: double click on an edge adds a corner, double click on a corner removes it
pg2.click("button[data-tool=room]")
devs = pg2.evaluate("window.__fp.layout.floors[1].devices.map(d => [d.x, d.z])")
ox = next(o for o in (-2.4, -1.2, 0.0, 1.2, 2.4, 3.6) if all(abs(dx - (o + 0.6)) > 1.5 or abs(dz - 0.45) > 1.5 for dx, dz in devs))   # a spot without devices (a double click on a device toggles it)
sq = [(ox, 0.0), (ox + 1.2, 0.0), (ox + 1.2, 0.9), (ox, 0.9), (ox, 0.0)]
for (x, z) in sq:
    c = pg2.evaluate(f"window.__fp.plan().toClient({x},{z})"); pg2.mouse.click(*c); pg2.wait_for_timeout(100)
pg2.click("button[data-tool=select]")
rm = pg2.evaluate("window.__fp.layout.floors[1].rooms.at(-1)")
pa, pb = rm["points"][0], rm["points"][1]
mid = pg2.evaluate(f"window.__fp.plan().toClient({(pa[0] + pb[0]) / 2},{(pa[1] + pb[1]) / 2})")
pg2.mouse.dblclick(*mid); pg2.wait_for_timeout(250)
rm2 = pg2.evaluate("window.__fp.layout.floors[1].rooms.at(-1)")
check("double click on a room edge inserts a corner on that edge", len(rm2["points"]) == len(rm["points"]) + 1 and abs(rm2["points"][1][1] - pa[1]) < 0.02, (len(rm["points"]), len(rm2["points"]), rm["points"], rm2["points"], mid, pg2.evaluate("window.__fp.layout.floors[1].rooms.length")))
p1 = pg2.evaluate(f"window.__fp.plan().toClient({rm2['points'][1][0]},{rm2['points'][1][1]})")
pg2.mouse.dblclick(*p1); pg2.wait_for_timeout(250)
rm3 = pg2.evaluate("window.__fp.layout.floors[1].rooms.at(-1)")
check("double click on a corner removes it again", len(rm3["points"]) == len(rm["points"]), len(rm3["points"]))
# --- stair opening also cuts a room it only overlaps partly
pg2.click("button[data-tool=stairs]"); pg2.click("#stairTypes button[data-stair=straight]")
c = pg2.evaluate(f"window.__fp.plan().toClient({ox - 1.5},0.0)"); pg2.mouse.click(*c); pg2.wait_for_timeout(300)   # its opening reaches half into the new room
stid = pg2.evaluate("window.__fp.layout.floors[1].stairs.at(-1).id")
rid2 = pg2.evaluate("window.__fp.layout.floors[1].rooms.at(-1).id")
v_up = pg2.evaluate(f"window.__fp.roomArea('{rid2}')")
pg2.select_option("#propsBody select >> nth=0", "down"); pg2.wait_for_timeout(300)
v_down = pg2.evaluate(f"window.__fp.roomArea('{rid2}')")
check("stair opening cuts a room it overlaps only partly", v_up and v_down and 0 < v_down < v_up - 0.05, (v_up, v_down))
# --- stair size: width handle (drag) and length field (typed)
w0 = pg2.evaluate("window.__fp.layout.floors[1].stairs.at(-1).w")
hw = pg2.evaluate(f"window.__fp.stairHandle('{stid}','wid')")
hc = pg2.evaluate(f"window.__fp.plan().toClient({hw[0]},{hw[1]})")
pg2.mouse.move(*hc); pg2.mouse.down(); pg2.mouse.move(hc[0], hc[1] + 30, steps=5); pg2.mouse.up(); pg2.wait_for_timeout(250)
w1 = pg2.evaluate("window.__fp.layout.floors[1].stairs.at(-1).w")
check("stair width can be dragged at its side handle", w1 > w0 + 0.05, (w0, w1))
t1 = pg2.evaluate("window.__fp.layout.floors[1].stairs.at(-1).tread")
pg2.locator('#propsBody .prop:has(label:text-is("Length")) input').fill("30"); pg2.keyboard.press("Tab"); pg2.wait_for_timeout(250)
t2 = pg2.evaluate("window.__fp.layout.floors[1].stairs.at(-1).tread")
check("stair length can be typed", abs(t2 - t1) > 0.005, (t1, t2))
# --- door: reverse swing (other side of the wall), independent of flip
pg2.click("button[data-tool=select]")
pg2.fill("#objListBody .objfilter", "Door"); pg2.wait_for_timeout(150)
pg2.locator("#objListBody button.obj", has_text="Door").first.click(); pg2.wait_for_timeout(250)
pg2.fill("#objListBody .objfilter", ""); pg2.evaluate("document.activeElement.blur()")
pg2.check("#doorInv"); pg2.wait_for_timeout(250)
invs = pg2.evaluate("window.__fp.layout.floors[1].walls.flatMap(w => w.openings).filter(o => o.type === 'door').map(o => !!o.inv)")
check("door swing can be reversed", invs.count(True) == 1 and pg2.locator('#plan2d').is_visible(), invs)
# --- floors: basement below, move, roof, whole-house view, decoration
nf = pg2.evaluate("window.__fp.layout.floors.length")
pg2.evaluate("document.querySelector('#floorPanel').open = true")
pg2.once("dialog", lambda d: d.accept("Keller"))
pg2.click("#addBasement"); pg2.wait_for_timeout(300)
fl = pg2.evaluate("window.__fp.layout.floors.map(f => [f.name, f.kind])")
check("basement is inserted below all floors", len(fl) == nf + 1 and fl[0] == ["Keller", "basement"], fl)
e = pg2.evaluate("[window.__fp.elev(0), window.__fp.elev(1)]")
check("ground floor keeps its height 0, basement is below", e[0] < -2.5 and abs(e[1]) < 1e-6, e)
pg2.click("#floorUp"); pg2.wait_for_timeout(300)
fl2 = pg2.evaluate("window.__fp.layout.floors.map(f => f.kind)")
check("floor can be moved up", fl2[1] == "basement" and fl2[0] != "basement", fl2)
pg2.click("#floorDown"); pg2.wait_for_timeout(300)
check("floor can be moved down again", pg2.evaluate("window.__fp.layout.floors[0].kind") == "basement")
pg2.once("dialog", lambda d: d.accept("Dach"))
pg2.click("#addRoof"); pg2.wait_for_timeout(300)
check("roof is added as top floor", pg2.evaluate("window.__fp.layout.floors.at(-1).kind") == "roof" and pg2.locator("#roofType").is_visible())
pg2.select_option("#roofType", "hip"); pg2.wait_for_timeout(200)
check("roof shape can be chosen", pg2.evaluate("window.__fp.layout.floors.at(-1).roof.type") == "hip")
pg2.click("#roofAttic"); pg2.wait_for_timeout(300)
k1 = pg2.evaluate("window.__fp.layout.floors.at(-1).roof.knee"); kf = pg2.locator("#roofAtticHelp").count()
pg2.click("#roofAttic"); pg2.wait_for_timeout(300)
check("roof (#260): 'lived-in attic' sets a knee wall of 1 m, unticked it is gone", k1 == 1 and kf == 1 and pg2.evaluate("'knee' in window.__fp.layout.floors.at(-1).roof") is False, (k1, kf))
pg2.click("#roofAttic"); pg2.wait_for_timeout(300)
nb = pg2.locator("#roofBase option").count(); rh0 = pg2.locator("#roofRidgeH").count()
if rh0: pg2.fill("#roofRidgeH", "3"); pg2.press("#roofRidgeH", "Enter"); pg2.wait_for_timeout(400)
p3 = pg2.evaluate("window.__fp.layout.floors.at(-1).roof.pitch")
pg2.click("#roofAttic"); pg2.wait_for_timeout(300)
check("roof (#265): with a lived-in attic the floor it starts on can be chosen; the ridge height sets the pitch", nb >= 1 and rh0 == 1 and p3 != 35 and 5 <= p3 <= 70, (nb, rh0, p3))
pg2.click("#addDormer"); pg2.click("#addDormer"); pg2.wait_for_timeout(300)
dm = pg2.evaluate("window.__fp.layout.floors.at(-1).roof.dormers")
check("roof: dormers can be added (one per slope)", len(dm) == 2 and dm[0]["side"] != dm[1]["side"] and pg2.locator(".dormerCard").count() == 2, dm)
pg2.locator(".dormerCard button").first.click(); pg2.wait_for_timeout(300)
check("roof: a dormer can be removed", len(pg2.evaluate("window.__fp.layout.floors.at(-1).roof.dormers")) == 1)
pg2.click("#addDormer"); pg2.select_option("#roofType", "flat"); pg2.wait_for_timeout(300)
check("roof: a flat roof has no dormers (hint instead of cards)", pg2.locator(".dormerCard").count() == 0 and pg2.locator("#addDormer").count() == 0)
pg2.select_option("#roofType", "hip"); pg2.wait_for_timeout(200)
check("roof (#669): back from the flat roof to a hip roof the dormers come back", pg2.locator(".dormerCard").count() == 2,
      pg2.evaluate("window.__fp.layout.floors.at(-1).roof.dormers"))
for _ in range(2):                                           # the test house goes on without dormers, as before
    pg2.locator(".dormerCard button:has-text('×')").first.click(); pg2.wait_for_timeout(200)
rb = pg2.evaluate("(() => { const n = window.__fp.layout.floors.length - 1; return [window.__fp.floorIdx() === n, window.__fp.bounds(), window.__fp.roofBox(n)]; })()")
check("the camera frames the roof, not a corner of the plan", rb[0] and rb[2] and abs(rb[1]["cx"] - (rb[2]["x0"] + rb[2]["x1"]) / 2) < 0.01 and abs(rb[1]["cz"] - (rb[2]["z0"] + rb[2]["z1"]) / 2) < 0.01, rb)
g = pg2.evaluate("window.__fp.layout.floors[1].devices.length")
pg2.evaluate("""() => { const f = window.__fp.layout.floors[1];
  f.devices.push({id:'t1',type:'tree',x:-6,z:-6,y:0,rot:0,scale:1,name:'Baum',entity:''},{id:'p1',type:'pool',x:-9,z:2,y:0,rot:0,scale:1,name:'Pool',entity:''},{id:'l1',type:'lawn',x:-8,z:-2,y:0,rot:0,scale:1,name:'Rasen',entity:''}); }""")
pg2.evaluate("""() => { const f = window.__fp.layout.floors[1]; ['panel_tri','panel_hex','panel_sq','panel_bar'].forEach((t, i) => f.devices.push({id:'n'+i,type:t,x:-4+i*0.4,z:-4,y:1.4,rot:0,scale:1,name:'Nano',entity:'light.wohnzimmer'})); }""")
pg2.evaluate("() => { const d = window.__fp.layout.floors[1].devices.find(v => v.id === 'n0'); d.tiltZ = 60; d.tiltX = 20; d.mirror = true; }")
pg2.click("#floorRail [data-floor=\"1\"]"); pg2.wait_for_timeout(300)
oi = pg2.evaluate("window.__fp.objInfo('n0')")
check("device can be tilted on other axes and mirrored", oi and abs(oi["rz"] - 1.047) < 0.01 and abs(oi["rx"] - 0.349) < 0.01 and oi["sx"] < 0, oi)
# --- wall stop: a device cannot be pushed through a wall (unless the option is off)
pg2.evaluate("() => { const f = window.__fp.layout.floors[1]; f.walls.push({id:'wstop',a:[-20,-5],b:[-20,5],thickness:0.2,height:2.6,openings:[]}); f.devices.push({id:'ws1',type:'plant',x:-19,z:0,y:0,rot:0,scale:1,name:'P',entity:''}); }")
r1 = pg2.evaluate("window.__fp.moveDevice('ws1', -21, 0)")
r2 = pg2.evaluate("window.__fp.moveDevice('ws1', -19.5, 1)")
check("device stops at a wall", r1 == [-19, 0] and r2 == [-19.5, 1], (r1, r2))
r4 = pg2.evaluate("window.__fp.moveDevice('ws1', -19.7, 2)")
check("device slides along the wall instead of freezing", r4 == [-19.5, 2] or r4 == [-19, 2], r4)
pg2.evaluate("window.__fp.moveDevice('ws1', -19, 0)")
pg2.evaluate("window.__fp.layout.floors[1].devices.find(v => v.id === 'ws1').locked = true")
rl = pg2.evaluate("window.__fp.moveDevice('ws1', -19, 3)")
check("locked device cannot be moved", rl == [-19, 2] or rl == [-19, 0], rl)
pg2.evaluate("delete window.__fp.layout.floors[1].devices.find(v => v.id === 'ws1').locked")
pg2.evaluate("window.__fp.moveDevice('ws1', -19, 0)")
pg2.evaluate("window.__fp.setWallStop(false)")
r3 = pg2.evaluate("window.__fp.moveDevice('ws1', -21, 0)")
pg2.evaluate("window.__fp.setWallStop(true)")
check("wall stop can be switched off", r3 == [-21, 0], r3)
pg2.evaluate("() => { const d = window.__fp.layout.floors[1].devices.find(v => v.id === 'ws1'); d.sx = 2; d.sy = 0.5; window.__fp.rebuild(); }"); pg2.wait_for_timeout(400)
oi = pg2.evaluate("window.__fp.objInfo('ws1')")
check("device can be stretched independently per axis", oi and abs(oi["sx"] - 2) < 0.01, oi)
pg2.evaluate("() => { const d = window.__fp.layout.floors[1].devices.find(v => v.id === 'ws1'); delete d.sx; delete d.sy; window.__fp.rebuild(); }")
# --- library: previews, search, categories; door/window styles; pictures on walls
pg2.click("button[data-tool=device]"); pg2.wait_for_timeout(500)
nthumb = pg2.locator("#paletteGrid button.dev img").count()
check("library shows previews for the furniture", nthumb >= 70, nthumb)
pg2.fill("#paletteSearch", "stove"); pg2.wait_for_timeout(200)
check("library search finds the stove", pg2.locator("#paletteGrid button.dev").count() == 1, pg2.locator("#paletteGrid button.dev").count())
pg2.fill("#paletteSearch", "fernseher"); pg2.wait_for_timeout(200)
check("library search finds a TV by its everyday name (incl. wall TV)", pg2.locator("#paletteGrid button.dev").count() >= 2, pg2.locator("#paletteGrid button.dev").count())
pg2.fill("#paletteSearch", "")
pg2.locator("#paletteCats button", has_text="Bath").click(); pg2.wait_for_timeout(200)
nb = pg2.locator("#paletteGrid button.dev").count()
check("library category filters", 5 <= nb <= 16, nb)       # the bathroom: 7 own pieces, 3 in Scandinavian style, 5 LED mirrors
pg2.locator("#paletteCats button", has_text="All").click()
pg2.click("button[data-tool=select]")
check("15 door and window presets (4.72.0: „Bodentief, unten fest“, #679)", pg2.locator("#openingPalette button").count() == 15)
pg2.evaluate("""() => { const f = window.__fp.layout.floors[1], w = f.walls.find(v => v.id === 'wstop');
  [['door','double',1.6,2.05,0,-3],['door','sliding',1.8,2.1,0,-1],['door','open',1.0,2.05,0,1],['window','triple',2.4,1.2,0.9,3.2]].forEach(([type,style,width,height,sill,pos], i) => w.openings.push({id:'op'+i,type,style,width,height,sill,pos:pos+5}));
  f.devices.push({id:'pic1',type:'picture',x:-19.5,z:0,y:1.5,rot:0,scale:1,name:'Bild',entity:'',w:0.8,ar:0.75}); }""")
up = pg2.evaluate("""async () => { const c = document.createElement('canvas'); c.width = 40; c.height = 30; const x = c.getContext('2d'); x.fillStyle = '#2a7'; x.fillRect(0,0,40,30);
  const blob = await new Promise(r => c.toBlob(r, 'image/png')); const fd = new FormData(); fd.append('file', blob, 'pic.png');
  const r = await fetch('api/backgrounds', {method:'POST', body: fd}); return r.ok ? (await r.json()).name : r.status; }""")
check("picture image can be uploaded", isinstance(up, str), up)
pg2.evaluate(f"() => {{ const d = window.__fp.layout.floors[1].devices.find(v => v.id === 'pic1'); d.img = '{up}'; d.ar = 0.75; }}")
pg2.click("#floorRail [data-floor=\"1\"]"); pg2.wait_for_timeout(800)
sn = pg2.evaluate("window.__fp.snapPicture('pic1')")
check("picture snaps flat onto the wall and faces the room", abs(sn[0] + 19.88) < 0.02 and abs(sn[2] - 90) < 1, sn)
st_img = pg2.evaluate(f"fetch('api/backgrounds/{up}').then(r => r.status)")
check("picture image is served", st_img == 200, st_img)
check("garden objects are kept", pg2.evaluate("window.__fp.layout.floors[1].devices.length") == g + 9)
pg2.click("#floorRail .railHouse"); pg2.wait_for_timeout(400)
check("whole-house view switches on", pg2.evaluate("window.__fp.houseMode()") is True)
pg2.click("#floorRail [data-floor=\"1\"]"); pg2.wait_for_timeout(300)
check("clicking a floor leaves the whole-house view", pg2.evaluate("window.__fp.houseMode()") is False)
pg2.evaluate("window.__fp.setHouseMode(true)"); pg2.wait_for_timeout(1200)
pg2.screenshot(path=f"{S}/house.png")
pg2.evaluate("window.__fp.setHouseMode(false)")
pg2.wait_for_timeout(1800)
pg2.screenshot(path=f"{S}/stairs.png")
pg2.close()
