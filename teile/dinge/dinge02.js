// Geschenke 2: Riesenhände, Sternenangel, Sonnenbrille. Maße und Regeln: siehe dinge.js
import { THREE, V, PI, t, neueSaat, Kugel, Rohr, Kegel, Reif, bewege, kuekenKlein } from '../bausteine.js';
import { misch } from '../huhn.js';
import { kasten } from '../grundlagen.js';
import { AN, klebe } from '../bausatz.js';
import { TAU, reihe, stange, strebe, linie, scheibe, funkel, riesel, herz, stern, zacke, angler, umlauf } from '../dingteile.js';

// ---------- Riesenhände ----------
// Eine Hand trägt den Planeten von unten. s: -1 links, 1 rechts. Finger laufen auf einer Kugel um den Planeten
const FINGER = [[-0.44, 0.04], [-0.15, 0.24], [0.14, 0.2], [0.42, -0.04]], punkt = (s, w, q, r = 3.55) => [s * Math.cos(w) * r * Math.cos(q), Math.sin(w) * r * Math.cos(q), Math.sin(q) * r + 0.35];
const fingerbahn = (s, i, r) => { const [q, lang] = FINGER[i]; return [0, 0.25, 0.5, 0.75, 1].map(k => punkt(s, -1.15 + k * (0.92 + lang), q * (0.92 + k * 0.14), r)); }, daumen = (s, r) => [punkt(s, -1.2, 0.42, r), punkt(s, -0.98, 0.74, r), punkt(s, -0.7, 0.9, r)];
// Stelle am Unterarm, u: 0 an der Hand, 1 am Ärmel. Der Arm kommt schräg von unten außen
const ellbogen = (s, u) => [s * (1.95 + u * 1.75), -3.62 - u * 1.25, 0.4];
const hand = (s, haut, kuppe, dick = 0.4, streu = 0.03) => [...[0, 1, 2, 3].flatMap(i => { const p = fingerbahn(s, i); return [t(linie(p, dick, haut, 6, 6), haut, [0, 0, 0], [0, 0, 0], [1, 1, 1], streu), t(Kugel(dick * 1.03, 1), kuppe, p[4])]; }), t(linie(daumen(s), dick, haut, 4, 6), haut, [0, 0, 0], [0, 0, 0], [1, 1, 1], streu), t(Kugel(dick * 1.03, 1), kuppe, daumen(s)[2]), t(Kugel(1, 1), haut, [s * 1.62, -3.36, 0.45], [0, 0, s * 0.75], [1.15, 0.62, 1.5], streu), t(Rohr(0.58, 0.72, 1.7, 8), haut, ellbogen(s, 0.42), [0, 0, s * 0.95])];
// Reif um den Arm: ein breites Band mit abgeschrägten Kanten
const arm = (s, u, r, dick, f) => [[r - dick * 0.4, r + dick, dick * 0.65], [r + dick, r - dick * 0.4, -dick * 0.65]].map(([o, w, hoch]) => { const p = ellbogen(s, u); return t(new THREE.CylinderGeometry(o, w, dick * 1.35, 10, 1, true), f, [p[0] - s * hoch * 0.81, p[1] + hoch * 0.58, p[2]], [0, 0, s * 0.95]); });
// Handschuh, der winkt: flache Hand, Finger nach oben, Handfläche zur Kamera
const winkhand = (f, k) => [t(Kugel(0.5, 1), f, [0, 0, 0], [0, 0, 0], [1, 1.05, 0.5]), ...[-0.36, -0.12, 0.12, 0.36].flatMap((x, i) => { const h = [0.5, 0.64, 0.6, 0.44][i], w = -x * 0.75; return [t(Rohr(0.115, 0.125, h, 6), f, [x - Math.sin(w) * h * 0.4, 0.42 + h * 0.45, 0], [0, 0, w]), t(Kugel(0.13, 0), k, [x - Math.sin(w) * h * 0.9, 0.42 + h * 0.95, 0])]; }), t(Rohr(0.12, 0.13, 0.48, 6), f, [0.55, 0.14, 0.02], [0, 0, -0.95]), t(Kugel(0.135, 0), k, [0.74, 0.29, 0.02])];
function Riesenhaende(d, s) {
  neueSaat(5); const seiten = s >= 2 ? [1, -1] : [1], blick = s >= 9 ? 'gold' : s === 8 ? 'kristall' : s === 7 ? 'neon' : s >= 3 ? 'handschuh' : 'haut';
  seiten.forEach((q, n) => d.um.dreht(b => {
    // 3: rote Handschuhe mit Fell, 7: dunkel mit Leuchtstreifen, 8: Kristall, 9: Gold
    if (blick === 'haut') b.matt(hand(q, 0xff9fc6, 0xffc3dc)); else if (blick === 'handschuh') b.matt(hand(q, 0xe8344e, 0xff6076)); else if (blick === 'gold') b.glanz(hand(q, 0xffc21f, 0xffdd6a)); else if (blick === 'kristall') { b.glanz(hand(q, 0x8fe6ff, 0xe8fcff, 0.38, 0.2)); b.glanz(reihe(5, (i, a) => zacke(0.17, 0.9, i % 2 ? 0xffffff : 0x9fd8ff, [ellbogen(q, 0.3)[0] + Math.cos(a) * 0.72, ellbogen(q, 0.3)[1] + Math.cos(a) * q * 0.5, 0.4 + Math.sin(a) * 0.72], [Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.9]))); }
    else { b.matt(hand(q, 0x2a1f6e, 0x3a2d8a)); b.licht([0, 1, 2, 3].map(i => linie(fingerbahn(q, i, 3.99), 0.06, i % 2 ? 0x35f0ff : 0xff4fd8, 6, 3)), [0, 1, 2, 3].map(i => t(Kugel(0.2, 0), i % 2 ? 0x35f0ff : 0xff4fd8, punkt(q, -0.23 + FINGER[i][1], FINGER[i][0] * 1.06, 3.93))), arm(q, 0.2, 0.68, 0.07, 0x7bff9a), arm(q, 0.5, 0.74, 0.07, 0xff4fd8)); }
    // Ärmel mit Goldrand, bei den Handschuhen ein Fellkragen
    b.matt(t(Rohr(0.86, 0.94, 0.9, 10), blick === 'gold' ? 0x7a3fe0 : 0x3f8cff, ellbogen(q, 1.0), [0, 0, q * 0.95]), arm(q, blick === 'handschuh' ? 0.66 : 0.76, blick === 'handschuh' ? 0.76 : 0.86, blick === 'handschuh' ? 0.27 : 0.13, blick === 'handschuh' ? 0xffffff : 0xffd23f));
    // 5: bunte Armreifen, 6: Ringe mit großen Steinen
    if (s >= 5 && s !== 7) b.glanz([[0.47, 0xffd23f], [0.3, 0x35d6ff], [0.13, 0x7bff9a]].map(([u, f], i) => arm(q, u, 0.72 - i * 0.03, 0.115, s >= 9 ? [0xff4fd8, 0x35d6ff, 0x7bff9a][i] : f)));
    if (s >= 6) for (const [i, f] of [[1, 0x35e0ff], [3, 0xff4fd8]]) { const p = V(...fingerbahn(q, i)[2]), aus = p.clone().sub(V(0, 0, 0.35)).normalize(), vor = V(...fingerbahn(q, i)[3]).sub(p).normalize(), g = new THREE.TorusGeometry(0.47, 0.12, 4, 8); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), vor)); b.glanz(t(g, s >= 9 ? 0xf4f6ff : 0xffc21f, p.toArray()), t(Kugel(0.27, 0), f, p.addScaledVector(aus, 0.56).toArray(), [0, 0, 0], [1, 1, 1], 0.25)); }
  }, [0, 0, 0], (o, T) => { const u = umlauf(T, 7, 0.74) * 7 / 1.2, klatsch = u < 1 ? Math.sin(u * PI * 2) ** 2 : 0; o.rotation.z = q * Math.sin(T * 1.3 + n) * 0.025; o.position.set(q * klatsch * 0.5, 0, 0); }));
  // 10: Hand drei und vier winken von beiden Seiten
  if (s >= 10) for (const q of [-1, 1]) d.um.dreht(b => { b.glanz(winkhand(0xffc21f, 0xffdd6a), t(Reif(0.36, 0.09, 8), 0xf4f6ff, [0, -0.5, 0], [PI / 2, 0, 0])); b.matt(t(Rohr(0.44, 0.5, 0.42, 9), 0x7a3fe0, [0, -0.78, 0])); }, [q * 3.55, 2.5, 1.2], (o, T) => { o.position.y = 2.5 + Math.sin(T * 1.7 + q) * 0.12; o.rotation.set(-0.1, q > 0 ? PI : 0, q * -0.2 + Math.sin(T * 6 + q) * 0.3); o.scale.setScalar(1.25); });
  // 4: Herz zwischen den Händen, mit kleinen Herzen, die aufsteigen
  if (s >= 4) {
    d.um.dreht(b => { b.licht(herz(s >= 9 ? 0xffd23f : 0xff3f7f)); b.glas(herz(0xff9fc6, [0, 0, -0.1], [0, 0, 0], 1.4)); }, [0, -3.35, 2.4], (o, T) => { const p = 1 + 0.13 * Math.max(0, Math.sin(T * 5)) ** 3; o.position.y = -3.35 + Math.sin(T * 1.4) * 0.08; o.rotation.y = Math.sin(T * 0.8) * 0.35; o.scale.setScalar(0.66 * p); });
    d.um.dreht(b => b.licht([[-0.75, 0.1, 0.22], [0.7, 0.45, 0.18], [-0.35, 0.9, 0.16], [0.45, 1.25, 0.2]].map(([x, y, g]) => herz(0xff8ab8, [x, y, 0], [0, 0, x * -0.3], g))), [0, 0, 3.4], (o, T) => { riesel(T, 0, 1, 4, -3.4, -1.0, o); });
  }
  if (s >= 9) d.um.dreht(b => b.licht(reihe(9, (i, a) => funkel(0.28 - (i % 3) * 0.06, 0xfffbe0, [Math.sin(a) * 4.0, -1.2 - Math.abs(Math.cos(a)) * 2.2, 1.9 + (i % 2) * 0.4], a))), [0, 0, 0], (o, T) => { o.scale.setScalar(1 + 0.03 * Math.sin(T * 5)); o.visible = Math.sin(T * 4) > -0.7; });
}

// ---------- Sternenangel ----------
// Eine kleine Angelinsel schwebt neben dem Planeten. Alles hängt an INSEL
const SPITZE = [-0.12, 1.95, 1.15];
const rute = (f, dick = 0.05) => [linie([[-0.16, 0.92, 0.4], [-0.32, 1.62, 0.72], [-0.12, 1.95, 1.15]], dick, f, 6, 4)];
function Sternenangel(d, s) {
  neueSaat(12); const INSEL = d.platz, gold = s >= 9, steg = s >= 2, sitz = steg ? [-0.5, 0.42, 0.7] : [0, 0.42, 0.25];
  d.um.dreht(b => {
    // Fels mit Gras, 2: Steg, 5: Hütte, 6: Lichterkette
    b.matt(t(Kugel(0.78, 1), m => m.y > 0.2 ? 0x6fcf5a : 0x8d86b0, [0.1, 0, 0], [0.3, 0.4, 0], [1.15, 0.62, 0.95], 0.08), t(Kegel(0.5, 0.8, 6), 0x7a7499, [0.12, -0.55, 0], [PI, 0, 0], [1, 1, 1], 0.08));
    if (steg) { const l = [reihe(6, i => t(kasten(0.92, 0.09, 0.19), i % 2 ? 0xc08a50 : 0xa9743f, [-0.5, 0.38, 0.02 + i * 0.21])), [[-0.88, 0.95], [-0.12, 0.95], [-0.88, 0.2]].map(([x, w]) => stange(0.06, 0.95, 0x7a5230, [x, 0.08, w], [0, 0, 0], 5))]; b.matt(l); if (gold) b.glanz([-0.97, -0.03].map(x => t(kasten(0.07, 0.13, 1.3), 0xffc21f, [x, 0.4, 0.55]))); }
    b.matt(bewege(angler(), sitz, [0, -0.35, 0], 0.62));
    if (s >= 3) b.matt(bewege(kuekenKlein(1.1), [0.72, 0.42, 0.45], [0, 0.75, 0], 0.36), linie([[0.86, 0.8, 0.6], [1.15, 1.3, 0.85], [1.45, 1.45, 1.05]], 0.035, 0xe8344e, 5, 3), stange(0.012, 1.5, 0xffffff, [1.45, 0.7, 1.05]), t(Kugel(0.11, 0), 0xff4040, [1.45, -0.02, 1.05]));
    if (s >= 4 && s < 8) b.matt(t(Rohr(0.19, 0.15, 0.3, 8), 0x3f8cff, [-0.05, 0.56, 0.95]), stern(0xffe14d, [-0.02, 0.76, 0.95], [0, 0, 0.3], 0.13, 0.2), stern(0xffc928, [-0.14, 0.72, 0.98], [0, 0.4, -0.3], 0.11, 0.2));
    if (s >= 5) { b.matt(t(kasten(0.72, 0.62, 0.6), 0xd98f52, [0.42, 0.72, -0.28]), [0, 1, 2].map(i => t(kasten(0.74, 0.03, 0.62), 0xa9643a, [0.42, 0.56 + i * 0.17, -0.28])), t(kasten(0.2, 0.36, 0.05), 0x5e3620, [0.3, 0.6, 0.03]), stange(0.07, 0.42, 0x8a5a3a, [0.66, 1.36, -0.4], [0, 0, 0], 5)); (gold ? b.glanz(t(Kegel(0.66, 0.5, 4), 0xffc21f, [0.42, 1.27, -0.28], [0, PI / 4, 0], [1, 1, 0.9])) : b.matt(t(Kegel(0.66, 0.5, 4), 0xe8344e, [0.42, 1.27, -0.28], [0, PI / 4, 0], [1, 1, 0.9]))); b.licht(t(kasten(0.17, 0.17, 0.05), 0xffe690, [0.6, 0.78, 0.03])); }
    if (s >= 6) { b.matt(stange(0.035, 1.35, 0x7a5230, [-0.98, 0.95, 1.1], [0, 0, 0], 4), stange(0.035, 1.5, 0x7a5230, [0.95, 0.95, 0.4], [0, 0, 0], 4)); b.licht(reihe(7, i => { const u = i / 6; return t(new THREE.SphereGeometry(0.12, 6, 4), [0xffd23f, 0xff7a3c, 0xffe690][i % 3], [misch(-0.98, 0.95, u), 1.62 - Math.sin(u * PI) * 0.35 + u * 0.05, misch(1.1, 0.4, u)]); })); b.matt(linie([[-0.98, 1.68, 1.1], [0, 1.36, 0.75], [0.95, 1.74, 0.4]], 0.014, 0x3a2a5e, 6, 3)); }
  }, INSEL, (o, T) => { o.position.y = INSEL[1] + Math.sin(T * 0.9) * 0.1; o.rotation.z = Math.sin(T * 0.7) * 0.03; });
  // Rute, Schnur und der Fang: schwingt, ab und zu ruckt es kräftig
  d.um.dreht(b => { const o = V(...sitz).sub(V(0, 0.42, 0.25)); (gold ? b.glanz : b.matt).call(b, bewege([...rute(gold ? 0xffc21f : 0x9a6238, gold ? 0.09 : 0.05), ...(gold ? [t(Rohr(0.15, 0.15, 0.12, 8), 0xfff0a8, [-0.3, 1.1, 0.42], [PI / 2, 0, 0])] : [])], o.toArray())); }, INSEL, (o, T) => { const ruck = Math.max(0, Math.sin(T * 0.8)) ** 10; o.position.y = INSEL[1] + Math.sin(T * 0.9) * 0.1; o.rotation.z = Math.sin(T * 0.7) * 0.03 + ruck * 0.06 * Math.sin(T * 24); });
  const oben = [INSEL[0] + SPITZE[0] + sitz[0], INSEL[1] + SPITZE[1] + sitz[1] - 0.42, INSEL[2] + SPITZE[2] + sitz[2] - 0.25];
  const lang = s >= 10 ? 1.9 : s >= 4 ? 1.7 : 2.0;
  d.um.dreht(b => {
    b.licht(stange(0.018, lang, 0xffffff, [0, -lang / 2, 0]));
    if (s < 4) b.licht(stern(0xffe14d, [0, -lang - 0.24, 0], [0, 0, 0.2], 0.3, 0.4));
    else if (s < 8) { b.licht(stern(0xfff3a0, [0, -lang - 0.3, 0], [0, 0, 0.3], 0.42, 0.5), [[-0.18, 0xffe14d, 1.3], [0, 0xff9b3c, 1.7], [0.18, 0xff5fb0, 1.3]].map(([x, f, l]) => t(new THREE.ConeGeometry(0.13, l, 3, 1, true), f, [x - 0.12 - l * 0.12, -lang - 0.4 - l / 2, -0.12], [0, 0, PI - 0.22]))); }
    else if (s < 10) { b.licht(t(Kugel(0.46, 1), 0xbff4ff, [0, -lang - 0.42, 0], [0, 0, 0], [1, 1, 1], 0.1), [[-0.24, 0x7fdcff, 1.6], [0, 0xffffff, 2.1], [0.24, 0x5aa8ff, 1.5]].map(([x, f, l]) => t(new THREE.ConeGeometry(0.22, l, 4, 1, true), f, [x - 0.05 - l * 0.13, -lang - 0.5 - l / 2, -0.1], [0, 0, PI - 0.24]))); b.glas(t(Kugel(0.68, 1), 0x9fe4ff, [0, -lang - 0.42, 0])); }
    // 10: Der Mond hängt am Haken, mit Kratern und verdutztem Gesicht
    else { const M = [0, -lang - 0.98, 0]; b.matt(t(Kugel(0.95, 2), m => [[-0.45, 0.5, 0.75], [0.62, -0.35, 0.7], [-0.2, -0.75, 0.6], [0.75, 0.45, 0.45], [-0.9, -0.15, 0.4]].some(([x, y, w], i) => V(x, y, w).normalize().angleTo(V(m.x - M[0], m.y - M[1], m.z).normalize()) < [0.3, 0.26, 0.22, 0.2, 0.22][i]) ? 0xe0bf4e : 0xffe48a, M)); b.matt([-1, 1].map(x => t(Kugel(0.15, 1), 0x3a2a5e, [M[0] + x * 0.27, M[1] + 0.12, 0.93], [0, 0, 0], [0.8, 1.25, 0.5])), t(Reif(0.13, 0.045, 8), 0x3a2a5e, [M[0], M[1] - 0.26, 0.95])); b.glanz(t(Reif(0.17, 0.05, 8), 0xdfe6ff, [0, -lang - 0.02, 0])); b.glas(t(Kugel(1.2, 1), 0xfff3b0, M)); }
  }, oben, (o, T) => { const ruck = Math.max(0, Math.sin(T * 0.8)) ** 10; o.position.set(oben[0], oben[1] + Math.sin(T * 0.9) * 0.1, oben[2]); o.rotation.z = Math.sin(T * 1.1) * (s >= 8 && s < 10 ? 0.16 : 0.08) + ruck * 0.05 * Math.sin(T * 24); o.rotation.x = Math.cos(T * 0.9) * 0.05; });
  // 7: Angelboot mit Segel
  if (s >= 7) d.um.dreht(b => { b.matt(t(new THREE.CylinderGeometry(0.62, 0.36, 0.42, 6, 1, false), 0xe8344e, [0, 0, 0], [0, PI / 6, 0], [1.35, 1, 0.75]), t(new THREE.CylinderGeometry(0.66, 0.62, 0.09, 6, 1, true), 0xffffff, [0, 0.24, 0], [0, PI / 6, 0], [1.35, 1, 0.75]), stange(0.04, 1.5, 0x8a5a3a, [0.12, 0.85, 0], [0, 0, 0], 4), t(new THREE.BufferGeometry().setFromPoints([V(0.18, 1.6, 0), V(0.18, 0.42, 0), V(0.98, 0.5, 0.12)]), 0xfff6df), t(new THREE.BufferGeometry().setFromPoints([V(0.05, 1.45, 0), V(0.05, 0.42, 0), V(-0.45, 0.45, 0.1)]), 0xffc928), bewege(kuekenKlein(0.9), [-0.38, 0.12, 0.12], [0, 0.3, 0], 0.34)); b.glas(scheibe(1.25, 0x5fc8ff, [0, -0.12, 0], [-PI / 2, 0, 0], 12, [1, 0.62, 1])); }, [-1.7, -3.0, 2.9], (o, T) => { o.position.set(-1.7 + Math.sin(T * 0.4) * 0.3, -3.0 + Math.sin(T * 1.5) * 0.08, 2.9); o.rotation.set(0.12, 0.2, Math.sin(T * 1.5 + 1) * 0.08); });
  if (gold) d.um.dreht(b => b.licht(reihe(6, (i, a) => funkel(0.2 + (i % 2) * 0.1, 0xfffbe0, [INSEL[0] - 0.9 + Math.cos(a) * 0.9, INSEL[1] + 1.85 + Math.sin(a) * 0.7, INSEL[2] + 1.3], a))), [0, 0, 0], (o, T) => { o.visible = Math.sin(T * 3.4) > -0.5; });
}

// ---------- Sonnenbrille ----------
// Glasformen als Punktlisten um 0,0 (rechtes Glas, außen ist +x)
const rund = (r, n = 14) => reihe(n, (_, a) => [Math.cos(a) * r, Math.sin(a) * r]), PILOT = [[-0.72, 0.5], [0.0, 0.58], [0.78, 0.6], [0.98, 0.42], [0.94, 0.0], [0.72, -0.46], [0.3, -0.72], [-0.2, -0.7], [-0.62, -0.42], [-0.82, 0.05], [-0.84, 0.34]], HERZ = [[0, -0.82], [0.56, -0.3], [0.94, 0.16], [0.92, 0.56], [0.6, 0.82], [0.22, 0.74], [0, 0.48], [-0.22, 0.74], [-0.6, 0.82], [-0.92, 0.56], [-0.94, 0.16], [-0.56, -0.3]], SCHLIFF = [[-0.5, 0.68], [0.5, 0.68], [0.96, 0.28], [0.96, -0.2], [0.46, -0.72], [-0.46, -0.72], [-0.9, -0.2], [-0.9, 0.28]];
const flaeche = (p, g = 1) => { const f = new THREE.Shape(); p.forEach(([x, y], i) => f[i ? 'lineTo' : 'moveTo'](x * g, y * g)); return f; }, OBEN = 0.98, SEIT = 1.07;
// Rahmen und Glas, auf die Kugel geklebt. R: wie weit vorne die Brille sitzt
const rahmen = (p, s, f, { dick = 0.17, tief = 0.2, R = 3.32, gross = 1 } = {}) => { const a = flaeche(p.map(([x, y]) => { const l = Math.hypot(x, y); return [x * (1 + dick / l) * s, y * (1 + dick / l)]; }), gross); a.holes.push(flaeche(p.map(([x, y]) => [x * s, y]), gross)); const g = new THREE.ExtrudeGeometry(a, { depth: tief, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.03, bevelSegments: 1 }); g.translate(s * SEIT * gross, OBEN, 0); return t(klebe(g, R), f); };
// Alle Dreiecke schauen nach vorn, auch beim gespiegelten linken Glas. Sonst liegt eins der beiden Gläser in seinem eigenen Schatten und ist dunkler
const glas2 = (p, s, farbe, { R = 3.36, gross = 1, dreiecke = 2 } = {}) => { let l = p.map(([x, y]) => [x * s * gross, y * gross]); const m = [0, 0], tris = []; l.forEach((a, i) => { const b = l[(i + 1) % l.length]; let stuecke = [[m, a, b]]; for (let k = 0; k < dreiecke; k++) stuecke = stuecke.flatMap(([u, v, w]) => { const vw = [(v[0] + w[0]) / 2, (v[1] + w[1]) / 2], uv = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2], uw = [(u[0] + w[0]) / 2, (u[1] + w[1]) / 2]; return k ? [[u, uv, uw], [uv, v, vw], [uv, vw, uw], [uw, vw, w]] : [[u, v, vw], [u, vw, w]]; }); tris.push(...stuecke.map(([u, v, w]) => (v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0]) < 0 ? [u, w, v] : [u, v, w])); }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(tris.flat().flatMap(([x, y]) => [x, y, 0])), 3)); const c = t(g, q => farbe(q.x * s / gross, q.y / gross)); c.translate(s * SEIT * gross, OBEN, 0.1); return klebe(c, R); };
const steg = (f, R = 3.42, gross = 1, d = 0.1) => t(klebe(new THREE.TorusGeometry(0.27, d, 5, 8, PI).translate(0, OBEN + 0.06 * gross, 0.08), R), f), buegel = (f, gross = 1, d = 0.09) => [-1, 1].map(s => linie(reihe(5, i => { const a = (0.62 * gross + i * 0.24) * s, b = 0.4 - i * 0.02; return [Math.sin(a) * Math.cos(b) * 3.4, Math.sin(b) * 3.4, Math.cos(a) * Math.cos(b) * 3.4]; }), d, f, 6, 4));
const verlauf = (...f) => (x, y) => f[y - x * 0.35 > 0.25 ? 0 : y - x * 0.35 > -0.25 ? 1 : 2], DISCO = [0xffe14d, 0xff5fb8, 0x35e8ff, 0x7bff9a, 0xffffff, 0xb06bff], REGENBOGEN = [0xff4f5f, 0xff9b2f, 0xffe14d, 0x5fe06a, 0x45b8ff, 0xa66bff];
function Sonnenbrille(d, s) {
  neueSaat(3); const p = s === 1 ? rund(0.52) : s >= 8 ? SCHLIFF : s >= 6 ? HERZ : PILOT, gold = s >= 7, G = { gross: s === 1 ? 1 : s >= 8 ? 1.12 : 1.08 };
  d.am.dreht(b => {
    const f = s === 1 ? verlauf(0x5a4a9e, 0x3a2d78, 0x2a1f5e) : s === 2 ? verlauf(0xff5fb8, 0x8a5cff, 0x3f6fff) : s === 3 ? (x, y) => y > 0.12 ? (x + y * 0.6 > 0.5 ? 0xffffff : 0x9fdcff) : y > -0.06 ? 0xffffff : 0x3f78d8 : s === 4 ? verlauf(0x4a2fa0, 0x32207e, 0x241560) : s === 5 ? (x, y) => DISCO[Math.abs(Math.floor((x + 3) * 4.2) * 5 + Math.floor((y + 3) * 4.2) * 7) % 6] : s < 8 ? verlauf(0xff9bb8, 0xff4f8b, 0xd01f5a)
      : s === 8 ? (x, y) => { const w = Math.floor((Math.atan2(y, x) / TAU + 1) * 8) % 8, r = Math.hypot(x, y); return r < 0.34 ? 0xffffff : [0xd4f8ff, 0x8fe6ff, 0xffffff, 0xaef0ff, 0xe8d8ff, 0x9fe0ff, 0xffffff, 0x7fd4ff][w]; } : s === 9 ? verlauf(0xff8a8a, 0xff3030, 0xa01020) : (x, y) => REGENBOGEN[Math.min(5, Math.max(0, Math.floor((0.72 - y) * 4.2)))];
    const rand = s === 4 ? 0xff4fd8 : s === 5 ? 0x35e8ff : s === 6 ? 0xffffff : gold ? 0xffc21f : 0x2b1d5e, r = { ...G, dick: s === 1 ? 0.13 : gold ? 0.24 : 0.19, tief: gold ? 0.3 : 0.2 }, stoff = (s === 4 || s === 5 ? b.licht : gold ? b.glanz : b.matt).bind(b);          // Matt, denn glänzend wurde immer nur das linke Glas hell, und die Brille sah aus, als hätte sie zwei verschiedene Gläser
    stoff([-1, 1].map(q => rahmen(p, q, rand, r)), steg(rand, 3.42, G.gross, s === 1 ? 0.07 : 0.11), buegel(rand, s === 1 ? 0.8 : G.gross)); (s === 5 || s >= 9 ? b.licht : b.matt).call(b, [-1, 1].map(q => glas2(p, q, f, G)));
    if (s === 4) b.licht([-1, 1].map(q => rahmen(p.map(([x, y]) => [x * 1.33, y * 1.36]), q, 0x35f0ff, { ...G, dick: 0.08, tief: 0.08, R: 3.24 })));
    // 7: Goldkette an beiden Seiten
    if (gold) b.glanz([-1, 1].map(q => reihe(8, i => { const u = i / 7, a = q * (0.98 + Math.sin(u * PI) * 0.12), y = 0.75 - u * 2.1; return t(Kugel(0.12, 0), i % 2 ? 0xffe07a : 0xffc21f, [Math.sin(a) * 3.55, y, Math.cos(a) * 3.55]); })));
    if (s >= 8) b.licht([[-1.75, 1.75, 0.34], [0.55, 1.6, 0.22], [1.95, 1.35, 0.3], [-0.55, 0.35, 0.2]].map(([x, y, g], i) => funkel(g, 0xffffff, V(x, y, Math.sqrt(12.6 - x * x - y * y) + 0.15).toArray(), i)));
  }, [0, 0, 0], (o, T) => { const u = Math.max(0, Math.sin((T - AN) * 0.9 + 2.2)) ** 6; o.rotation.x = u * 0.13; o.rotation.z = Math.sin(T * 1.6) * 0.015; });
  // Lichtreflex wandert über beide Gläser
  if (s < 9) d.am.dreht(b => b.licht([-1, 1].map(q => [0, 0.2].map((x, i) => t(klebe(new THREE.PlaneGeometry(i ? 0.05 : 0.12, 0.78).rotateZ(-0.45).translate(q * SEIT + x, OBEN, 0.2), 3.4), 0xffffff)))), [0, 0, 0], (o, T) => { const u = (T * 0.45) % 1; o.rotation.y = misch(-0.16, 0.16, u); o.visible = u < 0.55; });
  // 5: bunte Lichtpunkte tanzen ums Gesicht
  if (s === 5) d.um.dreht(b => b.licht(reihe(14, (i, a) => scheibe(0.17, DISCO[i % 6], [Math.cos(a) * (3.7 + (i % 2) * 0.5), Math.sin(a) * (3.4 + (i % 2) * 0.5), 1.6], [0, 0, 0], 6))), [0, 0, 0], (o, T) => { o.rotation.z = T * 0.5; });
  // 9: Laser aus beiden Gläsern, 10: Regenbogenstrahlen
  if (s >= 9) for (const q of [-1, 1]) d.am.dreht(b => {
    const a = [q * 1.05, 0.95, 3.2], z1 = [q * 5.6, -3.1, 4.9]; if (s === 9) { b.licht(strebe(a, z1, 0.075, 0xffffff, 5), strebe(a, z1, 0.13, 0xff3040, 6)); b.glas(strebe(a, z1, 0.3, 0xff2030, 6)); }
    else { const A = V(...a), l = []; for (let i = 0; i < 6; i++) { const u = i / 6, v = (i + 0.86) / 6, e = w => V(q * misch(5.9, 3.0, w), misch(-0.6, -4.6, w), 4.7), g = new THREE.BufferGeometry().setFromPoints([A, e(u), e(v)]); l.push(t(g, REGENBOGEN[i])); } b.licht(l); }
  }, [0, 0, 0], (o, T) => { o.rotation.y = Math.sin(T * 1.2 + q) * 0.06 * q; o.rotation.x = Math.sin(T * 0.9) * 0.05; });
}

export const DINGE = { 'Riesenhände': Riesenhaende, Sternenangel, Sonnenbrille };
