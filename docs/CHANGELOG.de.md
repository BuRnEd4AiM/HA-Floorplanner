# Änderungen (deutsch)

Die deutsche Fassung von [CHANGELOG.md](../CHANGELOG.md), für den Zeitstrahl (`tools/make_timeline.py`). Jede neue Version kommt in beide Dateien, mit denselben Abschnitten und denselben Punkten (Neu = Added, Verbessert = Changed, Repariert = Fixed, Entfernt = Removed); `tests/test_make_timeline.py` prüft das.

## [5.44.0] - 2026-12-25
### Neu
- **🌧 Neue Wettereffekte über der 3D-Ansicht, je Gerät wählbar in ⚙ → „Wettereffekte auf diesem Gerät“** (#870, danke an @SunFloat, der es gebaut hat): Regen, Schnee und Hagel fallen jetzt im Raum vor der Kamera, von jeder Seite in der richtigen Perspektive, schräg im Wind der Wetter-Entität. **Tropfen landen auf der Scheibe**: sie platschen auf, haften, verbinden sich und laufen, wenn sie schwer genug sind, ruckweise herunter und lassen kleine zurück; jeder ist eine kleine Linse, in der das Haus dahinter auf dem Kopf steht (⚙ → „Regentropfen auf der Scheibe“: Keine, Wenige, Normal, Viele). **Die Sonne steht da, wo sie wirklich steht**, nach Uhrzeit, Ort des Zuhauses und Norden des Plans: sie wandert über den Himmel, wenn man das Haus dreht, das Haus verdeckt sie (nur ein Hauch ihrer langsam drehenden Strahlen fällt darüber), und steht sie hinter der Kamera, liegt das Haus in warmem Licht. Nebel zieht in Schwaden, Wind trägt Blätter mit (im Frühling Blüten, im Herbst bunte; ab 39 km/h auch bei jedem anderen Wetter außer Schnee und Nebel), und ein Gewitter erhellt ab und zu die Wolken, ein weiches Leuchten mit mindestens sieben Sekunden Abstand, nie ein Flackern.
  Schonend für das Gerät: alles wird auf zwei eigene kleine Bilder gezeichnet, die 3D-Ansicht ruht weiter; ist die Seite verborgen oder verdeckt, wird nichts gezeichnet. „Automatisch“ nimmt am Computer alle Effekte, auf Handys und Tablets weniger Teilchen und 30 Bilder pro Sekunde und das einfache Muster wie bisher im Leistungs-Modus *Schnell*, bei „Bewegung reduzieren“ und ohne WebGL 2; ein Gerät, das nicht mitkommt, geht von selbst eine Stufe zurück. „Voll“, „Sparsam“, „Einfach“ und „Aus“ lassen sich auch wählen (`weatherfx.js`, `weatherfxui.js`; `?wxfx=` und `?wxglass=` in der Adresse, in der Demo auch `?wind=50`).

## [5.43.1] - 2026-12-12
### Repariert
- **▲ „＋ Außentreppe an die Haustür“ fand keine Tür, wenn das Plateau auf der Wandmitte gezeichnet war** (#856, gefunden beim Prüfen von 249.4): ein Plateau, das man von Hand unter ein Haus zeichnet, rastet mit seinen Ecken auf der Mitte der Wände ein, die Haustür liegt dann genau auf seinem Rand. Es zählten nur Türen, deren Mitte im Plateau lag, und die Treppe musste weiter draußen anfangen als diese Mitte: „Keine Tür nach draußen auf diesem Plateau gefunden“, keine Treppe. Jetzt zählt eine Tür, wenn das Plateau bis an ihre Wand reicht (halbe Wand und 2 cm), und die Treppe steht vor der Wand, mindestens an ihrer Außenseite, nie in ihr; ein Plateau etwas über die Wände hinaus, wie es „▲ Plateau unter das Haus“ anlegt, bekommt sie wie bisher an seinem Rand. Eine Terrasse, die an der Außenseite der Wand anfängt, bekommt die Treppe an ihrem äußeren Rand vor der Tür, und so eine Tür bekommt keine zweite Treppe von „⛰ Gelände“ (`levels.js`).

## [5.43.0] - 2026-12-09
### Verbessert
- **⚙ → Allgemein → „Symbole: Icons“ jetzt überall** (Phase 2 von #864/#865; der Besitzer: „den Rest mach ich … standardmäßig bleiben wir auf Emojis, sodass die Videos nicht geändert werden müssen“): mit „Icons“ ist jedes übrige Emoji der Seite auch ein Material Design Icon: die Knöpfe und Anzeigen oben (🎬 Anleitung, 🗄 Backup, 🛡 Alarm, 💡 Lichter an, 📋 Geräte, 📷 Bewegung, 📡 Funk), Sonne, Mond und Wetter, die Schilder in der 3D-Ansicht, die Raum-Kacheln, die Szenen-Leiste, „🔘 Knöpfe“, die Zeilen der Raumkarte (Lampen, Szenen), der Inhalt jeder Seite (☀ Heute, ⚡ Energie, 🧺 Haushalt …), die Handy-App, ⚙ und der Bearbeiten-Modus. `icons.js` tauscht jedes Emoji mit Icon in den Texten, solange Icons an sind, auch was eine Seite später zeichnet (bevor es zu sehen ist), und setzt mit „Emojis“ alle wieder ein, ohne Neuladen; der graue Hinweis eines Feldes verliert sein Emoji („🔍 Suchen …“), die drei Symbole aus dem Stylesheet werden auch Icons. 246 Emojis haben ihr Icon, alle aus dem Satz von Home Assistant (`static/iconset.js`, gemacht von `tools/make_iconset.mjs` aus @mdi/js 7.4.47, 81 KB); ein Test schlägt fehl, wenn ein neues Emoji des Add-ons keins hat. So bleiben: die Auswahl einer Aufklappliste (sie zeigt kein Bild), der 2D-Plan, Farbmuster und Bodenbeläge (🔵 ⬜ 🪵 …, da geht es um die Farbe) und Push-Nachrichten. Voreingestellt bleibt „Emojis“, die Videos der Anleitung bleiben, wie sie sind. Der Chip für leere Batterien auf Start zeigt 🪫 statt 🔋.

## [5.42.0] - 2026-12-09
### Neu
- **⚙ → Allgemein → „Symbole: Emojis | Icons“** (Phase 1 von Icons statt Emojis, #864, #865, danke an @SunFloat, der es gebaut hat): mit „Icons“ zeigen die obere Leiste (✎ ↶ ↷ ⚙, Suche, Sprache, die Schließen-Knöpfe der Fenster), die Reiter unten (auch die Leiste der Handy-App), die Köpfe der Seiten, die Gruppen in ⚙, die Raumkarte (ihr Symbol, Werte und Reiter), die Raumliste und die Chips auf Start Material Design Icons, dieselben wie Home Assistant, gefüllt, in der Textfarbe (hell, dunkel und holo gleich); die Werkzeugleiste behält ihre eigenen Linien-Symbole. Voreingestellt bleibt „Emojis“, solange die übrigen Teile nachkommen, und der Schalter geht in beide Richtungen ohne Neuladen. Nur die gebrauchten Icons sind als SVG-Pfade dabei (`static/icons.js`, kein CDN, kein Build-Schritt); die Emojis bleiben in der Seite und in den Texten der Sprachen und werden beim Zeichnen getauscht, ein Emoji ohne Icon (z. B. das Symbol einer eigenen Seite) bleibt, wie es ist. Die Namen für Vorleseprogramme (`aria-label`, `title`) bleiben; Push-Nachrichten und die Schilder in der 3D-Ansicht behalten ihre Emojis. Vor dem Übernehmen verschwand eine Zahl an einem Reiter (die fertigen Maschinen auf 🧺 Haushalt), sobald irgendeine Einstellung gespeichert wurde, auch mit „Emojis“ (#866): jetzt wird nur das Symbol getauscht, was danach steht, bleibt.

## [5.41.6] - 2026-12-07
### Repariert
- **🧩 Die Dashboard-Karte sagte einem Benutzer ohne Admin-Rechte „Unauthorized“** (#861, FrankBecker: „Dashboard card shows "Home Assistant lässt diesen Benutzer das Add-On nicht öffnen. Unauthorized" for a non-admin user. The add-on panel (sidebar/Ingress) works for the same user“, ein eingeschränkter Tablet-Benutzer, Home Assistant 2026.12): die Karte fragte den allgemeinen Befehl von Home Assistant für den Supervisor (`supervisor/api`) nach der Adresse des Add-ons und einer Ingress-Sitzung. Seit Home Assistant 2026.12 dürfen das nur noch Admins; die Seitenleiste nimmt die eigenen Befehle von Home Assistant für Ingress (seit 2026.11), die jeder Benutzer für ein Add-on nehmen darf, dessen Seite nicht nur für Admins ist. Jetzt fragt die Karte auch diese (`supervisor/ingress/info`, `/session`, `/validate_session`), genauso wie die Seitenleiste; mit einem Home Assistant vor 2026.11, der sie nicht kennt, fragt sie wie bisher. Bekommt ein Benutzer ohne Admin-Rechte trotzdem keinen Zugang, sagt die Meldung, wie die Karte das Add-on findet (in der Seitenleiste oder über die Option `addon`) und welche Namen sie versucht hat. Die Karte in HACS aktualisieren (*3D Floorplan Card*), dann den Browser neu laden; am Add-on selbst ist nichts neu.

## [5.41.5] - 2026-12-02
### Repariert
- **🏠 Eine niedrige Wand neben dem Haus wurde unter einem Dach auf Kniestock weggeschnitten** (#858, rhiermei: „Seit dem Update von 5.38.0 auf 5.41.4 fehlt bei unserem Balkon die Betonbrüstung“): steht das Dach auf einem Kniestock (ausgebauter Dachstuhl, #260), werden die Wände darunter dort abgeschnitten, wo sie an die Dachschrägen stoßen. Das Hauptdach galt dabei überall, als ginge seine Schräge unsichtbar über die Traufe hinaus bis zum Boden weiter: eine niedrige Wand neben dem Haus außerhalb des Dachs, wie die 0,9 m hohe Betonbrüstung eines Balkons, wurde schräg oder ganz weggeschnitten. Jetzt schneidet ein Dach nur über seiner Größe mit dem Überstand (wo eine Traufe weiter hinausreicht, ein Absatz oder ein Balkon unter dem Dach, so weit wie sie); außerhalb aller Dächer wird nichts abgeschnitten. Unter dem Überstand schneidet die Schräge weiter, die Wände des Hauses werden wie bisher abgeschnitten, ein Flachdach schneidet wie bisher nichts (`attic.js`, `atticclip.js`). Der Fehler war da, seit es den Kniestock gibt (3.52.0), er ist nicht neu in 5.41.

## [5.41.4] - 2026-12-01
### Repariert
- **🏠 Ein Balkon unter dem Hausdach verschob den First** (#848, Mario in #786: „der First des Daches (also höchster Punkt) nicht in der Mitte des Hauses“): mit „Hausdach reicht darüber“ (5.32.0) zählte der Balkon für die Größe des Dachs wie ein Raum, das Dach wurde um die Tiefe des Balkons breiter, und der First eines Satteldachs, immer in dessen Mitte, rückte um die halbe Balkontiefe zum Balkon hin (bei seinem 1,35 m tiefen Balkon fast 70 cm). Schob man das Dach von Hand, bis der First wieder in der Mitte lag, reichte es vorne genauso weit hinaus, über das Vordach der Haustür. Jetzt bleibt der First über der Mitte des Hauses, und nur die Dachseite über dem Balkon reicht weiter hinaus, über den Balkon (ein Absatz ihrer Traufe wie bei „Absätze“, diese Seite ist deshalb etwas flacher); die andere Seite bleibt, wie sie war. Ein Balkon an einem Giebel macht den First wie bisher länger; ein Walm-, Pult- oder Flachdach nimmt den Balkon wie bisher in seine Größe (`roofover.js`). Ein Dach, dessen Größe von Hand festgelegt ist, bleibt, wie es ist: „Größe selbst festlegen“ ausschalten, dann folgt es wieder dem Haus.
- **▲ Eine Lücke zwischen Keller und Erdgeschoss auf einem Plateau** (#849, Mario in #786, sein Bild „Abstand KG zu EG“: „zwischen KG und EG eine Lücke“, „die Wände von oben bis unten durchgängig verputzt“): ein Plateau hebt das Erdgeschoss und alles darüber an, der Keller bleibt in der Erde (#713). In „Ganzes Haus“ ohne „Aufeinander“ stehen die Etagen ohne Decken übereinander, unter jeder eine kleine Lücke; zwischen Keller und Erdgeschoss war sie um die Höhe des Plateaus größer (bei ihm 65 cm mehr), und wo die Erde aufgeschnitten ist, schaute man dort in den Keller. Mit „Aufeinander“ füllte die Decke diese Höhe als dickes graues Band. Jetzt füllt ein Sockel in der Farbe der Fassade die Höhe des Plateaus unter dem Erdgeschoss, die Kellerwand geht bis zu ihm hinauf; die Lücke bzw. die Decke zwischen Keller und Erdgeschoss ist so groß wie zwischen den anderen Etagen.

## [5.41.3] - 2026-12-01
### Verbessert
- **🏠 Das Dach hat am Rand eine Dicke** (der Besitzer zu Marios Bildern in #786: „das Dach wirklich nur ein Strich ist, also überhaupt keine Dicke hat, das sieht nicht so geil aus“): das Dach war eine einzige Fläche, von der Seite nur ein dünner Strich. Jetzt hängt unter seinem äußeren Rand ein 20 cm breites Band, an der Traufe, am Giebel (bis zum First und wieder hinunter), an der hohen Seite eines Pultdachs und am Rand eines Flachdachs, in der Farbe des Dachs etwas dunkler, wie Traufbrett und Ortgang an einem echten Dach. Die weiteren Dächer (Flügel, Vordach) und die kleinen Dächer der Gauben haben es auch (12 cm). Um die Löcher unter Gauben und Dachfenstern nichts (`roofedge.js`).

### Repariert
- **🔆 Ein Lichtschacht am Plateau machte ein Loch hinein** (#844, der Besitzer zu Marios Bildern in #786: „da scheint das Plateau aufgeschnitten worden zu sein und erzeugt dadurch ein Loch oder Abstand“): „▲ Plateau unter das Haus“ reicht 21 cm über die Außenwand hinaus, ein Lichtschacht 50 cm. Der Schacht nahm den Boden unter seiner Mitte, den Rasen: er stand unten auf dem Rasen vor der Mauer des Plateaus, obwohl das Fenster dahinter liegt, und die Oberseite des Plateaus war über dem ganzen Schacht aufgeschnitten, ein Schlitz an der Wand zum Hineinschauen. Jetzt zählt ein Plateau direkt vor dem Fenster: der Schacht reicht bis 10 cm über seine Oberseite, und wo er über das Plateau hinausreicht, geht dessen Mauer um ihn herum. Ein Plateau wird nur dort aufgeschnitten, wo wirklich ein Schacht durch es nach oben kommt.
- **🔆 Durch den Gitterrost eines Lichtschachts auf einem Plateau sah man auf eine Steinplatte**: die Abdecksteine des Plateaus (eine Platte unter seiner ganzen Oberseite) hatten über dem Schacht kein Loch, auch bei einem breiten Plateau. Jetzt sind sie dort offen, man schaut in den Schacht hinunter.

## [5.41.2] - 2026-12-01
### Repariert
- **Die Listen im Ablauf-Editor und im Szenen-Editor sprangen nach oben** (#842, gefunden, als das englische Video „flow“ der Anleitung den falschen Baustein angeklickt hat): Beide Editoren zeichnen nach jeder Änderung ihren ganzen Inhalt neu, der Ablauf-Editor auch alle 20 Sekunden. Jede Liste fing dann wieder oben an: die Bausteine links (nach unten gescrollt zu „Rollladen“ unter „Dann …“), die Einstellungen und die Geräteliste rechts, ein weit unten angehaktes Licht in einer Szene. Jetzt bleibt jede Liste da stehen, wo sie war (`scrollkeep.js`); die Einstellungen rechts nur, solange derselbe Baustein gewählt ist, ein anderer Baustein beginnt oben in seinen Einstellungen, ein anderer Ablauf oder eine andere Szene oben. Ein weit unten angehaktes Gerät rückt im Ablauf-Editor nach oben (die gewählten zuerst): die Liste zeigt es dann; in einer Szene verlässt ein genommenes Gerät die Liste und die darunter rücken eins hoch; die Liste einer anderen Geräteart beginnt oben.

## [5.41.1] - 2026-12-01
### Repariert
- **▲ Zwei Plateaus übereinander: ein Haus auf seinem Plateau auf einem erhöhten Grundstück** (#833, der Besitzer: zwei Grundstücke nebeneinander, das zweite 40 cm höher und oben auch Rasen; darauf das zweite Haus auf einem eigenen Plateau, die Garagen daneben nur auf dem erhöhten Rasen: „der nimmt nicht das Plateau mit hoch und er geht auch in Räume rein“):
  - **Das kleinere Plateau liegt immer auf dem größeren**, egal welches zuerst gezeichnet wurde. Bisher lag das zuletzt gezeichnete oben: der erhöhte Rasen, nach dem Plateau des Hauses gezeichnet, deckte es zu, das Haus ging nur 40 cm hoch, und die Platten seines Plateaus lagen mitten in seinen Räumen. Im 2D-Plan liegt das kleinere Plateau auch über dem größeren und lässt sich antippen. „Höhe über dem Rasen“ zählt weiter vom untersten Rasen (das Haus 30 cm über dem erhöhten Rasen: 0,70 m).
  - **Rasen, Wege und Plateaus scheinen nicht mehr durch den Boden der Räume**: die Flächen des Grundstücks lagen auch unter den Räumen, und von der Seite gesehen gewannen sie gegen den Boden (die Garage auf dem erhöhten Rasen war innen grün, ein Raum auf einem Plateau zeigte dessen Platten). Jetzt haben sie unter den Räumen des Erdgeschosses ein Loch, wie über einem Lichtschacht.
  - **„＋ Außentreppe an die Haustür“ fängt auf dem erhöhten Rasen an**: auf einem Plateau, das auf einem tieferen steht, begann die Treppe unten auf dem untersten Rasen, und ihre unteren Stufen steckten im Boden; jetzt steht sie auf dem tieferen Plateau und ist nur so hoch wie die Stufe zwischen beiden (hier 30 cm, 2 Stufen). Eine Außentreppe, die von einem tieferen Plateau auf ein höheres führt, steht auf dem tieferen; sonst alles wie bisher.

## [5.41.0] - 2026-12-01
### Neu
- **🎬 Die Fenster- und Tür-Videos der Anleitung auch mit „✨ Neu“** (Schritt 2 des Plans in docs/ideen-5.39; der Besitzer: „konzentrier dich erstmal auf die Fenster und Türen und schau, was alles nicht geht“): „Ein Fenster einstellen“, „Fenster mit zwei Kontakten“, „Fenster mit fester Scheibe“, „Fenster über der Tür“, „Rollladen an der Schiebetür“, „Lichtschacht“ und „Eingang: Außentreppe und Vordach“ werden jetzt zweimal gefilmt, mit „Klassisch“ und mit „✨ Neu“ (dort die Flügel im Bild des Fensters, die Abschnitte aufgeklappt, wie man es selbst tut). Die Anleitung zeigt jedem die Fassung seiner Leiste (5.39.0); das Schild „Klassisch · ✨ Neu kommt noch“ verschwindet bei diesen. Das Film-Werkzeug filmt einen Clip mit `both=True` zweimal (`tools/guide/recorder.py`, `--ui` zum Ausprobieren).

### Repariert
- **✨ Neu: ein Fenster hatte höchstens 4 Flügel** (gefunden beim Vergleichen beider Leisten für die Videos): „Klassisch“ erlaubt bis 8 („Anzahl Flügel“). Unter „Flügel & Öffnen“ bietet die Anzahl ab 4 jetzt immer einen mehr an, bis 8. Jedes andere Feld der Türen und Fenster gibt es auch in „✨ Neu“ (einzeln verglichen bei 11 Türen und Fenstern der Demo; die Liste in docs/ideen-5.39).

## [5.40.0] - 2026-11-30
### Neu
- **🧱 Ein Speicher: eine Decke nur über einem Teil des Dachgeschosses** (#786, Mario: „es gibt noch eine Betondecke über dem Dachgeschoß, aber nur auf der einen Seite, wo nicht das Treppenhaus sitzt … sodass der hintere Teil offen bleibt“; die Wahl des Besitzers aus den Beispielbildern in docs/ideen-5.40): ein Raum auf der Dach-Etage (Dachstuhl, Spitzboden) war schon die Decke über dem Geschoss darunter, so weit er gezeichnet ist, aber mit dem Dach auf einem Kniestock lag diese Decke höher als die Schrägen und ragte wie ein Brett aus dem Dach. Jetzt werden die Decke und der Boden des Raums an den Dachschrägen abgeschnitten, wie die Wände unter dem Dach (#260), in jedem Design (auch im Hologramm); was nicht gezeichnet ist, bleibt offen bis unters Dach, eine Luke wird eine „Bodenöffnung“. Das Panel des Raums sagt das („🧱 Ein Raum auf der Dach-Etage ist auch die Decke über dem Geschoss darunter …“), in „✨ Neu“ im ersten Reiter, „🔍 Einstellung suchen“ findet es. Ein Video in der Anleitung: „Speicher: eine Decke nur über einem Teil des Dachgeschosses“.

## [5.39.1] - 2026-11-30
### Repariert
- **📱 „Benutzer & Tablets“ in den Einstellungen war am Handy leer** (#829, der Besitzer an seinem iPhone als Admin: „Eigentlich sollte doch dann dort was drin sein, oder? Weil ich bin Admin“): seit #299 (3.63.0, „Handy: nur anzeigen“) war die Gruppe am Handy ausgeblendet, aber die Liste der Einstellungen am Handy (5.23.0) hatte ihren Knopf behalten, und ein Tipp öffnete eine leere Seite mit nur „‹ Einstellungen“ und „Schließen“. Jetzt richtet ein Admin Benutzer und Tablets am Handy ein wie am PC. Am Handy ist jeder Benutzer vier Zeilen (der Benutzer mit ⚙ und ×, dann Raum, Ansicht und Start, jede so breit wie der Bildschirm; vorher war „Nur 3D“ zu „Nu…“ abgeschnitten), ein Strich zwischen zwei Benutzern, und die Felder des Gast-Zugangs stehen unter ihrer Beschriftung, statt rechts hinauszuragen.
- **📱 Die Seite 🌡️ Klima ließ sich am Handy seitlich verschieben** (#830, der Besitzer: „dass man da so rausscrollen kann … das sollte ja so sein, dass es nicht rausscrollt“): ihre Reihe Knöpfe oben (Räume / Heiz-Regeln, Heizplan, Sonnenschutz, Protokoll) brach nicht um und machte die Seite breiter als den Bildschirm. Jetzt brechen die Knöpfe in eine zweite Reihe um. Jede Seite der Handy-App geprüft, im normalen und im Glas-Design: nur Klima war betroffen.

## [5.39.0] - 2026-11-30
### Neu
- **🎬 Die Video-Anleitung richtet sich nach deiner Leiste: „Klassisch“ oder „✨ Neu“** (der Besitzer: „viele Anleitungen [sind] im klassischen Modus verfilmt … dass die Anleitungen merken, ob du das neue oder alte benutzt, und dann dementsprechend das anpassen“; seine Wahl aus den Beispielbildern in docs/ideen-5.39): 🎬 Anleitung sagt der Anleitung jetzt, mit welcher Leiste dieses Gerät bearbeitet (ein Handy hat immer die klassische). Oben in der Anleitung ein neuer Schalter „Leiste: Klassisch | ✨ Neu“ neben DE / EN (gemerkt wie die Sprache; im Internet ohne die App geöffnet fragt eine Zeile, welche Leiste man benutzt). Jedes Video, das die Leiste rechts zeigt, trägt ein Schild: „Klassisch“, „✨ Neu“, oder für jemanden mit „✨ Neu“ „Klassisch · ✨ Neu kommt noch“ (Videos ohne die Leiste, z. B. Licht schalten, haben keins: sie sehen für alle gleich aus). Unter dem Video sagt eine Zeile, welche Leiste es zeigt, „▶ Dasselbe mit …“, wenn es beide gibt. Das Film-Werkzeug merkt selbst, welche Leiste ein Video zeigt (der Dach-Editor sieht in beiden gleich aus und zählt als keine). Die Videos mit beiden Leisten kommen als Nächstes, zuerst Fenster und Türen; bis dahin bleibt jedes Video, wie es ist, jetzt mit seinem Schild.

## [5.38.0] - 2026-11-30
### Neu
- **🏠 Gauben mit eigener Farbe, z. B. Blech bei rotem Ziegeldach** (#823, rhiermei: „Das Hauptdach unseres Hauses ist mit roten Ziegeln gedeckt, die Gauben sind dagegen komplett mit Blech verkleidet (silbern / zinkgrau) – sowohl das Gaubendach als auch die Seitenwangen und die Front um die Fenster“): bisher nahmen die Dächer der Gauben immer Farbe und Deckung des Hauptdachs, etwas dunkler, und ihre Wände hatten immer eine helle Farbe. Im Dach-Editor unter „🎨 Farbe & Deckung“ gibt es einen neuen Teil „Gauben“: der Haken „Gaubendächer mit eigener Farbe & Deckung“ gibt allen Gauben eine eigene Farbe und Deckung (z. B. Zinkgrau mit Stehfalz), und „Wangen & Front der Gauben“ ist „Wie Fassade“ oder „Blech“ mit eigener Farbe (Zinkgrau, Silber, Anthrazit, Kupfer …; ohne: die eigene Farbe der Gauben). Unter „Auf dem Dach“ hat jede Gaube dasselbe für sich: „Eigene Farbe & Deckung (nur diese Gaube)“ und „Wangen & Front“ („Wie alle Gauben“, „Wie Fassade“, „Blech“); ihre Zeile in der Liste zeigt 🎨, das Dach von oben ihre Farbe. Das Blech an Wangen und Front hat senkrechte Stehfalze. Nichts eingestellt: wie bisher. Auch im JSON-Import, wie im Issue vorgeschlagen: an einer Gaube `"look": { "color": "#a9aeb3", "cover": "metal" }`, `"cheeks": "metal"`, `"cheekColor"`; für alle Gauben am Dach `"dormerLook"`, `"dormerCheeks"`, `"dormerCheekColor"`. Zwei neue Farben für jedes Dach: Silber und Kupfer. Ein Video in der Anleitung: „Gauben mit eigener Farbe (z. B. Blech)“.

### Verbessert
- **Die Wände der Gauben wirklich wie die Fassade**: ihre Front und die Wangen waren immer ein helles Beige; jetzt nehmen sie die Farbe der Außenwände (⚙ → Haus außen: heller bei anthrazit Fenstern) und die Verkleidung der Fassade (Putz, Holz, Schiefer …), wie die Giebelwände.
## [5.37.6] - 2026-11-30
### Repariert
- **Ein weiteres Dach (z. B. ein Vordach) ließ sich nicht löschen** (#824, Mario in #786: er hat ein Vordach als weiteres Dach auf der Etage „Dach“ gebaut und tiefer gesetzt, „kann ich nicht mehr löschen, egal was ich mache“): Entf und das Werkzeug „Löschen“ meldeten „Gelöscht · ↶ Rückgängig“, aber das Dach blieb; nur das kleine „×“ oben an seiner Karte in „Mehr Dächer“ nahm es weg. Jetzt löschen Entf, das Werkzeug „Löschen“ (in 3D und im 2D-Plan) und „Alle löschen“ (mehrere ausgewählt) ein weiteres Dach oder Vordach, und ↶ holt es zurück. Das angeklickte Dach hat unter seiner Karte einen roten Knopf „🗑 Dieses Dach löschen“, im klassischen Panel und in „✨ Neu“. Entf auf dem Hauptdach löscht nichts und sagt, warum: es geht nur mit der Etage weg („Etage verwalten“ → „Etage löschen“).

## [5.37.5] - 2026-11-29
### Repariert
- **🩺 Haus-Check: ein Batteriespeicher hieß „Batterie wechseln“** (#820, pabloesplendido: „bei einem Solar-Heimspeicher ist Entladen bis etwa 10 % ganz normaler Alltag, darum steht er dauernd als dringende ‚Batterie wechseln'-Warnung da“): jede Batterie mit 20 % oder weniger galt als leer, auch eine, die sich selbst wieder lädt. Jetzt ist ein Akku an einem „Batteriespeicher“, an den anderen Strom-Geräten (Wechselrichter, Solarpanel, Wallbox: eine Solarbank ist in Home Assistant ein Gerät mit ihrem Akku), an einem Saug- oder Mähroboter, einem E-Auto, einem E-Bike oder einem Handy (Device Tracker) nie leer: kein „Batterie wechseln“ im 🩺 Haus-Check, kein Orange an „📋 Geräte“, nicht mitgezählt auf ☀ Heute und bei der Sprachsuche („welche Batterien sind leer“). Die Geräte-Übersicht zeigt seinen Stand weiter (🔋 9 %), unter „Batterie“ nach den Batterien zum Wechseln.

### Verbessert
- **🔕 „Nicht überwachen“ stoppt auch die Batterie-Warnung** (der Besitzer zu #820: „dieses Gerät nicht zählen“): ein Gerät, eine Tür / ein Fenster oder eine ganze Etage mit dem Haken „🔕 Nicht überwachen“ (#780) meldet auch kein „Batterie wechseln“ mehr, für alles andere, dessen Batterie man nicht wechselt (ein Batteriespeicher als einfacher Sensor gezeichnet …). Die Zeile unter dem Haken sagt das; in „✨ Neu“ findet „🔍 Einstellung suchen“ den Haken mit „Batterie“.

## [5.37.4] - 2026-11-28
### Repariert
- **📱 Handy, ganzes Haus: die Kärtchen der Etagen ragten links aus dem Bild** (#816, gefunden beim Filmen der TikTok-Clips; der Besitzer: „Fix die Bugs mal“): man sah nur „…eschoss“. Die Kärtchen halten Abstand zum Strom-Bild und zu den Himmels-Chips oben rechts (`#sideStack`); am Handy liegt dieser Bereich quer oben unter der Leiste, und seine ganze Breite zählte als Spalte rechts, darum kamen die Kärtchen links neben das Haus und aus dem Bild. Jetzt zählt nur ein Bereich, der rechts steht (`sideReserve` in `floorcards.js`), und das unterste Kärtchen („Keller“) liegt nicht mehr unter den Raumkacheln, auch am PC nicht.
- **📱 Die Karte einer Lampe lag hinter der offenen Raumkarte** (#817): Am Handy ist die Raumkarte ein Blatt über der unteren Hälfte; eine Lampe im 3D angetippt öffnete ihre Karte dahinter, und in „Glas dunkel“ / „Glas hell“ schien ihre Schrift durch die Knöpfe der Raumkarte. Die Karte des Geräts liegt jetzt über der Raumkarte, und in den Glas-Designs ist sie festes Glas (über der Raumkarte ganz deckend).

### Verbessert
- **📱 Die TikTok-Clips erneuert** (der Besitzer, 2026-11-28: „vom Aussehen hat sich alles verändert“, „dieses Zoomen am Handy, das mach mal bitte nicht“; nur Werkzeuge): Die Hochkant-Filme haben keine Lupe und kein Zoomen mehr, die Clips filmen jede Szene in einem fast quadratischen Fenster, damit die App das Bild füllt, alles in „Glas dunkel“, drei neue Clips (🍏 Glas, 📷 Kameras und Bildkarten, 📱 die Handy-App), die sechs schon geposteten auf der Trailer-Seite mit „✓ schon gepostet“. Szenen, die mit der heutigen App hängen blieben (Licht, Handy, Abläufe, Dashboards), und die Videos der Anleitung „Am Handy: Haus, Räume und Licht“ und „… die Karte eines Raums“ gehen wieder.

## [5.37.3] - 2026-11-27
### Repariert
- **Das Menü „⋯“ oben war zu durchsichtig** (der Besitzer: „evtl bisl zu durchsichtig“): Im Design „Glas dunkel“ / „Glas hell“ nahm das Menü die durchsichtige Farbe der Glas-Flächen, das 3D-Bild und die Knöpfe dahinter schienen durch die Schrift. Jetzt hat es die feste Glasfarbe und zeichnet das Dahinterliegende weich, in jedem Design.

### Verbessert
- **🍏 Glas nur in der Live-Ansicht** (der Besitzer: „im Bearbeitungsmodus sollte nicht das Design angewandt werden“): Mit „Glas dunkel“ / „Glas hell“ sieht der Editor („Bearbeiten“) jetzt aus wie „Dunkel“ / „Hell“, ohne das weiche Bild, die Kapseln und die durchsichtigen Flächen; das Glas kommt wieder, sobald du auf „Live“ wechselst (`glassShown` in `glasstheme.js`).

## [5.37.2] - 2026-11-26
### Verbessert
- **🍏 Glas: Szenen und Reiter schweben als eine Kapsel über dem 3D-Bild** (der Besitzer nach 5.37.0: der Streifen unten „verkleinert komplett das Bild … macht den Bildschirm noch kleiner … dass dieser Balken sich als Hintergrund an die Icons schmiegt … leicht durchsichtig“; seine Wahl in docs/ideen-5.37, Bilder 20–23: „Szenen und Reiter in eine Kapsel“): am Tablet oder PC in „Glas dunkel“ / „Glas hell“ laufen das 3D-Bild und die Seiten bis ganz nach unten; Szenen und Reiter liegen darauf in einer Kapsel aus Milchglas, nur so breit wie die längere der beiden Reihen, leicht durchsichtig. Die anderen Designs und die Handy-App (mit ihrer eigenen schwebenden Leiste) bleiben, wie sie waren; beim Bearbeiten der Reiter sind die Leisten wie bisher (`glassdock.js`).

## [5.37.1] - 2026-11-26
### Repariert
- **Tablet: die Raumkacheln lagen über den Knöpfen „Normal · Temp. · Feuchte …“** (#812, der Besitzer zu den Beispielbildern 19 und 22 in docs/ideen-5.37: „da überlappt ja alles“; in jedem Design): die Reihe durfte nur halb so breit sein wie das 3D-Bild (sie steht in der Mitte) und brach am Tablet in zwei Zeilen um, die Raumkacheln standen auf fester Höhe und deckten die erste Zeile zu. Jetzt ist die Reihe so breit, wie sie braucht (am iPad quer wieder eine Zeile), hält Abstand zu 🔍 und 🎤, und die Raumkacheln, ihr Pfeil „›“ und das Menü „Ansicht“ stehen darüber, auch wenn sie umbricht (`modebarfit.js`, Browser-Test-Teil `115_mode_bar`).

## [5.37.0] - 2026-11-26
### Neu
- **🍏 Zwei weitere Designs: „Glas dunkel“ und „Glas hell“** (der Besitzer, 2026-11-26: „ein Theme, dass es so aussieht, als wäre es von Apple … die Hintergründe“, „auch unten die Leiste und alles drum und dran“; „nur ein Design … eine Option und kein Muss“; seine Bilder in docs/ideen-5.37): ⚙ → Allgemein → Design hat jetzt fünf Knöpfe. Normal bleibt „Dunkel“; nichts ändert sich, solange niemand Glas wählt. Ein Glas-Design baut auf dem dunklen oder hellen Design auf und bringt dazu: das eigene Haus verschwommen hinter den Seiten (einmal je Besuch und Haus aus der 3D-Ansicht genommen, in diesem Browser gemerkt), Karten, Leisten, die Einstellungen und die Raumkarte aus Milchglas, rundere Knöpfe, die Leiste unten schwebt; über dem 3D-Bild festes Glas ohne die abgeschnittenen Schatten, die einen Kasten hinter den Raumkacheln und den Etagen machten; Suche, Mikrofon und Kompass in einem Kästchen; auch die Handy-App in Glas. Die Dashboard-Karte kann es wählen (`theme: glass` / `glasslight`). In `glasstheme.js` (reine Regeln getestet) und im Abschnitt „Glas“ von style.css.
- **⚡ Energie im Glas-Design** (Idee 2 / Bild 3, seine Wahl „Nur Idee 2 (Bild 3)“): ein kleines buntes Bildchen auf jeder Kachel, ein Ring für „Selbst gemacht“, eine weiche Fläche statt der Balken (bis jetzt, ein Punkt am letzten Wert), die Hausbatterie als Batterie in Grün, Gelb oder Rot (`energyglass.js`). Die anderen Designs behalten die Seite, wie sie war.

## [5.36.1] - 2026-11-25
### Repariert
- **Haus löschen: die Frage endete mit „{name}“** (#803, gefunden beim Testen von 204.9): „Zum Bestätigen den Namen eintippen: {name}“ nennt jetzt das Haus. Die Platzhalter der Texte werden an jeder Stelle gefüllt (vorher nur an der ersten), ein Name mit „$“ bleibt, wie er ist.
- **Zeichnen: das grüne ∟ 90° (und ∥) kam mit dem Raster nicht** (#804, gefunden beim Testen von 204.8): 3° daneben auf 3 m lag der nächste Punkt des Rasters (0,25 m) 4,8° daneben, mehr als die erlaubten 4°, und die Wand wurde schief (3,01 m). Jetzt schaut die Hilfe auch auf die Maus selbst: der Punkt liegt genau rechtwinklig (oder parallel), nur seine Länge kommt aufs Raster (`guideOnGrid` in drawguide.js, Browser-Test-Teil `113_draw_guide`).
- **„1 Kameras“, „1 Geräte“** (#805): die Seite 📷 und ihr Chip auf Start sagen „1 Kamera“, 🧭 Erste Schritte mit einem Gerät „Home Assistant kennt 1 Gerät …“, „✨ Automatisch setzen“ und „1 Gerät gesetzt“ (alle 8 Sprachen).
- **Video-Anleitung: das englische Video „📱 Edit the pages on the phone“ fehlte** (#806): der Clip tippte auf den Knopf „Reiter“, auf Englisch heißt er „Tabs“; die Aufnahme brach dort ab, der Workflow lief ohne es weiter.

## [5.36.0] - 2026-11-25
### Neu
- **📱 Räume auf Start anheften** (der Besitzer, 2026-11-25: „da aktuell nur 6 Räume Platz haben, die Räume, die an sind, priorisiert werden … Räume anheften, dass man immer seine Räume oben hat“): „📌 Anheften“ neben „Räume“ auf Start zeigt jeden Raum nach Etage, ein Tipp heftet ihn an oder löst ihn; auch der runde Knopf eines Raums hat „📌 Auf Start anheften“. Angeheftete Räume stehen auf Start zuerst, in der Reihenfolge des Anheftens, mit 📌; dann jeder Raum mit Licht an; dann die anderen bis sechs. Gilt für dieses Handy, je Haus.
- **📱 Der runde Knopf einer Raumkachel: alles an, alles aus, Szenen** (der Besitzer: „über die Raumkachel mit dem Knopf, mit dem man alles aus machen kann, auch alles an machen … mit Bestätigung, evtl. auch Szene“): er öffnet die Liste des Raums von unten, ein Tipp auf eine Zeile ist die Bestätigung: „💡 Alle 3 Lichter an“ (solange eins aus ist), „⏻ Alle Lichter aus“ (rot, solange eins an ist), die Szenen und Skripte des Raums (in ihm gesetzt, aus seinem Bereich oder die eins seiner Lichter schalten), „📌 Auf Start anheften“, „🚪 Raum öffnen“ und „Abbrechen“.
- **📱 Seiten in der App-Ansicht bearbeiten** (der Besitzer: „dass man dort auch die Dashboards richtig bearbeiten kann in der App-Ansicht“): jede Seite unter „Mehr“ (und Energie) hat für Bearbeiter oben „✎ Bearbeiten“: der Bearbeiten-Modus der Seite wie am Tablet (＋ Karte, ＋ Abschnitt, ⠿ verschieben, 👁 ausblenden, ✓ Fertig). „🗂 Reiter“ zeigt die ganze Leiste, um die Seiten zu ordnen und eine anzulegen („＋ Seite“), am Handy in Zeilen; „✓ Fertig“ bringt die Leiste der App zurück.
- **📱 📷 als Chip auf Start** (der Besitzer: „der Reiter Kamera … sehe ihn nirgends mehr“): am Handy steht die Seite 📷 seit 5.22.0 unter „Mehr“; jetzt hat Start „📷 2 Kameras“ („📷 1 Bewegung“ in Rot, solange sich etwas bewegt), ein Tipp öffnet die Seite.
### Verbessert
- **📱 Start zeigt oben alles ohne Wischen**: die Chips (Licht, Alarm, offene Fenster, Batterien …) brechen in Zeilen um statt einer Reihe zum seitlichen Wischen (der Besitzer: „ohne dass man scrollen muss nach links“); der leere Streifen oben auf den Seiten der App ist weg, der Haus-Knopf steht neben dem Datum (der Besitzer: „du hast doch oben genug Platz, warum quetschst du alles nach unten“).
- **📱 Eine Kachel mit Licht an nimmt die Farbe ihres Lichts an** (ein Rand und ein Schein; bernsteinfarben bei weißem Licht).
### Repariert
- **📷 Die Seite Kameras ist da, sobald Home Assistant eine Kamera hat** (der Besitzer: „der Reiter Kamera … sehe ihn nirgends mehr“, überall): sie kam nur mit einer Kamera, die im Plan als Gerät „Kamera“ steht; jetzt zeigt sie auch die Kameras von Home Assistant, die nicht im Plan stehen (nach den gesetzten, ohne „Im Plan zeigen“; nicht die aus dem Bereich eines anderen Gebäudes, #677), auch die Kamera der Klingel.
- **📱 Die Raumkacheln sehen jedes Licht, das an ist** (#801, der Besitzer: „nicht zuverlässig, dass die Kacheln das erkennen und sich einfärben“): Start zeigte höchstens sechs Räume, ein 7. Raum mit Licht an fehlte also (die Demo hat acht); jetzt steht jeder Raum mit Licht da. Und eine Kachel zählt die Lichter so, wie das 3D-Bild den Raum beleuchtet: eine Lampe an einem Relais (eine Schalter-Entität auf einer Lampe) und eine Wandlampe auf der Kante des Raums zählen mit (`roomLightIds` in `roomtiles.js`); ebenso „💡 n an“ und seine Liste.

## [5.35.0] - 2026-11-24
### Neu
- **🖼 Bildkarten über die Home-Assistant-App** (der Besitzer, 2026-11-24: „bau das in HA nach, dass man, wenn man HA betreibt, es auch über HA-Benachrichtigungen bekommen kann … weil nicht jeder hat Telegram“): mit ⚙ → Warnungen & Alarm → Nachricht aufs Handy → „Benachrichtigungsdienst von Home Assistant (Bild in der App)“ und angehakter Companion-App (notify.mobile_app_…) kommt eine Bildkarte (je Alarm oder aus dem „🔔 Nachricht“ eines Ablaufs, auch „📨 Test an mich“) als Bild in der Benachrichtigung der App. Das Add-on legt das Bild in den Medien-Ordner von Home Assistant (`media/3d-floorplan`, über das eigene Hochladen von Home Assistant, als Administrator; nur die letzten 12 bleiben) und gibt der App seine Adresse (`/media/local/…`): die App lädt es mit ihrer eigenen Anmeldung, es ist nicht öffentlich. Andere Dienste und Benachrichtigungs-Entitäten bekommen den Text wie bisher. Führt Home Assistant den Ablauf aus, geht eine Nachricht mit Karte jetzt über das Add-on (das Ereignis fp3d_notify), damit die Karte gemalt wird. Geht auch in der Docker-Version (`hamedia.py`, `ha_media_put` in `server.py`).
- **❓ So funktionieren Bildkarten** (der Besitzer: „kannst du diese Grafik … bei Abläufe …, dass, wenn Benutzer das nicht verstehen, dort ein Beispiel haben“): die Erklärung aus `docs/hilfe/bildkarten.jpg` als Fenster in der Sprache der Seite (alle 8), unter ▶ Abläufe → 🖼 Bildkarten fürs Handy und im Karten-Editor (❓): ① die grünen Kästchen sind Lücken, die du einmal schreibst, etwas passiert, die Karte auf dem Handy (vom Add-on gemalt mit einem Raum deines Hauses); ② derselbe Satz bei einem Alarm, einem Ablauf, den ein Gerät startet, und einem Ablauf mit Uhrzeit oder Knopf (rote Fragezeichen: kein Gerät, kein Raum); ③ Merke (`piccardshelp.js`).
### Verbessert
- **Worüber die Karten kommen, steht deutlich da** (der Besitzer: „besser hervorheben, dass man diese Karten nur über Telegram benutzen kann“): ▶ Abläufe → 🖼 Bildkarten fürs Handy beginnt mit „📨 Bildkarten kommen aufs Handy über „Telegram – eigener Bot“ oder die Home-Assistant-App.“ und dem, was bei dir eingestellt ist: „✅ Bei dir eingestellt: …“, oder rot, dass nur der Text ankommt (WhatsApp, Telegram über CallMeBot, Home Assistant ohne die App) oder dass Nachrichten aus sind, mit dem Weg zum Umstellen. „Senden über“ sagt bei Home Assistant „(Bild in der App)“; „🖼 Bildkarte je Alarm“ gibt es auch bei Home Assistant, mit dem Hinweis, dass das Bild in der App kommt. Die Hilfe im Ablauf-Baustein und „Test an mich“ nennen beide Wege.
- `docs/hilfe/bildkarten.jpg` nennt auch die Home-Assistant-App. Video-Anleitung: der Clip „🖼 Bildkarten fürs Handy gestalten“ öffnet „❓ So funktionieren Bildkarten“; „Nachricht aufs Handy“ erwähnt die Karte in der App.

## [5.34.1] - 2026-11-24
### Repariert
- **🔔 Nachricht mit Bildkarte verlangte einen Text** (der Besitzer, 2026-11-24: „wenn ich eine Karte mache als Nachricht, muss ich eine Nachricht reinschreiben, soll das so?“): nein. Mit „🖼 Als Bildkarte schicken“ darf der Text jetzt leer bleiben: der Baustein sagt nicht mehr „Hier fehlt noch etwas“, im Feld steht „Darf leer bleiben: die Bildkarte reicht.“, der Baustein zeigt „nur die Bildkarte“. Unter der Karte steht „🖼 <Name des Ablaufs>“. Auch wenn Home Assistant den Ablauf ausführt (seine Automation schickt jetzt den Namen des Ablaufs mit); über Benachrichtigungsdienste von Home Assistant (die keine Karte schicken können) lautet die Nachricht „🖼 <Name>“. Vorher hat das Add-on so einen Baustein beim Speichern weggelassen.
- **🖼 Die Vorschau einer Karte ohne Alarm zeigte keinen Raum, keine Etage, keinen Melder** (der Besitzer, 2026-11-24, seine Karte „Test 1“ mit „[Nachricht][Etage]“: „hier sehe ich keine Nachricht-Vorschau in der Karte“): eine Karte für Abläufe wurde ohne Ort gemalt, darum blieben {room}, {floor} und {name} leer. Jetzt nimmt die Vorschau auch für Abläufe einen Raum deines Hauses als Beispiel („Bewegung an der Haustür · Keller“), im Add-on und in der Demo.
- **🖼 Auf einer Karte für einen Alarm blieb „Nachricht“ ({text}) leer**: jetzt steht dort der Text der Warnung („💧 Wasser erkannt: Wassermelder …“), wie es der Knopf „＋ Nachricht“ im Editor verspricht.
- Eine Erklärung als Bild: `docs/hilfe/bildkarten.jpg` („Bildkarten einfach erklärt“: die grünen Kästchen als Lücken, die sich beim Senden füllen; was bei einem Alarm, einem Ablauf mit Gerät und einem Ablauf mit Uhrzeit daraus wird; Tipps), gemacht von `docs/hilfe/make_bildkarten.py` mit dem Zeichner des Add-ons.

## [5.34.0] - 2026-11-24
### Neu
- **🖼 Bildkarten: Raum, Etage, Melder, Uhrzeit als grüne Kästchen in die Texte** (der Besitzer, 2026-11-24: „ich weiß aktuell nicht, wie die Meldungen gemacht werden, ob das Variablen/Platzhalter sind … wenn ich nur Raum reinschreibe, es einen Raum nimmt“; seine Wahl aus docs/ideen-5.34: Idee 2, grüne Kästchen): die Texte der Bausteine „Überschrift“ und „Text“ zeigen ihre Platzhalter als **grüne Kästchen** („Raum“, „Etage“, „Melder“, „Uhrzeit“, „Art“, „Haus“, „Nachricht“) statt {room} …; unter dem Feld setzt **ein Knopf je Platzhalter** („＋ Raum  wo es ist“) eines an der Stelle vom Strich ein. ⌫ löscht ein Kästchen ganz; von Hand getipptes {raum} wird auch zum Kästchen. Beim Senden steht dort das Echte („Wasser in Waschküche (Keller) um 07:41“); die Karte rechts zeigt es sofort. Die Zeile des Bausteins zeigt sie als [Raum]. Gespeichert wird wie bisher ({room} …), frühere Karten bleiben gleich. Video-Anleitung: der Clip „🖼 Bildkarten fürs Handy gestalten“ zeigt es.
### Verbessert
- **🖼 Bildkarten: das Raumbild kann ein gewähltes Stockwerk zeigen** (der Besitzer, 2026-11-24: „bei den Karten … dass man auch Stockwerke auswählen kann, weil das geht aktuell nicht“): der Baustein „🗺️ Raumbild“ hat **„Stockwerk“**: „Automatisch“ (wie bisher: das Stockwerk vom Melder, sonst das Erdgeschoss) oder jedes Stockwerk des Hauses. Auf einem anderen Stockwerk als dem vom Melder fehlen sein roter Raum und der Ring; offene Fenster und Licht werden auf dem gewählten Stockwerk markiert. Zwei Stockwerke nebeneinander: zwei Raumbilder mit „Neben den nächsten Baustein“. Die Zeile des Bausteins nennt das Stockwerk. Video-Anleitung: der Clip „🖼 Bildkarten fürs Handy gestalten“ zeigt es.

## [5.33.0] - 2026-11-23
### Neu
- **🖼 Bildkarten fürs Handy: dein eigenes Bild für einen Alarm oder einen Ablauf** (der Besitzer, 2026-11-23: „eigene Bilderkarten designen für spezielle Alarme … hier oben soll das Bild von dem Raum hin, hier die Informationen, hier die Uhrzeit … und in den Abläufen sagen: löse … aus“; seine Wahl aus docs/ideen-5.33: Idee 1 „Bausteine untereinander“ mit Vorlagen, unter ▶ Abläufe, alles davon):
  - **Wo:** ▶ Abläufe → **„🖼 Bildkarten fürs Handy“** (wer bearbeiten darf): jede Karte als kleines Bild und wo sie benutzt wird, **„＋ Neue Bildkarte“**. Ein Haus beginnt mit dreien: **„Wasser-Alarm“** (Überschrift, Grundriss mit dem Raum in Rot, Kamera und Infos daneben), **„Test 1“** (große Kamera, riesige Uhrzeit, der Text, kleiner Grundriss, wer zu Hause ist) und **„Gute Nacht“** (die Etage mit offenen Fenstern in Rot und brennendem Licht in Gelb, darunter die Liste).
  - **Der Editor** (Bilder 2 und 3): links Name, Farbe (sieben oder eine eigene), hell oder dunkel, hoch oder quer; in der Mitte die **Bausteine von oben nach unten**: Überschrift, Raumbild (Grundriss: die ganze Etage oder nur der Raum, offene Fenster und Licht markiert), Kamerabild (von selbst die Kamera im Raum oder eine gewählte), Uhrzeit & Datum, Infos (Zeilen: Melder, seit wann, Raum und Etage, Temperatur, Feuchte, offene Fenster & Türen, Licht an, wer zu Hause ist, Wetter draußen, Alarmanlage), Werte aus Home Assistant (bis 8 Entitäten), Text, Trennlinie, Fußzeile. Mit ⠿ ziehen oder ▲▼, 🗑, ein Tipp öffnet die Einstellungen eines Bausteins darunter, „Neben den nächsten Baustein“ stellt zwei nebeneinander. Rechts **die Karte so, wie das Add-on sie malt** (mit deinem eigenen Melder dieser Art als Beispiel), **„📨 Test an mich“** schickt sie über den Bot. Am Handy kommt die Karte zuerst, die Bausteine darunter.
  - **„＋ Neue Bildkarte“** beginnt mit einer von sechs Vorlagen: Alarm mit Raum, Kamera groß, Etage mit Liste, Uhr groß, Nur Text, Leer.
  - **Texte mit Platzhaltern:** {kind} (WASSER, RAUCH …, bei einem Ablauf sein Name), {text} (die Nachricht), {room}, {floor}, {name} (der Melder), {time}, {house}.
  - **Je Alarm:** ⚙ → Warnungen & Alarm → Nachricht aufs Handy → „Telegram – eigener Bot (mit Bild)“ → **„🖼 Bildkarte je Alarm“**: für Alarmanlage, Rauch, Gas, Kohlenmonoxid und Wasser eine Karte oder „Standard“ (Grundriss und Kamera wie bisher). Die Karte ist dann das eine Bild, der Text steht darunter.
  - **Im Ablauf:** der Baustein „🔔 Nachricht“ hat **„🖼 Als Bildkarte schicken“**: die Karte zeigt den Raum des Geräts, das ihn ausgelöst hat (auch wenn Home Assistant den Ablauf ausführt: seine Automation fragt das Add-on mit dem Ereignis fp3d_notify, jetzt mit der Karte und dem Gerät).
  - Das Add-on malt die Karte selbst mit Pillow (`piccard.py`), auch nachts ohne offenen Bildschirm; die Demo malt dasselbe im Browser (`demo/piccard.js`). Die Karten kommen ins Backup. Nur über den eigenen Telegram-Bot (ein Bild); WhatsApp und die anderen Wege bekommen weiter den Text.
  - Video-Anleitung: der neue Clip „🖼 Bildkarten fürs Handy gestalten“. Browser-Test `111_picture_cards`, Unit-Tests `tests/test_piccard.py`, `tests/piccards.test.mjs`.
### Repariert
- **Der Schlüssel des eigenen Telegram-Bots kam in jedes Backup**, auch ohne „CallMeBot-Schlüssel mitsichern“ (seit 5.16.0): jetzt nur mit diesem Haken, der jetzt „Schlüssel mitsichern: CallMeBot und Telegram-Bot“ heißt.

## [5.32.1] - 2026-11-23
### Repariert
- **📸 Telegram-Bot: der Schlüssel ließ sich nicht richtig einfügen, „🔎 Chat finden“ sprang zurück auf WhatsApp** (#796, der Besitzer: „kann man da den Schlüssel des Bots nicht richtig einfügen. Und wenn man auf Chat finden drückt, resettet sich irgendwie die Ansicht“): ⚙ → Warnungen & Alarm → Nachricht aufs Handy → „Telegram – eigener Bot (mit Bild)“:
  - Der Teil wurde aus den gespeicherten Einstellungen neu gezeichnet, während „Chat finden“, „Speichern“ oder „Test senden“ arbeiteten: „Senden über“ sprang auf WhatsApp zurück, der Teil des Bots und der eingefügte Schlüssel waren weg, offene Schritte gingen zu. Jetzt bleibt, was eingetippt ist (auch die Schlüssel von WhatsApp und der Telegram-Gruppe, welche Schritte offen sind, wohin das Fenster gescrollt ist).
  - **Der Schlüssel steht in einem normalen Feld, das man lesen kann**, mit einer Zeile darunter: „✅ Das ist ein Bot-Schlüssel“ oder warum es keiner ist (wie er aussieht, wo BotFather ihn zeigt). **Die ganze Nachricht von BotFather darf eingefügt werden**: nur der Schlüssel bleibt (auch ohne unsichtbare Zeichen der Kopie). Ein Knopf **📋 Einfügen**, wo der Browser es erlaubt.
  - **„Chat finden“ speichert sofort** den Schlüssel, den Chat (der erste angekreuzt) und den Namen des Bots („✅ Der Schlüssel ist gespeichert. (@haus_bot)“) und bleibt beim Bot.
  - Das „Nein“ von Telegram in Worten: „Telegram kennt diesen Schlüssel nicht“ (ein falscher Schlüssel) oder „ein anderes Programm liest diesen Bot schon“ (z. B. die Telegram-Integration von Home Assistant mit demselben Bot: Senden geht trotzdem).
  - **„✍️ Chat-ID von Hand eintragen“** (zugeklappt): eine Chat-Nummer (bei einer Gruppe mit „-“) oder „@kanal“ kommt angekreuzt dazu, mit dem Weg zur eigenen ID (@userinfobot).
  - Die Demo nimmt jetzt den Schlüssel aus dem Feld, wie das Add-on (vorher hieß es „Es fehlt noch der Schlüssel des Bots“).
### Neu
- **🖼 Beispielbilder: eigene Bildkarten fürs Handy** (der Besitzer: „eigene Bilderkarten designen für spezielle Alarme“), noch nichts gebaut: `docs/ideen-5.33`, zehn Bilder mit Nummern: wo die Karten wohnen (▶ Abläufe → „🖼 Bildkarten fürs Handy“), drei Wege, eine zu gestalten (Idee 1 Bausteine untereinander, Idee 2 freie Fläche, Idee 3 Vorlage mit nummerierten Feldern), drei Karten, wie sie in Telegram ankommen („Wasser-Alarm“, „Test 1“, „Gute Nacht“), eine Karte im Ablauf und eine Karte je Art von Alarm. Seine Wahl: Idee 1 mit Vorlagen, unter ▶ Abläufe, alles davon.

## [5.32.0] - 2026-11-23
### Neu
- **🪜 Außentreppe: Zahl der Stufen, Geländer auf einer Seite, Edelstahl mit Stäben** (#786, mariomichaelbauer: „Bei meinem Eingang sind es in der Realität 3 Stufen (2 Stufen + das obere Podest als 3. Stufe) … nur auf der linken Seite ein Geländer“):
  - Im Panel der Treppe gibt es **„Stufen“**: „Automatisch (4)“ wie bisher (höchstens 18 cm je Stufe) oder eine eigene Zahl, bei der jede Stufe 12 bis 25 cm hoch ist (65 cm: 3 bis 5, z. B. „3 Stufen à 0.22 m“). Wird die Treppe tiefer oder kürzer, bleibt ihr Podest am Haus (auch bei „Höhe“ und „Podest oben“).
  - **„Geländer“**: „Beide“, „Links“, „Rechts“ oder „Keins“ (links und rechts so, wie man unten steht und zur Tür hinaufschaut), dazu **„Geländer aus“**: „Metall schwarz“ oder **„Edelstahl mit Stäben“** (drei Querstäbe unter dem Handlauf, wie bei ihm).
  - **„＋ Außentreppe an die Haustür“ auch ohne Plateau**: in „⛰ Gelände“ setzt der Knopf eine Treppe vor die Haustür, wenn der Boden davor mindestens 10 cm tiefer liegt als das Erdgeschoss (der Boden tiefer statt das Haus höher), genau so hoch wie der Unterschied. Außentreppen stehen auf dem tieferen Boden.
- **🏠 Vordach über einer Tür** (#786, seine Haustür: „Ein kleines Vordach über der Haustür … wäre noch das i-Tüpfelchen“): eine Tür nach draußen hat **„＋ Vordach über die Tür“**: ein kleines Pultdach aus dunklem Holz über der Tür, hinten an der Wand, vorne auf einem Balken über **zwei Pfosten** mit Kopfbändern (sie stehen auf dem Podest der Treppe), 1,2 m breiter als die Tür, der Balken 30 cm über der Tür. Seine Felder: Breite, Tiefe (wächst nach vorne), Höhe vorne, Neigung, „Zwei Pfosten“ (aus: es hängt an der Wand) und das Dach aus **Ziegel, Blech oder Glas**. Auch in der Bibliothek (Außen: „Vordach“). Auf einem Plateau geht es mit dem Haus hoch, nie mit dem Boden nach unten. In „✨ Neu“ hat die Tür den Abschnitt 🏠 Vordach, „🔍 Einstellung suchen“ findet ihn. JSON: das Gerät `porchroof` mit `w`, `d`, `h`, `pitch`, `noPosts`, `cover`. Das Musterhaus hat eins an der Haustür.
- **🏗 Balkon unter dem Hausdach** (#786, sein Foto von hinten: das Dach reicht über den Balkon): ein Balkon hat den Haken **„Hausdach reicht darüber“**: das Dach des Hauses spart ihn nicht mehr aus, sondern reicht über ihn, wie bei einem Balkon unter der Traufe. JSON: `"roofOver": true` am Raum.
- Video-Anleitung: die neuen Clips „Eingang: Außentreppe und Vordach“ und „Balkon unter dem Hausdach“; der Clip „Balkon mit Geländer“ nennt den neuen Haken. Browser-Test `110_entrance`, Unit-Test `tests/porchroof.test.mjs`.
### Repariert
- **🏘 Ganzes Haus: bei einem Grundstück, so schmal wie das Haus, blieb der Keller hinter der Erde** (#794, aus #786, sein Bild 1: „schimmern bzw. schneiden die darunterliegenden Kellerfenster … durch die geschlossene Fassade/Erde durch“): der Schnitt durch die Erde lag knapp innerhalb der Außenwand, das Grundstück eines Reihenhauses endet aber an den Seitenwänden. Deshalb blieb die Seite der Erde stehen und verdeckte den Keller (nur Teile seiner Wände schauten durch). Jetzt liegt der Schnitt nie außerhalb des Grundstücks.

## [5.31.0] - 2026-11-22
### Neu
- **🔆 Lichtschächte an den Kellerfenstern** (#786, mariomichaelbauer: „meine Lichtschächte … liegen bündig mit dem Weg vorne und dem Rasen hinten, statt herauszuschauen“; der Besitzer: „baue licht schächte ein für den keller das das auch gut aussieht auch drauf achten das der boden ausgeschnitten wird wenn da ein licht schacht ist“):
  - Ein Fenster einer Etage unter dem Erdgeschoss, dessen Brüstung draußen unter dem Boden liegt, bekommt **von selbst einen Lichtschacht**: ein Kasten aus Beton vor dem Fenster, oben offen, 10 cm über dem Boden, unten Kies, ein verzinkter Rahmen und ein **Gitterrost**, durch den man hineinsieht; er reicht von oben bis 20 cm unter die Brüstung. Am Hang richtet sich seine Oberkante nach dem höchsten Boden um ihn herum; ein Fenster über dem Boden (Gelände tiefer, ein Keller halb aus der Erde) bekommt keinen.
  - **Der Boden ist darüber ausgeschnitten**: der Rasen, die Erde vor dem Fenster, die Flächen des Grundstücks (Wege, Terrassen …) und die Oberseite eines Plateaus haben dort ein Loch. In der Ansicht „Ganzes Haus“ ist die Erde auf der Kameraseite wie bisher aufgeschnitten; die Lichtschächte bleiben dort vor dem Keller stehen.
  - **2D-Plan**: im Keller ein Rechteck mit den Stäben des Gitterrosts vor dem Fenster, in der Farbe des Fensters, wenn es ausgewählt ist.
  - **Das Panel des Fensters**: **„🔆 Lichtschacht“** mit dem Haken „Lichtschacht vor dem Fenster“ (von selbst an, aus: die Erde reicht bis an die Wand), **„Breite des Schachts“** (Fenster + 15 cm je Seite) und **„Tiefe (von der Wand weg)“** (50 cm, 25 cm bis 1,5 m), dazu eine Zeile, wie tief das Fenster unter dem Boden liegt, oder „kein Lichtschacht nötig“. In „✨ Neu“ der Abschnitt 🔆 Lichtschacht (mit „⇉ Übernehmen“), „🔍 Einstellung suchen“ findet ihn.
  - JSON-Import und -Export: `"noWell": true`, `"wellW"`, `"wellD"`. Das Demo-Haus hat einen am hinteren Fenster der Waschküche.
  - Video-Anleitung: der neue Clip „Lichtschacht vor dem Kellerfenster“. Browser-Test `109_light_wells`, Unit-Test `tests/lightwell.test.mjs`.
- Die Antwort auf #786 mit Bildern (ein Plateau von 0,65 m unter dem Haus mit Außentreppe, der Garten hinten tiefer mit „⛰ Gelände“) liegt in `docs/antworten/786/`.

## [5.30.0] - 2026-11-22
### Neu
- **🤖 Haus aus dem Bauplan mit einer KI, ganz vorne** (#779, FrankBecker: „Mach auf der Hauptseite von Floorplanner die Möglichkeit für den JSON Import prominenter“; er hat Claude das JSON aus seiner Bauzeichnung schreiben lassen und hatte nach einem Nachmittag seine ganze Wohnung; der Besitzer hat alle vier Ideen aus docs/ideen-5.30 gewählt):
  - **Willkommen-Fenster** eines leeren Hauses: zuerst und groß **„🤖 Haus aus dem Bauplan bauen lassen“** mit „am schnellsten“ und einer Zeile, wie es geht; darunter „✏️ Wände selbst zeichnen“, „🏠 Beispielhaus ausprobieren“ und „📥 Fertige JSON-Datei importieren“ (öffnet gleich die Dateiauswahl).
  - **🧭 Erste Schritte**, Schritt 1 „Grundriss: per KI, zeichnen oder Vorlage“: vorne der Knopf **„🤖 Aus dem Bauplan per KI“**.
  - **Import-Fenster** „Haus aus dem Bauplan (mit KI) oder aus JSON bauen“: oben **drei nummerierte Schritte**: ① „📋 KI-Text kopieren“ ② in Claude, ChatGPT oder Gemini mit einem Foto oder PDF des Bauplans einfügen ③ die Antwort einfügen, „Prüfen“, „Importieren“; danach Räume und Geräte verbinden (🧭 Erste Schritte). Datei und Beispiele stehen darunter als „Oder:“.
  - **GitHub-Seite**: gleich unter dem ersten Absatz ein Tipp „Fastest start: let an AI build your house from the building plan“ und neben der Demo ein Knopf „🤖 House from your floor plan“; docs/IMPORT.md und IMPORT.en.md erklären die drei Schritte.

## [5.29.0] - 2026-11-22
### Neu
- **🪜 Treppe mit eigener Höhe, Wendeltreppe mit Steg oben** (der Besitzer: „dass ich die auch unterschiedlich hoch machen kann … die Wendeltreppe geht quasi von meinem Garten hoch auf die Dachterrasse … kommt oben ein Rechteck an und rechts und links ist Geländer“):
  - Jede Treppe hat **„Höhe“**: leer so hoch wie ihre Etagen wie bisher, sonst genau so hoch wie eingetragen (0,3 bis 8 m), z. B. eine Wendeltreppe vom Garten auf die Dachterrasse oder eine Treppe zwischen zwei Ebenen. Die Stufen passen sich an (die Zeile unter „Stufen je Etage“ sagt „… die ganze Treppe 3,20 m (eigene Höhe)“); **„↺ Wieder so hoch wie die Etage“** nimmt es zurück.
  - Eine Wendeltreppe hat **„Steg oben (Länge)“**: ein gerader Steg weiter vom Austritt oben (bis 4 m), so breit wie die Treppe, mit **Geländer links und rechts**; das Geländer der Wendel läuft jetzt auch um den Austritt herum. Seine Richtung folgt der Drehung der Treppe.
  - In „✨ Neu“ stehen beide im Abschnitt 📐, „🔍 Einstellung suchen“ findet sie. Der JSON-Import kennt sie: `"h": 3.2`, `"exit": 1.5`.
### Repariert
- **🚗 Eine Garage „unten auf dem Rasen“ neben einem Haus mit Keller blieb oben** (#789, das Foto des Besitzers: „ist noch immer irgendwie angehoben, obwohl da kein Plateau drunter ist“): mit den Etagen gestapelt wie ein echtes Haus steht das EG auf der Decke des Kellers, und diese Decke ging in einem Stück mit dem Plateau nach oben, auch unter der Garage. Der Boden der Garage lag richtig unten auf dem Rasen, aber die angehobene Decke lag darüber, darum schien der Haken „🚗 Steht unten auf dem Rasen“ nichts zu tun. Jetzt bleibt die Decke unter der Garage und ihren eigenen Wänden unten; das Haus und die Wand, die es mit der Garage teilt, bleiben auf dem Plateau.
- **🚗 Eine lange Wand an Haus und Garage hob die Garage mit an** (#789, der Besitzer: „dass die Wand mit einer Wand Kontakt hat, die auf einem Plateau ist und deswegen alles auf ein Plateau gehoben wird“): eine Wand nimmt ihre Höhe von ihrer Mitte; eine Wand an Haus und Garage entlang hatte ihre Mitte am Haus und ging ganz hoch. Der Haken „🚗 Steht unten auf dem Rasen“ teilt so eine Wand jetzt an der Ecke der Garage, und die eigenen Wände der Garage bleiben immer mit ihr unten (auch wo das Plateau nicht ausgeschnitten werden konnte); die Wand, die sie mit dem Haus teilt, bleibt oben.

## [5.28.4] - 2026-11-22
### Verbessert
- **📡 Funk-Karte: alle einschalten, auch die nicht im Plan** (der Besitzer, mit einem Foto von „78 Empfangswerte sind … ausgeschaltet“ und keinem Knopf: „Wo sehe ich die Option“): der Knopf oben kommt nur für Geräte im Plan, denen ein Wert fehlt; seine 78 ausgeschalteten Werte gehören zu anderen Geräten, darum sah er keinen.
  - Der Abschnitt „In Home Assistant ausgeschaltete Empfangswerte: n“ hat jetzt einen eigenen Knopf **„📡 Alle n einschalten“**: er schaltet alle ein, auch die von Geräten, die nicht im Plan stehen.
  - Gehört keiner davon zu einem Gerät im Plan, dem ein Wert fehlt, ist der Abschnitt gleich offen und sagt, warum („… gehören zu Geräten, die nicht im Plan stehen (oder deren Entität im Plan zu keinem Gerät gehört, z. B. eine Gruppe)“).
  - Seine Überschrift passt bei jeder Zahl („… Empfangswerte: 1“ statt „1 Empfangswerte sind …“).

## [5.28.3] - 2026-11-21
### Verbessert
- **📡 Funk-Karte mit Matter** (der Besitzer: „das ist nur per Zigbee. Ich habe aber auch Matter“):
  - **Matter über Thread** hat in Home Assistant gar keinen Sensor für den Empfang. Das Add-on liest jetzt die **Matter-Netzwerkkarte** von Home Assistant (neu in 2026.11, braucht den neuen Matter-Server) und zeigt jedes Matter-Gerät im Plan mit seiner besten Verbindung: grün, gelb oder rot, mit dBm (oder LQI); in der Karte „Matter · Thread“. Gefragt wird höchstens alle 5 Minuten und wieder, wenn ein Gerät dazukommt.
  - **Matter über WLAN** hat den Sensor „Wi-Fi RSSI“, ausgeschaltet wie bei Zigbee: „📡 Alle einschalten“ schaltet ihn mit ein. Empfangswerte werden jetzt auch daran erkannt, wie ihre Integration sie nennt, ein umbenannter zählt also weiter.
  - Ist der Matter-Server für die Karte zu alt, sagt die Karte, dass man den „Matter Server“ aktualisieren soll. Der Tipp für schwache Geräte nennt jetzt auch Thread.

## [5.28.2] - 2026-11-21
### Verbessert
- **📡 Funk-Karte: „Alle einschalten“** (der Besitzer: „nur ein paar dort erkannt … ich kann nicht für alle das aktivieren“): Zigbee2MQTT (und ZHA) legen den Empfangswert jedes Geräts („linkquality“) an, schalten ihn in Home Assistant aber aus; die Funk-Karte kannte darum nur die wenigen, die man von Hand einzeln eingeschaltet hatte.
  - Oben in der Karte: „Ausgeschaltet in Home Assistant: der Empfangswert von Geräten im Plan (n)“ und ein Knopf **„📡 Alle n einschalten“**: das Add-on schaltet genau diese in Home Assistant ein (die der Geräte und Fensterkontakte im Plan, die keinen Empfangswert haben). Ihre Werte kommen etwa eine Minute später; die Karte schaut von selbst wieder nach.
  - Nur für die, die bearbeiten dürfen; die anderen lesen, dass ein Admin es kann. Home Assistant speichert dann auch ihren Verlauf.
  - Das Add-on kennt einen gerade eingeschalteten Empfangswert sofort (schon bevor sein erster Wert kommt).

## [5.28.1] - 2026-11-21
### Verbessert
- **🔕 Beim Bearbeiten sieht man, was nicht überwacht wird** (der Besitzer: „im Bearbeitungsmodus … angezeigt … dass es nicht überwacht wird und im Live-Modus … so wie man es hat“): ein Gerät, eine Tür oder ein Fenster mit dem Haken „🔕 Nicht überwachen“ hatte kein Zeichen und war schwer wiederzufinden (in der Offline-Liste steht es ja nicht mehr). Jetzt, nur beim Bearbeiten:
  - im 3D-Bild sitzt ein **graues 🔕-Zeichen** darüber, dort wo sonst das rote Offline-Zeichen wäre;
  - im 2D-Plan sitzt ein kleines **🔕** an seiner Ecke (bei Tür und Fenster daneben);
  - eine ganze nicht überwachte Etage hat **„🔕“ vor ihrem Namen** am Etagen-Knopf (Seitenleiste, Etagen-Knöpfe, die Liste am Handy), mit einer Zeile, wie man es zurücknimmt; ihre Sachen bekommen kein Zeichen einzeln.
  - Die **Live-Ansicht bleibt, wie sie war**: dort hat, was nicht überwacht wird, einfach kein Offline-Zeichen. Die Zeile unter der Offline-Liste sagt jetzt, wo man es findet: „Im Bearbeiten-Modus zeigt ein 🔕, was nicht überwacht wird“.

## [5.28.0] - 2026-11-21
### Verbessert
- **📱 Start: das Haus dreht sich** (der Besitzer: „dass man dort das Haus sich drehen sieht … das Gebäude, wo ausgewählt ist, in der Vollansicht“): das Bild auf der Startseite war ein festes Foto von dem, was die 3D-Ansicht zuletzt zeigte, oft nur ein Zimmer. Jetzt zeigt es **das ganze Gebäude, das oben gewählt ist** („🏠 Haus · Gebäude“), mit allen Stockwerken und dem Dach, **langsam drehend** (eine Runde in 40 s) und live: Lampen, die an sind, leuchten, der Himmel ist der von Uhrzeit und Wetter.
  - Ein Tipp darauf öffnet **3D-Haus** mit dem ganzen Haus von derselben Seite, es dreht sich weiter bis zur ersten Berührung.
  - Gezeichnet wird nur, solange die Startseite offen ist und das Bild zu sehen ist (weggescrollt: es wartet), mit dem Zeichner der 3D-Ansicht selbst, das Haus liegt also nicht doppelt im Speicher. Die Karte ist etwas höher (210 px).

## [5.27.1] - 2026-11-20
### Verbessert
- **„Nicht überwachen“ hat das Zeichen 🔕 statt 🙈** (der Besitzer: „der affen emogi ist zu viel“): der Knopf neben jeder Zeile der Offline-Liste, „🔕 Ganze Etage … nicht überwachen“, die Zeile unter der Liste, die Haken bei Gerät, Tür / Fenster und Etage und der Abschnitt in „✨ Neu“.

## [5.27.0] - 2026-11-20
### Neu
- **🎚 Rollläden an Türen, auch zwei oder drei nebeneinander** (#779, FrankBecker: „Wie normale Fenster gibt es zu Schiebetüren häufig auch Rollläden (oft mehr als ein Motor/Steuerung wegen der Breite)“): eine Tür (Schiebetür, Glastür, Doppeltür oder einfache Tür) hat jetzt wie ein Fenster den Haken **„Vorhang / Rollladen“** mit eigener Cover-Entität; der Kontakt bleibt der Sensor der Tür. Garagentor, Durchgang ohne Blatt und Öffnung haben keinen.
  - **„Anzahl Rollläden (Motoren)“** 1 bis 3: eine breite Schiebetür bekommt zwei oder drei Rollläden nebeneinander, jeder mit eigener Entität („Rollladen 1“ ist der linke von innen gesehen, „Rollladen 2“). Fenster können das auch.
  - Im 3D-Bild fährt jeder Teil für sich so weit herunter, wie sein Cover geschlossen ist; das Schild darüber sagt „↕ 100 % · 30 %“, wenn sie verschieden stehen. Im 2D-Plan trennt ein kurzer Strich die Teile.
  - Seine Karte in der Live-Ansicht hat oben **„Alle · 1 · 2“**: „Alle“ fährt alle, eine Zahl nur diesen einen. Das Raum-Fenster zeigt jeden Teil als eigene Zeile; die Suche findet die Tür über jedes Cover.
  - ☀ Sonnenschutz und 👥 der Gäste-Zugang nehmen die Rollläden einer Tür mit (eine offene Tür bleibt oben, wie ein Fenster). Der JSON-Import kennt sie: `"shutterEntities": ["cover.links", "cover.rechts"]` oder `"shutterParts": 2`.
- **🙈 Nicht überwachen** (#780, FrankBecker: „nur das EG gehört mir … wäre es schön diese Geräte … als nicht relevant … zu definieren um die Fehlermeldung oben rechts … weg zu bekommen“): was nur gezeichnet ist, gilt nie mehr als offline oder „ohne Entität“: nicht in der 📴-Anzeige und ihrer Liste, nicht als Zeichen im 3D-Bild, nicht in der Geräte-Übersicht, im 🩺 Haus-Check (dort auch keine Wartungs-Vorschläge dafür) und unter ☀ Heute.
  - Ein Haken **„🙈 Nicht überwachen (nur gezeichnet)“** in den Eigenschaften eines Geräts und einer Tür / eines Fensters, und **„🙈 Etage nicht überwachen (z. B. fremde Wohnung)“** unter „Etage verwalten“ für eine ganze Etage (die Wohnung oben im Zweifamilienhaus).
  - Schneller direkt in der Liste der Offline-Geräte: ein **🙈** neben jeder Zeile und **„🙈 Ganze Etage „OG“ nicht überwachen (5)“** für eine Etage mit mehreren; eine Zeile unter der Liste sagt, was nicht überwacht wird und wie man es zurücknimmt.
  - Der JSON-Import kennt es: `"noWatch": true` an einer Etage, einem Gerät oder einer Tür / einem Fenster.

## [5.26.0] - 2026-11-20
### Neu
- **📊 Monatsbericht** (Wahl des Besitzers, docs/ideen-5.15 Bild 11): einmal im Monat eine Nachricht über den Monat davor, über die eingestellten Wege (📲): Heizung und Strom in Euro, je Raum, der Vergleich mit demselben Monat im Vorjahr und der Raum, der wärmer war als eingestellt („Wohnzimmer war 1,5° wärmer als eingestellt“); mit dem eigenen Telegram-Bot auch ein Bild: der Grundriss mit den Beträgen je Raum und ein Balken je Raum (rot Heizung, gelb Strom).
  - Die Zahlen kommen aus dem Energie-Dashboard von Home Assistant: Netz- und Gaszähler mit ihren Preisen; der Strom je Raum aus den „einzelnen Geräten“, die im Raum stehen; das Gas wird nach der Heizzeit der Thermostate auf die Räume verteilt. Ohne Preise: kWh und m³.
  - ⚙ → Warnungen & Alarm → Karte **„Monatsbericht“**: an, Tag im Monat und Uhrzeit, **„👁 Vorschau“** des letzten Monats mit den Balken und **„📨 Jetzt senden“**.
### Repariert
- **📱 Handy: die Startseite ist nicht mehr breiter als der Bildschirm** (#777, der Besitzer: „nach links und rechts machen“): ein langer Raumname machte eine Spalte der Raum-Kacheln breiter als den halben Bildschirm; jetzt wird er mit „…“ abgeschnitten.
- **📱 Handy: das Bedienfeld eines Raums lässt sich nicht mehr seitlich aus dem Bild wischen** (#778, der Besitzer: „wenn ich falsch swipe … außerhalb von meinem Sichtblickwinkel“): eine Zeile, die etwas breiter war als die Karte, ließ die ganze Karte zur Seite wischen; jetzt wischen nur Zeilen wie die Werte-Chips, die Karte bleibt stehen.

## [5.25.0] - 2026-11-20
### Neu
- **🧭 Erste Schritte** (Wahl des Besitzers, docs/ideen-5.21 Bild 2): eine Karte im Bearbeiten-Modus, die in vier Schritten vom leeren Plan zum fertigen Haus führt, jeder Schritt am Haus selbst abgelesen (jederzeit unterbrechen, später weitermachen):
  - **1 Grundriss**: Wände zeichnen oder das Beispielhaus nehmen.
  - **2 Räume mit den Bereichen verbinden**: „8 von 9“; **„🔗 Alle gleichnamigen verbinden“** verbindet jeden Raum, der wie ein Bereich von Home Assistant heißt, in einem Schritt, „Einzeln“ wählt den nächsten Raum ohne Bereich.
  - **3 Geräte setzen**: **„✨ Alle 46 automatisch setzen“** stellt die Geräte der Bereiche in ihre Räume, auf jeder Etage (ein Schritt zum Rückgängigmachen), „Einzeln“ wählt den nächsten Raum mit Geräten zum Setzen.
  - **4 Live-Ansicht**: „▶ Live-Ansicht ansehen“ und „⚙ Einstellungen“ für Reiter und Tablets.
  - Mit einem Balken in Prozent, „⏭ Überspringen“ und „🎬 Video dazu“. Die Willkommens-Karte eines leeren Hauses öffnet sie; solange ein Werkzeug zeichnet, wartet sie klein in der Ecke.
### Verbessert
- **Die Kopfleiste im Bearbeiten-Modus ist kürzer** (docs/ideen-5.8 Bild 16): 🎬 Anleitung, 🗄️ Backup und 🛡️ Sicherheit liegen in einem neuen **„⋯“-Menü** mit je einer Zeile, was sie tun, zusammen mit 🧭 Erste Schritte; ein kleines „neu“, bis es einmal geöffnet wurde. In der Live-Ansicht bleiben sie in der Leiste.

## [5.24.0] - 2026-11-20
### Neu
- **🩺 Haus-Check mit 🔧 Wartung** (Wahl des Besitzers, docs/ideen-5.21 Bild 1, mit der Wartung aus docs/ideen-5.15 Bild 9): eine neue Seite der Reiter-Leiste (auch unter 📱 „Mehr“, mit einem Chip „🩺 n prüfen“ auf Start und einer Zahl am Reiter) mit allem, was einen Blick braucht, an einem Ort:
  - **Dringend**: leere Batterien (mit %), Geräte offline, fällige Wartung. Ein Tipp auf ein Gerät zeigt es im Haus.
  - **Bald**: schwacher Funk (📡, wie die Funk-Karte zählt), ein Update von Home Assistant, Wartung in den nächsten zwei Wochen.
  - **Wartung**: Erinnerungen mit „in 23 Tagen“ und **„✓ Erledigt“**, das die Zeit neu startet; **„Vorschläge für deine Geräte“** aus dem Plan (Rauchmelder einmal im Jahr testen, Filter der Klimaanlage, Bürste des Saugroboters, Flusensieb der Waschmaschine, Heizkörper entlüften, Warmwasserspeicher warten …) mit ＋; **„＋ Erinnerung“** für alles andere (alle 7 … 365 Tage). Gespeichert mit den Einstellungen (`maintenance.py`).

## [5.23.1] - 2026-11-20
### Verbessert
- **📱 Handy: die Seite eines Raums zeigt oben groß den Raum, der sich in 3D dreht**, unten weich ausgeblendet, mit Namen und Werten des Raums im Bild, darunter die Bedienung über die ganze Breite (der Besitzer, 2026-11-20: „dass ich den Raum oben in so einem kleinen eingebetteten Fenster sehe und der dreht sich … unten die Bedienelemente“; seine Wahl aus sieben Arten, docs/ideen-5.23: C „groß mit Verlauf“). Der Raum dreht sich langsam; tippt man ins Bild, dreht man selbst, ein paar Sekunden später dreht er sich weiter.
- **📱 Handy: einen ganzen Raum ausschalten fragt erst nach** (der Besitzer: „nicht aus versehen das ganze zimmer ausmacht … nochmal bestätigen“): das 💡 auf einer Raum-Kachel und „Alle aus“ in der Liste der Lichter fragen „Alle 3 Lichter in „Wohnzimmer“ ausschalten?“ mit „Ja, ausschalten“ und „Abbrechen“.

## [5.23.0] - 2026-11-20
### Neu
- **📱 Die Handy-App, der nächste Schritt** (der Besitzer, 2026-11-20, nach 44 Bildern der Handy-App: „ich sehe nirgends wo ich am handy sagen kann welches gebäude ich auswählen kann“; seine Wahl: alles aus docs/ideen-5.22 Bild 45–52):
  - **Haus und Gebäude oben auf Start und Räume** („🏠 Demo-Haus · Haupthaus ▾“): ein Tipp öffnet eine Liste von unten mit allen Häusern und den Gebäuden des Hauses.
  - **Die Chips öffnen ihre Liste von unten**, man bleibt auf Start: „💡 11 an“ die Lampen, die brennen (ein Tipp macht eine aus, „Alle aus“ alle), „🪟 3 offen“ die offenen Fenster und Türen, „📴 offline“ die Geräte.
  - **Das 3D-Haus ist schlank**: kein ☰ und keine Reihe mit Ansicht-Knöpfen mehr; rechts runde Knöpfe **🎨 Farben im Haus**, **👁 Ansicht** und **🎬 Szenen**, jeder eine Liste von unten.
  - **„Mehr“ hat die Werkzeuge von ☰**: Haus und Gebäude, Bearbeiten, Anleitung (Videos), Backup, Sicherheit, Einstellungen, Klassische Ansicht.
  - **Die Einstellungen wie am Handy**: die Gruppen als Liste mit Symbolen; ein Tipp öffnet eine Gruppe als eigene Seite mit „‹ Einstellungen“; die Suche findet weiter jede Einstellung.
### Repariert
- 🏠 Urlaubs-Licht: gleich nach dem Speichern konnte in den wieder geöffneten Einstellungen der Plan für heute Abend kurz fehlen (die Seite hatte die Regeln noch vom Stand davor); sie fragen das Add-on jetzt beim Öffnen neu.

## [5.22.0] - 2026-11-20
### Neu
- **📱 Das Handy wie eine App** (der Besitzer, 2026-11-20: „eine bessere ansicht fürs handy das es nicht so selbstgebaut wirkt … mehr nach einer app aussieht … intuitiver“; seine Wahl: Bilder docs/ideen-5.21 8–10 „genau so“): am Handy in der Live-Ansicht hat die Leiste unten **fünf feste Reiter: Start, Räume, 3D-Haus, Energie, Mehr**.
  - **Start**: das Datum und ein Gruß nach der Tageszeit, Chips mit dem, was los ist (Lichter an, Alarm, offene Fenster, Geräte offline, leere Batterien, die Temperatur draußen; ein Tipp öffnet die Liste dahinter), ein Bild vom Haus („🧊 Haus in 3D ansehen“) und die Räume als Kacheln (Lichter an zuerst; der runde Knopf macht die Lichter eines Raums aus).
  - **Räume**: alle Räume mit Namen nach Etagen als Kacheln mit Temperatur und Licht.
  - **Ein Raum als eigene Seite**: eine Kachel öffnet die Karte des Raums groß, mit „‹ Räume“ / „‹ Start“ zurück.
  - **3D-Haus**: das Haus wie bisher (☰, Etagen-Knopf, Szenen-Leiste). **Mehr**: alle anderen Seiten (Heute, Klima, Kameras …, eigene Seiten), ⚙ Einstellungen und **„Klassische Ansicht (wie früher)“**, je Handy gemerkt; in der klassischen Ansicht hat ☰ „📱 Handy-Ansicht wie eine App“ für den Weg zurück.
- Tablets, die Dashboard-Karte, ein Raum-Tablet und der Bildschirm eines Gastes bleiben, wie sie sind.
- Video-Anleitung: der Clip „Am Handy: wie eine App“ (vorher „Am Handy: die Seiten“); die anderen Handy-Clips beginnen mit „3D-Haus“.

## [5.21.0] - 2026-11-20
### Neu
- **👥 Gäste-Zugang: Gäste steuern ihr Zimmer mit dem Handy** (der Besitzer, 2026-11-20: „es gibt im Home Assistant einen benutzer … gast und mit einem qr code … bekommt man eine karte dann zu gesicht die man steuern kann von dem raum den man vorher ausgewählt hat“; seine Wahl: der Gast meldet sich einmal als dieser Benutzer von Home Assistant an, darf Licht, Rollladen, Heizung und Musik / TV des Zimmers schalten, bis zu einem Datum): ⚙ → 👥 Benutzer & Tablets → **👥 Gäste-Zugang**: einschalten, der Benutzer von Home Assistant („gast“), das Zimmer und **„Bis“** (+1 Tag, +3 Tage, +1 Woche); dazu **der QR-Code der Adresse des Add-ons** und **„🖨 Karte drucken“**, eine Karte fürs Gästezimmer mit QR-Code, Benutzer und Passwort (nur für den Ausdruck eingetippt, nie gespeichert). Wie man den Benutzer „gast“ in Home Assistant anlegt, steht in vier Schritten dabei.
- **Was der Gast sieht:** nur die Karte seines Zimmers, groß, oben „👥 Willkommen · Gästezimmer · bis So., 23.11., 12:00“; dort Licht (mit den Szenen des Zimmers), Rollladen, Heizung und Musik / TV. Keine Reiter-Leiste, kein Alarm, keine Kameras, keine Einstellungen; die Karte lässt sich nicht schließen. Ist die Zeit um (oder der Zugang aus), steht dort **„Der Gäste-Zugang ist beendet“**.
- **Das Add-on sorgt selbst dafür** (`guest.py`): der Benutzer „gast“ bekommt alle Sperren außer dem Schalten, darf nie bearbeiten und nur die Geräte seines Zimmers schalten (Geräte darin, sein Bereich in Home Assistant, die Rollläden seiner Fenster) und nur diese Arten; ist es vorbei, gar nichts mehr.
- Demo: `?gast=1` zeigt, was der Gast sieht, `?gast=aus` das Ende.
- Den QR-Code macht qrcode-generator (MIT, `vendor/qrcode.js`, NOTICE.md).
- Video-Anleitung: die Clips „👥 Gäste-Zugang“ und „👥 Was der Gast sieht“.

## [5.20.0] - 2026-11-19
### Neu
- **🌗 Abläufe nach der Helligkeit: im Winter nichts mehr umstellen** (der Besitzer, 2026-11-19: „dass das addon merkt wie hell es aktuell ist … das man nicht die uhrzeit ändern muss sondern sich das addon an der helligkeit orientiert“; seine Wahl: nach dem Sonnenstand, als Auslöser, als Bedingung und als Haken an der Uhrzeit). Alles richtet sich nach der Sonne von Home Assistant (`sun.sun`), ohne Sensor:
  - **„Wenn → 🌗 Es wird dunkel / hell“**, ein neuer Auslöser: der Ablauf startet, wenn die Sonne unter (morgens: über) eine gewählte Stufe kommt: **Sonne steht tief** (6°, noch hell), **Sonne am Horizont** (0°), **Dämmerung** (−3°, etwa eine Viertelstunde nach Sonnenuntergang) oder **fast dunkel** (−6°). Im Sommer später, im Winter früher, von selbst.
  - **„Nur wenn → Dunkel / hell“** sagt jetzt auch, wie dunkel: „dunkler als „Dämmerung““ usw. (ohne Stufe wie bisher: die Sonne unter dem Horizont).
  - **Ein Haken bei „Uhrzeit“: „🌗 An der Helligkeit orientieren (wandert mit der Jahreszeit)“**: die eingetippte Zeit gilt für heute und hält dann ihren Abstand zum Sonnenuntergang (eine Zeit vor 12 Uhr: zum Sonnenaufgang): „Heute um diese Zeit, dann immer 2 Std 17 Min nach Sonnenuntergang“. Die Wochentage gelten weiter.
- Als Automation in Home Assistant werden daraus `numeric_state` der Sonnenhöhe und ein `sun`-Auslöser mit Versatz (haflows.py); das Add-on macht es selbst genauso (flows.py).
- Video-Anleitung: der Clip „🌗 Abläufe nach der Helligkeit“.

## [5.19.0] - 2026-11-19
### Neu
- **🔌 Stromfresser: was das Haus zieht, wenn alle schlafen** (Wahl des Besitzers 2026-11-19, Bild docs/ideen-5.15/06; seine Wahl: eine Karte auf der Seite ⚡ Energie, fest 2–5 Uhr, „⏰ Nachts abschalten“ legt einen Ablauf an): die Seite **⚡ Energie** hat eine neue Karte **„🔌 Stromfresser“**: was das Haus zwischen 2 und 5 Uhr zieht, im Mittel der letzten 14 Nächte aus den Langzeit-Statistiken von Home Assistant (die Zähler der Seite: Netz, Sonne, Batterie), in Watt und **€ im Jahr** (mit dem Preis der Seite); ein Balken geteilt in **Geräte im Standby** (rot), **läuft immer** (orange: Kühlschrank, Gefrierschrank, Router, Wärmepumpe … am Namen erkannt) und **ohne eigenen Zähler** (grau); die Geräte des Energie-Dashboards mit ihren Watt und € im Jahr, die größten zuerst.
- **„⏰ Nachts abschalten …“**: für die Geräte im Standby, deren Steckdose sich in Home Assistant schalten lässt (der Schalter am selben Gerät wie der Energie-Sensor, `api/energy/meters` „plugs“), sagt die Karte, was das Ausschalten von 1 bis 6 Uhr im Jahr spart, und der Knopf öffnet **▶ Abläufe** mit einem fertigen Ablauf (01:00 aus, 06:00 an, jeden Tag) zum Ansehen, Ändern und Speichern. Ein Gerät, das immer laufen muss, wird nie angeboten.
- Video-Anleitung: der Clip „🔌 Stromfresser“.

## [5.18.0] - 2026-11-17
### Neu
- **🏠 Urlaubs-Licht: das Haus sieht bewohnt aus** (Wahl des Besitzers 2026-11-17, Bild docs/ideen-5.15/07; seine Wahl: solange der Urlaubs-Alarm scharf ist, Lampen und Rollläden, eingestellt beim Urlaubs-Alarm): ⚙ → Warnungen & Alarm → 🛡 Urlaubs-Alarm → **🏠 Urlaubs-Licht**. Solange der Urlaubs-Alarm scharf ist, gehen die gewählten Lampen abends so an und aus wie bei euch: das Add-on lernt aus dem Verlauf von Home Assistant, wann jede Lampe an den Abenden der letzten 14 Tage an war, und spielt **jeden Abend einen anderen echten Abend** ab, jedes Mal verschoben um einen wählbaren **„Spielraum“ von ± 15 … 90 Minuten** (zuerst ± 30; der Besitzer: „dass es nicht immer zu genau der selben Zeit passiert … 1 Stunde Spielraum“), damit man von draußen kein Muster erkennt. Eine Lampe ohne Verlauf bekommt einen einfachen Abend (etwa 18:30 – 22:30). Die gewählten Rollläden gehen nach Sonnenuntergang runter und morgens hoch, jede Nacht zu einer anderen Minute; **ein Garagentor, ein Tor oder eine Tür wird nie angeboten oder bewegt** (an der Geräteklasse oder einem Namen auf Tor / Tür / door erkannt). Der Plan für heute Abend steht als Balken da (17:00 – 02:30), dazu aus wie vielen Abenden jede Lampe gelernt ist.
- **Es beißt sich nicht mit anderen Regeln:** es schaltet nur die gewählten Lampen und macht nur aus, was es selbst angemacht hat; eine Lampe, die schon an ist oder die jemand (oder eine andere Regel) zwischendurch schaltet, bleibt für den Abend in Ruhe; wird der Alarm ausgeschaltet (jemand ist heim), hört es sofort auf und macht nur die eigenen Lampen aus. Das Add-on macht es selbst wie die Heiz-Regeln (`vacation.py`), 📜 Protokoll und ▶ Abläufe sagen, was es getan hat.
- Video-Anleitung: der Clip „🏠 Urlaubs-Licht“.

## [5.17.0] - 2026-11-17
### Neu
- **📡 Funk-Karte: wie gut jedes Gerät seinen Sender hört** (Wahl des Besitzers 2026-11-17, Bild docs/ideen-5.15/03): der Knopf **„📡 Funk“** neben den Farbansichten (Normal · Temp. · Feuchte · CO₂ · Strom) zeigt über jedem Gerät und Fensterkontakt des gezeigten Gebäudes ein kleines Schild mit seinem Empfang, **grün gut, gelb mittel, rot schwach** (Zigbee-LQI ab 110 / 50, WLAN ab −67 / −80 dBm), dazu eine Karte „Empfang im Haus“ mit der Zahl je Farbe, den schwächsten Geräten (ein Tipp zeigt das Gerät im Haus) und einem Tipp (ein Zigbee-Gerät mit Strom in der Nähe der roten verstärkt das Netz). Den Empfangswert jedes Geräts findet das Add-on in den Listen von Home Assistant (`renames.signal_of`: „linkquality“ von Zigbee2MQTT, „rssi“ / „lqi“ von ZHA, das WLAN-Signal von ESPHome, Shelly, Tasmota). Zigbee2MQTT und ZHA liefern diese Entitäten ausgeschaltet: die Karte sagt, wie viele aus sind und wie man sie einschaltet. Die Schilder behalten ihre Größe auf dem Bildschirm, die schwachen liegen oben.
- Video-Anleitung: der Clip „📡 Funk“.

## [5.16.0] - 2026-11-17
### Neu
- **📸 Alarm mit Bild über deinen eigenen Telegram-Bot** (Wahl des Besitzers 2026-11-17, Bilder docs/ideen-5.15/04, 05: „wäre cool wenn das auch gehen würde über Telegram das mit dem Bild“; seine Wahl: eigener Bot, Grundriss und Kamera): ⚙ → Warnungen & Alarm → Nachricht aufs Handy → **„Telegram – eigener Bot (mit Bild)“**. Meldet sich Wasser, Rauch, Gas, Kohlenmonoxid oder der Alarm, kommt die Nachricht mit **der Etage von oben, dem Raum in Rot und einem Ring an der Stelle des Melders** (vom Add-on gezeichnet, `alarmpic.py`) und mit **dem Bild einer Kamera in diesem Raum** (das Kamerabild aus Home Assistant). Den Bot legt man einmal bei @BotFather an (fünf nummerierte Schritte mit dem Link), sein Schlüssel bleibt im Add-on; **„🔎 Chat finden“** zeigt, wer dem Bot geschrieben hat („Hallo“), der erste ist gleich angekreuzt. „Testnachricht“ schickt ein Beispielbild. Grundriss und Kamera lassen sich abschalten. CallMeBot, WhatsApp und die Benachrichtigungsdienste von Home Assistant bleiben wie bisher (Text).
- Video-Anleitung: der Clip „📸 Alarm mit Bild über deinen Telegram-Bot“; „Nachricht aufs Handy“ nennt ihn.

## [5.15.0] - 2026-11-17
### Neu
- **☀ Sonnenschutz: Rollläden nur dort, wo die Sonne scheint** (Wahl des Besitzers 2026-11-17 aus neun Ideen, Bilder docs/ideen-5.15/01, 02): 🌡 Klima → **☀ Sonnenschutz**. Der Grundriss weiß, wohin jedes Fenster schaut (die Seite seiner Wand, die in keinem Raum liegt, ist draußen), Home Assistant weiß, wo die Sonne steht (`sun.sun`): nur der Rollladen, auf dessen Fenster die Sonne scheint, fährt runter (auf 30 %, einstellbar), solange die Sonne höher als 15° steht, höchstens 75° seitlich, und es warm ist (draußen über 22 °C oder im Raum über 24 °C; beides auch „egal“), auf Wunsch nur, wenn das Wetter Sonne meldet; er fährt dorthin zurück, wo er war, wenn die Sonne 20 Minuten weg ist. Ein offenes Fenster behält seinen Rollladen oben (ein unten stehender fährt sofort hoch, zum Lüften). Das Add-on macht es selbst wie die Heiz-Regeln (auch ohne offenen Bildschirm, `sunshade.py`); die Karte zeigt jedes Fenster mit Rollladen, wohin es schaut, „jetzt Sonne“ / „Schatten“ / „unten“ und einen Schalter je Fenster zum Ausnehmen. ▶ Abläufe und 📜 Protokoll sagen, was er getan hat.
- **Die Regeln beißen sich nicht** (der Besitzer: „pass auf das die regeln sich dann nicht beißen“): einen Rollladen, den jemand, ein Ablauf oder die Alarmanlage verstellt hat, lässt der Sonnenschutz in Ruhe, bis die Sonne weg ist (er fährt ihn nicht zurück); einer, der schon weiter unten ist, bleibt so; die Karte nennt die eigenen Abläufe, die denselben Rollladen fahren.
- **🧭 Wo ist Norden?** (der Besitzer: „die Ausrichtung am Kompass anpassen ohne das Haus neu zu zeichnen“): ein Grundriss, der nicht mit Norden nach oben gezeichnet ist, bekommt seine Richtung in der Karte (−45 · −5 · +5 · +45, ein kleiner Kompass), mit dem Haus gespeichert (`layout.north`). Die Richtungen der Fenster, der Sonnenschutz und der Kompass im 3D-Bild („Blick von …“) folgen; nichts wird neu gezeichnet.
- Video-Anleitung: der Clip „☀ Sonnenschutz“.

## [5.14.1] - 2026-11-17
### Verbessert
- **Drehen und Zoomen des Hauses ist leichter fürs Tablet** (#138, der Besitzer, 2026-11-17: „Tablet flüssiger beim Drehen“): in „Live“ werden die Möbel einer Etage zusammen gezeichnet, und jetzt kommen alle Farben einer Art von Oberfläche (matt, glänzend, Metall …) in ein Stück statt ein Stück je Farbe. Das Musterhaus („alles drin“) braucht im ganzen Haus etwa **800 Zeichenaufrufe** statt 1.205 (1.689 beim Bearbeiten); eine einzelne Etage etwa ein Drittel weniger. Auch Geräte mit Home Assistant machen mit: nur was ein Zustand ändert (das Leuchten einer Lampe, ein Fernsehbild, ein Türflügel, ein Rollladen) bleibt einzeln. Es sieht aus wie vorher: jede Farbe, jede Ecke, Solarzellen über ihrem Rahmen.
- Ein Teil, das danach in „Live“ versteckt, gezeigt oder verschoben wird (eine Person kommt heim, der Strom-Editor), wird sofort wieder einzeln gezeichnet.

## [5.14.0] - 2026-11-16
### Neu
- **🏗 Das Geländer eines Balkons Seite für Seite** (der Besitzer, 2026-11-16: „ich hätte gerne, dass ich sagen kann, wie weit das Geländer in einer Richtung geht oder ob eine Geländertür dort ist … bei mir geht das Geländer nur an zwei Seiten“): ein Balkon oder eine Dachterrasse hat in den Eigenschaften **Geländer je Seite**: jede Seite mit Geländer bekommt eine Nummer („Seite 1 · 4,00 m“, dieselbe Nummer steht im Grundriss an der Seite) und lässt sich **ausschalten**, **kürzen** („Geländer von … bis“) oder bekommt eine **🚪 Geländertür** (Mitte und Breite, anfangs 90 cm). Im Grundriss ist das Geländer eine helle Linie, eine Tür eine Lücke mit Aufschlag; die Enden ◆ und die Tür ■ lassen sich an der Seite entlang **ziehen**. In 3D ist die Tür ein Flügel im Rahmen wie das Geländer (Stäbe, Glas oder Latten) mit Griff. Eine Ecke mehr oder weniger lässt die Einstellungen an ihrem Platz. Auch im JSON-Import und -Export (`railSides`).
- **🔓 „Grundriss offen“ oben in der Leiste** (der Besitzer: „Grundriss sperren ist so schwer zu finden, wie kann man das einfacher machen?“, seine Wahl: „Knopf oben“): beim Bearbeiten steht der Knopf neben „Speichern“ immer da: **🔓 Grundriss offen** sperrt Wände und Räume mit einem Tipper, **🔒 Grundriss gesperrt** entsperrt nach einer Frage (vorher war er nur im gesperrten Zustand zu sehen).
- **🏘 Flächen des Grundstücks gehören zu einem Gebäude** (der Besitzer: „ich möchte, dass zum Beispiel der Rasen zu einem Gebäude gehört und dann nur dann sichtbar ist“): Rasen, Wege, Terrassen und Plateaus lassen sich einem Gebäude geben, in der Liste der Gebäude („Flächen des Grundstücks“) oder bei der Fläche selbst („Gebäude“); dann zeigen sie sich nur, wenn oben dieses Gebäude (oder alle) gewählt ist. Ein Plateau gehört von selbst zu dem Gebäude, dessen Räume darauf stehen, und die Außentreppe darauf auch.
- **🚗 „Steht unten auf dem Rasen (Garage, Carport)“** (der Besitzer: „bei Garagen sollte das ja bis zum Boden gehen“): ein Raum im Erdgeschoss eines Plans mit Plateau (Höhe des Bodens) lässt sich aus dem Plateau ausschneiden: sein Boden liegt unten auf dem Rasen wie eine Garage, in die man eben hineinfährt, das Plateau endet am Haus (auch ein Streifen vor der Garage, den ein als Kasten gezeichnetes Plateau ließ). „▲ Plateau unter dieses Gebäude“ lässt solche Räume weg. Der Haken aus gibt ihn dem Plateau zurück.
- **📐 Rechter Winkel und parallel beim Zeichnen** (der Besitzer: „dass man sieht, wann es ein rechter Winkel ist und wann etwas parallel ist zur nächsten Wand oder Linie“): beim Zeichnen einer Wand, eines Raums, Klotzes, einer Fläche oder Bodenöffnung rückt eine Linie, die höchstens 4° von einem rechten Winkel zur Linie davor (oder zu einer Wand, die dort endet) oder von parallel zu einer Wand oder Kante der Etage abweicht, genau darauf; der Plan zeigt **∟ 90°** an der Ecke oder **∥** an beiden Linien, die Linie, der sie folgt, leuchtet, und die Statuszeile sagt es. Mit Alt zeichnet man frei, eine Ecke, auf die sie springt, bleibt genau.

### Verbessert
- **Ein Haus löschen nur mit eingetipptem Namen** (der Besitzer: „ein Haus löschen darf man nur, wenn man bestätigen oder so eintippt … das sollte niemals aus Versehen passieren“): ⚙ → Häuser → „Löschen“ fragt nach dem Namen des Hauses; alles andere löscht nichts. Das Add-on hebt außerdem die letzten 10 gelöschten Häuser als Kopie auf (`deleted-houses/` in seinem Datenordner).

### Repariert
- **Ein Balkon im Obergeschoss blieb über einem Plateau 60 cm tiefer** (#761, die Bilder des Besitzers von „Raum 17“: „ich glaube, das liegt daran, dass unten ein Plateau ist“): die Etagen über dem Erdgeschoss gingen nur dort mit dem Plateau hoch, wo sie darüber lagen, ein Balkon, der darüber hinausragt, blieb auf der alten Höhe, unter den Türen. Ein Raum im Obergeschoss, der am Haus hängt, geht jetzt mit dem Plateau hoch, das er berührt, seine Geräte und Wände auch.
- **Das Plateau blieb stehen, wenn ein anderes Gebäude gezeigt wurde** (#762, der Besitzer: „jetzt bleibt aber das Plateau stehen“): siehe „Flächen des Grundstücks gehören zu einem Gebäude“.
- Video-Anleitung: „Balkon“ zeigt das Geländer je Seite und die Tür, „Grundriss sperren“ den Knopf oben, „Wände zeichnen“ den rechten Winkel; die Clips zu Plateau und Gebäuden geprüft.

## [5.13.1] - 2026-11-16
### Verbessert
- **Der Start geht am langsamen Tablet schneller** (#759, der Besitzer, 2026-11-16: „es lädt immer lange“): die Seite fragte das Add-on sechsmal nacheinander (wer schaut, die Einstellungen, die Häuser, der Plan, die Modelle …) und wartete auf jede Antwort; jetzt fragt sie alles auf einmal. Am nachgebauten Tablet mit 1,5 s je Antwort steht das Haus nach 3 s da statt nach über 10 s.
- **Ein Lade-Zeichen, solange die Seite startet**: ein drehender Ring statt der halb fertigen Seite (Knöpfe ohne Text, kein Haus, rechts eine Liste aus Punkten). Er nimmt keine Berührung an, so trifft man nichts aus Versehen.

### Repariert
- **Der Tipper, der das Tablet weckt, öffnete ein Zimmer** (#759: „manchmal leere Sachen … nur wenn ich erneut auf den Stock drücke“): lief der Bildschirmschoner „Haus dreht sich“ oder „Etagen nacheinander“, ging der Aufweck-Tipper durch bis ins Haus und öffnete das Zimmer unter dem Finger für sich allein (oder schaltete, was dort lag). Der Tipper weckt jetzt nur noch, wie bei der großen Uhr und beim schwarzen Bildschirm.
- **Nach „Etagen nacheinander“ blieb das Stockwerk der Runde stehen**: das Stockwerk, bei dem die Runde gerade war (ein leerer Dachboden, der Keller), blieb auf dem Bildschirm. Beim Aufwecken (Tipper, Bewegungsmelder) kommt sofort die Startansicht zurück.
- **Nach dem Öffnen der App musste man erst tippen**: eine Seite, die wieder zu sehen ist (die App wird geöffnet, der Bildschirm geht an), beendet Bildschirmschoner und Abdunkeln von selbst.
- **Die Willkommen-Karte lag beim Laden über der Seite**: bei einem langsamen Start stand die Karte „Willkommen“ eines leeren Hauses mit drei leeren Knöpfen da, bis der Plan kam, und ein Tipper darauf begann zu zeichnen. Sie kommt erst, wenn der Plan geladen und wirklich leer ist.

## [5.13.0] - 2026-11-15
### Neu
- **🏢 Bildschirmschoner „Etagen nacheinander“** (der Besitzer, 2026-11-15: „mehr Einstellungen für Tablets … nicht nur ein und aus“; seine Wahl im Chat, der Rest davon kam in 5.12.0): ⚙ → 📱 Wandtablet → Bildschirmschoner hat einen fünften Knopf: die Etagen nacheinander, jede 12 Sekunden, das Haus dreht sich dabei langsam mit der eingestellten Geschwindigkeit (auf Wunsch mit Uhr darüber). Auch als Voreinstellung je Tablet.
- **🧽 Putz-Knopf**: auf Tablets (mit Finger, nicht mit Maus; nicht am Handy) ein 🧽 oben in der Leiste von „Live“: ein Tipp, und der Bildschirm nimmt 30 Sekunden lang keine Berührung an (10 bis 300, ⚙ → 📱 Wandtablet), mit Countdown, so kann man ihn abwischen, ohne etwas zu schalten. Lässt sich ausschalten.
- **📱 Mehr eigene Werte je Tablet**: ⚙ → 👥 Benutzer & Tablets → ⚙ beim Benutzer hat die Klappe **📱 Wandtablet: mehr eigene Werte**: die Minuten bis zum Bildschirmschoner, wie schnell sich das Haus dreht, die Uhr darüber, die Minuten bis zum Abdunkeln, wie dunkel, die Uhr im dunklen Bild, **ein eigener Bewegungsmelder** (jedes Tablet hängt in einem anderen Raum), das nächtliche Neuladen und der 🧽 Knopf mit seinen Sekunden, jeweils „Wie allgemein“ oder ein eigener Wert. Auch in `users.json`. (Bildschirmschoner, Abdunkeln und „Bildschirm nie ausgehen lassen“ selbst bleiben oben bei den Voreinstellungen.)
- **💡 Die echte Helligkeit mit Fully Kiosk**: in derselben Klappe bekommt ein Tablet mit der App Fully Kiosk (in Home Assistant eingebunden) seine **Helligkeit** (`number.…_screen_brightness`) und seinen **Bildschirm**-Schalter (`switch.…_screen`): das Add-on stellt es hell (80 %), solange der Bildschirm wach ist, dunkel (10 %), solange er abgedunkelt ist, und schaltet auf Wunsch den Bildschirm aus, solange der Bildschirmschoner läuft (wieder an: der Bewegungsmelder oder Fullys eigene Bewegungserkennung). Die Beta tut nichts, solange das normale Add-on läuft.
- **🎚 Schalten je Geräteart**: ⚙ → 👥 Benutzer & Tablets → ⚙ beim Benutzer hat die Klappe **🎚 Schalten je Geräteart**: für Licht, Rollos, Heizung, Musik & TV, Steckdosen & Geräte **✋ nur ansehen**, **💡 nur an/aus** (keine Helligkeit, Farbe, Temperatur, Lautstärke, Position) oder **🎚 alles**; für Schlösser, Tore & Garage und für Szenen & Abläufe ✋ oder 🎚. Ein Kindertablet darf das Licht an- und ausschalten, aber nicht die Garage öffnen. Das Add-on lehnt es auch selbst ab (auch den Garten, die Heiz-Knöpfe und die Abläufe); Helligkeit und Farben einer Lampe sind dann ausgeblendet, ein Tipp, der nicht erlaubt ist, sagt „🔒 Das darf dieses Tablet bei dieser Art Gerät nicht.“ Die Sperre „Geräte schalten“ nimmt weiter alles weg.
- Video-Anleitung: „Benutzer und Wandtablets“ zeigt das Schalten je Geräteart, „Wandtablet“ den 🧽 Knopf, „Bildschirmschoner“ nennt die Etagen.

## [5.12.0] - 2026-11-15
### Neu
- **💤 Mehr fürs Wandtablet: Bildschirmschoner, Abdunkeln und Aufwecken** (der Besitzer, 2026-11-15: „mehr Einstellungen für Tablets … das man nicht nur ein und aus schalten kann … bisher kann man nur irgendwie Bildschirm abdunkeln“): ⚙ → **Wandtablet** hat jetzt drei Teile. **💤 Bildschirmschoner**: *Haus dreht sich* (langsam, normal oder schnell, auf Wunsch mit einer Uhr über dem Haus), *Große Uhr* (Uhrzeit, Datum und Wetter, schwarz dahinter; die Uhr rückt jede Minute ein Stück, damit sie sich nicht einbrennt) oder *Schwarz*, nach den eingestellten Minuten. **🌙 Abdunkeln**: nach Sonnenstand, nach Uhrzeit oder jetzt auch *Immer (wenn niemand tippt)*, nach den eingestellten Minuten (vorher immer eine Minute), wie dunkel (20 bis 95 %, vorher immer 72 %) und eine Uhr auf dem dunklen Bildschirm. **⚡ Aufwecken und wach halten**: ein Bewegungsmelder, der den Bildschirm hell hält, solange er jemanden sieht, *Bildschirm nie ausgehen lassen* (die Bildschirmsperre des Browsers, über https) und *Jeden Tag neu laden um* (nur wenn gerade niemand tippt). Jeder Teil hat einen Knopf **▶ … jetzt zeigen**, um es sofort zu sehen, bis zur nächsten Berührung (`kiosk.js`, `kioskscreen.js`).
- **Je Tablet**: ⚙ → Benutzer & Tablets → ⚙ in der Zeile eines Benutzers gibt diesem Tablet einen eigenen Bildschirmschoner, eigenes Abdunkeln und „Bildschirm nie ausgehen lassen“, das Handy bleibt dann, wie es ist.
- Video-Anleitung: der Clip „Wandtablet“ zeigt Bildschirmschoner und Abdunkeln.

### Repariert
- **Der Bildschirmschoner startete nie** (#756): das drehende Haus kam nur zusammen mit „Zurück zur Startansicht nach … Minuten“, also nie, solange dort 0 stand (so ist es, wenn man nichts ändert), und nicht auf einem Tablet, das seit dem Laden der Seite niemand berührt hatte. Jetzt hat er eigene Minuten und startet in beiden Fällen. Ein früher gesetzter Haken wird zu „Haus dreht sich“.

## [5.11.0] - 2026-11-14
### Neu
- **🎨 Das Dach in eigener Farbe, mit Ziegeln, Schiefer oder Blech** (#752, Miicki: „Mein Haus hat zum Beispiel dunkelgraue Ziegel, in der App ist das Dach aber immer ziegelrot“): der Dach-Editor hat unter „Form“ den Abschnitt **🎨 Farbe & Deckung** (auch die klassische Leiste): ein Farbfeld und die üblichen Farben zum Antippen (Ziegelrot, Dunkelrot/Engobe, Braun, Anthrazit, Dunkelgrau, Schiefergrau, Schwarz, Zinkgrau) und die Deckung: glatt (eine Farbe, wie bisher), Dachziegel, Biberschwanz, Schiefer oder Blech mit Stehfalz, als Muster mit Relief gezeichnet, die Reihen entlang der Traufe und die Falze die Schräge hinunter. Jedes Dach der Etage nimmt sie (die weiteren Dächer, der Flügel eines L-Hauses), die kleinen Dächer der Gauben etwas dunkler, so wie Rot zu Dunkelrot. Nichts eingestellt: Ziegelrot wie immer. Im Sparmodus „Schnell“ einfarbig, im Design Hologramm wie bisher (`rooflook.js`).
- **🪜 Treppen mit Belag wie ein Raum** (#753, Miicki: „Treppen mit denselben Bodenbelägen belegen können wie die Räume … Ausserdem soll die Farbe des Geländers bzw. Handlaufs einstellbar sein“): die Eigenschaften einer Treppe haben **Belag & Farben**: die Trittstufen nehmen jeden Bodenbelag eines Raums (Parkett, Fischgrät, Fliesen, Stein, Beton, Teppich …) mit Farbe, Größe und Winkel, die Dielen entlang jeder Stufe (quer zur Laufrichtung), oder eine Farbe; **„Wie der Boden von Diele“** nimmt den Belag des Raums, in dem die Treppe steht; **Setzstufen & Wange** bekommen eine eigene Farbe (Weiß, Grau, Anthrazit, Eiche …; ohne: wie die Trittstufen); Handlauf und Säule einer Wendeltreppe eine Farbe (Edelstahl, Grau, Anthrazit, Schwarz, Weiß, Eiche, Nussbaum). Nichts eingestellt: beige Stufen wie immer (`stairlook.js`). Die anderen Treppen haben im 3D-Bild noch kein Geländer: das steht im Feld.
- **🚪 Türen und Fenster in ihren Farben** (#754, Miicki: „Die Farbe von Türblatt und Zarge einstellen können, pro Türe und als Standard für das ganze Haus“): die Eigenschaften einer Tür haben **Türblatt** und **Zarge** (ein Garagentor: das Tor), die eines Fensters **Rahmen**, je mit den üblichen Farben zum Antippen (Holz, Eiche, Nussbaum, Weiß, Hellgrau, Anthrazit, Schwarz, Rot); ohne: wie im Haus. Für das ganze Haus in ⚙ → **Haus außen**: Türblatt und Zarge der Innentüren und der Haustür (jede Tür nach draußen: Haustür, Terrassentür; ohne: wie die Innentüren), und „Fensterrahmen“ auch **Holz**. Rot, Gelb und Grün eines Kontakts liegen weiter darüber (`doorlook.js`).
- ✨ Neu: ein Abschnitt **🎨 Aussehen** bei Treppen, Türen und Fenstern, mit dem, was eingestellt ist („Eigene Farben“, „Parkett Eiche“); „🔍 Einstellung suchen“ findet Türblatt, Zarge, Setzstufen, Geländer.
- Video-Anleitung: der Clip „Farben: Dach, Treppe, Türen und Fenster“ (house-looks).

## [5.10.0] - 2026-11-14
### Neu
- **🃏 Die Raumkarte mit Reitern** (der Besitzer, 2026-11-14: „Designvorschläge für … diese Raumkarte … schöner, einfacher zu bedienen, visuell ansprechender … zauber mal irgendwas“; fünf Entwürfe als Bilder in `docs/ideen-5.10/`, seine Wahl: Idee 3 „Reiter“ und am Handy Idee 4 „erst kurz“): ein Tipp auf einen Raum in der Live-Ansicht öffnet eine Karte statt einer langen Liste (im Wohnzimmer der Demo waren es drei Handy-Bildschirme) und am PC statt zwei Kästen (die Heizung stand in einem eigenen Kasten daneben). Oben Symbol und Name des Raums und „27,0 m² · 💡 3 von 5 an“, darunter seine Werte als Chips: Temperatur, Luftfeuchte, CO₂ (grün, gelb ab 800 ppm, rot ab der Lüft-Grenze der Farbansicht „CO₂“), Strom (die Summe seiner Sensoren in W) und „🪟 3 offen“ in Rot; ein Tipp auf einen Chip öffnet seinen Reiter. Dann die Reiter **💡 Licht** (3/5) · **🪟 Rollo** (60 %) · **🌡 Klima** (21,4°) · **📺 Geräte** · **🚪 Fenster** (roter Punkt, solange eins offen ist), nur die, die der Raum hat, immer einer offen; der zuletzt gewählte bleibt für den nächsten Raum.
- **💡 Licht: Lampen zum Wischen**: jede Lampe ist ein Balken, so weit gefüllt, wie sie hell ist, in ihrer eigenen Farbe; ein Tipp schaltet sie, seitlich ziehen stellt die Helligkeit (gesendet beim Loslassen, wie bei der Karte „Lichtsteuerung“), lange drücken oder 🎨 klappt Farben, Effekte und Szenen auf. Die Szenen und Skripte des Raums nur einmal, als Knöpfe mit Symbol (🛋️ Gemütlich, 🎬 TV-Abend, ⏻ Aus …) ohne den Raumnamen davor; „Alle an“ / „Alle aus“ neben der Überschrift; „🎨 Farbe & Weißton für alle“ zum Aufklappen (vorher nahm es immer den oberen Teil der Karte ein).
- **🌡 Klima: was der Heizplan macht, bleibt im Blick** (der Besitzer: „dass dort dann auch angezeigt wird ob es gerade im Heizplan oder so verwendet wird. Nicht dass es dann untergeht“): oben die Zeile der Heiz-Regeln („📅 Heizplan: ☀️ Komfort 21 °C“, „⏸️ Heizung pausiert · Fenster offen …“, „✋ von Hand gedreht …“, „🚀 Boost bis …“) mit 🔥 Trotzdem heizen, 🚀 Boost, 🔎 Wird benutzt und der Zeile der Raumfühler, wie auf 🌡 Klima; die Thermostate mit − / +, Modi und Vorwahl, unter − / + **⏸️ Heizplan aussetzen** (oder „▶ fortsetzen“ mit der Uhrzeit); die Sensoren des Raums als kleine Kästchen. Der Reiter zeigt das Zeichen der Regel neben der Temperatur (21,4° ⏸️).
- **📱 Am Handy kommt die Karte erst klein**: das Haus bleibt darüber zu sehen; die Karte zeigt die Werte und bis zu vier große Knöpfe (💡 Licht „3 an“, 🎬 Szenen, 🪟 Rollo „60 %“, 🌡 Heizung „21,4° ⏸️“) und darunter, was der Heizplan gerade macht. Ein Knopf öffnet die ganze Karte bei seinem Reiter, ebenso „⌃ Alles zeigen“ oder der Griff nach oben gezogen; nach unten gezogen wird die Karte wieder klein, noch einmal geht sie zu. Die Werte sind eine Zeile zum Wischen.
- Video-Anleitung: der Clip „Am Handy: die Karte eines Raums“ (phone-room); „Einen Raum öffnen“, „Heizung einstellen“ und „Rollladen“ zeigen die Reiter.

### Repariert
- **Szenen in der Raumkarte zeigten ein rohes Datum und standen doppelt da** (#750): unter „Szenen & Skripte“ stand bei jeder Szene ihr letzter Lauf als `2026-11-13T22:23:31.697Z`, und dieselben Szenen standen noch einmal unter „Ganzer Raum“. Jetzt ist jede Szene ein Knopf, ohne Datum.
- Video-Anleitung: ein Ziehen in einem Handy-Clip drückte dort, wo die Maus zuletzt war, statt dort, wo das Ziehen anfängt (`recorder.py`).

## [5.9.2] - 2026-11-13
### Neu
- **🧩 Die Integration für Docker hat ein eigenes Symbol** (#744, aixmoyu nach seinem Test von 5.9.1 mit einem echten Home Assistant Container: „Die Integration hat kein Symbol“): dasselbe Haus wie beim Add-on, in `custom_components/floorplan3d/brand/` (Symbol und Logo, jeweils auch in doppelter Größe). Home Assistant ab 2026.3 zeigt es unter Einstellungen → Geräte & Dienste und in HACS; vorher stand dort ein leerer Platzhalter. Gezeichnet von `python3 tools/make_addon_icons.py --brand`.

### Verbessert
- **Docker-Anleitung: Home Assistant und 3D Floorplan in einer Compose-Datei** (#744, aixmoyu: „es würde helfen, so ein Compose-Beispiel in die README von HA-Floorplanner-Connector aufzunehmen“): das Beispiel, das er getestet hat, mit Home Assistant im Host-Netzwerk und 3D Floorplan daneben, in `container/README.md` und in der README von `HA-Floorplanner-Connector` (die zeigt HACS). Es sagt, welche Adresse wohin gehört: `HA_URL` ist die Adresse des Computers (nicht `http://homeassistant:8123`), die Integration bekommt Port 8100.

## [5.9.1] - 2026-11-12
### Repariert
- **📅 Heizplan: der ganze Tag war links zusammengedrückt** (#747, das Foto des Besitzers: „der Heizplan ist glaube ich falsch dargestellt … das war eigentlich richtig eingestellt und jetzt ist es so seltsam“): jeder Tag der Woche (z. B. Nacht 17° · Komfort 24° bis 19:45 · Nacht 17°) stand nur im linken Viertel, bis etwa „6:00“ der Uhrzeiten darunter, mit Lücken zwischen den Blöcken. Der Plan selbst stimmte (die Zeile „Jetzt: … bis 19:45“ sagte es richtig). Der Knopf „⏸️ Heizplan aussetzen“ (4.71.0) hatte denselben Klassennamen wie ein Tag des Plans, und seine Regel „höchstens 340 px breit, 8 px Lücken“ galt auch für den Plan. Der Knopf hat jetzt einen eigenen Namen; ein Tag füllt wieder die ganze Breite unter 0:00–24:00.
- **Die Sperre „Heizplan aussetzen“ versteckte den ganzen Plan** (#747, dieselbe Ursache): ein Benutzer oder Tablet mit dieser Sperre (⚙ → Benutzer & Tablets) sah gar keinen 📅 Heizplan. Jetzt versteckt sie nur den Knopf.

## [5.9.0] - 2026-11-12
### Neu
- **🐳 Docker: ein fertiges Image** (#744, aixmoyu: „kein fertiges Image … jedes Update ist eine Neuinstallation“): jedes Release veröffentlicht `ghcr.io/burned4aim/floorplan3d` für amd64, arm64 und arm/v7 (Raspberry Pi, NAS): `latest`, die Version und `5.9` mit „Release to everyone“, `beta` mit jeder neuen Version. Die Compose-Datei nennt es, so braucht `docker compose up -d` kein Klonen und kein Bauen mehr, und `docker compose pull && docker compose up -d` aktualisiert. Der Workflow startet das Image, bevor er es veröffentlicht, und sagt, wenn das Paket noch nicht öffentlich ist (`.github/workflows/container-image.yml`).
- **📦 Die Home-Assistant-Integration für Docker als Paket mit Prüfsumme**: jedes Release hat `floorplan3d-connector.zip` (im Konfigurationsordner von Home Assistant auspacken) und seine SHA-256 für `sha256sum -c`; derselbe Commit gibt immer dieselben Bytes (`tools/connector_package.py`).
- **🧩 Die Integration über HACS**: HACS führt dieses Repository als Dashboard (die Karte, seit heute im HACS-Store) und kennt ein Repository nur unter einer Art, darum bekommt die Integration ein eigenes kleines Repository, `HA-Floorplanner-Connector` (benutzerdefiniertes Repository, Typ Integration, „3D Floorplan Connector“). Es füllt sich jede Stunde selbst aus den Releases hier, mit derselben Version, demselben Tag und demselben Vorab-Status, so bietet HACS jedes Update an (`tools/connector_mirror.py`, seine Vorlage `container/connector-repo/`).
- **⚠ Verschiedene Versionen werden genannt**: die Integration hat jetzt die Version des Releases (5.9.0 statt ihrer eigenen 1.4.5; `tools/make_manifest.py` trägt sie ein), und der Container sagt seine Version ohne Anmeldung (`/auth/version`). Sind sie verschieden, sagt Home Assistant unter **Einstellungen → Reparaturen**, welches von beiden zu aktualisieren ist (geprüft beim Start, jede Stunde und nach einer gescheiterten Anmeldung, dazu eine Zeile im Protokoll), und die Versions-Pille der Seite unter `/floorplan/` zeigt ⚠ mit beiden Versionen (`versions.py`, `version.js`).

### Verbessert
- **Die Karte ist im HACS-Store** (Frenck vom HACS-Team: „zuerst nach ‚3D Floorplan Card‘ in HACS suchen, das benutzerdefinierte Repository nur noch als Ausweg“): die README, die Anleitung des Add-ons und die Tablet-Anleitung in ⚙ sagen jetzt „nach 3D Floorplan Card suchen“; das benutzerdefinierte Repository ist der Ausweg.
- **Eine Anleitung für Docker** (`container/README.md`): das Image, die Integration über HACS oder als ZIP, ein Abschnitt „Update“ (beide gehören zusammen), die Tags des Images und die Prüfsummen.

## [5.8.1] - 2026-11-12
### Verbessert
- **🪟 Rollläden in der Raum-Leiste rechts wie auf ihrer Karte** (#742, der Besitzer: „ich will bei den Rollo-Sachen, wenn man es in der Leiste rechts hat, dass man auch das mit den voreingestellten Sachen wie 50 % machen kann und dass es besser aussieht“): ▲ Hoch · ■ Stopp · ▼ Runter als eine Reihe gleich großer Knöpfe (vorher „Öffnen“ in der ersten Zeile, „Stopp“ und „Schließen“ in der zweiten; ein Vorhang zeigt die Seiten, zu denen er aufgeht), der Schieber und die Stufen 0 · 25 · 50 · 75 · 100 %, die, auf der er steht, leuchtet. Ein Rollladen, der seine Position nicht meldet, hat nur die Knöpfe; ein Garagentor behält Öffnen · Stopp · Schließen (`rpcover.js`).

### Repariert
- **Die Lichter-Liste „💡 n an“ ließ sich seitlich scrollen** (#740): die Namen waren abgeschnitten („Ganzes…“), „Aus“ stand rechts außerhalb. Die Seite 📜 Protokoll hat Zeilen mit denselben Klassennamen, und ihre vier breiten Spalten galten auch in der Lichter-Liste. Die Regeln der Liste gelten jetzt nur in ihr.
- **„11 Lichter aus: Ganzes Haus“ lag auf 🔍 und 🎤** (#741): die Meldung unten links verdeckte die Suche, das 🎤 und „Blick von N“ des Kompasses und blieb bis zur nächsten Meldung stehen. Jetzt steht sie im 3D-Bild über dem Kompass (die Etagen-Leiste endet darüber), in der Live-Ansicht so schmal wie die Etagen-Leiste (die Raum-Kacheln beginnen rechts davon), und geht nach 6 s wieder weg (im Bearbeiten bleibt der Hinweis eines Werkzeugs stehen). Am Handy liegt sie für diese Sekunden auf der Zeile mit Uhrzeit und Wetter ganz unten (vorher war sie in der Live-Ansicht gar nicht zu sehen) (`statusline.js`).
- **Die Raum-Leiste zeigte „Offen“, während der Rollladen auf 89 % stand** (#742): nach einem Tipp behielt der Schieber den Fokus, und solange eines ihrer Felder den Fokus hat, zeichnet sich die Leiste nicht neu. Ihre Schieber (Rollläden und Helligkeit der Lampen) geben den Fokus nach dem Loslassen zurück. Und die Leiste zeichnet sich nur noch neu, wenn sich an dem, was sie zeigt, etwas geändert hat, und nie, während ein Finger oder die Maus auf ihr gedrückt ist: vorher zeichnete sie sich bei jeder Zustandsänderung im Haus neu (in der Demo etwa alle zwei Sekunden), und ein Tipp genau in diesem Moment ging verloren.

## [5.8.0] - 2026-11-12
### Neu
- **⚙ Einstellungen mit einem Tipp** (der Besitzer: „schau mal, ob du in den Einstellungen oder so Sachen findest, die man vereinfachen oder visuell besser darstellen kann, so dass es das Bedienen erleichtert“, seine Wahl aus den Bildern in `docs/ideen-5.8/`, Idee ①): jedes An/Aus-Häkchen in den Einstellungen ist ein Schalter (groß genug für den Finger, die Beschriftung links); eine kurze Auswahlliste (Design, Einheiten, Raster, Leistung, Schilder, Etagen darunter, Abstand der Etagen, Fensterrahmen, Erde, Himmel, nachts abdunkeln, Oberfläche, „Zu Hause, wenn“) ist eine Knopfleiste mit allen Möglichkeiten auf einen Blick, das Design und die Fensterrahmen mit einer Farbprobe, eine Anmerkung in Klammern als kleine zweite Zeile; „Wand-Deckkraft“ und „Etagen darunter sichtbar“ sind Schieberegler mit „72 %“ (vorher eine nackte 0.72), der Leuchtfleck auch; Wandhöhe, Wanddicke, Reichweite und Leuchthöhe der Lampen zeigen ihre Einheit (m oder ft); eine lange graue Erklärung zeigt zwei Zeilen und „mehr …“ (die Suche zeigt sie ganz). Die Auswahlliste bleibt versteckt in der Seite: sie ist weiter das, was gespeichert wird (`setcontrols.js`).
- **🗂 „Reiter unten“: ein Knopf je Seite** (Idee ②): ☀ Heute, ⚡ Energie, ▶ Abläufe, 👨‍👩‍👧 Familie, 🏠 Zu Hause, 🎵 Musik & TV, 🧺 Haushalt, 🚗 Auto, 🌱 Garten oben, darunter nur die Einstellungen der gewählten Seite (vorher alle neun untereinander; je Browser gemerkt). Die Kalender, Szenen und Gartenventile zum Ankreuzen sind dort auch Knöpfe. Die Suche findet weiter eine Einstellung auf jeder Seite (`setsections.js`).
- **🚨 „Warnungen & Alarm“ in drei Karten** (Idee ③): Warnungen im Bild, Urlaubs-Alarm, Nachricht aufs Handy: je eine Karte zum Aufklappen, oben ihr Zustand („An“, „Unscharf“, „Scharf“, „Nicht bereit“, „Aus“) und das Wichtigste in einer Zeile („3 Melder gewählt · Code gespeichert · 20 s zum Rausgehen“, „WhatsApp direkt (CallMeBot, kostenlos)“).
- **📖 Anleitungen, die man nur einmal braucht, sind eingeklappt** (Idee ④): „Tablet einrichten“ (mit dem Text der Karte zum Kopieren), „So richtest du Home Assistant Assist ein“, die Schritte für WhatsApp und Telegram und „🩺 Prüfen und Mikrofon-Test“ sind eine Zeile zum Aufklappen; die Prüfung sagt schon in ihrer Zeile, womit das 🎤 auf diesem Gerät hört. Die Suche klappt eine Anleitung auf, in der sie die Wörter findet.
- **💡 Licht-Gruppen mit Raum-Knöpfen** (Idee ⑤): ⚙ → Schnellzugriff → Licht-Gruppen: jeder Raum ist ein großer Knopf (vorher ein kleines Häkchen), ein gewählter leuchtet gelb mit 💡, oben steht, wie viele es sind („💡 Räume: 2“).
- **📱 Handy: ein Knopf für Etage und Zimmer** (Idee ⑦): die Etage stand als „E…“ da und vom Zimmer-Knopf nur „●“ (neben „🛡 Alarm aus“ war kein Platz). Jetzt ein Knopf „● Erdgeschoss ▾“ (mit dem Namen des Zimmers, wenn eines offen ist); seine Liste zeigt oben die Etagen und darunter die Zimmer der Etage. Der Urlaubs-Alarm zeigt am Handy nur 🛡, solange er aus ist.

### Repariert
- **Bearbeiten am Tablet: der Kompass lag über „Keller“** (#738, gesehen auf den Bildern zu Idee ⑥; die Wahl des Besitzers: „Nur den Kompass“): die Etagen-Leiste reichte bis unter den Kompass. Jetzt endet sie darüber, und ihre Bilder werden niedriger, wenn sie für alle Etagen zu kurz ist (`floorrail.js`, `thumbHeight`).
- **Die Schritte für Telegram hießen „So richtest du WhatsApp ein“**: sie haben jetzt ihre eigene Überschrift.

## [5.7.1] - 2026-11-11
### Verbessert
- **🧹 Der JavaScript-Prüfer ist jetzt eslint 10** (die Vorschläge #727 und #729 von Dependabot zusammen): seine Regel „no-useless-assignment“ fand 10 Variablen mit einem Startwert, den jeder Weg sofort überschrieb (in `walls.js`, `stairs.js`, `floorbuild.js` und sieben weiteren). Die Startwerte sind weg; auf dem Bildschirm ändert sich nichts.

## [5.7.0] - 2026-11-11
### Verbessert
- **✨ Neu für Treppe, Bodenöffnung, Block, Grundstück, Gartenflächen und Kabel** (der Besitzer: „in der neuen Ansicht … ob man da noch mehr optimieren kann“, dann „setze das mal um … mit den Sachen die du mir gesendet hast“, Bilder in `docs/ideen-5.7/`): sie zeigten in „✨ Neu“ die alte Leiste, oben Hinweis, Häuser und Objekt-Liste, ihre eigenen Felder weit unten. Jetzt sehen sie aus wie Raum oder Fenster: der Weg (Haus › Etage › Objekt), ein Kopf mit dem, was es ist („Gerade · Erdgeschoss → Obergeschoss“, die Breite, „16 Stufen · je 17,6 cm“; die Fläche einer Bodenöffnung; die Höhe eines Blocks), 🗑 oben, „🔍 Einstellung suchen“ und Abschnitte zum Aufklappen (eine Treppe: Form & Maße, Ecke & Podest, Stufen, Lage).
- **✨ Neu: am Haus im Baum 🔓 und ⋯**: „Grundriss fertig“ ist ein kleines Schloss am Haus (vorher ein großer Kasten über dem Baum); „⋯“ öffnet die Gebäude des Plans, das Nachbarhaus, das Hintergrundbild, Duplizieren, Umbenennen, JSON und Löschen (vorher als „Häuser“, „Gebäude in diesem Plan“ und „Hintergrundbild“ unter dem Baum). „Nur Admins dürfen entsperren“ steht in diesem Menü.

## [5.6.5] - 2026-11-11
### Repariert
- **🧱 Schräg zusammenstoßende Wände enden sauber auf Gehrung** (#724, Miicki: an jeder Ecke, die nicht 90° hat, eine Kerbe, und die rechteckigen Enden standen über die andere Wand hinaus): jede Wand reichte mit einem rechtwinkligen Ende eine halbe Wandstärke über ihre Ecke, das passt nur bei 90°. Treffen genau zwei gleich hohe Wände in einem anderen Winkel zusammen, läuft jetzt jede Seite bis dorthin, wo sie die passende Seite der anderen Wand trifft (auch bei unterschiedlicher Wandstärke), im 3D-Bild, im Wandbelag, im 2D-Plan und am Nachbarhaus (`wallmiter.js`). Bei 90°, wo drei oder mehr Wände zusammenkommen, bei sehr spitzen Winkeln, zwischen einer niedrigen und einer hohen Wand oder mit einer Tür oder einem Fenster direkt an der Ecke bleiben die rechtwinkligen Enden wie bisher.

## [5.6.4] - 2026-11-11
### Verbessert
- **🧹 Zwei automatische Code-Prüfer in CI** (Ideenliste vom 2026-11-11, Schritt 4): `ruff` für das Python und `eslint` für das JavaScript des Add-ons und der Dashboard-Karte prüfen jede Änderung auf echte Fehler (ein Name, den niemand festgelegt hat, ein Import oder eine Variable, die niemand benutzt, ein doppelt geschriebener Schlüssel), bevor sie gemergt wird. Auf dem Bildschirm ändert sich nichts.

### Entfernt
- **Unbenutzter Code, den die Prüfer fanden:** 17 Imports, Funktionen und Variablen, die niemand benutzte (in `app.js`, `plan2d.js` und acht weiteren Dateien), ein doppelt geschriebener Schlüssel in den Test-Haken (`elev`) und unbenutzte Imports in den Tests und Werkzeugen.

## [5.6.3] - 2026-11-11
### Verbessert
- **⚡ Schneller starten: der Browser behält die Dateien des Add-ons** (Ideenliste vom 2026-11-11, Schritt 3): bei jedem Start fragte der Browser für jede seiner rund 320 Dateien beim Add-on nach, ob sie sich geändert hat (je eine Anfrage, durch Home Assistant). Jetzt nennt die Seite jede Datei mit einem Fingerabdruck ihres Inhalts (`app.js?v=…`, `assetver.py`, eine Import-Map für die Module); der Browser behält so eine Datei für immer und fragt nicht mehr, und nach einem Update haben nur die wirklich geänderten Dateien eine neue Adresse. Alt und neu können sich weiter nicht mischen (#328): behalten darf er nur eine Adresse mit dem eigenen Fingerabdruck der Datei, `index.html` wird bei jedem Start geprüft. Gemessen am nachgebauten Tablet, erneut geöffnet: 317 → 0 Anfragen, alle Programmteile geladen nach 1,55 → 0,64 s, das Haus steht nach 5,9 → 5,2 s. Browser älter als 2023 (ohne Import-Maps) laufen weiter wie bisher.

## [5.6.2] - 2026-11-11
### Verbessert
- **⚡ Schneller starten: nur die gewählte Sprache wird geladen** (Ideenliste vom 2026-11-11, die Wahl des Besitzers): jeder Start lud alle acht Sprachen (1,8 MB von 5,9 MB). Deutsch und Englisch sind immer da; Französisch, Spanisch, Italienisch, Niederländisch, Polnisch und Chinesisch werden erst geladen, wenn man sie wählt, und eine in ⚙ gewählte Sprache steht sofort da, ohne Neuladen.
- **⚡ Schneller starten: die Versionsprüfung lädt nicht mehr jede Datei ein zweites Mal** gleich nach dem Start: um die Dateien des Browsers mit denen des Add-ons zu vergleichen, holte und prüfte sie alle rund 320 Dateien (6 MB), auch am Wandtablet. Jetzt prüft sie, wenn man das Versions-Fenster öffnet (oder „Prüfen“ tippt), und im Bearbeiten-Modus eine halbe Minute nach dem Start; das Schild wird gleich grün nach der Prüfung des Add-ons selbst. Gemessen am nachgebauten Tablet (`tools/measure_start.py`): 641 → 317 Anfragen, 6,4 → 4,9 MB, das Haus steht nach 9,2 → 7,3 s (wieder geöffnet: 7,8 → 6,0 s).

## [5.6.1] - 2026-11-11
### Verbessert
- **⚡ „Strom je Gebäude“ im neuen „⚡ Rechnung“ wieder leicht zu finden** (der Besitzer: „wie kann ich jetzt mehrere Stromrechner haben für mehrere Gebäude? … Wo ist denn diese Option im neuen Overlay?“): der Haken „⚡ Eigene Rechnung je Gebäude“ war eine schlichte Zeile unter dem Hinweis. Mit zwei oder mehr Gebäuden im Plan ist „🏘 2 Gebäude in diesem Plan“ jetzt ganz oben eine eigene Karte mit dem Haken; mit Haken steht „Rechnung für: 🏠 Haupthaus | 🏠 Anbau“ auch fest im Titel des Fensters (beim Scrollen immer zu sehen, ein Tipp wechselt das Gebäude), und die Überschrift der Rechnung nennt das Gebäude („So wird gerade gerechnet · 🏠 Anbau“).

### Repariert
- **⚡ In der Checkliste von „⚡ Rechnung“ stand der Text eines offenen Punkts in einer eigenen Zeile** unter seinem Zeichen.

## [5.6.0] - 2026-11-11
### Verbessert
- **⚡ Der Strom-Rechner („⚡ Rechnung“) ist leichter zu lesen und zu bedienen** (der Besitzer: „dass du den Stromrechner besser machst oder gegebenenfalls halt einfach visuell besser aufbereitest, dass man das besser versteht … dass der besser aussieht und man ihn einfacher bedienen kann“): oben das Strom-Bild (dasselbe wie oben rechts, mit den laufenden Punkten) neben der Rechnung; jede Zeile hat ihr Zeichen und sagt, woher ihr Wert kommt („aus dem Plan“, „Sensor gewählt“, „berechnet“), ein Tipp auf eine Zeile oder einen Kreis im Bild öffnet ihren Teil. Jeder Teil (Netz, Solar, Batterie, Haus, Räume, Zähler für den Verlauf) ist eine eigene Karte in seiner Farbe, mit dem, woraus er gerade liest, und seinem Wert jetzt. Eine Leiste unter dem Titel springt zu jedem Teil; ihr Punkt zeigt gewählt (grün), aus dem Plan (blau) oder fehlt (orange), und beim Scrollen ist der gezeigte Teil markiert. „🧭 Einrichten“ steht unter der Rechnung, seine Checkliste ist zugeklappt, solange nichts zu tun ist („5 fertig · 0 offen“, ein Tipp öffnet sie). Die Räume und die Zähler stehen nebeneinander, das Fenster ist etwa ein Drittel kürzer.

### Repariert
- **🌡 Am Thermostat-Kreis ziehen sprang auf die alte Temperatur zurück** (#718, der Besitzer: „wenn ich in dem Halbkreis das hin und her ziehe, springt es immer wieder auf dieselbe Temperatur zurück. Und wenn ich die Minus- und Plus-Tasten verwende, dann funktioniert es“): auf dem iPad nahm der Browser einen Finger auf dem Kreis zum Scrollen der Seite und brach das Ziehen gleich ab; der Kreis schickte dann die Temperatur, wo der Finger angefangen hatte, also die alte. Jetzt hält ein Finger auf dem Ring die Seite still, ein Ziehen, das dort endet, wo es begann, schickt nichts, und eine geschickte Temperatur bleibt auf dem Kreis stehen, bis das Thermostat sie meldet (höchstens 15 Sekunden), statt zwischendurch zurückzuspringen (das hilft auch bei − / +). Ein Finger in der Mitte, auf der Zahl, stellt keine Temperatur mehr ein: dort scrollt die Seite. Eigene Karten werden nicht neu gezeichnet, solange der Knopf gehalten wird. Auf der Seite 🌡 Klima, in der eigenen Karte „Thermostat“ und im Fenster mit den Steuerungen.

## [5.5.0] - 2026-11-11
### Neu
- **🏘 Ein Bereich von Home Assistant gehört zu einem Gebäude** (#715, der Besitzer: „selbst wenn ich oben Gebäude 1 auswähle, werden mir Geräte und Automatisierungen und so weiter von Gebäude 2 angezeigt, auch in allen Dashboards“): bisher zählte ein Gerät nur dann zu einem Gebäude, wenn es im Plan stand oder im Bereich eines Raums lag, der mit diesem Bereich verknüpft war; alles andere aus Home Assistant „gehörte zu keinem Gebäude“ und zeigte sich, egal welches Gebäude oben gewählt war. Jetzt gehört ein ganzer Bereich von Home Assistant zu einem Gebäude: von selbst zu dem, in dem seine Geräte im Plan stehen (eine Lampe des Bereichs in einem Raum des Gebäudes genügt), sonst zu dem, das einen Raum mit dem Namen des Bereichs hat. Alles aus dem Bereich folgt: die Lampe, die nicht im Plan steht, die übrigen Sensoren eines Geräts, die versteckten Entitäten. Im Feld „🏘 Gebäude in diesem Plan“ gibt es (ab zwei Gebäuden) die neue Liste „Bereiche von Home Assistant“: jeder Bereich mit „automatisch (Haupthaus)“ und der Auswahl, ihn von Hand einem Gebäude zu geben (ein Bereich ohne Raum im Plan, etwa der Keller) oder „Alle Gebäude (immer zeigen)“ (der Garten). Darunter nennt „Ohne Gebäude: n“, was sich noch bei jedem Gebäude zeigt, mit dem Ausweg: gib ihm in Home Assistant einen Bereich. Gespeichert im Plan (`areaBuildings`). Neues Modul `buildingscope.js`, die Regeln in `buildingents.js` (`areaOwners`, `withAreas`, `entityBuildings`).

### Verbessert
- **Automationen, Skripte und Szenen folgen den Geräten, die sie benutzen** (#715): eine Automation oder ein Skript von Home Assistant steht selbst in keinem Gebäude; sie zeigt sich jetzt beim Gebäude der Geräte, die sie nennt (auch ein Gerät über `device_id`, ein ganzer Bereich über `area_id`, und über ein Skript oder eine Szene, die sie startet), und immer, wenn sie nichts aus einem Gebäude benutzt (die Sonne, das Wetter). Das Add-on sagt jedem Benutzer, was die Automationen benutzen (neu `GET /api/uses`, fünf Minuten gemerkt), darum filtert ein Tablet, das nicht bearbeiten darf, genauso. Eine Szene oder Lichtgruppe mit Geräten eines anderen Gebäudes und Dingen ohne Gebäude zählt jetzt zu diesem Gebäude (bisher genügte ein Ding ohne Gebäude, damit sie sich überall zeigte); dasselbe gilt für eine eigene Karte mit mehreren Geräten.
- **📷 Die Zahl der Kameras oben und ihre Übersicht** zeigen die Kameras des gewählten Gebäudes (bisher die aller Gebäude).

### Repariert
- **▶ Abläufe zeigte Automationen, Szenen und eigene Abläufe des anderen Gebäudes** (#715): die Karten „Automationen von Home Assistant“, „🎨 Szenen“, „Eigene Abläufe“, „Nach Räumen“ und „📜 Was ist passiert“ wurden gar nicht gefiltert; ein Skript-Knopf gehörte nie zu einem Gebäude.
- **„Alles aus“ bei „Ich gehe“ / „Gute Nacht“ stoppte die Musik im anderen Gebäude** (#715): die Prüfung nannte die Player und Schlösser aller Gebäude, und „Alles aus“ stoppte sie alle (die Lichter waren schon nur die des gezeigten Gebäudes).
- **Eine eigene Karte „Liste“ mit Geräten beider Gebäude zeigte jede Zeile** (#715): jetzt nur die Zeilen des gezeigten Gebäudes.

## [5.4.3] - 2026-11-10
### Repariert
- **▲ Ein Plateau hob auch den Keller an** (#713, der Besitzer: „ich habe nur ein Plateau im EG, aber im Keller ist jetzt auch der Boden erhöht“): ein Plateau im Boden (#566) hob alles, was darauf steht, auf jeder Etage an; darum zeigte im Keller des Hauses seiner Eltern jeder Raum „▲ +0.60 m“ im 2D-Plan, und sein Boden schwebte im 3D-Bild 60 cm hoch. Jetzt hebt ein Plateau nur das Erdgeschoss und die Etagen darüber; ein Keller liegt darunter in der Erde und bleibt, wo er ist (seine Räume, Wände, Geräte, Treppen und Blöcke). Damit in der Ansicht des ganzen Hauses keine Lücke klafft, ist die Treppe vom Keller hinauf ins Erdgeschoss um die Höhe des Plateaus höher und kommt auf dem angehobenen Boden an, und die Decke über dem Keller reicht von der Oberkante seiner Wände bis zum angehobenen Erdgeschoss. Ein Kellerraum mit eigenem höheren Boden („Boden höher als die Etage“) geht weiter um diesen Wert hoch; der Hinweis unter der Höhe des Plateaus sagt es („Ein Keller bleibt unten in der Erde.“) (`levels.js` `plateauLifts`, `areasFor`, `stairLift`, `slabExtra`; `floorbuild.js`, `plan2d.js`). Unit-Test `levels.test.mjs`, Browser-Test `55_levels`.
## [5.4.2] - 2026-11-10
### Verbessert
- **✨ Ein Reiter neben dem Feld springt zu seinem Abschnitt** (Wahl D des Besitzers aus vier Bildern: „kannst du diese Seitenleiste noch anders gestalten, da es seltsam aussieht wenn sich alle Sachen nach links bewegen“): bisher zog ein Tipp auf einen Reiter seinen Abschnitt in ein Seitenfach neben dem Feld, und alle Reiter rutschten links neben das Fach. Jetzt gibt es kein Seitenfach mehr: der Abschnitt klappt direkt im Feld auf, kommt ins Bild und leuchtet kurz; die Reiter bleiben stehen, und der Abschnitt bleibt wie nach einem Tipp auf seine Überschrift auch beim nächsten Objekt offen (`uiv2tools.js` `jump`, `style.css` `.v2Flash`, die Texte des Seitenfachs in allen Sprachen entfernt). Browser-Test `80_ui_v2_more`; Video-Anleitung „Oberfläche 2: Suchen, Reiter an der Seite, Übernehmen“: Untertitel, Beschreibung, Suchwörter und die Zeile in `features.py`.
## [5.4.1] - 2026-11-10
### Repariert
- **☀ Die Solarmodule ließen sich aus dem Dach-Editor nicht öffnen** (#709, der Besitzer: „wenn ich im Dacheditor auf die Solarpanele drücke passiert nix, es scheint so als würde etwas passieren aber es springt direkt zurück“): ein Tipp auf die Zeile „☀ PV Dach … ›“ unter „Auf dem Dach“ wählte die Module aus (der blaue Rahmen im 3D-Bild), aber einen Moment später zeichnete sich der Dach-Editor wieder in dasselbe Feld, so dass das Dach statt der Felder der Module zurückkam. Jetzt zeichnet sich der Editor nur noch neu, solange er noch auf der Seite ist (`roofeditui.js`, `rerender`), und er leert nie, was ein anderes Feld gerade zeigt. Die Module im Bild von oben angetippt öffnen jetzt auch ihre Felder (vorher wurde nur ihre Zeile hervorgehoben). Browser-Test `81_roof_lock`.
### Verbessert
- **Die Reiter neben dem Feld („✨ Neu“) zeigen, was offen ist** (der Besitzer: „wenn eine Option aufgeklappt ist, wird diese dann nicht angezeigt in der Seitenleiste … kann man es andersherum machen“): ein im Feld aufgeklappter Abschnitt lässt jetzt seinen Reiter leuchten (ein farbiger Strich und ein Farbton), zugeklappt ist der Reiter wieder schlicht; der ins Seitenfach gezogene Abschnitt hat seinen Reiter ganz in der Akzentfarbe (`uiv2tools.js`, `nops`). Und wie gewünscht („kann man die Seitenleiste etwas stylischer machen“) sehen die Reiter neu aus: Glas wie das Feld, das Zeichen in einer kleinen Kachel, unter der Maus gleiten sie ein Stück heraus; das Seitenfach hat das Zeichen auch in einer Kachel und ist dahinter verschwommen (`style.css`). Browser-Test `80_ui_v2_more`.
## [5.4.0] - 2026-11-10
### Neu
- **🌡 Woher Temperatur und Luftfeuchte eines Raums kommen** (#705, Miicki: „Ich möchte, dass die angezeigte Raumtemperatur die IST-Temperatur des Thermostats ist, ohne die anderen Sensoren aus dem Home-Assistant-Bereich entfernen zu müssen“): ein Raum zeigte das Mittel seiner eigenen Sensoren und sein Thermostat nur ohne Sensor; in seinem Wohnzimmer ergaben ein Netatmo-Modul (22,8 °C) und die Zimmertemperatur eines dingz-Schalters (20,5 °C, warm von sich selbst) 21,7 °C, während das Thermostat 23 °C maß. Jetzt haben die Eigenschaften eines Raums **„Temperatur von“**: *Automatisch* (wie bisher), *Thermostat* (was sein Thermostat misst, die anderen Sensoren zählen nicht) oder genau einer seiner Sensoren; jede Wahl zeigt, was sie gerade misst. **„Luftfeuchte von“** geht genauso. Ein Feld erscheint nur, wenn im Raum mehr als eins misst. Schilder und Kacheln der Räume, die Farbansichten „Temp.“ / „Feuchte“, die Seite 🌡 Klima und die Sprachsuche folgen ihm; die Heiz-Regeln behalten ihr Thermostat und ihren 🌡 Raumfühler. Gespeichert als `rooms[].tempFrom` / `humidFrom` (`"climate"` oder eine Entität), auch im JSON-Import und -Export (`property.schema.json`). `roomsource.js` (rein, Unit-Test `roomsource.test.mjs`), `roomsourceui.js`; Browser-Test `83_room_source`; das Wohnzimmer der Demo hat einen Lichtschalter, der mitmisst (23,1 °C), und zeigt sein Thermostat; Video „Woher die Raumtemperatur kommt“ (`room-temp-source`).
## [5.3.2] - 2026-11-10
### Repariert
- **🏗 Eine Terrasse halb auf der Garage, halb frei über dem Hang stand auf einem Sockel bis zum Boden** (#703, Miicki: „Unter dem auskragenden Streifen baut `earth.js` einen Sockel (Plinth) bis zum Boden … Der Sockel verdeckt das Kellerfenster dahinter“): im Erdgeschoss eines Hauses am Hang galt eine Terrasse, die zum größten Teil auf der Garage im Keller liegt und 2 m vor dem Wohnzimmer hinausragt, als Ganzes „nicht frei“ (weniger als die Hälfte lag außerhalb des Kellers); darum ging unter ihrem freien Streifen ein grauer Sockel bis zum Boden und verdeckte das Fenster des Hobbyraums darunter. Jetzt wird **für jedes Stück der Terrasse** entschieden: der Teil, der über keinem Raum des Geschosses darunter liegt (im Erdgeschoss: des Kellers), hängt frei auf einer dünnen Platte, der Hang geht darunter weiter und das Fenster bleibt sichtbar; der Rest liegt wie bisher auf der Garage. Genauso in einem oberen Geschoss: eine Dachterrasse, die über das Geschoss darunter hinausragt, bekommt nur unter dem hinausragenden Teil eine Platte statt einer dicken Decke. „Stützen bis zum Boden“ stehen nur an den äußeren Ecken des freien Teils. Die Zeile in den Eigenschaften des Raums sagt bei so einer Terrasse **„Hängt zum Teil frei“**. Ein paar Zentimeter über eine Wand hinaus sind kein Balkon (`balcony.js` `freeParts`, `withoutParts`, `ringWidth`; `earth.js`, `floorbuild.js` `slab`, `balcony3d.js`).
### Verbessert
- **Kein Geländer quer über eine Terrasse aus zwei Räumen** (#703): wo ein offener Raum (Balkon / Dachterrasse) an einen anderen offenen Raum derselben Etage stößt, gibt es kein Geländer mehr, nur noch an den offenen Kanten (`balcony.js` `atRoom`, `balcony3d.js` `buildRailing`). Unit-Test `balcony.test.mjs`, Browser-Test `73_balcony`; Video-Anleitung „Balkon mit Geländer“: Beschreibung und Suchwörter.
## [5.3.1] - 2026-11-10
### Repariert
- **🪟 Das Schild eines Rollladens stand vor dem Fenster darüber** (#697, gefunden beim Machen der Bilder für die Antwort auf #694): mit einem Fenster über einer Terrassentür (5.3.0) stand das Werte-Schild des Rollladens der Tür („↕ 50 % offen“) vor dem Fenster darüber, so dass es aussah, als wäre dieses halb offen. Jetzt geht das Schild bei einer Tür oder einem Fenster direkt darüber auf das eigene Fenster, knapp unter dessen Oberkante, und die Kugel bleibt in der Wand zwischen beiden (in der Mitte, wenn wenig Platz ist); das Fenster darüber behält Kugel und Schild darüber (`shutters.js` `shutterBallY`, `shutterLabelY`, `tapballs.js` `openingBallAt`). Im ganzen Haus mit einer Etage darüber bleibt die Kugel eines Fensters, das höher reicht als die Deckenhöhe des Hauses, jetzt unter der Höhe seiner eigenen Wand, statt nach unten vor die Tür gedrückt zu werden (`shutterCeiling`). Unit-Test `shutters.test.mjs`, Browser-Test `82_stacked_openings`.
### Verbessert
- **🧪 Die Beta im Browser ausprobieren** (der Besitzer: „dass man die Beta auch testen kann, ohne dass man das installieren muss“): die Demo auf GitHub Pages und der Download in der neuesten Version zeigen jetzt das **normale** Add-on, die Version, die alle haben (gebaut aus `floorplan3d-stable/`, das Versionsfenster sagt „Normales Add-on“); die **Beta** hat eine eigene Demo unter https://burned4aim.github.io/HA-Floorplanner/beta/ (die Pille sagt „Beta“). Die Startseite (README) hat neben „Try the demo“ den Knopf **„🧪 Try the beta“**. `demo/build.mjs --stable` / `--beta`; der Workflow „Demo“ baut beide, „Release to everyone“ startet ihn nach dem Freigeben, so folgt die normale Demo der freigegebenen Version. Die eingecheckte `demo/floorplan3d-demo.html` (Videos, Zeitstrahl-Fotos) bleibt wie bisher der Code der Beta.
## [5.3.0] - 2026-11-09
### Neu
- **Zwei Türen oder Fenster übereinander** (#694, gefragt von ChrisSN86: „Unser Haus hat einen höheren Mittelteil (ca. 3,60 m). Über beiden Terrassentüren und über dem Küchenfenster sitzt jeweils ein eigenes, hoch liegendes Fenster mit gleicher Breite, genau darüber, aber mit Wand dazwischen“): zwei Öffnungen dürfen jetzt an derselben Stelle einer Wand sitzen, wenn sich ihre Höhen (Brüstung bis Brüstung + Höhe) nicht überschneiden; nebeneinander bleiben wie bisher mindestens 2 cm Wand dazwischen. Jede behält ihren eigenen Kontakt und Rollladen. Im 3D-Bild bleibt die Wand zwischen ihnen und über der oberen stehen (`openingstack.js` `solidParts`, genutzt von `walls.js`); ein Fenster über einem Teil einer breiteren Tür geht auch.
- **„＋ Fenster darüber“** in den Eigenschaften einer Tür oder eines Fensters in einer hohen Wand: ein Fenster gleicher Breite an derselben Stelle, 25 cm Wand über der Öffnung, 15 cm unter der Oberkante der Wand, 0,80 m hoch (oder was passt, mindestens 0,30 m). Es erscheint nur, wenn Platz ist (eine Wand von 2,60 m hat über einer Tür keinen). **„⇅ Darüber: …“ / „⇅ Darunter: …“** wählt die andere Öffnung des Paars (`openingstackui.js`).
- **Höhe und Brüstung** können nicht in die Öffnung darüber oder darunter laufen: der Wert wird abgelehnt, das Feld zeigt wieder den alten, und eine Zeile darunter sagt warum. Verschieben, eine neue Fensterart, „⇉ Übernehmen“, Einfügen und die Pfeiltasten prüfen die Höhen auch.
- **2D-Plan**: die obere von zweien ist gestrichelt (wie alles über dem Schnitt); ein zweiter Klick auf die gewählte Tür oder das gewählte Fenster wählt die andere, in der Live-Ansicht öffnet ein zweites Tippen die Karte der anderen.
- **Import**: zwei Öffnungen mit demselben `at` bleiben, wenn sich ihre Höhen nicht überschneiden; die Warnung „overlaps another opening on the same wall“ nennt jetzt beide Höhen. Reicht eine Öffnung über ihre Wand hinaus, gibt es einen Hinweis, die Wand höher zu machen (`building.wallHeight` oder `height` der Wand). Die Anleitung für die KI und `docs/IMPORT.md` sagen es.
- Unit-Test `openingstack.test.mjs`, Import-Tests, Browser-Test `82_stacked_openings`, Video „Fenster über der Tür“ (`window-stacked`).
## [5.2.4] - 2026-11-09
### Repariert
- **Backup einspielen brach mit „Backup fehlgeschlagen: 413“ ab** (#693, der Besitzer: „das kommt wenn ich das backup einspielen möchte keine ahnung warum“, und dann: „es sollte keine grenze geben“): 413 heißt „zu groß“. Ein Backup mit Bildern und 3D-Modellen ist schnell größer als 10 MB, und zwei Grenzen standen im Weg. Das Add-on selbst nahm höchstens 10 MB an (das Einspielen sollte als eigene Unter-App eine größere Grenze haben, aber aiohttp nimmt für jede Anfrage die Grenze der Haupt-App), und der Supervisor von Home Assistant liest jede Anfrage über das Seitenmenü erst ganz ein, höchstens 16 MB. Jetzt hat das Einspielen **keine Größengrenze** (`post_backup`, dorthin kommen nur Bearbeiter), und das Add-on lässt den Supervisor eine Anfrage durchreichen, ohne sie erst einzulesen (`ingress_stream: true` in `config.yaml`; damit kommt auch ein 3D-Modell von 16 bis 20 MB durch). Lehnt trotzdem noch etwas auf dem Weg eine Datei ab (ein Proxy vor Home Assistant), sagt die Meldung jetzt, dass die Datei zu groß ist und wie groß sie ist, statt nur 413. Die anderen Anfragen behalten ihre Grenzen. Tests `test_backup_restore_has_no_size_limit` (ein Backup mit etwa 28 MB, auch in Stücken ohne Länge, wie der Supervisor es schickt) und `test_ingress_passes_large_uploads_on`.
## [5.2.3] - 2026-11-09
### Verbessert
- **⛰ Ein Keller halb aus der Erde ist leicht zu finden** (#691, gefragt von st03psn: „I can't build a basement room that sticks out of the soil, for example one where about half of the wall height is above ground, with windows in the upper part“): das geht seit 4.58.0 mit einem einzigen Höhenpunkt des Grundstücks („Grundstück“ → „⛰ Gelände“, z. B. −1,5 m: der ganze Rasen liegt so tief, der obere Teil des Kellers mit seinen Fenstern steht frei, das Erdgeschoss steht so viel über dem Rasen), aber die Hilfe sprach nur von einem schrägen Grundstück. Jetzt sagt die Hilfe von „⛰ Gelände“ es auch für ebenen Grund, und „Etage verwalten“ beim Keller hat eine Zeile dazu und den Knopf **„⛰ Gelände einstellen“**: er öffnet das Erdgeschoss, den Plan und das Werkzeug „Grundstück“ im Modus „⛰ Gelände“ (mit „✨ Neu“ unter der Geschosshöhe des Kellers). Die Antwort im Issue zeigt es mit Bildern (`docs/antworten/691/`). Video-Anleitung: „Gelände am Hang“ zeigt es am Ende, mit mehr Suchwörtern („Keller halb aus der Erde“, „half basement“, „partially below ground“ …). Browser-Test `68_terrain`.
## [5.2.2] - 2026-11-09
### Repariert
- **🔒 Ein Raum allein zeigte trotzdem die Streifen aller anderen gesperrten Räume** (#686, der Besitzer am iPad: „wenn ich etwas sperre und dann auf nur ein bestimmter Raum gehe, dann sehe ich trotzdem noch von jedem anderen Raum, dass der auch gesperrt ist“): war oben links ein Raum gewählt, lagen die Streifen und gestrichelten Umrisse der anderen gesperrten Räume auf der Wiese, obwohl diese Räume gar nicht gezeichnet sind. Jetzt hat nur der gezeigte Raum seine Streifen (wenn er gesperrt ist); mit allen Räumen kommen sie wieder (`roomlockui.js` `draw3d`). Browser-Test `81_roof_lock`.
- **✨ Die Reiter an der Leiste zeigten nur Zeichen** (#687, der Besitzer: „die sollte bitte dann doch beschrieben sein. Weil das sind aktuell nur Icons“): ein Fenster hat bis zu 8 Abschnitte, zu viele für die Höhe eines iPads, darum zeigten seine Reiter nur 🧩 📐 🪟 ▭ 🔗 🎚 ⋯ 📟. Jetzt behält jeder Reiter seinen Namen: hochkant neben der Leiste wie bisher, wenn sie passen (und nicht mehr abgeschnitten, „Home Assist…“), sonst quer unter seinem Zeichen wie in der Werkzeugleiste oben; bei einem sehr niedrigen Bildschirm lassen sich die Reiter schieben (`uiv2tools.js` `place()`). Browser-Test `80_ui_v2_more`.
- **⚡ Der Strom-Editor zeigte mit „✨ Neu“ nichts, wenn etwas ausgewählt war** (#689, der Besitzer: „wenn ich in der neuen Ansicht bin und den Stromeditor öffnen möchte, funktioniert das nicht … ich sehe da nichts“): war oben links ein Raum gewählt (beim Bearbeiten ist er dann auch ausgewählt) oder ein Fenster ausgewählt, blieb nach „Strom“ dessen Leiste mit den Reitern stehen, und die Strom-Geräte zum Setzen waren nicht zu sehen. Jetzt hebt der Strom-Editor eine Auswahl auf, die kein Stromgerät und kein Kabel ist, und die Strom-Geräte stehen sofort da (`powerlogic.js` `keepsInPowerEditor`, `power.js`); und mit „✨ Neu“ bleibt die Bibliothek eines Werkzeugs („Gerät“, „Tür/Fenster“, Treppe …) über der Leiste des ausgewählten Dings stehen, wie in „Klassisch“. Unit-Test `powerlogic.test.mjs`, Browser-Test `80_ui_v2_more`.
- **🌡 Beim Bearbeiten stand das Heizungsfenster mitten im Bild** (#690, der Besitzer: „die ganze Zeit in der Mitte des Bildschirms, wenn ich was bearbeite, ist dieses Heizungsfenster“): ein oben links gewählter Raum öffnete die Raum-Leiste der Live-Ansicht; beim Bearbeiten ist sie versteckt, das Heizungsfenster daneben aber nicht. Jetzt zeigt es sich nur in der Live-Ansicht (`style.css`). Browser-Test `81_roof_lock`.
## [5.2.1] - 2026-11-09
### Repariert
- **Die große Seitenansicht des Dachs (⤢) zeigte alte Zahlen und blieb offen** (#684, gefunden, als Claude das Testprotokoll von 5.1.0 in der Demo durchgegangen ist, Abschnitt 172): eine Neigung in der Leiste getippt, ein Punkt in der großen Ansicht gezogen oder ↶ änderte die Zahlen in der großen Ansicht nicht, und sie blieb nach Esc, nach einer anderen Etage oder wenn nichts mehr ausgewählt war über dem Bild stehen (und verdeckte links die Etagen). Jetzt wird sie mit dem Dach-Fenster neu gezeichnet, geht mit ✕ oder Esc zu und von selbst, wenn das Dach-Fenster weg ist (`roofeditui.js`). Browser-Test `81_roof_lock`.
## [5.2.0] - 2026-11-09
### Neu
- **Normal und Beta: zwei Add-ons** (der Besitzer, 2026-11-09: „wäre es nicht viel sinnvoller, wenn das Projekt einen offiziellen Release … und vielleicht auch noch eine Beta Version gibt … dass es dann erst ein Full Release gibt“; seine Wahl: bauen, und die Beta pausiert von selbst). Im Store gibt es jetzt **3D Floorplan** (das normale Add-on: nur Versionen, die der Besitzer freigegeben hat) und **3D Floorplan Beta** (jede neue Version sofort, zum Testen; im Store nur mit *Erweiterter Modus* im Benutzerprofil zu sehen). Wer das Add-on schon hat, behält es und ist auf dem normalen: nichts zu tun. Die Beta hat eigene Daten (das Haus per Backup herüberholen) und ihr eigenes Panel „3D Floorplan Beta“.
- **Die Beta pausiert, solange das normale Add-on läuft**: sonst würden beide heizen, Abläufe starten und Meldungen schicken. Das normale sagt über den Event-Bus von Home Assistant, dass es läuft (`floorplan3d_running`, beim Start und wann immer eine Beta mit `floorplan3d_ping` fragt, alle 2 Minuten); solange es das tut, macht die Beta keine Heiz-Regeln und Abläufe und schickt keine Alarm-, Urlaubs-Alarm- oder Haushalts-Meldungen. Was man auf ihrer Seite antippt, geht trotzdem. Ein Knopf **„⏸ Beta pausiert“** oben in der Leiste sagt es (antippen öffnet das Versions-Fenster, das es erklärt); höchstens 5 Minuten nachdem das normale gestoppt ist, macht die Beta von selbst weiter.
- **Die Versionsanzeige** zeigt in der Beta „Beta“, und das Versions-Fenster sagt, welches Add-on es ist. Das normale Add-on vergleicht sich mit der letzten freigegebenen Version, die Beta mit der neuesten.
- **Eine Version für alle freigeben**: der Workflow „Release to everyone“ (Actions → Run workflow; leer = die neueste Version) kopiert den Ordner der Beta, wie er zuletzt bei dieser Version auf main war, ins normale Add-on (`floorplan3d-stable/`, `tools/stable.py`) und macht diese Version zum neuesten GitHub-Release. Eine Version, die nur in der Beta ist, ist eine **Vorabversion**: HACS gibt ihre Dashboard-Karte nur denen, die Beta-Versionen eingeschaltet haben.
- **Docker-Version**: die normale Version, oder mit dem Build-Argument `CHANNEL: beta` die Beta (`container/docker-compose.yml`, `container/README.md`).
- Die Dashboard-Karte findet auch das Beta-Add-on (sind beide installiert, zuerst das normale; die Option „addon“ wählt eines).
- Neues Modul `channel.py` (normal oder Beta, die Pause; Tests `tests/test_channel.py`), `tools/stable.py` (die Kopie; Tests `tests/test_stable.py`), der Workflow `.github/workflows/stable.yml`; Heiz-Regeln und Abläufe tun nichts, solange die Beta pausiert (`tests/test_rulesrun.py`).
### Verbessert
- Diese Version 5.2.0 geht noch sofort an alle (sie bringt die zwei Add-ons mit); ab 5.3.0 kommt eine neue Version erst ins normale Add-on, wenn sie freigegeben ist.

## [5.1.0] - 2026-11-09
### Neu
- **🔺 Das neue Dach** (der Besitzer, 2026-11-09: „kannst du das Dach auch neu aufmachen, dass es geiler und übersichtlicher ist“; seine Wahl der Beispielbilder in `docs/ideen-5.1/`: alle sechs, „der Editor sieht echt mega aus“). Ein Klick aufs Dach öffnet es (auf der Dach-Etage; mit „✨ Neu“ auch die Dach-Etage im Haus-Baum). Oben, was das Dach hat (Form, Neigung, Größe, Gauben, Dachfenster, Solarmodule, weitere Dächer, ausgebauter Dachstuhl), darunter vier Reiter statt einer langen Liste: **Form** (die Dachformen als Bilder; das Dach von der Seite: Punkte ziehen für Neigung, Firsthöhe, Kniestock und Überstand oder die Zahlen tippen, grün zeigt, wo man aufrecht stehen kann; ⤢ zeigt es groß; Größe und Überstand, Firstrichtung, Dachstuhl und Absätze eingeklappt, die langen Hilfetexte hinter einem kleinen ⓘ), **Auf dem Dach** (das Dach von oben mit Gauben, Dachfenstern und Solarmodulen: eine Gaube oder ein Dachfenster wird dorthin gezogen, wo es hin soll, statt den Abstand vom Giebel zu tippen; „＋ Gaube“, „＋ Dachfenster“; immer nur eine Karte offen, die Gaubenart als Bilder), **Mehr Dächer** (die weiteren Dächer) und **Vorlagen**. Es sind genau die Felder von „Etage verwalten“, das bleibt, wie es war.
- **Eine Gaube direkt im 3D-Bild ziehen**: am ausgewählten Dach eine Gaube oder ein Dachfenster anfassen und am Dach entlang ziehen; die Leiste öffnet sie unter „Auf dem Dach“, die Statuszeile sagt, wie weit sie vom Giebel ist.
- **Fertige Dächer (Vorlagen)**, auch mit **L-Dach** und **Kreuzdach (+)** (der Besitzer: „bei fertige Dächer hätte ich auch gerne ein L Dach oder auch ein + Dach“): Satteldach, Satteldach mit Gauben, Walmdach, Pultdach, Flachdach, L-Dach (ein zweiter Giebel an einem Ende, vom First nach vorne), Kreuzdach (ein Giebel quer über die Mitte, vorne und hinten) und mit Vordach. Ein Tipp stellt Form, Neigung und Gauben über dem Haus ein, wie es ist (↶ macht es rückgängig); eigene weitere Dächer, Dachfenster und Solarmodule bleiben. **„⭐ Mein Dach merken“** hebt das Dach als eigene Vorlage auf (in den Einstellungen, auch für ein anderes Haus).
- **🔒 Räume sperren** (der Besitzer: „ich habe nicht die Möglichkeit, Räume zu sperren, dass diese nicht verschoben werden“; Bilder 7 und 9): 🔒 oben beim Raum („✨ Neu“; in der klassischen Leiste eine Zeile im Raum) sperrt ihn: seine Wände und Ecken bleiben, auch die Wand zum Nachbarraum (sonst würde sich der gesperrte Raum ändern), dazu nach Wahl seine Fenster und Türen (von selbst an), die Geräte darin und Name und Einstellungen (dann nur zum Ansehen); für diesen Raum, die ganze Etage oder das ganze Haus. Ein gesperrter Raum ist beim Bearbeiten im 3D-Bild schraffiert, im 2D-Plan steht 🔒 vor seinem Namen und seine Ecken zeigen kleine orange Punkte statt Griffe. Wer trotzdem zieht (in 2D, in 3D, mit den Pfeiltasten, beim Messen, beim Löschen), bekommt einen Hinweis mit dem Grund.
- **„🔒 Grundriss fertig“**: ein Schalter (im Haus-Baum mit „✨ Neu“ und oben in der Objektliste) sperrt alle Wände, Räume, Türen, Fenster, Treppen, Blöcke und Deckenöffnungen des Hauses; Geräte bleiben frei. „Nur Admins dürfen entsperren“ lässt sich anhaken. Solange er an ist, steht oben „🔒 Grundriss gesperrt“ (ein Tipp entsperrt nach einer Rückfrage). Im Baum ein Schloss je Etage (alle, einige oder keine ihrer Räume) und je Raum.
- **„🔒 Gesperrte zeigen“** unter „Ansicht“ (der Besitzer: „die Anzeige, dass es gesperrt ist, in der 3D-Ansicht etwas durchsichtiger … visuell ausstellen mit einem Knopf“): die Streifen sind blass, und dieser Schalter blendet sie aus (je Gerät).
- Geräte lassen sich weiter einzeln sperren: 🔒 im Kopf eines Geräts (klassisch: „Sperren (nicht verschiebbar)“).
- Neue Module `roomlock.js` (rein: was gesperrt ist und warum; Tests `tests/roomlock.test.mjs`), `roomlockui.js`, `roofedit.js` (rein: Seitenansicht, Karte, Ziehen; `tests/roofedit.test.mjs`), `rooftemplates.js` (rein; `tests/rooftemplates.test.mjs`) und `roofeditui.js`; `floorpanel.js` gibt die Felder des Dachs nach Gruppen (`roofInto`). `api/me` sagt, ob der Benutzer Administrator ist; die Einstellungen merken sich `roofTemplates`. Ein neuer Teil des Browser-Tests `81_roof_lock` und zwei neue Videos in der Anleitung: „Das neue Dach: Form, von der Seite, von oben, Vorlagen“ und „Räume sperren und „Grundriss fertig““.
### Repariert
- **Ein gesperrter Raum blieb nicht, wo er war**: der Haken in der Objektliste verhinderte nur, dass der Raum selbst gezogen wurde, eine Wand daneben zog seine Ecken aber mit. Jetzt bewegt sich nichts, was einen gesperrten Raum ändern würde.

## [5.0.0] - 2026-11-09
### Neu
- **✨ „Oberfläche 2“ komplett: der Rest der Wahl des Besitzers** (der Besitzer, 2026-11-09: „5: die Noppel, 9: das ganze Haus als Baum, 10: eine eigene Leiste für eine Etage, 12: das Suchfeld für Einstellungen, 13: der Knopf Übernehmen – kannst du das weiter machen?“; Bilder in `docs/ideen-5.0/`). Alles geht mit dem Umschalter „✨ Neu“ (Klassisch bleibt der Standard und unverändert). Am Handy bleibt vorerst die klassische Leiste, der Umschalter steht dort nicht (das Handy entscheidet der Besitzer später).
- **Nichts ausgewählt: das Haus als Baum** (Bild 9): oben drei Knöpfe, „🗂 Haus“, „🔍 Objekte“ (die Objektliste wie bisher) und „❔ Hilfe“ (der Hinweis und die Tasten). „Haus“ zeigt die Häuser (ein anderes ist einen Tipp entfernt), die Etagen des offenen Hauses von oben nach unten mit ihrer Zahl an Räumen (mit ⠿ auf eine andere Etage ziehen setzt sie dorthin, ein Schritt zum Rückgängigmachen), die Räume einer Etage mit ihrer Größe (ein Tipp wählt den Raum aus) und „＋ Etage / ＋ Keller / ＋ Dach / ＋ Haus“. Häuser, Gebäude und das Hintergrundbild bleiben als Abschnitte darunter.
- **Eine Etage für sich** (Bild 10): ein Tipp auf eine Etage im Baum öffnet sie: ihr Name, ihre Art als drei Knöpfe mit Bild (Keller, Etage, Dachstuhl), die Geschosshöhe mit dem ganzen Haus von der Seite (die offene Etage leuchtet), die Knöpfe für die Reihenfolge, das Dach einer Dach-Etage, „Etage löschen“ eingeklappt. Es sind genau die Felder von „Etage verwalten“.
- **🔍 Einstellung suchen** (Bild 12): unter dem Kopf eines ausgewählten Fensters, einer Tür, eines Raums, Geräts oder einer Wand. Ein Wort tippen („kipp“, „Höhe“, „Rollladen“): nur die Felder damit bleiben, ihre Abschnitte gehen auf; die Zeile sagt, wie viele es hier gefunden hat und wie viele Einstellungen in ⚙ das Wort haben („⚙ In den Einstellungen: 2 →“ öffnet sie mit dem Wort in ihrer Suche). Auch ohne Umlaute und Großbuchstaben („brust“ findet „Brüstung“).
- **„Noppel“: die Abschnitte als Reiter an der Leiste** (Bild 5): auf breiten Bildschirmen hängen die Abschnitte eines ausgewählten Objekts als kleine Reiter links an der Leiste. Ein Tipp zieht den Abschnitt in ein Seitenfach neben die Leiste (die Leiste bleibt kurz), noch ein Tipp oder ✕ legt ihn zurück; er bleibt draußen für das nächste Objekt, das ihn hat. Bei zu vielen Reitern stehen nur ihre Zeichen.
- **„⇉ Übernehmen“** (Bild 13): ein Knopf im Kopf eines Fensters, einer Tür, eines Raums oder Geräts: dieselben Einstellungen für die anderen derselben Art, im Raum, auf der Etage oder im ganzen Haus (mit ihrer Zahl), und was: bei einem Fenster die Flügel und wie sie aufgehen, die feste Scheibe, der Rollladen (angehakt) und die Größe (nicht angehakt); bei einem Raum der Boden, seine Höhe und die Wände; bei einem Gerät Größe, Aussehen und Kippen. Kontakte und Namen werden nie übernommen. Ein Schritt zum Rückgängigmachen; ein Fenster, das nicht mehr in seine Wand passen würde, bleibt, wie es war (die Statuszeile sagt es).
- Neue Module `uiv2more.js` (rein: der Baum, eine Etage verschieben, die Etagen von der Seite, die Suche, was übernommen werden kann; Unit-Tests in `tests/uiv2more.test.mjs`), `uiv2homeui.js` (der Baum und die Etage) und `uiv2tools.js` (Suchen, Reiter, Übernehmen); `floorpanel.js` kann eine Etage an jede Stelle setzen (`moveFloorTo`). Ein neuer Teil des Browser-Tests `80_ui_v2_more` und zwei neue Videos in der Anleitung: „Oberfläche 2: das Haus als Baum, eine Etage öffnen“ und „Oberfläche 2: Suchen, Reiter an der Seite, Übernehmen“.

## [4.73.0] - 2026-11-09
### Neu
- **✨ „Oberfläche 2“: eine neue, aufgeräumte Bearbeiten-Leiste, zwischen alt und neu umschaltbar** (der Besitzer, 2026-11-08: „es gibt ja so unendlich viele Einstellmöglichkeiten … dass man vielleicht eine UI Version New rausbringt, sodass man theoretisch zwischen alt und neu wechseln kann … mit Sachen ein- und ausklappen“; Beispielbilder in `docs/ideen-5.0/`, seine Wahl 2026-11-09). Erster Teil: die Leiste eines ausgewählten Fensters, einer Tür, eines Raums, eines Geräts und einer Wand. Der Umschalter „Klassisch | ✨ Neu“ steht oben im Bearbeiten-Modus und in ⚙ → Allgemein („Oberfläche“); er gilt für dieses Gerät (diesen Browser), `?ui=2` in der Adresse schaltet ihn auch ein. Klassisch bleibt der Standard und sieht genau aus wie bisher. Die neue Leiste zeigt dieselben Felder, nur geordnet: oben ein Pfad (Haus › Etage › Raum › Objekt, ein Tipp geht zurück zum Raum oder zu „nichts ausgewählt“) und ein Kopf mit dem Namen, was es ist, ein paar Schildchen (Größe, „Kontakt ✓“) und den Knöpfen, die bisher ganz unten standen („Löschen“; bei einem Gerät „Hierher“ und „Sperren“). Darunter Abschnitte zum Ein- und Ausklappen, jeder mit einer Zeile, die sagt, was eingestellt ist („1,20 × 1,20 m · Brüstung 0,90 m“, „2 Flügel · dreht + kippt · nach innen“, „kein Kontakt“); nur die wichtigen sind am Anfang offen, und dieses Gerät merkt sich, was man aufklappt. Die anderen Teile der Leiste (Hinweis, Häuser, Gebäude, Etagen, Objektliste) treten zur Seite, solange etwas ausgewählt ist.
- **Das Fenster halb offen gezeichnet**: in „Flügel & Öffnen“ ist jeder Flügel so gezeichnet, wie er offen aussieht (zur Seite gedreht, oben gekippt, unten ausgeklappt, feste Scheibe glatt; der Besitzer hat diese Darstellung statt der gestrichelten Linien eines Fensterkatalogs gewählt), mit einem Wort darunter. Einen Flügel antippen: „Drehen, Scharnier links / rechts“, „Kippen“, „Klappen“, „Fest“. Die Zahl der Flügel (1–4) und „nach innen / nach außen“ sind Knöpfe. Es stellt dieselben Werte ein wie die klassischen Felder.
- **Die Fensterarten als Bilder** („Fensterart“): Fenster, Doppelfenster, Dreifachfenster, Fenstertür, bodentief unten fest, Badfenster klein, Festverglasung; ein Tipp stellt Größe, Brüstung, Flügel und feste Scheibe auf einmal ein (nur wenn es in die Wand passt). Die Zeile sagt, welche Art es ist, oder „eigene Maße“.
- **Ein Raum mit Reitern**: Allgemein (Name, Bereich aus Home Assistant, Balkon), Boden, Wände, Geräte. Unter Boden sind die Böden kleine Bilder (mit denselben Mustern gezeichnet wie im 3D-Bild) nach Gruppen (Holz, Fliesen, Stein, Sonstiges), und „Höhe des Bodens“ zeigt den Raum von der Seite (eine Person darauf, der Unterschied in cm).
- **Ein Gerät: zuerst, was es steuert** („Was steuert es?“ mit seiner Entität, dann die Einstellungen des Geräts), Lage, Größe, Kippen & Spiegeln und Aussehen sind eingeklappt.
- Neue Module `uiv2.js` (die reinen Regeln: welches Feld in welchen Abschnitt kommt, die Zeilen, was ein Flügel tut, die Fensterarten, die Bilder; Unit-Tests in `tests/uiv2.test.mjs`) und `uiv2ui.js` (der Umschalter und die neue Leiste); `props.js` markiert nur, wohin seine Felder gehören. Ein neuer Teil des Browser-Tests `79_ui_v2` und ein neues Video in der Anleitung: „Die neue Leiste (Oberfläche 2)“.

## [4.72.0] - 2026-11-08
### Neu
- **Ein Fenster mit fester Scheibe unten oder oben** (#679, markweiffenbach: hohe, schmale Fenster vom Boden bis zur Decke, „der untere Teil (etwa 0–1,10 m) ist fest verglast, nur der obere Teil (etwa 1,10–2,20 m) geht auf oder kippt“): ein Fenster, das aufgeht, hat zwei neue Felder, „Feste Scheibe unten“ und „Feste Scheibe oben“ (ihre Höhe ab der Unter- bzw. Oberkante des Fensters; leer oder 0 = keine). Die feste Scheibe geht über die ganze Breite, mit einem Querholz zu den Flügeln, die aufgehen; sie hat keinen Kontakt. Die Flügel darüber (oder darunter) behalten alles: Anzahl, Anschlag, Kontakt, Kontakt gekippt und Kippwinkel, und sie kippen und gehen nur in ihrem Teil auf. Nur sie werden gelb (gekippt) oder rot (offen), die feste Scheibe bleibt klar. „Feste Scheibe oben“ ist ein festes Oberlicht. Jede mindestens 20 cm, die Flügel behalten 30 cm; was nicht passt, wird gekürzt. Eine neue Fensterart unter „Tür/Fenster“: „Bodentief, unten fest“ (0,9 × 2,2 m ab dem Boden, die unteren 1,1 m fest, ein Flügel darüber). Das Demo-Haus hat eins im Wohnzimmer. Ein neues Video in der Anleitung: „Fenster mit fester Scheibe unten oder oben“.
- **JSON-Import und -Export**: `"fixedBelow"` und `"fixedAbove"` an einem Fenster (in m, gekürzt wie im Editor), die Vorlage `windowFloor`; das Schema beschreibt sie.
- Neues Modul `fixedglassui.js` (die zwei Felder); die Regeln sind reine Funktionen in `windowpanes.js` (`fixedGlass`, `setFixedGlass`, `glassBands`; Unit-Tests in `tests/windowpanes.test.mjs`, der Bau in 3D in `tests/sash.test.mjs`).

## [4.71.0] - 2026-11-08
### Neu
- **⏸️ Heizplan aussetzen, gedrückt halten am Thermostat** (der Besitzer, 2026-11-08: „einen Knopf … wo man irgendwie gedrückt halten kann und dann sagen, Heizplan aussetzen für heute oder für eine halbe, dreiviertel Stunde, und das überschreibt halt alle anderen Sachen, dass man selbst manuell regeln kann … für bestimmte Benutzer oder für bestimmte Dashboards“; Bilder in `docs/ideen-4.71/`, seine Wahl: der Admin stellt ein, was trotzdem gilt, gedrückt halten, je Benutzer und je Karte): unter − / + jedes Thermostats (die Raum-Karten von 🌡 Klima und die eigene Karte „Thermostat“) der Knopf „⏸️ Heizplan aussetzen“. Antippen tut nichts (keine Pause aus Versehen), kurz gedrückt halten öffnet die Auswahl: 30 oder 45 Minuten, eine Stunde, bis zum nächsten Block im Heizplan, für heute (so wie der Admin sie anbietet). So lange stellt keine Regel die Thermostate des Raums zurück: man regelt selbst, ohne „nach 10 Minuten zurück“; der Knopf sagt, bis wann, mit „＋15 Min“ und „▶ Heizplan fortsetzen“; danach kommt die Temperatur, die der Heizplan gerade will. In 📋 Heiz-Regeln schaltet die Karte „⏸️ Heizplan aussetzen“ es ein (am Anfang aus) und sagt, welche Zeiten man wählen kann und was trotzdem gilt: 🪟 ein offenes Fenster (am Anfang an), 🔥 Zu warm, und ob Urlaub, Keiner zu Hause, Sommerpause oder Nacht, wenn sie beginnen, die Pause beenden. Wer den Knopf bekommt: ⚙ → Benutzer & Tablets hat die Sperre „Heizplan aussetzen (⏸️ am Thermostat)“ (das Add-on lehnt es dann auch ab), und jede eigene Thermostat-Karte „Knopf „Heizplan aussetzen“: Zeigen | Verstecken“ (so je Seite und je Fassung einer Seite). „Wer hat Vorrang?“ nennt es nach 🔥 Zu warm. Tausende zufällige Tage des Stresstests haben jetzt auch Pausen (drei Fälle, in denen eine Pause auf das Fenster, die Sommerpause und eine vorübergehende Stufe traf, wurden vor der Freigabe gefunden und repariert).
- **Eine eigene Seite für ein Gebäude** (#677): „Gehört zu Gebäude“ in den Einstellungen einer eigenen Seite (mit zwei oder mehr Gebäuden im Plan): ist oben ein Gebäude gewählt, steht die Seite nur bei diesem in der Leiste.

### Verbessert
- **Das oben gewählte Gebäude gilt auf jeder Seite** (#677, der Besitzer: „dass man dann auch wirklich nur in den Dashboards die Entitäten sieht, die dem Gebäude zugeordnet sind … aktuell noch nicht ganz sauber bei allen Sachen“): 📷 Kameras, 🎵 Musik & TV, 🧺 Haushalt (Maschinen, Saugroboter), ▶ Abläufe (Knöpfe, auch eine Szene nach ihren Geräten), 📜 Protokoll, die Szenen-Leiste, die Favoriten in der Leiste der Haus-Ansicht und die eigenen Karten (eine Licht-Karte nur mit den Balken ihrer Lampen) lassen jetzt weg, was zu einem anderen Gebäude gehört. Eine Entität gehört zu einem Gebäude, wenn ein Gerät mit ihr dort steht, ein Fenster oder eine Tür mit ihr in einer Wand dort ist oder sie im Home-Assistant-Bereich eines Raums dort ist; eine Gruppe (Licht-Gruppe, Szene) nach ihren Mitgliedern. Was zu keinem Gebäude gehört (Garten, Grundstück, Wetter, Personen, Auto), steht immer da. Im Bearbeiten-Modus einer Seite bleiben alle Karten, zum Anordnen.

### Repariert
- **🌡 Klima zeigte unter „Ohne Raum“ die Thermostate des anderen Gebäudes** (#677), wenn oben ein Gebäude gewählt war.
- **📜 Protokoll zeigte die Einträge aller Gebäude** (#677), wenn oben ein Gebäude gewählt war, und ein Fenster des anderen Gebäudes als „an → aus“ statt „offen → zu“.

## [4.70.1] - 2026-11-08
### Verbessert
- **Bereit für Home Assistant 2026.11 und seine neuen Namen** (#675; der Besitzer, 2026-11-08: „schaue dir das update mal an und mache mir vorschläge was wir verändern müssen da sich das namenschema ja grundlegend verändert“): Home Assistant setzt Namen jetzt aus Teilen zusammen (Bereich, Gerät, der eigene Name der Entität) und will den alten Anzeigenamen `friendly_name` irgendwann abschaffen; vorerst bleibt er. Im Add-on geht durch das Update nichts kaputt; die Namen im Plan bleiben, wie sie sind, und Namen, die man in Home Assistant aufräumt, kommen weiter von selbst in den Plan (im Plan getippte Namen bleiben). Das Add-on liest den Namen einer Entität jetzt an einer Stelle (`hanames.py`) statt in 13 Dateien: ohne `friendly_name` baut es den Namen aus den Registern von Home Assistant, genau wie Home Assistant („Kaffeemaschine Leistung“; die Hauptentität eines Geräts heißt wie das Gerät). Schafft Home Assistant ihn ab, ändert sich nur diese eine Stelle. `tools/ha_check.py` läuft jetzt auch mit Home Assistant 2026.11.0 und vergleicht diese Namen mit denen von Home Assistant; die Abläufe, Szenen und besonderen Tage des Add-ons gehen dort auch.

### Repariert
- **Geräte, die Home Assistant 2026.11 in Teile aufteilt** (#675, „Child devices“: jede Steckdose einer Steckdosenleiste, jeder Fühler eines Z-Wave-Thermostats, jede Zange eines Energiezählers; Z-Wave, MQTT, ESPHome, manche Tuya-Geräte): das Add-on suchte „im selben Gerät“ und hätte bei solchen Geräten den Akku in der Geräteübersicht, die Fühler eines Thermostats bei der Heizung im Raum, den kWh-Zähler zu einem Leistungssensor („⤵ Von oben übernehmen“) und den Leistungssensor neben einem Energiezähler im Strom-Editor nicht mehr gefunden. Jetzt sucht es erst im eigenen Teil, dann im ganzen Gerät; ein Teil, das in Home Assistant in einem anderen Bereich steht, zählt als eigenes Gerät (`hadevices.py`). Mit älteren Home-Assistant-Versionen ändert sich nichts.

## [4.70.0] - 2026-11-07
### Neu
- **Strom je Gebäude** (der Besitzer, 2026-11-07: „dass es nicht nur pro Gebäude ist … wenn man alle zwei Häuser, die man hat, wenn die nebeneinander stehen, in einem Haus die drin hat und dann über Bereiche sozusagen die Häuser trennt, dass dann auch für den einen Bereich einen eigenen Stromrechner gibt“): ein Plan mit zwei oder mehr Gebäuden (🏘 Gebäude in diesem Plan) kann den Strom je Gebäude rechnen. Der Haken „⚡ Eigene Rechnung je Gebäude“ oben im Reiter „⚡ Rechnung“ gibt jedem Gebäude seine eigene Rechnung (Netz, Solar, Batterie, Haus, Räume und die Zähler und Preise der Seite ⚡ Energie); jedes zählt nur die Stromgeräte in seinen eigenen Räumen (oder auf seinem Dach), ein Gerät im Garten in keinem. Die bisherige Rechnung bekommt das Gebäude, das oben gewählt ist. „Rechnung für: Haupthaus | Gartenhaus“ wählt das Gebäude, das man einstellt (und zeigt es, wie der Umschalter oben). Die Strom-Anzeige oben links, das Strom-Bild, „Strom jetzt“ auf ☀ Heute und die Seite ⚡ Energie zeigen dann das Gebäude, das oben gewählt ist; mit „🏘 Alle Gebäude“ jedes Gebäude für sich (die Wahl des Besitzers „Beides getrennt“: eine Zeile je Gebäude, ein Bild je Gebäude, ⚡ Energie öffnet „⚖ Vergleichen“). Auf ⚡ Energie ist jedes Gebäude ein eigener Knopf wie ein Haus, mit „Alle zusammen“ und „⚖ Vergleichen“. Haken weg: wieder eine Rechnung für den ganzen Plan (das gewählte Gebäude behält seine, Strg+Z holt die anderen zurück). Gespeichert in `buildings[].energy`. Ein neues Video in der Anleitung: „⚡ Strom je Gebäude: zwei Häuser in einem Plan“.

### Repariert
- **☀ Heute zeigte unter „Strom jetzt“ nie den Ladestand der Batterie**: die Karte fragte nach einem Wert, den die Strom-Rechnung nie lieferte, darum kam 🔋 … % nie. Jetzt steht er da (gefunden beim Bauen der Zeilen je Gebäude).

## [4.69.0] - 2026-11-07
### Neu
- **Der Name eines Raums aus einem Bereich von Home Assistant, oder ein eigener** (der Besitzer, 2026-11-07: „entweder der Home Assistant Bereiche auswählen kann, wie der Raum heißt, oder einen eigenen Raumname vergeben … dass man die auch einfach dann zuordnen kann“): im Bearbeiten-Modus steht die Auswahl „HA-Bereich“ jetzt direkt unter dem „Name“ eines Raums (vorher weit unten in der Leiste, unter Boden und Wänden): „✏️ Eigener Name (kein Bereich)“ oder einer der Bereiche aus Home Assistant, die freien zuerst, die schon ein anderer Raum hat danach, mit diesem Raum (und seiner Etage). Ein Bereich verknüpft den Raum (seine Geräte und Fühler gehören zum Raum) und gibt ihm den Namen des Bereichs; ein eigener Name, danach eingetippt, lässt die Verknüpfung, „↺ Name aus Home Assistant“ holt den Namen des Bereichs zurück, „✏️ Eigener Name“ nimmt die Verknüpfung weg und lässt den Namen. Ein eingetippter Name, der wie ein freier Bereich heißt (z. B. „küche“ für den Bereich „Küche“), verknüpft den Raum von selbst. „🔗 3 Räume heißen wie ein Bereich: alle verknüpfen“ verknüpft jeden Raum des Hauses, der wie ein Bereich heißt, aber noch nicht verknüpft ist, in einem Schritt (ein Rückgängig). Eine Zeile unter der Auswahl sagt, was die Verknüpfung tut; ohne Bereiche in Home Assistant sagt sie, wo man sie anlegt. Die Demo hat dafür fünf Bereiche mehr zum Ausprobieren (Küche, Bad, Flur, Kinderzimmer, Garage). Ein neues Video in der Anleitung: „Raum nach einem Bereich aus Home Assistant benennen“.

### Verbessert
- **Heizplan: die genaue Uhrzeit über einer Kante, während man sie zieht** (der Besitzer, 2026-11-07: „während man die Leiste verschiebt und noch nicht losgelassen hat, oben drüber die genaue Uhrzeit … wenn man loslässt, dass man dann weiß, auf wie viel Uhr man den Heizplan da geschoben hat“): beim Ziehen der Kante eines Blocks im 📅 Heizplan steht über der Leiste ein kleines Schild mit der Uhrzeit, auf die sie springt (auf 15 Minuten, z. B. „07:15“); nach dem Loslassen bleibt es 2,5 Sekunden stehen und verblasst dann. Das Video „📅 Heizplan“ zeigt es.

## [4.68.0] - 2026-11-06
### Neu
- **Geschosshöhe je Haus** (#671, gewünscht von Oely99: „FLOOR_H is fixed at 3.0 m … My real stair has 14 steps; the real floor-to-floor height is about 2.75 m“): „Etage verwalten“ hat das Feld „Geschosshöhe (ganzes Haus)“, von Boden zu Boden, von 2,2 bis 6 m (3 m wie bisher, wenn nichts eingestellt ist). So weit stehen die Etagen des Hauses auseinander (auch auseinandergezogen oder aufeinander mit der Decke dazwischen, der Keller im Boden; ein Nachbarhaus behält seine eigene), und danach richten sich die Stufen der Treppen: 2,75 m gibt 14 Stufen zu 18,3 cm statt 16. Eine Zeile unter „Wandhöhe“ in ⚙ sagt, wo sie steht. Gespeichert mit dem Plan des Hauses (`storeyHeight`), auch im Import-Format (`building.storeyHeight`).
- **Stufen je Etage an jeder Treppe** (#671): das Feld „Stufen je Etage“ der Treppe zeigt, wie viele Stufen sie aus der Geschosshöhe hat, und nimmt die Zahl, die man an der echten Treppe gezählt hat (eine Stufe von 25 cm bis 12 cm hoch); darunter steht, wie hoch eine Stufe ist. Leer: wieder von selbst. Import: `steps`.
- **Eine L-Treppe mit 2. Ecke: unten und oben gewendelt** (#671, „unten und oben viertelgewendelt“, die Treppe vieler Reihenhäuser): „2. Ecke“ (keine, Podest oder Gewendelt) dreht eine L-Treppe nach ihrem mittleren Lauf noch einmal zur selben Seite; „Wendelstufen (2. Ecke)“ sagt, wie viele, „Stufen im 2. Lauf“, wie lang der mittlere Lauf ist, der Rest ist der letzte Lauf (die Leiste sagt, wie viele Stufen er hat). Mit Wendelstufen kann der 1. Lauf 0 Stufen haben: man steigt von der Seite gleich auf die Keilstufen. Die Treppe von Oely99: 0,95 m breit, 14 Stufen, unten 3 Wendelstufen, 6 gerade Stufen, oben 5 Wendelstufen auf die Etage darüber. Die Öffnung in der Etage darüber folgt der Treppe; ohne 1. Lauf sitzt der Griff für die Länge am Ende des mittleren Laufs. Import: `corner2`, `winders2`, `split2`, `split: 0`. Ein neues Video in der Anleitung: „Geschosshöhe und Treppe unten und oben gewendelt“.
- **Die Startseite zeigt sofort, dass es mehr als ein Grundriss ist** (der Besitzer, 2026-11-05: „dass es nicht nur ein Floorplan ist … man entdeckt es nur aus Versehen“): eine neue Zeile unter dem Namen („More than a floor plan: your whole smart home in one place, in 3D.“), ein Banner mit zwölf Kacheln, was alles drin ist (Plan in 2D und 3D, Licht und Szenen, Heizungssteuerung, Strom, Sicherheit, Kameras und Klingel, Abläufe, Dashboard-Seiten, Sprache, Himmel und Wetter, ein Haus per KI, Handy und Wandtablet; `docs/img/inside.svg`, die Kacheln leuchten nacheinander auf), ein Absatz „And the plan is only the start“ und vier Zeilen mehr unter *Highlights* (Strom, Sicherheit, eigene Abläufe, Sprache).
- **Trailer: was alles drin ist, gleich am Anfang**: unter „3D Floorplan – für Home Assistant“ springen nacheinander im Takt groß die Wörter Licht, Heizung, Strom, Sicherheit, Kameras, Abläufe, Dashboards auf, jedes mit seinem Symbol in einer Pille in eigener Farbe, die beim Erscheinen aufleuchtet (quer in zwei Reihen, hochkant in drei; der Besitzer nach dem ersten Versuch: „prägnanter … größer oder anders dargestellt“). Der Titel ist dafür 2 Sekunden länger (5 s).
- **Kurze Clips für TikTok, Instagram Reels und YouTube Shorts** (der Besitzer, 2026-11-05: „in Tick tok noch bewerben … gerne mehr Menschen erreichen“): `tools/make_clips.py` schneidet aus den Szenen des Trailers zehn Clips von 16 bis 20 Sekunden, jeder zu einer Sache (das Haus, Licht, Fenster, Zeichnen, Klima, ein Haus per KI, Strom, Wetter, das Handy, ohne YAML), hochkant, Deutsch und Englisch: groß der erste Satz schon im ersten Bild, die Titel und die Musik des Trailers, am Ende „Demo: Link im Profil“ und die Adresse der Demo. Sie bleiben aus den Stellen, die TikTok verdeckt (oben, der Text unten, die Knöpfe rechts). Jeder Clip hat seinen Text und seine Hashtags für unter das Video und seinen Tag in einem Plan für vier Wochen (`tools/trailer/clips.py`). Der Ablauf „Trailer“ macht sie nach dem Trailer; die Seite des Trailers zeigt sie unter „Kurze Clips“ mit „Video“ und „Text kopieren“.

### Verbessert
- **Das Bild für Links (Vorschaubild auf GitHub), der Add-on-Store und die Anleitung im Add-on sagen „More than a floor plan“**: das Vorschaubild nennt Licht, Heizung, Strom, Sicherheit, Abläufe, Dashboards und ein Haus per KI und zeigt „Solar now“ neben dem Haus; die Beschreibung im Store und die ersten Zeilen der Dokumentation im Add-on nennen die Seiten, die Heizung, Strom, Sicherheit, Abläufe, Sprache und den Kiosk-Modus. Neuer Text und mehr Stichwörter für die Beschreibung des Repositorys in `docs/HACS-STORE.md`.
- **Trailer hochkant: kein kurzes Wort allein in der letzten Zeile eines Titels** („Antippen, schalten, dimmen,“ / „färben“ ist jetzt „Antippen, schalten,“ / „dimmen, färben“; so in elf Titeln). Der Film im Querformat bleibt genau wie er war.

## [4.67.2] - 2026-11-06
### Repariert
- **Nach dem Pultdach waren die Gauben weg und das Dach blieb flach** (#669, gefunden beim Durchprüfen des Testprotokolls, 144.8): „Pultdach“ als Dachform ausprobieren und zurück auf „Satteldach“ ließ das Dach auf den 10° des Pultdachs und ohne seine Gauben (und Absätze der Traufe; ein Flachdach nahm auch die Dachfenster mit); nur Strg+Z holte sie zurück. Jetzt kommt das Dach so zurück, wie es war: Neigung, Gauben, Absätze und Dachfenster sind wieder da, sobald es eine Form bekommt, die sie haben kann (gemerkt, solange die Seite offen ist, nicht gespeichert).

## [4.67.1] - 2026-11-05
### Verbessert
- **Die Bilder auf der Startseite zeigen das neue Demo-Haus** (der Besitzer, 2026-11-05: „die Bilder auf der Startseite auch anpassen, weil die Demo sieht ja mittlerweile anders aus … überall wo man halt noch das alte Haus sieht“): alle Bilder der README mit der Demo neu gemacht, wie sie jetzt ist (das Haus am Hang mit der Garage im Keller, das volle Obergeschoss, das Dachgeschoss unter einem Dach; sie zeigten 4.38.0). Das ganze Haus ist jetzt von der Straße aus zu sehen, der Keller von der Seite mit dem aufgeschnittenen Hang, und die Bilder des Erdgeschosses (Strom, Wärme, Böden, Handy) schauen etwas höher, damit die Räume über den Raum-Kacheln und der neuen Reihe der Szenen stehen. Das Vorschaubild für GitHub (`docs/img/social-preview.png`) zeigt das Haus auch von der Straße.

### Repariert
- **Der 🛡-Knopf sagte auf Englisch „Alarm aus“** (#665): gleich nach dem Öffnen blieb der Knopf des Urlaubs-Alarms oft bis zu 15 s deutsch (und nach dem Wechsel der Sprache in der alten): er schrieb seinen Text nur, wenn er das Add-on fragte, und die erste Antwort kam oft, bevor die Sprache gelesen war. Jetzt spricht er sofort die neue Sprache.

## [4.67.0] - 2026-11-04
### Verbessert
- **Trailer: die App steht still** (der Besitzer, 2026-11-04: „im Video wird die ganze Zeit auch bei der PC-Version leicht reingezoomt … das sieht nicht so geil aus“): die App-Szenen zoomen nicht mehr langsam hinein; das App-Fenster bleibt, wie es ist, nur der Übergang zwischen zwei Szenen bewegt sich.

### Repariert
- **Eine durchsichtige Wand im Dachgeschoss sah fest aus** (das Bild des Besitzers, 2026-11-04: „bei durchsichtig ist es da oben noch immer nicht durchsichtig“): mit „Durchsichtig“ blieb die Giebelwand eines ausgebauten Dachgeschosses fast fest, außen Putz, innen Ziegel. Ihre Verkleidungen liegen als eigene Schichten auf der Wand, und jede wurde für sich durchsichtig; unter dem Dach werden beide Seiten einer Wand gezeichnet (#628), so ergaben vier Schichten zu 30 % ein festes Aussehen. Jetzt verschwindet die Verkleidung einer Wand ganz, bevor die Wand durchsichtig wird (`cutaway.js` `skinFade`), so ist eine durchsichtige Wand überall durchsichtig.

## [4.66.0] - 2026-11-04
### Verbessert
- **Trailer: die Video-Anleitung** (der Besitzer, 2026-11-04: „ins Video rein machen, dass es diese Video-Seite gibt für Hilfe“): eine neue Szene vor dem Ende, „Zu jeder Funktion ein kurzes Video“: die Seite der Video-Anleitung, in ihre Suche wird „Gaube“ getippt, vier Videos werden gefunden, eins öffnet sich mit seinen Schritten, mit Zeit zum Hinschauen (6 s) und hochkant ohne Lupe. Der Trailer baut die Seite selbst aus den Bildern und Texten im Zweig `guide-videos` (kein Video muss abspielen). Jetzt 116 s.

### Repariert
- **Das Fenster einer breiten Gaube** (der Besitzer, 2026-11-04, zum Video „Breite Gaube mit eigener Neigung“: „diese Gaube gestretched … dass das Fenster auch gestretched wird. Das sieht natürlich komisch aus“): Das Fenster einer Satteldach- oder Flachdachgaube wuchs mit der Gaube mit (3,8 m breit bei einer 6 m breiten Gaube, 6,4 m bei 10 m). Jetzt behält es die Form eines normalen Doppelfensters in der Mitte der Front: höchstens 1,6-mal so breit wie hoch und nie breiter als 2 m (1,28 × 0,8 m bei einer niedrigen Gaube; eine Gaube der üblichen 1,6 m behält ihre 1,02 m). Die lange Schleppgaube hatte schon 1,2 m. Das Video der Anleitung wird damit neu aufgenommen.

## [4.65.0] - 2026-11-04
### Verbessert
- **Die Kamera der Demo hängt draußen** (der Besitzer, 2026-11-04: „dass die Kamera nicht im Wohnzimmer ist, sondern im Außenbereich, da diese im Video stört“): aus der „Kamera Wohnzimmer“ mit ihrem Blickkegel mitten im Wohnzimmer wird die „Kamera Garten“, außen an der Rückwand über der Bürotür, mit Blick in den Garten (mit eigenem Bewegungsmelder).
- **Das Demo-Haus steht am Hang** (der Besitzer, 2026-11-04: „EG ist quasi normal mit dem Rasen … dann geht quasi der Hang schräg runter und unten ist dann UG, wie zum Beispiel die Garage“): Höhenpunkte (#629) machen das ganze Grundstück zu einem Hang (wie auf seinem Bild): vom Garten (1 m über dem Erdgeschoss) am Haus entlang (hinten das Erdgeschoss, vorne der Keller) bis zur Straße (4,2 m unter dem Erdgeschoss); die Garage ist ins Untergeschoss gezogen (Tor zur Straße, Auto und Licht darin), der Raum darüber im Erdgeschoss ist der Hauswirtschaftsraum (Wechselrichter, Batterie, die Wendeltreppe zur Dachterrasse); der Keller hat richtige Fenster zur Straße; das Nachbarhaus hat jetzt auch einen Keller, mit seiner Haustür unten an der Straße. Die zwei Gauben haben wieder Fenster (1 m zurückgesetzt: bei 0,8 m waren sie nicht zu sehen, #654), das Dachfenster sitzt zwischen ihnen statt in einer Gaube. Das Video „Gelände am Hang“ der Anleitung beginnt auf einem flachen Grundstück.
- **Trailer hochkant (9:16)** (der Besitzer: „am Handy ist das halt noch immer viel zu weit reingezoomt“): eine App-Szene zeigt die ganze App und darunter eine Lupe, die dem Zeiger folgt (oder auf das Wichtige schaut: die Strom-Anzeige, die Checkliste des Strom-Editors, die Bausteine eines Ablaufs), mit einem dünnen Rahmen in der App, wohin sie schaut. Die fertigen Seiten und der Heizplan kommen ohne Lupe, nur die ganze App, so breit es geht (der Besitzer: „die eigenen fertige seiten für alles braucht keinen zoom weil dann erkennt man nix beim handy“, „auch die lupe beim heizplan raus“). Eine Szene, die beim Filmen schiefgeht, wird ein zweites Mal gefilmt (#655).
- **Das Demo-Haus sieht aus wie ein echtes Haus** (der Besitzer, 2026-11-03: „dass es nach einem richtigen Haus aussieht und … nicht den Abstand zwischen den Etagen gibt … ein hübsches Haus“): das Obergeschoss reicht über das ganze Haus (neu: Bad oben, Flur, Arbeitszimmer), das Dachgeschoss (Studio, Atelier) liegt unter einem Satteldach über dem ganzen Haus auf einem Kniestock von 1 m, die Solarmodule auf seiner Schräge; die Etagen stehen aufeinander (`houseFloors: 'stacked'`). Der Schrank unter der Schräge steht jetzt im Dachgeschoss.
- **Trailer** (der Besitzer, 2026-11-03: „ein cooles Kurzvideo, wo alle Funktionen zeigt, in einem coolen Zusammenschnitt … schick und modern … dass wenn man jetzt irgendwo einen Post macht … das hinschicken kann“): das Beste des Add-ons in knapp zwei Minuten, zum Teilen. `tools/make_trailer.py` filmt eigene Szenen in der Demo (Kamerafahrten ums Haus ohne Leisten, die App nah im schwebenden Fenster), schneidet sie auf den Takt einer selbst erzeugten Musik (`tools/trailer/music.py`, keine fremde Lizenz nötig), mit Titeln Wort für Wort, 16:9 und 9:16 (Reels, Shorts), Deutsch und Englisch. Er zeigt das Haus, Licht, Szenen, Himmel und Wetter, Farben, Strom, Warnungen, Sicherheit, Sprache, Grundriss zeichnen, ein Haus aus Text (der Import: von einer KI oder per API), Dach, den Strom-Editor, die Seiten, Heizplan und Heiz-Regeln, eigene Abläufe aus Bausteinen, Seiten gestalten und das Handy; die App im Fenster, nie so nah gezoomt, dass etwas abgeschnitten ist. Der Workflow „Trailer“ macht ihn, die Seite https://burned4aim.github.io/HA-Floorplanner/trailer/ zeigt ihn mit Download-Knopf.

### Repariert
- **Das Fenster einer Gaube kurz hinter einem Kniestock** (#654): Bei einem ausgebauten Dachgeschoss (Dach auf einem Kniestock) hatte eine Gaube, die etwas hinter der Wand darunter steht (0,25 bis 0,4 m, z. B. beim üblichen Abstand von 0,8 m zum Dachrand mit 0,5 m Überstand), eine graue Front ohne Fenster: Der Kniestock stand in voller Höhe vor dem Fenster, weil seine Dicke in den Raum der Gaube reichte, wo Wände nicht an der Schräge abgeschnitten werden. Jetzt reicht eine Wand nur dort in eine Gaube hinauf, wo ihre Mittellinie hineinläuft; der Kniestock davor wird an der Schräge abgeschnitten, und das Fenster ist mit Rahmen zu sehen, von außen und durchsichtig.
- **Browser-Test „settings persisted“** (#660): Er las die Einstellungen einmal, etwa eine Sekunde nach der letzten Auswahl; auf einem langsamen Rechner war diese Speicherung noch unterwegs, und der Test schlug fehl, obwohl nichts kaputt war. Jetzt wartet er bis zu 5 Sekunden auf die Speicherung.

## [4.64.0] - 2026-11-03
### Neu
- **Kippwinkel eines Fensters** (#624, noch einmal gefragt von biggilottecassi: „Kann man die Kippstellung von dem Fenster grafisch noch ein bisschen mehr als Kippstellung anzeigen lassen?“): ein Fenster, das aufgeht, hat unter „Kontakt gekippt“ das Feld **Kippwinkel (°)**: wie weit sein Flügel im 3D-Bild nach innen kippt, wenn es gekippt ist, **5° bis 45°** (ohne Angabe 14° wie bisher). Nach einer Änderung kippt das Fenster kurz, auch wenn es zu ist, damit man den Winkel beim Einstellen sieht. **„Diesen Winkel für alle Fenster“** gibt jedem Fenster des Hauses denselben Winkel (mit Rückgängig in einem Schritt zurück).
- **Jeder Flügel, der aufgeht, hat einen Flügelrahmen mit Griff** (der Besitzer nach Beispielbildern, `docs/ideen-4.64/`: „Ja, mit Griff“): vorher war ein Flügel nur seine Glasscheibe, darum sah man ein gekipptes Fenster schlecht. Jetzt läuft um das Glas jedes Flügels, der aufgeht, ein Rahmen in der Farbe des Fensterrahmens (grün zu, gelb gekippt, rot offen), mit einem kleinen Griff auf der Raumseite gegenüber dem Anschlag (bei einem Kippfenster oben in der Mitte). Er kippt und dreht sich mit dem Flügel. Jedes Fenster bekommt ihn von selbst, auch in schon gespeicherten Häusern (der Besitzer: „für alle Fenster, nicht dass welche vergessen wird“): Fenster in Wänden, Gaubenfenster, Dachfenster, das Nachbarhaus, auch ein schmaler Flügel (dünnere Leisten). Festverglasung und feste Flügel haben keinen, wie in echt (seine Wahl). Ein Teil je Flügel ohne eigenen Schatten, darum kostet er beim Zeichnen wenig.
- **JSON-Import und -Export**: `"tiltDeg"` an einem Fenster (5 bis 45; 14 wird nicht geschrieben); das Schema beschreibt es.
- Neue Module `tiltui.js` (das Feld und der Knopf) und `sash.js` (rein: die Leisten und der Griff eines Flügelrahmens; Unit-Test `tests/sash.test.mjs`, ein neuer CI-Schritt, der auch jede Art Fenster mit `walls.js` baut: jede Vorlage, jede Art, jeder Anschlag, jede Zahl Flügel, nach innen und außen, beide Seiten der Wand, Gauben- und Dachfenster); die Regeln des Winkels (`tiltDeg`, `setTiltDeg`, `tiltAll`) stehen in `windowtilt.js` mit seinem Unit-Test. Der Teil `69_window_tilt` des Browser-Tests prüft das Feld, den Winkel im 3D-Bild, das kurze Kippen eines geschlossenen Fensters, „für alle Fenster“, das Speichern und den Flügelrahmen.
### Verbessert
- **Video-Anleitung**: das Video „Fenster mit zwei Kontakten: gekippt und offen“ zeigt auch den Kippwinkel (35° statt 14°) und den neuen Flügelrahmen und „Diesen Winkel für alle Fenster“; neue Suchwörter (*Kippwinkel*, *Fenster weiter kippen*, *tilt angle* …).
- **Video-Anleitung: drei neue Videos und ein längeres** (der Besitzer, 2026-11-03: „kannst du noch eine Anleitung für den Strom-Rechner machen … wie man den benutzt und auch für mehrere Häuser und der Nanoleaf-Editor fehlt glaube ich auch“): **„⚡ Der Strom-Rechner: welcher Sensor ist was“** (Clip `energy-calc`: „Strom“ → „Rechnung“, aus dem Energie-Dashboard übernehmen, die Checkliste, wie gerechnet wird, ein oder zwei Sensoren und „Vorzeichen umdrehen“, „Vorschlagen“ für die Räume und der Rest, „Strom jetzt“), **„⚡ Strom von mehreren Häusern: eigene Zähler, vergleichen“** (Clip `energy-houses`: das zweite Haus bekommt seinen eigenen Sensor, seine Zähler und seinen Strompreis; auf „Energie“ ein Haus, „Alle zusammen“ und „⚖ Vergleichen“ mit einer Farbe, den Kosten und dem Ladestand der Batterie je Haus) und **„Nanoleaf: die Form der Panels zeichnen“** (Clip `nanoleaf-edit`: „✎ Layout bearbeiten“, die fünf Formen, einrasten, drehen, zurück, übernehmen). Das Video **„Mehrere Häuser“** heißt jetzt **„Mehrere Häuser und das Nachbarhaus“**: „+ Neues Haus“, „Duplizieren“, „Umbenennen“ und ein Nachbarhaus daneben, um 30° gedreht. Mit ihren Funktionen in der Liste „Alle Funktionen von A bis Z“ und ihren Suchwörtern (*Strom-Rechner*, *Vorzeichen falsch*, *zwei Häuser Strom vergleichen*, *Nanoleaf Form ändern* …). Nur die Anleitung ist neu, nicht das Add-on.

## [4.63.0] - 2026-11-03
### Neu
- **Balkone** (#646, gefragt von christinloehner: „Aber ich finde gar keine Möglichkeit, einen Balkon hinzuzufügen, also mit Geländer, etc.... Es scheint noch keine Balkone zu geben“): der Haken eines Raums heißt jetzt **„Balkon / Dachterrasse (offen, mit Geländer)“**. Einen Raum vor die Tür zeichnen und ankreuzen. Ragt er über die Etage darunter hinaus (im Erdgeschoss eines Hauses am Hang, #629: wo der Boden darunter mindestens 30 cm tiefer liegt und er nicht über dem Keller ist), **hängt er frei**: er steht auf einer eigenen dünnen Platte (18 cm) statt auf der Decke des Hauses, und am Hang ist der graue Sockel darunter weg, der Boden geht unter ihm weiter. Auf ebenem Boden bleibt er eine Terrasse am Boden, über einer Garage eine Dachterrasse.
- **Geländer**: Metallstäbe (wie bisher, die Grundeinstellung), **Glas**scheiben mit Handlauf oder **Holz**latten. **„Stützen bis zum Boden“**: Pfosten an den äußeren Ecken eines frei hängenden Balkons (und dazwischen an einer Kante über 4,5 m), bis auf den Hang, ein Plateau oder den Rasen. Eine Zeile unter den Feldern sagt, ob der Raum frei hängt („Hängt frei (Balkon): eine Platte trägt ihn.“) oder auf dem Haus bzw. dem Boden liegt.
- **JSON-Import und -Export**: `"rail": "metal" | "glass" | "wood"` und `"posts": true` an einem Raum mit `"terrace": true`; das Schema beschreibt sie.
- **Die Demo** hat vor dem Gästezimmer im Obergeschoss einen Balkon mit Glasgeländer und eine Balkontür.
- Neue Module `balcony.js` (rein: welcher offene Raum frei hängt, wo das Geländer läuft und aus welchen Teilen es besteht, wo die Stützen stehen; Unit-Test `tests/balcony.test.mjs`, ein neuer CI-Schritt), `balcony3d.js` (das Geländer, vorher in `roofs.js`, die Platte und die Stützen) und `balconyui.js` (die Felder des Raums, vorher in `props.js`). Neuer Teil des Browser-Tests `73_balcony`, neues Video „Balkon mit Geländer“.
### Verbessert
- Das Geländer einer Dachterrasse ist ein Teil je Material statt eines je Pfosten und Stange (weniger zu zeichnen).

## [4.62.0] - 2026-11-03
### Neu
- **Dachfenster ohne Gaube** (#643, gefragt von christinloehner: „Bin ich doof oder finde ich wirklich keine ganz einfachen, ordinären Dachfenster, ohne Gauben?“): auf der Etage Dach hat „Etage verwalten“ unter den Gauben den neuen Abschnitt **Dachfenster**. **„+ Dachfenster“** setzt ein ganz normales Fenster in die Dachschräge (die Schräge bekommt ein Loch dafür und einen dunklen Eindeckrahmen drumherum): **Dachseite** A oder B, **Position am First** (Schieber oder „Abstand vom Giebel“), eine **übliche Größe** aus der Liste (55 × 78 cm bis 134 × 140 cm, zu Beginn 78 × 118 cm) oder **Breite** und **Höhe** (in der Schräge gemessen, wie man die Größen von Dachfenstern angibt) und der **Abstand zur Traufe**; ein neues sitzt mit seiner Unterkante 1 m über dem Boden darunter (die Karte sagt, wie hoch). Auf einem Sattel-, Walm- oder Pultdach (beim Pultdach in seiner einen Schräge), auf dem Hauptdach und auf weiteren Dächern (die Karte hat **Dach**); ein Flachdach hat keine. Der 2D-Plan der Dach-Etage zeigt sie.
- **Ein Dachfenster ist ein echtes Fenster**: in 3D angetippt hat es die Felder jedes Fensters (Kontakt, Kontakt gekippt, Name, Flügel, Anschlag, Rollladen …): ein Flügel, oben angeschlagen, **öffnet nach außen**; ist sein Kontakt offen, wird es rot und die Scheibe klappt aus dem Dach heraus, es zählt bei „n offen“, im Raumfenster, in der Suche, beim Alarm, bei der Regenwarnung und bei der **Fenster-Regel der Heizung**. Größe und Platz stellst du am Dach ein; *Entf* nimmt es vom Dach. Bei einem ausgebauten Dachstuhl gehört es zum Geschoss unter den Schrägen, wie das Fenster einer Gaube.
- **JSON-Import und -Export**: `"skylights": [{ "side", "pos", "w", "h", "eave" }]` in einem Dach; das Schema und „KI-Prompt kopieren“ beschreiben es.
- Neue Module `skylight.js` (rein: wo ein Dachfenster liegt, das Loch, der Eindeckrahmen, das Fenster in der Schräge; Unit-Test `tests/skylight.test.mjs`, ein neuer CI-Schritt) und `skylightui.js` (der Abschnitt im Dach-Fenster). Neuer Teil des Browser-Tests `72_skylights`.
### Verbessert
- **Lizenz: GNU GPL v3 oder neuer statt MIT** (der Besitzer, 2026-11-03: „ich möchte dann auf GPL wechseln“): die Datei `LICENSE` ist jetzt die GPL-3.0; die neue `NOTICE.md` sagt es in einfachen Worten, behält den alten MIT-Hinweis und nennt die mitgelieferten Bibliotheken (three.js, polygon-clipping, hls.js, die Modelle von Kenney). Das Add-on und die Karte zu benutzen bleibt für alle kostenlos; eine geänderte Kopie, die weitergegeben wird, oder Code, der in ein anderes Projekt eingebaut wird, muss GPL und offen bleiben. Die Versionen bis einschließlich 4.61.0 bleiben MIT. README, die Anleitung des Add-ons, `CONTRIBUTING.md` (Beiträge sind auch GPL) und der Kopf der Dashboard-Karte sagen es.
- **Video-Anleitung: die Suche findet viel mehr** (der Besitzer, 2026-11-03: „dass man die besser findet, wenn man oben was sucht … pro Video mehr Tags … wenn Leute ein anderes Wort verwenden als es ist, dass dann trotzdem das richtige Video kommt“): jedes Video hat viele weitere Suchwörter auf Deutsch und Englisch (andere Wörter, die Leute benutzen, Fragen, Marken, häufige Tippfehler; `tools/guide/tags.py`), und die Suche (`tools/guide/search.js`) findet auch Wörter mit gleicher Bedeutung (*Rollo*, *Jalousie* → das Video zum Rollladen), andere Formen (*Lampen*, *Türen*, *Tuer*), lange Wörter (*Deckenleuchte*, *Wohnzimmerfenster*), kleine Tippfehler (*Heizng*: „auch gesucht nach „Heizung““) und ganze Fragen (*wer hat das Licht angemacht*: die kleinen Wörter zählen nicht, Wörter in derselben Reihenfolge wie im Video zählen mehr). Hat kein Video alle Wörter, kommen die mit den meisten, darunter „Passt vielleicht auch“; eine Karte, die nur über ein Suchwort gefunden wurde, sagt welches („gefunden über …“). Von 135 typischen Suchen fanden vorher 63 das richtige Video unter den ersten drei (68 gar nichts), jetzt alle 135 (`tests/test_guide_search.py`, Unit-Test `tests/guidesearch.test.mjs`, ein neuer CI-Schritt). Nur die Seite der Anleitung hat sich geändert, nicht das Add-on; neue Suchwörter brauchen keine neuen Videos.
- **Video-Anleitung: ein neues Video „Dachfenster ohne Gaube“** (Clip `skylight`); das Video „Dach und Gauben“ überlässt ihm das Suchwort *Dachfenster*.
### Repariert
- **Das Fenster einer Gaube zählte auf dem Server nicht**: die Fenster-Regel der Heizung des Add-ons und der Ort in einer Alarm-Nachricht („Haus · Etage · Raum“) kannten es nicht (die Gaubenfenster wurden nie dort gespeichert, wo der Server nachsieht). Jetzt zählen sie wie jedes Fenster (wie die Dachfenster).

## [4.61.0] - 2026-11-03
### Neu
- **Die Dächer eines L-förmigen Hauses schneiden sich** (#639, gefragt von LoggieXC81 in der Q&A-Diskussion #621: „The second roof should be cut internally also by the first roof, similar to what it looks like at the Gaube“): die Schrägen des zweiten Flügels laufen nicht mehr im Hauptdach weiter bis zu dessen First, und das Hauptdach läuft nicht mehr unter dem Flügel weiter. Wo ein Dach in einem anderen Dach der Dach-Etage liegt, wird es weggeschnitten, so wie eine Gaube ein Loch in ihre Schräge schneidet: die beiden Dächer treffen sich in den Kehlen (auch durchsichtig, von nah und bei Walm-, Pult- und Dächern mit Absätzen; ein Flachdach wird geschnitten, schneidet aber nichts). Dächer, die sich nur berühren oder deren Schrägen in einer Ebene liegen (das Haus geht am First entlang weiter), behalten alles.
- **„Firstrichtung“ für ein weiteres Dach** (#639: „The orientation/rotation should be set by a number. The second roof rotates 90° if the dimensions are too short on one side“): ein weiteres Sattel- oder Walmdach hat das Feld **Firstrichtung**: *Automatisch* (entlang der längeren Seite, wie bisher: es dreht sich um 90°, sobald die andere Seite länger wird), **0° (entlang X)** oder **90° (entlang Z)**, die ihn bei jeder Größe festhalten. Das Feld des Hauptdachs sagt jetzt auch 0° und 90°. Ein Flügel von „+ Weiteres Dach“ bekommt seine Richtung fest. (Nur 0° und 90°: Wände, Dachflächen und Plan stehen rechtwinklig zueinander.)
- **Breite Satteldachgauben mit eigener Neigung** (#639: „The Gaube has a maximum width of around 5m … also the roof pitch should be set individually for the Gaube“): eine Satteldachgaube darf bis 30 m breit sein (so lang das Dach es erlaubt; bisher höchstens 5 m) und hat das Feld **Neigung der Gaube (°)** (5° bis 60°, 28° wie bisher). Ist eine Gaube zu breit für ihre Neigung, wird ihr Dach von selbst flacher (bis 5°), damit sie unter dem First bleibt, ihre Wand behält mindestens 1 m; das Feld zeigt dann die Neigung, die sie hat, und sagt es dazu.
- **JSON-Import und -Export**: `"gp"` für eine Satteldachgaube (ihre Neigung), `"w"` bis 30 m für jede Gaube; das Schema beschreibt `"ridge"` (auch für weitere Dächer).
- Neues Modul `roofcut.js` (rein: ein Dach als Körper, Dreiecke daran schneiden; Unit-Test `tests/roofcut.test.mjs`, ein neuer CI-Schritt). Neuer Teil des Browser-Tests `71_roof_cut`.
### Verbessert
- **Video-Anleitung**: das Video „Ein L-förmiges Dach (zweiter Flügel)“ zeigt die Kehlen und die „Firstrichtung“; **ein neues Video „Breite Gaube mit eigener Neigung“** (Clip `dormer-pitch`).

## [4.60.0] - 2026-11-02
### Neu
- **Gewendelte Treppen** (#623, gefragt von Miicki: „Ich möchte meine Kellertreppe nachbilden. Sie ist **viertelgewendelt**: ein langer gerader Lauf an der Wand entlang, in der Ecke drehen die Stufen als **Keilstufen** … danach folgt nur noch ein kurzer Lauf“): eine **L-** oder **U-Treppe** hat das neue Feld **Ecke**: *Podest* (wie bisher) oder **Gewendelt (Keilstufen)**: das Eckquadrat (L, eine Vierteldrehung) oder die halbe Drehung (U) wird in Keilstufen um die innere Ecke geteilt, gleichmäßig hoch mit dem Rest der Treppe. **Wendelstufen** legt fest, wie viele (L 2 bis 6, U 3 bis 10); ohne Angabe so viele, dass sie auf der Lauflinie etwa so tief sind wie die geraden Stufen (eine 1 m breite L-Treppe: 3). Das Werkzeug bietet *Ecke* schon an, bevor eine L- oder U-Treppe (und das Treppenhaus) gesetzt wird.
- **Stufen im 1. Lauf**: eine L- oder U-Treppe teilt ihre Stufen nicht mehr immer zur Hälfte; ein langer erster und ein kurzer zweiter Lauf (z. B. 10 Stufen an der Wand, die Ecke, 1 Stufe), mit Podest oder gewendelt.
- **Eine massive Wandtreppe**: die Wandtreppe hat das Häkchen **Massiv (Stufen bis zum Boden)**: volle Stufen statt dünner Platten.
- **JSON-Import und -Export**: `"corner": "winder"`, `"winders"`, `"split"` (L und U) und `"solid": true` (Wand); das Schema und „KI-Anleitung kopieren“ beschreiben sie.
- Neues Modul `winders.js` (rein: wie viele Wendelstufen, wie die Stufen verteilt werden, die Keile; Unit-Test `tests/winders.test.mjs`, ein neuer CI-Schritt). Neuer Teil des Browser-Tests `70_stair_winders`.
### Verbessert
- **Video-Anleitung: ein neues Video „Gewendelte Treppe: Keilstufen in der Ecke“** (Clip `stairs-winder`).
### Repariert
- **Felder im Werkzeug, die nicht zur gewählten Art gehören**, standen trotzdem da (z. B. *Podest tiefer* bei einer geraden Treppe oder einer Wendeltreppe): ein verstecktes Feld der Seitenleiste bleibt jetzt versteckt.
## [4.59.0] - 2026-11-02
### Neu
- **Ein Fenster mit zwei Kontakten: gekippt und offen** (#624, gefragt von biggilottecassi: „Kontakt für ein normales Fenster mit 1 Flügel … Ja gekippt und offen“): ein Fenster, das aufgeht, hat unter seinem Kontakt das neue Feld **Kontakt gekippt**. Mit zwei Sensoren an einem Dreh-Kipp-Flügel meldet der Kontakt „offen“ (aufgedreht) und der Kontakt gekippt „gekippt“. Das Fenster ist **offen**, sobald der Kontakt offen ist (auch wenn beide melden, z. B. ein Sensor oben, der in beiden Fällen aufgeht), **gekippt**, wenn nur der Kontakt gekippt meldet, sonst **geschlossen**. Gekippt ist das Fenster **gelb** und sein Flügel **kippt im 3D-Bild unten angeschlagen in den Raum**, egal wo er angeschlagen ist; offen ist es rot und dreht sich wie bisher um seinen Anschlag; zu behält es seinen grünen Rahmen. Die Raum-Liste, die Liste hinter „n offen“, der 2D-Plan in der Live-Ansicht, die Geräteliste und die Karte des Fensters sagen **Gekippt**; die Anzeige zählt den Flügel einmal, auch wenn beide Kontakte offen sind. Ein gekipptes Fenster zählt wie ein offenes für die **Fenster-Regel der Heizung**, den **Alarm** (seine Sensoren) und die **Regenwarnung**: es ist nicht zu. Bei mehreren Flügeln kippt der Kontakt gekippt die Flügel ohne eigenen Kontakt (sonst den ersten). Ein **Fenstergriff-Sensor**, der selbst „gekippt“ meldet (Zustand `tilted` oder das Attribut `window_state` `TILTED`, z. B. Homematic IP HmIP-SRH), macht sein Fenster ohne zweiten Kontakt gekippt. Eine Festverglasung hat keinen Kontakt gekippt.
- **JSON-Import und -Export** kennen den Kontakt gekippt (`"tiltEntity"`, Schema und „KI-Anleitung kopieren“).
- Neues Modul `windowtilt.js` (rein: offen, gekippt oder geschlossen; welche Flügel kippen; Unit-Test `tests/windowtilt.test.mjs`, ein neuer CI-Schritt). Neuer Teil des Browser-Tests `69_window_tilt` (mit der Heiz-Regel des Add-ons). Das Fenster „Fenster Terrasse“ im Wohnzimmer der Demo hat beide Kontakte und ist gekippt.
### Verbessert
- **Video-Anleitung: ein neues Video „Fenster mit zwei Kontakten: gekippt und offen“** (Clip `window-tilt`); das Video „Ein Fenster einstellen“ zeigt das neue Feld, und seine Suche nach dem Rollladen rückt ein Feld nach unten.
## [4.58.0] - 2026-11-02
### Neu
- **Gelände am Hang** (#629, gefragt von christinloehner: „Mein Grundstück ist (leider) sehr schräg … das Garagentor im Keller … der Balkon … erst bei 2,50 Höhe … aktuell ist der Balkon ebenerdig und das Garagentor unerreichbar unter der Erde“): Das Werkzeug **Grundstück** hat einen dritten Modus **⛰ Gelände**. Ein Tipp in den Plan setzt einen **Höhenpunkt** (auf der Höhe, die der Boden dort hat; dann die Höhe eintippen: 0 = Boden des Erdgeschosses, minus = tiefer), ein Höhenpunkt lässt sich ziehen und entfernen. Zwischen den Punkten verläuft der Boden gerade: zwei Punkte geben einen gleichmäßigen Hang, davor und dahinter eben (oben der Garten, unten die Straße); ab drei Punkten Dreiecke zwischen ihnen. **Hang in einem Schritt**: „Fällt um“ (3 m = ein Geschoss) und „Tiefe Seite antippen“: der Boden fällt von der hinteren Hauswand bis zu der Seite, die man antippt (der Straße), rechtwinklig zum Haus.
- **Im 3D-Bild folgt der Boden dem Hang**: Rasen und Erde (ihre Schichten beginnen am Boden), wo der Boden tiefer liegt, **steht der Keller frei** mit Garagentor und Fenstern; Teile des Hauses ohne Keller darunter (eine Garage) stehen auf einem **Sockel** bis zum Boden; die **Flächen** des Grundstücks (Weg, Einfahrt, Beet) gehen den Hang hinunter; **Gartendinge** (Bäume, Zaun, Gartenlampen, ein Auto vor dem Haus …) stehen auf dem Boden, eine Lampe an der Fassade und alles in den Räumen bleibt, wo es ist. Das Haus selbst bewegt sich nie. Ein **Plateau** bleibt eben (z. B. eine Terrasse auf der Höhe des Erdgeschosses): seine Mauer reicht bis zum Boden hinunter, oder bis zu ihm hinauf, wo der Hang höher liegt; eine Böschung läuft bis zum Boden. Der Schnitt durch die Erde in „Ganzes Haus“ folgt dem Boden und lässt eine Seite aus, an der der Keller sowieso frei steht (der Vorgarten bleibt).
- **Höhenlinien im 2D-Plan** alle 0,25, 0,5 oder 1 m (oder keine), jede mit ihrer Höhe, innerhalb des Grundstücks; im Modus „⛰ Gelände“ die nummerierten Höhenpunkte mit ihren Höhen.
- Neue Module `terrain.js` (rein: die Höhe des Bodens, Delaunay-Dreiecke, Höhenlinien, der Hang in einem Schritt, was auf dem Boden steht; Unit-Test `tests/terrain.test.mjs`, ein neuer CI-Schritt), `terrain3d.js` (der Boden in 3D), `terrain2d.js` (der Plan), `terrainui.js` (der Modus im Werkzeug „Grundstück“). Neuer Teil des Browser-Tests `68_terrain`. Gespeichert im Plan als `plot.terrain` (`points`: `x`, `z`, `h`; `contours`); der JSON-Import kennt es noch nicht.
### Verbessert
- **Video-Anleitung: ein neues Video „Gelände am Hang“**: „Grundstück“ → „⛰ Gelände“, ein Hang in einem Schritt zur Straße, die Höhenlinien, die Höhenpunkte, der freie Keller im 3D-Bild.
### Repariert
- **Die Palette des Werkzeugs „Grundstück“** zeigte die Oberflächen auch beim Zeichnen des Grundstücks selbst, obwohl sie nur zu den Flächen gehören.
## [4.57.0] - 2026-11-02
### Neu
- **Mehrere Autos im 🧺 Haushalt** (#631, gefragt von Zelos001: „I have two electric vehicles … add the option to add multiple cars (e.g., via a "+" button or a list)“): ⚙ → *🗂 Reiter unten* → *🧺 Haushalt* → *🚗 Auto* hat den neuen Knopf **＋ Weiteres Auto** (bis zu 4 mehr). Jedes weitere Auto bekommt einen eigenen Kasten „🚗 Auto 2“, „🚗 Auto 3“ … mit Ladestand, Reichweite, Lädt, Ladeleistung, Voll um und „Nur mit Sonne laden“, seinem Namen und × zum Entfernen; dort wählst du die Werte selbst (am Namen gesucht würde wieder das erste Auto gefunden). Der Haushalt zeigt für jedes Auto mit Ladestand oder Reichweite eine eigene Karte mit seinem Namen („Auto 2“ ohne Namen); jede Karte lässt sich wie die anderen ausblenden und verschieben. Die Einstellungen heben sie in `cars` auf (eine Liste, wie `car`). Video „Mehrere Autos im Haushalt“ in der Anleitung; die Demo hat den Ladestand eines zweiten Autos zum Ausprobieren.

## [4.56.0] - 2026-11-02
### Neu
- **Bearbeiten am Handy** (#624, gefragt von biggilottecassi: „Was auch noch schön wäre, wenn man am Handy auch was bearbeiten könnte“; der Besitzer: „das man es nun auch wenn man möchte editieren … auch am handy machen kann“): Seit 3.63.0 (#299) zeigte ein Handy nur das Haus. Es startet weiter mit dem Haus (Live-Ansicht, 3D), aber das ☰-Menü bietet wieder **Bearbeiten** an (für alle, die bearbeiten dürfen). Der Editor hat am Handy eine eigene Aufteilung: Die Werkzeugleiste ist eine Leiste, hochkant mit ☰, **2D / 3D**, ↶ ↷ und *Speichern* in der ersten Reihe und den Werkzeugen in einer Reihe darunter, die man zur Seite wischt (quer gehalten alles in einer Reihe); *Mehr* klappt unter seinem Knopf im Bildschirm auf. ☰ öffnet den Rest der Leiste (Live, 2D + 3D, Einpassen, + Etage, Haus, Version, ⚙ …) als dieselbe Liste wie in der Live-Ansicht, ohne dass das Bild springt. Die Seitenleiste ist unten ein Blatt, zuerst mit dem, was ausgewählt ist (dann der Hinweis zum Werkzeug), ohne die Hilfe zu Tasten und Maus; die Farbknöpfe (Temp., Feuchte …) fallen weg, *Ansicht* bleibt. Zeichnen geht mit dem Finger wie am Tablet (Punkt für Punkt tippen, zweimal tippen beendet die Wand, zwei Finger schieben und zoomen). ☰ → **Live** geht zurück zum Haus in 3D. Tablets und Computer bleiben unverändert.
- **Video-Anleitung: ein neues Video „Am Handy bearbeiten“** (Clip `phone-edit`).
- Neuer Teil `67_phone_edit` im Browser-Test.

## [4.55.0] - 2026-11-02
### Neu
- **Giebelwände** (#628, gefragt von christinloehner: „Mein Haus hat an den Stirnseiten jeweils eine Giebelwand … das Satteldach … auch an der Giebelseite die Wand überdeckt“): Der Giebel eines Satteldachs war ein Dreieck in Dachfarbe außen am Überstand, vor der Wand. Jetzt geht die Wand unter jedem Giebel bis unters Dach, auf der Wand und so dick wie die Wände darunter, in ihrer Farbe (oder der Fassade), herunter bis auf die Wände darunter (auf einem Kniestock ab den Wänden des Dachgeschosses). Im Dach-Panel gibt es das Häkchen **Giebelwand (die Wand geht bis unters Dach)** (an; aus: das Dreieck wie bisher, z. B. für einen offenen Carport). Wo der Giebel eines Dachs in einem anderen Dach steht (das innere Ende des zweiten Flügels eines L-Hauses), hat er keine.
- **Überstand am Giebel (Ortgang)**: ein eigenes Feld im Dach-Panel, für das Hauptdach und jedes weitere Sattel- oder Pultdach; solange es nicht gesetzt ist, steht das Dach dort so weit über wie an der Traufe, wie bisher.
- **Pultdach**: eine neue Dachform für das Hauptdach und weitere Dächer: eine Schräge von der unteren Traufe bis zur hohen Seite. **Hohe Seite** (oben, unten, links oder rechts im Plan) steht statt der Firstrichtung da; die hohe Seite hat keinen Überstand (sie lehnt oft am Haus); seine beiden Seiten und die hohe Seite bekommen auch Wände bis unters Dach. Aus „Firsthöhe“ wird „Höhe der hohen Seite“. Ein Dach, das zum Pultdach wird, bekommt 10°, wenn es steiler als 25° war; ein weiteres lehnt sich ans Hauptdach (seine hohe Seite zeigt dorthin). Keine Gauben und keine Absätze auf einem Pultdach. Der 2D-Plan zeigt die hohe Seite als durchgezogene Linie; Solarmodule liegen darauf; die Wände darunter werden an seiner Schräge abgeschnitten.
- **„+ Vordach“**: ein neuer Knopf unter den weiteren Dächern: ein Pultdach 2,5 m tief vor der langen Seite des Hauses, so lang wie das Haus, so hoch wie das Hauptdach und so weit tiefer gesetzt, dass seine hohe Seite gleich unter der Traufe liegt, ohne Wände darunter. Seine Karte hat Größe, hohe Seite, Neigung und das neue Feld **Höher setzen (minus: tiefer)**, das jetzt jedes weitere Dach hat (`dy`).
- **JSON-Import und -Export**: `"type": "shed"` mit `"high"`, `"gableOver"`, `"gableWall": false`, bei weiteren Dächern `"dy"` und `"level": "main"`; das Schema und „KI-Anweisung kopieren“ beschreiben sie.
- Neues Modul `roofshape.js` (rein, Unit-Test `tests/roofshape.test.mjs`, ein neuer CI-Schritt): der Rahmen eines Dachs (vorher in `solarroof.js` und `dormer.js`), die Giebelwände, das Pultdach, das Vordach. Neuer Teil des Browser-Tests `66_gables`.
### Verbessert
- **Video-Anleitung: ein neues Video „Giebelwand, Pultdach und Vordach“** (der Besitzer, 2026-11-02: „auch gleich mit verfilmen“); das Video „Dach und Gauben“ nennt das Pultdach.
- **Video-Anleitung: ein Video „Ein Fenster einstellen: Flügel, Rollladen, Vorhang“** (der Besitzer, 2026-11-02: „bei Fenster ein Video … wo man das mit den Flügeln einstellt und Rollladen und Vorhänge“): ein Fenster im 3D-Bild anklicken, zwei Flügel, der linke links angeschlagen, der rechte rechts („Fest“ für einen Flügel, der nie aufgeht), der Kontakt aus Home Assistant öffnet es im Bild, das Häkchen „Vorhang / Rollladen“ mit den Vorhangarten, der Vorhang aus Home Assistant (ein Vorhang, der sich in der Mitte teilt, 60 % offen), ein eigener Kontakt je Flügel. Nur die Anleitung hat sich geändert, nicht das Add-on.
- **Die Demo startet mit durchsichtigen Wänden** (der Besitzer, 2026-11-02: „wenn man die Demo startet … immer im durchsichtigen Modus … anstatt dass man die Wände absenkt, das sieht geiler aus“): in der Demo werden die Wände zur Kamera und das Dach durchsichtig („Ansicht“ → „Durchsichtig“) statt abgesenkt („Auto“); das Add-on behält seine eigene Einstellung.
- **Video „Ansicht“**: Es sagte, „Auto“ drehe das Haus von selbst; „Auto“ senkt aber die Wände zur Kamera ab. Das Video zeigt jetzt „Durchsichtig“ (in der Demo an), „Auto“ und zurück.
### Repariert
- **Am Dach abgeschnittene Wände sind geschlossen** (#628: „die Wände, die durch das Dach abgeschnitten werden, nicht sauber abgeschnitten“): Eine an den Schrägen abgeschnittene Wand (auf einem Kniestock oder auf der Dach-Etage) war entlang des Schnitts offen, man sah hinein; jetzt zeigt sich ihr Inneres in ihrer Farbe, sie wirkt bis zur Schräge massiv.
- **„Wie das Hauptdach“ übersteht den JSON-Export** (#621): Der Export ließ es weg, ein wieder eingelesener Flügel saß oben auf dem Haus.

## [4.54.0] - 2026-11-02
### Neu
- **Ein L-förmiges Dach: ein weiteres Dach wie das Hauptdach** (#625, gefragt von LoggieXC81 in der Q&A-Diskussion #621: „if I add a second roof, the Kniestock is not carried over from the main roof“; er fragte, wie beide Dächer auf die gleiche Höhe kommen): „Sitzt auf“ eines weiteren Dachs hat als erste Wahl neu **wie das Hauptdach (gleiche Höhe, auch auf dem Kniestock)**. Hat das Hauptdach eine eigene Größe und liegt ein Teil des Hauses außerhalb, legt **+ Weiteres Dach** so ein Dach gleich über diesen Flügel: dieselbe Form, Neigung und derselbe Überstand wie beim Hauptdach, bis zum First des Hauptdachs, damit sich beide Dächer in einer Kehle treffen, sein First quer dazu. Video „Ein L-förmiges Dach (zweiter Flügel)“ in der Anleitung.
### Repariert
- **Die Wände unter einem weiteren Dach** (#625): Auf einem Kniestock wurden die Wände des Geschosses unter den Schrägen nur am Hauptdach abgeschnitten; unter dem zweiten Flügel eines L-Hauses verschwanden sie ganz. Jetzt schneidet jedes Dach der Dach-Etage die Wände darunter (jedes weitere Dach über seiner eigenen Größe), die Wände unter dem zweiten Flügel enden also an seinen Schrägen: Kniestock an der Traufe, ein Giebel am Ende. Ein Schrank nach Maß dort passt sich dem Dach über seinem Platz an, nicht dem Hauptdach.

## [4.53.0] - 2026-11-02
### Neu
- **Das Backup hat jetzt alles** (der Besitzer, 2026-11-02: „ein Backup sollte ja immer alles sein“): außer den Häusern, Einstellungen, Bildern, 3D-Modellen, der Pinnwand, der Urlaubs-Alarmanlage, den Alarm-Nachrichten, Heizregeln, Abläufen und besonderen Tagen jetzt auch:
  - die Codes der Alarmanlage und des festen Vollbilds, nur so, wie sie gespeichert sind (mit Salz und Hash, ein Fingerabdruck: niemand kann einen Code aus der Datei lesen);
  - mit dem neuen Häkchen **Aufzeichnungen mitsichern** (an): die Tage der Sicherheits-Aufzeichnung mit dem 📜 Protokoll und das 🩺 Protokoll der Heizung; beim Einspielen werden sie nur ergänzt (ein Tag, der hier schon aufgezeichnet ist, bleibt, wie er ist);
  - mit dem neuen Häkchen **CallMeBot-Schlüssel mitsichern** (aus): die Schlüssel für WhatsApp und Telegram (sie stehen lesbar in der Datei, so eine Datei also nicht weitergeben);
  - beide Häkchen gelten für das Herunterladen und für die automatischen Backups; „Prüfen“ sagt auch, wie viele Tage Aufzeichnung und ob die Schlüssel drin sind. Beim Einspielen kommen die Codes und Schlüssel der Datei zurück; eine Datei ohne sie lässt die jetzigen stehen, ein Einspielen nimmt nie einen Code oder Schlüssel weg.
- **28 weitere Videos in der Video-Anleitung, zusammen 74** (der Besitzer, 2026-11-02: „für manche speziellen Sachen … das Programm hat echt viele Funktionen … nicht dass man da was vergisst“): Fragen per Sprache, das Ansicht-Menü, Himmel und Wetter, Warnungen, LED-Ring, Effekte, Türklingel, 🔎 Wird benutzt, das Heiz-Protokoll, besondere Tage, eine neue Szene, einen Grundriss nachzeichnen, Dach und Gauben, Treppen, Grundstück und Garten, Etagen und Keller, Böden und Wände je Raum, die Möbel-Bibliothek, der Schrank-Editor, mehrere Häuser, die Objektliste, die Werkzeugleiste, der Import, die Szenen-Leiste, Fassungen je Person, Wandtablet, Nachricht bei Alarm, Version und Prüfsumme.
- **Alle Funktionen von A bis Z** unten auf der Seite der Anleitung: alle 83 Funktionen des Add-ons, jede mit ▶ zu ihrem Video oder mit dem Grund, warum es keins gibt (`tools/guide/features.py`); ein Test schlägt an, wenn eine Funktion beides nicht hat, und wenn eine neue Version etwas dazubringt, ohne dort eine Zeile.
### Verbessert
- **Video-Anleitung**: das Video „Backup“ zeigt die zwei neuen Häkchen und was in der Datei steht; das Video „Messen“ zeigt jetzt auch, was dem Besitzer darin fehlte („dass man auch damit Wände verschieben kann, wenn man diese anklickt, und Winkel definieren kann“): zwei Wände angeklickt, das Innenmaß eingetippt und die Wand rückt, zwei Wände an einer Ecke auf einen Winkel gedreht. Ab jetzt wird jede Änderung, nicht nur eine neue Funktion, mit der Anleitung verglichen und ihre Videos werden gleich mit geändert (der Besitzer: „dass das dann auch immer geprüft werden soll, ob sich was geändert hat und dann halt auch dort abändert“; eine Regel für Claude in `.claude/CLAUDE.md` und `tools/guide/README.md`, eine Zeile in der Vorlage für Pull Requests).
### Repariert
- **Video-Anleitung am Handy** (#619, Test 141.6, der Besitzer: „links und rechts … abgeschnitten … nicht rauszoomen“): das Fenster eines Videos war breiter als der Bildschirm und links und rechts abgeschnitten; jetzt passt es in die Breite (nur die Seite auf GitHub Pages, nicht das Add-on).

## [4.52.0] - 2026-11-02
### Neu
- **🎬 Video-Anleitung: jede Funktion als kurzes Video, zum Durchsuchen** (der Besitzer, 2026-11-02: „ein Programm …, das mir automatisch jede Funktion in einem kleinen Kurzvideo aufnimmt, so dass man es durchsuchen kann und dann sehen kann, was man alles machen kann, wie eine riesige Anleitung … und ich meine, dass das auch hochwertig sein soll“):
  - 46 kurze Videos in 7 Bereichen (Erste Schritte, Bedienen, Seiten, Plan zeichnen, Seiten gestalten, Einstellungen, Handy und Tablet), jedes mit deutscher und mit englischer Oberfläche;
  - automatisch in der Demo aufgenommen, nach jedem Update (Workflow „Video guide“, `tools/make_guide.py`): Full HD mit 30 Bildern in der Sekunde, ein weicher Mauszeiger mit einem Kreis bei jedem Klick, ⏩ für Wartezeiten, die Handy-Videos in einem Handy;
  - eine Seite zum Durchsuchen neben der Demo (https://burned4aim.github.io/HA-Floorplanner/guide/): die Suche findet Titel, Beschreibungen und jeden Schritt (ein Treffer springt an seine Sekunde), Bereiche, eine kleine Vorschau unter der Maus, Untertitel (an oder aus, Deutsch oder Englisch), die Schritte als Kapitel, Tempo, Link und Herunterladen;
  - im Add-on öffnet der Knopf **🎬 Anleitung** oben (nur für alle, die bearbeiten dürfen) sie in einem Fenster; **📥 Für ohne Internet speichern** lädt die Videos einer Sprache einmal in kleinerer Größe ins Add-on (etwa 20 MB, im Datenordner des Add-ons), danach laufen sie auch ohne Internet; das Add-on selbst wird nicht größer.
### Verbessert
- Neue Module `guide.js` (rein, Unit-Test `tests/guide.test.mjs`, ein neuer CI-Schritt) und `guideui.js` in der Seite, `guide.py` im Add-on (`tests/test_guide.py`); die Videos stehen in `tools/guide/clips_*.py` (`tests/test_make_guide.py` prüft, dass jedes vollständig ist), Browser-Test Teil `65_guide`. Jede neue Funktion bekommt dort ein Video.
- Testprotokoll: neuer Abschnitt 141.

## [4.51.0] - 2026-11-02
### Neu
- **📅 Besondere Tage für eigene Abläufe** (der Besitzer, 2026-11-01: „dass man jetzt zum Beispiel sagen kann, diese Automatisierung soll aber am folgenden Tag … Feiertag … oder einen vordefinierten Tag … anders sein, wie zum Beispiel an Halloween, an Heiligabend soll zum Beispiel der Rollladen nicht ganz hochfahren, obwohl die Rollladensteuerung sagt, dass jeden Tag 7 Uhr etwas gesteuert wird“):
  - **📅 Besondere Tage** auf ▶ Abläufe: eine Liste von Tagen für alle Abläufe: ein Datum jedes Jahr (auch von … bis, auch über Neujahr), ein Tag oder ein paar Tage einmal, ein Tag rund um Ostern, die Feiertage von ganz Deutschland oder eines Bundeslands (alle 16, mit Namen und dem nächsten), oder ein Kalender von Home Assistant (solange er einen Termin hat); fertige mit einem Tipp (Feiertage, Heiligabend, Weihnachten, Silvester, Halloween, Nikolaus, Rosenmontag, Morgen, Urlaub, Eigener Tag, Kalender);
  - ein neuer Baustein **🎉 Besonderer Tag** unter *Nur wenn …*: ein Weg läuft nur an besonderen Tagen oder nur an den anderen Tagen, an jedem davon oder an den angehakten; der Baustein sagt, wann sein Tag das nächste Mal ist;
  - **An besonderen Tagen anders** beim Auslöser eines Wegs: die Tage wählen, und aus dem Weg werden zwei, einer wie bisher für alle anderen Tage und eine Kopie für diese Tage, in der du nur noch änderst, was anders ist (der Rollladen nur auf 50 %, eine andere Uhrzeit);
  - das geht für Abläufe, die das Add-on ausführt, und für Abläufe, die Automationen in Home Assistant sind (eine Vorlagen-Bedingung mit den Daten der nächsten zehn Jahre; neu geschrieben, wenn der Ablauf oder die Tage gespeichert werden); die Tage sind im Backup.
- **Feste Stufen auf der Rollladen-Karte** (der Besitzer, 2026-11-01: „bei der Rollladensteuerungskarte in diesem Dashboard hätte ich gern auch so eine Voreinstellung mit 50 %, 75 %, 100 % und 0 % zusätzlich zu dem Hoch- und Runterfahren“): die eigene Karte 🪟 *Rollladen* hat unter ▲ ■ ▼ die Knöpfe 0 % · 50 % · 75 % · 100 % (der, auf dem er steht, ist markiert); in den Einstellungen der Karte lassen sich unter *Feste Stufen* bis zu sechs von 0 … 100 % wählen. Das Fenster einer Knopf-Karte für einen Rollladen hat sie auch.
### Verbessert
- Die Logik der besonderen Tage ist ein eigenes Modul, `specialdays.js` (Seite) und `specialdays.py` (Add-on), mit Unit-Tests, die auch prüfen, dass beide an 800 Tagen und für jedes Bundesland dasselbe sagen (`tests/specialdays.test.mjs`, ein neuer CI-Schritt, `tests/test_specialdays.py`); das Fenster ist `specialdaysui.js`, die festen Stufen `coverrow.js`. `tools/ha_check.py` lässt ein echtes Home Assistant die Bedingung an 800 Tagen ausrechnen.
- Testprotokoll: neuer Abschnitt 140.

## [4.50.1] - 2026-10-31
### Neu
- **Ein Fensterflügel kann „Fest (öffnet nicht)“ sein** (die überarbeitete Fassung von #606 von @aixmoyu, kurz vor dem Merge von 4.50.0 hochgeladen; der Besitzer: „Ja, als 4.50.1“): bei mehreren Flügeln bietet das Feld „Fenster öffnet“ jedes Flügels auch *Fest*; so ein Flügel hat kein eigenes Kontaktfeld und geht nie auf (z. B. die Mitte eines Dreifachfensters).
### Verbessert
- **Ein Flügel ohne eigenen Kontakt folgt wieder dem Hauptkontakt des Fensters**, wie vor 4.50.0 (in 4.50.0 blieb er zu); einen festen Flügel stellt man jetzt ausdrücklich mit *Fest* ein. Ältere Fenster verhalten sich wie vor 4.50.0.
- Die Karte eines Rollladens heißt wieder „Rollladen“; nur die Karte eines Vorhangs heißt „Vorhang / Rollladen“.
- Der 2D-Plan zeigt bei jedem Vorhang ⇔ (der Plan lässt sich drehen, ← / → würde dort oft in die falsche Richtung zeigen); die Beschriftung in 3D nennt weiter die Seite.
- Das Raum-Fenster zeigt bei einem fahrenden Vorhang „Öffnet“ / „Schließt“, und der Hinweis zum Vorhang im Seitenfenster steht nur bei einem Vorhang.
- Der Import als JSON warnt bei falschen Werten von `shutterStyle`, `panes`, `hinge` und `paneHinges`, statt sie still wegzulassen, nimmt `4.0` als vier Flügel und lässt den Kontakt eines festen Flügels und Kontakte von Flügeln weg, die ein Fenster nicht hat.
- Mehr Unit-Tests (die Knöpfe der Karte, feste Flügel, der 3D-Aufbau von Vorhängen und Flügeln, der Import); der Browser-Test Teil 03 prüft „Fest“ und den Hauptkontakt.
- Testprotokoll: neuer Abschnitt 139, 138.5 folgt 4.50.1.

## [4.50.0] - 2026-10-31
### Neu
- **🪟 Vorhänge, die zur Seite aufgehen, und jeder Fensterflügel für sich** (#606 von @aixmoyu; der Besitzer: „Schau dir mal #606 an“, dann „Ich übernehme ihn“):
  - die Abdeckung eines Fensters kann jetzt ein Rollladen sein (wie bisher), ein Vorhang, der nach links oder nach rechts aufgezogen wird, oder ein Vorhang, der in der Mitte aufgeht (Feld **„Vorhangart“** unter dem Haken **„Vorhang / Rollladen“**); eine Cover-Entität steuert ihn wie bisher (100 % = offen);
  - in 3D hängt der Stoff innen im Raum an einer Stange und schiebt sich zu seiner Seite oder zu beiden Seiten zusammen; die Beschriftung über dem Fenster, der 2D-Plan und die Geräteliste zeigen ← / → / ⇔ statt ↕;
  - die Knöpfe der Live-Karte sagen, wohin er auf- und zugeht („Nach links aufziehen“ / „Nach rechts schließen“, „Mittig nach beiden Seiten“ / „Zur Mitte schließen“), mit gezeichneten Pfeilen; während er fährt, steht dort „Öffnet“ / „Schließt“;
  - ein Fenster kann **1 bis 8 Flügel** haben (Feld **„Anzahl Flügel“**) und **jeder Flügel seinen eigenen Anschlag**: unten (oben kippt nach innen, wie bisher), oben, links oder rechts (er dreht sich wie eine Tür nach innen); bei mehreren Flügeln gibt es ein Feld je Flügel; jeder Flügel kann einen eigenen Kontakt haben (jetzt bis zu 8), und das Raum-Fenster zeigt alle;
  - Import und Export als JSON und das Schema kennen `shutterStyle`, `panes`, `hinge` und `paneHinges`.
### Verbessert
- Die Flügel eines Fensters kippen jetzt immer in den Raum hinein; bisher konnte ein Fenster ohne Rollladen nach außen kippen, je nachdem, in welche Richtung seine Wand gezeichnet war.
- Haben manche Flügel eines Fensters einen eigenen Kontakt, bleibt ein Flügel ohne Kontakt zu (so entsteht ein fester Flügel); bisher folgte er dem Hauptkontakt des Fensters. Fenster ohne Kontakte je Flügel gehen wie bisher.
- Die Logik der Flügel ist ein eigenes Modul, `windowpanes.js`, mit einem Unit-Test (`tests/windowpanes.test.mjs`, ein neuer CI-Schritt); der Browser-Test prüft die neuen Felder (Teil 03).
- Testprotokoll: neuer Abschnitt 138.

## [4.49.0] - 2026-10-30
### Neu
- **3D Floorplan unter der Adresse von Home Assistant für Home Assistant Container, ohne zweite Anmeldung** (#601 von @aixmoyu; der Besitzer: „check das mal ob wir das mergen können“, dann „übernehme es“). Eine freiwillige Integration für Home Assistant in `container/custom_components/floorplan3d/` (nach `config/custom_components/` kopieren, einmal neu starten, unter Einstellungen → Geräte & Dienste „3D Floorplan (Container)“ hinzufügen):
  - der Container erscheint unter `http://<Home Assistant>:8123/floorplan/` (auch sein Live-Kanal, Hoch- und Herunterladen bis 200 MB), unter jeder Adresse, unter der Home Assistant erreichbar ist, und auf demselben Ursprung wie das Dashboard;
  - sie meldet den Browser mit dem Benutzer an, der in Home Assistant angemeldet ist: die eigene Anmeldung des Containers läuft auf dem Server, der Schlüssel von Home Assistant im Browser geht nie an den Container, nur die eigenen Cookies des Containers gehen hin und her;
  - eine eigene Dashboard-Karte `custom:floorplan3d-container-card` mit den Optionen von `custom:floorplan3d-card` und einem Editor (Englisch, Deutsch, Chinesisch), von der Integration selbst geladen;
  - eine zweite Sperre neben der Anmeldung des Containers: ohne sein Sitzungs-Cookie geht nichts weiter (ein Container ohne `HA_TOKEN` ist über Home Assistant nicht offen);
  - Anleitung in `container/custom_components/floorplan3d/README.md` und `container/README.md`; ihre Tests sind `tests/test_container_dashboard.py`, `tests/test_floorplan3d_setup.py` und `tests/containercard.test.mjs` (ein neuer CI-Schritt).

## [4.48.0] - 2026-10-30
### Neu
- **▦ „Frei anordnen“: die Karten einer Seite dort, wo du sie willst** (der Besitzer mit einem Bild von 🔘 Knöpfe beim Bearbeiten: „das man die karte platzieren kann wo man will … ein unsichtbares gitter im hintergrund … wo den abstand und das einrasten gewährt … wenn ich will das eine karte unten rechts ist“; seine Wahl nach zwei Beispielbildern, `docs/ideen-4.48/`). Bisher flossen die Karten einer Seite von oben links und schlossen jede Lücke; jetzt kann eine Seite sie auf ein unsichtbares Gitter mit 12 Spalten setzen:
  - je Seite einschaltbar (auch je Fassung einer Seite) beim Bearbeiten mit **„▦ Frei anordnen“** in der Leiste oben; die Karten fangen dort an, wo sie gerade stehen, nichts springt; die anderen Seiten bleiben, wie sie sind;
  - **⠿ zieht eine Karte an jeden Platz des Gitters**, auch weit unten rechts; beim Ziehen zeigt ein blaues Feld, wo sie einrastet; Lücken bleiben frei, nichts rückt von selbst nach oben;
  - auf eine andere Karte gezogen, **rutscht diese nach unten**, nur so weit wie nötig (und die darunter, wenn nötig);
  - **die Ecke ↘ macht eine Karte breiter, schmaler, höher oder niedriger**, in Schritten des Gitters; ist eine Karte niedriger als ihr Inhalt, scrollt man darin; ein Knopf füllt seinen Platz;
  - beim Bearbeiten zeigt sich das Gitter als blasse Felder (mit ein paar leeren Reihen unter den Karten, um eine tiefer zu setzen), sonst ist es unsichtbar;
  - **am Handy** stehen die Karten untereinander, von oben links nach unten rechts (verschoben wird am iPad oder PC);
  - ausgeschaltet rücken die Karten wieder zusammen wie vorher; die Plätze bleiben gespeichert und kommen beim Einschalten zurück; „↺ Wie am Anfang“ vergisst sie;
  - eine Seite mit Abschnitten zeigt keine Abschnitte, solange sie frei angeordnet ist („＋ Abschnitt“ ist dann weg), ausgeschaltet kommen sie zurück.
### Verbessert
- Testprotokoll: neuer Abschnitt 137.

## [4.47.0] - 2026-10-30
### Neu
- **🎚️ Mehrere Lampen in einem Balken der Karte „Lichtsteuerung“** (der Besitzer mit einem Bild von „Karte „Lichtsteuerung“ einstellen“: „ich kann nicht pro Karte mehrere Lampen hinzufügen … pro Kachel einfach mehrere Lampen verknüpfen“). Bisher war ein Balken eine Lampe, eine Lichtgruppe von Home Assistant oder ein Schalter; jetzt kann ein Balken bis zu 16 eigene Lampen haben, wie eine Gruppe, die man in der Karte macht (ohne Gruppe in Home Assistant oder Zigbee2MQTT):
  - in „Karte einstellen“ hat jeder Balken **„＋ Lampe dazu“**: eine Suche nur für diesen Balken, ein Tipp auf eine Lampe nimmt sie dazu, die Suche bleibt für die nächste offen („Fertig“ schließt sie); die Lampen eines Balkens stehen unter seinem Namen, jede mit ✕; der Balken behält seinen eigenen Namen und sein Symbol (ohne Namen: die erste Lampe „+2“);
  - auf der Karte ist der Balken an, wenn eine seiner Lampen an ist, so weit gefüllt, wie sie im Schnitt hell sind (wie eine Gruppe von Home Assistant), in der Farbe der ersten, die an ist;
  - ein Tipp oder der Schalter schaltet alle seine Lampen (aus: die, die an sind), ziehen schickt die neue Helligkeit an jede seiner Lampen (eine Lampe, die nur schaltet, und ein Schalter gehen an), eine Lampe, die nicht verfügbar ist, bleibt außen vor;
  - ▸ (und gedrückt halten) klappt den Balken zu seinen Lampen auf, jede mit eigenem Balken; „Alle aus“ schaltet jede Lampe aus, die an ist;
  - eine Lampe darf auch in mehreren Balken sein (z. B. „Wohnzimmer“ mit allen dreien und „Stehlampe“ allein).
### Verbessert
- Der Teil von „Karte einstellen“ für die Lichtkarte ist eine eigene Datei (`lightcardedit.js`, aus `lightcardui.js`).
- Die Demo hat auf den Lichtkarten einen Balken „Voute“ mit zwei Lampen.
- Testprotokoll: neuer Abschnitt 136.

## [4.46.0] - 2026-10-29
### Neu
- **简体中文: Chinesisch (vereinfacht) als achte Sprache** (#587, danke an @aixmoyu, der alle Texte des Add-ons und der Einstellungsseite in Home Assistant übersetzt hat): ⚙ → *Sprache* → *简体中文*, oder *Auto* auf einem Gerät, dessen Browser auf Chinesisch steht. Der Beitrag stammte von Version 4.42.0; die 83 Texte, die seitdem dazukamen (▶ Abläufe nach Räumen, die Zeile „👁 Ausgeblendet“, die Szenen-Leiste und die Lichtkarte aus 4.45.0), sind auch übersetzt, und `tools/add_i18n.py` verlangt jetzt bei jedem neuen Text auch Chinesisch, damit es vollständig bleibt. Die Sprachsuche versteht noch kein Chinesisch (mit Chinesisch nimmt sie die deutschen Wörter).
### Verbessert
- Testprotokoll: neuer Abschnitt 135.

## [4.45.0] - 2026-10-29
### Neu
- **🎬 Eine Szenen-Leiste über der Reiter-Leiste** (#597, der Besitzer mit einem Bild von ☀ Heute auf seinem iPad: „über dieser Leiste, die wir da unten haben, … Szenen reinmachen, die man auch, wenn es mehrere Szenen sind, … scrollen kann, von links nach rechts … dass man das direkt auch pro Dashboard theoretisch verknüpfen kann“). Direkt über den Reitern (🏠 Haus, ☀ Heute, ⚡ Energie …) eine Reihe Kacheln mit Symbol und Namen, z. B. „🛋 Wohnzimmer an“:
  - ein Tipp startet die Szene (`scene.turn_on`) oder das Skript (`script.turn_on`), die Kachel zeigt kurz ✓, über der Leiste ein Hinweis, wenn es nicht geklappt hat; gedrückt halten öffnet das Fenster von Home Assistant dazu (außerhalb von Home Assistant das Fenster des Add-ons);
  - die zuletzt ausgelöste Szene hat einen kleinen Punkt (der Zustand einer Szene in Home Assistant ist die Zeit, zu der sie zuletzt lief, ein Skript hat seinen letzten Lauf);
  - mehr Kacheln als Platz: mit dem Finger seitwärts wischen oder mit dem Mausrad scrollen, sie bleibt an einer Kachel stehen, kein Scrollbalken, die abgeschnittene Seite läuft blass aus; auf dem iPad (hoch und quer) und auf dem Handy;
  - die Seite endet über ihr, nichts wird verdeckt; keine Szenen für eine Seite: gar keine Leiste;
  - eingestellt beim Bearbeiten (✎ Bearbeiten, dann „🎬 Szenen-Leiste“ in der Leiste oben oder die Kachel ✎ am Ende der Szenen-Leiste): „Szenen-Leiste anzeigen“ an oder aus, **eine Liste für alle Seiten** und **je Seite** (auch je Fassung einer Seite, #507, z. B. „☀ Heute · 🧒 Kinder“) „Wie alle Seiten“, „Eigene Szenen“ oder „Keine Leiste“; Szenen und Skripte kommen über eine Suche dazu, jede Kachel bekommt ihren eigenen Namen, ihr Symbol und ihre Farbe, die Reihenfolge wird mit ⠿ gezogen, ✕ entfernt eine. Gespeichert in den Einstellungen (`sceneBar`, `boards.clean_scene_bar`); ohne sie bleibt alles wie bisher.
- **🎚️ Eine neue Karte „Lichtsteuerung“** (#597, der Besitzer: „diese Lichtkarte … mit diesem Schieberegler von links und rechts diesen Ausknopf, dass man da Gruppen oder auch nur einzelne Lampen hinzufügen kann“; sein Bild: die slider-button-card „Light Control“). Ein breiter Balken je Lampe, Lichtgruppe (von Home Assistant oder Zigbee2MQTT) oder Schalter:
  - so weit gefüllt, wie die Lampe hell ist, in ihrer Farbe (ein Weißton als Warm- oder Kaltweiß, sonst ein warmes Gelb); links Symbol, Name und „75 %“, „Aus“ oder „Nicht verfügbar“, rechts ein Schalter;
  - den Balken seitwärts ziehen stellt die Helligkeit: die Zahl folgt sofort dem Finger, der Befehl geht erst beim Loslassen raus (das Zigbee-Netz wird nicht überflutet); hoch und runter scrollt die Seite wie immer;
  - kurz tippen schaltet an oder aus, gedrückt halten öffnet das Fenster von Home Assistant; eine Lampe, die nicht dimmen kann, und ein Schalter schalten nur, eine nicht verfügbare Lampe ist grau und nimmt keinen Tipp;
  - eine Lichtgruppe von Home Assistant klappt mit ▸ ihre Lampen auf, jede mit eigenem Balken (eine Zigbee2MQTT-Gruppe sagt Home Assistant ihre Lampen nicht: sie bleibt ein Balken);
  - in „Karte einstellen“: der Titel, die Lampen aus einer Suche (jede mit eigenem Namen und Symbol, ⠿ zum Ziehen, ✕ zum Entfernen), „Alle aus“ oben in der Karte, Gruppen zum Aufklappen und **„Als Karte auf der Seite“ oder „Als Fenster (Popup)“**: als Fenster öffnet sich die Karte über **„💡 n Lichter an“** in „Im Haus“ auf ☀ Heute (ein Haken) oder über eine Knopf-Karte mit dem neuen Tippen **„🎚️ Lichtsteuerung“**; beim Bearbeiten steht sie mit dem Schild „↗ Fenster“ auf der Seite.
  - Das Add-on sagt der Seite jetzt auch, welche Lampen eine Lichtgruppe von Home Assistant hat und ob eine Lampe dimmen kann (`slim_state`: `members`, `dim`).
### Verbessert
- Die Demo hat die Szenen-Leiste, die Lichtkarte auf der Seite 🔘 Knöpfe, das Fenster hinter „💡 n Lichter an“ und den Knopf „Alle Lichter“; ihre Szenen sagen, wann sie zuletzt liefen.
- Testprotokoll: neuer Abschnitt 134.

## [4.44.0] - 2026-10-29
### Verbessert
- **✎ Bearbeiten: eine ausgeblendete Karte ist wirklich weg, die Zeile „👁 Ausgeblendet“ holt sie zurück** (#595, der Besitzer mit einem Bild von ☀ Heute in seiner Fassung „Eltern“: „wenn ich eine Karte ausblende, dass sie dann auch für mich wirklich weg ist und ich dann einfach sozusagen irgendwo eine Liste habe mit ausgeblendeten Elementen und dann wieder anhaken kann … weil sonst wird es echt schwierig, die richtig anzuordnen“). Bisher blieb eine mit 👁 ausgeblendete Karte beim Bearbeiten an ihrem Platz, blass und mit dem Schild „ausgeblendet“; die Seite sah beim Bearbeiten also anders aus als danach. Jetzt:
  - 👁 nimmt die Karte auch beim Bearbeiten von der Seite: was man anordnet, sieht man hinterher genau so;
  - unter der Leiste zum Bearbeiten (und der lila Leiste der Fassungen) steht die Zeile **„👁 Ausgeblendet“** mit jeder ausgeblendeten Karte der Seite beim Namen, jede mit einem Kästchen (☐ Termine, ☐ Wer ist da, auf 🌡 Klima der Name des Raums …); ein Tipp zeigt sie wieder an ihrem alten Platz, **„Alle zeigen“** zeigt alle; ohne ausgeblendete Karten sagt die Zeile, wie man eine ausblendet;
  - das geht in jeder Fassung einer Seite (#507): jede Fassung hat ihre eigenen ausgeblendeten Karten und ihre eigene Zeile;
  - wer die anderen Karten verschiebt, nimmt einer ausgeblendeten Karte ihren Platz in der Reihenfolge und in ihrem Abschnitt nicht weg; sie kommt dort wieder, wo sie war.
- Testprotokoll: neuer Abschnitt 133.

## [4.43.1] - 2026-10-29
### Repariert
- **🌡 Raumfühler: ein Wert, den das Thermostat nicht übernommen hat, ist kein „neuer Wunsch“ mehr** (#592, der Besitzer mit einem Bild seines WZFL: „Ich glaube da ist noch immer was nicht so ganz richtig oder?“: die Karte sagte „🔥 Zu warm · Thermostat 12°“, aber gewünscht waren 27°, das Thermostat stand auf 29,5° und heizte). Ein Heizkörper-Thermostat verliert ab und zu einen Wert, den das Add-on schickt; es zeigt dann einfach weiter seinen alten. Mit „↕ Wunsch verschieben“ hat das Add-on so einen alten Wert für einen Wunsch von jemand anderem gehalten, 3 Minuten nach dem Schicken, sobald er älter als 30 Minuten war. In seinem Bericht der Nacht: Zu warm wollte 12°, das Thermostat behielt eine halbe Stunde seine 24,5°, dann wurden die 24,5° und später 27° der Wunsch, und der Raum wurde auf 26° geheizt; in der Nacht ging der Wunsch Schritt für Schritt von 12° auf 8° (WZFL) und auf 19,5° (TOI); am Morgen wurde aus Komfort 24° vom Heizplan ein Wunsch von 8,5° („✋ Von Hand gedreht“). Jetzt:
  - nur ein Wert, der sich ändert, ist der Wunsch von jemandem; einer, der bleibt, wird nach 3 Minuten noch einmal geschickt, höchstens 5 Mal, dann wie bisher alle 10 Minuten (🩺 Protokoll: „noch einmal: das Thermostat hatte es nicht übernommen“);
  - ein Thermostat, das aus ist, gerade eingeschaltet wurde oder sich nach einer Weile wieder meldet, zeigt einen Wert, den es sich gemerkt hat: kein Wunsch, wieder der Wert des Add-ons;
  - was die Heiz-Regeln einem Thermostat mit Raumfühler schicken, ist sein Wunsch, auch wenn das Add-on es zum ersten Mal sieht (sein TOI um 23:18, wieder da, nachdem es sich nicht gemeldet hatte: die 12° der Regel gingen direkt ans Thermostat, dann wurden seine eigenen 22° der Wunsch);
  - „↕ neuer Wunsch“ steht im 🩺 Protokoll einmal, nicht alle 15 Sekunden.
- **🔥 Zu warm merkt, wenn von Hand gedreht wird** (#592): höher gedreht, während der Raum noch zu warm war, heizte das Thermostat weiter, die Karte sagte weiter „Thermostat 12°“, und Zu warm hörte nie auf. Jetzt geht es nach der Zeit von „📅 Von Hand gedreht: zurück nach“ (bei ihm 5 Minuten) wieder runter, wie beim Heizplan; die Karte des Raums sagt „✋ von Hand gedreht, ab 11:05 wieder 12°“, die Karte 🔥 Zu warm in 📋 Heiz-Regeln sagt, wie es eingestellt ist. Mit „erst beim nächsten Abschnitt“ bleibt es, wie gedreht. Sein WZFL geht 5 Minuten nach dem Update von selbst wieder auf 12°.
### Verbessert
- **Die zufälligen Tage der Heizung auch mit Raumfühler** (`tests/test_heatorder.py`): 300 weitere Tage mit einem Thermostat, dessen Wert sein Raumfühler verschiebt, das am Heizkörper bis 3° zu warm misst und bis 60 % der geschickten Werte verliert; ein Wunsch, den niemand gestellt hat, zählt als Fehler. 4.43.0 ging an 211 dieser 300 Tage schief, jetzt an keinem. Auch die zufälligen Tage von 4.42.1 prüfen jetzt mehr: sie haben ein Thermostat nach jedem Blick mit sich selbst verglichen und darum jedes Ende einer Drehung von Hand übersehen (im Test geht jetzt keiner schief; in 2500 weiteren Tagen 4, alle sehr selten: die Sommerpause eines Thermostats, das nicht aus geht, mit offenem Fenster und von Hand gedreht, oder ein Thermostat, das für jede Meldung 2 bis 10 Minuten braucht).
- Testprotokoll: neuer Abschnitt 132.

## [4.43.0] - 2026-10-29
### Neu
- **▶ Abläufe nach Räumen, zum Auf- und Zuklappen** (#590, der Besitzer: „ich hätte gerne hier eine gruppierung nach räumen in HA das man das direkt sieht ein und aus klappen kann … das würde das übersichtlicher machen und wenn man viele hat das das nicht so viel auf einmal ist“; seine Wahl aus den Beispielbildern in `docs/ideen-4.43/`: alle vier Listen, jedes in jedem Raum, den es benutzt, am Anfang alle zu, beide Ansichten zum Umschalten, was keinen Raum hat, offen oben, „alle auf- / zuklappen“). Mit Bereichen in Home Assistant hat die Seite ▶ Abläufe oben **„☰ Nach Listen / 🏠 Nach Räumen“** (dieses Gerät merkt sich die Wahl):
  - **Nach Listen:** die großen Knöpfe, die eigenen Abläufe, die Automationen von Home Assistant und die Szenen bleiben, wo sie sind; in jeder Liste die Räume (die Bereiche von Home Assistant) als Zeilen mit Symbol, Anzahl und den Namen, zugeklappt. Ein Tipp klappt einen Raum auf, ein zweiter wieder zu; über jeder Liste „▾ Alle aufklappen“ / „▸ Alle zuklappen“. Die großen Knöpfe mit Raum kommen in die neue Karte „▶️ Knöpfe nach Räumen“.
  - **Nach Räumen:** eine Karte „🏠 Nach Räumen“ mit allen Räumen; ein aufgeklappter Raum zeigt seine Knöpfe, eigenen Abläufe, Automationen und Szenen zusammen, oben „＋ Neuer Ablauf“, „📋 Aus Vorlage“ und „＋ Neue Szene“.
  - Der Raum eines Dings: sein eigener Bereich in Home Assistant (eine Automation oder Szene kann einen haben), sonst jeder Bereich der Geräte, die es benutzt; eine Automation mit Lampen im Wohnzimmer und im Büro steht also in beiden. Was keinen Raum hat, bleibt wie bisher offen oben („Ich gehe“ und „Gute Nacht“ auch). Wird die Seite neu geladen, sind die Räume wieder zu. Ohne Bereiche in Home Assistant bleibt die Seite, wie sie war.
### Verbessert
- Testprotokoll: neuer Abschnitt 131.

## [4.42.1] - 2026-10-29
### Repariert
- **Die Heiz-Regeln halten ihre Reihenfolge auch mit einem Thermostat, das spät meldet** (#588, der Besitzer: „die Reihenfolge der heizungsteureung muss stabiler sein und auch so das es da keine fehler gibt“). Ein langsames Heizkörper-Thermostat zeigt noch ein paar Minuten den alten Modus oder die alte Temperatur, nachdem das Add-on ihm eine neue geschickt hat; die Regeln haben nach dem entschieden, was es noch zeigte. Jetzt entscheiden sie nach dem, wie es sein wird, wenn es gemeldet hat (was Home Assistant zeigt, plus was das Add-on geschickt hat und noch unterwegs ist). Damit repariert:
  - Fenster zu, bevor das Thermostat „aus“ gemeldet hat: die Heizung blieb aus;
  - ein Boost, der endet (oder weggetippt wird), bevor seine 24° gemeldet sind: die 24° blieben;
  - ein Boost oder ein offenes Fenster, während „heizen“ vom Heizplan noch unterwegs war: danach ging das Thermostat wieder auf aus;
  - eine von Hand gedrehte Temperatur kam nach einem offenen Fenster oder einem Boost wieder, obwohl sich die Stufe inzwischen geändert hatte (keiner zu Hause und zurück): jetzt kommt die Stufe, die gerade gilt;
  - von Hand gedreht, während der Raum zu warm war, und genau dann begann ein Block des Heizplans: der Block ging verloren;
  - gedreht, während es zu warm war, dann keiner zu Hause und ein offenes Fenster: danach blieb die Heizung aus (nichts gemerkt, wohin zurück);
  - eine Temperatur, die mit „heizen“ geschickt wurde, wurde nach 3 Minuten aufgegeben, solange das Thermostat noch „aus“ zeigte;
  - ein älterer Befehl, den das Thermostat meldete, während der neueste noch unterwegs war (es meldet sie der Reihe nach), galt als „von Hand gedreht“, und der neueste ging verloren.
### Verbessert
- **Eine Liste entscheidet, wer Vorrang hat** (`heatrules.ORDER`): 🪟 Fenster offen → 🚀 Boost → 🔥 Zu warm → ✈️ Urlaub → ☀️ Sommerpause → 🚶 Keiner zu Hause → 📅 Heizplan → 🌙 Nachtabsenkung. Das Add-on geht nur nach dieser Liste, und ein Test prüft, dass „Wer hat Vorrang?“ in 📋 Heiz-Regeln dasselbe sagt.
- **Tausende zufällige Tage als Test** (`tests/test_heatorder.py`, läuft bei jeder Änderung mit): Fenster auf und zu, Boost, zu warm, Heizplan, keiner zu Hause, der Urlaubs-Alarm, die Sommerpause, von Hand gedreht, Thermostate, die nach Sekunden oder bis zu 10 Minuten melden; jedes Mal wird geprüft, dass die richtige Regel gewinnt, das Thermostat so steht, wie diese Regel es will, nie ohne Grund aus bleibt und nichts hin und her geht. Vor der Reparatur gingen 87 bis 208 von 800 solchen Tagen schief; jetzt im Test keiner, und in 9000 weiteren Tagen nur 2, beide mit Thermostaten, die für jede Meldung 2 bis 10 Minuten brauchen (dann schickt die Fenster-Regel nach 3 Minuten trotzdem noch einmal „aus“).
- Testprotokoll: neuer Abschnitt 130.

## [4.42.0] - 2026-10-28
### Neu
- **🔥 Zu warm: ein zu warmer Raum bekommt die Heizung runtergedreht** (#585, der Besitzer: „wenn es zu warm ist das dann die heizung runter geht ka so 5 grad das es nicht die ganze zeit heizt wenn die temperatur im raum an ist“; seine Wahl: 5° unter den Wunsch, ab 1° zu warm, eine eigene Karte, auf den Vorrang der Karten achten). 🌡 Klima → 📋 Heiz-Regeln hat nach der Fenster-Regel die neue Karte **🔥 Zu warm → Heizung runter**: Ist der Raum um „wenn der Raum wärmer ist um“ (ohne Einstellung 1°, 0,5° bis 5°) wärmer als gewünscht, stellt das Add-on das Thermostat um „Thermostat tiefer um“ tiefer (ohne Einstellung 5°, 1° bis 15°), damit sein Ventil zugeht; hat der Raum wieder den Wunsch, bekommt das Thermostat wieder den Wunsch. Gemessen wird mit dem 🌡 Raumfühler des Thermostats, sonst mit dem Thermostat selbst (meldet sich ein Fühler kurz nicht, bleibt es tiefer). Der Wunsch ist, was die Heiz-Regeln gerade wollen (Heizplan, Nacht, Keiner zu Hause, Urlaub), sonst die eigene Soll-Temperatur des Thermostats; schaltet der Heizplan inzwischen um, zählt der neue Wunsch. Räume lassen sich wie bei der Fenster-Regel ausnehmen. Die Raum-Karte sagt „🔥 Zu warm (18,4° im Raum) · Thermostat 12°, bis wieder 17°“; 🩺 Protokoll zeigt die Einstellung und jedes Mal, wenn es anfängt und aufhört. Geht auch mit „↕ Wunsch verschieben“ des Raumfühlers (der tiefere Wunsch wird mit verschoben).
- **„Wer hat Vorrang?“** oben in 📋 Heiz-Regeln (der Besitzer: „beachte die Prio von den ganzen Karten das die sich nicht gegenseitig überschreiben“): 🪟 Fenster offen → 🚀 Boost → 🔥 Zu warm → ✈️ Urlaub → ☀️ Sommerpause → 🚶 Keiner zu Hause → 📅 Heizplan → 🌙 Nachtabsenkung; endet eine Regel, kommt zurück, was vorher galt; ein Thermostat, das von Hand gedreht wird, während es tiefer steht, bleibt so, wie es gedreht wurde.
### Verbessert
- Testprotokoll: neuer Abschnitt 129.

## [4.41.0] - 2026-10-28
### Neu
- **🚪 Eine Tür zwischen zwei Räumen kann für die Heizung zählen** (#583, der Besitzer: „wen zwei räume anneinander sind wie wird dann die tür zugeordnet weil evtl soll sie auch für das andere zimmer zählen und das andere ist ein gang … warum geht das addon nicht richtig wenn türen und so aufgehen“; seine Wahl: ein Schalter je Tür). Bisher zählte die Fenster-Regel (🪟 Fenster offen) nur Fenster und Türen nach draußen; eine Tür zwischen zwei Räumen (das Bad zum Gang) hat die Heizung nie pausiert. Bearbeiten → eine Tür mit Kontakt antippen: der neue Haken **„Zählt für die Heizung“**. Damit pausiert die Tür, wenn sie länger offen ist als die Minuten der Fenster-Regel, die Heizung beider Räume daneben, wie ein offenes Fenster (ein Raum ohne Thermostat, wie ein Gang, hat nichts zu pausieren). Das Add-on liest die Räume neu, sobald der Plan gespeichert ist, nicht erst eine Minute später. 🩺 Protokoll zeigt so eine Tür als „Tür (zählt: an der Tür eingestellt)“, eine ohne Haken als „zählt nicht: Tür zwischen zwei Räumen (soll sie zählen: an der Tür „Zählt für die Heizung“ einschalten)“; die Karte der Fenster-Regel sagt es auch.
### Repariert
- **Kein „✋ Von Hand gedreht“, wenn ein eingeschaltetes Thermostat eine eigene Temperatur nimmt** (#583, sein Bad: der Heizplan schaltete es von aus auf heizen mit 17°, es kam mit seinen gespeicherten 24°). Schaltet das Add-on ein Thermostat ein und schickt eine Temperatur mit, und das Thermostat meldet danach eine andere, schickt das Add-on seine Temperatur noch einmal, statt die andere für „von Hand gedreht“ zu halten.
### Verbessert
- Testprotokoll: neuer Abschnitt 128.

## [4.40.0] - 2026-10-28
### Neu
- **📜 Protokoll: ein eigener Reiter mit allem, was mit den Geräten der Pläne passiert** (#581, der Besitzer: „eine eigene Seite, wo alles quasi passiert, … wo man dann auch sozusagen exportieren kann für eine Fehleranalyse … dass man dann alle Geräte drin hat, die in den Plänen verwendet werden“; seine Wahl aus den Beispielbildern in `docs/ideen-4.40/`: Bild 2 und 3, nur für Admins, Export als Text, .txt und .csv, so lange behalten wie 🛡 Sicherheit). Der neue Reiter **📜 Protokoll** (nur für wer bearbeiten darf):
  - Jede Änderung eines Geräts in den Plänen (an / aus, offen / zu, Helligkeit, Stellung, Soll-Temperatur, meldet sich nicht), jeweils mit **wer es war**: 🤖 das Add-on (welche Heiz-Regel, welcher Ablauf, welche Szene, welcher Benutzer auf welcher Seite, der Raumfühler, der Garten, der Urlaubs-Alarm, und wie viele Sekunden nach seinem Befehl), ⚙️ eine Automation oder ein Skript von Home Assistant (mit Namen), 👤 eine Person in Home Assistant, ✋ am Gerät selbst (oder seine Fernbedienung oder Integration), 📶 ein Sensor, 📍 die Handy-App oder der Router.
  - Jeder **Befehl des Add-ons** mit der Antwort, ob Home Assistant ihn angenommen hat (und warum nicht), Geräte, die sich nicht mehr melden, und eine **unterbrochene Verbindung**.
  - Filter: der Tag (heute, gestern, die Tage davor, die letzten 7 Tage), die Art (Licht, Fenster & Türen, Heizung, Rollläden, Steckdosen, Befehle, Fehler & offline), wer, der Raum, eine Suche; oben die Zahlen (Änderungen, Geräte, Befehle, Fehler).
  - Ein Tipp auf eine Zeile zeigt **den Tag dieses Geräts** daneben: jetzt, seine Änderungen und Befehle, ein Balken über den Tag (an / aus), seine letzten Ereignisse, „📋 Nur dieses Gerät kopieren“ und „🔎 Wird benutzt“.
  - **„📋 Bericht kopieren“** legt das Gezeigte als Text mit den Namen der Entitäten in die Zwischenablage (zum Einfügen in den Chat); **„⬇ Exportieren“**: die letzte Stunde, der Tag oder die letzten 7 Tage; alles Gezeigte, nur die Fehler oder ein Gerät; als Text zum Kopieren, als Datei (.txt) oder als Tabelle (.csv) für Excel.
  - Das Add-on schreibt es in die Dateien der Aufzeichnung von 🛡 Sicherheit (so viele Tage, wie dort eingestellt; ist die Aufzeichnung aus, kommt nichts Neues dazu), neue Adresse `api/log`. Wer es war, kommt aus den Ereignissen `call_service`, `automation_triggered` und `script_started` von Home Assistant und dem Kontext des Zustands (neues `devlog.py`); eine Änderung zählt nur dann zu einem Befehl, wenn sie das ist, was der Befehl wollte (ein Licht, das gleich nach dem Einschalten durch das Add-on am Schalter ausgeht, war nicht das Add-on). Die Demo zeigt einen ausgedachten Tag.

## [4.39.0] - 2026-10-28
### Neu
- **🩺 Protokoll: Wer steuert was?** (#579, der Besitzer: „Wäre es nicht sinnvoll, noch irgendwo so ein Log … hinzuzufügen, wo man so auch auslesen kann, was gerade wen steuert? Das wäre ja dann noch praktisch für dich, dass du so Fehler … auswerten kannst“). 🌡 Klima hat eine neue Ansicht **🩺 Protokoll**, auch als Knopf an jeder Raum-Karte mit Thermostat (sie öffnet sich dann für diesen Raum):
  - Oben die Verbindung zu Home Assistant und die Einstellungen, die entscheiden (die Fenster-Regel mit ihren Minuten, Türen nach draußen, ausgenommene Räume; der Heizplan mit „von Hand gedreht: zurück nach“), Thermostate in keinem Raum des Plans und Fenster oder Türen mit Kontakt, die an keinem Raum liegen.
  - Jeder Raum, wie das Add-on ihn sieht: wer gerade steuert, seine Thermostate (Betrieb, Soll, was sie messen, der Raumfühler, wer sie zuletzt geändert hat), seine Fenster und Türen mit Zustand und ob die Fenster-Regel sie zählt; wenn nicht, warum (eine Tür zwischen zwei Räumen, die Regel ist aus, „Türen nach draußen“ ist aus, der Raum ist ausgenommen, kein Thermostat im Raum).
  - Das Protokoll, neueste zuerst, mit Filter je Raum: ein Kontakt geht auf, zu oder meldet sich nicht; Betrieb oder Soll eines Thermostats ändert sich und von wem (vom Add-on selbst, mit wie lange nach dem Senden; von einer Automation oder einem Skript; von jemandem in Home Assistant; am Thermostat selbst oder über seine Integration); was die Regeln eines Raums tun; was eine Regel entschieden hat und ob Home Assistant den Befehl angenommen hat; die Befehle des Raumfühlers; Verbindung weg und wieder da; Start des Add-ons.
  - **„📋 Bericht kopieren“** legt alles als Text mit den Namen der Entitäten in die Zwischenablage, zum Einfügen in den Chat; **„⬇ Als Datei“** speichert es mit dem ganzen Protokoll.
  - Das Add-on schreibt das Protokoll selbst, auch ohne offenen Bildschirm: die letzten 500 Einträge in `rules-trace.json` (höchstens einmal in der Minute geschrieben), zu lesen über die neue Adresse `api/rules/trace`. Die Demo zeigt einen ausgedachten Tag.
### Repariert
- **Kein „✋ Von Hand gedreht“ mehr gleich nachdem das Add-on das Thermostat selbst gestellt hat** (#579, der Besitzer: „manchmal … von selbst gedreht, dass es manchmal … einfach er selbst [ist] und er weiß es irgendwie nicht“). Schickte der Heizplan eine neue Temperatur, meldet ein schläfriges Thermostat am Heizkörper sie erst Sekunden oder Minuten später; bis dahin zeigt Home Assistant das alte Soll, und der nächste Blick 15 Sekunden später hielt das für „von Hand gedreht“ („✋ … ab 10:10 wieder Komfort“). Genauso nach dem Schließen des Fensters, wenn das Thermostat auf die kleinste Temperatur gestellt war. Jetzt merkt sich das Add-on, was es geschickt hat: 3 Minuten lang ist das alte Soll kein Drehen von Hand (🩺 Protokoll sagt „⏳ 21° geschickt, das Thermostat hat es noch nicht gemeldet“); ist es nach 3 Minuten noch das alte, schickt es es noch einmal (höchstens 5 Mal). Ein Soll, das keins von beiden ist, gilt wie bisher als von Hand gedreht.
- **Ein Fenster-Kontakt, der sich kurz nicht meldet, beendet die Pause nicht mehr** (#579): startet Home Assistant oder Zigbee2MQTT neu, ist ein Kontakt kurz „nicht verfügbar“ oder „unbekannt“; das zählte als zu, die Heizung ging an und nach den Minuten der Fenster-Regel wieder aus. Ein offenes Fenster, dessen Kontakt sich nicht meldet, gilt jetzt noch 15 Minuten als offen; ein geschlossenes bleibt zu.
### Verbessert
- Testprotokoll: neuer Abschnitt 126.

## [4.38.2] - 2026-10-28
### Repariert
- **Raumfühler „↕ Wunsch verschieben“: der Wunsch steigt nicht mehr von selbst** (#577, der Besitzer: „seitdem … reagiert die Heizungssteuerung irgendwie nicht mehr so, wie sie soll. Der Heizplan überschreibt irgendwie alles, selbst wenn die Fenster aufgehen“; sein Bild: Soll 29,5°, „↕ am Thermostat 30°“, „✋ Von Hand gedreht · ab 17:23 wieder Komfort 27,5°“). Ein Soll am Thermostat, das 3 Minuten nach dem Senden noch anders war, wurde der neue Wunsch. Meldete ein schläfriges Thermostat das frühere, schon verschobene Soll des Add-ons zu spät, wurde so dieses zum Wunsch, und der Unterschied kam noch einmal oben drauf (27,5° → 29° → 30°); die Heiz-Regeln hielten das für „von Hand gedreht“ und stellten nach 10 Minuten wieder den Heizplan ein, immer wieder. Ein Soll, das das Add-on in den letzten 30 Minuten selbst geschickt hat, zählt jetzt nie als Wunsch; eins, das wirklich in Home Assistant oder am Gerät eingestellt wurde, weiterhin schon.
- **Bei offenem Fenster lässt der Raumfühler das Thermostat der Fenster-Regel** (#577): solange die Fenster-Regel ein Thermostat hält, verschiebt sein Fühler nichts. Vorher bekam ein Thermostat, das von selbst wieder heizte, vom Fühler wieder ein warmes Soll, und das „so kalt wie es geht“ der Fenster-Regel wurde ein Wunsch, der nach oben verschoben wurde. Die Karte 🌡 Raumfühler sagt solange „⏸️ pausiert, das Fenster ist offen · danach wieder 21°“, der Kreis auf 🌡 Klima zeigt das eigene Soll des Thermostats. Zu, kommt der Wunsch von vorher wieder, verschoben.
- **Ein Thermostat, das kurz aus ist und dann von selbst wieder heizt, bekommt „so kalt wie es geht“** (#577, seit 4.37.2): die Fenster-Regel zählte ihre Versuche jedes Mal von vorn, wenn sie das Thermostat aus sah; so bekam es nur alle 3 Minuten „Aus“ und heizte dazwischen. Jetzt zählen die Versuche, solange das Fenster offen ist.
- **Eine Tür nach draußen schaltet die Heizung ab, auch wenn dahinter etwas als Raum gezeichnet ist** (#577, die Tür im Wohnzimmer FL des Besitzers geht nach draußen, aber die Regel sagte nicht einmal „Fenster offen“): die Fenster-Regel hielt eine Tür nur dann für eine nach draußen, wenn sie am Rand von genau einem Raum lag; war dahinter eine Terrasse oder eine andere Fläche als Raum gezeichnet, galt sie als Tür zwischen zwei Räumen. Jetzt führt eine Tür auch dann nach draußen, wenn eine ihrer Seiten (gleich hinter der Wand) in keinem Raum liegt oder nur in einer offenen Fläche (ein Raum mit „Dachterrasse / offener Bereich“), so wie es die Außentreppe am Plateau schon entscheidet (`levels.js`). Eine Tür zwischen zwei geschlossenen Räumen zählt weiterhin nicht.
### Verbessert
- Testprotokoll: neuer Abschnitt 125 für das Wohnzimmer des Besitzers.

## [4.38.1] - 2026-10-28
### Repariert
- **Die Neigung einer Schleppgaube folgt ihrer Wand sofort** (Test 42.4, gefunden von Claude beim Prüfen in der Demo): bei einer hohen „Höhe der Wand“ wird das Dach der Gaube von selbst flacher; das Feld „Neigung der Gaube“ zeigte den neuen Wert erst, wenn man das Fenster neu öffnete. Jetzt sofort.
- **Die Raum-Kacheln unten behalten ihre Plaketten drinnen**: mit Licht an, offenem Fenster und „⏸ pausiert“ der Heiz-Regeln zugleich rutschte die dritte Plakette unter die nächste Kachel (zu sehen auf dem neuen Bild der README); jetzt kommt sie in eine neue Zeile ihrer Kachel.
### Verbessert
- **Die README zeigt, was seit 4.4 neu ist**: die Seiten der Reiter-Leiste (☀ Heute, ⚡ Energie, 🌡 Klima, 📷 Kameras, 🎵 Musik & TV, 🧺 Haushalt, ▶ Abläufe, 👨‍👩‍👧 Familie), Heiz-Regeln, Heizplan, die Raumfühler der Thermostate, eigene Abläufe als Automationen von Home Assistant, Szenen, die Zug-Karte, der Mond, das Plateau und der Schrank-Editor; alle Bilder neu gemacht (8 neue: `today`, `energy`, `climate`, `heatrules`, `heatplan`, `routines`, `flowedit`, `closet` in `tools/make_screenshots.py`).
- Testprotokoll: Claude hat jeden offenen Punkt geprüft, der in der Demo geht (8.5, 42.1 bis 45.3, 110.6, 110.12, 110.13, 122.1); die früheren ❌, die repariert und unter neuen Nummern geprüft waren, stehen jetzt auf ✅. Offen sind nur noch Punkte für echte Geräte.

## [4.38.0] - 2026-10-28
### Neu
- **🌡 Raumfühler für die Thermostate, wie bei Better Thermostat** (#573, der Besitzer: „Ich hätte gerne so etwas, wo ich einfach jedem Thermostat einfach einen Temperatursensor gebe … wie bei Better Thermostat“; seine Wahl aus den Beispielbildern in `docs/ideen-4.38/`: das Add-on regelt selbst, mit allen Thermostat-Arten, der Sensor des Raums wird nur vorgeschlagen). Ein Thermostat am Heizkörper misst die warme Luft direkt am Heizkörper (sein Wohnzimmer: dort 25,1°, im Raum 20,5°) und hört zu früh auf. 🌡 Klima → 📋 Heiz-Regeln hat eine neue Karte **„🌡 Raumfühler für die Thermostate“**: jedes Thermostat mit dem Fühler in seinem Raum, den ein Admin ihm gegeben hat, was es selbst misst und was das Add-on tut. Ein Sensor im selben Raum steht als **„💡 Vorschlag … ＋ Übernehmen“** da; das Fenster **„Fühler für …“** zeigt zuerst die Sensoren des Raums, dann die anderen (mit Suche), nie einen vom eigenen Gerät eines Thermostats. Das Add-on regelt nach dem Fühler, auch wenn kein Bildschirm offen ist:
  - **🎯 Ausgleich am Thermostat**: hat das Gerät des Thermostats eine Einstellung dafür (einen Temperatur-Offset oder eine Kalibrierung: Zigbee2MQTT, ZHA, Matter …; oder einen Eingang für eine äußere Temperatur, dessen Auswahl auf extern gestellt wird: Sonoff TRVZB, Aqara, Bosch, Danfoss Ally in Hundertsteln), stellt das Add-on sie nach dem Fühler ein. Das Thermostat arbeitet dann mit der Temperatur des Raums (und zeigt sie in Home Assistant).
  - **↕ Wunsch verschieben**: jedes andere Thermostat (Homematic IP, tado, FRITZ!DECT …): das Add-on merkt sich den Wunsch (die Temperatur, die der Raum haben soll) und stellt das Thermostat auf Wunsch + (was es misst − Fühler). Eine Temperatur von den Seiten des Add-ons und von seinen Heiz-Regeln (Heizplan, Nacht, Fenster, Boost) ist der Wunsch; eine aus Home Assistant, von einer Automation oder am Gerät wird der neue Wunsch.
  - **✨ Automatisch** (die Voreinstellung) nimmt 🎯, wenn das Gerät es kann, sonst ↕; **👁 Nur anzeigen** zeigt nur den Fühler.
  - Um die Batterien zu schonen, schreibt es höchstens alle 10 Minuten und erst ab 0,5° Unterschied (beides in der Karte), und nach einem neuen Ausgleich wartet es, bis das Thermostat damit gemessen hat. Meldet sich der Fühler nicht, regelt das Thermostat selbst; ein entfernter Fühler (oder die Karte aus) stellt das Thermostat zurück wie vorher (seinen Ausgleich, seine Auswahl, seine Temperatur den Wunsch).
- **Überall, wo das Add-on die Temperatur eines Thermostats zeigt, ist es die des Fühlers** (der Kreis auf 🌡 Klima mit „🌡“, die Karten, Plaketten, Raum-Kacheln und Schilder), und bei einem verschobenen Wunsch der Wunsch; unter dem Thermostat auf 🌡 Klima eine Zeile „🌡 Raumfühler 21,4° · am Heizkörper 24,6° · 🎯 Ausgleich −3,2°“. Das Protokoll von ▶ Abläufe zeigt, was das Add-on geschrieben hat („🌡 Raumfühler“). Die Karte nennt die Art jedes Thermostats (Zigbee2MQTT, ZHA, Matter, Homematic IP …).
- Die Demo: das Thermostat im Wohnzimmer hat seinen Fühler und einen Ausgleich (Zigbee2MQTT), für die Klimaanlage im Büro wird der Sensor ihres Raums vorgeschlagen.
### Verbessert
- Neue Module statt mehr app.js: `roomsensors.py` (rein: die Einstellungen der Karte, den Ausgleich oder äußeren Eingang eines Geräts finden, der Ausgleich, der verschobene Wunsch, zurück wie vorher; `tests/test_roomsensors.py`), `roomsensors.js` (rein: die Zustände mit den Temperaturen der Fühler, welche Sensoren angeboten werden, was die Karte und die Zeilen sagen; `tests/roomsensors.test.mjs`) und `roomsensorsui.js` (die Karte, das Fenster, die Zeile auf 🌡 Klima). `heatrules.clean_rules` behält `heat.sensors`; `rulesrun.py` zeigt den Heiz-Regeln den Wunsch eines verschobenen Thermostats und macht aus ihren Temperaturen Wünsche, danach laufen die Fühler; `api/service` nimmt die Temperatur einer Seite für ein verschobenes Thermostat als Wunsch; `renames.py` merkt sich die Integration jedes Thermostats (`plat`); Regeln dürfen `number.set_value` und `select.select_option` rufen. `api/rules` hat `status.sensors`, `status.cal` und `status.plat`. Neuer Teil des Browser-Tests `56_roomsensors` (der nachgebaute Home Assistant setzt Zahlen und meldet Änderungen der Geräteliste).

## [4.37.2] - 2026-10-28
### Repariert
- **Bei offenem Fenster geht das Thermostat wirklich aus und bleibt aus** (#571, der Besitzer nach 4.37.1: „Aber aus wird das Thermostat dann nicht, soll das so?“; 🌡 Klima sagte „Heizung pausiert · Fenster offen seit 25 Min“, sein Thermostat heizte weiter auf 17°). Die Fenster-Regel schickte einmal „Aus“ und glaubte es danach. Ein Thermostat, das es nicht annimmt oder sich selbst wieder auf Heizen stellt, bekommt den Befehl jetzt noch einmal: solange das Fenster offen ist, schaut die Regel jedes Mal nach; heizt es nach 3 Minuten noch, kommt noch einmal „Aus“, danach „so kalt wie es geht“ (5° oder sein eigenes Minimum, das nimmt jedes Thermostat; eine Klimaanlage nur „Aus“), höchstens 5 Mal. Heizt es dann immer noch, sagt die Zeile das: „⚠️ Fenster offen seit … Min · das Thermostat geht nicht aus, es heizt weiter“ statt „pausiert“. Wieder zu, kommt seine Temperatur von vorher zurück wie bisher.
### Verbessert
- `heatrules.py`: `paused`, `keep_off` (`RETRY` 180 s, `TRIES` 5), der Zustand des Raums hat `stuck`; `rules.js` `roomLine` zeigt ihn (Text `hr.line.stuck` in allen Sprachen). Unit-Tests in `tests/test_heatrules.py` und `tests/rules.test.mjs`.

## [4.37.1] - 2026-10-28
### Repariert
- **Die Fenster-Regel schaltet die Heizung bei offenem Fenster wieder aus, auch unter dem Heizplan** (#568, der Besitzer: „bei mir ist das Fenster offen, die Steuerung ist an, aber er überschreibt nicht den Heizplan, sondern der Heizplan ist noch immer drin“). Die Regel ließ einen Raum aus, wenn sein Thermostat selbst ein offenes Fenster erkennen kann; das las sie an einem Schalter „Fenster-Erkennung“ des Thermostat-Geräts, der an war. Bei fast allen Heizkörper-Thermostaten (Zigbee, Tuya, Sonoff, Aqara, Bosch …) erlaubt dieser Schalter die Erkennung nur und ist ab Werk an; das Thermostat selbst rät ein offenes Fenster nur aus einem schnellen Temperatursturz, und der kommt oft nicht. Jetzt zählt immer der Fensterkontakt aus dem Plan: länger offen als die eingestellten Minuten, geht die Heizung aus, wieder zu, kommt sie zurück wie vorher (oder mit dem Block des Heizplans, der jetzt gilt). „🔎 Wird benutzt“ zeigt die eigene Erkennung des Thermostats weiter an.
- **Die Temperatur über einem Raum ist die seines Sensors** (#569, der Besitzer: „die kann aber nicht sein, weil keine von den Temperaturen, die da drin ist, ist die Temperatur, die da oben angezeigt wird“; sein Wohnzimmer zeigte 22,8°, sein Sensor 20,5°, das Thermostat am Heizkörper 25,1°). Der Wert eines Raums war der Mittelwert aus seinen Sensoren und seinen Thermostaten; ein Thermostat misst am warmen Heizkörper. Jetzt zählen zuerst die eigenen Sensoren des Raums; das Thermostat (sein Ist-Wert und die Sensoren seines Geräts) nur, wenn der Raum keinen hat. Dasselbe bei der Feuchte. Überall, wo der Wert des Raums steht: die Schilder über den Räumen, die Raum-Kacheln, die Farben „Temp.“ / „Feuchte“, die Karten von 🌡 Klima (dort „im Raum …“ neben dem Wert des Thermostats) und die Sprachsuche („Wie warm ist es im Wohnzimmer?“).
### Verbessert
- `roomReading` (`roomtiles.js`) bekommt `partOf` (`thermostatParts(areas)`: die Sensoren eines Thermostat-Geräts aus `api/areas`, #370), weitergereicht über `roomSummary`, `roomClimate` und `climateRooms`; `heatrules.step` und der Server haben kein `own_window` mehr. Unit-Tests in `tests/roomtiles.test.mjs`, `tests/climate.test.mjs` und `tests/test_heatrules.py`.

## [4.37.0] - 2026-10-27
### Neu
- **▲ Ein Plateau im Gelände: ein zweites Haus im selben Plan steht höher** (#566, der Besitzer: „das andere Haus steht aber auf einem leichten, erhöhten Plateau … man läuft erst eine Treppe hoch … ich möchte das zweite Haus einfach da drin zusätzlich zeichnen“; seine Wahl aus den Beispielbildern in `docs/ideen-4.37/`: ein Plateau im Gelände und eine Höhe je Raum, beides zusammen). Eine Fläche des Grundstücks (Werkzeug „Grundstück“) bekommt **„Höhe über dem Rasen“**: alles vom Haus, was darauf steht, geht mit nach oben, auf jeder Etage: Räume, Wände, Türen, Fenster, Geräte, Treppen und das Dach darüber. Ihr **Rand** ist eine Stützmauer (**Naturstein, Beton, Klinker oder Gabionen**, oben mit Abdecksteinen) oder eine **Böschung** aus Rasen bis hinunter zum Rasen; ihr Belag liegt oben. In der Leiste des Werkzeugs legt **„▲ Plateau unter [Gebäude] · Anlegen“** eins um den Umriss eines Gebäudes (20 cm mehr auf jeder Seite, am Anfang 60 cm hoch) oder des ganzen Hauses an.
- **„＋ Außentreppe an die Haustür“** rechts beim Plateau: eine Außentreppe aus Stein vom Rasen bis zur Haustür, oben ein Podest, auf beiden Seiten ein Geländer, Stufen von höchstens 18 cm (90 cm = 5 Stufen). Dazu ein neues Teil **„Außentreppe“** in der Bibliothek (Außen) mit Höhe, Breite, Podest und Geländer; der 2D-Plan zeigt ihre Stufen.
- **Der Boden eines Raums höher oder tiefer als seine Etage** (#566): **„Boden höher als die Etage“** rechts bei einem Raum (Minus: tiefer, z. B. ein abgesenktes Wohnzimmer). Sein Boden und was darin steht gehen mit nach oben, die Decke bleibt (und was an ihr hängt); Türen und Fenster in seinen Wänden gehen mit der höheren Seite mit; an einer Tür zu einem Boden anderer Höhe liegen auf der tieferen Seite von selbst **Stufen** („Stufen an den Türen von selbst“ schaltet sie ab). Die Seite des höheren Bodens sieht man in der Tür und im Schnitt.
- Der 2D-Plan zeigt, wie hoch ein Raum liegt (**„▲ +90 cm“** unter seinem Namen), die Höhe des Plateaus neben seiner längsten Seite, seine Mauer als dicken Rand oder seine Böschung als grünes Band.
- JSON-Import und -Export: `plot.areas[].rise`, `edge`, `wall`; `rooms[].raise`, `steps`; das Gerät `steps` mit `h`, `w`, `land`, `noRail` (Schema, `docs/IMPORT.md`). Das Musterhaus (`examples/showcase.json`) hat ein Gartenhaus auf einem Plateau aus Gabionen mit Stufen und eine Bibliothek, die 32 cm höher liegt.
### Verbessert
- Neue Module statt mehr app.js: `levels.js` (rein: was um wie viel nach oben geht, Türen und Fenster neben einem höheren Raum, die Stufen an den Türen, das Plateau unter einem Gebäude, die Außentreppe; `tests/levels.test.mjs`), `plateau3d.js` (die Mauer oder Böschung in 3D) und `plateauui.js` (die Felder); `floorbuild.js` hebt Räume, Wände, Geräte, Treppen, Blöcke und Decken, `roofs.js` ein Dach über einem Plateau. Neuer Teil des Browser-Tests `55_levels`.

## [4.36.0] - 2026-10-27
### Neu
- **„⇉ Auf alle anwenden“ im Szenen-Editor** (#564, der Besitzer: „den Knopf sozusagen für egal welches Gerät auf alle anwenden in der Szene, dass … ich nicht jedes Gerät einzeln ansteuern muss“). Jedes Gerät einer Szene hat unten den Knopf: seine Einstellung geht an alle anderen Geräte der Szene, die sie nehmen können. Eine Lampe gibt den anderen Lampen an / aus, Helligkeit, Farbe oder Weißton und ihren Effekt (nur an eine Lampe, die diesen Effekt hat), Schaltern und Lüftern an / aus (eine Lampe, die an bleibt, behält ihre Farbe); ein Rollladen gibt den anderen Rollläden seine Position. „✓ Für alle übernommen (3)“ sagt, wie viele sich geändert haben, **„↶ Rückgängig“** oben nimmt es zurück (auch nach „📸 Wie jetzt übernehmen“).
- **Eine Szene für alles**: die Liste „Geräte dazunehmen“ filtert nach Art (**Alle, 💡 Lampen, 🔌 Schalter, 🪟 Rollläden**) und hat **„＋ Alle … dazunehmen“**: alle gefundenen Geräte (mit der Suche) auf einmal in die Szene. Eine Szene darf bis zu 100 Geräte haben (bisher 40).
- **Der Weißton in Kelvin** (#564, der Besitzer: „bei Lampen zum Beispiel so eine Kelvin-Anzeige“): ein Schieber, von warm nach kalt eingefärbt, mit seinem Wert, z. B. **„Weißton  2700 K · Warmweiß“** (Neutralweiß, Kaltweiß). Im Szenen-Editor bei jeder Lampe (die schnelle Wahl warm / neutral / kalt bleibt darunter) und in der Karte und dem Fenster einer Lampe und für einen ganzen Raum, dort statt „Warmweiß / Kaltweiß“, wenn Home Assistant sagt, dass die Lampe Weißtöne kann; der Bereich kommt von der Lampe (z. B. 2200 bis 6500 K), bei mehreren Lampen der Bereich, den alle können. „📸 Wie jetzt übernehmen“ nimmt eine Lampe im Weiß-Modus jetzt mit ihrem Weißton, nicht als Farbe.
- **Szenen aus Home Assistant lassen sich im Dashboard ändern und löschen, nicht nur ansehen** (#564, der Besitzer: „dass ich auch Szenen dort löschen kann, die von Home Assistant sind. Und nicht nur angucken, sodass ich die auch verwalten kann“). ✏ öffnet eine Szene aus dem Editor von Home Assistant selbst (keine Kopie mehr): „Speichern“ ändert sie dort; was der Editor nicht zeigen kann (z. B. ein Fernseher in der Szene, ein Übergang, ein Gerät, das so blieb), bleibt genau, wie es war; **„📋 Als Kopie“** speichert sie stattdessen als neue Szene. **🗑** in der Karte löscht eine Szene (nach einer Frage).
- **Automationen aus Home Assistant lassen sich in ▶ Abläufe verwalten** (#564, der Besitzer: „… und die Automatisierungen auch“): neben an / aus hat jede aus dem Editor von Home Assistant **▶** (jetzt ausführen; kurz ✓, wenn Home Assistant es angenommen hat), **↗** (in Home Assistant ändern) und **🗑** (löschen, nach einer Frage).
- **„↶ Wiederherstellen“**: bevor das Add-on eine Szene oder Automation von Home Assistant ändert oder löscht, hebt es die alte Fassung auf (`ha-backup/` im Datenordner, die letzten 20); nach dem Löschen zeigt die Karte fünf Minuten lang „🗑 „…“ gelöscht · ↶ Wiederherstellen“ und schreibt sie damit zurück nach Home Assistant.
### Verbessert
- Der Server schickt den Weißton einer Lampe (`kel`, nur im Weiß-Modus) und die Weißtöne, die sie kann (`kmin`, `kmax`); neue Adressen `DELETE api/automations/<id>` und `POST api/ha-restore`, `api/scenes/<id>` auch für Szenen aus Home Assistant (`scenes.merge_ha` behält, was der Editor nicht zeigen kann). Nur Szenen und Automationen aus dem Editor von Home Assistant (mit einer Kennung) lassen sich ändern oder löschen; eine in einer eigenen YAML-Datei wird abgelehnt („nur dort zu ändern“), die eigenen Abläufe des Add-ons bleiben bei ihrem Ablauf. `automation.trigger` ist für Bearbeiter erlaubt.
- Neue Module `kelvin.js` (rein, `tests/kelvin.test.mjs`), `kelvinui.js` (der Schieber) und `hamanage.js` (Löschen mit „↶ Wiederherstellen“); `applyToAll`, `allTargets` und die Arten der Auswahl in `scenes.js` mit Unit-Tests. Die Teile `52_scenes` und `11_live` des Browser-Tests prüfen die neuen Knöpfe, den Schieber, das Ändern an Ort und Stelle, das Löschen und das Wiederherstellen.

## [4.35.0] - 2026-10-27
### Neu
- **Die Einstellungen fast über den ganzen Bildschirm, mit einer Liste der Gruppen links** (#562, der Besitzer: „dass diese fast über den ganzen Bildschirm geht, so muss man nicht ewig scrollen … eine professionelle Einstellung … einfach schön und übersichtlich“; seine Wahl aus den Beispielbildern in `docs/ideen-4.35/`: die Seitenleiste). Am PC oder am quer gehaltenen Tablet füllt ⚙ den Bildschirm statt einer schmalen Spalte von 440 Bildpunkten: links die 14 Gruppen (Symbol, Name und was darin ist), wie in den Einstellungen von Home Assistant oder Windows; rechts die gewählte Gruppe mit ihren Einstellungen als Kacheln in zwei oder drei Spalten (eine Einstellung mit ihrem grauen Hinweis ist eine Kachel, Listen und längere Erklärungen gehen über die ganze Breite). Ein Tipp in der Liste zeigt eine andere Gruppe; die Gruppe ist beim nächsten Mal wieder da (je Browser); ↑ / ↓ gehen durch die Liste. Die Suche oben zeigt rechts jede Gruppe, in der sie etwas findet, untereinander, links nur diese, die Kachel mit dem Treffer ist markiert; ein Tipp auf den Namen einer gefundenen Gruppe geht dorthin. Handys und schmale Fenster behalten die Gruppen zum Aufklappen, wie bisher.
### Verbessert
- Die Leistungsanzeige sagt bei der Kantenglättung „Automatisch“ **„beim Drehen ohne Glättung“** oder **„glättet auch beim Drehen“** statt „Grafik zu langsam“ / „Grafik reicht“ (#560, der Besitzer: „grafik sagt er zu langsam, aber ich spüre nix davon, es läuft flüssig“: so soll es sein).
- `setgroups.js`: die Liste (`#sgNav`), der Platz rechts (`#sgPane`) und die Kacheln (`.sgTile`, auf schmalem Bildschirm `display: contents`, so sehen die Gruppen zum Aufklappen aus wie bisher); `pickGroup` und `tileRuns` mit Unit-Tests; das Ereignis `sg-show` zeigt eine Gruppe sofort (`openSettingsAt`). Der Teil `28_settings` des Browser-Tests prüft beide Ansichten (schmal mit 820 Bildpunkten, breit mit 1400); die Hilfe `open_setting` der Tests zeigt die Gruppe auf breitem Bildschirm.

## [4.34.0] - 2026-10-27
### Neu
- **Kantenglättung zum Auswählen: glatt, wenn das Bild steht, nachträglich geglättet, automatisch** (#560, der Besitzer nach #557: „kannst du das einbauen, so dass ich es anschalten kann jeweils, das wäre praktisch“). Die Kanten zu glätten (die Kantenglättung des Browsers) kostet die Grafik am meisten, etwa 40 % eines Bildes. In ⚙ gibt es neben „Leistung auf diesem Gerät“ die neue Auswahl **„Kantenglättung auf diesem Gerät“**, je Browser gemerkt wie die Leistung, die Seite lädt dabei neu:
  - **Wie bei „Leistung“** (so ist es eingestellt): wie bisher geglättet, im Sparmodus „Schnell“ aus.
  - **Immer**: immer geglättet (am schönsten, braucht die meiste Kraft).
  - **Glatt, wenn das Bild steht**: solange du das Haus drehst oder schiebst, wird ohne Glättung gezeichnet (flüssig, in der Bewegung sieht man die Treppchen kaum); sobald es steht (es bewegt sich um weniger als einen halben Bildpunkt pro Bild), mit glatten Kanten.
  - **Nachträglich glätten**: ohne Glättung gezeichnet, dann macht ein kleines Programm (FXAA) die Treppchen an den Kanten weich; kostet wenig, feine Linien und Schrift im 3D-Bild werden etwas weicher.
  - **Automatisch**: geglättet wie „Immer“; kommt die Grafik beim Drehen nicht mit (weniger als 45 Bilder pro Sekunde), glättet sie nur noch, wenn das Bild steht, bis die Seite neu geöffnet wird.
  - **Aus**: ohne Glättung (am schnellsten).
- Die Leistungsanzeige („alle Werte“) hat eine Zeile **„Kanten: …“**, z. B. „Kanten: automatisch · jetzt schnell · Grafik zu langsam“, so siehst du, was gerade gilt.
### Verbessert
- Neue Module `edges.js` (rein, `tests/edges.test.mjs`) und `smoothedges.js`; der FXAA-Shader von three.js in `vendor/shaders/FXAAShader.js`. Das eigene Bild wird genau wie der Bildschirm gefüllt (ein sRGB-Render-Target, markiert wie das von WebXR, gespeichert als RGBA8): ein Bild darüber hat bis aufs letzte Bit dieselben Farben, auch Glas, Leuchten und durchsichtige Wände (prüft der Browser-Test). `?edges=msaa|still|fxaa|auto|off` in der Adresse probiert eine Art aus. Der Teil `54_edges` des Browser-Tests prüft die Farben, das Umschalten beim Drehen, den Shader, die Auswahl in ⚙ und die Anzeige.

## [4.33.1] - 2026-10-27
### Repariert
- **Das Haus dreht sich wieder flüssig, am PC mit schwacher Grafik und im Sparmodus** (#557, der Besitzer: „die Performance fühlt sich auf dem Sparmodus nicht flüssig an … trotzdem nicht mehr als 30 fps am PC“ und „es erfüllt zwar die 30 fps, aber es fühlt sich trotzdem ruckelig dafür an“). An seinem PC (Chrome, Intel-Grafik) braucht die Grafik für ein Bild länger als 1/60 Sekunde, darum zeigt Chrome 30 Bilder pro Sekunde; drei Dinge haben diese 30 Bilder ruckelig gemacht, und die sind weg: (1) **keine neuen Schatten mitten im Drehen**: die Sicherheits-Auffrischung der Schatten kam jede Sekunde, und eine Wand, die beim Drehen absinkt, rechnete sie in jedem Bild ihres Weges neu; ein Bild mit neuen Schatten dauert etwa ein Drittel länger und kam zu spät. Jetzt wartet die Auffrischung, bis das Bild steht (höchstens 5 s), sinkende Wände bekommen alle 0,3 s neue Schatten und einmal, wenn sie stehen. (2) **Die Kamera gleitet bei jeder Bildrate gleich schnell**: sie nahm in jedem Bild 5 % der restlichen Bewegung, gemacht für 60 Bilder; bei 30 Bildern folgte sie der Maus halb so schnell, und bei ungleichen Bildern sprang sie und stand abwechselnd. (3) **Sparmodus („Schnell“)**: solange du das Haus mit der Hand drehst oder schiebst (Finger, Maus, Mausrad), wird jedes Bild gezeichnet, nicht höchstens 30; sobald das Bild steht, ruht es wieder wie bisher (30 Bilder, nur wenige, wenn nichts passiert; der Bildschirmschoner bleibt bei 30). Seine 30 Bilder kommen jetzt gleichmäßig (ein Bild, das 0,1 ms zu früh dran war, wartete ein ganzes Bild länger: 16, 33, 50 ms).
### Verbessert
- `frameloop.js`: `SLACK`, `MOVING`, `shadowDue` mit `{ sinking, sank, lastMove }` (`SHADOW_REFRESH_MOVING`, `SHADOW_SINKING`), `dampingFor`; `app.js` setzt `controls.dampingFactor` in jedem Bild und gibt `controls.update` die Zeit seit dem letzten Bild (der Bildschirmschoner dreht auf jedem Gerät gleich schnell). Unit-Tests in `tests/frameloop.test.mjs`.

## [4.33.0] - 2026-10-27
### Neu
- **🌙 Der Mond im Himmel** (der Besitzer: „den Mondzyklus reinmachen, dass man sieht, was gerade für ein Mondzyklus ist, ob Vollmond oder Halbmond abnehmend … dass da irgendwo der Mond ist“). Der Himmel hinter dem Haus hat jetzt den Mond, wie er gerade ist: voll, halb, eine schmale Sichel oder fast voll, rechts beleuchtet, solange er zunimmt, links, wenn er abnimmt (auf der Südhalbkugel umgekehrt), mit seinen grauen Meeren, nachts mit einem weichen Schein und dem dunklen Teil schwach, tagsüber blass. Er steht dort, wo er für dein Zuhause wirklich steht: links (Osten) geht er auf, in der Mitte steht er am höchsten, rechts (Westen) geht er unter; unter dem Horizont ist er nicht da, hinter Wolken schwächer, bei bedecktem Himmel verdeckt. Er bleibt im Hintergrund, wenn du auf ein Zimmer tippst. Die Anzeigen oben rechts haben eine neue zwischen Uhrzeit und Wetter: **„🌖 Abnehmender Mond · 96 %“** (Neumond, Zunehmende Sichel, Zunehmender Halbmond, Zunehmender Mond, Vollmond, Abnehmender Mond, Abnehmender Halbmond, Abnehmende Sichel); nachts zeigen die Uhrzeit-Anzeige und die kurze Zeile am Handy den Mond, wie er ist, statt 🌙.
- Wo dein Zuhause ist, kommt aus `zone.home` von Home Assistant (auf etwa 10 km gerundet); ohne das Breite 50° und die Zeitzone. Zum Ausprobieren: `?skydate=2026-11-01&skytime=05:00` in der Adresse zeigt den Himmel an diesem Tag zu dieser Uhrzeit.
### Verbessert
- Neues Modul `moon.js` (rein, `tests/moon.test.mjs`, verglichen mit PyEphem: die Phase auf 1 %, der Stand am Himmel auf 1 bis 2 Grad); `sky.js` bekommt `skyDateOf`; der Server schickt `geo` von `zone.home`; der Teil `25_sky_tiles` des Browser-Tests prüft die Anzeige und den Vollmond vom 26. Oktober.

## [4.32.0] - 2026-10-26
### Neu
- **📅 Heizplan: Ein von Hand gedrehtes Thermostat geht nach 10 Minuten zurück auf den Plan** (#546, der Besitzer: „gerne wenn man von Hand dreht nach 10 min wieder zurück, aber das kann eingestellt werden“). Bisher blieb von Hand Gedrehtes (am Gerät, in Home Assistant oder auf der Seite) bis zum nächsten Abschnitt des Plans. Jetzt kommt die Temperatur des Plans **10 Minuten** nach der letzten Drehung zurück; die Karte Heizplan in 📋 Heiz-Regeln hat **„Von Hand gedreht: zurück nach“** mit − / + (5 bis 240 Minuten, oder 0: „erst beim nächsten Abschnitt“, wie bisher). Der Raum im 🌡 Klima sagt **„✋ Von Hand gedreht · ab 22:40 wieder Nacht 17°“** (auch als Zeile in 📋 Heiz-Regeln). Ein von Hand ausgeschaltetes oder auf „Auto“ gestelltes Thermostat bleibt so (das ist Absicht), eines, das nur rundet (ganze Grad), zählt nicht als gedreht; 🚀 Boost und offene Fenster gehen wie bisher.
### Verbessert
- `heatrules.py`: `by_hand` und die Einstellung `schedule.hand` (Vorgabe 10); der Zustand des Raums hat `hand` (wann der Plan zurückkommt); `roomLine` in `rules.js` sagt es. Unit-Tests in `tests/test_heatrules.py` und `tests/rules.test.mjs`, der Teil `50_rules` des Browser-Tests dreht ein Thermostat unter einem Plan von Hand.

## [4.31.1] - 2026-10-26
### Verbessert
- **🚆 Die Karte „Zug“ zeigt deinen Zug immer, auch den von morgen** (#550, der Besitzer: „mache es so, dass ich auch immer den auch morgen sehe“). Die Bahn zeigt nur die nächsten 3 Stunden, darum stand abends „Dein Zug um 06:05 ist nicht unter den nächsten Abfahrten“. Jetzt zeigt die Karte den Zug auch, wenn er noch Stunden entfernt ist: seine Zeit groß mit „morgen“ oder „heute“, „in 8 Std 31 Min“, den Zug, sein Ziel und sein Gleis, wie die Bahn sie beim letzten Mal gemeldet hat (das Add-on merkt sie sich, `trains-seen.json`), und „Ob er pünktlich ist, zeigt die Bahn ab etwa 03:05“; ab dann zeigt sie die Verspätung wie bisher. `api/train?mine=06:05` antwortet mit `seen`; neu in `trains.py` (`mine_of`, `remember`) und `trains.js` (`aheadOf`, `liveFrom`), mit ihren Unit-Tests; der Teil `53_train` des Browser-Tests prüft einen Zug in 5 Stunden.

## [4.31.0] - 2026-10-26
### Neu
- **🚆 Die Karte „Zug“: Kommt mein Zug pünktlich?** (#550, der Besitzer: „dass man sich so seine Verbindung reinmacht, um zu schauen, ob morgens der Zug richtig kommt oder nicht … nicht als eigenes Dashboard, sondern als Karte dazu“). Eine neue Kartenart für jede Seite (✎ → „＋ Karte“ → 🚆 Zug): der Bahnhof, die Richtung („über“) und **mein Zug** (seine geplante Abfahrt). Oben steht dein Zug groß: pünktlich in Grün, „+5 Min“ in Gelb, ab 6 Minuten Verspätung in Rot, „fällt aus“, das Gleis (ein geändertes in Gelb, „statt 3“), „in 11 Min“ und der Hinweis der Bahn; darunter die nächsten 3 bis 8 Abfahrten. Die Demo hat eine auf ☀ Heute.
- Das Add-on fragt den freien Dienst, den auch die Home-Assistant-Integration „DB Infoscreen“ nutzt (dbf.finalrewind.org, Daten der Deutschen Bahn, ohne Schlüssel, nichts zu installieren), höchstens einmal pro Minute je Bahnhof für alle Bildschirme zusammen (`api/train`, `trains.py`); wer „DB Infoscreen“ hat, kann stattdessen dessen Sensor wählen. Die alte Integration „Deutsche Bahn“ von Home Assistant geht seit Dezember 2024 nicht mehr.
### Verbessert
- Neue Module `trains.py` (rein, `tests/test_trains.py`), `trains.js` (rein, `tests/trains.test.mjs`), `traincard.js`; die Kartenart `train` in `cards.js` und `boards.py` (auf beiden Seiten dieselben Regeln); der Teil `53_train` des Browser-Tests mit einem nachgebauten Abfahrts-Dienst (`DBF_URL`).

## [4.30.0] - 2026-10-26
### Neu
- **🎨 Szenen für Lampen und LED-Streifen als echte Szenen in Home Assistant** (#549, der Besitzer: „dass auch die Szenen von LED-Streifen und LEDs auch verwaltbar sind über unsere App, aber dann wirkliche … Szenen in Home Assistant … nicht, dass es dann irgendwie Sachen gegenseitig kaputt macht“). ▶ Abläufe hat die Karte **🎨 Szenen**: alle Szenen von Home Assistant mit ▶; „＋ Neue Szene“ öffnet den Szenen-Editor: die Geräte der Szene (Lampen und LED-Streifen zuerst, Schalter, Ventilatoren, Rollläden), jedes an oder aus, seine Helligkeit, eine Farbe (Farbfelder oder Farbwähler), ein Weißton (warm, neutral, kalt), ein Effekt aus der eigenen Liste der Lampe (WLED, Nanoleaf …), die Position eines Rollladens. **📸 Wie jetzt übernehmen** nimmt jedes Gerät, wie es gerade ist, **▶ Ausprobieren** zeigt die Szene sofort, ohne sie zu speichern (`scene.apply`), **✓ Speichern** schreibt sie über den eigenen Szenen-Editor von Home Assistant (`fp3d_s…`), sie ist dort also eine echte Szene, für Automationen, Sprache und die eigenen Dashboards von Home Assistant. Ein echtes Home Assistant hat so eine Szene genau wie gebaut abgespielt (`tools/ha_check.py`).
- **Damit nichts kaputt geht**: Geändert oder gelöscht werden nur die eigenen Szenen des Dashboards (`fp3d_…`), die alte Fassung wird vorher gesichert (`ha-backup/`); eine in Home Assistant gebaute Szene bekommt „📋 Als Kopie bearbeiten“: gespeichert wird eine Kopie, die Szene bleibt, wie sie ist.
### Verbessert
- Neue Module `scenes.py` (rein, `tests/test_scenes.py`), `scenes.js` (rein, `tests/scenes.test.mjs`), `sceneedit.js`, `scenesui.js`; die Adressen `api/scenes/<id>` (lesen, speichern, löschen: Admins) und `api/scenes/try` (nicht für Benutzer, die nicht schalten dürfen); der Teil `52_scenes` des Browser-Tests.
- `tests/test_names.py`: Eine Funktion, die in einer Datei des Add-ons zweimal steht, lässt die Tests scheitern (in 4.29.0 hatte eine neue Hilfsfunktion die des Gartens ersetzt; der Browser-Test fand es vor der Veröffentlichung).

## [4.29.0] - 2026-10-26
### Neu
- **Eigene Abläufe werden echte Automationen in Home Assistant** (#548, der Besitzer: „der Editor soll in unserer App sein … aber es soll dann auch eine echte Home Assistant Automatisierung … daraus werden … nicht, dass wir dann irgendwas kaputt machen“). Der Editor von ▶ Abläufe bleibt, wie er ist (Bausteine wie bei Node-RED); oben steht jetzt, wo der Ablauf läuft: **🏠 Home Assistant** (neue Abläufe) oder **⚙️ Add-on**. Beim Speichern wird jeder Weg als Automation über den eigenen Editor von Home Assistant geschrieben (`fp3d_<Ablauf>_<Weg>`, „Erstellt mit 3D Floorplan“); Home Assistant führt ihn aus, auch ohne das Add-on, und das Add-on führt ihn nicht noch einmal aus. Jeder Baustein hat dort sein Gegenstück (Fenster geht auf, Bewegung, Uhrzeit, Sonne, jemand kommt, ein Wert; zwischen zwei Zeiten, Wochentage, jemand zu Hause, draußen kälter, dunkel; „bleibt so“, warten; schalten und dimmen, Heizung, Rollläden, Szene oder Skript, Nachricht, „im selben Raum“, „wie vorher“ über `scene.create`). Ein echtes Home Assistant hat sie geprüft und laufen lassen (`tools/ha_check.py`).
- **Damit nichts kaputt geht**: Das Add-on schreibt und löscht nur Automationen, deren Kennung mit `fp3d_` beginnt; die anderen Automationen von Home Assistant werden nur gezeigt und geschaltet. Wurde eine seiner Automationen in Home Assistant geändert, fragt das Speichern zuerst „Überschreiben?“, und die alte Fassung wird im Datenordner des Add-ons gesichert (`ha-backup/`, die letzten 20). Was in Home Assistant nicht geht („draußen kälter“ ohne Wetter, „jemand kommt“ ohne Personen), wird gesagt, und dann wird nichts geschrieben. Ein ausgeschalteter oder gelöschter Ablauf schaltet seine Automation aus oder löscht sie.
- **▶ Abläufe**: Ein Ablauf sagt „🏠 Home Assistant“ oder „⚙️ Add-on“; einer in Home Assistant bekommt ↗ (öffnet ihn dort), sein „läuft“ und „zuletzt“ kommen von seiner Automation, sein ▶ startet die Automation. Seine Automationen stehen nicht noch einmal bei denen von Home Assistant; „🔎 Wird benutzt“ zeigt ihn einmal, als Ablauf.
### Verbessert
- Eine Nachricht eines Ablaufs in Home Assistant geht über die Benachrichtigungs-Dienste von Home Assistant aus den Einstellungen; mit WhatsApp oder Telegram (CallMeBot) bittet die Automation das Add-on (Ereignis `fp3d_notify`), das sie schickt.
- Die Seite behält von einer Automation, wann sie zuletzt lief, wie oft sie gerade läuft und ihre Kennung (das fehlte, darum zeigte sich „läuft gerade“ einer Automation erst nach dem Neuladen ihrer Liste).
- Neues Modul `haflows.py` (rein, `tests/test_haflows.py`); der Teil `51_ha_routines` des Browser-Tests prüft Speichern, Nachfragen vor dem Überschreiben, ▶, Ausschalten und Löschen mit einem nachgebauten Home Assistant.

## [4.28.0] - 2026-10-26
### Neu
- **📋 Heiz-Regeln im Dashboard** (#546, Wunsch des Besitzers: „eine Heizungssteuerung … wenn Fenster offen, dann wird Heizung deaktiviert … so ähnlich wie Node-RED, bloß halt in unserem Dashboard“; Bilder `docs/ideen-4.28/`). Im 🌡 Klima neben „Räume“ die Ansicht **📋 Heiz-Regeln**: sieben fertige Regeln zum Einschalten, ihre Zahlen mit − / + änderbar: **Fenster offen → Heizung aus** (nach einigen Minuten, Raum für Raum, auch Türen nach draußen, beim Schließen zurück wie vorher), **Keiner zu Hause → kühler**, **Nachtabsenkung** (einzelne Räume anders), **Heizplan**, **Sommerpause** (draußen einige Stunden warm: aus), der **Boost-Knopf** und **Urlaub** (bis zum Tag der Rückkehr, oder solange der Urlaubs-Alarm scharf ist). Das Add-on führt sie selbst aus, auch ohne offenen Bildschirm (`heatrules.py`, ausgeführt von `rulesrun.py` über eine Websocket-Verbindung zu Home Assistant): Eine Regel stellt ein Thermostat, wenn sich etwas ändert, von Hand Gedrehtes bleibt bis zur nächsten Änderung, was vorher war, kommt zurück, wenn ein Fenster zugeht oder alle wieder da sind; eine Klimaanlage bekommt nur die Fenster-Regel. Welche Thermostate und Fenster zu welchem Raum gehören, kommt aus den Plänen, wie auf der Seite (`roommap.py`).
- **📅 Heizplan**: ein Wochenplan pro Raum mit drei Stufen (💤 Nacht, 🌙 Eco, ☀️ Komfort) und ihren Temperaturen. Ein Tipp wählt einen Block, ein zweiter gibt ihm die nächste Stufe, sein linker Rand lässt sich ziehen; „✂ Teilen“, „🗑 Weg“, seine Anfangszeit, „Di–Fr wie Montag“, „Sonntag wie Samstag“, „Für alle Räume übernehmen“, „Vorheizen“ (ein wärmerer Block beginnt früher), was der Raum jetzt und danach macht.
- **Die Räume sagen, was die Regeln tun**: im 🌡 Klima eine Zeile pro Raum („⏸️ Heizung pausiert · Fenster offen seit 3 Min · danach wieder 22°“ mit **🔥 Trotzdem heizen**, „Boost bis 17:30“, „Heizplan: Komfort 21°“ …), **🚀 Boost** an jedem Raum mit Thermostat und „⏸️ pausiert“ am Schild und an der Kachel des Raums im Haus.
- **🔎 Wird benutzt** für jedes Gerät (am Thermostat im 🌡 Klima, an der Gerätekarte im Haus, im Fenster einer Knopf-Karte): die eigenen Heiz-Regeln und Abläufe des Add-ons, die es benutzen, und die Automationen, Skripte und Szenen von Home Assistant (seine Suche „verwandt“) mit an / aus, „läuft gerade“, wann sie zuletzt liefen und was sie in Worten tun („06:00 → Heizung Wohnzimmer 22°“); eine Warnung, wenn eine Automation dasselbe Thermostat stellt wie eine eigene Heiz-Regel, mit „Die in Home Assistant ausschalten“; ob das Thermostat ein offenes Fenster selbst erkennt (`usedby.py`, `usedbyui.js`).
- **⚙ Eigene Abläufe „Wenn … dann …“**, gebaut wie ein Node-RED-Ablauf: ein Editor mit den Bausteinen zum Antippen links (Wenn: ein Fenster oder eine Tür geht auf, Bewegung, eine Uhrzeit, Sonnenaufgang oder -untergang, jemand kommt oder geht, ein Wert über oder unter, ein Knopf auf der Seite; Nur wenn: zwischen zwei Zeiten, Wochentage, jemand zu Hause, draußen kälter als, dunkel oder hell, ein Gerät ist …; Warten: „bleibt so“ und eine Weile; Dann: Heizung, schalten und dimmen, Rollläden, eine Szene oder ein Skript, eine Nachricht, „wie vorher“), in der Mitte die Wege mit Linien zwischen den Bausteinen und Häkchen, was zuletzt wann lief, rechts der gewählte Baustein (seine Geräte, „im selben Raum wie der Auslöser“), unten der Ablauf in Worten; „▶ Jetzt ausprobieren“, „📋 Aus Vorlage“ (sechs fertige Abläufe). Das Add-on führt sie aus (`flows.py`).
- **▶ Abläufe** zeigt die eigenen Abläufe als Kette (an / aus, „läuft“, wann zuletzt, ▶ bei einem mit Knopf, ✏), die Automationen von Home Assistant mit den Geräten, die sie benutzen, was sie tun und „läuft gerade“ (Admins), und **📜 Was ist passiert**: was die Regeln und Abläufe getan haben.
- Neue Schnittstellen: `api/rules` (lesen; speichern nur Admins), `api/rules/room` (Boost, „Trotzdem heizen“; nicht für Benutzer, die nicht schalten dürfen), `api/rules/run` (der Knopf eines Ablaufs; „Jetzt ausprobieren“ nur Admins), `api/related`, `api/automations` (Admins). Die Regeln und Abläufe kommen ins Backup.
### Verbessert
- Automationen und Skripte sagen der Seite, wann sie zuletzt liefen und ob sie gerade laufen (Live-Kanal); die alte Liste „⚙ Automationen“ der Seite ▶ Abläufe ist jetzt die neue Karte. Neue Module `rules.js` (rein, `tests/rules.test.mjs`), `rulesstore.js`, `rulesui.js`, `heatrulesui.js`, `heatplanui.js`, `routinesown.js`, `flowedit.js`; der Teil `50_rules` des Browser-Tests prüft alles mit dem Add-on.
- Die Demo startet mit eingeschalteter Fenster-Regel: Das Fenster im Wohnzimmer ist offen, darum ist seine Heizung pausiert.

## [4.27.0] - 2026-10-26
### Neu
- **🗄 Schrank-Editor: „Schrank nach Maß“ mit eigenem Editor** (#545, Wunsch des Besitzers vom 2026-10-26: „einen Schrank-Editor, dass man einen individuellen Schrank bauen kann … auch mit Schrägen, dass man den in Dachschrägen einbauen kann … mit allem personalisierbar … im Nachhinein bearbeiten“). Ein neues Stück in der Bibliothek (Gruppe „Schlafen“, zu finden mit „Schrank“, „Dachschräge“, „Kommode“ …): im Plan gesetzt, geht sein **Editor** sofort auf, und später wieder mit „✎ Schrank bearbeiten“ oder einem Tipp auf sein Bild im Seitenfeld. Der Editor zeigt den Schrank von vorne (ein Fach antippen, um es einzustellen), einen Schnitt durch das gewählte Fach von der Seite und mit „🧊 3D“ ein 3D-Bild zum Drehen; „🚪 Türen“ zeigt die Türen oder das Innere; ↶ geht einen Schritt zurück, „Übernehmen“ setzt ihn aufs Stück (ein Rückgängig-Schritt im Plan), „Abbrechen“ ändert nichts.
- **Alles ist wählbar**: Breite, Höhe, Tiefe und Sockel (in cm oder Zoll); bis zu 12 Fächer nebeneinander, jedes mit eigener Breite (oder „⇔ Alle Fächer gleich breit“); innen eine Kleiderstange unter einem Hutboden, zwei Stangen, Einlegeböden (wie viele), nur Schubladen (wie viele) oder nichts, Schubladen unten unter der Tür; eine Tür, Glastür, Spiegeltür oder offen, die Seite der Scharniere; Fächer verschieben, verdoppeln, entfernen, dazunehmen. Dreh- oder Schiebetüren, 4 Arten Griffe (Stange, Knopf, Griffleiste, grifflos) in Edelstahl, Schwarz oder Messing, 10 Farben (Weiß, Kaschmir, Hellgrau, Salbeigrün, Taubenblau, Anthrazit, Schwarz, Eiche hell, Eiche, Nussbaum) oder jede eigene Farbe für den Korpus und für die Fronten, ein LED-Licht innen, das mit der Entität leuchtet. 8 Vorlagen zum Anfangen: Kleiderschrank mit 2 oder 3 Türen, Schwebetürenschrank, Dachschrägenschrank, Kniestockschrank, offenes Regal, Kommode, Garderobe.
- **Unter einer Dachschräge**: bis zu zwei Schrägen (die niedrige Seite links, rechts, hinten oder vorne, die Höhe dort und die Neigung); der Schrank wird daran abgeschnitten, seine Türen und Schubladen auch, Böden und Stangen enden unter dem schrägen Brett. **„📐 An die Dachschräge anpassen“** (im Editor und im Seitenfeld) liest das Dach über dem Platz des Schranks (auf der Dach-Etage oder unter einem Dach mit Kniestock) und stellt Schrägen und Höhe selbst ein, auch bei einem gedrehten Schrank oder einem unter dem First.
- Im 2D-Plan zeigt der Schrank seine Fächer und in Orange, wo er unter einer Schräge niedriger ist; seine zwei Größen-Griffe ändern seine Breite (alle Fächer zusammen) und seine Tiefe. Die Demo hat einen unter dem Dach („Schrank unter der Schräge“ auf der Etage „Dach“, mit Licht an).
- Import und Export einer Grundstücksbeschreibung nehmen den Schrank mit (`"type": "closet"` mit `cab`; `property.schema.json`, `docs/IMPORT.md`, das Musterhaus).
### Verbessert
- Neue Module statt mehr app.js: `closet.js` (die Rechnung: Fächer, Schrägen, die an den Schrägen abgeschnittenen Teile, das Anpassen ans Dach; `tests/closet.test.mjs`), `closetview.js` (die Zeichnungen), `closet3d.js` (das 3D-Modell, ein Netz je Material) und `closetui.js` (Seitenfeld und Editor).

## [4.26.1] - 2026-10-26
### Repariert
- **Die 2D-Ansicht zeichnet das versteckte 3D-Bild nicht mehr** (#542): Wenn nur der Plan auf dem Bildschirm war, wurde das 3D-Bild dahinter trotzdem in jedem Bild neu gezeichnet. Jetzt wird es nur gezeichnet, wenn man es sieht: Die 2D-Ansicht ist leichter für Tablets und PCs (Teil von #138), und der Plan reagiert sofort, wo ein langsames 3D-Bild sein Neuzeichnen aufgehalten hat (der Browser-Test-Teil `48_plot` schlug deshalb ab und zu fehl; seine Prüfung wartet jetzt auch auf das Neuzeichnen). Zurück in der 3D- oder geteilten Ansicht ist das Bild sofort wieder da.

## [4.26.0] - 2026-10-26
### Neu
- **🏡 Das Grundstück und die Flächen darauf** (#538, Wunsch des Besitzers vom 2026-10-26: „draußen Hof und sowas editieren, das Grundstück bemessen, Deko ums Haus, freier und nicht so krampfig“). Das Werkzeug „Grundstück“ zeichnet jetzt das Grundstück oder eine **Fläche** (Außenfläche) mit Belag: ein Hof aus Kopfsteinpflaster, eine gepflasterte Einfahrt, eine Holzterrasse, Steinplatten, Natursteinplatten, Kies, ein Blumenbeet, Beton, Asphalt, Sand, Rasen oder ein Teich, jede liegt im 3D-Bild mit dem Muster ihres Belags auf dem Boden (die Texturen der Böden) und im 2D-Plan in ihrer Farbe mit Name und Größe. Ecke für Ecke oder als **Rechteck mit zwei Klicks** (beim Bewegen wird die Größe angezeigt).
- **Das Grundstück vermessen**: seine Größe in m², sein Umfang, die Länge jeder Seite im Plan (mit dem Werkzeug oder bei ausgewähltem Grundstück), Breite und Tiefe eines rechteckigen Grundstücks zum Eintippen, **„▭ Rechteck ums Haus“** mit einem Abstand in einem Tipp; die Länge jeder Seite des Grundstücks oder einer Fläche zum Eintippen (die nächste Ecke wandert mit, ein Rechteck bleibt ein Rechteck); die Liste der Flächen in der Palette mit ihren Größen und wie viel es von jedem Belag gibt.
- **Bearbeiten wie bei einem Raum**: Das Grundstück (an seinem Rand) und die Flächen (innen) werden mit dem Auswahl-Werkzeug angetippt, verschoben, ihre Ecken gezogen, eine Ecke mit Doppelklick auf eine Seite hinzugefügt und mit Doppelklick darauf entfernt, mit den Pfeiltasten verschoben, mit Entf gelöscht (Strg+Z holt sie zurück) oder mit dem Radiergummi; das Seitenfeld einer Fläche hat Name, Belag, Größe und Seiten. Beim Wählen des Werkzeugs kommt das ganze Grundstück ins Bild.
- **26 Dinge für den Garten** in der Bibliotheksgruppe „Außen“ (`yarddeco.js`): Hecke, Gartenbank, Gartentisch mit 4 Stühlen, Sonnenliege, Sonnenschirm, Kugelgrill, Gasgrill, Feuerschale (ihre Glut leuchtet mit ihrer Entität), Hochbeet, Pflanzkübel, Blumen, Pollerleuchte und Gartenlaterne (leuchten mit ihrer Entität), Trampolin, Sandkasten, Doppelschaukel, Pergola, Gewächshaus, Gartenhaus, Briefkasten, Vogeltränke, Wäschespinne, Trittsteine, Komposter, Lounge-Ecke und ein Gartenzwerg; wie die Bäume mit dem Erdreich aufgeschnitten.
- Import und Export einer Grundstücksbeschreibung nehmen die Flächen mit (`plot.areas`: Name, Belag, Punkte; `property.schema.json`).
### Verbessert
- Die Flächen der Räume im Plan und im Raum-Feld haben jetzt auch das Dezimalkomma („12,5 m²“, #527).
- Das Grundstück ist von `blocks.js` ins neue `plotui.js` umgezogen; reine Logik in `yard.js` (`tests/yard.test.mjs`), die 3D-Flächen in `yard3d.js`.

## [4.25.0] - 2026-10-26
### Neu
- **🚗 Auto und 🌱 Garten auf 🧺 Haushalt** (#533, vom Besitzer gewählt, Bild `docs/ideen-4.3/8-haushalt.jpg`). Das Auto: sein Ladestand mit Balken, „lädt mit 3,2 kW · voll um 17:30“, die Reichweite, „☀ Nur mit Sonne laden“ (der Modus pv / now von evcc oder ein Schalter). Der Garten: der Regen von heute oder morgen, wann zuletzt gegossen wurde, die Bodenfeuchte, „💧 10 min gießen“ je Bewässerungszone (das Add-on dreht sie nach Ablauf wieder zu, auch nach einem Neustart) und „■ Stopp“. Beide werden über ihre Namen gefunden oder in ⚙ → Reiter unten gewählt. Ventile lassen sich jetzt auch aus dem Plan schalten (`valve.open_valve` / `close_valve`).

## [4.24.0] - 2026-10-26
### Neu
- **🗣 Schalten per Sprache** (#532, vom Besitzer gewählt): Ein Befehl in der Sprachsuche (oder ins Suchfeld getippt) schaltet: „Licht im Wohnzimmer aus“, „Mach oben alle Lichter an“, „Rollläden in der Küche runter“, „Fernseher aus“, in allen 7 Sprachen. Lichter und Player an und aus, Rollläden hoch und runter (nie ein Garagentor), nur was nicht schon so ist, mit einem Ring an jedem. Beim ganzen Haus wird erst gefragt („✓ Ja, aus“); eine Frage bleibt eine Frage; die Sperre „Steuern“ wird beachtet.

## [4.23.0] - 2026-10-26
### Neu
- **🔔 Sag mir Bescheid** (#531, vom Besitzer gewählt, Bild `docs/ideen-4.3/8-haushalt.jpg`): Eine laufende Waschmaschine, ein Trockner oder eine Spülmaschine auf 🧺 Haushalt hat den Knopf „🔔 Sag mir Bescheid“; wenn sie fertig ist, schickt das Add-on eine Nachricht auf dem Weg aus ⚙ → Warnungen & Alarm (WhatsApp, Telegram, die Handy-App), auch wenn kein Bildschirm offen ist (es schaut jede Minute nach). „Immer Bescheid sagen“ in ⚙ → Reiter unten meldet jeden Durchlauf. Nie zweimal für einen Durchlauf; ein Wunsch wird nach einem Tag vergessen.

## [4.22.0] - 2026-10-26
### Neu
- **🔔 Die Klingel auf jedem Bildschirm** (#530, vom Besitzer gewählt, Bild `docs/ideen-4.3/6-klingel.jpg`). Wenn jemand klingelt, zeigt jeder Bildschirm in der Live-Ansicht die Kamera an der Tür mit „🔓 Tür öffnen“ und „✕ Schließen“, wacht auf und spielt einen Gong; nach zwei Minuten schließt es sich von selbst. Klingeln werden von selbst gefunden (ein Ereignis der Klasse `doorbell`, ein Binärsensor mit einem Namen wie Klingel), jede mit ihrer Kamera; ⚙ → 📱 Wandtablet → 🔔 Klingel wählt bis zu vier mit Kamera, Türöffner und Namen, und „🔔 Ausprobieren“ zeigt es auf diesem Bildschirm. Beim Öffnen der Tür wird noch einmal gefragt. Ein Benutzer oder Tablet kann davon ausgesperrt werden (🔒 Klingel-Fenster). Die Demo klingelt mit `?klingel=1`.

## [4.21.3] - 2026-10-25
### Verbessert
- **Flüssiger auf Tablets: Die Möbel werden im Live-Modus zusammen gezeichnet** (#138, vom Besitzer gewählt: „Tablet schneller“). Im Live-Modus ändert sich nichts an Möbeln, die mit nichts verbunden sind (keine Entität, keine LED, kein Abschnitt). Darum werden ihre gleich aussehenden Teile auf einer Etage jetzt als eins gezeichnet, das Grau des Sofas mit dem Grau des Regals. Das Musterhaus zeichnet seine Ansicht des ganzen Hauses mit etwa 1.180 statt 1.660 Zeichenaufrufen, mit demselben Bild (denselben Dreiecken). Zurück im Editor ist jedes Stück wieder einzeln und lässt sich verschieben.
### Repariert
- **Zahlen mit Dezimalkomma** (#527): Auf Deutsch haben die Strom-Übersicht, das Energiebild und die Watt an den Kabeln („☀ 3,20 kW“), die Zähler („🚰 1234,6 m³“) und die Werte-Schilder über den Geräten („🌡 21,4 °C“) jetzt ein Komma, wie die Seiten der Reiter-Leiste; auf Englisch bleibt der Punkt.
- **Die Demo bei Nacht** (#528): keine Uhrzeiten, die noch nicht gekommen sind („seit 11:02“ um 2 Uhr nachts ist jetzt gestern), die Sonne macht nachts keinen Strom (der Solarstrom folgt der Sonne am Himmel der Demo, die Batterie gibt, was das Haus braucht), und die Linie „🔋 Ladestand“ springt am Tag der Zeitumstellung um 2 Uhr nicht mehr.

## [4.21.2] - 2026-10-25
### Repariert
Gefunden, als Claude in der Nacht die offenen Punkte des Testprotokolls durchgespielt hat (die Demo in Chromium als PC, Tablet und Handy, manches im Add-on mit einem nachgebauten Home Assistant):
- **⚡ Energie: die Werte eines Balkens per Finger** (#519): Die Werte eines Balkens (ein Haus und ⚖ Vergleichen) waren nur ein SVG-Tooltip, den eine Maus nach einem Moment zeigt und ein Finger nie. Jetzt zeigt ein Tipp oder die Maus irgendwo auf einer Säule ein kleines Kästchen mit dem Tag (oder Monat) und den kWh, beim Vergleichen für jedes Haus; ein Tipp woanders hin räumt es weg (`bartip.js`).
- **🌡 Klima: „zu warm“ / „zu kalt“ mit Thermostat-Kreis** (#520): Seit dem Kreis (4.9.0) zeigte ein Raum, der zu warm oder zu kalt ist, das nirgends mehr an (die farbige große Zahl ist weg), stand aber unter „Nur mit Hinweis“. Jetzt sagt es ein Chip „🌡 zu warm“ (orange) oder „🌡 zu kalt“ (blau).
- **Geräteliste: „▶ läuft“ statt „▶ playing“** (#521): Ein Player ohne App zeigte den rohen Zustand von Home Assistant; jetzt die Wörter aus #492 („läuft“, „⏸ Pause“, „bereit“).
- **Suche: der Ring an einer Lampe unter ihrem Raum-Schild** (#522): Eine Deckenlampe sitzt genau unter dem Schild ihres Raums, das den Ring einer Antwort verdeckte („Ist oben noch Licht an?“). Solange Ringe zu sehen sind, werden die Raum-Schilder blass.
- **⚙ → 🎤 Sprachsuche** (#523): „🩺 Mikrofon-Test öffnen“ (und der Sprung zu einer Gruppe der Einstellungen) setzte das Ziel unter den festen Kopf des Fensters; jetzt steht es darunter. Links in den Fenstern sind in der Akzentfarbe statt im dunklen Blau des Browsers.
- **Live-Karte: Die Zahl neben dem Lautstärke-Regler geht mit** (#524).
- **Demo: die Stromzähler von ⚡ Rechnung mit Name und Stand** (#525).

## [4.21.1] - 2026-10-25
### Repariert
- **iPhone in der Home-Assistant-App: kein leerer Streifen mehr unter der Reiter-Leiste** (#517, der Besitzer: „ganz unten da ein bisschen Abstand … dieses ganze Zeug ein bisschen weiter nach unten verschieben“). Home Assistant hält den Streifen des Home-Balkens am iPhone unter dem Add-on frei, aber iOS gibt dem Add-on denselben Streifen noch einmal, obwohl sein Rahmen gar nicht bis zum unteren Rand reicht; so hielt die Reiter-Leiste (🏠 Haus, ☀ Heute, ⚡ Energie …) ihn ein zweites Mal frei. Das Add-on misst jetzt, was Home Assistant schon freihält, und lässt es weg; die Ansichts-Knöpfe, die Zeile mit Uhrzeit und Wetter und die Raum-Kacheln über dem 3D-Bild halten den Streifen nicht mehr frei, solange die Reiter-Leiste darunter liegt. Alles rückt etwa 30 pt nach unten, das 3D-Bild wird höher. Allein in Safari (oder in der Demo) geöffnet, hält die Leiste den Streifen frei wie bisher.

## [4.21.0] - 2026-10-24
### Neu
- **🔋 Ladestand auf ⚡ Energie** (#515, der Besitzer: „dass man den Batterieladezustand nachvollziehen kann in einer Art Diagramm … alles zusammen sehen oder nur einzeln … auch für unterschiedliche Häuser“). Eine neue Karte zeigt den Ladestand jeder Batterie über den Tag, die Woche, den Monat oder das Jahr, das oben auf der Seite gewählt ist: den Ladestand-Sensor von ⚡ Rechnung, jede Batterie des Plans mit einem Sensor in %, und den Ladestand-Sensor des Energie-Dashboards von Home Assistant. **„Zusammen“** zeichnet eine Grafik mit einer Linie je Batterie, **„Einzeln“** eine kleine Grafik für jede mit dem Band vom niedrigsten zum höchsten Ladestand und wann sie erreicht wurden. Ein Chip je Batterie zeigt ihren Ladestand jetzt und blendet sie mit einem Tipp aus oder wieder ein; ein Finger oder die Maus auf der Grafik zeigt die Uhrzeit und den Ladestand jeder Batterie dort. Die Wahl bleibt auf diesem Gerät (das Wandtablet merkt sich seine, das Handy seine). Ein Haus gewählt: seine Batterien; **„Alle Häuser“** und **„⚖ Vergleichen“**: die Batterien aller Häuser, jede in der Farbe ihres Hauses, der Name des Hauses davor. Ein Haus nur mit Batterie und ohne Zähler bekommt jetzt auch die Seite ⚡ Energie.
- Die Zahlen kommen aus der Langzeit-Statistik von Home Assistant (ein Tag in 5 Minuten, eine Woche und ein Monat stündlich, ein Jahr täglich; neuer Endpunkt `api/energy/levels`); ein Ladestand-Sensor ohne Statistik (kein `state_class`) wird bis zu einer Woche aus seinem Verlauf gelesen.
- Die Demo hat auch im Nachbarhaus eine Batterie.

## [4.20.0] - 2026-10-23
### Neu
- **Das 🎤 ohne https, Plug and Play** (#513, der Besitzer: „das muss ja einfach Plug and Play funktionieren … man kann ja nicht erwarten, dass jemand, der das installiert, noch eine HTTPS-Verbindung drauf macht“). Browser geben einer Seite das Mikrofon nur über https, und keine Seite kommt daran vorbei (Home Assistants eigenes Assist-Fenster und andere Grundriss-Programme haben dieselbe Grenze). Das 🎤 der Tastatur (Gboard, Samsung, iPhone / iPad; am PC Windows + H, am Mac das Diktat) gehört zum Gerät und schreibt in jedes Feld, auch über http://. Wo die Seite also nicht selbst zuhören darf (http://, eine App mit eingebautem Browser wie Fully Kiosk oder die Home-Assistant-App ohne Assist) oder ihr Zuhören fehlschlägt, öffnet das 🎤 das Suchfeld mit der Tastatur und sagt, wie man auf diesem Gerät diktiert; was diktiert wurde, wird nach einer kurzen Pause von selbst gefragt (kein Enter), und am Tablet verschwindet die Tastatur, damit man die ganze Antwort sieht.
- ⚙ → 🎤 Sprachsuche: eine neue Wahl **„Nur das Diktat der Tastatur (geht auch ohne https)“**; „Automatisch“ heißt jetzt: der Browser, sonst Home Assistant Assist, sonst die Tastatur; eine Zeile sagt, wann die Tastatur benutzt wird. Der 🩺 Mikrofon-Test sagt „🎤 mit dem Diktat der Tastatur“, warum die Seite nicht selbst zuhören darf und, als Möglichkeit, was es erlauben würde (https).
### Repariert
- Der Tooltip des 🎤 („Sprachsuche über Home Assistant Assist“ und so weiter) wurde jedes Mal auf den einfachen zurückgesetzt, wenn die Texte der Seite neu gesetzt wurden.

## [4.19.1] - 2026-10-23
### Repariert
- **Das 🎤 hörte nichts** (#511, der Besitzer: „wenn ich aufs Mikrofon drauf drücke, dann hört er nichts … weder auf dem Tablet noch auf dem PC … und alles ist freigegeben“). Apps mit eingebautem Browser (Android WebView: Fully Kiosk, die Home-Assistant-App) haben die Spracherkennung von Chrome eingebaut, aber dort tut sie nichts: kein Start, kein Fehler, und das 🎤 sagte für immer „Ich höre zu …“. Solche Apps werden jetzt erkannt (User-Agent), die Erkennung des Browsers gilt dort als nicht funktionierend, und das 🎤 nimmt **Home Assistant Assist**. Ein Wächter deckt den Rest ab: Eine Erkennung, die nach 5 s (30 s, solange der Browser nach dem Mikrofon fragt) nicht gestartet ist, gilt auf diesem Gerät als nicht funktionierend (im Browser gemerkt), und mit „Automatisch“ hört stattdessen sofort Assist zu (dann wird Home Assistant gefragt, ob es das kann).
- Über **http://** erlauben Browser kein Mikrofon; das 🎤 sagte dann „Das Mikrofon ist gesperrt: erlaube es im Browser“, obwohl es nichts zu erlauben gab. Jetzt sagt es, dass die Seite https braucht und was zu tun ist.
- Das 🎤 bleibt da, wo es nicht zuhören kann (blass), und ein Tipp sagt **warum** (http, eine App ohne Assist, ein Browser ohne Erkennung, Assist nicht eingerichtet) mit einer Zeile „🩺 Mikrofon-Test öffnen“. Vorher fehlte es oder hörte für immer zu.
- Die Aufnahme für Assist wartet nicht mehr ewig, wenn kein Ton kommt („Vom Mikrofon kommt kein Ton“).
### Neu
- **🩺 Mikrofon-Test** in ⚙ → 🎤 Sprachsuche: was dieses Gerät ist und darf (https oder http, der Browser oder die App, die Erlaubnis für das Mikrofon, die Erkennung des Browsers, Assist, welche das 🎤 nimmt), **1. Mikrofon prüfen** (ein Pegelbalken für 6 s, „Das Mikrofon … hört dich“ oder „kommt kein Ton an“, eine Auswahl der Mikrofone, je Gerät gemerkt und auch für Assist benutzt), **2. Erkennung prüfen** (was verstanden wurde, oder warum nicht; es versucht auch die Erkennung des Browsers noch einmal und merkt sich, wenn sie geht), unter jedem Fehler, was zu tun ist (Windows, Mac, Android, iPhone, Fully Kiosk, die Home-Assistant-App, https, ein Chrome-Flag für http), **📋 Ergebnis kopieren** (alles als Text zum Weiterschicken). Reine Logik in `voicediag.js` (Unit-Test), der Bildschirm in `voicecheck.js`.

## [4.19.0] - 2026-10-23
### Neu
- **Sprachsuche** (#509, der Besitzer: „so eine Sprachsuche … drauf drückt und dann sagen kann, welche Fenster sind offen? Und dann wird dir die Ansicht gezeigt …“). Ein 🎤 neben der 🔍 unten links (am Handy im Suchfeld): Sag „Welche Fenster sind offen?“, „Ist oben noch Licht an?“, „Wie warm ist es im Kinderzimmer?“ oder „Wie sieht es im Wohnzimmer aus?“, und die Ansicht geht dorthin: die Etage oder das ganze Haus, der Raum, ein Ring an jedem Ding der Antwort, die Antwort als Zeile („🪟 Fenster · offen: 2“) und eine Liste zum Antippen. „Sind alle Fenster zu?“ zählt die noch offenen auf oder sagt „✓ Fenster: alle zu“; „Wie warm ist es?“ färbt die Räume nach Temperatur. Eine ins Suchfeld getippte Frage wird genauso beantwortet (eine Zeile „💬 …“, Enter). Keine KI: bekannte Wörter in allen 7 Sprachen, die Namen der Räume, Etagen und Häuser der Pläne, der Rest des Satzes darf frei sein (`voicequery.js`, getestet). Es zeigt nur, es schaltet nichts.
- **Codewörter** in ⚙ → 🎤 Sprachsuche: „Wenn ich sage … → meine ich …“, ein oder mehrere Räume, eine Etage oder ein Haus, auch aus einem anderen Haus („Wohnzimmer der Eltern“), für alle oder einen Benutzer („mein Zimmer“).
- **Welche Erkennung**: die eigene des Browsers (Chrome, Edge, Safari; die Aufnahme geht an Google oder Apple) oder, wo es keine gibt (die Home-Assistant-App auf Android, Fully Kiosk, Firefox), **Home Assistant Assist** (Whisper oder Home Assistant Cloud): Das Add-on nimmt 16-kHz-Ton auf und lässt Assist daraus Text machen (`api/voice`, `api/voice/stt`, `voice.py`, getestet). Die Einstellungen sagen, was auf diesem Gerät geht und wie man Assist einrichtet. Auch in der Docker-Version (#489).
- Neue Sperre **„Sprachsuche (🎤)“** je Benutzer; der Server lehnt auch `api/voice/stt` ab.

## [4.18.0] - 2026-10-23
### Neu
- **Eine Seite in eigener Fassung je Benutzer** (#507, der Besitzer: „bei unterschiedlichen Benutzern unterschiedliche Sachen anzeigen“; Bilder `docs/ideen-4.18/`). Jede Seite der Reiter-Leiste (Heute, Energie, Klima, Kameras, Musik & TV, Haushalt, Abläufe, Familie und die eigenen Seiten) kann neben der normalen („👪 Für alle“) bis zu sechs eigene **Fassungen** haben, z. B. „🧒 Kinder“ nur mit dem Kinderzimmer auf 🌡 Klima, oder „📟 Tablet Flur“. Jede Fassung hat ihre eigenen Karten (Reihenfolge, ausgeblendete Karten, eigene Karten, Abschnitte, Größen, Breiten); jeder Benutzer bekommt je Seite eine Fassung, wer keine hat, sieht „Für alle“.
- In ✎ *Bearbeiten* eine lila Leiste **🗂 Fassung** unter der Bearbeiten-Leiste: ein Chip je Fassung (ein Tipp bearbeitet diese), **＋ Neue Fassung** (Name, Symbol, Start mit einer Kopie einer Fassung oder leer, wer sie bekommt), wer die gewählte Fassung sieht, **⚙ Einstellen** (Name, Symbol, Benutzer, 🗑 löschen: ihre Benutzer sehen wieder „Für alle“).
- **👁 Ansehen als …**: der Bildschirm so, wie ein Benutzer ihn sieht, mit seinen Fassungen und Reitern, bis „✕ Zurück“ in der Leiste oben.
- **👥 Wer sieht was**: eine Tabelle Benutzer × Seiten, in jeder Zelle „Für alle“, eine Fassung oder „aus“ (der Reiter ist nicht in der Leiste dieses Benutzers); auch in ⚙ → 👥 Benutzer. Eine Sperre, die einen Reiter wegnimmt, zeigt 🔒. In den Benutzer-Zeilen von ⚙ → 👥 Benutzer eine Auswahl der Fassung neben jedem Reiter, der Fassungen hat.
- Eine Fassung ist keine Sperre: Was ein Benutzer nicht darf, sagen wie bisher die Sperren in ⚙ → 👥 Benutzer.
- Gespeichert in den Einstellungen (`pageVariants`) und je Benutzer in `userTabs.<user>.variants` (auch in `users.json` gemerkt); `api/me` gibt einem Benutzer seine Fassungen; das Löschen einer eigenen Seite nimmt ihre Fassungen mit. Auch in der Docker-Version (#489).

## [4.17.0] - 2026-10-23
### Neu
- **Home Assistant Container (Docker, ohne Supervisor)** (#489, gewünscht von einem Nutzer: „I run Home Assistant as a Docker container … Please support Home Assistant Container“). 3D Floorplan läuft jetzt auch als eigener Container neben Home Assistant: `container/Dockerfile`, `container/docker-compose.yml` und die Schritte in `container/README.md`. Es spricht mit einem langlebigen Zugangstoken (`HA_TOKEN`) unter `HA_URL` mit Home Assistant. Ohne Ingress meldet sich, wer die Seite öffnet, mit seinem Home-Assistant-Benutzer auf der Anmeldeseite von Home Assistant an; das Add-on merkt sich ein eigenes signiertes Cookie (30 Tage, verlängert bei Benutzung), das Token der Anmeldung von Home Assistant wird sofort zurückgegeben. Kopfzeilen, die Ingress schicken würde, zählen dann nichts, und ein in Home Assistant abgeschalteter oder entfernter Benutzer ist sofort draußen. Administratoren und die Benutzer in `EDITORS` dürfen bearbeiten, wie im Add-on. Die obere Leiste hat **Abmelden**. Im Add-on ändert sich nichts. Die Dashboard-Karte braucht weiter den Supervisor; ein *Webseite*-Dashboard zeigt stattdessen die Seite. Die CI baut das Image und prüft seine Anmeldung.

## [4.16.0] - 2026-10-22
### Verbessert
- **Leistungssensoren (W) zählen auch als Zähler, egal ob W oder kWh** (#503, der Besitzer: „kannst du es nicht einfach so machen, dass es egal ist ob W oder kWh, weil oben geht es ja auch“). Home Assistant merkt sich von jedem Leistungssensor mit `state_class` einen zeitgewichteten Mittelwert je Stunde, Tag und Monat; die Seite ⚡ Energie zählt jetzt Mittelwert × Stunden als kWh, auch für die Tage davor. Die Listen „Zähler für den Verlauf“ bieten W-Sensoren für Netz, Sonne und Batterie an. **⤵ Von oben übernehmen** nimmt einen Zähler in kWh des Geräts, wenn es einen gibt, sonst den Leistungssensor selbst; eine Art, die schon einen Zähler hat, bekommt nichts dazu (sonst würde dieselbe Energie doppelt zählen, z. B. ein Netzzähler in kWh und die Netzleistung des Wechselrichters). **＋ Zähler anlegen** wird nur für einen Sensor angeboten, von dem Home Assistant keine Statistik hat. Ein Sensor, der in beide Richtungen misst (+/−), wird nicht genommen (Bezug und Einspeisung derselben Stunde würden sich aufheben).

## [4.15.0] - 2026-10-22
### Neu
- **⤵ Von oben übernehmen: die Zähler der Seite ⚡ Energie aus den Leistungssensoren** (#501, der Besitzer: „einen Knopf …, dass es von oben, was ich eingestellt habe, nach unten auch übernommen wird“). „Zähler für den Verlauf“ braucht Zähler in kWh (die nur steigen), der Strom-Editor oben hat Sensoren in W, darum bot die Liste sie zu Recht nicht an. Der neue Knopf sucht für jeden oben eingestellten Sensor (Netz, Solar, Batterie laden / entladen) seinen Zähler: einen daraus gemachten „Integral“-Helfer von Home Assistant oder einen Zähler in kWh desselben Geräts mit passendem Namen (eine Summe, nicht die des Tages), und nimmt ihn. Wo es keinen gibt, legt **＋ Zähler anlegen** über den Einrichtungsablauf von Home Assistant den Helfer „Integral“ an (W → kWh) und nimmt ihn; er zählt ab dann. Je Art sagt eine Zeile, was passiert ist. Ein Sensor, der in beide Richtungen misst (+/−), bekommt nur einen Zähler, den sein Gerät hat. Server: `counters.py` (getestet), `api/energy/counters`, `api/energy/counter` (nur Bearbeiter).
### Repariert
- **Das Backup sichert jetzt auch die Pinnwand und die Alarm-Einstellungen** (#500, der Besitzer: „sichert das Backup auch alles … auch das, was wir nun neu gemacht haben?“). „Backup herunterladen“ und die automatischen Backups enthielten die Häuser, die Einstellungen (Seiten, Abschnitte, eigene Karten, Anwesenheit …), Bilder und 3D-Modelle, aber nicht die Zettel der Pinnwand, die Einstellungen des Urlaubs-Alarms und der Alarm-Nachrichten. Die sind jetzt drin (`extras`) und kommen beim Zurückspielen wieder; der Code des Alarms und die CallMeBot-Schlüssel bleiben aus der Datei heraus und behalten ihren aktuellen Wert. Ältere Backups werden wie bisher zurückgespielt.

## [4.14.0] - 2026-10-22
### Neu
- **Knöpfe so, wie man sie will** (#495, der Besitzer: „mehr Möglichkeiten, Buttons anzupassen“; Bild `docs/ideen-4.9/7-knoepfe.jpg`). Die eigene Karte *🔘 Knopf* bekommt in *Karte einstellen*: ein **Symbol** (20 zur Wahl oder automatisch), die **Farbe, wenn an** (sieben oder die eigene Farbe der Lampe), die **Form** (▢ Kachel, ◯ Rund, ▭ Pille, Nur Symbol) und **Größe** (S, M, L, XL), was er **zeigt** (Name, Zustand, die Helligkeit als Balken, seit wann: „seit 2 Std.“), was ein **Tipp** tut (an / aus, das Fenster mit der Bedienung, eine Seite öffnen, nichts) und was **langes Drücken** tut (nichts, das Fenster mit der Bedienung, das eigene Fenster von Home Assistant mit dem Verlauf). Ein Knopf kann jetzt auch ein Thermostat, ein Warmwasserbereiter, ein Schloss oder ein Saugroboter sein (ein Tipp öffnet sein Fenster).
- **Das Fenster mit der Bedienung** eines Geräts (`ctlwindow.js`): an / aus, die Helligkeit, Farben und Effekte einer Lampe, der Kreis eines Thermostats, ▲ ■ ▼ und Stellung eines Rollladens, 🔒 / 🔓 eines Schlosses, die Knöpfe eines Players, Ventilators, Saugroboters oder Alarms, eine Szene oder ein Skript zum Starten, *Details* in Home Assistant.
- Die Live-Zustände sagen, wann sich ein Zustand zuletzt geändert hat (`lc`, Sekunden), für „seit wann“.
- Demo: eine eigene Seite *🔘 Knöpfe* mit Knöpfen in jedem Aussehen.
### Repariert
- Die Geräteliste von *Karte einstellen* quetscht ihre Zeilen nicht mehr, wenn das Fenster lang ist.
- CI: Der Browser-Test versucht Chromium zuerst ohne zusätzliche Ubuntu-Pakete (das Runner-Image hat ihre Bibliotheken); ein hängendes `apt-get update` wird vor dem nächsten Versuch gestoppt, statt ihn zu blockieren.

## [4.13.0] - 2026-10-22
### Neu
- **Die Kalender-Karte: mehrere Kalender, jeder in seiner Farbe, und „＋ Termin“** (#495, der Besitzer: „verschiedene Kalender … zusätzlich eine Karte einfach mit Terminkalendern“; Bilder `docs/ideen-4.9/5-kalender.jpg`, `6-kalender-einstellen.jpg`). Eine neue Art eigener Karte *📅 Kalender* (✎ → *＋ Karte*): beliebige Kalender von Home Assistant anhaken und jedem eine Farbe geben (blau, orange, grün, rot, lila, grau); dazu die Zeitspanne (heute + morgen, 7, 14 oder 31 Tage) und die Ansicht: **▦ Woche** (eine Spalte je Tag, die Termine als farbige Blöcke), **☰ Liste** (nach Tagen), **🗓 Monat** (der Monat mit einem Punkt je Termin, ein Tipp auf einen Tag listet ihn auf) oder **Nur nächster Termin** (groß, die zwei danach darunter). Ein Chip je Kalender zeigt, welche Farbe welche ist. **＋ Termin** auf der Karte trägt einen neuen Termin direkt in einen ihrer Kalender ein (Titel, Kalender, Tag, ganztägig oder von / bis; `calendar.create_event` von Home Assistant, für Kalender, die neue Termine annehmen, wie Local Calendar, Google oder CalDAV); die Karte zeigt ihn sofort. Mehrere Kalender-Karten sind möglich, z. B. eine nur mit Annas Kalendern. Die Termine kommen aus `api/calendar/events` (bis zu 10 Kalender und 42 Tage, 5 Minuten gemerkt, frisch nach einem neuen Termin); die Regeln in `calcard.js` (getestet), dieselben in `boards.py`; `controls.py` lässt nur einen Titel, die Daten oder Uhrzeiten (mit Zeitzone) und ein Ende nach dem Anfang durch.
- Demo: ☀ Heute hat eine Kalender-Karte „Diese Woche“ mit den Kalendern Familie, Arbeit Anna, Schule und Geburtstage.

## [4.12.0] - 2026-10-22
### Neu
- **Wer wirklich zu Hause ist** (#495, der Besitzer: „ob jetzt wirklich eine Person im Haus ist … mit dem Handy, dass es sich mit dem WLAN verbindet“; Bild `docs/ideen-4.9/4-anwesenheit.jpg`). Auf 👨‍👩‍👧 Familie listet die Karte jeder Person auf, was sagt, wo sie ist, jeweils mit Uhrzeit und grün (zu Hause) oder grau (weg): das Handy im WLAN des Routers (ein device_tracker von FRITZ!Box, UniFi, Ping …), GPS der Home-Assistant-App, der WLAN-Name, den die App meldet (`sensor.<phone>_wifi_connection` / `_ssid`), und der Raum (Bermuda / ESPresense: `sensor.<phone>_area` / `_room`). Über den Personen *n Personen zu Hause* mit ihren Namen und Räumen, daneben *Wer ist wo im Haus* (die Räume mit dem Handy einer Person oder mit Bewegung / Anwesenheit). In ⚙ → *Reiter unten* → *Wer ist zu Hause*: zu Hause, wenn Home Assistant es sagt (wie bisher), wenn eine Quelle es sagt oder wenn zwei es sagen (sicherer), und die Namen des WLANs zu Hause (`settings.presence`). Die Quellen kommen mit `api/family` (`pages.person_sources`), die Regel steht in `family.js` (getestet).

## [4.11.0] - 2026-10-22
### Neu
- **Abschnitte auf den Seiten, wie die „Abschnitte“ eines Home-Assistant-Dashboards** (#495, der Besitzer: „dass ich so Kartenabschnitte frei auf dem Dashboard platzieren kann mit so Abschnitten“; Bild `docs/ideen-4.9/3-abschnitte.jpg`). In ✎ macht der neue Knopf *＋ Abschnitt* einen Abschnitt mit Name, Symbol und Breite (normal: eine Spalte Karten, breit: zwei); ⠿ zieht eine Karte in einen Abschnitt, zwischen Abschnitte und wieder darüber; ein Abschnitt hat ‹ › zum Verschieben, ✏️ zum Umbenennen und 🗑 zum Entfernen (seine Karten stehen wieder darüber). **Die Ecke ↘** jeder Karte in ✎ macht sie breiter oder schmaler (eingebaute Karten: `widths`, eigene Karten: ihre Breite). Geht auf jeder Seite, eingebaut oder eigen, für alle gespeichert (`pageLayouts.<page>.sections`, `.widths`; die Regeln in `sections.js`, getestet, dieselben in `boards.py`). *Wie am Anfang* entfernt auch die Abschnitte und Breiten.

## [4.10.0] - 2026-10-22
### Neu
- **⚖ Vergleichen: der Strom mehrerer Häuser in einer Grafik** (#495, der Besitzer: „wenn man mehrere Häuser hat mit unterschiedlichen Stromsensoren, dass es dann auch in einer Grafik irgendwie zu sehen ist“; Bild `docs/ideen-4.9/2-strom-haeuser.jpg`). Auf ⚡ Energie mit mehr als einem Haus ein Chip *⚖ Vergleichen* neben *Alle zusammen*: jedes Haus mit seinen eigenen Zählern (⚡ Rechnung; das erste Haus ohne eigene nimmt die des Energie-Dashboards von Home Assistant, ein späteres keine, damit nichts doppelt zählt), jedes in seiner Farbe: eine Kachel je Haus (kWh im Zeitraum, die Leistung jetzt) und die Summe, heute eine Linie je Haus durch die Stunden, Woche / Monat / Jahr ein Balken je Haus und Tag / Monat, die Leistung jedes Hauses jetzt, die Kosten jedes Hauses. Eine einzige Anfrage an die Statistik von Home Assistant für alle Häuser (`energycompare.js`, die Regeln in `energyhistory.js`, getestet).
- **Verlaufs-Karte mit mehreren Sensoren** (#495): Die eigene Karte *Verlauf* nimmt bis zu sechs Sensoren (`more`), jeder eine Linie in seiner Farbe auf einer Skala, mit Legende und dem Wert jetzt, z. B. die Leistungssensoren jedes Hauses.
- Demo: Das Nachbarhaus hat einen eigenen Zähler, Preis und Leistungssensor, so zeigt *⚖ Vergleichen* beide Häuser.
### Repariert
- CI: Der Browser-Test scheitert nicht mehr vor dem Start, wenn ein Paket-Server des GitHub-Runners mit 403 antwortet oder hängt (diese Quelle wird weggelassen, ein neuer Versuch wartet, bis das hängende apt-get die Paket-Sperre loslässt).

## [4.9.0] - 2026-10-22
### Neu
- **Das Thermostat als Kreis wie in Home Assistant** (#495, der Besitzer: „wie in Home Assistant selbst mit so einem Kreis, wo man Plus und Minus machen kann … Heizen, Auto und Aus“; Bild `docs/ideen-4.9/1-thermostat.jpg`). Auf 🌡 Klima zeigt jeder Raum mit Thermostat einen Kreis: der Sollwert in der Mitte, die Temperatur jetzt auf dem Ring; den Knopf ziehen (oder auf den Ring tippen) oder − / + benutzen (mehrere Tipps werden ein Aufruf); darunter die Modi, die das Gerät anbietet (🔥 Heizen, ❄️ Kühlen, ⟳ Auto, 💧 Entfeuchten, 🌀 Lüfter, ⏻ Aus), seine Voreinstellungen (Komfort, Eco, Abwesend …) und Lüfterstufen. **Groß oder klein**: In ✎ macht der Knopf ⤡ den Kreis eines Raums klein (Kreis, − / + und die Modi als Symbole daneben), ⤢ wieder groß, für alle (`pageLayouts.<page>.sizes`). Die eigene Karte „Thermostat“ zeichnet denselben Kreis, mit *Größe des Kreises: Groß / Klein* in ihren Einstellungen. Ein Warmwasserbereiter zeigt seinen Sollwert auf dem Kreis, ohne ihn zu stellen. Die eigene Temperatur des Raums steht darunter, wenn sie von der des Thermostats abweicht.

## [4.8.2] - 2026-10-22
### Repariert
- **Tablets langsam, seit alles in einem Programm ist** (#494, der Besitzer: „kann sein, dass irgendwie die Performance darunter gelitten hat“). Gemessen in der Demo mit Sensoren, die sich viermal pro Sekunde ändern: Die Arbeit je Änderung ging von etwa 10 auf 3 ms auf ☀ Heute herunter, von 7 auf 1–2 ms auf den anderen Seiten und von 8 auf 6 ms auf 🏠 Haus.
  - Ein Zustand von Home Assistant zeichnet jetzt **ein** neues Bild des 3D-Bilds, statt es 15 Sekunden lang mit voller Geschwindigkeit laufen zu lassen: Ein Leistungssensor, der alle paar Sekunden meldet, hielt ein Tablet den ganzen Tag bei 60 Bildern pro Sekunde. Das Bild anfassen, eine Tür oder ein Rollladen in Bewegung und der Stromfluss laufen weiter flüssig.
  - Solange eine Seite der Reiter-Leiste über dem Haus liegt, wird das Haus (Raum-Kacheln, Schilder, Lampen, Etagen-Karten …) nicht mehr bei jeder Änderung aufgefrischt; es holt das nach, wenn es wieder zu sehen ist. Die Warnungen bleiben live.
  - ☀ Heute zeichnet nur die Karte, deren Inhalt sich geändert hat (ein neuer Stromwert: nur *Strom jetzt*), und das Raster einer Seite misst seine Karten alle auf einmal statt eine nach der anderen; hat sich nichts geändert, wird gar nichts gemessen.
  - Die Geräte einer Etage werden einmal je Änderung ermittelt, nicht noch einmal für jeden Raum.

## [4.8.1] - 2026-10-22
### Repariert
- **Zustände auf Englisch in der Geräteliste** (#492, beim Prüfen der Demo gefunden): Ein Saugroboter sagte „docked“, ein Anwesenheitssensor „on“. Die Geräteliste, die Schilder über den Geräten und die Zustandszeilen sagen jetzt „An der Station“, „An“ / „Aus“, „zu Hause“ / „unterwegs“, bei einem Player „läuft“ / „Pause“, bei einer Kamera „bereit“ und den Zustand einer Alarmanlage in der Sprache der Seite; andere Zustände bleiben so, wie Home Assistant sie sagt.
- Demo: Die Standbilder der Kameras tragen nicht mehr den Namen der Kamera, der auf der Kamera-Seite hinter dem Namen hervorschaute.

## [4.8.0] - 2026-10-22
### Neu
- **🎵 Musik & TV** (#490, Paket 3 von 3 aus dem Wunsch des Besitzers „kannst du die anderen reiter auch machen“, Bild `docs/ideen-4.3/7-musik.jpg`): eine Karte je Player mit seinem Raum, was läuft, seinem Bild (über das Add-on: `api/media/<player>/picture`), ⏮ ⏯ ⏭, an / aus, Quelle und Lautstärke; **Alles stopp**; **Räume zusammen** (`media_player.join` / `unjoin`, für Player, die das können); **Radiosender** als Knöpfe (⚙ → *🗂 Reiter unten*: ein Name und ein Stream oder eine `media-source://`-Adresse; ein Tipp fragt, auf welchem Player, `media_player.play_media`).
- **🧺 Haushalt** (#490, `8-haushalt.jpg`): Waschmaschine, Trockner und Spülmaschine über ihre Namen gefunden (oder in ⚙ gewählt): ihr eigener Zustand, Programm, Endzeit und Fortschritt, oder, nur mit einer Steckdose, *läuft seit* / *fertig seit* aus dem Verlauf von Home Assistant (das Add-on entscheidet: `household.py`, `api/household`); **✓ Ausgeräumt** für jeden Bildschirm und eine Zahl am Reiter, solange eine fertig ist; die Saugroboter; die **Einkaufsliste** von Home Assistant (`todo.*` über `api/todo`: abhaken, hinzufügen, leeren; jeder darf); die Müll-Karte von ☀ Heute.
- Reiter können eine Zahl tragen (die fertigen Maschinen des Haushalts).

## [4.7.0] - 2026-10-21
### Neu
- **Vollbild für einen Benutzer fest an, nur ein Code beendet es** (#487, Wunsch des Besitzers: „dass der Benutzer den Vollbildmodus sozusagen dauerhaft anhat und ihn selbst nicht deaktivieren kann … nur mit einem Code“). Benutzer-Fenster → ⚙ des Benutzers → *🔒 Gesperrt* → **Vollbild verlassen**; unter den Benutzern der **Code für das Vollbild** (4 bis 8 Ziffern, einer für alle Bildschirme, vom Add-on verschlüsselt in `fullscreen.json` gemerkt, `api/fullscreen`). Dieser Bildschirm zeigt ein Blatt *Tippen für Vollbild*, bis er im Vollbild ist; im Vollbild heißt der Knopf rechts 🔒 *Vollbild beenden* und öffnet ein Tastenfeld: Ein falscher Code wird abgelehnt (5 falsche: alle warten 5 Minuten), der richtige beendet es, bis ⛶ wieder getippt wird, die Seite neu geladen wird oder 10 Minuten lang niemand den Bildschirm berührt. Wer es anders verlässt (Esc, Wischen, die Zurück-Taste), bekommt sofort das Blatt zurück; Chrome hält auch Esc fest. Ein Browser, der das Vollbild verweigert, wird nie ausgesperrt. Geht am besten zusammen mit Bildschirmfixierung (Android), Geführtem Zugriff (iPad) oder einem Kiosk-Browser, weil keine Webseite die Home-Taste aufhalten kann. Die Demo zeigt es mit `?vollbild=1` (Code 1234).

### Verbessert
- Im Vollbild heißt der Knopf rechts in der Leiste **Vollbild beenden**.

## [4.6.0] - 2026-10-21
### Neu
- **Die Seiten der Reiter-Leiste angeordnet wie ein Home-Assistant-Dashboard** (#484, Wunsch des Besitzers: „dass ich als Admin die einzelnen Dashboards bearbeiten kann wie im HA-Dashboard“; seine Wahl nach den Beispielbildern in `docs/ideen-4.6/`: alles davon, für alle gleich). Bearbeiter bekommen **✎ Bearbeiten** in der Leiste jeder Seite (☀ Heute, ⚡ Energie, 🌡 Klima, 📷 Kameras, ▶ Abläufe, 👨‍👩‍👧 Familie): eine Leiste oben, jede Karte mit **⠿** (an einen anderen Platz ziehen) und **👁** (ausblenden), **↺ Wie am Anfang**, **✓ Fertig**. Die Karten rücken zusammen wie eine Mauer.
- **Eigene Karten, zwölf Arten**: Knopf (Szene, Skript oder Gerät mit einem Tipp), Schalter, Wert, Verlauf (eine Linie über 6 h, 24 h, 7 oder 30 Tage aus dem Verlauf von Home Assistant), Licht (an / aus, Helligkeit), Thermostat (− / +), Rollladen (▲ ■ ▼), Kamera, Mehrere Geräte, Raum (wie eine Raum-Kachel), Text und Fertige Karte (Wetter, Müll, Pinnwand … von ☀ Heute). „＋ Karte hinzufügen“ → die Art → das Gerät aus einer Liste, die beim Tippen sucht (nur passende Geräte), Name, Breite (normal, breit, sehr breit, ganze Reihe), Zeitspanne und Farbe, mit Vorschau; ⚙️ ändert eine eigene Karte, 🗑 löscht sie.
- **Eigene Seiten**: Im Bearbeiten-Modus macht **🗂 Reiter** die Leiste zum Editor: die Reiter in ihre Reihenfolge ziehen, **＋ Seite** macht eine eigene Seite (Name, Symbol, leer, mit den Geräten eines Bereichs oder mit den Karten von ☀ Heute, ihr Platz in der Leiste), ein Tipp auf eine eigene Seite benennt sie um oder löscht sie. Eigene Seiten lassen sich wie die anderen je Benutzer abhaken (⚙ → Benutzer & Tablets).
- Das Add-on merkt sich das in den Einstellungen (`pageLayouts`, `customTabs`, `tabOrder`, geprüft in `boards.py`) und fragt Home Assistant nach dem Verlauf für eine Karte „Verlauf“ (`api/history`, 2 Minuten gemerkt).

## [4.5.0] - 2026-10-21
### Neu
- **🌡 Klima** (#483, Paket 2 von 3 aus dem Wunsch des Besitzers „kannst du die anderen reiter auch machen“): eine Karte je Raum mit seiner Temperatur (blau, wenn zu kalt, orange, wenn zu warm), dem Sollwert seines Thermostats mit − / + (mehrere Tipps werden ein Aufruf), ob er heizt oder kühlt, der Luftfeuchte, der Luft (CO₂: „Luft gut“ oder „Lüften“ ab der dritten Stufe der CO₂-Farbskala, normal 1200 ppm) und einem offenen Fenster oder einer offenen Tür beim Heizen, mit **Heizung aus**; *Alle Räume* / *Nur mit Hinweis*; darunter die Thermostate und Warmwasserbereiter in keinem Raum (das Warmwasser einer Wärmepumpe) und ein Tipp. Ein Tipp auf den Namen eines Raums zeigt ihn im Haus.
- **▶ Abläufe** (#483): ein großer Knopf je Szene, Skript und Taste von Home Assistant (✓, wenn gestartet; ⚙ → *🗂 Reiter unten* wählt sie aus, keine angehakt: jede Szene und jedes Skript), und die zwei Prüfungen **Ich gehe** und **Gute Nacht**: Bevor sie starten, zeigen sie, was noch offen oder an ist (Fenster und Türen, Lichter, ein Fernseher oder Lautsprecher, der spielt, ein offenes Schloss), mit **Alles aus** (Lichter und Player aus, dann der Ablauf, der in ⚙ mit der Prüfung verbunden ist) und **Trotzdem starten** (nur dieser Ablauf). Bearbeiter können die Automationen von Home Assistant an- und ausschalten (nicht bearbeiten).
- **👨‍👩‍👧 Familie** (#483): jede Person von Home Assistant mit Bild (oder einem farbigen Buchstaben), wo (zu Hause, eine Zone, weg), seit wann und der Akku des Handys (der Akkusensor des Handys aus dem Tracker der Person, rot unter 20 %), daneben die **Pinnwand**: Zettel für alle, vom Add-on gemerkt (`pinboard.json`, höchstens 30, der älteste fällt weg), mit wer ihn geschrieben hat und wann, vier Farben, ✕ nimmt einen ab (jeder darf, wie bei einer echten Pinnwand zu Hause), **auch aufs Handy schicken** über den Weg von *Benachrichtigung bei Alarm*, wenn der eingerichtet ist. Die neuesten Zettel stehen auch auf ☀ Heute (ein Tipp führt zur Familienseite).
- Ein Benutzer, der nicht schalten darf (Sperre *Steuern*), bekommt keine Klima- und keine Abläufe-Seite; jede Seite lässt sich wie die anderen je Benutzer abhaken.
- Das Add-on fragt Home Assistant nach den Personen mit ihren Handys (`api/family`, eine Minute gemerkt) und ihren Bildern (`api/family/<person>/picture`, nur die selbst hochgeladenen Bilder von Home Assistant und sein `www`-Ordner), merkt sich die Zettel (`api/pinboard`), lässt `automation.turn_on` / `turn_off` für Bearbeiter durch und schickt die Sollwerte der Warmwasserbereiter an die Seite.

## [4.4.0] - 2026-10-21
### Neu
- **☀ Heute, die Startseite der Reiter-Leiste** (#481, Wunsch des Besitzers: „kannst du die anderen reiter auch machen“, Paket 1 von 3): Uhrzeit und Datum groß, das Wetter jetzt und die nächsten fünf Tage (die Vorhersage von Home Assistant), die Termine von heute und morgen aus den Kalendern, die nächste Müllabfuhr aus einem eigenen Kalender, wer zu Hause ist (und wo, nach Zone), **Im Haus** mit dem, was einen Blick braucht (Türen und Fenster offen, Lichter an, die Alarmanlage scharf, Batterien schwach, Geräte offline; ein Tipp führt im Haus dorthin) und der Strom jetzt (ein Tipp öffnet ⚡ Energie). ⚙ → **🗂 Reiter unten** wählt die Kalender (keiner angehakt: alle) und den Müll-Kalender; der Schalter der Leiste ist auch dorthin umgezogen.
- **⚡ Energie, der Verlauf** (#481): heute nach Stunden, eine Woche oder ein Monat nach Tagen, ein Jahr nach Monaten, aus der Langzeit-Statistik von Home Assistant: verbraucht, von der Sonne, aus dem Netz, eingespeist, wie viel das Haus selbst gemacht hat (%), was es gekostet hat, Balken mit dem Anteil von Sonne und Batterie und dem aus dem Netz, die Geräte, die am meisten verbraucht haben (die Geräte des Energie-Dashboards), Gas und Wasser; ‹ › geht in der Zeit zurück, jede Kachel im Vergleich mit dem Zeitraum davor (bisher: „gestern um die Zeit“). Mit mehreren Häusern ein Chip je Haus und **Alle zusammen** (jeder Zähler einmal gezählt).
- **Zähler und Preise je Haus** (#481): Bearbeiten → Strom-Editor → ⚡ Rechnung → **Zähler für den Verlauf**: die Zähler (kWh, Gas und Wasser in m³) und Preise dieses Hauses; leer: die des Energie-Dashboards von Home Assistant (das gibt es nur einmal, ein zweites Haus braucht hier also eigene). **⤵ Aus dem Energie-Dashboard übernehmen** kopiert sie herein.
- Das Add-on fragt Home Assistant nach den Zählern des Energie-Dashboards (`api/energy/meters`), ihrer Statistik (`api/energy/stats`), der Wettervorhersage (`api/forecast`, 15 Minuten gemerkt) und den Kalendern und ihren Terminen (`api/calendars`, `api/agenda`, 5 Minuten gemerkt); ein Benutzer, für den die Energie gesperrt ist, bekommt keine Energie-Seite, und der Server verweigert ihm die Daten.

### Verbessert
- Die Reiter-Leiste scrollt seitlich, wenn sie mehr Reiter hat, als hineinpassen (Handys).

## [4.3.0] - 2026-10-21
### Neu
- **Reiter-Leiste unten: das Add-on als einziges Dashboard, Schritt 1** (#479, Wunsch des Besitzers: „nur noch dieses Programm … keine anderen Dashboards mehr“): im Live-Modus eine Leiste ganz unten mit **🏠 Haus** (das 3D-Bild wie immer) und **📷 Kameras**, einer Seite mit jeder Kamera des Plans als große Kachel (Standbild, erneuert, solange die Seite offen ist), die mit Bewegung zuerst, die Bewegungsmelder darunter; ein Tipp zeigt die Kamera groß und live, mit *Alle Kameras*, *Im Plan zeigen* und dem eigenen Fenster von Home Assistant. Solange eine Seite offen ist, ruht das 3D-Bild (kein Zeichnen, wie bei ausgeschaltetem Bildschirm). Der Kamera-Knopf oben öffnet im Live-Modus diese Seite (im Editor bleibt die Ausklappliste). Keine Leiste beim Bearbeiten, in der Dashboard-Karte (außer gewünscht) oder wenn es nur das Haus gibt. Weitere Reiter folgen Schritt für Schritt (Heute, Energie für mehrere Häuser, Klima, Musik, Haushalt, Abläufe, Familie: Beispielbilder in `docs/ideen-4.3/`, Plan in `docs/PLAN-4.3.md`).
- **Reiter je Benutzer** (#479, „es soll ja aber auch noch administrativ verwaltet werden“): ⚙ → *👥 Benutzer & Tablets* → ⚙ eines Benutzers: ein Haken je Seite (*Reiter unten*) und *Fängt an mit* (der Reiter, mit dem der Bildschirm anfängt und zu dem er nach den Minuten von *Zurück zur Startansicht* zurückkehrt). Auch in `users.json` gemerkt. Ein Benutzer, der die Kameras nicht sehen darf (Sperre), bekommt keine Kamera-Seite. ⚙ → *Wandtablet* → *Reiter-Leiste unten* schaltet die Leiste für alle aus.
- **⛶ Vollbild** rechts in der Leiste, wo der Browser es erlaubt (auch in der Dashboard-Karte).
- **Ein Tablet einrichten** (⚙ → *Wandtablet* → *📱 Tablet einrichten*): die Schritte für eine Startseite im Vollbild ohne die Seitenleiste von Home Assistant, mit dem Text der Karte zum Kopieren.
- **Dashboard-Karte**: `tabs: true` zeigt die Reiter-Leiste in der Karte; `kiosk: true` macht ein Wandtablet daraus: Die Seitenleiste von Home Assistant und die obere Leiste des Dashboards werden für Benutzer ohne Admin-Rechte ausgeblendet (zum Ausprobieren; `?kiosk=off` in der Adresse hebt es auf). Beides im Editor der Karte unter *In der Karte zeigen*.

### Verbessert
- Die Demo hat keinen Live-Stream ihrer Kameras und sagt das jetzt sofort, so zeigt eine groß geöffnete Kamera gleich ihr Standbild.
- **Auf dem Weg in den HACS-Store**: Der Workflow *Validate* lässt die eigene Prüfung von HACS über dieses Repository laufen (täglich, bei jedem Push auf `main` und bei jedem Pull Request); was noch zu tun ist, und den Antrag an HACS, den nur der Besitzer stellen kann, steht in `docs/HACS-STORE.md`.

## [4.2.1] - 2026-10-21
### Verbessert
- **Eine Auswahlliste mit wenigen Möglichkeiten zeigt sie als Knöpfe** (#474): Die Live-Karte einer Auswahlliste (`input_select` / `select`, z. B. ein Hausmodus *Zu Hause / Abwesend / Urlaub / Nacht*) hatte nur eine Ausklappliste, *Urlaub* war also kein Knopf zum Antippen. Bis zu 6 Möglichkeiten stehen jetzt als Knöpfe nebeneinander wie die Voreinstellungen eines Ventilators, die gewählte hervorgehoben; längere Listen bleiben eine Ausklappliste. Ihre Kugel zeigt ☰ statt eines einfachen Punkts.
- **Messen: *Lichter Abstand* heißt jetzt *Innenmaß (Wand bis Wand)*** (Englisch: *Inside distance (wall to wall)*): Wunsch des Besitzers, der alte Name war ein Wort vom Bau. Dieselben einfachen Wörter in jeder Sprache.

### Repariert
- **Demo: Der Saugroboter war nicht zu finden** (#473): Er stand in der Küche genau unter der Treppe. Jetzt steht er vor der Küchenzeile. Der Hausmodus der Demo ist von der vollen Außenwand des Büros (neben den Schildern der Zähler) an seine Innenwand umgezogen.
- **Demo: keine Klimaanlage, die kühlt**: Das einzige Thermostat der Demo heizt (aus / heizen / auto), darum zeigte eine damit verbundene Split-Klimaanlage kein *Kühlen*, was für so ein Gerät richtig ist. Das Büro der Demo hat jetzt eine eigene Klimaanlage (kühlen, heizen, entfeuchten, Lüfter, auto, Voreinstellungen und Lüfterstufen), die kühlt und heizt.

## [4.2.0] - 2026-10-21
### Neu
- **Licht aus für das ganze Haus oder eine Gruppe von Räumen** (#471): Solange Lichter an sind, zeigt sich oben **💡 n an**. Ein Tipp listet **Ganzes Haus** und deine **Licht-Gruppen** (mehrere Räume zusammen, z. B. *Kinder* oder *Oben*), jede mit wie vielen ihrer Lichter an sind, 👤, wenn jemand in einem ihrer Räume ist, und **Aus**. Damit nichts aus Versehen ausgeht, fragt der erste Tipp nur (**Sicher? Aus**), der zweite innerhalb von drei Sekunden schaltet nur die Lichter dieser Zeile aus. Die Gruppen werden in ⚙ → **⭐ Schnellzugriff** → *Licht-Gruppen* eingerichtet (ein Name und die Räume, nach Etage angehakt). Am Handy ist der Knopf in der 📊-Liste.
- **Favoriten** (#471): die meistbenutzten Geräte und Szenen als Knöpfe am Anfang der Leiste unten im Live-Modus, vor den Raum-Kacheln (auch wenn die Raum-Kacheln aus sind). Ein Tipp startet eine Szene, ein Skript oder eine Taste oder schaltet ein Licht, einen Schalter, Ventilator, Rollladen oder Player um; eine leuchtende Lampe leuchtet in ihrer Farbe. Eingestellt mit **☆** auf der Karte eines Geräts im Live-Modus oder in ⚙ → *Schnellzugriff* → *Favoriten* (über den Namen hinzufügen, ↑ ↓, ×), höchstens 16. Ein Schloss oder eine Alarmanlage ist nie ein Favorit.
- **„Was ist noch an?“** (#471): Die Geräteliste (📋) hat den Filter **💡 An / offen**: Lichter, Schalter, Ventilatoren, Player und Saugroboter, die laufen, und offene Türen und Fenster.
- **Schwache Batterien fallen auf** (#471): **📋 Geräte · 🪫 n** wird orange, und ein Tipp öffnet die Liste bei **🔋 Batterie** mit den leersten zuerst.
- **Rückgängig nach dem Löschen** (#471): Im Editor zeigt sich sechs Sekunden lang **Gelöscht · ↶ Rückgängig**, nachdem etwas gelöscht wurde (mehreres auf einmal: *3 Teile gelöscht*); der Knopf holt es zurück, praktisch an einem Tablet ohne Strg+Z.
- **Alle Tasten auf einer Karte** (#471): **?** im Editor oder *⌨ Alle Tasten* unter *Steuerung* listet jede Taste (Werkzeuge, Rückgängig, Kopieren, Verschieben um 1 cm / 10 cm, Etagen …).
- **Zuletzt benutzt** (#471): Die zuletzt gesetzten Stücke stehen oben in der Möbel-Bibliothek (*Alle*, keine Suche), je Browser.

## [4.1.4] - 2026-10-20
### Repariert
- **Räume wurden im 2D-Plan mit Temp., Feuchte oder CO₂ schwarz** (#467): Die Farbe des Messwerts eines Raums wurde dem Plan als Zahl übergeben, die dort keine Farbe ist, darum wurde jeder Raum mit Sensor dunkelgrau oder schwarz gezeichnet statt in der Farbe seiner Temperatur, Feuchte oder seines CO₂ (in jedem Design). Jetzt zeigt der Plan die Farbe des Messwerts und *Normal* wie bisher die Farbe des Bodens.

## [4.1.3] - 2026-10-20
### Repariert
- **„Im Bild: Raum-Schilder“ schien in der Ansicht des ganzen Hauses nichts zu tun** (#464): In *Ganzes Haus* gibt es keine Raum-Schilder (über jedem Raum jeder Etage würden sie sich stapeln), und bisher zeigten sich dort stattdessen die Kugeln und Werte-Schilder der Geräte, wie bei *Geräte*. Jetzt zeigt das Bild des ganzen Hauses, wie der Besitzer es gewählt hat, mit *Raum-Schilder* nichts: keine Kugeln, keine Werte-Schilder, keine Raumnamen, nur die Etagen-Karten neben dem Haus (Räume, Lichter an, Fenster offen; ein Tipp öffnet die Etage). *Im Bild: Geräte* zeigt die Geräte im ganzen Haus wie bisher.

## [4.1.2] - 2026-10-19
### Repariert
- **„Im Bild: Raum-Schilder“ tat in der Demo nichts** (#462): Die Demo startet am PC oder Tablet im Bearbeiten-Modus, und Raum-Schilder und Raum-Kacheln zeigen sich nur im Live-Modus, darum änderte ein Tipp auf *Ansicht* → *Im Bild: Raum-Schilder* (oder *Raum-Kacheln*) nichts Sichtbares. Im Bearbeiten-Modus schaltet der Tipp sie jetzt ein und wechselt in den Live-Modus, wo sie zu sehen sind (auch im Add-on). Im Live-Modus schaltet er sie wie bisher ein und aus.
- **Die Demo hat, was fehlte** (#462): **🛡️ Sicherheit** spielt zwei aufgezeichnete Tage ab (gestern und heute bis jetzt) statt *Die Aufzeichnung konnte nicht geladen werden*; **Geräte → Batterie** listet die Batterien der Fenster-, Tür- und anderen Sensoren auf (zwei fast leer); **🗄️ Backup → Backup herunterladen** speichert die Häuser und Einstellungen der Demo als echte Backup-Datei des Add-ons (vorher verließ es die Demo zu einer Fehlerseite), ⬇ eines aufgezeichneten Tages speichert seine Datei; **Import** zeigt die Beispiele, und der KI-Prompt listet jede Geräteart auf; *Version → Jetzt prüfen (auch mit GitHub)* antwortet. Was nur das Add-on kann (ein Haus aus JSON bauen, ein Backup zurückspielen, ein Haus exportieren), sagt das, statt die Seite zu verlassen: *Häuser → Als Datei exportieren* ist jetzt ein Download-Link, keine neue Adresse.

## [4.1.1] - 2026-10-18
### Verbessert
- **Der Urlaubs-Alarm sperrt den Besitzer nicht aus** (#460): Benutzer, die bearbeiten dürfen, bekommen keinen Sperrbildschirm mehr, wenn er scharf ist. Stattdessen sagt **ein roter Streifen oben** im Bild *Urlaubs-Alarm wird scharf in … s*, *ist SCHARF · seit …*, welche Tür offen ist und die restlichen Sekunden, oder *ALARM*, und **ein roter Rahmen** läuft um den ganzen Bildschirm (bei Alarm blinkend); der Plan lässt sich wie gewohnt benutzen. Ein Tipp auf den Streifen (oder den 🛡-Knopf) öffnet das Tastenfeld zum Ausschalten. Wandtablets (Benutzer, die nicht bearbeiten dürfen) bekommen weiter den halb durchsichtigen Sperrbildschirm; *Nur ansehen* ist weg.
- **Woher jedes Nachrichtenziel kommt** (#460): Mit *Senden über* → *Benachrichtigungsdienst von Home Assistant* ist die Liste aufgeteilt in **📱 Home Assistant App (Handy)**, **🧩 In Home Assistant eingerichtet (Geräte & Dienste)** und **📄 Aus der configuration.yaml (alte Art)**, jede Zeile mit ihrem vollen Namen (`notify.…`) und, bei den in Home Assistant eingerichteten, der Integration (z. B. *Telegram-Bot*).
### Neu
- **Der eigene Telegram-Bot von Home Assistant** (#460): Die Chats der Telegram-Bot-Integration (und andere Benachrichtigungs-Entitäten, die in der Oberfläche eingerichtete Integrationen seit Home Assistant 2025 anlegen) stehen in der Liste und lassen sich anhaken; die Nachricht geht mit `notify.send_message` an sie. Eine aufklappbare Anleitung **✈️ Eigenen Telegram-Bot einrichten** erklärt die vier Schritte (@BotFather, Chat-ID, die Integration mit dem Knopf hinzufügen, der sie in Home Assistant öffnet, den Chat anhaken); nichts muss in die `configuration.yaml`.

## [4.1.0] - 2026-10-18
### Neu
- **Urlaubs-Alarm, der eigene Alarm des Add-ons** (#456): ⚙ → *Warnungen & Alarm* → **🛡 Urlaubs-Alarm**, kein Alarmo nötig. Die Tür-, Fenster- und Bewegungssensoren anhaken, die ihn auslösen (gruppiert, mit ihrem Raum und ob sie gerade offen sind), ob ein Sensor, der länger als 5 Minuten offline ist, auch zählt (Batterie, Funk; nicht, während Home Assistant neu startet), die Sekunden, um das Haus zu verlassen und um ihn beim Heimkommen auszuschalten (anfangs 30), einen Code mit 4 bis 8 Ziffern (nur als gesalzener Hash gespeichert), die Sirenen, Lichter, Schalter, Skripte oder Szenen, die bei Alarm angehen, und ob eine Nachricht rausgeht (über *Benachrichtigung bei Alarm*), auch wenn jemand ihn scharf oder unscharf schaltet. Das Add-on wacht selbst, auch wenn kein Bildschirm offen ist.
- **Ein Sperrbildschirm, solange er scharf ist** (#456): Ein 🛡-Knopf über dem Plan schaltet ihn mit dem Code scharf. Solange er scharf ist, deckt ein halb durchsichtiger Bildschirm das ganze Tablet mit einem Tastenfeld ab: Er zählt die Zeit zum Verlassen herunter, sagt, wann er scharf ist, zählt die Zeit zum Eintippen des Codes herunter, wenn eine Tür aufgeht, und zeigt den Alarm in Rot mit dem, was geöffnet wurde. Nur der Code schaltet ihn aus (an jedem Bildschirm); nach fünf falschen Codes warten alle fünf Minuten, und eine Nachricht sagt das. Benutzer, die bearbeiten dürfen, können *Nur ansehen* (nur auf den Plan schauen), Wandtablets nicht. Neue Sperre in *Benutzer & Tablets*: **Urlaubs-Alarm** nimmt einem Benutzer das Scharf- und Unscharfschalten weg (auch der Server lehnt es ab).
- **Telegram über CallMeBot** (#456): *Senden über* → *Telegram*: an Personen (ihre Telegram-Benutzernamen; jede schickt einmal `/start` an @CallMeBot_txtbot) oder **in eine Telegram-Gruppe** mit dem Gruppen-Schlüssel von CallMeBot, jeweils mit nummerierten Schritten. Der Gruppen-Schlüssel bleibt wie der WhatsApp-Schlüssel im Add-on.
- **Benachrichtigungsdienste von Home Assistant zum Anhaken** (#456): Statt `notify.…` einzutippen, zeigt die Liste jeden Benachrichtigungsdienst, den Home Assistant hat, auch die aus der `configuration.yaml` (Telegram, die Companion-App, WhatsApp, Signal, Mail …, jeder mit einem Zeichen), und die Nachricht geht an jeden angehakten.
### Verbessert
- Der Ort in einer Nachricht nennt auch den Raum eines Tür- oder Fensterkontakts (der Raum neben seiner Wand), nicht nur den eines Geräts.
- In der Demo ist der Urlaubs-Alarm mit dem Code 1234 eingerichtet: 25 Sekunden lang scharf, ein „Einbrecher“ öffnet die Bürotür, so ist der ganze Ablauf zu sehen.

## [4.0.3] - 2026-10-18
### Verbessert
- **Benutzer & Tablets sind in den Einstellungen** (#454): Der Knopf *Benutzer* in der oberen Leiste und sein eigenes Fenster sind weg; alles davon (Benutzer mit Raum, Ansicht, Startansicht, Voreinstellungen und Sperren, die Sicherungsdatei `users.json` mit *Datei erstellen / speichern* und *Synchronisieren*) ist jetzt die Gruppe **👥 Benutzer & Tablets** in ⚙, wie bisher nur für Administratoren und nicht am Handy. Die Zeilen eines Benutzers passen ins schmalere Fenster: der Benutzer mit ⚙ und × oben, Raum, Ansicht und Start darunter. Die obere Leiste ist kürzer.
- **WhatsApp bei Alarm ist leichter einzurichten** (#454): ⚙ → *Warnungen & Alarm* → *Benachrichtigung bei Alarm* zeigt drei nummerierte Schritte für CallMeBot (ihm die Nachricht *I allow callmebot to send me messages* schicken, den Schlüssel, den es zurückschickt, und deine Nummer eintragen, anhaken, speichern und einen Test schicken) statt eines langen Satzes.

## [4.0.2] - 2026-10-18
### Repariert
- **Ein Gebäude von mehreren zeigt sich sauber** (#451): Eine lange Wand, die an einem Raum des gezeigten Gebäudes und an Räumen eines anderen Gebäudes entlangläuft, wird nur am gezeigten Gebäude entlang gezeichnet (und an Räumen des Grundstücks), kein Stück davon steht mehr in den leeren Räumen des anderen Gebäudes. Eine Wand, die einen Raum des gezeigten Gebäudes nur vom anderen Gebäude aus trifft (30–40 cm an ihrem Ende), ragt nicht mehr heraus. Den Bildausschnitt wählen und das Dach eines Gebäudes nutzen diese Teile auch.
- **Ein Raum nimmt die Etage darunter nicht mehr mit** (#451): Ein Raum ohne eigenes Gebäude nahm das Gebäude eines Raums, der auf einer anderen Etage über oder unter seiner Mitte liegt, auch eines Raums **oben**: Einen kleinen Raum im Obergeschoss Gebäude 2 zu geben, nahm den großen Raum im Erdgeschoss darunter (und seine Wände) mit. Jetzt folgen nur die Etagen darüber dem Erdgeschoss (und ein Keller folgt dem Erdgeschoss darüber), wie die Hilfe sagt; das Erdgeschoss folgt nie einer anderen Etage.
- **Was oben in keinem Raum liegt** (ein Stück Wand, eine Lampe zwischen zwei Räumen), gehört zum Gebäude des Raums darunter, nicht zu allen Gebäuden.
- **Die Geräteliste zeigt nur das gezeigte Gebäude** (#451): Mit einem oben gewählten Gebäude listet „📋 Geräte“ nur seine Geräte, Türen und Fenster (und was in keinem Raum steht, z. B. im Garten), und die Zahl der schwachen Batterien am Knopf zählt nur diese.

## [4.0.1] - 2026-10-18
### Verbessert
- **Die Einstellungen in Gruppen zum Aufklappen** (#450): ⚙ war eine lange Liste. Jetzt hat es zehn Gruppen: *Allgemein*, *Zeichnen & Bearbeiten*, *3D-Bild & Leistung*, *Was im Bild erscheint*, *Etagen*, *Haus außen & Umgebung*, *Licht & Hintergrund*, *Warnungen & Alarm*, *Wandtablet* und *Farben für Temperatur, Feuchte, CO₂*. Jede sagt in einer kleinen Zeile, was darin ist, ein Tipp öffnet oder schließt sie, *Alle aufklappen* öffnet alle. Am Anfang sind alle zu; der Browser merkt sich, welche offen geblieben sind.
- Die Zeiten für *Nachts abdunkeln* zeigen sich nur, wenn es nach der Uhr geht.
### Neu
- **Eine Suche in den Einstellungen** (#450): oben ein Wort eintippen (*Alarm*, *Himmel*, *Wand* …): Nur die Gruppen, die es haben, bleiben, aufgeklappt, mit den passenden Zeilen markiert. Die Tooltips zählen mit (*Sonne* findet den Himmel). Escape leert die Suche.
- **Was die Alarmanlage ist** (#450): Die Gruppe *Warnungen & Alarm* erklärt sie: eine Alarmanlage von Home Assistant (zum Beispiel die kostenlose Integration *Alarmo*); welche Türen, Fenster und Bewegungsmelder sie auslösen, wird dort gewählt, nicht im Add-on. Sie nennt die Alarmanlagen, die Home Assistant hat, mit ihrem Zustand. Wer nicht bearbeiten darf, erfährt, warum der Teil *Benachrichtigung bei Alarm* fehlt.
- Die Demo zeigt auch den Teil *Benachrichtigung bei Alarm* (dort wird nichts gesendet).

## [4.0.0] - 2026-10-18
### Neu
- **Wände mit Oberfläche** (#448): In den Eigenschaften eines Raums gibt *Wände* seinen Wänden auf der Seite des Raums eine Oberfläche: glatte Farbe, Raufaser, Strukturputz, Kalkputz, Sichtbeton, Tapeten (Streifen, Damast, Punkte, Harlekin, Blätter, Art-déco-Fächer, Zickzack, Karo, Leinen), Fliesen (20 × 20, 10 × 10, Metro, Metro im Fischgrät, groß 60 × 30, Sechsecke, Glasmosaik, Marmor, Zellige), Ziegel (rot, weiß gestrichen, anthrazit, gelb), Naturstein, Holzvertäfelung und Akustik-Holzlamellen. Die Räume nebenan behalten ihre eigenen Wände; Türen und Fenster bleiben offen.
- **Unten etwas anderes** (#448): *Unten anders* setzt z. B. Fliesen bis 1,20 m (jede Höhe) und darüber die Wand-Oberfläche, wie in Bad oder Küche. *Wände für alle Räume der Etage übernehmen* gibt jedem Raum der Etage in einem Schritt dieselben Wände.
- **Akzentwand** (#448): Die Eigenschaften einer Wand haben *Oberfläche dieser Wand*: Jede Seite (nach ihrem Raum benannt, oder *Außen*) kann über die ganze Höhe eine eigene Oberfläche haben.
- **Fassade** (#448): ⚙ → *Fassade*: Strukturputz, Ziegel (rot, weiß, anthrazit, gelb), Naturstein, Holzverkleidung (Lärche, verwittert), Schiefer, Sichtbeton oder Fassadenplatten außen auf den Wänden, mit eigener Farbe (*Farbe der Fassade*); *Glatt (wie bisher)* lässt die Wände, wie sie waren.
- **Viel mehr Böden** (#448): neben Parkett, Fliesen und Beton: breite Dielen, Fischgrät, Chevron, Würfelmuster, Laminat, Terrassendielen, Kork, große Fliesen 120 × 60, Fliesen in Holzoptik, Schachbrett, Sechsecke, Mosaik, Zementfliesen, Terrazzo, Marmor, Schiefer, Natursteinplatten, Polygonalplatten, Pflaster, Kopfsteinpflaster, Teppich und Teppichfliesen, unter den Überschriften Holz, Fliesen, Stein und Sonstiges.
- **Jedes Muster lässt sich ändern** (#448): seine Farbe (eine Reihe Farben zum Antippen oder jede Farbe), die zweite Farbe (Fugen, Motiv, Lücken, Adern), die Größe einer Fliese, Diele oder eines Motivs in cm und der Winkel, in dem es verlegt ist (0°, 45°, 90°, 135° oder jeder andere); *↺ Wie vorgegeben* nimmt es zurück. Die Muster zeichnet der Browser (keine Bilddateien) mit einem Relief, das das Licht fängt; sie wiederholen sich ohne Naht und beginnen in der Ecke des Raums (Böden) oder am Boden (Wände).
- Import / Export und das JSON-Schema kennen die neuen Felder `floorLook`, `wallLook`, `wallBelow` (Räume) und `faces` (Wände); die Einstellungen `facade` und `facadeColor`.
### Verbessert
- Die Demo zeigt die neuen Oberflächen: Fischgrät und Raufaser im Wohnzimmer, Metro-Fliesen in der Küche, Fliesen bis 1,20 m im Bad, Teppich und Blätter-Tapete im Schlafzimmer, Tapeten oben, weißer Ziegel im Atelier, Putz außen.
- Eine Farbe ohne Muster im Leistungsmodus „Schnell“ (Wände und Böden in der Farbe, die sie von weitem haben), keine im Hologramm-Design.

## [3.99.6] - 2026-10-18
### Repariert
- **Das Wischen der Raum-Kacheln am Handy läuft flüssig** (#441): Seit 3.99.5 schob die Seite die Leiste bei jeder Bewegung des Fingers, und am iPhone ruckelte das und blieb hängen, ein schräger Wisch hielt sie an. Jetzt scrollt der Browser die Leiste wieder selbst (flüssig, sie gleitet von selbst weiter), nur seitwärts. Die Leiste nimmt Berührungen an, sobald sie mehr Kacheln hat, als hineinpassen, und genau das brauchte das iPhone, um sie überhaupt zu scrollen (#438). Die Seite schiebt die Leiste nur noch als Ersatz, wenn der Browser nach ein paar Millimetern nicht übernimmt.
- **„Strom“ zeigt den Strom am Handy** (#442): Am Handy war die Karte „Strom jetzt“ ganz ausgeschaltet, und die Zahlenzeile sitzt in der Liste hinter „📊“ oben, darum zeigte „Strom“ nur die dünnen Kabel im Haus. Jetzt erscheint die Karte auch am Handy, solange „Strom“ gedrückt ist: klein (etwa ein Drittel kleiner als am Tablet), mittig unter der oberen Leiste, damit das Haus im Blick bleibt. Ein Tipp darauf schaltet „Strom“ wieder aus.
### Verbessert
- **Raum-Schilder auch am Handy** (#444): „Ansicht“ → „Im Bild: Raum-Schilder“ tat am Handy nichts, die Schilder über den Räumen waren dort ausgeschaltet. Jetzt zeigen sie sich auch am Handy, ein bisschen kleiner; Schilder ohne Platz werden wie überall kleine Punkte, ein Tipp öffnet den Raum.
### Neu
- **Uhrzeit und Wetter unten am Handy** (#445): eine kurze Zeile ganz unten, „☀️ 12:24 · ⛅ Teilweise bewölkt · 14 °C“ (ohne Wetter-Entität der nächste Sonnenunter- oder -aufgang). Sie nutzt den Streifen, der für den Home-Balken des iPhones frei bleibt und in der Home-Assistant-App leer blieb; wo es keinen gibt, rücken die Ansichts-Knöpfe ein bisschen hoch.

## [3.99.5] - 2026-10-18
### Repariert
- **Die Raum-Kacheln am iPhone wischen** (#438): Am iPhone (Safari, auch in der Home-Assistant-App) ließ sich die Leiste der Raum-Kacheln unten nicht seitwärts wischen, die Räume weiter rechts waren also nicht erreichbar (Handys haben keine Pfeile). Jetzt bewegt der Finger die Leiste selbst, auf jedem Gerät gleich: Sie folgt dem Finger, ein schneller Wisch gleitet weiter und wird langsamer, ein Tipp öffnet weiter den Raum, und ein Wisch öffnet keinen. Die Maus behält ihr Rad und die Pfeile.
- **Der angetippte Raum versteckt sich am iPhone nicht mehr hinter der Raum-Karte** (#440): Am Handy rückt das Bild nach oben, solange die Raum-Karte unten offen ist, damit der Raum darüber steht. Das iPhone hält die Karte von seinem Home-Balken frei, etwas höher als vorher, und dann rückte das Bild nicht: Der Raum lag hinter der Karte. Jetzt zählt auch eine so weit oben liegende Karte.

## [3.99.4] - 2026-10-18
### Repariert
- **Die angetippte Raum-Kachel ist nicht mehr leer** (#436): Am Tablet (Leistungsmodus „Schnell“) verlor die Kachel des geöffneten Raums Name, Temperatur und Lichter: dunkle Schrift auf der dunklen Kachel. Jetzt hat sie eine eigene helle Schrift auf einem Hauch der Akzentfarbe.
### Verbessert
- **Mehr und schönere Sterne in der Nacht** (#436): viele schwache Sterne, einige deutlichere und ein paar helle mit sanftem Schein, manche etwas bläulich oder warm, auch auf Tablets scharf, und eine schwache Milchstraße quer über den Himmel. Unter bewölktem Himmel scheinen noch einige Sterne durch (keine, wenn es bedeckt ist), und die Wolken liegen vor den Sternen.
- **Raum-Schilder aufgeräumt** (#436): Bei vielen Räumen stapelten sich die Schilder zu Türmen über dem Haus, an langen Linien. Jetzt rückt ein Schild, das ein anderes verdecken würde, höchstens eine Reihe hoch; ist dann noch kein Platz, schrumpft es zu einem kleinen Punkt über seinem Raum (ein Tipp öffnet den Raum wie bisher). Die wichtigeren Räume behalten ihre Schilder: Lichter an, dann jemand da, ein offenes Fenster, eine Temperatur, dann die näheren Räume. Hineinzoomen macht aus den Punkten wieder Schilder.

## [3.99.3] - 2026-10-18
### Repariert
- **„Strom jetzt“ nur, solange der Knopf „Strom“ gedrückt ist** (#434): Die Karte mit Sonne, Netz, Haus und Batterie (und den Zählern darunter) stand auf breiten Bildschirmen immer oben rechts, auch wenn der Knopf **Strom** unten nicht gedrückt war. Jetzt zeigt sie sich nur, solange **Strom** an ist (oder der Strom-Editor offen ist); ein Tipp auf die Karte schaltet sie wieder aus, wie der Knopf. Die Zahlenzeile oben links bleibt auf breiten Bildschirmen weg wie bisher. Der Knopf **Strom** zeigt sich jetzt auch, wenn nur die Sensoren des Reiters „⚡ Rechnung“ eingestellt sind und kein Stromgerät im Plan steht, damit sich die Karte trotzdem aufrufen lässt.

## [3.99.2] - 2026-10-18
### Verbessert
- **Raum-Kacheln, die nicht hineinpassen** (#421): Bei vielen Räumen (das ganze Haus eines großen Plans) wurde die Leiste der Raum-Kacheln rechts einfach abgeschnitten. Jetzt scrollt ein Pfeil an jedem Ende, an dem es mehr zu sehen gibt, die abgeschnittene Seite blendet weich aus, und auch das Mausrad scrollt seitwärts. Handys wischen weiter.
- **Etagen-Karten neben dem Energiebild**: In der Ansicht des ganzen Hauses rutschen die Etagen-Karten nicht mehr unter die Karte „Strom jetzt“ und die Himmels-Chips oben rechts; sie gehen auf die andere Seite des Hauses.

## [3.99.1] - 2026-10-17
### Verbessert
- **Raum-Schilder liegen nicht mehr aufeinander** (#430): Flach von der Seite gesehen, landeten die Schilder hintereinander liegender Räume auf derselben Stelle des Bildschirms. Jetzt werden sie nach oben auseinandergeschoben: Der nähere Raum behält seinen Platz, der fernere geht an einer längeren Linie zu seinem Raum nach oben.
- **Die Zähler im Energiebild** (#420): Die Wasser-, Gas- und Wärmezähler (z. B. 🚰 1234.6 m³ · 🔥 845.2 m³ · ♨ 5321 kWh) stehen auf breiten Bildschirmen unter den Kreisen von „Strom jetzt“ statt in einer eigenen Pille oben links. Handys behalten die Pille.

## [3.99.0] - 2026-10-17
### Neu
- **Echte Böden je Raum** (#427): In den Eigenschaften eines Raums legt *Boden* Parkett (Eiche, hell, dunkel), Fliesen (30 cm, klein fürs Bad, anthrazit 60 cm) oder Beton hinein statt einer Farbe. Die Muster zeichnet der Browser (keine Bilddateien) in ihrer echten Größe; die Farbansichten Temp. / Feuchte / CO₂ färben den Boden wie bisher; der 2D-Plan und die Etagen-Vorschauen zeigen den Raum in der Farbe seines Bodens. Eine Farbe im Leistungsmodus „Schnell“ und im Hologramm-Design. Import / Export und das JSON-Schema kennen das neue Feld `covering`.
- **Anthrazitfarbene Fensterrahmen** (#428): ⚙ → *Fensterrahmen*: weiß (wie immer) oder anthrazit, mit helleren Wänden; die Türrahmen bleiben weiß.
- **Raum-Schilder oder Geräte** (#430): Im Live-Modus auf breiten Bildschirmen entweder ein Glas-Schild über jedem Raum der gezeigten Etage (Name, Temperatur, Lichter an mit dem Rand in ihrer Farbe, offenes Fenster, ein grüner Punkt, wenn jemand da ist) oder die Geräte wie bisher, nie beides (Wunsch des Besitzers). Die Raum-Schilder sind der neue Normalfall: Die Kugeln und Werte-Schilder der Geräte und die Namen auf dem Boden sind solange aus; ein Tipp auf ein Schild oder einen Raum öffnet ihn mit seinen Geräten. Nicht in der Ansicht des ganzen Hauses, bei geöffnetem Raum, im Bearbeiten-Modus oder am Handy. *Ansicht* → *Im Bild: Raum-Schilder / Geräte* schaltet um (auch in ⚙; das Benutzer-Fenster kann es voreinstellen).
### Verbessert
- **Glas-Optik** (#429): Die Knöpfe über dem Bild und die Etagen-Karten links sind Milchglas wie die Raum-Kacheln und das Energiebild (helles Glas im hellen Design, keine Unschärfe im Modus „Schnell“).
- Die Demo zeigt die neuen Böden und die anthrazitfarbenen Fensterrahmen.

## [3.98.2] - 2026-10-17
### Verbessert
- **Die Batterie im Energiebild sagt, was sie tut** (#420): Statt nur „Batterie“ darunter sagt der Kreis jetzt **„ruht · 0 W“**, wenn sie weder lädt noch entlädt (z. B. nachts bei 9 %, wenn die meisten Batterien ihre Reserve halten), und **„kein Leistungs-Sensor“**, wenn ihre Leistung unbekannt ist, damit man einen fehlenden Leistungssensor von einer ruhenden Batterie unterscheiden kann.

## [3.98.1] - 2026-10-17
### Verbessert
- **Strom als Bild auch im Bearbeiten-Modus** (#420): Auf breiten Bildschirmen steht die Karte mit Sonne, Netz, Haus und Batterie jetzt auch im Bearbeiten-Modus oben rechts, statt der Zahlenzeile. Nur Handys behalten die Zeile (kein Platz für die Karte). „Strom als Bild“ im Ansicht-Menü und in den Einstellungen gibt die Zeile weiter zurück.

## [3.98.0] - 2026-10-17
### Neu
- **Himmel nach Uhrzeit** (#418): Hinter dem 3D-Bild ein Himmel, der der Sonne folgt, statt einer Farbe: dunkelblau mit Sternen in der Nacht, rosa in der Dämmerung, orange bei Sonnenauf- und -untergang, blau am Tag. Die Sonne kommt aus `sun.sun` (das Add-on schickt jetzt ihre Höhe und den nächsten Sonnenauf- / -untergang), ohne sie aus der Uhr. Der Rasen wird nachts dunkler und beim Sonnenuntergang wärmer; das Licht im Haus bleibt, wie es ist. Live-Modus, breite Bildschirme: ein Chip oben rechts, z. B. „🌇 Abend · 18:45 · Sonnenuntergang 18:52“. Einstellung **„Himmel“** (nach Uhrzeit und Wetter / einfarbig); das Hologramm-Design behält seinen eigenen Hintergrund. Kostet pro Bild nichts: Der Himmel ist CSS hinter der durchsichtigen Zeichenfläche.
- **Wetter am Himmel** (#419): Die Wetter-Entität (die für die Regenwarnung eingestellte, sonst die erste `weather.*`) macht den Himmel grau mit Wolken, und im Live-Modus **fällt Regen oder Schnee** über das Bild (stillstehend im Leistungsmodus „Schnell“). Ein zweiter Chip: „🌧️ Regen · 11 °C · Wind 24 km/h“.
- **Regenwarnung je Fenster** (#419): Ein Fenster mit Kontakt hat den neuen Haken **„Fenster offen bei Regen“** (normal an). Ein Fenster, das bei Regen offen bleiben darf, wird mit `rainWarn: false` gespeichert und warnt nicht; Import, Export und das Schema behalten das.
- **Energiefluss als Bild** (#420): Live-Modus auf breiten Bildschirmen, eine Karte oben rechts mit **Sonne, Netz, Haus und Batterie** und Punkten, die auf den Linien dazwischen laufen, schneller bei mehr Leistung, wie die Energieverteilungs-Karte von Home Assistant. Sie ersetzt dort die Zahlenzeile (am Handy und im Bearbeiten-Modus bleibt die Zeile). Ein Tipp zeigt oder versteckt die Stromkabel. **„Strom als Bild“** im Ansicht-Menü und in den Einstellungen; die Benutzersperre „Strom“ versteckt es auch.
- **Raum-Kacheln** (#421): Live-Modus, eine Leiste über den Ansichts-Knöpfen mit **einer Karte je Raum** der gezeigten Etage (das ganze Haus: jeder Raum mit seiner Etage): der Name, die **Temperatur**, die **Lichter, die an sind** (der Rand der Karte in ihrer Farbe), **offene Fenster** und 👤, wenn jemand da ist. Ein Tipp fliegt zum Raum und öffnet seine Raum-Karte, ein zweiter Tipp geht zurück. Kleiner und seitwärts gewischt am Handy. **„Raum-Kacheln“** im Ansicht-Menü und in den Einstellungen, auch als Voreinstellung je Benutzer.
- **Werkzeugleiste mit Symbolen und Gruppen** (#422): Jedes Werkzeug des Bearbeiten-Modus hat ein Linien-Symbol mit seinem Namen darunter, in Gruppen mit einer kleinen Überschrift: Auswählen | **ZEICHNEN** | **SETZEN** | **WERKZEUGE**. Ein paar Namen sind unter dem Symbol kürzer („Erkennen“, „Öffnung“, „Strom“, „Mehr“), das Fenster zum Anpassen behält die vollen. Die Gruppen folgen der Reihenfolge der Leiste (Werkzeuge lassen sich weiter ausblenden, verschieben und einklappen); das Dach steht jetzt bei den Zeichen-Werkzeugen.
- Neue Module `sky.js` (Sonne, Himmelsfarben, Wetter; Unit-Tests `tests/sky.test.mjs`) und `skyui.js`, `energyflow.js` (was wohin fließt; `tests/energyflow.test.mjs`) und `energyflowui.js`, `roomtiles.js` (was die Karte eines Raums zeigt, und der Messwert eines Raums für die Farbansichten, aus `app.js` herausgezogen; `tests/roomtiles.test.mjs`) und `roomtilesui.js`, `toolicons.js` (Symbole und Gruppen; `tests/toolicons.test.mjs`). Browser-Test-Teil `25_sky_tiles`. Die Demo hat eine Wetter-Entität; `?weather=rainy` (snowy, cloudy …) und `?skytime=21:30` probieren das Wetter und eine andere Uhrzeit aus. In alle 7 Sprachen übersetzt. Beispielbilder und der Plan: `docs/ideen-3.98/`, `docs/PLAN-3.98.md`.

## [3.97.0] - 2026-10-17
### Neu
- **Eine Nachricht bei Alarm, per WhatsApp** (#414): Wenn die **Alarmanlage auslöst** oder ein **Rauch-, Gas-, Kohlenmonoxid- oder Wassersensor** meldet, schickt das Add-on sofort eine Nachricht, auch wenn kein Bildschirm offen ist (es hält eine eigene Verbindung zu Home Assistant, wie die Aufzeichnung für die Sicherheit). Die Nachricht sagt, was ausgelöst hat, **wo es im Plan ist** (Haus · Etage · Raum) und die Uhrzeit, z. B. „🔥 Rauch erkannt: Rauchmelder Küche – Erdgeschoss · Küche · 17.10. 18:22“.
  - **Zwei Wege:** WhatsApp **direkt über CallMeBot** (kostenlos: deine Nummer und der Schlüssel, den CallMeBot dir einmal schickt) oder **jeder Benachrichtigungsdienst von Home Assistant** (eine WhatsApp-, Telegram- oder Signal-Integration, die Companion-App …; die Liste bietet die an, die Home Assistant hat).
  - Neuer Teil **„🚨 Nachricht bei Alarm (WhatsApp)“** in den Einstellungen (nur Bearbeiter): an / aus, welche Sensoren, auf Wunsch eine Nachricht, wenn alles wieder normal ist, **Test senden** (ein falscher Schlüssel wird gemeldet).
  - Keine Flut: derselbe Sensor erst nach 10 Minuten wieder, höchstens 10 Nachrichten in 10 Minuten; was beim Start des Add-ons schon auslöst, wird nicht noch einmal geschickt.
  - Die Telefonnummer und der Schlüssel bleiben im Add-on (`notify.json`), nicht in den Einstellungen, die jedes Tablet liest; der Schlüssel wird nie wieder herausgegeben. Neue Endpunkte `GET/PUT /api/notify`, `POST /api/notify/test` (nur Bearbeiter).
  - Neue Module `alarmnotify.py` (was ein Alarm ist, der Text, wo es ist, das Wachen; Unit-Tests `tests/test_alarmnotify.py`) und `notifyui.js` (der Teil der Einstellungen). Browser-Test-Teil `24_alarm_notify` mit einem nachgebauten CallMeBot. In alle 7 Sprachen übersetzt; Add-on-Doku: „Nachricht bei Alarm (WhatsApp)“.

## [3.96.0] - 2026-10-17
### Neu
- **Mehr Geräte direkt im Plan schalten** (#406): Ein Tipp auf ein Gerät im Live-Modus öffnet seine Karte, und die Karte hat jetzt die Bedienung für mehr Arten von Geräten:
  - **Musik und TV** (`media_player`): was läuft (Titel – Künstler), **⏮ ⏯ ⏭** (zurück, Wiedergabe / Pause, weiter), ein **Lautstärke**-Regler (oder lauter / leiser), **stumm** und die **Quelle** (HDMI, Spotify, Radio …). Ausgeschaltet hat es einen Knopf zum Einschalten.
  - **Saugroboter** (`vacuum`): sein Zustand in Worten (saugt, an der Station, auf dem Rückweg …), **saugen** / **Pause** / **zurück zur Station** / **finden**, und die **Saugstärke**.
  - **Ventilator** (`fan`): an / aus, die **Geschwindigkeit** in den eigenen Stufen des Ventilators (ein Ventilator mit 4 Stufen: 25, 50, 75, 100 %), **Schwenken** und seine **Voreinstellungen** (Nacht, Natur …).
  - **Thermostat und Klimaanlage** (`climate`): Die Live-Karte hat die Solltemperatur mit − / +, die Modi und neu: die **Voreinstellungen** (Eco, Komfort, Abwesend, Boost …) und die **Lüftermodi** (auto, niedrig, hoch …), auch im Heizungs-Feld neben dem Raum-Feld.
  - **Alarmanlage** (`alarm_control_panel`): ihr Zustand (unscharf, scharf zu Hause / abwesend / Nacht, Alarm), **scharf schalten** (zu Hause, abwesend, Nacht, Urlaub, soweit die Anlage es kann) und **unscharf schalten**, mit einem Feld für den **Code**, wo Home Assistant einen verlangt (ein falscher Code wird abgelehnt, die Karte sagt es). Neue Sperre im Benutzer-Fenster: **„Alarmanlage (scharf / unscharf)“** nimmt sie einem Benutzer oder Tablet weg, dann lehnt das Add-on es auch ab.
  - **Tasten** (`button`, `input_button`): **drücken**. **Auswahllisten** (`select`, `input_select`): eine Ausklappliste mit den Möglichkeiten.
  - Welche Knöpfe ein Gerät bekommt, folgt dem, was Home Assistant über seine Fähigkeiten sagt (`supported_features`), ein einfaches Radio bekommt also kein „nächster Titel“.
- **Das Add-on prüft jeden Schaltbefehl genauer**: Jeder Bereich hat seine eigene Liste erlaubter Dienste, und jeder Wert wird geprüft (Bereich, Typ, Länge), bevor er an Home Assistant geht; alles andere (z. B. die rohen Befehle eines Saugroboters, das „Auslösen“ des Alarms) wird abgelehnt. Neues Modul `controls.py` (Unit-Tests `tests/test_controls.py`); Entitäten tragen die wenigen Werte, die die Bedienung braucht, als `ctl` (Lautstärke, Titel, Quellen, Saugstärke, Lüftergeschwindigkeit, Voreinstellungen, Möglichkeiten …).
- Neues Modul `devicecontrols.js` (welche Knöpfe ein Gerät bekommt: rein, Unit-Tests `tests/devicecontrols.test.mjs`, und das Zeichnen). Die Demo hat zum Ausprobieren einen Lautsprecher, einen Saugroboter, einen Ventilator, eine Alarmanlage (Code 1234) und einen Hausmodus. Neuer Browser-Test-Teil `23_device_controls`. In alle 7 Sprachen übersetzt.

## [3.95.0] - 2026-10-17
### Neu
- **Energie: das Energie-Dashboard von Home Assistant übernehmen** (#407): Der Reiter **⚡ Rechnung** des Strom-Editors hat oben einen neuen Teil **🧭 Einrichten**. **⤵ Aus dem Energie-Dashboard übernehmen** liest, was im Energie-Dashboard von Home Assistant eingerichtet ist, und zeigt es als Vorschlag: das Netz, die Solarsensoren, die Batterie mit ihrem Ladestand und die Gas- und Wasserzähler. **✓ Übernehmen** trägt Netz, Solar und Batterie in den Reiter ein (Strg+Z nimmt es zurück); die Räume und der Haus-Sensor bleiben, wie sie sind.
  - **Die Vorzeichen werden richtig herum gedreht**: Home Assistant zählt bei der Batterie plus = entladen, der Reiter plus = laden, darum wird ihr Sensor von selbst umgedreht; ein im Energie-Dashboard als umgekehrt markierter Sensor oder zwei Sensoren (laden / entladen, Bezug / Einspeisung) werden als solche übernommen.
  - **Nur Energiezähler (kWh) im Energie-Dashboard**: Der Vorschlag nimmt den Leistungssensor (W) am selben Gerät und markiert ihn mit „geraten, bitte unten prüfen“.
  - **Prüfliste**: was eingerichtet ist (✅), was fehlt (○), was geprüft werden sollte (⚠, z. B. ein Sensor ohne Wert oder eine Rechnung, die nicht aufgeht) und was freiwillig ist (ℹ): Netz, Solar, Batterie, Hausverbrauch, Räume, Zähler, Rechnung. Sie folgt den Live-Werten, solange das Fenster offen ist.
  - **Zähler mit einem Klick**: Ein Gas- oder Wasserzähler des Energie-Dashboards, der noch nicht im Plan ist, bekommt einen Knopf **+ Gaszähler / Wasserzähler in den Plan setzen**: Er wird in die offene Etage gesetzt (an die nächste Wand) und mit seinem Sensor verbunden.
  - Neuer Endpunkt `GET /api/energy/prefs` (nur Bearbeiter): die Einstellungen des Energie-Dashboards und die anderen Sensoren jedes Geräts. Neue Module `energyprefs.js` (rein: das Energie-Dashboard als Einstellungen des Reiters, die Prüfliste; Unit-Tests `tests/energyprefs.test.mjs`) und `energysetup.js` (der Teil des Fensters). Die Demo antwortet mit einem eigenen Energie-Dashboard. In alle 7 Sprachen übersetzt.
### Verbessert
- **Roadmap und Testprotokoll aufgeräumt** (#408): Die Roadmap listet zuerst, was offen ist, und hat die Neuheiten von 3.59 bis 3.95; das Sonnenlicht (#68) ist als nicht geplant markiert. Das Testprotokoll beginnt mit einer kurzen Liste der 15 wichtigsten Prüfpunkte, die langen älteren Listen sind darunter zugeklappt.

## [3.94.0] - 2026-10-17
### Neu
- **Mehrere Gebäude in einem Plan** (#409): das Haupthaus und das Gartenhaus (oder eine Werkstatt, eine Einliegerwohnung …) zusammen in einem Plan zeichnen und sagen, welcher Teil welcher ist:
  - **Feld „🏘 Gebäude in diesem Plan“** im Seitenfeld (Bearbeiter): Gebäude hinzufügen, umbenennen und löschen und für jeden Raum wählen, zu welchem Gebäude er gehört. Wände, Türen, Fenster, Geräte, Treppen und Blöcke gehören von selbst zum Gebäude ihres Raums; ein Raum ohne Gebäude nimmt das des Raums darunter oder darüber (das Erdgeschoss zuordnen, die Etagen darüber folgen, angezeigt als „automatisch (…)“); was in keinem Raum liegt (der Garten, der Carport …), gehört zum Grundstück und zeigt sich immer. Ein Raum, der gezeichnet wird, während ein Gebäude gezeigt wird, gehört zu diesem Gebäude.
  - **Umschalter „🏘 Alle Gebäude / Haupthaus / Gartenhaus“** oben (ab zwei Gebäuden): Nur das gewählte Gebäude wird in 3D und im 2D-Plan gezeichnet, ins Bild gerückt, aufgelistet (Objekte, Suche, Offline- und Offen-Listen, Etagen-Karten) und hat seinen Rasen; Etagen ohne etwas davon verschwinden aus den Etagen-Knöpfen, der Etagen-Leiste und der Etagenliste am Handy; das Hauptdach folgt diesem Gebäude. Warnungen (Rauch, Wasser …) gelten weiter für den ganzen Plan. Die Wahl merkt sich der Browser je Plan.
  - **Dächer je Gebäude:** Das Hauptdach und jedes weitere Dach können ein Gebäude bekommen; ein weiteres Dach ohne Gebäude gehört zum Gebäude darunter. **„🏠 Jedem Gebäude ein eigenes Dach geben“**: Das höchste Gebäude behält das Hauptdach, jedes andere bekommt ein weiteres Dach derselben Art über seinen eigenen Räumen, oben auf seiner höchsten Etage. Solange das Hauptdach noch alle Gebäude deckt, sagt das Feld das.
  - **Je Benutzer / Tablet** (Benutzer-Fenster, ⚙ einer Zeile): welches Gebäude ein Benutzer oder Tablet beim Start sieht, und die neue Sperre **„Gebäude wechseln“** hält es dort (der Umschalter ist versteckt). Gespeichert als `userBuildings` (auch in `users.json`), `/api/me` meldet es.
  - **Ein anderes Haus hereinholen:** Das Feld kann ein anderes Haus der Hausliste als eigenes Gebäude in diesen Plan holen: Seine Etagen kommen auf die Etagen derselben Höhe (eine Etage, die dieser Plan nicht hat, wird in der richtigen Höhe eingefügt), es kommt genau dorthin, wo es als Nachbarhaus steht (dieser Eintrag fällt weg), oder 3 m rechts neben diesen Plan, alles bekommt neue IDs, seine Dächer werden weitere Dächer seines Gebäudes, LED-Ringe und Kabel zeigen weiter auf ihre Kopien. Das andere Haus bleibt in der Liste. Ein Strg+Z nimmt alles zurück.
  - Neue Module `buildings.js` (rein: zu welchem Gebäude etwas gehört, der Plan, wie ein Gebäude ihn sieht, Dächer je Gebäude, einen Plan hereinholen; Unit-Tests `tests/buildings.test.mjs`) und `buildingsui.js` (der Umschalter und das Feld). In alle 7 Sprachen übersetzt. Browser-Test-Teil `21_buildings`.

## [3.93.0] - 2026-10-17
### Neu
- **Wiederholen** (#404): **Strg+Y** oder **Strg+Umschalt+Z** (Cmd am Mac) macht wieder, was **Strg+Z** zurückgenommen hat; eine neue Änderung nach einem Rückgängig leert die Wiederholen-Liste, wie in jedem Programm. Zwei neue Knöpfe **↶** und **↷** neben *Speichern* tun dasselbe und sind ausgegraut, solange es nichts zurückzunehmen oder zu wiederholen gibt (praktisch am Tablet ohne Tastatur). Die Hilfe im Seitenfeld listet die Tasten. Die Wiederholen-Liste lebt neben der Rückgängig-Liste in `persist.js` und wird ebenfalls umgeschrieben, wenn Entitäten in Home Assistant umbenannt werden.
- **Kopieren, Einfügen und Verdoppeln** (#405): **Strg+C** kopiert, was ausgewählt ist (ein Ding oder mehrere zusammen: Geräte, Wände mit ihren Türen und Fenstern, Räume, Blöcke, Treppen, Bodenöffnungen), **Strg+V** fügt es ein, **Strg+D** verdoppelt die Auswahl sofort (die Kopie von Strg+C bleibt). Auf der Etage, von der sie kam, landet die Kopie einen halben Meter daneben, jedes weitere Einfügen einen Schritt weiter; auf einer anderen Etage oder in einem anderen Haus an derselben Stelle (dieselbe Lampe ein Stockwerk höher). Alles bekommt neue IDs, die verbundenen Entitäten bleiben, nichts von der Kopie ist gesperrt; ein mit seinem Raum kopierter LED-Ring folgt dem kopierten Raum. Eine allein kopierte Tür oder ein Fenster kommt in dieselbe Wand an die nächste freie Stelle daneben. Was eingefügt wurde, ist ausgewählt und lässt sich sofort verschieben; ein Strg+Z nimmt es zurück. Ohne Auswahl bleiben Strg+C / Strg+V die des Browsers; Strg + ein Buchstabe wählt nie mehr ein Werkzeug (Strg+D wählte früher das Geräte-Werkzeug). Neues Modul `clipboard.js` (rein, Unit-Tests `tests/clipboard.test.mjs`). Browser-Test-Teil `20_editing` (Wiederholen, Kopieren / Einfügen, ein zweiter Bildschirm, der zwischendurch speichert).
### Repariert
- **Der Plan wird nicht mehr ohne Warnung überschrieben, wenn zwei Bildschirme gleichzeitig bearbeiten** (#403): Jeder Plan hat jetzt eine Versionsmarke (`ETag` von `GET /api/layout`, aus seinem Inhalt gebildet). Ein Speichern trägt die Marke des Plans, wie der Bildschirm ihn geladen hat (`If-Match`); hat ein anderer Bildschirm (oder ein vergessener Browser-Tab) den Plan inzwischen gespeichert, lehnt das Add-on das Speichern ab (HTTP 409) und fragt: **die andere Fassung laden** (die Änderungen dieses Bildschirms fallen weg, die offene Etage bleibt) oder **meine Fassung behalten** (über die andere gespeichert). Esc entscheidet nichts. Die Speichervorgänge eines Bildschirms gehen nacheinander, so wird der Speichern-Knopf während eines automatischen Speicherns nie für eine Änderung von woanders gehalten. Wenn das Add-on die Pläne umschreibt, weil Entitäten in Home Assistant umbenannt wurden, schickt es die neuen Marken mit, so gilt auch das nicht als Änderung von woanders. Ein Speichern ohne Marke (ältere Browser, Skripte) wird wie bisher gespeichert. Unit-Tests in `tests/persist.test.mjs`, Server-Tests in `tests/test_server.py`.
- **Wendeltreppe über mehrere Etagen: Der Handlauf läuft nicht mehr durch** (#318): Der Handlauf einer Wendeltreppe mit „Etagen“ 2 oder mehr war ein Stück über alle Windungen, auch über den Absatz auf der Etage dazwischen, man hätte dort also eigentlich nicht aussteigen können. Jede Windung hat jetzt einen eigenen Handlauf: Er endet am Absatz, und der nächste beginnt danach, so ist der Weg auf die Etage frei (`rails` in `stairs.js`, einer je Stockwerk; getestet).

## [3.92.0] - 2026-10-17
### Neu
- **Etwas, das über der Bar von der Decke hängt** (#401): Beide Bartheken (*Bartheke mit LED* und *Bartheke über Eck mit LED*) haben im Seitenfeld eine neue Wahl **An der Decke**: *Nichts* (wie bisher), **Gläserregal mit hängenden Gläsern** (ein Brett in der Oberfläche der Bar auf einem Stahlrahmen, zwei Reihen kopfüber hängender Weingläser, LED darunter), **Deckensegel mit LED** (eine schwebende Platte mit Licht obendrauf und Strahlern darunter) oder **Pendelleuchten** (Pendellampen an einer schwarzen Deckenschiene). Es folgt der Theke, gerade oder um die Ecke (die L-förmige Bar bekommt ein L-förmiges Regal, Segel oder eine L-förmige Schiene), und hängt von der Decke eines 2,6 m hohen Raums. Sein Licht ist eine dritte LED-Zone **Deckenteil**: Ohne eigenes Licht folgt es der Bar, oder es bekommt unter *LEDs einzeln verknüpfen* ein eigenes Licht, mit eigenem Knopf in der Live-Karte. Plan, Wandanschlag und Größenfelder bleiben die der Theke. Das Musterhaus hat ein Gläserregal über seiner Bar. In alle 7 Sprachen übersetzt; der Hausimport kennt die neuen Möglichkeiten (`variant`: `rack`, `canopy`, `pendants`). Die LED-Zonen eines Stücks können jetzt davon abhängen, wie es gebaut ist (`zoneKeys(type, dev)` in `ledzones.js`); die Größe eines Modells für das Seitenfeld ist von `app.js` nach `models.js` umgezogen (`baseSize`). Unit-Tests in `tests/leisure.test.mjs` und `tests/ledzones.test.mjs`, Browser-Test-Teil `16_leisure`.

## [3.91.0] - 2026-10-16
### Neu
- **Messen im 2D-Plan und in 2D + 3D** (#399): ein neues Werkzeug **Messen** in der Werkzeugleiste, auch mit der Taste **M** (in der 3D-Ansicht öffnet es 2D + 3D). Zwei Punkte anklicken: Der Plan zeigt die Linie mit ihrer Länge, das Seitenfeld die Länge, wie weit sie quer und längs über den Plan geht und ihre Steigung. Klicks rasten an Wandenden ein, an den inneren und äußeren Ecken der Wandflächen, an Raumecken und auf der Fläche einer Wand; **Alt** misst von einem freien Punkt. **Zwei Wände** nacheinander anklicken und im Seitenfeld genau einstellen: bei parallelen Wänden den **lichten Abstand** (Fläche zu Fläche) oder den Abstand zwischen den Wandmitten, bei zwei beliebigen Wänden den **Winkel** zwischen ihnen. Die orange Wand bewegt sich (eine gerade Wand aus mehreren Stücken als Ganzes), die mit ihr verbundenen Wände strecken sich mit, auch eine Wand, die an ihr endet, und die Räume folgen; eine gedrehte Wand behält ihre Länge und dreht sich um die Ecke. **⇄** bewegt stattdessen die andere Wand, Strg+Z nimmt es zurück. Der Plan zeigt die zwei Wände, den rechtwinkligen Abstand zwischen ihren Flächen und den Winkel in der Ecke; die 3D-Ansicht zeigt die Linie mit ihrer Länge, und auch Klicks dort messen. In alle 7 Sprachen übersetzt. Neue Module `measure.js` (Punkte, Abstände, Winkel, was sich bewegt; reine Logik, Unit-Tests `tests/measure.test.mjs`) und `measuretool.js` (Seitenfeld, Linie in 3D); Browser-Test-Teil `19_measure`.

## [3.90.0] - 2026-10-16
### Neu
- **Garage, Werkstatt und Carport: etwa 55 neue Stücke** in drei neuen Bibliotheksgruppen, alle in ihrer echten Größe, damit man ausprobieren kann, ob das Auto, das Wohnmobil oder die Werkbank passt:
  - **Fahrzeuge**: Kleinwagen, Limousine, Kombi, SUV, Sportwagen, Pick-up, Transporter / Kleinbus, Campingbus, Wohnmobil (teilintegriert), Alkoven-Wohnmobil, Wohnwagen, Autoanhänger, Motorrad, Roller, Fahrrad, E-Bike, Lastenrad, Aufsitzmäher und Mähroboter mit Ladestation. Die Autos haben Räder mit Felgen, Fenster, Spiegel, Lichter und Nummernschilder, die Wohnmobile ihren Wohnteil mit Fenstern, Eingangstür, Markise und Dachfenstern. Ein Auto auswählen, um unter *Ausführung* seinen **Lack** zu wählen (silber, weiß, schwarz, grau, rot, blau, grün, glänzend wie Autolack). Mit einer Entität verbinden (sein Ladeschalter, das Schloss …): Seine **Scheinwerfer leuchten weiß und seine Rücklichter rot**, solange es an ist.
  - **Werkstatt**: Werkbank, Werkbank mit Lochwand und Licht, Lochwand mit Werkzeug, Werkzeugwagen, Werkzeugkiste, Schwerlastregal, Wand mit Sichtlagerkästen, Zwei-Säulen-Hebebühne, Rangierwagenheber, Kompressor, Tischbohrmaschine, Tischkreissäge, Doppelschleifer, Schweißgerät, Werkstattsauger, Reifenregal, gestapelte Reifen, Stehleiter, LED-Werkstattlampe, Hallenstrahler, Feuerlöscher, Ölfass, Montageliege. Die Werkstattlampen und die Werkbank mit Licht sind Lampen: Sie erhellen den Raum.
  - **Garage & Carport**: Carport, Doppelcarport, Solar-Carport, vier Mülltonnen, Mülltonnenbox, Fahrradständer, Fahrrad an der Wand, Deckenregal, Metallschrank, Schubkarre, Rasenmäher, Gartengeräte an der Wand, Hochdruckreiniger, Parkstopper.
  - Wandstücke (Lochwand, Kästen an der Wand, Feuerlöscher, Gartengeräte, Fahrrad an der Wand) rasten an der Wand ein, die Werkstattlampen und das Deckenregal hängen von der Decke, die Parkstopper liegen auf dem Boden. In alle 7 Sprachen übersetzt; der Hausimport und -export kennen jedes Stück und die neuen Ausführungen.
  - Das Musterhaus *Musterhaus – alles drin* hat sie alle (329 Geräte): die Garage mit einem blauen Kombi, einer Werkbank, einem Regal und einem Fahrrad an der Wand, eine Lochwand in der Kellerwerkstatt und vorne einen neuen Hof mit drei Carports, Autos, Wohnmobilen, einem Wohnwagen, einem Anhänger, einer Werkstattecke und einer Limousine auf der Hebebühne.
  - Neues Modul `garage.js` (reine Geometrie, Unit-Tests `tests/garage.test.mjs`: echte Größen, die Räder auf dem Boden, die Fenster außen an den Karosserien, die Lichter). Neuer Baustein für die Stücke: ein Seitenprofil über eine Breite gezogen (`prof` in `shapes.js`, gezeichnet von `models.js`), so haben die Karosserien der Autos und Camper schräge Motorhauben, Windschutzscheiben und Radkästen. Browser-Test-Teil `18_garage`.

## [3.89.0] - 2026-10-16
### Neu
- **„Aufeinander“ auch mit einer offenen Etage** (#396): Das Ansicht-Menü bietet **Aufeinander** jetzt auch an, wenn nur eine Etage offen ist (*Auseinander* bleibt in der Ansicht des ganzen Hauses). Die offene Etage sitzt dann auf einer Decke direkt auf der abgedunkelten Etage darunter, ohne Lücke, und die Namen, Werte-Schilder, Kugeln und Offline-Zeichen der Etagen darunter bleiben in ihren Räumen, statt über der offenen Etage zu schweben. Es ist dieselbe Wahl wie in der Ansicht des ganzen Hauses (⚙ jetzt *Abstand der Etagen*: kleine Lücke / auseinander, nur ganzes Haus / aufeinander), auch als Startwert je Benutzer im Benutzer-Fenster. Neue Sperre im Benutzer-Fenster: **„Abstand der Etagen (Auseinander / Aufeinander)“** versteckt die zwei Knöpfe für diesen Benutzer, damit das Aussehen bleibt, wie eingestellt (`floorGap`, auch dem Add-on bekannt).
### Repariert
- **Ruckeln am iPad mit dem Musterhaus** (#394): Gemessen mit dem Musterhaus *Musterhaus – alles drin* (274 Geräte), brauchte ein Bild etwa **3.700 Zeichenaufrufe**, weil jedes Teil eines eingebauten Modells ein eigenes Mesh war (eine Rückbar hat 133 Teile, ein Weinkühlschrank 85). Ein PC schafft das leicht, Safari auf einem iPad nicht. Die gleich aussehenden Teile eines Modells werden jetzt zu einem Mesh zusammengefügt (neues Modul `meshmerge.js`, Unit-Tests `tests/meshmerge.test.mjs`): die Geräte, die Wände mit den festen Teilen ihrer Türen und Fenster und die Treppen. Das ganze Musterhaus braucht jetzt etwa **1.250 Zeichenaufrufe**, mit genau derselben Form (dieselben 129.285 Dreiecke; Bildschirmfotos von alt und neu sehen gleich aus). Was sich mit dem Zustand ändert, bleibt getrennt: leuchtende Teile, LED-Zonen, Türblätter, Fensterscheiben, Rollläden, das Hintergrundlicht eines Fernsehers. Auf einem Tablet (Stromsparmodus) werden die Textschilder mit halber Schärfe gezeichnet: 256 kB Grafikspeicher je Schild statt 1 MB, und ein neuer Wert erreicht den Grafikchip viermal schneller (`labelRes` in `labels.js`). Der Browser-Test prüft die Zeichenaufrufe des Musterhauses (Teil `14_showcase`) und die Schilder auf einem Tablet (Teil `07_tablet`).
- **README: Das Release-Abzeichen zeigte „Unable to select next GitHub token from pool“** (#395): ein Fehler von shields.io, dessen GitHub-Tokens aufgebraucht waren. Das Abzeichen liest die Version jetzt aus `floorplan3d/config.yaml` (eine einfache Datei, keine GitHub-API).

## [3.88.0] - 2026-10-16
### Neu
- **Etagen aufeinander wie bei einem echten Haus** in der Ansicht des ganzen Hauses: Das Ansicht-Menü hat einen neuen Knopf **Aufeinander** neben **Auseinander**. Die Etagen sitzen dann ohne Lücke aufeinander: Eine Decke füllt den Raum zwischen der Oberkante der Wände und der Etage darüber (Geschosshöhe minus Wandhöhe: 40 cm bei den üblichen 2,6 m hohen Wänden), im Umriss der Etage darüber, mit ihren Treppenlöchern und Bodenöffnungen frei; die Wände unter dem Dach reichen bis zum Dach (nicht die einer Garage neben dem Haus und keine Brüstung). Ein zweiter Tipp geht zur üblichen Ansicht zurück; *Auseinander* und *Aufeinander* lösen einander ab. Die Wahl bleibt: neue Einstellung **Etagen im ganzen Haus** in ⚙ (kleine Lücke / auseinander / aufeinander), auch ein Startwert je Benutzer oder Tablet im Benutzer-Fenster. Die Tipp-Kugeln, Werte-Schilder, Raumnamen und Offline-Zeichen einer Etage, die unter einer anderen liegt, **bleiben jetzt in ihren Räumen**: Sie schweben nicht mehr über der Etage darüber (wo sie aussahen, als gehörten sie dorthin); man sieht sie dort, wo man in diese Etage hineinschaut (Wände abgesenkt oder durchsichtig), sonst verdeckt sie die Decke. Die Kugel eines Rollladens, ein Werte-Schild oder ein Offline-Zeichen, das durch die Decke reichen würde, rückt nach unten in den Raum (ein Offline-Zeichen hängt dann unter seiner Lampe). Neues Modul `housefloors.js` (die Regeln, Unit-Tests `tests/housefloors.test.mjs`), die Decke wird in `floorbuild.js` gebaut. In alle 7 Sprachen übersetzt; der Browser-Test-Teil `09_floors` prüft es.
### Repariert
- **Eine Etage unter der offenen sah aus wie ein schwarzes Loch im Rasen** (#391): Mit eingeschaltetem Erdreich wird der Umriss des Hauses aus dem Rasen ausgeschnitten (ohne Keller das ganze Haus, mit Keller der Keller), und dieser Ausschnitt hatte keinen Boden. Öffnete man die obere Etage eines Hauses ohne Keller, schaute man durch das abgedunkelte Erdgeschoss darunter in den leeren Hintergrund; in der Ansicht des ganzen Hauses verdeckte es das massive Erdgeschoss. Das Haus steht dort jetzt auf Boden (eine Bodenplatte knapp unter dem Rasen, mit Keller unten in seiner Grube), so sieht eine abgedunkelte oder ausgeblendete Etage darunter wie ein Boden aus (`padLevel` in `earth.js`, Unit-Test).
- **Ansicht des ganzen Hauses: Nur die zuletzt geöffnete Etage zeigte die Zustände ihrer Geräte** (#392): Die Live-Zustände gingen nur an die zuletzt geöffnete Etage und die Etagen darunter, und die darunter galten als abgedunkelt: Ihre Lampen hatten keine Tipp-Kugeln, und die Etagen darüber blieben dunkel (kein Leuchten, keine Kugeln, Werte-Schilder blieben „…“). Jetzt zeigt jede Etage sie (`liveFloors` in `housefloors.js`, Unit-Test; Browser-Test-Teil `09_floors`).

## [3.87.0] - 2026-10-16
### Neu
- **Wand-TV am Schwenkarm** (neues Stück *Wand-TV am Schwenkarm*, Gruppe Wohnen, Suchwort *schwenkarm*): Der Fernseher hängt an einer Gelenk-Wandhalterung und steht von der Wand ab: Man sieht die Wandplatte, die zwei Klapparme und das Gelenk hinter dem Fernseher. Im Seitenfeld: seine **Größe** (43, 50, 55, 65, 75 oder 85 Zoll), **Schwenken** (bis zu 80° nach jeder Seite; + dreht den Bildschirm von vorne gesehen nach rechts), **Abstand zur Wand** (8 bis 80 cm, anfangs 15 cm) und **Neigung** (bis zu 15°, + kippt ihn nach unten). Geschwenkt oder geneigt zieht der Arm den Fernseher so weit heraus, wie er es braucht, damit er nie die Wand berührt; das Seitenfeld sagt dann, wie weit er absteht. Wie die anderen Fernseher hat er das **Hintergrundlicht** (LED hinter dem Fernseher, sein eigenes Licht aus Home Assistant), das sich mitdreht. Er rastet beim Setzen an der Wand ein; der 2D-Plan zeichnet ihn so breit wie seine Größe. Mit dem Stück gespeichert (`tvSize`, `armSwing`, `armReach`, `armTilt`, auch im Hausimport und -export). Neues Modul `tvmount.js` (reine Geometrie, Unit-Tests `tests/tvmount.test.mjs`: Bei keiner Größe, Schwenkung und Neigung geht etwas vom Fernseher in die Wand).
- **Klimaanlagen und Ventilatoren** in einer neuen Bibliotheksgruppe **Klima & Luft**: Klimaanlage (Split-Innengerät an der Wand), Außengerät / Wärmepumpe, mobile Klimaanlage mit Abluftschlauch, Deckenkassette, Deckenventilator mit Licht, Standventilator, Turmventilator, Luftreiniger und Luftentfeuchter. Der **Luftauslass einer Klimaanlage wird blau, solange sie kühlt, und rot, solange sie heizt** (wie ein Heizkörper): An einer Thermostat-Entität (`climate.*`) folgt er ihrem Modus, an einem einfachen Schalter kühlt sie, solange er an ist. Ihre Anzeige leuchtet, solange sie läuft, jetzt auch, wenn sie nur entfeuchtet oder lüftet (`dry`, `fan_only`, hvac-Aktion `drying` / `fan`). Das Licht des Deckenventilators ist eine eigene LED-Zone: den Ventilator mit der Ventilator-Entität und das Licht mit seinem Licht verbinden (oder es folgt dem Ventilator). In alle 7 Sprachen übersetzt; das Musterhaus hat sie alle und den Fernseher an seinem Arm (274 Geräte). Der Browser-Test-Teil `17_tvarm_climate` prüft die neue Gruppe, die Felder des Arms, den gedrehten Fernseher, die Farben des Auslasses und das Licht des Ventilators.

## [3.86.0] - 2026-10-16
### Neu
- **Der Gaming-PC-Tisch in sechs Monitor-Anordnungen**: den Tisch auswählen (jetzt *Gaming-PC-Tisch* genannt) und im Seitenfeld unter **„Anordnung“** wählen: 2 Monitore nebeneinander (wie bisher), 1 Monitor, 3 Monitore nebeneinander (die äußeren nach innen gedreht), 4 Monitore (2 × 2 an einem Monitorarm), ein gebogener Ultrawide-Monitor oder der gebogene mit zwei hochkant stehenden Monitoren daneben. Der Tisch wächst auf 1,8 m, wo drei Monitore oder der gebogene mit zwei hochkant stehenden es brauchen, auch im 2D-Plan; die Größenfelder folgen der Anordnung. Mit dem Stück gespeichert (`variant`, auch im Hausimport und -export); neu ist ein allgemeiner Weg, ein Stück in Varianten zu bauen (`variants` in `leisure.js`, `variantOf` in `scandi.js`).
- **Die großen LED-Spiegel haben zwei LED-Zonen**: Die Spiegelwand mit LED (Fitness) und der Ganzkörperspiegel mit LED (Flur) haben das Licht dahinter und zwei satinierte Lichtbänder vorne, links und rechts; unter „LEDs einzeln verknüpfen“ bekommt jedes sein eigenes Licht, oder beide folgen dem Licht des Spiegels.

## [3.85.0] - 2026-10-16
### Neu
- **Etwa 60 neue 3D-Stücke für Sauna, Fitness, Bar, Heimkino, die PC-Ecke und Spiegel mit LED-Licht**, mit vier neuen Bibliotheksgruppen. **Sauna & Wellness**: Sauna mit Glasfront (Bänke, Ofen mit Steinen, LED unter der Bank und hinter der Lehne), kleine Sauna, Infrarotkabine, Fasssauna für den Garten, Saunaofen, Whirlpool mit LED unter Wasser, Tauchbecken, Ruheliege, Schwallbrause. **Fitness**: Laufband, Heimtrainer, Indoor-Bike, Rudergerät, Crosstrainer, Hantelbank mit Langhantel, Power Rack, Kabelzugstation, Kurzhantelständer, Boxsack, Kettlebells, Gymnastikball, Yogamatte, Fitnessboden, Sprossenwand, Spiegelwand mit LED. **Bar**: Bartheke mit LED (gerade und über Eck), Rückbar mit Flaschen und LED-Böden, Barhocker mit Lehne, Stehtisch, Weinkühlschrank, Getränkekühlschrank, Zapfanlage mit leuchtendem Medaillon, Neonschild (Cocktailglas), Dartscheibe, Billardtisch mit seiner Lampe, Tischkicker. **Heimkino**: Rahmenleinwand, Motorleinwand, Deckenbeamer, Kinosessel und eine Reihe aus drei (LED-Becherhalter und Bodenlicht), Popcornmaschine, Standlautsprecher, Subwoofer, Akustik-Lamellenpaneel, LED-Sternenhimmel für die Decke. **PC** (Gruppe Büro): PC-Tower, Gaming-PC mit Glasseite und RGB-Lüftern, PC-Tisch mit zwei Monitoren, Tastatur und Tower, Laptop, Gaming-Stuhl, Netzwerkschrank. **Spiegel mit LED-Licht**: Spiegel mit indirekter LED, runder LED-Spiegel, Ganzkörperspiegel mit LED (Flur), LED-Spiegel mit 3 Zonen, Hollywood-Spiegel mit Glühbirnen, Spiegelschrank mit LED. Was leuchtet, folgt der verbundenen Entität: Die Steine der Sauna glühen orange, solange sie heizt, eine Leinwand wird hell, solange der Beamer oder Mediaplayer spielt, ein PC zeigt seine RGB-Farbe, Anzeigen und LED-Streifen leuchten in der Farbe des Lichts. Die meisten Stücke haben im Seitenfeld eine Ausführung (Saunen in Fichte, Hemlock, Zeder oder Thermoholz; Fitness-Rahmen, Bar-Fronten, Lederfarben …). Wandstücke (Spiegel, Leinwände, das Neonschild, die Dartscheibe, die Sprossenwand …) rasten beim Setzen an der Wand ein, auch die tieferen mit ihrer Rückseite an der Wandfläche; der Beamer, die Billardlampe und der Sternenhimmel hängen von der Decke.
- **LED-Zonen: ein Spiegel (oder die Bar) mit mehreren LEDs, jede mit ihrem eigenen Licht verbunden.** Der LED-Spiegel mit 3 Zonen (dahinter, die satinierten Bänder vorne, das Licht darunter), der Hollywood-Spiegel (Glühbirnen, dahinter), der Spiegelschrank (Lichtleiste oben, Licht darunter) und die Bartheken (Thekenkante, Sockel) haben LED-Zonen. Im Seitenfeld unter **„LEDs einzeln verknüpfen“** bekommt jede Zone ihr eigenes Licht oder ihren eigenen Schalter aus Home Assistant; eine leere Zone folgt der Entität des Geräts, ein Spiegel mit einem Licht braucht also nichts weiter. In 3D leuchtet jede Zone in der Farbe ihres eigenen Lichts (beim Bearbeiten zeigt eine ausgeschaltete Zone ihre eigene sanfte Farbe, wie die Abschnitte eines LED-Rings), jede Zone mit eigenem Licht erhellt den Raum, und im Live-Modus hat die Karte einen Knopf je Zone mit eigener Bedienung und „Alle LEDs“ an / aus. Die Offline-Liste, die Geräte-Übersicht, die Warnungen und ein Doppelklick (schaltet alle Zonen) kennen die Zonen auch.
- Neue Module `leisure.js` (die Stücke als reine Geometrie, Unit-Tests `tests/leisure.test.mjs`), `ledzones.js` (LED-Zonen, Unit-Tests `tests/ledzones.test.mjs`) und `shapes.js` (die mit `scandi.js` geteilten Bausteine). In alle 7 Sprachen übersetzt. Der Hausimport und -export (JSON) kennen die neuen Stücke und die Entitäten der Zonen (`leds`), und das Musterhaus *Musterhaus – alles drin* hat jedes neue Stück: einen neuen Kellerflügel mit Sauna & Wellness, Heimkino, Fitness und Bar, LED-Spiegel oben, Fasssauna, Whirlpool und Poolbar im Garten (264 Geräte). Der Browser-Test-Teil `16_leisure` prüft die Bibliothek, eine gesetzte Sauna und die LED-Zonen.

## [3.84.0] - 2026-10-15
### Neu
- **Über 50 neue Möbel im Stil der bekannten skandinavischen Möbel zum Selbstaufbauen**: Die Bibliothek wächst von etwa 95 auf etwa 145 Stücke. **Wohnen**: Würfelregale 2×2, 2×4, 4×4 und 4×1 (mit Stoffkisten, einer Tür und Büchern), das hohe weiße Bücherregal (offen oder mit Glastüren), ein Kiefernregal, eine Vitrine, eine TV-Bank, der einfache Couch- und Beistelltisch, der Schwingsessel mit gebogenem Birkengestell, ein Ohrensessel, ein kompaktes Sofa, ein Dreisitzer mit losen Kissen, ein Sofa mit Récamiere, ein runder Teppich, ein runder Säulen-Esstisch, ein Holz-Esstisch, ein Sprossenstuhl und ein Schalenstuhl. **Küche**: Servierwagen, Tritthocker. **Schlafzimmer**: Bett mit hohem Kopfteil, Kiefernbett, Kommoden mit 6 und 3 Schubladen, Nachttisch, Kleiderschrank mit 2 Türen, Kleiderschrank mit Schiebetüren (einer mit Spiegel), Kleiderständer. **Büro**: Schreibtisch mit Schubladen, kompakter Schreibtisch, Sitz-Steh-Schreibtisch, Rollcontainer, Bürostuhl mit hoher Lehne. **Bad**: Waschtisch mit Unterschrank, Hochschrank fürs Bad, Bambusregal. **Beleuchtung**: Papier-Stehlampe, Bogenlampe, Tischlampe, Papier-Pendelleuchte und Metall-Pendelleuchte; sie erhellen den Raum wie jede andere Lampe. **Deko**: Zimmerpalme. Zwei neue Bibliotheksgruppen: **Kinder** (Hochbett, Spielzeugregal mit Kisten, Kindertisch mit Stühlen, Hochstuhl, Plüschhai) und **Eingang** (Schuhschrank, Garderobenständer, Bank mit Schuhablage, Standspiegel). Es sind unsere eigenen einfachen Modelle mit den echten Größen solcher Stücke (zum Beispiel das Würfelregal 77 × 77 × 39 cm, das Bücherregal 80 × 202 × 28 cm, der Kleiderschrank 236 cm hoch), keine Dateien eines Geschäfts; die Namen der Stücke des Geschäfts (*kallax*, *billy*, *malm*, *pax*, *poäng*, *blåhaj* …) funktionieren als Suchwörter. Die meisten Stücke haben im Seitenfeld eine **Ausführung** (*Ausführung*: weiß, schwarzbraun, Eiche, Birke, Kiefer, Nussbaum, grau; die Sofas und Sessel in Stofffarben), mit dem Stück gespeichert. Der 2D-Plan zeichnet sie in ihrer echten Größe, und der Wandanschlag kennt sie. Neues Modul `scandi.js`: Jedes Stück ist reine Geometrie (eine Liste von Quadern, Zylindern und Kugeln; Unit-Tests `tests/scandi.test.mjs`: echte Größen, auf dem Boden stehend, mittig, Grundfläche, Ausführungen, Lampen leuchten); `models.js` macht aus den Teilen Meshes, `plan2d.js` nimmt die Grundfläche daraus, `props.js` zeigt die Ausführung. In alle 7 Sprachen übersetzt. Der Browser-Test-Teil `02_tools` prüft die Suche in der Bibliothek, die neuen Gruppen, ein gesetztes Stück und seine Ausführung. Der Hausimport und -export (JSON) kennen die neuen Stücke und ihre `finish` (`importer.py` liest sie aus `scandi.js`, Schema `property.schema.json`), und das Musterhaus *Musterhaus – alles drin* hat jetzt jedes davon (200 Geräte).

## [3.83.2] - 2026-10-15
### Repariert
- **Standbilder der Kameras und das Live-Video waren abgeschnitten: Nur das erste Stück kam durch** (#385): Das Add-on las die Antwort von Home Assistant mit einem Aufruf, der nur gibt, was bis dahin angekommen ist (`content.read(n)` in aiohttp), nicht die ganze Antwort. Über den Supervisor kommt ein Standbild oder ein Stück des Live-Videos in mehreren Teilen an, darum wurde nur das erste weitergegeben: Das Protokoll des Add-ons zeigte fast jedes Bild und Videostück mit genau derselben Größe (101418 oder 7296 Bytes). Ein abgeschnittenes Bild zeigt sich schwarz oder teilweise grau, was sehr wahrscheinlich auch die Ursache der schwarzen Standbilder in #381 war. Ein abgeschnittenes Videostück lässt sich nicht abspielen, darum blieb die Kamera-Karte bei *Live-Bild wird verbunden …* und fiel dann auf Standbilder zurück. Das Add-on liest jetzt jede Antwort bis zu ihrem Ende (`read_all` in `server.py`; ein Standbild oder Videostück über der Grenze wird abgelehnt, nie abgeschnitten). Ein neuer Server-Test schickt ein 300-KB-Bild und -Videostück langsam in Teilen (vor der Reparatur kamen nur die ersten 40 KB durch). Der nachgebaute Home Assistant des Browser-Tests schickt seine Standbilder und Videostücke jetzt in zwei Teilen mit einer Pause, wie der Supervisor, so würde der Teil `09_floors` das auch erwischen.

## [3.83.1] - 2026-10-15
### Repariert
- **Die Kamera-Karte zeigt jetzt das Live-Video (in 3.83.0 blieb sie schwarz)** (#383): 3.83.0 holte für die Kamera-Karte den MJPEG-Stream von Home Assistant. Zwischen Add-on und Home Assistant sitzt der Supervisor, und der gibt eine Antwort erst weiter, wenn sie vollständig ist. Ein MJPEG-Stream endet nie, darum kam kein einziges Bild an: Die Karte blieb dunkel mit dem Schild *Standbild*. Schlimmer noch, der Supervisor hielt jeden dieser Streams 5 Minuten offen, so musste die Kamera im Hintergrund zusätzliche Streams liefern (Kameras erlauben nur wenige gleichzeitig, was auch die Standbilder stören konnte). Der Browser-Test merkte es nicht, weil sein nachgebauter Home Assistant keinen Supervisor dazwischen hatte. Die Karte spielt jetzt den eigenen **HLS-Stream** der Kamera aus Home Assistant, denselben, den seine Live-Ansicht zeigt: Das Add-on fragt Home Assistant danach (Websocket `camera/stream`, neue API `/api/camera/<entity>/hls`) und reicht seine Playlisten und Videostücke durch (`/api/hls/<token>/...`, nur die eigenen Dateinamen von Home Assistant). Jede davon ist eine vollständige Antwort, so kommen sie durch den Supervisor. Home Assistant betreibt einen solchen Stream je Kamera für alle Zuschauer, es gibt also keine zusätzliche Last je Zuschauer. Das Video spielt **hls.js** ab (mitgeliefert in `vendor/hls.light.module.min.js`, Apache 2.0, nur geladen, wenn eine Kamera-Karte aufgeht) oder der Browser selbst, wo er HLS abspielt (Safari). Das Schild funktioniert wie bisher (*LIVE*, *Live-Bild wird verbunden …*, *Standbild*). Eine Kamera ohne Stream in Home Assistant zeigt sofort Standbilder. Eine neu gezeichnete Karte (zum Beispiel, wenn sich der Bewegungsmelder ändert) behält ihr laufendes Video, und das Video hält an, wenn die Karte geschlossen oder die Seite versteckt wird. Der MJPEG-Weg `/api/camera/<entity>/live` und `mjpeg.js` sind weg. Neues Modul `camlive.js` (Regeln in `liveNext`, `playWay`, `HLS_CONFIG`, Unit-Tests `tests/camlive.test.mjs`), Server-Tests in `tests/test_server.py`. Der nachgebaute Home Assistant des Browser-Tests beantwortet jetzt `camera/stream` und liefert ein kleines HLS-Testvideo (`tests/e2e/hls`), und der Teil `09_floors` prüft, dass das Video wirklich durch das Add-on läuft, beim Neuzeichnen der Karte bleibt, beim Schließen anhält und dass eine Kamera ohne Stream Standbilder bekommt.

## [3.83.0] - 2026-10-15
### Repariert
- **Die Kamera-Karte zeigt die Kamera live statt eines schwarzen Standbilds** (#381): Im Live-Modus öffnete ein Tipp auf eine Kamera ihre Karte mit einem Bild, das oft ganz schwarz war oder verschmiert und nur alle 5 Sekunden erneuert. Die Karte zeigte gar keinen Stream, nur ein Standbild; bei Kameras wie einer Tapo C425 mit der Entität *HD Stream (Direct)* startet jedes Standbild den Stream der Kamera neu und nimmt sein allererstes Bild, das meist schwarz ist. Die Karte zeigt die Kamera jetzt **live**: Das Add-on reicht den MJPEG-Stream von Home Assistant durch (neue API `/api/camera/<entity>/live`, derselbe Stream, den die eigenen Karten von Home Assistant nutzen), und die Seite zeigt seine Bilder nacheinander. Ein kleines Schild im Bild sagt *LIVE* (roter Punkt), *Live-Bild wird verbunden …* beim Verbinden oder *Standbild*, wenn eine Kamera keinen funktionierenden Stream hat: Dann fällt die Karte wie bisher auf die Standbilder zurück (und versucht es nach 5 Minuten wieder live). Der Stream läuft nur, solange die Karte offen und die Seite sichtbar ist; höchstens 4 Live-Bilder laufen gleichzeitig, und ein Stream endet nach 10 Minuten (die Seite verbindet sich dann von selbst neu). Ein Tipp auf das Bild öffnet weiter die Live-Ansicht von Home Assistant. Das Ingress von Home Assistant wirft die *boundary* eines MJPEG-Streams weg (und würde ihn komprimieren), darum konnte ein einfaches Bild ihn dort nicht zeigen: Das Add-on schickt die Bytes unverändert, und das neue Modul `mjpeg.js` schneidet sie in Bilder (Unit-Tests `tests/mjpeg.test.mjs`); wann neu verbunden oder zurückgefallen wird, steht in `liveNext` in `cameras.js` (Unit-Tests). Server-Tests in `tests/test_server.py`; der Browser-Test-Teil `09_floors` prüft, dass das Bild läuft und beim Schließen der Karte anhält. Das Raum-Feld und die Kamera-Übersicht behalten ihre Standbilder (viele Kameras gleichzeitig wären viele Streams).

## [3.82.0] - 2026-10-15
### Neu
- **Der Strom-Editor hat einen eigenen Reiter für die Rechnung: welcher Sensor was ist und wie gezählt wird** (#378): Der neue Knopf **⚡ Rechnung** neben *Kabel* (er zeigt sich, solange der Strom-Editor an ist) öffnet ein Fenster, in dem man einstellt, welcher Sensor von Home Assistant was misst, damit die Strom-Übersicht oben links (auch im Live-Modus) aufgeht. **Netz**: ein Sensor (plus = Bezug, minus = Einspeisung) oder zwei getrennte für Bezug und Einspeisung, und *Vorzeichen umdrehen* für einen Zähler, der andersherum zählt. **Erzeugung**: ein oder mehrere Solarsensoren, zusammengezählt. **Batterie**: der Ladestand und ein Sensor (plus = laden) oder zwei für Laden und Entladen, ihr Vorzeichen und ob die Batterie im Hausverbrauch zählt (aus bei einem Hybrid-Wechselrichter, dessen Erzeugungssensor sie schon enthält). **Hausverbrauch**: berechnet (Erzeugung + Bezug − Einspeisung + Entladen − Laden) oder ein eigener Sensor, der dann gezeigt und mit der Rechnung verglichen wird. **Räume**: welche Sensoren (Zwischenstecker, Unterzähler) messen, was jeder Raum verbraucht; *Vorschlagen* nimmt die Sensoren in Watt aus dem Home-Assistant-Bereich des Raums oder die im Raum gesetzten; was kein Raum erklärt, ist der Rest. Oben zeigt das Fenster die Rechnung Zeile für Zeile mit den Werten von jetzt, und was nicht aufgeht: ein Verbrauch unter null (*Vorzeichen am Netz / der Batterie umdrehen* behebt es mit einem Klick), ein Haus-Sensor weit weg von der Rechnung, Räume, die mehr verbrauchen als das Haus, ein doppelt gezählter Sensor. Was nicht eingestellt ist, kommt wie bisher von den Stromgeräten des Plans. Alles wird mit dem Haus gespeichert (`energy` im Plan) und folgt umbenannten Entitäten; der Tooltip der Übersicht listet die Räume und den Rest. Die Regeln stehen im neuen Modul `energycalc.js` (Unit-Tests `tests/energycalc.test.mjs`), das Fenster in `energyui.js`; der neue Browser-Test-Teil `15_energy` prüft es.

### Repariert
- **Die Strom-Übersicht zählt die Batterie beim Verbrauch mit** (#379): Die Übersicht oben links rechnete den Verbrauch als Erzeugung + Netz und ließ die Batterie weg, darum machte eine ladende Batterie den Verbrauch zu hoch und eine entladende zu niedrig. Jetzt ist er Erzeugung + Bezug − Einspeisung + Entladen − Laden. Eine Batterie, deren Sensor nur *lädt* / *entlädt* als Text meldet, zeigt jetzt ihren Pfeil (↑ / ↓) in der Übersicht; vorher zeigte sie keinen.

## [3.81.0] - 2026-10-14
### Neu
- **Heizungen zeigen nur ihre Temperatur, rot, solange sie heizen, blau, solange nicht** (#374): Ein Heizkörper, Handtuchheizkörper oder eine *Heizung* (Thermostat), mit einer Entität verbunden, bekommt im Live-Modus nicht mehr die große runde Tipp-Kugel mit Thermometer. Er zeigt nur seine Werte-Pille mit der Temperatur, die rot ist, solange die Heizung heizt, und blau, solange nicht (ruht, aus, kühlt); ein Tipp auf die Temperatur öffnet seine Karte wie vorher die Kugel. Mit ausgeschalteten Werte-Schildern (*Werte-Schilder: keine*) behält die Heizung ihre Kugel. Regeln im neuen Modul `heating.js` (`isHeater`, `heatMode`, `pillTone`, Unit-Tests `tests/heating.test.mjs`), die Farben der Pille in `labels.js`, die Tippfläche auf der Pille (`pillFinger`) in `floorbuild.js`.
- **Ein Knopf zum Thermostat in Home Assistant im Heizungs-Feld** (#374): Jedes Thermostat im Heizungs-Feld neben dem Raum-Feld hat den Knopf *ⓘ In Home Assistant öffnen*, der das eigene Fenster von Home Assistant für die Entität öffnet (Verlauf, Einstellungen), wie *Details* auf der Live-Karte. Wie dort zeigt er sich nur, wenn das Add-on in Home Assistant läuft (Seitenleiste oder Dashboard-Karte). `heatpanel.js` (Unit-Test), geprüft vom Browser-Test-Teil `06_ledring`.
- **Türen und Fenster mit Sensor haben einen grünen Rahmen, solange sie zu sind** (#375): Bisher sah man nicht, welche Türen und Fenster einen Kontaktsensor haben. Geschlossen ist ihr Rahmen jetzt grün; offen bleiben sie wie bisher rot; wenn ihr Sensor nicht meldet (nicht verfügbar, unbekannt, weg), ist der Rahmen bernsteinfarben. `contactLook` und `partHex` in `openings.js` (Unit-Tests).
- **Geräte-Übersicht mit Batteriestand** (#376): Der neue Knopf **📋 Geräte** oben zeigt und versteckt eine Liste jedes gesetzten Geräts, das mit Home Assistant verbunden ist, und jeder Tür / jedes Fensters mit Sensor oder Rollladen, nach Etage und Raum, jeweils mit seinem Zustand, seinem **Batteriestand** und ob es offline ist. Die Batterie kommt vom Batteriesensor desselben Geräts in Home Assistant (ein Sensor mit `device_class: battery` oder ein Binärsensor „Batterie schwach“; das Add-on liest dafür das Entitätenregister von Home Assistant, `battery_of` in `renames.py`, neue API `/api/batteries`) oder vom Batteriestand, den ein Gerät selbst meldet (ein Saugroboter, `bat` im schlanken Zustand). Filter: *Alle*, *🔋 Batterie* (die leersten zuerst) und *⚠ Offline*; eine Batterie bei oder unter 20 % ist rot, und der Knopf zeigt, wie viele schwach sind (🪫 n). Ein Tipp auf ein Gerät zeigt es im Plan (am Handy schließt sich die Liste). Am Handy sitzt der Knopf in der 📊-Liste. Neues Modul `devicelist.js` (Unit-Tests `tests/devicelist.test.mjs`), Server-Tests in `tests/test_renames.py` und `tests/test_server.py`; der Browser-Test-Teil `07_tablet` prüft es mit einem Rauchmelder und seinem Batteriesensor im nachgebauten Home Assistant.
- **Was offline ist, wird in 3D markiert** (#375): Alles, was die Offline-Liste nennt (eine Entität, die nicht verfügbar, unbekannt oder weg ist, oder eine Lampe / ein smartes Gerät, das mit nichts verbunden ist), zeigt jetzt auch in der 3D-Ansicht eine kleine Kugel mit durchgestrichenem Blitz, rot, wenn offline, bernsteinfarben, wenn mit nichts verbunden, über dem Gerät (auf seiner Werte-Pille, wenn es eine hat) oder in der Mitte der Tür / des Fensters. Im Live-Modus zeigt ein Gerät mit Tipp-Kugel das Zeichen stattdessen auf seiner Kugel. Neues Modul `offlinemarks.js` (Unit-Tests `tests/offlinemarks.test.mjs`); der Browser-Test-Teil `07_tablet` prüft die Zeichen und die Farben der Rahmen.

### Repariert
- **Eine Heizung wird rot, solange sie heizt** (#374): Das Modell *Heizung* (Thermostat) ließ beim Heizen nur sein kleines Licht in der Ecke leuchten, der Heizkörper selbst blieb weiß; der *Heizkörper* und der Handtuchheizkörper bekamen nur einen blassen orangen Schein auf ihrer weißen Farbe. Jetzt wird der ganze Heizkörper deutlich rot, solange er heizt, und kühl blau, solange nicht, auch im Hologramm-Design (`paintHeat` in `heating.js`); der Browser-Test-Teil `04_lights` prüft beide Modelle.

## [3.80.0] - 2026-10-13
### Neu
- **Eine Küchenzeile kommt über einzelnen Modulen ohne Oberschrank aus** (#372): Bisher schaltete der Haken *Oberschränke* die Oberschränke der ganzen Zeile ein oder aus. Jetzt hat jede Zeile der Modulliste ihren eigenen Haken: Ohne ihn ist dieses Modul nur der Unterschrank mit der Arbeitsplatte (über dem Herd: keine Haube). Der Haken sitzt neben der Breite; Module, die nie einen Oberschrank haben (Kühlschrank, Hochschrank, Lücke), haben keinen. Der Haken oben bleibt der Hauptschalter für die ganze Zeile. Das Modul behält die Einstellung, wenn sich seine Art, Breite oder sein Platz ändert, und auch das Importformat behält sie (`{"m": "base", "up": false}`, docs/IMPORT.md). Die Regeln stehen in `kitchen.js` (`withUpper`, `hasUpper`, Unit-Tests), der Haken in `kitchenui.js`; der Browser-Test-Teil `05_power` prüft es.

## [3.79.2] - 2026-10-13
### Repariert
- **Die Kindersicherung eines Thermostats zeigt sich bei der Heizung, nicht bei den Schaltern des Raums** (#370): Ein Thermostat bringt in Home Assistant weitere Entitäten mit, etwa seine Kindersicherung, Fenstererkennung oder Ventilerkennung. Sie standen im Raum-Feld unter *Schalter* neben den Lichtschaltern. Home Assistant weiß, welche Entitäten zum selben Gerät gehören (das Entitätenregister, das das Add-on schon liest); das Add-on merkt sich jetzt, welche Entität zum Gerät eines Thermostats gehört (`climate_parts` in `renames.py`, `parts` in `/api/areas`), und das Raum-Feld zeigt diese Entitäten im Heizungs-Feld unter ihrem Thermostat (Schalter als Schiebeschalter, Werte als Text; `splitHeatParts` und `partName` in `heatpanel.js`, mit Unit-Tests). Ist das Thermostat nicht in diesem Raum, bleiben sie in der Liste des Raums.

## [3.79.1] - 2026-10-13
### Repariert
- **Das Raum-Feld listet die Neben-Entitäten eines Geräts nicht mehr auf** (#368): Ein mit einem Home-Assistant-Bereich verbundener Raum zeigte unter *Sensoren* jede Entität des Bereichs, auch die Diagnose-Entitäten seiner Geräte; bei einem Tasmota-Relais sind das seine letzte Neustartzeit, MQTT- und WLAN-Verbindungszähler, Neustartgrund, SSID, IP-Adresse, Firmware und Signal, obwohl nur sein Schalter benutzt wird. Home Assistant markiert solche Entitäten als Diagnose oder Konfiguration (`entity_category`) und lässt sie aus seinen eigenen Dashboards heraus; das Add-on macht jetzt dasselbe im Raum-Feld, in der Entitätenliste des Raums und beim Setzen eines ganzen Bereichs und lässt auch in Home Assistant versteckte Entitäten weg. Das Add-on liest das Entitätenregister von Home Assistant schon (für umbenannte Entitäten), jetzt merkt es sich auch diese Entitäten (`side_entities` in `renames.py`); `/api/areas` listet sie unter `side` statt unter `entities` (`area_list` in `server.py`), so sortiert die Entitätenauswahl sie weiter in ihren Bereich ein (`areaIndex` in `livechannel.js`). Unit-Tests in `tests/test_renames.py`, `tests/test_server.py` und `tests/livechannel.test.mjs`.

## [3.79.0] - 2026-10-13
### Neu
- **Lampen an einem Relais erhellen den Boden, und jede Lampe kann ihre eigene Lichtfarbe haben** (#367): Eine Lampe, die nur ein- und ausgeschaltet wird, z. B. über ein Relais (eine `switch.…`-Entität an einer Deckenleuchte, Pendelleuchte, einem Strahler, einer Wandlampe, Stehlampe, einem LED-Streifen …), erhellte den Boden nur mit 60 % der Reichweite einer Licht-Entität, immer in der normalen Lichtfarbe, und ihre Tipp-Kugel zeigte einen Stecker. Jetzt erhellt sie den Boden wie jede Lampe, und ihre Kugel zeigt eine Glühbirne. Weil ein Relais die Farbe der Lampe nicht verrät, hat das Seitenfeld einer Lampe das neue Feld **Lichtfarbe** (`lightColor`): Der Boden, die Lampe und ihre Kugel leuchten darin, z. B. kaltweiß statt warmweiß; eine Lampe, die selbst eine Farbe meldet, nimmt weiter diese, ↺ geht zur normalen Lichtfarbe der Einstellungen zurück; auch das Importformat behält sie (`lightColor`, docs/IMPORT.md). Eine Lampe knapp außerhalb des Umrisses ihres Raums (bis 30 cm, an der Wand, nicht in einem anderen Raum) erhellt jetzt auch den Raum; vorher erhellte sie den Boden gar nicht. Die Regeln stehen im neuen Modul `lamplight.js` (aus `app.js` herausgezogen, Unit-Tests `tests/lamplight.test.mjs`); der Browser-Test-Teil `04_lights` prüft eine Lampe an einem Relais.

### Repariert
- **Ein Fernseher, der nur ein Hintergrundlicht hat, lässt sich im Live-Modus nicht mehr antippen** (#364): Ein Fernseher (oder Wand-TV), dessen eigene Entität leer war, dessen Hintergrundlicht (die LED hinter dem Fernseher) aber verbunden war, bekam eine Tipp-Kugel (eine graue Glühbirne) und ließ sich antippen, und seine Karte sagte nur *Keine Entität verknüpft*, ohne einen Knopf. Was mit nichts verbunden ist, hat keine Kugel und nimmt keinen Tipp an (#130), und das Hintergrundlicht allein zählt nicht mehr als Verbindung des Fernsehers: Seine Karte zeigt nur den Fernseher selbst. Das Hintergrundlicht ist weiter ein Licht des Raums: Es leuchtet und steht im Raum-Feld und unter *Ganzer Raum*. `linkedDevice` in `pickrules.js` ist jetzt die eine Regel für den Tipp und die Kugel (`wantsBall` in `tapballs.js`), mit Unit-Tests; der Browser-Test-Teil `04_lights` prüft so einen Fernseher.
- **Ein Schalter zeigt auf seiner Tipp-Kugel einen Lichtschalter, keinen Stecker** (#366): Jede `switch.…`-Entität bekam im Live-Modus einen Stecker 🔌 auf ihre Kugel, auch ein Wandschalter oder ein Relais. Es gibt kein Emoji für einen Lichtschalter, darum zeichnet die Kugel jetzt einen (eine weiße Platte mit Wippe). Nur ein Schalter, den Home Assistant als Steckdose meldet (`device_class: outlet`), behält den Stecker; eine Geräteart mit eigenem Symbol (eine Waschmaschine, eine Wallbox …) behält ihres auch. `ballIcon` in `tapballs.js` (Unit-Tests); der Browser-Test-Teil `11_live` prüft einen Schalter.

## [3.78.3] - 2026-10-12
### Repariert
- **Die Tür einer Abstellkammer in einem Raum gehört zum Raum** (#362): Ein Raum, dessen Umriss eine kleine Kammer einschließt (hier eine Kammer unter der Treppe neben der Küche), hat die Wand und Tür der Kammer in sich, nicht an seinem Rand. Wurde der Raum gewählt, fehlten diese Wand und ihre Tür in 3D, die Objektliste zeigte die Tür unter *Kein Raum*, und das Raum-Feld listete ihren Kontakt nicht: Eine Tür zählte nur für einen Raum, wenn ihre Mitte höchstens 35 cm vom Rand des Raums entfernt war (innen nur bei Gaubenfenstern), und ein gewählter Raum behielt nur die Wände bis 30 cm von seinem Rand. Jetzt gehören auch Türen, Fenster und Wände innerhalb des Umrisses zum Raum, wie die Liste offener Türen und Fenster sie schon zählte. `roomOpenings` in `roompanel.js`, `clipWallToRoom` in `roomclip.js` (Unit-Tests); der Browser-Test-Teil `11_live` prüft eine Kammerwand mit ihrer Tür in einem gewählten Raum.

## [3.78.2] - 2026-10-12
### Repariert
- **Ein Tipp direkt nach einer Kamerabewegung geht nicht mehr daneben** (#360): Wenn die Kamera sprang (in einen Raum, die Startansicht, ein Test), zielte ein Tipp oder Klick vor dem nächsten gezeichneten Bild mit der alten Blickrichtung der Kamera und konnte nichts oder das Falsche treffen. Die Weltmatrix der Kamera wird jetzt erneuert, bevor der Strahl eines Tipps gebaut wird (`picking.js`). Auf einem langsamen Rechner ließ das die Browser-Test-Prüfung *in 3D wird das Dach angetippt* (Teil `10_roofs`) ab und zu scheitern; die Prüfung bewegt die Kamera und tippt jetzt in einem Schritt, so testet sie diesen Fall immer.

## [3.78.1] - 2026-10-12
### Repariert
- **Ein gewählter Raum zeigt keine Geräte des Raums hinter der Wand mehr** (#358): Ist ein Raum gewählt (im Live-Modus angetippt, aus dem Raum-Menü, ein Raum-Tablet oder die Dashboard-Karte), wird nur dieser Raum gezeichnet, aber Geräte des Nachbarraums, die knapp hinter einer gemeinsamen Wand standen, tauchten auch darin auf. Der Raum behielt jedes Gerät bis 30 cm von seinem Rand, gedacht für Wandlampen an seiner eigenen Wand. Jetzt gehört ein Gerät außerhalb des Raums, aber nah an seinem Rand, nur dann zu ihm, wenn es nicht in einem anderen Raum der Etage steht; eine Wandlampe an einer Außenwand bleibt, und Wände, Türen und Fenster bleiben wie bisher. Das passt zum Raum-Feld, das schon nur die Geräte im Raum aufzählte. `deviceInIso` in `roomclip.js` (Unit-Test); der Browser-Test-Teil `11_live` prüft zwei Räume nebeneinander.

## [3.78.0] - 2026-10-12
### Neu
- **Dashboard-Karte: nur ein Raum in 3D, oder nur die Bedienung des Raums als eigene Karte** (#356): Mit einem gewählten Raum zoomte die Karte bisher hinein und öffnete das Raum-Feld darüber, und in einer Dashboard-Karte verdeckte das Feld den größten Teil des Raums. Die neue Karten-Option `view` (*Zeigen* im visuellen Editor) arbeitet mit `room` zusammen: `room` zeigt nur diesen Raum in 3D und verlässt ihn nie (kein Raum-Feld darüber, ein Tipp in den Raum geht nicht zur Etage zurück, keine Leiste oben, keine Suche, kein Warnbanner, das woandershin springt; nach der Ruhezeit geht die Kamera zum Raum zurück); `panel` zeigt nur das Raum-Feld dieses Raums, kartenfüllend, mit der Heizung darin und ohne Schließen-Knopf und ohne 3D-Bild dahinter (es wird nichts gezeichnet, das spart Strom). Beides nebeneinander gestellt zeigt den Raum und seine Bedienung zugleich. Ohne Raum sagt die Karte, man solle einen wählen; mit einem Add-on älter als 3.78.0 sagt sie, man solle das Add-on aktualisieren. Die Option *Raum-Feld* unter *In der Karte zeigen* sagt jetzt, dass sie auch den Start eines Raum-Tablets betrifft (ausschalten für die 3D-Ansicht eines Raums ohne das Feld). `view` in `cardmode.js` (Unit-Tests), `alone()` in `roompanel.js`, `needsNewer` in `dist/floorplan3d-card.js` (Unit-Tests); der Browser-Test-Teil `13_card` prüft beide Ansichten. In HACS: die Karte auf 3.78.0 aktualisieren, dann den Browser neu laden.

## [3.77.1] - 2026-10-11
### Repariert
- **Dashboard-Karte: „Add-on nicht gefunden“ ab Home Assistant 2026.2** (#352): Die Karte findet das Add-on über sein Seitenleisten-Panel, und seit Home Assistant 2026.2 nennt das Panel sein Add-on in `config.addon` statt in `config.ingress`, darum sagte die Karte (und die Vorschau in ihrem Editor) *Das 3D-Floorplan-Add-on wurde nicht gefunden*, obwohl das Add-on lief. Die Karte liest jetzt beides. Ist das Add-on nicht in der Seitenleiste und das Repository unter einer anderen Adresse hinzugefügt, schaut die Karte eines Administrators auch in der Liste der installierten Add-ons nach. Die Meldung nennt die Add-on-Namen, die sie versucht hat, und sagt *Einstellungen → Apps* (der neue Name der Add-ons). `slugs` und `slugsFromList` in `dist/floorplan3d-card.js` (Unit-Tests); der Browser-Test nutzt das neue Panel-Format und die Liste. In HACS: die Karte auf 3.77.1 aktualisieren, dann den Browser neu laden.

## [3.77.0] - 2026-10-11
### Neu
- **Beispiel: Musterhaus mit allem drin**: Das Import-Fenster hat ein drittes Beispiel, *Beispiel: Musterhaus (alles drin)* (`examples/showcase.json`, auch in `docs/examples/` und über `GET /api/import/examples/showcase`). Ein Haus, das jeden Teil des JSON-Formats nutzt: alle 93 Gerätearten, alle 14 Arten von Türen und Fenstern (mit Rollläden, Fenstersensoren je Flügel, eigenen Größen), alle fünf Arten von Treppen (U über zwei Etagen, L, gerade, Wendeltreppe, Wandtreppe mit Podest), einen Keller mit ausdrücklichen Wänden, ein Erdgeschoss mit eigenem Umriss (Garage), ein Obergeschoss mit Dachterrasse, einen Luftraum über dem Wohnzimmer und eine Galerie, ein Satteldach mit einem Versatz in der Traufe, drei Arten von Gauben und Solarpanels, ein Gartenhaus mit eigenem Walmdach, Stromkabel vom Hausanschluss über Zähler, Sicherungskasten, Wechselrichter und Batterie zur Wallbox, eine Küchenzeile, Nanoleaf, LED-Ring und einen Garten mit Pool, Brücke und Solarpanels auf dem Boden. Ein Unit-Test sorgt dafür, dass das Beispiel weiter jede Geräteart, jede Öffnungs-Vorlage und jede Treppenart nutzt, und ein neuer Browser-Test-Teil `14_showcase` importiert es über das Fenster.

### Repariert
- **JSON-Import** (#353): Ein Raum mit `"terrace": true` (Dachterrasse) bekommt keine Wände mehr an seinen offenen Seiten, nur dort, wo er an einen gewöhnlichen Raum stößt; Dinge auf der Etage der Art `roof` (Solarpanels auf dem Dach, die Räume eines Dachbodens) werden jetzt importiert und exportiert, statt stillschweigend wegzufallen; der Grundkasten eines Dachs und weiterer Dächer bewegt sich wie die Räume mit `building.origin`; das Importschema (`/api/import/schema`, auch von *KI-Prompt kopieren* benutzt) listet wieder alle Gerätearten auf (13 fehlten, darunter `wallbox`, `battery`, `solarpanel`, `inverter`, `kitchenrun`, `bridge`) und beschreibt Schleppgauben (`shed`, `sp`) und Versätze in der Traufe (`steps`). Ein Test hält die Gerätearten des Schemas im Einklang mit der Bibliothek.

## [3.76.0] - 2026-10-11
### Verbessert
- **Durchsichtig: Nur die Wand wird durchsichtig, nicht ihre Türen und Fenster** (#350): Mit *Durchsichtig* an (Ansicht-Menü oder ⚙) verblassen beim Drehen der Kamera die Wände, die zur Kamera zeigen, und mit ihnen ihre Fenster (Rahmen, Glas, Rollladen) und Türen (Rahmen, Blatt), so verschwanden diese fast. Jetzt verblasst nur die Wand selbst; Türen und Fenster behalten ihr normales Aussehen, und die Möbel hinter der Wand bleiben wie bisher fest. `fadesWithWall` in `cutaway.js` (Unit-Test); der Browser-Test prüft eine Wand mit Tür und Fenster und einem Sofa dahinter.

## [3.75.1] - 2026-10-11
### Repariert
- **Die Dashboard-Karte wird wieder von HACS installiert** (#348): HACS lud nur die Demo-Datei herunter und nicht die Karte, darum sagte ein Dashboard *Custom element doesn't exist: floorplan3d-card* (und `/hacsfiles/HA-Floorplanner/floorplan3d-card.js` gab 404). Sobald ein Release Dateien angehängt hat, lädt HACS nur diese herunter, und jedes Release hatte nur die Demo angehängt. Jetzt trägt jedes Release auch `floorplan3d-card.js`, angehängt, wenn das Release angelegt wird (bevor es veröffentlicht wird), und der Release-Workflow fügt sie dem neuesten Release hinzu, wenn sie fehlt. In HACS: die Karte auf 3.75.1 aktualisieren (oder ⋮ → *Erneut herunterladen*), dann den Browser neu laden.

## [3.75.0] - 2026-10-11
### Neu
- **Dashboard-Karte: der 3D-Grundriss auf jedem Home-Assistant-Dashboard** (#13): Die neue Lovelace-Karte `custom:floorplan3d-card` zeigt die Live-3D-Ansicht des Add-ons in einem Dashboard, ohne Bearbeiten; ein Tipp auf ein Gerät steuert es wie im Add-on (die Live-Karte, das Raum-Feld, das eigene Detailfenster von Home Assistant). Installiert über **HACS** (dieses Repository als benutzerdefiniertes Repository der Art *Dashboard* hinzufügen, die Karte wird dann von selbst geladen) oder von Hand (`dist/floorplan3d-card.js` nach `/config/www`, Ressource `/local/floorplan3d-card.js`). Die Karte findet das Add-on von selbst (sein Seitenleisten-Panel, sonst die üblichen Namen; Option `addon` für alles andere), öffnet es wie das Seitenleisten-Panel über Home Assistant Ingress und hält die Ingress-Sitzung am Leben. Optionen, alle freiwillig und auch im visuellen Editor (Etagen, Räume und Häuser als Ausklapplisten aus dem Add-on): `floor` (ein Name, eine Zahl mit 0 = Erdgeschoss und -1 = Keller, oder `house` für das ganze Haus), `room`, `house`, `title`, `height` (oder `fill` für den ganzen Bildschirm; in einem Abschnitte-Dashboard nimmt die Karte die Größe ihrer Zelle), `theme` (`auto` folgt dem dunklen / hellen Modus von Home Assistant, oder `dark`, `light`, `holo`), `quality` (`low` / `high`), `walls` (`auto`, `see_through`, `low`, `full`), `labels`, `heatmap` (`temp`, `humid`, `co2`), `alerts`, `idle_return` (Minuten, zurück zur Etage der Karte), `night` (`off`, `sun`, `time`), `room_panel`, `show_nav` und `show_bar` (die Leisten über dem Haus weglassen). Die Karte sagt, was falsch ist, wenn das Add-on fehlt, gestoppt oder zu alt ist. Das Aussehen einer Karte gilt nur für ihren Bildschirm und wird nie als Einstellung für alle gespeichert.
- Im Add-on öffnet `?card=1` die Seite so, wie die Karte sie braucht: Live-Ansicht ohne Bearbeiten-Leisten, die Optionen der Karte aus der Adresse. Neues Modul `cardmode.js` (Unit-Tests); das Aussehen der Karte geht über die Benutzer-Voreinstellungen (`viewprefs.js`, `CARD_FIELDS`), eine Karte ohne Raum-Feld sagt `roompanel.js`, es nicht zu öffnen. In einer niedrigen Karte sitzt die Farbskala der Raumfärbung oben, weg vom Kompass. Die Karte selbst ist `dist/floorplan3d-card.js` (eine Datei ohne Build-Schritt, Unit-Tests `tests/card.test.mjs`), `hacs.json` macht das Repository zu einem HACS-Dashboard-Repository. Neuer Browser-Test-Teil `13_card` (die Karte auf einem nachgebauten Dashboard mit der echten Seite des Add-ons darin).

## [3.74.0] - 2026-10-11
### Neu
- **Eine Schleppgaube geht bündig bis an den Rand des Dachs** (#345): Eine Schlepp- oder Flachdachgaube auf einem Satteldach konnte den Giebel nicht erreichen: Sie hielt immer einen Abstand zum Rand des Dachs. Jetzt bleibt sie zwischen den Giebelwänden, und mit *Abstand zum Giebel* 0 (oder dem Regler am Ende) gehen ihre Vorderwand, Seitenwand und ihr Dach bündig bis an den Rand des Dachs, so sind der Giebel des Dachs und die Seite der Gaube eine Fläche. Dasselbe am anderen Ende, und an beiden Enden bei einer Gaube so lang wie das Haus. Eine Giebelgaube und Gauben auf einem Walmdach behalten ihren Abstand. `fitDormer` in `dormer.js` (Unit-Tests).
- **Die Ecken eines Versatzes einzeln ziehen** (#345): Im 2D-Plan hat jeder Versatz in der Traufe des gewählten Dachs zwei Ecken (Kreise), eine an jedem Stück. Eine davon zu ziehen, verschiebt den Versatz entlang des Firsts (mindestens 30 cm vom nächsten) und die Traufe seines Stücks nach außen oder innen, in 5-cm-Schritten (Alt: frei). `cornerHandles` und `moveCorner` in `roofsteps.js` (Unit-Tests); die Browser-Tests ziehen eine Ecke und prüfen die bündige Gaube.

## [3.73.0] - 2026-10-11
### Neu
- **Dach mit Versatz: ein Haus vorne schmaler und hinten breiter** (#342): Die Traufen eines Sattel- oder Flachdachs können jetzt Versätze haben. Ab einem Punkt entlang des Firsts liegt die Traufe einer Seite weiter außen (oder innen) als der Rest, wie dort, wo ein Haus ein Stück vorspringt. Der First bleibt gerade und auf einer Höhe, und die Traufe bleibt auf der Höhe der Wände, darum ist das Dach dort, wo das Haus breiter ist, etwas flacher; an einem Versatz schließt ein kleines senkrechtes Dreieck die Lücke zwischen den zwei Dachflächen. Im 2D-Plan (auch in 2D + 3D): auf der Dach-Etage das Dach anklicken, mit Doppelklick auf seinen Rand dort teilen, dann den Rauten-Griff eines Stücks nach außen oder innen ziehen (5-cm-Schritte, Alt: frei); ein Doppelklick auf eine Raute entfernt den Versatz wieder. Das Dach-Feld (*Etage verwalten*) hat eine Karte je Versatz (Seite, ab wo, wie weit außen) und *+ Versatz*. Die Wände unter dem Dach werden in der richtigen Neigung geschnitten, Solarpanels liegen darauf, und eine Gaube steht auf der Dachfläche unter ihrer Mitte. Ein Walmdach behält sein Rechteck. Der JSON-Import kennt `steps` (`side`, `at`, `out`). Neues Modul `roofsteps.js` (Unit-Tests); Gauben, Dachfläche, Wandschnitt (der Shader nimmt jetzt bis zu 8 Neigungsebenen, jede auf ihrem eigenen Stück), Solarpanels und der 2D-Plan nutzen es; neuer Browser-Test-Teil `12_roofsteps`.

### Verbessert
- Die Unit-Tests der Gauben laufen mit den anderen Modul-Tests (sie importieren jetzt `roofsteps.js`).

## [3.72.0] - 2026-10-11
### Neu
- **Die Fenster der Räume scheinen durch eine Schleppgaube** (#341): Eine lange Schleppgaube (3.71.0) läuft über mehrere Räume, aber eine Gaube hat nur ein eigenes Fenster. Jetzt kann jeder Raum darunter sein eigenes Fenster haben: wie gewohnt eine Tür oder ein Fenster in die Wand des Raums unter der Gaube setzen (Werkzeug *Tür/Fenster*). Wo die Vorderseite der Gaube auf so einer Wand steht (parallel, höchstens 25 cm davor oder dahinter), bekommt ihre Vorderwand ein Loch für jede Tür und jedes Fenster dieser Wand, so scheinen die echten Fenster mit Rahmen, Glas und Rollladen durch die Gaube. Es sind gewöhnliche Fenster: Kontakt, offen / zu, Raum, Rollladen, die Liste „n offen“. Das eigene Fenster der Gaube lässt sich wie bisher ausschalten (Haken *Fenster*). Geht bei jeder Gaubenart. Die Löcher kommen aus `frontHoles` in `dormerwin.js`, die Vorderwand wird in `dormerParts` (`dormer.js`) um sie herum ausgeschnitten (beide mit Unit-Tests); der Browser-Test setzt ein Fenster unter eine Schleppgaube.

## [3.71.0] - 2026-10-11
### Neu
- **Lange Schleppgaube** (#339): Eine Gaube kann jetzt eine *Schleppgaube* sein: Ihre Vorderwand geht senkrecht hoch, und ihr Dach läuft mit eigener, flacherer Neigung unterhalb des Firsts ins Hauptdach. So wird ein Teil einer Dachseite angehoben und bleibt doch dasselbe Dach: Die Räume darunter werden nicht mehr von der Schräge angeschnitten, sondern haben gerade Wände. *Schleppgaube* als Dach der Gaube im Dach-Feld wählen (Etage *Dach*, Abschnitt *Gauben*): Sie wird auf die Außenwand gesetzt (ihr Abstand zur Traufe wird der Überstand) und bekommt ein Feld für ihre Neigung (15°, wenn nichts eingestellt ist). Eine Schlepp- oder Flachdachgaube darf so lang sein wie das Dach (eine Giebelgaube bleibt höchstens 5 m breit). Wenn die gewählte Wandhöhe und Neigung über den First reichen würden, wird zuerst das Gaubendach flacher und erst dann die Wand niedriger, wenn selbst das nicht reicht; das Neigungsfeld zeigt, was genommen wird. Das Fenster einer Schleppgaube ist höchstens 1,2 m breit, mitten in ihrer Vorderseite.
- **Wo eine Gaube anfängt** (#339): Ein neues Feld *Abstand zum Giebel* sagt in Metern, wo eine Gaube anfängt (vom Giebel links oder oben im Plan), neben dem Regler. Ändert man die Breite, bleibt dieser Anfang.

### Verbessert
- **Das Dach hat ein Loch unter jeder Gaube** (#339): Die Schräge des Hauptdachs läuft nicht mehr durch den Raum unter einer Gaube (zu sehen durch die Wände, in der Raumansicht und wenn die Kamera nahe kommt); die Wände und das Dach der Gaube schließen das Loch. Unter einer Schleppgaube reichen die Wände des Stockwerks darunter bis an ihr schräges Dach. Der JSON-Import kennt `"type": "shed"` mit `sp` (ihre Neigung in Grad) und Gauben bis 30 m Länge. Die Geometrie steht in `dormer.js` (`roofSurface`, `dormerStart`, `posForStart`) und `attic.js` (Unit-Tests); der Browser-Test wählt eine Schleppgaube im Feld.

## [3.70.1] - 2026-10-10
### Repariert
- **Live-Karte: Knöpfe und Regler verschwinden nicht mehr unter dem Finger** (#336): Solange die Karte einer Lampe im Live-Modus offen war, zeichnete jede Zustandsänderung irgendeiner Entität im Haus (Stromzähler, Temperaturen … alle paar Sekunden) die ganze Karte neu. Ein Tipp auf An / Aus, eine Farbe oder eine Szene konnte verloren gehen (der Knopf wurde zwischen Finger auf und Finger hoch ersetzt), ein Ziehen an der Helligkeit wurde abgebrochen, und eine offene Farbauswahl oder Effektliste ging zu. Die LED-Ring-Karte und die Kamera-Karte taten dasselbe. Wie die Rollladen-Karte (3.70.0) wird die Karte jetzt nur noch neu gezeichnet, wenn sich etwas ändert, das sie zeigt: das Gerät, der Zustand seiner Entität, Helligkeit, Farbe und Effekte, die Szenen, die Lichter des Raums, die Abschnitte des LED-Rings, die Bewegung der Kamera, die Sprache. Solange ein Regler gehalten wird oder ein Regler, eine Farbauswahl oder eine Effektliste den Fokus hat, wird gar nicht gezeichnet; was sich in der Zeit geändert hat, zeigt sich, wenn der Regler losgelassen wird oder der Fokus die Karte verlässt. Der Schlüssel ist `popupKey` in `livepopup.js` (Unit-Tests); der Browser-Test öffnet die Karte einer Lampe, ändert eine Temperatur und prüft, dass die Knöpfe dieselben Elemente sind.

## [3.70.0] - 2026-10-10
### Verbessert
- **Rollladen-Karte wie in Home Assistant** (#335): Ein Tipp auf die 🪟-Kugel eines Rollladens im Live-Modus öffnet eine Karte nur für den Rollladen, mit allem auf einmal: wie weit er offen ist in großer Schrift, ein hoher Regler, der den Behang zeigt (ziehen oder dorthin tippen, wohin er soll: Der Rollladen fährt dorthin, wenn man loslässt), daneben *Hoch* / *Stopp* / *Runter* und darunter die schnellen Stellungen 0 / 25 / 50 / 75 / 100 %. Eine gerade gewählte Stellung zeigt sich sofort und bleibt, solange der Rollladen dorthin unterwegs ist. Die Karte wird nur neu gezeichnet, wenn sich der Rollladen ändert (nicht bei jeder Zustandsänderung im Haus, die einen Tipp verschlucken konnte), und am Handy bleibt sie über den Ansichts-Knöpfen unten (*Normal*, *Temp.* …), die ihren unteren Teil verdeckten. Neues Modul `shuttercard.js`; die Regeln (Stellung unter dem Finger, was sich zeigt, während der Rollladen fährt) stehen in `shutters.js` (Unit-Tests); der Browser-Test zieht den Regler und tippt eine schnelle Stellung an.

### Repariert
- **Die Rollladen-Karte zeigte den Kontakt des Fensters** (#335): Ein Tipp auf die Kugel eines Rollladens zeigte oben auf der Karte auch den Kontaktsensor des Fensters („Fenster · Offen · binary_sensor…“). Jetzt zeigt sie nur den Rollladen; der Kontakt bleibt im Raum-Feld und in der Liste „n offen“.
- **Die Kugel des Rollladens hing unter dem Fenster** (#335): Wo zwischen Fenster und Decke wenig Platz war, saß die Kugel unter dem Fenster an der Fensterbank. Jetzt sitzt sie immer oben auf dem Fenster, wo sich der Rollladen aufrollt, mit dem Schild („↕ 40 % offen“) darüber.

## [3.69.1] - 2026-10-10
### Repariert
- **Einstellungen: zwei schnelle Änderungen hintereinander** (#333): Zwei Einstellungen schnell nacheinander zu ändern (z. B. die Sprache und gleich danach das Design) konnte mit der Meldung enden, die Einstellungen seien an einem anderen Bildschirm geändert worden, einem Neuladen der Seite und einer verlorenen zweiten Änderung. Die zweite Änderung wurde gespeichert, bevor das erste Speichern zurückkam, noch mit ihrer alten Versionsnummer (ETag), und das Add-on lehnte sie ab. Jetzt wird nacheinander gespeichert: Eine Änderung, die gemacht wird, während ein Speichern unterwegs ist, wird gleich danach gespeichert, und die Antwort des älteren Speicherns überschreibt die neuere Änderung nicht mehr. `oneAtATime` in `settings.js` (Unit-Tests).

### Verbessert
- **Browser-Test in Teilen, alle gleichzeitig**: Der Browser-Test (über 450 Prüfungen, etwa 13 Minuten hintereinander) ist in Teile aufgeteilt (`tests/e2e/parts/`). Jeder Teil baut zuerst dasselbe Testhaus und läuft dann für sich, darum lässt die CI alle Teile gleichzeitig als eigene Jobs laufen (ein paar Minuten); der Job `e2e` sammelt ihre Ergebnisse. `tests/e2e/run.sh power roofs` lässt nur die Teile laufen, die eine Änderung abdecken (`--list` zeigt sie). Eine Änderung, die nicht ändern kann, was der Browser zeigt (nur Text, Unit-Tests oder Werkzeuge), überspringt den Browser-Test. Die Bilder, die der Test macht, werden nicht mehr in git aufbewahrt.

## [3.69.0] - 2026-10-10
### Neu
- **Rollläden an jedem Fenster, auch in Gauben** (#331): Jedes Fenster hat in seinen Eigenschaften einen neuen Haken „Rollladen“. Angehakt bekommt es ein Feld für die eigene Home-Assistant-Entität des Rollladens (ein Cover), getrennt vom Kontaktsensor des Fensters. In 3D kommt außen vor dem Glas ein Behang aus Lamellen so weit herunter, wie das Cover geschlossen ist (seine Stellung, sonst offen / zu), und fährt mit gleichmäßiger Geschwindigkeit mit ihm hoch und runter, wie ein Motor (ganz in etwa 3 s); er hängt auf der Seite der Wand ohne Raum, und die Flügel so eines Fensters kippen nach innen. Ein Schild über dem Fenster sagt, wie weit er offen ist („↕ 60 % offen“, wie die Werte-Schilder der Geräte; mit ihnen in den Einstellungen ausschaltbar). Im Live-Modus öffnet eine 🪟-Kugel am Fenster eine Karte mit hoch, Stopp, runter und einem Regler für die Stellung; das Raum-Feld listet den Rollladen unter „Abdeckungen“; der 2D-Plan markiert ihn außen am Fenster (im Live-Modus mit „↕ 60 % offen“). Ein offener Rollladen ist kein offenes Fenster: Für „n offen“ und die Warnungen zählt nur der Kontakt. Die Fenster von Gauben haben denselben Haken (an der Gaube gespeichert, außen ist weg vom First). Abdeckungen im Raum-Feld lesen sich jetzt „60 % offen“ statt des rohen Zustands von Home Assistant; Rollläden, die offline sind, stehen in der Offline-Liste, die Suche findet ein Fenster über den Namen seines Rollladens. Der JSON-Import und -Export kennen `shutter` und `shutterEntity`. Logik im neuen `shutters.js` (Unit-Tests); der Browser-Test bedient ihn.

## [3.68.0] - 2026-10-10
### Neu
- **In Home Assistant umbenannt, im Plan umbenannt**: Wenn sich die ID einer Entität in Home Assistant ändert (dort umbenannt, von Zigbee2MQTT mit „update Home Assistant entity ID“ oder von einem anderen Add-on wie dem Zigbee Devices Manager), bekommt jedes gesetzte Gerät, jeder LED-Ring-Abschnitt, jedes TV-Hintergrundlicht, jeder Tür-/Fensterkontakt und jedes Kabel, das damit verbunden ist, die neue ID, in jedem Haus, ebenso die Einstellungen (Wetter-Entität) und `users.json`. Ein Gerät, dessen Name noch der Name aus Home Assistant ist, bekommt den neuen Namen; ein von Hand eingetippter Name bleibt. Das Add-on hält eine eigene Verbindung zu Home Assistant (auch ohne offenen Browser), erkennt eine Entität an ihrem Registereintrag (Integration + eindeutige ID, so zählt auch Löschen und neu Anlegen) und holt Umbenennungen nach, die gemacht wurden, während es gestoppt war (`renames.json` in den Daten des Add-ons). Eine offene Ansicht frischt ihren Plan und ihre Rückgängig-Liste sofort auf, und ein Plan, den ein Browser speichert, der die Umbenennung verpasst hat, bekommt auch die neuen IDs. Logik im neuen `renames.py` und `renames.js` (Unit-Tests); der nachgebaute Home Assistant des Browser-Tests kennt das Entitätenregister und Umbenennungen.

## [3.67.1] - 2026-10-10
### Repariert
- **Leere Seite nach einem Update** (#328): Nach dem Update auf 3.67.0 konnte die Seite leer bleiben (Knöpfe ohne Text, kein Haus). Der Browser hatte ein altes `modelfx.js` neben dem neuen `app.js` behalten, darum konnte `app.js` gar nicht starten. Das Add-on schickt jetzt `Cache-Control: no-cache` für die Dateien der Oberfläche, so prüft der Browser sie immer beim Add-on nach (eine schnelle Antwort „unverändert“, wenn sich nichts geändert hat). Als Sicherheitsnetz merkt das neue `bootguard.js`, wenn `app.js` nicht starten kann, holt jede Datei einmal am Cache vorbei und lädt neu. Hilft das nicht, zeigt es eine Meldung mit dem, was zu tun ist, statt einer leeren Seite.

## [3.67.0] - 2026-10-10
### Neu
- **LED-Ring: jeder Abschnitt beim Bearbeiten in seiner eigenen Farbe** (#325): Im Bearbeiten-Modus wird jeder Abschnitt eines LED-Rings in einer eigenen sanften Farbe gezeichnet, im 2D-Plan (Linie und Nummer), in 3D und als farbiger Rand seines Kastens in den Eigenschaften, so sieht man, wo jeder Abschnitt verläuft, bevor man ihm ein Licht gibt. Eingeschaltete Abschnitte behalten ihre echte Lichtfarbe; der Live-Modus sieht aus wie bisher. Farben in `ledring.js` (`sectionHex`, Unit-Test); das 3D-Aussehen des Rings ist von `app.js` nach `modelfx.js` umgezogen (`ringLook`).

## [3.66.1] - 2026-10-10
### Repariert
- **Zustände zeigen sich wieder sofort** (#323): Eine Änderung in Home Assistant brauchte manchmal etwa 30 Sekunden, bis sie erschien. Ein Browser, der keine Nachrichten annahm (ein schlafendes Tablet, ein Handy ohne Netz), hielt den Live-Kanal für jede andere Ansicht auf, bis der Herzschlag es bemerkte. Jeder Browser hat jetzt in `LiveHub` seine eigene Warteschlange und seinen eigenen Sender; einer, der 5 s feststeckt, fällt heraus und verbindet sich mit der vollen Liste neu. Ein Tablet oder Handy, das aufwacht, holt auch sofort die Zustände.

## [3.66.0] - 2026-10-09
### Neu
- **Die Startansicht lässt sich wählen** (#315): In den Einstellungen (Abschnitt Wandtablet) speichert „📌 Aktuelle Ansicht nehmen“ die gerade gezeigte Ansicht (Haus, Etage oder ganzes Haus, Raum, Kamera) als Startansicht für alle; „Automatisch“ geht zum alten Start zurück (der Raum des Benutzers oder das Erdgeschoss). Im Benutzer-Fenster kann jeder Benutzer seine eigene bekommen („Start: aktuelle Ansicht nehmen“). Die Seite öffnet sich damit, und ein Wandtablet kehrt nach der Ruhezeit dahin zurück. Gespeichert in `startViews` (auch in users.json), `api/me` gibt die eigene des Benutzers oder die für alle heraus. Logik im neuen `startview.js` (Unit-Tests).
- **Sicherheit: die aufgezeichneten Tage als Liste** (#317): Das Backup-Fenster listet die aufgezeichneten Tage auf, jeden zum Abspielen (▶) oder Herunterladen (⬇).
### Verbessert
- **Backup in der oberen Leiste** (#321): Das ganze Backup, die automatischen Backups und die Aufzeichnung für die Sicherheit sind vom Seitenfeld in ein Fenster hinter dem neuen Knopf „🗄️ Backup“ umgezogen; der Abschnitt im Seitenfeld heißt jetzt nur „Häuser“. Die zwei Felder der Sicherheit werden jetzt auch beim Ändern gespeichert.
- **Sicherheits-Leiste über die ganze Breite** (#316): Die Leiste mit der Zeitachse nutzt jetzt die ganze Breite des Bildschirms.
### Repariert
- **Kein dunkler Boden in 3D beim Setzen** (#320): Mit einem Zeichen-Werkzeug (Gerät, Treppe …) verschmolz das 3D-Raster zu einer dunklen Fläche, die den Rasen verdeckte (600 feine Linien über 60 m). In 3D haben seine Linien jetzt mindestens 50 cm Abstand und sind durchsichtig; das Einrasten nutzt weiter die Raster-Einstellung.
- **Tipp-Kugeln verdecken einander nicht mehr** (#314): Kugeln, die auf dem Bildschirm aufeinander landen (eine Stehlampe vor einer Deckenlampe, Dinge schräg gesehen hintereinander), rücken jetzt auf dem Bildschirm auseinander, jedes Mal, wenn sich die Kamera bewegt (`spreadScreen` in `tapballs.js`, Unit-Tests).

## [3.65.0] - 2026-10-08
### Neu
- **Sicherheit: Zoom und Symbole auf der Zeitachse**: Eine neue 🔍-Wahl in der Leiste stellt ein, wie viel vom Tag die Zeitachse zeigt (24 h, 12 h, 6 h, 3 h, 1 h, 30 min, 10 min; am Computer auch mit dem Mausrad über der Linie). Die Linie folgt dem Abspielen, und die Uhrzeiten darunter passen zum gezeigten Teil. Jede Änderung ist jetzt ein Symbol auf der Linie (💡 Licht, 🚪 Tür, 🪟 Fenster, 🏃 Bewegung, 🔥 Rauch, 🔒 Schloss, 👤 Person, 🌡️ Klima …), hell für „an“; zu nah beieinander liegende Ereignisse teilen sich ein Symbol mit Zahl, so trennt Hineinzoomen sie. Ein Tipp auf ein Symbol springt dorthin; sein Tooltip listet, was passiert ist. Der gewählte Zoom bleibt im Browser gemerkt. Logik in `timeline.js` (`follow`, `markers`, `eventIcon`, Unit-Tests).

## [3.64.2] - 2026-10-08
### Repariert
- **Raumansicht: kein Dach, das über dem Raum schwebt** (#306): Das durchsichtige Dach über einem gewählten Raum (3.55.0) wird jetzt nur gezeichnet, wenn das Dach wirklich zum Raum gehört: Seine Schräge schneidet den Boden des Raums (Kniestock) oder eine Gaube sitzt über dem Raum. Ein Dach, das einfach oben auf dem Stockwerk darunter sitzt, liegt über der Decke und schwebt nicht mehr über jedem Raum. `roofOverRoom` in `attic.js` (Unit-Test).

## [3.64.1] - 2026-10-08
### Repariert
- **Ganzes Haus: Die Etagen-Karten verstecken sich, solange ein Raum geöffnet ist** (#304): Ein Tipp auf einen Raum in der Ansicht des ganzen Hauses zoomt hinein; die Etagen-Karten (Räume, Lichter an, Fenster offen) schweben nicht mehr im leeren Raum daneben. Zurück zum ganzen Haus zeigen sie sich wieder. `cardsShown` in `floorcards.js` (Unit-Test).

## [3.64.0] - 2026-10-08
### Neu
- **Sicherheit**: Das Add-on zeichnet jetzt auf, was im Haus schaltet (Lichter, Schalter, Türen und Fenster, Abdeckungen, Personen, Schlösser, Klima …; Sensoren höchstens alle 5 Minuten), für jede in einem Grundriss gesetzte Entität, eine Datei je Tag in `addon_configs/…_floorplan3d/timeline/YYYY-MM-DD.jsonl`. Der neue Knopf 🛡️ *Sicherheit* (Werkzeugleiste; am Handy im ☰-Menü) listet die aufgezeichneten Tage (jede Datei lässt sich auch herunterladen) und spielt einen Tag in derselben 3D-Ansicht ab: unten eine Leiste mit Wiedergabe / Pause, vorheriges / nächstes Ereignis, Geschwindigkeit (×1 … ×3600), ein Regler über den Tag mit den Ereignissen als kleinen Strichen und die Liste, was wann geschaltet hat. Das Haus zeigt die aufgezeichneten Zustände (Lichter, Farben, offene Fenster, Warnungen …); solange es offen ist, lässt sich nichts schalten, und Live-Änderungen warten, bis es geschlossen ist. Geht an Handy, Tablet und Computer. Die Aufzeichnung hat ihre eigene Verbindung zu Home Assistant und hört nur zu, so sind die Live-Ansicht und Home Assistant nicht betroffen; geschrieben wird alle paar Sekunden gesammelt, eine Tagesdatei ist auf 30 MB begrenzt. *Häuser & Backup → Sicherheit*: Aufzeichnung ausschalten, Tage zum Aufbewahren (normal 7 plus heute). Das Benutzer-Fenster kann sie für einen Benutzer sperren (auch der Server lehnt dann ab). Aufzeichnung in `timeline.py`, Logik des Abspielens in `timeline.js` (Unit-Tests), Bildschirm in `timelineui.js`.

## [3.63.0] - 2026-10-08
### Verbessert
- **Handys zeigen nur das Haus** (#299): Am Handy (Touchscreen, schmal oder quer gehalten) läuft die App immer im Live-Modus und in 3D. Das ☰-Menü bietet nicht mehr Bearbeiten / Live, 2D und 2D + 3D oder die Benutzer an; Haus wechseln, „Fit“, die Version und ⚙ bleiben. Tablets und Computer bleiben unverändert. Logik in `phonemenu.js` (`isPhoneScreen`, `phoneView`) mit Unit-Tests.

## [3.62.0] - 2026-10-08
### Neu
- **Mehrere ausgewählte Dinge bewegen sich zusammen**: Nachdem man mehrere Dinge mit Umschalt / Strg + Klick oder einem Rahmen ausgewählt hat, bewegt das Ziehen von einem davon im 2D-Plan (auch in der Ansicht 2D + 3D) jetzt alle um dasselbe Stück, in einem Rückgängig-Schritt; sie bleiben ausgewählt. Mit einer bewegten Wand verbundene Wände strecken sich mit, wie wenn eine Wand gezogen wird; Türen und Fenster gehen mit ihrer Wand; gesperrte Dinge bleiben. Ein einfacher Klick auf eines davon wählt weiter nur dieses aus. Logik in `multisel.js` (`groupTargets`, `moveGroup`) mit Unit-Tests.

## [3.61.0] - 2026-10-08
### Neu
- **Benutzer: Dinge für einen Benutzer / ein Tablet sperren**: Im Benutzer-Fenster hat das ⚙-Kästchen jedes Benutzers jetzt auch „🔒 Gesperrt“ mit Haken: Geräte schalten, Details von Home Assistant (ⓘ), Kameras, Strom- und Zähler-Übersicht, Farbansichten (Temperatur, Feuchte, CO₂, Strom), das Menü „Ansicht“, 2D / 3D umschalten, Haus wechseln, Suche und die Einstellungen (⚙). Angehakte Dinge sind für diesen Benutzer versteckt; Schalten und Kamerabilder lehnt auch der Server ab. Die Sperren werden mit den Benutzern gespeichert (auch in users.json). Neues Modul `userlocks.js` mit Unit-Tests.

## [3.60.1] - 2026-10-08
### Repariert
- **Handys: Etagen-Karten bleiben beim Hineinzoomen neben dem Haus (#294)**: Nahes Hineinzoomen in der Ansicht des ganzen Hauses schob die Etagen-Karten in die Mitte des Bildes, auf das Haus. Jetzt bleiben sie auf der Seite mit mehr Platz neben dem Haus, auch wenn sie dadurch teilweise oder ganz aus dem Bildschirm rutschen; Herauszoomen holt sie zurück.

## [3.60.0] - 2026-10-08
### Neu
- **Leistungsanzeige (FPS und mehr)**: Die Ausklappliste *Ansicht* hat *⏱ Leistung: aus / FPS / alle Werte*. *FPS* zeigt die Bilder pro Sekunde oben rechts im 3D-Bild (💤, wenn das Bild absichtlich ruht, um Strom zu sparen); *alle Werte* fügt die Zeit pro Bild (Mittel und längste), die Arbeit pro Bild, Zeichenaufrufe, Dreiecke, Geometrien, Texturen, Shader, die Auflösung des Bildes, den Bildschirm, den Stromsparmodus, den Grafikchip und den Speicher (Chrome) hinzu. Je Gerät gemerkt, geht an Handy, Tablet und PC, das Kästchen lässt jede Berührung durch; an einem Wandtablet ohne das Menü tut `?fps=1` oder `?fps=all` in der Adresse dasselbe. Neues Modul `perfhud.js` mit Unit-Tests.

## [3.59.2] - 2026-10-08
### Repariert
- **Handys: Etagen-Karten neben dem Haus, nicht davor (#292)**: In der Ansicht des ganzen Hauses wird das Haus an hochkant gehaltenen Handys etwas nach links und etwas kleiner gezeichnet, so hält eine freie Spalte rechts die Etagen-Karten, und sie verdecken das Haus nicht mehr. Verlässt man die Ansicht des ganzen Hauses (eine Etage, ein Raum), zeigt sich das Bild wie bisher; Tablets und PCs bleiben unverändert.

## [3.59.1] - 2026-10-08
### Repariert
- **Handys: Die Etagen-Karten in der Ansicht des ganzen Hauses waren viel zu groß (#290)**: An hochkant gehaltenen Handys brauchte jede Karte vier Zeilen, und zusammen verdeckten sie das halbe Haus. Jetzt ist eine Karte der Name der Etage mit einer kurzen Zeile Symbolen darunter (▦ Räume, 💡 Lichter an, 🪟 Fenster offen; Lichter und Fenster nur, wenn es welche gibt), in kleinerer Schrift. Tablets und PCs behalten die vollen Karten.

## [3.59.0] - 2026-10-08
### Verbessert
- **Hochkant gehaltene Handys: mehr Platz für das Haus und das Raum-Blatt (#288)**: Die Werte oben (Strom-Übersicht, Wasser / Gas, offline, offen, Kameras / Bewegung) sind in einen Knopf „📊“ neben dem Etagen- und dem Raum-Knopf zusammengeklappt; ein Tipp öffnet sie als Liste, ein Tipp auf einen davon tut, was er immer getan hat. Braucht etwas Aufmerksamkeit (offene Türen / Fenster, Bewegung, Geräte offline), ist der Knopf rot und zeigt „⚠️ n“. Der Such-Knopf 🔍 ist von unten links nach oben rechts umgezogen, so nutzt das Raum-Blatt unten jetzt die ganze Breite. Quer gehaltene Handys, Tablets, PCs und Raum-Tablets bleiben unverändert. Neues Modul `phonestatus.js` mit Unit-Tests.

## [3.58.0] - 2026-10-08
### Neu
- **Eine Wand genau teilen (#286)**: Die Eigenschaften einer Wand haben *Wand teilen*: eine Ecke in genauem Abstand vom Anfang (z. B. 0,30 m, in der gewählten Längeneinheit) oder die Wand in 2 bis 10 gleiche Teile. Türen und Fenster bleiben bei ihrem Stück, Räume entlang der Wand bekommen die Ecke auch, Strg+Z nimmt es zurück. Neues Modul `wallsplit.js` mit Unit-Tests; Texte in 7 Sprachen.

### Repariert
- **Doppelklick auf eine Wand (#286)**: Ist die Wand ausgewählt (das macht der erste Klick des Doppelklicks), teilt der Doppelklick immer diese Wand, auch wenn ein Gerät, ein Gartenobjekt (Rasen, Zaun …) oder ein Raum darunter liegt. Eine Ecke darf jetzt 5 cm vom Ende der Wand liegen (vorher 10 cm).

## [3.57.2] - 2026-10-08
### Verbessert
- **Hochkant gehaltene Handys: alles auf einem Bildschirm (#284)**: Die Werte oben (Strom-Übersicht, Wasser / Gas, offline, offen, Kameras) brechen in mehr Zeilen um und sind etwas kleiner, und die Ansichts-Knöpfe unten (Normal, Temp., Feuchte, CO₂, Strom) brechen auch um, so muss nichts mehr seitwärts gescrollt werden. Quer gehaltene Handys, Tablets und PCs behalten die eine Zeile.

## [3.57.1] - 2026-10-08
### Verbessert
- **Handys, obere Zeile (#281)**: So, wie der Besitzer es wollte, drei Knöpfe nebeneinander: ☰ (Werkzeugleiste), die Etage („Obergeschoss ▾“, öffnet die Liste der Etagen und das ganze Haus) und die Räume („Zimmer ▾“, die Raumliste der gezeigten Etage). In 3.57.0 waren Etagen und Räume eine gemeinsame Liste. Eine Etage oder ein Raum schließt seine Liste. PC und Tablets bleiben unverändert.

## [3.57.0] - 2026-10-08
### Neu
- **Handys: Etagen und Räume in einer Ausklappliste (#281)**: Statt der Reihe von Etagen-Pillen, die seitwärts gescrollt werden musste, zeigen Handys oben einen Knopf mit der Etage (und dem gewählten Raum), z. B. „Obergeschoss · Kinderzimmer ▾“. Er öffnet eine Liste mit den Etagen und dem ganzen Haus, darunter die Räume der gezeigten Etage (in der Ansicht des ganzen Hauses die Räume jeder Etage). Eine Etage lässt die Liste offen, damit als Nächstes ein Raum gewählt werden kann; ein Raum schließt sie und öffnet den Raum. PC, Tablets und Raum-Tablets bleiben unverändert. Neues Modul `phonenav.js` mit Unit-Tests; Texte in 7 Sprachen.

### Repariert
- **Browser-Tests (CI)**: Die Tests handelten manchmal, bevor die Seite ihr Haus geladen hatte (feste Wartezeiten, die auf einem langsamen GitHub-Runner zu kurz waren), darum blieb die Prüfung ab und zu rot, obwohl nichts kaputt war (#280). Die Seite meldet jetzt, wann sie bereit ist (`ready()` im Test-Haken, nur mit `?debug=1`), und jede Testseite wartet nach dem Laden darauf.

## [3.56.1] - 2026-10-07
### Repariert
- **Handys, ☰-Menü (#277)**: In der Live-Ansicht ist die Werkzeugleiste (Bearbeiten/Live, 2D/3D, Haus, Version, Benutzer, Einstellungen) in einen ☰-Knopf oben links zusammengeklappt und öffnet sich als Ausklappliste, statt einer Zeile, die seitwärts gescrollt werden musste; das macht auch die obere Zeile für das Haus frei (`phonemenu.js`). Textfelder am Handy nutzen 16-px-Schrift, so zoomt das iPhone nicht mehr die ganze Seite heran, wenn man auf die Suche tippt. PC und Tablets bleiben unverändert.

### Verbessert
- **Dokumentation**: Die Roadmap listet nur noch, was wirklich offen ist (15 längst erledigte Punkte sind mit ihrer Version abgehakt); die Testliste für den Besitzer deckt 3.54.0 bis 3.56.1 ab (Abschnitt 36); der Modulplan zeigt die aktuelle Größe von `app.js`.

## [3.56.0] - 2026-10-07
### Neu
- **Gaubenfenster in der Wand des Raums (#275)**: Wenn eine Wand des Raums unter einer Gaube direkt hinter der Vorderseite der Gaube verläuft (von 25 cm davor bis dorthin, wo die Gaube auf das Dach trifft), wird das Gaubenfenster jetzt in diese Wand geschnitten: Es zeigt sich im Raum (auch in der Raumansicht), hat ein echtes Loch in der Wand und gehört zum Raum. Die Vorderseite der Gaube behält von außen ihre Glasscheibe. Liegt die Wand weiter weg, schiebt der neue Knopf **„Vorderseite auf die Wand setzen“** in der Gauben-Karte die Gaube so, dass ihre Vorderseite auf der Wand des Raums darunter liegt; die Karte sagt auch, wo das Fenster sitzt. `hostWall`, `eaveOntoWall`, `dormerWindows` in `dormerwin.js` mit Tests; Texte in 7 Sprachen.
- **Durchsichtiges Dach über einer Etage**: Wie in der Raumansicht zeigt eine Etage unter dem Dach (das Stockwerk direkt unter der Dach-Etage oder unter den Schrägen auf einem Kniestock) jetzt das Dach darüber durchsichtig, mit seinen Gauben, wenn diese Etage offen ist.

## [3.55.0] - 2026-10-07
### Neu
- **Durchsichtiges Dach über einem gewählten Raum**: Ist ein Raum gewählt (Raumansicht), wird das Dach darüber durchsichtig gezeichnet, mit der Dachschräge und den Gauben, aber nur der Teil über diesem Raum (auf den Umriss des Raums zugeschnitten), nicht das ganze Dach. So zeigt ein Gaubenfenster im Raum, wo es wirklich sitzt. Geht für die Stockwerke unter den Schrägen (Kniestock) und für das Stockwerk direkt unter der Dach-Etage. `coverRoofFloor` in `attic.js` (mit Tests), der Zuschnitt auf den Umriss des Raums in `atticclip.js`, das Zeichnen in `roofs.js`.

### Repariert
- **Handys, angetippter Raum**: Die Heizung ist jetzt Teil des Raum-Blatts statt eines zweiten Feldes oben, so bleibt der Raum dazwischen im Blick; das Blatt hält Abstand vom Home-Balken des iPhones; ein dunkler Kasten, den Chrome über dem scrollenden Blatt auf das 3D-Bild malte (er verdeckte den angetippten Raum), ist weg (`clip-path` am Blatt); die Kamera kommt etwas näher an den Raum. Der Hinweis „Änderungen werden nicht gespeichert“ der Demo blendet nach ein paar Sekunden aus, er verdeckte die Knöpfe unten. PC und Tablets bleiben unverändert.

## [3.54.0] - 2026-10-07
### Neu
- **Gaubenfenster sind echte Fenster**: Das Fenster in einer Dachgaube war nur eine blaue Scheibe. Jetzt ist es ein Fenster wie die in den Wänden: antippen, um ihm einen Kontaktsensor (auch einen je Flügel) und einen Namen zu geben, seine Art wählen; es wird rot und kippt auf, wenn der Sensor offen meldet, und es zeigt sich in der Liste „n offen“, im Raum-Feld des Raums unter der Gaube, in der Suche und in der Objektliste. So lässt sich das alte Fenster des Raums löschen und stattdessen das Gaubenfenster benutzen. Seine Größe und sein Platz kommen weiter von der Gaube (Dach-Feld); es zu löschen, schaltet das Fenster der Gaube aus. Mit dem Dach auf einem Kniestock gehört es zum Stockwerk unter den Schrägen (z. B. dem Atelier), sonst zur Dach-Etage. Neues Modul `dormerwin.js` mit Tests; Texte in 7 Sprachen.

### Repariert
- **Handys**: Quer gehalten sitzen die Etagen-Knöpfe jetzt oben als kleine Pillen (die Etagenbilder an der Seite passten nicht und verdeckten den Kompass). Ein angetippter Raum versteckt sich nicht mehr hinter dem Raum-Blatt unten: Das Bild rückt in den freien Teil hoch, und die Kamera steht auf schmalen Bildschirmen weiter zurück (`sheetview.js`, mit Unit-Tests). In der Live-Ansicht am Handy ist die Werkzeugleiste eine Zeile, die seitwärts scrollt (sie brauchte vier Zeilen), die Ansichts-Knöpfe (Normal, Temp. …) sind eine Zeile neben dem Kompass mit *Ansicht* zuerst, und quer gehalten rutschen die Knöpfe unten nicht mehr aus dem Bildschirm. PC und Tablets bleiben unverändert.

### Neu
- **Keine übersprungenen Releases mehr**: Wurden mehrere Pull Requests hintereinander gemergt, brach GitHub wartende Release-Läufe ab, und manche Versionen bekamen kein Release. Jeder Release-Lauf legt jetzt alle fehlenden Releases an (die Versionen im Changelog, die neuer sind als das neueste Release, jede an ihrem eigenen Commit, die älteste zuerst; nur die neueste wird „latest“), in einer eigenen Warteschlange. Ein Lauf von Hand kann auch ältere Lücken füllen („backfill“). Die Wahl der Versionen steht in `tools/release_versions.py` mit Tests. Eine Version, die nur einen Changelog-Eintrag hat, aber nie in `config.yaml` gesetzt wurde (in einer späteren Version mitgeliefert), bekommt kein Release, statt eines, das auf den neuesten Code zeigt.
- **Die Demo direkt auf GitHub Pages (#133)**: Der Demo-Workflow veröffentlicht die frisch gebaute Demo jetzt auch als Webseite, so lässt sie sich ohne Download im Browser ausprobieren. Dafür muss Pages einmal eingeschaltet werden (Settings → Pages → Source: GitHub Actions).

## [3.53.0] - 2026-10-07
### Neu
- **Bewohntes Dachgeschoss: Gauben, mehrere Stockwerke, Firsthöhe (#265)**:
  - Wo eine Gaube aus dem Dach steht, werden die Wände darunter nicht mehr an der Schräge geschnitten; sie reichen unter die Gaube (bis zum First einer Giebelgaube), so zeigt sich die Gaube im Schnitt.
  - Neue Wahl „Dach beginnt auf Etage“: Das Dach kann auf einem tieferen Stockwerk beginnen, z. B. zwei Stockwerke unter den Schrägen (Obergeschoss und Dachgeschoss); alle werden am Dach geschnitten.
  - Neues Feld „Firsthöhe“: die Höhe des Firsts über den Wänden (oder dem Kniestock) eintippen, und die Neigung wird ausgerechnet.
  - Die Wände werden jetzt von ein paar Zeilen Shader geschnitten (`atticclip.js`) statt von Schnittebenen von three.js, die keine Gaube aussparen können. `attic.js` hat `roofBaseIdx`, `roofY0`, `dormerRooms`, `keptAt`, `ridgeHeight`, `pitchFor` mit Tests; Texte in 7 Sprachen.

## [3.52.0] - 2026-10-07
### Neu
- **Bewohntes Dachgeschoss (#260)**: In „Etage verwalten“ auf der Dach-Etage lässt das neue Kästchen „Bewohntes Dachgeschoss (das Dach beginnt im Stockwerk darunter)“ das Dach im Stockwerk unter der Dach-Etage beginnen (z. B. im Dachgeschoss), auf einem Kniestock mit einstellbarer Höhe (normal 1 m). Die Wände dieses Stockwerks werden dann dort abgeschnitten, wo sie auf die Dachschrägen treffen (Sattel- und Walmdächer; Gauben und Solarpanels rücken mit dem Dach nach unten), so sieht ein Wohnraum unter den Schrägen auch so aus. Die Dach-Etage darüber wird der Spitzboden für Räume und Dinge, die dort oben lagern. Auf der Dach-Etage selbst gezeichnete Wände werden auch am Dach geschnitten, auch ohne Kniestock. Neues Modul `attic.js` (Kniestock, welches Dach welche Etage schneidet, die Ebenen der Schrägen) mit Tests; Texte in allen 7 Sprachen.

## [3.51.0] - 2026-10-07
### Verbessert
- **Live-Modus: die Kugel antippen, nicht das Gerät (#262)**: Ein Gerät mit Tipp-Kugel (eine Lampe, ein Fernseher, eine Jalousie, eine Kamera …) wird jetzt nur noch über seine Kugel angetippt. Ein Tipp auf das Gerät selbst landet beim Raum, wie ein Tipp ins Leere, so wird beim Herumtippen in einem Raum nichts aus Versehen geschaltet. Geräte ohne Kugel funktionieren wie bisher; die Abschnitte eines LED-Rings bleiben einzeln antippbar. Die Kugeln sind größer (60 cm statt 44 cm Durchmesser, ein schärferes Bild), und ihre unsichtbare Fingerfläche ist mitgewachsen. `ballOnly` in `pickrules.js` mit einem Test.

## [3.50.0] - 2026-10-07
### Neu
- **Dachgröße durch Ziehen (#259)**: Im 2D-Plan zeigt ein ausgewähltes Dach (auf der Dach-Etage) 8 weiße Griffe, an seinen Ecken und in der Mitte seiner Seiten. Eine Ecke zu ziehen, ändert Breite und Tiefe, eine Seite nur diese Seite; die gegenüberliegende Seite bleibt. 5-cm-Schritte (Alt: frei), nie kleiner als 1 m, Strg+Z macht es rückgängig. Der Plan folgt beim Ziehen, das Haus wird einmal neu gebaut, wenn der Griff losgelassen wird. Das Hauptdach behält dann seine eigene Größe („Größe von Hand gesetzt“). `roofHandles`, `resizeBox` und `setRoofBox` in `roofmove.js` mit Tests.

## [3.49.1] - 2026-10-07
### Repariert
- **Ein Dach zu verschieben ruckelt nicht mehr (#257)**: Während ein Dach gezogen wurde, wurde bei jedem 5-cm-Schritt das ganze Haus in 3D neu gebaut. Jetzt bewegen sich beim Ziehen nur das gezeichnete Dach und die Solarpanels darauf mit (in 3D und im 2D-Plan), und das Haus wird einmal gebaut, wenn das Dach losgelassen wird. Die Arbeit je Zeigerbewegung ging in der Demo von etwa 80 ms auf unter 1 ms herunter. `panelsOn` in `roofmove.js` mit einem Test.

## [3.49.0] - 2026-10-07
### Neu
- **Dächer verschieben (#255)**: Mit der Dach-Etage offen im Editor wählt ein Klick auf ein Dach (das Hauptdach oder ein weiteres) es aus, und das Feld zeigt, wo es ist. Das ausgewählte Dach noch einmal drücken und ziehen, um es zu verschieben, in 3D oder im 2D-Plan, der jetzt die Umrisse aller Dächer zeigt (5-cm-Schritte, Alt: frei). Auch die Pfeiltasten schieben es. Auf dem Dach liegende Solarpanels gehen mit. Das Hauptdach folgt dem Haus, bis es zum ersten Mal verschoben wird; danach behält es seine eigene Größe und seinen Platz („Größe von Hand gesetzt“). „Fit“ auf der Dach-Etage rückt die Dächer ins Bild. `roofmove.js` mit Tests.

## [3.48.11] - 2026-10-07
### Verbessert
- **Flüssigeres Bild (#253)**: Die Schatten wurden in jedem Bild neu gezeichnet, fast die Hälfte der Arbeit, obwohl sich die Sonne nie bewegt. Jetzt werden sie nur neu gezeichnet, wenn sich etwas geändert hat, das einen wirft (ein Neubau oder eine Zustandsänderung, ein gezogenes Gerät, Wände, die sinken oder steigen, eine Tür in Bewegung, die Schatten-Einstellung), und mindestens einmal pro Sekunde. Beim Drehen der Kamera in der Demo: 715 statt 1.274 Zeichenaufrufe pro Bild (−44 %) und weniger Arbeit pro Bild; das Bild sieht gleich aus. `shadowDue` in `frameloop.js` mit Tests.

## [3.48.10] - 2026-10-07
### Verbessert
- **Code aufteilen, Schritt 22, der letzte (#137)**: Die Standard-Einstellungen, wie ein Bildschirm startet (Wandtablet, Raum-Tablet, nur ansehen, Live-Modus) und Längen in m / ft (`appstate.js`), wie oft das Bild gezeichnet wird, um auf Tablets Strom zu sparen (`frameloop.js`), Häuser öffnen, wechseln und importieren und ein Backup laden (`houseload.js`) und das Laden der Bereiche von Home Assistant (`livechannel.js`) haben `app.js` verlassen. Die reinen Teile sind getestet; ein Test prüft auch, dass jede Standard-Einstellung eine ist, die das Add-on kennt. `app.js` hält jetzt nur noch den Zustand des offenen Plans und verdrahtet die Module miteinander (etwa 1.430 Zeilen, 5.100 am Anfang). Für den Benutzer ändert sich nichts.

## [3.48.9] - 2026-10-07
### Repariert
- **Ein Doppelklick auf ein Gerät im Editor schaltet es wieder (#251)**: In 3D und im 2D-Plan tat ein Doppelklick auf eine Lampe nichts (der Browser meldete „quickAction is not defined“, ein Überbleibsel einer früheren Code-Aufteilung); er schaltet das Gerät wieder, und eine e2e-Prüfung passt darauf auf.
### Verbessert
- **Code aufteilen, Schritt 20, Teil 4 (#137)**: Zeichnen und Ziehen in der 3D-Ansicht (auswählen, Geräte und Türen / Fenster ziehen, Wände und Räume zeichnen, Öffnungen und Geräte setzen, Kabel- und Radier-Werkzeug, Doppelklick) haben `app.js` für `draw3d.js` verlassen, mit dem Zustand des Zeichnens; wohin eine Tür / ein Fenster an einer Wand kommt und wann zwei Klicks derselbe Punkt sind, ist getestet. Sonst ändert sich für den Benutzer nichts.

## [3.48.8] - 2026-10-07
### Verbessert
- **Code aufteilen, Schritt 20, Teil 3 (#137)**: Bilder an der Wand (Rahmen, Bild, Hochladen) haben `app.js` für `picture.js` verlassen; die Bildgröße ist getestet. Für den Benutzer ändert sich nichts.

## [3.48.7] - 2026-10-07
### Verbessert
- **Code aufteilen, Schritt 20, Teil 2 (#137)**: Das Antippen in der 3D-Ansicht (der Strahl vom Zeiger, der Punkt auf dem Boden darunter, was ein Klick oder Tipp trifft) hat `app.js` für `picking.js` verlassen; welcher von mehreren Treffern gewinnt und was im Live-Modus angetippt werden kann, sind jetzt reine Regeln in `pickrules.js` mit Tests. Für den Benutzer ändert sich nichts.

## [3.48.6] - 2026-10-07
### Verbessert
- **Code aufteilen, Schritt 20, Teil 1 (#137)**: Löschen, Verschieben mit den Pfeiltasten (Wände nehmen die mit ihnen verbundenen Ecken mit), Drehen mit Q / E und die Tastenkürzel haben `app.js` für `edititems.js` verlassen; welche Taste was tut und die Änderungen der Listen sind getestet. Für den Benutzer ändert sich nichts.

## [3.48.5] - 2026-10-07
### Verbessert
- **Code aufteilen, Schritt 21, Teil 3 (#137)**: Die Geräte einer Etage in 3D (Modelle, Solarpanels auf dem Dach, Halbschnitt, Tipp-Kugeln, Kamerakegel, Werte-Schilder) haben `build` in `app.js` für `floorbuild.js` verlassen; welches Gerät ein Werte-Schild bekommt, ist getestet. `build` ist jetzt nur noch der Rahmen (Boden, Grundstück, Nachbarhaus, Erdschnitt) um die Etagen. `app.js` ist auf etwa 1.800 Zeilen geschrumpft (5.100 am Anfang). Für den Benutzer ändert sich nichts.

## [3.48.4] - 2026-10-07
### Verbessert
- **Code aufteilen, Schritt 21, Teil 2 (#137)**: Die Treppen und die Wände einer Etage in 3D (mit Türen, Fenstern, Halbschnitt und Absenken) haben `build` in `app.js` für `floorbuild.js` verlassen. Für den Benutzer ändert sich nichts.

## [3.48.3] - 2026-10-07
### Verbessert
- **Code aufteilen, Schritt 21, Teil 1 (#137)**: Die flachen Teile einer Etage in 3D (Raumböden mit ihren Lichtschichten, Warnpuls und Name, die Ränder von Bodenöffnungen, Platzhalter-Blöcke) haben `build` in `app.js` für `floorbuild.js` verlassen; das Raum-Schild ist getestet. Für den Benutzer ändert sich nichts.

## [3.48.2] - 2026-10-07
### Verbessert
- **Code aufteilen, Schritt 22, Teil 2 (#137)**: Rückgängig (die letzten 60 Stände des Plans) und das automatische Speichern des offenen Hauses haben `app.js` für `persist.js` verlassen; die Regel der Rückgängig-Liste ist getestet. Für den Benutzer ändert sich nichts.

## [3.48.1] - 2026-10-07
### Verbessert
- **Code aufteilen, Schritt 22, Teil 1 (#137)**: Der Live-Kanal (Zustände, die das Add-on in dem Moment schickt, in dem Home Assistant sie meldet, Abfragen, solange er weg ist) hat `app.js` für `livechannel.js` verlassen; eine geschickte Änderung einarbeiten, der Fingerabdruck einer vollen Liste und wann abgefragt wird, sind rein und getestet. Für den Benutzer ändert sich nichts.

## [3.48.0] - 2026-10-07
### Neu
- **Die Schilder der Etagen darunter ausblenden (#249)**: Beim Blick auf eine Etage lassen sich die Raumnamen und Werte-Schilder der Etagen darunter weglassen, damit sie die offene Etage nicht mehr überdecken: in den Einstellungen („Namen und Schilder der Etagen darunter zeigen“) oder schnell im Menü „Ansicht“ („Schilder darunter“). Die Ansicht des ganzen Hauses zeigt immer alles.
- **Ansichts-Voreinstellungen je Benutzer / Tablet (#250)**: Im Benutzer-Fenster hat jede Benutzerzeile einen Knopf „⚙ Voreinstellungen“ mit eigenen Startwerten für das Aussehen: Wände zur Kamera hin (durchsichtig oder niedriger), Auto, alle Wände niedrig oder hoch, Werte-Schilder, Etagen darunter und ihre Schilder. „Standard“ behält die allgemeine Einstellung. Eine Voreinstellung gilt nur im Browser dieses Benutzers und wird nie als Einstellung für alle gespeichert (außer dieser Benutzer ändert das Feld absichtlich); sie wird mit den Tablets in `users.json` gespiegelt. `viewprefs.js` mit Tests, auch auf dem Server geprüft.

## [3.47.0] - 2026-10-06
### Neu
- **Mehreres auf einmal, leichter (#247)**: Strg + Klick (Cmd am Mac) fügt jetzt Dinge zur Auswahl hinzu wie Umschalt + Klick, in 2D und 3D. Im 2D-Plan zieht Umschalt oder Strg + Ziehen von jeder Stelle einen Rahmen auf: Alles, was ganz darin liegt, kommt zur Auswahl; Entf (oder „Alle löschen“) entfernt sie dann alle in einem Rückgängig-Schritt. `boxItems` und `addMulti` in `multisel.js` mit Tests.
### Verbessert
- **Treppen über mehrere Etagen: die ganze Höhe nur im Editor (#246)**: Im Live-Modus zeigt eine Treppe wieder nur bis zur offenen Etage, nichts hängt darüber in der Luft (Handlauf und Mittelstange einer Wendeltreppe enden dort auch); der Editor zeichnet die Stockwerke darüber weiter durchsichtig. `splitStoreys` in `stairs.js` mit Tests.
- **Tipp-Kugeln größer und nie übereinander (#244)**: Die Kugeln im Live-Modus sind größer (44 cm Durchmesser), und Kugeln, die einander oder ein Werte-Schild verdecken würden, rücken ein Stück auseinander (höchstens 90 cm von ihrem Gerät); `spreadBalls` in `tapballs.js` mit Tests.
- **Wasser und Gas in einer eigenen Pille (#245)**: Die Wasser-, Gas- und Wärmezähler sind keine zweite Zeile mehr in der Strom-Übersicht (sie überdeckte die Felder daneben und leuchtete mit den Stromkabeln auf); sie haben jetzt ihre eigene einzeilige Pille daneben. `meterText` in `powerlogic.js` mit Tests.

## [3.46.1] - 2026-10-06
### Verbessert
- **Code aufteilen, Schritte 23 und 24 (#137)**: Fünf weitere Teile haben `app.js` verlassen (jetzt knapp unter 2.000 Zeilen, von 5.100 am Anfang): der Zustand einer Entität und die Farbe eines Lichteffekts (`entitystate.js`), einen geladenen Plan vervollständigen (`layoutnorm.js`), einen gewählten Raum freistellen (`roomclip.js`), die Trefferflächen und das Hologramm-Aussehen eines Modells (`modelfx.js`) und Text in der Szene (`labels.js`). Die reinen Teile haben Unit-Tests; für den Benutzer ändert sich nichts.

## [3.46.0] - 2026-10-06
### Neu
- **Wasser- und Gaszähler in der Strom-Übersicht (#237)**: Die Übersichts-Pille oben zeigt die Stände der Wasser-, Gas- und Wärmezähler in einer zweiten Zeile unter den Stromzahlen („🚰 1234.6 m³ · 🔥 845.2 m³“), wenn es Zähler mit einem Wert gibt; der Tooltip nennt jeden Zähler. `meterReadings` in `powerlogic.js` mit Tests.
- **Tipp-Kugeln im Live-Modus (#238)**: Alles, was sich im Live-Modus antippen lässt, hat eine kleine Kugel, die darüber schwebt (unter einer Deckenlampe: darunter), in der Farbe des Lichts leuchtend, solange es an ist, graublau, solange aus, mit einem kleinen Symbol dafür, was sie steuert (💡 Lampen und LEDs, 🪟 Rollläden, 🔌 Steckdosen, 📷 Kameras, 📺 Fernseher, 🌡 Heizung, ☀ ⚡ 🔋 Stromgeräte, 🚰 🔥 Zähler …, #240); ein Tipp auf die Kugel wirkt wie ein Tipp auf das Gerät. Neues Modul `tapballs.js` mit Unit-Tests.
- **Brücke mit Stufen (#239)**: Steiler als 1 : 8 wird das Deck einer Brücke zu flachen Trittstufen mit Setzstufen von höchstens 18 cm, so lässt sich auch ein großer Höhenunterschied begehen.
### Verbessert
- **Wand- und Wendeltreppen über mehrere Etagen (#236)**: Eine Wandtreppe über mehrere Etagen wird jetzt Stockwerk für Stockwerk gebaut wie das Treppenhaus (dieselbe Treppe auf jeder Etage noch einmal, auf jeder ankommend), statt eines immer längeren Laufs. Eine Wendeltreppe macht eine Windung je Etage und bekommt auf jeder Etage, die sie erreicht, einen Absatz auf Bodenhöhe; die nächste Windung beginnt dort, wo dieser Absatz endet.
- **Die volle Höhe einer Treppe über mehrere Etagen wieder sichtbar (#236)**: Beim Blick auf eine Etage werden die Stockwerke darüber durchsichtig gezeichnet, statt weggelassen zu werden, so zeigt sich die ganze Treppe, ohne als feste Treppe in der Luft zu hängen.
- **Live-Modus: Sensoren nehmen keinen Tipp an (#236)**: Temperatur-, Feuchte- und CO₂-Sensoren haben im Live-Modus keine Trefferfläche mehr (ihre Werte zeigen sich im Raum und in den Übersichten); Thermostate lassen sich weiter antippen.
### Repariert
- **Knopf des Strom-Editors (#239)**: Solange der Strom-Editor an ist, bleibt sein Knopf blau wie jeder aktive Knopf (ein anderes Werkzeug zu wählen, nahm die Hervorhebung weg).

## [3.45.1] - 2026-10-06
### Verbessert
- **Live-Modus: weniger aus Versehen zu treffen (#234)**: Die Anwesenheits-Figur hat im Live-Modus keine Trefferfläche mehr, und auch nicht der Sichtkegel einer Kamera (nur die Kamera selbst lässt sich antippen). Die Regeln stehen im neuen Modul `pickrules.js` mit Unit-Tests.
### Repariert
- **Treppe über mehrere Etagen hängt in der Luft (#231)**: Beim Blick auf eine Etage wurden die oberen Stockwerke eines Treppenhauses oder einer geraden / L- / U-Treppe über mehrere Etagen darüber gezeichnet, obwohl die Etagen, auf denen sie ankommen, ausgeblendet waren, so schwebten sie. Auf einer Etage wird jetzt nur das Stockwerk gezeichnet, das dort beginnt (`storeysShown` in `stairs.js`, getestet); eine Etage höher kommt die Treppe an und geht weiter, und die Ansicht des ganzen Hauses zeigt sie ganz.
- **Wandtreppe: eine Stufe zwischen zwei Podesten an der Wende (#232)**: Zwei nahe beieinander liegende Klicks an einer Ecke (oder einer gleich danach) machten zwei Podeste ohne Stufe dazwischen, und das zweite lag eine Stufe höher. Podeste ohne Stufe dazwischen liegen jetzt auf einer Höhe, so bleibt die Treppe an der Wende flach und geht erst nach dem Podest weiter; sie kommt trotzdem auf der Etage darüber an.
- **Die Wendeltreppe hat kein Ende (#233)**: Die Wendeltreppe hörte eine Stufe unter dem Boden mitten in ihrer runden Öffnung auf. Nach der letzten Stufe hat sie jetzt ein Viertelpodest auf Bodenhöhe bis an den Rand der Öffnung, so steigt man auf den Boden aus. In der Demo ist die Wendeltreppe zur Dachterrasse so gedreht, dass ihr Ausgang zur Terrasse zeigt.

## [3.45.0] - 2026-10-06
### Neu
- **Treppen über mehrere Etagen kommen auf jeder Etage an (#229)**: Eine gerade, L- oder U-Treppe mit „Etagen“ 2 oder mehr war bisher ein langer Lauf an den Etagen dazwischen vorbei, ohne Ausstieg. Jetzt wird sie Stockwerk für Stockwerk gebaut: dieselbe Treppe auf jeder Etage noch einmal, so kommt man auf jeder Etage an und kann dort aussteigen; die oberen Stockwerke ruhen auf einer Platte unter ihren Stufen, statt bis zur Etage darunter massiv zu sein. Wo eine U-Treppe ein Stück hinter ihrem Anfang endet, schließt eine Platte auf Bodenhöhe diese Lücke.
- **Podest an der Wende von L- und U-Treppen (#229)**: Das Feld „Podest nach einer Biegung“ geht jetzt auch bei L- und U-Treppen (im Treppen-Werkzeug und in den Eigenschaften): Das Podest an der Wende wird so viel tiefer (0 bis 3 m), Lauf 2 rückt entsprechend weiter. Import und Export kennen `landing` für L und U.
- **Treppenhaus mit Podest und Tür auf jeder Etage (#229)**: Die Vorlage „Treppenhaus“ hält vor der Treppe ein Podest frei (1,2 m, mindestens die Treppenbreite), setzt die Tür dorthin und baut Wände, Raum und Tür auf jeder Etage, die die Treppe erreicht (vorher: nur die Etage darüber, ohne Tür).

## [3.44.2] - 2026-10-06
### Neu
- **Demo mit zwei Häusern**: Die Demo hat jetzt ein zweites Haus, *Nachbarhaus*, das neben dem Demo-Haus steht (sein Obergeschoss 0,4 m höher). Eine Metallbrücke führt von der Dachterrasse des Demo-Hauses hinüber zu seiner Dachterrasse und steigt dabei um 0,4 m, so lassen sich das Nachbarhaus (#220) und die Brücke mit Höhenunterschied (#222) im Browser ausprobieren. Häuser wechseln, anlegen, kopieren, umbenennen und löschen geht auch in der Demo (gemerkt, bis der Tab geschlossen wird).
- **Mehr von den neuen Sachen im Demo-Haus**: Wasser-, Gas- und Wärmezähler mit Ständen im Keller, ein Feld aus 10 Solarpanels auf dem Dach, eine Wendeltreppe von der Garage hoch durch die Dachterrasse; das Nachbarhaus hat eine Wandtreppe mit einem Podest nach ihrer Biegung.
### Repariert
- **Terrassengeländer und Brücke**: Das Geländer einer Dachterrasse lief quer über das Ende einer Brücke, so ließ sie sich nicht betreten. Wo eine Brücke ankommt, auf der Terrasse dieses Hauses und auf der des Nachbarn, lässt das Geländer jetzt eine Lücke (`onBridge` in `bridge.js`, mit Tests).

## [3.44.1] - 2026-10-06
### Neu
- **Brücke mit Höhenunterschied (#222)**: Wenn die Obergeschosse der zwei Häuser nicht auf derselben Höhe liegen, macht das neue Feld „Höhenunterschied am Ende“ der Brücke ihr fernes Ende so viel höher (+) oder niedriger (−); Deck, Träger und Geländer steigen gleichmäßig an, die Pfosten folgen. Im 2D-Plan zeigt ein lila Pfeil zum fernen Ende mit dem Wert daneben. Das Nachbarhaus zeigt sein Stockwerk auf der Höhe der offenen Etage, auch wenn es etwas höher oder tiefer liegt (eingestellt mit seiner „Höhe“). Import und Export kennen `rise`.

## [3.44.0] - 2026-10-06
### Neu
- **Nachbarhaus (#220, macht #189 fertig)**: Unter „Häuser & Backup“ lässt sich ein anderes Haus der Liste neben dieses stellen (Position X / Z, Drehung, Höhe). Es wird in 3D neben diesem Haus gezeichnet (Wände, Böden, Dächer, das Geländer einer Dachterrasse), in der Ansicht des ganzen Hauses vollständig und auf einer Etage bis zur Höhe dieser Etage; im 2D-Plan zeigt sich sein Umriss auf derselben Ebene lila gestrichelt. Es bleibt ein eigener Plan und wird bearbeitet, indem man zu ihm wechselt. So kann die Metallbrücke im 1. Stock hinüber zur Dachterrasse des anderen Hauses führen. Die Geometrie steht im neuen Modul `neighbor.js` mit Unit-Tests.
### Repariert
- **Terrassengeländer**: Ein Rand einer Dachterrasse, der von Ecke zu Ecke offen ist (keine Wand an seinem Anfang), bekam gar kein Geländer. Jetzt bekommt er eins.

## [3.43.10] - 2026-10-05
### Neu
- **Podeste der Wandtreppe (#210)**: Ein neues Feld „Podest nach einer Biegung“ hält die Wandtreppe nach jeder Biegung so lange flach (0 bis 3 m, 0 = nur die Ecke wie bisher), so bleibt sie um die Ecke auf einer Höhe und steigt erst dann weiter. Ein Klick mitten auf ein gerades Stück beim Zeichnen des Wegs setzt dort ein eigenes Podest. Import und Export kennen `landing`.

## [3.43.9] - 2026-10-05
### Neu
- **Mehreres auf einmal (#211)**: Umschalt + Klick (im 2D-Plan und in 3D) fügt ein Ding zur Auswahl hinzu oder nimmt es wieder heraus. Alles Ausgewählte bekommt einen grünen Rahmen; das Eigenschaften-Feld zeigt, wie viele, und einen Knopf „Alle löschen“. Die Entf-Taste entfernt sie alle, ein Rückgängig (Strg+Z) holt sie alle zurück, Esc leert die Auswahl. Die Logik der Liste steht im neuen Modul `multisel.js` mit Unit-Tests.

## [3.43.8] - 2026-10-05
### Neu
- **Der 2D-Plan dreht sich mit der 3D-Ansicht (#212)**: In „2D + 3D“ dreht ein neuer Schalter „↻ Plan dreht mit“ in der Ecke des Plans den Plan so, dass oben immer die Blickrichtung der Kamera ist. Schilder bleiben aufrecht, Klicken und Zeichnen im gedrehten Plan gehen wie bisher. Aus (der Normalfall) bleibt der Plan gerade. Die Winkelrechnung steht im neuen Modul `planview.js` mit Unit-Tests.

## [3.43.7] - 2026-10-05
### Verbessert
- **Aus den Listen springen (#215)**: Ein Tipp auf einen Eintrag der Liste offener Türen und Fenster, der Offline-Liste oder auf „Im Plan zeigen“ einer Kamera wirkt jetzt wie die Suche: Die Kamera fliegt dorthin, ein Ring markiert die Stelle, und das Ding ist ausgewählt (vorher wechselte nur die Etage).

## [3.43.6] - 2026-10-05
### Verbessert
- **Wendeltreppe (#209)**: kein massiver Zylinder mehr. Die Stufen sind dünne Platten an einer Mittelstange, ohne etwas darunter, und außen läuft ein Handlauf mit einem Geländerstab je Stufe, auch über mehrere Etagen.

## [3.43.5] - 2026-10-05
### Repariert
- **Zähler und Brücke nach dem Setzen unsichtbar (#207)**: Der Strom-Editor (er bleibt seit #174 an) versteckte alles, was kein Stromgerät ist, auch das gerade Gesetzte. Die Wasser-, Gas- und Wärmezähler bleiben im Strom-Editor jetzt sichtbar; etwas anderes dort zu setzen, schaltet den Editor aus, mit einem Hinweis in der Statuszeile.
- **Gestell der Solarpanels (#208)**: Der Pfosten ragte durch das Panel (er war von Anfang an zu lang). Jedes Panel steht jetzt auf vier Pfosten, die knapp darunter enden. Auf einem schrägen Dach reicht jeder Pfosten bis aufs Dach darunter, und das Panel ist vom Dach abgehoben, so schwebt nichts und steckt nichts im Dach.

## [3.43.4] - 2026-10-05
### Verbessert
- **Code aufteilen, Schritt 22 (#137)**: Das Setzen von Dingen (am Raster und an Wandecken einrasten, Wandgeräte flach an eine Wand klicken, der LED-Ring um einen Raum, die Liste der Wandgeräte) ist aus `app.js` nach `placement.js` umgezogen, mit Unit-Tests. Keine Änderung im Verhalten.

## [3.43.3] - 2026-10-05
### Verbessert
- **Code aufteilen, Schritt 21 (#137)**: Die Navigation (Etagen-Pillen, Raum-Menü, Scroll-Pfeile der Leiste, der Raum-Knopf des Tablets, der Bereich, den die Kamera ins Bild nimmt) ist aus `app.js` nach `nav.js` umgezogen, mit Unit-Tests. Keine Änderung im Verhalten.

## [3.43.2] - 2026-10-05
### Verbessert
- **Code aufteilen, Schritt 20 (#137)**: Der Wandanschlag (Dinge lassen sich nicht in eine Wand schieben, sie gleiten an ihr entlang, Türöffnungen lassen sie durch) ist aus `app.js` nach `collide.js` umgezogen, mit Unit-Tests. Keine Änderung im Verhalten.

## [3.43.1] - 2026-10-05
### Verbessert
- **Code aufteilen, Schritt 19 (#137)**: Die Dächer (Dachgröße, Dachflächen mit Gauben und weiteren Dächern, das Geländer einer Dachterrasse, Solarpanels auf dem Dach, Ausblenden, wenn die Kamera nahe kommt) sind aus `app.js` nach `roofs.js` umgezogen, mit Unit-Tests für die Dachgrößen. Keine Änderung im Verhalten.

## [3.43.0] - 2026-10-05
### Neu
- **Metallbrücke / Übergang (#189)**: neues Teil „Brücke / Übergang“ in der Bibliothek (Außen): ein Gitterrost-Deck auf zwei Stahlträgern mit Geländer auf beiden Seiten, normal 3 m lang und 1,2 m breit. Länge, Breite und Geländer werden in den Eigenschaften eingestellt; die Lauffläche liegt auf der Höhe der Etage, auf der sie steht, so verbindet sie im Obergeschoss gesetzt zwei Gebäudeteile. Import und Export behalten `len`, `w` und `noRail`. Die Geometrie steht im neuen Modul `bridge.js` mit Unit-Tests.

## [3.42.0] - 2026-10-05
### Neu
- **Wasser-, Gas- und Wärmezähler (#136)**: drei neue Geräte in der Bibliothek (Kategorie Smart Home neben den Sensoren, die Suche findet sie auch unter „Zähler“ / „meter“): Wasserzähler an seinem Rohr, Gaszähler und Wärmezähler mit einem roten und einem blauen Rohr. Mit einem Sensor verbunden, zeigen sie den Stand als Schild mit eigenem Zeichen: 🚰 1234.6 m³, 🔥 845.2 m³, ♨ 5321 kWh.
### Verbessert
- Die Texte der Werte-Schilder sind aus `app.js` nach `badgetext.js` umgezogen (mit Unit-Tests); Sensoren mit der Geräteklasse Wasser, Gas oder Energie bekommen auch ein Zeichen.

## [3.41.0] - 2026-10-05
### Neu
- **Solarpanels auf dem Dach (#176)**: Ein auf der Dach-Etage gesetztes Solarpanel liegt jetzt auf dem Dach selbst: Seine Höhe und Neigung folgen der Dachfläche darunter (Sattel-, Walm-, Flachdach und weitere Dächer), auch beim Verschieben. Auf einem Flachdach steht es auf Gestellen. Neue Felder in den Eigenschaften: Panels nebeneinander und Reihen (ein Feld aus bis zu 12 x 12 Panels) und die Montage (automatisch, flach auf dem Dach, auf einem Gestell). Die Dachrechnung steht im neuen Modul `solarroof.js` mit Unit-Tests; Import und Export behalten `cols`, `rows` und `mount`.

## [3.40.8] - 2026-10-05
### Repariert
- **Der Strom-Editor bleibt an (#174)**: Im Strom-Editor kamen die anderen Geräte (Lampen, Möbel …) nach ein paar Sekunden zurück, weil die nächste Zustandsänderung jedes Gerät wieder sichtbar machte. Jetzt bleiben sie versteckt, bis der Editor ausgeschaltet wird, auch nach einem Neubau der Szene. Der Strom-Knopf unten behält seinen Zustand genauso. Browser-Tests passen auf beides auf.

## [3.40.7] - 2026-10-05
### Verbessert
- **Code aufteilen, Schritt 18 (#137)**: Die Shader der Raumbeleuchtung und die Farbskalen sind aus `app.js` nach `roomlight.js` umgezogen, der Boden (Erdreich, Rasen, Form des Grundstücks, der Schnitt durch das Erdreich) nach `earth.js`, mit Unit-Tests. Keine Änderung im Verhalten.

## [3.40.6] - 2026-10-05
### Verbessert
- **Code aufteilen, Schritt 17 (#137)**: Das Etagen-Feld (Name, Art und Reihenfolge einer Etage, einen Keller oder ein Dach hinzufügen, löschen; das Dach mit seinen Gauben und weiteren Dächern) ist aus `app.js` nach `floorpanel.js` umgezogen, mit Unit-Tests. Keine Änderung im Verhalten.

## [3.40.5] - 2026-10-05
### Verbessert
- **Code aufteilen, Schritt 16 (#137)**: Die Einstellungen (Formular, Laden mit Wiederholungen, Speichern mit der ETag-Sicherung, das Benutzer-Fenster) sind aus `app.js` nach `settings.js` umgezogen, mit Unit-Tests. Die Einstellungen auf das Haus und die Ansicht anzuwenden, bleibt in `app.js`. Keine Änderung im Verhalten.

## [3.40.4] - 2026-10-05
### Verbessert
- **Code aufteilen, Schritt 15 (#137)**: Türen, Tore und Fenster mit Kontaktsensor (offen oder zu, die Liste „n offen“, die sich bewegenden Flügel) sind aus `app.js` nach `openings.js` umgezogen und das Absenken (Wände zur Kamera hin sinken ab oder werden durchsichtig) nach `cutaway.js`, mit Unit-Tests. Keine Änderung im Verhalten.

## [3.40.3] - 2026-10-05
### Verbessert
- **Code aufteilen, Schritt 14 (#137)**: Das Eigenschaften-Feld ist aus `app.js` umgezogen nach `props.js` (Felder je Objektart, Abschnitte des LED-Rings), `objlist.js` (Objektliste der Etage), `roomentities.js` (Entitäten des gewählten Raums, automatisches Setzen), `propfields.js` (Eingabefelder des Seitenfelds) und `entitypicker.js` (Entitätenauswahl mit Suche, nach Bereich gruppiert), mit Unit-Tests. Keine Änderung im Verhalten.

## [3.40.2] - 2026-10-05
### Verbessert
- **Code aufteilen, Schritt 13 (#137)**: Die Live-Bedienung (Schalten, Licht-Bedienung, Szenen, der Block „Ganzer Raum“), das Live-Popup und das Raum-Feld sind aus `app.js` nach `livecontrols.js`, `livepopup.js` und `roompanel.js` umgezogen, mit Unit-Tests. Zwei kleine Geometrie-Helfer (Fläche, Abstand zu einem Umriss) leben jetzt einmal in `rooms.js`. Keine Änderung im Verhalten.

## [3.40.1] - 2026-10-05
### Neu
- **Import, Export und API kennen Treppen (#191)**: Das Haus-JSON hat jetzt `stairs` je Etage (Arten gerade, L, U, Wendel und Wand, mit `floors`, `dir`, `turn`, `w`, `tread`, `rot` und `path` für eine Wandtreppe), dazu `blocks` (Platzhalter-Blöcke) und `holes` (Bodenöffnungen). Ungültige Werte werden mit ihrem JSON-Pfad gemeldet, der Export schreibt sie zurück (hin und zurück), das JSON-Schema beschreibt sie, und die Import-Zusammenfassung der API zählt `stairs`. Der KI-Prompt des Import-Fensters erwähnt Treppen. Die Dokumentation (deutsch und englisch) ist erweitert.

## [3.40.0] - 2026-10-05
### Neu
- **Treppen über mehrere Etagen (#188)**: Jede Treppe hat jetzt eine Einstellung „Etagen“ (1 bis 6). Eine gerade, L- oder U-Treppe wird einfach lang genug, eine Wendeltreppe macht eine Windung je Etage. Die Öffnung im Boden wird in jede Etage geschnitten, durch die die Treppe geht.
- **Wandtreppe (#188)**: eine leichte Treppe, die an einer Wand hängt. Man klickt ihren Weg entlang der Wand im 2D-Plan (Doppelklick oder Enter beendet ihn, Esc bricht ab). Der Weg rastet an der Wandfläche ein, und jede Biegung ist ein **Podest** (auch an Ecken zwischen zwei Wänden). Die Stufen sind dünne Platten ohne etwas darunter. Man wählt die Seite, zu der die Stufen herausragen; die Breite wird an einem Griff gezogen. Sie kann über mehrere Etagen steigen.
- **Außen-Wendeltreppe (#188)**: Die Wendeltreppe geht auch über mehrere Etagen, so kann sie vom Garten hoch bis zu einer Dachterrasse führen.
### Verbessert
- Die Treppenfelder des Eigenschaften-Felds sind von `app.js` nach `stairtool.js` umgezogen. Die Unit-Tests der Treppen laufen jetzt über den ganzen Ordner `static` (CI-Schritt geändert).

## [3.39.12] - 2026-10-05
### Verbessert
- **Code aufteilen, Schritt 12 (#137)**: Platzhalter-Blöcke, Bodenöffnungen, das Grundstück und das Treppen-Werkzeug sind aus `app.js` nach `blocks.js` und `stairtool.js` umgezogen, mit Unit-Tests (Form eines Treppenhauses, auf welche Etage ein Block kommt, Bodenformen mit Öffnungen). Keine Änderung im Verhalten.

## [3.39.11] - 2026-10-05
### Verbessert
- **Code aufteilen, Schritt 11 (#137)**: Die Paletten der Bibliothek (Gerätearten nach Kategorie und Suche, deine eigenen 3D-Modelle) sind aus `app.js` nach `palettes.js` umgezogen, mit Unit-Tests.
### Repariert
- Die Suche in der Bibliothek findet jetzt auch mitgelieferte 3D-Modelle, deren Name Großbuchstaben hat (der getippte Text wurde kleingeschrieben, der Name nicht).

## [3.39.10] - 2026-10-05
### Verbessert
- **Code aufteilen, Schritt 10 (#137)**: Das Hintergrundbild (Vorlage zum Nachzeichnen) ist aus `app.js` nach `background.js` umgezogen, mit Unit-Tests für das Kalibrieren und das Ersetzen eines Bildes. Keine Änderung im Verhalten.

## [3.39.9] - 2026-10-05
### Verbessert
- **Code aufteilen, Schritt 9 (#137)**: Die zwei tabellenartigen Teile der Einstellungen (Tablet-Zuordnungen und Farbskalen) sind aus `app.js` nach `settingsui.js` umgezogen, mit Unit-Tests. Die einfachen Felder, das Anwenden und Speichern der Einstellungen bleiben vorerst in `app.js`. Keine Änderung im Verhalten.

## [3.39.8] - 2026-10-05
### Verbessert
- **Code aufteilen, Schritt 8 (#137)**: Die Häuser (Liste, Ausklappliste, neu / kopieren / umbenennen / löschen) sind aus `app.js` nach `houses.js` umgezogen, mit Unit-Tests für die Wahl des zu öffnenden Hauses. Das Laden eines Plans bleibt in `app.js`. Keine Änderung im Verhalten.

## [3.39.7] - 2026-10-05
### Verbessert
- **Code aufteilen, Schritt 7 (#137)**: Die Etagen-Leiste (Seitenleiste mit einem Bild jeder Etage) ist aus `app.js` nach `floorrail.js` umgezogen, mit Unit-Tests für das Zeichnen. Keine Änderung im Verhalten.

## [3.39.6] - 2026-10-05
### Verbessert
- **Code aufteilen, Schritt 6 (#137)**: Die Etagen-Karten der Ansicht des ganzen Hauses sind aus `app.js` nach `floorcards.js` umgezogen, mit Unit-Tests für die Zahlen und die Platzierung. Keine Änderung im Verhalten.

## [3.39.5] - 2026-10-05
### Verbessert
- **Code aufteilen, Schritt 5 (#137)**: Kameras (Sichtkegel, Kamera-Übersicht, Standbilder) sind aus `app.js` nach `cameras.js` umgezogen, mit Unit-Tests. Keine Änderung im Verhalten.

## [3.39.4] - 2026-10-05
### Verbessert
- **Code aufteilen, Schritt 4 (#137)**: Offline-Liste, Wandtablet (Bildschirmschoner/Nacht) und Werte-Schilder sind aus `app.js` nach `offline.js`, `kiosk.js` und `badges.js` umgezogen, mit Unit-Tests. Keine Änderung im Verhalten.

## [3.39.3] - 2026-10-05
### Repariert
- **Kompass (#175)**: Nach einer ganzen Runde um das Haus dreht die Nadel nicht mehr ganz zurück. Der Winkel zählt jetzt über 360 Grad hinaus weiter. Der Kompass ist in ein eigenes Modul `compass.js` mit Unit-Tests umgezogen.

## [3.39.2] - 2026-10-05
### Verbessert
- **Code aufteilen, Schritt 3 (#137)**: Die Warnungen (Banner, roter Raum, Sprung zum Raum), die Suche „Wo ist …?“ und die Eigenschaften der Küchenzeile sind aus `app.js` nach `alertsui.js`, `search.js` und `kitchenui.js` umgezogen. `app.js` ist etwa 190 Zeilen kürzer. Für den Benutzer ändert sich nichts.

## [3.39.1] - 2026-10-05
### Verbessert
- **Code aufteilen, Schritt 2 (#137)**: Das Strom-Add-on (Kabel, Strom-Editor, Strom-Übersicht, Batterie, Eigenschaften) ist aus `app.js` nach `power.js` (3D- und Bildschirm-Teil) und `powerlogic.js` (die Rechnungen, mit 9 Unit-Tests) umgezogen. `app.js` ist etwa 240 Zeilen kürzer. Für den Benutzer ändert sich nichts.

## [3.39.0] - 2026-10-05
### Neu
- **Batterie: Man sieht, ob sie lädt**: Die Übersicht neben dem Raum-Menü zeigt den Ladestand und einen Pfeil, `↑ 600 W`, solange sie lädt, und `↓ 450 W`, solange sie entlädt (nichts, wenn sie ruht). Die Batterie bekommt einen freiwilligen Sensor für die Leistung (Eigenschaften: *Sensor für Laden / Entladen*; plus = laden, oder ein Textsensor, der laden / entladen sagt) und *Vorzeichen umdrehen* für Zähler, die andersherum zählen. Ohne diesen Sensor geht auch eine Batterie, deren eigener Sensor Watt meldet. Import / Export: `batPower`, `batInvert`.

## [3.38.1] - 2026-10-05
### Verbessert
- **Die Sprache startet auf Auto**: Die Demo (sie war fest auf Englisch) und das Add-on folgen der Sprache des Browsers. Von älteren Versionen gespeicherte Einstellungen mit einem deutschen Standard, den niemand gewählt hat, gelten auch als Auto; ist in den Einstellungen einmal eine Sprache gewählt, bleibt sie gewählt. Neue versteckte Einstellung `langChosen`.

## [3.38.0] - 2026-10-05
### Neu
- **Strom: Kabel lassen sich antippen und löschen**: Im Strom-Editor wählt ein Klick auf ein Kabel (2D: die Linie, 3D: das Kabel oder sein dickes unsichtbares Trefferrohr) es aus; die Eigenschaften zeigen, wohin es geht, seine Art, seinen Weg, einen freiwilligen eigenen Sensor und einen Knopf **Kabel löschen** (auch die Entf-Taste). Die Liste in den Geräte-Eigenschaften behält ihr Kreuz.
- **Kabelfarben**: Jedes Kabel hat eine Art, die seine Farbe bestimmt: *Netz / Einspeisung* (rot), *eigener Solarstrom* (grün), *Batterie* (blau), *Verbrauch* (bernstein). Der Normalfall folgt dem Gerät, an dem das Kabel beginnt; je Kabel änderbar (auch im Import: `kind`).
- **Strom-Übersicht** neben dem Raum-Menü: was das Haus erzeugt (Wechselrichter, sonst Solarpanels), was es aus dem Netz bezieht oder einspeist (Zähler), den berechneten Verbrauch und den Ladestand der Batterie. Ein Klick zeigt oder versteckt die Kabel. Ein Kabel kann seinen eigenen Sensor haben (`entity`), ein Ladestand in % wird nie als Watt gezeigt.
- Die **Demo** zeigt jetzt ihre Version in der oberen Leiste (`vX.Y.Z · demo`) und hat eine Hausbatterie mit eigenem Kabel.
### Repariert
- **Stromdinge im 2D-Plan** hatten einen riesigen Kasten von 0,8 m; jetzt haben sie ihre echte Größe (Zähler 22 x 11 cm, Wechselrichter 45 x 16 cm, Solarpanel 1,0 x 1,55 m …).

## [3.37.0] - 2026-10-05
### Neu
- **Küchenzeile: Jedes Modul kann seine eigene Breite haben** (ein Zahlenfeld je Modul, 30 cm bis 2,4 m); Schublade, Spüle, Spülmaschine und der Rest folgen in 2D und 3D, die Länge des Schenkels wird angepasst. Die Spülmaschine heißt in der Modulliste *Dishwasher* / *Spülmaschine*. Import / Export: Ein Modul ist sein Name oder `{ "m": name, "w": metres }`.
### Verbessert
- **Kompass**: Der Ring mit N / O / S / W steht jetzt still (Norden ist oben), und nur die Nadel dreht sich dorthin, wohin man schaut, statt dass sich die ganze Scheibe dreht.
- **Dach**: Der Knopf *Gauben* der Werkzeugleiste heißt jetzt *Dach* (Form, Gauben, weitere Dächer), und der Abschnitt *Weitere Dächer* erklärt, wie man ein zweites Dach hinzufügt (*+ Weiteres Dach*, dann Form, Größe und die Etage, auf der es sitzt).

## [3.36.3] - 2026-10-05
### Repariert
- **Strom-Editor**: Ihn einzuschalten, öffnet jetzt sofort die Bibliothek mit den Stromdingen (vorher musste erst das Werkzeug *Gerät* gewählt werden, und nichts zeigte sich). Im Editor lassen sich **nur Stromgeräte** treffen, auswählen oder verschieben; Wände, Türen, Fenster, Räume und alle anderen Geräte werden nicht mehr angetippt. Das Kabel-Werkzeug geht auch mit Klicks in der 3D-Ansicht (die kleinen Geräte werden innerhalb einer Fingerbreite um den Zeiger gefunden; vorher traf der Klick oft eine Tür oder Wand dahinter), und ein Klick auf etwas, das kein Stromgerät ist, sagt das in der Statuszeile.

## [3.36.2] - 2026-10-05
### Verbessert
- **Die Demo zeigt die neuen Sachen**: Das Thermostat hat eine Solltemperatur und Modi (das Heizungs-Feld funktioniert, `+`/`-` und die Modus-Knöpfe antworten), ein Heizkörper glüht mit der Heizung, die Küche ist eine *Küchenzeile*, und ein kleines Stromnetz ist verdrahtet (Hausanschluss, Zähler, Zählerschrank, Wechselrichter, drei Solarmodule mit Wattwerten und Kabeln). Test-Haken `powerLinks()` für die Browser-Tests.

## [3.36.1] - 2026-10-05
### Verbessert
- **Code aufteilen, Schritt 1 (#137)**: Das Heizungs-Feld ist aus `app.js` in ein eigenes Modul `heatpanel.js` mit Unit-Tests umgezogen (Runden der Solltemperatur, das Schild, ein Aufruf für mehrere Klicks, die Modus-Knöpfe). Für den Benutzer ändert sich nichts.

## [3.36.0] - 2026-10-05
### Neu
- **Strom-Editor (#136)**: neuer Knopf *Strom-Editor* in der Werkzeugleiste. Solange er an ist, werden nur die Stromdinge gezeigt und lassen sich antippen oder verschieben (Hausanschluss, Zählerschrank, Zähler, Wechselrichter, Solarpanel, Batterie, Wallbox), und die Kabel werden gezeigt; alles andere ist versteckt. Die Bibliothek wechselt zur neuen Kategorie *Strom*.
- **Kabel-Werkzeug**: ein Stromgerät anklicken, dann ein anderes, und ein Kabel wird gezeichnet. Ein Gerät kann **mehrere Kabel** haben; in seinen Eigenschaften hat jedes Kabel sein Ziel, seinen **Weg** (*am Boden entlang*, *durch den Boden* für ein anderes Stockwerk oder *frei in der Luft*) und ein Kreuz zum Entfernen, und die ankommenden Kabel werden aufgelistet.
- **Kabel in 2D und 3D** auf jeder Etage: bernsteinfarbene Linien im Plan (ein Kabel zu einer anderen Etage endet in einem Pfeil mit dem Namen der Etage), fließende Punkte und der Wattwert in 3D. Neue Geräte *Hausanschluss*, *Zählerschrank*, *Hausbatterie* und *Wallbox*.
### Verbessert
- Import / Export: `cables` (Liste von `{to, route}`) ersetzt das einzelne `feeds` aus 3.35.0 (wird weiter gelesen).

## [3.35.0] - 2026-10-05
### Neu
- **Strom-Add-on, Kabel (#136)**: Ein Solarpanel, Wechselrichter oder Stromzähler lässt sich mit einem anderen verkabeln (*Kabel zu* in den Eigenschaften). Das Kabel wird in 3D mit fließenden Punkten gezeichnet: Richtung und Geschwindigkeit folgen den Watt der Entität des Geräts (negativ fließt rückwärts, kW wird umgerechnet), und der Wert steht auf dem Kabel. Ein Knopf **Strom** neben Normal / Temperatur / Feuchte / CO₂ schaltet die Kabel ein und aus (er erscheint nur, wenn das Haus so ein Gerät hat).
- **Import / Export**: Geräte können eine `id` und `feeds` (die `id` eines anderen Geräts) tragen, so überstehen Kabel das Hin und Zurück; Küchenzeilen (`legs`, `upper`, `depth`) gehören jetzt zum Format. Im Schema beschrieben.

## [3.34.0] - 2026-10-05
### Neu
- **Strom-Add-on, erster Schritt (#136)**: neue Geräte *Wechselrichter*, *Stromzähler* und *Solarpanel* (Kategorie Smart), jedes mit einem 3D-Modell, mit Home-Assistant-Entitäten verbindbar und in 2D und 3D wie alle anderen Geräte nutzbar. Animierte Kabel, Wattwerte und der Ein-/Aus-Schalter unten folgen in einem späteren Schritt.

## [3.33.0] - 2026-10-05
### Verbessert
- **Türen und Fenster in sehr kurzen Wandstücken (#142)**: Eine Öffnung, die breiter ist als das Wandstück, wird nicht mehr abgelehnt, sondern schrumpft auf die Breite, die übrig ist (mindestens 10 cm; vorher 30 cm). Die Breite lässt sich für Schlitzfenster und schmale Türen bis auf 10 cm einstellen.

## [3.32.0] - 2026-10-05
### Neu
- **Küchenzeile (#124)**: neues Gerät *Küchenzeile*, gebaut aus Modulen (Unterschrank, Schubladen, Spüle, Herd, Spülmaschine, Kühlschrank, Hochschrank, Lücke). Form gerade, L oder U (bis zu 3 Schenkel, je 16 Module), Tiefe und freiwillige Oberschränke; Module lassen sich in den Eigenschaften hinzufügen, verschieben und entfernen. In 3D als Schränke gezeichnet und im 2D-Editor als Modul-Kästen.

## [3.31.0] - 2026-10-05
### Neu
- **Mehrere verschiedene Dächer je Haus (#125)**: Neben dem Hauptdach kann die Dach-Etage **weitere Dächer** haben (bis zu 8), jedes mit eigener Form (Sattel / Walm / Flach), Neigung, Überstand, Grundfläche (links, oben, Breite, Tiefe) und der **Etage, auf der es sitzt**, z. B. ein Flachdach über einem Anbau mit nur einem Stockwerk. Neuer Abschnitt *Weitere Dächer* im Feld der Dach-Etage mit einer Karte je Dach, einem Knopf *+ Weiteres Dach* und einem Kreuz zum Entfernen.
- **Import / Export**: `building.roof.parts` (Liste von Dächern mit einer `box`, freiwillig `name`, `type`, `pitch`, `overhang`, `dormers` und `level` = Index einer Etage in `building.floors`); der Export schreibt es wieder, so übersteht ein Haus das Hin und Zurück. Im Schema beschrieben.

## [3.30.0] - 2026-10-05
### Neu
- **Heizungs-Feld (#134)**: Im Live-Modus öffnet ein Klick auf einen Raum ein **zweites Feld neben dem Raum-Feld** mit den Thermostaten (`climate.*`) dieses Raums: die Raumtemperatur, die Solltemperatur mit **− / +** (Klicks hintereinander werden ein Aufruf, die Grenzen und der Schritt kommen vom Thermostat) und die **Modi**, die es anbietet (aus, heizen, auto …). Licht und Heizung sind auf einmal im Blick. Am Handy sitzt das Feld oben.
- **Zeichen, dass die Heizung läuft**: ein Schild *🔥 heizt* im Feld, und der **Heizkörper glüht** in 3D, solange die `hvac_action` des Thermostats heizt (kühlen zeigt *❄*). Vorher galt ein Thermostat im Zustand `heat` als „an“, auch wenn es ruhte.
- Die Thermostate stehen nicht mehr in der Liste des Raum-Felds.
- Backend: Die Dienste `climate.set_temperature` (4 bis 40 °C) und `climate.set_hvac_mode` (nur die bekannten Modi) sind erlaubt; der Live-Kanal trägt `hvac_action`, den Sollwert, seine Grenzen und die Modi eines Thermostats.

## [3.29.0] - 2026-10-05
### Neu
- **Kompass** in der 3D-Ansicht (unten links): Die Rose dreht sich mit der Kamera (Norden ist im 2D-Plan oben) und sagt, von welcher Seite des Hauses man schaut, z. B. *Blick von S* (7 Sprachen).
- **Live-Modus, Fingerflächen (#130)**: Lampen und andere Dinge bekommen eine größere unsichtbare Trefferfläche (mindestens 60 cm), die nur der Live-Modus nutzt.
### Verbessert
- **Live-Modus (#130)**: Nur Dinge, die mit etwas verbunden sind (eine Entität, ein TV-Hintergrundlicht, ein LED-Ring mit Lichtern), lassen sich antippen. Möbel ohne Verbindung nehmen der Lampe dahinter nicht mehr den Tipp weg. **Türen und Fenster haben im Live-Modus keine Trefferfläche** mehr (im Bearbeiten-Modus lässt sich weiter alles antippen).
### Repariert
- **Dach bearbeiten**: Mit *Durchsichtig* an waren das Dach (und seine Gauben) beim Bearbeiten der Dach-Etage fast unsichtbar. Solange die Dach-Etage offen ist, bleibt das Dach jetzt deutlich sichtbar (mindestens 85 %), auch von nahem.
- **Eine Wand, die nie durchsichtig wurde (oder nie absank)**, im Erdgeschoss: Die Mitte des Hauses, die entscheidet, welche Wände zur Kamera zeigen, wurde aus allem auf der Etage genommen, so zog ein Garten (Bäume, Zaun, Rasen) weit im Süden sie weg, und die Südwand galt als Innenwand. Jetzt ist es die Mitte der Wände.

## [3.28.1] - 2026-10-05
### Verbessert
- **Durchsichtig** ist jetzt ein Knopf im Menü *Ansicht* (neben *Auto* und *Halbschnitt*), nicht nur ein Kästchen in ⚙.
- **Durchsichtig und Auto schließen einander aus** (beide im Ansicht-Menü und in ⚙): Eins einzuschalten, schaltet das andere aus.
- Mit *Durchsichtig* an ist auch das **Dach** aus jeder Entfernung durchsichtig (30 %), so verdeckt es nichts dahinter. Vorher war es ab etwa 7 m ganz fest.

## [3.28.0] - 2026-10-05
### Neu
- **Durchsichtige Wände** (Option in ⚙: *Wände zur Kamera hin durchsichtig machen statt absenken*): Die Wände zwischen Kamera und Raum verblassen auf 30 %, statt abzusinken, so sieht man alles im Raum (#129).
- **Zweiter Tipp verlässt den Raum**: Im Live-Modus geht ein zweiter Tipp in den Raum, in dem man ist, zur Ansicht davor zurück, z. B. zur Etage oder zum ganzen Haus mit derselben Kamera (#128).
### Verbessert
- **Ansicht-Menü unten**: Der Knopf *Ansicht* sitzt jetzt in der unteren Leiste neben Normal / Temperatur / Feuchte / CO₂, und sein Menü öffnet sich nach oben (#132).
- **Halbschnitt** nimmt auch weg, was über dem Schnitt hängt (Deckenlampen, LED-Ringe, Bilder hoch an einer Wand), so schwebt nichts über den geschnittenen Wänden in der Luft (#131).

## [3.27.1] - 2026-10-05
### Verbessert
- **Backup-Feld im Seitenfeld**: Die Beschriftungen der drei Zahlenfelder stehen jetzt über den Feldern, statt in einer schmalen Spalte über fünf Zeilen umzubrechen.
- Die Protokollzeile beim Start des Add-ons ist auf Englisch (`Starting 3D Floorplan on port 8099 ...`).
- **CI**: Die Browser-End-to-End-Tests (253 Prüfungen) laufen jetzt bei jedem Push und Pull Request als Job `e2e`.

## [3.27.0] - 2026-10-05
### Neu
- **Hinweis auf eine neue Version**: Im Bearbeiten-Modus fragt die Versions-Pille einmal beim Start und dann alle 5 Minuten bei GitHub nach. Hat `main` eine neuere Version, wird sie blau: **⬆ Neue Version verfügbar · v…**. Geholt wird nur das öffentliche `manifest.json`. Lässt sich in ⚙ ausschalten (`updateCheck`, normal an). Vorher lief der Vergleich nur, wenn der Knopf im Versions-Fenster gedrückt wurde (#140).
### Repariert
- **Versions-Fenster über einfaches `http`**: Es sagte „Browser: Prüfung hier nicht möglich (kein sicherer Kontext)“. Die Prüfsummen werden jetzt mit einem eingebauten SHA-256 berechnet, wenn die eigene Funktion des Browsers nicht da ist, so geht die Browser-Prüfung auch dort (#144).
### Verbessert
- `SECURITY.md` nennt die einzige Anfrage nach außen (die Versionsprüfung) und sagt, dass Backups nicht verschlüsselt sind.

## [3.26.1] - 2026-10-05
### Repariert
- **Auseinandergezogene Ansicht**: Mit Keller wurden nur das Obergeschoss und das Dach angehoben, das Erdgeschoss blieb auf dem Keller. Jetzt bekommt jede Etage ihre Lücke, die unterste bleibt an ihrem Platz (#146).

## [3.26.0] - 2026-10-03
### Neu
- **Willkommenskarte bei einem leeren Haus** mit drei Wegen zum Anfangen: *Wände zeichnen*, *Beispielhaus ausprobieren*, *Haus aus JSON importieren*. Wird im Bearbeiten-Modus gezeigt, bis das Haus Inhalt hat oder die Karte geschlossen wird
### Verbessert
- **Erster Start**: Eine neue Installation folgt der **Sprache des Browsers** (*Auto*, vorher Deutsch) und startet im **dunklen Design** (vorher *Hologramm*). Bestehende Einstellungen werden nicht angerührt. Die Standardnamen „Erdgeschoss“ und „Haus“ eines ganz neuen Hauses zeigen sich in der Sprache des Benutzers
- **Eintrag im Add-on-Store**: Symbol und Logo (`icon.png`, `logo.png`, gezeichnet von `tools/make_addon_icons.py`), Beschriftungen und Beschreibungen für die Optionen auf der Konfigurationsseite (Englisch und Deutsch, `translations/`), englische Beschreibung des Add-ons

## [3.25.1] - 2026-10-03
### Repariert
- **Ein Doppelklick auf eine Wand** tat nichts, wo die großzügige Reichweite einer Tür oder eines Fensters (auch einer an der Nachbarwand) oder eines Geräts über der Wand lag. Jetzt gewinnt nur die echte Tür, das echte Fenster oder Gerät; daneben wird die Wand geteilt

## [3.25.0] - 2026-10-03
### Neu
- **Version und Prüfsumme in der oberen Leiste**: eine Pille mit der Version und einer kurzen Prüfsumme (`✓ v3.26.0 · a1b2c3d`), grün, wenn die Dateien des Add-ons und die Dateien, die der Browser geladen hat, beide zum eingecheckten Manifest passen (`manifest.json`, geschrieben von `tools/make_manifest.py`, von den Tests geprüft). Das Fenster dahinter listet die Prüfungen auf und kann mit dem Manifest auf GitHub (`main`) vergleichen: gleicher Stand, neuere Version verfügbar oder anders. *Neu laden (Cache leeren)*, wenn der Browser alte Dateien zeigt
### Verbessert
- Doppelklick auf eine Wand: Die Ecke darf jetzt 10 cm vom Ende der Wand liegen (vorher 20 cm)

## [3.24.1] - 2026-10-03
### Repariert
- **Doppelklick auf eine Wand** ist nachsichtiger: Ein paar Pixel neben der Linie zählen als Wand (auch in der Ansicht 2D + 3D, wo der Plan klein ist), auch wenn ein Raum unter dem Zeiger liegt. Wo keine Ecke passt (zu nah am Ende der Wand, auf einer Tür oder einem Fenster), sagt die Statuszeile das, statt nichts zu tun. Der Hinweis zum Auswählen erwähnt es

## [3.24.0] - 2026-10-03
### Neu
- **Automatische Backups**: *Häuser & Backup → Automatisches Backup*. Einschalten, den Abstand einstellen (Stunden, 24 = täglich), wie viele Tage und wie viele automatische Backups behalten werden; alte werden von selbst gelöscht (das neueste automatische bleibt, von Hand gemachte werden nie gelöscht). Gespeichert im Konfigurationsordner des Add-ons (`addon_configs/…_floorplan3d/backups`), so überstehen sie Updates und Neuinstallationen. **Jetzt sichern**, **Prüfen** (liest ein Backup, wie es ein Zurückspielen tun würde, ändert nichts), **Zurückspielen**, Herunterladen und Löschen aus der Liste. Der Zeitplan läuft im Add-on
- **Ein gesetztes Gerät bleibt ausgewählt**: Nach dem Setzen eines Geräts lässt es sich sofort verschieben (ziehen, Pfeiltasten, Seitenfeld); der nächste Klick ins Leere hebt die Auswahl auf, und das Setzen geht mit derselben Geräteart weiter. Lässt sich in ⚙ ausschalten (*Neu gesetztes Gerät ausgewählt lassen*)
- **Ein Doppelklick auf eine Wand fügt eine Ecke hinzu** im 2D-Plan: Die Wand wird zu zwei Wänden (Türen und Fenster bleiben bei ihrem Stück, Räume entlang der Wand bekommen die Ecke auch, Strg+Z nimmt es zurück)
### Verbessert
- Die Öffnungs-Palette (*Tür/Fenster*) ist gruppiert: **Türen**, **Durchgänge und Tore**, **Fenster**
### Repariert
- **Einstellungen wurden mit Standardwerten überschrieben**, wenn etwas die Einstellungen speicherte, bevor das ⚙-Fenster geöffnet worden war (zum Beispiel der Schalter *Auto* im Menü *Ansicht*): Das Einstellungs-Formular wird jetzt gefüllt, sobald die Einstellungen geladen sind

## [3.23.0] - 2026-10-03
### Neu
- **Anpassbare Werkzeugleiste**: Der Knopf **✎** öffnet *Werkzeuge anpassen*: jedes Werkzeug zeigen oder verstecken, die Reihenfolge ändern und selten benutzte Werkzeuge in ein Menü **Mehr ▾** einklappen. Je Browser gespeichert. Neue Knöpfe **Gauben** (öffnet den Gauben-Abschnitt der Dach-Etage, legt bei Bedarf eine Dach-Etage an) und **Haus importieren** (normal in *Mehr* eingeklappt)
- **Benutzer & Tablets**: Die Raumliste ist nach Haus gruppiert, und jeder Raum zeigt seine Etage (*Wohnzimmer · Erdgeschoss*), so sieht man, wo ein Raum ist, auch über mehrere Häuser

## [3.22.0] - 2026-10-02
### Neu
- **Dachgröße von Hand**: Im Feld der Dach-Etage lässt *Größe von Hand setzen* links, oben, Breite und Tiefe des Dachs (vor dem Überstand) einstellen, zum Beispiel um eine angebaute Garage auszulassen. Auch im JSON-Import als `roof.box` (`x0`, `x1`, `z0`, `z1`)
### Verbessert
- Das Demo-Haus hat jetzt zwei Dachgauben, so lassen sie sich ohne das Add-on ausprobieren
### Repariert
- **Boden**: Das Erdreich wird jetzt nur dort ausgeschnitten, wo ein Keller ist. Teile des Erdgeschosses ohne Keller (z. B. eine angebaute Garage) bekamen bisher einen Hohlraum bis zur Kellertiefe (#93)
- **Pfeiltasten wechseln die Etage** (#98): Ist nichts ausgewählt, gehen Pfeil hoch / runter zur Etage darüber / darunter (mit einer Auswahl verschieben sie diese weiter)
- **Ansicht-Menü**: Der Schalter *Etagen im Plan* ist in der reinen 3D-Ansicht versteckt, wo es keinen Plan gibt (#99)
- **Benutzer & Tablets**: *Datei erstellen / speichern* (und die erste Änderung im Fenster) schalten das Design nicht mehr auf *Hologramm* (#100). Das Einstellungs-Formular wurde nur gefüllt, wenn das ⚙-Fenster vorher geöffnet worden war, darum schrieb das Speichern seine Standardwerte zurück

## [3.21.0] - 2026-10-02
### Neu
- **Dachgauben**: Im Feld der Dach-Etage gibt es einen neuen Abschnitt *Gauben* mit **+ Gaube**. Jede Gaube steht in 3D aus einer Dachseite heraus, mit eigenem kleinem Dach, einer Vorderwand und einem Fenster. Je Gaube: *Dachseite* (A / B), *Position entlang des Firsts* (Regler), *Breite*, *Wandhöhe*, *Abstand zur Traufe*, *Gaubendach* (Sattel oder flach) und *Fenster* an/aus. Die Werte sind begrenzt, damit eine Gaube immer unter den First passt (ein Hinweis zeigt sich, wenn sie nicht passt). Ein flaches Hauptdach hat keine Gauben
- **Gauben über die API**: Der JSON-Import (`POST /api/import`, `building.roof.dormers`, auch in einer Etage der Art `roof`) und der Export (`GET /api/export/property`) kennen Gauben; das Schema `property.schema.json`, die Anleitungen `docs/IMPORT.md` / `docs/IMPORT.en.md` und das Beispiel `house.json` beschreiben sie. Ungültige Werte werden mit einer Warnung durch Standardwerte ersetzt (höchstens 20 Gauben; ein Flachdach übergeht sie). `PUT /api/layout` speichert sie als `floors[].roof.dormers`
- Unit-Tests für die Geometrie der Gauben (`tests/dormer.test.mjs`, auch in der CI) und Browser-Prüfungen

## [3.20.1] - 2026-10-02
### Neu
- **Benutzer & Tablets: Knopf „Datei erstellen / speichern“**: schreibt `users.json` sofort in den Home-Assistant-Ordner (und legt sie an, wenn sie noch nicht da ist). Vorher erschien die Datei erst nach dem nächsten Speichern, und *Synchronisieren* sagte dann „nicht gefunden“; diese Meldung erklärt jetzt, was zu drücken ist
- Nach einem Update von einer älteren Version legt das Add-on `users.json` beim Start selbst an, wenn schon Benutzer oder Tablets gespeichert sind (es überschreibt nie eine bestehende Datei)
### Verbessert
- README-Bilder (3D, 2D, 2D + 3D, ganzes Haus, Raum, Licht, LED-Ring, Boden, Geräte-Bibliothek, Import, das Rundgang-GIF) neu aus der aktuellen Demo aufgenommen: Sie zeigen die Etagen-Leiste, das Menü *Ansicht* und das Etagen-Kästchen im Plan

## [3.20.0] - 2026-10-02
### Neu
- **Benutzer & Tablets als eigener Reiter in der oberen Leiste**: Die Verwaltung von Benutzern, Räumen und Ansichten ist nicht mehr im Zahnrad (⚙) versteckt; Administratoren sehen jetzt oben einen Knopf **Benutzer** (für alle anderen und in der Nur-ansehen-Ansicht versteckt)
- **Benutzer & Tablets überstehen Updates und Neuinstallationen**: Jede Änderung wird auch in die Datei `users.json` im Add-on-Konfigurationsordner von Home Assistant geschrieben (`addon_configs` → `…floorplan3d`), wo sie sich auch von Hand bearbeiten lässt. Der neue Knopf **↻ Synchronisieren** im Benutzer-Fenster liest diese Datei zurück; eine Zeile darunter sagt, ob Datei und Add-on übereinstimmen. Nach einer frischen Installation werden die Benutzer und Tablets von selbst aus der Datei übernommen
- Neue Schnittstellen-Endpunkte `GET /api/users-file` und `POST /api/users-file/sync` (nur Bearbeiter; `{"direction": "save"}` schreibt die Datei aus dem Add-on)
### Verbessert
- Die Seite hat ihr eigenes eingebettetes Favicon, so fragt der Browser nicht mehr nach `/favicon.ico` (ein harmloser 404 in der Konsole)
- Testprotokoll `docs/TESTPROTOKOLL.md`: was getestet wurde, wann und von wem

## [3.19.1] - 2026-10-02
### Verbessert
- **Etagen im Plan: Schalter und Legende in der Ecke des Plans**: Die Farblegende war unten rechts im Plan, und die Knöpfe *Normal / Temp. / Feuchte* verdeckten sie, und der Schalter war nur im Menü *Ansicht*. Beides ist jetzt ein kleines Kästchen oben rechts im Plan (nur solange der Plan gezeigt wird): ein Knopf *Etagen im Plan: darunter*, der *aus / darunter / alle* umschaltet, und darunter eine Zeile je Etagen-Umriss mit seiner Farbe. Der Schalter bleibt auch im Menü *Ansicht*

## [3.19.0] - 2026-10-02
### Neu
- **Andere Etagen im 2D-Plan**: Der Plan (2D und 2D + 3D) zeigt die anderen Etagen als Umrisse, jede in ihrer eigenen Farbe, mit einer kleinen Legende unten rechts, so lassen sich Wände und Räume genau über die Etagen darunter setzen (z. B. das Erdgeschoss, während man das Dachgeschoss zeichnet). *Ansicht ▾* → *Etagen im Plan* schaltet zwischen *aus*, *darunter* (alle tieferen Etagen, der Normalfall) und *alle* (jede andere Etage) um; die Wahl wird gemerkt. Vorher zeigte sich nur die Etage direkt darunter, blass

## [3.18.0] - 2026-10-02
### Neu
- **Garagentor** (#86): neue Öffnung *Garagentor* (Sektionaltor). Mit einer Cover-Entität (z. B. `cover.garagentor`) oder einem Kontaktsensor zeigt es offen und zu: Die Lamellen rollen unter den Sturz hoch, und ein Tipp im Live-Modus bietet *Öffnen / Schließen / Stopp* an. Ein Tor, das unterwegs ist (`opening` / `closing`), zählt als offen
- **Türen, Tore und Fenster gruppiert** (#86): Im Raum-Feld und in der Liste hinter dem Knopf *offen* stehen die Öffnungen unter eigenen Überschriften *Türen*, *Tore* und *Fenster*; ein Tor oder eine rollladenartige Öffnung mit Cover-Entität lässt sich direkt aus dem Raum-Feld fahren. Eine Tür am Rand eines Raums wird in der Liste jetzt diesem Raum zugeordnet
- **Dachterrasse** (#87): Ein Raum lässt sich als *Dachterrasse (offen, mit Geländer)* markieren. Er bekommt einen Holzboden und ein Geländer an jedem Rand ohne Wand; das Dach des Hauses lässt ihn aus, und was darunter liegt (eine Garage)
- **Demo**: eine Garage mit Garagentor und dem Auto unter einer Dachterrasse mit einer Tür vom Gästezimmer, Tisch und Pflanzen (auch importierbar: `doorGarage`, `"terrace": true`)

## [3.17.1] - 2026-10-02
### Repariert
- **Der Sichtkegel der Kamera blieb zurück**: Wenn man eine Kamera verschob, blieb ihr Kegel auf dem Boden, wo er war. Jetzt wandert der Kegel mit der Kamera mit

## [3.17.0] - 2026-10-02
### Verbessert
- **Bewegung in der Kamera-Ausklappliste**: Der Knopf *📷* nennt jetzt den Raum, in dem Bewegung erkannt wurde (*Bewegung erkannt: Wohnzimmer* oder *Bewegung in 2 Räumen*), und wird rot. Seine Ausklappliste gruppiert alles nach Raum, mit der Etage neben dem Raumnamen, damit gleiche Raumnamen auf zwei Etagen nicht verwechselt werden; Räume mit Bewegung kommen zuerst mit einer roten Marke *Bewegung erkannt*. Neben den Kameras listet die Ausklappliste jetzt auch die im Plan gesetzten Bewegungs- und Anwesenheitssensoren auf (🔔), so zeigt sich auch ein Raum mit Bewegungsmelder, aber ohne Kamera

## [3.16.0] - 2026-10-02
### Verbessert
- **Räume als Ausklappliste**: Die Reihe der Raum-Knöpfe oben ist jetzt ein Knopf *Zimmer ▾*. Er listet alle Räume auf (in der Ansicht des ganzen Hauses nach Etage gruppiert, oberste Etage zuerst), zeigt einen grünen Punkt, solange jemand in einem Raum ist, und der Knopf trägt den Namen des Raums, in dem man ist. Kein Scrollen einer langen Reihe mehr am Tablet
- **Kameras: direkt zu Home Assistant**: Jede Kamera in der Übersicht hat einen deutlichen Knopf *In Home Assistant öffnen* (Live-Ansicht, Verlauf, Einstellungen der Kamera-Entität); ein Tipp auf das Bild tut dasselbe. Außerhalb von Home Assistant (Demo-Datei) sagt es, warum es nicht öffnen kann

## [3.15.0] - 2026-10-02
### Neu
- **Kameras auf einen Blick**: Ein neuer Knopf *📷 n* in der oberen Leiste (nur, wenn der Plan Kameras hat) öffnet eine Übersicht als Ausklappliste mit dem Standbild jeder Kamera, ihrer Etage und ihrem Raum und einer roten Marke *Bewegung erkannt*; der Knopf selbst wird rot und sagt *n Bewegung*, solange ein Bewegungsmelder Bewegung meldet. *Im Plan zeigen* springt zur Kamera, ein Tipp auf das Bild öffnet die Live-Ansicht von Home Assistant

### Verbessert
- **Ansicht-Menü**: *Auto*, *Halbschnitt*, *Auseinander* und die Wandhöhe sind in eine Ausklappliste *Ansicht ▾* oben umgezogen. Die Knöpfe, die Aufmerksamkeit brauchen, bleiben draußen: *offline*, *offen* und die Kameras

## [3.14.0] - 2026-10-02
### Neu
- **Mitgelieferte 3D-Modell-Bibliothek**: 120 kostenlose Modelle (Kenney Furniture Kit, CC0: Möbel, Küche, Bad, Pflanzen, Lampen, Haushaltsgeräte) kommen mit dem Add-on und zeigen sich in der Modellliste des Geräte-Werkzeugs, auch das Suchfeld filtert sie. Sie lassen sich nicht löschen; ein eigener Upload mit demselben Namen geht vor. Quellen und Lizenz in `library/CREDITS.md` (#79)
- **Räume erkennen** (#17): Der neue Knopf *Räume erkennen* neben dem Raum-Werkzeug legt für jede geschlossene Schleife aus Wänden auf der Etage einen Raum an (Wände, die sich treffen, kreuzen oder auf einer anderen Wand enden, zählen; Sackgassen nicht). Schon vorhandene Räume bleiben in Ruhe, so lässt es sich nach dem Zeichnen weiterer Wände wieder benutzen; ein Rückgängig-Schritt nimmt es zurück
- **Kameras mit Sichtfeld** (#69): Eine Kamera zeigt ihr Sichtfeld als Kegel auf dem Boden (Geräte-Feld: *Sichtwinkel*, *Reichweite*; Winkel 0 = kein Kegel). Einen Bewegungsmelder wählen, und der Kegel wird rot und pulsiert, solange er Bewegung meldet. Im Live-Modus zeigt ein Tipp auf die Kamera oder ihren Kegel ein Standbild, das alle 5 Sekunden erneuert wird; der ⓘ-Knopf (oder ein Tipp auf das Bild) öffnet die Live-Ansicht von Home Assistant. Der Kegel wird auch im 2D-Plan gezeichnet
- **Raum-Feld nach Art** (#67): Lichter (mit *Alle aus*), Abdeckungen, Heizung, Medien, Schalter, Kameras (mit dem Standbild), Sensoren, Szenen & Skripte. Schalter sind Schiebeschalter wie am Handy statt *Umschalten*-Knöpfen. An hochkant gehaltenen Handys und Tablets kommt das Feld von unten herauf
- Die Standbilder der Kameras lassen sich in ⚙ ausschalten (*Kamera-Standbilder zeigen*): Jeder, der das Feld öffnen darf, sieht diese Bilder, darum ist das ein Schalter für die Privatsphäre. Das Add-on holt nur jpeg / png / gif / webp von `camera.*`-Entitäten
- **Demo**: zwei Kameras (eine mit Bewegung), eine Szene und ein Skript, so lassen sich diese Sachen ohne Home Assistant ausprobieren

### Repariert
- **Grüner Umriss des Grundstücks im Live-Modus**: Der Umriss des Grundstücks (eine Zeichenhilfe) zeigt sich jetzt nur noch im Bearbeiten-Modus

## [3.13.0] - 2026-10-02
### Neu
- **Liste offener Fenster und Türen**: oben auf den Knopf *n offen* tippen, und eine Liste zeigt, welche Fenster und Türen offen sind, mit Etage und Raum; ein Tipp auf einen Eintrag springt im Plan dorthin
- **Die Anwesenheits-Figur verstecken**: Ein Anwesenheits-/Personen-Gerät hat jetzt das Kästchen *Figur im Live-Modus unsichtbar*. Die Figur wird nicht im Raum gezeichnet, aber der Punkt am Raum-Knopf oben zeigt weiter, wo jemand ist

### Entfernt
- **Gruppen** (Werkzeug *Gruppe*): Es funktionierte nicht zuverlässig und wurde nicht benutzt. Das Werkzeug, sein Feld und die Gruppen-Knöpfe im Geräte-Feld sind weg; vorher gruppierte Geräte verhalten sich jetzt einfach wie einzelne Geräte

### Repariert
- **Werte-Schilder, die einander verdecken** (z. B. zwei Lampen an einer Stelle): Schilder, die sich auf dem Bildschirm überlappen würden, werden jetzt untereinander gestapelt
- **Etagen-Karten in der Ansicht 2D + 3D** erschienen über dem 2D-Plan. Jetzt bleiben sie in der 3D-Ansicht (und sind in der reinen 2D-Ansicht versteckt); wo neben dem Haus kein Platz ist, werden sie schmaler, ein Wert je Zeile

## [3.12.0] - 2026-10-02
### Neu
- **Das Haus auseinanderziehen** (#65): In der Ansicht des ganzen Hauses zieht der neue Knopf *Auseinander* die Etagen über dem Boden auseinander, so kann man in jede hineinschauen; ein zweiter Tipp stapelt sie wieder
- **Etagen unter der offenen Etage** (#65), in ⚙: *abgedunkelt* (wie bisher, durchsichtig), *gestapelt* (deutlich sichtbar) oder *versteckt*
- **Werte-Schilder** (#66): gut lesbare Schilder mit einem Zeichen direkt am Gerät, z. B. „🌡 21.4 °C“, „⚡ 95 W“, „↕ 70 %“ (Rollladen), „💡 80 %“ (Licht), die laufende App auf einem Fernseher. ⚙ → *Werte-Schilder an Geräten*: *Wichtige* (Messwerte, Klima, Rollläden; wie bisher), *Alle Geräte* oder *Keine* (ersetzt das alte An/Aus-Kästchen)
- **CO₂-Färbung** (#70): Ein dritter Knopf *CO₂* neben *Temp.* und *Feuchte* färbt die Räume nach dem CO₂-Sensor des Raums (400 – 2000 ppm, Farben in ⚙ einstellbar). Eine Farbskala am linken Rand (neben der Etagen-Leiste) zeigt jede Farbstufe mit ihrem Wert, für Temperatur, Feuchte und CO₂
- In der Ansicht des ganzen Hauses listen die Raum-Knöpfe oben die Räume **aller** Etagen auf (oberste Etage zuerst); ein Tipp öffnet diese Etage und den Raum
- **Demo** (`demo/floorplan3d-demo.html`) zeigt jetzt auch eine Treppe mit ihrem Treppenhaus, eine Bodenöffnung im Dachgeschoss, das Dach als oberste Etage, CO₂-Sensoren, einen Fernseher mit seiner App und einen Rollladen mit seiner Stellung, so lassen sich alle neuen Sachen ohne Home Assistant ausprobieren

## [3.11.0] - 2026-10-02
### Neu
- **Etagen-Leiste** (#63): Auf breiten Bildschirmen sind die Etagen jetzt eine Spalte kleiner Bilder am linken Rand (oberste Etage zuerst, mit einem Knopf *Ganzes Haus* oben) statt der Etagen-Pillen. Ein Tipp wechselt die Etage; die Bilder werden aus dem Plan selbst in den Farben deines Designs gezeichnet (Raumfarben, Wände, Türen, Fenster, Dach; Neonlinien im Hologramm-Design) und folgen deinen Änderungen. Schmale Bildschirme und Wandtablets behalten die Pillen
- **Etagen-Karten** (#64): In der Ansicht des ganzen Hauses schwebt neben jeder Etage eine kleine Karte mit ihren Räumen, Lichtern an und offenen Fenstern; ein Tipp öffnet diese Etage
- **Halbschnitt**: neuer Knopf *Halbschnitt* neben *Auto*. Jede Wand wird auf halber Höhe geschnitten, und nur die untere Hälfte bleibt, so kann man von jeder Seite in alle Räume schauen; Türen und Fenster werden sauber abgeschnitten
- **Pfeiltasten** (#71): verschieben die Auswahl um einen Rasterschritt; Umschalt = 10 cm, Alt = 1 cm. Eine Tür oder ein Fenster gleitet an seiner Wand entlang
- **Öffnung ohne Rahmen** (#71): neu *Öffnung (ohne Rahmen)* in der Palette der Türen und Fenster, ein bloßes Loch in der Wand (auch als `doorGap` / Stil `gap` im JSON-Import)

### Repariert
- **Keller von einer grünen Schicht bedeckt**: Mit gezeichnetem Grundstück lag die Rasenfläche auf Bodenhöhe über dem Keller, wenn man ihn öffnete. Dort wird sie nicht mehr gezeichnet
- **Treppen lassen sich kürzer machen**: Eine gerade Treppe konnte nicht kürzer als 2,88 m sein, weil eine Stufe mindestens 18 cm tief sein musste. Stufen dürfen jetzt 10 cm tief sein, so kann eine Treppe nur 1,6 m kurz sein (bei einer 3 m hohen Etage)

Ideen für die Etagen-Leiste, die Karten und die Pfeiltasten von [NeonPlan 3D](https://github.com/Mastershort/neonplan3d) (MIT). Eine Höhe je Wand gab es schon (eine Wand auswählen, Feld *Höhe*).

## [3.10.0] - 2026-10-01
### Neu
- **Bodenöffnung**: neues Werkzeug im Bearbeiten-Modus. Eine Öffnung in den Boden einer Etage im 2D-Plan zeichnen (Treppenloch, Galerie, Luftraum); der Boden ist dort offen, und ein Platzhalter-Block darunter wird auch ausgeschnitten. Auswählen, um ihre Ecken zu ziehen, Entf entfernt sie
- **Warnungen** (#58): Rauch-, Gas-, Kohlenmonoxid- und Wassersensoren, eine ausgelöste Alarmanlage und ein Fenster, das offen ist, während es regnet (aus der Wetter-Entität), zeigen oben ein rotes Banner, und der Raum blinkt rot; ein Tipp springt in den Raum. Braucht keine Einrichtung. ⚙ kann sie ausschalten, von selbst zu einer neuen Warnung springen lassen und die Wetter-Entität wählen
- **Suche „Wo ist …?“** (#62): Der Knopf 🔍 unten links findet Geräte, Fenster und Räume auf jeder Etage nach ihrem Namen; die Kamera geht dorthin, und ein Ring markiert das Gerät
- **Wandtablet-Kiosk** (#61), in ⚙ → *Wandtablet: Warnungen und Kiosk*: nach einigen Minuten ohne Berührung zurück zur Startansicht, das Haus dreht sich dann langsam als Bildschirmschoner, und nachts wird die Ansicht abgedunkelt (nach der Sonne oder nach der Uhr); die erste Berührung weckt nur den Bildschirm

Ideen für Warnungen, Suche und Kiosk von [NeonPlan 3D](https://github.com/Mastershort/neonplan3d) (MIT).

## [3.9.5] - 2026-10-01
### Repariert
- **Treppenhaus von einem Platzhalter-Block verschlossen**: Ist die Etage darunter ein Block (eine Etage, die man nicht gezeichnet hat), füllte der Block die Treppenöffnung und verdeckte die Treppe. Das Treppenhaus wird jetzt aus dem Block ausgeschnitten, so schaut man die Treppe hinunter (#55)

### Verbessert
- **Neue Bildschirmfotos und Aufnahmen** im dunklen Design statt im Hologramm-Look: README, Kurzrundgang, Import-Anleitung (deutsch und englisch) und die Import-Aufnahme; die herunterladbare Demo öffnet auch im dunklen Design
- Heizkörper und Warmwasserspeicher ohne Entität werden nicht mehr als *Nicht verknüpft* aufgelistet (sie sind oft nur gezeichnet)

## [3.9.4] - 2026-10-01
### Repariert
- **Treppen von der Etage darüber gesehen**: Die Treppe, die in die gezeigte Etage heraufkommt, wird durch ihre Öffnung fest gezeichnet statt so blass wie der Rest der Etage darunter, so liest sich das Treppenhaus als Öffnung mit einer Treppe darin
- Ein Tipp auf den **Raum, in dem eine Treppe steht** (z. B. das Treppenhaus), versteckt die Treppe nicht mehr

## [3.9.3] - 2026-10-01
### Repariert
- **Raum- und Etagen-Knöpfe wurden mit der Zeit langsam**, besonders auf Tablets: Jeder Neubau der Szene (Antippen eines Raums oder einer Etage) behielt die alte Kopie auf der Grafikkarte (etwa 275 Formen je Tipp im Beispielhaus). Alte Formen und Texturen werden jetzt freigegeben, so bleibt die Ansicht so schnell wie gleich nach dem Laden

## [3.9.2] - 2026-10-01
### Verbessert
- Die Offline-Liste prüft wieder **nur, was im Plan gesetzt ist**: Die Liste ungesetzter, nicht verfügbarer Entitäten aus 3.9.1 ist weg
- Gesetzte **Lampen und smarte Geräte, die nicht** mit einer Home-Assistant-Entität **verbunden** sind, stehen als *Nicht verknüpft* in der Liste (Möbel, Gartenobjekte und Bilder werden ausgelassen)

## [3.9.1] - 2026-10-01
### Verbessert
- Die Offline-Pille wird **immer gezeigt**: grün **✓ 0 offline**, wenn alles im Plan erreichbar ist, sonst rot **⚠ n offline**
- Die Offline-Liste zeigt auch **nicht verfügbare Entitäten, die nicht im Plan gesetzt sind** (ein Tipp öffnet das Fenster von Home Assistant), so bleibt ein Gerät, das man noch nicht gesetzt hat, nicht mehr unbemerkt

## [3.9.0] - 2026-10-01
### Neu
- **Geräte offline**: eine rote Pille **⚠ n offline** über dem Plan, sobald ein gesetztes Gerät nicht verfügbar, unbekannt oder nicht mehr in Home Assistant ist; sie öffnet eine Liste mit Etage, Raum, Entität und seit wann, ein Tipp springt zum Gerät
- ⚙ **Leistung auf diesem Gerät** (*Automatisch*, *Schön*, *Schnell*), je Browser gespeichert, so lässt sich ein Tablet, das nicht erkannt wird, in den schnellen Modus schalten

### Verbessert
- Die Etagen- und Raum-Knöpfe über dem Plan **scrollen seitwärts**, wenn sie nicht hineinpassen (Tablets): ‹ ›-Pfeile an den Enden, Wischen oder Mausrad; Gruppen in der oberen Leiste brechen um, statt aus dem Bildschirm zu laufen
- Schneller auf Tablets: Der Stromsparmodus lässt die Unschärfe und das Leuchten hinter Knöpfen und Feldern weg und ruht bei etwa 2 Bildern pro Sekunde, solange nichts passiert; jede Ansicht wird nach 15 s ohne Aktivität langsamer

### Repariert
- Das **Raster** zeigt sich nie im Live-Modus und liegt auf der Höhe der gezeigten Etage, so verdeckt es nicht mehr den Keller oder ein Haus ohne Erdreich

## [3.8.1] - 2026-10-01
### Repariert
- Das **Raster** stört nicht mehr auf den Etagen (Live und Bearbeiten) und nicht mit durchsichtigem Erdreich: Jeder Boden ersetzt es, es zeigt sich nur, solange ein Zeichen-Werkzeug aktiv ist (#39)
- Ein Garten-Objekt **Rasen, Terrasse oder Weg** liegt nicht mehr wie ein Teppich über den Etagen des Hauses (#40)
- Auf einer Etage (z. B. dem Erdgeschoss) wird der Rasen vor dem Haus **nicht mehr weggeschnitten**; das Erdreich wird nur in der Ansicht des ganzen Hauses aufgeschnitten, wo der Keller gezeigt wird (#41)
- ⚙ *Rasen ums Haus ohne Grundstück* zeigt einen Hinweis, wenn das Haus ein Grundstück hat (der Rasen folgt dann dem Grundstück) (#42)
- **Dach** zu wählen, nimmt das Dach ins Bild statt einer Ecke des Plans (#43)
- **Treppen schneiden eine volle Öffnung** in die Etage darüber, über die ganze Treppe (gerade, L und U), nicht nur über ihren oberen Teil (#44)

## [3.8.0] - 2026-10-01
### Neu
- **Dein Grundstück zeichnen**: neues Werkzeug *Grundstück* im Bearbeiten-Modus. Die Ecken im 2D-Plan anklicken, mit Doppelklick, Enter oder einem Klick auf den ersten Punkt schließen; der Rasen hat dann genau diese Form. *Grundstück löschen* entfernt es wieder
- Neue Einstellung **⚙ → Rasen ums Haus ohne Grundstück (m)**: wie weit der Rasen über das Haus hinausreicht (normal 5 m)

### Repariert
- Der Rasen reicht jetzt auch um **Platzhalter-Blöcke**, nicht nur um Räume (ein aus Blöcken gebautes Haus hatte nur einen winzigen Rasen)
- **Garten-Objekte** (Rasen, Terrasse, Weg, Pool, Bäume …) werden zusammen mit dem Erdreich aufgeschnitten, so verdeckt ein importierter Gartenrasen nicht mehr den Kellerschnitt
- Das **Raster** liegt in den Etagen-Ansichten nicht mehr über dem Rasen; es zeigt sich nur, solange ein Zeichen-Werkzeug aktiv ist

## [3.7.1] - 2026-10-01
### Verbessert
- Der Grundriss **öffnet sich im Erdgeschoss** statt im Keller (auch nach dem Wechseln oder Importieren eines Hauses)
- Das Demo-Haus hat einen **Keller** (Hobbyraum, Hauswirtschaftsraum, Waschküche), ein **Grundstück mit Garten** (Bäume, Terrasse, Hecke, Zaun, Auto) und zeigt das Haus in seinem Boden
- **Neue Bildschirmfotos und Aufnahmen** in der README und der Import-Anleitung: das Haus auf seinem Grundstück, der Keller im Schnitt, der LED-Ring; der Kurzrundgang und die Import-Aufnahme zeigen die neue Bodenansicht

## [3.7.0] - 2026-10-01
### Neu
- **Das Haus steht im Boden**: festes Erdreich mit **Rasen obendrauf** um das Haus, in der Form des Grundstücks, wenn eins gezeichnet ist, sonst eine großzügige Fläche um das Haus. Das Haus selbst wird ausgeschnitten, so reicht der Rasen bis an die Wände
- **Keller im Erdreich, im Schnitt gezeigt**: Mit Keller wird das Erdreich vor der Fassade, die zur Kamera zeigt, weggeschnitten wie in einer Schnittzeichnung. Man sieht die ganze Kellerwand, und die Schnittfläche zeigt Bodenschichten (Mutterboden, Lehm, Ton, Kies). Der Schnitt dreht sich mit der Kamera
- Auch in der normalen Etagen-Ansicht (Erdgeschoss und darüber) steht das Haus auf dem Rasen, statt zu schweben
- Neue Einstellung **⚙ → Boden um das Haus**: *fest, zur Kamera hin aufgeschnitten* (Normalfall), *durchsichtig* (das frühere blasse Aussehen) oder *aus*

### Verbessert
- Mit festem Erdreich wird der Keller in der Ansicht des ganzen Hauses normal gezeichnet (vorher war er immer blass), und das Raster unter dem Rasen ist im Live-Modus und in der Ansicht des ganzen Hauses versteckt (beim Zeichnen bleibt es)
- Ohne Keller wird der Boden nicht geschnitten, der Rasen läuft einfach rund um das Haus

## [3.6.0] - 2026-10-01
### Verbessert
- **Live-Änderungen sofort**: Das Add-on hält eine Websocket-Verbindung zu Home Assistant und schickt jede Zustandsänderung in dem Moment, in dem sie passiert, an alle offenen Ansichten. Ein Wandschalter, eine Automation, die HA-App oder ein Sensor zeigen sich jetzt **innerhalb eines Sekundenbruchteils** statt bis zu 4 Sekunden später
- **Weniger Last für Home Assistant**: Offene Ansichten holen nicht mehr alle 4 Sekunden die ganze Liste aller Entitäten; solange der Live-Kanal steht, gleichen sie sich nur einmal pro Minute ab
- Ist der Live-Kanal nicht da (Home Assistant startet neu, ein Proxy ohne Websockets), fällt die Ansicht von selbst auf Abfragen alle 4 Sekunden zurück und verbindet sich selbst neu
- Die Verbindung zu Home Assistant bleibt nach dem Schließen der letzten Ansicht noch eine Minute offen, so ist ein neu geladenes Wandtablet sofort live

## [3.5.0] - 2026-10-01
### Neu
- **Einen ganzen HA-Bereich automatisch setzen**: Einen Raum auswählen, der mit einem Home-Assistant-Bereich verbunden ist, und in seiner Entitätenliste **✨ Alle … sinnvoll platzieren** drücken. Jede Entität des Bereichs kommt dorthin, wo sie hingehört, in einem Rückgängig-Schritt:
  - Lichter in einem gleichmäßigen Raster unter die Decke, Rauchmelder dazwischen
  - Schalter (und Jalousien, Ventilatoren) neben die Tür
  - Heizung / Thermostat unter ein Fenster
  - Temperatur-, Feuchte-, CO₂- und Lichtsensoren und Kameras an freie Wandstücke
  - Fernseher in die Mitte der längsten freien Wand
  - Bewegungs- / Anwesenheitssensoren und Saugroboter auf den Boden, weg von den Lampen und dem Raumnamen
  - **Tür- und Fensterkontakte werden mit den Türen und Fenstern des Raums verbunden**, die noch keinen Sensor haben
  - Dinge, die keine Gegenstände im Raum sind (Batterie, Signal, Energiesensoren, Szenen, Skripte …), werden übersprungen und bleiben in der Liste zum Setzen von Hand
- Der einzelne Knopf **+ platzieren** einer Entität nutzt dieselben Regeln, statt sie in die Mitte des Raums fallen zu lassen

## [3.4.0] - 2026-10-01
### Neu
- **LED-Ring: freie Abschnitte** — einstellen, **wie viele** Abschnitte das Band hat und **wo jeder anfängt und aufhört** (*Von / Bis* in Metern entlang des Bands, ab der Marke „0 m“ gezählt), so kann eine Wand mehrere Abschnitte und Lücken ohne LEDs haben. *Gleichmäßig verteilen* verteilt beliebig viele Abschnitte gleichmäßig, *Je Wand einer* geht zu einem je Wand zurück, ✂ teilt einen Abschnitt in der Mitte und 🗑 entfernt ihn. Im 2D-Plan lassen sich die weißen Enden jedes Abschnitts **an den Wänden entlang ziehen** (5-cm-Schritte). Ein Abschnitt kann um eine Ecke laufen. Die Lichter der Abschnitte bleiben über ihre Nummer erhalten
- **Details von Home Assistant** (#9): Im Live-Modus hat das Popup eines Geräts (und eines Tür-/Fenstersensors) einen Knopf **ⓘ Details** neben seinem Namen. Er öffnet das eigene Fenster von Home Assistant für die Entität mit **Verlaufsgrafik, Logbuch, allen Attributen und Einstellungen**, direkt über dem Grundriss
- LED-Ring: Jeder Abschnitt hat seinen eigenen Knopf ⓘ Details, die Haupt-Entität des Rings einen neben dem Namen
- Raum-Feld: ein ⓘ-Knopf an jeder Entitäten-Zeile
- Die Knöpfe erscheinen nur, wenn der Grundriss in Home Assistant läuft (Seitenleiste, HA-App, Wandtablet mit der HA-App); als eigene Seite geöffnet gibt es kein HA-Fenster zum Öffnen, darum bleiben sie versteckt

### Verbessert
- Raum-Feld: Lange Entitätennamen bleiben lesbar, die Knöpfe rücken bei wenig Platz in eine zweite Zeile

## [3.3.0] - 2026-10-01
### Neu
- **LED-Ring (indirektes Licht)**: neues Gerät *LED-Ring (indirekt)* in der Licht-Bibliothek. In einen Raum gesetzt, läuft er **rund um den Raum knapp unter der Decke** (Voute / indirekte Beleuchtung), 15 cm von den Wänden. Er ist ein Objekt aus mehreren **Abschnitten** (einer je Wand), und **jeder Abschnitt kann eine eigene Licht-Entität haben**; Abschnitte ohne eine nutzen die Haupt-Entität des Rings
- Jeder Abschnitt leuchtet in 3D und im 2D-Plan in der Farbe seines eigenen Lichts und erhellt den Raum von dort, wo er ist
- Eigenschaften: offener oder geschlossener Ring, Abstand zur Wand, *An Raum anpassen* (behält die Lichter der Abschnitte), eine Entitätenauswahl je Abschnitt mit seiner Länge
- Live-Modus: Ein Tipp auf einen Abschnitt öffnet ihn mit eigenem An/Aus, Helligkeit und Farbe, dazu Knöpfe für alle Abschnitte und Bedienung für den ganzen Ring; ein Doppelklick schaltet den ganzen Ring
- Im 2D-Plan lässt sich nur die Linie selbst anklicken, der Raum darin bleibt auswählbar
- Grundstücks-Import / -Export (JSON) behält den Ring (`pts`, `closed`, `segs`, `inset`)
- Die Demo hat einen LED-Ring mit zwei Lichtern im Schlafzimmer

## [3.2.0] - 2026-10-01
### Neu
- **Anwesenheit**: neues Gerät *Anwesenheit / Person* für `person.*`, `device_tracker.*` und Anwesenheits- / Bewegungssensoren (`binary_sensor.*`). Eine leuchtende Figur steht auf einem Bodenring, solange jemand da ist, und verschwindet im Live-Modus, wenn die Person weg ist; die Raum-Pille bekommt einen grünen Punkt, solange jemand im Raum ist. Entitäten dieser Bereiche werden automatisch als Anwesenheits-Geräte gesetzt
- Die Demo hat zwei Personen und einen Anwesenheitssensor im Büro

## [3.1.1] - 2026-10-01
### Verbessert
- Der Lichtfleck oben rechts im Hologramm-Hintergrund ist **normal aus**. Er lässt sich in ⚙ mit dem neuen Regler *Stärke des Leuchtens* weiter einschalten (neben *Leuchten im Hintergrund* für die Farbe)
- Neue, schärfere Bildschirmfotos, GIFs und Social Preview ohne das Leuchten in der Ecke

## [3.1.0] - 2026-10-01
### Neu
- **Mehrsprachige Oberfläche**: Deutsch, Englisch, **Französisch, Spanisch, Italienisch, Niederländisch und Polnisch**. In ⚙ → Sprache wählen; *Auto* folgt der Sprache des Browsers / von Home Assistant. Fehlende Texte fallen auf Englisch zurück
- Auch der Temperatur-/Feuchte-Schalter unten ist übersetzt
- Tests sorgen dafür, dass jede Sprache genau dieselben Texte und Platzhalter hat, so kann ein neuer Text nie vergessen werden

## [3.0.1] - 2026-10-01
### Verbessert
- Import-Anleitung neu gestaltet: Bildschirmfotos, Tabelle der Vorlagen, Tabelle der Fehler, Hinweiskästen; Import-Abschnitt mit Bildern in der README
- Import: Ein Vieleck, dessen Kanten sich kreuzen, wird jetzt als solches gemeldet (statt „zu klein“); ausgeschaltete Knöpfe sehen ausgeschaltet aus

## [3.0.0] - 2026-10-01
### Neu
- **Ein Grundstück per JSON importieren**: *Häuser → Grundriss importieren (JSON)* baut ein **neues Haus** aus einer Beschreibung von Grundstück, Räumen, Fenstern/Türen und Geräten. Die Wände werden aus den Raum-Vielecken abgeleitet (gemeinsame Kanten werden eine Innenwand, Außenwände sind dicker), Öffnungen rasten an der nächsten Wand ein, Etagen/Keller/Dach werden automatisch geordnet. Erst prüfen, importieren erst nach einer fehlerfreien Prüfung; Fehler nennen den genauen JSON-Pfad
- Beispielwohnung und Beispielhaus im Fenster, ein Datei-Lader und ein Knopf **KI-Prompt kopieren** (der Prompt enthält das ganze Format, alle Gerätearten und Vorlagen)
- **Grundstücksgrenze und Garten-Objekte** (Bäume, Rasen, Terrasse, Pool, Zaun) werden in der 3D-Ansicht und im 2D-Plan gezeichnet
- API: `POST /api/import[?dryRun=1&name=]`, `GET /api/export/property` (ein Haus im selben Format exportieren), `GET /api/import/schema`, `GET /api/import/examples/{flat|house}`; GeoJSON-Vielecke (lat/lon) werden automatisch in Meter umgerechnet
- Anleitung mit Format-Referenz, curl-Beispielen und Tipps für Prompts: `docs/IMPORT.md`

## [2.5.0] - 2026-10-01
### Neu
- **Fernseher mit eingebautem Hintergrundlicht**: Der stehende *TV* und der *Wand-TV* haben ein neues Feld *Hintergrundlicht (LED hinter dem TV)*. Eine Licht-Entität wählen, und hinter dem Bildschirm erscheint ein leuchtender Rahmen; er leuchtet in der Farbe der Entität (Effekte und Szenen gehen wie bei jedem Licht) und erhellt den Raum. Kein zusätzliches Gerät nötig
- Download-Knopf für die Demo oben in der README (immer der neueste Stand); der neue Workflow *Demo* baut sie neu, sobald sich die App ändert, und ersetzt sie im neuesten Release

## [2.4.1] - 2026-10-01
### Neu
- **Herunterladbare Demo**: `demo/floorplan3d-demo.html` liegt im Repository (von GitHub herunterladen, mit Doppelklick öffnen) und hängt an jedem Release. Sie zeigt jetzt die neuen Sachen: Nanoleaf-Layout, TV-Hintergrundlicht, einen unsichtbaren LED-Streifen, Effekte und Szenen

## [2.4.0] - 2026-09-30
### Neu
- **Dächer machen der Kamera Platz**: Ein Dach blendet sanft aus, wenn die Kamera nahe kommt (ab etwa 7 m, bei etwa 2,5 m größtenteils durchsichtig), und kommt beim Herauszoomen zurück
- *Unsichtbar im Live-Modus (Licht bleibt)* wird jetzt für jedes Lichtgerät angeboten (Deckenlampen, Strahler, Wandlampen, Streifen …), nicht nur für LED-Arten

## [2.3.1] - 2026-09-30
### Repariert
- Die Knöpfe *Normal / Temp. / Feuchte* gibt es wieder in jedem Design (sie zeigten sich nur im Hologramm-Design); in den festen Designs nimmt der Boden die Temperatur- / Feuchte-Farbe an

## [2.3.0] - 2026-09-30
### Neu
- **Unsichtbare Lichter**: Kästchen *Unsichtbar im Live-Modus (Licht bleibt)* für LED-Streifen, TV-Hintergrundlichter, Nanoleaf-Panels/-Layouts, Lichtkugeln und jedes Gerät mit Licht-Entität. Das Modell wird im Live-Modus nicht gezeichnet (und lässt sich dort nicht antippen), aber sein Licht scheint weiter in den Raum; im Bearbeiten-Modus bleibt es sichtbar, damit man es noch findet und verschieben kann

## [2.2.0] - 2026-09-30
### Neu
- **TV-Hintergrundlicht (LED)**: neues Gerät in der Kategorie Licht, ein leuchtender Rahmen für hinter einen Wand-TV (indirektes Licht / Ambilight). Auf den Fernseher setzen, mit der Licht-Entität der LED verbinden (Farbe, Helligkeit, Effekte gehen wie bei jedem Licht) und mit den Feldern Breite/Höhe an den Fernseher anpassen

## [2.1.1] - 2026-09-30
### Neu
- Raum-Feld: Jede Lichtzeile hat einen 🎨-Knopf, der Farbe, warm/kalt, Effekte (mit der Effektfarbe) und die Szenen des Lichts aufklappt, so muss man kein kleines Modell mehr in einer vollen 3D-Ansicht treffen

## [2.1.0] - 2026-09-30
### Neu
- **Effektfarben**: Home Assistant meldet von einem Lichteffekt nur den *Namen* (Nanoleaf-Szene, WLED, Hue …), nicht seine Farben, und die eigene Farbe des Lichts ist veraltet/weiß, solange ein Effekt läuft. Ein Licht mit aktivem Effekt zeigt jetzt die Farbe, die diesem Effekt zugeordnet ist (Farbauswahl neben der Effektliste im Live-Popup, für alle gespeichert), oder eine Farbe, die an einem Wort in seinem Namen erkannt wird (*lila, purple, rot, blue, gaming* …)

### Repariert
- Das Update-Fenster in Home Assistant zeigte einen veralteten Changelog (hängengeblieben bei 0.2.0): Das Add-on liefert jetzt das aktuelle `CHANGELOG.md` mit, und ein Test hält beide Kopien gleich

## [2.0.2] - 2026-09-30
### Repariert
- Nanoleaf-Layouts bleiben im Hologramm-Design fest (von der Seite nicht mehr durchsichtig)
- Ihr Raumlicht scheint jetzt von den echten Positionen der Panels, ein Stück von der Wand weg, statt von einem Punkt

## [2.0.1] - 2026-09-30
### Neu
- Nanoleaf-Layout-Editor: **kleines Dreieck** (halbe Größe); es rastet auch an jeder Hälfte der Kante eines großen Dreiecks ein

## [2.0.0] - 2026-09-30
### Neu
- **Nanoleaf-Layout-Editor**: Das neue Gerät *Nanoleaf Layout* öffnet einen Editor mit Einrast-Raster – Dreieck / Sechseck / Quadrat / Leiste wählen, zusammenklicken (Kanten rasten an ihren Nachbarn ein, die Drehung wird von selbst gefunden), Rechtsklick löscht, Rückgängig, mit `R` drehen
- Das ganze Layout ist **ein Objekt mit einer Entität**: Es bewegt, dreht, spiegelt, sperrt sich und hängt an der Wand wie ein einzelnes Gerät, und alle Panels zeigen zusammen die Farbe und Helligkeit der Entität
- Später über *Layout bearbeiten* im Seitenfeld bearbeiten

## [1.9.4] - 2026-09-30
### Repariert
- *An Wand ausrichten* (und das Setzen von Wandgegenständen) setzt den Gegenstand jetzt auf die **innere** Fläche der Wand, die Seite zu einem Raum hin, statt nach außen zu springen
## [1.9.3] - 2026-09-30
### Neu
- Einstellungs-Fenster: ein fester Kopf mit einem ✕-Knopf (schließt auch bei einem Klick daneben) statt nur `Esc`
### Repariert
- **Tablet-Zuordnungen (Benutzer → Raum / Ansicht) und andere Einstellungen konnten nach einem Update verloren gehen**: Ein Browser, der die Einstellungen nicht laden konnte, während das Add-on neu startete, oder ein alter offener Tab konnte Standardwerte über die echten Einstellungen speichern. Jetzt werden Einstellungen nur gespeichert, nachdem sie erfolgreich geladen wurden, ein veralteter Browser kann neuere Einstellungen nicht mehr überschreiben (die Seite lädt stattdessen neu), und der Server behält die letzten Fassungen der Einstellungen in `/data/backups` und stellt sie daraus wieder her, wenn die Datei kaputt ist

## [1.9.2] - 2026-09-30
### Neu
- **Lichtschein im dunklen und hellen Design**: Leuchtende Lampen färben den Boden jetzt mit einem sanften Lichtkegel und tönen die Wände des Raums, genau wie im Hologramm-Design
## [1.9.1] - 2026-09-30
### Verbessert
- README, Dokumentation und Anleitung zum Mitmachen: Hinweis, dass dies ein KI-unterstütztes Projekt ist (mit viel menschlicher Arbeit, Testen und Sorgfalt), dazu die neuesten Sachen

## [1.9.0] - 2026-09-30
### Verbessert
- **Objektliste nach Raum gruppiert**: Jeder Raum ist eine aufklappbare Gruppe mit dem Raum selbst, seinen Türen / Fenstern und seinen Möbeln; Übriges steht unter *Kein Raum*, Wände, Treppen und Blöcke darunter. Die Gruppe mit dem ausgewählten Ding öffnet sich von selbst
### Neu
- Suchfeld über der Objektliste (öffnet alle passenden Gruppen)

## [1.8.1] - 2026-09-30
### Verbessert
- Ganz überarbeitete README mit Überblick über die Funktionen und neuen Bildschirmfotos (3D, 2D, geteilte Ansicht, ganzes Haus, Bibliothek, Raum-Feld, Licht-Popup)
### Repariert
- Die Hausauswahl im Kopf war auch mit nur einem Haus sichtbar

## [1.8.0] - 2026-09-30
### Neu
- **Seitenfeld in der Breite verstellbar**: an seinem linken Rand ziehen, um es breiter zu machen (je Browser gemerkt)
- **Echte Maße**: Breite, Höhe und Tiefe eines Stücks werden in Metern eingegeben (z. B. Sideboard 0,90 m hoch) statt als Faktoren; *Höhe über Boden* ist das Feld für die Höhe
### Repariert
- Die Sperr-Kästchen in der Objektliste und im Geräte-Feld waren gestreckt und verrutscht

## [1.7.0] - 2026-09-30
### Neu
- **Wand-TV** (Flachbildschirm, der wie Bilder an der Wand einrastet; leuchtet, wenn sein Mediaplayer an ist)
### Repariert
- 3D und 2D stimmen jetzt überein: Alle 3D-Möbelmodelle sind auf ihre Grundfläche zentriert (das Ecksofa, das Klavier und der Monitor saßen in 3D bis zu 0,5 m neben der Stelle im 2D-Plan)

## [1.6.0] - 2026-09-30
### Neu
- Sperr-Kästchen in der Objektliste für jedes Ding; die Suche in der Bibliothek findet Dinge über Alltagsnamen (z. B. *Fernseher*)

## [1.5.0] - 2026-09-30
### Neu
- **Möbel je Achse strecken**: Breite, Höhe und Tiefe lassen sich unabhängig einstellen (Seitenfeld, *Streckung*), und im 2D-Plan hat das ausgewählte Stück zwei quadratische Griffe an seiner rechten und vorderen Kante, um es länger oder breiter zu ziehen (5-cm-Schritte), z. B. ein längeres Sideboard
- **Dinge sperren**: ein Kästchen vor jedem Namen in der Objektliste (Räume, Wände, Türen/Fenster, Möbel, Treppen, Blöcke) und im Geräte-Feld; ein gesperrtes Ding lässt sich weiter auswählen, aber nicht aus Versehen verschieben, in der Größe ändern oder löschen
- Die Suche in der Möbel-Bibliothek findet Dinge auch über Alltagsnamen (z. B. findet *Fernseher* den TV, *Couch* das Sofa)
### Verbessert
- **Wandanschlag überarbeitet**: Grundfläche und Wanddicke zählen jetzt, das Stück hält an der Wandfläche an und gleitet an ihr entlang, und schnelles Ziehen kann nicht mehr durch eine Wand springen. Wand-, Decken- und Außengegenstände sind ausgenommen; Türöffnungen lassen Dinge durch
- Ausgewählte Objekte, die nicht gezeichnet werden (z. B. von einem gewählten Raum versteckt oder außerhalb des Bildschirms), bleiben auswählbar und löschbar; neuer Knopf *In die Bildmitte holen* im Geräte-Feld
- **Backup exportieren/importieren** (#12): *Häuser & Backup* im Seitenfeld lädt eine JSON-Datei mit allen Häusern, Einstellungen, hochgeladenen Bildern und eigenen 3D-Modellen herunter und spielt sie wieder zurück. Vor dem Zurückspielen behält der Server eine Sicherheitskopie der aktuellen Pläne und Einstellungen (die letzten 5 in `/data/backups`). Dateien werden geprüft (Bild- und Modellformate, Namen, Größen), bevor etwas geschrieben wird

## [1.4.0] - 2026-09-30
### Neu
- **Mehrere Häuser**: ein Grundriss je Haus (z. B. das eigene und das der Eltern). Im Kopf erscheint eine Hausauswahl, Häuser werden im Seitenfeld angelegt, verdoppelt, umbenannt und gelöscht (*Häuser verwalten*). Kiosk-Tablets öffnen ein bestimmtes Haus mit `?house=<name>` in der Adresse. Bestehende Installationen behalten ihren Grundriss als erstes Haus
- **Einzelne Flügel mehrflügeliger Fenster**: Zwei- und dreiflügelige Fenster können je Flügel einen eigenen Kontaktsensor verbinden; jeder Flügel kippt für sich auf, und das Raum-Feld listet jeden Flügel auf

## [1.3.0] - 2026-09-30
### Neu
- **Möbel-Bibliothek** (#15): Die Geräte-Palette zeigt ein Vorschaubild jedes Stücks, hat ein Suchfeld und Kategorien (Wohnen, Küche, Bad, Schlafzimmer, Büro, Licht, Technik, Außen, Deko)
- **35 neue Stücke**: Ecksofa, TV-Möbel, Bücherregal, Kamin, Klavier, Pouf, Beistelltisch, Vorhang, Barhocker, Herd, Backofen, Spülmaschine, Spüle, Kücheninsel, Mikrowelle, Spiegel, Handtuchheizkörper, Doppelwaschbecken, Einzelbett, Nachttisch, Kommode, Babybett, Computertisch, Bürostuhl, Drucker, Pendelleuchte, Wandlampe, Deckenstrahler, Heizkörper, Warmwasserbereiter, Kamera, Lautsprecher, Saugroboter, Rauchmelder, Router
- **Arten von Türen und Fenstern**: Haustür, Glastür, Doppeltür, Schiebetür, Durchgang (ohne Blatt), ein- / zwei- / dreiflügeliges Fenster, Balkontür, kleines Badfenster, Festverglasung; die Art einer gesetzten Öffnung lässt sich im Seitenfeld ändern. Doppeltüren und Schiebetüren bewegen sich, wenn der Kontaktsensor offen meldet
- **Bilder an Wänden**: Gerät *Bild*: im Seitenfeld ein PNG/JPG/WebP hochladen, die Breite einstellen; Bilder, Spiegel, Paneele, Heizkörper und andere Wandgegenstände rasten beim Setzen flach an der nächsten Wand ein, und *An Wand ausrichten* tut das später

## [1.2.1] - 2026-09-30
### Verbessert
- Die Lichtsimulation (Hologramm-Design) ist wirklichkeitsnäher: LED-Streifen, Lichtkugeln und Nanoleaf-Panels erhellen nur ihre Umgebung (kurze Reichweite, geringe Stärke), eine Stehlampe weniger als eine Deckenlampe; gedimmte Lichter werden viel dunkler (bis 12 % statt 35 %); mehrere Lampen brennen den Boden nicht mehr weiß aus (sanfter Abfall). *Reichweite* und *Stärke* in den Einstellungen skalieren weiter alles

## [1.2.0] - 2026-09-30
### Neu
- **Gruppen**: Werkzeug *Gruppe* – mehrere Geräte anklicken (z. B. alle Nanoleaf-Panels eines Logos) und *Gruppe bilden* drücken. Eine Gruppe bewegt, dreht (Q/E oder das Feld *Drehung*, um ihre Mitte) und spiegelt sich (*Gruppe spiegeln*) als eine Form, so fällt die Form nie auseinander. Gruppen sind in 2D gestrichelt umrandet; *Aus Gruppe lösen* / *Gruppe auflösen* machen es rückgängig
- **Wandanschlag**: Geräte lassen sich nicht mehr aus Versehen durch eine Wand ziehen; sie halten an ihr an (offene Türen lassen sie durch). In den Einstellungen ausschaltbar (*Geräte stoppen an Wänden*)

## [1.1.0] - 2026-09-30
### Neu
- Geräte lassen sich um **alle Achsen** drehen: Neben *Drehung* (senkrechte Achse) gibt es *Kippen vor/zurück* und *Drehen in der Fläche / seitlich* (Rollen, bei einem Panel: in der Wandebene drehen), dazu **Spiegeln**, um eine Form zu spiegeln. Nanoleaf-Panels drehen sich jetzt um ihre Mitte statt um ihre Unterkante

## [1.0.0] - 2026-09-30
### Verbessert
- Erste stabile Versionsnummer. Keine Änderungen an den Funktionen gegenüber 0.10.2; der Sprung sorgt auch dafür, dass Home Assistant das Update anbietet (manche Installationen zeigten 0.10.x nicht)

## [0.10.2] - 2026-09-30
### Neu
- **Stromsparmodus für Tablets und Kiosk-Bildschirme** (Fire-Tablets …): Auflösung höchstens 1,25-fach, keine Kantenglättung, keine Schatten, 30 Bilder pro Sekunde, solange man bedient, und nur etwa 4, wenn nichts passiert (volle Geschwindigkeit bei Berührung, Zustandsänderungen und Bearbeiten); nichts wird gezeichnet, solange der Bildschirm oder Tab versteckt ist. Automatisch bei `?kiosk=1`, `?room=...` und Touchscreens; `?perf=high` / `?perf=low` überschreibt es. Am PC ändert sich nichts

## [0.10.1] - 2026-09-30
### Neu
- Live-Popup eines Lichts: **Szenen mit dieser Lampe** – alle Szenen von Home Assistant (`scene.*`), die dieses Licht enthalten, stehen als Knöpfe da und starten die ganze Szene (z. B. eine Szene *Gaming*, die mehrere LED-Streifen auf verschiedene Farben stellt). Das Raum-Feld bietet auch die Szenen an, die eines seiner Lichter enthalten, nicht nur die des Bereichs des Raums

## [0.10.0] - 2026-09-30
### Neu
- Nanoleaf-Panel-Formen als setzbare Geräte: **Dreieck, Sechseck, Quadrat und Linie** (aufrecht, an der Wand, mit Q/E drehen). Mehreren Panels dieselbe Licht-Entität geben, und sie leuchten zusammen; die Effekte/Szenen des Lichts werden wie bisher im Live-Popup angeboten (#16)

## [0.9.3] - 2026-09-30
### Repariert
- Release-Workflow: doppelter `push`-Auslöser zusammengeführt (die Datei wurde von GitHub abgelehnt)

## [0.9.2] - 2026-09-30
### Verbessert
- Der Workflow *Release* läuft jetzt von selbst, wenn sich die Version in `config.yaml` auf `main` ändert, so passen das Release-Abzeichen und die GitHub-Releases immer zur aktuellen Version (kein *Run workflow* von Hand nötig)

## [0.9.1] - 2026-09-30
### Repariert
- Garten-Objekte (Rasen, Baum, Busch, Pool, Terrasse, Weg, Zaun) behalten im Hologramm-Design ihre natürlichen Farben, statt blau zu werden
- Ansicht des ganzen Hauses: Ein Keller wird durchscheinend in einem Erdblock unter einer grünen Bodenfläche gezeichnet, so sieht er nicht mehr wie ein weiteres Stockwerk aus

## [0.9.0] - 2026-09-30
### Neu
- Etagen: **nach oben/unten verschieben** und **einen Keller** unter dem Erdgeschoss **einfügen** (Feld *Etage verwalten*); das Erdgeschoss behält die Höhe 0, Etagen bekommen eine Art (Etage / Keller / Dach) und lassen sich löschen
- **Dach** als Art einer Etage: Sattel-, Walm- oder Flachdach, erzeugt über der Grundfläche von allem darunter (Neigung, Überstand, Firstrichtung)
- **Außen- / Deko**-Objekte: Baum, Busch, Pool, Rasen, Terrasse, Weg, Zaun – gesetzt wie Geräte, auch außerhalb des Hauses (flache werden in 2D unter anderen Objekten gezeichnet)
- Ansicht **Ganzes Haus**: alle Etagen fest (kein Durchscheinen) plus das Grundstück mit Bodenraster; ein Klick auf eine Etage verlässt sie. Nur ansehen (in dieser Ansicht wird nichts bearbeitet)

## [0.8.3] - 2026-09-30
### Repariert
- Treppenöffnung: Die Etage darüber wird jetzt mit einer echten Vieleck-Differenz geschnitten (kleine mitgelieferte Bibliothek `polygon-clipping`, MIT). Vorher wurde die Öffnung nur geschnitten, wenn sie ganz in einem Raum lag, darum klappte es nicht über Wänden, Fluren und zwischen Räumen
### Neu
- Treppen: **Größe bearbeiten**: Längenfeld im Seitenfeld und zwei Griffe in 2D (Ende des Laufs = Stufentiefe/Länge, Seite des Laufs = Breite oder Radius der Wendeltreppe). Nach dem Setzen einer Treppe ist das Werkzeug *Auswählen* aktiv, so funktionieren die Griffe sofort
- Türen: **Aufschlag umkehren** – die Tür schlägt zur anderen Seite der Wand auf (2D-Bogen und 3D-Blatt), unabhängig von *Spiegeln* (Seite der Angeln)

## [0.8.2] - 2026-09-30
### Neu
- 2D-Editor: **Ein Doppelklick auf den Umriss eines Raums oder Blocks fügt dort eine Ecke hinzu** (so lässt sich ein Raum leicht umformen), ein Doppelklick auf eine Ecke entfernt sie wieder (ein Raum behält mindestens drei)

## [0.8.1] - 2026-09-30
### Verbessert
- Hintergrundbild: **die Größe durch Ziehen an den Eckgriffen ändern** (gleichmäßig um die gegenüberliegende Ecke), das Bild ziehen, um es zu verschieben. Beides ist gleich nach dem Laden eines Bildes aktiv und über den Knopf „Verschieben / Größe“

## [0.8.0] - 2026-09-30
### Neu
- **Platzhalter-Blöcke** für Etagen, die man nicht zeichnen will: Werkzeug *Block* (B), den Gebäudeumriss zeichnen, er steht als feste Masse (3D) / schraffierte Fläche (2D) für die Etage darunter. Auf der ersten Etage wird die Etage darunter automatisch angelegt (die Standard-Etage wird in „1. Stock“ umbenannt). Blöcke lassen sich nicht steuern und geben nur Orientierung
- **Treppen** (Werkzeug *Treppe*, T): gerade, L- und U-Treppen mit Podest, Wendeltreppen. Die Stufen werden aus der Geschosshöhe berechnet, in 3D als feste Stufen gezeigt und in 2D als Stufenlinien mit Richtungspfeil. Q/E dreht, das Seitenfeld bearbeitet Breite/Radius, Drehseite, Richtung und Position
- **Bodenöffnung**: Die Etage darüber (oder die eigene Etage bei Treppen, die „von unten kommen“) bekommt automatisch eine Öffnung über dem oberen Lauf, in 2D orange gestrichelt gezeigt
- **Vorlage Treppenhaus** (*Treppenhaus*): U-Treppe, vier Wände, ein Raum, eine flache Tür und, bei Treppen nach oben, dieselbe Hülle auf der nächsten Etage mit einem Klick
- Treppen und Blöcke erscheinen in der Objektliste, lassen sich in 2D ziehen, löschen und rückgängig machen
- Unit-Tests für die Treppengeometrie (`tests/stairs.test.mjs`, laufen in der CI) und 7 neue Browser-Prüfungen

## [0.7.2] - 2026-09-30
### Neu
- **Hintergrundbild / Bauplan zum Nachzeichnen** (Roadmap-Issue #18): Je Etage lässt sich ein Scan oder Foto des Grundrisses (PNG, JPG oder WebP, bis 8 MB) als Vorlage in den 2D-Editor laden. Feld „Hintergrundbild“ mit Deckkraft, Breite, Position und Drehung, **Maßstab setzen** (zwei Punkte mit bekanntem Abstand anklicken, die echte Länge eingeben) und **Verschieben** (das Bild ziehen). Die Vorlage ist nur im Editor sichtbar und wird mit dem Plan gespeichert
- Backend: `POST/GET/DELETE /api/backgrounds` (Schreiben nur für Bearbeiter, Bilder werden an ihrem Inhalt erkannt, SVG wird abgelehnt, zufällige Dateinamen)

## [0.7.1] - 2026-09-30
### Repariert
- Admin-Erkennung: Der Cache begann bei der monotonen Zeit 0, darum wurde die Prüfung in der ersten Minute nach einem Start des Rechners übersprungen (ließ auch den CI-Test auf frischen Runnern scheitern)

## [0.7.0] - 2026-09-30
### Neu
- Live-Modus: **Bedienung des ganzen Raums.** Unter der Bedienung eines Lichts oder einer Szene (und oben im Raum-Feld) gibt es „Ganzer Raum“: alle Lichter des Raums an/aus, Helligkeit, Farbe und warm-/kaltweiß für alle, dazu die **Szenen** des Raums als Knöpfe (Lichter und Szenen des Raums = darin gesetzt oder in seinem HA-Bereich)
- **Effekte** für Lichter, die eine `effect_list` melden (Nanoleaf, WLED, Hue …): Ausklappliste im Live-Popup, bei einem Raum die Effekte, die alle seine Lichter teilen. Die Liste erlaubter Dienste lässt `effect` nur für Lichter zu
- Einstellungen → „Benutzer & Tablets“: Der Benutzer wird aus den **Benutzern von Home Assistant** gewählt (neuer Endpunkt `/api/users`, nur Bearbeiter; Eintippen geht weiter), mit Raum und **Live-Ansicht** je Benutzer (nur 3D / nur 2D / 2D + 3D / umschaltbar)
### Verbessert
- Der Live-Modus zeigt normal **nur die 3D-Ansicht**; die Knöpfe 2D und 2D + 3D sind versteckt, außer der Benutzer hat in den Einstellungen mehr bekommen (`userViews`, geliefert über `/api/me`)

## [0.6.0] - 2026-09-30
### Verbessert
- **Berechtigungen:** Administratoren von Home Assistant bekommen jetzt immer den vollen Editor; alle anderen Benutzer bekommen nur die Live-Ansicht zum Ansehen (vorher ließ eine leere `editors`-Liste alle bearbeiten). `editors` erlaubt weiter zusätzliche Bearbeiter ohne Admin-Rechte. Die Administratoren werden aus Home Assistant gelesen (Websocket `config/auth/list`, eine Minute gemerkt); klappt das nicht, dürfen nur Benutzer in `editors` bearbeiten, und die Statuszeile sagt das
- Die Einstellung Wandhöhe gilt jetzt für alle Wände (vorher betraf sie nur neue Wände). Umbenannt in „Wandhöhe (alle Wände)“; einzelne Wandhöhen lassen sich weiter im Eigenschaften-Feld ändern

## [0.5.1] - 2026-09-30
### Neu
- Suchfeld über „Entitäten im Raum“ (Bearbeiten-Modus): filtert die Geräte, Öffnungen und ungesetzten Bereichs-Entitäten des Raums nach Name, Entitäts-ID oder Bereich

## [0.5.0] - 2026-09-30
### Neu
- Neue Geräte „Lichtkugel“ und „LED-Streifen“ (1 m LED-Streifen, auf die echte Länge skalieren) für LED-Streifen und Akzentlichter; mit jeder Licht-Entität verbindbar
- Leuchtende Geräteteile (alle Lichter, Kugeln, Streifen) nehmen in 3D die Farbe der Licht-Entität an

## [0.4.1] - 2026-09-30
### Verbessert
- Die Entitätenauswahl im Eigenschaften-Feld ist volle Breite mit einer großzügigen Ergebnisliste: Namen brechen um, statt abgeschnitten zu werden, die Entitäts-ID steht darunter, nach Bereich gruppiert, und die aktuelle Verbindung steht darüber

## [0.4.0] - 2026-09-29
### Neu
- Durchsuchbare Entitätenauswahl im Eigenschaften-Feld (Geräte und Tür-/Fenster-Kontaktsensoren): Suche nach Name, Entitäts-ID oder HA-Bereich (mehrere Wörter = UND), Enter weist den ersten Treffer zu

## [0.3.1] - 2026-09-29
### Repariert
- Dockerfile: Standard-Basis-Image für `BUILD_FROM`

## [0.3.0] - 2026-09-29
### Repariert
- Konfiguration des Add-ons: Standardwerte entfernt (`boot`, `ingress_port`, `startup`) und die veraltete Architektur `armv7`, so besteht das Add-on die Prüfung des Linters

### Neu
- 2D-Bauplan-Editor (neues `plan2d.js`): ein SVG-Plan von oben mit Raster, Wandlängen, Türaufschlägen, Fenstersymbolen, Raumflächen und Grundflächen der Möbel. Wände/Räume zeichnen, Türen/Fenster/Geräte setzen, alles verschieben (Eckgriffe für Wände und Räume, verbundene Wände und Raumecken folgen), radieren, verschieben und zoomen (Rad, Ziehen mit rechter/mittlerer Taste, Zwei-Finger-Zoom). Er bearbeitet denselben Plan wie die 3D-Ansicht; die neue geteilte Ansicht „2D + 3D“ frischt beide live auf. Geht auch im Live-Modus (Zustände gezeigt, zum Steuern antippen)
- Raum-Auswahl: Die Liste des Raums (alle Möbel, Geräte und Türen/Fenster darin) bleibt sichtbar; ein Klick auf einen Eintrag wählt ihn aus und sperrt ihn, so bewegt sich nur dieses Objekt. Esc/„Lösen“/nochmal anklicken geht zum Raum zurück
- Auswahl-Sperre: Ein Objekt aus der Seitenliste zu wählen, sperrt die Auswahl. Klicks und Ziehen in der 3D-Ansicht bewegen dann nur dieses Objekt (von überall); lösen mit dem Listeneintrag, dem Knopf „Lösen“ oder Esc
- Bearbeiten-Modus: Seitenliste aller Räume, Wände, Türen/Fenster und Geräte der Etage, um Objekte auszuwählen, die in 3D schwer zu treffen sind; Geräte haben jetzt Felder für die X/Z-Position
- Bearbeiten-Modus: Einen Raum auszuwählen, listet seine Entitäten auf (gesetzte Geräte mit ihrer zugewiesenen Entität und ihrem Live-Zustand, dazu ungesetzte Entitäten seines HA-Bereichs mit einem Knopf „+ platzieren“); ein ausgewähltes Gerät zeigt seine Entität und ihren Zustand
- Bereiche von Home Assistant: Ein Raum lässt sich mit einem HA-Bereich verbinden (Eigenschaften des Raums). Die Entitätenauswahl ist nach Bereich gruppiert, mit dem eigenen Bereich des Raums zuerst, die Suche findet auch Bereichsnamen, und das Raum-Feld listet zusätzlich Lichter/Abdeckungen/usw. des Bereichs auf, die nicht im Plan gesetzt sind (neuer Endpunkt `/api/areas`)
- Live-Modus: Ein Tipp auf ein Licht öffnet die Farb-Bedienung (8 Vorlagen, Farbauswahl, warm-/kaltweiß, Helligkeit); das Leuchten des Raums folgt der gewählten Farbe. Die Liste erlaubter Dienste lässt jetzt `rgb_color` und `color_temp_kelvin` nur für Lichter zu
- 17 neue Möbelarten: Stuhl, Sessel, Schreibtisch, Esstisch, Couchtisch, Kleiderschrank, Regal, Sideboard, Küchenzeile, Kühlschrank, Waschmaschine, Badewanne, Toilette, Waschbecken, Dusche, Teppich, Auto
- Berechtigungen: Die Add-on-Option `editors` begrenzt, wer bearbeiten darf; andere Benutzer bekommen eine Live-Ansicht nur zum Ansehen (im Backend erzwungen, HTTP 403); das Panel ist jetzt für alle Benutzer offen (`panel_admin: false`)
- Tablet je Raum: in den Einstellungen einem Raum einen Home-Assistant-Benutzer zuweisen; dieser Bildschirm startet nur mit dem Raum und einem Knopf, der zur ganzen Etage umschaltet (`?room=` geht auch)
- Etagen darunter werden mit allem gezeigt, nur abgedunkelt: beleuchtete Räume und Lampenschein, Raumnamen, Sensorwerte, Strom-Schilder, Zustände von Türen und Fenstern
- Etagen darunter scheinen durch die aktuelle Etage (durchsichtige Bodenplatte, blasse Wände und Geräte); Stärke in den Einstellungen einstellbar (*Etagen darunter sichtbar*); die Demo hat jetzt ein Obergeschoss
- Tür- und Fensterkontakte: einen Sensor (binary_sensor, cover oder lock) an jede Tür oder jedes Fenster binden; offene werden rot, Türen schwingen auf und Fenster kippen, eine rote Pille „N offen“ zeigt die Zahl, das Raum-Feld listet Türen und Fenster mit ihrem Zustand, im Live-Modus eine antippen für Einzelheiten
- Raum freistellen: Ein Tipp auf eine Raum-Pille (oder im Live-Modus auf den Raumboden) zeigt nur diesen Raum mit seinen Wänden und Geräten
- Licht breitet sich von der Position jeder Lampe aus und wird schwächer, in der (RGB-)Farbe und Helligkeit der Lampe, nur in ihrem eigenen Raum; farbiges Leuchten klettert die Wände hoch
- Raum-Feld (Entitäten je Raum) auch im Bearbeiten-Modus und durch Antippen eines Raums
- Einstellungen: Deckkraft der Wände, Reichweite/Stärke/Leuchthöhe der Lampen, normale Lichtfarbe, Hintergrundfarben, frei bearbeitbare Farbskalen für die Temperatur- und Feuchte-Ansichten
- Hologramm-Hintergrund: königsblauer Verlauf mit türkisem Leuchten in der Ecke, schwächeres Raster
- Wärme-Ansichten *Normal / Temp. / Feuchte* färben Räume nach Sensorwerten; Leistungssensoren (W) erscheinen als leuchtende orange Schilder
- Raum-Feld im Live-Modus: eine Raum-Pille antippen, um alle ihre Entitäten gruppiert zu sehen (Lichter, Abdeckungen, Medien, Schalter, Sensoren), mit Reglern für Helligkeit und Rollladen-Stellung
- Raumfläche (m²/ft²) in der 2D-Ansicht gezeigt
- Backend: `/api/service` nimmt `brightness_pct` (Lichter) und `position` (Abdeckungen, `set_cover_position`) an; `/api/entities` gibt Helligkeit und Stellung zurück
- Hologramm-Design (neuer Normalfall): durchscheinende blaue Wände mit Neonkanten, Drahtgitter-Geräte, türkise Fenster, orange Türen; aktive Geräte und Räume mit eingeschaltetem Licht leuchten orange (Design *Hologramm*, dunkel und hell bleiben verfügbar)
- Navigations-Pillen über der Szene: Etagen, Räume (antippen, um die Kamera darauf zu richten), *Auto* (Absenken) und *Wände hoch/niedrig*
- Git-Anleitung für Anfänger (`docs/GIT-EINSTIEG.md`)
- Absenken: Wände zur Kamera hin sinken automatisch ab, so sieht man in die Räume (Einstellung: *Wände zur Kamera hin absenken*)
- Demo in einer Datei (`demo/`): der echte Editor mit einer Beispielwohnung und simulierten Geräten, läuft mit Doppelklick

### Verbessert
- Steilere 3D-Kamera am Anfang, Raumnamen immer lesbar

### Repariert
- Der Statustext sitzt nicht mehr in der Werkzeugleiste und schiebt sie in eine zweite Zeile, was beim Zeichnen die Ansicht unter der Maus verschob
- Türen/Fenster: Die Trefferflächen passen jetzt zu ihrer echten Größe, und eine nicht ausgewählte Tür / ein Fenster wird beim ersten Klick nur ausgewählt (Ziehen beginnt bei einer schon ausgewählten), so verschieben verirrte Klicks sie nicht mehr
- Die Temperatur-/Feuchte-Ansicht geht auf jeder Etage und für jeden Raum: Sensoren werden über Einheit oder device_class erkannt (auch °F), Klima-Entitäten zählen mit ihren aktuellen Werten, und Sensoren im HA-Bereich des Raums zählen mit, auch wenn sie nicht gesetzt sind
- Türen und Fenster lassen sich wieder auswählen, verschieben und in der Größe ändern, auch während ihre Wand abgesenkt ist (ungeskalierte Trefferflächen mit Umriss); Trefferflächen von Türen/Fenstern gewinnen gegen Geräte dahinter
- Lampenlicht auf Etagen darunter bleibt durch mehrere Etagen darüber sichtbar (beleuchtete Bodenflächen sind deckender); die Demo hat eine dritte Etage
- Schilder und Werte werden in 4-facher Auflösung gezeichnet und bleiben beim Hineinzoomen scharf; ein kleinster Zoom-Abstand, damit die Kamera nicht in Objekte hineinfährt
- Raum freistellen kürzt lange Wände auf den Teil, der an den Raum grenzt, so bleiben keine Wände anderer Räume stehen
- Das Geräte-Popup überdeckt die Knöpfe Normal/Temp./Feuchte nicht mehr
- Lampen und andere Geräte lassen sich durch abgesenkte oder durchsichtige Wände antippen (Geräte gehen beim Antippen vor Wänden; im Live-Modus werden Wände übergangen)
- Kleine Geräte (Deckenlampen, Schalter) lassen sich dank einer unsichtbaren, gepolsterten Trefferfläche leichter auswählen und antippen

## [0.2.0] - 2026-09-29
### Neu
- Einstellungs-Fenster: Sprache (DE/EN), helles/dunkles Design, metrische/imperiale Einheiten, Rastergröße, Standard-Wandhöhe und -dicke, Schatten, Werte-Schilder, Verzögerung des automatischen Speicherns; auf dem Server in `/data/settings.json` gespeichert
- Türen und Fenster sind echte Wandöffnungen (Wände werden geschnitten, Rahmen und Blätter sind modelliert); an der Wand entlang ziehen, Schutz vor Überlappung, Breite/Höhe/Brüstung/Position bearbeitbar
- Eigene GLB-Modelle: hochladen, Modell-Bibliothek, Setzen wie eingebaute Geräte (automatisch auf 1 m skaliert, einstellbar)
- Live-Modus: ein Gerät antippen, um seinen Zustand zu sehen und es zu steuern (Lichter, Schalter, Ventilatoren, Abdeckungen, Schlösser, Szenen, Skripte); Sensor- und Klimawerte werden neben dem Gerät gezeigt
- Kiosk-Modus für Wandtablets über `?kiosk=1` (auch `?mode=live`)
- Knopf „Fit“, Backend-Tests (pytest) und Browser-End-to-End-Test

### Verbessert
- Dienstaufrufe sind auf eine Liste erlaubter Bereiche und Dienste beschränkt
- Frontend in Module aufgeteilt (`walls.js`, `models.js`, `i18n.js`)

### Repariert
- Hochgeladene Dateinamen mit Sonderzeichen werden richtig entschlüsselt

## [0.1.0] - 2026-09-29
### Neu
- Home-Assistant-Add-on mit Ingress
- Wände, Räume und Etagen zeichnen mit Einrast-Raster
- 3D- und 2D-Ansicht, 12 eingebaute Gerätemodelle
- Entitäten verbinden, Umschalten per Doppelklick, automatisches Speichern, Rückgängig
