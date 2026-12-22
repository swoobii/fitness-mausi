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
/* Sommer-Programm „Knackarsch bis zum Sommer“: Po-Fokus, der Rest des Körpers wird jede Woche mittrainiert.
   4 Blöcke bis Sommeranfang. bl = Sätze/Wiederholungen je Block, blocks = in welchen Blöcken die Übung dabei ist.
   g = zählt als Po-Satz (1 = direkt, 0,5 = teilweise), up = Oberkörper/Rumpf.
   Leiste: keine Adduktoren-Maschine, kein breiter Stand, keine weiten oder seitlichen Ausfallschritte, kein Springen. */
FIT.SUMMER = {
  date: '2027-06-21',
  blocks: [
    { n: 1, from: 1, to: 6, t: 'Fundament', d: 'Technik sauber, den Po spüren lernen, Startgewichte finden.', g: [16, 22], up: [18, 26] },
    { n: 2, from: 7, to: 14, t: 'Kraft', d: 'Schwerer werden: Hip Thrust mit 4 Sätzen à 6–10. Kraft ist die Basis für die Form.', g: [18, 24], up: [20, 28] },
    { n: 3, from: 15, to: 23, t: 'Formen', d: 'Mehr Po-Volumen, B-Stance Hip Thrust und Finisher. Jetzt entsteht die Form.', g: [22, 28], up: [20, 28] },
    { n: 4, from: 24, to: 28, t: 'Feinschliff', d: 'Kraft halten, etwas weniger Volumen (ohne B-Stance), frisch und straff in den Sommer.', g: [16, 22], up: [20, 28] },
    { n: 5, from: 29, to: 999, t: 'Halten', d: 'Sommer genießen: 2–3 Einheiten pro Woche halten die Form.', g: [12, 20], up: [14, 28] }
  ]
};
FIT.SESSIONS = {
  a: {
    name: 'Po-Kraft', sub: 'Hip Thrust schwer · Beine · Rumpf', color: '#3fb8af', ico: '🍑',
    warm: ['5 Min. Crosstrainer oder Laufband zügig gehen', '15 × Hüftbrücke am Boden, oben 2 Sek. halten', '10 × seitliche Schritte mit Mini-Band je Richtung (klein, hüftbreit)', '1–2 leichte Sätze Hip Thrust'],
    ex: [
      { id: 'hipthrust', n: 'Hip Thrust (Maschine oder Langhantel mit Polster)', s: 3, lo: 8, hi: 12, w: 30, inc: 5, rest: 120, kind: 'w', main: 1, g: 1, bl: { 2: { s: 4, lo: 6, hi: 10 }, 3: { s: 4, lo: 8, hi: 12 }, 4: { s: 3, lo: 6, hi: 10 } } },
      { id: 'rdl', n: 'Rumänisches Kreuzheben mit Kurzhanteln', s: 3, lo: 10, hi: 12, w: 8, inc: 2, rest: 90, kind: 'w', g: .5, tip: 'Gewicht je Hand. Nur so tief, wie der Rücken gerade bleibt. Po nach hinten schieben.', bl: { 2: { lo: 8, hi: 10 } } },
      { id: 'legpress', n: 'Beinpresse, Füße hoch und hüftbreit (Po-Fokus)', s: 3, lo: 10, hi: 12, w: 45, inc: 5, rest: 90, kind: 'w', g: .5, tip: 'Füße oben auf der Platte drückt mehr in den Po. Über die Fersen wegdrücken.', lg: 'Leiste: nur bis Knie ca. 90°, Gewicht 20 % leichter, beim Drücken ausatmen.' },
      { id: 'abduct', n: 'Abduktoren-Maschine, Oberkörper leicht nach vorn', s: 3, lo: 12, hi: 20, w: 30, inc: 5, rest: 60, kind: 'w', g: 1, tip: 'Leicht nach vorn lehnen trifft den oberen Po besser. Letzter Satz: am Ende 5 kleine Teilbewegungen.', bl: { 3: { s: 4, lo: 15, hi: 25 } } },
      { id: 'legcurl', n: 'Beinbeuger sitzend', s: 2, lo: 10, hi: 15, w: 25, inc: 5, rest: 60, kind: 'w' },
      { id: 'deadbug', n: 'Dead Bug', s: 2, lo: 8, hi: 12, w: 0, inc: 0, rest: 45, kind: 'bw', up: 1, tip: 'Wiederholungen je Seite.' }
    ],
    stretch: [['Hüftbeuger sanft im Halbknien', 'je Seite 30 Sek., Leiste nur leicht spüren'], ['Po-Dehnung in Rückenlage (Bein über Knie)', 'je Seite 40 Sek.'], ['Rückseite Oberschenkel im Liegen', 'je Seite 30 Sek.']]
  },
  b: {
    name: 'Oberkörper & Haltung', sub: 'Rücken · Schultern · Arme · Po-Pump', color: '#6b9cf0', ico: '💪',
    warm: ['5 Min. Crosstrainer oder Rudergerät locker', '10 × Schulterkreisen rückwärts', '8 × Bird Dog je Seite'],
    ex: [
      { id: 'latpull', n: 'Latzug, schulterbreit', s: 3, lo: 8, hi: 12, w: 30, inc: 2.5, rest: 90, kind: 'w', main: 1, up: 1 },
      { id: 'row', n: 'Rudern am Kabel sitzend', s: 3, lo: 10, hi: 12, w: 25, inc: 2.5, rest: 75, kind: 'w', up: 1 },
      { id: 'shpress', n: 'Schulterdrücken mit Kurzhanteln, sitzend', s: 3, lo: 8, hi: 12, w: 5, inc: 1, rest: 75, kind: 'w', up: 1, tip: 'Gewicht je Hand.' },
      { id: 'chest', n: 'Brustpresse an der Maschine', s: 3, lo: 10, hi: 12, w: 20, inc: 2.5, rest: 75, kind: 'w', up: 1 },
      { id: 'facepull', n: 'Face Pulls am Seilzug', s: 3, lo: 12, hi: 20, w: 10, inc: 2.5, rest: 60, kind: 'w', up: 1 },
      { id: 'kickback', n: 'Po-Pump: Kickbacks am Kabel', s: 3, lo: 12, hi: 15, w: 5, inc: 1.25, rest: 45, kind: 'w', g: 1, tip: 'Wiederholungen je Seite. Oben 1 Sek. Po anspannen.' },
      { id: 'curl', n: 'Bizeps-Curls am Kabel', s: 2, lo: 12, hi: 15, w: 10, inc: 2.5, rest: 45, kind: 'w', up: 1, blocks: [2, 3, 4, 5], tip: 'Im Wechsel mit Trizeps (Supersatz) spart Zeit.' },
      { id: 'pushdown', n: 'Trizepsdrücken am Kabel', s: 2, lo: 12, hi: 15, w: 10, inc: 2.5, rest: 45, kind: 'w', up: 1, blocks: [2, 3, 4, 5] },
      { id: 'pallof', n: 'Pallof Press am Kabel', s: 2, lo: 10, hi: 12, w: 5, inc: 1.25, rest: 45, kind: 'w', up: 1, tip: 'Wiederholungen je Seite.' }
    ],
    stretch: [['Brustöffner im Türrahmen', '2 × 30 Sek.'], ['Kindhaltung', '60 Sek.'], ['Nacken seitlich dehnen', 'je Seite 20 Sek.']]
  },
  c: {
    name: 'Po-Volumen & Beine', sub: 'Po von allen Seiten · Beine · Rücken', color: '#a48be8', ico: '✨',
    warm: ['5 Min. Crosstrainer zügig', '10 × Kniebeuge ohne Gewicht auf eine Box', '15 × Hüftbrücke, oben 2 Sek. halten', '8 × Brustwirbel-Rotation je Seite'],
    ex: [
      { id: 'goblet', n: 'Goblet Squat auf eine Box', s: 3, lo: 8, hi: 12, w: 10, inc: 2, rest: 90, kind: 'w', main: 1, g: .5, lg: 'Leiste: Stand hüftbreit statt breit, Box etwas höher.' },
      { id: 'stepup', n: 'Step-ups auf eine niedrige Box', s: 3, lo: 8, hi: 12, w: 0, inc: 2, rest: 60, kind: 'w', g: 1, tip: 'Je Seite. Box höchstens kniehoch. Gewicht = Kurzhantel je Hand, 0 = ohne. Oberkörper leicht nach vorn, über die Ferse hochdrücken.', lg: 'Leiste: heute lieber Hüftbrücke am Boden statt Step-ups.' },
      { id: 'bstance', n: 'B-Stance Hip Thrust (ein Bein betont)', s: 3, lo: 10, hi: 12, w: 20, inc: 2.5, rest: 60, kind: 'w', g: 1, blocks: [3], tip: 'Je Seite. Das hintere Bein steht nur leicht mit der Ferse auf, die Arbeit macht das vordere.' },
      { id: 'hyperglute', n: 'Rückenstrecker mit Po-Fokus (45°-Bank)', s: 3, lo: 12, hi: 15, w: 0, inc: 2.5, rest: 60, kind: 'w', g: 1, tip: 'Oberen Rücken leicht rund, Füße etwas nach außen, Po kräftig anspannen. Gewicht = Scheibe vor der Brust, 0 = ohne.' },
      { id: 'dbrow', n: 'Kurzhantelrudern einarmig auf der Bank', s: 3, lo: 10, hi: 12, w: 8, inc: 2, rest: 60, kind: 'w', up: 1, tip: 'Wiederholungen je Seite.' },
      { id: 'plank', n: 'Unterarmstütz', s: 2, lo: 20, hi: 45, w: 0, inc: 0, rest: 45, kind: 't', up: 1 },
      { id: 'finisher', n: 'Po-Finisher: Hüftbrücke halten', s: 1, lo: 30, hi: 60, w: 0, inc: 0, rest: 0, kind: 't', g: .5, blocks: [3, 4], tip: 'Oben halten und Po so fest wie möglich anspannen, bis es brennt.' }
    ],
    stretch: [['Katze-Kuh', '8 ruhige Wiederholungen'], ['Liegende Drehdehnung', 'je Seite 40 Sek.'], ['Po-Dehnung im Sitzen (Bein über Knie)', 'je Seite 40 Sek.']]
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
  bstance: { anim: 'hipthrust', how: ['Wie beim Hip Thrust: Schulterblätter auf die Bank, Polster auf die Hüfte.', 'Ein Fuß vorn fest, der andere eine halbe Fußlänge weiter vorn, nur leicht auf der Ferse.', 'Über die vordere Ferse hochdrücken, oben 1 Sek. Po anspannen.', 'Alle Wiederholungen, dann Seite wechseln.'], err: ['Das hintere Bein drückt mit: es ist nur Stütze.', 'Hohlkreuz oben.'] },
  hyperglute: { anim: 'hyper', how: ['Polster knapp unter dem Hüftknochen, Füße leicht nach außen gedreht.', 'Oberen Rücken leicht rund lassen, Kinn zur Brust.', 'Aus dem Po hochkommen, bis der Körper eine Linie bildet, oben fest anspannen.', 'Langsam runter.'], err: ['Aus dem unteren Rücken ziehen und überstrecken.', 'Schwung holen.'] },
  curl: { anim: 'curl', how: ['Aufrecht stehen, Ellbogen nah am Körper.', 'Griff zur Schulter beugen, oben kurz halten.', 'Langsam ablassen.'], err: ['Ellbogen wandern nach vorn.', 'Schwung aus dem Rücken.'] },
  pushdown: { anim: 'pushdown', how: ['Seil oder Stange am oberen Kabel, Ellbogen fest am Körper.', 'Nach unten strecken, unten kurz halten.', 'Kontrolliert zurück bis ca. 90°.'], err: ['Ellbogen gehen nach vorn.', 'Oberkörper lehnt sich drauf.'] },
  finisher: { anim: 'bridge', how: ['Rückenlage, Füße hüftbreit nah am Po.', 'Hüfte hoch, bis der Körper von Knie bis Schulter eine Linie ist.', 'Halten und den Po so fest wie möglich anspannen. Ruhig weiteratmen.'], err: ['Hohlkreuz.', 'Luft anhalten.'] },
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
FIT.BODY = [['brust', 'Brustspannen'], ['bauch', 'Unterleibsziehen'], ['mittel', 'Mittelschmerz (seitlich)'], ['kopf', 'Kopfschmerzen'], ['bloat', 'Blähbauch'], ['haut', 'Hautunreinheiten'], ['hunger', 'Heißhunger'], ['ruecken', 'Rücken verspannt'], ['leiste', 'Leiste zwickt'], ['schnupfen', 'Erkältet']];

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
  { id: 'kefir', n: 'Laktosefreier Kefir 250 ml', c: 'sn', k: 150, p: 8, ico: '🥛' },
  { id: 'joghurt_lf', n: 'Laktosefreier Joghurt 150 g', c: 'sn', k: 100, p: 6, ico: '🥣' },
  { id: 'sojajoghurt', n: 'Sojajoghurt natur 150 g', c: 'sn', k: 72, p: 6, ico: '🥣' },
  { id: 'sauerkraut', n: 'Sauerkraut, 2 Gabeln (Kühlregal)', c: 'sn', k: 20, p: 1, ico: '🥬' },
  { id: 'kimchi', n: 'Kimchi, kleine Portion', c: 'sn', k: 25, p: 1, ico: '🌶️' },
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
/* Baukasten: Zutaten mit kcal und Eiweiß je angegebener Menge. Aus swoobii/fitness übernommen, für Sarah gefiltert:
   ohne Laktose (außer laktosefreie Varianten und gereiften Hartkäse) und ohne Zitrusfrüchte. */
FIT.BUILDER = [
  { id: 'base', t: 'Basis', items: [["Reis (60 g roh)", 215.0, 4.0], ["Vollkornnudeln (80 g)", 280.0, 11.0], ["Kartoffeln (300 g)", 230.0, 6.0], ["Sauerteigbrot (2 Scheiben)", 240.0, 8.0], ["Vollkorn-Wrap", 190.0, 6.0], ["Quinoa (60 g)", 220.0, 8.0], ["Couscous / Bulgur (60 g)", 210.0, 7.0], ["Gnocchi (250 g)", 380.0, 10.0], ["Haferflocken (60 g)", 225.0, 8.0], ["Süßkartoffel (250 g)", 215.0, 4.0], ["Vollkorntoast (2 Scheiben)", 140.0, 5.0], ["Semmel / Brötchen", 150.0, 5.0], ["Knäckebrot (3 Scheiben)", 110.0, 3.0], ["Tortellini frisch (250 g)", 650.0, 25.0], ["Maultaschen (2 Stück)", 400.0, 16.0], ["Reisnudeln (80 g)", 290.0, 5.0], ["Fladenbrot / Pita", 240.0, 8.0], ["Polenta (60 g)", 215.0, 5.0], ["Hirse (60 g)", 215.0, 6.0], ["Basmatireis (roh, 60 g)", 210.0, 5.0], ["Vollkornreis (roh, 60 g)", 210.0, 4.0], ["Jasminreis (roh, 60 g)", 210.0, 4.0], ["Risottoreis (roh, 60 g)", 210.0, 4.0], ["Wildreis-Mischung (roh, 60 g)", 213.0, 5.0], ["Reis gekocht (150 g)", 195.0, 4.0], ["Spaghetti (roh, 80 g)", 284.0, 10.0], ["Penne (roh, 80 g)", 284.0, 10.0], ["Dinkelnudeln (roh, 80 g)", 280.0, 11.0], ["Eiernudeln (roh, 80 g)", 304.0, 11.0], ["Lasagneplatten (roh, 80 g)", 284.0, 10.0], ["Glasnudeln (roh, 60 g)", 210.0, 0.1], ["Udon-Nudeln (frisch) (200 g)", 260.0, 8.0], ["Mie-Nudeln (roh, 60 g)", 222.0, 7.0], ["Soba-Nudeln (roh, 80 g)", 272.0, 11.0], ["Ravioli frisch (250 g)", 600.0, 22.0], ["Spätzle frisch (200 g)", 420.0, 15.0], ["Schupfnudeln (200 g)", 320.0, 8.0], ["Kartoffelpüree (200 g)", 180.0, 4.0], ["Pellkartoffeln (200 g)", 140.0, 4.0], ["Bratkartoffeln (200 g)", 280.0, 5.0], ["Pommes (Ofen) (150 g)", 240.0, 4.0], ["Kartoffelknödel (2 Stück, 150 g)", 180.0, 3.0], ["Semmelknödel (2 Stück, 150 g)", 285.0, 10.0], ["Rösti (150 g)", 240.0, 4.0], ["Kartoffelpuffer (2 Stück, 150 g)", 300.0, 4.0], ["Dinkelflocken (50 g)", 175.0, 6.0], ["Haferkleie (30 g)", 99.0, 5.0], ["Müsli ohne Zucker (60 g)", 216.0, 6.0], ["Cornflakes (30 g)", 112.0, 2.1], ["Porridge-Mix (60 g)", 222.0, 8.0], ["Buchweizen (roh, 60 g)", 204.0, 6.0], ["Grünkern (roh, 60 g)", 198.0, 7.0], ["Amaranth (roh, 60 g)", 222.0, 8.0], ["Gerstengraupen (roh, 60 g)", 210.0, 6.0], ["Freekeh (roh, 60 g)", 204.0, 8.0], ["Vollkornbrot (2 Scheiben, 100 g)", 220.0, 7.0], ["Roggenbrot (2 Scheiben, 100 g)", 210.0, 6.0], ["Dinkelbrot (2 Scheiben, 100 g)", 240.0, 8.0], ["Pumpernickel (1 Scheibe, 50 g)", 95.0, 2.8], ["Eiweißbrot (1 Scheibe, 50 g)", 130.0, 11.0], ["Ciabatta (80 g)", 208.0, 7.0], ["Baguette (80 g)", 208.0, 7.0], ["Vollkornbrötchen (1 Stück, 70 g)", 161.0, 6.0], ["Körnerbrötchen (1 Stück, 75 g)", 210.0, 8.0], ["Croissant (1 Stück, 60 g)", 246.0, 5.0], ["Bagel (1 Stück, 90 g)", 234.0, 9.0], ["Toastbrot hell (2 Scheiben, 50 g)", 130.0, 4.0], ["Burger-Bun (1 Stück, 70 g)", 189.0, 6.0], ["Tortilla Weizen (1 Stück, 60 g)", 180.0, 5.0], ["Naan (1 Stück, 90 g)", 261.0, 8.0], ["Reiswaffeln (2 Stück, 20 g)", 77.0, 1.6], ["Maiswaffeln (2 Stück, 20 g)", 76.0, 1.6], ["Zwieback (2 Stück, 20 g)", 78.0, 2.0], ["Pizzateig (125 g)", 325.0, 9.0], ["Blätterteig (50 g)", 195.0, 2.8], ["Mehl (Weizen 405) (30 g)", 104.0, 3.0], ["Dinkelvollkornmehl (30 g)", 99.0, 4.0], ["Speisestärke (10 g)", 35.0, 0.0], ["Paniermehl (20 g)", 72.0, 2.2]] },
  { id: 'prot', t: 'Eiweiß', items: [["Proteinpulver vegan (30 g)", 115, 22], ["Tofu (200 g)", 250.0, 28.0], ["Tempeh (150 g)", 290.0, 30.0], ["3 Eier", 230.0, 20.0], ["Linsen (60 g roh)", 210.0, 15.0], ["Kichererbsen (½ Dose)", 180.0, 10.0], ["Soja-Hack (50 g)", 170.0, 25.0], ["Lachs (150 g)", 300.0, 30.0], ["Kabeljau (150 g)", 120.0, 27.0], ["Hähnchen (150 g)", 165.0, 35.0], ["Edamame (150 g)", 180.0, 17.0], ["Leberkäse (1 dicke Scheibe, 150 g)", 440.0, 18.0], ["Gouda (30 g, gereift = praktisch laktosefrei)", 110.0, 8.0], ["Thunfisch im eigenen Saft (150 g)", 170.0, 38.0], ["Räucherlachs (100 g)", 180.0, 21.0], ["Garnelen (150 g)", 120.0, 27.0], ["Putenbrust (150 g)", 160.0, 35.0], ["Rinderhack (125 g)", 260.0, 25.0], ["Seitan (100 g)", 150.0, 25.0], ["Kidneybohnen (½ Dose)", 110.0, 8.0], ["Weiße Bohnen (½ Dose)", 120.0, 8.0], ["Räuchertofu (200 g)", 300.0, 32.0], ["Kochschinken (50 g)", 55.0, 10.0], ["Rinderhüftsteak (180 g)", 230.0, 40.0], ["Schweinefilet (150 g)", 165.0, 33.0], ["Forelle (150 g)", 180.0, 30.0], ["Sardinen (1 Dose, 90 g)", 190.0, 22.0], ["Ei (1 Stück, 60 g)", 82.0, 7.0], ["Eiklar (100 g)", 48.0, 11.0], ["Rote Linsen gekocht (150 g)", 174.0, 14.0], ["Belugalinsen (60 g roh) (60 g)", 204.0, 15.0], ["Schwarze Bohnen (½ Dose) (120 g)", 114.0, 8.0], ["Kichererbsen trocken (60 g)", 198.0, 11.0], ["Lupinen-Filets (100 g)", 200.0, 20.0], ["Sojabohnen gekocht (150 g)", 212.0, 19.0], ["Seidentofu (200 g)", 110.0, 11.0], ["Tofu geräuchert mit Mandeln (200 g)", 460.0, 36.0], ["Veggie-Burger-Patty (1 Stück, 113 g)", 271.0, 19.0], ["Veggie-Hack (TK) (125 g)", 238.0, 22.0], ["Veggie-Nuggets (100 g)", 220.0, 14.0], ["Falafel (4 Stück, 100 g)", 250.0, 8.0], ["Sojaschnetzel trocken (50 g)", 170.0, 25.0], ["Erbsenprotein-Hack (125 g)", 212.0, 24.0], ["Hähnchenschenkel ohne Haut (150 g)", 180.0, 29.0], ["Hähnchenbrust geräuchert (50 g)", 55.0, 11.0], ["Putenschnitzel (150 g)", 158.0, 34.0], ["Putenhack (125 g)", 188.0, 25.0], ["Rindersteak (Rumpsteak) (200 g)", 260.0, 44.0], ["Rinderhack mager 5 % (125 g)", 162.0, 26.0], ["Schweineschnitzel (150 g)", 162.0, 33.0], ["Schweinehack (125 g)", 325.0, 21.0], ["Gemischtes Hack (125 g)", 300.0, 24.0], ["Lammfilet (150 g)", 172.0, 30.0], ["Kalbsschnitzel (150 g)", 158.0, 32.0], ["Hirschgulasch (150 g)", 180.0, 32.0], ["Bratwurst (1 Stück, 100 g)", 300.0, 13.0], ["Wiener Würstchen (1 Paar = 100 g, 50 g)", 140.0, 6.0], ["Salami (20 g)", 76.0, 4.0], ["Kochschinken light (50 g)", 45.0, 10.0], ["Schwarzwälder Schinken (20 g)", 52.0, 5.0], ["Bacon (30 g)", 120.0, 4.0], ["Putenaufschnitt (50 g)", 50.0, 10.0], ["Corned Beef (50 g)", 70.0, 10.0], ["Pangasius (150 g)", 135.0, 22.0], ["Seelachs (150 g)", 120.0, 27.0], ["Alaska-Seelachs TK (150 g)", 114.0, 26.0], ["Thunfischsteak (150 g)", 165.0, 36.0], ["Makrele geräuchert (100 g)", 230.0, 19.0], ["Hering in Tomatensauce (100 g)", 180.0, 14.0], ["Matjes (100 g)", 250.0, 16.0], ["Zander (150 g)", 126.0, 28.0], ["Dorade (150 g)", 180.0, 30.0], ["Wolfsbarsch (150 g)", 150.0, 28.0], ["Tintenfischringe (150 g)", 120.0, 24.0], ["Muscheln (ohne Schale) (150 g)", 128.0, 18.0], ["Lachs TK (125 g)", 250.0, 25.0], ["Fischstäbchen (5 Stück, 150 g)", 300.0, 18.0], ["Thunfisch in Öl (abgetropft) (100 g)", 200.0, 25.0], ["Proteinriegel (1 Stück, 60 g)", 210.0, 20.0], ["Veganes Proteinpulver (30 g)", 114.0, 22.0], ["Casein (30 g)", 108.0, 24.0], ["Hanfsamen geschält (20 g)", 118.0, 6.0], ["Linsennudeln (80 g) (80 g)", 272.0, 20.0], ["Kichererbsennudeln (80 g) (80 g)", 280.0, 17.0], ["Edamamenudeln (80 g) (80 g)", 272.0, 35.0]] },
  { id: 'veg', t: 'Gemüse', items: [["Brokkoli", 50.0, 4.0], ["Paprika & Zucchini", 50.0, 2.0], ["Spinat", 30.0, 3.0], ["Salat & Gurke", 25.0, 1.0], ["Tomaten", 30.0, 1.0], ["Pilze", 30.0, 4.0], ["Ofengemüse-Mix", 90.0, 3.0], ["Erbsen (100 g)", 80.0, 5.0], ["Zwiebel", 40.0, 1.0], ["Karotten (150 g)", 55.0, 1.0], ["Blumenkohl", 50.0, 4.0], ["Rosenkohl", 60.0, 5.0], ["Grüne Bohnen", 50.0, 3.0], ["Mais (½ Dose)", 100.0, 3.0], ["Aubergine", 40.0, 2.0], ["Kürbis (200 g)", 60.0, 2.0], ["Rotkohl", 40.0, 2.0], ["Sauerkraut", 30.0, 2.0], ["Lauch", 35.0, 2.0], ["Fenchel", 35.0, 2.0], ["Spargel (250 g)", 50.0, 5.0], ["Rote Bete (150 g)", 65.0, 2.0], ["Kohlrabi", 30.0, 2.0], ["Kimchi (100 g)", 25.0, 2.0], ["Sauerkraut frisch aus dem Kühlregal (100 g)", 20.0, 1.0], ["Gurke (150 g)", 21.0, 0.9], ["Tomate (1 Stück, 120 g)", 22.0, 1.1], ["Cocktailtomaten (150 g)", 30.0, 1.5], ["Paprika rot (1 Stück, 150 g)", 46.0, 1.5], ["Paprika gelb (1 Stück, 150 g)", 40.0, 1.5], ["Paprika grün (1 Stück, 150 g)", 30.0, 1.4], ["Zucchini (200 g)", 34.0, 2.4], ["Eisbergsalat (100 g)", 14.0, 0.9], ["Kopfsalat (100 g)", 13.0, 1.3], ["Rucola (50 g)", 12.0, 1.3], ["Feldsalat (75 g)", 16.0, 1.5], ["Romanasalat (100 g)", 17.0, 1.2], ["Radicchio (75 g)", 17.0, 1.1], ["Chicorée (100 g)", 17.0, 1.3], ["Babyspinat (75 g)", 17.0, 2.2], ["Mangold (150 g)", 28.0, 2.7], ["Grünkohl (150 g)", 74.0, 6.0], ["Wirsing (150 g)", 40.0, 3.0], ["Weißkohl (150 g)", 38.0, 1.9], ["Spitzkohl (150 g)", 36.0, 2.2], ["Chinakohl (150 g)", 20.0, 1.8], ["Pak Choi (150 g)", 20.0, 2.2], ["Romanesco (200 g)", 62.0, 6.0], ["Brokkolini (150 g)", 52.0, 4.0], ["Champignons (150 g)", 33.0, 5.0], ["Braune Champignons (150 g)", 33.0, 4.0], ["Austernpilze (150 g)", 50.0, 5.0], ["Shiitake (100 g)", 34.0, 2.2], ["Pfifferlinge (150 g)", 48.0, 2.2], ["Kräuterseitlinge (150 g)", 52.0, 3.0], ["Steinpilze (100 g)", 26.0, 4.0], ["Rote Zwiebel (1 Stück, 80 g)", 32.0, 0.9], ["Frühlingszwiebeln (50 g)", 16.0, 0.9], ["Schalotten (40 g)", 29.0, 1.0], ["Knoblauch (2 Zehen, 6 g)", 9.0, 0.4], ["Ingwer (10 g)", 8.0, 0.2], ["Staudensellerie (100 g)", 16.0, 0.7], ["Knollensellerie (150 g)", 63.0, 2.2], ["Pastinake (150 g)", 112.0, 1.8], ["Petersilienwurzel (100 g)", 55.0, 2.3], ["Steckrübe (150 g)", 56.0, 1.6], ["Rettich (100 g)", 18.0, 0.6], ["Radieschen (100 g)", 16.0, 0.7], ["Rote Bete gekocht (150 g)", 66.0, 2.5], ["Topinambur (150 g)", 110.0, 3.0], ["Schwarzwurzeln (150 g)", 90.0, 2.1], ["Möhren gerieben (100 g)", 41.0, 0.9], ["Butternutkürbis (200 g)", 90.0, 2.0], ["Hokkaido-Kürbis (200 g)", 126.0, 3.0], ["Zuckerschoten (100 g)", 42.0, 2.8], ["Brechbohnen (150 g)", 46.0, 2.7], ["Dicke Bohnen (100 g)", 88.0, 8.0], ["Erbsen TK (100 g)", 77.0, 5.0], ["Mais Kolben (1 Kolben, 150 g)", 144.0, 5.0], ["Spargel grün (250 g)", 50.0, 6.0], ["Spargel weiß (250 g)", 45.0, 5.0], ["Artischockenherzen (100 g)", 47.0, 3.0], ["Okra (100 g)", 33.0, 1.9], ["Sojasprossen (100 g)", 30.0, 3.0], ["Kresse (10 g)", 3.0, 0.3], ["Oliven grün (30 g)", 44.0, 0.3], ["Oliven schwarz (30 g)", 34.0, 0.2], ["Getrocknete Tomaten (20 g)", 52.0, 2.8], ["Kapern (10 g)", 2.0, 0.2], ["Essiggurken (100 g)", 18.0, 0.5], ["Peperoni eingelegt (30 g)", 8.0, 0.3], ["Jalapeños (20 g)", 6.0, 0.2], ["Chilischote (10 g)", 4.0, 0.2], ["Rosenkohl TK (150 g)", 62.0, 5.0], ["Kohlrabi roh (150 g)", 40.0, 2.5], ["Blattspinat TK (200 g)", 46.0, 5.0], ["Rahmspinat TK (200 g)", 140.0, 6.0], ["Tomaten passiert (200 g)", 64.0, 2.8], ["Tomaten gehackt (Dose) (200 g)", 42.0, 2.2], ["Tomatenmark (30 g)", 25.0, 1.3], ["Rotkohl aus dem Glas (150 g)", 96.0, 1.8], ["Suppengemüse (150 g)", 45.0, 1.8], ["Wokgemüse TK (200 g)", 60.0, 4.0], ["Kaiserschoten TK (150 g)", 52.0, 4.0], ["Pfannengemüse mediterran TK (200 g)", 90.0, 3.0], ["Kartoffeln mehligkochend (200 g)", 144.0, 4.0]] },
  { id: 'extra', t: 'Soße & Extras', items: [["Olivenöl (1 EL)", 90.0, 0.0], ["Tomatensauce", 70.0, 2.0], ["Pesto (1 EL)", 80.0, 1.0], ["Erdnusssauce", 140.0, 5.0], ["Hummus (50 g)", 150.0, 4.0], ["Parmesan (20 g, gereift = praktisch laktosefrei)", 80.0, 7.0], ["Sojasauce", 10.0, 1.0], ["Kokosmilch light (100 ml)", 75.0, 1.0], ["Nüsse/Kerne (20 g)", 120.0, 4.0], ["Avocado (½)", 120.0, 1.0], ["Senf", 10.0, 0.0], ["Oatly Haferdrink (250 ml)", 115.0, 3.0], ["Alpro Mandeldrink (250 ml)", 60.0, 1.0], ["Rapsöl (1 EL)", 90.0, 0.0], ["Mayonnaise (1 EL)", 100.0, 0.0], ["Ketchup (1 EL)", 20.0, 0.0], ["Tahin (1 EL)", 90.0, 3.0], ["Ajvar (1 EL)", 25.0, 0.0], ["Salsa", 25.0, 1.0], ["Guacamole (50 g)", 80.0, 1.0], ["Balsamico (1 EL)", 15.0, 0.0], ["Sweet-Chili-Sauce (1 EL)", 35.0, 0.0], ["BBQ-Sauce (1 EL)", 25.0, 0.0], ["Weißweinessig (1 EL, 15 ml)", 3.0, 0.0], ["Rotweinessig (1 EL, 15 ml)", 3.0, 0.0], ["Apfelessig (1 EL, 15 ml)", 3.0, 0.0], ["Branntweinessig (1 EL, 15 ml)", 3.0, 0.0], ["Reisessig (1 EL, 15 ml)", 3.0, 0.0], ["Balsamico bianco (1 EL, 15 ml)", 9.0, 0.0], ["Balsamico-Creme (1 EL, 15 ml)", 27.0, 0.1], ["Kräuteressig (1 EL, 15 ml)", 3.0, 0.0], ["Himbeeressig (1 EL, 15 ml)", 4.0, 0.0], ["Leinöl (1 EL, 10 ml)", 82.0, 0.0], ["Sesamöl (1 EL, 10 ml)", 82.0, 0.0], ["Walnussöl (1 EL, 10 ml)", 82.0, 0.0], ["Kokosöl (1 EL, 10 g)", 90.0, 0.0], ["Sonnenblumenöl (1 EL, 10 ml)", 82.0, 0.0], ["Kürbiskernöl (1 EL, 10 ml)", 82.0, 0.0], ["Vinaigrette (Essig-Öl) (2 EL, 30 ml)", 84.0, 0.0], ["Remoulade (1 EL, 15 g)", 75.0, 0.1], ["Mayonnaise light (1 EL, 15 g)", 42.0, 0.1], ["Senf mittelscharf (1 TL, 10 g)", 9.0, 0.6], ["Dijon-Senf (1 TL, 10 g)", 15.0, 0.7], ["Süßer Senf (1 TL, 10 g)", 15.0, 0.4], ["Meerrettich (1 TL, 10 g)", 7.0, 0.2], ["Currypaste rot (1 EL, 15 g)", 18.0, 0.4], ["Harissa (1 TL, 10 g)", 10.0, 0.2], ["Sriracha (1 TL, 10 g)", 10.0, 0.1], ["Teriyaki-Sauce (1 EL, 15 ml)", 14.0, 0.6], ["Hoisin-Sauce (1 EL, 15 g)", 33.0, 0.5], ["Fischsauce (1 TL, 10 ml)", 4.0, 0.5], ["Miso-Paste (1 EL, 15 g)", 30.0, 1.8], ["Gemüsebrühe (Pulver) (1 TL, 5 g)", 10.0, 0.4], ["Tomatenketchup zuckerreduziert (1 EL, 15 g)", 9.0, 0.2], ["Hollandaise (50 ml)", 150.0, 0.8], ["Bratensoße (100 ml)", 50.0, 1.0], ["Pesto rosso (1 EL, 15 g)", 57.0, 0.7], ["Tomatensauce Basilikum (Glas) (125 g)", 75.0, 2.0], ["Kokosmilch (100 ml) (100 ml)", 180.0, 1.6], ["Pflanzliche Kochsahne (50 ml)", 75.0, 0.4], ["Ahornsirup (1 TL, 10 ml)", 26.0, 0.0], ["Agavendicksaft (1 TL, 10 ml)", 31.0, 0.0], ["Zucker (1 TL, 5 g)", 20.0, 0.0], ["Marmelade (1 EL, 20 g)", 50.0, 0.1], ["Nutella (1 EL, 15 g)", 81.0, 0.9], ["Hummus Paprika (50 g)", 140.0, 3.0], ["Baba Ganoush (50 g)", 75.0, 1.2]] },
  { id: 'top', t: 'Obst & Toppings', items: [["Banane", 100.0, 1.0], ["Apfel", 80.0, 0.0], ["Beeren (100 g)", 45.0, 1.0], ["Chiasamen (10 g)", 50.0, 2.0], ["Leinsamen (10 g)", 55.0, 2.0], ["Erdnussbutter (15 g)", 90.0, 4.0], ["Honig (1 TL)", 22.0, 0.0], ["Backkakao (5 g)", 18.0, 1.0], ["Rosinen (20 g)", 60.0, 0.0], ["Kokosraspeln (10 g)", 65.0, 1.0], ["Kürbiskerne (20 g)", 115.0, 6.0], ["Sesam (10 g)", 60.0, 2.0], ["Granola (40 g)", 180.0, 4.0], ["Dunkle Schokolade (20 g)", 110.0, 2.0]] },
  { id: 'obst', t: 'Obst', items: [["Birne (1 Stück, 170 g)", 94.0, 0.7], ["Kiwi (1 Stück, 75 g)", 44.0, 0.8], ["Mango (200 g)", 120.0, 1.6], ["Ananas (150 g)", 75.0, 0.8], ["Papaya (150 g)", 64.0, 0.8], ["Melone (Honig) (200 g)", 72.0, 1.0], ["Wassermelone (300 g)", 90.0, 1.8], ["Weintrauben (125 g)", 86.0, 0.9], ["Kirschen (150 g)", 94.0, 1.5], ["Erdbeeren (150 g)", 48.0, 1.1], ["Himbeeren (125 g)", 54.0, 1.6], ["Heidelbeeren (125 g)", 52.0, 0.8], ["Brombeeren (125 g)", 54.0, 1.5], ["Johannisbeeren (100 g)", 44.0, 1.1], ["Stachelbeeren (100 g)", 44.0, 0.8], ["Beerenmischung TK (150 g)", 68.0, 1.5], ["Pfirsich (1 Stück, 150 g)", 62.0, 1.2], ["Nektarine (1 Stück, 150 g)", 66.0, 1.5], ["Aprikose (1 Stück, 50 g)", 22.0, 0.5], ["Pflaumen (150 g)", 70.0, 0.9], ["Zwetschgen (150 g)", 75.0, 0.9], ["Granatapfelkerne (75 g)", 56.0, 1.3], ["Feigen frisch (2 Stück, 100 g)", 63.0, 1.3], ["Datteln getrocknet (3 Stück, 30 g)", 85.0, 0.8], ["Feigen getrocknet (30 g)", 75.0, 1.0], ["Aprikosen getrocknet (30 g)", 72.0, 1.0], ["Pflaumen getrocknet (30 g)", 69.0, 0.7], ["Cranberrys getrocknet (20 g)", 66.0, 0.0], ["Apfelchips (20 g)", 68.0, 0.3], ["Mangostreifen getrocknet (30 g)", 96.0, 0.6], ["Physalis (50 g)", 26.0, 0.9], ["Litschis (100 g)", 66.0, 0.8], ["Passionsfrucht (1 Stück, 40 g)", 39.0, 0.9], ["Kaki (1 Stück, 200 g)", 140.0, 1.2], ["Banane klein (1 Stück, 80 g)", 74.0, 0.9], ["Apfel groß (1 Stück, 200 g)", 108.0, 0.6], ["Rhabarber (150 g)", 21.0, 0.9], ["Apfelmus ungesüßt (100 g)", 60.0, 0.3], ["Pfirsiche in Saft (Dose) (120 g)", 60.0, 0.6], ["Ananas in Saft (Dose) (120 g)", 66.0, 0.5], ["Kokosnuss frisch (30 g)", 106.0, 1.0], ["Sauerkirschen (Glas) (100 g)", 60.0, 0.7], ["Quitte (150 g)", 86.0, 0.6], ["Holunderbeeren (50 g)", 36.0, 0.3]] },
  { id: 'milk', t: 'Milch & Käse', items: [["Laktosefreier Joghurt 3,5 % (150 g)", 100, 6], ["Laktosefreier Magerquark (250 g)", 170, 30], ["Laktosefreier Kefir (250 ml)", 150, 8], ["Laktosefreier Frischkäse (30 g)", 70, 2], ["Laktosefreier Mozzarella (125 g)", 280, 22], ["Laktosefreie Kochsahne 15 % (50 ml)", 80, 1], ["Laktosefreie Butter (10 g)", 74, 0], ["Haferdrink (250 ml)", 115, 1], ["Laktosefreie Milch 1,5 % (250 ml)", 118.0, 8.0], ["Sojajoghurt natur (150 g)", 72.0, 6.0], ["Emmentaler (1 Scheibe, 30 g, gereift = praktisch laktosefrei)", 114.0, 8.0], ["Bergkäse (30 g, gereift = praktisch laktosefrei)", 120.0, 8.0], ["Edamer (1 Scheibe, 30 g)", 99.0, 8.0], ["Tilsiter (30 g)", 108.0, 8.0], ["Grana Padano (20 g)", 78.0, 7.0], ["Pecorino (20 g)", 78.0, 5.0], ["Ayran (250 ml)", 88.0, 4.0], ["Ghee (10 g)", 90.0, 0.0], ["Margarine (10 g)", 72.0, 0.0]] },
  { id: 'nuss', t: 'Nüsse & Samen', items: [["Mandeln (30 g)", 180.0, 6.0], ["Walnüsse (30 g)", 198.0, 4.0], ["Haselnüsse (30 g)", 192.0, 4.0], ["Cashews (30 g)", 171.0, 5.0], ["Erdnüsse geröstet (30 g)", 177.0, 8.0], ["Pistazien (30 g)", 174.0, 6.0], ["Paranüsse (20 g)", 134.0, 2.8], ["Macadamia (20 g)", 144.0, 1.6], ["Pekannüsse (20 g)", 140.0, 1.8], ["Pinienkerne (15 g)", 100.0, 2.1], ["Sonnenblumenkerne (20 g)", 118.0, 4.0], ["Studentenfutter (30 g)", 144.0, 4.0], ["Nussmix ungesalzen (30 g)", 186.0, 5.0], ["Mandelmus (15 g)", 93.0, 4.0], ["Cashewmus (15 g)", 90.0, 2.9], ["Haselnussmus (15 g)", 98.0, 2.2], ["Erdnussbutter crunchy (15 g)", 90.0, 4.0], ["Gemahlene Mandeln (20 g)", 120.0, 4.0], ["Mandelblättchen (10 g)", 60.0, 2.1], ["Kokosmus (15 g)", 104.0, 1.1], ["Flohsamenschalen (10 g)", 20.0, 0.2], ["Leinsamen geschrotet (15 g)", 78.0, 3.0], ["Erdnussmehl entölt (20 g)", 78.0, 10.0], ["Sesam geröstet (10 g)", 60.0, 1.8]] },
  { id: 'herb', t: 'Kräuter & Gewürze', items: [["Petersilie (10 g)", 5.0, 0.4], ["Schnittlauch (10 g)", 3.0, 0.3], ["Basilikum (10 g)", 4.0, 0.3], ["Koriander (10 g)", 2.0, 0.2], ["Dill (10 g)", 4.0, 0.3], ["Minze (10 g)", 5.0, 0.4], ["Rosmarin (2 g)", 3.0, 0.1], ["Thymian (2 g)", 2.0, 0.1], ["Oregano getrocknet (2 g)", 5.0, 0.2], ["Paprikapulver (1 TL, 3 g)", 9.0, 0.4], ["Currypulver (1 TL, 3 g)", 10.0, 0.4], ["Kreuzkümmel (1 TL, 3 g)", 11.0, 0.5], ["Kurkuma (1 TL, 3 g)", 10.0, 0.3], ["Zimt (1 TL, 3 g)", 8.0, 0.1], ["Hefeflocken (2 EL, 10 g)", 34.0, 5.0], ["Pfeffer & Salz (2 g)", 0.0, 0.0], ["Chiliflocken (1 g)", 3.0, 0.1], ["Knoblauchpulver (2 g)", 7.0, 0.3], ["Italienische Kräuter TK (10 g)", 4.0, 0.3], ["Garam Masala (1 TL, 3 g)", 11.0, 0.4], ["Vanille / Vanillezucker (1 TL, 4 g)", 16.0, 0.0]] },
  { id: 'drink', t: 'Getränke', items: [["Kaffee schwarz (1 Tasse, 200 ml)", 4.0, 0.4], ["Espresso (30 ml)", 1.0, 0.0], ["Latte mit Oatly (300 ml)", 105.0, 2.4], ["Cappuccino mit Oatly (200 ml)", 60.0, 1.2], ["Tee ungesüßt (250 ml)", 2.0, 0.0], ["Apfelsaft (200 ml)", 92.0, 0.2], ["Apfelschorle (330 ml)", 79.0, 0.3], ["Multivitaminsaft (200 ml)", 100.0, 0.6], ["Smoothie (250 ml)", 138.0, 1.5], ["Cola (1 Dose, 330 ml)", 139.0, 0.0], ["Cola Zero (1 Dose, 330 ml)", 0.0, 0.0], ["Limonade (330 ml)", 132.0, 0.0], ["Eistee (330 ml)", 99.0, 0.0], ["Energydrink (1 Dose, 250 ml)", 112.0, 0.0], ["Energydrink zuckerfrei (1 Dose, 250 ml)", 8.0, 0.0], ["Bier (500 ml)", 215.0, 2.5], ["Alkoholfreies Bier (500 ml)", 130.0, 2.0], ["Radler (500 ml)", 190.0, 1.5], ["Weißwein (150 ml)", 105.0, 0.1], ["Rotwein (150 ml)", 112.0, 0.1], ["Sekt (100 ml)", 85.0, 0.2], ["Aperol Spritz (200 ml)", 140.0, 0.0], ["Gin Tonic (250 ml)", 175.0, 0.0], ["Proteindrink (Fertig) (1 Flasche, 330 ml)", 165.0, 25.0], ["Sojadrink ungesüßt (250 ml)", 82.0, 8.0], ["Haferdrink Barista (250 ml)", 145.0, 2.5], ["Kokoswasser (330 ml)", 59.0, 0.7], ["Kombucha (330 ml)", 50.0, 0.0], ["Mineralwasser (500 ml)", 0.0, 0.0]] },
  { id: 'snack', t: 'Snacks & Süßes', items: [["Zartbitterschokolade 70 % (20 g)", 115, 2], ["Sorbet (1 Kugel, 50 g)", 60, 0], ["Laktosefreies Eis (1 Kugel, 50 g)", 100, 2], ["Zartbitter 85 % (20 g)", 118.0, 2.0], ["Gummibärchen (25 g)", 85.0, 1.8], ["Müsliriegel (1 Stück, 25 g)", 100.0, 1.5], ["Reiswaffel mit Schokolade (1 Stück, 17 g)", 82.0, 1.2], ["Chips (30 g)", 160.0, 1.8], ["Erdnussflips (30 g)", 156.0, 4.0], ["Salzstangen (30 g)", 114.0, 3.0], ["Popcorn gesalzen (30 g)", 144.0, 2.7], ["Tortilla-Chips (30 g)", 147.0, 2.1], ["Apfelkuchen (1 Stück, 120 g)", 288.0, 4.0], ["Rührkuchen (1 Stück, 80 g)", 320.0, 4.0], ["Berliner / Krapfen (1 Stück, 70 g)", 252.0, 4.0], ["Zimtschnecke (1 Stück, 90 g)", 342.0, 6.0], ["Brownie (1 Stück, 60 g)", 264.0, 3.0], ["Muffin (1 Stück, 90 g)", 360.0, 5.0], ["Lebkuchen (1 Stück, 40 g)", 152.0, 2.2], ["Spekulatius (3 Stück, 20 g)", 94.0, 1.2], ["Dominosteine (3 Stück, 30 g)", 120.0, 1.2], ["Stollen (1 Scheibe, 60 g)", 240.0, 4.0], ["Plätzchen (3 Stück, 30 g)", 144.0, 1.6], ["Marzipan (20 g)", 94.0, 1.6], ["Fruchtgummi vegan (25 g)", 82.0, 0.1], ["Waffel (1 Stück, 60 g)", 198.0, 4.0], ["Pfannkuchen (1 Stück, 120 g)", 240.0, 8.0], ["Kaiserschmarrn (250 g)", 525.0, 18.0], ["Grießbrei (250 g)", 250.0, 10.0], ["Proteinchips (30 g)", 120.0, 12.0], ["Protein-Cookie (1 Stück, 75 g)", 285.0, 16.0], ["Edamame gesalzen (Snack) (100 g)", 120.0, 11.0]] },
  { id: 'fert', t: 'Fertig & Tiefkühl', items: [["Frühlingsrollen TK (4 Stück, 100 g)", 220.0, 5.0], ["Gyoza TK (150 g)", 285.0, 10.0], ["Tütensuppe Asia-Nudeln (1 Packung, 70 g)", 315.0, 6.0], ["Linseneintopf (Dose) (400 g)", 340.0, 20.0], ["Erbseneintopf (Dose) (400 g)", 320.0, 20.0], ["Chili con Carne (Dose) (400 g)", 400.0, 28.0], ["Ravioli (Dose) (400 g)", 340.0, 12.0], ["Tomatensuppe (300 ml)", 150.0, 4.0], ["Kürbissuppe (300 ml)", 165.0, 3.0], ["Rahmgemüse TK (250 g)", 175.0, 6.0], ["Kroketten (150 g)", 270.0, 4.0], ["Kartoffelwedges (150 g)", 225.0, 4.0], ["Rahmspinat mit Ei (250 g)", 188.0, 12.0], ["Wrap belegt (Bäcker) (1 Stück, 200 g)", 440.0, 18.0], ["Sandwich Thunfisch (1 Stück, 180 g)", 414.0, 20.0], ["Sushi (8 Stück Maki) (200 g)", 300.0, 9.0], ["Onigiri (1 Stück, 110 g)", 187.0, 4.0], ["Salat-Bowl Fertig (300 g)", 360.0, 15.0], ["Overnight Oats Fertig (250 g)", 350.0, 14.0], ["Protein-Overnight-Oats (250 g)", 350.0, 25.0], ["Fertig-Porridge Becher (1 Becher, 70 g)", 259.0, 8.0]] }
];

/* Darm-Plus: drei einfache Tagesziele statt Ballaststoff-Gramm zählen. Erkannt automatisch aus den Einträgen (auch aus Rezept-Zutaten).
   Fermentiert laktosefrei: laktosefreier Joghurt/Kefir, Sojajoghurt, Sauerkraut, Kimchi, Miso, Tempeh. */
FIT.GUT = {
  goals: [
    { id: 'b', t: 'Ballaststoff-Basis', s: 'Hafer, Hülsenfrüchte, Vollkorn, Chia- oder Leinsamen', idea: 'Ballaststoffe: Overnight Oats, Edamame, Linsen oder ein Vollkornbrot.', kw: ['linsen', 'bohnen', 'kichererbs', 'erbsen', 'edamame', 'hafer', 'oats', 'porridge', 'müsli', 'muesli', 'granola', 'vollkorn', 'leinsamen', 'chia', 'quinoa', 'buchweizen', 'hirse', 'soba', 'roggen', 'tempeh', 'hummus', 'flohsamen', 'couscous', 'süßkartoffel'] },
    { id: 'c', t: 'Bunt', s: 'Mindestens 3 verschiedene Gemüse- oder Obstsorten', idea: 'Bunt: Himbeeren ins Frühstück, Gurke als Snack oder Brokkoli zum Abendessen.', kw: null },
    { id: 'f', t: 'Fermentiert', s: 'Laktosefreier Joghurt oder Kefir, Sojajoghurt, Sauerkraut, Kimchi, Miso', idea: 'Fermentiert: ein laktosefreier Joghurt, ein Glas laktosefreier Kefir oder Miso-Suppe.', kw: ['kefir', 'joghurt', 'quark', 'sauerkraut', 'kimchi', 'tempeh', 'miso', 'kombucha'] }
  ],
  plants: ['gemüse', 'salat', 'tomate', 'paprika', 'zucchini', 'brokkoli', 'spinat', 'karotte', 'möhre', 'gurke', 'zwiebel', 'pilz', 'champignon', 'kohl', 'blumenkohl', 'aubergine', 'kürbis', 'erbsen', 'mais', 'bohnen', 'lauch', 'fenchel', 'spargel', 'rote bete', 'sellerie', 'rucola', 'pak choi', 'edamame', 'avocado', 'oliven', 'süßkartoffel', 'frühlingszwiebel', 'apfel', 'banane', 'beeren', 'himbeer', 'heidelbeer', 'erdbeer', 'birne', 'kiwi', 'mango', 'ananas', 'trauben', 'kirschen', 'pflaume', 'pfirsich', 'melone', 'obst', 'sauerkraut', 'kimchi', 'nori', 'ingwer'],
  tips: [
    ['Ziel etwa 30 g Ballaststoffe am Tag', 'Ohne Zählen: Overnight Oats bringen ca. 7 g, eine Portion Linsen oder Edamame 8–10 g, 1 TL Chiasamen ca. 2 g, Himbeeren sind mit 125 g fast 6 g dabei. Gemüse macht den Rest.'],
    ['Eiweiß und Ballaststoffe in einem', 'Edamame, Linsen-Dal, Kichererbsen im Couscous-Salat und Hafer mit laktosefreiem Quark zahlen auf beide Ziele ein.'],
    ['Vielfalt schlägt Menge', 'Je mehr verschiedene Pflanzen pro Woche, desto vielfältiger die Darmbakterien. Kräuter, Gewürze, Nüsse und Samen zählen mit.'],
    ['Abgekühlter Reis, Kartoffeln, Nudeln', 'Beim Abkühlen entsteht resistente Stärke, die Darmbakterien lieben. Deine kalten Meal-Prep-Bowls und der Soba-Salat zählen also doppelt.'],
    ['Fermentiert ohne Laktose', 'Laktosefreier Joghurt und Kefir haben dieselben Kulturen. Sauerkraut nur aus dem Kühlregal hat noch lebende Kulturen. Miso nicht kochen lassen.'],
    ['Langsam steigern und trinken', 'Mehr Ballaststoffe am besten über 2–3 Wochen steigern, sonst bläht es. Dazu genug trinken.'],
    ['Darm, Zyklus und Stimmung', 'In der zweiten Zyklushälfte reagiert der Bauch bei vielen empfindlicher (Blähbauch). Dann lieber gegarte statt roher Hülsenfrüchte und warme Mahlzeiten.']
  ]
};

/* Schlaf: Abendroutine und Fakten für unruhige Nächte (aus swoobii/fitness übernommen, angepasst). */
FIT.SLEEP = {
  caffeineCutoff: 14, // Kaffee, Matcha, schwarzer Tee danach: Hinweis
  evening: [
    { id: 'park', t: 'Gedanken parken', s: 'Früh am Abend, nicht im Bett: 5–10 Minuten aufschreiben, was im Kopf kreist (Uni, Arbeit, Termine), und zu jedem Punkt einen nächsten kleinen Schritt oder „heute nicht lösbar“. Danach ist es für heute erledigt.', from: 17 },
    { id: 'dim', t: 'Runterfahren', s: 'Etwa 1 Stunde vor dem Schlafen: Licht dimmen, Lernsachen weg, Handy leiser. Duschen, lesen, die Abend-Einheit oder Beine an die Wand. Nur ein Signal an den Körper.', from: 20 },
    { id: 'tired', t: 'Erst ins Bett, wenn du müde bist', s: 'Müde heißt: Augen werden schwer. Nicht ins Bett, nur weil es „Zeit ist“. Liegst du lange wach, kurz aufstehen und etwas Ruhiges bei gedimmtem Licht machen.', from: 21 }
  ],
  facts: [
    'Eine schlechte Nacht ist unangenehm, aber nicht gefährlich. Der Körper holt fehlenden Tiefschlaf in der nächsten Nacht von selbst nach.',
    'Fast alle schätzen nachts ihre Wachzeit länger ein, als sie war. Vermutlich hast du mehr geschlafen, als es sich anfühlt.',
    'Ruhiges Liegen mit geschlossenen Augen erholt auch. Du musst nicht schlafen, damit die Nacht etwas bringt.',
    'Schlaf lässt sich nicht erzwingen. Je mehr man es versucht, desto wacher wird man.',
    'Vor den sensiblen Tagen im Zyklus schlafen viele unruhiger. Das ist normal und geht vorbei.',
    'Auch vor einer Prüfung reicht eine kürzere Nacht für einen guten Tag. Das Gelernte bleibt.'
  ]
};

/* Psyche (aus swoobii/fitness übernommen, für Sarah angepasst): Gefühlswelle reiten, Werkzeuge, Wissen, Sätze, Hilfe. */
FIT.PSY = {
  waveKinds: [['gefuehl', 'Starkes Gefühl', 'Wut, Traurigkeit, Gereiztheit, Stress'], ['hunger', 'Heißhunger', 'Drang nach Süßem, vor allem abends'], ['stress', 'Prüfungsstress', 'Kopf voll, Herz klopft']],
  wave: {
    gefuehl: ['Lass das Gefühl da sein. Du musst gerade nichts damit machen.', 'Wo spürst du es im Körper? Beschreib es nur, ohne es wegzumachen.', 'Atme länger aus als ein.', 'Ein Gefühl ist wie eine Welle: Sie steigt, erreicht einen Gipfel und fällt von allein.', 'Du musst jetzt nicht antworten, keine Nachricht schreiben, nichts entscheiden.', 'Gefühle sind Informationen, keine Befehle.', 'Wenn es die sensible Zyklusphase ist: Das Gefühl ist echt, die Lautstärke ist hormonell aufgedreht.', 'Du machst gerade genau das Richtige: kurz innehalten.'],
    hunger: ['Der Drang ist da. Du musst ihm nicht sofort folgen und ihn auch nicht verbieten.', 'Wo spürst du ihn? Mund, Bauch, Kopf? Nur beobachten.', 'Trink ein Glas Wasser, ganz langsam.', 'Heißhunger steigt wie eine Welle und sinkt meist nach 10–20 Minuten wieder.', 'Frag dich: Hunger, Müdigkeit, Stress oder Langeweile?', 'Hast du heute genug gegessen und genug Eiweiß? Oft ist das der eigentliche Grund.', 'Wenn du danach noch Lust hast: Genieß es bewusst. Dafür ist das Genuss-Budget da.'],
    stress: ['Füße auf den Boden. Spür, wie du getragen wirst.', 'Atme 4 Sekunden ein, 6 Sekunden aus.', 'Du musst nicht alles heute schaffen. Nur den nächsten kleinen Schritt.', 'Das Herzklopfen ist Energie, keine Gefahr.', 'Was ist die eine Sache, die du in den nächsten 25 Minuten machst?', 'Du hast schon viele Prüfungen geschafft.']
  },
  learn: ['Das Gefühl ist leiser geworden, ohne dass ich etwas tun musste.', 'Ich kann starke Gefühle aushalten.', 'Der Drang ging vorbei.'],
  tools: [
    { id: 'label', t: 'Gefühle benennen', s: 'Name it to tame it', b: ['Sag dir innerlich so genau wie möglich, was du fühlst: nicht nur „schlecht“, sondern z. B. „enttäuscht und müde“.', 'Allein das Benennen macht Gefühle oft eine Stufe leiser.', 'Dein Tagebuch ist genau dafür da.'] },
    { id: 'pause', t: 'Erst atmen, dann antworten', s: 'Für gereizte Momente', b: ['Merkst du, dass du gleich scharf reagierst: 3 lange Atemzüge, bevor du etwas sagst oder schreibst.', 'Sag ruhig: „Ich brauche kurz, ich melde mich gleich.“', 'Nachrichten in starken Gefühlen erst als Entwurf speichern und später lesen.'] },
    { id: 'talk', t: 'Offen sagen, wie es dir geht', s: 'Gerade an sensiblen Tagen', b: ['Ein Satz reicht: „Ich bin heute dünnhäutiger, es liegt nicht an dir.“', 'Sag, was dir hilft: Ruhe, eine Umarmung, ein Spaziergang zusammen.', 'Konfliktthemen lieber auf einen besseren Tag legen.'] },
    { id: 'postpone', t: 'Grübel-Termin', s: 'Kreisende Gedanken auf später verschieben', b: ['Lege dir einen festen 15-Minuten-Termin am Nachmittag fest, nicht abends.', 'Taucht vorher etwas auf: „Das kommt in den Termin.“ Dann zurück zum Tag.', 'Im Termin merkst du oft: Vieles ist dann gar nicht mehr wichtig.'] },
    { id: 'kind', t: 'Freundlich zu dir sein', s: 'Wie zu einer guten Freundin', b: ['Was würdest du einer Freundin sagen, der es gerade so geht?', 'Sag dir genau das, in deinen Worten. Hand aufs Herz, wenn es hilft.', 'Du musst nicht jeden Tag produktiv oder gut gelaunt sein.'] },
    { id: 'small', t: 'Ein kleiner Schritt', s: 'Wenn alles zu viel ist', b: ['Such dir die kleinste sinnvolle Sache aus: 10 Minuten lernen, eine Nachricht beantworten, ein Glas Wasser.', 'Mach nur das. Danach darfst du entscheiden, ob mehr geht.', 'Bewegung zählt auch: 5 Minuten Alltagsübungen oder ein Spaziergang.'] },
    { id: 'att', t: 'Aufmerksamkeit lenken üben', s: '3 Minuten, auch an guten Tagen', b: ['1 Minute auf ein Geräusch achten, dann auf ein anderes, dann schnell zwischen allen wechseln.', 'Es geht nicht ums Verdrängen, sondern zu üben, dass du die Aufmerksamkeit steuern kannst.'] }
  ],
  know: [
    'Gefühle kommen und gehen wie Wellen. Gegen sie anzukämpfen macht sie meist lauter, sie da sein zu lassen leiser.',
    'Mit Hormonspirale schwanken die Hormone oft weniger, aber viele spüren trotzdem einen Rhythmus. Deine Check-ins zeigen dir deinen.',
    'Vor dem nächsten Zyklus reagieren viele empfindlicher auf Stress und Kritik. Das Gefühl ist echt, die Lautstärke ist es oft nicht.',
    'Heißhunger am Abend kommt oft von zu wenig Essen oder Eiweiß tagsüber und von Müdigkeit, nicht von fehlender Disziplin.',
    'Bewegung, Tageslicht und Schlaf senken das Stress-Grundrauschen. Dein Training hilft also auch dem Kopf.',
    'Ein schwerer Tag löscht nichts von dem, was du aufgebaut hast.'
  ],
  lines: [
    'Ich darf heute langsamer sein.',
    'Das ist ein Gefühl, keine Tatsache.',
    'Ich muss jetzt nichts entscheiden.',
    'Ich habe schon schwierigere Tage geschafft.',
    'Gut genug ist heute gut genug.',
    'Ich bin auf meiner Seite.'
  ],
  help: [
    ['TelefonSeelsorge (rund um die Uhr, kostenlos, anonym)', '0800 111 0 111'],
    ['TelefonSeelsorge', '0800 111 0 222'],
    ['TelefonSeelsorge', '116 123'],
    ['Termin für Psychotherapie (Terminservice)', '116 117'],
    ['Notfall', '112']
  ]
};

/* ---------- Zyklus 2.0 ----------
   Mit Hormonspirale (Levonorgestrel) bleibt die Blutung oft aus, viele haben aber weiter einen Eisprung und spüren den Rhythmus.
   Die App schätzt den Zyklus aus mehreren Quellen: markierte Neustarts, Schmierblutungen, Temperatur (3-über-6-Regel),
   klarer dehnbarer Zervixschleim, Mittelschmerz und deinen persönlichen sensiblen Tagen aus den Check-ins. */
FIT.CYC = {
  sp: [[0, 'Keine'], [1, 'Schmierblutung'], [2, 'Etwas stärker']],
  cm: [['tr', 'Trocken / nichts'], ['cr', 'Cremig'], ['kl', 'Klar & dehnbar']],
  lib: [[1, 'Wenig'], [2, 'Normal'], [3, 'Viel']],
  // Tipps zu Beschwerden des Tages (aus dem Check-in)
  sym: {
    brust: 'Brustspannen: ein gut sitzender Sport-BH, etwas weniger Salz und Koffein, Wärme oder Kühlen, was angenehmer ist.',
    bauch: 'Unterleibsziehen: Wärmflasche, Katze-Kuh und Kindhaltung, ein kurzer Spaziergang. Bewegung lockert oft mehr als Liegen.',
    mittel: 'Mittelschmerz: ein Zeichen für den Eisprung, harmlos und meist nach Stunden vorbei. Die App nutzt ihn für die Schätzung.',
    kopf: 'Kopfschmerzen: ein großes Glas Wasser, frische Luft, regelmäßig essen. Häufen sie sich in einer Phase, sprich es bei der Frauenärztin an.',
    bloat: 'Blähbauch: warm und gegart essen, Hülsenfrüchte lieber als Dal, Fenchel- oder Ingwertee, nicht zu viel Rohkost.',
    haut: 'Hautunreinheiten: nichts ausdrücken, milde Pflege, genug schlafen. Vor den sensiblen Tagen ist das bei vielen normal.',
    hunger: 'Heißhunger: regelmäßig essen und Eiweiß einplanen, z. B. Quark mit Himbeeren. Wenn er kommt: Welle reiten oder bewusst genießen.',
    ruecken: 'Rücken verspannt: Rücken-Mobility (12 Min.) und Wärme. Im Studio heute ohne Rekordversuche.',
    leiste: 'Leiste zwickt: im Training keine tiefen Beinübungen, die Hinweise stehen direkt bei den Übungen.',
    schnupfen: 'Erkältet: Erholung geht vor. Viel trinken, warm essen, die Krank-Pause im Profil schützt deine Woche.'
  },
  // mehr Tipps je Phase, rotieren täglich
  tips: {
    ruhig: { move: ['Sanftes Yoga oder die Einheit „Für ruhige Tage“ tut jetzt gut.', 'Ein Spaziergang an der Luft hilft gegen Müdigkeit.', 'Studio geht, wenn du dich gut fühlst: Gewichte halten statt steigern.'],
      food: ['Eisen tanken: Teriyaki-Hähnchen-Bowl oder Linsen-Dal, dazu Paprika oder Beeren für die Aufnahme.', 'Warme Mahlzeiten tun gut, z. B. Miso-Ramen.', 'Genug trinken, Ingwertee wärmt.'],
      self: ['Plane heute bewusst etwas Ruhiges ein.', 'Früher ins Bett ist heute kein Luxus, sondern Pflege.', 'Kurzer Rückblick: Was hat dir in der letzten Phase gutgetan?'], rec: ['r_dal', 'r_teriyaki', 'r_ramen'] },
    follikel: { move: ['Gute Phase für neue Rekorde: eine Wiederholung mehr bei Hip Thrust oder Beinpresse.', 'Lust auf Neues? Ein Tanzkurs passt jetzt besonders.', 'Dein Körper verträgt jetzt mehr Intensität.'],
      food: ['Viel Eiweiß für den Aufbau: Bowls mit Hähnchen oder Lachs.', 'Frisch und bunt: Couscous-Salat oder Sushi-Bowl.', 'Overnight Oats mit Himbeeren nach dem Training.'],
      self: ['Guter Moment, Lernpläne oder neue Gewohnheiten zu starten.', 'Nutz die Energie für Dinge, die du aufgeschoben hast.', 'Verabredungen planen: jetzt fällt Geselligkeit oft leicht.'], rec: ['r_teriyaki', 'r_couscous', 'r_sushibowl'] },
    eisprung: { move: ['Volle Power im Studio, gut aufwärmen.', 'Sprungfreie Intensität: schwere Grundübungen statt Hüpfen, deine Leiste dankt es dir.', 'Danach dehnen nicht vergessen.'],
      food: ['Leicht und frisch: Sushi-Bowl, Soba-Salat.', 'Viel trinken, dein Körper arbeitet auf Hochtouren.', 'Ballaststoffe und Gemüse halten die Energie stabil.'],
      self: ['Gute Zeit für wichtige Gespräche und Präsentationen.', 'Schreib dir auf, wie du dich gerade fühlst. Das hilft dir in den sensiblen Tagen.', 'Sag Ja zu etwas Schönem.'], rec: ['r_sushibowl', 'r_soba', 'r_wok'] },
    luteal: { move: ['Gewichte halten, sauber trainieren. Pilates und Mobility passen gut dazu.', 'Längere Spaziergänge statt intensiver Einheiten, wenn die Energie sinkt.', 'Rücken-Mobility gegen Verspannung.'],
      food: ['Etwas mehr Hunger ist normal: Kartoffeln, Reis und Hafer halten satt und die Laune stabil.', 'Magnesium: Haferflocken, Nüsse, dunkle Schokolade.', 'Regelmäßig essen beugt Heißhunger vor.'],
      self: ['Plane Puffer in deinen Kalender ein.', 'Weniger zusagen, mehr für dich.', 'Meal Prep jetzt erledigen, dann sind die sensiblen Tage entspannter.'], rec: ['r_oats_schoko', 'r_lachs_pueree', 'r_curry'] },
    spaet: { move: ['Ruhige Einheiten, Yoga, Spaziergänge. Studio in der leichten Variante zählt genauso.', 'Bewegung hilft gegen Ziehen und Laune, auch 10 Minuten reichen.', 'Heute keine Rekorde nötig.'],
      food: ['Warm und tröstlich: Kartoffelbrei mit Spiegelei oder Kokos-Curry.', 'Weniger Salz gegen Wassereinlagerungen und Brustspannen.', 'Genuss ist eingeplant: Schokolade ohne schlechtes Gewissen.'],
      self: ['Erst atmen, dann antworten.', 'Sag offen, dass du gerade dünnhäutiger bist.', 'Das Gefühl ist echt, die Lautstärke ist hormonell aufgedreht. Es geht vorbei.'], rec: ['r_pueree_ei', 'r_curry', 'r_oats_schoko'] }
  },
  // Nachricht fürs Umfeld (teilen)
  share: {
    ruhig: 'Kurzes Update von mir: Ich bin gerade in einer ruhigeren Phase und brauche etwas mehr Ruhe. Liegt nicht an dir 💛',
    follikel: 'Kurzes Update von mir: Ich hab gerade richtig Energie. Lust, was zusammen zu unternehmen? 💛',
    eisprung: 'Kurzes Update von mir: Mir geht es gerade richtig gut. Gute Zeit für Pläne und Gespräche 💛',
    luteal: 'Kurzes Update von mir: Meine Energie wird gerade ruhiger. Ich plane mir etwas mehr Puffer ein 💛',
    spaet: 'Kurzes Update von mir: Ich bin gerade in meinen sensiblen Tagen und etwas dünnhäutiger. Wenn ich kurz angebunden bin: liegt nicht an dir. Eine Umarmung oder Ruhe hilft mir am meisten 💛'
  },
  info: [
    ['Wie schätzt die App?', 'Sie kombiniert deine markierten Neustarts, Schmierblutungen, Temperatur, Zervixschleim, Mittelschmerz und die Tage, an denen du dich im Check-in sensibel fühlst. Je mehr Zeichen, desto genauer.'],
    ['Temperatur (freiwillig)', 'Morgens vor dem Aufstehen messen, immer gleich (z. B. im Mund). Steigt sie 3 Tage hintereinander über die 6 Tage davor (um ca. 0,2 °C), war der Eisprung meist am Tag davor. Mit Spirale ist das oft weiter sichtbar.'],
    ['Zervixschleim (freiwillig)', 'Klar und dehnbar wie Eiweiß deutet auf die fruchtbaren Tage hin. Die Hormonspirale macht den Schleim oft dicker, darum ist das Zeichen bei dir eher ein Hinweis als ein Beweis.'],
    ['Schmierblutungen', 'Mit Spirale häufig und meist harmlos. Kommen sie regelmäßig, können sie einen Neustart anzeigen. Bei starken, schmerzhaften oder ungewohnten Blutungen: Frauenärztin.'],
    ['Wichtig', 'Die App ist keine Verhütungs-App und keine Diagnose. Sie hilft dir, deinen Rhythmus zu verstehen und den Alltag daran anzupassen.']
  ]
};

/* Videos mit echten Trainerinnen: Knopf öffnet eine YouTube-Suche (braucht Internet, Inhalte stammen von YouTube). */
FIT.VIDEO = {
  hipthrust: 'Hip Thrust Maschine richtige Ausführung Frau', rdl: 'Rumänisches Kreuzheben Kurzhantel richtige Ausführung Frau', legpress: 'Beinpresse Füße hoch Po Ausführung',
  abduct: 'Abduktoren Maschine nach vorne gelehnt Po Ausführung', legcurl: 'Beinbeuger sitzend richtige Ausführung', deadbug: 'Dead Bug Übung richtige Ausführung',
  latpull: 'Latzug richtige Ausführung Frau', row: 'Rudern Kabel sitzend richtige Ausführung', shpress: 'Schulterdrücken Kurzhantel sitzend Ausführung Frau',
  chest: 'Brustpresse Maschine richtige Ausführung', facepull: 'Face Pulls richtige Ausführung', kickback: 'Glute Kickback Kabel richtige Ausführung Frau',
  curl: 'Bizeps Curl Kabel richtige Ausführung', pushdown: 'Trizepsdrücken Kabel richtige Ausführung', pallof: 'Pallof Press richtige Ausführung',
  goblet: 'Goblet Squat auf Box richtige Ausführung Frau', stepup: 'Step Ups Po Ausführung Frau Kurzhantel', bstance: 'B Stance Hip Thrust Ausführung',
  hyperglute: 'Hyperextension Po Fokus Ausführung Frau', dbrow: 'Kurzhantelrudern einarmig Bank Ausführung', plank: 'Unterarmstütz richtige Ausführung',
  finisher: 'Glute Bridge halten Ausführung', bridge: 'Glute Bridge richtige Ausführung', birddog: 'Bird Dog Übung Ausführung', catcow: 'Katze Kuh Übung Ausführung'
};
