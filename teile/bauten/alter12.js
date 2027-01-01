// Zeitalter 12, Zwillingswelt: Zwillingsdorf, Sternenbrücke, Rohrpost, Riesenschaukel. Rechts neben dem Planeten schwebt der kleine rosa Zwilling (traeger.js).
// Zwillingsdorf: Nullpunkt ist die Mitte des Zwillings, er hat hier Halbmesser 1. Sternenbrücke und Rohrpost liegen zwischen den beiden, die Riesenschaukel hängt darunter (AUSSEN in aussen.js).
import { THREE, V, PI, t, Kiste, Kugel, Rohr, Kegel, Dreiecke, bewege, auf } from '../bausteine.js';
import { kasten } from '../grundlagen.js';
import { AN, richtung } from '../bausatz.js';
import { klemm, misch, weich } from '../huhn.js';
import { wicht, punkt, KUEKEN } from '../figuren.js';
import { feld } from '../zutaten.js';
import { ROT, GELB, WEISS, ORANGE, BLAU, TUERKIS, LILA, GRUEN, AUGE, BUNT5, kreis, reihe, offen, tuete, ball, scheibe, kappe, rohrform, stab, augen, runde } from './hilfe.js';

const torus = (r, d, n = 16, m = 4, bogen = 2 * PI) => new THREE.TorusGeometry(r, d, m, n, bogen), okta = r => new THREE.OctahedronGeometry(r), platte = (w, h) => new THREE.PlaneGeometry(w, h), FLACH = [-PI / 2, 0, 0], HOCH = V(0, 1, 0);
const LEUCHT = 0xffe690, HOLZ = 0xd99a5b, HOLZ2 = 0x9a6238, sin = (T, v, ab = 0) => Math.sin((T - AN) * v + ab);
// Etwas auf den Zwilling stellen: [Länge, Breite] in Grad, 0/0 zeigt nach vorne, plus ist rechts und oben
const M = 0.985, aufMond = (teile, l, b, gross = 1, dreh = 0, hoch = 0) => auf(teile.flat(9).filter(Boolean), richtung([l, b]), M + hoch, gross, dreh);
// Platz auf dem Zwilling als Matrix, die Vorderseite schaut immer zur Kamera. gerade: Anteil, um den sich das Ding aus der Schräge zur Senkrechten aufrichtet
const platzAm = ([l, b, gross = 1, gerade = 0, dreh = 0, hoch = 0]) => { const n = richtung([l, b]), u = n.clone().lerp(HOCH, gerade).normalize(), z = V(0, 0, 1).addScaledVector(u, -u.z); if (z.lengthSq() < 1e-3) z.set(0, -1, 0); z.normalize(); return new THREE.Matrix4().makeBasis(V(0, 0, 0).crossVectors(u, z), u, z).multiply(new THREE.Matrix4().makeRotationY(dreh)).scale(V(gross, gross, gross)).setPosition(n.multiplyScalar(M + hoch)); };
// Kreis auf dem Zwilling um eine Mitte: stellt ein Objekt mit der Nase (+x) in Fahrtrichtung. weit: Winkel in Grad
const rundweg = (l, b, weit) => { const c = richtung([l, b]), u = V(0, 1, 0).cross(c).normalize(), w = c.clone().cross(u), k = Math.cos(weit * PI / 180), s = Math.sin(weit * PI / 180), h = V(0, 0, 0), v = V(0, 0, 0), m = new THREE.Matrix4(), q = V(0, 0, 0); return (o, a, hoch = 0) => { h.copy(c).multiplyScalar(k).addScaledVector(u, Math.cos(a) * s).addScaledVector(w, Math.sin(a) * s); v.copy(u).multiplyScalar(-Math.sin(a)).addScaledVector(w, Math.cos(a)); m.makeBasis(v, h, q.crossVectors(v, h)); o.quaternion.setFromRotationMatrix(m); o.position.copy(h).multiplyScalar(M + hoch); }; };
const an = (m, teile) => teile.flat(9).filter(Boolean).map(g => g.clone().applyMatrix4(m));
// Wie versetzt, nur mit fertiger Matrix
const hin = (b, m, bau) => { const l = [], fest = k => (...x) => b[k](an(m, x)); bau({ matt: fest('matt'), glanz: fest('glanz'), licht: fest('licht'), glas: fest('glas'), dreht: (...x) => { l.push(x); } }); if (!l.length) return; const p = V(0, 0, 0), q = new THREE.Quaternion(), g = V(1, 1, 1); m.decompose(p, q, g); b.dreht(c => l.forEach(x => c.dreht(...x)), p.toArray(), o => { o.quaternion.copy(q); o.scale.copy(g); }); };
// n Wölkchen steigen von ort auf, wehen zur Seite und lösen sich auf
const steigen = (b, ort, n, form, hoch, dauer, weht = 0) => { for (let i = 0; i < n; i++) b.dreht(c => c.matt(form(i)), ort, (o, T) => { const u = runde(T, dauer, i / n + 0.12); o.position.set(ort[0] + weht * u ** 1.4 + Math.sin(u * 7 + i * 2) * 0.03, ort[1] + hoch * u, ort[2]); o.scale.setScalar(Math.min(1, u * 5) * (0.5 + 0.6 * u) * Math.min(1, (1 - u) * 5) + 0.001); }); };
const herzchen = (g, f) => t(feld([[0, -0.95], [0.55, -0.4], [0.95, 0.12], [0.88, 0.62], [0.5, 0.82], [0, 0.45], [-0.5, 0.82], [-0.88, 0.62], [-0.95, 0.12], [-0.55, -0.4]].map(([x, y]) => [x * g, y * g])), f);
// Lachender Mund als halbe Scheibe, oben gerade. Augenpaar mit Blick nach +z
const lachform = (w, h, n = 10) => feld([[-w, 0], [w, 0], ...Array.from({ length: n - 1 }, (_, i) => { const a = (i + 1) / n * PI; return [Math.cos(a) * w, -Math.sin(a) * h]; })]), augenpaar = (x, y, w, r) => augen(x, y, w, r, 0.12, 9);

// ---------- Zwillingsdorf ----------
const giebel = (w, h, d) => Dreiecke([[[-w / 2, 0, d / 2], [w / 2, 0, d / 2], [0, h, d / 2]], [[w / 2, 0, -d / 2], [-w / 2, 0, -d / 2], [0, h, -d / 2]]]);
// Dach mit First von links nach rechts
const first = (w, h, d) => { const x = w / 2, z = d / 2, A = [-x, 0, z], B = [x, 0, z], C = [x, 0, -z], D = [-x, 0, -z], E = [-x, h, 0], F = [x, h, 0]; return Dreiecke([[A, B, F], [A, F, E], [C, D, E], [C, E, F], [B, C, F], [D, A, E]]); };
// Haus mit Giebel nach vorne: Wände w breit, h hoch, d tief, darauf ein Dach der Höhe g mit Überstand. Der Sockel steckt im Boden
const giebelhaus = (w, h, d, g, wand, dach, u = 0.07) => { const a = Math.atan2(g, w / 2), lang = Math.hypot(w / 2, g) + u, c = Math.cos(a), e = Math.sin(a); return [t(Kiste(w, h + 0.2, d, 0.05), wand, [0, h / 2 - 0.1, 0]), t(giebel(w * 0.94, g, d * 0.94), wand, [0, h - 0.01, 0]), [-1, 1].map(q => t(Kiste(lang, 0.075, d + u * 2.4, 0.03), dach, [q * (c * lang / 2 + e * 0.03), h + g - e * lang / 2 + c * 0.03, 0], [0, 0, -q * a])), t(kasten(0.075, 0.075, d + u * 2.4), dach, [0, h + g + 0.012, 0], [0, 0, PI / 4])]; };
// Fenster: weißer Rahmen und dunkle Scheibe. lampe ist die helle Scheibe davor, die angeht
const rahmen = (x, y, w, b, h = b) => [t(kasten(b + 0.05, h + 0.05, 0.03), WEISS, [x, y, w]), t(platte(b, h), 0x5b62a8, [x, y, w + 0.02])], lampe = (x, y, w, b, h = b) => t(platte(b, h), LEUCHT, [x, y, w + 0.035]);
const tuer = (w, h, z, f) => [t(kasten(w, h, 0.04), f, [0, h / 2, z]), t(new THREE.CircleGeometry(w / 2, 8, 0, PI), f, [0, h, z + 0.02]), t(okta(0.018), GELB, [w * 0.28, h * 0.55, z + 0.035])];
const haeuser = {
  // Das erste Haus: Giebel, blaues Dach, roter Schornstein
  erstes: [[giebelhaus(0.6, 0.44, 0.46, 0.34, 0xfff1d8, BLAU), t(Kiste(0.13, 0.32, 0.13, 0.02), ROT, [0.19, 0.76, -0.08]), t(kasten(0.17, 0.05, 0.17), WEISS, [0.19, 0.92, -0.08]), tuer(0.16, 0.23, 0.235, ORANGE), rahmen(-0.19, 0.25, 0.235, 0.12), rahmen(0.19, 0.25, 0.235, 0.12), t(scheibe(0.085, 10), WEISS, [0, 0.57, 0.225]), t(scheibe(0.06, 10), 0x5b62a8, [0, 0.57, 0.235])], [lampe(-0.19, 0.25, 0.235, 0.12), lampe(0.19, 0.25, 0.235, 0.12), t(scheibe(0.06, 10), LEUCHT, [0, 0.57, 0.245])]],
  // Schmal und hoch, spitzes Dach
  hohes: [[t(Kiste(0.38, 0.8, 0.36, 0.05), 0xffd44a, [0, 0.25, 0]), t(Kegel(0.35, 0.42, 4), 0x7a4ce0, [0, 0.85, 0], [0, PI / 4, 0]), t(ball(0.04, 6, 4), GELB, [0, 1.08, 0]), tuer(0.13, 0.18, 0.185, 0x7a4ce0), rahmen(-0.09, 0.47, 0.185, 0.1, 0.12), rahmen(0.09, 0.47, 0.185, 0.1, 0.12)], [lampe(-0.09, 0.47, 0.185, 0.1, 0.12), lampe(0.09, 0.47, 0.185, 0.1, 0.12)]],
  // Rund mit Kegeldach
  rundes: [[t(Rohr(0.22, 0.23, 0.56, 10), 0x2cc9bb, [0, 0.12, 0]), t(Kegel(0.33, 0.4, 10), ORANGE, [0, 0.58, 0]), t(ball(0.045, 6, 4), WEISS, [0, 0.79, 0]), tuer(0.13, 0.17, 0.215, WEISS), [-1, 1].map(q => t(scheibe(0.06, 8), WEISS, [q * 0.125, 0.27, 0.19], [0, q * 0.55, 0]))], [[-1, 1].map(q => t(scheibe(0.045, 8), LEUCHT, [q * 0.128, 0.27, 0.205], [0, q * 0.55, 0]))]],
  // Einfaches Häuschen für die Runde um den Zwilling, wand und dach wechseln
  klein: (wand, dach) => [[t(kasten(0.36, 0.42, 0.32), wand, [0, 0.13, 0]), t(giebel(0.34, 0.24, 0.31), wand, [0, 0.33, 0]), [-1, 1].map(q => t(kasten(0.33, 0.06, 0.42), dach, [q * 0.115, 0.475, 0], [0, 0, -q * 0.93])), t(kasten(0.1, 0.17, 0.03), dach, [0.07, 0.085, 0.165]), t(kasten(0.12, 0.12, 0.02), WEISS, [-0.08, 0.2, 0.165])], [lampe(-0.08, 0.2, 0.15, 0.09)]],
};
// Stelzen von der Höhe h bis zum Boden
const stelzen = (h, w, d) => [[-1, 1].flatMap(q => [-1, 1].map(p => stab([q * w * 0.62, -0.2, p * d * 0.62], [q * w * 0.46, h, p * d * 0.46], 0.026, HOLZ, 4))), t(Kiste(w + 0.14, 0.05, d + 0.2, 0.02), HOLZ, [0, h, 0.02]), stab([-w * 0.58, h * 0.1, d * 0.6], [w * 0.5, h * 0.85, d * 0.5], 0.018, HOLZ2, 4), stab([w * 0.58, h * 0.1, d * 0.6], [-w * 0.5, h * 0.85, d * 0.5], 0.018, HOLZ2, 4)];
const brezel = (g, d = 0.085, f = 0xb5642a) => t(rohrform([[-0.36, -0.5, 0.05], [-0.14, -0.2, 0.09], [0.06, 0.06, 0.05], [0.26, 0.4, 0], [0.56, 0.44, 0], [0.76, 0.12, 0], [0.62, -0.34, 0], [0, -0.62, 0], [-0.62, -0.34, 0], [-0.76, 0.12, 0], [-0.56, 0.44, 0], [-0.26, 0.4, 0], [-0.06, 0.06, -0.05], [0.14, -0.2, 0.09], [0.36, -0.5, 0.05]].map(q => q.map(x => x * g)), d * g * 1.6, 26, 4), f);
const baeckerei = [t(Kiste(0.5, 0.54, 0.4, 0.05), 0xfff1d8, [0, 0.15, 0]),
  // Dach: ein Laib Brot mit Kerben
  t(new THREE.SphereGeometry(1, 10, 5, 0, 2 * PI, 0, PI / 2), 0xc9803c, [0, 0.4, 0], [0, 0, 0], [0.33, 0.22, 0.27]), [-0.15, 0, 0.15].map(x => t(kasten(0.05, 0.03, 0.26), 0xffdf9e, [x, 0.6 - x * x * 1.3, 0.06], [0.35, 0.35, -x * 1.2])),
  // Markise und Schaufenster
  reihe(6, i => t(kasten(0.092, 0.02, 0.17), i % 2 ? WEISS : ROT, [-0.23 + i * 0.092, 0.33, 0.27], [0.45, 0, 0])), t(kasten(0.3, 0.17, 0.03), 0x8a5230, [-0.07, 0.15, 0.2]), t(kasten(0.11, 0.24, 0.03), ROT, [0.17, 0.12, 0.2]),
  t(kasten(0.15, 0.5, 0.15), 0xe8584a, [0.02, 0.7, -0.16]), t(kasten(0.19, 0.05, 0.19), WEISS, [0.02, 0.96, -0.16])];
const baum = [t(Rohr(0.25, 0.22, 0.3, 9), 0xfff0d6, [0, 0.1, 0]), t(scheibe(0.22, 9), 0x8a5a3a, [0, 0.255, 0], FLACH), t(offen(0.05, 0.075, 0.34, 6), 0x8a5a3a, [0, 0.4, 0]), t(Kugel(0.3, 1), 0x3cbf63, [0, 0.72, 0], [0, 0, 0], [1.1, 0.95, 1.05], 0.05), t(Kugel(0.17, 0), 0x55d47a, [0.17, 0.92, 0.1]), [[-0.2, 0.62, 0.24], [0.06, 0.56, 0.32], [0.26, 0.68, 0.18], [-0.05, 0.8, 0.28], [-0.26, 0.84, 0.12]].map(p => t(okta(0.055), ROT, p))];
// Runder Platz, der der Kugel folgt: Fliesen in zwei Farben
const dorfplatz = (l, b, weit) => aufMond([t(new THREE.LatheGeometry([[weit + 1.5, 0.965], [weit, 1.045], [weit * 0.55, 1.05], [0, 1.05]].map(([g, r]) => new THREE.Vector2(Math.sin(g * PI / 180) * r, Math.cos(g * PI / 180) * r)), 16), m => Math.hypot(m.x, m.z) > Math.sin(weit * PI / 180) * 0.97 ? 0xe6a45c : Math.floor((Math.atan2(m.z, m.x) / (2 * PI) + 1) * 16) % 2 ? 0xfff0d6 : 0xffd9a0)], l, b, 1, 0, -M);
const streif = (n, a, c) => m => Math.floor((Math.atan2(m.z, m.x) / (2 * PI) + 1) * n) % 2 ? a : c;
const zelt = [t(offen(0.26, 0.24, 0.26, 12), streif(12, ROT, WEISS), [0, 0.08, 0]), t(offen(0.3, 0.27, 0.06, 12), GELB, [0, 0.21, 0]), t(tuete(0.3, 0.3, 12), streif(12, ROT, WEISS), [0, 0.38, 0]), stab([0, 0.5, 0], [0, 0.68, 0], 0.014, WEISS, 4), t(feld([[0, 0], [0.16, 0.05], [0, 0.1]]), GELB, [0.012, 0.58, 0])];
// Riesenrad: dreht sich um die Mitte. Die Gondeln sind Kugeln, deshalb stehen sie nie schief
const riesenrad = [t(torus(0.5, 0.034, 20, 3), WEISS, [0, 0, 0.05]), t(torus(0.5, 0.034, 20, 3), WEISS, [0, 0, -0.05]), reihe(4, i => t(kasten(1, 0.034, 0.03), 0xffd44a, [0, 0, 0], [0, 0, i * PI / 4])), kreis(8, 0.5, (x, y, a, i) => [t(ball(0.115, 7, 4), BUNT5[i % 5], [x, y, 0.02])]), t(Rohr(0.09, 0.09, 0.16, 8), ROT, [0, 0, 0], [PI / 2, 0, 0])];
const schule = [t(Kiste(0.86, 0.42, 0.34, 0.04), 0xfffaf0, [0, 0.15, 0]), t(first(0.94, 0.24, 0.46), ROT, [0, 0.35, 0]), t(Kiste(0.26, 0.6, 0.4, 0.03), 0xfffaf0, [0, 0.3, 0.02]), t(Kegel(0.24, 0.24, 4), ROT, [0, 0.72, 0.02], [0, PI / 4, 0]), tuer(0.13, 0.17, 0.225, BLAU), t(scheibe(0.1, 12), BLAU, [0, 0.45, 0.225]), t(scheibe(0.08, 12), WEISS, [0, 0.45, 0.235]), t(kasten(0.014, 0.06, 0.01), AUGE, [0, 0.475, 0.242]), t(kasten(0.05, 0.014, 0.01), AUGE, [0.02, 0.45, 0.242]), [-0.33, -0.2, 0.2, 0.33].map(x => rahmen(x, 0.17, 0.17, 0.08, 0.13))];
const schullicht = [-0.33, -0.2, 0.2, 0.33].map(x => lampe(x, 0.17, 0.17, 0.08, 0.13));
// Riesiger Bleistift, Spitze oben
const stift = (h, r) => [t(Rohr(r, r, h, 6), 0xffc928, [0, h / 2, 0]), t(Rohr(r * 1.04, r * 1.04, h * 0.12, 6), 0xff5d8a, [0, h * 0.06, 0]), t(Rohr(r * 1.06, r * 1.06, h * 0.06, 6), 0xd9e2f5, [0, h * 0.15, 0]), t(Kegel(r, r * 2.4, 6), 0xffe3bd, [0, h + r * 1.2, 0]), t(Kegel(r * 0.45, r * 1.1, 6), AUGE, [0, h + r * 1.95, 0])];
// Handschuh: Handfläche nach vorne, Finger nach oben, Daumen nach +x (daumen -1: nach links). Rund 1 hoch, Mitte der Handfläche bei 0
const handschuh = (daumen = 1, f = 0xffdc55, saum = 0x22c3b6) => [t(ball(0.3, 8, 5), f, [0, 0, 0], [0, 0, 0], [1.05, 1.05, 0.6]), [-0.21, 0, 0.21].map((x, i) => t(ball(0.13, 6, 5), f, [x * 1.12, 0.37 + (i === 1 ? 0.06 : 0), 0], [0, 0, -x * 0.9], [1, 2.1, 1])), t(ball(0.125, 6, 5), f, [daumen * 0.35, 0.05, 0.03], [0, 0, -daumen * 0.95], [1, 1.9, 1]), t(torus(0.19, 0.08, 9, 3), saum, [0, -0.33, 0], [PI / 2, 0, 0])];
// Rund um den Zwilling: Winkel im Bild (0 rechts, 90 oben), Abstand von der Blickachse in Grad. Gibt [Länge, Breite]
const amRand = (grad, weit = 84) => { const a = grad * PI / 180, w = weit * PI / 180, v = V(0, 0.242, 0.97).multiplyScalar(Math.cos(w)).addScaledVector(V(1, 0, 0), Math.cos(a) * Math.sin(w)).addScaledVector(V(0, 0.97, -0.242), Math.sin(a) * Math.sin(w)); return [Math.atan2(v.x, v.z) * 180 / PI, Math.asin(v.y) * 180 / PI]; };
// Glattes Gesicht: vorne wölbt sich der Zwilling so weit vor, dass Palmen und Blumen darunter verschwinden
const beule = w => 0.253 * (1 - weich(34, 70, w)) - 0.035 * weich(68, 76, w), gesicht = () => { const n = 20, k = 9, p = [], o = (i, j) => { const w = j / k * 76, a = i / n * 2 * PI, r = 1 + beule(w), g = w * PI / 180; return [Math.sin(g) * Math.cos(a) * r, Math.cos(g) * r, Math.sin(g) * Math.sin(a) * r]; }; for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { p.push([o(i, j), o(i + 1, j + 1), o(i, j + 1)]); if (j) p.push([o(i, j), o(i + 1, j), o(i + 1, j + 1)]); } return aufMond([t(Dreiecke(p), m => Math.hypot(m.x, m.z) > 0.9 ? 0xff9ccf : 0xffb0d9)], 0, -4, 1, 0, -M); };

export const Zwillingsdorf = (b, s) => {
  // Ab 9 rutschen alle Häuser nach oben auf eine Hutkrempe und lassen vorne Platz für das Gesicht. [Länge, Breite, Größe, Aufrichtung], frei: [x, y, z, Größe]
  const kopf = s >= 9, frei = ([x, y, z, g = 1, d = 0]) => new THREE.Matrix4().makeRotationY(d).scale(V(g, g, g)).setPosition(x, y, z);
  const ort = { erstes: platzAm([180, 88, 1, 0.5]), hohes: platzAm([-86, 46, 0.94, 0.42]), rundes: platzAm([74, 42, 0.95, 0.35]), rad: platzAm([126, 42, 1, 0.95]), ...(kopf ? { baum: frei([0.33, 0.8, 0.38, 0.78]), brot: frei([-0.56, 0.7, 0.56, 0.85, -0.25]), zelt: frei([0.62, 0.7, 0.52, 0.9]), hang: frei([-0.42, 0.85, -0.18]), schule: frei([-0.02, 0.7, 0.72, 0.72]) } : { baum: platzAm([5, 28, 0.95, 0.6]), brot: platzAm([-33, 31, 1, 0.7]), zelt: platzAm([40, 21, 1, 0.65]), hang: platzAm([50, -16, 1, 0.8]), schule: frei([0, -0.2, 1.1]) }) };
  const wellen = [[], [], [], []], licht = (m, i, teile) => wellen[i % 4].push(...an(m, teile)), haus = (m, [fest, hell], i, hoch = 0) => { m = m.clone().multiply(new THREE.Matrix4().makeTranslation(0, hoch, 0)); b.matt(an(m, fest)); licht(m, i, hell); return m; };
  // 1 Das erste Haus mit Zaun, Herzen aus dem Schornstein
  haus(ort.erstes, haeuser.erstes, 0); hin(b, ort.erstes, c => { c.matt([-0.46, -0.34, -0.22, 0.22, 0.34, 0.46].map(x => t(kasten(0.05, 0.16, 0.04), WEISS, [x, 0.04, 0.36])), [-0.34, 0.34].map(x => t(kasten(0.28, 0.035, 0.02), WEISS, [x, 0.07, 0.36]))); if (!kopf) c.dreht(d => d.matt(bewege(wicht(), [0, 0, 0], [0, -0.2, 0], 0.16)), [0.34, 0, 0.2], (o, T) => { o.position.y = Math.abs(sin(T, 5)) * 0.06; o.rotation.z = sin(T, 5) * 0.12; }); if (s <= 2) steigen(c, [0.19, 1.0, -0.08], 3, i => herzchen(0.09, [0xff5d8a, WEISS, GELB][i]), 0.5, 3.6, 0.1); });
  // 2 Zwei bunte Nachbarn, ab 6 stehen sie auf Stelzen
  const hoch = s >= 6 ? 0.42 : 0;
  if (s >= 2) { haus(ort.hohes, haeuser.hohes, 1, hoch); haus(ort.rundes, haeuser.rundes, 2, hoch); }
  // 3 Dorfplatz mit Baum, Küken laufen im Kreis
  if (s >= 3) { b.matt(an(ort.baum, baum)); if (!kopf) { b.matt(dorfplatz(4, 27, 25)); const um = rundweg(5, 28, 19); b.dreht(c => { for (const i of [0, 1, 2]) c.dreht(d => d.matt(bewege(punkt([KUEKEN, WEISS, 0x9fe8c0][i]), [0, 0, 0], [0, PI / 2, 0], 0.15)), [0, 0, 0], (o, T) => um(o, (T - AN) * 0.8 + i * 0.7 + 3.4, 0.055 + Math.abs(sin(T, 6, i)) * 0.04)); }, [0, 0, 0], () => {}); } }
  // 4 Bäckerei mit Duftwolke, auf dem Dach eine Brezel
  if (s >= 4) { hin(b, ort.brot, c => { c.matt(baeckerei, bewege([brezel(0.27)], [0.02, 0.79, 0.08])); steigen(c, [0.02, 1.03, -0.16], 4, () => [t(ball(0.15, 8, 5), 0xfff3e0), t(Kugel(0.11, 0), 0xffe2c0, [0.13, -0.03, 0.03])], 0.7, 4.4, -0.12); }); licht(ort.brot, 3, [t(platte(0.26, 0.13), LEUCHT, [-0.07, 0.15, 0.23])]); }
  // 5 Kirmes: Riesenrad und Zelt
  if (s >= 5) { b.matt(an(ort.zelt, zelt)); hin(b, ort.rad, c => { c.matt([-1, 1].map(q => stab([q * 0.32, -0.1, -0.02], [0, 1.02, -0.1], 0.036, ROT, 4))); c.dreht(d => d.matt(riesenrad), [0, 1.02, 0], (o, T) => { o.rotation.z = (T - AN) * 0.7; }); }); }
  // 6 Häuser auf Stelzen
  if (s >= 6) { for (const [wo, w, d] of [['hohes', 0.38, 0.36], ['rundes', 0.36, 0.34]]) b.matt(an(ort[wo], stelzen(hoch, w, d))); b.matt(an(ort.hang, stelzen(0.36, 0.36, 0.34))); haus(ort.hang, haeuser.klein(ORANGE, WEISS), 3, 0.38); }
  // 7 Schule mit Pausenhof auf einer Terrasse, der Stift ist so hoch wie der Turm
  if (s >= 7) {
    licht(ort.schule, 1, schullicht); hin(b, ort.schule, c => {
      c.matt(schule); if (!kopf) c.matt(t(new THREE.CylinderGeometry(0.7, 0.5, 0.14, 14, 1, false, -PI / 2, PI), m => m.y > -0.01 ? 0x86e0a0 : 0x4fae78, [0, -0.07, 0.1]), bewege(stift(0.62, 0.065), [0.52, 0, 0.14], [0, 0, -0.08]), reihe(5, i => t(platte(0.1, 0.1), [WEISS, GELB][i % 2], [-0.3 + (i % 2 ? 0.055 : 0), 0.012, 0.36 + i * 0.075], FLACH))); else c.matt(bewege(stift(0.62, 0.065), [0.36, 0.2, -0.24], [0, 0, -0.08]));
      for (const g of [0, 1]) c.dreht(d => d.matt([[-0.42, 0.42], [-0.12, 0.6], [0.14, 0.42], [0.38, 0.5]].filter((_, i) => i % 2 === g).flatMap(([x, w], i) => bewege(punkt([KUEKEN, WEISS, 0x9fe8c0, 0xffb37a][g * 2 + i]), [x, 0, kopf ? 0.3 : w], [0, x * -0.5, 0], 0.2))), [0, 0, 0], (o, T) => { o.position.y = Math.abs(sin(T, 4.2, g * 1.57)) * 0.13; });
    });
  }
  // 8 Dorf rund um den Zwilling
  if (s >= 8) [[6, 0x9fd4ff, 0xff5d8a], [-19, 0xfff1d8, GRUEN], [-44, 0xffd44a, BLAU], [-69, WEISS, ROT], [-94, 0x9fe8c0, LILA], [-119, 0xffc49a, TUERKIS]].map(([g, w, d]) => [kopf ? -12 + (g - 6) * 0.86 : g, w, d]).forEach(([g, w, d], i) => haus(platzAm([...amRand(g), 0.98]), haeuser.klein(w, d), i));
  // Drüben gehen die Lichter an, eins nach dem anderen
  wellen.forEach((w, i) => { if (w.length) b.dreht(c => c.licht(w), [0, 0, 0], (o, T) => { const u = runde(T, 14) * 14; o.position.z = -0.05 * (1 - weich(0.5 + i * 0.45, 0.7 + i * 0.45, u) * (1 - weich(13.4, 13.8, u))); }); });
  // 9 Der Zwilling bekommt Augen: Er schaut zum großen Planeten hinüber und dann zu uns
  if (kopf) {
    b.matt(gesicht(), t(new THREE.CylinderGeometry(1.02, 0.94, 0.09, 20), m => m.y > 0.68 ? 0x86e0a0 : 0x4fae78, [0, 0.655, 0.02], [0.05, 0, 0]));
    for (const q of [-1, 1]) {
      const E = [q * 0.36, 0.36, 1.0]; b.matt(t(kappe(0.25, 1.5, 12, 3), 0xffffff, E, [-0.15, q * 0.12, 0]));
      b.dreht(c => { c.matt(t(kappe(0.262, 0.66, 10, 2), AUGE)); c.licht(t(scheibe(0.045, 7), 0xffffff, [-0.06, 0.09, 0.255])); }, E, (o, T) => { const u = runde(T, 7), k = weich(0.1, 0.18, u) * (1 - weich(0.42, 0.5, u)); o.rotation.set(-0.16 + k * 0.1, -k * 0.55 - q * 0.05, 0); });
      b.dreht(c => c.matt(t(new THREE.SphereGeometry(0.275, 10, 3, 0, 2 * PI, 0, PI / 2), 0xf27db8)), E, (o, T) => { o.rotation.x = -1.1 + 2.25 * (1 - weich(0, 0.03, Math.abs(runde(T, 3.4, 0.2) - 0.5))); });
    }
  }
  // 10 Er lacht und winkt mit beiden Händen
  if (s >= 10) {
    b.matt(bewege([t(lachform(0.27, 0.26), 0x8a1f56), t(lachform(0.17, 0.12), 0xff7a9a, [0, -0.13, 0.012]), t(kasten(0.4, 0.06, 0.02), 0xffffff, [0, -0.03, 0.01])], [0, -0.14, 1.265], [0.16, 0, 0]), [-1, 1].map(q => aufMond([t(scheibe(0.12, 10), 0xff5fa0, [0, 0.268, 0], FLACH)], q * 36, -2)));
    for (const [q, Schulter, Ellbogen] of [[1, [0.8, -0.1, 0.56], [1.14, 0.16, 0.78]], [-1, [-0.76, 0.06, 0.64], [-1.1, 0.28, 0.84]]]) {
      b.matt(t(rohrform([Schulter, [(Schulter[0] + Ellbogen[0]) / 2 + q * 0.06, Schulter[1] - 0.02, (Schulter[2] + Ellbogen[2]) / 2], Ellbogen], 0.085, 6, 7), 0xff8cc6), t(ball(0.09, 7, 5), 0xff8cc6, Ellbogen));
      b.dreht(c => c.matt(t(offen(0.075, 0.085, 0.36, 7), 0xff8cc6, [0, 0.17, 0]), bewege(handschuh(-q).flat(), [0, 0.55, 0], [0, 0, 0], 0.54)), Ellbogen, (o, T) => { o.rotation.z = q * (0.1 - (q > 0 ? 0.32 : 0.2) * sin(T, q > 0 ? 5.2 : 3.1, q)); });
    }
  }
};

// ---------- Sternenbrücke ----------
const REGENBOGEN = [0xf23b5a, 0xff8a2a, 0xffd23c, 0x3fce6b, 0x35bdf2, 0x4a63f0, 0xa04ae8];
// Stern aus Facetten, flach nach +z
const zackstern = (r, d = r * 0.35) => { const P = Array.from({ length: 10 }, (_, i) => { const a = i / 5 * PI + PI / 2, q = i % 2 ? r * 0.52 : r; return [Math.cos(a) * q, Math.sin(a) * q, 0]; }); return Dreiecke(P.flatMap((x, i) => { const y = P[(i + 1) % 10]; return [[x, y, [0, 0, d]], [y, x, [0, 0, -d]]]; })); };
// Weg durch viele Punkte [x, y, z] mit gleichmäßigem Tempo. an(u): Ort, Neigung und die Richtung nach oben bei Anteil u
const wegaus = punkte => {
  const P = punkte.map(p => V(...p)), n = P.length - 1, R = P.map((p, i) => P[Math.min(n, i + 1)].clone().sub(P[Math.max(0, i - 1)]).setZ(0).normalize()), L = [0], ort = V(0, 0, 0), vor = V(0, 0, 0); for (let i = 1; i <= n; i++) L.push(L[i - 1] + P[i].distanceTo(P[i - 1]));
  return { P, R, an: u => { const d = klemm(u) * L[n]; let i = 1; while (i < n && L[i] < d) i++; const k = (d - L[i - 1]) / (L[i] - L[i - 1]); ort.copy(P[i - 1]).lerp(P[i], k); vor.copy(R[i - 1]).lerp(R[i], k).normalize(); return { ort, vor, a: Math.atan2(vor.y, vor.x) }; } };
};
// Fahrbahn entlang eines Weges: oben die Straße, vorne Streifen übereinander, unten zu. vorn und hinten: Abstand vom Weg
const fahrbahn = (weg, vorn, hinten, strasse, streifen, h) => {
  const o = (i, tief, z) => { const p = weg.P[i], r = weg.R[i]; return [p.x + r.y * tief, p.y - r.x * tief, p.z + z]; }, eck = (a, b, c, d) => [[a, b, c], [a, c, d]], n = weg.P.length - 1, H = streifen.length * h;
  const quer = (t1, z1, t2, z2) => Dreiecke(reihe(n, i => eck(o(i, t1, z1), o(i + 1, t1, z1), o(i + 1, t2, z2), o(i, t2, z2))));
  return [t(quer(0, vorn, 0, hinten), strasse), t(quer(H, vorn, H, hinten), streifen.at(-1)), t(quer(0, hinten, H, hinten), streifen[0]), ...streifen.map((f, k) => t(quer(k * h, vorn, (k + 1) * h, vorn), f))];
};
const auto = (f, g = 0xbfefff) => [t(Kiste(0.4, 0.13, 0.22, 0.05), f, [0, 0.12, 0]), t(Kiste(0.23, 0.13, 0.19, 0.05), g, [-0.02, 0.23, 0]), t(kasten(0.2, 0.025, 0.17), f, [-0.02, 0.3, 0]), [-0.12, 0.12].flatMap(x => [t(Rohr(0.06, 0.06, 0.24, 8), AUGE, [x, 0.06, 0], [PI / 2, 0, 0]), t(scheibe(0.03, 6), WEISS, [x, 0.06, 0.125])]), t(kasten(0.03, 0.05, 0.14), 0xfff3a0, [0.2, 0.13, 0])];
// Marktstand mit gestreiftem Dach, steht auf y = 0
const stand = (f, waren) => [t(kasten(0.34, 0.15, 0.15), 0xffe1b0, [0, 0.075, 0]), t(kasten(0.36, 0.035, 0.18), HOLZ2, [0, 0.16, 0.01]), [-1, 1].map(q => t(kasten(0.025, 0.4, 0.025), HOLZ2, [q * 0.16, 0.2, -0.05])), reihe(5, i => t(kasten(0.084, 0.022, 0.27), i % 2 ? WEISS : f, [-0.168 + i * 0.084, 0.41, 0.02], [0.42, 0, 0])), [-0.11, 0, 0.11].map((x, i) => t(okta(0.055), waren[i % waren.length], [x, 0.21, 0.04]))];

export const Sternenbrücke = (b, s) => {
  // Der Weg: 1 und 2 hängt er durch, ab 3 ein Bogen, ab 8 schräg über Kreuz, ab 9 mit Looping
  const bogenweg = (y0, y1, hoch, z = 0, x0 = -0.96, x1 = 0.93, n = 20) => wegaus(Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [misch(x0, x1, u), misch(y0, y1, u) + hoch * 4 * u * (1 - u), z]; }));
  const rundbogen = (hoch, a = 1.04, n = 24) => { const c = Math.sqrt(1 - (0.95 / a) ** 2); return wegaus(Array.from({ length: n + 1 }, (_, i) => { const x = -0.95 * Math.cos(i / n * PI); return [x, (Math.sqrt(1 - (x / a) ** 2) - c) / (1 - c) * hoch, 0]; })); };
  const RL = 0.74, U = 0.52, looping = () => { const p = []; for (let i = 0; i <= 8; i++) { const u = i / 8; p.push([misch(-0.98, 0, u), misch(-0.3, U, u * (2 - u) ** 0.9), 0.17]); } for (let i = 1; i <= 26; i++) { const a = i / 26 * 2 * PI; p.push([Math.sin(a) * RL, U + RL - Math.cos(a) * RL, misch(0.17, -0.17, i / 26)]); } for (let i = 1; i <= 8; i++) { const u = i / 8; p.push([misch(0, 1, u), misch(U, 0.02, u * u), -0.17]); } return wegaus(p); };
  const A = s >= 9 ? looping() : s === 8 ? bogenweg(-0.45, 0.85, 0.42, -0.1, -0.95, 0.98) : s === 7 ? rundbogen(1.05) : bogenweg(0, 0, [-0.16, -0.16, 0.66, 0.78, 0.82, 0.86][s - 1]), B = s >= 9 ? bogenweg(0.35, -0.55, 0.16, 0.42, -1.06, 1.0) : bogenweg(1.0, -0.5, 0.34, 0.42, -1.1, 0.98), geh = s >= 8 ? B : A;
  // Brückenköpfe: links grün am Planeten, rechts rosa am Zwilling, darauf Pfosten mit Sternen
  const hoch = s < 3 ? 0.72 : 0.5, links = A.P[0], rechts = A.P.at(-1);
  b.matt([[links, 0x7ccf5a, 0x4d8f4a], [rechts, 0xff9ccf, 0xd9629f]].map(([p, f, g], i) => [t(Rohr(0.3, 0.27, 0.09, 12), f, [p.x + (i ? 0.08 : -0.08), p.y - 0.07, 0]), t(tuete(0.27, 0.3, 12), g, [p.x + (i ? 0.08 : -0.08), p.y - 0.26, 0], [PI, 0, 0])]));
  if (s <= 7) for (const [x, q] of [[-0.98, -1], [0.95, 1]]) for (const z of s === 1 ? [0] : s < 5 ? [-0.24, 0.24] : [-0.3]) { b.matt(stab([x, -0.04, z], [x + q * 0.03, hoch, z], 0.04, WEISS, 6), t(offen(0.05, 0.05, 0.1, 6), ROT, [x + q * 0.01, hoch * 0.4, z])); b.glanz(t(zackstern(z < 0 && s > 1 ? 0.13 : 0.18), GELB, [x + q * 0.03, hoch + 0.14, z])); }
  // 1 Seil mit Wimpeln, ein Küken balanciert mit Schirm hinüber
  const seil = (y0, tief, z, f, d = 0.022, n = 9) => { const p = Array.from({ length: n }, (_, i) => { const u = i / (n - 1); return [misch(-0.97, 0.94, u), y0 - tief * 4 * u * (1 - u), z]; }); return { p, form: t(rohrform(p, d, 12, 5), f) }; }, wimpel = (p, k = 0.11) => p.slice(1, -1).map((q, i) => t(feld([[-k * 0.62, 0], [k * 0.62, 0], [0, -k * 1.5]]), BUNT5[i % 5], [q[0], q[1] - 0.01, q[2] + 0.012]));
  if (s === 1) {
    const r = seil(0.62, 0.17, 0, ORANGE, 0.032); b.matt(r.form, wimpel(r.p, 0.15)); const drauf = wegaus(r.p);
    b.dreht(c => c.matt(bewege(wicht(), [0, 0, 0], [0, 0.25, 0], 0.27), stab([0.17, 0.2, 0.05], [0.13, 0.66, 0.02], 0.014, WEISS, 4), t(tuete(0.24, 0.16, 10), streif(10, ROT, WEISS), [0.12, 0.7, 0.02])), [0, 0, 0], (o, T) => { const u = 0.5 - 0.4 * Math.cos((T - AN) * 0.55 + 1.1), { ort } = drauf.an(u); o.position.set(ort.x, ort.y + 0.03 + Math.abs(sin(T, 5)) * 0.02, 0.01); o.rotation.z = sin(T, 2.5) * 0.13; });
  }
  // 2 Wackelige Holzbrücke: jedes dritte Brett schwingt gemeinsam
  if (s === 2) {
    for (const z of [-0.24, 0.24]) { const r = seil(0.66, 0.24, z, 0xffd9a0, 0.024); b.matt(r.form); if (z > 0) b.matt(wimpel(r.p, 0.1)); b.matt(r.p.slice(1, -1).map(q => stab([q[0], q[1], z], [q[0], q[1] - 0.52 + 0.12 * (1 - (q[0] / 0.95) ** 2), z], 0.011, 0xffd9a0, 3))); }
    for (const g of [0, 1, 2]) b.dreht(c => c.matt(reihe(12, i => { if (i % 3 !== g) return []; const u = (i + 0.5) / 12, { ort, a } = A.an(u); return [t(kasten(0.142, 0.07, 0.56), [0xd98a3d, 0xb8692a, 0xf0b060][i * 7 % 3], [ort.x, ort.y + 0.05, 0], [0.1, (i % 5 - 2) * 0.05, a + (i % 4 - 1.5) * 0.07])]; })), [0, 0, 0], (o, T) => { o.position.y = sin(T, 3.2, g * 2.1) * 0.028; o.rotation.x = sin(T, 2.1, g) * 0.05; });
  }
  // 3 Holzbogen mit Geländer und Lampen, 4 Bogen aus Sternen, 5 Straße, 7 sieben Farben
  const lampenAn = [];
  if (s >= 3) {
    if (s === 3) b.matt(fahrbahn(A, 0.24, -0.24, 0xe8b277, [HOLZ2, HOLZ], 0.05)); else if (s === 4) b.matt(fahrbahn(A, 0.16, -0.2, 0xfff0b0, [0xffd966], 0.05)); else if (s <= 6) b.matt(fahrbahn(A, 0.24, s === 6 ? -0.56 : -0.3, 0x5a4fb0, [0x8f83e0], 0.07)); else b.matt(fahrbahn(A, s >= 9 ? 0.13 : 0.26, s >= 9 ? -0.16 : s === 7 ? -0.56 : -0.34, 0x5a4fb0, REGENBOGEN, s >= 9 ? 0.046 : 0.068));
    if (s >= 5) b.matt(reihe(s >= 9 ? 24 : 9, i => { const { ort, a, vor } = A.an((i + 0.5) / (s >= 9 ? 24 : 9)); return [t(kasten(0.09, 0.012, 0.024), GELB, [ort.x - vor.y * 0.006, ort.y + vor.x * 0.006, ort.z - (s >= 9 ? 0.015 : 0.05)], [0, 0, a])]; }));
    // Geländer: vorne nur bei 3, dahinter bis 7
    if (s <= 7) for (const z of s === 3 ? [0.23, -0.23] : [s >= 6 ? -0.55 : s === 5 ? -0.29 : -0.19]) { const g = 0.2, f = z > 0 ? WEISS : 0xdfe6ff; b.matt(t(rohrform(Array.from({ length: 7 }, (_, i) => { const p = A.an(i / 6).ort; return [p.x, p.y + g, z]; }), 0.024, 14, 4), f), reihe(7, i => { const p = A.an((i + 0.5) / 7).ort; return [t(kasten(0.035, g + 0.04, 0.035), f, [p.x, p.y + g / 2, z])]; })); }
    if (s <= 7) for (const i of s === 7 ? [0, 1, 3, 4] : [0, 1, 2, 3, 4]) { const p = A.an(0.1 + i * 0.2).ort, z = s === 3 ? 0.23 : s >= 6 ? -0.55 : s === 5 ? -0.29 : -0.19, h = s === 3 ? 0.36 : s >= 6 ? 0.58 : 0.44; b.matt(t(kasten(0.04, h, 0.04), LILA, [p.x, p.y + h / 2, z])); lampenAn.push(t(ball(0.095, 8, 5), 0xfff0a0, [p.x, p.y + h + 0.06, z])); }
  }
  if (s >= 4) {
    // Sterne: 4 bis 7 am Bogen, ab 8 an der zweiten Brücke
    const S = s >= 8 ? B : A, n = 7, r = s === 4 ? 0.23 : s <= 6 ? 0.2 : 0.17, tief = s === 4 ? 0.13 : s <= 6 ? 0.17 : s === 7 ? 0.24 : 0.09, z = s >= 8 ? 0.17 : s === 4 ? 0.17 : 0.27, wo = i => { const { ort, vor } = S.an((i + 0.5) / n); return [ort.x + vor.y * tief, ort.y - vor.x * tief, ort.z + z]; };
    if (s >= 8) b.matt(fahrbahn(B, 0.15, -0.17, 0xfff0b0, [0x2f6bff, 0x7fc0ff], 0.08));
    b.glanz(reihe(n, i => [t(zackstern(r), [GELB, 0xffe27a][i % 2], wo(i), [0, 0, (i % 2 ? 1 : -1) * 0.12])]));
    // Bei jedem Schritt blinkt ein Stern
    b.dreht(c => c.licht(t(zackstern(r * 1.12, r * 0.42), 0xfffbd0)), wo(0), (o, T) => { const x = runde(T, n * 0.55) * n, i = Math.floor(x); o.position.set(...wo(i)); o.rotation.z = (i % 2 ? 1 : -1) * 0.12; o.scale.setScalar(Math.max(0.001, Math.sin((x - i) * PI))); });
  }
  if (lampenAn.length) b.licht(lampenAn);
  // Kleine Leute spazieren hinüber
  if (s >= 2) for (const i of s === 2 ? [0, 1] : [0, 1, 2]) b.dreht(c => c.matt(bewege(wicht([KUEKEN, WEISS, 0xffa9cf][i], false), [0, 0, 0], [0, 0.55, 0], s === 2 ? 0.26 : 0.22)), [0, 0, 0], (o, T) => { const u = runde(T, 11, i / 3 + 0.18), { ort } = geh.an(u); o.position.set(ort.x, ort.y + (s === 2 ? 0.08 : 0) + Math.abs(sin(T, 5.7, i)) * 0.05, ort.z + (s === 2 ? 0.05 : s >= 8 ? 0.03 : s <= 4 ? 0 : 0.17)); o.rotation.z = sin(T, 5.7, i) * 0.1; o.scale.setScalar(Math.max(0.001, Math.min(1, u * 16, (1 - u) * 16))); });
  // 5 Autos fahren hinüber
  if (s >= 5) [[ROT, 0], [0x35c27a, 0.5]].concat(s >= 9 ? [[0x3f8cff, 0.25], [GELB, 0.75]] : []).forEach(([f, ab]) => b.dreht(c => c.matt(bewege(auto(f).flat(9), [0, 0, 0], [0, 0, 0], s >= 9 ? 0.86 : 1.18)), [0, 0, 0], (o, T) => { const u = runde(T, s >= 9 ? 9 : 6.5, ab + 0.22), { ort, a } = A.an(u); o.position.set(ort.x, ort.y, ort.z - (s >= 9 ? 0.015 : 0.05)); o.rotation.z = a; o.scale.setScalar(Math.max(0.001, Math.min(1, u * 18, (1 - u) * 18))); }));
  // 6 Marktstände
  if (s >= 6) [[0.24, 0.42, 0.42, ROT, [GRUEN, GELB, ORANGE]], [0.5, 0.65, 0.66, BLAU, [ROT, GELB, ROT]], [0.76, 0.88, 0.9, 0x35c27a, [0xff5d8a, WEISS, LILA]]].forEach(([u7, u8, u9, f, w]) => { const W = s >= 9 ? B : A, p = W.an(s >= 9 ? u9 : s === 8 ? u8 : u7).ort; b.matt(bewege(stand(f, w).flat(9), [p.x, p.y - 0.02, p.z + (s >= 9 ? -0.09 : s === 8 ? -0.2 : -0.4)], [0, 0, 0], s >= 9 ? 0.85 : s === 8 ? 1 : 1.1)); });
  // 7 An beiden Enden Wolken
  if (s >= 7) b.matt([[links, -1], [rechts, 1]].flatMap(([p, q]) => [[0, -0.02, 0.18, 0.2], [q * 0.2, 0.08, 0.1, 0.19], [-q * 0.2, -0.1, 0.24, 0.15], [q * 0.12, -0.16, 0.2, 0.17]].map(([x, y, z, r]) => t(ball(r, 8, 5), WEISS, [p.x + q * 0.06 + x, p.y - 0.02 + y, z]))));
  // 10 Planeten geben sich die Hand, mitten im Looping
  if (s >= 10) {
    const y = U + RL + 0.02, finger = (x, w, h, d, lang, q, f = 0xffffff) => t(ball(1, 7, 5), f, [x, w, h], [0, 0, q], [lang, d, d * 1.1]);
    // Strahlenkranz im Looping, damit sich die weißen Hände abheben
    b.dreht(c => c.licht(reihe(18, i => { const p = i / 9 * PI, q = (i + 1) / 9 * PI; return [t(feld([[0, 0], [Math.cos(p) * 0.88, Math.sin(p) * 0.88], [Math.cos(q) * 0.88, Math.sin(q) * 0.88]]), i % 2 ? 0xffc928 : 0xffee9c)]; })), [0, y - 0.02, -0.42], (o, T) => { o.rotation.z = (T - AN) * 0.25; });
    const H = 1.32, li = c => c.matt(bewege([t(ball(1, 9, 6), 0xe4e8f8, [-0.2, 0, 0], [0, 0, 0.05], [0.36, 0.25, 0.17]), finger(-0.02, 0.22, 0.1, 0.08, 0.2, 0.32, 0xe4e8f8), t(offen(0.2, 0.2, 0.15, 10), 0x1f5fe0, [-0.55, -0.05, 0], [0, 0, PI / 2 + 0.2])], [0, 0, 0], [0, 0, 0], H), t(rohrform([[-0.8, -0.08, 0], [-1.02, -0.24, -0.02], [-1.25, -0.48, -0.1]], 0.2, 6, 9), 0x2f7bff));
    const re = c => c.matt(bewege([t(ball(1, 9, 6), 0xffffff, [0.2, 0, 0.05], [0, 0, -0.05], [0.36, 0.25, 0.18]), ...[0.13, 0.03, -0.07, -0.165].map((w, i) => finger(-0.13 + Math.abs(i - 1.5) * 0.03, w, 0.2, 0.062, 0.2, 0.08)), finger(0.02, 0.25, 0.05, 0.075, 0.18, -0.4), t(offen(0.2, 0.2, 0.15, 10), 0xff3f8f, [0.55, -0.05, 0.05], [0, 0, PI / 2 - 0.2])], [0, 0, 0], [0, 0, 0], H), t(rohrform([[0.8, -0.08, 0.05], [1.0, -0.24, 0.02], [1.2, -0.5, -0.1]], 0.2, 6, 9), 0xff6fb0));
    for (const [bau, x, q] of [[li, -1.25, 1], [re, 1.2, -1]]) b.dreht(c => c.dreht(d => bau(d), [-x, 0.48, 0], () => {}), [x, y - 0.48, 0.36], (o, T) => { o.rotation.z = q * 0.085 * sin(T, 6) * (0.55 + 0.45 * sin(T, 1.1)); });
    for (const i of [0, 1, 2, 3, 4]) b.dreht(c => c.licht(i % 2 ? herzchen(0.11, 0xff5d8a) : t(zackstern(0.12), 0xfff3a0)), [0, y, 0.5], (o, T) => { const u = runde(T, 2.8, i / 5), a = PI * (0.14 + i * 0.18); o.position.set(Math.cos(a) * (0.3 + u * 0.55), y + 0.1 + Math.sin(a) * (0.2 + u * 0.62), 0.45); o.scale.setScalar(Math.max(0.001, Math.sin(u * PI))); });
  }
};

// ---------- Rohrpost ----------
const GLAS = 0xaeefff, brief = [t(kasten(0.3, 0.2, 0.03), WEISS), t(feld([[-0.14, 0.09], [0.14, 0.09], [0, -0.03]]), 0xc9d6f5, [0, 0, 0.018]), herzchen(0.045, ROT)].map((g, i) => i === 2 ? g.translate(0, -0.01, 0.028) : g);
const paket = (f, band, g = 1) => bewege([t(Kiste(0.32, 0.26, 0.26, 0.03), f), t(kasten(0.07, 0.27, 0.27), band), t(kasten(0.33, 0.27, 0.06), band, [0, 0, 0.0]), t(kasten(0.33, 0.06, 0.27), band, [0, 0, 0]), ...[-1, 1].map(q => t(ball(0.07, 6, 4), band, [q * 0.075, 0.17, 0], [0, 0, q * 0.5], [1.2, 0.7, 0.6]))], [0, 0, 0], [0, 0, 0], g);
const elefant = (f = 0x7492ea, k = 1) => [t(ball(1, 8 + k * 2, 6 + k), f, [-0.12, 0, 0], [0, 0, 0], [0.42, 0.36, 0.35]), t(offen(0.365, 0.365, 0.08, 12), ROT, [-0.16, 0, 0], [0, 0, PI / 2]), [-1, 1].map(q => t(ball(0.09, 6, 4), ROT, [-0.16 + q * 0.08, 0.37, 0.05], [0, 0, q * 0.5], [1.2, 0.8, 0.7])), [-0.32, 0.1].flatMap(x => [-0.16, 0.18].map(w => t(offen(0.1, 0.11, 0.16, 5 + k * 2), 0x5a76cf, [x, -0.32, w]))), t(rohrform([[-0.5, 0.1, 0], [-0.62, 0.08, 0.02], [-0.66, -0.06, 0.04]], 0.022, 4, 4), 0x5a76cf),
  bewege([t(ball(0.26, 8 + k, 5 + k), f), [-1, 1].flatMap(q => [t(ball(0.21, 7 + k * 2, 4 + k), f, [q * 0.3, 0.05, -0.05], [0, -q * 0.25, 0], [1, 1.15, 0.22]), t(scheibe(0.15, 9), 0xffb0cf, [q * 0.31, 0.05, 0.01], [0, -q * 0.25, 0])]), [-1, 1].flatMap(q => [t(ball(0.065, 7, 4), WEISS, [q * 0.1, 0.08, 0.215]), t(scheibe(0.04, 7), AUGE, [q * 0.1 + 0.005, 0.08, 0.283])]), t(rohrform([[0, -0.04, 0.2], [0, -0.13, 0.34], [0.02, -0.12, 0.46], [0.04, 0.0, 0.52]], 0.062, 4 + k * 2, 5 + k), f), [-1, 1].map(q => t(tuete(0.03, 0.12, 5), WEISS, [q * 0.09, -0.14, 0.26], [2.3, 0, 0]))].flat(9), [0.26, 0.08, 0.14], [0, 0.5, 0])].flat(9);
// Haus mit Briefmarke und Schleife
const posthaus = (w, d) => bewege([haeuser.klein(w, d)[0], haeuser.klein(w, d)[1].map(g => g.clone().translate(0, 0, 0.02)), t(kasten(0.13, 0.15, 0.015), WEISS, [0.09, 0.37, 0.165]), herzchen(0.045, ROT).translate(0.09, 0.37, 0.178)].flat(9), [0, -0.26, 0]);
// Briefkasten mit Gesicht: Der Schlitz ist der Mund, ein Brief schaut heraus wie eine Zunge. Fuß bei y = 0, rund 1,1 hoch
const briefkasten = [t(Rohr(0.07, 0.09, 0.24, 7), 0xd9e2f5, [0, 0.1, 0]), t(Kiste(0.6, 0.5, 0.42, 0.05), GELB, [0, 0.46, 0]), t(new THREE.CylinderGeometry(0.3, 0.3, 0.42, 12, 1, false, -PI / 2, PI), GELB, [0, 0.7, 0], [-PI / 2, 0, 0]), t(kasten(0.66, 0.06, 0.47), ORANGE, [0, 0.7, 0]), t(kasten(0.44, 0.1, 0.02), AUGE, [0, 0.58, 0.212]), t(kasten(0.48, 0.035, 0.06), ORANGE, [0, 0.645, 0.225]), t(kasten(0.26, 0.17, 0.02), WEISS, [0.01, 0.48, 0.25], [0.35, 0, 0.05]), herzchen(0.045, ROT).translate(0.015, 0.45, 0.28), stab([0.31, 0.5, -0.05], [0.31, 0.92, -0.05], 0.016, WEISS, 4), t(kasten(0.19, 0.12, 0.02), ROT, [0.41, 0.86, -0.05])];

// Der Weg des Rohrs, r: Halbmesser. 5 Schlangenlinie, danach wird das Rohr immer dicker
const rohrweg = s => { const p = [], n = 28, A = [-1.12, -0.36, 0], E = [1.1, 0.34, 0.02]; if (s === 5) { const R = 0.28, H = 0.2; for (let k = 0; k < 3; k++) { const cx = -0.72 + R + k * (2 * R + 0.03), q = k % 2 ? 1 : -1; for (let i = 0; i <= 7; i++) { const a = PI - i / 7 * PI; p.push([cx + Math.cos(a) * R, q * (H + Math.sin(a) * R)]); } } return wegaus([[-1.12, 0.02, 0], [-0.85, 0.05, 0.06], [-0.74, -0.06, 0.1], ...p.map(([x, y]) => [x, y + misch(A[1], E[1], (x + 1.12) / 2.22) + 0.04, 0.12]), [1.12, 0.42, 0.05]]); }
  const hub = s < 5 ? 0 : s <= 7 ? 0.36 : 0.1; for (let i = 0; i <= n; i++) { const u = i / n; p.push([misch(A[0], E[0], u), misch(A[1], E[1], weich(-0.1, 1.1, u)) + hub * Math.sin(u * 2 * PI), 0.12 * Math.sin(u * PI)]); } return wegaus(p); };
const rohrdick = [0, 0, 0.17, 0.215, 0.155, 0.17, 0.31, 0.31, 0.37, 0.46, 0.49];
// Glasröhre, vorne offen, damit man hineinsieht. P: Punkte der Mitte, N: Richtung quer dazu in der Bildebene
const roehre = (P, N, r, k = 8, luecke = 0.72) => { const o = (i, j) => { const w = PI / 2 + luecke + j / k * 2 * (PI - luecke), c = Math.cos(w) * r; return [P[i].x + N[i].x * c, P[i].y + N[i].y * c, P[i].z + Math.sin(w) * r]; }; return Dreiecke(reihe(P.length - 1, i => reihe(k, j => { const a = o(i, j), b = o(i + 1, j), c = o(i + 1, j + 1), d = o(i, j + 1); return [[a, b, c], [a, c, d]]; }))); };
// Glasrohr mit bunten Ringen, leuchtender Rückwand und einem hellen Streifen als Spiegelung
const POSTGELB = 0xffd02e, glasrohr = (b, weg, r, farbe, ringe, n, k = 8, stueck = 26, wand = POSTGELB) => { const W = Array.from({ length: stueck + 1 }, (_, i) => { const { ort, vor } = weg.an(i / stueck); return [ort.clone(), V(-vor.y, vor.x, 0)]; }), P = W.map(x => x[0]), N = W.map(x => x[1]); b.glas(t(roehre(P, N, r, k - 2, 0.6), farbe)); b.licht(t(roehre(P, N, r * 0.96, 4, 1.7), wand)); b.matt(reihe(n, i => { const { ort, a } = weg.an(n === 1 ? 0.5 : i / (n - 1)), e = i === 0 || i === n - 1; return [t(offen(r * 1.1, r * 1.1, e ? 0.13 : 0.075, 12), ringe[i % ringe.length], ort.toArray(), [0, 0, a - PI / 2])]; })); b.licht(t(rohrform(Array.from({ length: 11 }, (_, i) => { const { ort, vor } = weg.an(0.04 + i * 0.092); return [ort.x - vor.y * r * 0.68, ort.y + vor.x * r * 0.68, ort.z + r * 0.75]; }), Math.max(0.012, r * 0.05), 14, 3), 0xe8fcff)); };
// Etwas saust durch das Rohr, ploppt am Ende heraus und hüpft auf den Zwilling. vorn: Großes springt kurz vor dem Ende nach vorn heraus und schaut uns an, sonst steckt es im Gesicht des Zwillings
const sausen = (b, bau, weg, dauer, ab, gross = 1, hopp = 0.2, vorn = false) => b.dreht(c => c.matt(bau), [0, 0, 0], (o, T) => { const h = vorn ? 0.68 : 0.8, u = runde(T, dauer, ab), k = klemm(u / h), v = klemm((u - h) / (1 - h)), w = weich(0, 0.6, v), { ort, a } = weg.an(k * (vorn ? 0.72 : 1)); if (vorn) o.position.set(ort.x + v * 0.12, ort.y + w * 0.42 + Math.sin(v * PI) * hopp, ort.z + w * 0.85); else o.position.set(ort.x + v * 0.36, ort.y + v * 0.16 + Math.sin(v * PI) * hopp, ort.z + v * 0.12); o.rotation.set(0, vorn ? -w : 0, v ? (vorn ? a * (1 - w) : a * (1 - v) + v * -0.6) : a + Math.sin(u * 40) * 0.05, 'YXZ'); const g = gross * Math.min(1, u * 16) * (1 + 0.3 * Math.sin(Math.min(1, v * 1.6) * PI)) * Math.min(1, (1 - v) * 3.5); o.scale.set(Math.max(0.001, g * (v ? 1 : 1.12)), Math.max(0.001, g), Math.max(0.001, g)); });

export const Rohrpost = (b, s) => {
  const K = s === 1 ? 1.25 : s >= 8 ? 1.12 : 1, weg = rohrweg(s), r = rohrdick[s];
  // 1 Gelber Briefkasten auf seinem Vorsprung am Planeten. Er schnappt nach den Briefen, die angeflogen kommen
  const fuss = [s >= 8 ? -1.2 : -1.16, -0.86, s >= 6 ? 0.3 : 0.1]; b.matt(t(Rohr(0.42, 0.38, 0.1, 12), 0x8c7bff, [fuss[0], -0.9, fuss[2] - 0.05]), t(tuete(0.38, 0.4, 12), 0x5f4fc0, [fuss[0] - 0.02, -1.14, fuss[2] - 0.05], [PI, 0, 0]));
  b.dreht(c => { c.matt(briefkasten); for (const q of [-1, 1]) { c.matt(t(ball(0.13, 9, 6), WEISS, [q * 0.15, 0.98, 0.1])); c.dreht(d => d.matt(t(kappe(0.137, 0.62, 8, 2), AUGE)), [q * 0.15, 0.98, 0.1], (o, T) => { o.rotation.set(-0.15 + 0.12 * sin(T, 1.7), 0.35 + 0.45 * sin(T, 0.9), 0); }); } }, fuss, (o, T) => { const k = Math.max(0, sin(T, s === 1 ? 5.2 : 3.6)) ** 3; o.scale.set(K * (1 + k * 0.05), K * (1 - k * 0.07), K); });
  if (s === 1) for (const i of [0, 1, 2]) b.dreht(c => { c.matt(brief); for (const q of [-1, 1]) c.dreht(d => d.matt(t(feld([[0, 0], [q * 0.2, 0.13], [q * 0.24, 0.02], [q * 0.14, -0.03]]), 0xffd6ea)), [q * 0.14, 0.05, 0], (o, T) => { o.rotation.y = q * (0.2 + 0.7 * sin(T, 13, i)); }); }, [0, 0, 0], (o, T) => { const u = runde(T, 3.62, i / 3 + 0.1); o.position.set(misch(1.25, fuss[0] + 0.02, u ** 0.85), misch(0.35 + i * 0.3, -0.27, u) + Math.sin(u * PI) * 0.55, 0.42); o.rotation.z = 0.15 * Math.sin(u * 9 + i); o.scale.setScalar(1.6 * Math.max(0.001, Math.min(1, u * 8, (1 - u) * 9))); });
  // 2 Glasrohr zum Zwilling
  if (s >= 2) {
    if (s !== 4) glasrohr(b, weg, r, GLAS, s === 2 ? [ROT, WEISS] : [ROT, WEISS, 0x2f7dff], s === 5 ? 9 : 6, s >= 8 ? 10 : 8, s === 5 ? 40 : 20);
    const E = weg.P.at(-1); b.matt(t(offen(r * 1.45, r * 1.06, 0.12, 12), TUERKIS, [E.x + 0.03, E.y + 0.01, E.z], [0, 0, weg.an(1).a - PI / 2]));
    // Am anderen Ende hüpft ein Küken und nimmt die Post an
    const hy = 0.34 + r * 0.45; b.matt(t(Rohr(0.27, 0.24, 0.07, 11), TUERKIS, [1.56, hy - 0.035, 0.36]), t(tuete(0.24, 0.24, 11), 0x168f88, [1.56, hy - 0.19, 0.36], [PI, 0, 0])); b.dreht(c => c.matt(bewege(wicht(WEISS), [0, 0, 0], [0, -0.45, 0], 0.27)), [1.58, hy, 0.36], (o, T) => { o.position.y = hy + Math.abs(sin(T, 4.4)) * 0.08; });
  }
  if (s === 2) for (const i of [0, 1, 2]) sausen(b, brief, weg, 2.7, i / 3, 1.05);
  // 3 Pakete mit Schleife, ein Stapel wartet neben dem Briefkasten
  const P3 = [[0xff5da8, WEISS], [0x5fb8ff, ROT], [0x7a4ce0, WEISS]]; if (s >= 3) b.matt(bewege(paket(...P3[1], 1.15), [fuss[0] + 0.54, -0.7, fuss[2] + 0.1], [0, 0.2, 0]), s < 5 && bewege(paket(...P3[0], 0.95), [fuss[0] + 0.52, -0.4, fuss[2] + 0.1], [0, -0.25, 0]), t(Rohr(0.3, 0.26, 0.08, 10), 0x8c7bff, [fuss[0] + 0.52, -0.9, fuss[2] + 0.05]));
  if (s === 3) for (const i of [0, 1, 2]) sausen(b, paket(...P3[i], 0.95), weg, 3.1, i / 3);
  // 4 Drei bunte Rohre, zwei davon laufen auch später noch hinten mit
  if (s >= 4) {
    const bogenrohr = h => wegaus(Array.from({ length: 21 }, (_, i) => { const u = i / 20; return [misch(-1.12, 1.12, u), misch(-0.34, 0.36, u) + h * Math.sin(u * PI) ** 0.8, s === 4 ? 0.08 : -0.34]; })), dick = s === 4 ? 0.145 : 0.11;
    const oben = bogenrohr(s >= 8 ? 0.86 : s >= 6 ? 0.78 : s === 5 ? 0.92 : 0.56), unten = bogenrohr(s >= 8 ? -0.72 : s >= 5 ? -0.86 : -0.56);
    glasrohr(b, oben, dick, GLAS, [ROT, WEISS], 6, 8, 18, 0xff4766); glasrohr(b, unten, dick, GLAS, [0x2f7dff, WEISS], 6, 8, 18, 0x3f93ff); if (s === 4) { glasrohr(b, weg, dick, GLAS, [ORANGE, WEISS], 6, 8, 18); sausen(b, paket(...P3[0], 0.62), weg, 2.6, 0.6); }
    sausen(b, paket(...P3[1], s === 4 ? 0.62 : 0.5), oben, 3.0, 0.15); sausen(b, brief, unten, 2.8, 0.4, s === 4 ? 0.85 : 0.65);
  }
  // 5 Schlangenlinie, 6 Küken saust hindurch
  if (s === 5) for (const i of [0, 1, 2]) sausen(b, i === 1 ? brief : paket(...P3[i], 0.62), weg, 4.4, i / 3, i === 1 ? 0.9 : 1);
  if (s === 6 || s === 7) for (const i of [0, 1]) sausen(b, bewege([...wicht([WEISS, 0xff7fbd][i]), ...bewege([t(offen(0.53, 0.53, 0.16, 10), [ROT, BLAU][i])], [0, 1.28, 0.04], [0.12, 0, 0])], [-0.03, -0.27, 0], [0, 0.4, -0.35], 0.34), weg, 3.4, i / 2 + 0.05);
  // 7 Abzweig: Ein Rohr biegt nach unten ab und läuft um den Planeten
  if (s >= 7) { const ab = wegaus([[-1.0, -0.6, -0.15], [-0.72, -0.82, -0.2], [-0.52, -1.15, -0.35], [-0.6, -1.6, -0.75], [-0.85, -2.05, -1.35], [-1.2, -2.4, -2.1]]); glasrohr(b, ab, 0.2, GLAS, [ROT, WEISS, 0x2f7dff], 5, 9, 16); b.dreht(c => c.matt(paket(0xff5da8, WEISS, 0.8)), [0, 0, 0], (o, T) => { const u = runde(T, 2.6, 0.3), { ort } = ab.an(u); o.position.copy(ort); o.scale.setScalar(Math.max(0.001, Math.min(1, u * 9, (1 - u) * 9))); }); }
  // 8 ganze Autos, 9 ein Elefant, 10 Häuser
  if (s === 8) [ROT, 0x2f7dff, 0x1fa85c].forEach((f, i) => sausen(b, bewege(auto(f).flat(9), [0, -0.16, 0], [0, 0, 0], 1.15), weg, 4.6, i / 3 + 0.05, 1, 0.3, true));
  if (s === 9) { sausen(b, bewege(elefant(0x5b82f0), [0.05, 0, 0], [0, 0, 0], 1.06), weg, 5.6, 0.42, 1, 0.24, true); sausen(b, bewege(auto(ROT).flat(9), [0, -0.2, 0], [0, 0, 0], 1.15), weg, 5.6, 0.92, 1, 0.3, true); }
  if (s >= 10) [[WEISS, BLAU], [0xffe3f2, 0xe8336d], [0xc9f5e2, 0x7a4ce0]].forEach(([w, d], i) => sausen(b, bewege(posthaus(w, d), [0, 0, 0], [0, 0.25, 0], 1.12), weg, 6.4, i / 3 + 0.12, 1, 0.3, true));
};
// Ab 7 läuft ein dickes Glasrohr rund um den Planeten: hinter allen Nachbarn vorbei und unten einmal vorne entlang. Alle fahren mit den Füßen nach außen, dann stehen sie unten richtig herum
Rohrpost.ganz = { ab: 7, schild: 1, stelle: 'rundum', bis: 13, bau: (b, s) => {
  // Das Rohr wird mit jeder Stufe dicker. Hinten hat es eine helle Rückwand, davor sieht man alles fahren, vorn ist es offen
  const R = 5.35, r = [0.46, 0.5, 0.56, 0.6][s - 7], ort = [-0.2, 0, -1.95], lage = new THREE.Matrix4().compose(V(...ort), new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.436, 0, -0.314, 'YZX')), V(1, 1, 1)), da = x => an(lage, x), amKreis = (teile, a, g) => bewege(teile.flat(9), [Math.cos(a) * R, Math.sin(a) * R, 0], [0, 0, a + PI / 2], g * r / 0.5);
  const N = Array.from({ length: 53 }, (_, i) => { const a = i / 52 * 2 * PI; return V(Math.cos(a), Math.sin(a), 0); }), P = N.map(e => e.clone().multiplyScalar(R)); b.glas(da([t(roehre(P, N, r, 6, 0.6), GLAS)])); b.licht(da([t(roehre(P, N, r * 0.97, 4, 1.75), POSTGELB), t(new THREE.TorusGeometry(R - r * 0.66, 0.045, 3, 40), WEISS, [0, 0, r * 0.76])]));
  b.matt(da(reihe(18, i => { const a = i / 18 * 2 * PI; return [t(offen(r * 1.1, r * 1.1, 0.26, 12), [ROT, WEISS, 0x2f7dff][i % 3], [Math.cos(a) * R, Math.sin(a) * R, 0], [0, 0, a])]; })));
  const kueken = i => bewege(wicht([WEISS, 0xff7fbd, 0x3fd0a0, 0x7fb4ff][i % 4]), [0, -0.82, 0], [0, 0.35, 0], 1), post = i => paket(...[[0xff3f8f, WEISS], [0x7a4ce0, WEISS], [0x2f7dff, WEISS]][i % 3], 1), autos = i => bewege(auto([ROT, 0x1fa85c, 0x2f7dff][i % 3]).flat(9), [0, -0.16, 0]), hausweg = i => posthaus(...[[WEISS, BLAU], [0xffe3f2, 0xe8336d], [0xc9f5e2, 0x7a4ce0]][i % 3]);
  const reihenfolge = { 7: 'pkpkpkpkpkpkpk', 8: 'apkakpakapkaka', 9: 'kapeakpaekpaek', 10: 'phkehakhehpahe' }[s], n = reihenfolge.length;
  b.dreht(c => c.dreht(d => d.matt([...reihenfolge].flatMap((x, i) => { const a = i / n * 2 * PI - PI / 2; return x === 'e' ? amKreis(elefant(0x5b82f0, 0), a, 1.24) : x === 'h' ? amKreis(hausweg(i), a, 1.36) : x === 'a' ? amKreis(autos(i), a, 2.3) : x === 'k' ? amKreis(kueken(i), a, 0.62) : amKreis(post(i), a, 2.3); })), [0, 0, 0], (o, T) => { o.rotation.z = (T - AN) * 0.3; }), ort, o => { o.rotation.set(-0.436, 0, -0.314, 'YZX'); });
} };

// ---------- Riesenschaukel ----------
// Blüte mit fünf runden Blättern, schaut nach +z
const bluetenform = r => { const P = Array.from({ length: 20 }, (_, i) => { const a = i / 20 * 2 * PI, q = r * (0.62 + 0.38 * Math.abs(Math.cos(a * 2.5))); return [Math.sin(a) * q, Math.cos(a) * q, 0]; }); return Dreiecke(P.map((x, i) => [x, [0, 0, r * 0.22], P[(i + 1) % 20]])); };
const blumen = (r, f) => [t(bluetenform(r), f), t(okta(r * 0.3), f === GELB ? ORANGE : GELB, [0, 0, r * 0.22], [0, 0, 0], [1, 1, 0.6])], BLUETEN = [0xff5d9e, WEISS, GELB, 0xc77dff, 0xff8a5c], SEIL = 0xffe9c4, SECHS = [KUEKEN, 0xffffff, 0xffa9cf, 0x9fe8c0, 0xa9c8ff, 0xffb37a];
// Kleiner Sitz an zwei Seilen und Reifen am Seil, beide hängen vom Nullpunkt herunter. Das Küken schaut halb in Fahrtrichtung
const sitz = (L, f, k, g) => [[-1, 1].map(q => t(kasten(0.036, L, 0.036), SEIL, [0, -L / 2, q * g * 0.5])), t(Kiste(g * 0.95, 0.07, g * 1.2, 0.02), f, [0, -L, 0]), bewege(wicht(k), [0, -L + 0.025, 0], [0, 0.6, 0], g)].flat(9);
const reifen = (L, k, g) => [t(kasten(0.05, L - g * 0.8, 0.05), SEIL, [0, -(L - g * 0.8) / 2, 0]), t(torus(g * 0.86, g * 0.36, 14, 6), 0x3b3658, [0, -L, 0]), t(torus(g * 0.86, g * 0.13, 14, 4), WEISS, [0, -L, g * 0.32]), bewege(wicht(k), [0, -L - g * 0.72, -0.02], [0, 0.35, 0], g * 0.92)].flat(9);
const vogel = (x, f, g = 0.36) => bewege([t(Kugel(0.42, 0), f, [0, 0.35, 0], [0, 0.6, 0]), t(Kugel(0.4, 1), f, [0, 0.92, 0.05]), t(tuete(0.13, 0.28, 4), 0xff8f1f, [0, 0.9, 0.5], [PI / 2, 0, 0]), ...[-1, 1].map(q => t(scheibe(0.1, 7), AUGE, [q * 0.17, 1.04, 0.43], [-0.15, q * 0.35, 0]))], [x, 0, 0], [0, 0, 0], g);
// Schiff mit Drachenkopf, Mitte unten bei 0, halbe Länge 0,88. Drinnen sitzen vier Küken
const bord = x => 0.3 + 0.24 * Math.abs(x / 0.88) ** 2.2, rumpf = () => { const n = 10, X = Array.from({ length: n + 1 }, (_, i) => -0.88 + i / n * 1.76), l = [...X.map(x => [x, 0.4 * Math.abs(x / 0.88) ** 2.3]), ...X.reverse().map(x => [x, bord(x)])], f = new THREE.Shape(); l.forEach(([x, y], i) => f[i ? 'lineTo' : 'moveTo'](x, y)); return new THREE.ExtrudeGeometry(f, { depth: 0.44, bevelEnabled: false }).translate(0, 0, -0.22); };
const schiff = [t(rumpf(), m => m.y > 0.2 + 0.3 * Math.abs(m.x) ** 2.3 ? 0xffd23c : ROT), [-1, 1].map(q => t(rohrform(Array.from({ length: 9 }, (_, i) => { const x = -0.88 + i / 8 * 1.76; return [x, bord(x), q * 0.22]; }), 0.035, 10, 4), WEISS)), [-0.5, 0, 0.5].map(x => t(zackstern(0.12, 0.04), WEISS, [x, 0.14 + 0.2 * x * x, 0.23])),
  t(rohrform([[0.82, 0.42, 0], [0.98, 0.62, 0], [0.98, 0.86, 0]], 0.11, 5, 7), TUERKIS), t(ball(0.21, 9, 6), TUERKIS, [1.0, 0.98, 0.02]), t(ball(0.14, 8, 5), 0x54e0cf, [1.14, 0.9, 0.1], [0, 0, 0], [1.2, 0.8, 1]), [-1, 1].flatMap(q => [t(ball(0.085, 7, 4), WEISS, [1.02 + q * 0.09, 1.11, 0.16]), t(scheibe(0.052, 7), AUGE, [1.03 + q * 0.09, 1.11, 0.247]), t(tuete(0.05, 0.18, 5), GELB, [0.95 + q * 0.09, 1.23, -0.04], [0, 0, -q * 0.3 + 0.2])]), t(rohrform([[-0.82, 0.44, 0], [-1.0, 0.56, 0], [-1.06, 0.74, 0]], 0.065, 4, 5), TUERKIS), t(tuete(0.13, 0.22, 4), GELB, [-1.08, 0.85, 0], [0, 0, 0.25]),
  [-0.54, -0.19, 0.16, 0.51].map((x, i) => bewege(vogel(0, SECHS[i], 0.38), [x, 0.12 + 0.1 * x * x, i % 2 ? 0.04 : -0.03]))].flat(9);
// Stern mit Gesicht, hält ein Seil
const sternkopf = [t(zackstern(0.48, 0.22), GELB), ...[-1, 1].flatMap(q => [t(ball(0.085, 8, 5), WEISS, [q * 0.11, 0.05, 0.15]), t(scheibe(0.052, 7), AUGE, [q * 0.105, 0.05, 0.237])]), t(lachform(0.09, 0.09, 6), 0x9c2f16, [0, -0.06, 0.205])];
const schubrakete = [t(Rohr(0.16, 0.18, 0.42, 9), WEISS), t(Kegel(0.16, 0.28, 9), ROT, [0, 0.35, 0]), t(offen(0.173, 0.177, 0.1, 9), BLAU, [0, 0.05, 0]), ...[0, 1, 2].map(i => t(kasten(0.04, 0.22, 0.18), ROT, [Math.sin(i * 2.094) * 0.2, -0.17, Math.cos(i * 2.094) * 0.2], [0, i * 2.094, 0])), t(offen(0.11, 0.15, 0.08, 8), 0x5a5480, [0, -0.24, 0])];
const palme = [t(kasten(0.05, 0.34, 0.05), HOLZ, [0, 0.17, 0], [0, 0, -0.12]), ...[0, 1, 2, 3, 4].map(i => { const a = i * 1.257 + 0.3, x = Math.sin(a), z = Math.cos(a); return t(Dreiecke([[[0, 0, 0], [x * 0.16 - z * 0.05, 0.05, z * 0.16 + x * 0.05], [x * 0.3, -0.07, z * 0.3]], [[0, 0, 0], [x * 0.3, -0.07, z * 0.3], [x * 0.16 + z * 0.05, 0.05, z * 0.16 - x * 0.05]]]), 0x2fae5c, [0.02, 0.34, 0]); })];
// Der kleine Zwilling zum Schaukeln: rosa Planet mit Seen, Haus und Palmen auf dem Kopf. Mitte 0/0/0
const kleinling = r => [t(new THREE.SphereGeometry(r, 16, 11), p => { const h = Math.sin(p.x * 4.6 + 0.9) * Math.cos(p.y * 4.2 - 0.5) + Math.sin(p.z * 5 + p.x * 3) * 0.5; return p.z > r * 0.55 && Math.abs(p.x) < r * 0.62 ? 0xffaed8 : h < -0.3 ? 0x4f7df0 : h < -0.12 ? 0xffe3f2 : 0xff9ccf; }), bewege(augenpaar(r * 0.31, r * 0.16, r * 0.82, r * 0.25), [0, 0, 0]), bewege([t(lachform(r * 0.28, r * 0.3), 0x8a1f56), t(lachform(r * 0.17, r * 0.12), 0xff7a9a, [0, -r * 0.15, 0.01])], [0, -r * 0.2, r + 0.005], [0.12, 0, 0]),
  bewege([haeuser.klein(0xfff1d8, BLAU)[0], haeuser.klein(0xfff1d8, BLAU)[1]].flat(9), [r * 0.12, r * 0.94, 0.06], [0.1, 0, -0.1], 0.66), bewege(palme, [-r * 0.42, r * 0.86, 0.1], [0.1, 0, 0.4]), bewege(palme, [r * 0.66, r * 0.7, 0.05], [0.1, 1, -0.65], 0.9)].flat(9);

export const Riesenschaukel = (b, s) => {
  const G = s >= 4 ? 1.55 : 1.3, bluht = s >= 5, klein = s >= 4;
  // Insel mit Felsen darunter
  b.matt(t(Rohr(G, G * 0.94, 0.16, 14), m => m.y > -0.01 ? 0x7ed056 : 0x5fb84c, [0, -0.08, 0]), t(offen(G * 0.94, G * 0.62, 0.28, 11), 0xa892d8, [0, -0.3, 0]), t(tuete(G * 0.62, 0.62, 9), 0x7d6ab0, [0, -0.75, 0], [PI, 0, 0]), t(tuete(0.3, 0.52, 6), 0x9a86c8, [-0.52 * G, -0.58, 0.2], [PI, 0, 0]), t(tuete(0.24, 0.42, 6), 0x9a86c8, [0.56 * G, -0.53, 0.25], [PI, 0, 0]));
  // Der Baum steht rechts, sein Ast wächst mit jeder neuen Schaukel weiter über die Insel. Ab 5 blüht er rosa
  const ast = x => 1.1 + 0.27 * klemm((0.66 - x) / 2.0), ende = s === 1 ? -0.42 : s === 2 ? -0.92 : -1.36, krone = bluht ? 0xff9ecb : 0x3cbf63, krone2 = bluht ? 0xffc4e0 : 0x5fd97f;
  b.matt(t(rohrform([[0.96, -0.1, -0.45], [0.88, 0.5, -0.45], [0.78, 1.0, -0.42], [0.83, 1.5, -0.4]], 0.15, 7, 7), HOLZ2), t(rohrform([[0.8, 1.02, -0.42], [0.36, 1.15, -0.37], [0.36 + (ende - 0.36) * 0.5, ast(0.36 + (ende - 0.36) * 0.5) + 0.02, -0.35], [ende, ast(ende), -0.35]], 0.08, 9, 6), HOLZ2), t(Kugel(0.58, 1), krone, [0.82, 1.88, -0.4], [0, 0, 0], [1.05, 0.88, 1], 0.05), t(Kugel(0.37, 1), krone2, [1.2, 1.58, -0.24], [0, 0, 0], [1, 0.9, 1], 0.05), t(Kugel(0.35, 1), krone2, [0.42, 1.64, -0.2], [0, 0, 0], [1, 0.85, 1], 0.05));
  if (!bluht) b.matt([[0.59, 1.98, 0.11], [1.01, 1.76, 0.13], [0.86, 2.2, 0.0], [0.4, 1.64, 0.15], [1.26, 1.56, 0.12]].map(p => t(okta(0.085), ROT, p)));
  // 1 bis 3 Kleine Schaukeln am Ast. Ab 4 hängen sie kürzer dahinter
  const haenge = (x, L, bau, amp, ab) => b.dreht(c => c.matt(bau), [x, ast(x) - 0.03, -0.35], (o, T) => { o.rotation.z = amp * sin(T, 2.7, ab + 0.9); });
  if (klein) { haenge(0.24, 0.5, sitz(0.5, ROT, KUEKEN, 0.3), 0.4, 0); haenge(-0.4, 0.5, sitz(0.5, BLAU, WEISS, 0.3), 0.4, 0.5); haenge(-1.08, 0.52, reifen(0.52, 0xffa9cf, 0.27), 0.36, 0.9); }
  else { const g = s === 1 ? 0.54 : 0.45; haenge(s === 1 ? 0.0 : 0.22, 0.88, sitz(0.88, ROT, KUEKEN, g), 0.38, 0); if (s >= 2) haenge(-0.5, 0.88, sitz(0.88, BLAU, WEISS, g), 0.4, 0.5); if (s >= 3) haenge(-1.12, 0.86, reifen(0.86, 0xffa9cf, 0.32), 0.3, 0.9); }
  // Seil zwischen zwei Punkten, die sich bewegen dürfen
  const seil = (von, bis, f = SEIL, d = 0.05, mehr = []) => b.dreht(c => c.matt(t(kasten(d, 1, d), f, [0, -0.5, 0]), mehr), [0, 0, 0], (o, T) => { const p = von(T), q = bis(T), x = q[0] - p[0], y = q[1] - p[1]; o.position.set(...p); o.rotation.z = Math.atan2(x, -y); o.scale.y = Math.hypot(x, y); });
  // 4 Schaukelbank für sechs, 5 mit Blütengirlande
  if (s === 4 || s === 5) {
    const Y = 1.5, L = 1.16, z = 0.36, w = T => 0.25 * sin(T, 2.3, 0.4), pos = T => [Math.sin(w(T)) * L, Y - Math.cos(w(T)) * L];
    b.matt([-1, 1].flatMap(q => [0.24, -0.24].map(d => stab([q * 1.4, -0.02, z + d], [q * 1.24, Y + 0.04, z + d * 0.2], 0.055, ROT, 6))), stab([-1.36, Y + 0.02, z], [1.36, Y + 0.02, z], 0.06, WEISS, 6));
    b.dreht(c => c.matt(t(Kiste(1.94, 0.08, 0.32, 0.02), HOLZ, [0, 0, 0]), SECHS.map((f, i) => [t(kasten(0.29, 0.34, 0.04), BUNT5[i % 5], [-0.79 + i * 0.316, 0.22, -0.16]), vogel(-0.79 + i * 0.316, f, 0.4)])), [0, 0, z], (o, T) => { const [x, y] = pos(T); o.position.set(x, y, z); }); for (const q of [-1, 1]) seil(() => [q * 0.94, Y, z], T => { const [x, y] = pos(T); return [x + q * 0.94, y, z]; });
    if (s === 5) b.matt([-1.26, -0.84, -0.42, 0, 0.42, 0.84, 1.26].map((x, i) => bewege(blumen(i % 2 ? 0.17 : 0.24, BLUETEN[i % 5]), [x, Y + (i % 2 ? 0.08 : 0), z + 0.1])), [-1, 1].flatMap(q => [0.36, 0.86].map((y, i) => bewege(blumen(0.16, BLUETEN[(i + (q > 0 ? 2 : 0)) % 5]), [q * (1.39 - y * 0.1), y, z + 0.27 - y * 0.12]))));
  }
  // 5 Überall Blumen: in der Krone, auf der Wiese, und Blütenblätter fliegen
  if (bluht) {
    b.matt([[0.54, 2.02, 0.09, 0.2], [1.01, 1.8, 0.15, 0.22], [0.87, 2.26, -0.05, 0.17], [0.34, 1.66, 0.16, 0.15], [1.3, 1.56, 0.12, 0.17]].map(([x, y, z, r], i) => bewege(blumen(r, [WEISS, GELB, 0xff5d9e][i % 3]), [x, y, z])), [[-1.12, 0.92, 0.16], [-0.42, 1.26, 0.2], [0.42, 1.26, 0.16], [1.1, 0.94, 0.2]].map(([x, w, r], i) => bewege([t(kasten(0.035, 0.22, 0.035), 0x3aa655, [0, 0.09, 0]), ...blumen(r, BLUETEN[(i * 2) % 5]).map(g => g.clone().translate(0, 0.27, 0.02))], [x, 0, w])));
    for (const i of [0, 1, 2]) b.dreht(c => c.matt(t(bluetenform(0.075), BLUETEN[i])), [0, 0, 0], (o, T) => { const u = runde(T, 5.5, i / 3); o.position.set(0.85 - u * 1.2 + Math.sin(u * 9 + i) * 0.14, 1.75 - u * 1.65, 0.4); o.rotation.set(u * 5, u * 7, 0); o.scale.setScalar(Math.max(0.001, Math.min(1, u * 8, (1 - u) * 8))); });
  }
  // 6 Große Schiffschaukel. Der Bock steht dahinter, damit man das Schiff ganz sieht
  if (s === 6) { const Y = 1.78, z = 0.52; b.matt([-1, 1].map(q => stab([q * 1.25, -0.02, 0.02], [0, Y, 0.06], 0.075, 0x3f8cff, 7)), t(Rohr(0.075, 0.075, 0.86, 8), 0x3f8cff, [0, Y, z - 0.12], [PI / 2, 0, 0]), bewege([t(zackstern(0.27, 0.1), GELB)], [0, Y, z + 0.32])); b.dreht(c => c.matt([-1, 1].flatMap(q => [0.22, -0.22].map(w => stab([0, 0, w], [q * 0.74, -1.02, w], 0.03, SEIL, 4))), bewege(schiff, [0, -1.5, 0])), [0, Y, z], (o, T) => { o.rotation.z = 0.6 * sin(T, 2.2, 0.4); }); }
  // 7 Zwei Sterne halten die Seile, 8 Raketen schieben an, 9 die Seile reichen bis zum Zwilling
  if (s >= 7) {
    const oben = s >= 9, ich = s >= 10, z = 0.55, X = [0.3, 0.34, 0.36, 0.3][s - 7], tempo = oben ? 1.75 : 2.2, cx = oben ? 0.06 : -0.02, y0 = [0.14, 0.42, 0.42, 0.34][s - 7], q = T => sin(T, tempo, 0.5), ort = T => [cx + X * q(T), y0 + (oben ? 0.18 : 0.26) * q(T) ** 2], neig = T => (oben ? 0.18 : 0.24) * q(T), W = ich ? 0.88 : 0.68, hy = ich ? 0.1 : 0.42;
    const griff = p => T => { const [x, y] = ort(T), a = neig(T); return [x + Math.cos(a) * p * W - Math.sin(a) * hy, y + Math.sin(a) * p * W + Math.cos(a) * hy, z]; }, stern = p => oben ? [cx + p * 0.36, 3.79, 0] : p < 0 ? [-1.32, 1.38, z] : [1.31, 1.84, z];
    for (const p of [-1, 1]) { const S = stern(p); seil(() => [S[0], S[1] - (oben ? 0.1 : 0.2), z], griff(p), oben ? 0xffd23c : SEIL, 0.055, oben ? [0.17, 0.36, 0.55].map((u, i) => bewege(blumen(0.13, BLUETEN[i]).map(g => g.clone().scale(1, 0.33, 1)), [0, -u, 0.05])).flat() : []); b.dreht(c => c.glanz(sternkopf[0]).matt(sternkopf.slice(1)), S, (o, T) => { o.rotation.z = p * 0.12 + 0.1 * sin(T, 2.1, p); o.scale.setScalar((oben ? 0.8 : 1) * (1 + 0.04 * sin(T, 4.2, p))); }); }
    b.dreht(c => {
      if (!ich) c.matt(bewege(schiff, [0, 0, 0], [0, 0, 0], 0.88));
      if (s >= 8) for (const p of [-1, 1]) { const g = ich ? 0.86 : 1, w = p * 1.33, ort = [p * 0.6, ich ? -0.13 : -0.02, 0.24]; c.matt(bewege(schubrakete, ort, [0, 0, w], g)); c.dreht(d => d.dreht(e => e.licht(t(tuete(0.2, 0.56, 7), 0xff8a2a, [0, -0.28, 0], [PI, 0, 0]), t(tuete(0.12, 0.36, 6), 0xfff0a0, [0, -0.18, 0.1], [PI, 0, 0])), [0, 0, 0], (o, T) => { const k = klemm(0.55 - p * Math.cos((T - AN) * tempo + 0.5) * 0.7, 0.22, 1); o.scale.set(g * (0.85 + 0.1 * sin(T, 23, p)), g * k * (1 + 0.12 * sin(T, 31)), g); }), [ort[0] + p * 0.27 * g * 0.97, ort[1] - 0.27 * g * 0.24, ort[2]], o => { o.rotation.z = w; }); }
      // 10 Der kleine Zwilling sitzt selbst auf der Schaukel und jubelt
      if (ich) { const r = 0.75, m = 0.09 + r; c.matt(t(Kiste(1.92, 0.09, 0.46, 0.03), HOLZ, [0, 0.05, 0]), bewege(kleinling(r), [0, m, 0]), [-1, 1].map(q => [t(rohrform([[q * 0.22, 0.2, 0.55], [q * 0.25, 0.04, 0.74], [q * 0.25, -0.16, 0.7]], 0.065, 5, 6), 0xff8cc6), t(ball(0.13, 7, 5), TUERKIS, [q * 0.26, -0.22, 0.76], [0, 0, 0], [0.85, 0.7, 1.35])]));
        for (const p of [-1, 1]) c.dreht(d => d.matt(t(rohrform([[0, 0, 0], [p * 0.16, 0.12, 0.04], [p * 0.2, 0.44, 0.06]], 0.065, 5, 6), 0xff8cc6), bewege(handschuh(-p).flat(9), [p * 0.21, 0.61, 0.06], [0, 0, -p * 0.15], 0.46)), [p * r * 0.9, m + 0.08, 0.26], (o, T) => { o.rotation.z = p * 0.2 * sin(T, 6.5, p); }); }
    }, [0, 0, z], (o, T) => { const [x, y] = ort(T); o.position.set(x, y, z); o.rotation.z = neig(T); });
    // Zuschauer springen, wenn der Zwilling schaukelt
    if (ich) for (const g of [0, 1]) b.dreht(c => c.matt([-1.2, -0.74, -0.3, 0.16, 0.64, 1.12].filter((_, i) => i % 2 === g).map((x, i) => bewege(punkt(SECHS[g * 3 + i]), [x, 0, 1.2 - x * x * 0.26], [0, -x * 0.3, 0], 0.3))), [0, 0, 0], (o, T) => { o.position.y = Math.abs(sin(T, 4.6, g * 1.57)) * 0.14; });
  }
};
