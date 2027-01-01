// Zeitalter 13 (Kristallplanet): Eisvulkan und Klangwelt. Regeln und Maße wie in welten/welten01.js, funde/funde01.js und funde/denkmal01.js
import { THREE, V, t, Dreiecke, Kugel, Rohr, Kegel, Kiste, bewege, PI } from '../bausteine.js';
import { kasten } from '../grundlagen.js';
import { richtung } from '../bausatz.js';
import { weich } from '../huhn.js';
import { KUEKEN, NACHT, kopf, mal, punkt, scheibe, stab } from '../figuren.js';
import { rohrform } from '../bauten/hilfe.js';
import { GOLD, ROT, augen, blatt, feld, kristall, laecheln, los, note, steigt, umlauf } from '../zutaten.js';
import { grund, welle } from '../welten/welten01.js';
import { aufrecht, drehe, funkelt, passt, ring, schimmer, stand, steht, strich, strom, treibt } from '../welten/helfer.js';

const okta = r => new THREE.OctahedronGeometry(r);
const EIS = 0x6fd0ff, HELLEIS = 0xa6e6ff, TIEFEIS = 0x3aa6f5, FELS = 0x4c5aa6, FELSHELL = 0x6474c6, FRACK = 0x2c3470, FUSS = 0xff9a1f, HOLZ = 0x9a5f38;
// ---------- Eisvulkan ----------
const pinguinkopf = () => [t(Kugel(0.26, 1), FRACK), [-1, 1].flatMap(q => [t(scheibe(0.115, 9), 0xffffff, [q * 0.1, 0.03, 0.235], [-0.05, q * 0.35, 0], [1, 1.2, 1]), t(scheibe(0.052, 8), NACHT, [q * 0.095, 0.04, 0.25], [-0.05, q * 0.35, 0], [1, 1.2, 1])]), t(Kegel(0.08, 0.2, 4), FUSS, [0, -0.08, 0.32], [PI / 2, 0, 0], [1.25, 1, 1])].flat(9);
const schal = (f, y, z, x = 0.27) => [t(new THREE.TorusGeometry(x, 0.065, 4, 11), f, [0, y, z], [PI / 2, 0, 0]), t(kasten(0.12, 0.3, 0.05), f, [0.2, y - 0.14, z + 0.24], [0.2, 0, 0.25])];
// Steht und schaut nach +z, 1,2 hoch
const pinguin = f => [t(Kugel(0.36, 1), FRACK, [0, 0.42, 0], [0, 0, 0], [0.95, 1.18, 0.88]), t(Kugel(0.31, 1), 0xffffff, [0, 0.38, 0.1], [0, 0, 0], [0.88, 1.14, 0.84]), bewege(pinguinkopf(), [0, 0.95, 0.04]), schal(f, 0.74, 0.02), [-1, 1].flatMap(q => [t(Kugel(0.17, 0), FRACK, [q * 0.37, 0.46, 0], [0, 0, q * 0.4], [0.45, 1.6, 0.9]), t(Kugel(0.12, 0), FUSS, [q * 0.15, 0.02, 0.15], [0, 0, 0], [1, 0.45, 1.5])])].flat(9);
// Surft auf einer Eisscholle, die Flügel in der Luft
const surfer = (c, f) => { c.matt([t(Kugel(0.36, 1), FRACK, [0, 0.5, 0], [0, 0, 0], [0.95, 1.18, 0.88]), t(Kugel(0.31, 1), 0xffffff, [0, 0.46, 0.1], [0, 0, 0], [0.88, 1.14, 0.84]), bewege(pinguinkopf(), [0, 1.03, 0.04]), schal(f, 0.82, 0.02), [-1, 1].map(q => t(Kugel(0.12, 0), FUSS, [q * 0.16, 0.1, 0.17], [0, 0, 0], [1, 0.45, 1.5]))]); c.glanz(t(Rohr(0.56, 0.44, 0.17, 7), HELLEIS, [0, 0, 0.04])); for (const q of [-1, 1]) c.dreht(d => d.matt(t(Kugel(0.17, 0), FRACK, [q * 0.17, 0.0, 0], [0, 0, 0], [1.6, 0.5, 0.9])), [q * 0.27, 0.66, 0], (o, T) => { o.rotation.z = q * (0.45 + Math.sin(T * 6 + q) * 0.3); }); };
// Rutscht auf dem Bauch, die Nase nach +z
const rutscher = f => [t(Kugel(0.34, 1), FRACK, [0, 0.33, -0.15], [0, 0, 0], [1, 0.8, 1.5]), t(Kugel(0.31, 1), 0xffffff, [0, 0.22, -0.04], [0, 0, 0], [0.98, 0.72, 1.5]), bewege(pinguinkopf(), [0, 0.58, 0.42]), schal(f, 0.42, 0.33, 0.24), [-1, 1].flatMap(q => [t(Kugel(0.17, 0), FRACK, [q * 0.47, 0.34, -0.1], [0, q * 0.55, q * 0.25], [1.7, 0.4, 0.85]), t(Kugel(0.11, 0), FUSS, [q * 0.15, 0.3, -0.7], [0, 0, 0], [0.9, 0.5, 1.4])])].flat(9);
const bommelmuetze = (f, y = 0) => [t(new THREE.SphereGeometry(0.36, 10, 4, 0, 6.2832, 0, PI / 2), f, [0, y, 0]), t(new THREE.TorusGeometry(0.35, 0.075, 4, 10), 0xffffff, [0, y, 0], [PI / 2, 0, 0]), t(Kugel(0.13, 0), 0xffffff, [0, y + 0.42, 0])];
const rodler = c => { c.matt(t(Kiste(0.52, 0.09, 0.95, 0.03), ROT, [0, 0.24, 0]), [-1, 1].map(q => t(rohrform([[q * 0.22, 0.06, -0.5], [q * 0.22, 0.05, 0.35], [q * 0.22, 0.14, 0.58], [q * 0.22, 0.3, 0.62]], 0.045, 8, 4), 0xffcf4a)), bewege([punkt(KUEKEN), bommelmuetze(0x3f8cff, 0.78), [-1, 1].map(q => t(scheibe(0.055, 7), NACHT, [q * 0.17, 0.72, 0.335], [-0.1, q * 0.4, 0]))].flat(9), [0, 0.28, -0.08], [0, 0, 0], 0.72)); };
const tanne = () => [t(Rohr(0.09, 0.12, 0.35, 6), HOLZ, [0, 0.08, 0]), t(Kegel(0.5, 0.62, 7), 0x23856f, [0, 0.5, 0]), t(Kegel(0.4, 0.55, 7), 0x2f9d80, [0, 0.88, 0], [0, 0.4, 0]), t(Kegel(0.27, 0.46, 7), 0xffffff, [0, 1.22, 0]), mal(4, i => t(Kugel(0.12, 0), 0xffffff, [Math.cos(i * 1.7) * 0.36, 0.34 + (i % 2) * 0.32, Math.sin(i * 1.7) * 0.34 + 0.05], [0, 0, 0], [1.3, 0.6, 1.3]))].flat(9);
// Kegel mit Schneemütze und offenem Krater, der Rand liegt auf Höhe 1,95
const vulkanberg = (n = 18) => {
  const TIEF = [0.95, 0.2, 1.25, 1.1, -0.35, 0.85, 1.3, 0.5, 1.2], form = ([r, y], a, j, k) => { const m = r * (1 + (j < 6 ? (los(j * 7 + k) - 0.4) * 0.1 : 0)); return [Math.cos(a) * m, y + (j === 6 ? los(k + 2) * 0.12 : 0), Math.sin(a) * m]; };
  return [drehe([[1.95, -0.75], [1.62, -0.3], [1.32, 0.2], [1.06, 0.7], [0.86, 1.15], [0.7, 1.58], [0.6, 1.95]], n, m => { const k = Math.floor((Math.atan2(m.z, m.x) + 6.2832) / 6.2832 * n) % n, q = Math.floor(k / 2); return m.y < -0.5 ? 0xffffff : m.y > TIEF[q % 9] ? q % 3 === 1 ? m.y % 0.5 > 0.25 ? EIS : HELLEIS : 0xffffff : (k + Math.floor(m.y * 2 + 9)) % 2 ? FELS : FELSHELL; }, form), drehe([[0.6, 1.97], [0.45, 1.66], [0.05, 1.56]], n, 0x2b86dc)];
};
// Dicke Eiszapfen hängen vom Kraterrand
const zapfen = n => mal(n, i => { const a = i / n * 6.2832 + 0.2, l = 0.35 + los(i) * 0.45; return t(Kegel(0.11, l, 5), i % 2 ? EIS : HELLEIS, [Math.cos(a) * 0.68, 1.98 - l / 2, Math.sin(a) * 0.68], [PI, 0, 0]); });
// Was herausfliegt: blaue Eisbrocken im Bogen, dazu Schneewolken. hoch: wie hoch, mal: wie viele
const spuckt = (c, hoch, viele, wolken, weit = 1) => {
  for (let i = 0; i < viele; i++) c.dreht(d => d.glanz(t(okta(0.2 + los(i) * 0.09), [TIEFEIS, HELLEIS, 0x2f8cf0][i % 3], [0, 0, 0], [0, 0, 0], [1, 1.6, 1])), [0, 1.9, 0], (o, T) => { const u = umlauf(T, 0.52, i / viele + los(i) * 0.06), a = i * 2.4, r = u * (0.75 + los(i + 3) * 0.75) * weit; o.position.set(Math.cos(a) * r, 1.75 + (u * 4 - u * u * 4.15) * hoch, Math.sin(a) * r * 0.8); o.rotation.set(T * 3 + i, T * 2, 0); o.scale.setScalar(Math.max(0.001, Math.min(1, u * 8, (1 - u) * 7))); });
  for (let i = 0; i < wolken; i++) c.dreht(d => d.matt(t(Kugel(0.3, 1), 0xffffff), t(Kugel(0.21, 0), 0xe2f0ff, [0.26, 0.05, 0.06]), t(Kugel(0.18, 0), 0xe2f0ff, [-0.22, -0.05, 0.1])), [0, 1.9, 0], (o, T) => { const u = umlauf(T, 0.36, i / wolken); o.position.set(Math.sin(i * 2.2) * u * 0.5 * weit, 1.72 + u * 1.35 * hoch, Math.cos(i * 2.2) * u * 0.35 * weit); o.scale.setScalar(Math.max(0.001, Math.min(1, u * 4) * (1 - weich(0.7, 1, u)) * (0.6 + u * 0.8))); });
};
// ---------- Klangwelt ----------
const LIED = [0xff4f5e, 0xff8a3a, 0xffc93a, 0xb6e04a, 0x3fd67a, 0x2fd0c0, 0x5cc8ff, 0xff9bd2, 0xffffff], BUNTE = [0xffd23f, 0x4ff0d8, 0xff8ad0, 0xffffff];
const noten = (b, n, ort, gross = 1, hoch = 1.4, v = 0.36, breit = 0.25, ab = 0) => steigt(b, n, ort, (c, i) => c.matt(bewege(note(BUNTE[(i + ab) % 4]).flat(9), [0, 0, 0], [0, 0, 0], gross)), hoch, v, breit);
// Singender Stein: Augen, und ein Mund, der im Takt aufgeht
const saenger = (c, f, i, zu = false) => {
  const auf = T => Math.max(0, Math.sin(T * 4.4 - i * 1.25)) ** 0.7; c.dreht(d => {
    d.matt(t(Kugel(0.62, 1), f, [0, 0.52, 0], [0, 0, 0], [1.08, 0.98, 0.9], 0.07), mal(3, k => t(scheibe(0.07 + k * 0.02, 6), new THREE.Color(f).offsetHSL(0, 0, -0.1).getHex(), [[-0.42, 0.42, 0.3][k], [0.74, 0.34, 0.86][k], [0.4, 0.42, 0.36][k]], [-0.2, [-0.75, 0.75, 0.6][k], 0])));
    if (zu) d.matt([-1, 1].map(q => t(new THREE.TorusGeometry(0.1, 0.026, 4, 8, PI), NACHT, [q * 0.22, 0.66, 0.53], [-0.2, q * 0.35, 0]))); else d.matt([-1, 1].flatMap(q => [t(scheibe(0.125, 10), 0xffffff, [q * 0.21, 0.7, 0.535], [-0.22, q * 0.35, 0]), t(scheibe(0.062, 8), NACHT, [q * 0.2, 0.71, 0.55], [-0.22, q * 0.35, 0])]));
    d.dreht(e => e.matt(t(scheibe(0.17, 12), NACHT), t(scheibe(0.09, 8), 0xff6f86, [0, -0.08, 0.006], [0, 0, 0], [1, 0.7, 1])), [0, 0.38, 0.565], (o, T) => { const a = auf(T); o.rotation.x = 0.16; o.scale.set(0.75 + a * 0.25, 0.22 + a * 1.0, 1); });
  }, [0, 0, 0], (o, T) => { const a = auf(T); o.scale.set(1 - a * 0.05, 1 + a * 0.1, 1 - a * 0.05); o.rotation.z = Math.sin(T * 2.2 - i) * 0.07; });
};
// Blume mit Trichter wie eine Trompete, aus der Klang in Ringen kommt
const trompete = (c, f, i, h = 1) => {
  c.matt(t(rohrform([[0, -0.2, 0], [0.09, h * 0.35, 0], [-0.04, h * 0.7, 0.02], [0, h, 0.05]], 0.06, 9, 5), 0x3fc98a), bewege(blatt(0.6, 0.16, 0.3, 0x5fe0a0, 0x2fae78), [0.05, h * 0.3, 0], [0, 0.3, 0]), bewege(blatt(0.55, 0.15, 0.26, 0x5fe0a0, 0x2fae78), [0.02, h * 0.42, 0], [0, 2.8, 0]));
  c.dreht(d => { d.glanz(drehe([[0.07, -0.12], [0.09, 0.16], [0.18, 0.4], [0.46, 0.62]], 12, m => m.y > 0.45 ? 0xffe07a : GOLD), ring(0.46, 0.04, 0xfff0b0, [0, 0.62, 0], [PI / 2, 0, 0], 14, 4)); d.matt(drehe([[0.44, 0.61], [0.15, 0.38], [0.02, 0.16]], 12, f)); for (const k of [0, 1]) d.dreht(e => e.licht(ring(0.4, 0.03, BUNTE[(i + k) % 4], [0, 0, 0], [PI / 2, 0, 0], 16, 3)), [0, 0.7, 0], (o, T) => { const u = umlauf(T, 0.7, k / 2 + i * 0.3); o.position.y = 0.62 + u * 0.75; o.scale.setScalar(Math.max(0.001, (0.5 + u * 0.75) * Math.min(1, (1 - u) * 4))); }); }, [0, h + 0.08, 0.05], (o, T) => { const k = Math.max(0, Math.sin(T * 4.4 - i * 1.9)); o.rotation.set(0.85, 0, Math.sin(T * 1.5 + i) * 0.16); o.scale.setScalar(1 + k * 0.1); });
};

export const WELTEN = {
  // Aus dem Krater kommen Schnee und blaues Eis. Die Eisbahn läuft quer über den Planeten, darauf rutschen Pinguine und ein Küken mit Schlitten
  'Eisvulkan': w => {
    const b = w.fest, F = strom([[-40, 25, 3.06, 0.26], [-26, 14, 3.06, 0.36], [-3, 6, 3.06, 0.42], [13, -10, 3.06, 0.44], [3, -28, 3.06, 0.48], [-15, -52, 3.06, 0.54]], 40), eben = v => weich(1.0, 2.0, F.nah(v));
    b.matt(grund((v, h) => h > 0.026 ? 0xffffff : h > -0.014 ? 0xdcedff : 0xb0d3f8, v => (0.055 * welle(v, 4.2, 3.6, 4.4) + 0.02 * Math.sin(v.y * 10 + v.x * 8)) * eben(v), 6, 0.03), F.band(1.36, 0.0, () => 0xffffff, { m: 2 })); b.glanz(F.band(1, 0.025, (j, i) => [0x57c4ff, 0x84daff, 0x6acdff, 0x49b8f8][(i + j * 3) % 4], { m: 4 }));
    treibt(w, F, 7, c => c.licht(strich(0.55, 0.07, 0xf2fcff)), 0.13, { hoch: 0.04, weit: 0.75 });
    steht(w, c => { c.matt(vulkanberg()); c.glanz(zapfen(9)); c.licht(t(scheibe(0.42, 12), 0xb6f6ff, [0, 1.72, 0], [-PI / 2, 0, 0])); spuckt(c, 1.45, 11, 6, 1.15); }, -50, 33, 0.98, -0.12, 0.78, 0, 0.3);
    [ROT, 0, 0x24c0b0].forEach((f, i) => w.frei(c => i === 1 ? rodler(c) : surfer(c, f), (o, T) => { const u = umlauf(T, 0.13, i / 3 + 0.1), a = u * 10 + i * 2; F.stell(o, u, Math.sin(a) * 0.25, 0.08); aufrecht(o, 0.4, Math.cos(a) * 0.35); o.rotateZ(Math.cos(a) * 0.2); o.scale.setScalar(0.92 * Math.max(0.001, Math.min(1, u * 10, (1 - u) * 10))); }));
    // Iglu mit Licht, ein Küken schaut heraus
    steht(w, c => {
      const E = [[0.95, -0.3], [0.94, 0.1], [0.88, 0.38], [0.74, 0.64], [0.52, 0.84], [0.27, 0.95], [0, 1.0]]; c.matt(drehe(E, 16, m => (Math.floor((Math.atan2(m.z, m.x) + 7) * 1.2733 + E.findIndex(([, y]) => y > m.y) * 0.5) % 2 ? 0xffffff : 0xb4d3fa)), t(Rohr(0.3, 0.32, 0.5, 10), 0xeaf4ff, [0, 0.0, 0.92], [PI / 2, 0, 0]), ring(0.28, 0.075, 0xffffff, [0, 0.0, 1.17], [0, 0, 0], 12, 4), stab([0, 0.95, 0], [0, 1.45, 0], 0.03, HOLZ, 5)); c.licht(t(scheibe(0.27, 12), 0xffc24a, [0, 0.0, 1.175]));
      c.dreht(d => d.matt(t(feld([[0, 0.14], [0.42, 0], [0, -0.14]]), ROT), t(feld([[0, 0.14], [0, -0.14], [0.42, 0]].map(([x, y]) => [-x, y])), ROT, [0, 0, -0.004], [0, PI, 0])), [0.02, 1.33, 0], (o, T) => { o.rotation.y = Math.sin(T * 2.4) * 0.45; });
      c.dreht(d => d.matt(bewege([kopf(KUEKEN), bommelmuetze(0xff5f9a, 0.12)].flat(9), [0, 0, 0], [0, 0, 0], 0.44)), [0, 0.02, 1.0], (o, T) => { const k = weich(0.1, 0.25, umlauf(T, 0.3)) * (1 - weich(0.75, 0.9, umlauf(T, 0.3))); o.position.z = 0.85 + k * 0.45; o.rotation.y = Math.sin(T * 1.8) * 0.4 * k; });
    }, 50, 11, 0.95, -0.02, 0.3, -0.75, 0.15);
    // Schneemann winkt
    steht(w, c => {
      c.matt(t(Kugel(0.44, 1), 0xffffff, [0, 0.3, 0]), t(Kugel(0.33, 1), 0xffffff, [0, 0.86, 0]), schal(0x24c0b0, 1.08, 0, 0.25), mal(3, i => t(Kugel(0.045, 0), NACHT, [0, 0.74 + i * 0.13 - 0.02, 0.33 - Math.abs(i - 1) * 0.015])), stab([-0.28, 0.9, 0], [-0.75, 0.7, 0.1], 0.03, HOLZ, 4));
      c.dreht(d => d.matt(t(Kugel(0.27, 1), 0xffffff), augen(0.1, 0.06, 0.245, 0.042), laecheln(0.09, -0.03, 0.25), t(Kegel(0.05, 0.32, 5), 0xff8a1f, [0, 0, 0.38], [PI / 2, 0, 0]), t(Rohr(0.2, 0.25, 0.27, 9), 0x3f8cff, [0.02, 0.33, 0], [0, 0, -0.12]), t(Rohr(0.27, 0.27, 0.05, 9), 0x2f6fd8, [0, 0.21, 0], [0, 0, -0.12])), [0, 1.3, 0], (o, T) => { o.rotation.z = Math.sin(T * 1.7) * 0.1; });
      c.dreht(d => d.matt(stab([0, 0, 0], [0.42, 0.24, 0], 0.03, HOLZ, 4), stab([0.36, 0.2, 0], [0.42, 0.4, 0], 0.022, HOLZ, 4), stab([0.36, 0.2, 0], [0.56, 0.24, 0], 0.022, HOLZ, 4)), [0.28, 0.92, 0], (o, T) => { o.rotation.z = 0.25 + Math.sin(T * 5) * 0.35; });
    }, -40, -19, 0.86, 0, 0.42, 0.2);
    for (const [l, br, g] of [[-76, 0, 0.95], [-92, 14, 0.8], [80, -8, 0.95], [92, 12, 1.05], [84, 32, 0.8]]) steht(w, c => c.matt(tanne()), l, br, g, -0.05, 0.4, l, 0.3);
    for (const [l, br, g] of [[62, -20, 1], [-66, -20, 0.95], [31, -33, 0.85], [-33, -44, 0.8]]) steht(w, c => c.glanz([[0, 1.0, 0.17, 0, 0], [0.27, 0.68, 0.13, -0.4, 1], [-0.26, 0.74, 0.14, 0.4, 2], [0.05, 0.5, 0.12, 0.1, 1]].flatMap(([x, h, r, d, f], i) => bewege(kristall(h, r, [EIS, HELLEIS, TIEFEIS][f]), [x, -0.08, i === 3 ? 0.22 : 0], [0, 0, d]))), l, br, g, 0, 0.45);
    steigt(b, 9, [0.3, 3.2, 2.7], c => c.matt(t(okta(0.055), 0xffffff)), -4.2, 0.16, 2.2); funkelt((bau, lauf) => w.frei(bau, lauf), [[0.2, 0.5, 3.35, 0.34], [0.9, -0.7, 3.25, 0.34], [2.6, -1.0, 2.1, 0.34], [-2.6, -1.1, 1.9, 0.34]], 0xffffff, 0.5);
    w.luft = [0xd2efff, 0.95];
  },
  // Beim Landen laufen Klangwellen über den Boden. Vorn spielt ein Küken Xylofon mit den Füßen, dahinter singt der Chor der Steine
  'Klangwelt': w => {
    const b = w.fest, Z = richtung([36, 50]), drauf = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), Z), flach = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), Z), n = 17, RILLEN = [0x6a43d6, 0x7e59ea, 0x5d39c6, 0x7e59ea];
    const kugel = drehe(mal(n + 1, i => { const d = PI * (1 - i / n); return [[Math.max(0, Math.sin(d) * 3), Math.cos(d) * 3]]; }), 44, m => RILLEN[Math.min(n - 1, Math.floor(Math.acos(Math.max(-1, Math.min(1, m.y / m.length()))) / PI * n)) % 4]); kugel.applyQuaternion(drauf); b.matt(kugel);
    [0xffe04a, 0x4ff0d8, 0xff8ad0].forEach((f, i) => w.frei(c => c.licht(ring(1, 0.03, f, [0, 0, 0], [0, 0, 0], 48, 3)), (o, T) => { const d = 0.28 + umlauf(T, 0.17, i / 3) * 2.1; o.position.copy(Z).multiplyScalar(Math.cos(d) * 3.02); o.quaternion.copy(flach); o.scale.setScalar(Math.sin(d) * 3.02); }));
    // Orgel aus dem Boden: Die Pfeife, die gerade spielt, hüpft, und aus ihrem Schlitz leuchtet es
    steht(w, c => { c.matt(t(Kiste(2.5, 0.42, 0.62, 0.12), 0x8a4a2e, [0, 0.02, 0]), t(Kiste(2.62, 0.12, 0.72, 0.05), 0xb0643a, [0, 0.24, 0])); [1.05, 1.5, 1.95, 2.2, 1.8, 1.35].forEach((h, i) => { const k = T => Math.max(0, Math.sin(T * 4.4 - i * 1.047)) ** 2; c.dreht(d => { d.glanz(drehe([[0.07, 0], [0.18, 0.34], [0.18, h], [0.13, h]], 10, m => m.y > h - 0.14 ? 0xfff0b0 : i % 2 ? 0xffd05a : GOLD), t(scheibe(0.15, 10), 0x7a4a10, [0, h - 0.01, 0], [-PI / 2, 0, 0])); d.matt(t(kasten(0.17, 0.1, 0.05), NACHT, [0, 0.5, 0.165])); d.dreht(e => e.licht(t(kasten(0.17, 0.1, 0.06), 0xfff6c0)), [0, 0.5, 0.17], (o, T) => { o.scale.setScalar(k(T) > 0.35 ? 1 : 0.001); }); }, [(i - 2.5) * 0.4, 0.28, 0], (o, T) => { o.position.y = 0.28 + k(T) * 0.14; o.scale.set(1 + k(T) * 0.06, 1, 1 + k(T) * 0.06); }); }); }, -56, 33, 1.05, 0, 0.42, 0.15, 0.35);
    // Xylofon: Das Küken hüpft von Stein zu Stein, jeder leuchtet beim Auftreten kurz auf
    const wo = i => [-42 + i * 10.5, -14 - 14 * Math.sin(i / 8 * PI)], stelle = T => { const q = umlauf(T, 0.115) * 16, vor = q < 8; return { i: vor ? q : 16 - q, f: q % 1, vor, steht: vor ? Math.floor(q) : 16 - Math.floor(q) }; };
    LIED.forEach((f, i) => { const [l, br] = wo(i), L = 1.12 - i * 0.055, m = stand(l, br, 1, 0.05, 1); w.frei(c => { c.matt(t(Kiste(0.34, 0.15, L, 0.05), f), [-1, 1].map(q => t(Kugel(0.055, 0), GOLD, [0, 0.085, q * (L / 2 - 0.12)]))); c.dreht(d => d.licht(t(kasten(0.37, 0.165, L + 0.03), 0xfffbe0)), [0, 0, 0], (o, T) => { const s = stelle(T); o.visible = s.steht === i && s.f < 0.3; }); }, (o, T) => { const s = stelle(T), k = s.steht === i ? Math.max(0, 1 - s.f * 2.2) : 0; m.decompose(o.position, o.quaternion, o.scale); o.position.setLength(o.position.length() - 0.05 * k + 0.02); }); });
    w.frei(c => c.matt(bewege([punkt(KUEKEN), [-1, 1].map(q => t(scheibe(0.055, 7), NACHT, [q * 0.17, 0.72, 0.335], [-0.1, q * 0.4, 0]))].flat(9), [0, 0, 0], [0, 0, 0], 0.78)), (o, T) => { const s = stelle(T), [l, br] = wo(s.i); stand(l, br, 1, 0.1 + Math.sin(s.f * PI) * 0.5, 0.34, s.vor ? 0.35 : -0.35).decompose(o.position, o.quaternion, o.scale); o.rotateZ(Math.sin(s.f * 6.2832) * 0.14); });
    // Chor der Steine
    [[-31, 9, 1.02, 0xff7a5a, 0], [-6, 1, 1.18, 0xffc93a, 1], [19, 8, 1.0, 0x2fd0c0, 0], [40, -1, 0.86, 0xff8ac8, 1]].forEach(([l, br, g, f, zu], i) => steht(w, c => saenger(c, f, i, !!zu), l, br, g, -0.05, 0.42, (l < 0 ? 0.2 : -0.2)));
    noten(b, 3, [-1.4, 1.5, 3.0], 1.05, 1.5, 0.36, 0.3); noten(b, 3, [0.95, 1.4, 3.1], 1.05, 1.4, 0.33, 0.3, 1); noten(b, 3, [2.7, 0.6, 2.4], 0.95, 1.4, 0.38, 0.25, 2); noten(b, 3, [-2.6, 0.2, 2.4], 0.95, 1.4, 0.35, 0.25, 3);
    for (const [l, br, f, h, g] of [[-72, 2, 0xff6fae, 1.0, 1.0], [-60, -17, 0xff8a5c, 0.75, 0.9], [66, -14, 0xff6fae, 0.85, 0.95]]) steht(w, c => trompete(c, f, l, h), l, br, g, 0, 0.45, l < 0 ? 0.35 : -0.35, 0.2);
    // Trommel, auf der die Schlägel von allein tanzen
    steht(w, c => c.dreht(d => {
      d.matt(t(Rohr(0.68, 0.6, 0.78, 14), m => m.y > 0.4 + (Math.floor((Math.atan2(m.z, m.x) + 7) * 2.23) % 2 ? 0.14 : -0.14) ? ROT : 0xffffff, [0, 0.4, 0]), t(scheibe(0.64, 16), 0xfff0d0, [0, 0.83, 0], [-PI / 2, 0, 0])); d.glanz(ring(0.68, 0.06, GOLD, [0, 0.8, 0], [PI / 2, 0, 0], 16, 4), ring(0.61, 0.06, GOLD, [0, 0.02, 0], [PI / 2, 0, 0], 16, 4));
      for (const q of [-1, 1]) d.dreht(e => e.matt(stab([0, 0, 0], [-q * 0.66, -0.28, 0], 0.045, 0xffd9a0, 5), t(Kugel(0.14, 1), 0xff6fae, [-q * 0.7, -0.3, 0])), [q * 0.86, 1.32, 0.1], (o, T) => { o.rotation.z = -q * Math.max(0, Math.sin(T * 7 + (q > 0 ? PI : 0))) * 0.6; });
    }, [0, 0, 0], (o, T) => { o.rotation.set(0.42, 0, Math.sin(T * 7) * 0.02); }), 86, 17, 0.98, -0.05, 0.42, -0.2, 0.4);
    w.luft = [0xd8b8ff, 0.95];
  },
};

export const FUNDE = {
  // Innen glüht er, oben dampft er, und unten wird es nass
  'Heißer Schneeball': passt(0.9, -0.04, b => {
    b.dreht(c => {
      c.matt(t(Kugel(0.54, 2), m => m.y > 0.36 ? 0xffd9b0 : m.y < -0.3 ? 0xcfe4ff : 0xffffff, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0.03), [-1, 1].flatMap(q => [t(scheibe(0.075, 9), NACHT, [q * 0.18, 0.08, 0.512], [-0.15, q * 0.35, 0], [1, 1.2, 1]), t(scheibe(0.08, 8), 0xff9a8a, [q * 0.32, -0.08, 0.44], [0.1, q * 0.65, 0]), stab([q * 0.11, 0.24, 0.49], [q * 0.26, 0.21, 0.46], 0.02, NACHT, 4)]), t(new THREE.TorusGeometry(0.075, 0.022, 4, 10), NACHT, [0, -0.1, 0.535], [0.1, 0, 0], [1, 0.8, 1]));
      c.licht([[-0.95, 0.15], [0.95, 0.1], [2.1, 0.35], [3.0, 0.2], [-2.1, 0.15]].map(([a, ab]) => t(rohrform(mal(4, i => { const e = 0.5 + ab + i * 0.24, w = a + (i % 2 ? 0.14 : -0.1), r = 0.545; return [[Math.sin(e) * Math.sin(w) * r, Math.cos(e) * r, Math.sin(e) * Math.cos(w) * r]]; }), 0.022, 6, 4), 0xff7a1f)));
      for (const [i, [x, z, g]] of [[0, 0.02, 1], [-0.17, 0.05, 0.7], [0.18, 0, 0.75]].entries()) c.dreht(d => d.licht(drehe([[0.05, -0.05], [0.15, 0.08], [0.11, 0.22], [0, 0.44]], 7, 0xff7a1f), drehe([[0.03, -0.02], [0.09, 0.07], [0.06, 0.15], [0, 0.27]], 7, 0xffe04a, ([r, y], a) => [Math.cos(a) * r, y, Math.sin(a) * r + 0.075])), [x, 0.46, z], (o, T) => { o.scale.set(g, g * (1 + Math.sin(T * 9 + i * 2) * 0.2), g); o.rotation.z = Math.sin(T * 6 + i) * 0.12 - x * 0.6; });
      for (const q of [-1, 1]) c.dreht(d => d.glanz(t(Kugel(0.055, 1), 0x8fdcff, [0, 0, 0], [0, 0, 0], [0.85, 1.3, 0.85])), [q * 0.36, 0.2, 0.42], (o, T) => { const u = umlauf(T, 0.55, q * 0.25); o.position.set(q * (0.36 + Math.sin(u * PI) * 0.06), 0.24 - u * 0.5, 0.43 - Math.abs(u - 0.4) * 0.1); o.scale.setScalar(Math.sin(u * PI) ** 0.5 + 0.01); });
    }, [0, 0.0, 0], (o, T) => { o.rotation.set(0.05, Math.sin(T * 0.8) * 0.3, Math.sin(T * 13) * 0.012); });
    b.glanz(t(Rohr(0.62, 0.68, 0.05, 14), 0x7fd4ff, [0, -0.56, 0], [0, 0, 0], [1.15, 1, 0.9])); for (const i of [0, 1, 2]) b.dreht(c => c.glas(t(Kugel(0.13, 1), 0xffffff)), [0, 0.5, -0.1], (o, T) => { const u = umlauf(T, 0.45, i / 3); o.position.set((i - 1) * 0.36 + Math.sin(u * 5 + i) * 0.08, 0.42 + u * 0.42, -0.12); o.scale.setScalar(Math.max(0.001, Math.sin(u * PI) * (0.7 + u * 0.7))); });
  }),
  // Eine Kerze, die nie warm wird
  'Eiszapfen mit Docht': passt(0.8, -0.12, b => {
    b.glanz(drehe([[0.2, -0.78], [0.56, -0.72], [0.62, -0.58], [0.5, -0.62], [0.2, -0.64]], 16, GOLD), drehe([[0.26, -0.66], [0.28, -0.44], [0.22, -0.44]], 12, 0xffe07a), ring(0.17, 0.05, GOLD, [0.74, -0.6, 0], [0, 0, 0], 12, 5));
    b.glanz(drehe([[0.23, -0.5], [0.24, -0.1], [0.19, 0.2], [0.2, 0.32], [0, 0.35]], 8, m => m.y > 0.2 ? 0xd8f6ff : Math.floor((Math.atan2(m.z, m.x) + 7) * 1.28) % 2 ? EIS : HELLEIS), mal(6, i => { const a = i / 6 * 6.2832 + 0.3, l = 0.22 + los(i) * 0.3; return t(Kegel(0.065, l, 5), i % 2 ? HELLEIS : 0xd8f6ff, [Math.cos(a) * 0.215, 0.3 - l / 2, Math.sin(a) * 0.215], [PI, 0, 0]); }), mal(5, i => t(Kegel(0.06, 0.26 + los(i) * 0.1, 5), i % 2 ? EIS : HELLEIS, [Math.cos(i * 1.257 + 0.6) * 0.55, -0.78, Math.sin(i * 1.257 + 0.6) * 0.55], [PI, 0, 0]))); b.matt(stab([0, 0.32, 0], [0.02, 0.45, 0], 0.022, NACHT, 5));
    b.dreht(c => { c.licht(drehe([[0.02, 0], [0.13, 0.12], [0.1, 0.26], [0, 0.47]], 8, 0xff9a2a), drehe([[0.01, 0.03], [0.085, 0.11], [0.06, 0.2], [0, 0.32]], 8, 0xfff0a0, ([r, y], a) => [Math.cos(a) * r, y, Math.sin(a) * r + 0.06])); }, [0.02, 0.42, 0], (o, T) => { o.scale.set(1 + Math.sin(T * 8) * 0.06, 1 + Math.sin(T * 6.3) * 0.12, 1); o.rotation.z = Math.sin(T * 3.1) * 0.1; });
    b.dreht(c => c.schein(schimmer(0.8, 0xa86a1c)), [0.02, 0.58, -0.25], (o, T) => { o.scale.setScalar(1 + Math.sin(T * 6.3) * 0.06); }); funkelt((bau, lauf) => b.dreht(bau, [0, 0, 0], lauf), [[-0.24, 0.1, 0.25, 0.17], [0.2, -0.3, 0.28, 0.15], [-0.5, -0.6, 0.35, 0.14]], 0xffffff, 0.6);
  }),
  // Schwer zu fahren, aber er rostet nicht
  'Schlittschuh aus Stein': passt(0.88, -0.08, b => {
    b.dreht(c => {
      const G = 0xa9adc8, D = 0x7d82a6, H = 0xc6cadf; c.matt(t(Kiste(0.44, 0.62, 0.46, 0.12), m => m.y > 0.28 ? H : G, [0, 0.28, -0.24], [0, 0, 0], [1, 1, 1], 0.06), t(Kiste(0.44, 0.36, 0.98, 0.13), G, [0, 0.0, 0.03], [0, 0, 0], [1, 1, 1], 0.06), t(Kugel(0.24, 1), H, [0, 0.0, 0.42], [0, 0, 0], [0.98, 0.78, 1], 0.05), t(Kiste(0.5, 0.11, 1.12, 0.04), D, [0, -0.2, 0.08]), t(new THREE.TorusGeometry(0.2, 0.07, 5, 11), D, [0, 0.6, -0.24], [PI / 2, 0, 0], [1.05, 1.1, 1]), t(scheibe(0.17, 10), 0x3a3e66, [0, 0.605, -0.24], [-PI / 2, 0, 0]));
      c.matt(mal(4, i => [stab([-0.13, 0.42 - i * 0.1, 0.0 + i * 0.075], [0.13, 0.36 - i * 0.1, 0.02 + i * 0.075], 0.026, 0xffffff, 4), stab([0.13, 0.42 - i * 0.1, 0.0 + i * 0.075], [-0.13, 0.36 - i * 0.1, 0.02 + i * 0.075], 0.026, 0xffffff, 4)]), [-1, 1].map(q => t(rohrform([[q * 0.04, 0.46, 0.0], [q * 0.18, 0.55, 0.08], [q * 0.24, 0.42, 0.1], [q * 0.06, 0.44, 0.03]], 0.024, 8, 4), 0xffffff)));
      c.matt([[[0.225, 0.42, -0.3], [0.226, 0.3, -0.2], [0.226, 0.2, -0.3], [0.226, 0.08, -0.18]], [[0.226, 0.1, 0.12], [0.227, 0.0, 0.22], [0.226, -0.08, 0.14]]].map(p => t(rohrform(p, 0.014, 5, 3), 0x565b86)), t(Kugel(0.13, 0), 0x4fc06a, [-0.1, 0.62, -0.42], [0, 0, 0], [1.5, 0.6, 1]), t(Kugel(0.09, 0), 0x6fd77f, [0.1, 0.56, -0.47], [0, 0, 0], [1.3, 0.8, 1]), stab([-0.08, 0.64, -0.42], [-0.12, 0.84, -0.4], 0.016, 0x4fc06a, 4), t(Kugel(0.055, 0), 0xffd23f, [-0.12, 0.86, -0.4]));
      c.glanz([-1, 1].map(q => t(kasten(0.07, 0.17, 0.1), 0xffd23f, [0, -0.32, q * 0.3 + 0.06])), t(kasten(0.06, 0.12, 1.12), 0xffc21f, [0, -0.42, 0.06]), t(rohrform([[0, -0.42, 0.6], [0, -0.38, 0.75], [0, -0.24, 0.79]], 0.05, 6, 5), 0xffc21f));
    }, [0, 0.06, 0], (o, T) => { const u = T * 1.5; o.position.x = Math.sin(u) * 0.16; o.rotation.set(0, -0.95 + Math.sin(u * 0.5) * 0.12, Math.cos(u) * -0.1); });
    b.glanz(t(Rohr(0.86, 0.82, 0.09, 16), HELLEIS, [0, -0.5, 0])); b.licht(ring(0.52, 0.014, 0xffffff, [-0.12, -0.45, 0.12], [PI / 2, 0, 0], 20, 3, 4.6)); funkelt((bau, lauf) => b.dreht(bau, [0, 0, 0], lauf), [[0.5, -0.4, 0.5, 0.17], [-0.55, -0.35, 0.45, 0.15]], 0xffffff, 0.6);
  }),
  // Ganz aus Eis, sogar der Schnabel
  'Pinguin aus Eis': passt(0.88, -0.04, b => {
    b.dreht(c => {
      c.glanz(t(Kugel(0.4, 1), 0x59bdf5, [0, -0.12, 0], [0, 0, 0], [0.95, 1.2, 0.88]), t(Kugel(0.35, 1), 0xe6faff, [0, -0.15, 0.1], [0, 0, 0], [0.88, 1.14, 0.84]), t(Kugel(0.3, 1), 0x59bdf5, [0, 0.46, 0.02]), [-1, 1].flatMap(q => [t(scheibe(0.135, 9), 0xf2fdff, [q * 0.115, 0.5, 0.29], [-0.05, q * 0.35, 0], [1, 1.15, 1]), t(Kugel(0.14, 0), 0x3aa0e8, [q * 0.17, -0.58, 0.16], [0, 0, 0], [1, 0.5, 1.5])]), t(Kegel(0.09, 0.24, 4), 0x2f8cf0, [0, 0.38, 0.37], [PI / 2, 0, 0], [1.25, 1, 1])); c.matt([-1, 1].map(q => t(scheibe(0.058, 8), NACHT, [q * 0.11, 0.51, 0.308], [-0.05, q * 0.35, 0], [1, 1.2, 1])));
      for (const q of [-1, 1]) c.dreht(d => d.glanz(t(Kugel(0.19, 0), 0x3aa0e8, [q * 0.08, -0.2, 0], [0, 0, q * 0.3], [0.45, 1.6, 0.9])), [q * 0.36, 0.14, 0], (o, T) => { o.rotation.z = q * (0.25 + Math.max(0, Math.sin(T * 3.2)) * 0.55); });
    }, [0, 0.05, 0], (o, T) => { o.rotation.z = Math.sin(T * 3.2) * 0.09; o.rotation.y = Math.sin(T * 0.9) * 0.3; });
    b.glanz(t(Kiste(1.05, 0.22, 0.85, 0.07), HELLEIS, [0, -0.68, 0.02])); b.matt(t(Kiste(1.0, 0.06, 0.8, 0.03), 0xffffff, [0, -0.57, 0.02])); funkelt((bau, lauf) => b.dreht(bau, [0, 0, 0], lauf), [[0.42, 0.62, 0.3, 0.18], [-0.45, 0.1, 0.35, 0.16], [0.4, -0.5, 0.5, 0.15]], 0xffffff, 0.6);
  }),
  // Hält seit tausend Jahren warm
  'Isolierkanne mit Lava': passt(0.88, -0.03, b => {
    const S = 0x3f6fd8, H = 0x5c8cf0; b.dreht(c => {
      c.glanz(drehe([[0.27, -0.55], [0.3, -0.48], [0.3, 0.3], [0.2, 0.46], [0.19, 0.56]], 14, m => m.y > 0.31 ? 0xdfe8fa : m.y > 0.05 ? H : m.y > -0.2 ? S : H), t(Rohr(0.312, 0.312, 0.16, 14), ROT, [0, -0.06, 0]), ring(0.19, 0.04, 0xffffff, [0, 0.56, 0], [PI / 2, 0, 0], 12, 4)); c.matt(t(rohrform([[0.28, 0.24, 0], [0.55, 0.2, 0], [0.55, -0.32, 0], [0.28, -0.36, 0]], 0.05, 10, 5), NACHT), t(scheibe(0.29, 12), NACHT, [0, -0.55, 0], [PI / 2, 0, 0])); c.licht(t(scheibe(0.165, 12), 0xffb02a, [0, 0.57, 0], [-PI / 2, 0, 0]));
    }, [0.3, 0.16, 0], (o, T) => { o.rotation.z = 1.02 + Math.sin(T * 1.4) * 0.03; });
    b.dreht(c => c.licht(t(rohrform([[-0.2, 0.44, 0], [-0.36, 0.42, 0.01], [-0.45, 0.24, 0.02], [-0.47, -0.32, 0.02]], 0.07, 14, 7), m => Math.sin(m.y * 22) > 0.2 ? 0xffd23f : 0xff6a1f)), [0, 0, 0], (o, T) => { o.scale.x = 1 + Math.sin(T * 7) * 0.025; o.position.x = Math.sin(T * 7) * 0.008; });
    b.matt(bewege([drehe([[0.2, -0.76], [0.26, -0.72], [0.31, -0.32], [0.27, -0.32]], 14, m => m.y > -0.42 ? 0xffffff : ROT), t(rohrform([[0.29, -0.42, 0], [0.46, -0.44, 0], [0.44, -0.62, 0], [0.27, -0.62, 0]], 0.04, 8, 5), ROT)], [-0.46, 0, 0.02]));
    b.licht(t(scheibe(0.275, 12), 0xff7a1f, [-0.46, -0.35, 0.02], [-PI / 2, 0, 0])); for (const i of [0, 1, 2]) b.dreht(c => c.licht(t(Kugel(0.055, 0), 0xffd23f)), [0, -0.33, 0], (o, T) => { const u = umlauf(T, 0.8, i / 3); o.position.set(-0.46 + (i - 1) * 0.14, -0.35 + Math.sin(u * PI) * 0.12, 0.14 - Math.abs(i - 1) * 0.08); o.scale.setScalar(Math.sin(u * PI) + 0.01); });
    b.dreht(c => c.schein(schimmer(0.62, 0xb0481a)), [-0.4, -0.2, -0.35], (o, T) => { o.scale.setScalar(1 + Math.sin(T * 3) * 0.08); });
  }),
  // Sie biegt sich beim Singen
  'Singende Säge': passt(0.9, -0.04, b => {
    const glied = i => { const h = 0.26, W = y => 0.27 - (i * h + y) * 0.13, p = [[-W(0), 0]]; for (let k = 0; k < 3; k++) p.push([W(k * h / 3), k * h / 3], [W((k + 0.5) * h / 3) + 0.085, (k + 0.35) * h / 3]); p.push([W(h), h], [-W(h), h]); const f = new THREE.Shape(p.map(([x, y]) => new THREE.Vector2(x, y))); return t(new THREE.ExtrudeGeometry(f, { depth: 0.05, bevelEnabled: false }), i % 2 ? 0xdde7f8 : 0xc4d2ec, [0, 0, -0.025]); };
    const baue = (c, i) => { c.glanz(glied(i)); if (i === 2) { c.matt(augen(0.085, 0.17, 0.03, 0.05), [-1, 1].map(q => stab([q * 0.04, 0.26, 0.03], [q * 0.13, 0.27, 0.03], 0.014, NACHT, 4))); c.dreht(d => d.matt(t(scheibe(0.062, 10), NACHT), t(scheibe(0.032, 6), 0xff6f86, [0, -0.025, 0.004])), [0, 0.05, 0.032], (o, T) => { const a = Math.max(0, Math.sin(T * 3.4)); o.scale.set(0.8 + a * 0.3, 0.35 + a * 1.0, 1); }); } if (i < 4) c.dreht(d => baue(d, i + 1), [0, 0.26, 0], (o, T) => { o.rotation.z = Math.sin(T * 1.7 - i * 0.55) * 0.2; }); };
    b.dreht(c => { c.matt(t(Kiste(0.62, 0.17, 0.13, 0.05), 0xc97f45, [0, -0.04, 0]), t(rohrform([[-0.24, -0.08, 0], [-0.28, -0.36, 0], [0, -0.46, 0], [0.28, -0.36, 0], [0.24, -0.08, 0]], 0.075, 14, 6), 0xb06a34), [-1, 1].map(q => t(Kugel(0.045, 0), GOLD, [q * 0.17, -0.03, 0.07]))); baue(c, 0); }, [0, -0.36, 0], (o, T) => { o.rotation.z = Math.sin(T * 1.7 + 0.6) * -0.1; });
    b.dreht(c => { c.matt(stab([-0.62, 0, 0], [0.62, 0.05, 0], 0.03, 0x7a3f22, 5), t(kasten(1.12, 0.03, 0.03), 0xffffff, [0, -0.07, 0]), t(kasten(0.08, 0.14, 0.05), NACHT, [0.56, -0.02, 0]), t(kasten(0.05, 0.1, 0.05), 0x7a3f22, [-0.6, -0.03, 0])); }, [0, -0.22, 0.16], (o, T) => { o.position.x = Math.sin(T * 3.4) * 0.2; o.rotation.z = 0.12; });
    noten(b, 3, [0.5, 0.05, 0.1], 0.5, 0.75, 0.5, 0.12);
  }),
  // Grauer Stein mit Kratern, oben ein Fell
  'Trommel aus Mondstein': b => {
    b.dreht(c => {
      c.matt(drehe([[0.42, -0.5], [0.54, -0.36], [0.62, 0.0], [0.6, 0.3]], 14, m => Math.sin(m.x * 9 + m.y * 5) + Math.sin(m.z * 8) > 0.3 ? 0xc9cde4 : 0xb2b7d6), mal(9, i => { const a = i * 0.72 - 0.9, y = [-0.18, 0.06, -0.3, 0.12, -0.08][i % 5], r = 0.62 - Math.max(0, -y - 0.02) * 0.24; return [t(scheibe(0.1 + (i % 3) * 0.025, 8), 0x8a90b8, [Math.sin(a) * r, y, Math.cos(a) * r], [0.12, a, 0]), t(scheibe(0.06 + (i % 3) * 0.018, 7), 0x6f75a2, [Math.sin(a) * (r + 0.012), y - 0.015, Math.cos(a) * (r + 0.012)], [0.12, a, 0])]; }), t(Rohr(0.64, 0.64, 0.13, 16), 0xe05a6a, [0, 0.33, 0]), t(scheibe(0.62, 16), 0xfff0d0, [0, 0.4, 0], [-PI / 2, 0, 0]));
      c.glanz(ring(0.64, 0.04, GOLD, [0, 0.4, 0], [PI / 2, 0, 0], 18, 4), ring(0.47, 0.045, GOLD, [0, -0.46, 0], [PI / 2, 0, 0], 16, 4), mal(8, i => { const a = i * PI / 4 + 0.2, e = a + PI / 8 * (i % 2 ? 1 : -1); return stab([Math.sin(a) * 0.66, 0.27, Math.cos(a) * 0.66], [Math.sin(e) * 0.56, -0.4, Math.cos(e) * 0.56], 0.022, GOLD, 4); }));
    }, [0, -0.12, 0], (o, T) => { o.rotation.set(0.34, 0, Math.sin(T * 7) * 0.02); o.scale.y = 1 - Math.abs(Math.sin(T * 7)) * 0.02; });
    for (const q of [-1, 1]) b.dreht(c => c.matt(stab([0, 0, 0], [-q * 0.52, -0.3, 0.06], 0.038, 0xe0a060, 5), t(Kugel(0.105, 1), 0xffffff, [-q * 0.55, -0.32, 0.06])), [q * 0.8, 0.72, 0.2], (o, T) => { o.rotation.z = -q * Math.max(0, Math.sin(T * 7 + (q > 0 ? PI : 0))) * 0.62; });
  },
  // Er kennt nur ein Lied
  'Muschel mit Ohrwurm': passt(0.92, 0, b => {
    // Eine Schale ist ein Fächer aus Rippen, innen heller. Die eine liegt, die andere steht offen dahinter
    const schale = () => { const l = [], n = 9, p = (a, r, z) => [Math.sin(a) * r, Math.cos(a) * r, z]; for (let i = 0; i < n; i++) { const a = -1.3 + i / n * 2.6, e = a + 2.6 / n, m = (a + e) / 2, k = 1 - Math.abs(m) * 0.12, P = [Math.sin(m) * 0.12, 0, 0], A = p(a, 0.93 * k, 0.1), C = p(e, 0.93 * k, 0.1), M = p(m, 1.02 * k, 0.26); l.push([P, M, A], [P, C, M], [[P[0], 0, -0.05], [A[0], A[1], 0.04], [M[0], M[1], 0.2]], [[P[0], 0, -0.05], [M[0], M[1], 0.2], [C[0], C[1], 0.04]]); } let z = -1; return t(Dreiecke(l), () => { z++; return z % 4 > 1 ? 0xff7a9c : Math.floor(z / 4) % 2 ? 0xffc2d2 : 0xff9ab6; }); };
    b.matt(bewege([schale()], [0, -0.52, -0.3], [-0.12, 0, 0], 1.12), bewege([schale()], [0, -0.56, -0.3], [PI / 2 - 0.12, 0, 0], 1.0), t(Kiste(0.5, 0.2, 0.22, 0.07), 0xff5f88, [0, -0.52, -0.34]));
    b.dreht(c => {
      const G = 0xb8e24a; c.matt(t(rohrform([[0, -0.3, 0.05], [0.09, -0.1, 0.04], [-0.06, 0.16, 0], [0, 0.4, 0]], 0.13, 12, 8), m => Math.sin(m.y * 30) > 0.1 ? G : 0x9ccb35), t(Kugel(0.21, 1), G, [0, 0.52, 0.02]), [-1, 1].flatMap(q => [t(scheibe(0.075, 9), 0xffffff, [q * 0.085, 0.57, 0.205], [-0.1, q * 0.3, 0]), t(scheibe(0.04, 7), NACHT, [q * 0.08, 0.57, 0.217], [-0.1, q * 0.3, 0]), t(Rohr(0.115, 0.115, 0.09, 11), 0xff4f5e, [q * 0.235, 0.52, 0.02], [0, 0, PI / 2]), t(Rohr(0.075, 0.075, 0.1, 9), 0x2b3270, [q * 0.25, 0.52, 0.02], [0, 0, PI / 2])]), laecheln(0.065, 0.46, 0.215), t(new THREE.TorusGeometry(0.245, 0.04, 5, 12, PI), 0x2b3270, [0, 0.54, 0.02]));
    }, [0, -0.3, 0.12], (o, T) => { const k = Math.abs(Math.sin(T * 3.6)); o.position.y = -0.34 + k * 0.08; o.rotation.set(0, 0, Math.sin(T * 3.6) * 0.17); o.scale.y = 0.96 + k * 0.06; });
    noten(b, 3, [0.55, -0.05, 0.2], 0.5, 0.8, 0.5, 0.12); noten(b, 2, [-0.55, 0.0, 0.2], 0.46, 0.75, 0.45, 0.12, 2);
  }),
  // Aus Gold, davor hat jede Note Respekt
  'Goldener Notenschlüssel': passt(0.92, -0.04, b => {
    b.matt(mal(5, i => t(kasten(1.66, 0.028, 0.02), 0xffffff, [0, -0.44 + i * 0.17, -0.12])), [[0.55, -0.27, 0xff8ad0], [-0.62, 0.07, 0x4ff0d8]].map(([x, y, f]) => bewege(note(f).flat(9), [x, y, -0.06], [0, 0, 0], 0.62)));
    b.dreht(c => c.glanz(t(rohrform([[-0.15, -0.6, 0.02], [-0.08, -0.74, 0.02], [0.06, -0.73, 0.01], [0.12, -0.58, 0], [0.06, -0.1, -0.03], [-0.03, 0.36, -0.03], [0.0, 0.66, 0], [0.1, 0.8, 0.01], [0.18, 0.66, 0.02], [0.1, 0.44, 0.03], [-0.14, 0.2, 0.03], [-0.32, -0.04, 0.03], [-0.29, -0.3, 0.03], [-0.04, -0.43, 0.03], [0.24, -0.34, 0.03], [0.32, -0.12, 0.03], [0.18, 0.05, 0.03], [-0.02, 0.03, 0.03], [-0.13, -0.1, 0.04], [-0.07, -0.23, 0.05]], 0.06, 72, 7), m => m.y > 0.3 ? 0xffd95a : GOLD), t(Kugel(0.11, 1), GOLD, [-0.13, -0.6, 0.02]), t(Kugel(0.085, 1), GOLD, [-0.05, -0.24, 0.05])), [0, 0, 0.06], (o, T) => { o.rotation.y = Math.sin(T * 1.1) * 0.55; o.position.y = Math.sin(T * 1.7) * 0.03; });
    funkelt((bau, lauf) => b.dreht(bau, [0, 0, 0], lauf), [[0.24, 0.62, 0.25, 0.2], [-0.36, -0.05, 0.25, 0.18], [0.36, -0.2, 0.25, 0.17]], 0xffffff, 0.6);
  }),
  // Einmal anschlagen, und ein ganzer Berg stimmt
  'Stimmgabel für Riesen': passt(0.86, -0.06, b => {
    const S = 0xdbe6fa; b.dreht(c => {
      c.glanz(t(rohrform([[-0.25, 0.1, 0], [-0.2, -0.08, 0], [0, -0.18, 0], [0.2, -0.08, 0], [0.25, 0.1, 0]], 0.085, 14, 7), S), stab([0, -0.18, 0], [0, -0.56, 0], 0.085, S, 8), t(Kugel(0.13, 1), GOLD, [0, -0.32, 0], [0, 0, 0], [1, 0.6, 1])); for (const q of [-1, 1]) c.dreht(d => d.glanz(stab([0, 0, 0], [0, 0.72, 0], 0.085, S, 8), t(Kugel(0.088, 1), 0xf4f8ff, [0, 0.72, 0])), [q * 0.25, 0.08, 0], (o, T) => { o.rotation.z = q * Math.sin(T * 41) * 0.045; });
      for (const q of [-1, 1]) for (const k of [0, 1]) c.dreht(d => d.licht(ring(0.24, 0.025, k ? 0xffe04a : 0x7fe6ff, [0, 0, 0], [0, 0, q > 0 ? -0.75 : PI - 0.75], 9, 4, 1.5)), [q * 0.3, 0.52, 0], (o, T) => { const u = umlauf(T, 1.1, k / 2); o.scale.setScalar(0.5 + u * 1.15); o.position.x = q * (0.28 + u * 0.06); if (u > 0.9) o.scale.setScalar(0.001); });
    }, [-0.08, 0.04, 0], (o, T) => { o.rotation.y = Math.sin(T * 0.9) * 0.25; });
    b.matt(t(Rohr(0.66, 0.76, 0.16, 12), 0x8c93bd, [0, -0.66, 0]), t(Rohr(0.6, 0.6, 0.03, 12), 0xaab0d4, [0, -0.57, 0]));
    b.dreht(c => c.matt(bewege([punkt(KUEKEN), [-1, 1].flatMap(q => [t(scheibe(0.06, 7), NACHT, [q * 0.16, 0.72, 0.335], [-0.1, q * 0.4, 0], [1, 0.5, 1]), t(Kugel(0.14, 0), 0xffc93a, [q * 0.36, 0.72, 0.06], [0, 0, q * 0.5], [0.6, 1.2, 0.8])])].flat(9), [0, 0, 0], [0, -0.35, 0], 0.4)), [0.44, -0.55, 0.28], (o, T) => { o.position.x = 0.44 + Math.sin(T * 37) * 0.012; o.position.y = -0.55 + Math.abs(Math.sin(T * 5)) * 0.04; });
  }),
};

export const DENKMAELER = {
  // Der Vulkan im Kleinen. Um ihn herum läuft eine Eisbahn, unten steht ein Küken unter seinem Schirm
  'Eisvulkan': b => {
    b.matt(t(Rohr(1.16, 1.26, 0.2, 16), 0x5a66b4, [0, 0, 0]), t(Rohr(1.12, 1.16, 0.1, 16), 0xffffff, [0, 0.13, 0])); b.dreht(c => { c.matt(vulkanberg()); c.glanz(zapfen(8)); c.licht(t(scheibe(0.42, 12), 0xb6f6ff, [0, 1.72, 0], [-PI / 2, 0, 0])); spuckt(c, 0.95, 7, 4, 0.75); }, [0, 0.42, 0], o => { o.scale.set(0.5, 0.86, 0.5); });
    // Bahn als Band aus Eis, unten breiter als oben
    const N = 40, bahn = u => { const a = 2.2 + u * 8.6, r = 0.44 + u * 0.56; return [Math.cos(a) * r, 1.72 - u * 1.42, Math.sin(a) * r, a]; }, band = [], P = i => { const [x, y, z, a] = bahn(i / N); return [[x - Math.cos(a) * 0.08, y + 0.02, z - Math.sin(a) * 0.08], [x + Math.cos(a) * 0.16, y - 0.02, z + Math.sin(a) * 0.16]]; };
    for (let i = 0; i < N; i++) { const [A, B] = P(i), [D, C] = P(i + 1); band.push(...A, ...D, ...B, ...B, ...D, ...C); band.push(...B, ...C, B[0], B[1] - 0.13, B[2], ...C, C[0], C[1] - 0.13, C[2], B[0], B[1] - 0.13, B[2]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(band, 3)); g.computeVertexNormals(); let z = -1; b.glanz(t(g, () => { z++; return z % 4 < 2 ? HELLEIS : TIEFEIS; }));
    for (const [i, f] of [ROT, 0xffc93a].entries()) b.dreht(c => c.matt(bewege(rutscher(f), [0, 0, 0], [0, 0, 0], 0.42)), [0, 0, 0], (o, T) => { const u = umlauf(T, 0.17, i / 2), [x, y, q, a] = bahn(u), [x2, y2, q2] = bahn(Math.min(1, u + 0.02)); o.position.set(x + Math.cos(a) * 0.04, y + 0.02, q + Math.sin(a) * 0.04); o.rotation.set(0, Math.atan2(x2 - x || 0.001, q2 - q || 0.001), 0); o.scale.setScalar(Math.max(0.001, Math.min(1, u * 12, (1 - u) * 12))); });
    b.dreht(c => { c.matt(bewege([punkt(KUEKEN), [-1, 1].map(q => t(scheibe(0.055, 7), NACHT, [q * 0.17, 0.72, 0.335], [-0.1, q * 0.4, 0]))].flat(9), [0, 0, 0], [0, 0, 0], 0.46), stab([0.2, 0.2, 0.05], [0.12, 0.92, 0.02], 0.022, HOLZ, 5), drehe([[0.42, 0.72], [0.34, 0.86], [0.2, 0.95], [0, 0.99]], 8, m => Math.floor((Math.atan2(m.z, m.x) + 7) * 1.2733) % 2 ? ROT : 0xffffff, ([r, y], a) => [Math.cos(a) * r + 0.1, y, Math.sin(a) * r + 0.02]), drehe([[0.42, 0.72], [0.34, 0.85], [0, 0.97]].reverse(), 8, 0xc93448, ([r, y], a) => [Math.cos(a) * r + 0.1, y, Math.sin(a) * r + 0.02])); }, [0.72, 0.18, 0.86], (o, T) => { o.position.y = 0.18 + Math.abs(Math.sin(T * 2.6)) * 0.05; o.rotation.set(0, -0.2, Math.sin(T * 1.3) * 0.05); });
  },
  // Die Tasten drücken sich selbst, und eine Pfote klopft den Takt
  'Klangwelt': b => {
    const K = 0xb8324e, D = 0x8f2240, FELL = 0xf4b24a, HELL = 0xffd48a; b.matt(t(Rohr(1.3, 1.38, 0.2, 18), 0x4a3aa8, [0, 0, 0]), ring(1.05, 0.03, 0xffe04a, [0, 0.105, 0], [PI / 2, 0, 0], 28, 3));
    const pfote = (vorn = true) => [t(Rohr(0.15, 0.2, 0.42, 8), FELL, [0, 0.36, 0]), t(Kugel(0.23, 1), FELL, [0, 0.13, 0.05], [0, 0, 0], [1.1, 0.72, 1.25]), vorn ? mal(3, i => [t(Kugel(0.085, 0), HELL, [(i - 1) * 0.145, 0.08, 0.29], [0, 0, 0], [1, 0.85, 1.1]), t(Kegel(0.03, 0.09, 4), 0xffffff, [(i - 1) * 0.145, 0.06, 0.385], [PI / 2, 0, 0])]) : []];
    b.dreht(c => {
      c.glanz(t(Kiste(1.96, 1.5, 0.5, 0.07), K, [0, 1.33, -0.32]), t(Kiste(2.1, 0.12, 0.62, 0.04), D, [0, 2.12, -0.3]), t(Kiste(1.96, 0.2, 0.62, 0.05), D, [0, 0.98, 0.18]), [-1, 1].map(q => t(Kiste(0.16, 0.34, 0.6, 0.05), D, [q * 0.92, 1.1, 0.18])), t(Kiste(1.5, 0.62, 0.05, 0.02), D, [0, 1.62, -0.06]), ring(0.2, 0.035, GOLD, [-0.52, 1.62, -0.02], [0, 0, 0], 14, 4), ring(0.2, 0.035, GOLD, [0.52, 1.62, -0.02], [0, 0, 0], 14, 4));
      c.matt(t(Kiste(0.62, 0.42, 0.03, 0.01), 0xfffbe8, [0, 1.66, 0.04], [-0.12, 0, 0]), mal(3, i => t(kasten(0.46, 0.018, 0.01), 0x8a86b8, [0, 1.56 + i * 0.1, 0.075 - i * 0.012], [-0.12, 0, 0])), mal(4, i => t(Kugel(0.035, 0), NACHT, [-0.17 + i * 0.115, 1.59 + (i * 5 % 3) * 0.07, 0.075], [0, 0, 0], [1.2, 0.9, 0.4])));
      // 14 weiße Tasten in vier Gruppen, die abwechselnd nachgeben, darauf die schwarzen
      for (const g of [0, 1, 2, 3]) c.dreht(d => d.matt(mal(14, i => i * 5 % 4 === g ? [t(kasten(0.108, 0.07, 0.42), 0xffffff, [(i - 6.5) * 0.12, 0, 0.21]), i % 7 !== 2 && i % 7 !== 6 && i < 13 ? t(kasten(0.065, 0.07, 0.25), NACHT, [(i - 6) * 0.12, 0.06, 0.14]) : []] : [])), [0, 1.13, 0.05], (o, T) => { const k = Math.max(0, Math.sin(T * 5 - g * 1.571)); o.rotation.x = k * 0.13; });
      c.matt(bewege(pfote().flat(9), [-0.78, 0.0, 0.26]), bewege(pfote(false).flat(9), [-0.78, 0, -0.42]), bewege(pfote(false).flat(9), [0.78, 0, -0.42])); c.dreht(d => d.matt(pfote()), [0.78, 0, 0.26], (o, T) => { o.position.y = Math.max(0, Math.sin(T * 5)) * 0.13; o.rotation.x = -Math.max(0, Math.sin(T * 5)) * 0.2; });
      c.dreht(d => d.matt(t(rohrform([[0, 0, 0], [0.3, 0.06, -0.05], [0.46, 0.4, -0.05], [0.3, 0.72, 0]], 0.055, 10, 5), FELL), t(Kugel(0.15, 0), 0xc9682a, [0.27, 0.82, 0], [0, 0, 0.3], [0.85, 1.35, 0.85])), [0.92, 0.95, -0.42], (o, T) => { o.rotation.z = -0.15 + Math.sin(T * 2.5) * 0.22; });
    }, [0, 0.1, 0], (o, T) => { o.rotation.z = Math.sin(T * 5) * 0.012; }); noten(b, 3, [-0.4, 2.15, 0], 0.62, 0.8, 0.45, 0.2); noten(b, 3, [0.45, 2.15, 0], 0.62, 0.8, 0.4, 0.2, 2);
  },
};
