// Zeitalter 8, Ringplanet: Raumhafen, Satellitenkette, Mini-Alien, Ringstation. Alles steht am Ring, also außerhalb des Planeten (AUSSEN in aussen.js).
// Jeder Bau ist eine Funktion (b, s): b ist der Bausatz, s die Ausbaustufe 1 bis 10. Nullpunkt ist ein Punkt auf dem Ring, y zeigt vom Ring weg, vorne ist +z.
import { THREE, PI, t, Kiste, Kugel, Rohr, Kegel, Stern, Dreh, bewege, haus } from '../bausteine.js';
import { kasten } from '../grundlagen.js';
import { AN } from '../bausatz.js';
import { klemm, misch, weich } from '../huhn.js';
import { kopf, wicht, punkt, KUEKEN, aufKopf } from '../figuren.js';
import { ROT, GELB, WEISS, ORANGE, DUNKEL, BLAU, TUERKIS, ROSA, LILA, GRUEN, CREME, AUGE, BUNT5, kreis, reihe, offen, tuete, ball, scheibe, kappe, rohrform, stab, augen, versetzt, runde, ringlauf } from './hilfe.js';

const torus = (r, d, n = 16, m = 4, bogen = 2 * PI) => new THREE.TorusGeometry(r, d, m, n, bogen), okta = r => new THREE.OctahedronGeometry(r), reif = (a, b, n = 14) => new THREE.RingGeometry(a, b, n, 1);
const FLACH = [-PI / 2, 0, 0];

// ---------- Raumhafen ----------
// Kleine Rakete, steht auf y = 0
const flieger = (f, spitze, h = 0.5, r = 0.12, n = 7) => [t(Rohr(r * 0.84, r, h, n), f, [0, h / 2 + 0.1, 0]), t(tuete(r * 0.84, h * 0.6, n), spitze, [0, h * 1.3 + 0.1, 0]), ...kreis(3, r * 1.3, (x, w, a) => [t(kasten(r * 1.2, h * 0.42, 0.03), spitze, [x, 0.1 + h * 0.16, w], [0, -a, 0])], 0.52), t(scheibe(r * 0.5, 6), 0xbff2ff, [0, h * 0.7 + 0.1, r * 0.96]), t(offen(r * 0.5, r * 0.75, 0.1, n), 0x4a4680, [0, 0.05, 0])];
const GAESTE = [[0x22c3b6, GELB], [ROSA, WEISS], [WEISS, ROT], [0xffc928, BLAU], [0x9b5cff, 0x9ff0d0]], KOFFER = [ROT, GELB, 0x2f7bff, ROSA, GRUEN, ORANGE];
const kleinrakete = (f, g) => [t(offen(0.06, 0.075, 0.2, 5), f, [0, 0.15, 0]), t(tuete(0.06, 0.13, 5), g, [0, 0.315, 0]), t(kasten(0.2, 0.09, 0.03), g, [0, 0.09, 0]), t(scheibe(0.032, 5), 0xbff2ff, [0, 0.19, 0.07])];
export const Raumhafen = (b, s) => {
  // 1 Raketenparkplatz: Ein Gast kommt immer gerade an oder fliegt wieder los
  b.matt(t(Rohr(0.9, 0.82, 0.14, 8), 0x7472b8, [0, 0.03, 0], [0, PI / 8, 0]), t(Rohr(0.82, 0.24, 0.42, 8), 0x4a4790, [0, -0.25, 0], [0, PI / 8, 0]), t(torus(0.88, 0.045, 8, 4), GELB, [0, 0.08, 0], [PI / 2, PI / 8, 0]), t(reif(0.2, 0.27), 0xffffff, [0, 0.107, 0.22], FLACH), t(scheibe(0.09, 10), ORANGE, [0, 0.108, 0.22], FLACH));
  b.matt(reihe(6, i => { const a = -PI / 2 + (i - 2.5) * 0.52; return t(kasten(0.34, 0.012, 0.03), 0xffffff, [Math.cos(a) * 0.62, 0.107, Math.sin(a) * 0.62], [0, -a, 0]); }));
  b.matt(stab([0.62, 0.1, 0.5], [0.62, 0.62, 0.5], 0.025, WEISS), t(Kiste(0.3, 0.3, 0.05, 0.04), 0x2f6bff, [0.62, 0.74, 0.5]), bewege(kleinrakete(0xffffff, 0xffffff), [0.62, 0.6, 0.51], [0, 0, 0], 0.72));
  const hoch = T => { const u = runde(T, 8.5, 0.1); return u < 0.26 ? (1 - u / 0.26) ** 2 * 1.9 : u < 0.55 ? 0 : u < 0.8 ? ((u - 0.55) / 0.25) ** 2 * 2.3 : -1; };
  b.dreht(c => { c.matt(flieger(WEISS, ORANGE, 0.42, 0.11)); c.dreht(d => d.licht(t(Kegel(0.075, 0.3, 6), 0xffa82e, [0, -0.13, 0], [PI, 0, 0]), t(Kegel(0.04, 0.2, 6), 0xfff3a0, [0, -0.08, 0.03], [PI, 0, 0])), [0, 0, 0], (o, T) => { const h = hoch(T); o.visible = h > 0.015; o.scale.y = 1 + 0.25 * Math.sin(T * 41); }); }, [0, 0.1, 0.22], (o, T) => { const h = hoch(T); o.visible = h >= 0; o.position.y = 0.1 + Math.max(0, h); });
  // 2 Winkender Einweiser
  if (s >= 2) {
    const x = -0.36, w = 0.62; b.matt(bewege([...wicht(KUEKEN, false), t(offen(0.5, 0.56, 0.5, 7), ORANGE, [0, 0.42, 0]), t(offen(0.53, 0.56, 0.12, 7), 0xfff3a0, [0, 0.4, 0]), ...aufKopf(t(torus(0.54, 0.09, 10, 4, PI), 0x3a3478, [0, 1.14, 0.02]))], [x, 0.1, w], [0, 0.3, 0], 0.26));
    for (const q of [-1, 1]) b.dreht(c => { c.matt(t(Rohr(0.022, 0.03, 0.14, 5), KUEKEN, [0, 0.07, 0])); c.licht(t(Rohr(0.036, 0.028, 0.24, 6), 0xff5a2e, [0, 0.25, 0])); }, [x + q * 0.13, 0.3, w + 0.03], (o, T) => { const u = Math.sin((T - AN) * 5.2); o.rotation.z = -q * (0.75 + 0.6 * u * q); });
  }
  // 3 Blinkende Landebahn nach vorne, das Licht läuft auf den Hafen zu
  if (s >= 3) {
    b.matt(t(kasten(0.54, 0.06, 0.8), 0x3d3a78, [0, 0.05, 1.18]), t(kasten(0.6, 0.05, 0.84), GELB, [0, 0.035, 1.18]), reihe(3, i => t(kasten(0.05, 0.012, 0.14), 0xffffff, [0, 0.086, 0.92 + i * 0.25])));
    for (const g of [0, 1, 2]) b.dreht(c => c.licht([-1, 1].flatMap(q => reihe(2, i => t(ball(0.05, 6, 4), g === 0 ? 0xffffff : 0x7dffb0, [q * 0.235, 0.11, 1.5 - (i * 3 + g) * 0.13])))), [0, 0, 0], (o, T) => { o.visible = Math.floor((T - AN) * 4 + 99) % 3 === g; });
  }
  // 4 Fünf Gastraketen auf den Parkbuchten
  for (const i of s >= 4 ? [0, 1, 2, 3, 4] : [2]) { const a = -PI / 2 + (i - 2) * 0.52; b.matt(bewege(flieger(...GAESTE[i], [0.44, 0.58, 0.68, 0.5, 0.6][i], [0.13, 0.11, 0.12, 0.14, 0.1][i]), [Math.cos(a) * 0.63, 0.1, Math.sin(a) * 0.63])); }
  // 5 Kofferkarussell
  if (s >= 5) {
    const x = -0.6, w = 0.2; b.matt(t(Rohr(0.27, 0.3, 0.1, 12), 0x3a3478, [x, 0.15, w]), t(Kegel(0.14, 0.2, 8), 0xd9e2f5, [x, 0.29, w]), t(torus(0.275, 0.022, 14, 4), 0xd9e2f5, [x, 0.2, w], [PI / 2, 0, 0]));
    b.dreht(c => c.matt(KOFFER.flatMap((f, i) => { const a = i * 1.047; return bewege([t(kasten(0.13, 0.11, 0.075), f, [0, 0.06, 0]), t(kasten(0.05, 0.03, 0.02), 0x3a3478, [0, 0.13, 0]), t(kasten(0.02, 0.112, 0.08), CREME, [-0.03, 0.06, 0])], [Math.cos(a) * 0.205, 0, Math.sin(a) * 0.205], [0, PI / 2 - a, 0]); })), [x, 0.2, w], (o, T) => { o.rotation.y = -(T - AN) * 1.1; });
  }
  // 6 Pommesbude mit einer Riesentüte auf dem Dach
  if (s >= 6) {
    const tuetePommes = [t(offen(0.17, 0.12, 0.22, 4), 0x2f9bff, [0, 0.11, 0], [0, PI / 4, 0]), t(offen(0.158, 0.146, 0.05, 4), 0xffffff, [0, 0.12, 0], [0, PI / 4, 0], [1.03, 1, 1.03]), ...reihe(8, i => t(kasten(0.04, 0.26, 0.04), i % 2 ? 0xffd23f : 0xffb52e, [-0.1 + (i % 4) * 0.066, 0.25 + (i * 5 % 3) * 0.035, i < 4 ? -0.04 : 0.05], [i < 4 ? -0.12 : 0.12, 0, (1.5 - i % 4) * 0.12]))];
    b.matt(bewege([t(Kiste(0.44, 0.22, 0.26, 0.03), 0x35b8a8, [0, 0.11, 0]), t(kasten(0.48, 0.035, 0.32), 0xfff1d8, [0, 0.235, 0.01]), ...[-0.2, 0.2].map(q => t(kasten(0.03, 0.26, 0.03), 0xfff1d8, [q, 0.36, -0.09])), ...reihe(6, i => t(kasten(0.085, 0.02, 0.34), i % 2 ? ROT : 0xffffff, [-0.213 + i * 0.085, 0.5, 0.03], [0.3, 0, 0])), ...bewege(punkt(0xe9edf5), [0.02, 0.18, -0.03], [0, 0, 0], 0.23), ...bewege(tuetePommes, [0, 0.52, -0.02], [0, 0.2, 0], 1.25)], [0.6, 0.1, 0.12], [0, -0.3, 0]));
  }
  // 7 Waschanlage mit Schaum, auf eigenem Steg rechts
  if (s >= 7) {
    const x = 1.1, w = -0.28; b.matt(t(kasten(0.72, 0.09, 0.5), 0x7472b8, [x, 0.05, w]), [-1, 1].map(q => t(kasten(0.08, 0.72, 0.34), 0x3fa8ff, [x + q * 0.29, 0.45, w])), t(Kiste(0.74, 0.17, 0.4, 0.04), WEISS, [x, 0.88, w]), t(kasten(0.6, 0.06, 0.02), 0x3fa8ff, [x, 0.88, w + 0.21]), bewege(flieger(ROT, WEISS, 0.36, 0.1), [x, 0.08, w]));
    b.matt([[-0.12, 0.13, 0.17, 0.1], [0.08, 0.12, 0.2, 0.09], [0.17, 0.15, 0.12, 0.07], [-0.2, 0.15, 0.1, 0.07], [0.02, 0.6, 0.02, 0.09], [-0.09, 0.42, 0.1, 0.06], [0.1, 0.36, 0.09, 0.055]].map(([a, h, c, r]) => t(ball(r, 7, 4), 0xffffff, [x + a, h, w + c])));
    for (const q of [-1, 1]) b.dreht(c => c.matt(t(Rohr(0.022, 0.022, 0.62, 5), DUNKEL), reihe(5, i => t(okta(0.105), i % 2 ? 0xff7ac0 : 0x35d6ff, [0, -0.24 + i * 0.12, 0], [0, i * 0.8, 0], [1, 0.72, 1]))), [x + q * 0.17, 0.46, w - 0.04], (o, T) => { o.rotation.y = q * T * 5; });
    for (const i of [0, 1, 2]) b.dreht(c => c.glas(t(ball(0.075, 8, 5), 0xd9f6ff)), [x, 0.9, w], (o, T) => { const u = runde(T, 3.2, i / 3); o.position.set(x + Math.sin(u * 8 + i * 2) * 0.12 + (i - 1) * 0.16, 0.95 + u * 0.8, w + 0.1); o.scale.setScalar(Math.max(0.001, Math.sin(u * PI)) * (1.2 - i * 0.2)); });
  }
  // 8 Abschlepprakete: kreist über dem Hafen, am Haken hängt eine Rakete mit Pflaster
  if (s >= 8) b.dreht(c => {
    c.matt(bewege(flieger(ORANGE, DUNKEL, 0.5, 0.14, 8), [0.35, 0, 0.98], [0, 0, -PI / 2]), t(kasten(0.3, 0.03, 0.03), DUNKEL, [-0.08, 0.17, 0.98], [0, 0, -0.5]), stab([-0.2, 0.24, 0.98], [-0.2, -0.16, 0.98], 0.012, 0xfff3a0, 3));
    c.matt(bewege([...flieger(0xbfe6ff, 0x6a8ad8, 0.32, 0.1), t(kasten(0.13, 0.045, 0.02), 0xffd9a8, [0, 0.2, 0.1], [0, 0, 0.7]), t(kasten(0.13, 0.045, 0.02), 0xffd9a8, [0, 0.2, 0.105], [0, 0, -0.7])], [-0.2, -0.16, 0.98], [0, 0, PI - 0.35])); c.licht(t(ball(0.05, 6, 4), 0xffe14d, [0.45, 0.17, 0.98]), t(Kegel(0.08, 0.32, 6), 0xffa82e, [0.2, 0, 0.98], [0, 0, PI / 2]));
  }, [0, 1.42, 0], (o, T) => { o.rotation.y = (T - AN) * 0.62 + 0.5; o.position.y = 1.42 + Math.sin(T * 1.7) * 0.05; });
  // 9 Regal voller Raketen
  if (s >= 9) {
    const w = -1.02; b.matt([-0.51, -0.17, 0.17, 0.51].map(x => t(kasten(0.05, 1.7, 0.28), 0xffb055, [x, 0.95, w])), reihe(5, i => t(kasten(1.08, 0.05, 0.31), 0xffc97a, [0, 0.12 + i * 0.42, w])), t(kasten(1.02, 1.68, 0.03), 0x5a2f9a, [0, 0.95, w - 0.13]), t(kasten(0.3, 0.3, 0.2), 0x4a4790, [0, 0, w]));
    b.matt(reihe(12, i => bewege(kleinrakete([WEISS, 0xffe14d, 0x7fe9ff, 0xff8fc4, 0x9ff0a0][i * 3 % 5], [ROT, BLAU, LILA, ORANGE, TUERKIS][i * 2 % 5]), [(i % 3 - 1) * 0.34, 0.13 + Math.floor(i / 3) * 0.42, w + 0.02], [0, 0, 0], 0.95)));
  }
  // 10 Kuckucksuhr obendrauf, statt des Kuckucks kommt eine Rakete heraus
  if (s >= 10) {
    const y = 1.84, w = -1.0; b.matt(t(kasten(0.72, 0.56, 0.3), 0x9a4f2a, [0, y + 0.28, w]), [-1, 1].map(q => t(Kiste(0.62, 0.09, 0.42, 0.03), 0x2fa35a, [q * 0.23, y + 0.7, w], [0, 0, -q * 0.66])), t(new THREE.CircleGeometry(0.36, 3, PI / 6), 0x9a4f2a, [0, y + 0.64, w + 0.14]), t(scheibe(0.2, 14), 0xfff8e4, [0, y + 0.22, w + 0.157]), kreis(12, 0.165, (x, h, a, i) => t(kasten(i % 3 ? 0.015 : 0.03, i % 3 ? 0.015 : 0.03, 0.012), DUNKEL, [x, y + 0.22 + h, w + 0.165])), t(kasten(0.2, 0.2, 0.02), DUNKEL, [0, y + 0.57, w + 0.156]));
    for (const [lang, v] of [[0.15, 0.9], [0.1, 0.12]]) b.dreht(c => c.matt(t(kasten(0.03, lang, 0.015), ROT, [0, lang / 2 - 0.015, 0])), [0, y + 0.22, w + 0.18], (o, T) => { o.rotation.z = -(T - AN) * v; });
    b.dreht(c => c.matt(stab([0, 0, 0], [0, -0.3, 0], 0.012, 0xffe9a8, 3), t(ball(0.075, 8, 4), GELB, [0, -0.34, 0], [0, 0, 0], [1, 1, 0.4])), [0, y + 0.01, w + 0.2], (o, T) => { o.rotation.z = Math.sin((T - AN) * 3.3) * 0.42; });
    b.dreht(c => { c.matt(bewege(flieger(ROT, GELB, 0.22, 0.07, 6), [0, 0, 0], [PI / 2 - 0.35, 0, 0], 1.2), t(kasten(0.035, 0.035, 0.42), CREME, [0, 0, -0.18])); }, [0, y + 0.56, w + 0.1], (o, T) => { const u = runde(T, 4.2, 0.72), k = weich(0, 0.07, u) * (1 - weich(0.42, 0.5, u)); o.position.z = w - 0.1 + k * 0.62 + (k > 0.9 ? Math.sin(T * 13) * 0.03 : 0); o.visible = k > 0.05; });
  }
};

// ---------- Satellitenkette ----------
// Zieht außen um den Ring, in derselben Ebene. Winkel 90 Grad ist genau vorne
const KETTE = 5.12, amRing = (a, r = KETTE, hoch = 0) => [Math.cos(a) * r, hoch, Math.sin(a) * r], satellit = (i, gross, mehr = []) => bewege([t(kasten(0.24, 0.24, 0.24), [GELB, 0xffffff, 0xff9f5a][i % 3], [0, 0, 0]), t(kasten(0.2, 0.05, 0.26), 0x5a3fb8, [0, 0, 0.005]), ...[-1, 1].flatMap(q => [t(kasten(0.4, 0.02, 0.24), 0x2f6bff, [q * 0.36, 0, 0], [0.5, 0, 0]), t(kasten(0.03, 0.026, 0.25), 0xbfe0ff, [q * 0.36, 0, 0], [0.5, 0, 0])]), t(tuete(0.13, 0.1, 6), 0xf4f6ff, [0, 0.19, 0.02], [PI, 0, 0]), ...mehr], [0, 0, 0], [0, 0, 0], gross);
const aufKette = (teile, a, hoch = 0) => bewege(teile, amRing(a, KETTE, hoch), [0, PI / 2 - a, 0]);
const TUTU = [t(tuete(0.32, 0.16, 8), 0xff8fd0, [0, -0.1, 0])];
export const Satellitenkette = (b, s) => {
  const zahl = s >= 5 ? 20 : s >= 3 ? 5 : 1, lauf = T => -(T - AN) * 0.13 + (s >= 5 ? 0 : s >= 3 ? 0.35 : 0.1), winkel = i => PI / 2 + (s >= 5 ? i / 20 * 2 * PI : (i - (zahl - 1) / 2) * 0.2), gross = s >= 3 ? 1 : 1.75, unter = s >= 10 ? 0.44 : 0;
  // 1 und 3 und 5: ein, fünf, zwanzig Satelliten. 8: Jeder zweite trägt ein Röckchen, die beiden Gruppen tanzen gegeneinander
  for (const g of [0, 1]) if (g < zahl) b.kreist(c => c.matt(reihe(zahl, i => i % 2 === g ? aufKette(satellit(i, gross, s >= 8 && g ? TUTU : []), winkel(i), unter) : [])), (o, T) => { ringlauf(o, lauf(T) + (s >= 8 ? Math.sin((T - AN) * 1.3) * (g ? 0.045 : -0.045) : 0)); if (s >= 8) o.position.y = Math.sin((T - AN) * 2.6 + g * PI) * 0.13; });
  // 2 Blinkende Antennen
  if (s >= 2) { b.kreist(c => c.matt(reihe(zahl, i => aufKette(bewege([t(kasten(0.02, 0.24, 0.02), WEISS, [0.09, 0.22, 0]), t(kasten(0.02, 0.24, 0.02), WEISS, [-0.09, 0.22, 0])], [0, 0, 0], [0, 0, 0], gross), winkel(i), unter))), (o, T) => ringlauf(o, lauf(T))); for (const g of [0, 1]) b.kreist(c => c.licht(reihe(zahl, i => aufKette(bewege([t(okta(0.075), g ? 0x7dffb0 : 0xff4a5e, [g ? 0.09 : -0.09, 0.37, 0])], [0, 0, 0], [0, 0, 0], gross), winkel(i), unter))), (o, T) => { ringlauf(o, lauf(T)); o.visible = Math.floor((T - AN) * 2.6 + 99) % 2 === g; }); }
  // 4 Leuchtende Schnur, ab fünf ist sie rundum zu
  if (s >= 4) b.kreist(c => c.licht(t(torus(KETTE, s >= 10 ? 0.045 : 0.03, s >= 5 ? 72 : 20, 3, s >= 5 ? 2 * PI : 1.15), 0xfff0a0, [0, 0, 0], [PI / 2, s >= 5 ? 0 : -(PI / 2 - 0.575), 0])), (o, T) => ringlauf(o, lauf(T)));
  // 6 Roboter mit Besen reitet auf einem Satelliten
  if (s >= 6) b.kreist(c => { const l = x => aufKette(x, PI / 2 + 0.16, unter); c.matt(l([t(Kiste(0.24, 0.26, 0.2, 0.04), 0x9fb4d8, [0, 0.32, 0]), t(Kiste(0.28, 0.2, 0.22, 0.05), TUERKIS, [0, 0.56, 0]), t(kasten(0.2, 0.09, 0.02), DUNKEL, [0, 0.57, 0.115]), t(kasten(0.02, 0.1, 0.02), WEISS, [0, 0.7, 0])])); c.licht(l([-0.05, 0.05].map(x => t(ball(0.028, 6, 3), 0x7dffb0, [x, 0.57, 0.13])).concat(t(ball(0.035, 6, 3), ORANGE, [0, 0.77, 0]))));
    c.dreht(d => d.matt(t(kasten(0.028, 0.62, 0.028), 0xa9764a, [0, -0.1, 0]), t(tuete(0.11, 0.22, 6), GELB, [0, -0.44, 0]), t(kasten(0.13, 0.03, 0.03), ROT, [0, -0.33, 0])), amRing(PI / 2 + 0.1, KETTE + 0.2, 0.4 + unter), (o, T) => { o.rotation.z = 0.35 + Math.sin((T - AN) * 6) * 0.4; }); }, (o, T) => ringlauf(o, lauf(T)));
  // 7 Kugeln wie Bonbons zwischen den Satelliten
  if (s >= 7) b.kreist(c => { const r = s >= 10 ? 0.25 : 0.17; c.glanz(reihe(s >= 10 ? 32 : 20, i => { const n = s >= 10 ? 32 : 20, a = winkel(0) + (i + 0.5) / n * 2 * PI, f = s >= 10 ? [0xffffff, 0xffe3f4, 0xffd98a, 0xe4f4ff][i % 4] : BUNT5[i % 5]; return t(ball(r, 7, 5), m => s < 10 && Math.abs(Math.sin(Math.atan2(m.y, Math.hypot(m.x, m.z) - KETTE) * 1.5)) > 0.72 ? 0xffffff : f, amRing(a)); })); }, (o, T) => ringlauf(o, lauf(T)));
  // 9 Stern als Anhänger, er bleibt vorne und schwingt
  if (s >= 9) b.kreist(c => c.dreht(d => { d.glanz(t(Stern(), 0xffc928, [0, s >= 10 ? -0.98 : -0.78, 0.03], [0, 0, 0], s >= 10 ? [0.62, 0.62, 0.7] : [0.42, 0.42, 0.6]), t(torus(0.09, 0.028, 10, 4), 0xffe690, [0, -0.13, 0]), t(torus(0.07, 0.024, 10, 4), 0xffe690, [0, -0.27, 0], [0, PI / 2, 0])); d.licht(t(ball(s >= 10 ? 0.17 : 0.11, 10, 5), 0xff5fb0, [0, s >= 10 ? -0.98 : -0.78, s >= 10 ? 0.2 : 0.14], [0, 0, 0], [1, 1, 0.6])); }, amRing(PI / 2, KETTE + 0.08), (o, T) => { o.rotation.z = 0.3 + Math.sin((T - AN) * 1.6) * 0.14; o.rotation.x = -0.2; }), (o, T) => ringlauf(o, 0));
};

// ---------- Mini-Alien ----------
// Tropfenförmiger Körper, vier kurze Arme, zwei Augen im Gesicht. Höhe 0,62
const HAUT = 0x3fd6a0, FLECK = 0x1f9d86, koerper = (f, n = 9) => t(Dreh([[0, 0.05], [0.17, 0.04], [0.23, 0.13], [0.21, 0.28], [0.15, 0.42], [0.08, 0.52], [0, 0.56]], n), f);
const alien = (f, fleck, bauch) => [koerper(f), ...[[-0.13, 0.14, 0.16], [0.18, 0.24, 0.08], [-0.17, 0.33, 0.02]].map(([x, y, w]) => t(ball(0.05, 6, 3), fleck, [x, y, w])), ...[-1, 1].flatMap(q => [t(ball(0.075, 6, 4), ORANGE, [q * 0.1, 0.03, 0.06], [0, 0, 0], [1, 0.6, 1.5]), t(rohrform([[q * 0.16, 0.27, 0.05], [q * 0.29, 0.22, 0.09], [q * 0.33, 0.33, 0.12]], 0.028, 4, 4), f), t(ball(0.04, 5, 3), fleck, [q * 0.33, 0.35, 0.12])]), ...augen(0.075, 0.35, 0.115, 0.07, 0.2, 8), t(torus(0.055, 0.016, 7, 3, PI), AUGE, [0, 0.235, 0.2], [0.1, 0, PI]), bauch ? t(ball(0.1, 8, 4), bauch, [0, 0.14, 0.15], [0, 0, 0], [1, 0.95, 0.5]) : null].filter(Boolean);
const freund = f => [koerper(f, 7), ...augen(0.07, 0.34, 0.12, 0.065, 0.2, 6), t(tuete(0.035, 0.16, 4), f, [0.07, 0.6, 0], [0, 0, -0.35]), t(tuete(0.035, 0.16, 4), f, [-0.07, 0.6, 0], [0, 0, 0.35])];
const FREUNDE = [0xff7ab8, 0xffd23f, 0x5fb4ff, 0xb07bff];
const zelt = (f, g) => [t(new THREE.CylinderGeometry(0.34, 0.34, 0.46, 3, 1), m => Math.abs(m.z) < 0.1 ? g : f, [0, 0.16, 0], [PI / 2, 0, 0], [1, 1, 1]), t(new THREE.CircleGeometry(0.17, 3, PI / 2), DUNKEL, [0, 0.1, 0.236])];
export const MiniAlien = (b, s) => {
  const x0 = s >= 6 ? -0.15 : 0, weite = s >= 8 ? 0.42 : 0.75;
  // 1 bis 4 Das grüne Alien hüpft über den Ring. 2: ein drittes Auge am Stiel, 3: der Bauch leuchtet, 4: es sitzt auf einem Hüpfball
  const weg = T => { const u = runde(T, 7.2, 0.25), k = u < 0.5 ? u * 4 - 1 : 3 - u * 4; return { x: x0 + Math.sin(k * PI / 2) * weite, hin: u < 0.5 ? 1 : -1, h: Math.abs(Math.sin((T - AN) * 3.6)) }; }, auf = s >= 4 ? 0.36 : 0, g = s >= 4 ? 1.05 : s >= 2 ? 1.25 : 1.35;
  b.dreht(c => {
    c.matt(bewege(alien(HAUT, FLECK, s >= 3 ? null : 0xb8f5d0), [0, auf, 0], [0, 0, 0], g));
    if (s >= 2) { c.matt(bewege([t(rohrform([[0, 0.53, 0], [0.03, 0.66, 0.02], [0, 0.78, 0.04]], 0.026, 5, 4), HAUT)], [0, auf, 0], [0, 0, 0], g)); c.dreht(d => d.matt(bewege([t(ball(0.105, 9, 6), 0xffffff), t(kappe(0.111, 0.75, 9, 2), 0x7a2fe8), t(kappe(0.116, 0.4, 8, 1), AUGE)], [0, 0, 0], [0, 0, 0], g)), [0, auf + 0.85 * g, 0.04 * g], (o, T) => { o.rotation.y = Math.sin((T - AN) * 1.9) * 0.8; o.rotation.x = Math.sin((T - AN) * 1.3) * 0.25; }); }
    if (s >= 3) c.dreht(d => d.licht(t(ball(0.11, 9, 5), 0xf4ff8a, [0, 0, 0], [0, 0, 0], [1.05, 1, 0.55])), [0, auf + 0.15 * g, 0.165 * g], (o, T) => { o.scale.setScalar(g * (1 + 0.16 * Math.sin((T - AN) * 5))); });
    if (s >= 4) c.dreht(d => d.matt(t(Kugel(0.25, 1), 0xff4f9a, [0, 0.24, 0]), [-1, 1].flatMap(q => [t(rohrform([[q * 0.09, 0.42, 0.12], [q * 0.14, 0.58, 0.15], [q * 0.2, 0.62, 0.15]], 0.03, 4, 4), 0xffd23f)])), [0, 0, 0], (o, T) => { const h = weg(T).h; o.scale.set(1 + (1 - h) * 0.14, 1 - (1 - h) * 0.2, 1 + (1 - h) * 0.14); });
  }, [0, 0.02, s >= 5 ? 0.24 : 0], (o, T) => { const w = weg(T); o.position.x = w.x; o.position.y = 0.02 + w.h * (s >= 4 ? 0.34 : 0.22); o.rotation.y = w.hin * 0.45; o.rotation.z = -w.hin * 0.08 * w.h; });
  // 5 Vier Freunde stehen hinten und hüpfen im Wechsel
  if (s >= 5) for (const i of [0, 1, 2, 3]) if (s < 9 || i === 3) b.dreht(c => c.matt(bewege(freund(FREUNDE[i]), [0, 0, 0], [0, 0, 0], 0.86)), [0, 0.02, 0], (o, T) => { const h = Math.max(0, Math.sin((T - AN) * 3.6 + i * 1.6)); o.position.set([-0.92, -0.5, 0.32, 0.86][i], 0.02 + h * 0.16, [-0.02, -0.22, -0.24, 0.12][i]); o.rotation.z = Math.sin((T - AN) * 3.6 + i) * 0.12; });
  // 6 Campingplatz mit zwei Zelten und Lagerfeuer, rechts
  if (s >= 6) {
    b.matt(bewege(zelt(0xffb52e, 0xff7a2f), [0.62, 0.02, -0.26], [0, -0.35, 0], 1.05), bewege(zelt(0x3f8cff, 0x9fd8ff), [1.08, 0.0, -0.12], [0, -0.55, 0], 0.9), kreis(6, 0.1, (x, w) => t(Kugel(0.035, 0), 0x9a94c0, [0.72 + x, 0.03, 0.3 + w])), reihe(3, i => t(Rohr(0.02, 0.02, 0.17, 4), 0x8a5a3a, [0.72, 0.06, 0.3], [1.1, i * 2.1, 0])));
    b.dreht(c => c.licht(t(tuete(0.075, 0.2, 5), 0xff9a1f, [0, 0.1, 0]), t(tuete(0.04, 0.13, 5), 0xfff3a0, [0, 0.08, 0.03])), [0.72, 0.05, 0.3], (o, T) => { o.scale.set(1, 1 + 0.25 * Math.sin(T * 9), 1); o.rotation.y = T * 2; });
  }
  // 7 Alien auf dem Einrad fährt im Kreis um das Lager
  if (s >= 7) b.dreht(c => { c.matt(bewege(freund(0xff9a4a), [0, 0.36, 0], [0, 0, 0], 0.72), stab([0, 0.14, 0], [0, 0.38, 0], 0.02, WEISS, 4), t(ball(0.05, 6, 3), GELB, [0, 0.38, 0], [0, 0, 0], [1.4, 0.5, 1])); c.dreht(d => d.matt(t(torus(0.13, 0.025, 12, 4), DUNKEL, [0, 0, 0], [0, PI / 2, 0]), reihe(3, i => t(kasten(0.015, 0.25, 0.015), 0xd9e2f5, [0, 0, 0], [i * 1.047, 0, 0]))), [0, 0.15, 0], (o, T) => { o.rotation.x = T * 7; }); }, [0, 0, 0], (o, T) => { const a = (T - AN) * 1.25 + 1.2; o.position.set(0.7 + Math.cos(a) * 0.44, 0.02, 0.1 + Math.sin(a) * 0.36); o.rotation.y = -a; o.rotation.z = Math.sin(T * 4) * 0.12; });
  // 8 Reisebus voller Aliens, links hinten
  if (s >= 8) b.dreht(c => {
    c.matt(t(Kiste(1.0, 0.36, 0.38, 0.07), 0x22b8c8, [0, 0.32, 0]), t(kasten(1.012, 0.07, 0.392), 0xffe14d, [0, 0.24, 0]), t(Kiste(0.92, 0.09, 0.34, 0.03), 0xfff8e4, [0, 0.53, 0]), t(kasten(0.02, 0.2, 0.3), 0xbff2ff, [0.503, 0.38, 0]), [-0.3, 0.3].map(x => t(Rohr(0.1, 0.1, 0.42, 9), AUGE, [x, 0.1, 0], [PI / 2, 0, 0])), [-0.3, 0.3].map(x => t(Rohr(0.045, 0.045, 0.44, 6), GELB, [x, 0.1, 0], [PI / 2, 0, 0])));
    c.licht(t(kasten(0.86, 0.16, 0.012), 0xfff3c4, [-0.02, 0.4, 0.192])); c.matt(reihe(4, i => [t(ball(0.075, 7, 4), [HAUT, ...FREUNDE][i], [-0.34 + i * 0.215, 0.39, 0.2], [0, 0, 0], [1, 1.1, 0.4]), ...bewege(augen(0.03, 0, 0, 0.03, 0, 5), [-0.34 + i * 0.215, 0.41, 0.225])]), t(Kiste(0.3, 0.15, 0.2, 0.03), ROT, [-0.2, 0.64, 0]), t(Kiste(0.22, 0.12, 0.2, 0.03), LILA, [0.1, 0.63, 0]));
  }, [-0.78, 0.02, -0.28], (o, T) => { o.position.y = 0.02 + Math.abs(Math.sin((T - AN) * 6)) * 0.02; o.rotation.z = Math.sin((T - AN) * 3) * 0.025; });
  // 9 Pyramide aus sechs Aliens, sie wackelt
  if (s >= 9) { const p = [[-0.27, 0], [0, 0], [0.27, 0], [-0.135, 0.42], [0.135, 0.42], [0, 0.84]]; for (const e of [0, 1, 2]) b.dreht(c => c.matt(p.flatMap(([x, y], i) => y === e * 0.42 ? bewege(freund([...FREUNDE, 0xff9a4a, HAUT][i]), [x, y, 0], [0, 0, 0], 0.8) : [])), [0.12, 0.02, -0.3], (o, T) => { o.position.x = 0.12 + Math.sin((T - AN) * 2.4) * 0.05 * e; o.rotation.z = -Math.sin((T - AN) * 2.4) * 0.04 * e; }); }
  // 10 Die Alien-Mama schwebt vor dem Ring, hält sich am Rand fest und schaut von unten herein
  if (s >= 10) b.dreht(c => {
    c.matt(t(Dreh([[0, -0.5], [0.62, -0.5], [0.72, 0.05], [0.62, 0.5], [0.4, 0.82], [0, 0.95]], 14), 0x2fc08c), [[-0.42, 0.42, 0.42, 0.11], [0.5, 0.2, 0.42, 0.09], [0.3, 0.68, 0.33, 0.08]].map(([x, y, w, r]) => t(ball(r, 7, 4), FLECK, [x, y, w])), augen(0.25, 0.3, 0.52, 0.22, 0.2, 12), t(torus(0.17, 0.035, 10, 4, PI), AUGE, [0, 0.0, 0.7], [0.1, 0, PI]), [-1, 1].map(q => t(ball(0.1, 7, 4), 0xff9ac4, [q * 0.47, 0.03, 0.52], [0, 0, 0], [1, 0.7, 0.4])), [-1, 1].flatMap(q => reihe(4, i => t(ball(0.12, 7, 4), 0xff4fb0, [q * (0.12 + i * 0.13), 0.93 - i * i * 0.035, 0.1]))), t(ball(0.13, 7, 4), 0xff4fb0, [0, 0.98, 0.08]));
    c.dreht(d => d.matt([-1, 1].map(q => t(kappe(0.232, 1.45, 10, 2), 0x2aa87a, [q * 0.25, 0, 0], [-0.2, q * 0.15, 0]))), [0, 0.3, 0.52], (o, T) => { o.visible = runde(T, 3.4, 0.1) > 0.94; });
  }, [0.05, -0.8, 1.2], (o, T) => { const u = T - AN; o.position.y = -0.8 + Math.sin(u * 1.1) * 0.13; o.rotation.set(-0.12, Math.sin(u * 0.8) * 0.25, Math.sin(u * 1.1 + 0.6) * 0.06); });
  if (s >= 10) b.matt([-1, 1].flatMap(q => [t(ball(0.15, 8, 5), 0x2fc08c, [0.05 + q * 0.62, 0.04, 0.78], [0, 0, 0], [1, 0.75, 1]), ...reihe(3, i => t(ball(0.055, 6, 3), 0x2fc08c, [0.05 + q * 0.62 + (i - 1) * 0.1, 0.06, 0.64]))]));
};

// ---------- Ringstation ----------
// Steht links am Ring. Die Achse läuft schräg nach vorne links, damit man Räder und Rohr zugleich sieht
const STATION = 0xf4f6ff, wohnrad = (r, dick, farbe, n) => [t(torus(r, dick, 20, 5), STATION, [0, 0, 0], [0, PI / 2, 0]), t(torus(r, dick * 1.12, 20, 3), farbe, [0, 0, 0], [0, PI / 2, 0], [0.45, 1, 1]), ...kreis(n, r / 2, (x, y, a) => t(kasten(0.05, r, 0.05), 0xc9d2ee, [0, y, x], [PI / 2 - a, 0, 0])), t(Rohr(0.27, 0.27, 0.13, 10), farbe, [0, 0, 0], [0, 0, PI / 2])];
export const Ringstation = (b, s) => {
  b.matt(t(Kiste(0.62, 0.1, 0.5, 0.04), 0x6a68a8, [0.05, 0.03, 0]), stab([-0.12, 0.05, 0], [-0.12, 0.6, 0], 0.05, 0xc9d2ee), stab([0.24, 0.05, 0], [0.24, 0.6, 0], 0.05, 0xc9d2ee));
  versetzt(b, [0.02, 0.74, 0], [0, 0.72, 0], 1, c => {
    // 1 Rohr mit Fenstern
    c.matt(t(Rohr(0.21, 0.21, 1.2, 12), m => Math.abs(m.x + 0.44) < 0.07 || Math.abs(m.x - 0.44) < 0.07 ? ORANGE : STATION, [0, 0, 0], [0, 0, PI / 2]), t(Rohr(0.21, 0.13, 0.13, 12), 0x8f9cc8, [0.66, 0, 0], [0, 0, PI / 2]), t(Rohr(0.13, 0.21, 0.13, 12), 0x8f9cc8, [-0.66, 0, 0], [0, 0, PI / 2]));
    c.licht(reihe(4, i => t(scheibe(0.072, 9), 0xffe27a, [-0.3 + i * 0.2, 0.05, 0.214], [-0.2, 0, 0])));
    // 2 Glaskugel zum Gucken, vorne am Rohr
    if (s >= 2) { c.glas(t(ball(0.27, 12, 7), 0xa8ecff, [-0.86, 0, 0])); c.matt(t(torus(0.19, 0.04, 12, 4), GELB, [-0.68, 0, 0], [0, PI / 2, 0]), bewege([...kopf(0xe9edf5), t(torus(0.5, 0.09, 10, 4, PI), 0x3a3478, [0, 0.02, 0])], [-0.87, -0.02, 0.02], [0, -0.75, 0], 0.27)); }
    // 3 Drehendes Wohnrad, 7 ein zweites dreht sich dagegen
    if (s >= 3) c.dreht(d => { d.matt(wohnrad(0.56, 0.1, 0x3f8cff, 4)); d.licht(kreis(8, 0.665, (x, y, a) => t(kasten(0.1, 0.03, 0.12), 0xffe27a, [0, y, x], [PI / 2 - a + PI / 2, 0, 0]), 0.39)); }, [0.14, 0, 0], (o, T) => { o.rotation.x = (T - AN) * 0.55; });
    if (s >= 7) c.dreht(d => { d.matt(wohnrad(0.4, 0.085, ROSA, 3)); d.licht(kreis(6, 0.49, (x, y, a) => t(kasten(0.08, 0.03, 0.1), 0x9ff0ff, [0, y, x], [PI - a, 0, 0]), 0.52)); }, [0.5, 0, 0], (o, T) => { o.rotation.x = -(T - AN) * 0.85; });
  });
  // 4 Gelbe Sonnensegel oben, wie Flügel
  if (s >= 4) { b.matt(stab([0.3, 0.9, -0.24], [0.3, 1.78, -0.24], 0.035, 0xc9d2ee)); for (const q of [-1, 1]) b.dreht(c => { c.matt(t(kasten(0.66, 0.42, 0.03), 0xffc21f, [q * 0.38, 0, 0]), reihe(3, i => t(kasten(0.03, 0.44, 0.045), 0xff8a1f, [q * (0.16 + i * 0.22), 0, 0])), t(kasten(0.68, 0.03, 0.045), 0xff8a1f, [q * 0.38, 0, 0])); }, [0.3, 1.52, -0.24], (o, T) => { o.rotation.y = q * (0.28 + Math.sin((T - AN) * 1.4) * 0.16); o.rotation.x = -0.25; }); }
  // 5 Balkon mit Grill, vorne rechts
  if (s >= 5) {
    const x = 0.52, w = 0.42, y = 0.42; b.matt(t(kasten(0.62, 0.05, 0.4), 0xa9764a, [x, y, w]), reihe(5, i => t(kasten(0.025, 0.17, 0.025), 0xfff1d8, [x - 0.29 + i * 0.145, y + 0.1, w + 0.18])), t(kasten(0.62, 0.03, 0.03), 0xfff1d8, [x, y + 0.19, w + 0.18]), stab([x - 0.2, y, w - 0.1], [0.22, 0.12, 0.1], 0.03, 0xc9d2ee, 4), t(kappe(0.12, 1.5, 9, 3).rotateX(PI / 2), ROT, [x + 0.12, y + 0.29, w - 0.02]), t(scheibe(0.115, 9), 0x3a2a3a, [x + 0.12, y + 0.29, w - 0.02], FLACH), [-0.05, 0.03].map(q => t(Rohr(0.02, 0.02, 0.13, 5), 0xc9602a, [x + 0.12 + q, y + 0.305, w - 0.02], [PI / 2, 0.3, 0])), reihe(3, i => stab([x + 0.12, y + 0.2, w - 0.02], [x + 0.12 + Math.cos(i * 2.1) * 0.09, y + 0.02, w - 0.02 + Math.sin(i * 2.1) * 0.09], 0.012, DUNKEL, 3)), bewege([...wicht(0xe9edf5), ...aufKopf(t(Rohr(0.2, 0.2, 0.5, 6), 0xffffff, [0, 1.75, 0]), t(ball(0.33, 7, 4), 0xffffff, [0, 2.05, 0], [0, 0, 0], [1, 0.7, 1]))], [x - 0.14, y + 0.02, w - 0.04], [0, 0.4, 0], 0.18));
    for (const i of [0, 1, 2]) b.dreht(c => c.matt(t(ball(0.07, 6, 4), 0xffffff)), [0, 0, 0], (o, T) => { const u = runde(T, 3, i / 3); o.position.set(x + 0.12 + Math.sin(u * 6 + i) * 0.05, y + 0.38 + u * 0.55, w - 0.02); o.scale.setScalar(Math.max(0.001, Math.sin(u * PI)) * 1.1); });
  }
  // 6 Astronaut am Seil, links oben
  if (s >= 6) b.dreht(c => c.matt(bewege([t(Kugel(0.5, 1), 0xffffff, [0, 0, 0], [0, 0, 0], [1, 1.1, 0.95]), t(Kugel(0.5, 1), 0xffffff, [0, 0.84, 0.03]), t(kappe(0.52, 0.95, 9, 2), 0x2b3a94, [0, 0.86, 0.05]), t(ball(0.12, 6, 4), 0xffffff, [-0.16, 1.03, 0.5], [0, 0, 0], [1, 1, 0.3]), t(Kiste(0.6, 0.6, 0.3, 0.08), ORANGE, [0, 0.1, -0.5]), ...[-1, 1].flatMap(q => [t(Rohr(0.13, 0.13, 0.55, 6), 0xe4eaf8, [q * 0.6, 0.35, 0.05], [0, 0, q * 0.9]), t(Rohr(0.15, 0.17, 0.5, 6), 0xe4eaf8, [q * 0.25, -0.65, 0.05], [0, 0, q * 0.25])])], [0, 0, 0], [0, 0, 0], 0.24)), [-0.86, 1.5, 0.12], (o, T) => { const u = T - AN; o.position.set(-0.86 + Math.sin(u * 0.9) * 0.08, 1.5 + Math.sin(u * 1.3) * 0.08, 0.12); o.rotation.set(0.15, 0.3 + Math.sin(u * 0.7) * 0.4, 0.35 + Math.sin(u * 1.1) * 0.25); });
  if (s >= 6) b.matt(t(rohrform([[-0.5, 0.95, 0.3], [-0.72, 1.12, 0.32], [-0.62, 1.3, 0.2], [-0.86, 1.45, 0.08]], 0.018, 10, 4), 0xffe14d));
  // 8 Schwimmbad als Kugel, oben auf dem Rohr
  if (s >= 8) {
    const x = -0.24, y = 1.4, w = -0.05; b.matt(stab([x, 0.9, w], [x, y - 0.28, w], 0.05, 0xc9d2ee), t(torus(0.17, 0.035, 10, 4), GELB, [x, y - 0.3, w], [PI / 2, 0, 0]), t(new THREE.SphereGeometry(0.33, 12, 4, 0, 2 * PI, PI / 2, PI / 2), 0x2fa8f0, [x, y, w]), t(scheibe(0.33, 12), 0x7fdcff, [x, y, w], FLACH)); b.glas(t(ball(0.36, 14, 8), 0xe4faff, [x, y, w]));
    b.dreht(c => c.matt(t(torus(0.085, 0.036, 9, 4), ROSA, [0, 0.03, 0.16], [PI / 2, 0, 0]), bewege(kopf(0xe9edf5), [0, 0.11, 0.16], [0, -1.2, 0], 0.15), t(kasten(0.1, 0.02, 0.08), 0xffe14d, [0.02, 0.012, -0.17])), [x, y, w], (o, T) => { o.rotation.y = (T - AN) * 0.8; o.position.y = y + Math.sin(T * 3) * 0.012; });
  }
  // 9 Reihenhäuser vorne am Ring
  if (s >= 9) b.matt(t(Kiste(1.36, 0.08, 0.36, 0.03), 0x6fc060, [-0.42, 0.03, 0.62]), reihe(4, i => bewege(haus([0xfff1d8, 0xffd0dc, 0xd4ecff, 0xfff0a8][i], [0xe4573d, 0x8c5ad6, 0x2f7bff, 0x22a37a][i]), [-0.92 + i * 0.33, 0.06, 0.62], [0, 0, 0], 0.29)), reihe(5, i => t(ball(0.045, 5, 3), 0x3bb968, [-1.08 + i * 0.33, 0.09, 0.77])));
  // 10 Kegelbahn auf dem Ring: Die Kugel rollt vorne herum, am Ende fallen die Kegel um
  if (s >= 10) {
    const R = 4.38, ZIEL = 2.62, ab = 0.42, treff = 0.62; b.kreist(c => c.dreht(d => d.glanz(t(Kugel(0.3, 2), 0x4a2fd0), [[0.1, 0.25, 0.13], [-0.08, 0.27, 0.12], [0.02, 0.22, 0.22]].map(p => t(ball(0.05, 6, 4), 0x120a3a, p))), [0, 0.34, 0], (o, T) => { const u = runde(T, 7, 0.12), a = misch(-0.9, ZIEL, klemm(u / treff)); o.visible = u < treff + 0.12; const q = klemm((u - treff) / 0.12); o.position.set(Math.cos(a) * R, 0.34 - q * 1.2, Math.sin(a) * (R + q * 1.4)); o.rotation.set(0, -a, 0); o.rotateX(a * R / 0.3); }), (o, T) => ringlauf(o, 0));
    for (const i of [0, 1, 2, 3, 4, 5]) b.kreist(c => c.dreht(d => d.matt(t(Dreh([[0, 0], [0.055, 0], [0.09, 0.12], [0.05, 0.27], [0.065, 0.35], [0, 0.42]], 7), m => m.y > 0.2 && m.y < 0.28 ? ROT : 0xffffff)), [0, 0, 0], (o, T) => { const u = runde(T, 7, 0.12), a = ZIEL + 0.05 + (i < 3 ? 0.075 : i < 5 ? 0.0375 : 0), r = R + (i < 3 ? (i - 1) * 0.3 : i < 5 ? (i - 3.5) * 0.3 : 0), q = klemm((u - treff + 0.01) / 0.1), z = klemm((u - 0.92) / 0.06); const f = q * (1 - z); o.position.set(Math.cos(a) * r, 0.03 + Math.sin(f * PI) * 0.35, Math.sin(a) * r); o.rotation.set(f * (1.4 + i * 0.12) * (i % 2 ? 1 : -1), 0, f * (i - 2.5) * 0.4); }), (o, T) => ringlauf(o, 0));
  }
};
