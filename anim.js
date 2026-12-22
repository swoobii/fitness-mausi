/* Technik-Animationen: gezeichnete Trainerin (Körperform, Sport-BH, Leggings, Pferdeschwanz), Schatten, Geräte
   und leuchtende Muskeln, die gerade arbeiten. Aus Gelenkwinkeln berechnet.
   Winkel absolut in Grad: 0 = nach oben, 90 = nach rechts (Blickrichtung), 180 = nach unten, -90 = nach links.
   Jede Bewegung hat zwei Stellungen (A = Start, B = Endpunkt); die Figur pendelt mit Tempo 1 s hin, 2 s zurück. */
(() => {
'use strict';
const L = { torso: 34, neck: 4, head: 7, ua: 17, fa: 16, th: 22, sh: 21, foot: 7 };
const rad = a => a * Math.PI / 180;
const step = (p, a, len) => [p[0] + Math.sin(rad(a)) * len, p[1] - Math.cos(rad(a)) * len];

function side(P) {
  const hip = P.hip || [80, 70];
  const sh = step(hip, P.t, L.torso);
  const head = step(sh, P.t + (P.h || 0), L.neck + L.head);
  const arm = a => { const el = step(sh, a[0], L.ua); return [el, step(el, a[1], L.fa)]; };
  const leg = l => { const kn = step(hip, l[0], L.th); const an = step(kn, l[1], L.sh); return [kn, an, step(an, l[2] ?? 90, L.foot)]; };
  const [el, ha] = arm(P.a), [el2, ha2] = arm(P.a2 || P.a);
  const [kn, an, ft] = leg(P.l), [kn2, an2, ft2] = leg(P.l2 || P.l);
  let pts = { hip, sh, head, el, ha, el2, ha2, kn, an, ft, kn2, an2, ft2 };
  if (P.anchor) {
    const [k, x, y] = P.anchor, dx = x - pts[k][0], dy = y - pts[k][1];
    for (const n in pts) pts[n] = [pts[n][0] + dx, pts[n][1] + dy];
  }
  return pts;
}
function front(P) {
  const cx = P.cx || 80, top = P.top || 40, w = 13;
  const shL = [cx - w, top], shR = [cx + w, top];
  const arm = (s, dir) => { const a = P.arm[0] * dir, el = step(s, 180 - a, L.ua); return [el, step(el, 180 - (P.arm[0] + P.arm[1]) * dir, L.fa)]; };
  const [elL, haL] = arm(shL, -1), [elR, haR] = arm(shR, 1);
  const hip = [cx, top + L.torso], sp = P.sp || 0, lift = P.lift || 0;
  return { front: 1, shL, shR, elL, haL, elR, haR, hip, head: [cx, top - L.neck - L.head], knL: [cx - 7 - sp * .5, hip[1] + L.th - lift * .3], ftL: [cx - 8 - sp, hip[1] + L.th + L.sh - lift * .6], knR: [cx + 7 + sp * .5, hip[1] + L.th - lift * .3], ftR: [cx + 8 + sp, hip[1] + L.th + L.sh - lift * .6] };
}
const lerp = (a, b, t) => a + (b - a) * t;
const lerpP = (A, B, t) => { const o = {}; for (const k in A) o[k] = typeof A[k] === 'number' ? lerp(A[k], B[k] ?? A[k], t) : Array.isArray(A[k]) ? A[k].map((v, i) => typeof v === 'number' ? lerp(v, (B[k] || A[k])[i], t) : v) : A[k]; return o; };

/* ---------- Zeichnen: Trainerin mit Körperform, Kleidung, Schatten, Geräten und arbeitenden Muskeln ---------- */
const f1 = v => (Math.round(v * 10) / 10).toString();
const P2 = p => f1(p[0]) + ',' + f1(p[1]);
const ln = (p, q, w = 4, o = 1, c = '') => `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke-width="${w}"${o < 1 ? ` opacity="${o}"` : ''}${c ? ` class="${c}"` : ''}/>`;
const lerp2 = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const add = (p, v, k) => [p[0] + v[0] * k, p[1] + v[1] * k];
const unit = (p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
/* Glied als Kapsel mit zwei Radien (verjüngt), Füllung per Klasse */
function cap(p, q, r1, r2, cls) {
  const u = unit(p, q), n = [-u[1], u[0]];
  const a = add(p, n, r1), b = add(q, n, r2), c = add(q, n, -r2), d = add(p, n, -r1);
  return `<path class="${cls}" d="M${P2(a)} L${P2(b)} A${f1(r2)} ${f1(r2)} 0 0 0 ${P2(c)} L${P2(d)} A${f1(r1)} ${f1(r1)} 0 0 0 ${P2(a)} Z"/>`;
}
/* weiche Kontur durch Punkte (geschlossen) */
function smooth(pts, cls) {
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M${P2(m(pts[pts.length - 1], pts[0]))}`;
  for (let i = 0; i < pts.length; i++) d += ` Q${P2(pts[i])} ${P2(m(pts[i], pts[(i + 1) % pts.length]))}`;
  return `<path class="${cls}" d="${d} Z"/>`;
}
/* Muskeln, die gerade arbeiten (leuchten bei der Anspannung) */
const MUS = {
  hipthrust: ['po', 'ham'], bridge: ['po', 'ham'], kickback: ['po'], abduct: ['glmed'], hyper: ['po', 'back'], rdl: ['po', 'ham'], swing: ['po', 'ham'],
  squat: ['quad', 'po'], hack: ['quad', 'po'], airsquat: ['quad', 'po'], lunge: ['quad', 'po'], split: ['quad', 'po'], stepup: ['po', 'quad'], legpress: ['quad', 'po'], wallsit: ['quad'],
  squatjump: ['quad', 'po'], thruster: ['quad', 'shoulder'], legcurl: ['ham'], legext: ['quad'], calf: ['calf'],
  bench: ['chest', 'tri'], floorpress: ['chest', 'tri'], incline: ['chest', 'shoulder'], chestpress: ['chest', 'tri'], pushup: ['chest', 'tri', 'core'], dips: ['tri', 'chest'], benchdip: ['tri'], cross: ['chest'],
  ohp: ['shoulder', 'tri'], lateral: ['shoulder'], facepull: ['shoulder', 'back'], pushdown: ['tri'], ohtri: ['tri'], curl: ['bi'],
  latpull: ['back', 'bi'], pullup: ['back', 'bi'], hang: ['back'], row: ['back', 'bi'], kbrow: ['back', 'bi'], ringrow: ['back', 'bi'],
  crunch: ['core'], floorcrunch: ['core'], legraise: ['core'], hanglegraise: ['core'], plank: ['core', 'shoulder'], deadbug: ['core'], birddog: ['core', 'po', 'back'], pallof: ['core'],
  catcow: ['back'], climber: ['core', 'shoulder'], burpee: ['quad', 'chest'], jack: ['calf', 'shoulder']
};
const MUS_N = { po: 'Po', glmed: 'seitlicher Po', ham: 'Rückseite Oberschenkel', quad: 'Vorderseite Oberschenkel', calf: 'Waden', back: 'Rücken', chest: 'Brust', shoulder: 'Schultern', bi: 'Bizeps', tri: 'Trizeps', core: 'Rumpf' };
const glow = (x, y, rx, ry, rot, a) => `<ellipse class="mus" cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" transform="rotate(${f1(rot)} ${f1(x)} ${f1(y)})" opacity="${a.toFixed(2)}"/>`;
const ang = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI;

/* Seitenansicht: Rumpf als Profil (Brust vorn, Po hinten), Kleidung in Abschnitten */
function torsoSide(hip, sh, dir) {
  const u = unit(hip, sh), len = Math.hypot(sh[0] - hip[0], sh[1] - hip[1]), fr = [-u[1] * dir, u[0] * dir];
  // fr = Richtung „vorn“ (Blickrichtung) senkrecht zur Wirbelsäule
  const at = (k, off) => add(add(hip, u, len * k), fr, off);
  const prof = [[-.04, 5.8, 8.4], [.1, 6.4, 11], [.24, 5.4, 8], [.42, 4.9, 6.1], [.6, 7, 6.4], [.74, 8.2, 6.8], [.9, 6.8, 7], [1.02, 4.8, 5.6]];
  const side = (a, b) => { const f = prof.filter(x => x[0] >= a - .001 && x[0] <= b + .001); return [...f.map(x => at(x[0], x[1])), ...f.reverse().map(x => at(x[0], -x[2]))]; };
  return {
    skin: smooth(side(-.04, 1.02), 'fkf'),
    pants: smooth(side(-.04, .3), 'fpf'),
    top: smooth(side(.5, 1.02), 'fsf'),
    po: at(.1, -7.5), chest: at(.7, 5), back: at(.62, -4.5), core: at(.4, 3.4), u, fr
  };
}
function legSide(hip, kn, an, ft, far) {
  const c = far ? ' far' : '', mid = lerp2(kn, an, .3);
  let s = cap(hip, kn, 6.6, 4.6, 'fpf' + c) + cap(kn, mid, 4.5, 4.3, 'fpf' + c) + cap(mid, an, 4.2, 2.7, 'fkf' + c);
  if (ft) { const u = unit(an, ft), n = [-u[1], u[0]], toe = add(ft, u, 1.5), heel = add(an, u, -2.6); s += `<path class="fo${c}" d="M${P2(add(heel, n, -2.4))} Q${P2(add(heel, n, 2.8))} ${P2(add(an, n, 3))} L${P2(add(toe, n, 1.6))} Q${P2(add(toe, u, 1.8))} ${P2(add(toe, n, -1.8))} Z"/><path class="sole${c}" d="M${P2(add(heel, n, 2.6))} L${P2(add(toe, n, 1.9))}" stroke-width="1.6"/>`; }
  return s;
}
function armSide(sh, el, ha, far) {
  const c = far ? ' far' : '';
  return cap(sh, el, 3.7, 3, 'fkf' + c) + cap(el, ha, 2.9, 2.1, 'fkf' + c) + `<circle cx="${f1(ha[0])}" cy="${f1(ha[1])}" r="2.6" class="fkf${c}"/>`;
}
function headSide(sh, hd, dir, swing) {
  const r = L.head + .8, nk = lerp2(sh, hd, .5), back = [hd[0] - dir * r * .9, hd[1] - r * .05];
  const pa = rad(180 + swing * 16 - dir * 18), pl = 11, tip = [back[0] + Math.sin(pa) * pl - dir * 2, back[1] - Math.cos(pa) * pl];
  const ctrl = [back[0] - dir * 6, back[1] + 2];
  return cap(sh, nk, 2.8, 2.5, 'fkf') +
    `<path class="fh" d="M${P2([back[0], back[1] - 2.6])} Q${P2(ctrl)} ${P2(tip)} Q${P2([ctrl[0] + dir * 3, ctrl[1] + 2])} ${P2([back[0] + dir * .6, back[1] + 2.4])} Z"/>` +
    `<circle cx="${f1(hd[0])}" cy="${f1(hd[1])}" r="${f1(r)}" class="fkf"/>` +
    `<path class="fh" d="M${P2([hd[0] - dir * r * 1.02, hd[1] + 2])} A${f1(r)} ${f1(r)} 0 0 ${dir > 0 ? 1 : 0} ${P2([hd[0] + dir * r * .78, hd[1] - r * .55])} Q${P2([hd[0], hd[1] - 1.5])} ${P2([hd[0] - dir * r * .45, hd[1] + 1])} Z"/>` +
    `<circle cx="${f1(hd[0] + dir * r * .5)}" cy="${f1(hd[1] + .3)}" r=".9" class="eye"/>` +
    `<circle cx="${f1(back[0] + dir * .8)}" cy="${f1(back[1] - .6)}" r="1.6" class="band"/>`;
}
/* Geräte */
const db = (p, rot = 0) => `<g class="eq" transform="rotate(${f1(rot)} ${f1(p[0])} ${f1(p[1])})"><rect x="${f1(p[0] - 6)}" y="${f1(p[1] - .9)}" width="12" height="1.8" rx=".9" class="eqm"/><rect x="${f1(p[0] - 7.5)}" y="${f1(p[1] - 3.6)}" width="3.2" height="7.2" rx="1.2"/><rect x="${f1(p[0] + 4.3)}" y="${f1(p[1] - 3.6)}" width="3.2" height="7.2" rx="1.2"/></g>`;
const bench = (x1, y1, x2, y2) => `<g class="eq"><rect x="${Math.min(x1, x2)}" y="${Math.min(y1, y2) - 3}" width="${Math.abs(x2 - x1)}" height="6" rx="3"/>${ln([x1 + 6, y1 + 3], [x1 + 6, 110], 2.4, 1, 'eqm')}${ln([x2 - 6, y2 + 3], [x2 - 6, 110], 2.4, 1, 'eqm')}${ln([x1 + 2, 110], [x1 + 10, 110], 2.4, 1, 'eqm')}${ln([x2 - 10, 110], [x2 - 2, 110], 2.4, 1, 'eqm')}</g>`;
const cable = (ax, ay) => p => `<g class="eq"><rect x="${ax - 5}" y="${Math.min(ay, 8) - 4}" width="5" height="${116 - Math.min(ay, 8)}" rx="1.5" class="eqm" opacity=".5"/>${ln([ax, ay], p.ha || p.haR || p.an, 1.1, 1, 'cbl')}<circle cx="${ax}" cy="${ay}" r="3.2"/><circle cx="${ax}" cy="${ay}" r="1.2" class="eqm"/></g>`;
const PROPS = {
  hipw: p => `<g class="eq"><circle cx="${f1(p.hip[0])}" cy="${f1(p.hip[1] - 7)}" r="8.5"/><circle cx="${f1(p.hip[0])}" cy="${f1(p.hip[1] - 7)}" r="2" class="eqm"/></g>`,
  plate: p => `<g class="eq"><circle cx="${f1(p.ha[0])}" cy="${f1(p.ha[1])}" r="8"/><circle cx="${f1(p.ha[0])}" cy="${f1(p.ha[1])}" r="2.2" class="eqm"/></g>`,
  db: p => db(p.ha, ang(p.el, p.ha) + 90),
  kb: p => `<g class="eq"><path d="M${f1(p.ha[0] - 3)},${f1(p.ha[1] + 1)} Q${f1(p.ha[0])},${f1(p.ha[1] - 3)} ${f1(p.ha[0] + 3)},${f1(p.ha[1] + 1)}" fill="none" stroke-width="1.8" class="eqs"/><circle cx="${f1(p.ha[0])}" cy="${f1(p.ha[1] + 6.5)}" r="6"/></g>`,
  dbF: p => db(p.haL, 0) + db(p.haR, 0),
  grip: p => `<g class="eq"><rect x="${f1(p.ha[0] - 1.6)}" y="${f1(p.ha[1] - 4.5)}" width="3.2" height="9" rx="1.6"/></g>`,
  bar: p => `<g class="eq"><circle cx="${f1(p.ha[0])}" cy="${f1(p.ha[1])}" r="3.2"/></g>`,
};
/* Bewegungsmuster */
const PAT = {
  bench: { A: { hip: [100, 66], t: -90, a: [168, 15], l: [125, 180] }, B: { hip: [100, 66], t: -90, a: [5, 2], l: [125, 180] }, bg: () => bench(54, 74, 112, 74), hold: 'plate' },
  floorpress: { A: { hip: [100, 100], t: -90, a: [178, 30], l: [70, 160, 60] }, B: { hip: [100, 100], t: -90, a: [5, 2], l: [70, 160, 60] }, hold: 'db' },
  incline: { A: { hip: [98, 78], t: -58, a: [160, 25], l: [105, 180] }, B: { hip: [98, 78], t: -58, a: [-12, -10], l: [105, 180] }, bg: () => bench(60, 52, 102, 86), hold: 'db' },
  ohp: { A: { hip: [78, 84], t: -4, a: [150, 10], l: [90, 180] }, B: { hip: [78, 84], t: -4, a: [2, 0], l: [90, 180] }, bg: () => `<g class="pr">${ln([60, 86], [100, 86], 4)}${ln([66, 86], [64, 48], 4)}</g>`, hold: 'db' },
  lateral: { front: 1, A: { arm: [12, 6] }, B: { arm: [84, 6] }, hold: 'dbF' },
  cross: { front: 1, A: { arm: [118, 10] }, B: { arm: [-25, 6] }, bg: p => `<g class="pr">${ln([28, 12], p.haL, 1.5)}${ln([132, 12], p.haR, 1.5)}<circle cx="28" cy="12" r="3"/><circle cx="132" cy="12" r="3"/></g>` },
  pushdown: { A: { hip: [70, 66], t: 12, a: [172, 40], l: [175, 182] }, B: { hip: [70, 66], t: 12, a: [172, 178], l: [175, 182] }, bg: p => cable(98, 8)(p) },
  ohtri: { A: { hip: [72, 66], t: 4, a: [-6, 200], l: [178, 180] }, B: { hip: [72, 66], t: 4, a: [-6, 0], l: [178, 180] }, hold: 'db' },
  curl: { A: { hip: [72, 66], t: 2, a: [176, 178], l: [178, 180] }, B: { hip: [72, 66], t: 2, a: [176, 25], l: [178, 180] }, hold: 'grip' },
  latpull: { A: { hip: [76, 86], t: -12, a: [8, 6], l: [88, 178] }, B: { hip: [76, 86], t: -16, a: [160, 8], l: [88, 178] }, bg: p => `${cable(p.ha[0], 4)(p)}<g class="pr">${ln([60, 88], [96, 88], 4)}${ln([96, 70], [106, 70], 4)}</g>`, hold: 'bar' },
  pullup: { A: { t: 0, a: [4, 2], l: [184, 176], anchor: ['ha', 82, 14] }, B: { t: -6, a: [158, 14], l: [150, 196], anchor: ['ha', 82, 14] }, bg: () => `<g class="pr">${ln([50, 12], [120, 12], 3)}</g>` },
  hang: { A: { t: 0, a: [3, 2], l: [182, 178], anchor: ['ha', 82, 14] }, B: { t: 2, a: [4, 2], l: [180, 180], anchor: ['ha', 82, 14] }, bg: () => `<g class="pr">${ln([50, 12], [120, 12], 3)}</g>` },
  benchdip: { A: { t: 2, a: [202, 190], l: [118, 182, 90], anchor: ['ha', 60, 70] }, B: { t: 10, a: [272, 184], l: [98, 170, 90], anchor: ['ha', 60, 70] }, bg: () => bench(22, 72, 62, 72) + `<g class="pr">${ln([24, 72], [24, 42], 4)}</g>` },
  dips: { A: { t: 8, a: [182, 180], l: [176, 205], anchor: ['ha', 84, 62] }, B: { t: 24, a: [-88, 172], l: [160, 220], anchor: ['ha', 84, 62] }, bg: () => `<g class="pr">${ln([60, 64], [110, 64], 4)}${ln([104, 64], [104, 110], 2)}</g>` },
  row: { A: { hip: [58, 92], t: 8, a: [92, 92], l: [80, 100] }, B: { hip: [58, 92], t: -4, a: [-158, 90], l: [80, 100] }, bg: p => `${cable(146, 84)(p)}<g class="pr">${ln([40, 96], [78, 96], 4)}${ln([100, 90], [104, 110], 3)}</g>` },
  facepull: { A: { hip: [64, 66], t: -2, a: [78, 80], l: [178, 182] }, B: { hip: [64, 66], t: -6, a: [-80, 30], l: [178, 182] }, bg: p => cable(150, 26)(p) },
  kbrow: { A: { hip: [64, 60], t: 72, a: [180, 180], a2: [150, 160], l: [168, 186], l2: [195, 178] }, B: { hip: [64, 60], t: 72, a: [-150, 180], a2: [150, 160], l: [168, 186], l2: [195, 178] }, hold: 'kb' },
  ringrow: { A: { t: 62, a: [8, 6], l: [-118, -118], anchor: ['ha', 112, 34] }, B: { t: 64, a: [-130, 40], l: [-116, -116], anchor: ['ha', 112, 34] }, bg: () => `<g class="pr">${ln([112, 0], [112, 30], 1.5)}</g>` },
  pushup: { A: { t: 78, a: [180, 180], l: [-102, -100, 180], anchor: ['ha', 104, 108] }, B: { t: 88, a: [-128, 156], l: [-92, -92, 180], anchor: ['ha', 104, 108] } },
  crunch: { A: { hip: [86, 84], t: -112, a: [-70, 20], l: [60, 150] }, B: { hip: [86, 84], t: -48, a: [-10, 70], l: [60, 150] }, bg: () => `<g class="pr">${ln([40, 98], [100, 82], 5)}${ln([106, 74], [112, 74], 6)}</g>` },
  floorcrunch: { A: { hip: [84, 104], t: -90, a: [-60, 30], l: [40, 145] }, B: { hip: [84, 104], t: -55, a: [-20, 60], l: [40, 145] } },
  legraise: { A: { hip: [74, 66], t: -4, a: [180, 92], l: [182, 180] }, B: { hip: [74, 66], t: -10, a: [180, 92], l: [88, 178] }, bg: () => `<g class="pr">${ln([62, 30], [62, 76], 4)}${ln([62, 46], [100, 46], 3)}</g>` },
  hanglegraise: { A: { t: 0, a: [4, 2], l: [182, 180], anchor: ['ha', 82, 14] }, B: { t: -8, a: [8, 4], l: [92, 182], anchor: ['ha', 82, 14] }, bg: () => `<g class="pr">${ln([82, 0], [82, 10], 1.5)}</g>` },
  squat: { A: { t: 2, a: [168, 20], l: [180, 180], anchor: ['ft', 92, 108] }, B: { t: 30, a: [160, 26], l: [96, 206], anchor: ['ft', 92, 108] }, hold: 'kb' },
  hack: { A: { t: -22, a: [175, 175], l: [172, 186], anchor: ['ft', 104, 104] }, B: { t: -22, a: [175, 175], l: [86, 206], anchor: ['ft', 104, 104] }, bg: () => `<g class="pr">${ln([96, 108], [120, 100], 4)}</g>` },
  lunge: { A: { t: 2, a: [180, 180], l: [178, 180], l2: [182, 180], anchor: ['ft', 96, 108] }, B: { t: 4, a: [180, 180], l: [100, 180], l2: [200, 260, 180], anchor: ['ft', 96, 108] }, hold: 'db' },
  split: { A: { t: 4, a: [180, 180], l: [150, 182], l2: [205, 255, 180], anchor: ['ft', 100, 108] }, B: { t: 10, a: [180, 180], l: [98, 186], l2: [190, 280, 180], anchor: ['ft', 100, 108] }, bg: () => `<g class="pr">${ln([24, 82], [50, 82], 5)}${ln([30, 84], [30, 110], 2)}</g>`, hold: 'db' },
  rdl: { A: { t: 2, a: [180, 180], l: [180, 180], anchor: ['ft', 88, 108] }, B: { t: 78, a: [180, 180], l: [170, 186], anchor: ['ft', 88, 108] }, hold: 'plate' },
  swing: { A: { t: 62, a: [200, 200], l: [160, 192], anchor: ['ft', 84, 108] }, B: { t: 0, a: [88, 90], l: [180, 180], anchor: ['ft', 84, 108] }, hold: 'kb' },
  legcurl: { A: { hip: [70, 82], t: -12, a: [170, 120], l: [90, 92, 0] }, B: { hip: [70, 82], t: -12, a: [170, 120], l: [90, 196, 100] }, bg: () => `<g class="pr">${ln([54, 86], [96, 86], 4)}${ln([58, 86], [54, 48], 4)}</g>` },
  legext: { A: { hip: [70, 82], t: -12, a: [170, 120], l: [90, 172] }, B: { hip: [70, 82], t: -12, a: [170, 120], l: [90, 92, 0] }, bg: () => `<g class="pr">${ln([54, 86], [96, 86], 4)}${ln([58, 86], [54, 48], 4)}</g>` },
  calf: { A: { t: 0, a: [160, 20], l: [180, 180, 100], anchor: ['ft', 92, 102] }, B: { t: 0, a: [160, 20], l: [180, 180, 135], anchor: ['ft', 92, 102] }, bg: () => `<g class="pr">${ln([80, 104], [112, 104], 4)}</g>` },
  burpee: { tall: 1, A: { t: 0, a: [2, 0], l: [180, 180], anchor: ['ft', 66, 108] }, B: { t: 78, a: [180, 180], l: [258, 260, 180], anchor: ['ft', 40, 108] } },
  jack: { front: 1, A: { arm: [10, 6], sp: 0, top: 40 }, B: { arm: [160, 12], sp: 16, top: 40 } },
  climber: { A: { t: 76, a: [180, 180], l: [258, 260, 180], l2: [258, 260, 180], anchor: ['ha', 108, 108] }, B: { t: 76, a: [180, 180], l: [125, 220, 180], l2: [258, 260, 180], anchor: ['ha', 108, 108] } },
  squatjump: { tall: 1, A: { t: 30, a: [150, 160], l: [96, 206], anchor: ['ft', 92, 108] }, B: { t: 0, a: [-4, -2], l: [180, 180, 150], anchor: ['ft', 92, 98] } },
  airsquat: { A: { t: 2, a: [178, 178], l: [180, 180], anchor: ['ft', 92, 108] }, B: { t: 30, a: [88, 90], l: [96, 206], anchor: ['ft', 92, 108] } },
  plank: { A: { t: 84, a: [180, 90], l: [264, 266, 180], anchor: ['el', 104, 108] }, B: { t: 86, a: [180, 90], l: [266, 268, 180], anchor: ['el', 104, 108] } },
  thruster: { tall: 1, A: { t: 30, a: [160, 26], l: [96, 206], anchor: ['ft', 92, 108] }, B: { t: 0, a: [4, 2], l: [180, 180], anchor: ['ft', 92, 108] }, hold: 'kb' },
  wallsit: { A: { t: 0, a: [180, 180], l: [90, 180], anchor: ['ft', 92, 108] }, B: { t: 0, a: [180, 180], l: [92, 181], anchor: ['ft', 92, 108] }, bg: () => `<g class="pr">${ln([58, 20], [58, 110], 4)}</g>` },
  hipthrust: { A: { t: -54, a: [150, 120], l: [60, 170], anchor: ['ft', 122, 108] }, B: { t: -76, a: [150, 120], l: [90, 180], anchor: ['ft', 122, 108] }, bg: () => bench(24, 86, 66, 86), hold: 'hipw' },
  bridge: { A: { t: -93, a: [95, 92], l: [55, 165], anchor: ['ft', 124, 108] }, B: { t: -108, a: [100, 92], l: [80, 175], anchor: ['ft', 124, 108] } },
  legpress: { A: { hip: [62, 84], t: -62, a: [160, 100], l: [15, 120, 135] }, B: { hip: [62, 84], t: -62, a: [160, 100], l: [52, 56, 140] }, bg: p => `<g class="pr">${ln([p.an[0] - 12, p.an[1] - 12], [p.an[0] + 14, p.an[1] + 14], 5)}${ln([40, 92], [70, 92], 4)}${ln([40, 92], [30, 60], 4)}</g>` },
  abduct: { front: 1, A: { arm: [20, 10], sp: 0 }, B: { arm: [20, 10], sp: 18 } },
  kickback: { A: { hip: [78, 64], t: 18, a: [120, 100], l: [178, 182], l2: [182, 180] }, B: { hip: [78, 64], t: 24, a: [120, 100], l: [232, 222], l2: [182, 180] }, bg: p => `<g class="pr">${ln([12, 106], p.an, 1.5)}<circle cx="12" cy="106" r="3"/>${ln([120, 20], [120, 110], 3)}</g>` },
  hyper: { A: { hip: [86, 60], t: 165, a: [130, 40], l: [-135, -135, -45] }, B: { hip: [86, 60], t: 45, a: [20, -60], l: [-135, -135, -45] }, bg: () => `<g class="pr">${ln([80, 66], [94, 52], 6)}${ln([62, 92], [60, 110], 3)}${ln([86, 66], [86, 110], 3)}</g>` },
  deadbug: { A: { hip: [100, 102], t: -90, a: [0, 0], a2: [0, 0], l: [0, 90], l2: [0, 90] }, B: { hip: [100, 102], t: -90, a: [-80, -84], a2: [0, 0], l: [78, 84, 0], l2: [0, 90] } },
  birddog: { A: { hip: [104, 78], t: -90, a: [180, 180], a2: [180, 180], l: [180, 90, 180], l2: [180, 90, 180] }, B: { hip: [104, 78], t: -90, a: [270, 270], a2: [180, 180], l: [92, 90, 90], l2: [180, 90, 180] } },
  catcow: { A: { hip: [104, 78], t: -82, h: -25, a: [180, 180], l: [180, 90, 180] }, B: { hip: [104, 78], t: -100, h: 40, a: [180, 180], l: [180, 90, 180] } },
  stepup: { A: { t: 6, a: [180, 180], l: [125, 175], l2: [182, 180], anchor: ['ft', 104, 98] }, B: { t: 2, a: [180, 180], l: [180, 180], l2: [150, 185], anchor: ['ft', 104, 98] }, bg: () => `<g class="pr"><rect x="92" y="98" width="40" height="12" rx="3" fill="none" stroke-width="3"/></g>` },
  chestpress: { A: { hip: [66, 84], t: -6, a: [200, 80], l: [90, 180] }, B: { hip: [66, 84], t: -6, a: [92, 90], l: [90, 180] }, bg: () => `<g class="pr">${ln([50, 86], [86, 86], 4)}${ln([52, 86], [50, 44], 4)}</g>`, hold: 'grip' },
  pallof: { A: { hip: [72, 66], t: 0, a: [170, 40], l: [178, 182] }, B: { hip: [72, 66], t: 0, a: [92, 90], l: [178, 182] }, bg: p => cable(14, 40)(p), hold: 'grip' }
};

let MUS_DIR = 1;
const SVGNS = 'http://www.w3.org/2000/svg';
/* Verläufe einmal ins Dokument legen (Farben kommen aus CSS-Variablen) */
function ensureDefs() {
  if (typeof document === 'undefined' || document.getElementById('figDefs')) return;
  const g = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:${a}"/><stop offset="1" style="stop-color:${b}"/></linearGradient>`;
  const d = document.createElement('div');
  d.innerHTML = `<svg id="figDefs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${g('gSkin', 'var(--fig-skin)', 'var(--fig-skin-d)')}${g('gTop', 'var(--fig-shirt)', 'var(--fig-shirt-d)')}${g('gPants', 'var(--fig-short)', 'var(--fig-short-d)')}<radialGradient id="gShadow"><stop offset="0" style="stop-color:rgb(30 33 51/.22)"/><stop offset="1" style="stop-color:rgb(30 33 51/0)"/></radialGradient></defs></svg>`;
  document.body.appendChild(d.firstChild);
}
function shadow(pts) {
  const low = pts.filter(q => q && q[1] > 92); if (!low.length) return '';
  const xs = low.map(q => q[0]), x0 = Math.min(...xs) - 8, x1 = Math.max(...xs) + 8;
  return `<ellipse cx="${f1((x0 + x1) / 2)}" cy="110.5" rx="${f1(Math.max(14, (x1 - x0) / 2))}" ry="3.2" fill="url(#gShadow)"/>`;
}
function musSide(key, p, T, act) {
  const m = MUS[key] || [], a = .12 + .5 * act; let s = '';
  for (const k of m) {
    if (k === 'po') s += glow(T.po[0], T.po[1], 6.5, 5.2, ang(p.hip, p.sh), a);
    if (k === 'ham') { const c = add(lerp2(p.hip, p.kn, .5), [-unit(p.hip, p.kn)[1], unit(p.hip, p.kn)[0]], 3 * (MUS_DIR || 1)); s += glow(c[0], c[1], 8, 3, ang(p.hip, p.kn), a); }
    if (k === 'quad') { const c = add(lerp2(p.hip, p.kn, .5), [-unit(p.hip, p.kn)[1], unit(p.hip, p.kn)[0]], -3 * (MUS_DIR || 1)); s += glow(c[0], c[1], 8.5, 3.2, ang(p.hip, p.kn), a); }
    if (k === 'calf') { const c = lerp2(p.kn, p.an, .35); s += glow(c[0], c[1], 5, 2.8, ang(p.kn, p.an), a); }
    if (k === 'back') s += glow(T.back[0], T.back[1], 9, 3.4, ang(p.hip, p.sh), a);
    if (k === 'chest') s += glow(T.chest[0], T.chest[1], 5, 3.2, ang(p.hip, p.sh), a);
    if (k === 'core') s += glow(T.core[0], T.core[1], 6, 2.6, ang(p.hip, p.sh), a);
    if (k === 'shoulder') s += glow(p.sh[0], p.sh[1], 4.2, 4.2, 0, a);
    if (k === 'bi' || k === 'tri') { const c = lerp2(p.sh, p.el, .55); s += glow(c[0], c[1], 6, 2.6, ang(p.sh, p.el), a); }
  }
  return s;
}
function draw(svg, key, t, swing = 0) {
  const pat = PAT[key]; if (!pat) return;
  ensureDefs();
  const P = lerpP(pat.A, pat.B, t);
  const act = pat.ecc ? 1 - t : t; // Anspannung: meist am Endpunkt B
  let p, body, sh = '';
  if (pat.front) {
    p = front(P);
    const hipW = 10.5, waist = [p.hip[0], p.hip[1] - 13], hL = [p.hip[0] - hipW, p.hip[1] + 2], hR = [p.hip[0] + hipW, p.hip[1] + 2];
    const torso = smooth([[p.shL[0] - 2.5, p.shL[1] - 1], [p.shR[0] + 2.5, p.shR[1] - 1], [p.shR[0] + 1, p.shR[1] + 8], [waist[0] + 7.5, waist[1]], [hR[0] + 1, hR[1] - 2], [hR[0], hR[1] + 5], [hL[0], hL[1] + 5], [hL[0] - 1, hL[1] - 2], [waist[0] - 7.5, waist[1]], [p.shL[0] - 1, p.shL[1] + 8]], 'fkf');
    const top = smooth([[p.shL[0] - 2.5, p.shL[1] - 1], [p.shR[0] + 2.5, p.shR[1] - 1], [p.shR[0] + 1, p.shR[1] + 8], [waist[0] + 8, waist[1] - 5], [waist[0] - 8, waist[1] - 5], [p.shL[0] - 1, p.shL[1] + 8]], 'fsf');
    const pants = smooth([[waist[0] + 8, waist[1] + 5], [hR[0] + 1, hR[1] - 2], [hR[0], hR[1] + 6], [hL[0], hL[1] + 6], [hL[0] - 1, hL[1] - 2], [waist[0] - 8, waist[1] + 5]], 'fpf');
    const leg = (h, kn, ft) => { const mid = lerp2(kn, ft, .35), an = lerp2(kn, ft, .92); return cap(h, kn, 6.2, 4.4, 'fpf') + cap(kn, mid, 4.3, 4.1, 'fpf') + cap(mid, an, 4, 2.6, 'fkf') + `<ellipse cx="${f1(ft[0])}" cy="${f1(ft[1] - .5)}" rx="4.6" ry="2.6" class="fo"/>`; };
    const arm = (s0, el, ha) => cap(s0, el, 3.6, 2.9, 'fkf') + cap(el, ha, 2.8, 2.1, 'fkf') + `<circle cx="${f1(ha[0])}" cy="${f1(ha[1])}" r="2.5" class="fkf"/>`;
    const hd = p.head, r = L.head + .8;
    const head = cap([p.hip[0], p.shL[1] - 1], [hd[0], hd[1] + 4], 2.8, 2.6, 'fkf') + `<circle cx="${f1(hd[0])}" cy="${f1(hd[1] - r - 1)}" r="3.6" class="fh"/><circle cx="${f1(hd[0])}" cy="${f1(hd[1])}" r="${f1(r)}" class="fkf"/><path class="fh" d="M${f1(hd[0] - r)},${f1(hd[1] + 1)} A${f1(r)} ${f1(r)} 0 0 1 ${f1(hd[0] + r)},${f1(hd[1] + 1)} Q${f1(hd[0] + 2)},${f1(hd[1] - 4)} ${f1(hd[0])},${f1(hd[1] - 2.5)} Q${f1(hd[0] - 2)},${f1(hd[1] - 4)} ${f1(hd[0] - r)},${f1(hd[1] + 1)}Z"/><circle cx="${f1(hd[0] - 2.6)}" cy="${f1(hd[1] + .8)}" r=".8" class="eye"/><circle cx="${f1(hd[0] + 2.6)}" cy="${f1(hd[1] + .8)}" r=".8" class="eye"/>`;
    const mus = (MUS[key] || []).map(k => k === 'glmed' ? glow(hL[0] - 1, hL[1] - 1, 3.5, 5, 0, .12 + .5 * act) + glow(hR[0] + 1, hR[1] - 1, 3.5, 5, 0, .12 + .5 * act) : k === 'shoulder' ? glow(p.shL[0], p.shL[1], 4, 4, 0, .12 + .5 * act) + glow(p.shR[0], p.shR[1], 4, 4, 0, .12 + .5 * act) : k === 'calf' ? glow(lerp2(p.knL, p.ftL, .4)[0], lerp2(p.knL, p.ftL, .4)[1], 2.8, 4.5, 0, .12 + .5 * act) + glow(lerp2(p.knR, p.ftR, .4)[0], lerp2(p.knR, p.ftR, .4)[1], 2.8, 4.5, 0, .12 + .5 * act) : k === 'chest' ? glow(p.hip[0] - 5, p.shL[1] + 6, 4.5, 3, 0, .12 + .5 * act) + glow(p.hip[0] + 5, p.shL[1] + 6, 4.5, 3, 0, .12 + .5 * act) : '').join('');
    body = leg([p.hip[0] - 5.5, p.hip[1] + 2], p.knL, p.ftL) + leg([p.hip[0] + 5.5, p.hip[1] + 2], p.knR, p.ftR) + torso + pants + top + head + arm(p.shL, p.elL, p.haL) + arm(p.shR, p.elR, p.haR) + mus;
    sh = shadow([p.ftL, p.ftR]);
  } else {
    p = side(P);
    const dir = pat.face || 1; MUS_DIR = dir;
    const T = torsoSide(p.hip, p.sh, dir);
    body = armSide(p.sh, p.el2, p.ha2, 1) + legSide(p.hip, p.kn2, p.an2, p.ft2, 1)
      + T.skin + T.pants + T.top
      + legSide(p.hip, p.kn, p.an, p.ft) + headSide(p.sh, p.head, dir, swing) + armSide(p.sh, p.el, p.ha)
      + musSide(key, p, T, act);
    sh = shadow([p.ft, p.ft2, p.an, p.an2, p.hip, p.sh, p.ha, p.ha2, p.kn, p.kn2]);
  }
  svg.setAttribute('viewBox', pat.tall ? '-10 -18 180 134' : '0 0 160 116');
  svg.innerHTML = `<rect x="-10" y="110" width="190" height="10" class="flr"/>${sh}${pat.bg ? pat.bg(p) : ''}<g class="bd">${body}</g>${pat.hold && PROPS[pat.hold] ? PROPS[pat.hold](p) : ''}`;
}
const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
function play(svg, key, lbl) {
  if (!PAT[key]) return;
  const T = [450, 1000, 350, 2000], tot = T.reduce((a, b) => a + b);
  const t0 = performance.now(), names = (MUS[key] || []).map(k => MUS_N[k]).join(' · ');
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let last = 0, sw = 0;
  const tick = now => {
    if (!svg.isConnected) return;
    let x = (now - t0) % tot, t, ph;
    const rep = Math.floor((now - t0) / tot) % 12 + 1;
    if (reduced) { t = Math.floor((now - t0) / 1500) % 2; ph = t ? 1 : 0; }
    else if (x < T[0]) { t = 0; ph = 0; }
    else if ((x -= T[0]) < T[1]) { t = ease(x / T[1]); ph = 1; }
    else if ((x -= T[1]) < T[2]) { t = 1; ph = 2; }
    else { t = 1 - ease((x - T[2]) / T[3]); ph = 3; }
    sw += ((t - last) * 6 - sw) * .2; last = t; // Pferdeschwanz schwingt leicht nach
    draw(svg, key, t, clamp1(sw));
    if (lbl) { const txt = `Wdh. ${rep} · ${ph === 1 ? 'kraftvoll, ca. 1 Sek.' : ph === 2 ? 'kurz halten und anspannen' : ph === 3 ? 'kontrolliert zurück, 2–3 Sek.' : 'bereit'}${names ? ' · arbeitet: ' + names : ''}`; if (lbl.textContent !== txt) lbl.textContent = txt; }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
const clamp1 = v => Math.max(-1, Math.min(1, v));
window.FITANIM = { play, draw, has: k => !!PAT[k], keys: Object.keys(PAT), muscles: k => (MUS[k] || []).map(x => MUS_N[x]) };
})();
