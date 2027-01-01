// Zeitalter 13, Kristallplanet: Kristallwald, Klangharfe, Regenbogenprisma, Kristallriese. Sie stehen am Boden, auf den Plätzen von Wald, Stadion, Bauernhof
// und Achterbahn. Der Boden ist hell lila und türkis, darum kräftige Farben, dunkle Sockel und Kanten aus Gold. Jeder Bau ist eine Funktion (b, s), siehe bauten.js
import { THREE, V, PI, t, Kiste, Kugel, Rohr, Kegel, Stern, Dreiecke, bewege, haus } from '../bausteine.js';
import { kasten } from '../grundlagen.js';
import { AN, klebe } from '../bausatz.js';
import { klemm, misch, weich } from '../huhn.js';
import { wicht, KUEKEN } from '../figuren.js';
import { note } from '../zutaten.js';
import { ROT, GELB, WEISS, CREME, AUGE, kreis, reihe, offen, tuete, ball, scheibe, rohrform, stab, augen, versetzt, richte, runde, hanglage, rein, terrasse } from './hilfe.js';

const torus = (r, d, n = 16, m = 4, bogen = 2 * PI) => new THREE.TorusGeometry(r, d, m, n, bogen), okta = (r = 1) => new THREE.OctahedronGeometry(r), FLACH = [-PI / 2, 0, 0];
const GOLD = 0xffc21f, GOLD2 = 0xe08a1c, SMARAGD = 0x0fc489, MAGENTA = 0xff2f86, HONIG = 0xffa914, SAPHIR = 0x2b8cff, STAMM = 0x43298f, FELS = 0x3f35a0, SCHEIN = 0xffe27a, EIS = 0xc9fbff;
const REGENBOGEN = [0xff3b4e, 0xff8a1f, 0xffe02e, 0x2fd46a, 0x22c8f0, 0x3f6bff, 0xb04cff];
const sin = (T, v, ab = 0) => Math.sin((T - AN) * v + ab), farbe = new THREE.Color(), farbe2 = new THREE.Color();
// Geschliffen: Flächen links oben sind heller, rechts unten dunkler. ort und h: Mitte und Größe des Teils
const schliff = (f, [x, y], h, k = 0.12) => m => farbe.set(f).offsetHSL(0, 0, klemm(((m.y - y) - (m.x - x) * 0.7) / h, -1, 1) * k);
const splitter = (r, h, f, ort = [0, 0, 0], dreh = [0, 0, 0], dick = 1) => t(okta(), schliff(f, ort, h * 0.35), ort, dreh, [r, h / 2, r * dick]);
// Splitter, der bei [x, y, w] beginnt und um neig zur Seite geneigt wächst. az: Himmelsrichtung, 0 ist vorne, PI / 2 ist rechts
const zacke = (r, h, f, [x, y, w], az = 0, neig = 0, dick = 1) => { const q = Math.sin(neig) * h / 2; return splitter(r, h, f, [x + Math.sin(az) * q, y + Math.cos(neig) * h / 2, w + Math.cos(az) * q], [neig, az, 0], dick); };
// Leuchtendes hat keinen Schatten, darum läuft die Farbe von unten (y0) nach oben (y1)
const verlauf = (stufen, y0, y1) => m => { const u = klemm((m.y - y0) / (y1 - y0)) * (stufen.length - 1), i = Math.min(stufen.length - 2, Math.floor(u)); return farbe.set(stufen[i]).lerp(farbe2.set(stufen[i + 1]), u - i); };
// Funkelstern mit vier Spitzen, blinkt der Reihe nach auf
const funkel = (r, f = 0xffffff) => [t(okta(), f, [0, 0, 0], [0, 0, 0], [r * 0.2, r, r * 0.12]), t(okta(), f, [0, 0, 0], [0, 0, 0], [r, r * 0.2, r * 0.12])];
const blinkt = (b, orte, r = 0.12, dauer = 2.6, f) => orte.forEach((p, i) => b.dreht(c => c.licht(funkel(r, f)), p, (o, T) => { const u = runde(T, dauer, 0.3 + i / orte.length); o.scale.setScalar(u < 0.4 ? Math.sin(u / 0.4 * PI) + 0.001 : 0.001); o.rotation.z = u * 1.2; }));

// Jeder dieser Bauten steht auf einer Terrasse (hilfe.js) aus dunklem Kristall mit Goldrand

// ---------- Kristallwald ----------
// Drei Sorten Kronen: Zackenbusch, Kugelbaum, Tanne. r ist der Halbmesser, Mitte unten bei 0. HOCH: wie viele r die Krone hoch ist
const KRONE = {
  zacken: (r, f, g) => [zacke(r * 0.5, r * 2.5, f, [0, -r * 0.2, 0]), reihe(6, i => zacke(r * 0.32, r * 1.45, i % 2 ? f : g, [0, r * 0.05, 0], i * 1.047 + 0.3, 1.05)), reihe(5, i => zacke(r * 0.29, r * 1.3, i % 2 ? g : f, [0, r * 0.5, 0], i * 1.257, 0.6))],
  kugel: (r, f, g) => [[0, 0.78, 0, 0.9, f], [-0.6, 0.4, 0.25, 0.6, g], [0.62, 0.5, 0.2, 0.62, f], [0.12, 1.55, 0.05, 0.6, g]].map(([x, y, w, q, h], i) => t(Kugel(r * q, 0), schliff(h, [x * r, y * r], r * q), [x * r, y * r, w * r], [0.3 + i, i * 2, 0])),
  tanne: (r, f, g) => [0, 1, 2].map(i => t(Kegel(r * (1 - i * 0.2), r * (1.3 - i * 0.12), 6), schliff(i % 2 ? g : f, [0, r * (0.5 + i * 0.72)], r * 0.9), [0, r * (0.5 + i * 0.72), 0], [0, i * 0.52 + 0.2, 0])),
}, HOCH = { zacken: 2.3, kugel: 2.15, tanne: 2.45 };
// Art, x, z, Höhe, Halbmesser der Krone, Farbe, helle Farbe, Neigung nach links. Die ersten beiden tragen später Äpfel
const waldbaeume = s => s < 8 ? [['zacken', 0.02, -0.2, s < 5 ? 1.35 : s < 6 ? 1.42 : 1.62, 0.36, SMARAGD, 0x54e8ae, 0.03], ['tanne', 0.42, 0.0, 0.9, 0.27, HONIG, 0xffcf45, -0.12], ['kugel', -0.4, -0.02, 0.95, 0.27, MAGENTA, 0xff70b0, 0.16], ...(s < 6 ? [] : [['tanne', -0.3, -0.42, 1.42, 0.27, SAPHIR, 0x6cb6ff, 0.16], ['kugel', 0.36, -0.4, 1.34, 0.27, 0xff6a2b, 0xff9a4d, -0.12]])]
  : [['tanne', 0.62, 0.08, 1.0, 0.3, HONIG, 0xffcf45, -0.1], ['kugel', -0.6, 0.02, 1.0, 0.3, MAGENTA, 0xff70b0, 0.16], ...(s < 10 ? [['tanne', -0.45, -0.45, 1.65, 0.31, SAPHIR, 0x6cb6ff, 0.16], ['kugel', 0.46, -0.42, 1.42, 0.3, 0xff6a2b, 0xff9a4d, 0]] : [['tanne', -0.44, -0.3, 2.35, 0.38, SAPHIR, 0x6cb6ff, 0.36], ['kugel', 0.38, -0.42, 2.08, 0.36, 0xff6a2b, 0xff9a4d, 0.05]])];
// Reh aus Kristall, schaut nach rechts, der Kopf dreht sich zur Kamera. Mit Geweih 1,3 hoch
const reh = (c, f, hell, geweih) => {
  c.glanz(t(Kugel(1, 0), schliff(f, [0, 0.46], 0.2), [0, 0.46, 0], [0, 0.4, 0], [0.31, 0.18, 0.16]), t(Kugel(1, 0), schliff(f, [0.2, 0.5], 0.2), [0.2, 0.5, 0], [0.5, 0, 0], [0.15, 0.17, 0.14]), stab([0.2, 0.5, 0], [0.33, 0.8, 0.04], 0.1, f, 5, 0.065), [[0.2, 0.08], [0.24, -0.07], [-0.2, 0.08], [-0.24, -0.07]].map(([x, w]) => stab([x, 0.42, w], [x * 1.08, 0, w], 0.05, f, 4, 0.028)));
  const kopf = l => bewege(l.flat(9), [0.36, 0.86, 0.06], [0, 0.55, 0]);
  c.glanz(kopf([t(Kugel(1, 0), schliff(f, [0, 0], 0.12), [0, 0, 0], [0, 0.5, 0], [0.125, 0.115, 0.13]), t(Kiste(0.12, 0.09, 0.14, 0.05), hell, [0, -0.045, 0.13]), [-1, 1].map(q => zacke(0.045, 0.2, f, [q * 0.09, 0.05, -0.02], q * PI / 2, 1.1, 0.5))]));
  c.matt(kopf([t(ball(0.035, 5, 3), AUGE, [0, -0.02, 0.205]), augen(0.065, 0.03, 0.095, 0.045, 0.1, 6)]), t(Kugel(0.07, 0), WEISS, [-0.32, 0.53, 0]));
  if (geweih) c.glanz(kopf([-1, 1].flatMap(q => [stab([q * 0.04, 0.09, 0], [q * 0.16, 0.27, 0], 0.032, geweih, 4), stab([q * 0.16, 0.27, 0], [q * 0.13, 0.5, 0], 0.032, geweih, 4, 0.012), stab([q * 0.16, 0.26, 0], [q * 0.3, 0.4, 0], 0.028, geweih, 4, 0.01), stab([q * 0.1, 0.18, 0], [q * 0.05, 0.32, 0.02], 0.026, geweih, 4, 0.01)])));
};
// Blatt aus Glas, wächst nach vorne: zwei schräge Hälften, eine hell, eine dunkel
const glasblatt = (lang, breit, f, g) => [t(Dreiecke([[[0, 0, 0], [0, 0, lang], [-breit, lang * 0.12, lang * 0.5]]]), f), t(Dreiecke([[[0, 0, 0], [breit, lang * 0.12, lang * 0.5], [0, 0, lang]]]), g)];
// Flaches Band entlang der Punkte [x, y, z], breit in der Waagerechten
const strom = (p, breit, f, n = 14, wand = false) => { const k = new THREE.CatmullRomCurve3(p.map(q => V(...q))), ecke = (i, q) => { const o = k.getPoint(i / n), d = k.getTangent(i / n), l = Math.hypot(d.x, d.z) || 1, fall = Math.abs(d.y) > 0.7 ? 1 : 0; return [o.x + (fall ? 1 : d.z / l) * q * breit / 2, o.y, o.z - (fall ? 0 : d.x / l) * q * breit / 2]; }; const u = ([x, , w]) => [x, -0.29, w]; return t(Dreiecke(reihe(n, i => { const [a, b, c, d] = [ecke(i, -1), ecke(i + 1, -1), ecke(i, 1), ecke(i + 1, 1)]; return [[a, b, c], [b, d, c], ...(wand ? [[c, d, u(c)], [d, u(d), u(c)], [a, u(a), b], [b, u(a), u(b)]] : [])]; })), f); };
// Wasser am Boden: nass liegt knapp über dem Boden des vollen Planeten. Stehen erst wenige Bauten, sind sie größer und der Boden fällt steiler ab, darum reichen die Ränder
// aus Stein tief hinunter. fleck: Fläche aus Ringen [Halbmesser, Höhe über nass] von außen nach innen, unter -1 heißt bis in den Boden
const nass = (x, w, h = 0) => 0.2 + h - 0.122 * (x * x + w * w);
const fleck = (f, [cx, cz], n, ...ringe) => { const p = (i, [r, h]) => { const a = i / n * 2 * PI, x = cx + Math.cos(a) * r, w = cz + Math.sin(a) * r * 0.85; return [x, h < -1 ? -0.29 : nass(x, w, h), w]; }; return t(Dreiecke(ringe.slice(1).flatMap((q, j) => reihe(n, i => [[p(i, ringe[j]), p(i, q), p(i + 1, ringe[j])], ...(q[0] ? [[p(i + 1, ringe[j]), p(i, q), p(i + 1, q)]] : [])]))), f); };
const becken = (b, ort, r) => { b.matt(fleck(FELS, ort, 9, [r + 0.12, -9], [r + 0.08, 0.035])); b.glanz(fleck(GOLD, ort, 9, [r + 0.1, -0.02], [r + 0.085, 0.055], [r + 0.005, 0.05], [r - 0.01, -0.03])); b.licht(fleck(0x12b4ff, ort, 9, [r, 0.015], [0, 0.015]), fleck(EIS, ort, 8, [r * 0.55, 0.03], [0, 0.03])); };
// Glasvogel, fliegt nach +x. Die Flügel schlagen
const glasvogel = (c, f, g, ab) => { c.glanz(t(okta(), schliff(f, [0, 0], 0.1), [0, 0, 0], [0, 0, 0], [0.24, 0.09, 0.09]), t(Kugel(0.09, 0), f, [0.2, 0.05, 0]), t(tuete(0.035, 0.1, 4), GOLD, [0.31, 0.045, 0], [0, 0, -PI / 2]), t(Dreiecke([[[-0.16, 0, 0], [-0.42, 0.07, 0.13], [-0.42, 0.07, -0.13]]]), g)); c.matt(t(ball(0.022, 5, 3), AUGE, [0.24, 0.08, 0.07])); for (const q of [-1, 1]) c.dreht(d => d.licht(t(Dreiecke([[[0.13, 0, 0], [-0.13, 0, 0], [0.02, 0, q * 0.3]], [[-0.13, 0, 0], [-0.17, 0, q * 0.26], [0.02, 0, q * 0.3]], [[0.02, 0, q * 0.3], [-0.17, 0, q * 0.26], [-0.12, 0, q * 0.52]]]), m => Math.abs(m.z) > 0.2 ? g : f)), [0, 0.03, q * 0.03], (o, T) => { o.rotation.x = -q * (0.55 + 0.6 * sin(T, 9, ab)); }); };

const WALD = hanglage([1, 0, -0.09], 47), WALD8 = hanglage([0.92, 0.31, -0.24], 40);
export const Kristallwald = richte(7, (b, s) => {
  const R = s === 1 ? 0.42 : s < 8 ? 0.62 : 0.84, glueht = s >= 6, GLUT = [0xffe14d, 0xff8a1f, 0xff2f86], RAHMEN = s < 8 ? WALD : WALD8, MITTE = s === 1 ? [-0.1, 0.32, 0] : s < 8 ? [-0.08, 0.46, 0.02] : [-0.22, 0.54, 0.05], TEICH = s < 8 ? [-0.66, 0.68] : [-0.58, 0.77];
  terrasse(b, RAHMEN, { r: R, mitte: MITTE, boden: 0x17808a }, c => {
    // 1 Spross mit zwei großen Blättern und einer Knospe
    if (s === 1) {
      c.glanz(t(offen(0.035, 0.055, 0.55, 5), 0x0a9a72, [0, 0.27, 0]), zacke(0.17, 0.62, SMARAGD, [0, 0.22, 0], -PI / 2, 0.95, 0.4), zacke(0.17, 0.56, 0x54e8ae, [0, 0.3, 0], PI / 2, 0.9, 0.4), zacke(0.08, 0.28, SAPHIR, [-0.24, 0, 0.14], -1, 0.3), zacke(0.07, 0.22, HONIG, [0.22, 0, 0.18], 1, 0.35));
      c.dreht(d => { d.glanz(zacke(0.15, 0.46, MAGENTA, [0, 0, 0]), kreis(4, 0.03, (x, w, a) => zacke(0.06, 0.32, 0xff70b0, [x, 0, w], a, 0.5))); }, [0, 0.5, 0], (o, T) => { o.rotation.z = 0.12 * sin(T, 1.6); }); blinkt(c, [[-0.4, 0.74, 0.1], [0.18, 0.94, 0.1], [0.44, 0.6, 0.08]]); return;
    }
    // 2 Drei Bäume, ab 6 stehen zwei weitere dahinter. 6 Die Stämme glühen von innen und schicken Funken hoch
    const L = waldbaeume(s).map(([art, x, w, h, r, f, g, n]) => {
      const k = h - HOCH[art] * r, d = (glueht ? 0.095 : 0.065) * (h > 2 ? 1.6 : 1), H = k + r * 0.5; c.glanz(bewege(bewege([KRONE[art](r, f, g)].flat(9), [0, k, 0]), [x, 0, w], [0, 0, n]));
      c[glueht ? 'licht' : 'glanz'](bewege([t(offen(d * 0.75, d * 1.25, H, 6), glueht ? verlauf(GLUT, 0, H) : STAMM, [0, H / 2, 0]), ...[0.3, -1.1, 1.7].map(q => zacke(d * 0.8, glueht ? 0.34 : 0.24, glueht ? GLUT[0] : STAMM, [0, 0.03, 0], q, 1.25))], [x, 0, w], [0, 0, n])); return { x, w, r, k, h, n, an: (p, q, v) => [x + p * Math.cos(n) - q * Math.sin(n), p * Math.sin(n) + q * Math.cos(n), w + v] };
    });
    if (glueht) L.slice(0, 4).forEach((e, i) => c.dreht(d => d.licht(splitter(0.04, 0.14, 0xfff3b0)), [e.x, 0.2, e.w + 0.14], (o, T) => { const u = runde(T, 2.4, i * 0.27); o.position.set(...e.an(Math.sin(u * 9 + i) * 0.13, 0.1 + u * e.h, 0.16)); o.scale.setScalar(Math.sin(u * PI) + 0.001); }));
    // 3 Große Blätter aus Glas stehen wie ein Kranz aus den Kronen und drehen sich, bunte Lichtpunkte wandern über den Boden
    const kranz = (x, y, w, n, r, F, v) => c.dreht(d => d.dreht(e => e.glanz(F.map((f, i) => bewege(glasblatt(r, r * 0.42, f[0], f[1]), [0, 0, r * 0.5], [-0.42, 0, 0]).map(g => g.rotateY(i / F.length * 2 * PI)))), [0, 0, 0], (o, T) => { o.rotation.y = (T - AN) * v; }), [x, y, w], o => { o.rotation.z = n; });
    const TK = [0xc4fbff, 0x3fd8ff], RS = [0xffb8e0, 0xff4fa0], GB = [0xfff6a8, 0xffd02e]; if (s >= 3) L.slice(0, s < 8 ? 3 : 2).forEach((e, k) => { const f = [TK, RS, GB][s < 8 ? k : k + 1]; kranz(...e.an(0, e.k + e.r * 1.2, 0), e.n, e.r * 1.15, [f, f, f, f, f, f], [0.5, -0.6, 0.6][k]); });
    if (s >= 3) c.dreht(d => d.licht(reihe(8, i => { const a = i / 8 * 6.283, q = R * (i % 2 ? 0.76 : 0.5); return t(scheibe(i % 2 ? 0.085 : 0.065, 7), REGENBOGEN[(i * 3) % 7], [Math.cos(a) * q, 0.035, Math.sin(a) * q], FLACH); })), [0, 0, 0], (o, T) => { o.rotation.y = (T - AN) * 0.3; });
    // 4 Zwei Rehe aus Kristall
    if (s >= 4) {
      const [X, W] = s < 7 ? [0.0, 0.32] : s < 8 ? [-0.14, 0.32] : [-0.2, 0.44], [x, w] = s < 8 ? [0.34, 0.42] : [0.46, 0.54]; c.dreht(d => reh(d, 0xe4f8ff, CREME, GOLD), [X, 0.02, W], (o, T) => { o.scale.set(-0.62, 0.62, 0.62); o.rotation.y = 0.12 * sin(T, 0.8); }); c.dreht(d => reh(d, 0xfff0d0, WEISS), [x, 0.02, w], (o, T) => { o.scale.setScalar(0.42); o.position.y = 0.02 + 0.08 * Math.max(0, sin(T, 3.4)); });
    }
    // 7 Leuchtender Bach: Er kommt von der Quelle rechts am Boden, läuft zwischen den Bäumen durch und stürzt über den Rand der Terrasse in einen Teich
    if (s >= 7) {
      const k = R / 0.62, e = [[0.6, 0.05, -0.29], [0.42, 0.05, -0.2], [0.24, 0.05, -0.12], [0.1, 0.05, 0.08], [0.16, 0.05, 0.36], [0.14, 0.05, 0.58], [0.14, 0.0, 0.65]].map(([x, y, w]) => [x * k, y, w * k]), [x, , w] = e.at(-1), [x2, y2, w2] = rein(RAHMEN, MITTE, [TEICH[0], nass(...TEICH, 0.04), TEICH[1]]), fall = [[x, 0.03, w], [misch(x, x2, 0.12), -0.12, w + 0.05], [misch(x, x2, 0.55), y2 * 0.55, misch(w, w2, 0.5) + 0.05], [x2, y2, w2]];
      c.licht(strom(e, 0.2, 0x12b4ff, 16), strom(e.map(([x, y, w]) => [x, y + 0.012, w]), 0.09, EIS, 16), strom(fall, 0.22, 0x12b4ff, 8), strom(fall.map(([x, y, w]) => [x, y, w + 0.015]), 0.1, EIS, 8)); const weg = new THREE.CatmullRomCurve3([...e.slice(0, 6), ...fall].map(([x, y, w]) => V(x, y + 0.03, w + 0.03)));
      for (let i = 0; i < 6; i++) c.dreht(d => d.licht(t(okta(), 0xffffff, [0, 0, 0], [0, 0, 0], [0.05, 0.05, 0.05])), [0, 0, 0], (o, T) => { const u = runde(T, 3.6, i / 6); weg.getPoint(u, o.position); o.scale.setScalar(Math.sin(u * PI) ** 0.5 + 0.001); });
    }
    // 8 Baumhaus aus Kristall im dicksten Baum. 10 Dieser Baum wächst bis ins All
    const x = -0.02, w = -0.2, n = s >= 10 ? 0.2 : 0, y = 0.85, K = s >= 10 ? 1.8 : 1.32, hin = l => bewege(l.flat(9), [x, 0, w], [0, 0, n]), an = (p, q, v) => [x + p * Math.cos(n) - q * Math.sin(n), p * Math.sin(n) + q * Math.cos(n), w + v]; if (s >= 8) {
      const H = s >= 10 ? 2.0 : 1.5, d = s >= 10 ? 0.18 : 0.14; c.licht(hin([t(offen(d * 0.75, d * 1.25, H, 7), verlauf(GLUT, 0, H), [0, H / 2, 0]), [-0.5, 0.6, 1.5, -1.5].map(a => zacke(0.1, 0.46, GLUT[0], [0, 0.03, 0], a, 1.25))]));
      c.glanz(hin([bewege([KRONE.zacken(0.46, SMARAGD, 0x54e8ae)].flat(9), [0, K, s >= 10 ? 0.1 : -0.08]), t(Rohr(0.42, 0.3, 0.09, 8), GOLD, [0, y, 0.12]), t(Rohr(0.23, 0.26, 0.38, 6), schliff(0x22b8f0, [0, y + 0.2], 0.25, 0.07), [0, y + 0.22, 0.12], [0, 0.52, 0]), t(tuete(0.38, 0.38, 6), schliff(0xe5186e, [0, y + 0.55], 0.25, 0.05), [0, y + 0.58, 0.12], [0, 0.52, 0])]));
      c.matt(hin([stab([-0.07, 0, 0.5], [-0.07, y, 0.42], 0.022, 0x7a3f1e, 4), stab([0.07, 0, 0.5], [0.07, y, 0.42], 0.022, 0x7a3f1e, 4), reihe(5, i => t(kasten(0.15, 0.03, 0.03), 0x7a3f1e, [0, 0.12 + i * 0.15, 0.49 - i * 0.012]))])); c.licht(hin([-1, 1].map(q => t(scheibe(0.07, 6), SCHEIN, [q * 0.12, y + 0.24, 0.35], [0, q * 0.1, 0]))));
      const p = an(0.3, y + 0.05, 0.3); c.dreht(d => d.matt(bewege(wicht(KUEKEN), [0, 0, 0], [0, 0, 0], 0.18)), p, (o, T) => { o.position.y = p[1] + 0.06 * Math.abs(sin(T, 4)); o.rotation.y = 0.3 * sin(T, 2); });
    }
    // 5 Glitzernde Äpfel
    if (s >= 5) {
      const G = s < 8 ? L[0] : { an, k: K, r: 0.44 }, orte = [...[[-0.62, 0.75], [0.6, 0.5], [-0.12, 0.45], [0.42, 1.15], [-0.35, 1.45]].map(([p, q]) => G.an(p * G.r, G.k + q * G.r, G.r * (1.05 - Math.abs(p) * 0.35))), ...[[-0.35, 0.4], [0.45, 0.5], [0.05, 1.2]].map(([p, q]) => { const e = L[s < 8 ? 1 : 0]; return e.an(p * e.r, e.k + q * e.r, e.r * (1.02 - q * 0.35)); })];
      c.glanz(orte.map((o, i) => [t(Kugel(0.1, 0), schliff(0xf01d3c, o, 0.09), o, [i, i, 0]), t(okta(), 0x35e08a, [o[0] + 0.035, o[1] + 0.11, o[2]], [0, 0, 0.7], [0.055, 0.025, 0.022])])); blinkt(c, orte.filter((_, i) => i % 2 === 0).map(([x, y, w]) => [x + 0.05, y + 0.04, w + 0.1]), 0.15);
    }
    // 9 Glasvögel fliegen los, abwechselnd nach links und rechts in den Himmel
    if (s >= 9) for (let i = 0; i < 4; i++) { const q = i % 2 ? 1 : -1, steil = i < 2 ? 0.55 : 1.1; c.dreht(d => glasvogel(d, [0xffc21f, 0x22c8f0, 0xff4fa0, 0xe4f8ff][i], [0xfff3a8, 0xc8f8ff, 0xffd0ea, 0xffffff][i], i * 1.7), [0, 0, 0], (o, T) => { const u = runde(T, 5.2, i / 4 + 0.3), l = 0.45 + 1.15 * u; o.position.set(...an(q * l * Math.cos(steil), 1.1 + l * Math.sin(steil), 0.25 + 0.3 * Math.sin(u * PI))); o.rotation.set(0, q > 0 ? 0.25 : PI - 0.25, steil * 0.7); o.scale.setScalar(1.5 * Math.max(0, Math.sin(u * PI) - 0.02) ** 0.45 + 0.001); }); }
    // 10 In den Kronen der drei Riesen hängen Sterne, um die Stämme ziehen Wolken
    if (s >= 10) {
      [[...an(0.04, K + 0.34, 0.56), 0.27], [...L[2].an(0, L[2].k + 0.5, 0.36), 0.2], [...L[3].an(0, L[3].k + 0.42, 0.4), 0.2]].forEach(([x, y, w, r], i) => c.dreht(d => d.licht(t(Stern(), [SCHEIN, 0xffe14d, 0xffffff][i % 3], [0, 0, 0], [0, 0, 0], [r, r, r * 0.6])), [x, y, w], (o, T) => { o.rotation.z = 0.25 * sin(T, 1.1, i * 1.3); o.scale.setScalar(1 + 0.1 * sin(T, 2.2, i * 1.9)); }));
      [[...L[2].an(-0.05, 1.22, 0.2), 1.05], [...L[3].an(0.06, 1.16, 0.2), 0.95]].forEach(([x, y, w, g], i) => c.dreht(d => d.licht([[0, 0, 0, 0.15], [-0.17, -0.03, 0.03, 0.11], [0.17, -0.03, 0.02, 0.12], [0.04, 0.09, -0.02, 0.1]].map(([p, q, v, r]) => t(Kugel(r, 0), verlauf([0xa9a6ff, 0xf2f0ff, 0xffffff], -0.13, 0.13), [p, q, v], [i + r * 9, p * 5, 0]))), [x, y, w], (o, T) => { o.position.x = x + 0.09 * sin(T, 0.7, i * 2); o.scale.setScalar(g); }));
    }
  });
  if (s >= 7) {
    const QUELLE = [1.1, 0.34], [qx, qw] = QUELLE, k = R / 0.62, an = V(...MITTE).addScaledVector(RAHMEN.X, 0.6 * k).addScaledVector(RAHMEN.Y, 0.05).addScaledVector(RAHMEN.Z, -0.29 * k), weg = [[qx, qw, 0.035], [0.88, 0.42, 0.075], [0.72, 0.2, 0.02], [an.x + 0.14, an.z + 0.08, 0.02]].map(([x, w, h]) => [x, nass(x, w, h), w]).concat([[an.x - 0.03, Math.max(an.y, 0.06), an.z]]);
    b.matt(strom(weg.map(([x, y, w]) => [x, y - 0.015, w]), 0.3, FELS, 12, true)); b.licht(strom(weg, 0.2, 0x12b4ff, 12), strom(weg.map(([x, y, w]) => [x, y + 0.014, w]), 0.09, EIS, 12)); becken(b, TEICH, 0.27); becken(b, QUELLE, 0.2);
    b.glanz([[0.13, 0.5, SAPHIR, 0.22, -0.04, PI / 2, 0.15], [0.1, 0.36, 0x35d8ff, 0.12, -0.2, 2.4, 0.3], [0.09, 0.3, MAGENTA, 0.13, 0.2, 0.6, 0.35]].map(([r, h, f, x, w, az, n]) => zacke(r, h, f, [qx + x, nass(qx + x, qw + w, -0.08), qw + w], az, n)));
    for (const [[x, w], n] of [[TEICH, 4], [QUELLE, 3]]) for (let i = 0; i < n; i++) b.dreht(c => c.licht(t(Kugel(0.045, 0), 0xffffff)), [x, 0, w], (o, T) => { const u = runde(T, 0.9, i / n); o.position.set(x + (i - (n - 1) / 2) * 0.09 * (1 + u), nass(x, w, 0.04) + 0.24 * Math.sin(u * PI), w + 0.05); o.scale.setScalar(Math.sin(u * PI) ** 0.5 + 0.001); });
  }
}, [-0.12, 0]);
// 10 Oben wachsen fünf riesige Kristallbäume aus dem Planeten ins All, Sterne hängen in den Kronen
Kristallwald.ganz = { ab: 10, schild: 1, stelle: 'oben', bau: b => {
  [['zacken', 0.02, 1.02, 1.0, SMARAGD, 0x54e8ae], ['tanne', -0.52, 0.86, 1.15, SAPHIR, 0x6cb6ff], ['kugel', 0.56, 0.86, 1.05, 0xff6a2b, 0xff9a4d], ['kugel', -1.02, 0.72, 0.85, MAGENTA, 0xff70b0], ['tanne', 1.06, 0.7, 0.85, HONIG, 0xffcf45]].forEach(([art, a, r, k, f, g], i) => {
    const fuss = [Math.sin(a) * 2.75, Math.cos(a) * 2.75, -0.95 + (i % 2) * 0.25]; b.dreht(c => {
      c.licht(t(offen(0.13, 0.22, k + r * 0.6, 7), verlauf([0xffe14d, 0xff8a1f, 0xff2f86], 0, k + r * 0.6), [0, (k + r * 0.6) / 2, 0]), [0.3, -1.1, 1.7, 2.9].map(q => zacke(0.13, 0.6, 0xffe14d, [0, 0.05, 0], q, 1.2))); c.glanz(bewege([KRONE[art](r, f, g)].flat(9), [0, k, 0]));
      [[-0.35, 0.7], [0.4, 1.15], [0.02, 1.75]].forEach(([p, q], j) => c.dreht(d => d.licht(t(Stern(), [SCHEIN, 0xffffff, 0xffe14d][(i + j) % 3], [0, 0, 0], [0, 0, 0], [0.24, 0.24, 0.12])), [p * r, k + q * r, r * 0.95], (o, T) => { o.rotation.z = 0.3 * sin(T, 1.2, i + j * 2); o.scale.setScalar(1 + 0.22 * sin(T, 2.4, i * 1.3 + j * 2)); }));
    }, fuss, (o, T) => { o.rotation.z = -a + 0.025 * sin(T, 1.1, i * 1.2); });
  });
  blinkt(b, [[-3.6, 4.6, -0.6], [3.7, 4.4, -0.6], [-1.6, 6.0, -0.6], [1.7, 6.1, -0.6], [-2.7, 5.4, -0.6], [2.9, 5.3, -0.6]], 0.34, 2.8);
} };

// ---------- Klangharfe ----------
// Eine Saite von oben nach unten: leicht gebogen, in Ruhe zeigt der Bogen zur Kamera. Angeschlagen dreht sie sich hin und her, das sieht aus wie Schwingen. ab: wann sie dran ist
const SAITENTAKT = 2.8;
const saite = (c, x, oben, unten, w, f, ab, d = 0.024, weit = 0.07) => c.dreht(e => e.licht(t(rohrform([[0, oben, 0], [weit, (oben + unten) / 2, 0], [0, unten, 0]], d, 6, 4), f)), [x, 0, w], (o, T) => { const u = runde(T, SAITENTAKT, 1 - ab) * SAITENTAKT; o.rotation.y = -PI / 2 + 1.4 * Math.exp(-u * 2.2) * Math.sin(u * 24); });
// Rahmen: links die Säule, oben der geschwungene Hals, rechts unten der schräge Klangkörper. 1,45 hoch, 0,9 breit
const hals = x => { const u = (x + 0.36) / 0.78; return 1.3 - 0.26 * Math.sin(u * PI * 0.62) - 0.08 * u; }, koerper = x => 0.16 + (x + 0.34) / 0.76 * 0.78;
const harfe = (c, { rahmen = GOLD, bauch = 0xe0246e, grund = 0x2a1a6c, farben = REGENBOGEN, wirbel = true, krone = true, dick = 0.026 } = {}) => {
  c.matt(t(Dreiecke(reihe(6, i => { const [a, e] = [i, i + 1].map(k => -0.35 + k * 0.128), p = (x, y) => [x, y, -0.03]; return [[p(a, koerper(a)), p(e, koerper(e)), p(e, hals(e))], [p(a, koerper(a)), p(e, hals(e)), p(a, hals(a))]]; })), grund));
  c.glanz(t(rohrform([[-0.36, hals(-0.36), 0], [-0.15, hals(-0.15), 0], [0.1, hals(0.1), 0], [0.3, hals(0.3), 0], [0.44, 0.9, 0]], 0.072, 10, 6), rahmen), t(offen(0.065, 0.082, 1.2, 7), rahmen, [-0.37, 0.7, 0]), t(Rohr(0.1, 0.1, 0.07, 7), rahmen, [-0.37, 1.1, 0]), t(Rohr(0.11, 0.14, 0.1, 7), rahmen, [-0.37, 0.12, 0]), t(Kiste(0.86, 0.12, 0.34, 0.05), rahmen, [0.0, 0.07, 0]),
    t(Rohr(0.13, 0.17, 1.02, 6), schliff(bauch, [0.05, 0.55], 0.5, 0.08), [0.06, 0.52, -0.02], [0, 0.52, -PI / 2 + 0.8]));
  if (krone) c.glanz(t(Kugel(0.11, 0), rahmen, [-0.37, 1.42, 0]), kreis(5, 0.07, (x, w, a) => zacke(0.035, 0.17, rahmen, [x - 0.37, 1.44, w], PI / 2 - a, 0.35)));
  farben.forEach((f, i) => { const x = -0.26 + (i + 0.5) / farben.length * 0.6; saite(c, x, hals(x), koerper(x) + 0.06, 0.05, f, i / farben.length, dick); if (wirbel) c.glanz(t(Kugel(0.045, 0), f, [x, hals(x) + 0.075, 0.03])); });
};
// Rundlicher Singvogel, schaut nach vorne, 0,3 hoch
const singvogel = (f, bauch) => [t(Kugel(0.13, 0), f, [0, 0.12, 0], [0.3, 0.3, 0], [1, 1.05, 1]), t(ball(0.085, 6, 4), bauch, [0, 0.09, 0.07]), t(tuete(0.03, 0.08, 4), 0xff8f1f, [0, 0.16, 0.15], [PI / 2, 0, 0]), ...augen(0.055, 0.2, 0.09, 0.036, 0.1, 6), ...[-1, 1].map(q => t(okta(), f, [q * 0.13, 0.11, 0], [0, 0, q * 0.5], [0.035, 0.09, 0.06])), t(okta(), f, [0, 0.3, 0], [0.4, 0, 0], [0.02, 0.06, 0.03])];
// Blume mit Gesicht, 0,5 hoch, wiegt sich um den Fuß
const tanzblume = f => [t(offen(0.022, 0.03, 0.34, 4), 0x1fae5c, [0, 0.17, 0]), ...[-1, 1].map(q => zacke(0.05, 0.2, 0x35d07a, [0, 0.08, 0], q * PI / 2, 1.0, 0.4)), ...kreis(6, 0.115, (x, y) => t(Kugel(0.075, 0), f, [x, y + 0.4, 0], [0, 0, 0], [1, 1, 0.55]), 0.52), t(ball(0.09, 8, 4), 0xffe14d, [0, 0.4, 0.02], [0, 0, 0], [1, 1, 0.7]), ...[-1, 1].map(q => t(scheibe(0.02, 6), AUGE, [q * 0.035, 0.42, 0.087])), t(torus(0.034, 0.009, 6, 3, PI), AUGE, [0, 0.39, 0.088], [0, 0, PI])];
// Bär im Sitzen, 1,35 hoch, schaut nach vorne. Die Tatzen zupfen
const baer = c => {
  const F = 0xa05a30, D = 0x7a3f1e, H = 0xffdcae; c.matt(t(Rohr(0.3, 0.25, 0.18, 8), 0x2fa8ff, [0, 0.09, 0]), t(Rohr(0.32, 0.32, 0.05, 8), GOLD, [0, 0.18, 0]), t(ball(0.36, 9, 6), F, [0, 0.52, 0], [0, 0, 0], [1, 1.08, 0.88]), t(ball(0.26, 8, 5), H, [0, 0.48, 0.14], [0, 0, 0], [1, 1.1, 0.8]), t(ball(0.3, 9, 6), F, [0, 1.02, 0.05], [0, 0, 0], [1.05, 0.95, 0.95]), t(ball(0.15, 7, 5), H, [0, 0.93, 0.29], [0, 0, 0], [1.15, 0.85, 0.75]), t(ball(0.055, 6, 4), AUGE, [0, 0.99, 0.4], [0, 0, 0], [1.3, 0.9, 0.8]), t(torus(0.05, 0.013, 7, 3, PI), AUGE, [0, 0.92, 0.402], [0, 0, PI]),
    [-1, 1].map(q => [t(ball(0.105, 7, 4), F, [q * 0.23, 1.26, 0.02]), t(scheibe(0.06, 7), 0xffa9c4, [q * 0.225, 1.27, 0.115]), t(ball(0.15, 7, 5), F, [q * 0.24, 0.28, 0.26], [0, 0, 0], [0.95, 1.05, 1.1]), t(scheibe(0.09, 7), H, [q * 0.24, 0.3, 0.427]), t(scheibe(0.055, 6), 0xff8fa8, [q * 0.2, 0.96, 0.325], [0, q * 0.6, 0]), t(tuete(0.09, 0.17, 4), 0x1fd0c4, [q * 0.1, 0.75, 0.3], [0, 0, q * PI / 2])]), t(Kugel(0.05, 0), GELB, [0, 0.75, 0.33]), augen(0.115, 1.09, 0.265, 0.062, 0.15));
  [[-0.33, 0.7, 0.12, -1, 0], [0.3, 0.68, 0.16, 1, 1.4]].forEach(([x, y, w, q, ab]) => c.dreht(d => d.matt(stab([0, 0, 0], [q < 0 ? -0.36 : -0.5, 0.02, q < 0 ? 0.1 : 0.34], 0.1, F, 6, 0.085), t(ball(0.115, 7, 5), D, [q < 0 ? -0.4 : -0.55, 0.02, q < 0 ? 0.11 : 0.36])), [x, y, w], (o, T) => { o.rotation.z = -0.12 + 0.24 * sin(T, 5, ab); o.rotation.y = 0.12 * sin(T, 2.5, ab); }));
};

const HARFE = hanglage([-0.91, 0.34, -0.25], 40), HUEPF = 1.6, huepf = T => Math.abs(Math.sin(PI * HUEPF * (T - AN)));
export const Klangharfe = richte(-38, (b, s) => {
  const gross = s >= 8, R = s === 1 ? 0.44 : s < 6 ? 0.52 : gross ? 0.86 : 0.64;
  terrasse(b, HARFE, { r: R, mitte: s < 6 ? [0.12, 0.38, 0] : gross ? [0.42, 0.58, 0.05] : [0.16, 0.44, 0.04], boden: 0x6a2a9e }, c => {
    // 1 Ein Bogen aus rohem Kristall mit drei dicken Saiten
    if (s === 1) {
      c.glanz(t(rohrform([[-0.34, 0.02, 0], [-0.44, 0.45, 0], [-0.2, 0.86, 0], [0.36, 0.92, 0]], 0.075, 9, 5), schliff(0xe0246e, [0, 0.5], 0.5)), t(Kiste(0.8, 0.14, 0.3, 0.06), 0xe0246e, [0.0, 0.08, 0]), zacke(0.1, 0.36, 0xff5fa0, [0.36, 0.86, 0], PI / 2, 0.9), zacke(0.09, 0.3, 0xff5fa0, [-0.42, 0.4, 0], -PI / 2, 0.9), zacke(0.08, 0.26, HONIG, [0.36, 0.06, 0.14], 1, 0.4), zacke(0.06, 0.2, HONIG, [-0.34, 0.06, 0.2], -0.6, 0.4));
      [[-0.16, 0.86, 0xffe02e], [0.06, 0.89, 0xffffff], [0.27, 0.9, 0x35e8ff]].forEach(([x, y, f], i) => saite(c, x, y, 0.14, 0.02, f, i / 3, 0.036, 0.1)); return;
    }
    // 2 Goldener Rahmen, ab 3 sieben Saiten in allen Farben mit bunten Wirbeln. 6 Zweite Harfe aus blauem Kristall
    const [x0, w0, g0] = s < 6 ? [0.0, -0.05, 1] : gross ? [-0.28, -0.2, 1.18] : [-0.16, -0.12, 1.05]; versetzt(c, [x0, 0, w0], [0, 0, 0], g0, d => harfe(d, s < 3 ? { farben: [0xffe02e, 0xffffff, 0x35e8ff], wirbel: false, dick: 0.032 } : {}));
    if (s >= 6) versetzt(c, gross ? [-0.56, 0, 0.36] : [0.36, 0, 0.18], [0, gross ? 0.3 : -0.3, 0], gross ? 0.6 : 0.66, d => harfe(d, { rahmen: 0x1f9fff, bauch: 0x12d0c0, grund: 0x14306e, farben: [0xffffff, 0xffe02e, 0xff8fd0, 0xffffff, 0xffe02e], krone: false, dick: 0.03 }));
    // 4 Bei jedem Ton fliegt eine Note davon
    if (s >= 4) for (let i = 0; i < 5; i++) { const f = [0xffe02e, 0xff5fa8, 0x35e8ff, 0x5dff8f, 0xffffff][i], q = [-0.75, 0.6, -0.25, 0.85, 0.2][i]; c.dreht(d => d.licht(note(f)), [0, 0, 0], (o, T) => { const u = runde(T, 3.4, i / 5 + 0.2), x = -0.2 + i * 0.13; o.position.set(x0 + x * g0 + q * u + 0.08 * Math.sin(u * 9 + i), hals(x) * g0 * 0.9 + u * 0.85, w0 + 0.16 - 0.4 * u); o.rotation.z = 0.35 * Math.sin(u * 8 + i); o.scale.setScalar(Math.max(0, Math.sin(u * PI) - 0.03) ** 0.6 * 0.87 + 0.001); }); }
    // 5 Drei Vögel singen auf dem Hals der Harfe mit
    if (s >= 5) [[-0.14, 0xff4d5e, 0xffe0c0], [0.12, 0x2fa8ff, 0xffffff], [0.35, 0xffc21f, 0xffffff]].forEach(([x, f, g], i) => c.dreht(d => d.matt(singvogel(f, g)), [x0 + x * g0, hals(x) * g0 + 0.07, w0 + 0.05], (o, T) => { o.position.y = hals(x) * g0 + 0.07 + 0.07 * Math.max(0, sin(T, 5, i * 2.1)); o.rotation.z = 0.16 * sin(T, 2.5, i * 2.1); o.scale.setScalar(1.25); }));
    // 7 Blumen mit Gesicht tanzen im Takt
    if (s >= 7) (s >= 10 ? [[-0.36, 0.66, 0xff5fa8], [0.4, 0.68, 0xffffff], [0.66, 0.46, 0xff8a1f], [-0.78, 0.08, 0xff8a1f]] : gross ? [[-0.24, 0.7, 0xff5fa8], [0.06, 0.74, 0xff8a1f], [0.36, 0.66, 0xffffff], [0.62, 0.5, 0xff5fa8]] : [[-0.5, 0.22, 0xff5fa8], [-0.3, 0.42, 0xff8a1f], [-0.04, 0.5, 0xffffff], [0.24, 0.5, 0xff5fa8]]).forEach(([x, w, f], i) => c.dreht(d => d.matt(tanzblume(f)), [x, 0.02, w], (o, T) => { o.rotation.z = 0.32 * sin(T, PI * HUEPF, i * 0.3); o.position.y = 0.02 + 0.05 * huepf(T); o.scale.setScalar(gross ? 0.9 : 0.95); }));
    // 8 Der Bär spielt. 10 Er hüpft dabei im Takt auf seinem Hocker
    if (gross) c.dreht(d => baer(d), [0.46, 0, -0.06], (o, T) => { o.rotation.y = -0.22 + 0.05 * sin(T, 1.3); o.position.y = s >= 10 ? 0.14 * huepf(T) : 0.02; });
    // 9 Dahinter eine Harfe bis in den Himmel: Ihre Saiten laufen in dieselbe Richtung wie die am Himmel
    if (s >= 9) {
      const links = i => [-0.98 + i * 0.05, 0.62 - i * 0.09, -0.5], rechts = i => [0.72, 2.3 - i * 0.24, -0.46]; c.glanz(t(offen(0.07, 0.1, 2.55, 7), GOLD, [0.77, 1.2, -0.47]), t(Kugel(0.12, 0), GOLD, [0.77, 2.5, -0.47]), stab([-1.05, 0.72, -0.52], [-0.62, -0.05, -0.52], 0.08, GOLD, 6), t(Kugel(0.1, 0), GOLD, [-1.06, 0.76, -0.52])); c.licht(REGENBOGEN.map((f, i) => stab(links(i), rechts(i), 0.028, f, 4)));
      c.dreht(d => d.licht(t(Stern(), SCHEIN, [0, 0, 0], [0, 0, 0], [0.2, 0.2, 0.12])), [0.77, 2.68, -0.4], (o, T) => { o.rotation.z = 0.3 * sin(T, 1.4); });
    }
    // 10 Ein Küken schlägt die Pauke, bei jedem Hüpfer einmal
    if (s >= 10) {
      const [x, w] = [0.02, 0.6]; c.matt(t(Rohr(0.24, 0.2, 0.26, 10), ROT, [x, 0.17, w]), t(Rohr(0.26, 0.26, 0.05, 10), GOLD, [x, 0.3, w]), t(Rohr(0.225, 0.225, 0.02, 10), 0xfff6e0, [x, 0.335, w]), t(Rohr(0.23, 0.23, 0.04, 10), GOLD, [x, 0.05, w]));
      c.dreht(d => { d.matt(bewege(wicht(KUEKEN, false), [0, 0, 0], [0, 0, 0], 0.3)); for (const q of [-1, 1]) d.dreht(e => e.matt(stab([0, 0, 0], [0, 0.02, 0.28], 0.02, 0x7a3f1e, 4), t(Kugel(0.055, 0), WEISS, [0, 0.02, 0.3])), [q * 0.12, 0.26, 0.08], (o, T) => { o.rotation.x = -0.75 * huepf(T) ** 1.5; }); }, [x, 0.16, w - 0.26], (o, T) => { o.position.y = 0.16 + 0.05 * huepf(T); });
    }
  });
}, [0.06, 0.03]);
// 9 Sieben Saiten quer über den ganzen Himmel, von links unten nach rechts oben, von goldenem Stern zu goldenem Stern. Sie schwingen der Reihe nach, Noten wandern darauf entlang.
// Die oberen laufen über der linken Schulter des Planeten vorbei, dort ist auch an vollen Planeten Himmel frei. 10 Der Planet hüpft im Takt
Klangharfe.ganz = { ab: 9, schild: 1, stelle: 'hinten', regung: (o, T, k, s) => { const an = s >= 10 ? k : 0; o.position.set(0, 0.18 * huepf(T) * an, 0); o.rotation.set(0, 0, 0.018 * sin(T, PI * HUEPF) * an); }, bau: b => {
  const Z = -4.6, W = 0.66, D = V(Math.cos(W), Math.sin(W), 0), N = V(-D.y, D.x, 0), X = 8.1, OBEN = 7.95, UNTEN = -5, L = V(0, 0, 0), saiten = [0xff3b4e, 0xff9a2a, 0xffe83a, 0x3dff8c, 0x4df0ff, 0xffffff, 0xff7ad8];
  saiten.forEach((f, i) => {
    const m = V(0, 1.5, Z).addScaledVector(N, 7 - i * 1.8), u0 = Math.max((-X - m.x) / D.x, (UNTEN - m.y) / D.y), u1 = Math.min((X - m.x) / D.x, (OBEN - m.y) / D.y), a = m.clone().addScaledVector(D, u0), c = m.clone().addScaledVector(D, u1), l = u1 - u0, h = 0.14 + 0.018 * l; m.copy(a).lerp(c, 0.5);
    b.dreht(e => e.dreht(g => g.licht(t(rohrform([[-l / 2, 0, 0], [-l / 4, h * 0.75, 0], [0, h, 0], [l / 4, h * 0.75, 0], [l / 2, 0, 0]], 0.095, 18, 4), f)), [0, 0, 0], (o, T) => { const u = runde(T, 4.2, 1 - i / 7) * 4.2; o.rotation.x = PI / 2 + 1.4 * Math.exp(-u * 1.3) * Math.sin(u * 17); }), m.toArray(), o => { o.rotation.z = W; });
    b.dreht(e => e.licht(t(Kugel(0.16, 0), 0xffffff), bewege(note(f), [0, 0, 0.02], [0, 0, 0], 2.9)), a.toArray(), (o, T) => { const u = runde(T, 4 + l * 0.32, i * 0.37 + 0.1); o.position.copy(L.copy(a).lerp(c, u)); o.position.y += 0.3 + 0.22 * Math.abs(sin(T, 4, i)); o.position.z += 0.5; o.rotation.z = 0.2 * sin(T, 3, i); o.scale.setScalar(Math.min(1, Math.max(0, 6 * Math.sin(u * PI) - 0.1)) + 0.001); });
    [a, c].forEach((p, k) => b.dreht(e => e.glanz(t(Stern(), GOLD, [0, 0, 0], [0, 0, 0], [0.5, 0.5, 0.45])), [p.x, p.y, p.z + 0.25], (o, T) => { o.rotation.z = 0.3 * sin(T, 1.1, i + k * 2); }));
  });
} };

// ---------- Regenbogenprisma ----------
// Dreikantiger Kristall mit Spitze, unten bei 0. Innen leuchten die Farben, jede Seite etwas anders hell, außen liegt Glas in denselben Farben, die Kanten sind weiß
const glasprisma = (c, r, h, spitze, kern, dick = 0.022) => {
  const e = kreis(3, r * 0.98, (x, w) => [[x, w]], PI / 2), hoch = h + spitze, lauf = verlauf(kern, 0, h), seite = m => lauf(m).offsetHSL(0, 0, [0.07, -0.02, -0.1][Math.floor((Math.atan2(m.z, m.x) / 2 / PI + 1.0833) * 3) % 3]);
  c.licht(t(offen(r * 0.9, r * 0.9, h * 0.99, 3, 5), seite, [0, h * 0.5, 0]), t(tuete(r * 0.9, spitze * 0.92, 3), seite, [0, h * 0.99 + spitze * 0.46, 0]));
  c.glas(t(offen(r, r, h, 3, 3), seite, [0, h / 2, 0]), t(tuete(r, spitze, 3), seite, [0, h + spitze / 2, 0])); c.licht(e.map(([x, w], i) => { const [x2, w2] = e[(i + 1) % 3]; return [stab([x, 0, w], [x, h, w], dick, 0xffffff, 4), stab([x, h, w], [0, hoch, 0], dick, 0xffffff, 4, dick * 0.6), stab([x, h, w], [x2, h, w2], dick * 0.8, 0xffffff, 4)]; }));
};
// Schmetterling aus Licht, schaut zur Kamera, die Flügel klappen. 0,5 breit
const falter = (c, f, g, ab) => { c.matt(t(okta(), 0x2b2468, [0, 0, 0], [0, 0, 0], [0.028, 0.13, 0.028])); for (const q of [-1, 1]) c.dreht(d => d.licht(t(Dreiecke([[[0, 0.03, 0], [q * 0.26, 0.2, 0], [q * 0.2, -0.01, 0]], [[0, 0.03, 0], [q * 0.12, 0.2, 0], [q * 0.26, 0.2, 0]]]), f), t(Dreiecke([[[0, 0, 0], [q * 0.2, -0.02, 0], [q * 0.13, -0.18, 0]]]), g), t(scheibe(0.035, 6), 0xffffff, [q * 0.17, 0.12, 0.012])), [0, 0, 0], (o, T) => { o.rotation.y = -q * (0.55 + 0.55 * sin(T, 8, ab)); }); };
// Kleiner Regenbogen aus Licht auf dem Boden des Planeten, sechs schräge Streifen, w breit, h hoch
const spektrum = (w, h, R) => [0xff3b4e, 0xff9a2a, 0xffe83a, 0x3dff8c, 0x35d8ff, 0xc46bff].map((f, i) => { const l = h * [0.36, 0.47, 0.5, 0.48, 0.43, 0.32][i], p = (j, y) => [(j / 6 - 0.5) * w + y * 0.4, y, 0]; return t(klebe(Dreiecke([[p(i, -l), p(i + 1, -l), p(i + 1, l)], [p(i, -l), p(i + 1, l), p(i, l)]]), R), f); });
// Küken voller bunter Flecken
const fleckenkueken = c => { c.matt(wicht(0xffffff)); c.licht([[0, 0.48, 0.54, 0.19, 0, 0.1], [-0.33, 0.32, 0.45, 0.16, 1, -0.5], [0.36, 0.34, 0.43, 0.17, 3, 0.6], [0.27, 1.46, 0.38, 0.17, 4, 0.5], [-0.4, 1.34, 0.32, 0.15, 5, -0.7]].map(([x, y, w, r, i, d]) => t(scheibe(r, 7), REGENBOGEN[i], [x, y, w], [0, d, 0]))); };

const PRISMA = hanglage([0.77, 0.47, -0.42], 34);
export const Regenbogenprisma = richte(28, (b, s) => {
  const gross = s >= 8, R = s === 1 ? 0.42 : s < 6 ? 0.56 : gross ? 0.84 : 0.66, KERN = [0xff3b4e, 0xffe02e, 0x2fd46a, 0x22c8f0, 0xb04cff];
  terrasse(b, PRISMA, { r: R, mitte: s === 1 ? [-0.06, 0.28, 0] : gross ? [-0.18, 0.5, 0.05] : [-0.1, 0.38, 0.04], boden: 0x2a2f8a }, c => {
    // 1 Schlanke Säule aus Glas
    if (s === 1) { c.glanz(t(Rohr(0.27, 0.3, 0.07, 6), GOLD, [0, 0.05, 0]), zacke(0.07, 0.24, 0x22c8f0, [-0.26, 0.0, 0.14], -0.8, 0.35), zacke(0.06, 0.2, 0xff5fa8, [0.26, 0.0, 0.16], 0.8, 0.35)); c.dreht(d => glasprisma(d, 0.2, 0.58, 0.24, [0x22c8f0, 0x9ff8ff, 0xffffff]), [0, 0.09, 0], (o, T) => { o.rotation.y = 0.5 * sin(T, 0.8); }); blinkt(c, [[-0.2, 0.84, 0.1], [0.24, 0.5, 0.14]]); return; }
    // 2 Teppich aus Licht: sieben Farben laufen vom Prisma nach vorne und hängen über den Rand
    const q0 = 0.05, q1 = R * 0.235, w0 = 0.12, rand = x => (R - Math.abs(x) * 0.364) * 1.115, x0 = i => (i - 3.5) * q0, x1 = i => (i - 3.5) * q1; c.licht(REGENBOGEN.map((f, i) => { const l = [x0(i), 0.034, w0], r = [x0(i + 1), 0.034, w0], L = [x1(i), 0.034, rand(x1(i))], M = [x1(i + 1), 0.034, rand(x1(i + 1))], tief = 0.3 + 0.12 * R * (3 - Math.abs(i - 3)); return t(Dreiecke([[l, L, r], [r, L, M], [L, [L[0], -tief, L[2] + 0.02], M], [M, [L[0], -tief, L[2] + 0.02], [M[0], -tief, M[2] + 0.02]]]), f); }));
    // 3 Goldener Fuß. Darauf dreht sich das Prisma, ab 8 ein Turm aus vier Prismen, jedes andersherum
    const fuss = gross ? 1.15 : 1; if (s >= 3) c.glanz(bewege([t(Rohr(0.3, 0.36, 0.1, 8), GOLD, [0, 0.07, 0]), t(offen(0.1, 0.2, 0.18, 8), GOLD2, [0, 0.21, 0]), t(Kugel(0.12, 0), GOLD, [0, 0.31, 0]), t(offen(0.3, 0.12, 0.12, 8), GOLD, [0, 0.4, 0]), t(Rohr(0.3, 0.3, 0.03, 8), GOLD, [0, 0.46, 0])], [0, 0, 0], [0, 0, 0], fuss));
    const y0 = s < 3 ? 0.03 : 0.48 * fuss; if (!gross) c.dreht(d => glasprisma(d, s < 3 ? 0.22 : 0.26, s < 3 ? 0.62 : 0.6, 0.26, KERN), [0, y0, 0], (o, T) => { o.rotation.y = (T - AN) * 0.7 + 0.3; });
    else [[0.38, 0.42, 0xff3b4e, 0xffa01f], [0.31, 0.38, 0xffd42e, 0x2fd46a], [0.24, 0.34, 0x22c8f0, 0x3f6bff], [0.17, 0.3, 0x8a5cff, 0xff5fd0]].reduce((y, [r, h, f, g], i) => { c.dreht(d => glasprisma(d, r, h, i < 3 ? 0.02 : s >= 10 ? 0.02 : 0.28, [f, g]), [0, y, 0], (o, T) => { o.rotation.y = (T - AN) * (i % 2 ? -0.7 : 0.6) + i * 0.6; }); c.glanz(t(Rohr(r * 0.95, r * 0.95, 0.05, 8), GOLD, [0, y + h + 0.035, 0])); return y + h + 0.06; }, y0);
    // 4 Sieben Strahlen drehen sich wie ein Karussell, an jedem Ende sitzt ein Kristall in seiner Farbe
    const ys = gross ? 1.26 : s < 3 ? 0.5 : 0.86, rs = gross ? 0.86 : 0.78; if (s >= 4) c.dreht(d => d.dreht(e => { e.licht(REGENBOGEN.map((f, i) => { const a = i / 7 * 2 * PI; return stab([Math.cos(a) * 0.14, 0, Math.sin(a) * 0.14], [Math.cos(a) * (rs - 0.05), 0.02, Math.sin(a) * (rs - 0.05)], 0.03, f, 4, 0.085); })); e.glanz(REGENBOGEN.map((f, i) => { const a = i / 7 * 2 * PI; return splitter(0.11, 0.32, f, [Math.cos(a) * rs, 0.02, Math.sin(a) * rs]); })); }, [0, 0, 0], (o, T) => { o.rotation.y = (T - AN) * 0.45; }), [0, ys, 0], (o, T) => { o.rotation.set(0.42, 0, 0.1 * sin(T, 0.9)); });
    // 5 Bunte Flecken überall, auch auf den beiden Küken
    if (s >= 5) {
      const k = R / 0.56; c.licht([[-0.36, 0.2, 0.11, 0], [-0.2, 0.38, 0.08, 4], [0.38, 0.14, 0.12, 2], [0.24, 0.36, 0.08, 6], [-0.42, -0.1, 0.09, 3], [0.42, -0.14, 0.08, 1], [-0.44, 0.02, 0.06, 5]].map(([x, w, r, i]) => t(scheibe(r * k, 8), REGENBOGEN[i], [x * k, i === 5 ? 0.062 : 0.048, w * k], FLACH)));
      [[-0.4 * k, 0.12 * k, 0], [0.42 * k, 0.16 * k, 1.3]].forEach(([x, w, ab]) => c.dreht(d => fleckenkueken(d), [x, 0.03, w], (o, T) => { o.scale.setScalar(gross ? 0.3 : 0.27); o.position.y = 0.03 + 0.12 * Math.max(0, sin(T, 4.4, ab)); o.rotation.y = 0.4 * sin(T, 2.2, ab); }));
    }
    // 6 Drei Prismen fahren auf einem goldenen Ring im Kreis
    if (s >= 6) { const r = gross ? 0.68 : 0.56; c.dreht(d => { d.glanz(t(torus(r, 0.04, 24, 4), GOLD, [0, 0, 0], [PI / 2, 0, 0])); [[0xff3b4e, 0xffa01f], [0x2fd46a, 0xffe02e], [0x3f6bff, 0x22c8f0]].forEach((F, i) => { const a = i / 3 * 2 * PI; versetzt(d, [Math.cos(a) * r, 0.02, Math.sin(a) * r], [0, -a, 0], 1, e => glasprisma(e, 0.17, 0.4, 0.2, F, 0.02)); }); }, [0, 0.16, 0], (o, T) => { o.rotation.y = -(T - AN) * 0.5 + 0.5; }); }
    // 7 Schmetterlinge aus Licht
    if (s >= 7) [[-0.7, 1.15, 0xff5fd0, 0xffe02e], [0.66, 1.32, 0x35e8ff, 0xffffff], [-0.36, 1.5, 0xffe02e, 0xff8a1f], [0.5, 0.72, 0x8affa0, 0xffe02e]].forEach(([x, y, f, g], i) => { const k = gross ? 1.2 : 1; c.dreht(d => falter(d, f, g, i * 1.4), [x * k, y * k, 0.3], (o, T) => { o.position.set(x * k + 0.14 * sin(T, 0.8, i * 2), y * k + 0.12 * sin(T, 1.7, i * 1.3), 0.3 + 0.12 * sin(T, 0.6, i)); o.rotation.set(0, 0.25 * sin(T, 0.8, i * 2 + 1.57), 0.25 * sin(T, 1.1, i)); o.scale.setScalar(1.05 * k); }); });
    // 9 Ein Regenbogen legt sich als Ring um den Turm
    if (s >= 9) c.dreht(d => d.dreht(e => e.licht(REGENBOGEN.map((f, i) => t(new THREE.RingGeometry(0.46 + i * 0.052, 0.512 + i * 0.052, 30, 1), f, [0, 0, 0], FLACH))), [0, 0, 0], () => {}), [0, 1.12, 0], (o, T) => { o.rotation.set(0.36 + 0.05 * sin(T, 0.9), 0, -0.3 + 0.06 * sin(T, 0.7, 1)); });
    // 10 Oben funkelt ein großer Brillant, Seifenblasen steigen auf
    if (s >= 10) {
      const y = 2.42; c.dreht(d => { d.glanz(t(new THREE.CylinderGeometry(0.2, 0.36, 0.14, 8, 1), m => REGENBOGEN[Math.floor((Math.atan2(m.z, m.x) / PI / 2 + 0.5) * 7.99) % 7], [0, 0.07, 0]), t(new THREE.ConeGeometry(0.36, 0.42, 8, 1, true), m => REGENBOGEN[Math.floor((Math.atan2(m.z, m.x) / PI / 2 + 0.5) * 7.99 + 3) % 7], [0, -0.21, 0], [PI, 0, 0])); }, [0, y, 0], (o, T) => { o.rotation.y = (T - AN) * 0.9; o.position.y = y + 0.04 * sin(T, 1.8); }); blinkt(c, [[-0.3, y + 0.16, 0.2], [0.26, y + 0.24, 0.2], [0.02, y - 0.1, 0.36]], 0.22, 2.2);
    }
  });
}, [-0.05, -0.06]);
// 9 Ein Regenbogen als breites Band rund um den Planeten, schräg gekippt: hinten in voller Breite, vorne schmal. 10 Bunte Lichtflecken wandern über den Boden, der Planet schillert
Regenbogenprisma.ganz = { ab: 9, stelle: 'rundum', bau: (b, s) => {
  const n = 64, NEIGUNG = [0.5, 0, 0.36], weit = a => misch(0.13, 0.42, weich(0.4, 0.9, (1 - Math.cos(a)) / 2)), p = (i, q) => { const a = i / n * 2 * PI, r = 5.3 + weit(a) * (q * 2 - 1); return [Math.sin(a) * r, 0, Math.cos(a) * r]; };
  b.licht(bewege(REGENBOGEN.map((f, k) => t(Dreiecke(reihe(n, i => [[p(i, k / 7), p(i + 1, k / 7), p(i, (k + 1) / 7)], [p(i + 1, k / 7), p(i + 1, (k + 1) / 7), p(i, (k + 1) / 7)]])), f)), [0, 0, 0], NEIGUNG));
  b.dreht(c => { for (let i = 0; i < 9; i++) c.dreht(d => d.licht(funkel(0.34)), [0, 0, 0], (o, T) => { const a = i / 9 * 2 * PI + (T - AN) * 0.16, u = runde(T, 2.7, i * 0.44); o.position.set(Math.sin(a) * 5.3, 0.1, Math.cos(a) * 5.3); o.scale.setScalar(Math.max(0, Math.sin(u * 2 * PI)) * (0.4 + weit(a) * 1.6) + 0.001); }); }, [0, 0, 0], o => { o.rotation.set(...NEIGUNG); });
  // Vierzehn kleine Regenbogen aus Licht, wie ein Prisma sie auf den Boden wirft. Sie wandern hin und her, die meisten oben vorne, dort ist auch an vollen Planeten Boden zu sehen
  if (s >= 10) [[0.98, 5, 0.86], [0.52, 4, 0.7], [0.08, 3, 0.74], [-0.48, 2, 0.9]].forEach(([breite, n, abstand], k) => b.dreht(c => c.glas(reihe(n, i => [3.1, 3.118].map(q => spektrum(0.62, 0.6, q).map(g => g.rotateZ(0.7 * Math.sin(i * 2.1 + k)).rotateX(-breite).rotateY((i - (n - 1) / 2) * abstand))))), [0, 0, 0], (o, T) => { o.rotation.y = (k % 2 ? -0.42 : 0.42) * sin(T, 0.27); }));
} };

// ---------- Kristallriese ----------
// Ein Kristall mit Gesicht, Armen und Beinen. rumpf: unten bei 0, H hoch, r breit
const RF = { f: 0x16cfc0, dunkel: 0x0a8fa0, zacke: 0xff4fa0, moos: 0x3fb54a };
const rumpf = (r, H, f, spitz = 1.08) => t(new THREE.LatheGeometry([[0, 0], [0.7, 0.02], [1, 0.3], [0.92, 0.62], [0.52, 0.88], [0, spitz]].map(([a, b]) => new THREE.Vector2(a * r, b * H)), 7, PI / 7), schliff(f, [0, H * 0.5], H * 0.6, 0.13));
const gesicht = (c, r, H, y = 0.58) => c.matt(augen(r * 0.34, H * y, r * 0.86, r * 0.27, 0.05), [-1, 1].map(q => t(scheibe(r * 0.15, 7), 0xff7fb4, [q * r * 0.66, H * (y - 0.13), r * 0.8], [0, q * 0.62, 0])), t(torus(r * 0.2, r * 0.05, 8, 3, PI), AUGE, [0, H * (y - 0.12), r * 0.97], [0, 0, PI]));
const moosmuetze = (r, y) => [t(new THREE.SphereGeometry(r, 9, 4, 0, 6.2832, 0, PI * 0.55), schliff(RF.moos, [0, y + r * 0.4], r, 0.08), [0, y, 0], [0.08, 0, 0], [1.05, 1, 1.05]), ...kreis(9, r, (x, w, a, i) => t(Kugel(r * 0.24, 0), i % 2 ? 0x2f9a3f : 0x57cc5a, [x, y + r * 0.07 * (i % 3), w]))];
// Blümchen für die Mütze. Gießkanne, der Ausguss zeigt nach rechts
const bluemchen = (f, [x, y, w], g = 1) => [...kreis(5, 0.055 * g, (p, q) => t(Kugel(0.04 * g, 0), f, [x + p, y + q, w])), t(Kugel(0.035 * g, 0), GELB, [x, y, w + 0.03 * g])];
const kanne = f => [t(Rohr(0.11, 0.13, 0.2, 8), f, [0, 0, 0]), t(offen(0.115, 0.115, 0.03, 8), GOLD, [0, 0.09, 0]), stab([0.08, -0.05, 0], [0.25, 0.1, 0], 0.032, f, 5), t(Rohr(0.06, 0.032, 0.045, 6), GOLD, [0.26, 0.11, 0], [0, 0, -0.9]), t(torus(0.09, 0.022, 9, 3), GOLD, [-0.13, 0.02, 0])];

const RIESE = hanglage([0.91, 0, 0.42], 60);
export const Kristallriese = richte(-3, (b, s) => {
  const gross = s >= 8, R = s < 3 ? 0.46 : s < 5 ? 0.54 : gross ? 0.8 : 0.64;
  terrasse(b, RIESE, { r: R, mitte: s < 3 ? [-0.2, 0.36, 0] : s < 5 ? [-0.28, 0.46, 0] : gross ? [-0.46, 0.66, 0.02] : [-0.32, 0.54, 0], boden: 0x2f9a5a }, c => {
    const g = s < 3 ? 1.12 : gross ? 1.6 : 1.2, r = 0.34, H = 0.82, bein = s < 3 ? 0 : 0.26, x0 = s < 5 ? 0 : gross ? -0.1 : -0.18, jubelt = s >= 10, stampf = (T, q) => Math.max(0, Math.sin((T - AN) * 3.2 + (q > 0 ? PI : 0)));
    c.glanz(zacke(0.08, 0.26, RF.zacke, [-R * 0.72, 0, 0.14], -1, 0.35), zacke(0.07, 0.22, HONIG, [-R * 0.55, 0, 0.3], -0.6, 0.35)); if (s < 5) c.glanz(zacke(0.07, 0.24, HONIG, [R * 0.68, 0, 0.18], 1, 0.35));
    c.dreht(d => {
      // 3 Er steht auf und stapft auf zwei Beinen
      if (s >= 3) for (const q of [-1, 1]) d.dreht(e => e.glanz(t(Rohr(0.11, 0.13, bein + 0.1, 6), schliff(RF.dunkel, [0, 0], 0.2), [0, -bein / 2, 0]), t(Kiste(0.24, 0.12, 0.3, 0.05), RF.f, [0, -bein + 0.03, 0.05])), [q * 0.17, bein + 0.03, 0], (o, T) => { o.position.y = bein + 0.03 + 0.08 * stampf(T, q); });
      d.dreht(k => {
        // 1 Kristall mit Augen, dahinter zwei Splitter wie Schultern
        k.glanz(rumpf(r, H, RF.f), zacke(0.12, 0.44, RF.zacke, [-0.2, 0.36, -0.14], -PI / 2, 0.55), zacke(0.12, 0.4, RF.zacke, [0.22, 0.34, -0.14], PI / 2, 0.6)); gesicht(k, r, H);
        // 2 Zwei kleine Arme: Sie winken, 5 gießen, 6 werfen, 9 trägt der linke ein Haus, 10 jubelt der rechte
        const arm = (q, winkel) => k.dreht(e => e.glanz(stab([0, 0, 0], [0, -0.27, 0.03], 0.055, RF.dunkel, 5, 0.075), t(Kugel(0.11, 0), schliff(RF.f, [0, -0.33], 0.12), [0, -0.33, 0.04]), t(torus(0.08, 0.026, 8, 3), GOLD, [0, -0.2, 0.025], [PI / 2, 0, 0])), [q * r * 0.86, 0.46, 0.06], (o, T) => { o.rotation.set(...winkel(T)); });
        const winkt = q => T => [-0.2, 0, q * (2.3 + 0.35 * sin(T, 5, q))], haengt = q => T => [0.3 * sin(T, 3.2, q > 0 ? 0 : PI), 0, q * 0.45], wirft = q => T => [-0.4, 0, q * (1.75 + 0.3 * sin(T, 5.2, q > 0 ? 0 : PI))];
        if (s >= 2) { arm(-1, s >= 9 ? () => [-0.1, 0, -2.0] : s < 3 ? winkt(-1) : s >= 6 ? wirft(-1) : haengt(-1)); arm(1, jubelt || s < 4 ? winkt(1) : s >= 6 ? wirft(1) : s === 5 ? T => [-0.75, 0, 1.0 + 0.08 * sin(T, 1.6)] : haengt(1)); }
        // 4 Mütze aus Moos mit Blümchen
        if (s >= 4) k.matt(moosmuetze(0.32, H * 0.74), bluemchen(0xff5fa8, [0.16, H * 0.9, 0.28], 1.3), bluemchen(0xffffff, [-0.18, H * 0.86, 0.29], 1.1));
        // 7 Vogelnest auf der Mütze, drei Küken betteln
        if (s >= 7) { k.matt(t(Rohr(0.23, 0.15, 0.12, 9), 0x8a5426, [0, H * 1.12, 0]), t(torus(0.21, 0.045, 10, 4), 0xb87a3c, [0, H * 1.12 + 0.06, 0], [PI / 2, 0, 0])); [[-0.1, 0.04], [0.1, 0.05], [0, -0.06]].forEach(([x, w], i) => k.dreht(e => e.matt(t(Kugel(0.1, 0), [KUEKEN, 0xffffff, 0xffa9cf][i], [0, 0, 0], [0.3, 0.3, 0]), t(tuete(0.035, 0.08, 4), 0xff8f1f, [0, 0.01, 0.105], [PI / 2 - 0.3, 0, 0]), augen(0.042, 0.045, 0.075, 0.027, 0.1, 6)), [x, H * 1.12 + 0.13, w], (o, T) => { o.position.y = H * 1.12 + 0.12 + (jubelt ? 0.09 : 0.05) * Math.max(0, sin(T, 6, i * 2)); })); }
        // 8 Hoch wie ein Berg: Auf dem Rücken wachsen Gipfel mit Schnee
        if (gross) [[-0.36, 1.0, 0.24, 0.24], [0.38, 0.92, 0.23, -0.26]].forEach(([x, h, d, n]) => k.matt(bewege([t(Kegel(d, h, 5), schliff(0x4a63d8, [0, h / 2], h * 0.6, 0.1), [0, h / 2, 0], [0, 0.6, 0]), t(tuete(d * 0.42, h * 0.38, 5), 0xffffff, [0, h * 0.825, 0], [0, 0.6, 0])], [x, 0.22, -0.26], [0, 0, n])));
        // 9 Auf der linken Hand steht ein Haus, drinnen brennt Licht
        if (s >= 9) { k.matt(bewege([...haus(0xfff1d8, 0xff5a3c), t(kasten(0.2, 0.5, 0.2), 0xb0552f, [0.45, 1.55, -0.1])], [-0.62, 0.72, 0.08], [0, 0.25, 0.06], 0.3)); k.glanz(t(Rohr(0.24, 0.17, 0.06, 7), GOLD, [-0.62, 0.7, 0.08], [0, 0, 0.06])); }
      }, [0, bein, 0], (o, T) => { o.rotation.set(0, 0.16 * sin(T, 0.9), 0.05 * sin(T, 3.2)); o.position.y = bein + (s < 3 ? 0 : jubelt ? 0.12 * Math.abs(sin(T, 4.2)) : 0.03 * Math.abs(sin(T, 3.2))); });
    }, [x0, 0.02, 0], o => { o.scale.setScalar(g); });
    // 5 Er gießt die Blumen
    if (s >= 5) {
      const B = gross ? [[0.6, 0.34, 0xff5fa8], [0.7, 0.06, 0xffe02e], [0.42, 0.56, 0xffffff]] : [[0.5, 0.22, 0xff5fa8], [0.54, -0.02, 0xffe02e], [0.36, 0.42, 0xffffff]]; B.forEach(([x, w, f], i) => c.dreht(d => d.matt(tanzblume(f)), [x, 0.02, w], (o, T) => { o.rotation.z = 0.12 * sin(T, 1.7, i); o.scale.setScalar(gross ? 0.85 : 0.72); }));
      if (s === 5) { c.dreht(d => d.matt(kanne(ROT)), [0.33, 0.78, 0.36], (o, T) => { o.scale.setScalar(1.25); o.rotation.z = -0.55 - 0.1 * sin(T, 1.6); }); for (let i = 0; i < 5; i++) c.dreht(d => d.licht(t(okta(), 0x35d0ff, [0, 0, 0], [0, 0, 0], [0.04, 0.07, 0.04])), [0.6, 0.6, 0.3], (o, T) => { const u = runde(T, 0.9, i / 5); o.position.set(0.6 + 0.03 * u - (i % 2) * 0.05, 0.62 - 0.32 * u * u, 0.32 - (i % 3) * 0.04); o.scale.setScalar(Math.sin(u * PI) ** 0.5 + 0.001); }); } else c.matt(bewege(kanne(ROT), gross ? [0.14, 0.15, 0.62] : [0.02, 0.13, 0.5], [0, -0.4, 0], 1.1));
    }
    // 6 Er jongliert mit Felsen, sie fliegen im Kreis um ihn herum. 9 Nur noch mit rechts
    if (s >= 6 && !jubelt) { const n = s === 9 ? 3 : 5; for (let i = 0; i < n; i++) c.dreht(d => d.matt(t(Kugel(gross ? 0.15 : 0.115, 0), schliff([0xe9d3ae, 0xff8a3c][i % 2], [0, 0], 0.12), [0, 0, 0], [i, i, 0], [1, 0.85, 0.95])), [0, 1.4, 0.2], (o, T) => { const u = runde(T, s === 9 ? 1.8 : 2.6, i / n) * 2 * PI, h = (bein + 0.56) * g, v = Math.sin(u); if (s === 9) o.position.set(x0 + 0.66 * g + 0.15 * Math.cos(u), h + 0.45 + 0.42 * v, 0.24); else o.position.set(x0 - 0.68 * g * Math.cos(u), h + (v > 0 ? 0.76 : 0.42) * g * v, 0.4); o.rotation.set(u, u * 2, 0); }); }
    // 8 Wolken ziehen um seinen Bauch
    if (gross) [[-0.66, 0.5, 0.3, 1], [0.42, 0.98, -0.2, 0.9]].forEach(([x, y, w, q], i) => c.dreht(d => d.matt([[0, 0, 0, 0.14], [-0.16, -0.03, 0.03, 0.1], [0.16, -0.03, 0.02, 0.11], [0.03, 0.09, -0.02, 0.09]].map(([p, u, v, k]) => t(Kugel(k, 0), 0xffffff, [p, u, v], [i + k * 9, p * 5, 0]))), [x, y, w], (o, T) => { o.position.x = x + 0.1 * sin(T, 0.6, i * 2.4); o.scale.setScalar(q); }));
    // 10 Jubel: Bunte Sterne sprühen um ihn herum
    if (jubelt) for (let i = 0; i < 8; i++) c.dreht(d => d.licht(t(Stern(), [SCHEIN, 0xff8fd0, 0x9ff4ff, 0xffffff][i % 4], [0, 0, 0], [0, 0, 0], [0.13, 0.13, 0.08])), [0, 1.2, -0.3], (o, T) => { const u = runde(T, 2, i * 0.375), a = i / 8 * 2 * PI + 0.3, q = 0.7 + 0.6 * u; o.position.set(x0 + Math.cos(a) * q, 1.25 + Math.sin(a) * q * 0.95, -0.3 + 0.2 * u); o.rotation.z = u * 3 + i; o.scale.setScalar(Math.sin(u * PI) ** 0.7 * 1.2 + 0.001); });
  });
}, [-0.09, -0.04]);
// 10 Unter dem Planeten hockt der große Riese und stemmt ihn hoch. Hände und Mütze bleiben am Planeten, die Füße am Boden: Hebt er, geht er aus den Knien hoch.
// Das Gesicht sitzt so tief und so weit vorne, dass es auch unter Ring, Satellitenkette und Mini-Alien hervorschaut
const hub = T => 0.1 - 0.1 * Math.cos((T - AN) / 3.4 * 2 * PI), HOCH1 = V(0, 1, 0), WEG = V(0, 0, 0), spann = (o, a, c) => { o.position.copy(a); WEG.copy(c).sub(a); o.scale.set(1, WEG.length(), 1); o.quaternion.setFromUnitVectors(HOCH1, WEG.normalize()); };
Kristallriese.ganz = { ab: 10, stelle: 'unten', bis: 14, regung: (o, T, k) => { o.position.set(0, hub(T) * k, 0); o.rotation.set(0, 0, 0.012 * k * sin(T, 1.85)); }, bau: b => {
  const r = 1.32, H = 1.75, y0 = -5.08, Z = 1.7, tief = T => 0.1 - hub(T) * 0.5, schulter = (q, T) => V(q * 1.1, y0 + 0.92 - tief(T), Z - 0.15);
  b.dreht(c => {
    c.glanz(rumpf(r, H, RF.f, 1), zacke(0.36, 1.05, RF.zacke, [-0.72, 0.75, -0.5], -PI / 2, 0.8), zacke(0.36, 1.05, RF.zacke, [0.72, 0.75, -0.5], PI / 2, 0.8)); gesicht(c, r, H, 0.46); c.matt(moosmuetze(1.14, H * 0.76), bluemchen(0xff5fa8, [0.66, H * 0.86, 1.02], 4), bluemchen(0xffffff, [-0.66, H * 0.84, 1.02], 3.6));
    c.matt([-1, 1].map(q => t(kasten(0.44, 0.11, 0.1), RF.dunkel, [q * 0.46, H * 0.46 + 0.45, 1.2], [0, 0, -q * 0.34])));
  }, [0, y0, Z], (o, T) => { o.position.y = y0 - tief(T); o.rotation.z = 0.025 * sin(T, 1.85); o.scale.set(1 + 0.12 * tief(T), 1 - 0.25 * tief(T), 1); });
  for (const q of [-1, 1]) {
    const HAND = V(q * 2.42, -2.12, 0.98), ell = T => V(q * (2.1 + 0.3 * tief(T)), -4.08 - 0.6 * tief(T), 1.6);
    b.dreht(c => c.glanz(t(Rohr(0.24, 0.32, 1, 6), RF.dunkel, [0, 0.5, 0])), [0, -4, 0], (o, T) => spann(o, schulter(q, T), ell(T))); b.dreht(c => c.glanz(t(Rohr(0.28, 0.24, 1, 6), RF.dunkel, [0, 0.5, 0])), [0, -4, 0], (o, T) => spann(o, ell(T), HAND)); b.dreht(c => c.glanz(t(Kugel(0.32, 0), RF.f)), [0, -4, 0], (o, T) => { o.position.copy(ell(T)); });
    b.glanz(t(torus(0.31, 0.085, 9, 4), GOLD, [q * 2.36, -2.58, 1.12], [PI / 2 + 0.25, 0, q * -0.12]), bewege([t(Kugel(0.42, 0), schliff(RF.f, [0, 0], 0.5), [0, 0, 0], [0.3, 0.4, 0], [1.1, 0.75, 1]), ...[-0.3, -0.1, 0.1, 0.3].map((x, i) => t(Kiste(0.17, 0.5, 0.2, 0.07), i % 2 ? RF.f : 0x35ded0, [x, 0.3 - Math.abs(x) * 0.25, 0.22], [-0.25, 0, -x * 0.7])), t(Kiste(0.18, 0.4, 0.2, 0.07), RF.f, [-q * 0.42, 0.08, 0.2], [-0.2, 0, q * 0.9])], [q * 2.46, -2.0, 1.04], [-0.15, q * 0.3, q * 0.42], 1.15));
    b.dreht(c => c.glanz(t(Rohr(0.34, 0.4, 0.7, 6), schliff(RF.dunkel, [0, 0], 0.6), [0, 0.32, -0.3]), t(Kiste(0.8, 0.3, 0.95, 0.12), RF.f, [q * 0.06, 0, 0.12])), [q * 0.74, -5.22, 2.2], (o, T) => { o.position.y = -5.22 - hub(T); });
    // Schweißtropfen spritzen vor Anstrengung
    for (let i = 0; i < 2; i++) b.dreht(c => c.licht(t(okta(), 0x8fe9ff, [0, 0, 0], [0, 0, 0], [0.1, 0.17, 0.1])), [q, -3.9, 2.4], (o, T) => { const u = runde(T, 1.7, i / 2 + (q > 0 ? 0.25 : 0)); o.position.set(q * (1.3 + 0.7 * u), -4.05 + 0.7 * u - 1.2 * u * u, 2.5); o.rotation.z = -q * (0.6 + u); o.scale.setScalar(Math.sin(u * PI) ** 0.6 + 0.001); });
  }
} };
