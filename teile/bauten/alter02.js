// Zeitalter 2, Kraterbasis: Startrampe, Garten, Funkturm, Weltraumkatze.
// Jeder Bau ist eine Funktion (b, s): b ist der Bausatz, s die Ausbaustufe 1 bis 10. Maße: siehe bauten.js
import { THREE, V, PI, t, Kiste, Kugel, Rohr, Kegel, Reif, Dreh, Schlauch, bewege, auf, raketeTeile, flamme } from '../bausteine.js';
import { KUEKEN, sitzer } from '../figuren.js';
import { kasten } from '../grundlagen.js';
import { AN } from '../bausatz.js';
import { klemm, weich } from '../huhn.js';

const ROT = 0xe8344e, GELB = 0xffc928, WEISS = 0xf4f6ff, DUNKEL = 0x3a3478, ORANGE = 0xff7a2f, TUERKIS = 0x22c3b6, BLAU = 0x3f8cff, HOLZ = 0x9a6238, AUGE = 0x1b1740;
const kreis = (n, r, f, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * 6.283; return f(Math.cos(a) * r, Math.sin(a) * r, a, i); }).flat();
// Der Planet ist rund: So tief liegt der Boden im Abstand r neben der Mitte des Baus
const tief = r => -r * r / 5;
const HOCH = V(0, 1, 0), stab = (a, b, r, f, n = 5, r2 = r) => { const d = V(...b).sub(V(...a)), l = d.length(); return t(Rohr(r2, r, l, n).translate(0, l / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(HOCH, d.normalize())).translate(...a), f); };
// Dasselbe mit Knick und dünner werdend, von r0 auf r1: Äste, Arme, Hälse
const ast = (p, r0, r1, n = 9, m = 7) => { const k = new THREE.CatmullRomCurve3(p.map(q => V(...q))), g = new THREE.TubeGeometry(k, n, 1, m), o = g.attributes.position; for (let i = 0; i <= n; i++) { const c = k.getPointAt(i / n), r = r0 + (r1 - r0) * i / n; for (let e = i * (m + 1); e < (i + 1) * (m + 1); e++) o.setXYZ(e, c.x + (o.getX(e) - c.x) * r, c.y + (o.getY(e) - c.y) * r, c.z + (o.getZ(e) - c.z) * r); } return g; };
// Spitzes Blatt oder Feder: ein flaches Oktaeder, die Wurzel sitzt im Ursprung, die Spitze zeigt nach +x
const blatt = (l, b, f, dreh = [0, 0, 0], ort = [0, 0, 0], d = 0.12) => bewege([t(new THREE.OctahedronGeometry(1), f, [l / 2, 0, 0], [0, 0, 0], [l / 2, d * b, b / 2])], ort, dreh)[0];
// Kugelkappe, schaut nach +z, w ist der halbe Öffnungswinkel. Damit werden Pupillen rund
const kappe = (r, w, n = 10, m = 2) => new THREE.SphereGeometry(r, n, m, 0, 6.2832, 0, w).rotateX(PI / 2);
// Ein Augenpaar: weiß mit dunkler Pupille und Glanzpunkt, schaut nach +z und etwas nach oben
const augen = (x, y, w, r) => [-1, 1].flatMap(q => [t(Kugel(r, 1), 0x15161d, [q * x, y, w]), t(kappe(r * 1.05, 0.68), AUGE, [q * x, y, w], [-0.22, -q * 0.12, 0]), t(Kugel(r * 0.2, 0), 0xffffff, [q * x + r * 0.22, y + r * 0.55, w + r * 0.86])]);
// Küken mit ganz wenigen Dreiecken, für Leute, die nur zuschauen
const kueki = (f = KUEKEN) => bewege(sitzer(f), [0, 0, 0], [0, 0, 0], 0.28);

// ---------- Startrampe ----------
// Die Mitte bleibt bis Halbmesser 0,45 frei: Dort steht bei y = 0,12 die Rakete des Spielers. Die Spielkamera schaut aus Richtung 31 Grad
const scheibe = (r0, r1, y, f, n = 24) => t(new THREE.RingGeometry(r0, r1, n, 1).rotateX(-PI / 2), f, [0, y, 0]);
// Die Tribüne von der Seite, wie eine Treppe: [Abstand, Höhe]
const TREPPE = [[0.79, -0.2], [0.79, 0.33], [0.99, 0.33], [0.99, 0.66], [1.19, 0.66], [1.19, 0.99], [1.38, 0.99], [1.38, -0.34]].reverse().map(q => new THREE.Vector2(...q));
const rund = (grad, r, y = 0) => [Math.sin(grad * PI / 180) * r, y, Math.cos(grad * PI / 180) * r], feld = (grad, r, y = 0) => rund(grad, r, y + tief(r)); // Grad um die Rampe herum, 0 ist vorne, 90 rechts. feld: steht auf dem Boden
const SCHLANGE = [[68, 1.13, 0.08], [58, 0.98, 0.1], [48, 1.11, 0.11], [37, 0.96, 0.12], [26, 1.11, 0.12], [14, 0.97, 0.12], [2, 1.09, 0.13], [-8, 1.07, 0.34], [-7, 1.01, 0.62]].map(q => feld(...q));
const TAKT = 0.22; // so oft je Sekunde hüpft die kleine Rakete, die Schleuder spannt sich dazu
export const Startrampe = (b, s) => {
  // 1 Landeplatte
  b.matt(t(Dreh([[0.78, -0.16], [0.66, 0.06], [0.6, 0.11], [0, 0.11]], 22), m => m.y > 0.1 ? DUNKEL : 0x6d63b8), scheibe(0.44, 0.6, 0.12, m => Math.floor(Math.atan2(m.z, m.x) / 6.2832 * 12 + 12.01) % 2 ? GELB : DUNKEL), scheibe(0.24, 0.32, 0.118, WEISS, 20), t(Rohr(0.13, 0.13, 0.02, 14), ORANGE, [0, 0.109, 0]));
  // 2 Startlichter, das Licht läuft im Kreis
  if (s >= 2) { b.licht(kreis(10, 0.645, (x, y) => t(Kugel(0.1, 0), 0x22dc6c, [x, 0.15, y]))); b.dreht(c => c.licht(kreis(3, 0.645, (x, y) => t(Kugel(0.14, 1), 0x9cff7a, [x, 0.17, y]))), [0, 0, 0], (o, T) => { o.rotation.y = -T * 0.9; }); }
  // 3 Leiterturm mit Arm zur Rakete
  if (s >= 3) b.matt(bewege([...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) => t(kasten(0.075, 1.8, 0.075), ROT, [x * 0.13, 0.66, y * 0.13])), ...[0.3, 0.52, 0.74, 0.96, 1.18, 1.4].map(y => t(new THREE.CylinderGeometry(0.21, 0.21, 0.05, 4, 1, true), WEISS, [0, y, 0], [0, PI / 4, 0])), t(Kiste(0.44, 0.09, 0.44, 0.04), GELB, [0, 1.58, 0]), t(kasten(0.45, 0.09, 0.12), ROT, [0.335, 1.08, 0])], rund(249, 0.95), [0, -0.367, 0]));
  // 4 Zapfsäule
  if (s >= 4) { const o = feld(82, 0.95, 0.05), d = [0, 0.5, 0]; b.matt(bewege([t(Kiste(0.36, 0.24, 0.3, 0.04), DUNKEL, [0, -0.01, 0]), t(Kiste(0.3, 0.56, 0.24, 0.06), TUERKIS, [0, 0.38, 0]), t(Kiste(0.36, 0.1, 0.3, 0.04), WEISS, [0, 0.69, 0]), t(Rohr(0.1, 0.1, 0.05, 12), WEISS, [0, 0.47, 0.11], [PI / 2, 0, 0]), t(kasten(0.025, 0.09, 0.02), ROT, [0.02, 0.49, 0.145], [0, 0, -0.6]), t(Schlauch([[0.14, 0.6, -0.04], [0.31, 0.45, -0.02], [0.27, 0.18, 0.03], [0.16, 0.3, 0.09]], 0.035, 9), ORANGE)], o, d)); b.licht(bewege([t(Kugel(0.13, 1), 0xffe27a, [0, 0.85, 0])], o, d)); }
  // 5 Uhr, der Zeiger tickt rückwärts. Ab 9 steht sie oben auf der Tribüne
  if (s >= 5) { const hoch = s >= 9, o = hoch ? rund(204, 1.22, 1.43) : rund(145, 0.92, 1.28), r = hoch ? 0.34 : 0.36; b.matt(t(Rohr(0.045, 0.06, hoch ? 0.5 : 1.5, 6), DUNKEL, [o[0], o[1] - (hoch ? 0.25 : 0.75), o[2] - 0.04]), bewege([t(Rohr(r, r, 0.14, 20), GELB, [0, 0, 0], [PI / 2, 0, 0]), t(Rohr(r * 0.82, r * 0.82, 0.17, 20), WEISS, [0, 0, 0], [PI / 2, 0, 0]), kreis(8, r * 0.66, (x, y) => t(kasten(0.05, 0.05, 0.02), DUNKEL, [x, y, 0.09]))].flat(), o, [-0.35, 0.42, 0])); b.dreht(c => c.matt(t(kasten(0.06, r * 0.72, 0.03), ROT, [0, r * 0.28, 0.115]), t(Rohr(0.06, 0.06, 0.05, 8), DUNKEL, [0, 0, 0.115], [PI / 2, 0, 0])), o, (q, T) => { q.rotation.set(-0.35, 0.42, (Math.floor(T) + weich(0, 0.25, T % 1)) * PI / 4); }); }
  // 6 Dampf: Kissen am Rand, dazu zischende Wölkchen. Vorne liegt später die Schlange, ab 9 zischt es oben aus dem Leiterturm
  if (s >= 6) { const turm = s >= 9; b.matt((turm ? [[137, 1.13, 0.2]] : [...(s < 7 ? [[-68, 0.9, 0.3]] : []), [111, 0.88, 0.21], [190, 0.92, 0.3], [214, 0.94, 0.2], ...(s < 8 ? [[24, 0.92, 0.27], [47, 0.94, 0.19]] : [])]).map(([a, r, g]) => t(Kugel(g, 1), 0xffffff, feld(a, r, g * 0.5), [0, 0, 0], [1.15, 0.8, 1.15])));
    for (let i = 0; i < 3; i++) { const [x, , w] = rund(turm ? 249 : [-74, 118, s < 8 ? 38 : 205][i], 1); b.dreht(c => c.matt(t(Kugel(0.2, 1), 0xffffff), t(Kugel(0.14, 0), 0xffffff, [0.17, -0.06, 0.05])), [0, 0, 0], (o, T) => { const u = (T * 0.45 + i * (turm ? 0.333 : 0.36)) % 1, r = turm ? 0.95 + u * 0.35 : 0.78 + u * 0.42; o.position.set(x * r, turm ? 1.76 + u * 0.6 : 0.02 + u * 0.7, w * r); o.scale.setScalar(0.01 + (turm ? 1.3 : 1) * weich(0, 0.35, u) * (1 - weich(0.7, 1, u))); }); } }
  // 7 Zweite Rampe mit einer kleinen Rakete, die schon hüpft
  if (s >= 7) { const o = feld(-46, s >= 10 ? 1.05 : 1.02, 0.1), k = s >= 10 ? 0.88 : 1.07; b.matt(bewege([t(Rohr(0.3, 0.35, 0.32, 14), 0xf4f6ff, [0, -0.06, 0]), t(Rohr(0.24, 0.24, 0.02, 14), DUNKEL, [0, 0.1, 0]), t(Reif(0.27, 0.05, 14), GELB, [0, 0.1, 0], [PI / 2, 0, 0])], o, [0, 0, 0], k), stab(rund(-46, 0.58, 0.06), rund(-46, 0.82, -0.03), 0.08, GELB, 4)); b.dreht(c => { const g = s >= 10 ? 0.17 : 0.22, y = g * 2.24; c.matt(bewege(raketeTeile(ROT, WEISS), [0, y, 0], [0, -0.73, 0], g)); c.dreht(d => d.schein(bewege(flamme(-2.8), [0, y, 0], [0, 0, 0], g * 1.18)), [0, 0, 0], (q, T) => { q.visible = (T * TAKT) % 1 > 0.58; }); }, o, (q, T) => { const u = (T * TAKT) % 1, h = u < 0.6 ? 0 : Math.sin((u - 0.6) / 0.4 * PI); q.position.y = o[1] + 0.15 + h * (s >= 10 ? 2.1 : 0.7); q.rotation.z = u < 0.6 ? Math.sin(T * 24) * 0.03 * weich(0.3, 0.6, u) : 0; }); }
  // 8 In der Warteschlange wartet wirklich eine Schlange, Küken sitzen schon drauf
  if (s >= 8) {
    b.matt(t(Schlauch(SCHLANGE, 0.125, 28), m => Math.floor(Math.atan2(m.x, m.z) * 6.5 + 20) % 2 ? 0x7a4ce0 : 0xff4f9a), stab(SCHLANGE[0], feld(76, 1.27, 0.04), 0.12, 0xff4f9a, 6, 0.01));
    b.dreht(c => c.matt(t(Kugel(0.25, 1), 0xff4f9a, [0, 0.07, 0.07], [0, 0, 0], [1, 0.78, 1.2]), t(kasten(0.05, 0.02, 0.2), ROT, [0, -0.02, 0.42]), ...augen(0.13, 0.22, 0.13, 0.105)), SCHLANGE.at(-1), (o, T) => { o.rotation.set(-0.3, 0.45 + Math.sin(T * 0.8) * 0.45, Math.sin(T * 1.6) * 0.08); });
    b.matt(...[[53, 1.04, ROT], [37, 0.98, WEISS], [21, 1.05, 0x35c27a]].map(([a, r, f]) => bewege(kueki(f), feld(a, r, 0.22), [0, 0.45, 0], 1.15)));
  }
  // 9 Drei Etagen: eine Tribüne wie eine Treppe hinter der Rakete, jede Reihe hüpft für sich
  if (s >= 9) {
    const A = 148 * PI / 180, L = 86 * PI / 180; b.matt(t(new THREE.LatheGeometry(TREPPE, 9, A, L), m => [0.33, 0.66, 0.99].some(y => Math.abs(m.y - y) < 0.01) ? 0xfff0cc : Math.hypot(m.x, m.z) > 1.34 ? (Math.floor(((Math.atan2(m.x, m.z) + 6.2832) % 6.2832 - A) / L * 9) % 2 ? 0x6d63b8 : 0x8f7fe8) : m.y < 0.33 ? BLAU : m.y < 0.66 ? TUERKIS : 0xff5fb0), [-1, 1].map(q => t(new THREE.ShapeGeometry(new THREE.Shape(TREPPE.map(p => new THREE.Vector2(-q * p.x, p.y)))), 0x6d63b8, [0, 0, 0], [0, A + (q > 0 ? L : 0) + q * PI / 2, 0])));
    [[0.89, 0.33, [158, 176]], [1.09, 0.66, [155, 171, 219]], [1.28, 0.99, [153, 167, 181, 226]]].forEach(([r, y, g], i) => b.dreht(c => c.matt(g.map((w, k) => bewege(kueki([ROT, BLAU, 0x35c27a, WEISS][(i + k) % 4]), rund(w, r, y), [0, (w - 149) * PI / 360, 0], 1.1))), [0, 0, 0], (o, T) => { o.position.y = Math.abs(Math.sin(T * 2.6 + i * 1.05)) * 0.07; }));
  }
  // 10 Raketenschleuder: eine riesige Astgabel mit breitem Gummi, die Rakete sitzt mitten drin. Sie spannt sich langsam und schnellt zurück
  if (s >= 10) {
    b.matt(t(new THREE.CylinderGeometry(0.57, 0.5, 0.15, 16, 1, true), 0x7a3f22, [0, 0.34, 0]));
    for (const q of [0, 1]) b.dreht(c => c.matt(t(ast([[0.74, -0.34, 0], [1.0, 0.1, 0], [1.1, 0.7, 0], [1.16, 1.35, 0], [1.27, 1.9, 0], [1.42, 2.4, 0]], 0.25, 0.19), 0xd27d36), t(Rohr(0.19, 0.19, 0.04, 7), 0xffe6bd, [1.425, 2.415, 0], [0, 0, -0.29]), t(Rohr(0.235, 0.245, 0.26, 8), ROT, [1.31, 2.02, 0], [0, 0, -0.27]), stab([1.2, 1.15, 0], [1.42, 1.42, 0], 0.08, 0xd27d36, 5, 0.06), blatt(0.42, 0.3, 0x6fd84a, [0, 0, 0.9], [1.4, 1.4, 0])).licht(t(kasten(0.19, 1.8, 0.06), 0xffd93b, [0.88, 1.17, 0], [0, 0, -0.373])), [0, 0, 0], (o, T) => { const u = (T * TAKT) % 1; o.rotation.set(0, 0.35 + q * PI, u < 0.6 ? 0.07 * weich(0.1, 0.6, u) : 0.07 * Math.exp(-(u - 0.6) * 16) * Math.cos((u - 0.6) * 70)); });
  }
};

// ---------- Garten ----------
// G rechnet quer und nach vorne in den Platz um: Der Garten ist etwas nach links gedreht, so steht er gerade zur Kamera
const GD = -0.35, G = (q, v, y = 0) => [0.94 * q - 0.342 * v, y + tief(Math.hypot(q, v)), 0.342 * q + 0.94 * v], garten = (teile, q, v, y = 0, g = 1, dreh = 0) => bewege(teile.flat(4), G(q, v, y), [0, GD + dreh, 0], g);
const beet = (b, h) => [t(kasten(b, 0.1, h), 0x6b4228, [0, 0.08, 0]), ...[-1, 1].flatMap(q => [t(kasten(b + 0.12, 0.38, 0.07), 0xc98a4a, [0, -0.04, q * (h / 2 + 0.02)]), t(kasten(0.07, 0.38, h + 0.1), 0xb9743f, [q * (b / 2 + 0.02), -0.04, 0])])];
const salat = (innen, mitte, aussen, n = 5) => [t(Kugel(0.12, 0), innen, [0, 0.23, 0]), ...kreis(n - 1, 0.11, (x, y) => t(Kugel(0.135, 0), mitte, [x, 0.17, y])), ...kreis(n, 0.18, (x, y) => t(Kugel(0.145, 0), aussen, [x, 0.07, y], [0, 0, 0], [1, 0.6, 1]), 0.3)];
// Zwei Augen, die schräg nach oben schauen, mit wenigen Dreiecken
const guck = (x, y, w, r) => [-1, 1].flatMap(q => [t(kappe(r, 1.45, 8, 2), 0xffffff, [q * x, y, w], [-0.45, 0, 0]), t(kappe(r * 1.07, 0.72, 8, 1), AUGE, [q * x, y, w], [-0.55, -q * 0.15, 0])]);
// Karotte, dick und rund, unten spitz, mit wehendem Kraut
const karotte = [t(Dreh([[0.045, 0], [0.095, 0.15], [0.135, 0.33], [0.115, 0.42], [0, 0.46]], 7), m => m.y > 0.15 && m.y < 0.33 ? 0xffa53d : 0xff8420), ...[0, 1, 2, 3].map(i => blatt(0.44, 0.2, i % 2 ? 0x55c84a : 0x9af05e, [0, i * 1.571 + 0.5, i % 2 ? 1.05 : 1.3], [0, 0.42, 0], 0.3))];
// Gartenzwerg, etwa 1 hoch, schaut nach +z. Er legt den Kopf in den Nacken, so sieht man sein Gesicht auch von oben
const zwerg = (mantel, muetze = ROT) => [...[-1, 1].flatMap(q => [t(kasten(0.15, 0.1, 0.22), 0x5e3620, [q * 0.1, 0.04, 0.05]), t(new THREE.OctahedronGeometry(0.09), 0xffcfa6, [q * 0.22, 0.3, 0.1])]), t(Rohr(0.14, 0.25, 0.38, 7), mantel, [0, 0.25, 0]),
  ...bewege([...[-1, 1].flatMap(q => [t(Kugel(0.055, 0), 0xffffff, [q * 0.08, 0.6, 0.145]), t(new THREE.OctahedronGeometry(0.046), AUGE, [q * 0.075, 0.615, 0.175], [0.5, 0, 0]), t(new THREE.OctahedronGeometry(0.1), 0xffffff, [q * 0.075, 0.48, 0.16], [0, 0, -q * 0.4], [1.2, 0.75, 0.8])]), t(Kugel(0.18, 0), 0xffcfa6, [0, 0.54, 0.01]), t(Kegel(0.18, 0.36, 7), 0xffffff, [0, 0.33, 0.11], [PI - 0.15, 0, 0], [1, 1, 0.6]), t(Kugel(0.055, 0), 0xff8a7a, [0, 0.535, 0.2]), t(Kegel(0.22, 0.5, 8), muetze, [0, 0.9, -0.08], [-0.25, 0, 0])], [0, 0.02, 0.12], [-0.3, 0, 0])];
// Fünfeck wie ein Hausgiebel, d tief
const giebel = (b, wand, first, d) => { const f = new THREE.Shape(); f.moveTo(-b, 0); f.lineTo(b, 0); f.lineTo(b, wand); f.lineTo(0, first); f.lineTo(-b, wand); return new THREE.ExtrudeGeometry(f, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2); };
const STROH = 0xffd257;
export const Garten = (b, s) => {
  const k = s >= 5 ? 0.72 : 1, hin = s >= 5 ? 0.15 : s >= 2 ? 0.14 : 0, gross = s >= 10, blaetter = s >= 9 ? 4 : 5;
  // 1 Salatköpfe, in der Mitte ein Rotkohl. 2 Dahinter die Karottenreihe
  b.matt(garten([beet(1.16, 0.5), ...[-1, 1].map(q => bewege(salat(0xf2ffa8, 0xa6e34a, 0x3fa536, blaetter), [q * 0.41, 0.13, 0], [0, q + 1, 0], 1.04))], 0, hin, 0, k));
  b.dreht(c => c.matt(bewege([...salat(0xc9a2bd, 0x8a4a78, 0x56295a, blaetter)], [0, 0, 0], [0, 0, 0], 1.02 * k)), G(0, hin, 0.13 * k), (o, T) => { const a = Math.sin(T * 2.2); o.rotation.set(0, GD, a * 0.03); o.scale.set(1 - a * 0.015, 1 + a * 0.025, 1 - a * 0.015); });
  if (s >= 2) b.matt(garten([beet(1.16, 0.34), ...[-0.42, -0.14, 0.14, 0.42].map((x, i) => bewege(karotte, [x, 0.1, 0], [0, i * 0.9, 0], 1.08))], 0, hin - 0.5 * k, 0, k));
  // 3 Gießkanne mit Propeller, sie zieht über die Reihen und regnet
  if (s >= 3) b.dreht(c => {
    c.matt(bewege([t(Rohr(0.19, 0.23, 0.32, 10), GELB), t(Rohr(0.2, 0.2, 0.03, 10), 0xfff0b0, [0, 0.16, 0]), stab([0.14, -0.06, 0], [0.44, 0.14, 0], 0.045, 0xffa51f), t(Rohr(0.12, 0.05, 0.1, 8), 0xffa51f, [0.49, 0.17, 0], [0, 0, -0.98]), t(new THREE.TorusGeometry(0.17, 0.03, 4, 8, PI * 1.1), 0xffa51f, [-0.17, 0.02, 0], [0, 0, 1.4])], [0, 0, 0], [0, 0, -0.42]));
    c.dreht(d => d.matt(t(Rohr(0.03, 0.03, 0.24, 5), DUNKEL, [0, -0.1, 0]), t(Kugel(0.07, 0), GELB), ...kreis(3, 0.25, (x, y, a) => t(Rohr(1, 1, 1, 8), ROT, [x, 0, y], [0, -a, 0], [0.24, 0.035, 0.1]))), [0.03, 0.38, 0], (o, T) => { o.rotation.y = T * 7; });
    c.dreht(d => d.licht(...Array.from({ length: 12 }, (_, i) => t(Kegel(0.045, 0.15, 4), 0x7fe9ff, [0.5 + (i % 4) * 0.06, -0.16 - (i >> 2) * 0.24 - (i % 4) * 0.06, (i % 3 - 1) * 0.08]))), [0, 0, 0], (o, T) => { o.position.y = -((T * 1.1) % 0.24); });
  }, G(-0.36, 0.1, 1.1), (o, T) => { const q = Math.sin(T * 0.6) * 0.2 - (gross ? 0.34 : 0.42), v = gross ? 0.24 : 0.12; o.position.set(0.94 * q - 0.342 * v, (gross ? 0.9 : 1.34) + Math.sin(T * 1.7) * 0.05, 0.342 * q + 0.94 * v); o.rotation.set(0, GD, Math.sin(T * 1.7 + 1) * 0.06); o.scale.setScalar(gross ? 0.86 : 1); });
  // 4 Vogelscheuche, der Vogel sitzt drauf und hat keine Angst
  if (s >= 4) b.dreht(c => c.matt(t(Rohr(0.035, 0.045, 0.8, 5), HOLZ, [0, 0.25, 0]), t(kasten(0.36, 0.42, 0.22), BLAU, [0, 0.76, 0]), t(kasten(0.13, 0.13, 0.03), GELB, [0.07, 0.68, 0.11], [0, 0, 0.3]), t(Kegel(0.24, 0.22, 7), STROH, [0, 0.5, 0]),
    ...[-1, 1].flatMap(q => [t(kasten(0.34, 0.14, 0.15), BLAU, [q * 0.3, 0.86, 0], [0, 0, -q * 0.16]), t(Kegel(0.1, 0.2, 5), STROH, [q * 0.5, 0.82, 0], [0, 0, q * 1.4])]),
    ...bewege([...[-1, 1].flatMap(q => [t(Kugel(0.05, 0), 0xffffff, [q * 0.075, 1.19, 0.15]), t(Kugel(0.033, 0), AUGE, [q * 0.07, 1.2, 0.19])]), t(Kugel(0.19, 1), 0xf7dcae, [0, 1.15, 0]), t(Kegel(0.045, 0.16, 5), ORANGE, [0, 1.13, 0.24], [PI / 2, 0, 0]), t(new THREE.TorusGeometry(0.08, 0.014, 3, 6, PI), 0x7a3a2b, [0, 1.09, 0.17], [0.3, 0, PI]),
      t(Rohr(0.3, 0.32, 0.04, 10), STROH, [0, 1.3, -0.03], [-0.2, 0, 0]), t(Kegel(0.19, 0.28, 8), STROH, [0, 1.44, -0.06], [-0.2, 0, 0]), t(Rohr(0.175, 0.19, 0.06, 8), ROT, [0, 1.34, -0.04], [-0.2, 0, 0])], [0, 0.03, 0.24], [-0.25, 0, 0]),
    t(Kugel(0.1, 0), DUNKEL, [-0.42, 1.03, 0], [0, 0, 0.3], [1.2, 1, 0.9]), t(Kugel(0.075, 0), DUNKEL, [-0.34, 1.14, 0.03]), t(Kegel(0.03, 0.1, 4), GELB, [-0.25, 1.14, 0.05], [0, 0, -PI / 2]), t(Kugel(0.024, 0), 0xffffff, [-0.31, 1.17, 0.09])), G(gross ? 0.98 : 0.62, -0.62), (o, T) => { o.rotation.set(0, GD, Math.sin(T * 1.2) * 0.06); o.scale.setScalar(gross ? 0.75 : 1); });
  // 5 Gewächshaus, innen brennt Licht
  if (s >= 5) {
    b.matt(garten([t(kasten(0.66, 0.24, 0.52), WEISS, [0, -0.07, 0]), ...[-0.24, 0.24].flatMap(w => [stab([-0.3, 0, w], [-0.3, 0.4, w], 0.024, 0xffffff, 4), stab([0.3, 0, w], [0.3, 0.4, w], 0.024, 0xffffff, 4), stab([-0.3, 0.4, w], [0, 0.66, w], 0.024, 0xffffff, 4), stab([0.3, 0.4, w], [0, 0.66, w], 0.024, 0xffffff, 4)]), t(kasten(0.05, 0.05, 0.54), 0xffffff, [0, 0.66, 0]), ...[-0.3, 0.3].map(x => t(kasten(0.05, 0.05, 0.54), 0xffffff, [x, 0.4, 0])), ...[[-0.17, 0.1], [0.16, 0.12], [0, -0.1]].flatMap(([x, w]) => [t(Kugel(0.13, 0), 0x3fae4a, [x, 0.2, w]), t(new THREE.OctahedronGeometry(0.065), ROT, [x + 0.06, 0.27, w + 0.08]), t(new THREE.OctahedronGeometry(0.065), ROT, [x - 0.06, 0.2, w + 0.1])])], 0.87, -0.08));
    b.licht(garten([t(giebel(0.28, 0.4, 0.64, 0.02), 0xffdf6a, [0, 0.03, -0.22]), t(kasten(0.58, 0.03, 0.46), 0xffe27a, [0, 0.075, 0]), t(Kugel(0.11, 1), 0xfffbd0, [0, 0.45, 0])], 0.87, -0.08)); b.glas(garten([t(giebel(0.3, 0.4, 0.66, 0.5), 0xffef9a)], 0.87, -0.08));
  }
  // 6 Drei Gartenzwerge hüpfen reihum
  if (s >= 6) (s >= 9 ? [[-0.74, 0.72, BLAU], [-0.4, 0.83, 0xff9a2f], [-0.06, 0.86, TUERKIS]] : [[-0.5, 0.72, BLAU], [-0.06, 0.8, 0xff9a2f], [0.38, 0.74, TUERKIS]]).forEach(([q, v, f], i) => b.dreht(c => c.matt(bewege(zwerg(f), [0, 0, 0], [0, 0, 0], s >= 9 ? 0.56 : 0.64)), G(q, v), (o, T) => { const u = (T * 0.8 - i / 3) % 1; o.position.y = tief(Math.hypot(q, v)) + (u < 0.3 ? Math.sin(u / 0.3 * PI) * 0.18 : 0); o.rotation.y = GD + Math.sin(T * 0.9 + i) * 0.3; }));
  // 7 Kürbishaus
  if (s >= 7) {
    const kuerbis = new THREE.SphereGeometry(1, 16, 7), p = kuerbis.attributes.position; for (let i = 0; i < p.count; i++) { const r = i % 17 % 2 ? 1 : 0.84; p.setXYZ(i, p.getX(i) * r, p.getY(i), p.getZ(i) * r); }
    b.matt(garten([t(kuerbis, 0xff8420, [0, 0.36, 0], [0, 0, 0], [0.45, 0.4, 0.45]), t(Schlauch([[0, 0.7, 0], [0.02, 0.84, 0], [0.12, 0.95, 0]], 0.055, 3), 0x3f8f3a), ...kreis(5, 0, (x, y, a) => blatt(0.32, 0.26, 0x55b83c, [0, a, -0.25], [0, 0.78, 0])), t(Rohr(0.13, 0.13, 0.1, 10), 0x7a4a2b, [0, 0.27, 0.37], [PI / 2, 0, 0]), t(kasten(0.26, 0.27, 0.1), 0x7a4a2b, [0, 0.14, 0.37]), t(Kugel(0.025, 0), GELB, [0.07, 0.18, 0.43])], -0.9, -0.08, 0, 0.93, 0.12));
    b.licht(garten([-1, 1].map(q => t(Rohr(0.085, 0.085, 0.08, 10), 0xffef8a, [q * 0.23, 0.47, 0.31], [PI / 2 - 0.25, 0, 0])), -0.9, -0.08, 0, 0.93, 0.12));
  }
  // 8 Bohnenranke, höher als alles andere
  if (s >= 8) b.dreht(c => { const h = 2.5, ranke = p => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => V(Math.cos(i * 1.5 + p) * (0.11 - i * 0.006), i / 8 * h, Math.sin(i * 1.5 + p) * (0.11 - i * 0.006)))), 13, 0.068, 4); c.matt(t(ranke(0), 0x3cb551), t(ranke(PI), 0x9be85a), ...Array.from({ length: 10 }, (_, i) => blatt(0.56 - i * 0.015, 0.36, i % 2 ? 0x4cd054 : 0xa6f26a, [0, 2.4 + i * 2.4, 0.45], [0, 0.465 + i * 0.215, 0])), ...[0, 1, 2].map(i => t(Kugel(0.1, 0), 0xe4ff7a, [Math.cos(i * 2.1) * 0.2, 1.1 + i * 0.5, Math.sin(i * 2.1) * 0.2], [0, 0, 0.3], [0.7, 2.2, 0.7]))); }, G(gross ? -0.86 : -0.56, -0.64), (o, T) => { o.rotation.set(Math.sin(T * 0.7) * 0.02, 0, Math.sin(T * 0.9) * 0.035); });
  // 9 Ein Zwerg reitet auf der Schnecke, sie kriecht langsam hin und her
  if (s >= 9) b.dreht(c => c.matt(t(Kugel(0.22, 1), 0xb6ee4e, [0.04, 0.1, 0], [0, 0, 0], [2.3, 0.55, 0.95]), stab([0.36, 0.1, 0], [0.52, 0.46, 0], 0.11, 0xb6ee4e, 6), t(Kugel(0.17, 1), 0xb6ee4e, [0.55, 0.5, 0]), ...[-1, 1].flatMap(q => [stab([0.55, 0.58, q * 0.07], [0.6, 0.8, q * 0.15], 0.03, 0xb6ee4e, 4), t(Kugel(0.1, 0), 0xffffff, [0.61, 0.85, q * 0.15]), t(Kugel(0.062, 0), AUGE, [0.67, 0.87, q * 0.15])]),
    t(Kugel(0.37, 1), 0x8a4ce8, [-0.1, 0.42, 0], [0, 0, 0], [1, 1, 0.66]), ...[[0.27, 0.46, 0xffd23f], [0.18, 0.54, 0x8a4ce8], [0.09, 0.6, 0xffd23f]].map(([r, d, f]) => t(Rohr(r, r, d, 10), f, [-0.1, 0.42, 0], [PI / 2, 0, 0])), bewege(zwerg(0xff7ab8), [-0.08, 0.72, 0], [0, PI / 2 + 0.6, 0], 0.62)), G(0.7, 0.68), (o, T) => { const u = Math.sin((T - AN) * 0.4), q = 0.7 - 0.1 * u, v = 0.68, w = Math.sin(T * 2.6); o.position.set(0.94 * q - 0.342 * v, tief(0.98), 0.342 * q + 0.94 * v); o.rotation.y = GD + PI + 0.6; o.scale.set(1 + w * 0.05, 1 - w * 0.03, 1); });
  // 10 Der größte Gartenzwerg im All schaut nach, ob alles wächst. Auch er legt den Kopf in den Nacken
  if (gross) b.dreht(c => c.matt(...[-1, 1].flatMap(q => [stab([q * 0.32, 1.1, 0.04], [q * 0.42, 0.78, 0.4], 0.15, 0x7a4ce0, 6, 0.12), t(Kugel(0.15, 0), 0xffcfa6, [q * 0.42, 0.72, 0.46])]),
    t(Dreh([[0.52, 0.04], [0.56, 0.25], [0.48, 0.75], [0.34, 1.18], [0.2, 1.32]], 12), 0x9b6bff), t(Rohr(0.535, 0.555, 0.13, 12), 0x5e3620, [0, 0.45, 0]), t(kasten(0.2, 0.2, 0.06), GELB, [0, 0.45, 0.54]),
    ...bewege([...[-1, 1].flatMap(q => [t(Kugel(0.17, 0), 0xffffff, [q * 0.2, 1.36, 0.32], [0, 0, q * -0.4], [1.3, 0.75, 0.8]), t(Kugel(0.17, 0), 0xffffff, [q * 0.32, 1.32, 0.1]), t(Kugel(0.08, 0), 0xffa09a, [q * 0.25, 1.5, 0.27]), t(kasten(0.19, 0.06, 0.06), 0xffffff, [q * 0.17, 1.87, 0.3], [-0.4, 0, q * 0.12])]),
      t(Kugel(0.37, 1), 0xffcfa6, [0, 1.56, 0]), t(Kegel(0.4, 0.9, 9), 0xffffff, [0, 1.02, 0.24], [PI - 0.2, 0, 0], [1, 1, 0.55]), t(Kugel(0.125, 1), 0xff8a7a, [0, 1.53, 0.4]), t(new THREE.CircleGeometry(0.13, 8, PI, PI), 0xc0203a, [0, 1.3, 0.47], [-0.35, 0, 0]), ...augen(0.15, 1.7, 0.27, 0.115),
      t(Rohr(0.42, 0.47, 0.12, 12), 0xc0203a, [0, 1.87, 0.0], [-0.3, 0, 0]), t(Rohr(0.23, 0.42, 0.55, 10), ROT, [0, 2.13, -0.09], [-0.3, 0, 0]), t(Kegel(0.23, 0.5, 10), ROT, [0.07, 2.57, -0.21], [-0.15, 0, -0.3])], [0, 0.03, 0.26], [-0.2, 0, 0]),
    t(Kegel(0.16, 0.85, 8), 0xff8a2f, [0.44, 0.9, 0.62], [PI, 0, 0.1]), ...[-0.4, 0, 0.4].map((q, i) => t(Kegel(0.08, 0.4, 4), i === 1 ? 0x8bea5a : 0x4cc24f, [0.48 + q * 0.2, 1.48, 0.62], [0, 0, -q]))), G(0, -0.9), (o, T) => { o.rotation.set(-0.05, GD + Math.sin(T * 0.7) * 0.2, Math.sin(T * 1.4) * 0.03); o.scale.setScalar(0.94); });
};

// ---------- Funkturm ----------
// Der Turm steht weit links auf dem Planeten: Die Kamera sieht ihn meist von seiner linken Seite. FW ist die Richtung, in die sein Gesicht schaut.
// F rechnet um: x nach rechts, y hoch, w zur Kamera hin
const FW = -1.22, F = (x, y, w) => [x * Math.cos(FW) + w * Math.sin(FW), y, w * Math.cos(FW) - x * Math.sin(FW)];
// Schüssel, offen nach +z, der Rand liegt bei z = 0. Die innere Schale zeigt nach innen, sonst läge sie in ihrem eigenen Schatten, die äußere sieht man von hinten
const schuessel = (r, f, rand, n = 9) => [t(new THREE.SphereGeometry(r * 1.25, n, 2, 0, 6.2832, 0, 0.93).rotateX(PI / 2).scale(1, 1, -1).translate(0, 0, r * 0.747), f), t(new THREE.SphereGeometry(r * 1.3, n, 2, 0, 6.2832, 0, 0.93).rotateX(-PI / 2).translate(0, 0, r * 0.747), n > 10 ? rand : f), t(new THREE.TorusGeometry(r, r * 0.1, 4, n), rand), stab([0, -r * 0.96, 0], [0, 0, r * 0.62], r * 0.06, DUNKEL, 4), t(Kugel(r * 0.21, n > 10 ? 1 : 0), ROT, [0, 0, r * 0.62])];
// Gestreifter Mast, h hoch, mit k Querstäben wie eine Fischgräte. Der unterste sitzt auf der Höhe von und reicht l weit
const antenne = (h, d, n, l, von, k) => [...Array.from({ length: n }, (_, i) => t(Rohr(d, d, h / n, 7), i % 2 ? WEISS : ORANGE, [0, h * (i + 0.5) / n, 0])), ...Array.from({ length: k }, (_, i) => { const y = von + 0.24 * i, x = l * (1 - i * 0.25); return [t(kasten(x * 2, 0.075, 0.075), WEISS, [0, y, 0]), ...(k > 1 ? [-1, 1].map(q => t(kasten(0.12, 0.12, 0.12), GELB, [q * x, y, 0])) : [])]; }).flat()];
// Gerader Gitterturm auf vier Beinen, rot und weiß
const gitter = (h, r0, r1, n = 3) => { const p = (k, i) => { const r = r0 + (r1 - r0) * i / n, a = k * PI / 2 + PI / 4; return [Math.cos(a) * r, h * i / n, Math.sin(a) * r]; }; return Array.from({ length: n * 4 }, (_, j) => { const i = j >> 2, k = j % 4; return [stab(p(k, i), p(k, i + 1), 0.05, i % 2 ? WEISS : ROT, 4), stab(p(k, i), p(k + 1, i + 1), 0.028, i % 2 ? ROT : WEISS, 3), stab(p(k, i + 1), p(k + 1, i + 1), 0.03, i % 2 ? WEISS : ROT, 3)]; }).flat(); };
export const Funkturm = (b, s) => {
  const H = 1, W = s >= 10 ? -0.5 : 0, y0 = s >= 10 ? -0.05 : 0, kopf = s >= 7, hoch = kopf ? 0.46 : s >= 4 ? 0.72 : 1.62, spitze = y0 + (s < 4 ? 0.05 : kopf ? H + 0.7 : H) + hoch;
  b.matt(bewege([t(Dreh([[0.5, -0.16], [0.42, 0.06], [0, 0.06]], 14), TUERKIS), t(Rohr(0.16, 0.26, 0.14, 10), WEISS, [0, 0.1, 0])], F(0, y0, W)));
  // 1 Lange Antenne, 2 rotes Blinklicht, ab 6 sitzt links und rechts eine kleine Schüssel daran
  const mast = c => {
    c.matt(kopf ? antenne(hoch, 0.055, 3, 0.45, 0.26, 1) : s >= 6 ? antenne(hoch, 0.07, 3, 0.48, 0.3, 1) : s >= 4 ? antenne(hoch, 0.07, 3, 0.44, 0.26, 2) : antenne(hoch, 0.08, 5, 0.52, 1, 3));
    if (s >= 6) for (const q of [-1, 1]) c.matt(bewege(schuessel(kopf ? 0.18 : 0.22, q < 0 ? 0xffd23f : 0xff6fb8, 0xffffff), [q * (kopf ? 0.45 : 0.48), kopf ? 0.26 : 0.3, kopf ? 0.15 : 0.18], [-0.4, q * 0.2, 0]));
    if (s === 1) c.matt(t(Kugel(0.14, 1), GELB, [0, hoch, 0])); else c.dreht(d => d.licht(t(Kugel(0.16, 1), 0xff3048)).glas(t(Kugel(0.27, 1), 0xff6a6a)), [0, hoch + 0.1, 0], (o, T) => { o.scale.setScalar(0.85 + 0.35 * (0.5 + 0.5 * Math.sin(T * 3.6))); });
  };
  if (!kopf) b.dreht(mast, F(0, s >= 4 ? H : 0.05, 0), (o, T) => { o.rotation.set(0, FW + Math.sin((T - AN) * 0.7) * 0.4, Math.sin(T * 1.7) * 0.04); });
  // 4 Gitterturm
  if (s >= 4) b.matt(bewege([...gitter(H, 0.42, 0.2), t(Rohr(0.3, 0.24, 0.07, 8), GELB, [0, H, 0])], F(0, y0, W), [0, FW, 0]));
  // Eine Schüssel auf ihrem Ständer, sie schwenkt hin und her. In Stufe 3 hält sie der Mast
  const teller = ([x, y, w, r], f, rand, n, weite, i) => {
    b.matt(stab(s >= 4 ? F(x, tief(Math.hypot(x, w)) - 0.06, w) : F(0, y, 0), F(x, y, w), 0.05, WEISS, 5, 0.04));
    b.dreht(c => c.matt(bewege([...bewege(schuessel(r, f, rand, n), [0, 0, r * 0.66 + 0.02]), t(Kugel(r * 0.18, 0), DUNKEL)], [0, 0, 0], [-0.4, 0, 0])), F(x, y, w), (o, T) => { o.rotation.y = FW + Math.sin((T - AN) * 0.7 + i * 0.5) * weite; });
  };
  // 3 Große Schüssel, 6 dazu fünf kleine: zwei an der Antenne, drei auf Ständern
  if (s >= 3) teller(s >= 10 ? [-0.98, 0.2, 0.42, 0.34] : s >= 9 ? [-0.68, 0.24, 0.36, 0.36] : s >= 4 ? [-0.66, 0.44, 0.36, 0.44] : [0, 0.6, 0.2, 0.5], 0xffffff, ORANGE, 14, s >= 4 ? 0.55 : 0.8, 0);
  if (s >= 6) (s >= 10 ? [[0.92, 0.16, 0.48, 0.22], [-1.06, 0.36, -0.34, 0.22], [0.98, 0.3, -0.14, 0.24]] : [[0.62, 0.24, 0.4, 0.24], [0.1, 0.14, 0.66, 0.2], [0.9, s >= 9 ? 0.34 : 0.46, -0.06, 0.24]]).forEach((p, i) => teller(p, [0x8be04a, 0xb98bff, 0x35d0c0][i], 0xffffff, 9, 0.5, i + 1));
  // 5 Blaue Funkwellen steigen auf und werden größer
  if (s >= 5) for (let i = 0; i < 3; i++) b.dreht(c => c.licht(t(new THREE.TorusGeometry(1, 0.08, 4, 20), [0x3fd8ff, 0x7deaff, 0x3fd8ff][i], [0, 0, 0], [PI / 2, 0, 0])), F(0, spitze, W), (o, T) => { const u = (T * 0.34 + i / 3) % 1, r = 0.2 + u * 0.7; o.position.y = spitze + 0.02 + u * 0.42; o.scale.set(r, r * (1 - weich(0.75, 1, u)) + 0.001, r); });
  // 7 Großer Bildschirm mit Funkspuren, 8 zwei Lauschschüsseln, 9 Greifarme. Der Kopf dreht sich langsam hin und her
  if (kopf) b.dreht(c => {
    c.matt(t(Kiste(0.96, 0.7, 0.34, 0.05), 0x55606e, [0, 0.36, 0]), t(Kiste(0.86, 0.58, 0.06, 0.03), 0x0b1420, [0, 0.37, 0.17]), t(kasten(1.0, 0.06, 0.38), 0xa9743c, [0, 0.03, 0]), ...[-1, 1].map(q => t(kasten(0.07, 0.5, 0.3), 0x38424e, [q * 0.49, 0.36, 0.02])));
    c.licht(t(new THREE.TorusGeometry(0.2, 0.008, 3, 24), 0x2f8f86, [-0.17, 0.38, 0.206]), t(new THREE.TorusGeometry(0.1, 0.006, 3, 18), 0x2f8f86, [-0.17, 0.38, 0.206]), t(kasten(0.4, 0.008, 0.004), 0x1f5f5a, [-0.17, 0.38, 0.206]), t(kasten(0.008, 0.4, 0.004), 0x1f5f5a, [-0.17, 0.38, 0.206]), ...[[-0.1, 0.46], [-0.27, 0.33], [-0.13, 0.27]].map(([x, y]) => t(new THREE.CircleGeometry(0.018, 7), 0xffb45a, [x, y, 0.212])));
    c.dreht(mast, [0, 0.68, 0], (o, T) => { o.rotation.z = Math.sin(T * 2.1) * 0.06; });
    c.dreht(d => d.licht(t(kasten(0.19, 0.014, 0.004), 0x8ff5e2, [0.095, 0, 0])), [-0.17, 0.38, 0.21], (o, T) => { o.rotation.z = -T * 1.6; });
    for (let i = 0; i < 6; i++) c.dreht(d => d.licht(t(kasten(0.036, 0.1, 0.004), i === 2 ? 0xffb45a : 0x6fd0ff, [0, 0.05, 0])), [0.12 + i * 0.055, 0.2, 0.206], (o, T) => { o.scale.y = 0.5 + 2.4 * Math.abs(Math.sin(T * (1.1 + i * 0.37) + i * 1.9)); });
    if (s >= 8) for (const q of [-1, 1]) c.dreht(d => d.matt(stab([0, 0, 0], [q * 0.2, 0.04, 0], 0.05, 0x38424e, 6), ...bewege(schuessel(0.34, 0xb9c2ce, 0xa9743c, 12), [q * 0.34, 0.06, 0.04], [-0.1, q * 0.42, 0])), [q * 0.48, 0.4, 0], (o, T) => { o.rotation.y = q * 0.22 * Math.sin(T * 0.9 + q); o.rotation.x = 0.1 * Math.sin(T * 0.7 + q * 2); });
    // Greifarme mit Gelenk und drei Klauen, sie winken
    if (s >= 9) for (const q of [-1, 1]) {
      c.matt(t(Schlauch([[q * 0.1, -0.15, 0], [q * 0.5, -0.16, 0.06], [q * 0.9, -0.24, 0.12]], 0.06, 5), 0x7d8896));
      c.dreht(d => d.matt(t(Kugel(0.1, 1), 0xa9743c), stab([0, 0, 0], [0, 0.34, 0], 0.055, 0x7d8896, 6), t(Rohr(0.1, 0.1, 0.09, 8), 0x38424e, [0, 0.38, 0]), ...[-0.62, 0, 0.62].flatMap(a => [stab([Math.sin(a) * 0.08, 0.42, 0], [Math.sin(a) * 0.27, 0.55, 0], 0.032, 0xb9c2ce, 5), stab([Math.sin(a) * 0.27, 0.55, 0], [Math.sin(a) * 0.17, 0.7, 0], 0.028, 0xb9c2ce, 5, 0.01)])), [q * 0.9, -0.24, 0.12], (o, T) => { o.rotation.set(-0.35, 0, -q * (0.42 + Math.sin(T * 4 + q) * 0.28)); });
    }
  }, F(0, y0 + H + 0.02, W), (o, T) => { o.rotation.y = FW + Math.sin((T - AN) * 0.8) * (s >= 10 ? 0.4 : 0.6) - 0.1; });
  // 10 Rotes Riesentelefon, es klingelt und der Hörer hüpft
  if (s >= 10) {
    const o = F(0, -0.08, 0.62), g = 0.9, seite = new THREE.Shape(); [[-0.42, 0], [0.46, 0], [0.46, 0.14], [0.12, 0.56], [-0.3, 0.56]].forEach(([x, y], i) => i ? seite.lineTo(x, y) : seite.moveTo(x, y));
    const rumpf = new THREE.ExtrudeGeometry(seite, { depth: 1.1, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.07, bevelSegments: 1 }).translate(0, 0, -0.55).rotateY(-PI / 2);
    b.matt(bewege([t(kasten(1.3, 0.3, 1.0), 0x9c1730, [0, -0.12, 0.02]), t(rumpf, 0xf0243f, [0, 0.06, 0]), ...[-1, 1].map(q => t(Kiste(0.2, 0.2, 0.26, 0.06), 0xb01a34, [q * 0.34, 0.76, -0.08]))], o, [0, FW, 0], g));
    b.dreht(c => {
      // Die Wählscheibe dreht sich ein Stück und läuft zurück
      c.dreht(d => d.matt(t(Rohr(0.33, 0.35, 0.08, 18), 0xfff6e0, [0, 0, 0], [PI / 2, 0, 0]), ...kreis(9, 0.22, (x, y) => t(Rohr(0.055, 0.055, 0.03, 7), DUNKEL, [x, y, 0.04], [PI / 2, 0, 0]), 0.35), t(Rohr(0.11, 0.11, 0.06, 10), GELB, [0, 0, 0.05], [PI / 2, 0, 0])), [0, 0.45, 0.39], (q, T) => { const u = (T * 0.42) % 1; q.rotation.set(-0.68, 0, -1.6 * weich(0.62, 0.75, u) * (1 - weich(0.77, 0.98, u))); });
      c.dreht(d => d.matt(t(Schlauch([[-0.62, -0.04, 0], [-0.42, 0.16, 0], [0, 0.22, 0], [0.42, 0.16, 0], [0.62, -0.04, 0]], 0.11, 10), 0xf0243f), ...[-1, 1].flatMap(q => [t(Rohr(0.2, 0.25, 0.16, 10), 0xf0243f, [q * 0.62, -0.06, 0], [0, 0, q * 0.12]), t(Rohr(0.16, 0.16, 0.04, 10), DUNKEL, [q * 0.61, -0.15, 0], [0, 0, q * 0.12])])), [0, 0.98, -0.08], (q, T) => { const u = (T * 0.42) % 1, h = u < 0.6 ? Math.abs(Math.sin(u / 0.6 * PI * 3)) : 0; q.position.y = 0.98 + h * 0.26; q.rotation.z = h * Math.sin(T * 17) * 0.12; });
    }, o, q => { q.rotation.y = FW; q.scale.setScalar(g); });
  }
};

// ---------- Weltraumkatze ----------
// K rechnet quer und nach vorne in den Platz um, KD zeigt zur Kamera
const KD = 0.25, K = (q, v, y = 0) => [0.969 * q + 0.247 * v, y + tief(Math.hypot(q, v)), -0.247 * q + 0.969 * v], stell = (teile, q, v, y = 0, g = 1, dreh = 0) => bewege(teile.flat(4), K(q, v, y), [0, KD + dreh, 0], g);
const FELL = 0xffdf9e, STREIF = 0xb9572a, ROSA = 0xff86ac;
// Gesicht auf einer Kugel mit Halbmesser 0,28: große Augen, weiße Schnauze, Streifen auf der Stirn
const gesicht = [...[-1, 1].flatMap(q => [t(kappe(0.096, 1.7, 10, 3), 0xffffff, [q * 0.125, 0.05, 0.2]), t(kappe(0.099, 0.86), 0x12b5c8, [q * 0.125, 0.05, 0.2], [-0.16, -q * 0.12, 0]), t(kappe(0.102, 0.56, 9), AUGE, [q * 0.125, 0.05, 0.2], [-0.18, -q * 0.14, 0]), t(Kugel(0.021, 0), 0xffffff, [q * 0.12 + 0.03, 0.105, 0.287]),
  t(Kugel(0.09, 1), 0xffffff, [q * 0.062, -0.085, 0.225], [0, 0, 0], [1.1, 0.85, 0.9]), t(kasten(0.2, 0.018, 0.018), 0xffffff, [q * 0.24, -0.06, 0.25], [0, 0, q * 0.16]), t(kasten(0.2, 0.018, 0.018), 0xffffff, [q * 0.24, -0.11, 0.24], [0, 0, -q * 0.1])]),
  t(new THREE.OctahedronGeometry(0.045), 0xff5f8a, [0, -0.035, 0.31], [0, 0, 0], [1.25, 0.8, 0.8]), t(new THREE.CircleGeometry(0.05, 7, PI, PI), 0xc22a4a, [0, -0.125, 0.31], [-0.3, 0, 0]), ...[-1, 0, 1].map(q => t(kasten(0.045, 0.15 - Math.abs(q) * 0.04, 0.05), STREIF, [q * 0.075, 0.2, 0.19], [-0.8, 0, -q * 0.15]))];
const ohren = [-1, 1].flatMap(q => [t(Kegel(0.13, 0.26, 4), FELL, [q * 0.19, 0.29, 0], [0, PI / 4, -q * 0.32]), t(Kegel(0.08, 0.17, 4), ROSA, [q * 0.185, 0.275, 0.045], [0, PI / 4, -q * 0.32])]);
const kopf = [t(Kugel(0.29, 2), m => Math.abs(m.x) > 0.2 && Math.abs(m.y + 0.06) % 0.1 < 0.045 && m.z < 0.12 ? STREIF : FELL, [0, 0, 0], [0, 0, 0], [1.08, 0.95, 0.95]), gesicht].flat();
// Raumhelm mit Platz für die Ohren. Glas nur am Rand, damit die Augen klar bleiben
const helm = [t(new THREE.SphereGeometry(0.4, 14, 5, 0, 6.2832, 0, 1.72).rotateX(-PI / 2), 0xffffff), t(new THREE.TorusGeometry(0.395, 0.05, 4, 16), ORANGE, [0, 0, 0.06]), ...[-1, 1].flatMap(q => [t(Kegel(0.17, 0.27, 5), 0xffffff, [q * 0.23, 0.42, -0.04], [0, 0.3, -q * 0.36]), t(Rohr(0.11, 0.11, 0.08, 8), ORANGE, [q * 0.41, -0.02, -0.04], [0, 0, PI / 2])]), t(kasten(0.028, 0.24, 0.028), 0xd8deef, [0, 0.5, -0.1]), t(Kugel(0.065, 0), ROT, [0, 0.64, -0.1])];
const visier = t(new THREE.SphereGeometry(0.392, 14, 2, 0, 6.2832, 0.92, 0.5).rotateX(PI / 2), 0xbfeeff), blitzer = t(new THREE.TorusGeometry(0.3, 0.02, 3, 5, 0.75), 0xffffff, [0, 0, 0.25], [0, 0, 1.75]);
const schwanz = t(Schlauch([[0, 0, 0], [0, 0.06, -0.2], [0, 0.28, -0.32], [0, 0.52, -0.24], [0, 0.66, -0.3]], 0.062, 9), m => m.y > 0.56 ? 0xffffff : m.y % 0.12 < 0.05 ? STREIF : FELL);
const kaetzchen = (f, h = 0xffffff) => [t(Kugel(0.12, 0), f, [0, 0.1, -0.03], [0, 0, 0], [0.95, 1, 1.15]), stab([0, 0.1, -0.13], [0.1, 0.34, -0.26], 0.034, f, 4), ...bewege([t(Kugel(0.15, 1), f, [0, 0, 0], [0, 0, 0], [1.1, 0.95, 0.95]), t(Kugel(0.058, 0), h, [0, -0.045, 0.125], [0, 0, 0], [1.3, 0.8, 0.8]), t(new THREE.OctahedronGeometry(0.026), 0xff5f8a, [0, -0.02, 0.178]), ...[-1, 1].flatMap(q => [t(Kegel(0.064, 0.14, 4), f, [q * 0.093, 0.15, -0.01], [0, PI / 4, -q * 0.28]), t(kappe(0.052, 1.3, 7), 0xffffff, [q * 0.068, 0.025, 0.115]), t(kappe(0.056, 0.72, 7, 1), AUGE, [q * 0.068, 0.025, 0.115], [-0.15, -q * 0.15, 0])])], [0, 0.29, 0.03], [-0.38, 0, 0])];
const karton = (x, h, w) => [...[-1, 1].flatMap(q => [t(kasten(0.03, h, w), 0xc08a4e, [q * x / 2, h / 2, 0]), t(kasten(x + 0.03, h, 0.03), 0xd29c5e, [0, h / 2, q * w / 2]), t(kasten(0.03, 0.2, w), 0xe0ae72, [q * (x / 2 + 0.07), h + 0.03, 0], [0, 0, -q * 1.1]), t(kasten(x, 0.2, 0.03), 0xe0ae72, [0, h + 0.02, q * (w / 2 + 0.07)], [q * 1.25, 0, 0])]), t(kasten(0.1, h, 0.034), 0xffe3a8, [0, h / 2, w / 2])];
// Alle vier Sekunden ein Stups: Die Pfote schnellt hoch und sinkt langsam zurück
const MOND = 0xffdc55, KRATER = 0xeda22e, schub = T => ((T - AN) / 4 + 1000) % 1, stups = T => { const u = schub(T); return weich(0, 0.12, u) * (1 - weich(0.2, 0.6, u)); };
export const Weltraumkatze = (b, s) => {
  // 1 bis 5 schleicht die Katze hin und her, beim Umdrehen schaut sie nach vorne
  const eng = s >= 4, g = eng ? 0.8 : 1, a = eng ? 0.2 : 0.36, w = T => (T - AN) * 0.75 - 0.9, kurs = T => Math.sin(klemm(Math.cos(w(T)) * 2.2, -1, 1) * PI / 2) * 1.3, wedel = (o, T) => { o.rotation.set(0, 0, Math.sin(T * 2.4) * 0.5); };
  const HOCHBLICK = [[0, 0, 0], [-0.42, 0, 0]], haupt = c => { c.matt(bewege([...kopf, ...(s >= 2 ? helm : ohren)], ...HOCHBLICK)); if (s >= 2) c.glas(bewege([visier], ...HOCHBLICK)).licht(bewege([blitzer], ...HOCHBLICK)); };
  if (s <= 5) b.dreht(c => {
    c.matt(t(new THREE.SphereGeometry(1, 10, 9).rotateX(PI / 2), m => m.y < 0.22 ? 0xffffff : Math.floor(m.z * 13 + 50) % 2 ? FELL : STREIF, [0, 0.34, 0], [0, 0, 0], [0.22, 0.2, 0.38]), t(Reif(0.17, 0.035, 10), TUERKIS, [0, 0.43, 0.29], [0.9, 0, 0]));
    c.dreht(haupt, [0, 0.67, 0.34], (o, T) => { o.rotation.set(0, -0.9 * Math.sin(kurs(T)), Math.sin(T * 1.4) * 0.06); });
    c.dreht(d => d.matt(schwanz), [0, 0.42, -0.32], wedel);
    for (const q of [-1, 1]) c.dreht(d => d.matt(...[[q * 0.12, 0.22], [-q * 0.12, -0.24]].flatMap(([x, y]) => [t(Rohr(0.068, 0.062, 0.26, 6), FELL, [x, -0.11, y]), t(Kugel(0.085, 0), 0xffffff, [x, -0.22, y + 0.03], [0, 0, 0], [1, 0.7, 1.25])])), [0, 0.28, 0], (o, T) => { o.rotation.x = q * Math.sin(T * 5) * 0.28 * Math.min(1, Math.abs(kurs(T))); });
  }, K(0, 0.1), (o, T) => { const q = a * Math.sin(w(T)), v = eng ? 0.26 : 0.1; o.position.set(0.969 * q + 0.247 * v, Math.abs(Math.sin(T * 5)) * 0.025 - 0.01, -0.247 * q + 0.969 * v); o.rotation.y = KD + kurs(T); o.scale.setScalar(g); });
  // 3 Wollknäuel, es rollt hin und her
  if (s >= 3) { const q0 = s >= 7 ? 1 : 0.42, v0 = s >= 7 ? 0.36 : 0.84, weit = s >= 7 ? 0.07 : 0.12; b.dreht(c => c.matt(t(Kugel(0.21, 1), 0xff4f9a), ...[[0, 0, 0], [1.2, 0.4, 0], [0.5, 1.3, 0.3]].map(r => t(new THREE.TorusGeometry(0.205, 0.033, 3, 12), 0xffa3cf, [0, 0, 0], r))), K(q0, v0, 0.2), (o, T) => { const d = Math.sin(T * 1.1) * weit, q = q0 + d; o.position.set(0.969 * q + 0.247 * v0, 0.19 + tief(Math.hypot(q, v0)), -0.247 * q + 0.969 * v0); o.rotation.set(0, KD, -d / 0.21); }); }
  // 4 Kratzbaum mit Körbchen, daran baumelt ein Ball. Er steht neben der Katze, dahinter muss die Rakete frei bleiben
  if (s >= 4) { const h = s >= 9 ? 0.86 : 1, o = s >= 9 ? [-1, -0.3] : [-0.95, -0.3]; b.matt(stell([t(Rohr(0.27, 0.29, 0.2, 12), TUERKIS, [0, -0.04, 0]), ...Array.from({ length: 5 }, (_, i) => t(Rohr(0.085, 0.085, 0.2, 7), i % 2 ? 0xc98a4a : 0xfff0cc, [-0.1, 0.16 + i * 0.2, 0])), ...[0, 1].map(i => t(Rohr(0.075, 0.075, 0.24, 7), i % 2 ? 0xc98a4a : 0xfff0cc, [0.15, 0.17 + i * 0.24, 0.03])), t(Rohr(0.23, 0.23, 0.09, 12), 0x9b6bff, [0.15, 0.57, 0.03]), t(Rohr(0.28, 0.22, 0.12, 12), TUERKIS, [-0.08, 1.12, 0]), t(new THREE.TorusGeometry(0.25, 0.07, 5, 12), TUERKIS, [-0.08, 1.19, 0], [PI / 2, 0, 0]), t(Kugel(0.22, 0), GELB, [-0.08, 1.19, 0], [0, 0, 0], [1, 0.35, 1])], ...o, 0, h));
    const l = s >= 9 ? 0.2 : 0.33; b.dreht(c => c.matt(t(kasten(0.022, l - 0.03, 0.022), 0xffffff, [0, 0.01 - l / 2, 0]), t(Kugel(0.1, 1), ROT, [0, -l, 0])), s >= 9 ? K(o[0] - 0.2, o[1] + 0.13, 1.1 * h) : K(o[0] + 0.17, o[1] + 0.14, 1.1), (q, T) => { q.rotation.set(0, KD, Math.sin(T * 2.4) * 0.4); }); }
  // 5 Katzenklo mit Dach, drinnen wird gescharrt
  if (s >= 5) { const q = 0.84, v = -0.4; b.matt(stell([t(giebel(0.28, 0.36, 0.58, 0.5), 0x7fd0ff), t(kasten(0.6, 0.2, 0.54), WEISS, [0, -0.04, 0]), ...[-1, 1].map(p => t(kasten(0.44, 0.06, 0.6), ROT, [p * 0.16, 0.5, 0], [0, 0, -p * 0.68])), t(Rohr(0.16, 0.16, 0.05, 12), DUNKEL, [0, 0.25, 0.24], [PI / 2, 0, 0]), t(Kugel(0.18, 0), 0xf2d79a, [0, 0.08, 0.29], [0, 0, 0], [1.3, 0.55, 0.9])], q, v, 0, 1, -0.25));
    b.dreht(c => c.matt(...[[0, 0], [0.1, 0.05], [-0.1, 0.03], [0.03, 0.13], [-0.05, -0.08]].map(([x, y]) => t(kasten(0.06, 0.06, 0.06), 0xf2d79a, [x, y, 0]))), K(q, v + 0.3), (o, T) => { const u = (T * 0.7) % 1, f = v + 0.28 + u * 0.2; o.position.set(0.969 * q + 0.247 * f, tief(0.9) + 0.22 + Math.sin(u * PI) * 0.3 - u * 0.15, -0.247 * q + 0.969 * f); o.rotation.y = KD; o.scale.setScalar(1 - weich(0.75, 1, u) + 0.001); });
    for (const i of [0, 1]) b.dreht(c => c.matt(t(Kugel(0.13, 0), 0xa9e34b), t(Kugel(0.1, 0), 0xc8f07a, [0.13, 0.03, 0.02])), K(q, v, 0.6), (o, T) => { const u = (T * 0.35 + i / 2) % 1; o.position.y = tief(0.9) + 0.66 + u * 0.5; o.scale.setScalar(0.01 + weich(0, 0.3, u) * (1 - weich(0.7, 1, u))); o.rotation.y = KD + Math.sin(T * 2 + i * 3) * 0.6; }); }
  // 6 Katze im Karton, der Karton schleicht jetzt mit. Ab 8 thront sie auf dem Kissenberg
  const berg = s >= 10 ? 0.34 : s >= 9 ? 0.42 : 0.6, oben = s >= 8;
  if (s >= 6 && s <= 8) b.dreht(c => { c.matt(karton(0.72, 0.4, 0.56), ...[-1, 1].map(q => t(Kugel(0.1, 1), 0xffffff, [q * 0.17, 0.45, 0.31], [0, 0, 0], [1, 0.8, 1.1])), t(Rohr(0.17, 0.22, 0.3, 8), FELL, [0, 0.36, 0]), t(Reif(0.18, 0.04, 10), TUERKIS, [0, 0.47, 0.02], [PI / 2, 0, 0])); c.dreht(haupt, [0, 0.72, 0.03], (o, T) => { o.rotation.set(0, -Math.sin(T * 0.7) * 0.45, Math.sin(T * 1.4) * 0.06); }); c.dreht(d => d.matt(bewege([schwanz], [0, 0, 0], [0, 0, 0], 1.15)), [0.2, 0.36, -0.1], (o, T) => { o.rotation.set(0, 0, Math.sin(T * 2.4) * 0.35 - 0.18); }); }, K(0, 0.06, oben ? berg : 0), (o, T) => { const u = T * 0.9, q = oben ? 0 : 0.04 + Math.sin(u) * 0.06, v = oben ? 0 : 0.17; o.position.set(0.969 * q + 0.247 * v, oben ? berg - 0.02 : 0, -0.247 * q + 0.969 * v); o.rotation.set(0, KD + Math.sin(u + 0.8) * (oben ? 0.28 : 0.15), Math.sin(T * 1.8) * (oben ? 0.05 : 0.02)); });
  // 7 Fünf Kätzchen hüpfen durcheinander
  if (s >= 7) { const r = oben ? 1.02 : 0.95; [[-1.06, 0xffffff, 0xffc9d8], [-0.62, 0x5546a0], [-0.2, 0xffab3d], [0.23, 0xb06a3c], [0.67, 0x49cdbd]].forEach(([w, f, h], i) => { const q = Math.sin(w) * r, v = Math.cos(w) * r; b.dreht(c => c.matt(kaetzchen(f, h)), K(q, v), (o, T) => { const u = (T * 0.9 + i * 0.37) % 1; o.position.y = tief(r) + 0.02 + (u < 0.35 ? Math.sin(u / 0.35 * PI) * 0.17 : 0); o.rotation.y = KD + w * 0.5 + Math.sin(T * 1.1 + i * 2) * 0.35; }); }); }
  // 8 Kissenberg, ab 9 vom Gewicht der Katze plattgedrückt
  if (oben) { const F = [0xff5fa8, 0x3f8cff, GELB, 0x35c27a, 0x9b6bff, ORANGE, 0x35d0c0], p = berg / 0.6, kissen = (w, r, y, i, m = 1) => stell([t(Kiste(0.5 * m, 0.24, 0.44 * m, 0.13), F[i % 7])], Math.sin(w) * r, Math.cos(w) * r, y, 1, w); b.matt(...[-1.05, -0.35, 0.35, 1.05].map((w, i) => kissen(w, 0.48 + (1 - p) * 0.1, 0.07, i)), ...[-2.6, 2.6].map((w, i) => kissen(w, 0.34, 0.08, i + 5)), ...[-1.2, -0.4, 0.4, 1.2, 3.1].map((w, i) => kissen(w, 0.27 + (1 - p) * 0.2, 0.28 * p, i + 3, 0.95)), kissen(0, 0, berg - 0.12, 0, 1.3)); }
  // 9 Kugelrunde Katze: Der Karton ist geplatzt, der Helm sitzt nur noch oben drauf, und die Füße reichen nicht mehr auf den Boden
  if (s >= 9) { const R = s >= 10 ? 0.58 : 0.68, q0 = s >= 10 ? -0.3 : 0, g = R / 0.62, [x, , y] = K(q0, 0);
    b.matt(stell([t(kasten(0.8, 0.1, 0.6), 0xc08a4e, [0, 0.03, 0]), ...[-1, 1].flatMap(q => [t(kasten(0.36, 0.035, 0.56), 0xe0ae72, [q * 0.55, 0.05, 0], [0, 0, -q * 0.2]), t(kasten(0.76, 0.035, 0.42), 0xd29c5e, [0, 0.03, q * 0.48], [q * 0.28, 0, 0])])], q0, 0, berg - 0.02));
    b.dreht(c => {
      c.matt(bewege([t(new THREE.SphereGeometry(0.62, 16, 11), m => Math.floor(Math.acos(klemm(m.y / 0.62, -1, 1)) * 3.5014) % 2 && m.z < 0.44 ? STREIF : FELL), t(kappe(0.642, 0.86, 14, 4), 0xffffff, [0, 0, 0], [0.24, 0, 0]),
        ...bewege(gesicht, [0, 0.24, 0.03], [-0.62, 0, 0], 1.7), ...bewege(ohren, [0, 0.08, -0.06], [-0.25, 0, 0], 1.7), ...bewege(helm, [0, 0.73, -0.25], [-0.42, 0, 0], 0.5),
        // Fußsohlen mit rosa Ballen, dazu kurze Ärmchen
        ...[-1, 1].flatMap(q => bewege([t(Kugel(0.18, 1), 0xffffff, [0, 0, 0], [0, 0, 0], [1, 1.12, 0.6]), t(new THREE.CircleGeometry(0.08, 8), ROSA, [0, -0.04, 0.113]), ...[-0.8, 0, 0.8].map(a => t(new THREE.CircleGeometry(0.036, 6), ROSA, [Math.sin(a) * 0.115, 0.01 + Math.cos(a) * 0.1, 0.088], [-0.35, 0, 0]))], [q * 0.33, -0.4, 0.47], [-0.45, q * 0.2, -q * 0.2])),
        ...[-1, 1].filter(q => s < 10 || q < 0).map(q => t(Kugel(0.13, 1), 0xffffff, [q * 0.52, -0.06, 0.38], [0, 0, 0], [1, 0.85, 1]))], [0, 0, 0], [0, 0, 0], g));
      c.dreht(d => d.matt(bewege([schwanz], [0, 0, 0], [0, PI / 2, 0], 1.2)), [-0.5 * g, -0.18, 0.26], (o, T) => { o.rotation.set(0, 0, 1.15 + Math.sin(T * 2.4) * 0.28); });
      // 10 Katze schubst den Mond: Ein Stups mit der Pfote, er fliegt hoch, schaut verdutzt und kommt wieder herunter
      if (s >= 10) {
        c.dreht(d => d.matt(t(Schlauch([[0, 0, 0], [0.2, 0.01, 0.06], [0.31, 0.16, 0.02]], 0.1, 6), m => m.x % 0.12 < 0.05 ? STREIF : FELL), t(Kugel(0.14, 1), 0xffffff, [0.32, 0.2, 0.01])), [0.41, -0.01, 0.34], (o, T) => { const h = stups(T) * 0.13; o.position.set(0.41 + h * 0.53, h * 0.84 - 0.01, 0.34); });
        c.dreht(d => d.matt(t(Kugel(0.52, 2), MOND), ...[[-0.62, 0.62, 0.5, 0.13], [0.75, 0.55, 0.4, 0.1], [0.8, -0.3, 0.5, 0.12], [-0.85, -0.25, 0.45, 0.1], [0.05, 0.95, 0.15, 0.13], [0.35, -0.85, 0.4, 0.09], [0.4, 0.2, -0.9, 0.15], [-0.6, 0.1, -0.8, 0.12]].map(([x, y, w, r]) => auf([t(Rohr(r, r * 1.1, 0.05, 8), KRATER)], V(x, y, w), 0.495)),
          ...[-1, 1].flatMap(q => [t(kappe(0.115, 1.4, 9, 2), 0xffffff, [q * 0.155, 0.06, 0.45]), t(kappe(0.121, 0.62, 8, 1), AUGE, [q * 0.155, 0.06, 0.45], [0.12, -q * 0.12 - 0.25, 0]), t(new THREE.CircleGeometry(0.055, 7), 0xff9a7a, [q * 0.29, -0.1, 0.425], [0.2, q * 0.6, 0])]), t(new THREE.CircleGeometry(0.06, 9), 0x9c2f3a, [0, -0.15, 0.515], [0.28, 0, 0])), [1.13, 0.68, 0.24], (o, T) => { const u = schub(T), f = klemm((u - 0.12) / 0.88), h = stups(T) * 0.13 * (u < 0.12 ? 1 : 0) + (u < 0.12 ? 0 : 0.13 * (1 - f)), w = 4 * f * (1 - f); o.position.set(1.13 + h * 0.53 + w * 0.08, 0.68 + h * 0.84 + w * 0.32, 0.24 - w * 0.1); o.rotation.set(-0.5 + w * 0.12, -0.35, -Math.sin(f * 6.2832) * 0.3); });
      }
    }, [x, berg + R - 0.02, y], (o, T) => { const u = Math.sin(T * 1.6); o.rotation.set(0, KD + (s >= 10 ? 0.2 : Math.sin(T * 0.7) * 0.2), s >= 10 ? 0 : Math.sin(T * 0.8) * 0.1); o.scale.set(1 + u * 0.022, 1 - u * 0.028, 1 + u * 0.022); }); }
};
