// Drei gemeinsame Ereignisse mit Anmeldung:
// Sonnensturm (SCHILD): Eine Feuerwelle rollt an. Jede Person setzt Platten in den Schutzschild. Ist er zu, prallt sie ab und wird zu Polarlicht. Fehlen Platten, zieht sie warm über alle hinweg, kaputt geht nichts.
// Schatzschiff (ZIEHEN): Ein Wrack treibt vorbei. Jede Rakete hängt sich mit einem Seil dran. Ziehen genug, platzt das Tor zum Frachtraum auf. Sonst reißen die Seile, und es treibt weiter.
// Weltraumwal (FÜTTERN): Jede Person wirft Sternenfutter, an seiner Flanke leuchtet dafür ein Fleck auf. Ist er satt, bläst er eine Fontäne aus Kristallen über alle Planeten. Sonst zieht er hungrig weiter.
// Zeitpunkte für den Sprecher wie in ereignisse.js: Auftakt 1,5 und 5,0 s, Sammeln 1,2 s und los + 0,3 s, Finale 0,9 s und dauer - 5,6 s
import { THREE, V, PI, t, Reif } from './bausteine.js';
import { klemm, misch, weich, wuerfel } from './huhn.js';
import { KRISTALL, plopp } from './grundlagen.js';
import { wahl } from './funken.js';
import { hoer, partitur, LEITER } from './klaenge.js';
import { los } from './zutaten.js';
import { Blick, BUNTHELL, BUNTMATT, FEUER, Namen, WORT, chatwort, dazwischen, gedreht, geschafft, konfetti, kristallregen, lege, reihenfolge, wohin, zuschauer } from './ereignisbuehne.js';
import { Herde, sternchen, zugraketen } from './ereignisdinge.js';
import { SCHILDFARBEN, schildfelder } from './aliendinge.js';
import { Schild } from './alienangriff.js';
import { BLASLOCH, Feuerwelle, MAUL, Polarlicht, frachtstuecke, glutkugeln, raumwal, schatzschiff, sonne } from './neuedinge.js';

const MAX = 64, BUNT = [0xb04a3c, 0xc89a48, 0xb8683c, 0x6a9a70, 0x7a6ea8, 0x4a86a8], HOCH = V(0, 1, 0), wer = q => ({ nr: q.nr, name: q.name, vip: q.vip });

// ---------- Was alle drei brauchen ----------
// Die Anmeldung: Wer das Wort schreibt, ist sofort dran. s.i: der Platz, s.ab: ab wann etwas losfliegt. flug: so lange dauert es, wo(s): Bildpunkt für den Namen, neu(s): Platz vergeben
class Anmeldung {
  constructor(E, w, namen, { flug, wo, neu = () => {} }) { Object.assign(this, { E, w, namen, flug, wo, neu, ende: E.los, voll: -1, gestartet: false }); this.l = reihenfolge(E.dabei.map(q => ({ ...q, mal: 1 })), 0.5, Math.min(6, Math.max(1.4, E.los - 1.5)), { eng: 0.08, weit: 0.5, hoechstens: MAX }); this.da = new Set(E.dabei.map(q => q.nr)); this.l.forEach((s, i) => { s.i = i; }); }
  // Kommen am Anfang viele auf einmal, stehen höchstens fünf Namen zugleich da
  beginne() { this.neu(this.l); for (const s of this.l) this.melde(s, 0); return this; }
  melde(s, T, immer) { const [x, y] = this.wo(s), ab = Math.max(T, s.ab + this.flug - 0.2); if (!immer && this.namen.l.filter(n => n.ab <= ab && n.bis > ab).length >= 5) return; this.namen.rein(s.q, x, y, ab, immer ? klemm(24 / Math.max(8, this.namen.l.length + 6), 1.4, 2.6) : 1.7); }
  mit(q) { if (this.da.has(q.nr)) return; this.da.add(q.nr); const T = this.w.T; if (T > this.ende - 0.3 || this.l.length >= MAX) { this.namen.rein(q, 540, 1236, T, 1.6); return; } const s = { q: wer(q), ab: Math.max(T, (this.l.at(-1)?.ab ?? 0) + 0.12), i: this.l.length }; this.l.push(s); this.neu(this.l); this.melde(s, T, true); }
  laenger(x) { this.ende = x?.los ?? Infinity; }
  // So viele sind angekommen. kommt(s): einmal je Person
  schritt(T, kommt, voll, start) { let n = 0; for (const s of this.l) if (T >= s.ab + this.flug) { n++; if (!s.da) { s.da = true; kommt(s, n); } } if (this.voll < 0 && n >= (this.E.ziel || 1)) { this.voll = T; if (T > 0.3) { hoer('aufstieg', { staerke: 0.8 }); voll?.(); } } if (T > this.ende && !this.gestartet) { this.gestartet = true; start?.(); } this.n = n; return T - this.ende; }
  froh(T) { return this.voll >= 0 && T - this.voll < 4 ? this.voll : -1; }
  get akte() { return [[0.5, 'freude'], ...(Number.isFinite(this.ende) ? [[this.ende + 0.1, 'freude']] : [])]; }
}
// Das Finale: Alle kommen noch einmal einzeln mit Namen dran. Wer erst jetzt schreibt, rückt dazwischen
class Auftritte {
  constructor(E, namen, ENDE, { von = 1.6, bis = ENDE - 2.6, flug, wo, neu = () => {}, mischen = true }) { Object.assign(this, { namen, ENDE, flug, wo, neu }); this.l = reihenfolge(E.dabei.map(q => ({ ...q, mal: 1 })), von, bis, { eng: 0.13, weit: 1.15, hoechstens: MAX }); this.l.forEach((s, i) => { s.i = i; }); neu(this.l);
    // Abwechselnd links und rechts, dann stehen die Namen nicht alle auf einem Haufen
    if (mischen) { const zeiten = this.l.map(s => s.ab), L = this.l.filter(s => wo(s)[0] < 540), R = this.l.filter(s => wo(s)[0] >= 540), folge = []; while (L.length || R.length) folge.push(...L.splice(0, 1), ...R.splice(0, 1)); folge.forEach((s, k) => { s.ab = zeiten[k]; }); } [...this.l].sort((a, b) => a.ab - b.ab).forEach(s => this.melde(s)); }
  melde(s) { const [x, y] = this.wo(s); namenRein(this.namen, s.q, x, y, s.ab - 0.1, klemm((this.ENDE - 4) / Math.max(1, this.l.length) * 4, 1.3, 2.2)); }
  mit(q, T) { if (T > this.ENDE - 2.4 || this.l.length >= MAX) return null; const s = { q: wer(q), ab: dazwischen(this.l, T + this.flug + 0.1, this.ENDE - 1.4), i: this.l.length }; this.l.push(s); this.neu(this.l); this.melde(s); return s; }
}
const namenRein = (namen, q, x, y, ab, lang) => namen.rein(q, x, y, ab, lang);
const planetVon = (leute, s, B, aus) => { const q = leute.find(q => q.e.nr === s.q.nr); return q ? leute.oben(q, aus) : B.punkt(140 + los(s.i + 3) * 800, 1985, B.weit - 3, aus); };
const schau = (w, p, farben, n, tempo = 2.4, rest = {}) => w.fx.schuss(p, { farben, n, tempo, gross: 0.3, leben: 0.6, fall: 0, ...rest });

// ---------- Sonnensturm ----------
const GLUTHIMMEL = [0x180a2c, 0x551c3c, 0xff8a34, 0.5, 0.9], SONNE = [540, 806, 92];
// Der Schild liegt flach über allen Planeten: Reihen aus Sechsecken, die äußeren zuerst, zuletzt die in der Mitte. n: so viele Plätze braucht es mindestens
export function sturmplaetze(n) {
  const viele = n > 46, h = viele ? 36 : 44, je = viele ? 15 : 12, l = []; for (let r = 0; l.length < n || r < 1; r++) { const k = je - r % 2, R = 1300 + r * h * 1.5, da = h * 1.732 / R; for (let i = 0; i < k; i++) { const a = (i - (k - 1) / 2) * da; l.push([540 + Math.sin(a) * R, 2490 - Math.cos(a) * R, a, r]); } }
  l.sort((a, b) => Math.abs(b[2]) - Math.abs(a[2]) || a[2] - b[2]); l.gross = h; l.steil = 1.1 / Math.abs(l[0][2]); l.oben = Math.min(...l.map(q => q[1])) - h; return l;
}
const sturmschild = (g, B, E) => new Schild(g, B, E.ziel || 1, sturmplaetze(E.ziel || 1)), sturmnamen = B => new Namen(B, { oben: 960, unten: 1236, steigt: 0.05 });
export function* sturmAuftakt(m, w) {
  const g = new THREE.Group(), B = new Blick(), leute = yield* zuschauer(m, g, B), so = sonne(), welle = new Feuerwelle(), S = sturmschild(g, B, m.ereignis), wort = chatwort(g, B, m.ereignis.wort, { y: 1094 }), p = V(0, 0, 0), kugel = glutkugeln(6); g.add(so.g, welle.g, kugel.g); yield;
  const toene = partitur([[0.2, 'glutwelle', { staerke: 0.5 }], [1.5, 'glutwelle', { staerke: 1, tempo: 0.85 }], [3.55, 'schild', { staerke: 0.6, tempo: LEITER[2] }], [3.75, 'schild', { staerke: 0.6, tempo: LEITER[4] }], [WORT, 'gabe_nett', { staerke: 0.5 }]]); let ruck = 0;
  return { g, wo: 0, himmel: GLUTHIMMEL, akte: [[0.4, 'staunen'], [1.9, 'flattern'], [WORT + 0.4, 'freude']], schritt(T, dt) {
    toene(T); const nah = weich(0, 1.5, T), weg = weich(4.2, 5.0, T), wut = 0.3 + 0.7 * weich(0.8, 2, T) * (1 - 0.6 * weich(3, 4, T)); lege(so.g, B, misch(700, SONNE[0], nah), misch(misch(700, 900, nah), SONNE[1] - 40, weg), 36, misch(misch(60, 150, nah), SONNE[2], weg), p); so.stelle(T, wut);
    // Die erste Welle ist nur ein Vorgeschmack: Sie rollt heran, alle ducken sich, dann fällt sie in sich zusammen
    const u = weich(1.3, 2.7, T), fort = weich(2.75, 3.7, T); welle.stelle(B, T, misch(misch(930, 1275, u), 1120, fort), { hoch: 130 * u, stark: u * (1 - fort), gross: 0.8 + 0.5 * u }); if (T > 2.5 && T < 2.5 + dt * 1.5) ruck = 0.14; ruck = Math.max(0, ruck - dt * 0.2);
    if (u > 0.3 && fort < 0.6 && Math.random() < dt * 60) w.fx.wirf(B.punkt(wuerfel(60, 1020), misch(930, 1260, u), 30, p), V(wuerfel(-1, 1), wuerfel(-3, 1), 0), { farbe: wahl(FEUER), leben: 0.9, gross: 0.35 });
    // Danach zeigt sich, was hilft: die leeren Plätze für den Schild
    S.f.g.visible = T > 3.5; if (T > 3.5) { if (S.leuft < 0) S.leuft = 3.5; S.schritt(T); } leute.schritt(T, { ducken: T > 1.2 && T < 3.4 ? 1 : 0.1, froh: WORT }); wort(T, w); B.kamera(w, T, ruck);
  }, schilder: () => leute.schilder() };
}
export function* sturmSammeln(m, w) {
  const g = new THREE.Group(), B = new Blick(), E = m.ereignis, leute = yield* zuschauer(m, g, B), so = sonne(), welle = new Feuerwelle(), S = sturmschild(g, B, E), namen = sturmnamen(B), flieger = schildfelder(16), kugel = glutkugeln(4); g.add(so.g, welle.g, kugel.g, flieger.g); yield;
  const FLUG = 0.55, p = V(0, 0, 0), a = V(0, 0, 0), q3 = new THREE.Quaternion(), A = new Anmeldung(E, w, namen, { flug: FLUG, wo: s => S.platz(s.i), neu: l => l.forEach(s => { if (!s.drin) { s.drin = true; S.fuelle(s.i, s.ab + FLUG); } }) }).beginne(), hell = new THREE.Color(0xffffff), fuell = new THREE.Color(); let ruck = 0, naechster = 3.2, schuss = null, brummt = 0.4;
  return { g, wo: 0, himmel: GLUTHIMMEL, akte: A.akte, laenger(d, x) { A.laenger(x); }, mit(q) { A.mit(q); }, schritt(T, dt) {
    ruck = Math.max(0, ruck - dt * 0.5); const q = A.schritt(T, (s, n) => { const [x, y] = S.platz(s.i); hoer('schild', { staerke: 0.7, tempo: LEITER[n % 10], x: (x / 540 - 1) * 0.7 }); schau(w, B.punkt(x, y, 29, p), [0xffffff, SCHILDFARBEN[s.i % 3]], 18); }, () => { S.leuft = T; }, () => { S.leuft = T; ruck = 0.15; hoer('glutwelle', { in: 0.4, staerke: 0.9, tempo: 0.8 }); hoer('spannung', { in: 2.6, staerke: 0.6 }); }), lade = klemm(1 - (A.ende - T) / 45);
    if (T > brummt) { brummt = T + 7.5; if (q < -3) hoer('glutwelle', { staerke: 0.28 + 0.3 * lade, tempo: 0.8 }); }
    lege(so.g, B, SONNE[0] + Math.sin(T * 0.3) * 10, SONNE[1] - 30, 36, SONNE[2] * (1 + 0.25 * lade), p); so.stelle(T, 0.35 + 0.65 * lade); const kommt = weich(0, 3.5, q), y = misch(misch(840, 900, lade), S.pl.oben - 34, kommt * 0.55); welle.stelle(B, T, y + Math.sin(T * 1.1) * 9, { hoch: 60 + 70 * lade + 40 * kommt, stark: 0.55 + 0.45 * Math.max(lade, kommt), gross: 0.55 + 0.35 * lade + 0.3 * kommt, tief: 34, bogen: 40 });
    // Zwischendurch spuckt die Sonne zur Probe auf eine volle Platte. So sieht man, wozu der Schild da ist
    if (T > naechster && q < -2.5) { naechster = T + 3.6; const gut = S.pl.map((_, i) => i).filter(i => S.an[i] < T); if (gut.length) schuss = { ab: T, f: gut[Math.floor(los(T * 3.1) * gut.length)] }; }
    if (schuss) { const u = (T - schuss.ab) / 0.75, [x, y2, w2] = S.pl[schuss.f]; if (u < 1) { B.punkt(misch(SONNE[0], x, u), misch(SONNE[1] + 40, y2 - 46, u * u), 30.5, p); kugel.stell(0, p, B.dreh, B.mass(17, 30.5)); if (Math.random() < dt * 60) w.fx.wirf(p, V(0, 1, 0), { farbe: wahl(FEUER), leben: 0.5, gross: 0.3 }); } else { S.blitz[schuss.f] = T; schau(w, B.punkt(x, y2 - 30, 29, p), FEUER, 30, 3, { fall: 4 }); hoer('schild', { staerke: 0.35, tempo: 0.6, x: (x / 540 - 1) * 0.7 }); schuss = null; } } kugel.fertig(schuss ? 1 : 0);
    // Die Platten fliegen von den Planeten hoch an ihren Platz
    let n = 0; for (const s of A.l) { const u = (T - s.ab) / FLUG; if (u <= 0 || u >= 1 || n >= 16) continue; const [x, y3, w3] = S.platz(s.i); planetVon(leute, s, B, a); B.punkt(x, y3, 29.5, p); p.lerp(a, 1 - weich(0, 1, u)).addScaledVector(B.hoch, Math.sin(u * PI) * 0.8); gedreht(B, -w3 + PI / 6 + (1 - u) * 5, q3); flieger.stell(n++, p, q3, B.mass(S.h * (0.5 + 0.5 * u), 29.5), hell, fuell.set(SCHILDFARBEN[s.i % 3]).multiplyScalar(0.7)); } flieger.fertig(n);
    S.schritt(T); leute.schritt(T, { ducken: q > 0.5 ? 0.6 : 0, froh: A.froh(T) }); B.kamera(w, T, ruck * 0.4);
  }, schilder: T => [...leute.schilder(), ...namen.schilder(T)] };
}
export function* sturmFinale(m, w) {
  const g = new THREE.Group(), B = new Blick(), E = m.ereignis, leute = yield* zuschauer(m, g, B), so = sonne(), welle = new Feuerwelle(), nord = new Polarlicht(), S = sturmschild(g, B, E), ENDE = m.dauer - 5.6, namen = sturmnamen(B), kugel = glutkugeln(24), jubel = E.geschafft ? geschafft(g, B, ENDE + 2.0, 930) : null; g.add(nord.g, so.g, welle.g, kugel.g); yield;
  const FLUG = 0.72, p = V(0, 0, 0), A = new Auftritte(E, namen, ENDE, { flug: FLUG, wo: s => { const [x, y] = S.platz(s.i); return [x, y - 4]; }, neu: l => l.forEach(s => { if (!s.drin) { s.drin = true; S.fuelle(s.i, -9); } }) }); if (E.geschafft) S.an.fill(-9); let ruck = 0, traf = false, durch = false;
  const toene = partitur([[0.3, 'glutwelle', { staerke: 0.5, tempo: 0.8 }], [ENDE - 2.5, 'glutwelle', { staerke: 1, tempo: 0.75 }], [ENDE - 0.1, 'spannung', { staerke: 0.5 }], ...(E.geschafft ? [[ENDE, 'einschlag', { staerke: 0.9 }], [ENDE + 0.5, 'nordlicht', { staerke: 0.9 }], [ENDE + 2.0, 'fanfare', { staerke: 0.9 }], [ENDE + 2.5, 'kristall'], [ENDE + 3.2, 'kristall']] : [[ENDE, 'einschlag', { staerke: 0.6, tempo: 0.8 }], [ENDE + 0.3, 'glutwelle', { staerke: 0.9 }], [ENDE + 2.6, 'bauplopp'], [ENDE + 2.9, 'bauplopp', { tempo: 1.2 }]])]);
  return { g, wo: 0, himmel: GLUTHIMMEL, akte: [[0.2, 'staunen'], ...(E.geschafft ? [[ENDE + 0.6, 'feier']] : [[ENDE, 'flattern'], [ENDE + 2.8, 'freude']])], mit(q) { const s = A.mit(q, w.T); if (s) S.fuelle(s.i, w.T); }, schritt(T, dt) {
    toene(T); const nach = T - ENDE, lauf = weich(ENDE - 2.6, ENDE, T), rand = S.pl.oben - 6; ruck = Math.max(0, ruck - dt * 0.5);
    lege(so.g, B, SONNE[0], SONNE[1] - 30 - 60 * weich(0.3, 2, nach), 36, SONNE[2] * misch(1.2, 0.9, weich(0, 2, nach)), p); so.stelle(T, nach > 0 ? Math.exp(-nach * 0.9) : 0.7 + 0.3 * lauf);
    // Erst einzelne Brocken: Jede Person hält mit ihrer Platte einen ab
    let n = 0; for (const s of A.l) { const u = 1 + (T - s.ab) / FLUG; if (u < 0 || s.da) continue; const [x, y] = S.platz(s.i), zy = y - S.h * 0.8; if (u < 1) { if (n < 24) { const x0 = SONNE[0] + (los(s.i + 7) - 0.5) * 220; B.punkt(misch(x0, x, u), misch(SONNE[1] + 30, zy, u * u), 30.4, p); kugel.stell(n++, p, B.dreh, B.mass(13 + 7 * u, 30.4)); if (Math.random() < dt * 40) w.fx.wirf(p, V(wuerfel(-0.4, 0.4), 1.4, 0), { farbe: wahl(FEUER), leben: 0.45, gross: 0.3 }); } } else { s.da = true; S.treffer(s.i, T); ruck = Math.min(0.06, ruck + 0.025); hoer('schild', { staerke: 0.55, tempo: LEITER[s.i % 10], x: (x / 540 - 1) * 0.7 }); schau(w, B.punkt(x, zy, 28.6, p), [...FEUER, SCHILDFARBEN[s.i % 3]], 16, 2.8, { fall: 3 }); } } kugel.fertig(n);
    // Dann die große Welle. y: ihre Vorderkante
    let y = misch(860, rand, lauf * lauf), stark = 0.6 + 0.4 * lauf, hoch = 90 + 90 * lauf, gross = 0.7 + 0.55 * lauf, tief = 33 - 2 * lauf; if (nach > 0 && E.geschafft) { y = rand - 170 * weich(0, 0.9, nach); stark = 1 - weich(0.15, 1.15, nach); hoch *= 1 + 0.5 * nach; } if (nach > 0 && !E.geschafft) { const u = weich(0, 1.7, nach); y = misch(rand, 2120, u); tief = misch(31, 25, u); stark = 1 - weich(1.5, 2.1, nach); gross = 1.25 + 0.3 * u; hoch = 180 + 160 * u; } welle.stelle(B, T, y, { hoch, stark, gross, tief, bogen: 60 });
    if (lauf > 0.05 && nach < 1.6 && stark > 0.2 && Math.random() < dt * 70) w.fx.wirf(B.punkt(wuerfel(30, 1050), y - wuerfel(0, 120), 27, p), V(wuerfel(-1, 1), wuerfel(-2, 3), 0), { farbe: wahl(FEUER), leben: 1, gross: 0.4 });
    if (nach >= 0 && !traf) { traf = true; ruck = E.geschafft ? 0.32 : 0.2; S.beule = T; S.wucht = E.geschafft ? 40 : 60; S.leuft = T - 0.3; if (!E.geschafft) S.aus = T + 0.15; for (const x of [150, 345, 540, 735, 930]) w.fx.schuss(B.punkt(x, rand + 12 + ((x - 540) / 540) ** 2 * 60, 28, p), { farben: E.geschafft ? [0x9fffd0, 0x7fe0ff, 0xffffff, ...FEUER] : FEUER, n: 60, tempo: 7, gross: 0.5, leben: 1.2, fall: E.geschafft ? -1.5 : 2 }); }
    if (E.geschafft) { nord.stelle(B, T, weich(0.35, 1.8, nach) * (0.92 + 0.08 * Math.sin(T * 2)), 1000); if (nach > 2.0 && nach < 5) kristallregen(w, B, dt, 18); if (nach > 1.9 && nach < 1.9 + dt * 1.5) for (const x of [240, 540, 840]) konfetti(w, B.punkt(x, 1100, 28, p), 22, [0x58ffb0, 0x7fe0ff, 0xb79bff, 0xffffff]); jubel(T); }
    else if (nach > 1.5 && !durch) { durch = true; for (const q of leute) w.b.wolke(leute.oben(q, V(0, 0, 0)).addScaledVector(B.vor, -1.5), B.hoch, 0.8, 9); }
    S.schritt(T); leute.schritt(T, { ducken: (T > ENDE - 2.2 && nach < 0.5) || (!E.geschafft && nach > 0 && nach < 2.3) ? 1 : 0, froh: E.geschafft ? ENDE + 0.7 : ENDE + 2.6 }); B.kamera(w, T, ruck);
  }, schilder: T => [...leute.schilder(), ...namen.schilder(T)] };
}

// ---------- Schatzschiff ----------
const WRACKHIMMEL = [0x07122e, 0x123a58, 0xd8a04a, 0.42, 0.9], SEIL = new THREE.MeshBasicMaterial({ color: 0xffe2a0 }); let seilform = null, hakenform = null;
const seile = () => new Herde([[seilform ??= new THREE.CylinderGeometry(1, 1, 1, 5, 1, true), SEIL]], MAX), haken = () => new Herde([[hakenform ??= t(Reif(0.5, 0.075, 16), 0xffffff), BUNTHELL, true]], MAX);
// Plätze unter dem Wrack, von der Mitte nach außen: [x, y, Richtung x, Richtung y, Größe der Rakete]. n: so viele sollen Platz haben
export function zugplaetze(n, [mx, my] = [540, 872]) { const je = n > 24 ? 13 : n > 11 ? 11 : n > 5 ? 9 : 5, gr = n > 24 ? 0.5 : n > 11 ? 0.62 : 0.8, breit = n > 5 ? 150 : 112; return Array.from({ length: n }, (_, i) => { const r = Math.floor(i / je), j = i % je, w = (j % 2 ? 1 : -1) * Math.ceil(j / 2) * (breit / (je - 1)) * PI / 180 + (r % 2 ? 0.1 : 0), l = 250 + r * gr * 120; return [mx + Math.sin(w) * l * 1.08, my + Math.cos(w) * l * 0.94, Math.sin(w), Math.cos(w), gr]; }); }
// Raketen an ihren Seilen zeichnen. b: wohin das Seil geht
class Zugwerk {
  constructor(g, B) { this.B = B; this.rak = zugraketen(MAX, { matt: BUNTMATT, licht: BUNTHELL }); this.seil = seile(); this.n = this.k = 0; this.c = V(0, 0, 0); this.d = V(0, 0, 0); this.z = new THREE.Quaternion(); g.add(this.seil.g, this.rak.g); }
  rakete(ort, dreh, gross, farbe) { this.rak.stell(this.n++, ort, gedreht(this.B, dreh, this.z), gross, farbe); }
  seilVon(a, b, dick = 0.03, lang = 1) { this.c.copy(b); this.d.copy(a).sub(b); const L = Math.max(0.01, this.d.length()) * lang; this.z.setFromUnitVectors(HOCH, this.d.normalize()); this.seil.stell(this.k++, this.c.addScaledVector(this.d, L / 2), this.z, dick, 0xffffff, L / dick); }
  fertig() { this.rak.fertig(this.n); this.seil.fertig(this.k); this.n = this.k = 0; }
}
const glanzt = (w, p, dt, viel = 20) => { if (Math.random() < dt * viel) w.fx.wirf(p, V(wuerfel(-1, 1), wuerfel(-1, 1), 0), { farbe: wahl([0xffe27a, 0xffc24a, 0xffffff]), leben: wuerfel(0.5, 1.1), gross: wuerfel(0.2, 0.4), fall: 0.4 }); };
// Wo am Rumpf ein Seil hängt: verteilt über die Unterseite
const anRumpf = (B, x, y, px, sx, aus) => B.punkt(x + sx * px * 3.1, y + px * (1.0 - 0.35 * sx * sx), 27, aus);
export function* wrackAuftakt(m, w) {
  const g = new THREE.Group(), B = new Blick(), leute = yield* zuschauer(m, g, B), W = schatzschiff(), wort = chatwort(g, B, m.ereignis.wort), p = V(0, 0, 0); g.add(W.g); yield;
  const toene = partitur([[0.3, 'knarzt', { staerke: 0.7 }], [2.0, 'knarzt', { staerke: 0.9, tempo: 0.85 }], [3.25, 'aufsetzen', { staerke: 0.6, tempo: 0.8 }], [3.4, 'fund', { staerke: 0.9 }], [WORT, 'gabe_nett', { staerke: 0.5 }]]);
  return { g, wo: 0, himmel: WRACKHIMMEL, akte: [[0.6, 'staunen'], [3.5, 'freude'], [WORT + 0.3, 'freude']], schritt(T, dt) {
    // Es kommt riesig von rechts ins Bild, dreht sich langsam, und für einen Augenblick geht das Tor auf
    toene(T); const u = weich(0, 3.0, T), weg = weich(4.3, 5.0, T), px = misch(misch(128, 92, u), 66, weg), x = misch(1620, 540, u) + Math.sin(T * 0.8) * 10, y = misch(misch(850, 965, u), 850, weg) + Math.sin(T * 1.1) * 8, auf = weich(3.2, 3.6, T) * (1 - weich(4.2, 4.6, T)) * 0.75; lege(W.g, B, x, y, 27, px, p); W.stelle(T, { auf, neig: misch(-0.3, 0.02, u), roll: (1 - u) * 0.9, zittern: T > 3.1 && T < 3.5 ? 1 : 0 });
    if (auf > 0.1) { p.copy(W.luke); W.leib.localToWorld(p); glanzt(w, p, dt, 90); } leute.schritt(T, { ducken: T > 0.3 && T < 2.4 ? 0.6 : 0, froh: WORT }); wort(T, w); B.kamera(w, T, T > 3.2 && T < 3.5 ? 0.05 : 0);
  }, schilder: () => leute.schilder() };
}
export function* wrackSammeln(m, w) {
  const g = new THREE.Group(), B = new Blick(), E = m.ereignis, leute = yield* zuschauer(m, g, B), W = schatzschiff(), Z = new Zugwerk(g, B), ring = haken(), namen = new Namen(B, { tabu: [540, 850, 130], oben: 960, unten: 1240, steigt: 0.06 }); g.add(W.g, ring.g); yield;
  const FLUG = 0.95, p = V(0, 0, 0), a = V(0, 0, 0), b = V(0, 0, 0), farbe = new THREE.Color(), LEER = new THREE.Color(0xffd98a); let soll = [], ruck = 0, X = 540, Y = 852, knarzt = 2.5; const felder = [];
  const ordne = l => { const n = Math.min(MAX, Math.max(E.ziel || 1, l.length)); if (n === soll.length) return; soll = zugplaetze(n); soll.forEach((q, i) => { felder[i] ??= [...q.slice(0, 4), 0]; }); }, A = new Anmeldung(E, w, namen, { flug: FLUG, neu: ordne, wo: s => { const [x, y, sx, , gr] = soll[s.i]; return [x + sx * 46, y + gr * 74 + 16]; } }).beginne();
  return { g, wo: 0, himmel: WRACKHIMMEL, akte: A.akte, laenger(d, x) { A.laenger(x); }, mit(q) { A.mit(q); }, schritt(T, dt) {
    ruck = Math.max(0, ruck - dt * 0.5); const q = A.schritt(T, (s, n) => { const f = felder[s.i]; hoer('haken', { staerke: 0.7, tempo: LEITER[Math.min(9, n % 10)], x: f[2] * 0.7 }); schau(w, anRumpf(B, X, Y, 62, f[2], a), [0xffffff, BUNT[s.i % 6]], 16, 2.2); }, () => schau(w, B.punkt(540, 1120, 25, a), [0xffd75e, 0xffffff, 0x9fe4ff], 170, 9, { gross: 0.5, leben: 1.2, fall: 1.2 }), () => { hoer('flotte', { staerke: 0.9 }); hoer('knarzt', { in: 0.5, staerke: 1, tempo: 0.8 }); ruck = 0.2; }), halt = klemm(A.n / Math.max(1, E.ziel || 1)), zieht = weich(0, 1, q);
    if (T > knarzt) { knarzt = T + 6.4; hoer('knarzt', { staerke: 0.45, tempo: 0.9 + los(T) * 0.2 }); }
    // Ohne Seile treibt es hin und her, mit jedem Seil liegt es ruhiger
    X = 540 + Math.sin(T * 0.55) * misch(80, 14, halt); Y = 852 + Math.sin(T * 1.1) * 9 + zieht * (26 + 10 * Math.sin(q * 5.4)); lege(W.g, B, X, Y, 27, 62, p); W.stelle(T, { neig: Math.sin(T * 0.4) * 0.12 * (1 - halt), zittern: zieht, roll: Math.sin(T * 0.33) * 0.16 * (1 - halt) });
    const folgt = 1 - Math.exp(-dt * 7); let n = 0; soll.forEach((s, i) => { const f = felder[i]; for (let k = 0; k < 5; k++) f[k] += (s[k] - f[k]) * folgt; const l = A.l[i], da = l && T >= l.ab + FLUG; if (da) return; const an2 = 0.4 + 0.6 * Math.max(0, Math.sin(T * 3.2 - i * 0.5)) ** 3, hin = Math.sin(T * 1.4 + i) * 0.16; B.punkt(f[0] + hin * 60, f[1], 30.5, a); ring.stell(n, a, B.dreh, f[4] * 0.52); ring.m[0].setColorAt(n++, farbe.copy(LEER).multiplyScalar(an2)); if (!l) Z.seilVon(a, anRumpf(B, X, Y, 62, f[2], b), 0.018, 0.96); }); ring.fertig(n);
    for (const s of A.l) { const u = klemm((T - s.ab) / FLUG), f = felder[s.i]; if (u <= 0 || !f) continue; let dreh = wohin(f[2], f[3]); const straff = u >= 1 ? Math.sin(T * (q > 0 ? 7 : 3.2) + s.i * 0.8) * (q > 0 ? 7 : 3) : 0; B.punkt(f[0] + f[2] * straff, f[1] + f[3] * (straff + zieht * 12), B.weit - 3.4, a); if (u < 1) { planetVon(leute, s, B, b); const e = weich(0, 1, u); b.lerp(a, e).addScaledVector(B.hoch, Math.sin(u * PI) * 0.7); a.copy(b); dreh = u < 0.7 ? 0 : misch(0, dreh, (u - 0.7) / 0.3); } Z.rakete(a, dreh, f[4] * (0.4 + 0.6 * Math.min(1, u * 2.5)), BUNT[s.i % 6]); if (u >= 1) Z.seilVon(a, anRumpf(B, X, Y, 62, f[2], b)); if (q > 0 && Math.random() < dt * 8) w.fx.wirf(a, V(f[2] * 1.5, -1.6, 0), { farbe: wahl(FEUER), leben: 0.5, gross: 0.26 }); } Z.fertig();
    leute.schritt(T, { ducken: 0, froh: q > 0 ? A.ende : A.froh(T) }); B.kamera(w, T, ruck * 0.4);
  }, schilder: T => [...leute.schilder(), ...namen.schilder(T)] };
}
export function* wrackFinale(m, w) {
  const g = new THREE.Group(), B = new Blick(), E = m.ereignis, leute = yield* zuschauer(m, g, B), W = schatzschiff(), Z = new Zugwerk(g, B), ENDE = m.dauer - 5.6, LOS = ENDE + 1.6, namen = new Namen(B, { tabu: [540, 860, 130], oben: 960, unten: 1246, steigt: 0 }), fracht = frachtstuecke(40, BUNTMATT), jubel = E.geschafft ? geschafft(g, B, ENDE + 2.0, 1090) : null; g.add(W.g, fracht.g); yield;
  const FLUG = 0.95, p = V(0, 0, 0), a = V(0, 0, 0), b = V(0, 0, 0), q3 = new THREE.Quaternion(), eu = new THREE.Euler(), stueck = []; let plaetze = [], ruck = 0, da = false, riss = false;
  const A = new Auftritte(E, namen, ENDE, { von: 0.9, bis: ENDE - 2.2, flug: FLUG, neu: l => { plaetze = zugplaetze(Math.max(1, l.length)); }, wo: s => { const [x, y, sx, , gr] = plaetze[s.i]; return [x + sx * 70, y + gr * 74 + 16]; }, mischen: false });
  for (const s of A.l) s.ab -= 0;
  const PULS = 1.15, toene = partitur([[0.3, 'knarzt', { staerke: 0.6 }], ...Array.from({ length: 6 }, (_, i) => [ENDE - 0.35 - (5 - i) * PULS * 1.5, 'knarzt', { staerke: 0.35 + 0.1 * i, tempo: 0.85 + 0.06 * i }]), [ENDE - 2.4, 'spannung', { staerke: 0.6 }], ...(E.geschafft ? [[ENDE, 'einschlag', { staerke: 0.9 }], [ENDE + 0.1, 'kiste'], [ENDE + 0.35, 'fund'], [ENDE + 0.9, 'kristall'], [ENDE + 1.5, 'kristall'], [ENDE + 2.0, 'fanfare', { staerke: 0.9 }], [ENDE + 2.7, 'kristall']] : [[ENDE, 'haken', { staerke: 1, tempo: 0.6 }], [ENDE + 0.08, 'flitzer', { staerke: 0.8 }], [ENDE + 1.3, 'knarzt', { staerke: 0.6, tempo: 0.75 }]])]);
  return { g, wo: 0, himmel: WRACKHIMMEL, akte: [[0.2, 'staunen'], ...(E.geschafft ? [[ENDE + 0.1, 'feier']] : [[ENDE + 0.1, 'flattern'], [ENDE + 2.6, 'freude']])], mit(q) { A.mit(q, w.T); }, schritt(T, dt) {
    toene(T); const nach = T - ENDE, n = A.l.filter(s => T > s.ab + FLUG).length, voll = klemm(n / Math.max(3, A.l.length)), takt = nach < 0 ? Math.max(0, Math.sin((T - ENDE) / PULS * 2 * PI - PI / 2)) ** 2 : 0, px = misch(62, 84, weich(2, ENDE, T)) * (1 + 0.02 * takt); ruck = Math.max(0, ruck - dt * 0.7);
    let x = 540 + Math.sin(T * 0.7) * misch(50, 8, voll), y = misch(842, 868, voll) + takt * 16 * voll, neig = Math.sin(T * 0.6) * 0.1 * (1 - voll), auf = weich(ENDE - 2, ENDE - 0.1, T) * 0.1 * voll, fort = 0; if (E.geschafft && nach > 0) { auf = plopp(nach / 0.28); y -= 26 * Math.exp(-nach * 3) * Math.sin(nach * 14); } if (!E.geschafft && nach > 0) { const s = klemm(nach / 0.5); fort = weich(0.9, 4.0, nach); auf = 0.1 * (1 - s); y -= 70 * Math.sin(s * PI / 2) * (1 - 0.4 * fort) + 60 * fort; x += fort * 1050; neig += 0.25 * Math.sin(nach * 3) * Math.exp(-nach * 0.7) + fort * 0.5; }
    W.g.visible = fort < 1; lege(W.g, B, x, y, 27, px, p); W.stelle(T, { auf, neig, zittern: nach < 0 ? 0.4 + voll * (0.6 + takt) : Math.exp(-nach * 3) * 2, roll: fort * 1.2 }); p.copy(W.luke); W.leib.localToWorld(p);
    if (nach < 0 && auf > 0.02) glanzt(w, p, dt, 30); if (nach < 0 && takt > 0.6 && voll > 0.3 && Math.random() < dt * 26) w.fx.wirf(B.punkt(x + wuerfel(-240, 240), y + wuerfel(-20, 60), 25.5, a), V(wuerfel(-2, 2), wuerfel(-1, 2), 0), { farbe: wahl([0xffe27a, 0xffffff, 0xffa02e]), leben: 0.4, gross: 0.3, fall: 5 });
    // Das Tor springt auf, und alles fliegt heraus
    if (nach >= 0 && !da) { da = true; if (E.geschafft) { ruck = 0.4; for (let i = 0; i < 34; i++) stueck.push({ kiste: i < 14, i, p: p.clone(), v: V(wuerfel(-5.5, 5.5), wuerfel(1.5, 8.5), wuerfel(0.5, 3)), g: i < 14 ? wuerfel(0.34, 0.55) : wuerfel(0.3, 0.5), d: wuerfel(0, 6), s: wuerfel(2, 6), ab: T + los(i) * 0.5 }); w.fx.schuss(p, { farben: [0xffe27a, 0xffc24a, 0xffffff, 0x7fe8ff], n: 260, tempo: 11, gross: 0.55, leben: 1.4, fall: 1.6 }); for (let i = 0; i < 40; i++) w.b.kr.wirf(p, V(wuerfel(-7, 7), wuerfel(-1, 8), wuerfel(0, 4)), { g: wuerfel(1.2, 2.6), leben: wuerfel(1.4, 2.4), fall: 7, farbe: wahl(KRISTALL), dreh: 6 }); } else { ruck = 0.14; riss = true; for (const s of A.l.slice(0, 20)) { const f = plaetze[s.i]; schau(w, B.punkt(misch(x, f[0], 0.5), misch(y + 40, f[1], 0.5), 29, a), [0xffe2a0, 0xffffff], 7, 2.6, { fall: 3 }); } } }
    for (const s of stueck) { const u = T - s.ab; if (u < 0 || u > 4) continue; a.copy(s.p).addScaledVector(s.v, u).addScaledVector(B.hoch, -3.6 * u * u); q3.setFromEuler(eu.set(s.d + u * s.s, s.d * 2 + u * s.s * 0.7, u * 2)); const k = s.g * Math.min(1, u * 6) * (1 - weich(3.2, 4, u)); s.kiste ? fracht.kiste(a, q3, Math.max(0.001, k), s.i) : fracht.stein(a, q3, Math.max(0.001, k), s.i); } fracht.fertig();
    // Raketen an ihren Seilen. Am Ende lassen alle los und fliegen heim
    const heim = weich(E.geschafft ? 3.2 : 2.6, 5.2, nach), lose = E.geschafft ? weich(LOS - 0.4, LOS, T) : riss ? 1 : 0; for (const s of A.l) { const u = klemm((T - s.ab) / FLUG), f = plaetze[s.i]; if (u <= 0 || !f) continue; let dreh = wohin(f[2], f[3]); const zug = (takt * 15 + Math.sin(T * 7 + s.i * 0.8) * 3) * (1 - lose), prall = riss ? Math.sin(klemm(nach / 1.1) * PI) * 34 : 0; B.punkt(f[0] + f[2] * (zug + prall), f[1] + f[3] * (zug + prall), B.weit - 3.4, a);
      if (u < 1) { planetVon(leute, s, B, b); const e = weich(0, 1, u); b.lerp(a, e).addScaledVector(B.hoch, Math.sin(u * PI) * 0.7); a.copy(b); dreh = u < 0.7 ? 0 : misch(0, dreh, (u - 0.7) / 0.3); } else if (!s.da) { s.da = true; hoer('haken', { staerke: 0.55, tempo: LEITER[s.i % 10], x: f[2] * 0.7 }); schau(w, anRumpf(B, x, y, px, f[2], b), [0xffffff, BUNT[s.i % 6]], 12, 2); }
      if (lose > 0) { dreh += riss ? Math.sin(Math.min(1, nach) * PI * 2) * 0.8 * (s.i % 2 ? 1 : -1) : Math.sin(Math.max(0, T - LOS) * 2.6) * (s.i % 2 ? 1 : -1) * 0.7 * (1 - heim); a.addScaledVector(B.hoch, Math.abs(Math.sin(T * 4 + s.i)) * 0.16); if (heim > 0) { dreh = misch(dreh, PI, Math.min(1, heim * 3)); a.addScaledVector(B.hoch, -heim * 9).addScaledVector(B.rechts, f[2] * heim * 2); } }
      Z.rakete(a, dreh, f[4] * (0.35 + 0.65 * Math.min(1, u * 3)), BUNT[s.i % 6]); if (u >= 1 && lose < 1) Z.seilVon(a, anRumpf(B, x, y, px, f[2], b), 0.03, 1 - lose); } Z.fertig();
    if (E.geschafft && nach > 0.4 && nach < 4.4) kristallregen(w, B, dt, 17); if (E.geschafft && nach > 1.9 && nach < 1.9 + dt * 1.5) for (const k of [240, 540, 840]) konfetti(w, B.punkt(k, 1150, 28, a), 22, [0xffc928, 0xffe27a, 0x7fe8ff, 0xffffff]); jubel?.(T);
    leute.schritt(T, { ducken: !E.geschafft && nach > 0 && nach < 1.4 ? 0.6 : 0, froh: E.geschafft ? ENDE + 0.1 : ENDE + 2.8 }); B.kamera(w, T, ruck * 0.7);
  }, schilder: T => [...leute.schilder(), ...namen.schilder(T)] };
}

// ---------- Weltraumwal ----------
const WALHIMMEL = [0x060a30, 0x14408a, 0x35c8c0, 0.45, 0.88], FUTTER = [0xffe27a, 0x9fffd0, 0xff9fd8, 0x9fd8ff, 0xffb26a];
const atem = (w, p, dt, viel = 14) => { if (Math.random() < dt * viel) w.fx.wirf(p, V(wuerfel(-0.5, 0.5), wuerfel(0.4, 1.4), 0), { farbe: wahl([0x9fe8ff, 0xffffff, 0x7fc8ff]), leben: wuerfel(0.8, 1.6), gross: wuerfel(0.15, 0.32) }); };
// Den Wal hinstellen. nachLinks: Er schaut nach links. neig: Nase hoch (plus) oder runter
const stellWal = (W, B, x, y, tief, px, { nachLinks = false, neig = 0, dreh = -0.3 } = {}, p) => { lege(W.g, B, x, y, tief, px, p); W.g.rotateZ(nachLinks ? -neig : neig); W.g.rotateY(nachLinks ? PI - dreh : dreh); W.g.updateWorldMatrix(true, true); };
// Die Seite mit den Leuchtflecken zeigt zum Zuschauer, solange er nach rechts schaut
export function* walAuftakt(m, w) {
  const g = new THREE.Group(), B = new Blick(), leute = yield* zuschauer(m, g, B), n = klemm(m.ereignis.ziel || 8, 6, MAX), W = raumwal(n), wort = chatwort(g, B, m.ereignis.wort), p = V(0, 0, 0), a = V(0, 0, 0); g.add(W.g); yield;
  const toene = partitur([[0.15, 'walruf', { staerke: 0.9 }], [3.45, 'magen', { staerke: 0.9 }], [4.05, 'walruf', { staerke: 0.5, tempo: 1.3 }], [WORT, 'gabe_nett', { staerke: 0.5 }]]);
  return { g, wo: 0, himmel: WALHIMMEL, akte: [[0.3, 'staunen'], [3.6, 'freude'], [WORT + 0.3, 'freude']], schritt(T, dt) {
    toene(T); let maul = 0;
    if (T < 2.1) { const u = T / 2.1; stellWal(W, B, misch(2150, -1500, u), 930 + Math.sin(u * PI) * 40, 20, 265, { nachLinks: true, neig: Math.sin(u * 5) * 0.06, dreh: -0.12 }, p); }           // riesig, einmal ganz dicht vorbei
    else { const u = weich(2.15, 3.5, T), weg = weich(4.3, 5.0, T); maul = weich(3.9, 4.2, T) * (1 - weich(4.5, 4.8, T)); stellWal(W, B, misch(-460, 560, u) + Math.sin(T * 0.7) * 10, misch(misch(1130, 965, u), 822, weg) + Math.sin(T * 1.2) * 9, 26, misch(96, 54, weg), { neig: (1 - u) * 0.3 + maul * 0.1 }, p); }
    W.stelle(T, { maul, schwung: T < 3 ? 1.4 : 0.8, dicke: T > 3.4 && T < 4 ? 1 + 0.035 * Math.sin(T * 26) : 1 }); atem(w, a.copy(p).addScaledVector(B.rechts, wuerfel(-3, 3)), dt, 20); leute.schritt(T, { ducken: T > 0.2 && T < 2 ? 1 : 0, froh: WORT }); wort(T, w); B.kamera(w, T, T < 1.9 ? 0.06 * Math.sin(T / 1.9 * PI) : 0);
  }, schilder: () => leute.schilder() };
}
// Futter fliegt vom Planeten ins Maul. liste: [{ i, q, ab }]
function fuettere(w, B, leute, W, futter, liste, T, dt, flug, angekommen) { const maul = W.maulort ??= V(0, 0, 0), a = V(0, 0, 0), q = new THREE.Quaternion(); maul.copy(MAUL); W.leib.localToWorld(maul); let n = 0, offen = 0; for (const s of liste) { const u = (T - s.ab) / flug; if (u <= 0) continue; if (u >= 1) { if (!s.gefressen) { s.gefressen = s.da = true; angekommen(s); } continue; } offen = Math.max(offen, weich(0.35, 0.75, u)); planetVon(leute, s, B, a); const e = weich(0, 1, u); for (let k = 0; k < 3; k++) { const v = Math.max(0, e - k * 0.045), o = a.clone().lerp(maul, v).addScaledVector(B.hoch, Math.sin(v * PI) * 1.5).addScaledVector(B.rechts, Math.sin(v * PI) * (los(s.i + 11) - 0.5) * 5 + Math.sin(T * 9 + k * 2) * 0.12); futter.stell(n++, o, gedreht(B, T * 4 + k, q), (0.3 - k * 0.07) * (1 - 0.45 * weich(0.8, 1, u)), FUTTER[(s.i + k) % 5]); } } futter.fertig(n); return offen; }
export function* walSammeln(m, w) {
  const g = new THREE.Group(), B = new Blick(), E = m.ereignis, leute = yield* zuschauer(m, g, B), platz = klemm(E.ziel || 1, 6, MAX), W = raumwal(platz), futter = sternchen(40), namen = new Namen(B, { tabu: [540, 900, 120], oben: 1035, unten: 1240, steigt: 0.06 }); g.add(W.g, futter.g); yield;
  const FLUG = 1.0, p = V(0, 0, 0), a = V(0, 0, 0), satt = Array(platz).fill(-9), hat = Array(platz).fill(false); let maul = 0, ruck = 0, singt = 5, schluckt = -9;
  // Mehr Leute als nötig lassen die Flecken noch einmal aufleuchten. Sind weniger als sechs nötig, gehören jeder Person mehrere
  const flecken = i => { const z = Math.max(1, E.ziel || 1); if (i >= z) return [i % platz]; const l = []; for (let k = Math.floor(i * platz / z); k < Math.floor((i + 1) * platz / z); k++) l.push(k); return l.length ? l : [i % platz]; }, A = new Anmeldung(E, w, namen, { flug: FLUG, wo: s => [150 + ((s.i * 0.618) % 1) * 780, 1030 + (s.i % 4) * 58] }).beginne();
  return { g, wo: 0, himmel: WALHIMMEL, akte: A.akte, laenger(d, x) { A.laenger(x); }, mit(q) { A.mit(q); }, schritt(T, dt) {
    ruck = Math.max(0, ruck - dt * 0.5); const q = A.schritt(T, () => {}, () => { schau(w, B.punkt(540, 1060, 25, a), [0x9fffd0, 0xffffff, 0xffe27a], 170, 9, { gross: 0.5, leben: 1.2, fall: 1.2 }); }, () => { hoer('walruf', { in: 0.3, staerke: 0.9 }); ruck = 0.12; }), eifrig = weich(0, 1.2, q);
    if (T > singt) { singt = T + 9; if (q < -4) hoer(T % 2 < 1 ? 'walruf' : 'magen', { staerke: 0.4, tempo: 0.9 + los(T) * 0.3 }); }
    stellWal(W, B, 560 + Math.sin(T * 0.45) * 34, 896 + Math.sin(T * 1.1) * 11 - eifrig * 10, 26, 64, { neig: Math.sin(T * 0.6) * 0.05 + maul * 0.06 + eifrig * 0.1 * Math.sin(q * 3), dreh: -0.3 + Math.sin(T * 0.37) * 0.08 }, p);
    const will = fuettere(w, B, leute, W, futter, A.l, T, dt, FLUG, s => { schluckt = T; for (const f of flecken(s.i)) { satt[f] = T; hat[f] = true; } hoer('happs', { staerke: 0.7, tempo: LEITER[A.n % 10] * 0.9 }); schau(w, W.maulort, [FUTTER[s.i % 5], 0xffffff], 14, 2.2); }); maul += (Math.max(will, eifrig * 0.6 * Math.max(0, Math.sin(q * 3))) - maul) * Math.min(1, dt * 12);
    W.stelle(T, { maul, schwung: 0.8 + eifrig * 0.8, dicke: 1 + 0.05 * Math.exp(-(T - schluckt) * 4), auge: A.voll >= 0 && (T - A.voll) % 6 < 1.6 ? 0.85 : 0, hell: i => hat[i] ? 0.75 + Math.exp(-(T - satt[i]) * 2) : 0.12 * Math.max(0, Math.sin(T * 2.6 - i * 0.6)) ** 4, farbe: i => hat[i] ? FUTTER[i % 5] : 0x8fb8ff });
    atem(w, a.copy(p).addScaledVector(B.rechts, wuerfel(-3, 3)), dt); leute.schritt(T, { ducken: 0, froh: q > 0 ? A.ende : A.froh(T) }); B.kamera(w, T, ruck * 0.4);
  }, schilder: T => [...leute.schilder(), ...namen.schilder(T)] };
}
export function* walFinale(m, w) {
  const g = new THREE.Group(), B = new Blick(), E = m.ereignis, leute = yield* zuschauer(m, g, B), viele = klemm(Math.max(E.ziel || 1, E.geschafft ? E.dabei.length : 0), 6, MAX), W = raumwal(viele), futter = sternchen(60), ENDE = m.dauer - 5.6, namen = new Namen(B, { tabu: [540, 900, 120], oben: 1035, unten: 1246, steigt: 0.05 }), jubel = E.geschafft ? geschafft(g, B, ENDE + 2.6, 1172) : null; g.add(W.g, futter.g); yield;
  const FLUG = 0.9, p = V(0, 0, 0), a = V(0, 0, 0), satt = Array(viele).fill(-9), hat = Array(viele).fill(false), A = new Auftritte(E, namen, ENDE, { flug: FLUG, von: 1.6, bis: ENDE - 2.5, wo: s => [150 + ((s.i * 0.618) % 1) * 780, 1030 + (s.i % 4) * 58] }); for (const s of A.l) s.ab -= FLUG; let maul = 0, ruck = 0, schluckt = -9, voll = 0, blies = false, reich = 0;
  const toene = partitur([[0.3, 'walruf', { staerke: 0.5, tempo: 1.15 }], ...(E.geschafft ? [[ENDE - 1.5, 'spannung', { staerke: 0.5, tempo: 1.4 }], [ENDE - 0.05, 'blas', { staerke: 1 }], [ENDE + 0.5, 'kristall'], [ENDE + 1.2, 'kristall'], [ENDE + 1.5, 'walruf', { staerke: 0.9, tempo: 1.2 }], [ENDE + 2.6, 'fanfare', { staerke: 0.9 }], [ENDE + 3.2, 'kristall']] : [[ENDE - 0.1, 'magen', { staerke: 1 }], [ENDE + 1.2, 'walruf', { staerke: 0.7, tempo: 0.85 }]])]);
  return { g, wo: 0, himmel: WALHIMMEL, akte: [[0.2, 'staunen'], ...(E.geschafft ? [[ENDE + 0.1, 'feier']] : [[ENDE + 0.3, 'freude']])], mit(q) { A.mit(q, w.T); }, schritt(T, dt) {
    toene(T); const nach = T - ENDE, hol = E.geschafft ? weich(-1.5, -0.1, nach) * (1 - weich(0, 0.9, nach)) : 0; ruck = Math.max(0, ruck - dt * 0.5); voll += (A.l.filter(s => s.da).length / Math.max(1, A.l.length) - voll) * Math.min(1, dt * 3);
    // Satt und glücklich dreht er am Ende eine Runde. Hungrig zieht er weiter und winkt mit der Fluke
    let x = 560 + Math.sin(T * 0.45) * 26, tief = E.geschafft ? weich(-1.7, -0.3, nach) * (1 - weich(1.9, 3.0, nach)) : 0, y = 900 + Math.sin(T * 1.1) * 10 + hol * 20 + tief * 190,          // Vor der Fontäne taucht er ab, sonst wäre sie oben nicht zu sehen
      px = 66 + 6 * voll * (E.geschafft ? 1 : 0), neig = Math.sin(T * 0.6) * 0.05 - hol * 0.14, fort = 0; if (E.geschafft && nach > 2.6) { const u = weich(2.6, 5.4, nach), r = u * 2 * PI; x += Math.sin(r) * 120; y -= (1 - Math.cos(r)) * 26; neig += Math.sin(r) * 0.28; } if (!E.geschafft && nach > 0.9) { fort = klemm((nach - 0.9) / 3.6) ** 1.7; x += fort * 1250; y -= fort * 120; neig += 0.12 * fort; }
    W.g.visible = fort < 1; stellWal(W, B, x, y, 26, px, { neig, dreh: -0.3 + Math.sin(T * 0.37) * 0.08 - fort * 0.35 }, p);
    const will = fuettere(w, B, leute, W, futter, A.l, T, dt, FLUG, s => { schluckt = T; const l = viele > A.l.length ? [] : [s.i % viele]; if (!l.length) for (let k = Math.floor(s.i * viele / Math.max(A.l.length, E.ziel || 1)); k < Math.max(Math.floor((s.i + 1) * viele / Math.max(A.l.length, E.ziel || 1)), Math.floor(s.i * viele / Math.max(A.l.length, E.ziel || 1)) + 1); k++) l.push(k % viele); for (const f of l) { satt[f] = T; hat[f] = true; } hoer('happs', { staerke: 0.65, tempo: LEITER[s.i % 10] * 0.9 }); schau(w, W.maulort, [FUTTER[s.i % 5], 0xffffff], 14, 2.2); }); maul += (Math.max(will, !E.geschafft && nach > -0.2 && nach < 0.9 ? 0.8 : 0) - maul) * Math.min(1, dt * 12); if (E.geschafft && nach > -0.4) hat.fill(true);
    W.stelle(T, { maul: nach > -1 && E.geschafft ? 0 : maul, schwung: fort > 0 ? 1.7 : nach > 1.4 ? 1.5 : 0.8, dicke: 1 + 0.05 * Math.exp(-(T - schluckt) * 4) + (E.geschafft ? 0.08 * voll + 0.16 * hol : 0), auge: E.geschafft && (hol > 0.2 || nach > 0.5) ? 1 : 0, hell: i => hat[i] ? 0.7 + Math.exp(-(T - satt[i]) * 2) + (E.geschafft && nach > -0.3 ? 0.3 * Math.sin(T * 6 - i * 0.5) : 0) : 0.1, farbe: i => hat[i] ? FUTTER[i % 5] : 0x8fb8ff });
    atem(w, a.copy(p).addScaledVector(B.rechts, wuerfel(-3, 3)), dt);
    // Die Fontäne: erst steil nach oben, dann regnet es über alle
    if (E.geschafft && nach > 0 && nach < 2.1) { if (!blies) { blies = true; ruck = 0.3; } a.copy(BLASLOCH); W.leib.localToWorld(a); reich += dt * 46; while (reich > 1) { reich--; w.b.kr.wirf(a, V(wuerfel(-3.4, 3.4), wuerfel(5, 9.5), wuerfel(-1, 3)), { g: wuerfel(1.1, 2.4), leben: wuerfel(1.5, 2.5), fall: 6.5, farbe: wahl(KRISTALL), dreh: 6 }); } for (let k = 0; k < 4; k++) w.fx.wirf(a, V(wuerfel(-1.6, 1.6), wuerfel(5, 10), wuerfel(-0.5, 1)), { farbe: wahl([0x9fe8ff, 0xffffff, 0xffe27a]), leben: wuerfel(0.7, 1.4), gross: wuerfel(0.3, 0.6), fall: 5 }); }
    if (E.geschafft && nach > 0.9 && nach < 4.8) kristallregen(w, B, dt, 24); if (E.geschafft && nach > 1.9 && nach < 1.9 + dt * 1.5) for (const k of [240, 540, 840]) konfetti(w, B.punkt(k, 1150, 28, a), 20, [0x9fffd0, 0x9fd8ff, 0xffe27a, 0xffffff]); jubel?.(T);
    leute.schritt(T, { ducken: 0, froh: E.geschafft ? ENDE + 0.2 : ENDE + 1.4 }); B.kamera(w, T, ruck * 0.7);
  }, schilder: T => [...leute.schilder(), ...namen.schilder(T)] };
}
