# Sarahs Fitness & Balance

Persönliche Web-App fürs iPhone (PWA): Studio-Training mit Fokus auf Po, Beine, Rücken und Haltung, automatische Steigerung, ruhige Einheiten (Yoga, Pilates, Mobility), Essen ohne Diät (laktosefrei, ohne Zitrus) mit Meal Prep für den Uni-Rhythmus und Einkaufsliste, 90/10-Genuss-Budget, geschätzter Zyklus trotz Hormonspirale, Gefühle-Tagebuch, Atemübungen und kleine Alltagsübungen.

Die Daten liegen nur auf dem iPhone (localStorage, Fotos in IndexedDB), nicht in diesem Repository. Sicherung über Profil → Sicherung.

## Aufs iPhone

1. In Safari `https://swoobii.github.io/fitness-mausi/` öffnen.
2. Teilen → „Zum Home-Bildschirm“.

## Bereiche

- **Heute:** Check-in (Schlaf, Energie, Stimmung, Körper), Training oder Erholung (auf Wunsch daheim), Meal Prep (So/Mi), Essen & Eiweiß, Abend-Moment (Tagebuch), Wiegetag. Darunter Zyklus, Wasser und die Woche.
- **Training** (Tabs Studio · Daheim · Ruhig · Verlauf): Sommer-Programm mit Po-Fokus in 4 Blöcken, 3 Studio-Einheiten im Wechsel, **zu jeder Übung eine leisten-sichere Alternative** (im Player oder in der Liste wählbar, ersetzt die Übung an diesem Tag, eigener Fortschritt), **3 Home-Workouts** mit Kettlebell 16 kg, Kurzhanteln bis 10 kg, Curlstange, Teraband, Liegestützgriffe, Matte und Stuhl (zählen als Krafteinheit und für die Po-Sätze), Satz-Eingabe, Pausentimer, gezeichnete Trainerin, Video-Link (YouTube-Suche), Plateau-Erkennung, leichte Variante; 5 ruhige Einheiten mit Timer.
- **Essen** (Aufbau wie in /fitness): Tageskarte, ein Eintragen-Blatt mit Suche über Gerichte und Zutaten (über 300 Gerichte und Beilagen, über 500 Zutaten, alles laktosefrei und ohne Zitrus), nach einem Hauptgericht passende Beilagen, Schnellwahl, „Gegessen“ nach Mahlzeiten, Darm-Plus (aufklappbar), Woche als Tabs: Wochenplan mit Meal Prep und Einkaufsliste, Rezepte, Genuss-Budget.
- **Balance** (Tabs Zyklus · Gefühle · Ruhe): Zyklus 2.0: Schätzung aus mehreren Zeichen (Neustarts, Schmierblutung, Temperatur, Schleim, Mittelschmerz, sensible Tage aus den Check-ins) mit Sicherheitsanzeige, Ausblick, Kalender, Tipps für heute (auch zu Beschwerden), Nachricht ans Umfeld, persönliches Zyklus-Profil und Temperaturkurve; Muster aus den Check-ins und Gefühle über 4 Wochen, Gefühle-Tagebuch, Welle reiten (starkes Gefühl, Heißhunger, Prüfungsstress), Werkzeuge mit Wissen, Sätzen und Hilfe, Schlaf mit Abendroutine, Atem- und Entspannungsübungen, Alltagsübungen.
- **Verlauf** (Tabs Überblick · Körper · Kraft): Überblick (Schlaf, Schritte, Wasser, Eiweiß, kcal, Energie, Stimmung), Gewicht (1× pro Woche), Maße, Fortschrittsfotos, Kraft, Wochen, Meilensteine.
- **Profil** (oben rechts): Farben, Ziele, Trainingstage, Intensität, besondere Zeiten (Prüfungen, Urlaub), Krank-Pause, Festtage, Sicherung.

Bewusst weggelassen: BMI, Serien, die reißen können, rote Warnungen.

## Layout

Aufbau und Bedienung wie `swoobii/fitness` (Stand 15.12.2026), mit eigenen hellen Pastellfarben. Farbrollen: `--acc-s` Akzent (Buttons, Ringe), `--acc` dunklere Akzentfarbe für Text, `--lav` Eiweiß, `--sky` Wasser, `--hot` Genuss.

## Anpassen

- `data.js`: Profil, Ziele, Übungen und Startgewichte, ruhige Einheiten, Rezepte und Lebensmittel, Zyklusphasen und Tipps, Prüfungs- und Urlaubszeiten, Festtage.
- `app.js`: Logik. `anim.js`: Strichfiguren-Animationen.
- Nach Änderungen `./bump.sh 2026-12-15.1` ausführen: setzt die neue Versionsnummer in `app.js`, `sw.js` und den Skript-URLs in `index.html`. So lädt das iPhone immer zueinander passende Dateien.

## Tests

`pip install playwright && playwright install chromium && python3 tests/sim.py` simuliert 14 Wochen Nutzung mit simulierter Uhr. Details in `TESTPLAN.md`.

Alle Kalorien- und Eiweißwerte sind Schätzungen. Zyklus-Hinweise sind eine Schätzung aus Sarahs Einträgen und ersetzen keine ärztliche Beratung. Das Tagebuch ersetzt keine Therapie.
