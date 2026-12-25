"""Wettereffekte über der 3D-Ansicht: Regen, Schnee, Nebel und Sonne aus der Wetter-Entität auf eigenen Bildern, Tropfen auf der Scheibe,
die Wahl pro Gerät in ⚙ (Automatisch, Voll, Sparsam, Einfach, Aus) ohne Neuladen, und nichts davon beim Bearbeiten.
"""
theme_x, lang_x = api("api/settings")["theme"], api("api/settings")["language"]
set_setting("theme", "dark")                    # base.py uses the hologram, which keeps its own backdrop: no sky there
set_setting("language", "de")
def weather_x(state, wind=20):
    urllib.request.urlopen(urllib.request.Request(HA + "/_extra", data=json.dumps({
        "sun.sun": {"state": "above_horizon", "attributes": {"elevation": 35, "rising": True, "next_rising": "2030-01-02T07:12:00+00:00", "next_setting": "2030-01-01T16:20:00+00:00"}},
        "weather.home": {"state": state, "attributes": {"friendly_name": "Home", "temperature": 11, "temperature_unit": "°C", "wind_speed": wind, "wind_speed_unit": "km/h"}},
    }).encode(), method="POST", headers={"Content-Type": "application/json"})).read()
fx = "window.__fp.wxfx()"
errs_x = []
def open_x(query="", **kw):
    p = b.new_page(viewport={"width": 1100, "height": 700}, extra_http_headers={"X-Remote-User-Name": "admin"}, **kw)
    p.on("pageerror", lambda e: errs_x.append("PAGEERROR " + str(e)))
    p.on("console", lambda m: errs_x.append(m.text) if m.type == "error" and "shader" in m.text.lower() else None)
    p.goto(BASE + "?debug=1&mode=live" + query); p.wait_for_function("window.__fp?.ready()", timeout=30000)
    return p

weather_x("pouring")
pgX = open_x("&wxfx=full")
pgX.wait_for_function(f"{fx}.gl && {fx}.now.rain > 0.5 && {fx}.glass > 20", timeout=30000)
i = pgX.evaluate(fx)
check("weather effects: heavy rain is drawn on a picture of its own over the 3D view, with drops on the glass", i["level"] == "full" and i["running"] and pgX.locator("#wxFall canvas.wxGl").count() == 1, i)
check("weather effects: the layer lets every tap through to the 3D view", pgX.evaluate("getComputedStyle(document.querySelector('#wxFall')).pointerEvents") == "none")
seen = pgX.evaluate("""() => new Promise((ok) => requestAnimationFrame(() => { const c = document.querySelector('#wxFall .wxGl'), k = document.createElement('canvas');
  k.width = c.width; k.height = c.height; const g = k.getContext('2d'); let n = 0;
  (function look(t) { g.clearRect(0, 0, k.width, k.height); g.drawImage(c, 0, 0); n = 0; const d = g.getImageData(0, 0, k.width, k.height).data;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 8) n++; if (n || !t) ok(n); else requestAnimationFrame(() => look(t - 1)); })(60); }))""")
check("weather effects: something is really painted there", seen > 200, seen)

# the choice in ⚙, used at once
pgX.click("#settingsBtn"); pgX.wait_for_timeout(200); open_setting(pgX, "#setWxFx")
check("weather effects: ⚙ has the choice and the one for the drops", pgX.is_visible("#setWxFx") and pgX.is_visible("#setWxGlass") and pgX.input_value("#setWxFx") == "full")
pgX.select_option("#setWxGlass", "off")
pgX.wait_for_function(f"{fx}.glass === 0 && {fx}.gl", timeout=8000)
check("weather effects: without drops on the glass the rain goes on, the choice is kept in this browser", pgX.evaluate("localStorage.getItem('fp.wxglass')") == "off")
pgX.select_option("#setWxFx", "simple"); pgX.wait_for_timeout(300)
i = pgX.evaluate(fx)
check("weather effects: 'Einfach' is the pattern as before, without canvases, frames and the row for the drops",
      not i["running"] and pgX.locator("#wxFall canvas").count() == 0 and pgX.evaluate("getComputedStyle(document.querySelector('#wxFall i')).display") != "none"
      and "rain" in pgX.get_attribute("#wxFall", "class") and not pgX.is_visible("#setWxGlass"), i)
pgX.select_option("#setWxFx", "off"); pgX.wait_for_timeout(300)
check("weather effects: 'Aus' leaves only the sky", not pgX.is_visible("#wxFall") and not pgX.evaluate(fx)["running"])
pgX.select_option("#setWxFx", "auto"); pgX.wait_for_timeout(300)
check("weather effects: 'Automatisch' is the default and needs no entry", pgX.evaluate("localStorage.getItem('fp.wxfx')") is None and pgX.evaluate(fx)["choice"] == "auto")
pgX.close()

# other weather, and the edit mode
weather_x("fog")
pgX = open_x("&wxfx=full")
pgX.wait_for_function(f"{fx}.now.fog > 0.5", timeout=20000)
check("weather effects: fog needs only the small picture", pgX.locator("#wxFall .wxSoft").count() == 1 and pgX.locator("#wxFall .wxGl").count() == 0)
urllib.request.urlopen(HA + "/_set?e=weather.home&s=snowy").read()    # Home Assistant tells the page that is open
pgX.wait_for_function(f"{fx}.now.snow > 0.4 && {fx}.now.fog < 0.2", timeout=30000)
check("weather effects: a change of the weather comes without a reload, snow leaves no drops", pgX.evaluate(fx)["glass"] == 0)
pgX.click("#modeSwitch [data-mode=edit]"); pgX.wait_for_timeout(600)
check("weather effects: nothing falls while editing", not pgX.is_visible("#wxFall") and not pgX.evaluate(fx)["running"] and pgX.locator("#wxFall canvas").count() == 0)
pgX.close()

# the sun behind the house: it turns with the camera, the page draws it as a layer of the sky under the 3D view
weather_x("sunny")
pgX = open_x("&wxfx=full&skydate=2026-06-21&skytime=12:00")
pgX.wait_for_function(f"{fx}.now.sun > 0.9", timeout=20000)
def look_x(x, z):
    pgX.evaluate(f"window.__fp.camAt(4 + {x}, 8, 3 + {z}, 4, 3, 1)"); pgX.wait_for_timeout(500)
    return pgX.evaluate(fx)["sun"], pgX.evaluate("(() => { const s = document.querySelector('#view').style; return { a: +s.getPropertyValue('--sun-a'), x: parseFloat(s.getPropertyValue('--sun-x')), bg: getComputedStyle(document.querySelector('#view')).backgroundImage }; })()")
s1, c1 = look_x(0, -14)                         # from the north to the south, at noon
check("sun: looking south at noon it stands in the sky behind the 3D view, nearly in the middle", s1["show"] == 1 and 35 < s1["x"] < 65 and c1["a"] > 0.9 and "radial-gradient(circle" in c1["bg"], (s1, c1))
s2, c2 = look_x(6, -13)
check("sun: the house turned, it moves on", abs(c2["x"] - c1["x"]) > 80 and s2["show"] == 1, (c1["x"], c2["x"]))
s3, c3 = look_x(0, 14)
check("sun: behind the camera there is no sun in the picture, only its warm light", s3["show"] == 0 and s3["warm"] == 1 and c3["a"] == 0, (s3, c3["a"]))
pgX.evaluate("window.__fp.layout.north = 180"); s4, c4 = look_x(0.01, 14)
check("sun: it knows which way the plan is turned (north)", s4["show"] == 1 and 35 < s4["x"] < 65, s4)
pgX.close()

# what "automatic" takes on other devices
weather_x("sunny", 50)
pgX = open_x("&kiosk=1"); pgX.wait_for_function(f"{fx}.level !== 'off'", timeout=20000)
check("weather effects: a wall tablet takes the light version by itself (or less, when it cannot keep up)", pgX.evaluate(fx)["level"] in ("light", "simple"), pgX.evaluate(fx))
pgX.close()
pgX = open_x(reduced_motion="reduce"); pgX.wait_for_timeout(1500)
check("weather effects: with 'reduce motion' no moving effects", pgX.evaluate(fx)["level"] == "simple" and not pgX.evaluate(fx)["running"], pgX.evaluate(fx))
pgX.close()
check("weather effects: no errors", not errs_x, errs_x[:5])
urllib.request.urlopen(urllib.request.Request(HA + "/_extra", data=b"{}", method="POST", headers={"Content-Type": "application/json"})).read()
set_setting("theme", theme_x); set_setting("language", lang_x)
