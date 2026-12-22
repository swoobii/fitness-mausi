/* Sarahs Fitness-App · Logik. Daten liegen nur auf diesem Gerät (localStorage, Fotos in IndexedDB). */
(() => {
'use strict';
const VERSION = '2026-12-23.1';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad2 = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
const dayNum = s => { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
const fromNum = n => { const d = new Date(n * 864e5); return d.getUTCFullYear() + '-' + pad2(d.getUTCMonth() + 1) + '-' + pad2(d.getUTCDate()); };
const today = () => ymd(new Date());
const wd = s => (new Date(dayNum(s) * 864e5).getUTCDay() + 6) % 7; // 0 = Montag
const addD = (s, n) => fromNum(dayNum(s) + n);
const monday = s => addD(s, -wd(s));
const WD = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const WDL = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
const MON = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const nf = (n, d = 1) => Number(n).toLocaleString('de-DE', { maximumFractionDigits: d });
const kc = n => Math.round(n).toLocaleString('de-DE');
const dLong = s => { const [, m, d] = s.split('-').map(Number); return WDL[wd(s)] + ', ' + d + '. ' + MON[m - 1]; };
const dShort = s => { const [, m, d] = s.split('-').map(Number); return d + '.' + m + '.'; };
const roundTo = (x, inc) => inc ? Math.round(x / inc) * inc : x;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const num = v => parseFloat(String(v ?? '').trim().replace(/\s/g, '').replace(',', '.')); // Kommazahlen sicher einlesen
const norm = t => String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss');
const hour = () => new Date().getHours();
const P = FIT.PROFILE, T = FIT.TARGETS, PH = FIT.PHASES;

/* ---------- Zustand ---------- */
const KEY = 'sarah-v1';
let S;
function blankSet() {
  return { name: P.name, kcalRest: T.kcalRest, protein: T.protein, water: T.water, genuss: T.genuss, showKcal: true, trainDays: [...FIT.TRAIN_DAYS], weighDay: P.weighDay, start: P.start,
    intensity: 'auto', cycLen: 28, cycStarts: [], periods: JSON.parse(JSON.stringify(FIT.PERIODS)), accent: '#5ec4bb', bgc: '#f2f8fa', theme: null, bonus: { ...T.bonus }, photoBk: false };
}
function blank() {
  return { v: 1, set: blankSet(), sess: null, prog: {}, wo: [], food: {}, myFoods: [], fav: {}, day: {}, wt: {}, meas: {}, photos: [], fest: {}, pause: null, reduceNext: false,
    mplan: {}, shop: {}, shopX: [], water: {}, ms: {}, onb: 0, bk: 0, rev: {}, cur: null, jr: {}, breath: {}, alltag: {}, wv: [], cyc: {} };
}
function load(o) {
  o = o || {};
  S = Object.assign(blank(), o);
  S.set = Object.assign(blankSet(), o.set || {});
  S.set.bonus = Object.assign({ ...T.bonus }, S.set.bonus || {});
  for (const k of ['cycStarts', 'periods', 'trainDays']) if (!Array.isArray(S.set[k])) S.set[k] = blankSet()[k];
  for (const k of ['prog', 'food', 'fav', 'day', 'wt', 'meas', 'fest', 'ms', 'rev', 'mplan', 'shop', 'water', 'jr', 'breath', 'alltag', 'cyc']) if (!S[k] || typeof S[k] !== 'object' || Array.isArray(S[k])) S[k] = {};
  for (const k of ['wo', 'myFoods', 'photos', 'shopX', 'wv']) if (!Array.isArray(S[k])) S[k] = [];
  if (!S.sess) { S.sess = {}; for (const [k, v] of Object.entries(FIT.SESSIONS)) S.sess[k] = v.ex.map(e => JSON.parse(JSON.stringify(e))); }
  for (const k of FIT.ROTATION) { if (!Array.isArray(S.sess[k])) S.sess[k] = FIT.SESSIONS[k].ex.map(e => ({ ...e })); for (const e of S.sess[k]) initProg(e); }
}
/* Plan-Version: bei neuem Trainingsplan die Einheiten neu aufbauen, Fortschritt (je Übungs-ID) und eigene Übungen bleiben */
const PLAN_V = 2;
function migratePlan() {
  if ((S.planV || 1) >= PLAN_V) return;
  for (const k of FIT.ROTATION) {
    const own = (S.sess[k] || []).filter(e => /^x/.test(e.id));
    S.sess[k] = [...FIT.SESSIONS[k].ex.map(e => JSON.parse(JSON.stringify(e))), ...own];
    for (const e of S.sess[k]) initProg(e);
  }
  if (S.prog.hyper && S.prog.hyperglute && !S.prog.hyperglute.n) S.prog.hyperglute.t = Math.max(S.prog.hyperglute.t, 12);
  if (S.onb || S.wo.length) S.newPlan = 1;
  S.planV = PLAN_V;
}
function initProg(e) { if (!S.prog[e.id]) S.prog[e.id] = { w: e.kind === 'w' ? e.w : 0, t: e.lo, st: 0, n: 0 }; }
try { const raw = localStorage.getItem(KEY); load(raw ? JSON.parse(raw) : null); } catch (e) { load(null); }
migratePlan();
const save = () => { CYM.clear(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Speichern fehlgeschlagen: Speicher voll?'); } };
const dayRec = d => S.day[d] = S.day[d] || {};
const chk = d => (S.day[d] && S.day[d].chk) || null;

/* ---------- Farben ---------- */
const hex2rgb = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const rgb2hex = a => '#' + a.map(v => pad2(Math.round(clamp(v, 0, 255)).toString(16))).join('');
const mix = (a, b, t) => { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A.map((v, i) => v + (B[i] - v) * t)); };
const lum = h => { const c = hex2rgb(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const ACCENTS = [['#5ec4bb', 'Türkis'], ['#6ea8f0', 'Blau'], ['#a48be8', 'Lavendel'], ['#f2a7b8', 'Rosé'], ['#f0b48a', 'Pfirsich'], ['#7cc8a0', 'Mint']];
const BGS = [['#f2f8fa', 'Wolke'], ['#eaf7f4', 'Mintnebel'], ['#edf3fd', 'Himmel'], ['#f3f0fb', 'Flieder'], ['#fdf2ee', 'Pfirsich'], ['#fdf0f4', 'Rosé']];
function applyTheme() {
  const okHex = h => /^#[0-9a-f]{6}$/i.test(h || '');
  let acc = okHex(S.set.accent) ? S.set.accent : '#5ec4bb', bg = okHex(S.set.bgc) ? S.set.bgc : '#f2f8fa';
  let k = 0; while (lum(bg) < .78 && k < 12) { bg = mix(bg, '#ffffff', .25); k++; } // Hintergrund bleibt hell und lesbar
  let ink = acc, i = 0; while (contrast(ink, '#ffffff') < 4.5 && i < 20) { ink = mix(ink, '#1f2d3a', .12); i++; }
  const vars = { '--acc-s': acc, '--acc': ink, '--acc-ink': contrast(acc, '#13262b') >= contrast(acc, '#ffffff') ? '#13262b' : '#ffffff', '--bg': bg };
  const r = document.documentElement.style; for (const [a, b] of Object.entries(vars)) r.setProperty(a, b);
  S.set.theme = vars;
  const m = $('#mTheme'); if (m) m.content = bg;
}
applyTheme();

/* ---------- Kalender, besondere Zeiten ---------- */
const weekNo = d => Math.floor((dayNum(d) - dayNum(S.set.start)) / 7) + 1;
const fest = d => S.fest[d] || FIT.FESTTAGE[d] || null;
const isSick = d => { const p = S.pause; return !!(p && d >= p.from && (!p.to || d <= p.to)); };
const periodOn = d => S.set.periods.find(p => p.from && p.to && d >= p.from && d <= p.to) || null;
const isExam = d => { const p = periodOn(d); return !!(p && p.t === 'pruef'); };
const isVac = d => { const p = periodOn(d); return !!(p && p.t === 'urlaub'); };
const isAutumn = d => { const m = +d.slice(5, 7); return m === 10 || m === 11; };
const woOn = d => S.wo.filter(w => w.date === d);
const weekWos = d => { const m = monday(d), e = addD(m, 6); return S.wo.filter(w => w.date >= m && w.date <= e); };
const gymGoal = d => isExam(d) ? Math.min(2, S.set.trainDays.length || 2) : (S.set.trainDays.length || 3);

/* ---------- Zyklus 2.0 (geschätzt aus mehreren Zeichen) ---------- */
let CYV = 0; const CYM = new Map(); // Cache, wird bei jedem Speichern geleert
const cycLog = d => (S.cyc && S.cyc[d]) || {};
const starts = () => [...S.set.cycStarts].sort();
/* Tag mit „sensiblen“ Zeichen: schlechte Stimmung/Energie + typische Körperzeichen + gereizt/traurig im Tagebuch */
function pmsScore(d) {
  const c = chk(d); let sc = 0;
  if (c) { if (c.mood && c.mood <= 2) sc++; if (c.energy && c.energy <= 2) sc++; sc += Math.min(2, (c.body || []).filter(b => ['brust', 'hunger', 'bloat', 'haut', 'bauch', 'kopf'].includes(b)).length); }
  if ((S.jr[d] || []).some(j => (j.emo || []).some(e => ['gereizt', 'traurig', 'ueberfordert'].includes(e)))) sc++;
  return sc;
}
const isPms = d => pmsScore(d) >= 2;
function phaseAt(day, len, ov, pl) {
  if (day <= 5) return 'ruhig';
  if (day > len - pl) return 'spaet';
  if (day < ov - 2) return 'follikel';
  if (day <= ov + 1) return 'eisprung';
  return 'luteal';
}
function phaseOf(day, L) { return phaseAt(day, L, L - 14, 6); }
/* Eisprung in einem Zyklusabschnitt [st, bis] finden: Temperatur (3 über 6), sonst klarer Schleim (Höhepunkt), sonst Mittelschmerz */
function ovIn(st, until) {
  const n = dayNum(until) - dayNum(st) + 1, T = [];
  for (let i = 0; i < n; i++) { const x = addD(st, i), t = cycLog(x).bbt; if (t > 34 && t < 39) T.push([i + 1, t]); }
  for (let k = 6; k + 2 < T.length; k++) {
    const base = Math.max(...T.slice(k - 6, k).map(x => x[1])), three = T.slice(k, k + 3);
    if (three[0][0] - T[k - 1][0] <= 2 && three.every(x => x[1] >= base + .15) && three.some(x => x[1] >= base + .2) && three[2][0] - three[0][0] <= 4)
      return { day: three[0][0] - 1, src: 'temp' };
  }
  let peak = null;
  for (let i = 0; i < n; i++) if (cycLog(addD(st, i)).cm === 'kl') peak = i + 1;
  if (peak && peak >= 8 && n - peak >= 1) return { day: peak, src: 'schleim' };
  for (let i = 7; i < n; i++) { const c = chk(addD(st, i)); if (c && (c.body || []).includes('mittel')) return { day: i + 1, src: 'mittel' }; }
  return null;
}
/* Persönliche Werte aus abgeschlossenen Zyklen: Länge, sensible Tage vor dem Neustart, Länge der zweiten Hälfte */
function cycStats() {
  const key = 'stats'; if (CYM.has(key)) return CYM.get(key);
  const st = starts(), lens = [], pls = [], luts = [];
  for (let i = 1; i < st.length; i++) {
    const a = st[i - 1], b = st[i], len = dayNum(b) - dayNum(a);
    if (len < 18 || len > 50) continue;
    if (len >= 21 && len <= 45) lens.push(len);
    let first = null, gap = 0;
    for (let j = 1; j <= 12; j++) { const x = addD(b, -j); if (isPms(x)) { first = j; gap = 0; } else if (first != null && ++gap > 1) break; else if (first == null && j > 4) break; }
    if (first) pls.push(first);
    const ov = ovIn(a, addD(b, -1)); if (ov && ov.src !== 'mittel') { const lu = len - ov.day; if (lu >= 9 && lu <= 17) luts.push(lu); }
  }
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length, recent = lens.slice(-4);
  const L = recent.length ? Math.round(mean(recent)) : clamp(S.set.cycLen || 28, 21, 40);
  const sd = recent.length > 1 ? Math.sqrt(mean(recent.map(x => (x - mean(recent)) ** 2))) : null;
  const pl = pls.length ? clamp(Math.round((mean(pls.slice(-4)) * pls.slice(-4).length + 6) / (pls.slice(-4).length + 1)), 3, 10) : 6;
  const lut = luts.length ? Math.round(mean(luts.slice(-3))) : 13;
  const r = { L, sd, n: recent.length, pl, plLearned: pls.length, lut, lens, min: lens.length ? Math.min(...recent) : null, max: lens.length ? Math.max(...recent) : null };
  CYM.set(key, r); return r;
}
function cycInfo(d) {
  if (CYM.has(d)) return CYM.get(d);
  const st = starts(), cur = st.filter(x => x <= d).pop();
  if (!cur) { CYM.set(d, null); return null; }
  const nx = st.find(x => x > cur), stt = cycStats();
  let start = cur, pred = false, len, ov = null;
  const since = dayNum(d) - dayNum(cur);
  if (nx) len = dayNum(nx) - dayNum(cur);
  else {
    ov = ovIn(cur, d);
    len = ov ? ov.day + stt.lut : stt.L;
    if (since >= len) { const k = Math.floor((since - len) / stt.L); start = addD(cur, len + k * stt.L); len = stt.L; pred = true; ov = null; } // vorhergesagte Folgezyklen
  }
  if (nx && !ov) ov = ovIn(cur, addD(nx, -1));
  const day = dayNum(d) - dayNum(start) + 1;
  const ovDay = ov && !pred ? ov.day : len - stt.lut;
  const ph = phaseAt(day, len, ovDay, stt.pl);
  let conf = 0; const why = [];
  if (stt.n >= 3 && stt.sd != null && stt.sd <= 3) { conf += 2; why.push(`${stt.n + 1} markierte Neustarts, Länge recht gleichmäßig`); } else if (st.length >= 2) { conf += 1; why.push(`${st.length} markierte Neustarts`); } else why.push('1 markierter Neustart');
  if (ov && !pred) { conf += ov.src === 'temp' ? 2 : 1; why.push(ov.src === 'temp' ? `Temperaturanstieg: Eisprung um Tag ${ov.day}` : ov.src === 'schleim' ? `klarer Schleim: Eisprung um Tag ${ov.day}` : `Mittelschmerz an Tag ${ov.day}`); }
  if (stt.plLearned) { conf += 1; why.push(`deine sensiblen Tage beginnen meist ca. ${stt.pl} Tage vor dem Neustart`); }
  if (pred) { conf = Math.max(0, conf - 1); why.push('ohne neue Markierung fortgeschrieben'); }
  const r = { day, L: len, ph, start, pred, ov: ov && !pred ? ov : null, ovDay, pl: stt.pl, conf: conf >= 4 ? 'gut' : conf >= 2 ? 'mittel' : 'grob', why, next: addD(start, len), late: !nx && pred && since >= (dayNum(start) - dayNum(cur)) + 2 && dayNum(start) - dayNum(cur) <= stt.L + 10 && since < stt.L * 2 };
  CYM.set(d, r); return r;
}
/* Ausblick: wann beginnen die nächsten Phasen? */
function cycForecast(d, days = 42) {
  const out = []; let last = cycInfo(d) && cycInfo(d).ph;
  for (let i = 1; i <= days; i++) { const x = addD(d, i), ci = cycInfo(x); if (!ci) break; if (ci.ph !== last) { out.push({ d: x, ph: ci.ph }); last = ci.ph; } }
  return out;
}
/* Vorschlag „Neustart?“: Schmierblutung, sensible Tage vorbei oder Zyklus länger als sonst */
function cycSuggest(d) {
  const ci = cycInfo(d); if (!ci || (S.day[d] && S.day[d].cycno)) return null;
  const lastStart = starts().filter(x => x <= d).pop(), sinceSt = dayNum(d) - dayNum(lastStart);
  if (sinceSt < 16) return null;
  for (let i = 0; i < 3; i++) { const x = addD(d, -i); if ((cycLog(x).sp || 0) >= 1) { let f = x; while ((cycLog(addD(f, -1)).sp || 0) >= 1) f = addD(f, -1); return { k: 'sp', d: f, t: `Schmierblutung seit ${dShort(f)}. Könnte das ein Neustart sein?` }; } }
  const y = addD(d, -1), c = chk(d);
  if ((ci.ph === 'spaet' || ci.late || ci.day >= ci.L - 3) && isPms(y) && isPms(addD(d, -2)) && c && c.mood >= 4 && !isPms(d)) return { k: 'pms', d, t: 'Die sensiblen Tage scheinen vorbei. Fühlt sich heute wie ein Neustart an?' };
  if (ci.late) return { k: 'late', d, t: `Dein Zyklus ist länger als sonst (Tag ${sinceSt + 1}). Gab es ein Zeichen für einen Neustart?` };
  return null;
}
function setCycStart(d) {
  const L = S.set.cycStarts.filter(x => x !== d);
  L.push(d); L.sort(); S.set.cycStarts = L.slice(-24);
  const diffs = []; for (let i = 1; i < S.set.cycStarts.length; i++) { const x = dayNum(S.set.cycStarts[i]) - dayNum(S.set.cycStarts[i - 1]); if (x >= 21 && x <= 45) diffs.push(x); }
  if (diffs.length) S.set.cycLen = Math.round(diffs.slice(-4).reduce((a, b) => a + b, 0) / Math.min(4, diffs.length));
  save();
}
/* Muster aus Check-ins: Stimmung und Energie je Phase */
function cycPattern() {
  const by = {}; let n = 0;
  for (const [d, r] of Object.entries(S.day)) {
    if (!r.chk) continue; const ci = cycInfo(d); if (!ci) continue;
    const b = by[ci.ph] = by[ci.ph] || { m: 0, e: 0, n: 0, body: {} };
    if (r.chk.mood) { b.m += r.chk.mood; } if (r.chk.energy) b.e += r.chk.energy; b.n++; n++;
    for (const x of r.chk.body || []) b.body[x] = (b.body[x] || 0) + 1;
  }
  for (const [d, L] of Object.entries(S.jr)) { const ci = cycInfo(d); if (!ci) continue; const b = by[ci.ph] = by[ci.ph] || { m: 0, e: 0, n: 0, body: {} }; b.emo = b.emo || {}; for (const j of L) for (const x of j.emo || []) b.emo[x] = (b.emo[x] || 0) + 1; }
  return { by, n };
}

/* ---------- Wie fordernd ist heute? ---------- */
const MODE_TXT = { locker: 'Locker', mittel: 'Mittel', ehrgeizig: 'Ehrgeizig' };
function mode(d) {
  if (S.set.intensity !== 'auto') return { m: S.set.intensity, why: 'im Profil eingestellt' };
  const c = chk(d);
  if (c && (c.body || []).includes('schnupfen')) return { m: 'locker', why: 'du bist erkältet' };
  if (c && c.energy && c.energy <= 2) return { m: 'locker', why: 'wenig Energie heute' };
  if (isExam(d)) return { m: 'mittel', why: 'Prüfungszeit: 2 Einheiten pro Woche reichen' };
  const ci = cycInfo(d);
  if (ci) { const m = PH[ci.ph].train; return { m: c && c.energy >= 4 && m === 'mittel' ? 'ehrgeizig' : m, why: PH[ci.ph].n }; }
  if (c && c.energy >= 4) return { m: 'ehrgeizig', why: 'viel Energie heute' };
  return { m: 'mittel', why: '' };
}

/* ---------- Plan für den Tag: Verpasstes rutscht weiter ---------- */
function nextGym() {
  const last = [...S.wo].reverse().find(w => w.type === 'gym');
  return last ? FIT.ROTATION[(FIT.ROTATION.indexOf(last.s) + 1) % FIT.ROTATION.length] : FIT.ROTATION[0];
}
function planFor(d) {
  if (isSick(d)) return { kind: 'sick' };
  if (isVac(d)) return { kind: 'urlaub' };
  const doneBefore = weekWos(d).filter(w => isStrength(w) && w.date < d).length;
  const need = Math.max(0, gymGoal(d) - doneBefore);
  const td = S.set.trainDays, isTd = td.includes(wd(d));
  let later = 0; for (let i = wd(d) + 1; i < 7; i++) if (td.includes(i)) later++;
  if (S.day[d] && S.day[d].skip) return { kind: 'rest', why: 'Heute verschoben. Die Einheit rutscht einfach weiter.' };
  if (need <= 0) return { kind: 'rest', why: `Deine ${gymGoal(d)} Studio-Einheiten sind geschafft.`, full: 1 };
  if (fest(d) && !isTd) return { kind: 'rest', why: fest(d) + ': genieß den Tag.' };
  if (isTd) return { kind: 'gym', s: nextGym() };
  if (need > later) return { kind: 'gym', s: nextGym(), flex: 1 };
  return { kind: 'rest' };
}
const isTrainDay = d => { if (woOn(d).some(isStrength)) return true; if (d < today()) return false; return planFor(d).kind === 'gym'; };

/* ---------- Kalorien & Eiweiß ---------- */
const OTHER_PER = { calm: 'calm', yoga: 'calm', pilates: 'calm', dance: 'dance', walk: 'walk', other: 'other' };
function woBonus(w) { const B = S.set.bonus; if (w.type === 'home') return Math.round(w.dur ? clamp(w.dur * 5, 100, 250) : 150); if (w.type === 'gym') return Math.round((w.dur ? clamp(w.dur * 5, 150, 350) : B.gym) * (w.soft ? .85 : 1)); /* Studio ca. 5 kcal pro Minute */ return Math.round((w.dur || 20) * (B[OTHER_PER[w.type] || 'other'] || 5)); }
function kcalInfo(d) {
  const done = woOn(d).map(w => ({ t: woTitle(w), k: woBonus(w) }));
  let planned = null;
  if (d === today() && !(S.day[d] && S.day[d].closed)) { const p = planFor(d); if (p.kind === 'gym' && !woOn(d).some(isStrength)) planned = { t: FIT.SESSIONS[p.s].name, k: S.set.bonus.gym }; }
  // Trainings-Bonus zählt erst, wenn das Training gespeichert ist. Geplantes ist nur Vorschau.
  return { base: S.set.kcalRest, done, planned, total: S.set.kcalRest + done.reduce((a, x) => a + x.k, 0) };
}
const kcalTarget = d => kcalInfo(d).total;
const RANGE = { kLo: .85, kHi: 1.15, p: .85 };
function dayEval(d) {
  const t = dayTot(d), kt = kcalTarget(d);
  const kLo = Math.round(kt * RANGE.kLo / 10) * 10, kHi = Math.round(kt * RANGE.kHi / 10) * 10, pMin = Math.round(S.set.protein * RANGE.p);
  const inK = !S.set.showKcal || (t.k >= kLo && t.k <= kHi), inP = t.p >= pMin;
  return { t, kt, kLo, kHi, pMin, inK, inP, ok: inK && inP && t.n > 0, closed: !!(S.day[d] && S.day[d].closed) };
}
function evalText(e) {
  if (e.ok) return 'Rund um dein Ziel. Schön für dich gesorgt 💛';
  const parts = [];
  if (S.set.showKcal && e.t.k > e.kHi) parts.push('etwas mehr gegessen als geplant, völlig okay');
  if (S.set.showKcal && e.t.k < e.kLo) parts.push('eher wenig gegessen: dein Körper braucht Energie zum Aufbauen');
  if (!e.inP) parts.push(`beim Eiweiß fehlten ${Math.max(1, e.pMin - Math.round(e.t.p))} g`);
  return (parts.join(', ') || 'Gespeichert') + '. Morgen ist ein neuer Tag.';
}

/* ---------- Essen ---------- */
const catOf = t => t === 'mw' || t === 'mk' ? 'mi' : t;
const recAsFood = r => ({ ...r, c: catOf(r.t[0]), rec: 1 });
const BASEFOODS = [...FIT.FOODS, ...FIT.DISHES, ...FIT.RECIPES.map(recAsFood)];
const FMAP = new Map(BASEFOODS.map(f => [f.id, f]));
const allFoods = () => [...BASEFOODS, ...S.myFoods];
const foodById = id => FMAP.get(id) || S.myFoods.find(f => f.id === id);
const inCat = (f, c) => f.c === c || (f.rec && f.t.map(catOf).includes(c));
const dayFood = d => S.food[d] || [];
function dayTot(d) { let k = 0, p = 0, g = 0; for (const f of dayFood(d)) { k += f.k * f.x; p += f.p * f.x; if (f.g) g += f.k * f.x; } return { k, p, g, n: dayFood(d).length }; }
function addFood(d, f, x = 1) {
  (S.food[d] = S.food[d] || []).push({ id: f.id, n: f.n, k: f.k, p: f.p, g: f.g ? 1 : 0, x, t: Date.now(), ico: f.ico || '', ...(f.parts ? { parts: f.parts } : f.pt ? { parts: f.pt.map(([n, amt, u]) => ({ n, amt, u })) } : {}), ...(f.bk && f.m ? { m: f.m } : {}) });
  S.fav[f.id] = (S.fav[f.id] || 0) + 1;
  if (f.water) S.water[d] = (S.water[d] || 0) + f.water;
  save();
}
function weekFood(d) {
  const m = monday(d); let budget = 0, g = 0, tot = 0, protDays = 0, logged = 0;
  for (let i = 0; i < 7; i++) {
    const x = addD(m, i); const t = dayTot(x);
    if (t.n) { logged++; if (t.p >= S.set.protein * RANGE.p) protDays++; }
    if (fest(x)) continue;
    budget += kcalTarget(x) * S.set.genuss; g += t.g; tot += t.k;
  }
  return { budget, g, tot, protDays, logged };
}
/* Mahlzeiten: nach Uhrzeit, änderbar */
const MEALS = [['f', 'Frühstück'], ['m', 'Mittag'], ['s', 'Snacks & Getränke'], ['a', 'Abend']];
function mealOf(f) {
  if (f.m && MEALS.some(([k]) => k === f.m)) return f.m;
  const dt = new Date(f.t || 0), h = dt.getHours() + dt.getMinutes() / 60;
  return h < 4 ? 'a' : h < 10.5 ? 'f' : h < 14.5 ? 'm' : h < 17 ? 's' : 'a';
}
/* Darm-Plus: drei Tagesziele, nur automatisch aus Einträgen und Rezept-Zutaten erkannt. Offene Ziele nur als Vorschlag. */
let GUT_PLANTS = null;
function gutPlants() {
  if (GUT_PLANTS) return GUT_PLANTS;
  const words = new Set(FIT.GUT.plants.map(norm));
  for (const g of FIT.BUILDER) if (g.id === 'veg' || g.id === 'obst') for (const it of g.items) { const w = norm(it[0].replace(/ \(.*\)$/, '').split(/[ /&,-]/)[0]); if (w.length > 3) words.add(w); }
  return (GUT_PLANTS = [...words]);
}
function foodWords(f) { const src = foodById(f.id); return [f.n, ...(f.parts || []).map(x => x.n), ...((src && src.ing) || [])].map(n => norm(String(n))); }
function gutAuto(d) {
  const names = dayFood(d).flatMap(foodWords), r = {};
  for (const g of FIT.GUT.goals) if (g.kw) r[g.id] = names.some(n => g.kw.some(k => n.includes(norm(k))));
  const hit = new Set(); for (const n of names) for (const w of gutPlants()) if (n.includes(w)) hit.add(w);
  r.c = hit.size >= 3; r.cn = hit.size;
  return r;
}
function renderGut(d) {
  const r = gutAuto(d), n = FIT.GUT.goals.filter(g => r[g.id]).length, open = FIT.GUT.goals.filter(g => !r[g.id]);
  const wk = Array.from({ length: 7 }, (_, i) => addD(d, -6 + i)).map(x => { const a = gutAuto(x); return FIT.GUT.goals.filter(g => a[g.id]).length; });
  return `<details class="gutd"><summary style="cursor:pointer;list-style:none"><div class="row sb"><h2>🌱 Darm-Plus</h2><span class="pill ${n === 3 ? 'ok' : 'acc'}">${n}/3</span></div><p class="tiny" style="margin:4px 0 0">${FIT.GUT.goals.map(g => (r[g.id] ? '✓ ' : '○ ') + esc(g.t)).join(' · ')} <span style="color:var(--acc)">· Details</span></p></summary>
   <div style="display:grid;gap:8px;margin-top:10px">${FIT.GUT.goals.map(g => `<div class="gutb ${r[g.id] ? 'on' : ''}"><i>${r[g.id] ? '✓' : ''}</i><span><b>${esc(g.t)}</b><span class="tiny">${r[g.id] ? 'erledigt' + (g.id === 'c' ? ` · ${r.cn} Sorten` : '') : (g.id === 'c' && r.cn ? `noch offen · ${r.cn} von 3 Sorten · ` : 'noch offen · ') + esc(g.s)}</span></span></div>`).join('')}</div>
   ${open.length && d === today() ? `<p class="tiny" style="margin-top:10px">Idee: ${esc(open.map(g => g.idea).join(' '))}</p>` : ''}
   <p class="tiny" style="margin-top:8px">Letzte 7 Tage: ${wk.map(x => ['○', '◔', '◑', '●'][x]).join(' ')}</p>
   <details style="margin-top:4px"><summary class="tiny" style="cursor:pointer;padding:6px 0">Tipps für einen gesunden Darm</summary>${FIT.GUT.tips.map(([t, x]) => `<p style="font-size:14px;margin:8px 0 0"><b>${esc(t)}.</b> ${esc(x)}</p>`).join('')}</details>
   <p class="tiny" style="margin-top:6px">Wird automatisch aus deinen Einträgen erkannt. Kein Muss, nur ein Vorschlag.</p></details>`;
}
/* ---------- Eintragen: ein Blatt für Gerichte und Zutaten (wie /fitness) ----------
   Suche findet beides, Kategorien als Chips, Zutaten landen in einer Ablage unten mit Mengen.
   Nach einem Hauptgericht werden passende Beilagen vorgeschlagen. Alles laktosefrei und ohne Zitrus. */
let BITEMS = null;
function builderItems() {
  if (BITEMS) return BITEMS;
  return BITEMS = FIT.BUILDER.flatMap(g => g.items.map((it, j) => {
    const m = it[0].match(/\((?:[^)]*?\s)?(\d+)\s*(g|ml)\b/), half = /\(½\)/.test(it[0]);
    const base = m ? +m[1] : half ? 0.5 : 1, unit = m ? m[2] : 'Port.';
    const dm = it[0].match(/\(([^()]*)\)\s*$/);
    return { key: g.id + j, g: g.id, gt: g.t, n: it[0].replace(/ \(.*\)$/, ''), det: dm ? dm[1] : '', full: it[0], k: it[1], p: it[2], base, unit, nn: norm(it[0]), step: unit === 'g' ? (base >= 100 ? 25 : 10) : unit === 'ml' ? 50 : 0.5 };
  }));
}
const ING_DEF = ['Haferflocken', 'Eier', 'Vollkornbrot', 'Reis', 'Vollkornnudeln', 'Kartoffeln', 'Tofu', 'Hähnchenbrust', 'Lachs', 'Linsen', 'Kichererbsen', 'Brokkoli', 'Paprika', 'Gurke', 'Banane', 'Apfel', 'Heidelbeeren', 'Himbeeren', 'Olivenöl', 'Haferdrink'];
function ingFav() {
  const items = builderItems(), used = S.bkUse || {};
  const top = Object.entries(used).sort((a, b) => b[1] - a[1]).map(([f]) => items.find(i => i.full === f)).filter(Boolean);
  const def = ING_DEF.map(n => items.find(i => i.nn.startsWith(norm(n)))).filter(Boolean);
  return [...new Map([...top, ...def].map(i => [i.key, i])).values()].slice(0, 24);
}
function rankSearch(list, q, txt) {
  const toks = q.split(/\s+/).filter(Boolean);
  return list.map(x => { const t = txt(x); if (!toks.every(k => t.includes(k))) return null;
    const s = t.startsWith(toks[0]) ? 0 : (' ' + t).includes(' ' + toks[0]) || t.includes('(' + toks[0]) ? 1 : 2; return [s, t.length, x]; })
    .filter(Boolean).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
}
const favFoods = n => { const used = Object.entries(S.fav).sort((a, b) => b[1] - a[1]).map(x => foodById(x[0])).filter(Boolean);
  const def = ['kaffee', 'r_oats', 'quark_himb', 'eier2', 'shake', 'r_teriyaki', 'r_couscous', 'banane', 'nuesse', 'sushi12'].map(foodById).filter(Boolean);
  return [...new Map([...used, ...def].map(f => [f.id, f])).values()].slice(0, n); };
const fmT = (k, p) => S.set.showKcal ? `<b>${kc(k)}</b> kcal<br>${nf(p, 0)} g Eiweiß` : `<b>${nf(p, 0)} g</b><br>Eiweiß`;
const AD = { mode: 'dish', bcat: 'fav', amt: new Map(), open: false, added: null };
function addSheet(mode) {
  AD.mode = mode || 'dish'; AD.amt = new Map(); AD.open = false; AD.added = null;
  openSheet(`<div id="addSheet"><h2>Eintragen</h2><p class="tiny" style="margin:2px 0 0">${fDate === today() ? 'für heute' : 'für ' + dLong(fDate)}</p>
  <div class="addtop">
   <div class="sbox"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input id="fSearch" type="search" placeholder="Gericht oder Zutat suchen" autocomplete="off" enterkeyhint="search" aria-label="Suchen"><button class="sclr hide" id="fClr" aria-label="Suche leeren">×</button></div>
   <div class="mode" id="fMode" role="group" aria-label="Was eintragen?"><button data-fmode="dish">Gerichte</button><button data-fmode="ing">Zutaten</button></div>
   <div class="seg cats" id="fCats" role="group" aria-label="Kategorien"></div>
  </div>
  <div id="fGrid" class="rlist"></div>
  <div class="tray hide" id="bdTray">
   <div id="bdBody" class="hide"><div id="bdList"></div>
    <div class="two" style="margin-top:10px"><select class="inp" id="bdCat" aria-label="Mahlzeit">${MEALS.map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select><input class="inp" id="bdName" placeholder="Name (freiwillig)" autocomplete="off"></div>
    <label class="chk" style="margin-bottom:0"><input type="checkbox" id="bdSave"><span>Als eigenes Gericht speichern</span></label></div>
   <div class="trow"><button class="tsum" id="bdSum" aria-expanded="false"></button><button class="btn" id="bdGo">Eintragen</button></div>
  </div></div>`);
  $('#bdCat').value = hour() < 10.5 ? 'f' : hour() < 14.5 ? 'm' : hour() < 17 ? 's' : 'a';
  const sh = $('#addSheet');
  sh.addEventListener('click', e => {
    const b = e.target.closest('[data-fmode],[data-bcat],[data-bk],[data-bdstep],#bdSum,#fClr,#fOwn,[data-swap],#sdDone'); if (!b) return;
    if (b.id === 'sdDone') return closeSheet();
    const ds = b.dataset;
    if (ds.fmode) { AD.mode = ds.fmode; return renderAdd(true); }
    if (ds.swap) { AD.mode = ds.swap; return renderAdd(true); }
    if (ds.bcat) { AD.bcat = ds.bcat; return renderAdd(true); }
    if (b.id === 'fClr') { $('#fSearch').value = ''; renderAdd(true); return $('#fSearch').focus(); }
    if (b.id === 'fOwn') return ownFoodSheet();
    if (b.id === 'bdSum') { AD.open = !AD.open; return drawTray(); }
    const items = builderItems();
    if (ds.bk) { const i = items.find(x => x.key === ds.bk); if (!i) return; AD.amt.has(i.key) ? AD.amt.delete(i.key) : AD.amt.set(i.key, i.base); b.setAttribute('aria-pressed', AD.amt.has(i.key)); return drawTray(); }
    if (ds.bdstep) { const [key, dir] = ds.bdstep.split('|'), i = items.find(x => x.key === key); const v = Math.max(0, +(AD.amt.get(key) + i.step * +dir).toFixed(2)); if (v <= 0) AD.amt.delete(key); else AD.amt.set(key, v); drawTray(); syncPressed(); }
  });
  sh.addEventListener('change', e => {
    const inp = e.target.closest('[data-bdamt]'); if (!inp) return;
    const v = num(inp.value);
    if (v > 0 && v < 5000) AD.amt.set(inp.dataset.bdamt, v); else if (v === 0) AD.amt.delete(inp.dataset.bdamt);
    drawTray(); syncPressed();
  });
  $('#fSearch').oninput = () => renderAdd(true);
  $('#bdGo').onclick = addIngredients;
  renderAdd();
}
const ingCalc = i => { const f = AD.amt.get(i.key) / i.base; return { k: i.k * f, p: i.p * f }; };
function syncPressed() { $$('#fGrid [data-bk]').forEach(b => b.setAttribute('aria-pressed', AD.amt.has(b.dataset.bk))); }
const BG_ORDER = ['Kartoffeln', 'Reis & Getreide', 'Brot', 'Gemüse & Salat', 'Soßen & Dips'];
function renderAdd(scrollTop) {
  if (!$('#addSheet')) return;
  const q = norm($('#fSearch').value.trim()), dish = AD.mode === 'dish', qq = esc($('#fSearch').value.trim());
  $('#fClr').classList.toggle('hide', !q);
  const cats = dish ? FIT.FOOD_CATS.map(([k, l]) => `<button aria-pressed="${k === fCat}" data-cat="${k}">${l}</button>`)
    : [['fav', 'Häufig'], ...FIT.BUILDER.map(g => [g.id, g.t])].map(([k, l]) => `<button aria-pressed="${k === AD.bcat}" data-bcat="${k}">${esc(l)}</button>`);
  $('#fCats').innerHTML = cats.join(''); $('#fCats').classList.toggle('hide', !!q);
  const dishes = q ? rankSearch(allFoods(), q, f => norm(f.n)) : null, ings = q ? rankSearch(builderItems(), q, i => i.nn) : null;
  $$('#fMode button').forEach(b => { const n = !q ? null : b.dataset.fmode === 'dish' ? dishes.length : ings.length; b.setAttribute('aria-pressed', b.dataset.fmode === AD.mode); b.innerHTML = (b.dataset.fmode === 'dish' ? 'Gerichte' : 'Zutaten') + (n == null ? '' : `<small>${n}</small>`); });
  let list, html = '';
  const catName = c => (FIT.FOOD_CATS.find(x => x[0] === c) || [, ''])[1];
  if (dish) {
    if (q) list = dishes.slice(0, 60);
    else if (fCat === 'fav') list = favFoods(16);
    else list = allFoods().filter(f => inCat(f, fCat)).sort((a, b) => a.n.localeCompare(b.n, 'de'));
    if (!q && fCat === 'bl') list.sort((a, b) => BG_ORDER.indexOf(a.bg) - BG_ORDER.indexOf(b.bg) || a.n.localeCompare(b.n, 'de'));
    let lastG = null;
    html = list.map(f => (!q && fCat === 'bl' && f.bg !== lastG ? `<div class="lgrp">${esc(lastG = f.bg)}</div>` : '') + `<button class="frow ${f.g ? 'g' : ''}" data-food="${f.id}"><span class="fn"><b>${esc(f.n)}</b>${q ? `<small>${esc(catName(f.c))}${f.g ? ' · Genuss' : ''}</small>` : f.g ? '<small>Genuss</small>' : f.rec ? '<small>Rezept</small>' : ''}</span><span class="fm">${fmT(f.k, f.p)}</span><span class="plus" aria-hidden="true">+</span></button>`).join('');
    if (AD.added) {
      const sides = [...new Set([...AD.added.sd, ...AD.added.done])].map(foodById).filter(Boolean);
      html = `<div class="sdbox" id="sdBox"><div class="row sb"><b>✓ ${esc(AD.added.n)}</b><button class="btn sm" id="sdDone">Fertig</button></div><p class="tiny" style="margin:4px 0 8px">Beilage dazu? Antippen trägt sie ein. Weitere findest du unter „Beilagen“.</p><div class="sdch">${sides.map(b => `<button class="sdc" data-food="${b.id}" aria-pressed="${AD.added.done.has(b.id)}"><b>${AD.added.done.has(b.id) ? '✓ ' : '+ '}${esc(b.n)}</b><small>${S.set.showKcal ? kc(b.k) + ' kcal · ' : ''}${b.p} g</small></button>`).join('')}<button class="sdc more" data-cat="bl"><b>Andere Beilage ›</b></button></div></div>` + html;
    }
    if (q && ings.length) html += `<button class="swap" data-swap="ing">${ings.length} ${ings.length === 1 ? 'Zutat' : 'Zutaten'} zu „${qq}“ ansehen ›</button>`;
  } else {
    list = q ? ings.slice(0, 80) : AD.bcat === 'fav' ? ingFav() : builderItems().filter(i => i.g === AD.bcat).sort((a, b) => a.n.localeCompare(b.n, 'de') || a.det.localeCompare(b.det, 'de'));
    if (!q && AD.bcat === 'fav') html = `<p class="tiny" style="margin:2px 0 6px">Antippen zum Auswählen. Unten Mengen anpassen und gemeinsam eintragen.</p>`;
    html += list.map(i => `<button class="frow ing" data-bk="${i.key}" aria-pressed="${AD.amt.has(i.key)}"><span class="fn"><b>${esc(i.n)}</b><small>${esc(i.det || '1 Portion')}${q ? ' · ' + esc(i.gt) : ''}</small></span><span class="fm">${fmT(i.k, i.p)}</span><span class="plus" aria-hidden="true"></span></button>`).join('');
    if (q && dishes.length) html += `<button class="swap" data-swap="dish">${dishes.length} ${dishes.length === 1 ? 'Gericht' : 'Gerichte'} zu „${qq}“ ansehen ›</button>`;
  }
  if (q && !list.length) html = `<p class="mute" style="margin:10px 2px">Keine ${dish ? 'Gerichte' : 'Zutaten'} zu „${qq}“.</p>` + html;
  html += `<div class="ownrow"><span class="tiny">Nicht dabei?</span><button class="btn ghost sm" id="fOwn">+ Eigenes anlegen</button></div>`;
  $('#fGrid').innerHTML = html;
  drawTray();
  if (scrollTop) { const sh = $('#sheetHost .sheet'), top = $('#addSheet .addtop'); if (sh && top && sh.scrollTop > top.offsetTop - 52) sh.scrollTop = top.offsetTop - 52; }
}
function drawTray() {
  const items = builderItems(), chosen = items.filter(i => AD.amt.has(i.key));
  const k = chosen.reduce((a, i) => a + ingCalc(i).k, 0), p = Math.round(chosen.reduce((a, i) => a + ingCalc(i).p, 0));
  $('#bdTray').classList.toggle('hide', !chosen.length);
  if (!chosen.length) AD.open = false;
  $('#bdBody').classList.toggle('hide', !AD.open);
  $('#bdSum').setAttribute('aria-expanded', AD.open);
  $('#bdSum').innerHTML = `<b>${chosen.length} ${chosen.length === 1 ? 'Zutat' : 'Zutaten'} · ${S.set.showKcal ? kc(k) + ' kcal · ' : ''}${p} g Eiweiß</b><span class="tiny">${AD.open ? 'Mengen ausblenden ▾' : 'Mengen anpassen ▴'}</span>`;
  $('#bdList').innerHTML = chosen.map(i => `<div class="trw"><div style="flex:1;min-width:0"><b style="font-size:14px">${esc(i.n)}</b><div class="tiny">${S.set.showKcal ? kc(ingCalc(i).k) + ' kcal · ' : ''}${nf(ingCalc(i).p, 0)} g Eiweiß</div></div>
      <button class="x" data-bdstep="${i.key}|-1" aria-label="weniger">−</button><input class="inp" data-bdamt="${i.key}" inputmode="decimal" value="${nf(AD.amt.get(i.key))}" aria-label="Menge ${esc(i.n)}"><span class="tiny" style="width:30px">${i.unit}</span><button class="x" data-bdstep="${i.key}|1" aria-label="mehr">+</button></div>`).join('');
  return { chosen, k: Math.round(k), p };
}
function addIngredients() {
  const { chosen, k, p } = drawTray(); if (!chosen.length) return;
  const n = $('#bdName').value.trim() || chosen.map(i => i.n + (i.unit === 'Port.' ? (AD.amt.get(i.key) !== 1 ? ' ×' + nf(AD.amt.get(i.key)) : '') : ' ' + nf(AD.amt.get(i.key)) + ' ' + i.unit)).join(' + ');
  const parts = chosen.map(i => ({ n: i.n, amt: AD.amt.get(i.key), u: i.unit }));
  S.bkUse = S.bkUse || {}; chosen.forEach(i => { S.bkUse[i.full] = (S.bkUse[i.full] || 0) + 1; });
  const m = $('#bdCat').value, c = { f: 'fr', m: 'mi', s: 'sn', a: 'ab' }[m];
  const f = { id: 'bk_' + Date.now().toString(36), n, k, p, parts, c, m, bk: 1 };
  if ($('#bdSave').checked) { const mf = { ...f, id: 'my_' + Date.now().toString(36), my: 1 }; delete mf.bk; S.myFoods.push(mf); addFood(fDate, mf); dayFood(fDate).slice(-1)[0].m = m; save(); } else addFood(fDate, f);
  closeSheet(); renderAll(); toast(`${n.length > 40 ? n.slice(0, 40) + '…' : n} eingetragen`);
}
/* Eiweiß-Lücke am Abend */
function proteinGap(d) {
  const t = dayTot(d), gap = Math.round(S.set.protein - t.p), left = kcalTarget(d) - t.k;
  if (gap < 12 || !t.n) return null;
  const hadDinner = dayFood(d).some(f => { const x = foodById(f.id); return x && (x.c === 'ab' || (x.rec && x.t.includes('ab'))) && hour() >= 17 && f.t > new Date().setHours(16, 0, 0, 0); });
  const planned = (S.mplan[monday(d)] || {}).ab || [];
  const dinners = hadDinner ? [] : FIT.RECIPES.filter(r => r.t.includes('ab'));
  const snacks = FIT.GAP_SNACKS.map(foodById).filter(Boolean);
  const combos = [];
  for (const a of dinners) { combos.push([a]); for (const b of snacks) combos.push([a, b]); }
  for (const a of snacks) { combos.push([a]); for (const b of snacks) if (a.id < b.id) combos.push([a, b]); }
  const score = c => {
    const p = c.reduce((s, x) => s + x.p, 0), k = c.reduce((s, x) => s + x.k, 0);
    let sc = Math.min(p, gap) / gap * 100 - Math.max(0, p - gap - 15) * .5 - (S.set.showKcal ? Math.max(0, k - left - 100) * .12 : 0) - (c.length - 1) * 5;
    if (c.some(x => planned.includes(x.id))) sc += 12;
    if (!hadDinner && !c.some(x => x.rec)) sc -= 25;
    return { c, p, k, sc };
  };
  const ranked = combos.map(score).sort((x, y) => y.sc - x.sc), out = [], seen = new Set();
  for (const r of ranked) { if (seen.has(r.c[0].id)) continue; seen.add(r.c[0].id); out.push(r); if (out.length >= 3) break; }
  return { gap, hadDinner, sug: out };
}
function gapHTML(d) {
  const g = proteinGap(d); if (!g || !g.sug.length) return '';
  const sx = x => `<div class="row sb" style="margin-top:10px;flex-wrap:nowrap"><span style="font-size:14px">${x.c.map(y => esc((y.ico || '') + ' ' + y.n)).join(' + ')} <span class="tiny">· +${x.p} g${S.set.showKcal ? ' · ' + kc(x.k) + ' kcal' : ''}</span></span><button class="btn sm" data-gapadd="${x.c.map(y => y.id).join(',')}" style="flex:none">Eintragen</button></div>`;
  return `<div class="gapl"><b>Noch ${g.gap} g Eiweiß bis zu deinem Ziel.</b> <span class="mute">${g.hadDinner ? 'Ein kleiner Snack reicht:' : 'Passt zum Abendessen:'}</span>${sx(g.sug[0])}${g.sug.length > 1 ? `<details style="margin-top:6px"><summary class="tiny" style="cursor:pointer;padding:6px 0">Weitere Vorschläge</summary>${g.sug.slice(1).map(sx).join('')}</details>` : ''}</div>`;
}

/* ---------- Wochenplan, Meal Prep & Einkaufsliste ---------- */
function planWeek() { const d = today(); return wd(d) >= 5 && !S.set.planThis ? addD(monday(d), 7) : monday(d); }
const mp = m => { const x = S.mplan[m] = S.mplan[m] || { fr: null, mw: null, mk: null, ab: [], n: 1 }; if (!Array.isArray(x.ab)) x.ab = []; return x; };
const recById = id => FIT.RECIPES.find(r => r.id === id);
const PANTRY = /salz|pfeffer|gewürz|currypaste|currypulver|paprikapulver|sojasauce|teriyaki|misopaste|brühe|öl\b|olivenöl|sesamöl|erdnussmus|honig|backkakao|chiasamen|sesam|dill|petersilie|minze|schnittlauch|knoblauch|ingwer|essig/i;
function shopList(m) {
  const Pm = S.mplan[m]; if (!Pm) return [];
  const portions = [];
  if (Pm.fr) portions.push([Pm.fr, 2]); if (Pm.mw) portions.push([Pm.mw, 2]); if (Pm.mk) portions.push([Pm.mk, 2]);
  for (const id of Pm.ab || []) portions.push([id, Pm.n || 1]);
  const map = new Map();
  for (const [id, n] of portions) {
    const r = recById(id); if (!r) continue;
    for (let part of r.ing) {
      part = part.trim(); if (!part) continue;
      const mm = part.match(/^(\d+(?:[.,]\d+)?|½|¼)\s*(g|ml|EL|TL|Scheibe|Scheiben)?\s+(.+)$/);
      let q = null, u = '', name = part;
      if (mm) { q = mm[1] === '½' ? .5 : mm[1] === '¼' ? .25 : num(mm[1]); u = (mm[2] || '').replace(/^Scheiben$/, 'Scheibe'); name = mm[3]; }
      const clean = name.replace(/\s*\(.*?\)\s*/g, ' ').trim(), key = clean.toLowerCase() + '|' + u;
      const e = map.get(key) || { name: clean, u, q: 0, hasQ: false };
      if (q != null) { e.q += q * n; e.hasQ = true; }
      map.set(key, e);
    }
  }
  const fmt = e => { let q = e.q, u = e.u; if (u === 'g' && q >= 1000) { q /= 1000; u = 'kg'; } if (u === 'ml' && q >= 1000) { q /= 1000; u = 'l'; } if (q > 1 && u === 'Scheibe') u = 'Scheiben'; return nf(q, 1) + (u ? ' ' + u : '') + ' '; };
  return [...map.entries()].map(([k, e]) => ({ k, label: (e.hasQ ? fmt(e) : '') + e.name, pantry: PANTRY.test(e.name) })).sort((a, b) => a.pantry - b.pantry || a.label.localeCompare(b.label, 'de'));
}
function shopOpen() { const m = planWeek(), got = S.shop[m] || {}; return shopList(m).filter(i => !got[i.k]).length + S.shopX.filter(x => !x.d).length; }
/* Was heute zum Essen ansteht (Uni-Rhythmus) */
function foodToday(d) {
  const W = FIT.WEEK_FOOD[wd(d)], Pm = S.mplan[monday(d)] || {}, out = { text: W.t, add: [] };
  if (isVac(d)) { out.text = 'Urlaub: genießen, Eiweiß einfach im Blick behalten.'; return out; }
  if (W.fr && Pm.fr) out.add.push(Pm.fr);
  if (W.mi === 'warm' && Pm.mw) out.add.push(Pm.mw);
  if (W.mi === 'kalt' && Pm.mk) out.add.push(Pm.mk);
  return out;
}
function prepToday(d) {
  const wdd = wd(d), m = monday(d);
  if (wdd === 6) { const nm = addD(m, 7), Pm = S.mplan[nm] || {}; return { k: 'so', h: 'Meal Prep für Di & Mi', ids: [Pm.mw].filter(Boolean), m: nm }; }
  if (wdd === 2) { const Pm = S.mplan[m] || {}; return { k: 'mi', h: 'Meal Prep für Do & Fr', ids: [Pm.mk, Pm.fr].filter(Boolean), m }; }
  return null;
}

/* ---------- Gewicht & Maße ---------- */
function wtSeries() { return Object.entries(S.wt).sort((a, b) => a[0] < b[0] ? -1 : 1).map(([d, v]) => ({ d, v })); }
function wtTrend() { let e = null; return wtSeries().map(p => { e = e == null ? p.v : e + .4 * (p.v - e); return { d: p.d, v: p.v, t: e }; }); }
const MEAS = [['taille', 'Taille'], ['huefte', 'Hüfte'], ['po', 'Po'], ['schenkel', 'Oberschenkel'], ['arm', 'Oberarm']];
const lastMeas = () => { const k = Object.keys(S.meas).sort(); return k.length ? k[k.length - 1] : null; };

/* ---------- Fotos (IndexedDB, nur auf dem Gerät) ---------- */
const IDB = {
  db: null,
  open() { return new Promise((res, rej) => { if (this.db) return res(this.db); const r = indexedDB.open('sarah-fotos', 1); r.onupgradeneeded = () => r.result.createObjectStore('p'); r.onsuccess = () => { this.db = r.result; res(this.db); }; r.onerror = () => rej(r.error); }); },
  async tx(mode, fn) { const db = await this.open(); return new Promise((res, rej) => { const t = db.transaction('p', mode), st = t.objectStore('p'), r = fn(st); t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error); }); },
  put(k, v) { return this.tx('readwrite', s => s.put(v, k)); },
  get(k) { return this.tx('readonly', s => s.get(k)); },
  del(k) { return this.tx('readwrite', s => s.delete(k)); }
};
function shrink(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => { const max = 900, f = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * f); c.height = Math.round(img.height * f); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', .8)); };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Bild')); };
    img.src = url;
  });
}
async function fillPhotos(root) { for (const el of (root || document).querySelectorAll('img[data-ph]:not([src])')) { try { const v = await IDB.get(el.dataset.ph); if (v) el.src = v; else el.alt = 'Foto fehlt auf diesem Gerät'; } catch (e) { } } }

/* ---------- Sommer-Programm: Blöcke ---------- */
const summerDate = () => /^\d{4}-\d{2}-\d{2}$/.test(S.set.summer || '') ? S.set.summer : FIT.SUMMER.date;
function blockOf(d) { const w = Math.max(1, weekNo(d)); return FIT.SUMMER.blocks.find(b => w >= b.from && w <= b.to) || FIT.SUMMER.blocks[FIT.SUMMER.blocks.length - 1]; }
function effEx(e, d) { const b = blockOf(d).n, o = (e.bl && e.bl[b]) || {}; return { ...e, ...o }; }
const exActive = (e, d) => !e.blocks || e.blocks.includes(blockOf(d).n);
const activeEx = (k, d) => sessEx(k).filter(e => exActive(e, d));
/* Blockwechsel: anderer Wiederholungsbereich → Gewicht einmal anpassen */
function syncBlock(e, d) {
  const pr = S.prog[e.id], b = blockOf(d).n; if (!pr) return null;
  if (pr.blk == null) { pr.blk = b; return null; }
  if (pr.blk === b) return null;
  const old = effEx(e, addD(S.set.start, (FIT.SUMMER.blocks.find(x => x.n === pr.blk) || { from: 1 }).from * 7 - 7)), nw = effEx(e, d);
  pr.blk = b;
  if (e.kind !== 'w' || !pr.w || nw.lo === old.lo) { pr.t = clamp(pr.t, nw.lo, nw.hi); return null; }
  pr.w = roundTo(pr.w * (nw.lo < old.lo ? 1.07 : .93), e.inc || 1); pr.t = nw.lo; pr.st = 0;
  return nw.lo < old.lo ? `Neuer Block: schwerer, ${nf(pr.w)} kg × ${nw.lo}–${nw.hi}` : `Neuer Block: mehr Wiederholungen, ${nf(pr.w)} kg × ${nw.lo}–${nw.hi}`;
}
/* Sätze pro Woche: Po (gewichtet) und Oberkörper/Rumpf */
function weekSets(d) {
  let g = 0, up = 0;
  for (const w of weekWos(d)) for (const [id, sets] of Object.entries(w.ex || {})) { const e = findEx(id); if (!e) continue; g += (e.g || 0) * sets.length; if (e.up) up += sets.length; }
  return { g: Math.round(g * 2) / 2, up };
}

/* ---------- Training: Ziele & Progression ---------- */
const sessEx = k => S.sess[k];
const sessDef = k => FIT.SESSIONS[k] || FIT.HOME[k] || FIT.SESSIONS.a;
/* Alternative je Übung: wählbar im Player oder in der Übungsliste, ersetzt die Übung an diesem Tag. Eigener Fortschritt je Alternative. */
const ALT = {}; for (const ss of Object.values(FIT.SESSIONS)) for (const e of ss.ex) if (e.alt) ALT[e.id] = e.alt;
function altDef(e) {
  const a = e && ALT[e.id]; if (!a) return null;
  const bl = {}; for (const [k, v] of Object.entries(e.bl || {})) if (v.s) bl[k] = { s: v.s };
  return { s: e.s, rest: e.rest, g: e.g, up: e.up, blocks: e.blocks, w: 0, inc: 0, ...a, bl, base: e.id };
}
const altOn = (d, id) => !!(((S.day[d] || {}).alt || {})[id] && ALT[id]);
const dayEx = (e, d) => altOn(d, e.id) ? altDef(e) : e;
const HOME_EX = Object.values(FIT.HOME).flatMap(h => h.ex);
function findEx(id) {
  for (const k of FIT.ROTATION) for (const e of sessEx(k)) { if (e.id === id) return e; if (ALT[e.id] && ALT[e.id].id === id) return altDef(e); }
  return HOME_EX.find(e => e.id === id);
}
const HOME_FOR = { a: 'h1', b: 'h2', c: 'h3' };
const isStrength = w => w.type === 'gym' || w.type === 'home';
const leiste = d => { const c = chk(d); return !!(c && (c.body || []).includes('leiste')); };
function targetFor(e0, d, soft) {
  const e = effEx(e0, d), pr = S.prog[e.id] || { w: e.w, t: e.lo };
  let w = pr.w, s = e.s; const notes = [];
  if (soft) { s = s > 2 ? s - 1 : s; notes.push('Leichte Variante: ein Satz weniger, Gewicht halten.'); }
  else if (S.reduceNext && e.kind === 'w') { w = roundTo(w * .9, e.inc || 1); notes.push('Nach der Pause: 90 % Gewicht.'); }
  if (leiste(d) && e.lg) notes.push(e.lg);
  if (!pr.n && e.kind === 'w') notes.push('Erstes Mal: Nimm ein Gewicht, bei dem noch 2–3 Wiederholungen gehen würden. Die App übernimmt es.');
  return { n: e.n, kind: e.kind, s, lo: e.lo, hi: e.hi, w, t: clamp(pr.t || e.lo, e.lo, e.hi), note: notes.join(' ') };
}
function lastPerf(id) { for (let i = S.wo.length - 1; i >= 0; i--) { const w = S.wo[i]; if (w.ex && w.ex[id]) return { d: w.date, sets: w.ex[id] }; } return null; }
const e1rm = (w, r) => w * (1 + r / 30);
function bestE1(sets) { let b = 0; for (const s of sets) if (s.r > 0) b = Math.max(b, s.w ? e1rm(s.w, s.r) : s.r); return b; }
function progress(e, sets, soft, reduced) {
  const pr = S.prog[e.id] = S.prog[e.id] || { w: e.w, t: e.lo, st: 0, n: 0 };
  const done = sets.filter(s => s.r > 0); if (!done.length) return null;
  const used = e.kind === 'w' ? Math.max(...done.map(s => s.w || 0)) : 0;
  const first = !pr.n; pr.n = (pr.n || 0) + 1;
  if (e.kind === 'w' && (first || used > pr.w)) pr.w = used;
  if (soft || reduced) return null; // leichte Variante oder nach Krankheit mit 90 %: kein Plateau-Zähler, keine Steigerung
  const minR = Math.min(...done.map(s => s.r)), prevVol = pr.vol || 0;
  const vol = done.reduce((a, s) => a + s.r * (e.kind === 'w' ? (s.w || 1) : 1), 0) / done.length; // je Satz, damit leichte Varianten mit weniger Sätzen vergleichbar bleiben
  let msg = null;
  if (done.length >= sets.length && minR >= e.hi) {
    if (e.kind === 'w' && e.inc) { pr.w = roundTo(pr.w + e.inc, e.inc); pr.t = e.lo; msg = `${e.n}: nächstes Mal ${nf(pr.w)} kg`; }
    else { pr.t = e.hi; msg = `${e.n}: ${e.hi}${e.kind === 't' ? ' Sek.' : ' Wdh.'} sitzen. Zeit für eine schwerere Variante.`; }
  } else if (minR >= pr.t) pr.t = Math.min(e.hi, minR + 1);
  pr.st = first || vol > prevVol || msg ? 0 : (pr.st || 0) + 1;
  pr.vol = vol;
  return msg;
}
const plateau = id => !!(S.prog[id] && S.prog[id].st >= 3);

/* ---------- Kopf, Ring, Hilfen ---------- */
let route = 'heute';
const TITLES = { heute: 'Heute', training: 'Training', essen: 'Essen', balance: 'Balance', verlauf: 'Verlauf', profil: 'Profil' };
function setHeader() {
  const d = today(), ci = cycInfo(d), pe = periodOn(d), w = weekNo(d);
  $('#hDate').textContent = dLong(d);
  $('#hTitle').textContent = route === 'heute' ? greet() : TITLES[route];
  const chips = [w >= 1 ? 'Woche ' + w : 'Start am ' + dShort(S.set.start)];
  if (ci) chips.push(PH[ci.ph].ico + ' ' + PH[ci.ph].n);
  if (pe) chips.push((pe.t === 'pruef' ? '📚 ' : '🏖️ ') + pe.n);
  else if (isSick(d)) chips.push('🤒 Pause');
  $('#hSub').innerHTML = route === 'heute' ? chips.map(c => `<span class="pill">${esc(c)}</span>`).join('') : '';
}
function greet() { const h = hour(), n = S.set.name || 'du'; return h < 11 ? `Guten Morgen, ${n}` : h < 17 ? `Hallo ${n}` : `Guten Abend, ${n}`; }
/* Drei Tagesringe (außen → innen) */
function ringSvg(rs) {
  return rs.map((x, i) => {
    const r = 58 - i * 15, c = 2 * Math.PI * r, f = clamp(x.f || 0, 0, 1);
    return `<circle cx="66" cy="66" r="${r}" fill="none" stroke="var(${x.bg})" stroke-width="12"/>` + (f > 0 ? `<circle cx="66" cy="66" r="${r}" fill="none" stroke="var(${x.col})" stroke-width="12" stroke-linecap="round" stroke-dasharray="${Math.max(c * f, .1)} ${c}" transform="rotate(-90 66 66)"/>` : '');
  }).join('');
}
function rangeBar(l, v, lo, hi, goal, u) {
  const max = (hi || goal) * 1.25, f = v / max, ok = v >= lo && (!hi || v <= hi);
  const mk = x => `<span class="mk" style="left:${clamp(x / max, 0, 1) * 100}%"></span>`;
  return `<div><div class="lbl"><span>${l}</span><span>${kc(v)} ${u} · ${hi ? `${kc(lo)}–${kc(hi)}` : `ab ${kc(lo)}`}${ok ? ' ✓' : ''}</span></div><div class="bar"><i style="width:${clamp(f, 0, 1) * 100}%"></i>${mk(lo)}${hi ? mk(hi) : ''}</div></div>`;
}
function kcalNote(d) {
  if (!S.set.showKcal) return '';
  const ki = kcalInfo(d);
  return `<div class="tiny">Ziel ${kc(ki.total)} kcal = Grundbedarf ${kc(ki.base)}${ki.done.map(y => ` + ${esc(y.t)} ${kc(y.k)}`).join('')}</div>${ki.planned ? `<div class="tiny" style="color:var(--acc)">Nach dem Training (${esc(ki.planned.t)}): ca. +${kc(ki.planned.k)} kcal, sobald es gespeichert ist</div>` : ''}`;
}
function foodBars(d) { const t = dayTot(d), ev = dayEval(d); return rangeBar('Eiweiß', t.p, ev.pMin, null, S.set.protein, 'g') + (S.set.showKcal ? rangeBar('Kalorien', t.k, ev.kLo, ev.kHi, ev.kt, 'kcal') : ''); }
const SESS_ICO = k => (FIT.SESSIONS[k] || {}).ico || '🏋️';
const OTHER_ICO = Object.fromEntries(FIT.OTHER.map(o => [o[0], o[2]]));
function woIco(w) { return w.type === 'home' ? '🏠' : w.type === 'gym' ? SESS_ICO(w.s) : w.type === 'calm' ? ((FIT.CALM.find(c => c.id === w.c) || {}).ico || '🌿') : OTHER_ICO[w.type] || '✅'; }
function woTitle(w) {
  if (w.type === 'gym' || w.type === 'home') return sessDef(w.s).name + (w.soft ? ' (leicht)' : '');
  if (w.type === 'calm') return (FIT.CALM.find(c => c.id === w.c) || {}).n || 'Ruhige Einheit';
  const o = FIT.OTHER.find(x => x[0] === w.type); return (w.name || (o ? o[1] : 'Bewegung')) + (w.dur ? ` ${w.dur} Min.` : '');
}
/* Länger schwere Tage? Sanfter Hinweis auf Unterstützung */
function lowDays(d) { let n = 0; for (let i = 0; i < 7; i++) { const x = addD(d, -i), c = chk(x), j = S.jr[x]; const m = Math.min(c && c.mood ? c.mood : 9, ...(j || []).map(e => e.mood || 9)); if (m <= 2) n++; } return n; }
const HELP = `<div class="help"><b>Es ist okay, sich Hilfe zu holen.</b> Wenn es dir länger schwerfällt, sprich mit jemandem, dem du vertraust, oder mit deiner Hausärztin. ${FIT.PSY.help.map(([l, n]) => `<div style="margin-top:6px">${esc(l)}: <a href="tel:${n.replace(/\s/g, '')}">${esc(n)}</a></div>`).join('')}</div>`;

/* ---------- Heute ---------- */
function renderHeute() {
  const d = today(), p = planFor(d), wos = woOn(d), t = dayTot(d), fd = fest(d), c = chk(d), md = mode(d), items = [];
  // 1 Check-in
  items.push(c ? { k: 'chk', ico: '☀️', done: true, h: 'Check-in erledigt', p: chkLine(c), act: `<button class="btn ghost sm" data-checkin>Ändern</button>` }
    : { k: 'chk', ico: '☀️', h: 'Kurzer Check-in', p: 'Schlaf, Energie, Stimmung, Körper. 30 Sekunden, danach passt sich dein Tag an.', act: `<button class="btn" data-checkin>Check-in starten</button>` });
  // 2 Bewegung
  let tr;
  const moved = wos.length > 0;
  if (p.kind === 'sick') tr = { ico: '🤒', h: 'Pause: gesund werden', p: 'Heute zählt nur Erholung. Tee, Schlaf, vielleicht ein kurzer Spaziergang an der Luft.', done: true };
  else if (moved) tr = { ico: woIco(wos[0]), h: 'Bewegung erledigt', p: wos.map(woTitle).join(' · '), done: true, act: `<button class="btn ghost sm" data-other>Noch etwas eintragen</button>` };
  else if (p.kind === 'urlaub') tr = { ico: '🏖️', h: 'Urlaub', p: 'Kein Plan, kein Muss. Spaziergänge, Schwimmen und Tanzen zählen trotzdem.', done: true, act: `<button class="btn ghost" data-other>Bewegung eintragen</button>` };
  else if (p.kind === 'gym') {
    const ss = FIT.SESSIONS[p.s], soft = md.m === 'locker';
    tr = { ico: ss.ico, h: `Studio: ${ss.name}${p.flex ? ' (zum Nachholen)' : ''}`, p: `${ss.sub}${soft ? ` · Heute passt die leichte Variante (${md.why}).` : md.m === 'ehrgeizig' ? ' · Guter Tag für eine Wiederholung mehr 💪' : ''}`,
      act: `<button class="btn" data-start="${p.s}"${soft ? ' data-soft="1"' : ''}>Training starten${soft ? ' (leicht)' : ''}</button><div class="acts2">${soft ? `<button class="btn ghost sm" data-start="${p.s}">Normal trainieren</button>` : `<button class="btn ghost sm" data-start="${p.s}" data-soft="1">Leichte Variante</button>`}<button class="btn ghost sm" data-skip>Heute nicht</button></div><button class="btn ghost sm" data-start="${HOME_FOR[p.s] || 'h1'}" style="margin-top:8px">🏠 Lieber daheim: ${esc(FIT.HOME[HOME_FOR[p.s] || 'h1'].name)}</button>${soft ? `<button class="btn ghost sm" data-calm="${calmFor(d)}" style="margin-top:8px">Stattdessen ruhige Einheit</button>` : ''}` };
  } else {
    const cid = calmFor(d), cc = FIT.CALM.find(x => x.id === cid);
    tr = { ico: '🌿', h: 'Erholung', p: (p.why ? p.why + ' ' : '') + `Lust auf etwas Ruhiges? ${cc.n} (${cc.min} Min.) oder ein Spaziergang.`, done: true, act: `<div class="acts2"><button class="btn ghost sm" data-calm="${cid}">${cc.ico} ${cc.n}</button><button class="btn ghost sm" data-other>Eintragen</button></div>` };
  }
  items.push({ k: 'move', ...tr });
  // 3 Meal Prep (So & Mi)
  const pr = prepToday(d);
  if (pr && !isVac(d)) {
    const done = !!(S.day[d] && S.day[d].prep), names = pr.ids.map(recById).filter(Boolean);
    items.push({ k: 'prep', ico: '🥡', h: pr.h, done, ring: false, p: names.length ? names.map(r => r.ico + ' ' + r.n).join(' + ') + ' · je 2 Portionen' : 'Noch nichts geplant. Im Wochenplan unter „Essen“ auswählen, dann steht hier, was du kochst.',
      act: done ? '' : `<div class="acts2">${names.length ? '<button class="btn sm" data-prepdone>Erledigt</button>' : '<button class="btn sm" data-go="essen">Planen</button>'}<button class="btn ghost sm" data-shop>Einkaufsliste</button></div>` });
  }
  // 4 Essen
  const ev = dayEval(d), ft = foodToday(d), quick = ft.add.map(recById).filter(Boolean).filter(r => !dayFood(d).some(f => f.id === r.id));
  items.push({ k: 'food', ico: '🥗', h: fd ? `Festtag: ${fd}` : ev.closed ? 'Essen abgeschlossen' : 'Essen & Eiweiß', done: ev.closed, ring: ev.closed,
    p: ev.closed ? evalText(ev) : fd ? 'Genieß den Tag. Er zählt nicht ins Genuss-Budget.' : ft.text,
    extra: `<div class="mini">${foodBars(d)}</div>${quick.length && !ev.closed ? `<div class="row" style="margin-top:10px">${quick.map(r => `<button class="btn ghost sm" data-food="${r.id}">${r.ico} ${esc(r.n)} eintragen</button>`).join('')}</div>` : ''}${!ev.closed && hour() >= 16 ? gapHTML(d) : ''}${!ev.closed && hour() >= 18 ? `<button class="btn ghost sm" data-wave="hunger" style="margin-top:10px">🌊 Heißhunger? Welle reiten</button>` : ''}`,
    act: ev.closed ? `<button class="btn ghost sm" data-dayopen>Wieder öffnen</button>` : `<div class="acts2"><button class="btn" data-go="essen">Essen eintragen</button><button class="btn ghost" data-dayclose ${t.n ? '' : 'disabled'}>Tag abschließen</button></div>` });
  // 5 Abend-Moment
  const jn = (S.jr[d] || []).length;
  items.push({ k: 'jr', ico: '📖', h: jn ? 'Tagebuch: festgehalten' : 'Abend-Moment', done: jn > 0, p: jn ? `${jn} Eintrag${jn > 1 ? 'e' : ''} heute. Danke, dass du dir die Zeit nimmst.` : hour() >= 17 ? FIT.PROMPTS[dayNum(d) % FIT.PROMPTS.length] : 'Heute Abend: 2 Minuten für dein Gefühle-Tagebuch.', act: `<button class="btn ${jn || hour() < 17 ? 'ghost sm' : ''}" data-journal>${jn ? 'Noch etwas notieren' : 'Tagebuch öffnen'}</button>` });
  // Wiegetag (zählt nicht zum Ring)
  if (wd(d) === +S.set.weighDay) {
    const v = S.wt[d], lm = lastMeas(), measDue = !lm || dayNum(d) - dayNum(lm) >= 28;
    items.push({ k: 'wt', ico: '⚖️', ring: null, h: 'Wiegetag', done: v != null, p: v != null ? `${nf(v)} kg eingetragen. Nur eine Zahl von vielen.` : 'Morgens, nach der Toilette. Eine Zahl, kein Urteil. Du kannst es auch auslassen.',
      act: (v != null ? '' : `<div class="row" style="flex-wrap:nowrap"><input class="inp" id="wtIn" type="text" inputmode="decimal" autocomplete="off" placeholder="kg" style="flex:1"><button class="btn sm" id="wtSave" style="width:auto">Speichern</button></div>`) + (measDue ? `<button class="btn ghost sm" data-meas style="margin-top:8px">📏 Maße nehmen (einmal im Monat)</button>` : '') });
  }
  const mv = items.find(i => i.k === 'move'), pMin = ev.pMin || S.set.protein, wv = S.water[d] || 0, wg = waterGoal(d);
  const rings = [
    { f: mv.done ? 1 : 0, col: '--acc-s', bg: '--acc2', l: 'Bewegung', v: esc(p.kind === 'sick' ? 'Pause' : moved ? (wos.length > 1 ? wos.length + ' Einheiten' : woTitle(wos[0])) + ' ✓' : mv.done ? 'Erholung' : 'offen') },
    { f: t.p / pMin, col: '--lav', bg: '--lav2', l: 'Eiweiß', v: `${kc(t.p)} <small>/ ${kc(pMin)} g</small>` },
    { f: wv / wg, col: '--sky', bg: '--sky2', l: 'Wasser', v: `${nf(wv / 1000, 1)} <small>/ ${nf(wg / 1000, 1)} l</small>` }];
  $('#ringSvg').innerHTML = ringSvg(rings);
  $('#ringSvg').setAttribute('aria-label', rings.map(r => r.l + ' ' + Math.round(clamp(r.f, 0, 1) * 100) + ' %').join(', '));
  $('#ringLeg').innerHTML = rings.map(r => `<div><i style="background:var(${r.col})"></i><div><span>${r.l}</span><b>${r.v}</b></div></div>`).join('');
  const cur = items.find(i => !i.done);
  $('#nextLbl').textContent = cur ? 'Dein nächster Schritt' : 'Heute geschafft';
  $('#nextTitle').textContent = cur ? cur.h : 'Alles erledigt 🎉';
  $('#nextSub').textContent = cur ? '' : 'Schön, dass du so gut für dich sorgst.';
  $('#steps').innerHTML = items.map(i => `<li class="stepc ${i.done ? 'done' : i === cur ? 'cur' : ''}"><div class="no" aria-hidden="true">${i.done ? '✓' : i.ico}</div><div><h3>${esc(i.h)}</h3><p class="mute">${esc(i.p)}</p>${i.extra || ''}${i.act ? `<div class="acts">${i.act}</div>` : ''}</div></li>`).join('');
  if ($('#wtSave')) $('#wtSave').onclick = () => { const v = num($('#wtIn').value); if (!(v > 30 && v < 200)) return toast('Bitte ein Gewicht in kg eingeben'); S.wt[d] = v; save(); renderAll(); toast('Gespeichert'); };
  // Banner
  let bn = '';
  const pe = periodOn(d);
  if (pe && pe.t === 'pruef') bn += `<div class="banner"><b>📚 ${esc(pe.n)}:</b> ${gymGoal(d)} Studio-Einheiten pro Woche reichen völlig. Kurze Atempausen und Meal Prep helfen jetzt am meisten. Lernen ist auch Arbeit.</div>`;
  if (!pe) { const nx = S.set.periods.filter(x => x.from > d && dayNum(x.from) - dayNum(d) <= 7)[0]; if (nx) bn += `<div class="banner"><b>Bald:</b> ${esc(nx.n)} ab ${dShort(nx.from)}. ${nx.t === 'pruef' ? 'Plane jetzt schon Meal Prep für die erste Woche.' : 'Die App pausiert dann den Plan.'}</div>`; }
  if (isAutumn(d) && wd(d) === 0) bn += `<div class="banner"><b>🍂 Herbstzeit:</b> Genug schlafen, viel trinken, Eiweiß und Gemüse helfen deinem Immunsystem. Fühlst du dich angeschlagen, schalte im Profil die Krank-Pause ein. Dann zählt nichts gegen dich.</div>`;
  if (S.newPlan) bn += `<div class="banner"><b>🍑 Neu: dein Sommer-Programm.</b> Po im Fokus, Oberkörper und Rumpf jede Woche dabei, in 4 Blöcken bis zum Sommer. <div class="two" style="margin-top:8px"><button class="btn sm" data-go="training">Ansehen</button><button class="btn ghost sm" data-newplanok>Okay</button></div></div>`;
  { const b = blockOf(d), bs = addD(S.set.start, (b.from - 1) * 7); if (b.n > 1 && b.n <= 4 && dayNum(d) - dayNum(bs) < 7 && !S.rev['blk' + b.n]) bn += `<div class="banner"><b>Neuer Block ${b.n}: ${esc(b.t)}.</b> ${esc(b.d)} <button class="btn ghost sm" data-revok="blk${b.n}" style="margin-top:8px">Los geht's</button></div>`; }
  if (S.reduceNext) bn += `<div class="banner">Willkommen zurück 💛 Die nächste Einheit startet mit 90 % der Gewichte.</div>`;
  if (lowDays(d) >= 4) bn += `<div class="banner"><b>Die letzten Tage waren schwer.</b> Sei sanft mit dir. Die App fordert gerade nichts von dir.${HELP}</div>`;
  const bk = S.bk ? dayNum(d) - dayNum(ymd(new Date(S.bk))) : 99;
  if (bk >= 14 && S.wo.length + Object.keys(S.food).length > 5 && wd(d) === 6) bn += `<div class="banner">Zeit für eine Sicherung? Deine Daten liegen nur auf diesem iPhone. <button class="btn ghost sm" data-go="profil" style="margin-top:8px">Zur Sicherung</button></div>`;
  $('#hBanners').innerHTML = bn;
  safe(renderCycMini, '#cycMini'); safe(renderWater, '#waterCard'); safe(renderAlltagCard, '#alltagCard'); safe(renderWeekCard, '#weekCard'); safe(renderReview, '#reviewHost');
}
function chkLine(c) {
  const parts = [];
  if (c.sleepH) parts.push(`😴 ${c.sleepH === 9 ? '9+' : c.sleepH === 5 ? '≤5' : c.sleepH} Std.`);
  if (c.energy) parts.push(`⚡ Energie ${c.energy}/5`);
  if (c.mood) parts.push(`${MOODS[c.mood - 1][0]} Stimmung ${c.mood}/5`);
  if ((c.body || []).length) parts.push(c.body.map(b => (FIT.BODY.find(x => x[0] === b) || [, b])[1]).join(', '));
  return parts.join(' · ') || 'Gespeichert';
}
function calmFor(d) {
  const c = chk(d), ci = cycInfo(d);
  if (c && (c.body || []).some(b => b === 'bauch' || b === 'brust')) return 'zyklus';
  if (c && (c.body || []).includes('ruecken')) return 'ruecken';
  if (ci && (ci.ph === 'spaet' || ci.ph === 'ruhig')) return 'zyklus';
  if (hour() >= 19) return 'abend';
  return ['ruecken', 'yoga', 'pilates'][dayNum(d) % 3];
}
function renderCycMini() {
  const d = today(), ci = cycInfo(d), el = $('#cycMini');
  if (!ci) { el.innerHTML = `<div class="row sb" style="flex-wrap:nowrap"><div><h3>🌸 Dein Zyklus</h3><p class="mute">Auch mit Spirale gibt es oft einen Rhythmus. In 30 Sekunden eingerichtet, dann passt die App Training, Essen und Tipps daran an.</p></div><button class="btn sm" data-go="balance" style="flex:none">Einrichten</button></div>`; return; }
  const ph = PH[ci.ph], sug = cycSuggest(d), ns = cycForecast(d, 7).find(x => x.ph === 'spaet');
  el.innerHTML = `<div class="phase"><div class="ico" style="background:${ph.c}33">${ph.ico}</div><div style="flex:1"><div class="tiny">Tag ${ci.day} von ca. ${ci.L} · ${confDots(ci.conf)} ${CONF_TXT[ci.conf]}</div><h3>${ph.n}</h3><p class="mute" style="margin-top:2px">${esc(pick(FIT.CYC.tips[ci.ph].self, d))}</p></div></div>
  ${sug ? `<div class="banner" style="margin:10px 0 0"><b>${esc(sug.t)}</b><div class="two" style="margin-top:8px"><button class="btn sm" data-cycstart="${sug.d}">Ja, Tag 1</button><button class="btn ghost sm" data-cycno>Nein</button></div></div>` : ''}
  ${ns && ci.ph !== 'spaet' ? `<p class="tiny" style="margin-top:8px">🫶 Sensible Tage voraussichtlich ab ${WDL[wd(ns.d)]}, ${dShort(ns.d)}</p>` : ''}
  <div class="two" style="margin-top:10px"><button class="btn ghost sm" data-calday="${d}">Zeichen eintragen</button><button class="btn ghost sm" data-go="balance">Tipps für heute</button></div>`;
}
/* +0,5 l erst, wenn heute wirklich trainiert wurde (Studio oder mind. 30 Min. Bewegung) */
const sweaty = w => isStrength(w) || (w.dur || 0) >= 30;
const trainedOn = d => woOn(d).some(sweaty);
const waterGoal = d => (S.set.water || 2000) + (trainedOn(d) ? 500 : 0);
function renderWater() {
  const d = today(), v = S.water[d] || 0, g = waterGoal(d), f = v / g;
  $('#waterCard').innerHTML = `<div class="row sb"><h3>💧 Wasser</h3><span class="tiny">${nf(v / 1000, 2)} / ${nf(g / 1000, 1)} l</span></div>
  <div class="bar" style="margin-top:10px"><i style="width:${clamp(f, 0, 1) * 100}%;background:linear-gradient(90deg,#6ea8f0,#a9d4fb)"></i></div>
  <div class="row" style="margin-top:12px;flex-wrap:nowrap"><button class="btn ghost sm" data-water="250" style="flex:1">🥛 Glas</button><button class="btn ghost sm" data-water="500" style="flex:1">🍶 Flasche</button><button class="x" data-water="-250" aria-label="Ein Glas zurücknehmen">−</button></div>
  <p class="tiny" style="margin-top:8px">${f >= 1 ? 'Ziel erreicht 💧 Ab jetzt nach Durst.' : trainedOn(d) ? 'Nach dem Training: +0,5 l dazu.' : planFor(d).kind === 'gym' ? 'Nach dem Training kommen 0,5 l dazu, sobald es gespeichert ist.' : 'Wasser und ungesüßter Tee zählen. Eine Flasche in der Uni-Tasche hilft.'}</p>`;
}
function alltagCtx() { const h = hour(); return h < 9 || h >= 22 ? 'zahn' : h < 17 ? 'sitz' : 'couch'; }
let alltagSel = null;
function renderAlltagCard() {
  if (!$('#alltagCard')) return;
  const d = today(), k = alltagSel || alltagCtx(), A = FIT.ALLTAG[k], n = S.alltag[d] || 0, off = dayNum(d) % A.items.length;
  const pick = [0, 1, 2].map(i => A.items[(off + i) % A.items.length]);
  $('#alltagCard').innerHTML = `<div class="row sb"><h3>${A.ico} Kleine Bewegung</h3><span class="tiny">${n ? n + '× heute' : ''}</span></div>
  <div class="seg">${Object.entries(FIT.ALLTAG).map(([kk, a]) => `<button aria-pressed="${kk === k}" data-actx="${kk}">${a.ico} ${esc(a.n)}</button>`).join('')}</div>
  <ul class="list">${pick.map(x => `<li><div class="grow"><b style="font-size:15px">${esc(x[0])}</b><div class="tiny">${esc(x[1])}</div></div></li>`).join('')}</ul>
  <button class="btn ghost sm" data-alltag style="margin-top:8px;width:100%">✓ Gemacht</button>`;
}
function renderWeekCard() {
  const d = today(), m = monday(d), ww = weekWos(d), wf = weekFood(d);
  const gym = ww.filter(isStrength).length, calm = ww.filter(w => !isStrength(w)).length;
  let dots = '';
  for (let i = 0; i < 7; i++) {
    const x = addD(m, i), w = woOn(x);
    const ico = w.length ? woIco(w[0]) : isSick(x) ? '🤒' : isVac(x) ? '🏖️' : fest(x) ? '🎉' : S.set.trainDays.includes(i) && x >= d ? '○' : '·';
    dots += `<div class="${w.length ? 'on' : ''} ${isSick(x) ? 'sick' : ''} ${x === d ? 't' : ''}"><span>${WD[i]}</span><b>${ico}</b></div>`;
  }
  const gf = wf.budget ? wf.g / wf.budget : 0;
  $('#weekCard').innerHTML = `<div class="row sb"><h3>Diese Woche</h3><span class="pill acc">Woche ${Math.max(1, weekNo(d))}</span></div>
  <div class="dots">${dots}</div>
  <div class="stats"><div class="stat"><b>${gym}/${gymGoal(d)}</b><span>Kraft</span></div><div class="stat"><b>${calm}</b><span>ruhig & mehr</span></div><div class="stat"><b>${wf.protDays}</b><span>Eiweiß-Tage</span></div></div>
  <div class="mini" style="margin-top:14px"><div><div class="lbl"><span>Genuss-Budget 🍫</span><span>${kc(wf.g)} / ${kc(wf.budget)} kcal</span></div><div class="bar hot"><i style="width:${clamp(gf, 0, 1) * 100}%"></i></div></div></div>
  <p class="mute" style="margin-top:8px">${gf >= 1 ? 'Diese Woche schon voll genossen. Nächste Woche ist wieder Platz.' : gf > .7 ? 'Noch etwas Genuss übrig, plan ihn bewusst ein.' : `Genuss ist eingeplant: ${Math.round(S.set.genuss * 100)} % deiner Woche, ohne schlechtes Gewissen.`}</p>`;
}
function weekSummary(m) {
  const e = addD(m, 6), ww = S.wo.filter(w => w.date >= m && w.date <= e), wf = weekFood(m);
  let sick = 0, vac = 0, wat = 0, moodS = 0, moodN = 0, jr = 0, br = 0, al = 0, cl = 0, inR = 0;
  for (let i = 0; i < 7; i++) { const x = addD(m, i); if (isSick(x)) sick++; if (isVac(x)) vac++; if ((S.water[x] || 0) >= waterGoal(x)) wat++; const c = chk(x); if (c && c.mood) { moodS += c.mood; moodN++; } jr += (S.jr[x] || []).length; br += S.breath[x] || 0; al += S.alltag[x] || 0; if (!fest(x)) { const ev = dayEval(x); if (ev.closed && ev.t.n) { cl++; if (ev.ok) inR++; } } }
  return { m, cl, inR, gym: ww.filter(isStrength).length, calm: ww.filter(w => !isStrength(w)).length, wf, sick, vac, wat, mood: moodN ? moodS / moodN : null, jr, br, al, wt: Object.entries(S.wt).filter(([d]) => d >= m && d <= e).map(x => x[1]).pop() ?? null };
}
function focusFor(s) {
  if (s.sick >= 3) return 'Erst richtig gesund werden. Danach startet die App sanft mit 90 %.';
  if (s.vac >= 3) return 'Gut erholt? Starte mit einer leichten Einheit, der Rest kommt von allein.';
  if (s.gym < gymGoal(s.m)) return `Trag dir die Studio-Abende fest in den Kalender (${S.set.trainDays.map(i => WD[i]).join(', ')}). Passt einer nicht, rutscht er einfach weiter.`;
  if (s.wf.logged >= 3 && s.wf.protDays < 4) return 'Eiweiß: Overnight Oats mit Quark am Morgen bringen schon fast 30 g.';
  if (s.wat < 3) return 'Trinken: Eine volle Flasche in der Tasche, bevor du losgehst.';
  if (s.mood != null && s.mood < 2.8) return 'Diese Woche bewusst kleine Pausen: 2 Minuten Atmen nach der Uni, ein Spaziergang, früher ins Bett.';
  const pl = FIT.ROTATION.flatMap(k => sessEx(k)).filter(e => plateau(e.id));
  if (pl.length) return `${pl[0].n} steht seit 3 Einheiten. Versuch 10 % leichter mit sauberer Technik, dann wieder aufbauen.`;
  return 'Weiter so! Bei einer Übung eine Wiederholung mehr als letztes Mal.';
}
function renderReview() {
  const d = today(), w = wd(d); let m = null;
  if (w <= 1) m = addD(monday(d), -7);
  if (!m || dayNum(m) < dayNum(S.set.start) || S.rev[m]) { $('#reviewHost').innerHTML = ''; return; }
  const s = weekSummary(m), good = [];
  if (s.gym) good.push(`${s.gym}× Studio`); if (s.calm) good.push(`${s.calm}× ruhig & mehr`); if (s.wf.protDays) good.push(`${s.wf.protDays} Eiweiß-Tage`); if (s.wat) good.push(`${s.wat} Wassertage`); if (s.jr) good.push(`${s.jr}× Tagebuch`); if (s.br) good.push(`${s.br}× durchgeatmet`);
  $('#reviewHost').innerHTML = `<section class="card"><div class="row sb"><h2>Wochenrückblick</h2><span class="pill acc">Woche ${weekNo(m)}</span></div>
  <p class="mute">${dShort(m)}–${dShort(addD(m, 6))}</p>
  <p><b>Das hast du geschafft:</b> ${good.length ? esc(good.join(' · ')) : 'Eine ruhige Woche. Auch das ist in Ordnung.'}</p>
  ${s.mood != null ? `<p class="mute">Stimmung im Schnitt: ${MOODS[Math.round(s.mood) - 1][0]} ${nf(s.mood)}</p>` : ''}
  ${s.cl ? `<p class="tiny">Tage rund um dein Ziel: ${s.inR} von ${s.cl} abgeschlossenen.</p>` : ''}
  <div class="banner" style="margin-bottom:0"><b>Idee für diese Woche:</b> ${esc(focusFor(s))}</div>
  <button class="btn ghost" data-revok="${m}" style="margin-top:12px">Danke, gelesen</button></section>`;
}

/* ---------- Check-in ---------- */
const MOODS = [['😣', 'schwer'], ['😕', 'mäh'], ['😐', 'okay'], ['🙂', 'gut'], ['😊', 'super']];
const ENERGY = [['🪫', 'leer'], ['😮‍💨', 'wenig'], ['🙂', 'okay'], ['⚡', 'gut'], ['🚀', 'voll']];
function scaleHTML(id, L, v) { return `<div class="scale" id="${id}">${L.map((x, i) => `<button aria-pressed="${v === i + 1}" data-v="${i + 1}" aria-label="${x[1]}">${x[0]}<small>${x[1]}</small></button>`).join('')}</div>`; }
function bindScale(id, set) { $('#' + id).onclick = e => { const b = e.target.closest('button'); if (!b) return; set(+b.dataset.v); $$('#' + id + ' button').forEach(x => x.setAttribute('aria-pressed', x === b)); }; }
function bindChips(id, arr) { $('#' + id).onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k, i = arr.indexOf(k); if (i >= 0) arr.splice(i, 1); else arr.push(k); b.setAttribute('aria-pressed', i < 0); }; }
function checkinSheet() {
  const d = today(), c = { ...(chk(d) || { body: [] }) }; c.body = [...(c.body || [])];
  const y = addD(d, -1), steps = (S.day[y] || {}).steps, cl = { ...cycLog(d) };
  openSheet(`<h2>☀️ Check-in</h2><p class="mute">Kurz und ehrlich. Hier gibt es kein richtig oder falsch.</p>
  <h3 style="margin-top:14px">Wie lange hast du geschlafen?</h3><div class="seg" id="ciH">${[5, 6, 7, 8, 9].map(h => `<button aria-pressed="${c.sleepH === h}" data-v="${h}">${h === 5 ? '≤ 5' : h === 9 ? '9+' : h} Std.</button>`).join('')}</div>
  <h3>Wie war die Nacht?</h3><div class="seg" id="ciQ">${[['1', 'Unruhig'], ['2', 'Geht so'], ['3', 'Erholsam']].map(([v, l]) => `<button aria-pressed="${c.sleepQ === +v}" data-v="${v}">${l}</button>`).join('')}</div>
  <h3 style="margin-top:6px">Energie</h3>${scaleHTML('ciE', ENERGY, c.energy)}
  <h3 style="margin-top:14px">Stimmung</h3>${scaleHTML('ciM', MOODS, c.mood)}
  <h3 style="margin-top:14px">Körper (mehrere möglich)</h3><div class="chips" id="ciB">${FIT.BODY.map(([k, l]) => `<button data-k="${k}" aria-pressed="${c.body.includes(k)}">${l}</button>`).join('')}</div>
  ${cycInfo(d) ? `<details style="margin-top:12px"><summary style="cursor:pointer;font-weight:700">🌸 Zyklus-Zeichen (freiwillig)</summary>
   <h3 style="margin-top:10px">Blutung</h3><div class="seg" id="ciSp">${FIT.CYC.sp.map(([v, l]) => `<button data-v="${v}" aria-pressed="${(cl.sp || 0) === v}">${l}</button>`).join('')}</div>
   <h3>Zervixschleim</h3><div class="seg" id="ciCm">${FIT.CYC.cm.map(([v, l]) => `<button data-v="${v}" aria-pressed="${cl.cm === v}">${l}</button>`).join('')}</div>
   <h3>Lust</h3><div class="seg" id="ciLib">${FIT.CYC.lib.map(([v, l]) => `<button data-v="${v}" aria-pressed="${cl.lib === v}">${l}</button>`).join('')}</div>
   <div class="fld"><label for="ciT">Temperatur morgens (°C)</label><input id="ciT" type="text" inputmode="decimal" autocomplete="off" placeholder="z. B. 36,45" value="${cl.bbt ? nf(cl.bbt, 2) : ''}"></div></details>` : ''}
  <div class="fld"><label for="ciS">Schritte gestern (aus der Health-App, freiwillig)</label><input id="ciS" type="text" inputmode="numeric" autocomplete="off" value="${steps ?? ''}"></div>
  <button class="btn" id="ciOk">Speichern</button>`);
  const seg = (id, key) => { $('#' + id).onclick = e => { const b = e.target.closest('button'); if (!b) return; c[key] = +b.dataset.v; $$('#' + id + ' button').forEach(x => x.setAttribute('aria-pressed', x === b)); }; };
  seg('ciH', 'sleepH'); seg('ciQ', 'sleepQ');
  bindScale('ciE', v => c.energy = v); bindScale('ciM', v => c.mood = v); bindChips('ciB', c.body);
  const cseg = (id, key, conv) => { const el = $('#' + id); if (!el) return; el.onclick = e => { const b = e.target.closest('button'); if (!b) return; const v = conv(b.dataset.v); cl[key] = cl[key] === v && key !== 'sp' ? undefined : v; $$('#' + id + ' button').forEach(z => z.setAttribute('aria-pressed', z.dataset.v === String(cl[key]))); }; };
  cseg('ciSp', 'sp', Number); cseg('ciCm', 'cm', String); cseg('ciLib', 'lib', Number);
  $('#ciOk').onclick = () => {
    if ($('#ciT')) { const tv = $('#ciT').value.trim(), t = num(tv); if (tv && !(t >= 35 && t <= 38.5)) return toast('Temperatur bitte zwischen 35 und 38,5 °C'); cl.bbt = tv ? Math.round(t * 100) / 100 : undefined;
      const clean = Object.fromEntries(Object.entries(cl).filter(([, v]) => v !== undefined && v !== 0 && v !== '')); if (Object.keys(clean).length) S.cyc[d] = clean; else delete S.cyc[d]; }
    dayRec(d).chk = c; const st = parseInt(String($('#ciS').value).replace(/\D/g, ''));
    if (st > 0 && st < 100000) dayRec(y).steps = st;
    save(); closeSheet(); renderAll();
    const md = mode(d), msg = c.energy && c.energy <= 2 ? 'Danke. Heute darf es sanft sein.' : (c.body || []).includes('leiste') ? 'Danke. Heute schonen wir die Leiste: Hinweise stehen bei den Übungen.' : md.m === 'ehrgeizig' ? 'Danke! Guter Tag für ein starkes Training.' : 'Danke!';
    toast(msg);
  };
}

/* ---------- Gefühle-Tagebuch ---------- */
function journalSheet() {
  const d = today(), c = chk(d), e = { mood: c && c.mood || 0, emo: [], trig: [], good: ['', '', ''] }, q = FIT.PROMPTS[dayNum(d) % FIT.PROMPTS.length];
  openSheet(`<h2>📖 Gefühle-Tagebuch</h2><p class="mute">Nur für dich. Bleibt auf diesem iPhone. Kurz reicht: ein paar Worte, dann Buch zu. Kein Grübeln nötig.</p>
  <h3 style="margin-top:14px">Wie geht es dir gerade?</h3>${scaleHTML('jM', MOODS, e.mood)}
  <h3 style="margin-top:14px">Was fühlst du?</h3><div class="chips" id="jE">${FIT.EMO.map(([k, l]) => `<button data-k="${k}" aria-pressed="false">${l}</button>`).join('')}</div>
  <h3 style="margin-top:14px">Hat es mit etwas zu tun?</h3><div class="chips" id="jT">${FIT.TRIG.map(([k, l]) => `<button data-k="${k}" aria-pressed="false">${l}</button>`).join('')}</div>
  <div class="fld"><label for="jTxt">${esc(q)}</label><textarea class="inp" id="jTxt" rows="4" placeholder="Ein paar Worte reichen"></textarea></div>
  <div class="fld"><label>Drei kleine gute Dinge heute (freiwillig)</label>${[0, 1, 2].map(i => `<input class="inp" data-good="${i}" placeholder="${i + 1}." autocomplete="off">`).join('')}</div>
  <button class="btn" id="jOk">Speichern</button>`);
  bindScale('jM', v => e.mood = v); bindChips('jE', e.emo); bindChips('jT', e.trig);
  $('#jOk').onclick = () => {
    const txt = $('#jTxt').value.trim(), good = $$('[data-good]').map(x => x.value.trim()).filter(Boolean);
    if (!e.mood && !e.emo.length && !txt && !good.length) return toast('Wähl eine Stimmung oder schreib ein paar Worte');
    (S.jr[d] = S.jr[d] || []).push({ t: Date.now(), mood: e.mood || null, emo: e.emo, trig: e.trig, q, txt, good });
    save(); checkMs(); closeSheet(); renderAll();
    const hard = e.mood && e.mood <= 2, tip = e.emo.includes('gestresst') || e.emo.includes('ueberfordert') || e.emo.includes('aengstlich');
    if (hard || tip) openSheet(`<div style="text-align:center"><div class="bigico">🤍</div><h2 style="margin-top:12px">Danke, dass du es aufgeschrieben hast.</h2><p class="mute">Gefühle dürfen da sein. Magst du kurz etwas für dich tun?</p></div>
      <div class="two" style="margin-top:14px"><button class="btn" data-breath="seufzer">🫧 Durchatmen</button><button class="btn ghost" data-relax="erdung">🌍 Erdung</button></div>${lowDays(d) >= 4 ? HELP : ''}`);
    else toast('Gespeichert 💛');
  };
}

/* ---------- Atmen & Entspannen ---------- */
let brT = 0;
function breathSheet(id) {
  const B = FIT.BREATH.find(x => x.id === id) || FIT.BREATH[0];
  openSheet(`<h2 style="text-align:center">${esc(B.n)}</h2><p class="mute" style="text-align:center">${esc(B.why)}</p>
  <div class="breath" id="brC"><span id="brL">Bereit?</span></div><p class="tiny" style="text-align:center" id="brR">${B.rounds} Runden · ca. ${Math.round(B.rounds * B.pat.reduce((a, x) => a + x[1], 0) / 60)} Min.</p>
  <div class="seg" style="justify-content:center">${FIT.BREATH.map(x => `<button aria-pressed="${x.id === B.id}" data-breath="${x.id}">${esc(x.n)}</button>`).join('')}</div>
  <button class="btn" id="brGo">Starten</button>`);
  $('#brGo').onclick = () => {
    $('#brGo').classList.add('hide');
    let r = 0, i = -1, end = 0; const C = $('#brC');
    const step = () => {
      if (!$('#brC')) return clearInterval(brT);
      if (Date.now() < end) { $('#brR').textContent = `Runde ${r + 1} von ${B.rounds} · ${Math.ceil((end - Date.now()) / 1000)}`; return; }
      i++; if (i >= B.pat.length) { i = 0; r++; }
      if (r >= B.rounds) { clearInterval(brT); C.classList.remove('in'); $('#brL').textContent = 'Fertig 💛'; $('#brR').textContent = 'Schön, dass du dir die Zeit genommen hast.'; S.breath[today()] = (S.breath[today()] || 0) + 1; save(); checkMs(); return; }
      const [l, s] = B.pat[i]; end = Date.now() + s * 1000;
      C.style.transitionDuration = s + 's';
      if (/ein/i.test(l)) C.classList.add('in'); else if (/aus/i.test(l)) C.classList.remove('in');
      $('#brL').textContent = l;
    };
    clearInterval(brT); brT = setInterval(step, 200); step();
  };
}
function relaxSheet(id) {
  const R = FIT.RELAX.find(x => x.id === id) || FIT.RELAX[0]; let i = 0;
  const draw = () => {
    openSheet(`<h2>${R.ico} ${esc(R.n)}</h2><p class="mute">${esc(R.sub)}</p><div class="tiny" style="margin-top:12px">Schritt ${i + 1} von ${R.steps.length}</div><p style="font-size:19px;font-weight:700;min-height:90px">${esc(R.steps[i])}</p>
    <div class="two">${i ? '<button class="btn ghost" id="rxB">Zurück</button>' : '<span></span>'}<button class="btn" id="rxN">${i < R.steps.length - 1 ? 'Weiter' : 'Fertig'}</button></div>`);
    if ($('#rxB')) $('#rxB').onclick = () => { i--; draw(); };
    $('#rxN').onclick = () => { if (i < R.steps.length - 1) { i++; draw(); } else { S.breath[today()] = (S.breath[today()] || 0) + 1; save(); checkMs(); closeSheet(); renderAll(); toast('Gut gemacht 💛'); } };
  };
  draw();
}

/* ---------- Balance ---------- */
const CONF_TXT = { grob: 'grobe Schätzung', mittel: 'mittlere Sicherheit', gut: 'gute Schätzung' };
const confDots = c => `<span class="conf" aria-label="${CONF_TXT[c]}">${[0, 1, 2].map(i => `<i class="${i <= ({ grob: 0, mittel: 1, gut: 2 })[c] ? 'on' : ''}"></i>`).join('')}</span>`;
const pick = (L, d, k = 0) => L[(dayNum(d) + k) % L.length];
function cycTipsHTML(d, ci) {
  const T = FIT.CYC.tips[ci.ph], c = chk(d), rec = recById(pick(T.rec, d));
  const sym = ((c && c.body) || []).filter(b => FIT.CYC.sym[b]).map(b => FIT.CYC.sym[b]);
  return `<div class="tipg"><div><b>Bewegung</b>${esc(pick(T.move, d))}</div>
  <div><b>Essen</b>${esc(pick(T.food, d))}${rec ? `<div class="row" style="margin-top:8px"><button class="btn ghost sm" data-food="${rec.id}">${rec.ico} ${esc(rec.n)} eintragen</button></div>` : ''}</div>
  <div><b>Miteinander</b>${esc(PH[ci.ph].social)}</div><div><b>Für dich</b>${esc(pick(T.self, d))}</div>
  ${sym.length ? `<div><b>Zu deinen Zeichen heute</b>${sym.map(esc).join('<br>')}</div>` : ''}</div>`;
}
function fcHTML(d) {
  const f = cycForecast(d).slice(0, 5); if (!f.length) return '';
  return `<div class="fc">${f.map(x => `<div style="border-color:${PH[x.ph].c}"><b>${PH[x.ph].ico} ${PH[x.ph].n}</b>ab ${WD[wd(x.d)]} ${dShort(x.d)}</div>`).join('')}</div>`;
}
let calM = null;
function renderCycCal() {
  const d = today(); if (!cycInfo(d)) { $('#cycCal').innerHTML = ''; $('#cycCal').classList.add('hide'); return; }
  $('#cycCal').classList.remove('hide');
  const m0 = calM || d.slice(0, 7) + '-01', y = +m0.slice(0, 4), mo = +m0.slice(5, 7), first = wd(m0), days = new Date(Date.UTC(y, mo, 0)).getUTCDate(), st = new Set(starts());
  let cells = WD.map(w => `<span class="h">${w}</span>`).join('') + Array.from({ length: first }, () => '<button class="x" tabindex="-1" aria-hidden="true"></button>').join('');
  for (let i = 1; i <= days; i++) {
    const x = m0.slice(0, 8) + pad2(i), ci = cycInfo(x), lg = cycLog(x), c = chk(x), fut = x > d;
    const dots = [(lg.sp || 0) >= 1 ? '<i class="sp"></i>' : '', lg.bbt ? '<i></i>' : '', lg.cm === 'kl' || (c && (c.body || []).includes('mittel')) ? '<i></i>' : '', !fut && isPms(x) ? '<i></i>' : ''].join('');
    cells += `<button data-calday="${x}" class="${x === d ? 't' : ''} ${fut ? 'pr' : ''} ${st.has(x) ? 'st' : ''}" style="${ci ? `background:${PH[ci.ph].c}${fut || ci.pred ? '55' : '99'}` : ''}" aria-label="${dShort(x)}${ci ? ', ' + PH[ci.ph].n + ', Tag ' + ci.day : ''}${st.has(x) ? ', Neustart' : ''}">${i}${dots ? `<span class="dt">${dots}</span>` : ''}</button>`;
  }
  $('#cycCal').innerHTML = `<div class="row sb"><h2>📅 Zykluskalender</h2><div class="row" style="gap:4px"><button class="x" data-calnav="-1" aria-label="Vorheriger Monat">‹</button><b style="font-size:14px;min-width:110px;text-align:center">${MON[mo - 1]} ${y}</b><button class="x" data-calnav="1" aria-label="Nächster Monat">›</button></div></div>
  <div class="cal">${cells}</div>
  <div class="row" style="margin-top:10px;gap:10px;flex-wrap:wrap">${Object.entries(PH).map(([k, p]) => `<span class="tiny"><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${p.c};margin-right:4px"></i>${p.n}</span>`).join('')}</div>
  <p class="tiny" style="margin-top:6px">● oben = Neustart · Punkte unten = Zeichen (rosa: Schmierblutung) · blass = Vorhersage. Tag antippen zum Eintragen.</p>`;
}
function cycDaySheet(x) {
  const lg = { ...cycLog(x) }, d = today(), ci = cycInfo(x), isSt = starts().includes(x);
  openSheet(`<h2>${dLong(x)}</h2>${ci ? `<p class="mute">${PH[ci.ph].ico} ${PH[ci.ph].n} · Tag ${ci.day}${x > d ? ' · Vorhersage' : ''}</p>` : ''}
  ${x > d ? '<p class="tiny">In der Zukunft kannst du noch nichts eintragen.</p>' : `
  <h3 style="margin-top:12px">Blutung</h3><div class="seg" id="cdSp">${FIT.CYC.sp.map(([v, l]) => `<button data-v="${v}" aria-pressed="${(lg.sp || 0) === v}">${l}</button>`).join('')}</div>
  <h3>Zervixschleim (freiwillig)</h3><div class="seg" id="cdCm">${FIT.CYC.cm.map(([v, l]) => `<button data-v="${v}" aria-pressed="${lg.cm === v}">${l}</button>`).join('')}</div>
  <h3>Lust</h3><div class="seg" id="cdLib">${FIT.CYC.lib.map(([v, l]) => `<button data-v="${v}" aria-pressed="${lg.lib === v}">${l}</button>`).join('')}</div>
  <div class="fld"><label for="cdT">Temperatur morgens (°C, freiwillig)</label><input id="cdT" type="text" inputmode="decimal" autocomplete="off" placeholder="z. B. 36,45" value="${lg.bbt ? nf(lg.bbt, 2) : ''}"></div>
  <label class="chk"><input type="checkbox" id="cdSt" ${isSt ? 'checked' : ''}><span>Das war ein Neustart (Tag 1)</span></label>
  <button class="btn" id="cdOk" style="margin-top:8px">Speichern</button>`}`);
  if (x > d) return;
  const seg = (id, key, conv) => { $('#' + id).onclick = e => { const b = e.target.closest('button'); if (!b) return; const v = conv(b.dataset.v); lg[key] = lg[key] === v && key !== 'sp' ? undefined : v; $$('#' + id + ' button').forEach(z => z.setAttribute('aria-pressed', z.dataset.v === String(lg[key]))); }; };
  seg('cdSp', 'sp', Number); seg('cdCm', 'cm', String); seg('cdLib', 'lib', Number);
  $('#cdOk').onclick = () => {
    const tv = $('#cdT').value.trim(), t = num(tv);
    if (tv && !(t >= 35 && t <= 38.5)) return toast('Temperatur bitte zwischen 35 und 38,5 °C');
    lg.bbt = tv ? Math.round(t * 100) / 100 : undefined;
    const clean = Object.fromEntries(Object.entries(lg).filter(([, v]) => v !== undefined && v !== 0 && v !== ''));
    S.cyc = S.cyc || {}; if (Object.keys(clean).length) S.cyc[x] = clean; else delete S.cyc[x];
    const want = $('#cdSt').checked;
    if (want && !isSt) setCycStart(x); else if (!want && isSt) { S.set.cycStarts = S.set.cycStarts.filter(z => z !== x); if (!S.set.cycStarts.length) S.set.cycStarts = []; }
    save(); closeSheet(); renderAll(); toast('Gespeichert 🌸');
  };
}
function bbtSVG(ci, d) {
  const pts = []; for (let i = 0; i < Math.min(ci.day, 45); i++) { const x = addD(ci.start, i), t = cycLog(x).bbt; if (t) pts.push([i + 1, t]); }
  if (pts.length < 3) return '';
  const W = 300, H = 130, x1 = Math.max(ci.L, pts[pts.length - 1][0]), lo = Math.min(...pts.map(p => p[1])) - .1, hi = Math.max(...pts.map(p => p[1])) + .1;
  const X = v => 14 + (v - 1) / (x1 - 1) * (W - 28), Y = v => 10 + (1 - (v - lo) / (hi - lo)) * (H - 30);
  let cover = ''; if (ci.ov && ci.ov.src === 'temp') { const pre = pts.filter(p => p[0] <= ci.ov.day).slice(-6).map(p => p[1]); if (pre.length) { const cv = Math.max(...pre) + .05; cover = `<line x1="14" x2="${W - 14}" y1="${Y(cv)}" y2="${Y(cv)}" stroke="var(--rose)" stroke-dasharray="4 4"/><line x1="${X(ci.ov.day)}" x2="${X(ci.ov.day)}" y1="6" y2="${H - 20}" stroke="var(--lav)" stroke-dasharray="3 3"/>`; } }
  return `<h3 style="margin-top:14px">Temperatur in diesem Zyklus</h3><svg class="bbt" viewBox="0 0 ${W} ${H}" role="img" aria-label="Temperaturkurve">${cover}<polyline fill="none" stroke="var(--acc-s)" stroke-width="2.5" points="${pts.map(p => X(p[0]) + ',' + Y(p[1])).join(' ')}"/>${pts.map(p => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="3" fill="var(--acc)"/>`).join('')}<text x="14" y="${H - 4}">Tag 1</text><text x="${W - 14}" y="${H - 4}" text-anchor="end">Tag ${x1}</text><text x="${W - 14}" y="14" text-anchor="end">${nf(hi - .1, 2)} °C</text></svg>${ci.ov && ci.ov.src === 'temp' ? `<p class="tiny">Gestrichelt: Hilfslinie und geschätzter Eisprung (Tag ${ci.ov.day}).</p>` : '<p class="tiny">Noch kein eindeutiger Anstieg (3 Tage über den 6 davor).</p>'}`;
}
function cycShare(d) {
  const ci = cycInfo(d); if (!ci) return;
  const txt = FIT.CYC.share[ci.ph];
  openSheet(`<h2>💬 Deinem Umfeld Bescheid geben</h2><p class="mute">Ein Satz reicht. Du kannst ihn anpassen und dann teilen.</p><textarea class="inp" id="shTx" rows="5">${esc(txt)}</textarea><button class="btn" id="shGo" style="margin-top:10px">Teilen</button>`);
  $('#shGo').onclick = async () => { const t = $('#shTx').value.trim(); try { if (navigator.share) { await navigator.share({ text: t }); closeSheet(); return; } } catch (e) { if (e && e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(t); toast('Kopiert'); closeSheet(); } catch (e) { toast('Text markieren und kopieren'); } };
}
function renderBalance() {
  const d = today(), ci = cycInfo(d);
  if (!ci) {
    $('#cycCard').innerHTML = `<h2>🌸 Dein Zyklus</h2><p class="mute">Mit Hormonspirale bleibt die Blutung oft aus, aber viele spüren trotzdem einen Rhythmus in Stimmung, Energie und Körper. Die App schätzt ihn aus mehreren Zeichen und wird mit jedem Check-in genauer.</p>
    <h3 style="margin-top:12px">Womit fangen wir an?</h3>
    <div style="display:grid;gap:8px;margin-top:8px">
     <button class="gutb" data-cycfirst="sp"><i style="background:var(--rose2);border-color:var(--rose2)">🩸</i><span><b>Ich hatte zuletzt eine Schmierblutung</b><span class="tiny">Datum wählen, das ist dann Tag 1</span></span></button>
     <button class="gutb" data-cycfirst="pms"><i style="background:var(--lav2);border-color:var(--lav2)">🫶</i><span><b>Ich hatte vor Kurzem sensible Tage</b><span class="tiny">z. B. Brustspannen, Heißhunger, dünnhäutig. Der Tag danach ist Tag 1</span></span></button>
     <button class="gutb" data-cycfirst="now"><i style="background:var(--acc2);border-color:var(--acc2)">🌱</i><span><b>Keine Ahnung, einfach heute starten</b><span class="tiny">Die App korrigiert sich mit deinen Zeichen</span></span></button></div>
    <div class="row hide" id="cycFirstRow" style="flex-wrap:nowrap;margin-top:12px"><input class="inp" type="date" id="cycD" value="${d}" max="${d}" style="flex:1" aria-label="Tag 1"><button class="btn sm" id="cycSet" style="width:auto">Als Tag 1</button></div>`;
    $('#cycSet').onclick = () => { const v = $('#cycD').value || d; if (v > d) return toast('Bitte ein Datum bis heute'); setCycStart(v); renderAll(); toast('Zyklus eingerichtet 🌸'); };
  } else {
    const ph = PH[ci.ph], sug = cycSuggest(d), fc = cycForecast(d), nextSens = fc.find(x => x.ph === 'spaet');
    let bar = ''; for (let i = 1; i <= ci.L; i++) bar += `<i class="${i === ci.day ? 't' : ''}" style="background:${PH[phaseAt(i, ci.L, ci.ovDay, ci.pl)].c}"></i>`;
    const lg = cycLog(d);
    $('#cycCard').innerHTML = `<div class="phase"><div class="ico" style="background:${ph.c}40">${ph.ico}</div><div style="flex:1"><div class="tiny">Tag ${ci.day} von ca. ${ci.L}${ci.pred ? ' · fortgeschrieben' : ''}</div><h2>${ph.n}</h2><div class="tiny">${confDots(ci.conf)} ${CONF_TXT[ci.conf]}</div></div></div>
    <p class="mute">${esc(ph.d)}</p>
    ${sug ? `<div class="banner" style="margin:10px 0"><b>${esc(sug.t)}</b><div class="two" style="margin-top:8px"><button class="btn sm" data-cycstart="${sug.d}">Ja, Tag 1 ab ${dShort(sug.d)}</button><button class="btn ghost sm" data-cycno>Nein</button></div></div>` : ''}
    <div class="cyc" style="--n:${ci.L}">${bar}</div><div class="cyclbl"><span>Tag 1</span>${ci.ov ? `<span>Eisprung ≈ Tag ${ci.ov.day}</span>` : ''}<span>Tag ${ci.L}</span></div>
    ${fcHTML(d)}
    ${nextSens && dayNum(nextSens.d) - dayNum(d) <= 4 ? `<div class="banner" style="margin-top:10px">🫶 Sensible Tage voraussichtlich ab ${WDL[wd(nextSens.d)]}. Plane Puffer ein, erledige Meal Prep vorher und gönn dir Genuss.</div>` : ''}
    <h3 style="margin-top:14px">Heute für dich</h3>${cycTipsHTML(d, ci)}
    <h3 style="margin-top:14px">Zeichen heute</h3>
    <div class="row" style="margin-top:6px">${(lg.sp || 0) >= 1 ? '<span class="pill">🩸 Schmierblutung</span>' : ''}${lg.cm ? `<span class="pill">💧 ${esc((FIT.CYC.cm.find(x => x[0] === lg.cm) || [, ''])[1])}</span>` : ''}${lg.lib ? `<span class="pill">💗 Lust: ${esc((FIT.CYC.lib.find(x => x[0] === lg.lib) || [, ''])[1])}</span>` : ''}${lg.bbt ? `<span class="pill">🌡️ ${nf(lg.bbt, 2)} °C</span>` : ''}${!Object.keys(lg).length ? '<span class="tiny">Noch nichts eingetragen.</span>' : ''}</div>
    <div class="two" style="margin-top:10px"><button class="btn sm" data-calday="${d}">Zeichen eintragen</button><button class="btn ghost sm" data-cycshare>💬 Umfeld informieren</button></div>
    <div class="two" style="margin-top:8px"><button class="btn ghost sm" data-cycnow>Heute ist Tag 1</button><button class="btn ghost sm" data-cycset>Tag 1 ändern</button></div>
    <details style="margin-top:12px"><summary class="tiny" style="cursor:pointer;padding:6px 0">Woran die App das festmacht</summary><ul style="margin:4px 0 0;padding-left:18px">${ci.why.map(w => `<li style="font-size:14px">${esc(w)}</li>`).join('')}</ul><p class="tiny" style="margin-top:6px">Genauer wird es mit: Neustart markieren, wenn er sich zeigt, Temperatur morgens (freiwillig), klarer Schleim, Mittelschmerz im Check-in.</p></details>
    <details><summary class="tiny" style="cursor:pointer;padding:6px 0">Wissen: Zyklus mit Hormonspirale</summary>${FIT.CYC.info.map(([t, x]) => `<p style="font-size:14px;margin:8px 0 0"><b>${esc(t)}.</b> ${esc(x)}</p>`).join('')}</details>`;
  }
  safe(renderCycCal, '#cycCal');
  // Persönliches Profil
  const pt = cycPattern(), st = cycStats(), rows = Object.keys(PH).filter(k => pt.by[k] && pt.by[k].n);
  const pbar = (l, v, max, col) => `<div class="pbar"><span>${l}</span><div class="bar ${col}"><i style="width:${clamp(v / max, 0, 1) * 100}%"></i></div><b>${nf(v)}</b></div>`;
  $('#cycPattern').innerHTML = `<h2>Dein Zyklus-Profil</h2>${!ci ? '<p class="mute">Erscheint, sobald dein Zyklus eingerichtet ist.</p>' : `
   <div class="stats"><div class="stat"><b>${st.n ? st.L : '–'}</b><span>Tage Ø Länge</span></div><div class="stat"><b>${st.n ? (st.min === st.max ? st.min : st.min + '–' + st.max) : '–'}</b><span>Spanne</span></div><div class="stat"><b>${st.plLearned ? '~' + st.pl : '–'}</b><span>sensible Tage</span></div></div>
   <p class="tiny">${st.n ? `Aus ${st.n + 1} markierten Neustarts.` : 'Nach zwei markierten Neustarts siehst du hier deine Zykluslänge.'} ${st.plLearned ? `Deine sensiblen Tage beginnen meist ca. ${st.pl} Tage vor dem Neustart.` : 'Deine sensiblen Tage lernt die App aus den Check-ins vor einem Neustart.'}</p>
   ${pt.n < 10 ? `<p class="mute" style="margin-top:10px">Nach ca. 10 Check-ins siehst du, wie Stimmung und Energie mit deinem Zyklus zusammenhängen. Bisher: ${pt.n}.</p>` :
    `<p class="mute" style="margin-top:10px">Stimmung und Energie je Phase (1–5), aus ${pt.n} Check-ins.</p>${rows.map(k => { const b = pt.by[k], top = Object.entries(b.body).sort((x, y) => y[1] - x[1]).slice(0, 2), te = b.emo && Object.entries(b.emo).sort((x, y) => y[1] - x[1])[0];
      return `<div style="margin-top:12px"><b style="font-size:14px">${PH[k].ico} ${PH[k].n}</b> <span class="tiny">${b.n} Tage</span>${pbar('Stimmung', b.m / b.n, 5, 'lav')}${pbar('Energie', b.e / b.n, 5, '')}${top.length || te ? `<div class="tiny" style="margin-top:4px">Oft: ${[...top.map(t => (FIT.BODY.find(x => x[0] === t[0]) || [, t[0]])[1]), ...(te ? [(FIT.EMO.find(x => x[0] === te[0]) || [, ''])[1]] : [])].map(esc).join(' · ')}</div>` : ''}</div>`; }).join('')}${patternHint(pt)}`}
   ${bbtSVG(ci, d)}`}${emoOverTime()}`;
  // Tagebuch
  const days = Object.keys(S.jr).sort().reverse().slice(0, 7), ld = lowDays(d);
  $('#journalCard').innerHTML = `<div class="row sb"><h2>📖 Gefühle-Tagebuch</h2><button class="btn sm" data-journal>Neuer Eintrag</button></div>
  <p class="mute">Gefühle benennen hilft, sie zu sortieren. Die App zeigt dir mit der Zeit, wann welche Gefühle häufiger sind.</p>
  ${days.length ? days.map(x => S.jr[x].slice().reverse().map(j => `<div class="jr"><div class="row sb"><b style="font-size:14px">${j.mood ? MOODS[j.mood - 1][0] + ' ' : ''}${dLong(x)}</b>${cycInfo(x) ? `<span class="tiny">${PH[cycInfo(x).ph].ico}</span>` : ''}</div>
    ${j.emo.length ? `<div class="tiny">${j.emo.map(k => esc((FIT.EMO.find(e => e[0] === k) || [, k])[1])).join(' · ')}${j.trig.length ? ' · wegen ' + j.trig.map(k => esc((FIT.TRIG.find(e => e[0] === k) || [, k])[1])).join(', ') : ''}</div>` : ''}
    ${j.txt ? `<p style="font-size:14px;white-space:pre-wrap">${esc(j.txt)}</p>` : ''}${j.good && j.good.length ? `<div class="tiny">✨ ${j.good.map(esc).join(' · ')}</div>` : ''}</div>`).join('')).join('') : '<p class="tiny">Noch keine Einträge.</p>'}
  ${ld >= 4 ? HELP : ''}`;
  // Atmen
  $('#breathCard').innerHTML = `<h2>🫧 Atmen & Entspannen</h2><p class="mute">Für Prüfungsstress, Arbeit oder einfach so. ${S.breath[d] ? `Heute schon ${S.breath[d]}× 💛` : ''}</p>
  <ul class="list">${FIT.BREATH.map(b => `<li><div class="grow"><b style="font-size:15px">${esc(b.n)}</b><div class="tiny">${esc(b.sub)}</div></div><button class="btn sm" data-breath="${b.id}" style="width:auto">Start</button></li>`).join('')}
  ${FIT.RELAX.map(r => `<li><div class="grow"><b style="font-size:15px">${r.ico} ${esc(r.n)}</b><div class="tiny">${esc(r.sub)}</div></div><button class="btn ghost sm" data-relax="${r.id}" style="width:auto">Start</button></li>`).join('')}</ul>`;
  // Alltag
  $('#alltagList').innerHTML = `<h2>🪥 Bewegung im Alltag</h2><p class="mute">Kleine Übungen zählen. Antippen, wenn du eine gemacht hast. ${S.alltag[d] ? `Heute: ${S.alltag[d]}×` : ''}</p>` +
    Object.entries(FIT.ALLTAG).map(([k, A]) => `<details class="sess"><summary><span style="font-size:22px">${A.ico}</span><b style="flex:1">${esc(A.n)}</b><span class="tiny">${A.items.length}</span></summary><ul class="list" style="padding:0 14px 10px">${A.items.map(x => `<li><div class="grow"><b style="font-size:14px">${esc(x[0])}</b><div class="tiny">${esc(x[1])}</div></div><button class="x" data-alltag aria-label="${esc(x[0])} gemacht">✓</button></li>`).join('')}</ul></details>`).join('');
  safe(renderWaveCard, '#waveCard'); safe(renderToolsCard, '#toolsCard'); safe(renderSleepCard, '#sleepCard');
}
/* ---------- Gefühlswelle reiten ---------- */
const WK = Object.fromEntries(FIT.PSY.waveKinds.map(k => [k[0], k]));
const mmss = s => `${Math.floor(s / 60)}:${pad2(Math.floor(s % 60))}`;
const uEnd = e => e.cv && e.cv.length ? e.cv[e.cv.length - 1][1] : e.u0;
function scale10(id, v) { return `<div class="scale10" id="${id}">${Array.from({ length: 11 }, (_, i) => `<button data-v="${i}" aria-pressed="${v === i}" aria-label="Stärke ${i}">${i}</button>`).join('')}</div><div class="cyclbl"><span>ruhig</span><span>sehr stark</span></div>`; }
function curveSVG(cv) {
  if (!cv || cv.length < 2) return '';
  const W = 300, H = 110, t1 = Math.max(60, cv[cv.length - 1][0]), X = t => 10 + t / t1 * (W - 20), Y = u => 10 + (1 - u / 10) * (H - 20);
  return `<svg class="curve" viewBox="0 0 ${W} ${H}" role="img" aria-label="Verlauf der Stärke"><line x1="10" x2="${W - 10}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--line)"/><polyline fill="none" stroke="var(--acc-s)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" points="${cv.map(([t, u]) => X(t) + ',' + Y(u)).join(' ')}"/>${cv.map(([t, u]) => `<circle cx="${X(t)}" cy="${Y(u)}" r="3.5" fill="var(--acc)"/>`).join('')}</svg>`;
}
function waveStart(kind) {
  const st = { k: kind || 'gefuehl', u: null };
  openSheet(`<h2>🌊 Welle reiten</h2><p class="mute">Ein starkes Gefühl oder ein Drang steigt wie eine Welle, erreicht einen Gipfel und fällt wieder, ganz von allein. Du beobachtest nur.</p>
  <h3 style="margin-top:12px">Was ist gerade da?</h3><div class="seg" id="wvK" style="flex-wrap:wrap">${FIT.PSY.waveKinds.map(([k, l]) => `<button data-k="${k}" aria-pressed="${k === st.k}">${esc(l)}</button>`).join('')}</div>
  <h3 style="margin-top:12px">Wie stark ist es jetzt?</h3>${scale10('wvU', null)}
  <button class="btn" id="wvGo" style="margin-top:14px">Los</button>`);
  $('#wvK').onclick = e => { const b = e.target.closest('button'); if (!b) return; st.k = b.dataset.k; $$('#wvK button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
  $('#wvU').onclick = e => { const b = e.target.closest('button'); if (!b) return; st.u = +b.dataset.v; $$('#wvU button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
  $('#wvGo').onclick = () => { if (st.u == null) return toast('Bitte kurz die Stärke antippen'); const e = { id: 'w' + Date.now().toString(36), t: Date.now(), d: today(), k: st.k, u0: st.u, cv: [[0, st.u]] }; S.wv.push(e); save(); waveSheet(e); };
}
let wvT = 0;
function waveSheet(e) {
  const msgs = FIT.PSY.wave[e.k] || FIT.PSY.wave.gefuehl, t0 = Date.now() - e.cv[e.cv.length - 1][0] * 1000; let mi = 0;
  openSheet(`<div class="wave"><div class="tiny">${esc(WK[e.k][1])} · nichts tun, nur beobachten</div><div class="big" id="wvT">0:00</div>
  <div class="msg" id="wvMsg">${esc(msgs[0])}</div><div id="wvCv">${curveSVG(e.cv)}</div>
  <h3 style="margin-top:12px;text-align:left">Wie stark ist es jetzt?</h3><div style="text-align:left">${scale10('wvU2', null)}</div>
  <p class="tiny" id="wvHint" style="margin-top:6px">Alle 2–3 Minuten kurz antippen. Es geht nicht ums Messen, sondern darum zu sehen, dass es sinkt.</p>
  <button class="btn" id="wvDone" style="margin-top:14px">Fertig</button></div>`);
  $('#wvU2').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; const u = +b.dataset.v, sec = Math.round((Date.now() - t0) / 1000); e.cv.push([Math.max(sec, e.cv[e.cv.length - 1][0] + 1), u]); save(); $('#wvCv').innerHTML = curveSVG(e.cv); $$('#wvU2 button').forEach(x => x.setAttribute('aria-pressed', x === b)); setTimeout(() => $$('#wvU2 button').forEach(x => x.setAttribute('aria-pressed', false)), 600); if (u <= Math.max(2, e.u0 - 4)) $('#wvHint').textContent = 'Deutlich gesunken. Du kannst jetzt aufhören, das war eine ganze Welle.'; };
  const tick = () => { if (!$('#wvT')) return clearInterval(wvT); const sec = (Date.now() - t0) / 1000; $('#wvT').textContent = mmss(sec); const m = Math.floor(sec / 25) % msgs.length; if (m !== mi) { mi = m; $('#wvMsg').textContent = msgs[m]; } };
  clearInterval(wvT); wvT = setInterval(tick, 1000); tick();
  $('#wvDone').onclick = () => { clearInterval(wvT); e.dur = Math.round((Date.now() - t0) / 1000); save(); waveDone(e); };
}
function waveDone(e) {
  const ue = uEnd(e), st = { after: e.after || null, lrn: e.lrn || '' };
  const AFTER = e.k === 'hunger' ? [['nix', 'Nichts gegessen'], ['protein', 'Etwas mit Eiweiß gegessen'], ['genuss', 'Bewusst genossen']] : [['ok', 'Geht wieder'], ['talk', 'Mit jemandem gesprochen'], ['rest', 'Pause gemacht']];
  openSheet(`<h2>Welle geschafft</h2><p class="mute">${esc(WK[e.k][1])}: ${e.u0} → ${ue}${e.dur ? ` in ${Math.max(1, Math.round(e.dur / 60))} Min.` : ''}.</p>${curveSVG(e.cv)}
  <h3 style="margin-top:14px">Und danach?</h3><p class="tiny">Ohne Urteil. Alles ist okay.</p>
  <div class="seg" id="wvA" style="flex-wrap:wrap">${AFTER.map(([k, l]) => `<button data-k="${k}" aria-pressed="${st.after === k}">${l}</button>`).join('')}</div>
  <h3 style="margin-top:12px">Was nimmst du mit? (freiwillig)</h3><div class="chips" id="wvL">${FIT.PSY.learn.map((l, i) => `<button data-k="${i}" aria-pressed="false">${esc(l)}</button>`).join('')}</div>
  <div class="fld"><input id="wvTx" class="inp" autocomplete="off" placeholder="Eigener Satz" value="${esc(st.lrn)}" aria-label="Was nimmst du mit"></div>
  <button class="btn" id="wvSave">Speichern</button>`);
  $('#wvA').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; st.after = b.dataset.k; $$('#wvA button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
  $('#wvL').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; $('#wvTx').value = FIT.PSY.learn[+b.dataset.k]; $$('#wvL button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
  $('#wvSave').onclick = () => {
    e.after = st.after; e.lrn = $('#wvTx').value.trim().slice(0, 200); save(); closeSheet(); renderAll();
    const drop = e.u0 - ue;
    toast(drop >= 2 ? `Von ${e.u0} auf ${ue} gesunken, ganz von allein. 💛` : 'Gespeichert. Dranbleiben ist die eigentliche Übung.');
  };
}
function renderWaveCard() {
  const L = S.wv.filter(w => w.dur != null), last = L.slice(-3).reverse(), d = today();
  const recent = L.filter(w => dayNum(d) - dayNum(w.d) < 28), avg = recent.length ? recent.reduce((a, w) => a + (w.u0 - uEnd(w)), 0) / recent.length : null;
  $('#waveCard').innerHTML = `<div class="row sb"><h2>🌊 Welle reiten</h2><button class="btn sm" data-wave style="width:auto">Starten</button></div>
  <p class="mute">Für starke Gefühle, Heißhunger am Abend oder Prüfungsstress: nicht wegmachen, nur beobachten, bis die Welle sinkt.</p>
  <div class="row" style="margin-top:6px">${FIT.PSY.waveKinds.map(([k, l]) => `<button class="btn ghost sm" data-wave="${k}">${esc(l)}</button>`).join('')}</div>
  ${recent.length ? `<p class="tiny" style="margin-top:10px">Letzte 4 Wochen: ${recent.length} Welle${recent.length > 1 ? 'n' : ''}, im Schnitt ${nf(avg)} Punkte gesunken.</p>` : ''}
  ${last.length ? `<ul class="list">${last.map(w => `<li><span style="font-size:20px">🌊</span><div class="grow"><b style="font-size:14px">${esc(WK[w.k] ? WK[w.k][1] : 'Welle')}: ${w.u0} → ${uEnd(w)}</b><div class="tiny">${dShort(w.d)}${w.dur ? ' · ' + Math.max(1, Math.round(w.dur / 60)) + ' Min.' : ''}${w.lrn ? ' · ' + esc(w.lrn) : ''}</div></div></li>`).join('')}</ul>` : ''}`;
}
function renderToolsCard() {
  const d = today(), line = FIT.PSY.lines[dayNum(d) % FIT.PSY.lines.length];
  $('#toolsCard').innerHTML = `<h2>🧰 Werkzeuge</h2><p class="mute">Kleine Übungen für den Kopf. Antippen zum Aufklappen.</p>
  <div class="banner" style="margin:10px 0"><b>Satz für heute:</b> „${esc(line)}“</div>
  ${FIT.PSY.tools.map(t => `<details class="sess"><summary><b style="flex:1">${esc(t.t)}</b><span class="tiny">${esc(t.s)}</span></summary><ul style="margin:0;padding:0 14px 12px 32px">${t.b.map(x => `<li style="font-size:14px;margin-top:6px">${esc(x)}</li>`).join('')}</ul></details>`).join('')}
  <details class="sess"><summary><b style="flex:1">Sätze für den Moment</b><span class="tiny">${FIT.PSY.lines.length}</span></summary><ul style="margin:0;padding:0 14px 12px 32px">${FIT.PSY.lines.map(x => `<li style="font-size:14px;margin-top:6px">${esc(x)}</li>`).join('')}</ul></details>
  <details class="sess"><summary><b style="flex:1">Gut zu wissen</b><span class="tiny">${FIT.PSY.know.length}</span></summary><div class="know" style="padding:0 14px 12px">${FIT.PSY.know.map(x => `<p>${esc(x)}</p>`).join('')}</div></details>
  <details class="sess"><summary><b style="flex:1">Hilfe</b><span class="tiny">Telefon</span></summary><div style="padding:0 14px 12px">${HELP}</div></details>`;
}
function caffeineLate(d) { return dayFood(d).some(f => /kaffee|matcha|espresso|cappuccino|schwarzer tee|cola|mate/i.test(f.n) && new Date(f.t).getHours() >= FIT.SLEEP.caffeineCutoff); }
function renderSleepCard() {
  const d = today(), h = hour(), c = chk(d), now = FIT.SLEEP.evening.filter(x => h >= x.from), fact = FIT.SLEEP.facts[dayNum(d) % FIT.SLEEP.facts.length];
  const sl = avg7(x => { const k = chk(x); return k && k.sleepH ? k.sleepH : null; });
  $('#sleepCard').innerHTML = `<div class="row sb"><h2>🌙 Schlaf</h2>${sl != null ? `<span class="pill acc">Ø ${nf(sl, 1)} Std.</span>` : ''}</div>
  ${c && c.sleepQ === 1 ? `<div class="banner" style="margin:10px 0">Unruhige Nacht? ${esc(fact)}</div>` : `<p class="mute">${esc(fact)}</p>`}
  ${caffeineLate(d) ? `<p class="tiny">☕ Heute gab es nach ${FIT.SLEEP.caffeineCutoff} Uhr noch Koffein. Das kann das Einschlafen etwas verschieben, morgen lieber vorher.</p>` : `<p class="tiny">☕ Koffein (Kaffee, Matcha) am besten bis ${FIT.SLEEP.caffeineCutoff} Uhr.</p>`}
  ${(now.length ? now : FIT.SLEEP.evening).map(x => `<details class="sess" ${now.length && x === now[now.length - 1] ? 'open' : ''}><summary><b style="flex:1">${esc(x.t)}</b><span class="tiny">ab ${x.from} Uhr</span></summary><p style="font-size:14px;padding:0 14px 12px;margin:0">${esc(x.s)}</p></details>`).join('')}
  <button class="btn ghost sm" data-calm="abend" style="margin-top:10px;width:100%">🌙 Entspannt in den Abend (10 Min.)</button>`;
}
function emoOverTime() {
  const d = today(), weeks = [0, 1, 2, 3].map(w => { const c = {}; for (let i = 0; i < 7; i++) { const x = addD(d, -(w * 7 + i)); for (const j of S.jr[x] || []) for (const k of j.emo || []) c[k] = (c[k] || 0) + 1; } return c; });
  const tot = {}; weeks.forEach(c => { for (const [k, v] of Object.entries(c)) tot[k] = (tot[k] || 0) + v; });
  const top = Object.entries(tot).sort((a, b) => b[1] - a[1]).slice(0, 4);
  if (!top.length) return '';
  return `<h3 style="margin-top:14px">Gefühle über die letzten 4 Wochen</h3><ul class="list">${top.map(([k]) => `<li><span class="grow" style="font-size:14px">${esc((FIT.EMO.find(e => e[0] === k) || [, k])[1])}</span><span class="tiny">${[3, 2, 1, 0].map(w => weeks[w][k] || 0).join(' → ')}</span></li>`).join('')}</ul><p class="tiny">Anzahl pro Woche, von vor 4 Wochen bis jetzt.</p>`;
}
function patternHint(pt) {
  const rows = Object.entries(pt.by).filter(([, b]) => b.n >= 3).map(([k, b]) => [k, b.m / b.n, b.e / b.n]);
  if (rows.length < 2) return '';
  const lo = rows.sort((a, b) => a[1] - b[1])[0], hi = rows[rows.length - 1];
  if (hi[1] - lo[1] < .5) return '<p class="tiny" style="margin-top:8px">Deine Stimmung ist über den Zyklus recht gleichmäßig.</p>';
  return `<div class="banner" style="margin-bottom:0">In der Phase <b>${PH[lo[0]].n}</b> ist deine Stimmung im Schnitt am niedrigsten, in <b>${PH[hi[0]].n}</b> am höchsten. Plane anstrengende Termine, wenn möglich, eher in die guten Tage, und gönn dir in den anderen mehr Puffer.</div>`;
}

/* ---------- Training-Ansicht ---------- */
function renderSummer() {
  const d = today(), b = blockOf(d), w = Math.max(1, weekNo(d)), sd = summerDate(), left = dayNum(sd) - dayNum(d), ws = weekSets(d);
  const tot = FIT.SUMMER.blocks.filter(x => x.n <= 4), lastW = tot[tot.length - 1].to;
  const ht = S.wo.filter(x => x.ex && x.ex.hipthrust).map(x => bestE1(x.ex.hipthrust)), htGain = ht.length > 1 ? Math.round((ht[ht.length - 1] / ht[0] - 1) * 100) : null;
  const mk = Object.keys(S.meas).sort().filter(k => S.meas[k].po), po0 = mk.length ? S.meas[mk[0]].po : null, po1 = mk.length ? S.meas[mk[mk.length - 1]].po : null;
  const bar = (v, [lo, hi], cls) => `<div class="bar ${cls}" style="margin-top:6px"><i style="width:${clamp(v / hi, 0, 1) * 100}%"></i><span class="mk" style="left:${lo / hi / 1.0 * 100}%"></span></div>`;
  const lastPh = S.photos.length ? S.photos[S.photos.length - 1].d : null, phDue = !lastPh || dayNum(d) - dayNum(lastPh) >= 28;
  return `<div class="row sb"><h2>🍑 Sommer-Projekt</h2><span class="pill acc">${left > 0 ? 'noch ' + Math.ceil(left / 7) + ' Wochen' : 'Sommer! ☀️'}</span></div>
  <p class="mute">Ziel: ein knackiger Po bis zum ${dShort(sd)}${sd.slice(0, 4)}, ohne den Rest zu vergessen. Woche ${w}${b.n <= 4 ? ` von ${lastW}` : ''}.</p>
  <div class="fc" style="margin-top:8px">${FIT.SUMMER.blocks.filter(x => x.n <= 4).map(x => `<div style="border-color:${x.n === b.n ? 'var(--acc-s)' : 'var(--line)'};${x.n === b.n ? '' : 'opacity:.6'}"><b>${x.n}. ${esc(x.t)}</b>W${x.from}–${x.to}</div>`).join('')}</div>
  <div class="banner" style="margin:10px 0"><b>Block ${b.n}: ${esc(b.t)}.</b> ${esc(b.d)}</div>
  <div class="tiles" style="margin-top:6px"><div class="tile"><span>Po-Sätze diese Woche</span><b>${nf(ws.g)} <small>Ziel ${b.g[0]}–${b.g[1]}</small></b>${bar(ws.g, b.g, '')}</div>
  <div class="tile"><span>Oberkörper & Rumpf</span><b>${ws.up} <small>Ziel ${b.up[0]}–${b.up[1]}</small></b>${bar(ws.up, b.up, 'lav')}</div>
  <div class="tile"><span>Hip Thrust</span><b>${htGain != null ? (htGain >= 0 ? '+' : '') + htGain + ' %' : '–'}</b><small class="tiny">Kraft seit Start</small></div></div>
  <p class="tiny" style="margin-top:8px">${po1 ? `Po-Umfang: ${nf(po0)} → ${nf(po1)} cm. ` : ''}Ein knackiger Po zeigt sich zuerst in Kraft, Form und Fotos, nicht auf der Waage. ${phDue ? '📸 Zeit für ein Fortschrittsfoto (seitlich und hinten) unter „Verlauf“.' : ''}</p>
  <details style="margin-top:6px"><summary class="tiny" style="cursor:pointer;padding:6px 0">So funktioniert das Programm</summary>
  <p style="font-size:14px;margin:6px 0 0">Jede Woche: <b>Po-Kraft</b> (Hip Thrust schwer), <b>Oberkörper & Haltung</b> (Rücken, Schultern, Arme, Rumpf plus Po-Pump) und <b>Po-Volumen & Beine</b>. Der Po bekommt so 2–3 Reize pro Woche aus allen Richtungen: Strecken (Hip Thrust, Rückenstrecker), Beugen (Kniebeuge, Step-ups) und Abspreizen (Abduktoren, Kickbacks).</p>
  <p style="font-size:14px;margin:6px 0 0">Die Blöcke steigern das Volumen bis zum Frühjahr und nehmen vor dem Sommer etwas raus. Beim Blockwechsel passt die App Gewichte und Wiederholungen automatisch an. Eiweiß (${S.set.protein} g) und Schlaf sind genauso wichtig wie das Training.</p>
  <p style="font-size:14px;margin:6px 0 0">In Prüfungsphasen reichen 2 Einheiten, an sensiblen Tagen die leichte Variante. Das kostet keinen Fortschritt.</p></details>`;
}
let editMode = false;
/* Tabs: jeder Bereich zeigt nur einen Teil, damit es ruhig bleibt */
const TABS = { trTabs: ['tt', 'ttp'], baTabs: ['bt', 'btp'], vlTabs: ['vt', 'vtp'] };
const TAB = { trTabs: 'plan', baTabs: 'zyk', vlTabs: 'ueb' };
function applyTabs() {
  for (const [id, [b, p]] of Object.entries(TABS)) {
    $$(`#${id} button`).forEach(x => x.setAttribute('aria-pressed', x.dataset[b] === TAB[id]));
    $$(`[data-${p}]`).forEach(x => x.classList.toggle('hide', x.dataset[p] !== TAB[id]));
  }
}
function setTab(id, v) { TAB[id] = v; applyTabs(); window.scrollTo(0, 0); renderAll(); }
function exLine(k, e, d) {
  const act = exActive(e, d), on = altOn(d, e.id), de = on ? altDef(e) : e, t = targetFor(de, d, false);
  if (!act && !editMode) return `<li style="opacity:.5">${esc(e.n)} <span class="tiny">· ab Block ${e.blocks[0]}</span></li>`;
  const nm = editMode ? esc(t.n) : `<a href="#" data-techsheet="${k}|${de.id}" style="color:inherit">${esc(t.n)}</a>`;
  return `<li>${nm} <span class="tiny">· ${t.s}×${t.t}${t.kind === 't' ? ' Sek.' : ''}${t.w ? ' · ' + nf(t.w) + ' kg' : ''}</span>${plateau(de.id) ? ' <span class="pill warn">Plateau</span>' : ''}${editMode ? ` <button class="btn ghost sm" data-editex="${k}|${e.id}" style="min-height:32px;padding:0 10px;margin-left:4px">✎</button>` : ALT[e.id] && act ? `<div class="tiny"><a href="#" data-altday="${e.id}">${on ? '↩ heute wieder: ' + esc(e.n.replace(/ \(.*\)$/, '')) : '⇄ heute stattdessen: ' + esc(ALT[e.id].n)}</a></div>` : ''}</li>`;
}
function renderTraining() {
  safe(() => { $('#summerCard').innerHTML = renderSummer(); }, '#summerCard');
  const d = today(), p = planFor(d), ng = nextGym(), ss = FIT.SESSIONS[ng], md = mode(d);
  $('#trHero').innerHTML = `<div class="nextlbl">${p.kind === 'gym' && !woOn(d).some(isStrength) ? 'Heute dran' : 'Nächste Einheit'}</div>
   <h2 style="font-size:24px;margin-top:2px">${ss.ico} ${ss.name}</h2><p class="mute">${ss.sub} · Intensität heute: <b>${MODE_TXT[md.m]}</b>${md.why ? ' (' + esc(md.why) + ')' : ''}</p>
   <button class="btn" data-start="${ng}"${md.m === 'locker' ? ' data-soft="1"' : ''} style="margin-top:14px">Training starten${md.m === 'locker' ? ' (leicht)' : ''}</button>
   <div class="two" style="margin-top:10px"><button class="btn ghost sm" data-tab="home">🏠 Daheim</button><button class="btn ghost sm" data-other>Anderes eintragen</button></div>`;
  $('#editEx').textContent = editMode ? 'Fertig' : 'Bearbeiten';
  $('#sessList').innerHTML = `<p class="tiny">Übung antippen für Animation und Anleitung. Für jede Übung gibt es eine Alternative, falls ein Gerät belegt ist oder etwas zwickt.</p>` + FIT.ROTATION.map(k => {
    const s = FIT.SESSIONS[k];
    return `<details class="sess" ${editMode ? 'open' : ''}><summary><span class="dot" style="background:${s.color}"></span><div style="flex:1"><b>${s.ico} ${s.name}</b><div class="tiny">${s.sub}</div></div>${k === ng ? '<span class="pill acc">als Nächstes</span>' : `<button class="btn ghost sm" data-start="${k}" style="width:auto;min-height:32px;padding:0 12px">Start</button>`}${sessEx(k).some(e => plateau(e.id)) ? ' <span class="pill warn">Plateau</span>' : ''}</summary>
    <ol>${sessEx(k).map(e => exLine(k, e, d)).join('')}</ol>
    ${editMode ? `<div style="padding:0 14px 14px"><button class="btn ghost sm" data-addex="${k}">+ Übung hinzufügen</button></div>` : ''}</details>`;
  }).join('');
  $('#homeCard').innerHTML = `<h2>Daheim trainieren</h2><p class="mute">Mit dem, was ihr daheim habt: Kettlebell 16 kg, Kurzhanteln bis 10 kg, Curlstange, Teraband, Liegestützgriffe, Matte und ein Stuhl. Leisten-sicher, ohne Sprünge. Zählt wie eine Studio-Einheit.</p>` +
    Object.entries(FIT.HOME).map(([k, h]) => `<details class="sess"><summary><span class="dot" style="background:${h.color}"></span><div style="flex:1"><b>${esc(h.name)}</b><div class="tiny">ca. ${h.dur} Min. · ${esc(h.sub)}</div></div><button class="btn sm" data-start="${k}" style="width:auto;min-height:34px;padding:0 14px">Start</button></summary>
    <ol>${h.ex.map(e => { const t = targetFor(e, d, false); return `<li><a href="#" data-techsheet="${k}|${e.id}" style="color:inherit">${esc(e.n)}</a> <span class="tiny">· ${t.s}×${t.t}${t.kind === 't' ? ' Sek.' : ''}${t.w ? ' · ' + nf(t.w) + ' kg' : ''}</span></li>`; }).join('')}</ol></details>`).join('');
  $('#calmCard').innerHTML = `<h2>Ruhige Einheiten</h2><p class="mute">Geführt mit Timer. Für sensible Tage, Prüfungszeit oder wenn der Rücken zieht.</p>` +
    FIT.CALM.map(c => `<details class="sess"><summary><span style="font-size:22px">${c.ico}</span><div style="flex:1"><b>${esc(c.n)}</b><div class="tiny">${c.min} Min. · ${esc(c.sub)}</div></div></summary><ol>${c.items.map(i => `<li>${esc(i[0])} <span class="tiny">· ${fmtSec(i[1])}</span></li>`).join('')}</ol><div style="padding:0 14px 14px"><button class="btn sm" data-calm="${c.id}">Starten</button></div></details>`).join('');
  const last = S.wo.slice(-20).reverse();
  $('#woList').innerHTML = last.length ? last.map((w, i) => `<li><span style="font-size:22px">${woIco(w)}</span><div class="grow"><b>${esc(woTitle(w))}</b><div class="tiny">${dLong(w.date)}${w.dur && isStrength(w) ? ' · ' + w.dur + ' Min.' : ''}${w.prs ? ' · ' + w.prs + ' Rekord' + (w.prs > 1 ? 'e' : '') + ' ⭐' : ''}</div></div><button class="x" data-delwo="${S.wo.length - 1 - i}" aria-label="Eintrag löschen">×</button></li>`).join('') : '<li class="mute">Noch nichts eingetragen. Deine erste Einheit wartet.</li>';
}
const fmtSec = s => s >= 60 ? (s % 60 ? `${Math.floor(s / 60)}:${pad2(s % 60)} Min.` : `${s / 60} Min.`) : `${s} Sek.`;
function techHTML(id, extraTip) {
  const Tt = FIT.TECH[id];
  if (!Tt) return `<div class="tech"><p class="tiny">Für diese Übung gibt es noch keine Anleitung.${extraTip ? ' ' + esc(extraTip) : ''}</p></div>`;
  return `<div class="tech">${window.FITANIM && FITANIM.has(Tt.anim) ? `<svg viewBox="0 0 160 116" data-anim="${Tt.anim}" role="img" aria-label="Animation der Bewegung"></svg><div class="lbl">&nbsp;</div>` : ''}
  <b style="font-size:14px">So geht's</b><ol>${Tt.how.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
  ${Tt.err && Tt.err.length ? `<b style="font-size:14px">Typische Fehler</b><ul>${Tt.err.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
  ${extraTip ? `<p class="tiny" style="margin-top:6px">💡 ${esc(extraTip)}</p>` : ''}${videoBtn(id)}</div>`;
}
/* Echte Trainerinnen: YouTube-Suche (Link, keine eingebetteten Fremdinhalte) */
function videoBtn(id) {
  const q = FIT.VIDEO[id] || ((findEx(id) || {}).n || '').replace(/ \(.*\)$/, '') + ' richtige Ausführung';
  if (!q.trim()) return '';
  return `<a class="btn ghost sm" style="margin-top:10px;width:100%;display:flex;justify-content:center;gap:8px;text-decoration:none" href="https://www.youtube.com/results?search_query=${encodeURIComponent(q)}" target="_blank" rel="noopener">🎥 Video mit echter Trainerin ansehen</a><p class="tiny" style="text-align:center;margin-top:4px">Öffnet YouTube, braucht Internet.</p>`;
}
function mountAnims(root) { if (!window.FITANIM) return; (root || document).querySelectorAll('svg[data-anim]:not([data-on])').forEach(svg => { svg.dataset.on = 1; FITANIM.play(svg, svg.dataset.anim, svg.nextElementSibling); }); }
function techSheet(k, id) { const e = findEx(id); if (!e) return; openSheet(`<h2>${esc(e.n)}</h2><p class="mute">${sessDef(k).name}${e.base ? ' · Alternative' : ''}</p>${techHTML(id, [e.tip, e.lg && 'Falls die Leiste zwickt: ' + e.lg.replace(/^Leiste: /, '')].filter(Boolean).join(' '))}`); mountAnims($('#sheetHost')); }

/* ---------- Trainings-Player ---------- */
let wakeLock = null;
async function keepAwake() { try { if ('wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen'); } catch (e) { } }
function curEx(def, d, soft, base) {
  const t = targetFor(def, d, soft), lp = lastPerf(def.id);
  return { id: def.id, base: base || def.id, n: t.n, kind: t.kind, lo: t.lo, hi: t.hi, tip: def.tip || '', note: t.note, rest: def.rest || 75,
    last: lp ? lp.sets.map(s => (s.w ? nf(s.w) + '×' : '') + s.r).join(', ') + ' (' + dShort(lp.d) + ')' : '',
    sets: Array.from({ length: t.s }, () => ({ w: t.w, r: t.t, ok: 0 })) };
}
function startSession(k, soft) {
  if (S.cur && !confirm('Es läuft noch ein Training. Verwerfen und neu starten?')) return;
  const d = today(), bmsg = [], home = !FIT.SESSIONS[k], ss = sessDef(k);
  const ex = (home ? ss.ex : activeEx(k, d)).map(e => {
    if (!home) { const bm = syncBlock(e, d); if (bm) bmsg.push(e.n.replace(/ \(.*\)$/, '') + ': ' + bm); }
    return curEx(home ? e : dayEx(e, d), d, soft, e.id);
  });
  S.cur = { s: k, home: home ? 1 : 0, name: ss.name + (soft ? ' (leicht)' : ''), soft: soft ? 1 : 0, reduced: !!S.reduceNext && !soft, date: d, start: Date.now(), ex, warm: ss.warm.map(() => 0), stretch: ss.stretch.map(() => 0) };
  save(); openPlayer(); if (bmsg.length) toast(bmsg[0]);
}
function openPlayer() { if (!S.cur) return; $('#player').classList.remove('hide'); document.body.style.overflow = 'hidden'; keepAwake(); renderPlayer(); renderPill(); }
function closePlayer() { clearInterval(plT); setTimeout(renderPill, 0); $('#player').classList.add('hide'); $('#player').innerHTML = ''; document.body.style.overflow = ''; stopRest(); clearInterval(calmT); try { wakeLock && wakeLock.release(); } catch (e) { } wakeLock = null; }
const restTxt = r => r >= 60 ? Math.floor(r / 60) + ':' + pad2(r % 60) + ' Min.' : r + ' Sek.';
const exGoal = e => `${e.sets.length} × ${e.lo}–${e.hi}${e.kind === 't' ? ' Sek.' : ''}`;
const exLoad = e => e.kind === 'w' ? nf(e.sets[0].w) + ' kg' : e.kind === 't' ? 'Halten' : 'Körpergewicht';
function plFocus(c) {
  if (c.fi == null || c.fi >= c.ex.length) { const i = c.ex.findIndex(e => !e.sets.every(s => s.ok)); c.fi = i < 0 ? c.ex.length - 1 : i; }
  return c.fi;
}
let plT = 0;
function plClock() { const el = $('#plClock'), c = S.cur; if (!el || !c) return; const m = Math.max(0, Math.floor((Date.now() - c.start) / 1000)); el.textContent = `${Math.floor(m / 60)}:${pad2(m % 60)}`; }
const CHK = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
function renderPlayer() {
  const c = S.cur; if (!c) return;
  const ss = sessDef(c.s), doneSets = c.ex.reduce((a, e) => a + e.sets.filter(s => s.ok).length, 0), allSets = c.ex.reduce((a, e) => a + e.sets.length, 0);
  const i = plFocus(c), e = c.ex[i], fin = e.sets.every(s => s.ok), allFin = c.ex.every(x => x.sets.every(s => s.ok));
  const td = FIT.TECH[e.id], an = !e.showTech && td && window.FITANIM && FITANIM.has(td.anim) ? `<svg viewBox="0 0 160 116" data-pose="${td.anim}" aria-hidden="true"></svg>` : '';
  const others = c.ex.map((x, k) => ({ x, k })).filter(o => o.k !== i);
  const next = others.filter(o => !o.x.sets.every(s => s.ok)), done = others.filter(o => o.x.sets.every(s => s.ok));
  const row = o => { const f = o.x.sets.every(s => s.ok); return `<button class="plnx ${f ? 'ok' : ''}" data-fx="${o.k}"><div><b>${esc(o.x.n)}</b><span>${f ? o.x.sets.filter(s => s.ok).length + ' Sätze erledigt' : exGoal(o.x) + ' · ' + exLoad(o.x)}</span></div>${f ? '<i class="okdot">✓</i>' : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>'}</button>`; };
  const warmOpen = !doneSets && c.warm.some(x => !x);
  const sc = $('#player').scrollTop;
  $('#player').innerHTML = `<div class="top"><div class="wrap pltop">
    <button class="plic" id="plMin" aria-label="Minimieren"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button>
    <div class="plmid"><div class="tiny">${ss.ico} ${esc(c.name)} · Übung ${i + 1} von ${c.ex.length}</div><b id="plClock">0:00</b></div>
    <button class="btn sm" id="plDone">Fertig</button></div>
    <div class="wrap plpw"><div class="plprog" role="progressbar" aria-label="${doneSets} von ${allSets} Sätzen" aria-valuenow="${doneSets}" aria-valuemax="${allSets}"><i style="width:${allSets ? doneSets / allSets * 100 : 0}%"></i></div></div></div>
  <div class="wrap">
  ${c.soft ? '<div class="banner">Leichte Variante: ein Satz weniger, Gewicht halten. Dranbleiben zählt mehr als Rekorde 💛</div>' : ''}
  <details class="card" ${warmOpen ? 'open' : ''} style="margin-top:12px"><summary style="cursor:pointer;list-style:none"><div class="row sb"><h3>Aufwärmen</h3><span class="tiny">${c.warm.filter(Boolean).length}/${c.warm.length}</span></div></summary>${ss.warm.map((s, k) => `<label class="chk"><input type="checkbox" data-wu="${k}" ${c.warm[k] ? 'checked' : ''}><span>${esc(s)}</span></label>`).join('')}</details>
  <div class="card plcur ${fin ? 'donex' : ''}">
    <div class="plhead">${an ? `<div class="plan">${an}</div>` : ''}<div style="flex:1"><h1>${esc(e.n)}</h1>
      <div class="pltgt">Ziel ${exGoal(e)} · Pause ${restTxt(e.rest)}</div>

      ${e.last ? `<div class="tiny" style="margin-top:2px">Letztes Mal: ${esc(e.last)}</div>` : ''}
      <button class="pllink" data-tech="${i}">${e.showTech ? 'Technik ausblenden' : 'Technik ansehen'}</button></div></div>
    ${ALT[e.base] ? (() => { const b0 = sessEx(c.s).find(x => x.id === e.base), isA = e.id !== e.base; return `<div class="alt"><button data-swapex="${i}|${isA ? 0 : 1}">${isA ? '↩ Zurück zum Original: ' + esc(((b0 || {}).n || '').replace(/ \(.*\)$/, '')) : '⇄ Alternative für heute: ' + esc(ALT[e.base].n)}</button></div>`; })() : ''}
    ${e.note ? `<div class="tipx">${esc(e.note)}</div>` : ''}${e.tip ? `<div class="tipx">💡 ${esc(e.tip)}</div>` : ''}
    ${e.kind === 't' ? `<button class="btn ghost sm" data-hold="${e.sets[0].r}" style="margin-top:10px">▶ ${e.sets[0].r} Sek. Countdown</button>` : ''}
    ${e.showTech ? techHTML(e.id) : ''}
    ${plateau(e.id) ? `<div class="plateau">3 Einheiten ohne Fortschritt. Kommt vor! <button class="btn sm ghost" data-reset="${e.id}" style="min-height:32px;margin-top:6px">10 % leichter neu aufbauen</button></div>` : ''}
    <div class="sethead"><span>Satz</span><span>${e.kind === 'w' ? 'kg' : ''}</span><span>${e.kind === 't' ? 'Sek.' : 'Wdh.'}</span><span></span></div>
    ${e.sets.map((s, j) => `<div class="setr ${s.ok ? 'ok' : ''}"><span class="n">${j + 1}</span>${e.kind === 'w' ? `<input type="text" inputmode="decimal" autocomplete="off" value="${nf(s.w, 2)}" data-sw="${i}|${j}" aria-label="Gewicht Satz ${j + 1}">` : '<span class="tiny" style="text-align:center">–</span>'}<input type="text" inputmode="numeric" pattern="[0-9]*" value="${s.r}" data-sr="${i}|${j}" aria-label="${e.kind === 't' ? 'Sekunden' : 'Wiederholungen'} Satz ${j + 1}"><button class="ck" data-ok="${i}|${j}" aria-label="Satz ${j + 1} ${s.ok ? 'zurücksetzen' : 'abhaken'}">${CHK}</button></div>`).join('')}
    <div class="row" style="margin-top:10px"><button class="btn ghost sm" data-addset="${i}">+ Satz</button>${e.sets.length > 1 ? `<button class="btn ghost sm" data-rmset="${i}">− Satz</button>` : ''}${fin && next.length ? `<button class="btn sm" data-fx="${next[0].k}" style="margin-left:auto">Nächste Übung</button>` : ''}</div>
  </div>
  ${next.length ? `<div class="plsec">Danach</div><div class="plnxl">${next.map(row).join('')}</div>` : ''}
  ${done.length ? `<div class="plsec">Erledigt</div><div class="plnxl">${done.map(row).join('')}</div>` : ''}
  <div class="plsec">Zum Schluss</div>
  <div class="card ${allFin ? 'plcur' : ''}" style="margin-top:8px"><h3>Dehnen</h3>${ss.stretch.map((x, k) => `<label class="chk"><input type="checkbox" data-st="${k}" ${c.stretch[k] ? 'checked' : ''}><span>${esc(x[0])} <span class="tiny">${esc(x[1])}</span></span></label>`).join('')}</div>
  ${allFin ? `<button class="btn" data-finish style="margin-top:6px">Training speichern</button>` : ''}
  <button class="btn ghost" id="plDrop" style="margin-top:10px">Verwerfen</button>
  <p class="tiny" style="margin-top:10px;text-align:center">Werte eintippen, dann Haken antippen. Der Pausentimer startet automatisch. Beim Drücken ausatmen.</p></div>`;
  $('#player').scrollTop = sc;
  mountAnims($('#player'));
  $$('#player svg[data-pose]').forEach(g => { try { FITANIM.draw(g, g.dataset.pose, 1); } catch (x) { } });
  $('#plMin').onclick = () => { closePlayer(); renderAll(); };
  $('#plDrop').onclick = () => { if (confirm('Training verwerfen? Nichts wird gespeichert.')) { S.cur = null; save(); closePlayer(); renderAll(); } };
  $('#plDone').onclick = finishSession;
  plClock(); clearInterval(plT); plT = setInterval(plClock, 1000);
}
function playerInput(e) {
  const c = S.cur, t = e.target; if (!c || !t.dataset) return;
  if (t.dataset.sw) { const [i, j] = t.dataset.sw.split('|').map(Number), v = num(t.value); c.ex[i].sets[j].w = isNaN(v) ? 0 : v; for (let k = j + 1; k < c.ex[i].sets.length; k++) if (!c.ex[i].sets[k].ok) c.ex[i].sets[k].w = c.ex[i].sets[j].w; save(); }
  if (t.dataset.sr) { const [i, j] = t.dataset.sr.split('|').map(Number); c.ex[i].sets[j].r = parseInt(t.value) || 0; save(); }
  if (t.dataset.st) { c.stretch[+t.dataset.st] = t.checked ? 1 : 0; save(); }
  if (t.dataset.wu) { c.warm[+t.dataset.wu] = t.checked ? 1 : 0; save(); }
}
function playerClick(e) {
  const c = S.cur; if (!c) return;
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.ok) {
    const [i, j] = b.dataset.ok.split('|').map(Number), e0 = c.ex[i], s = e0.sets[j];
    const wi = $(`[data-sw="${i}|${j}"]`), ri = $(`[data-sr="${i}|${j}"]`);
    if (wi) { const v = num(wi.value); if (!isNaN(v)) s.w = v; } if (ri) s.r = parseInt(ri.value) || 0;
    s.ok = s.ok ? 0 : 1;
    const last = e0.sets.every(x => x.ok);
    if (s.ok && last) { const nx = c.ex.findIndex((x, k) => k !== i && !x.sets.every(y => y.ok)); if (nx >= 0) c.fi = nx; }
    save(); renderPlayer(); if (s.ok && last) $('#player').scrollTop = 0;
    if (s.ok) { const nxt = c.ex[c.fi]; startRest(last ? Math.min(60, e0.rest) : e0.rest, last ? (nxt && nxt !== e0 ? 'Als Nächstes: ' + nxt.n : 'Dehnen & speichern') : 'Nächster Satz'); }
    return;
  }
  if (b.dataset.swapex) {
    const [i, v] = b.dataset.swapex.split('|').map(Number), cur = c.ex[i], base = sessEx(c.s).find(x => x.id === cur.base), want = v === 1;
    if (!base || want === (cur.id !== cur.base)) return;
    if (cur.sets.some(x => x.ok) && !confirm('Abgehakte Sätze dieser Übung werden zurückgesetzt. Trotzdem tauschen?')) return;
    c.ex[i] = curEx(want ? altDef(base) : base, c.date, !!c.soft, base.id);
    const r = dayRec(c.date); r.alt = r.alt || {}; if (want) r.alt[base.id] = 1; else delete r.alt[base.id];
    save(); renderPlayer(); toast(want ? 'Heute: ' + ALT[base.id].n : 'Zurück zum Original'); return;
  }
  if (b.dataset.fx) { c.fi = +b.dataset.fx; save(); renderPlayer(); $('#player').scrollTop = 0; return; }
  if (b.dataset.hold) { startRest(+b.dataset.hold, 'Halten: ' + c.ex[c.fi].n); return; }
  if (b.dataset.finish != null) return finishSession();
  if (b.dataset.tech) { const ex = c.ex[+b.dataset.tech]; ex.showTech = !ex.showTech; renderPlayer(); return; }
  if (b.dataset.addset) { const ex = c.ex[+b.dataset.addset], l = ex.sets[ex.sets.length - 1]; ex.sets.push({ w: l.w, r: l.r, ok: 0 }); save(); renderPlayer(); }
  if (b.dataset.rmset) { const ex = c.ex[+b.dataset.rmset]; ex.sets.pop(); save(); renderPlayer(); }
  if (b.dataset.reset) { const pr = S.prog[b.dataset.reset], e2 = findEx(b.dataset.reset); pr.w = roundTo(pr.w * .9, (e2 && e2.inc) || 1); pr.t = e2 ? e2.lo : pr.t; pr.st = 0; const ex = c.ex.find(x => x.id === b.dataset.reset); ex.sets.forEach(s => { if (!s.ok) { s.w = pr.w; s.r = pr.t; } }); save(); renderPlayer(); toast('Neu aufbauen: ' + nf(pr.w) + ' kg'); }
}
function finishSession() {
  const c = S.cur; if (!c) return;
  if (!c.ex.some(e => e.sets.some(s => s.ok)) && !confirm('Noch kein Satz abgehakt. Trotzdem speichern?')) return;
  const w = { type: c.home ? 'home' : 'gym', s: c.s, soft: c.soft, date: c.date, dur: Math.max(1, Math.round((Date.now() - c.start) / 60000)), ex: {} }, msgs = []; let prs = 0;
  for (const e of c.ex) {
    const sets = e.sets.filter(s => s.ok).map(s => ({ w: e.kind === 'w' ? s.w : 0, r: s.r })); if (!sets.length) continue;
    const prevBest = Math.max(0, ...S.wo.filter(x => x.ex && x.ex[e.id]).map(x => bestE1(x.ex[e.id])));
    if (prevBest && bestE1(sets) > prevBest + .01) prs++;
    w.ex[e.id] = sets;
    const def = findEx(e.id); if (def) { const m = progress(effEx(def, c.date), sets, !!c.soft, !!c.reduced); if (m) msgs.push(m); }
  }
  w.prs = prs; if (prs) S.ms.pr = S.ms.pr || c.date;
  S.wo.push(w); S.reduceNext = false;
  S.cur = null; save(); closePlayer(); checkMs(); renderAll();
  openSheet(`<div style="text-align:center"><div class="bigico">💪</div><h2 style="margin-top:12px">${esc(woTitle(w))} gespeichert</h2><p class="mute">${w.dur} Min. · ${Object.values(w.ex).reduce((a, s) => a + s.length, 0)} Sätze${prs ? ` · ${prs} neue${prs > 1 ? '' : 'r'} Rekord${prs > 1 ? 'e' : ''} ⭐` : ''}</p></div>
  ${msgs.length ? `<div class="banner"><b>Du wirst stärker:</b><ul style="margin:6px 0 0;padding-left:18px">${msgs.map(m => `<li>${esc(m)}</li>`).join('')}</ul></div>` : `<p class="mute" style="text-align:center">${c.soft ? 'Sanft und trotzdem dran geblieben. Genau so geht Routine.' : 'Ziel fürs nächste Mal: bei einer Übung eine Wiederholung mehr.'}</p>`}
  <p class="mute" style="text-align:center">Jetzt Eiweiß, z. B. Quark mit Himbeeren.</p>
  <button class="btn" data-quickfood="quark_himb" style="margin-top:10px">Quark mit Himbeeren eintragen</button>`);
}

/* Pausentimer */
let rest = null, restT = 0, actx = null;
function beep() {
  try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); const o = actx.createOscillator(), g = actx.createGain(); o.connect(g); g.connect(actx.destination); o.frequency.value = 880; g.gain.setValueAtTime(.0001, actx.currentTime); g.gain.exponentialRampToValueAtTime(.3, actx.currentTime + .02); g.gain.exponentialRampToValueAtTime(.0001, actx.currentTime + .5); o.start(); o.stop(actx.currentTime + .55); } catch (e) { }
  try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) { }
}
function startRest(sec, lbl) {
  try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch (e) { }
  rest = { end: Date.now() + sec * 1000, tot: sec, lbl, beeped: false }; clearInterval(restT); restT = setInterval(tickRest, 250); tickRest();
}
function stopRest() { rest = null; clearInterval(restT); const el = $('#restBar'); el.classList.add('hide'); el.innerHTML = ''; }
function tickRest() {
  if (!rest) return;
  const left = Math.round((rest.end - Date.now()) / 1000), el = $('#restBar');
  el.classList.remove('hide'); el.classList.toggle('end', left <= 0);
  if (left <= 0 && !rest.beeped) { rest.beeped = true; beep(); }
  if (left < -30) return stopRest();
  const a = Math.abs(left), f = rest.tot ? clamp(left / rest.tot, 0, 1) : 0, C = 2 * Math.PI * 21;
  if (!el.querySelector('.rring')) el.innerHTML = `<svg width="50" height="50" viewBox="0 0 50 50" aria-hidden="true"><circle cx="25" cy="25" r="21" fill="none" stroke="currentColor" stroke-opacity=".2" stroke-width="5"/><circle class="rring" cx="25" cy="25" r="21" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" transform="rotate(-90 25 25)"/></svg><div style="flex:1;min-width:0"><b class="rtime"></b><div class="rlbl"></div></div><button class="rb" data-rest="-15" aria-label="15 Sekunden weniger">−15</button><button class="rb" data-rest="15" aria-label="15 Sekunden mehr">+15</button><button class="rb" data-rest="0" aria-label="Pause beenden">✓</button>`;
  el.querySelector('.rring').setAttribute('stroke-dasharray', `${C * f} ${C}`);
  const tt = `${left < 0 ? '+' : ''}${Math.floor(a / 60)}:${pad2(a % 60)}`, lt = `${left > 0 ? 'Pause' : 'Los geht\'s!'} · ${rest.lbl}`;
  if (el.querySelector('.rtime').textContent !== tt) el.querySelector('.rtime').textContent = tt;
  if (el.querySelector('.rlbl').textContent !== lt) el.querySelector('.rlbl').textContent = lt;
}

/* Ruhige Einheit mit Timer */
let calmT = 0, calm = null;
function startCalm(id) {
  const C = FIT.CALM.find(x => x.id === id); if (!C) return;
  if (S.cur) return toast('Erst das laufende Training beenden');
  calm = { C, i: 0, left: C.items[0][1], run: false, start: Date.now() };
  $('#player').classList.remove('hide'); document.body.style.overflow = 'hidden'; keepAwake(); renderCalm();
}
function renderCalm() {
  if (!calm) return;
  const { C, i } = calm, it = C.items[i], tId = it[3];
  $('#player').innerHTML = `<div class="top"><div class="wrap pltop"><button class="plic" id="cmX" aria-label="Beenden"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button><div class="plmid"><div class="tiny">${C.ico} ${esc(C.n)}</div><b>Übung ${i + 1} von ${C.items.length}</b></div><span style="width:46px"></span></div>
  <div class="wrap plpw"><div class="plprog"><i style="width:${i / C.items.length * 100}%"></i></div></div></div>
  <div class="wrap"><div class="card plcur"><h1 style="font-size:23px;font-weight:800;letter-spacing:-.02em">${esc(it[0])}</h1><p class="mute">${esc(it[2])}</p>
  ${tId && FIT.TECH[tId] && window.FITANIM && FITANIM.has(FIT.TECH[tId].anim) ? `<div class="tech"><svg viewBox="0 0 160 116" data-anim="${FIT.TECH[tId].anim}" role="img" aria-label="Animation"></svg><div class="lbl">&nbsp;</div></div>` : ''}
  <div class="calmnow"><b id="cmT">${Math.floor(calm.left / 60)}:${pad2(calm.left % 60)}</b></div>
  <div class="two"><button class="btn ghost" id="cmB" ${i ? '' : 'disabled'}>Zurück</button><button class="btn" id="cmP">${calm.run ? 'Pause' : i || calm.left < it[1] ? 'Weiter' : 'Start'}</button></div>
  <button class="btn ghost sm" id="cmN" style="margin-top:10px;width:100%">Überspringen</button></div>
  <div class="plsec">Ablauf</div><ol class="tiny" style="margin-top:4px">${C.items.map((x, j) => `<li style="${j === i ? 'font-weight:800;color:var(--ink)' : j < i ? 'text-decoration:line-through' : ''}">${esc(x[0])} · ${fmtSec(x[1])}</li>`).join('')}</ol>
  <button class="btn ghost" id="cmDone" style="margin-top:12px">Als erledigt eintragen</button></div>`;
  mountAnims($('#player'));
  $('#cmP').onclick = () => { calm.run = !calm.run; try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch (e) { } clearInterval(calmT); if (calm.run) calmT = setInterval(calmTick, 1000); renderCalm(); };
  $('#cmB').onclick = () => { calm.i = Math.max(0, i - 1); calm.left = C.items[calm.i][1]; renderCalm(); };
  $('#cmN').onclick = () => calmNext();
  $('#cmX').onclick = () => { calm = null; closePlayer(); renderAll(); };
  $('#cmDone').onclick = () => calmFinish();
}
function calmTick() { if (!calm) return clearInterval(calmT); calm.left--; if (calm.left <= 0) { beep(); calmNext(); } else { const el = $('#cmT'); if (el) el.textContent = `${Math.floor(calm.left / 60)}:${pad2(calm.left % 60)}`; } }
function calmNext() { if (!calm) return; if (calm.i >= calm.C.items.length - 1) return calmFinish(); calm.i++; calm.left = calm.C.items[calm.i][1]; renderCalm(); }
function calmFinish() {
  if (!calm) return; const C = calm.C; clearInterval(calmT);
  S.wo.push({ type: 'calm', c: C.id, date: today(), dur: Math.max(C.min, Math.round((Date.now() - calm.start) / 60000)) });
  calm = null; save(); closePlayer(); checkMs(); renderAll(); toast(`${C.ico} ${C.n} eingetragen`);
}
function otherSheet() {
  const d = today();
  openSheet(`<h2>Bewegung eintragen</h2><div class="seg" id="otT">${FIT.OTHER.map((o, i) => `<button aria-pressed="${i === 0}" data-t="${o[0]}">${o[2]} ${o[1]}</button>`).join('')}</div>
  <div class="two"><div class="fld"><label for="otMin">Minuten</label><input id="otMin" type="text" inputmode="numeric" value="45"></div><div class="fld"><label for="otD">Datum</label><input id="otD" type="date" value="${d}"></div></div>
  <div class="fld"><label for="otN">Notiz (freiwillig)</label><input id="otN" class="inp" placeholder="z. B. Salsa-Kurs"></div>
  <button class="btn" id="otOk">Speichern</button>`);
  let t = FIT.OTHER[0][0];
  $('#otT').onclick = e => { const b = e.target.closest('button'); if (!b) return; t = b.dataset.t; $$('#otT button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
  $('#otOk').onclick = () => { const m = parseInt($('#otMin').value); if (!(m > 0 && m < 600)) return toast('Bitte Minuten eintragen'); const n = $('#otN').value.trim(); S.wo.push({ type: t, date: $('#otD').value || d, dur: m, ...(n ? { name: n } : {}) }); save(); checkMs(); closeSheet(); renderAll(); toast('Eingetragen'); };
}
function editExSheet(k, id) {
  const L = sessEx(k), e = id ? L.find(x => x.id === id) : null, pr = e ? S.prog[e.id] : null;
  openSheet(`<h2>${e ? 'Übung bearbeiten' : 'Neue Übung'}</h2><p class="mute">${FIT.SESSIONS[k].name}</p>
  <div class="fld"><label for="eN">Name</label><input id="eN" class="inp" value="${esc(e ? e.n : '')}"></div>
  <div class="two"><div class="fld"><label for="eS">Sätze</label><input id="eS" type="text" inputmode="numeric" value="${e ? e.s : 3}"></div><div class="fld"><label for="eK">Art</label><select id="eK"><option value="w">mit Gewicht</option><option value="bw">Wiederholungen</option><option value="t">Sekunden</option></select></div></div>
  <div class="two"><div class="fld"><label for="eLo">Von</label><input id="eLo" type="text" inputmode="numeric" value="${e ? e.lo : 10}"></div><div class="fld"><label for="eHi">Bis</label><input id="eHi" type="text" inputmode="numeric" value="${e ? e.hi : 12}"></div></div>
  <div class="two"><div class="fld"><label for="eW">Aktuelles Gewicht (kg)</label><input id="eW" type="text" inputmode="decimal" value="${pr ? nf(pr.w, 2) : 0}"></div><div class="fld"><label for="eI">Steigerung (kg)</label><input id="eI" type="text" inputmode="decimal" value="${e ? nf(e.inc || 0, 2) : 2.5}"></div></div>
  <button class="btn" id="eOk">Speichern</button>${e ? '<button class="btn ghost" id="eDel" style="margin-top:10px">Übung entfernen</button>' : ''}`);
  $('#eK').value = e ? e.kind : 'w';
  $('#eOk').onclick = () => {
    const n = $('#eN').value.trim(); if (!n) return toast('Bitte einen Namen eingeben');
    const lo = parseInt($('#eLo').value) || 8, hi = Math.max(lo, parseInt($('#eHi').value) || lo), x = e || { id: 'x' + Date.now().toString(36), rest: 75 };
    Object.assign(x, { n, s: clamp(parseInt($('#eS').value) || 3, 1, 8), kind: $('#eK').value, lo, hi, inc: num($('#eI').value) || 0 });
    if (!e) { x.w = num($('#eW').value) || 0; L.push(x); }
    initProg(x); const p2 = S.prog[x.id], w = num($('#eW').value); if (!isNaN(w)) { p2.w = w; if (w) p2.n = Math.max(1, p2.n || 0); } p2.t = clamp(p2.t, lo, hi);
    save(); closeSheet(); renderAll(); toast('Gespeichert');
  };
  if ($('#eDel')) $('#eDel').onclick = () => { if (!confirm(`„${e.n}“ aus der Einheit entfernen?`)) return; S.sess[k] = L.filter(x => x !== e); save(); closeSheet(); renderAll(); };
}

/* ---------- Essen-Ansicht ---------- */
let fDate = today(), fCat = 'fav', fToday = true, recCat = 'mw', fWk = 'plan';
function renderEssen() {
  if (fToday) fDate = today();
  const d = fDate, fd = fest(d), ev = dayEval(d), t = ev.t;
  $('#fDay').textContent = d === today() ? 'Heute' : d === addD(today(), -1) ? 'Gestern' : dLong(d);
  $('#fNext').disabled = d >= today();
  const ft = foodToday(d), quick = ft.add.map(recById).filter(Boolean).filter(r => !dayFood(d).some(f => f.id === r.id));
  const pLeft = Math.round(ev.pMin - t.p), wf0 = weekFood(d), gf0 = wf0.budget ? wf0.g / wf0.budget : 0, wv = S.water[d] || 0, wg = waterGoal(d);
  $('#fHero').innerHTML = (fd ? `<div class="banner hot" style="margin:14px 0 0">🎉 ${esc(fd)}: zählt nicht ins Genuss-Budget.</div>` : '') +
    `<div class="fhero"><div class="lbl">${pLeft > 0 ? 'Eiweiß noch offen' : 'Eiweiß-Ziel erreicht 💜'}</div><div class="big">${kc(Math.max(0, pLeft))}<small>g</small></div>${S.set.showKcal ? kcalNote(d) : ''}<div class="tiny">Ziel ab ${kc(ev.pMin)} g Eiweiß${S.set.showKcal ? ` · Rahmen ${kc(ev.kLo)}–${kc(ev.kHi)} kcal` : ''}</div></div>`;
  const tile = (l, v, u, f, cls) => `<div class="tile"><span>${l}</span><b>${v} <small>${u}</small></b><div class="bar ${cls}"><i style="width:${clamp(f, 0, 1) * 100}%"></i></div></div>`;
  $('#fTotals').innerHTML = tile('Eiweiß', kc(t.p), '/ ' + kc(ev.pMin) + ' g', t.p / ev.pMin, 'lav') + (S.set.showKcal ? tile('Kalorien', kc(t.k), 'kcal', t.k / ev.kt, '') : tile('Wasser', nf(wv / 1000, 1), '/ ' + nf(wg / 1000, 1) + ' l', wv / wg, 'sky')) + tile('Genuss', kc(wf0.g), '/ ' + kc(wf0.budget), gf0, 'hot');
  $('#fTodayHint').innerHTML = d === today() ? `<p class="mute" style="margin-top:12px">📅 ${esc(ft.text)}</p>${quick.length ? `<div class="row">${quick.map(r => `<button class="btn ghost sm" data-food="${r.id}">${r.ico} ${esc(r.n)}</button>`).join('')}</div>` : ''}` : '';
  $('#fClose').innerHTML = ev.closed ? `<div class="banner" style="margin:12px 0 0"><b>Tag abgeschlossen.</b> ${esc(evalText(ev))} <button class="btn ghost sm" data-dayopen data-d="${d}" style="margin-top:8px">Wieder öffnen</button></div>`
    : t.n ? `<button class="btn ghost" data-dayclose data-d="${d}" style="margin-top:12px">Tag abschließen</button>` : '';
  { const n = shopOpen(); $('#shopTop').innerHTML = `🛒 Liste${n ? ` <span class="pill acc">${n}</span>` : ''}`; $('#shopTop').setAttribute('aria-label', `Einkaufsliste${n ? ', ' + n + ' offen' : ''}`); }
  $('#gapHost').innerHTML = d === today() && hour() >= 15 ? gapHTML(d) : '';
  const L = dayFood(d), groups = {};
  L.forEach((f, i) => { const m = mealOf(f); (groups[m] = groups[m] || []).push([f, i]); });
  const item = ([f, i]) => `<li><div class="grow"><b style="font-size:15px">${f.x !== 1 ? nf(f.x) + ' × ' : ''}${esc(f.n)}</b><div class="tiny">${S.set.showKcal ? kc(f.k * f.x) + ' kcal · ' : ''}${Math.round(f.p * f.x)} g Eiweiß${f.g ? ' · Genuss' : ''}</div></div><button class="x" data-fedit="${i}" aria-label="Menge oder Mahlzeit ändern, löschen">✎</button></li>`;
  $('#fLogSum').textContent = L.length ? `${L.length} ${L.length === 1 ? 'Eintrag' : 'Einträge'}` : '';
  $('#fLog').innerHTML = L.length ? MEALS.filter(([k]) => groups[k]).map(([k, l]) => `<div class="mgrp"><div class="mh"><h3>${l}</h3><span>${Math.round(groups[k].reduce((a, [f]) => a + f.p * f.x, 0))} g Eiweiß</span></div><ul class="list">${groups[k].map(item).join('')}</ul></div>`).join('')
    : `<p class="mute" style="margin:8px 0 0">Noch nichts eingetragen. Oben suchen oder unten schnell antippen.</p>`;
  safe(() => { $('#gutCard').innerHTML = renderGut(d); }, '#gutCard');
  $('#fQuick').innerHTML = favFoods(8).map(f => `<button class="qchip ${f.g ? 'g' : ''}" data-food="${f.id}"><b>${esc(f.n.split(':')[0])}</b><small>${S.set.showKcal ? kc(f.k) + ' kcal · ' : ''}${f.p} g Eiweiß</small></button>`).join('');
  $$('#fWkSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.fw === fWk));
  $$('[data-fwp]').forEach(x => x.classList.toggle('hide', x.dataset.fwp !== fWk));
  renderPlan();
  const RC = [['fr', 'Frühstück'], ['mw', 'Mittag warm'], ['mk', 'Mittag kalt'], ['ab', 'Abend']];
  $('#recSeg').innerHTML = RC.map(([k, l]) => `<button aria-pressed="${k === recCat}" data-reccat="${k}">${l}</button>`).join('');
  $('#recList').innerHTML = FIT.RECIPES.filter(r => r.t.includes(recCat)).map(r => `<details class="rec"><summary><div style="flex:1"><b>${esc(r.n)}</b><div class="tiny">${r.p} g Eiweiß${S.set.showKcal ? ' · ' + kc(r.k) + ' kcal' : ''} · ${r.min} Min.${r.prep ? ` · hält ${r.prep} Tage` : ''}${r.veg ? ' · vegetarisch' : ''}</div></div></summary><div class="body"><ul>${r.ing.map(i => `<li>${esc(i)}</li>`).join('')}</ul><p style="font-size:14px">${esc(r.steps)}</p><button class="btn sm" data-food="${r.id}" style="margin-top:10px">Als gegessen eintragen</button></div></details>`).join('');
  const wf = weekFood(d), gf = wf.budget ? wf.g / wf.budget : 0, gl = [], m = monday(d);
  for (let i = 0; i < 7; i++) { const x = addD(m, i); if (fest(x)) continue; for (const f of dayFood(x)) if (f.g) gl.push(`${WD[i]}: ${f.x !== 1 ? nf(f.x) + '× ' : ''}${f.n}`); }
  $('#genussCard').innerHTML = `<p class="mute" style="margin-top:0">${Math.round(S.set.genuss * 100)} % deiner Wochenkalorien sind bewusst für Genuss reserviert: Schokolade, Pizza, Wein, Kuchen. Festtage zählen nicht mit.</p>
  <div class="mini"><div><div class="lbl"><span>Diese Woche</span><span>${kc(wf.g)} / ${kc(wf.budget)} kcal</span></div><div class="bar hot"><i style="width:${clamp(gf, 0, 1) * 100}%"></i></div></div></div>
  ${gl.length ? `<ul class="list">${gl.map(x => `<li class="tiny">${esc(x)}</li>`).join('')}</ul>` : '<p class="tiny">Noch nichts genossen diese Woche. Gönn dir was 😉</p>'}`;
}
function renderPlan() {
  const m = planWeek(), Pm = S.mplan[m] || {}, thisWeek = m === monday(today()), items = shopList(m), got = S.shop[m] || {}, open = items.filter(i => !got[i.k]).length;
  const row = (lbl, id, when) => { const r = id && recById(id); return `<li><span class="recico">${r ? r.ico : '➕'}</span><div class="grow"><div class="tiny">${lbl} · ${when}</div><b style="font-size:14px">${r ? esc(r.n) : 'noch offen'}</b></div></li>`; };
  const ab = (Pm.ab || []).map(recById).filter(Boolean);
  $('#planCard').innerHTML = `<p class="mute" style="margin-top:0"><span class="pill acc">${thisWeek ? 'diese Woche' : 'ab ' + dShort(m)}</span> So: warm vorkochen für Di/Mi. Mi abends: kalt + Frühstück für Do/Fr. Dazu 2–4 schnelle Abendessen.${wd(today()) >= 5 ? ` <a href="#" data-planweek>${thisWeek ? 'Nächste Woche planen' : 'Diese Woche anzeigen'}</a>` : ''}</p>
  <ul class="list">${row('🍲 Mittag warm', Pm.mw, 'Di + Mi')}${row('🥗 Mittag kalt', Pm.mk, 'Do + Fr')}${row('🥣 Frühstück', Pm.fr, 'Do + Fr')}${ab.length ? ab.map(r => `<li><span class="recico">${r.ico}</span><div class="grow"><div class="tiny">🍽️ Abendessen</div><b style="font-size:14px">${esc(r.n)}</b></div></li>`).join('') : ''}</ul>
  <div class="row" style="margin-top:10px"><button class="btn ${Pm.mw || Pm.mk ? 'ghost' : ''} sm" data-planpick style="flex:1">${Pm.mw || Pm.mk || ab.length ? 'Plan ändern' : 'Woche planen'}</button>${items.length ? `<button class="btn sm" data-shop style="flex:1">Einkaufsliste${open ? ` (${open})` : ' ✓'}</button>` : ''}</div>`;
}
function planPickSheet() {
  const m = planWeek(), Pm = mp(m);
  const grp = (key, t, lbl, multi) => `<h3 style="margin-top:14px">${lbl}</h3>${FIT.RECIPES.filter(r => r.t.includes(t)).map(r => `<label class="chk"><input type="${multi ? 'checkbox' : 'radio'}" name="pk_${key}" data-pk="${key}" value="${r.id}" ${multi ? (Pm.ab.includes(r.id) ? 'checked' : '') : Pm[key] === r.id ? 'checked' : ''}><span><b style="font-size:15px">${r.ico} ${esc(r.n)}</b><br><span class="tiny">${r.p} g Eiweiß · ${r.min} Min.${r.prep ? ` · hält ${r.prep} Tage` : ''}</span></span></label>`).join('')}`;
  openSheet(`<h2>Woche ab ${dShort(m)}</h2><p class="mute">Je ein Rezept für die Prep-Tage, dazu ein paar Abendessen.</p>
  <div class="seg" id="planN"><button aria-pressed="${(Pm.n || 1) === 1}" data-n="1">Abends für 1</button><button aria-pressed="${Pm.n === 2}" data-n="2">Abends für 2</button></div>
  ${grp('mw', 'mw', '🍲 Mittag warm (So vorkochen, Di + Mi)')}${grp('mk', 'mk', '🥗 Mittag kalt (Mi vorbereiten, Do + Fr)')}${grp('fr', 'fr', '🥣 Frühstück (Mi vorbereiten, Do + Fr)')}${grp('ab', 'ab', '🍽️ Abendessen (2–4 auswählen)', 1)}
  <button class="btn" id="planOk" style="margin-top:8px">Übernehmen</button>`);
  $('#planN').onclick = e => { const b = e.target.closest('button'); if (!b) return; Pm.n = +b.dataset.n; $$('#planN button').forEach(x => x.setAttribute('aria-pressed', x === b)); save(); };
  $('#planOk').onclick = () => {
    for (const k of ['mw', 'mk', 'fr']) { const x = $$(`[data-pk="${k}"]`).find(i => i.checked); Pm[k] = x ? x.value : null; }
    Pm.ab = $$('[data-pk="ab"]').filter(x => x.checked).map(x => x.value);
    save(); closeSheet(); renderAll(); toast('Wochenplan gespeichert');
  };
}
function shopSheet() {
  const m = planWeek(), items = shopList(m), got = S.shop[m] = S.shop[m] || {};
  const row = i => `<label class="chk" style="margin:6px 0"><input type="checkbox" data-shopk="${esc(i.k)}" ${got[i.k] ? 'checked' : ''}><span style="${got[i.k] ? 'text-decoration:line-through;color:var(--mute)' : ''}">${esc(i.label)}</span></label>`;
  const xrow = (x, i) => `<label class="chk" style="margin:6px 0"><input type="checkbox" data-shopx="${i}" ${x.d ? 'checked' : ''}><span style="${x.d ? 'text-decoration:line-through;color:var(--mute)' : ''}">${esc(x.t)}</span></label>`;
  const main = items.filter(i => !i.pantry), pantry = items.filter(i => i.pantry);
  openSheet(`<h2>🛒 Einkaufsliste</h2>
  <div class="row" style="flex-wrap:nowrap;margin-top:8px"><input class="inp" id="shopNew" placeholder="Eigenen Posten hinzufügen" style="flex:1"><button class="btn sm" id="shopAdd" style="width:auto">+</button></div>
  ${S.shopX.map(xrow).join('')}${S.shopX.some(x => x.d) ? '<button class="btn ghost sm" id="shopClean" style="margin:4px 0 6px">Erledigte entfernen</button>' : ''}
  ${items.length ? `<h3 style="margin-top:14px">Aus dem Wochenplan</h3><p class="tiny">Woche ab ${dShort(m)}, Meal Prep je 2 Portionen</p>${main.map(row).join('')}${pantry.length ? `<h3 style="margin-top:14px">Vorrat prüfen</h3>${pantry.map(row).join('')}` : ''}` : '<p class="tiny" style="margin-top:12px">Planst du die Woche unter „Essen“, kommen die Zutaten automatisch hierher.</p>'}
  <button class="btn" id="shopShare" style="margin-top:12px">Liste teilen</button>`);
  const addX = () => { const tx = $('#shopNew').value.trim(); if (!tx) return; S.shopX.push({ t: tx, d: 0 }); save(); shopSheet(); renderAll(); };
  $('#shopAdd').onclick = addX; $('#shopNew').onkeydown = e => { if (e.key === 'Enter') addX(); };
  if ($('#shopClean')) $('#shopClean').onclick = () => { S.shopX = S.shopX.filter(x => !x.d); save(); shopSheet(); renderAll(); };
  $('#shopShare').onclick = async () => {
    const txt = 'Einkaufsliste\n' + [...S.shopX.filter(x => !x.d).map(x => x.t), ...items.filter(i => !got[i.k]).map(i => i.label)].map(t => '• ' + t).join('\n');
    try { if (navigator.share) { await navigator.share({ text: txt }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(txt); toast('Liste kopiert'); } catch (e) { toast('Teilen nicht möglich'); }
  };
}
function foodEditSheet(i) {
  const f = dayFood(fDate)[i]; if (!f) return;
  openSheet(`<h2>${f.ico || ''} ${esc(f.n)}</h2><p class="mute">Wie viel war es?</p><div class="seg" id="fxSeg">${[.5, 1, 1.5, 2].map(x => `<button aria-pressed="${f.x === x}" data-x="${x}">${nf(x)} ×</button>`).join('')}</div>
  <div class="fld"><label for="fxIn">Oder genau</label><input id="fxIn" type="text" inputmode="decimal" value="${nf(f.x, 2)}"></div>
  <h3>Mahlzeit</h3><div class="seg" id="fxMeal">${MEALS.map(([k, l]) => `<button aria-pressed="${mealOf(f) === k}" data-m="${k}">${l}</button>`).join('')}</div>
  <button class="btn" id="fxOk">Speichern</button><button class="btn ghost" id="fxDel" style="margin-top:10px">Eintrag löschen</button>`);
  $('#fxSeg').onclick = e => { const b = e.target.closest('button'); if (!b) return; $('#fxIn').value = nf(+b.dataset.x, 2); $$('#fxSeg button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
  let meal = mealOf(f);
  $('#fxMeal').onclick = e => { const b = e.target.closest('button'); if (!b) return; meal = b.dataset.m; $$('#fxMeal button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
  $('#fxOk').onclick = () => { f.m = meal; const x = num($('#fxIn').value); if (!(x > 0 && x <= 10)) return toast('Bitte eine Menge zwischen 0,1 und 10'); f.x = Math.round(x * 100) / 100; save(); closeSheet(); renderAll(); };
  $('#fxDel').onclick = () => { const L = dayFood(fDate), idx = L.indexOf(f); if (idx >= 0) L.splice(idx, 1); save(); closeSheet(); renderAll(); toast('Gelöscht', () => { L.splice(idx, 0, f); save(); renderAll(); }); };
}
function ownFoodSheet() {
  openSheet(`<h2>Eigenes Gericht</h2><p class="mute">Grob schätzen reicht.</p>
  <div class="fld"><label for="oN">Name</label><input id="oN" class="inp"></div>
  <div class="two"><div class="fld"><label for="oK">kcal</label><input id="oK" type="text" inputmode="numeric"></div><div class="fld"><label for="oP">Eiweiß (g)</label><input id="oP" type="text" inputmode="decimal"></div></div>
  <div class="fld"><label for="oC">Kategorie</label><select id="oC">${FIT.FOOD_CATS.filter(c => c[0] !== 'fav').map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></div>
  <label class="chk"><input type="checkbox" id="oG"><span>Genuss (zählt ins Genuss-Budget)</span></label>
  <button class="btn" id="oOk">Speichern & eintragen</button>`);
  $('#oC').value = hour() < 11 ? 'fr' : hour() < 16 ? 'mi' : 'ab';
  $('#oOk').onclick = () => { const n = $('#oN').value.trim(), k = num($('#oK').value), p = num($('#oP').value) || 0; if (!n || !(k >= 0)) return toast('Bitte Name und kcal eingeben'); const f = { id: 'my_' + Date.now().toString(36), n, k: Math.round(k), p: Math.round(p), c: $('#oC').value, g: $('#oG').checked ? 1 : 0, ico: $('#oG').checked ? '🍫' : '🍽️', my: 1 }; S.myFoods.push(f); addFood(fDate, f); closeSheet(); renderAll(); toast('Gespeichert'); };
}

/* ---------- Verlauf ---------- */
let exSel = 'hipthrust';
function chart(svg, series, opt = {}) {
  const W = 320, H = 170, L = 34, R = 8, Tp = 10, B = 22, pts = series.flatMap(s => s.pts);
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  if (!pts.length) { svg.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle">${esc(opt.empty || 'Noch keine Daten')}</text>`; return; }
  let x0 = Math.min(...pts.map(p => p[0])), x1 = Math.max(...pts.map(p => p[0])); if (x1 === x0) { x0 -= 3; x1 += 3; }
  let y0 = opt.y0 ?? Math.min(...pts.map(p => p[1])), y1 = opt.y1 ?? Math.max(...pts.map(p => p[1]));
  if (opt.y0 == null) { const pad = Math.max((y1 - y0) * .15, Math.abs(y1) * .03, .5); y0 -= pad; y1 += pad; }
  const X = x => L + (x - x0) / (x1 - x0) * (W - L - R), Y = y => Tp + (1 - (y - y0) / (y1 - y0)) * (H - Tp - B);
  let h = '';
  for (let i = 0; i <= 3; i++) { const v = y0 + (y1 - y0) * i / 3; h += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)" stroke-width="1"/><text x="${L - 4}" y="${Y(v) + 3}" text-anchor="end">${nf(v, opt.dec ?? 0)}</text>`; }
  h += `<text x="${L}" y="${H - 4}">${dShort(fromNum(x0))}</text><text x="${W - R}" y="${H - 4}" text-anchor="end">${dShort(fromNum(x1))}</text>`;
  for (const s of series) {
    if (!s.pts.length) continue;
    if (s.line !== false) h += `<polyline fill="none" stroke="${s.color}" stroke-width="${s.w || 2.5}" stroke-linejoin="round" stroke-linecap="round" points="${s.pts.map(p => X(p[0]) + ',' + Y(p[1])).join(' ')}"/>`;
    if (s.dots) h += s.pts.map(p => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="3" fill="${s.color}"/>`).join('');
  }
  svg.innerHTML = h;
}
function avg7(fn) { const d = today(); let s = 0, n = 0; for (let i = 0; i < 7; i++) { const v = fn(addD(d, -i)); if (v != null && !isNaN(v)) { s += v; n++; } } return n ? s / n : null; }
function renderVerlauf() {
  const d = today();
  const sl = avg7(x => { const c = chk(x); return c && c.sleepH ? c.sleepH : null; }), st = avg7(x => (S.day[x] || {}).steps ?? null), wa = avg7(x => S.water[x] ? S.water[x] / 1000 : null);
  const pr = avg7(x => dayTot(x).n && x < d ? dayTot(x).p : null), kk = avg7(x => dayTot(x).n && x < d ? dayTot(x).k : null);
  const en = avg7(x => { const c = chk(x); return c && c.energy ? c.energy : null; }), mo = avg7(x => { const c = chk(x); return c && c.mood ? c.mood : null; });
  const f = (v, dec, u) => v == null ? '–' : nf(v, dec) + (u || '');
  const ci = cycInfo(d);
  $('#overview').innerHTML = `<h2>Dein Überblick</h2><p class="mute">Durchschnitt der letzten 7 Tage.</p>
  <div class="stats"><div class="stat"><b>${f(sl, 1)}</b><span>Std. Schlaf</span></div><div class="stat"><b>${st == null ? '–' : kc(st)}</b><span>Schritte</span></div><div class="stat"><b>${f(wa, 1, ' l')}</b><span>Wasser</span></div></div>
  <div class="stats"><div class="stat"><b>${f(pr, 0, ' g')}</b><span>Eiweiß</span></div><div class="stat"><b>${S.set.showKcal ? (kk == null ? '–' : kc(kk)) : '–'}</b><span>kcal</span></div><div class="stat"><b>${ci ? PH[ci.ph].ico : '–'}</b><span>${ci ? 'Tag ' + ci.day : 'Zyklus'}</span></div></div>
  <div class="stats"><div class="stat"><b>${f(en, 1)}</b><span>Energie (1–5)</span></div><div class="stat"><b>${f(mo, 1)}</b><span>Stimmung (1–5)</span></div><div class="stat"><b>${S.wo.filter(w => dayNum(d) - dayNum(w.date) < 7).length}</b><span>Einheiten</span></div></div>
  <svg class="chart" id="moodChart" role="img" aria-label="Stimmung und Energie der letzten 30 Tage"></svg><p class="tiny"><span style="color:var(--acc)">●</span> Stimmung <span style="color:#b9a6ef">●</span> Energie · letzte 30 Tage</p>`;
  const ms = [], es = [];
  for (let i = 29; i >= 0; i--) { const x = addD(d, -i), c = chk(x); if (c && c.mood) ms.push([dayNum(x), c.mood]); if (c && c.energy) es.push([dayNum(x), c.energy]); }
  chart($('#moodChart'), [{ pts: es, color: '#b9a6ef', dots: 1 }, { pts: ms, color: 'var(--acc)', dots: 1 }], { y0: 1, y1: 5, empty: 'Check-ins erscheinen hier' });
  const tr = wtTrend(), last = tr[tr.length - 1];
  $('#wtCard').innerHTML = `<div class="row sb"><h2>Gewicht</h2><span class="pill acc">1× pro Woche</span></div>
  <p class="mute">Beim Straffen bleibt das Gewicht oft gleich, während sich der Körper verändert. Maße und Fotos zeigen das besser.</p>
  <div class="stats"><div class="stat"><b>${nf(P.startWeight)}</b><span>Start</span></div><div class="stat"><b>${last ? nf(last.t) : '–'}</b><span>Trend</span></div><div class="stat"><b>${tr.length}</b><span>Messungen</span></div></div>
  <svg class="chart" id="wtChart" role="img" aria-label="Gewichtsverlauf"></svg>
  <div class="row" style="margin-top:12px;flex-wrap:nowrap"><input class="inp" type="date" id="wtD" value="${d}" style="flex:1" aria-label="Datum"><input class="inp" type="text" inputmode="decimal" autocomplete="off" id="wtV" placeholder="kg" style="width:80px" aria-label="Gewicht in kg"><button class="btn sm" id="wtAdd" style="width:auto">+</button></div>
  ${tr.length ? `<details class="sess"><summary><b style="flex:1">Alle Messungen</b><span class="tiny">${tr.length}</span></summary><ul class="list" style="padding:0 14px 10px">${[...tr].reverse().map(p => `<li><span class="grow">${dLong(p.d)}</span><b>${nf(p.v)} kg</b><button class="x" data-delwt="${p.d}" aria-label="Messung löschen">×</button></li>`).join('')}</ul></details>` : ''}`;
  chart($('#wtChart'), [{ pts: tr.map(p => [dayNum(p.d), p.v]), color: 'var(--mute)', line: false, dots: 1 }, { pts: tr.map(p => [dayNum(p.d), p.t]), color: 'var(--acc)' }], { dec: 1, empty: 'Erste Messung am Wiegetag' });
  $('#wtAdd').onclick = () => { const v = num($('#wtV').value); if (!(v > 30 && v < 200)) return toast('Bitte ein Gewicht in kg eingeben'); S.wt[$('#wtD').value || d] = v; save(); renderAll(); toast('Gespeichert'); };
  const mk = Object.keys(S.meas).sort(), first = mk[0], lm = mk[mk.length - 1];
  $('#measCard').innerHTML = `<div class="row sb"><h2>📏 Maße</h2><button class="btn sm" data-meas style="width:auto">Messen</button></div><p class="mute">Einmal im Monat, morgens, gleiche Stelle. In cm.</p>
  ${lm ? `<ul class="list">${MEAS.map(([k, l]) => { const a = S.meas[first][k], b = S.meas[lm][k]; return b ? `<li><span class="grow">${l}</span><b>${nf(b)} cm</b>${a && first !== lm ? `<span class="tiny" style="width:70px;text-align:right">${b - a > 0 ? '+' : ''}${nf(b - a)} seit ${dShort(first)}</span>` : ''}</li>` : ''; }).join('')}</ul><p class="tiny">Zuletzt: ${dLong(lm)}</p>` : '<p class="tiny">Noch keine Maße.</p>'}`;
  $('#photoCard').innerHTML = `<div class="row sb"><h2>📸 Fortschrittsfotos</h2><label class="btn sm" style="width:auto">+ Foto<input type="file" accept="image/*" id="phIn" class="hide"></label></div>
  <p class="mute">Bleiben nur auf diesem iPhone. Gleiches Licht, gleiche Pose, alle 4 Wochen.</p>
  <div class="seg" id="phPose">${['vorne', 'seitlich', 'hinten'].map((p, i) => `<button aria-pressed="${i === 0}" data-pose="${p}">${p}</button>`).join('')}</div>
  ${S.photos.length ? `<div class="photos">${[...S.photos].reverse().slice(0, 12).map(p => `<figure><img data-ph="${p.id}" alt="Foto ${p.pose} vom ${dShort(p.d)}"><figcaption>${dShort(p.d)} · ${p.pose} <button class="x" data-delph="${p.id}" aria-label="Foto löschen" style="min-height:24px;min-width:24px;font-size:13px">×</button></figcaption></figure>`).join('')}</div>` : '<p class="tiny">Noch keine Fotos.</p>'}`;
  fillPhotos($('#photoCard'));
  let pose = 'vorne';
  $('#phPose').onclick = e => { const b = e.target.closest('button'); if (!b) return; pose = b.dataset.pose; $$('#phPose button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
  $('#phIn').onchange = async e => { const file = e.target.files[0]; if (!file) return; try { const data = await shrink(file), id = 'ph' + Date.now().toString(36); await IDB.put(id, data); S.photos.push({ id, d: today(), pose }); save(); checkMs(); renderAll(); toast('Foto gespeichert'); } catch (er) { toast('Foto konnte nicht gespeichert werden'); } e.target.value = ''; };
  // Kraft
  const mains = FIT.ROTATION.flatMap(k => sessEx(k)).filter(e => e.kind === 'w');
  if (!mains.find(e => e.id === exSel)) exSel = mains[0] && mains[0].id;
  $('#exSeg').innerHTML = mains.map(e => `<button aria-pressed="${e.id === exSel}" data-exsel="${e.id}">${esc(e.n.replace(/ \(.*\)$/, '').replace(/,.*$/, '').split(' ').slice(0, 2).join(' '))}</button>`).join('');
  const hist = S.wo.filter(w => w.ex && w.ex[exSel]).map(w => ({ d: w.date, b: bestE1(w.ex[exSel]), sets: w.ex[exSel] })), prg = S.prog[exSel];
  chart($('#exChart'), [{ pts: hist.map(h => [dayNum(h.d), h.b]), color: 'var(--acc)', dots: 1 }], { dec: 0, empty: 'Noch kein Training mit dieser Übung' });
  $('#exTable').innerHTML = `<p class="tiny">Geschätzte Maximalkraft aus Gewicht × Wiederholungen. Aktuelles Ziel: ${prg ? nf(prg.w) + ' kg × ' + prg.t : '–'}${plateau(exSel) ? ' · Plateau' : ''}</p>
  ${hist.length ? `<ul class="list">${hist.slice(-5).reverse().map(h => `<li class="tiny"><span class="grow">${dShort(h.d)}</span>${h.sets.map(s => (s.w ? nf(s.w) + '×' : '') + s.r).join(' · ')}</li>`).join('')}</ul>` : ''}`;
  const weeks = []; for (let m = monday(d); dayNum(m) >= dayNum(S.set.start) && weeks.length < 12; m = addD(m, -7)) weeks.push(weekSummary(m));
  $('#wkList').innerHTML = weeks.length ? weeks.map(s => `<div class="wk"><span class="pill acc">W${weekNo(s.m)}</span><div><b style="font-size:14px">${s.gym} Studio · ${s.calm} ruhig & mehr · ${s.wf.protDays} Eiweiß-Tage</b><div class="tiny">${dShort(s.m)}–${dShort(addD(s.m, 6))}${s.mood != null ? ' · Stimmung ' + nf(s.mood) : ''}${s.sick ? ` · ${s.sick} Tage krank` : ''}${s.vac ? ' · Urlaub' : ''}${s.wt ? ` · ${nf(s.wt)} kg` : ''}</div></div><span></span></div>`).join('') : '<p class="mute">Startet mit Woche 1.</p>';
  $('#msGrid').innerHTML = FIT.MILESTONES.map(m => `<div class="${S.ms[m.id] ? 'got' : ''}"><b>${m.ico}</b>${esc(m.t)}<div class="tiny">${S.ms[m.id] ? dShort(S.ms[m.id]) : esc(m.d)}</div></div>`).join('');
}
function measSheet() {
  const d = today(), lm = lastMeas(), prev = lm ? S.meas[lm] : {};
  openSheet(`<h2>📏 Maße nehmen</h2><p class="mute">Maßband locker anlegen, nicht einschnüren. In cm, Komma geht.</p>
  <div class="two">${MEAS.map(([k, l]) => `<div class="fld"><label for="m_${k}">${l}</label><input id="m_${k}" type="text" inputmode="decimal" autocomplete="off" placeholder="${prev[k] ? nf(prev[k]) : ''}"></div>`).join('')}</div>
  <button class="btn" id="mOk">Speichern</button>`);
  $('#mOk').onclick = () => { const o = {}; for (const [k] of MEAS) { const v = num($('#m_' + k).value); if (v > 10 && v < 250) o[k] = v; } if (!Object.keys(o).length) return toast('Bitte mindestens ein Maß eintragen'); S.meas[d] = o; save(); closeSheet(); renderAll(); toast('Maße gespeichert'); };
}
function checkMs() {
  const d = today(), got = id => { if (!S.ms[id]) { S.ms[id] = d; const m = FIT.MILESTONES.find(x => x.id === id); setTimeout(() => toast(`${m.ico} Meilenstein: ${m.t}`), 900); } };
  const gym = S.wo.filter(w => w.type === 'gym').length, calmN = S.wo.filter(w => w.type === 'calm' || w.type === 'yoga' || w.type === 'pilates').length;
  if (gym >= 1) got('first'); if (gym >= 10) got('w10'); if (gym >= 25) got('w25'); if (gym >= 50) got('w50'); if (calmN >= 5) got('calm5');
  if (weekFood(d).protDays >= 5) got('prot');
  if (Object.entries(S.water).filter(([x, v]) => v >= waterGoal(x)).length >= 20) got('water20');
  if (Object.values(S.jr).reduce((a, L) => a + L.length, 0) >= 10) got('j10');
  if (Object.values(S.breath).reduce((a, v) => a + v, 0) >= 10) got('breath10');
  if (Object.values(S.alltag).reduce((a, v) => a + v, 0) >= 25) got('alltag25');
  if (S.photos.length) got('photo');
  save();
}

/* ---------- Profil ---------- */
function renderProfil() {
  const d = today();
  $('#pTop').innerHTML = `<div class="nextlbl">Deine Ziele</div><h2 style="font-size:22px;margin-top:4px">Straffer werden, gesünder essen ohne Diät, starker Rücken, eine Routine, die bleibt.</h2>
  <p class="mute">${P.age} Jahre · ${P.height} cm · Start ${nf(P.startWeight)} kg · ohne Zeitdruck</p>
  <div class="stats"><div class="stat"><b>${S.wo.filter(isStrength).length}</b><span>Kraft</span></div><div class="stat"><b>${S.wo.filter(w => !isStrength(w)).length}</b><span>ruhig & mehr</span></div><div class="stat"><b>${Object.keys(S.ms).length}</b><span>Meilensteine</span></div></div>`;
  const sw = (L, cur, key) => `<div class="sw8">${L.map(([c, n]) => `<button aria-pressed="${c.toLowerCase() === (cur || '').toLowerCase()}" data-col="${key}|${c}" style="background:${c}" aria-label="${n}"></button>`).join('')}</div>`;
  $('#p-look').innerHTML = `<h2>Farben</h2><h3 style="margin-top:10px">Akzentfarbe</h3>${sw(ACCENTS, S.set.accent, 'accent')}
  <div class="row" style="margin-top:8px"><label for="cAcc" class="tiny">Eigene Farbe</label><input type="color" id="cAcc" value="${S.set.accent}" style="width:52px;height:36px;border:0;background:none"></div>
  <h3 style="margin-top:12px">Hintergrund</h3>${sw(BGS, S.set.bgc, 'bgc')}
  <div class="row" style="margin-top:8px"><label for="cBg" class="tiny">Eigene Farbe</label><input type="color" id="cBg" value="${S.set.bgc}" style="width:52px;height:36px;border:0;background:none"></div>
  <p class="tiny">Zu dunkle Hintergründe hellt die App automatisch auf, damit alles lesbar bleibt.</p>`;
  $('#cAcc').oninput = e => { S.set.accent = e.target.value; applyTheme(); save(); };
  $('#cBg').oninput = e => { S.set.bgc = e.target.value; applyTheme(); save(); };
  $('#cAcc').onchange = $('#cBg').onchange = () => renderAll();
  $('#p-ziele').innerHTML = `<h2>Ziele & Einstellungen</h2>
  <div class="fld"><label for="sName">Name</label><input id="sName" class="inp" value="${esc(S.set.name)}"></div>
  <h3>Trainingstage</h3><div class="chips" id="sTD">${WD.map((w, i) => `<button data-k="${i}" aria-pressed="${S.set.trainDays.includes(i)}">${w}</button>`).join('')}</div>
  <h3 style="margin-top:12px">Wie sehr soll die App dich fordern?</h3><div class="seg" id="sInt">${[['auto', 'Automatisch'], ['locker', 'Locker'], ['mittel', 'Mittel'], ['ehrgeizig', 'Ehrgeizig']].map(([k, l]) => `<button aria-pressed="${S.set.intensity === k}" data-v="${k}">${l}</button>`).join('')}</div>
  <p class="tiny">Automatisch: richtet sich nach Zyklus, Energie im Check-in und Prüfungszeit.</p>
  <div class="two"><div class="fld"><label for="sP">Eiweiß pro Tag (g)</label><input id="sP" type="text" inputmode="numeric" value="${S.set.protein}"></div><div class="fld"><label for="sWater">Wasser (Liter)</label><input id="sWater" type="text" inputmode="decimal" value="${nf(S.set.water / 1000, 1)}"></div></div>
  <div class="two"><div class="fld"><label for="sKR">Grundbedarf (kcal)</label><input id="sKR" type="text" inputmode="numeric" value="${S.set.kcalRest}"></div><div class="fld"><label for="sWD">Wiegetag</label><select id="sWD">${WDL.map((w, i) => `<option value="${i}">${w}</option>`).join('')}</select></div></div>
  <h3>Genuss-Anteil</h3><div class="seg" id="sGen">${[.1, .15, .2].map(g => `<button aria-pressed="${Math.abs(S.set.genuss - g) < .001}" data-v="${g}">${Math.round(g * 100)} %</button>`).join('')}</div>
  <label class="swrow" for="sKcal"><span>Kalorien anzeigen<br><span class="tiny" style="font-weight:600">Aus: nur Eiweiß im Blick</span></span><input type="checkbox" class="sw" role="switch" id="sKcal" ${S.set.showKcal ? 'checked' : ''}></label>
  <div class="fld"><label for="sSum">Sommer-Ziel (Datum)</label><input id="sSum" type="date" value="${summerDate()}"></div>
  <div class="two"><div class="fld"><label for="sCL">Zykluslänge (Tage)</label><input id="sCL" type="text" inputmode="numeric" value="${S.set.cycLen}"></div><div class="fld"><label for="sStart">Planstart</label><input id="sStart" type="date" value="${S.set.start}"></div></div>
  <button class="btn" id="sSave" style="margin-top:12px">Speichern</button>
  <button class="btn ghost" id="sIntro" style="margin-top:10px">Einführung noch einmal zeigen</button>`;
  $('#sWD').value = S.set.weighDay;
  const td = [...S.set.trainDays].map(String); bindChips('sTD', td);
  let inten = S.set.intensity, gen = S.set.genuss;
  $('#sInt').onclick = e => { const b = e.target.closest('button'); if (!b) return; inten = b.dataset.v; $$('#sInt button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
  $('#sGen').onclick = e => { const b = e.target.closest('button'); if (!b) return; gen = +b.dataset.v; $$('#sGen button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
  $('#sSave').onclick = () => {
    const n = (id, a, b, def) => { const v = num($(id).value); return isNaN(v) ? def : clamp(v, a, b); };
    S.set.name = $('#sName').value.trim() || P.name; S.set.trainDays = td.map(Number).sort(); if (!S.set.trainDays.length) S.set.trainDays = [...FIT.TRAIN_DAYS];
    S.set.intensity = inten; S.set.genuss = gen; S.set.protein = Math.round(n('#sP', 40, 250, S.set.protein)); S.set.kcalRest = Math.round(n('#sKR', 1200, 4000, S.set.kcalRest));
    { const w = num($('#sWater').value); if (w >= 1 && w <= 5) S.set.water = Math.round(w * 1000); }
    S.set.weighDay = +$('#sWD').value; S.set.showKcal = $('#sKcal').checked; S.set.cycLen = Math.round(n('#sCL', 21, 40, S.set.cycLen));
    if (/^\d{4}-\d{2}-\d{2}$/.test($('#sStart').value)) S.set.start = monday($('#sStart').value);
    if (/^\d{4}-\d{2}-\d{2}$/.test($('#sSum').value)) S.set.summer = $('#sSum').value;
    save(); renderAll(); toast('Gespeichert');
  };
  $('#sIntro').onclick = () => { location.hash = '#heute'; onboarding(0); };
  $('#p-zeiten').innerHTML = `<h2>Besondere Zeiten</h2><p class="mute">Prüfungsphasen: 2 Studio-Einheiten pro Woche reichen, alles etwas sanfter. Urlaub: kein Plan. Trag deine echten Daten ein.</p>
  <ul class="list">${S.set.periods.map((p, i) => `<li><span style="font-size:20px">${p.t === 'pruef' ? '📚' : '🏖️'}</span><div class="grow"><b style="font-size:14px">${esc(p.n)}</b><div class="tiny">${dShort(p.from)}${p.from.slice(0, 4)} – ${dShort(p.to)}${p.to.slice(0, 4)}</div></div><button class="x" data-delper="${i}" aria-label="Zeitraum löschen">×</button></li>`).join('') || '<li class="mute">Keine.</li>'}</ul>
  <div class="two" style="margin-top:10px"><select class="inp" id="perT" aria-label="Art"><option value="pruef">📚 Prüfungen</option><option value="urlaub">🏖️ Urlaub</option></select><input class="inp" id="perN" placeholder="Name" aria-label="Name"></div>
  <div class="two" style="margin-top:8px"><input class="inp" type="date" id="perF" aria-label="Von"><input class="inp" type="date" id="perTo" aria-label="Bis"></div>
  <button class="btn ghost" id="perAdd" style="margin-top:10px">Zeitraum hinzufügen</button>
  <p class="tiny" style="margin-top:10px">Im Oktober und November erinnert dich die App montags an Abwehrkräfte und die Krank-Pause.</p>`;
  $('#perAdd').onclick = () => { const f = $('#perF').value, t = $('#perTo').value, ty = $('#perT').value; if (!f || !t || t < f) return toast('Bitte Von und Bis wählen'); S.set.periods.push({ t: ty, n: $('#perN').value.trim() || (ty === 'pruef' ? 'Prüfungsphase' : 'Urlaub'), from: f, to: t }); S.set.periods.sort((a, b) => a.from < b.from ? -1 : 1); save(); renderAll(); toast('Gespeichert'); };
  const p = S.pause;
  $('#p-pause').innerHTML = `<h2>Krank & Pause</h2><p class="mute">Bist du krank oder angeschlagen, schalte die Pause ein. Dann zählt nichts gegen dich. Nach 5 oder mehr Pausentagen startet die nächste Einheit mit 90 % der Gewichte.</p>
  ${p && (!p.to || p.to >= d) ? `<div class="banner">Pause seit ${dLong(p.from)}. Gute Besserung 💛</div><button class="btn" id="pEnd">Wieder fit, Pause beenden</button>` : `<button class="btn ghost" id="pStart">Ich bin krank: Pause ab heute</button>${p ? `<p class="tiny">Letzte Pause: ${dShort(p.from)}–${dShort(p.to)}</p>` : ''}`}`;
  if ($('#pStart')) $('#pStart').onclick = () => { S.pause = { from: d, to: null }; save(); renderAll(); toast('Gute Besserung! Pause ist an.'); };
  if ($('#pEnd')) $('#pEnd').onclick = () => { const days = dayNum(d) - dayNum(S.pause.from); S.pause.to = addD(d, -1); if (S.pause.to < S.pause.from) S.pause = null; if (days >= 5) S.reduceNext = true; save(); renderAll(); toast(days >= 5 ? 'Willkommen zurück! Nächste Einheit mit 90 %.' : 'Willkommen zurück!'); };
  const fl = { ...FIT.FESTTAGE, ...S.fest };
  $('#p-fest').innerHTML = `<h2>Festtage</h2><p class="mute">An diesen Tagen wird genossen, sie zählen nicht ins Genuss-Budget. Trag eigene dazu, z. B. Geburtstage.</p>
  <ul class="list">${Object.entries(fl).sort().filter(([x]) => x >= addD(d, -7)).slice(0, 12).map(([x, n]) => `<li><span class="grow">${dLong(x)}<div class="tiny">${esc(n)}</div></span>${S.fest[x] ? `<button class="x" data-delfest="${x}" aria-label="Festtag löschen">×</button>` : ''}</li>`).join('') || '<li class="mute">Keine kommenden Festtage.</li>'}</ul>
  <div class="two" style="margin-top:10px"><input class="inp" type="date" id="festD" aria-label="Datum"><input class="inp" id="festN" placeholder="Anlass" aria-label="Anlass"></div>
  <button class="btn ghost" id="festAdd" style="margin-top:10px">Festtag hinzufügen</button>`;
  $('#festAdd').onclick = () => { const x = $('#festD').value, n = $('#festN').value.trim() || 'Festtag'; if (!x) return toast('Bitte ein Datum wählen'); S.fest[x] = n; save(); renderAll(); toast('Eingetragen'); };
  $('#p-bk').innerHTML = `<h2>Sicherung</h2><p class="mute">Deine Daten liegen nur auf diesem iPhone. Speichere alle 1–2 Wochen eine Sicherung, z. B. in iCloud Drive. Löschst du die App vom Home-Bildschirm, ist sonst alles weg.</p>
  <p class="mute">${S.bk ? `Letzte Sicherung: ${dLong(ymd(new Date(S.bk)))}` : 'Noch keine Sicherung gespeichert.'}</p>
  <label class="swrow" for="bkPh"><span>Fotos mitsichern<br><span class="tiny" style="font-weight:600">Datei wird deutlich größer</span></span><input type="checkbox" class="sw" role="switch" id="bkPh" ${S.set.photoBk ? 'checked' : ''}></label>
  <div class="two" style="margin-top:12px"><button class="btn" id="bkSave">Sicherung speichern</button><label class="btn ghost">Sicherung laden<input type="file" id="bkFile" accept=".json,.txt,application/json" class="hide"></label></div>
  <button class="btn ghost" id="bkCopy" style="margin-top:10px">Als Text kopieren</button>
  <div class="fld"><label for="bkText">Oder Sicherungstext einfügen</label><textarea class="inp" id="bkText" rows="3"></textarea><button class="btn ghost" id="bkPaste">Eingefügten Text laden</button></div>`;
  $('#bkPh').onchange = e => { S.set.photoBk = e.target.checked; save(); };
  $('#bkSave').onclick = backupSave;
  $('#bkFile').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(restore); e.target.value = ''; };
  $('#bkCopy').onclick = async () => { const txt = await backupText(); try { await navigator.clipboard.writeText(txt); S.bk = Date.now(); save(); renderProfil(); toast('Kopiert. In Notizen einfügen und sichern.'); } catch (e) { $('#bkText').value = txt; toast('Text unten markieren und kopieren'); } };
  $('#bkPaste').onclick = () => restore($('#bkText').value.trim());
  $('#p-info').innerHTML = `<h2>So rechnet die App</h2><div class="mute">
  <p><b>Kalorien:</b> Grundumsatz nach Mifflin-St-Jeor ≈ 1.270 kcal, mit Uni und Arbeit ≈ ${kc(S.set.kcalRest)} kcal an Tagen ohne Training. Studio ca. 5 kcal pro Minute (150–350 kcal), ruhige Einheiten ca. ${S.set.bonus.calm} kcal/Min., Tanzen ${S.set.bonus.dance}, Spaziergang ${S.set.bonus.walk}. Trainings-Kalorien zählen erst, wenn das Training gespeichert ist, vorher siehst du sie als Vorschau. Kein Defizit: Ziel ist Straffen bei gleichem Gewicht. „Rund um dein Ziel“ heißt ±15 %. Alle Werte sind Schätzungen.</p>
  <p><b>Wasser:</b> ${nf(S.set.water / 1000, 1)} l, an Tagen mit Studio oder mindestens 30 Minuten Bewegung +0,5 l, sobald das Training gespeichert ist.</p>
  <p><b>Darm-Plus & Baukasten:</b> Ballaststoffe, Bunt (3 Sorten) und Fermentiert erkennt die App aus deinen Einträgen und Rezept-Zutaten. Der Baukasten hat über 500 Zutaten, alle laktosefrei (gereifter Hartkäse wie Parmesan ist praktisch laktosefrei) und ohne Zitrus.</p>
  <p><b>Eiweiß:</b> ${S.set.protein} g ≈ 1,6 g pro kg Körpergewicht. Der wichtigste Hebel für Muskeln.</p>
  <p><b>Genuss:</b> ${Math.round(S.set.genuss * 100)} % der Wochenkalorien. Kein Verbot, keine Warnung.</p>
  <p><b>Training (Sommer-Programm):</b> 3 Einheiten im Wechsel: Po-Kraft, Oberkörper & Haltung (mit Po-Pump), Po-Volumen & Beine. 4 Blöcke bis zum Sommer-Ziel: Fundament (W1–6), Kraft (W7–14), Formen (W15–23), Feinschliff (W24–28), danach Halten. Ziel pro Woche ca. 14–24 Po-Sätze und 10–18 Sätze Oberkörper/Rumpf. Schaffst du in allen Sätzen das obere Ende, steigt das Gewicht. Beim Blockwechsel passt die App Gewichte an. Steht eine Übung 3 Einheiten, gibt es einen Plateau-Hinweis. Keine Adduktoren-Maschine, kein breiter Stand, keine weiten Ausfallschritte, kein Springen, um die Leiste zu schonen. Beim Drücken ausatmen.</p>
  <p><b>Intensität automatisch:</b> Aufbauphase und Energie-Hoch: Rekorde erlaubt. Zweite Hälfte: Gewichte halten. Sensible und ruhige Tage, wenig Energie oder Prüfungszeit: leichte Variante (ein Satz weniger, keine Steigerung) oder eine ruhige Einheit.</p>
  <p><b>Zyklus mit Hormonspirale:</b> Ohne Blutung lässt sich der Zyklus nicht sicher bestimmen. Die App kombiniert markierte Neustarts, Schmierblutungen, Temperatur (3 Tage über den 6 davor), klaren Schleim, Mittelschmerz und deine sensiblen Tage aus den Check-ins. Die Länge lernt sie aus deinen Markierungen, die sensiblen Tage aus den Tagen vor einem Neustart. Wie sicher die Schätzung ist, zeigen die drei Punkte. Keine Verhütungs-App, keine Diagnose. Bei Beschwerden: Frauenärztin.</p>
  <p><b>Schlaf & Schritte:</b> Eine Web-App kann Apple Health nicht auslesen. Darum trägst du beides kurz im Check-in ein.</p>
  <p><b>Tagebuch & Stimmung:</b> Ersetzt keine Therapie. Sind viele Tage hintereinander schwer, zeigt die App Hilfsangebote.</p>
  <p class="tiny">App-Version ${VERSION}.</p></div>`;
}

/* ---------- Sicherung ---------- */
async function backupText() {
  const o = { app: 'fitness-sarah', v: 1, at: new Date().toISOString(), S: { ...S, cur: null } };
  if (S.set.photoBk && S.photos.length) { o.photos = {}; for (const p of S.photos) { try { const v = await IDB.get(p.id); if (v) o.photos[p.id] = v; } catch (e) { } } }
  return JSON.stringify(o);
}
async function backupSave() {
  const txt = await backupText(), name = `sarah-sicherung-${today()}.json`;
  S.bk = Date.now(); save();
  try { const file = new File([txt], name, { type: 'application/json' }); if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Sicherung' }); renderProfil(); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = name; document.body.append(a); a.click(); a.remove();
  renderProfil(); toast('Sicherung gespeichert');
}
async function restore(txt) {
  let o; try { o = JSON.parse(txt); if (!o || o.app !== 'fitness-sarah' || !o.S || typeof o.S !== 'object') throw 0; } catch (e) { return toast('Das ist keine gültige Sicherung'); }
  if (!confirm('Sicherung laden? Der aktuelle Stand auf diesem Gerät wird ersetzt.')) return;
  load(o.S); migratePlan();
  if (o.photos) for (const [k, v] of Object.entries(o.photos)) { try { await IDB.put(k, v); } catch (e) { } }
  save(); applyTheme(); renderAll(); toast('Sicherung geladen');
}

/* ---------- Sheet & Toast ---------- */
function openSheet(h) {
  clearInterval(brT);
  $('#sheetHost').innerHTML = `<div class="scrim" id="scrim"></div><div class="sheet" role="dialog" aria-modal="true"><div class="shead"><span class="grab" aria-hidden="true"></span><button class="sx" id="sheetXt" aria-label="Schließen"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>${h}<button class="btn ghost" id="sheetX" style="margin-top:14px">Schließen</button></div>`;
  $('#scrim').onclick = $('#sheetX').onclick = $('#sheetXt').onclick = closeSheet;
  sheetSwipe($('#sheetHost .sheet'));
}
/* Nach unten wischen schließt: am Griff immer, im Inhalt nur, wenn ganz oben gescrollt */
function sheetSwipe(sh) {
  let y0 = null, dy = 0, fromHead = false;
  sh.addEventListener('touchstart', e => {
    if (sh.dataset.lock || e.touches.length !== 1 || e.target.closest('input,textarea,select')) return;
    fromHead = !!e.target.closest('.shead');
    if (!fromHead && sh.scrollTop > 0) return;
    y0 = e.touches[0].clientY; dy = 0; sh.style.transition = 'none';
  }, { passive: true });
  sh.addEventListener('touchmove', e => {
    if (y0 == null) return;
    dy = e.touches[0].clientY - y0;
    if (dy <= 0 || (!fromHead && sh.scrollTop > 0)) { if (dy < 0) { y0 = null; sh.style.transform = ''; } return; }
    if (e.cancelable) e.preventDefault();
    sh.style.transform = `translateY(${dy}px)`;
  }, { passive: false });
  const end = () => {
    if (y0 == null) return; y0 = null; sh.style.transition = 'transform .2s ease';
    if (dy > 90) { sh.style.transform = 'translateY(100%)'; setTimeout(closeSheet, 180); } else sh.style.transform = '';
  };
  sh.addEventListener('touchend', end); sh.addEventListener('touchcancel', end);
}
function closeSheet() { $('#sheetHost').innerHTML = ''; clearInterval(brT); clearInterval(wvT); }
let toastT = 0;
function toast(t, undo) {
  $$('.toast').forEach(x => x.remove()); clearTimeout(toastT);
  const el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); el.innerHTML = `<span>${esc(t)}</span>${undo ? '<button>Rückgängig</button>' : ''}`;
  if (undo) el.querySelector('button').onclick = () => { undo(); el.remove(); };
  document.body.append(el); toastT = setTimeout(() => el.remove(), undo ? 4000 : 2400);
}

/* ---------- Einführung ---------- */
const ONB = [
  ['💛', 'Hallo Sarah!', 'Diese App ist nur für dich gebaut: straffer werden, gesünder essen ohne Diät, ein starker Rücken und eine Routine, die bleibt. Ohne Zeitdruck, ohne rote Warnungen, ohne Serien, die reißen.'],
  ['☀️', 'Jeden Morgen ein kurzer Check-in', 'Schlaf, Energie, Stimmung, Körper. Daraus passt die App deinen Tag an: an starken Tagen ein starkes Training, an sensiblen Tagen die leichte Variante oder Yoga.'],
  ['🍑', 'Dein Sommer-Programm', 'Drei Einheiten im Wechsel: Po-Kraft, Oberkörper & Haltung, Po-Volumen & Beine. In 4 Blöcken bis zum Sommer. Mit Animation, Anleitung, Pausentimer und automatischer Steigerung. Die Leiste wird geschont.'],
  ['🥡', 'Essen, das in deinen Alltag passt', 'Sonntag warm vorkochen für Di/Mi, Mittwoch kalt und Overnight Oats für Do/Fr. Laktosefrei, ohne Zitrus, mit Einkaufsliste. Mahlzeiten einfach antippen.'],
  ['🌸', 'Zyklus, Gefühle & Ruhe', 'Unter „Balance“: dein geschätzter Zyklus trotz Spirale, Tipps für Training, Essen und Miteinander, dein Gefühle-Tagebuch, Atemübungen und kleine Alltagsübungen.']
];
function onboarding(i = 0) {
  const [ico, t, p] = ONB[i];
  openSheet(`<div style="text-align:center"><div class="bigico">${ico}</div><div class="tiny" style="margin-top:12px">${i + 1} von ${ONB.length}</div><h2 style="margin-top:4px">${t}</h2><p>${p}</p><button class="btn" id="onbN" style="margin-top:16px">${i < ONB.length - 1 ? 'Weiter' : 'Los geht\'s'}</button></div>`);
  $('#sheetX').classList.add('hide'); $('#sheetXt').classList.add('hide'); $('#scrim').onclick = null; $('#sheetHost .sheet').dataset.lock = 1;
  $('#onbN').onclick = () => { if (i < ONB.length - 1) onboarding(i + 1); else { S.onb = 1; save(); closeSheet(); } };
}

/* ---------- Routing & Events ---------- */
const VIEWS = ['heute', 'training', 'essen', 'balance', 'verlauf', 'profil'];
function go() {
  const h = location.hash.slice(1); route = VIEWS.includes(h) ? h : 'heute';
  for (const v of VIEWS) $('#v-' + v).classList.toggle('hide', v !== route);
  $$('nav a').forEach(a => a.getAttribute('href') === '#' + route ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $('#menuBtn').innerHTML = route === 'profil' ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>';
  $('#menuBtn').setAttribute('aria-label', route === 'profil' ? 'Zurück' : 'Profil öffnen');
  window.scrollTo(0, 0); renderAll();
}
function safe(fn, host) { try { fn(); } catch (e) { console.error(e); const h = host && $(host); if (h) h.innerHTML = `<p class="mute">Dieser Bereich konnte nicht geladen werden. Bitte App neu öffnen.</p>`; } }
let pillT = 0;
function renderPill() {
  const el = $('#curPill'), c = S.cur, show = !!c && $('#player').classList.contains('hide');
  el.classList.toggle('hide', !show); document.body.classList.toggle('haspill', show);
  clearInterval(pillT); if (!show) return;
  const upd = () => { if (!S.cur) return; const m = Math.max(0, Math.floor((Date.now() - S.cur.start) / 1000)), done = S.cur.ex.reduce((a, e) => a + e.sets.filter(x => x.ok).length, 0), all = S.cur.ex.reduce((a, e) => a + e.sets.length, 0);
    el.innerHTML = `<i class="dot" aria-hidden="true"></i><div class="tx">Training läuft · ${Math.floor(m / 60)}:${pad2(m % 60)}<span>${done}/${all} Sätze · ${esc(S.cur.name)}</span></div><span class="go">Fortsetzen</span>`; };
  upd(); pillT = setInterval(upd, 1000);
}
function renderAll() {
  safe(applyTabs);
  safe(renderPill);
  safe(setHeader);
  if (route === 'heute') safe(renderHeute, '#steps');
  if (route === 'training') safe(renderTraining, '#sessList');
  if (route === 'essen') safe(renderEssen, '#fGrid');
  if (route === 'balance') safe(renderBalance, '#cycCard');
  if (route === 'verlauf') safe(renderVerlauf, '#overview');
  if (route === 'profil') safe(renderProfil, '#pTop');
}
window.addEventListener('hashchange', go);
$('#menuBtn').onclick = () => { location.hash = route === 'profil' ? '#heute' : '#profil'; };
const SEL = ['tab', 'altday', 'start', 'resume', 'skip', 'other', 'go', 'dayclose', 'dayopen', 'water', 'techsheet', 'gapadd', 'planpick', 'planweek', 'shop', 'prepdone', 'revok', 'editex', 'addex', 'delwo', 'food', 'fedit', 'cat', 'reccat', 'quickfood', 'exsel', 'delwt', 'delfest', 'delper', 'delph', 'jump', 'rest', 'checkin', 'journal', 'breath', 'relax', 'calm', 'alltag', 'actx', 'cycnow', 'cycset', 'meas', 'col', 'wave', 'calday', 'calnav', 'cycfirst', 'cycstart', 'cycno', 'cycshare', 'newplanok'].map(k => `[data-${k}]`).join(',');
document.addEventListener('click', e => {
  if (e.target.closest('#player')) return;
  const t = e.target.closest(SEL); if (!t) return;
  const ds = t.dataset, d = today();
  if (ds.jump != null) { e.preventDefault(); const x = document.querySelector(t.getAttribute('href')); x && x.scrollIntoView({ behavior: 'smooth' }); return; }
  if (ds.rest != null) { if (!rest) return; const v = +ds.rest; if (v) { rest.end = Math.max(rest.end, Date.now()) + v * 1000; rest.beeped = rest.end <= Date.now(); } else stopRest(); tickRest(); return; }
  if (ds.tab) return setTab('trTabs', ds.tab);
  if (ds.altday) { e.preventDefault(); const r = dayRec(d); r.alt = r.alt || {}; if (r.alt[ds.altday]) delete r.alt[ds.altday]; else r.alt[ds.altday] = 1; save(); renderAll(); return toast(r.alt[ds.altday] ? 'Heute mit Alternative: ' + ALT[ds.altday].n : 'Heute wieder das Original'); }
  if (ds.start) return startSession(ds.start, ds.soft === '1');
  if (ds.resume != null) return openPlayer();
  if (ds.skip != null) { dayRec(d).skip = 1; save(); toast('Kein Problem. Die Einheit rutscht weiter.'); return renderAll(); }
  if (ds.other != null) return otherSheet();
  if (ds.go) { closeSheet(); location.hash = '#' + ds.go; return; }
  if (ds.checkin != null) return checkinSheet();
  if (ds.journal != null) return journalSheet();
  if (ds.breath) return breathSheet(ds.breath);
  if (ds.relax) return relaxSheet(ds.relax);
  if (ds.calm) { closeSheet(); return startCalm(ds.calm); }
  if (ds.alltag != null) { S.alltag[d] = (S.alltag[d] || 0) + 1; save(); checkMs(); toast('Stark! Jede kleine Bewegung zählt.'); return renderAll(); }
  if (ds.actx) { alltagSel = ds.actx; return renderAlltagCard(); }
  if (ds.cycnow != null) { setCycStart(d); renderAll(); return toast('Neuer Zyklus ab heute 🌸'); }
  if (ds.cycset != null) { const ci = cycInfo(d); openSheet(`<h2>Zyklusbeginn ändern</h2><p class="mute">Welcher Tag war Tag 1?</p><input class="inp" type="date" id="cyD2" value="${starts().filter(x => x <= d).pop() || d}" max="${d}"><button class="btn" id="cyOk" style="margin-top:12px">Speichern</button>${S.set.cycStarts.length > 1 ? `<p class="tiny" style="margin-top:10px">Bisher markiert: ${S.set.cycStarts.map(dShort).join(', ')}</p>` : ''}`); $('#cyOk').onclick = () => { const v = $('#cyD2').value; if (!v || v > d) return toast('Bitte ein Datum bis heute'); const real = starts().filter(x => x <= d).pop(); if (real) S.set.cycStarts = S.set.cycStarts.filter(x => x !== real); setCycStart(v); closeSheet(); renderAll(); toast('Gespeichert'); }; return; }
  if (ds.meas != null) return measSheet();
  if (ds.wave != null) return waveStart(ds.wave || null);
  if (ds.calday) return cycDaySheet(ds.calday);
  if (ds.calnav) { const m0 = calM || d.slice(0, 7) + '-01', y = +m0.slice(0, 4), mo = +m0.slice(5, 7) - 1 + +ds.calnav, dt0 = new Date(Date.UTC(y, mo, 1)); calM = dt0.getUTCFullYear() + '-' + pad2(dt0.getUTCMonth() + 1) + '-01'; return renderCycCal(); }
  if (ds.cycfirst) { if (ds.cycfirst === 'now') { setCycStart(d); renderAll(); return toast('Zyklus eingerichtet 🌸'); } $('#cycFirstRow').classList.remove('hide'); $('#cycD').value = addD(d, ds.cycfirst === 'pms' ? -3 : -7); $('#cycD').focus(); return; }
  if (ds.cycstart) { setCycStart(ds.cycstart); renderAll(); return toast('Neuer Zyklus ab ' + dShort(ds.cycstart) + ' 🌸'); }
  if (ds.cycno != null) { dayRec(d).cycno = 1; save(); return renderAll(); }
  if (ds.cycshare != null) return cycShare(d);
  if (ds.newplanok != null) { delete S.newPlan; save(); return renderAll(); }
  if (ds.col) { const [k, c] = ds.col.split('|'); S.set[k] = c; applyTheme(); save(); return renderAll(); }
  if (ds.water) { const was = S.water[d] || 0, g = waterGoal(d); S.water[d] = Math.max(0, was + +ds.water); save(); renderAll(); if (was < g && S.water[d] >= g) { toast('💧 Wasserziel erreicht'); checkMs(); } return; }
  if (ds.dayclose != null) { const x = ds.d || d, ev = dayEval(x); dayRec(x).closed = 1; save(); renderAll(); toast(ev.ok ? 'Rund um dein Ziel 💛' : 'Tag abgeschlossen'); return; }
  if (ds.dayopen != null) { const x = ds.d || d; if (S.day[x]) delete S.day[x].closed; save(); return renderAll(); }
  if (ds.prepdone != null) { dayRec(d).prep = 1; save(); toast('Meal Prep erledigt 🥡 Dein zukünftiges Ich dankt dir.'); return renderAll(); }
  if (ds.gapadd) { ds.gapadd.split(',').forEach(id => { const f = foodById(id); if (f) addFood(d, f); }); renderAll(); toast('Eingetragen'); return; }
  if (ds.planpick != null) return planPickSheet();
  if (ds.planweek != null) { e.preventDefault(); S.set.planThis = !S.set.planThis; save(); return renderAll(); }
  if (ds.shop != null) return shopSheet();
  if (ds.techsheet) { e.preventDefault(); const [k, id] = ds.techsheet.split('|'); return techSheet(k, id); }
  if (ds.revok) { S.rev[ds.revok] = 1; save(); return renderAll(); }
  if (ds.editex) { const [k, id] = ds.editex.split('|'); return editExSheet(k, id); }
  if (ds.addex) return editExSheet(ds.addex, null);
  if (ds.delwo) { const w = S.wo[+ds.delwo]; if (w && confirm(`„${woTitle(w)}“ vom ${dShort(w.date)} löschen?`)) { S.wo.splice(+ds.delwo, 1); save(); renderAll(); } return; }
  if (ds.food) {
    const f = foodById(ds.food); if (!f) return; if (fToday) fDate = today(); const x = route === 'essen' ? fDate : d; addFood(x, f);
    let keepOpen = false;
    if (t.closest('#addSheet')) { if ((t.closest('#sdBox') || f.c === 'bl') && AD.added) { AD.added.done.add(f.id); keepOpen = true; } else if (f.sd && f.sd.length) { AD.added = { id: f.id, n: f.n, sd: f.sd, done: new Set() }; keepOpen = true; } else closeSheet(); }
    renderAll(); if (keepOpen) renderAdd();
    toast(`${f.n} eingetragen`, () => { const L = dayFood(x); L.pop(); S.fav[f.id] = Math.max(0, (S.fav[f.id] || 1) - 1); if (f.water) S.water[x] = Math.max(0, (S.water[x] || 0) - f.water); save(); renderAll(); if (AD.added && $('#addSheet')) { if (AD.added.id === f.id) AD.added = null; else AD.added.done.delete(f.id); renderAdd(); } });
    if (f.g && dayFood(x).filter(y => !y.g).length === 0 && x === d) setTimeout(() => toast('Tipp: Süßes schmeckt nach einer Mahlzeit genauso gut und hält länger zufrieden.'), 2600);
    return;
  }
  if (ds.quickfood) { addFood(d, foodById(ds.quickfood)); closeSheet(); renderAll(); toast('Eingetragen'); return; }
  if (ds.fedit) return foodEditSheet(+ds.fedit);
  if (ds.cat) { fCat = ds.cat; if ($('#addSheet')) { AD.mode = 'dish'; if ($('#fSearch')) $('#fSearch').value = ''; return renderAdd(true); } return renderEssen(); }
  if (ds.reccat) { recCat = ds.reccat; return renderEssen(); }
  if (ds.exsel) { exSel = ds.exsel; return renderVerlauf(); }
  if (ds.delwt) { if (confirm(`Messung vom ${dShort(ds.delwt)} löschen?`)) { delete S.wt[ds.delwt]; save(); renderAll(); } return; }
  if (ds.delfest) { delete S.fest[ds.delfest]; save(); return renderAll(); }
  if (ds.delper) { const p = S.set.periods[+ds.delper]; if (p && confirm(`„${p.n}“ löschen?`)) { S.set.periods.splice(+ds.delper, 1); save(); renderAll(); } return; }
  if (ds.delph) { if (!confirm('Foto löschen?')) return; S.photos = S.photos.filter(p => p.id !== ds.delph); IDB.del(ds.delph).catch(() => { }); save(); return renderAll(); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.shopx) { const x = S.shopX[+t.dataset.shopx]; if (x) { x.d = t.checked ? 1 : 0; save(); t.nextElementSibling.style.cssText = t.checked ? 'text-decoration:line-through;color:var(--mute)' : ''; renderAll(); } return; }
  if (t.dataset.shopk) { const m = planWeek(); (S.shop[m] = S.shop[m] || {})[t.dataset.shopk] = t.checked ? 1 : 0; save(); t.nextElementSibling.style.cssText = t.checked ? 'text-decoration:line-through;color:var(--mute)' : ''; renderAll(); return; }
});
$('#player').addEventListener('click', e => { if (S.cur) playerClick(e); });
$('#player').addEventListener('change', playerInput);
$('#editEx').onclick = () => { editMode = !editMode; renderTraining(); };
$('#fPrev').onclick = () => { fDate = addD(fDate, -1); fToday = false; renderEssen(); };
$('#fNext').onclick = () => { if (fDate < today()) { fDate = addD(fDate, 1); fToday = fDate === today(); renderEssen(); } };
$('#fAddGo').onclick = () => addSheet('dish');
for (const id of Object.keys(TABS)) $('#' + id).onclick = e => { const x = e.target.closest('button'); if (x) setTab(id, x.dataset[TABS[id][0]]); };
$('#fWkSeg').onclick = e => { const b = e.target.closest('[data-fw]'); if (!b) return; fWk = b.dataset.fw; renderEssen(); };
$('#shopTop').onclick = shopSheet;
let lastDay = today();
document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (fDate > today() || (fDate === lastDay && lastDay !== today())) { fDate = today(); fToday = true; } lastDay = today(); renderAll(); if (rest) tickRest(); } });

/* ---------- Start ---------- */
go();
if (!S.onb) onboarding(0);
if (S.cur && S.cur.date !== today()) toast('Ein Training vom ' + dShort(S.cur.date) + ' ist noch offen');
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { }
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').then(reg => {
    const ask = w => { if (!w) return; const b = document.createElement('div'); b.className = 'banner'; b.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(' + (S.cur ? 150 : 96) + 'px + env(safe-area-inset-bottom));z-index:55;box-shadow:var(--shadow-l);background:var(--card);border:2px solid var(--acc)'; b.innerHTML = '<b>Neue Version verfügbar.</b> Deine Daten bleiben erhalten. <button class="btn" style="margin-top:10px">Jetzt aktualisieren</button>'; document.body.append(b); b.querySelector('button').onclick = () => w.postMessage('skip'); };
    if (reg.waiting && navigator.serviceWorker.controller) ask(reg.waiting);
    reg.addEventListener('updatefound', () => { const w = reg.installing; w && w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) ask(w); }); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => { }); });
  }).catch(() => { });
  let reloaded = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (reloaded) return; reloaded = true; location.reload(); });
}
setInterval(() => { if (today() !== lastDay) { const was = lastDay; lastDay = today(); if (fDate === was) { fDate = today(); fToday = true; } renderAll(); } }, 60000);
window.__fitBooted = true;
window.__fit = { get S() { return S; }, findEx, foodById, altOn, ALT, blockOf, effEx, activeEx, weekSets, planFor, mode, cycInfo, cycStats, cycSuggest, cycForecast, ovIn, weekFood, dayEval, shopList, renderAll, phaseOf, kcalInfo, waterGoal };
})();
