# Sarahs Fitness & Balance

Persönliche Web-App fürs iPhone (PWA): Studio-Training mit Fokus auf Po, Beine, Rücken und Haltung, automatische Steigerung, ruhige Einheiten (Yoga, Pilates, Mobility), Essen ohne Diät (laktosefrei, ohne Zitrus) mit Meal Prep für den Uni-Rhythmus und Einkaufsliste, 90/10-Genuss-Budget, geschätzter Zyklus trotz Hormonspirale, Gefühle-Tagebuch, Atemübungen und kleine Alltagsübungen.

Die Daten liegen nur auf dem iPhone (localStorage, Fotos in IndexedDB), nicht in diesem Repository. Sicherung über Profil → Sicherung.

## Aufs iPhone

1. In Safari `https://swoobii.github.io/fitness-mausi/` öffnen.
2. Teilen → „Zum Home-Bildschirm“.

## Bereiche

- **Heute:** Check-in (Schlaf, Energie, Stimmung, Körper), Training oder Erholung, Meal Prep (So/Mi), Essen & Eiweiß, Abend-Moment (Tagebuch), Wiegetag. Dazu Zyklus-Tipp, Wasser, kleine Bewegung, Woche, Atempause.
- **Training:** Sommer-Programm mit Po-Fokus in 4 Blöcken bis zum Sommer-Ziel (Profil), 3 Studio-Einheiten im Wechsel (Po-Kraft, Oberkörper & Haltung mit Po-Pump, Po-Volumen & Beine), Sommer-Karte mit Po- und Oberkörper-Sätzen pro Woche, Satz-Eingabe, Pausentimer, gezeichnete Trainerin mit arbeitenden Muskeln, Link zu Videos mit echten Trainerinnen (YouTube-Suche), Plateau-Erkennung, leichte Variante; 5 ruhige Einheiten mit Timer; Tanzen, Spaziergänge, Kurse eintragen.
- **Essen:** Antippen mit Eiweiß/kcal-Schätzung, Baukasten (über 500 Zutaten, laktosefrei, ohne Zitrus), Darm-Plus (Ballaststoffe, Bunt, Fermentiert, automatisch erkannt), Wochenplan mit Meal Prep (So warm für Di/Mi, Mi kalt + Frühstück für Do/Fr), Einkaufsliste, Rezepte, Eiweiß-Lücke am Abend, Genuss-Budget.
- **Balance:** Zyklus 2.0: Schätzung aus mehreren Zeichen (Neustarts, Schmierblutung, Temperatur, Schleim, Mittelschmerz, sensible Tage aus den Check-ins) mit Sicherheitsanzeige, Ausblick, Kalender, Tipps für heute (auch zu Beschwerden), Nachricht ans Umfeld, persönliches Zyklus-Profil und Temperaturkurve; Muster aus den Check-ins und Gefühle über 4 Wochen, Gefühle-Tagebuch, Welle reiten (starkes Gefühl, Heißhunger, Prüfungsstress), Werkzeuge mit Wissen, Sätzen und Hilfe, Schlaf mit Abendroutine, Atem- und Entspannungsübungen, Alltagsübungen.
- **Verlauf:** Überblick (Schlaf, Schritte, Wasser, Eiweiß, kcal, Energie, Stimmung), Gewicht (1× pro Woche), Maße, Fortschrittsfotos, Kraft, Wochen, Meilensteine.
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
