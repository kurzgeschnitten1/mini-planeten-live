// Geschenke 5: Meteor-Magnet, Ringbahn, Flamingo-Schwimmring. Maße und Regeln: siehe dinge.js
import { THREE, V, PI, t, z, neueSaat, Kugel, Rohr, Kegel, Reif, Dreiecke, bewege } from '../bausteine.js';
import { klemm, misch, weich } from '../huhn.js';
import { kasten } from '../grundlagen.js';
import { AN } from '../bausatz.js';
import { TAU, reihe, stange, strebe, linie, scheibe, funkel, zacke, umlauf, insel, kueckchen } from '../dingteile.js';

// ---------- Meteor-Magnet ----------
const hufeisen = (f, spitze = 0xe8eeff) => [t(new THREE.TorusGeometry(0.62, 0.24, 7, 12, PI), f, [0, 0, 0], [0, 0, PI]), [-1, 1].map(x => [t(Rohr(0.24, 0.24, 0.5, 8), f, [x * 0.62, 0.24, 0]), t(Rohr(0.25, 0.25, 0.34, 8), spitze, [x * 0.62, 0.64, 0])])];
const BROCKEN = [0xb9abe6, 0x9f92cf, 0xd0c6f2], FUNKELSTEIN = [0x35e8ff, 0xff6fd0, 0x7bff9a, 0xffd23f];
// Gesteinsbrocken mit Kristallspitzen, kristall: fast nur noch Kristall
const brocken = (r, i = 0, kristall = false, viele = 3) => [t(Kugel(r, r > 0.3 ? 1 : 0), kristall ? FUNKELSTEIN[i % 4] : BROCKEN[i % 3], [0, 0, 0], [i, i * 2, 0], kristall ? [0.8, 1.15, 0.8] : [1, 0.85, 1], kristall ? 0.12 : 0.14), reihe(viele, (k, a) => zacke(r * 0.32, r * (kristall ? 1.5 : 0.95), kristall ? 0xffffff : FUNKELSTEIN[(i + k) % 4], [Math.cos(a + i) * r * 0.62, Math.sin(a + i) * r * 0.62, r * 0.35], [0.4, 0, a + i - PI / 2], 4))];
const blitz = (n, w, h, f) => { const p = reihe(n + 1, i => [(i % 2 ? 1 : -1) * w * (i && i < n ? 1 : 0), i / n * h, 0]); return p.slice(1).map((q, i) => strebe(p[i], q, 0.065, f, 3)); };
function Magnet(d, s) {
  neueSaat(33); const [X, Y, Z] = d.platz, q = d.seite, gold = s >= 9, doppel = s >= 4, U = Y - 0.75, kern = s >= 2 ? 0.95 : 0.72, g = doppel ? 1.12 : 1;
  d.um.dreht(b => {
    b.matt(insel(1.05, 0x8d86b0, 0x6f688f)); if (s < 2) b.matt(t(Rohr(0.3, 0.42, 0.34, 8), 0x3a3478, [0, 0.14, 0]));
    // 2: Drehkranz mit Zähnen und Lampen
    else { b.matt(t(Rohr(0.78, 0.86, 0.2, 14), 0x3a3478, [0, 0.1, 0]), reihe(10, (i, a) => t(kasten(0.2, 0.16, 0.2), gold ? 0xffc21f : 0xffd23f, [Math.cos(a) * 0.88, 0.12, Math.sin(a) * 0.88], [0, -a, 0]))); b.licht(reihe(8, (i, a) => t(Kugel(0.075, 0), i % 2 ? 0x7bffea : 0xfff3a0, [Math.cos(a + 0.3) * 0.66, 0.24, Math.sin(a + 0.3) * 0.66]))); }
  }, [X, U, Z], (o, T) => { o.position.y = U + Math.sin(T * 0.9) * 0.07; });
  // Der Magnet selbst: schwenkt hin und her, 4: zwei über Kreuz, 9: aus Gold
  d.um.dreht(b => {
    (gold ? b.glanz : b.matt).call(b, bewege(hufeisen(gold ? 0xffc21f : 0xf0353f, gold ? 0xffffff : 0xe8eeff).flat(3), [0, kern, 0], [0, 0, 0], g)); if (doppel) (gold ? b.glanz : b.matt).call(b, bewege(hufeisen(gold ? 0xffd75e : 0x3f7fff, gold ? 0xffffff : 0xe8eeff).flat(3), [0, kern, 0], [0, PI / 2, 0], g));
    b.licht([0.62, 1].slice(0, s >= 7 ? 2 : 1).map((r, i) => t(Reif(r * 0.6, 0.03, 14), i ? 0xff9bd2 : 0x9ff4ff, [0, kern + 1.0 * g + i * 0.3, 0], [PI / 2, 0, 0])));
  }, [X, U, Z], (o, T) => { o.position.y = U + Math.sin(T * 0.9) * 0.07; o.rotation.set(0.12, -q * 0.35 + Math.sin(T * 0.8) * (s >= 2 ? 0.75 : 0.15), q * -0.1); });
  // Kleine Brocken fliegen von oben heran, ab 5 Kristalle
  for (let i = 0; i < (s >= 5 ? 3 : 2); i++) d.um.dreht(b => (s >= 5 ? b.glanz : b.matt).call(b, brocken(s >= 5 ? 0.2 : 0.17, i, s >= 5)), [0, 0, 0], (o, T) => { const n = s >= 5 ? 3 : 2, u = umlauf(T, 4.2, i / n), v = u ** 1.7, a = [0.15, 0.75, -0.35][i]; o.position.set(X + q * misch(2.2 * Math.sin(a) + 0.5, 0, v) + Math.sin(u * 9 + i) * 0.12, misch(4.7, U + kern + 1.0, v), Z + misch(-0.8 + i * 0.6, 0, v)); o.rotation.set(T * 2 + i, T * 1.5, 0); o.scale.setScalar(Math.max(0.001, weich(0, 0.1, u) * (1 - weich(0.92, 1, u)))); });
  // 3: Der erste Fang schwebt über dem Magneten
  const fang = b => (s >= 5 ? b.glanz : b.matt).call(b, brocken(s >= 5 ? 0.52 : 0.5, 1, s >= 5, 5));
  if (s >= 3 && s < 6) d.um.dreht(fang, [X, 0, Z], (o, T) => { o.position.y = U + kern + 1.4 + Math.sin(T * 1.9) * 0.1; o.rotation.set(Math.sin(T) * 0.3, T * 0.9, 0); });
  // 6: Ein Kran mit Greifer hebt den Fang vom Magneten zum Planeten hinüber
  if (s >= 6) d.um.dreht(b => {
    const f = gold ? 0xffc21f : 0xffd23f; b.matt(t(kasten(0.46, 0.2, 0.46), 0x3a3478, [0, 0.1, 0]), t(kasten(0.2, 2.75, 0.2), f, [0, 1.45, 0]), reihe(5, i => t(kasten(0.22, 0.13, 0.22), 0x3a3478, [0, 0.55 + i * 0.45, 0])), t(kasten(2.3, 0.18, 0.18), f, [-q * 0.8, 2.78, 0]), reihe(4, i => t(kasten(0.13, 0.2, 0.2), 0x3a3478, [-q * (0.35 + i * 0.4), 2.78, 0])), t(kasten(0.4, 0.4, 0.4), 0x3a3478, [q * 0.42, 2.72, 0]), strebe([0, 3.2, 0], [-q * 1.8, 2.86, 0], 0.025, 0xffffff, 3), strebe([0, 3.2, 0], [q * 0.4, 2.9, 0], 0.025, 0xffffff, 3), t(kasten(0.14, 0.5, 0.14), f, [0, 3.0, 0])); b.licht(t(Kugel(0.09, 0), 0xff4040, [0, 3.32, 0]));
    b.dreht(c => { c.matt(strebe([0, 0, 0], [0, -0.55, 0], 0.03, 0xffffff, 3), t(Kugel(0.15, 0), 0x3a3478, [0, -0.6, 0]), reihe(3, (i, a) => [strebe([0, -0.62, 0], [Math.cos(a) * 0.48, -0.82, Math.sin(a) * 0.48], 0.055, 0xdfe6ff), strebe([Math.cos(a) * 0.48, -0.82, Math.sin(a) * 0.48], [Math.cos(a) * 0.4, -1.3, Math.sin(a) * 0.4], 0.055, 0xdfe6ff)])); c.glanz(bewege(brocken(0.46, 1, true, 5).flat(3), [0, -1.12, 0])); }, [-q * 1.8, 2.72, 0], (o, T) => { o.rotation.z = Math.sin(T * 1.7) * 0.12; });
  }, [X + q * 0.6, U, Z - 0.6], (o, T) => { o.position.y = U + Math.sin(T * 0.9) * 0.07; o.rotation.y = q * (0.35 + 0.75 * klemm(Math.sin((T - AN) * 0.8 - 0.6) * 1.5, -1, 1)); });
  // 7: Blitze zwischen den Polen, langsam im Wechsel
  if (s >= 7) for (const i of [0, 1]) d.um.dreht(b => b.licht(bewege(blitz(5, 0.17, 1.24 * g, i ? 0xffffff : 0x8ff4ff), [0.62 * g, 0, 0], [0, 0, PI / 2]), [-1, 1].map(k => bewege(blitz(4, 0.19, 1.25, i ? 0xff9bd2 : 0xfff3a0), [k * 0.62 * g, 0.1, 0], [0, 0, k * (i ? 0.25 : -0.4)]))), [X, U + kern + 0.95 * g, Z + 0.1], (o, T) => { o.visible = Math.floor(T * 2.2) % 2 === i; o.rotation.y = -q * 0.35 + Math.sin(T * 0.8) * 0.75; });
  // 8: Trümmerring um den Planeten, 10: ein ganzer Asteroidengürtel
  if (s >= 8) { const n = s >= 10 ? 58 : 22, teil = (von, bis) => reihe(bis - von, i => { const k = von + i, a = k * 2.399, r = 3.9 + (s >= 10 ? (k % 5) * 0.27 : (k % 2) * 0.22), h = (z() - 0.5) * (s >= 10 ? 0.75 : 0.25), g = 0.13 + z() * (s >= 10 ? 0.2 : 0.13), edel = k % 4 === 1; return [t(edel ? new THREE.OctahedronGeometry(g * 1.15) : Kugel(g, 0), edel ? FUNKELSTEIN[k % 4] : gold && k % 5 === 0 ? 0xffc21f : BROCKEN[k % 3], [Math.cos(a) * r, h, Math.sin(a) * r], [z() * 3, z() * 3, 0], edel ? [0.8, 1.4, 0.8] : [1.15, 0.85, 1], edel ? 0 : 0.14)]; });
    d.um.dreht(b => b.glanz(teil(0, n)), [0, -0.1, 0], (o, T) => { o.rotation.set(0.3, (T - AN) * -0.2, -q * 0.16, 'XZY'); });
    if (s >= 10) d.um.dreht(b => { b.matt(reihe(3, (i, a) => [bewege(brocken(0.42, i, false, 2).flat(3), [Math.sin(a) * 4.0, 0.1, Math.cos(a) * 4.0]), bewege(kueckchen().flat(3), [Math.sin(a) * 4.0, 0.38, Math.cos(a) * 4.0], [0, a, 0], 0.42)])); }, [0, -0.1, 0], (o, T) => { o.rotation.set(0.3, (T - AN) * -0.32 - 0.5, -q * 0.16, 'XZY'); }); }
  if (gold) d.um.dreht(b => b.licht(reihe(7, (i, a) => funkel(0.2 + (i % 2) * 0.16, 0xfffbe0, [Math.cos(a) * 1.15, 1.2 + Math.sin(a) * 1.15, 0.7], a))), [X, U, Z], (o, T) => { o.visible = Math.sin(T * 4) > -0.55; });
}

// ---------- Ringbahn ----------
// Das Gleis schwebt als schräger Ring um den Planeten. Winkel 0 ist vorne, plus läuft nach rechts. Der ganze Zug ist eine Form, die sich um die Achse dreht
const GR = 4.0, NEIG = 0.33, ROLL = -0.1, WG = 0.44, amGleis = (teile, a, g = WG, hoch = 0.06, r = GR) => bewege(teile.flat(4), [Math.sin(a) * r, hoch, Math.cos(a) * r], [0, a, 0], g);
const achsen = (rund = true) => [-0.7, 0.7].map(x => rund ? t(Rohr(0.3, 0.3, 1.1, 7), 0x2b2f55, [x, 0.3, 0], [PI / 2, 0, 0]) : t(kasten(0.55, 0.5, 1.05), 0x2b2f55, [x, 0.32, 0]));
const lokomotive = (a, b, gold) => [t(kasten(2.5, 0.35, 1.1), b, [0, 0.6, 0]), t(Rohr(0.56, 0.56, 1.6, 9), a, [0.38, 1.3, 0], [0, 0, PI / 2]), t(Rohr(0.62, 0.62, 0.18, 9), 0xffc928, [1.2, 1.3, 0], [0, 0, PI / 2]), t(kasten(0.95, 1.5, 1.2), a, [-0.8, 1.45, 0]), t(kasten(1.25, 0.2, 1.42), gold ? 0xffffff : 0xffc928, [-0.8, 2.28, 0]), t(kasten(0.5, 0.5, 1.26), 0xbfefff, [-0.8, 1.68, 0]), t(Rohr(0.32, 0.17, 0.75, 8), gold ? 0xffffff : 0x2b2f55, [0.8, 2.12, 0]), t(Kugel(0.2, 0), 0xfff3a0, [1.36, 1.3, 0]), t(Kegel(0.5, 0.5, 4), 0xffc928, [1.35, 0.42, 0], [0, 0, -PI / 2]), achsen()];
const waggon = (f, dach, rund = true) => [t(kasten(2.15, 1.3, 1.15), f, [0, 1.25, 0]), t(kasten(2.35, 0.2, 1.32), dach, [0, 2.0, 0]), t(kasten(1.75, 0.5, 1.2), 0xfff0b0, [0, 1.45, 0]), [-0.32, 0.32].map(x => t(kasten(0.14, 0.52, 1.22), f, [x, 1.45, 0])), achsen(rund)];
const partywagen = [t(kasten(2.2, 0.75, 1.15), 0x7a3fe0, [0, 0.95, 0]), t(kasten(2.24, 0.14, 1.2), 0xff4fd8, [0, 1.3, 0]), [-1, 1].map(x => stange(0.05, 1.1, 0xffd23f, [x * 1.0, 1.85, 0.45], [0, 0, 0], 4)), t(kasten(2.3, 0.12, 1.2), 0xff4fd8, [0, 2.42, 0]), bewege(kueckchen().flat(3), [-0.5, 1.25, 0.1], [0, 0.3, 0], 0.5), bewege(kueckchen().flat(3), [0.5, 1.25, 0.1], [0, -0.3, 0], 0.5), achsen()];
const gartenwagen = [t(kasten(2.2, 0.62, 1.15), 0x9a6238, [0, 0.9, 0]), t(kasten(2.1, 0.12, 1.05), 0x4cc262, [0, 1.24, 0]), t(Rohr(0.09, 0.12, 0.7, 5), 0x7a4a2b, [-0.55, 1.55, 0]), t(Kugel(0.5, 1), 0x3bb968, [-0.55, 2.15, 0], [0, 0, 0], [1, 0.9, 1], 0.06), reihe(4, i => [t(Kugel(0.17, 0), [0xff5f8a, 0xffe14d, 0xffffff, 0xb06bff][i], [0.15 + (i % 2) * 0.42, 1.55, (i > 1 ? 0.3 : -0.2)]), stange(0.03, 0.3, 0x2f9a4a, [0.15 + (i % 2) * 0.42, 1.38, (i > 1 ? 0.3 : -0.2)])]), achsen()];
const PAAR = [[0x3f8cff, 0xffffff], [0xffb52e, 0x7a4cff], [0x35c27a, 0xffffff], [0xff7cc0, 0xffffff], [0x8a5cff, 0xffd23f], [0xff5d3b, 0xfff1d8]];
function Ringbahn(d, s) {
  neueSaat(41); const gold = s >= 9, endlos = s >= 10, TAKT = 6.2, je = 0.29;
  // Gleis: Schwellen und zwei Schienen
  d.um.dreht(b => {
    b.matt(reihe(52, (i, a) => amGleis([t(kasten(0.22, 0.12, 1.4), 0x9c6b42)], a, WG, 0))); (gold ? b.glanz : b.matt).call(b, [-0.21, 0.21].map(x => t(new THREE.TorusGeometry(GR + x, 0.035, 3, 46), gold ? 0xffc21f : 0xe8eeff, [0, 0.05, 0], [PI / 2, 0, 0])));
    // 3: Bahnhof mit Dach und Uhr, der Zug fährt hindurch
    if (s >= 3) b.matt(amGleis([t(kasten(3.0, 0.2, 0.9), 0xd9ccff, [0, 0.2, 1.15]), t(kasten(3.0, 0.2, 0.9), 0xd9ccff, [0, 0.2, -1.15]), [-1.3, 1.3].flatMap(x => [-1.35, 1.35].map(w => t(Rohr(0.09, 0.09, 2.5, 5), 0xffffff, [x, 1.4, w]))), t(kasten(3.4, 0.16, 1.7), 0xe8344e, [0, 2.86, 0.72], [0.32, 0, 0]), t(kasten(3.4, 0.16, 1.7), 0xe8344e, [0, 2.86, -0.72], [-0.32, 0, 0]), t(Rohr(0.42, 0.42, 0.16, 12), 0xffc928, [0, 3.3, 1.0], [PI / 2, 0, 0]), scheibe(0.33, 0xffffff, [0, 3.3, 1.09], [0, 0, 0], 10), t(kasten(0.05, 0.25, 0.03), 0x2b2844, [0, 3.4, 1.11]), t(kasten(0.2, 0.05, 0.03), 0x2b2844, [0.08, 3.3, 1.11])], 0.78, 0.4));
    // 5: Tunnel durch einen kleinen Berg
    if (s >= 5) b.matt(amGleis([t(new THREE.CylinderGeometry(1.75, 2.15, 2.3, 9, 1, true, -PI / 2, PI), m => m.y > 1.5 ? 0xffffff : m.y > 0.7 ? 0x9a8fc4 : 0x6fcf5a, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0.06), reihe(9, i => { const a = (i + 0.5) / 9 * PI; return t(kasten(2.7, 0.85, 0.75), i > 2 && i < 6 ? 0xffffff : i > 1 && i < 7 ? 0xa79cd0 : 0x6fcf5a, [0, Math.sin(a) * 1.95 + 0.2, Math.cos(a) * 1.6], [a - PI / 2 + PI, 0, 0], [1, 1, 1], 0.06); }).slice(0), t(Kegel(0.75, 0.9, 6), 0xffffff, [0.3, 2.9, 0], [0, 0, 0], [1.4, 1, 1], 0.08), [-1.4, 1.4].map(x => t(new THREE.TorusGeometry(1.42, 0.16, 4, 9, PI), 0xffd23f, [x, 0.2, 0], [0, PI / 2, 0]))].slice(1), -0.98));
    // 7: Looping
    if (s >= 7) b.matt(amGleis([t(new THREE.TorusGeometry(2.6, 0.13, 3, 24), 0xff4fd8, [0, 2.8, -0.42]), t(new THREE.TorusGeometry(2.6, 0.13, 3, 24), 0xff4fd8, [0, 2.8, 0.42]), reihe(18, (i, a) => t(kasten(0.2, 0.14, 1.15), 0xffffff, [Math.cos(a) * 2.6, 2.8 + Math.sin(a) * 2.6, 0], [0, 0, a + PI / 2]))], -0.2));
  }, [0, -0.15, 0], (o) => { o.rotation.set(NEIG, 0, ROLL, 'XZY'); });
  // Der Zug: 2 zwei Wagen, 4 Partywagen, 6 Gartenwagen, 8 ein zweiter Zug gegenüber, 10 Wagen rundherum
  const zug = (b, a0, lok, wagen) => { (gold ? b.glanz : b.matt).call(b, amGleis(lok, a0)); wagen.forEach((w, i) => b.matt(amGleis(w, a0 - (i + 1) * je + 0.03))); };
  const wagen = [...(s >= 2 ? [waggon(...PAAR[0]), waggon(...PAAR[1])] : []), ...(s >= 4 ? [partywagen] : []), ...(s >= 6 ? [gartenwagen] : [])], fahrt = (o, T) => { const u = umlauf(T - 3.5, TAKT) * TAU; o.rotation.set(NEIG, u - 0.7 * Math.sin(u), ROLL, 'XZY'); };          // Vorne fährt der Zug langsam, hinter dem Planeten schnell. Ganz vorne ist die Lok nach 3,5 und nach 9,7 Sekunden: im Geschenkregen, solange sie neu ist, und beim großen Auftritt, wenn das Huhn „Alles einsteigen“ ruft
  d.um.dreht(b => { if (!endlos) { zug(b, 0, lokomotive(gold ? 0xffc21f : 0xe8344e, gold ? 0xe89a10 : 0x8a1f35, gold), wagen); if (s >= 8) zug(b, 1.95, lokomotive(gold ? 0xffc21f : 0x3f8cff, gold ? 0xe89a10 : 0x1f4a9a, gold), [waggon(...PAAR[3]), waggon(...PAAR[4]), waggon(...PAAR[2])]); } else zug(b, 0, lokomotive(0xffc21f, 0xe89a10, true), [...wagen, ...reihe(16, i => i === 7 ? gartenwagen : waggon(...PAAR[(i + 2) % 6], false))]);
    if (s >= 4) b.licht(amGleis([reihe(8, i => t(Kugel(0.13, 0), [0xffe14d, 0x35e8ff, 0x7bff9a, 0xffffff][i % 4], [-1.05 + i * 0.3, 2.56, 0.5])), t(Kugel(0.27, 1), 0xffffff, [0, 2.1, 0.1])], -3 * je + 0.03)); }, [0, -0.15, 0], fahrt);
  // Dampf aus dem Schornstein
  for (let i = 0; i < 2; i++) d.um.dreht(b => b.glas(amGleis([t(Kugel(0.6, 1), gold ? 0xfff0a8 : 0xffffff, [0.8, 2.6, 0])], 0)), [0, -0.15, 0], (o, T) => { const u = umlauf(T, 1.4, i / 2); fahrt(o, T); o.rotation.y -= u * 0.2; o.position.y = -0.15 + u * 0.75; o.visible = u < 0.85; });
  // Einzelner Wagen im Looping
  if (s >= 7) d.um.dreht(b => { b.dreht(c => c.matt(t(kasten(1.3, 0.5, 0.85), 0x35e8ff, [0, -2.2, 0]), t(kasten(1.35, 0.12, 0.9), 0xffd23f, [0, -1.92, 0]), bewege(kueckchen().flat(3), [0, -2.05, 0], [0, 0.6, 0], 0.62)), [Math.sin(-0.2) * GR, 0.06 + 2.8 * WG, Math.cos(-0.2) * GR], (o, T) => { o.rotation.set(0, -0.2, T * 2.4, 'YZX'); o.scale.setScalar(WG); }); }, [0, -0.15, 0], (o) => { o.rotation.set(NEIG, 0, ROLL, 'XZY'); });
  if (gold) d.um.dreht(b => b.licht(reihe(9, (i, a) => amGleis([funkel(0.55, 0xfffbe0, [0, 1.6, 0.8], i)], a * 0.32 - 0.9))), [0, -0.15, 0], (o, T) => { fahrt(o, T); o.visible = Math.sin(T * 5) > -0.4; });
}

// ---------- Flamingo-Schwimmring ----------
const FR = 3.28, FD = 0.72, FY = -1.35, ROSA = 0xff8fc0, amRing = (teile, a, g = 1, hoch = FD * 0.92, r = FR) => bewege(teile.flat(4), [Math.sin(a) * r, hoch, Math.cos(a) * r], [0, a, 0], g);
// Flamingokopf mit Hals, schaut nach +z, steht auf y = 0, etwa 3,4 hoch
const flamingo = (gold, f = ROSA) => [linie([[0, -0.3, 0], [0, 0.7, 0.62], [0, 1.6, 0.35], [0, 2.4, -0.28], [0, 3.05, 0.05], [0, 3.15, 0.5]], 0.34, f, 13, 7), t(Kugel(0.55, 1), 0xff9fca, [0, 3.18, 0.62], [0, 0, 0], [0.92, 0.9, 1.1]), t(Kegel(0.27, 0.62, 6), gold ? 0xffd75e : 0xffffff, [0, 2.98, 1.3], [1.9, 0, 0]), t(Kegel(0.22, 0.5, 6), 0x2b2844, [0, 2.62, 1.55], [2.8, 0, 0]), [-1, 1].map(q => [t(Kugel(0.16, 0), 0xffffff, [q * 0.42, 3.32, 0.88], [0, 0, 0], [0.6, 1, 1]), t(Kugel(0.09, 0), 0x1b1740, [q * 0.5, 3.32, 0.94])])];
const flamingokrone = [t(new THREE.CylinderGeometry(0.42, 0.36, 0.26, 8, 1, true), 0xffc21f, [0, 3.78, 0.5], [-0.12, 0, 0]), reihe(6, (i, a) => [zacke(0.13, 0.34, 0xffd75e, [Math.cos(a) * 0.4, 4.05, 0.47 + Math.sin(a) * 0.4], [0, 0, 0], 4), t(Kugel(0.07, 0), [0xff4f8b, 0x35e8ff][i % 2], [Math.cos(a) * 0.4, 4.27, 0.45 + Math.sin(a) * 0.4])])];
const schirm = (a, b) => [stange(0.045, 1.5, 0xfff1d8, [0, 0.75, 0], [0, 0, 0], 4), reihe(8, (i, w) => t(new THREE.ConeGeometry(0.85, 0.42, 1, 1, true, w, TAU / 8), i % 2 ? a : b, [0, 1.55, 0]))];
const wasserball = r => t(Kugel(r, 2), m => [0xffffff, 0xff5d3b, 0xffffff, 0x3f8cff, 0xffffff, 0xffd23f][Math.floor((Math.atan2(m.z, m.x) / TAU + 1) * 6) % 6]);
function Flamingo(d, s) {
  neueSaat(52); const gold = s >= 9, HA = 0.8, wiege = (o, T) => { o.position.y = FY + Math.sin(T * 1.1) * 0.1; o.rotation.set(0.1 + Math.sin(T * 0.9) * 0.025, 0, Math.sin(T * 0.7) * 0.035); };
  d.um.dreht(b => {
    b.matt(t(new THREE.TorusGeometry(FR, FD, 8, 30), m => Math.floor((Math.atan2(m.x, m.z) / TAU + 1) * 8 + 0.25) % 2 ? s === 1 ? 0xffffff : 0xffb0d2 : ROSA, [0, 0, 0], [PI / 2, 0, 0], [1, 1, 0.9], 0.02));
    // 2: Kopf und Hals, 3: Flügel und Schwanz, 9: Krone
    if (s >= 2) b.matt(amRing(flamingo(gold), HA, 1.02, 0.25, FR + 0.1)); if (gold) b.glanz(amRing(flamingokrone, HA, 1.02, 0.25, FR + 0.1), amRing([t(Reif(0.44, 0.12, 9), 0xffc21f, [0, 1.75, 0.22], [PI / 2 - 0.5, 0, 0])], HA, 1.02, 0.25, FR + 0.1));
    if (s >= 3) b.matt([-0.78, 2.2].map(a => amRing(reihe(4, i => t(Kugel(1, 1), [0xffb0d2, 0xff6fae, 0xffd0e4, 0xff8fc0][i], [-0.25 - i * 0.3, -0.18 + i * 0.36, -i * 0.05], [0.2, 0, 0.3 - i * 0.26], [1.15 - i * 0.1, 0.27, 0.32])), a, 1, 0, FR + FD * 0.95)), amRing([0, 1, 2].map(i => t(Kugel(0.5, 0), i % 2 ? 0xff6fae : 0xffb0d2, [-0.3 * i, 0.2 + i * 0.35, 0], [0, 0, 0.5], [0.5, 1.2, 0.5])), -2.3, 1.1));
    // 5: zwei Sonnenschirme, darunter liegen Küken
    if (s >= 5) b.matt(amRing(schirm(0xffffff, 0x35c2ff), -0.55), amRing(schirm(0xffffff, 0xffb52e), 0.25, 0.95), amRing([kueckchen()], -0.4, 0.42, FD * 0.85), amRing([kueckchen()], 0.42, 0.4, FD * 0.85));
    // 6: Rutsche von links oben in den Ring
    if (s >= 6) { const p = [[-3.45, 4.3, 0.4], [-3.75, 3.5, 1.3], [-3.3, 2.7, 2.2], [-2.35, 1.9, 2.75], [-1.75, 1.2, 3.1], [-1.55, 0.72, 3.55]], k = new THREE.CatmullRomCurve3(p.map(x => V(...x))), R = []; const n = 16, quer = i => { const u = i / n, m = k.getPoint(u), v = k.getTangent(u), w = V(0, 1, 0).cross(v).normalize(), h = v.clone().cross(w); return [m.clone().addScaledVector(w, -0.42).addScaledVector(h, 0.22), m.clone().addScaledVector(w, -0.26), m.clone().addScaledVector(w, 0.26), m.clone().addScaledVector(w, 0.42).addScaledVector(h, 0.22)].map(x => x.toArray()); }; for (let i = 0; i < n; i++) { const a = quer(i), c = quer(i + 1); for (let j = 0; j < 3; j++) R.push([j === 1 ? 0x8fe6ff : 0xffd23f, [a[j], a[j + 1], c[j + 1]], [a[j], c[j + 1], c[j]]]); } b.matt([0x8fe6ff, 0xffd23f].map(f => t(Dreiecke(R.filter(x => x[0] === f).flatMap(x => x.slice(1))), f)), [[-3.45, 4.2, 0.4], [-3.4, 2.7, 2.1]].map(([x, y, w]) => strebe([x, y, w], [x * 0.92, 0.4, w * 0.95], 0.07, 0xffffff, 5)), t(kasten(0.9, 0.1, 0.8), 0xff5d3b, [-3.4, 4.32, 0.05])); }
    // 7: Lichterkette rundherum und am Hals
    if (s >= 7) b.licht(reihe(26, (i, a) => t(new THREE.SphereGeometry(0.13, 5, 3), [0xfff3a0, 0x7bffea, 0xffffff][i % 3], [Math.sin(a) * (FR + FD * 0.86), 0.28 + (i % 2) * 0.1, Math.cos(a) * (FR + FD * 0.86)])), amRing(reihe(7, i => t(new THREE.SphereGeometry(0.11, 5, 3), [0xfff3a0, 0x7bffea][i % 2], [i % 2 ? 0.34 : -0.34, 0.5 + i * 0.36, [0.75, 0.85, 0.72, 0.45, 0.12, 0.05, 0.12][i]])), HA, 1.02, 0.25, FR + 0.1));
  }, [0, FY, 0], wiege);
  if (s >= 6) d.um.dreht(b => b.matt(bewege(kueckchen().flat(3), [0, 0, 0], [0, 0.6, 0], 0.4)), [0, 0, 0], (o, T) => { const u = umlauf(T, 3.6, 0.05), v = klemm(u / 0.62), k = [[-3.45, 4.3, 0.4], [-3.75, 3.5, 1.3], [-3.3, 2.7, 2.2], [-2.35, 1.9, 2.75], [-1.75, 1.2, 3.1], [-1.55, 0.72, 3.55]], i = Math.min(4, Math.floor(v * 5)), f = v * 5 - i, sprung = klemm((u - 0.62) / 0.22); o.position.set(misch(k[i][0], k[i + 1][0], f) + sprung * 0.7, FY + misch(k[i][1], k[i + 1][1], f) + 0.05 + 4 * sprung * (1 - sprung) * 0.9 - sprung * 0.5, misch(k[i][2], k[i + 1][2], f) + sprung * 0.4); o.rotation.z = -sprung * TAU; o.visible = u < 0.85; });
  // 4: Wasserbälle hüpfen auf dem Ring
  if (s >= 4) for (const [i, a] of [[0, -0.95], [1, 1.75]].slice(0, s >= 8 ? 2 : 1).concat([[2, -2.2]])) d.um.dreht(b => b.matt(wasserball(i === 2 ? 0.5 : 0.62)), [0, 0, 0], (o, T) => { const h = Math.abs(Math.sin(T * 2.1 + i * 1.3)); o.position.set(Math.sin(a) * (FR + 0.1), FY + FD + 0.5 + h * 1.15, Math.cos(a) * (FR + 0.1)); o.rotation.set(T * 1.2, 0, T * 1.7 + i); });
  // 8: Drei Flamingoküken schwimmen hinterher
  if (s >= 8) d.um.dreht(b => b.matt(reihe(3, i => amRing([t(new THREE.TorusGeometry(0.62, 0.24, 6, 12), 0xffc4de, [0, 0, 0], [PI / 2, 0, 0]), bewege(flamingo(gold, 0xffb0d2).flat(3), [0, 0.05, 0.5], [0, 0, 0], 0.42)], -0.25 + i * 0.36, 0.72, -0.62, FR + 1.0))), [0, FY, 0], (o, T) => { o.position.y = FY + Math.sin(T * 1.6 + 1) * 0.08; o.rotation.set(0.1, Math.sin(T * 0.45) * 0.55, 0); });
  // 10: Rundherum ein Pool, die Wellen laufen
  if (s >= 10) { d.um.dreht(b => b.glas(t(new THREE.RingGeometry(2.5, 6.2, 32, 3), m => { const r = Math.hypot(m.x, m.z); return r < 3.9 ? 0x35b8ff : r < 5 ? 0x4fc8ff : 0x7fdcff; }, [0, 0, 0], [-PI / 2, 0, 0], [1, 1, 1], 0.06)), [0, FY - 0.22, 0], (o, T) => { o.position.y = FY - 0.22 + Math.sin(T * 1.3) * 0.07; o.rotation.set(0.1, T * 0.05, 0, 'XZY'); });
    for (const i of [0, 1, 2]) d.um.dreht(b => b.licht(t(new THREE.RingGeometry(4.15, 4.27, 30, 1), 0xffffff, [0, 0, 0], [-PI / 2, 0, 0])), [0, 0, 0], (o, T) => { const u = umlauf(T, 4.5, i / 3); o.position.y = FY - 0.17; o.rotation.set(0.1, 0, 0); o.scale.setScalar(0.98 + u * 0.42); o.visible = u < 0.92; }); }
}

export const DINGE = { 'Meteor-Magnet': Magnet, Ringbahn, 'Flamingo-Schwimmring': Flamingo };
