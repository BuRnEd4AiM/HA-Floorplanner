"""5.41.1 (the owner, 2026-11-30: two plots side by side, the second 40 cm higher and a lawn as well; on it the second house on a plateau of
its own, the garages beside it on the raised lawn): a plateau drawn over a smaller one lies under it whichever was drawn first (the house
goes up with its own plateau, the garage with the raised lawn), the lawn and the slabs no longer show through the floors of the rooms on
them, the smaller plateau lies on top in the 2D plan too, and „＋ Außentreppe“ at the front door starts on the raised lawn; also in ✨ Neu.
"""
saved_sp = api_admin("api/layout")                  # put back at the end
set0_sp = api("api/settings")
set_setting("language", "de"); set_setting("units", "metric")
def put_sp(body):
    urllib.request.urlopen(urllib.request.Request(BASE + "api/layout", data=json.dumps(body).encode(), method="PUT",
                                                  headers={"Content-Type": "application/json", "X-Remote-User-Name": "admin"})).read()
def box_sp(p, x0, z0, x1, z1, door=False):
    W = lambda i, a, c, ops: {"id": f"{p}{i}", "a": a, "b": c, "thickness": 0.2, "height": 2.6, "openings": ops}
    front = [{"id": f"{p}d", "type": "door", "name": "Haustür", "pos": (x1 - x0) / 2, "width": 1.0, "height": 2.05, "sill": 0}] if door else []
    return [W(1, [x0, z0], [x1, z0], front), W(2, [x1, z0], [x1, z1], []), W(3, [x1, z1], [x0, z1], []), W(4, [x0, z1], [x0, z0], [])]
rect_sp = lambda x0, z0, x1, z1: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]
# the plateau of house 2 drawn first, the raised lawn of plot 2 after it (it used to cover the plateau of the house)
lay_sp = {"version": 1, "buildings": [{"id": "spB1", "name": "Haus 1"}, {"id": "spB2", "name": "Haus 2"}],
        "plot": {"areas": [{"id": "spHouse", "name": "Plateau Haus 2", "surface": "slabs", "points": rect_sp(11.8, 3.8, 20.2, 12.2), "rise": 0.7, "edge": "wall", "wall": "stone"},
                           {"id": "spPlot", "name": "Grundstück 2", "surface": "lawn", "points": rect_sp(10, -6, 30, 20), "rise": 0.4, "edge": "wall", "wall": "concrete"}]},
        "floors": [{"id": "spEG", "name": "EG", "kind": "floor", "devices": [], "blocks": [], "holes": [], "stairs": [],
                    "rooms": [{"id": "spH1", "name": "Haus 1", "points": rect_sp(0, 4, 8, 12), "building": "spB1"},
                              {"id": "spH2", "name": "Haus 2", "points": rect_sp(12, 4, 20, 12), "building": "spB2"},
                              {"id": "spG", "name": "Garage", "points": rect_sp(21, 4, 27, 10), "building": "spB2"}],
                    "walls": box_sp("spa", 0, 4, 8, 12, True) + box_sp("spb", 12, 4, 20, 12, True) + box_sp("spc", 21, 4, 27, 10)}]}
put_sp(lay_sp)
errs_sp = []
pgS = b.new_page(viewport={"width": 1400, "height": 900}, extra_http_headers={"X-Remote-User-Name": "admin"})
pgS.on("pageerror", lambda e: errs_sp.append(str(e)))
pgS.goto(BASE + "?debug=1&mode=edit"); pgS.wait_for_function("window.__fp && window.__fp.ready()", timeout=60000); pgS.wait_for_timeout(1200)
ys_sp = lambda pg: pg.evaluate("""(() => { const o = {}; window.__fp.scene.traverse((m) => { if (m.userData && m.userData.kind === 'room' && !(m.userData.id in o)) {
  o[m.userData.id] = Math.round(m.getWorldPosition(m.position.clone()).y * 100) / 100; } }); return o; })()""")
y_sp = ys_sp(pgS)
check("two plots: house 1 on the lawn, house 2 on its own plateau (70 cm), the garage on the raised lawn (40 cm), though the raised lawn was drawn last",
      y_sp.get("spH1") == 0.01 and y_sp.get("spH2") == 0.71 and y_sp.get("spG") == 0.41, y_sp)
# the areas have a hole under the floors of the rooms: neither the raised lawn nor the slabs of the house plateau lie in a room
covers_sp = """([id, x, z]) => { let hit = null; window.__fp.scene.traverse((m) => { if (hit !== null || !m.isMesh || !m.userData || m.userData.yard !== id) return;
  const p = m.geometry.attributes.position, ix = m.geometry.index, n = ix ? ix.count : p.count, at = (k) => (ix ? ix.getX(k) : k);
  const s = (ax, az, bx, bz, cx, cz) => (ax - cx) * (bz - cz) - (bx - cx) * (az - cz);
  hit = false;
  for (let t = 0; t < n; t += 3) {
    const a = at(t), b2 = at(t + 1), c = at(t + 2), ax = p.getX(a), az = p.getZ(a), bx = p.getX(b2), bz = p.getZ(b2), cx = p.getX(c), cz = p.getZ(c);
    const d1 = s(x, z, ax, az, bx, bz), d2 = s(x, z, bx, bz, cx, cz), d3 = s(x, z, cx, cz, ax, az);
    if (!((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))) { hit = true; break; }
  } }); return hit; }"""
cv_sp = {k: pgS.evaluate(covers_sp, v) for k, v in {"lawnGarage": ["spPlot", 24, 7], "lawnHouse": ["spPlot", 16, 8], "lawnGarden": ["spPlot", 25, 16],
                                                     "slabsHouse": ["spHouse", 16, 8], "slabsLip": ["spHouse", 16, 3.9]}.items()}
check("two plots: the raised lawn and the slabs of the house plateau have a hole under the rooms (they showed through the floors), not beside them",
      cv_sp == {"lawnGarage": False, "lawnHouse": False, "lawnGarden": True, "slabsHouse": False, "slabsLip": True}, cv_sp)
# the 2D plan: the plateau of the house lies over the raised lawn (it can be tapped)
pgS.click("#view2d"); pgS.wait_for_timeout(900)
order_sp = pgS.evaluate("[...document.querySelectorAll('[data-yard]')].map((e) => e.dataset.yard).filter((v, i, a) => a.indexOf(v) === i)")
check("two plots: in the 2D plan the plateau of the house is drawn over the raised lawn", "spHouse" in order_sp and "spPlot" in order_sp
      and order_sp.index("spHouse") > order_sp.index("spPlot"), order_sp)
pgS.click("#view3d"); pgS.wait_for_timeout(500)
pgS.click("button[data-tool=plot]"); pgS.wait_for_timeout(600)
# „＋ Außentreppe“ at the front door of house 2: from the raised lawn up, 30 cm, standing on it
def steps_sp(pg, label):
    pg.evaluate("window.__fp.select('yard', 'spHouse')"); pg.wait_for_timeout(600)
    pg.click("#plateauSteps"); pg.wait_for_timeout(900)
    st = pg.evaluate("window.__fp.layout.floors.flatMap((f) => f.devices).filter((d) => d.type === 'steps')")
    s0 = st[-1] if st else {}
    yy = pg.evaluate(f"""(() => {{ let y = null; window.__fp.scene.traverse((o) => {{ if (y === null && o.userData && o.userData.kind === 'device' && o.userData.id === '{s0.get("id", "")}')
      y = o.getWorldPosition(o.position.clone()).y; }}); return y; }})()""")
    check(f"two plots{label}: „＋ Außentreppe“ at the front door of house 2 is 30 cm high (2 steps) and stands on the raised lawn",
          len(st) == 1 and s0.get("h") == 0.3 and abs(s0.get("x", 0) - 16) < 0.01 and s0.get("z", 9) < 3.8 and yy is not None and abs(yy - 0.4) < 0.02, (s0, yy))
    return s0
steps_sp(pgS, "")
check("two plots: no error on the page", not errs_sp, errs_sp)
pgS.close()
# ✨ Neu: the same tool, the same steps
put_sp(lay_sp)
pgS = b.new_page(viewport={"width": 1400, "height": 900}, extra_http_headers={"X-Remote-User-Name": "admin"})
pgS.on("pageerror", lambda e: errs_sp.append(str(e)))
pgS.goto(BASE + "?debug=1&mode=edit&ui=2"); pgS.wait_for_function("window.__fp && window.__fp.ready()", timeout=60000); pgS.wait_for_timeout(1200)
y2_sp = ys_sp(pgS)
check("✨ Neu: the same heights (house 2 on its plateau, the garage on the raised lawn)", y2_sp.get("spH2") == 0.71 and y2_sp.get("spG") == 0.41, y2_sp)
pgS.click("button[data-tool=plot]"); pgS.wait_for_timeout(600)
steps_sp(pgS, " (✨ Neu)")
check("✨ Neu: no error on the page", not errs_sp, errs_sp)
pgS.evaluate("localStorage.removeItem('fp.ui'); localStorage.removeItem('fp.ui.open')")   # the next parts get the classic panel
pgS.close()
put_sp(saved_sp)
for k in ("language", "units"):
    set_setting(k, set0_sp.get(k, ""))
