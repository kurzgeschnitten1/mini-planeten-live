// Zeitalter 6, Stadtplanet: Wohnturm, Kino, Disko, Flugtaxis.
// Jeder Bau ist eine Funktion (b, s): b ist der Bausatz, s die Ausbaustufe 1 bis 10. Maße: siehe bauten.js
import { THREE, PI, t, Kiste, Kugel, Rohr, Kegel, Reif, Schlauch, Stern, bewege } from '../bausteine.js';
import { kasten } from '../grundlagen.js';
import { AN } from '../bausatz.js';
import { klemm, misch, weich } from '../huhn.js';
import { punkt, wicht, mitHut, zylinder } from '../figuren.js';
import { ROT, GELB, WEISS, ORANGE, DUNKEL, BLAU, TUERKIS, ROSA, LILA, CREME, AUGE, kreis, reihe, offen, tuete, ball, scheibe, kappe, stab, augen, richte, hang, huegel, band, stell, bahnlage, aufBahn, kreise, wort } from './hilfe.js';

const SCHEIN = 0xffe27a, GLAS = 0x9fe4ff;
const pingpong = u => { const k = ((u % 1) + 1) % 1; return k < 0.5 ? weich(0.06, 0.44, k) : 1 - weich(0.56, 0.94, k); };

// ---------- Wohnturm ----------
const ETAGE = [0xff7f5c, 0xffc24a, 0x35b7a4, 0xff8fb8, 0x6f8cff];
const haeuschen = (w, d) => [t(Kiste(0.34, 0.24, 0.3, 0.03), w, [0, 0.12, 0]), t(Kegel(0.31, 0.24, 4), d, [0, 0.35, 0], [0, PI / 4, 0]), t(kasten(0.08, 0.14, 0.02), 0x7a4a2b, [0, 0.08, 0.155]), t(kasten(0.05, 0.14, 0.05), 0xd9d3e6, [0.1, 0.4, -0.04])];
export const Wohnturm = richte(-14, (b, s) => {
  const hoch = s >= 7, dreh = s >= 8, muetze = s >= 10, B = 0.62, n = s === 1 ? 2 : hoch ? 10 : 5, e = s === 1 ? 0.27 : hoch ? 0.158 : 0.19, y0 = 0.12, H = y0 + n * e, win = i => dreh ? i * PI / 18 : 0, R = dreh ? 0.55 : 0.49;
  b.matt(huegel(0.7, 0.7, 0xc3c8de, 0.13), kreis(s < 3 ? 7 : 0, 0.55, (x, w, a, i) => t(Kugel(0.1, 0), i % 2 ? 0x4cc262 : 0x7ed056, [x, 0.12, w], [a, a, 0], [1, 0.8, 1])));
  // Etagen mit Fenstern rundum. Ab Ausbau 8 ist jede ein Stück gegen die darunter gedreht und hat ihre eigene Farbe
  const wach = [[], [], []]; for (let i = 0; i < n - (muetze ? 3 : 0); i++) {
    const y = y0 + i * e, l = [t(kasten(B, e * 0.97, B), dreh ? ETAGE[i % 5] : ETAGE[0], [0, e / 2, 0]), t(kasten(B + 0.06, 0.035, B + 0.06), WEISS, [0, e - 0.01, 0])];
    // 4 Balkone voller Blumen, vorne links
    if (s >= 4 && i > 0) l.push(t(kasten(0.27, 0.03, 0.13), WEISS, [-0.14, 0.02, B / 2 + 0.06]), t(kasten(0.27, 0.05, 0.02), 0xdfe6ff, [-0.14, 0.05, B / 2 + 0.12]), ...[0, 1, 2].map(k => t(Kugel(0.05, 0), [0xff4f8b, 0xffe14d, 0xff3b3b, 0xffffff][(i + k) % 4], [-0.23 + k * 0.09, 0.09, B / 2 + 0.1], [k, i, 0])));
    b.matt(bewege(l, [0, y, 0], [0, win(i), 0]));
    const f = kreis(4, 0, (x, w, a, k) => [-0.14, 0.14].map(q => t(kasten(0.13, e * 0.5, 0.02), SCHEIN, [q, e * 0.5, B / 2 + 0.005]).rotateY(k * PI / 2)));
    f.forEach((g, k) => wach[(i * 3 + k) % 7 === 0 ? 1 : (i * 5 + k) % 7 === 0 ? 2 : 0].push(...bewege([g], [0, y, 0], [0, win(i), 0])));
  }
  b.licht(wach[0]); b.matt(bewege([t(kasten(0.15, 0.2, 0.03), 0x7a4a2b, [s >= 5 ? 0 : 0.14, 0.1, B / 2 + 0.01])], [0, y0, 0]));
  for (const k of [1, 2]) b.dreht(c => c.licht(wach[k]), [0, 0, 0], (o, T) => { o.visible = Math.sin(T * 0.9 + k * 2.1) > -0.2; });
  if (s === 1) b.matt(t(Kegel(0.62, 0.42, 4), ROT, [0, H + 0.2, 0], [0, PI / 4, 0]), t(kasten(0.1, 0.26, 0.1), 0xd9d3e6, [0.2, H + 0.24, 0.06]));
  // Dachterrasse mit Sonnenschirm
  if (s >= 2 && s < 6) b.matt(t(Rohr(0.015, 0.015, 0.26, 5), WEISS, [0.05, H + 0.13, 0]), t(tuete(0.22, 0.13, 8), m => Math.floor((Math.atan2(m.z, m.x - 0.05) + 3.15) / 0.7854) % 2 ? GELB : 0xffffff, [0.05, H + 0.28, 0]), t(kasten(0.1, 0.05, 0.22), BLAU, [-0.14, H + 0.03, 0.05]));
  // 3 Rutsche vom Dach: einmal außen herum, vorne kommt man an
  if (s >= 3) {
    const bahn = u => { const a = 1.02 - u * 5.3; return [Math.cos(a) * (R + 0.02), misch(H + 0.02, 0.13, u), Math.sin(a) * (R + 0.02)]; }; b.matt(t(Schlauch(Array.from({ length: 20 }, (_, i) => bahn(i / 19)), 0.07, 38), s >= 8 ? 0xff5d8a : 0xffc928), t(Rohr(0.17, 0.19, 0.09, 9), 0x3f8cff, [bahn(1)[0] + 0.12, 0.1, bahn(1)[2] + 0.03]));
    b.dreht(c => c.matt(bewege(punkt(0xffe06a), [0, 0.05, 0], [0, 0, 0], 0.19)), bahn(0), (o, T) => { const u = klemm((T * 0.26) % 1 * 1.15 - 0.1), p = bahn(u ** 1.4); o.position.set(...p); o.rotation.y = -(1.02 - u ** 1.4 * 5.3) + PI; });
  }
  // 5 Gläserner Aufzug vorne rechts
  if (s >= 5) {
    const [x, w] = muetze ? [0.45, 0.38] : [0.2, dreh ? 0.53 : B / 2 + 0.12]; b.glas(t(offen(0.11, 0.11, H - 0.08, 10), GLAS, [x, H / 2 + 0.05, w])); b.matt(t(Rohr(0.13, 0.13, 0.05, 10), WEISS, [x, H + 0.03, w]), t(Rohr(0.14, 0.14, 0.08, 10), WEISS, [x, 0.1, w]), ...[-0.11, 0.11].map(q => t(kasten(0.02, H - 0.08, 0.02), WEISS, [x + q, H / 2 + 0.05, w])));
    b.dreht(c => { c.licht(t(Rohr(0.085, 0.085, 0.16, 9), ORANGE)); c.matt(t(Rohr(0.092, 0.092, 0.03, 9), DUNKEL, [0, 0.09, 0])); }, [x, 0.24, w], (o, T) => { o.position.y = 0.24 + (H - 0.42) * pingpong(T * 0.13); });
  }
  // 6 Haus auf dem Haus. Später trägt der Turm eine Mütze, dann zieht es auf die Wolke um
  if (s >= 6 && !muetze) { b.matt(bewege(haeuschen(0xfff1d8, 0x3f8cff), [-0.06, H, -0.02], [0, 0, 0], 1.15)); b.licht(bewege([-1, 1].map(q => t(kasten(0.07, 0.07, 0.02), SCHEIN, [q * 0.11, 0.14, 0.153])), [-0.06, H, -0.02], [0, 0, 0], 1.15)); }
  // 9 Wolke ums Dach
  if (s >= 9) b.dreht(c => { c.matt(kreis(9, 0.68, (x, w, a, i) => t(ball([0.23, 0.17, 0.2][i % 3], 8, 5), 0xffffff, [x, [0, 0.05, -0.03][i % 3], w], [0, a, 0], [1.15, 0.72, 1.15]))); if (muetze) { c.matt(bewege(haeuschen(0xfff1d8, 0x3f8cff), [0.72, 0.1, 0.12], [0, 0.4, 0], 1.0)); c.licht(bewege([t(kasten(0.07, 0.07, 0.02), SCHEIN, [0.1, 0.14, 0.153])], [0.72, 0.1, 0.12], [0, 0.4, 0], 1.0)); } }, [0, H - (muetze ? 0.52 : 0.12), 0], (o, T) => { o.rotation.y = muetze ? Math.sin(T * 0.4) * 0.5 : T * 0.25; o.position.y = H - (muetze ? 0.52 : 0.12) + Math.sin(T * 1.1) * 0.03; });
  // 10 Turm mit Schlafmütze: Oben sitzt ein Kopf, der schläft
  if (muetze) {
    b.dreht(c => {
      c.matt(t(Kiste(0.74, 0.56, 0.7, 0.14), 0xffdba6, [0, 0.26, 0]), ...[-1, 1].flatMap(q => [t(new THREE.TorusGeometry(0.085, 0.02, 4, 8, PI), AUGE, [q * 0.17, 0.3, 0.36], [0, 0, PI]), t(scheibe(0.06, 8), 0xff9fb0, [q * 0.27, 0.17, 0.356])]), t(ball(0.055, 7, 4), 0x7a2f4b, [0.02, 0.13, 0.34], [0, 0, 0], [1, 1.15, 0.5]));
      c.matt(t(Reif(0.38, 0.09, 14), 0xffffff, [0, 0.55, 0], [PI / 2, 0, 0]));
      const P = [[0, 0.52, 0], [0.03, 0.78, 0], [0.16, 0.98, 0.02], [0.36, 1.05, 0.05], [0.54, 0.94, 0.09]], D = [0.4, 0.33, 0.24, 0.15, 0.07]; for (let i = 0; i < 4; i++) c.matt(stab(P[i], P[i + 1], D[i], i % 2 ? 0x8fb4ff : 0x3f5fe0, 10, D[i + 1]));
      c.dreht(k => k.matt(t(ball(0.12, 8, 5), 0xffffff, [0.03, -0.12, 0])), P[4], (o, T) => { o.rotation.z = Math.sin(T * 1.3) * 0.35; });
    }, [0, H - 0.5, 0], (o, T) => { o.rotation.set(Math.sin(T * 0.9) * 0.05, 0, Math.sin(T * 0.7) * 0.06); o.scale.y = 1 + Math.sin(T * 1.8) * 0.025; });
    for (const i of [0, 1, 2]) b.dreht(c => c.licht(wort('Z', 0.22, 0xffffff, 0.24, 0.04)), [-0.3, H + 0.3, 0.3], (o, T) => { const u = (T * 0.22 + i / 3) % 1; o.position.set(-0.35 - u * 0.4 + Math.sin(u * 9) * 0.05, H + 0.15 + u * 0.85, 0.3); o.scale.setScalar(Math.max(0.001, (0.5 + u) * Math.min(1, u * 8, (1 - u) * 5))); o.rotation.z = Math.sin(u * 7) * 0.2; });
  }
});

// ---------- Kino ----------
const klappstuhl = [t(kasten(0.13, 0.03, 0.11), ROT, [0, 0.08, 0]), t(kasten(0.13, 0.13, 0.025), 0xc02238, [0, 0.14, 0.055], [0.15, 0, 0])];
const korn = (r, f = 0xffe08a) => t(Kugel(r, 0), f, [0, 0, 0], [r * 40, 0.4, 0]), popcorn = (r, f) => [korn(r, f), t(Kugel(r * 0.7, 0), 0xfff6d8, [r * 0.8, r * 0.4, 0]), t(Kugel(r * 0.65, 0), 0xffe08a, [-r * 0.5, r * 0.7, r * 0.3])];
const popcornkarren = (b, x, w) => {
  const y = hang(x, w); b.matt(t(Kiste(0.28, 0.16, 0.22, 0.03), ROT, [x, y + 0.14, w]), [-1, 1].map(q => t(Rohr(0.065, 0.065, 0.03, 8), GELB, [x + q * 0.1, y + 0.05, w + 0.12], [PI / 2, 0, 0])), [-1, 1].map(q => t(kasten(0.02, 0.27, 0.19), WEISS, [x + q * 0.13, y + 0.35, w])), t(tuete(0.235, 0.17, 8), m => Math.floor((Math.atan2(m.z - w, m.x - x) + 3.15) / 0.7854) % 2 ? ROT : 0xffffff, [x, y + 0.57, w]), reihe(6, i => bewege([korn(0.045)], [x + (i % 3 - 1) * 0.075, y + 0.25, w + ((i >> 1) % 2 - 0.5) * 0.09])));
  b.dreht(c => c.matt(reihe(6, i => bewege([korn(0.036, 0xfff0b8)], [(i % 3 - 1) * 0.07, (i % 2) * 0.07, ((i * 5) % 3 - 1) * 0.05]))), [x, y + 0.34, w], (o, T) => { o.position.y = y + 0.31 + Math.abs(Math.sin(T * 4.2)) * 0.1; o.rotation.y = Math.floor(T * 1.34) * 1.1; });
};
export const Kino = richte(3, (b, s) => {
  const Y = 0.78, Z = -0.42; b.matt(huegel(s < 2 ? 0.66 : 0.8, s < 2 ? 0.55 : 0.78, 0x6f6aa6, 0.15), ...[-0.5, 0.5].map(x => stab([x, 0, Z - 0.06], [x, Y - 0.2, Z - 0.04], 0.045, DUNKEL, 6)), t(Kiste(1.24, 0.78, 0.08, 0.05), DUNKEL, [0, Y, Z - 0.05]));
  // 1 Leinwand: ein Liebesfilm mit zwei Küken und ein Weltraumfilm im Wechsel
  b.dreht(c => {
    c.licht(t(kasten(1.1, 0.64, 0.02), 0xffc4dc), t(scheibe(0.3, 14), 0xffe3ee, [0, 0, 0.012]), t(kasten(1.1, 0.14, 0.012), 0x7ed056, [0, -0.25, 0.012]));
    c.licht([-1, 1].flatMap(q => [t(scheibe(0.12, 10), q < 0 ? 0xffd84a : 0xffffff, [q * 0.17, -0.1, 0.022]), t(scheibe(0.09, 9), q < 0 ? 0xffd84a : 0xffffff, [q * 0.14, 0.07, 0.024]), t(scheibe(0.017, 6), AUGE, [q * 0.12, 0.09, 0.028]), t(scheibe(0.035, 3), ORANGE, [q * 0.045, 0.06, 0.028], [0, 0, q > 0 ? 0 : PI])]));
    c.dreht(k => k.licht(t(scheibe(0.08, 9), ROT, [-0.055, 0.03, 0]), t(scheibe(0.08, 9), ROT, [0.055, 0.03, 0]), t(scheibe(0.135, 3), ROT, [0, -0.04, 0.001], [0, 0, -PI / 2])), [0, 0.22, 0.03], (o, T) => { o.scale.setScalar(0.85 + Math.max(0, Math.sin(T * 5)) * 0.25); });
  }, [0, Y, Z], (o, T) => { o.visible = T % 9 < 4.5; });
  b.dreht(c => {
    c.licht(t(kasten(1.1, 0.64, 0.02), 0x1d2a86), reihe(14, i => t(scheibe(0.014 + (i % 3) * 0.006, 4), 0xffffff, [((i * 0.37) % 1 - 0.5) * 1.04, ((i * 0.61) % 1 - 0.5) * 0.58, 0.013])), t(scheibe(0.13, 12), 0xffb347, [0.36, 0.14, 0.014]), t(new THREE.PlaneGeometry(0.4, 0.03), 0xff8fd0, [0.36, 0.14, 0.018], [0, 0, 0.3]));
    c.dreht(k => k.licht(t(scheibe(0.075, 9), 0xffffff, [0, 0, 0], [0, 0, 0], [2, 1, 1]), t(scheibe(0.075, 3), ROT, [0.17, 0, 0.001]), t(scheibe(0.075, 3), 0xffd23f, [-0.2, 0, 0], [0, 0, PI], [1.6, 0.9, 1]), t(scheibe(0.035, 7), 0x3f8cff, [0.04, 0, 0.002])), [0, 0, 0.03], (o, T) => { const u = (T * 0.33) % 1; o.position.set(-0.36 + u * 0.72, -0.18 + Math.sin(u * 3) * 0.2, 0.03); o.rotation.z = 0.5 - u * 0.7; });
  }, [0, Y, Z], (o, T) => { o.visible = T % 9 >= 4.5; });
  // 2 Dreißig Klappstühle, in der Mitte bleibt ein Gang
  if (s >= 2) {
    const l = [], da = []; for (let r = 0; r < 5; r++) for (const q of [-1, 1]) for (let k = 0; k < 3; k++) { const x = q * (0.17 + k * 0.165), w = -0.16 + r * 0.17 + k * 0.012; l.push(...stell(klappstuhl, [x, w], -q * k * 0.05)); if ((r * 3 + k * 2 + (q > 0 ? 1 : 0)) % 3 === 0) da.push([x, w, r + k]); }
    b.matt(l); for (const g of [0, 1]) b.dreht(c => c.matt(da.filter((_, i) => i % 2 === g).map(([x, w, i]) => stell(punkt([0xffe06a, 0xffffff, 0xffa9cf, 0x9fe8c0, 0xa9c8ff][i % 5]), [x, w], PI, 0, 0.17, 0.08))), [0, 0, 0], (o, T) => { o.position.y = Math.max(0, Math.sin(T * 2.6 + g * 2)) * 0.025; });
  }
  // 3 Filmprojektor links vorne auf drei Beinen, seine Strahlen gehen bis in die Ecken der Leinwand
  if (s >= 3) {
    const P = [-0.76, 0.3], y = hang(...P) + 0.44, dreh = -0.8, L = [P[0] + 0.17, y + 0.02, P[1] - 0.17];
    b.matt([[-0.15, 0.1], [0.12, 0.13], [-0.02, -0.16]].map(([x, w]) => stab([P[0] + x, hang(P[0] + x, P[1] + w) - 0.05, P[1] + w], [P[0] + x * 0.25, y - 0.06, P[1] + w * 0.25], 0.022, WEISS, 5)), bewege([t(Kiste(0.17, 0.2, 0.3, 0.04), LILA), t(Rohr(0.055, 0.07, 0.1, 9), DUNKEL, [0, 0.01, -0.19], [PI / 2, 0, 0])], [P[0], y, P[1]], [0, dreh, 0]));
    b.licht([-0.5, 0.5].flatMap(x => [-0.27, 0.27].map(h => stab(L, [x, Y + h, Z + 0.03], 0.011, 0xfff3a0, 3))), t(ball(0.05, 6, 4), 0xfff6c8, L));
    b.dreht(c => { for (const q of [0, 1]) c.dreht(k => k.matt(t(Rohr(0.13 - q * 0.02, 0.13 - q * 0.02, 0.04, 12), GELB, [0, 0, 0], [0, 0, PI / 2]), [-1, 1].flatMap(n => kreis(3, 0.066, (x, u) => t(scheibe(0.034, 6), DUNKEL, [n * 0.0215, x, u], [0, n * PI / 2, 0])))), [0.02, 0.21 + q * 0.03, -0.08 + q * 0.23], (o, T) => { o.rotation.x = -T * 2.4; }); }, [P[0], y, P[1]], o => { o.rotation.y = dreh; });
  }
  // 4 Popcornmaschine rechts vorne
  if (s >= 4) popcornkarren(b, 0.7, 0.42);
  // 5 Vorhang aus Samt, oben gerafft
  if (s >= 5) { b.matt([-1, 1].flatMap(q => reihe(4, i => t(offen(0.055, 0.075, 1.0, 6), i % 2 ? 0xa3173a : 0xd42850, [q * (0.62 + i * 0.075), Y - 0.12, Z + 0.03 + (i % 2) * 0.03]))), reihe(8, i => t(scheibe(0.13, 8), i % 2 ? 0xa3173a : 0xd42850, [-0.63 + i * 0.18, Y + 0.38, Z + 0.075 + (i % 2) * 0.006], [0, 0, 0], [1, 0.95, 1])), t(kasten(1.62, 0.1, 0.13), GELB, [0, Y + 0.44, Z + 0.02]), [-1, 1].map(q => t(ball(0.075, 7, 4), GELB, [q * 0.84, Y + 0.44, Z + 0.02]))); }
  // 6 Blinkendes Vordach mit Schrift und Lauflicht
  if (s >= 6) {
    const y = Y + 0.52; b.matt(t(Kiste(1.1, 0.34, 0.2, 0.05), 0x3f2a9a, [0, y + 0.18, Z + 0.06]), t(kasten(1.2, 0.05, 0.26), GELB, [0, y, Z + 0.07]), t(kasten(1.2, 0.05, 0.26), GELB, [0, y + 0.37, Z + 0.07])); b.licht(bewege(wort('KINO', 0.2, 0xffffff, 0.2, 0.04), [0, y + 0.085, Z + 0.18]), t(Stern(), 0xffe14d, [0, y + 0.55, Z + 0.07], [0, 0, 0], [0.19, 0.19, 0.25]));
    for (const g of [0, 1]) b.dreht(c => c.licht(reihe(18, i => i % 2 === g ? [-1, 1].map(q => t(scheibe(0.034, 6), [0xffffff, 0xff8fd0][g], [-0.56 + i * 0.066, y + (q > 0 ? 0.37 : 0), Z + 0.206])) : [])), [0, 0, 0], (o, T) => { o.visible = Math.floor(T * 2) % 2 === g; });
  }
  // 7 Roter Teppich mit goldenen Pfosten, zwei feine Gäste kommen an
  if (s >= 7) {
    b.matt(reihe(7, i => { const w = -0.1 + i * 0.19; return t(kasten(0.22, 0.02, 0.2), 0xff3358, [0, hang(0, w) + 0.012, w], [Math.atan(w * 2 / 5.5), 0, 0]); }), [0.7, 1.0].flatMap(w => [-1, 1].map(q => stab([q * 0.2, hang(0.2, w) - 0.03, w], [q * 0.2, hang(0.2, w) + 0.2, w], 0.022, GELB, 5))), [-1, 1].map(q => t(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(q * 0.2, 0.22, 0.7), new THREE.Vector3(q * 0.2, 0.04, 0.85), new THREE.Vector3(q * 0.2, 0.14, 1.0)), 5, 0.018, 4), ROT)));
    b.dreht(c => c.matt(bewege(mitHut(0xffe06a, zylinder()), [-0.08, 0, 0], [0, PI, 0], 0.14), bewege(wicht(0xffa9cf), [0.08, 0, 0.03], [0, PI, 0], 0.135)), [0, 0, 0.8], (o, T) => { const u = (T * 0.09) % 1, w = 1.05 - u * 0.8; o.position.set(0, hang(0, w) + 0.02 + Math.abs(Math.sin(T * 6)) * 0.015, w); o.scale.setScalar(Math.max(0.001, Math.min(1, u * 8, (1 - u) * 8))); });
  }
  // 8 Popcorntüte als Turm, rechts hinten: Oben hüpft das Popcorn
  if (s >= 8) {
    const x = 0.84, w = -0.1, h = 1.42; b.matt(t(new THREE.CylinderGeometry(0.29, 0.2, h, 12, 1, true), m => Math.floor((Math.atan2(m.z - w, m.x - x) + 3.15) / 0.5236) % 2 ? 0xffffff : ROT, [x, h / 2, w]), t(kasten(0.13, 0.2, 0.03), DUNKEL, [x, 0.14, w + 0.21]), kreis(7, 0.17, (a, c, q, i) => bewege([korn(0.12, i % 2 ? 0xfff0b8 : 0xffd75e)], [x + a, h + 0.04, w + c], [0, q, 0])), bewege(popcorn(0.15, 0xfff0b8), [x, h + 0.17, w]));
    b.licht([0.55, 0.85, 1.15].map((y, i) => t(kasten(0.1, 0.11, 0.02), SCHEIN, [x + [0.02, -0.05, 0.05][i], y, w + 0.215 + i * 0.022]))); b.dreht(c => c.matt(reihe(5, i => bewege([korn(0.075)], [Math.cos(i * 2.4) * 0.14, Math.sin(i * 1.7) * 0.06, Math.sin(i * 2.4) * 0.14]))), [x, h + 0.3, w], (o, T) => { o.position.y = h + 0.22 + Math.abs(Math.sin(T * 3.1)) * 0.3; o.rotation.y = T; });
  }
  // 9 Kinosessel heben ab
  if (s >= 9) for (let i = 0; i < 5; i++) b.dreht(c => { c.matt(bewege([...klappstuhl, ...bewege(punkt([0xffe06a, 0xffffff, 0xffa9cf, 0x9fe8c0, 0xa9c8ff][i]), [0, 0.09, 0], [0, PI, 0], 0.17)], [0, 0, 0], [0, 0, 0], 1.55)); c.licht(t(tuete(0.05, 0.2, 5), 0x7fe9ff, [0, -0.06, 0], [PI, 0, 0])); }, [0, 1.3, 0.3], (o, T) => { const a = T * 0.4 + i * 1.257; o.position.set(Math.cos(a) * 0.72, 0.95 + Math.sin(T * 1.2 + i * 2) * 0.1 + i * 0.05, 0.42 + Math.sin(a) * 0.42); o.rotation.set(0, Math.sin(a) * 0.4, Math.sin(T * 1.6 + i) * 0.12); });
  // 10 Das Monster steigt aus der Leinwand
  if (s >= 10) b.dreht(c => {
    const F = 0x17b3a0, F2 = 0x0f8f86; c.matt(t(ball(0.4, 10, 6), m => m.y < -0.1 && m.z > 0 ? 0xc8f5dc : F, [0, 0, 0], [0, 0, 0], [1.12, 0.86, 1]), t(ball(0.27, 9, 5), m => m.y < -0.02 ? 0xc8f5dc : F, [0, -0.04, 0.3], [0, 0, 0], [1.25, 0.72, 0.9]), t(kappe(0.255, 1.2, 9, 1), 0x6b1733, [0, -0.13, 0.37], [0.35, 0, 0], [1.1, 0.42, 1]), [-0.13, -0.045, 0.045, 0.13].map(x => t(tuete(0.035, 0.08, 4), 0xffffff, [x, -0.065, 0.56 - Math.abs(x) * 0.4], [PI, 0, 0])), [-1, 1].flatMap(q => [t(ball(0.022, 5, 3), AUGE, [q * 0.06, 0.09, 0.53]), t(ball(0.13, 7, 4), F, [q * 0.2, 0.31, 0.16])]), augen(0.2, 0.33, 0.2, 0.125, 0.1, 8), [0, 1, 2].map(i => t(tuete(0.09 - i * 0.012, 0.24 - i * 0.03, 4), GELB, [0, 0.42 - i * 0.09, -0.02 - i * 0.16], [-0.3 - i * 0.4, 0, 0])), [[-0.3, 0.1, 0.22], [0.33, -0.02, 0.2], [0.27, 0.16, 0.16]].map(([x, y, w]) => t(ball(0.05, 5, 3), F2, [x, y, w])));
    for (const q of [-1, 1]) c.dreht(k => k.matt(stab([0, 0, 0], [q * 0.27, 0.16, 0.2], 0.09, F, 6, 0.075), stab([q * 0.27, 0.16, 0.2], [q * 0.34, 0.4, 0.3], 0.075, F, 6, 0.09), t(ball(0.12, 7, 4), F, [q * 0.35, 0.44, 0.31]), [-0.3, 0, 0.3].map(a => t(tuete(0.03, 0.09, 4), GELB, [q * 0.35 + a * 0.3, 0.56 - Math.abs(a) * 0.08, 0.35], [0.3, 0, -a]))), [q * 0.34, -0.12, 0.05], (o, T) => { o.rotation.set(Math.sin(T * 2.2 + q) * 0.2, 0, Math.sin(T * 2.2 + q) * 0.16); });
  }, [0, Y - 0.02, Z + 0.2], (o, T) => { const k = 0.5 + 0.5 * Math.sin(T * 0.8 - 1); o.position.z = Z + 0.12 + k * 0.26; o.position.y = Y - 0.02 + k * 0.06; o.rotation.set(0.05 + k * 0.1, Math.sin(T * 0.6) * 0.3, Math.sin(T * 1.1) * 0.06); o.scale.setScalar(0.94 + k * 0.14); });
});

// ---------- Disko ----------
const FLIESE = [0xff3fa4, 0x35d6ff, 0xffe14d, 0x8f5bff, 0x5dff8f];
const boxenturm = [t(kasten(0.27, 0.42, 0.24), 0x2b2360, [0, 0.21, 0]), t(kasten(0.25, 0.34, 0.22), 0x3f3490, [0, 0.6, 0]), t(kasten(0.29, 0.03, 0.26), ROSA, [0, 0.425, 0])];
const kugelnetz = (r, d = 2) => t(new THREE.IcosahedronGeometry(r, d), m => [0xffffff, 0xd6e2ff, 0xb9c8ff, 0xffd0ec, 0xeaf6ff][Math.abs(Math.floor(m.x * 37 / r + m.y * 53 / r + m.z * 29 / r)) % 5]);
// Tänzer mit erhobenen Flügeln, sparsam gebaut, weil es zwanzig sind
const taenzer = f => [t(Kugel(0.44, 0), f, [0, 0.38, 0], [0, 0.6, 0]), t(Kugel(0.42, 0), f, [0, 0.98, 0.03], [0.2, 0.3, 0]), t(tuete(0.13, 0.28, 4), ORANGE, [0, 0.96, 0.48], [PI / 2, 0, 0]), ...[-1, 1].flatMap(q => [t(scheibe(0.09, 5), AUGE, [q * 0.17, 1.1, 0.4]), t(tuete(0.13, 0.6, 3), f, [q * 0.52, 0.86, 0], [0, 0, -q * 0.7])])];
// Faultier mit Blick nach +z, nur Kopf und Schultern
const FAUL = 0xa87650, faulkopf = [t(ball(0.2, 9, 6), FAUL, [0, 0, 0], [0, 0, 0], [1.08, 0.95, 0.95]), t(kappe(0.185, 1.15, 10, 2), CREME, [0, -0.01, 0.045]), ...[-1, 1].flatMap(q => [t(scheibe(0.06, 8), 0x5e3a26, [q * 0.085, 0.015, 0.232], [0, q * 0.35, q * -0.5], [1, 0.62, 1]), t(scheibe(0.036, 7), 0xffffff, [q * 0.08, 0.018, 0.241], [0, q * 0.3, 0]), t(scheibe(0.022, 6), AUGE, [q * 0.076, 0.012, 0.247], [0, q * 0.3, 0]), t(Rohr(0.075, 0.075, 0.07, 9), ROSA, [q * 0.225, 0.0, 0], [0, 0, PI / 2])]), t(ball(0.03, 6, 4), 0x3a2430, [0, -0.02, 0.245], [0, 0, 0], [1.4, 0.9, 1]), t(new THREE.TorusGeometry(0.06, 0.012, 3, 7, PI), 0x5a2a30, [0, -0.055, 0.225], [0.2, 0, PI]), t(new THREE.TorusGeometry(0.235, 0.024, 4, 10, PI), ROSA, [0, 0.0, 0])];
const tanzhaus = (w, d) => [t(Kiste(0.36, 0.4, 0.32, 0.04), w, [0, 0.2, 0]), t(Kegel(0.34, 0.27, 4), d, [0, 0.52, 0], [0, PI / 4, 0]), ...[-1, 1].flatMap(q => [t(scheibe(0.065, 8), 0xffffff, [q * 0.085, 0.27, 0.163]), t(scheibe(0.034, 7), AUGE, [q * 0.08, 0.27, 0.166]), stab([q * 0.17, 0.2, 0], [q * 0.32, 0.36, 0.05], 0.035, w, 5)]), t(new THREE.CircleGeometry(0.085, 7, PI, PI), 0x8a1c3c, [0, 0.18, 0.165])];
export const Disko = richte(57, (b, s) => {
  // 1 Tanzboden: 21 Fliesen in drei Fassungen, die sich im Takt abwechseln
  b.matt(t(Rohr(0.64, 0.7, 0.24, 18), 0x2b2360, [0, 0.03, 0]), t(new THREE.TorusGeometry(0.645, 0.035, 4, 24), ROSA, [0, 0.14, 0], [PI / 2, 0, 0]));
  const F = []; for (let i = -2; i <= 2; i++) for (let k = -2; k <= 2; k++) if (Math.abs(i) + Math.abs(k) < 4) F.push([i * 0.215, k * 0.215, ((i * 2 + k * 3) % 5 + 5) % 5]);
  for (const g of [0, 1, 2]) b.dreht(c => c.licht(F.map(([x, w, f]) => t(new THREE.PlaneGeometry(0.2, 0.2), FLIESE[(f + g * 2) % 5], [x, 0.17, w], [-PI / 2, 0, 0]))), [0, 0, 0], (o, T) => { o.visible = Math.floor(T * 1.3) % 3 === g; });
  const gruppe = (l, k, figur) => b.dreht(c => c.matt(l.map(([x, w, f, g], i) => bewege(figur(f), [x, 0.17, w], [0, Math.sin(i * 1.9) * 0.9, 0], g))), [0, 0, 0], (o, T) => { o.position.y = Math.abs(Math.sin(T * 4.1 + k * 1.57)) * 0.09; o.rotation.y = Math.sin(T * 2.05 + k) * 0.12; });
  const FARBE = [0xffe06a, 0xffa9cf, 0x9fe8c0, 0xa9c8ff, 0xffb37a, 0xffffff];
  if (s < 4) { gruppe([[-0.22, 0.02, FARBE[0], 0.22], [0.25, -0.05, FARBE[1], 0.22]], 0, wicht); gruppe([[0.03, 0.3, FARBE[3], 0.22]], 1, wicht); }
  // 4 Zwanzig Tänzer
  else for (const k of [0, 1]) gruppe(reihe(10, i => { const j = i * 2 + k, a = j * 2.4, r = 0.1 + Math.sqrt(j / 20) * 0.45; return [[Math.cos(a) * r, Math.sin(a) * r + 0.03, FARBE[j % 6], 0.135 + (j % 3) * 0.012]]; }), k, taenzer);
  // 2 Wummernde Boxen links und rechts
  if (s >= 2) for (const q of [-1, 1]) { const x = q * 0.6, w = -0.34; b.matt(bewege(boxenturm, [x, 0.02, w], [0, -q * 0.4, 0])); b.dreht(c => { for (const [y, r] of [[0.23, 0.1], [0.62, 0.08]]) c.matt(t(tuete(r, 0.05, 9), GELB, [0, y, 0.13], [-PI / 2, 0, 0]), t(ball(r * 0.4, 5, 3), 0xffffff, [0, y, 0.12])); }, [x, 0.02, w], (o, T) => { o.rotation.y = -q * 0.4; o.scale.z = 1 + Math.max(0, Math.sin(T * 8.2)) * 0.16; }); }
  // 3 Diskokugel hoch oben unter einem Bogen, darunter bleibt Platz für den DJ
  if (s >= 3) { const y = 1.55, w = -0.3; b.matt(t(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.7, 0], [-0.68, 1.1], [-0.36, 1.82], [0.36, 1.82], [0.68, 1.1], [0.7, 0]].map(([x, h]) => new THREE.Vector3(x, h, w))), 20, 0.035, 5), 0xc9d2ee), stab([0, 1.88, w], [0, y + 0.18, w], 0.014, 0xffffff, 3)); b.dreht(c => c.glanz(kugelnetz(0.22)), [0, y, w], (o, T) => { o.rotation.y = T * 1.1; }); b.dreht(c => c.licht(kreis(6, 0.32, (x, h, a, i) => t(new THREE.OctahedronGeometry(0.05), FLIESE[i % 5], [x, h, 0.05], [0, 0, a], [2, 0.4, 0.4]))), [0, y, w + 0.04], (o, T) => { o.rotation.z = -T * 0.8; }); }
  // 5 Faultier am DJ-Pult, hinten in der Mitte
  if (s >= 5) {
    b.matt(t(Kiste(0.66, 0.26, 0.2, 0.05), LILA, [0, 0.28, -0.56]), t(kasten(0.7, 0.04, 0.26), 0x2b2360, [0, 0.42, -0.55])); b.licht(reihe(6, i => t(new THREE.PlaneGeometry(0.075, 0.12 + (i * 3 % 4) * 0.025), FLIESE[i % 5], [-0.24 + i * 0.096, 0.28, -0.455])));
    for (const q of [-1, 1]) b.dreht(c => c.matt(t(Rohr(0.1, 0.1, 0.02, 10), 0x1b1740), t(scheibe(0.04, 7), q > 0 ? ROSA : GELB, [0, 0.012, 0], [-PI / 2, 0, 0]), t(new THREE.PlaneGeometry(0.08, 0.016), 0xffffff, [0.05, 0.013, 0], [-PI / 2, 0, 0])), [q * 0.21, 0.45, -0.54], (o, T) => { o.rotation.y = -T * 3; });
    b.dreht(c => { c.matt(t(ball(0.2, 8, 5), FAUL, [0, -0.2, 0], [0, 0, 0], [1.05, 1, 0.8]), [-1, 1].map(q => stab([q * 0.16, -0.14, 0.05], [q * 0.2, -0.22, 0.22], 0.05, FAUL, 6))); c.dreht(k => k.matt(faulkopf), [0, 0.08, 0.03], (o, T) => { o.rotation.set(-0.25 + Math.sin(T * 2.05) * 0.14, Math.sin(T * 0.7) * 0.25, Math.sin(T * 1.02) * 0.2); }); }, [0, 0.7, -0.74], (o, T) => { o.scale.setScalar(1.3); o.position.y = 0.72 + Math.abs(Math.sin(T * 2.05)) * 0.03; });
  }
  // 6 Nebelmaschine: Der Nebel wabert um den Tanzboden
  if (s >= 6) { b.matt(t(kasten(0.17, 0.14, 0.17), 0x4a4f78, [-0.66, 0.08, 0.3]), t(offen(0.05, 0.035, 0.09, 7), GELB, [-0.57, 0.12, 0.35], [0, 0, -1.2])); for (const k of [0, 1]) b.dreht(c => c.glas(kreis(6, 0.62 + k * 0.08, (x, w, a, i) => t(ball(0.16 + (i % 3) * 0.035, 6, 4), k ? 0xffd6f2 : 0xe6f4ff, [x, 0.09 + (i % 2) * 0.05, w], [0, a, 0], [1.3, 0.6, 1]))), [0, 0, 0], (o, T) => { o.rotation.y = (k ? -1 : 1) * T * 0.22 + k; o.position.y = Math.sin(T * 1.1 + k * 2) * 0.03; }); }
  // 7 Vier Lichtkegel schwenken über den Himmel
  if (s >= 7) for (let i = 0; i < 4; i++) { const q = i % 2 ? 1 : -1, oben = i < 2, [x, y, w] = oben ? [q * 0.6, 1.42, -0.3] : [q * 0.68, 0.78, -0.36]; b.dreht(c => { c.matt(t(offen(0.075, 0.05, 0.13, 8), 0x2b2360, [0, 0.03, 0])); c.licht(t(scheibe(0.07, 8), 0xffffff, [0, 0.095, 0], [-PI / 2, 0, 0])); c.glas(t(tuete(0.3, 1.35, 10), FLIESE[i], [0, 0.76, 0], [PI, 0, 0])); }, [x, y, w], (o, T) => { o.rotation.set(-0.1 + Math.sin(T * 0.8 + i * 1.7) * 0.25, 0, -q * (oben ? 0.45 : 1.0) + Math.sin(T * 0.95 + i * 2.1) * 0.3); }); }
  // 8 Rollschuhbahn vorne herum, auf zwei Spuren hin und zurück
  if (s >= 8) { b.matt(band(0.72, 1.04, a => Math.floor((a + 3.15) / 0.3) % 2 ? 0xff8fc4 : 0xffb4da, 0.17, 22, PI * 0.94, PI * 1.12), band(1.04, 1.1, 0xffffff, 0.2, 22, PI * 0.94, PI * 1.12)); for (let i = 0; i < 5; i++) b.dreht(c => c.matt(bewege(taenzer(FARBE[i]), [0, 0.05, 0], [0.2, 0, 0], 0.17), [-1, 1].map(q => t(kasten(0.06, 0.035, 0.13), ROT, [q * 0.045, 0.03, 0]))), [0.87, 0, 0], (o, T) => { const w = T * 0.55 + i * 1.257, a = PI / 2 + 1.6 * Math.sin(w), r = Math.cos(w) > 0 ? 0.96 : 0.8; o.position.set(Math.cos(a) * r, hang(r, 0) + 0.03, Math.sin(a) * r); o.rotation.set(0, Math.cos(w) > 0 ? -a : PI - a, Math.sin(T * 3 + i * 2) * 0.16); }); }
  // 9 Häuser tanzen mit
  if (s >= 9) for (const [i, [x, w, f, d, g]] of [[-0.9, -0.48, 0xffe3a8, ROT, 1.3], [0.9, -0.48, 0xbfe6ff, 0x3f7fd9, 1.3], [-0.42, -1.0, 0xffc4dc, LILA, 1.45], [0.44, -1.0, 0xd6f5c8, TUERKIS, 1.45]].entries()) b.dreht(c => c.matt(tanzhaus(f, d)), [x, hang(x, w), w], (o, T) => { const h = Math.abs(Math.sin(T * 4.1 + i * 1.1)); o.position.y = hang(x, w) + h * 0.13; o.scale.set(g * (1.06 - h * 0.12), g * (0.9 + h * 0.18), g); o.rotation.set(-0.1, -Math.sign(x) * 0.25, Math.sin(T * 2.05 + i) * 0.16); });
  // 10 Diskokugel am Himmel
  if (s >= 10) { b.dreht(c => c.glanz(kugelnetz(0.5, 3)), [0, 2.5, -0.3], (o, T) => { o.rotation.y = T * 0.6; }); b.dreht(c => c.licht(kreis(10, 0.84, (x, y, a, i) => t(new THREE.OctahedronGeometry(0.1), FLIESE[i % 5], [x, y, 0], [0, 0, a], [2.6, 0.36, 0.3]))), [0, 2.5, -0.28], (o, T) => { o.rotation.z = T * 0.35; o.scale.setScalar(1 + Math.sin(T * 4.1) * 0.06); }); }
});

// ---------- Flugtaxis ----------
// Fahrzeuge mit der Nase nach +x, Unterseite bei 0. klein: für den Stau, sparsam gebaut
const karo = (l, y, w) => reihe(6, i => [-1, 1].map(q => t(new THREE.PlaneGeometry(l / 6, 0.055), i % 2 ? 0x1b1740 : 0xffffff, [-l / 2 + (i + 0.5) * l / 6, y, q * w], [0, q > 0 ? 0 : PI, 0])));
const taxi = (f, klein = false) => ({
  matt: [t(klein ? kasten(0.6, 0.17, 0.31) : Kiste(0.62, 0.17, 0.32, 0.07), f, [0, 0.13, 0]), t(klein ? kasten(0.3, 0.15, 0.25) : Kiste(0.32, 0.17, 0.27, 0.06), 0x9fe4ff, [-0.02, 0.28, 0]), t(new THREE.PlaneGeometry(0.26, 0.24), f, [-0.02, 0.372, 0], [-PI / 2, 0, 0]), ...(klein ? [] : karo(0.5, 0.13, 0.163)), ...[-1, 1].flatMap(q => [-1, 1].map(p => t(offen(0.095, 0.07, 0.07, klein ? 5 : 8), 0x3a3478, [p * 0.21, 0.05, q * 0.19])))],
  licht: [t(kasten(0.13, 0.07, 0.09), 0xffffff, [-0.02, 0.41, 0]), ...(klein ? [] : [-1, 1].flatMap(q => [t(scheibe(0.04, 6), 0xfff6c8, [0.312, 0.14, q * 0.1], [0, PI / 2, 0]), ...[-1, 1].map(p => t(tuete(0.075, 0.1, 6), 0x5fe8ff, [p * 0.21, -0.03, q * 0.19], [PI, 0, 0]))]))] });
const banane = () => { const P = [[-0.5, 0.42, 0], [-0.36, 0.17, 0], [0, 0.08, 0], [0.36, 0.17, 0], [0.52, 0.44, 0]], D = [0.05, 0.13, 0.15, 0.13, 0.05]; return { matt: [...reihe(4, i => stab(P[i], P[i + 1], D[i], i % 3 ? 0xffd92e : 0xffc814, 7, D[i + 1])), t(ball(0.055, 5, 3), 0x6b4a2a, P[0]), t(ball(0.06, 5, 3), 0x6b8f2a, P[4]), ...bewege(wicht(0xffa9cf), [0, 0.16, 0], [0, PI / 2, 0], 0.22), ...karo(0.4, 0.11, 0.152), ...[-1, 1].map(q => t(offen(0.095, 0.07, 0.07, 8), 0x3a3478, [0, -0.02, q * 0.17]))], licht: [-1, 1].map(q => t(tuete(0.075, 0.12, 6), 0x5fe8ff, [0, -0.11, q * 0.17], [PI, 0, 0])) }; };
const bus = () => ({ matt: [t(Kiste(0.98, 0.46, 0.36, 0.07), ROT, [0, 0.27, 0]), ...reihe(5, i => [0.17, 0.385].flatMap(y => [-1, 1].map(q => t(new THREE.PlaneGeometry(0.14, 0.12), 0x9fe4ff, [-0.36 + i * 0.18, y, q * 0.183], [0, q > 0 ? 0 : PI, 0])))), t(kasten(0.99, 0.035, 0.37), WEISS, [0, 0.28, 0]), ...[-1, 1].map(q => t(offen(0.11, 0.08, 0.07, 8), 0x3a3478, [q * 0.33, 0.02, 0]))], licht: [...[-1, 1].map(q => t(scheibe(0.045, 6), 0xfff6c8, [0.492, 0.14, q * 0.11], [0, PI / 2, 0])), t(new THREE.PlaneGeometry(0.26, 0.09), 0xffe14d, [0.493, 0.41, 0], [0, PI / 2, 0]), ...[-1, 1].map(q => t(tuete(0.09, 0.13, 6), 0x5fe8ff, [q * 0.33, -0.07, 0], [PI, 0, 0]))] });
const gib = (c, x, lege) => { c.matt(lege(x.matt)); c.licht(lege(x.licht)); };
const SEITE = 107;
export const Flugtaxis = richte(SEITE, (b, s) => {
  const stau = s >= 7, rund = s >= 9, tempo = stau ? 0.17 : 0.3, H0 = 3.86, SPUR = 0.25;
  // Der Taxistand: ab 2 ein Landeplatz auf einem Turm. Das erste Taxi hebt hier ab und landet wieder
  if (s < 2) { b.matt(huegel(0.5, 0.5, 0x5a5784, 0.12), t(new THREE.TorusGeometry(0.36, 0.03, 4, 18), GELB, [0, 0.13, 0], [PI / 2, 0, 0]), stab([-0.44, 0, -0.16], [-0.44, 0.78, -0.16], 0.03, WEISS, 6), t(Kiste(0.36, 0.22, 0.06, 0.03), GELB, [-0.44, 0.84, -0.16]), bewege(karo(0.36, 0, 0.032), [-0.44, 0.78, -0.16])); b.licht(t(kasten(0.2, 0.05, 0.02), 0xffffff, [-0.44, 0.88, -0.13])); }
  else {
    b.matt(t(Kiste(0.5, 0.62, 0.5, 0.05), 0x7fb4ff, [0, 0.28, 0]), t(Rohr(0.56, 0.46, 0.1, 16), 0x3a3478, [0, 0.64, 0]), t(scheibe(0.53, 16), 0x6f6aa6, [0, 0.695, 0], [-PI / 2, 0, 0]), t(new THREE.RingGeometry(0.37, 0.42, 20), GELB, [0, 0.7, 0], [-PI / 2, 0, 0]), [[-0.12, 0, 0.05, 0.34], [0.12, 0, 0.05, 0.34], [0, 0, 0.24, 0.05]].map(([x, w, l, d]) => t(new THREE.PlaneGeometry(l, d), 0xffffff, [x, 0.705, w], [-PI / 2, 0, 0])));
    b.licht(reihe(3, i => [0.2, 0.42].map(y => t(new THREE.PlaneGeometry(0.1, 0.12), SCHEIN, [-0.15 + i * 0.15, y, 0.252]))), kreis(8, 0.53, (x, w, a, i) => t(new THREE.OctahedronGeometry(0.04), i % 2 ? 0xff5d8a : 0x5dff8f, [x, 0.71, w])));
  }
  if (!rund) { const y0 = s < 2 ? 0.24 : 0.8; b.dreht(c => gib(c, taxi(GELB), l => l), [0, y0, 0], (o, T) => { const u = ((T - AN) * 0.13 + 0.42) % 1, h = u < 0.3 ? 0 : u < 0.55 ? weich(0.3, 0.55, u) : 1 - weich(0.8, 0.98, u); o.position.y = y0 + h * 0.5; o.rotation.set(0, 0.5 + h * 1.5, Math.sin(T * 3) * 0.06 * h); o.scale.setScalar(1.15); }); }
  // Alles andere fliegt hintereinander auf zwei Spuren um den Planeten, vorne am Landeplatz vorbei. Im Stau geht es nur stockend voran
  const fahr = (l, k, zusatz) => b.kreist(c => { for (const [x, a, seite, g] of l) gib(c, x, q => aufBahn(q, a, H0, seite * SPUR, g)); zusatz?.(c); }, (o, T) => { const q = T - AN; kreise(o, bahnlage(o, SEITE), 0.12 + q * tempo + (stau ? 0.05 * Math.sin(q * 1.3 + k * 1.7) : 0)); o.scale.setScalar(1 + Math.sin(T * 1.7 + k * 2) * 0.008); });
  if (s >= 3) { fahr([[taxi(ORANGE), 0, -1, 1.1], [taxi(0x5dd39e), -0.5, -1, 1.1]], 0); fahr([[taxi(ROSA), -0.08, 1, 1.1], [taxi(0xffe14d), -0.62, 1, 1.1]], 1); }
  // 5 Bananentaxi, 6 Bus mit Flügeln
  if (s >= 5) fahr([[banane(), -0.25, -1, 1.35]], 0);
  if (s >= 6) fahr([[bus(), -0.35, 1, 1.15]], 1, c => { for (const q of [-1, 1]) { const a = -0.35, r = H0 + 0.52; c.dreht(e => e.dreht(k => k.matt(t(kasten(0.36, 0.03, 0.5), 0xffffff, [0, 0, q * 0.25]), t(kasten(0.26, 0.032, 0.2), GELB, [0, 0.002, q * 0.45])), [0, 0, q * 0.2], (o, T) => { o.rotation.x = -q * (0.25 + Math.sin(T * 5) * 0.4); }), [Math.cos(a) * r, Math.sin(a) * r, SPUR], o => { o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(-Math.sin(a), Math.cos(a), 0), new THREE.Vector3(Math.cos(a), Math.sin(a), 0), new THREE.Vector3(0, 0, -1))); }); } });
  // 7 Stau in der Luft
  if (stau) for (const k of [0, 1]) fahr(reihe(6, i => [[taxi([[BLAU, 0xffffff, GELB, ROT, 0xffe14d, TUERKIS], [GELB, LILA, ORANGE, 0xffffff, ROSA, BLAU]][k][i], true), -0.72 - k * 0.12 - i * 0.2, k ? 1 : -1, 1.05]]), k + 2);
  // 4 Schwebende Ampel über den Spuren
  if (s >= 4) b.dreht(c => {
    c.matt(t(Kiste(0.22, 0.56, 0.18, 0.05), 0x2b2360), ...[-1, 1].flatMap(q => [t(kasten(0.2, 0.04, 0.04), 0x2b2360, [q * 0.18, 0.2, 0]), t(offen(0.1, 0.1, 0.03, 9), 0xc9d2ee, [q * 0.28, 0.24, 0]), t(scheibe(0.1, 9), 0xe9edff, [q * 0.28, 0.255, 0], [-PI / 2, 0, 0])]));
    for (const [y, f, da] of [[0.17, 0xff3b3b, u => u < 2.2], [0, 0xffd23f, u => u >= 2.2 && u < 2.8], [-0.17, 0x4dff7a, u => u >= 2.8]]) { c.matt(t(scheibe(0.07, 9), 0x4a4680, [0, y, 0.092])); c.dreht(k => k.licht(t(kappe(0.08, 1.4, 9, 2), f, [0, y, 0.07])), [0, 0, 0], (o, T) => { o.visible = da((T - AN + 1) % 5); }); }
  }, [-0.84, 1.08, 0.5], (o, T) => { o.position.y = 1.08 + Math.sin(T * 1.4) * 0.05; o.rotation.set(-0.35, Math.sin(T * 0.5) * 0.25, 0); o.scale.setScalar(1.3); });
  // 8 Leuchtspuren: eine Straße aus Licht rund um den Planeten, helle Punkte sausen darauf voraus
  if (s >= 8) { b.kreist(c => c.licht([[-2 * SPUR, 0xff5fb0], [0, 0xffe14d], [2 * SPUR, 0x35e8ff]].map(([w, f]) => t(new THREE.TorusGeometry(H0 - 0.07, 0.036, 3, 52), f, [0, 0, w]))), o => { kreise(o, bahnlage(o, SEITE), 0); }); b.kreist(c => c.licht(reihe(9, i => { const a = i * 0.698; return t(new THREE.OctahedronGeometry(0.07), 0xffffff, [Math.cos(a) * (H0 - 0.07), Math.sin(a) * (H0 - 0.07), [-2, 0, 2][i % 3] * SPUR], [0, 0, a], [0.6, 2.2, 0.6]); })), (o, T) => { kreise(o, bahnlage(o, SEITE), (T - AN) * 0.9); }); }
  // 9 Kreisverkehr am Himmel, über dem Landeplatz
  if (rund) b.dreht(c => { c.matt(t(new THREE.RingGeometry(0.42, 0.86, 24), 0x4a4680, [0, 0, 0], [-PI / 2, 0, 0]), t(new THREE.TorusGeometry(0.86, 0.035, 4, 24), GELB, [0, 0, 0], [PI / 2, 0, 0]), t(Rohr(0.42, 0.3, 0.12, 12), 0x7ed056), t(ball(0.18, 7, 4), 0x4cc262, [0, 0.2, 0])); c.licht(kreis(8, 0.64, (x, w, a) => t(new THREE.PlaneGeometry(0.14, 0.04), 0xffffff, [0, 0, 0], [-PI / 2, 0, 0]).rotateY(-a - PI / 2).translate(x, 0.01, w))); for (let i = 0; i < 5; i++) { const a = i * 1.257; gib(c, taxi([GELB, ROSA, BLAU, ORANGE, 0x5dd39e][i], true), q => bewege(q, [Math.cos(a) * 0.64, 0.05, Math.sin(a) * 0.64], [0, -a - PI / 2, 0], 0.55)); } }, [0, 1.25, 0], (o, T) => { o.rotation.set(0.12, T * 0.5, 0); o.position.y = 1.25 + Math.sin(T * 1.1) * 0.04; });
  // 10 Storch als Taxi, mit einem Küken im Tuch. Er fliegt über dem Stau vorneweg
  if (s >= 10) {
    const lage = (o, T) => { const q = T - AN, a = -0.42 + q * tempo, r = 4.62 + Math.sin(T * 2.2) * 0.08; kreise(o, bahnlage(o, SEITE), a); o.position.set(r, 0, 0).applyQuaternion(o.quaternion); }, dreh = [0, 0, 0];
    b.kreist(c => c.dreht(e => {
      e.matt(t(ball(0.34, 9, 6), m => m.x < -0.28 ? 0x2b2540 : 0xffffff, [0, 0, 0], [0, 0, 0.12], [1.5, 0.85, 0.85]), stab([0.36, 0.08, 0], [0.72, 0.36, 0], 0.13, 0xffffff, 7, 0.08), t(ball(0.15, 8, 5), 0xffffff, [0.8, 0.42, 0]), stab([0.9, 0.4, 0], [1.42, 0.26, 0], 0.06, ORANGE, 5, 0.012), ...[-1, 1].flatMap(q => [t(ball(0.032, 5, 3), AUGE, [0.87, 0.47, q * 0.115]), stab([-0.42, -0.05, q * 0.1], [-1.0, -0.12, q * 0.12], 0.03, ORANGE, 4)]), t(tuete(0.2, 0.34, 6), 0x7fc8ff, [1.36, -0.02, 0]), t(ball(0.2, 7, 4), 0x7fc8ff, [1.36, -0.26, 0]), ...bewege(wicht(0xffe06a, false), [1.36, -0.27, 0], [0, PI / 2, 0], 0.25), ...karo(0.5, 0.02, 0.292), t(kasten(0.22, 0.12, 0.14), GELB, [0, 0.33, 0])); e.licht(t(kasten(0.26, 0.1, 0.1), 0xffffff, [0, 0.43, 0]));
      for (const q of [-1, 1]) e.dreht(k => k.matt(t(kasten(0.5, 0.05, 0.55), 0xffffff, [0, 0, q * 0.3]), t(kasten(0.44, 0.05, 0.4), 0xffffff, [-0.04, 0, q * 0.74]), ...reihe(4, i => t(kasten(0.1, 0.045, 0.3), 0x2b2540, [-0.2 + i * 0.12, 0, q * 1.0]))), [0.02, 0.16, q * 0.18], (o, T) => { o.rotation.x = -q * (0.1 + Math.sin(T * 4.2) * 0.55); });
    }, dreh, o => { o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, -1))); }), lage);
  }
});
