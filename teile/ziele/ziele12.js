// Zeitalter 12 (Zwillingswelt): Spiegelwelt und Nebelmond. Regeln und Maße wie in welten/welten01.js, funde/funde01.js und funde/denkmal01.js
import { THREE, V, t, Kugel, Rohr, Kegel, Kiste, bewege, raketeTeile, flamme, PI } from '../bausteine.js';
import { kasten } from '../grundlagen.js';
import { AN } from '../bausatz.js';
import { weich } from '../huhn.js';
import { KUEKEN, NACHT, SCHNABEL, kopf, mal, punkt, scheibe, stab, wicht } from '../figuren.js';
import { rohrform, wort } from '../bauten/hilfe.js';
import { GOLD, ROT, augen, feld, laecheln, los, umlauf } from '../zutaten.js';
import { grund, welle } from '../welten/welten01.js';
import { drehe, funkelt, passt, ring, schimmer, steht, strom } from '../welten/helfer.js';

const R = 3, GLAS = 0xa3d9ff, HELLGLAS = 0xc9edff, TIEFGLAS = 0x7cc0f4, PINK = 0xff4f9a, LILA = 0x8c5ad6, TUERKIS = 0x24c0b0;
// ---------- Spiegel: schauen nach +z ----------
// Geschlossenes Rohr um einen Umriss aus [x, y]
const rahmen = (p, d, f, n = 30, k = 6, z = 0) => t(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(([x, y]) => V(x, y, z)), true), n, d, k, true), f);
const oval = (b, h, n = 22, y = 0) => mal(n, i => { const a = i / n * 6.2832; return [[Math.sin(a) * b, y + Math.cos(a) * h]]; });
const glas = (p, y0, h, z = 0) => t(feld(p), m => m.y > y0 + h * 0.3 ? HELLGLAS : m.y > y0 - h * 0.25 ? GLAS : TIEFGLAS, [0, 0, z]);
// Zwei schräge Lichtstreifen, daran erkennt man Glas sofort
const streifen = (x, y, g, z = 0.012) => [[-0.16, 0.13, 1], [0.12, 0.055, 0.8]].map(([dx, b, l]) => t(kasten(b * g, l * g, 0.004), 0xffffff, [x + dx * g, y, z], [0, 0, -0.55]));
// Was im Glas zu sehen ist, liegt flach davor
const flach = (teile, d = 0.1) => [teile].flat(9).map(g => g.clone().scale(1, 1, d));
const handspiegel = (f, h = 0.7, r = 0.34) => [stab([0, -0.1, 0], [0, h, 0], 0.075, f, 6), t(Kugel(0.12, 0), f, [0, h, 0]), ring(r, 0.08, f, [0, h + r + 0.04, 0], [0, 0, 0], 16, 5), t(scheibe(r, 16), GLAS, [0, h + r + 0.04, 0]), ...streifen(0, h + r + 0.04, r * 1.05)];

// ---------- Giraffe, schaut nach +z ----------
const FELL = 0xffcf45, FLECK = 0xb0602a;
const giraffe = () => [t(Kiste(0.44, 0.46, 0.86, 0.12), FELL, [0, 0.96, 0]), [-1, 1].flatMap(q => [-1, 1].flatMap(p => [stab([q * 0.14, 0.86, p * 0.29], [q * 0.16, 0.06, p * 0.31], 0.075, FELL, 6), t(kasten(0.17, 0.12, 0.19), FLECK, [q * 0.16, 0.05, p * 0.31 + 0.01])])), [-1, 1].flatMap(q => [[0.03, 0.22, 0.1], [0.12, -0.06, 0.115], [-0.09, 0.06, 0.08], [-0.02, -0.3, 0.1]].map(([y, z, r]) => t(scheibe(r, 6), FLECK, [q * 0.224, 0.96 + y, z], [0, q * PI / 2, 0]))), stab([0, 1.08, -0.42], [0, 0.72, -0.6], 0.035, FELL, 5), t(Kugel(0.08, 0), FLECK, [0, 0.68, -0.62])].flat(9);
const giraffenhals = () => [stab([0, -0.12, -0.03], [0, 1.2, 0.33], 0.14, FELL, 7), t(kasten(0.07, 1.15, 0.12), FLECK, [0, 0.58, 0.0], [0.27, 0, 0]), [-1, 1].flatMap(q => [[0.2, 0.07, 0.075], [0.52, 0.17, 0.085], [0.86, 0.24, 0.07]].map(([y, z, r]) => t(scheibe(r, 6), FLECK, [q * 0.137, y, z], [0, q * PI / 2, 0]))), t(Kiste(0.3, 0.3, 0.44, 0.09), FELL, [0, 1.32, 0.46], [0.12, 0, 0]), t(Kiste(0.25, 0.2, 0.26, 0.08), 0xfff0cf, [0, 1.25, 0.74], [0.12, 0, 0]), [-1, 1].flatMap(q => [t(Kugel(0.085, 1), 0xffffff, [q * 0.145, 1.4, 0.5], [0, 0, 0], [0.5, 1, 1]), t(Kugel(0.048, 0), NACHT, [q * 0.18, 1.4, 0.525], [0, 0, 0], [0.5, 1, 1]), t(Kegel(0.08, 0.24, 4), FELL, [q * 0.24, 1.44, 0.34], [0, 0, -q * 1.25]), stab([q * 0.08, 1.45, 0.36], [q * 0.09, 1.7, 0.32], 0.03, FELL, 5), t(Kugel(0.06, 0), FLECK, [q * 0.09, 1.72, 0.32]), t(Kugel(0.022, 0), NACHT, [q * 0.06, 1.3, 0.875])])].flat(9);

// ---------- Nebelmond ----------
const WOLLE = 0xf4efff, POST = 0x352c70, LICHT = 0xffd04a;
// Schaf als Gespenst: unten flattert ein Saum, keine Beine
const geisterschaf = () => [t(Kugel(0.44, 1), WOLLE, [0, 0.62, -0.05], [0, 0, 0], [1, 0.9, 1.28]), mal(10, i => { const a = i * 2.4, u = (i + 0.5) / 10, r = Math.sqrt(u) * 0.4; return t(Kugel(0.17 + los(i) * 0.06, 0), i % 3 ? 0xffffff : 0xe4dcfb, [Math.cos(a) * r, 0.94 - u * 0.3, -0.05 + Math.sin(a) * r * 1.35], [i, i * 2, 0]); }), drehe([[0.46, 0.6], [0.48, 0.3], [0.44, 0.02]], 14, m => m.y < 0.2 ? 0xc9bdf0 : 0xe4dcfb, ([r, y], a, j, k) => [Math.cos(a) * r, y + (j === 2 && k % 2 ? 0.17 : 0), Math.sin(a) * r * 1.22 - 0.05])].flat(9);
const schafskopf = () => [t(Kugel(0.27, 1), 0x6a5fb0, [0, 0, 0], [0, 0, 0], [0.9, 1.08, 1]), t(Kugel(0.17, 0), 0x8379c8, [0, -0.11, 0.17], [0, 0, 0], [1, 0.75, 0.8]), [-1, 1].flatMap(q => [t(Kugel(0.12, 0), 0x6a5fb0, [q * 0.32, 0.03, -0.03], [0, 0, -q * 0.5], [1.4, 0.55, 0.7]), t(scheibe(0.098, 10), 0xffffff, [q * 0.12, 0.09, 0.256], [-0.1, q * 0.4, 0], [1, 1.15, 1]), t(scheibe(0.05, 8), NACHT, [q * 0.115, 0.085, 0.266], [-0.1, q * 0.4, 0], [1, 1.25, 1]), t(scheibe(0.045, 5), 0xffa6d6, [q * 0.17, -0.08, 0.262], [0, q * 0.6, 0])]), mal(4, i => t(Kugel(0.14, 0), 0xffffff, [(i - 1.5) * 0.12, 0.26 + (i % 3 ? 0.05 : 0), 0.03], [i, 0, i]))].flat(9);
// Laterne mit Griff oben bei 0, sie hängt nach unten
const laterne = (c, f = LICHT) => { c.matt(ring(0.07, 0.022, POST, [0, -0.05, 0], [0, 0, 0], 8, 4), t(Kegel(0.25, 0.18, 6), POST, [0, -0.2, 0]), t(Rohr(0.2, 0.17, 0.07, 6), POST, [0, -0.69, 0]), mal(3, i => { const a = i * 2.094 + 0.52; return stab([Math.sin(a) * 0.17, -0.28, Math.cos(a) * 0.17], [Math.sin(a) * 0.16, -0.67, Math.cos(a) * 0.16], 0.022, POST, 4); })); c.licht(t(Rohr(0.165, 0.145, 0.38, 6), f, [0, -0.47, 0])); };
const lichthof = (g = 1) => [schimmer(0.72 * g, 0x8a5c18), schimmer(0.36 * g, 0x6a4a14, [0, 0, 0.004])];
// Nebel wie gemalt: lange, runde Streifen übereinander
const streif = (l, d, x = 0, y = 0, z = 0) => t(feld([...mal(7, i => { const a = PI / 2 - i * PI / 6; return [[l / 2 + Math.cos(a) * d, Math.sin(a) * d]]; }), ...mal(7, i => { const a = -PI / 2 - i * PI / 6; return [[-l / 2 + Math.cos(a) * d, Math.sin(a) * d]]; })]), 0xf5f1ff, [x, y, z]);

export const WELTEN = {
  // Der Boden ist ein Mosaik aus Spiegeln. Links und rechts dieselbe Giraffe, und im großen Spiegel kommt dir deine Rakete entgegen
  'Spiegelwelt': w => {
    const b = w.fest, TON = [0xf2faff, 0xd3ecff, 0xb4dafb, 0xdcd3ff, 0xffdff0, 0xc6e6ff];
    b.glanz(grund(v => TON[Math.floor(los(Math.round(v.x * 40) * 7 + Math.round(v.y * 40) * 131 + Math.round(v.z * 40) * 17) * 6)], v => 0.012 * welle(v, 5, 4, 6), 7, 0.02));
    // Großer Spiegel: links im Glas die Rakete, rechts davor dieselbe. Nase an Nase gibt es einen Stern
    steht(w, c => {
      const M = 1.62, H = oval(1.26, 1.3, 24, M), k = T => { const u = umlauf(T, 0.24, 0.42); return weich(0.05, 0.42, u) * (1 - weich(0.6, 0.95, u)); };
      c.licht(glas(H, M, 1.3)); c.glanz(rahmen(H, 0.15, GOLD, 36, 7), mal(12, i => { const a = i / 12 * 6.2832; return t(Kugel(0.13, 0), i % 2 ? PINK : 0xffe9a0, [Math.sin(a) * 1.4, M + Math.cos(a) * 1.44, 0.06]); }), t(Kugel(0.27, 1), PINK, [0, M + 1.6, 0.04]), [-1, 1].map(q => [t(Kugel(0.2, 0), GOLD, [q * 0.32, M + 1.5, 0.02]), stab([q * 0.7, M - 1.05, -0.02], [q * 0.98, -0.12, 0.1], 0.13, GOLD, 6), t(Kugel(0.2, 0), 0xffb21a, [q * 1.0, -0.06, 0.12])])); c.licht(streifen(-0.62, M + 0.52, 0.7), streifen(0.74, M - 0.55, 0.42));
      const rak = (a, f) => bewege(raketeTeile(a, f), [0, 0, 0], [0, 0, 0], 0.2);
      c.dreht(d => { d.matt(flach(bewege(rak(0xd6ebff, 0xd85f9c), [0, 0, 0], [0, 0, -PI / 2]))); d.licht(flach(bewege(flamme(-3.1, 0.9), [0, 0, 0], [0, 0, -PI / 2], 0.2))); }, [-0.6, M, 0.05], (o, T) => { const q = k(T); o.position.set(-0.62 - (1 - q) * 0.12, M + Math.sin(T * 2.2) * 0.05 * q, 0.05); o.scale.setScalar(0.25 + 0.72 * q); });
      c.dreht(d => { d.matt(bewege(rak(0xffffff, 0xff3f6c), [0, 0, 0], [0, 0, PI / 2])); d.licht(bewege(flamme(-3.1, 0.9), [0, 0, 0], [0, 0, PI / 2], 0.2)); }, [0.6, M, 0.5], (o, T) => { const q = k(T); o.position.set(0.66 + (1 - q) * 1.5, M + Math.sin(T * 2.2) * 0.05 + (1 - q) * 0.35, 0.5); o.rotation.z = (1 - q) * 0.22; });
      c.dreht(d => d.licht(t(feld(mal(12, i => { const a = i * PI / 6, r = i % 2 ? 0.17 : 0.42; return [[Math.sin(a) * r, Math.cos(a) * r]]; })), 0xfff08a)), [0.02, M, 0.75], (o, T) => { const u = umlauf(T, 0.24, 0.42), q = Math.max(0, 1 - Math.abs(u - 0.47) * 9); o.scale.setScalar(Math.max(0.001, q)); o.rotation.z = u * 5; });
    }, -52, 40, 0.98, 0, 0.42, 0.24);
    // Zwillingsgiraffen: Was die eine macht, macht die andere auch
    for (const q of [-1, 1]) steht(w, c => { c.matt(giraffe()); c.dreht(d => d.matt(giraffenhals()), [0, 1.08, 0.32], (o, T) => { o.rotation.x = -0.06 + Math.sin(T * 1.5) * 0.17; }); }, q * 86, 8, 0.86, -0.03, 0.3, -q * 1.4, 0.36);
    // Küken vor dem Spiegel: Es sieht einen Löwen
    steht(w, c => {
      const A = [[-0.64, 0.12], [-0.66, 0.6], [-0.65, 1.15], [-0.5, 1.6], [0, 1.84], [0.5, 1.6], [0.65, 1.15], [0.66, 0.6], [0.64, 0.12], [0, 0.06]], hops = T => Math.abs(Math.sin(T * 2.6)) * 0.13; c.licht(glas(A, 0.95, 0.9)); c.glanz(rahmen(A, 0.11, PINK, 32, 6)); c.matt([-1, 1].map(q => t(Kugel(0.16, 0), 0xffe07a, [q * 0.62, 0.04, 0.04])), t(Kugel(0.16, 1), 0xffe07a, [0, 1.92, 0.02])); c.licht(streifen(-0.4, 1.35, 0.4));
      c.dreht(d => { d.matt(flach([t(Kugel(0.36, 1), 0xf2b04a, [0, 0.36, 0], [0, 0, 0], [1, 1.1, 1]), t(feld(mal(28, i => { const a = i * PI / 14, r = i % 2 ? 0.43 : 0.56; return [[Math.sin(a) * r, 0.92 + Math.cos(a) * r]]; })), 0xd8641c, [0, 0, 0.1]), bewege(kopf(0xffd95a), [0, 0.92, 0.15], [0, 0, 0], 0.72)], 0.12)); d.glanz(flach([t(feld([[-0.24, 0], [-0.3, 0.3], [-0.12, 0.14], [0, 0.36], [0.12, 0.14], [0.3, 0.3], [0.24, 0]]), GOLD, [0, 1.26, 0.6])], 0.12)); }, [-0.02, 0.16, 0.03], (o, T) => { o.position.y = 0.16 + hops(T); });
      c.dreht(d => d.matt(bewege(wicht(KUEKEN), [0, 0, 0], [0, 0, 0], 0.48)), [0.62, 0, 0.8], (o, T) => { o.position.y = hops(T); o.rotation.y = -2.55 + Math.sin(T * 1.3) * 0.12; });
    }, -8, 6, 1.12, 0, 0.42, 0.1);
    // Handspiegel wachsen wie Blumen
    for (const [l, br, f, g, h] of [[40, 12, TUERKIS, 1.0, 0.62], [-38, -18, LILA, 0.95, 0.5], [-116, 62, PINK, 1.0, 0.8]]) steht(w, c => c.matt(handspiegel(f, h)), l, br, g, 0, 0.5);
    for (const [l, br, f, g, h] of [[52, -14, 0xffb21a, 1.0, 0.5], [20, -20, PINK, 0.95, 0.45], [100, 50, LILA, 1.0, 0.85], [-14, -32, TUERKIS, 0.9, 0.4]]) steht(w, c => c.dreht(d => d.matt(handspiegel(f, h)), [0, 0, 0], (o, T) => { o.rotation.z = Math.sin(T * 1.4 + l) * 0.09; o.rotation.y = Math.sin(T * 0.9 + l) * 0.35; }), l, br, g, 0, 0.5);
    funkelt((bau, lauf) => w.frei(bau, lauf), [[-2.7, -1.0, 2.7, 0.42], [1.2, -0.6, 3.2, 0.4], [2.3, -1.7, 2.4, 0.42], [-0.6, -1.9, 3.0, 0.4], [3.9, 0.9, 1.2, 0.34], [0.2, 2.1, 2.9, 0.32]], 0xffffff, 0.5);
    w.luft = [0xd8ecff, 0.95];
  },
  // Weiße Schwaden ziehen um den Mond. Die Laternen gehen nacheinander an und zeigen den Weg nach oben, dazwischen schweben Geisterschafe
  'Nebelmond': w => {
    const b = w.fest, F = strom([[7, 60, 3.03, 0.2], [12, 40, 3.03, 0.23], [-4, 22, 3.03, 0.27], [8, 2, 3.03, 0.32], [-8, -22, 3.03, 0.38], [2, -46, 3.03, 0.42]], 36), eben = v => weich(1.0, 2.2, F.nah(v));
    b.matt(grund((v, h) => h > 0.03 ? 0x8f87cf : h > -0.012 ? 0x7770b8 : 0x625ba2, v => (0.05 * welle(v, 4.1, 3.7, 4.6) + 0.02 * Math.sin(v.y * 12 + v.x * 6)) * eben(v), 6, 0.05), F.band(1.25, 0.0, () => 0x9d92dc, { m: 2 }), F.band(1, 0.02, (j, i) => (i + j) % 2 ? 0xe9e2ff : 0xcfc5f5, { m: 3 }));
    // Laternen am Weg, von vorn nach hinten
    const LAMPEN = [[-19, -16], [21, -2], [-19, 14], [15, 24], [-17, 38], [28, 42]], n = LAMPEN.length, geht = (T, i) => Math.max(0, 1 - Math.abs(umlauf(T, 0.4) * (n + 1.5) - i - 0.4) * 0.8);
    LAMPEN.forEach(([l, br], i) => steht(w, c => {
      const s = l < 0 ? 1 : -1; c.matt(stab([0, -0.15, 0], [0, 1.15, 0], 0.05, POST, 5), t(rohrform([[0, 1.1, 0], [s * 0.06, 1.38, 0], [s * 0.3, 1.42, 0], [s * 0.36, 1.27, 0]], 0.042, 6, 5), POST), t(Kugel(0.12, 0), POST, [0, -0.02, 0]));
      c.dreht(d => laterne(d), [s * 0.36, 1.3, 0], (o, T) => { o.rotation.z = Math.sin(T * 1.7 + i) * 0.13; o.scale.setScalar(1 + geht(T, i) * 0.22); });
      c.dreht(d => d.schein(lichthof()), [s * 0.36, 0.82, 0.2], (o, T) => { o.scale.setScalar(0.72 + geht(T, i) * 0.95 + Math.sin(T * 5 + i) * 0.03); });
    }, l, br, 0.92, 0, 0.45));
    // Geisterschafe schweben auf und ab, eines trägt eine Laterne
    [[-46, 34, 1.12, 0.9, 1], [-52, -2, 1.05, 0.5, 0], [52, 12, 1.12, -0.6, 0], [104, 52, 0.9, -0.7, 0]].forEach(([l, br, g, d0, licht], i) => steht(w, c => c.dreht(d => {
      d.matt(geisterschaf()); d.dreht(e => e.matt(schafskopf()), [0, 0.98, 0.56], (o, T) => { o.rotation.set(Math.sin(T * 1.3 + i) * 0.1, Math.sin(T * 0.8 + i * 2) * 0.35, Math.sin(T * 1.1 + i) * 0.1); });
      if (licht) { d.dreht(e => laterne(e), [0, 0.72, 0.74], (o, T) => { o.rotation.z = Math.sin(T * 2 + 1) * 0.2; }); d.schein(bewege(lichthof(0.9), [0, 0.28, 0.98])); }
    }, [0, 0.2, 0], (o, T) => { o.position.y = 0.2 + Math.sin(T * 1.6 + i * 1.9) * 0.11; o.position.x = Math.sin(T * 0.7 + i) * 0.12; o.rotation.set(0, d0 + Math.sin(T * 0.5 + i) * 0.2, Math.sin(T * 1.2 + i) * 0.07); }), l, br, g, 0, 0.5));
    // Schnecke mit leuchtendem Haus kriecht den Weg herunter
    w.frei(c => {
      const S = 0xffa98c; c.matt(t(rohrform([[0, 0.08, -0.62], [0, 0.12, -0.2], [0, 0.13, 0.25], [0, 0.3, 0.5], [0, 0.52, 0.55]], 0.14, 10, 7), S), t(Kugel(0.2, 1), S, [0, 0.58, 0.56]), [-1, 1].flatMap(q => [stab([q * 0.08, 0.7, 0.58], [q * 0.15, 0.95, 0.62], 0.028, S, 5), t(Kugel(0.085, 1), 0xffffff, [q * 0.15, 0.98, 0.63]), t(Kugel(0.045, 0), NACHT, [q * 0.145, 0.98, 0.695]), t(scheibe(0.04, 6), 0xff6f86, [q * 0.12, 0.54, 0.742], [0, q * 0.6, 0])]), laecheln(0.06, 0.55, 0.755)); c.licht(t(Kugel(0.38, 1), 0xffcf4a, [0, 0.52, -0.12])); c.matt(ring(0.385, 0.035, POST, [0, 0.52, -0.12], [0, PI / 2, 0], 14, 4), ring(0.385, 0.035, POST, [0, 0.52, -0.12], [PI / 2, 0, 0], 14, 4), t(Kegel(0.17, 0.2, 7), POST, [0, 0.94, -0.2]));
      c.dreht(d => d.schein(lichthof(1.25)), [0, 0.6, 0.35], (o, T) => { o.scale.setScalar(1 + Math.sin(T * 2.3) * 0.08); });
    }, (o, T) => { F.stell(o, 0.52 + umlauf(T, 0.016) * 0.3, 0, 0.03); o.rotateX(-0.85); o.scale.setScalar(1.02 + Math.sin(T * 3.2) * 0.02); });
    // Das große Horn bläst den Nebel in die Welt
    steht(w, c => {
      c.matt(stab([-0.32, -0.2, 0.1], [0, 0.62, 0], 0.075, 0x8a5a3a, 5), stab([0.32, -0.2, 0.1], [0, 0.62, 0], 0.075, 0x8a5a3a, 5), stab([0, -0.2, -0.3], [0, 0.62, 0], 0.075, 0x8a5a3a, 5));
      c.dreht(d => { d.glanz(drehe([[0.09, -0.75], [0.1, -0.2], [0.17, 0.3], [0.34, 0.66], [0.66, 0.92]], 16, m => m.y > 0.7 ? 0xffe07a : GOLD), drehe([[0.02, 0.35], [0.3, 0.68], [0.62, 0.91]].reverse(), 14, 0xb06a10), ring(0.66, 0.05, 0xffe9a0, [0, 0.92, 0], [PI / 2, 0, 0], 18, 4), t(Kugel(0.13, 0), 0xffe07a, [0, -0.78, 0])); for (const i of [0, 1, 2, 3]) d.dreht(e => e.matt(t(Kugel(0.34, 1), 0xffffff), t(Kugel(0.25, 0), 0xece6ff, [0.3, 0.08, 0.05]), t(Kugel(0.22, 0), 0xece6ff, [-0.26, -0.06, 0.08])), [0, 1, 0], (o, T) => { const u = umlauf(T, 0.3, i / 4); o.position.set(Math.sin(i * 2.1) * u * 0.3, 0.75 + u * 1.75, Math.cos(i * 2.1) * u * 0.2); o.scale.setScalar(Math.max(0.001, Math.min(1, u * 3.5) * (1 - weich(0.72, 1, u)) * (0.55 + u * 0.75))); }); }, [0, 0.72, 0], (o, T) => { o.rotation.set(0.3, 0, 0.62 + Math.sin(T * 1.9) * 0.05); });
    }, -84, 34, 0.98, 0, 0.3, 0, 0.55);
    // Kahler Baum mit Eule
    steht(w, c => { const H = 0x4a3f8c; c.matt(stab([0, -0.2, 0], [0.05, 0.9, 0], 0.15, H, 6), stab([0.05, 0.85, 0], [-0.42, 1.65, 0.05], 0.085, H, 5), stab([0.05, 0.85, 0], [0.5, 1.45, -0.05], 0.09, H, 5), stab([0.5, 1.45, -0.05], [0.95, 1.62, 0], 0.06, H, 4), stab([0.5, 1.45, -0.05], [0.52, 2.0, 0], 0.055, H, 4), stab([-0.42, 1.65, 0.05], [-0.82, 1.8, 0], 0.05, H, 4), stab([-0.42, 1.65, 0.05], [-0.3, 2.15, 0], 0.05, H, 4)); c.dreht(d => { d.matt(t(Kugel(0.28, 1), 0xc98a5a, [0, 0.26, 0], [0, 0, 0], [0.95, 1.15, 0.9]), t(Kugel(0.18, 1), 0xffe2b8, [0, 0.18, 0.13], [0, 0, 0], [1, 1.1, 0.7]), t(Kegel(0.05, 0.1, 4), SCHNABEL, [0, 0.33, 0.27], [PI / 2, 0, 0]), [-1, 1].map(q => t(Kegel(0.08, 0.18, 4), 0xc98a5a, [q * 0.17, 0.58, 0.02], [0, 0, -q * 0.4]))); d.dreht(e => e.licht([-1, 1].map(q => t(scheibe(0.115, 10), 0xffe04a, [q * 0.12, 0, 0]))), [0, 0.42, 0.24], (o, T) => { o.scale.y = umlauf(T, 0.31) > 0.94 ? 0.12 : 1; }); d.matt([-1, 1].map(q => t(scheibe(0.05, 7), NACHT, [q * 0.115, 0.42, 0.248]))); }, [0.68, 1.55, 0.05], (o, T) => { o.rotation.y = Math.sin(T * 0.6) * 0.6; }); }, 96, 15, 0.92, -0.05, 0.3, 0, 0.6);
    // Schwaden: dicht am unteren Rand, darüber dünne Schleier, alles zieht langsam herum
    const bank = (l, br, g) => w.auf([[-0.62, 0.3, 0], [-0.22, 0.46, 1], [0.3, 0.52, 1], [0.76, 0.32, 0]].map(([x, r, d], i) => t(Kugel(r, d), i % 3 ? 0xffffff : 0xe6dfff, [x, r * 0.3, (los(i + l) - 0.5) * 0.3], [0, i, 0], [1.1, 0.85, 1])), l, br, g, 0, -0.05);
    w.frei(c => c.matt(mal(10, i => bank(i * 36 + 4, -30 + (i % 3) * 7, 1.05 + (i % 2) * 0.2))), (o, T) => { o.rotation.y = (T - AN) * 0.045; });
    [[-1.5, 0.75, 2.95, 1.9, 0.5], [1.7, 0.1, 2.9, 2.2, -0.42], [-0.7, -0.75, 3.2, 2.6, 0.36], [2.7, 1.75, 1.7, 1.5, 0.55], [-2.8, 2.2, 1.5, 1.5, -0.5], [0.9, -1.75, 2.9, 2.4, -0.38]].forEach(([x, y, z, l, v], i) => w.frei(c => c.glas(streif(l, 0.17), streif(l * 0.62, 0.13, l * 0.2, 0.24, 0.01), streif(l * 0.55, 0.12, -l * 0.18, -0.23, 0.02)), (o, T) => { o.position.set(x + Math.sin(T * v + i * 1.3) * 0.6, y + Math.sin(T * 0.6 + i) * 0.06, z + 0.55); o.rotation.x = -0.28; }));
    w.luft = [0xd6ccff, 0.95];
  },
};

export const FUNDE = {
  // Aus dem Glas kommt ein Flügel und winkt
  'Spiegel, der zurückwinkt': passt(0.82, 0, b => {
    const E = oval(0.44, 0.5, 22, 0.2); b.dreht(c => {
      c.matt(glas(E, 0.2, 0.5)); c.glanz(rahmen(E, 0.085, GOLD, 30, 6), stab([0, -0.3, 0], [0, -0.8, 0], 0.085, GOLD, 7), t(Kugel(0.13, 1), 0xffe07a, [0, -0.36, 0]), t(Kugel(0.12, 0), PINK, [0, -0.82, 0]), t(Kugel(0.13, 1), PINK, [0, 0.76, 0.02])); c.licht(streifen(-0.2, 0.42, 0.24));
      c.matt(flach([t(Kugel(0.31, 1), KUEKEN, [-0.09, 0.12, 0]), t(Kegel(0.09, 0.2, 4), SCHNABEL, [-0.09, 0.08, 0.32], [PI / 2, 0, 0])], 0.3), augen(0.1, 0.19, 0.092, 0.047).map(g => g.translate(-0.09, 0, 0)));
      c.dreht(d => d.matt(stab([0, 0, 0], [0.16, 0.2, 0.2], 0.085, KUEKEN, 7), t(Kugel(0.13, 1), KUEKEN, [0.2, 0.28, 0.24], [0, 0, -0.5], [0.85, 1.25, 0.55]), [[0.12, 0.46, 0.15], [0.26, 0.47, -0.25], [0.37, 0.38, -0.7]].map(([x, y, r]) => t(Kugel(0.07, 0), 0xffd23f, [x, y, 0.25], [0, 0, r], [0.8, 1.6, 0.6]))), [0.25, 0.02, 0.05], (o, T) => { o.rotation.z = -0.35 + Math.sin(T * 5.2) * 0.34; });
    }, [0, 0.03, 0], (o, T) => { o.rotation.set(0.04, -0.18 + Math.sin(T * 0.9) * 0.16, 0.12 + Math.sin(T * 1.3) * 0.05); });
  }),
  // Auf beiden steht ein L
  'Zwei linke Schuhe': passt(0.88, 0.06, b => {
    const schuh = () => { const L = 0xffffff; return [t(Kiste(0.44, 0.13, 0.98, 0.05), L, [0, 0.06, 0.08]), t(Kiste(0.4, 0.28, 0.56, 0.1), ROT, [0, 0.24, -0.08]), t(Kugel(0.23, 1), ROT, [-0.02, 0.19, 0.34], [0, 0.25, 0], [0.92, 0.78, 1.15]), t(Kugel(0.17, 1), L, [-0.03, 0.15, 0.47], [0, 0.25, 0], [0.98, 0.62, 0.9]), t(Rohr(0.18, 0.2, 0.3, 10), ROT, [0, 0.42, -0.2]), t(new THREE.TorusGeometry(0.175, 0.05, 5, 12), 0xffd23f, [0, 0.57, -0.2], [PI / 2, 0, 0]), t(scheibe(0.16, 10), 0x7a1230, [0, 0.572, -0.2], [-PI / 2, 0, 0]), mal(3, i => t(kasten(0.25, 0.045, 0.05), L, [0, 0.4 - i * 0.045, 0.06 + i * 0.1], [0.45, i % 2 ? 0.25 : -0.25, 0])), t(kasten(0.03, 0.26, 0.07), 0xffd23f, [0.215, 0.3, -0.2]), t(kasten(0.03, 0.07, 0.2), 0xffd23f, [0.215, 0.205, -0.27])].flat(9); };
    b.matt(t(Rohr(0.86, 0.78, 0.1, 16), 0x6a5cff, [0, -0.5, 0])); for (const q of [-1, 1]) b.dreht(c => c.matt(schuh()), [q * 0.36, -0.45, 0], (o, T) => { const h = Math.max(0, Math.sin(T * 3.4 + (q > 0 ? PI : 0))); o.position.y = -0.45 + h * 0.13; o.rotation.set(-h * 0.24, -0.62, 0); o.scale.setScalar(1.08); });
  }),
  // ENTE, nur falsch herum
  'Brief in Spiegelschrift': passt(0.86, -0.06, b => {
    b.matt(t(Kiste(1.36, 0.8, 0.09, 0.03), 0xffb7d6, [0, -0.26, 0]), t(feld([[-0.68, -0.66], [0.68, -0.66], [0, -0.12]]), 0xff8fbe, [0, 0, 0.058]), t(feld([[-0.68, -0.66], [-0.68, 0.14], [-0.02, -0.24]]), 0xffa3ca, [0, 0, 0.05]), t(feld([[0.68, -0.66], [0.68, 0.14], [0.02, -0.24]]), 0xffa3ca, [0, 0, 0.05]), t(Kugel(0.12, 1), ROT, [0, -0.27, 0.07], [0, 0, 0], [1, 1, 0.45]));
    b.dreht(c => { c.matt(t(Kiste(1.1, 0.95, 0.03, 0.01), 0xfffdf4), bewege(wort('ENTE', 0.38, 0x3a2f8c, 0.2, 0.03), [0, 0.2, 0.03], [0, PI, 0]), [0.46, 0.0].map((y, i) => t(kasten(0.8 - i * 0.3, 0.035, 0.01), 0xb9c4e8, [i * 0.15, y - 0.09 + (i ? 0 : 0), 0.022]))); }, [0, 0.36, -0.03], (o, T) => { o.position.y = 0.3 + Math.sin(T * 1.8) * 0.07; o.rotation.z = Math.sin(T * 1.2) * 0.04; });
    funkelt((bau, lauf) => b.dreht(bau, [0, 0, 0], lauf), [[-0.58, 0.55, 0.2, 0.17], [0.6, 0.3, 0.2, 0.15]], 0xffffff, 0.6);
  }),
  // Davor ist das Küken klein und rund, im Glas lang und wellig
  'Zerrspiegel vom Jahrmarkt': passt(0.8, -0.05, b => {
    const n = 26, U = mal(n, i => { const a = i / n * 6.2832, x = Math.sin(a), y = Math.cos(a); return [[x * 0.5 + Math.sin(y * 5.4) * 0.09, 0.12 + y * 0.72]]; }); b.dreht(c => {
      c.matt(glas(U, 0.12, 0.72)); c.glanz(rahmen(U, 0.085, LILA, 40, 6)); c.matt([-1, 1].map(q => [stab([q * 0.3, -0.5, 0], [q * 0.44, -0.72, 0.16], 0.07, 0xffb21a, 6), t(Kugel(0.1, 0), 0xffb21a, [q * 0.45, -0.73, 0.18])])); c.licht(streifen(-0.2, 0.52, 0.22));
      for (const h of [0, 1]) c.dreht(d => d.licht(mal(7, i => { const [x, y] = U[(i * 2 + h) * 26 / 14 | 0]; return t(Kugel(0.055, 0), [0xffe04a, 0xff7ab8, 0x7fe6ff][i % 3], [x, y, 0.09]); })), [0, 0, 0], (o, T) => { o.scale.setScalar((umlauf(T, 1.1) > 0.5) === (h === 0) ? 1 : 0.9); o.position.z = (umlauf(T, 1.1) > 0.5) === (h === 0) ? 0.02 : -0.06; });
      c.dreht(d => d.matt(flach([drehe([[0, -0.42], [0.17, -0.36], [0.12, -0.12], [0.17, 0.1], [0.11, 0.34], [0.16, 0.5], [0, 0.62]], 10, KUEKEN, ([r, y], a) => [Math.cos(a) * r + Math.sin(y * 6.5) * 0.08, y, Math.sin(a) * r]), t(Kegel(0.07, 0.16, 4), SCHNABEL, [0.0, 0.37, 0.16], [PI / 2, 0, 0], [1, 1, 1.6])], 0.3), augen(0.055, 0.47, 0.065, 0.034).map(g => g.scale(1, 1.6, 1).translate(0.0, -0.28, 0))), [0.01, 0.06, 0.02], (o, T) => { o.scale.set(1 + Math.sin(T * 3.1) * 0.13, 1 - Math.sin(T * 3.1) * 0.06, 1); o.rotation.z = Math.sin(T * 1.55) * 0.05; });
    }, [0, 0.08, -0.12], (o, T) => { o.rotation.y = 0.16 + Math.sin(T * 0.8) * 0.12; });
    b.matt(t(Rohr(0.84, 0.76, 0.1, 16), ROT, [0, -0.74, 0.05])); b.dreht(c => c.matt(bewege([punkt(KUEKEN), [-1, 1].map(q => t(scheibe(0.055, 7), NACHT, [q * 0.17, 0.74, 0.33], [-0.2, q * 0.5, 0]))].flat(9), [0, 0, 0], [0, -1.15, 0], 0.46)), [0.62, -0.68, 0.32], (o, T) => { o.position.y = -0.68 + Math.abs(Math.sin(T * 3.1)) * 0.08; });
  }),
  // Beide sitzen gleich da, nur eins ist aus Plüsch
  'Plüschküken, das dir ähnelt': passt(0.82, -0.04, b => {
    const STOFF = 0xffdf8a, NAHT = 0xd9772a; b.dreht(c => {
      c.matt(t(Kugel(0.36, 1), STOFF, [0, -0.26, 0], [0, 0, 0], [1, 1.02, 0.9]), t(Kugel(0.42, 1), STOFF, [0, 0.32, 0.02]), t(Kegel(0.13, 0.24, 4), 0xff8f1f, [0, 0.27, 0.46], [PI / 2, 0, 0]));
      c.matt(augen(0.173, 0.43, 0.4, 0.078), t(Kugel(0.06, 0), 0xc92f4a, [0, -0.02, 0.4]), [-1, 1].flatMap(q => [t(Kegel(0.13, 0.24, 4), ROT, [q * 0.15, -0.02, 0.36], [0, q * 0.35, q * PI / 2], [1, 1, 0.6]), stab([q * 0.34, -0.12, 0.06], [q * 0.56, -0.36, 0.2], 0.09, STOFF, 6), stab([q * 0.17, -0.5, 0.15], [q * 0.28, -0.58, 0.52], 0.1, STOFF, 6), t(Kugel(0.13, 0), NAHT, [q * 0.29, -0.56, 0.58])]));
      c.matt(mal(7, i => t(kasten(0.085, 0.022, 0.02), NAHT, [0, 0.74 - i * 0.07 - 0.02, 0.1 + Math.sin(i * 0.4) * 0.33 + 0.02], [0, 0, i % 2 ? 0.25 : -0.25])).slice(0, 4), t(Kiste(0.22, 0.2, 0.03, 0.01), 0xff8fbd, [0.1, -0.24, 0.325], [-0.1, 0.25, 0.15]), mal(4, i => t(kasten(0.05, 0.018, 0.02), 0xffffff, [0.1 + [0, 0.11, 0, -0.11][i], -0.24 + [0.1, 0, -0.1, 0][i], 0.345], [-0.1, 0.25, i % 2 ? PI / 2 : 0])));
    }, [-0.26, 0.02, 0], (o, T) => { o.rotation.set(0, 0.22, Math.sin(T * 1.5) * 0.06); });
    b.matt(t(Kiste(1.62, 0.12, 0.8, 0.05), 0x6a5cff, [0, -0.66, 0.16])); b.dreht(c => c.matt(t(Kugel(0.2, 1), KUEKEN, [0, 0.16, 0]), t(Kugel(0.23, 1), KUEKEN, [0, 0.47, 0.01]), t(Kegel(0.075, 0.14, 4), SCHNABEL, [0, 0.44, 0.25], [PI / 2, 0, 0]), augen(0.095, 0.53, 0.215, 0.042), [-1, 1].flatMap(q => [stab([q * 0.18, 0.22, 0.03], [q * 0.3, 0.09, 0.1], 0.05, 0xffc93a, 5), stab([q * 0.09, 0.03, 0.08], [q * 0.15, 0.0, 0.28], 0.045, SCHNABEL, 5)])), [0.52, -0.6, 0.22], (o, T) => { o.rotation.set(0, -0.3, Math.sin(T * 1.5) * 0.06); });
  }),
  // Aus Messing, größer als sein Bläser. Es kommt nur Nebel heraus
  'Großes Nebelhorn': passt(0.86, 0.04, b => {
    b.matt(t(Kiste(1.0, 0.13, 0.6, 0.05), 0x8a5a3a, [0.1, -0.68, 0]), stab([-0.22, -0.64, 0], [-0.3, -0.12, 0], 0.07, 0x8a5a3a, 6), stab([0.42, -0.64, 0], [0.4, -0.2, 0], 0.07, 0x8a5a3a, 6));
    b.dreht(c => { c.glanz(drehe([[0.075, -0.95], [0.085, -0.4], [0.13, 0.05], [0.27, 0.34], [0.52, 0.55]], 18, m => m.y > 0.38 ? 0xffe07a : GOLD), drehe([[0.02, 0.1], [0.24, 0.35], [0.49, 0.54]].reverse(), 16, 0xb06a10), ring(0.52, 0.045, 0xffe9a0, [0, 0.55, 0], [PI / 2, 0, 0], 20, 5), ring(0.1, 0.03, 0xffe9a0, [0, -0.3, 0], [PI / 2, 0, 0], 10, 4), t(Kugel(0.11, 1), 0xffe07a, [0, -0.96, 0], [0, 0, 0], [1, 0.7, 1])); for (const i of [0, 1, 2]) c.dreht(d => d.matt(t(Kugel(0.21, 1), 0xffffff), t(Kugel(0.15, 0), 0xe3dcff, [0.17, 0.06, 0.05]), t(Kugel(0.14, 0), 0xe3dcff, [-0.16, -0.03, 0.06])), [0, 0.6, 0], (o, T) => { const u = umlauf(T, 0.4, i / 3); o.position.set(Math.sin(i * 2.4) * u * 0.18, 0.42 + u * 0.55, Math.cos(i * 2.4) * u * 0.12); o.scale.setScalar(Math.max(0.001, Math.min(1, u * 4) * (1 - weich(0.7, 1, u)) * (0.6 + u * 0.55))); }); }, [0.12, -0.02, 0], (o, T) => { o.rotation.set(0.95, 0.12, 0.9 + Math.sin(T * 2.6) * 0.03); o.scale.setScalar(1 + Math.max(0, Math.sin(T * 2.6)) * 0.03); });
  }),
  // Statt einer Flamme schaut ein Auge heraus
  'Laterne mit Auge': passt(0.8, 0.06, b => b.dreht(c => {
    c.glanz(ring(0.2, 0.04, POST, [0, 0.72, 0], [0, 0, 0], 14, 5)); c.matt(t(Kegel(0.5, 0.36, 8), POST, [0, 0.42, 0]), t(Rohr(0.42, 0.46, 0.08, 8), 0x4a3f9c, [0, 0.24, 0]), t(Rohr(0.44, 0.38, 0.16, 8), POST, [0, -0.6, 0]), mal(4, i => { const a = i * PI / 2 + PI / 4; return stab([Math.sin(a) * 0.38, 0.22, Math.cos(a) * 0.38], [Math.sin(a) * 0.36, -0.54, Math.cos(a) * 0.36], 0.04, POST, 5); })); c.licht(t(Rohr(0.33, 0.31, 0.72, 10), 0xffb52e, [0, -0.16, 0]));
    c.dreht(d => { d.matt(t(Kugel(0.27, 2), 0xffffff), t(Kugel(0.15, 1), 0x3fb8ff, [0, 0, 0.155], [0, 0, 0], [1, 1, 0.85]), t(Kugel(0.085, 1), NACHT, [0, 0, 0.225], [0, 0, 0], [1, 1, 0.75])); d.licht(t(Kugel(0.035, 0), 0xffffff, [0.05, 0.06, 0.28])); }, [0, -0.15, 0.2], (o, T) => { o.rotation.set(Math.sin(T * 0.9) * 0.22, Math.sin(T * 1.3) * 0.5, 0); });
    c.dreht(d => d.matt(t(new THREE.SphereGeometry(0.31, 12, 4, 0, 6.2832, 0, PI / 2), 0x6a5cd0)), [0, -0.15, 0.2], (o, T) => { const u = umlauf(T, 0.36, 0.4), z = Math.max(0, 1 - Math.abs(u - 0.5) * 18); o.rotation.x = -0.75 + z * 1.55; });
    c.schein(schimmer(1.05, 0x9a6418, [0, -0.15, -0.4]));
  }, [0, 0, 0], (o, T) => { o.position.y = Math.sin(T * 1.7) * 0.03; o.rotation.z = Math.sin(T * 1.7) * 0.09; })),
  // Umgedreht wie eine Schüssel, randvoll
  'Schirm voller Nebel': b => b.dreht(c => {
    const n = 8, F = [PINK, 0xff8dbd], p = (u, k) => { const a = (k + 0.0) / n * 6.2832, r = Math.sin(u * 1.35) * 0.8, y = -0.32 + (1 - Math.cos(u * 1.35)) * 0.62; return [Math.cos(a) * r, y - (u > 0.95 ? 0 : 0), Math.sin(a) * r]; };
    const l = [], f = []; for (let k = 0; k < n; k++) for (let j = 0; j < 4; j++) { const A = p(j / 4, k), B = p(j / 4, k + 1), C = p((j + 1) / 4, k + 1), D = p((j + 1) / 4, k); if (j) { l.push([A, B, D]); f.push(F[k % 2]); } l.push([B, C, D]); f.push(F[k % 2]); }
    const drei = q => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(l.flatMap(([A, B, C]) => q ? [...A, ...B, ...C] : [...A, ...C, ...B]), 3)); g.computeVertexNormals(); return g; }; let z = -1; c.matt(t(drei(true), () => f[++z % f.length])); z = -1; c.matt(t(drei(false), () => { z++; return f[z] === PINK ? 0xc93478 : 0xdc5f98; }, [0, 0.012, 0]));
    c.matt(mal(n, k => { const [x, y, w] = p(1, k); return t(Kugel(0.045, 0), GOLD, [x, y, w]); }), stab([0, -0.32, 0], [0, -0.42, 0], 0.03, GOLD, 5)); c.glanz(stab([0, -0.3, 0], [0, 0.62, 0], 0.035, 0x8a5a3a, 6), t(rohrform([[0, 0.6, 0], [0.02, 0.76, 0], [0.13, 0.82, 0], [0.22, 0.74, 0], [0.22, 0.66, 0]], 0.05, 9, 6), 0x24c0b0));
    c.matt(mal(8, i => { const a = i * 2.4, u = Math.sqrt((i + 0.4) / 8), r = 0.21 - u * 0.05; return t(Kugel(r, 1), i % 3 ? 0xffffff : 0xe6dcff, [Math.cos(a) * u * 0.5, 0.14 - u * 0.05, Math.sin(a) * u * 0.5]); }));
    for (const i of [0, 1, 2]) c.dreht(d => d.matt(t(Kugel(0.12, 1), i % 2 ? 0xffffff : 0xe6dcff), t(Kugel(0.08, 0), 0xffffff, [0.1, 0.03, 0])), [0, 0, 0], (o, T) => { const u = umlauf(T, 0.32, i / 3), a = i * 2.094 + 0.7; o.position.set(Math.cos(a) * (0.45 + Math.min(0.32, u * 0.8)), 0.2 + Math.sin(Math.min(1, u * 2) * PI) * 0.09 - Math.max(0, u - 0.4) * 1.2, Math.sin(a) * (0.45 + Math.min(0.32, u * 0.8))); o.scale.setScalar(Math.max(0.001, Math.min(1, u * 6, (1 - u) * 3))); });
  }, [0, -0.06, 0], (o, T) => { o.rotation.set(0.32, Math.sin(T * 0.7) * 0.25, Math.sin(T * 1.6) * 0.08); }),
  // Er weiß selbst nicht mehr, wo er ist
  'Verirrter Wegweiser': passt(0.88, 0, b => {
    const pfeil = (l, h, f) => t(new THREE.ExtrudeGeometry(new THREE.Shape([[-l * 0.35, -h], [l * 0.5, -h], [l * 0.78, 0], [l * 0.5, h], [-l * 0.35, h]].map(([x, y]) => new THREE.Vector2(x, y))), { depth: 0.07, bevelEnabled: false }), f, [0, 0, -0.035]);
    b.matt(t(Rohr(0.72, 0.8, 0.12, 14), 0x7a70c0, [0, -0.74, 0]), mal(5, i => t(Kugel(0.09, 0), 0x625ba2, [Math.cos(i * 1.3) * 0.55, -0.66, Math.sin(i * 1.3) * 0.5])));
    b.dreht(c => {
      c.matt(t(Rohr(0.085, 0.1, 1.2, 8), 0xb9743f, [0, 0.02, 0]), t(Kegel(0.13, 0.16, 8), 0x8a5a3a, [0, 0.7, 0]), [-1, 1].flatMap(q => [stab([q * 0.05, -0.55, 0], [q * 0.13, -0.66, 0.06], 0.05, 0x8a5a3a, 5), t(Kugel(0.1, 0), ROT, [q * 0.14, -0.66, 0.11], [0, 0, 0], [0.9, 0.7, 1.4])]));
      c.matt([-1, 1].flatMap(q => [t(Kugel(0.1, 1), 0xffffff, [q * 0.1, -0.05, 0.09]), t(Kugel(0.05, 0), NACHT, [q * 0.1 + 0.02, -0.03, 0.18])]), t(Kugel(0.06, 0), 0xd98a4f, [0, -0.17, 0.12]), t(new THREE.TorusGeometry(0.055, 0.016, 4, 8, PI), 0x5a3216, [0, -0.3, 0.105]));
      for (const [y, l, f, r, v, s] of [[0.5, 0.72, 0xff5f7a, 0.2, 0.9, 1], [0.27, 0.68, 0x24c0b0, 2.9, 1.2, 2], [-0.44, 0.58, 0xffd23f, 0.3, 1.0, 3]]) c.dreht(d => d.matt(pfeil(l, 0.1, f), bewege([t(kasten(l * 0.6, 0.035, 0.012), 0xffffff, [l * 0.06, 0, 0.042]), t(kasten(l * 0.6, 0.035, 0.012), 0xffffff, [l * 0.06, 0, -0.042])], [0, 0, 0])), [0, y, 0.02], (o, T) => { o.rotation.y = r + Math.sin(T * v + s) * 0.7; });
    }, [0, 0, 0], (o, T) => { o.position.y = Math.abs(Math.sin(T * 3)) * 0.025; o.rotation.z = Math.sin(T * 3) * 0.05; });
  }),
  // Sie schwingt hin und her, und man hört nichts
  'Glocke aus Watte': b => b.dreht(c => {
    const W = 0xffffff, P = [[0.14, 0.43, 5], [0.27, 0.32, 7], [0.33, 0.14, 8], [0.37, -0.05, 9], [0.45, -0.22, 11], [0.58, -0.35, 13]]; c.matt(drehe([[0.66, -0.4], [0.45, -0.24], [0.36, -0.02], [0.3, 0.24], [0.16, 0.42], [0, 0.45]], 14, 0xf2ecff), P.flatMap(([r, y, n], j) => mal(n, i => { const a = i / n * 6.2832 + j * 0.5; return t(Kugel(0.106 + los(i + j * 9) * 0.03 + (j === 5 ? 0.02 : 0), 0), (i + j) % 4 ? W : 0xdfd4fb, [Math.cos(a) * r, y, Math.sin(a) * r], [i, j, 0]); })));
    c.glanz(ring(0.13, 0.045, GOLD, [0, 0.63, 0], [0, 0, 0], 12, 5)); c.matt(t(Kiste(0.2, 0.13, 0.12, 0.04), PINK, [0, 0.51, 0.18]), [-1, 1].map(q => t(Kegel(0.13, 0.25, 4), PINK, [q * 0.17, 0.52, 0.17], [0, 0, q * PI / 2])));
    c.dreht(d => { d.glanz(stab([0, 0, 0], [0, -0.4, 0], 0.03, GOLD, 5), t(Kugel(0.14, 1), GOLD, [0, -0.42, 0])); }, [0, -0.17, 0.02], (o, T) => { o.rotation.z = Math.sin(T * 2.6 - 0.8) * 0.4; });
  }, [0, 0.05, 0], (o, T) => { const a = Math.sin(T * 2.6) * 0.3; o.rotation.z = a; o.position.x = Math.sin(a) * 0.35; }),
};

export const DENKMAELER = {
  // Acht Spiegel im Kreis, dazwischen sucht ein Küken den Ausgang. Der goldene Pfeil obendrauf weiß ihn auch nicht
  'Spiegelwelt': b => {
    b.matt(t(Rohr(1.18, 1.28, 0.2, 18), 0x5a4fb8, [0, 0, 0]), t(scheibe(1.1, 18), 0xe9ddff, [0, 0.105, 0], [-PI / 2, 0, 0]), mal(9, i => t(scheibe(0.17, 4), 0xb8a4f0, [Math.cos(i * 0.698) * 0.62, 0.11, Math.sin(i * 0.698) * 0.62], [-PI / 2, 0, i])));
    const wand = (h, f, z = 0) => { const p = [[-0.3, 0], [-0.3, h * 0.55], [-0.27, h * 0.78], [0, h], [0.27, h * 0.78], [0.3, h * 0.55], [0.3, 0]]; return { g: [t(feld(p), m => m.y > h * 0.62 ? HELLGLAS : m.y > h * 0.3 ? GLAS : TIEFGLAS, [0, 0, 0.012]), t(feld(p), TIEFGLAS, [0, 0, -0.012], [0, PI, 0]), streifen(-0.05, h * 0.66, 0.24, 0.02)], r: [rahmen(p, 0.05, f, 22, 5)] }; };
    const orte = [[-0.82, 0.62, 0.55, 1.35], [0.0, 0.95, 0.0, 1.1], [0.84, 0.58, -0.55, 1.35], [-0.98, -0.18, 1.3, 1.75], [1.0, -0.2, -1.3, 1.75], [-0.36, -0.78, 0.25, 2.15], [0.42, -0.74, -0.2, 2.15], [-0.28, 0.12, 0.7, 1.55], [0.34, 0.1, -0.5, 1.8]];
    orte.forEach(([x, z, r, h], i) => { const q = wand(h, [GOLD, PINK, GOLD, LILA, TUERKIS, GOLD, PINK, 0xffb21a, GOLD][i]); b.matt(bewege(q.g.flat(9), [x, 0.12, z], [0, r, 0])); b.glanz(bewege(q.r, [x, 0.12, z], [0, r, 0])); });
    const weg = T => { const u = umlauf(T, 0.12) * 6.2832; return [Math.sin(u) * 0.66, 0.45 + Math.cos(u) * 0.36, u]; }; b.dreht(c => c.matt(bewege(punkt(KUEKEN), [0, 0, 0], [0, 0, 0], 0.46)), [0, 0.12, 0], (o, T) => { const [x, z, u] = weg(T); o.position.set(x, 0.12 + Math.abs(Math.sin(T * 6)) * 0.07, z); o.rotation.y = Math.atan2(Math.cos(u) * 0.66, -Math.sin(u) * 0.36); });
    // In zwei Spiegeln taucht es noch einmal auf
    for (const [x, z, r, ph, y] of [[-0.98, -0.18, 1.3, 0.75, 0.3], [0.0, 0.95, 0.0, 0.0, 0.2]]) b.dreht(c => c.matt(flach(bewege(punkt(0xffe9a0), [0, 0, 0], [0, 0, 0], 0.5), 0.1)), [x, y, z], (o, T) => { const u = Math.abs(((umlauf(T, 0.12) - ph + 1.5) % 1) - 0.5), k = 1 - weich(0.1, 0.24, u); o.position.set(x + Math.sin(r) * 0.045, y, z + Math.cos(r) * 0.045); o.rotation.y = r; o.scale.setScalar(Math.max(0.001, k)); });
    b.glanz(stab([0.03, 0.1, -0.62], [0.03, 2.55, -0.62], 0.05, GOLD, 6)); b.dreht(c => c.glanz(t(new THREE.ExtrudeGeometry(new THREE.Shape([[-0.42, -0.085], [0.12, -0.085], [0.12, -0.22], [0.5, 0], [0.12, 0.22], [0.12, 0.085], [-0.42, 0.085]].map(([x, y]) => new THREE.Vector2(x, y))), { depth: 0.09, bevelEnabled: false }), 0xffe07a, [0, 0, -0.045]), t(Kugel(0.1, 1), PINK, [0, 0.0, 0.0])), [0.03, 2.62, -0.62], (o, T) => { const u = umlauf(T, 0.3); o.rotation.set(0, Math.sin(u * PI * 2) * 1.6 + Math.sin(T * 2.3) * 0.5, Math.sin(T * 1.7) * 0.12); });
    funkelt((bau, lauf) => b.dreht(bau, [0, 0, 0], lauf), [[-0.8, 1.1, 0.8, 0.22], [0.86, 1.2, 0.75, 0.22], [-0.3, 1.9, -0.55, 0.2]], 0xffffff, 0.5);
  },
  // Ein Schaf als Gespenst schwebt über dem Nebel und passt auf seine Laterne auf
  'Nebelmond': b => {
    b.matt(t(Rohr(1.0, 1.1, 0.2, 14), 0x5a52a0, [0, 0, 0]), mal(13, i => { const a = i / 13 * 6.2832, r = 0.27 + los(i) * 0.1; return t(Kugel(r, 1), i % 3 ? 0xffffff : 0xdcd2fb, [Math.cos(a) * 0.82, 0.2 + los(i + 5) * 0.08, Math.sin(a) * 0.82], [i, i, 0], [1.15, 0.75, 1]); }), mal(5, i => t(Kugel(0.36, 1), i % 2 ? 0xffffff : 0xe9e2ff, [Math.cos(i * 1.257) * 0.38, 0.34, Math.sin(i * 1.257) * 0.38], [i, 0, 0], [1.1, 0.7, 1])));
    b.dreht(c => {
      c.matt(bewege(geisterschaf(), [0, 0, 0], [0, 0, 0], 1.55)); c.dreht(d => { d.matt(bewege(schafskopf(), [0, 0, 0], [0, 0, 0], 1.55)); d.glanz(t(rohrform([[-0.36, 0.2, -0.05], [-0.62, 0.36, -0.1], [-0.72, 0.1, 0.05], [-0.52, 0.0, 0.16]], 0.09, 9, 6), 0xffd98a), t(rohrform([[0.36, 0.2, -0.05], [0.62, 0.36, -0.1], [0.72, 0.1, 0.05], [0.52, 0.0, 0.16]], 0.09, 9, 6), 0xffd98a)); }, [0, 1.58, 0.84], (o, T) => { o.rotation.set(0.08 + Math.sin(T * 1.2) * 0.08, Math.sin(T * 0.8) * 0.35, Math.sin(T * 1.1) * 0.1); });
      c.dreht(d => { laterne(d); d.schein(bewege(lichthof(1.1), [0, -0.45, 0.24])); }, [0.02, 1.13, 1.06], (o, T) => { o.rotation.z = Math.sin(T * 2.1) * 0.24; o.scale.setScalar(1.15); });
    }, [0, 0.42, -0.12], (o, T) => { o.position.y = 0.44 + Math.sin(T * 1.6) * 0.1; o.rotation.set(0, -0.32 + Math.sin(T * 0.6) * 0.16, Math.sin(T * 1.2) * 0.05); });
    for (const i of [0, 1, 2]) b.dreht(c => c.glas(t(Kugel(0.36, 1), 0xf3efff, [-0.08, 0, 0], [0, 0, 0], [1.5, 0.36, 1]), t(Kugel(0.26, 1), 0xf3efff, [0.28, 0.06, 0.05], [0, 0, 0], [1.4, 0.4, 1])), [0, 0.5, 0], (o, T) => { const a = T * 0.35 + i * 2.094; o.position.set(Math.cos(a) * 0.68, 0.55 + i * 0.2 + Math.sin(T + i) * 0.05, Math.sin(a) * 0.68); o.rotation.y = -a; });
  },
};
