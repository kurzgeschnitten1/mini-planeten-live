// Zeitalter 16, Kometenplanet: Riesendüse, Kometenschweif, Steuerhaus, Sternenanker. Der Planet fliegt nach links oben davon, Düse und Schweif zeigen nach rechts unten.
// Plätze und Größen stehen in aussen.js. Bei der Düse zeigt +y nach außen, beim Schweif ist 0/0/0 die Mitte des Planeten, die anderen beiden schauen nach +z
import { THREE, V, PI, t, Kiste, Kugel, Rohr, Dreh, Dreiecke, bewege } from '../bausteine.js';
import { kasten } from '../grundlagen.js';
import { klemm, misch, weich } from '../huhn.js';
import { wicht, KUEKEN, SCHNABEL } from '../figuren.js';
import { feld, los, umlauf } from '../zutaten.js';
import { FUNKEL, stern } from '../welten/helfer.js';
import { ROT, GELB, WEISS, ORANGE, TUERKIS, ROSA, AUGE, BUNT5, versetzt, kreis, reihe, offen, tuete, ball, scheibe, rohrform, stab, augen, runde, VOLL, LIEGT, torus, okta, takt, huepf, qualm, puff, halbrund, tint, buchstaben } from './hilfe.js';

const SIN = Math.sin, COS = Math.cos, plopp = u => u <= 0 ? 0 : u >= 1 ? 1 : 1 + 1.6 * (u - 1) ** 3 + 0.6 * (u - 1) ** 2, sacht = u => u * u * (3 - 2 * u);
const MESSING = 0xffbf2e, MESSING2 = 0xd9861c, KUPFER = 0xf07a3a, KUPFER2 = 0xb4502a, STAHL = 0xc3cff0, STAHL2 = 0x8493c4, DSTAHL = 0x4a5384, HOLZ = 0xe5a45c, HOLZ2 = 0xa8632e, EIS = 0xbdeeff, NACHT = 0x2b2360;
const SIEBEN = [0xff3f5a, 0xff8a2a, 0xffd83a, 0x4fd66a, 0x35c8e8, 0x4a7cff, 0xa35cff, 0xffffff];

// ---------- Riesendüse ----------
// Glocke, Öffnung nach +y
const glocke = (g, f, f2, rand, n = 14) => [t(Dreh([[0.2 * g, 0], [0.32 * g, 0.12 * g], [0.32 * g, 0.36 * g], [0.2 * g, 0.5 * g], [0.36 * g, 0.86 * g], [0.56 * g, 1.3 * g], [0.6 * g, 1.42 * g]], n), m => m.y < 0.44 * g ? f2 : f), t(torus(0.6 * g, 0.055 * g, n, 4), rand, [0, 1.42 * g, 0], LIEGT), t(torus(0.33 * g, 0.05 * g, n, 3), rand, [0, 0.32 * g, 0], LIEGT)];
// Flamme aus flachen Schichten, von außen nach innen: r Halbmesser am Rohr, l Länge
const zunge = (r, l) => { const p = Array.from({ length: 11 }, (_, i) => { const u = i / 10; return [r * (1 + 0.4 * SIN(u * PI * 0.92)) * (1 - u) ** 0.7, l * u]; }); return feld([...p, ...p.slice(0, -1).reverse().map(([x, y]) => [-x, y])]); };
const brennt = (b, ort, r, l, f, ab = 0) => b.dreht(c => c.licht(f.map((q, i) => { const k = 1 - i / f.length * 0.86; return t(zunge(r * k, l * (0.2 + 0.8 * k)), q, [0, 0, i * 0.035]); })), ort, (o, T) => { const q = takt(T); o.scale.set(1 + 0.05 * SIN(q * 15 + ab), 1 + 0.08 * SIN(q * 11 + ab * 2) + 0.05 * SIN(q * 19 + ab), 1); });
const FEUER = [0xff6a1f, 0xffb52a, 0xfff4b8], STICH = [0x2f7bff, 0x6fd0ff, 0xffffff];
// Aufrecht im Bild, obwohl +y hier nach rechts unten zeigt
const AUFRECHT = (() => { const y = V(-0.661, -0.71, 0.25).normalize(), w = V(0.565, -0.25, 0.785).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 0, 0).crossVectors(y, w), y, w)); })();
const schwinge = f => [[0.98, 0.3, 0.1], [0.92, 0.28, 0.42], [0.78, 0.26, 0.74], [0.58, 0.22, 1.08]].map(([l, h, a], i) => t(feld([[0, -h * 0.3], [l * 0.6, -h * 0.55], [l * 0.95, -h * 0.25], [l, h * 0.1], [l * 0.7, h * 0.45], [0, h * 0.3]]), m => Math.hypot(m.x, m.y) > 0.5 ? f : [0xffffff, 0xe9efff][i % 2], [0, i * 0.05, i * 0.014], [0, 0, a]));
export const Riesendüse = (b, s) => {
  const P = s < 3 ? 0.5 : s < 4 ? 0.7 : s < 8 ? 1.05 : 1.22, G = s < 3 ? 0.8 : s < 4 ? 1.2 : 1.12, F = s < 5 ? FEUER : STICH;
  b.matt(t(Rohr(P, P * 1.15, 0.34, 16), DSTAHL, [0, 0, 0]), kreis(s < 4 ? 6 : 9, P * 1.03, (x, w) => [t(okta(0.07), WEISS, [x, 0.06, w])])); b.glanz(t(torus(P * 1.02, 0.055, 20, 3), MESSING, [0, 0.17, 0], LIEGT));
  if (s < 4) { b[s < 3 ? 'matt' : 'glanz'](bewege(s < 3 ? glocke(G, STAHL, STAHL2, WEISS) : glocke(G, KUPFER, KUPFER2, MESSING), [0, 0.15, 0])); if (s < 2) qualm(b, 0, 1.35, 0.1, 4, puff(0.17), { hoch: 1.1, dauer: 2.6 }); else brennt(b, [0, 0.15 + G * 1.4, 0.05], 0.5 * G, (s < 3 ? 1.9 : 1.6) * G, F); if (s > 2) b.matt([-1, 1].map(q => t(rohrform([[q * 0.62, 0.1, 0.3], [q * 0.86, 0.55, 0.36], [q * 0.4, 0.95, 0.3]], 0.075, 6, 5), TUERKIS))); }
  // 4 Drei Düsen, 5 blaue Stichflammen
  else if (s < 8) { b.glanz([[-0.62, -0.25], [0.62, -0.25], [0, 0.48]].map(([x, w], i) => bewege(glocke(0.86, KUPFER, KUPFER2, MESSING, 12), [x, 0.15, w]))); [[-0.62, -0.25], [0.62, -0.25], [0, 0.48]].forEach(([x, w], i) => brennt(b, [x, 1.36, w + 0.05], 0.4, s < 5 ? 1.3 : i === 2 ? 2.2 : 1.8, F, i * 2)); }
  // 8 Zwölf Rohre im Kreis um eine große, 9 sieben Farben ineinander
  else {
    b.glanz(bewege(glocke(1.25, KUPFER, KUPFER2, MESSING, 16), [0, 0.12, 0]));
    b.dreht(c => { c.matt(kreis(12, 1.0, (x, w, a, i) => [t(offen(0.15, 0.13, 0.95, 7), i % 2 ? KUPFER : TUERKIS, [x, 0.62, w])])); c.glanz(kreis(12, 1.0, (x, w) => [t(torus(0.155, 0.035, 7, 3), MESSING, [x, 1.1, w], LIEGT)])); c.dreht(d => d.licht(kreis(12, 1.0, (x, w, a, i) => [t(tuete(0.14, 0.7, 6), s < 9 ? 0x6fd0ff : SIEBEN[i % 7], [x, 0.35, w])])), [0, 1.1, 0], (o, T) => { o.scale.y = 1 + 0.14 * SIN(takt(T) * 13); }); }, [0, 0, 0], (o, T) => { o.rotation.y = takt(T) * 0.7; });
    brennt(b, [0, 1.86, 0.05], s < 9 ? 0.6 : 0.78, s < 9 ? 2.3 : 2.9, s < 9 ? F : SIEBEN);
  }
  // 6 Rauchringe ziehen davon
  if (s >= 6) for (let i = 0; i < 4; i++) b.dreht(c => c.matt(t(torus(0.6, 0.11, 14, 5), i % 2 ? 0xdfeaff : 0xffffff, [0, 0, 0], LIEGT)), [0, 1.8, 0], (o, T) => { const u = runde(T, 3.4, i / 4); o.position.y = 1.7 + u * 2.4; o.scale.setScalar(Math.max(0.001, (0.6 + u * 1.5) * Math.min(1, u * 7, (1 - u) * 5))); });
  // 7 Flügel wie ein Vogel
  if (s >= 7) b.dreht(c => { for (const q of [1, -1]) c.dreht(d => d.licht(schwinge(q > 0 ? 0xff7ac0 : 0xff7ac0)), [q * 0.62, q * 0.62, 0.95], (o, T) => { o.scale.set(1.75, -q * 1.75, 1.75); o.rotation.z = (q > 0 ? 0.25 : 1.25) * PI + q * (0.12 + SIN(takt(T) * 5) * 0.38); }); }, [0, 0.42, 0], o => { o.quaternion.copy(AUFRECHT); });
  // 10 Ein Küken mit Schal reitet auf der Düse
  if (s >= 10) b.dreht(c => { c.matt(bewege(wicht(KUEKEN), [0, 0, 0], [0, 0, 0], 0.52), bewege([t(Rohr(0.5, 0.53, 0.2, 10), HOLZ2, [0, 0.22, 0]), ...[-1, 1].map(q => t(torus(0.15, 0.05, 8, 3), MESSING, [q * 0.2, 0.2, 0.47]))], [0, 0.6, 0.02], [0, 0, 0], 0.52), t(torus(0.17, 0.05, 9, 4), ROT, [0, 0.4, 0.02], LIEGT)); c.dreht(d => d.matt(t(feld([[0, -0.06], [0.75, -0.13], [0.7, 0.02], [0.75, 0.13], [0, 0.06]]), ROT)), [0.12, 0.42, -0.08], (o, T) => { o.rotation.set(0, 0.3, -0.35 + SIN(takt(T) * 9) * 0.18); }); }, [0.1, 0.75, 1.3], (o, T) => { o.quaternion.copy(AUFRECHT); o.position.y = 0.75 - huepf(T, 6) * 0.06; });
};
// 10 Der ganze Planet schlägt einen Looping, alle zehn Sekunden einmal
const looping = T => { const z = runde(T, 10) * 10 - 3.9; return z <= 0 || z >= 2 ? 0 : -VOLL * sacht(z / 2); };
Riesendüse.ganz = { ab: 10, regung: (o, T, k) => { const a = k > 0.97 ? looping(T) : 0, c = COS(a), d = SIN(a), m = 0.42; o.rotation.set(0, 0, a); o.position.set(m - (c - d) * m, m - (d + c) * m, 0); } };

// ---------- Kometenschweif ----------
// Eine Spur im Schweif: s von -1 (unten) bis 1 (oben), u von 0 (am Planeten) bis 1 (am Bildrand)
const spur = (s, u) => [misch(s * 1.5 + 0.7, 6.55 + s * 0.4, u), misch(s * 2.35 - 0.6, -2.5 + s * 1.9, u) + 0.18 * SIN(u * 6 + s * 4), misch(-1.7, -2.5, u)];
const golden = (s, u) => [misch(s * 0.5 + 1.2, 6.8, u), misch(s * 1.3 + 0.9, 1.5 + s * 0.8, u) + 0.12 * SIN(u * 7 + s * 5), misch(-1.75, -2.55, u)];
// 9 Von links oben kommt der Rest des Schweifs herein
const drueben = (s, u) => [misch(-0.9 - s * 1.5, -6.7 - s * 0.5, u), misch(0.9 + s * 2.2, 4.2 + s * 1.5, u) + 0.16 * SIN(u * 6 + s * 3), misch(-1.8, -2.6, u)];
const faden = (weg, breit, farbe, bis = 1, tief = 0, n = 12) => {
  const P = Array.from({ length: n + 1 }, (_, i) => { const u = i / n, a = weg(Math.max(0, u - 0.01) * bis), c = weg((u + 0.01) * bis), p = weg(u * bis), dx = c[0] - a[0], dy = c[1] - a[1], L = Math.hypot(dx, dy), h = breit / 2 * (1 - u) ** 0.55 * (0.55 + 0.45 * weich(0, 0.35, u)); return [[p[0] - dy / L * h, p[1] + dx / L * h, p[2] + tief], [p[0] + dy / L * h, p[1] - dx / L * h, p[2] + tief]]; });
  let z = -1; return t(Dreiecke(P.slice(1).flatMap(([c, d], i) => { const [a, e] = P[i]; return [[a, e, d], [a, d, c]]; })), () => { z++; return farbe(Math.floor(z / 2) / n); });
};
const wehen = (b, weg, spuren, breit, f, bis, tief = 0) => spuren.forEach((s, i) => b.dreht(c => c.licht(faden(u => weg(s, u), breit, u => tint(f[i % f.length], tint(f[i % f.length], 0x3a4fd0, 0.75), u), bis - (i % 3) * 0.06, tief - i * 0.03)), [0, 0, 0], (o, T) => { o.rotation.z = 0.022 * SIN(takt(T) * 1.5 + i * 1.3); }));
const fliesst = (b, n, weg, form, v, { bis = 0.95, gross = 1, dreht = 0, tief = 0.15 } = {}) => { for (let i = 0; i < n; i++) { const s = ((i * 0.618) % 1) * 1.7 - 0.85; b.dreht(c => form(c, i), [0, 0, 0], (o, T) => { const u = umlauf(T, v * (0.8 + 0.4 * los(i + n)), i / n), p = weg(s, 0.06 + u * bis); o.position.set(p[0], p[1], p[2] + tief + i * 0.012); o.rotation.z = dreht * (takt(T) + i * 2); o.scale.setScalar(Math.max(0.001, gross * Math.min(1, u * 5, (1 - u) * 5))); }); } };
const HELLBLAU = [0x9fe6ff, 0xffffff, 0x5fb8ff, 0xc9f3ff, 0x4f9bff];
const feder = (l, h, f, g) => [t(feld([[0, 0], [l * 0.12, h * 0.36], [l * 0.45, h * 0.52], [l * 0.8, h * 0.36], [l, 0], [l * 0.8, -h * 0.36], [l * 0.45, -h * 0.52], [l * 0.12, -h * 0.36]]), m => Math.floor((m.x / l) * 5) % 2 ? f : tint(f, 0xffffff, 0.18)), t(feld([[l * 0.2, 0], [l * 0.5, h * 0.24], [l * 0.82, 0], [l * 0.5, -h * 0.24]]), g, [0, 0, 0.02]), t(kasten(l * 1.02, 0.05, 0.03), 0xffffff, [l * 0.45, 0, 0.03])];
const blase = (r, f) => [t(torus(r, r * 0.09, 18, 3), f), t(torus(r * 0.7, r * 0.08, 7, 3, 1.2), 0xffffff, [0, 0, 0.01], [0, 0, 1.9]), t(scheibe(r * 0.11, 7), 0xffffff, [r * 0.42, -r * 0.4, 0.02])];
const fisch = (f, g) => [t(ball(0.42, 9, 6), m => Math.floor((m.x + 2) * 5.4) % 2 ? f : g, [0, 0, 0], [0, 0, 0], [1.25, 0.85, 0.55]), t(feld([[-0.42, 0], [-0.92, 0.36], [-0.8, 0], [-0.92, -0.36]]), g, [0, 0, 0.02]), t(feld([[-0.15, 0.3], [0.05, 0.62], [0.28, 0.28]]), g, [0, 0, 0.01]), t(scheibe(0.15, 10), 0xffffff, [0.24, 0.08, 0.235]), t(scheibe(0.085, 8), AUGE, [0.28, 0.08, 0.245]), t(torus(0.09, 0.022, 6, 3, PI), AUGE, [0.36, -0.12, 0.18], [0, 0.6, PI])];
export const Kometenschweif = (b, s) => {
  const bis = s < 2 ? 0.86 : s < 7 ? 0.95 : 1;
  // 1 Feiner Streif, 2 breiter blauer Schweif, 7 in allen Farben
  if (s < 2) wehen(b, spur, [0], 0.5, [0xffffff], bis); else if (s < 7) wehen(b, spur, [-0.9, -0.5, 0, 0.45, 0.85], 1.15, HELLBLAU, bis); else wehen(b, spur, [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1], 1.05, [ROSA, ORANGE, GELB, 0x5fe07a, 0x35d8d0, 0x4fa0ff, 0xa06cff, 0xff8ad0, 0xffffff], 1);
  fliesst(b, s < 2 ? 16 : 12, spur, (c, i) => c.licht(t(FUNKEL, i % 3 ? 0xffffff : 0xbdf2ff, [0, 0, 0], [0, 0, 0], [1, 1, 1].map(() => s < 2 ? 0.34 : 0.26))), 0.22, { dreht: 0.8 });
  if (s >= 3) fliesst(b, 9, spur, (c, i) => c.licht(stern(0.3 + (i % 3) * 0.08, [GELB, 0xffe27a, 0xffffff][i % 3], 0.1, 0.5)), 0.14, { dreht: 1.1, tief: 0.4 });
  if (s >= 4) { wehen(b, golden, [-0.7, 0, 0.7], 0.95, [0xffd75a, 0xfff0b0, 0xffa94a], 1, -0.1); fliesst(b, 6, golden, c => c.licht(t(FUNKEL, 0xffffff, [0, 0, 0], [0, 0, 0], [0.32, 0.32, 0.32])), 0.2, { dreht: -0.9 }); }
  if (s >= 5) fliesst(b, 8, spur, (c, i) => c.licht(blase(0.26 + (i % 4) * 0.09, [0xff9fe0, 0x8ff0ff, 0xfff0a0, 0xc9a4ff][i % 4])), 0.1, { tief: 0.7 });
  // 6 Große weiche Federn, sie wedeln
  if (s >= 6) [[-0.95, -0.5, 4.3, TUERKIS, 0xb8fff4], [-0.5, -0.44, 4.9, ROSA, 0xffd6ec], [0, -0.35, 5.2, GELB, 0xfff6c0], [0.5, -0.24, 4.9, 0x8f7bff, 0xe0d8ff], [0.95, -0.12, 4.3, ORANGE, 0xffe0b8]].forEach(([q, a, l, f, g], i) => b.dreht(c => c.matt(feder(l, 0.92, f, g)), [...spur(q, 0.12).slice(0, 2), -1.45 + i * 0.05], (o, T) => { o.rotation.z = a + 0.05 * SIN(takt(T) * 2.2 + i * 0.9); }));
  if (s >= 8) for (let i = 0; i < 5; i++) b.dreht(c => c.matt(fisch([ORANGE, ROSA, GELB, TUERKIS, 0xff5a6a][i], [0xffffff, 0xfff0a0, ORANGE, 0xffffff, 0xffd84a][i])), [0, 0, 0], (o, T) => { const u = umlauf(T, 0.085, i / 5), q = [-0.7, 0.6, -0.1, 0.9, -0.4][i], p = spur(q, 0.1 + u * 0.85); o.position.set(p[0], p[1] + SIN(takt(T) * 3 + i) * 0.12, -0.9 + i * 0.05); o.rotation.set(0, 0, -0.25 + SIN(takt(T) * 5 + i * 2) * 0.14); o.scale.setScalar(Math.max(0.001, 1.25 * Math.min(1, u * 6, (1 - u) * 6))); });
  if (s >= 9) { wehen(b, drueben, [-1, -0.6, -0.2, 0.2, 0.6, 1], 1.15, [0xff8ad0, 0xa06cff, 0x4fa0ff, 0x35d8d0, GELB, ORANGE], 1); fliesst(b, 9, drueben, (c, i) => c.licht(i % 2 ? stern(0.32, GELB, 0.1, 0.5) : [t(FUNKEL, 0xffffff, [0, 0, 0], [0, 0, 0], [0.4, 0.4, 0.4])]), 0.12, { dreht: 1 }); }
  // 10 Ein kleiner Komet schreibt mit seinem Schweif den Namen über den Planeten, alle vierzehn Sekunden neu
  if (s >= 10) b.dreht(c => { c.matt(t(ball(0.3, 9, 6), EIS), augen(0.11, 0.05, 0.25, 0.085, 0.1, 7), t(torus(0.09, 0.022, 7, 3, PI), AUGE, [0, -0.06, 0.29], [0, 0, PI])); c.licht(t(feld([[-0.15, 0.27], [-1.5, 0.1], [-0.9, 0], [-1.3, -0.16], [-0.15, -0.27]]), 0x8fe6ff, [0, 0, -0.05]), t(feld([[-0.15, 0.15], [-0.95, 0.03], [-0.15, -0.15]]), 0xffffff, [0, 0, -0.04])); }, [0, 4, 1.5], (o, T) => { const z = runde(T, 14) * 14, u = klemm((z - 3.4) / 1.9), a = PI * (0.86 - 0.72 * u) + (z > 5.3 ? -(z - 5.3) * 0.35 : 0), r = 4.62 + (z > 5.3 ? 0.35 : 0.1) + 0.12 * SIN(z * 9); o.position.set(COS(a) * r, SIN(a) * r, 1.5); o.rotation.z = a - PI / 2; o.scale.setScalar(Math.max(0.001, Math.min(1, (z - 3.1) * 4, (8.2 - z) * 3))); });
};
Kometenschweif.mitNamen = { ab: 10, bau: (b, wort) => { const l = buchstaben(wort, { breit: 9.6, hoch: 1.2, farbe: y => y > 0.12 ? 0xffffff : y > -0.2 ? 0xfff0a0 : 0xffc83a, rand: 0x2a1a78, dick: 0.1 }); l.forEach(({ x, teile }, i) => { const a = PI / 2 - x / 4.55; b.dreht(c => c.licht(teile), [COS(a) * 4.55, SIN(a) * 4.55, 1.3], (o, T) => { const z = runde(T, 14) * 14, d = 3.55 + 1.75 * i / Math.max(1, l.length - 1); o.rotation.z = a - PI / 2 + 0.03 * SIN(takt(T) * 2 + i); o.scale.setScalar(Math.max(0.001, z < 11 ? plopp((z - d) / 0.35) : 1 - (z - 11 - i * 0.06) / 0.4)); }); }); } };

// ---------- Steuerhaus ----------
const lenkt = T => { const q = takt(T); return 0.95 * SIN(q * 0.95) + 0.3 * SIN(q * 2.3); };
// Steuerrad wie auf einem Schiff, Blick nach +z
const steuerrad = (r, f, f2, n = 8, k = 1) => [t(torus(r, r * 0.13 * k, n * 2, 4), f), t(Rohr(r * 0.24, r * 0.24, r * 0.26, 10), f2, [0, 0, 0], LIEGT), t(okta(r * 0.13), WEISS, [0, 0, r * 0.15]), kreis(n, 1, (x, y) => [stab([x * r * 0.15, y * r * 0.15, 0], [x * r * 1.36, y * r * 1.36, 0], r * 0.055 * k, f2, 4), t(ball(r * 0.1 * k, 6, 4), f, [x * r * 1.38, y * r * 1.38, 0])], PI / 8)];
const Kegel5 = (r, h) => new THREE.ConeGeometry(r, h, 5), mitKappe = () => [...wicht(KUEKEN), ...bewege(muetze(), [0, 1.16, -0.03], [-0.2, 0, 0])];
// Küken im Liegestuhl mit Sonnenbrille
const sitzt = () => [t(Kugel(0.42, 0), KUEKEN, [0, 0.35, 0], [0, 0.6, 0]), t(Kugel(0.4, 1), KUEKEN, [0, 0.95, 0.02]), t(Kegel5(0.12, 0.26), SCHNABEL, [0, 0.88, 0.48], [PI / 2, 0, 0]), ...[-1, 1].flatMap(q => [t(scheibe(0.15, 8), NACHT, [q * 0.17, 1.04, 0.42]), t(Kegel5(0.13, 0.4), SCHNABEL, [q * 0.2, 0.12, 0.42], [1.4, 0, 0])]), t(kasten(0.3, 0.05, 0.03), NACHT, [0, 1.08, 0.42])];
const muetze = (f = WEISS) => [t(Rohr(0.52, 0.42, 0.2, 10), f, [0, 0.52, 0]), t(Rohr(0.42, 0.44, 0.16, 10), NACHT, [0, 0.36, 0]), t(new THREE.CylinderGeometry(0.27, 0.3, 0.05, 8, 1, false, -PI / 2, PI), 0x3f8cff, [0, 0.31, 0.36], [0.1, 0, 0]), t(okta(0.1), MESSING, [0, 0.43, 0.44])];
const huhnkopf = [t(ball(0.27, 9, 6), WEISS, [0, 0, 0], [0, 0, 0], [1, 1, 0.45]), t(Kegel5(0.075, 0.16), ORANGE, [0, -0.05, 0.15], [PI / 2, 0, 0]), [-1, 0, 1].map(i => t(okta(0.075), ROT, [i * 0.09, 0.27 - Math.abs(i) * 0.03, 0])), [-1, 1].map(q => t(scheibe(0.055, 7), AUGE, [q * 0.1, 0.06, 0.125]))];
const papagei = c => {
  c.matt(t(ball(0.36, 9, 6), 0x23b45c, [0, 0.45, 0], [0.1, 0, 0], [0.95, 1.2, 0.85]), t(ball(0.3, 9, 6), 0xff4152, [0, 0.98, 0.05]), t(ball(0.2, 7, 4), 0xffd23a, [0, 0.42, 0.2], [0, 0, 0], [1, 1.2, 0.7]), t(Kegel5(0.13, 0.26), NACHT, [0, 0.9, 0.36], [2.3, 0, 0]), [-1, 1].map(q => [t(scheibe(0.105, 9), WEISS, [q * 0.135, 1.03, 0.315], [-0.1, q * 0.4, 0]), t(scheibe(0.055, 7), AUGE, [q * 0.13, 1.03, 0.33], [-0.1, q * 0.4, 0])]), [-0.12, 0, 0.12].map((x, i) => t(feld([[-0.05, 0], [0.05, 0], [0.09, -0.62 + Math.abs(x)], [-0.03, -0.75 + Math.abs(x)]]), [0x3f8cff, 0xff4152, 0xffd23a][i], [x, 0.12, -0.22], [0.3, 0, x * 1.6])));
  c.matt(bewege(muetze(), [0, 1.04, -0.03], [-0.25, 0, 0], 0.62));
  for (const q of [-1, 1]) c.dreht(d => d.matt([0x3f8cff, 0xffd23a, 0xff4152].map((f, i) => t(feld([[0, 0.09], [q * (0.62 - i * 0.14), -0.05 - i * 0.05], [q * (0.5 - i * 0.12), -0.24 - i * 0.04], [0, -0.12]]), f, [0, -i * 0.05, i * 0.012]))), [q * 0.27, 0.62, 0.14], (o, T) => { o.rotation.set(-0.5, 0, -q * 0.35 + 0.3 * lenkt(T)); });
};
export const Steuerhaus = (b, s) => {
  const Y = s < 9 ? 0 : 0.86, breit = s < 7 ? 1.18 : 1.75;
  // Unterbau: Holzdeck am Mast, ab 9 ein richtiger Dampfer
  if (s < 9) { b.matt(t(Rohr(1, 0.94, 0.17, 16), m => m.y > -0.02 ? HOLZ : HOLZ2, [0, -0.085, 0], [0, 0, 0], [breit, 1, 1.02]), t(offen(0.3, 0.1, 0.4, 8), HOLZ2, [0.05, -0.36, -0.05]), stab([0, -0.4, 0], [1.2, -1.9, -0.76], 0.085, STAHL2, 6)); b.glanz(t(torus(1, 0.05, 20, 3), MESSING, [0, 0, 0], LIEGT, [breit, 1.02, 1])); }
  else {
    const rumpf = (y0, y1) => { const x = (y, q) => q < 0 ? -1.55 - (y + 0.75) * 0.72 : 1.5 + (y + 0.75) * 0.35; return new THREE.Shape([[x(y0, -1), y0], [x(y0, 1), y0], [x(y1, 1), y1], [x(y1, -1), y1]].map(q => new THREE.Vector2(...q))); }, tief = (f, z) => new THREE.ExtrudeGeometry(f, { depth: z * 2, bevelEnabled: false }).translate(0, 0, -z);
    b.matt(t(tief(rumpf(-0.75, -0.42), 0.5), 0xe8434f), t(tief(rumpf(-0.42, 0.16), 0.62), 0x2f5fd0), t(tief(rumpf(0.16, 0.28), 0.68), WEISS), t(kasten(3.0, 0.56, 1.05), WEISS, [0.05, 0.56, 0]), t(kasten(3.35, 0.07, 1.4), HOLZ, [0, 0.84, 0]), stab([0.2, -0.7, 0], [1.2, -1.9, -0.76], 0.085, STAHL2, 6));
    b.licht([-1.15, -0.7, 0.75, 1.2].map(x => t(scheibe(0.13, 10), 0xffe690, [x, 0.56, 0.54])), [-1.5, -0.95, -0.4, 0.15, 0.7, 1.25].map(x => t(scheibe(0.075, 8), 0xffe690, [x, -0.1, 0.63]))); b.glanz([-1.15, -0.7, 0.75, 1.2].map(x => t(torus(0.14, 0.03, 10, 3), MESSING, [x, 0.56, 0.54])));
    // Rettungsringe, Geländer, Wimpel
    b.matt([-0.22, 0.28].map(x => t(torus(0.17, 0.065, 12, 4), m => Math.floor(Math.atan2(m.y - 0.55, m.x - x) / PI * 2 + 8) % 2 ? ORANGE : WEISS, [x, 0.55, 0.57])), [-1, 1].map(q => [[1.02, 1.32, 1.62].map(x => stab([q * x, 0.86, 0.64], [q * x, 1.2, 0.64], 0.025, WEISS, 4)), stab([q * 0.98, 1.2, 0.64], [q * 1.65, 1.2, 0.64], 0.03, MESSING, 4)]));
    b.matt(stab([-1.75, 0.1, 0], [-1.75, 1.9, 0], 0.035, HOLZ2, 5), reihe(9, i => { const u = (i + 0.5) / 9, x = misch(-1.75, 1.7, u), y = misch(1.9, 1.15, u) + 1.5 * SIN(u * PI); return [t(feld([[-0.1, 0], [0, -0.24], [0.1, 0]]), BUNT5[i % 5], [x, y, -0.05])]; }), t(rohrform(Array.from({ length: 9 }, (_, i) => { const u = i / 8; return [misch(-1.75, 1.7, u), misch(1.9, 1.15, u) + 1.5 * SIN(u * PI), -0.05]; }), 0.018, 12, 3), WEISS));
  }
  versetzt(b, [0, Y, 0], [0, 0, 0], 1, c => {
    // 1 Hütte mit offenem Fenster
    c.matt(t(kasten(1.5, 1.6, 0.08), 0x2a66c8, [0, 0.8, -0.5]), [-1, 1].map(q => t(kasten(0.13, 1.6, 1.08), WEISS, [q * 0.72, 0.8, 0])), t(kasten(1.56, 0.52, 0.1), WEISS, [0, 0.26, 0.5]), t(kasten(1.56, 0.12, 0.1), WEISS, [0, 1.55, 0.5]), t(kasten(1.6, 0.09, 0.14), s < 9 ? TUERKIS : MESSING, [0, 0.53, 0.51]));
    c.matt(t(Kiste(1.92, 0.17, 1.3), 0xff5d6c, [0, 1.7, -0.05], [0.05, 0, 0]), [-1, 0, 1].map(i => t(kasten(0.28, 0.03, 1.32), WEISS, [i * 0.6, 1.8, -0.05], [0.05, 0, 0])));
    c.dreht(d => d[s < 10 ? 'matt' : 'glanz'](steuerrad(s < 10 ? 0.4 : 0.48, s < 10 ? HOLZ : MESSING, s < 10 ? HOLZ2 : MESSING2)), [0, 0.46, 0.68], (o, T) => { o.rotation.z = -lenkt(T) * 1.9; });
    // 2 Hupe mit rotem Gummiball, sie trötet
    if (s >= 2) c.dreht(d => { d.glanz(t(Dreh([[0.045, 0], [0.06, 0.35], [0.12, 0.62], [0.3, 0.86], [0.33, 0.9], [0.24, 0.84]], 12), MESSING, [0, 0, 0], [0, 0, 0])); d.matt(t(scheibe(0.25, 12), 0x7a3a10, [0, 0.83, 0], [-PI / 2, 0, 0])); d.dreht(e => e.matt(t(ball(0.21, 8, 6), ROT)), [0, -0.17, 0], (o, T) => { const q = Math.max(0, SIN(takt(T) * 3.1)) ** 6; o.scale.set(1 + q * 0.22, 1 - q * 0.35, 1 + q * 0.22); }); for (let i = 0; i < 2; i++) d.dreht(e => e.licht(t(torus(0.3, 0.035, 12, 3, PI * 0.8), WEISS, [0, 0, 0], [PI / 2, 0, 0])), [0, 1, 0], (o, T) => { const u = runde(T, 2.03, -0.25 + i * 0.12); o.position.y = 1 + u * 1.6; o.rotation.set(0, 0.35, 0); o.scale.setScalar(u > 0.4 ? 0.001 : 0.7 + u * 2.4); }); }, [0.28, 2.04, 0.15], (o, T) => { o.rotation.set(0.95, 0, -0.62); o.scale.setScalar(1.05 + 0.05 * Math.max(0, SIN(takt(T) * 3.1)) ** 6); });
    if (s >= 2) c.matt(stab([0.25, 1.75, 0.1], [0.36, 2.0, 0.23], 0.05, MESSING2, 5));
    // 3 Kapitän, 7 macht er Pause und der Papagei steuert
    const kapitaen = d => d.matt(bewege(mitKappe(), [0, 0, 0], [0, 0, 0], 0.72));
    if (s >= 3 && s < 7) c.dreht(kapitaen, [0, 0.07, 0.27], (o, T) => { o.rotation.z = -lenkt(T) * 0.2; o.position.x = lenkt(T) * 0.1; });
    if (s >= 7) {
      c.dreht(papagei, [0, 0.24, 0.42], (o, T) => { o.rotation.z = -lenkt(T) * 0.2; o.position.y = 0.24 + huepf(T, 3) * 0.05; o.scale.setScalar(0.84); });
      c.matt(bewege([t(kasten(0.72, 0.07, 0.62), TUERKIS, [0, 0.3, 0.12], [-0.12, 0, 0]), ...[-0.24, 0, 0.24].map((x, i) => t(kasten(0.14, 0.08, 0.95), i === 1 ? WEISS : GELB, [x, 0.72, -0.34], [0.95 - PI / 2 + 0.2, 0, 0])), ...[-1, 1].flatMap(q => [stab([q * 0.36, 0, 0.4], [q * 0.36, 1.02, -0.55], 0.04, HOLZ2, 4), stab([q * 0.36, 0, -0.4], [q * 0.36, 0.36, 0.42], 0.04, HOLZ2, 4)])], [1.28, 0.02, 0.25], [0, -0.35, 0], 0.8));
      c.dreht(d => d.matt(bewege(sitzt(), [0, 0, 0], [-0.3, 0, 0], 0.66)), [1.3, 0.26, 0.24], (o, T) => { o.rotation.set(0, -0.35, 0.05 * SIN(takt(T) * 1.4)); });
    }
    // 4 Zwei Scheibenwischer, das Wasser spritzt zur Seite
    if (s >= 4) { for (const q of [-1, 1]) c.dreht(d => d.matt(t(kasten(0.075, 0.76, 0.03), 0xff4f9a, [0, 0.38, 0]), t(kasten(0.12, 0.5, 0.03), 0xffd0e6, [0.03, 0.56, 0.02]), t(ball(0.08, 6, 4), MESSING)), [q * 0.36, 0.62, 0.6], (o, T) => { o.rotation.z = -0.95 * SIN(takt(T) * 3.4); }); for (let i = 0; i < 6; i++) { const q = i % 2 ? 1 : -1; c.dreht(d => d.licht(t(okta(0.075), 0x9fe8ff, [0, 0, 0], [0, 0, 0], [0.8, 1.35, 0.8])), [0, 0, 0], (o, T) => { const u = runde(T, 1.848, (q > 0 ? 0.25 : 0.75) + Math.floor(i / 2) * 0.06); o.position.set(q * (0.72 + u * 1.5), 1.1 + u * 1.5 - u * u * 4.2, 0.66); o.scale.setScalar(u < 0.62 ? 1.15 - u : 0.001); }); } }
    // 5 Blinker, immer einer von beiden
    if (s >= 5) for (const q of [-1, 1]) { const pfeil = g => feld([[0, 0.38], [-0.46, 0], [0, -0.38], [0, -0.16], [0.36, -0.16], [0.36, 0.16], [0, 0.16]].map(([x, y]) => [x * g - (g < 1 ? 0.01 : 0), y * g])); c.matt(t(pfeil(1), 0x9a4a12, [q * 1.12, 1.08, 0.5], [0, 0, q > 0 ? PI : 0]), stab([q * 0.76, 1.08, 0.46], [q * 0.95, 1.08, 0.46], 0.04, STAHL2, 4)); c.dreht(d => d.licht(t(pfeil(0.82), 0xffa51f, [0, 0, 0], [0, 0, q > 0 ? PI : 0])), [q * 1.12, 1.08, 0.53], (o, T) => { o.scale.setScalar(runde(T, 1.8, q > 0 ? 0.5 : 0) < 0.5 ? 1 : 0.001); }); }
    // 6 Großer Rückspiegel, das Huhn schaut hinein
    if (s >= 6) { c.matt(stab([-0.8, 1.66, 0.4], [-1.25, 1.84, 0.58], 0.045, STAHL2, 5), t(scheibe(0.44, 16), 0x9adcf5, [-1.36, 2.02, 0.62]), t(feld([[-0.3, 0.12], [-0.12, 0.34], [0.02, 0.36], [-0.34, -0.06]]), 0xd8f4ff, [-1.36, 2.02, 0.63])); c.glanz(t(torus(0.45, 0.065, 18, 4), MESSING, [-1.36, 2.02, 0.62])); c.dreht(d => d.matt(huhnkopf), [-1.33, 1.96, 0.66], (o, T) => { o.position.y = 1.96 + SIN(takt(T) * 1.7) * 0.05; o.rotation.z = SIN(takt(T) * 1.1) * 0.15; }); }
    // 8 Zwei Schornsteine
    if (s >= 8) for (const q of [-1, 1]) { c.matt(t(offen(0.23, 0.27, 1.5, 10, 3), m => m.y > 2.45 ? NACHT : m.y > 1.95 ? 0xffd23a : 0xff5d3a, [q * 0.52, 2.2, -0.72])); c.matt(t(torus(0.23, 0.04, 10, 3), NACHT, [q * 0.52, 2.95, -0.72], LIEGT)); qualm(c, q * 0.52, 3.0, -0.72, 3, puff(0.21), { hoch: 1.1, dauer: 3, ab: q > 0 ? 0.17 : 0 }); }
  });
};
// 10 Ein riesiges Steuerrad hinter dem Planeten, er legt sich mit in die Kurve
Steuerhaus.ganz = { ab: 10, schild: 1, stelle: 'hinten', bau: b => b.dreht(c => { c.matt(t(torus(4.35, 0.34, 36, 6), HOLZ), kreis(12, 1, (x, y, a, i) => [stab([x * 3.0, y * 3.0, 0], [x * 5.7, y * 5.7, 0], 0.17, HOLZ2, 6, 0.24), t(ball(0.33, 8, 6), i % 3 ? HOLZ : ROT, [x * 5.75, y * 5.75, 0])], PI / 12)); c.glanz(t(torus(4.35, 0.1, 40, 4), MESSING, [0, 0, 0.32]), t(torus(3.55, 0.1, 36, 4), MESSING), kreis(12, 4.35, (x, y) => [t(okta(0.2), MESSING, [x, y, 0.38])], 0)); }, [0, 0, -2.4], (o, T) => { o.rotation.z = -lenkt(T) * 0.55; }), regung: (o, T, k) => { const a = -lenkt(T) * k; o.rotation.set(0, 0, a * 0.13); o.position.set(-a * 0.16, 0, 0); } };

// ---------- Sternenanker ----------
// Nullpunkt ist die Öse, der Anker hängt darunter. g: Größe
const anker = (g, f, spitze) => bewege([stab([0, -0.08, 0], [0, -1.5, 0], 0.115, f, 6), t(torus(0.17, 0.06, 10, 4), spitze, [0, 0.08, 0]), stab([-0.42, -0.36, 0], [0.42, -0.36, 0], 0.085, spitze, 6), ...[-1, 1].map(q => t(ball(0.12, 6, 4), spitze, [q * 0.45, -0.36, 0])), t(torus(0.72, 0.12, 14, 5, PI * 0.86), f, [0, -0.86, 0], [0, 0, PI * 1.07]), ...[-1, 1].map(q => t(new THREE.ConeGeometry(0.27, 0.46, 4), spitze, [q * 0.75, -0.94, 0], [0, 0, q * -0.18], [1, 1, 0.5]))], [0, 0, 0], [0, 0, 0], g);
const OESE = [-0.1, 2.42, 0.1], HAKEN = [1.42, 3.62, -0.5], amSeil = u => [misch(OESE[0], HAKEN[0], u), misch(OESE[1] + 0.2, HAKEN[1], u) - 0.22 * SIN(u * PI), misch(OESE[2], HAKEN[2], u)];
const ruck = T => SIN(takt(T) * 1.7) * 0.06 + Math.max(0, SIN(takt(T) * 0.85)) ** 8 * 0.09;
const gesicht = (g, y = 0, z = 0.13) => [augen(0.24 * g, 0.12 * g + y, z, 0.13 * g, 0.1, 9), t(halbrund(0.17 * g, 0, 9), 0x8a2030, [0, -0.08 * g + y, z + 0.02]), [-1, 1].map(q => t(scheibe(0.075 * g, 7), 0xff9a5a, [q * 0.42 * g, -0.06 * g + y, z + 0.01]))];
const arm = (c, q) => c.dreht(d => { d.matt(stab([0, 0, 0], [q * 0.62, -0.1, 0], 0.16, GELB, 6, 0.17)); d.dreht(e => e.matt(t(ball(0.3, 9, 6), 0xffdc55)), [q * 0.34, 0.1, 0], (o, T) => { o.scale.setScalar(0.85 + 0.35 * (0.5 + 0.5 * SIN(takt(T) * 3.4))); }); d.dreht(e => e.matt(stab([0, 0, 0], [-q * 0.02, 0.62, 0.02], 0.17, GELB, 6, 0.13), t(ball(0.23, 8, 5), 0xffdc55, [-q * 0.03, 0.76, 0.04]), t(torus(0.14, 0.06, 9, 4), ROT, [-q * 0.02, 0.5, 0.02], LIEGT)), [q * 0.62, -0.1, 0], (o, T) => { o.rotation.z = q * (0.3 + 0.4 * SIN(takt(T) * 3.4)); }); }, [q * 0.62, 0.05, 0.05], (o, T) => { o.rotation.z = q * (0.25 + 0.1 * SIN(takt(T) * 3.4)); });
export const Sternenanker = (b, s) => {
  // 1 Seil, 2 goldene Kette
  if (s < 2) b.matt(t(rohrform([0, 0.25, 0.5, 0.75, 1].map(amSeil), 0.075, 14, 5), m => Math.floor(m.x * 9 + m.y * 9) % 2 ? 0xe9b872 : 0xc98a45)); else b.glanz(reihe(8, i => { const p = amSeil((i + 0.4) / 8); return [t(torus(0.155, 0.055, 9, 4), i % 2 ? MESSING : 0xffd76a, p, [i % 2 ? 1.15 : 0, i % 2 ? 0.5 : 0, 0.75], [1.25, 0.85, 1])]; }));
  b.matt(t(Rohr(0.3, 0.36, 0.2, 10), DSTAHL, HAKEN, [0.35, 0, -0.75]), t(torus(0.2, 0.06, 10, 4), ROT, [HAKEN[0] - 0.12, HAKEN[1] - 0.12, HAKEN[2] + 0.05], [0, 0, 0]));
  // Der Anker, ab 3 hakt er in der Spitze eines Sterns
  b.dreht(c => {
    const G = s < 3 ? 1.32 : 1.02; c[s < 2 ? 'matt' : 'glanz'](anker(G, s < 2 ? 0x5d74b8 : 0x4d78d8, s < 2 ? STAHL : MESSING));
    if (s >= 3) c.dreht(d => { d.matt(stern(1.02, GELB, 0.34, 0.56)); d.matt(gesicht(1, -0.02, 0.2)); if (s >= 10) d.matt([-1, 1].map(q => t(scheibe(0.2, 10), NACHT, [q * 0.23, 0.11, 0.36])), t(kasten(0.72, 0.07, 0.04), NACHT, [0, 0.24, 0.35]), [-1, 1].map(q => t(feld([[-0.1, 0.02], [0.02, 0.12], [0.06, 0.1], [-0.07, -0.02]]), 0x9adcf5, [q * 0.23, 0.12, 0.37]))); if (s >= 8) { d.matt(t(kasten(0.66, 0.14, 0.44), ROT, [0, 0.4, 0]), t(feld([[0, 0.05], [0.3, 0.16], [0.26, 0.0], [0.34, -0.14], [0, -0.05]]), ROT, [0.3, 0.4, 0.1], [0, 0, -0.35])); for (const q of [-1, 1]) arm(d, q); } }, [0.42, -1.92, 0.12], (o, T) => { o.rotation.z = -0.1 + ruck(T) * 2.4; o.scale.setScalar(1 + ruck(T) * 0.4); });
    // 5 Krake auf dem Anker
    if (s >= 5) {
      c.dreht(d => { d.matt(t(ball(0.42, 10, 7), 0xff7ac0, [0, 0.36, 0], [0, 0, 0], [1, 1.12, 0.95]), [[-0.2, 0.6, 0.3], [0.16, 0.68, 0.27], [0.3, 0.42, 0.28]].map(p => t(ball(0.07, 6, 3), 0xffc2e2, p)), augen(0.17, 0.3, 0.36, 0.125, 0.12, 8), t(torus(0.07, 0.025, 7, 3), 0x9a2a68, [0, 0.12, 0.41])); }, [-0.02, -0.3, 0.2], (o, T) => { o.scale.set(1 - 0.04 * SIN(takt(T) * 3), 1 + 0.05 * SIN(takt(T) * 3), 1); });
      c.matt([[-0.3, -0.7, 0.05], [0.25, -0.75, -0.05]].map(([x, y, w], i) => t(rohrform([[x * 0.6, -0.25, 0.25], [x * 1.5, -0.42, 0.26], [x * 0.6, -0.62, 0.22], [-x * 0.7, -0.74, 0.14], [-x * 0.3, -0.92, 0.2 + w]], 0.075, 9, 5), 0xff7ac0)));
      for (const q of [-1, 1]) for (let i = 0; i < 2; i++) c.dreht(d => d.matt(t(rohrform([[0, 0, 0], [q * 0.3, -0.1, 0.05], [q * 0.52, 0.06, 0.08], [q * 0.62, 0.32, 0.05], [q * 0.5, 0.42, 0.05]], 0.07, 9, 5), i ? 0xff9ad0 : 0xff7ac0)), [q * 0.24, -0.2 - i * 0.12, 0.2 + i * 0.06], (o, T) => { o.rotation.z = q * (i ? -0.55 : 0.1) + 0.22 * SIN(takt(T) * 2.6 + i * 2 + q); });
    }
  }, OESE, (o, T) => { o.rotation.z = -0.22 + ruck(T); });
  // 10 Sonnenschirm für den Kraken
  if (s >= 10) b.dreht(c => c.matt(stab([0, 0, 0], [0, 1.35, 0], 0.04, WEISS, 5), t(new THREE.ConeGeometry(0.85, 0.42, 10, 1, true), m => [GELB, 0xff5d8a][Math.floor((Math.atan2(m.z, m.x) + PI) / VOLL * 10) % 2], [0, 1.4, 0]), t(ball(0.07, 6, 4), WEISS, [0, 1.64, 0])), [-0.62, 1.95, 0.35], (o, T) => { o.rotation.set(0.3, 0, 0.32 + ruck(T) * 1.4); });
  // 4 Lichter an der Kette, eins nach dem anderen
  if (s >= 4) { const L = [0.08, 0.26, 0.44, 0.62, 0.8, 0.96]; L.forEach((u, i) => { const p = amSeil(u); b.dreht(c => { c.licht(t(ball(0.13, 7, 5), BUNT5[i % 5], [0, -0.2, 0], [0, 0, 0], [1, 1.25, 1])); c.matt(t(Rohr(0.06, 0.08, 0.09, 6), DSTAHL, [0, -0.02, 0])); }, [p[0], p[1] - 0.12, p[2] + 0.1], (o, T) => { const v = Math.max(0, COS(takt(T) * 3.2 - i * 1.05)) ** 3; o.scale.setScalar(0.85 + 0.55 * v); }); }); }
  // 6 Taucher mit Kupferhelm klettert an der Kette
  if (s >= 6) {
    b.dreht(c => { c.matt(bewege(wicht(KUEKEN), [0, 0, 0], [0, 0, 0], 0.6), [-1, 1].map(q => t(feld([[-0.07, 0], [0.07, 0], [0.15, -0.34], [0, -0.29], [-0.15, -0.34]]), TUERKIS, [q * 0.16, 0.1, 0.2], [0.35, 0, q * 0.4]))); c.glanz(t(torus(0.27, 0.07, 14, 4), KUPFER, [0, 0.69, 0.24]), t(new THREE.SphereGeometry(0.42, 12, 7, 0, VOLL, 0, 1.15), KUPFER, [0, 0.68, 0.02]), t(offen(0.42, 0.42, 0.3, 12), KUPFER, [0, 0.7, -0.12], [0, 0, 0], [1, 1, 0.75]), [0, 1, 2, 3, 4, 5].map(i => t(okta(0.05), MESSING, [COS(i * 1.047) * 0.27, 0.69 + SIN(i * 1.047) * 0.27, 0.32])), t(torus(0.33, 0.07, 12, 4), MESSING, [0, 0.42, 0.02], LIEGT)); }, [0.75, 2.75, 0.3], (o, T) => { const u = 0.5 + 0.5 * SIN(takt(T) * 0.9), p = amSeil(0.3 + u * 0.3); o.position.set(p[0] + 0.32, p[1] - 0.85 + huepf(T, 4) * 0.04, p[2] + 0.42); o.rotation.z = -0.15 + 0.08 * SIN(takt(T) * 4); });
    for (let i = 0; i < 4; i++) b.dreht(c => c.licht(t(torus(0.1, 0.022, 9, 3), 0xc8f4ff), t(scheibe(0.03, 5), 0xffffff, [0.04, 0.04, 0.01])), [1.2, 3, 0.7], (o, T) => { const u = runde(T, 2.6, i / 4); o.position.set(1.12 + 0.1 * SIN(u * 9 + i), 2.75 + u * 1.5, 0.75); o.scale.setScalar(Math.max(0.001, Math.min(1, u * 6, (1 - u) * 6)) * (0.7 + u * 0.9)); });
  }
  // 7 Zweiter Anker, 9 fängt er einen Kometen
  if (s >= 7) b.dreht(c => {
    c.glanz(anker(0.86, 0xff8a3a, MESSING), reihe(3, i => [t(torus(0.13, 0.045, 8, 4), i % 2 ? MESSING : 0xffd76a, [0.14 + i * 0.17, 0.2 + i * 0.05, 0], [i % 2 ? 1.2 : 0, 0, 0.3], [1.25, 0.85, 1])]));
    if (s >= 9) c.dreht(d => { d.matt(t(ball(0.46, 10, 7), 0x8fe0ff), augen(0.17, 0.08, 0.37, 0.13, 0.05, 8), t(torus(0.1, 0.03, 8, 3), 0x1f4f9a, [0, -0.17, 0.44])); d.licht([[0, 0x4fb4ff, 1.35, 0.42], [1, 0xbff0ff, 1.05, 0.28], [2, 0xffffff, 0.75, 0.14]].map(([i, f, l, h]) => t(feld([[0, h], [-l * 0.5, h * 0.9], [-l, h * 1.5], [-l * 0.72, h * 0.3], [-l * 1.1, -h * 0.2], [-l * 0.6, -h * 0.6], [0, -h]]), f, [-0.12, 0, -0.1 + i * 0.03]))); }, [-0.35, -1.3, 0.24], (o, T) => { o.rotation.z = -0.95 + 0.26 * SIN(takt(T) * 6.5); o.position.y = -1.3 + 0.06 * SIN(takt(T) * 11); });
  }, [-1.05, 2.4, -0.1], (o, T) => { o.rotation.z = -0.06 + ruck(T + 0.9) * (s < 9 ? 1.2 : 2); });
};
// 10 Hängematte zwischen zwei Sternen, darin schaukelt der ganze Planet
const TUCH = [TUERKIS, 0xffffff, GELB, 0xff7ab8, 0xffffff];
Sternenanker.ganz = {
  ab: 10, stelle: 'unten', regung: (o, T, k) => { const a = SIN(takt(T) * 1.25) * k; o.rotation.set(0, 0, a * 0.075); o.position.set(a * 0.22, Math.abs(a) * 0.05, 0); },
  bau: b => {          // Vorne reicht das Tuch weit am Planeten hoch, sonst sieht man es nicht
    const r = 3.24, ende = [5.35, 1.95], an = Math.atan2(ende[1], ende[0]), weg = Math.hypot(...ende), tau = an - Math.acos(r / weg), n = 40, bogen = (PI + 2 * tau) * r, gerade = Math.sqrt(weg * weg - r * r), ganz = bogen + 2 * gerade;
    const ort = u => { const l = u * ganz, q = l < gerade ? -1 : 1, d = q < 0 ? l : ganz - l; if (d < gerade) { const v = d / gerade; return [q * misch(ende[0], COS(tau) * r, v), misch(ende[1], SIN(tau) * r, v), 0]; } const a = PI - tau + (l - gerade) / r; return [COS(a) * r, SIN(a) * r, 1]; };
    const breit = u => 0.22 + 2.76 * SIN(Math.min(1, Math.max(0, u)) * PI) ** 1.5, auf = (u, w) => { const [x, y] = ort(u), z = w * breit(u), k = Math.sqrt(Math.max(0.1, 1 - (z / r) ** 2)), m = weich(0.12, 0.35, Math.min(u, 1 - u)); return [x * misch(1, k, m), y * misch(1, k, m) + (1 - m) * 0.12 * w * w, z]; };
    const W = [-0.35, 0.1, 0.45, 0.75, 1], D = []; for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const A = auf(i / n, W[j]), B = auf((i + 1) / n, W[j]), C = auf((i + 1) / n, W[j + 1]), E = auf(i / n, W[j + 1]); D.push([A, B, C], [A, C, E]); } let z = -1;
    b.matt(t(Dreiecke(D), () => { z++; return TUCH[Math.floor(z / 8 / 2) % 5]; })); b.glanz(t(rohrform(Array.from({ length: 21 }, (_, i) => auf(i / 20, 1.01)), 0.075, 40, 4), MESSING));
    b.matt(reihe(26, i => { const u = 0.2 + i / 25 * 0.6, [x, y, w] = auf(u, 1.02); return [t(feld([[-0.11, 0], [0, -0.24], [0.11, 0]]), i % 2 ? MESSING : 0xffe27a, [x, y - 0.03, w + 0.08], [-0.2, 0, 0])]; }), [-1, 1].map(q => [t(Kugel(0.2, 1), HOLZ2, [q * ende[0], ende[1], 0])]));
    for (const q of [-1, 1]) b.dreht(c => { c.matt(stern(1.05, q < 0 ? GELB : 0xffb13a, 0.36, 0.56), gesicht(1.05, -0.02, 0.21)); }, [q * 5.5, 2.35, 0.05], (o, T) => { o.rotation.z = q * -0.2 + 0.1 * SIN(takt(T) * 2.5 + q); });
  }
};
