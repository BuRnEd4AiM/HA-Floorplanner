# Antwort auf #786: Haus 65 cm über dem Rasen

Die Bilder in der Antwort auf [#786](https://github.com/BuRnEd4AiM/HA-Floorplanner/issues/786) (2026-11-22, Version 5.29.0). Die Frage: ein Reihenhaus, dessen Erdgeschoss 65 cm über der Straße liegt, der Garten hinten etwas tiefer. Das geht schon mit einem **Plateau** unter dem Haus (Höhe 0,65 m, dazu „＋ Außentreppe an die Haustür“) und für den Garten mit **„⛰ Gelände“**. Die Bilder sind auf Deutsch (er schreibt Deutsch) und zeigen ein nachgebautes Reihenhaus 6 × 10 m ohne Keller (sonst schneidet „Ganzes Haus“ die Erde vorne auf).

- `1-plateau-anlegen.jpg`: „Grundstück“ → „▲ Plateau unter das ganze Haus“ → „Anlegen“
- `2-hoehe-treppe.jpg`: „Höhe über dem Rasen“ 0,65 und „＋ Außentreppe an die Haustür“
- `3-vorher-nachher.jpg`: das Haus vorher und nachher
- `4-gelaende.jpg`: „⛰ Gelände“, vorne 0, hinten −0,30 m
- `5-garten.jpg`: von hinten, der Garten 30 cm tiefer

Lichtschächte gab es da noch nicht; gebaut in 5.31.0 (von selbst vor jedem Kellerfenster unter dem Boden).

Gemacht mit der Demo (`demo/floorplan3d-demo.html`) und Playwright:

    NODE_PATH=$(npm root -g) node docs/antworten/786/make_pictures.js <Ordner>

(das Skript macht PNG; die JPG mit Beschriftung entstanden danach mit Pillow).

## Zweite Antwort (2026-11-23, Version 5.32.0): `2/`

Seine Antwort mit Fotos (Eingang mit 3 Stufen und Geländer links, Vordach, Balkon hinten unter dem Dach, Bild 1 mit dem falschen Schnitt in „Ganzes Haus“). Gebaut in 5.32.0 (#794 für den Schnitt). Die Bilder zeigen sein Reihenhaus nachgebaut (Keller, EG, OG mit Balkon, Dachgeschoss, Dachstuhl; Grundstück so breit wie das Haus, vorne 65 cm tiefer):

- `1-waende-abgesenkt.jpg`, `2-waende-oben.jpg`: „Ansicht“ → „Auto“ aus, „Wände hoch“: die Vorderwand bleibt zu
- `3-gelaende-treppe.jpg`: „Grundstück“ → „⛰ Gelände“, Höhenpunkte, „＋ Außentreppe an die Haustür“
- `4-treppe-felder.jpg`: „Stufen“ 3, „Geländer“ links, „Edelstahl mit Stäben“
- `5-vordach-knopf.jpg`, `6-vordach-felder.jpg`, `7-eingang-3d.jpg`: „＋ Vordach über die Tür“ und das Ergebnis
- `8a`/`8b`/`8c`: der Balkon ohne und mit „Hausdach reicht darüber“
- `9a`/`9b`/`9c`: das Dach oben drauf und „Ausgebauter Dachstuhl“ mit Kniestock 1 m
- `10-ganzes-haus-seite.jpg`: „Ganzes Haus“ von der Seite, der Keller offen (#794)

    NODE_PATH=$(npm root -g) node docs/antworten/786/2/make_pictures.js <Ordner>

(PNG, danach mit Pillow als JPG, halbe Größe, Qualität 80).

## Dritte Antwort (2026-11-30, Version 5.37.6): `3/`

Marios Frage: er hat ein Vordach als weiteres Dach gebaut (Etage „Dachstuhl“ → „+ Vordach (Pultdach vor dem Haus)“), tiefer gesetzt und bekam es nicht mehr weg; ist das „Vordach“ unter „Gerät“ dasselbe? Das Löschen war ein Fehler (#824: Entf und „Löschen“ sagten „Gelöscht“, das Dach blieb), repariert in 5.37.6.

- `1-vordach-loeschen.jpg`: das angeklickte Vordach, rechts seine Karte in „Mehr Dächer“: (1) das „×“ (geht schon in 5.37.5), (2) „🗑 Dieses Dach löschen“ (neu in 5.37.6, dazu Entf)
- `2-zwei-vordaecher.jpg`: A das weitere Dach über die ganze Seite, B das Gerät „Vordach“ = „＋ Vordach über die Tür“

    NODE_PATH=$(npm root -g) node docs/antworten/786/3/make_pictures.js <Ordner>
    python3 docs/antworten/786/3/to_jpg.py <Ordner>

## Vierte Antwort (2026-11-30, Version 5.40.0): `4/`

Seine Antwort mit Bildern: das Vordach gelöscht und neu gesetzt, „Hausdach reicht darüber“ eingebaut; neu sein Bild 3: über dem
Dachgeschoss eine Betondecke (Speicher) nur auf der Seite ohne Treppenhaus, neben dem Treppenhaus je etwa 1 m, hinten offen. Ein Raum auf
der Etage „Dachstuhl“ gab diese Decke schon, ragte aber mit Kniestock durchs Dach; gebaut in 5.40.0 (abgeschnitten an den Schrägen),
Beispielbilder vorher in `docs/ideen-5.40`. Seine Bilder waren aus der Sitzung nicht zu laden: nach seiner Beschreibung nachgebaut.

- `1-speicher-zeichnen.jpg`: Etage „Dachstuhl“, Werkzeug „Raum“ (1), der Raum „Speicher“ nur dort, wo die Decke ist, die Zeile im Panel (2)
- `2-dach-bleibt-zu.jpg`: „Ganzes Haus“ von vorne: nichts ragt aus dem Dach
- `3-von-oben.jpg`: von oben, das Dach fürs Bild ausgeblendet: vorne die Decke, neben dem Treppenhaus je 1 m, hinten offen

    node docs/antworten/786/4/make_pictures.js <Ordner>     (PNG; die JPG danach mit Pillow, 1400 breit, Qualität 80)

## Fünfte Antwort (2026-12-01, Version 5.41.3): `5/`

Der Besitzer sah auf Marios Bildern (23.11. Bild 2, 30.11. Bilder 1 und 2; jetzt zu öffnen, siehe Stolperfallen in `docs/UEBERGABE.md`) das Plateau neben der Hauswand aufgeschnitten: der Lichtschacht saß unten vor der Mauer des 21-cm-Plateaus, oben ein Schlitz (#844). Dazu sein Hinweis: das Dach ist von der Seite nur ein Strich. Beides in 5.41.3. Die Bilder zeigen sein Reihenhaus nachgebaut (wie in `2/`, dazu das Plateau 0,65 m, hinten eine Terrasse, das Gelände nach hinten 30 cm tiefer), links die Demo von `main` vor der Reparatur, rechts mit ihr:

- `1-vorne.jpg`: die Lichtschächte vorne, vorher unten vor der Mauer, nachher oben, die Mauer geht um sie herum
- `2-hinten.jpg`: hinten an der Terrasse, vorher mit dem Schlitz im Plateau
- `3-dach.jpg`: das Dach von der Seite, nachher mit dem Rand

    NODE_PATH=$(npm root -g) node docs/antworten/786/5/make_pictures.js demo/floorplan3d-demo.html <Ordner> vorher
    NODE_PATH=$(npm root -g) node docs/antworten/786/5/make_pictures.js <neu gebaute Demo> <Ordner> nachher
    python3 docs/antworten/786/5/to_jpg.py <Ordner>

## Sechste Antwort (2026-12-01, Version 5.41.4): `6/`

Marios Antwort vom 01.12. mit dem Bild „Abstand KG zu EG“: der First lag nicht über der Mitte des Hauses, er hat das Dach von Hand verschoben, jetzt reicht es vorne über das Vordach (#848: „Hausdach reicht darüber“ machte das Dach um den Balkon breiter, der First rückte zum Balkon); von der Seite eine Lücke zwischen Keller und Erdgeschoss (#849: ohne „Aufeinander“ um die Höhe des Plateaus größer) und unten eine Steinmauer, die es bei ihm nicht gibt (der Rand des Plateaus aus der ersten Antwort; auf seinem Foto kein Plateau). Dazu seine Frage, wie er das Haus als Datei schickt. Die Bilder zeigen sein Reihenhaus nachgebaut (wie in `5/`, Balkon mit „Hausdach reicht darüber“, Kniestock 1 m), links die Demo vor der Reparatur, rechts mit ihr:

- `1-first.jpg`: genau von der Seite, die gelbe Linie ist die Mitte des Hauses: vorher der First zum Balkon gerückt, nachher in der Mitte
- `2-luecke.jpg`: „Ganzes Haus“ von der Seite, Etagen wie gebaut, Wände hoch (wie sein Bild): vorher die Lücke, nachher der Sockel in Fassadenfarbe
- `3-groesse.jpg`: Etage „Dachstuhl“, Dach angetippt: „Größe selbst festlegen“ (1)
- `4-gelaende.jpg`: sein Haus ohne Plateau, der Boden vorne 65 cm tiefer, „Aufeinander“: keine Steinmauer, die Wand geht bis unten durch
- `5-aufeinander.jpg`: unten „Ansicht“ (1) → „Aufeinander“ (2)

    NODE_PATH=$(npm root -g) node docs/antworten/786/6/make_pictures.js <Demo von main> <Ordner> vorher
    NODE_PATH=$(npm root -g) node docs/antworten/786/6/make_pictures.js <neu gebaute Demo> <Ordner> nachher
    python3 docs/antworten/786/6/to_jpg.py <Ordner>
