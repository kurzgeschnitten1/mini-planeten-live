// Zeitalter 20, Galaxie: Spiralarme, Weltentor, Himmelsuhr, Urknallkanone. Spiralarme und Himmelsuhr umgeben den ganzen Planeten (Mitte 0/0/0, Halbmesser 3), Tor und Kanone stehen in der Reihe
// unter dem Planeten (aussen.js), dort ist 0/0/0 die Mitte des Bodens. Vorne ist +z
import { THREE, PI, t, Kiste, Kugel, Rohr, Dreh, Dreiecke, palme, raketeTeile, bewege } from '../bausteine.js';
import { kasten } from '../grundlagen.js';
import { klemm, misch, weich } from '../huhn.js';
import { wicht, punkt, zylinder, KUEKEN, aufKopf } from '../figuren.js';
import { feld, los } from '../zutaten.js';
import { FUNKEL, stern, sternform, funkelt } from '../welten/helfer.js';
import { lichtpunkt } from './alter19.js';
import { ROT, GELB, ORANGE, DUNKEL, TUERKIS, ROSA, AUGE, BUNT5, wort, versetzt, kreis, reihe, offen, tuete, ball, scheibe, stab, augen, runde, VOLL, LIEGT, torus, okta, takt, huepf, halbrund, korona, tint } from './hilfe.js';

const SIN = Math.sin, COS = Math.cos, mod = (x, m) => ((x % m) + m) % m, plopp = u => u <= 0 ? 0 : u >= 1 ? 1 : 1 - (1 - u) ** 3 * COS(u * 7);
const GOLD = 0xffc02e, GOLD2 = 0xd98a1f, HELL = 0xfff3b0, NACHT = 0x232a86, HOLZ = 0x9a5a34;

// ---------- Spiralarme ----------
const armort = (a0, r0, r1, dreh, u, seit = 0, z = 0) => { const a = a0 + u * dreh, r = misch(r0, r1, u ** 0.85) + seit; return [COS(a) * r, SIN(a) * r, z]; };
// Kleiner Stern: in der Mitte hell, nach außen weich. Nur für den Stoff schein
const sternchen = (x, y, z, r, f) => { const g = t(scheibe(r, 6), f), p = g.attributes.position, c = g.attributes.color; for (let i = 0; i < p.count; i++) { const k = Math.hypot(p.getX(i), p.getY(i)) < r * 0.5 ? 1 : 0; c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); } return g.translate(x, y, z); };
// Ein Arm aus leuchtendem Gas und Sternen: in der Mitte hell, zu beiden Rändern weich, innen ein dunkler Staubstreifen. [f, h]: Farbe außen und in der Mitte, sterne: wie viele, r: wie groß. Nur für den Stoff schein
const FA = new THREE.Color(), FB = new THREE.Color(), FC = new THREE.Color(0x5a3ad0);
const gasarm = (a0, r0, r1, dreh, breit, [f, h], { n = 26, m = 6, ab = 0, sterne = 44, r = 0.088, hell = 1.5 } = {}) => {
  const ort = (i, j) => { const u = i / n, v = j / m * 2 - 1, a = a0 + u * dreh, q = misch(r0, r1, u ** 0.85), w = breit * (0.35 + 0.65 * Math.sin(PI * Math.min(1, 0.12 + u * 0.95))) * (1 + 0.16 * SIN(i * 1.7 + ab * 2)); return [COS(a) * (q + v * w), SIN(a) * (q + v * w), 0]; };
  const farbe = (i, j) => { const u = i / n, v = j / m * 2 - 1, k = hell * (1 - v * v) ** 1.5 * Math.min(1, u * 6) * (1 - u) ** 0.8 * (0.72 + 0.28 * SIN(i * 1.1 + j * 2.3 + ab)) * (Math.abs(v + 0.33) < 0.1 ? 0.62 : 1); FA.set(f).lerp(FC, u * 0.5).lerp(FB.set(h), Math.max(0, 1 - Math.abs(v) * 2.1) * 0.75 * (1 - u * 0.5)).multiplyScalar(k); return [FA.r, FA.g, FA.b]; };
  const ecken = [], toene = []; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) for (const [p, q] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { ecken.push(ort(i + p, j + q)); toene.push(...farbe(i + p, j + q)); }
  const g = t(Dreiecke(ecken), 0xffffff); g.attributes.color.array.set(toene);
  return [g, ...reihe(sterne, k => { const u = (k + 0.5) / sterne, a = a0 + u * dreh + (los(k * 5 + ab) - 0.5) * 0.1, e = los(k * 3 + ab) + los(k * 7 + ab + 2) - 1, q = misch(r0, r1, u ** 0.85) + e * breit * 1.1; return sternchen(COS(a) * q, SIN(a) * q, 0.05 + (los(k + 4) - 0.4) * 0.4, r * (0.5 + 1.1 * los(k + ab * 9) ** 2), [0xffffff, tint(f, 0xffffff, 0.6), 0xffe8c0][k % 3]); })];
};
// Die Scheibe der Galaxie liegt schräg um den Planeten, vorne tiefer als hinten, und dreht sich langsam
const LAGE = [-0.82, 0.12, 0], galaxie = (b, bau, v = -0.13) => b.dreht(c => c.dreht(bau, [0, 0, 0], (o, T) => { o.rotation.z = takt(T) * v; }), [0, 0, 0], o => { o.rotation.set(...LAGE); });
const ARMF = [[0xff3f9e, 0xffd0ec], [0x1fa8ff, 0xd4f4ff], [0xff8a1e, 0xffe6b0], [0x7a4aff, 0xded0ff]], WINKEL = [0.5, 0.5 + PI, 0.5 + PI / 2, 0.5 + PI * 1.5];
const mass = s => s < 8 ? [4.75, 6.35, 2.2, 1.0] : [4.75, 7.2, 2.75, 1.2];
const surfer = (c, i) => { c.matt(t(ball(0.5, 10, 5), [0xff4f93, 0x2fd0c0, 0xffc928][i], [0, 0, 0], [0, 0, 0], [1.75, 0.55, 0.14]), t(kasten(1.5, 0.08, 0.05), 0xffffff, [0, 0, 0.06]), bewege(raketeTeile([0xffffff, 0xfff0c8, 0xe6f0ff][i], [ROT, 0x7a4ae0, ORANGE][i]), [0.02, 0, 0.55], [PI / 2, 0, 0], 0.18), [0, 1, 2].map(k => t(Kugel(0.17 - k * 0.03, 0), 0xffffff, [-0.85 - k * 0.22, (k - 1) * 0.16, 0.08]))); };
export const Spiralarme = (b, s) => {
  const n = s < 2 ? 1 : s < 6 ? 2 : 4, [R0, R1, D, W] = mass(s), bunt = s < 10;
  galaxie(b, c => {
    for (let i = 0; i < n; i++) {
      const a = WINKEL[i], [f, h] = bunt ? ARMF[i] : [0xcfd4ff, 0xffffff];
      c.schein(gasarm(a, R0, R1, D, W * 0.95, [f, h], { ab: i, hell: bunt ? 1.5 : 0.35, sterne: s < 6 ? 80 : s < 10 ? 40 : 30 }));
      [0.2, 0.52, 0.86].forEach((u, k) => { const [x, y] = armort(a, R0, R1, D, u, (k - 1) * 0.25); c.dreht(d => lichtpunkt(d, 0.34 - k * 0.06, k % 2 ? 0x8fb8ff : 0xffc070, 0, false), [x, y, 0.16], (o, T) => { o.scale.setScalar(1 + 0.16 * SIN(takt(T) * 2 + k * 2 + i)); }); });
      // 4 Rosa Sternenstaub: leuchtende Wolken, in denen neue Sterne entstehen
      if (s >= 4) c.schein([0.13, 0.42, 0.7].map((u, k) => { const [x, y] = armort(a, R0, R1, D, u, (k % 2 ? -0.3 : 0.3)); return [[0, 0, 0.62], [0.42, 0.14, 0.44], [-0.38, 0.16, 0.4]].map(([p, q, g], j) => korona(0.01, g * (1.15 - k * 0.14), j ? 0xa83a78 : 0xd85a98, 1.5, 9, j ? 1 : 2).translate(x + p, y + q, 0.12 + j * 0.02)).concat([sternchen(x, y, 0.2, 0.1, 0xffffff), sternchen(x + 0.3, y + 0.16, 0.2, 0.07, 0xffe0f0), sternchen(x - 0.26, y + 0.1, 0.2, 0.08, 0xffe0f0)]); }));
      // 5 Blaue Riesensterne
      if (s >= 5) [0.3, 0.66].slice(0, s < 6 || i < 2 ? 2 : 1).forEach((u, k) => { const p = armort(a, R0, R1, D, u, k ? 0.2 : -0.15, 0.24); c.dreht(d => lichtpunkt(d, 0.72, 0x3f8cff, 0, false), p, (o, T) => { o.scale.setScalar(1 + 0.14 * SIN(takt(T) * 2.4 + k * 2 + i)); }); });
    }
    if (s >= 10) c.schein(reihe(40, i => { const a = i / 40 * VOLL, r = 4.45 + los(i) * 0.5; return sternchen(COS(a) * r, SIN(a) * r, 0.2, 0.06 + 0.07 * los(i + 5), i % 2 ? 0xffffff : 0xffe0a0); }));
  });
  // 3 Goldener Kern: eine große Kugel, die hinter dem Planeten hervorschaut
  if (s >= 3) { b.dreht(c => { c.plasma(t(ball(3.95, 26, 14), m => SIN(m.x * 1.1 + m.y * 1.6) > 0.55 ? 0xffd070 : m.y > 1.6 ? 0xffb848 : 0xf09a30)); }, [-0.75, -0.1, -4.9], (o, T) => { o.rotation.set(0.1, 0.12 * SIN(takt(T) * 0.5), 0.3 * SIN(takt(T) * 0.3)); }); b.schein(korona(3.7, 4.85, 0xe08a30, 1.4, 36, 4).translate(-0.75, -0.1, -4.9)); }
  // 7 Raketen surfen auf den Armen
  if (s >= 7) b.dreht(c => { for (let i = 0; i < 3; i++) c.dreht(d => surfer(d, i), [0, 0, 0], (o, T) => { const a = -takt(T) * 0.34 + i * 2.094 + 0.9, r = 5.75 + 0.35 * SIN(takt(T) * 0.9 + i * 2); o.position.set(COS(a) * r, SIN(a) * r, 0.42 + 0.14 * SIN(takt(T) * 2.6 + i)); o.rotation.set(0.12 * SIN(takt(T) * 2.1 + i), 0.16 * SIN(takt(T) * 1.7 + i * 2), a - PI / 2); o.scale.setScalar(1.12); }); }, [0, 0, 0], o => { o.rotation.set(...LAGE); });
  // 9 Rechts oben dreht sich eine kleine zweite Galaxie
  if (s >= 9) b.dreht(c => c.dreht(d => { d.schein([0, PI].map((a, i) => gasarm(a, 0.25, 1.5, 3.6, 0.34, i ? [0x20c8b0, 0xd0fff4] : [0xffa020, 0xffecc0], { n: 16, m: 4, ab: i, sterne: 22, r: 0.07 })), korona(0.01, 0.95, 0xff9a60, 1.7, 18, 4)); d.licht(t(ball(0.17, 10, 7), 0xfff0d8)); }, [0, 0, 0], (o, T) => { o.rotation.z = -takt(T) * 0.8; }), [4.9, 4.7, -2.2], o => { o.rotation.set(-0.5, -0.35, 0); });
};
// 10 Die Arme tragen die Farbe der Person. Sie ergibt sich aus dem Namen und bleibt immer dieselbe
const HAUSFARBEN = [[0xff2f86, 0xffb0d4], [0xff7a1f, 0xffd9a0], [0xffcf1f, 0xfff6b8], [0x3fdc6a, 0xd2ffd0], [0x14d6d0, 0xc8fffa], [0x3f8cff, 0xcfe6ff], [0x9a55ff, 0xe6d2ff], [0xff4fe0, 0xffd0fa]];
Spiralarme.mitNamen = { ab: 10, bau: (b, name) => { let h = 7; for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 9973; const [f, hell] = HAUSFARBEN[h % 8], [R0, R1, D, W] = mass(10); galaxie(b, c => c.schein(WINKEL.map((a, i) => gasarm(a, R0, R1, D, W * 1.05, [f, hell], { ab: i, sterne: 14, hell: 1.6 })))); } };

// ---------- Weltentor ----------
// Alle 4,2 Sekunden geht die Tür auf, jedes Mal steht jemand anderes dahinter. Beim Ankommen der Kamera geht sie gerade auf
const DAUER = 4.2, tuer = (T, ab = 0) => { const z = mod(takt(T) + 1.1 + ab, DAUER); return weich(0, 0.45, z) * (1 - weich(3.35, 3.8, z)); }, wer = T => Math.floor((takt(T) + 1.1) / DAUER);
const drueben = (w, h) => [t(feld([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]]), 0xff9ad0), t(scheibe(w * 0.42, 14), 0xffd06a, [0, h * 0.45, 0.004], [0, 0, 0], [1, 1.5, 1]), t(scheibe(w * 0.25, 12), 0xfff6c0, [0, h * 0.45, 0.008], [0, 0, 0], [1, 1.5, 1])];
// Türblatt, das Scharnier ist links bei x = 0
const blatt = (w, h, f, g) => [t(kasten(w, h, 0.07), f, [w / 2, h / 2, 0]), [[0.3, 0.27], [0.7, 0.27]].map(([x, y]) => t(kasten(w * 0.3, h * 0.34, 0.02), g, [x * w, y * h, 0.04])), t(scheibe(w * 0.26, 12), g, [w / 2, h * 0.72, 0.042]), t(scheibe(w * 0.19, 12), 0xfff3b0, [w / 2, h * 0.72, 0.05]), t(ball(w * 0.07, 7, 5), GOLD, [w * 0.88, h * 0.47, 0.08])];
const glocke = (r, f = GOLD) => [t(Dreh([[0.95, 0], [0.82, 0.2], [0.6, 0.62], [0.5, 1.0], [0.3, 1.24], [0, 1.32]].map(([x, y]) => [x * r, (y - 1.32) * r]), 10), f), t(torus(0.92 * r, 0.09 * r, 12, 4), GOLD2, [0, -1.3 * r, 0], LIEGT), t(ball(0.22 * r, 7, 5), GOLD2, [0, -1.42 * r, 0])];
const brille = (x, y, z, r, f) => [-1, 1].map(q => [t(torus(r, r * 0.2, 9, 3), f, [q * x, y, z])]).concat([[stab([-x + r, y, z], [x - r, y, z], r * 0.16, f, 4)]]);
const GAESTE = {
  kaktus: c => c.matt(t(ball(0.3, 8, 6), 0x3fb45a, [0, 0.62, 0], [0, 0, 0], [1, 1.9, 1]), [-1, 1].map(q => [t(ball(0.12, 6, 4), 0x4fc86a, [q * 0.38, 0.62 + q * 0.08, 0], [0, 0, 0], [1.4, 0.8, 0.9]), t(ball(0.11, 6, 4), 0x4fc86a, [q * 0.47, 0.78 + q * 0.08, 0], [0, 0, 0], [0.85, 1.6, 0.85])]), [0, 1, 2, 3, 4].map(i => t(Kugel(0.09, 0), 0xff6fb0, [COS(i * 1.257) * 0.1, 1.23, SIN(i * 1.257) * 0.1])), t(ball(0.07, 6, 4), GELB, [0, 1.27, 0]), [-1, 1].map(q => t(scheibe(0.12, 8), AUGE, [q * 0.13, 0.86, 0.3], [0, 0, 0], [1.1, 0.8, 1])), t(kasten(0.1, 0.03, 0.02), AUGE, [0, 0.89, 0.3]), t(halbrund(0.13, 0), 0x8a1f3a, [0, 0.66, 0.31])),
  oma: c => c.matt(wicht(KUEKEN, false), t(offen(0.36, 0.5, 0.62, 9), 0x7a6a8c, [0, 0.36, 0]), aufKopf(reihe(9, i => { const a = (i % 3 - 1) * 0.75, h = Math.floor(i / 3); return t(offen(0.1, 0.1, 0.3, 6), i % 2 ? 0xff6fb0 : 0x35d0e0, [SIN(a) * 0.5, 1.48 + COS(a) * 0.13 - h * 0.02, 0.2 - h * 0.25], [0, 0, PI / 2]); }))),
  krokodil: c => { c.matt(t(ball(0.36, 8, 5), 0x3fae5a, [0, 0.42, -0.1], [0, 0, 0], [1, 1.2, 0.9]), t(Kiste(0.56, 0.2, 0.8, 0.07), 0x4fc46a, [0, 0.98, 0.18]), t(Kiste(0.5, 0.1, 0.72, 0.04), 0x9be08a, [0, 0.76, 0.16], [0.16, 0, 0]), [-1, 1].flatMap(q => [0.1, 0.3, 0.5].map(z => t(tuete(0.055, 0.13, 4), 0xffffff, [q * 0.23, 0.86, z], [PI, 0, 0]))), [-1, 1].map(q => [t(ball(0.12, 7, 5), 0xffffff, [q * 0.16, 1.16, 0.0]), t(scheibe(0.06, 7), AUGE, [q * 0.16, 1.18, 0.12])]), t(tuete(0.3, 0.62, 9), 0x2fc4e0, [0.05, 1.42, -0.12], [0, 0, -0.35]), t(torus(0.27, 0.06, 9, 3), 0xfff3d6, [0, 1.2, -0.12], LIEGT), t(ball(0.09, 6, 4), 0xfff3d6, [0.18, 1.72, -0.12])); },
  flausch: c => c.matt(t(Kugel(0.42, 1), 0xff8fd0, [0, 0.52, 0]), kreis(7, 0.36, (x, y, a, i) => [t(Kugel(0.16, 0), i % 2 ? 0xffa8de : 0xff7ac4, [x, 0.52 + y, 0.02], [i, i, 0])]), [-1, 1].map(q => [stab([q * 0.14, 0.88, 0], [q * 0.26, 1.18, 0], 0.025, 0x9a55ff, 4), t(ball(0.08, 6, 5), 0xffe14d, [q * 0.26, 1.22, 0]), t(ball(0.11, 6, 4), 0x9a55ff, [q * 0.17, 0.08, 0.1], [0, 0, 0], [1, 0.6, 1.4])]), augen(0.15, 0.6, 0.36, 0.13, 0.05, 9), t(halbrund(0.12, 0), 0x8a1f5a, [0, 0.43, 0.43])),
  fisch: c => c.matt(t(ball(0.42, 10, 7), m => Math.floor((m.z + 1) / 0.17) % 2 ? 0xff8a2f : 0xffc83a, [0, 0.72, 0.05], [0, 0, 0], [0.86, 1.12, 1.15]), t(torus(0.13, 0.065, 9, 5), 0xff4f7a, [0, 0.55, 0.52], [0.1, 0, 0], [1.25, 0.85, 1]), t(scheibe(0.12, 9), 0x7a1838, [0, 0.55, 0.51]), augen(0.2, 0.88, 0.39, 0.16, 0.05, 10), [-1, 1].map(q => t(feld([[0, 0.12], [0.42, 0.3], [0.36, 0], [0.42, -0.22], [0, -0.1]]), 0xe8344e, [q * 0.32, 0.62, 0.05], [0, q > 0 ? -0.4 : PI + 0.4, 0])), t(feld([[-0.2, 0], [0.2, 0], [0.34, 0.3], [0, 0.16], [-0.34, 0.3]]), 0xe8344e, [0, 0.72, -0.52]), bewege(zylinder(0x3a2a78, 0x35d0e0), [0, 1.0, 0.02], [0, 0, 0.12], 0.5)),
  planet: c => { c.matt(t(ball(0.44, 11, 7), m => m.y > 0.28 ? 0xffffff : SIN(m.x * 9 + 1) + COS(m.z * 9 + m.y * 5) > 0.35 ? 0x3a78a8 : 0x5f9a55, [0, 0.6, 0])); c.glanz(t(offen(0.24, 0.2, 0.12, 8), GOLD, [0, 1.06, 0]), kreis(5, 0.22, (x, z) => [t(tuete(0.06, 0.16, 4), GOLD, [x, 1.18, z])])); }
};
export const Weltentor = (b, s) => {
  const rx = s < 4 ? 1.0 : s < 8 ? 1.5 : 2.3, rz = s < 6 ? 0.8 : 1.05, W = 1.04, H = 1.9;
  // Ein kleiner Felsen, der im All schwebt
  b.matt(t(Rohr(1, 0.94, 0.16, 18), m => m.y > 0.03 ? 0x9f86f2 : 0x6a4fc8, [0, -0.08, 0], [0, 0, 0], [rx, 1, rz]), t(offen(0.94, 0.3, 0.5, 10), m => m.y > -0.05 ? 0x5a3fae : 0x442f92, [0, -0.41, 0], [0, 0.2, 0], [rx, 1, rz]), t(okta(0.3), 0x5a3fae, [0, -0.62, 0], [0, 0.4, 0], [rx * 0.8, 1, rz * 0.8]), kreis(7, 1, (x, z, a, i) => [t(okta(0.09 + (i % 3) * 0.03), [0xff9ad8, 0x8ff0ff, 0xffe14d][i % 3], [x * rx * 0.86, 0.05, z * rz * 0.86], [0, i, 0], [1, 1.6, 1])], 0.4));
  // 1 Tür mit Rahmen aus Holz, 2 breiter Rahmen aus Gold
  b.licht(bewege(drueben(W, H).flat(9), [0, 0, -0.1])); b.matt(t(kasten(W + 0.12, H + 0.1, 0.05), 0x3a2a78, [0, H / 2, -0.2]));
  if (s < 2) b.matt([-1, 1].map(q => t(kasten(0.13, H + 0.12, 0.2), HOLZ, [q * (W / 2 + 0.06), H / 2, -0.05])), t(kasten(W + 0.36, 0.15, 0.24), HOLZ, [0, H + 0.08, -0.05]));
  else { b.glanz([-1, 1].map(q => [t(Kiste(0.24, H + 0.1, 0.3, 0.05), GOLD, [q * (W / 2 + 0.12), H / 2, -0.05]), t(Kiste(0.36, 0.16, 0.4, 0.04), GOLD2, [q * (W / 2 + 0.12), 0.08, -0.05]), t(ball(0.13, 8, 6), GOLD, [q * (W / 2 + 0.12), H + 0.36, -0.05])]), t(Kiste(W + 0.72, 0.22, 0.38, 0.05), GOLD, [0, H + 0.14, -0.05]), t(torus(0.36, 0.09, 12, 5, PI), GOLD, [0, H + 0.24, -0.05])); b.licht(bewege(stern(0.2, 0xffffff, 0.08, 0.5), [0, H + 0.38, 0.03])); }
  b.dreht(c => c.matt(blatt(W, H, 0x18b8b0, 0x0f8f96)), [-W / 2, 0, 0.02], (o, T) => { o.rotation.y = -1.7 * tuer(T); });
  // Wer herausschaut
  const wen = s < 5 ? ['kaktus', 'oma', 'krokodil', 'flausch'] : s < 10 ? ['kaktus', 'fisch', 'oma', 'krokodil', 'flausch'] : ['oma', 'planet', 'fisch', 'krokodil', 'flausch']; wen.forEach((w, i) => b.dreht(c => GAESTE[w](c), [0, 0, 0], (o, T) => { const auf = tuer(T), z = takt(T); o.visible = mod(wer(T), wen.length) === i && auf > 0.25; o.position.set(0.04 * SIN(z * 2.3), 0.05 * Math.abs(SIN(z * 4)), -0.72 + 0.86 * weich(0.3, 1, auf)); o.rotation.set(0, 0.35 * SIN(z * 1.9), 0.09 * SIN(z * 3.1)); o.scale.setScalar(s < 10 && w !== 'fisch' ? 0.95 : 1.12); }));
  // 3 Glocke, sie läutet, wenn die Tür aufgeht
  if (s >= 3) { b.matt(stab([0, H + 0.3, 0.02], [0, H + 0.98, 0.02], 0.045, GOLD2, 5), stab([0, H + 0.95, 0.02], [0, H + 0.95, 0.42], 0.045, GOLD2, 5)); b.dreht(c => c.glanz(glocke(0.32)), [0, H + 0.92, 0.36], (o, T) => { const z = mod(takt(T) + 1.1, DAUER); o.rotation.z = 0.55 * SIN(z * 11) * Math.exp(-z * 0.9); }); }
  // 4 Palmen in Töpfen
  if (s >= 4) [-1, 1].forEach(q => { const x = q * (s < 8 ? 1.08 : 2.02), g = s < 8 ? 1 : 0.8; versetzt(b, [x, 0, s < 8 ? 0.05 : 0.2], [0, q > 0 ? 0 : PI, 0], g, c => { c.matt(t(offen(0.24, 0.17, 0.32, 9), 0xff7a4f, [0, 0.16, 0]), t(torus(0.24, 0.045, 10, 4), 0xffa06a, [0, 0.32, 0], LIEGT)); c.dreht(d => d.matt(bewege(palme, [0, 0.26, 0], [0, 0, 0], 0.95)), [0, 0, 0], (o, T) => { o.rotation.z = -0.05 + 0.05 * SIN(takt(T) * 1.4 + q); }); }); });
  // 6 Besuch mit Koffern
  if (s >= 6) [-1, 1].forEach((q, i) => b.dreht(c => { c.matt(bewege(wicht(i ? 0xffb8d8 : KUEKEN), [0, 0, 0], [0, 0, 0], 0.42), t(Rohr(0.27, 0.27, 0.03, 9), 0xb98a4e, [0, 0.66, 0.01]), t(offen(0.13, 0.16, 0.12, 8), i ? 0x3f6a9c : 0x8a3a34, [0, 0.72, 0.01]), t(Kiste(0.42, 0.34, 0.16, 0.05), i ? 0x7a4ae0 : ROT, [-q * 0.42, 0.19, 0.06]), t(torus(0.08, 0.025, 7, 3, PI), DUNKEL, [-q * 0.42, 0.36, 0.06]), t(kasten(0.06, 0.35, 0.17), i ? 0xffe14d : 0xffffff, [-q * 0.42, 0.19, 0.063])); }, [q * 1.0, 0, 0.66], (o, T) => { o.position.y = 0.1 * huepf(T, 4.2, i * 0.5); o.rotation.y = -q * 0.35; }));
  // 7 Fußmatte, sie hängt vorne über die Kante
  if (s >= 7) versetzt(b, [0, 0.03, rz * 0.8], [0.95, 0, 0], 1, c => c.matt(t(kasten(1.36, 0.05, 0.62), 0xff5d8a, [0, 0, 0.24]), [-0.62, 0.62].map(x => t(kasten(0.07, 0.056, 0.62), 0xffe9c4, [x, 0.002, 0.24])), bewege(wort('HALLO', 0.27, 0xffffff, 0.2, 0.03), [0, 0.035, 0.5], [-PI / 2, 0, 0]), reihe(9, i => t(kasten(0.05, 0.03, 0.12), 0xffe9c4, [-0.6 + i * 0.15, 0, 0.6]))));
  // 8 Vier kleinere Türen daneben, aus jeder guckt ein Küken
  if (s >= 8) [[-1.62, 0.6, 0xff7a2f, 0xd9561a], [-1.03, 0.74, 0xffc928, 0xd99a12], [1.03, 0.74, 0xff5fa8, 0xd93a82], [1.62, 0.6, 0x8c5ad6, 0x6a3cb4]].forEach(([x, g, f, h], i) => versetzt(b, [x, 0, -0.12 + (i % 3 ? 0 : 0.16)], [0, -x * 0.16, 0], g, c => {
    c.licht(t(feld([[-0.36, 0], [0.36, 0], [0.36, 1.5], [-0.36, 1.5]]), [0x8ff0ff, 0xffb0e0, 0xfff0a0, 0xa0ffc8][i])); c.matt([-1, 1].map(q => t(kasten(0.1, 1.6, 0.16), 0xfff3d6, [q * 0.41, 0.8, 0])), t(kasten(0.98, 0.12, 0.2), 0xfff3d6, [0, 1.62, 0])); c.dreht(d => d.matt(t(kasten(0.72, 1.5, 0.05), f, [0.36, 0.75, 0]), t(kasten(0.42, 0.5, 0.02), h, [0.36, 0.42, 0.03]), t(scheibe(0.17, 9), h, [0.36, 1.1, 0.032]), t(ball(0.055, 6, 4), GOLD, [0.62, 0.72, 0.05])), [-0.36, 0, 0.05], (o, T) => { o.rotation.y = -1.8 * tuer(T, 0.55 + i * 0.7); });
    c.dreht(d => d.matt(punkt([KUEKEN, 0xffb8d8, 0xb8f0c8, 0xb8dcff][i])), [0, 0, 0.12], (o, T) => { const a = tuer(T, 0.55 + i * 0.7); o.visible = a > 0.2; o.scale.setScalar(0.68 * a + 0.01); o.position.y = 0.12 * huepf(T, 6, i * 0.3); });
  }));
  // 9 Lichterkette am großen Rahmen
  if (s >= 9) for (const g of [0, 1]) b.dreht(c => c.licht(reihe(15, i => { if (i % 2 !== g) return []; const u = i / 14 * (2 * H + W + 0.5), x = W / 2 + 0.12, p = u < H ? [-x, u] : u < H + W + 0.5 ? [-x + (u - H) / (W + 0.5) * 2 * x, H + 0.14] : [x, 2 * H + W + 0.5 - u]; return t(okta(0.085), [0xff8ad0, 0x8ff0ff, 0xffffff][i % 3], [p[0], p[1] + 0.05, 0.14]); })), [0, 0, 0], (o, T) => { o.visible = runde(T, 1.1, g / 2) < 0.65; });
};
// 9 Dieselbe Tür steht riesengroß hinter dem Planeten, 10 der Planet geht hindurch und kommt wieder heraus
const TB = 3.45, TU = -3.55, TO = 2.5, TZ = -4.3, UMRISS = (() => { const l = [[-TB, TU], [TB, TU], [TB, TO]]; for (let i = 1; i < 12; i++) { const a = i / 12 * PI; l.push([COS(a) * TB, TO + SIN(a) * 2.35]); } return [...l, [-TB, TO]]; })();
// Ablauf in zwölf Sekunden: auf (Türflügel 0 bis 1) und tief (Weg des Planeten 0 bis 1). Beim Ankommen der Kamera geht es los
const gang = T => { const z = mod(takt(T), 12), tief = weich(3.75, 4.5, z) * (1 - weich(5.0, 5.75, z)); return { auf: weich(3.3, 3.75, z) * (1 - weich(4.5, 4.7, z)) + weich(4.8, 5.0, z) * (1 - weich(6.6, 7.4, z)), tief, hopp: z > 5.7 && z < 6.5 ? SIN((z - 5.7) / 0.8 * PI) * 0.35 : 0 }; };
Weltentor.ganz = {
  ab: 9, schild: 1, stelle: 'hinten',
  regung: (o, T, k, s, leer = 0) => { const n = o.children[0], g = s < 10 ? { tief: 0, hopp: 0 } : gang(T); n.position.set(0, g.hopp * k, -g.tief * misch(1.1, 8.6, leer) * k); },
  bau: (b, s) => {
    const M = [0, 0.4], F = [0x7a4ae0, 0xb45ae8, 0xff7ac0, 0xffa86a, 0xffe07a, 0xfff8d0], ringe = [1, 0.86, 0.7, 0.52, 0.34, 0.17, 0];
    b.licht(F.map((f, j) => t(Dreiecke(UMRISS.flatMap((p, i) => { const q = UMRISS[(i + 1) % UMRISS.length], e = (v, k) => [M[0] + (v[0] - M[0]) * k, M[1] + (v[1] - M[1]) * k, TZ]; return [[e(p, ringe[j]), e(q, ringe[j]), e(q, ringe[j + 1])], [e(p, ringe[j]), e(q, ringe[j + 1]), e(p, ringe[j + 1])]]; })), f)));
    b.dreht(c => c.licht(reihe(16, i => { const a = i * 2.4, r = 0.9 + i * 0.14; return bewege(stern(0.12 + (i % 3) * 0.06, i % 2 ? 0xffffff : HELL, 0.03, 0.5), [COS(a) * r, SIN(a) * r, 0], [0, 0, a]); })), [M[0], M[1], TZ + 0.04], (o, T) => { o.rotation.z = -takt(T) * 0.25; });
    b.glanz([-1, 1].map(q => [t(Kiste(0.62, TO - TU + 0.1, 0.7, 0.12), GOLD, [q * (TB + 0.31), (TO + TU) / 2, TZ + 0.1]), t(Kiste(0.95, 0.5, 1.0, 0.1), GOLD2, [q * (TB + 0.31), TU + 0.1, TZ + 0.15]), t(Kiste(0.95, 0.36, 1.0, 0.08), GOLD2, [q * (TB + 0.31), TO, TZ + 0.15])]), t(torus(TB + 0.31, 0.33, 20, 6, PI), GOLD, [0, TO, TZ + 0.1], [0, 0, 0], [1, 0.72, 1]));
    b.matt([0, 1].map(i => t(kasten(9.2 + i * 1.3, 0.3, 1.5 + i * 0.7), i ? 0xffe9c4 : 0xfff6e0, [0, TU - 0.16 - i * 0.3, TZ + 0.5 + i * 0.3])));
    b.licht(bewege(stern(0.85, 0xffffff, 0.3, 0.5), [0, TO + 2.72, TZ + 0.5]), kreis(10, 1, (x, y, a, i) => y < 0 ? [] : [t(ball(0.17, 7, 5), [0xff8ad0, 0x8ff0ff, 0xffffff][i % 3], [x * (TB + 0.31), TO + y * (TB + 0.31) * 0.72, TZ + 0.5])], 0.31));
    // Zwei Türflügel, sie öffnen sich nach vorne
    for (const q of [-1, 1]) b.dreht(c => {
      const P = UMRISS.filter(([x]) => x * q >= -0.01).map(([x, y]) => [x - q * TB, y]); const rand = [[-q * TB, TU], ...(q > 0 ? P : [...P].reverse()), [-q * TB, TO + 2.35]].filter(([x, y], i, l) => i === l.findIndex(p => Math.abs(p[0] - x) + Math.abs(p[1] - y) < 0.01)), mitte = [-q * TB / 2, -0.2];
      c.matt(t(feld(q > 0 ? rand : [...rand].reverse()), 0x18b8b0), [[-2.5, 1.5], [0.05, 2.7]].map(([y, h]) => t(kasten(TB * 0.68, h, 0.14), 0x0f8f96, [mitte[0], y + h * 0.18, 0.04])), t(kasten(0.14, TO - TU + 2.0, 0.16), 0x0f8f96, [-q * (TB - 0.07), (TO + TU) / 2 + 0.9, 0])); c.glanz(t(ball(0.34, 9, 6), GOLD, [-q * (TB - 0.5), -0.55, 0.3]));
    }, [q * TB, 0, TZ + 0.22], (o, T) => { o.rotation.y = q * 1.9 * (s < 10 ? 0.2 + 0.8 * tuer(T) : gang(T).auf); });
  }
};

// ---------- Himmelsuhr ----------
// Der Planet ist die Mitte der Uhr, das Zifferblatt liegt weit hinter ihm am Himmel
const UY = 0.35, UZ = -4.4, ZIFFER = { 0: 'xxxx.xx.xx.xxxx', 1: '.x.xx..x..x.xxx', 2: 'xxx..xxxxx..xxx', 3: 'xxx..x.xx..xxxx', 4: 'x.xx.xxxx..x..x', 5: 'xxxx..xxx..xxxx', 6: 'xxxx..xxxx.xxxx', 7: 'xxx..x..x..x..x', 8: 'xxxx.xxxxx.xxxx', 9: 'xxxx.xxxx..xxxx' };
const sternzahl = (n, g, f) => { const s = String(n), l = [], breit = s.length * 4 - 1; [...s].forEach((c, k) => [...ZIFFER[c]].forEach((p, i) => { if (p === 'x') l.push(t(sternform(g * 0.76, 0.5, 4), i % 2 ? 0xffffff : f, [(k * 4 + i % 3 - (breit - 1) / 2) * g, (2 - Math.floor(i / 3)) * g, 0], [0, 0, i])); })); return l; };
// Zeiger aus Licht: schlanke helle Nadel mit weichem Schein
const nadel = (l, w) => feld([[0, -0.8], [w, 0.6], [w * 0.5, l * 0.8], [0, l], [-w * 0.5, l * 0.8], [-w, 0.6]]), zeiger = (c, l, b, f) => { c.licht(t(nadel(l, b * 0.75), tint(f, 0xffffff, 0.45))); c.schein(t(nadel(l * 1.02, b * 1.7), tint(f, 0x000000, 0.35), [0, 0, 0.02]), t(nadel(l * 1.04, b * 2.9), tint(f, 0x000000, 0.72), [0, 0, 0.01])); };
const minute = T => -takt(T) * 0.52 + 0.75, stunde = T => -takt(T) * 0.13 - 1.0;
const mond = (r, f) => [t(ball(r, 10, 7), f), [[0.5, 0.45, 0.76, 0.2], [-0.56, -0.42, 0.74, 0.17], [-0.1, 0.76, 0.66, 0.14]].map(([x, y, z, g]) => t(scheibe(g * r, 8), tint(f, 0x6a5a9a, 0.4), [x * r, y * r, z * r], [-y, x, 0]))];
const huhnklein = [t(ball(0.4, 8, 6), 0xffffff, [0, 0.38, 0], [0, 0, 0], [1, 1.05, 0.95]), t(ball(0.3, 9, 6), 0xffffff, [0, 0.92, 0.06]), [-0.1, 0.02, 0.13].map((z, i) => t(ball(0.1 - i * 0.012, 6, 4), ROT, [0, 1.22 - i * 0.02, 0.1 - z * 1.1])), t(tuete(0.1, 0.24, 5), 0xffa02e, [0, 0.88, 0.42], [PI / 2 + 0.15, 0, 0]), t(ball(0.07, 6, 4), ROT, [0, 0.72, 0.34], [0, 0, 0], [0.8, 1.4, 0.7]), [-1, 1].map(q => [t(ball(0.2, 6, 4), 0xf0f2ff, [q * 0.4, 0.42, 0], [0, 0, q * 0.4], [0.5, 1.1, 0.9]), t(torus(0.105, 0.035, 8, 3), 0x9a5a34, [q * 0.13, 0.98, 0.31]), t(scheibe(0.1, 9), 0x8fe6ff, [q * 0.13, 0.98, 0.312]), t(scheibe(0.05, 7), AUGE, [q * 0.12, 0.97, 0.322])]), t(torus(0.3, 0.045, 12, 3), 0x9a5a34, [0, 0.99, 0.05], LIEGT)].flat(9);
const tanzt = f => [punkt(f)], paar = (c, i) => { c.matt(t(Rohr(0.82, 0.74, 0.14, 14), i ? 0xff6fb0 : 0x35c8d8, [0, -0.07, 0]), t(torus(0.82, 0.05, 16, 3), GOLD, [0, 0, 0], LIEGT)); c.dreht(d => d.matt(bewege([tanzt(KUEKEN), t(Rohr(0.42, 0.42, 0.06, 8), 0x2b2360, [0, 0.98, 0]), t(Rohr(0.27, 0.25, 0.4, 8), 0x2b2360, [0, 1.2, 0])].flat(9), [-0.36, 0, 0], [0, PI / 2, 0], 0.82), bewege([tanzt(0xffb8d8), t(offen(0.22, 0.52, 0.4, 9), i ? 0x7a4ae0 : 0xff4f7a, [0, 0.24, 0]), t(ball(0.1, 6, 4), 0xff4f7a, [0.12, 0.98, 0.08], [0, 0, 0.5], [1.7, 0.9, 0.7])].flat(9), [0.36, 0, 0], [0, -PI / 2, 0], 0.82)), [0, 0, 0], (o, T) => { o.rotation.y = takt(T) * 2.4 * (i ? 1 : -1); o.position.y = 0.09 * huepf(T, 5, i * 0.5); }); };
export const Himmelsuhr = (b, s) => {
  // 8 Zifferblatt mit goldenem Ring um den ganzen Planeten
  if (s >= 8) { b.matt(t(new THREE.RingGeometry(3.4, 5.25, 40, 1), 0x2c36b4, [0, UY, UZ - 0.25]), t(new THREE.RingGeometry(4.94, 5.05, 40, 1), 0x5f73f0, [0, UY, UZ - 0.23])); b.glanz(t(torus(5.3, 0.2, 40, 4), GOLD, [0, UY, UZ - 0.15]), t(torus(3.45, 0.1, 32, 3), GOLD2, [0, UY, UZ - 0.2])); }
  // 10 Lampen auf dem Rand, immer eine Sonne und ein Mond
  if (s >= 10) b.licht(reihe(24, i => { const a = i / 24 * VOLL; return t(okta(i % 2 ? 0.15 : 0.21), i % 2 ? 0xdfe6ff : 0xffe14d, [COS(a) * 5.3, UY + SIN(a) * 5.3, UZ + 0.1]); }));
  // 1 Zwei Zeiger, 5 mit Monden, 9 als Kometen
  [[stunde, 4.2, 0.17, 0.5, 0xffe9b0], [minute, 5.1, 0.13, 0.58, 0xdfe4ff]].forEach(([lauf, l, dick, r, f], i) => b.dreht(c => {
    zeiger(c, l, dick, i ? 0xffc860 : 0xff8a3a); if (s < 5) { lichtpunkt(c, 0.6, i ? 0xffc060 : 0xff8040, l, false); return; }
    const k = s < 9 ? l - 0.15 : l * 0.79; c.dreht(d => d.matt(mond(r, f)), [0, k, 0.3], (o, T) => { o.rotation.z = -lauf(T) + 0.12 * SIN(takt(T) * 2 + i); }); if (s < 9) c.matt([0.68, 0.8].map((u, j) => t(ball(0.17, 7, 5), j ? 0xffc6e6 : 0xbfe8ff, [0, l * u - 0.15, 0.2])));
    if (s >= 9) { const R = l; [[0.85, 0.95, 0x4f9dff, 0xb8e6ff], [0.42, 0.8, 0xd8f6ff, 0xffffff]].forEach(([w, lang, f1, f2], j) => { const n = 12, P = Array.from({ length: n + 1 }, (_, q) => { const u = q / n, a = PI / 2 + u * lang, h = w / 2 * (1 - u) ** 0.8 * (1 + 0.15 * SIN(q * 2.3)); return [[COS(a) * (R - h), SIN(a) * (R - h), j * 0.05], [COS(a) * (R + h), SIN(a) * (R + h), j * 0.05]]; }); let q = -1; c.licht(t(Dreiecke(P.slice(1).flatMap(([x, y], m) => { const [p, o] = P[m]; return [[p, o, y], [p, y, x]]; })), () => { q++; return tint(f2, f1, Math.floor(q / 2) / n); })); }); c.licht(t(ball(0.46, 10, 7), m => m.z > 0.2 ? 0xffffff : 0x9fe0ff, [0, l, 0.12])); }
  }, [0, UY, UZ + 0.12 + i * 0.12], (o, T) => { o.rotation.z = lauf(T); }));
  // 2 Zahlen aus Sternen
  if (s >= 2) b.licht(reihe(12, i => { const a = PI / 2 - (i + 1) / 12 * VOLL, n = i + 1; return bewege(sternzahl(n, n > 9 ? 0.18 : 0.21, [0xffe14d, 0x8ff0ff, 0xff9ad8][i % 3]), [COS(a) * 4.42, UY + SIN(a) * (n === 12 ? 4.46 : n === 6 ? 4.3 : 4.42), UZ + 0.02]); }));
  // 3 Goldenes Pendel
  if (s >= 3) b.dreht(c => { c.glanz(stab([0, -2.4, 0], [0, -4.35, 0], 0.09, GOLD, 6), t(Rohr(0.68, 0.68, 0.16, 18), GOLD, [0, -4.72, 0], LIEGT), t(torus(0.68, 0.09, 18, 4), GOLD2, [0, -4.72, 0.04])); c.licht(bewege(stern(0.44, 0xffffff, 0.08, 0.5), [0, -4.72, 0.13])); }, [0, UY, UZ + 1.4], (o, T) => { o.rotation.z = 0.36 * SIN(takt(T) * 2.1); });
  // 4 Kleines Haus über dem Planeten, heraus kommt ein Huhn
  if (s >= 4) versetzt(b, [0, 3.2, UZ + 1.6], [0.12, 0, 0], 0.92, c => {
    c.matt(t(Kiste(1.3, 0.95, 0.6, 0.06), 0xb5683a, [0, 0.5, -0.1]), t(kasten(0.72, 0.74, 0.03), 0x3a2050, [0, 0.46, 0.21]), [-1, 1].map(q => t(kasten(1.12, 0.12, 0.95), 0xe8344e, [q * 0.42, 1.2, 0], [0, 0, -q * 0.62])), [-0.45, 0, 0.45].map((x, i) => t(ball(0.075, 6, 4), [ROSA, 0xffffff, GELB][i], [x, 0.03, 0.24])), t(kasten(1.5, 0.1, 0.8), 0x8a4a28, [0, -0.02, 0])); c.licht(bewege(stern(0.16, 0xffe14d, 0.05, 0.5), [0, 1.18, 0.34]));
    const da = T => { const z = mod(takt(T) + 2.9, 6); return weich(0, 0.35, z) * (1 - weich(2.7, 3.1, z)); }; [-1, 1].forEach(q => c.dreht(d => d.matt(t(kasten(0.36, 0.72, 0.05), 0x35c27a, [-q * 0.18, 0, 0]), t(ball(0.035, 5, 3), GOLD, [-q * 0.29, 0, 0.04])), [q * 0.36, 0.46, 0.25], (o, T) => { o.rotation.y = q * 1.9 * da(T); }));
    c.dreht(d => d.matt(huhnklein), [0, 0.06, 0], (o, T) => { const a = da(T); o.visible = a > 0.02; o.position.set(0, 0.06 + 0.1 * a * huepf(T, 7), -0.15 + 0.85 * a); o.rotation.z = 0.12 * a * SIN(takt(T) * 7); o.scale.setScalar(misch(0.55, 0.95, a)); });
  });
  // 6 Zwei Glocken wie an einem Wecker, dazwischen sprühen Funken
  if (s >= 6) { const klingt = T => { const z = mod(takt(T) - 3.2, 3.4); return Math.exp(-z * 1.3); }; [-1, 1].forEach(q => { const a = PI / 2 - q * 0.8, p = [COS(a) * 5.7, UY + SIN(a) * 5.55, UZ + 0.6]; b.dreht(c => { c.glanz(glocke(0.62)); c.matt(t(ball(0.12, 7, 5), GOLD2, [0, 0.08, 0])); }, p, (o, T) => { o.rotation.z = -q * 0.5 + 0.4 * SIN(takt(T) * 15) * klingt(T); }); for (let i = 0; i < 6; i++) b.dreht(c => c.licht(t(sternform(0.19, 0.5), [0xffffff, 0xffe14d, 0xff9ad8][i % 3])), p, (o, T) => { const u = klemm(mod(takt(T) - 3.2 - i * 0.05, 3.4) / 1.3), w = i / 6 * VOLL + q; o.position.set(p[0] + COS(w) * 1.25 * (1 - (1 - u) ** 2), p[1] - 0.4 + SIN(w) * 1.1 * (1 - (1 - u) ** 2) - u * u * 0.7, p[2] + 0.4); o.scale.setScalar(Math.max(0.001, Math.min(1, u * 8) * (1 - u) * 1.3)); o.rotation.z = u * 5 + i; }); }); }
  // 7 Tanzpaare links und rechts
  if (s >= 7) [-1, 1].forEach((q, i) => versetzt(b, [q * 5.55, -1.35, UZ + 2.2], [0.1, 0, 0], 0.95, c => paar(c, i)));
};
// 10 Tag und Nacht: Eine durchsichtige dunkle Schale dreht sich einmal um den Planeten, wenn der große Zeiger herumgeht
// Die Schale zeigt dem Licht überall den Rücken, sonst blitzt eine ganze Fläche hell auf. Zwei übereinander machen es richtig dunkel
const nacht = r => { const g = t(new THREE.SphereGeometry(r, 22, 14, 0, PI), 0x0a0e5c), n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, -1, 0); return g; };
Himmelsuhr.ganz = { ab: 10, schild: 1, stelle: 'reif', bau: b => b.dreht(c => {
  c.glas(nacht(3.4), nacht(3.46)); c.licht(reihe(16, i => { const a = 0.3 + los(i) * 2.54, h = 0.45 + los(i + 7) * 2.2, r = 3.5; return bewege([t(FUNKEL, i % 3 ? 0xffffff : 0xffe98a)], [-COS(a) * SIN(h) * r, COS(h) * r, SIN(a) * SIN(h) * r], [0, Math.atan2(-COS(a), SIN(a)), 0], 0.2 + los(i + 3) * 0.12); }));
  c.dreht(d => { d.matt(mond(0.5, 0xf4efd0)); }, [0, 2.9, 3.6], (o, T) => { o.position.y = 2.9 + 0.12 * SIN(takt(T) * 1.4); }); c.dreht(d => d.licht(t(ball(0.46, 10, 7), 0xffd93a), kreis(10, 0.72, (x, y, a) => [t(tuete(0.13, 0.32, 4), 0xffa92e, [x, y, 0], [0, 0, a - PI / 2])])), [0, 2.9, -3.6], (o, T) => { o.position.y = 2.9 + 0.12 * SIN(takt(T) * 1.4 + 2); o.rotation.z = takt(T) * 0.6; });
}, [0, 0, 0], (o, T) => { o.rotation.y = takt(T) * 0.52 - 1.4; }) };

// ---------- Urknallkanone ----------
// Eine Konfettikanone. z: Sekunden seit dem Schuss, hol: wie voll sie gerade Luft geholt hat
const PAUSE = 3.4, schuss = (T, ab = 0) => mod(takt(T) - 3.7 - ab, PAUSE), hol = T => weich(PAUSE - 1.15, PAUSE - 0.1, schuss(T)) + (1 - weich(0, 0.12, schuss(T))) * 0.999, NEIG = -0.72, RICHT = [SIN(-NEIG), COS(NEIG)], FUSS = 0.72;
const lauf20 = (c, l, r, gold, i = 0) => { const f = gold ? GOLD : [0xff4f93, 0x35c8d8, 0x9a55ff][i], g = gold ? 'glanz' : 'matt'; c[g](t(Dreh([[0, -0.36 * l], [0.62 * r, -0.33 * l], [1.08 * r, -0.2 * l], [1.2 * r, -0.02 * l], [1.12 * r, 0.3 * l], [1.0 * r, 0.7 * l], [0.96 * r, 0.86 * l], [1.22 * r, 0.88 * l], [1.22 * r, 1.0 * l], [0.92 * r, 1.0 * l]], 14), m => m.y > 0.87 * l ? (gold ? 0xffe07a : 0xffffff) : !gold && m.y > 0.45 * l && m.y < 0.71 * l ? 0xffffff : f), t(torus(1.16 * r, 0.13 * r, 14, 4), gold ? GOLD2 : 0xffe14d, [0, 0.04 * l, 0], LIEGT), t(ball(0.3 * r, 8, 5), gold ? GOLD2 : 0xffe14d, [0, -0.4 * l, 0])); c.matt(t(scheibe(0.92 * r, 12), 0x3a1f4a, [0, 0.985 * l, 0], [-PI / 2, 0, 0])); };
// Herzkurve, Breite und Höhe rund 2
const herzort = a => [16 * SIN(a) ** 3 / 16, (13 * COS(a) - 5 * COS(2 * a) - 2 * COS(3 * a) - COS(4 * a)) / 15];
export const Urknallkanone = (b, s) => {
  const gold = s >= 2, l = s < 2 ? 0.95 : s < 5 ? 1.35 : 1.4, r = s < 2 ? 0.34 : 0.38, M = [RICHT[0] * l, FUSS + RICHT[1] * l];
  // Ein rundes Podest wie im Zirkus
  b.matt(t(Rohr(1.08, 1.16, 0.26, 18), m => m.y > 0.1 ? 0xffe9c4 : Math.floor((Math.atan2(m.x, m.z) / VOLL + 1) * 18) % 2 ? 0x7a4ae0 : 0xffffff, [0, -0.13, 0]), t(offen(1.12, 0.45, 0.34, 12), 0x4a33a8, [0, -0.43, 0])); b.glanz(t(torus(1.12, 0.055, 22, 4), GOLD, [0, 0.0, 0], LIEGT)); b.licht(bewege(stern(0.52, 0xff6fb0, 0.02, 0.5), [0.0, 0.012, 0.1], [-PI / 2, 0, 0]));
  // Die Kanone: 4 auf Rädern, 5 mit drei Rohren, 8 nach dem Schuss schlägt sie einen Purzelbaum
  b.dreht(c => {
    if (s < 4) c.matt(t(tuete(0.42, 0.7, 8), 0x35c8d8, [0, 0.33, 0]), t(Rohr(0.44, 0.5, 0.12, 12), 0xff4f93, [0, 0.06, 0]));
    else { c.matt([-1, 1].map(q => [t(torus(0.5, 0.085, 16, 5), q > 0 ? 0xe8344e : 0xb8243e, [0, 0.58, q * 0.5]), kreis(4, 0.24, (x, y, a) => [t(kasten(0.94, 0.09, 0.06), 0xffe14d, [0, 0.58, q * 0.5], [0, 0, a / 2])]), t(ball(0.12, 7, 5), GOLD, [0, 0.58, q * 0.55])]), stab([0, 0.58, -0.5], [0, 0.58, 0.5], 0.08, HOLZ, 6), stab([-0.95, 0.12, 0], [0.05, 0.62, 0], 0.1, HOLZ, 6)); }
    const rohre = s < 5 ? [[0, 1, 1]] : [[0.52, 0.74, 0.72], [-0.52, 0.74, 0.72], [0, 1, 1]]; rohre.forEach(([w, gl, gr], i) => c.dreht(d => { lauf20(d, l * gl, r * gr, gold && w === 0, w > 0 ? 1 : 2); if (w === 0) { d.glanz([0.24, 0.42, 0.62].map(u => t(torus(1.09 * r * (1 - 0.12 * u), 0.022, 16, 3), GOLD2, [0, u * l, 0], LIEGT))); d.dreht(e => { e.licht(t(ball(0.07, 8, 5), 0xffc070)); e.schein(korona(0.03, 0.34, 0xb0601a, 1.4, 14, 4)); }, [0, 0.1 * l, 1.24 * r], (o, T) => { o.scale.setScalar(0.4 + 1.1 * hol(T)); }); } }, [0, FUSS, w ? -0.12 : 0], (o, T) => { const h = hol(T), z = schuss(T), st = Math.exp(-z * 7) * COS(z * 24); o.rotation.z = NEIG + w + 0.05 * h * SIN(takt(T) * 31) + 0.05 * SIN(takt(T) * 1.7 + i); o.scale.set(1 + 0.24 * h - 0.16 * st, 1 - 0.12 * h + 0.2 * st, 1 + 0.24 * h - 0.16 * st); }));
  }, [0, 0, 0], (o, T) => { if (s < 8) { o.position.y = 0; return; } const u = klemm((schuss(T) - 0.35) / 0.85), a = weich(0, 1, u) * VOLL, h = FUSS * 0.9; o.rotation.z = a; o.position.set(SIN(a) * h, h - COS(a) * h + SIN(u * PI) * 0.85, 0); });
  // 1 Konfetti, 3 dazu Sternenstaub
  for (let i = 0; i < 16; i++) b.dreht(c => c.licht(t(kasten(0.13, 0.08, 0.02), BUNT5[i % 5])), [0, 0, 0], (o, T) => { const z = Math.min(1.9, schuss(T, i * 0.012)), u = z / 1.9, w = -NEIG + (los(i) - 0.5) * 0.9, v = 2.6 + los(i + 5) * 1.5; o.position.set(M[0] + SIN(w) * v * z * (1 - u * 0.4), M[1] + COS(w) * v * z * (1 - u * 0.4) - 1.25 * z * z, 0.25 + (los(i + 9) - 0.3) * z); o.rotation.set(z * 5 + i, z * 3, z * 4); o.scale.setScalar(u >= 1 ? 0.001 : Math.max(0.001, Math.min(1, u * 14) * Math.min(1, (1 - u) * 4)) * 1.2); });
  if (s >= 3) for (let i = 0; i < 18; i++) b.dreht(c => c.licht(i % 3 ? t(okta(0.085), [0xffffff, 0xffd6f5, 0x9ff0ff][i % 3], [0, 0, 0], [0, 0, 0], [0.8, 1.3, 0.8]) : stern(0.2, [0xffe14d, 0xff8ad0, 0x8ff0ff][i % 3 ? 1 : (i / 3) % 3], 0.07, 0.5)), [0, 0, 0], (o, T) => { const z = schuss(T, i * 0.03), u = z / 2.2, w = i * 0.9 + z * 4, q = 0.16 + u * 0.75, e = 2.5 * (1 - (1 - klemm(u)) ** 2); o.position.set(M[0] + RICHT[0] * e + COS(w) * q * RICHT[1], M[1] + RICHT[1] * e - COS(w) * q * RICHT[0], 0.3 + SIN(w) * q); o.rotation.z = z * 3 + i; o.scale.setScalar(u >= 1 ? 0.001 : Math.max(0.001, Math.min(1, u * 12) * Math.min(1, (1 - u) * 3))); });
  // 6 Der Knall malt ein Herz in den Himmel, gefüllt, damit es sich vom bunten Planeten abhebt
  if (s >= 6) b.dreht(c => c.licht(...[[1.16, 0xffffff, 0], [1.0, 0xff3f7f, 0.03], [0.62, 0xff7fae, 0.06]].map(([g, f, z]) => t(Dreiecke(Array.from({ length: 20 }, (_, i) => { const [x, y] = herzort(i / 20 * VOLL), [v, w] = herzort((i + 1) / 20 * VOLL); return [[0, 0, z], [v * g, w * g, z], [x * g, y * g, z]]; })), f))), [0, 0, 0], (o, T) => { const z = schuss(T, 0.12), u = 1 - (1 - klemm(z / 0.75)) ** 3; o.position.set(misch(M[0], 1.15, u), misch(M[1], 2.62, u), 0.55); o.rotation.z = 0.1 * SIN(z * 5); o.scale.setScalar(z > 2.1 ? 0.001 : Math.max(0.001, (z < 0.75 ? plopp(z / 0.75) : 1 + 0.07 * SIN(z * 9)) * Math.min(1, (2.1 - z) * 3))); });
  if (s >= 6) for (let i = 0; i < 20; i++) b.dreht(c => c.licht(t(ball(0.12, 7, 5), i % 2 ? 0xff2f6f : 0xff9ac4)), [0, 0, 0], (o, T) => { const z = schuss(T, 0.12), u = 1 - (1 - klemm(z / 0.75)) ** 3, [x, y] = herzort(i / 20 * VOLL), g = 1.3 * (1 + 0.07 * SIN(z * 9)); o.position.set(misch(M[0], 1.15 + x * g, u), misch(M[1], 2.62 + y * g, u), 0.7); o.scale.setScalar(z > 2.1 ? 0.001 : Math.max(0.001, u * Math.min(1, (2.1 - z) * 3))); });
  // 8 Zwei Punktrichter heben nach dem Purzelbaum ihre Tafel: volle Punktzahl
  if (s >= 8) [-1, 1].forEach((q, i) => { const hoch = T => { const z = schuss(T); return weich(1.1, 1.3, z) * (1 - weich(2.7, 2.95, z)); }; b.dreht(c => {
    c.matt(punkt(i ? 0xffb8d8 : KUEKEN), t(Rohr(0.34, 0.4, 0.5, 9), m => m.y > 0.15 ? 0xffffff : i ? 0x35c8d8 : 0xff4f93, [0, -0.24, 0])); c.glanz(zylinder(0x2b2360, 0xffd23a).map(g => g.clone().scale(0.5, 0.5, 0.5).translate(0, 0.66, 0)));
    c.dreht(d => { d.matt(stab([0, 0, 0], [0, 0.62, 0], 0.035, HOLZ, 4), t(kasten(0.62, 0.44, 0.05), 0xffffff, [0, 0.82, 0])); d.licht(bewege([wort('IO', 0.26, 0xe8344e, 0.2)].flat(9), [0, 0.7, 0.05])); }, [q * -0.3, 0.45, 0.3], (o, T) => { const a = hoch(T); o.rotation.z = (1 - a) * q * 1.9 + a * 0.12 * SIN(takt(T) * 9); });
  }, [q * 1.62, -0.22, 0.35], (o, T) => { o.rotation.y = -q * 0.35; o.position.y = -0.22 + 0.16 * hoch(T) * huepf(T, 8, i); }); });
  // 9 Lampen rund um das Podest, 10 über dem Rohr dreht sich schon die nächste kleine Galaxie
  if (s >= 9) b.licht(kreis(12, 1.17, (x, z, a, i) => [t(okta(0.1), [0xffe14d, 0xffffff, 0xff8ad0][i % 3], [x, -0.13, z])]));
  if (s >= 10) b.dreht(c => { c.schein([0, 1, 2].map(i => gasarm(i * VOLL / 3, 0.1, 0.66, 2.4, 0.15, [[0xff4f9a, 0xffe0ee], [0xffa92e, 0xfff0d0], [0x35c8d8, 0xe0fbff]][i], { n: 10, m: 4, ab: i, sterne: 6, r: 0.05 })), korona(0.01, 0.5, 0xd09050, 1.7, 12, 3)); c.licht(t(ball(0.09, 8, 5), 0xfff3c0)); }, [M[0] + RICHT[0] * 0.32, M[1] + RICHT[1] * 0.32, 0.2], (o, T) => { const z = schuss(T); o.rotation.set(-0.5, 0, -takt(T) * 2.2); o.scale.setScalar(Math.max(0.001, z < 2 ? 1 - weich(0, 0.08, z) : weich(2, 3.1, z))); });
  // 7 Bunte Gummibälle springen um sie herum
  if (s >= 7) for (let i = 0; i < 7; i++) b.dreht(c => c.matt(t(ball(0.17, 8, 6), m => Math.abs(m.y) < 0.05 ? 0xffffff : [ROT, 0x3f8cff, GELB, 0x4fd06a, ORANGE, ROSA, TUERKIS][i])), [0, 0, 0], (o, T) => { const a = i * 0.898 + takt(T) * 0.35, h = Math.abs(SIN(takt(T) * 3.1 + i * 1.3)); o.position.set(COS(a) * 0.9, 0.17 + h * (0.55 + (i % 3) * 0.25), SIN(a) * 0.86 + 0.05); o.scale.set(1.12 - h * 0.14, 0.84 + h * 0.2, 1.12 - h * 0.14); o.rotation.z = -takt(T) * 2 - i; });
};
// 9 Der Knall füllt den Himmel hinter dem Planeten, 10 daraus wird eine neue kleine Galaxie
Urknallkanone.ganz = { ab: 9, schild: 1, stelle: 'hinten', bau: (b, s) => {
  const C = [0, -1.1, -8.6], B = [4.5, 1.9, -8.4], P = PAUSE * 2, knall = (T, ab = 0) => mod(takt(T) - 4.15 - ab, P);
  b.dreht(c => c.licht(stern(0.42, 0xffffff, 0.12, 0.5), t(FUNKEL, 0xffe14d, [0, 0, -0.1], [0, 0, 0], [0.9, 0.9, 1])), [0, 0, 0], (o, T) => { const u = klemm((knall(T) - P + 0.5) / 0.5); o.position.set(misch(-2.3, C[0], u), misch(-2.9, C[1], 1 - (1 - u) ** 2), misch(1.2, C[2], u)); o.rotation.z = u * 8; o.scale.setScalar(u > 0 && u < 1 ? 1 : 0.001); });
  // Strahlen, Ring und Sterne schießen auseinander
  for (let g = 0; g < 3; g++) b.dreht(c => c.licht(reihe(9, i => { const a = (i * 3 + g) / 27 * VOLL, w = 0.12, k = 1 - g * 0.16, f = [0xff5fae, 0xffd23a, 0x4fe0ff][g]; const R = 7.2 * k, m = 5.4 * k; return t(Dreiecke([[[COS(a) * 0.5, SIN(a) * 0.5, g * 0.02], [COS(a - w) * m, SIN(a - w) * m, g * 0.02], [COS(a) * R, SIN(a) * R, g * 0.02]], [[COS(a) * 0.5, SIN(a) * 0.5, g * 0.02], [COS(a) * R, SIN(a) * R, g * 0.02], [COS(a + w) * m, SIN(a + w) * m, g * 0.02]]]), f); })), C, (o, T) => { const z = knall(T, g * 0.05), u = z / (s < 10 ? 2.3 : 1.7); o.scale.setScalar(u >= 1 ? 0.001 : Math.max(0.001, (1 - (1 - u) ** 4) * Math.min(1, (1 - u) * 2.5))); o.rotation.z = (g - 1) * 0.3 * u; });
  for (let i = 0; i < 24; i++) b.dreht(c => c.licht(i % 2 ? t(ball(0.24, 7, 5), BUNT5[i % 5]) : stern(0.42, [0xffe14d, 0xffffff, 0xff8ad0, 0x8ff0ff][(i / 2) % 4], 0.12, 0.5)), C, (o, T) => { const z = knall(T, 0.03), u = klemm(z / 2.7), a = i / 24 * VOLL + 0.1, e = (4.8 + los(i) * 1.9) * (1 - (1 - u) ** 3); o.position.set(C[0] + COS(a) * e * 1.25, C[1] + SIN(a) * e - u * u * 0.3, C[2] + 0.6 + los(i + 2)); o.rotation.z = z * 3; o.scale.setScalar(u >= 1 ? 0.001 : Math.max(0.001, Math.min(1, u * 9) * Math.min(1, (1 - u) * 3))); });
  b.dreht(c => c.licht(t(new THREE.RingGeometry(0.86, 1, 40, 1), 0xffffff)), C, (o, T) => { const u = klemm(knall(T) / 0.9); o.scale.setScalar(u >= 1 ? 0.001 : 0.3 + 6.6 * (1 - (1 - u) ** 2)); });
  if (s < 10) return;
  b.dreht(c => {
    c.dreht(d => d.schein([0, 1, 2, 3].map(i => gasarm(i * PI / 2, 0.9, 4.5, 2.7, 0.85, [[0xff3f8a, 0xffd8ea], [0xffa02a, 0xfff0d0], [0x20b8d0, 0xd8fbff], [0x7a50ff, 0xe4dcff]][i], { n: 22, m: 6, ab: i, sterne: 26, r: 0.16 }))), [0, 0, 0], (o, T) => { o.rotation.z = -takt(T) * 0.4; });
    // Der Kern in der Mitte, frisch geboren und gleißend hell
    c.licht(t(ball(0.72, 18, 11), m => Math.hypot(m.x, m.y) < 0.45 ? 0xffffff : 0xffe6b0, [0, 0, 0.2], [0, 0, 0], [1, 0.9, 0.7])); c.schein(korona(0.01, 2.7, 0xc08a48, 1.9).translate(0, 0, 0.75), korona(0.01, 1.3, 0xffe0b0, 1.5, 24, 5).translate(0, 0, 0.8));
  }, B, (o, T) => { const z = knall(T), k = z < P - 0.45 ? plopp((z - 0.25) / 0.9) : 1 - weich(P - 0.45, P - 0.05, z), w = (takt(T) - 5) * 0.9; o.scale.setScalar(Math.max(0.001, 0.9 * k)); o.position.set(B[0] + 1.35 * SIN(w), B[1] + 0.3 * SIN(w * 2), B[2]); o.rotation.z = 0.08 * SIN(takt(T) * 1.6); });          // Es schaukelt hin und her, damit es links und rechts am Mond vorbeischaut
} };
