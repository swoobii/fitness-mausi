# Testplan Sarahs Fitness & Balance

Automatisiert mit einer Browser-Simulation (Playwright, Chrome, iPhone-Größe 390 × 844, zusätzlich 320 × 640) und simulierter Uhr. Die Simulation spielt 14 Wochen ab Planstart (14.12.2026) Tag für Tag durch: Weihnachten, Krank-Woche, Urlaub, Prüfungsphase Februar.

## Ablauf pro simuliertem Tag

| Zeit | Aktion |
|---|---|
| 07:30 | Check-in (Schlaf, Energie, Stimmung, Körper, Schritte), manchmal „Leiste zwickt“; Frühstück (Do/Fr über den Prep-Knopf), Kaffee, Wasser |
| 12:40 | Mittag (Prep-Gericht oder Mensa/Bowl), kleine Alltagsübung |
| 18:30 | Studio über den Knopf auf „Heute“ (leicht oder normal, je nach Tag), alle Sätze eintragen, Abduktoren bewusst ohne Fortschritt; sonst ruhige Einheit mit Timer, Spaziergang im Urlaub, samstags Tanzen; manchmal „Heute nicht“ |
| 19:30 | Abendessen, manchmal Genuss |
| So 10:00 | Wochenplan: warm, kalt, Frühstück, 3 Abendessen → Einkaufsliste; Prep abhaken (So und Mi) |
| So 08:00 | Wiegen mit Komma |
| 21:15 | Tagebuch (Stimmung, Gefühle, Anlass, Text, gute Dinge), Tag abschließen, manchmal Atemübung und Entspannung |
| Mo 09:00 | Wochenrückblick prüfen und bestätigen |

Besondere Ereignisse: Woche 5 krank (Di–So), Urlaub 25.–31.1., Prüfungsphase Februar, Woche 9 mehrere schwere Tage (Stimmung 1, Energie 2).

## Invarianten (bei jedem Ansichtswechsel geprüft)

- Keine JavaScript-Fehler (pageerror, console.error)
- Kein Text „undefined“, „NaN“, „[object“, „Infinity“, kein „Bereich konnte nicht geladen werden“
- Keine leere Karte
- Kein horizontales Überlaufen (auch bei 320 px Breite, auch im Trainings-Player)

## Funktionsprüfungen

| # | Prüfung | Erwartung |
|---|---|---|
| 1 | Einführung | 5 Seiten, schließt danach |
| 2 | Zyklus einrichten | Tag 1 gesetzt, Zyklustag stimmt |
| 3 | Leiste zwickt im Check-in | Hinweis bei Beinpresse, Goblet Squat, Step-ups |
| 4 | Leichte Variante | ein Satz weniger je Übung |
| 5 | Hip Thrust über 14 Wochen | Gewicht steigt (doppelte Progression) |
| 6 | Abduktoren ohne Fortschritt | Plateau nach 3 Einheiten, Hinweis in der Übersicht (auch wenn leichte und normale Einheiten abwechseln) |
| 7 | „Heute nicht“ | Tag wird Erholung, Einheit rutscht weiter |
| 8 | Krank ≥ 5 Tage | nächste Einheit mit 90 % |
| 9 | Urlaub | Plan pausiert |
| 10 | Prüfungsphase | höchstens 2 Studio-Einheiten pro Woche, danach wieder 3 |
| 11 | Wochenplan | Einkaufsliste mit ≥ 12 Posten |
| 12 | Gewicht und Maße mit Komma | korrekt als Zahl gespeichert |
| 13 | Wochenrückblick montags | erscheint, „gelesen“ blendet aus |
| 14 | Schwerer Tagebuch-Eintrag | Angebot für Atmen/Erdung |
| 15 | Mehrere schwere Tage | Hilfe-Hinweis (TelefonSeelsorge), Modus „locker“ |
| 16 | Zyklusmuster | erscheint nach ≥ 10 Check-ins |
| 17 | „Heute ist Tag 1“ | neuer Zyklus, Länge aus den Markierungen (21–40 Tage) |
| 18 | Foto | wird in IndexedDB gespeichert und angezeigt |
| 19 | Menge „1,5“ | Eintrag 1,5 × |
| 20 | Eiweiß-Lücke ab 16 Uhr | Vorschläge erscheinen, „Eintragen“ trägt die Kombi ein |
| 21 | App über Mitternacht offen | Essen landet am neuen Tag |
| 22 | Farben | Akzent übernommen, dunkler Hintergrund wird aufgehellt, bleibt nach Neustart |
| 23 | Kalorien ausblenden | keine kcal mehr in der Essensliste |
| 24 | Sicherung | Export → Daten löschen → Import stellt alles wieder her; kaputter Text wird abgelehnt; Datei-Export gültig |
| 25 | Technik-Animation | läuft im Übungsblatt |
| 26 | Atemübung | Phasen laufen |
| 27 | Meilensteine | mindestens 6 erreicht |

## Manuell auf dem iPhone (nicht automatisierbar)

- Zum Home-Bildschirm hinzufügen, offline öffnen
- Update-Banner nach neuer Version, Daten bleiben erhalten
- Pausentimer und Atemübung: Ton/Vibration (iOS spielt Töne nur bei aktivem Bildschirm)
- Foto aus Kamera/Mediathek, Sicherung über das Teilen-Menü (iCloud Drive)

## Schlichter, Essen wie /fitness, Alternativen, Home-Workouts (23.12.2026, Version 2026-12-23.1)
Ergebnis: sim.py 387 bestanden / 0 fehlgeschlagen / 0 JS-Fehler · zyklus.py 31 / 0 / 0.
- Essen: Eintragen-Blatt (Gerichte/Zutaten, Suche, Kategorien, Ablage mit Mengen), Beilagen-Vorschlag nach Hauptgericht, Schnellwahl, Woche als Tabs.
- Gerichte-Katalog ohne Laktose und Zitrus (Prüfung über Namen und Bestandteile), mehr als 200 Gerichte.
- Kalorien ausgeblendet gilt auch im Eintragen-Blatt und in der Schnellwahl.
- Jede Studio-Übung hat eine Alternative mit Anleitung; keine Ausfallschritte, Sprünge, Adduktoren, kein breiter Stand (auch Home).
- Alternative in der Liste für heute wählen → Liste und Player zeigen sie; im Player zurück zum Original tauschbar.
- Home-Workout starten, alle Sätze, speichern → Typ „home“, zählt als Kraft, Po-Sätze der Woche steigen.
- Tabs in Training, Balance, Verlauf: Invarianten werden für jeden Tab geprüft.

## Trainerin & Videos (22.12.2026, Version 2026-12-22.3)

Animationen neu gezeichnet: Trainerin mit Körperform (Brust, Taille, Po), Sport-BH, Leggings, Sneakern, Pferdeschwanz, Schatten, richtigen Geräten (Kurzhanteln, Bank, Seilzug) und leuchtenden Muskeln, die gerade arbeiten, mit Anzeige „arbeitet: …“ und Wiederholungszähler. Echte Menschen: keine fremden Fotos/Videos im öffentlichen Repo (nicht lizenzfrei); stattdessen je Übung ein Link „Video mit echter Trainerin ansehen“ (YouTube-Suche).

Neue Prüfungen: Trainerin mit Kleidung, Schatten und Muskeln; Anzeige „arbeitet“; Video-Knopf mit YouTube-Suche; Technik-Animation zeichnet Flächen.

Gesamtsimulation: **374 bestanden, 0 fehlgeschlagen, 0 JavaScript-Fehler.** Zyklus-Test: **31 bestanden, 0 fehlgeschlagen.**

## Sommer-Programm (22.12.2026, Version 2026-12-22.2)

Neuer Trainingsplan „Knackarsch bis zum Sommer“ mit 4 Blöcken (Fundament W1–6, Kraft W7–14, Formen W15–23, Feinschliff W24–28, danach Halten). Neue Prüfungen in `tests/sim.py`:

| Prüfung | Erwartung |
|---|---|
| Leichte Variante | je Übung ein Satz weniger als im aktuellen Block (Übungen mit 1–2 Sätzen bleiben) |
| Block 1 | ohne Arm-Supersatz und B-Stance |
| Ab Block 2 | Bizeps & Trizeps in „Oberkörper & Haltung“; Hip Thrust 4 × 6–10 |
| Blockwechsel | Hip Thrust kennt Block 2, Gewicht und Bereich angepasst |
| Sommer-Karte | aktueller Block, Po-Sätze und Oberkörper-Sätze der Woche |
| Normale Woche in Block 2 | 12–28 Po-Sätze (gewichtet), mindestens 10 Sätze Oberkörper/Rumpf |
| Umstellung eines gespeicherten alten Plans | neue Einheiten, eigene Übungen und Fortschritt bleiben, Hinweis „Neu: dein Sommer-Programm“, verschwindet nach „Okay“ |

Gesamtsimulation (14 Wochen): **372 bestanden, 0 fehlgeschlagen, 0 JavaScript-Fehler.** Zyklus-Test: **31 bestanden, 0 fehlgeschlagen.**

## Zyklus 2.0 (22.12.2026, Version 2026-12-22.1)

Eigener Test `tests/zyklus.py` mit erzeugten Zyklen (ca. 1 Minute):

| # | Prüfung | Erwartung |
|---|---|---|
| 1 | Einrichtung ohne Daten | drei Einstiege (Schmierblutung, sensible Tage, heute), Datum passend vorgeschlagen |
| 2 | Drei markierte Zyklen (29, 29, 27 Tage) | Länge 28, Spanne 27–29 |
| 3 | Sensible Tage vor jedem Neustart | persönlich gelernt (5 Tage), Phase „Sensible Tage“ beginnt 5 Tage vor dem nächsten Neustart |
| 4 | Ausblick | Phasen in richtiger Reihenfolge mit Datum |
| 5 | Temperatur steigt ab Tag 15 | Eisprung Tag 14 (3-über-6-Regel), Zykluslänge 14 + 13 = 27, „gute Schätzung“, Kurve mit Hilfslinie |
| 6 | Klarer Schleim an Tag 12–13 | Eisprung am Höhepunkt (Tag 13) |
| 7 | Schmierblutung ab Tag 28 | Vorschlag „Neustart?“ ab dem ersten Tag, auch auf „Heute“; Annehmen setzt Tag 1 |
| 8 | Kalender-Eintrag | Blutung, Schleim, Temperatur mit Komma gespeichert |
| 9 | Check-in mit Zyklus-Zeichen | Lust und Temperatur gespeichert |
| 10 | Kein Neustart markiert, Zyklus länger als sonst | Phasen laufen vorhergesagt weiter, Nachfrage; „Nein“ blendet sie für heute aus |
| 11 | Umfeld informieren | Text passend zur Phase |
| 12 | Darstellung | keine kaputten Texte, Kalender passt auf 320 px |

**Ergebnis: 31 bestanden, 0 fehlgeschlagen, 0 JavaScript-Fehler.** Gesamtsimulation (14 Wochen): **325 bestanden, 0 fehlgeschlagen, 0 JavaScript-Fehler.**

## Ergebnis (19.12.2026, Version 2026-12-19.1)

Übernommen aus `swoobii/fitness` (Stand 19.12.): Trainings-kcal und Wasser +0,5 l zählen erst nach gespeichertem Training (vorher Vorschau), Studio-kcal nach Dauer, kein Plateau-Zähler nach Krankheit (90 %-Einheit), „Tage im Rahmen“ im Wochenrückblick, schwebender Knopf „Training läuft“ auf jedem Tab statt doppeltem Hinweis, Figuren mit Körper und Kleidung, Darm-Plus (automatisch, laktosefrei), Baukasten (541 Zutaten, laktosefrei, ohne Zitrus), Welle reiten (Gefühl, Heißhunger, Prüfungsstress), Werkzeuge, Wissen, Sätze, Hilfe, Schlaf mit Abendroutine und Koffein-Hinweis, Gefühle über 4 Wochen.

Neue Prüfungen: kcal/Wasser vor und nach dem Speichern, schwebender Knopf auf anderem Tab und Rückkehr in den Player, Darm-Plus 3/3 aus Rezept-Zutaten, Baukasten-Eintrag mit Zutaten, Baukasten ohne Laktose/Zitrus, spätes Koffein, Welle (Timer, Kurve, Speichern 8 → 2), Figur mit Kleidung, nach Krankheit kein Plateau-Zähler.

14 Wochen simuliert: **325 Prüfungen bestanden, 0 fehlgeschlagen, 0 JavaScript-Fehler.**

## Ergebnis (15.12.2026, Version 2026-12-15.1, neues Layout)

Layout aus `swoobii/fitness` übernommen (Schrift, Header mit Info-Pills, Tagesringe Bewegung/Eiweiß/Wasser, Essen mit großer Eiweißzahl, Kacheln und Mahlzeiten, Player mit Fokus auf die aktuelle Übung, Sheets mit ✕ und Wischen, Pausenleiste mit Ring). Farben bleiben Sarahs Pastelltöne, kein Dunkelmodus.

14 Wochen simuliert: **305 Prüfungen bestanden, 0 fehlgeschlagen, 0 JavaScript-Fehler** (nach Anpassung der Farbprüfung an die neue Variable `--acc-s`). Neu geprüft: Der Player zeigt bei jeder Übung genau eine große aktuelle Übung.

## Ergebnis (14.12.2026, Version 2026-12-14.2)

14 Wochen simuliert: 33 Studio-Einheiten (9 davon leicht), 8 ruhige Einheiten, 343 Essenseinträge, 98 Check-ins, 44 Tagebucheinträge.

**109 Prüfungen bestanden, 0 fehlgeschlagen, 0 JavaScript-Fehler.**

Durch die Tests gefunden und behoben:
- Plateau wurde nie erkannt, wenn leichte (2 Sätze) und normale Einheiten (3 Sätze) abwechselten: Fortschritt wird jetzt je Satz verglichen.
- Zu viele leichte Einheiten (ca. 60 %): Prüfungszeit und „ruhige Phase“ (mit Spirale ohne Blutung) machen das Training nicht mehr automatisch leicht, sondern „mittel“. Leicht bleibt es an sensiblen Tagen, bei wenig Energie oder Erkältung.
- Eiweiß-Lücke erschien auch, wenn noch gar nichts eingetragen war.
- Lange Zahlenzeilen konnten bei 320 px minimal überlaufen.
