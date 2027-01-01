// Zeitalter 14 (Wolkenreich): Gewitterplanet und Ballonwelt. Regeln und Maße wie in welten/welten01.js, funde/funde01.js und funde/denkmal01.js
import { THREE, V, t, Kugel, Rohr, Kegel, Kiste, bewege, PI } from '../bausteine.js';
import { kasten } from '../grundlagen.js';
import { richtung } from '../bausatz.js';
import { weich } from '../huhn.js';
import { KUEKEN, NACHT, SCHNABEL, kopf, mal, scheibe, stab, zylinder } from '../figuren.js';
import { rohrform, tuete } from '../bauten/hilfe.js';
import { GOLD, ROT, brocken, feld, laecheln, los, steigt, umlauf } from '../zutaten.js';
import { grund, welle } from '../welten/welten01.js';
import { blitz } from '../welten/welten02.js';
import { drehe, funkelt, kueken, passt, ring, stand, steht, stelle } from '../welten/helfer.js';

const HOLZ = 0x9a5f38, GELB = 0xffd23f, STAHL = 0xc9d2ee, KUPFER = 0xe08a4a;
// Augen aus Weiß und Pupille, schaut nach +z. schielt: Pupillen nach innen oder außen, hoch: nach oben oder unten
const kuller = (x, y, z, r, { schielt = 0, hoch = 0, f = NACHT } = {}) => [-1, 1].flatMap(q => [t(scheibe(r, 10), 0xffffff, [q * x, y, z], [-0.08, q * 0.3, 0], [1, 1.12, 1]), t(scheibe(r * 0.52, 8), f, [q * (x - schielt * r), y + hoch * r, z + 0.016], [-0.08, q * 0.3, 0], [1, 1.12, 1])]);
// Blitz mit Körper, 1,8 hoch, vorn hell und an den Seiten dunkler
const ZACK = [[0.12, 0.9], [-0.42, -0.02], [-0.06, -0.02], [-0.22, -0.9], [0.46, 0.2], [0.1, 0.2], [0.38, 0.9]];
const zacke = (tief = 0.16, rund = 0.035) => { const f = new THREE.Shape(); ZACK.forEach(([x, y], i) => f[i ? 'lineTo' : 'moveTo'](x, y)); return new THREE.ExtrudeGeometry(f, { depth: tief, bevelEnabled: true, bevelThickness: rund, bevelSize: rund, bevelSegments: 1 }).translate(0, 0, -tief / 2); };
const blitzkoerper = (g = 1, tief = 0.2, f = 0xffee5a, d = 0xf5a81f) => t(zacke(tief, 0.04), m => m.z > (tief / 2 + 0.03) * g ? f : d, [0, 0, 0], [0, 0, 0], [g, g, g]);
// ---------- Gewitterplanet ----------
// Wolke aus Kugeln [x, y, z, r]: oben hell, unten dunkel
const bausch = (l, oben, mitte, unten, fein = 1) => l.map(([x, y, z, r]) => t(Kugel(r, fein), m => m.y > y + r * 0.42 ? oben : m.y < y - r * 0.32 ? unten : mitte, [x, y, z], [0, los(x * 7 + r) * 3, 0], [1, 0.92, 1], 0.02));
const pauke = () => [drehe([[0.08, 0.02], [0.4, 0.1], [0.62, 0.34], [0.68, 0.62]], 14, m => Math.floor((Math.atan2(m.z, m.x) + 7) * 2.23) % 2 ? KUPFER : 0xf2a468), ring(0.68, 0.055, GOLD, [0, 0.62, 0], [PI / 2, 0, 0], 16, 4)];
// Große Wolke haut auf die Pauke. Beim Schlag springen Blitze zur Seite
const paukenwolke = (c, hoch = 0, weit = 1) => {
  const takt = (T, q) => Math.max(0, Math.sin(T * 5 + (q > 0 ? 0 : PI))) ** 0.8; c.glanz(pauke()); c.matt(t(scheibe(0.66, 16), 0xfff0d0, [0, 0.64, 0], [-PI / 2, 0, 0]), mal(3, i => stab([Math.sin(i * 2.094) * 0.5, 0.3, Math.cos(i * 2.094) * 0.5], [Math.sin(i * 2.094) * 0.62, -0.2, Math.cos(i * 2.094) * 0.62], 0.05, 0x6a4030, 5)));
  c.dreht(d => {
    d.matt(bausch([[0, 1.62, -0.25, 0.6], [0.62, 1.48, -0.3, 0.46], [-0.62, 1.48, -0.3, 0.46], [0.34, 2.0, -0.35, 0.46], [-0.3, 2.06, -0.35, 0.5], [1.02, 1.34, -0.3, 0.3], [-1.02, 1.34, -0.3, 0.3]], 0x9a92f0, 0x6a60cc, 0x463c9c), kuller(0.21, 1.78, 0.3, 0.14, { hoch: -0.25 }), [-1, 1].map(q => t(kasten(0.24, 0.06, 0.05), 0x2b2360, [q * 0.23, 2.0, 0.27], [0, q * 0.3, -q * 0.28])), [-1, 1].map(q => t(scheibe(0.09, 8), 0xff8fc0, [q * 0.4, 1.56, 0.24], [0.05, q * 0.7, 0])));
    d.dreht(e => e.matt(t(new THREE.CircleGeometry(0.19, 12, PI, PI), NACHT), t(scheibe(0.09, 8), 0xff6f86, [0, -0.1, 0.006], [0, 0, 0], [1.1, 0.7, 1])), [0, 1.62, 0.36], (o, T) => { o.scale.y = 0.6 + 0.6 * Math.max(takt(T, 1), takt(T, -1)); });
  }, [0, hoch, 0], (o, T) => { o.position.y = hoch + Math.abs(Math.sin(T * 5)) * 0.09; o.rotation.z = Math.sin(T * 5) * 0.05; });
  for (const q of [-1, 1]) c.dreht(d => d.matt(t(Kugel(0.17, 1), 0x9a92f0), stab([0, 0, 0], [-q * 0.62, -0.34, 0.12], 0.04, 0xffd9a0, 5), t(Kugel(0.13, 1), GELB, [-q * 0.66, -0.36, 0.13])), [q * 0.98, 1.1 + hoch, 0.2], (o, T) => { o.rotation.z = -q * takt(T, q) * 0.75; o.position.y = 1.1 + hoch + takt(T, q) * 0.2; });
  for (const q of [-1, 1]) c.dreht(d => d.licht(blitz(0xffe83a, 0.5)), [q * 1.0, 0.45, 0.25], (o, T) => { const u = Math.min(0.2, umlauf(T, 5 / 6.2832, 0.02)); o.visible = u < 0.2; o.position.x = q * (0.9 + u * 1.4) * weit; o.rotation.z = q * 1.0; o.scale.setScalar((0.8 + u * 2) * weit); });
};
// Küken im Regenmantel mit Gummistiefeln, 1,3 hoch
const regenkueken = f => [drehe([[0.42, 0.12], [0.4, 0.32], [0.24, 0.78], [0, 0.84]], 9, m => m.y < 0.2 ? 0xffffff : f), t(Kugel(0.37, 1), f, [0, 0.98, -0.06]), t(Kugel(0.3, 1), KUEKEN, [0, 0.97, 0.1]), t(Kegel(0.09, 0.2, 4), SCHNABEL, [0, 0.92, 0.44], [PI / 2, 0, 0]), ...[-1, 1].flatMap(q => [t(scheibe(0.05, 7), NACHT, [q * 0.13, 1.02, 0.385], [-0.1, q * 0.35, 0]), t(Kugel(0.14, 0), GELB, [q * 0.17, 0.07, 0.06], [0, 0, 0], [1, 0.9, 1.4]), t(Kegel(0.12, 0.42, 4), f, [q * 0.4, 0.52, 0.08], [-0.3, 0, q * 0.7])]), ...mal(2, i => t(Kugel(0.045, 0), GELB, [0, 0.38 + i * 0.2, 0.4 - i * 0.1]))];
const frosch = c => {
  const G = 0x4fd06a, D = 0x2fa850; c.matt(t(Kugel(0.36, 1), m => m.z > 0.2 && m.y < 0.34 ? 0xf4f0a0 : G, [0, 0.28, 0], [0, 0, 0], [1.05, 0.9, 0.9]), t(Kugel(0.33, 1), m => m.y < 0.56 && m.z > 0.1 ? 0xf4f0a0 : G, [0, 0.64, 0.06], [0, 0, 0], [1.25, 0.72, 1]), [-1, 1].flatMap(q => [t(Kugel(0.14, 1), G, [q * 0.2, 0.88, 0.08]), t(Kugel(0.17, 0), D, [q * 0.36, 0.12, 0.16], [0, 0, q * 0.3], [1.1, 0.8, 1.6]), t(kasten(0.2, 0.05, 0.28), G, [q * 0.42, 0.0, 0.4], [0, q * 0.4, 0])]), kuller(0.2, 0.89, 0.215, 0.095, { schielt: -0.2 }), t(new THREE.TorusGeometry(0.2, 0.022, 4, 10, PI), 0x1f6a3a, [0, 0.66, 0.375], [0.1, 0, PI], [1, 0.55, 1]));
};
// ---------- Ballonwelt ----------
const BUNT = [0xff4f6e, 0xffc93a, 0x3f9dff, 0xff8ad0, 0xff8a3a, 0xffffff, 0x9b6cf0];
const HAUT = [[0.1, -1.3], [0.04, -1.15], [0.36, -0.95], [0.72, -0.6], [0.95, -0.12], [0.98, 0.3], [0.8, 0.7], [0.45, 0.95], [0, 1.05]];
// Ballon um den Punkt ort, g: Halbmesser. Der Knoten sitzt 1,3 g tiefer
const ballon = (c, f, ort, g = 0.4, n = 10) => { c.glanz(bewege([drehe(HAUT, n, f)], ort, [0, los(ort[0] * 9 + g) * 3, 0], g)); c.licht(bewege([t(scheibe(0.17, 7), 0xffffff, [-0.4, 0.5, 0.83], [-0.5, -0.46, 0], [0.75, 1.5, 1])], ort, [0, 0, 0], g)); };
const traube = (c, von, l) => l.forEach(([x, y, z, g, f]) => { ballon(c, f, [x, y, z], g); c.matt(stab([x, y - g * 1.25, z], von, 0.016, 0xffffff, 3)); });
// Ein Berg, der samt Erde aus dem Boden gerissen ist und sich selbst darüber wundert. Mitte auf 0, Gipfel auf 1,5
const berg = c => {
  const form = ([r, y], a, j, k) => { const m = r * (1 + (los(j * 5 + k) - 0.45) * 0.24); return [Math.cos(a) * m, y + (los(j + k * 3) - 0.5) * 0.08, Math.sin(a) * m]; };
  c.matt(drehe([[0, -0.85], [0.3, -0.6], [0.74, -0.22], [1.0, 0], [0.8, 0.4], [0.56, 0.8], [0.32, 1.2], [0, 1.5]], 11, m => m.y < -0.08 ? (Math.floor(m.x * 6 + m.z * 4) % 2 ? 0x8a5a3c : 0xa06c48) : m.y > 0.98 + 0.18 * Math.sin(Math.atan2(m.z, m.x) * 4) ? 0xffffff : m.y < 0.1 ? 0x6fd06a : Math.floor((Math.atan2(m.z, m.x) + 7) * 1.75 + m.y * 2) % 2 ? 0x7f88c2 : 0x949dd6, form), kuller(0.2, 0.52, 0.72, 0.15, { hoch: -0.42 }), t(scheibe(0.09, 9), NACHT, [0, 0.24, 0.86], [-0.2, 0, 0], [1, 1.25, 1]), [-1, 1].map(q => t(kasten(0.2, 0.05, 0.05), 0x4a4f86, [q * 0.23, 0.78, 0.62], [0, 0, -q * 0.35])), mal(4, i => stab([Math.cos(i * 1.57 + 0.6) * 0.35, -0.55, Math.sin(i * 1.57 + 0.6) * 0.35], [Math.cos(i * 1.57 + 0.6) * 0.5, -0.95 - los(i) * 0.2, Math.sin(i * 1.57 + 0.6) * 0.5], 0.03, 0x6a4430, 4)));
};
// Auf jedem Stachel ein Korken, damit nichts platzt
const igel = c => {
  const F = 0x9a6844, stachel = d => { const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d), p = [d.x * 0.4, 0.4 + d.y * 0.32, -0.06 + d.z * 0.5]; return [t(Kegel(0.07, 0.3, 4), 0x5f3c28, [0, 0.12, 0]), t(Rohr(0.075, 0.06, 0.13, 6), 0xf0c68a, [0, 0.27, 0])].map(g => g.applyQuaternion(q).translate(...p)); };
  c.matt(t(Kugel(0.44, 1), F, [0, 0.4, -0.06], [0, 0, 0], [0.95, 0.8, 1.2]), t(Kugel(0.3, 1), 0xffdcae, [0, 0.38, 0.36], [0, 0, 0], [1, 0.95, 1]), t(Kegel(0.15, 0.3, 7), 0xffdcae, [0, 0.34, 0.68], [PI / 2, 0, 0]), t(Kugel(0.075, 1), NACHT, [0, 0.36, 0.84]), kuller(0.13, 0.52, 0.6, 0.085), [-1, 1].map(q => t(Kugel(0.1, 0), F, [q * 0.27, 0.62, 0.32])), mal(17, i => { const y = 0.98 - i / 17 * 0.95, a = i * 2.4 + 0.5, r = Math.sqrt(1 - y * y), d = V(Math.cos(a) * r, y, Math.sin(a) * r); return d.z > 0.45 ? [] : stachel(d); }));
  for (const q of [-1, 1]) c.dreht(d => d.matt(t(Kugel(0.1, 0), 0xffdcae, [q * 0.2, 0, 0.28], [0, 0, 0], [1, 0.7, 1.4]), t(Kugel(0.1, 0), 0xffdcae, [q * 0.2, 0, -0.3], [0, 0, 0], [1, 0.7, 1.4])), [0, 0.06, 0], (o, T) => { o.position.set(0, 0.06 + Math.max(0, Math.sin(T * 9 + (q > 0 ? PI : 0))) * 0.09, Math.sin(T * 9 + (q > 0 ? 0 : PI)) * 0.07); });
};
// Schaut nach +z, der Gurt trägt die Schnüre. Auch auf dem Horn steckt ein Korken
const nashorn = c => {
  const F = 0xa3abdc, H = 0xcfd5f6, D = 0x7f87bd; c.matt(t(Kugel(0.6, 2), m => m.y < -0.22 ? H : F, [0, 0, 0], [0, 0, 0], [0.88, 0.82, 1.22]), t(new THREE.TorusGeometry(0.53, 0.06, 4, 16), ROT, [0, 0, 0.02], [0, 0, 0], [1, 0.94, 1.6]), t(Rohr(0.08, 0.02, 0.4, 5), D, [0, 0.12, -0.82], [0.9, 0, 0]), t(Kugel(0.08, 0), 0x5a5f95, [0, -0.02, -0.98]));
  c.dreht(d => d.matt(t(Kugel(0.36, 1), F, [0, 0, 0.12], [0, 0, 0], [0.9, 0.9, 1.05]), t(Kugel(0.3, 1), H, [0, -0.1, 0.42], [0, 0, 0], [0.95, 0.75, 1]), t(Kegel(0.11, 0.4, 7), 0xfff3dc, [0, 0.26, 0.6], [0.35, 0, 0]), t(Rohr(0.1, 0.085, 0.17, 7), 0xf0c68a, [0, 0.45, 0.67], [0.35, 0, 0]), t(Kegel(0.07, 0.16, 6), 0xfff3dc, [0, 0.27, 0.36], [0.2, 0, 0]), kuller(0.2, 0.12, 0.43, 0.09, { hoch: -0.3 }), [-1, 1].flatMap(q => [t(Kegel(0.1, 0.24, 5), D, [q * 0.24, 0.36, -0.02], [0, 0, -q * 0.35]), t(scheibe(0.035, 6), 0x5a5f95, [q * 0.1, -0.06, 0.72], [0, q * 0.2, 0])]), t(new THREE.TorusGeometry(0.12, 0.02, 4, 8, PI), 0x5a5f95, [0, -0.17, 0.7], [0.2, 0, PI])), [0, 0.12, 0.72], (o, T) => { o.rotation.set(0.1 + Math.sin(T * 1.6) * 0.1, Math.sin(T * 0.9) * 0.3, 0); });
  for (const k of [0, 1]) c.dreht(d => d.matt([[k ? 1 : -1, 0.42], [k ? -1 : 1, -0.4]].flatMap(([x, z]) => [t(Rohr(0.15, 0.17, 0.42, 7), F, [x * 0.28, -0.2, z]), t(Rohr(0.175, 0.18, 0.1, 7), 0xf4f6ff, [x * 0.28, -0.4, z])])), [0, -0.3, 0], (o, T) => { o.rotation.x = Math.sin(T * 5 + k * PI) * 0.22; });
};
// Blume aus Ballons: Stiel aus Würsten, fünf runde Blätter
const wurst = (a, b, r, f, n = 8) => { const A = V(...a), d = V(...b).sub(A), g = new THREE.CapsuleGeometry(r, d.length(), 2, n); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())); return t(g, f, A.addScaledVector(d, 0.5).toArray()); };
const ballonblume = (c, f, i) => { c.glanz(wurst([0, -0.1, 0], [0.02, 0.32, 0], 0.09, 0x35c27a, 6), wurst([0.02, 0.46, 0], [0, 0.82, 0.04], 0.085, 0x35c27a, 6)); c.dreht(d => d.glanz(mal(5, k => t(Kugel(0.2, 1), f, [Math.cos(k * 1.257) * 0.29, Math.sin(k * 1.257) * 0.29, 0], [0, 0, k * 1.257], [1.25, 0.95, 0.75])), t(Kugel(0.18, 1), GELB, [0, 0, 0.1])), [0, 1.12, 0.08], (o, T) => { o.rotation.set(-0.15, 0, Math.sin(T * 1.6 + i) * 0.25); }); };

export const WELTEN = {
  // Über den lila Wolken blitzt es. Eine große Wolke haut auf die Pauke, ein Küken jagt kleine Blitze, und der Wetterfrosch sagt Blitze voraus
  'Gewitterplanet': w => {
    const b = w.fest, mitte = richtung([4, -15]); b.matt(grund((v, h) => h > 0.03 ? 0xd2c0ff : h > -0.012 ? 0xb39af8 : 0x9478ea, v => 0.075 * welle(v, 3.3, 2.9, 3.9) * weich(0.34, 0.62, v.angleTo(mitte)), 6, 0.04));
    b.matt([[-86, 8, 0.6], [-80, -13, 0.7], [-66, -33, 0.66], [-41, -46, 0.62], [-12, -53, 0.66], [17, -53, 0.6], [44, -44, 0.7], [66, -28, 0.62], [80, -6, 0.62], [90, 14, 0.66], [82, 36, 0.5], [-90, 30, 0.5], [-66, 12, 0.42], ...[[-21, 17, 1.05], [24, 12, 1.0], [1, 7, 0.95], [-27, -37, 1.0]].flatMap(([l, br, g]) => [[0, 0, 0.42], [8, -1.5, 0.32], [-8, -1.5, 0.33], [2.5, 5, 0.31]].map(([dl, db, r]) => [l + dl * g, br + db * g, r * g]))].flatMap(([l, br, r]) => { const p = richtung([l, br]).multiplyScalar(2.86); return bausch([[p.x, p.y, p.z, r]], 0xf0e8ff, 0xc3adff, 0x8f74e6); }));
    steht(w, c => paukenwolke(c), -52, 34, 0.98, 0.1, 0.5, 0.3, 0.45);
    // Große Blitze schlagen zwischen den Wolken ein, jeder nur kurz und jeder für sich
    [[-21, 19, 1.0], [24, 14, 0.95], [1, 9, 0.9], [-74, -6, 1.0]].forEach(([l, br, g], i) => steht(w, c => c.dreht(d => d.licht(blitz(0xffe83a, g)), [0, 0.85 * g, 0], (o, T) => { const u = umlauf(T, 0.27, i * 0.27 + 0.05); o.visible = u < 0.12; o.scale.setScalar(1 + u); }), l, br, 1, 0, 0.42, 0, 0.3));
    // Ein Küken mit Kescher jagt kleine Blitze im Kreis. Oder jagen sie das Küken?
    const lauf = p => { const a = p * 6.2832; return [4 + Math.cos(a) * 23, -16 + Math.sin(a) * 12, -Math.sin(a)]; }, setz = (o, p, gross, hoch) => { const [l, br, d] = lauf(p); stand(l, br, gross, hoch, 0.42, d * 1.1).decompose(o.position, o.quaternion, o.scale); };
    w.frei(c => { c.matt(regenkueken(0xff4f6e)); c.dreht(d => { d.matt(stab([0, 0, 0], [0.3, 0.72, 0.42], 0.03, HOLZ, 5), t(tuete(0.27, 0.44, 9), 0xf4fbff, [0.42, 0.85, 0.64], [2.1, 0, 0])); d.glanz(ring(0.27, 0.035, GELB, [0.42, 0.98, 0.8], [0.5, 0, 0], 12, 4)); }, [0.42, 0.5, 0.18], (o, T) => { o.rotation.x = Math.sin(T * 6) * 0.45; }); }, (o, T) => { setz(o, umlauf(T, 0.085), 0.78, 0.02 + Math.abs(Math.sin(T * 9)) * 0.1); o.rotateZ(Math.sin(T * 9) * 0.1); });
    [0.13, 0.22, 0.31, 0.72, 0.82].forEach((ab, i) => w.frei(c => { c.licht(blitzkoerper(0.4, 0.3)); c.matt(kuller(0.055, 0.12, 0.085, 0.05)); }, (o, T) => { const h = Math.abs(Math.sin(T * 5 + i * 1.3)); setz(o, umlauf(T, 0.085, ab), 1, 0.4 + h * 0.34); o.rotateZ(Math.sin(T * 5 + i * 1.3) * 0.25); }));
    // Links steht ein Küken mit Schirm unter seiner eigenen Regenwolke
    steht(w, c => {
      c.matt(kueken(), stab([0.24, 0.3, 0.2], [0.1, 1.38, 0.06], 0.026, HOLZ, 5), drehe([[0.66, 1.02], [0.56, 1.2], [0.32, 1.36], [0, 1.43]], 8, m => Math.floor((Math.atan2(m.z, m.x - 0.1) + 7) * 1.2733) % 2 ? 0x22c3b6 : 0xffffff, ([r, y], a) => [Math.cos(a) * r + 0.1, y, Math.sin(a) * r + 0.05]), drehe([[0.66, 1.02], [0.54, 1.18], [0, 1.4]].reverse(), 8, 0x178f88, ([r, y], a) => [Math.cos(a) * r + 0.1, y, Math.sin(a) * r + 0.05])); c.glanz(t(Rohr(0.62, 0.66, 0.05, 11), 0x5cc8ff, [0.05, 0.0, 0.1], [0, 0, 0], [1.15, 1, 0.95]));
      c.dreht(d => d.matt(bausch([[0, 0, 0, 0.3], [0.32, -0.04, 0, 0.23], [-0.32, -0.04, 0, 0.23], [0.1, 0.18, -0.02, 0.23]], 0xffffff, 0xd8d0ff, 0x8f84d8)), [0.1, 2.12, 0.05], (o, T) => { o.position.x = 0.1 + Math.sin(T * 1.7) * 0.1; });
      for (const g of [0, 1, 2]) c.dreht(d => d.matt(mal(4, i => t(Kegel(0.03, 0.17, 4), 0x7fe0ff, [-0.38 + i * 0.27 + g * 0.06, 0, 0.1 + (i % 2) * 0.12]))), [0.1, 1.9, 0], (o, T) => { const u = umlauf(T, 1.6, g / 3); o.position.y = 1.86 - u * 0.5; o.scale.setScalar(Math.min(1, u * 5, (1 - u) * 6) + 0.001); });
    }, -45, -13, 0.88, 0, 0.42, 0.25, 0.25);
    // Der Wetterfrosch auf seiner Leiter. Vorhersage: Blitz, Blitz, Blitz
    steht(w, c => {
      c.matt([-1, 1].map(q => stab([0.34 + q * 0.2, -0.15, 0.12], [0.34 + q * 0.15, 1.16, 0], 0.035, HOLZ, 5)), mal(5, i => stab([0.15, 0.08 + i * 0.24, 0.1 - i * 0.022], [0.53, 0.08 + i * 0.24, 0.1 - i * 0.022], 0.028, 0xc98a52, 5)), stab([-0.55, -0.15, 0], [-0.55, 0.7, 0], 0.045, HOLZ, 5), t(Kiste(1.12, 0.66, 0.07, 0.03), HOLZ, [-0.55, 1.0, 0]), t(kasten(1.0, 0.54, 0.02), 0x2f6fe8, [-0.55, 1.0, 0.04])); c.licht(mal(3, i => t(feld(ZACK.map(([x, y]) => [x * 0.24, y * 0.24])), 0xffe83a, [-0.88 + i * 0.32, 1.0, 0.06])));
      c.dreht(d => frosch(d), [0.34, 1.2, 0.02], (o, T) => { const h = Math.max(0, Math.sin(T * 2.2)) ** 3; o.position.y = 1.2 + h * 0.2; o.scale.set(1 - h * 0.05, 1 + h * 0.1, 1 - h * 0.05); }); c.dreht(d => d.matt(t(Kugel(0.1, 0), 0x4fd06a), stab([0, 0, 0], [-0.62, 0.0, 0.05], 0.022, 0xffffff, 4)), [0.02, 1.38, 0.3], (o, T) => { o.rotation.z = 0.5 + Math.sin(T * 2.4) * 0.3; });
    }, 52, 1, 0.98, 0, 0.42, -0.3, 0.7);
    // Gefangene Blitze leuchten im Glas
    [[43, -25, 0.95], [63, -17, 0.8], [31, -37, 0.8]].forEach(([l, br, g], i) => steht(w, c => { c.glas(t(Rohr(0.27, 0.25, 0.56, 10), 0xd8f6ff, [0, 0.28, 0])); c.matt(t(Rohr(0.24, 0.24, 0.12, 10), [ROT, 0x22c3b6, 0xffffff][i], [0, 0.61, 0]), t(Rohr(0.27, 0.27, 0.05, 10), 0xe9f4ff, [0, 0.0, 0])); c.dreht(d => d.licht(blitzkoerper(0.24, 0.3)), [0, 0.3, 0], (o, T) => { o.position.set(Math.sin(T * 7 + i) * 0.05, 0.3 + Math.abs(Math.sin(T * 5 + i)) * 0.06, 0); o.rotation.z = Math.sin(T * 6 + i * 2) * 0.3; }); }, l, br, g, 0, 0.42));
    w.luft = [0xd6c2ff, 0.95];
  },
  // Der Planet ist selbst ein Ballon. Ein Berg, ein Baum und ein Nashorn hängen in der Luft, ein Igel trägt Korken, damit nichts platzt
  'Ballonwelt': w => {
    const b = w.fest, PUNKTE = [[-20, 4, 0.2], [14, 14, 0.24], [-46, -28, 0.26], [6, -26, 0.22], [44, -16, 0.24], [66, 22, 0.22], [-76, 4, 0.24], [-12, -58, 0.26], [36, -54, 0.24], [-18, 40, 0.16], [88, -22, 0.22], [60, 62, 0.2], [-60, 56, 0.2], [180, 10, 0.3], [130, -20, 0.28], [-130, -10, 0.28]].map(([l, br, r]) => [richtung([l, br]), r]);
    b.glanz(grund(v => v.y < -0.72 ? 0x2cc0a8 : 0x3fd9bd, () => 0, 7, 0.02), PUNKTE.map(([p, r]) => t(new THREE.SphereGeometry(3.014, 18, 2, 0, 6.2832, 0, r).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), p)), 0xfff2a0)), drehe([[0.42, -3.66], [0.16, -3.34], [0.14, -3.12], [0.7, -2.86]], 12, 0x24b39c)); b.matt(t(rohrform([[0, -3.4, 0], [0.25, -3.75, 0.1], [-0.15, -4.15, 0.1], [0.2, -4.6, 0], [0.1, -4.9, 0]], 0.035, 14, 4), 0xffffff));
    // Der Berg hängt über dem Loch, aus dem er kommt
    b.matt(stelle([t(scheibe(0.78, 14), 0x4a3050, [0, 0.03, 0], [-PI / 2, 0, 0]), ring(0.8, 0.09, 0xa06c48, [0, 0.02, 0], [PI / 2, 0, 0], 14, 4)], -50, 26, 0.95, 0, 1));
    steht(w, c => c.dreht(d => { berg(d); traube(d, [0, 1.42, 0], [[-0.6, 2.2, 0.05, 0.36, BUNT[0]], [0.6, 2.16, 0.02, 0.35, BUNT[1]], [0.0, 2.48, -0.1, 0.4, BUNT[2]], [-0.3, 2.02, 0.42, 0.29, BUNT[4]], [0.32, 2.0, 0.4, 0.28, BUNT[3]]]); }, [0, 0.8, 0], (o, T) => { o.position.y = 0.8 + Math.sin(T * 1.3) * 0.12; o.rotation.z = Math.sin(T * 0.9) * 0.06; }), -53, 28, 0.88, 0, 0.42, 0.25, 0.8);
    // Das Nashorn paddelt durch die Luft
    w.frei(c => { nashorn(c); traube(c, [0, 0.5, 0.02], [[-0.42, 1.62, 0.1, 0.42, BUNT[1]], [0.42, 1.66, 0, 0.42, BUNT[0]], [0, 2.02, -0.25, 0.44, BUNT[6]]]); }, (o, T) => { o.position.set(1.95 + Math.sin(T * 0.45) * 0.25, -0.05 + Math.sin(T * 1.1) * 0.13, 3.0); o.rotation.set(0.05, -0.85 + Math.sin(T * 0.45) * 0.2, Math.sin(T * 1.1) * 0.05); o.scale.setScalar(0.72); });
    // Ein Baum samt Wurzeln, ein Küken schaukelt
    steht(w, c => c.dreht(d => { d.matt(t(Kugel(0.42, 1), m => m.y > 0.12 ? 0x6fd06a : 0x8a5a3c, [0, 0, 0], [0, 0, 0], [1.1, 0.7, 1.1]), mal(4, i => stab([Math.cos(i * 1.57) * 0.18, -0.15, Math.sin(i * 1.57) * 0.18], [Math.cos(i * 1.57) * 0.3, -0.62 - los(i) * 0.15, Math.sin(i * 1.57) * 0.3], 0.03, 0x6a4430, 4)), t(Rohr(0.09, 0.13, 0.6, 6), HOLZ, [0, 0.5, 0]), t(Kugel(0.46, 1), 0x35c27a, [0, 1.05, 0]), t(Kugel(0.3, 1), 0x4fd68c, [0.3, 0.86, 0.12]), mal(5, i => t(Kugel(0.075, 0), ROT, [Math.cos(i * 2.4) * 0.38, 0.9 + (i % 3) * 0.18, 0.3 + (i % 2) * 0.08]))); traube(d, [0, 1.4, 0], [[-0.36, 2.1, 0, 0.34, BUNT[3]], [0.38, 2.2, 0, 0.36, BUNT[5]]]); }, [0, 0.7, 0], (o, T) => { o.position.y = 0.7 + Math.sin(T * 1.2 + 1) * 0.12; o.rotation.z = Math.sin(T * 1.0) * 0.08; }), 80, 12, 0.86, 0, 0.42, -0.2, 0.7);
    w.frei(c => c.dreht(d => { ballon(d, BUNT[4], [0, 0.75, 0], 0.46); d.matt([-1, 1].map(q => stab([q * 0.24, -0.72, 0], [0, 0.2, 0], 0.016, 0xffffff, 3)), t(Kiste(0.62, 0.07, 0.3, 0.02), HOLZ, [0, -0.74, 0]), bewege(kueken(), [0, -0.74, 0.02], [0, 0.2, 0], 0.62)); }, [0, 0, 0], (o, T) => { o.rotation.z = Math.sin(T * 2.1) * 0.28; }), (o, T) => { o.position.set(-3.55 + Math.sin(T * 0.6) * 0.15, 0.3 + Math.sin(T * 0.9) * 0.16, 1.5); });
    // Igel auf Zehenspitzen
    w.frei(c => igel(c), (o, T) => { const a = (T - 40) * 0.42; stand(-2 + Math.sin(a) * 15, -13 - Math.cos(a) * 3, 0.98, 0.01 + Math.abs(Math.sin(T * 9)) * 0.03, 0.42, 0.95 * Math.cos(a)).decompose(o.position, o.quaternion, o.scale); });
    // Ein Küken pumpt, bis der Ballon davonfliegt
    steht(w, c => {
      c.glanz(t(Rohr(0.1, 0.1, 0.5, 9), 0x3f9dff, [0, 0.28, 0.3]), t(Kiste(0.56, 0.07, 0.24, 0.02), 0x2f6fd8, [0, 0.03, 0.3])); c.matt(t(rohrform([[0.08, 0.1, 0.32], [0.4, 0.03, 0.42], [0.72, 0.1, 0.32], [0.82, 0.34, 0.24]], 0.035, 10, 4), 0x2b2360));
      const hub = T => Math.sin(T * 7) * 0.5 + 0.5; c.dreht(d => d.matt(stab([0, 0, 0], [0, 0.4, 0], 0.03, STAHL, 5), stab([-0.24, 0.4, 0], [0.24, 0.4, 0], 0.045, ROT, 6)), [0, 0.4, 0.3], (o, T) => { o.position.y = 0.3 + hub(T) * 0.26; }); c.dreht(d => d.matt(kueken(), [-1, 1].map(q => t(Kegel(0.1, 0.4, 3), 0xffc21f, [q * 0.32, 0.56, 0.2], [-1.1, 0, q * 0.25]))), [0, 0.02, -0.12], (o, T) => { o.position.y = 0.02 + hub(T) * 0.16; o.scale.set(1.02 - hub(T) * 0.05, 0.92 + hub(T) * 0.12, 1); });
      c.dreht(d => ballon(d, BUNT[0], [0, 1.3, 0], 1, 11), [0.83, 0.34, 0.24], (o, T) => { const u = umlauf(T, 0.17, 0.3), g = 0.1 + 0.38 * weich(0, 0.72, u) + (u < 0.7 ? Math.sin(T * 7) * 0.012 : 0), f = Math.max(0, u - 0.74) / 0.26; o.position.set(0.83 + f * 1.3 + Math.sin(f * 5) * 0.15, 0.34 + f * f * 3.0, 0.24 + f * 0.6); o.rotation.z = Math.sin(T * 3) * 0.08; o.scale.setScalar(Math.max(0.001, g * Math.min(1, (1 - f) * 5))); });
    }, -38, -8, 0.95, 0, 0.42, 0.15, 0.2);
    [[-60, -31, 0.95, BUNT[3]], [-26, -45, 0.85, BUNT[2]], [27, -42, 0.95, BUNT[4]], [62, -30, 0.95, BUNT[0]]].forEach(([l, br, g, f], i) => steht(w, c => ballonblume(c, f, i), l, br, g, 0, 0.42, 0, 0.3));
    steigt(b, 5, [0.3, 1.6, 2.4], (c, i) => ballon(c, BUNT[(i * 2 + 1) % 7], [0, 0, 0], 0.15, 7), 3.0, 0.14, 1.6);
    w.luft = [0xc8fff0, 0.95];
  },
};

export const FUNDE = {
  // Grün angelaufen an den Spitzen, wie altes Kupfer
  'Blitz aus Kupfer': b => {
    b.dreht(c => { c.glanz(t(zacke(0.2, 0.05), m => m.z > 0.12 ? 0xe88a4c : m.z > 0.03 ? 0xffc090 : 0xb05c2a, [0, 0.1, 0], [0, 0, 0], [0.92, 0.78, 1]), [[0.2, 0.72], [0.12, 0.45], [-0.2, 0.14], [0.27, 0.22], [0.04, -0.06], [-0.1, -0.34]].map(([x, y]) => t(Kugel(0.036, 0), 0xffd0a0, [x, y, 0.155]))); c.matt([[0.22, 0.75, 0.12], [0.1, 0.62, 0.075], [-0.16, -0.48, 0.07], [-0.1, -0.33, 0.05], [-0.28, 0.13, 0.085], [0.32, 0.24, 0.075]].map(([x, y, r]) => t(scheibe(r, 6), 0x4fcfae, [x, y, 0.158], [0, 0, x * 9], [1, 0.75, 1]))); }, [0, 0.02, 0], (o, T) => { o.rotation.set(0, Math.sin(T * 0.9) * 0.55, 0); o.position.y = 0.02 + Math.sin(T * 1.8) * 0.025; });
    b.matt(t(Kiste(0.72, 0.16, 0.46, 0.04), HOLZ, [0, -0.76, 0]), t(Kiste(0.58, 0.05, 0.36, 0.02), 0xb87848, [0, -0.67, 0])); funkelt((bau, lauf) => b.dreht(bau, [0, 0, 0], lauf), [[0.42, 0.62, 0.25, 0.2], [-0.4, 0.1, 0.28, 0.2], [0.36, -0.3, 0.3, 0.17]], 0xfff6c0, 0.6);
  },
  // Aus dem Schaft springen kleine Blitze
  'Gummistiefel mit Funken': passt(0.9, -0.06, b => {
    b.dreht(c => {
      c.glanz(drehe([[0.27, -0.5], [0.25, -0.18], [0.28, 0.1], [0.34, 0.32], [0.31, 0.33]], 12, m => m.y > 0.22 ? 0xffffff : m.y > 0.1 ? ROT : GELB, ([r, y], a) => [Math.cos(a) * r * 1.05 - 0.14, y, Math.sin(a) * r * 0.92]), t(Kugel(0.3, 2), GELB, [0.16, -0.48, 0], [0, 0, 0], [1.6, 0.74, 0.96]), t(Kugel(0.2, 1), 0xffe68a, [0.44, -0.44, 0], [0, 0, 0], [1.05, 0.8, 1.2]));
      c.matt(t(Rohr(0.3, 0.31, 0.12, 12), 0x2b3a8f, [0.22, -0.7, 0], [0, 0, 0], [1.5, 1, 1]), t(Rohr(0.28, 0.29, 0.2, 12), 0x2b3a8f, [-0.14, -0.69, 0]), t(scheibe(0.3, 12), NACHT, [-0.14, 0.31, 0], [-PI / 2, 0, 0])); c.matt([-1, 1].map(q => t(feld(ZACK.map(([x, y]) => [x * 0.2, y * 0.2])), 0x2f6fe8, [-0.13, -0.12, q * 0.262], [0, q > 0 ? 0 : PI, 0])));
    }, [0.02, 0.0, 0], (o, T) => { o.rotation.set(0.06, -0.45 + Math.sin(T * 0.9) * 0.25, Math.sin(T * 14) * 0.012); });
    for (let i = 0; i < 5; i++) b.dreht(c => c.licht(blitzkoerper(0.16, 0.3, i % 2 ? 0xffffff : 0xffee5a, i % 2 ? 0x7fe0ff : 0xf5a81f)), [-0.1, 0.3, 0.05], (o, T) => { const u = umlauf(T, 0.7, i / 5), q = (i % 5 - 2) * 0.24; o.position.set(-0.1 + q * u, 0.28 + (u * 2.3 - u * u * 1.7), 0.08 + los(i) * 0.1); o.rotation.z = T * 2 + i; o.scale.setScalar(Math.max(0.001, Math.min(1, u * 6, (1 - u) * 5))); });
  }),
  // Passt nur Leuten mit sehr eckigen Schultern
  'Regenjacke für Blitze': passt(0.94, -0.02, b => {
    b.dreht(c => {
      c.licht(t(zacke(0.2, 0.04), m => m.z > 0.13 ? 0xffee5a : 0xf5a81f, [0.02, 0.06, 0], [0, 0, 0], [1.12, 0.86, 1])); c.matt(kuller(0.09, 0.56, 0.155, 0.075), laecheln(0.05, 0.45, 0.16));
      const J = 0x2f7bff; c.matt(drehe([[0.52, -0.44], [0.5, -0.36], [0.44, -0.12], [0.31, 0.16], [0.2, 0.3]], 11, m => m.y < -0.38 ? 0xffffff : J), drehe([[0.51, -0.43], [0.42, -0.12], [0.18, 0.29]].reverse(), 11, 0x1f56c0), t(new THREE.TorusGeometry(0.21, 0.07, 5, 11), 0x5c9bff, [0.01, 0.3, 0.02], [PI / 2 - 0.15, 0, 0]), t(new THREE.SphereGeometry(0.34, 10, 6, 0, PI, 0, PI), J, [0.03, 0.42, -0.1], [0.1, PI, 0], [1, 1.15, 0.75]), mal(3, i => t(Rohr(0.045, 0.045, 0.05, 7), GELB, [0.0, 0.14 - i * 0.2, 0.33 + i * 0.075], [PI / 2 - 0.35, 0, 0])), [-1, 1].map(q => t(Kiste(0.2, 0.05, 0.05, 0.01), 0x1f56c0, [q * 0.24, -0.14, 0.4], [-0.3, q * 0.5, 0])));
      for (const q of [-1, 1]) c.dreht(d => { d.matt(stab([0, 0, 0], [q * 0.4, -0.3, 0.08], 0.115, J, 8), t(new THREE.TorusGeometry(0.11, 0.035, 4, 8), 0xffffff, [q * 0.4, -0.3, 0.08], [0.9, q * 0.9, 0])); d.licht(t(Kugel(0.1, 0), 0xffee5a, [q * 0.47, -0.36, 0.1])); }, [q * 0.24, 0.14, 0.04], (o, T) => { o.rotation.z = q > 0 ? 0.75 + Math.sin(T * 6) * 0.35 : 0; });
    }, [0, 0, 0], (o, T) => { o.rotation.set(0, Math.sin(T * 1.1) * 0.3, Math.sin(T * 2.2) * 0.05); });
    for (let i = 0; i < 6; i++) b.dreht(c => c.matt(t(Kegel(0.026, 0.13, 4), 0x9fe8ff)), [0, 0, 0], (o, T) => { const u = umlauf(T, 0.8, i / 6); o.position.set(-0.75 + i * 0.3, 0.85 - u * 1.6, i % 2 ? 0.3 : -0.3); o.scale.setScalar(Math.max(0.001, Math.min(1, u * 6, (1 - u) * 6))); });
  }),
  // Wer sich damit kämmt, dem stehen die Federn zu Berge
  'Kamm unter Strom': passt(0.9, 0, b => {
    b.dreht(c => {
      c.glanz(t(Kiste(1.3, 0.22, 0.12, 0.05), 0xff6fae, [0, 0.12, 0]), [-1, 1].map(q => t(Kiste(0.13, 0.44, 0.11, 0.04), 0xff6fae, [q * 0.58, -0.1, 0])), mal(8, i => t(kasten(0.06, 0.38, 0.09), 0xff94c4, [-0.42 + i * 0.12, -0.12, 0])));
      for (const k of [0, 1, 2]) c.dreht(d => d.licht(mal(3, i => { const x = -0.36 + i * 0.36 + k * 0.1 - 0.1; return t(feld([[x - 0.09, 0.03], [x - 0.02, 0.0], [x - 0.03, 0.07], [x + 0.09, 0.0], [x + 0.02, 0.025], [x + 0.03, -0.045]]), i % 2 ? 0xffffff : 0x8ff0ff, [0, -0.3 + (i % 2) * 0.12, 0.07]); })), [0, 0, 0], (o, T) => { o.visible = Math.floor(umlauf(T, 2.6) * 3) === k; });
      c.matt(t(rohrform([[0.66, 0.14, 0], [0.8, 0.22, 0], [0.84, -0.05, 0.02], [0.72, -0.35, 0.05], [0.78, -0.62, 0.1]], 0.03, 12, 5), 0x2b2360));
    }, [0, 0.42, 0.1], (o, T) => { o.position.x = Math.sin(T * 1.6) * 0.05; o.rotation.z = 0.08 + Math.sin(T * 1.6) * 0.06; });
    b.dreht(c => { c.matt(bewege([...kopf(KUEKEN)], [0, 0, 0], [0, 0, 0], 0.62), mal(9, i => { const a = (i - 4) * 0.3; return t(Kegel(0.05, 0.34, 4), i % 2 ? 0xffc21f : KUEKEN, [Math.sin(a) * 0.42, Math.cos(a) * 0.42, -0.02 - (i % 2) * 0.06], [0, 0, -a]); })); }, [-0.02, -0.52, 0], (o, T) => { o.rotation.z = Math.sin(T * 21) * 0.03; o.scale.y = 1 + Math.sin(T * 17) * 0.02; });
    b.matt(t(Kiste(0.17, 0.2, 0.13, 0.03), 0xf4f6ff, [0.76, -0.32, 0.18]), [-1, 1].map(q => t(Rohr(0.018, 0.018, 0.13, 5), STAHL, [0.76 + q * 0.04, -0.47, 0.18])));
  }),
  // Trägt den Hut nur, damit der Blitz nicht so kitzelt
  'Blitzableiter mit Hut': passt(0.88, -0.07, b => {
    b.glanz(t(Rohr(0.36, 0.42, 0.12, 14), 0x7f87bd, [0, -0.82, 0]), t(Rohr(0.065, 0.075, 0.95, 9), STAHL, [0, -0.36, 0]), t(rohrform(mal(22, i => { const a = i * 0.9; return [[Math.sin(a) * 0.105, -0.72 + i * 0.028, Math.cos(a) * 0.105]]; }), 0.022, 40, 4), KUPFER));
    b.dreht(c => {
      c.glanz(t(Kugel(0.31, 2), 0xf2a468, [0, 0.2, 0])); c.matt(kuller(0.12, 0.24, 0.285, 0.085, { hoch: 0.3 }), laecheln(0.09, 0.12, 0.3), [-1, 1].map(q => t(Kegel(0.1, 0.2, 5), ROT, [q * 0.12, -0.14, 0.12], [0, 0, q * PI / 2])), t(Kugel(0.055, 0), 0xb8203a, [0, -0.14, 0.14]));
      c.dreht(d => { d.matt(bewege([...zylinder(0x3a3478, 0xffc93a)], [0, 0, 0], [0, 0, 0], 0.56)); d.glanz(stab([0, 0.5, 0], [0, 0.76, 0], 0.025, STAHL, 5), t(Kugel(0.05, 1), 0xffe07a, [0, 0.78, 0])); }, [0.03, 0.22, 0], (o, T) => { const u = umlauf(T, 0.4); o.rotation.z = -0.16; o.position.y = 0.22 + Math.max(0, Math.sin(Math.min(1, u * 3) * PI)) * 0.1; });
    }, [0, 0, 0], (o, T) => { const u = umlauf(T, 0.4); o.rotation.z = Math.sin(u * 40) * 0.09 * Math.max(0, 1 - u * 2.4); });
    b.dreht(c => c.licht(blitz(0xffe83a, 0.36)), [0.42, 0.98, -0.02], (o, T) => { const u = umlauf(T, 0.4); o.visible = u < 0.14; o.rotation.z = -0.75; });
  }),
  // Gedreht aus einer einzigen Wurst
  'Kleiner Ballonhund': passt(0.92, -0.08, b => {
    const F = 0x55d86a, H = 0x9af0a0; b.dreht(c => {
      c.glanz(wurst([-0.24, 0, 0], [0.22, 0, 0], 0.17, F), [-1, 1].flatMap(q => [wurst([-0.36, -0.12, q * 0.13], [-0.38, -0.5, q * 0.15], 0.115, F), wurst([0.36, -0.12, q * 0.13], [0.38, -0.5, q * 0.15], 0.115, F), wurst([0.42, 0.52, q * 0.1], [0.3, 0.78, q * 0.22], 0.09, H, 7)]), wurst([0.36, 0.14, 0], [0.42, 0.34, 0], 0.115, F), wurst([0.52, 0.45, 0], [0.74, 0.4, 0], 0.135, F), t(Kugel(0.055, 0), NACHT, [0.9, 0.44, 0]));
      c.matt([-1, 1].flatMap(q => [t(scheibe(0.07, 9), 0xffffff, [0.6, 0.54, q * 0.115], [q > 0 ? -0.45 : 0.45, q > 0 ? 0.35 : PI - 0.35, 0]), t(scheibe(0.038, 8), NACHT, [0.615, 0.54, q * 0.13], [q > 0 ? -0.45 : 0.45, q > 0 ? 0.35 : PI - 0.35, 0])]), mal(3, i => t(scheibe(0.045, 7), 0xf0fff0, [-0.2 + i * 0.2, 0.04 + (i % 2) * 0.06, 0.172], [-0.2, 0, 0])));
      c.dreht(d => d.glanz(wurst([0, 0.04, 0], [-0.16, 0.34, 0], 0.07, F, 7), t(Kugel(0.075, 1), H, [-0.2, 0.46, 0])), [-0.42, 0.1, 0], (o, T) => { o.rotation.set(Math.sin(T * 11) * 0.45, 0, 0); });
    }, [-0.08, 0.02, 0], (o, T) => { o.rotation.set(0, -0.62 + Math.sin(T * 0.9) * 0.22, 0); o.position.y = 0.02 + Math.abs(Math.sin(T * 5.5)) * 0.06; });
    b.matt(t(Rohr(0.6, 0.66, 0.07, 14), 0x7fe8d4, [0, -0.7, 0]));
  }),
  // Hält den kleinen Ballon für den Grund
  'Schwebender Stein': passt(0.86, -0.08, b => {
    b.dreht(c => {
      c.matt(bewege([brocken(0.46, 0x8d94c0, 3)], [0, -0.12, 0], [0, 0, 0], 1)); c.matt([-1, 1].map(q => t(new THREE.TorusGeometry(0.075, 0.022, 4, 8, PI), NACHT, [q * 0.17, -0.06, 0.455], [0, q * 0.25, 0])), laecheln(0.1, -0.2, 0.475), [-1, 1].map(q => t(scheibe(0.055, 7), 0xffa0b8, [q * 0.31, -0.17, 0.42], [0, q * 0.5, 0])), stab([0, 0.2, 0], [0.06, 0.52, 0.02], 0.014, 0xffffff, 4), t(Kugel(0.05, 0), 0xffffff, [0, 0.21, 0.02]));
      c.dreht(d => ballon(d, 0xff4f6e, [0, 0.23, 0], 0.17, 9), [0.06, 0.52, 0.02], (o, T) => { o.rotation.z = Math.sin(T * 2.2) * 0.22; });
    }, [0, 0.06, 0], (o, T) => { o.position.y = 0.06 + Math.sin(T * 1.7) * 0.09; o.rotation.z = Math.sin(T * 1.1) * 0.07; });
    b.matt(t(Rohr(0.62, 0.7, 0.08, 12), 0x5f659c, [0, -0.78, 0]), t(scheibe(0.44, 12), 0x3f4478, [0, -0.735, 0], [-PI / 2, 0, 0], [1.1, 0.9, 1])); for (const i of [0, 1, 2]) b.dreht(c => c.matt(brocken(0.075, 0xa9b0d8, i + 5)), [0, 0, 0], (o, T) => { const a = T * 0.8 + i * 2.094; o.position.set(Math.cos(a) * 0.62, -0.44 + Math.sin(T * 1.9 + i) * 0.06, Math.sin(a) * 0.4); o.rotation.set(T, T * 0.7, 0); });
  }),
  // Pumpt von allein, sie ist ja aus Gold
  'Luftpumpe aus Gold': b => {
    const hub = T => Math.sin(T * 4.5) * 0.5 + 0.5; b.dreht(c => {
      c.glanz(t(Kiste(0.78, 0.08, 0.3, 0.03), 0xf2a81f, [-0.2, -0.74, 0]), drehe([[0.17, -0.72], [0.14, -0.64], [0.13, 0.1], [0.16, 0.14], [0.15, 0.2], [0.04, 0.22]], 12, m => m.y > 0.1 || m.y < -0.62 ? 0xffe07a : GOLD, ([r, y], a) => [Math.cos(a) * r - 0.2, y, Math.sin(a) * r])); c.matt(t(rohrform([[-0.06, -0.6, 0.04], [0.2, -0.7, 0.12], [0.44, -0.62, 0.12], [0.5, -0.36, 0.06]], 0.035, 12, 5), 0x2b2360)); c.glanz(t(Rohr(0.035, 0.05, 0.1, 6), 0xffe07a, [0.5, -0.31, 0.06]));
      c.dreht(d => { d.glanz(stab([-0.2, -0.4, 0], [-0.2, 0.3, 0], 0.032, STAHL, 6), stab([-0.5, 0.32, 0], [0.1, 0.32, 0], 0.06, 0xffe07a, 7), [-1, 1].map(q => t(Kugel(0.075, 1), GOLD, [-0.2 + q * 0.31, 0.32, 0]))); }, [0, 0.2, 0], (o, T) => { o.position.y = 0.05 + hub(T) * 0.38; });
      c.dreht(d => ballon(d, 0xff4f6e, [0, 1.3, 0], 1, 11), [0.5, -0.26, 0.06], (o, T) => { o.scale.setScalar(0.235 + (1 - hub(T)) * 0.05); o.rotation.z = -0.08 + Math.sin(T * 2.2) * 0.05; });
    }, [0, 0.02, 0], (o, T) => { o.rotation.y = -0.25 + Math.sin(T * 0.9) * 0.2; }); funkelt((bau, lauf) => b.dreht(bau, [0, 0, 0], lauf), [[-0.32, -0.1, 0.25, 0.18], [-0.46, 0.55, 0.2, 0.17], [-0.05, -0.55, 0.28, 0.15]], 0xffffff, 0.6);
  },
  // Die Schere hat es versucht
  'Unlösbarer Knoten': passt(0.88, 0.02, b => {
    b.dreht(c => {
      let n = -1; c.matt(t(new THREE.TorusKnotGeometry(0.4, 0.135, 54, 6, 2, 3), () => { n++; return Math.floor(n / 36) % 2 ? 0xf4fffb : 0x1fb8aa; }, [0, 0.14, 0], [0, 0, 0], [1.02, 1.02, 1]));
      for (const [q, x, y] of [[-1, -0.36, -0.2], [1, 0.36, -0.2]]) { let k = -1; c.matt(t(rohrform([[x, y, 0], [x + q * 0.16, y - 0.2, 0.06], [x + q * 0.2, y - 0.42, 0.02]], 0.1, 8, 6), () => { k++; return Math.floor(k / 24) % 2 ? 0xf4fffb : 0x1fb8aa; }), mal(5, i => t(Kegel(0.03, 0.18, 4), 0xffe9d8, [x + q * 0.2 + (i - 2) * 0.035, y - 0.5, 0.02 + (i % 2) * 0.03], [PI, 0, (i - 2) * 0.2]))); }
    }, [0, 0.1, 0], (o, T) => { o.rotation.set(0.05, Math.sin(T * 0.8) * 0.4, 0); });
    b.matt([-1, 1].map(q => ring(0.09, 0.028, 0x3f9dff, [-0.08 + q * 0.1, -0.77, 0.42], [0, 0, 0], 10, 4)), t(kasten(0.05, 0.2, 0.02), STAHL, [-0.14, -0.58, 0.42], [0, 0, -0.35]), t(kasten(0.05, 0.12, 0.02), STAHL, [-0.02, -0.62, 0.42], [0, 0, 0.35]), t(feld([[-0.025, -0.06], [0.03, -0.05], [0.0, 0.12]]), STAHL, [0.2, -0.8, 0.44], [0, 0, 1.2]));
  }),
  // Sehr vornehm, solange niemand mit einer Nadel kommt
  'Ballon mit Schnurrbart': b => b.dreht(c => {
    ballon(c, 0xff4f5e, [0, 0.2, 0], 0.58, 16); const kringel = q => mal(9, i => { const u = i / 8, a = -0.35 + u * 3.2, r = 0.2; return u < 0.45 ? t(Kugel(0.105 - u * 0.05, 0), 0x4a2a1c, [q * (0.05 + u * 0.62), 0.05 - Math.sin(u * 5.5) * 0.045, 0.575 - u * u * 0.6]) : t(Kugel(0.1 - u * 0.055, 0), 0x4a2a1c, [q * (0.36 + Math.sin((u - 0.45) * 4.2) * r * 0.85), 0.03 + (1 - Math.cos((u - 0.45) * 4.2)) * r * 0.7, 0.46 - (u - 0.45) * 0.12]); });
    c.matt(kringel(-1), kringel(1), kuller(0.17, 0.36, 0.545, 0.095, { hoch: -0.15 }), [-1, 1].map(q => t(kasten(0.17, 0.045, 0.04), 0x4a2a1c, [q * 0.18, 0.54 + (q > 0 ? 0.05 : 0), 0.5], [-0.3, q * 0.3, -q * 0.15])), stab([0, -0.54, 0], [0.04, -0.62, 0], 0.014, 0xffffff, 4), t(rohrform([[0, -0.54, 0], [0.1, -0.68, 0.02], [-0.08, -0.8, 0], [0.06, -0.94, 0]], 0.016, 12, 4), 0xffffff)); c.glanz(ring(0.12, 0.022, GOLD, [0.17, 0.36, 0.575], [-0.08, 0.3, 0], 14, 4), t(rohrform([[0.28, 0.3, 0.55], [0.4, 0.05, 0.5], [0.42, -0.2, 0.35]], 0.01, 8, 3), GOLD));
  }, [0, 0.02, 0], (o, T) => { o.position.y = 0.02 + Math.sin(T * 1.6) * 0.06; o.rotation.set(0, Math.sin(T * 0.9) * 0.3, Math.sin(T * 1.3) * 0.07); }),
};

export const DENKMAELER = {
  // Sie trommelt weiter, auch wenn gar kein Gewitter ist
  'Gewitterplanet': b => {
    b.matt(t(Rohr(1.2, 1.3, 0.22, 16), 0x6a56c8, [0, 0, 0]), bausch([[-0.95, 0.08, 0.55, 0.3], [0.98, 0.06, 0.5, 0.28], [-0.55, 0.04, 0.95, 0.24], [0.62, 0.04, 0.92, 0.22]], 0xffffff, 0xd2c4ff, 0xa48af0)); b.dreht(c => paukenwolke(c, 0, 0.72), [0, 0.32, 0.08], (o, T) => { o.scale.setScalar(1.06); });
  },
  // Lauter Würste und Kugeln. Der Rüssel hält einen Ballon fest
  'Ballonwelt': b => {
    const F = 0x7fb2ff, H = 0xa8ccff, P = 0xff8fc4; b.matt(t(Rohr(1.18, 1.28, 0.2, 16), 0x2fb8a2, [0, 0, 0]), ring(1.06, 0.05, 0xfff2a0, [0, 0.11, 0], [PI / 2, 0, 0], 26, 4));
    b.dreht(c => {
      c.glanz(t(Kugel(0.62, 2), F, [0, 1.18, -0.1], [0, 0, 0], [0.95, 0.9, 1.15]), [-1, 1].flatMap(q => [wurst([q * 0.32, 0.3, 0.28], [q * 0.32, 0.72, 0.26], 0.2, H), wurst([q * 0.32, 0.3, -0.48], [q * 0.32, 0.72, -0.44], 0.2, H), t(Kegel(0.05, 0.1, 6), P, [q * 0.32, 0.1, 0.28])]));
      c.dreht(d => {
        d.glanz(t(Kugel(0.46, 2), F, [0, 0, 0.1], [0, 0, 0], [1, 0.98, 0.95])); d.matt(kuller(0.19, 0.12, 0.53, 0.1), [-1, 1].map(q => t(scheibe(0.07, 8), P, [q * 0.33, -0.08, 0.45], [0.05, q * 0.65, 0])));
        for (const q of [-1, 1]) d.dreht(e => e.glanz(t(Kugel(0.4, 1), P, [q * 0.34, 0.02, 0], [0, 0, 0], [0.95, 1.12, 0.32]), t(Kugel(0.12, 0), F, [0, 0, 0.02])), [q * 0.4, 0.1, 0.02], (o, T) => { o.rotation.y = q * (0.3 + Math.sin(T * 2.6) * 0.3); });
        // Rüssel aus fünf Gliedern, jedes hängt am vorigen
        const glied = (e, i) => { e.glanz(t(Kugel(0.165 - i * 0.018, 1), i % 2 ? H : F, [0, 0, 0.1], [0, 0, 0], [1, 1, 1.25])); if (i < 4) e.dreht(f => glied(f, i + 1), [0, 0, 0.235 - i * 0.02], (o, T) => { o.rotation.set(-0.33 + Math.sin(T * 1.8 - i * 0.7) * 0.12 - i * 0.03, Math.sin(T * 1.3 - i * 0.6) * 0.12, 0); }); else e.dreht(f => { f.matt(stab([0, 0, 0], [0, 0.52, 0], 0.014, 0xffffff, 4)); ballon(f, GELB, [0, 0.82, 0], 0.25, 10); }, [0, 0.04, 0.16], (o, T) => { o.rotation.set(1.3 + Math.sin(T * 1.6) * 0.1, 0, Math.sin(T * 1.9) * 0.14); }); };
        d.dreht(e => glied(e, 0), [0, -0.1, 0.5], (o, T) => { o.rotation.x = 0.35 + Math.sin(T * 1.8) * 0.08; });
      }, [0, 1.7, 0.46], (o, T) => { o.rotation.set(Math.sin(T * 1.4) * 0.05, Math.sin(T * 0.9) * 0.18, Math.sin(T * 1.4) * 0.05); });
      c.dreht(d => d.glanz(wurst([0, 0, 0], [0, -0.3, -0.12], 0.06, H, 6), t(Kugel(0.09, 0), P, [0, -0.42, -0.16])), [0, 1.3, -0.8], (o, T) => { o.rotation.z = Math.sin(T * 3.2) * 0.5; });
    }, [0, 0.0, -0.05], (o, T) => { o.rotation.y = -0.42; });
  },
};
