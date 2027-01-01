// Geheimer Planet 3: der Badewannenplanet. Welt, fünf Fundstücke und Denkmal. Regeln und Maße wie in welten/welten01.js, funde/funde01.js und funde/denkmal01.js
import { THREE, V, t, Kugel, Rohr, Kegel, Kiste, Dreiecke, bewege, PI } from '../bausteine.js';
import { kasten } from '../grundlagen.js';
import { AN, richtung } from '../bausatz.js';
import { NACHT, mal, punkt, scheibe, stab } from '../figuren.js';
import { rohrform } from '../bauten/hilfe.js';
import { GOLD, ROT, augen, laecheln, los, steigt, umlauf } from '../zutaten.js';
import { glatt, grund, welle } from '../welten/welten01.js';
import { drehe, funkelt, ring, steht, stelle } from '../welten/helfer.js';

const R = 3, EMAIL = 0xff8fb4, WASSER = 0x3fbdf0, ENTE = 0xffd428, KIPP = 0.3, SCHAUM = [0xffffff, 0xeaf6ff, 0xd3ebff, 0xffe6f2];
// Schaum: viele kleine Kugeln auf einem Haufen
const schaum = (n, r, saat = 0, hoch = 1) => mal(n, i => { const a = i * 2.4 + saat, u = Math.sqrt((i + 0.5) / n), g = r * (0.62 - u * 0.24 + los(i + saat) * 0.16); return t(Kugel(g, i < 4 ? 1 : 0), i % 4 === 3 ? SCHAUM[1 + i % 3] : SCHAUM[0], [Math.cos(a) * u * r, (1 - u) * r * hoch, Math.sin(a) * u * r], [i, i * 2, 0]); });
const blase = (c, r) => { c.glas(t(Kugel(r, 1), m => m.y > 0 ? 0xbfeeff : 0xffc6ee)); c.licht(t(scheibe(r * 0.2, 6), 0xffffff, [-r * 0.4, r * 0.42, r * 0.8], [-0.4, -0.4, 0], [1, 1.5, 1])); };
// Quietscheente, Bauch bei 0, schaut nach +z
const ente = (f = ENTE, d = 1) => [t(Kugel(0.36, d), f, [0, 0.06, -0.02], [0, 0, 0], [0.98, 0.78, 1.25]), t(Kegel(0.17, 0.36, 5), f, [0, 0.27, -0.46], [-0.85, 0, 0]), t(Kugel(0.27, d), f, [0, 0.52, 0.2]), t(Kugel(0.12, 0), 0xff7a1f, [0, 0.45, 0.45], [0, 0, 0], [1.25, 0.5, 1.15]), [-1, 1].flatMap(q => [t(Kugel(0.17, 0), 0xffb81f, [q * 0.33, 0.12, -0.08], [0, 0, q * 0.2], [0.4, 0.75, 1.35]), t(Kugel(0.055, 0), NACHT, [q * 0.12, 0.6, 0.42]), t(Kugel(0.02, 0), 0xffffff, [q * 0.12 + 0.02, 0.625, 0.465])])].flat(9);
const zahnbuerste = (h, f) => [t(Kiste(0.17, h, 0.13, 0.05), m => m.y > h * 0.62 ? 0xffffff : f, [0, h / 2, 0]), t(Kiste(0.2, h * 0.3, 0.15, 0.05), 0xffffff, [0, h * 0.9, 0]), mal(4, i => t(kasten(0.17, h * 0.055, 0.2), i % 2 ? f : 0x7fe0ff, [0, h * (0.79 + i * 0.075), 0.16]))].flat(9);

export const WELTEN = {
  // Der Planet ist eine runde Badewanne auf goldenen Füßen. Im Wasser ziehen Enten ihre Runden, aus der Brause regnet es Seifenblasen
  'Badewannenplanet': w => {
    const b = w.fest, q = new THREE.Quaternion().setFromEuler(new THREE.Euler(KIPP, 0, 0)), unten = V(0, 1, 0).applyQuaternion(q), kippe = teile => bewege([teile].flat(9), [0, 0, 0], [KIPP, 0, 0]);
    // Schaum oben, Wanne unten
    b.matt(grund((v, h) => h > 0.045 ? 0xffffff : h > 0.0 ? 0xf1f8ff : h > -0.03 ? 0xdcefff : 0xc3e1fb, v => 0.045 * welle(v, 7.1, 6.3, 7.7) + 0.03 * Math.abs(Math.sin(v.x * 9) * Math.cos(v.z * 8)), 5, 0.02));
    // Schaumhügel überall, nur nicht am Landeplatz
    for (let i = 0, n = 0; n < 17 && i < 90; i++) { const l = -88 + (i * 61.8) % 176, br = -12 + (i * 38.2 * 1.7) % 74, v = richtung([l, br]); if (glatt(v) < 0.97 || Math.hypot(l + 36, br - 8) < 24) continue; n++; b.matt(t(Kugel(0.34 + los(i) * 0.24, 1), SCHAUM[i % 4], v.multiplyScalar(2.86).toArray(), [i, i * 2, 0])); }
    b.glanz(kippe([drehe([[0.3, -3.3], [1.5, -3.12], [2.6, -2.35], [3.25, -1.15], [3.42, -0.1]], 26, EMAIL), ring(3.5, 0.17, 0xffffff, [0, -0.06, 0], [PI / 2, 0, 0], 34, 6)]));
    b.matt(kippe(mal(26, i => { const a = i / 26 * 6.2832, h = i % 2 ? -0.75 : -1.7, r = i % 2 ? 3.36 : 2.99; return t(scheibe(0.2, 9), 0xffffff, [Math.sin(a) * r, h, Math.cos(a) * r], [i % 2 ? 0.16 : 0.5, a, 0]); })));
    b.glanz(t(new THREE.RingGeometry(2.6, 3.42, 40, 1), WASSER, [0, 0, 0], [-PI / 2 + KIPP, 0, 0]));
    for (const [x, z] of [[-1.75, 1.35], [1.75, 1.35], [-1.95, -1.3], [1.95, -1.3]]) b.glanz(kippe([t(Kugel(0.42, z > 0 ? 1 : 0), GOLD, [x, -2.95, z], [0, 0, 0], [1, 1.25, 1]), stab([x, -3.1, z], [x * 1.22, -3.85, z * 1.22], 0.2, 0xffb21a, 6), t(Kugel(0.36, 0), GOLD, [x * 1.27, -3.95, z * 1.3], [0, 0, 0], [1.15, 0.6, 1.3])]));
    // Wellen und Enten auf dem Wasser
    w.frei(c => c.licht(mal(14, i => { const a = i / 14 * 6.2832, l = 0.12 + los(i) * 0.1; return t(new THREE.RingGeometry(3.04 + (i % 3) * 0.11, 3.09 + (i % 3) * 0.11, 5, 1, a, l * 1.6), 0xd8f6ff, [0, 0.02, 0], [-PI / 2, 0, 0]); })), (o, T) => { o.rotation.set(KIPP, 0, 0); o.rotateY((T - AN) * 0.12); });
    for (const i of [0, 1, 2, 3, 4]) w.frei(c => c.dreht(d => { d.matt(ente([ENTE, ENTE, 0xffffff, ENTE, 0xff9ccb][i])); if (i === 0) d.matt(t(Rohr(0.2, 0.2, 0.2, 8), 0x3a3478, [0, 0.86, 0.17]), t(Rohr(0.32, 0.32, 0.05, 10), 0x3a3478, [0, 0.77, 0.18])); if (i === 3) d.matt(t(Kiste(0.34, 0.12, 0.3, 0.04), 0xffffff, [0, 0.82, 0.17]), t(Rohr(0.2, 0.2, 0.05, 9), 0x2f6fe0, [0, 0.9, 0.17])); }, [0, 0.14, 0], (o, T) => { o.position.y = 0.14 + Math.sin(T * 2.2 + i * 1.7) * 0.05; o.rotation.z = Math.sin(T * 1.9 + i) * 0.1; }), (o, T) => { const a = -1.5 + (T - AN) * 0.2 + i * 1.2566; o.position.set(Math.sin(a) * 3.05, 0.04, Math.cos(a) * 3.05).applyQuaternion(q); o.rotation.set(KIPP, 0, 0); o.rotateY(a + PI / 2); o.scale.setScalar(i % 2 ? 0.8 : 1.02); });
    // Schaumberge und Zahnbürsten, die wie Bäume darin stecken
    for (const [l, br, r, h] of [[-30, 70, 0.95, 1.5], [-66, 44, 0.8, 1.3], [-94, 30, 0.7, 1.2], [92, 58, 0.85, 1.4]]) b.matt(stelle(bewege(schaum(8, r, l, h), [0, r * 0.25, 0]), l, br, 1, 0, 0.6));
    for (const [l, br, h, f, n] of [[84, 34, 1.75, 0x35c27a, 0.1], [102, 44, 2.0, 0xff7a2f, -0.12], [72, 20, 1.3, 0x8c5ad6, 0.16]]) steht(w, c => c.dreht(d => d.matt(bewege(zahnbuerste(h, f), [0, -0.1, 0], [0, -0.35, 0])), [0, 0, 0], (o, T) => { o.rotation.z = n + Math.sin(T * 1.3 + l) * 0.06; }), l, br, 1.05, 0, 0.5);
    // Nilpferd mit Badehaube taucht auf und ab und prustet Blasen
    steht(w, c => { const F = 0x9fa6d8, H = 0xc3c8ee; c.dreht(d => { d.matt(t(Kugel(0.52, 1), F, [0, 0.62, 0], [0, 0, 0], [1.05, 0.95, 0.95]), t(Kugel(0.42, 1), H, [0, 0.4, 0.36], [0, 0, 0], [1.22, 0.78, 0.85]), [-1, 1].flatMap(s => [t(scheibe(0.06, 7), 0x5a609c, [s * 0.17, 0.53, 0.68], [-0.5, s * 0.2, 0]), t(Kugel(0.11, 1), 0xffffff, [s * 0.2, 0.86, 0.36], [0, 0, 0], [1, 1.1, 0.6]), t(Kugel(0.058, 0), NACHT, [s * 0.19, 0.86, 0.425]), t(Kugel(0.12, 0), F, [s * 0.5, 0.84, -0.04])]), laecheln(0.17, 0.32, 0.715), t(new THREE.SphereGeometry(0.54, 12, 5, 0, 6.283, 0, PI * 0.42), 0xffd23f, [0, 0.9, -0.16], [-0.38, 0, 0], [1.05, 1, 1]), ring(0.52, 0.07, 0xffffff, [0, 1.02, -0.2], [PI / 2 - 0.38, 0, 0], 16, 4), mal(8, i => { const a = i * 0.8, e = 0.35 + (i % 2) * 0.55; return t(Kugel(0.075, 0), 0xffffff, [Math.sin(a) * Math.sin(e) * 0.56, 0.9 + Math.cos(e) * 0.53, -0.32 + Math.cos(a) * Math.sin(e) * 0.5]); })); }, [0, 0, 0], (o, T) => { o.position.y = -0.06 + Math.sin(T * 1.1) * 0.16; o.rotation.set(-0.05, Math.sin(T * 0.7) * 0.25, 0); }); c.matt(mal(8, i => { const a = i * 0.785 + 0.3, r = 0.2 + los(i) * 0.1; return t(Kugel(r, i % 2), i % 3 ? 0xffffff : 0xdcefff, [Math.sin(a) * 0.68, 0.02 - 0.16 * Math.max(0, Math.cos(a)), 0.1 + Math.cos(a) * 0.62], [i, i, 0]); }));
      for (const i of [0, 1, 2]) c.dreht(d => blase(d, 0.13), [0, 0.6, 0.75], (o, T) => { const u = umlauf(T, 0.34, i / 3); o.position.set((i - 1) * 0.16 + Math.sin(u * 8 + i) * 0.12, 0.55 + u * 1.35, 0.72 + u * 0.1); o.scale.setScalar(Math.max(0.01, Math.min(1, u * 6, (1 - u) * 9) * (0.7 + i * 0.25))); }); }, -36, 8, 1.28, 0, 0.42, 0.2);
    // Goldener Hahn am Wannenrand, das Wasser läuft
    w.frei(c => { c.glanz(stab([0, -0.3, 0], [0, 0.75, 0], 0.15, GOLD, 8), t(rohrform([[0, 0.7, 0], [-0.08, 1.02, 0], [-0.42, 1.12, 0], [-0.72, 0.94, 0], [-0.76, 0.68, 0]], 0.13, 10, 6), GOLD), t(Rohr(0.26, 0.3, 0.12, 9), 0xffb21a, [0, -0.02, 0]), stab([-0.0, 0.42, -0.42], [0, 0.42, 0.42], 0.08, 0xffb21a, 6), [-1, 1].map(s => [t(Kugel(0.15, 1), s < 0 ? 0x3f8cff : ROT, [0, 0.42, s * 0.46])])); c.dreht(d => d.licht(t(new THREE.CylinderGeometry(0.075, 0.12, 0.9, 7, 1, true), 0xaeeaff)), [-0.76, 0.24, 0], (o, T) => { o.scale.set(1 + Math.sin(T * 11) * 0.12, 1, 1); }); for (const i of [0, 1, 2]) c.dreht(d => d.licht(t(Kugel(0.055, 0), 0xffffff)), [-0.76, -0.18, 0.1], (o, T) => { const u = umlauf(T, 1.3, i / 3), a = i * 2.1; o.position.set(-0.76 + Math.cos(a) * u * 0.28, -0.2 + Math.sin(u * PI) * 0.22, Math.sin(a) * u * 0.25 + 0.05); }); }, o => { o.position.set(3.55, -0.25, 0.9); o.rotation.set(0.12, -0.35, -0.1); o.scale.setScalar(1.1); });
    // Brause: Rohr von hinten links über die Kugel, darunter regnen Seifenblasen
    b.glanz(t(rohrform([[-3.45, -0.6, -1.6], [-3.75, 1.6, -1.6], [-3.75, 3.5, -1.2], [-3.2, 4.42, -0.4], [-2.55, 4.3, 0.3]], 0.12, 16, 6), 0xe8eeff), t(Rohr(0.2, 0.74, 0.4, 12), 0xe8eeff, [-2.45, 4.08, 0.42], [0.2, 0, 0.16]), t(Rohr(0.75, 0.75, 0.09, 12), GOLD, [-2.42, 3.86, 0.46], [0.2, 0, 0.16]));
    for (let i = 0; i < 12; i++) w.frei(c => blase(c, 0.13 + los(i * 7) * 0.13), (o, T) => { const u = umlauf(T, 0.2, i / 12), a = i * 2.4, r = 0.16 + los(i) * 0.5; o.position.set(-2.4 + Math.cos(a) * r * (0.8 + u) + u * u * 1.5 * los(i + 4) + Math.sin(u * 9 + i) * 0.1, 3.72 - u * (2.6 + los(i + 9) * 1.9), 0.55 + Math.sin(a) * r * 0.7 + u * 2.7); o.scale.setScalar(Math.max(0.01, Math.min(1, u * 8, (1 - u) * 16))); });
    funkelt((bau, lauf) => w.frei(bau, lauf), [[2.9, -1.6, 2.1, 0.32], [-2.6, -1.5, 2.6, 0.3], [0.7, -2.1, 3.0, 0.32], [4.2, 0.9, 1.2, 0.3]]);
    w.luft = [0xbfe9ff, 0.95];
  },
};

export const FUNDE = {
  // Der Stöpsel liegt auf einem Kissen wie ein Schatz
  'Goldener Stöpsel': b => {
    b.matt(t(Kiste(1.24, 0.3, 0.92, 0.14), 0xe8344e, [0, -0.5, 0]), [-1, 1].flatMap(x => [-1, 1].map(z => t(Kugel(0.085, 0), 0xffe08a, [x * 0.63, -0.5, z * 0.47]))));
    b.dreht(c => { c.glanz(drehe([[0, -0.3], [0.26, -0.3], [0.33, -0.02], [0.44, 0.0], [0.45, 0.1], [0.36, 0.15], [0.12, 0.17], [0, 0.18]], 14, m => m.y > 0.0 ? 0xffd23f : 0xf0a01a), ring(0.115, 0.04, 0xffe07a, [0, 0.27, 0], [0, 0.4, 0], 12, 5)); }, [0, -0.04, 0], (o, T) => { o.rotation.set(0.16, Math.sin(T * 0.9) * 0.5, Math.sin(T * 1.5) * 0.08); o.position.y = -0.02 + Math.sin(T * 1.8) * 0.03; });
    b.dreht(c => c.glanz(mal(9, i => { const u = i / 8; return t(Kugel(0.052, 0), i % 2 ? 0xffc93a : 0xffe9a0, [Math.sin(u * 3.4) * 0.34, u * 0.42, Math.sin(u * 2) * 0.1]); })), [0, 0.3, 0.02], (o, T) => { o.rotation.z = Math.sin(T * 1.5) * 0.1; });
    funkelt((bau, lauf) => b.dreht(bau, [0, 0, 0], lauf), [[-0.42, 0.28, 0.35, 0.22], [0.46, 0.02, 0.4, 0.2], [0.12, 0.42, 0.35, 0.17]], 0xffffff, 0.7);
  },
  // Sie quietscht unter Wasser weiter
  'Ente mit Taucherbrille': b => {
    b.dreht(c => {
      c.matt(bewege(ente(ENTE, 2), [0, -0.38, -0.1], [0, 0, 0], 1.32)); c.matt(ring(0.2, 0.055, 0xff3f6c, [0, 0.39, 0.45], [-0.08, 0, 0], 14, 5).scale(1.35, 1, 1), t(kasten(0.05, 0.12, 0.44), 0x3a3478, [0.345, 0.38, 0.14], [0, -0.1, 0]), t(kasten(0.05, 0.12, 0.44), 0x3a3478, [-0.345, 0.38, 0.14], [0, 0.1, 0])); c.glas(t(scheibe(0.2, 14), 0x7fe6ff, [0, 0.39, 0.5], [-0.08, 0, 0], [1.35, 1, 1])); c.licht(t(kasten(0.035, 0.2, 0.01), 0xffffff, [-0.15, 0.42, 0.515], [0, 0, -0.5]));
      c.matt(t(rohrform([[0.16, 0.12, 0.5], [0.4, 0.12, 0.42], [0.48, 0.36, 0.26], [0.47, 0.66, 0.2], [0.44, 0.78, 0.2]], 0.055, 12, 6), 0x24c0b0), t(Rohr(0.075, 0.075, 0.14, 8), ROT, [0.445, 0.76, 0.2]));
    }, [0, 0, 0], (o, T) => { o.position.y = -0.02 + Math.sin(T * 2) * 0.05; o.rotation.set(0.03, -0.42 + Math.sin(T * 1.1) * 0.2, Math.sin(T * 1.7) * 0.08); });
    for (const i of [0, 1, 2]) b.dreht(c => blase(c, 0.085), [0.35, 0.6, 0.35], (o, T) => { const u = umlauf(T, 0.6, i / 3); o.position.set(0.16 + Math.sin(u * 7 + i) * 0.08 + i * 0.05, 0.56 + u * 0.3, 0.5); o.scale.setScalar(Math.max(0.01, Math.sin(u * PI)) * (0.7 + i * 0.25)); });
    b.glas(t(Rohr(0.78, 0.72, 0.16, 16), 0x4fc8ff, [0, -0.56, 0])); b.licht(ring(0.62, 0.018, 0xffffff, [0, -0.47, 0], [PI / 2, 0, 0], 18, 3));
  },
  // Ein Gummihandschuh drückt zu, und schon ist sie wieder weg
  'Seife, die immer flutscht': b => {
    const H = 0xffb31f, D = 0xe88f0c; b.dreht(c => { c.matt(t(Rohr(0.2, 0.25, 0.4, 9), H, [0, -0.2, 0]), t(Rohr(0.28, 0.29, 0.1, 10), D, [0, -0.36, 0]), t(Kugel(0.26, 1), H, [0, 0.08, 0], [0, 0, 0], [1.05, 0.95, 0.75])); for (const [x, z, h, r] of [[-0.2, 0.06, 0.34, 0.3], [-0.07, 0.02, 0.4, 0.08], [0.07, 0.02, 0.38, -0.1], [0.2, 0.06, 0.3, -0.32]]) c.dreht(d => d.matt(stab([0, 0, 0], [0, h, 0.02], 0.075, H, 6), t(Kugel(0.08, 0), H, [0, h, 0.02])), [x, 0.2, z], (o, T) => { const u = umlauf(T, 0.62), g = Math.max(0, 1 - Math.abs(u - 0.02) * 7, 1 - Math.abs(u - 0.98) * 7); o.rotation.set(0.15 + g * 0.5, 0, r * (1 - g * 0.7) * 1.2); }); c.matt(stab([0.2, 0.0, 0.05], [0.42, 0.18, 0.14], 0.075, H, 6), t(Kugel(0.085, 0), H, [0.43, 0.2, 0.15])); }, [0, -0.32, 0], (o, T) => { const u = umlauf(T, 0.62); o.position.y = -0.34 - Math.max(0, 1 - u * 6) * 0.05; o.rotation.set(0.1, 0.1, Math.sin(T * 1.9) * 0.05); });
    b.dreht(c => { c.glanz(t(Kiste(0.72, 0.27, 0.46, 0.12), 0xff7ab8)); c.matt(t(Kiste(0.44, 0.05, 0.25, 0.02), 0xffb8da, [0, 0.13, 0]), augen(0.11, 0.02, 0.236, 0.04), laecheln(0.05, -0.04, 0.236), [[-0.3, 0.1, 0.15, 0.09], [0.32, 0.08, -0.05, 0.1], [0.24, -0.12, 0.16, 0.08], [-0.26, 0.13, -0.12, 0.08]].map(([x, y, z, r]) => t(Kugel(r, 1), 0xffffff, [x, y, z]))); }, [0, 0.4, 0], (o, T) => { const u = umlauf(T, 0.62), h = Math.sin(u * PI); o.position.set(Math.sin(u * PI * 2) * 0.12, 0.06 + h * 0.5, 0.04); o.rotation.set(0.2, 0, -0.3 + u * 6.2832); });
    for (let i = 0; i < 6; i++) b.dreht(c => c.licht(t(Kugel(0.045, 0), i % 2 ? 0xffffff : 0xbfeeff)), [0, 0.1, 0.1], (o, T) => { const u = umlauf(T, 0.62), a = i * 1.047 + 0.5; o.position.set(Math.cos(a) * (0.2 + u * 0.55), 0.02 + Math.abs(Math.sin(a)) * u * 0.7 - u * u * 0.4, 0.25); o.scale.setScalar(Math.max(0.01, 1 - u * 1.3)); });
  },
  // So groß, dass unten ein Haus danebensteht
  'Handtuch für Riesen': b => {
    const n = 8, m = 9, p = (i, j) => [(i / n - 0.5) * 0.98 + 0.12, 0.62 - j / m * 1.12, 0.055 * Math.sin(i * 1.7 + j * 0.35) + 0.02 * j / m];
    b.matt(stab([-0.72, -0.64, 0], [-0.72, 0.74, 0], 0.045, 0xb9743f, 6), stab([0.8, -0.64, 0], [0.8, 0.74, 0], 0.045, 0xb9743f, 6), stab([-0.72, 0.66, 0], [0.8, 0.66, 0], 0.026, 0xffffff, 5), [-0.26, 0.48].map(x => t(Kiste(0.075, 0.2, 0.1, 0.02), 0xffc93a, [x, 0.64, 0.02])));
    b.dreht(c => { const l = [], f = []; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const A = p(i, j), B = p(i + 1, j), C = p(i + 1, j + 1), D = p(i, j + 1), k = j === 1 || j === 7 ? 0xffffff : j === 2 || j === 6 ? 0xffd23f : 0x24c0b0; l.push([A, D, B], [B, D, C]); f.push(k, k); } let z = -1; c.matt(t(Dreiecke(l), () => f[++z]), mal(11, i => t(kasten(0.045, 0.11, 0.02), 0xffffff, [-0.33 + i * 0.09, -0.55, 0.03])));
      c.matt(bewege([t(scheibe(0.15, 9), 0xffffff, [0, -0.02, 0], [0, 0, 0], [0.85, 1.25, 1]), t(scheibe(0.105, 8), 0xffffff, [-0.02, -0.2, 0.001]), mal(5, i => t(scheibe(0.05 - i * 0.005, 7), 0xffffff, [-0.12 + i * 0.062, 0.21 - Math.abs(i - 1.2) * 0.02, 0.002]))].flat(9), [0.12, 0.06, 0.1], [0, 0, -0.12], 0.95)); }, [0, 0, 0], (o, T) => { o.rotation.x = Math.sin(T * 1.5) * 0.07; o.scale.z = 1 + Math.sin(T * 2.1) * 0.5; });
    b.matt(t(Rohr(0.88, 0.8, 0.1, 14), 0x6fd06a, [0.03, -0.68, 0]), bewege([t(kasten(0.24, 0.2, 0.2), 0xfff1d8, [0, 0.1, 0]), t(Kegel(0.21, 0.17, 4), ROT, [0, 0.28, 0], [0, PI / 4, 0]), t(kasten(0.06, 0.11, 0.02), 0x7a4a2b, [0, 0.055, 0.105])], [-0.44, -0.63, 0.3])); b.licht(t(kasten(0.05, 0.05, 0.02), 0xffe690, [-0.365, -0.5, 0.405]));
    b.dreht(c => c.matt(bewege(punkt(0xe9edf5), [0, 0, 0], [-0.25, 0.4, 0], 0.17)), [-0.14, -0.63, 0.42], (o, T) => { o.position.y = -0.63 + Math.abs(Math.sin(T * 4)) * 0.05; });
  },
  // Die Borsten sind sein ganzer Stolz
  'Bürste mit Bart': b => b.dreht(c => {
    const H = 0xc98545, D = 0xa9652e; c.matt(t(Kiste(1.2, 0.62, 0.42, 0.18), m => m.y > 0.4 ? 0xdc9a58 : H, [0, 0.3, 0]), t(Kiste(1.12, 0.1, 0.38, 0.03), D, [0, -0.04, 0]), [-1, 1].flatMap(q => [t(Kugel(0.12, 1), 0xffffff, [q * 0.2, 0.38, 0.2], [0, 0, 0], [1, 1.15, 0.5]), t(Kugel(0.064, 1), NACHT, [q * 0.185, 0.37, 0.25], [0, 0, 0], [1, 1.15, 0.5]), t(Kugel(0.022, 0), 0xffffff, [q * 0.185 + 0.025, 0.41, 0.285]), t(kasten(0.2, 0.055, 0.05), 0x6b3a1f, [q * 0.21, 0.555, 0.225], [0, 0, -q * 0.18]), t(scheibe(0.07, 7), 0xff9a7a, [q * 0.4, 0.22, 0.217])]), t(Kugel(0.11, 1), 0xe8705a, [0, 0.22, 0.26]));
    // Bart aus Borsten, in der Mitte am längsten, obenauf ein breiter Schnauzer
    const borsten = mal(4, z => mal(13, x => { const u = (x - 6) / 6.4, h = 0.34 + 0.34 * Math.sqrt(1 - u * u) + (los(x * 3 + z) - 0.5) * 0.09; return [t(Kegel(0.062, h, 4), (x + z) % 3 ? 0xfff3df : 0xf0dcb8, [u * 0.52, -0.08 - h / 2, (z - 1.5) * 0.09], [PI, 0, 0])]; })); c.dreht(d => d.matt(borsten), [0, 0, 0], (o, T) => { o.scale.y = 1 + Math.sin(T * 5.4) * 0.05; o.rotation.z = Math.sin(T * 2.7) * 0.05; });
    c.dreht(d => d.matt([-1, 1].flatMap(q => [t(Kugel(0.17, 1), 0xffffff, [q * 0.14, 0, 0], [0, 0, -q * 0.25], [1.25, 0.75, 0.7]), t(Kugel(0.115, 1), 0xffffff, [q * 0.34, 0.03, -0.01], [0, 0, q * 0.4], [1.3, 0.7, 0.7]), t(Kegel(0.07, 0.17, 5), 0xffffff, [q * 0.48, 0.12, -0.01], [0, 0, -q * 0.7])])), [0, 0.06, 0.26], (o, T) => { o.rotation.z = Math.sin(T * 5.4) * 0.07; o.position.y = 0.06 + Math.abs(Math.sin(T * 2.7)) * 0.02; });
  }, [0, 0.12, 0], (o, T) => { o.rotation.set(0.05, -0.2 + Math.sin(T * 1.2) * 0.24, Math.sin(T * 2.7) * 0.05); o.position.y = 0.1 + Math.sin(T * 2) * 0.03; }),
};

export const DENKMAELER = {
  // Frisch gebadet, im weichen Mantel, mit Handtuch auf dem Kopf und einem Becher Kakao
  'Badewannenplanet': b => {
    const M = 0xfff4fa, S = 0xff8fb4; b.matt(t(Rohr(0.9, 1.0, 0.16, 12), 0x4a4480, [0, 0.02, 0])); b.glanz(ring(0.9, 0.04, GOLD, [0, 0.1, 0], [PI / 2, 0, 0], 22, 4)); b.matt(mal(11, i => { const a = i * 0.571 + 0.2, r = 0.13 + los(i) * 0.09; return t(Kugel(r, 1), i % 3 ? 0xffffff : 0xdcefff, [Math.cos(a) * 0.76, 0.13, Math.sin(a) * 0.76]); }));
    // Füße in Pantoffeln
    b.matt([-1, 1].flatMap(q => [t(Kugel(0.21, 1), S, [q * 0.25, 0.2, 0.3], [0, 0, 0], [0.9, 0.62, 1.35]), t(Kugel(0.09, 0), 0xffffff, [q * 0.25, 0.34, 0.44])]));
    b.dreht(c => {
      // Mantel mit Streifen, Kragen und Gürtel
      c.matt(drehe([[0.66, 0], [0.68, 0.14], [0.6, 0.5], [0.46, 0.86], [0.34, 1.02]], 14, (m) => m.y < 0.14 ? S : Math.round(Math.atan2(m.x, m.z) * 14 / 6.2832) % 2 ? M : 0xffd9e8), ring(0.545, 0.065, S, [0, 0.6, 0], [PI / 2, 0, 0], 16, 5), t(kasten(0.035, 0.56, 0.03), S, [0, 0.3, 0.645], [-0.14, 0, 0]), [-1, 1].flatMap(q => [t(Kiste(0.12, 0.44, 0.06, 0.025), 0xffffff, [q * 0.13, 0.86, 0.42], [-0.35, 0, q * 0.42]), t(kasten(0.07, 0.32, 0.04), S, [q * 0.09, 0.42, 0.63], [-0.14, 0, q * 0.25])]), t(Kugel(0.1, 1), S, [0, 0.6, 0.6]), t(Kugel(0.2, 1), ENTE, [0, 0.96, 0.22], [0, 0, 0], [0.9, 1, 0.8]));
      c.matt(t(Kiste(0.3, 0.26, 0.05, 0.02), S, [-0.3, 0.36, 0.545], [-0.14, -0.5, 0]), bewege(ente(ENTE), [-0.3, 0.5, 0.52], [0, -0.35, 0], 0.27));
      // Kopf mit Handtuchturban
      c.dreht(d => { d.matt(t(Kugel(0.44, 2), ENTE), t(Kugel(0.2, 1), 0xff7a1f, [0, -0.08, 0.44], [0, 0, 0], [1.35, 0.42, 1.0]), t(Kugel(0.17, 1), 0xe8620c, [0, -0.15, 0.4], [0, 0, 0], [1.2, 0.35, 0.95]), [-1, 1].flatMap(q => [t(Kugel(0.105, 1), 0xffffff, [q * 0.19, 0.1, 0.355], [0, 0, 0], [0.95, 1.2, 0.5]), t(Kugel(0.058, 0), NACHT, [q * 0.18, 0.095, 0.41], [0, 0, 0], [1, 1.3, 0.6]), t(Kugel(0.02, 0), 0xffffff, [q * 0.18 + 0.025, 0.14, 0.445]), t(scheibe(0.07, 7), 0xffa03f, [q * 0.32, -0.06, 0.305], [0, q * 0.8, 0])]));
        d.matt(ring(0.37, 0.12, 0x5fd8f0, [0, 0.29, -0.02], [PI / 2 - 0.12, 0, 0], 16, 6), t(Kugel(0.34, 1), 0x8fe8fa, [0, 0.42, -0.05], [0, 0, 0], [1.05, 0.75, 1]), t(rohrform([[0.06, 0.42, 0.24], [0.04, 0.66, 0.12], [-0.06, 0.76, -0.1], [-0.12, 0.6, -0.34]], 0.13, 8, 6), 0x5fd8f0)); }, [0, 1.36, 0.06], (o, T) => { o.rotation.set(0.02, Math.sin(T * 0.8) * 0.32, Math.sin(T * 1.6) * 0.08); });
      // Ein Arm winkt, der andere hält den Becher
      c.dreht(d => d.matt(stab([0, 0, 0], [0.36, 0.3, 0.06], 0.135, M, 7), stab([0.33, 0.27, 0.055], [0.42, 0.35, 0.07], 0.16, S, 7), t(Kugel(0.15, 1), ENTE, [0.5, 0.45, 0.08], [0, 0, -0.6], [0.75, 1.2, 0.6])), [0.42, 0.82, 0.05], (o, T) => { o.rotation.z = 0.12 + Math.sin(T * 4.6) * 0.32; });
      c.matt(stab([-0.42, 0.82, 0.05], [-0.6, 0.6, 0.36], 0.135, M, 7), stab([-0.58, 0.62, 0.33], [-0.61, 0.6, 0.42], 0.16, S, 7), t(Kugel(0.13, 1), ENTE, [-0.62, 0.62, 0.5])); c.matt(t(Rohr(0.15, 0.13, 0.3, 9), 0x7a5cf0, [-0.62, 0.78, 0.55]), t(scheibe(0.13, 9), 0x6b3a1f, [-0.62, 0.935, 0.55], [-PI / 2, 0, 0]), ring(0.09, 0.03, 0x7a5cf0, [-0.79, 0.78, 0.55], [0, 0, 0], 8, 4)); steigt(c, 2, [-0.62, 0.98, 0.55], d => d.licht(t(Kugel(0.05, 0), 0xffffff)), 0.5, 0.4, 0.06);
    }, [0, 0.18, 0], (o, T) => { o.rotation.set(0, Math.sin(T * 0.9) * 0.1, Math.sin(T * 1.6) * 0.045); o.position.y = 0.18 + Math.abs(Math.sin(T * 1.6)) * 0.03; });
    for (const i of [0, 1, 2]) b.dreht(c => blase(c, 0.12), [0, 1, 0.5], (o, T) => { const u = umlauf(T, 0.24, i / 3), a = i * 2.1; o.position.set(Math.cos(a) * 0.95, 0.4 + u * 1.9, 0.3 + Math.sin(a) * 0.4); o.scale.setScalar(Math.max(0.01, Math.min(1, u * 6, (1 - u) * 9) * (0.7 + i * 0.25))); });
  },
};
