// Zeitalter 19, Sternenreich: Sternbild, Nebelgarten, Sternenfabrik, Zeitmaschine. Plätze und Größen stehen in aussen.js.
// Beim Sternbild ist 0/0/0 die Mitte des Planeten, die anderen drei schweben unten im Bild auf eigenem Boden und schauen nach +z
import { THREE, V, PI, t, Kiste, Kugel, Rohr, Kegel, Dreh, Dreiecke, bewege, raketeTeile } from '../bausteine.js';
import { kasten } from '../grundlagen.js';
import { klemm, misch, weich } from '../huhn.js';
import { wicht, kopf, strohhut, KUEKEN, SCHNABEL } from '../figuren.js';
import { feld, los, umlauf } from '../zutaten.js';
import { FUNKEL, sternform, stern, kuller, funkelt } from '../welten/helfer.js';
import { ROT, GELB, WEISS, ORANGE, TUERKIS, AUGE, versetzt, kreis, reihe, offen, tuete, ball, scheibe, rohrform, stab, augen, runde, VOLL, LIEGT, torus, okta, takt, huepf, halbrund, tint, buchstaben } from './hilfe.js';

const SIN = Math.sin, COS = Math.cos, plopp = u => u <= 0 ? 0 : u >= 1 ? 1 : 1 + 1.6 * (u - 1) ** 3 + 0.6 * (u - 1) ** 2, sacht = u => u * u * (3 - 2 * u), klein = u => Math.max(0.001, u);

// ---------- Sternbild ----------
// Alles flach nach +z: dunkler Rand, Füllung, dicke helle Linie, Sterne auf den Ecken. So ist der Umriss vor hellem und dunklem Himmel zu lesen
const RAND = 0x17134e, LINIE = 0.13, DICK = 0.13;
// Flaches Band entlang eines Linienzugs, die Ecken auf Gehrung. zu: am Ende wieder zum Anfang
const zug = (p, d, zu = false) => {
  const n = p.length, q = i => zu ? p[(i + n) % n] : p[klemm(i, 0, n - 1)], e = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y); return l ? [x / l, y / l] : null; };
  const R = p.map((m, i) => { const u = e(q(i - 1), m) ?? e(m, q(i + 1)), v = e(m, q(i + 1)) ?? u, x = -u[1] - v[1], y = u[0] + v[0], l = Math.hypot(x, y) || 1, h = d / 2 / Math.max(0.55, (x * -u[1] + y * u[0]) / l); return [[m[0] + x / l * h, m[1] + y / l * h, 0], [m[0] - x / l * h, m[1] - y / l * h, 0]]; });
  return Dreiecke(reihe(zu ? n : n - 1, i => { const [a, b] = R[i], [c, f] = R[(i + 1) % n]; return [[a, b, c], [b, f, c]]; }));
};
// Eine Fläche mit Rand und Linie (null: ohne), z: Tiefe
const flaeche = (p, f, l = null, z = 0, d = LINIE) => [t(zug(p, (l === null ? 0 : d) + DICK * 1.5, true), RAND, [0, 0, z]), t(feld(p), f, [0, 0, z + 0.012]), l !== null && t(zug(p, d, true), l, [0, 0, z + 0.024])];
const linie = (p, l, z = 0, d = LINIE) => [t(zug(p, d + DICK), RAND, [0, 0, z]), t(zug(p, d), l, [0, 0, z + 0.024])];
const rund = (x, y, r, z, f, n = 12) => t(scheibe(r, n), f, [x, y, z]);
const funken = (o, z = 0.12) => o.flatMap(([x, y, r, f = 0xfff3b0], i) => [t(sternform(r * 1.5, 0.5), RAND, [x, y, z], [0, 0, i * 0.2 - 0.3]), t(sternform(r, 0.48), f, [x, y, z + 0.02], [0, 0, i * 0.2 - 0.3])]);
// Winzige Sterne mitten in der Füllung
const staubig = (o, f = 0xffffff) => o.map(([x, y, r = 0.06]) => t(scheibe(r, 4), f, [x, y, 0.03]));
const guck = (x, y, r, z = 0.1, f = AUGE) => [rund(x, y, r * 1.28, z, RAND, 10), rund(x, y, r, z + 0.012, 0xffffff, 10), rund(x + r * 0.22, y, r * 0.62, z + 0.024, f, 8), rund(x + r * 0.02, y + r * 0.24, r * 0.22, z + 0.036, 0xffffff, 6)];
// Bein: schwingt an der Hüfte. v: wie schnell, 0 steht
const bein = (c, x, y, l, f, v, ab, z = 0.05, weit = 0.62) => c.dreht(d => d.licht(linie([[0, 0], [0.04, -l * 0.55], [-0.02, -l + 0.06], [0.24, -l + 0.03]], f, 0, 0.12)), [x, y, z], (o, T) => { o.rotation.z = v ? SIN(takt(T) * v + ab) * weit : ab ? 0.08 : -0.06; });
// Ein Blitz springt von Stern zu Stern, danach bewegt sich das Bild
const glimmt = (c, sterne, dauer, ab = 0) => c.dreht(d => d.licht(t(FUNKEL, 0xffffff), t(FUNKEL, 0xffffff, [0, 0, 0.01], [0, 0, PI / 4], [0.5, 0.5, 1]), rund(0, 0, 0.26, 0.02, 0xffffff, 8)), [0, 0, 0.3], (o, T) => { const u = runde(T, dauer, ab) * 1.9, n = sterne.length, i = Math.floor(u * n), [x, y, r] = sterne[klemm(i, 0, n - 1)], k = i < n ? SIN((u * n - i) * PI) : 0; o.position.set(x, y, 0.3); o.rotation.z = u * 5; o.scale.setScalar(klein(k * r * 2.6)); });
const regt = (T, dauer, ab = 0) => { const u = runde(T, dauer, ab) * 1.9 - 1; return u <= 0 ? 0 : SIN(Math.min(1, u / 0.9) * PI) ** 0.6; };

const BILD = {
  huhn: [[[1.18, 2.65], [1.15, 2.98], [0.92, 3.24], [0.58, 3.26], [0.33, 2.96], [0.3, 2.45], [0.1, 1.92], [-0.4, 1.72], [-0.78, 2.02], [-1.1, 2.86], [-1.27, 2.36], [-1.72, 2.62], [-1.52, 2.05], [-1.95, 1.86], [-1.2, 1.12], [-0.6, 0.62], [0.25, 0.58], [0.88, 0.98], [1.1, 1.6], [1.0, 2.3]], [[0.33, 2.9, 0.24], [-1.1, 2.86, 0.32], [-1.72, 2.62, 0.32], [-1.95, 1.86, 0.32], [-1.1, 1.02, 0.28], [0.25, 0.58, 0.28], [1.04, 1.4, 0.3]]],
  kueken: [[[0.78, 1.75], [0.72, 2.12], [0.46, 2.38], [0.08, 2.4], [-0.22, 2.18], [-0.32, 1.8], [-0.55, 1.5], [-1.08, 1.75], [-1.0, 1.1], [-0.7, 0.6], [-0.12, 0.32], [0.45, 0.42], [0.82, 0.8], [0.9, 1.25]], [[-0.2, 2.2, 0.24], [-1.08, 1.75, 0.3], [-0.72, 0.64, 0.26], [0.12, 0.34, 0.22], [0.86, 0.96, 0.28]]],
  katze: [[[1.78, 1.55], [1.84, 1.98], [1.68, 2.28], [1.74, 2.9], [1.34, 2.54], [0.98, 2.54], [0.58, 2.9], [0.6, 2.28], [0.46, 1.9], [0.0, 1.7], [-0.65, 1.74], [-1.2, 1.6], [-1.5, 1.18], [-1.36, 0.72], [-0.8, 0.58], [0.0, 0.66], [0.66, 0.6], [0.92, 0.96], [1.18, 1.18], [1.55, 1.26]], [[1.74, 2.9, 0.26], [0.58, 2.9, 0.26], [-0.65, 1.74, 0.26], [-1.5, 1.16, 0.28], [-0.7, 0.58, 0.22], [0.7, 0.62, 0.26]]],
  rakete: [[[0, 2.95], [0.42, 2.3], [0.6, 1.5], [0.55, 0.7], [0.34, 0.22], [-0.34, 0.22], [-0.55, 0.7], [-0.6, 1.5], [-0.42, 2.3]], [[0, 2.95, 0.34], [1.16, 0.3, 0.3], [0.36, 0.22, 0.2], [-0.36, 0.22, 0.2], [-1.16, 0.3, 0.3]]],
};
// Die Figuren schauen nach rechts und stehen mit den Füßen bei y = 0. rennt: wie schnell die Beine laufen, 0 steht
const huhn = (c, { haube, rennt = 0, ab = 0 } = {}) => {
  const [p, s] = BILD.huhn, W = 0xffffff, H = haube ? 0.14 : 0;
  bein(c, 0.02, 0.62, 0.64, 0xffa02e, rennt, 0, -0.06); bein(c, 0.38, 0.66, 0.66, 0xffa02e, rennt, PI, -0.05);
  c.licht(flaeche([[0.42, 3.1 + H], [0.3, 3.56 + H], [0.6, 3.5 + H], [0.76, 3.86 + H], [0.93, 3.52 + H], [1.22, 3.6 + H], [1.12, 3.05 + H]], 0xff3f5a, null, -0.04), flaeche([[1.1, 2.94], [1.68, 2.66], [1.1, 2.52]], 0xffa02e, null, -0.03), flaeche([[1.02, 2.5], [1.3, 2.32], [1.2, 2.04], [1.0, 2.1]], 0xff3f5a, null, -0.02), flaeche(p, 0x7f93ff, W), guck(0.84, 2.78, 0.2), staubig([[-0.95, 1.95, 0.07], [-1.35, 2.0], [0.75, 1.62], [-0.3, 1.45, 0.07], [0.5, 1.95]]));
  if (haube) {
    c.licht(flaeche([[0.24, 2.5], [0.22, 3.02], [0.42, 3.36], [0.78, 3.5], [1.1, 3.38], [1.26, 3.06], [0.64, 3.02], [0.58, 2.66], [0.44, 2.38]], 0xa8602e, 0xd98a4a, 0.05, 0.07), t(zug([[0.28, 3.12], [0.98, 3.2]], 0.1), 0x5a2f16, [0, 0, 0.14]), rund(1.02, 3.2, 0.34, 0.15, RAND), rund(1.02, 3.2, 0.29, 0.162, 0xffc928), rund(1.02, 3.2, 0.19, 0.174, 0x35d8e8, 10), rund(0.96, 3.27, 0.06, 0.186, 0xffffff, 6));
    for (const [y, a, l] of [[2.24, -0.4, 1.2], [2.06, -0.06, 1.0]]) c.dreht(d => d.licht(flaeche([[0, 0.14], [-l * 0.5, 0.22], [-l, 0.14], [-l * 0.88, -0.12], [-l * 0.5, -0.1], [0, -0.14]], 0x2f7bff, 0xa9d0ff, 0, 0.06)), [0.2, y, 0.04], (o, T) => { o.rotation.z = a + SIN(takt(T) * 7 + a * 9) * 0.16; });
    c.licht(flaeche([[0.2, 2.34], [1.06, 2.24], [1.12, 1.92], [0.12, 1.96]], 0x2f7bff, 0xa9d0ff, 0.06, 0.06));
  }
  c.dreht(d => d.licht(flaeche([[0.1, 0.12], [-0.5, 0.16], [-1.3, -0.14], [-1.05, -0.32], [-1.2, -0.48], [-0.75, -0.55], [-0.15, -0.5], [0.16, -0.22]], 0xd3dcff, W, 0, 0.1)), [0.4, 1.56, 0.08], (o, T) => { o.rotation.z = rennt ? -0.25 + SIN(takt(T) * 13) * 0.42 : -0.5 * regt(T, 6, ab) * (0.6 + 0.4 * SIN(takt(T) * 9)); });
  c.licht(funken(s)); glimmt(c, s, 6, ab);
};
const kuecken = (c, { rennt = 0, ab = 0, stern = 0 } = {}) => {
  const [p, s] = BILD.kueken; bein(c, -0.05, 0.4, 0.42, 0xffa02e, rennt, 0, -0.06); bein(c, 0.32, 0.44, 0.46, 0xffa02e, rennt, PI, -0.05);
  c.licht(linie([[0.2, 2.36], [0.02, 2.76]], 0xffe06a, -0.05, 0.11), linie([[0.3, 2.36], [0.38, 2.8]], 0xffe06a, -0.05, 0.11), flaeche([[0.7, 2.06], [1.22, 1.86], [0.72, 1.62]], 0xff7a1f, null, -0.03), flaeche(p, 0xf7ae22, 0xfff2a0), guck(0.4, 1.96, 0.2), rund(0.52, 1.58, 0.13, 0.05, 0xff7a9a, 8), staubig([[-0.75, 1.35], [0.5, 1.1, 0.07], [0.1, 0.7]], 0xfff6d0));
  c.dreht(d => d.licht(flaeche([[0.12, 0.1], [-0.35, 0.16], [-0.85, 0], [-0.62, -0.28], [-0.1, -0.36], [0.16, -0.18]], 0xffd84a, 0xfff6c0, 0, 0.09)), [0.22, 1.14, 0.08], (o, T) => { o.rotation.z = rennt ? -0.3 + SIN(takt(T) * 15) * 0.45 : -0.7 * regt(T, 5, ab) * (0.6 + 0.4 * SIN(takt(T) * 12)); });
  if (stern) c.dreht(d => lachstern(d, stern), [0.18, 2.6 + stern * 0.8, 0.1], (o, T) => { o.rotation.z = 0.16 * SIN(takt(T) * 2.4); o.position.x = 0.18 - o.rotation.z * 0.5; });
  c.licht(funken(s)); glimmt(c, s, 5, ab);
};
const katze = (c, { rennt = 0, ab = 0 } = {}) => {
  const [p, s] = BILD.katze, L = 0x7ffff0; for (const [x, y, a, z] of [[-1.12, 0.78, 0, -0.07], [0.42, 0.78, 0.7, -0.07], [-0.86, 0.76, 0.9, -0.05], [0.66, 0.8, 1.6, -0.05]]) bein(c, x, y, 0.8, L, rennt, a, z, 0.95);
  c.dreht(d => d.licht(linie([[0, 0], [-0.4, 0.2], [-0.62, 0.6], [-0.5, 1.05], [-0.12, 1.25]], L, 0, 0.18), funken([[-0.12, 1.25, 0.28]])), [-1.32, 1.3, -0.08], (o, T) => { o.rotation.z = 0.1 + SIN(takt(T) * 4.5) * 0.24; });
  c.licht(flaeche(p, 0x189ab4, L), [[0.72, 2.42, -0.15], [1.6, 2.42, 0.15]].map(([x, y, a]) => t(feld([[-0.12, 0], [0.12, 0], [a * 0.3, 0.3]]), 0xff8ad0, [x, y, 0.03])), [[0.7, 1.7, 0.22, 1.82], [0.7, 1.56, 0.22, 1.5], [1.7, 1.7, 2.18, 1.82], [1.7, 1.56, 2.18, 1.5]].map(([x, y, u, v]) => t(zug([[x, y], [u, v]], 0.05), 0xffffff, [0, 0, 0.09])), guck(0.96, 1.98, 0.2, 0.1, 0x1b1740), guck(1.46, 1.98, 0.2, 0.1, 0x1b1740), t(feld([[1.1, 1.7], [1.34, 1.7], [1.22, 1.55]]), 0xff7ac0, [0, 0, 0.1]), t(zug([[0.98, 1.5], [1.1, 1.4], [1.22, 1.5], [1.34, 1.4], [1.46, 1.5]], 0.06), 0xffffff, [0, 0, 0.1]), [-0.95, -0.5, -0.05].map(x => t(zug([[x, 1.68], [x + 0.1, 1.24]], 0.12), L, [0, 0, 0.05])));
  c.licht(funken(s)); glimmt(c, s, 5.5, ab);
};
const rakete = (c, { rennt = 0, ab = 0 } = {}) => {
  const [p, s] = BILD.rakete, W = 0xffffff; if (rennt) { bein(c, -0.22, 0.2, 0.62, 0xffa02e, rennt, 0, -0.08); bein(c, 0.2, 0.2, 0.62, 0xffa02e, rennt, PI, -0.07); }
  else c.dreht(d => d.licht(flaeche([[-0.3, 0.05], [-0.36, -0.35], [-0.16, -0.7], [0, -1.3], [0.16, -0.7], [0.36, -0.35], [0.3, 0.05]], 0xff7a1f, null, 0), t(feld([[-0.18, 0.05], [-0.18, -0.35], [0, -0.85], [0.18, -0.35], [0.18, 0.05]]), 0xffe45a, [0, 0, 0.03])), [0, 0.2, -0.08], (o, T) => { const q = takt(T); o.scale.set(1 + 0.08 * SIN(q * 17), 1 + 0.12 * SIN(q * 13) + 0.06 * SIN(q * 21), 1); });
  c.licht([1, -1].map(q => flaeche([[0.5, 1.05], [1.16, 0.3], [1.1, -0.16], [0.36, 0.3]].map(([x, y]) => [x * q, y]), 0xe8344e, 0xff9aa8, -0.04, 0.08)), flaeche(p, 0x5f86e8, W), t(feld([[0, 2.8], [0.35, 2.28], [0.46, 1.98], [-0.46, 1.98], [-0.35, 2.28]]), 0xff4a5f, [0, 0, 0.018]), t(zug([[-0.5, 1.98], [0.5, 1.98]], 0.09), W, [0, 0, 0.04]), rund(0, 1.38, 0.46, 0.05, RAND, 14), rund(0, 1.38, 0.41, 0.06, 0xffc928, 14), rund(0, 1.38, 0.32, 0.07, 0x35c8e8, 14));
  c.licht(rund(0, 1.32, 0.24, 0.08, KUEKEN, 10), [-1, 1].map(q => rund(q * 0.1, 1.38, 0.045, 0.09, AUGE, 6)), t(feld([[-0.06, 1.3], [0.06, 1.3], [0, 1.2]]), ORANGE, [0, 0, 0.09]), funken(s)); glimmt(c, s, 4.5, ab);
};
// Lachender Stern, mit Beinen kann er laufen
const lachstern = (c, r, f = GELB, { rennt = 0, ab = 0, hoch = 0 } = {}) => { if (rennt) { bein(c, -0.3 * r, 0.62 * r + 0.1, 0.62, 0xffa02e, rennt, ab, -0.06); bein(c, 0.28 * r, 0.62 * r + 0.1, 0.62, 0xffa02e, rennt, ab + PI, -0.05); hoch = r * 0.9 + 0.28; } c.licht(bewege([t(sternform(r * 1.17, 0.56), RAND, [0, 0, -0.03]), t(sternform(r, 0.55), f), t(sternform(r * 0.72, 0.55), tint(f, 0xffffff, 0.35), [0, 0, 0.012]), ...[-1, 1].flatMap(q => [t(scheibe(0.12 * r, 9), AUGE, [q * 0.2 * r, 0.1 * r, 0.03], [0, 0, 0], [1, 1.3, 1]), rund(q * 0.2 * r - 0.03 * r, 0.16 * r, 0.045 * r, 0.04, 0xffffff, 6), rund(q * 0.36 * r, -0.08 * r, 0.085 * r, 0.03, 0xff9a5a, 7)]), t(halbrund(0.15 * r, 0, 9), 0x8a2030, [0, -0.08 * r, 0.03])], [0, hoch, 0])); };
// 10 Weitere Bilder, Mitte bei 0/0
const wal = c => { const p = [[1.6, 0.0], [1.5, 0.5], [1.05, 0.92], [0.25, 1.02], [-0.55, 0.72], [-1.15, 0.3], [-1.45, 0.62], [-1.5, 1.2], [-1.85, 0.86], [-2.35, 1.0], [-2.1, 0.45], [-1.6, -0.1], [-1.0, -0.6], [-0.2, -0.9], [0.8, -0.86], [1.4, -0.5]]; c.licht(flaeche(p, 0x2f7fe0, 0xa9ecff), t(feld([[1.42, -0.16], [0.7, -0.3], [-0.4, -0.3], [-0.95, -0.5], [-0.2, -0.78], [0.8, -0.74], [1.32, -0.42]]), 0xd6f2ff, [0, 0, 0.02]), guck(0.95, 0.3, 0.2), t(zug([[1.46, -0.1], [1.15, -0.2], [0.85, -0.1]], 0.07), 0xffffff, [0, 0, 0.05]), funken([[1.05, 0.92, 0.26], [-1.5, 1.2, 0.3], [-2.35, 1.0, 0.3], [-1.0, -0.6, 0.26], [0.8, -0.86, 0.28]])); [-1, 1].forEach(q => c.dreht(d => d.licht(linie([[0, 0], [q * 0.1, 0.5], [q * 0.4, 0.75], [q * 0.72, 0.5]], 0xa9ecff, 0, 0.13)), [0.42, 1.05, -0.05], (o, T) => { o.scale.set(1, 0.8 + 0.3 * SIN(takt(T) * 3.2), 1); })); };
const krone = c => c.licht(flaeche([[-1, -0.7], [-1.25, 0.5], [-0.62, 0.02], [0, 0.95], [0.62, 0.02], [1.25, 0.5], [1, -0.7]], 0xe89a1c, 0xfff2a0), t(zug([[-0.98, -0.36], [0.98, -0.36]], 0.1), 0xfff2a0, [0, 0, 0.03]), [[-0.55, 0xff3f6a], [0, 0x35d8e8], [0.55, 0xff3f6a]].flatMap(([x, f]) => [rund(x, x ? -0.12 : 0.2, 0.2, 0.04, RAND, 8), rund(x, x ? -0.12 : 0.2, 0.14, 0.05, f, 8)]), funken([[-1.25, 0.5, 0.34], [0, 0.95, 0.4], [1.25, 0.5, 0.34], [-1, -0.7, 0.24], [1, -0.7, 0.24]]));
const herzbild = c => c.licht(flaeche([[0, -1.05], [-0.98, -0.1], [-1.12, 0.45], [-0.75, 0.88], [-0.28, 0.82], [0, 0.48], [0.28, 0.82], [0.75, 0.88], [1.12, 0.45], [0.98, -0.1]], 0xf0408c, 0xffb8dc), staubig([[-0.5, 0.3, 0.08], [0.4, -0.1], [0.1, -0.5]]), funken([[0, -1.05, 0.3], [-1.12, 0.45, 0.3], [0, 0.48, 0.26], [1.12, 0.45, 0.3]]));
const schnecke = c => { c.licht([[0.95, 1.1, 0.8, 0.2], [1.35, 1.1, 1.05, 0.2]].flatMap(([x, y, u, v]) => linie([[x, y], [u, v]], 0xc6ffb0, -0.05, 0.1)), flaeche([[1.45, 0.25], [1.42, -0.35], [1.1, -0.78], [-1.0, -0.8], [-1.75, -0.92], [-1.1, -0.45], [0.45, -0.4], [0.72, 0.2], [1.05, 0.45]], 0x3fae5a, 0xc6ffb0), flaeche(kreis(11, 0.88, (x, y) => [[x - 0.3, y + 0.32]]), 0xe8703a, 0xffd0a0, 0.04), t(zug(Array.from({ length: 13 }, (_, i) => { const a = i * 0.72, r = 0.66 - i * 0.045; return [-0.3 + COS(a) * r, 0.32 + SIN(a) * r]; }), 0.12), 0xffe9c4, [0, 0, 0.09]), guck(0.95, 1.2, 0.19), guck(1.38, 1.2, 0.19), t(zug([[1.0, 0.02], [1.15, -0.1], [1.32, 0.0]], 0.06), 0xffffff, [0, 0, 0.06]), funken([[-1.75, -0.92, 0.28], [-0.3, 1.2, 0.3], [-1.18, 0.32, 0.24], [0.58, 0.4, 0.24], [1.1, -0.78, 0.24]])); };
const eis = c => c.licht(flaeche([[-0.72, 0.1], [0.72, 0.1], [0, -1.55]], 0xd98a3a, 0xffd98a), [[-0.42, -0.2, 0.2, -0.95], [0.42, -0.2, -0.2, -0.95], [0.02, 0.02, -0.38, -0.7], [-0.02, 0.02, 0.38, -0.7]].map(([x, y, u, v]) => t(zug([[x, y], [u, v]], 0.06), 0xffd98a, [0, 0, 0.03])), flaeche(kreis(10, 0.62, (x, y) => [[x + 0.42, y + 0.45]]), 0x35c8b0, 0xc0fff0, 0.04, 0.1), flaeche(kreis(10, 0.62, (x, y) => [[x - 0.42, y + 0.45]]), 0xff7ab8, 0xffd6ec, 0.08, 0.1), flaeche(kreis(10, 0.62, (x, y) => [[x, y + 1.05]]), 0xf4d9a0, 0xffffff, 0.12, 0.1), flaeche(kreis(8, 0.2, (x, y) => [[x + 0.05, y + 1.82]]), 0xff3f5a, null, 0.16), funken([[0, -1.55, 0.28], [-0.98, 0.4, 0.26], [0.98, 0.4, 0.26], [-0.52, 1.35, 0.24]], 0.2));
const schiff = c => { c.licht(linie([[0, -0.4], [0, 1.6]], 0xffd98a, -0.04, 0.12), flaeche([[0.14, -0.2], [0.14, 1.45], [1.2, -0.2]], 0xf4f6ff, 0xffffff, 0, 0.08), t(feld([[0.2, 0.25], [0.2, 0.72], [0.62, 0.72], [0.92, 0.25]]), 0xff7a9a, [0, 0, 0.02]), flaeche([[-0.14, -0.2], [-0.14, 1.15], [-0.98, -0.2]], 0xffd84a, 0xffffff, 0, 0.08), flaeche([[-1.35, -0.45], [1.4, -0.45], [0.98, -1.05], [-0.95, -1.05]], 0xe8344e, 0xffb0b8, 0.04, 0.1), funken([[0, 1.6, 0.32], [-1.35, -0.45, 0.28], [1.4, -0.45, 0.28], [0.98, -1.05, 0.22], [-0.95, -1.05, 0.22]])); };

// Funken ringsum, die an und aus gehen
const FERN = [[-7.6, 5.4, 0.34], [-2.9, 5.5, 0.26], [3.1, 5.3, 0.3], [7.7, 5.0, 0.3], [-7.7, 0.2, 0.3], [7.6, -0.4, 0.26], [-4.6, -3.7, 0.28], [4.9, -4.0, 0.3]];
export const Sternbild = (b, s) => {
  const setz = (bau, x, y, g, lauf, z = -4) => b.dreht(bau, [x, y, z], (o, T) => { o.scale.set(g, Math.abs(g), 1); lauf?.(o, takt(T), T); });
  const wiegt = (x, y, i = 0, a = 0.06, schief = 0) => (o, q) => { o.position.y = y + 0.1 * SIN(q * 1.4 + i * 2); o.rotation.z = schief + a * SIN(q * 1.1 + i * 1.7); };
  const sterne = l => l.forEach(([x, y, r], i) => setz(c => lachstern(c, r), x, y, 1, wiegt(x, y, i, 0.12))), seil = p => b.licht(linie(p, 0xffffff, -4.2, 0.18));
  funkelt((f, l) => b.dreht(f, [0, 0, 0], l), FERN.map(([x, y, g]) => [x, y, -4.6, g]), 0xffffff, 0.3);
  // 1 Drei Sterne, 2 Linien dazwischen, ein Licht läuft hin und her
  if (s < 3) sterne([[-5.4, 2.3, 1.2], [0, 4.5, 1.35], [5.4, 2.3, 1.2]]);
  if (s === 2) { const P = [[-5.4, 2.3], [-2.6, 3.75], [0, 4.5], [2.6, 3.75], [5.4, 2.3]]; seil(P); b.licht(funken([[-2.6, 3.75, 0.36], [2.6, 3.75, 0.36]], -4.1)); b.dreht(c => c.licht(t(FUNKEL, 0xffffff), rund(0, 0, 0.24, 0.01, 0xfff3b0)), [0, 0, 0], (o, T) => { const u = (1 - COS(takt(T) * 1.7)) * 2, i = Math.min(3, Math.floor(u)), f = u - i; o.position.set(misch(P[i][0], P[i + 1][0], f), misch(P[i][1], P[i + 1][1], f), -4.05); o.rotation.z = takt(T) * 3; o.scale.setScalar(0.75); }); }
  // Wer auf dem Rand des Planeten steht oder rennt. w: Winkel, 0 ist ganz oben, plus ist rechts. auf: Zur Seite hin bleiben sie etwas aufrechter, damit man sie erkennt
  const amRand = (bau, w0, g, { v = 0, weg = 0, hops = 0.17, auf = 0.5, um = 1 } = {}) => b.dreht(bau, [0, 0, -3], (o, T) => { const w = w0 + v * takt(T), n = Math.atan2(SIN(w), COS(w)), r = 3.25 + weg * Math.abs(SIN(w)) + hops * huepf(T, 6, w0 * 3); o.position.set(SIN(n) * r, -0.86 + COS(n) * r, -3); o.rotation.z = -(n - auf * SIN(n)) + (hops ? 0 : 0.03 * SIN(takt(T) * 1.3 + w0)); o.scale.set(g * um, g, 1); }), steht = { hops: 0, auf: 0.8, weg: 0.25 };
  // 3 Das Küken balanciert auf der Linie, 4 Huhn, 5 mit Fliegerhaube, 6 Rakete
  if (s === 3) { sterne([[-5.5, 3.5, 0.95], [5.5, 3.5, 0.95]]); seil([[-5.5, 3.5], [-2.8, 2.6], [0, 2.3], [2.8, 2.6], [5.5, 3.5]]); setz(c => kuecken(c, { stern: 0.36 }), -0.1, 2.32, 1.12, (o, q) => { o.rotation.z = 0.07 * SIN(q * 2); }); }
  if (s >= 4 && s < 7) amRand(c => huhn(c, { haube: s > 4 }), s > 4 ? -0.92 : -0.86, 1.12, steht);
  if (s === 4 || s === 5) { amRand(c => kuecken(c, { ab: 0.4 }), 0.88, 1.08, { ...steht, um: -1 }); const D = [[-0.75, 3.95, 0.48], [0.5, 5.1, 0.6], [1.75, 4.1, 0.48]]; seil([...D, D[0]]); sterne(D); }
  if (s === 6) { setz(c => rakete(c), 4.4, 1.0, 1.3, (o, q) => { o.rotation.z = -0.38 + 0.04 * SIN(q * 1.3); o.position.y = 1.0 + 0.16 * SIN(q * 1.7); }); amRand(c => kuecken(c, { stern: 0.36, ab: 0.4 }), 0.12, 0.92, steht); }
  if (s === 6 || s === 7) sterne([[-6.1, -2.7, 0.8], s < 7 ? [6.1, -2.7, 0.8] : [5.2, -4.4, 0.7]]);
  // 7 Die Katze jagt das Huhn
  if (s === 7) { amRand(c => huhn(c, { haube: true, rennt: 9 }), 0.1, 0.86); amRand(c => katze(c, { rennt: 9 }), -0.98, 0.98, { weg: 0.7 }); amRand(c => kuecken(c, { rennt: 11, stern: 0.36 }), 0.95, 0.95, { weg: 0.3 }); setz(c => rakete(c), 5.9, -1.3, 1.1, (o, q) => { o.rotation.z = -0.35; o.position.y = -1.3 + 0.16 * SIN(q * 1.7); }); }
  // 8 Alle laufen um den Planeten, auch die Rakete und die drei Sterne, 9 kleiner, damit der Name darüber passt
  if (s >= 8) { const g = s < 9 ? 0.86 : 0.6, R = [[c => huhn(c, { haube: true, rennt: 9 }), 0.4], [c => kuecken(c, { rennt: 11 }), 0.2], [c => rakete(c, { rennt: 9 }), 0.3], [c => lachstern(c, 0.95, GELB, { rennt: 10 }), 0], [c => lachstern(c, 0.95, 0xff8ad0, { rennt: 10, ab: 1 }), 0], [c => lachstern(c, 0.95, 0x6fe0ff, { rennt: 10, ab: 2 }), 0], [c => katze(c, { rennt: 9 }), 0.6]]; R.forEach(([f, weg], i) => amRand(f, -0.6 + i * VOLL / 7, s > 8 && !i ? 0.5 : g, { v: 0.2, weg: weg * g, hops: s < 9 ? 0.17 : 0.1 })); }
  // 9 Ein Sternenbogen, auf ihm steht der Name
  if (s >= 9) { const P = (w, r = 4.36) => [SIN(w) * r, COS(w) * r], S = reihe(9, i => [[...P((i - 4) * 0.29), i % 2 ? 0.2 : 0.27]]); b.licht(linie(reihe(17, i => [P((i - 8) * 0.145)]), 0x9fd4ff, -3.4, 0.11), funken(S, -3.35)); b.dreht(c => glimmt(c, S, 5), [0, 0, -3.3], () => {}); }
  // 10 Die oberen Bilder hängen weit hinten, hinter der Eigenen Sonne und dem Gasriesen
  if (s >= 10) [[wal, -7.5, 2.75, 1.02, -12.5], [herzbild, -6.75, 0.6, 1, -5], [schnecke, -6.5, -2.6, 0.9, -5], [krone, 7.45, 3.0, 1.08, -12.5], [eis, 7.8, -0.85, 1.04, -12.5], [schiff, 6.5, -2.8, 0.95, -5]].forEach(([f, x, y, g, z], i) => setz(f, x, y, g, wiegt(x, y, i, 0.08), z));
};
// 9 Der Name im Bogen, vor den Läufern und vor dem Helferküken, das dort oben schwebt. Ein Stern läuft darüber: Zurück wischt er die Buchstaben weg, dann leuchten sie
// hinter ihm nacheinander auf. Fertig ist der Name, solange der Planet beim großen Auftritt noch leer ist
Sternbild.mitNamen = { ab: 9, bau: (b, wort) => {
  const R = 4.8, l = buchstaben(wort, { breit: 8.95, hoch: 1.06, farbe: y => y > 0.1 ? 0xffffff : y > -0.2 ? 0xd8f0ff : 0x9fd8ff, rand: RAND, dick: 0.11 }), E = Math.max(...l.map(({ x }) => Math.abs(x))) / R + 0.21;
  const wo = T => { const z = runde(T, 18) * 18; return E * (z < 0.4 ? 1 : z < 1.2 ? 1 - 2 * weich(0.4, 1.2, z) : z < 1.6 ? -1 : -1 + 2 * weich(1.6, 3.2, z)); }, stell = (o, a, vor = 0) => { o.position.set(SIN(a) * R, 0.54 + COS(a) * R, vor - 1); };
  const mitte = g => { g.computeBoundingBox(); return g.boundingBox.getCenter(V(0, 0, 0)); };
  l.forEach(({ x, teile }, i) => b.dreht(c => c.licht(teile, [teile[1], teile.at(-1)].map(mitte).map((p, k) => funken([[p.x, p.y, 0.17]], 0.03 + k * 0.03))), [0, 0, 0], (o, T) => { const a = x / R; stell(o, a); o.rotation.z = -a + 0.03 * SIN(takt(T) * 2 + i); o.scale.setScalar(klein(plopp((wo(T) - a) * R / 0.7) * (1 + 0.1 * SIN(takt(T) * 2.6 - i * 0.8) ** 8))); }));
  b.dreht(c => lachstern(c, 0.52), [0, 0, 0], (o, T) => { const a = wo(T); stell(o, a, 0.12); o.rotation.z = -a * 4; }); b.dreht(c => lachstern(c, 0.52, 0x6fe0ff), [0, 0, 0], (o, T) => { stell(o, -E); o.rotation.z = E + 0.15 * SIN(takt(T) * 1.8); });
} };

// ---------- Nebelgarten ----------
// Farbe je Ecke statt je Dreieck: So werden die Übergänge weich wie Nebel. farbe({x, y, z})
const verlauf = (g, farbe) => { const p = g.attributes.position, c = g.attributes.color, q = new THREE.Color(); for (let i = 0; i < p.count; i++) { q.set(farbe({ x: p.getX(i), y: p.getY(i), z: p.getZ(i) })); c.setXYZ(i, q.r, q.g, q.b); } return g; };
// Nebel sind runde Ballen: in der Mitte satte Farbe, zum Rand hin hell. glut: [x, y, weit], von dort leuchtet er von innen. r: Halbmesser, sk: Größe je Achse
const NR = 0xff8cc8, NB = 0x7cc4ff, NV = 0xb18cff, NM = 0x7fe8c8, LAUB = 0x35b88a, LAUB2 = 0x7fe0a0, SCHALE = 0x2c2a80;
const nebel = (r, f, [x, y, w] = [0, 0, 0], { sk = [1, 0.9, 1], n = 7, m = 5, glut, hell = 0.75, rand = 0xffffff } = {}) => verlauf(t(ball(r, n, m), f, [x, y, w], [0, 0, 0], sk), p => {
  const a = (p.x - x) / sk[0], q = (p.y - y) / sk[1], z = (p.z - w) / sk[2], l = Math.hypot(a, q, z) || 1, k = klemm(1 - (q * 0.24 + z * 0.97) / l), saum = weich(0.45, 1.05, k); if (!glut) return tint(f, rand, hell * saum);
  const h = tint(tint(0xfff2a0, f, weich(0.05, 1, Math.hypot(p.x - glut[0], p.y - glut[1]) / glut[2])), 0x7a2ae0, 0.3 * klemm(-q / l)); return tint(h, rand, klemm(0.7 * saum + 0.22 * klemm(q / l)));
});
// Fläche in Schichten, außen hell, innen satt: f von außen nach innen, um den Punkt [mx, my]
const schichten = (p, f, [mx, my] = [0, 0], g = [1, 0.84, 0.62, 0.36]) => f.map((q, i) => t(feld(p.map(([x, y]) => [mx + (x - mx) * g[i], my + (y - my) * g[i]])), q, [0, 0, i * 0.012]));
// Was im Wind schwankt: unten fest, eine Welle läuft von links nach rechts durch den Garten
const weht = (b, bau, [x, y, w], a = 0.1, v = 1.7, je = 1.5) => b.dreht(bau, [x, y, w], (o, T) => { const q = takt(T) * v - x * je; o.rotation.z = a * (SIN(q) + 0.35 * SIN(q * 1.7 + 1)); });
const halm = (h, b, d = 0.045, f = LAUB) => t(rohrform([[0, 0, 0], [b * 0.1, h * 0.35, 0], [b * 0.5, h * 0.72, 0], [b, h, 0]], d, 5, 4), f), blattform = (l, h) => feld([[0, 0], [l * 0.3, h * 0.5], [l * 0.7, h * 0.42], [l, 0], [l * 0.6, -h * 0.22], [l * 0.25, -h * 0.2]]);
const laub = (h, b, g = 1) => [t(blattform(0.42 * g, 0.36 * g), LAUB2, [b * 0.12, h * 0.36, 0.03], [0, 0, 0.55]), t(blattform(0.38 * g, 0.34 * g), LAUB, [b * 0.08, h * 0.24, 0.03], [0, PI, -0.6])];
// Blütenkopf aus Nebelballen, schaut nach +z
const nebelblume = (g, f, an, n = 6) => [reihe(n, i => { const a = i / n * VOLL + 0.3; return nebel(0.21 * g, i % 2 ? f : tint(f, 0xffffff, 0.22), [COS(a) * 0.29 * g, SIN(a) * 0.29 * g, 0], { sk: [1, 1, 0.7], m: 4, glut: an && [0, 0, 0.4 * g] }); }), nebel(0.2 * g, 0xffd23f, [0, 0, 0.1 * g], { sk: [1, 1, 0.75], rand: 0xfff6c0 })];
const strahler = (r, f = GELB) => [stern(r, f, r * 0.36, 0.56), [-1, 1].flatMap(q => [t(scheibe(0.14 * r, 8), AUGE, [q * 0.22 * r, 0.1 * r, 0.19 * r], [0, 0, 0], [1, 1.3, 1]), t(scheibe(0.05 * r, 5), 0xffffff, [q * 0.22 * r - 0.04 * r, 0.17 * r, 0.2 * r]), t(scheibe(0.1 * r, 7), 0xff9a5a, [q * 0.4 * r, -0.11 * r, 0.19 * r])]), t(halbrund(0.17 * r, 0, 9), 0x8a2030, [0, -0.07 * r, 0.19 * r])];
// Flügel eines Falters (rechte Seite), Ansatz bei 0/0
const FLUG = [[0, 0.02], [0.18, 0.5], [0.52, 0.82], [0.86, 0.78], [0.96, 0.46], [0.78, 0.16], [0.4, -0.02]], FLUG2 = [[0, 0], [0.42, -0.02], [0.68, -0.18], [0.66, -0.48], [0.42, -0.66], [0.16, -0.5]];
const falter = (b, ort, g, [f, f2], lauf) => b.dreht(c => {
  for (const q of [-1, 1]) c.dreht(d => d.licht(schichten(FLUG, [0xffffff, tint(f, 0xffffff, 0.45), f, tint(f, 0xfff0a0, 0.7)], [0.52, 0.42]), schichten(FLUG2, [0xffffff, tint(f2, 0xffffff, 0.45), f2, tint(f2, 0xfff0a0, 0.7)], [0.42, -0.28])), [0, 0, 0], (o, T) => { o.scale.set(q, 1, 1); o.rotation.y = -q * (0.2 + 0.85 * (0.5 + 0.5 * SIN(takt(T) * 6.5 + ort[0]))); });
  c.matt(t(ball(0.1, 7, 6), 0x4a2f9a, [0, 0, 0.03], [0, 0, 0], [0.8, 3.2, 0.8]), t(ball(0.15, 8, 6), 0x5b3cc0, [0, 0.38, 0.05]), augen(0.062, 0.4, 0.17, 0.055, 0.1, 7), [-1, 1].map(q => t(rohrform([[q * 0.05, 0.48, 0.05], [q * 0.12, 0.72, 0.05], [q * 0.28, 0.82, 0.05]], 0.02, 4, 3), 0x5b3cc0))); c.licht([-1, 1].map(q => t(okta(0.055), 0xffe27a, [q * 0.28, 0.82, 0.05])));
}, ort, (o, T) => { o.scale.setScalar(g); lauf(o, takt(T), T); });
// Biene aus Licht: goldene Kugel mit türkisen Streifen, Flügel wie Herzen
const HERZ2 = [[0, 0], [0.24, 0.22], [0.3, 0.4], [0.19, 0.51], [0.06, 0.46], [0, 0.38], [-0.06, 0.46], [-0.19, 0.51], [-0.3, 0.4], [-0.24, 0.22]];
const biene = (b, g, i, bahn) => b.dreht(c => {
  c.licht(t(ball(0.24, 9, 7), m => { const k = Math.floor(Math.acos(klemm(m.x / 0.288, -1, 1)) / PI * 7); return k === 3 || k === 5 ? 0x18b8c8 : m.y > 0.08 ? 0xfff0a0 : 0xffc928; }, [0, 0, 0], [0, 0, -PI / 2], [0.95, 1.2, 0.95]), [[0.1, 0.21], [0.23, 0.185]].flatMap(([x, z]) => [t(scheibe(0.07, 9), 0xffffff, [x, 0.07, z]), t(scheibe(0.04, 7), AUGE, [x + 0.015, 0.07, z + 0.012])]), t(halbrund(0.05, 0, 7), 0x8a2030, [0.17, -0.02, 0.215]), [0.1, 0.2].map(x => t(rohrform([[x, 0.2, 0.05], [x + 0.03, 0.33, 0.05], [x + 0.1, 0.38, 0.05]], 0.016, 3, 3), 0x18b8c8)), [1, 2, 3].map(k => t(FUNKEL, 0xfff3b0, [-0.26 - k * 0.17, SIN(k * 2) * 0.05, 0], [0, 0, k], [0.15 - k * 0.03, 0.15 - k * 0.03, 1])));
  for (const q of [-1, 1]) c.dreht(d => d.licht(schichten(HERZ2, [0xffffff, 0xffc4e6], [0, 0.26], [1, 0.68])), [-0.04, 0.16, 0.02 - q * 0.03], (o, T) => { o.rotation.z = 0.35 - q * 0.42 + SIN(takt(T) * 26 + i) * 0.16; });
}, [0, 0, 0], (o, T) => { const [x, y, w, rechts] = bahn(takt(T), i); o.position.set(x, y, w); o.scale.set(g * (rechts < 0 ? -1 : 1), g, g); });
// Wolke mit schlafendem Gesicht, g: Größe. Ringsum Ballen, damit sie breit und weich wirkt
const schlafwolke = (g, f, f2, an) => { const glut = an && [0, 0.45 * g, 0.62 * g]; return [nebel(0.5 * g, f, [0, 0.36 * g, 0.1], { n: 10, m: 7, glut }), [[-0.46, 0.3, 0.34, 0], [0.46, 0.28, 0.33, 0.02], [-0.26, 0.68, 0.27, -0.06], [0.22, 0.74, 0.3, -0.08], [-0.72, 0.14, 0.2, 0.08], [0.7, 0.13, 0.19, 0.08]].map(([x, y, r, w], i) => nebel(r * g, i % 2 ? f2 : tint(f, f2, 0.5), [x * g, y * g, w], { glut }))]; };
const schlafgesicht = g => [[-1, 1].map(q => t(torus(0.08 * g, 0.024 * g, 7, 3, PI), AUGE, [q * 0.18 * g, 0.42 * g, 0.1 + 0.475 * g], [-0.1, q * 0.3, PI])), t(halbrund(0.065 * g, 0, 7), 0xa02a5a, [0, 0.32 * g, 0.1 + 0.505 * g]), [-1, 1].map(q => t(scheibe(0.065 * g, 7), 0xff4f92, [q * 0.31 * g, 0.31 * g, 0.1 + 0.43 * g], [0, q * 0.6, 0])), [[-0.52, 0.5, 0.32], [0.55, 0.42, 0.33], [0.08, 0.84, 0.28], [-0.3, 0.86, 0.2], [0.36, 0.1, 0.46]].map(([x, y, w], i) => t(FUNKEL, 0xffffff, [x * g, y * g, w * g + 0.1], [0, 0, i], [0.075, 0.075, 1]))];
// Wie weit die große Blüte offen ist: weich in den ersten Sekunden, dann atmet sie
const offenheit = T => { const q = takt(T); return 0.2 + 0.35 * weich(0, 2, q) + 0.45 * weich(2.2, 4.6, q) + 0.05 * weich(4.6, 6, q) * (SIN(q * 1.3) - 1); };
export const Nebelgarten = (b, s) => {
  const an = s >= 7, st = an ? 'licht' : 'matt';
  // Schwebende Schale: das Beet
  b.matt(t(Dreh([[0, -1.02], [0.32, -0.98], [0.9, -0.66], [1.22, -0.24], [1.32, 0]], 16), m => m.y < -0.7 ? 0x1f1c66 : SCHALE), t(Rohr(1.28, 1.28, 0.04, 16), 0x7a4fc0, [0, -0.03, 0])); b.glanz(t(torus(1.32, 0.065, 20, 3), 0xffc21f, [0, 0, 0], LIEGT), t(ball(0.12, 7, 5), 0xffc21f, [0, -1.08, 0]));
  b.licht([-0.62, 0, 0.62].map((a, i) => t(sternform(i === 1 ? 0.25 : 0.18, 0.5), an ? 0xfff6b8 : 0xffd23f, [SIN(a) * 1.1, i === 1 ? -0.5 : -0.4, COS(a) * (i === 1 ? 1.08 : 1.12)], [0.5, a, 0])));
  // 1 Rosa Nebel, 2 blauer Nebel. Schläft und lächelt
  const wolke = (x, w, g, f, f2) => weht(b, c => { c[st](schlafwolke(g, f, f2, an)); c.licht(schlafgesicht(g)); }, [x, 0, w], 0.06);
  if (s < 2) wolke(0, 0.1, 1.35, NR, 0xffb0dc); else { wolke(-0.68, 0.22, 0.86, NR, 0xffb0dc); wolke(0.68, 0.14, 0.88, NB, 0xb0dcff); }
  // 3 Blumen aus Nebel
  const blume = (x, w, h, q, f, g) => weht(b, c => { c.matt(halm(h, q, 0.05), laub(h, q, 1.1)); c[st](bewege(nebelblume(g, f, an).flat(9), [q, h, 0.05])); }, [x, -0.02, w], 0.08);
  if (s >= 3) { blume(-0.6, -0.45, 1.5, -0.42, NV, 0.92); blume(0.6, -0.45, 1.5, 0.42, 0x6fc0ff, 0.92); if (s < 10) blume(0, -0.5, 1.9, 0.04, 0xff7ab8, 1.12); }
  // 4 Gärtner mit Gießkanne, vor ihm wächst etwas
  if (s >= 4) {
    b.dreht(c => { c.matt(bewege(wicht(KUEKEN, false), [0, 0, 0]), bewege(strohhut(0xffd98a, 0xff5fa8), [0, 1.14, 0.04], [0, 0, 0.08]), t(kasten(0.62, 0.42, 0.1), LAUB, [0, 0.38, 0.46]), t(Kegel(0.16, 0.5, 3), 0xffc21f, [0.56, 0.6, 0.05], [0, 0, 0.9]), [-1, 1].map(q => t(kasten(0.22, 0.1, 0.36), ORANGE, [q * 0.2, 0.02, 0.2])));
      c.dreht(d => { d.glanz(t(Rohr(0.26, 0.32, 0.5, 9), TUERKIS), t(torus(0.27, 0.04, 9, 3), 0xffc21f, [0, 0.25, 0], LIEGT), t(torus(0.22, 0.045, 8, 3, PI), 0xffc21f, [0.06, 0.24, 0]), stab([-0.26, -0.1, 0], [-0.72, 0.3, 0], 0.07, TUERKIS, 6, 0.05), t(Rohr(0.17, 0.07, 0.12, 8), 0xffc21f, [-0.77, 0.34, 0], [0, 0, 0.86])); d.matt(t(Kegel(0.16, 0.5, 3), 0xffc21f, [0.3, 0.2, 0.02], [0, 0, 1.35])); }, [-0.7, 0.76, 0.35], (o, T) => { o.rotation.z = 0.42 + 0.1 * SIN(takt(T) * 2.2); });
    }, [0.32, 0.02, 0.84], (o, T) => { o.rotation.set(0, -0.2, 0.03 * SIN(takt(T) * 2.2)); o.scale.setScalar(0.54); });
    for (let i = 0; i < 6; i++) b.dreht(c => c.licht(t(okta(0.42), i % 2 ? 0xe4faff : 0x6fd4ff, [0, 0, 0], [0, 0, 0], [0.7, 1.25, 0.5])), [0, 0, 0], (o, T) => { const u = umlauf(T, 1.15, i / 6); o.position.set(-0.5 - u * 0.12 + (i % 3 - 1) * 0.06, 0.52 - u * u * 0.48, 1.05); o.scale.setScalar(klein(0.13 * Math.min(1, u * 6, (1 - u) * 6))); });
    b.dreht(c => { c.matt(t(Rohr(0.03, 0.04, 0.2, 5), LAUB, [0, 0.1, 0]), [-1, 1].map(q => t(blattform(0.26, 0.24), q > 0 ? LAUB2 : 0x5fd096, [0, 0.16, 0.02], [0, q > 0 ? 0 : PI, q * 0.5]))); }, [-0.62, 0, 1.06], (o, T) => { o.scale.setScalar(1 + 0.16 * SIN(takt(T) * 2.2)); });
  }
  // 5 Schmetterling
  if (s >= 5) falter(b, [-0.78, 1.86, 0.5], 0.7, [0xa06cff, 0xff6fb8], (o, q) => { o.position.set((s < 10 ? -0.76 : -0.96) + 0.12 * SIN(q * 0.9), (s < 10 ? 1.84 : 2.0) + 0.08 * SIN(q * 1.9), 0.5); o.rotation.set(0, 0.12, -0.2 + 0.1 * SIN(q * 0.9)); });
  // 6 Sternblumen
  if (s >= 6) [[-0.95, 0.35, 0.88, -0.36, 0.3], [s < 10 ? 0.28 : 0.42, -0.5, 1.18, s < 10 ? 0.12 : 0.2, 0.32], [0.95, 0.4, 0.84, 0.36, 0.3]].forEach(([x, w, h, q, r], i) => weht(b, c => { c.matt(halm(h, q, 0.045), laub(h, q, 0.8)); c.dreht(d => d.licht(strahler(r, [GELB, 0xffe27a, GELB][i])), [q, h + r * 0.55, 0.06], (o, T) => { o.rotation.z = 0.18 * SIN(takt(T) * 1.9 + i * 2); }); }, [x, 0, w], 0.1, 1.9));
  // 7 Lichter steigen aus dem Nebel
  if (an) for (let i = 0; i < 6; i++) b.dreht(c => c.licht(t(okta(0.06), 0xfff6c0), t(FUNKEL, 0xffffff, [0, 0, 0.06], [0, 0, 0], [0.14, 0.14, 1])), [0, 0, 0], (o, T) => { const u = umlauf(T, 0.24, i / 6), x = -1.05 + i * 0.42; o.position.set(x + SIN(u * 7 + i) * 0.1, 0.5 + u * 1.7, 0.5 - (i % 3) * 0.3); o.scale.setScalar(klein(SIN(u * PI) ** 0.6 * 1.3)); });
  // 8 Bienen aus Licht
  if (s >= 8) [[-1.4, 1.4, 0.3, 1.0, 0.95], [1.4, 1.95, 0.26, 0.95, 0.95], [0.1, -0.42, 0.62, 0.85, 1.6]].forEach(([x, y, r, g, w], i) => biene(b, g, i, q => { const a = q * (1.05 + i * 0.12) + i * 2.1; return [x + COS(a) * r, y + SIN(a * 2) * 0.13, w + SIN(a) * 0.12, -SIN(a)]; }));
  // 9 Der Garten wächst über den Rand
  if (s >= 9) [[-1.05, 0.72, NR], [-0.42, 0.42, 0xffe27a], [0.4, 0.5, NV], [1.05, 0.78, 0xffffff]].forEach(([a, l, f], i) => b.dreht(c => { c.matt(t(rohrform([[0, 0.04, 0], [0.04, -l * 0.4, 0.07], [-0.03, -l, 0.02]], 0.035, 5, 3), LAUB), [0.35, 0.7].map((u, k) => t(blattform(0.24, 0.24), k ? LAUB : LAUB2, [0, -l * u, 0.07], [0, k ? PI : 0, -0.5]))); c.licht([0.18, 0.62, 1].map((u, k) => bewege([t(sternform(0.15 + k * 0.02, 0.62), f, [0, 0, 0], [0, 0, k]), t(scheibe(0.06, 6), 0xffc928, [0, 0, 0.012])], [(k % 2 ? 0.07 : -0.03), -l * u, 0.1]))); }, [SIN(a) * 1.38, 0, COS(a) * 1.38], (o, T) => { o.rotation.set(0, a * 0.7, 0.09 * SIN(takt(T) * 1.7 + i * 1.3)); }));
  // 10 Ein kleiner Planet wohnt in der Blüte
  if (s >= 10) weht(b, c => {
    c.matt(halm(1.42, 0.02, 0.06), laub(1.42, 0.02, 1.2)); const P = [[0, 0], [0.24, 0.24], [0.29, 0.55], [0.16, 0.86], [0, 1.03], [-0.16, 0.86], [-0.29, 0.55], [-0.24, 0.24]], F = [0xffe2f4, 0xff9ad6, 0xe858b8, 0xa04ae0];
    [-1.35, -0.7, 0, 0.7, 1.35].forEach((a, i) => c.dreht(d => d.licht(schichten(P, F, [0, 0.16], [1, 0.8, 0.56, 0.3])), [0, 1.4, -0.12 - (i % 2) * 0.03], (o, T) => { o.rotation.z = -a * (0.55 + 0.45 * offenheit(T)); })); [-0.95, 0.95, 0].forEach((a, i) => c.dreht(d => d.licht(bewege(schichten(P, [0xffffff, 0xffb8e4, 0xf070c4, 0xb45ae8], [0, 0.16], [1, 0.8, 0.56, 0.3]), [0, 0, 0], [0, 0, 0], 0.5)), [0, 1.36, 0.36 + i * 0.03], (o, T) => { o.rotation.z = -a * (0.6 + 0.4 * offenheit(T)); }));
    c.dreht(d => { d.matt(t(Kugel(0.36, 1), m => SIN(m.x * 9 + 1) + SIN(m.y * 11) + SIN(m.z * 8) > 0.35 ? 0x5fc46a : 0x3f8cff)); d.licht([-1, 1].map(q => t(scheibe(0.045, 7), AUGE, [q * 0.11, 0.09, 0.355], [-0.25, q * 0.3, 0])), t(halbrund(0.055, 0, 7), 0x8a2030, [0, 0.0, 0.365])); }, [0, 1.9, 0.02], (o, T) => { o.position.y = 1.9 + 0.03 * SIN(takt(T) * 1.8); o.rotation.z = 0.12 * SIN(takt(T) * 1.3); });
  }, [0, -0.02, -0.5], 0.05);
};
// Ein Blütenblatt, das sich um den Planeten wölbt und leuchtet. weg: Punkte [Abstand von der Mitte, Höhe] von unten nach oben, breit: halbe Breite, f: Farben von unten nach oben
const huelle = (weg, breit, f) => {
  const n = weg.length - 1, B = u => u < 0.55 ? misch(0.28, 1, SIN(u / 0.55 * PI / 2)) : Math.max(0, COS((u - 0.55) / 0.45 * PI / 2)) ** 0.75, [r0, y0] = weg[0], ecke = (i, v) => { const w = B(i / n) * breit; return [v * w, weg[i][1] - y0, weg[i][0] - r0 - v * v * w * 0.36]; }, l = [], k = [];
  for (let i = 0; i < n; i++) for (let j = -2; j < 2; j++) { const E = [[i, j / 2], [i, j / 2 + 0.5], [i + 1, j / 2 + 0.5], [i + 1, j / 2]], v = (...q) => { l.push(q.map(m => ecke(...E[m]))); k.push(...q.map(m => [E[m][0] / n, E[m][1], j])); }; v(0, 1, 2); if (i < n - 1) v(0, 2, 3); }
  let z = -1; return verlauf(t(Dreiecke(l), f[0]), () => { const [u, v, j] = k[++z], x = klemm(u) * (f.length - 1.001), i = Math.floor(x), c = tint(f[i], f[i + 1], x - i); return tint(tint(c, 0xffffff, 0.2 * Math.abs(v)), 0x4a1aa8, (j < 0 ? 0.03 : 0.16) + 0.16 * (1 - Math.abs(v)) * (1 - u)); });
};
Nebelgarten.ganz = { ab: 9, stelle: 'unten', bau: (b, s) => {
  // 9 Ein Garten quer durchs ganze Bild, links und rechts steigt er an und kommt nach vorn. Bei 10 steht in der Mitte die Seerose, die Blumen dahinter fehlen
  const nah = s < 10 ? 1 : 0, vor = x => nah * 0.072 * x * x, hang = x => -4.85 + (0.043 + nah * 0.03) * x * x, weit = 1 + nah * 0.03, FARBE = [NR, NV, NB, NM], bunt = x => { const u = klemm((x + 6.3) / 12.6) * 2.999, i = Math.floor(u); return tint(FARBE[i], FARBE[i + 1], u - i); };
  for (let k = 0; k < 4; k++) b.dreht(c => { for (let i = k; i < 9; i += 4) { const x = -6 + i * 1.5; c.licht(nebel(1.02 + 0.14 * los(i), bunt(x), [x * 0.89 * weit, hang(x) + 0.35, vor(x) - 2.7], { n: 8, m: 5, glut: [x * 0.89 * weit, hang(x) + 1.1, 1.1] })); } for (let i = k; i < 10; i += 4) { const x = -6.1 + i * 1.355; c.licht(nebel(0.68 + 0.12 * los(i + 5), tint(bunt(x), 0xffffff, 0.18), [x * 0.91 * weit, hang(x) + 0.05, vor(x) - 1.7], { n: 7, m: 4, glut: [x * 0.91 * weit, hang(x) + 0.55, 0.62] })); } }, [0, 0, 0], (o, T) => { o.position.set(0.07 * SIN(takt(T) * 1.1 + k * 1.6), 0.06 * SIN(takt(T) * 1.7 + k * 1.6), 0); });
  [[-5.3, -1.35, 1.85, NV], [-4.55, -2.75, 1.5, 0xff7ab8], [-3.2, nah ? -2.7 : -3.65, 1.2 + nah * 0.35, 0x6fc0ff], [-1.55, -4.0, 1.05, 0xff7ab8], [1.6, -4.0, 1.05, NV], [3.25, nah ? -2.6 : -3.6, 1.2 + nah * 0.35, 0xff7ab8], [4.65, -2.65, 1.5, 0x6fc0ff], [5.25, -1.2, 1.85, 0xff7ab8]].forEach(([x, y, g, f], i) => { if (s > 9 && Math.abs(x) < 3) return; const u = hang(x) + 0.2; y += nah * 0.042 * x * x; weht(b, c => { c.matt(halm(y - u, 0.1, 0.05 * g ** 0.5, LAUB), laub(y - u, 0.1, 1.2 * g)); c.licht(bewege(nebelblume(g, f, true).flat(9), [0.1, y - u, 0.1])); }, [x * weit, u, vor(x * 1.1) - 2.05 - (i % 2) * 0.25], 0.07, 1.6, 0.5); });
  [[-3.95, -2.0, 0.5], [-2.35, -3.75, 0.36], [0.05, -4.25, 0.4], [2.45, -3.7, 0.36], [3.95, -1.9, 0.5]].forEach(([x, y, r], i) => { if (s > 9 && Math.abs(x) < 3) return; const u = hang(x) + 0.2; y += nah * 0.042 * x * x; weht(b, c => { c.matt(halm(y - u, -0.08, 0.06), laub(y - u, -0.08, 1.3)); c.dreht(d => d.licht(strahler(r, i % 2 ? 0xffe27a : GELB)), [-0.08, y - u + r * 0.5, 0.1], (o, T) => { o.rotation.z = 0.16 * SIN(takt(T) * 1.8 + i); }); }, [x * weit, u, vor(x * 1.1) - 1.75], 0.08, 1.6, 0.5); });
  const hoch = s < 10 ? 1.85 : 2.7, tief = nah - 2; falter(b, [-5.0, hoch, tief], s < 10 ? 1.3 : 1.15, [0xa06cff, 0xff6fb8], (o, q) => { o.position.set(-4.95 + 0.25 * SIN(q * 0.7), hoch + 0.25 * SIN(q * 1.6), tief); o.rotation.set(0, 0.2, -0.25 + 0.12 * SIN(q * 0.7)); });
  biene(b, 1.65, 1, q => { const a = q * 0.9; return [4.75 + COS(a) * 0.4, hoch + 0.1 + SIN(a * 2) * 0.22, tief, -SIN(a)]; });
  // 10 Seerose um den Planeten: hinten hoch, vorne kurz. Jedes Blatt hängt unten an seinem Fuß und wächst beim Öffnen
  if (s < 10) return;
  const ROSE = [0x8a2fd8, 0xe03aa8, 0xff66bc, 0xff8fd0, 0xffd9f0], TIEF = [0x5a28c8, 0x7a38dc, 0x9a55f0, 0xb87cff, 0xe6ccff], HOCH = [[0.6, -3.2], [2.3, -2.75], [3.65, -1.3], [4.6, 0.6], [5.3, 2.6], [5.7, 4.5]], WEIT = [[0.6, -3.2], [2.5, -2.75], [4.0, -1.3], [5.0, 0.6], [5.8, 2.6], [6.3, 4.6]], SEIT = [[0.6, -3.2], [2.2, -2.8], [3.5, -1.7], [4.5, -0.2], [5.3, 1.5]], VORN = [[0.6, -3.2], [1.9, -2.95], [3.1, -2.15], [4.1, -0.95]], TIEFER = [[0.6, -3.25], [2.0, -3.1], [3.3, -2.6], [4.5, -1.6]];
  [[180, HOCH, 1.75, ROSE], [143, HOCH, 1.7, ROSE], [-143, HOCH, 1.7, ROSE], [161, WEIT, 1.7, TIEF], [-161, WEIT, 1.7, TIEF], [124, WEIT.slice(0, 5), 1.6, TIEF], [-124, WEIT.slice(0, 5), 1.6, TIEF], [106, SEIT, 1.5, ROSE], [-106, SEIT, 1.5, ROSE], [72, VORN, 1.2, ROSE], [-72, VORN, 1.2, ROSE], [36, VORN, 1.15, ROSE], [-36, VORN, 1.15, ROSE], [0, VORN, 1.15, ROSE], [18, TIEFER, 1.05, TIEF], [-18, TIEFER, 1.05, TIEF], [54, TIEFER, 1.05, TIEF], [-54, TIEFER, 1.05, TIEF]].forEach(([w, weg, breit, f], i) => b.dreht(c => c.licht(huelle(weg, breit, f)), [0, 0, 0], (o, T) => { const a = w * PI / 180, u = offenheit(T); o.position.set(SIN(a) * 0.6, -3.2, COS(a) * 0.6); o.rotation.set(-0.24 * (1 - u) + 0.012 * SIN(takt(T) * 1.3 + i), a, 0, 'YXZ'); o.scale.setScalar(0.7 + 0.3 * u); }));
  b.matt(t(Dreh([[0, -3.9], [0.5, -3.75], [0.95, -3.3], [1.3, -3.0]], 10), LAUB), t(rohrform([[0, -3.8, 0], [0.15, -4.5, -0.6], [-0.05, -5.4, -1.3]], 0.17, 6, 6), 0x2a9a70)); funkelt((f, l) => b.dreht(f, [0, 0, 0], l), [[-3.4, 3.4, -2.4, 0.5], [3.3, 3.7, -2.4, 0.45], [0.4, 4.6, -3.2, 0.5], [-4.5, -0.6, 1, 0.4], [4.4, -0.4, 1, 0.4]], 0xfff6c0, 0.4);
}, regung: (o, T, k, s) => { const q = takt(T); o.position.y = s < 10 ? 0 : 0.07 * k * SIN(q * 1.3); o.rotation.z = s < 10 ? 0 : 0.03 * k * SIN(q * 0.9); } };

// ---------- Sternenfabrik ----------
const KUPFER = 0xf0803a, KUPFER2 = 0xb8502a, GOLD = 0xffc21f, PAPPE = 0xdca262, PAPPE2 = 0xf2c88c, HOLZ = 0xc07a3c, KRAN = 0xff5f9e, KRAN2 = 0xc93a78, ROTSTERN = 0xff4a5f, BLAUSTERN = 0x4a94ff;
// Schleife, schaut nach +z, rund 1,2 breit
const schleife = (g, f = 0xf0304a) => bewege([[1, -1].flatMap(q => [t(feld([[0, 0], [q * 0.36, 0.34], [q * 0.62, 0.24], [q * 0.62, -0.24], [q * 0.36, -0.34]]), f), t(feld([[q * 0.12, 0], [q * 0.38, 0.17], [q * 0.5, 0], [q * 0.38, -0.17]]), tint(f, 0x5a0020, 0.45), [0, 0, 0.012]), t(feld([[0, 0], [q * 0.26, -0.06], [q * 0.66, -0.5], [q * 0.4, -0.56]]), tint(f, 0x5a0020, 0.2), [0, 0, -0.012])]), t(okta(0.16), tint(f, 0xffffff, 0.2), [0, 0, 0.02], [0, 0, 0], [1, 1, 0.6])].flat(9), [0, 0, 0], [0, 0, 0], g);
// Stern mit Gesicht, wenn gewünscht mit Schleife auf dem Kopf
const sternkind = (r, f = GELB, band = false) => [strahler(r, f), band ? bewege(schleife(r * 0.92, f === GELB ? 0xf0304a : f === ROTSTERN ? 0xfff6e0 : 0xffd21f), [r * 0.04, r * 0.74, r * 0.24], [0, 0, -0.14]) : []].flat(9);
// Offener Karton, der Stern darin leuchtet
const karton = (b, ort, dreh, w, h, d, f, band) => { b.matt(bewege([[1, -1].map(q => t(kasten(w, h, 0.04), PAPPE, [0, h / 2, q * d / 2])), [1, -1].map(q => t(kasten(0.04, h, d), tint(PAPPE, 0x8a5020, 0.25), [q * w / 2, h / 2, 0])), t(kasten(w * 0.94, 0.03, d * 0.94), 0x8a5a30, [0, h * 0.55, 0]), [1, -1].map(q => t(kasten(0.24, 0.03, d), PAPPE2, [q * (w / 2 + 0.09), h + 0.05, 0], [0, 0, q * 0.5])), t(kasten(w, 0.03, 0.2), PAPPE2, [0, h - 0.05, d / 2 + 0.08], [0.9, 0, 0]), band ? t(kasten(0.1, h, 0.02), 0xf0304a, [0, h / 2, d / 2 + 0.03]) : t(sternform(h * 0.24, 0.5), 0xa8692e, [0, h * 0.4, d / 2 + 0.03])].flat(9), ort, dreh)); b.licht(bewege(bewege(sternkind(0.4, f, band), [0, h + 0.17, 0.02]), ort, dreh)); };
export const Sternenfabrik = (B, s) => versetzt(B, [0, 0, 0], [0, 0, 0], 0.92, b => {
  // Boden: nachtblaue Platte mit Goldrand und Lampen
  b.matt(t(Rohr(1.42, 1.2, 0.2, 14), 0x34308a, [0, -0.1, 0]), t(Rohr(1.2, 0.35, 0.42, 14), 0x231f66, [0, -0.41, 0]), t(Rohr(1.3, 1.3, 0.02, 14), 0x4a44b0, [0, 0.005, 0])); b.glanz(t(torus(1.42, 0.055, 14, 3), GOLD, [0, -0.02, 0], LIEGT), t(Kegel(0.2, 0.3, 7), GOLD, [0, -0.76, 0], [PI, 0, 0])); b.licht([-0.8, -0.27, 0.27, 0.8].map((a, i) => t(ball(0.075, 6, 4), i % 2 ? 0x8ff0ff : 0xffe690, [SIN(a) * 1.33, -0.14, COS(a) * 1.33])));
  // 1 Topf voll Glitzerbrei auf dem Ofen, der Löffel rührt, es blubbert und läuft über
  const allein = s < 3, tx = allein ? (s < 2 ? 0 : -0.35) : -0.14, tz = allein ? 0 : -0.45, tg = allein ? 1.12 : 0.98, oben = [tx, 1.12 * tg, tz], breifarbe = s < 5 ? [0xffe45a, 0xffc21f, 0xfff6c0] : [0xffe45a, 0xff6f86, 0x7ab8ff];
  versetzt(b, [tx, 0, tz], [0, 0, 0], tg, c => {
    c.matt(t(Kiste(1.12, 0.46, 0.86, 0.1), 0x7a52d8, [0, 0.23, 0]), t(kasten(1.2, 0.07, 0.94), 0x5636a8, [0, 0.48, 0])); c.licht(t(scheibe(0.2, 12), 0xff8a2a, [0, 0.22, 0.44]), t(scheibe(0.12, 10), 0xffe45a, [0, 0.2, 0.45])); c.glanz(t(torus(0.22, 0.04, 12, 3), GOLD, [0, 0.22, 0.44]));
    c.glanz(t(Dreh([[0.3, 0.5], [0.56, 0.56], [0.67, 0.76], [0.62, 1.02], [0.7, 1.12]], 14), m => m.y < 0.66 ? KUPFER2 : KUPFER), t(torus(0.69, 0.055, 16, 3), GOLD, [0, 1.12, 0], LIEGT), [-1, 1].map(q => t(torus(0.15, 0.04, 8, 3), GOLD, [q * 0.76, 0.88, 0], [0, PI / 2, 0])));
    c.licht(t(new THREE.RingGeometry(0, 0.64, 14, 3), m => { const r = Math.hypot(m.x, m.z), a = Math.atan2(m.z, m.x) + r * 6; return breifarbe[Math.floor((a / VOLL + 2) * 6) % 3]; }, [0, 1.09, 0], [-PI / 2, 0, 0]));
    c.licht([[-0.62, 0.34, 0], [-0.25, 0.52, 1], [0.12, 0.26, 2], [0.5, 0.42, 0]].map(([a, l, k]) => [t(ball(0.095, 6, 4), breifarbe[k], [SIN(a) * 0.71, 1.12 - l, COS(a) * 0.71], [0, a, 0], [1, 1.25, 0.6]), t(kasten(0.15, l, 0.06), breifarbe[k], [SIN(a) * 0.71, 1.15 - l / 2, COS(a) * 0.71], [0, a, 0])]));
    for (let i = 0; i < 4; i++) c.dreht(d => d.licht(t(ball(0.16, 7, 4), [0xfff6c0, 0xffd84a, 0xffb0d8, 0xffffff][i])), [0, 0, 0], (o, T) => { const u = runde(T, 1.9, i / 4 + 0.1); o.position.set(COS(i * 1.7) * 0.36, 1.08 + 0.07 * u, SIN(i * 1.7) * 0.34); o.scale.setScalar(klein(SIN(u * PI) * 1.15)); });
    c.dreht(d => { d.matt(stab([0, -0.3, 0], [0.42, 0.72, 0], 0.055, HOLZ, 6), t(ball(0.1, 7, 5), 0xf0304a, [0.44, 0.78, 0])); }, [0, 1.1, 0], (o, T) => { const q = takt(T) * 1.6; o.position.set(COS(q) * 0.22, 1.1, SIN(q) * 0.16 - (s < 8 ? 0 : 0.42)); o.rotation.y = -0.5 * SIN(q); });
  });
  // Glitzer steigt aus dem Topf
  for (let i = 0; i < 6; i++) b.dreht(c => c.licht(t(FUNKEL, [0xffffff, 0xffe45a, 0xffb0d8][i % 3]), t(FUNKEL, 0xffffff, [0, 0, 0.01], [0, 0, PI / 4], [0.5, 0.5, 1])), [0, 0, 0], (o, T) => { const u = umlauf(T, 0.42, i / 6), a = i * 2.4; o.position.set(oben[0] + COS(a) * (0.2 + 0.4 * u), oben[1] + 0.05 + u * 0.95, oben[2] + SIN(a) * 0.3 + 0.1); o.rotation.z = u * 3; o.scale.setScalar(klein(0.2 * SIN(u * PI) ** 0.7)); });
  // 2 Alle vier Sekunden ploppt ein Stern heraus und fliegt an den Himmel, ab 5 auch rote und blaue
  if (s >= 2) { const F = s < 5 ? [GELB] : [GELB, ROTSTERN, BLAUSTERN]; F.forEach((f, i) => b.dreht(c => c.licht(sternkind(0.4, f, s >= 4)), [0, 0, 0], (o, T) => { const u = runde(T, 4.2 * F.length, 0.24 / F.length - i / F.length) * F.length, h = sacht(klemm(u / 0.2)), w = klemm((u - 0.52) / 0.48) ** 2; o.position.set(oben[0] - 0.2 * h - 1.3 * w, oben[1] + 0.52 * h + 0.05 * SIN(u * 30) * (1 - w) + 2.4 * w, oben[2] + 0.45 * h + 0.3 * w); o.rotation.z = 1.2 * (1 - h) + 0.12 * SIN(u * 22) + 1.4 * w; o.scale.setScalar(klein(u < 1 ? plopp(u / 0.16) * (1 - w) : 0)); })); }
  if (s >= 2 && s < 5) { const x = s < 3 ? 0.78 : -0.8, w = s < 3 ? 0.45 : 0.62; b.matt(t(Rohr(0.36, 0.42, 0.2, 12), 0xf0304a, [x, 0.1, w])); b.glanz(t(torus(0.37, 0.035, 14, 3), GOLD, [x, 0.2, w], LIEGT)); b.dreht(c => c.licht(sternkind(0.44, GELB, s >= 4)), [x, 0.6, w], (o, T) => { o.position.y = 0.58 + 0.08 * huepf(T, 3.2); o.rotation.z = 0.14 * SIN(takt(T) * 3.2); }); }
  // 3 Sterne in Kartons, 4 mit Schleifen, 5 rot und blau
  if (s >= 3) { if (s < 7) karton(b, [0.72, 0, 0.62], [0, -0.18, 0], 0.66, 0.34, 0.5, s < 5 ? 0xffe27a : BLAUSTERN, s >= 4); karton(b, [0.98, 0.5, -0.28], [0, -0.3, 0], 0.62, 0.36, 0.5, s < 5 ? GELB : ROTSTERN, s >= 4); b.matt(t(kasten(0.64, 0.5, 0.54), tint(PAPPE, 0x8a5020, 0.12), [0.98, 0.25, -0.3], [0, -0.3, 0]), t(sternform(0.14, 0.5), 0xa8692e, [0.9, 0.26, 0.0], [0, -0.3, 0])); }
  // 5 Farbeimer: Sterne baden in Rot und Blau. Der blaue vorn taucht auf und schüttelt sich, dass es spritzt. Ab 6 stehen die Eimer hinter dem Wagen
  const eimer = (x, w, g, k = 1) => versetzt(b, [x, 0, w], [0, 0, 0], k, c => { c.glanz(t(Rohr(0.27, 0.22, 0.4, 10), 0xe6ecff, [0, 0.2, 0]), t(Rohr(0.28, 0.265, 0.12, 10), g, [0, 0.36, 0])); c.licht(t(scheibe(0.24, 10), tint(g, 0xffffff, 0.25), [0, 0.425, 0], [-PI / 2, 0, 0])); if (k > 1) c.licht([[-0.7, 0.2], [-0.1, 0.32], [0.5, 0.24]].map(([a, l]) => t(kasten(0.1, l, 0.04), g, [SIN(a) * 0.265, 0.36 - l / 2, COS(a) * 0.265], [0, a, 0]))); });
  if (s === 5) {
    const X = -0.5, W = 0.72, dran = T => runde(T, 2.9, 0.7), hoch = u => u < 0.2 ? 0 : u < 0.35 ? sacht((u - 0.2) / 0.15) : u < 0.9 ? 1 : 1 - sacht((u - 0.9) / 0.1), wild = u => u > 0.37 && u < 0.67 ? SIN((u - 0.37) / 0.3 * PI) : 0;
    eimer(X, W, 0x2f7bff, 1.35); eimer(-1.12, 0.06, 0xe8344e, 1.2);
    b.dreht(c => c.licht(sternkind(0.4, ROTSTERN, true)), [-1.13, 1.06, 0.06], (o, T) => { o.position.y = 1.06 + 0.12 * SIN(takt(T) * 2.4); o.rotation.z = 0.12 * SIN(takt(T) * 1.7); });
    b.dreht(c => c.licht(sternkind(0.42, BLAUSTERN, true)), [X, 0.98, W], (o, T) => { const u = dran(T); o.position.y = 0.6 + 0.38 * hoch(u) + 0.03 * SIN(takt(T) * 3.4); o.rotation.z = 0.08 * SIN(takt(T) * 1.9) + 0.4 * wild(u) * SIN(takt(T) * 34); });
    for (let i = 0; i < 8; i++) b.dreht(c => c.licht(t(okta(0.06), i % 2 ? 0x8fc4ff : 0x2f7bff, [0, 0, 0], [0, 0, 0], [0.8, 1.3, 0.8])), [X, 0.98, W], (o, T) => { const u = klemm((dran(T) - 0.4 - (i % 4) * 0.03) / 0.18), a = 0.2 + i * 0.4; o.position.set(X + COS(a) * (0.3 + 0.65 * u), 1.0 + SIN(a) * (0.3 + 0.5 * u) - 0.55 * u * u, W + 0.15); o.rotation.z = a - PI / 2; o.scale.setScalar(klein(u > 0 && u < 1 ? 1.2 - u : 0)); });
  }
  if (s >= 6) [[-1.05, -0.5, ROTSTERN, 0xe8344e], [-0.98, 0.1, BLAUSTERN, 0x2f7bff]].forEach(([x, w, f, g], i) => { if (s >= 9 && !i) return; eimer(x, w, g); b.dreht(c => c.licht(sternkind(0.3, f)), [x, 0.72, w], (o, T) => { o.position.y = (i ? 0.72 : 1.0) + 0.13 * SIN(takt(T) * 2.4 + i * 2); o.rotation.z = 0.12 * SIN(takt(T) * 1.7 + i); }); });
  // 6 Lieferwagen, voll beladen
  if (s >= 6) b.dreht(c => {
    c.matt(t(Kiste(1.3, 0.16, 0.56, 0.05), 0x14948a, [0, 0.2, 0]), t(Kiste(0.44, 0.5, 0.54, 0.09), TUERKIS, [-0.42, 0.5, 0]), t(kasten(0.36, 0.05, 0.5), WEISS, [-0.4, 0.77, 0]), [1, -1].map(q => t(kasten(0.8, 0.28, 0.05), TUERKIS, [0.22, 0.4, q * 0.26])), t(kasten(0.05, 0.28, 0.5), 0x14948a, [0.62, 0.4, 0]), t(sternform(0.12, 0.5), GELB, [0.2, 0.41, 0.292]), t(kasten(0.3, 0.24, 0.02), 0x2a3f8a, [-0.42, 0.56, 0.275]));
    c.licht(t(ball(0.06, 6, 4), 0xfff3a0, [-0.65, 0.34, 0.18]), bewege([t(scheibe(0.1, 9), KUEKEN), [-1, 1].map(q => t(scheibe(0.02, 5), AUGE, [q * 0.04, 0.03, 0.01])), t(feld([[-0.03, -0.01], [0.03, -0.01], [0, -0.05]]), ORANGE, [0, 0, 0.012])].flat(9), [-0.42, 0.54, 0.292]));
    c.licht([[-0.02, 0.66, 0.02, GELB, 0.2], [0.3, 0.72, 0.06, ROTSTERN, -0.15], [0.56, 0.62, 0.02, BLAUSTERN, -0.4], [0.14, 0.98, -0.17, BLAUSTERN, 0.3], [0.46, 1.0, -0.11, GELB, -0.15]].map(([x, y, w, f, a]) => bewege(strahler(0.27, f).flat(9), [x, y, w], [0, 0, a])));
    [-0.4, 0.38].forEach(x => c.dreht(d => { d.matt(t(Rohr(0.16, 0.16, 0.62, 10), AUGE, [0, 0, 0], LIEGT)); d.glanz(t(sternform(0.1, 0.5), GOLD, [0, 0, 0.32])); }, [x, 0.16, 0], (o, T) => { o.rotation.z = takt(T) * 2.4; }));
  }, [-0.72, 0.01, 0.74], (o, T) => { o.position.x = -0.72 + 0.05 * SIN(takt(T) * 1.6); o.position.y = 0.01 + 0.02 * SIN(takt(T) * 11); o.rotation.set(0, 0.22, 0.015 * SIN(takt(T) * 7)); });
  // 7 Schmied auf der Kiste: der Hammer trifft und bleibt auf dem Stern liegen, Funken fliegen
  if (s >= 7) {
    const schlag = T => { const u = runde(T, 1.1, 0.35); return u < 0.55 ? sacht(u / 0.55) : u < 0.68 ? 1 - ((u - 0.55) / 0.13) ** 2 : 0; }, X = 0.92, W = 0.72;
    b.matt(bewege([t(kasten(0.4, 0.12, 0.3), 0x3a3f6a, [0, 0.06, 0]), t(kasten(0.22, 0.16, 0.2), 0x4a5080, [0, 0.2, 0]), t(Kiste(0.52, 0.14, 0.28, 0.04), 0x7a84c0, [0, 0.35, 0]), t(Kegel(0.1, 0.24, 6), 0x7a84c0, [0.36, 0.36, 0], [0, 0, -PI / 2])], [X, 0, W]), t(kasten(0.4, 0.14, 0.34), HOLZ, [X - 0.56, 0.075, W + 0.07], [0, 0.35, 0]));
    b.dreht(c => c.licht(stern(0.22, 0xff9a2a, 0.09, 0.56), t(sternform(0.14, 0.56), 0xfff6c0, [0, 0, 0.055])), [X, 0.54, W], (o, T) => { const k = (1 - schlag(T)) ** 8; o.rotation.set(-0.5, 0, 0.2); o.scale.set(1 + 0.18 * k, 1 - 0.2 * k, 1); });
    b.dreht(c => { c.matt(wicht(KUEKEN, false), t(kasten(0.56, 0.5, 0.1), 0x8a5230, [0, 0.4, 0.46]), t(offen(0.4, 0.5, 0.17, 10), ROT, [0, 1.47, 0.04]), [-1, 1].map(q => t(scheibe(0.04, 5), 0xffffff, [q * 0.2 - 0.03, 1.29, 0.545])), t(Kegel(0.16, 0.5, 3), 0xffc21f, [-0.54, 0.62, 0.1], [0, 0, -0.9]), [-1, 1].map(q => t(kasten(0.22, 0.1, 0.36), ORANGE, [q * 0.2, 0.02, 0.2]))); c.dreht(d => { d.matt(t(Kegel(0.16, 0.5, 3), 0xffc21f, [0.16, 0.02, 0], [0, 0, 1.4]), stab([0.1, 0, 0.05], [0.74, 0.1, 0.05], 0.055, HOLZ, 6)); d.glanz(t(Kiste(0.28, 0.6, 0.3, 0.05), 0xcfd8f4, [0.78, 0.1, 0.05])); }, [0.42, 0.78, 0.26], (o, T) => { o.rotation.z = 0.4 + 0.95 * schlag(T); }); }, [X - 0.56, 0.15, W + 0.06], (o, T) => { o.rotation.set(0, 0.35, 0); o.scale.setScalar(0.56); o.scale.y = 0.56 * (0.95 + 0.06 * schlag(T)); });
    for (let i = 0; i < 6; i++) b.dreht(c => c.licht(t(FUNKEL, i % 2 ? 0xfff6c0 : 0xffa02a)), [0, 0, 0], (o, T) => { const u = runde(T, 1.1, 0.35 + 0.34) * 1.7, a = 0.35 + i * 0.5; o.position.set(X + COS(a) * u * 0.6, 0.6 + SIN(a) * u * 0.6 - u * u * 0.25, W + 0.16); o.rotation.z = u * 4; o.scale.setScalar(klein(u < 1 ? 0.15 * (1 - u) : 0)); });
  }
  // 8 Der Kran hängt Sterne auf, einer nach dem anderen baumelt am Balken
  if (s >= 8) {
    const Y = 2.3, Z = -0.72, haengt = (x, l, r, f, i) => b.dreht(c => { c.matt(stab([0, 0, 0], [0, -l, 0], 0.02, WEISS, 4)); c.licht(bewege(sternkind(r, f), [0, -l - r * 0.75, 0])); }, [x, Y, Z + 0.1], (o, T) => { o.rotation.z = 0.14 * SIN(takt(T) * 1.9 + i * 1.3); });
    b.matt(t(kasten(0.14, 2.3, 0.14), KRAN, [1.22, 1.15, Z]), t(kasten(1.86, 0.13, 0.13), KRAN, [0.4, Y, Z]), t(kasten(0.24, 0.28, 0.28), 0x5636a8, [1.34, Y - 0.02, Z]), stab([1.22, 1.75, Z + 0.02], [0.74, 2.27, Z + 0.02], 0.045, KRAN2, 4), [0.3, 0.72, 1.14, 1.56].map(y => t(kasten(0.18, 0.05, 0.18), KRAN2, [1.22, y, Z])));
    haengt(0.98, 0.1, 0.2, BLAUSTERN, 0); if (s < 10) { haengt(-0.42, 0.12, 0.2, ROTSTERN, 1);
      b.dreht(c => { c.dreht(d => d.matt(t(kasten(0.022, 1, 0.022), WEISS, [0, -0.5, 0])), [0, 0, 0], (o, T) => { o.scale.y = 0.24 + 0.16 * SIN(takt(T) * 1.5); }); c.dreht(d => { d.glanz(t(torus(0.07, 0.024, 8, 3, 4.4), GOLD, [0, -0.04, 0], [0, 0, 2.2])); d.licht(bewege(sternkind(0.31, GELB, true), [0, -0.36, 0])); }, [0, 0, 0], (o, T) => { o.position.y = -0.24 - 0.16 * SIN(takt(T) * 1.5); }); }, [0.44, Y - 0.04, Z + 0.14], (o, T) => { o.position.x = 0.44 + 0.18 * SIN(takt(T) * 0.75); o.rotation.z = 0.12 * SIN(takt(T) * 2.1); }); }
  }
  // 9 Regal voller Sterne bis hinauf zum Mond
  if (s >= 9) {
    b.matt([-1.36, -0.68].map(x => t(kasten(0.07, 2.02, 0.3), 0xdfe6ff, [x, 1.01, -0.68])), reihe(5, i => t(kasten(0.74, 0.05, 0.32), 0xaebcf0, [-1.02, 0.14 + i * 0.44, -0.68]))); b.licht(reihe(8, i => { const x = -1.19 + (i % 2) * 0.34, y = 0.34 + Math.floor(i / 2) * 0.44, f = [GELB, ROTSTERN, BLAUSTERN][(i + Math.floor(i / 2)) % 3]; return [t(sternform(0.18, 0.54), tint(f, 0x3a1a60, 0.45), [x, y, -0.56]), t(sternform(0.155, 0.54), f, [x, y, -0.55]), t(sternform(0.08, 0.54), tint(f, 0xffffff, 0.6), [x, y, -0.54])]; }));
    b.dreht(c => { c.licht(t(ball(0.38, 12, 8), m => m.x - m.y < 0.05 ? 0xfffbe0 : m.x - m.y < 0.34 ? 0xf6ecc0 : 0xe2d6a4), [[-0.11, 0.1, 0.08], [0.14, 0.04, 0.062], [0.02, -0.15, 0.07], [-0.19, -0.1, 0.043], [0.1, 0.22, 0.047]].map(([x, y, r]) => t(scheibe(r, 8), 0xcfc08a, [x, y, Math.sqrt(0.38 ** 2 - x * x - y * y) + 0.012], [-y * 2, x * 2, 0]))); }, [-1.02, 2.36, -0.62], (o, T) => { o.position.y = 2.36 + 0.03 * SIN(takt(T) * 1.5); });
  }
  // 10 Am eigenen Kran hängt jetzt ein großer
  if (s >= 10) b.dreht(c => { c.matt(stab([0, 0, 0], [0, -0.14, 0], 0.026, WEISS, 4)); c.glanz(t(torus(0.08, 0.026, 8, 3, 4.4), GOLD, [0, -0.19, 0], [0, 0, 2.2])); c.licht(bewege(sternkind(0.66, GELB, true), [0, -0.78, 0.36])); }, [0.3, 2.26, -0.55], (o, T) => { o.rotation.z = 0.12 * SIN(takt(T) * 1.7); });
});
// 10 Hinter dem Planeten hängt der Riesenstern am Haken und lacht, im Führerhaus sitzt ein Küken mit Helm
Sternenfabrik.ganz = { ab: 10, stelle: 'hinten', bau: b => {
  const A = [9.5, 6.88], E = [3.8, 5.62], Z = -3.5, w = Math.atan2(A[1] - E[1], A[0] - E[0]), P = (u, k) => [misch(A[0], E[0], u) - SIN(w) * k, misch(A[1], E[1], u) + COS(w) * k, Z];
  b.matt(stab(P(0, 0.36), P(1, 0.2), 0.11, KRAN, 5), stab(P(0, -0.36), P(1, -0.2), 0.11, KRAN, 5), reihe(9, i => stab(P(i / 9, i % 2 ? 0.32 : -0.32), P((i + 1) / 9, i % 2 ? -0.28 : 0.28), 0.07, KRAN2, 4)), t(torus(0.32, 0.12, 12, 4), GOLD, [E[0], E[1], Z]));
  versetzt(b, [7.36, 5.36, -3], [0, -0.2, 0], 1, c => {
    c.matt(t(Kiste(1.5, 0.62, 1, 0.12), KRAN, [0, -0.5, 0]), t(Kiste(1.62, 0.2, 1.1, 0.08), KRAN2, [0, 0.78, 0]), [-1, 1].map(q => t(kasten(0.12, 0.98, 0.12), KRAN, [q * 0.68, 0.26, 0.42])), t(kasten(1.4, 1, 0.08), 0x34308a, [0, 0.26, -0.44]), t(sternform(0.2, 0.54), GELB, [0, -0.5, 0.52]));
    c.dreht(d => { d.matt(kopf(KUEKEN), t(new THREE.SphereGeometry(0.52, 10, 4, 0, VOLL, 0, PI / 2), WEISS, [0, 0.2, -0.04], [-0.12, 0, 0], [1, 0.8, 1]), t(Rohr(0.6, 0.6, 0.06, 10), 0xdfe6ff, [0, 0.27, 0.02], [-0.12, 0, 0]), [-1, 1].map(q => t(scheibe(0.04, 5), 0xffffff, [q * 0.2 - 0.03, 0.17, 0.51]))); }, [-0.1, 0.06, 0.1], (o, T) => { o.rotation.set(0.06 * SIN(takt(T) * 2.7), -0.45, 0.1 * SIN(takt(T) * 1.35)); });
  });
  b.dreht(c => {
    c.matt(stab([0, -0.1, 0], [0, -0.5, 0], 0.07, WEISS, 5)); c.glanz(t(torus(0.24, 0.08, 12, 4, 4.5), GOLD, [0, -0.7, 0], [0, 0, 2.2]));
    const M = -2.68; c.glanz(bewege(stern(2.05, 0xffb81f, 0.6, 0.57), [0, M, 0])); c.licht(bewege(stern(1.7, 0xffdc4a, 0.72, 0.57), [0, M, 0]));
    c.licht([-1, 1].flatMap(k => [t(scheibe(0.34, 14), 0xffffff, [k * 0.46, M + 0.3, 0.38], [0, 0, 0], [1, 1.2, 1]), t(scheibe(0.21, 12), AUGE, [k * 0.46 - 0.05, M + 0.26, 0.4], [0, 0, 0], [1, 1.25, 1]), t(scheibe(0.08, 8), 0xffffff, [k * 0.46 - 0.12, M + 0.38, 0.42]), t(scheibe(0.2, 10), 0xff9a6a, [k * 0.92, M - 0.12, 0.38])]), t(halbrund(0.46, 0, 14), 0x8a2030, [0, M - 0.08, 0.38]), t(halbrund(0.25, 0, 10), 0xff7a8a, [0, M - 0.28, 0.4]), t(kasten(0.62, 0.09, 0.01), 0xffffff, [0, M - 0.13, 0.4]));
    c.matt(bewege(schleife(1.3), [0.62, M + 1.28, 0.55], [0, 0, -0.4]));
  }, [E[0], E[1], Z], (o, T) => { o.rotation.z = 0.13 * SIN(takt(T) * 1.35); });
  funkelt((f, l) => b.dreht(f, [0, 0, 0], l), [[1.5, 4.7, -3, 0.45], [6.1, 3.9, -3, 0.5], [2.0, 2.3, -3, 0.35], [5.9, 1.3, -3, 0.4]], 0xffffff, 0.45);
} };

// ---------- Zeitmaschine ----------
const EICHE = 0xa85f2e, EICHE2 = 0x7d4020, EICHE3 = 0xc9803f, BLATT = 0xfff0cc, SILBER = 0xc9d2f0, MINT = 0x35cdbd, platte = (x, y) => new THREE.PlaneGeometry(x, y);
// Zifferblatt und Zeiger, schauen nach +z. Alle Zeiger laufen rückwärts
const ziffern = r => [t(scheibe(r, 16), BLATT), kreis(12, r * 0.79, (x, y, a, i) => [t(platte(r * (i % 3 ? 0.07 : 0.12), r * (i % 3 ? 0.15 : 0.24)), i % 3 ? 0x6a4a9a : 0xe8344e, [x, y, 0.01], [0, 0, a - PI / 2])])].flat(9);
const zeiger = (c, [x, y, w], l, v, f = AUGE, ab = 0) => c.dreht(d => d.licht(t(feld([[-l * 0.08, -l * 0.2], [l * 0.08, -l * 0.2], [l * 0.12, l * 0.62], [0, l], [-l * 0.12, l * 0.62]]), f)), [x, y, w], (o, T) => { o.rotation.z = ab + takt(T) * v; });
// Drei kleine Dinos, jeder anders: Grün steht auf zwei Beinen und winkt, Orange hat runde Platten auf dem Rücken, Türkis fliegt
const lacht = (r, x, y, w) => [t(halbrund(r, 0, 8), 0x7a1c34, [x, y, w]), t(halbrund(r * 0.55, 0, 6), 0xff8a9a, [x, y - r * 0.42, w + 0.008])];
const gruendino = c => {
  const F = 0x4fcb5c; c.matt(t(ball(0.36, 9, 5), m => m.z > 0.14 && Math.abs(m.x) < 0.24 ? 0xfff0a0 : F, [0, 0.42, 0], [0, 0, 0], [1, 1.08, 0.95]), t(ball(0.38, 9, 6), F, [0, 1.0, 0.04], [0, 0, 0], [1.05, 0.9, 0.95]), t(ball(0.26, 8, 4), 0x8fea7c, [0, 0.87, 0.31], [0, 0, 0], [1.15, 0.74, 0.85]), t(tuete(0.2, 0.66, 6), F, [0.4, 0.22, -0.24], [0, 0, -1.25]), [[1.38, 0.06, 0.11], [1.34, -0.16, 0.1], [1.18, -0.33, 0.09]].map(([y, w, r]) => t(tuete(r, r * 2, 5), 0xff8a2a, [0, y, w])));
  c.matt([-1, 1].flatMap(q => [t(ball(0.15, 6, 3), 0x34a84a, [q * 0.21, 0.1, 0.12], [0, 0, 0], [1, 0.72, 1.35]), t(scheibe(0.028, 4), 0x2a7a3c, [q * 0.075, 0.97, 0.535]), t(scheibe(0.07, 6), 0xff9ab0, [q * 0.29, 0.88, 0.43], [0, q * 0.6, 0])]), kuller(0.17, 1.13, 0.385, 0.125, { hoch: 0.12 })); c.licht(lacht(0.13, 0, 0.87, 0.545));
  [-1, 1].forEach(q => c.dreht(d => d.matt(t(ball(0.075, 5, 3), F, [q * 0.1, 0.02, 0.06], [0, 0, 0], [1.7, 0.9, 1])), [q * 0.3, 0.6, 0.2], (o, T) => { o.rotation.z = q * (0.5 + 0.55 * SIN(takt(T) * 6 + q)); }));
};
const orangedino = c => {
  const F = 0xff8f33; c.matt(t(ball(0.42, 10, 5), m => m.y < 0.3 ? 0xffe0a0 : F, [0.06, 0.48, 0], [0, 0, 0], [1.25, 0.86, 0.85]), t(tuete(0.2, 0.6, 6), F, [0.72, 0.5, -0.04], [0, 0, -1.35]), [[-0.24, 0.16], [0.32, 0.16], [-0.2, -0.18], [0.3, -0.18]].map(([x, w]) => t(offen(0.12, 0.14, 0.28, 6), 0xe86f1a, [x, 0.14, w])), [[-0.26, 0.85, 0.14], [-0.02, 0.94, 0.18], [0.25, 0.93, 0.17], [0.5, 0.79, 0.12]].map(([x, y, r], i) => t(Rohr(r, r, 0.08, 8), i % 2 ? 0xffd84a : 0xff4f7a, [x, y, i % 2 ? 0.05 : -0.05], LIEGT)));
  c.dreht(d => { d.matt(t(ball(0.29, 9, 6), F), t(ball(0.2, 7, 4), 0xffc07a, [-0.03, -0.1, 0.2], [0, 0, 0], [1.1, 0.75, 0.8]), [-1, 1].map(q => t(scheibe(0.05, 6), 0xff6f6a, [q * 0.2 - 0.03, -0.08, 0.28], [0, q * 0.5, 0])), kuller(0.12, 0.09, 0.275, 0.095, { hoch: 0.1 })); d.licht(lacht(0.09, -0.03, -0.09, 0.37)); }, [-0.52, 0.66, 0.16], (o, T) => { o.rotation.set(0.08 * SIN(takt(T) * 2.6), 0.15, 0.16 * SIN(takt(T) * 1.7)); });
};
// Gemaltes Licht für Kugeln (Halbmesser r), die im Schatten des Planeten stehen und trotzdem leuchten sollen
const mal = (f, m, r, tief = 0x3f3b78, hell = 0xffffff) => { const h = (m.y * 0.8 - m.x * 0.3 + m.z * 0.4) / r; return tint(f, h > 0 ? hell : tief, Math.min(0.5, Math.abs(h) * 0.5)); };
const flugdino = c => {
  const F = 0x18a8d8, H = 0x8ff0ff; c.licht(t(ball(0.21, 8, 5), m => m.z > 0.06 ? mal(0xffd860, m, 0.25, 0xe08a30, 0xfff6b0) : mal(F, m, 0.25, 0x0f3f9a, 0x5fdcff), [0, 0, 0], [0, 0, 0], [0.95, 1.15, 0.9]), t(ball(0.22, 8, 5), m => mal(0x18a0dc, m, 0.22, 0x0f3f9a, 0x6fe4ff), [0, 0.34, 0.06]), t(tuete(0.12, 0.5, 4), 0xffc21f, [0, 0.27, 0.42], [PI / 2 + 0.15, 0, 0], [1.1, 0.8, 1]), t(feld([[-0.05, 0.4], [0.16, 0.5], [0.52, 0.92], [0.3, 0.84], [0.02, 0.62], [-0.14, 0.52]]), 0xff7a2f, [0, 0, -0.02]), t(feld([[0.06, -0.12], [0.34, -0.36], [0.33, -0.52], [0.5, -0.4], [0.38, -0.32], [0.1, -0.02]]), F, [0, 0, -0.06]), [-1, 1].map(q => t(ball(0.06, 5, 3), 0xffc21f, [q * 0.09, -0.27, 0.05])), kuller(0.115, 0.42, 0.245, 0.095, { hoch: 0.1 }));
  [-1, 1].forEach(q => c.dreht(d => d.licht(t(feld([[0, 0.12], [q * 0.36, 0.3], [q * 0.98, 0.16], [q * 0.76, 0.06], [q * 0.66, -0.16], [q * 0.5, -0.02], [q * 0.36, -0.24], [q * 0.22, -0.06], [q * 0.08, -0.18]]), H), t(feld([[0, 0.14], [q * 0.36, 0.36], [q * 1.02, 0.17], [q * 0.36, 0.25]]), F, [0, 0, 0.012]), t(feld([[q * 0.34, 0.3], [q * 0.4, 0.3], [q * 0.4, 0.46]]), 0xffc21f, [0, 0, 0.02])), [q * 0.12, 0.06, -0.02], (o, T) => { o.rotation.set(0, 0, q * (0.15 + 0.5 * SIN(takt(T) * 7))); }));
};
// Ritterküken im Topfhelm mit Feder, die Blume ist für die Dinos
const ritter = c => {
  c.matt(t(Kugel(0.52, 0), KUEKEN, [0, 0.45, 0], [0, 0.6, 0]), [-1, 1].map(q => t(kasten(0.22, 0.1, 0.36), ORANGE, [q * 0.2, 0.03, 0.2])), t(offen(0.5, 0.7, 0.44, 9), 0x2f7bff, [0, 0.5, 0]), t(sternform(0.17, 0.54), GELB, [0, 0.47, 0.65], [-0.42, 0, 0]));
  c.glanz(t(Rohr(0.47, 0.55, 0.86, 10), SILBER, [0, 1.2, 0.02]), t(tuete(0.47, 0.2, 10), 0xe4eafc, [0, 1.73, 0.02]), t(offen(0.565, 0.57, 0.1, 10), GOLD, [0, 0.83, 0.02]), t(tuete(0.13, 0.3, 4), SCHNABEL, [0, 1.02, 0.62], [PI / 2, 0, 0]));
  c.licht(t(platte(0.62, 0.19), 0x1b1740, [0, 1.32, 0.52], [-0.1, 0, 0]), [-1, 1].flatMap(q => [t(scheibe(0.085, 8), 0xffffff, [q * 0.15, 1.32, 0.535]), t(scheibe(0.045, 6), AUGE, [q * 0.15 + 0.01, 1.325, 0.545]), reihe(2, i => t(scheibe(0.03, 5), 0x4a5280, [q * (0.2 + i * 0.12), 1.02, 0.545 - i * 0.04]))]));
  c.dreht(d => d.matt(t(feld([[0, 0], [-0.1, 0.24], [-0.02, 0.5], [-0.3, 0.7], [-0.62, 0.62], [-0.72, 0.36], [-0.46, 0.42], [-0.26, 0.28]]), 0xff3f5f), t(feld([[0, 0], [-0.1, 0.24], [-0.08, 0.42], [-0.34, 0.58], [-0.6, 0.52], [-0.4, 0.46], [-0.2, 0.26]]), 0xff8a9a, [0, 0, 0.012])), [0.06, 1.78, 0.02], (o, T) => { o.rotation.z = 0.12 * SIN(takt(T) * 5); });
  c.dreht(d => { d.matt(t(Kegel(0.16, 0.5, 3), 0xffc21f, [0.16, 0, 0], [0, 0, -1.3]), stab([0.38, -0.12, 0.1], [0.46, 0.5, 0.1], 0.03, 0x35c27a, 4), kreis(5, 0.12, (x, y) => t(scheibe(0.09, 6), 0xff7fc4, [0.47 + x, 0.58 + y, 0.12])), t(scheibe(0.07, 6), GELB, [0.47, 0.58, 0.135])); }, [0.42, 0.72, 0.16], (o, T) => { o.rotation.z = 0.22 * SIN(takt(T) * 3.4); });
};
// Mammut: Zotteln ringsum, Schopf, Stoßzähne und ein Rüssel, der schlenkert
const mammut = (c, schnee) => {
  const F = 0xb5703f, D = 0x8a4d2a, H = 0xd99a5c;
  c.matt(t(ball(0.58, 10, 6), F, [0, 0.78, -0.22], [0, 0, 0], [1.08, 0.94, 1]), kreis(13, 0.53, (x, w, a, i) => t(tuete(0.17, 0.5, 5), i % 2 ? D : F, [x * 1.08, 0.5, w - 0.22], [PI, 0, 0])), [[-0.3, 0.14], [0.3, 0.14], [-0.28, -0.5], [0.28, -0.5]].map(([x, w]) => t(offen(0.16, 0.18, 0.34, 7), D, [x, 0.17, w])), [-1, 1].map(q => reihe(3, i => t(scheibe(0.045, 5), 0xffe0b0, [q * 0.3 + (i - 1) * 0.1, 0.05, 0.315]))));
  c.dreht(d => {
    d.matt(t(ball(0.44, 10, 6), F, [0, 0, 0], [0, 0, 0], [1, 1, 0.88]), [-1, 1].map(q => t(ball(0.24, 7, 4), D, [q * 0.47, 0.02, -0.06], [0, 0, q * 0.25], [0.95, 1.1, 0.35])), [[0, 0.48, 0.12, 0, 0.15], [-0.15, 0.44, 0.08, 0.5, 0.13], [0.15, 0.44, 0.08, -0.5, 0.13], [-0.06, 0.38, 0.3, 0.25, 0.1], [0.09, 0.38, 0.3, -0.25, 0.1]].map(([x, y, w, a, r]) => t(tuete(r, r * 2.4, 5), H, [x, y, w], [0, 0, a])), kuller(0.17, 0.1, 0.4, 0.115, { hoch: 0.1 }), [-1, 1].map(q => t(scheibe(0.07, 6), 0xff9a8a, [q * 0.3, -0.06, 0.365], [0, q * 0.7, 0])), [-1, 1].map(q => t(rohrform([[q * 0.17, -0.18, 0.3], [q * 0.36, -0.42, 0.44], [q * 0.42, -0.38, 0.66], [q * 0.32, -0.16, 0.76]], 0.06, 5, 4), 0xfff6e0)), schnee ? t(ball(0.3, 7, 4), 0xffffff, [0.04, 0.5, 0.02], [0, 0, 0], [1, 0.42, 0.9]) : []);
    d.dreht(e => e.matt(t(rohrform([[0, 0.02, -0.04], [0, -0.22, 0.12], [0, -0.44, 0.12], [0.1, -0.52, 0.24], [0.2, -0.44, 0.32]], 0.095, 7, 5), H)), [0, -0.08, 0.38], (o, T) => { o.rotation.set(0.14 * SIN(takt(T) * 2.2), 0, 0.28 * SIN(takt(T) * 1.7)); });
  }, [0, 1.02, 0.28], (o, T) => { o.rotation.set(0.05 * SIN(takt(T) * 2.2), 0.14 * SIN(takt(T) * 0.9), 0.05 * SIN(takt(T) * 1.7)); });
};
// Roboterhuhn aus der Zukunft: Kamm und Flügel aus Blech, Leuchtaugen, schwebt auf zwei Düsen
const herz = (r, f, x, y, w) => t(feld([[0, -0.95], [-0.95, 0.1], [-0.95, 0.6], [-0.5, 0.88], [0, 0.5], [0.5, 0.88], [0.95, 0.6], [0.95, 0.1]].map(q => q.map(k => k * r))), f, [x, y, w]);
const robohuhn = c => {
  c.glanz(t(Kiste(0.66, 0.52, 0.52, 0.12), MINT), t(Kiste(0.54, 0.44, 0.46, 0.1), 0x5fe6d6, [0, 0.52, 0.02]), [[-0.15, 0.09], [0, 0.12], [0.15, 0.09]].map(([x, r]) => t(Rohr(r, r, 0.08, 7), 0xff3f5f, [x, 0.76 + r * 0.35, 0], LIEGT)), t(tuete(0.11, 0.26, 4), ORANGE, [0, 0.42, 0.35], [PI / 2, 0, 0]), t(torus(0.17, 0.03, 10, 3), GOLD, [0, 0, 0.265]), [-1, 1].map(q => t(offen(0.09, 0.12, 0.14, 7), 0x3a3f7a, [q * 0.17, -0.32, 0])));
  c.licht(t(platte(0.44, 0.17), 0x14123a, [0, 0.57, 0.257]), herz(0.1, 0xff6f9a, 0, 0, 0.268));
  c.dreht(d => d.licht([-1, 1].map(q => t(scheibe(0.062, 9), 0xfff07a, [q * 0.11, 0, 0]))), [0, 0.57, 0.268], (o, T) => { o.scale.y = 1 - 0.92 * Math.max(0, 1 - Math.abs(runde(T, 2.9, 0.4) - 0.5) * 34); });
  [-1, 1].forEach(q => c.dreht(d => d.glanz(t(Kiste(0.36, 0.3, 0.09, 0.05), ORANGE, [q * 0.2, -0.02, 0]), t(kasten(0.18, 0.2, 0.06), GELB, [q * 0.42, -0.02, 0])), [q * 0.33, 0.08, 0], (o, T) => { o.rotation.z = q * (0.25 + (q > 0 ? 0.75 : 0.25) * SIN(takt(T) * (q > 0 ? 6 : 3)) ** 2); }));
  c.dreht(d => d.licht([-1, 1].flatMap(q => [t(tuete(0.1, 0.34, 6), 0xffa82e, [q * 0.17, -0.17, 0], [PI, 0, 0]), t(tuete(0.055, 0.2, 5), 0xfff6c0, [q * 0.17, -0.1, 0.06], [PI, 0, 0])])), [0, -0.39, 0], (o, T) => { o.scale.y = 1 + 0.25 * SIN(takt(T) * 13); });
};
// Der graue Brocken von Stufe 1 mit Kratern. fein: runde Wülste, sonst flache Ringe und gemaltes Licht, denn der kleine steht im Schatten des Planeten
const grauer = (r, fein) => [t(Kugel(r, fein ? 2 : 1), m => { const q = SIN(m.x / r * 3.1 + 1) + SIN(m.y / r * 3.7) + SIN(m.z / r * 2.9 + 2); const f = q < -0.7 ? 0x7d7a9c : q < 0.2 ? 0x928fb0 : q < 1.1 ? 0xa5a2c0 : 0xbab7d0; return fein ? f : mal(f, m, r); }), [[-0.72, 0.42, 0.5, 0.26], [0.62, 0.62, 0.42, 0.2], [0.82, -0.18, 0.5, 0.24], [-0.5, -0.66, 0.52, 0.22], [0.3, -0.84, 0.4, 0.17], [-0.9, -0.2, 0.3, 0.16]].map(([x, y, w, g]) => { const v = V(x, y, w).normalize(), dreh = [Math.asin(-v.y), Math.atan2(v.x, v.z), 0]; return bewege([fein ? t(torus(g * r, g * r * 0.27, 10, 3), 0xcfcce2) : t(new THREE.RingGeometry(g * r, g * r * 1.4, 8), 0xcfcce2), t(scheibe(g * r, fein ? 10 : 8), 0x5c5980, [0, 0, 0.012 * r])], v.multiplyScalar(r * (fein ? 0.97 : 1.0)).toArray(), dreh); })].flat(9);
export const Zeitmaschine = (b, s) => {
  // Boden: ein großes Zifferblatt mit Goldrand, auch sein Zeiger läuft rückwärts, darunter schlägt ein Pendel
  b.matt(t(Rohr(1.3, 1.12, 0.18, 16), 0x34308a, [0, -0.1, 0]), t(offen(1.12, 0.3, 0.4, 14), 0x231f66, [0, -0.39, 0]), t(scheibe(1.25, 20), BLATT, [0, 0.005, 0], [-PI / 2, 0, 0]), kreis(12, 1.08, (x, w, a, i) => t(platte(i % 3 ? 0.09 : 0.14, i % 3 ? 0.17 : 0.26), i % 3 ? 0x6a4a9a : 0xe8344e, [x, 0.02, w], [-PI / 2, PI / 2 - a, 0]))); b.glanz(t(torus(1.3, 0.06, 20, 3), GOLD, [0, -0.02, 0], LIEGT));
  b.dreht(c => c.matt(t(feld([[-0.06, -0.2], [0.06, -0.2], [0.09, 0.78], [0, 1.16], [-0.09, 0.78]]), 0x35308a, [0, 0, 0], [-PI / 2, 0, 0])), [0, 0.034, 0], (o, T) => { o.rotation.y = 0.4 + takt(T) * 0.55; });
  b.dreht(c => c.glanz(stab([0, 0, 0], [0, -0.5, 0], 0.04, GOLD, 5), t(Rohr(0.19, 0.19, 0.08, 12), GOLD, [0, -0.62, 0], LIEGT), t(scheibe(0.11, 9), 0xff8a2a, [0, -0.62, 0.052])), [0, -0.52, 0.1], (o, T) => { o.rotation.z = 0.34 * SIN(takt(T) * 2.2); });
  // 1 Alte Standuhr, ab 4 mit offener Tür, dahinter wirbelt die Zeit und der Dino schaut heraus
  versetzt(b, s < 2 ? [0, 0, 0] : [-0.74, 0, -0.5], [0, s < 2 ? 0 : 0.16, 0], s < 2 ? 1.04 : 0.93, c => {
    c.matt(t(Kiste(1.02, 0.28, 0.66, 0.08), EICHE2, [0, 0.14, 0]), t(kasten(0.92, 0.07, 0.58), EICHE3, [0, 0.31, 0]), [-1, 1].map(q => t(kasten(0.17, 1.02, 0.5), EICHE, [q * 0.35, 0.84, 0])), t(kasten(0.62, 1.02, 0.06), s < 4 ? 0x3a2268 : 0x1c1450, [0, 0.84, -0.2]), t(Kiste(1.06, 0.5, 0.58, 0.08), EICHE, [0, 1.56, 0]), t(Rohr(0.53, 0.53, 0.58, 16), EICHE, [0, 1.76, 0], LIEGT), t(kasten(1.16, 0.08, 0.72), EICHE3, [0, 1.33, 0]));
    c.glanz(t(torus(0.42, 0.06, 16, 3), GOLD, [0, 1.76, 0.31]), [[0, 2.35, 0.09], [-0.5, 2.08, 0.07], [0.5, 2.08, 0.07]].filter((_, i) => i || s < 10).map(([x, y, r]) => t(ball(r, 6, 4), GOLD, [x, y, 0])), [-1, 1].map(q => t(offen(0.05, 0.05, 1, 5), GOLD, [q * 0.35, 0.84, 0.26])));
    c.licht(bewege(ziffern(0.4), [0, 1.76, 0.315])); zeiger(c, [0, 1.76, 0.335], 0.24, 0.35, AUGE, 1.1); zeiger(c, [0, 1.76, 0.35], 0.34, 2.1, 0x3a2f9a, -0.5); c.glanz(t(ball(0.045, 5, 3), GOLD, [0, 1.76, 0.36]));
    c.dreht(d => d.glanz(stab([0, 0, 0], [0, -0.62, 0], 0.025, GOLD, 4), t(Rohr(0.14, 0.14, 0.05, 10), GOLD, [0, -0.68, 0], LIEGT)), [0, 1.26, -0.08], (o, T) => { o.rotation.z = 0.17 * SIN(takt(T) * 3.1); });
    if (s >= 4) {
      c.dreht(d => d.licht(reihe(3, k => reihe(5, i => { const p = u => { const a = k * 2.094 + u * 2.6, r = 0.04 + u * 0.27; return [COS(a) * r, SIN(a) * r]; }, [x, y] = p(i / 5), [e, f] = p((i + 1) / 5), [g, h] = p((i + 1.5) / 5); return t(feld([[x, y], [e, f], [g * 0.86, h * 0.86]]), [0x5ff0ff, 0xb07aff, 0xffe45a][k]); }))), [0, 0.9, -0.15], (o, T) => { o.rotation.z = takt(T) * 1.8; o.scale.y = 1.5; });
      c.matt(bewege([t(kasten(0.56, 0.98, 0.07), EICHE, [-0.28, 0, 0]), t(platte(0.36, 0.72), EICHE3, [-0.28, 0, 0.045]), t(ball(0.05, 5, 3), GOLD, [-0.48, 0, 0.09])], [-0.27, 0.84, 0.27], [0, 0.75, 0]));
      if (s < 7) c.dreht(d => d.dreht(gruendino, [0, 0, 0], o => o.scale.setScalar(0.66)), [0.03, 0.34, 0.16], (o, T) => { const q = takt(T); o.position.set(0.03, 0.34 + 0.03 * huepf(T, 3), 0.16 + 0.12 * SIN(q * 1.1)); o.rotation.set(0.1, 0.45 * SIN(q * 0.9), 0.14 * SIN(q * 1.8)); });
    }
    // 10 Obendrauf dreht sich ein kleines Abbild des alten Brockens
    if (s >= 10) c.dreht(d => d.licht(grauer(0.27, false), kuller(0.1, 0.05, 0.265, 0.065), t(kasten(0.02, 0.26, 0.02), WEISS, [-0.1, 0.35, 0]), t(feld([[0, 0], [0.2, -0.06], [0, -0.13]]), 0xff5fa8, [-0.09, 0.48, 0]), lacht(0.06, 0, -0.03, 0.28)), [0, 2.5, 0], (o, T) => { o.position.y = 2.55 + 0.03 * SIN(takt(T) * 2); o.rotation.set(0, 0.35 * SIN(takt(T) * 1.1), 0.1 * SIN(takt(T) * 1.6)); o.scale.setScalar(1.14); });
  });
  // 2 Roter Sessel mit Hebel und Küken am Steuer, 3 schwebt er im Funkenring, ab 6 hoch über den anderen
  if (s >= 2) {
    const O = s < 6 ? [0.52, 0, 0.22] : [0.1, 0.92, -0.12], g = s < 6 ? 0.9 : 0.64, hoch = T => s < 3 ? 0 : (s < 6 ? 0.2 : 0) + 0.06 * SIN(takt(T) * 1.7), kippt = T => 0.35 - 0.6 * sacht(Math.abs(runde(T, 3.4, 0.2) * 2 - 1)), OBEN = V(0, 1, 0), arm = V(0, 0, 0);
    b.dreht(c => {
      c.matt(t(Kiste(0.92, 0.28, 0.82, 0.1), 0xd42a48, [0, 0.34, 0]), t(kasten(0.68, 0.16, 0.68), 0xff6f86, [0, 0.52, 0.06]), t(Kiste(0.88, 1.02, 0.22, 0.1), 0xd42a48, [0, 0.98, -0.36], [-0.12, 0, 0]), [-1, 1].map(q => t(Kiste(0.22, 0.44, 0.82, 0.09), 0xf0405e, [q * 0.46, 0.6, 0])));
      c.glanz([-1, 1].flatMap(q => [t(tuete(0.1, 0.24, 6), GOLD, [q * 0.36, 0.1, 0.3], [PI, 0, 0]), t(tuete(0.1, 0.24, 6), GOLD, [q * 0.36, 0.1, -0.3], [PI, 0, 0]), t(scheibe(0.09, 8), GOLD, [q * 0.46, 0.64, 0.422]), t(ball(0.09, 6, 4), GOLD, [q * 0.4, 1.5, -0.42])]), t(kasten(0.2, 0.3, 0.34), GOLD, [0.7, 0.34, 0.1]));
      c.dreht(d => { d.glanz(stab([0, 0, 0], [0.04, 0.78, 0], 0.045, 0xe4eafc, 5)); d.matt(t(ball(0.13, 7, 5), 0xff3f3f, [0.04, 0.84, 0])); }, [0.7, 0.42, 0.1], (o, T) => { o.rotation.set(kippt(T), 0, -0.12); });
      c.dreht(d => d.matt(t(Kegel(0.13, 1, 4), 0xffc21f, [0, 0.5, 0], [0, 0, 0], [1, 1, 0.7])), [0.2, 0.96, 0.16], (o, T) => { const x = kippt(T); arm.set(0.6, 0.829 * COS(x) - 0.54, 0.829 * SIN(x) - 0.06); o.scale.y = arm.length(); o.quaternion.setFromUnitVectors(OBEN, arm.normalize()); }); // der Flügel am Hebel
      c.dreht(d => { d.matt(wicht(KUEKEN, false), t(Kegel(0.17, 0.62, 3), 0xffc21f, [-0.62, 0.86, 0], [0, 0, 0.55], [1, 1, 0.5]), t(offen(0.4, 0.5, 0.13, 10), 0x7d4020, [0, 1.47, 0.04]), [-1, 1].map(q => t(scheibe(0.035, 5), 0xffffff, [q * 0.2 - 0.03, 1.27, 0.545]))); d.glanz([-1, 1].flatMap(q => [t(torus(0.13, 0.045, 8, 3), GOLD, [q * 0.17, 1.5, 0.42], [-0.6, q * 0.2, 0]), t(scheibe(0.12, 8), 0x7fe9ff, [q * 0.17, 1.5, 0.43], [-0.6, q * 0.2, 0])])); }, [0, 0.55, 0.08], (o, T) => { o.scale.setScalar(0.58); o.rotation.z = 0.1 * SIN(takt(T) * 3); o.position.y = 0.55 + 0.03 * huepf(T, 4); });
    }, O, (o, T) => { o.position.y = O[1] + hoch(T); o.rotation.set(0, s < 6 ? -0.22 : 0.05, s < 3 ? 0 : 0.05 * SIN(takt(T) * 1.3)); o.scale.setScalar(g); });
    if (s >= 3) {
      const R = 0.88 * g, Y = O[1] + (s < 6 ? 0.2 : 0) + 0.62 * g;
      [[0.3, 0.22, 0x5ff0ff, 1], [0.24, -0.26, 0xffe45a, -1]].forEach(([nx, nz, f, w], k) => {
        b.dreht(c => c.licht(t(torus(R, 0.026, 20, 3), f, [0, 0, 0], LIEGT)), [O[0], Y, O[2]], (o, T) => { o.rotation.set(nx, 0, nz); o.scale.setScalar(1 + 0.03 * SIN(takt(T) * 4 + k * 2)); });
        reihe(4, i => b.dreht(c => c.licht(t(FUNKEL, f), t(FUNKEL, 0xffffff, [0, 0, 0.01], [0, 0, PI / 4], [0.55, 0.55, 1])), [0, 0, 0], (o, T) => { const a = w * takt(T) * 1.5 + i * PI / 2 + k, x = COS(a) * R, u = SIN(a) * R; o.position.set(O[0] + x, Y + x * SIN(nz) - u * SIN(nx), O[2] + u); o.rotation.z = a; o.scale.setScalar((0.17 + 0.05 * SIN(takt(T) * 5 + i * 2)) * (s < 6 ? 1 : 0.85)); }));
      });
      reihe(3, i => (i || s < 6) && b.dreht(c => c.licht(t(feld([[0, 0], [0.14, 0.2], [0.06, 0.2], [0.2, 0.46], [0, 0.24], [0.08, 0.24]]), i % 2 ? 0x9ff6ff : 0xfff6a0)), [O[0], Y, O[2]], (o, T) => { const a = [0.9, -0.95, 2.6][i]; o.position.set(O[0] - SIN(a) * R * 1.02, Y + COS(a) * R * 0.8, O[2] + 0.1); o.rotation.z = a; o.scale.setScalar(klein(g * 1.1 * SIN(runde(T, 1.5, i / 3) * PI) ** 4)); }));
    }
  }
  // 5 Ritter steigt aus
  if (s >= 5) b.dreht(ritter, [-0.98, 0.02, 0.56], (o, T) => { o.position.y = 0.02 + 0.05 * huepf(T, 3.1); o.rotation.set(0, 0.2, 0.07 * SIN(takt(T) * 3.1)); o.scale.setScalar(0.52); });
  // 6 Mammut auf dem Rasenfleck, ab 8 steht es im Schnee
  if (s >= 6) {
    b.matt(t(Rohr(0.5, 0.52, 0.05, 11), s < 8 ? 0x54c95e : 0xf2fbff, [0.8, 0.035, 0.02]), (s < 8 ? [[0.42, 0.36], [1.18, 0.3], [0.62, 0.5]] : []).map(([x, w]) => [t(tuete(0.06, 0.2, 4), 0x35a84a, [x, 0.12, w]), t(tuete(0.05, 0.16, 4), 0x7fe07a, [x + 0.07, 0.1, w])]));
    versetzt(b, [0.84, 0.05, -0.02], [0, -0.2, 0], 0.76, c => mammut(c, s >= 8));
  }
  // 7 Drei Dinos zu Besuch
  if (s >= 7) {
    b.dreht(gruendino, [-0.4, 0.02, 0.86], (o, T) => { o.position.y = 0.02 + 0.09 * huepf(T, 3.6, 1); o.rotation.set(0, 0.12, 0.08 * SIN(takt(T) * 3.6)); o.scale.setScalar(0.54); });
    b.dreht(orangedino, [0.3, 0.02, 1.0], (o, T) => { o.rotation.set(0, -0.12 + 0.05 * SIN(takt(T) * 2), 0); o.scale.setScalar(0.56 + 0.012 * SIN(takt(T) * 4)); });
    b.dreht(flugdino, [-0.1, 2.22, 0.1], (o, T) => { const q = takt(T) * 0.9; o.position.set(s < 10 ? -0.08 + 0.16 * SIN(q) : 0.07 + 0.06 * SIN(q), 2.22 + 0.05 * SIN(takt(T) * 7 + 1.5), 0.12 + 0.12 * COS(q)); o.rotation.set(0.12, 0.35 * COS(q), -0.16 * COS(q)); o.scale.setScalar(s < 10 ? 0.66 : 0.52); });
  }
  // 8 Tür in die Eiszeit: dahinter blauer Himmel und Schnee, vom Rahmen hängen Zapfen
  if (s >= 8) {
    versetzt(b, [0.88, 0, -0.68], [0, -0.14, 0], 1, c => {
      c.licht(t(platte(0.76, 0.6), 0x3f9ff4, [0, 1.36, 0]), t(platte(0.76, 0.5), 0x8fdcff, [0, 0.81, 0.001]), t(feld([[-0.38, 0.5], [-0.38, 1.02], [-0.14, 1.4], [0.06, 1.12], [0.2, 1.28], [0.38, 1.04], [0.38, 0.5]]), 0x7fb4f4, [0, 0, 0.006]), t(feld([[-0.25, 1.226], [-0.14, 1.4], [-0.02, 1.232], [-0.09, 1.18], [-0.14, 1.24], [-0.2, 1.17]]), 0xffffff, [0, 0, 0.012]), t(feld([[0.12, 1.19], [0.2, 1.28], [0.28, 1.173], [0.2, 1.14]]), 0xffffff, [0, 0, 0.012]), t(feld([[-0.38, 0.5], [-0.38, 0.94], [-0.1, 1.04], [0.38, 0.9], [0.38, 0.5]]), 0xffffff, [0, 0, 0.018]));
      c.matt([-1, 1].map(q => t(kasten(0.15, 1.7, 0.24), 0x6f8cf4, [q * 0.44, 0.85, 0])), t(kasten(1.08, 0.17, 0.3), 0x8fa6ff, [0, 1.74, 0]));
      c.licht([[-0.34, 0.17], [-0.05, 0.22], [0.3, 0.19]].map(([x, r]) => t(ball(r, 7, 4), m => m.y > 1.87 ? 0xffffff : 0xcfe4ff, [x, 1.83, 0.02], [0, 0, 0], [1.25, 0.5, 0.9])), [[-0.34, 0.2], [-0.2, 0.32], [-0.06, 0.18], [0.08, 0.28], [0.22, 0.36], [0.34, 0.2]].map(([x, l], i) => t(tuete(0.055, l, 5), i % 2 ? 0xd8f6ff : 0xb4e4ff, [x, 1.66 - l / 2, 0.1], [PI, 0, 0])));
      c.matt(bewege([t(kasten(0.7, 1.56, 0.07), 0xff8a3a, [0.35, 0, 0]), t(platte(0.48, 0.5), 0xffb86a, [0.35, 0.36, -0.045]), t(ball(0.055, 5, 3), GOLD, [0.6, -0.05, -0.08])], [-0.38, 0.84, 0.08], [0, -1.3, 0]));
    });
    reihe(6, i => b.dreht(c => c.licht(t(okta(0.05), 0xffffff)), [0, 0, 0], (o, T) => { const u = runde(T, 3.6, i / 6); o.position.set(0.9 + 0.35 * SIN(i * 2.4) - 0.5 * u + 0.06 * SIN(u * 14 + i), 1.5 - 0.35 * u - 0.75 * u * u + 0.12 * COS(i * 3), -0.5 + 1.15 * u); o.rotation.set(u * 5, u * 7, 0); o.scale.setScalar(klein(SIN(u * PI) ** 0.4)); }));
  }
  // 9 Roboterhuhn aus der Zukunft
  if (s >= 9) b.dreht(robohuhn, [0.9, 2.2, 0.05], (o, T) => { o.position.set(0.9 + 0.04 * SIN(takt(T) * 1.1), 2.2 + 0.05 * SIN(takt(T) * 2.3), 0.05); o.rotation.set(0.1, -0.2 + 0.12 * SIN(takt(T) * 0.8), 0.06 * SIN(takt(T) * 1.9)); o.scale.setScalar(0.54); });
};
// 10 Der alte graue Brocken kommt zu Besuch und winkt, kleine Uhren ziehen im Bogen vom Planeten zu ihm zurück, alle Zeiger rückwärts
Zeitmaschine.ganz = { ab: 10, schild: 1, stelle: 'rundum', bau: b => {
  b.dreht(c => {
    c.matt(grauer(1.12, true), kuller(0.36, 0.2, 1.08, 0.26, { hoch: 0.08, seit: 0.12 }), [-1, 1].map(q => t(scheibe(0.15, 9), 0xff9ab8, [q * 0.62, -0.14, 0.97], [0.1, q * 0.6, 0]))); c.licht(lacht(0.24, 0, -0.1, 1.13));
    c.matt(bewege([t(Rohr(0.035, 0.035, 0.8, 5), WEISS, [0, 0.4, 0]), t(ball(0.06, 6, 4), GOLD, [0, 0.82, 0])], [-0.42, 0.98, 0.1], [0, 0, 0.3])); c.dreht(d => d.matt(t(feld([[0, 0], [0.66, -0.2], [0, -0.42]]), 0xff5fa8), herz(0.1, 0xffffff, 0.2, -0.2, 0.012)), [-0.63, 1.74, 0.12], (o, T) => { o.rotation.set(0, 0.35 * SIN(takt(T) * 3), 0.2 + 0.06 * SIN(takt(T) * 5)); });
    c.dreht(d => { d.matt(raketeTeile()); d.licht(t(Kegel(0.5, 1.3, 7), 0xffa82e, [0, -2.5, 0], [PI, 0, 0])); }, [0.5, 1.5, 0.1], (o, T) => { o.position.y = 1.5 + 0.05 * huepf(T, 4); o.rotation.z = -0.36 + 0.04 * SIN(takt(T) * 8); o.scale.setScalar(0.21); });
    c.matt(t(ball(0.17, 7, 5), 0x928fb0, [1.12, -0.42, 0.3], [0, 0, 0], [1.2, 0.9, 0.9]));
    c.dreht(d => d.matt(stab([0, 0, 0], [-0.42, 0.42, 0], 0.1, 0x928fb0, 6), t(ball(0.19, 8, 5), 0xa5a2c0, [-0.5, 0.5, 0]), [[-0.68, 0.6], [-0.56, 0.72], [-0.38, 0.7]].map(([x, y]) => t(ball(0.08, 6, 4), 0xbab7d0, [x, y, 0]))), [-0.92, 0.1, 0.3], (o, T) => { o.rotation.z = -0.15 + 0.4 * SIN(takt(T) * 5.2); });
  }, [-4.7, 3.4, -0.8], (o, T) => { const q = takt(T); o.position.set(-4.7 + 0.08 * SIN(q * 0.9), 3.4 + 0.12 * SIN(q * 1.4), -0.8); o.rotation.set(0.04 * SIN(q * 1.1), 0.18 + 0.1 * SIN(q * 0.7), 0.08 * SIN(q * 1.9)); });
  reihe(7, i => b.dreht(c => { c.licht(ziffern(0.33)); c.glanz(t(torus(0.34, 0.065, 14, 3), [0xffc21f, 0xff6fb0, 0x35cdbd][i % 3])); zeiger(c, [0, 0, 0.02], 0.18, 1.1, AUGE, i); zeiger(c, [0, 0, 0.03], 0.26, 4.2, 0xe8344e, i * 2); }, [0, 0, 0], (o, T) => { const u = runde(T, 17.5, i / 7 + 0.07), a = -0.12 + u * 2.98; o.position.set(-1.68 + 2.0 * COS(a), 3.62 + 1.95 * SIN(a) + 0.05 * SIN(takt(T) * 2.4 + i * 2), -0.6); o.rotation.z = 0.16 * SIN(takt(T) * 2 + i); o.scale.setScalar(klein(Math.min(1, u * 9, (1 - u) * 9))); }));
  funkelt((f, l) => b.dreht(f, [0, 0, 0], l), [[-2.9, 4.4, -0.8, 0.28], [-1.6, 4.3, -0.8, 0.3], [-3.0, 3.0, -0.8, 0.26], [-6.0, 4.9, -0.8, 0.3], [-5.9, 2.2, -0.8, 0.26]], 0xfff6c0, 0.45);
} };
