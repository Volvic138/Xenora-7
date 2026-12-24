# Xenora-7 - Der verlorene Planet

Spielbare 3D-Open-World-Survival-Adventure (Staffel 1) auf Basis von Three.js. Alle Dateien sind eigenstaendig; beim Spielen wird kein Internetzugriff oder Node.js benoetigt.

![Weltansicht](screenshots/welt.jpg)

![Titelbild](screenshots/titel.jpg)

## Kurzbeschreibung

Xenora-7 - Der verlorene Planet ist ein procedurally generierter 3D-Open-World-Spiel mit Survival-Elementen: Hunger, Durst, Ausdauer, Gesundheit, Temperatur und Schlaf. Die Welt erstreckt sich ueber mindestens 20 x 20 km mit 10 verschiedenen Biomeen. Es gibt 12 benannte Crew-Mitglieder, 40 Hauptmissionen (10 Kapitel) und 150 Nebenauftraege. Bauen lassen sich 15 Gebaeude. 300 Feldarchive koennen gesichert werden. Das tamebare Raubtier Nox hat 4 Vertrauensstufen. Bewegung umfasst laufen, sprinten, springen, schwimmen, tauchen, Boote, Rover und Seilrutschen. Wetter und ein Tag-Nacht-Zyklus wirken auf die Umgebung. Der Spielstand (Vorrats, Crew, Bauten, Position) wird persistent im lokalen Browser gespeichert. Das Spiel verbindet sich mit Staffel 2 (OMEGA-9, Mara Voss, Kurs zum Morgenrot).

## Lauffaehige Version

- index.html - lauffaehige Version (Three.js und Spiellogik sind eingebettet).
- Xenora-7 - Der verlorene Planet.html - Kopie der lauffaehigen Version unter dem Originalnamen.

Beide Dateien koennen direkt im Browser geoeffnet werden (WebGL 2 wird vorausgesetzt). GitHub Pages stellt die Spieldatei zusaetzlich unter https://volvic138.github.io/Xenora-7/ bereit.

## Quellcode (Ordner Xenora)

- daten.js - Personen, Regionen, Story, Nebenauftraege, Bauten
- welt.js - prozedurale Welt, Sektoren, Instanzen
- spielquelle.js - Spiellogik, Oberflaechen, Sound-Einbindungen
- audio.js - eigene WebAudio-Sound-Engine (Musik, Wind, Regen, Donner, Schritte, Effekte)
- index.html, packen.js - Dev-Version und Pack-Build
- test.cjs - automatisierter Test (Playwright)
- README.md - Dokumentation

Build der Quellversion: 
pm install und 
pm run build im Ordner Xenora.

## Kurzsteuerung

Bewegen: W/A/S/D (auch Maus oder Pfeiltasten) - Sprinten: Shift - Springen: Leertaste - Tauchen: C - Interaktion: E - Tiere abwehren: F - Essen/Trinken/Wasser: 1/2/3 - Menues: J/I/B/U/M - Rasten: R - Rover: V - Seilrutsche: Z - Rohstoffe orten: Q - Ton umschalten: N - Panel: P

## Tests


ode test.cjs im Ordner Xenora (oder Xenora-7/Xenora) fuehrt automatisierte Tests aus (Start, Intro, Bewegung, Menues, Speichern, 11 Rettungen, 40 Missionwechsel, Nox, Abflug, Epilog). Voraussetzung sind Node.js und Playwright mit dem Browser (z. B. Brave, ueber BROWSER_PATH).

## Speicherung

Das Spiel speichert den Spielstand im lokalen Browser unter dem Schlussel xenora7-save-v1. Die Audioeinstellungen werden unter xenora7-audio-v1 gespeichert.

## Hinweise

- Benoetigt einen aktuellen Browser mit WebGL 2.
- Audio wird erst nach einer Benutzergeste aktiviert (Klick/Taste).
- Bei einem schwarzen Bildschirm pruefe die Hardwarebeschleunigung des Browsers.

## Inhalt

20 x 20 km Welt mit 10 Biome, 40 Story-Missionen, 150 Nebenauftraege, 15 Bauten, 300 Feldarchive, Hunger/Durst/Ausdauer/Gesundheit/Schlaf, Wetter und Tag-Nacht-Zyklus, persistente Spielstand (localStorage), tamebares Raubtier Nox (4 Vertrauensstufen), Boots, Rover und Seilrutschen. Verbindungen zur Staffel 2 (Morgenrot / OMEGA-9).

