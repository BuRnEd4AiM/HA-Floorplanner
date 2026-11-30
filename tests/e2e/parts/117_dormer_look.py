"""5.38.0 (#823, rhiermei: „Hauptdach mit roten Ziegeln, die Gauben komplett mit Blech verkleidet“): the dormers' roofs with their own colour
and cover, for all dormers (roof editor, „Farbe & Deckung“) and for one dormer („Auf dem Dach“); their front and cheeks like the facade or
sheet metal; also in ✨ Neu.
"""
saved_dl = api_admin("api/layout")                  # put back at the end
set0_dl = api("api/settings")
set_setting("theme", "dark"); set_setting("language", "de"); set_setting("units", "metric")   # the hologram has no patterns
set_setting("facade", ""); set_setting("windowFrames", "white")
def put_dl(body):
    urllib.request.urlopen(urllib.request.Request(BASE + "api/layout", data=json.dumps(body).encode(), method="PUT",
                                                  headers={"Content-Type": "application/json", "X-Remote-User-Name": "admin"})).read()
W_dl = lambda i, a, c: {"id": f"dl_w{i}", "a": a, "b": c, "thickness": 0.3, "height": 2.6, "openings": []}
put_dl({"version": 1, "floors": [
    {"id": "dlEG", "name": "EG", "kind": "floor", "devices": [], "blocks": [], "holes": [], "stairs": [],
     "rooms": [{"id": "dl_r", "name": "Wohnen", "points": [[0, 0], [10, 0], [10, 8], [0, 8]]}],
     "walls": [W_dl(1, [0, 0], [10, 0]), W_dl(2, [10, 0], [10, 8]), W_dl(3, [10, 8], [0, 8]), W_dl(4, [0, 8], [0, 0])]},
    {"id": "dlDach", "name": "Dach", "kind": "roof", "walls": [], "rooms": [], "devices": [], "blocks": [], "stairs": [],
     "roof": {"type": "gable", "pitch": 40, "overhang": 0.4, "ridge": "x", "cover": "tiles",
              "dormers": [{"id": "dm1", "type": "shed", "side": 0, "pos": 0.5, "w": 6, "eave": 0.8},
                          {"id": "dm2", "type": "flat", "side": 1, "pos": 0.5, "w": 5, "eave": 0.8}]}}]})
pgD = b.new_page(viewport={"width": 1500, "height": 950}, extra_http_headers={"X-Remote-User-Name": "admin"})
errs_dl = []
pgD.on("pageerror", lambda e: errs_dl.append("PAGEERROR " + str(e)))
pgD.goto(BASE + "?debug=1&mode=edit"); pgD.wait_for_function("window.__fp && window.__fp.ready()", timeout=60000); pgD.wait_for_timeout(1200)
R_dl = lambda js: pgD.evaluate(f"(() => {{ const r = window.__fp.layout.floors[1].roof; return {js}; }})()")
# the materials of the dormers ({ 'wall0': {color, map, metal}, 'roof1': … }) and of the main slopes
MATS_DL = """() => { const out = {}; window.__fp.scene.traverse((o) => { const u = o.userData || {}; if (u.roofPart !== 'main' || !o.material || u.gableWall) return;
  const k = u.dormerPart ? u.dormerPart + u.dormerIdx : 'slope'; if (!out[k]) out[k] = { color: u.hex || '#' + o.material.color.getHexString(), finish: u.finish || null,
  map: !!o.material.map, metal: o.material.metalness || 0, uv: !!o.geometry.attributes.uv }; }); return out; }"""
pgD.evaluate("window.__fp.switchFloor(1)"); pgD.wait_for_timeout(900)
m0 = pgD.evaluate(MATS_DL)
check("dormer look (#823): nothing set: the dormers' roofs dark red tiles like the house, their walls like the facade (white frames: #d9d4cc)",
      m0.get("roof0", {}).get("color") == "#8f3b2f" and m0["roof0"]["finish"] == "roof.tiles" and m0.get("wall0", {}).get("color") == "#d9d4cc"
      and not m0["wall0"]["finish"] and m0.get("slope", {}).get("map"), m0)

# --- all dormers: „Farbe & Deckung“ in the roof editor
pgD.evaluate("window.__fp.select('roof', 'dlDach:roof')"); pgD.wait_for_selector("#roofEd", timeout=5000)
pgD.click(".roofEd .v2Sec[data-sec=look] > .hd"); pgD.wait_for_timeout(300)
check("roof editor: under „Farbe & Deckung“ the dormers: a tick for their own colour and „Wangen & Front der Gauben“",
      pgD.locator("#re-dormerLookOwn").count() == 1 and pgD.locator("#re-dormerCheeks").count() == 1 and "Gauben" in pgD.inner_text(".roofEd .v2Sec[data-sec=look] .bd"), None)
pgD.click("#re-dormerLookOwn"); pgD.wait_for_timeout(900)
check("the tick: the dormers start as they look now (tiles, the darker colour not stored)", R_dl("r.dormerLook") == {"cover": "tiles"}, R_dl("r.dormerLook"))
pgD.click("#re-dormerLookSwatches [data-key=zinc]"); pgD.wait_for_timeout(900)
pgD.select_option("#re-dormerCover", "metal"); pgD.wait_for_timeout(1200)
m1 = pgD.evaluate(MATS_DL)
check("all dormers zinc grey standing seam, the house keeps its red tiles",
      R_dl("r.dormerLook") == {"color": "#9aa1a8", "cover": "metal"} and all(m1.get(f"roof{i}", {}).get("color") == "#9aa1a8" and m1[f"roof{i}"]["finish"] == "roof.metal"
      and m1[f"roof{i}"]["metal"] > 0.2 for i in (0, 1)) and R_dl("r.color === undefined && r.cover === 'tiles'") and m1["slope"]["map"], [R_dl("r.dormerLook"), m1])
pgD.select_option("#re-dormerCheeks", "metal"); pgD.wait_for_timeout(1200)
m2 = pgD.evaluate(MATS_DL)
check("cheeks and front sheet metal: in the dormers' zinc grey, with seams (texture coordinates)",
      R_dl("r.dormerCheeks") == "metal" and all(m2.get(f"wall{i}", {}).get("color") == "#9aa1a8" and m2[f"wall{i}"]["finish"] == "roof.metal" and m2[f"wall{i}"]["uv"] and m2[f"wall{i}"]["metal"] > 0.05 for i in (0, 1)), m2)
check("the section's line names the dormers („Gauben: Zinkgrau Blech …, Blech“)", "Gauben: Zinkgrau" in pgD.inner_text(".roofEd .v2Sec[data-sec=look] .sum"),
      pgD.inner_text(".roofEd .v2Sec[data-sec=look] .sum"))
pgD.click("#re-dormerCheekSwatches [data-key=anthracite]"); pgD.wait_for_timeout(1000)
check("the metal's own colour: anthracite", R_dl("r.dormerCheekColor") == "#3a3e43" and pgD.evaluate(MATS_DL)["wall1"]["color"] == "#3a3e43", R_dl("r.dormerCheekColor"))

# --- one dormer: „Auf dem Dach“
pgD.click("#roofTabs [data-tab=top]"); pgD.wait_for_timeout(500)
pgD.click(".rfPartBox[data-part=dormer][data-i='0'] .rfPart"); pgD.wait_for_timeout(500)
box0 = ".rfPartBox[data-part=dormer][data-i='0']"
check("„Auf dem Dach“, the first dormer: its own tick and „Wangen & Front“ (like all dormers: sheet metal)", pgD.locator(f"{box0} .dormerOwn").count() == 1
      and "Wie alle Gauben (Blech)" in pgD.inner_text(f"{box0} .dormerCheeksSel"), pgD.inner_text(box0))
pgD.select_option(f"{box0} .dormerCheeksSel", "facade"); pgD.wait_for_timeout(1200)
m3 = pgD.evaluate(MATS_DL)
check("the first dormer like the facade, the second stays anthracite metal", R_dl("r.dormers[0].cheeks") == "facade"
      and m3["wall0"]["color"] == "#d9d4cc" and not m3["wall0"]["finish"] and m3["wall1"]["color"] == "#3a3e43", m3)
pgD.click(f"{box0} .dormerOwn"); pgD.wait_for_timeout(900)
pgD.click(f"{box0} #re-dormerLook0Swatches [data-key=copper]"); pgD.wait_for_timeout(1000)
m4 = pgD.evaluate(MATS_DL)
check("its own roof: copper (the zinc of all dormers' cover kept), the other one stays zinc", R_dl("r.dormers[0].look") == {"color": "#b0673c", "cover": "metal"}
      and m4["roof0"]["color"] == "#b0673c" and m4["roof1"]["color"] == "#9aa1a8", [R_dl("r.dormers[0].look"), m4])
check("its line in the list shows 🎨", "🎨" in pgD.inner_text(f"{box0} .rfPart"), pgD.inner_text(f"{box0} .rfPart"))
fills_dl = pgD.evaluate("[...document.querySelectorAll('#roofMap [data-part=dormer] rect')].map((e) => e.getAttribute('fill'))")
check("the roof seen from above: the dormers in their own colours (copper, zinc grey)", fills_dl[:2] == ["#b0673c", "#9aa1a8"], fills_dl)

# --- like the facade: its colour and finish (as the gable walls)
pgD.wait_for_timeout(2500)                          # saved
set_setting("facade", "plaster")
pgD.goto(BASE + "?debug=1&mode=edit"); pgD.wait_for_function("window.__fp && window.__fp.ready()", timeout=60000); pgD.wait_for_timeout(1200)
pgD.evaluate("window.__fp.switchFloor(1)"); pgD.wait_for_timeout(900)
m5 = pgD.evaluate(MATS_DL)
check("kept over a reload; with a plaster facade the first dormer's walls are plaster too (a texture), the metal stays",
      R_dl("r.dormers[0].look.color") == "#b0673c" and m5["wall0"]["finish"] == "plaster" and m5["wall0"]["uv"] and m5["wall1"]["color"] == "#3a3e43", m5)

# --- ✨ Neu: the same editor
pgD.goto(BASE + "?debug=1&mode=edit&ui=2"); pgD.wait_for_function("window.__fp && window.__fp.ready()", timeout=60000); pgD.wait_for_timeout(1000)
pgD.evaluate("window.__fp.switchFloor(1)"); pgD.wait_for_timeout(500)
pgD.evaluate("window.__fp.select('roof', 'dlDach:roof')"); pgD.wait_for_selector("#roofEd", timeout=10000)
if not pgD.is_visible("#re-dormerLookOwn"):
    pgD.click("#roofTabs [data-tab=form]"); pgD.wait_for_timeout(300)
    if not pgD.is_visible("#re-dormerLookOwn"):
        pgD.click(".roofEd .v2Sec[data-sec=look] > .hd"); pgD.wait_for_timeout(300)
check("✨ Neu: the roof editor has the dormers' fields under „Farbe & Deckung“, the tick on",
      pgD.is_visible("#re-dormerLookOwn") and pgD.is_checked("#re-dormerLookOwn") and pgD.is_visible("#re-dormerCheeks"), None)
pgD.click("#roofTabs [data-tab=top]"); pgD.wait_for_timeout(400)
pgD.click(".rfPartBox[data-part=dormer][data-i='1'] .rfPart"); pgD.wait_for_timeout(400)
check("✨ Neu: the second dormer's card has its own fields", pgD.is_visible(".rfPartBox[data-part=dormer][data-i='1'] .dormerOwn")
      and pgD.is_visible(".rfPartBox[data-part=dormer][data-i='1'] .dormerCheeksSel"), None)
check("dormer look: no error on the page", not errs_dl, errs_dl)
pgD.evaluate("localStorage.removeItem('fp.ui'); localStorage.removeItem('fp.ui.open')")   # the next parts get the classic panel
pgD.close()
put_dl(saved_dl)
for k in ("theme", "language", "units", "facade", "windowFrames"):
    set_setting(k, set0_dl.get(k, ""))
