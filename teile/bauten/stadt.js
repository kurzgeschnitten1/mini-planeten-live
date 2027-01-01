// Die eigene Stadt: wächst mit STADT in 20 Schritten vom ersten Haus zur goldenen Großstadt und steht immer an ihrem festen Platz.
// Anders als die anderen Bauten ist sie in den Maßen des Planeten gebaut (massVon ist 1): Der Boden unter ihr ist eine Kugel mit Halbmesser 3, ihre Mitte liegt bei 0/-3/0.
// Winkel in Grad: 0 ist vorn bei der Kamera, 90 rechts, 180 hinten. Hohes steht hinten, Flaches vorn, so verdeckt nichts das andere.
import { THREE, PI, t, kopie, bewege, Kugel, Rohr, Kegel, Kiste, Reif, Stern, Dreiecke } from '../bausteine.js';
import { kasten } from '../grundlagen.js';
import { AN } from '../bausatz.js';
import { weich } from '../huhn.js';
import { ROT, GELB, WEISS, ORANGE, DUNKEL, BLAU, TUERKIS, ROSA, CREME, AUGE, reihe, offen, ball, scheibe, stab, runde, qualm, wolke } from './hilfe.js';

const RAD = PI / 180, HOCH = 0.15, SCHEIN = 0xffe27a, GRAS = 0x7ed056, PFLASTER = 0xd3d8ec, STRASSE = 0x5b5f85, GOLD = 0xffc21f, GLAS = 0x59dcee, LILA = 0x8a6cf0;          // HOCH: So dick ist das Pflaster, darunter verschwindet jeder Hügel
const M = () => new THREE.Matrix4();
// Lage in der Stadt: Winkel, Abstand von der Mitte, Drehung (0: schaut nach vorn zur Kamera), Größe, Höhe über dem Pflaster
const lage = (grad, r, dreh = 0, g = 1, hoch = 0) => M().makeTranslation(0, -3, 0).multiply(M().makeRotationY(grad * RAD)).multiply(M().makeRotationX(r / 3)).multiply(M().makeTranslation(0, 3 + HOCH + hoch, 0)).multiply(M().makeRotationY((dreh - grad) * RAD)).multiply(M().makeScale(g, g, g));
const hin = (teile, wo) => { const m = lage(...wo); return [teile].flat(9).filter(Boolean).map(x => kopie(x, m)); };
// Etwas mit beweglichen Teilen an dieser Stelle. bau(c) füllt es in seinen eigenen Maßen
const dort = (b, wo, bau) => { const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); lage(...wo).decompose(p, q, s); b.dreht(bau, p.toArray(), o => { o.quaternion.copy(q); o.scale.copy(s); }); };
// Fährt oder fliegt im Kreis um die Stadtmitte: Der Boden ist rund, darum reicht eine Drehung. tempo: Umdrehungen je Minute, plus ist vorn nach rechts
const imKreis = (b, wo, tempo, bau, lauf) => b.dreht(c => { const m = f => (...x) => c[f](hin(x, wo)); bau({ matt: m('matt'), glanz: m('glanz'), licht: m('licht'), schein: m('schein'), dreht: (...x) => dort(c, wo, d => d.dreht(...x)) }); }, [0, 0, 0], (o, T) => { o.rotation.y = (T - AN) * tempo * PI / 30; lauf?.(o, T); });
// Flache Formen auf die Kugel legen
const kugelig = (g, hoch) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), w = p.getZ(i), r = Math.hypot(x, w) || 1e-6, q = 3 + HOCH + hoch + p.getY(i); p.setXYZ(i, x / r * Math.sin(r / 3) * q, Math.cos(r / 3) * q - 3, w / r * Math.sin(r / 3) * q); } return g; };
const ring = (r1, r2, farbe, hoch = 0.012, von = 0, bis = 360, n = Math.max(1, Math.round((bis - von) / 10))) => t(kugelig(new THREE.RingGeometry(r1, r2, n, 1, (von - 90) * RAD, (bis - von) * RAD).rotateX(-PI / 2), hoch), farbe);
const platte = (P, farbe) => t(new THREE.LatheGeometry([0, 0.5, 0.78, P * 0.5 + 0.39, P].map(r => [Math.sin(r / 3) * (3 + HOCH), Math.cos(r / 3) * (3 + HOCH) - 3]).concat([[Math.sin(P / 3 * 1.05) * 2.72, Math.cos(P / 3 * 1.05) * 2.72 - 3]]).reverse().map(q => new THREE.Vector2(...q)), 32), farbe);
const flach = (w, h) => new THREE.PlaneGeometry(w, h);
const sattel = (w, h, d) => { const a = w / 2, c = d / 2, A = [-a, 0, c], B = [a, 0, c], C = [a, 0, -c], D = [-a, 0, -c], E = [-a, h, 0], F = [a, h, 0]; return Dreiecke([A, B, F, A, F, E, C, D, E, C, E, F, D, A, E, B, C, F]); };
// Herz aus wenigen Dreiecken, 2 breit und 2 hoch, Mitte bei 0
const herz = (f, g, tief) => [-1, 1].map(q => t(new THREE.CylinderGeometry(0.56, 0.56, tief / g, 10), f, [q * 0.44 * g, 0.36 * g, 0], [PI / 2, 0, 0], [g, g, g])).concat(t(Dreiecke([[-0.93, 0.16, 0.5], [0.93, 0.16, 0.5], [0, -0.95, 0.5], [-0.93, 0.16, -0.5], [0.93, 0.16, -0.5], [0, -0.95, -0.5]]), f, [0, 0, 0], [0, 0, 0], [g, g, tief]));
// Fenster an drei Seiten (vorn, rechts, links), n mal m je Seite. Ein paar sind dunkel
const fenster = (B, T, y0, y1, n, m, { f = SCHEIN, breit = 0.56, hoch = 0.56, saat = 3 } = {}) => {
  const an = [], aus = []; for (const k of [0, 1, 3]) { const w = (k % 2 ? T : B) * 0.92, d = (k % 2 ? B : T) / 2 + 0.006; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const dunkel = (i * 7 + j * 5 + k * 3 + saat) % 6 === 0; (dunkel ? aus : an).push(t(flach(w / n * breit, (y1 - y0) / m * hoch), dunkel ? DUNKEL : f, [((i + 0.5) / n - 0.5) * w, y0 + (j + 0.5) / m * (y1 - y0), d]).rotateY(k * PI / 2)); } } return { an, aus };
};
const mitFenstern = (b, wo, teile, ...f) => { const x = fenster(...f); b.matt(hin([teile, x.aus], wo)); b.licht(hin(x.an, wo)); };

// ---------- Was in der Stadt steht ----------
const haus = (b, wo, wand, dach) => { b.matt(hin([t(kasten(0.3, 0.2, 0.26), wand, [0, 0.1, 0]), t(sattel(0.38, 0.18, 0.35), dach, [0, 0.195, 0]), t(kasten(0.075, 0.13, 0.02), 0x7a4a2b, [0.07, 0.065, 0.132]), t(kasten(0.055, 0.16, 0.055), 0xe9e4f2, [0.09, 0.32, -0.05])], wo)); b.licht(hin([t(flach(0.085, 0.08), SCHEIN, [-0.065, 0.11, 0.134]), t(flach(0.1, 0.08), SCHEIN, [0.153, 0.11, 0], [0, PI / 2, 0])], wo)); };
const baum = (wo, f = 0x35a857) => hin([t(Rohr(0.018, 0.025, 0.1, 5), 0x8a5a34, [0, 0.05, 0]), t(Kugel(0.095, 0), f, [0, 0.17, 0], [0.3, 0.5, 0], [1, 1.12, 1])], wo);
const laterne = (b, wo) => { b.matt(hin([t(offen(0.012, 0.018, 0.27, 5), DUNKEL, [0, 0.135, 0])], wo)); b.licht(hin([t(Kugel(0.048, 0), 0xfff0a8, [0, 0.3, 0])], wo)); b.schein(hin([t(Kugel(0.11, 0), 0xffc94a, [0, 0.3, 0])], wo)); };
const brunnen = (b, wo) => {
  b.matt(hin([t(offen(0.19, 0.21, 0.08, 12), WEISS, [0, 0.04, 0]), t(Reif(0.19, 0.022, 14), WEISS, [0, 0.08, 0], [PI / 2, 0, 0]), t(scheibe(0.185, 12), 0x3fb9ff, [0, 0.062, 0], [-PI / 2, 0, 0]), t(Rohr(0.03, 0.05, 0.16, 7), WEISS, [0, 0.1, 0]), t(Rohr(0.09, 0.03, 0.03, 9), WEISS, [0, 0.185, 0])], wo));
  dort(b, wo, c => { for (let i = 0; i < 6; i++) c.dreht(k => k.licht(t(Kugel(0.03, 0), 0xc9efff)), [0, 0.2, 0], (o, T) => { const u = runde(T, 1.3, i * 0.37 % 1), a = i * 1.05; o.position.set(Math.cos(a) * 0.13 * u, 0.2 + 0.62 * u - 0.72 * u * u, Math.sin(a) * 0.13 * u); }); c.dreht(k => k.licht(t(Kegel(0.035, 0.16, 6), 0xe6f8ff, [0, 0.08, 0])), [0, 0.2, 0], (o, T) => { o.scale.y = 1 + 0.22 * Math.sin(T * 6); }); });
};
const rathaus = (b, wo, dach) => {
  b.matt(hin([t(kasten(0.5, 0.24, 0.22), CREME, [0, 0.16, 0]), t(kasten(0.58, 0.05, 0.32), WEISS, [0, 0.025, 0.02]), reihe(4, i => [t(kasten(0.034, 0.2, 0.034), WEISS, [-0.18 + i * 0.12, 0.15, 0.135])]), t(kasten(0.23, 0.6, 0.2), CREME, [0, 0.36, -0.03]), t(kasten(0.27, 0.035, 0.24), WEISS, [0, 0.665, -0.03])], wo));
  (dach === GOLD ? b.glanz : b.matt).call(b, hin([t(sattel(0.58, 0.14, 0.34), dach, [0, 0.28, 0.01]), t(Kegel(0.19, 0.24, 4), dach, [0, 0.8, -0.03], [0, PI / 4, 0])], wo)); b.glanz(hin([t(Kugel(0.036, 0), GOLD, [0, 0.95, -0.03]), t(Reif(0.092, 0.014, 14), GOLD, [0, 0.55, 0.075])], wo)); b.licht(hin([t(scheibe(0.088, 14), 0xffffff, [0, 0.55, 0.076]), [-0.12, 0, 0.12].map(x => t(flach(0.055, 0.1), SCHEIN, [x, 0.16, 0.112]))], wo));
  dort(b, wo, c => { for (const [l, d, v] of [[0.07, 0.014, 0.9], [0.048, 0.02, 0.075]]) c.dreht(k => k.licht(t(kasten(d, l, 0.006), AUGE, [0, l / 2, 0])), [0, 0.55, 0.084], (o, T) => { o.rotation.z = -T * v; }); });
};
const auto = (f, dach = 0xeaf6ff) => [t(Kiste(0.21, 0.065, 0.105, 0.03), f, [0, 0.055, 0]), t(kasten(0.1, 0.05, 0.088), dach, [-0.012, 0.108, 0])], lampen = [t(kasten(0.012, 0.022, 0.08), 0xfff6c0, [0.106, 0.058, 0])];
const schule = (b, wo) => {
  b.matt(hin([t(kasten(0.44, 0.2, 0.24), 0xffcf4a, [0, 0.1, 0]), t(sattel(0.51, 0.13, 0.31), ROT, [0, 0.195, 0]), t(kasten(0.17, 0.36, 0.16), 0xffcf4a, [0, 0.18, 0.05]), t(kasten(0.085, 0.13, 0.02), 0x3f6fe0, [0, 0.065, 0.132]), [-1, 1].flatMap(q => [-1, 1].map(p => t(kasten(0.024, 0.17, 0.024), WEISS, [q * 0.07, 0.44, 0.05 + p * 0.065]))), t(Kegel(0.15, 0.15, 4), ROT, [0, 0.6, 0.05], [0, PI / 4, 0])], wo)); b.licht(hin([-0.16, 0.16].map(x => t(flach(0.08, 0.085), SCHEIN, [x, 0.11, 0.124])), wo));
  dort(b, wo, c => c.dreht(k => k.glanz(t(offen(0.022, 0.058, 0.09, 8), GOLD, [0, -0.055, 0]), t(Kugel(0.02, 0), 0xb97a12, [0, -0.1, 0])), [0, 0.525, 0.05], (o, T) => { o.rotation.z = Math.sin(T * 4.4) * 0.5 * Math.max(0, Math.sin(T * 0.7) + 0.35); }));
};
const park = b => {
  b.matt(ring(0.83, 1.21, 0x4fb53d, 0.02, -10, 38, 6), hin([t(Rohr(0.2, 0.21, 0.02, 14), 0xffe9b0), t(scheibe(0.175, 14), 0x2fb4ff, [0, 0.014, 0], [-PI / 2, 0, 0])], [14, 1.02, 0, 1, 0.024]), baum([-6, 1.08, 0, 1.45]), baum([33, 1.1, 0, 1.6], 0x8fe04a), baum([34, 0.9, 0, 1.2]));
  for (const i of [0, 1]) dort(b, [14, 1.02, 0, 1.35, 0.05], c => c.dreht(k => k.matt(bewege([t(Kugel(0.032, 0), 0xffffff, [0, 0.018, 0], [0, 0, 0], [1.4, 0.8, 0.9]), t(Kugel(0.02, 0), 0xffffff, [0.038, 0.055, 0]), t(Kegel(0.011, 0.03, 4), ORANGE, [0.064, 0.053, 0], [0, 0, -PI / 2])], [0, 0, 0.082])), [0, 0, 0], (o, T) => { o.rotation.y = T * 0.5 + i * PI; }));
};
const block = (b, wo, f, h, m) => mitFenstern(b, wo, [t(kasten(0.28, h, 0.26), f, [0, h / 2, 0]), t(kasten(0.31, 0.035, 0.29), WEISS, [0, h + 0.017, 0]), t(kasten(0.09, 0.07, 0.09), 0xb9bfd6, [0.06, h + 0.065, -0.05])], 0.28, 0.26, 0.05, h - 0.02, 3, m);
const kaufhaus = (b, wo, neon) => {
  mitFenstern(b, wo, [t(kasten(0.46, 0.34, 0.3), ROSA, [0, 0.17, 0]), t(kasten(0.5, 0.04, 0.34), WEISS, [0, 0.355, 0]), reihe(6, i => [t(kasten(0.077, 0.02, 0.1), i % 2 ? WEISS : ROT, [-0.193 + i * 0.077, 0.155, 0.185], [0.5, 0, 0])])], 0.46, 0.3, 0.19, 0.33, 4, 1, { breit: 0.7, hoch: 0.7, saat: 1 }); b.licht(hin([-0.12, 0.12].map(x => t(flach(0.18, 0.1), 0xfff0b0, [x, 0.065, 0.154])), wo));
  dort(b, wo, c => c.dreht(k => { k.matt(t(kasten(0.2, 0.2, 0.09), GELB, [0, 0.12, 0]), bewege(herz(ROT, 0.072, 0.12), [0, 0.115, 0])); k.matt(t(new THREE.TorusGeometry(0.055, 0.013, 4, 8, PI), WEISS, [0, 0.22, 0])); if (neon) k.licht(t(Reif(0.2, 0.018, 18), 0xff5fd0, [0, 0.13, 0])); }, [0, 0.38, 0], (o, T) => { o.rotation.y = Math.sin(T * 0.8) * 0.7; }));
};
const hochhaus = (b, wo, h) => mitFenstern(b, wo, [t(kasten(0.3, h, 0.28), BLAU, [0, h / 2, 0]), [-0.15, 0.15].map(x => t(kasten(0.03, h + 0.03, 0.3), WEISS, [x, h / 2, 0])), t(kasten(0.33, 0.045, 0.31), WEISS, [0, h, 0]), t(kasten(0.36, 0.08, 0.34), 0x2b57c8, [0, 0.04, 0])], 0.27, 0.28, 0.12, h - 0.04, 3, Math.round(h * 7), { saat: 2 });
const kran = (b, wo, h) => dort(b, wo, c => { c.matt(t(kasten(0.05, 0.42, 0.05), GELB, [0, h + 0.2, 0])); c.dreht(k => { k.matt(t(kasten(0.86, 0.042, 0.05), GELB, [0.2, 0, 0]), t(kasten(0.12, 0.1, 0.09), 0x6b7096, [-0.2, -0.045, 0]), t(kasten(0.09, 0.09, 0.09), ORANGE, [0.03, -0.06, 0]), stab([0, 0.13, 0], [0.6, 0.02, 0], 0.008, DUNKEL, 3), stab([0, 0.13, 0], [-0.22, 0.02, 0], 0.008, DUNKEL, 3), t(kasten(0.03, 0.14, 0.03), GELB, [0, 0.07, 0])); k.dreht(l => l.matt(t(kasten(0.008, 1, 0.008), DUNKEL, [0, -0.5, 0])), [0.5, 0, 0], (o, T) => { o.scale.y = 0.24 + 0.14 * Math.sin(T * 0.9); }); k.dreht(l => l.matt(t(kasten(0.15, 0.08, 0.11), ROT)), [0.5, -0.3, 0], (o, T) => { o.position.y = -0.28 - 0.14 * Math.sin(T * 0.9); }); }, [0, h + 0.42, 0], (o, T) => { o.rotation.y = Math.sin(T * 0.35) * 0.9 - 0.25; }); });
const bahnring = b => {
  const r = [1.14, 1.27], y = 0.26, eck = [[r[1], y - 0.075], [r[1], y], [r[0], y]].map(([a, h]) => new THREE.Vector2(Math.sin(a / 3) * (3 + HOCH + h), Math.cos(a / 3) * (3 + HOCH + h) - 3));
  b.matt(t(new THREE.LatheGeometry(eck, 36), m => Math.hypot(m.x, m.z) > Math.sin(r[1] / 3) * (3 + HOCH + y) - 0.02 ? ORANGE : WEISS), ring(1.185, 1.225, ORANGE, y + 0.006), reihe(10, i => hin([t(kasten(0.05, 0.36, 0.05), 0xfff3e0, [0, 0.03, 0])], [i * 36 + 14, 1.2, i * 36 + 14])));
};
const zug = (c, f, streifen) => { c.matt(t(Kiste(0.24, 0.11, 0.1, 0.035), f, [0, 0.07, 0]), t(kasten(0.236, 0.022, 0.104), streifen, [0, 0.036, 0])); c.licht([-0.07, 0, 0.07].flatMap(x => [-1, 1].map(q => t(flach(0.05, 0.036), SCHEIN, [x, 0.086, q * 0.0515])))); };
const heli = (b, wo) => imKreis(b, wo, 3.4, c => { c.matt(t(ball(0.1, 8, 5), 0xffb800, [0, 0, 0], [0, 0, 0], [1.3, 0.95, 0.95]), t(kasten(0.22, 0.035, 0.035), 0xffb800, [-0.2, 0.02, 0]), t(kasten(0.05, 0.1, 0.014), ROT, [-0.3, 0.05, 0]), [-1, 1].flatMap(q => [t(kasten(0.2, 0.014, 0.014), DUNKEL, [0, -0.12, q * 0.06]), t(kasten(0.014, 0.05, 0.014), DUNKEL, [0.03, -0.1, q * 0.055])]), t(offen(0.012, 0.012, 0.06, 4), DUNKEL, [0, 0.11, 0])); c.glanz(t(ball(0.075, 7, 5), 0xbfefff, [0.07, 0.025, 0])); c.dreht(k => k.matt(t(kasten(0.5, 0.01, 0.034), WEISS), t(kasten(0.034, 0.01, 0.5), WEISS)), [0, 0.145, 0], (o, T) => { o.rotation.y = T * 17; }); }, (o, T) => { o.position.y = Math.sin(T * 1.2) * 0.05; });
const wolkenkratzer = (b, wo, gold) => {
  const F = gold ? GOLD : LILA, l = [[0.38, 0, 0.72], [0.3, 0.72, 1.18], [0.22, 1.18, 1.52], [0.13, 1.52, 1.72]]; for (const [B, y0, y1] of l) { const f = fenster(B * 0.86, B, y0 + 0.05, y1 - 0.03, B > 0.25 ? 4 : B > 0.2 ? 3 : 1, Math.round((y1 - y0) * 9), { saat: Math.round(y0 * 9), f: gold ? 0xfff6cf : SCHEIN }); (gold ? b.glanz : b.matt).call(b, hin([t(kasten(B, y1 - y0, B), F, [0, (y0 + y1) / 2, 0])], wo)); b.matt(hin([f.aus, t(kasten(B + 0.035, 0.035, B + 0.035), WEISS, [0, y1, 0])], wo)); b.licht(hin(f.an, wo)); }
  b.glanz(hin([t(Kegel(0.05, 0.42, 6), gold ? GOLD : 0xdfe4ff, [0, 1.94, 0])], wo));
  dort(b, wo, c => { c.dreht(k => reihe(5, i => { const a = i * 1.257; k.matt(t(ball([0.11, 0.09, 0.1][i % 3], 7, 4), 0xffffff, [Math.cos(a) * 0.27, [0, 0.03, -0.02][i % 3], Math.sin(a) * 0.27], [0, a, 0], [1.25, 0.6, 1])); return []; }), [0, 1.27, 0], (o, T) => { o.rotation.y = T * 0.22; });
    if (gold) c.dreht(k => { k.licht(t(Stern(), 0xffe14d, [0, 0, 0], [0, 0, 0], [0.21, 0.21, 0.3])); k.schein(t(ball(0.3, 10, 6), 0xffa91f)); }, [0, 2.2, 0], (o, T) => { o.rotation.y = T * 0.9; o.scale.setScalar(1 + 0.06 * Math.sin(T * 3)); }); else c.dreht(k => k.licht(t(Kugel(0.04, 1), 0xff3b3b)), [0, 2.16, 0], (o, T) => { o.scale.setScalar(0.35 + 0.75 * (0.5 + 0.5 * Math.sin(T * 3))); }); });
};
const glasturm = (b, wo, h, f) => { const n = Math.round(h / 0.17); b.glanz(hin([reihe(n, i => [t(Rohr(0.155 - i * 0.005, 0.16 - i * 0.005, h / n * 0.93, 6), i % 2 ? f : 0xc4f6ff, [0, (i + 0.5) * h / n, 0], [0, i * 0.13, 0])]), t(Kegel(0.13, 0.2, 6), f, [0, h + 0.08, 0], [0, n * 0.13, 0])], wo)); b.licht(hin(reihe(Math.floor(n / 2), i => [t(offen(0.158 - i * 0.01, 0.158 - i * 0.01, 0.022, 6), 0xffffff, [0, (i * 2 + 1) * h / n, 0], [0, i * 0.26, 0])]), wo)); };
// Leuchtreklame: große Tafel am Hochhaus mit drei Bildern im Wechsel, eine Lichterkette am Wohnblock, zwei Scheinwerfer in den Himmel
const reklame = (b, h) => {
  dort(b, [160, 1.0, 0], c => { c.matt(t(kasten(0.4, 0.4, 0.04), AUGE, [0, h * 0.68, 0.17])); c.licht(t(kasten(0.43, 0.022, 0.05), 0xff5fd0, [0, h * 0.68 + 0.205, 0.17]), t(kasten(0.43, 0.022, 0.05), 0x35d6ff, [0, h * 0.68 - 0.205, 0.17])); [herz(0xff4f7b, 0.17, 0.03), t(Stern(), 0xffe14d, [0, 0, 0], [0, 0, 0], [0.16, 0.16, 0.03]), t(new THREE.OctahedronGeometry(1), 0x4df0c0, [0, 0, 0], [0, 0, 0], [0.13, 0.17, 0.03])].forEach((form, i) => c.dreht(k => k.licht(form), [0, h * 0.68, 0.205], (o, T) => { const u = runde(T, 6.6, -i / 3) * 3; o.visible = u < 1; o.scale.setScalar(Math.max(0.001, weich(0, 0.12, u) * (1 - weich(0.88, 1, u)) * (1 + 0.07 * Math.sin(T * 5)))); })); });
  dort(b, [-122, 1.0, 0], c => { [0xff4f7b, 0xffc928, 0x4df0c0, 0x35b6ff, 0xc77bff].forEach((f, i) => c.dreht(k => k.licht(t(Kugel(0.045, 0), f)), [-0.17, 0.16 + i * 0.125, 0.14], (o, T) => { o.scale.setScalar(0.65 + 0.65 * Math.max(0, Math.sin(T * 3 - i * 1.1))); })); });
  for (const [grad, f, v] of [[-140, [0.62, 0.42, 1], 0.5], [140, [0.3, 0.75, 1], -0.42]]) dort(b, [grad, 0.86, 0, 1, 0.1], c => c.dreht(k => k.schein(t(offen(0.2, 0.03, 2.1, 9, 7), m => new THREE.Color(...f).multiplyScalar(0.62 * (1 - m.y / 2.1) ** 1.6), [0, 1.05, 0])), [0, 0, 0], (o, T) => { o.rotation.set(-0.14 + 0.14 * Math.sin(T * v * 1.7), 0, Math.sin(T * v) * 0.42); }));
};
const flugauto = (b, wo, tempo, f) => imKreis(b, wo, tempo, c => { c.matt(t(Kiste(0.27, 0.075, 0.14, 0.045), f, [0, 0, 0]), t(kasten(0.13, 0.055, 0.11), 0xeaf6ff, [0, 0.06, 0])); c.licht(t(kasten(0.2, 0.02, 0.1), 0x7ff0ff, [0, -0.046, 0]), t(Kegel(0.035, 0.13, 5), 0xffe27a, [tempo > 0 ? -0.2 : 0.2, 0, 0], [0, 0, tempo > 0 ? PI / 2 : -PI / 2])); });
const feuerwerk = (b, wo) => dort(b, wo, c => [[0xff6fb0, -0.62, 1.95], [0x7fe8ff, 0.62, 2.1], [0xffe14d, 0.05, 2.62]].forEach(([f, x, y], i) => c.dreht(k => k.licht(reihe(14, j => { const h = 1 - 2 * (j + 0.5) / 14, a = j * 2.4, r = Math.sqrt(1 - h * h); return [t(new THREE.OctahedronGeometry(0.045), f, [Math.cos(a) * r * 0.5, h * 0.5, Math.sin(a) * r * 0.5])]; })), [x, y, 0], (o, T) => { const u = runde(T, 4.2, i / 3); o.visible = u < 0.5; o.scale.setScalar(Math.max(0.001, weich(0, 0.2, u) * (1 - weich(0.32, 0.5, u) * 0.75))); o.position.y = y - u * u * 0.5; })));

// Frühe Schritte sind größer gezeichnet, damit man auch ein einzelnes Haus auf dem Handy erkennt
const GROSS = [0, 2.3, 1.75, 1.4, 1.36, 1.3, 1.24, 1.18, 1.14, 1.06, 1.02], ROTES = 0xf0503f;
export function Stadt(b, s) {
  const g = GROSS[Math.min(10, s)], P = [0, 0.86, 1.08][s] ?? 1.28, strasse = s >= 3, platz = s >= 4, gold = s >= 20;
  b.matt(platte(P, m => { const r = Math.hypot(m.x, m.z); return m.y < -0.28 - (P > 1 ? 0.02 : 0) && r > P - 0.02 ? (gold ? GOLD : 0xfff3d6) : platz && r < 0.52 ? 0xf4e6c8 : s >= 9 && r > 0.8 ? PFLASTER : GRAS; }));
  (gold ? b.glanz : b.matt).call(b, ring(P - 0.055, P + 0.005, gold ? GOLD : 0xfff3d6, 0.014, 0, 360, 32));
  if (s === 1) { haus(b, [0, 0, -14, g], 0xfff4dc, ROTES); dort(b, [0, 0, -14, g], c => qualm(c, 0.09, 0.42, -0.05, 3, wolke(0.06), { hoch: 0.34 })); b.matt(baum([-128, 0.62, 0, 2]), baum([120, 0.6, 0, 1.5], 0x7ac943), hin([t(kasten(0.13, 0.03, 0.36), 0xf2dca6)], [12, 0.62, -12, 1, 0.005]), reihe(5, i => hin([t(Kugel(0.035, 0), [0xff6fb0, 0xffe14d, 0xffffff][i % 3], [0, 0.04, 0])], [-62 + i * 13, 0.72]))); return; }
  // Die drei ersten Häuser rücken an den Rand, sobald in der Mitte Straße und Platz entstehen
  const H = s === 2 ? [[-62, 0.56, 14], [62, 0.58, -14], [180, 0.42, 0]] : [[-57, 1.0, 10], [52, 1.0, -8], [-27, 1.0, 4]]; haus(b, [H[0][0], H[0][1], H[0][2], g], 0xfff4dc, ROTES); haus(b, [H[1][0], H[1][1], H[1][2], g], 0xe4f3ff, 0x3f8cff); haus(b, [H[2][0], H[2][1], H[2][2], g], 0xfff4dc, 0xffb02e); dort(b, [H[0][0], H[0][1], H[0][2], g], c => qualm(c, 0.09, 0.42, -0.05, 2, wolke(0.05), { hoch: 0.26 }));
  if (s === 2) b.matt(baum([0, 0.72, 0, 1.7]), baum([-140, 0.8, 0, 1.6], 0x7ac943), baum([140, 0.8, 0, 1.9]));
  if (!strasse) return;
  b.matt(ring(0.53, 0.79, STRASSE, 0.012), reihe(14, i => [ring(0.65, 0.67, 0xffffff, 0.018, i * 25.7, i * 25.7 + 11, 1)]));
  for (let i = 0; i < 6; i++) laterne(b, [i * 60 + 30, s < 6 ? 0.44 : 0.475, 0, s < 5 ? 1.35 : 1]);
  if (s < 8) b.matt(baum([12, 1.02, 0, 1.7]), s < 7 && baum([88, 1.0, 0, 1.9], 0x7ac943)); if (s < 10) b.matt(baum([-96, 1.0, 0, 1.7]), s < 9 && [baum([125, 1.02, 0, 1.9]), baum([-132, 1.02, 0, 1.8], 0x7ac943)]); if (s < 11) b.matt(baum([172, 1.02, 0, 1.6])); if (s === 3) b.matt(baum([0, 0.02, 0, 2.6]));
  if (platz) brunnen(b, s === 4 ? [0, 0, 0, 1.9] : [0, 0.27, 0, 1.15]); if (s >= 5) rathaus(b, [180, 0.2, 0, s < 9 ? 1.2 : 1.08], gold ? GOLD : TUERKIS);
  if (s >= 6) [ROT, GELB, 0x3f8cff].forEach((f, i) => imKreis(b, [i * 120 + 12, 0.595, 0 + i * 120 + 12, s < 9 ? 1.35 : 1.15, 0.012], 3.2, c => { c.matt(auto(f)); c.licht(lampen); }));
  if (s >= 7) schule(b, [86, 1.0, -10, s < 9 ? 1.2 : 1.08]); if (s >= 8) park(b);
  if (s >= 9) { block(b, [114, 1.02, -12], 0xff8a5c, 0.66, 5); block(b, [-122, 1.0, 12], 0x35b7a4, 0.8, 6); }
  if (s >= 10) kaufhaus(b, [-92, 1.0, 10, 1.08], s >= 17);
  const h = s >= 13 ? 1.42 : 1.22; if (s >= 11) hochhaus(b, [160, 1.0, 0], h);
  if (s >= 12) for (const i of [0, 1]) imKreis(b, [i * 28 + 12, 0.72, i * 28 + 12, 1.34, 0.012], -2.4, c => zug(c, ROT, WEISS));
  if (s >= 13) kran(b, [160, 1.0, 0], h);
  if (s >= 14) { bahnring(b); for (const i of [0, 1, 2]) imKreis(b, [i * 16 - 74, 1.2, i * 16 - 74, 1.28, 0.262], 3.2, c => zug(c, 0x18c9b4, GELB)); }
  if (s >= 15) heli(b, [-104, 0.98, -104, 1.75, 1.28]);
  if (s >= 16) wolkenkratzer(b, [-171, 1.02, 0], gold);
  if (s >= 17) reklame(b, h);
  if (s >= 18) { glasturm(b, [137, 1.03, 0], 1.15, GLAS); glasturm(b, [-146, 1.03, 0], 1.45, 0x6fb4ff); }
  if (s >= 19) { [0xff5d8a, 0xffc928, 0x7bff9a].forEach((f, i) => flugauto(b, [i * 120 - 70, 1.02, i * 120 - 70, 1.5, 0.98], 4.2, f)); [0xffffff, 0xff7a2f, 0xc77bff].forEach((f, i) => flugauto(b, [i * 120 + 75, 0.62, i * 120 + 75, 1.5, 1.62], -4.6, f)); }
  if (gold) feuerwerk(b, [180, 0.7, 0]);
}
