// Zeitalter 1, Grauer Brocken: Solarfeld, Mine, Kuppel, Rover.
// Jeder Bau ist eine Funktion (b, s): b ist der Bausatz, s die Ausbaustufe 1 bis 10. Maße: siehe bauten.js
import { THREE, z, neueSaat, V, PI, t, Kiste, Kugel, Rohr, Kegel, Reif, Schlauch, bewege, baumB, blume, kuekenKlein, hoehe } from '../bausteine.js';
import { kasten, KRISTALL } from '../grundlagen.js';
import { kristall } from '../boden.js';
import { AN, grosskreis, stelleAuf } from '../bausatz.js';
import { weich } from '../huhn.js';

const BLAU = 0x2f6fe0, RAND = 0xd8ecff, GELB = 0xffc928, HOLZ = 0x9a6238, WEISS = 0xf4f6ff, ROT = 0xe8344e, DUNKEL = 0x3a3478;
const kreis = (n, r, f, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * 6.283; return f(Math.cos(a) * r, Math.sin(a) * r, a, i); }).flat();
const halbkugel = (r, n = 18, m = 7) => new THREE.SphereGeometry(r, n, m, 0, 6.2832, 0, PI / 2);

// ---------- Solarfeld ----------
const platte = (b, h) => [t(kasten(b, 0.05, h), BLAU), ...[-0.5, 0.5].map(q => t(kasten(b + 0.05, 0.07, 0.045), RAND, [0, 0, q * h])), ...[-0.5, 0, 0.5].map(q => t(kasten(0.045, 0.07, h + 0.05), RAND, [q * b, 0, 0]))];
const solarblume = g => bewege([t(Rohr(0.05, 0.07, 0.8, 6), 0x35a05a, [0, 0.4, 0]), ...bewege([...kreis(8, 0.36, (x, y, a) => [t(kasten(0.4, 0.05, 0.22), BLAU, [0, 0, 0]).rotateY(-a).translate(x, 0, y), t(kasten(0.42, 0.03, 0.03), RAND, [0, 0.03, 0]).rotateY(-a).translate(x, 0, y)]), t(Rohr(0.17, 0.17, 0.1, 8), GELB, [0, 0.03, 0])], [0, 0.86, 0.04], [0.85, 0, 0])], [0, 0, 0], [0, 0, 0], g);
export const Solarfeld = (b, s) => {
  if (s === 1) { b.matt(t(Rohr(0.06, 0.08, 0.5, 6), 0xc9d2ee, [0, 0.25, 0]), bewege(platte(1.05, 0.72), [0, 0.6, 0], [0.55, 0, 0])); return; }
  const feld = c => { for (const [x, y] of [[-0.29, -0.2], [0.29, -0.2], [-0.29, 0.27], [0.29, 0.27]]) c.matt(t(Rohr(0.03, 0.03, 0.34, 5), 0xc9d2ee, [x, 0.17, y]), bewege(platte(0.5, 0.36), [x, 0.4, y], [0.55, 0, 0])); };
  if (s === 2) { b.matt(t(Rohr(0.62, 0.66, 0.05, 16), 0x5a5784, [0, 0.02, 0])); feld(b); return; }
  // Ab Stufe 3 steht alles auf dem gelben Drehteller
  b.matt(t(Rohr(0.66, 0.7, 0.08, 22), 0x5a5784, [0, 0.03, 0]));
  b.dreht(c => {
    c.matt(t(Rohr(0.6, 0.6, 0.12, 22), GELB, [0, 0.1, 0]), kreis(8, 0.6, (x, y) => t(Kugel(0.055, 0), 0xff7a2f, [x, 0.12, y])));
    if (s === 3) { const f = { matt: (...x) => c.matt(...x.map(l => bewege([l].flat(), [0, 0.15, 0]))) }; feld(f); }
    if (s >= 4) c.matt(bewege(solarblume(s >= 6 ? 1.15 : 1.25), [0, 0.14, s >= 6 ? 0 : -0.1]));
    if (s >= 6) c.matt(kreis(6, 0.44, (x, y) => bewege(solarblume(0.52), [x, 0.15, y])));
  }, [0, 0, 0], (o, T) => { o.rotation.y = Math.sin(T * 0.5) * 0.55; });
  if (s >= 5) { b.matt(t(Rohr(0.15, 0.15, 0.42, 12), 0xdfe6ff, [0.6, 0.24, 0.42]), t(Rohr(0.07, 0.07, 0.08, 10), GELB, [0.6, 0.49, 0.42])); b.licht(...[0, 1, 2].map(i => t(Rohr(0.158, 0.158, 0.075, 12), 0x5dff8f, [0.6, 0.12 + i * 0.12, 0.42]))); }
  if (s >= 7) b.glanz(kreis(12, 0.86, (x, y, a) => bewege([t(kasten(0.05, 0.36, 0.3), 0xe8f7ff), t(kasten(0.04, 0.42, 0.36), 0x8fb6e8, [0.03, 0, 0])], [x, 0.26, y], [0, -a, 0.35]), 0.26));
  if (s >= 8) { const h = 2.0; b.matt(t(Rohr(0.09, 0.17, h, 8), WEISS, [0, h / 2, -0.12]), ...[0.6, 1.1, 1.6].map(y => t(Reif(0.16, 0.035, 14), 0xff7a2f, [0, y, -0.12], [PI / 2, 0, 0]))); b.licht(t(Kugel(0.26, 2), 0xfff0a0, [0, h + 0.18, -0.12]), kreis(8, 0.42, (x, y, a) => t(Kegel(0.05, 0.22, 4), 0xffd23f, [x * 0.95, h + 0.18 + y * 0.95, -0.12], [0, 0, a - PI / 2]))); }
  // Ein Spiegelei aus Spiegeln, das nach vorne in die Sonne schaut
  if (s >= 9) b.dreht(c => { const rand = Array.from({ length: 13 }, (_, i) => { const a = i / 13 * 6.283, r = 0.62 + 0.13 * Math.sin(a * 3 + 1); return t(Rohr(0.2, 0.26, 0.1, 8), 0xffffff, [Math.cos(a) * r, 0, Math.sin(a) * r]); }); c.glanz(t(Rohr(0.72, 0.72, 0.1, 20), 0xffffff), rand); c.glanz(t(halbkugel(0.34), 0xffb81f, [0.05, 0.04, 0], [0, 0, 0], [1, 0.72, 1])); }, [0, 1.15, 0.62], (o, T) => { o.rotation.set(1.0 + Math.sin(T * 0.9) * 0.12, 0, Math.sin(T * 0.6) * 0.1); });
  // Zwei blaue Flügel, größer als der Planet
  if (s >= 10) for (const q of [-1, 1]) b.kreist(c => { for (let i = 0; i < 3; i++) c.matt(bewege(platte(0.84, 1.9 - i * 0.22), [q * (0.56 + i * 0.92), 0, 0], [PI / 2, 0, 0])); c.matt(t(Rohr(0.07, 0.07, 2.8, 8), GELB, [q * 1.4, 0, -0.06], [0, 0, PI / 2])); }, (o, T) => { o.position.set(q * 2.75, 0.9, -0.5); o.rotation.set(-0.12, q * -0.18, q * (0.16 + Math.sin(T * 1.7) * 0.13)); });
};

// ---------- Mine ----------
export const maulwurf = (g = 1) => bewege([t(Kugel(0.3, 2), 0x6b4a3a, [0, 0.24, 0], [0, 0, 0], [1, 1.1, 1]), t(Kegel(0.13, 0.26, 8), 0x8a6350, [0, 0.27, 0.32], [PI / 2, 0, 0]), t(Kugel(0.07, 1), 0xff8fa8, [0, 0.27, 0.46]), ...[-1, 1].flatMap(q => [t(Kugel(0.05, 1), 0xffffff, [q * 0.11, 0.42, 0.23]), t(Kugel(0.028, 1), 0x1b1740, [q * 0.11, 0.42, 0.275]), t(Kugel(0.12, 1), 0xff9fb0, [q * 0.28, 0.12, 0.17], [0, 0, 0], [1, 0.6, 1.2])]), t(halbkugel(0.25, 12, 5), GELB, [0, 0.42, -0.02], [-0.15, 0, 0]), t(Rohr(0.31, 0.31, 0.03, 14), GELB, [0, 0.42, 0], [-0.15, 0, 0])], [0, 0, 0], [0, 0, 0], g);
const BERG = [t(Kegel(0.72, 1.05, 8), 0x8d7a86, [0, 0.46, -0.16], [0, 0.4, 0], [1, 1, 1], 0.07), t(Kegel(0.4, 0.62, 7), 0x7c6b7a, [-0.44, 0.27, -0.08], [0, 0.2, 0], [1, 1, 1], 0.07), t(Kegel(0.36, 0.5, 7), 0x9a8894, [0.44, 0.22, -0.02], [0, 0.9, 0], [1, 1, 1], 0.07), t(Kegel(0.3, 0.3, 8), 0xe9e4f2, [0, 0.86, -0.16], [0, 0.4, 0])];
export const Mine = (b, s) => {
  b.matt(BERG, t(kasten(0.4, 0.46, 0.12), 0x1f1a38, [0, 0.24, 0.42]), ...[-0.24, 0.24].map(x => t(kasten(0.1, 0.56, 0.16), HOLZ, [x, 0.28, 0.46])), t(kasten(0.66, 0.11, 0.18), 0xb9743f, [0, 0.58, 0.46]), t(Kegel(0.42, 0.3, 4), 0x8d7a86, [0, 0.5, 0.3], [0, PI / 4, 0]));
  if (s === 1) b.matt(t(kasten(0.3, 0.13, 0.04), GELB, [0, 0.74, 0.5]));
  if (s >= 2) {
    b.matt(...[0, 1, 2, 3, 4].map(i => t(kasten(0.42, 0.04, 0.08), HOLZ, [0, 0.02, 0.52 + i * 0.15])), ...[-0.12, 0.12].map(x => t(kasten(0.04, 0.06, 0.78), 0xe8eeff, [x, 0.06, 0.84])));
    const lore = voll => c => { c.matt(t(kasten(0.34, 0.2, 0.36), voll ? 0xff7a2f : 0xd9683a, [0, 0.2, 0]), t(kasten(0.4, 0.05, 0.42), 0x5e3620, [0, 0.31, 0]), ...[-0.13, 0.13].flatMap(x => [-0.12, 0.12].map(y => t(Rohr(0.06, 0.06, 0.05, 8), 0x2b2f55, [x, 0.08, y], [0, 0, PI / 2])))); if (voll) c.glanz(...[0, 1, 2, 3, 4].map(i => t(new THREE.OctahedronGeometry(0.12), KRISTALL[i % 4], [(i % 3 - 1) * 0.1, 0.38 + (i % 2) * 0.06, ((i >> 1) - 1) * 0.1], [i, i, 0]))); };
    // Voll heraus, leer hinein
    b.dreht(lore(true), [0, 0.02, 0.5], (o, T) => { const u = (T * 0.28) % 1; o.visible = u < 0.5; o.position.z = 0.45 + weich(0, 0.42, u) * 0.68; });
    b.dreht(lore(false), [0, 0.02, 0.5], (o, T) => { const u = (T * 0.28) % 1; o.visible = u >= 0.5; o.position.z = 1.13 - weich(0.56, 0.98, u) * 0.68; });
  }
  if (s >= 3) { const l = [[-0.36, 0.42, 0.52], [0.36, 0.42, 0.52], [-0.33, 0.24, 0.95], [0.33, 0.24, 0.95]]; b.matt(...l.map(([x, y, w]) => t(Rohr(0.025, 0.03, y, 5), 0x3a3478, [x, y / 2, w]))); b.licht(...l.map(([x, y, w]) => t(Kugel(0.09, 1), 0xffe27a, [x, y + 0.06, w]))); }
  if (s >= 4) {
    b.matt(...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) => t(Rohr(0.03, 0.04, 1.15, 5), ROT, [x * 0.16, 1.1, -0.16 + y * 0.16], [-y * 0.12, 0, x * 0.12])), t(kasten(0.36, 0.08, 0.36), 0xb02540, [0, 1.62, -0.16]), t(Kegel(0.32, 0.2, 4), WEISS, [0, 1.98, -0.16], [0, PI / 4, 0]));
    b.dreht(c => c.matt(t(Reif(0.17, 0.035, 14), GELB), ...[0, 1, 2].map(i => t(kasten(0.32, 0.03, 0.03), GELB).rotateZ(i * 1.047))), [0, 1.78, -0.16], (o, T) => { o.rotation.z = -T * 2.6; });
  }
  if (s >= 5 && s < 10) b.dreht(c => { c.matt(maulwurf(0.85)); c.licht(t(Kugel(0.08, 1), 0xfff3a0, [0, 0.5, 0.2])); }, [-0.62, 0, 0.6], (o, T) => { const u = (T * 0.4) % 1; o.position.y = -0.42 * (1 - weich(0, 0.12, u)) - 0.42 * weich(0.82, 0.95, u); o.rotation.y = 0.3 + Math.sin(T * 2) * 0.4; });
  if (s >= 5) b.matt(t(Kugel(0.27, 1), 0x7a5a48, [-0.62, 0.0, 0.6], [0, 0, 0], [1.3, 0.35, 1.2], 0.08));
  if (s >= 6) b.glanz(...[[0.62, 0.62, 0.95], [0.82, 0.42, 0.7], [0.45, 0.8, 0.6]].map(([x, w, g], i) => bewege(kristall(KRISTALL[i], 0.62 * g), [x, 0, w])));
  if (s >= 7) { b.matt(t(kasten(0.34, 0.22, 0.3), GELB, [0.74, 0.34, 0.02]), t(kasten(0.4, 0.12, 0.34), DUNKEL, [0.74, 0.17, 0.02]), t(kasten(0.6, 0.07, 0.09), 0xffa51f, [0.98, 0.58, 0.1], [0, -0.3, 0.55])); b.dreht(c => c.matt(t(Reif(0.27, 0.05, 16), ROT), t(Rohr(0.07, 0.07, 0.12, 8), WEISS, [0, 0, 0], [PI / 2, 0, 0]), kreis(8, 0.29, (x, y, a) => t(kasten(0.13, 0.1, 0.16), WEISS, [x, y, 0], [0, 0, 0]).rotateZ(0))), [1.2, 0.72, 0.18], (o, T) => { o.rotation.z = -T * 2.2; }); }
  if (s >= 8) b.licht(...[[-0.2, 0.62, 0.2, 0.5], [0.22, 0.66, 0.16, -0.5], [-0.38, 0.38, 0.22, 0.7], [0.4, 0.36, 0.26, -0.7], [0.02, 0.82, 0.05, 0]].map(([x, y, w, d], i) => t(kasten(0.07, 0.42, 0.05), [0x5ce1ff, 0xff7ad0][i % 2], [x, y, w], [-0.55, 0, d])));
  if (s === 9) b.glanz(t(new THREE.CylinderGeometry(0.34, 0.42, 1.5, 6), 0x5ce1ff, [-0.05, 1.7, -0.45], [0, 0, 0.12], [1, 1, 1], 0.08), t(Kegel(0.34, 0.55, 6), 0xe6fbff, [-0.17, 2.7, -0.45], [0, 0, 0.12]));
  if (s >= 10) { b.glanz(t(new THREE.CylinderGeometry(0.3, 0.38, 1.3, 6), 0x5ce1ff, [-0.55, 0.9, -0.5], [0, 0, 0.35], [1, 1, 1], 0.08), t(Kegel(0.3, 0.5, 6), 0xe6fbff, [-0.86, 1.72, -0.5], [0, 0, 0.35])); b.dreht(c => { c.matt(maulwurf(2.7)); c.licht(t(Kugel(0.2, 1), 0xfff3a0, [0, 1.62, 0.5])); }, [0.1, 1.05, -0.2], (o, T) => { o.position.y = 1.05 + Math.max(0, Math.sin(T * 1.4)) * 0.22; o.rotation.set(0.12, Math.sin(T * 0.9) * 0.4, Math.sin(T * 1.3) * 0.06); }); }
};

// ---------- Kuppel ----------
const GLAS = 0x9fe4ff, dom = (r, f = GLAS, sockel = WEISS, ring = GELB) => { const n = r > 0.5 ? 20 : r > 0.3 ? 14 : 10; return { m: [t(Rohr(r * 1.06, r * 1.12, 0.12, n), sockel, [0, 0.06, 0]), t(new THREE.TorusGeometry(r, 0.045, 4, n), ring, [0, 0.14, 0], [PI / 2, 0, 0])], g: [t(halbkugel(r, n, r > 0.5 ? 7 : 4), f, [0, 0.13, 0])] }; };
const setz = (b, d, ort, sk = 1) => { b.matt(bewege(d.m, ort, [0, 0, 0], sk)); b.glas(bewege(d.g, ort, [0, 0, 0], sk)); };
const wiese = (r, f = 0x6fcf5a) => t(Rohr(r * 0.95, r * 0.95, 0.05, 18), f, [0, 0.14, 0]);
const fisch = f => [t(Kugel(0.1, 1), f, [0, 0, 0], [0, 0, 0], [1.4, 0.9, 0.55]), t(Kegel(0.08, 0.12, 4), 0xffffff, [-0.17, 0, 0], [0, 0, -PI / 2], [1, 1, 0.4])];
const stehlampe = [t(Rohr(0.02, 0.02, 0.5, 5), 0x5e3620, [0, 0.25, 0]), t(Rohr(0.11, 0.12, 0.03, 10), 0x5e3620, [0, 0.02, 0])], schirm = [t(Rohr(0.1, 0.2, 0.2, 12), 0xffd23f, [0, 0.56, 0]), t(Reif(0.2, 0.02, 14), 0xff7a2f, [0, 0.46, 0], [PI / 2, 0, 0])];
const buntesGlas = (r, y = 0.13) => Array.from({ length: 10 }, (_, i) => t(new THREE.SphereGeometry(r, 3, 7, i / 10 * 6.2832, 0.6283, 0, PI / 2), [0xff4f8b, 0xffc928, 0x35c27a, 0x3f8cff, 0x9b5cff][i % 5], [0, y, 0]));
export const Kuppel = (b, s) => {
  const r = s >= 10 ? 0.92 : 0.58, gross = dom(r); b.matt(gross.m, wiese(r)); if (s >= 7) { b.glas(buntesGlas(r)); b.matt(...Array.from({ length: 5 }, (_, i) => t(new THREE.TorusGeometry(r * 1.005, 0.02, 4, 14, PI), GELB, [0, 0.13, 0], [0, i * PI / 5, 0]))); } else b.glas(gross.g);
  if (s === 1) b.matt(...[[0.2, 0.2, 0xff6fae], [-0.22, 0.12, 0xffffff], [0.02, -0.2, 0xffc928]].map(([x, w, f]) => bewege(blume(f), [x, 0.15, w], [0, 0, 0], 0.34)));
  if (s >= 2 && s < 10) b.matt(bewege(baumB, [s >= 3 ? -0.18 : 0, 0.15, -0.08], [0, 0, 0], 0.3), bewege(blume(0xff6fae), [0.05, 0.15, 0.32], [0, 0, 0], 0.26));
  if (s >= 3 && s < 10) { b.matt(bewege(stehlampe, [0.2, 0.15, 0.08])); b.licht(bewege(schirm, [0.2, 0.15, 0.08])); }
  if (s >= 4) { const o = [-0.72, 0, 0.42], d = dom(0.36, s >= 5 ? 0x4fb8ff : GLAS); setz(b, d, o); if (s === 4) b.matt(bewege([wiese(0.36), ...bewege(blume(0xffc928), [0, 0.15, 0], [0, 0, 0], 0.34)], o)); else { b.matt(bewege([wiese(0.36, 0xf6dc93)], o)); b.dreht(c => c.matt(...[0, 1, 2].map(i => bewege(fisch([0xff9a2f, 0xff5fb0, 0xffe14d][i]), [Math.cos(i * 2.094) * 0.2, 0.22 + i * 0.05, Math.sin(i * 2.094) * 0.2], [0, -i * 2.094 - PI / 2, 0]))), o, (q, T) => { q.rotation.y = -T * 1.3; }); } }
  if (s >= 6) { const o = [0.74, 0, 0.4], d = dom(0.36, 0xd8f2ff, ROT, 0xffffff); setz(b, d, o); b.matt(bewege([wiese(0.36, 0xffffff), t(Kugel(0.1, 1), 0xffffff, [0, 0.24, 0]), t(Kugel(0.07, 1), 0xffffff, [0, 0.38, 0]), t(Kegel(0.02, 0.1, 5), 0xff8f1f, [0, 0.38, 0.09], [PI / 2, 0, 0]), t(Rohr(0.06, 0.06, 0.07, 8), DUNKEL, [0, 0.46, 0])], o)); b.dreht(c => c.licht(...Array.from({ length: 16 }, (_, i) => t(Kugel(0.022, 0), 0xffffff, [Math.cos(i * 2.4) * (0.1 + (i % 4) * 0.055), 0.18 + (i * 7 % 16) / 16 * 0.24, Math.sin(i * 2.4) * (0.1 + (i % 4) * 0.055)]))), o, (q, T) => { q.rotation.y = T * 0.9; q.position.y = Math.sin(T * 1.7) * 0.03; }); }
  if (s >= 8) { const o = [0, r + 0.04, 0]; setz(b, dom(0.33), o); b.matt(bewege([wiese(0.33), ...bewege(baumB, [0, 0.14, 0], [0, 0, 0], 0.17)], o)); if (s >= 9) { setz(b, dom(0.17), [0, r + 0.42, 0]); b.licht(t(Kugel(0.07, 1), 0xfff3a0, [0, r + 0.6, 0])); } }
  if (s >= 9) kreis(6, 1.0, (x, y, a, i) => { if (y < -0.4) return []; const o = [x * 1.02, 0, y * 1.02 + 0.1]; setz(b, dom(0.2, [0xff9bd2, 0xffe27a, 0x9affc0, 0xc3a4ff][i % 4]), o); b.matt(bewege(blume([0xff6fae, 0xffc928][i % 2]), [o[0], 0.12, o[2]], [0, 0, 0], 0.18)); return []; }, 0.5);
  // Am Ende steht der eigene Planet noch einmal im Glas
  if (s >= 10) b.dreht(c => { neueSaat(4); const k = new THREE.IcosahedronGeometry(0.42, 3); c.matt(t(k, m => { const h = hoehe(m.clone().normalize()); return h < -0.35 ? 0x35a7ee : h < -0.17 ? 0xf6dc93 : 0x7ed056; }, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0.05), ...Array.from({ length: 9 }, () => { const v = V(z() * 2 - 1, z() * 2 - 1, z() * 2 - 1).normalize().multiplyScalar(0.44); return t(Kugel(0.055, 0), 0x2fa35a, v.toArray()); })); c.glanz(t(Reif(0.62, 0.035, 34), 0xff8fd0, [0, 0, 0], [PI / 2 - 0.3, 0, 0], [1, 1, 0.4])); }, [0, 0.62, 0], (o, T) => { o.rotation.y = T * 0.8; o.position.y = 0.62 + Math.sin(T * 1.2) * 0.04; });
};

// ---------- Rover ----------
const reifen = (x, w, r, dick) => [t(Rohr(r, r, dick, 14), 0x2b2f55, [x, r, w], [PI / 2, 0, 0]), t(Rohr(r * 0.5, r * 0.5, dick * 1.15, 10), GELB, [x, r, w], [PI / 2, 0, 0])];
// Der Planet ist rund: So viel tiefer liegt der Boden, x vor oder hinter der Mitte des Rovers. Räder, Rüssel und Anhänger folgen ihm
const tiefer = x => -x * x / 6;
const rover = (s) => { const dick = s >= 3, r = dick ? 0.2 : 0.12, lang = s >= 7 ? 1.7 : 0.8, h = r + 0.12, l = [t(Kiste(lang, 0.22, 0.46, 0.07), WEISS, [0, h + 0.05, 0]), t(Kiste(0.3, 0.26, 0.4, 0.08), 0x4fd2ff, [lang / 2 - 0.26, h + 0.26, 0]), t(kasten(lang * 0.9, 0.06, 0.48), 0xff7a2f, [0, h, 0])]; const n = s >= 7 ? 4 : 3; for (let i = 0; i < n; i++) for (const w of [-0.26, 0.26]) { const x = (i / (n - 1) - 0.5) * (lang - 0.15); l.push(...bewege(reifen(x, w, r, dick ? 0.16 : 0.09), [0, tiefer(x), 0])); } l.push(t(Rohr(0.015, 0.015, 0.4, 4), 0xdfe6ff, [-lang / 2 + 0.1, h + 0.35, -0.12]), t(Kugel(0.045, 1), 0xff4040, [-lang / 2 + 0.1, h + 0.56, -0.12])); return { l, h, lang, r }; };
const WEG = grosskreis([0, -0.33, 0.944], [1, 0, 0]);
// So fährt er, im Bogenmaß: ab wo und wie schnell. mitte: Diese Stelle soll beim großen Auftritt vorn sein, bei den acht kleinen Rovern dahinter die Mitte der Reihe
const FAHRT = { ab: -0.62, tempo: 0.34, mitte: s => s === 9 ? 0.55 : 0 };
export const Rover = (b, s) => {
  const nase = Math.min(s, 9), { l, h, lang, r } = rover(nase);
  b.kreist(c => {
    c.matt(l, bewege(kuekenKlein(0.4), [lang / 2 - 0.55 - (s >= 7 ? 0.1 : 0), h + 0.1, 0], [0, PI / 2, 0], 0.17));
    if (s >= 2) { c.licht(...[-0.14, 0.14].map(w => t(Kugel(0.075, 1), 0xfff3a0, [lang / 2 + 0.02, h + 0.06, w]))); c.glas(...[-0.14, 0.14].map(w => t(new THREE.ConeGeometry(0.2, 0.8, 10, 1, true), 0xfff0a0, [lang / 2 + 0.42, h + 0.04, w], [0, 0, PI / 2]))); }
    const dach = s >= 8 ? 0.42 : 0;
    if (s >= 8) c.matt(t(Kiste(lang * 0.62, 0.3, 0.44, 0.06), 0xffc928, [-0.18, h + 0.34, 0]), ...[-0.35, 0, 0.35].map(x => t(kasten(0.2, 0.15, 0.46), 0x4fd2ff, [x - 0.18, h + 0.36, 0])), t(Kiste(lang * 0.66, 0.05, 0.48, 0.02), ROT, [-0.18, h + 0.51, 0]));
    if (s >= 5) { const y = h + 0.17 + dach; c.matt(t(Kiste(0.42, 0.12, 0.38, 0.05), ROT, [-0.12, y + 0.05, 0]), t(Kiste(0.12, 0.28, 0.38, 0.05), 0xc02238, [-0.32, y + 0.14, 0]), ...[-0.2, 0.2].map(w => t(Kiste(0.36, 0.18, 0.09, 0.04), 0xc02238, [-0.12, y + 0.09, w])), bewege(kuekenKlein(0.9), [-0.12, y + 0.08, 0], [0, PI / 2, 0], 0.15)); }
    if (s >= 6) { const x = lang / 2 + 0.45, y = tiefer(x); c.matt(t(Schlauch([[lang / 2 - 0.05, h + 0.3, 0], [lang / 2 + 0.22, h + 0.42, 0], [lang / 2 + 0.36, h + 0.2 + y / 2, 0], [x - 0.03, 0.12 + y, 0]], 0.07, 12), 0x35c27a), t(kasten(0.14, 0.09, 0.38), 0x238a55, [x, 0.06 + y, 0], [0, 0, -x / 3])); }
    if (s >= 4) { const x = -lang / 2 - 0.56; c.matt(bewege([t(Kiste(0.7, 0.42, 0.46, 0.12), 0xffe9b8, [0, r + 0.28, 0]), t(kasten(0.72, 0.09, 0.48), 0x3f8cff, [0, r + 0.2, 0]), t(kasten(0.2, 0.16, 0.48), 0x4fd2ff, [0.12, r + 0.36, 0]), t(kasten(0.42, 0.04, 0.05), 0x3a3478, [0.5, r + 0.08, 0]), ...reifen(0, -0.24, r * 0.9, 0.1), ...reifen(0, 0.24, r * 0.9, 0.1)], [x, tiefer(x), 0], [0, 0, -x / 3])); }
  }, (o, T) => { stelleAuf(o, WEG, FAHRT.ab + (T - AN) * FAHRT.tempo, 3.02 + Math.abs(Math.sin(T * 9)) * 0.012); });
  if (s >= 9) for (let i = 0; i < 8; i++) b.kreist(c => c.matt(bewege([t(Kiste(0.5, 0.2, 0.36, 0.07), [0xff5d8a, 0xffc928, 0x35c27a, 0x3f8cff][i % 4], [0, 0.2, 0]), t(Kiste(0.2, 0.16, 0.3, 0.06), 0xe8f7ff, [0.06, 0.36, 0]), ...[-0.17, 0.17].flatMap(x => [-0.18, 0.18].flatMap(w => reifen(x, w, 0.09, 0.08)))], [0, 0, 0], [0, 0, 0], 0.8)), (o, T) => { stelleAuf(o, WEG, FAHRT.ab - 0.73 - i * 0.2 + (T - AN) * FAHRT.tempo, 3.02 + Math.abs(Math.sin(T * 11 + i)) * 0.02); });
  // Planet auf Rädern: vier Riesenräder unten am Planeten
  if (s >= 10) for (const [x, w] of [[-2.05, 1.35], [2.05, 1.35], [-2.05, -1.35], [2.05, -1.35]]) b.kreist(c => c.matt(t(Rohr(0.95, 0.95, 0.5, 20), 0x2b2f55, [0, 0, 0], [PI / 2, 0, 0]), kreis(14, 0.95, (a, d, q) => t(kasten(0.16, 0.2, 0.54), 0x1b1d3c).rotateZ(q).translate(a, d, 0)), t(Rohr(0.55, 0.55, 0.56, 16), GELB, [0, 0, 0], [PI / 2, 0, 0]), t(Rohr(0.16, 0.16, 0.62, 10), ROT, [0, 0, 0], [PI / 2, 0, 0]), ...[0, 1, 2].map(i => t(kasten(1.0, 0.09, 0.6), 0xffe9b8).rotateZ(i * 1.047))), (o, T) => { o.position.set(x, -2.55, w); o.rotation.z = -T * 1.1; });
};
Rover.fahrt = FAHRT;
