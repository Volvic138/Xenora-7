# Xenora‑7 · Der verlorene Planet

## Spiel starten

Öffne **Xenora-7 - Der verlorene Planet.html** im übergeordneten Ordner in einem aktuellen PC-Browser mit aktiviertem WebGL 2. Diese Datei enthält auch die Grafikbibliothek. Zum Spielen brauchst du weder Internet noch Node.js. Bei einem schwarzen Bildschirm prüfe die Hardwarebeschleunigung des Browsers.

**Speicherstand:** Das Spiel speichert im lokalen Browserspeicher ungefähr alle zwölf Spielsekunden und bei wichtigen Ereignissen. Nutze immer denselben Browser, dasselbe Profil und denselben Dateipfad. Verschieben, Umbenennen, privates Surfen und Löschen der Browserdaten können den Zugriff auf den Spielstand verhindern. Es gibt einen Spielstand; ein bestätigter Neustart ersetzt ihn, sobald die Steuerung freigegeben wird.

## Erste Expedition

1. Wähle „Neues Spiel“. Die Leertaste überspringt den Vorspann.
2. Drehe die Kamera, bis der gelbe Richtungspfeil nach oben zeigt, und gehe mit **W** vorwärts. Die Entfernung bezieht sich auf das nächste Ziel. Bei **E** in Reichweite schließt sich die Person an. Nach der elften Rettung kehrst du zum Feuer zurück und drückst **E**.
3. Sammle an den goldenen Punkten Material. **Q** dreht dich zum nächsten Fund. Die Crew sammelt nach ihrer Rettung ebenfalls Vorräte. Für ein Frequenzrätsel klicke die Werte in der angegebenen Reihenfolge an.
4. Baue mit **B** im Umkreis von 26 Metern um das Feuer. Vor der ersten langen Reise lohnen sich die Fahrzeuggarage und die Funkstation. **V** aktiviert den Rover; der Rückruf im Rucksack bringt dich zum Wrack zurück. Für eine Rast unterwegs brauchst du drei Holz und ein Metall für ein Außenlager.
5. Die Überlebensbalken zeigen verbleibende Reserven. Iss und trink rechtzeitig. Ein lila Ring markiert ein Feldarchiv, das Kristall und Gesundheit liefert. Wenn du im Feld stirbst, kehrst du mit halbem Holzvorrat ins Camp zurück.

## Tasten

| Taste | Funktion |
| --- | --- |
| WASD, Maus oder Pfeiltasten | Laufen und Kamera; klicken zum Einfangen, Esc zum Lösen des Mauszeigers |
| Linke Umschalttaste, Leertaste, C | Sprinten, Springen, Tauchen |
| E, F, Q | Interaktion, Tiere abwehren, Rohstoff orten |
| 1, 2, 3 | Essen, Trinken, unbehandeltes Wasser trinken |
| J, I, B, U, M | Logbuch, Rucksack, Bauen, Crew, Karte |
| R, V, Z | Rasten, Rover, Seilrutsche bei reparierter Winde |
| P | Pause, Speichern, Steuerung und Titelmenü |

Unter **J** wählst du einen Nebenauftrag oder wechselst zur Hauptgeschichte zurück. Unter **U** wechselt jeder Klick auf den Auftrag einer geretteten Person zwischen Automatik, Begleitung und Sammelaufträgen. Klettern an Steigungen und Schwimmen erfolgen automatisch, nach dem Bootsbau erscheint auf tiefem Wasser das Floß.

## Entwicklungsstand

Spielbarer Low-Poly-Prototyp in Three.js. Die 20 × 20 km große Welt wird prozedural in 64-m-Sektoren mit zwei Vegetationsdetailstufen erzeugt. Die zehn regionalen Schwerpunkte und die 40 Storyziele liegen überwiegend im mittleren Teil der Karte. Die äußeren Flächen sind dünn besiedelt. 150 Nebenaufträge verwenden 15 wiederkehrende Vorlagen. Die 300 Feldarchive sind zusätzliche Sammelziele.

Die Crew hat eigenständige Raumanzüge, deutsche Textdialoge und vereinfachte Arbeits- und Bewegungsabläufe. Die Tonspur wird synthetisch erzeugt. Keine aufgenommenen Stimmen. Die Umgebung nutzt vereinfachte Geometrie: Kollisionen mit Vegetation, Gebäuden und dem Wrack fehlen, die Kamera kann durch Objekte laufen. Die Kristallhöhle ist ein überdachter Gang. Große verzweigte Untergrundanlagen, detaillierte Ökosysteme, komplexe Handwerksketten und eine vollständige Simulation jedes Crewmitglieds stehen aus. Das Finale führt zur Reise nach Morgenrot aus dem vorhandenen Regiebuch.

## Entwicklung

`daten.js` enthält Personen, Regionen, Aufgaben und Baukosten. `welt.js` enthält die 3D-Szene und das Streaming. `spielquelle.js` steuert Spielablauf und Oberfläche. `index.html` ist die Entwicklungsversion. `npm ci` installiert die Werkzeuge, `npm run build` erzeugt `spiel.js` und über `packen.js` die eigenständige HTML-Datei. Die MIT-Lizenz von Three.js ist darin enthalten.

`npm test` nutzt Playwright mit Brave. Für andere Chromium-Browser den Pfad über `BROWSER_PATH` setzen. `FULL_INTRO=1` lässt den Vorspann durchlaufen. Der Test verwendet ein eigenes Browserprofil, simuliert Positionen und Vorräte für die Missionswechsel und ersetzt keinen mehrstündigen Spieldurchlauf. Er schreibt die beiden Vorschaubilder `titel.jpg` und `welt.jpg`.
