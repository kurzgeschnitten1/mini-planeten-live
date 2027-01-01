// Modelle der gemeinsamen Ereignisse: Meteoriten mit Gesicht, Komet, kleine Zugraketen, Marktstand mit Hamster, die geflickte Rakete des Huhns, Treppchen.
// Alle schauen nach +z. Ein Modell wird einmal gebaut und bleibt im Vorrat, denn ein Ereignis kommt alle zwölf Minuten wieder.
import { THREE, V, t, Kugel, Rohr, Kegel, Kiste, bewege, auf, kuekenKlein, PI } from './bausteine.js';
import { Bausatz, Vorrat, eckenVon, netzAus, richtung } from './bausatz.js';
import { NACHT, mal, scheibe, stab } from './figuren.js';
import { los } from './zutaten.js';

const vorrat = new Vorrat(4e5, eckenVon);
const einmal = new Map(), form = (k, bau) => { if (!einmal.has(k)) einmal.set(k, bau()); return einmal.get(k); };
// Ein Exemplar eines Modells: Gruppe mit schritt(T)
export function modell(name, bau) { const b = vorrat.hole(name, () => { const x = new Bausatz(); bau(x); return x.fertig(); }), laeufe = [], g = b.objekt(laeufe); g.schritt = T => { for (const f of laeufe) f(T); }; return g; }

// ---------- Meteoriten ----------
const STEIN = [0x6b5670, 0x7d6681, 0x5a4660, 0x8d7590], MULDE = 0x46354d, RAND = 0x9a839c;
// Fels mit Halbmesser 1. Vorne, wo das Gesicht sitzt, ist er glatter
export const fels = (saat = 0, fein = 1, farben = STEIN) => { const g = new THREE.IcosahedronGeometry(1, fein), p = g.attributes.position, da = new Map(); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), s = [x, y, z].map(q => q.toFixed(3)).join(); if (!da.has(s)) da.set(s, z > 0.5 ? 0.95 + 0.06 * los(da.size + saat * 31) : 0.8 + 0.34 * los(da.size * 3 + saat * 17)); const m = da.get(s); p.setXYZ(i, x * m, y * m, z * m); } return t(g, m => farben[Math.floor(los(m.x * 7 + m.y * 13 + m.z * 29 + saat) * farben.length)], [0, 0, 0], [0, 0, 0], [1, 1, 1], 0.05); };
const mulde = (l, b, r) => auf([t(Rohr(r, r * 1.1, 0.07, 9), RAND, [0, 0, 0]), t(scheibe(r * 0.8, 9), MULDE, [0, 0.045, 0], [-PI / 2, 0, 0])], richtung([l, b]), 0.93, 1, 0);
// Augen, dicke Brauen, Mund. art: 0 grantig, 1 beißt die Zähne zusammen, 2 schimpft, 3 streckt die Zunge heraus
export const gesicht = (art = 0, f = 0x3a2b42) => [
  [-1, 1].flatMap(q => [t(Kugel(0.29, 1), 0xfff4dc, [q * 0.34, 0.13, 0.86], [0, 0, 0], [1, 1.05, 0.5]), ...(art === 3 && q > 0 ? [t(Kiste(0.44, 0.09, 0.14, 0.03), f, [q * 0.34, 0.12, 1.0], [0, 0, 0.12])] : [t(scheibe(0.135, 10), NACHT, [q * 0.29, 0.07, 1.02], [0, q * 0.12, 0]), t(scheibe(0.042, 7), 0xffffff, [q * 0.29 + 0.05, 0.13, 1.032])]), t(Kiste(0.62, 0.2, 0.26, 0.05), f, [q * 0.36, art === 3 ? 0.5 : 0.36, 0.97], [0, q * 0.12, q * (art === 3 ? -0.12 : art === 1 ? 0.3 : 0.46)])]),
  art === 0 ? [t(new THREE.TorusGeometry(0.27, 0.062, 4, 10, PI), f, [0, -0.56, 0.9], [0.12, 0, 0]), [-1, 1].map(q => t(Kegel(0.055, 0.14, 4), 0xfff4dc, [q * 0.13, -0.41, 0.98]))] :
    art === 1 ? [t(Kiste(0.68, 0.27, 0.12, 0.05), f, [0, -0.44, 0.92], [0.1, 0, 0]), t(Kiste(0.57, 0.17, 0.12, 0.02), 0xfff4dc, [0, -0.44, 0.945], [0.1, 0, 0]), [-0.14, 0, 0.14].map(x => t(Kiste(0.022, 0.18, 0.13, 0.005), f, [x, -0.44, 0.95], [0.1, 0, 0]))] :
    art === 2 ? [t(scheibe(0.25, 12), 0x2a1224, [0, -0.47, 0.985], [0.16, 0, 0], [1.1, 0.95, 1]), t(scheibe(0.13, 9), 0xff6f86, [0, -0.57, 0.985], [0.16, 0, 0], [1.2, 0.75, 1])] :
    [t(new THREE.TorusGeometry(0.33, 0.06, 4, 11, PI), f, [0, -0.33, 0.93], [0.1, 0, PI]), t(Kugel(0.2, 1), 0xff6f9a, [0.03, -0.72, 1.0], [0.25, 0, 0], [0.95, 1.5, 0.4]), t(Kiste(0.03, 0.34, 0.03, 0.01), 0xd8416f, [0.03, -0.68, 1.085], [0.25, 0, 0])],
].flat(4);
// Feuerschweif, zeigt nach +y und hängt hinter dem Fels
const FEUER = [0xfff0a0, 0xffd84a, 0xffb02e, 0xff8420, 0xff5a1f];
const flammen = (r, lang, n, saat) => [t(new THREE.ConeGeometry(r, lang, 11, 6, true), m => FEUER[Math.min(4, Math.max(0, Math.floor(m.y / lang * 5.6 + 0.35 * Math.sin(Math.atan2(m.z, m.x) * 4 + saat))))], [0, lang / 2, 0]), mal(n, i => { const a = i / n * 6.283 + saat, h = lang * (0.45 + 0.28 * los(i + saat * 9)); return t(new THREE.ConeGeometry(r * 0.32, h, 5, 3, true), m => FEUER[Math.min(4, Math.max(0, 1 + Math.floor(m.y / h * 3.9)))], [Math.cos(a) * r * 0.8, h * 0.46, Math.sin(a) * r * 0.8], [Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2]); })];
const feuer = (r, lang, n) => modell(`feuer:${r}:${lang}:${n}`, b => { b.licht(flammen(r, lang, n, 1)); });
// art: welches Gesicht. Ergebnis: { g, stelle(T, winkel, glut) }, winkel: wohin der Schweif zeigt (0 oben, im Bogenmaß gegen den Uhrzeiger)
export function meteor(art = 0, saat = art) {
  const g = new THREE.Group(), kopf = modell(`meteor:${art}:${saat}`, b => b.matt(fels(saat), mulde(-58, 38, 0.24), mulde(62, -14, 0.2), mulde(-70, -22, 0.17), mulde(20, 66, 0.2), gesicht(art))), f = feuer(1.02, 3.6, 7); g.add(kopf, f); f.position.z = -0.25;
  return { g, kopf, f, stelle(T, winkel = 0, glut = 1) { f.rotation.z = winkel; f.scale.set(1 + 0.05 * Math.sin(T * 31 + saat), glut * (1 + 0.13 * Math.sin(T * 23 + saat * 2) + 0.08 * Math.sin(T * 41)), 1); kopf.rotation.z = Math.sin(T * 5 + saat) * 0.09; } };
}
// Risse, aus denen es leuchtet, wachsen vom Gesicht nach außen
const RISSE = [[[-32, 44], [-44, 30], [-38, 16], [-56, 4], [-50, -16]], [[30, 52], [44, 40], [40, 24], [58, 12], [54, -6]], [[-6, 74], [6, 60], [-4, 50], [8, 40]], [[-22, -42], [-38, -48], [-30, -62]], [[24, -44], [36, -38], [46, -52]]];
const riss = l => l.slice(1).map((p, i) => { const a = richtung(l[i]).multiplyScalar(1.03).toArray(), c = richtung(p).multiplyScalar(1.03).toArray(); return stab(a, c, 0.05 - i * 0.007, i % 2 ? 0xffd45a : 0xff9a2e, 4); });
// Der große Brocken: grantig, bekommt Risse und platzt. Oder er streckt die Zunge heraus
export function grosserBrocken() {
  const g = new THREE.Group(), leib = new THREE.Group(), stein = modell('brocken', b => b.matt(fels(5, 2), mulde(-64, 40, 0.2), mulde(66, -20, 0.22), mulde(-74, -18, 0.15), mulde(56, 48, 0.13), mulde(10, 78, 0.18), bewege([t(Kiste(0.42, 0.13, 0.05, 0.02), 0xf3c9a0), t(Kiste(0.42, 0.13, 0.05, 0.02), 0xf3c9a0, [0, 0, 0.004], [0, 0, 1.57])], [-0.42, 0.72, 0.68], [-0.75, -0.5, 0.6]))), mien = [0, 1, 3].map(a => modell('miene:' + a, b => b.matt(gesicht(a)))), spalt = RISSE.map((l, i) => modell('riss:' + i, b => b.licht(riss(l)))), f = feuer(1.08, 3.0, 10);
  leib.add(stein, ...mien, ...spalt); g.add(leib, f); f.position.z = -0.3;
  // miene: 0 grantig, 1 beißt die Zähne zusammen, 2 Zunge heraus. risse: 0 bis 5
  return { g, leib, stelle(T, { miene = 0, risse = 0, winkel = 0, glut = 1, zittern = 0 } = {}) { mien.forEach((m, i) => { m.visible = i === miene; }); spalt.forEach((s, i) => { s.visible = risse > i; }); f.rotation.z = winkel; f.scale.set(1 + 0.05 * Math.sin(T * 29), Math.max(0.001, glut * (1 + 0.12 * Math.sin(T * 21) + 0.07 * Math.sin(T * 37))), 1); f.visible = glut > 0.02; leib.position.set(Math.sin(T * 53) * 0.05 * zittern, Math.sin(T * 61 + 1) * 0.05 * zittern, 0); leib.rotation.z = Math.sin(T * 2.6) * 0.08 + Math.sin(T * 47) * 0.03 * zittern; } };
}

// ---------- Viele gleiche kleine Dinge auf einmal ----------
// teile: [[Form, Stoff, gefärbt?]]. stell(i, ort, dreh, gross, farbe) für i = 0, 1, 2 und so weiter, danach fertig(wie viele)
export class Herde {
  constructor(teile, n) { this.g = new THREE.Group(); this.n = n; this.c = new THREE.Color(); this.m4 = new THREE.Matrix4(); this.sk = V(1, 1, 1); this.m = teile.map(([geo, stoff, bunt]) => { const m = new THREE.InstancedMesh(geo, stoff, n); m.frustumCulled = false; m.userData.bunt = bunt; if (bunt) m.setColorAt(0, this.c.set(0xffffff)); m.count = 0; this.g.add(m); return m; }); }
  stell(i, ort, dreh, gross = 1, farbe = 0xffffff, lang = 1) { if (i >= this.n) return; this.m4.compose(ort, dreh, this.sk.set(gross, gross * lang, gross)); for (const m of this.m) { m.setMatrixAt(i, this.m4); if (m.userData.bunt) m.setColorAt(i, this.c.set(farbe)); } }
  fertig(n) { for (const m of this.m) { m.count = Math.min(n, this.n); m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } }
}
// Weicher Lichtpunkt: in der Mitte hell, am Rand nichts
export const lichtpunkt = () => form('lichtpunkt', () => { const n = 18, R = [0, 0.16, 0.34, 0.56, 0.78, 1], hell = r => 0.62 * (1 - r) ** 3, p = [], c = [], punkt = (r, a) => { p.push(Math.cos(a) * r, Math.sin(a) * r, 0); c.push(hell(r), hell(r), hell(r)); }; for (let k = 1; k < R.length; k++) for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; punkt(R[k - 1], a); punkt(R[k], a); punkt(R[k], b); if (k > 1) { punkt(R[k - 1], a); punkt(R[k], b); punkt(R[k - 1], b); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; });
export const SCHEIN = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });

// ---------- Komet ----------
const EIS = [0xbdeeff, 0x9adcfb, 0xd6f6ff, 0x83c8f2], NASS = [0xffffff, 0xdcf9ff, 0xb4ecff, 0x86d6ff, 0x5fb4fb, 0x4a90ee];
const eisschweif = (r, lang, n, saat) => [t(new THREE.ConeGeometry(r, lang, 11, 8, true), m => NASS[Math.min(5, Math.max(0, Math.floor(m.y / lang * 6.2 + 0.4 * Math.sin(Math.atan2(m.z, m.x) * 3 + saat))))], [0, lang / 2, 0]), mal(n, i => { const a = i / n * 6.283 + saat, h = lang * (0.5 + 0.35 * los(i + saat * 9)); return t(new THREE.ConeGeometry(r * 0.3, h, 5, 4, true), m => NASS[Math.min(5, Math.max(0, 1 + Math.floor(m.y / h * 4.9)))], [Math.cos(a) * r * 0.85, h * 0.46, Math.sin(a) * r * 0.85], [Math.sin(a) * 0.16, 0, -Math.cos(a) * 0.16]); })];
const BLAU = 0x2a4f9a;
// Freches Gesicht: 0 grinst, 1 zwinkert, 2 kneift die Augen zu (stemmt sich oder muss niesen), 3 lacht
const kometmiene = art => [
  [-1, 1].flatMap(q => { const zu = art === 2 || (art === 1 && q > 0); return zu ? [t(Kiste(0.36, 0.085, 0.08, 0.02), BLAU, [q * 0.34, 0.25, 0.97], [0, q * 0.3, q * (art === 2 ? -0.45 : 0.0)]), art === 2 ? [t(Kiste(0.36, 0.085, 0.08, 0.02), BLAU, [q * 0.34, 0.11, 0.99], [0, q * 0.3, q * 0.45])] : []] : art === 3 ? [t(new THREE.TorusGeometry(0.17, 0.05, 4, 9, PI), BLAU, [q * 0.34, 0.12, 0.98], [0, q * 0.3, 0])] : [t(Kugel(0.27, 2), 0xffffff, [q * 0.34, 0.18, 0.85], [0, 0, 0], [1, 1.18, 0.5]), t(scheibe(0.14, 12), NACHT, [q * 0.34 - 0.06, 0.17, 0.995], [0, q * 0.1, 0], [1, 1.15, 1]), t(scheibe(0.05, 8), 0xffffff, [q * 0.34 - 0.01, 0.25, 1.005])]; }),
  art === 2 ? [t(new THREE.TorusGeometry(0.17, 0.05, 4, 9, PI), BLAU, [0, -0.44, 0.93])] : art === 3 ? [t(new THREE.CircleGeometry(0.33, 14, PI, PI), 0x24305e, [0, -0.2, 1.0]), t(scheibe(0.13, 9), 0xff7f9c, [0, -0.41, 1.008], [0, 0, 0], [1.2, 0.8, 1])] : [t(new THREE.CircleGeometry(0.36, 14, PI, PI), 0x24305e, [0.02, -0.17, 1.0], [0, 0, 0.12]), t(Kiste(0.5, 0.1, 0.03, 0.01), 0xffffff, [0.01, -0.22, 1.015], [0, 0, 0.12]), t(Kiste(0.03, 0.11, 0.035, 0.005), 0x24305e, [-0.05, -0.23, 1.02], [0, 0, 0.12])],
  [-1, 1].map(q => t(scheibe(0.12, 9), 0xff9ec4, [q * 0.62, -0.1, 0.83], [0, q * 0.62, 0])), art < 2 ? [t(Kiste(0.34, 0.08, 0.08, 0.02), BLAU, [-0.36, 0.62, 0.86], [-0.3, 0, 0.22]), t(Kiste(0.34, 0.08, 0.08, 0.02), BLAU, [0.36, 0.56, 0.88], [-0.3, 0, -0.1])] : [],
].flat(4);
export function komet() {
  const g = new THREE.Group(), leib = new THREE.Group(), ball = modell('komet', b => { b.matt(t(Kugel(1, 2), m => EIS[Math.floor(los(m.x * 5 + m.y * 11 + m.z * 17) * 4)], [0, 0, 0], [0, 0, 0], [1, 1, 1], 0.04), mal(9, i => { const l = -70 + (i * 47) % 140, h = 44 + (i * 23) % 44; return auf([t(Kegel(0.15, 0.55 + 0.3 * los(i), 5), i % 2 ? 0xffffff : 0x8fdcff, [0, 0.2, 0], [0.25, 0, 0])], richtung([l, h]), 0.9); })); b.glanz([[-52, -28], [56, -34], [-30, -58], [34, 40]].map(p => auf([t(new THREE.OctahedronGeometry(0.13), 0xeafcff)], richtung(p), 0.99))); }), mien = [0, 1, 2, 3].map(a => modell('kometmiene:' + a, b => b.matt(kometmiene(a)))), schweif = modell('kometschweif', b => b.licht(eisschweif(0.98, 5.6, 9, 2))), arm = modell('kometarm', b => b.matt(stab([0, 0, 0], [0, 0.62, 0], 0.11, 0x8fdcff, 6), t(Kugel(0.27, 1), 0xe8344e, [0, 0.86, 0], [0, 0, 0], [0.95, 1.15, 0.7]), t(Kugel(0.12, 1), 0xe8344e, [-0.25, 0.78, 0.02], [0, 0, 0.6], [0.8, 1.3, 0.8]), t(new THREE.TorusGeometry(0.17, 0.07, 4, 9), 0xffffff, [0, 0.58, 0], [PI / 2, 0, 0])));
  leib.add(ball, ...mien, arm); arm.position.set(0.78, 0.42, 0.42); g.add(schweif, leib); schweif.position.z = -0.35;
  return { g, leib, stelle(T, { miene = 0, winkel = 0, lang = 1, zittern = 0, dick = 1, winkt = 0 } = {}) { mien.forEach((m, i) => { m.visible = i === miene; }); arm.visible = winkt > 0.02; arm.scale.setScalar(Math.max(0.001, winkt)); arm.rotation.z = -0.75 + Math.sin(T * 9) * 0.4; schweif.rotation.z = winkel + Math.sin(T * 1.7) * 0.05; schweif.scale.set(1 + 0.04 * Math.sin(T * 11), lang * (1 + 0.05 * Math.sin(T * 9)), 1); leib.scale.set(dick, 2 - dick, dick); leib.position.set(Math.sin(T * 49) * 0.045 * zittern, Math.sin(T * 57 + 1) * 0.045 * zittern, 0); leib.rotation.z = Math.sin(T * 2.1) * 0.1; } };
}
// Kleine Rakete, die an einem Seil zieht: Nase nach +y, rund 1,7 hoch. Weiß bleibt weiß, Nase und Flossen bekommen eine Farbe
const zugform = () => ({ rumpf: [t(Rohr(0.25, 0.3, 0.8, 8), 0xf7f8ff, [0, 0.55, 0]), t(Rohr(0.13, 0.13, 0.09, 8), 0x4fc8ff, [0, 0.66, 0.25], [PI / 2, 0, 0])], bunt: [t(Kegel(0.26, 0.42, 8), 0xffffff, [0, 1.16, 0]), t(Rohr(0.31, 0.26, 0.13, 8), 0xffffff, [0, 0.1, 0]), mal(3, i => t(Kiste(0.07, 0.42, 0.3, 0.02), 0xffffff, [Math.sin(i * 2.094) * 0.34, 0.24, Math.cos(i * 2.094) * 0.34], [0, i * 2.094, 0]))], glut: [t(Kegel(0.21, 0.8, 7), 0xffa02e, [0, -0.36, 0], [PI, 0, 0]), t(Kegel(0.12, 0.5, 6), 0xfff3a0, [0, -0.2, 0.03], [PI, 0, 0])] });
const verschmolzen = l => { const b = new Bausatz(); b.matt(l); return b.fertig().geo.matt; };
export const zugraketen = (n, { matt, licht }) => { const f = form('zug', () => { const z = zugform(); return Object.fromEntries(Object.entries(z).map(([k, l]) => [k, verschmolzen(l)])); }); return new Herde([[f.rumpf, matt], [f.bunt, matt, true], [f.glut, licht]], n); };

// ---------- Marktstand mit Hamster ----------
const HOLZ = 0xb9743f, HOLZ2 = 0xa5642f, CREME = 0xfff3dc;
const FELL = 0xdc9a52, FELL2 = 0xb06e34, PFOTE = 0xffbfa6;
const hamster = b => {
  b.matt(t(Kugel(0.58, 1), FELL, [0, 0.5, 0], [0, 0.3, 0], [1.06, 1.02, 0.9]), t(Kugel(0.4, 1), 0x54382a, [0, 0.46, 0.2], [0, 0, 0], [0.98, 1.1, 0.86]), t(new THREE.TorusGeometry(0.36, 0.1, 5, 12), 0x7a4fd0, [0, 0.96, 0.05], [PI / 2 - 0.12, 0, 0]), t(Kegel(0.16, 0.3, 4), 0x7a4fd0, [0.14, 0.8, 0.42], [PI + 0.2, 0, 0.3], [1, 1, 0.5]));
  b.dreht(c => {      // Kopf mit prallen Backen, runden Ohren, zwei Zähnen und Strohhut
    c.matt(t(Kugel(0.5, 2), m => m.y < -0.2 && m.z > 0.1 ? CREME : FELL, [0, 0, 0], [0, 0, 0], [1.16, 0.92, 0.95]), [-1, 1].flatMap(q => [t(Kugel(0.29, 1), CREME, [q * 0.42, -0.16, 0.22], [0, 0, 0], [1, 0.92, 0.92]), t(Kugel(0.125, 1), NACHT, [q * 0.2, 0.09, 0.43], [0, 0, 0], [1, 1.15, 0.55]), t(scheibe(0.036, 7), 0xffffff, [q * 0.2 + 0.035, 0.14, 0.502]), t(Kugel(0.17, 1), FELL2, [q * 0.52, 0.27, 0.02], [0, 0, 0], [1, 1, 0.55]), t(Kugel(0.1, 1), PFOTE, [q * 0.53, 0.27, 0.08], [0, 0, 0], [1, 1, 0.5]), t(stab([q * 0.3, -0.1, 0.5], [q * 0.72, -0.02 - 0.05 * q * q, 0.42], 0.012, 0x6b4a30, 3))]), t(Kugel(0.19, 1), CREME, [0, -0.12, 0.4], [0, 0, 0], [1.05, 0.8, 0.9]), t(Kugel(0.07, 1), 0xff7f9a, [0, -0.04, 0.57], [0, 0, 0], [1.25, 0.85, 0.8]), t(new THREE.CircleGeometry(0.1, 10, PI, PI), 0x7a2a3c, [0, -0.17, 0.575], [-0.15, 0, 0]), t(Kiste(0.12, 0.09, 0.03, 0.01), 0xffffff, [0, -0.2, 0.59]));
    c.matt(t(Rohr(0.74, 0.74, 0.06, 14), 0xffd98a, [0, 0.42, 0]), t(Rohr(0.36, 0.42, 0.3, 12), 0xffd98a, [0, 0.58, 0]), t(new THREE.CylinderGeometry(0.43, 0.43, 0.11, 12, 1, true), 0x7a4fd0, [0, 0.5, 0]));
  }, [0, 1.36, 0.04], (o, T) => { o.rotation.z = Math.sin(T * 1.9) * 0.1; o.rotation.y = Math.sin(T * 0.8) * 0.28; o.position.y = 1.36 + Math.sin(T * 3.8) * 0.03; });
  // Ein Arm winkt, der andere stützt sich auf die Theke
  b.dreht(c => c.matt(t(Kiste(0.2, 0.6, 0.2, 0.08), FELL, [0, 0.3, 0]), t(Kugel(0.16, 1), PFOTE, [0, 0.64, 0])), [0.5, 0.75, 0.1], (o, T) => { o.rotation.z = -0.55 + Math.sin(T * 7) * 0.36; });
  b.matt(stab([-0.48, 0.82, 0.05], [-0.72, 0.52, 0.5], 0.1, FELL, 6), t(Kugel(0.15, 1), PFOTE, [-0.74, 0.5, 0.56]));
};
// Rund 4 breit und 4,2 hoch, die Theke schaut nach vorn, unten zwei Düsen
export const marktstand = () => modell('marktstand', b => {
  b.matt(mal(5, i => t(Kiste(4.0, 0.2, 0.42, 0.05), i % 2 ? HOLZ : HOLZ2, [0, 0, -0.84 + i * 0.43])), mal(9, i => t(Kiste(0.41, 1.06, 0.16, 0.04), i % 2 ? 0x2fb6b0 : 0x27a19c, [-1.66 + i * 0.415, 0.64, 0.92])), t(Kiste(4.05, 0.17, 0.78, 0.05), HOLZ, [0, 1.22, 0.78]), [-1, 1].flatMap(q => [t(Rohr(0.075, 0.075, 2.9, 7), 0xf4f6ff, [q * 1.78, 1.5, 0.95]), t(Rohr(0.075, 0.075, 3.5, 7), 0xf4f6ff, [q * 1.78, 1.8, -0.8])]));
  // Dach: neun Bahnen, vorne mit runden Zipfeln
  b.matt(mal(9, i => { const f = i % 2 ? 0xffffff : 0xe8344e, x = -1.94 + i * 0.485; return [t(Kiste(0.486, 0.09, 2.5, 0.02), f, [x, 3.28, 0.14], [0.3, 0, 0]), t(new THREE.CircleGeometry(0.243, 9, PI, PI), f, [x, 2.9, 1.36]), t(Kiste(0.486, 0.14, 0.06, 0.01), f, [x, 2.95, 1.35])]; }).flat(3));
  // Schild: aus einem großen Kristall wird ein kleiner, die Ausbauten kosten weniger
  b.matt(t(Kiste(1.5, 0.86, 0.1, 0.05), CREME, [0, 0.66, 1.05]), t(Kiste(1.62, 0.98, 0.07, 0.05), HOLZ2, [0, 0.66, 1.02]), t(Kiste(0.32, 0.1, 0.05, 0.02), 0x2fae5c, [-0.02, 0.66, 1.12]), t(new THREE.ConeGeometry(0.15, 0.2, 3), 0x2fae5c, [0.2, 0.66, 1.12], [0, 0, -PI / 2], [1, 1, 0.3])); b.glanz(t(new THREE.OctahedronGeometry(0.27), 0x4fd2ff, [-0.45, 0.66, 1.13], [0, 0, 0], [0.8, 1.15, 0.4]), t(new THREE.OctahedronGeometry(0.16), 0x4fd2ff, [0.5, 0.66, 1.13], [0, 0, 0], [0.8, 1.15, 0.4]));
  // Waren auf der Theke
  b.matt(t(Kiste(0.72, 0.36, 0.5, 0.05), HOLZ2, [-1.4, 1.48, 0.8]), t(Rohr(0.19, 0.16, 0.36, 9), 0xff7a2f, [1.05, 1.48, 0.86]), t(Rohr(0.165, 0.165, 0.03, 9), 0x5fd06a, [1.05, 1.66, 0.86]), t(Rohr(0.06, 0.09, 0.3, 7), 0x8a5a3a, [1.55, 1.45, 0.8]), t(Kugel(0.24, 1), 0x4cc262, [1.55, 1.76, 0.8])); b.glanz([[-1.58, 0], [-1.38, 1], [-1.2, 2]].map(([x, i]) => t(new THREE.OctahedronGeometry(0.2), KRIST[i], [x, 1.74, 0.8], [0, i, 0.2 * (i - 1)], [0.8, 1.3, 0.8])));
  // Lichterkette unter dem Dach
  b.licht(mal(8, i => t(Kugel(0.075, 0), [0xffe27a, 0xff9bd2, 0x8fe6ff, 0x9bf0a8][i % 4], [-1.7 + i * 0.485, 2.6 - Math.abs(Math.sin(i * 1.6)) * 0.06, 1.42])));
  b.dreht(c => hamster(c), [0.12, 0.62, 0.05], (o, T) => { o.position.y = 0.62 + Math.abs(Math.sin(T * 3.8)) * 0.05; });
  for (const q of [-1, 1]) { b.matt(t(Rohr(0.34, 0.26, 0.5, 10), 0x8d93b8, [q * 1.45, -0.32, 0]), t(Rohr(0.26, 0.38, 0.2, 10), 0x5a5784, [q * 1.45, -0.62, 0])); b.dreht(c => c.licht(t(Kegel(0.3, 1.25, 8), 0xffa02e, [0, -0.6, 0], [PI, 0, 0]), t(Kegel(0.17, 0.8, 7), 0xfff3a0, [0, -0.4, 0.05], [PI, 0, 0])), [q * 1.45, -0.7, 0], (o, T) => { o.scale.set(1, 0.85 + 0.2 * Math.sin(T * 37 + q) * Math.sin(T * 23), 1); }); }
});
const KRIST = [0x5ce1ff, 0xff7ad0, 0x9b7bff];

// ---------- Die geflickte Rakete des Huhns ----------
// Das Huhn sagt darüber: drei Pflaster, zwei Töpfe und ein Sieb. Genau das ist daran zu sehen. Steht auf y = 0, die Nase bei 5,3
const BLECH = [0xfff4dc, 0xffe3b0, 0x7fd0c8, 0xff9a5a, 0xf6d04a, 0xd7e3f4], SILBER = 0xc9d0e0, SCHWARZ = 0x3b3a52;
const rumpf = () => { const g = new THREE.LatheGeometry([[0.78, 0.72], [1.14, 1.3], [1.28, 2.0], [1.28, 2.7], [1.1, 3.5], [0.74, 4.25], [0.3, 4.8]].map(p => new THREE.Vector2(...p)), 12); return t(g, m => { const a = Math.floor((Math.atan2(m.z, m.x) + PI) / (PI / 3) + 0.01), h = m.y < 1.3 ? 0 : m.y < 2.05 ? 1 : m.y < 2.75 ? 2 : m.y < 3.5 ? 3 : 4; return BLECH[(a * 2 + h * 5 + (a * h) % 3) % 6]; }); };
const pflaster = (ort, dreh, sk = 1) => bewege([t(Kiste(0.86, 0.28, 0.07, 0.03), 0xf3c08f), t(Kiste(0.3, 0.27, 0.08, 0.02), 0xffe2c4, [0, 0, 0.012]), ...[-0.32, -0.24, 0.24, 0.32].flatMap(x => [-0.06, 0.06].map(y => t(scheibe(0.022, 5), 0xc98a5a, [x, y, 0.04])))], ort, dreh, sk);
const topf = (ort, dreh, sk) => bewege([t(new THREE.CylinderGeometry(0.46, 0.4, 0.5, 11, 1, true), SILBER), t(new THREE.TorusGeometry(0.46, 0.045, 4, 11), 0xeef2fb, [0, -0.25, 0], [PI / 2, 0, 0]), ...[-1, 1].map(q => t(new THREE.TorusGeometry(0.13, 0.04, 4, 7), SCHWARZ, [q * 0.52, 0.02, 0]))], ort, dreh, sk);
const huhnkopf = zu => [t(Kugel(0.62, 2), m => m.y > 0.2 && m.z < 0.34 ? 0x8a5230 : 0xfff8ea, [0, 0, 0], [0, 0, 0], [1, 1.02, 0.9]), t(Kugel(0.15, 1), 0xf0353f, [0, 0.66, 0.08]), t(Kugel(0.13, 1), 0xf0353f, [0, 0.62, 0.27]),
  ...[-1, 1].flatMap(q => [t(new THREE.TorusGeometry(0.19, 0.05, 4, 11), 0xffc928, [q * 0.22, 0.36, 0.46], [-0.4, q * 0.25, 0]), t(scheibe(0.17, 11), 0x7fdcff, [q * 0.22, 0.36, 0.47], [-0.4, q * 0.25, 0]), ...(zu ? [t(Kiste(0.26, 0.06, 0.06, 0.02), 0x5e3620, [q * 0.23, 0.08, 0.56], [0, q * 0.3, q * -0.42]), t(Kiste(0.26, 0.06, 0.06, 0.02), 0x5e3620, [q * 0.23, -0.03, 0.56], [0, q * 0.3, q * 0.42])] : [t(Kugel(0.17, 2), 0xffffff, [q * 0.22, 0.03, 0.47], [0, 0, 0], [1, 1.2, 0.5]), t(scheibe(0.075, 9), NACHT, [q * 0.2, 0.02, 0.565]), t(scheibe(0.028, 6), 0xffffff, [q * 0.2 + 0.03, 0.06, 0.57])])]),
  t(Kegel(0.17, 0.42, 4), 0xffab1f, [0, zu ? -0.13 : -0.17, 0.7], [PI / 2 - (zu ? 0.42 : 0.05), 0, 0], [1.25, 1, 1]), t(Kegel(0.13, 0.32, 4), 0xe88a12, [0, zu ? -0.4 : -0.27, 0.62], [PI / 2 + (zu ? 0.6 : 0.2), 0, 0], [1.2, 1, 1]), ...(zu ? [t(scheibe(0.14, 9), 0x8a2338, [0, -0.27, 0.58])] : []), t(new THREE.TorusGeometry(0.5, 0.11, 5, 12), 0x2f7bff, [0, -0.56, 0.02], [PI / 2, 0, 0])].flat();
export function huhnrakete() {
  const g = new THREE.Group(), leib = modell('huhnrakete', b => {
    b.matt(rumpf(), t(Kegel(0.42, 0.62, 12), 0xe8344e, [0, 4.98, 0]), t(Rohr(0.86, 0.74, 0.26, 12), 0x8b93b4, [0, 0.62, 0]), // Nase und Gürtel
      t(Kiste(0.22, 1.5, 1.05, 0.06), 0xff7a2f, [-1.28, 1.02, 0], [0, PI / 2, 0]), t(Kiste(0.22, 1.35, 1.0, 0.06), 0x2fb6b0, [1.26, 0.98, 0.05], [0, PI / 2, -0.16]), t(Kiste(0.2, 1.5, 1.0, 0.06), 0xf6d04a, [0, 1.02, -1.2]), // drei Flossen, eine ist schief
      topf([-0.42, 0.3, 0.12], [0, 0.4, 0], 0.98), topf([0.44, 0.28, 0.12], [0, -0.5, 0.05], 0.98),                                                            // zwei Töpfe als Düsen
      pflaster([-0.56, 1.52, 1.03], [-0.16, -0.48, 0.5]), pflaster([0.62, 1.5, 0.97], [-0.16, 0.55, -0.3], 0.92), pflaster([0.24, 3.72, 0.98], [-0.5, 0.24, 0.35], 0.92),  // drei Pflaster
      stab([1.0, 3.3, 0.1], [1.62, 3.82, 0.1], 0.06, 0x8a5a3a, 5), stab([-0.86, 3.86, 0], [-1.28, 4.72, 0], 0.05, 0xc98a4a, 5), t(Kugel(0.17, 1), 0xc98a4a, [-1.34, 4.86, 0], [0, 0, 0.45], [0.8, 1.35, 0.4]),   // Stiele: links ein Kochlöffel
      [0, 1, 2, 3, 4, 5, 6, 7].map(i => t(Kugel(0.055, 0), 0x8b93b4, [Math.cos(i * 0.785 + 0.3) * 1.29, 2.08, Math.sin(i * 0.785 + 0.3) * 1.29])));
    // Sieb als Funkschüssel
    b.dreht(c => c.matt(t(new THREE.SphereGeometry(0.52, 12, 5, 0, 6.2832, 0, 1.45), SILBER, [0, -0.36, 0], [PI, 0, 0]), t(new THREE.TorusGeometry(0.52, 0.05, 4, 13), 0xeef2fb, [0, -0.3, 0], [PI / 2, 0, 0]), mal(10, i => t(Kugel(0.045, 0), SCHWARZ, [Math.cos(i * 2.4) * (0.14 + i * 0.03), -0.42 - 0.38 + (0.14 + i * 0.03) ** 2 * 1.1, Math.sin(i * 2.4) * (0.14 + i * 0.03)]))), [1.72, 4.3, 0.2], (o, T) => { o.rotation.set(0.85, 0, -0.35 + Math.sin(T * 1.6) * 0.18); });
    // Fenster
    b.matt(t(new THREE.TorusGeometry(0.8, 0.13, 6, 18), 0xffc928, [0, 2.7, 1.12], [-0.06, 0, 0]), t(new THREE.CylinderGeometry(0.8, 0.8, 0.4, 18, 1, true), 0x2a2f6a, [0, 2.7, 0.98], [PI / 2 - 0.06, 0, 0]), t(scheibe(0.8, 18), 0x2a2f6a, [0, 2.7, 0.84], [-0.06, 0, 0]));
    b.licht(t(Kiste(0.09, 0.42, 0.02, 0.01), 0xffffff, [-0.6, 2.98, 1.26], [0, 0, -0.62]), t(Kiste(0.06, 0.2, 0.02, 0.01), 0xffffff, [-0.66, 2.66, 1.26], [0, 0, -0.2]));
  }), mien = [false, true].map(zu => modell('huhnkopf:' + zu, b => b.matt(huhnkopf(zu)))), kopf = new THREE.Group(), feuer = [-0.42, 0.44].map(x => { const f = modell('topffeuer', b => b.licht(t(Kegel(0.44, 2.3, 10), 0xff8a24, [0, -1.12, 0], [PI, 0, 0]), t(Kegel(0.28, 1.5, 9), 0xffd84a, [0, -0.74, 0.04], [PI, 0, 0]), t(Kegel(0.14, 0.9, 7), 0xfffbe0, [0, -0.46, 0.08], [PI, 0, 0]))); f.position.set(x, 0.08, 0.12); return f; });
  kopf.add(...mien); kopf.position.set(0, 2.62, 0.98); kopf.scale.setScalar(1.08); g.add(leib, kopf, ...feuer);
  // roll: Liegt die Rakete quer, dreht sich der Kopf im Fenster mit und bleibt aufrecht
  return { g, leib, stelle(T, { zu = false, schub = 0, wild = 0, blick = 0, roll = 0 } = {}) { leib.schritt(T); mien[0].visible = !zu; mien[1].visible = zu; kopf.position.set(Math.sin(T * 1.3) * 0.05 + Math.sin(T * 33) * 0.04 * wild, 2.62 + Math.sin(T * 2.7) * 0.03 + Math.sin(T * 41) * 0.04 * wild, 0.98); kopf.rotation.set(0, Math.sin(T * 0.9) * 0.2 + blick, Math.sin(T * 1.7) * 0.08 + Math.sin(T * 29) * 0.07 * wild + roll); feuer.forEach((f, i) => { f.visible = schub > 0.03; f.scale.set(0.75 + 0.25 * schub, schub * (0.9 + 0.16 * Math.sin(T * 43 + i * 2) + 0.1 * Math.sin(T * 71 + i)), 0.75 + 0.25 * schub); }); } };
}
// Schwebender Fels mit Holzgerüst, darauf steht die Rakete. Oberkante bei y = 0
export const rampe = () => modell('rampe', b => {
  b.matt(t(fels(3, 1, [0x8c84b8, 0x7b73a8, 0x9d95c8]), m => [0x8c84b8, 0x7b73a8, 0x9d95c8][Math.floor(los(m.x * 7 + m.y * 13 + m.z * 5) * 3)], [0, -0.86, 0], [0, 0.5, 0], [2.75, 0.95, 1.9]), t(Rohr(2.0, 2.15, 0.2, 14), HOLZ, [0, -0.04, 0]), t(new THREE.TorusGeometry(1.55, 0.07, 4, 16), 0xffd23f, [0, 0.07, 0], [PI / 2, 0, 0]));
  // Gerüst links mit Leiter und Lampe, rechts ein Sofakissen für alle Fälle
  b.matt([0, 1].map(i => t(Kiste(0.13, 4.1, 0.13, 0.03), 0xff8a3a, [-2.12 + i * 0.62, 2.05, -0.62])), mal(7, i => t(Kiste(0.62, 0.1, 0.1, 0.02), 0xffb46a, [-1.81, 0.45 + i * 0.56, -0.6])), t(Kiste(1.05, 0.12, 0.4, 0.03), HOLZ2, [-1.62, 4.06, -0.6]), t(Kiste(0.95, 0.36, 0.62, 0.14), 0xff9bd2, [1.85, 0.24, 0.72], [0, -0.5, 0.08]), t(Kiste(0.62, 0.3, 0.5, 0.12), 0x8fdcff, [1.92, 0.54, 0.7], [0, 0.3, -0.06]));
  b.dreht(c => c.licht(t(Kugel(0.17, 1), 0xff5a4a)), [-2.12, 4.24, -0.6], (o, T) => { o.scale.setScalar(0.75 + 0.35 * Math.max(0, Math.sin(T * 5))); });
});
// Raucht aus der Nase, wenn sie im Boden steckt: kleine Sterne kreisen über den Töpfen
export const schwindel = () => modell('schwindel', b => b.dreht(c => mal(4, i => [i]).forEach(i => c.licht(t(sternform(), i % 2 ? 0xffe27a : 0xffffff, [Math.cos(i * 1.571) * 1.3, 0, Math.sin(i * 1.571) * 1.3], [0, 0, 0.2], [0.3, 0.3, 0.3]))), [0, 0, 0], (o, T) => { o.rotation.y = T * 3.4; }));

// ---------- Sterne ----------
// Flacher Stern mit fünf Zacken, vorn leicht gewölbt, Halbmesser 1
export const sternform = (innen = 0.5, tief = 0.32) => { const p = [], r = Array.from({ length: 10 }, (_, i) => { const a = PI / 2 + i * PI / 5, k = i % 2 ? innen : 1; return [Math.cos(a) * k, Math.sin(a) * k]; }); r.forEach((a, i) => { const b = r[(i + 1) % 10]; p.push(0, 0, tief, a[0], a[1], 0, b[0], b[1], 0, 0, 0, -tief, b[0], b[1], 0, a[0], a[1], 0); }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; };
const kantig = form('sternchen', () => { const g = sternform(0.46, 0.4), n = g.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const h = [1, 0.86, 0.94, 0.8][Math.floor(i / 3) % 4]; c.fill(h, i * 3, i * 3 + 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; });
export const LEUCHTET = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
// Viele kleine Sterne mit Schein. stell(i, ort, dreh, größe, farbe)
export const sternchen = n => { const g = new THREE.Group(), kern = new Herde([[kantig, LEUCHTET, true]], n), schein = new Herde([[lichtpunkt(), SCHEIN, true]], n); g.add(schein.g, kern.g); return { g, stell(i, ort, dreh, gross, farbe, hell = 1) { kern.stell(i, ort, dreh, gross, farbe); schein.stell(i, ort, dreh, gross * 2.9 * hell, farbe); }, fertig(k) { kern.fertig(k); schein.fertig(k); } }; };
// Verträumter großer Stern mit Schlafmütze. art: 0 lächelt mit geschlossenen Augen, 1 schaut
const TRAUM = 0x7a4a12, traumgesicht = art => [[-1, 1].flatMap(q => art ? [t(Kugel(0.15, 2), 0xffffff, [q * 0.24, 0.1, 0.3], [0, 0, 0], [1, 1.25, 0.4]), t(scheibe(0.078, 9), NACHT, [q * 0.24, 0.1, 0.37]), t(scheibe(0.03, 6), 0xffffff, [q * 0.24 + 0.025, 0.15, 0.376])] : [t(new THREE.TorusGeometry(0.11, 0.034, 4, 9, PI), TRAUM, [q * 0.24, 0.12, 0.32], [0, 0, PI])]), t(new THREE.TorusGeometry(0.13, 0.034, 4, 9, PI), TRAUM, [0, -0.09, 0.34], [0, 0, PI]), [-1, 1].map(q => t(scheibe(0.09, 9), 0xff9a7a, [q * 0.42, -0.06, 0.3], [0, q * 0.3, 0]))].flat(3);
export function traumstern() {
  const g = new THREE.Group(), leib = modell('traumstern', b => { b.licht(t((() => { const x = new THREE.ExtrudeGeometry((() => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5, k = i % 2 ? 0.56 : 1; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k, Math.sin(a) * k); } return s; })(), { depth: 0.22, bevelEnabled: true, bevelThickness: 0.16, bevelSize: 0.14, bevelSegments: 3 }); x.translate(0, 0, -0.11); return x; })(), m => m.z > 0.2 ? 0xffd84a : m.z > 0.05 ? 0xffc62e : 0xf0a01c));
    b.licht(bewege([t(new THREE.ConeGeometry(0.42, 0.9, 9, 4), m => Math.floor(m.y / 0.225 + 9.2) % 2 ? 0x4f62ee : 0xe8edff, [0, 0.4, 0]), t(new THREE.TorusGeometry(0.4, 0.09, 5, 12), 0xffffff, [0, -0.02, 0], [PI / 2, 0, 0]), t(Kugel(0.15, 1), 0xffffff, [0, 0.92, 0])], [0.12, 0.98, 0], [0, 0, -0.42], 0.8)); }), mien = [0, 1].map(a => modell('traum:' + a, b => b.licht(traumgesicht(a)))), schein = new THREE.Mesh(lichtpunkt(), SCHEIN); schein.position.z = -0.4; schein.scale.setScalar(3.2);
  g.add(schein, leib, ...mien); return { g, stelle(T, { wach = false } = {}) { mien[0].visible = !wach; mien[1].visible = wach; g.rotation.z = Math.sin(T * 1.4) * 0.12; schein.scale.setScalar(3.1 + 0.25 * Math.sin(T * 3)); } };
}

// ---------- Treppchen und Medaillen ----------
export const METALL = [0xffc928, 0xc9d3ea, 0xe39a5c], RAND2 = [0xd9950c, 0x8f9cc0, 0xb0683a];
// Drei Stufen nebeneinander: breit je 3,9. hoch: [Gold, Silber, Bronze]
export const treppchen = hoch => modell('treppchen', b => { [[0, 0], [1, -4.0], [2, 4.0]].forEach(([i, x]) => { const h = hoch[i]; b.matt(t(Kiste(3.9, h, 3.0, 0.12), 0xfff3dc, [x, h / 2, 0]), t(Kiste(4.1, 0.34, 3.2, 0.1), METALL[i], [x, h + 0.02, 0]), t(Kiste(3.94, 0.22, 3.05, 0.05), RAND2[i], [x, 0.12, 0]), t(new THREE.CylinderGeometry(0.98, 0.98, 0.12, 20), METALL[i], [x, h * 0.5 + 0.1, 1.5], [PI / 2, 0, 0]), t(new THREE.TorusGeometry(0.98, 0.09, 5, 20), RAND2[i], [x, h * 0.5 + 0.1, 1.56])); }); });
// Medaille am Band, Mitte bei 0, Halbmesser 1
export const medaille = i => modell('medaille' + i, b => { b.matt([-1, 1].map(q => t(Kiste(0.62, 1.7, 0.09, 0.03), q > 0 ? 0xe8344e : 0xffffff, [q * 0.52, 1.35, -0.06], [0, 0, q * -0.42]))); b.glanz(t(Rohr(1, 1, 0.2, 18), METALL[i], [0, 0, 0], [PI / 2, 0, 0]), t(new THREE.TorusGeometry(0.98, 0.12, 5, 20), RAND2[i])); b.matt(t(sternform(0.5, 0.2), 0xfffbe8, [0, 0, 0.1], [0, 0, 0], [0.62, 0.62, 0.62])); });

// ---------- Andenken an die Bruchlandung ----------
// Wo das Huhn gelandet ist, bleibt eine Delle mit Fähnchen. Beim zweiten Mal steckt auch die Raketennase noch im Boden, ab dem dritten liegt ein Topf daneben
export const ANDENKENPLATZ = [72, 78];                                                              // fast ganz oben. Das Zelt der ersten beiden Zeitalter räumt dafür den Platz
export const andenkensatz = n => vorrat.hole('andenken:' + Math.min(3, n), () => {
  const b = new Bausatz(); b.matt(t(Rohr(0.44, 0.58, 0.13, 11), 0xa58fc4, [0, 0.03, 0]), t(scheibe(0.36, 11), 0x3b2f52, [0, 0.1, 0], [-PI / 2, 0, 0]), mal(6, i => t(Kugel(0.075 + 0.03 * los(i), 0), i % 2 ? 0x8d78ad : 0xb7a3d3, [Math.cos(i * 1.05 + 0.4) * 0.6, 0.06, Math.sin(i * 1.05 + 0.4) * 0.6])),
    stab([0.02, 0.05, 0], [0.16, 1.18, 0], 0.032, 0xf6f8ff, 6), bewege([t(Kiste(0.7, 0.46, 0.035, 0.012), 0xff7a2f), ...[1, -1].flatMap(q => [t(scheibe(0.145, 10), 0xffffff, [0.02, -0.02, q * 0.022], [0, q > 0 ? 0 : PI, 0]), t(scheibe(0.05, 6), 0xf0353f, [-0.02, 0.14, q * 0.021], [0, q > 0 ? 0 : PI, 0]), t(scheibe(0.045, 6), 0xf0353f, [0.055, 0.135, q * 0.021], [0, q > 0 ? 0 : PI, 0]), t(scheibe(0.03, 6), NACHT, [0.07, 0.015, q * 0.025], [0, q > 0 ? 0 : PI, 0]), t(new THREE.ConeGeometry(0.05, 0.12, 3), 0xffc928, [0.2, -0.03, q * 0.022], [0, 0, -PI / 2], [1, 1, 0.15])])], [0.5, 0.96, 0], [0, 0, -0.12]));
  if (n >= 2) b.matt(bewege([t(Kegel(0.27, 0.62, 10), 0xe8344e, [0, 0.12, 0], [PI, 0, 0]), t(Rohr(0.29, 0.27, 0.11, 10), 0xc9d0e0, [0, 0.46, 0]), t(scheibe(0.2, 10), 0x3b3a52, [0, 0.52, 0], [-PI / 2, 0, 0])], [-0.34, 0.12, 0.2], [0.2, 0, 0.42])); if (n >= 3) b.matt(topf([0.2, 0.17, 0.46], [1.9, 0.3, 0.3], 0.48)); return b.fertig();
});
// Dasselbe als eigenes Ding, für den Augenblick, in dem es auftaucht
export const andenken = n => { const g = new THREE.Group(); for (const [stoff, geo] of Object.entries(andenkensatz(n).geo)) g.add(netzAus(geo, stoff)); return g; };
// Publikum: viele Küken von hinten, die Flügel oben
export const publikum = (n, matt) => new Herde([[form('publikum', () => verschmolzen(kuekenKlein(2.3))), matt]], n);
