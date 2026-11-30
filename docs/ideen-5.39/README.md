# Beispielbilder: die Video-Anleitung passt sich der Leiste an (2026-11-30)

Der Wunsch des Besitzers (2026-11-30): „viele Anleitungen [sind] im klassischen Modus verfilmt … wenn man die Anleitungen öffnet, dass
die Anleitungen merken, ob du das neue oder alte benutzt, und dann dementsprechend das anpassen“. Seine Wahl: **beide filmen** (nicht
„nur noch ✨ Neu“), **nur die Leiste** (Klassisch | ✨ Neu beim Bearbeiten; nicht die Handy-Ansicht, nicht das Glas-Design),
**erst Bilder**. Gebaut wird erst nach den beiden offenen Pull Requests (#825, #826), sie ändern dieselben Video-Drehbücher.
Seine Antwort zu den Bildern (2026-11-30): „So bauen, aber warte bis alles fertig ist, da aktuell noch Sachen in anderen Chats laufen“;
am selben Tag: „wir können jetzt so langsam starten“, dazu die Checkliste unten.

| Bild | Was man sieht |
|---|---|
| 1 HEUTE | Die Anleitung kennt keine Wahl, die Fenster-Videos zeigen die klassische Leiste. |
| 2 NEU | Im Internet geöffnet: oben „Leiste: Klassisch \| ✨ Neu“ (gemerkt wie DE/EN), ein Hinweis fragt danach. |
| 3 NEU | Aus der App geöffnet, man benutzt „Klassisch“: Schild „Klassisch“ an den Videos mit der Leiste. |
| 4 NEU | Aus der App, man benutzt „✨ Neu“: dieselben Videos mit der neuen Leiste, Schild „✨ Neu“; noch nicht neu gefilmte mit gelbem Schild „Klassisch · ✨ Neu kommt noch“. Videos ohne Leiste (Live, Seiten) haben kein Schild, sie sind für alle gleich. |
| 5 NEU | Das Video im Abspieler, darunter: „zeigt die Leiste ✨ Neu, wie bei dir · ▶ Dasselbe mit Klassisch“. |
| 6 NEU | Ein Video, das es noch nicht mit „✨ Neu“ gibt: gelber Hinweis, es zeigt die klassische Leiste. |
| 7 NEU | So in der App (🎬 Anleitung beim Bearbeiten): sie hat ihre Leiste mitgeschickt, die Anleitung zeigt gleich „✨ Neu“. |

Die Vorschaubilder „✨ Neu“ in 4 bis 7 sind Standbilder mit genau der Szene des Videos (`v2_stills.py`), nicht schon echte Videos.

## Der Plan (drei Pull Requests)

1. **Die Anleitung merkt es** (gebaut in 5.39.0, 2026-11-30; das Film-Werkzeug merkt selbst, welche Leiste ein Video zeigt, `"panel"` in
   `<id>.json`; die Schilder erscheinen, sobald der Workflow „Video guide“ alle Videos neu aufgenommen hat): die App schickt `ui=v2` bzw. `ui=classic` in der Adresse der Anleitung mit (`guide.js` `guideSrc`,
   wie heute `lang`); die Seite (`tools/guide/page.html`) bekommt den Schalter, die Schilder, den Hinweis im Abspieler und nimmt das
   Video der eigenen Leiste, sonst das andere (wie heute bei der Sprache). Ohne neue Videos schon nützlich (Bild 3, 6).
2. **Zweimal filmen, Probe mit den Fenster- und Tür-Videos** (gebaut in 5.41.0, nachts 2026-11-30, der Besitzer: „konzentrier dich erstmal
   auf die Fenster und Türen und schau, was alles nicht geht … den Rest können wir dann morgen früh machen“): ein Clip sagt, dass er die Leiste zeigt; das Film-Werkzeug dreht ihn
   dann zweimal (`<id>.mp4` und `<id>.v2.mp4`, `guide.json` je Sprache und Leiste); Hilfen wie „Abschnitt aufklappen“ tun in
   „Klassisch“ nichts, damit ein Drehbuch für beide reicht. Der Besitzer schaut die Probe an.
3. **Der Rest in Portionen** (Räume, Treppen, Dach, Garten …); ein Test passt auf, dass kein Video mit Leiste nur in einer Ansicht
   gefilmt wird. Der Workflow „Video guide“ braucht dann mehr Teile gleichzeitig; „Für ohne Internet speichern“ lädt nur die eigene Leiste.

## Checkliste für jedes Video, das zweimal gefilmt wird (Schritt 2 und 3)

Der Besitzer (2026-11-30, vor dem Start): „wenn du eine Einstellung im alten schaust und eine Einstellung im neuen schaust … dass es im
neuen nicht möglich ist, dass du das dann dort einbauen musst“.

- [ ] Jede Einstellung, die das Video in „Klassisch“ zeigt, in „✨ Neu“ suchen (auch mit „🔍 Einstellung suchen“).
- [ ] Fehlt sie in „✨ Neu“, geht sie dort nicht oder anders (anderer Wert, kein Knopf, versteckt hinter einem Abschnitt, der nie
      aufgeht): **in „✨ Neu“ einbauen** bzw. reparieren, nicht im Video umgehen. Mit Browser-Test, der es in „✨ Neu“ prüft.
- [ ] Umgekehrt: kann „✨ Neu“ etwas, das „Klassisch“ nicht kann, bekommt das Video in „Klassisch“ einen Satz, wo es das gibt.
- [ ] Jeden Fund unten in die Liste „Gefunden beim Vergleichen“ schreiben (was, welches Video, repariert in welcher Version).
- [ ] Untertitel, Beschreibung und Suchwörter (`tags.py`) des Videos passen zu beiden Fassungen.

## Gefunden beim Vergleichen

Schritt 2 (2026-11-30/12-01, nachts, Fenster und Türen; die Videos `window-setup`, `window-tilt`, `window-fixed`, `window-stacked`,
`door-shutter`, `light-well`, `entrance` mit beiden Leisten gefilmt; dazu jedes Feld von 11 Türen und Fenstern der Demo verglichen:
Fenster, Doppel- und Balkonfenster, bodentief, Kellerfenster, Gauben- und Dachfenster, Türen, Schiebetür, Garagentor):

- **Anzahl Flügel nur bis 4** (Fenster, „Flügel & Öffnen“): „Klassisch“ geht bis 8. Repariert in 5.41.0: ab 4 immer einer mehr, bis 8
  (`paneCountChoices` in `uiv2.js`, Browser-Test `79_ui_v2`).
- Sonst fehlt nichts: was „Klassisch“ zeigt und „✨ Neu“ nicht direkt, sind die Flügel-Felder (Anzahl, Richtung, Anschlag je Flügel,
  „Fest“). „✨ Neu“ zeigt sie bewusst als Bild des Fensters (antippen, Menü), „Fest“ über den Flügel oder die Fensterart
  „Festverglasung“; „Löschen“ steht oben im Kopf.
- Für die Videos selbst: die Vorbereitung (neues leeres Haus) nimmt die Häuserliste von „Klassisch“; „✨ Neu“ hat „＋ Haus“ in der
  Leiste über dem Baum. Darum wird erst nach der Vorbereitung auf „✨ Neu“ umgeschaltet (sie ist nicht im Video).

## So entstehen die Bilder

```bash
# die Seite der Anleitung mit den echten Vorschaubildern (nur .jpg und .json, keine Videos)
git init gv && cd gv && git remote add origin https://github.com/BuRnEd4AiM/HA-Floorplanner.git
git fetch --depth 1 --filter=blob:none origin guide-videos && git sparse-checkout set --no-cone '/de/*.jpg' '/de/*.json' && git checkout FETCH_HEAD && cd ..
mkdir -p vids/de && for f in gv/de/*.json; do id=$(basename $f .json); cp $f gv/de/$id.jpg vids/de/; : > vids/de/$id.mp4; done
python3 tools/make_guide.py --site site --videos vids
cd demo && npm ci && node build.mjs && cd ..
python3 docs/ideen-5.39/v2_stills.py site/de           # Standbilder mit der neuen Leiste (braucht playwright und pillow für Python)
(cd site && python3 -m http.server 8765 --bind 127.0.0.1) &
node docs/ideen-5.39/make_pictures.cjs <ordner>
python3 docs/ideen-5.39/to_jpg.py <ordner> docs/ideen-5.39
```
