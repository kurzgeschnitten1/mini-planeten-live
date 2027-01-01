// Zeitalter 9, Mondherr: Mondbasis, Mondaufzug, Sternwarte, Riesenschirm. Der Mond steht rechts oben neben dem Planeten (AUSSEN in aussen.js).
// Mondbasis, Sternwarte und Riesenschirm: Nullpunkt ist die Mitte des Mondes, er hat hier Halbmesser 1. Mondaufzug: Nullpunkt ist der Fuß am Planeten, y läuft am Seil entlang zum Mond.
import { THREE, V, PI, t, Kiste, Kugel, Rohr, Kegel, Stern, auf, bewege } from '../bausteine.js';
import { kasten } from '../grundlagen.js';
import { AN, richtung } from '../bausatz.js';
import { klemm, misch, weich } from '../huhn.js';
import { kopf, wicht, punkt, KUEKEN } from '../figuren.js';
import { feld } from '../zutaten.js';
import { ROT, GELB, WEISS, ORANGE, DUNKEL, LILA, CREME, AUGE, kreis, reihe, offen, tuete, ball, scheibe, kappe, rohrform, stab, runde } from './hilfe.js';

const torus = (r, d, n = 16, m = 4, bogen = 2 * PI) => new THREE.TorusGeometry(r, d, m, n, bogen), okta = r => new THREE.OctahedronGeometry(r), FLACH = [-PI / 2, 0, 0], HOCH = V(0, 1, 0);
// Etwas auf den Mond stellen: [Länge, Breite] in Grad, 0/0 zeigt nach vorne, plus ist rechts und oben
const M = 0.985, aufMond = (teile, l, b, gross = 1, dreh = 0, hoch = 0) => auf(teile.flat(9).filter(Boolean), richtung([l, b]), M + hoch, gross, dreh);
const ortAm = (l, b, r = M) => richtung([l, b]).multiplyScalar(r).toArray();
// Kreis auf dem Mond um eine Mitte: stellt ein Objekt mit der Nase (+x) in Fahrtrichtung. weit: Winkel in Grad
const rundweg = (l, b, weit) => { const c = richtung([l, b]), u = V(0, 1, 0).cross(c).normalize(), w = c.clone().cross(u), k = Math.cos(weit * PI / 180), s = Math.sin(weit * PI / 180), h = V(0, 0, 0), v = V(0, 0, 0), m = new THREE.Matrix4(), q = V(0, 0, 0); return (o, a, hoch = 0) => { h.copy(c).multiplyScalar(k).addScaledVector(u, Math.cos(a) * s).addScaledVector(w, Math.sin(a) * s); v.copy(u).multiplyScalar(-Math.sin(a)).addScaledVector(w, Math.cos(a)); m.makeBasis(v, h, q.crossVectors(v, h)); o.quaternion.setFromRotationMatrix(m); o.position.copy(h).multiplyScalar(M + hoch); }; };
const KAESE = 0xffcf3f, LOCH = 0xe59a1c, RINDE = 0xffa726;

// ---------- Mondbasis ----------
const huette = (f, d, gross = 1) => bewege([t(new THREE.SphereGeometry(0.34, 11, 4, 0, 2 * PI, 0, PI / 2), f), t(offen(0.35, 0.37, 0.09, 11), d, [0, 0.03, 0]), t(offen(0.15, 0.15, 0.2, 9), f, [0, 0.07, 0.29], [PI / 2, 0, 0]), t(torus(0.14, 0.035, 8, 3), d, [0, 0.07, 0.4]), t(scheibe(0.13, 9), DUNKEL, [0, 0.07, 0.402]), t(scheibe(0.06, 8), 0xfff0a0, [0.17, 0.2, 0.235], [-0.6, 0.6, 0]), t(scheibe(0.06, 8), 0xfff0a0, [-0.17, 0.2, 0.235], [-0.6, -0.6, 0])], [0, 0, 0], [0, 0, 0], gross);
// Maus, steht auf y = 0, schaut nach +z. Lange Nase, spitze Ohren zur Seite
const maus = (f = 0xc3bfe4, mehr = []) => [t(ball(0.2, 8, 5), f, [0, 0.2, 0], [0, 0, 0], [0.9, 1.1, 0.95]), t(tuete(0.15, 0.36, 8), f, [0, 0.45, 0.13], [PI / 2 - 0.12, 0, 0]), t(ball(0.155, 8, 5), f, [0, 0.45, -0.02]), t(ball(0.04, 6, 4), 0xff5f93, [0, 0.435, 0.31]), ...[-1, 1].flatMap(q => [t(tuete(0.09, 0.26, 5), f, [q * 0.19, 0.58, -0.05], [0, 0, -q * 1.05], [1, 1, 0.45]), t(tuete(0.05, 0.17, 5), 0xffa3c4, [q * 0.185, 0.575, -0.025], [0, 0, -q * 1.05], [1, 1, 0.4]), t(ball(0.03, 6, 4), AUGE, [q * 0.075, 0.5, 0.13]), t(ball(0.06, 6, 3), f, [q * 0.1, 0.03, 0.08], [0, 0, 0], [1, 0.6, 1.5]), t(ball(0.05, 6, 3), f, [q * 0.17, 0.27, 0.13])]), t(rohrform([[0, 0.1, -0.16], [0.1, 0.04, -0.34], [0.26, 0.14, -0.4], [0.3, 0.3, -0.36]], 0.018, 6, 4), 0xff9ab8), ...mehr];
const mausklein = f => [t(ball(0.2, 6, 4), f, [0, 0.2, 0], [0, 0, 0], [0.9, 1.1, 0.95]), t(tuete(0.17, 0.42, 6), f, [0, 0.45, 0.1], [PI / 2 - 0.12, 0, 0]), t(okta(0.05), 0xff5f93, [0, 0.435, 0.31]), ...[-1, 1].flatMap(q => [t(tuete(0.1, 0.28, 4), f, [q * 0.19, 0.58, -0.05], [0, 0, -q * 1.05], [1, 1, 0.45]), t(okta(0.035), AUGE, [q * 0.085, 0.52, 0.11])])];
const keil = (g = 1) => [t(new THREE.CylinderGeometry(0.42 * g, 0.42 * g, 0.26 * g, 5, 1, false, -0.55, 1.1), m => m.z > 0.38 * g ? RINDE : KAESE, [0, 0.13 * g, -0.2 * g]), ...[[0.05, 0.264, 0.02, 0.045], [-0.07, 0.264, 0.1, 0.035], [0.02, 0.264, -0.08, 0.03]].map(([x, y, w, r]) => t(scheibe(r * g, 7), LOCH, [x * g, y * g, w * g], FLACH))];
export const Mondbasis = (b, s) => {
  // 10 Der ganze Mond wird zu Käse
  if (s >= 10) b.matt(t(Kugel(1.012, 4), KAESE, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0.05), [[-24, 14, 0.13], [36, -22, 0.16], [-62, -20, 0.12], [54, 22, 0.1], [-36, -52, 0.13], [16, -62, 0.1], [-74, 26, 0.1], [22, 34, 0.08], [-8, -20, 0.07]].map(([l, h, r]) => aufMond([t(scheibe(r, 10), LOCH, [0, 0.036, 0], FLACH), t(torus(r, 0.022, 10, 3), RINDE, [0, 0.034, 0], [PI / 2, 0, 0])], l, h)));
  // 1 Mondhütte mit Fähnchen, 3 fünf bunte Häuser
  b.matt(aufMond([huette(WEISS, ORANGE, 1.12), stab([0.1, 0.36, 0], [0.1, 0.72, 0], 0.016, 0xc9d2ee, 4), t(feld([[0, 0], [0.24, 0.07], [0, 0.15]]), GELB, [0.115, 0.56, 0])], -10, 50));
  if (s >= 3) for (const [l, h, f, d, g] of [[42, 42, 0x4fd2ff, WEISS, 0.95], [-56, 26, 0xff8fc4, WEISS, 0.95], [66, 0, 0xffe14d, ROT, 0.85], [-66, -20, 0x9b7bff, WEISS, 0.85]]) b.matt(aufMond([huette(f, d, g)], l, h, 1, -l * 0.006));
  // 2 Der Mondbuggy hüpft in weiten Sprüngen um den Krater
  const KRATER = [6, -4], weg = rundweg(...KRATER, 34); b.matt(aufMond([t(torus(0.33, 0.07, 16, 5), s >= 9 ? 0x9a5a34 : 0xf4efe2, [0, 0.01, 0], [PI / 2, 0, 0]), t(scheibe(0.31, 14), 0x8d86a8, [0, 0.012, 0], FLACH)], ...KRATER));
  if (s >= 2) b.dreht(c => { c.matt(t(Kiste(0.34, 0.09, 0.2, 0.03), ROT, [0, 0.12, 0]), t(kasten(0.05, 0.14, 0.18), ROT, [-0.14, 0.2, 0]), t(kasten(0.02, 0.12, 0.2), 0xbff2ff, [0.12, 0.22, 0], [0, 0, 0.35]), [-0.11, 0.11].flatMap(x => [-1, 1].map(q => t(Rohr(0.07, 0.07, 0.06, 8), 0x4a4680, [x, 0.07, q * 0.13], [PI / 2, 0, 0]))), bewege(kopf(KUEKEN), [-0.03, 0.29, 0], [0, PI / 2, 0], 0.2), t(scheibe(0.03, 6), 0xfff0a0, [0.176, 0.13, 0.05], [0, PI / 2, 0]), t(scheibe(0.03, 6), 0xfff0a0, [0.176, 0.13, -0.05], [0, PI / 2, 0])); }, [0, 0, 0], (o, T) => { const u = T - AN, k = Math.abs(Math.sin(u * 2.1)); weg(o, u * 0.62 + 6.24, k * 0.2); o.rotateZ(Math.cos(u * 2.1) * Math.sign(Math.sin(u * 2.1)) * 0.28); });
  // 4 Lampen am Kraterrand, ein Licht läuft im Kreis
  if (s >= 4) { b.matt(aufMond([kreis(9, 0.4, (x, w) => [t(Rohr(0.014, 0.02, 0.13, 4), 0x6a63a8, [x, 0.06, w])])], ...KRATER)); for (const g of [0, 1, 2]) b.dreht(c => c.licht(aufMond([kreis(9, 0.4, (x, w, a, i) => i % 3 === g ? [t(ball(0.05, 7, 4), [0xfff3a0, 0x7dffd0, 0xff9ad8][g], [x, 0.155, w])] : [])], ...KRATER)), [0, 0, 0], (o, T) => { o.visible = Math.floor((T - AN) * 3 + 99) % 3 !== g; }); }
  // 5 Gelbes Bohrloch mit Bohrer: darunter ist es verdächtig gelb
  if (s >= 5) {
    const p = [-34, -40]; b.matt(aufMond([t(torus(0.14, 0.05, 12, 4), KAESE, [0, 0.03, 0], [PI / 2, 0, 0]), t(scheibe(0.13, 10), LOCH, [0, 0.03, 0], FLACH), reihe(3, i => { const a = i * 2.094 + 0.5; return stab([Math.cos(a) * 0.26, 0, Math.sin(a) * 0.26], [Math.cos(a) * 0.04, 0.56, Math.sin(a) * 0.04], 0.022, 0xe4eaf8, 4); }), t(Kiste(0.15, 0.13, 0.15, 0.03), ORANGE, [0, 0.6, 0]), [[0.25, 0.1], [-0.22, 0.17], [0.05, 0.3]].map(([x, w], i) => t(okta(0.05 + i * 0.012), KAESE, [x, 0.04, w]))], ...p));
    b.dreht(c => c.dreht(d => d.glanz(t(Kegel(0.06, 0.42, 6), 0xd9e2f5, [0, 0, 0], [PI, 0, 0]), reihe(3, i => t(torus(0.055 - i * 0.012, 0.014, 7, 3), GELB, [0, 0.1 - i * 0.11, 0], [PI / 2 + 0.3, 0, 0]))), [0, 0.3, 0], (o, T) => { o.position.y = 0.33 + Math.sin((T - AN) * 2.2) * 0.07; o.rotation.y = T * 9; }), ortAm(...p), o => { o.quaternion.setFromUnitVectors(HOCH, richtung(p)); });
  }
  // 6 Maus mit Rucksack wandert am unteren Rand entlang
  if (s >= 6) b.dreht(c => c.matt(bewege(maus(0xcac5ea, [t(Kiste(0.24, 0.26, 0.14, 0.04), ROT, [0, 0.27, -0.2]), t(Rohr(0.05, 0.05, 0.26, 7), 0x3f8cff, [0, 0.43, -0.2], [0, 0, PI / 2]), t(kasten(0.03, 0.2, 0.02), GELB, [0.08, 0.27, 0.17]), t(kasten(0.03, 0.2, 0.02), GELB, [-0.08, 0.27, 0.17])]), [0, 0, 0], [0, PI / 2, 0], 0.82)), [0, 0, 0], (o, T) => { const u = runde(T, 9, 0.2), hin = u < 0.5, k = hin ? u * 2 : 2 - u * 2, l = misch(-6, 54, k), h = -44 + Math.sin(k * PI) * 7; o.quaternion.setFromUnitVectors(HOCH, richtung([l, h])); o.rotateY(hin ? -0.35 : PI + 0.35); o.position.copy(richtung([l, h])).multiplyScalar(M + Math.abs(Math.sin((T - AN) * 7)) * 0.03); });
  // 7 Kran hebt Käse
  if (s >= 7) {
    const p = [80, 34]; b.matt(aufMond([t(Kiste(0.26, 0.12, 0.26, 0.03), DUNKEL, [0, 0.05, 0]), t(kasten(0.085, 0.95, 0.085), GELB, [0, 0.55, 0]), reihe(4, i => t(kasten(0.095, 0.035, 0.095), ORANGE, [0, 0.24 + i * 0.2, 0])), t(Kiste(0.2, 0.18, 0.2, 0.03), WEISS, [0, 0.98, 0]), t(kasten(0.07, 0.07, 1.0), GELB, [-0.02, 1.1, 0.34], [0, 0.0, 0]), t(kasten(0.16, 0.13, 0.12), ROT, [-0.02, 1.08, -0.22])], ...p, 0.8, -0.95));
    const last = T => { const q = runde(T, 6, 0.3); return 0.05 + 0.42 * (q < 0.4 ? weich(0, 0.4, q) : 1 - weich(0.6, 1, q)); };
    b.dreht(c => { c.dreht(d => d.matt(bewege(keil(0.85), [0, -0.1, 0.05], [0, 0.6, 0])), [0, 0, 0], (o, T) => { o.position.y = last(T); o.rotation.y = Math.sin((T - AN) * 1.3) * 0.5; }); c.dreht(d => d.matt(t(kasten(0.016, 1, 0.016), 0xfff8e0, [0, -0.5, 0])), [0, 1.08, 0], (o, T) => { o.scale.y = 0.98 - last(T); }); }, [0, 0, 0], o => { const n = richtung(p); o.quaternion.setFromUnitVectors(HOCH, n); o.rotateY(-0.95); o.position.copy(n).multiplyScalar(M); o.translateZ(0.63); o.scale.setScalar(0.8); });
  }
  // 8 Mäusedorf: Häuser aus Käse, davor wohnen Mäuse
  if (s >= 8) for (const [l, h, g, d, f] of [[-40, 0, 1, 0.35, 0xe6d6ff], [44, -28, 0.95, -0.4, 0xcac5ea], [2, -58, 0.9, 0, 0xffe0c4]]) {
    b.matt(aufMond([bewege(keil(1.05), [0, 0, 0], [0, 0.35, 0]), t(new THREE.CircleGeometry(0.085, 8, 0, PI), DUNKEL, [0.02, 0.01, 0.245], [0, 0.0, 0]), t(tuete(0.14, 0.15, 4), ROT, [0, 0.33, -0.12], [0, 0.78, 0])], l, h, g, d));
    b.dreht(c => c.matt(bewege(mausklein(f), [0, 0, 0], [0, 0, 0], 0.55)), [0, 0, 0], (o, T) => { const n = richtung([l + 3, h - 17]); o.quaternion.setFromUnitVectors(HOCH, n); o.rotateY(Math.sin((T - AN) * 1.4 + l) * 0.6); o.position.copy(n).multiplyScalar(M + Math.max(0, Math.sin((T - AN) * 4 + l)) * 0.07); });
  }
  // 9 Käsefondue im Krater, mit Brot am Spieß
  if (s >= 9) {
    b.matt(aufMond([t(scheibe(0.32, 16), 0xffd84a, [0, 0.055, 0], FLACH), t(torus(0.3, 0.035, 16, 4), 0xffe88a, [0, 0.05, 0], [PI / 2, 0, 0]), ...[[-0.12, -0.05, -0.5], [0.14, -0.02, 0.6]].flatMap(([x, w, n], i) => bewege([t(kasten(0.022, 0.62, 0.022), 0xd9e2f5, [0, 0.36, 0]), t(ball(0.035, 6, 4), [ROT, 0x3f8cff][i], [0, 0.68, 0]), t(Kiste(0.12, 0.12, 0.12, 0.03), 0xc98240, [0, 0.08, 0]), t(kasten(0.125, 0.05, 0.125), 0xffe08a, [0, 0.03, 0])], [x, 0.05, w], [0.25, 0, -n]))], ...KRATER));
    for (const i of [0, 1, 2]) b.dreht(c => c.matt(t(ball(0.07, 7, 4), 0xffe88a)), [0, 0, 0], (o, T) => { const u = runde(T, 2.1, i / 3), n = richtung([KRATER[0] + [-7, 8, 1][i], KRATER[1] + [-6, -4, 8][i]]); o.position.copy(n).multiplyScalar(M + 0.03 + u * 0.05); o.scale.setScalar(Math.max(0.001, u < 0.85 ? u * 1.3 : 0)); });
  }
};

// ---------- Mondaufzug ----------
// Das Seil ist LANG Einheiten lang. Kabinen hängen gerade am Seil
const LANG = 2.15;
const kabine = (f, d, g = 1) => bewege([t(Kiste(0.34, 0.36, 0.28, 0.06), f, [0, 0, 0]), t(Kiste(0.38, 0.07, 0.32, 0.03), d, [0, 0.2, 0]), t(Kiste(0.38, 0.06, 0.32, 0.03), d, [0, -0.19, 0]), t(kasten(0.24, 0.17, 0.012), 0xbff2ff, [0, 0.03, 0.143]), t(kasten(0.012, 0.17, 0.02), d, [0, 0.03, 0.146])], [0, 0, 0], [0, 0, 0], g);
export const Mondaufzug = (b, s) => {
  const hoch = (T, ab) => { const u = runde(T, 8, ab), k = u < 0.5 ? weich(0.03, 0.44, u) : 1 - weich(0.53, 0.94, u); return misch(0.3, LANG - 0.3, k); }, quer = s >= 4 ? 0.2 : 0, gross = s >= 9 ? 1.5 : s >= 4 ? 0.95 : 1.15;
  // 1 Seil zum Mond mit Haltestelle unten und Haken oben
  b.matt(t(Rohr(0.3, 0.36, 0.12, 10), 0x7472b8, [0, 0.03, 0]), t(torus(0.31, 0.035, 12, 4), GELB, [0, 0.09, 0], [PI / 2, 0, 0]), t(Rohr(0.12, 0.2, 0.14, 8), WEISS, [0, LANG - 0.04, 0]), [-1, 1].map(q => stab([q * Math.max(0.02, quer), 0.05, 0], [q * Math.max(0.02, quer), LANG, 0], 0.024, 0xfff1c4, 5)));
  if (s === 1) b.dreht(c => c.matt(t(Rohr(0.1, 0.1, 0.1, 9), ORANGE, [0, 0, 0], [PI / 2, 0, 0]), t(torus(0.07, 0.022, 8, 4, PI * 1.4), 0xc9d2ee, [0, -0.15, 0], [0, 0, 2.4])), [0, 1, 0.03], (o, T) => { o.position.y = hoch(T, 0.1); o.rotation.z = Math.sin(T * 3) * 0.15; });
  // 2 Rote Kabine, 4 eine zweite fährt dagegen, 9 innen ein Wohnzimmer
  for (const [i, f, d, ab] of [[0, ROT, WEISS, 0.1], [1, 0x2f9bff, GELB, 0.6]]) if (s >= [2, 4][i]) b.dreht(c => {
    if (s >= 9 && !i) { c.matt(bewege([t(kasten(0.5, 0.03, 0.34), 0x9a6238, [0, -0.2, 0]), t(kasten(0.5, 0.4, 0.02), 0xffd9e8, [0, 0, -0.16]), t(kasten(0.02, 0.4, 0.32), 0xffc4dc, [-0.25, 0, 0]), t(kasten(0.02, 0.4, 0.32), 0xffc4dc, [0.25, 0, 0]), t(Kiste(0.56, 0.08, 0.4, 0.03), ROT, [0, 0.22, 0]), t(Kiste(0.27, 0.11, 0.14, 0.03), 0x22b8a8, [-0.07, -0.12, -0.04]), t(Kiste(0.27, 0.17, 0.05, 0.02), 0x22b8a8, [-0.07, -0.04, -0.1]), t(kasten(0.13, 0.1, 0.012), GELB, [-0.08, 0.1, -0.145]), t(kasten(0.09, 0.065, 0.014), 0x3f8cff, [-0.08, 0.1, -0.142]), stab([0.17, -0.19, -0.05], [0.17, 0.06, -0.05], 0.01, DUNKEL, 3), ...bewege(punkt(KUEKEN), [-0.07, -0.08, 0.0], [0, 0, 0], 0.17)], [0, 0, 0], [0, 0, 0], 0.86)); c.licht(t(tuete(0.055, 0.075, 7), 0xffe690, [0.146, 0.07, -0.043])); }
    else { c.matt(kabine(f, d)); c.matt(bewege(kopf(i ? 0xffffff : KUEKEN), [0, 0.0, 0.13], [0, 0, 0], 0.17)); }
    // 5 Blaskapelle im Lift: zwei Bläser auf dem Dach
    if (s >= 5) c.matt([-1, 1].flatMap(q => bewege([...punkt(q > 0 ? KUEKEN : 0xffa9cf), t(tuete(0.3, 0.42, 9), GELB, [0.12 * q, 1.12, 0.62], [-PI / 2 - 0.55, 0, 0]), t(torus(0.17, 0.06, 9, 4), GELB, [0, 0.62, 0.5]), t(Rohr(0.3, 0.3, 0.16, 8), 0xe8344e, [0, 1.04, 0])], [q * 0.09, 0.22, 0], [0, q * 0.25, 0], 0.19)));
  }, [0, 1, 0], (o, T) => { o.position.set((i ? -1 : 1) * quer, hoch(T, ab), 0.05); o.scale.setScalar(i ? 0.95 : gross); o.rotation.z = Math.sin((T - AN) * 3 + i) * 0.03; if (s >= 5) o.children.length; });
  if (s >= 5) for (const i of [0, 1, 2]) b.dreht(c => c.matt(t(ball(0.045, 6, 4), [0xff5fb0, 0x35c8ff, 0xffe14d][i]), t(kasten(0.018, 0.16, 0.018), [0xff5fb0, 0x35c8ff, 0xffe14d][i], [0.04, 0.08, 0])), [0, 0, 0], (o, T) => { const u = runde(T, 2.4, i / 3); o.position.set(quer + Math.sin(u * 6 + i * 2) * 0.12 + 0.12, hoch(T, 0.1) + 0.5 + u * 0.5, 0.16); o.scale.setScalar(Math.max(0.001, Math.sin(u * PI)) * 1.2); });
  // 3 Lampen am Seil, das Licht läuft nach oben
  if (s >= 3) for (const g of [0, 1, 2]) b.dreht(c => c.licht(reihe(9, i => i % 3 === g ? [-1, 1].map(q => t(ball(0.042, 6, 4), [0xffe14d, 0xff8ad0, 0x7dffd8][g], [q * (Math.max(0.02, quer) + 0.035), 0.22 + i * 0.21, 0.03])) : [])), [0, 0, 0], (o, T) => { o.scale.setScalar(1); o.visible = Math.floor((T - AN) * 4 + 99) % 3 === g; });
  // 6 Kiosk auf halber Höhe
  if (s >= 6) {
    const y = LANG * 0.5; b.matt(bewege([t(Rohr(0.3, 0.22, 0.07, 10), 0x7472b8, [0, 0, 0]), t(offen(0.17, 0.17, 0.22, 9), 0x35b8a8, [0, 0.14, 0]), t(Rohr(0.21, 0.21, 0.03, 9), CREME, [0, 0.255, 0]), stab([-0.12, 0.25, 0.08], [-0.12, 0.45, 0.08], 0.013, WEISS, 3), stab([0.12, 0.25, 0.08], [0.12, 0.45, 0.08], 0.013, WEISS, 3), t(tuete(0.29, 0.17, 10), m => Math.floor((Math.atan2(m.z, m.x) + PI) / PI * 5) % 2 ? ROT : 0xffffff, [0, 0.53, 0]), t(ball(0.04, 6, 4), GELB, [0, 0.63, 0]), ...bewege(punkt(0xffb37a), [0, 0.13, 0], [0, 0, 0], 0.24)], [-quer - 0.42, y, 0.1], [0, 0.2, 0], 1.15), stab([-quer - 0.3, y, 0.05], [-quer, y, 0], 0.03, 0x7472b8, 4));
  }
  // 7 Röhre aus Glas, 8 Lichtringe flitzen hindurch
  if (s >= 7) { b.glas(t(offen(0.47, 0.47, LANG - 0.24, 14), 0x9fe8ff, [0, LANG / 2, 0])); b.matt([0.14, LANG - 0.12].map(y => t(torus(0.475, 0.035, 16, 4), WEISS, [0, y, 0], [PI / 2, 0, 0]))); }
  if (s >= 8) for (const i of [0, 1, 2, 3]) b.dreht(c => c.licht(t(torus(0.5, 0.03, 18, 4), [0xff5fd0, 0x5dffe0, 0xffe14d, 0x9b7bff][i], [0, 0, 0], [PI / 2, 0, 0])), [0, 1, 0], (o, T) => { const u = runde(T, 2.2, i / 4); o.position.y = 0.16 + u * (LANG - 0.3); o.scale.setScalar(0.9 + 0.14 * Math.sin(u * PI)); });
  // 10 Rolltreppe zum Mond, rechts am Seil entlang
  if (s >= 10) {
    const x = 0.62, h = LANG - 0.2; b.matt(t(kasten(0.24, h, 0.05), 0x5a5784, [x, h / 2 + 0.1, -0.05]), [-1, 1].map(q => t(kasten(0.04, h + 0.1, 0.16), ORANGE, [x + q * 0.14, h / 2 + 0.1, 0.02])));
    b.dreht(c => c.matt(reihe(11, i => t(kasten(0.22, 0.09, 0.13), i % 2 ? 0xffe14d : 0xffffff, [0, i * 0.18, 0]))), [x, 0.12, 0.01], (o, T) => { o.position.y = 0.12 + (((T - AN) * 0.32) % 0.36 + 0.36) % 0.36 - 0.18; });
    for (const i of [0, 1, 2]) b.dreht(c => c.matt(bewege(punkt([KUEKEN, 0xffa9cf, 0x9fe8c0][i]), [0, 0, 0], [0, 0, 0], 0.27)), [x, 1, 0.1], (o, T) => { const u = runde(T, 6, i / 3); o.position.y = 0.15 + u * (h - 0.1); o.scale.setScalar(Math.min(1, u * 9, (1 - u) * 9)); });
  }
};

// ---------- Sternwarte ----------
// Rohr aus drei Stücken, zeigt nach +y. l: Länge, r: Halbmesser am dicken Ende
const fernrohr = (l, r, f, g = GELB, n = 9) => [t(Rohr(r * 0.62, r * 0.55, l * 0.36, n), f, [0, l * 0.18, 0]), t(Rohr(r * 0.84, r * 0.8, l * 0.36, n), f, [0, l * 0.5, 0]), t(offen(r, r * 0.95, l * 0.3, n), f, [0, l * 0.83, 0]), t(torus(r * 0.82, r * 0.14, n + 3, 4), g, [0, l * 0.36, 0], [PI / 2, 0, 0]), t(torus(r, r * 0.16, n + 3, 4), g, [0, l * 0.98, 0], [PI / 2, 0, 0]), t(scheibe(r * 0.95, n), 0x8fe4ff, [0, l * 0.95, 0], FLACH), t(Rohr(r * 0.3, r * 0.3, l * 0.1, 7), DUNKEL, [0, -l * 0.03, 0])];
const dreibein = (h, f = 0x9a6238) => reihe(3, i => { const a = i * 2.094 + 0.5; return stab([Math.cos(a) * h * 0.5, 0, Math.sin(a) * h * 0.5], [0, h, 0], 0.022, f, 4); });
export const Sternwarte = (b, s) => {
  const HAUS = [30, 56], fuss = richtung(HAUS), NEIG = [-0.35, 0, 0.42];
  // 1 Kleines Fernrohr auf drei Beinen, 4 drei weitere stehen drumherum
  for (const [l, h, g, f, d] of [[s >= 2 ? -34 : 24, s >= 2 ? 52 : 52, s >= 2 ? 0.8 : 1.35, 0x3f6bff, 0.3], ...(s >= 4 ? [[82, 34, 0.85, ROT, -0.6], [2, 24, 0.8, 0x22b8a8, 0], [58, 16, 0.75, LILA, -0.3]] : [])]) b.matt(aufMond([dreibein(0.32), bewege(fernrohr(0.62, 0.13, f), [0, 0.3, -0.02], [0.75, 0, 0.35])], l, h, g, d));
  // 2 Drehende Kuppel. Ab 9 schaut statt des kleinen Rohrs ein Riesenfernrohr heraus, ab 10 blinzelt ein Auge darin
  if (s >= 2) {
    b.matt(aufMond([t(Rohr(0.36, 0.38, 0.3, 12), 0xfff1d8, [0, 0.14, 0]), t(torus(0.37, 0.035, 14, 4), GELB, [0, 0.29, 0], [PI / 2, 0, 0]), t(kasten(0.15, 0.2, 0.03), 0x9a4f2a, [0, 0.11, 0.37]), [-0.24, 0.24].map(x => t(kasten(0.1, 0.1, 0.03), 0xffe690, [x, 0.17, 0.3], [0, x * 2.6, 0]))], ...HAUS));
    b.dreht(c => c.dreht(d => { d.matt(t(new THREE.SphereGeometry(0.36, 12, 5, 0.32, 2 * PI - 0.64, 0, PI / 2), 0xe4ecff, [0, 0, 0], [0, -PI / 2, 0]), t(new THREE.SphereGeometry(0.33, 8, 4, 0, 2 * PI, 0, PI / 2), 0x3a3478)); if (s < 9) d.matt(bewege(fernrohr(0.62, 0.12, 0x4f7bff), [0, 0.05, 0.06], [0.85, 0, 0])); }, [0, 0.3, 0], (o, T) => { o.rotation.y = s >= 9 ? -0.25 : Math.sin((T - AN) * 0.55) * 1.0 - 0.2; }), [0, 0, 0], o => { o.quaternion.setFromUnitVectors(HOCH, fuss); o.position.copy(fuss).multiplyScalar(M); });
    if (s >= 9) {
      const o0 = fuss.clone().multiplyScalar(M + 0.36).toArray(); b.dreht(c => {
        c.matt(fernrohr(1.75, 0.33, 0x3f6bff, GELB, 12), t(torus(0.27, 0.05, 14, 4), ROT, [0, 0.62, 0], [PI / 2, 0, 0]), t(torus(0.31, 0.05, 14, 4), ROT, [0, 1.26, 0], [PI / 2, 0, 0]));
        if (s >= 10) { c.matt(bewege([t(ball(0.3, 12, 6), 0xffffff, [0, 0, 0], [0, 0, 0], [1, 1, 0.35]), t(scheibe(0.17, 12), 0x2fa8a0, [0, 0, 0.108])], [0, 1.72, 0], [-PI / 2, 0, 0])); c.dreht(d => d.matt(t(scheibe(0.095, 10), AUGE, [0, 0.122, 0], FLACH), t(scheibe(0.035, 7), 0xffffff, [0.05, 0.126, -0.05], FLACH)), [0, 1.72, 0], (o, T) => { o.position.x = Math.sin((T - AN) * 1.1) * 0.06; o.position.z = Math.cos((T - AN) * 0.8) * 0.04; }); c.dreht(d => d.matt(t(kasten(0.6, 0.02, 0.3), 0x3f6bff, [0, 0.13, -0.15]), t(kasten(0.6, 0.02, 0.3), 0x3f6bff, [0, 0.13, 0.15])), [0, 1.72, 0], (o, T) => { o.visible = runde(T, 3.2, 0.05) > 0.95; }); }
      }, o0, (o, T) => { o.rotation.set(0.62, 0, 0.5 + Math.sin((T - AN) * 0.6) * 0.09); });
    }
  }
  // 3 Sternkarte aus Licht schwebt daneben
  if (s >= 3) {
    const p = [[-0.24, 0.05], [-0.08, 0.17], [0.09, 0.06], [0.22, 0.15], [0.14, -0.13], [-0.1, -0.12]]; b.dreht(c => { c.licht(t(torus(0.36, 0.018, 20, 3), 0x5ce8ff), t(torus(0.2, 0.01, 14, 3), 0x3fa8e0), p.map(([x, y], i) => t(okta(i % 2 ? 0.05 : 0.038), i % 2 ? 0xffe14d : 0xffffff, [x, y, 0.02])), p.slice(1).map(([x, y], i) => stab([...p[i], 0.01], [x, y, 0.01], 0.008, 0x9fe8ff, 3))); c.glas(t(scheibe(0.35, 18), 0x2f6bff)); }, ortAm(-12, 34, 1.42), (o, T) => { const u = T - AN; o.position.set(...ortAm(-12, 34, 1.42)); o.position.y += Math.sin(u * 1.4) * 0.03; o.rotation.set(-0.25, -0.1 + Math.sin(u * 0.6) * 0.25, 0); o.children[0].rotation.z = 0; });
  }
  // 5 Mobile mit Planeten dreht sich über der Kuppel
  if (s >= 5) {
    const h = s >= 9 ? 0.62 : 0.95, wo = fuss.clone().multiplyScalar(M + 0.3).add(V(s >= 9 ? 0.42 : 0, 0, s >= 9 ? -0.3 : 0)); b.matt(stab(wo.toArray(), [wo.x, wo.y + h, wo.z], 0.02, 0xffe9a8, 4)); b.dreht(c => { c.licht(t(ball(0.1, 8, 5), 0xffe14d)); c.matt([[0.32, 0x4fd2ff, 0.075, 0], [0.46, 0xff7a4a, 0.09, 2.3], [0.58, 0xb07bff, 0.07, 4.3]].flatMap(([r, f, g, a]) => [stab([0, 0, 0], [Math.cos(a) * r, 0, Math.sin(a) * r], 0.012, 0xffe9a8, 3), stab([Math.cos(a) * r, 0, Math.sin(a) * r], [Math.cos(a) * r, -0.12, Math.sin(a) * r], 0.008, 0xffe9a8, 3), t(ball(g, 8, 5), f, [Math.cos(a) * r, -0.19, Math.sin(a) * r])])); }, [wo.x, wo.y + h, wo.z], (o, T) => { o.rotation.y = (T - AN) * 0.9; });
  }
  // 6 Leiter zu den Sternen, ein Küken klettert
  if (s >= 6) {
    const u0 = V(...ortAm(-24, 74)), u1 = V(-0.95, 2.15, 0.1), k = V(0, 0, 0); b.matt([-0.09, 0.09].map(x => stab([u0.x + x, u0.y, u0.z], [u1.x + x, u1.y, u1.z], 0.02, 0xffc97a, 4)), reihe(8, i => { k.lerpVectors(u0, u1, (i + 0.6) / 8.4); return t(kasten(0.19, 0.022, 0.03), 0xffe0a8, k.toArray()); }), t(Stern(), 0xffd23f, [u1.x, u1.y + 0.2, u1.z], [0, 0, 0.15], [0.25, 0.25, 0.4]));
    b.dreht(c => c.matt(bewege(punkt(KUEKEN), [0, 0, 0], [0, PI, 0], 0.26)), [0, 0, 0], (o, T) => { const u = runde(T, 7, 0.35), h = u < 0.7 ? u / 0.7 : 1 - (u - 0.7) / 0.3; o.position.lerpVectors(u0, u1, 0.05 + h * 0.85); o.position.z += 0.06; o.position.y += Math.abs(Math.sin(u * 60)) * 0.02; });
  }
  // 7 Riesenlupe
  if (s >= 7) b.dreht(c => { c.matt(t(torus(0.27, 0.045, 16, 5), ROT, [0, 0.52, 0]), t(Rohr(0.045, 0.06, 0.36, 7), 0x9a4f2a, [0, 0.1, 0])); c.glas(t(scheibe(0.26, 16), 0xbff2ff, [0, 0.52, 0])); c.licht(t(torus(0.19, 0.016, 6, 3, 0.9), 0xffffff, [0, 0.52, 0.02], [0, 0, 1.6])); }, ortAm(62, -14, 1.05), (o, T) => { o.position.set(...ortAm(62 + Math.sin((T - AN) * 0.7) * 6, -14, 1.02)); o.rotation.set(0.1, -0.35, -0.75 + Math.sin((T - AN) * 0.7) * 0.12); });
  // 8 Stern an der Leine
  if (s >= 8) { const p = ortAm(-52, 46); b.dreht(c => { c.licht(t(Stern(), 0xffe14d, [0, 0, 0], [0, 0, 0], [0.3, 0.3, 0.45])); c.matt([-1, 1].map(q => t(ball(0.035, 6, 4), AUGE, [q * 0.075, 0.04, 0.12])), t(torus(0.05, 0.014, 6, 3, PI), AUGE, [0, -0.03, 0.12], [0, 0, PI]), t(torus(0.09, 0.02, 8, 3), ROT, [0, -0.19, 0], [PI / 2, 0, 0])); }, [0, 0, 0], (o, T) => { const u = T - AN; o.position.set(p[0] - 0.32 + Math.sin(u * 1.2) * 0.1, p[1] + 0.62 + Math.sin(u * 1.9) * 0.05, p[2] + 0.12); o.rotation.z = Math.sin(u * 1.2) * 0.25; }); b.dreht(c => c.matt(t(kasten(0.014, 1, 0.014), ROT, [0, 0.5, 0])), p, (o, T) => { const u = T - AN, x = -0.32 + Math.sin(u * 1.2) * 0.1, y = 0.44 + Math.sin(u * 1.9) * 0.05; o.quaternion.setFromUnitVectors(HOCH, HILF.set(x, y, 0.12).normalize()); o.scale.y = Math.hypot(x, y, 0.12); }); }
};
const HILF = V(0, 0, 0);

// ---------- Riesenschirm ----------
// Schirmdach: n Felder, unten offen, Spitze bei y = 0. Die Felder hängen zwischen den Rippen leicht durch
const dach = (r, h, farbe, n = 8) => { const l = [], u = 4, p = (i, j) => { const a = i / 2 / n * 2 * PI, q = j / u, k = i % 2 ? 1 : 1.06; return [Math.cos(a) * r * Math.sin(q * PI / 2) * (j === u ? k : 1), -h * (1 - Math.cos(q * PI / 2)) + (j === u && i % 2 ? h * 0.13 : 0), Math.sin(a) * r * Math.sin(q * PI / 2) * (j === u ? k : 1)]; }; for (let i = 0; i < n * 2; i++) for (let j = 0; j < u; j++) { const A = p(i, j), B = p(i + 1, j), C = p(i + 1, j + 1), D = p(i, j + 1); if (j) l.push(A, B, C); l.push(A, C, D); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(l.flat()), 3)); return t(g, m => farbe(Math.floor(((Math.atan2(m.z, m.x) + 2 * PI) % (2 * PI)) / (2 * PI) * n) % n)); };
const ACHT = [0xff4f5e, 0xff9a2f, 0xffe14d, 0x5fd66a, 0x35c8e8, 0x3f6bff, 0x9b5cff, 0xff6fc0];
export const Riesenschirm = (b, s) => {
  const p = ortAm(-40, 62), r = [0, 0.5, 0.72, 0.78, 0.84, 0.88, 0.92, 0.96, 1.0, 1.36, 1.36][s], hoch = [0, 0.78, 0.95, 1.2, 1.2, 1.2, 1.22, 1.22, 1.22, 1.72, 1.72][s], X = s >= 9 ? -0.1 : p[0] - 0.1, Y = p[1] + hoch, kopfY = Y + 0.02, h = r * 0.5;
  b.matt(stab([s >= 9 ? -0.35 : p[0], p[1] - 0.04, p[2]], [X, Y, p[2]], 0.03, 0xffe9a8, 6), t(ball(0.05, 6, 4), GELB, [X, Y + 0.05, p[2]]));
  // 1 rot und weiß, 2 acht Farben, 9 so groß, dass der Mond darunter passt. Er dreht sich langsam
  b.dreht(c => {
    c.matt(dach(r, h, i => s >= 2 ? ACHT[i] : i % 2 ? 0xffffff : ROT)); if (s >= 4) c.licht(kreis(8, r * 1.0, (x, w, a, i) => [t(ball(0.05, 6, 4), i % 2 ? 0xffffff : 0xffe14d, [x, -h - 0.02, w])]));
    if (s >= 6) for (const i of [0, 1, 2, 3, 4, 5, 6, 7]) { const a = (i + 0.5) / 8 * 2 * PI; c.dreht(d => d.matt(t(kasten(0.014, 0.16, 0.014), 0xffe9a8, [0, -0.08, 0]), t(ball(0.075, 7, 4), 0xff3f5e, [0, -0.2, 0])), [Math.cos(a) * r * 0.99, -h * 0.9, Math.sin(a) * r * 0.99], (o, T) => { o.rotation.z = Math.sin((T - AN) * 2.4 + i) * 0.35; }); }
  }, [X, kopfY, p[2]], (o, T) => { o.rotation.y = (T - AN) * 0.3; o.rotation.z = 0.04 * Math.sin((T - AN) * 1.1); });
  // 3 Zweiter Schirm darunter
  if (s >= 3 && s < 9) b.dreht(c => c.matt(dach(r * 0.68, h * 0.62, i => ACHT[(i * 3 + 1) % 8])), [X * 0.5 + p[0] * 0.5, Y - 0.36, p[2]], (o, T) => { o.rotation.y = -(T - AN) * 0.45; });
  // 5 Picknick unterm Schirm
  if (s >= 5) b.matt(aufMond([t(kasten(0.52, 0.02, 0.36), m => (Math.floor(m.x * 9 + 90) + Math.floor(m.z * 9 + 90)) % 2 ? 0xffffff : ROT, [0, 0.03, 0]), t(Kiste(0.16, 0.12, 0.12, 0.02), 0xc98240, [0.02, 0.09, 0.02]), t(torus(0.07, 0.014, 8, 3, PI), 0x9a5a2a, [0.02, 0.14, 0.02]), t(ball(0.05, 6, 4), 0xff4f5e, [0.15, 0.08, 0.1]), bewege(wicht(KUEKEN), [-0.2, 0.03, 0.02], [0, 0.5, 0], 0.2), bewege(wicht(0xffa9cf), [0.24, 0.03, -0.04], [0, -0.5, 0], 0.2)], -46, 32, 0.95));
  // 7 Froschaugen oben drauf
  if (s >= 7) b.dreht(c => c.matt([-1, 1].flatMap(q => [t(ball(0.2, 9, 6), 0x5fd66a, [q * 0.24, 0.02, 0]), ...bewege([t(kappe(0.17, 1.4, 10, 2), 0xffffff), t(kappe(0.178, 0.6, 9, 1), AUGE)], [q * 0.24, 0.05, 0.08], [-0.15, q * 0.1, 0])])), [X, kopfY, p[2] + 0.1], (o, T) => { const u = T - AN; o.rotation.y = Math.sin(u * 0.8) * 0.35; o.scale.set(1, runde(T, 3.7, 0.1) > 0.95 ? 0.15 : 1, 1); o.position.y = kopfY + (s >= 9 ? 0.02 : 0); });
  // 8 Meteoriten hüpfen vom Schirm herunter
  if (s >= 8) for (const i of [0, 1, 2]) b.dreht(c => c.matt(t(Kugel(0.1, 0), [0xb58a6a, 0x9a94c0, 0xc97a5a][i], [0, 0, 0], [0, 0, 0], [1.1, 0.9, 1]), [[0.05, 0.05, 0.07], [-0.05, 0.02, 0.08]].map(q => t(ball(0.025, 5, 3), 0x5a4a7a, q))), [0, 0, 0], (o, T) => { const u = runde(T, 3.3, i / 3), a = i * 2.1 + 0.9, w = klemm((u - 0.35) / 0.65), aus = w * r * 1.35 * (0.6 + 0.1 * i); o.position.set(X + Math.cos(a) * aus, u < 0.35 ? kopfY + 0.1 + (1 - u / 0.35) * 1.1 : kopfY + 0.1 - w * w * 1.1 + Math.abs(Math.sin(w * PI * 2)) * 0.34 * (1 - w), p[2] + Math.sin(a) * aus * 0.7 + 0.1); o.rotation.set(T * 4, T * 3, 0); o.scale.setScalar(Math.min(1, (1 - u) * 7, u * 12)); });
  // 10 Goldener Rand mit Wimpeln am Mondschirm, dazu spannt sich ein zweiter Riese über den ganzen Planeten (ganz)
  if (s >= 10) b.dreht(c => c.matt(t(torus(r * 1.01, 0.035, 24, 4), GELB, [0, -h, 0], [PI / 2, 0, 0]), kreis(8, r * 1.03, (x, w, a, i) => [t(feld([[-0.09, 0], [0.09, 0], [0, -0.2]]), ACHT[(i + 4) % 8], [x, -h, w], [0, PI / 2 - a, 0])], 0.39)), [X, kopfY, p[2]], (o, T) => { o.rotation.y = (T - AN) * 0.3; });
};
Riesenschirm.ganz = { ab: 10, schild: 1, stelle: 'oben', bis: 10, bau: b => b.dreht(c => { const R = 3.5, H = 1.35; c.matt(dach(R, H, i => ACHT[(i + 3) % 8], 8)); c.matt(kreis(16, R * 0.99, (x, w, a, i) => [t(ball(0.17, 7, 4), i % 2 ? 0xffffff : 0xff3f5e, [x, -H - 0.12, w])]), t(ball(0.2, 8, 5), GELB, [0, 0.14, 0])); }, [0, 6.0, -0.2], (o, T) => { o.rotation.set(0.1, (T - AN) * 0.16, 0.05 * Math.sin((T - AN) * 0.8)); }) };
