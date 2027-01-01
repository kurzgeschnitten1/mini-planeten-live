// Zeitalter 15 (Maschinenwelt): Schrottmond und Uhrwerkwelt. Regeln und Maße wie in welten/welten01.js, funde/funde01.js und funde/denkmal01.js
import { THREE, V, t, Kugel, Rohr, Kegel, Kiste, bewege, PI } from '../bausteine.js';
import { kasten } from '../grundlagen.js';
import { AN } from '../bausatz.js';
import { weich } from '../huhn.js';
import { KUEKEN, NACHT, SCHNABEL, mal, scheibe, stab } from '../figuren.js';
import { rohrform } from '../bauten/hilfe.js';
import { GOLD, ROT, feld, laecheln, los, steigt, umlauf } from '../zutaten.js';
import { grund, welle } from '../welten/welten01.js';
import { zahnrad } from '../welten/welten02.js';
import { drehe, funkelt, kueken, passt, ring, stand, steht, stelle } from '../welten/helfer.js';

const HOLZ = 0x9a5f38, STAHL = 0xc9d2ee, DUNKELSTAHL = 0x6f78ab, ROST = 0xb5643a, MESSING = 0xf0b43c, KUPFER = 0xe08a4a;
const kuller = (x, y, z, r, { hoch = 0, seit = 0, zweit = 1, f = NACHT } = {}) => [-1, 1].flatMap(q => { const g = q > 0 ? r * zweit : r; return [t(scheibe(g, 10), 0xffffff, [q * x, y, z], [-0.08, q * 0.2, 0], [1, 1.1, 1]), t(scheibe(g * 0.5, 8), f, [q * x + seit * g, y + hoch * g, z + 0.016], [-0.08, q * 0.2, 0], [1, 1.1, 1])]; });
const feder = (r, h, n, d, f, je = 9) => t(rohrform(mal(n * je + 1, i => { const a = i / je * 6.2832; return [[Math.cos(a) * r, i / (n * je) * h, Math.sin(a) * r]]; }), d, n * je, 4), f);
const mutter = (r, f) => [t(new THREE.TorusGeometry(r * 0.78, r * 0.3, 4, 6), f, [0, 0, 0], [PI / 2, 0, 0], [1, 1.1, 1])];
// Schlankes Zahnrad aus einem Stück, schaut nach +z
const rad = (r, d, f, n = 9) => { const s = new THREE.Shape(); for (let i = 0; i < n * 4; i++) { const a = (i + 0.5) / (n * 4) * 6.2832, q = i % 4 < 2 ? r * 1.08 : r * 0.82; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } return [t(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), f, [0, 0, -d / 2]), t(scheibe(r * 0.3, 8), 0x3a2030, [0, 0, d / 2 + 0.006])]; };
// ---------- Schrottmond ----------
const altrakete = (a, b, i = 0) => [drehe([[0.3, -0.9], [0.42, -0.5], [0.44, 0.15], [0.32, 0.65], [0, 1.12]], 8, m => los(Math.round(m.x * 31) + Math.round(m.y * 17) + Math.round(m.z * 23) + i) > 0.84 ? ROST : m.y > 0.4 || Math.abs(m.y + 0.72) < 0.14 ? b : a), t(Rohr(0.24, 0.34, 0.2, 8), 0x5a5784, [0, -0.98, 0]), ...mal(3, k => t(kasten(0.07, 0.6, 0.46), b, [Math.sin(k * 2.094 + 0.5) * 0.5, -0.78, Math.cos(k * 2.094 + 0.5) * 0.5], [0, k * 2.094 + 0.5, 0])), t(scheibe(0.15, 8), 0x8fe0ff, [0, 0.24, 0.45], [-0.06, 0, 0]), ring(0.16, 0.04, STAHL, [0, 0.24, 0.44], [-0.06, 0, 0], 8, 3)];
const haufen = (r, h, i) => drehe([[r, -0.25], [r * 0.86, h * 0.3], [r * 0.5, h * 0.72], [r * 0.18, h * 0.96], [0, h]], 10, m => [0x8a5b4a, 0xa8694a, 0x7a7fae, 0x9aa3cf, 0xb87a50][Math.floor(los(Math.round(m.x * 13) + Math.round(m.y * 19) + Math.round(m.z * 7) + i) * 5)], ([q, y], a, j, k) => { const m = q * (0.85 + 0.35 * los(j * 11 + k + i)); return [Math.cos(a) * m, y + 0.1 * los(j + k * 5 + i), Math.sin(a) * m]; });
const magnet = (g = 1, rot = ROT) => bewege([t(new THREE.TorusGeometry(0.34, 0.13, 6, 12, PI), rot, [0, 0, 0]), ...[-1, 1].flatMap(q => [t(Rohr(0.13, 0.13, 0.26, 6), rot, [q * 0.34, -0.13, 0]), t(Rohr(0.135, 0.135, 0.17, 6), 0xf4f6ff, [q * 0.34, -0.34, 0])])], [0, 0, 0], [0, 0, 0], g);
// Kleiner Sammelroboter: Eimer auf zwei Rädern, Stirnlampe, ungleiche Augen. Rund 1,25 hoch, arm: was er rechts hält
const roboter = (c, f, arm, i = 0) => {
  const D = new THREE.Color(f).offsetHSL(0, 0, -0.13).getHex(); c.matt(t(Rohr(0.34, 0.26, 0.46, 9), m => m.y > 0.56 ? 0xf4f6ff : f, [0, 0.42, 0]), t(Kiste(0.3, 0.15, 0.04, 0.02), 0xfff0b0, [0, 0.42, 0.3], [0.17, 0, 0]), [-1, 1].map(q => t(Rohr(0.21, 0.21, 0.12, 10), NACHT, [q * 0.3, 0.2, 0.02], [0, 0, PI / 2])), [-1, 1].map(q => t(Rohr(0.1, 0.1, 0.14, 7), GOLD, [q * 0.3, 0.2, 0.02], [0, 0, PI / 2])), stab([-0.34, 0.56, 0.05], [-0.52, 0.36, 0.22], 0.045, DUNKELSTAHL, 5), t(new THREE.TorusGeometry(0.085, 0.032, 4, 7, 4.4), D, [-0.56, 0.3, 0.26], [0, 0.4, -0.6]));
  c.dreht(d => { d.matt(t(Rohr(0.07, 0.07, 0.16, 6), DUNKELSTAHL, [0, -0.2, 0]), t(Kiste(0.6, 0.38, 0.42, 0.08), f, [0, 0.02, 0]), kuller(0.15, 0.06, 0.225, 0.13, { zweit: 0.76, hoch: -0.2 }), t(kasten(0.26, 0.05, 0.02), NACHT, [0.02, -0.12, 0.225]), [-1, 1].map(q => t(Rohr(0.07, 0.07, 0.08, 6), D, [q * 0.33, 0.02, 0], [0, 0, PI / 2])), t(Rohr(0.09, 0.07, 0.12, 7), DUNKELSTAHL, [0, 0.25, 0.14], [PI / 2 - 0.2, 0, 0])); d.licht(t(scheibe(0.08, 8), 0xfff3a0, [0, 0.265, 0.21], [-0.2, 0, 0])); }, [0, 0.92, 0], (o, T) => { o.rotation.set(0.05, Math.sin(T * 1.7 + i) * 0.45, Math.sin(T * 2.6 + i) * 0.06); o.position.y = 0.92 + Math.abs(Math.sin(T * 5 + i)) * 0.03; });
  if (arm) c.dreht(arm, [0.34, 0.56, 0.05], (o, T) => { o.rotation.z = Math.sin(T * 3.4 + i) * 0.16; });
};
// ---------- Uhrwerkwelt ----------
const WEIN = 0xb23a58, WEINDUNKEL = 0x96304c, BLATT = 0xfff3d6;
const tick = (T, je = 1) => { const u = (T - AN) * je, i = Math.floor(u); return i + weich(0, 0.16, u - i) + 0.25 * Math.sin(Math.min(1, (u - i) * 4) * PI) * (1 - Math.min(1, (u - i) * 4)); };
const zeiger = (l, b, f, z = 0.05) => t(feld([[-b * 0.6, -l * 0.18], [b * 0.6, -l * 0.18], [b, l * 0.62], [b * 1.9, l * 0.62], [0, l], [-b * 1.9, l * 0.62], [-b, l * 0.62]]), f, [0, 0, z]);
const striche = (r, g, f = NACHT, z = 0.02) => mal(12, i => { const a = i / 12 * 6.2832, k = i % 3 ? 0.6 : 1; return t(kasten(0.075 * g * k, 0.24 * g * k, 0.02), f, [Math.sin(a) * r, Math.cos(a) * r, z], [0, 0, -a]); });
// Turmuhr auf zwei Beinen, 2,75 hoch. Das Zifferblatt ist ihr Gesicht, das Pendel ihr Bauch
const turmuhr = (c, v = 5) => {
  const geht = (T, q) => Math.sin(T * v + (q > 0 ? 0 : PI));
  for (const q of [-1, 1]) c.dreht(d => { d.matt(t(Rohr(0.1, 0.085, 0.62, 7), MESSING, [0, -0.28, 0]), t(Kugel(0.13, 0), KUPFER, [0, 0.0, 0]), t(Kiste(0.26, 0.17, 0.46, 0.05), 0x5a3040, [0, -0.62, 0.08]), t(Kiste(0.28, 0.06, 0.48, 0.02), 0x3a2030, [0, -0.72, 0.08])); }, [q * 0.25, 0.75, 0], (o, T) => { const s = geht(T, q); o.rotation.x = -s * 0.42; o.position.y = 0.75 + Math.max(0, Math.cos(T * v + (q > 0 ? 0 : PI))) * 0.1; });
  c.dreht(d => {
    d.matt(t(Kiste(0.96, 1.22, 0.72, 0.06), 0xffe2b0, [0, 0.62, 0]), t(Kiste(1.1, 0.14, 0.86, 0.04), WEIN, [0, 0.02, 0]), t(Kiste(1.1, 0.12, 0.86, 0.04), WEIN, [0, 1.25, 0]), t(Kegel(0.78, 0.62, 4), m => m.y > 1.7 ? 0xd9506e : WEIN, [0, 1.62, 0], [0, PI / 4, 0]), [-1, 1].map(q => t(kasten(0.1, 1.1, 0.1), HOLZ, [q * 0.45, 0.62, 0.34])), t(Kiste(0.36, 0.4, 0.04, 0.02), 0x4a2434, [0, 0.27, 0.36]), t(scheibe(0.37, 18), BLATT, [0, 0.83, 0.385]), striche(0.3, 0.42, 0x8a5a3c, 0.395).map(g => g.translate(0, 0.83, 0)), kuller(0.13, 0.9, 0.4, 0.075), laecheln(0.11, 0.7, 0.4)); d.glanz(ring(0.39, 0.055, MESSING, [0, 0.83, 0.38], [0, 0, 0], 18, 4), t(Kugel(0.1, 1), GOLD, [0, 1.98, 0]));
    d.dreht(e => e.glanz(stab([0, 0, 0], [0, -0.24, 0], 0.02, MESSING, 4), t(Rohr(0.09, 0.09, 0.03, 10), GOLD, [0, -0.27, 0], [PI / 2, 0, 0])), [0, 0.46, 0.41], (o, T) => { o.rotation.z = Math.sin(T * v) * 0.42; });
    d.dreht(e => e.matt(t(feld([[-0.028, -0.05], [0.028, -0.05], [0.0, 0.15]]), 0xd98a3a), t(scheibe(0.035, 7), 0xd98a3a, [0, 0, 0.004])), [0, 0.81, 0.42], (o, T) => { o.rotation.z = -tick(T) * PI / 6; });
  }, [0, 0.78, 0], (o, T) => { o.position.y = 0.78 + Math.abs(Math.cos(T * v)) * 0.05; o.rotation.set(0, Math.sin(T * v) * 0.07, Math.sin(T * v) * 0.06); });
};
const aufziehkueken = (c, f, i) => { c.matt(kueken(f), [-1, 1].flatMap(q => [t(Kiste(0.2, 0.08, 0.3, 0.02), 0xff8f1f, [q * 0.15, 0.02, 0.06]), t(Kegel(0.1, 0.34, 3), 0xffffff, [q * 0.36, 0.5, 0], [0, 0, q * 0.5])])); c.dreht(d => d.glanz(stab([0, 0, 0], [0, 0, -0.22], 0.04, MESSING, 5), [-1, 1].map(q => ring(0.12, 0.045, GOLD, [q * 0.13, 0, -0.26], [0, 0, 0], 8, 4))), [0, 0.5, -0.32], (o, T) => { o.rotation.z = tick(T, 2) * 0.7 + i; }); };
const kuckuck = c => { c.matt(t(Kugel(0.3, 1), m => m.z > 0.12 && m.y < 0.06 ? 0xffffff : 0x4aa6ff, [0, 0, 0], [0, 0, 0], [0.95, 0.95, 1.1]), t(Kugel(0.24, 1), 0x4aa6ff, [0, 0.3, 0.12]), [-1, 1].flatMap(q => [t(Kegel(0.13, 0.42, 4), 0x2f7be0, [q * 0.3, 0.02, -0.04], [0, 0, q * 0.9], [1, 1, 0.5]), t(scheibe(0.055, 7), NACHT, [q * 0.11, 0.36, 0.335], [-0.1, q * 0.4, 0])]), t(Kegel(0.15, 0.4, 4), 0x2f7be0, [0, 0.0, -0.38], [-PI / 2 - 0.3, 0, 0], [1, 1, 0.4]), mal(3, i => t(Kegel(0.045, 0.2, 4), 0xff5f8a, [(i - 1) * 0.07, 0.57, 0.08], [0, 0, (1 - i) * 0.35]))); };
const schnabel = c => { for (const q of [-1, 1]) c.dreht(d => d.matt(t(Kegel(0.085, 0.24, 4), SCHNABEL, [0, 0, 0.1], [PI / 2, 0, 0], [1, 0.6, 1])), [0, 0.3, 0.34], (o, T) => { o.rotation.x = -q * 0.3 * Math.max(0, Math.sin(umlauf(T, 0.26) * 30)) * (umlauf(T, 0.26) < 0.5 ? 1 : 0); }); };

export const WELTEN = {
  // Berge aus alten Raketen. Ein Kran hebt mit seinem Magneten eine hoch, drei kleine Roboter suchen Teile
  'Schrottmond': w => {
    const b = w.fest; b.matt(grund((v, h) => h > 0.035 ? 0xffd2a0 : h > -0.012 ? 0xf0b07c : 0xd98f60, v => 0.05 * welle(v, 3.7, 3.4, 4.3) + 0.016 * Math.sin(v.y * 12 + v.x * 9), 6, 0.05));
    for (const [l, br, d, f, g] of [[-19, 13, 0.3, 0x8f98c6, 1.1], [14, 21, -0.4, 0x5fa8e8, 1], [-4, -35, 0.1, 0xff7a5a, 1.1], [29, 1, 0.5, 0xa4adda, 1.1], [-36, -40, 0.8, 0x5fc8b8, 1], [22, -42, -0.5, 0x8f98c6, 0.9]]) b.matt(stelle([t(Kiste(0.78, 0.07, 0.56, 0.02), f, [0, 0.05, 0]), [-1, 1].flatMap(x => [-1, 1].map(z => t(Kugel(0.05, 0), 0x545c8e, [x * 0.3, 0.09, z * 0.2])))], l, br, g, 0.02, 1, d));
    // Der große Berg mit dem Kran
    steht(w, c => {
      c.matt(haufen(1.2, 0.85, 3), bewege(altrakete(0xffffff, ROT, 1), [-0.6, 0.78, 0.25], [0.1, 0.4, 0.5], 0.98), bewege(altrakete(0xffd35a, 0x2f6fe8, 2), [0.74, 0.62, 0.35], [0.25, 0.2, -0.8], 0.92), bewege(altrakete(0x5fe0c4, 0x8a5ae0, 3), [0.1, 1.2, -0.15], [PI - 0.15, 0.5, 0.12], 0.92), bewege(altrakete(0xff8a4a, 0xffffff, 4), [0.02, 0.16, 1.0], [0.3, 0.2, 1.42], 0.74));
      c.matt(stab([-1.12, -0.3, -0.35], [-0.92, 2.55, -0.3], 0.07, GOLD, 5), stab([-0.72, -0.3, -0.35], [-0.86, 2.55, -0.3], 0.07, GOLD, 5), mal(6, i => stab([-1.1 + (i % 2) * 0.34, i * 0.38 - 0.1, -0.33], [-0.78 - (i % 2) * 0.3, i * 0.38 + 0.26, -0.33], 0.035, 0xffe07a, 4)), t(Kiste(0.44, 0.36, 0.4, 0.05), ROT, [-0.9, 2.5, -0.28]), t(kasten(0.24, 0.18, 0.02), 0x9fe8ff, [-0.9, 2.53, -0.07]));
      c.dreht(d => { d.matt(stab([0, 0, 0], [1.62, 0.34, 0.25], 0.06, GOLD, 5), stab([0, 0.34, 0], [1.6, 0.36, 0.25], 0.04, 0xffe07a, 4), mal(5, i => stab([0.2 + i * 0.3, 0.05 + i * 0.06, i * 0.045], [0.34 + i * 0.28, 0.34, i * 0.045], 0.026, 0xffe07a, 4)));
        d.dreht(e => e.matt(stab([0, 0, 0], [0, 1, 0], 0.022, NACHT, 4)), [1.58, 0.33, 0.25], (o, T) => { o.scale.y = -(0.42 + 0.28 * (Math.sin(T * 0.9) + 1) * 0.5) - 0.02; });
        d.dreht(e => { e.matt(magnet(0.66), bewege(altrakete(0xffffff, 0xff6fae, 5), [0, -0.72, 0.05], [0, 0.3, 1.3], 0.54)); }, [1.58, -0.3, 0.25], (o, T) => { o.position.y = 0.33 - 0.66 - 0.28 * (Math.sin(T * 0.9) + 1) * 0.5; o.rotation.z = Math.sin(T * 2.1) * 0.12; });
      }, [-0.9, 2.72, -0.28], (o, T) => { o.rotation.y = -0.1 + Math.sin(T * 0.45) * 0.3; });
    }, -52, 29, 0.94, -0.05, 0.42, 0.2, 0.7);
    // Eine Rakete, in der jemand wohnt
    steht(w, c => {
      c.dreht(d => {
        d.matt(drehe([[0.52, -0.3], [0.6, 0.2], [0.62, 0.75], [0.5, 1.25], [0.28, 1.62], [0, 1.95]], 11, m => los(Math.round(m.x * 23) + Math.round(m.y * 13) + 7) > 0.88 ? ROST : m.y > 1.22 ? 0x3f8cff : m.y < 0.1 ? 0x3f8cff : 0xfff0d8), [-1, 1].map(q => t(Kiste(0.09, 0.85, 0.5, 0.03), 0x3f8cff, [q * 0.68, 0.05, -0.05], [0, 0, -q * 0.12])), t(Kiste(0.36, 0.56, 0.08, 0.03), ROT, [0, 0.18, 0.59]), t(Rohr(0.18, 0.18, 0.08, 10), ROT, [0, 0.46, 0.59], [PI / 2, 0, 0]), t(Kugel(0.035, 0), GOLD, [0.12, 0.2, 0.65]), t(Kiste(0.5, 0.1, 0.26, 0.02), 0x8f98c6, [0, -0.14, 0.72]), stab([0.3, 1.2, -0.1], [0.62, 1.32, -0.1], 0.07, DUNKELSTAHL, 6), stab([0.6, 1.28, -0.1], [0.6, 1.62, -0.1], 0.07, DUNKELSTAHL, 6)); d.licht(t(scheibe(0.17, 10), 0xffe28a, [0, 0.93, 0.63], [-0.12, 0, 0]), t(scheibe(0.08, 8), 0xffe28a, [0, 0.46, 0.635])); d.glanz(ring(0.19, 0.045, MESSING, [0, 0.93, 0.62], [-0.12, 0, 0], 12, 4)); d.matt(stab([-0.16, 0.92, 0.655], [0.16, 0.92, 0.655], 0.014, MESSING, 4));
      }, [0, 0, 0], o => { o.rotation.z = -0.07; });
      // Wäscheleine mit Socken
      c.matt(stab([-1.12, -0.2, 0.2], [-1.12, 0.95, 0.2], 0.04, HOLZ, 5), stab([-1.12, 0.9, 0.2], [-0.5, 1.02, 0.3], 0.013, 0xffffff, 3)); [0, 1].forEach(i => c.dreht(d => d.matt(t(kasten(0.13, 0.26, 0.05), [0xff6fae, 0x35c27a][i], [0, -0.13, 0]), t(kasten(0.22, 0.11, 0.05), [0xff6fae, 0x35c27a][i], [0.05, -0.27, 0]), t(kasten(0.135, 0.06, 0.055), 0xffffff, [0, -0.04, 0])), [-0.95 + i * 0.27, 0.93 + i * 0.05, 0.24], (o, T) => { o.rotation.z = Math.sin(T * 2.6 + i) * 0.2; }));
      steigt(c, 3, [0.62, 1.68, -0.1], d => d.matt(t(Kugel(0.14, 1), 0xf4f1ff)), 0.8, 0.3, 0.12);
    }, 60, 1, 1.0, 0, 0.42, -0.35, 0.65);
    // Haufen links unten, darauf hält ein Roboter seinen Fund hoch
    steht(w, c => { c.matt(haufen(0.78, 0.5, 21), bewege(altrakete(0xff6fae, 0xffffff, 6), [-0.52, 0.34, 0.15], [0.2, 0.4, 0.8], 0.78)); c.dreht(d => roboter(d, 0x8fd84a, e => { e.matt(stab([0, 0, 0], [0.2, 0.62, 0.1], 0.05, DUNKELSTAHL, 5)); e.dreht(g => g.glanz(zahnrad(0.27, 0.12, MESSING, 9)), [0.22, 0.86, 0.12], (o, T) => { o.rotation.z = T * 1.5; }); }, 2), [0.1, 0.46, 0], (o, T) => { o.position.y = 0.46 + Math.max(0, Math.sin(T * 5)) * 0.14; }); }, -52, -13, 0.88, 0, 0.42, 0.3, 0.3);
    // Einer steckt kopfüber im Haufen
    steht(w, c => { c.matt(haufen(0.72, 0.52, 33), bewege(altrakete(0x7fd0ff, 0xffb03a, 7), [0.6, 0.3, 0.05], [0, 0.6, -0.75], 0.74)); c.dreht(d => { d.matt(t(Rohr(0.3, 0.36, 0.5, 9), m => m.y > 0.2 ? 0xff7a3a : 0xffffff, [0, 0.1, 0]), t(scheibe(0.29, 9), 0xc9502a, [0, 0.355, 0], [-PI / 2, 0, 0])); for (const q of [-1, 1]) d.dreht(e => e.matt(t(Rohr(0.21, 0.21, 0.12, 10), NACHT, [0, 0, 0], [0, 0, PI / 2]), t(kasten(0.14, 0.3, 0.09), GOLD), t(kasten(0.14, 0.09, 0.3), GOLD)), [q * 0.32, 0.36, 0], (o, T) => { o.rotation.x = T * 7; }); }, [-0.12, 0.5, 0.1], (o, T) => { o.rotation.set(0.25 + Math.sin(T * 9) * 0.07, 0.8, 0.12 + Math.sin(T * 7) * 0.12); });  for (const i of [0, 1, 2]) c.dreht(d => d.matt(i ? mutter(0.1, [STAHL, KUPFER][i - 1]) : t(kasten(0.07, 0.22, 0.07), STAHL)), [0, 0, 0], (o, T) => { const u = umlauf(T, 0.9, i / 3), a = i * 2 + 0.5; o.position.set(-0.12 + Math.cos(a) * u * 0.7, 0.45 + (u * 2.6 - u * u * 3), 0.2 + Math.sin(a) * u * 0.5); o.rotation.set(T * 6, T * 4, 0); }); }, 35, -27, 1.0, 0, 0.42, -0.1, 0.1);
    // Der dritte zieht Schrauben mit dem Magneten hinter sich her
    w.frei(c => roboter(c, 0x2fc4c0, d => { d.matt(stab([0, 0, 0], [0.42, -0.12, 0.34], 0.04, DUNKELSTAHL, 5), bewege(magnet(0.42), [0.5, -0.14, 0.42], [0.2, 0, 0])); for (const i of [0, 1, 2]) d.dreht(e => e.matt(t(Rohr(0.03, 0.03, 0.15, 5), STAHL), t(Rohr(0.06, 0.06, 0.05, 6), STAHL, [0, 0.09, 0])), [0.5, -0.4, 0.42], (o, T) => { const u = umlauf(T, 0.8, i / 3); o.position.set(0.5 + (i - 1) * 0.14, -0.62 + weich(0.1, 0.55, u) * 0.3, 0.42); o.rotation.set(u * 5, 0, i); o.scale.setScalar(Math.min(1, u * 6, (1 - u) * 8) + 0.001); }); }, 0), (o, T) => { const a = (T - AN) * 0.5; stand(-4 + Math.sin(a) * 17, -7 - Math.cos(a) * 5, 1.15, 0.02, 0.42, 0.9 * Math.cos(a)).decompose(o.position, o.quaternion, o.scale); });
    // Kleinkram
    b.matt([[-6, 27, 0.17, GOLD], [21, -12, 0.15, STAHL], [-27, -22, 0.16, KUPFER], [47, 24, 0.14, STAHL], [8, -48, 0.18, STAHL], [-72, 14, 0.16, GOLD]].map(([l, br, r, f]) => stelle(mutter(r, f), l, br, 1, 0.08, 1)), stelle([t(new THREE.TorusGeometry(0.3, 0.13, 6, 12), 0x3a3560, [0, 0.13, 0], [PI / 2, 0, 0])], 60, -20, 1, 0, 0.8), stelle([t(new THREE.TorusGeometry(0.28, 0.12, 6, 12), 0x3a3560, [0, 0.2, 0], [0.5, 0.4, 0])], -18, -46, 1, 0, 0.6));
    w.luft = [0xffd8b0, 0.95];
  },
  // Vorn ist der Planet eine Uhr. Auf dem Sekundenzeiger fährt ein Küken mit, rundherum greifen Räder ineinander
  'Uhrwerkwelt': w => {
    const b = w.fest, n = V(0, Math.sin(0.09), Math.cos(0.09)); b.matt(grund((v, h) => h < -0.03 ? 0x6e2438 : (Math.floor((Math.atan2(v.z, v.x) + PI) / 6.2832 * 18) + Math.floor((v.y + 1) * 5)) % 2 ? WEIN : WEINDUNKEL, v => { const a = v.angleTo(n); return a < 0.8 ? Math.min(0, 2.54 / (3 * Math.cos(a)) - 1) : 0; }, 8, 0.03));
    w.frei(c => {
      c.matt(t(scheibe(1.6, 40), BLATT), striche(1.28, 1.15), t(scheibe(0.46, 20), 0x4a2434, [0, -0.62, 0.012])); c.glanz(ring(1.6, 0.15, MESSING, [0, 0, 0.0], [0, 0, 0], 40, 6), ring(0.47, 0.045, MESSING, [0, -0.62, 0.02], [0, 0, 0], 20, 4), ring(1.04, 0.014, MESSING, [0, 0, 0.015], [0, 0, 0], 36, 3));
      c.dreht(d => d.glanz(zahnrad(0.28, 0.05, KUPFER, 9)), [-0.12, -0.54, 0.05], (o, T) => { o.rotation.z = tick(T) * 0.35; }); c.dreht(d => d.glanz(zahnrad(0.19, 0.05, GOLD, 7)), [0.21, -0.79, 0.05], (o, T) => { o.rotation.z = -tick(T) * 0.45 + 0.2; });
      c.dreht(d => d.matt(zeiger(0.78, 0.07, NACHT, 0.1)), [0, 0, 0], (o, T) => { o.rotation.z = 1.05 - (T - AN) * 0.02; }); c.dreht(d => d.matt(zeiger(1.16, 0.05, NACHT, 0.13)), [0, 0, 0], (o, T) => { o.rotation.z = -1.05 - (T - AN) * 0.12; });
      c.dreht(d => { d.matt(t(kasten(0.05, 1.5, 0.03), ROT, [0, 0.4, 0.17]), t(Rohr(0.12, 0.12, 0.05, 12), ROT, [0, 0, 0.17], [PI / 2, 0, 0]), t(Kiste(0.34, 0.07, 0.3, 0.02), ROT, [0, 1.0, 0.28])); d.dreht(e => e.matt(bewege(kueken(), [0, -0.04, 0], [0, 0, 0], 0.62)), [0, 1.0, 0.36], (o, T) => { o.rotation.z = tick(T) * PI / 12; }); }, [0, 0, 0], (o, T) => { o.rotation.z = -tick(T) * PI / 12; });
    }, o => { o.position.copy(n).multiplyScalar(2.6); o.rotation.set(-0.09, 0, 0); });
    // Räderkranz am unteren Rand, jedes treibt das nächste an
    [[-2.85, -0.75, 0.35, 1.12, 14, MESSING, 1], [-1.78, -2.35, 0.5, 0.84, 11, KUPFER, -1], [0.12, -2.95, 0.4, 1.08, 14, MESSING, 1], [1.98, -2.35, 0.5, 0.84, 11, 0xffd98a, -1], [3.0, -0.95, 0.3, 1.0, 13, KUPFER, 1]].forEach(([x, y, z, r, k, f, v]) => w.frei(c => c.glanz(zahnrad(r, 0.3, f, k)), (o, T) => { o.position.set(x, y, z); o.rotation.set(-0.12, x * 0.06, v * tick(T) * 6.2832 / k * 0.5); }));
    // Damit zieht man den Planeten auf
    w.frei(c => { c.glanz(stab([0, 0, 0], [1.0, 0, 0], 0.13, MESSING, 9), t(Rohr(0.24, 0.24, 0.14, 10), KUPFER, [0.12, 0, 0], [0, 0, PI / 2]), [-1, 1].map(q => ring(0.36, 0.11, GOLD, [1.28, q * 0.38, 0], [0, 0, 0], 14, 5)), t(Kugel(0.17, 1), KUPFER, [1.12, 0, 0])); }, (o, T) => { o.position.set(2.72, 1.15, 0.35); o.rotation.set(0.35 + tick(T, 0.5) * 0.9, 0, 0.22); });
    steht(w, c => turmuhr(c), -53, 30, 0.86, 0, 0.42, 0.35, 0.7);
    // Der Kuckuck wohnt in einer Klappe im Boden
    steht(w, c => {
      c.matt(t(Rohr(0.46, 0.5, 0.18, 12), HOLZ, [0, 0.02, 0]), t(scheibe(0.4, 12), 0x3a2030, [0, 0.115, 0], [-PI / 2, 0, 0])); c.dreht(d => d.matt(t(Rohr(0.42, 0.42, 0.06, 12), 0xffd98a, [0, 0, 0.42]), t(Kugel(0.06, 0), ROT, [0, 0.05, 0.42])), [0, 0.14, -0.42], (o, T) => { const u = umlauf(T, 0.26); o.rotation.x = -1.75 * weich(0, 0.06, u) * (1 - weich(0.62, 0.7, u)); });
      const raus = T => { const u = umlauf(T, 0.26); return u < 0.6 ? weich(0.03, 0.09, u) * (1 + 0.22 * Math.sin(u * 60) * Math.exp(-u * 9)) : 1 - weich(0.58, 0.66, u); };
      c.dreht(d => d.glanz(feder(0.16, 1, 5, 0.035, STAHL, 7)), [0, 0.05, 0], (o, T) => { o.scale.set(1, Math.max(0.02, raus(T) * 0.8), 1); }); c.dreht(d => { kuckuck(d); schnabel(d); }, [0, 0.2, 0], (o, T) => { const k = raus(T); o.position.y = -0.05 + k * 1.05; o.scale.setScalar(Math.max(0.001, Math.min(1, k * 1.6))); o.rotation.z = Math.sin(T * 5) * 0.08; });
    }, 55, 21, 0.98, 0, 0.42, -0.25, 0.5);
    // Drei Küken zum Aufziehen marschieren unten vorbei
    [KUEKEN, 0xffffff, 0xffa9cf].forEach((f, i) => w.frei(c => aufziehkueken(c, f, i), (o, T) => { const u = umlauf(T, 0.045, 0.36 - i * 0.12), l = -64 + u * 128, s = tick(T, 2); stand(l, -37 - 6 * Math.cos(l / 64 * 1.5), 0.86 * Math.max(0.001, Math.min(1, u * 14, (1 - u) * 14)), 0.0 + Math.abs(Math.sin(s * PI)) * 0.05, 0.42, 0.85).decompose(o.position, o.quaternion, o.scale); o.rotateZ(Math.floor(s) % 2 ? 0.13 : -0.13); }));
    w.luft = [0xffdcb8, 0.95];
  },
};

export const FUNDE = {
  // Empfängt drei Sender und macht dabei Frühstück
  'Toaster mit Antenne': b => {
    b.dreht(c => {
      c.glanz(t(Kiste(1.12, 0.62, 0.56, 0.16), 0xe6ecfa, [0, -0.3, 0])); c.matt(t(Kiste(1.06, 0.1, 0.52, 0.03), 0x3a3478, [0, -0.62, 0]), t(Kiste(1.14, 0.1, 0.575, 0.03), 0xff5f6e, [0, -0.42, 0]), [-1, 1].map(q => t(kasten(0.66, 0.02, 0.1), NACHT, [0, 0.012, q * 0.11])), t(Kiste(0.1, 0.07, 0.17, 0.02), 0x3a3478, [0.6, -0.24, 0]), kuller(0.17, -0.18, 0.29, 0.085, { seit: 0.15 }), laecheln(0.09, -0.31, 0.295));
      for (const q of [-1, 1]) c.dreht(d => d.matt(t(Kiste(0.5, 0.44, 0.08, 0.05), 0xc9803e), t(Kiste(0.4, 0.34, 0.09, 0.03), 0xffdc9a)), [0, -0.02, q * 0.11], (o, T) => { const u = umlauf(T, 0.42), h = u < 0.35 ? Math.sin(u / 0.35 * PI) * 0.34 : 0; o.position.y = -0.04 + h + (q > 0 ? 0 : 0.03); o.rotation.z = h * 0.25 * q; });
      for (const q of [-1, 1]) c.dreht(d => { d.glanz(stab([0, 0, 0], [q * 0.3, 0.72, 0], 0.018, 0xdfe6f7, 5)); d.matt(t(Kugel(0.055, 1), ROT, [q * 0.31, 0.75, 0])); }, [q * 0.42, 0.0, -0.12], (o, T) => { o.rotation.z = Math.sin(T * 5 + q) * 0.05; }); c.matt([-1, 1].map(q => t(Kugel(0.07, 0), 0x3a3478, [q * 0.42, 0.02, -0.12])));
    }, [0, 0.0, 0], (o, T) => { o.rotation.set(0.05, -0.3 + Math.sin(T * 0.9) * 0.2, 0); });
    for (const i of [0, 1]) b.dreht(c => c.licht([-1, 1].map(q => ring(0.2, 0.02, 0xffe07a, [0, 0, 0], [0, 0, q > 0 ? -0.6 : PI - 0.6], 7, 3, 1.2))), [0, 0.72, -0.1], (o, T) => { const u = umlauf(T, 0.8, i / 2); o.scale.setScalar(0.5 + u * 1.5); o.visible = u < 0.8; });
  },
  // Das eine Auge hört nie auf zu wackeln
  'Roboterkopf mit Wackelauge': passt(0.95, 0, b => {
    b.dreht(c => {
      const F = 0x2fc4c0, D = 0x1f9a98; c.matt(t(Kiste(0.94, 0.8, 0.7, 0.12), F, [0, 0.02, 0]), t(Kiste(0.98, 0.12, 0.74, 0.04), 0xf4f6ff, [0, 0.36, 0]), t(Kiste(0.62, 0.2, 0.06, 0.02), 0x24305e, [0, -0.2, 0.35]), [-1, 1].flatMap(q => [t(Rohr(0.17, 0.17, 0.12, 9), GOLD, [q * 0.52, 0.02, 0], [0, 0, PI / 2]), t(Rohr(0.08, 0.08, 0.2, 7), D, [q * 0.55, 0.02, 0], [0, 0, PI / 2])]), t(Rohr(0.24, 0.3, 0.14, 9), DUNKELSTAHL, [0, -0.45, 0]), mal(3, i => t(rohrform([[(i - 1) * 0.16, -0.48, 0.05], [(i - 1) * 0.24, -0.64, 0.12], [(i - 1) * 0.2 + 0.06, -0.8, 0.05]], 0.035, 6, 5), [ROT, GOLD, 0x3f8cff][i])));
      c.licht(mal(5, i => t(kasten(0.07, 0.11, 0.02), i % 2 ? 0xffe07a : 0x8ff0ff, [-0.22 + i * 0.11, -0.2, 0.39]))); c.glanz(ring(0.19, 0.05, STAHL, [-0.22, 0.13, 0.35], [0, 0, 0], 12, 4)); c.matt(t(scheibe(0.18, 12), 0xffffff, [-0.22, 0.13, 0.36]), t(scheibe(0.085, 9), NACHT, [-0.2, 0.11, 0.375]), t(scheibe(0.17, 12), 0x24305e, [0.22, 0.13, 0.352])); c.glanz(ring(0.18, 0.04, STAHL, [0.22, 0.13, 0.35], [0, 0, 0], 12, 4));
      c.dreht(d => { d.glanz(bewege([feder(0.09, 0.36, 4, 0.026, STAHL, 7)], [0, 0, 0], [PI / 2, 0, 0])); d.dreht(e => e.matt(t(Kugel(0.19, 1), 0xffffff), t(scheibe(0.095, 9), NACHT, [0.02, -0.02, 0.18]), t(scheibe(0.03, 6), 0xffffff, [0.05, 0.02, 0.19])), [0, 0, 0.46], (o, T) => { o.rotation.y = Math.sin(T * 6) * 0.35; }); }, [0.22, 0.13, 0.36], (o, T) => { o.rotation.set(0.12 + Math.sin(T * 7.3) * 0.3, 0.25 + Math.sin(T * 5.9) * 0.38, 0); });
      c.dreht(d => { d.matt(stab([0, 0, 0], [0.05, 0.22, 0], 0.025, DUNKELSTAHL, 5), stab([0.05, 0.22, 0], [-0.02, 0.38, 0], 0.025, DUNKELSTAHL, 5)); d.licht(t(Kugel(0.075, 1), 0xff5f6e, [-0.02, 0.42, 0])); }, [0, 0.42, 0], (o, T) => { o.rotation.z = Math.sin(T * 6.4) * 0.12; });
    }, [0, 0.02, 0], (o, T) => { o.rotation.set(0.02, -0.22 + Math.sin(T * 1.1) * 0.25, Math.sin(T * 2.2) * 0.06); });
  }),
  // Von null auf glatt in drei Sekunden
  'Bügeleisen auf Rädern': b => {
    b.dreht(c => {
      const F = [[-0.52, -0.33], [-0.52, 0.33], [0.1, 0.33], [0.42, 0.2], [0.68, 0], [0.42, -0.2], [0.1, -0.33]], platte = (g, h, f, y, rund = 0.02) => t(new THREE.ExtrudeGeometry(new THREE.Shape(F.map(([x, z]) => new THREE.Vector2(x * g, z * g))), { depth: h, bevelEnabled: true, bevelThickness: rund, bevelSize: rund, bevelSegments: 1 }), f, [0, y, 0], [-PI / 2, 0, 0]);
      c.glanz(platte(1, 0.07, STAHL, -0.42), platte(0.9, 0.2, 0xff4f5e, -0.3, 0.05), platte(0.62, 0.12, 0xff7a6e, -0.04, 0.05)); c.matt(t(rohrform([[-0.42, -0.05, 0], [-0.46, 0.28, 0], [-0.2, 0.42, 0], [0.18, 0.38, 0], [0.3, 0.12, 0]], 0.075, 14, 6), 0x2b2360), t(Rohr(0.1, 0.1, 0.07, 9), GOLD, [0.02, 0.12, 0]), [-1, 1].map(q => t(feld([[-0.3, 0.0], [0.2, 0.0], [0.42, 0.06], [0.2, 0.1], [-0.3, 0.1]]), 0xffffff, [-0.05, -0.24, q * 0.355], [0, q > 0 ? 0 : PI, 0])), t(rohrform([[-0.46, 0.2, 0], [-0.66, 0.26, 0], [-0.7, 0.5, 0.05], [-0.56, 0.62, 0]], 0.028, 10, 5), 0x2b2360), t(Kiste(0.1, 0.14, 0.09, 0.02), 0xf4f6ff, [-0.53, 0.68, 0], [0, 0, -0.8]));
      for (const x of [-0.34, 0.26]) for (const q of [-1, 1]) c.dreht(d => d.matt(t(Rohr(0.19, 0.19, 0.13, 11), NACHT, [0, 0, 0], [PI / 2, 0, 0]), t(Rohr(0.1, 0.1, 0.15, 7), GOLD, [0, 0, 0], [PI / 2, 0, 0]), t(kasten(0.05, 0.17, 0.16), 0xffffff)), [x, -0.55, q * (x > 0 ? 0.32 : 0.4)], (o, T) => { o.rotation.z = -T * 9; });
    }, [0.02, 0.06, 0], (o, T) => { o.rotation.set(0.05, -0.5 + Math.sin(T * 0.9) * 0.16, Math.max(0, Math.sin(T * 2.4)) * 0.16); o.position.y = 0.06 + Math.abs(Math.sin(T * 11)) * 0.015; });
    for (const i of [0, 1, 2]) b.dreht(c => c.matt(t(Kugel(0.12, 1), 0xf4f6ff)), [0, 0, 0], (o, T) => { const u = umlauf(T, 0.9, i / 3); o.position.set(-0.55 - u * 0.25, -0.45 + u * 0.35, -0.28 - u * 0.1); o.scale.setScalar(Math.max(0.001, Math.sin(u * PI))); });
  },
  // Jetzt fehlen in der ganzen Galaxie die Löffel
  'Magnet voller Löffel': b => {
    const loeffel = f => [t(Kugel(0.13, 1), f, [0, -0.5, 0], [0, 0, 0], [0.85, 1.2, 0.35]), stab([0, -0.38, 0], [0, 0.06, 0], 0.028, f, 5), t(Kugel(0.05, 0), f, [0, 0.07, 0], [0, 0, 0], [1, 1, 0.6])];
    b.dreht(c => {
      c.glanz(magnet(1.18, 0xf23a4e)); [[-0.4, -0.52, 0.12, 0.35, 0xe6ecfa], [-0.5, -0.45, -0.05, 0.95, GOLD], [-0.28, -0.52, 0.14, -0.35, 0xc9d2ee], [0.4, -0.52, 0.12, -0.3, 0xe6ecfa], [0.52, -0.44, 0.02, -1.0, 0xffa06a], [0.27, -0.52, -0.12, 0.3, GOLD], [0.0, -0.5, 0.05, 1.57, 0xe6ecfa]].forEach(([x, y, z, d, f], i) => c.dreht(e => e.glanz(bewege(loeffel(f), [0, i === 6 ? 0 : -0.05, 0], [0, 0, 0], 0.72)), [x + (i === 6 ? -0.18 : 0), y, z], (o, T) => { o.rotation.set(i % 2 ? 0.12 : -0.1, 0, d + Math.sin(T * 13 + i * 2) * 0.05); }));
      c.dreht(d => d.glanz(bewege(loeffel(0xffffff), [0, 0.2, 0], [0, 0, 0], 0.62)), [0, 0, 0], (o, T) => { const u = umlauf(T, 0.5); o.position.set(0.7 - weich(0.2, 0.75, u) * 0.24, -0.88 + weich(0.2, 0.75, u) * 0.4, 0.2); o.rotation.set(0, 0, 2.6 - weich(0.1, 0.75, u) * 3.2); o.scale.setScalar(Math.max(0.001, Math.min(1, u * 7, (1 - u) * 9))); });
    }, [0, 0.36, 0], (o, T) => { o.rotation.set(0, Math.sin(T * 0.9) * 0.35, Math.sin(T * 1.5) * 0.07); });
    for (const i of [0, 1]) b.dreht(c => c.licht([-1, 1].map(q => ring(0.3, 0.02, 0x8ff0ff, [q * 0.42, 0, 0], [0, 0, PI + 0.5], 9, 3, 2.1))), [0, -0.2, 0.05], (o, T) => { const u = umlauf(T, 0.8, i / 2); o.position.y = -0.1 - u * 0.28; o.scale.setScalar(0.7 + u * 0.35); o.visible = u < 0.85; });
  },
  // Im All hört sie niemand. Sie hupt trotzdem
  'Hupe vom Raumschiff': passt(0.86, 0, b => {
    const druck = T => Math.max(0, Math.sin(T * 3.6)) ** 2; b.dreht(c => {
      c.glanz(drehe([[0.07, 0], [0.085, 0.36], [0.15, 0.6], [0.34, 0.8], [0.42, 0.85]], 16, m => m.y > 0.74 ? 0xffe07a : GOLD).applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -PI / 2))).translate(-0.12, 0.12, 0), drehe([[0.39, 0.85], [0.14, 0.6], [0.02, 0.45]], 16, 0xb8781f).applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -PI / 2))).translate(-0.12, 0.12, 0), ring(0.42, 0.045, 0xfff0b0, [0.73, 0.12, 0], [0, PI / 2, 0], 16, 4), ring(0.24, 0.07, GOLD, [-0.14, -0.1, 0], [0, 0, 0], 16, 6), stab([-0.14, 0.12, 0], [-0.42, 0.12, 0], 0.07, GOLD, 8));
      c.matt(t(Kiste(0.62, 0.1, 0.34, 0.03), 0x3a3478, [-0.05, -0.58, 0]), stab([-0.14, -0.3, 0], [-0.14, -0.55, 0], 0.05, DUNKELSTAHL, 6), [-1, 1].map(q => t(Kugel(0.045, 0), STAHL, [-0.05 + q * 0.23, -0.51, 0.1])));
      c.dreht(d => d.matt(t(Kugel(0.24, 1), 0xf23a4e, [-0.2, 0, 0], [0, 0, 0], [1.1, 1, 1]), t(Rohr(0.09, 0.09, 0.09, 8), 0x3a3478, [0.02, 0, 0], [0, 0, PI / 2])), [-0.44, 0.12, 0], (o, T) => { const k = druck(T); o.scale.set(1 + k * 0.12, 1 - k * 0.42, 1 - k * 0.1); });
    }, [0, 0.06, 0], (o, T) => { o.rotation.set(0.06, -0.45 + Math.sin(T * 0.8) * 0.12, druck(T) * 0.08); });
    for (const i of [0, 1, 2]) b.dreht(c => c.licht(ring(0.34, 0.026, 0xffe07a, [0, 0, 0], [0, 0, -0.75], 9, 3, 1.5)), [0, 0, 0], (o, T) => { const k = druck(T - 0.12 * i); o.position.set(0.34 + i * 0.13, 0.2, 0.36); o.rotation.y = 0.15; o.scale.setScalar(0.62 + i * 0.28); o.visible = k > 0.25; });
  }),
  // Die Zeit fliegt, hier sieht man es
  'Taschenuhr mit Flügeln': passt(0.93, 0, b => {
    b.dreht(c => {
      c.glanz(t(Rohr(0.5, 0.5, 0.17, 20), GOLD, [0, -0.08, 0], [PI / 2, 0, 0]), ring(0.47, 0.055, 0xffe07a, [0, -0.08, 0.09], [0, 0, 0], 20, 4), t(Rohr(0.09, 0.07, 0.13, 8), 0xffe07a, [0, 0.47, 0]), ring(0.13, 0.03, GOLD, [0, 0.63, 0], [0, 0, 0], 12, 4)); c.matt(t(scheibe(0.43, 20), BLATT, [0, -0.08, 0.092]), striche(0.345, 0.42, NACHT, 0.104).map(g => g.translate(0, -0.08, 0)));
      c.dreht(d => d.matt(zeiger(0.2, 0.022, NACHT, 0.0)), [0, -0.08, 0.112], (o, T) => { o.rotation.z = 0.9 - (T - AN) * 0.05; }); c.dreht(d => d.matt(zeiger(0.31, 0.017, NACHT, 0.0)), [0, -0.08, 0.12], (o, T) => { o.rotation.z = -0.9 - (T - AN) * 0.6; }); c.dreht(d => d.matt(t(kasten(0.016, 0.44, 0.01), ROT, [0, 0.12, 0]), t(scheibe(0.035, 8), ROT, [0, 0, 0.006])), [0, -0.08, 0.128], (o, T) => { o.rotation.z = -tick(T, 2) * PI / 12; });
      for (const q of [-1, 1]) c.dreht(d => d.matt(mal(4, i => t(Kugel(0.17, 1), i % 2 ? 0xffffff : 0xd9e6ff, [q * (0.2 + i * 0.012), 0.16 - i * 0.12, -0.02 * i], [0, 0, q * (0.55 - i * 0.28)], [1.7 - i * 0.24, 0.48, 0.3]))), [q * 0.44, 0.06, -0.05], (o, T) => { const f = Math.sin(T * 9); o.rotation.set(0, q * -0.3, q * (0.12 + f * 0.42)); });
    }, [0, 0, 0], (o, T) => { o.position.y = 0.02 - Math.sin(T * 9) * 0.05 + Math.sin(T * 1.7) * 0.05; o.rotation.set(0, Math.sin(T * 0.9) * 0.3, Math.sin(T * 1.3) * 0.06); });
    b.dreht(c => c.glanz(mal(5, i => ring(0.045, 0.014, GOLD, [Math.sin(i * 0.8) * 0.05, -0.05 - i * 0.075, 0], [0, i % 2 ? PI / 2 : 0, 0], 8, 3))), [0.3, -0.52, 0], (o, T) => { o.rotation.z = Math.sin(T * 3) * 0.3; });
  }),
  // Muss zweimal am Tag geölt werden
  'Schnurrbart aus Zahnrädern': b => {
    b.dreht(c => {
      c.matt(t(Kugel(0.58, 2), 0xffdcb0, [0, 0.1, -0.3], [0, 0, 0], [0.95, 1.12, 0.85]), t(Rohr(0.2, 0.3, 0.34, 8), 0xffdcb0, [0, -0.62, -0.3]), t(Rohr(0.42, 0.48, 0.14, 9), HOLZ, [0, -0.8, -0.3]), [-1, 1].map(q => t(new THREE.TorusGeometry(0.085, 0.024, 4, 8, PI), NACHT, [q * 0.21, 0.27, 0.155], [-0.2, q * 0.3, PI])), t(Kugel(0.13, 1), 0xffb890, [0, 0.12, 0.2]), [-1, 1].map(q => t(scheibe(0.075, 8), 0xff9a90, [q * 0.36, 0.08, 0.1], [-0.05, q * 0.65, 0])));
      [[0.2, -0.13, 0.185, 10, MESSING, 1], [0.48, -0.17, 0.145, 8, KUPFER, -1.25], [0.69, -0.06, 0.11, 7, 0xffe07a, 1.6], [0.8, 0.12, 0.08, 6, MESSING, -2.1]].forEach(([x, y, r, n, f, v], i) => { for (const q of [-1, 1]) c.dreht(d => d.glanz(rad(r, 0.08, f, n)), [q * x, y, 0.27 - i * i * 0.028], (o, T) => { o.rotation.set(0, q * i * 0.16, q * v * T * 1.4); }); });
    }, [0, 0.06, 0], (o, T) => { o.rotation.set(0, Math.sin(T * 0.9) * 0.28, Math.sin(T * 2) * 0.03); });
  },
  // Wer sie einmal anstößt, wartet lange
  'Goldene Sprungfeder': b => {
    const hoch = T => 0.78 + 0.34 * Math.sin(T * 5); b.matt(t(Rohr(0.58, 0.66, 0.1, 16), WEIN, [0, -0.78, 0]), t(Rohr(0.5, 0.5, 0.03, 16), 0xd9506e, [0, -0.72, 0]));
    b.dreht(c => c.glanz(feder(0.32, 0.9, 5, 0.062, GOLD, 10)), [0, -0.68, 0], (o, T) => { o.scale.set(1 + (1 - hoch(T)) * 0.12, hoch(T), 1 + (1 - hoch(T)) * 0.12); });
    b.dreht(c => { c.glanz(t(Rohr(0.36, 0.36, 0.05, 14), 0xffe07a)); c.dreht(d => d.matt(bewege([...kueken(), ...[-1, 1].map(q => t(Kegel(0.13, 0.42, 3), 0xffc21f, [q * 0.42, 0.6, 0.02], [0, 0, -q * 0.9]))], [0, 0.02, 0], [0, 0, 0], 0.62)), [0, 0, 0], (o, T) => { o.position.y = Math.max(0, Math.sin(T * 5 - 0.9)) * 0.14; o.rotation.set(0, Math.sin(T * 0.9) * 0.4, 0); }); }, [0, 0, 0], (o, T) => { o.position.y = -0.64 + 0.9 * hoch(T); });
    funkelt((bau, lauf) => b.dreht(bau, [0, 0, 0], lauf), [[-0.34, -0.2, 0.3, 0.2], [0.36, -0.45, 0.3, 0.18], [0.3, 0.05, 0.3, 0.17]], 0xffffff, 0.6);
  },
  // Der Kuckuck wohnt jetzt auf der Uhrwerkwelt
  'Kuckucksuhr ohne Kuckuck': passt(0.9, 0.1, b => {
    b.dreht(c => {
      c.matt(t(Kiste(0.84, 0.82, 0.36, 0.03), 0xb87038, [0, -0.02, 0]), t(feld([[-0.42, 0.38], [0.42, 0.38], [0, 0.82]]), 0xb87038, [0, 0, 0.18]), [-1, 1].map(q => t(Kiste(0.72, 0.09, 0.5, 0.02), 0x7a4426, [q * 0.27, 0.58, 0.02], [0, 0, -q * 0.8])), t(Kiste(0.92, 0.08, 0.42, 0.02), 0x7a4426, [0, -0.43, 0.02]), t(kasten(0.25, 0.26, 0.02), NACHT, [0, 0.42, 0.185]), t(scheibe(0.25, 16), BLATT, [0, -0.04, 0.19]), striche(0.2, 0.3, NACHT, 0.2).map(g => g.translate(0, -0.04, 0)), zeiger(0.13, 0.016, NACHT, 0).rotateZ(0.8).translate(0, -0.04, 0.215), zeiger(0.19, 0.012, NACHT, 0).rotateZ(-1.1).translate(0, -0.04, 0.22), mal(4, i => t(Kugel(0.085, 0), i % 2 ? 0x35c27a : 0x23a060, [[-0.36, -0.27, 0.36, 0.27][i], [0.32, 0.22, 0.32, 0.22][i], 0.2], [0, 0, i % 2 ? 0.8 : -0.8], [1.5, 0.7, 0.4])), [-1, 1].map(q => t(Kugel(0.045, 0), ROT, [q * 0.32, 0.27, 0.235]))); c.glanz(ring(0.26, 0.032, MESSING, [0, -0.04, 0.19], [0, 0, 0], 16, 4));
      for (const q of [-1, 1]) c.dreht(d => d.matt(t(kasten(0.125, 0.25, 0.025), 0xffd98a, [-q * 0.0625, 0, 0])), [q * 0.13, 0.42, 0.19], (o, T) => { o.rotation.y = q * (-1.9 + Math.sin(T * 5) * 0.2); });
      c.dreht(d => { d.glanz(bewege([feder(0.05, 0.42, 5, 0.016, STAHL, 7)], [0, 0, 0], [PI / 2, 0, 0])); d.matt(t(Rohr(0.075, 0.075, 0.03, 9), GOLD, [0, 0, 0.43], [PI / 2, 0, 0]), bewege([t(Kugel(0.055, 0), 0x4aa6ff, [0, 0, 0], [0, 0, 0], [0.6, 2.0, 0.3])], [0.02, 0.07, 0.46], [0, 0, 0.6])); }, [0, 0.42, 0.16], (o, T) => { o.rotation.set(0.35 + Math.sin(T * 7) * 0.16, Math.sin(T * 5.2) * 0.25, 0); });
      c.dreht(d => d.glanz(stab([0, 0, 0], [0, -0.32, 0], 0.014, MESSING, 4), t(Rohr(0.09, 0.09, 0.03, 10), GOLD, [0, -0.36, 0], [PI / 2, 0, 0])), [0, -0.44, 0.08], (o, T) => { o.rotation.z = Math.sin(T * 5) * 0.4; }); for (const q of [-1, 1]) c.dreht(d => d.matt(stab([0, 0, 0], [0, -0.26, 0], 0.012, MESSING, 4), t(Kugel(0.075, 0), 0x7a4426, [0, -0.32, 0], [0, 0, 0], [0.8, 1.6, 0.8])), [q * 0.3, -0.44, 0.06], (o, T) => { o.position.y = -0.4 + Math.sin(T * 0.8 + q) * 0.05; });
    }, [0, 0, 0], (o, T) => { o.rotation.set(0, -0.25 + Math.sin(T * 0.8) * 0.25, 0); });
  }),
  // Passt genau in den Planeten
  'Schlüssel mit Schleife': b => {
    b.dreht(c => {
      c.glanz(mal(3, i => { const a = i * 2.094 + PI / 2; return ring(0.17, 0.062, GOLD, [Math.cos(a) * 0.19, 0.5 + Math.sin(a) * 0.19, 0], [0, 0, 0], 12, 5); }), stab([0, 0.28, 0], [0, -0.82, 0], 0.075, GOLD, 8), ring(0.09, 0.04, 0xffe07a, [0, -0.36, 0], [PI / 2, 0, 0], 10, 4), t(Kiste(0.3, 0.13, 0.1, 0.02), GOLD, [0.17, -0.72, 0]), t(Kiste(0.22, 0.11, 0.1, 0.02), GOLD, [0.13, -0.52, 0]), t(kasten(0.07, 0.08, 0.11), 0xffe07a, [0.27, -0.63, 0]), t(Kugel(0.09, 1), 0xffe07a, [0, 0.5, 0]));
      const P = 0xff6fae, H = 0xff9ac8; c.matt([-1, 1].flatMap(q => [t(Kegel(0.24, 0.44, 5), P, [q * 0.26, 0.17, 0.08], [0, 0, q * PI / 2], [1, 1, 0.55]), t(Kegel(0.15, 0.3, 5), 0xd94a8c, [q * 0.31, 0.17, 0.15], [0, 0, q * PI / 2], [1, 1, 0.35])]), t(Kugel(0.11, 0), H, [0, 0.17, 0.13])); for (const q of [-1, 1]) c.dreht(d => d.matt(t(feld([[-0.08, 0], [0.08, 0], [0.13, -0.42], [0.0, -0.34], [-0.13, -0.42]]), q > 0 ? H : P)), [q * 0.06, 0.12, 0.13], (o, T) => { o.rotation.z = q * (0.38 + Math.sin(T * 2.4 + q) * 0.1); });
    }, [0, 0.06, 0], (o, T) => { o.rotation.set(0, Math.sin(T * 0.9) * 0.5, 0.18 + Math.sin(T * 1.4) * 0.05); o.position.y = 0.04 + Math.sin(T * 1.8) * 0.03; });
    funkelt((bau, lauf) => b.dreht(bau, [0, 0, 0], lauf), [[-0.3, 0.72, 0.25, 0.2], [0.34, 0.42, 0.28, 0.18], [0.2, -0.35, 0.28, 0.17]], 0xffffff, 0.6);
  },
};

export const DENKMAELER = {
  // Auf dem Rücken halbe Zahnräder, am Schwanz zwei Schraubenschlüssel, die Augen sind Scheinwerfer
  'Schrottmond': b => {
    b.matt(t(Rohr(1.24, 1.34, 0.2, 14), 0xc9835a, [0, 0, 0]), mal(5, i => bewege([i % 2 ? mutter(0.12, STAHL) : t(new THREE.TorusGeometry(0.16, 0.07, 5, 10), 0x3a3560, [0, 0, 0], [PI / 2, 0, 0])].flat(9), [Math.cos(i * 1.257 + 0.9) * 1.02, 0.15, Math.sin(i * 1.257 + 0.9) * 1.0])));
    b.dreht(c => {
      const F = 0x5fc8b8, flick = m => [F, 0x7fdccb, 0xff8a5a, 0xc9d2ee, F, 0x4fb4a6][Math.floor(los(Math.round(m.x * 9) + Math.round(m.y * 13) * 3 + Math.round(m.z * 7)) * 6)];
      c.matt(t(Kugel(0.66, 2), flick, [0, 1.12, 0], [0, 0, 0], [1.25, 0.92, 0.86]), [-0.42, 0.42].map(x => ring(0.52, 0.045, 0x545c8e, [x, 1.12, 0], [0, PI / 2, 0], 16, 4)), [[0.46, 0.3], [0.46, -0.3], [-0.46, 0.3], [-0.46, -0.3]].flatMap(([x, z]) => [t(Rohr(0.17, 0.15, 0.36, 8), 0xff8a5a, [x, 0.68, z]), t(Kugel(0.13, 0), STAHL, [x, 0.48, z]), t(Rohr(0.15, 0.2, 0.28, 8), 0x8f98c6, [x, 0.27, z])]), stab([0.66, 1.25, 0], [1.0, 1.5, 0], 0.16, STAHL, 8), stab([0.72, 1.3, 0], [0.92, 1.45, 0], 0.2, 0xff8a5a, 8));
      [[-0.62, 1.55, 0.26, MESSING], [-0.3, 1.74, 0.36, 0xff6f5a], [0.08, 1.8, 0.4, MESSING], [0.44, 1.68, 0.32, 0xff6f5a]].forEach(([x, y, r, f], i) => c.dreht(d => d.glanz(zahnrad(r, 0.1, f, 9)), [x, y, 0], (o, T) => { o.rotation.z = Math.sin(T * 1.6 + i) * 0.5; }));
      // Kopf aus einem Eimer, der Kiefer klappt
      c.dreht(d => { d.matt(t(Kiste(0.6, 0.3, 0.44, 0.07), F, [0.18, 0.08, 0]), t(Kiste(0.3, 0.16, 0.46, 0.04), 0xff8a5a, [0, 0.24, 0]), mal(4, i => t(Kegel(0.04, 0.11, 4), 0xffffff, [0.18 + i * 0.09, -0.1, 0.17], [PI, 0, 0]))); d.glanz([-1, 1].map(q => t(Rohr(0.12, 0.12, 0.1, 10), STAHL, [0.06, 0.24, q * 0.24], [PI / 2, 0, 0]))); d.licht([-1, 1].map(q => t(scheibe(0.1, 10), 0xffee8a, [0.06, 0.24, q * 0.296], [0, q > 0 ? 0 : PI, 0]))); d.matt([-1, 1].map(q => t(scheibe(0.045, 8), NACHT, [0.08, 0.23, q * 0.3], [0, q > 0 ? 0 : PI, 0]))); d.dreht(e => e.matt(t(Kiste(0.52, 0.12, 0.4, 0.04), 0x4fb4a6, [0.24, -0.06, 0]), mal(3, i => t(Kegel(0.04, 0.1, 4), 0xffffff, [0.24 + i * 0.1, 0.04, 0.15]))), [-0.04, -0.12, 0], (o, T) => { o.rotation.z = -0.12 - Math.max(0, Math.sin(T * 2.4)) * 0.35; }); }, [0.98, 1.62, 0], (o, T) => { o.rotation.set(0, Math.sin(T * 0.8) * 0.25, Math.sin(T * 1.5) * 0.08); });
      // Schwanz aus vier Rohrstücken, jedes hängt am vorigen
      const glied = (d, i) => { d.matt(t(Rohr(0.2 - i * 0.035, 0.24 - i * 0.035, 0.26, 8), i % 2 ? 0xff8a5a : 0x8f98c6, [-0.13, 0, 0], [0, 0, PI / 2])); if (i < 3) d.dreht(e => glied(e, i + 1), [-0.24, 0, 0], (o, T) => { o.rotation.set(0, Math.sin(T * 2 - i * 0.8) * 0.28, -0.16); }); else d.glanz([-1, 1].flatMap(q => [stab([-0.2, 0, 0], [-0.42, 0.22, q * 0.14], 0.035, STAHL, 5), t(new THREE.TorusGeometry(0.07, 0.03, 4, 7, 4.6), STAHL, [-0.46, 0.27, q * 0.15], [0, 0, 1.3])])); };
      c.dreht(d => glied(d, 0), [-0.7, 1.12, 0], (o, T) => { o.rotation.y = Math.sin(T * 2 + 0.6) * 0.2; });
    }, [0.08, 0.05, 0], (o, T) => { o.rotation.y = -0.42; o.scale.setScalar(0.88); });
  },
  // Sie läuft und läuft, kommt aber nicht vom Fleck
  'Uhrwerkwelt': b => { b.matt(t(Rohr(1.14, 1.24, 0.2, 18), WEIN, [0, 0, 0]), ring(1.0, 0.05, MESSING, [0, 0.11, 0], [PI / 2, 0, 0], 26, 4)); b.dreht(c => turmuhr(c), [0, 0.16, 0], (o, T) => { o.rotation.y = -0.3; o.scale.setScalar(1.02); }); for (const [x, z, r, n, f, v] of [[-0.72, 0.62, 0.32, 10, MESSING, 1], [0.74, 0.52, 0.26, 8, KUPFER, -1.25]]) b.dreht(c => c.glanz(bewege(zahnrad(r, 0.1, f, n), [0, 0, 0], [-PI / 2, 0, 0])), [x, 0.17, z], (o, T) => { o.rotation.y = v * tick(T) * 0.6; }); },
};
