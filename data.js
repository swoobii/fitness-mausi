/* Sarahs persönliche Daten und Pläne. Alles hier darf geändert werden; die App liest es beim Start.
   Grundsätze aus dem Interview: gesünder essen ohne Diät, straffer werden, Rücken & Haltung, verlässliche Routine.
   Laktosefrei, keine Zitrusfrüchte, keine roten Warnungen, keine Serien, die reißen können. */
window.FIT = {};

FIT.PROFILE = {
  name: 'Sarah', age: 30, height: 162, startWeight: 57, sex: 'f',
  start: '2026-12-14',   // Montag, Woche 1
  weighDay: 6            // 0=Mo … 6=So: einmal pro Woche wiegen
};

/* Kalorien: Mifflin-St-Jeor (Frau): 10·57 + 6,25·162 − 5·30 − 161 ≈ 1.270 kcal Grundumsatz.
   Uni + Arbeit, teils sitzend, teils unterwegs ≈ Faktor 1,4 → ≈ 1.800 kcal an Tagen ohne Training.
   Kein Defizit: Ziel ist Straffen und Muskelaufbau bei gleichem Gewicht (Rekomposition). */
FIT.TARGETS = {
  kcalRest: 1800,
  protein: 90,          // g pro Tag ≈ 1,6 g pro kg
  water: 2000,          // ml, an Trainingstagen +500
  genuss: 0.10,         // 90/10, im Profil auf 15 oder 20 % stellbar
  bonus: { gym: 250, calm: 3, dance: 6, walk: 4, other: 5 } // Studio pauschal, sonst kcal pro Minute
};

/* Standard-Trainingstage (abends, Uhrzeit wechselt). Im Profil änderbar.
   Fällt ein Termin aus, rutscht die Einheit einfach weiter. Nichts gilt als verpasst. */
FIT.TRAIN_DAYS = [0, 2, 5]; // Mo, Mi, Sa

/* Wochenrhythmus Essen (aus dem Interview) */
FIT.WEEK_FOOD = [
  { d: 0, mi: 'home', t: 'Lerntag zuhause: Mittag frisch kochen' },
  { d: 1, mi: 'warm', t: 'Warmes Mittagessen aus dem Meal Prep' },
  { d: 2, mi: 'warm', t: 'Warmes Mittagessen aus dem Meal Prep · abends Prep für Do/Fr' },
  { d: 3, mi: 'kalt', fr: 1, t: 'Frühstück + kaltes Mittagessen zum Mitnehmen' },
  { d: 4, mi: 'kalt', fr: 1, t: 'Frühstück + kaltes Mittagessen zum Mitnehmen' },
  { d: 5, mi: 'frei', t: 'Wochenende: entspannt essen' },
  { d: 6, mi: 'frei', t: 'Sonntag: Prep für Di/Mi' }
];

/* Besondere Zeiten. Im Profil änderbar. */
FIT.PERIODS = [
  { t: 'pruef', n: 'Prüfungsphase Winter', from: '2027-02-01', to: '2027-02-28' },
  { t: 'pruef', n: 'Prüfungsphase Frühsommer', from: '2027-06-14', to: '2027-07-18' },
  { t: 'urlaub', n: 'Urlaub Spätsommer', from: '2027-08-16', to: '2027-09-05' }
];

/* Übungen im Studio. kind: w = mit Gewicht, bw = Wiederholungen, t = Sekunden.
   lo–hi = Wiederholungsbereich. Doppelte Progression: erst in ALLEN Sätzen hi schaffen, dann Gewicht + inc.
   w = Startvorschlag; in der ersten Einheit übernimmt die App, was Sarah wirklich nimmt.
   lg = Hinweis, falls die Leiste zwickt. Keine Adduktoren-Maschine, keine weiten Ausfallschritte, kein Springen. */
FIT.SESSIONS = {
  a: {
    name: 'Po & Beine', sub: 'Po · Beine · Rumpf', color: '#3fb8af', ico: '🦵',
    warm: ['5 Min. Crosstrainer oder Laufband zügig gehen', '10 × Hüftbrücke am Boden', '8 × Katze-Kuh'],
    ex: [
      { id: 'hipthrust', n: 'Hip Thrust (Maschine oder Langhantel mit Polster)', s: 3, lo: 8, hi: 12, w: 30, inc: 5, rest: 90, kind: 'w', main: 1 },
      { id: 'legpress', n: 'Beinpresse, Füße hüftbreit', s: 3, lo: 10, hi: 12, w: 50, inc: 5, rest: 90, kind: 'w', main: 1, lg: 'Leiste: nur bis Knie ca. 90°, Gewicht 20 % leichter, beim Drücken ausatmen.' },
      { id: 'rdl', n: 'Rumänisches Kreuzheben mit Kurzhanteln', s: 3, lo: 10, hi: 12, w: 8, inc: 2, rest: 90, kind: 'w', tip: 'Gewicht je Hand. Nur so tief, wie der Rücken gerade bleibt.' },
      { id: 'abduct', n: 'Abduktoren-Maschine (Beine nach außen)', s: 3, lo: 12, hi: 20, w: 30, inc: 5, rest: 60, kind: 'w' },
      { id: 'legcurl', n: 'Beinbeuger sitzend', s: 3, lo: 10, hi: 15, w: 25, inc: 5, rest: 60, kind: 'w' },
      { id: 'deadbug', n: 'Dead Bug', s: 3, lo: 8, hi: 12, w: 0, inc: 0, rest: 45, kind: 'bw', tip: 'Wiederholungen je Seite.' }
    ],
    stretch: [['Hüftbeuger sanft im Halbknien', 'je Seite 30 Sek., Leiste nur leicht spüren'], ['Po-Dehnung in Rückenlage (Bein über Knie)', 'je Seite 40 Sek.'], ['Rückseite Oberschenkel im Liegen', 'je Seite 30 Sek.']]
  },
  b: {
    name: 'Rücken & Haltung', sub: 'Rücken · Schultern · Rumpf', color: '#6b9cf0', ico: '🧘‍♀️',
    warm: ['5 Min. Crosstrainer oder Rudergerät locker', '10 × Schulterkreisen rückwärts', '8 × Bird Dog je Seite'],
    ex: [
      { id: 'latpull', n: 'Latzug, schulterbreit', s: 3, lo: 8, hi: 12, w: 30, inc: 2.5, rest: 90, kind: 'w', main: 1 },
      { id: 'row', n: 'Rudern am Kabel sitzend', s: 3, lo: 10, hi: 12, w: 25, inc: 2.5, rest: 75, kind: 'w', main: 1 },
      { id: 'facepull', n: 'Face Pulls am Seilzug', s: 3, lo: 12, hi: 20, w: 10, inc: 2.5, rest: 60, kind: 'w' },
      { id: 'hyper', n: 'Rückenstrecker (45°-Bank)', s: 3, lo: 10, hi: 15, w: 0, inc: 0, rest: 60, kind: 'bw' },
      { id: 'chest', n: 'Brustpresse an der Maschine', s: 3, lo: 10, hi: 12, w: 20, inc: 2.5, rest: 75, kind: 'w' },
      { id: 'pallof', n: 'Pallof Press am Kabel', s: 3, lo: 10, hi: 12, w: 5, inc: 1.25, rest: 45, kind: 'w', tip: 'Wiederholungen je Seite.' }
    ],
    stretch: [['Brustöffner im Türrahmen', '2 × 30 Sek.'], ['Kindhaltung', '60 Sek.'], ['Nacken seitlich dehnen', 'je Seite 20 Sek.']]
  },
  c: {
    name: 'Ganzkörper & Po', sub: 'Beine · Po · Schultern · Rücken', color: '#a48be8', ico: '✨',
    warm: ['5 Min. Crosstrainer zügig', '10 × Kniebeuge ohne Gewicht auf eine Box', '8 × Brustwirbel-Rotation je Seite'],
    ex: [
      { id: 'goblet', n: 'Goblet Squat auf eine Box', s: 3, lo: 8, hi: 12, w: 10, inc: 2, rest: 90, kind: 'w', main: 1, lg: 'Leiste: Stand hüftbreit statt breit, Box etwas höher.' },
      { id: 'kickback', n: 'Kickbacks am Kabel', s: 3, lo: 12, hi: 15, w: 5, inc: 1.25, rest: 45, kind: 'w', tip: 'Wiederholungen je Seite.' },
      { id: 'shpress', n: 'Schulterdrücken mit Kurzhanteln, sitzend', s: 3, lo: 8, hi: 12, w: 5, inc: 1, rest: 75, kind: 'w', tip: 'Gewicht je Hand.' },
      { id: 'dbrow', n: 'Kurzhantelrudern einarmig auf der Bank', s: 3, lo: 10, hi: 12, w: 8, inc: 2, rest: 60, kind: 'w', tip: 'Wiederholungen je Seite.' },
      { id: 'stepup', n: 'Step-ups auf eine niedrige Box', s: 3, lo: 8, hi: 12, w: 0, inc: 0, rest: 60, kind: 'bw', tip: 'Je Seite. Box höchstens kniehoch.', lg: 'Leiste: heute lieber Hüftbrücke am Boden statt Step-ups.' },
      { id: 'plank', n: 'Unterarmstütz', s: 3, lo: 20, hi: 45, w: 0, inc: 0, rest: 45, kind: 't' }
    ],
    stretch: [['Katze-Kuh', '8 ruhige Wiederholungen'], ['Liegende Drehdehnung', 'je Seite 40 Sek.'], ['Schulter quer vor der Brust', 'je Seite 30 Sek.']]
  }
};
FIT.ROTATION = ['a', 'b', 'c'];

/* Technik je Übung: Animation (anim.js) + Anleitung + typische Fehler */
FIT.TECH = {
  hipthrust: { anim: 'hipthrust', how: ['Schulterblätter auf die Bankkante, Polster auf die Hüfte.', 'Füße hüftbreit, so weit vorne, dass die Schienbeine oben senkrecht stehen.', 'Kinn leicht zur Brust, Hüfte hochdrücken, oben den Po 1 Sek. fest anspannen.', 'Kontrolliert absenken, nicht ganz ablegen.'], err: ['Hohlkreuz oben: Rippen unten lassen, nur bis Körper gerade.', 'Drücken über die Zehen: Gewicht auf die Fersen.'] },
  legpress: { anim: 'legpress', how: ['Rücken ganz an die Lehne, Füße hüftbreit mitten auf die Platte.', 'Langsam absenken, bis die Knie ca. 90° gebeugt sind.', 'Über die ganze Fußsohle wegdrücken und ausatmen.', 'Oben die Knie nicht durchstrecken.'], err: ['Po hebt sich unten von der Lehne: weniger tief.', 'Knie fallen nach innen: Knie zeigen über die mittleren Zehen.', 'Luft anhalten: beim Drücken ausatmen, schont Leiste und Rücken.'] },
  rdl: { anim: 'rdl', how: ['Hüftbreit stehen, Knie leicht gebeugt, Hanteln vor den Oberschenkeln.', 'Po nach hinten schieben, Hanteln gleiten nah an den Beinen nach unten.', 'Nur so tief, wie der Rücken gerade bleibt (meist bis unter die Knie).', 'Po anspannen und aufrichten.'], err: ['Runder Rücken: weniger tief.', 'Kniebeuge statt Hüftbeuge: Knie bleiben fast gleich.'] },
  abduct: { anim: 'abduct', how: ['Aufrecht sitzen, Polster außen an den Knien.', 'Beine kontrolliert nach außen drücken, kurz halten.', 'Langsam (2–3 Sek.) zurück, Gewichte nicht aufschlagen lassen.'], err: ['Mit Schwung arbeiten.', 'Oberkörper wippt mit: leicht nach vorn lehnen und stabil bleiben.'] },
  legcurl: { anim: 'legcurl', how: ['Knie auf Höhe der Drehachse, Polster über den Fersen.', 'Fersen Richtung Po ziehen, kurz halten.', 'Langsam zurück.'], err: ['Hüfte hebt vom Sitz ab.', 'Zu schnell zurück.'] },
  deadbug: { anim: 'deadbug', how: ['Rückenlage, Arme zur Decke, Knie 90° über der Hüfte.', 'Unteren Rücken sanft in den Boden drücken.', 'Einen Arm und das gegenüberliegende Bein langsam ausstrecken, ausatmen.', 'Zurück und Seite wechseln.'], err: ['Hohlkreuz: Bein weniger tief absenken.', 'Zu schnell: lieber langsam und sauber.'] },
  latpull: { anim: 'latpull', how: ['Oberschenkel unter das Polster, Stange schulterbreit greifen.', 'Brust raus, leicht zurücklehnen.', 'Stange zur oberen Brust ziehen, Ellbogen nach unten.', 'Langsam nach oben lassen, Arme fast strecken.'], err: ['Stange hinter den Kopf ziehen.', 'Mit dem Oberkörper schwingen.'] },
  row: { anim: 'row', how: ['Aufrecht sitzen, Knie leicht gebeugt.', 'Griff zum Bauch ziehen, Schulterblätter zusammen.', 'Kurz halten, langsam nach vorn lassen.'], err: ['Rundrücken beim Zurücklassen.', 'Schultern zu den Ohren ziehen.'] },
  facepull: { anim: 'facepull', how: ['Seilzug auf Augenhöhe, Seil mit Daumen nach hinten greifen.', 'Seil zum Gesicht ziehen, Ellbogen hoch und nach außen.', 'Hinten kurz halten: Schulterblätter zusammen.'], err: ['Zu schwer, Oberkörper lehnt weit zurück.'] },
  hyper: { anim: 'hyper', how: ['Polster knapp unter dem Hüftknochen, Fersen fest.', 'Arme vor der Brust kreuzen.', 'Langsam nach vorn runterrollen.', 'Mit Po und Rücken hoch bis der Körper eine Linie bildet, nicht weiter.'], err: ['Überstrecken oben ins Hohlkreuz.', 'Schwung holen.'] },
  chest: { anim: 'chestpress', how: ['Griffe auf Brusthöhe, Rücken an der Lehne.', 'Nach vorn drücken, ausatmen.', 'Langsam zurück, bis du eine leichte Dehnung in der Brust spürst.'], err: ['Schultern rollen nach vorn: Schulterblätter bleiben hinten.'] },
  pallof: { anim: 'pallof', how: ['Seitlich zum Seilzug stehen, Griff mit beiden Händen vor der Brust.', 'Arme gerade nach vorn drücken, der Zug will dich verdrehen: nicht nachgeben.', '2 Sek. halten, zurück zur Brust.'], err: ['Hüfte dreht mit.', 'Luft anhalten.'] },
  goblet: { anim: 'squat', how: ['Kurzhantel senkrecht vor der Brust halten, hüftbreiter Stand.', 'Po nach hinten-unten auf die Box setzen, nur antippen.', 'Über die ganze Fußsohle aufstehen.'], err: ['Knie fallen nach innen.', 'Auf der Box absitzen und entspannen.'] },
  kickback: { anim: 'kickback', how: ['Fußschlaufe am unteren Seilzug, mit den Händen festhalten.', 'Oberkörper leicht nach vorn, Bein gestreckt nach hinten-oben schieben.', 'Oben Po anspannen, langsam zurück.'], err: ['Hohlkreuz statt Po: weniger weit nach hinten.'] },
  shpress: { anim: 'ohp', how: ['Aufrecht sitzen, Lehne fast senkrecht.', 'Hanteln auf Schulterhöhe, Ellbogen leicht vor dem Körper.', 'Nach oben drücken, nicht ganz zusammenführen.', 'Langsam zurück auf Schulterhöhe.'], err: ['Hohlkreuz: Bauch fest, Rücken an die Lehne.'] },
  dbrow: { anim: 'kbrow', how: ['Eine Hand und ein Knie auf der Bank, Rücken gerade.', 'Hantel Richtung Hüfte ziehen, Ellbogen nah am Körper.', 'Langsam ablassen.'], err: ['Oberkörper dreht auf.', 'Ziehen mit dem Bizeps statt mit dem Rücken.'] },
  stepup: { anim: 'stepup', how: ['Ganzen Fuß auf die Box stellen.', 'Über das vordere Bein hochdrücken, hinteres Bein nur nachziehen.', 'Langsam wieder herunter.'], err: ['Vom hinteren Fuß abstoßen.', 'Knie fällt nach innen.'] },
  plank: { anim: 'plank', how: ['Unterarme unter den Schultern, Körper eine Linie.', 'Po und Bauch leicht anspannen, ruhig weiteratmen.'], err: ['Po hängt durch.', 'Luft anhalten.'] },
  bridge: { anim: 'bridge', how: ['Rückenlage, Füße hüftbreit, Fersen nah am Po.', 'Hüfte heben, oben Po anspannen.', 'Langsam Wirbel für Wirbel ablegen.'], err: ['Hohlkreuz oben.'] },
  birddog: { anim: 'birddog', how: ['Vierfüßlerstand, Hände unter den Schultern.', 'Einen Arm und das gegenüberliegende Bein lang machen.', 'Kurz halten, zurück, Seite wechseln.'], err: ['Becken kippt zur Seite.'] },
  catcow: { anim: 'catcow', how: ['Vierfüßlerstand.', 'Einatmen: Brust nach vorn, Blick leicht hoch.', 'Ausatmen: Rücken rund machen, Kinn zur Brust.'], err: [] }
};

/* Ruhige Einheiten (geführt mit Timer). Für Tage mit wenig Energie, späte Zyklusphase, Prüfungszeit. */
FIT.CALM = [
  { id: 'ruecken', n: 'Rücken-Mobility', min: 12, ico: '🌿', sub: 'Lockert nach langem Sitzen',
    items: [['Katze-Kuh', 60, 'Mit dem Atem bewegen', 'catcow'], ['Kindhaltung', 60, 'Po zu den Fersen, Arme lang'], ['Brustwirbel-Rotation', 90, 'Vierfüßler, eine Hand an den Hinterkopf, Ellbogen zur Decke öffnen; Seite nach der Hälfte wechseln'], ['Bird Dog', 60, 'Langsam, je Seite abwechselnd', 'birddog'], ['Hüftbrücke', 60, 'Wirbel für Wirbel hoch und runter', 'bridge'], ['Knie zur Brust', 60, 'Rückenlage, sanft schaukeln'], ['Liegende Drehdehnung', 90, 'Knie zur Seite sinken lassen, Wechsel nach der Hälfte'], ['Atmen in Rückenlage', 60, 'Hand auf den Bauch, 4 Sek. ein, 6 Sek. aus']] },
  { id: 'yoga', n: 'Sanftes Yoga', min: 18, ico: '🧘‍♀️', sub: 'Ruhiger Fluss ohne tiefe Grätsche',
    items: [['Ankommen im Stehen', 60, 'Füße hüftbreit, 5 tiefe Atemzüge'], ['Seitdehnung im Stehen', 60, 'Arme hoch, sanft zu jeder Seite'], ['Vorbeuge mit gebeugten Knien', 60, 'Kopf hängen lassen'], ['Herabschauender Hund', 60, 'Knie dürfen gebeugt bleiben'], ['Kobra sanft', 45, 'Ellbogen nah am Körper, nur leicht anheben'], ['Kindhaltung', 60, 'Atmen in den Rücken'], ['Katze-Kuh', 60, 'Mit dem Atem bewegen', 'catcow'], ['Hüftbrücke', 60, 'Langsam', 'bridge'], ['Liegende Drehung', 90, 'Seite nach der Hälfte wechseln'], ['Entspannung in Rückenlage', 180, 'Einfach liegen und atmen']] },
  { id: 'pilates', n: 'Pilates-Basics', min: 16, ico: '🤍', sub: 'Rumpf, Po und Haltung',
    items: [['Becken aufrollen', 60, 'Wirbel für Wirbel', 'bridge'], ['Dead Bug', 60, 'Langsam, unterer Rücken bleibt am Boden', 'deadbug'], ['Seitliches Beinheben im Liegen', 90, 'Oberes Bein lang heben, Wechsel nach der Hälfte'], ['Muschel (Clamshell)', 90, 'Seitlage, Knie gebeugt, oberes Knie öffnen; Wechsel nach der Hälfte'], ['Schwimmer in Bauchlage', 45, 'Arme und Beine leicht abheben, klein paddeln'], ['Unterarmstütz', 30, 'Ruhig atmen', 'plank'], ['Bird Dog', 60, 'Je Seite abwechselnd', 'birddog'], ['Wirbelsäule rund nach vorn (Sitz)', 60, 'Aufrecht sitzen, Wirbel für Wirbel nach vorn rollen']] },
  { id: 'abend', n: 'Entspannt in den Abend', min: 10, ico: '🌙', sub: 'Zum Runterkommen nach Uni oder Arbeit',
    items: [['Länger ausatmen', 60, '4 Sek. ein, 6 Sek. aus'], ['Nacken seitlich dehnen', 60, 'Wechsel nach der Hälfte'], ['Kindhaltung', 90, 'Stirn ablegen'], ['Beine an die Wand', 180, 'Po nah an die Wand, Beine hoch, einfach liegen'], ['Kurzer Body-Scan', 180, 'Aufmerksamkeit von den Füßen bis zum Kopf wandern lassen']] },
  { id: 'zyklus', n: 'Für ruhige Tage', min: 12, ico: '🌸', sub: 'Wenn Bauch, Rücken oder Laune ziehen',
    items: [['Katze-Kuh', 60, 'Sehr langsam', 'catcow'], ['Kindhaltung, Knie hüftbreit', 90, 'Atmen in den unteren Rücken'], ['Liegende Drehdehnung', 90, 'Wechsel nach der Hälfte'], ['Knie zur Brust', 60, 'Sanft kreisen'], ['Beine an die Wand', 180, 'Wärmflasche auf den Bauch, wenn du magst'], ['Länger ausatmen', 120, '4 Sek. ein, 6 Sek. aus']] }
];

/* Andere Bewegung zum Eintragen */
FIT.OTHER = [['dance', 'Tanzen', '💃'], ['walk', 'Spaziergang', '🚶‍♀️'], ['yoga', 'Yoga-Kurs', '🧘‍♀️'], ['pilates', 'Pilates-Kurs', '🤍'], ['other', 'Anderes', '⚡']];

/* Kleine Übungen für den Alltag */
FIT.ALLTAG = {
  zahn: { n: 'Beim Zähneputzen', ico: '🪥', items: [['Wadenheben', '2 Min. langsam hoch und runter'], ['Einbeinstand', '1 Min. je Bein, Po fest'], ['Mini-Kniebeugen', 'Halb tief, ruhig'], ['Po anspannen', '10 × 5 Sek. halten']] },
  couch: { n: 'Auf der Couch', ico: '🛋️', items: [['Hüftbrücke', '15 × am Boden vor der Couch'], ['Muschel (Clamshell)', '15 × je Seite in Seitlage'], ['Seitliches Beinheben', '12 × je Seite'], ['Katze-Kuh', '8 × auf allen vieren'], ['Kindhaltung', '1 Min. zum Abschluss']] },
  sitz: { n: 'Im Sitzen (Uni & Arbeit)', ico: '💺', items: [['Schulterkreisen rückwärts', '10 ×'], ['Brust öffnen', 'Hände hinter dem Kopf, Ellbogen auf, 5 Atemzüge'], ['Katze-Kuh im Sitzen', '8 × Rücken rund und lang'], ['Nacken dehnen', 'Ohr zur Schulter, je Seite 20 Sek.'], ['Po anspannen', '10 × 5 Sek., merkt niemand'], ['Füße heben', 'Fußspitzen hoch, 15 ×']] },
  steh: { n: 'Kurze Pause im Stehen', ico: '🚶‍♀️', items: [['Arme hoch, strecken', '5 Atemzüge'], ['Brustwirbel drehen', 'Arme verschränkt, je Seite 5 ×'], ['Schulterblätter zusammen', '10 × 3 Sek.'], ['2 Min. gehen', 'Treppe statt Aufzug zählt doppelt'], ['Wand-Engel', 'Rücken an die Wand, Arme hoch und runter, 8 ×']] }
};

/* Atem- und Entspannungsübungen */
FIT.BREATH = [
  { id: 'aus', n: 'Länger ausatmen', sub: 'Beruhigt in 2 Minuten', pat: [['Einatmen', 4], ['Ausatmen', 6]], rounds: 12, why: 'Ein langes Ausatmen bremst den Puls. Gut vor Prüfungen oder Gesprächen.' },
  { id: 'box', n: 'Box-Atmung', sub: 'Sortiert die Gedanken', pat: [['Einatmen', 4], ['Halten', 4], ['Ausatmen', 4], ['Halten', 4]], rounds: 6, why: 'Gleichmäßiger Takt, gut zum Konzentrieren, z. B. vor dem Lernen.' },
  { id: 'seufzer', n: 'Doppelt ein, lang aus', sub: 'Schnell runter bei Stress', pat: [['Einatmen', 2], ['Noch etwas ein', 1], ['Lang ausatmen', 6]], rounds: 5, why: 'Zweimal durch die Nase einatmen, dann lang durch den Mund aus. Hilft oft schon nach 1–3 Runden.' }
];
FIT.RELAX = [
  { id: 'erdung', n: '5-4-3-2-1 Erdung', ico: '🌍', sub: 'Wenn Gedanken kreisen', steps: ['Nenne 5 Dinge, die du siehst.', 'Spüre 4 Dinge: Füße, Stuhl, Kleidung, Luft.', 'Höre 3 Geräusche.', 'Rieche 2 Dinge (oder erinnere dich an 2 Düfte).', 'Schmecke 1 Sache, oder nimm einen Schluck Wasser.', 'Atme einmal lang aus. Du bist hier.'] },
  { id: 'pmr', n: 'Muskelentspannung kurz', ico: '🫧', sub: '5 Minuten, im Sitzen oder Liegen', steps: ['Hände zu Fäusten, 5 Sek. fest, dann loslassen und 10 Sek. nachspüren.', 'Schultern zu den Ohren, 5 Sek., loslassen.', 'Gesicht zusammenkneifen, 5 Sek., loslassen.', 'Bauch fest, 5 Sek., loslassen.', 'Po und Oberschenkel fest, 5 Sek., loslassen.', 'Füße heranziehen, 5 Sek., loslassen.', 'Noch einmal den ganzen Körper schwer werden lassen.'] },
  { id: 'arbeit', n: 'Stress-Pause am Schreibtisch', ico: '💻', sub: '2 Minuten zwischendurch', steps: ['Blick vom Bildschirm weg, 20 Sek. in die Ferne schauen.', 'Schultern 5 × nach hinten kreisen.', '3 × doppelt einatmen, lang ausatmen.', 'Hände auf den Bauch, 3 ruhige Atemzüge.', 'Eine Sache aufschreiben, die gerade warten kann.'] }
];

/* Zyklus mit Hormonspirale: keine Blutung, aber oft trotzdem ein hormoneller Rhythmus.
   Die App schätzt ihn aus Sarahs Einträgen (Stimmung, Energie, Körper). Phasen werden auf die Zykluslänge skaliert. */
FIT.PHASES = {
  ruhig: { n: 'Ruhige Phase', c: '#f2a7b8', ico: '🌸', d: 'Sonst die Tage der Blutung. Viele merken einen leisen Neustart: weniger Energie, mehr Ruhebedürfnis.',
    move: 'Sanft ist stark: Yoga, Spaziergang oder ein lockeres Studio-Training. Hör auf deinen Körper.', food: 'Eisenreich essen: Hähnchen, Pute, Eier, Linsen, dazu etwas mit Vitamin C wie Paprika oder Beeren. Warmes tut gut.', social: 'Plane dir bewusst Ruhe ein. Es ist okay, eine Verabredung zu verschieben.', train: 'mittel' },
  follikel: { n: 'Aufbauphase', c: '#8fd3c8', ico: '🌱', d: 'Östrogen steigt. Oft mehr Energie, Lust auf Neues und gute Laune.',
    move: 'Gute Zeit für schwerere Gewichte und neue Rekorde.', food: 'Viel Eiweiß für den Muskelaufbau. Bowls, Hähnchen, Lachs, Eier.', social: 'Guter Moment für wichtige Gespräche, Verabredungen und neue Pläne.', train: 'ehrgeizig' },
  eisprung: { n: 'Energie-Hoch', c: '#7bb6f2', ico: '☀️', d: 'Um den Eisprung herum fühlen sich viele am stärksten und offensten.',
    move: 'Volle Power im Studio. Sauber aufwärmen, Gelenke sind jetzt etwas lockerer.', food: 'Frische Bowls, Sushi, viel Gemüse und genug trinken.', social: 'Kommunikation fällt oft leicht: Zeit für Freundinnen, Familie und klare Worte.', train: 'ehrgeizig' },
  luteal: { n: 'Zweite Hälfte', c: '#b9a6ef', ico: '🌙', d: 'Progesteron steigt. Energie wird ruhiger, Hunger meist etwas größer.',
    move: 'Normal trainieren, Gewichte halten. Mobility und Pilates passen gut dazu.', food: 'Etwas mehr essen ist normal. Haferflocken, Kartoffeln, Reis und Eiweiß halten satt und die Laune stabil.', social: 'Plane Puffer ein. Sag lieber früh, wenn dir etwas zu viel wird.', train: 'mittel' },
  spaet: { n: 'Sensible Tage', c: '#f0b48a', ico: '🫶', d: 'Vor dem nächsten Zyklus: manchmal dünnhäutiger, müder, Lust auf Süßes, Brustspannen.',
    move: 'Ruhige Einheiten, Spaziergänge, sanftes Yoga. Studio gern in der leichten Variante.', food: 'Regelmäßig essen gegen Heißhunger. Magnesium aus Haferflocken, Nüssen, dunkler Schokolade, Bananen. Genuss ist eingeplant.', social: 'Sag deinen Liebsten offen, dass du gerade sensibler bist. Gespräche mit Konfliktpotenzial lieber ein paar Tage verschieben. Erst atmen, dann antworten.', train: 'locker' }
};
FIT.BODY = [['brust', 'Brustspannen'], ['bauch', 'Unterleibsziehen'], ['kopf', 'Kopfschmerzen'], ['bloat', 'Blähbauch'], ['haut', 'Hautunreinheiten'], ['hunger', 'Heißhunger'], ['ruecken', 'Rücken verspannt'], ['leiste', 'Leiste zwickt'], ['schnupfen', 'Erkältet']];

/* Gefühle-Tagebuch */
FIT.EMO = [['froh', '😊 froh'], ['ruhig', '😌 ruhig'], ['dankbar', '🙏 dankbar'], ['verbunden', '🤍 verbunden'], ['motiviert', '💪 motiviert'], ['muede', '😴 müde'], ['gestresst', '😵‍💫 gestresst'], ['aengstlich', '😟 ängstlich'], ['traurig', '😢 traurig'], ['gereizt', '😤 gereizt'], ['ueberfordert', '🌊 überfordert'], ['einsam', '🫥 einsam']];
FIT.TRIG = [['uni', 'Uni'], ['arbeit', 'Arbeit'], ['partner', 'Beziehung'], ['familie', 'Familie'], ['freunde', 'Freundinnen'], ['koerper', 'Körper'], ['schlaf', 'Schlaf'], ['zyklus', 'Zyklus'], ['geld', 'Geld'], ['wetter', 'Wetter']];
FIT.PROMPTS = ['Was hat dir heute gutgetan?', 'Was brauchst du gerade am meisten?', 'Worauf bist du heute ein bisschen stolz?', 'Was hat dich heute Kraft gekostet?', 'Was würdest du einer Freundin in deiner Lage sagen?', 'Wofür bist du heute dankbar?', 'Was darf heute einfach liegen bleiben?', 'Welcher Moment heute war schön, auch wenn er klein war?'];

/* Essen: Kategorien. Alles laktosefrei gedacht und ohne Zitrusfrüchte. k = kcal, p = Eiweiß (g), grobe Schätzungen. */
FIT.FOOD_CATS = [['fav', '⭐ Häufig'], ['fr', '🥣 Frühstück'], ['mw', '🍲 Mittag warm'], ['mk', '🥗 Mittag kalt'], ['ab', '🍽️ Abend'], ['sn', '🥚 Snacks & Eiweiß'], ['dr', '☕ Getränke'], ['ge', '🍫 Genuss']];
FIT.FOODS = [
  { id: 'oats_basic', n: 'Haferflocken mit Haferdrink & Beeren', c: 'fr', k: 350, p: 11, ico: '🥣' },
  { id: 'brot_ei', n: '2 Scheiben Vollkornbrot mit Ei & Gurke', c: 'fr', k: 360, p: 19, ico: '🍞' },
  { id: 'joghurt_granola', n: 'Laktosefreier Joghurt mit Beeren & Granola', c: 'fr', k: 330, p: 12, ico: '🫐' },
  { id: 'quark_himb', n: 'Laktosefreier Quark mit Himbeeren & Haferflocken', c: 'fr', k: 330, p: 30, ico: '🍓', star: 1 },
  { id: 'mensa', n: 'Mensa-Hauptgericht mit Fleisch/Fisch', c: 'mw', k: 700, p: 30, ico: '🏫' },
  { id: 'mensa_v', n: 'Mensa-Hauptgericht vegetarisch', c: 'mw', k: 650, p: 18, ico: '🏫' },
  { id: 'poke', n: 'Poke Bowl mit Lachs (unterwegs)', c: 'mk', k: 620, p: 32, ico: '🥢' },
  { id: 'wrap_haehn', n: 'Wrap mit Hähnchen (unterwegs)', c: 'mk', k: 480, p: 26, ico: '🌯' },
  { id: 'sushi8', n: 'Sushi, 8 Stück', c: 'ab', k: 350, p: 14, ico: '🍣' },
  { id: 'sushi12', n: 'Sushi mit Lachs, 12 Stück + Edamame', c: 'ab', k: 620, p: 30, ico: '🍣' },
  { id: 'quark', n: 'Laktosefreier Magerquark 250 g', c: 'sn', k: 175, p: 30, ico: '🥛', star: 1 },
  { id: 'eier2', n: '2 gekochte Eier', c: 'sn', k: 160, p: 13, ico: '🥚' },
  { id: 'edamame', n: 'Edamame 150 g', c: 'sn', k: 180, p: 17, ico: '🫛' },
  { id: 'pute', n: 'Putenbrust-Aufschnitt 100 g', c: 'sn', k: 105, p: 22, ico: '🦃' },
  { id: 'shake', n: 'Proteinshake vegan, 30 g mit Wasser', c: 'sn', k: 115, p: 22, ico: '🥤' },
  { id: 'riegel', n: 'Proteinriegel', c: 'sn', k: 200, p: 20, ico: '🍫' },
  { id: 'himbeeren', n: 'Himbeeren 125 g', c: 'sn', k: 65, p: 2, ico: '🍓' },
  { id: 'gurke_oliven', n: 'Gurke & Oliven', c: 'sn', k: 120, p: 1, ico: '🫒' },
  { id: 'nuesse', n: 'Nüsse, eine Handvoll (30 g)', c: 'sn', k: 190, p: 6, ico: '🥜' },
  { id: 'reiswaffel', n: '2 Reiswaffeln mit Erdnussmus', c: 'sn', k: 180, p: 6, ico: '🍘' },
  { id: 'banane', n: 'Banane', c: 'sn', k: 100, p: 1, ico: '🍌' },
  { id: 'apfel', n: 'Apfel', c: 'sn', k: 80, p: 0, ico: '🍎' },
  { id: 'kaffee', n: 'Kaffee mit Haferdrink', c: 'dr', k: 40, p: 1, ico: '☕' },
  { id: 'matcha', n: 'Matcha Latte mit Haferdrink', c: 'dr', k: 120, p: 2, ico: '🍵' },
  { id: 'tee', n: 'Tee ungesüßt', c: 'dr', k: 0, p: 0, ico: '🫖', water: 250 },
  { id: 'schorle', n: 'Apfelschorle 0,3 l', c: 'dr', k: 75, p: 0, ico: '🧃' },
  { id: 'schoko', n: 'Zartbitterschokolade, 4 Stücke', c: 'ge', k: 110, p: 2, ico: '🍫', g: 1 },
  { id: 'gummi', n: 'Fruchtgummi, Handvoll (30 g)', c: 'ge', k: 100, p: 2, ico: '🍬', g: 1 },
  { id: 'kekse', n: '2 Kekse', c: 'ge', k: 140, p: 2, ico: '🍪', g: 1 },
  { id: 'chips', n: 'Chips, Handvoll', c: 'ge', k: 160, p: 2, ico: '🥔', g: 1 },
  { id: 'kuchen', n: 'Stück Kuchen', c: 'ge', k: 350, p: 5, ico: '🍰', g: 1 },
  { id: 'sorbet', n: 'Sorbet, 2 Kugeln', c: 'ge', k: 160, p: 1, ico: '🍧', g: 1 },
  { id: 'pizza', n: 'Halbe Pizza', c: 'ge', k: 500, p: 20, ico: '🍕', g: 1 },
  { id: 'wein', n: 'Glas Wein', c: 'ge', k: 120, p: 0, ico: '🍷', g: 1 },
  { id: 'cocktail', n: 'Cocktail', c: 'ge', k: 200, p: 0, ico: '🍹', g: 1 },
  { id: 'bubbletea', n: 'Bubble Tea', c: 'ge', k: 300, p: 1, ico: '🧋', g: 1 }
];

/* Rezepte. t = wofür sie passen: fr Frühstück, mw Mittag warm (Meal Prep), mk Mittag kalt (Meal Prep), ab Abendessen.
   ing = Zutaten für 1 Portion (Einkaufsliste rechnet hoch). prep = wie viele Tage es im Kühlschrank hält. */
FIT.RECIPES = [
  { id: 'r_oats', n: 'Overnight Oats mit Himbeeren', ico: '🫐', t: ['fr'], min: 5, prep: 3, k: 430, p: 29, star: 1,
    ing: ['50 g Haferflocken', '150 g laktosefreier Magerquark', '100 ml Haferdrink', '80 g Himbeeren (TK geht)', '1 TL Chiasamen', '1 TL Honig'],
    steps: 'Alles im Glas verrühren, Himbeeren obendrauf, über Nacht in den Kühlschrank. Hält 3 Tage, also gleich 2–3 Gläser machen.' },
  { id: 'r_oats_schoko', n: 'Overnight Oats Schoko-Beere', ico: '🍫', t: ['fr'], min: 5, prep: 3, k: 440, p: 30,
    ing: ['50 g Haferflocken', '20 g Proteinpulver vegan Schoko', '150 ml Haferdrink', '1 TL Backkakao', '80 g Beeren', '1 TL Chiasamen'],
    steps: 'Haferflocken, Proteinpulver, Kakao und Chia trocken mischen, Haferdrink dazu, gut rühren, Beeren obendrauf. Über Nacht kühlen.' },
  { id: 'r_eimuffin', n: 'Eier-Muffins mit Spinat & Paprika', ico: '🧁', t: ['fr', 'mk'], min: 25, prep: 4, k: 270, p: 21,
    ing: ['3 Eier', '40 g Spinat', '½ Paprika', '2 Frühlingszwiebeln', 'Salz, Pfeffer, Paprikapulver'],
    steps: 'Gemüse klein schneiden, mit verquirlten Eiern mischen, in 3 Muffinförmchen füllen, 20 Min. bei 180 °C backen. Kalt und warm gut.' },
  { id: 'r_ruehrei', n: 'Rührei mit Vollkornbrot & Gurke', ico: '🍳', t: ['fr', 'ab'], min: 10, k: 400, p: 25,
    ing: ['3 Eier', '1 Scheibe Vollkornbrot', '½ Gurke', 'Schnittlauch', '1 TL Öl'],
    steps: 'Eier verquirlen, in wenig Öl bei mittlerer Hitze stocken lassen. Mit Brot, Gurke und Schnittlauch.' },
  { id: 'r_teriyaki', n: 'Teriyaki-Hähnchen-Bowl', ico: '🍱', t: ['mw', 'ab'], min: 25, prep: 3, k: 540, p: 42, star: 1,
    ing: ['125 g Hähnchenbrust', '60 g Reis', '150 g Brokkoli', '1 EL Teriyakisauce', '1 TL Sesam', '1 Frühlingszwiebel'],
    steps: 'Reis kochen. Hähnchen in Würfeln anbraten, Brokkoli 4 Min. mitdünsten, Teriyaki dazu. Mit Sesam und Frühlingszwiebel in Boxen füllen.' },
  { id: 'r_curry', n: 'Kokos-Curry mit Pute & Gemüse', ico: '🍛', t: ['mw', 'ab'], min: 25, prep: 3, k: 560, p: 37,
    ing: ['125 g Putenbrust', '100 ml Kokosmilch light', '1 TL rote Currypaste', '1 Paprika', '½ Zucchini', '60 g Basmatireis'],
    steps: 'Pute anbraten, Currypaste kurz mitrösten, Gemüse und Kokosmilch dazu, 10 Min. köcheln. Mit Reis portionieren.' },
  { id: 'r_lachs_pueree', n: 'Lachs mit Kartoffelbrei & Erbsen', ico: '🐟', t: ['mw', 'ab'], min: 30, prep: 2, k: 610, p: 36,
    ing: ['120 g Lachsfilet', '250 g Kartoffeln', '50 ml laktosefreie Milch', '1 TL laktosefreie Butter', '100 g Erbsen (TK)'],
    steps: 'Kartoffeln kochen und mit warmer Milch und Butter stampfen. Lachs im Ofen 15 Min. bei 200 °C. Erbsen kurz kochen.' },
  { id: 'r_dal', n: 'Rote-Linsen-Dal mit Spinat & Ei', ico: '🥘', t: ['mw', 'ab'], min: 25, prep: 3, k: 560, p: 31, veg: 1,
    ing: ['70 g rote Linsen', '100 ml Kokosmilch light', '200 g stückige Tomaten', '40 g Spinat', '40 g Reis', '1 Ei', '1 TL Currypulver', 'Ingwer'],
    steps: 'Linsen mit Tomaten, Kokosmilch, Curry und Ingwer 15 Min. köcheln, Spinat unterrühren. Mit Reis und einem gekochten Ei.' },
  { id: 'r_bratreis', n: 'Gebratener Reis mit Tofu & Ei', ico: '🍚', t: ['mw', 'ab'], min: 20, prep: 3, k: 530, p: 30, veg: 1,
    ing: ['60 g Reis', '100 g Tofu natur', '1 Ei', '100 g Erbsen-Möhren (TK)', '1 EL Sojasauce', '1 Frühlingszwiebel'],
    steps: 'Am besten mit Reis vom Vortag. Tofu-Würfel knusprig braten, Gemüse dazu, Ei darin stocken lassen, Reis und Sojasauce unterheben.' },
  { id: 'r_couscous', n: 'Couscous-Salat mit Hähnchen & Oliven', ico: '🥗', t: ['mk'], min: 20, prep: 3, k: 520, p: 36, star: 1,
    ing: ['60 g Couscous', '100 g Hähnchenbrust', '½ Gurke', '8 Oliven', '6 Cherrytomaten', 'Petersilie', '1 EL Olivenöl', '1 EL Reisessig'],
    steps: 'Couscous mit heißem Wasser übergießen, 5 Min. quellen lassen. Hähnchen braten und schneiden. Alles mit Öl und Reisessig mischen (statt Zitrone).' },
  { id: 'r_couscous_veg', n: 'Couscous-Kichererbsen-Salat mit Ei', ico: '🥙', t: ['mk'], min: 15, prep: 3, k: 560, p: 28, veg: 1,
    ing: ['60 g Couscous', '120 g Kichererbsen (Dose)', '2 Eier', '½ Gurke', '½ Paprika', 'Minze', '1 EL Olivenöl', '1 EL Apfelessig'],
    steps: 'Couscous quellen lassen, Eier hart kochen. Gemüse würfeln, alles mischen, mit Öl, Essig, Salz und Minze abschmecken.' },
  { id: 'r_sushibowl', n: 'Kalte Sushi-Bowl mit Räucherlachs', ico: '🍣', t: ['mk', 'ab'], min: 25, prep: 2, k: 560, p: 32,
    ing: ['60 g Sushireis', '80 g Räucherlachs', '60 g Edamame (TK)', '½ Gurke', '½ Avocado', '1 Noriblatt', '1 EL Sojasauce', '1 EL Reisessig'],
    steps: 'Reis kochen, mit Reisessig würzen, abkühlen lassen. Mit Lachs, Edamame, Gurke und Nori-Streifen in die Box. Avocado erst morgens dazu.' },
  { id: 'r_soba', n: 'Soba-Salat mit Pute & Erdnuss-Dressing', ico: '🍜', t: ['mk'], min: 20, prep: 3, k: 580, p: 40,
    ing: ['70 g Soba-Nudeln', '100 g Putenbrust', '1 Möhre', '½ Gurke', '40 g Edamame (TK)', '1 EL Erdnussmus', '1 EL Sojasauce', '1 EL Reisessig'],
    steps: 'Nudeln kochen und kalt abspülen. Pute braten, Gemüse in Streifen. Erdnussmus mit Sojasauce, Reisessig und etwas Wasser glatt rühren, alles mischen.' },
  { id: 'r_ofenlachs', n: 'Ofenlachs mit Kartoffeln & Bohnen', ico: '🐠', t: ['ab'], min: 30, k: 560, p: 35,
    ing: ['120 g Lachsfilet', '250 g kleine Kartoffeln', '150 g grüne Bohnen', '1 TL Olivenöl', 'Dill'],
    steps: 'Kartoffeln halbieren, mit Öl 15 Min. bei 200 °C backen. Lachs und Bohnen aufs Blech, weitere 15 Min. Mit Dill.' },
  { id: 'r_wok', n: 'Hähnchen-Gemüse-Wok mit Reisnudeln', ico: '🥢', t: ['ab', 'mw'], min: 20, prep: 2, k: 540, p: 40,
    ing: ['125 g Hähnchenbrust', '60 g Reisnudeln', '200 g Wokgemüse (TK)', '1 EL Sojasauce', '1 TL Sesamöl', 'Ingwer, Knoblauch'],
    steps: 'Nudeln einweichen. Hähnchen scharf anbraten, Gemüse, Ingwer und Knoblauch dazu, mit Sojasauce und Sesamöl abschmecken, Nudeln unterheben.' },
  { id: 'r_omelett', n: 'Gemüse-Omelett mit Oliven & Brot', ico: '🥚', t: ['ab'], min: 12, k: 430, p: 26, veg: 1,
    ing: ['3 Eier', '½ Paprika', '4 Oliven', 'Handvoll Spinat', '1 Scheibe Vollkornbrot', '1 TL Öl'],
    steps: 'Gemüse kurz anbraten, verquirlte Eier darüber, bei kleiner Hitze stocken lassen, Oliven drauf.' },
  { id: 'r_tofubowl', n: 'Bowl mit Tofu, Süßkartoffel & Edamame', ico: '🍠', t: ['ab', 'mk'], min: 30, prep: 3, k: 550, p: 30, veg: 1,
    ing: ['150 g Tofu natur', '200 g Süßkartoffel', '60 g Edamame (TK)', 'Handvoll Salat', '1 EL Sojasauce', '1 TL Sesam'],
    steps: 'Süßkartoffel würfeln und 25 Min. bei 200 °C backen, Tofu nach 10 Min. dazu. Mit Edamame, Salat, Sojasauce und Sesam.' },
  { id: 'r_pute_cous', n: 'Putengeschnetzeltes mit Paprika & Couscous', ico: '🫑', t: ['ab', 'mw'], min: 20, prep: 3, k: 520, p: 42,
    ing: ['130 g Putenbrust', '1 Paprika', '1 kleine Zwiebel', '60 g Couscous', '100 ml Gemüsebrühe', 'Paprikapulver'],
    steps: 'Pute in Streifen anbraten, Zwiebel und Paprika dazu, mit Brühe ablöschen und würzen. Couscous quellen lassen.' },
  { id: 'r_pueree_ei', n: 'Kartoffelbrei mit Spiegelei & Gurkensalat', ico: '🥔', t: ['ab'], min: 20, k: 540, p: 24, veg: 1,
    ing: ['250 g Kartoffeln', '50 ml laktosefreie Milch', '1 TL laktosefreie Butter', '3 Eier', '½ Gurke', '1 EL Apfelessig', 'Dill'],
    steps: 'Kartoffeln kochen, mit Milch und Butter stampfen. Spiegeleier braten. Gurke hobeln, mit Essig, Salz und Dill.' },
  { id: 'r_ramen', n: 'Schnelle Miso-Ramen mit Ei & Tofu', ico: '🍜', t: ['ab'], min: 15, k: 480, p: 30, veg: 1,
    ing: ['70 g Ramen-Nudeln', '1 EL Misopaste', '400 ml Gemüsebrühe', '100 g Tofu', '1 Ei', 'Pak Choi oder Spinat', '1 Frühlingszwiebel'],
    steps: 'Brühe mit Miso aufkochen (Miso nicht kochen lassen). Nudeln und Pak Choi darin garen, Tofu dazu. Wachsweiches Ei (7 Min.) halbieren und obendrauf.' }
];

/* Eiweiß-Lücke am Abend: passende Snacks */
FIT.GAP_SNACKS = ['quark', 'eier2', 'edamame', 'pute', 'shake', 'quark_himb'];

/* Fest- und Ausnahmetage: zählen nicht ins Genuss-Budget. Eigene im Profil hinzufügen. */
FIT.FESTTAGE = {
  '2026-12-24': 'Heiligabend', '2026-12-25': '1. Weihnachtstag', '2026-12-26': '2. Weihnachtstag', '2026-12-31': 'Silvester',
  '2027-01-01': 'Neujahr', '2027-03-28': 'Ostersonntag', '2027-03-29': 'Ostermontag',
  '2027-12-24': 'Heiligabend', '2027-12-25': '1. Weihnachtstag', '2027-12-26': '2. Weihnachtstag', '2027-12-31': 'Silvester'
};

/* Meilensteine: nur Summen, keine Serien */
FIT.MILESTONES = [
  { id: 'first', ico: '🌱', t: 'Erstes Training', d: 'Die erste Einheit' },
  { id: 'w10', ico: '💪', t: '10 Einheiten', d: 'Studio insgesamt' },
  { id: 'w25', ico: '🔥', t: '25 Einheiten', d: 'Studio insgesamt' },
  { id: 'w50', ico: '🏆', t: '50 Einheiten', d: 'Studio insgesamt' },
  { id: 'calm5', ico: '🧘‍♀️', t: '5 ruhige Einheiten', d: 'Yoga, Mobility, Pilates' },
  { id: 'prot', ico: '🥚', t: 'Eiweiß-Woche', d: '5 Tage Eiweiß in einer Woche' },
  { id: 'water20', ico: '💧', t: '20 Wassertage', d: 'Wasserziel erreicht, insgesamt' },
  { id: 'j10', ico: '📖', t: '10 Tagebuch-Einträge', d: 'Gefühle festgehalten' },
  { id: 'breath10', ico: '🫧', t: '10 Atempausen', d: 'Für dich gesorgt' },
  { id: 'alltag25', ico: '🪥', t: '25 Alltags-Übungen', d: 'Kleine Bewegungen zählen' },
  { id: 'photo', ico: '📸', t: 'Erstes Foto', d: 'Startpunkt festgehalten' },
  { id: 'pr', ico: '⭐', t: 'Erster Rekord', d: 'Mehr Gewicht oder Wiederholungen' }
];
