"""5.41.3 (#844, the owner on Mario's pictures in #786: „da scheint das Plateau aufgeschnitten worden zu sein und erzeugt dadurch ein Loch
oder Abstand“): a basement window under a plateau („▲ Plateau unter das Haus“, 21 cm past the wall, the light well 50 cm deep) gets its
light well up to the plateau's top (it stayed down at the lawn, in front of the plateau's wall, and the top was cut open over it); the wall
of the plateau goes round the well, the cover stones are open over it (also on a wide plateau: one looked onto a stone slab); switched off
the plateau is as before.
"""
saved_lp = api_admin("api/layout")              # put back at the end
st_lp = api("api/settings")
set_setting("language", "de"); set_setting("units", "metric")
def put_lp(lay):
    urllib.request.urlopen(urllib.request.Request(BASE + "api/layout", data=json.dumps(lay).encode(), method="PUT",
                                                  headers={"Content-Type": "application/json", "X-Remote-User-Name": "admin"})).read()
def ring_lp(p, ops=None):
    sides = (([0, 0], [6, 0]), ([6, 0], [6, 10]), ([6, 10], [0, 10]), ([0, 10], [0, 0]))
    return [{"id": f"{p}{i}", "a": a, "b": c, "thickness": 0.3, "height": 2.6, "openings": (ops or {}).get(i, [])} for i, (a, c) in enumerate(sides)]
rect_lp = lambda x0, z0, x1, z1: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]
def house_lp(plat, well=None):
    win = {"id": "lpW1", "type": "window", "name": "Kellerfenster", "pos": 2, "width": 1.0, "height": 0.6, "sill": 1.6, **(well or {})}
    return {"version": 1,
      "plot": {"areas": [{"id": "lpPl", "name": "Plateau", "surface": "slabs", "points": plat, "rise": 0.65, "edge": "wall", "wall": "stone"}]},
      "floors": [
        {"id": "lpKG", "name": "Keller", "kind": "basement", "walls": ring_lp("lk", {0: [win]}),
         "rooms": [{"id": "lpK1", "name": "Keller", "points": rect_lp(0, 0, 6, 10)}], "devices": [], "blocks": [], "stairs": []},
        {"id": "lpEG", "name": "EG", "kind": "floor", "walls": ring_lp("le"),
         "rooms": [{"id": "lpE1", "name": "Wohnen", "points": rect_lp(0, 0, 6, 10)}], "devices": [], "blocks": [], "stairs": []}]}
own_lp = []
pgP = b.new_page(viewport={"width": 1400, "height": 900}, extra_http_headers={"X-Remote-User-Name": "admin"})
pgP.on("console", lambda m: own_lp.append(m.text) if m.type == "error" and not m.text.startswith("Failed to load resource") else None)
pgP.on("pageerror", lambda e: own_lp.append("PAGEERROR " + str(e)))
def open_lp(lay):
    put_lp(lay)
    pgP.goto(BASE + "?debug=1&mode=edit"); pgP.wait_for_function("window.__fp && window.__fp.ready()", timeout=60000); pgP.wait_for_timeout(800)
    pgP.evaluate("() => window.__fp.switchFloor(1)"); pgP.wait_for_timeout(900)
grate_lp = lambda: pgP.evaluate("""(() => { let y = null; window.__fp.scene.updateMatrixWorld(true);
  window.__fp.scene.traverse((o) => { if (o.userData && o.userData.wellGrate) y = Math.round(o.getWorldPosition(o.position.clone()).y * 100) / 100; }); return y; })()""")
# which meshes cover the point (x, z) seen from above: the plateau's cover stones (cap), its surface (the area), its wall (its outline)
cover_lp = """([x, z]) => { const out = { cap: false, top: false }; window.__fp.scene.updateMatrixWorld(true);
  window.__fp.scene.traverse((m) => { if (!m.isMesh || !m.userData || !m.geometry?.attributes?.position) return;
    const k = m.userData.plateau === 'lpPl' && m.userData.edge === 'cap' ? 'cap' : m.userData.yard === 'lpPl' ? 'top' : null;
    if (!k) return;
    const p = m.geometry.attributes.position, ix = m.geometry.index, n = ix ? ix.count : p.count, at = (i) => (ix ? ix.getX(i) : i);
    const V = (i) => { const v = m.position.clone().set(p.getX(i), p.getY(i), p.getZ(i)).applyMatrix4(m.matrixWorld); return [v.x, v.z]; };
    const s = (u, v, w) => (u[0] - w[0]) * (v[1] - w[1]) - (v[0] - w[0]) * (u[1] - w[1]);
    for (let i = 0; i < n; i += 3) { const A = V(at(i)), B = V(at(i + 1)), C = V(at(i + 2)), P = [x, z];
      const d1 = s(P, A, B), d2 = s(P, B, C), d3 = s(P, C, A);
      if (Math.abs(s(A, B, C)) > 1e-9 && !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))) { out[k] = true; break; } } });
  return out; }"""
wall_lp = lambda: pgP.evaluate("""(() => { let z = null; window.__fp.scene.updateMatrixWorld(true);
  window.__fp.scene.traverse((m) => { if (m.isMesh && m.userData && m.userData.plateau === 'lpPl' && m.userData.edge === 'wall') {
    m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld); z = Math.round(bb.min.z * 100) / 100; } }); return z; })()""")

# „▲ Plateau unter das Haus“: 21 cm past the outer face of the walls (15 cm thick halves + 1 cm + 20 cm)
open_lp(house_lp(rect_lp(-0.36, -0.36, 6.36, 10.36)))
check("light well on a plateau: there is one (the window lies under the plateau)", len(pgP.evaluate("window.__fp.lightWells()")) == 1, pgP.evaluate("window.__fp.lightWells()"))
g = grate_lp()
check("light well on a plateau: its grating lies 10 cm over the plateau's top (0.74 m), not down at the lawn (0.09 m)", g is not None and abs(g - 0.74) < 0.03, g)
w = wall_lp()
check("light well on a plateau: the wall of the plateau goes round the well (out to −0.67 m instead of −0.36 m)", w is not None and abs(w + 0.67) < 0.02, w)
c_well, c_side = pgP.evaluate(cover_lp, [2, -0.4]), pgP.evaluate(cover_lp, [5.5, -0.25])
check("light well on a plateau: over the well neither the cover stones nor the plateau's surface (one looks into the well)",
      c_well == {"cap": False, "top": False}, c_well)
check("light well on a plateau: beside it the plateau is closed (cover stones and surface)", c_side == {"cap": True, "top": True}, c_side)
check("light well on a plateau: the ring the ground is cut open by reaches the plateau's top", (pgP.evaluate("window.__fp.wellRings()") or [[]])[0] != [])

# a wide plateau: the well lies inside it; the cover stones are open over it too (before one looked onto a stone slab under the grating)
open_lp(house_lp(rect_lp(-2, -2, 8, 12)))
c_wide = pgP.evaluate(cover_lp, [2, -0.4])
check("light well on a wide plateau: its grating at the top, the edge of the plateau as drawn, the cover stones open over the well",
      abs((grate_lp() or 0) - 0.74) < 0.03 and abs((wall_lp() or 0) + 2) < 0.02 and c_wide == {"cap": False, "top": False}, (grate_lp(), wall_lp(), c_wide))

# switched off: no well, the plateau as drawn and closed
open_lp(house_lp(rect_lp(-0.36, -0.36, 6.36, 10.36), {"noWell": True}))
c_off = pgP.evaluate(cover_lp, [2, -0.25])
check("light well switched off: the plateau as drawn (to −0.36 m) and closed in front of the window",
      len(pgP.evaluate("window.__fp.lightWells()")) == 0 and abs((wall_lp() or 0) + 0.36) < 0.02 and c_off == {"cap": True, "top": True}, (wall_lp(), c_off))

check("light well on a plateau: no errors on the page", not own_lp, own_lp[:5])
pgP.close()
put_lp(saved_lp)
set_setting("language", st_lp.get("language", "de")); set_setting("units", st_lp.get("units", "metric"))
