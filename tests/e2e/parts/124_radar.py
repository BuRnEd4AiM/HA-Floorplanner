"""A radar presence sensor with X / Y readings (LD2450): the first X entity finds the other five by name, a figure stands where each
person is and walks along, gone at 0 / 0; the cone only in the editor, the 2D plan shows the people as dots, the room counts as occupied,
one row in the offline list when the sensor is gone. Also in the new panel („✨ Neu“).
"""
saved_rd, st_rd = api_admin("api/layout"), api("api/settings")
set_setting("language", "de"); set_setting("units", "metric")
def put_rd(lay):
    urllib.request.urlopen(urllib.request.Request(BASE + "api/layout", data=json.dumps(lay).encode(), method="PUT",
                                                  headers={"Content-Type": "application/json", "X-Remote-User-Name": "admin"})).read()
def radar_rd(*targets):
    """the mock's six sensors: (x, y) in mm per target; a word instead of a pair = that state for all"""
    out = {}
    for n in (1, 2, 3):
        xy = targets[n - 1] if n <= len(targets) else (0, 0)
        for k, v in zip("xy", (xy, xy) if isinstance(xy, str) else xy):
            out[f"sensor.rd_target_{n}_{k}"] = {"state": str(v), "attributes": {"friendly_name": f"Radar Ziel {n} {k.upper()}", "unit_of_measurement": "mm", "device_class": "distance"}}
    urllib.request.urlopen(urllib.request.Request(HA + "/_extra", data=json.dumps(out).encode(), method="POST", headers={"Content-Type": "application/json"})).read()
def walk_rd(*targets):
    """they move while the page is open: Home Assistant tells it (radar_rd only changes what the mock answers)"""
    for n in (1, 2, 3):
        xy = targets[n - 1] if n <= len(targets) else (0, 0)
        for k, v in zip("xy", (xy, xy) if isinstance(xy, str) else xy):
            urllib.request.urlopen(HA + f"/_set?e=sensor.rd_target_{n}_{k}&s={v}").read()
lay_rd = json.loads(json.dumps(saved_rd))
lay_rd["floors"][0].setdefault("rooms", []).append({"id": "rd_r", "name": "Radarraum", "color": "#777777", "points": [[90, 90], [96, 90], [96, 96], [90, 96]]})
lay_rd["floors"][0].setdefault("devices", []).append({"id": "rd", "type": "radar", "x": 90, "z": 93, "y": 1.5, "rot": 90, "scale": 1, "name": "Radar"})
put_rd(lay_rd); radar_rd((500, 2000))
own_rd = []
pgD = b.new_page(viewport={"width": 1440, "height": 1000}, extra_http_headers={"X-Remote-User-Name": "admin"})
pgD.on("pageerror", lambda e: own_rd.append("PAGEERROR " + str(e)))
def open_rd(query):
    pgD.goto(BASE + "?debug=1&mode=edit" + query); pgD.wait_for_function("window.__fp && window.__fp.ready()", timeout=60000)
    pgD.evaluate("window.__fp.switchFloor(0)"); pgD.wait_for_function("window.__fp.states()['sensor.rd_target_1_x']", timeout=15000)
    pgD.evaluate("window.__fp.select('device', 'rd')"); pgD.wait_for_timeout(500)
dev_rd = lambda: next(d for d in pgD.evaluate("window.__fp.layout.floors[0].devices") if d["id"] == "rd")
places_rd = lambda: pgD.evaluate("window.__fp.radarPlaces('rd')")
def at_rd(*want):
    """the figures stand at these places (they glide there)"""
    try:
        pgD.wait_for_function("""(want) => { const p = window.__fp.radarPlaces('rd'); return p.length === want.length && p.every(([x, z], i) => Math.hypot(x - want[i][0], z - want[i][1]) < 0.03); }""",
                              arg=[list(w) for w in want], timeout=20000)
        return True
    except Exception:  # noqa: BLE001 - the check says where they are instead
        return False

open_rd("")
check("radar: without entities nobody is drawn, the panel asks for target 1 only", places_rd() == [] and pgD.locator("#radarX1").count() == 1 and pgD.locator("#radarX2").count() == 0)
pgD.click("#radarX1 input[type=search]"); pgD.fill("#radarX1 input[type=search]", "Ziel 1 X"); pgD.wait_for_timeout(400)
pgD.click("#radarX1 .entItem[data-id='sensor.rd_target_1_x']"); pgD.wait_for_timeout(500)
check("radar: „Ziel 1: X“ finds the other five entities by name", dev_rd().get("targets") == [{"x": f"sensor.rd_target_{n}_x", "y": f"sensor.rd_target_{n}_y"} for n in (1, 2, 3)]
      and pgD.locator("#radarY3").count() == 1, dev_rd())
check("radar: targets 2 and 3 are folded away, a tap shows them; no „Spiegeln“ beside „Links und rechts tauschen“", pgD.is_visible("#radarY1") and not pgD.is_visible("#radarX2") and pgD.locator("#devMirror").count() == 0)
pgD.click("#radarMore summary")
check("radar: … and then they are there", pgD.is_visible("#radarX2") and pgD.is_visible("#radarY3"))
pgD.click("#radarMore summary")
# at (90, 93) looking along +x: 2 m ahead is x 92, its side 0.5 m is z 92.5
check("radar: a figure stands where the person is", at_rd((92, 92.5)), places_rd())
check("radar: the cone of what it sees shows in the editor", pgD.evaluate("window.__fp.coneShown('rd')"))
pgD.locator("#radarSwap").check(); pgD.wait_for_timeout(300)
check("radar: „Links und rechts tauschen“ puts it on the other side", at_rd((92, 93.5)) and dev_rd().get("radarSwap") is True, places_rd())
pgD.locator("#radarSwap").uncheck()
pgD.click("#view2d"); pgD.wait_for_timeout(600)
check("radar: a dot in the 2D plan", pgD.locator(".radarDot[data-id=rd]").count() == 1)
pgD.click("#view3d"); pgD.wait_for_timeout(400)

pgD.click("#modeSwitch [data-mode=live]"); pgD.wait_for_timeout(800)
pgD.evaluate("window.__fp.switchFloor(0)"); pgD.wait_for_timeout(500)
check("radar: no cone in the live mode, the figure stays", not pgD.evaluate("window.__fp.coneShown('rd')") and at_rd((92, 92.5)), places_rd())
walk_rd((0, 4000), (-1000, 1000))
check("radar: live, the figure walks along and a second person gets their own", at_rd((94, 93), (91, 94)), places_rd())
walk_rd((80, 4050), (-1000, 1000))
pgD.wait_for_function("window.__fp.states()['sensor.rd_target_1_y'].state === '4050'", timeout=20000); pgD.wait_for_timeout(1000)
check("radar: live, trembling by a few cm does not move the figure", at_rd((94, 93), (91, 94)), places_rd())
tile_rd = "#roomTiles [data-room=rd_r]"
check("radar: the room counts as occupied", pgD.locator(tile_rd).count() == 1 and "👤" in pgD.inner_text(tile_rd), pgD.locator(tile_rd).count())
walk_rd("unknown", "unknown")
pgD.wait_for_function("window.__fp.states()['sensor.rd_target_2_y'].state === 'unknown'", timeout=20000); pgD.wait_for_timeout(1500)
check("radar: live, lost for a moment: the figures stay", at_rd((94, 93), (91, 94)), places_rd())
walk_rd((0, 4000), "unknown"); pgD.wait_for_timeout(6000)
check("radar: … who is seen again stays, who is not goes after 5 seconds", at_rd((94, 93)), places_rd())
walk_rd((0, 0))
check("radar: 0 / 0 is nobody", at_rd(), places_rd())
pgD.wait_for_timeout(500)
check("radar: … and the room is empty again", "👤" not in pgD.inner_text(tile_rd))
walk_rd("unknown", "unknown", "unknown")
pgD.wait_for_function("window.__fp.states()['sensor.rd_target_3_y'].state === 'unknown'", timeout=20000); pgD.wait_for_timeout(500)
check("radar: „unknown“ (ESPHome, an empty room) is nobody, not offline", places_rd() == [] and not [x for x in pgD.evaluate("window.__fp.offline()") if x["id"] == "rd"])
walk_rd("unavailable", "unavailable", "unavailable")
pgD.wait_for_function("window.__fp.offline().some((x) => x.id === 'rd')", timeout=20000)
check("radar: gone = one row in the offline list, nobody drawn", len([x for x in pgD.evaluate("window.__fp.offline()") if x["id"] == "rd"]) == 1 and places_rd() == [])

radar_rd((500, 2000)); open_rd("&ui=2")
check("radar / ✨ Neu: the entities are in the section 🔗, the cone and the sides under ⚙️", pgD.evaluate("document.body.classList.contains('uiV2')")
      and pgD.locator(".v2Sec[data-sec=entity] #radarX1").count() == 1 and pgD.locator(".v2Sec[data-sec=special] #radarSwap").count() == 1)
pgD.fill("#v2Search", "tauschen"); pgD.wait_for_timeout(600)
check("radar / ✨ Neu: „🔍 Einstellung suchen“ finds „Links und rechts tauschen“", pgD.is_visible("#radarSwap") and "Treffer" in pgD.inner_text("#v2SearchRes"), pgD.inner_text("#v2SearchRes"))
pgD.fill("#v2Search", "Ziel 3"); pgD.wait_for_timeout(600)
check("radar / ✨ Neu: the search unfolds targets 2 and 3", pgD.is_visible("#radarX3"), pgD.inner_text("#v2SearchRes"))
pgD.fill("#v2Search", "")
pgD.evaluate("localStorage.removeItem('fp.ui'); localStorage.removeItem('fp.ui.open')")   # the next parts get the classic panel
check("radar: no errors on the page", not own_rd, own_rd[:5])
pgD.close()
urllib.request.urlopen(urllib.request.Request(HA + "/_extra", data=b"{}", method="POST", headers={"Content-Type": "application/json"})).read()
put_rd(saved_rd)
set_setting("language", st_rd.get("language", "de")); set_setting("units", st_rd.get("units", "metric"))
