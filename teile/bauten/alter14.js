// Zeitalter 14, Wolkenreich: Wolkenstadt und Luftschiff links neben dem Planeten, Regenbogenrutsche und Blitzfänger darunter (AUSSEN in aussen.js). Jeder Bau hat seine eigene dicke Wolke.
// Nullpunkt ist die Mitte der Wolke oben, vorne ist +z.
import { THREE, V, PI, t, Kiste, Dreh, Dreiecke, bewege } from '../bausteine.js';
import { kasten } from '../grundlagen.js';
import { klemm, misch, weich } from '../huhn.js';
import { wicht, KUEKEN } from '../figuren.js';
import { feld } from '../zutaten.js';
import { kueken, stern } from '../welten/helfer.js';
import { ROT, GELB, WEISS, ORANGE, DUNKEL, BLAU, TUERKIS, ROSA, LILA, AUGE, BUNT5, kreis, reihe, offen, tuete, ball, scheibe, rohrform, stab, augen, runde, buchstaben, VOLL, LIEGT, torus, okta, takt, huepf, qualm, wolke } from './hilfe.js';

const SIN = Math.sin, COS = Math.cos, WATTE = 0xffffff, WATTE2 = 0xcfdcff, GOLD = 0xffc21f, GOLD2 = 0xe8930f, HELL = 0xffe27a, FENSTER = 0xffe690, HOLZ = 0xe5a45c, HOLZ2 = 0xb06c34, REGENBOGEN = [0xf23b5a, 0xff8a2a, 0xffd23c, 0x3fce6b, 0x35bdf2, 0x4a63f0, 0xa04ae8];
// Ein Wattebausch: oben weiß, unten bläulich
const bausch = (x, y, w, r, hoch = 0.85, n = 7, k = 4) => t(ball(r, n, k), m => m.y > y - r * hoch * 0.35 ? WATTE : WATTE2, [x, y, w], [0, x * 7 + w * 5, 0], [1, hoch, 1]);
// Dicke Wolke als Boden: oben glatt bei y = 0, rundherum Bäusche. Vorne bleiben sie flach, damit sie keine Füße verdecken
const boden = (rx, rz = rx * 0.85, n = 11) => [t(Dreh([[0, -0.5], [0.55, -0.44], [0.86, -0.26], [0.98, -0.08], [0.88, 0], [0, 0]], 16), m => m.y > -0.12 ? WATTE : WATTE2, [0, 0, 0], [0, 0, 0], [rx, 1, rz]), ...kreis(n, 1, (x, w, a, i) => [bausch(x * (rx - 0.12), w > 0.2 ? -0.29 : -0.17, w * (rz - 0.1), [0.34, 0.27, 0.37, 0.29, 0.32][i % 5])], 0.25)];
// Kleine Wolke zum Draufstehen, g: halbe Breite
const woelkchen = (g, n = 5, k = 4) => [[0, -0.42, 0.1, 0.6], [-0.62, -0.4, 0.02, 0.44], [0.64, -0.38, 0, 0.42], [-0.3, -0.3, 0.42, 0.4], [0.32, -0.32, 0.4, 0.42]].slice(0, n).map(([x, y, w, r]) => bausch(x * g, y * g, w * g, r * g, 0.8, 6, k));
// Kleiner Planet mit lachendem Gesicht
const planetchen = (r, n = 11, mund = 1) => [t(ball(r, n, Math.round(n * 0.7)), m => SIN(m.x / r * 3.6 + 1) + COS(m.y / r * 3.3) + SIN(m.z / r * 2.9) > 0.35 ? 0x5fce5a : 0x3aa6ff), ...augen(r * 0.36, r * 0.22, r * 0.82, r * 0.27, 0.05, 9), t(torus(r * 0.3 * mund, r * 0.062, 7, 3, PI), DUNKEL, [0, -r * 0.05, r * 0.98], [0, 0, PI]), ...[-1, 1].map(q => t(scheibe(r * 0.13, 7), 0xff9ac4, [q * r * 0.58, -r * 0.12, r * 0.85], [0.12, q * 0.6, 0]))];
const huellt = (u, k = 9) => Math.max(0.001, Math.min(1, u * k, (1 - u) * k));

// ---------- Blitzfänger ----------
// Dicker Blitz, 1 hoch und 0,16 tief, Mitte bei 0. Er leuchtet, seine Seiten sind dunkler. q: -1 spiegelt ihn
const BLITZFARBEN = [[0xffe33d, 0xf09a12], [0x4fe6ff, 0x1f86e8], [0xff7ac8, 0xc92f8e], [0x8dff7a, 0x23a84f], [0xffa53d, 0xd9541e]];
const blitz = (i, q = 1) => { const [f, g] = BLITZFARBEN[i % 5], P = [[-0.1, 0.52], [-0.36, -0.06], [-0.11, -0.06], [-0.2, -0.52], [0.36, 0.12], [0.1, 0.12], [0.3, 0.52]].map(([x, y]) => new THREE.Vector2(q * x, y)); return t(new THREE.ExtrudeGeometry(new THREE.Shape(P), { depth: 0.16, bevelEnabled: false }).translate(0, 0, -0.08), m => m.z > 0.079 ? f : g); };
const blitzgesicht = (g = 1) => [...[-1, 1].flatMap(q => [t(scheibe(0.1 * g, 9), 0xffffff, [q * 0.115 * g, 0.09, 0.09]), t(scheibe(0.06 * g, 8), AUGE, [q * 0.105 * g, 0.1, 0.098])]), t(torus(0.06 * g, 0.018, 6, 3, PI), AUGE, [0, -0.03, 0.095], [0, 0, PI])];
// Funkenbogen von A nach B in n Zacken, flach zur Kamera, d: Dicke in der Mitte
const funkenbogen = (A, B, n, weit, d, f) => { const l = [], p = i => { const u = i / n, k = SIN(u * PI); return [misch(A[0], B[0], u), misch(A[1], B[1], u) + (i % 2 ? 1 : -1) * weit * (i > 0 && i < n ? 1 : 0) + k * weit, misch(A[2], B[2], u), d * (0.35 + 0.65 * k)]; }; for (let i = 0; i < n; i++) { const a = p(i), c = p(i + 1); l.push([[a[0], a[1] + a[3] / 2, a[2]], [a[0], a[1] - a[3] / 2, a[2]], [c[0], c[1] + c[3] / 2, c[2]]], [[a[0], a[1] - a[3] / 2, a[2]], [c[0], c[1] - c[3] / 2, c[2]], [c[0], c[1] + c[3] / 2, c[2]]]); } return t(Dreiecke(l), f); };
// Glas mit einem Blitz darin, h hoch, Boden bei 0. Vorne ist es offen, damit der Blitz kräftig leuchtet, dort sitzt nur ein Glanzstreifen
const glasblitz = (c, x, y, w, h, i, gesicht = false) => { const r = h * 0.38, e = gesicht ? 9 : 7, f = [ROT, 0xffffff, GELB, ROSA, TUERKIS][i % 5]; c.glas(t(new THREE.CylinderGeometry(r, r, h * 0.84, gesicht ? 9 : 6, 1, true, PI * 0.36, PI * 1.28), 0xcdf2ff, [x, y + h * 0.43, w])); c.matt(t(offen(r * 1.08, r * 1.08, h * 0.17, e), f, [x, y + h * 0.92, w]), t(scheibe(r * 1.08, e), f, [x, y + h, w], [-PI / 2, 0, 0]), t(offen(r * 1.04, r * 1.04, h * 0.08, e), 0xa8dcf6, [x, y + h * 0.04, w]), gesicht ? t(kasten(0.035, h * 0.42, 0.01), 0xffffff, [x - r * 0.72, y + h * 0.5, w + r * 0.72], [0, -0.7, 0]) : []); if (!gesicht) c.licht(bewege([blitz(i, i % 2 ? -1 : 1)], [x, y + h * 0.44, w + r * 0.25], [0, 0, (i % 3 - 1) * 0.2], h * 0.76)); };
// Haare, die zu Berge stehen, für einen Kopf mit Halbmesser 0,5 um die Mitte
const STURM = (f, n = 11, lang = 0.52) => reihe(n, i => { const a = (i / (n - 1) - 0.5) * 3.1, z = [0.12, -0.2, 0.02, -0.32][i % 4], v = V(SIN(a), COS(a), z).normalize(), L = lang * (0.8 + 0.25 * ((i * 3) % 4) / 3); return t(tuete(0.105, L, 4).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), v)), f, v.multiplyScalar(0.4 + L / 2).toArray()); });
const strubbel = (f, haar) => [...wicht(f), ...bewege(STURM(haar), [0, 1.12, 0.04])];
// Knisternde Kugel: blau, darauf wandern helle Blitzadern langsam herum
const knisterkugel = (b, [x, y, w], r) => {
  b.glanz(t(ball(r, 12, 8), 0x2348e8, [x, y, w]));
  for (const [q, n, f] of [[1, 3, 0xbdf6ff], [-1, 2, 0xfff3a0]]) b.dreht(c => c.licht(reihe(n, i => { const am = j => { const u = 0.28 + j / 6 * 2.58, a = i / n * VOLL + (j % 2 ? 0.24 : -0.24) * q; return [SIN(u) * COS(a) * r * 1.03, COS(u) * r * 1.03, SIN(u) * SIN(a) * r * 1.03]; }; return reihe(6, j => stab(am(j), am(j + 1), r * 0.07, f, 3)); })), [x, y, w], (o, T) => { o.rotation.y = takt(T) * 0.55 * q; o.rotation.z = SIN(takt(T) * 0.8 + q) * 0.3; });
};
// Turm mit Kupferspule, h hoch bis zur Kugel. f: Farbe des Sockels
const spulenturm = (h, r, f, n = 5) => [t(offen(r * 1.25, r * 1.7, h * 0.24, 9), f, [0, h * 0.12, 0]), t(offen(r * 1.42, r * 1.42, h * 0.05, 9), GOLD, [0, h * 0.25, 0]), t(offen(r * 0.6, r, h * 0.72, 8), 0xf0843a, [0, h * 0.62, 0]), ...reihe(n, i => { const u = (i + 0.5) / n; return t(torus(misch(r * 1.05, r * 0.68, u), r * 0.17, 9, 3), i % 2 ? 0xffc06a : 0xb9501f, [0, misch(h * 0.32, h * 0.92, u), 0], LIEGT); })];
// Zahme Gewitterwolke, 1 breit
const GEWITTER = [[[0, 0, 0, 0.32], [-0.32, -0.04, 0, 0.22], [0.33, -0.03, 0, 0.21], [-0.16, 0.2, -0.05, 0.21], [0.17, 0.21, -0.05, 0.23], [0, -0.1, 0.12, 0.2]].map(([x, y, w, r]) => t(ball(r, 7, 5), m => m.y > y + r * 0.25 ? 0x8f9ae0 : 0x4c5598, [x, y, w], [0, x * 9, 0])), augen(0.12, 0.05, 0.29, 0.095, 0.05, 9), t(torus(0.075, 0.02, 7, 3, PI), 0x232858, [0, -0.05, 0.325], [0, 0, PI]), [-1, 1].map(q => t(scheibe(0.05, 7), 0xff8fc4, [q * 0.24, -0.045, 0.27], [0, q * 0.5, 0]))];
// Rosa Blitz als Haustier: oben der Kopf mit Schlappohren und Schnauze, unten die Spitze mit Halsband und Pfoten, rund 1,5 hoch, die Füße bei 0 (blau sähe er bekannten Trickfilmhunden ähnlich)
const BLITZHUND = [t(ball(0.19, 8, 5), 0xf2fdff, [0, 0.95, 0.15], [0, 0, 0], [1.2, 0.78, 0.85]), t(ball(0.065, 6, 4), AUGE, [0, 1.04, 0.29]), t(kasten(0.11, 0.18, 0.03), 0xff4f86, [0.03, 0.79, 0.24], [0.25, 0, 0]), ...augen(0.15, 1.21, 0.1, 0.13, 0.05, 9), ...[-1, 1].map(q => t(ball(0.15, 6, 4), 0xa8288c, [q * 0.47 + 0.04, 1.2, 0.02], [0, 0, q * 0.3], [0.6, 1.7, 0.5])), t(kasten(0.4, 0.1, 0.27), BLAU, [-0.03, 0.55, 0], [0, 0, 0.3]), t(scheibe(0.075, 9), GOLD, [-0.05, 0.45, 0.145]), ...[-1, 1].flatMap(q => [stab([q * 0.12 - 0.06, 0.38, 0.02], [q * 0.22 - 0.06, 0.06, 0.08], 0.05, 0xd9409c, 5), t(ball(0.09, 6, 4), 0xf2fdff, [q * 0.22 - 0.06, 0.05, 0.12], [0, 0, 0], [1, 0.7, 1.3])])];
const FUNKE = feld(reihe(8, i => { const a = i * PI / 4, q = i % 2 ? 0.055 : 0.16; return [[SIN(a) * q, COS(a) * q]]; }));
export const Blitzfänger = (b, s) => {
  const turm = s >= 6, H = turm ? 0.2 : 0.46, oben = turm ? 1.5 : 1.46, Z = -0.12;
  // 1 Grüner Hügel mit einer Kupferstange, an der kleine Blitze hinaufwandern. Daneben wartet ein Küken mit Kescher
  b.matt(boden(1.12, 0.95, s < 9 ? 10 : 8), t(Dreh([[0.78, -0.02], [0.72, H * 0.45], [0.5, H * 0.84], [0.22, H], [0, H]], 14), m => m.y > H * 0.7 ? 0x7be05a : 0x4cc25a, [0, 0, Z], [0, 0, 0], [1, 1, 0.8]));
  if (!turm) b.matt(stab([0, H - 0.05, Z], [0, oben, Z], 0.05, 0xd9722e, 7), t(offen(0.12, 0.17, 0.14, 8), LILA, [0, H + 0.05, Z]), t(rohrform(reihe(19, i => [[COS(i * 1.05) * 0.13, H + 0.2 + i * 0.022, Z + SIN(i * 1.05) * 0.13]]), 0.024, 30, 3), 0xffb35c));
  if (s < 3) b.glanz(t(ball(0.15, 9, 6), GOLD, [0, oben, Z])); else if (s < 10) knisterkugel(b, [0, oben, Z], 0.33);
  const K = s < 5 ? [-0.55, 0, 0.5] : s < 8 ? [-0.8, 1.16, -0.24] : [-0.62, 1.16, -0.24], kescher = c => { c.matt(stab([0, 0, 0], [-0.12, 0.62, 0.04], 0.028, HOLZ2, 4), t(torus(0.17, 0.026, 10, 3), ROT, [-0.17, 0.78, 0.05]), t(tuete(0.16, 0.36, 8), 0xe6f6ff, [-0.17, 0.8, -0.12], [-PI / 2 + 0.25, 0, 0])); };
  b.dreht(c => { c.matt(bewege(s < 4 ? wicht(KUEKEN) : strubbel(KUEKEN, 0x2f7bff), [0, 0, 0], [0, 0, 0], 0.34)); c.dreht(kescher, [-0.2, 0.24, 0.06], (o, T) => { o.rotation.z = -0.06 + SIN(takt(T) * 2.2) * 0.26; }); }, K, (o, T) => { o.rotation.z = SIN(takt(T) * 2.2 + 0.5) * 0.08; o.position.y = K[1] + huepf(T, 2.2) * 0.03; o.scale.setScalar(s < 5 ? 1 : 0.78); });
  // Blitze wandern langsam hinauf und tauchen oben in die Kugel. 6 Am Turm klettern richtige kleine Kerle
  for (let i = 0, n = turm ? 3 : 2; i < n; i++) b.dreht(c => { c.licht(bewege([blitz(turm ? i : 0, i % 2 ? -1 : 1), ...(turm ? blitzgesicht() : [])], [0, 0, 0], [0, 0, 0], turm ? 0.36 : 0.22)); if (turm) c.matt([-1, 1].map(q => stab([q * 0.09, 0.02, 0], [q * 0.19, 0.14, -0.05], 0.018, 0xffffff, 3))); }, [0, 0, 0], (o, T) => { const u = runde(T, turm ? 9 : 6, i / n + 0.1), r = turm ? misch(0.3, 0.2, u) : 0.14; o.position.set(SIN(u * 9 + i * 2) * r * 0.55, misch(turm ? 0.45 : H + 0.12, oben - 0.12, u), Z + r + 0.05); o.rotation.z = SIN(takt(T) * 3.2 + i) * 0.2; o.scale.setScalar(huellt(u, 9)); });
  // 2 Der erste gefangene Blitz: Er hüpft lachend in einem großen Glas
  if (s >= 2) { const [x, y, w, h] = s < 8 ? [0.7, 0, 0.42, 0.8] : [-1.06, 1.16, -0.26, 0.44]; glasblitz(b, x, y, w, h, 0, true); b.dreht(c => c.licht(bewege([blitz(0), ...blitzgesicht()], [0, 0, 0], [0, 0, 0], h * 0.6)), [x, y, w], (o, T) => { o.position.y = y + h * (0.38 + huepf(T, 2.6) * 0.1); o.rotation.z = SIN(takt(T) * 2.6) * 0.16; }); }
  // 4 Leute mit Sturmfrisur
  if (s >= 4) (s < 5 ? [[-0.16, 0.76, 0xffa9cf, 0xffd23c], [0.26, 0.74, 0x9fe8c0, 0xff5fa8]] : [[s < 9 ? -0.62 : -0.71, 0.62, 0xffa9cf, 0xffd23c], [s < 9 ? -0.18 : -0.29, 0.78, 0x9fe8c0, 0xff5fa8], ...(s < 8 ? [[0.26, 0.74, 0xffffff, 0x2f7bff]] : [])]).forEach(([x, w, f, haar], i) => b.dreht(c => c.matt(bewege(strubbel(f, haar), [0, 0, 0], [0, 0, 0], 0.32)), [x, 0, w], (o, T) => { o.rotation.z = SIN(takt(T) * 5 + i * 2) * 0.06; o.position.y = huepf(T, 3.1, i * 1.4) * 0.06; }));
  // 5 Regal voller Blitze in allen Farben
  if (s >= 5) { const x = -0.86, w = -0.26; b.matt([0.05, 0.42, 0.79, 1.14].map(y => t(kasten(0.86, 0.05, 0.3), HOLZ, [x, y, w])), [-1, 1].map(q => t(kasten(0.05, 1.16, 0.32), HOLZ2, [x + q * 0.42, 0.58, w])), t(kasten(0.84, 1.1, 0.03), 0x7a4a9a, [x, 0.58, w - 0.14])); [0, 1, 2].forEach(k => [0, 1, 2].forEach(i => glasblitz(b, x - 0.27 + i * 0.27, 0.075 + k * 0.37, w + 0.03, 0.31, k * 2 + i + 1))); }
  // 6 Hoher Turm mit Kupferspule
  if (turm) b.matt(bewege(spulenturm(oben - H - 0.24, 0.22, LILA, 6), [0, H - 0.02, Z]));
  // 7 Zahme Gewitterwolke an der Leine, sie regnet ein bisschen
  if (s >= 7) b.dreht(c => { c.matt(bewege(GEWITTER.flat(9), [0.42, 1.24, -0.1], [0, 0, 0], 0.9), t(torus(0.12, 0.035, 9, 4), ROSA, [0.36, 0.94, -0.06], LIEGT), stab([0, 0, 0], [0.36, 0.94, -0.06], 0.02, 0xff4fa0, 4)); for (let i = 0; i < 4; i++) c.dreht(d => d.matt(t(ball(0.04, 5, 3), 0x9fe4ff, [0, 0, 0], [0, 0, 0], [0.8, 1.5, 0.8])), [0, 0, 0], (o, T) => { const u = runde(T, 1.8, i * 0.27); o.position.set(0.18 + i * 0.16, 0.95 - u * 0.75, 0.0); o.scale.setScalar(huellt(u, 6)); }); }, [0.36, 0.24, 0.74], (o, T) => { o.rotation.z = SIN(takt(T) * 1.3) * 0.06; });
  // 8 Ein Blitz als Haustier mit Halsband und Hütte
  if (s >= 8) {
    b.matt(t(kasten(0.52, 0.42, 0.42), 0x2fd0c0, [0.86, 0.21, -0.12]), t(feld([[-0.26, 0.42], [0.26, 0.42], [0, 0.68]]), 0x2fd0c0, [0.86, 0, 0.09]), [-1, 1].map(q => t(kasten(0.44, 0.06, 0.52), 0xffd23f, [0.86 + q * 0.155, 0.56, -0.12], [0, 0, -q * 0.77])), t(scheibe(0.14, 9), DUNKEL, [0.86, 0.23, 0.096]), t(kasten(0.28, 0.22, 0.01), DUNKEL, [0.86, 0.12, 0.092]));
    b.dreht(c => { c.licht(bewege([blitz(2)], [0, 0.86, 0], [0, 0, 0], 1.42)); c.matt(BLITZHUND); c.dreht(d => d.licht(t(feld([[0, -0.04], [0.16, 0.08], [0.13, 0.12], [0.34, 0.3], [0.1, 0.2], [0.14, 0.14], [0, 0.05]]), 0xff7ac8)), [0.06, 0.32, -0.06], (o, T) => { o.rotation.z = SIN(takt(T) * 9) * 0.35; }); }, [0.46, 0, 0.86], (o, T) => { o.position.y = huepf(T, 3.6) * 0.1; o.rotation.set(0, 0.1, SIN(takt(T) * 3.6) * 0.07); o.scale.setScalar(0.62); });
  }
  // 9 Neun kleine Türme ringsum, von Kugel zu Kugel knistern Funkenbögen, an denen Funken entlangwandern
  if (s >= 9) {
    const T9 = [[-1.2, 0.36, 0.74], [-1.24, -0.42, 1.34], [-0.62, -0.8, 1.72], [-0.2, -0.86, 1.98], [0.34, -0.86, 1.98], [0.72, -0.78, 1.72], [1.24, -0.42, 1.34], [1.22, 0.36, 0.74], [0.08, 1.0, 0.42]], K9 = [0xffe33d, 0x4fe6ff, 0xff7ac8, 0x8dff7a, 0xffa53d];
    T9.forEach(([x, w, h], i) => { b.matt(t(offen(0.05, 0.12, h, 6), i % 2 ? 0xf0843a : LILA, [x, h / 2, w]), [0.45, 0.7].map(u => t(offen(0.1, 0.1, 0.05, 6), GOLD, [x, h * u, w]))); b.licht(t(ball(0.11, 7, 5), K9[i % 5], [x, h + 0.08, w])); });
    for (const g of [0, 1]) b.dreht(c => c.licht(reihe(7, i => { if (i % 2 !== g) return []; const A = T9[i], B = T9[i + 1]; return [funkenbogen([A[0], A[2] + 0.08, A[1]], [B[0], B[2] + 0.08, B[1]], 6, 0.075, 0.085, i % 3 ? 0xd9faff : 0xffe96a)]; })), [0, 0, 0], (o, T) => { o.position.y = SIN(takt(T) * 2.2 + g * PI) * 0.02; });
    for (let k = 0; k < 2; k++) b.dreht(c => c.licht(t(FUNKE, 0xffffff)), [0, 0, 0], (o, T) => { const u = runde(T, 8, k / 2) * 7, i = Math.min(6, Math.floor(u)), A = T9[i], B = T9[i + 1], g = u - i; o.position.set(misch(A[0], B[0], g), misch(A[2], B[2], g) + 0.1 + SIN(g * PI) * 0.09, misch(A[1], B[1], g) + 0.03); o.rotation.z = takt(T) * 2; o.scale.setScalar(huellt(u / 7, 30)); });
  }
  // 10 Die Kugel ist jetzt ein kleiner Planet mit Sturmfrisur, der blaue und gelbe Funken sprüht
  if (s >= 10) {
    b.dreht(c => c.matt(planetchen(0.37, 11), bewege(STURM(0xff4fa0, 11, 0.5), [0, 0.02, -0.03], [0, 0, 0], 0.74)), [0, oben + 0.05, Z + 0.06], (o, T) => { o.rotation.z = SIN(takt(T) * 6) * 0.05; o.scale.setScalar(1 + SIN(takt(T) * 3.4) * 0.03); });
    for (let i = 0; i < 8; i++) b.dreht(c => c.licht(t(FUNKE, i % 2 ? 0xffe33d : 0x4fe6ff)), [0, oben, 0.3], (o, T) => { const u = runde(T, 2.8, i * 0.375), a = (i / 7 - 0.5) * 3.9, d = 0.42 + 0.72 * (1 - (1 - u) ** 2); o.position.set(SIN(a) * d, oben + 0.08 + COS(a) * d * 0.62 - u * u * 0.42, 0.28); o.rotation.z = takt(T) * 1.6 + i; o.scale.setScalar(huellt(u, 5)); });
  }
};
// 10 Der ganze Planet sprüht Funken: Sterne mit Schweif fliegen in weichem Bogen nach außen, die Haare stehen ihm zu Berge, vier zahme Blitze spazieren hintereinander über den Rand
Blitzfänger.ganz = { ab: 10, schild: 1, stelle: 'oben', bau: b => {
  const HAAR = [0xff4fa0, 0xff86c2], SCHWEIF = f => [t(FUNKE, 0xffffff, [0, 0, 0.01], [0, 0, 0], [1.6, 1.6, 1]), t(FUNKE, f, [0, 0, 0], [0, 0, 0], [2.7, 2.7, 1]), t(feld([[-0.13, 0], [0.13, 0], [0.05, -0.55], [0, -1.1], [-0.05, -0.55]]), f, [0, 0, -0.01]), t(FUNKE, f, [0.42, -0.5, 0], [0, 0, 0.4], [1.3, 1.3, 1]), t(FUNKE, 0xffffff, [-0.38, -0.7, 0], [0, 0, 0.2], [1.0, 1.0, 1])];
  // Haare: zwei Reihen, sie zittern leicht gegeneinander
  for (const g of [0, 1]) b.dreht(c => c.matt(reihe(7 - g, i => { const a = (i - 3 + g / 2) * 0.27, v = V(SIN(a), COS(a), g ? -0.52 : -0.34).normalize(), L = [1.5, 2.0, 1.7, 2.3, 1.8, 2.1, 1.5][i]; return t(tuete(0.3, L, 5).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), v)), HAAR[(i + g) % 2], v.multiplyScalar(2.85 + L / 2).toArray()); })), [0, 0, 0], (o, T) => { o.rotation.z = SIN(takt(T) * 5 + g * PI) * 0.014; });
  for (let i = 0; i < 16; i++) { const a0 = ((i * 5) % 16 - 7.5) / 7.5 * 2.05, q = Math.sign(a0), z = [0.5, -0.4, 1.1][i % 3]; b.dreht(c => c.licht(SCHWEIF(i % 2 ? 0xffe33d : 0x5fd8ff)), [0, 3, 0], (o, T) => { const am = u => { const e = 1 - (1 - u) ** 1.7, r = 3.05 + 2.2 * e; return [SIN(a0) * r + q * 0.25 * e, COS(a0) * r + 0.5 * e - 1.5 * u * u]; }, u = runde(T, 3.6, i * 0.4375), [x, y] = am(u), [x2, y2] = am(u + 0.02); o.position.set(x, y, z * (1 + u)); o.rotation.z = Math.atan2(-(x2 - x), y2 - y); o.scale.setScalar(huellt(u, 6)); }); }
  for (let i = 0; i < 4; i++) b.dreht(c => { c.licht(blitz(i, i % 2 ? -1 : 1), blitzgesicht(1.1)); for (const q of [-1, 1]) c.dreht(d => d.matt(stab([0, 0, 0], [0, -0.3, 0], 0.045, 0xffffff, 4), t(ball(0.08, 6, 3), 0xffffff, [0, -0.32, 0.04], [0, 0, 0], [1, 0.7, 1.4])), [q * 0.12 - 0.05, -0.3, 0], (o, T) => { o.rotation.z = SIN(takt(T) * 4.5 + i) * 0.5 * q; }); }, [0, 3, 0], (o, T) => { const u = runde(T, 30, i / 4 + 0.06), a = (u - 0.5) * 3.9; o.position.set(SIN(a) * 3.72, COS(a) * 3.68, 0.75); o.rotation.z = -a + SIN(takt(T) * 4.5 + i) * 0.1; o.scale.setScalar(huellt(u, 12) * 1.32); });
} };

// ---------- Regenbogenrutsche ----------
// Bahn durch die Punkte P in n Stücken. Ihr Boden ist zur Kamera hin geneigt, damit man die Farbstreifen sieht
const bahn = (P, n, hin = 0.62) => { const k = new THREE.CatmullRomCurve3(P.map(q => V(...q)), false, 'centripetal'); return Array.from({ length: n + 1 }, (_, i) => { const p = k.getPointAt(i / n), v = k.getTangentAt(i / n), auf = V(0, 0.8, hin); auf.addScaledVector(v, -auf.dot(v)).normalize(); return { p, v, auf, quer: V(0, 0, 0).crossVectors(auf, v) }; }); };
// Rutsche mit Farbstreifen der Länge nach und hohem Rand, w: Breite des Bodens
const rutschbahn = (S, w, farben, rand = 0xffffff, h = 0.1, d = 0.06, schlicht = false) => {
  const m = farben.length, W = w / 2, grund = Array.from({ length: m + 1 }, (_, i) => { const x = -W + i / m * w; return [x, h / 2 * (x / W) ** 2]; }), Q = schlicht ? [[-W - d, h], ...grund, [W + d, h]] : [[-W - d, -0.06], [-W - d, h], [-W, h], ...grund, [W, h], [W + d, h], [W + d, -0.06]], F = schlicht ? [rand, ...farben, rand] : [rand, rand, rand, ...farben, rand, rand, rand], l = [], f = [], e = (i, [x, y]) => S[i].p.clone().addScaledVector(S[i].quer, x).addScaledVector(S[i].auf, y).toArray();
  for (let i = 0; i < S.length - 1; i++) for (let j = 0; j < Q.length - 1; j++) { const A = e(i, Q[j]), B = e(i, Q[j + 1]), C = e(i + 1, Q[j + 1]), D = e(i + 1, Q[j]); l.push([A, B, C], [A, C, D]); f.push(F[j], F[j]); } let z = -1; return t(Dreiecke(l), () => f[++z]);
};
// Auf der Bahn sitzen: u von 0 (oben) bis 1 (unten), das Gesicht schaut nach unten zur Kamera, auch wenn die Schanze steil hinaufführt. lehnt: 0 senkrecht zur Bahn, 1 aufrecht
const X0 = V(0, 0, 0), Y0 = V(0, 0, 0), Z0 = V(0, 0, 0), M0 = new THREE.Matrix4();
const sitzt = (S, o, u, lehnt = 0.55, hoch = 0.02) => { const q = klemm(u) * (S.length - 1), i = Math.min(S.length - 2, Math.floor(q)), g = q - i, A = S[i], B = S[i + 1]; o.position.lerpVectors(A.p, B.p, g); Y0.lerpVectors(A.auf, B.auf, g); o.position.addScaledVector(Y0, hoch); Y0.lerp(Z0.set(0, 1, 0), lehnt).normalize(); Z0.lerpVectors(A.v, B.v, g); Z0.y = Math.min(Z0.y, 0.2); Z0.z += 0.5; Z0.addScaledVector(Y0, -Z0.dot(Y0)).normalize(); X0.crossVectors(Y0, Z0); o.quaternion.setFromRotationMatrix(M0.makeBasis(X0, Y0, Z0)); };
// Beim Auf- und Absteigen dreht sich o weich in die Haltung an der Stelle u der Bahn, g: wie weit. Ein Salto läuft dabei weiter
const H0 = new THREE.Object3D(), GERADE = new THREE.Quaternion(), lehne = (S, o, u, g, ...l) => { sitzt(S, H0, u, ...l); o.quaternion.multiply(H0.quaternion.slerp(GERADE, 1 - g)); }, sitzort = (S, u, ...l) => { sitzt(S, H0, u, ...l); return H0.position.toArray(); };
// Rundweg aus Stücken [Sekunden, (o, g, T) => ...], g läuft in jedem Stück von 0 bis 1
const rundweg = (L, ab) => { const summe = L.reduce((n, x) => n + x[0], 0); return (o, T) => { let u = runde(T, summe, ab) * summe, i = 0; while (i < L.length - 1 && u > L[i][0]) u -= L[i++][0]; o.rotation.set(0, 0, 0); o.scale.setScalar(1); L[i][1](o, klemm(u / L[i][0]), T); }; };
const strecke = (o, A, B, g, hoch = 0) => o.position.set(misch(A[0], B[0], g), misch(A[1], B[1], g) + SIN(g * PI) * hoch, misch(A[2], B[2], g));
// Weiße Ente mit Schwimmreif, rund 1,5 hoch
const ENTE = [t(ball(0.44, 7, 4), 0xffffff, [0, 0.4, -0.04], [0, 0, 0], [1, 0.85, 1.15]), t(tuete(0.16, 0.34, 4), 0xffffff, [0, 0.62, -0.5], [-0.9, 0, 0]), t(ball(0.31, 8, 5), 0xffffff, [0, 1.0, 0.1]), t(ball(0.2, 6, 3), 0xff8f1f, [0, 0.93, 0.44], [0.1, 0, 0], [1.1, 0.42, 1.1]), ...[-1, 1].flatMap(q => [t(scheibe(0.075, 7), AUGE, [q * 0.15, 1.1, 0.375], [-0.2, q * 0.4, 0]), t(tuete(0.13, 0.5, 4), 0xeef2ff, [q * 0.52, 0.72, 0], [0, 0, -q * 0.7], [1, 1, 0.5])]), t(torus(0.46, 0.15, 10, 4), m => Math.floor((Math.atan2(m.z, m.x) + PI) / VOLL * 10) % 2 ? 0xff5fa8 : 0xffe14d, [0, 0.36, 0], LIEGT)];
// Riesige Ente mit Schwimmreif, auf ihrem Rücken beginnt die Rutsche. Der Kopf schaut zur Kamera, kx: wie weit er links sitzt
const riesenente = kx => [t(ball(0.4, 9, 5), 0xffffff, [0, 0, 0], [0, 0, 0], [1.12, 0.72, 0.9]), t(torus(0.44, 0.115, 12, 4), m => Math.floor((Math.atan2(m.z, m.x) + PI) / VOLL * 12) % 2 ? 0xff5fa8 : 0xffe14d, [0, -0.06, 0], [PI / 2 + 0.12, 0, 0]), stab([kx * 0.7, 0.1, 0.1], [kx, 0.42, 0.16], 0.15, 0xffffff, 8, 0.13), t(ball(0.235, 9, 6), 0xffffff, [kx, 0.5, 0.18]), t(ball(0.17, 9, 5), 0xff8f1f, [kx, 0.44, 0.42], [0.12, 0, 0], [1.15, 0.42, 1.1]), t(torus(0.12, 0.018, 8, 3, PI), 0xc85a10, [kx, 0.455, 0.505], [0.3, 0, PI]), ...augen(0.105, 0.59, 0.31, 0.09, 0.05, 8).map(g => g.translate(kx, 0, 0)), t(tuete(0.07, 0.2, 5), 0xffffff, [kx - 0.03, 0.76, 0.1], [-0.3, 0, 0.3]), ...[-1, 1].map(q => t(ball(0.2, 6, 4), 0xdfe6ff, [q * 0.43, 0.02, 0.05], [0, 0, q * 0.35], [0.45, 0.9, 1.2]))];
// Wolkenkissen mit Gesicht, g: halbe Breite
const kissenwolke = g => [t(ball(g * 0.72, 11, 7), 0xffffff, [0, g * 0.5, 0], [0, 0, 0], [1.05, 0.82, 0.8]), ...[[-0.72, 0.3, 0.1, 0.42], [0.74, 0.3, 0.08, 0.4], [-0.42, 0.86, -0.12, 0.38], [0.4, 0.9, -0.12, 0.42], [-0.36, 0.14, 0.36, 0.36], [0.36, 0.14, 0.36, 0.36]].map(([x, y, w, r]) => bausch(x * g, y * g, w * g, r * g, 0.9, 6, 4)), ...augen(g * 0.26, g * 0.6, g * 0.5, g * 0.2, 0.1, 9), t(torus(g * 0.17, g * 0.045, 8, 3, PI), DUNKEL, [0, g * 0.44, g * 0.59], [0, 0, PI]), ...[-1, 1].map(q => t(scheibe(g * 0.1, 7), 0xff9ac4, [q * g * 0.46, g * 0.42, g * 0.5], [0, q * 0.5, 0]))];
const LEUTE = [KUEKEN, 0xffa9cf, 0x9fe8c0, 0xa9c8ff, 0xcdb4ff, 0xffb37a];
// Kranz aus Wattebäuschen um eine Stelle der Bahn, durch den man hindurchrutscht
const kranz = ({ p, v }, r) => { const q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), v.clone().normalize()); return reihe(7, i => { const a = i / 7 * VOLL, o = V(COS(a) * r, SIN(a) * r, 0).applyQuaternion(q).add(p); return bausch(o.x, o.y, o.z, [0.2, 0.25, 0.22][i % 3], 0.9, 6, 4); }); };
// Rutsche in Spiralen um einen Planeten: runden Umläufe von hinten oben nach vorne unten, r: Halbmesser, auch als Funktion der Strecke von 0 bis 1
const spirale = (r, runden, y0, y1, a0, n, neig = [0, 0, 0]) => { const Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...neig)); return bahn(Array.from({ length: Math.round(runden * 9) + 1 }, (_, i, m = Math.round(runden * 9)) => { const a = a0 + i / m * runden * VOLL; const q = typeof r === 'function' ? r(i / m) : r; return V(COS(a) * q, misch(y0, y1, i / m), SIN(a) * q).applyQuaternion(Q).toArray(); }), n, 0.3); };
export const Regenbogenrutsche = (b, s) => {
  const zwei = s >= 6, schanze = s >= 7, w = s < 2 ? 0.56 : s < 3 ? 0.72 : zwei ? 0.54 : 0.62, hoch = [0, 1.22, 1.45, 1.6, 1.6, 1.42, 1.32, 1.32, 1.7, 1.7, 1.7][s];
  b.matt(boden(1.12, 0.95, s < 8 ? 11 : 9));
  // Bahn: 1 und 2 gerade nach vorn rechts, 3 in großen Kurven, 6 zwei Bahnen, die zusammen ein Herz ergeben, 7 unten biegen sie sich zu Schanzen nach oben
  const y = u => u * hoch / 1.6, X = s < 8 ? 0.93 : 0.88, P = s < 3 ? [[-0.42, hoch, -0.5], [-0.24, hoch - 0.06, -0.38], [0.2, hoch * 0.5, 0.12], [0.45, 0.26, 0.5], [0.62, 0.14, 0.78]] : !zwei ? [[-0.6, hoch, -0.75], [0, y(1.5), -0.66], [0.7, y(1.2), -0.36], [0.6, y(0.86), -0.02], [0, y(0.68), 0.16], [-0.62, y(0.47), 0.42], [-0.5, 0.27, 0.74], [0.02, 0.17, 0.92]]
    : [[0.16, hoch, -0.72], [0.52, hoch - 0.02, -0.66], [X - 0.03, y(1.3), -0.4], [X, y(0.92), -0.08], ...(schanze ? [[0.66, y(0.6), 0.24], [0.42, 0.34, 0.55], [0.6, 0.14, 0.84], [0.88, 0.24, 0.96], [0.98, 0.5, 0.98], [0.97, 0.7, 0.98]] : [[0.68, y(0.55), 0.28], [0.36, 0.26, 0.62], [0.2, 0.17, 0.82]])];
  const BAHNEN = (zwei ? [1, -1] : [1]).map(q => bahn(P.map(([x, h, z]) => [q * x, h, z]), s < 3 ? 14 : schanze ? 23 : zwei ? 18 : 26)); BAHNEN.forEach((S, i) => b.matt(rutschbahn(S, w, s < 2 ? [ORANGE] : i ? [...REGENBOGEN].reverse() : REGENBOGEN, s < 2 ? GELB : 0xffffff)));
  if (schanze) for (const q of [1, -1]) b.matt(stab([q * 1.26, 0.6, 0.94], [q * 1.26, 1.16, 0.94], 0.022, 0xffffff, 4), t(feld([[0, 0], [0, 0.22], [-q * 0.3, 0.11]]), q > 0 ? ROT : GELB, [q * 1.26, 0.92, 0.95]));
  // Leiter: erst links, später in der Mitte des Herzens. Dort klettern alle in die große Ente hinein und kommen links und rechts wieder heraus
  const A = zwei ? [0, 0, 0.05] : [-1.04, 0, 0.14], B = zwei ? [0, hoch - 0.3, -0.4] : [P[0][0] - 0.24, hoch, P[0][2] + 0.14], O = [zwei ? 0 : P[0][0] - 0.1, hoch, zwei ? -0.3 : P[0][2] - 0.06], u0 = zwei ? 0.07 : 0; b.matt(leiter(A, B, ROSA, 0.3, 7), s < 5 ? t(Kiste(0.5, 0.07, 0.42, 0.04), HOLZ, [O[0], hoch - 0.05, O[2]]) : []);
  if (s >= 5) b.dreht(c => c.matt(riesenente(zwei ? 0 : -0.4)), [O[0], hoch - 0.24, O[2] - 0.05], (o, T) => { o.rotation.z = SIN(takt(T) * 2) * 0.03; });
  // Unten wartet eine Wolke, ab 4 ein dickes Kissen mit Gesicht. Wer hineinplumpst, springt mit einem Salto wieder heraus zur Leiter
  const E = P.at(-1), F = zwei ? [0, 0.1, 1.05] : s < 3 ? [E[0] + 0.14, 0, E[2] + 0.16] : [E[0] + 0.5, 0.1, E[2] + 0.06], n = zwei ? 6 : s < 3 ? 4 : 5, zeit = [2.4, 0.4, s < 3 ? 1.2 : schanze ? 2 : 1.8, schanze ? 0.9 : 0.4, 0.3, 1.2], summe = zeit.reduce((p, q) => p + q), landung = zeit.slice(0, 4).reduce((p, q) => p + q) / summe;
  if (s >= 4) b.dreht(c => c.matt(kissenwolke(0.46)), [F[0], 0, F[2]], (o, T) => { const u = runde(T, summe / n, -landung * n), d = SIN(u * 11) * Math.exp(-u * 4) * 0.22; o.scale.set(1 + d * 0.7, 1 - d, 1 + d * 0.5); });
  for (let i = 0; i < n; i++) {
    const ente = s >= 5 && i % 2 === 0, S = BAHNEN[i % BAHNEN.length], e = S.at(-1).p.toArray(), start = S[0].p.toArray(), f = s < 4 ? F : [F[0], 0.34, F[2] - 0.05], g = ente ? 0.36 : 0.29, q = i % 2 ? 1 : -1;
    b.dreht(c => c.matt(bewege(ente ? ENTE : wicht(LEUTE[i]), [0, 0, 0], [0, 0, 0], g)), A, rundweg([
      [zeit[0], (o, u, T) => { strecke(o, A, B, u); o.position.z += 0.13; o.rotation.z = SIN(takt(T) * 8) * 0.1; if (zwei) { o.position.z -= 0.5 * weich(0.6, 0.84, u); o.scale.setScalar(1 - 0.999 * weich(0.66, 0.92, u)); } }], [zeit[1], (o, u) => { strecke(o, B, start, u, 0.06); o.position.z += 0.13 * (1 - u); if (zwei) o.scale.setScalar(0.001); else lehne(S, o, 0, weich(0.2, 1, u)); }],
      [zeit[2], (o, u) => { sitzt(S, o, u0 + (1 - u0) * u ** 1.5); if (zwei) o.scale.setScalar(Math.max(0.001, weich(0, 0.1, u))); }],
      [zeit[3], (o, u) => { strecke(o, e, f, u, schanze ? 0.62 : 0.18); if (schanze) { o.position.z += SIN(u * PI) * 0.2; o.rotation.z = -q * VOLL * weich(0.05, 0.9, u); } lehne(S, o, 1, 1 - weich(0, 0.35, u)); o.scale.setScalar(1 - 0.999 * weich(0.8, 1, u)); }], [zeit[4], o => { o.scale.setScalar(0.001); }],
      [zeit[5], (o, u) => { strecke(o, f, A, u, s > 8 ? 0.35 : zwei ? 0.75 : 0.95); o.position.z += SIN(u * PI) * 0.25; o.rotation.z = -VOLL * weich(0.15, 0.85, u) * q; o.scale.setScalar(Math.max(0.001, weich(0, 0.2, u))); }]], i / n));
  }
  // 8 Höher hinauf, die Bahnen führen durch Kränze aus Wolken
  if (s >= 8) BAHNEN.forEach(S => b.matt(kranz(S[8], 0.33)));
  // 9 Ein kleiner Planet mitten im Herzen, um ihn windet sich eine eigene Rutsche. 10 er reißt die Arme hoch und rutscht selbst, springt über die Schanze und plumpst ins Kissen
  if (s >= 9) {
    const planet = c => { const L = spirale(0.42, 1.25, 0.12, -0.23, -2.2, 18, [0.36, 0, -0.16]); c.matt(planetchen(0.33, 10), rutschbahn(L, 0.14, REGENBOGEN, 0xffffff, 0.05, 0.03, true), s < 10 ? [] : [-1, 1].map(q => [stab([q * 0.24, 0.18, 0.02], [q * 0.42, 0.46, 0.05], 0.045, 0x3aa6ff, 5), t(ball(0.075, 6, 4), 0x5fce5a, [q * 0.44, 0.51, 0.05])])); for (let i = 0; i < 3; i++) c.dreht(d => d.matt(bewege(kueken([KUEKEN, 0xffa9cf, 0xffffff][i]), [0, 0, 0], [0, 0, 0], 0.13)), [0, 0, 0], (o, T) => { const u = runde(T, 3.4, i / 3); sitzt(L, o, u, 0.8, 0); o.scale.setScalar(huellt(u, 8)); }); };
    if (s < 10) b.dreht(planet, [0, 0.98, 0.28], (o, T) => { o.position.y = 0.98 + SIN(takt(T) * 1.6) * 0.04; o.rotation.z = SIN(takt(T) * 1.2) * 0.1; });
    else { const wie = [0.85, 0.36], fahrt = i => { const S = BAHNEN[i], S2 = BAHNEN[1 - i], q = i ? -1 : 1, e = sitzort(S, 1, ...wie), f = [0, 0.7, 0.98], oben = sitzort(S2, 0.2, ...wie); return [[2.1, (o, u) => sitzt(S, o, 0.2 + 0.8 * u ** 1.4, ...wie)], [1.0, (o, u) => { strecke(o, e, f, u, 0.6); o.position.z += SIN(u * PI) * 0.2; o.rotation.z = q * VOLL * weich(0, 0.95, u); lehne(S, o, 1, 1 - weich(0, 0.35, u), ...wie); }], [0.5, (o, u) => { o.position.set(0, 0.7 - SIN(u * PI) * 0.14, 0.98); o.scale.set(1 + SIN(u * PI) * 0.16, 1 - SIN(u * PI) * 0.2, 1); }], [1.3, (o, u) => { strecke(o, f, oben, u, 0.35); o.position.z += SIN(u * PI) * 0.35; lehne(S2, o, 0.2, weich(0.5, 1, u), ...wie); }]]; }; b.dreht(planet, [0, 1, 0.3], rundweg([...fahrt(0), ...fahrt(1)], 0.02)); }
  }
};
// 9 Eine riesige Rutsche windet sich anderthalbmal um den ganzen Planeten, oben startet sie auf einer Wolke mit Ente, unten endet sie bei der kleinen Rutsche. 10 Der Planet rutscht selbst: Er schaukelt in einer halben Röhre aus Regenbogen
const schaukelt = T => { const u = takt(T) * 1.5; return [SIN(u) * 0.24, (COS(u * 2) - 1) * -0.06, SIN(u) * -0.085]; };
Regenbogenrutsche.ganz = { ab: 9, schild: 1, stelle: 'rundum',
  regung: (o, T, k, s) => { const [x, y, d] = schaukelt(T), a = s >= 10 ? k : 0; o.position.set(x * a, y * a, 0); o.rotation.set(0, 0, d * a); },
  bau: (b, s) => {
    const L = spirale(u => misch(5.02, 4.1, weich(0.86, 1, u)), 1.44, 2.65, -1.95, -2.62, 56, [0.42, 0, -0.33]), A = L[0].p.toArray(); b.matt(rutschbahn(L, 0.62, REGENBOGEN, 0xffffff, 0.16, 0.09));
    b.dreht(c => c.matt(bewege(woelkchen(1.15, 5, 4), [0, -0.2, 0]), bewege(riesenente(-0.3), [0, 0, 0], [0, 0, 0], 1.75)), [A[0] - 0.35, A[1] - 0.25, A[2]], (o, T) => { o.rotation.z = SIN(takt(T) * 1.6) * 0.05; });
    for (let i = 0; i < 9; i++) b.dreht(c => c.matt(bewege(i % 3 ? wicht(LEUTE[i % 6]) : ENTE, [0, 0, 0], [0, 0, 0], i % 3 ? 0.5 : 0.62)), [0, 0, 0], (o, T) => { const u = runde(T, 13, i / 9); sitzt(L, o, u, 0.75, 0.03); o.scale.setScalar(huellt(u, 25)); });
    // Die Röhre bleibt im Himmel stehen, während der Planet darin schaukelt
    if (s >= 10) b.dreht(c => c.matt(rutschbahn(bahn(reihe(11, i => { const a = PI * (1.06 + i / 10 * 0.88); return [[COS(a) * 3.75, SIN(a) * 3.75, 0.35]]; }), 26), 0.8, [WATTE, 0xa9dcff, WATTE, 0xa9dcff, WATTE], GOLD, 0.16, 0.12, true)), [0, 0, 0], (o, T) => { const [x, y, d] = schaukelt(T); o.position.set(-x, -y, 0); o.rotation.z = -d; });
  } };

// ---------- Luftschiff ----------
// Es wiegt sich und zieht einen kleinen Kreis. Der Name aus mitNamen fliegt genauso mit
const FLUG = (o, T) => { const u = takt(T) * 0.8; o.position.set(COS(u) * 0.1, SIN(u) * 0.07 + SIN(u * 2.3) * 0.015, 0); o.rotation.set(0, SIN(u) * 0.1, SIN(u + 0.8) * 0.035); };
const KORALLE = 0xff5d54, SAHNE = 0xfff1d8, FLECK = 0x4a3028, MAUL = 0xff9db8;
// Der Bauch liegt quer, Bug links. x, y: Mitte, L: halbe Länge, R: halbe Höhe, nach hinten wird er spitzer. rund(u): Halbmesser an der Stelle u von -L bis L. vor(u, h): So weit steht er dort zur Kamera hin
const bauch = s => { const F = s < 5 ? { x: 0, y: 1.0, L: 1.56, R: 0.52 } : s < 7 ? { x: -0.16, y: 1.0, L: 1.44, R: 0.52 } : s < 8 ? { x: -0.16, y: 0.85, L: 1.44, R: 0.47 } : { x: 0.1, y: 0.95, L: 1.2, R: 0.54 }; F.rund = u => { const q = Math.min(1, Math.abs(u) / F.L); return F.R * Math.max(0, 1 - q ** (u < 0 ? 2.8 : 2.2)) ** (u < 0 ? 0.5 : 0.7); }; F.vor = (u, h = 0) => Math.sqrt(Math.max(0, F.rund(u) ** 2 - h * h)); [F.breit, F.hoch, F.mitte] = s < 8 ? [2.2, 0.55, -0.1] : [1.66, 0.46, 0.1]; return F; };
// Ab 9 rückt die Kuh nach oben und wird kleiner, darunter fliegen die Kälber: [Größe, x, y]
const LAGE = s => s < 8 ? [0.96, 0, 0.03] : s < 9 ? [0.95, 0, -0.04] : s < 10 ? [0.85, 0, 0.2] : [0.8, -0.2, 0.27], liegt = s => o => { const [g, x, y] = LAGE(s); o.position.set(x, y, 0); o.scale.setScalar(g); };
const auf = (F, u, h, vor = 0.015) => [F.x + u, F.y + h, F.vor(u, h) + vor];
const huelle = (F, farben, n = 12, m = 14) => t(Dreh(Array.from({ length: m + 1 }, (_, i) => { const u = -COS(i / m * PI) * F.L; return [i % m ? F.rund(u) : 0, u]; }), n), farben, [F.x, F.y, 0], [0, 0, -PI / 2]);
// Schild auf dem Bauch: gewölbt wie er, mit goldenem Rand und Lämpchen
const schild = (F, f, rand) => { const { breit: w, hoch: h } = F, n = 12, m = 4, eck = (i, j, v) => auf(F, F.mitte + (i / n - 0.5) * w, (j / m - 0.5) * h, v), R = [...reihe(n + 1, i => [eck(i, 0, 0.05)]), eck(n, 2, 0.05), ...reihe(n + 1, i => [eck(n - i, m, 0.05)]), eck(0, 2, 0.05)]; return [t(Dreiecke(reihe(n * m, k => { const i = k % n, j = Math.floor(k / n); return [[eck(i, j, 0.04), eck(i + 1, j, 0.04), eck(i, j + 1, 0.04)], [eck(i + 1, j, 0.04), eck(i + 1, j + 1, 0.04), eck(i, j + 1, 0.04)]]; })), f), ...R.map((p, i) => stab(p, R[(i + 1) % R.length], 0.032, rand, 4))]; };
const lampen = F => reihe(18, i => { const o = i < 9, u = F.mitte + ((i % 9) / 8 - 0.5) * F.breit * 0.98; return t(okta(0.05), i % 2 ? 0xffffff : 0xffe14d, auf(F, u, (o ? 0.5 : -0.5) * F.hoch, 0.08)); });
// Schleife mit zwei Schlaufen und flatternden Bändern, 0,9 breit
const schleife = (b, ort, dreh, gross, f = 0xff4fa0, f2 = 0xffa6d2) => b.dreht(c => {
  c.matt([-1, 1].flatMap(q => [t(ball(0.26, 8, 5), f, [q * 0.27, 0.03, 0], [0, 0, q * 0.28], [1.2, 0.86, 0.5]), t(scheibe(0.13, 8), f2, [q * 0.3, 0.04, 0.128], [0, q * 0.12, q * 0.28], [1.25, 0.75, 1])]), t(ball(0.12, 7, 4), f2, [0, 0, 0.09]));
  for (const q of [-1, 1]) c.dreht(d => d.matt(t(feld([[-0.06, 0], [0.06, 0], [0.13, -0.42], [0, -0.34], [-0.13, -0.42]]), q < 0 ? f : 0xff74b8)), [q * 0.06, -0.06, 0.03], (o, T) => { o.rotation.z = q * 0.42 + SIN(takt(T) * 3 + q) * 0.14; });
}, ort, (o, T) => { o.rotation.set(dreh[0], dreh[1], dreh[2] + SIN(takt(T) * 2.2) * 0.05); o.scale.setScalar(gross); });
// Propeller mit vier bunten Blättern, die Scheibe schräg zur Kamera
const propeller = (b, ort, r, dreh, tempo = 6, f = [ROT, GELB]) => b.dreht(c => { c.glanz(t(ball(r * 0.24, 8, 5), GOLD, [0, 0, 0.03], [0, 0, 0], [1, 1, 1.3])); c.dreht(d => d.matt(reihe(4, i => bewege([t(feld([[-0.07, 0.05], [0.07, 0.05], [0.17, 0.62], [0.1, 0.96], [-0.04, 1], [-0.12, 0.66]].map(([x, y]) => [x * r * 1.5, y * r])), f[i % 2], [0, 0, 0], [0, 0.35, 0])], [0, 0, 0], [0, 0, i * PI / 2]))), [0, 0, 0], (o, T) => { o.rotation.z = -takt(T) * tempo; }); }, ort, o => { o.rotation.set(0, dreh, 0); });
const fenster2 = (x, y, w, r = 0.075) => [t(scheibe(r * 1.35, 9), GOLD, [x, y, w]), t(scheibe(r, 9), 0xffe690, [x, y, w + 0.012])];
// Kuhkopf, Blick nach +z, Mitte bei 0. fein: mehr Flächen für die große Kuh
const kuhkopf = (haut, fleck, n = 10) => [t(ball(0.34, n, Math.round(n * 0.65)), haut, [0, 0, 0], [0, 0, 0], [0.94, 1, 0.95]), t(ball(0.2, 8, 5), fleck, [0.17, 0.13, 0.15], [0, 0, 0], [1, 1.15, 0.9]), t(ball(0.27, n, 5), MAUL, [0, -0.17, 0.22], [0, 0, 0], [1.14, 0.74, 0.9]), ...[-1, 1].flatMap(q => [t(scheibe(0.042, 7), 0xb8456a, [q * 0.11, -0.12, 0.458], [-0.1, q * 0.3, 0], [1, 1.3, 1]), t(ball(0.15, 6, 4), q > 0 ? fleck : haut, [q * 0.43, 0.13, -0.02], [0, 0, q * 0.25], [1.3, 0.6, 0.55]), t(tuete(0.07, 0.27, 6), 0xffe9b0, [q * 0.19, 0.42, 0], [0, 0, -q * 0.45])]), t(torus(0.13, 0.022, 8, 3, PI), 0xb8456a, [0, -0.2, 0.435], [0.25, 0, PI]), ...augen(0.145, 0.12, 0.25, 0.125, 0.0, n - 1), ...[-0.09, 0.02, 0.11].map((x, i) => t(tuete(0.07, 0.17, 4), fleck, [x, 0.37 - Math.abs(x) * 0.2, 0.13], [0.7, 0, -x * 3]))];
// Fleck auf dem Fell, folgt der Wölbung
const fellfleck = (F, u, h, r, i, f) => { const n = 9, p = (k, g) => { const a = k / n * VOLL, q = r * g * (1 + 0.24 * SIN(k * 2.1 + i * 1.7)); return auf(F, u + COS(a) * q * 1.15, klemm(h + SIN(a) * q, -F.rund(u) * 0.94, F.rund(u) * 0.94), 0.012); }; return t(Dreiecke(reihe(n, k => [[auf(F, u, h, 0.012), p(k, 0.55), p(k + 1, 0.55)], [p(k, 0.55), p(k, 1), p(k + 1, 1)], [p(k, 0.55), p(k + 1, 1), p(k + 1, 0.55)]])), f); };
// Dickes Seil mit gedrehten Streifen, n Stücke, k Seiten
const tau = (P, d, n, k = 6, f = [GELB, ORANGE]) => { let z = -1; return t(rohrform(P, d, n, k), () => { const q = Math.floor(++z / 2); return f[(q % k + Math.floor(q / k)) % k < k / 2 ? 0 : 1]; }); };
const wimpel = (P, n, g, f = BUNT5, ab = 0) => { const k = new THREE.CatmullRomCurve3(P.map(q => V(...q))); return [t(rohrform(P, 0.016, 8, 3), 0xffffff), ...reihe(n, i => { const p = k.getPointAt((i + 0.5) / n), v = k.getTangentAt((i + 0.5) / n), a = Math.atan2(v.y, v.x); return t(feld([[-g * 0.48, 0], [g * 0.48, 0], [0, -g * 1.15]]), f[(i + ab) % 5], [p.x, p.y, p.z + 0.012], [0, 0, klemm(Math.abs(a) > PI / 2 ? a - Math.sign(a) * PI : a, -0.6, 0.6)]); })]; };
const platte = (P, d, f) => t(new THREE.ExtrudeGeometry(new THREE.Shape(P.map(q => new THREE.Vector2(...q))), { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2), f);
// Punkt auf der leicht nach vorn gekippten Tanzfläche, D: ihre Höhe
const gekippt = ([x, y, w], D) => [x, D + y * COS(0.16) - w * SIN(0.16), w * COS(0.16) + y * SIN(0.16)];
// Kalb als kleines Luftschiff, Nase links, rund 0,9 breit
const kalb = (c, haut, fleck, f, gondel) => {
  const F = { x: 0.06, y: 0, L: 0.42, R: 0.2 }; F.rund = u => F.R * Math.max(0, 1 - Math.min(1, Math.abs(u) / F.L) ** 2.4) ** 0.6; F.vor = (u, h = 0) => Math.sqrt(Math.max(0, F.rund(u) ** 2 - h * h));
  c.matt(huelle(F, haut, 9, 7), [[-0.05, 0.08, 0.1], [0.24, 0.03, 0.09], [0.06, -0.12, 0.08]].map(([u, h, r], i) => fellfleck(F, u, h, r, i, fleck)), t(kasten(0.3, 0.12, 0.2), gondel, [0.06, -0.26, 0]), t(kasten(0.32, 0.03, 0.22), GELB, [0.06, -0.2, 0])); c.licht([-0.07, 0.07].map(x => t(scheibe(0.035, 7), 0xffe690, [0.06 + x, -0.265, 0.102])));
  propeller(c, [0.5, 0, 0], 0.17, 0.4, 7, f);
  c.dreht(d => d.matt(t(ball(0.165, 8, 6), haut), t(ball(0.125, 8, 4), MAUL, [0, -0.075, 0.105], [0, 0, 0], [1.1, 0.72, 0.9]), [-1, 1].flatMap(q => [t(scheibe(0.02, 5), 0xb8456a, [q * 0.05, -0.05, 0.217]), t(ball(0.075, 5, 3), q > 0 ? fleck : haut, [q * 0.2, 0.06, 0], [0, 0, q * 0.25], [1.3, 0.6, 0.5]), t(tuete(0.03, 0.09, 4), 0xffe9b0, [q * 0.08, 0.19, 0])]), augen(0.07, 0.06, 0.125, 0.064, 0, 7)), [-0.36, 0.1, 0.12], (o, T) => { o.rotation.set(0, 0.15, SIN(takt(T) * 2 + F.R) * 0.16); });
};
export const Luftschiff = (b, s) => {
  // Kleine Wolken ziehen hinter dem Schiff vorbei
  for (const [i, x, y, w, g] of s < 8 ? [[0, 1.15, 0.42, -0.55, 0.42], [1, -1.2, 1.5, -0.6, 0.34]] : [[0, 1.3, 0.12, -0.6, 0.3], [1, -0.5, 1.75, -0.7, 0.3]]) b.dreht(c => c.matt(woelkchen(g, 4, 3)), [x, y, w], (o, T) => { o.position.x = x + SIN(takt(T) * 0.5 + i * 2) * 0.16; o.position.y = y + SIN(takt(T) * 0.9 + i) * 0.04; });
  if (s < 3) {
    // 1 Kleiner Heißluftballon: ein Küken steht im Korb und winkt. 2 überall bunte Wimpel
    b.dreht(c => {
      const B = [[0.13, 0.66], [0.34, 0.86], [0.54, 1.12], [0.6, 1.38], [0.52, 1.62], [0.3, 1.8], [0.08, 1.87]], q = m => [KORALLE, SAHNE, GELB, SAHNE][Math.floor((Math.atan2(m.z, m.x) + PI) / VOLL * 12) % 4];
      c.matt(t(Dreh(B, 12), q), t(ball(0.09, 7, 4), GOLD, [0, 1.88, 0]), t(offen(0.15, 0.13, 0.07, 10), ROT, [0, 0.65, 0]), t(offen(0.27, 0.21, 0.27, 11), m => m.y > 0.16 ? HOLZ : 0xc98240, [0, 0.16, 0]), t(torus(0.27, 0.035, 12, 4), HOLZ2, [0, 0.3, 0], LIEGT), t(scheibe(0.21, 10), HOLZ2, [0, 0.04, 0], LIEGT), kreis(6, 1, (x, w) => [stab([x * 0.25, 0.3, w * 0.25], [x * 0.14, 0.67, w * 0.14], 0.014, HOLZ2, 3)], 0.5), kreis(5, 0.265, (x, w, a) => [t(ball(0.055, 5, 3), 0xe2c07a, [x, 0.14, w], [0, 0, 0], [1, 1.5, 1])], 0.3));
      c.dreht(d => d.matt(bewege(wicht(KUEKEN), [0, 0, 0], [0, 0, 0], 0.27)), [0, 0.12, 0.03], (o, T) => { o.rotation.z = SIN(takt(T) * 2.6) * 0.14; o.position.y = 0.12 + huepf(T, 2.6) * 0.02; });
      if (s > 1) { c.matt(kreis(11, 0.615, (x, w, a, i) => [t(feld([[-0.13, 0], [0.13, 0], [0, -0.27]]), [BLAU, 0xffffff, TUERKIS, ROSA, LILA][i % 5], [x, 1.36, w], [-0.1, -a + PI / 2, 0])]), t(torus(0.61, 0.022, 14, 3), 0xffffff, [0, 1.37, 0], LIEGT), [-1, 1].map(q => wimpel([[q * 0.1, 1.86, 0.08], [q * 0.72, 1.3, 0.16], [q * 1.3, 1.02, 0.1]], 5, 0.25, BUNT5, q + 1)), [-1, 1].map(q => wimpel([[q * 1.3, 1.02, 0.1], [q * 0.8, 0.42, 0.2], [q * 0.27, 0.3, 0.12]], 5, 0.25, BUNT5, q + 3))); for (const q of [-1, 1]) c.dreht(d => d.matt(woelkchen(0.2, 3, 3)), [q * 1.33, 1.06, 0.06], () => {}); }
    }, [0, 0, 0], FLUG); return;
  }
  const F = bauch(s), kuh = s >= 8;
  b.dreht(a => a.dreht(c => {
    // 3 Langer gestreifter Bauch mit Gondel und Flossen, ab 8 ist er eine Kuh
    const unten = F.y - F.R, gx = kuh ? 0.02 : -0.12, gb = kuh ? 0.84 : 1.12;
    if (!kuh) c.matt(huelle(F, m => [KORALLE, SAHNE, GELB, SAHNE][Math.floor((Math.atan2(m.z, m.y - F.y) + PI) / VOLL * 12) % 4], 12, 13), t(ball(0.1, 8, 5), GOLD, [F.x - F.L - 0.02, F.y, 0]), [[0, 1], [PI, 1], [PI / 2 + 0.35, 1.05]].map(([d, g]) => bewege([platte([[-0.42, 0.2], [-0.12, 0.62], [0.26, 0.7], [0.2, 0.05]], 0.07, TUERKIS), platte([[-0.12, 0.62], [0.26, 0.7], [0.275, 0.8], [-0.17, 0.71]], 0.09, GELB)], [F.x + F.L * 0.76, F.y, 0], [d, 0, 0], g)));
    c.matt(t(Kiste(gb, 0.3, 0.5, 0.16), TUERKIS, [gx, unten - 0.17, 0.05]), t(Kiste(gb - 0.26, 0.12, 0.36, 0.1), 0x14887f, [gx, unten - 0.35, 0.05]), t(kasten(gb + 0.02, 0.045, 0.52), GELB, [gx, unten - 0.06, 0.05]), [-0.36, 0.36].map(x => stab([gx + x * gb, unten - 0.05, 0.1], [gx + x * gb * 1.1, F.y - F.R * 0.8, 0.16], 0.03, HOLZ2, 4))); c.licht((kuh ? [-0.25, 0, 0.25] : [-0.36, -0.12, 0.12, 0.36]).map(x => fenster2(gx + x, unten - 0.18, 0.305, 0.072)));
    // Wimpel von der Nase zur Gondel und weiter zum Heck
    if (!kuh) c.matt(wimpel([[F.x - F.L, F.y - 0.05, 0.1], [F.x - F.L * 0.72, unten + 0.02, 0.32], [gx - 0.56, unten - 0.08, 0.3]], 5, 0.2, BUNT5, 0), wimpel([[gx + 0.56, unten - 0.08, 0.3], [F.x + F.L * 0.55, unten - 0.02, 0.3], [F.x + F.L * 0.8, unten + 0.02, 0.12]], 4, 0.2, BUNT5, 2));
    // Der Pilot reitet vorn auf dem Bauch, sein Schal flattert
    const px = F.x - F.L * 0.52, py = F.y + F.rund(-F.L * 0.52) - 0.05; if (s < 7) c.dreht(d => { d.matt(bewege([...wicht(KUEKEN), t(torus(0.46, 0.13, 10, 4), ROT, [0, 0.76, 0.03], LIEGT), t(offen(0.53, 0.54, 0.13, 10), HOLZ2, [0, 1.36, 0.03], [-0.12, 0, 0]), ...[-1, 1].flatMap(q => [t(torus(0.15, 0.05, 8, 3), GOLD, [q * 0.19, 1.4, 0.52]), t(scheibe(0.14, 8), 0x9fe4ff, [q * 0.19, 1.4, 0.52])])], [0, 0, 0], [0, 0, 0], 0.3)); d.dreht(e => e.matt(t(feld([[0, 0.05], [0.2, 0.09], [0.44, 0.02], [0.4, -0.05], [0.46, -0.12], [0.2, -0.05], [0, -0.04]]), ROT)), [0.1, 0.24, -0.02], (o, T) => { o.rotation.set(0, SIN(takt(T) * 4) * 0.25, 0.15 + SIN(takt(T) * 5) * 0.16); }); }, [px, py, 0.08], (o, T) => { o.rotation.z = SIN(takt(T) * 2.4) * 0.1; o.position.y = py + huepf(T, 2.4) * 0.03; });
    // 4 Zwei Propeller an Auslegern, die Kuh hat einen am Heck und einen auf der Mütze
    if (s >= 4 && !kuh) for (const [x, i] of [[-1.08, 0], [0.86, 1]]) { const y = unten - (s < 6 ? 0.06 : 0.16), w = 0.46, r = s < 6 ? 0.46 : 0.4; c.matt(stab([gx + Math.sign(x) * 0.5, unten - 0.2, 0.05], [x, y, w - 0.16], 0.05, HOLZ2, 5), t(ball(0.16, 8, 5), TUERKIS, [x + 0.03, y, w - 0.12], [0, 0, 0], [1.25, 1, 1.3])); propeller(c, [x, y, w], r, i ? 0.3 : -0.3, i ? 5.2 : -5.2, i ? [GELB, 0xff5fa8] : [ROT, 0xffffff]); }
    // 5 Riesige Schleife am Heck
    if (s >= 5) schleife(c, kuh ? [1.14, 1.3, 0.2] : [F.x + F.L * 0.86, F.y + 0.36, 0.26], [0, 0, -0.34], kuh ? 0.86 : 1.12);
    // 6 Schild für den Namen
    if (s >= 6) { c.matt(schild(F, 0x2346d8, GOLD)); c.licht(lampen(F)); }
    // 7 Tanzfläche auf dem Dach: leuchtender Boden, in der Mitte die Discokugel, vier tanzende Küken
    if (s >= 7) {
      const D = F.y + F.R + 0.02, n = kuh ? 4 : 6, B = n * 0.125, dx = kuh ? 0.26 : -0.02, Z = 0.36; c.matt(t(Kiste(B * 2 + 0.14, 0.14, Z * 2 + 0.12, 0.08), 0x23348f, [dx, D, 0], [0.16, 0, 0]));
      c.licht(reihe(n * 3, i => { const x = i % n, w = Math.floor(i / n); return t(kasten(0.225, 0.02, 0.215), [0xff4fa0, 0xffe14d, 0x35e0ff, 0x7dff6a][(x + w * 3) % 4], gekippt([dx - B + 0.125 + x * 0.25, 0.08, -0.24 + w * 0.24], D), [0.16, 0, 0]); }));
      c.matt([-1, 1].map(q => stab([dx + q * 0.3, D, -0.3], [dx + q * 0.18, D + 0.56, -0.3], 0.028, GOLD, 4)), stab([dx - 0.19, D + 0.56, -0.3], [dx + 0.19, D + 0.56, -0.3], 0.028, GOLD, 4));
      c.dreht(d => d.glanz(t(ball(0.19, 8, 6), m => [0xffffff, 0xff9ccb, 0x9fe4ff, 0xffe690][(Math.floor(m.y * 20 + 9) + Math.floor(Math.atan2(m.z, m.x) * 1.274 + 9)) % 4])), [dx, D + 0.35, -0.22], (o, T) => { o.rotation.y = takt(T) * 1.2; });
      (kuh ? [[-0.36, 0.1, 0xffa9cf], [0.36, 0.1, KUEKEN]] : [[-0.62, 0.02, 0xffa9cf], [-0.31, 0.2, KUEKEN], [0.31, 0.2, 0x9fe8c0], [0.62, 0.02, 0xa9c8ff]]).forEach(([x, w, f], i) => c.dreht(d => d.matt(bewege(wicht(f), [0, 0, 0], [0, 0, 0], 0.26)), [dx + x, D + 0.07, w], (o, T) => { const q = takt(T) * 5 + i * 2.1; o.position.set(dx + x + SIN(q / 2) * 0.04, D + 0.07 + Math.abs(SIN(q)) * 0.07, w); o.rotation.z = SIN(q / 2) * 0.32; }));
    }
    if (kuh) c.matt(wimpel([[-0.8, 1.5, 0.3], [-0.52, 1.36, 0.32], [-0.26, 1.5, 0.2]], 3, 0.17, BUNT5, 0));
    // 8 Die Kuh: weiß mit Flecken, Kopf mit Hörnern, Euter, Beine, die in der Luft strampeln, Schwanz mit Quaste und eine Glocke
    if (kuh) {
      c.matt(huelle(F, 0xffffff, 14, 13), [[-0.62, 0.28, 0.2], [0.02, 0.42, 0.2], [0.75, 0.3, 0.22], [-0.38, -0.4, 0.19], [0.42, -0.36, 0.2], [1.02, -0.06, 0.16]].map(([u, h, r], i) => fellfleck(F, u, h, r, i, FLECK)));
      c.matt(t(ball(0.21, 9, 5), MAUL, [F.x + 0.62, unten + 0.02, 0.2], [0, 0, 0], [1.1, 0.8, 0.95]), [-0.11, 0.0, 0.11].map(x => t(ball(0.045, 6, 4), 0xff6f98, [F.x + 0.62 + x, unten - 0.15 + Math.abs(x) * 0.3, 0.3], [0, 0, 0], [1, 1.35, 1])));
      [[-0.62, 0.24, 0], [0.98, 0.2, 1.7]].forEach(([x, w, ab]) => c.dreht(d => d.matt(t(offen(0.11, 0.09, 0.3, 7), 0xffffff, [0, -0.15, 0]), t(offen(0.095, 0.115, 0.13, 7), FLECK, [0, -0.35, 0])), [F.x + x, unten + 0.12, w], (o, T) => { o.rotation.z = SIN(takt(T) * 3 + ab) * 0.32; }));
      c.dreht(d => d.matt(t(rohrform([[0, 0, 0], [0.16, 0.06, 0], [0.24, 0.24, 0], [0.2, 0.42, 0]], 0.035, 7, 4), 0xffffff), t(ball(0.1, 6, 4), FLECK, [0.2, 0.5, 0], [0, 0, 0.2], [0.8, 1.35, 0.8])), [F.x + F.L - 0.06, F.y + 0.02, 0], (o, T) => { o.rotation.z = SIN(takt(T) * 3.2) * 0.22; });
      propeller(c, [F.x + F.L + 0.02, F.y - 0.14, 0.1], 0.34, 0.35, 5.2, [GELB, 0xff5fa8]);
      c.dreht(d => { d.matt(kuhkopf(0xffffff, FLECK, 11), t(torus(0.3, 0.05, 12, 4), ROT, [0.1, -0.36, -0.08], [PI / 2 - 0.25, 0.2, 0])); d.glanz(t(offen(0.07, 0.13, 0.19, 8), GOLD, [0.05, -0.5, 0.2]), t(ball(0.05, 6, 4), GOLD2, [0.05, -0.6, 0.2])); }, [-1.06, 1.16, 0.3], (o, T) => { o.rotation.set(0.04, 0.12, SIN(takt(T) * 1.5) * 0.1); });
    }
  }, [0, 0, 0], liegt(s)), [0, 0, 0], FLUG);
  // 9 Zwei Kälber fliegen mit, eins trinkt unterwegs am Euter
  if (s >= 9) {
    const voll = s >= 10, fliegt = (x, y, i) => (o, T) => { const u = takt(T) * 1.4 + i * 2.2; o.position.set(x + COS(u * 0.8) * 0.04, y + SIN(u) * 0.045, 0.5); o.rotation.set(0, SIN(u * 0.7) * 0.12, SIN(u + 1) * 0.07); };
    b.dreht(c => kalb(c, 0xe8954a, 0xfff1d8, [BLAU, GELB], TUERKIS), [0, 0, 0], fliegt(voll ? -1.09 : -1.06, 0.24, 0)); b.dreht(c => kalb(c, 0xffffff, 0xe8954a, [ROT, 0xffffff], ROSA), [0, 0, 0], fliegt(voll ? 0.42 : 0.86, 0.2, 1));
  }
  // 10 Sie schleppen einen kleinen Planeten ab, er lacht und ruckt am Seil. Die Kuh schnaubt vor Anstrengung
  if (s >= 10) {
    const P = [1.26, 0.42, 0.35], guertel = reihe(13, i => { const a = i / 12 * VOLL; return [[COS(a) * 0.36, -0.25 - COS(a) * 0.09, SIN(a) * 0.36]]; });
    b.dreht(c => { c.matt(planetchen(0.43, 12), tau(guertel, 0.055, 18, 5)); schleife(c, [-0.33, -0.13, 0.24], [0, -0.5, 0.25], 0.42, GELB, ORANGE); }, P, (o, T) => { const [x, y, d] = ruck(T); o.position.set(P[0] + x, P[1] + y, P[2]); o.rotation.set(0, SIN(takt(T) * 0.9) * 0.15, d); });
    b.dreht(c => c.matt(tau([[-0.42, 0.72, -0.1], [-0.42, 0.4, 0], [-0.44, 0.12, 0.08], [-0.36, -0.14, 0.16]], 0.045, 9, 5)), P, (o, T) => { const [x, y] = ruck(T); o.position.set(P[0] + x * 0.7, P[1] + y * 0.7, P[2]); });
    for (let i = 0; i < 3; i++) b.dreht(c => c.matt(t(ball(0.11, 6, 4), 0xffffff)), [-1.2, 1, 0.6], (o, T) => { const u = runde(T, 2.2, i / 3); o.position.set(-1.16 - u * 0.42, 1.0 - SIN(u * 2) * 0.12, 0.62); o.scale.setScalar(huellt(u, 5) * (0.35 + u * 0.75)); });
  }
};
// Alle vier Sekunden ein Zug: erst strafft sich das Seil, dann rutscht der Planet nach und schwingt zurück. Gibt x, y und Neigung
const ruck = T => { const u = runde(T, 4, 0.2), g = u < 0.35 ? weich(0, 0.35, u) : 1 - weich(0.35, 1, u); return [-0.1 * g, 0.03 * g, 0.16 * g]; };
// 10 Das Luftschiff zieht den ganzen Planeten: ein dickes Seil liegt schräg um ihn herum, links ein Knoten mit großer Schleife, von dort gehen zwei Seile zur Kuh. Zwei große Kälber ziehen oben und unten mit.
// Rechts flattern vier Küken an einem Seil im Fahrtwind, dahinter bleiben Wölkchen und Fahrtstriche zurück
Luftschiff.ganz = { ab: 10, stelle: 'hinten',
  regung: (o, T, k) => { const [x, , d] = ruck(T); o.position.set(x * 1.6 * k, 0, 0); o.rotation.set(0, 0, d * 0.31 * k); },
  bau: b => {
    const K = V(-3.14, 0.55, 0.75), U = K.clone().normalize(), W = V(0, -COS(0.66), SIN(0.66)); W.addScaledVector(U, -W.dot(U)).normalize(); const am = a => U.clone().multiplyScalar(COS(a) * 3.32).addScaledVector(W, SIN(a) * 3.32).toArray();
    b.dreht(c => c.matt(tau(reihe(33, i => [am(i / 32 * VOLL)]), 0.23, 64, 6)), [0, 0, 0], (o, T) => { o.position.x = ruck(T)[0] * 0.5; });
    b.dreht(c => c.matt(tau([[-3.2, 0.62, 0.85], [-3.7, 0.62, 0.92], [-4.3, 0.62, 0.92], [-4.95, 0.6, 0.9]], 0.12, 12, 6), tau([[-3.2, 0.42, 0.85], [-3.7, 0.14, 0.98], [-4.4, -0.04, 1.02], [-5.1, 0.1, 1.0]], 0.12, 12, 6)), [0, 0, 0], (o, T) => { o.position.set(ruck(T)[0] * 0.5, SIN(takt(T) * 2.4) * 0.02, 0); });
    schleife(b, [-3.3, 0.55, 1.12], [0, -0.35, 0.12], 1.75);
    for (const [i, x, y, d, haut, fleck, f, gondel] of [[0, -5.0, 2.6, -0.26, 0xb8743f, 0xfff1d8, [TUERKIS, 0xffffff], GELB], [1, -4.95, -2.3, 0.26, 0xffffff, FLECK, [GELB, 0xff5fa8], TUERKIS]]) {
      const q = i ? -1 : 1, H = [x + 0.8 * COS(d), y + 0.8 * SIN(d), -1.3]; b.dreht(c => c.matt(tau([[-3.25, 0.5 + q * 0.2, 0.6], [misch(-3.25, H[0], 0.5), misch(0.5, H[1], 0.5) - 0.1, -0.35], H], 0.1, 12, 6)), [0, 0, 0], (o, T) => { o.position.x = ruck(T)[0] * 0.6; });
      b.dreht(c => c.dreht(k => kalb(k, haut, fleck, f, gondel), [0, 0, 0], (o, T) => { o.rotation.z = SIN(takt(T) * 2.1 + i * 2) * 0.05; o.scale.setScalar(1.85); }), [x, y, -1.3], (o, T) => { o.position.set(x + ruck(T)[0] * 1.6, y + SIN(takt(T) * 1.3 + i * 2) * 0.05, -1.3); o.rotation.z = d; });
    }
    // Der Schwanz aus Küken: jedes hält sich am Seil fest und flattert
    const wind = (u, T) => [2.7 + u * 3.7, 1.5 + u * 0.5 + SIN(takt(T) * 5 - u * 5) * 0.22 * u, -1.0 - u * 0.3];
    for (let i = 0; i < 6; i++) b.dreht(c => c.matt(t(ball(0.085, 6, 5), i % 2 ? ORANGE : GELB, [0, 0, 0], [0, 0, 0], [4.1, 1, 1])), [0, 0, 0], (o, T) => { const [x, y, w] = wind((i + 0.5) / 6, T), [x2, y2] = wind((i + 0.7) / 6, T); o.position.set(x, y, w); o.rotation.z = Math.atan2(y2 - y, x2 - x); });
    for (let i = 0; i < 4; i++) b.dreht(c => c.matt(bewege(wicht([0xffa9cf, KUEKEN, 0x9fe8c0, 0xa9c8ff][i]), [0, -0.56, 0], [0, 0, 0], 0.62)), [0, 0, 0], (o, T) => { const u = (i + 0.85) / 4, [x, y, w] = wind(u, T); o.position.set(x, y - 0.1, w + 0.3); o.rotation.z = -1.15 + SIN(takt(T) * 5 - u * 5 + 0.7) * 0.25; });
    for (let i = 0; i < 8; i++) b.dreht(c => c.matt(woelkchen(0.62, 4, 4)), [3, 0, -1.6], (o, T) => { const u = runde(T, 4, i / 8), y = [2.75, -1.3, 0.35, -2.5, 3.5, -0.5, 2.3, -1.9][i]; o.position.set(Math.sqrt(Math.max(0.5, 9.5 - y * y)) + u * 2.7, y + 0.2 + u * 0.15, -1.6); o.scale.setScalar(huellt(u, 4) * (0.55 + u * 0.7)); });
    for (const [i, a, r] of [[0, 0.62, 3.75], [1, 0.62, 4.1], [2, -0.5, 3.75], [3, -0.5, 4.1]]) b.dreht(c => c.licht(t(rohrform(reihe(6, k => { const w = a + (k / 5 - 0.5) * 0.34; return [[COS(w) * r, SIN(w) * r, 0]]; }), 0.05, 6, 4), 0xffffff)), [0, 0, -0.6], (o, T) => { const u = runde(T, 4, 0.2 - (i % 2) * 0.03), g = u < 0.6 ? SIN(u / 0.6 * PI) : 0; o.position.set(0.25 * u, 0, -0.6); o.scale.setScalar(g < 0.05 ? 0.001 : 1); });
  } };
Luftschiff.mitNamen = { ab: 6, bau: (b, wort, s) => { const F = bauch(s); b.dreht(a => a.dreht(c => c.licht(buchstaben(wort, { breit: F.breit * 0.93, hoch: F.hoch * 0.82 }).map(({ x: x0, teile }) => { const x = x0 + F.mitte, e = 0.05, d = Math.atan2(F.vor(x + e) - F.vor(x - e), 2 * e); return bewege(teile, [F.x + x, F.y, F.vor(x) + 0.07], [0, -d, 0]); })), [0, 0, 0], liegt(s)), [0, 0, 0], FLUG); } };

// ---------- Wolkenstadt ----------
const tuer = (x, w, f = 0x9a4a2a) => [t(kasten(0.25, 0.36, 0.05), f, [x, 0.18, w]), t(scheibe(0.125, 9), f, [x, 0.36, w + 0.025])], fenster = (x, y, w, b = 0.18, h = 0.22, d = 0) => [t(kasten(b + 0.07, h + 0.07, 0.04), 0xffffff, [x, y, w], [0, d, 0]), t(kasten(b, h, 0.05), FENSTER, [x + SIN(d) * 0.012, y, w + 0.012], [0, d, 0])];
// Häuser in vier Formen, rund 1 breit, Blick nach +z: 0 Giebelhaus, 1 runder Turm, 2 Kuppel, 3 schmal und hoch
const haeuschen = (art, wand, dach) => [
  () => [t(kasten(1, 0.8, 0.8), wand, [0, 0.4, 0]), t(feld([[-0.5, 0.8], [0.5, 0.8], [0, 1.3]]), wand, [0, 0, 0.4]), [-1, 1].map(q => t(kasten(0.92, 0.12, 1.0), dach, [q * 0.31, 1.06, 0], [0, 0, -q * PI / 4])), t(kasten(0.17, 0.44, 0.17), 0xc4573a, [0.32, 1.28, -0.15]), t(kasten(0.23, 0.07, 0.23), 0xfff1d8, [0.32, 1.5, -0.15]), tuer(0, 0.41), fenster(-0.32, 0.46, 0.4), fenster(0.32, 0.46, 0.4), t(scheibe(0.13, 9), 0xffffff, [0, 0.97, 0.41]), t(scheibe(0.095, 8), FENSTER, [0, 0.97, 0.422])],
  () => [t(offen(0.37, 0.42, 1.0, 9), wand, [0, 0.5, 0]), t(offen(0.47, 0.39, 0.12, 9), 0xfff1d8, [0, 1.0, 0]), t(tuete(0.56, 0.74, 9), dach, [0, 1.4, 0]), t(okta(0.09), GOLD, [0, 1.82, 0]), tuer(0, 0.4), fenster(0, 0.72, 0.375, 0.2, 0.2)],
  () => [t(offen(0.5, 0.52, 0.44, 10), wand, [0, 0.22, 0]), t(new THREE.SphereGeometry(0.55, 12, 4, 0, VOLL, 0, PI / 2), m => Math.floor((Math.atan2(m.z, m.x) + PI) / PI * 3) % 2 ? dach : 0xfff1d8, [0, 0.43, 0], [0, 0.26, 0], [1, 1.1, 1]), t(okta(0.1), GOLD, [0, 1.1, 0]), tuer(0, 0.5), [-1, 1].map(q => t(scheibe(0.1, 8), FENSTER, [q * 0.3, 0.3, 0.44], [0, q * 0.6, 0]))],
  () => [t(kasten(0.64, 1.2, 0.58), wand, [0, 0.6, 0]), t(tuete(0.6, 0.62, 4), dach, [0, 1.5, 0], [0, PI / 4, 0]), t(okta(0.08), GOLD, [0, 1.84, 0]), tuer(0, 0.3), [-1, 1].map(q => fenster(q * 0.16, 0.92, 0.29, 0.13, 0.2))],
][art]().flat(9);
const WAND = [[0x3fd0c4, ROT], [0x9fe4ff, 0x2f6be8], [0xffb0d4, LILA], [0xb4ee9a, 0xff8a2a], [0xffb37a, 0x14a89c], [0xd9c2ff, 0xff5fa8], [0xffd75e, 0x35b56a], [0xffc4dc, 0xf0483e], [0xa8f2ea, 0x2f6be8], [0xc9f0ff, 0xff9a1f]];
const haus14 = (art, f, ort, gross, dreh = 0) => bewege(haeuschen(art, ...WAND[f]), ort, [0, dreh, 0], gross);
const leiter = (a, b, f = ORANGE, w = 0.24, n = 8) => [...[-1, 1].map(q => stab([a[0] + q * w / 2, a[1], a[2]], [b[0] + q * w / 2, b[1], b[2]], 0.032, f, 4)), ...reihe(n, i => { const u = (i + 0.5) / n; return t(kasten(w, 0.045, 0.045), HELL, a.map((x, j) => misch(x, b[j], u))); })];
const kissen = (f, knopf = true) => [t(ball(0.23, 4, 4), f, [0, 0, 0], [0, PI / 4, 0], [1, 0.42, 1]), ...(knopf ? [t(okta(0.045), WEISS, [0, 0.09, 0])] : [])];
const blume = (x, w, h, r, f) => [stab([x, 0, w], [x + 0.02, h, w + 0.03], 0.028, 0x2f9a4a, 4), t(okta(0.09), 0x3fce6b, [x + 0.08, h * 0.45, w + 0.02], [0, 0, 0.6], [1.2, 0.5, 0.5]), t(feld(reihe(15, i => { const a = i / 15 * VOLL, q = i % 3 === 0 ? 0.52 : 1; return [[SIN(a) * r * q, COS(a) * r * q]]; })), f, [x + 0.02, h, w + 0.06], [-0.15, 0, 0]), t(okta(r * 0.4), GELB, [x + 0.02, h, w + 0.07], [0, 0, 0], [1, 1, 0.5])];
// Turm aus Wattebäuschen, oben ein spitzes Dach
const watteturm = (stock, f, f2, dach) => [...reihe(stock, j => { const r = 0.17 - j * 0.012, y = 0.2 + j * 0.34, z = r + (j % 2 ? 0.14 : 0.19); return [...kreis(4, r, (x, w, a, i) => [t(ball(0.215 - j * 0.008, 6, 3), i % 2 ? f : f2, [x, y, w], [0, a, 0], [1, 0.95, 1])], j % 2 ? PI / 4 : 0), t(kasten(0.15, 0.15, 0.06), FENSTER, [0, y, z]), t(scheibe(0.075, 8), FENSTER, [0, y + 0.075, z + 0.03])]; }), t(tuete(0.38, 0.52, 9), dach, [0, stock * 0.34 + 0.24, 0]), t(okta(0.08), GOLD, [0, stock * 0.34 + 0.52, 0])];
const BRIEF = [t(kasten(0.34, 0.23, 0.025), 0xffffff), t(feld([[-0.17, 0.115], [0, -0.025], [0.17, 0.115]]), 0xffd3e2, [0, 0, 0.016]), t(scheibe(0.045, 7), ROT, [0, -0.01, 0.024])];
// Rosa Pelikan mit Postmütze und gelbem Halsband, der offene Schnabel steckt voller Briefe. Nase nach +z
const FEDER = 0xff86b8, FEDER2 = 0xd9348c;
const PELIKAN = [t(ball(0.3, 9, 6), FEDER, [0, 0, -0.04], [0.15, 0, 0], [0.95, 0.88, 1.25]), t(tuete(0.13, 0.26, 5), FEDER2, [0, 0.06, -0.46], [-PI / 2 - 0.3, 0, 0], [1.3, 1, 0.5]), stab([0, 0.08, 0.16], [0, 0.36, 0.24], 0.14, FEDER, 7, 0.11), t(torus(0.135, 0.035, 9, 4), GELB, [0, 0.2, 0.2], [PI / 2 + 0.25, 0, 0]), t(ball(0.21, 9, 6), FEDER, [0, 0.42, 0.24]), ...augen(0.125, 0.45, 0.375, 0.11, 0.05, 8),
  t(tuete(0.14, 0.64, 6), ORANGE, [0, 0.42, 0.69], [PI / 2 - 0.24, 0, 0], [1, 1, 0.4]), t(ball(0.21, 9, 5), 0xffa531, [0, 0.13, 0.57], [0.14, 0, 0], [0.85, 0.72, 1.45]), ...[[-0.07, 0.31, 0.5, 0.35], [0.08, 0.33, 0.62, -0.3], [0, 0.31, 0.74, 0.1]].flatMap(([x, y, w, d]) => bewege(BRIEF, [x, y, w], [-0.25, 0.2, d], 0.85)),
  t(offen(0.25, 0.19, 0.14, 10), BLAU, [0, 0.665, 0.19], [-0.2, 0, 0]), t(scheibe(0.25, 10), BLAU, [0, 0.734, 0.176], [-PI / 2 - 0.2, 0, 0]), t(kasten(0.32, 0.04, 0.18), 0x1f49a8, [0, 0.625, 0.41], [0.0, 0, 0]), t(okta(0.075), GOLD, [0, 0.69, 0.42], [0, 0, 0], [1, 1, 0.5]), ...[-1, 1].map(q => t(kasten(0.12, 0.05, 0.2), ORANGE, [q * 0.11, -0.25, -0.12], [0.5, 0, 0]))];
const SCHWINGE = q => [t(feld([[0, -0.14], [0.34, -0.12], [0.62, -0.02], [0.74, 0.2], [0.42, 0.28], [0, 0.2]].map(([x, y]) => [q * x, y])), FEDER), t(feld([[0.62, -0.02], [0.92, 0.06], [0.86, 0.16], [1.04, 0.22], [0.94, 0.3], [1.06, 0.42], [0.74, 0.2]].map(([x, y]) => [q * x, y])), FEDER2), t(feld([[0.02, -0.06], [0.4, -0.04], [0.55, 0.06], [0.02, 0.05]].map(([x, y]) => [q * x, y])), 0xffd0e4, [0, 0, 0.015])];
const pelikan = (b, ort, lauf, gross = 1) => b.dreht(c => { c.matt(bewege(PELIKAN, [0, 0, 0], [0, 0, 0], gross)); for (const q of [-1, 1]) c.dreht(d => d.matt(bewege(SCHWINGE(q), [0, 0, 0], [0, 0, 0], gross)), [q * 0.2 * gross, 0.1 * gross, 0.02], (o, T) => { o.rotation.z = q * (0.28 + SIN(takt(T) * 6.5) * 0.55); }); }, ort, lauf);
// Von Haltepunkt zu Haltepunkt im Kreis: am Punkt schwebt er kurz und schaut zur Kamera, unterwegs schaut er in Flugrichtung
const zustellung = (P, je, ab = 0, bogen = 0.25) => (o, T) => { const u = runde(T, je * P.length, ab) * P.length, i = Math.floor(u) % P.length, g = weich(0.3, 1, u % 1), A = P[i], B = P[(i + 1) % P.length], k = SIN(g * PI); o.position.set(misch(A[0], B[0], g), misch(A[1], B[1], g) + k * bogen + SIN(takt(T) * 6.5) * 0.025, misch(A[2], B[2], g)); o.rotation.set(0.1 * k, Math.sign(B[0] - A[0]) * 1.0 * Math.sqrt(k) + 0.25 * SIN(takt(T) * 1.3) * (1 - k), -Math.sign(B[0] - A[0]) * 0.12 * k); };
// Goldenes Stadttor, 1,6 breit: zwei Türme, Bogen mit Herz, die Flügel öffnen sich in den Garten. auf(T): 0 zu, 1 offen
const stadttor = (b, ort, auf, gross = 1) => {
  b.dreht(c => {
    c.glanz([-1, 1].map(q => [t(offen(0.19, 0.22, 1.05, 9), GOLD, [q * 0.62, 0.52, 0]), t(offen(0.27, 0.2, 0.12, 9), HELL, [q * 0.62, 1.06, 0]), t(tuete(0.3, 0.46, 9), GOLD2, [q * 0.62, 1.34, 0]), t(ball(0.07, 6, 3), HELL, [q * 0.62, 1.6, 0])]), t(torus(0.45, 0.1, 12, 5, PI), HELL, [0, 0.58, 0.02]), t(kasten(1.0, 0.16, 0.24), GOLD, [0, 1.12, 0]), [-1, 0, 1].map(q => t(kasten(0.17, 0.14, 0.24), GOLD, [q * 0.29, 1.26, 0])));
    c.matt([-1, 1].map(q => [t(kasten(0.13, 0.2, 0.04), FENSTER, [q * 0.62, 0.74, 0.2]), t(feld([[0, 0], [0, 0.24], [0.26, 0.13]]), q > 0 ? ROSA : TUERKIS, [q * 0.62, 1.62, 0.01])])); c.licht(bewege(HERZ, [0, 1.1, 0.14], [0, 0, 0], 0.2));
    for (const q of [-1, 1]) c.dreht(d => d.glanz(t(kasten(0.42, 0.62, 0.05), GOLD2, [-q * 0.21, 0.31, 0]), t(new THREE.CircleGeometry(0.42, 6, q > 0 ? PI / 2 : 0, PI / 2), GOLD2, [0, 0.62, 0.0]), reihe(3, i => t(kasten(0.04, 0.72 - i * 0.02, 0.07), HELL, [-q * (0.08 + i * 0.13), 0.38 + i * 0.03, 0]))), [q * 0.42, 0, 0], (o, T) => { o.rotation.y = -q * auf(T) * 1.25; });
  }, ort, o => { o.scale.setScalar(gross); });
};
const HERZ = (() => { const s = new THREE.Shape(); for (let i = 0; i < 16; i++) { const a = i / 16 * VOLL, x = 16 * SIN(a) ** 3, y = 13 * COS(a) - 5 * COS(2 * a) - 2 * COS(3 * a) - COS(4 * a); s[i ? 'lineTo' : 'moveTo'](x / 17, y / 17); } return [t(new THREE.ExtrudeGeometry(s, { depth: 0.4, bevelEnabled: false }).translate(0, 0, -0.2), 0xff4a78)]; })();
// Hüpft auf einer Reihe von Punkten hin und her, bleibt auf jedem kurz sitzen
const huepftAuf = (P, dauer, ab, hoch = 0.2) => (o, T) => { const u = runde(T, dauer, ab), q = (1 - Math.abs(1 - 2 * u)) * (P.length - 1) * 0.9999, i = Math.floor(q), g = weich(0.3, 1, q - i), A = P[i], B = P[i + 1]; o.position.set(misch(A[0], B[0], g), misch(A[1], B[1], g) + SIN(g * PI) * hoch + 0.06, misch(A[2], B[2], g)); o.rotation.z = SIN(g * PI) * 0.18; };
export const Wolkenstadt = (b, s) => {
  const viele = s >= 8;
  // Alles schwebt gemeinsam auf und ab, die kleinen Wolken dazu noch jede für sich
  b.dreht(c => {
    c.matt(viele ? boden(0.92, 0.86, 8) : boden(s < 3 ? 1.15 : 1.08, s < 3 ? 0.95 : 0.98));
    const schwebt = (x, y, w, i, bau) => c.dreht(bau, [x, y, w], (o, T) => { o.position.y = y + SIN(takt(T) * 1.5 + i * 1.9) * 0.05; o.rotation.z = SIN(takt(T) * 1.1 + i * 2.3) * 0.03; });
    // 1 Großes Haus mit rauchendem Schornstein, davor winkt ein Küken. 2 rückt es zur Seite
    const [hx, hw, hg] = s < 2 ? [-0.12, -0.1, 1.2] : s < 3 ? [-0.42, -0.1, 1.1] : s < 6 ? [0, -0.16, 0.92] : viele ? [0, -0.12, 0.74] : [0, -0.1, 0.84]; c.matt(haus14(0, 0, [hx, 0, hw], hg)); if (!viele) qualm(c, hx + 0.32 * hg, 1.58 * hg, hw - 0.15 * hg, 3, wolke(0.13), { hoch: 0.5, dauer: 3 });
    if (s < 4) c.dreht(d => { d.matt(bewege(wicht(KUEKEN), [0, 0, 0], [0, 0, 0], 0.4)); }, [s < 2 ? 0.84 : s < 3 ? 0.2 : -0.2, 0, 0.56], (o, T) => { o.rotation.z = SIN(takt(T) * 3) * 0.1; o.position.y = huepf(T, 3) * 0.05; });
    // 2 Leiter zu einer zweiten Wolke, darüber hängt ein Stern. 3 Auf jeder Wolke steht ein Haus
    const klettert = (A, B, f, ab) => c.dreht(d => d.matt(bewege(wicht(f), [0, 0, 0], [0, 0, 0], 0.27)), A, (o, T) => { const u = 0.5 - 0.5 * COS(takt(T) * 0.8 + ab); o.position.set(misch(A[0], B[0], u), misch(A[1], B[1], u) + 0.02, misch(A[2], B[2], u) + 0.13); o.rotation.z = SIN(takt(T) * 7) * 0.1 * SIN(u * PI); });
    if (s === 2) { const A = [0.82, 0, 0.5], B = [0.86, 1.42, 0.3]; c.matt(leiter(A, B, ORANGE, 0.26, 9)); schwebt(0.88, 1.42, 0, 1, d => d.matt(woelkchen(0.52))); klettert(A, B, 0xffa9cf, 1.6); }
    if (s >= 2 && !viele) c.dreht(d => d.licht(stern(0.24, 0xffe14d, 0.1)), [s < 3 ? 0.9 : 0, 1.96, 0], (o, T) => { o.rotation.z = SIN(takt(T) * 1.3) * 0.25; o.position.y = 1.96 + SIN(takt(T) * 1.7) * 0.04; });
    if (s >= 3 && !viele) { const [lx, ly, rx, ry, g] = s < 6 ? [-0.96, 0.92, 0.96, 1.08, 0.6] : [-1.07, 0.52, 1.07, 0.66, 0.54]; schwebt(lx, ly, 0.02, 1, d => d.matt(woelkchen(s < 6 ? 0.5 : 0.42), haus14(1, 1, [0, 0, 0], g))); schwebt(rx, ry, 0.02, 2, d => d.matt(woelkchen(s < 6 ? 0.5 : 0.42), haus14(3, 2, [0, 0, 0], g))); }
    if (s === 3 || s === 4) { c.matt(leiter([-0.76, 0, 0.36], [-0.88, 0.92, 0.26], ORANGE, 0.22, 6), leiter([0.76, 0, 0.36], [0.88, 1.08, 0.26], ORANGE, 0.22, 7)); klettert([0.76, 0, 0.36], [0.88, 1.08, 0.26], 0xffa9cf, 1.6); }
    // 4 Vorgarten: Wiese mit Zaun, Weg und riesigen Blumen, ein Küken gießt
    if (s >= 4) {
      const g = viele ? 0.84 : 1, Z = viele ? 0.3 : 0.36, am = (a, r) => [COS(a) * 0.8 * r * g, 0, Z + SIN(a) * 0.52 * r * g]; c.matt(t(scheibe(1, 20), 0x5fd35c, [0, 0.02, Z], [-PI / 2, 0, 0], [0.86 * g, 0.58 * g, 1]), [[0, 0.24], [0.04, 0.38], [-0.02, 0.52]].map(([x, w]) => t(scheibe(0.1, 7), 0xfff1d8, [x, 0.035, (Z + w) * 1.0], [-PI / 2, 0, 0])));
      const PF = reihe(11, i => [0.12 + i * 0.29]).filter(a => Math.abs(a - PI / 2) > 0.2); c.matt(PF.map(a => { const [x, , w] = am(a, 1); return [t(kasten(0.075, 0.26, 0.035), 0xff5fa8, [x, 0.13, w]), t(tuete(0.055, 0.08, 4), 0xff5fa8, [x, 0.3, w], [0, PI / 4, 0])]; }), [[0.12, 1.32], [1.82, 3.02]].map(([a, e]) => [0.1, 0.2].map(y => t(rohrform(reihe(5, i => { const p = am(misch(a, e, i / 4), 0.985); return [[p[0], y, p[2]]]; }), 0.018, 4, 3), 0xffc4de))));
      c.matt([[-0.58, 0.28, 0.56, 0.2, 0xffd23f], [-0.33, 0.52, 0.4, 0.17, 0xffffff], [0.35, 0.5, 0.42, 0.18, 0xb06cff], [0.6, 0.26, 0.6, 0.2, 0xff7a4a]].map(([x, w, h, r, f]) => blume(x * g, Z + (w - 0.22) * g, h, r, f)));
    }
    // 5 Eine Straße aus Kissen führt statt der Leitern in weitem Bogen vorne herum von Haus zu Haus, Küken hüpfen darauf
    if (s >= 5) {
      const H = s < 6 ? [0.98, 1.1] : viele ? [0.98, 1.0] : [0.62, 0.74], n = 13, P = Array.from({ length: n }, (_, i) => { const a = PI * (1.04 + i / (n - 1) * 0.92), q = SIN(a) + 1; return [COS(a) * 1.3, -0.06 + q ** 1.5 * H[i < n / 2 ? 0 : 1], 0.36 - SIN(a) * 0.86]; });
      P.forEach((p, i) => c.dreht(d => d.matt(kissen(BUNT5[i % 5], !viele)), p, (o, T) => { o.position.y = p[1] + SIN(takt(T) * 2 - i * 0.9) * 0.025; o.rotation.set(0.25, 0, -COS(PI * (1.04 + i / (n - 1) * 0.92)) * -0.5 + SIN(takt(T) * 2 - i) * 0.06); }));
      for (const k of [0, 1]) c.dreht(d => d.matt(bewege(wicht(k ? 0xffa9cf : KUEKEN), [0, 0, 0], [0, 0, 0], 0.26)), P[0], huepftAuf(k ? P.slice(6) : P.slice(0, 7), 11, 0.32 + k * 0.4));
    }
    // 6 Zwei Türme aus Watte
    if (s >= 6 && !viele) c.matt(bewege(watteturm(5, 0xff9ccb, 0xffe0ee, 0x8c4ae0), [-0.58, 0, -0.5], [0, 0, 0], 0.96), bewege(watteturm(4, 0x8ff0d0, 0xeafff6, 0xffcf3a), [0.6, 0, -0.5], [0, 0, 0], 1));
    // 8 Zehn Wolken, jede mit eigenem Haus, zwei mit Watteturm. 10 sie stehen im Kranz um einen kleinen Planeten
    if (viele) {
      const planet = s >= 10, wo = planet ? [[-1.13, 0.1, 0.32], [1.13, 0.14, 0.32], [-1.24, 0.76, 0.1], [1.24, 0.8, 0.1], [-1.04, 1.4, -0.1], [1.04, 1.44, -0.1], [-0.6, 1.92, -0.25], [0, 2.1, -0.4], [0.6, 1.94, -0.25]] : [[-1.13, 0.1, 0.32], [1.13, 0.14, 0.32], [-1.2, 0.84, 0.05], [1.2, 0.88, 0.05], [-0.47, 1.1, -0.4], [0.47, 1.06, -0.4], [-0.86, 1.62, -0.1], [0, 1.78, -0.3], [0.86, 1.64, -0.1]], g = planet ? 0.82 : 1;
      [[2, 3], [0, 4], [1, 1], [3, 2], [-1], [-2], [0, 7], [0, 5], [2, 9]].forEach(([art, f], i) => schwebt(...wo[i], i, d => d.matt(woelkchen(0.47 * g, 4, 3), art < 0 ? bewege(watteturm(2, ...(art < -1 ? [0x8ff0d0, 0xeafff6, 0xffcf3a] : [0xff9ccb, 0xffe0ee, 0x8c4ae0])), [0, 0, 0], [0, 0, 0], 0.6 * g) : haus14(art, f, [0, 0, 0], 0.42 * g))));
      if (planet) c.dreht(d => d.matt(planetchen(0.48, 12)), [0, 1.62, -0.2], (o, T) => { o.position.y = 1.62 + SIN(takt(T) * 1.5) * 0.04; o.rotation.z = SIN(takt(T) * 1.3) * 0.12; });
    }
    // 9 Goldenes Stadttor
    if (s >= 9) stadttor(c, [0, 0, 0.72], T => s >= 10 ? 0.75 + 0.25 * SIN(takt(T) * 1.2) : 0.5 - 0.5 * COS(takt(T) * 0.9 + 1.6), s >= 10 ? 0.8 : 1);
  }, [0, 0, 0], (o, T) => { o.position.y = SIN(takt(T) * 1.1) * 0.04; o.scale.setScalar(viele ? 0.93 : 1); });
  // 7 Der Briefträger fliegt von Haus zu Haus, unter ihm segeln Briefe herab
  if (s >= 7) {
    pelikan(b, [0, 1.3, 0.95], zustellung(viele ? [[-0.62, 0.9, 0.9], [0.62, 1.04, 0.9], [0.64, 1.6, 0.56], [-0.62, 1.54, 0.56]] : [[-0.62, 0.95, 0.95], [0.64, 1.1, 0.95], [0.02, 1.62, 0.8]], 2.6, 0.12), viele ? 0.66 : 0.7);
    for (let i = 0; i < 3; i++) b.dreht(c => c.matt(BRIEF), [0, 1, 0.9], (o, T) => { const u = runde(T, 4.2, i / 3), x = [-0.85, 0.05, 0.9][i]; o.position.set(x + SIN(u * 9) * 0.13, 1.55 - u * 1.1, 1.0); o.rotation.set(-0.2, 0.2 * SIN(u * 7), COS(u * 9) * 0.35); o.scale.setScalar(huellt(u, 7) * 0.85); });
  }
};
// 10 Die Stadt zieht sich um den ganzen Planeten: Häuser auf Wolken, dazwischen die Straße aus Kissen, vorne tief unter dem Ring. Der Briefträger klappert sie ab
Wolkenstadt.ganz = { ab: 10, stelle: 'rundum', bau: b => {
  const Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.5, 0, -0.3)), am = (grad, r = 5.5, hoch = 0) => V(COS(grad * PI / 180) * r, hoch, SIN(grad * PI / 180) * r).applyQuaternion(Q).add(V(0, -0.75, 0));
  // Vorne in der Mitte das Stadttor. Links und rechts davon bleibt eine Lücke für die Bauten darunter, ganz links führt die Straße zur Wolkenstadt selbst
  const ORTE = [[25, 0, 4, 1], [72, 3, 2, 0.92], [90, 9, 0, 1.12], [108, 1, 1, 0.95], [208, 0, 7, 0.95], [238, -1, 0, 0.95], [270, 1, 5, 1], [300, -2, 0, 0.9], [331, 2, 9, 0.95]], schwingt = (i, y, T) => y + SIN(takt(T) * 1.3 + i * 1.9) * 0.1;
  ORTE.forEach(([grad, art, f, g], i) => { const p = am(grad); b.dreht(c => { c.matt(woelkchen((art === 9 ? 1.05 : 0.78) * g, 5, 4), art === 9 ? [] : art < 0 ? bewege(watteturm(3, ...(art < -1 ? [0x8ff0d0, 0xeafff6, 0xffcf3a] : [0xff9ccb, 0xffe0ee, 0x8c4ae0])), [0, 0, 0], [0, 0, 0], g * 0.9) : haus14(art, f, [0, 0, 0], g * 0.9)); if (art === 9) stadttor(c, [0, 0, 0.1], T => 0.6 + 0.4 * SIN(takt(T) * 1.2)); }, p.toArray(), (o, T) => { o.position.y = schwingt(i, p.y, T); o.rotation.z = SIN(takt(T) + i * 2.3) * 0.04; }); });
  // Straße aus Kissen von Wolke zu Wolke
  for (const g of [0, 1]) b.dreht(c => c.matt(reihe(ORTE.length, i => { const A = ORTE[i][0], E = i + 1 < ORTE.length ? ORTE[i + 1][0] : A, n = Math.max(0, Math.round((E - A) / 7.5) - 1); return reihe(n, k => { const u = (k + 1) / (n + 1), a = misch(A, E, u), p = am(a, 5.5, -0.12 - SIN(u * PI) * 0.12); return (k + i) % 2 === g && (a < 152 || a > 190) ? bewege(kissen(BUNT5[(k + i * 2) % 5]), p.toArray(), [0.3, -a * PI / 180, 0], 1.35) : []; }); })), [0, 0, 0], (o, T) => { o.position.y = SIN(takt(T) * 1.6 + g * PI) * 0.06; });
  const halt = i => { const p = am(ORTE[i][0], 5.7); return [p.x, p.y + 1.75, p.z + 0.5]; }; pelikan(b, halt(0), zustellung([halt(0), halt(1), halt(2), halt(3), halt(2), halt(1)], 2.5, 0.867, 0.4), 1.25);
}, };
