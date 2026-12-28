"""Every feature of the add-on and the clip of the video guide that shows it (the owner, 2026-11-02: "das Programm hat echt viele
Funktionen … nicht dass man da was vergisst").

One line per feature: (id, group, German name, English name, clip ids, why). `clips` names the clips that show it; a feature that
cannot be filmed in the demo has no clips and says why (shown on the page under "Alle Funktionen"). tests/test_make_guide.py checks:
every clip id exists, every clip is used here, every feature has clips or a reason, and every new version from 4.52.0 on that adds
something ("### Added" in CHANGELOG.md) has a line here with since="<version>".

A new feature: a line here (since="x.y.z") and a clip in tools/guide/clips_*.py (tools/guide/README.md).
"""

F = []


def f(fid, group, de, en, clips=(), why=None, since=None):
    F.append({"id": fid, "group": group, "de": de, "en": en, "clips": list(clips), "why": why, "since": since})


# ---------- the 3D view and finding things ----------
f("orbit", "start", "3D-Bild drehen, schieben, zoomen, einpassen", "Turn, move, zoom and fit the 3D view", ["orbit"])
f("floors", "start", "Etagen wechseln, ganzes Haus", "Switch floors, the whole house", ["floors"])
f("views", "start", "2D-Plan, 3D, beides nebeneinander", "2D plan, 3D, both side by side", ["views"])
f("viewmenu", "start", "Ansicht: durchsichtig, Wände absenken (Auto), Halbschnitt, aufeinander", "View: see-through, lowered walls (Auto), half cut, stacked", ["viewmenu"])
f("room", "start", "Raum öffnen, ganzer Raum auf einmal", "Open a room, the whole room at once", ["room"])
f("roomcard", "start", "Karte eines Raums mit Werten oben und Reitern (Licht, Rollo, Klima, Geräte, Fenster), Lampen zum Wischen, am Handy erst klein",
  "A room's card with its values on top and tabs (light, blinds, climate, devices, windows), lamps to swipe, small first on phones", ["room", "phone-room", "heating"], since="5.10.0")
f("search", "start", "Suche („Wo ist …?“)", "Search (“Where is …?”)", ["search"])
f("voice", "start", "Sprachsuche und Schalten per Sprache 🎤", "Voice search and switching by voice 🎤", ["voice"])
f("colors", "start", "Temperatur, Feuchte, CO₂ als Farbe", "Temperature, humidity, CO₂ as colours", ["colors"])
f("power", "start", "Strom als Bild (Verbrauch, Solar, fließende Punkte)", "Power as a picture (usage, solar, flowing dots)", ["power"])
f("sky", "start", "Himmel nach Tageszeit, Mond, Wetter", "Sky by the time of day, moon, weather", ["sky"])
f("weatherfx", "start", "🌧 Wettereffekte über der 3D-Ansicht: Regen, Tropfen auf der Scheibe, Schnee, Hagel, Nebel, Blätter im Wind, Gewitter, die Sonne an ihrem echten Platz; je Gerät wählbar (Automatisch, Voll, Sparsam, Einfach, Aus)",
  "🌧 Weather effects over the 3D view: rain, drops on the glass, snow, hail, fog, leaves in the wind, thunderstorms, the sun in its real place; chosen per device (automatic, full, light, simple, off)", ["weather-effects", "sun-place"], since="5.44.0")
f("labels", "start", "Schilder über den Räumen, Anwesenheit", "Labels over the rooms, presence", ["room", "light"])

# ---------- controlling the house ----------
f("light", "live", "Licht schalten, dimmen, Farbe, Weißton", "Switch, dim, colour a light, white tone", ["light"])
f("lightgroups", "live", "Welche Lampen sind an, Licht-Gruppen aus", "Which lamps are on, light groups off", ["lightgroups"])
f("scenesrun", "live", "Szenen und Skripte starten (Szenen-Leiste)", "Start scenes and scripts (scene bar)", ["scenes"])
f("tiles", "live", "Kacheln: Favoriten und Räume", "Tiles: favourites and rooms", ["tiles"])
f("shutter", "live", "Rollläden und Vorhänge", "Roller shutters and curtains", ["shutter"])
f("heating", "live", "Heizung im Raum einstellen", "Set the heating in a room", ["heating"])
f("devices", "live", "Geräte-Übersicht, Batterien, offline", "Device overview, batteries, offline", ["devices"])
f("open", "live", "Offene Fenster und Türen", "Open windows and doors", ["open"])
f("radiomap", "live", "📡 Funk-Karte: Empfang jedes Geräts (Zigbee, Matter, WLAN) farbig im Haus, die schwächsten, ausgeschaltete Werte mit einem Tipp einschalten",
  "📡 Radio map: every device's reception (Zigbee, Matter, WiFi) in colour in the house, the weakest, switch values that are off on with one tap", ["radio"], since="5.17.0")
f("warnings", "live", "Warnungen: Regen am offenen Fenster, Rauch, Gas, Wasser", "Warnings: rain at an open window, smoke, gas, water", ["warnings"])
f("alarm", "live", "Urlaubs-Alarm", "Holiday alarm", ["alarm"])
f("security", "live", "Sicherheit: einen Tag abspielen", "Security: play back a day", ["security"])
f("ledring", "live", "LED-Ring unter der Decke", "LED ring under the ceiling", ["ledring"])
f("effects", "live", "Effekte (Nanoleaf, WLED, Hue)", "Effects (Nanoleaf, WLED, Hue)", ["effects"])
f("doorbell", "live", "Türklingel mit Kamera", "Doorbell with camera", ["doorbell"])
f("usedby", "live", "🔎 Wird benutzt: was ein Gerät schaltet", "🔎 Used by: what switches a device", ["usedby"])
f("moreinfo", "live", "ⓘ Fenster von Home Assistant (Verlauf, Logbuch)", "ⓘ Home Assistant's dialog (history, logbook)",
  why="öffnet das Fenster von Home Assistant selbst; in der Demo gibt es kein Home Assistant")
f("renames", "live", "Umbenannt in Home Assistant, umbenannt im Plan", "Renamed in Home Assistant, renamed in the plan",
  why="geschieht von selbst im Hintergrund, es gibt nichts zu bedienen")

# ---------- the pages ----------
f("today", "pages", "☀ Heute: Uhr, Wetter, Zug, Müll, Termine", "☀ Today: clock, weather, train, bins, appointments", ["today"])
f("energy", "pages", "⚡ Energie: Verbrauch, Solar, Kosten", "⚡ Energy: usage, solar, costs", ["energy"])
f("powerhogs", "pages", "🔌 Stromfresser: was das Haus nachts zieht (2–5 Uhr), in Watt und € im Jahr, die Geräte im Standby, ⏰ Nachts abschalten als Ablauf",
  "🔌 Power hogs: what the house draws at night (2–5 am), in watts and € a year, the devices on standby, ⏰ switch off at night as a routine", ["power-hogs"], since="5.19.0")
f("energyhouses", "pages", "⚡ Strom mehrerer Häuser: eigene Zähler und Preise je Haus, alle zusammen, ⚖ Vergleichen",
  "⚡ Power of several houses: own meters and prices per house, all together, ⚖ Compare", ["energy-houses"])
f("climate", "pages", "🌡 Klima: alle Räume und Thermostate", "🌡 Climate: every room and thermostat", ["climate"])
f("heatplan", "pages", "📅 Heizplan je Raum", "📅 Heating schedule per room", ["heatplan"])
f("heatrules", "pages", "📋 Heiz-Regeln, Raumfühler, Zu warm", "📋 Heating rules, room sensors, too warm", ["heatrules"])
f("heatdiag", "pages", "🩺 Protokoll der Heizung", "🩺 Heating log", ["heatdiag"])
f("sunshade", "pages", "☀ Sonnenschutz: Rollläden nur dort runter, wo die Sonne aufs Fenster scheint; 🧭 wo Norden ist",
  "☀ Sun protection: shutters down only where the sun shines on the window; 🧭 where north is", ["sunshade"], since="5.15.0")
f("cameras", "pages", "📷 Kameras", "📷 Cameras", ["cameras"])
f("media", "pages", "🎵 Musik und Fernseher", "🎵 Music and TV", ["media"])
f("household", "pages", "🧺 Haushalt: Wäsche, Saugroboter, Auto, Garten, Einkauf", "🧺 Household: laundry, vacuum, car, garden, shopping", ["household"])
f("routines", "pages", "▶ Abläufe: Knöpfe, Szenen, Automationen", "▶ Routines: buttons, scenes, automations", ["routines"])
f("flow", "pages", "Eigener Ablauf „Wenn … dann …“", "Own routine “When … then …”", ["flow"])
f("piccards", "pages", "🖼 Bildkarten fürs Handy: eigene Bilder für Telegram und die Home-Assistant-App, Bausteine untereinander, aus Vorlagen; je Alarm oder im Ablauf",
  "🖼 Picture cards for the phone: your own pictures for Telegram and the Home Assistant app, blocks from top to bottom, from templates; per alarm or in a routine", ["piccards"], since="5.33.0")
f("piccard-help", "pages", "🖼 Bildkarten auch über die Home-Assistant-App; „❓ So funktionieren Bildkarten“ erklärt die grünen Kästchen mit Beispielen",
  "🖼 Picture cards through the Home Assistant app too; “❓ How picture cards work” explains the green boxes with examples", ["piccards", "notify"], since="5.35.0")
f("piccard-ph", "pages", "🖼 Bildkarten: Raum, Etage, Melder, Uhrzeit als grüne Kästchen in die Texte setzen; Raumbild mit gewähltem Stockwerk",
  "🖼 Picture cards: room, floor, sensor, time as green boxes in the texts; room picture of a chosen floor", ["piccards"], since="5.34.0")
f("housecheck", "pages", "🩺 Haus-Check: leere Batterien, Geräte offline, schwacher Funk, Updates und 🔧 Wartung mit Vorschlägen und „✓ Erledigt“",
  "🩺 House check: empty batteries, devices offline, weak radio, updates and 🔧 maintenance with suggestions and “✓ Done”", ["house-check"], since="5.24.0")
f("flowdaylight", "pages", "🌗 Abläufe nach der Helligkeit: „Es wird dunkel / hell“, „dunkler als Dämmerung“, Uhrzeit wandert mit der Jahreszeit",
  "🌗 Routines by daylight: “It gets dark / light”, “darker than dusk”, a time that moves with the season", ["flow-daylight"], since="5.20.0")
f("specialdays", "pages", "📅 Besondere Tage", "📅 Special days", ["specialdays"])
f("sceneedit", "pages", "Szenen anlegen und ändern", "Create and change scenes", ["sceneedit"])
f("family", "pages", "👪 Familie und Pinnwand", "👪 Family and pinboard", ["family"])
f("log", "pages", "📜 Protokoll: wer hat was geschaltet", "📜 Log: who switched what", ["log"])
f("buttons", "pages", "🔘 Eigene Seiten mit Knöpfen", "🔘 Own pages with buttons", ["buttons"])

# ---------- drawing the plan ----------
f("firststeps", "edit", "🧭 Erste Schritte: in vier Schritten zum fertigen Haus, dazu das „⋯“-Menü oben (Anleitung, Backup, Sicherheit)",
  "🧭 First steps: four steps to the finished house, plus the “⋯” menu at the top (guide, backup, security)", ["first-steps"], since="5.25.0")
f("walls", "edit", "Wände zeichnen", "Draw walls", ["walls"])
f("rooms", "edit", "Räume erkennen und benennen", "Find and name rooms", ["rooms"])
f("openings", "edit", "Türen und Fenster", "Doors and windows", ["openings"])
f("windowsetup", "edit", "Fenster einstellen: Flügel, Anschlag, Kontakt, Rollladen, Vorhang", "Set up a window: panes, hinges, contact, shutter, curtain",
  ["window-setup"])
f("devicesplace", "edit", "Lampen und Geräte platzieren, mit Home Assistant verbinden", "Place lamps and devices, link them to Home Assistant", ["devices-place"])
f("move", "edit", "Verschieben, drehen, löschen, rückgängig", "Move, turn, delete, undo", ["move"])
f("measure", "edit", "Messen, Wände genau verschieben und drehen (Abstand, Winkel)", "Measure, move and turn walls exactly (distance, angle)", ["measure"])
f("background", "edit", "Grundriss nachzeichnen (Hintergrundbild)", "Trace a floor plan (background picture)", ["background"])
f("roof", "edit", "Dach und Gauben", "Roof and dormers", ["roof"])
f("stairs", "edit", "Treppen", "Stairs", ["stairs"])
f("plot", "edit", "Grundstück und Garten", "Plot and garden", ["plot"])
f("floorsadd", "edit", "Etagen und Keller anlegen", "Add floors and a basement", ["floors-add"])
f("finishes", "edit", "Böden, Wände, Farben je Raum", "Floors, walls, colours per room", ["finishes"])
f("library", "edit", "Möbel-Bibliothek, Größe, sperren", "Furniture library, size, lock", ["library"])
f("closet", "edit", "Schrank nach Maß", "Made-to-measure closet", ["closet"])
f("houses", "edit", "Mehrere Häuser, ein Nachbarhaus daneben zeigen", "Several houses, a neighbour house beside this one", ["houses"])
f("energycalc", "edit", "⚡ Strom-Rechner (Rechnung): Strom-Bild und Rechnung, welcher Sensor ist Netz, Solar, Batterie, Haus und Räume (eine Karte je Teil, Leiste zum Springen); Checkliste, Vorzeichen",
  "⚡ Power bookkeeping: power picture and sum, which sensor is grid, solar, battery, house and rooms (a card per part, a bar to jump); check list, signs", ["energy-calc"])
f("nanoleaf", "edit", "Nanoleaf: die Form der Panels zeichnen (Layout-Editor)", "Nanoleaf: draw the shape of the panels (layout editor)", ["nanoleaf-edit"])
f("objlist", "edit", "Liste aller Objekte", "List of all objects", ["objlist"])
f("toolbar", "edit", "Werkzeugleiste anpassen", "Customise the tool bar", ["toolbar"])
f("import", "edit", "Haus aus einer Beschreibung bauen (Import, KI)", "Build a house from a description (import, AI)", ["import"])
f("importai", "edit", "🤖 Haus aus dem Bauplan per KI: ganz oben im Willkommen-Fenster und in „Erste Schritte“, im Import-Fenster drei Schritte",
  "🤖 A house from the floor plan by AI: first on the welcome card and in “First steps”, three steps in the import dialog", ["import", "first-steps"], since="5.30.0")
f("glb", "edit", "Eigene 3D-Modelle (.glb) und Bilder an Wänden", "Own 3D models (.glb) and pictures on walls", ["library"],
  why="braucht eine eigene Datei; geht wie im Video „Möbel“ über „Gerät“ → „Eigene Modelle“")

# ---------- designing pages ----------
f("addcard", "dash", "Karten auf eine Seite setzen", "Put cards on a page", ["addcard"])
f("arrange", "dash", "Karten ausblenden, frei anordnen", "Hide cards, arrange them freely", ["arrange"])
f("tabs", "dash", "Reiter unten ordnen, eigene Seiten", "Arrange the tabs, own pages", ["tabs"])
f("scenebaredit", "dash", "Szenen-Leiste einstellen", "Set up the scene bar", ["scenebar-edit"])
f("variants", "dash", "Seiten je Person (Fassungen)", "Pages per person (versions)", ["variants"])

# ---------- settings ----------
f("language", "settings", "Sprache, Design, Einheiten", "Language, design, units", ["language"])
f("settingssearch", "settings", "Einstellungen finden", "Find a setting", ["settings-search"])
f("users", "settings", "Benutzer, Rechte, Wandtablets", "Users, rights, wall tablets", ["users"])
f("guestaccess", "settings", "👥 Gäste-Zugang: QR-Code, Gäste sehen nur die Karte ihres Zimmers (Licht, Rollladen, Heizung, Musik), bis zu einem Datum",
  "👥 Guest access: QR code, guests see only the card of their room (light, shutters, heating, music), until a date", ["guest", "guest-view"], since="5.21.0")
f("kiosk", "settings", "Wandtablet: Startansicht, Bildschirmschoner, Abdunkeln", "Wall tablet: start view, screen saver, dimming", ["kiosk", "tablet-saver"])
f("tabletsaver", "settings", "Wandtablet: Bildschirmschoner (Haus dreht sich, große Uhr, schwarz), abdunkeln wann und wie dunkel, Bewegungsmelder weckt, Bildschirm anlassen, täglich neu laden, je Tablet",
  "Wall tablet: screen saver (the house turns, big clock, black), dim when and how dark, a motion sensor wakes it, keep the screen on, reload daily, per tablet",
  ["tablet-saver", "kiosk"], since="5.12.0")
f("tabletmore", "settings", "Wandtablet: Bildschirmschoner „Etagen nacheinander“, 🧽 Putz-Knopf, mehr eigene Werte je Tablet (Minuten, Bewegungsmelder, wie dunkel, neu laden), Helligkeit mit Fully Kiosk",
  "Wall tablet: screen saver “floors in turn”, 🧽 cleaning button, more own values per tablet (minutes, motion sensor, how dark, reload), brightness with Fully Kiosk", ["tablet-saver", "kiosk", "users"], since="5.13.0")
f("railsides", "edit", "Balkon: Geländer je Seite (aus, nur ein Stück, im Grundriss ziehen), 🚪 Geländertür", "Balcony: the railing side by side (off, only a stretch, dragged in the 2D plan), 🚪 a gate", ["balcony"], since="5.14.0")
f("planlocktop", "edit", "🔓 „Grundriss offen“ / 🔒 „Grundriss gesperrt“ immer oben in der Leiste", "🔓 “Floor plan open” / 🔒 “Floor plan locked” always in the top bar", ["room-lock"], since="5.14.0")
f("plotbuildings", "edit", "🏘 Rasen, Wege, Terrassen und Plateaus gehören zu einem Gebäude und zeigen sich nur mit ihm", "🏘 Lawn, paths, terraces and plateaus belong to a building and show only with it", ["plot-buildings"], since="5.14.0")
f("garagelawn", "edit", "🚗 Garage unten auf dem Rasen: aus dem Plateau ausgeschnitten", "🚗 A garage down on the lawn: cut out of the plateau", ["garage-lawn"], since="5.14.0")
f("drawguides", "edit", "📐 Beim Zeichnen: ∟ rechter Winkel und ∥ parallel, fast getroffen genau", "📐 While drawing: ∟ right angle and ∥ parallel, almost hit becomes exact", ["walls"], since="5.14.0")
f("rights", "settings", "Je Benutzer und Tablet: je Geräteart ✋ nur ansehen, 💡 nur an/aus oder 🎚 alles", "Per user and tablet: per kind of device ✋ only look, 💡 only on/off or 🎚 everything", ["users"], since="5.13.0")
f("notify", "settings", "Nachricht aufs Handy bei Alarm", "Message to the phone on an alarm", ["notify"])
f("vacation", "settings", "🏠 Urlaubs-Licht: Lampen wie an euren Abenden, Rollläden runter und hoch, solange der Urlaubs-Alarm scharf ist",
  "🏠 Holiday light: lamps as on your evenings, shutters down and up, while the holiday alarm is armed", ["vacation"], since="5.18.0")
f("notifybot", "settings", "📸 Alarm mit Bild: eigener Telegram-Bot, Grundriss mit dem Raum in Rot, Kamerabild", "📸 Alarm with a picture: own Telegram bot, floor plan with the room in red, camera picture",
  ["notify-bot"], since="5.16.0")
f("botsetup", "settings", "✍️ Telegram-Bot einrichten: Schlüssel einfügen mit ✅ (auch die ganze Nachricht von BotFather), Chat-ID von Hand",
  "✍️ Setting up the Telegram bot: paste the key with a ✅ (also BotFather's whole message), a chat ID by hand", ["notify-bot"], since="5.32.1")
f("monthreport", "settings", "📊 Monatsbericht: einmal im Monat Heizung und Strom je Raum in Euro, mit Bild und Vorjahr",
  "📊 Monthly report: heating and power per room in euros once a month, with a picture and last year", ["month-report"], since="5.26.0")
f("backup", "settings", "Backup und Wiederherstellen: alles, auch Codes und Aufzeichnungen", "Backup and restore: everything, codes and recordings too",
  ["backup"], since="4.53.0")
f("fullscreen", "settings", "Vollbild (mit Code)", "Full screen (with a code)", ["fullscreen"])
f("version", "settings", "Version und Prüfsumme", "Version and checksum", ["version"])
f("card", "settings", "Karte im Dashboard von Home Assistant", "Card in a Home Assistant dashboard",
  why="eine Karte in Home Assistant selbst, nicht in der Demo; Anleitung in der Beschreibung des Add-ons (Dashboard card)")
f("docker", "settings", "Ohne Add-on-Store (Docker)", "Without the add-on store (Docker)",
  why="eine Installation, kein Bildschirm; Anleitung in container/README.md")
f("dockerready", "settings", "Docker: fertiges Image, die Integration über HACS oder als ZIP, Hinweis bei verschiedenen Versionen",
  "Docker: a ready-made image, the integration through HACS or as a zip, a notice when the versions differ",
  why="eine Installation in Docker und in Home Assistant, nicht in der Demo; Anleitung in container/README.md", since="5.9.0")
f("dockericon", "settings", "Docker: Symbol der Integration, Compose-Beispiel mit Home Assistant",
  "Docker: the integration's icon, a compose example with Home Assistant",
  why="ein Symbol in Home Assistant und ein Beispiel in der Anleitung, nicht in der Demo; container/README.md", since="5.9.2")

# ---------- phone and tablet ----------
f("phonehouse", "phone", "Am Handy: Haus, Räume, Licht", "On the phone: house, rooms, light", ["phone-house"])
f("phoneroom", "phone", "Am Handy: Raumkarte erst klein mit großen Knöpfen, hochziehen zeigt alles", "On the phone: the room card small first with big buttons, pull up for everything", ["phone-room"], since="5.10.0")
f("phonepages", "phone", "Am Handy: die Seiten", "On the phone: the pages", ["phone-pages"])
f("phoneapp", "phone", "📱 Am Handy wie eine App: unten Start, Räume, 3D-Haus, Energie, Mehr; Räume als Kacheln, ein Raum als eigene Seite, klassische Ansicht wählbar",
  "📱 On the phone like an app: home, rooms, 3D house, energy, more at the bottom; rooms as tiles, a room as a page of its own, classic view to choose", ["phone-pages"], since="5.22.0")
f("phoneapp2", "phone", "📱 Am Handy: Haus und Gebäude oben auf Start, Chips mit Liste, 3D-Haus mit runden Knöpfen, Einstellungen als Liste, Bearbeiten unter „Mehr“",
  "📱 On the phone: house and building at the top of home, chips with a list, 3D house with round buttons, settings as a list, edit under “More”", ["phone-pages", "phone-edit"], since="5.23.0")
f("phonespin", "phone", "📱 Am Handy auf Start: das ganze gewählte Gebäude dreht sich, ein Tipp öffnet es in 3D",
  "📱 On the phone on home: the whole building chosen turns, a tap opens it in 3D", ["phone-pages"], since="5.28.0")

# ---------- added by a version (since=) ----------
f("guide", "settings", "🎬 Video-Anleitung im Add-on, für ohne Internet speichern", "🎬 Video guide in the add-on, saved for without internet",
  why="das ist diese Anleitung selbst", since="4.52.0")
f("guide-both", "settings", "🎬 Die Fenster- und Tür-Videos der Anleitung in beiden Leisten (Klassisch und ✨ Neu)",
  "🎬 The window and door videos of the guide with both panels (Classic and ✨ New)", why="das ist diese Anleitung selbst: jedes Fenster- und Tür-Video gibt es zweimal", since="5.41.0")
f("loftceiling", "edit", "Speicher: eine Decke nur über einem Teil des Dachgeschosses, an den Dachschrägen abgeschnitten",
  "A loft: a ceiling over only part of the attic storey, cut at the slopes", ["loft-ceiling"], since="5.40.0")
f("guide-panel", "settings", "🎬 Die Anleitung zeigt die Videos deiner Leiste (Klassisch / ✨ Neu), mit Schild an jedem Video",
  "🎬 The guide shows the videos of your panel (Classic / ✨ New), with a sign on every video",
  why="das ist diese Anleitung selbst: oben „Leiste: Klassisch | ✨ Neu“", since="5.39.0")
f("roofwing", "edit", "L-förmiges Dach: ein weiteres Dach wie das Hauptdach, auch auf dem Kniestock", "L-shaped roof: a further roof like the main roof, on the knee wall too",
  ["roof-wing"], since="4.54.0")
f("roofgable", "edit", "Giebelwand, Überstand am Giebel, Pultdach und Vordach (auch wieder löschen, #824)", "Gable wall, overhang at the gables, shed roof and canopy (deleting it again too, #824)",
  ["roof-gable"], since="4.55.0")
f("phonerooms", "phone", "📱 Am Handy auf Start: Räume anheften, jeder Raum mit Licht an, Kachel in der Farbe des Lichts, runder Knopf mit alles an/aus und Szenen, Chips in Zeilen, 📷",
  "📱 On the phone on home: pin rooms, every room with a light on, the tile in the colour of its light, round button with all on/off and scenes, chips in lines, 📷", ["phone-rooms"], since="5.36.0")
f("phonedash", "phone", "📱 Am Handy die Seiten bearbeiten: „✎ Bearbeiten“ oben auf jeder Seite, „🗂 Reiter“ in Zeilen",
  "📱 Edit the pages on the phone: “✎ Edit” on top of every page, “🗂 Tabs” in lines", ["phone-dash"], since="5.36.0")
f("glass", "settings", "🍏 Design „Glas dunkel“ und „Glas hell“: das eigene Haus verschwommen hinter den Seiten, Milchglas, Szenen und Reiter als schwebende Kapsel, ⚡ Energie mit Ring und weicher Fläche",
  "🍏 “Glass dark” and “Glass light” designs: your own house blurred behind the pages, frosted glass, scenes and tabs as a floating capsule, ⚡ Energy with a ring and a soft area", ["glass-design"], since="5.37.0")
f("symbols", "settings", "Symbole: Emojis oder Icons (überall die Icons von Home Assistant in der Schriftfarbe: Knöpfe und Anzeigen, Wetter, Schilder, Kacheln, Szenen, Reiter, Seiten, Raumkarte, ⚙; voreingestellt Emojis)",
  "Symbols: emojis or icons (Home Assistant's icons in the text colour everywhere: buttons and pills, weather, labels, tiles, scenes, tabs, pages, room card, ⚙; emojis by default)", ["symbols"], since="5.42.0")
f("phoneedit", "phone", "Am Handy bearbeiten: Werkzeuge als Leiste, Plan mit dem Finger", "Edit on the phone: the tools as a strip, the plan with the finger",
  ["phone-edit"], since="4.56.0")
f("cars", "pages", "🚗 Mehrere Autos im Haushalt", "🚗 Several cars on Household", ["cars"], since="4.57.0")
f("terrain", "edit", "Gelände am Hang: Höhenpunkte, Hang in einem Schritt, Höhenlinien, Keller frei", "Terrain on a slope: spot heights, a slope in one step, contour lines, basement free",
  ["plot-terrain"], since="4.58.0")
f("lightwell", "edit", "🔆 Lichtschacht vor dem Kellerfenster: von selbst unter dem Rasen, Gitterrost, Boden darüber ausgeschnitten, Breite und Tiefe",
  "🔆 Light well in front of a basement window: by itself under the lawn, grating, the ground cut open over it, width and depth", ["light-well"], since="5.31.0")
f("stairheight", "edit", "Treppe mit eigener Höhe (z. B. Wendeltreppe vom Garten auf die Dachterrasse), Wendeltreppe mit Steg oben und Geländer links und rechts",
  "A stair with its own height (e.g. a spiral stair from the garden up to the roof terrace), a spiral stair with a walkway at the top and a hand rail on both sides", ["stairs-height"], since="5.29.0")
f("stairwinder", "edit", "Gewendelte Treppe: Keilstufen statt Podest, Stufen im 1. Lauf, massive Wandtreppe", "Winder stairs: wedge steps instead of a landing, steps in flight 1, solid wall stair",
  ["stairs-winder"], since="4.60.0")
f("roofcut", "edit", "L-Dach: Dächer schneiden sich in den Kehlen, Firstrichtung 0°/90°, breite Gaube mit eigener Neigung", "L-shaped roof: roofs cut into each other in the valleys, ridge direction 0°/90°, a wide dormer with its own pitch",
  ["roof-wing", "dormer-pitch"], since="4.61.0")
f("skylight", "edit", "Dachfenster ohne Gaube: in der Dachschräge, übliche Größen, ein echtes Fenster mit Kontakt", "Roof windows without a dormer: in the slope, usual sizes, a real window with a contact",
  ["skylight"], since="4.62.0")
f("balcony", "edit", "Balkon und Dachterrasse: Geländer aus Metall, Glas oder Holz, Stützen bis zum Boden, frei hängend auf einer Platte (auch am Hang, auch nur der Teil, der über die Garage hinausragt)", "Balcony and roof terrace: a railing of metal, glass or wood, supports down to the ground, hanging free on a plate (also on a slope, also only the part that reaches out beyond the garage)",
  ["balcony"], since="4.63.0")
f("entrance", "edit", "Eingang: „＋ Außentreppe an die Haustür“ auch beim tieferen Gelände, Zahl der Stufen, Geländer links, rechts, beidseitig oder keins, Edelstahl mit Stäben, „＋ Vordach über die Tür“ auf zwei Pfosten",
  "Entrance: “＋ Outdoor steps at the front door” also on lower ground, the number of steps, the hand rail left, right, both or none, stainless with bars, “＋ Canopy over the door” on two posts", ["entrance"], since="5.32.0")
f("balconyroof", "edit", "Balkon unter dem Hausdach („Hausdach reicht darüber“)", "A balcony under the house's roof (“House roof reaches over it”)", ["balcony-roof"], since="5.32.0")
f("windowtilt", "edit", "Fenster mit zwei Kontakten: gekippt und offen", "A window with two contacts: tilted and open", ["window-tilt"], since="4.59.0")
f("storeystairs", "edit", "Geschosshöhe je Haus, Stufen je Etage, L-Treppe mit 2. Ecke (unten und oben gewendelt)", "Storey height per house, steps per floor, L stair with a 2nd corner (winders at both ends)",
  ["stairs-storey"], since="4.68.0")
f("tiltangle", "edit", "Kippwinkel eines Fensters (5° bis 45°, auch für alle Fenster) und Flügelrahmen mit Griff", "Tilt angle of a window (5° to 45°, also for every window) and a sash with a handle",
  ["window-tilt"], since="4.64.0")
f("roomarea", "edit", "Raumname aus einem Home-Assistant-Bereich oder eigener Name, Räume verknüpfen", "Room name from a Home Assistant area or an own name, link rooms",
  ["room-area"], since="4.69.0")
f("room-temp-source", "edit", "Woher Temperatur und Luftfeuchte eines Raums kommen: automatisch, das Thermostat oder ein Sensor",
  "Where a room's temperature and humidity come from: automatic, the thermostat or one sensor", ["room-temp-source"], since="5.4.0")
f("energybuildings", "edit", "⚡ Strom je Gebäude: eigene Rechnung für jedes Gebäude eines Plans, oben umschalten, alle getrennt, vergleichen",
  "⚡ Power per building: a calculation of its own for each building of a plan, switch at the top, all apart, compare", ["energy-buildings"], since="4.70.0")
f("heatpause", "pages", "⏸️ Heizplan aussetzen: gedrückt halten am Thermostat, wie lange, selbst regeln, je Benutzer und je Karte",
  "⏸️ Pause the schedule: hold on the thermostat, how long, regulate by hand, per user and per card", ["heat-pause"], since="4.71.0")
f("buildingpages", "pages", "🏘 Oben ein Gebäude wählen: jede Seite und jede eigene Karte zeigt nur seins, eine Seite je Gebäude",
  "🏘 Choose a building at the top: every page and own card shows only its things, a page per building", ["buildings-pages"], since="4.71.0")
f("buildingareas", "edit", "🏘 Bereiche von Home Assistant gehören zu einem Gebäude: von selbst nach den Geräten im Plan oder gewählt, Automationen folgen ihren Geräten",
  "🏘 Areas of Home Assistant belong to a building: by themselves by the devices in the plan or chosen, automations follow their devices", ["building-areas"], since="5.5.0")
f("fixedglass", "edit", "Fenster mit fester Scheibe unten oder oben (bodentief, nur oben kippen; Oberlicht), neue Art „Bodentief, unten fest“",
  "A window with fixed glass below or above (floor-length, only the top tilts; transom), new kind “Floor-length, fixed below”", ["window-fixed"], since="4.72.0")
f("stackedopenings", "edit", "Zwei Öffnungen übereinander an derselben Stelle (Fenster über der Terrassentür, mit Wand dazwischen): „＋ Fenster darüber“, „⇅ Darüber / Darunter“, jedes mit eigenem Rollladen, auch im Import",
  "Two openings one above the other at the same place (a window over the terrace door, with wall in between): “＋ Window above”, “⇅ Above / Below”, each with its own roller shutter, also in the import", ["window-stacked"], since="5.3.0")
f("uiv2", "edit", "✨ Oberfläche 2: neue Bearbeiten-Leiste, umschaltbar (Abschnitte zum Auf- und Zuklappen, Fenster halb offen, Fensterarten und Böden als Bilder, Raum mit Reitern)",
  "✨ Oberfläche 2: a new edit panel, switchable (sections that fold, the window half open, kinds of window and floors as pictures, a room with tabs)", ["ui-v2"], since="4.73.0")
f("uiv2house", "edit", "✨ Oberfläche 2: nichts ausgewählt = das Haus als Baum (Etagen ziehen, Räume antippen), eine Etage mit Art als Knöpfen und Geschosshöhe von der Seite",
  "✨ Oberfläche 2: nothing selected = the house as a tree (drag floors, tap rooms), a floor with its kind as buttons and the storey height from the side", ["ui-v2-house"], since="5.0.0")
f("uiv2objects", "edit", "✨ Oberfläche 2 auch für Treppe, Bodenöffnung, Block, Grundstück, Gartenflächen und Kabel (Kopf, Suche, Abschnitte); am Haus im Baum 🔓 Grundriss fertig und „⋯“ mit Gebäude, Nachbarhaus, Vorlage, Duplizieren, Umbenennen, JSON, Löschen",
  "✨ Oberfläche 2 also for stairs, floor openings, blocks, the plot, garden areas and cables (head, search, sections); on the house in the tree 🔓 floor plan finished and “⋯” with buildings, neighbour house, template, duplicate, rename, JSON, delete", ["ui-v2-house"], since="5.7.0")
f("uiv2tools", "edit", "✨ Oberfläche 2: Einstellung suchen, Abschnitte als Reiter an der Leiste (ein Tipp springt hin, offene leuchten mit), „⇉ Übernehmen“ für andere Fenster, Türen, Räume, Geräte",
  "✨ Oberfläche 2: find a setting, sections as tabs on the panel (a tap jumps there, open ones lit), “⇉ Pass on” to other windows, doors, rooms, devices", ["ui-v2-tools"], since="5.0.0")
f("roofeditor", "edit", "🔺 Das neue Dach: Klick aufs Dach öffnet es, Dachform als Bilder, Dach von der Seite zum Ziehen (Neigung, Firsthöhe, Kniestock, Überstand, Stehhöhe), Gauben und Dachfenster von oben und im 3D-Bild ziehen, Vorlagen mit L-Dach und Kreuzdach (+), eigenes Dach merken",
  "🔺 The new roof: a click on the roof opens it, roof shapes as pictures, the roof from the side to drag (pitch, ridge height, knee wall, overhang, headroom), dormers and roof windows dragged from above and in 3D, templates with an L roof and a cross roof (+), keep your own roof", ["roof-editor"], since="5.1.0")
f("roomlock", "edit", "🔒 Räume sperren (Wände, Ecken, nach Wahl Fenster, Türen, Geräte, Einstellungen; Raum, Etage oder Haus), „Grundriss fertig“ für alles (nur Admins entsperren), Streifen im 3D-Bild ausblendbar",
  "🔒 Lock rooms (walls, corners, as chosen windows, doors, devices, settings; room, floor or house), “Floor plan finished” for everything (only admins unlock), stripes in 3D can be hidden", ["room-lock", "objlist"], since="5.1.0")
f("channels", "settings", "Normal und Beta: zwei Add-ons im Store; die Beta bekommt jede neue Version sofort und pausiert, solange das normale läuft (⏸ Beta pausiert)",
  "Normal and Beta: two add-ons in the store; the beta gets every new version at once and pauses while the normal one runs (⏸ Beta paused)",
  why="geschieht im Store von Home Assistant, die Demo hat kein zweites Add-on; das Schild oben zeigt „Beta“ (Video „Version und Prüfsumme“)",
  since="5.2.0")
f("settingseasy", "settings", "Einstellungen mit einem Tipp: Schalter, Knöpfe statt Listen, Schieberegler mit Prozent, Einheiten, „mehr …“, Anleitungen zum Aufklappen, Licht-Gruppen als Raum-Knöpfe",
  "Settings with one tap: switches, buttons instead of lists, sliders in percent, units, “more …”, guides that fold open, light groups as room buttons", ["settings-easy", "language"], since="5.8.0")
f("tabpages", "settings", "„Reiter unten“: ein Knopf je Seite, darunter nur ihre Einstellungen", "“Tabs at the bottom”: a button per page, only its settings below", ["cars"], since="5.8.0")
f("alarmcards", "settings", "„Warnungen & Alarm“ in drei Karten mit Zustand (An, Unscharf, Aus)", "“Warnings & alarm” as three cards with their state (on, disarmed, off)", ["notify"], since="5.8.0")
f("phonefloors", "phone", "Am Handy: ein Knopf für Etage und Zimmer, der Alarm als 🛡", "On the phone: one button for the floor and the room, the alarm as 🛡", ["phone-floors"], since="5.8.0")
f("looks", "edit", "Farben: Dach (jede Farbe, Dachziegel, Biberschwanz, Schiefer, Blech), Treppe (Belag wie ein Raum, Setzstufen, Geländer der Wendeltreppe), Türblatt, Zarge und Fensterrahmen je Tür und für das ganze Haus",
  "Colours: roof (any colour, roof tiles, beaver tails, slate, metal), stairs (covering like a room, risers, the spiral stair's rail), door leaf, frame and window frames per door and for the whole house", ["house-looks"], since="5.11.0")
f("dormerlooks", "edit", "Gauben mit eigener Farbe und Deckung (z. B. Blech bei rotem Ziegeldach), Wangen und Front wie die Fassade oder aus Blech; für alle Gauben oder je Gaube",
  "Dormers with their own colour and cover (e.g. sheet metal on a red tiled roof), cheeks and front like the facade or in sheet metal; for all dormers or one by one", ["dormer-looks"], since="5.38.0")
f("doorshutter", "edit", "🎚 Rollläden an Türen (Schiebetür, Terrassentür), auch zwei oder drei nebeneinander mit eigenem Motor; die Karte mit „Alle · 1 · 2“",
  "🎚 Roller shutters on doors (sliding door, patio door), also two or three side by side with a motor each; the card with “All · 1 · 2”", ["door-shutter"], since="5.27.0")
f("radar", "live", "📡 Radar-Präsenzmelder mit X/Y-Koordinaten (LD2450): bis zu drei Personen laufen als Figuren im Plan mit, der Raum gilt als belegt",
  "📡 Radar presence sensors with X/Y coordinates (LD2450): up to three people walk along in the plan as figures, the room counts as occupied", ["radar"])
f("nowatch", "live", "🔕 Nicht überwachen: Geräte, Türen, Fenster oder eine ganze Etage nur gezeichnet (fremde Wohnung), nie offline, keine Batterie-Warnung",
  "🔕 Don’t watch: devices, doors, windows or a whole floor only drawn (someone else’s flat), never offline, no battery warning", ["no-watch"], since="5.27.0")
