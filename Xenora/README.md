# Xenora-7 - Der verlorene Planet

Spielbare 3D-Open-World-Survival-Adventure (Staffel 1) auf Basis von Three.js. Alle Dateien sind eigenstaendig; beim Spielen wird kein Internetzugriff oder Node.js benoetigt.

## Lauffaehige Version

- `index.html` - lauffaehige Version (Three.js und Spiellogik sind eingebettet).
- `Xenora-7 - Der verlorene Planet.html` - Kopie der lauffaehigen Version unter dem Originalnamen.

Beide Dateien koennen direkt im Browser geoeffnet werden. GitHub Pages stellt die Spieldatei zusaetzlich unter https://volvic138.github.io/Xenora-7/ bereit.

## Quellcode (Ordner Xenora)

- daten.js - Personen, Regionen, Story, Nebenauftraege, Bauten
- welt.js - prozedurale Welt, Sektoren, Instanzen
- spielquelle.js - Spiellogik, Oberflaechen, Sound-Einbindungen
- audio.js - eigene WebAudio-Sound-Engine (Musik, Wind, Regen, Donner, Schritte, Effekte)
- index.html, packen.js - Dev-Version und Pack-Build
- test.cjs - automatisierter Test (Playwright)
- README.md - Dokumentation

Build der Quellversion: `npm install` und `npm run build` im Ordner Xenora.

## Kurzsteuerung

Bewegen: W/A/S/D (auch Maus oder Pfeiltasten) - Sprinten: Shift - Springen: Leertaste - Tauchen: C - Interaktion: E - Tiere abwehren: F - Essen/Trinken/Wasser: 1/2/3 - Menues: J/I/B/U/M - Rasten: R - Rover: V - Seilrutsche: Z - Rohstoffe orten: Q - Ton umschalten: N - Panel: P

## Inhalt

20 x 20 km Welt mit 10 Biome, 40 Story-Missionen, 150 Nebenauftraege, 15 Bauten, 300 Feldarchive, Hunger/Durst/Ausdauer/Gesundheit/Schlaf, Wetter und Tag-Nacht-Zyklus, persistente Spielstand (localStorage), tamebares Raubtier Nox (4 Vertrauensstufen), Boots, Rover und Seilrutschen. Verbindungen zur Staffel 2 (Morgenrot / OMEGA-9).
