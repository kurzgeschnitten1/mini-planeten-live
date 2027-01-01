// Der Boden der Planeten: zwanzig Zeitalter, dazu die vier Verwandlungen durch Geschenke (Eis, Ozean, Urzeit, Leuchten).
// Halbmesser immer 3. Pflanzen stehen einzeln bereit, damit der Planet dort Platz lassen kann, wo gebaut ist.
import { THREE, z, neueSaat, V, PI, t, Kiste, Kugel, Rohr, Kegel, bewege, auf, hoehe, baumA, baumB, blume, haus, palme, matt, licht } from './bausteine.js';
import { Vorrat, fuege, lage, netzAus } from './bausatz.js';
import { kasten } from './grundlagen.js';
import { bodenwert } from './film.js';

export const R = 3;
// ---------- Bewuchs ----------
const krater = [t(new THREE.TorusGeometry(0.5, 0.13, 6, 14), 0xc6c3da, [0, 0.02, 0], [PI / 2, 0, 0]), t(Rohr(0.45, 0.45, 0.05, 14), 0x67648a)];
// Kleine Kuppelhäuser mit hellem Eingang und Antenne
const kuppelhaus = f => [t(new THREE.SphereGeometry(0.62, 11, 4, 0, 6.3, 0, PI / 2), 0xf4f6ff, [0, 0.08, 0]), t(Rohr(0.68, 0.72, 0.18, 11), f, [0, 0.07, 0]), t(kasten(0.3, 0.36, 0.2), f, [0, 0.2, 0.56]), t(kasten(0.18, 0.26, 0.06), 0xffe690, [0, 0.17, 0.68]), t(Rohr(0.025, 0.025, 0.36, 4), 0x67648a, [0, 0.84, 0]), t(Kugel(0.09, 0), f, [0, 1.06, 0])];
const busch = [t(Kugel(0.3, 1), 0x7fae5a, [0, 0.14, 0], [0, 0, 0], [1, 0.7, 1])], moosfleck = [t(Kugel(0.34, 1), 0x8fbf62, [0, 0.05, 0], [0, 0, 0], [1.2, 0.35, 1])];
const kuh = [t(Kiste(0.6, 0.36, 0.34, 0.1), 0xffffff, [0, 0.42, 0]), t(Kiste(0.26, 0.26, 0.26, 0.07), 0x3a2f4b, [0.4, 0.58, 0]), ...[[-0.2, 0.1], [0.2, 0.1], [-0.2, -0.1], [0.2, -0.1]].map(([x, w]) => t(Rohr(0.05, 0.05, 0.28, 5), 0x3a2f4b, [x, 0.14, w]))];
const boot = [t(Kiste(0.8, 0.22, 0.36, 0.08), 0xe8344e, [0, 0.12, 0]), t(Kegel(0.36, 0.8, 3), 0xffffff, [0, 0.68, 0], [0, 0.5, 0], [1, 1, 0.25])];
// Was ein Haus ist, steht mit anderen in einer Ortschaft
const bewohnt = l => Object.assign(l, { bau: true });
export const turmA = (f, h = 1.9) => bewohnt([t(kasten(0.55, h, 0.55), f, [0, h / 2, 0]), t(kasten(0.4, 0.3, 0.4), f, [0, h + 0.12, 0]), t(kasten(0.6, 0.06, 0.6), 0x2a303a, [0, h, 0]), t(Rohr(0.015, 0.02, 0.5, 4), 0x8d97a6, [0.1, h + 0.5, 0.08]), ...[0.35, 0.68, 1.02, 1.36, 1.7].filter(y => y < h - 0.12).flatMap((y, i) => [t(kasten(i % 2 ? 0.13 : 0.34, 0.1, 0.575), 0xffe690, [i % 2 ? -0.11 : 0, y, 0]), t(kasten(0.575, 0.1, i % 3 ? 0.13 : 0.34), 0xffe690, [0, y, i % 3 ? 0.11 : 0])])]);
const neon = f => [t(Rohr(0.1, 0.17, 0.2, 6), 0x141926, [0, 0.1, 0]), t(Rohr(0.03, 0.045, 1.5, 5), 0x1c2230, [0, 0.8, 0]), t(kasten(0.075, 0.72, 0.075), f, [0, 1.12, 0]), t(new THREE.TorusGeometry(0.17, 0.022, 4, 12), f, [0, 1.52, 0], [PI / 2, 0, 0])];
export const kristall = (f, g = 1) => [t(new THREE.OctahedronGeometry(0.42 * g), f, [0, 0.55 * g, 0], [0, 0.4, 0], [0.75, 1.9, 0.75], 0.12), t(new THREE.OctahedronGeometry(0.26 * g), f, [0.34 * g, 0.28 * g, 0.1], [0, 0, -0.5], [0.7, 1.7, 0.7], 0.12), t(new THREE.OctahedronGeometry(0.22 * g), f, [-0.3 * g, 0.22 * g, 0.12], [0, 0, 0.55], [0.7, 1.6, 0.7], 0.12)];
export const pilz = (f, g = 1) => [t(Rohr(0.14 * g, 0.2 * g, 0.9 * g, 8), 0xfff1d8, [0, 0.45 * g, 0]), t(new THREE.SphereGeometry(0.58 * g, 12, 6, 0, 6.3, 0, PI / 2), f, [0, 0.8 * g, 0], [0, 0, 0], [1, 0.8, 1]), ...[[0.26, 0.26], [-0.32, 0.16], [0.02, -0.32]].map(([x, w]) => t(Kugel(0.12 * g, 0), 0xffffff, [x * g, 1.13 * g, w * g]))];
const haeuser = [haus(0xd6cdbd, 0x8a4332), haus(0xbcc6d0, 0x37475c), haus(0xcdb79c, 0x4c4349)].map(bewohnt), goldhaeuser = [haus(0xf3e2b0, 0xb9782a), haus(0xe2c078, 0x8a4a28), haus(0xf4efe2, 0xc99a34)].map(bewohnt);
const zapfen = [t(Kegel(0.3, 1.5, 5), 0xbfeaff, [0, 0.7, 0], [0, 0, 0], [1, 1, 1], 0.06), t(Kegel(0.22, 1, 5), 0xe4f7ff, [0.32, 0.45, 0.1], [0, 0, -0.25]), t(Kegel(0.18, 0.8, 5), 0x9fdcff, [-0.28, 0.35, 0.12], [0, 0, 0.3])];
const schneetanne = [t(Rohr(0.09, 0.13, 0.5, 6), 0x8a6a4a, [0, 0.25, 0]), t(Kegel(0.55, 0.95, 7), 0xeaf6ff, [0, 0.85, 0]), t(Kegel(0.42, 0.8, 7), 0xffffff, [0, 1.35, 0])];
const farn = [0, 1, 2, 3, 4, 5, 6].map(i => t(Kegel(0.17, 1.2, 4), i % 2 ? 0x2f8f3f : 0x4fb04a, [Math.cos(i * 0.9) * 0.35, 0.4, Math.sin(i * 0.9) * 0.35], [Math.sin(i * 0.9) * 0.85, 0, -Math.cos(i * 0.9) * 0.85]));
const wolke = [[0, 0, 0, 0.5], [0.5, -0.05, 0.05, 0.38], [-0.5, -0.06, 0, 0.36], [0.15, 0.25, 0, 0.34]].map(([a, b, c, r]) => t(Kugel(r, 2), 0xffffff, [a, b, c], [0, 0, 0], [1, 0.7, 0.8]));
export const WOLKE = fuege(wolke); const woelkchen = [[0, 0, 0, 0.52], [0.5, -0.05, 0.05, 0.4], [-0.5, -0.06, 0, 0.38], [0.15, 0.25, 0, 0.36]].map(([a, b, c, r]) => t(Kugel(r, 1), 0xffffff, [a, b, c], [0, 0, 0], [1, 0.7, 0.8]));
const zahnrad = (r, f, zahn = 12, d = 0.36) => [t(Rohr(r, r, d, 28), f, [0, 0, 0], [PI / 2, 0, 0]), ...Array.from({ length: zahn }, (_, i) => { const a = i / zahn * 6.283; return t(kasten(0.32 * r, 0.26 * r, d), f, [Math.cos(a) * r * 1.1, Math.sin(a) * r * 1.1, 0], [0, 0, a]); }), t(Rohr(r * 0.62, r * 0.62, d * 1.1, 24), 0x8a5a2b, [0, 0, 0], [PI / 2, 0, 0]), t(Rohr(r * 0.26, r * 0.26, d * 1.3, 16), 0xf4f6ff, [0, 0, 0], [PI / 2, 0, 0])];
const insel = f => [t(Kegel(0.7, 0.9, 7), 0x9a7ad0, [0, -0.45, 0], [PI, 0, 0]), t(Rohr(0.72, 0.7, 0.16, 7), 0x7ed056, [0, 0.05, 0]), ...bewege(f, [0, 0.12, 0], [0, 0, 0], 0.55)];
export const KRONE = [t(new THREE.CylinderGeometry(1.75, 1.6, 0.75, 28, 1, true), 0xd8a038), ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap(i => { const a = i / 8 * 6.283; return [t(Kegel(0.42, 1.25, 4), 0xe8b850, [Math.cos(a) * 1.72, 0.85, Math.sin(a) * 1.72], [0, -a, 0], [0.5, 1, 1]), t(Kugel(0.17, 1), [0xb02840, 0x2878a8, 0x2f8a58][i % 3], [Math.cos(a) * 1.78, 1.55, Math.sin(a) * 1.78]), t(Kugel(0.15, 1), [0x2878a8, 0xb02840][i % 2], [Math.cos(a) * 1.78, 0, Math.sin(a) * 1.78])]; })];

// ---------- Zeitalter ----------
// farben: Wasser, Ufer, Land, Höhen. meer: je größer, desto mehr Wasser (-9 heißt keins). hof: Farbe der Luft
const GRUEN = [0x35a7ee, 0xf6dc93, 0x7ed056, 0x56b24a], STADT = [0x35a7ee, 0xc9cede, 0x9fc77c, 0xb9bfd2], NACHT = [0x2a4aa8, 0x6a74b4, 0x4a5390, 0x6872b0];          // hell genug, dass sich die Nachtseite vom schwarzen All abhebt, dunkel genug, dass die Fenster leuchten
export const ALTER = [
  { farben: [0x7d7a9c, 0x928fb0, 0xa5a2c0, 0xbab7d0], grau: true, arten: [krater], viele: 17, gross: 0.52 },
  { farben: [0x8683a6, 0x9d9abb, 0xb2afca, 0xc8c5da], grau: true, arten: [krater, kuppelhaus(0xff7a2f), kuppelhaus(0x3f8cff)], viele: 19, gross: 0.4, kette: true },
  { farben: [0x4aa8d8, 0x8f8aa8, 0x86b36a, 0x6fae58], moos: true, arten: [busch, moosfleck, moosfleck, krater], viele: 34, gross: 0.4, hof: [0x7fd0ff, 0.5], wolken: 3 },
  { farben: GRUEN, meer: -0.8, arten: [baumA, baumB, baumA, blume(0xff6fae), blume(0xffffff), kuh], viele: 72, gross: 0.32, hof: [0x7fd0ff, 0.7], wolken: 1 },
  { farben: [0x2f9fee, 0xf6dc93, 0x86d35a, 0x5cba4e], meer: 0.1, arten: [palme, palme, baumB, haeuser[1]], viele: 34, gross: 0.4, hof: [0x7fd0ff, 0.75], wolken: 1, boote: true },
  { farben: STADT, meer: -0.75, arten: [...haeuser, turmA(0x66788f), turmA(0x94785f, 1.5), turmA(0xb4bcc6), haeuser[0], baumB, baumA], viele: 74, gross: 0.38, hof: [0x7fd0ff, 0.6] },
  { farben: NACHT, meer: -0.6, arten: [turmA(0x232b44), turmA(0x2e3855, 1.45), turmA(0x1d2438, 2.3)], viele: 46, gross: 0.4, hof: [0x6f8cff, 0.9], neon: 16 },
  { farben: STADT, meer: -0.6, arten: [...haeuser, turmA(0x66788f), turmA(0x94785f, 1.5), baumA, baumB], viele: 60, gross: 0.4, hof: [0x7fd0ff, 0.6] },
  { farben: STADT, meer: -0.55, arten: [...haeuser, turmA(0xf4f6ff), baumA, baumB], viele: 60, gross: 0.4, hof: [0x7fd0ff, 0.6] },
  { farben: [0x3a7be0, 0xd8c6ff, 0x8f7ae0, 0xb7a6ff], meer: -0.55, arten: [...haeuser, turmA(0xf4f6ff), baumA], viele: 52, gross: 0.4, hof: [0x9f8bff, 0.7] },
  { farben: GRUEN, meer: -0.7, arten: [...haeuser, baumA, baumB, turmA(0xffe39a), blume(0xff6fae)], viele: 66, gross: 0.34, hof: [0xffd86a, 0.8] },
  { farben: STADT, meer: -0.6, arten: [...haeuser, turmA(0xf4f6ff), turmA(0xffb36b), baumA], viele: 58, gross: 0.4, hof: [0x7fd0ff, 0.6] },
  { farben: [0x4a5fd8, 0xcfd6ff, 0x9a8fe8, 0xb7a6ff], meer: -0.9, arten: [kristall(0x7fe9ff), kristall(0xc08bff, 1.2), kristall(0xff8fe0), kristall(0x8bffcf, 1.3)], viele: 40, gross: 0.72, hof: [0xb8a0ff, 0.8], funkeln: [0xffffff, 0xbff4ff, 0xffd0f4] },
  { farben: GRUEN, meer: -0.6, arten: [...haeuser, baumA, baumB], viele: 56, gross: 0.36, hof: [0x9fdcff, 0.7] },
  { farben: [0x2f9fee, 0x8fb8a0, 0xb9bfd2, 0xc9893f], meer: -0.5, arten: [turmA(0xf4f6ff), turmA(0xffb36b), ...haeuser], viele: 52, gross: 0.4, hof: [0xffc27a, 0.55] },
  { farben: [0x3a8fe8, 0xe8f6ff, 0x9fd6c8, 0xe6f4ff], meer: -0.6, arten: [...haeuser, turmA(0xf4f6ff), baumB, turmA(0x7fb4ff)], viele: 52, gross: 0.42, hof: [0x8fe6ff, 0.75] },
  { farben: [0x4b3fc0, 0xf0c8ff, 0x7fd99a, 0x5fc48f], meer: -0.6, arten: [pilz(0xe8344e), pilz(0xff8fd0), pilz(0x8c5ad6), pilz(0xffa63f), baumA], viele: 44, gross: 0.5, hof: [0xe08bff, 0.75], funkeln: [0xfff3a0, 0xffb8f0, 0xa8fff0] },
  { farben: STADT, meer: -0.6, arten: [...haeuser, turmA(0xf4f6ff), baumA], viele: 46, gross: 0.42, hof: [0x7fd0ff, 0.6] },
  { farben: [0x3a4fd0, 0xe3d0ff, 0x7f8fe8, 0xa89cf4], meer: -0.6, arten: [...haeuser, turmA(0xf4f6ff), turmA(0xffd08a), baumA], viele: 54, gross: 0.4, hof: [0xc08bff, 0.8] },
  { farben: STADT, meer: -0.6, arten: [...haeuser, turmA(0xf4f6ff), baumA], viele: 50, gross: 0.42, hof: [0xffd6f5, 0.8] },
];
// Stufe 200: alles golden
export const LEGENDE = { farben: [0xffa726, 0xfff6d0, 0xffd54a, 0xffe58a], meer: -0.6, arten: [...goldhaeuser, turmA(0xffffff), kristall(0xfff0a0), turmA(0xffd98a)], viele: 60, gross: 0.42, hof: [0xffe27a, 1], funkeln: [0xffe690, 0xffffff, 0xffc928] };
export const VERWANDELT = {
  Eisplanet: { farben: [0x7fcdf2, 0xcfeeff, 0xf4faff, 0xffffff], meer: 0, arten: [zapfen, schneetanne, schneetanne], viele: 46, gross: 0.34, hof: [0xbfeaff, 0.8] },
  Ozeanplanet: { farben: [0x1b74cf, 0x2590e2, 0x2f9eea, 0x46b4f2], see: true, meer: 0, arten: [], viele: 0, hof: [0x6fc8ff, 0.8] },
  Urzeitplanet: { farben: [0x2f8f86, 0x9a7440, 0x4a9a3f, 0x35793a], meer: 0, arten: [farn, palme, farn], viele: 50, gross: 0.36, hof: [0xd8ff9a, 0.45] },
  Leuchtplanet: { farben: [0x3f6bff, 0x6f5fe0, 0x5b45bd, 0x7a5fe0], meer: 0, arten: [], viele: 0, hof: [0xc08bff, 1] },
};

// ---------- Bauen ----------
export const VARIANTEN = 6; const dreher = Array.from({ length: VARIANTEN }, (_, i) => new THREE.Quaternion().setFromEuler(new THREE.Euler(i * 0.9, i * 1.7, i * 0.5))), v = V(0, 0, 0), w = V(0, 0, 0);
const gelaende = (r, variante) => hoehe(w.copy(r).applyQuaternion(dreher[variante]));
const artVon = (alter, art) => art ? VERWANDELT[art] : alter >= ALTER.length ? LEGENDE : ALTER[alter], null0 = A => A.grau ? 0 : (A.meer ?? 0);
// Berg und Tal: So viel mal R ist der Boden hoch. h: Gelände, ab: Wasserlinie
const relief = (h, A, ab) => A.grau || A.moos ? 1 + h * 0.018 : h - ab < -0.35 ? 0.982 : 1 + Math.min(0.032, (h - ab + 0.35) * 0.028);
// So viel höher oder tiefer als R steht etwas auf dem Boden. r: Richtung, weit: Halbmesser der Grundfläche im Bogenmaß. Es sitzt ein klein wenig im Boden, am Hang zählt eher die tiefe Seite, damit kein Rand in der Luft hängt, und über Wasser bleibt alles trocken
const quer = V(0, 0, 0), laengs = V(0, 0, 0), stelle = V(0, 0, 0);
export function bodenhoehe(r, weit, alter, variante, art = null) {
  const A = artVon(alter, art), ab = null0(A); quer.set(r.y, -r.x, 0); if (quer.lengthSq() < 0.01) quer.set(0, r.z, -r.y); quer.normalize(); laengs.crossVectors(r, quer); let s = 0, tief = 9, hoch = 0;
  for (let i = 0; i < 7; i++) { stelle.copy(r); if (i) stelle.multiplyScalar(Math.cos(weit)).addScaledVector(quer, Math.sin(weit) * Math.cos(i * 1.0472)).addScaledVector(laengs, Math.sin(weit) * Math.sin(i * 1.0472)); const m = relief(gelaende(stelle, variante), A, ab); s += m; tief = Math.min(tief, m); hoch = Math.max(hoch, m); }
  const m = s / 7 - 0.3 * (hoch - tief) - 0.01; return R * ((A.grau || A.moos ? m : Math.max(0.995, m)) - 1);
}
// Der Weg der Kraterbasis läuft als Band um den Planeten, darauf stehen die Lampen. steil(a): so hoch liegt er in Richtung a
const WEG = 0xf0dfb8, steil = a => 0.62 + 0.1 * Math.sin(a * 3), aufWeg = m => Math.abs(m.y / Math.max(0.001, Math.hypot(m.x, m.z)) - steil(Math.atan2(m.z, m.x))) < 0.08;
// Kugel mit Bergen und Farben. Liefert eine Form ohne Bewuchs. weich: für große Planeten, die Farben gehen ineinander über, und die Form trägt je Ecke, wie hoch sie über dem Wasser liegt (kenn).
// Daraus macht der Leuchtstoff Ufer, Meer und Gestein (film.js). Kein Zufall, damit Bäume und Häuser immer an derselben Stelle stehen
const glatt = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); }, fx = new THREE.Color(), fy = new THREE.Color();
function weicheKugel(A, variante, stadt) {
  const g = kugel(A, variante, 17, 0), p = g.attributes.position, c = g.attributes.color, ab = null0(A), F = A.farben, kenn = g.userData.kenn = new Uint8Array(p.count), stufen = A.grau ? [[-0.5, 0.12], [0.1, 0.16], [0.8, 0.2]] : A.moos ? [[-0.75, 0.05], [-0.1, 0.16], [0.35, 0.16]] : [[-0.35, 0.05], [-0.17, 0.05], [0.95, 0.2]], [[ufer]] = stufen;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize(); const h = gelaende(v, variante) - ab, weg = A.kette && aufWeg(v); fx.set(F[0]); stufen.forEach(([s, w], k) => fx.lerp(fy.set(F[k + 1]), glatt(s - w, s + w, h))); if (weg) fx.set(WEG); c.setXYZ(i, fx.r, fx.g, fx.b);
    kenn[i] = bodenwert(A.see ? 0.3 : A.grau ? 0.9 : weg ? 0.8 : 0.5 + (h - ufer) * 0.6, stadt);
  }
  return g;
}
function kugel(A, variante, fein = 11, streu = 0.045) {
  const k = new THREE.IcosahedronGeometry(R, fein), p = k.attributes.position, ab = null0(A);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); v.multiplyScalar(R * relief(gelaende(v, variante), A, ab)); p.setXYZ(i, v.x, v.y, v.z); }
  const F = A.farben; return t(k, m => { if (A.kette && aufWeg(m)) return WEG; const h = gelaende(v.copy(m).normalize(), variante) - ab; return A.grau ? F[h < -0.5 ? 0 : h < 0.1 ? 1 : h < 0.8 ? 2 : 3] : A.moos ? F[h < -0.75 ? 0 : h < -0.1 ? 1 : h < 0.35 ? 2 : 3] : F[h < -0.35 ? 0 : h < -0.17 ? 1 : h > 0.95 ? 3 : 2]; }, [0, 0, 0], [0, 0, 0], [1, 1, 1], streu);
}
const boeden = new Vorrat(40);
// { grund: Form, pflanzen: [{ geo, m, r }] }: jede Pflanze mit ihrer Richtung, damit man sie weglassen kann
export function boden(alter, variante, art = null) {
  return boeden.hole(`${art ?? alter}:${variante}`, () => {
    const A = artVon(alter, art); neueSaat(500 + (art ? art.length * 7 : alter) * 31 + variante * 1009);
    const grund = weicheKugel(A, variante, alter >= 4 && !A.grau); for (let i = 0; i < 2880; i++) z(); const geos = A.arten.map(l => fuege(l)), pflanzen = [], hell = []; const ab = A.meer ?? 0, trocken = r => A.grau || A.moos || gelaende(r, variante) - ab >= -0.1;
    // Häuser stehen in Ortschaften beieinander, Bäume in Wäldchen, dazwischen bleibt freies Land. Die Mittelpunkte liegen gleichmäßig auf der Kugel, abwechselnd für beides
    const gemischt = A.arten.some(l => l.bau) && A.arten.some(l => !l.bau), mitten = A.grau || A.moos || A.viele < 12 ? null : Array.from({ length: 16 }, (_, i) => { const y = 1 - (i + 0.5) / 8, a = i * 2.39996 + variante * 1.3, q = Math.sqrt(1 - y * y); return { r: V(Math.cos(a) * q, y, Math.sin(a) * q), bau: i % 2 === 0 }; }), nahbei = (r, bau) => !mitten || mitten.some(m => (!gemischt || m.bau === bau) && m.r.dot(r) > (gemischt ? 0.9 : 0.93));
    for (let i = 0; geos.length && i < A.viele * (mitten ? 30 : 8) && pflanzen.length < A.viele; i++) { const r = V(z() * 2 - 1, z() * 2 - 1, z() * 1.8 - 0.62).normalize(), a = z(), g = z(), d = z() * 6; if (!trocken(r) || !nahbei(r, !!A.arten[Math.floor(a * geos.length)].bau) || pflanzen.some(q => q.r.dot(r) > (A.grau ? 0.93 : mitten ? 0.9845 : 0.981))) continue; pflanzen.push({ geo: geos[Math.floor(a * geos.length)], r, m: lage(r, R * (A.grau ? 0.997 : 1.004), A.gross + g * (A.grau ? 0.4 : 0.12), d) }); }
    if (A.boote) for (let i = 0; i < 90 && hell.length < 6; i++) { const r = V(z() * 2 - 1, z() * 1.5 - 0.9, z() * 1.4 - 0.2).normalize(); if (gelaende(r, variante) - ab > -0.5 || pflanzen.some(q => q.r.dot(r) > 0.96)) continue; hell.push(r); pflanzen.push({ geo: fuege(boot), r, m: lage(r, R * 0.985, 0.5, z() * 6) }); }
    const neonGeo = A.neon ? [0xff4fd8, 0x35e8ff, 0xffe14d, 0x7bff9a, 0xff7a4d].map(f => fuege(neon(f))) : null, lichter = [];
    if (A.neon) for (let i = 0; i < 400 && lichter.length < A.neon; i++) { const r = V(z() * 2 - 1, z() * 2 - 1, z() * 1.6 - 0.4).normalize(); if (lichter.some(q => q.r.dot(r) > 0.955)) continue; lichter.push({ geo: neonGeo[lichter.length % 5], r, m: lage(r, R * 1.004, 0.4 + z() * 0.2, z() * 6) }); }
    if (A.kette) for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, r = V(Math.cos(a), steil(a), Math.sin(a)).normalize(); lichter.push({ geo: LAMPE, r, m: lage(r, R * 1.012, 1, 0), immer: true }); }
    return { A, grund, pflanzen, lichter };
  });
}
const LAMPE = t(Kugel(0.085, 1), 0xfff3a0, [0, 0.085, 0]);
// Luft: ein weicher Schimmer am Rand
export function luft(farbe, stark, r = 3.45) {
  const f = new THREE.Color(farbe).convertLinearToSRGB(); return new THREE.Mesh(LUFTKUGEL, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending, uniforms: { f: { value: V(f.r, f.g, f.b) }, a: { value: stark }, r: { value: r } }, vertexShader: 'uniform float r;varying vec3 n;varying vec3 b;void main(){n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position*r,1.);b=normalize(-q.xyz);gl_Position=projectionMatrix*q;}', fragmentShader: 'uniform vec3 f;uniform float a;varying vec3 n;varying vec3 b;void main(){float k=smoothstep(0.,.5,clamp(-dot(n,b),0.,1.));gl_FragColor=vec4(f,1.)*k*k*a;}' }));
}
const LUFTKUGEL = new THREE.SphereGeometry(1, 40, 24);
const funkelpunkte = (n, farben, r) => fuege(Array.from({ length: n }, (_, i) => { const h = z() * 2 - 1, a = z() * 6.283, q = Math.sqrt(1 - h * h), e = r + z() * 0.9; return t(Kugel(0.06 * (0.6 + z()), 0), farben[i % farben.length], [Math.cos(a) * q * e, h * e, Math.sin(a) * q * e]); }));

// ---------- Rund um den Planeten ----------
// Ring, Mond, Inseln und alles Weitere ab Zeitalter 8 steht in traeger.js
const extras = new Vorrat(30);
export const kleinePlanetform = (farben, arten, viele, gross, meer = -0.5) => { neueSaat(77); const A = { farben, meer }, l = [kugel(A, 2, 6)], da = []; for (let i = 0; arten.length && i < viele * 8 && da.length < viele; i++) { const r = V(z() * 2 - 1, z() * 2 - 1, z() * 1.7 - 0.5).normalize(); if (gelaende(r, 2) - meer < -0.1 || da.some(q => q.dot(r) > 0.95)) continue; da.push(r); l.push(...auf(arten[Math.floor(z() * arten.length)], r, R * 1.0, gross, z() * 6)); } return l; };
// Fährt die Kamera nah heran, lösen sich Wolken vor dem Planeten auf. k: 0 alle da, 1 vorne keine. vorn(w): Rest der Größe für etwas in der Tiefe w
export const beiseite = { k: 0, vorn(w) { const u = Math.min(1, Math.max(0, w + 0.4)); return Math.max(0.0001, 1 - this.k * u * u * (3 - 2 * u)); } };
// Luft, Wolken, Funkeln und alles, was um den Planeten kreist. laeufe: wird in jedem Bild mit der Zeit aufgerufen
export function umgebung(g, laeufe, A) {
  if (A.hof) g.add(luft(A.hof[0], A.hof[1]));
  for (let i = 0; i < (A.wolken ?? 0); i++) { const o = netzAus(WOLKE, 'matt'); o.castShadow = false; g.add(o); laeufe.push(T => { const a = T * 0.09 + [2.2, 0.4, 4.4][i]; o.scale.setScalar([1, 0.85, 0.8][i] * beiseite.vorn(Math.sin(a))); o.position.set(Math.cos(a) * 3.55, [1.75, 0.5, -1.2][i], Math.sin(a) * 3.55); o.rotation.y = -a + PI / 2; }); }
  if (A.funkeln) { neueSaat(3); const m = netzAus(extras.hole('funkeln' + A.farben[2], () => funkelpunkte(50, A.funkeln, 3.5)), 'licht'); g.add(m); laeufe.push(T => { m.rotation.y = T * 0.15; m.rotation.x = Math.sin(T * 0.2) * 0.2; }); }
}
export { krater, boot, neon, insel, haeuser, wolke, woelkchen, zahnrad };
