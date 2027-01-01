// Zeitalter 7, Lichterplanet: Neonstraße, Riesenrad, Reaktor, Lichtkanone. Dunkler Boden, darauf leuchtet alles.
// Jeder Bau ist eine Funktion (b, s): b ist der Bausatz, s die Ausbaustufe 1 bis 10. Maße: siehe bauten.js
import { THREE, PI, t, Kiste, Kugel, Rohr, Stern, Dreh, bewege } from '../bausteine.js';
import { kasten } from '../grundlagen.js';
import { AN } from '../bausatz.js';
import { klemm, weich } from '../huhn.js';
import { punkt, wicht } from '../figuren.js';
import { ROT, GELB, WEISS, ORANGE, DUNKEL, ROSA, AUGE, kreis, reihe, offen, rohrform, tuete, ball, scheibe, kappe, stab, augen, richte, hang, huegel, bahnlage, kreise, bergauf, wort } from './hilfe.js';

const NEON = [0xff3fa4, 0x35e8ff, 0xffe14d, 0x5dff8f, 0xa56bff], ASPHALT = 0x2b2560, STAHL = 0xc9d2ee, SCHEIN = 0xffe27a;
const torus = (r, d, n = 16, m = 4, bogen = 2 * PI) => new THREE.TorusGeometry(r, d, m, n, bogen), flach = (b, h) => new THREE.PlaneGeometry(b, h);
const mische = (a, b, u) => { const k = klemm(u), f = n => Math.round((a >> n & 255) * (1 - k) + (b >> n & 255) * k) << n; return f(16) | f(8) | f(0); };
// Leuchtendes hat keinen Schatten. Damit man die Form trotzdem sieht, läuft die Farbe von unten nach oben
const glut = (unten, oben, y0, y1) => m => mische(unten, oben, (m.y - y0) / (y1 - y0));
const okta = r => new THREE.OctahedronGeometry(r), umlauf = (x, n = 1) => ((x % n) + n) % n;
const zickzack = (von, bis, d, f, n = 4, saat = 1) => { const p = i => { if (i === 0) return von; if (i === n) return bis; const u = i / n, w = k => (((Math.sin((i + 1) * 12.9 * k + saat * 7.7) * 43758.5) % 1)) * 0.11; return von.map((x, k) => x + (bis[k] - x) * u + w(k + 1)); }; return reihe(n, i => stab(p(i), p(i + 1), d, f, 3)); };

// ---------- Neonstraße ----------
const strasse = (x, b, z0, z1, f, hoch, n = 12) => { const g = new THREE.PlaneGeometry(b, z1 - z0, 1, n).rotateX(-PI / 2).translate(x, 0, (z0 + z1) / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, hang(p.getX(i), p.getZ(i), hoch)); return t(g, f); };
const nudelschale = [t(Dreh([[0.1, 0], [0.13, 0.03], [0.21, 0.1], [0.26, 0.22]], 12), m => m.y > 0.12 && m.y < 0.19 ? ROT : 0xffffff), t(scheibe(0.245, 12), 0xffd23f, [0, 0.185, 0], [-PI / 2, 0, 0]), ...[0.18, 0.09].map((r, i) => t(torus(r, 0.03, 8, 3), i % 2 ? 0xffc02e : 0xffe08a, [0.01 * i, 0.2, 0], [PI / 2, 0, 0])), t(ball(0.075, 7, 4), 0xffffff, [-0.1, 0.22, 0.09], [0, 0, 0], [1, 0.6, 1]), t(ball(0.04, 6, 3), ORANGE, [-0.1, 0.25, 0.1]), t(kasten(0.13, 0.03, 0.09), 0x3fae5a, [0.1, 0.22, 0.09], [0.3, 0.5, 0]), ...[0, 1].map(i => stab([0.02 + i * 0.05, 0.2, -0.04], [0.29 + i * 0.05, 0.4, -0.1 - i * 0.05], 0.017, 0xc9803f, 3))];
const kaugummi = (r, i) => t(Kugel(r, 0), [0xff5d8a, 0x35c8ff, 0xffe14d, 0x5dff8f, 0xffffff, 0xa56bff][i % 6]);
const TIGER = 0xff9a1f, STREIF = 0x3a1a78, tigerstreifen = x => { const k = Math.sqrt(1 - (x / 0.5) ** 2); return t(torus(0.232 * k + 0.006, 0.022, 7, 3, PI * 1.24), STREIF, [x, 0, 0], [-0.12 * PI, PI / 2, 0]); };
export const Neonstraße = richte(-25, (b, s) => {
  b.matt(huegel(0.74, 0.8, ASPHALT, 0.13)); b.licht(t(torus(0.74, 0.022, 26, 3), 0xa56bff, [0, 0.035, 0], [PI / 2, 0, 0], [1, 1.08, 1]));
  // 1 Drei Leuchtröhren: Licht läuft von unten nach oben durch
  for (const [i, x, dreh] of [[0, -0.38, 0.2], [1, 0, 0], [2, 0.38, -0.2]]) {
    const h = i === 1 ? 1.2 : 0.98, w = s >= 7 ? -0.62 : s >= 4 ? -0.5 : -0.16, fuss = hang(x, w, 0.13), l = q => bewege(q, [x, fuss, w], [0, 0, dreh]); b.matt(l([t(Rohr(0.11, 0.15, 0.1, 8), 0x7a6ce0, [0, 0.03, 0]), t(Rohr(0.09, 0.09, 0.07, 7), STAHL, [0, 0.1, 0]), t(Rohr(0.09, 0.09, 0.07, 7), STAHL, [0, h, 0])])); b.licht(l([t(offen(0.068, 0.068, h - 0.1, 7), NEON[i], [0, h / 2 + 0.05, 0])])); b.schein(l([t(offen(0.135, 0.135, h - 0.14, 7), NEON[i], [0, h / 2 + 0.05, 0])]));
    b.dreht(c => c.licht(t(ball(0.095, 7, 4), 0xffffff, [0, 0, 0], [0, 0, 0], [1, 1.5, 1])), [x, 0.2, w], (o, T) => { const u = umlauf(T * 0.7 - i * 0.2) * (h - 0.24) + 0.17; o.position.set(x - Math.sin(dreh) * u, fuss + Math.cos(dreh) * u, w); });
  }
  // 2 Blinkender Pfeil, rechts. Später zeigt er auf die Nudelbude
  if (s >= 2) {
    const x = s >= 8 ? 0.66 : 0.55, w = -0.06, y = 1.02, l = q => bewege(q, [x, y, w], [0, 0, -0.35]); b.matt(stab([x + 0.12, 0, w - 0.05], [x + 0.12, y - 0.05, w - 0.05], 0.03, STAHL, 5), l([t(kasten(0.2, 0.42, 0.07), 0x5a1fb8, [0, 0.16, 0]), t(Rohr(0.29, 0.29, 0.07, 3), 0x5a1fb8, [0, -0.13, 0], [PI / 2, 0, 0])]));
    b.licht(l([t(kasten(0.12, 0.38, 0.03), GELB, [0, 0.14, 0.035]), t(scheibe(0.2, 3), GELB, [0, -0.13, 0.051], [0, 0, -PI / 2])]));
    for (const g of [0, 1]) b.dreht(c => c.licht(l([[-0.08, 0.33], [0, 0.35], [0.08, 0.33], [0.08, 0.2], [0.08, 0.07], [0.19, 0], [0.11, -0.13], [0.03, -0.27], [-0.03, -0.27], [-0.11, -0.13], [-0.19, 0], [-0.08, 0.07], [-0.08, 0.2]].flatMap(([a, h], i) => i % 2 === g ? [t(okta(0.042), 0xffffff, [a, h, 0.07])] : []))), [0, 0, 0], (o, T) => { o.visible = Math.floor(T * 2.4) % 2 === g; });
  }
  // 3 Leuchtende Palme, links. Zwei Bilder im Wechsel, so winkt sie wie auf einem Leuchtschild
  if (s >= 3) {
    const x = -0.56, w = -0.2, y = hang(x, w, 0.12); b.licht(t(rohrform([[x + 0.1, y - 0.04, w], [x + 0.02, y + 0.5, w], [x + 0.08, y + 0.98, w]], 0.052, 6, 5), glut(0xff2f92, 0xffa1dc, 0, 1)), [0.24, 0.48, 0.72].map((h, i) => t(torus(0.06, 0.018, 6, 3), 0xffe14d, [x + [0.05, 0.022, 0.045][i], y + h, w], [PI / 2, 0, 0])), [0, 1, 2].map(i => t(Kugel(0.055, 0), 0xffe14d, [x + 0.08 + Math.cos(i * 2.1) * 0.06, y + 0.94, w + Math.sin(i * 2.1) * 0.06])));
    for (const g of [0, 1]) b.dreht(c => c.licht(kreis(7, 0.001, (a, u, q, i) => t(rohrform([[0, 0, 0], [0.18, 0.15 - g * 0.05, 0], [0.42, 0.02 - g * 0.13, 0]], 0.048, 4, 3), i % 2 ? 0x2fe07c : 0xb4ffcf, [0, 0, 0], [0, q + g * 0.2, 0]), 0.3)), [x + 0.08, y + 1.0, w], (o, T) => { o.visible = Math.floor(T * 1.8) % 2 === g; });
  }
  // 4 Lila Fahrbahn, das Licht läuft auf uns zu
  if (s >= 4) {
    b.licht(strasse(0, 0.4, -0.78, 0.84, m => Math.floor((m.z + 0.78) * 7.5) % 2 ? 0x7a2fe8 : 0x8f3dff, 0.142), [-1, 1].map(q => strasse(q * 0.225, 0.05, -0.78, 0.84, 0x35e8ff, 0.15)));
    const M = 0.15 - 2.75, r = 2.76; b.dreht(c => c.licht(reihe(6, i => { const a = -0.26 + i * 0.095; return t(new THREE.CircleGeometry(0.075, 3, -PI / 2), 0xffffff, [0, Math.cos(a) * r, Math.sin(a) * r], [a - PI / 2, 0, 0], [1, 1.1, 1]); })), [0, M, 0], (o, T) => { o.rotation.x = umlauf(T * 0.32) * 0.095; });
  }
  // 5 Dampfende Nudelbude, rechts vorne
  if (s >= 5) {
    const x = 0.6, w = 0.42, y = hang(x, w, 0.12); b.matt(bewege([t(Kiste(0.44, 0.26, 0.28, 0.03), ROT, [0, 0.12, 0]), t(kasten(0.48, 0.04, 0.34), 0xffe0a3, [0, 0.26, 0.01]), ...[-0.19, 0.19].map(q => t(kasten(0.03, 0.3, 0.03), 0xffe0a3, [q, 0.4, -0.08])), ...reihe(6, i => t(kasten(0.09, 0.02, 0.36), i % 2 ? ROT : 0xffffff, [-0.225 + i * 0.09, 0.56, 0.04], [0.35, 0, 0])), t(kasten(0.56, 0.05, 0.12), 0x9a1f38, [0, 0.62, -0.1]), ...bewege(punkt(0xffe06a), [0, 0.2, -0.04], [0, 0, 0], 0.24), ...bewege(nudelschale, [0, 0.6, 0], [0, 0, 0], 1.05)], [x, y, w], [0, -0.25, 0]));
    b.licht(bewege([-0.26, 0.26].map(q => t(ball(0.06, 7, 4), 0xff4a3a, [q, 0.48, 0.2], [0, 0, 0], [1, 1.25, 1])), [x, y, w], [0, -0.25, 0]));
    for (const i of [0, 1, 2]) b.dreht(c => c.matt(t(ball(0.085, 7, 4), 0xffffff)), [x, y + 1, w], (o, T) => { const u = umlauf(T * 0.4 + i / 3); o.position.set(x - 0.05 + Math.sin(u * 7 + i) * 0.06, y + 0.9 + u * 0.55, w); o.scale.setScalar(Math.max(0.001, Math.sin(u * PI) * 1.15)); });
  }
  // 6 Zwölf Lichtbögen über der Straße, sie wachsen nacheinander wie eine Welle
  if (s >= 6) for (const g of [0, 1, 2, 3]) b.dreht(c => c.licht(reihe(3, k => { const i = k * 4 + g, w = -0.7 + i * 0.125; return t(torus(0.29, 0.026, 8, 3, PI), NEON[i % 5], [0, hang(0.29, w, 0.12), w], [0, 0, 0], [1, s >= 10 ? 1.7 : 1.5, 1]); })), [0, 0, 0], (o, T) => { const u = Math.sin(T * 2.6 - g * 1.57); o.scale.set(1 + u * 0.05, 1 + u * 0.17, 1); });
  // 7 Tanzende Buchstaben ganz hinten oben
  if (s >= 7) [...'TANZ'].forEach((x, i) => b.dreht(c => { c.matt(bewege(wort(x, 0.34, 0x3a1a78, 0.34, 0.05), [0, -0.17, -0.03])); c.licht(bewege(wort(x, 0.34, NEON[[0, 2, 1, 3][i]], 0.2, 0.05), [0, -0.17, 0.02])); }, [-0.51 + i * 0.34, 1.42, -0.5], (o, T) => { o.position.y = 1.38 - (i - 1.5) ** 2 * 0.045 + Math.abs(Math.sin(T * 3.1 + i * 0.9)) * 0.14; o.rotation.z = Math.sin(T * 3.1 + i * 0.9) * 0.22; }));
  // 8 Kaugummiautomat, links vorne
  if (s >= 8) {
    const x = -0.66, w = 0.36, y = hang(x, w, 0.1); b.matt(t(Dreh([[0.2, 0], [0.2, 0.06], [0.12, 0.11], [0.12, 0.3], [0.21, 0.36], [0.21, 0.46]], 10), ROT, [x, y, w]), t(kappe(0.2, 1.4, 10, 2).rotateX(-PI / 2), ROT, [x, y + 0.92, w]), t(ball(0.05, 6, 4), GELB, [x, y + 1.14, w]), t(kasten(0.17, 0.2, 0.05), STAHL, [x, y + 0.2, w + 0.12]), t(Rohr(0.045, 0.045, 0.05, 8), GELB, [x, y + 0.25, w + 0.16], [PI / 2, 0, 0]), t(kasten(0.1, 0.05, 0.03), DUNKEL, [x, y + 0.14, w + 0.15]));
    b.matt(reihe(17, i => { const a = i * 2.4, h = i / 17, r = Math.sqrt(1 - (h * 1.5 - 0.9) ** 2) * 0.2; return bewege([kaugummi(0.085, i)], [x + Math.cos(a) * r, y + 0.52 + h * 0.36, w + Math.sin(a) * r]); })); b.glas(t(ball(0.3, 10, 6), 0xcfefff, [x, y + 0.72, w]));
    b.dreht(c => c.matt(bewege([kaugummi(0.075, 1)], [0, 0, 0])), [x, y, w], (o, T) => { const u = umlauf(T * 0.33); o.visible = u < 0.7; o.position.set(x + u * 0.12, hang(x + u * 0.12, w + 0.17 + u * 0.6, 0.12) + 0.07 + Math.abs(Math.sin(u * 13)) * 0.12 * (1 - u), w + 0.17 + u * 0.6); });
  }
  // 9 Großer Leuchtfisch schwimmt über der Straße
  if (s >= 9) b.dreht(c => {
    c.licht(t(ball(0.27, 10, 6), glut(0x2f7bff, 0x7dfff0, -0.15, 0.2), [0, 0, 0], [0, 0, 0], [1.55, 0.86, 0.62]), [-0.2, -0.05, 0.1].flatMap((x, i) => [-1, 1].map(q => t(torus(0.12, 0.016, 5, 3, PI), 0xffffff, [x, 0, q * 0.158 - q * Math.abs(x) * 0.12], [0, 0, PI / 2], [1.3, 0.7, 1]))), t(tuete(0.2, 0.34, 3), 0xff5fc0, [-0.02, 0.26, 0], [0.25, 0, 0.5], [0.8, 1, 0.3]), [-1, 1].flatMap(q => [t(scheibe(0.062, 9), 0xffffff, [0.28, 0.06, q * 0.118], [0, q > 0 ? 0.5 : PI - 0.5, 0]), t(scheibe(0.036, 8), AUGE, [0.293, 0.06, q * 0.126], [0, q > 0 ? 0.5 : PI - 0.5, 0])]), t(torus(0.045, 0.02, 8, 3), 0xff5fc0, [0.425, -0.02, 0], [0, PI / 2, 0]));
    c.dreht(k => k.licht([-1, 1].map(q => t(tuete(0.15, 0.4, 4), glut(0xff3fa4, 0xffb3e4, -0.3, 0.3), [-0.16, q * 0.13, 0], [0, 0, -PI / 2 - q * 0.65], [1, 1, 0.3]))), [-0.36, 0, 0], (o, T) => { o.rotation.y = Math.sin(T * 5) * 0.5; });
  }, [0, 2, -0.1], (o, T) => { const a = T * 0.55; o.position.set(Math.cos(a) * 0.42, (s >= 10 ? 2.12 : 1.98) + Math.sin(T * 1.3) * 0.06, -0.1 + Math.sin(a) * 0.25); o.rotation.set(0, Math.sin(a) < 0 ? 0.35 * Math.cos(a) : PI - 0.35 * Math.cos(a), Math.sin(T * 1.3) * 0.08); o.scale.setScalar(1.1); });
  // 10 Tiger aus Licht: Er schleicht über die Lichtbögen
  if (s >= 10) b.dreht(c => {
    c.licht(t(ball(0.26, 11, 7), glut(0xffe9a8, TIGER, -0.2, -0.02), [0, 0, 0], [0, 0, 0], [1.95, 0.9, 0.85]), [-0.37, -0.21, -0.05, 0.11, 0.27].map(tigerstreifen)); c.schein(t(scheibe(0.44, 16), 0xff8a1f, [0.05, 0, -0.27], [0, 0, 0], [1.8, 1.05, 1]), t(scheibe(0.34, 16), 0xff5a1f, [0.05, 0, -0.26], [0, 0, 0], [1.8, 1, 1]));
    c.dreht(k => k.licht(t(rohrform([[0, 0, 0], [-0.2, 0.08, 0], [-0.3, 0.3, 0], [-0.2, 0.52, 0]], 0.05, 8, 5), m => Math.floor((m.y + 0.02) * 9) % 2 && m.y > 0.05 ? STREIF : TIGER), t(Kugel(0.065, 0), STREIF, [-0.2, 0.54, 0])), [-0.46, 0.06, 0], (o, T) => { o.rotation.z = Math.sin(T * 1.7) * 0.22; });
    for (const g of [0, 1]) c.dreht(k => k.licht([[0.34, g ? 0.13 : -0.13], [-0.34, g ? -0.13 : 0.13]].flatMap(([x, w]) => [stab([x, -0.05, w], [x, -0.36, w], 0.085, glut(0xffd27a, TIGER, -0.36, -0.1), 6, 0.065), t(Kugel(0.09, 0), 0xfff3cf, [x + 0.03, -0.36, w], [0, 0, 0], [1.25, 0.75, 1]), t(offen(0.086, 0.084, 0.03, 6), STREIF, [x, -0.2, w])])), [0, 0, 0], (o, T) => { const q = T * 2.4 + g * PI; o.position.set(Math.cos(q) * 0.07, Math.max(0, Math.sin(q)) * 0.07, 0); });
    c.dreht(k => k.licht(t(ball(0.24, 10, 6), glut(0xffe08a, TIGER, -0.22, 0.02), [0, 0, 0], [0, 0, 0], [1.08, 0.95, 0.9]), [-1, 1].flatMap(q => [t(ball(0.085, 6, 4), TIGER, [q * 0.17, 0.19, -0.02]), t(scheibe(0.05, 7), ROSA, [q * 0.17, 0.195, 0.066]), t(ball(0.088, 6, 4), 0xffffff, [q * 0.068, -0.085, 0.17]), t(scheibe(0.058, 9), 0xeaffd8, [q * 0.1, 0.05, 0.214], [-0.1, q * 0.3, 0]), t(scheibe(0.034, 8), AUGE, [q * 0.092, 0.05, 0.226], [-0.1, q * 0.3, 0]), t(kasten(0.1, 0.024, 0.02), STREIF, [q * 0.215, 0.0, 0.1], [0, q * 0.9, q * 0.2]), t(kasten(0.09, 0.024, 0.02), STREIF, [q * 0.212, -0.07, 0.09], [0, q * 0.9, q * 0.1])]), t(scheibe(0.04, 3), 0xff4f8b, [0, -0.035, 0.258], [0, 0, -PI / 2]), [-0.055, 0, 0.055].map(x => t(kasten(0.024, 0.085, 0.02), STREIF, [x, 0.165 - Math.abs(x) * 0.3, 0.165], [-0.6, 0, 0]))), [0.52, 0.16, 0.1], (o, T) => { o.rotation.set(-0.12 + Math.sin(T * 1.2) * 0.06, 0.28 + Math.sin(T * 0.8) * 0.3, Math.sin(T * 1.2) * 0.07); });
  }, [0, 1.02, 0.12], (o, T) => { const u = Math.sin(T * 0.5); o.position.set(-0.06 + u * 0.1, 1.12 + Math.abs(Math.sin(T * 2.4)) * 0.025, 0.2); o.rotation.y = -0.12 + u * 0.1; o.scale.setScalar(1.12); });
});

// ---------- Riesenrad ----------
const gondel = (f, i) => [t(offen(0.105, 0.075, 0.1, 6), f, [0, -0.17, 0]), t(scheibe(0.075, 6), f, [0, -0.22, 0], [PI / 2, 0, 0]), t(tuete(0.135, 0.08, 6), 0xffffff, [0, -0.02, 0]), t(offen(0.009, 0.009, 0.16, 3), STAHL, [0.08, -0.1, 0]), t(offen(0.009, 0.009, 0.16, 3), STAHL, [-0.08, -0.1, 0]), t(Kugel(0.062, 0), [0xffe06a, 0xffffff, 0xffa9cf, 0x9fe8c0][i % 4], [0, -0.1, 0]), t(tuete(0.022, 0.05, 3), ORANGE, [0, -0.1, 0.075], [PI / 2, 0, 0])];
const tasse = (f, i) => [t(offen(0.145, 0.14, 0.05, 8), 0xffffff, [0, -0.045, 0]), t(offen(0.14, 0.07, 0.13, 8), f, [0, -0.135, 0]), t(torus(0.055, 0.022, 5, 3), f, [0.165, -0.1, 0]), t(scheibe(0.135, 8), 0x8a5230, [0, -0.035, 0], [-PI / 2, 0, 0]), t(tuete(0.18, 0.03, 8), 0xffffff, [0, -0.21, 0], [PI, 0, 0]), ...bewege(punkt([0xffe06a, 0xffffff, 0xffa9cf, 0x9fe8c0][i % 4]), [0, -0.09, 0], [0, 0, 0], 0.16)];
const reifen = (r, f, d = 0.022, n = 24) => [-1, 1].map(q => t(torus(r, d, n, 3), f, [0, 0, q * 0.07]));
const speichen = (n, r, f, d = 0.012, innen = 0) => reihe(n, i => { const a = i / n * 2 * PI; return [-1, 1].map(q => stab([Math.cos(a) * innen, Math.sin(a) * innen, q * 0.07], [Math.cos(a) * r, Math.sin(a) * r, q * 0.07], d, f, 3)); });
const kapsel = (r, a, i, g = 0.062) => { const x = Math.cos(a) * r, y = Math.sin(a) * r, f = [0xff5d8a, 0xffc928, 0x35c27a, 0x3f9cff, 0xb45cff][i % 5]; return [t(offen(g, g, 0.11, 6), f, [x, y, 0], [PI / 2, 0, 0]), t(scheibe(g, 6), f, [x, y, 0.055])]; };
export const Riesenrad = richte(-69, (b, s) => {
  const turm = s >= 9, r = s === 1 ? 0.5 : s < 4 ? 0.6 : turm ? 0.74 : 0.8, cy = r + (turm ? 0.3 : 0.27), dreh = 0.32, n = s === 1 ? 6 : 8, RAD = s === 1 ? WEISS : ROSA;
  b.licht(t(torus(0.7, 0.02, 24, 3), 0xff5fc0, [0, 0.05, 0], [PI / 2, 0, 0], [1, 0.86, 1])); b.matt(huegel(0.7, 0.6, 0x4a3f9a, 0.13), t(Kiste(0.95, 0.1, 0.5, 0.04), 0x6f5fd0, [0, 0.12, 0]), [-1, 1].flatMap(q => [-1, 1].map(k => stab([k * r * 0.62, 0.1, q * 0.24], [0, cy, q * 0.15], 0.034, turm ? GELB : WEISS, 5, 0.026))), t(Rohr(0.075, 0.075, 0.38, 9), GELB, [0, cy, 0], [PI / 2, 0, 0]));
  // Das Rad: Reifen und Speichen, ab 4 mit 32 kleinen runden Kabinen, ab 7 hängen Teetassen daran
  b.dreht(c => { c.matt(reifen(r, RAD, s === 1 ? 0.024 : 0.03), s === 1 ? reifen(r * 0.62, WEISS, 0.014, 18) : t(torus(r * 0.8, 0.02, 20, 3), 0x7fd4ff), speichen(n, r, s >= 3 ? 0xffffff : STAHL), reihe(n, i => t(offen(0.02, 0.02, 0.16, 3), GELB, [Math.cos(i / n * 2 * PI) * r, Math.sin(i / n * 2 * PI) * r, 0], [PI / 2, 0, 0])), s >= 4 ? reihe(40, i => i % 5 ? kapsel(r + 0.045, i / 40 * 2 * PI, i) : []) : []); if (s >= 4) c.licht(reihe(40, i => i % 5 ? [t(scheibe(0.042, 5), 0xfff6c8, [Math.cos(i / 40 * 2 * PI) * (r + 0.045), Math.sin(i / 40 * 2 * PI) * (r + 0.045), 0.058])] : [])); }, [0, cy, 0], (o, T) => { o.rotation.z = T * dreh; });
  for (let i = 0; i < n; i++) b.dreht(c => c.matt(s >= 7 ? bewege(tasse(NEON[i % 5], i), [0, 0.02, 0], [0, 0, 0], 1.25) : gondel(s === 1 ? 0x9fb0e8 : NEON[i % 5], i).map(g => s === 1 ? g : g.clone().scale(1.15, 1.15, 1.15))), [r, cy, 0], (o, T) => { const a = T * dreh + i / n * 2 * PI; o.position.set(Math.cos(a) * r, cy + Math.sin(a) * r, 0); o.rotation.z = Math.sin(T * 1.6 + i) * 0.09; });
  // 3 Speichen voller Licht: Es läuft in Wellen von der Mitte nach außen
  if (s >= 3) for (const g of [0, 1, 2]) b.dreht(c => c.licht(reihe(n, i => { const a = i / n * 2 * PI; return [0, 1].map(k => { const q = r * (0.24 + (k * 3 + g) * 0.125); return t(okta(0.045), NEON[(k * 3 + g) % 5], [Math.cos(a) * q, Math.sin(a) * q, 0.09]); }); })), [0, cy, 0], (o, T) => { o.rotation.z = T * dreh; const u = umlauf(T * 0.9 - g / 3); o.scale.setScalar(1); o.visible = u < 0.62; });
  // 5 Zuckerwattestand vorne links
  if (s >= 5) {
    const x = -0.6, w = 0.44, y = hang(x, w, 0.12); b.matt(bewege([t(Kiste(0.34, 0.26, 0.26, 0.03), 0xff8fd0, [0, 0.12, 0]), t(kasten(0.38, 0.035, 0.3), 0xffffff, [0, 0.26, 0]), ...[-0.15, 0.15].map(q => t(kasten(0.025, 0.26, 0.025), 0xffffff, [q, 0.38, 0])), t(tuete(0.3, 0.16, 8), m => Math.floor((Math.atan2(m.z, m.x) + 3.15) / 0.7854) % 2 ? 0xff5fb0 : 0xffffff, [0, 0.58, 0]), ...bewege(punkt(0xffffff), [0, 0.22, -0.03], [0, 0, 0], 0.2), t(tuete(0.08, 0.3, 6), 0xffe9c4, [0, 0.74, 0], [PI, 0, 0])], [x, y, w], [0, 0.3, 0]));
    b.dreht(c => c.matt([[0, 0, 0, 0.17], [0.155, 0.01, 0.03, 0.12], [-0.155, 0.02, 0.03, 0.125], [0.085, 0.145, 0.02, 0.12], [-0.085, 0.155, 0, 0.125], [0, 0.23, 0.02, 0.105], [0.01, 0.06, 0.13, 0.115]].map(([a, h, d, k], i) => t(Kugel(k, 0), [0xff93d0, 0xffb8e2, 0xffd6ee][i % 3], [a, h, d], [i, i * 2, 0]))), [x, y + 0.98, w], (o, T) => { o.rotation.y = T * 0.8; o.scale.setScalar(1.08 + Math.sin(T * 2.2) * 0.05); });
  }
  // 6 Stern in der Mitte
  if (s >= 6) b.dreht(c => { c.licht(t(Stern(), 0xffe14d, [0, 0, 0], [0, 0, 0], [0.3, 0.3, 0.2]), t(Stern(), 0xff5fb0, [0, 0, -0.03], [0, 0, 0.63], [0.24, 0.24, 0.12])); }, [0, cy, 0.21], (o, T) => { o.rotation.z = Math.sin(T * 0.9) * 0.4; o.scale.setScalar(0.92 + Math.sin(T * 2.8) * 0.12); });
  // 8 Zweites Rad innen, es dreht sich andersherum
  if (s >= 8) b.dreht(c => { const q = r * 0.6; c.licht(t(torus(q, 0.028, 20, 3), 0x35e8ff, [0, 0, 0.16])); c.matt(reihe(6, i => { const a = i / 6 * 2 * PI, x = Math.cos(a) * q, y = Math.sin(a) * q; return [stab([Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0.16], [x, y, 0.16], 0.013, 0x35c8ff, 3), t(ball(0.085, 7, 4), [0xffe14d, 0xff5fb0, 0x5dff8f][i % 3], [x, y, 0.17])]; })); }, [0, cy, 0], (o, T) => { o.rotation.z = -T * 0.75; });
  // 9 Turm aus Riesenrädern: Oben drauf drehen sich zwei weitere
  if (turm) for (const [y, q, f, k, m] of [[2.17, 0.38, 0xffc928, -1, 8], [2.8, 0.2, 0x5dff8f, 1, 6]]) {
    b.matt([-1, 1].map(e => stab([e * q * 0.45, y - q - 0.2, -0.1], [0, y, -0.1], 0.022, GELB, 4)), t(kasten(0.1, 0.03, 0.16), GELB, [0, y - q - 0.13, -0.05]));
    b.dreht(c => { c.matt(reifen(q, f, 0.024, q > 0.3 ? 16 : 12), speichen(m, q, 0xffffff, 0.01).filter((_, i) => i % 2), reihe(m, i => kapsel(q + 0.03, i / m * 2 * PI, i + 1, q > 0.3 ? 0.075 : 0.05))); c.licht(t(scheibe(q * 0.3, 8), 0xffffff, [0, 0, 0.1]), t(scheibe(q * 0.2, 5), f, [0, 0, 0.11]), reihe(m, i => t(scheibe(q > 0.3 ? 0.05 : 0.032, 5), 0xfff6c8, [Math.cos(i / m * 2 * PI) * (q + 0.03), Math.sin(i / m * 2 * PI) * (q + 0.03), 0.058]))); }, [0, y, 0], (o, T) => { o.rotation.z = T * 0.7 * k; });
  }
  // 10 Ein Riesenrad rollt los, einmal um den ganzen Planeten. Ein Küken mit Mütze läuft hinterher
  if (s >= 10) {
    // In der Bahn zeigt x nach oben, y nach rechts und z von uns weg. Das Rad lehnt sich nach hinten, so sieht man sein Gesicht
    const R = 0.6, weg = T => 0.2 + (T - AN) * 0.22, bahn = (o, T) => { kreise(o, bahnlage(o, -69, 0.3), weg(T)); bergauf(o); };
    b.kreist(c => c.dreht(e => {
      e.dreht(k => { k.matt(t(torus(R, 0.075, 22, 4), 0xff5fb0), t(torus(R * 0.84, 0.026, 18, 3), GELB), reihe(8, i => { const a = i / 8 * 2 * PI; return [stab([0, 0, 0], [Math.cos(a) * R, Math.sin(a) * R, 0], 0.022, 0xffffff, 3), t(Kugel(0.1, 0), NEON[i % 5], [Math.cos(a) * R * 0.84, Math.sin(a) * R * 0.84, -0.03])]; })); k.licht(reihe(14, i => { const a = i / 14 * 2 * PI; return t(okta(0.045), 0xfff3a0, [Math.cos(a) * R, Math.sin(a) * R, -0.08]); })); }, [R + 0.06, 0, 0], (o, T) => { o.rotation.z = -weg(T) * 3.1 / R; });
      e.dreht(k => { k.licht(t(Rohr(0.27, 0.27, 0.06, 14), 0xffe14d, [0, 0, 0], [PI / 2, 0, 0])); k.matt(augen(0.1, 0.06, 0.04, 0.085, 0, 8), t(new THREE.CircleGeometry(0.13, 8, PI, PI), 0x8a1c3c, [0, -0.04, 0.036]), t(scheibe(0.05, 6), 0xff7f9f, [0, -0.115, 0.04])); }, [R + 0.06, 0, -0.1], (o, T) => { o.rotation.set(0, PI, PI / 2 + Math.sin(T * 3) * 0.14); });
    }, [3.02, 0, 0], o => { o.rotation.y = -0.5; }), bahn);
    b.kreist(c => c.dreht(e => e.matt(bewege([...wicht(0xffa9cf), t(Rohr(0.4, 0.46, 0.22, 8), 0x3f8cff, [0, 1.55, 0]), t(kasten(0.5, 0.05, 0.4), 0x2b3a94, [0, 1.46, 0.45])], [0, 0, 0], [0, PI / 2, 0], 0.24)), [3.02, 0, 0], (o, T) => { o.rotation.z = -PI / 2; o.position.x = 3.03 + Math.abs(Math.sin(T * 7)) * 0.1; }), (o, T) => { kreise(o, bahnlage(o, -69, 0.3), weg(T) - 0.36); bergauf(o); });
  }
});

// ---------- Reaktor ----------
const zopf = (q, f, S = 15) => { const mitte = new THREE.CatmullRomCurve3([[0.2, 0.42, 0], [0.52, 0.34, 0.06], [0.7, -0.05, 0.12], [0.68, -0.5, 0.16], [0.74, -0.86, 0.18]].map(([x, y, w]) => new THREE.Vector3(x * q, y, w))); return [0, 1, 2].map(k => { const p = Array.from({ length: S + 1 }, (_, i) => { const u = i / S, v = mitte.getPoint(u), a = u * 11 + k * 2.094; return [v.x + Math.sin(a) * 0.062, v.y + Math.sin(a) * 0.02, v.z + Math.sin(a * 2) * 0.035]; }); return t(rohrform(p, 0.058, 15, 4), f[k]); }); };
const schleife = (f, x, y, w, g = 1) => bewege([...[-1, 1].map(q => t(tuete(0.1, 0.17, 5), f, [q * 0.09, 0, 0], [0, 0, q * PI / 2], [1, 1, 0.5])), t(ball(0.05, 6, 4), 0xffffff)], [x, y, w], [0, 0, 0], g);
const HAMSTER = 0xf0a24e;
export const Reaktor = richte(-55, (b, s) => {
  const schwebt = s >= 8, rad = s >= 10, blitz = s >= 5, Y = rad ? 2.02 : schwebt ? 1.42 : blitz ? 0.86 : 0.7, K = s === 1 ? 0.27 : blitz ? 0.15 : 0.22, GRUEN = 0x6dffb0, G = 0.4;
  b.matt(huegel(0.74, 0.74, 0x3d3486, 0.13), t(Rohr(0.42, 0.52, 0.16, 14), 0x6a5fc4, [0, 0.16, 0]), t(torus(0.44, 0.035, 18, 4), GELB, [0, 0.24, 0], [PI / 2, 0, 0]), t(Rohr(0.16, 0.26, 0.16, 10), STAHL, [0, 0.3, 0])); b.licht(kreis(10, 0.485, (x, w, a) => t(Kugel(0.03, 0), 0xffe27a, [x, 0.17, w])));
  if (!rad) b.licht(t(Rohr(0.13, 0.13, 0.03, 10), GRUEN, [0, 0.39, 0]));
  // 1 Leuchtender Kern, drei Krallen halten ihn
  if (!schwebt) b.matt([0.52, 2.62, 4.71].map(a => { const c = Math.cos(a), w = Math.sin(a); return t(rohrform([[c * 0.24, 0.24, w * 0.24], [c * (blitz ? 0.52 : 0.42), Y - 0.24, w * (blitz ? 0.52 : 0.42)], [c * (blitz ? 0.42 : 0.3), Y + (blitz ? 0.1 : 0.06), w * (blitz ? 0.42 : 0.3)]], 0.04, 6), STAHL); }));
  // Alles, was am Kern hängt, schwebt ab 8 gemeinsam auf und ab
  b.dreht(c => {
    c.dreht(k => { k.licht(t(ball(K, 11, 7), glut(0x2fe07c, 0xe8fff0, -K, K))); k.schein(t(ball(K * 1.4, 10, 6), 0x1fd873)); }, [0, 0, 0], (o, T) => { const drueck = s >= 4 ? Math.max(0, 1 - umlauf(T - AN + 2.2, 4) * 1.1) : 0; o.scale.setScalar(1 + Math.sin(T * 3) * 0.07 + drueck * 0.35); });
    // 2 Drei Stahlringe
    if (s >= 2) for (const [r, f, x, y, v] of blitz ? [[0.5, STAHL, 0.3, 0, 0.8], [0.57, 0xffc928, 1.2, 0.5, -0.65], [0.64, 0xff9a6a, -0.8, 0.9, 0.5]] : [[0.32, STAHL, 0.3, 0, 1.1], [0.39, 0xffc928, 1.2, 0.5, -0.8], [0.46, 0xff9a6a, -0.8, 0.9, 0.6]]) c.dreht(k => k.glanz(t(torus(r, 0.03, 22, 3), f), [0, PI].map(a => t(Kugel(0.06, 0), 0xffffff, [Math.cos(a) * r, Math.sin(a) * r, 0]))), [0, 0, 0], (o, T) => { o.rotation.set(x + T * v, y + T * v * 0.7, 0); });
    // 5 Blaue Knisterkugel
    if (blitz) {
      c.glas(t(ball(G, 12, 7), 0x3f7bff)); for (const g of [0, 1, 2]) c.dreht(k => k.licht([0, 1, 2].map(i => { const a = i * 2.1 + g, h = [0.5, -0.4, 0.1][i], q = Math.sqrt(1 - h * h) * G * 0.95; return zickzack([Math.cos(a) * 0.12, h * 0.12, Math.sin(a) * 0.12], [Math.cos(a) * q, h * G, Math.sin(a) * q], 0.034, i % 2 ? 0xffffff : 0xfff06a, 4, g * 3 + i); })), [0, 0, 0], (o, T) => { const n = Math.floor(T * 1.7 + g / 3); o.rotation.set(Math.sin(n * 7.3 + g) * 1.2, n * 2.4 + g + T * 0.4, 0); });
    }
    // 7 Bunte Kabel wie Zöpfe, mit Schleifen
    if (s >= 7) { c.matt(t(kappe(0.24, 1.3, 10, 2).rotateX(-PI / 2), 0xff5d8a, [0, G - 0.06, 0]), t(ball(0.07, 7, 4), GELB, [0, G + 0.17, 0])); for (const q of [-1, 1]) c.dreht(k => k.matt(zopf(q, [0xff5d8a, 0x35d8ff, 0xffd23f]), schleife(0xffffff, q * 0.725, -0.78, 0.19, 1.15), t(tuete(0.09, 0.2, 6), [0xff5d8a, 0x35d8ff][(q + 1) / 2], [q * 0.75, -0.95, 0.19])), [0, 0, 0], (o, T) => { o.rotation.set(0, Math.sin(T * 1.3) * 0.14, Math.sin(T * 1.5 + q) * 0.06); }); }
  }, [0, Y, 0], (o, T) => { o.position.y = Y + (schwebt ? Math.sin(T * 1.2) * 0.07 : 0); });
  if (schwebt && !rad) b.dreht(c => c.licht(t(offen(0.05, 0.12, Y - G - 0.42, 8), glut(0x2fe07c, 0xd8ffe8, -0.3, 0.3))), [0, (Y - G + 0.36) / 2, 0], (o, T) => { const u = 0.8 + Math.sin(T * 6) * 0.2; o.scale.set(u, 1, u); });
  // 3 Glühende Kabel laufen in den Boden, Lichtpunkte wandern darauf
  if (s >= 3) {
    const kabel = [0.25, 1.15, 2.0, 2.9, 3.9, 5.5].map(a => { const p = (r, y) => [Math.cos(a) * r, y, Math.sin(a) * r]; return new THREE.CatmullRomCurve3([p(0.2, 0.32), p(0.4, 0.42), p(0.6, 0.2), p(0.8, hang(0.8, 0, 0.13))].map(x => new THREE.Vector3(...x))); });
    b.licht(kabel.map(k => t(new THREE.TubeGeometry(k, 6, 0.04, 4), glut(0xff5a1f, 0xffc04a, 0, 0.42)))); b.matt(kabel.map(k => { const p = k.getPoint(1); return t(Rohr(0.07, 0.09, 0.09, 7), STAHL, [p.x, p.y, p.z]); }));
    for (const g of [0, 1]) b.dreht(c => { for (let i = g; i < 6; i += 2) c.licht(t(Kugel(0.06, 0), 0xfff6c8, kabel[i].getPoint(0.5).toArray())); }, [0, 0, 0], (o, T) => { o.scale.setScalar(1); o.visible = Math.sin(T * 5 + g * PI) > 0; });
  }
  // 4 Großer roter Knopf, vorne. Ein Küken springt darauf herum
  if (s >= 4) {
    const w = 0.72, y = hang(0, w, 0.13); b.matt(t(Rohr(0.2, 0.24, 0.12, 12), m => Math.floor((Math.atan2(m.z - w, m.x) + 3.15) / 0.5236) % 2 ? GELB : DUNKEL, [0, y + 0.03, w])); const f = T => umlauf(T - AN + 2.2, 4);
    b.dreht(c => c.matt(t(kappe(0.15, 1.5, 12, 3).rotateX(-PI / 2), ROT)), [0, y + 0.08, w], (o, T) => { o.scale.y = f(T) < 0.5 ? 0.45 : 0.9; }); b.dreht(c => c.matt(bewege(wicht(0xffe06a), [0, 0, 0], [0, 0, 0], 0.17)), [0, y + 0.2, w], (o, T) => { const u = f(T); o.position.y = y + 0.15 + (u < 0.5 ? 0 : Math.sin((u - 0.5) / 3.5 * PI) * (u > 3 ? 1 : 0.45) * 0.34); o.rotation.y = u < 0.5 ? 0 : Math.sin(T * 2) * 0.4; });
  }
  // 6 Kranz aus Röhren, darin steigt Farbe auf und ab
  if (s >= 6) {
    const p = reihe(9, i => { const a = 0.12 - i * 0.423, h = 0.72 + Math.sin(i / 8 * PI) * 0.5; return [[Math.cos(a) * 0.86, Math.sin(a) * 0.72, h, i]]; }); b.glas(p.map(([x, w, h]) => t(offen(0.095, 0.095, h, 7), 0xe8f4ff, [x, hang(x, w, 0.12) + h / 2, w]))); b.matt(p.flatMap(([x, w, h]) => [t(offen(0.115, 0.12, 0.08, 7), 0xffffff, [x, hang(x, w, 0.12), w]), t(kappe(0.105, 1.5, 7, 2).rotateX(-PI / 2), 0xffffff, [x, hang(x, w, 0.12) + h, w])]));
    for (const g of [0, 1, 2]) b.dreht(c => c.licht(p.filter(q => q[3] % 3 === g).map(([x, w, h, i]) => t(Rohr(0.075, 0.075, h * 0.92, 6), NEON[i % 5], [x, hang(x, w, 0.12) + h * 0.48, w]))), [0, 0, 0], (o, T) => { o.scale.y = 0.68 + Math.sin(T * 1.9 + g * 2.1) * 0.3; });
  }
  // 9 Toaster, links vorne: Die Scheiben springen heraus
  if (s >= 9) {
    const x = -0.62, w = 0.5, y = hang(x, w, 0.13), l = q => bewege(q, [x, y, w], [0, 0.35, 0]); b.matt(l([t(Kiste(0.46, 0.3, 0.28, 0.07), 0xff8a5c, [0, 0.17, 0]), t(kasten(0.4, 0.02, 0.22), 0xe9edff, [0, 0.325, 0]), ...[-0.06, 0.06].map(q => t(kasten(0.3, 0.012, 0.05), AUGE, [0, 0.34, q])), t(kasten(0.05, 0.05, 0.08), DUNKEL, [0.25, 0.22, 0])]), l(augen(0.09, 0.19, 0.125, 0.052, 0.1, 7))); b.licht(l([t(torus(0.05, 0.012, 7, 3, PI), 0xfff3a0, [0, 0.12, 0.15], [0, 0, PI])]));
    b.dreht(c => c.matt([-0.06, 0.06].flatMap(q => [t(Kiste(0.25, 0.24, 0.035, 0.012), 0xe8a34f, [0, 0, q]), t(kasten(0.19, 0.18, 0.04), 0xffe3a8, [0, -0.005, q])])), [x, y + 0.3, w], (o, T) => { const u = umlauf(T - AN + 1, 3.4) / 3.4, h = u > 0.5 ? Math.sin((u - 0.5) * 2 * PI) : 0; o.position.set(x, y + 0.27 + h * 0.55, w); o.rotation.set(h * 0.5, 0.35, h * 0.35); });
  }
  // 10 Riesenhamster im Rad: Er treibt jetzt alles an
  if (rad) {
    const cy = 0.92, r = 0.68; b.matt([-1, 1].map(q => stab([q * 0.46, 0.16, -0.26], [0, cy, -0.26], 0.045, STAHL, 5))); b.licht(stab([0, cy + r, -0.1], [0, Y - G, 0], 0.05, GRUEN, 6));
    b.dreht(c => { c.matt([-0.22, 0.2].map(w => t(torus(r, 0.04, 24, 3), 0xffc928, [0, 0, w])), reihe(16, i => { const a = i / 16 * 2 * PI; return t(flach(0.09, 0.42).rotateX(PI / 2), i % 2 ? 0xff5fb0 : 0xffffff, [Math.cos(a) * r, Math.sin(a) * r, -0.01], [0, 0, a + PI / 2]); }), t(scheibe(r, 18), 0x4a3fb0, [0, 0, -0.23]), reihe(5, i => { const a = i / 5 * 2 * PI; return t(flach(0.05, r), 0x9f8bff, [Math.cos(a) * r / 2, Math.sin(a) * r / 2, -0.22], [0, 0, a - PI / 2]); })); }, [0, cy, 0], (o, T) => { o.rotation.z = T * 3; });
    b.dreht(c => {
      c.matt(t(ball(0.31, 10, 7), m => m.y < -0.1 ? 0xfff3df : HAMSTER, [-0.13, -0.01, 0], [0, 0, 0], [1.15, 0.92, 0.88]), t(ball(0.06, 6, 4), 0xfff3df, [-0.49, 0.02, 0]));
      c.dreht(k => k.matt(t(ball(0.27, 11, 7), m => m.z > 0.1 && m.y < -0.01 ? 0xfff3df : HAMSTER, [0, 0, 0], [0, 0, 0], [1.08, 0.93, 0.92]), [-1, 1].flatMap(q => [t(Kugel(0.09, 0), HAMSTER, [q * 0.19, 0.22, -0.03]), t(scheibe(0.056, 7), ROSA, [q * 0.19, 0.225, 0.052]), t(ball(0.09, 7, 4), 0xfff3df, [q * 0.085, -0.085, 0.185]), t(scheibe(0.04, 6), 0xff8fa8, [q * 0.2, -0.055, 0.19], [0, q * 0.7, 0])]), augen(0.1, 0.055, 0.185, 0.07, 0.05, 8), t(ball(0.036, 6, 4), 0xff5f8f, [0, -0.03, 0.27]), t(kasten(0.075, 0.075, 0.02), 0xffffff, [0, -0.15, 0.235]), t(offen(0.215, 0.255, 0.075, 11), ROT, [0, 0.145, 0], [0, 0, 0], [1.05, 1, 0.95])), [0.2, 0.19, 0.17], (o, T) => { o.rotation.set(-0.12, 0.12 + Math.sin(T * 1.1) * 0.16, Math.sin(T * 5.5) * 0.05); o.scale.setScalar(1.14); });
      for (const g of [0, 1]) c.dreht(k => k.matt([[0.13, g ? 0.14 : -0.12], [-0.32, g ? -0.12 : 0.14]].flatMap(([x, w]) => [stab([x, -0.12, w], [x + 0.02, -0.38, w], 0.06, HAMSTER, 5, 0.05), t(Kugel(0.065, 0), ROSA, [x + 0.05, -0.39, w], [0, 0, 0], [1.4, 0.7, 1])])), [0, 0, 0], (o, T) => { const q = T * 11 + g * PI; o.position.set(Math.cos(q) * 0.1, Math.max(0, Math.sin(q)) * 0.09, 0); });
    }, [0, cy - 0.17, 0.02], (o, T) => { o.position.y = cy - 0.16 + Math.abs(Math.sin(T * 11)) * 0.03; o.rotation.z = Math.sin(T * 5.5) * 0.05; o.scale.setScalar(1.12); });
  }
});

// ---------- Lichtkanone ----------
const FARBRAD = [0xff4f5e, 0xffa02e, 0xffe14d, 0x4fe08a, 0x3fa8ff, 0xb45cff];
// Ein Strahl: außen farbiges Glas, innen ein heller Schein, nach oben immer breiter
const strahl = (b, von, bis, r0, r1, f, ort = [0, 0, 0], dreh = [0, 0, 0]) => { const d = bis - von, l = x => bewege(x, ort, dreh); b.glas(l([t(offen(r1, r0, d, 10), f, [0, von + d / 2, 0]), t(offen(r1 * 0.96, r0 * 0.96, d, 10), f, [0, von + d / 2, 0])])); b.schein(l([t(offen(r1 * 0.55, r0 * 0.7, d, 8), mische(f, 0xffffff, 0.15), [0, von + d / 2, 0])])); };
export const Lichtkanone = richte(81, (b, s) => {
  const huhn = s >= 10, trompete = s >= 2, M = trompete ? 0.78 : 0.42, FUSS = 0.36, weit = s >= 6 ? 0.2 : 0.42, schwenk = T => Math.sin(T * 0.75) * weit;
  b.matt(huegel(0.66, 0.66, 0x3a3180, 0.13), t(Rohr(0.34, 0.42, 0.14, 14), 0x6a5fc4, [0, 0.16, 0]), t(torus(0.35, 0.03, 16, 4), GELB, [0, 0.23, 0], [PI / 2, 0, 0]), [-1, 1].map(q => t(Kiste(0.08, 0.34, 0.2, 0.03), WEISS, [q * 0.23, 0.36, 0])), t(Rohr(0.05, 0.05, 0.56, 8), GELB, [0, 0.46, 0], [0, 0, PI / 2])); b.licht(kreis(8, 0.4, (x, w, a, i) => t(Kugel(0.032, 0), NEON[i % 5], [x, 0.17, w])));
  // Das Rohr mit allem, was herauskommt, schwenkt hin und her
  b.dreht(c => {
    if (!trompete) { c.matt(t(Rohr(0.2, 0.13, 0.36, 11), 0x2f7bff, [0, 0.14, 0]), t(torus(0.2, 0.03, 12, 4), GELB, [0, 0.32, 0], [PI / 2, 0, 0])); c.licht(t(scheibe(0.18, 11), 0xfffbe0, [0, 0.325, 0], [-PI / 2, 0, 0])); }
    else { c.glanz(t(Dreh([[0.07, -0.2], [0.085, 0.1], [0.1, 0.36], [0.16, 0.56], [0.28, 0.7], [0.36, 0.76]], 14), 0xffc42e), t(torus(0.36, 0.025, 16, 4), 0xffe38a, [0, 0.76, 0], [PI / 2, 0, 0]), t(torus(0.13, 0.03, 12, 4), 0xffb020, [0.17, 0.14, 0], [0, 0, 0], [0.9, 1.5, 1]), [0, 1, 2].map(i => t(Rohr(0.035, 0.035, 0.14, 7), 0xffe38a, [-0.12, 0.02 + i * 0.12, 0.05], [0, 0, PI / 2])), t(Rohr(0.09, 0.05, 0.1, 9), 0xffe38a, [0, -0.24, 0])); c.matt([0, 1, 2].map(i => t(ball(0.04, 6, 4), ROT, [-0.2, 0.02 + i * 0.12, 0.05]))); c.licht(t(scheibe(0.25, 12), 0xfffbe0, [0, 0.67, 0], [-PI / 2, 0, 0])); }
    // Strahlen: erst einer, ab 3 wechselt er mit dem Farbrad die Farbe, ab 5 sind es fünf auf einmal
    const ende = 2.05; if (s < 3) strahl(c, M - 0.1, ende, s < 2 ? 0.17 : 0.22, s < 2 ? 0.34 : 0.4, 0xffd23f);
    else if (s < 5) for (const g of [0, 1, 2]) c.dreht(k => strahl(k, M - 0.1, ende, 0.22, 0.42, FARBRAD[g * 2]), [0, 0, 0], (o, T) => { o.visible = Math.floor(T * 0.8) % 3 === g; });
    else c.dreht(k => { for (const i of [-2, -1, 0, 1, 2]) strahl(k, 0, s >= 6 ? 0.95 : 1.3, 0.08, s >= 6 ? 0.16 : 0.2, [0xff1f6b, 0xff8a0f, 0xffe01a, 0x1fe07a, 0x1f8cff][i + 2], [i * 0.1, M - 0.08, 0], [0, 0, -i * 0.36]); }, [0, 0, 0], (o, T) => { o.scale.y = 1 + Math.sin(T * 2.4) * 0.04; });
    // 3 Drehendes Farbrad an der Seite des Trichters
    if (s >= 3) c.dreht(k => k.licht(FARBRAD.map((f, i) => t(new THREE.CircleGeometry(0.25, 4, i / 6 * 2 * PI, PI / 3), f)), t(torus(0.25, 0.022, 18, 3), 0xffffff), t(scheibe(0.05, 8), 0xffffff, [0, 0, 0.01])), [0.05, 0.3, 0.3], (o, T) => { o.rotation.set(-0.25, 0, -T * 1.6); });
  }, [0, FUSS + 0.1, 0], (o, T) => { o.rotation.set(0.1, 0, schwenk(T)); });
  // 4 Seifenblasen
  if (s >= 4) for (const g of [0, 1, 2]) b.dreht(c => { for (let i = 0; i < 4; i++) { const r = 0.07 + (i * 7 % 4) * 0.022, p = [Math.sin(i * 2.4 + g) * 0.45, i * 0.17, Math.cos(i * 2.4 + g) * 0.28 + 0.1]; c.glas(t(ball(r, 9, 6), [0xffb8f0, 0x9fe8ff, 0xfff3a0, 0xb8ffd8][i], p)); c.licht(t(scheibe(r * 0.24, 5), 0xffffff, [p[0] - r * 0.4, p[1] + r * 0.45, p[2] + r * 0.82])); } }, [0, 1.2, 0], (o, T) => { const u = umlauf(T * 0.2 + g / 3); o.position.set(schwenk(T) * -0.4 + Math.sin(u * 6 + g) * 0.1, 0.95 + u * 1.15, 0.15); const k = Math.min(1, u * 5, (1 - u) * 6); o.scale.set((0.35 + u * 0.75) * k + 0.001, k + 0.001, (0.35 + u * 0.75) * k + 0.001); });
  // 6 Grinsen am Himmel
  if (s >= 6) { const y = huhn ? 1.78 : 2.02, grinsen = (b, oben, unten, f, z) => { const g = new THREE.Shape(); g.moveTo(-b, 0.14); g.quadraticCurveTo(0, unten, b, 0.14); g.quadraticCurveTo(0, oben, -b, 0.14); return t(new THREE.ShapeGeometry(g, 9), f, [0, 0, z]); }; b.dreht(c => { c.licht(grinsen(0.54, -0.02, -0.62, 0xffffff, 0), grinsen(0.64, 0.1, -0.76, 0xff9a1f, -0.012), [-0.32, -0.16, 0, 0.16, 0.32].map(x => { const v = 1 - (x / 0.54) ** 2, a = 0.14 - 0.08 * v, e = 0.14 - 0.38 * v; return t(flach(0.024, a - e), 0xc97a1f, [x, (a + e) / 2, 0.01]); }), [-1, 1].map(q => t(torus(0.13, 0.045, 8, 3, PI), 0xff9a1f, [q * 0.27, 0.3, 0]))); }, [0, y, 0], (o, T) => { o.position.set(-schwenk(T) * 1.4, y + Math.sin(T * 1.1) * 0.04, 0.26); o.rotation.set(-0.2, 0, Math.sin(T * 0.9) * 0.1); o.scale.setScalar((huhn ? 0.82 : 1) * (1 + Math.sin(T * 2) * 0.03)); }); }
  // 7 Lichtorgel: zwei Reihen Säulen, die im Takt springen
  if (s >= 7) { for (const g of [0, 1, 2, 3]) b.dreht(c => c.licht([-1, 1].flatMap(q => [0, 1].map(k => { const i = k * 4 + g, a = 0.32 - i * 0.24, x = q * Math.cos(a) * 0.72, w = Math.sin(a) * 0.66, h = 0.4 + (i % 3) * 0.13 + i * 0.045; return t(kasten(0.115, h, 0.1), glut(FARBRAD[i % 6], mische(FARBRAD[i % 6], 0xffffff, 0.75), 0, h), [x, h / 2, w], [0, -q * a, 0]); }))), [0, 0.02, 0], (o, T) => { o.scale.y = 0.75 + Math.abs(Math.sin(T * 3.3 + g * 1.3)) * 0.5; }); b.matt([-1, 1].map(q => reihe(8, i => { const a = 0.32 - i * 0.24; return t(kasten(0.16, 0.09, 0.15), DUNKEL, [q * Math.cos(a) * 0.72, hang(0.72, 0, 0.13) + 0.02, Math.sin(a) * 0.66], [0, -q * a, 0]); }))); }
  // 8 Hase aus Schatten, links oben im Lichtkreis
  if (s >= 8) b.dreht(c => {
    c.licht(t(scheibe(0.4, 20), 0xfff3b8, [0, 0, -0.02]), t(torus(0.4, 0.025, 20, 3), 0xffffff)); const D = 0x2b1f66; c.licht(t(scheibe(0.15, 12), D, [0.03, -0.03, 0], [0, 0, 0], [1.1, 0.95, 1]), t(scheibe(0.2, 12), D, [-0.08, -0.25, 0], [0, 0, 0], [1.1, 0.6, 1]), t(scheibe(0.026, 7), 0xfff3b8, [0.09, 0.0, 0.004]), t(scheibe(0.04, 6), D, [0.19, -0.05, 0]));
    c.dreht(k => k.licht(t(scheibe(0.055, 9), D, [0, 0.14, 0], [0, 0, 0], [1, 2.9, 1])), [-0.02, 0.05, 0.002], (o, T) => { o.rotation.z = 0.12 + Math.sin(T * 1.9) * 0.12; }); c.dreht(k => k.licht(t(scheibe(0.055, 9), D, [0, 0.13, 0], [0, 0, 0], [1, 2.7, 1])), [0.07, 0.06, 0.002], (o, T) => { o.rotation.z = -0.3 - Math.max(0, Math.sin(T * 1.3)) * 0.8; });
  }, [-0.78, 1.42, 0.1], (o, T) => { o.position.y = 1.42 + Math.sin(T * 1.2) * 0.03; o.rotation.set(-0.2, 0.15, Math.sin(T * 0.8) * 0.05); });
  // 9 Sterne zum Anknipsen: Ein Küken zieht an der Schnur
  if (s >= 9) {
    const S = [[-0.5, 2.36, 0], [0.06, 2.62, 1], [0.6, 2.34, 2], [0.92, 1.86, 3]].map(q => huhn ? [q[0] * 1.12, q[1] + (q[3] === 1 ? 0.32 : 0.12), q[3]] : q);
    b.matt(S.map(([x, y]) => [t(Stern(), 0x6f66b8, [x, y, -0.02], [0, 0, 0], [0.17, 0.17, 0.12]), stab([x, y - 0.12, 0], [x, y - 0.42, 0], 0.01, 0xffffff, 3), t(Kugel(0.034, 0), ROT, [x, y - 0.44, 0])]));
    for (const [x, y, i] of S) b.dreht(c => c.licht(t(Stern(), 0xffe95a, [0, 0, 0], [0, 0, 0], [0.2, 0.2, 0.16])), [x, y, 0], (o, T) => { const u = umlauf(T - AN + 5 - i * 1.1, 8); o.visible = u > 1 && u < 6.5; o.scale.setScalar(u < 1.4 ? 1 + Math.sin((u - 1) * 7.8) * 0.4 : 1); });
    b.dreht(c => c.matt(bewege(wicht(0xffe06a), [0, 0, 0], [0, -0.3, 0], 0.17), t(ball(0.13, 8, 5), 0xffffff, [0, -0.03, 0], [0, 0, 0], [1.5, 0.6, 1.1])), [0.92, 1.1, 0.06], (o, T) => { const u = umlauf(T - AN + 5, 8), i = Math.min(3, Math.floor(u / 1.1)), v = weich(0, 0.7, (u % 1.1) / 1.1), a = S[Math.max(0, i - 1)], e = S[i], k = u < 4.4 ? 1 : 1; o.position.set((a[0] + (e[0] - a[0]) * v + 0.07) * k, a[1] + (e[1] - a[1]) * v - 0.72 - Math.max(0, Math.sin(u * 5.7)) * 0.05, 0.1); });
  }
  // 10 Fliegendes Lichthuhn kommt aus dem Strahl und kreist darüber
  if (huhn) b.dreht(c => {
    c.licht(t(ball(0.27, 11, 7), glut(0xffb84a, 0xfffbe0, -0.24, 0.18), [0, 0, 0], [0, 0, 0], [1.25, 0.95, 0.9]), t(ball(0.17, 10, 6), glut(0xffd23f, 0xffffff, 0.05, 0.36), [0.3, 0.22, 0]), t(tuete(0.055, 0.14, 4), ORANGE, [0.5, 0.2, 0], [0, 0, -PI / 2]), [0, 1, 2].map(i => t(ball(0.055, 6, 4), 0xff4f6a, [0.23 + i * 0.075, 0.4 - Math.abs(i - 1) * 0.025, 0])), t(ball(0.04, 6, 4), 0xff4f6a, [0.44, 0.1, 0]), [-1, 1].flatMap(q => [t(scheibe(0.034, 8), AUGE, [0.385, 0.255, q * 0.147], [0, q > 0 ? 0.45 : PI - 0.45, 0])]), [-1, 0, 1].map(i => t(tuete(0.085, 0.36, 4), [0xff5fc0, 0x5de8ff, 0xffe14d][i + 1], [-0.42, 0.1 + i * 0.09, i * 0.05], [0, 0, 1.15 - i * 0.3], [1, 1, 0.5])));
    for (const q of [-1, 1]) c.dreht(k => k.licht([0, 1, 2].map(i => t(tuete(0.13, 0.5, 4), [0x5de8ff, 0xffffff, 0xff8fd8][i], [0.02 - i * 0.13, 0, q * 0.27], [q * PI / 2, 0, 0], [1, 1, 0.35]))), [0.02, 0.06, q * 0.17], (o, T) => { o.rotation.x = -q * (0.35 + Math.sin(T * 6) * 0.65); });
  }, [0, 2.45, 0.2], (o, T) => { const a = (T - AN) * 0.8 - 0.6; o.position.set(Math.sin(a) * 0.38, 2.5 + Math.sin(a * 2) * 0.1, 0.24 + Math.cos(a) * 0.12); o.rotation.set(0.15, Math.cos(a) >= 0 ? -0.35 : PI + 0.35, Math.cos(a) * 0.12 * Math.sign(Math.cos(a) || 1)); o.scale.setScalar(1.25); });
});
