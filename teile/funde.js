// Fundstücke und Denkmäler der Reiseziele als Modelle. fundstueck(name) und denkmal(ziel) geben ein Objekt mit schritt(T), T wie beim Planeten.
// Die Modelle stehen in funde/. Wer etwas ändert: Bogen ansehen mit node test/bogen.mjs fund und node test/bogen.mjs denkmal
import { THREE, t, Kiste, Reif, Kugel, Kegel, Stern, Herz, Dreiecke } from './bausteine.js';
import { Bausatz, Vorrat, eckenVon } from './bausatz.js';
import { FUNDE01 } from './funde/funde01.js';
import { DENKMAL01 } from './funde/denkmal01.js';
import { FUNDE02 } from './funde/funde02.js';
import { DENKMAL02 } from './funde/denkmal02.js';
import { FUNDE08, DENKMAL08 } from './ziele.js';

export const FUNDE = { ...FUNDE01, ...FUNDE02, ...FUNDE08 }, DENKMAELER = { ...DENKMAL01, ...DENKMAL02, ...DENKMAL08 };
// Ziele, für die es noch keine eigenen Modelle gibt: fünf einfache Formen, bei jedem Namen immer dieselbe
const EINFACH = [b => b.glanz(t(Stern(), 0xffd23f, [0, 0, 0], [0, 0, 0], [0.5, 0.5, 0.6])), b => b.glanz(t(new THREE.OctahedronGeometry(0.5), 0x5ce1ff, [0, 0, 0], [0, 0, 0], [0.8, 1.15, 0.8])), b => b.glanz(t(Herz(), 0xff7ad0, [0, 0, 0], [0, 0, 0], [0.42, 0.42, 0.42])), b => b.glanz(t(Reif(0.4, 0.14, 20), 0x7bf0a8), t(Kugel(0.16, 1), 0xffd23f, [0, 0.48, 0])), b => b.glanz(t(Kiste(0.62, 0.62, 0.62, 0.1), 0xc3a4ff), t(Stern(), 0xffd23f, [0, 0, 0.36], [0, 0, 0], [0.24, 0.24, 0.2]))];
const einfach = name => EINFACH[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % 5], STERN = b => b.glanz(t(Stern(), 0xffc21f, [0, 1.1, 0], [0, 0, 0], [0.9, 0.9, 1.1]));
const vorrat = new Vorrat(5e5, eckenVon);
const plan = (k, bau) => vorrat.hole(k, () => { const b = new Bausatz(); bau(b); return b.fertig(); });
const modell = (k, bau) => { const g = new THREE.Group(), l = []; g.add(plan(k, bau).objekt(l)); g.schritt = T => { for (const f of l) f(T); }; return g; };
export const fundstueck = name => modell('fund ' + name, FUNDE[name] ?? einfach(name));
export const denkmal = ziel => modell('denkmal ' + ziel, DENKMAELER[ziel] ?? STERN);
// Welche fünf Fundstücke zu einem Ziel gehören. Beide Listen stehen in derselben Reihenfolge (daten/inhalte.json, test/modelle.test.mjs passt auf)
const ZIELE = Object.keys(DENKMAELER), NAMEN = Object.keys(FUNDE);
export const fundeVon = ziel => { const i = ZIELE.indexOf(ziel); return i < 0 ? [1, 2, 3, 4, 5].map(n => ziel + n) : NAMEN.slice(i * 5, i * 5 + 5); };
export const fertigeDenkmaeler = funde => ZIELE.filter(z => (funde?.[z] ?? 0) >= 5);
// Das neueste Denkmal steht auf einer kleinen Insel neben dem Planeten (wo: denkmalplatz in aussen.js). Für jedes andere weht dort ein Wimpel
const WIMPEL = [0xff4f8b, 0xffc928, 0x35c27a, 0x3f8cff, 0xff7a2f, 0x9b5cff];
export function denkmalinsel(fertig, ort = [-3.3, 2.5, -0.2]) {
  const g = new THREE.Group(), n = Math.min(12, fertig.length - 1), l = [], insel = plan('insel ' + n, b => {
    b.matt(t(Kegel(0.78, 0.8, 9), 0x8a6bc9, [0, -0.46, 0], [Math.PI, 0, 0]), t(new THREE.CylinderGeometry(0.8, 0.76, 0.16, 12), 0x6fd06a, [0, 0, 0])); b.glanz(t(new THREE.TorusGeometry(0.79, 0.045, 5, 24), 0xffc928, [0, 0.07, 0], [Math.PI / 2, 0, 0]));
    for (let i = 0; i < n; i++) { const a = 0.3 + (i + 0.5) / n * 2.54, ort = [Math.cos(a) * 0.72, 0, -Math.sin(a) * 0.72]; b.matt(t(new THREE.CylinderGeometry(0.018, 0.018, 0.62, 5), 0xf4f0ff, [ort[0], 0.38, ort[2]]), t(Dreiecke([[0, 0, 0], [0, -0.2, 0], [0.3, -0.1, 0], [0, 0, -0.01], [0.3, -0.1, -0.01], [0, -0.2, -0.01]]), WIMPEL[i % 6], [ort[0], 0.68, ort[2]])); }
  }).objekt(l), m = denkmal(fertig.at(-1)); m.scale.setScalar(0.56); m.position.y = 0.08; g.add(insel, m); return { g, schritt(T) { for (const f of l) f(T); m.schritt(T); g.position.set(ort[0], ort[1] + Math.sin(T * 0.9) * 0.09, ort[2]); g.rotation.y = 0.18 + Math.sin(T * 0.5) * 0.16; } };
}
