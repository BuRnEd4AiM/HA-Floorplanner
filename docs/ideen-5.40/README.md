# Beispielbilder: Marios Speicher, eine Decke nur über einem Teil des Dachgeschosses (#786, 2026-11-30)

Mario in [#786](https://github.com/BuRnEd4AiM/HA-Floorplanner/issues/786) (30.11., sein Bild 3): „es gibt noch eine Betondecke über dem
Dachgeschoß, aber nur auf der einen Seite, wo nicht das Treppenhaus sitzt … sodass der hintere Teil offen bleibt. Und zwar so, dass
rechts und links des Treppenhauses die Betondecke ca. 1 m hinausragt. Das weiß ich noch nicht, wie ich das einzeichnen soll.“
Der Besitzer: „Erst Beispielbilder“. Seine Bilder sind aus der Sitzung nicht zu laden; nachgebaut nach seiner Beschreibung, mit seinem
Reihenhaus wie in `docs/antworten/786/2` (6 × 11 m, Kniestock 1 m), dazu ein Treppenhaus hinten in der Mitte.

| Bild | Was man sieht |
|---|---|
| 1 HEUTE | Ein Raum „Speicher“ auf der Etage „Dachstuhl“ gibt schon eine Decke, aber auf der Höhe des Dachstuhls über das ganze gezeichnete Stück: vorne ragt sie wie ein Brett aus dem Dach. |
| 2 NEU | Dieselbe Decke an den Dachschrägen abgeschnitten: das Dach bleibt zu. |
| 3 NEU | Von oben, das Dach ausgeblendet: vorne die Betondecke, neben dem Treppenhaus je 1 m, hinten offen bis unters Dach. |
| 4 NEU | So zeichnet man es: auf „Dachstuhl“ mit „Raum“ nur dort, wo die Decke ist; der Raum sagt, dass er die Decke über dem Dachgeschoss ist. |

Bild 2 und 3 sind nachgestellt (der Raum schon von Hand an den Schrägen abgeschnitten); der Hinweis in Bild 4 ist nur fürs Foto.

    cd demo && npm ci && node build.mjs && cd ..
    node docs/ideen-5.40/make_pictures.cjs <ordner>
    python3 docs/ideen-5.40/to_jpg.py <ordner> docs/ideen-5.40
