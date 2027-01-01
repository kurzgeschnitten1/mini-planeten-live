// Modelle der gemeinsamen Ereignisse: Meteoriten, Komet, kleine Zugraketen, Marktstand mit Hamster, die geflickte Rakete des Huhns, Treppchen.
// Alle schauen nach +z. Ein Modell wird einmal gebaut und bleibt im Vorrat, denn ein Ereignis kommt alle zwölf Minuten wieder.
import { THREE, V, t, Kugel, Rohr, Kegel, Kiste, bewege, strahl, auf, kuekenKlein, PI } from './bausteine.js';
import { Bausatz, Vorrat, eckenVon, netzAus, richtung } from './bausatz.js';
import { NACHT, mal, scheibe, stab } from './figuren.js';
import { los } from './zutaten.js';
import { farbmix } from './vielfalt.js';

const vorrat = new Vorrat(4e5, eckenVon);
const einmal = new Map(), form = (k, bau) => { if (!einmal.has(k)) einmal.set(k, bau()); return einmal.get(k); };
// Ein Exemplar eines Modells: Gruppe mit schritt(T)
export function modell(name, bau) { const b = vorrat.hole(name, () => { const x = new Bausatz(); bau(x); return x.fertig(); }), laeufe = [], g = b.objekt(laeufe); g.schritt = T => { for (const f of laeufe) f(T); }; return g; }

// ---------- Meteoriten ----------
// Das wievielte Ereignis dieser Art läuft (ereignisse.js setzt es vor dem Bauen). Daraus werden jedes Mal andere Steine, anderes Feuer, ein anderer Komet, andere Untertassen
export const WIE = { folge: 0 }, wie = n => ((WIE.folge % n) + n) % n;
// Gestein je Ereignis: Chondrit, Eisen, Basalt, Kreide, Olivin. [vier Töne, Mulde, Rand]
const STEINE = [[[0x5c534c, 0x6b6158, 0x4c443e, 0x786d62], 0x332d29, 0x857a6e], [[0x6a4636, 0x7a5240, 0x573a2d, 0x86604c], 0x35241d, 0x95705a], [[0x2f2e33, 0x3b3a40, 0x26252a, 0x47464d], 0x17161a, 0x58565e], [[0x8d8577, 0x9c9486, 0x7a7366, 0xaaa292], 0x4f4a41, 0xb9b1a1], [[0x4a5340, 0x59634c, 0x3d4535, 0x667056], 0x272d21, 0x76806a]];
// Feuer je Ereignis: gewöhnlich, Magnesium, Kupfer, Kalium, Strontium. [Mantel, Kern, Zungen, Zungenkern]
const GLUTEN = [[0xff5a1a, 0xffdca8, 0xff4a14, 0xffb060], [0x4a90ff, 0xe4f2ff, 0x2f6cff, 0x9fd0ff], [0x2fc88a, 0xe0ffee, 0x1fa070, 0x8af0c0], [0xa060e8, 0xf0e0ff, 0x8040d0, 0xd0a8ff], [0xff3a3a, 0xffd0c0, 0xe02a2a, 0xff8a70]];
const stein = () => STEINE[wie(5)], glut = () => GLUTEN[[0, 1, 0, 2, 4, 0, 3][wie(7)]];
// Fels mit Halbmesser 1, rundum zerklüftet
export const fels = (saat = 0, fein = 1, farben = stein()[0]) => { const g = new THREE.IcosahedronGeometry(1, fein), p = g.attributes.position, da = new Map(); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), s = [x, y, z].map(q => q.toFixed(3)).join(); if (!da.has(s)) da.set(s, 0.78 + 0.36 * los(da.size * 3 + saat * 17)); const m = da.get(s); p.setXYZ(i, x * m, y * m, z * m); } return t(g, m => farben[Math.floor(los(m.x * 7 + m.y * 13 + m.z * 29 + saat) * farben.length)], [0, 0, 0], [0, 0, 0], [1, 1, 1], 0.05); };
const mulde = (l, b, r) => auf([t(Rohr(r, r * 1.1, 0.07, 9), stein()[2], [0, 0, 0]), t(scheibe(r * 0.8, 9), stein()[1], [0, 0.045, 0], [-PI / 2, 0, 0])], richtung([l, b]), 0.93, 1, 0);
// Feuerschweif, zeigt nach +y und hängt hinter dem Fels
const flammen = (r, lang, n, saat, [f, kern, f2, kern2]) => [strahl({ f, kern, r: r * 1.12, h: lang * 1.5, n: 14, auf: true, wind: 0.02 }), mal(n, i => { const a = i / n * 6.283 + saat; return strahl({ f: f2, kern: kern2, r: r * 0.3, h: lang * (0.7 + 0.5 * los(i + saat * 9)), n: 5, ort: [Math.cos(a) * r * 0.72, 0, Math.sin(a) * r * 0.72], auf: true, wind: 0.05, stark: 0.7 }); })];
const feuer = (r, lang, n) => { const g = glut(); return modell(`feuer:${r}:${lang}:${n}:${g[0]}`, b => { b.schein(flammen(r, lang, n, 1, g)); }); };
// Risse, aus denen es leuchtet
const RISSE = [[[-32, 44], [-44, 30], [-38, 16], [-56, 4], [-50, -16]], [[30, 52], [44, 40], [40, 24], [58, 12], [54, -6]], [[-6, 74], [6, 60], [-4, 50], [8, 40], [-3, 22], [9, 6]], [[-22, -42], [-38, -48], [-30, -62]], [[24, -44], [36, -38], [46, -52]], [[-20, 10], [-4, -4], [14, -12], [22, -30]]];
const riss = (l, [, kern, f2], dick = 1) => l.slice(1).map((p, i) => { const a = richtung(l[i]).multiplyScalar(0.99).toArray(), c = richtung(p).multiplyScalar(0.99).toArray(); return stab(a, c, Math.max(0.014, 0.05 - i * 0.008) * dick, i % 2 ? kern : f2, 4); });
// Ergebnis: { g, stelle(T, winkel, glut) }, winkel: wohin der Schweif zeigt (0 oben, im Bogenmaß gegen den Uhrzeiger)
export function meteor(art = 0, saat = art) {
  const g = new THREE.Group(), n = WIE.folge % 35, G = glut(), form = saat * 3 + art + n * 11, kopf = modell(`meteor:${art}:${saat}:${n}`, b => { b.matt(fels(form, 2), mulde(-58, 38, 0.24), mulde(62, -14, 0.2), mulde(-10, -22, 0.27), mulde(20, 46, 0.2)); b.licht([art, art + 3].map(k => riss(RISSE[k % 6], G, 1.15))); }), f = feuer(1.02, 3.6, 7); g.add(kopf, f); f.position.z = -0.25; const wirbel = (los(form) - 0.5) * 2.4;
  return { g, kopf, f, stelle(T, winkel = 0, glut = 1) { f.rotation.z = winkel; f.scale.set(1 + 0.05 * Math.sin(T * 31 + saat), glut * (1 + 0.13 * Math.sin(T * 23 + saat * 2) + 0.08 * Math.sin(T * 41)), 1); kopf.rotation.set(0, Math.sin(T * 0.7 + saat) * 0.5, T * wirbel); } };
}
// Der große Brocken: bekommt immer mehr glühende Risse und platzt, oder er fliegt vorbei
export function grosserBrocken() {
  const g = new THREE.Group(), leib = new THREE.Group(), n = WIE.folge % 35, G = glut(), stein = modell('brocken' + n, b => b.matt(fels(5 + n * 7, 3), mulde(-64, 40, 0.2), mulde(66, -20, 0.22), mulde(-28, -18, 0.34), mulde(46, 38, 0.2), mulde(10, 66, 0.24), mulde(14, 8, 0.16))), spalt = RISSE.map((l, i) => modell(`riss:${i}:${G[0]}`, b => b.licht(riss(l, G, 1.3)))), f = feuer(1.08, 3.0, 10);
  leib.add(stein, ...spalt); g.add(leib, f); f.position.z = -0.3;
  // risse: 0 bis 5. Der erste glüht von Anfang an
  return { g, leib, stelle(T, { risse = 0, winkel = 0, glut = 1, zittern = 0 } = {}) { spalt.forEach((s, i) => { s.visible = risse >= i; }); f.rotation.z = winkel; f.scale.set(1 + 0.05 * Math.sin(T * 29), Math.max(0.001, glut * (1 + 0.12 * Math.sin(T * 21) + 0.07 * Math.sin(T * 37))), 1); f.visible = glut > 0.02; leib.position.set(Math.sin(T * 53) * 0.05 * zittern, Math.sin(T * 61 + 1) * 0.05 * zittern, 0); leib.rotation.set(Math.sin(T * 0.5) * 0.12, Math.sin(T * 0.37) * 0.35, Math.sin(T * 0.8) * 0.16 + Math.sin(T * 47) * 0.03 * zittern); } };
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
export const SCHEIN = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, toneMapped: false, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });

// ---------- Komet ----------
// Jeder Komet anders: [Ionenschweif, Kern, Staubschweif, Staubkern, Eis hell, Eis dunkel]
const KOMETEN = [[0x3f9cf0, 0xeaf8ff, 0xc8a878, 0xfff0d8, 0xb8d4e0, 0x6f8ea0], [0x38c890, 0xeafff4, 0xb8a888, 0xfff4e0, 0xa8ccbc, 0x5c8478], [0xe89a3a, 0xfff4dc, 0xd8703a, 0xffe0c0, 0xd0bc9c, 0x86705a], [0x8a6cf0, 0xf4ecff, 0xc088a8, 0xffe4f0, 0xbcb4d4, 0x726a90], [0xe05a4a, 0xfff0e8, 0xc89a58, 0xffeccc, 0xd0aca0, 0x84625a], [0x58d0e0, 0xf0ffff, 0xa8b0c0, 0xf0f4ff, 0xc0dce0, 0x6c8c94]];
// Ein schmutziger Eisbrocken mit Kristallen und Düsen, aus denen es sprüht. Zwei Schweife: einer aus leuchtendem Gas, einer aus Staub
export function komet() {
  const n = WIE.folge % 30, [ion, kern, staub, staub2, eis, dunkel] = KOMETEN[wie(6)], farben = [eis, dunkel, farbmix(eis, dunkel, 0.5), farbmix(eis, 0xffffff, 0.35)], g = new THREE.Group(), leib = new THREE.Group(), ball = modell('komet' + n, b => {
    b.matt(fels(40 + n * 9, 3, farben), mal(11, i => { const l = -75 + (i * 47 + n * 13) % 150, h = -50 + (i * 31 + n * 7) % 120; return auf([t(Kegel(0.11, 0.4 + 0.36 * los(i + n), 5), farbmix(eis, 0xffffff, los(i) * 0.5), [0, 0.1, 0], [0.3, 0, 0.2])], richtung([l, h]), 0.86); })); b.glanz([[-52, -28], [56, -34], [-20, -48], [34, 30], [-8, 12], [18, -8]].map(p => auf([t(new THREE.OctahedronGeometry(0.15), farbmix(kern, ion, 0.25))], richtung(p), 0.93)));
    b.licht([0, 2, 5].map(k => riss(RISSE[(k + n) % 6], [0, kern, ion], 0.7))); b.schein([[-64, 20], [50, 50], [70, -20]].map(p => auf([strahl({ f: ion, kern, r: 0.13, h: 1.1, n: 6, auf: true, wind: 0.05, stark: 0.7 })], richtung(p), 0.85))); }),
    schweif = modell('kometschweif' + wie(6), b => b.schein(strahl({ f: ion, kern, r: 1.1, h: 8.4, n: 14, auf: true, wind: 0.015 }), strahl({ f: ion, kern, r: 0.5, h: 10.5, n: 8, auf: true, wind: 0.03, stark: 0.8 }), bewege([strahl({ f: staub, kern: staub2, r: 1.0, h: 6.2, n: 12, auf: true, wind: 0.03, stark: 0.55 })], [0.15, 0, -0.2], [0, 0, -0.2]), bewege([strahl({ f: staub, kern: staub2, r: 0.7, h: 4.6, n: 9, auf: true, wind: 0.05, stark: 0.4 })], [0.3, 0, -0.3], [0, 0, -0.42])));
  leib.add(ball); g.add(schweif, leib); schweif.position.z = -0.35;
  return { g, leib, stelle(T, { winkel = 0, lang = 1, zittern = 0, dick = 1 } = {}) { schweif.rotation.z = winkel + Math.sin(T * 1.7) * 0.03; schweif.scale.set(1 + 0.04 * Math.sin(T * 11), lang * (1 + 0.05 * Math.sin(T * 9)), 1); leib.scale.set(dick, 2 - dick, dick); leib.position.set(Math.sin(T * 49) * 0.045 * zittern, Math.sin(T * 57 + 1) * 0.045 * zittern, 0); leib.rotation.set(Math.sin(T * 0.6) * 0.2, T * 0.25, Math.sin(T * 0.9) * 0.15); } };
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
// Ein Funkeln mit vier schmalen Spitzen
const funkelform = () => { const p = [], r = Array.from({ length: 8 }, (_, i) => { const a = i * PI / 4 + PI / 2, k = i % 2 ? 0.2 : i % 4 ? 0.8 : 1.15; return [Math.cos(a) * k, Math.sin(a) * k]; }); r.forEach(([x, y], i) => { const [u, v] = r[(i + 1) % 8]; p.push(0, 0, 0.22, x, y, 0, u, v, 0, 0, 0, -0.22, u, v, 0, x, y, 0); }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; };
const kantig = form('sternchen', () => { const g = funkelform(), n = g.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const h = [1, 0.86, 0.94, 0.8][Math.floor(i / 3) % 4]; c.fill(h, i * 3, i * 3 + 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; });
export const LEUCHTET = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
// Viele kleine Sterne mit Schein. stell(i, ort, dreh, größe, farbe)
export const sternchen = n => { const g = new THREE.Group(), kern = new Herde([[kantig, LEUCHTET, true]], n), schein = new Herde([[lichtpunkt(), SCHEIN, true]], n); g.add(schein.g, kern.g); return { g, stell(i, ort, dreh, gross, farbe, hell = 1) { kern.stell(i, ort, dreh, gross, farbe); schein.stell(i, ort, dreh, gross * 2.9 * hell, farbe); }, fertig(k) { kern.fertig(k); schein.fertig(k); } }; };
// Der große Wunschstern: ein Kern aus Licht mit langen Strahlen, die sich langsam gegeneinander drehen. Jedes Mal in einer anderen Sternfarbe
const STERNLICHT = [[0xffe2a0, 0xfff8e8, 0xffb04a], [0xa8ccff, 0xf4f9ff, 0x5a94ff], [0xffb890, 0xfff2e8, 0xff7a4a], [0xc8b8ff, 0xfaf6ff, 0x8a6cf0], [0xa8f0e0, 0xf4fffc, 0x40c0a8]];
const strahlenkranz = (n, lang, breit, f) => { const c = new THREE.Color(f), g = new THREE.BufferGeometry(), p = [], q = []; for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + PI / 2, l = lang * (i % 2 ? 0.52 : 1), b = breit * (i % 2 ? 0.7 : 1); for (const s of [-1, 1]) { p.push(0, 0, 0, Math.cos(a + s * 0.5) * b, Math.sin(a + s * 0.5) * b, 0, Math.cos(a) * l, Math.sin(a) * l, 0); q.push(c.r, c.g, c.b, 0, 0, 0, 0, 0, 0); } } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(q, 3)); return g; };
export function traumstern() {
  const n = wie(5), [f, kern, rand] = STERNLICHT[n], g = new THREE.Group(), leib = modell('wunschstern' + n, b => b.licht(t(Kugel(0.3, 2), kern))), kranz = [[8, 2.5, 0.34, f], [12, 1.5, 0.26, rand], [4, 3.6, 0.2, kern]].map(([z, l, b, c], i) => { const o = new THREE.Mesh(form(`kranz${n}:${i}`, () => strahlenkranz(z, l, b, c)), SCHEIN); o.position.z = -0.05 * i; return o; }), schein = new THREE.Mesh(form('sternhof' + n, () => { const q = lichtpunkt().clone(), c = q.attributes.color, x = new THREE.Color(rand); for (let i = 0; i < c.count; i++) c.setXYZ(i, c.getX(i) * x.r, c.getY(i) * x.g, c.getZ(i) * x.b); return q; }), SCHEIN); schein.position.z = -0.4;
  g.add(schein, ...kranz, leib); return { g, stelle(T, { wach = false } = {}) { const hell = wach ? 1.25 : 1; kranz.forEach((o, i) => { o.rotation.z = T * [0.11, -0.16, 0.05][i]; o.scale.setScalar(hell * (1 + 0.07 * Math.sin(T * (2.3 + i) + i * 2))); }); schein.scale.setScalar(hell * (3.4 + 0.25 * Math.sin(T * 3))); } };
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
