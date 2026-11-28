"""5.37.4 📱 found while filming the TikTok clips (2026-11-28), the owner: „Fix die Bugs mal“.
#816: on a phone in the whole-house view the cards of the floors stood about 44 px left of the screen („…eschoss“): the energy picture's
stack (#sideStack) lies across the top on a phone and was counted as a column at the right. And the lowest card lay under the room tiles.
#817: a lamp tapped while the room card is open: the lamp's card lay behind the room card, in „Glas“ its lines shone through it. Now the
device's card lies over the room card, and in the glass designs it is firm there. The rules: floorcards.test.mjs (sideReserve, bottom).
"""
st_po = api("api/settings")
set_setting("language", "de"); set_setting("theme", "dark")
pgO = b.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, extra_http_headers={"X-Remote-User-Name": "admin"})
own_po = []
pgO.on("pageerror", lambda e: own_po.append("PAGEERROR " + str(e)))
pgO.goto(BASE + "?debug=1"); pgO.wait_for_function("window.__fp && window.__fp.ready()", timeout=60000); pgO.wait_for_timeout(1500)
# a second floor in this page only (nothing saved), so the whole house has more than one card
pgO.evaluate("""() => { const L = window.__fp.layout; if (L.floors.filter((f) => f.kind !== 'roof' && (f.walls.length || f.rooms.length)).length > 1) return;
  L.floors.push({ id: 'e2e_og', name: 'E2E Oben', walls: [{ id: 'e2e_w', a: [0, 0], b: [6, 0], thickness: 0.2, height: 2.5, openings: [] }],
    rooms: [{ id: 'e2e_or', name: 'E2E Raum', points: [[0, 0], [6, 0], [6, 4], [0, 4]] }], devices: [] }); window.__fp.rebuild(); }""")
pgO.tap("[data-page=start] [data-act=appHouse]"); pgO.wait_for_timeout(2000)
cards_po = pgO.evaluate("""() => { const t = document.getElementById('roomTiles'), tr = t && t.offsetParent && t.offsetHeight ? t.getBoundingClientRect() : null;
  const c = [...document.querySelectorAll('.floorCard')].filter((e) => e.style.display !== 'none').map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.right, r.bottom]; });
  return { cards: c, w: innerWidth, tiles: tr && tr.top }; }""")
check("📱 #816: whole house on a phone: every floor card fully on the screen (they started 44 px left of it)",
      len(cards_po["cards"]) >= 2 and all(l >= 0 and r <= cards_po["w"] + 1 for l, r, _ in cards_po["cards"]), cards_po)
check("📱 #816: … and none under the room tiles", cards_po["tiles"] is None or all(bt <= cards_po["tiles"] + 1 for _, _, bt in cards_po["cards"]), cards_po)

# #817: the room card open, then a lamp's card
ids_po = pgO.evaluate("""() => { const L = window.__fp.layout; for (const f of L.floors) { const d = f.devices.find((x) => /^light\\./.test(x.entity || ''));
  if (d && f.rooms.length) return [L.floors.indexOf(f), f.rooms[0].id, d.id]; } return null; }""")
for theme_po in ("glass", "glasslight", "dark"):
    set_setting("theme", theme_po)
    pgO.goto(BASE + "?debug=1"); pgO.wait_for_function("window.__fp && window.__fp.ready()", timeout=60000); pgO.wait_for_timeout(1200)
    pgO.tap("#tabBar [data-tab=house]"); pgO.wait_for_timeout(800)
    pgO.evaluate("([fi, rid]) => { window.__fp.switchFloor(fi); window.__fp.openRoomPanel(rid); }", ids_po[:2]); pgO.wait_for_timeout(800)
    pgO.evaluate("(id) => window.__fp.showPopup(id)", ids_po[2]); pgO.wait_for_timeout(800)
    ov_po = pgO.evaluate("""() => { const p = document.getElementById('livePopup'), r = document.getElementById('roomPanel'), sp = getComputedStyle(p), sr = getComputedStyle(r);
      const a = (c) => { const m = c.match(/[\\d.]+/g); return m && m.length > 3 ? +m[3] : 1; };
      return { open: !p.hidden && !r.hidden, zp: +sp.zIndex, zr: +sr.zIndex, bgAlpha: a(sp.backgroundColor), glass: document.documentElement.dataset.glass || null }; }""")
    check(f"📱 #817 ({theme_po}): a lamp's card over the open room card lies on top of it and is firm (nothing shines through)",
          ov_po["open"] and ov_po["zp"] > ov_po["zr"] and ov_po["bgAlpha"] >= 0.99 and (ov_po["glass"] is not None) == (theme_po != "dark"), ov_po)
check("📱 no errors on the page", not own_po, own_po)
pgO.close()
set_setting("theme", st_po["theme"]); set_setting("language", st_po["language"])
