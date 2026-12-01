"""5.40.0 (#786, Mario: „es gibt noch eine Betondecke über dem Dachgeschoß, aber nur auf der einen Seite … sodass der hintere Teil offen
bleibt“): a room on the roof floor (the loft) is the ceiling over the storey below where it is drawn; with the roof on a knee wall that
ceiling (and the room's floor) stuck out of the roof. Now both are cut where they meet the slopes, like the walls under the roof (#260);
a line in the room's panel says so, also in ✨ Neu.
"""
saved_lc = api_admin("api/layout")                  # put back at the end
set0_lc = api("api/settings")
set_setting("theme", "dark"); set_setting("language", "de"); set_setting("units", "metric")
def put_lc(body):
    urllib.request.urlopen(urllib.request.Request(BASE + "api/layout", data=json.dumps(body).encode(), method="PUT",
                                                  headers={"Content-Type": "application/json", "X-Remote-User-Name": "admin"})).read()
W_lc = lambda p, i, a, c: {"id": f"{p}{i}", "a": a, "b": c, "thickness": 0.3, "height": 2.6, "openings": []}
ring_lc = lambda p: [W_lc(p, 1, [0, 0], [6, 0]), W_lc(p, 2, [6, 0], [6, 11]), W_lc(p, 3, [6, 11], [0, 11]), W_lc(p, 4, [0, 11], [0, 0])]
fl_lc = lambda fid, name, kind, walls, rooms, **more: {"id": fid, "name": name, "kind": kind, "walls": walls, "rooms": rooms, "devices": [], "blocks": [], "holes": [], "stairs": [], **more}
put_lc({"version": 1, "floors": [
    fl_lc("lcEG", "Erdgeschoss", "floor", ring_lc("lce"), [{"id": "lc_e", "name": "Wohnen", "points": [[0, 0], [6, 0], [6, 11], [0, 11]]}]),
    fl_lc("lcDG", "Dachgeschoss", "floor", ring_lc("lcd"), [{"id": "lc_d", "name": "Büro", "points": [[0, 0], [6, 0], [6, 11], [0, 11]]}]),
    # the loft: a concrete ceiling over the front part, 1 m on both sides beside the stairwell, the back open
    fl_lc("lcDach", "Dachstuhl", "roof", [], [{"id": "lc_spk", "name": "Speicher", "points": [[0, 0], [6, 0], [6, 6], [4.5, 6], [4.5, 9], [3.5, 9], [3.5, 6],
                                                                                         [2.5, 6], [2.5, 9], [1.5, 9], [1.5, 6], [0, 6]]}],
          roof={"type": "gable", "pitch": 40, "overhang": 0.4, "ridge": "x", "knee": 1.0})]})
pgL = b.new_page(viewport={"width": 1500, "height": 950}, extra_http_headers={"X-Remote-User-Name": "admin"})
errs_lc = []
pgL.on("pageerror", lambda e: errs_lc.append("PAGEERROR " + str(e)))
pgL.goto(BASE + "?debug=1&mode=edit"); pgL.wait_for_function("window.__fp && window.__fp.ready()", timeout=60000); pgL.wait_for_timeout(1200)
CUTS_LC = """() => { const out = { slabs: [], rooms: {} }; window.__fp.scene.traverse((o) => { if (!o.material) return;
  const n = Math.max(0, ...[].concat(o.material).map((m) => m.userData.attic || 0));
  if (o.userData?.slab) { o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld); out.slabs.push([+bb.max.y.toFixed(2), n]); }
  if (o.userData?.kind === 'room') out.rooms[o.userData.id] = n; }); out.slabs.sort((a, b) => a[0] - b[0]); return out; }"""
pgL.evaluate("Object.assign(window.__fp.settings(), { houseFloors: 'stacked' }); window.__fp.setHouseMode(true)"); pgL.wait_for_timeout(1500)
c_lc = pgL.evaluate(CUTS_LC)
top_lc = c_lc["slabs"][-1] if c_lc["slabs"] else [0, 0]
check("loft (#786): the whole house has the ceiling over the Dachgeschoss where the Speicher is drawn, cut at the slopes", len(c_lc["slabs"]) >= 2 and top_lc[1] > 0, c_lc)
check("… the other ceilings are not cut (they lie under the knee wall)", all(n == 0 for _, n in c_lc["slabs"][:-1]), c_lc["slabs"])
check("… the Speicher's floor is cut at the slopes too, the rooms below are not", c_lc["rooms"].get("lc_spk", 0) > 0 and c_lc["rooms"].get("lc_d", 1) == 0
      and c_lc["rooms"].get("lc_e", 1) == 0, c_lc["rooms"])
set_setting("theme", "holo")                         # the hologram draws the floor with a shader of its own (roomlight.js)
pgL.reload(); pgL.wait_for_function("window.__fp && window.__fp.ready()", timeout=60000); pgL.wait_for_timeout(1200)
pgL.evaluate("Object.assign(window.__fp.settings(), { houseFloors: 'stacked' }); window.__fp.setHouseMode(true)"); pgL.wait_for_timeout(1500)
h_lc = pgL.evaluate(CUTS_LC)
check("… also in the hologram design (its own floor shader)", h_lc["rooms"].get("lc_spk", 0) > 0 and (h_lc["slabs"] or [[0, 0]])[-1][1] > 0, h_lc)
set_setting("theme", "dark")
pgL.reload(); pgL.wait_for_function("window.__fp && window.__fp.ready()", timeout=60000); pgL.wait_for_timeout(1200)

# the line in the room's panel
pgL.evaluate("window.__fp.switchFloor(2)"); pgL.wait_for_timeout(800)
pgL.evaluate("window.__fp.select('room', 'lc_spk')"); pgL.wait_for_timeout(700)
check("loft: the Speicher's panel says it is the ceiling over the storey below, cut at the slopes", pgL.is_visible("#loftCeilingHint")
      and "Decke" in pgL.inner_text("#loftCeilingHint") and "Dachschrägen" in pgL.inner_text("#loftCeilingHint"), pgL.inner_text("#propsBody")[:300])
pgL.evaluate("window.__fp.switchFloor(1)"); pgL.wait_for_timeout(800)
pgL.evaluate("window.__fp.select('room', 'lc_d')"); pgL.wait_for_timeout(700)
check("… a room of the Dachgeschoss has no such line", pgL.locator("#loftCeilingHint").count() == 0)
# ✨ Neu: the line in the tab „Allgemein“, and „🔍 Einstellung suchen“ finds it
pgL.goto(BASE + "?debug=1&mode=edit&ui=2"); pgL.wait_for_function("window.__fp && window.__fp.ready()", timeout=60000); pgL.wait_for_timeout(1000)
pgL.evaluate("window.__fp.switchFloor(2)"); pgL.wait_for_timeout(800)
pgL.evaluate("window.__fp.select('room', 'lc_spk')"); pgL.wait_for_timeout(800)
check("✨ Neu: the line is in the Speicher's first tab", pgL.is_visible("#v2RoomTabs") and pgL.is_visible("#loftCeilingHint"), pgL.inner_text("#propsBody")[:300])
pgL.click("#v2RoomTabs [data-tab=walls]"); pgL.wait_for_timeout(300)
pgL.fill("#v2Search", "Dachschrägen"); pgL.wait_for_timeout(600)
check("✨ Neu: „🔍 Einstellung suchen“ finds it from another tab", pgL.is_visible("#loftCeilingHint") and "Treffer" in pgL.inner_text("#v2SearchRes"), pgL.inner_text("#v2SearchRes"))
pgL.fill("#v2Search", ""); pgL.wait_for_timeout(300)
check("loft: no error on the page", not errs_lc, errs_lc)
pgL.evaluate("localStorage.removeItem('fp.ui'); localStorage.removeItem('fp.ui.open')")   # the next parts get the classic panel
pgL.close()
put_lc(saved_lc)
for k in ("theme", "language", "units"):
    set_setting(k, set0_lc.get(k, ""))
