// Kamerafahrten vor einem einzelnen Planeten: Jeder Halt bekommt eine andere, reihum. Mal kreist die Kamera von links heran, mal sinkt sie von oben herab, mal steht sie tief am Boden,
// mal stößt sie schnell vor und hält dann inne. Der Planet ist dabei ganz im Bild. Nur bei manchen Fahrten (nah) geht es in dem Augenblick, um den es geht, für gut eine Sekunde dicht heran.
import { V, PI } from './bausteine.js';
import { klemm, misch, weich } from './huhn.js';
import { istAussen } from './aussen.js';
import { fahrtVon } from './vielfalt.js';

// gier: von wo bis wo sie um den Planeten schwenkt (Bogenmaß, minus: von links, dort verdeckt die Rakete nichts), nick: höher (plus) oder tiefer als sonst, weit: Abstand, 1 wie gewohnt.
// roll: schräg gehalten, linse: Blickwinkel in Grad (30 wie gewohnt, größer: weit und räumlich, kleiner: wie durchs Fernglas; der Planet bleibt gleich groß), hand: wie unruhig sie gehalten wird, nah: Nahaufnahme, lauf: wie die Fahrt über die Zeit verteilt ist
export const FAHRTEN = [
  { gier: [-0.52, 0.1], nick: [0.03, 0], weit: [1.03, 1], roll: [-0.05, 0.01], linse: [30, 27], hand: 0.8 },
  { gier: [0.08, -0.26], nick: [0.44, 0], weit: [1.08, 0.98], roll: [0.02, -0.02], linse: [30, 33], hand: 0.5, lauf: 'frueh' },
  { gier: [-0.3, -0.12], nick: [-0.02, 0.06], weit: [1.18, 0.97], roll: [0.07, 0], linse: [34, 30], hand: 1.7, lauf: 'stoss', nah: 1 },
  { gier: [-0.42, -0.14], nick: [-0.2, -0.08], weit: [1.02, 0.99], roll: [0.06, 0.02], linse: [41, 37], hand: 1.2 },
  { gier: [0.1, -0.5], nick: [0.06, -0.04], weit: [0.98, 1.03], roll: [0, 0.03], linse: [26, 26], hand: 1, nah: 0.8 },
  { gier: [-0.16, -0.06], nick: [0.02, 0.05], weit: [1, 1], roll: [-0.03, 0.02], linse: [23, 40], hand: 0.6 },
  { gier: [-0.68, 0.14], nick: [0.12, -0.02], weit: [1.04, 1], roll: [0.05, -0.03], linse: [35, 30], hand: 0.8, lauf: 'spaet' },
  { gier: [-0.36, -0.2], nick: [0.05, 0.02], weit: [1.05, 1], roll: [-0.06, 0], linse: [28, 28], hand: 1.9, nah: 1.1 },
  { gier: [-0.34, 0.06], nick: [0.24, 0.36], weit: [1.06, 1.02], roll: [0.05, -0.04], linse: [25, 25], hand: 0.7 },
  { gier: [0.06, -0.58], nick: [-0.17, 0.27], weit: [1.04, 1.02], roll: [0.06, -0.04], linse: [37, 28], hand: 0.7 },
  { gier: [-0.16, -0.24], nick: [-0.21, 0.3], weit: [1, 1.05], roll: [0, 0.01], linse: [38, 29], hand: 0.4, lauf: 'spaet' },
  { gier: [-0.5, -0.28], nick: [0.16, 0.03], weit: [1.18, 0.97], roll: [-0.08, 0.01], linse: [25, 34], hand: 1.5, lauf: 'stoss', nah: 0.9 },
  { gier: [-0.06, -0.6], nick: [0.02, 0.2], weit: [1.01, 1.05], roll: [0.02, -0.06], linse: [30, 36], hand: 0.9, lauf: 'hin' },
  { gier: [-0.38, -0.02], nick: [-0.1, 0.15], weit: [1, 1.03], roll: [0.03, -0.03], linse: [27, 34], hand: 1.3, lauf: 'dann', nah: 0.9 },
];
export const STILL = { gier: 0, nick: 0, weit: 1, roll: 0, linse: 30, hand: 1 };
let naechste = 0; export const neueFahrt = nr => fahrtVon(FAHRTEN, nr ?? naechste++);
// Über die Zeit: gleichmäßig, erst zügig und dann ruhig, erst ruhig und dann zügig, ein schneller Vorstoß, nach dem sie fast stehen bleibt, einmal hin und wieder zurück, oder sie wartet und zieht dann herum
const LAUF = { sanft: p => misch(p, weich(0, 1, p), 0.7), frueh: p => 1 - Math.pow(1 - p, 2.2), spaet: p => misch(p, Math.pow(weich(0, 1, p), 1.6), 0.85), stoss: p => 0.82 * weich(0.04, 0.3, p) + 0.18 * p, hin: p => Math.sin(p * PI) ** 2, dann: p => 0.12 * p + 0.88 * weich(0.42, 0.96, p) };
// Kurz näher heran, sobald es passiert, und wieder zurück
const ruck = q => weich(-0.14, 0.14, q) * (1 - weich(0.55, 1.7, q));
// f: die Fahrt, zeit: Sekunden seit Beginn des Halts, je: wie lange er dauert, punkte: wann etwas passiert, menge: 0 bis 1, wie sehr die Fahrt gilt
export function fahrt(f, zeit, je, punkte = [], menge = 1) {
  const p = klemm((zeit + 0.2) / Math.max(1.5, je - 0.2)), u = LAUF[f.lauf ?? 'sanft'](p), nah = Math.max(0, ...punkte.map(t => ruck(zeit - t))), m = klemm(menge);
  return { gier: m * misch(...f.gier, u), nick: m * misch(...f.nick, u), weit: Math.max(0.94, misch(1, misch(...f.weit, u) * (1 - 0.06 * nah), m)), roll: m * misch(...f.roll, u), linse: misch(30, misch(...f.linse, u), m), hand: misch(1, f.hand, m) };
}
// Nahaufnahme: 0 bis 1, wie dicht sie gerade dran ist. Nur beim letzten der Zeitpunkte, um die es geht, und nur, wenn danach noch Zeit für den ganzen Planeten bleibt
export const nahdran = (f, zeit, je, punkte = []) => { const t = punkte.at(-1); return !f?.nah || t === undefined || t > je - 1.7 ? 0 : f.nah * weich(-0.75, 0.05, zeit - t) * (1 - weich(0.95, 1.65, zeit - t)); };
export const zwischen = (a, b, u) => Object.fromEntries(Object.keys(STILL).map(k => [k, misch(a[k] ?? STILL[k], b[k] ?? STILL[k], u)]));
// Bei anderem Blickwinkel steht sie so viel näher oder weiter weg, dass der Planet gleich groß bleibt
export const BLICKWINKEL = 30, ausgleich = linse => Math.tan(BLICKWINKEL * PI / 360) / Math.tan(linse * PI / 360);
// Dreht die Kamera um den Punkt, auf den sie schaut
const v = V(0, 0, 0), r = V(0, 0, 0), HOCH = V(0, 1, 0);
export function schwenke(ort, ziel, { gier, nick, weit, linse = BLICKWINKEL }) { v.copy(ort).sub(ziel).applyAxisAngle(HOCH, gier); r.crossVectors(HOCH, v).normalize(); v.applyAxisAngle(r, -nick).multiplyScalar(weit * ausgleich(linse)); ort.copy(ziel).add(v); }
// Wie sehr darf die Kamera an dieser Station fahren? Bei etwas außerhalb des Planeten ist der Blick genau eingerichtet, beim großen Auftritt soll man vor allem das Neue sehen, und beim Besuch stehen zwei Planeten im Bild
// Sind mehrere Bauten nacheinander dran, bleibt sie weiter vorn: Dort steht immer der, um den es gerade geht
export const spielraum = (st, F) => st.gast || st.fort ? 0 : (st.ziele?.length > 1 ? 0.28 : 1) * (1 - 0.65 * (st.leer ?? 0)) * (1 - (F ? klemm(F.g * Object.entries(F.an).reduce((n, [k, y]) => n + (istAussen(k) ? y : 0), 0)) : 0));
