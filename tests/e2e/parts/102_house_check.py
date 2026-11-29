"""5.24.0 🩺 Haus-Check with 🔧 Wartung (the owner's choice, docs/ideen-5.21 picture 1): a page of the tab bar with what needs a look
(urgent: empty batteries, devices offline, maintenance due; soon: weak radio, updates, maintenance in two weeks), suggestions from the
devices of the plan, "＋ Erinnerung", "✓ Erledigt" (saved in settings.maintenance, checked by maintenance.py). The rules: housecheck.test.mjs.
"""
st_hc = api("api/settings")
set_setting("language", "de")
set_setting("maintenance", [])
pgC = b.new_page(viewport={"width": 1280, "height": 900}, extra_http_headers={"X-Remote-User-Name": "admin"})
own_hc = []
pgC.on("pageerror", lambda e: own_hc.append("PAGEERROR " + str(e)))
pgC.goto(BASE + "?debug=1"); pgC.wait_for_function("window.__fp && window.__fp.ready()", timeout=60000); pgC.wait_for_timeout(800)
if pgC.is_visible("#modeSwitch [data-mode=live]"):
    pgC.click("#modeSwitch [data-mode=live]"); pgC.wait_for_timeout(800)
check("🩺 the tab bar has „Haus-Check“", pgC.locator("#tabBar [data-tab=check]").count() == 1)
pgC.click("#tabBar [data-tab=check]"); pgC.wait_for_timeout(800)
txt_hc = pgC.inner_text("[data-page=check]")
check("🩺 the page: Dringend, Bald, Wartung, „＋ Erinnerung“", all(w in txt_hc for w in ("Haus-Check", "DRINGEND", "BALD", "WARTUNG", "Erinnerung")), txt_hc[:300])
pgC.click("[data-page=check] .hcAdd .bdBtn.primary"); pgC.wait_for_timeout(300)
pgC.fill("#hcName", "Dunstabzug Filter"); pgC.select_option("#hcEvery", "30")
pgC.click("[data-page=check] [data-act=hcSave]"); pgC.wait_for_timeout(800)
m_hc = []
for _ in range(20):
    m_hc = api_admin("api/settings").get("maintenance") or []
    if m_hc:
        break
    pgC.wait_for_timeout(250)
check("🩺 „＋ Erinnerung“ saves it (every 30 days, done today) and lists it under Wartung", len(m_hc) == 1 and m_hc[0]["name"] == "Dunstabzug Filter"
      and m_hc[0]["every"] == 30 and m_hc[0]["last"] and "Dunstabzug Filter" in pgC.inner_text("[data-page=check]"), m_hc)
set_setting("maintenance", [{**m_hc[0], "last": "2020-01-01"}] if m_hc else [])
pgC.reload(); pgC.wait_for_function("window.__fp && window.__fp.ready()", timeout=60000); pgC.wait_for_timeout(800)
if pgC.is_visible("#modeSwitch [data-mode=live]"):
    pgC.click("#modeSwitch [data-mode=live]"); pgC.wait_for_timeout(800)
pgC.click("#tabBar [data-tab=check]"); pgC.wait_for_timeout(800)
urgent_hc = pgC.inner_text("[data-page=check] .hcSec >> nth=0")
check("🩺 a reminder that is due is urgent („fällig“), with a number on the tab", "Dunstabzug Filter" in urgent_hc and "fällig" in urgent_hc
      and pgC.locator("#tabBar [data-tab=check] .tbBadge").count() == 1, urgent_hc)
pgC.click("[data-page=check] .hcRow.care [data-act=done]"); pgC.wait_for_timeout(800)
last_hc = ""
for _ in range(20):
    last_hc = ((api_admin("api/settings").get("maintenance") or [{}])[0]).get("last", "")
    if last_hc != "2020-01-01":
        break
    pgC.wait_for_timeout(250)
check("🩺 „✓ Erledigt“ starts it anew (done today, not urgent any more)", last_hc not in ("", "2020-01-01")
      and "Dunstabzug" not in pgC.inner_text("[data-page=check] .hcSec >> nth=0"), last_hc)
check("🩺 no errors on the page", not own_hc, own_hc)
pgC.close()
set_setting("maintenance", [])
set_setting("language", st_hc["language"])

# #820 (pabloesplendido): a home battery storage („Batteriespeicher“, a Solarbank) runs down to 10 % every day; it is no „Batterie wechseln“.
# A sensor on a coin cell at 7 % still is.
saved_hc = api_admin("api/layout")
lay_hc = json.loads(json.dumps(saved_hc))
lay_hc["floors"][0].setdefault("devices", []).extend([
    {"id": "hc_bat", "type": "battery", "x": 1, "z": 1, "y": 0, "rot": 0, "scale": 1, "name": "Solarbank", "entity": "sensor.hc_speicher"},
    {"id": "hc_btn", "type": "sensor", "x": 1.5, "z": 1, "y": 1.8, "rot": 0, "scale": 1, "name": "Knopfzelle", "entity": "sensor.hc_knopf"}])
def put_layout_hc(lay):
    urllib.request.urlopen(urllib.request.Request(BASE + "api/layout", data=json.dumps(lay).encode(), method="PUT",
                                                  headers={"Content-Type": "application/json", "X-Remote-User-Name": "admin"})).read()
def post_extra_hc(body):
    urllib.request.urlopen(urllib.request.Request(HA + "/_extra", data=json.dumps(body).encode(), method="POST", headers={"Content-Type": "application/json"})).read()
put_layout_hc(lay_hc)
post_extra_hc({"sensor.hc_speicher": {"state": "9", "attributes": {"friendly_name": "Solarbank Ladung", "unit_of_measurement": "%", "device_class": "battery"}},
               "sensor.hc_knopf": {"state": "7", "attributes": {"friendly_name": "Knopfzelle Batterie", "unit_of_measurement": "%", "device_class": "battery"}}})
set_setting("language", "de")
pgS = b.new_page(viewport={"width": 1280, "height": 900}, extra_http_headers={"X-Remote-User-Name": "admin"})
own_s = []
pgS.on("pageerror", lambda e: own_s.append("PAGEERROR " + str(e)))
pgS.goto(BASE + "?debug=1"); pgS.wait_for_function("window.__fp && window.__fp.ready()", timeout=60000); pgS.wait_for_timeout(800)
if pgS.is_visible("#modeSwitch [data-mode=live]"):
    pgS.click("#modeSwitch [data-mode=live]"); pgS.wait_for_timeout(800)
pgS.wait_for_function("window.__fp.states()['sensor.hc_speicher'] && window.__fp.states()['sensor.hc_knopf']", timeout=20000)
pgS.click("#tabBar [data-tab=check]"); pgS.wait_for_timeout(800)
urgent_s = ""
for _ in range(20):
    urgent_s = pgS.inner_text("[data-page=check] .hcSec >> nth=0")
    if "Knopfzelle" in urgent_s:
        break
    pgS.wait_for_timeout(250)
check("🩺 #820: a sensor's empty coin cell is „Batterie wechseln“, the home battery storage at 9 % is not", "Knopfzelle" in urgent_s
      and "Batterie wechseln" in urgent_s and "Solarbank" not in pgS.inner_text("[data-page=check]"), urgent_s)
check("🩺 #820: no errors on the page", not own_s, own_s)
pgS.close()
put_layout_hc(saved_hc)
post_extra_hc({})
set_setting("language", st_hc["language"])

# #820, the owner: „dieses Gerät nicht zählen“: a thing ticked „🔕 Nicht überwachen“ (#780) gives no „Batterie wechseln“ either
lay_nw = json.loads(json.dumps(lay_hc))
next(d for d in lay_nw["floors"][0]["devices"] if d["id"] == "hc_btn")["noWatch"] = True
put_layout_hc(lay_nw)
post_extra_hc({"sensor.hc_knopf": {"state": "7", "attributes": {"friendly_name": "Knopfzelle Batterie", "unit_of_measurement": "%", "device_class": "battery"}}})
set_setting("language", "de")
pgW = b.new_page(viewport={"width": 1280, "height": 900}, extra_http_headers={"X-Remote-User-Name": "admin"})
own_w = []
pgW.on("pageerror", lambda e: own_w.append("PAGEERROR " + str(e)))
pgW.goto(BASE + "?debug=1&mode=live"); pgW.wait_for_function("window.__fp && window.__fp.ready()", timeout=60000); pgW.wait_for_timeout(800)
if pgW.is_visible("#modeSwitch [data-mode=live]"):
    pgW.click("#modeSwitch [data-mode=live]"); pgW.wait_for_timeout(800)
pgW.wait_for_function("window.__fp.states()['sensor.hc_knopf']", timeout=20000); pgW.wait_for_timeout(600)
pgW.click("#tabBar [data-tab=check]"); pgW.wait_for_timeout(1200)
check("🩺 #820: the coin cell ticked „🔕 Nicht überwachen“ is no „Batterie wechseln“ any more", "Knopfzelle" not in pgW.inner_text("[data-page=check]"),
      pgW.inner_text("[data-page=check] .hcSec >> nth=0"))
pgW.click("#modeSwitch [data-mode=edit]"); pgW.wait_for_timeout(900)
pgW.evaluate("window.__fp.switchFloor(0)"); pgW.wait_for_timeout(400)
pgW.evaluate("window.__fp.select('device', 'hc_btn')"); pgW.wait_for_timeout(500)
check("🔕 #820: the line under the tick says it gives no empty battery either", pgW.locator("#devNoWatch").is_checked()
      and "keine leere Batterie" in pgW.inner_text("#devNoWatchHint"), pgW.inner_text("#devNoWatchHint"))
# ✨ Neu (the owner, 2026-11-10: „bitte vergiss nicht die Ansicht in der v2“): „🔍 Einstellung suchen“ finds the tick by „Batterie“
pgW.goto(BASE + "?debug=1&mode=edit&ui=2"); pgW.wait_for_function("window.__fp && window.__fp.ready()", timeout=60000); pgW.wait_for_timeout(1000)
pgW.evaluate("window.__fp.switchFloor(0)"); pgW.wait_for_timeout(400)
pgW.evaluate("window.__fp.select('device', 'hc_btn')"); pgW.wait_for_timeout(600)
pgW.fill("#v2Search", "Batterie"); pgW.wait_for_timeout(500)
check("🔕 #820 / ✨ Neu: the search „Batterie“ finds „🔕 Nicht überwachen“ with its line", pgW.is_visible("#devNoWatch") and pgW.is_visible("#devNoWatchHint")
      and "Treffer" in pgW.inner_text("#v2SearchRes"), pgW.inner_text("#v2SearchRes"))
pgW.fill("#v2Search", ""); pgW.wait_for_timeout(200)
pgW.evaluate("localStorage.removeItem('fp.ui'); localStorage.removeItem('fp.ui.open')")   # the next parts get the classic panel
check("🔕 #820: no errors on the page", not own_w, own_w)
pgW.close()
put_layout_hc(saved_hc)
post_extra_hc({})
set_setting("language", st_hc["language"])
