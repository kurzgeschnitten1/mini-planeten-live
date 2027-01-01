// Kleinteile, die viele Geschenk-Dinge brauchen: Stangen, Funkeln, Herzen, Figuren. Alles sparsam mit Dreiecken
import { THREE, V, PI, t, Kiste, Kugel, Rohr, Kegel, Reif, Dreh, Stern, Dreiecke, bewege } from './bausteine.js';
import { klemm, misch, weich } from './huhn.js';
import { kasten } from './grundlagen.js';
import { AN } from './bausatz.js';

export const TAU = PI * 2, reihe = (n, f) => Array.from({ length: n }, (_, i) => f(i, i / n * TAU));
// Offenes Rohr ohne Deckel, für Stiele und Stangen
export const stange = (d, h, f, ort = [0, h / 2, 0], dreh = [0, 0, 0], n = 3) => t(new THREE.CylinderGeometry(d, d * 1.2, h, n, 1, true), f, ort, dreh);
// Stange von a nach b
export const strebe = (a, b, d, f, n = 4) => { const A = V(...a), B = V(...b), v = B.clone().sub(A), g = new THREE.CylinderGeometry(d, d, v.length(), n, 1, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), v.clone().normalize())); const m = A.add(B).multiplyScalar(0.5); return t(g, f, m.toArray()); };
// Schlauch durch Punkte, sparsam
export const linie = (p, d, f, n = 8, ecken = 4) => t(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q => V(...q))), n, d, ecken), f);
// Schlauch, der von dick (d0) nach dünn (d1) läuft: Wurzeln, Schwänze, Fangarme
export const arm = (p, d0, d1, f, n = 10, ecken = 5, streu = 0) => { const k = new THREE.CatmullRomCurve3(p.map(q => V(...q))), g = new THREE.TubeGeometry(k, n, 1, ecken), a = g.attributes.position, m = V(0, 0, 0); for (let i = 0; i <= n; i++) { k.getPointAt(i / n, m); const r = misch(d0, d1, i / n); for (let j = 0; j <= ecken; j++) { const q = i * (ecken + 1) + j; a.setXYZ(q, m.x + (a.getX(q) - m.x) * r, m.y + (a.getY(q) - m.y) * r, m.z + (a.getZ(q) - m.z) * r); } } return t(g, f, [0, 0, 0], [0, 0, 0], [1, 1, 1], streu); };
// Kurve durch Punkte. folge stellt ein Objekt darauf: u von 0 bis 1, Nase +x voraus
export const kurve = p => new THREE.CatmullRomCurve3(p.map(q => V(...q))), folge = (o, k, u, hoch = 0) => { k.getPoint(klemm(u), o.position); k.getTangent(klemm(u), hilfe); o.position.y += hoch; o.rotation.set(0, Math.atan2(-hilfe.z, hilfe.x), Math.asin(klemm(hilfe.y, -1, 1)), 'YZX'); return o; };
const hilfe = V(0, 0, 0);
// Rinne entlang einer Kurve: Boden in der Mitte, Ränder links und rechts, für Rutschen und Rodelbahnen
export const rinne = (k, boden, rand, { n = 16, breit = 0.26, hoch = 0.22 } = {}) => { const quer = i => { const u = i / n, m = k.getPoint(u), v = k.getTangent(u), w = V(0, 1, 0).cross(v).normalize(), h = v.clone().cross(w); return [[-breit * 1.62, hoch], [-breit, 0], [breit, 0], [breit * 1.62, hoch]].map(([a, b]) => m.clone().addScaledVector(w, a).addScaledVector(h, b).toArray()); }, l = [[], []]; for (let i = 0; i < n; i++) { const a = quer(i), c = quer(i + 1); for (let j = 0; j < 3; j++) l[j === 1 ? 0 : 1].push([a[j], a[j + 1], c[j + 1]], [a[j], c[j + 1], c[j]]); } return [t(Dreiecke(l[0]), boden), t(Dreiecke(l[1]), rand)]; };
// Streifen entlang einer Kurve, immer zur Kamera gedreht: Straßen ins All, Bänder
export const streifen = (k, breit, f, n = 16, tief = 0) => { const blick = V(0, 0.3, 1).normalize(), l = [], P = reihe(n + 1, i => { const u = i / n, m = k.getPoint(u).addScaledVector(blick, tief), q = k.getTangent(u).cross(blick).normalize().multiplyScalar((typeof breit === 'function' ? breit(u) : breit) / 2); return [m.clone().add(q).toArray(), m.clone().sub(q).toArray()]; }); for (let i = 0; i < n; i++) l.push([P[i][0], P[i][1], P[i + 1][1]], [P[i][0], P[i + 1][1], P[i + 1][0]]); return t(Dreiecke(l), f); };
export const scheibe = (r, f, ort = [0, 0, 0], dreh = [0, 0, 0], n = 10, sk = [1, 1, 1]) => t(new THREE.CircleGeometry(r, n), f, ort, dreh, sk);
export const halbkugel = (r, f, ort = [0, 0, 0], dreh = [0, 0, 0], sk = [1, 1, 1], n = 10, m = 4, bis = PI / 2) => t(new THREE.SphereGeometry(r, n, m, 0, TAU, 0, bis), f, ort, dreh, sk);
// Flacher Funkelstern mit vier Spitzen, acht Dreiecke
export const funkel = (g, f, ort, dreh = 0) => t(Dreiecke(reihe(4, (_, a) => { const p = (w, q) => [Math.cos(w) * q * g, Math.sin(w) * q * g, 0]; return [[[0, 0, 0], p(a - PI / 4, 0.28), p(a, 1)], [[0, 0, 0], p(a, 1), p(a + PI / 4, 0.28)]]; }).flat()), f, ort, [0, 0, dreh]);
// Flacher Funkenstrich von a nach b, zur Kamera gedreht, vorne am breitesten: zwei Dreiecke. Zwei über Kreuz sind ein kleiner Funke
export const raute = (a, b, w, f, voll = 0.7) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1, m = [a[0] + x * voll, a[1] + y * voll, a[2] + (b[2] - a[2]) * voll], q = [-y / l * w, x / l * w]; return t(Dreiecke([[a, [m[0] + q[0], m[1] + q[1], m[2]], b], [a, b, [m[0] - q[0], m[1] - q[1], m[2]]]]), f); };
export const funke = (g, f, [x, y, w], dreh = 0) => [0, PI / 2].map(k => { const c = Math.cos(dreh + k) * g, s = Math.sin(dreh + k) * g; return raute([x - c, y - s, w], [x + c, y + s, w], g * 0.3, f, 0.5); });
// Wie weit ist ein Umlauf, 0 bis 1? Gezählt ab der Ankunft der Kamera, davor zählt er richtig rückwärts (kein Minus)
export const umlauf = (T, takt, ab = 0) => { const u = (T - AN) / takt + ab; return u - Math.floor(u); };
// Runde um den Planeten: vorne langsam und immer aufrecht von links nach rechts, hinten schnell wieder herum. Nase ist +x
export const runde = (o, T, { takt = 9, ab = 0.77, weit = 4.45, hoch = -0.7, wippe = 0.14, hinter = 0, roll = 0.38, tempo = 2.3 } = {}) => { const v = umlauf(T, takt, ab - hinter) * TAU, a = v - 0.45 * Math.sin(v); o.position.set(Math.sin(a) * weit, hoch + 1.3 - 1.3 * Math.cos(a) + Math.sin(T * tempo - hinter * 9) * wippe, Math.cos(a) * weit); o.rotation.set(roll, a, Math.cos(T * tempo - hinter * 9) * wippe * 0.9, 'YZX'); };
// Etwas rieselt von oben nach unten und wird an beiden Enden klein. i von n Gruppen
export const riesel = (T, i, n, dauer, oben, unten, o, g = 1) => { const u = (T / dauer + i / n) % 1; o.position.y = misch(oben, unten, u); o.scale.setScalar(g * Math.max(0.001, weich(0, 0.12, u) * (1 - weich(0.88, 1, u)))); };
// Herz mit wenigen Dreiecken: Halbmesser etwa 1, dick 0,5
const herzpunkte = [[0, -0.95], [-0.62, -0.32], [-1.05, 0.2], [-1.0, 0.68], [-0.62, 0.95], [-0.22, 0.86], [0, 0.55], [0.22, 0.86], [0.62, 0.95], [1.0, 0.68], [1.05, 0.2], [0.62, -0.32]], herzform = new THREE.Shape(); herzpunkte.forEach(([x, y], i) => herzform[i ? 'lineTo' : 'moveTo'](x, y));
export const herz = (f, ort = [0, 0, 0], dreh = [0, 0, 0], g = 1, streu = 0) => { const h = new THREE.ExtrudeGeometry(herzform, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.2, bevelSize: 0.14, bevelSegments: 1 }); h.translate(0, 0, -0.08); return t(h, f, ort, dreh, [g, g, g], streu); };
export const stern = (f, ort = [0, 0, 0], dreh = [0, 0, 0], g = 0.3, dick = 0.4) => t(Stern(), f, ort, dreh, [g, g, dick]);
// Kristall: sechs Seiten, oben spitz
export const zacke = (r, h, f, ort = [0, 0, 0], dreh = [0, 0, 0], n = 5) => t(new THREE.ConeGeometry(r, h, n, 1, true), f, ort, dreh, [1, 1, 1], 0.1);
export const muenze = (r, f = 0xffc21f, ort = [0, 0, 0], dreh = [0, 0, 0]) => t(Rohr(r, r, r * 0.3, 8), f, ort, dreh);
// Laterne an einer Schnur
export const laterne = (ort, f = 0xffe27a, g = 1) => t(new THREE.SphereGeometry(0.11 * g, 6, 4), f, ort);
// Wölkchen aus drei Kugeln
export const wolke = (f, g = 1, ort = [0, 0, 0]) => [[0, 0, 0, 0.4], [0.4, -0.06, 0.05, 0.28], [-0.38, -0.05, 0.02, 0.26]].map(([x, y, w, r]) => t(Kugel(r * g, 1), f, [ort[0] + x * g, ort[1] + y * g, ort[2] + w * g]));
// Figur mit Gesicht nach +z, das Nötigste: Kopf, zwei Augen
export const augen = (x, y, w, g = 0.08, f = 0x1b1740) => [-1, 1].flatMap(s => [t(Kugel(g, 0), f, [s * x, y, w], [0, 0, 0], [1, 1.2, 0.6]), t(Kugel(g * 0.4, 0), 0xffffff, [s * x + g * 0.3, y + g * 0.45, w + g * 0.55])]);
// Astronaut, sitzt: Beine nach vorne, die rechte Hand hält etwas. Rund 1,2 hoch
export const angler = (f = 0xff7a2f) => [t(Kugel(0.4, 1), 0xf4f6ff, [0, 1.05, 0]), t(Kugel(0.31, 1), 0xffb347, [0, 1.05, 0.18], [0, 0, 0], [1, 0.8, 0.8]), t(Kiste(0.62, 0.62, 0.46, 0.14), 0xf4f6ff, [0, 0.42, 0]), t(kasten(0.44, 0.5, 0.2), 0xc9d2ee, [0, 0.5, -0.32]), t(kasten(0.34, 0.16, 0.04), f, [0, 0.5, 0.24]), ...[-1, 1].flatMap(s => [t(kasten(0.2, 0.2, 0.6), 0xf4f6ff, [s * 0.18, 0.12, 0.34]), t(kasten(0.22, 0.3, 0.2), f, [s * 0.18, -0.04, 0.66]), t(Rohr(0.09, 0.09, 0.5, 5), 0xf4f6ff, [s * 0.36, 0.56, 0.24], [PI / 2 - 0.5, 0, s * -0.25])])];
// Winziges Küken für den Hintergrund, 150 Dreiecke, gleiche Maße wie kuekenKlein: etwa 2,2 hoch, schaut nach +z
export const kueckchen = (f = 0xffd84a) => [t(Kugel(0.76, 0), f, [0, 0.74, 0], [0, 0.6, 0], [1.05, 0.95, 1]), t(Kugel(0.58, 1), 0xffe06a, [0, 1.58, 0.08]), t(Kegel(0.16, 0.34, 4), 0xff8f1f, [0, 1.5, 0.72], [PI / 2, 0, 0]), [-1, 1].map(q => [scheibe(0.12, 0x1b1740, [q * 0.24, 1.72, 0.61], [-0.15, q * 0.35, 0], 7), t(Kegel(0.2, 0.62, 3), 0xffc21f, [q * 0.8, 0.85, 0], [0, 0, q * 0.6], [1, 1, 0.5])])];
// Koralle mit drei Ästen, etwa 1,3 hoch
export const koralle = (f, g, ort) => bewege([strebe([0, 0, 0], [0, 0.75, 0], 0.13, f, 4), strebe([0, 0.3, 0], [0.42, 0.95, 0.05], 0.1, f, 4), strebe([0, 0.35, 0], [-0.4, 0.9, -0.05], 0.1, f, 4), strebe([0, 0.7, 0], [0.12, 1.25, 0.1], 0.1, f, 4), [[0, 1.27, 0.1], [0.44, 1.0, 0.05], [-0.42, 0.95, -0.05]].map(p => t(Kugel(0.17, 0), f, p[0] === 0 ? [0.12, 1.3, 0.1] : p))].flat(3), ort, [0, 0, 0], g);
// Kleine schwebende Insel: oben flach bei y = 0, darunter Fels
export const insel = (r = 1.1, gras = 0x6fcf5a, fels = 0x8d86b0) => [t(new THREE.CylinderGeometry(r, r * 0.66, 0.5, 10), m => m.y > -0.12 ? gras : fels, [0, -0.25, 0], [0, 0, 0], [1, 1, 0.9], 0.05), t(Kegel(r * 0.66, r * 0.95, 7), fels, [0, -0.48 - r * 0.42, 0], [PI, 0, 0], [1, 1, 0.9], 0.1)];
export { bewege, Reif, Kegel, Dreh };
