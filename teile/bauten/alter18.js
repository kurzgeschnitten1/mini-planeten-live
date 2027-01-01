// Zeitalter 18, Sonnensystem: Eigene Sonne, Feuermond, Gasriese, Planetenkarussell. Sonne und Gasriese stehen weit hinten am Himmel, der Feuermond links außen,
// das Karussell in der Reihe unter dem Planeten (aussen.js). Bei den drei Kugeln ist 0/0/0 die Mitte, beim Karussell die Mitte der Bühne. Vorne ist +z
import { THREE, V, PI, t, Kugel, Rohr, Dreiecke, auf, bewege } from '../bausteine.js';
import { kasten } from '../grundlagen.js';
import { richtung } from '../bausatz.js';
import { klemm, misch, weich } from '../huhn.js';
import { wicht, KUEKEN, aufKopf } from '../figuren.js';
import { feld, los, note, steigt } from '../zutaten.js';
import { FUNKEL, stern, funkelt } from '../welten/helfer.js';
import { ROT, GELB, WEISS, ORANGE, TUERKIS, ROSA, AUGE, BUNT5, versetzt, kreis, reihe, offen, tuete, ball, scheibe, rohrform, stab, augen, runde, VOLL, LIEGT, torus, okta, takt, huepf, qualm, puff, halbrund, korona, lichtfinger, tint } from './hilfe.js';

const SIN = Math.sin, COS = Math.cos;
const GOLD = 0xffbf2e, GOLD2 = 0xd9861c, DSTAHL = 0x4a5384, NACHT = 0x2b2360, GLUT = [0xfff6b8, 0xffe14d, 0xffbe2b, 0xff9322, 0xf5612a];

// ---------- Eigene Sonne ----------
const sonnenball = r => t(Kugel(r, 5), m => GLUT[klemm(Math.floor(2.5 + 1.6 * SIN(m.x / r * 5 + m.y / r * 3) + 1.4 * SIN(m.z / r * 6 - m.y / r * 4.3)), 0, 4)]);
// Flammenlocke als flaches Band: beginnt bei [x, y] in Richtung a, Länge l, Breite b. dreh: wie lockig, zieht: wie stark sie nach unten hängt. f: Farbe oder fn(u) von der Wurzel (0) bis zur Spitze (1)
const locke = ([x, y], a, l, b, f, { dreh = 0, zieht = 0, z = 0, n = 7, ab = 0 } = {}) => {
  const P = [], e = l / n; let w = a, i = -1; for (let k = 0; k <= n; k++) { const u = k / n, h = b / 2 * (1 - u) ** 0.8 * (0.7 + 0.55 * SIN(Math.min(1, u * 2.4) * PI)); P.push([[x - SIN(w) * h, y + COS(w) * h, z], [x + SIN(w) * h, y - COS(w) * h, z]]); w += dreh * COS(u * 7 + ab) * 6 / n - zieht * COS(w) / n; x += COS(w) * e; y += SIN(w) * e; }
  return t(Dreiecke(P.slice(1).flatMap(([c, d], k) => { const [p, q] = P[k]; return [[p, q, d], [p, d, c]]; })), typeof f === 'function' ? () => { i++; return f(Math.floor(i / 2) / n); } : f);
};
const verlauf = (a, b) => u => tint(a, b, u), strahlen = (r, n, l, b, f, o = {}) => reihe(n, i => { const a = i / n * VOLL; return locke([COS(a) * r, SIN(a) * r], a, l * (i % 2 ? 1 : 0.7), b, f, o); });
// Flammenbogen am Rand der Sonne: steigt auf und fällt zurück. w: Winkel am Rand, g: Größe
const bogen = (c, r, w, g, i) => c.dreht(d => { d.licht(t(torus(g, g * 0.07, 16, 5, PI), m => m.y > g * 0.75 ? GLUT[1] : GLUT[3])); d.schein(t(torus(g, g * 0.2, 16, 5, PI), 0x8a2a08), t(torus(g * 0.8, g * 0.05, 14, 4, PI), 0xa84a10)); }, [COS(w) * r * 0.96, SIN(w) * r * 0.96, 0], (o, T) => { o.rotation.set(0, 0.5 * SIN(takt(T) * 0.4 + i), w - PI / 2); o.scale.set(1 + 0.05 * SIN(takt(T) * 1.3 + i), 1 + 0.18 * SIN(takt(T) * 0.9 + i * 2), 1); });
// Feuerzungen für den Stoff schein: an der Wurzel hell, an der Spitze erloschen
const zungen = (r, n, l, b, f, o = {}) => reihe(n, i => { const a = (o.von ?? 0) + (i + (o.halb ?? 0)) / n * (o.weit ?? VOLL); return locke([COS(a) * r, SIN(a) * r], a, l * (0.55 + 0.75 * los(i * 3 + n)), b, u => tint(f, 0x000000, Math.min(1, u * 1.15)), { ...o, dreh: (o.dreh ?? 0.16) * (i % 2 ? 1 : -1), ab: i }); });
export const EigeneSonne = (b, s) => {
  const r = [0.5, 0.85, 0.95, 1.12, 1.12, 1.12, 1.12, 1.75, 1.75, 2.35][s - 1];
  b.dreht(c => {
    // Der Ball kocht und dreht sich, ab 4 trägt er dunkle Flecken
    c.dreht(d => { d.plasma(sonnenball(r)); if (s >= 4) d.licht([[6, 24, 0.1], [17, 20, 0.055], [13, 30, 0.04], [-36, -20, 0.08], [-27, -23, 0.045], [96, 22, 0.1], [108, 26, 0.05], [150, -16, 0.1], [162, -20, 0.06], [-96, 14, 0.09], [-86, 18, 0.045], [-140, -26, 0.07]].map(([l, h, g]) => auf([t(scheibe(g * 1.45, 12), 0xb0380c, [0, 0.004, 0], [-PI / 2, 0, 0], [1.25, 1, 1]), t(scheibe(g, 11), 0x35100a, [0, 0.012, 0], [-PI / 2, 0, 0], [1.2, 1, 1])], richtung([l, h]), r * 1.001, r, l))); }, [0, 0, 0], (o, T) => { o.rotation.set(0.12, takt(T) * 0.22, 0); });
    // Hof: wird mit jeder Stufe weiter
    c.schein(korona(r * 0.97, r * (1.45 + Math.min(s, 8) * 0.06), 0xffa64a, 2.2)); c.dreht(d => d.schein(korona(r * 0.97, r * (1.2 + Math.min(s, 8) * 0.03), 0xffe0a0, 1.6)), [0, 0, 0.02], (o, T) => { o.scale.setScalar(1 + 0.03 * SIN(takt(T) * 2.1)); });
    // 1 Glühender Punkt mit Funken, 2 wie ein Ball
    if (s < 3) c.dreht(d => d.licht(kreis(s < 2 ? 8 : 12, r * 1.45, (x, y, a, i) => [t(okta(0.05 + (i % 3) * 0.02), GLUT[i % 3], [x * (1 + 0.16 * (i % 2)), y * (1 + 0.16 * (i % 2)), 0])])), [0, 0, 0], (o, T) => { o.rotation.z = takt(T) * 0.4; o.scale.setScalar(1 + 0.08 * SIN(takt(T) * 3)); });
    // 3 Strahlen aus Feuer, 6 lang wie Haare im Wind
    const lang = s >= 6 ? 1.35 : 0.75; if (s >= 3) { c.dreht(d => d.schein(zungen(r * 0.95, s >= 6 ? 22 : 16, r * lang, r * 0.34, 0xff7a22, { z: -0.1, dreh: s >= 6 ? 0.3 : 0.14 })), [0, 0, 0], (o, T) => { o.rotation.z = -takt(T) * 0.09; }); c.dreht(d => d.schein(zungen(r * 0.95, s >= 6 ? 18 : 13, r * lang * 0.72, r * 0.26, 0xffc862, { z: 0.02, halb: 0.5, dreh: s >= 6 ? 0.26 : 0.1 })), [0, 0, 0], (o, T) => { o.rotation.z = takt(T) * 0.12; o.scale.setScalar(1 + 0.03 * SIN(takt(T) * 2.3)); }); }
    // 5 Ein großer Feuerbogen, daneben zwei kleine
    if (s >= 5) [[0.42, 0.62], [2.5, 0.3], [-1.1, 0.26]].forEach(([w, g], i) => bogen(c, r, w, g * r, i));
    // 7 Funken fliegen zum Planeten
    if (s >= 7) for (let i = 0; i < 14; i++) c.dreht(d => d.licht(i % 3 ? t(okta(0.09), GLUT[i % 4]) : t(FUNKEL, 0xfff3c0, [0, 0, 0], [0, 0, 0], [0.26, 0.26, 0.26])), [0, 0, 0], (o, T) => { const u = runde(T, 3, i / 14 * 0.62), w = -0.35 + (los(i) - 0.5) * 0.9; o.position.set(0.1 + u * 3.6 * COS(w) + r * 0.5, -0.36 * r + u * 3.6 * SIN(w) - u * u * 0.4, r * 0.8 + u * 2.4); o.rotation.z = u * 7 + i; o.scale.setScalar(Math.max(0.001, Math.min(1, u * 9) * (1 - u) * 1.7)); });
    // 9 Krone aus Feuer: hohe Flammen stehen oben auf dem Rand
    if (s >= 9) for (let i = 0; i < 9; i++) { const w = PI / 2 + (i - 4) * 0.27, h = r * (i % 2 ? 0.6 : 0.95) * (1 - Math.abs(i - 4) * 0.07); c.dreht(d => { d.schein(locke([0, 0], PI / 2, h, 0.42 * r, u => tint(0xff6a1a, 0x200400, u), { dreh: i % 2 ? 0.12 : -0.12 })); d.licht(locke([0, 0], PI / 2, h * 0.66, 0.2 * r, verlauf(GLUT[0], GLUT[3]), { dreh: i % 2 ? 0.1 : -0.1, z: 0.03 })); }, [COS(w) * r * 0.97, SIN(w) * r * 0.97, 0.1], (o, T) => { o.scale.y = 1 + 0.16 * SIN(takt(T) * 5 + i * 1.9); o.rotation.z = w - PI / 2 + 0.06 * SIN(takt(T) * 3.4 + i); }); }
  }, [s < 8 ? 0 : s < 10 ? 0.5 : -0.2, 0, 0], (o, T) => { o.position.y = 0.07 * SIN(takt(T) * 0.9); });
};
// 10 Ihre Strahlen füllen den ganzen Himmel
EigeneSonne.ganz = { ab: 10, stelle: 'hinten', bau: b => {
  const M = [-6.8, 4.4], W = [9.6, 9.6, -8.1], weit = a => Math.min(COS(a) > 0 ? (W[0] - M[0]) / COS(a) : (-W[0] - M[0]) / COS(a), SIN(a) > 0 ? (W[1] - M[1]) / SIN(a) : (W[2] - M[1]) / SIN(a)), n = 18;
  // Lichtbahnen: am Rand der Sonne hell, zum Bildrand hin verlöschen sie
  b.dreht(c => c.schein(reihe(n, i => { const a = i / n * VOLL + 0.11, L = weit(a) * (i % 2 ? 0.96 : 0.78), br = 0.5 + 0.9 * los(i + 5); return bewege([lichtfinger(L, 0.25 * br, 0.17 * L * br, i % 2 ? 0xa8702c : 0x8a4418, 6)], [M[0], M[1], -11 - i * 0.015], [0, 0, a]); })), [M[0], M[1], 0], (o, T) => { const w = 0.02 * SIN(takt(T) * 0.8); o.rotation.z = w; o.position.set(M[0] - M[0] * COS(w) + M[1] * SIN(w), M[1] - M[0] * SIN(w) - M[1] * COS(w), 0); });
  b.dreht(c => c.schein(korona(0.01, 3.6, 0xff9a3c, 1.4)), [M[0], M[1], -10.8], (o, T) => { o.scale.setScalar(1 + 0.05 * SIN(takt(T) * 2)); });
  funkelt((f, l) => b.dreht(f, [0, 0, 0], l), [[1.6, 6.6, -9, 0.7], [5.4, 4.8, -9, 0.8], [6.6, 0.6, -9, 0.6], [-6.4, -1.6, -9, 0.7], [-3.8, -5, -9, 0.6], [3.4, -5.4, -9, 0.7]], 0xfff6c8, 0.35);
} };

// ---------- Feuermond ----------
const M = 0.985, aufMond = (teile, l, h, gross = 1, dreh = 0, hoch = 0) => auf(teile.flat(9).filter(Boolean), richtung([l, h]), M + hoch, gross, dreh), ortAm = (l, h, r = 1) => richtung([l, h]).multiplyScalar(r).toArray();
const BASALT = 0x4d3b63, LAVA = 0xff7a1f, LAVA2 = 0xffd23a;
const vulkan = (h, r) => [t(offen(r * 0.42, r, h, 9), m => m.y > h * 0.66 ? 0x7a4a5a : 0x3a2c50, [0, h / 2, 0]), t(torus(r * 0.42, 0.045, 9, 4), 0x8a5a60, [0, h, 0], LIEGT)], schlund = (h, r) => [t(scheibe(r * 0.4, 9), LAVA2, [0, h - 0.02, 0], [-PI / 2, 0, 0]), [0.4, 2.1, 3.9, 5.2].map((a, i) => stab([COS(a) * r * 0.45, h, SIN(a) * r * 0.45], [COS(a) * r * 0.8, h * (0.45 - (i % 2) * 0.2), SIN(a) * r * 0.8], 0.035, LAVA, 4, 0.05))];
// Band auf der Mondkugel entlang [Länge, Breite]
const fluss = (P, breit, f, r, n = 18) => { const k = new THREE.CatmullRomCurve3(P.map(q => V(...ortAm(...q, r)))), ecke = (i, q) => { const p = k.getPoint(i / n).setLength(r), d = k.getTangent(i / n), u = V(0, 0, 0).crossVectors(p, d).normalize(); return p.addScaledVector(u, q * breit * (0.7 + 0.3 * SIN(i * 1.3) + 0.35 * i / n) / 2).setLength(r).toArray(); }; return t(Dreiecke(reihe(n, i => [[ecke(i, 1), ecke(i, -1), ecke(i + 1, -1)], [ecke(i, 1), ecke(i + 1, -1), ecke(i + 1, 1)]])), f); };
const feuervogel = c => {
  c.matt(t(ball(0.19, 9, 6), 0xff8a1f, [0, 0, 0], [0, 0, 0.25], [1.4, 0.9, 0.9]), stab([0.16, 0.08, 0], [0.3, 0.26, 0], 0.1, 0xff9a2a, 6, 0.08), t(ball(0.12, 8, 6), 0xffb02e, [0.33, 0.32, 0]), t(tuete(0.05, 0.17, 5), 0xfff0b0, [0.49, 0.3, 0], [0, 0, -PI / 2 - 0.2]), [-1, 1].map(q => [t(scheibe(0.052, 7), 0xffffff, [0.36, 0.36, q * 0.105], [0, q > 0 ? 0.25 : PI - 0.25, 0]), t(scheibe(0.028, 6), AUGE, [0.375, 0.36, q * 0.115], [0, q > 0 ? 0.25 : PI - 0.25, 0])]));
  c.licht([0, 1, 2].map(i => locke([0.28 - i * 0.04, 0.4], 2.0 + i * 0.35, 0.26, 0.1, verlauf(GLUT[4], GLUT[1]), { z: (i - 1) * 0.03, n: 4 })));
  c.dreht(d => d.licht([-1, 0, 1].map(i => locke([0, 0], PI + i * 0.24, 1.05 - Math.abs(i) * 0.2, 0.24, verlauf(GLUT[1], GLUT[4]), { dreh: 0.14, z: i * 0.05, ab: i * 2 }))), [-0.2, -0.02, 0], (o, T) => { o.rotation.z = 0.16 * SIN(takt(T) * 3); });
  for (const q of [-1, 1]) c.dreht(d => d.licht([0, 1, 2, 3].map(i => { const g = locke([0.1 - i * 0.09, 0], PI / 2 + 0.16 * i, 0.72 - i * 0.1, 0.2, verlauf(GLUT[4], GLUT[1]), { n: 4, z: i * 0.012 }); return g; })), [0, 0.08, q * 0.12], (o, T) => { o.rotation.x = q * (0.75 + 0.65 * SIN(takt(T) * 7)); });
};
export const Feuermond = (b, s) => {
  const g = s < 3 ? 0.85 : s < 10 ? 1 : 1.3; versetzt(b, [s < 10 ? 0 : 0.35, 0, 0], [0, 0, 0], g, c => {
    c.matt(t(Kugel(1, 3), m => m.y - m.x * 0.6 > 0.35 ? 0x6b5482 : BASALT, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0.09), [[-34, 6, 0.2], [30, -18, 0.24], [-8, -44, 0.17], [58, 24, 0.15], [-64, -26, 0.18], [22, 34, 0.12]].map(([l, h, r]) => aufMond([t(torus(r, 0.035, 11, 3), 0x7d6598, [0, 0.015, 0], LIEGT), t(scheibe(r, 11), 0x382a4c, [0, 0.022, 0], [-PI / 2, 0, 0])], l, h)));
    // 2 Glühende Risse
    if (s >= 2) c.dreht(d => d.licht([[[-62, 30], [-40, 20], [-24, 28], [-6, 14]], [[-24, -12], [-4, -24], [6, -42], [28, -50]], [[26, 8], [46, -6], [72, 2]], [[8, 44], [30, 40], [52, 46]], [[-50, -40], [-32, -52], [-20, -66]]].map((P, i) => t(rohrform(P.map(q => ortAm(...q, 1.0)), 0.042, 7, 4), i % 2 ? LAVA : 0xffa22e))), [0, 0, 0], (o, T) => { o.scale.setScalar(1 + 0.012 * SIN(takt(T) * 2.6)); });
    // 3 Vulkan mit Rauch, 6 fünf davon, 7 Fontänen
    const V5 = [[6, 74, 0.52, 0.4], ...(s < 6 ? [] : [[-64, 40, 0.42, 0.32], [66, 36, 0.42, 0.32], [-82, -14, 0.36, 0.28], [84, -18, 0.36, 0.28]])];
    if (s >= 3) { V5.forEach(([l, h, hoch, r]) => { c.matt(aufMond(vulkan(hoch, r), l, h)); c.licht(aufMond(schlund(hoch, r), l, h)); }); qualm(c, 0.05, 1.5, 0.15, 3, puff(0.16), { hoch: 0.9, dauer: 3 }); }
    if (s >= 7) V5.forEach(([l, h, hoch, r], k) => { const n = richtung([l, h]), p = n.clone().multiplyScalar(M + hoch); for (let i = 0; i < 4; i++) { const w = los(k * 7 + i) * VOLL, e = V(COS(w), 0, SIN(w)).multiplyScalar(0.32); c.dreht(d => d.licht(t(okta(0.095), GLUT[1 + (i + k) % 4], [0, 0, 0], [0, 0, 0], [0.8, 1.35, 0.8])), p.toArray(), (o, T) => { const u = runde(T, 1.5, i / 4 + k * 0.13), v = u * (1 - u * 0.75) * 2.6; o.position.copy(p).addScaledVector(n, v * 0.95).addScaledVector(e, u * 1.3); o.position.y -= u * u * 0.5; o.scale.setScalar(Math.max(0.001, 1.25 * SIN(Math.min(1, u * 1.1) * PI) ** 0.6)); }); } });
    // 4 Lavafluss
    if (s >= 4) { const W = [[6, 66], [2, 48], [12, 28], [-4, 10], [8, -10], [-6, -32], [4, -58]], k = new THREE.CatmullRomCurve3(W.map(q => V(...ortAm(...q, 1.05)))); c.licht(fluss(W, 0.36, LAVA, 1.03), fluss(W, 0.17, LAVA2, 1.045)); for (let i = 0; i < 6; i++) c.dreht(d => d.licht(t(ball(0.075, 6, 4), i % 2 ? 0xfff3b0 : 0xffe05a)), [0, 0, 0], (o, T) => { const u = runde(T, 4.2, i / 6); k.getPoint(u, o.position); o.scale.setScalar(Math.max(0.001, Math.min(1, u * 8, (1 - u) * 8)) * (0.9 + 0.3 * SIN(i * 3))); }); }
    // 5 Grill auf einem Felsvorsprung, das Küken wirft ein Würstchen in die Luft
    if (s >= 5) versetzt(c, [-0.34, 0.26, 1.06], [0.1, -0.12, 0], 0.5, d => {
      d.matt(t(Kugel(1.05, 1), m => m.y > -0.12 ? 0x8a6f9e : 0x54416c, [0.02, -0.3, -0.5], [0, 0.3, 0], [1.25, 0.34, 0.95]), t(new THREE.SphereGeometry(0.46, 12, 5, 0, VOLL, PI / 2, PI / 2), ROT, [-0.62, 0.84, 0], [0.3, 0, 0]), t(torus(0.46, 0.06, 14, 4), 0xffffff, [-0.62, 0.84, 0], [PI / 2 + 0.3, 0, 0]), [[-0.9, 0.16], [-0.34, 0.16], [-0.62, -0.32]].map(([x, z]) => stab([-0.62 + (x + 0.62) * 0.6, 0.52, z * 0.6], [x, -0.02, z], 0.045, DSTAHL, 5)));
      d.licht(t(scheibe(0.42, 14), LAVA, [-0.62, 0.86, 0.01], [-PI / 2 + 0.3, 0, 0])); d.matt([-0.24, 0, 0.24].map(x => t(kasten(0.035, 0.03, 0.84), DSTAHL, [-0.62 + x, 0.89, 0], [0.3, 0, 0])));
      const wurst = f => [t(ball(0.1, 8, 5), f, [0, 0, 0], [0, 0, 0], [2.9, 1, 1]), [-0.12, 0.02, 0.16].map(x => t(kasten(0.035, 0.03, 0.17), 0x6a2418, [x, 0.085, 0.02], [0, 0.3, 0]))];
      d.matt([[-0.2, 0xb5482a], [0.22, 0xd9683a]].map(([z, f]) => bewege(wurst(f).flat(9), [-0.62, 0.95 - z * 0.3, z], [0.3, 0, 0])));
      d.dreht(e => e.matt(wurst(0xc9552e)), [-0.62, 0.97, 0], (o, T) => { const u = klemm(runde(T, 2.6) * 1.9 - 0.5, 0, 1); o.position.set(-0.62, 0.97 + 3.6 * u * (1 - u), 0.02); o.rotation.set(0.3, 0, u * VOLL * 2); });
      d.matt(bewege([wicht(KUEKEN), aufKopf(t(offen(0.42, 0.36, 0.42, 10), WEISS, [0, 1.74, 0]), t(ball(0.46, 9, 5), WEISS, [0, 2.08, 0], [0, 0, 0], [1.12, 0.66, 1.12])), t(feld([[-0.26, 0.86], [0.26, 0.86], [0.3, 0.3], [-0.3, 0.3]]), 0x3a4250, [0, 0, 0.36])].flat(9), [0.42, 0, 0.05], [0, -0.3, 0], 0.95), stab([-0.14, 0.86, 0.2], [-0.42, 1.0, 0.12], 0.035, 0xdfe6ff, 5));
      qualm(d, -0.62, 1.05, 0.1, 3, puff(0.13), { hoch: 1.1, dauer: 2.6, ab: 0.2 });
    });
    // 8 Feuervogel zieht seine Kreise
    if (s >= 8) c.dreht(feuervogel, [0, 0, 0], (o, T) => { const a = takt(T) * 0.85 - 0.9; o.position.set(COS(a) * 1.95, 0.42 + 0.35 * SIN(a * 1) + 0.08 * SIN(takt(T) * 7), SIN(a) * 1.7); o.rotation.set(0, -a - PI / 2, 0.12); o.scale.setScalar(1.35); });
    // 9 Ring aus Lavabrocken
    if (s >= 9) c.dreht(d => d.dreht(e => { e.matt(reihe(16, i => { const a = i / 16 * VOLL, r = 1.62 + (i % 3) * 0.09; return t(Kugel(0.09 + los(i) * 0.06, 0), i % 2 ? 0x5a3f58 : 0x45304e, [COS(a) * r, (los(i + 5) - 0.5) * 0.1, SIN(a) * r], [i, i * 2, 0]); })); e.licht(reihe(16, i => { const a = (i + 0.42) / 16 * VOLL, r = 1.66; return t(okta(0.06 + (i % 2) * 0.03), GLUT[1 + i % 3], [COS(a) * r, 0, SIN(a) * r]); })); }, [0, 0, 0], (o, T) => { o.rotation.y = takt(T) * 0.45; }), [0, 0, 0], o => { o.rotation.set(0.32, 0, -0.24); });
  });
};
// 10 Der Mond zieht einen Schweif aus Feuer über den halben Himmel
Feuermond.ganz = { ab: 10, stelle: 'rundum', bau: b => {
  const R = 6.35, ort = u => { const a = misch(2.93, 0.42, u); return [COS(a) * R, SIN(a) * R * 0.95, misch(-0.75, -3.2, u)]; }, ribbon = (breit, bis, tief, f, welle) => { const n = 26, P = Array.from({ length: n + 1 }, (_, i) => { const u = i / n * bis, p = ort(u), q = ort(u + 0.01), dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy), h = breit / 2 * Math.min(1, 0.4 + i / n * 4) * (1 - i / n) ** 0.7 * (1 + 0.16 * SIN(i * 1.7 + welle)); return [[p[0] - dy / L * h, p[1] + dx / L * h, p[2] + tief], [p[0] + dy / L * h, p[1] - dx / L * h, p[2] + tief]]; }); let z = -1; return t(Dreiecke(P.slice(1).flatMap(([c, d], i) => { const [a, e] = P[i]; return [[a, e, d], [a, d, c]]; })), () => { z++; return f(Math.floor(z / 2) / n); }); };
  [[1.75, 1, 0, u => tint(GLUT[4], 0xa83a6a, u), 0], [1.2, 0.86, 0.06, u => tint(GLUT[3], GLUT[4], u), 2], [0.68, 0.7, 0.12, u => tint(GLUT[1], GLUT[3], u), 4]].forEach(([w, bis, tief, f, ab], i) => b.dreht(c => c.licht(ribbon(w, bis, tief, f, ab)), [0, 0, 0], (o, T) => { o.rotation.z = 0.012 * SIN(takt(T) * 2.4 + i * 2); }));
  for (let i = 0; i < 14; i++) b.dreht(c => c.licht(locke([0, 0], 0, 1.15, 0.5, verlauf(GLUT[i % 3], GLUT[3 + i % 2]), { dreh: i % 2 ? 0.2 : -0.2, n: 5 })), [0, 0, 0], (o, T) => { const u = runde(T, 3.4, i / 14), v = 0.05 + u * 0.85, p = ort(v), q = ort(v + 0.01), seite = (i % 2 ? 1 : -1) * 0.5 * (1 - v); o.position.set(p[0] * (1 + seite * 0.1), p[1] * (1 + seite * 0.1), p[2] + 0.2 + i * 0.01); o.rotation.z = Math.atan2(q[1] - p[1], q[0] - p[0]) + seite * 0.7; o.scale.setScalar(Math.max(0.001, (1.35 - u) * Math.min(1, u * 8, (1 - u) * 5))); });
} };

// ---------- Gasriese ----------
// Kugel mit Streifen: Jeder Ring der Kugel hat eine Farbe, darin ziehen hellere Flecken vorbei
const streifenball = (r, F, n = 22, m = 12, flecken = 0.3) => t(ball(r, n, m), p => { const q = Math.hypot(p.x, p.y, p.z), k = Math.min(m - 1, Math.floor(Math.acos(klemm(p.y / q, -1, 1)) / PI * m)), l = Math.atan2(p.z, p.x), f = F[k % F.length]; return SIN(l * 3 + k * 2.3) > 0.45 ? tint(f, 0xfff2dc, flecken) : f; });
const SANFT = [0xc98f6a, 0xe2c49a, 0xb87a68, 0xead4b0, 0x8f9aa8], STURM = [0x8a4a34, 0xe8d6b6, 0x5f8a94, 0xd0a066, 0xa85a3a, 0xf0e2c8, 0xb8793f, 0x47707e];
// Großer roter Wirbel, Blick nach +z
const wirbel = r => [t(scheibe(r, 20), 0x9c2e1e, [0, 0, 0], [0, 0, 0], [1.25, 1, 1]), ...[0, 1, 2].map(k => t(Dreiecke(reihe(12, i => { const p = (j, q) => { const u = j / 12, a = k * 2.094 + u * 5.2, w = r * (0.08 + 0.86 * u) + q * r * 0.085 * (0.4 + u); return [COS(a) * w * 1.25, SIN(a) * w, 0.015]; }; return [[p(i, -1), p(i, 1), p(i + 1, 1)], [p(i, -1), p(i + 1, 1), p(i + 1, -1)]]; })), k === 0 ? 0xf0d4b0 : k === 1 ? 0xd0694a : 0xe09a70))];
const MONDE = [0xffe27a, 0x7de0ff, 0xff9ad0, 0x9be86a, 0xffa552, 0xc9a4ff, 0xffffff, 0xff6f7a, 0x5fd0b0, 0xffd0a0, 0x8fa8ff, 0xf6f08a], moendchen = (r, i) => [t(ball(r, 8, 6), i % 3 === 1 ? m => Math.abs(m.y) < r * 0.3 ? 0xffffff : MONDE[i] : MONDE[i]), i % 3 === 0 ? t(torus(r * 1.5, r * 0.16, 12, 3), tint(MONDE[i], 0x6a4ab0, 0.45), [0, 0, 0], [1.25, 0.3, 0]) : null].filter(Boolean);
// Ausbruch: alle sieben Sekunden einmal. hol: Aufladen (0 bis 1), z: Sekunden seit dem Ausbruch (davor negativ)
const NIES = 3.9, niest = T => { const z = runde(T, 7) * 7 - NIES; return { z, hol: weich(-1.7, -0.15, z) * (1 - weich(-0.06, 0.06, z)), stoss: z < 0 ? 0 : Math.exp(-2.4 * z) }; };
export const Gasriese = (b, s) => {
  const r = s < 9 ? 1.2 : 3.3, k = s < 9 ? r : r * 0.98, zehn = s >= 10, X = s < 9 ? 0 : zehn ? -1.9 : -0.6, Y = s < 9 ? 0 : zehn ? 1.1 : 0.4;
  b.dreht(c => {
    c.dreht(d => d.matt(streifenball(r, s < 2 ? SANFT : STURM, s < 9 ? 22 : 30, s < 2 ? 10 : 12)), [0, 0, 0], (o, T) => { o.rotation.y = takt(T) * 0.3; });
    // 3 Zwei helle Pole: Oben und unten brennt ein Ring aus Polarlicht, dünne Lichtbänder wehen hinauf
    if (s >= 3) for (const q of [-1, 1]) c.dreht(d => { d.licht(t(torus(0.36 * k, 0.014 * k, 26, 4), 0x9affe0, [0, 0, 0], LIEGT)); d.schein(t(torus(0.36 * k, 0.06 * k, 26, 5), 0x2fb890, [0, 0, 0], LIEGT), t(torus(0.27 * k, 0.05 * k, 22, 5), 0x3a5ac8, [0, 0.05 * k, 0], LIEGT), reihe(14, i => { const a = i / 14 * VOLL, h = k * (0.08 + 0.11 * los(i + 3)); return t(offen(0.005 * k, 0.045 * k, h, 4), i % 3 ? 0x2a9a7a : 0x5a48b8, [COS(a) * 0.36 * k, h / 2, SIN(a) * 0.36 * k]); })); }, [0, q * 0.955 * k, 0], (o, T) => { o.rotation.set(q < 0 ? PI : 0, takt(T) * 0.5 * q, 0); o.scale.set(1, 1 + 0.25 * SIN(takt(T) * 1.7 + q), 1); });
    // 4 Roter Wirbel, 7 darin kreisen Sonden, 10 er lädt sich auf und schleudert Sterne
    if (s >= 4) c.dreht(d => {
      d.dreht(e => e.matt(wirbel(0.36 * k)), [0, 0, 0], (o, T) => { o.rotation.z = -takt(T) * 0.9; });
      if (s >= 7) d.dreht(e => { for (let i = 0; i < 5; i++) { const a = i / 5 * VOLL; e.dreht(f => { const g = 0.1 * k; f.matt(t(kasten(g, g * 0.8, g * 0.8), 0xc8a050), t(offen(g * 0.5, g * 0.12, g * 0.3, 7), 0xe6ecf4, [0, g * 0.6, 0]), [-1, 1].map(q => t(kasten(g * 1.5, g * 0.7, g * 0.06), 0x2f4a8a, [q * g * 1.35, 0, 0]))); f.licht(t(ball(g * 0.17, 5, 3), i % 2 ? 0xff5a48 : 0x9affd0, [0, g * 0.1, g * 0.5])); }, [COS(a) * 0.42 * k, SIN(a) * 0.34 * k, (0.2 + (i % 2) * 0.1) * k], (o, T) => { o.rotation.z = takt(T) * 0.9; }); } }, [0, 0, 0], (o, T) => { o.rotation.z = -takt(T) * 0.9; });
      if (zehn) d.dreht(e => { e.schein(korona(0.01, 0.62 * k, 0xffb060, 1.4), korona(0.01, 0.3 * k, 0xfff0d0, 1.2)); }, [0, 0, 0.1 * k], (o, T) => { const n = niest(T); o.scale.setScalar(Math.max(0.001, 0.25 + n.hol * 0.8 + n.stoss * 1.4)); });
    }, richtung([16, 47]).multiplyScalar(k * 1.02).toArray(), o => { o.rotation.set(-0.78, 0.2, 0); });
    // 6 Ring aus Eis
    if (s >= 6) c.dreht(d => d.dreht(e => { e.matt(t(new THREE.RingGeometry(k * 1.3, k * 1.52, 40, 1), 0xb9d4de, [0, 0, 0], [-PI / 2, 0, 0]), t(new THREE.RingGeometry(k * 1.56, k * 1.7, 40, 1), 0x7f9fb0, [0, 0, 0], [-PI / 2, 0, 0]), reihe(18, i => { const a = i / 18 * VOLL, w = k * (1.38 + los(i) * 0.26), g = k * (0.05 + los(i + 3) * 0.05); return t(kasten(g, g, g), i % 3 ? 0xffffff : 0xa8ecff, [COS(a) * w, g * 0.4, SIN(a) * w], [i, i * 2, 0]); })); }, [0, 0, 0], (o, T) => { o.rotation.y = takt(T) * 0.25; }), [0, 0, 0], o => { o.rotation.set(0.3, 0, 0.3); });
    // 5 Drei Monde, 8 zwölf
    if (s >= 5) [[0, 3, 1.74, 0.55, 0.42, 0.2], ...(s < 8 ? [] : [[3, 5, 1.94, -0.38, 0.5, -0.16], [8, 4, 1.62, 0.8, -0.62, 0.12]])].forEach(([ab, n, w, v, nx, nz]) => c.dreht(d => d.dreht(e => e.matt(reihe(n, i => { const a = i / n * VOLL + ab, g = k * (s < 9 ? 0.13 + ((i + ab) % 3) * 0.03 : 0.08 + ((i + ab) % 3) * 0.02); return bewege(moendchen(g, ab + i), [COS(a) * k * w, 0, SIN(a) * k * w]); })), [0, 0, 0], (o, T) => { o.rotation.y = takt(T) * v; }), [0, 0, 0], o => { o.rotation.set(nx, 0, nz); }));
  }, [X, Y, 0], (o, T) => { const n = zehn ? niest(T) : { hol: 0, stoss: 0 }; o.rotation.set(0.05, s < 9 ? -0.14 : -0.42, -0.1 + 0.03 * SIN(takt(T) * 0.9)); o.scale.setScalar(1 + 0.05 * n.hol - 0.05 * n.stoss); o.position.x = X + 0.5 * n.stoss; });
  // 10 Ausbruch: eine Ladung Sterne fliegt quer über den Himmel
  if (zehn) for (let i = 0; i < 26; i++) b.dreht(c => c.licht(i % 2 ? t(FUNKEL, i % 3 ? 0xffffff : 0xffd9a0, [0, 0, 0], [0, 0, 0], [0.5 + (i % 3) * 0.1, 0.5 + (i % 3) * 0.1, 0.5]) : t(okta(0.13 + (i % 3) * 0.05), [0xfff0c8, 0xffb25a, 0xbfe8ff][i % 3])), [0, 0, 0], (o, T) => { const z = niest(T).z - i * 0.022, u = z / 2.6, w = 2.62 + (los(i) - 0.5) * 1.15, l = 13 * (1 - (1 - klemm(u)) ** 2) * (0.7 + los(i + 9) * 0.5); o.position.set(X - 1.6 + COS(w) * l, Y - 0.55 + SIN(w) * l - klemm(u) ** 2 * 2.6, 3 + klemm(u) * (5 + los(i + 4) * 5)); o.rotation.z = z * (3 + i % 4); o.scale.setScalar(z <= 0 || u >= 1 ? 0.001 : Math.max(0.001, Math.min(1.35, u * 9) * Math.min(1, (1 - u) * 4))); });
};
// 10 Vom Ausbruch wackelt der ganze Planet
Gasriese.ganz = { ab: 10, regung: (o, T, k) => { const { z } = niest(T), q = z - 0.18, d = q > 0 ? Math.exp(-1.5 * q) * k : 0; o.position.set(-0.6 * d * Math.min(1, q * 7) * COS(q * 3.2), 0.12 * d * SIN(q * 8), 0); o.rotation.set(0, 0, 0.15 * d * SIN(q * 7)); } };

// ---------- Planetenkarussell ----------
const planetchen = (r, i) => [[t(ball(r, 8, 6), 0xff7ab8), t(torus(r * 1.5, r * 0.15, 12, 3), 0xffe27a, [0, 0, 0], [1.25, 0.25, 0])], [t(ball(r, 8, 6), m => Math.abs(m.y) < r * 0.3 ? 0xffffff : 0xffb52a)], [t(ball(r, 8, 6), m => m.y > r * 0.5 ? 0xffffff : 0x2fc8e0), t(okta(r * 0.3), 0xffffff, [r * 0.5, -r * 0.2, r * 0.75])], [t(ball(r, 8, 6), m => SIN(m.x / r * 5) + SIN(m.y / r * 6) > 0.5 ? 0xffd23a : 0xf0502e)], [t(ball(r, 8, 6), m => m.y > r * 0.62 ? 0xffffff : SIN(m.x / r * 4 + 1) + COS(m.z / r * 4) > 0.4 ? 0x3f8cff : 0x4fd06a)], [t(ball(r, 8, 6), 0x9b6cff), ...[[0.5, 0.3, 0.75], [-0.4, -0.3, 0.8], [0, 0.7, 0.6]].map(([x, y, z]) => t(ball(r * 0.2, 6, 3), 0xd2b8ff, [x * r, y * r, z * r]))]][i % 6];
const pferd = (f, m, sattel) => [t(ball(0.18, 9, 5), f, [0, 0.36, 0], [0, 0, 0], [1.45, 0.85, 0.75]), stab([0.17, 0.4, 0], [0.31, 0.66, 0], 0.1, f, 6, 0.07), t(ball(0.1, 7, 5), f, [0.39, 0.68, 0], [0, 0, -0.5], [1.55, 0.85, 0.8]), ...[-1, 1].map(q => t(tuete(0.03, 0.1, 4), f, [0.31, 0.79, q * 0.045])), ...[-1, 1].map(q => t(ball(0.022, 5, 3), AUGE, [0.42, 0.71, q * 0.075])), t(feld([[0.3, 0.84], [0.1, 0.7], [0.02, 0.5], [0.12, 0.42], [0.2, 0.6]]), m, [0, 0, 0.075]), t(feld([[0.3, 0.84], [0.1, 0.7], [0.02, 0.5], [0.12, 0.42], [0.2, 0.6]]), m, [0, 0, -0.075]),
  ...[[0.16, 0.36, 0.3, 0.14], [0.14, 0.34, 0.2, 0.06], [-0.16, 0.34, -0.3, 0.1], [-0.18, 0.36, -0.12, 0.04]].map(([x, y, x2, y2], i) => stab([x, y, i % 2 ? 0.07 : -0.07], [x2, y2, i % 2 ? 0.07 : -0.07], 0.045, f, 4, 0.032)), t(rohrform([[-0.24, 0.42, 0], [-0.38, 0.44, 0], [-0.42, 0.26, 0]], 0.05, 4, 4), m), t(kasten(0.2, 0.05, 0.26), sattel, [-0.01, 0.51, 0]), stab([0, -0.05, 0], [0, 1.2, 0], 0.022, GOLD, 5)];
// Dach mit Streifen und Zacken am Rand, darauf eine Kugel. r: Halbmesser, h: Höhe
const zeltdach = (r, h, n = 16, F = [TUERKIS, 0xfff3d6]) => [t(new THREE.ConeGeometry(r, h, n, 1, true), m => F[Math.floor((Math.atan2(m.x, m.z) / VOLL + 1) * n) % 2], [0, h / 2, 0]), t(offen(r, r, 0.1, n), GOLD, [0, -0.04, 0]), reihe(n, i => { const a = (i + 0.5) / n * VOLL, w = r * COS(PI / n), e = VOLL / n * r * 0.48; return t(feld([[-e, 0], [e, 0], [0, -0.2]]), F[(i + 1) % 2] === F[0] ? 0xff5d8a : F[1], [SIN(a) * w, -0.08, COS(a) * w], [0, a, 0]); }), t(ball(0.08, 7, 5), GOLD, [0, h + 0.03, 0])];
const orgel = c => { c.matt(t(kasten(0.72, 0.56, 0.36), 0xd9305c, [0, 0.3, 0]), t(kasten(0.8, 0.07, 0.44), GOLD, [0, 0.6, 0]), t(kasten(0.6, 0.26, 0.02), 0xfff3d6, [0, 0.27, 0.19])); c.glanz([-3, -2, -1, 0, 1, 2, 3].map(i => t(Rohr(0.042, 0.042, 0.5 - Math.abs(i) * 0.07, 6), GOLD, [i * 0.1, 0.86 - Math.abs(i) * 0.035, 0.05]))); c.licht([-0.2, 0, 0.2].map((x, i) => t(okta(0.05), [0xffe14d, 0x8ff0ff, 0xff9ad0][i], [x, 0.27, 0.21]))); c.dreht(d => d.matt(t(torus(0.15, 0.03, 12, 4), GOLD2), stab([0, 0, 0], [0.15, 0, 0], 0.025, GOLD2, 4), t(ball(0.05, 6, 4), ROT, [0.15, 0, 0.05])), [0.42, 0.32, 0.14], (o, T) => { o.rotation.z = -takt(T) * 3; }); };
export const Planetenkarussell = (b, s) => {
  const zwei = s >= 7, R = s < 2 ? 0.95 : 1.12, oben = zwei ? 2.52 : s < 2 ? 1.5 : 1.78, mitte = 1.42;
  b.dreht(c => {
    // Bühne
    c.matt(t(Rohr(1.36, 1.3, 0.16, 22), m => m.y > -0.02 ? 0xffe0a8 : 0x5a3fc0, [0, -0.08, 0]), t(offen(1.3, 0.5, 0.3, 14), 0x4a33a8, [0, -0.3, 0]), reihe(16, i => { const a = i / 16 * VOLL; return t(okta(0.06), i % 2 ? 0xffffff : 0xff5d8a, [SIN(a) * 1.35, -0.08, COS(a) * 1.35]); })); c.glanz(t(torus(1.35, 0.045, 24, 3), GOLD, [0, 0.01, 0], LIEGT), t(Rohr(0.075, 0.1, oben + 0.05, 8), GOLD, [0, oben / 2, 0]));
    // Was sich dreht: 1 Querbalken, 2 Dach, 3 Lichter, 4 Planeten, 5 Pferde, 7 zweite Etage
    c.dreht(d => {
      if (s < 2) d.matt(stab([-R, oben, 0], [R, oben, 0], 0.055, ROT, 6), t(ball(0.13, 8, 6), GOLD, [0, oben + 0.06, 0])); else { d.matt(bewege(zeltdach(1.3 * (zwei ? 0.86 : 1), 0.52).flat(9), [0, oben, 0])); d.matt(stab([0, oben + 0.5, 0], [0, oben + 0.86, 0], 0.022, WEISS, 4), t(feld([[0, 0], [0.32, -0.08], [0, -0.17]]), ROT, [0.02, oben + 0.85, 0])); }
      if (zwei) { d.matt(t(Rohr(1.22, 1.18, 0.09, 20), 0xffe0a8, [0, mitte, 0]), t(offen(1.23, 1.23, 0.12, 20), 0xff5d8a, [0, mitte - 0.02, 0])); d.glanz(kreis(6, 1.12, (x, w) => [stab([x, 0, w], [x, mitte, w], 0.03, GOLD, 5)])); }
      if (s >= 3) for (const g of [0, 1]) d.dreht(e => e.licht(reihe(9, i => { const a = (i + g / 2) / 9 * VOLL, w = 1.34 * (zwei ? 0.86 : 1); return [t(ball(0.062, 6, 4), g ? 0xfff3b0 : 0x8ff4ff, [SIN(a) * w, oben - 0.04, COS(a) * w]), ...(zwei ? [t(ball(0.055, 6, 4), g ? 0xff9ad8 : 0xfff3b0, [SIN(a) * 1.26, mitte - 0.02, COS(a) * 1.26])] : [])]; })), [0, 0, 0], (o, T) => { o.visible = runde(T, 1.1, g / 2) < 0.62; });
      const n = s < 4 ? 2 : s < 8 ? 5 : 7, wippt = zwei ? 0.09 : 0.15, haengt = (i, m, w, yo, ab, r, ende) => { const a = i / m * VOLL + ab; d.dreht(e => { e.matt(planetchen(r, i + (ab > 1 ? 3 : 0)), stab([0, r * 0.9, 0], [0, ende - yo, 0], 0.018, WEISS, 3)); }, [COS(a) * w, yo, SIN(a) * w], (o, T) => { o.position.y = yo + wippt * SIN(takt(T) * 2 + i * 2.4); o.rotation.y = takt(T) * 0.8; }); };
      for (let i = 0; i < n; i++) haengt(i, n, zwei ? 0.94 : R * 0.9, zwei ? 0.72 : s < 2 ? 0.62 : 0.78, 0, s < 4 ? 0.27 : s < 8 ? 0.22 : 0.18, zwei ? 1.33 : s < 2 ? 1.58 : 1.74); if (s >= 8) for (let i = 0; i < 5; i++) haengt(i, 5, 0.86, mitte + 0.55, 1.4, 0.17, 2.5);
      if (s >= 5) { const m = s < 8 ? 5 : 4; for (let i = 0; i < m; i++) { const a = (i + 0.5) / m * VOLL; d.dreht(e => e.matt(pferd([0xffffff, 0xffc2dd, 0xb8e6ff, 0xffe6a8, 0xd9c6ff][i], [ORANGE, 0xff4f93, 0x3f7cff, 0xd9601c, 0x7a4ae0][i], [ROT, TUERKIS, GELB, 0x4fd06a, ROSA][i])), [COS(a) * 0.98, 0.1, SIN(a) * 0.98], (o, T) => { o.rotation.y = -a - PI / 2; o.position.y = 0.14 + 0.12 * SIN(takt(T) * 2.6 + i * 1.9); o.scale.setScalar(1.05); }); } }
    }, [0, 0, 0], (o, T) => { o.rotation.y = -takt(T) * 0.55; });
    // 6 Drehorgel in der Mitte, Noten steigen auf
    if (s >= 6) { c.dreht(orgel, [0, 0, 0.16], (o, T) => { o.position.y = 0.02 * huepf(T, 6); }); steigt(c, 3, [0.1, 1.0, 0.5], (d, i) => d.licht(t(FUNKEL, 0xffffff, [0, 0, -0.02], [0, 0, 0], [0.01, 0.01, 0.01]), note([0xffffff, 0xffe14d, 0xff9ad8][i])), 1.3, 0.35); }
    // 9 Drei Düsen, das Karussell hebt ab
    if (s >= 9) for (let i = 0; i < 3; i++) { const a = i / 3 * VOLL + PI / 2, p = [COS(a) * 0.78, -0.42, SIN(a) * 0.6]; c.glanz(t(offen(0.13, 0.24, 0.32, 9), 0xc3cff0, p)); c.dreht(d => d.licht(t(new THREE.ConeGeometry(0.2, 0.75, 8), GLUT[3], [0, -0.36, 0], [PI, 0, 0]), t(new THREE.ConeGeometry(0.12, 0.45, 7), GLUT[0], [0, -0.22, 0.09], [PI, 0, 0])), [p[0], p[1] - 0.16, p[2]], (o, T) => { o.scale.set(1, 1 + 0.18 * SIN(takt(T) * 13 + i * 2), 1); }); }
    // 10 In der oberen Etage fährt ein Planet mit Krone mit
    if (s >= 10) c.dreht(d => { d.matt(planetchen(0.42, 4)); d.glanz(t(offen(0.23, 0.2, 0.1, 8), GOLD, [0, 0.42, 0]), kreis(5, 0.21, (x, w) => [t(tuete(0.06, 0.15, 4), GOLD, [x, 0.53, w])])); }, [0, mitte + 0.5, 0.12], (o, T) => { o.position.y = mitte + 0.47 + 0.07 * huepf(T, 3); o.rotation.z = 0.12 * SIN(takt(T) * 2.2); });
  }, [0, 0, 0], (o, T) => { const q = s < 9 ? 0 : 1; o.position.y = q * (0.14 + 0.1 * SIN(takt(T) * 1.6)); o.rotation.z = q * 0.045 * SIN(takt(T) * 1.1); o.scale.setScalar(zwei ? 0.86 : 1); });
};
// 10 Ein riesiges Karussell, in dem der eigene Planet auf und ab fährt
Planetenkarussell.ganz = {
  ab: 10, schild: 1, stelle: 'unten', regung: (o, T, k) => { o.children[0].position.set(0.1 * k * SIN(takt(T) * 0.95), 0.32 * k * SIN(takt(T) * 1.9), 0); },          // nur der Planet fährt, das Karussell bleibt stehen
  bau: b => {
    const flach = 0.34, HINTEN = -2.3;
    b.dreht(c => {
      c.matt(t(Rohr(5.1, 4.9, 0.42, 32), m => m.y > 0.15 ? 0xffe0a8 : 0x5a3fc0, [0, -4.0, 0]), reihe(26, i => { const a = i / 26 * VOLL; return t(okta(0.2), i % 2 ? 0xffffff : 0xff5d8a, [SIN(a) * 5.08, -4.0, COS(a) * 5.08]); })); c.glanz(t(torus(5.08, 0.13, 36, 4), GOLD, [0, -3.76, 0], LIEGT));
      c.dreht(d => {
        d.matt(bewege(zeltdach(5.4, 1.5, 24).map(x => x).flat(9), [0, 4.75, 0])); d.glanz(kreis(6, 4.75, (x, w) => [stab([x, -3.8, w], [x, 4.8, w], 0.12, GOLD, 6)], 0.4)); d.licht(reihe(24, i => { const a = i / 24 * VOLL; return t(ball(0.16, 7, 5), [0xfff3b0, 0x8ff4ff, 0xff9ad8][i % 3], [SIN(a) * 5.45, 4.72, COS(a) * 5.45]); }));
        for (let i = 0; i < 4; i++) { const a = (i + 0.5) / 4 * VOLL; d.dreht(e => e.matt(i % 2 ? [planetchen(0.22, i), stab([0, 0.2, 0], [0, 1.5, 0], 0.02, WEISS, 3)] : bewege(pferd([0xffffff, 0, 0xffc2dd][i], [ORANGE, 0, 0xff4f93][i], [ROT, 0, TUERKIS][i]).flat(9), [0, -0.3, 0])), [COS(a) * 4.45, -2.0, SIN(a) * 4.45], (o, T) => { o.position.y = -2.0 + 0.5 * SIN(takt(T) * 1.9 + i * 1.6); o.rotation.y = -a - PI / 2; o.scale.setScalar(3.1); }); }
      }, [0, 0, 0], (o, T) => { o.rotation.y = -takt(T) * 0.42; });
    }, [0, 0, HINTEN], o => { o.scale.set(1, 1, flach); });
    b.glanz(stab([0, 2.8, -1.0], [0, 5.0, -1.0], 0.16, GOLD, 8), stab([0, -3.7, -1.0], [0, -2.7, -1.0], 0.16, GOLD, 8));
  }
};
