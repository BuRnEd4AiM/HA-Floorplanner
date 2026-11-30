"""5.22.0 📱 the phone as an app (the owner, 2026-11-20: "dass es nicht so selbstgebaut wirkt … mehr nach einer app aussieht"; his choice:
docs/ideen-5.21 pictures 8–10 "genau so"): a phone in the live view gets the bar Start, Räume, 3D-Haus, Energie (when there), Mehr; Start
greets with chips, the picture of the house and room tiles; Räume all rooms by floor; a room opens as a page of its own with "‹ Zurück";
Mehr lists the other pages and "Klassische Ansicht", which brings the old bar back (and ☰ the way to the app again). The rules: appshell.test.mjs.
"""
st_pa = api("api/settings")
set_setting("language", "de")
pgP = b.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, extra_http_headers={"X-Remote-User-Name": "admin"})
own_pa = []
pgP.on("pageerror", lambda e: own_pa.append("PAGEERROR " + str(e)))
pgP.goto(BASE + "?debug=1"); pgP.wait_for_function("window.__fp && window.__fp.ready()", timeout=60000); pgP.wait_for_timeout(1500)
bar_pa = pgP.evaluate("[...document.querySelectorAll('#tabBar [data-tab]')].map((b) => b.dataset.tab)")
check("📱 a phone: the bar Start, Räume, 3D-Haus, …, Mehr; it starts on Start", bar_pa[:3] == ["start", "rooms", "house"] and bar_pa[-1] == "more"
      and pgP.is_visible("[data-page=start]") and pgP.locator("#tabBar [data-tab=start].active").count() == 1, bar_pa)
start_pa = pgP.inner_text("[data-page=start]")
check("📱 Start: a greeting, chips (lights), the house in 3D, rooms as tiles", any(w in start_pa for w in ("Guten", "Hallo", "Gute Nacht"))
      and pgP.locator("[data-page=start] [data-chip=lights]").count() == 1 and pgP.locator("[data-page=start] .apHouse").count() == 1
      and pgP.locator("[data-page=start] .apRoom").count() >= 1, start_pa[:300])
# 5.28.0 🏠 the picture on Start: the whole building shown, turning (housespin.js, housespinui.js; the owner 2026-11-21: „dass man dort das Haus
# sich drehen sieht … das Gebäude, wo ausgewählt ist, in der Vollansicht“)
SPIN_JS = """() => { const c = document.querySelector('[data-page=start] .apHouse canvas.apSpin'); if (!c || !c.width) return null;
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0, sum = 0;
  for (let i = 0; i < d.length; i += 4 * 61) { if (d[i + 3] > 0) n++; sum = (sum * 31 + d[i] + d[i + 1] * 7 + d[i + 2] * 13) % 1000000007; }
  return [c.width, c.height, n, sum, document.body.classList.contains('house')]; }"""
spin1_pa = pgP.evaluate(SPIN_JS); pgP.wait_for_timeout(1200); spin2_pa = pgP.evaluate(SPIN_JS)
check("📱 5.28.0: Start shows the house as a picture that is drawn, the whole house („Ganzes Haus“), turning",
      spin1_pa and spin2_pa and spin1_pa[2] > 50 and spin2_pa[4] and spin1_pa[3] != spin2_pa[3], (spin1_pa, spin2_pa))
pgP.tap("[data-page=start] [data-act=appHouse]"); pgP.wait_for_timeout(1000)
check("📱 5.28.0: a tap on the picture opens 3D-Haus with the whole house, still turning", pgP.locator("#tabBar [data-tab=house].active").count() == 1
      and pgP.evaluate("document.body.classList.contains('house')") and pgP.evaluate("window.__fp.autoRotate()"))
pgP.tap("#view", position={"x": 195, "y": 200}); pgP.wait_for_timeout(400)
check("📱 5.28.0: … the first touch stops the turning", not pgP.evaluate("window.__fp.autoRotate()"))
pgP.tap("#tabBar [data-tab=rooms]"); pgP.wait_for_timeout(600)
n_pa = pgP.locator("[data-page=rooms] .apRoom").count()
check("📱 Räume: every named room by floor", n_pa >= 2 and pgP.locator("[data-page=rooms] .apSec").count() >= 1, n_pa)
wide_pa = pgP.evaluate("""() => { const t = document.querySelector('[data-page=rooms] .apRoom b'); const was = t.textContent;
  t.textContent = 'Wohnzimmer Lieselotte bei den Großeltern im Erdgeschoss';
  const pg = document.querySelector('[data-page=rooms] .appPage') || document.querySelector('[data-page=rooms]');
  const out = [pg.scrollWidth, pg.clientWidth, document.documentElement.scrollWidth, innerWidth]; t.textContent = was; return out; }""")
check("📱 5.26.0 (#777): a long room name never makes the page wider than the phone (the owner: „nach links und rechts machen“)",
      wide_pa[0] <= wide_pa[1] and wide_pa[2] <= wide_pa[3], wide_pa)
lit_pa = pgP.locator("[data-page=rooms] .apRoom.lit .apToggle")
if lit_pa.count():
    calls_pa = len(ha_calls())
    lit_pa.first.tap(); pgP.wait_for_timeout(500)
    check("📱 5.23.1 / 5.36.0: the room's 💡 asks first (its list with „Alle Lichter aus“), nothing switched yet", pgP.locator(".apSheetBack[data-sheet=room] [data-act=roomOff]").count() == 1
          and len(ha_calls()) == calls_pa)
    pgP.tap("[data-act=confirmCancel]"); pgP.wait_for_timeout(400)
    check("📱 5.23.1: „Abbrechen“ switches nothing", pgP.locator(".apSheetBack").count() == 0 and len(ha_calls()) == calls_pa)
name_pa = pgP.inner_text("[data-page=rooms] .apRoom >> nth=0").split("\n")
pgP.tap("[data-page=rooms] .apRoom >> nth=0"); pgP.wait_for_timeout(1500)
box_pa = pgP.locator("#roomPanel").bounding_box()
check("📱 5.23.1: the room turns in 3D on top, its card below, its name and values in the picture (docs/ideen-5.23 C)",
      pgP.evaluate("window.__fp.autoRotate()") and box_pa and box_pa["y"] > 844 * 0.4 and pgP.is_visible("#appHero")
      and any(x and x in pgP.inner_text("#appHero") for x in name_pa[1:3]), (box_pa, pgP.inner_text("#appHero") if pgP.locator("#appHero").count() else ""))
check("📱 a room as a page of its own: its card, its name in the picture on top (5.23.1), „‹ Räume“, no ✕", pgP.evaluate("document.body.classList.contains('appRoom')") and pgP.is_visible("#roomPanel")
      and any(x and x in pgP.inner_text("#appHero") for x in name_pa[1:3]) and "Räume" in pgP.inner_text("#appBack"), (name_pa, pgP.inner_text("#appBack")))
side_pa = pgP.evaluate("""async () => { const rp = document.getElementById('roomPanel'); const w0 = [rp.scrollWidth, rp.clientWidth];
  const x = document.createElement('div'); x.style.width = '900px'; x.style.height = '4px'; rp.append(x);   // a row much too wide
  rp.scrollLeft = 300; await new Promise((r) => setTimeout(r, 200)); const left = rp.scrollLeft; x.remove(); return [...w0, left, getComputedStyle(rp).overflowX]; }""")
check("📱 5.26.0 (#778): the room's card is as wide as the phone and never slides sideways, even with a row too wide",
      side_pa[0] <= side_pa[1] and side_pa[2] == 0 and side_pa[3] == "hidden", side_pa)
pgP.tap("#appBack"); pgP.wait_for_timeout(700)
check("📱 ‹ Räume goes back to the rooms", pgP.is_visible("[data-page=rooms]") and not pgP.evaluate("document.body.classList.contains('appRoom')"))
pgP.tap("#tabBar [data-tab=more]"); pgP.wait_for_timeout(500)
more_pa = pgP.evaluate("[...document.querySelectorAll('.apSheet [data-tab]')].map((b) => b.dataset.tab)")
check("📱 Mehr: the other pages, Einstellungen, Klassische Ansicht", "today" in more_pa and "house" not in more_pa and "start" not in more_pa
      and pgP.locator(".apSheet [data-act=appSettings]").count() == 1 and pgP.locator(".apSheet [data-act=appClassic]").count() == 1, more_pa)
check("📱 5.23.0: Mehr has the tools of ☰ (Bearbeiten …), ☰ itself is gone", pgP.locator(".apSheet [data-act=menu-edit]").count() == 1 and not pgP.is_visible("#tbMenuBtn"))
pgP.tap(".apSheet [data-tab=today]"); pgP.wait_for_timeout(800)
check("📱 a page from Mehr opens, „Mehr“ lights up", pgP.is_visible("[data-page=today]") and pgP.locator("#tabBar [data-tab=more].active").count() == 1)
pgP.tap("#tabBar [data-tab=start]"); pgP.wait_for_timeout(600)
check("📱 5.23.0: Start shows the house on top", pgP.locator("[data-page=start] [data-act=appPlace]").count() == 1)
pgP.tap("[data-page=start] [data-chip=lights]"); pgP.wait_for_timeout(500)
n_lit = pgP.locator(".apSheetBack[data-sheet=chip-lights] .apItem").count()
check("📱 5.23.0: a chip opens its list from below (the lights that are on and „Alle aus“, or „Alle Lichter sind aus“)",
      pgP.locator(".apSheetBack[data-sheet=chip-lights]").count() == 1 and (n_lit and pgP.locator(".apSheetBack [data-act=sheetFoot]").count() == 1
                                                                          or not n_lit and pgP.locator(".apSheetBack .apEmpty").count() == 1), n_lit)
pgP.mouse.click(200, 40); pgP.wait_for_timeout(300)
pgP.tap("#tabBar [data-tab=house]"); pgP.wait_for_timeout(1200)
check("📱 5.23.0: the 3D house is slim: no ☰, no view buttons, round buttons for colours and view", not pgP.is_visible("#tbMenuBtn") and not pgP.is_visible("#modeBar")
      and pgP.locator("[data-fab=colors]").is_visible() and pgP.locator("[data-fab=view]").is_visible())
pgP.tap("[data-fab=colors]"); pgP.wait_for_timeout(400)
items_pa = pgP.evaluate("[...document.querySelectorAll('.apSheet .apItem')].map((b) => b.textContent)")
check("📱 5.23.0: 🎨 lists the colour views (Normal, Temp. …)", any("Normal" in x for x in items_pa) and len(items_pa) >= 4, items_pa)
pgP.tap(".apSheet .apItem >> nth=1"); pgP.wait_for_timeout(600)
check("📱 5.23.0: … a tap switches the view (Temp.)", pgP.evaluate("document.querySelector('#modeBar [data-vm=temp]').classList.contains('active')"))
pgP.evaluate("document.querySelector('#modeBar [data-vm=normal]').click()")
pgP.tap("#tabBar [data-tab=more]"); pgP.wait_for_timeout(400)
pgP.tap(".apSheet [data-act=appSettings]"); pgP.wait_for_timeout(1000)
check("📱 5.23.0: the settings as a list of groups", pgP.evaluate("document.getElementById('settingsDialog').classList.contains('sgPhone')") and pgP.is_visible("#sgNav")
      and not pgP.is_visible("details.setGroup[data-group=general]"))
pgP.tap("#sgNav button[data-group=general]"); pgP.wait_for_timeout(500)
check("📱 5.23.0: a group as a page with „‹ Einstellungen“", pgP.is_visible("details.setGroup[data-group=general]") and not pgP.is_visible("#sgNav") and pgP.is_visible("#sgBack"))
pgP.tap("#sgBack"); pgP.wait_for_timeout(400)
check("📱 5.23.0: ‹ Einstellungen goes back to the list", pgP.is_visible("#sgNav") and not pgP.is_visible("details.setGroup[data-group=general]"))
# #829 (the owner, 2026-11-30, iPhone, as admin): „Benutzer & Tablets“ opened an empty page; the group was hidden on phones since #299
pgP.tap("#sgNav button[data-group=users]"); pgP.wait_for_timeout(500)
box_pa = pgP.locator("details.setGroup[data-group=users]").bounding_box() or {}
check("📱 #829: „Benutzer & Tablets“ has its settings on a phone (+ Benutzer, the guest)", pgP.is_visible("#addTablet") and pgP.is_visible("#guestBox")
      and box_pa.get("height", 0) > 200, box_pa)
rows_pa = pgP.locator("#tabletRows .tablet").count()
pgP.tap("#addTablet"); pgP.wait_for_timeout(400)
fits_pa = pgP.evaluate("""(() => { const d = document.getElementById('settingsDialog'), out = [...document.querySelectorAll('details[data-group=users] *')]
  .filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 1; }).map((e) => e.id || e.className);
  return { wide: d.scrollWidth - d.clientWidth, out: out.slice(0, 5), sel: [...document.querySelectorAll('#tabletRows .tablet:last-child .tabletMain select')].map((e) => Math.round(e.getBoundingClientRect().width)) }; })()""")
check("📱 #829: … a user row fits the phone, its choices as wide as the screen", fits_pa["wide"] <= 1 and not fits_pa["out"] and fits_pa["sel"] and min(fits_pa["sel"]) > 250, fits_pa)
pgP.locator("#tabletRows .tablet:last-child .tabletMain > button:last-child").tap(); pgP.wait_for_timeout(400)
check("📱 #829: … and × takes the new row away again", pgP.locator("#tabletRows .tablet").count() == rows_pa)
pgP.tap("#sgBack"); pgP.wait_for_timeout(400)
pgP.keyboard.press("Escape"); pgP.wait_for_timeout(400)
# #830 (the owner, 2026-11-30, iPhone): the page 🌡️ Klima could be pushed sideways: its row of buttons (Heiz-Regeln, Heizplan …) did not wrap
pgP.tap("#tabBar [data-tab=more]"); pgP.wait_for_timeout(400)
pgP.locator(".apSheet .apItem:not([data-act])", has_text="Klima").first.tap(); pgP.wait_for_timeout(1500)
side_pa = {}
for v_pa in ("", "rules", "plan"):
    if v_pa:
        pgP.locator(f".tpTools [data-view={v_pa}]").tap(); pgP.wait_for_timeout(1200)
    side_pa[v_pa or "rooms"] = pgP.evaluate("(() => { const p = document.getElementById('tabPages'); return p.scrollWidth - p.clientWidth; })()")
check("📱 #830: 🌡️ Klima never scrolls sideways on a phone (its buttons wrap), also Heiz-Regeln and Heizplan",
      pgP.is_visible("[data-page=climate]") and max(side_pa.values()) <= 1, side_pa)
pgP.tap("#tabBar [data-tab=more]"); pgP.wait_for_timeout(400)
pgP.tap(".apSheet [data-act=appClassic]"); pgP.wait_for_timeout(800)
bar2_pa = pgP.evaluate("[...document.querySelectorAll('#tabBar [data-tab]')].map((b) => b.dataset.tab)")
check("📱 Klassische Ansicht: the old bar with the house first, kept on this phone", bar2_pa[0] == "house" and "start" not in bar2_pa
      and pgP.evaluate("localStorage.getItem('fp.phoneUi')") == "classic", bar2_pa)
pgP.reload(); pgP.wait_for_function("window.__fp && window.__fp.ready()", timeout=60000); pgP.wait_for_timeout(1200)
check("📱 after a reload still classic; ☰ has „Handy-Ansicht wie eine App“", "start" not in pgP.evaluate("[...document.querySelectorAll('#tabBar [data-tab]')].map((b) => b.dataset.tab)")
      and pgP.locator("#toAppBtn:not([hidden])").count() == 1)
pgP.evaluate("document.getElementById('toAppBtn').click()"); pgP.wait_for_timeout(800)
check("📱 … which brings the app back", pgP.evaluate("[...document.querySelectorAll('#tabBar [data-tab]')].map((b) => b.dataset.tab)")[:2] == ["start", "rooms"])
check("📱 no errors on the page", not own_pa, own_pa)
pgP.evaluate("localStorage.removeItem('fp.phoneUi')")
pgP.close()
set_setting("language", st_pa["language"])
