# Antwort auf #820: Batteriespeicher kein „Batterie wechseln“

Die Bilder in der Antwort auf [#820](https://github.com/BuRnEd4AiM/HA-Floorplanner/issues/820) (2026-11-29, Version 5.37.5). Der Wunsch von pabloesplendido: seine Solarbank (Batteriespeicher) entlädt jeden Tag bis etwa 10 % und stand dauernd als „Batterie wechseln“ im 🩺 Haus-Check. Auf Englisch wie das Issue; die Hausbatterie der Demo nur fürs Foto auf 9 % gestellt.

- `1-house-check-before-after.jpg`: der Haus-Check, „Dringend“, mit 5.37.4 (Hausbatterie 9 % steht da) und 5.37.5 (steht nicht mehr da).
- `2-devices-battery.jpg`: „📋 Geräte“ → „Batterie“: die Hausbatterie mit ihrem Stand, nicht rot.
- `3-dont-watch.jpg`: der Haken „🔕 Nicht überwachen“ an einem Gerät mit leerer Batterie (Luftfeuchte Keller, 8 %) und der Haus-Check danach (der Wunsch des Besitzers: „dieses Gerät nicht zählen“).

Gemacht mit `make_pictures.py <Demo mit dem alten Code> <Demo 5.37.5> <ausgabe>` (wie die Demos gebaut werden, steht oben im Skript).
