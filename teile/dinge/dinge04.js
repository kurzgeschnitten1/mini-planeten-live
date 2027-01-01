// Geschenke 4: Planetenhund, Kuschelpanda, Goldkanone. Maße und Regeln: siehe dinge.js
import { THREE, PI, t, z, neueSaat, Kugel, Rohr, Kegel, Reif, Dreiecke, bewege } from '../bausteine.js';
import { misch, weich } from '../huhn.js';
import { kasten } from '../grundlagen.js';
import { AN } from '../bausatz.js';
import { TAU, reihe, stange, strebe, linie, scheibe, funkel, riesel, herz, stern, umlauf, runde, insel } from '../dingteile.js';

// ---------- Planetenhund ----------
// Corgi: Die Nase ist +x, die Pfoten stehen auf y = 0, er ist etwa 3 hoch und 3,8 lang
const hundekopf = (o, w) => [t(Kugel(0.88, 1), m => (Math.abs(m.z) < 0.26 && m.x > 1.7) || m.y < 1.88 ? w : o, [1.45, 2.2, 0]), t(Kugel(0.43, 1), w, [2.2, 1.94, 0], [0, 0, 0], [1.05, 0.72, 0.9]), t(Kugel(0.17, 0), 0x2b1d3e, [2.64, 2.12, 0]), t(kasten(0.12, 0.36, 0.26), 0xff5d7a, [2.42, 1.55, 0]),
  [-1, 1].map(q => [t(Kegel(0.36, 0.95, 4), o, [1.27, 3.22, q * 0.5], [q * 0.2, 0, 0.1]), t(Kegel(0.2, 0.62, 4), 0xffb3cf, [1.4, 3.16, q * 0.53], [q * 0.2, 0, 0.1]), t(Kugel(0.15, 0), 0x2b1d3e, [2.13, 2.46, q * 0.4]), t(Kugel(0.06, 0), 0xffffff, [2.25, 2.53, q * 0.42])])];
const knochen = (f, l = 2.2) => [t(Rohr(0.17, 0.17, l, 6), f), [-1, 1].flatMap(y => [-1, 1].map(x => t(Kugel(0.31, 0), f, [x * 0.24, y * l * 0.52, 0])))];
const pfote = (g, f) => [scheibe(0.17 * g, f, [0, 0, 0], [-PI / 2, 0, 0], 7), reihe(3, i => scheibe(0.08 * g, f, [0.2 * g, 0, (i - 1) * 0.15 * g], [-PI / 2, 0, 0], 5))];
function hund(b, { o = 0xf39a3d, w = 0xfff3df, band = 0xe8344e, gold = false, beute = null, umhang = false, duese = false, spur = null } = {}) {
  b.matt(t(Kugel(1, 1), m => m.y < 0.98 || m.x > 1.0 ? w : o, [0, 1.25, 0], [0, 0, 0], [1.45, 0.82, 0.86], 0.03), hundekopf(o, w)); if (beute) b.matt(bewege(knochen(beute).flat(3), [2.5, 1.72, 0.1], [1.05, 0, -0.55]));
  (gold ? b.glanz : b.matt).call(b, t(Reif(0.72, gold ? 0.2 : 0.12, 10), gold ? 0xffc21f : band, [0.95, 1.68, 0], [0, PI / 2, 0.75, 'XYZ'])); b.glanz(stern(0xffe14d, [1.62, 1.12, 0], [0, PI / 2, 0], gold ? 0.36 : 0.22, 0.4));
  // Galopp: vorne und hinten im Wechsel, der Schwanz wedelt
  for (const [x, ph] of [[0.9, 0], [-0.9, PI * 0.8]]) b.dreht(c => c.matt([-1, 1].map(q => [t(kasten(0.36, 0.72, 0.34), x > 0 ? w : o, [0, -0.36, q * 0.46]), t(kasten(0.46, 0.2, 0.4), w, [0.05, -0.75, q * 0.46])])), [x, 0.86, 0], (k, T) => { k.rotation.z = duese ? (x > 0 ? 1.1 : -1.1) + Math.sin(T * 9 + ph) * 0.12 : Math.sin(T * 11 + ph) * 0.75; });
  b.dreht(c => c.matt(t(Kugel(0.44, 1), m => m.x < -0.35 ? w : o, [-0.3, 0.2, 0], [0, 0, 0.6], [1.0, 0.72, 0.7])), [-1.3, 1.6, 0], (k, T) => { k.rotation.x = Math.sin(T * 15) * 0.6; });
  if (umhang) b.dreht(c => { c.matt(t(kasten(1.1, 0.08, 1.25), gold ? 0xb23bff : 0xe8344e, [-0.5, 0, 0]), t(kasten(0.1, 0.1, 1.27), 0xffd23f, [0, 0, 0])); c.dreht(e => { e.matt(t(kasten(1.2, 0.08, 1.4), gold ? 0xb23bff : 0xe8344e, [-0.58, 0, 0]), t(kasten(0.14, 0.1, 1.42), 0xffd23f, [-1.2, 0, 0])); e.glanz(stern(0xffe14d, [-0.5, 0.07, 0], [-PI / 2, 0, 0], 0.4, 0.3)); }, [-1.02, 0, 0], (k, T) => { k.rotation.z = Math.sin(T * 8 - 1.2) * 0.3; }); }, [0.8, 2.05, 0], (k, T) => { k.rotation.z = -0.12 + Math.sin(T * 8) * 0.14; });
  if (duese) { b.matt([-1, 1].map(q => [t(Rohr(0.22, 0.24, 1.0, 7), 0xf4f6ff, [-0.5, 2.36, q * 0.3], [0, 0, -PI / 2]), t(Kegel(0.22, 0.32, 7), 0x3f8cff, [0.14, 2.36, q * 0.3], [0, 0, -PI / 2])])); b.dreht(c => c.licht([-1, 1].map(q => [t(Kegel(0.24, 1.5, 6), 0xffa82e, [-0.75, 0, q * 0.3], [0, 0, PI / 2]), t(Kegel(0.13, 0.95, 5), 0xfff3a0, [-0.5, 0, q * 0.3], [0, 0, PI / 2])])), [-1.0, 2.36, 0], (k, T) => { k.scale.x = 1 + 0.25 * Math.sin(T * 33); }); }
  if (spur) b.licht(reihe(5, i => bewege(pfote(1.5 - i * 0.17, spur[i % spur.length]).flat(3), [-2.0 - i * 0.72, 0.05, i % 2 ? 0.45 : -0.45])));
}
const kirschbaum = () => [linie([[0, 0, 0], [0.12, 0.7, 0], [-0.08, 1.25, 0]], 0.13, 0x7a4a35, 5, 5), strebe([0.04, 0.8, 0], [0.55, 1.4, 0.1], 0.07, 0x7a4a35), [[-0.1, 1.75, 0, 0.56, 0xffa9cf], [0.55, 1.6, 0.15, 0.44, 0xff8fc0], [-0.6, 1.5, 0.1, 0.42, 0xffc3dc], [0.15, 2.15, -0.1, 0.42, 0xffc3dc]].map(([x, y, w, r, f]) => t(Kugel(r, 1), f, [x, y, w], [0, 0, 0], [1, 0.82, 1], 0.06))];
function Planetenhund(d, s) {
  neueSaat(21); const [X, Y, Z] = d.platz, q = d.seite, gold = s >= 9, gross = s >= 3 ? 0.62 : 0.36, ball = s >= 10, flug = s >= 7; d.oben = ball;
  const lauf = flug ? { takt: 6.5, hoch: -1.35, wippe: 0.28, tempo: 2.6, roll: 0.2 } : { takt: 8, hoch: -1.95, wippe: 0.07, tempo: 11, roll: 0.12, weit: 4.3 }, spur = s >= 3 ? gold ? [0xffd23f, 0xfff3a0] : [0xffffff, 0xffc3dc] : null;
  // Er rennt immer rund um den Planeten: 3 groß, 4 Knochen, 6 Umhang, 7 Düsen, 9 Goldhalsband
  if (!ball) d.um.dreht(b => hund(b, { gold, beute: s >= 4 ? gold ? 0xffd75e : 0xfffbe8 : null, umhang: s >= 6, duese: flug, spur }), [0, 0, 0], (o, T) => { runde(o, T, lauf); o.scale.setScalar(gross); });
  // 8: Ein zweiter Hund rennt hinterher
  if (s >= 8) d.um.dreht(b => hund(b, { o: 0x7a5236, w: 0xfff3df, band: 0x3f8cff, gold, umhang: ball, beute: ball ? 0xffd75e : null, spur: ball ? spur : null }), [0, 0, 0], (o, T) => { runde(o, T, { takt: 6.5, hoch: -1.95, wippe: 0.07, tempo: 11, roll: 0.12, weit: 4.3, hinter: ball ? 0 : 0.17 }); o.scale.setScalar(ball ? 0.6 : 0.46); });
  // 2: Hundehütte auf einer kleinen Insel, 5: Kirschbaum daneben
  if (s >= 2) d.um.dreht(b => {
    b.matt(insel(s >= 5 ? 1.12 : 0.95), t(kasten(0.92, 0.74, 0.86), 0xe0a860, [-0.3, 0.37, 0.1]), t(kasten(0.96, 0.08, 0.9), 0xa9713a, [-0.3, 0.04, 0.1]), t(kasten(0.4, 0.34, 0.06), 0x3a2036, [-0.3, 0.2, 0.54]), scheibe(0.2, 0x3a2036, [-0.3, 0.38, 0.565], [0, 0, 0], 9), bewege(knochen(0xfffbe8, 0.9).flat(3), [-0.3, 0.72, 0.62], [0, 0, PI / 2], 0.34), t(Rohr(0.2, 0.16, 0.13, 8), 0x3f8cff, [0.5, 0.07, 0.55]));
    (gold ? b.glanz : b.matt).call(b, t(Rohr(0.74, 0.74, 1.08, 3), gold ? 0xffc21f : 0xe8344e, [-0.3, 1.0, 0.1], [PI / 2, 0, 0], [1, 1, 0.78]));
    if (s >= 5) b.matt(bewege(kirschbaum().flat(3), [0.55, 0, -0.35], [0, 0, 0], 1.0), reihe(7, () => t(kasten(0.13, 0.02, 0.13), 0xffb3d3, [(z() - 0.3) * 1.3, 0.02, 0.2 + z() * 0.5], [0, z() * 3, 0])));
  }, [X, Y - 0.4, Z], (o, T) => { o.position.y = Y - 0.4 + Math.sin(T * 0.9) * 0.08; o.rotation.y = -q * 0.2 + Math.sin(T * 0.5) * 0.08; });
  if (s >= 5) for (const i of [0, 1, 2]) d.um.dreht(b => b.licht(reihe(14, k => { const a = z() * TAU, r = 1.2 + z() * 3.1; return t(Dreiecke([[[0, 0.14, 0], [-0.1, 0, 0.02], [0, -0.14, 0]], [[0, 0.14, 0], [0.1, 0, 0.02], [0, -0.14, 0]]]), k % 3 ? 0xffb3d3 : 0xffe0ee, [Math.cos(a) * r, z() * 2.8, 1.0 + Math.sin(a) * r * 0.7], [z() * 2, z() * 2, z() * 3], [1.25, 1.25, 1.25]); })), [0, 0, 0], (o, T) => { riesel(T, i, 3, 10, 4.4, -5.4, o); o.position.x = Math.sin(T * 0.6 + i) * 0.35; o.rotation.y = Math.sin(T * 0.4 + i) * 0.4; });
  if (gold) d.um.dreht(b => b.licht(reihe(6, (i, a) => funkel(0.24 + (i % 2) * 0.14, 0xfffbe0, [Math.cos(a) * 1.25, 0.5 + Math.sin(a) * 1.0, 0.8], a))), [X, Y, Z], (o, T) => { o.visible = Math.sin(T * 4) > -0.55; });
  // 10: Der Planet ist sein Tennisball. Der Riesenhund schaut dahinter hervor und wedelt
  if (ball) {
    d.faerbt((m, f, wasser) => { if (!wasser) f.setHex(Math.abs(Math.abs(m.x) - 0.34 - 0.62 * m.y * m.y) < 0.085 && m.z > -0.3 ? 0xffffff : 0xcdee3a); });
    const HX = q * 1.55; d.um.dreht(b => { b.matt(bewege(hundekopf(0xf39a3d, 0xfff3df).flat(3), [0, -4.4, -2.9], [0, -PI / 2, 0], 2)); b.glanz(t(Reif(1.45, 0.24, 12), 0xffc21f, [0, -1.55, -0.5], [PI / 2 - 0.4, 0, 0])); }, [HX, 4.35, -1.3], (o, T) => { o.position.y = 4.35 + Math.abs(Math.sin(T * 2.6)) * 0.16; o.rotation.set(0.08, -q * 0.16 + Math.sin(T * 0.9) * 0.12, Math.sin(T * 1.3) * 0.1 - q * 0.08); });
    d.um.dreht(b => b.matt([-1, 1].map(k => { const x = HX + k * 1.45, y = Math.sqrt(9.6 - x * x * 0.8); return [linie([[x, y - 0.5, -1.6], [x, y + 0.35, -0.7], [x, y + 0.1, 0.35]], 0.4, 0xf39a3d, 6, 6), t(Kugel(0.55, 1), 0xfff3df, [x, y, 0.55], [0, 0, 0], [1, 0.72, 1.15])]; })), [0, 0, 0], (o, T) => { o.position.y = Math.max(0, Math.sin(T * 5.2)) * 0.07; });
    d.um.dreht(b => b.matt(t(Kugel(0.75, 1), m => m.y > 1.0 ? 0xfff3df : 0xf39a3d, [0, 0.75, 0], [0, 0, 0], [0.8, 1.35, 0.8])), [-q * 2.35, 2.7, -1.9], (o, T) => { o.rotation.z = q * 0.35 + Math.sin(T * 9) * 0.45; });
  }
}

// ---------- Kuschelpanda ----------
const SCHWARZ = 0x2b2844, PELZ = 0xfdfbff;
// Kopf mit Halbmesser 1, schaut nach +z. fein: für den Riesenpanda. zu: Augen glücklich geschlossen
const pandakopf = ({ fein = false, zu = false, ohr = null } = {}) => [t(Kugel(1, fein ? 2 : 1), PELZ, [0, 0, 0], [0, 0, 0], [1.08, 0.95, 0.95]), [-1, 1].map(q => [t(Kugel(0.36, fein ? 1 : 0), SCHWARZ, [q * 0.76, 0.8, -0.06], [0, 0, 0], [1, 1, 0.6]), t(Kugel(0.28, fein ? 1 : 0), SCHWARZ, [q * 0.4, 0.08, 0.76], [0, 0, -q * 0.5], [0.85, 1.2, 0.6]), zu ? linie([[q * 0.4 - 0.13, 0.06, 0.95], [q * 0.4, 0.16, 0.97], [q * 0.4 + 0.13, 0.06, 0.95]], 0.035, 0xffffff, 4, 3) : [t(Kugel(0.12, fein ? 1 : 0), 0xffffff, [q * 0.37, 0.13, 0.92], [0, 0, 0], [1, 1, 0.6]), t(Kugel(0.07, 0), 0x1b1740, [q * 0.36, 0.12, 0.99])], t(Kugel(0.14, 0), 0xffb0c8, [q * 0.64, -0.26, 0.7], [0, 0, 0], [1.1, 0.7, 0.4])]), t(Kugel(0.12, 0), SCHWARZ, [0, -0.15, 0.95], [0, 0, 0], [1.3, 0.8, 0.7]), linie([[-0.17, -0.31, 0.92], [0, -0.4, 0.93], [0.17, -0.31, 0.92]], 0.035, SCHWARZ, 4, 3),
  ohr ? [linie(reihe(7, i => { const a = -0.15 + i / 6 * (PI + 0.3); return [Math.cos(a) * 1.12, 0.1 + Math.sin(a) * 1.08, 0]; }), 0.09, ohr[0], 9, 5), [-1, 1].map(q => [t(Rohr(0.42, 0.42, 0.24, 10), ohr[1], [q * 1.12, 0, 0], [0, 0, PI / 2]), t(Rohr(0.28, 0.28, 0.28, 8), ohr[0], [q * 1.14, 0, 0], [0, 0, PI / 2])])] : []];
// Sitzender Panda, etwa 2,2 hoch, Boden bei y = 0
const panda = (wie = {}) => [t(Kugel(0.78, 1), m => m.y > 1.02 ? SCHWARZ : PELZ, [0, 0.72, 0], [0, 0, 0], [1, 0.95, 0.9]), bewege(pandakopf(wie).flat(4), [0, 1.68, 0.08], [0.06, 0, 0], 0.68), [-1, 1].map(q => [t(Kugel(0.3, 0), SCHWARZ, [q * 0.68, 0.86, 0.28], [0.5, 0, q * 0.35], [0.8, 1.45, 0.8]), t(Kugel(0.33, 0), SCHWARZ, [q * 0.5, 0.24, 0.6], [0, 0, 0], [1, 0.95, 1.05]), scheibe(0.16, 0xffb0c8, [q * 0.52, 0.26, 0.96], [0, 0, 0], 7)])];
const bambus = (h, f, blatt, ort, n = 5) => [reihe(n, i => t(Rohr(0.085, 0.1, h / n * 0.94, 6), i % 2 ? f[0] : f[1], [ort[0], ort[1] + h / n * (i + 0.5), ort[2]])), reihe(n, i => i ? t(Rohr(0.125, 0.125, 0.06, 6), f[1], [ort[0], ort[1] + h / n * i, ort[2]]) : null).filter(Boolean), reihe(5, (i, a) => t(Kegel(0.13, 0.75, 3), blatt[i % 2], [ort[0] + Math.cos(a) * 0.32, ort[1] + h * (i % 2 ? 0.98 : 0.8), ort[2] + Math.sin(a) * 0.32], [Math.sin(a) * 1.25, 0, -Math.cos(a) * 1.25], [1, 1, 0.35]))];
const note = f => [t(Kugel(0.15, 0), f, [0, 0, 0], [0, 0, 0.4], [1.2, 0.85, 0.7]), t(kasten(0.06, 0.62, 0.06), f, [0.15, 0.3, 0]), t(kasten(0.3, 0.12, 0.06), f, [0.28, 0.56, 0], [0, 0, -0.5])];
const FLICKEN = [0xff7cc0, 0xffd23f, 0x5fc8ff, 0xb18cff, 0x7bf0b0, 0xff9b5a];
function Kuschelpanda(d, s) {
  neueSaat(17); const [X, Y, Z] = d.platz, q = d.seite, gold = s >= 9, riese = s >= 8, matte = s >= 4, ohr = s >= 5 ? [0x35e8ff, 0xff4f9b] : null, U = Y - 0.5; d.oben = riese;
  const rohr = gold ? [0xffd75e, 0xffb01f] : [0x7fd65a, 0x4fae45], blatt = gold ? [0xffe07a, 0xffc21f] : [0x3fa04a, 0x5fc85a], hoch = matte ? 2.5 : 3.0;
  // Bambusinsel: 2 Bambus, 4 Hängematte zwischen zwei Stämmen
  d.um.dreht(b => {
    b.matt(insel(matte ? 1.2 : 0.95)); const st = matte ? [[-1.0, 0, -0.1], [1.0, 0, -0.1], [0.72, 0, -0.55]] : [[0.1, 0, 0.1], [-0.5, 0, -0.35], [0.6, 0, -0.35]]; if (s >= 2) (gold ? b.glanz : b.matt).call(b, st.map((p, i) => bambus(hoch * [1, 0.86, 0.7][i], rohr, blatt, p)));
    if (s === 1) b.matt(reihe(5, (i, a) => t(Kegel(0.1, 0.34, 3), 0x3fa04a, [Math.cos(a) * 0.7, 0.14, Math.sin(a) * 0.5])));
    if (s === 3) b.matt(bewege(bambus(1.1, rohr, blatt, [0, 0, 0], 3).flat(3), [0.62, 0.75, 0.62], [0.3, 0, 0.9], 0.85));
    if (s >= 6) b.matt(bewege(panda().flat(4), [q * 0.25, 0, 0.55], [0, -q * 0.3, 0], 0.4));
  }, [X, U, Z], (o, T) => { o.position.y = U + Math.sin(T * 0.8) * 0.07; });
  // 1: Baby winkt, 2: klettert am Bambus, 3: ein großer sitzt da und kaut
  if (!matte) d.um.dreht(b => b.matt(bewege(panda().flat(4), [0, 0, 0], [0, 0, 0], s === 3 ? 0.88 : 0.5)), [X, U, Z], (o, T) => { const w = Math.sin(T * 0.8) * 0.07; if (s === 2) { const u = 0.5 - 0.5 * Math.cos((T - AN + 1) * 0.9); o.position.set(X + 0.1, U + w + 0.15 + u * 1.75, Z + 0.32); o.rotation.set(-0.25, Math.sin(T * 5) * 0.12, Math.sin(T * 5) * 0.14); } else { o.position.set(X, U + w, Z + 0.15); o.rotation.set(s === 3 ? Math.sin(T * 7) * 0.03 : 0, Math.sin(T * 0.9) * 0.25, Math.sin(T * (s === 3 ? 1.5 : 4)) * (s === 3 ? 0.04 : 0.1)); } });
  if (matte) d.um.dreht(b => {
    // Matte in bunten Streifen, darin liegt der große Panda, ab 8 ein kleiner
    b.matt(reihe(11, i => { const u = (i - 5) / 5, y = -1.12 + u * u * 0.85; return t(kasten(0.25, 0.08, 1.15 - Math.abs(u) * 0.55), i % 2 ? 0xffffff : 0xff5d7a, [u * 0.98, y, 0.18], [0.42, 0, Math.atan(u * 1.7)]); }), [-1, 1].map(x => strebe([x * 1.0, -0.28, 0.1], [x * 1.02, 0.12, -0.1], 0.035, 0xfff1d8, 3)), bewege(panda({ ohr, zu: s >= 7 }).flat(4), [riese ? 0.36 : 0.52, -0.98, 0.1], [0, 0, 1.05], riese ? 0.44 : 0.6));
    if (s >= 7) b.matt(reihe(12, i => t(kasten(0.25, 0.08, 0.25), FLICKEN[(i * 5) % 6], [-0.12 + (i % 4) * 0.25, -0.62 - Math.floor(i / 4) * 0.17 + (i % 4 === 1 || i % 4 === 2 ? 0.05 : 0), 0.52 + Math.floor(i / 4) * 0.12], [1.05, 0, 0])));
  }, [X, U + 1.75, Z + 0.1], (o, T) => { o.position.y = U + 1.75 + Math.sin(T * 0.8) * 0.07; o.rotation.x = Math.sin(T * 1.7) * 0.2; });
  // 5: Musiknoten steigen auf
  if (s >= 5) for (const i of [0, 1, 2]) d.um.dreht(b => b.licht(bewege(note([0xffe14d, 0x7bffea, 0xff9bd2][i]).flat(3), [0, 0, 0], [0, 0, 0], 1.05)), [X, 0, Z + 0.7], (o, T) => { const u = umlauf(T, 4.5, i / 3); o.position.set(X - q * 0.5 + Math.sin(T * 1.6 + i * 2) * 0.35 - q * u * 0.9, U + 1.5 + u * 3.0, Z + 0.7); o.rotation.z = Math.sin(T * 2.4 + i) * 0.35; o.scale.setScalar(Math.max(0.001, weich(0, 0.15, u) * (1 - weich(0.8, 1, u)))); });
  // 6: ein Geschwisterchen klettert
  if (s >= 6) d.um.dreht(b => b.matt(bewege(panda().flat(4), [0, 0, 0], [0, 0, 0], 0.38)), [X, U, Z], (o, T) => { const u = 0.5 - 0.5 * Math.cos((T - AN + 1) * 0.8); o.position.set(X - q * 1.0, U + 0.2 + u * 1.5 + Math.sin(T * 0.8) * 0.07, Z + 0.12); o.rotation.set(-0.2, Math.sin(T * 5) * 0.12, Math.sin(T * 5) * 0.16); });
  // 7: Kuscheldecke: Der untere Teil des Planeten liegt unter einer Flickendecke mit Rüschen
  if (s >= 7) { d.faerbt((m, f) => { const b = Math.asin(m.y), l = Math.atan2(m.x, m.z); if (b < -0.3) f.setHex(b > -0.42 ? 0xffffff : FLICKEN[Math.abs(Math.floor((l + 9) * 2.6) * 2 + Math.floor((b + 3) * 4.2) * 3) % 6]); }); d.am.matt(reihe(34, (i, a) => t(Kugel(0.21, 0), i % 2 ? 0xffffff : 0xffd9ea, [Math.sin(a) * 2.92, -0.86, Math.cos(a) * 2.92], [0, a, 0], [1.3, 0.8, 0.7]))); }
  // 8: Riesenpanda hinter dem Planeten, 10: Er umarmt ihn mit beiden Armen
  if (riese) {
    const arm = s >= 10, HX = arm ? 0 : q * 1.75, HY = arm ? 4.25 : 4.2, g = arm ? 1.95 : 1.7;
    d.um.dreht(b => b.matt(bewege(pandakopf({ fein: true, zu: arm }).flat(4), [0, 0, 0], [0, 0, 0], g)), [HX, HY, -1.35], (o, T) => { o.position.y = HY + Math.sin(T * 1.4) * 0.08; o.rotation.set(0.1, Math.sin(T * 0.7) * 0.12 - (arm ? 0 : q * 0.12), Math.sin(T * 0.9) * 0.07 + (arm ? 0 : -q * 0.1)); });
    if (!arm) d.um.dreht(b => { b.matt([-1, 1].map(k => { const x = HX + k * 1.25, y = Math.sqrt(9.4 - x * x * 0.8); return [linie([[x, y - 0.6, -1.7], [x, y + 0.35, -0.7], [x, y + 0.1, 0.3]], 0.42, SCHWARZ, 6, 6), t(Kugel(0.52, 1), SCHWARZ, [x, y, 0.45], [0, 0, 0], [1, 0.75, 1.1])]; })); if (gold) b.glanz(bewege(bambus(4.6, rohr, blatt, [0, 0, 0], 7).flat(3), [HX + q * 1.4, 1.9, 0.7], [0, 0, q * 0.42], 1.15)); }, [0, 0, 0], (o, T) => { o.position.y = Math.sin(T * 1.4) * 0.05; });
    else {
      d.um.dreht(b => { b.matt([-1, 1].map(k => [linie([[k * 1.5, 2.9, -1.9], [k * 3.15, 1.9, -0.7], [k * 3.35, 0.5, 1.2], [k * 2.1, -0.25, 2.95]], 0.55, SCHWARZ, 12, 7), t(Kugel(0.66, 1), SCHWARZ, [k * 1.75, -0.35, 3.1]), t(Kugel(0.85, 1), SCHWARZ, [k * 1.9, -3.0, 1.35], [0.3, 0, 0], [1, 1.05, 0.8]), scheibe(0.4, 0xffb0c8, [k * 1.9, -2.85, 2.06], [0.1, 0, 0], 9), reihe(3, i => scheibe(0.13, 0xffb0c8, [k * 1.9 + (i - 1) * 0.36, -2.36 - Math.abs(i - 1) * 0.08, 2.0], [0.1, 0, 0], 6))])); }, [0, 0, 0], (o, T) => { const p = Math.max(0, Math.sin(T * 1.6)) ** 2; o.scale.set(1 - p * 0.025, 1, 1 - p * 0.025); });
      for (const i of [0, 1, 2]) d.um.dreht(b => b.glanz(herz([0xff4f8b, 0xffd23f, 0xff9ac4][i], [0, 0, 0], [0, 0, 0], 0.42)), [0, 0, 0], (o, T) => { const u = umlauf(T, 5, i / 3); o.position.set([-2.7, 2.6, -2.1][i] + Math.sin(T * 1.5 + i) * 0.25, 2.4 + u * 3.4, 1.0); o.rotation.y = Math.sin(T * 2 + i) * 0.5; o.scale.setScalar(Math.max(0.001, weich(0, 0.15, u) * (1 - weich(0.8, 1, u)))); });
    }
  }
  if (gold) d.um.dreht(b => b.licht(reihe(7, (i, a) => funkel(0.22 + (i % 2) * 0.16, 0xfffbe0, [Math.cos(a) * 1.35, 1.3 + Math.sin(a) * 1.3, 0.7], a))), [X, U, Z], (o, T) => { o.visible = Math.sin(T * 4) > -0.55; });
}

// ---------- Goldkanone ----------
const GOLD = 0xffc21f, HELLGOLD = 0xffe58a, TIEFGOLD = 0xe89a10;
const rohrlauf = [t(Rohr(0.35, 0.28, 1.45, 10), GOLD, [0, 0.45, 0]), t(Reif(0.35, 0.08, 10), HELLGOLD, [0, 1.17, 0], [PI / 2, 0, 0]), t(Reif(0.32, 0.06, 10), 0xff7cc0, [0, 0.55, 0], [PI / 2, 0, 0]), t(Kugel(0.31, 1), GOLD, [0, -0.3, 0]), scheibe(0.27, 0x5a3408, [0, 1.185, 0], [-PI / 2, 0, 0], 9)];
const rad = w => [t(Reif(0.36, 0.07, 10), 0xff7cc0, [0, 0, w]), reihe(3, i => t(kasten(0.66, 0.07, 0.05), 0xffd9ea, [0, 0, w], [0, 0, i * PI / 3])), t(Kugel(0.1, 0), GOLD, [0, 0, w])];
const truhe = steine => [t(kasten(0.72, 0.36, 0.48), 0x9a5a2a, [0, 0.18, 0]), [-0.28, 0.28].map(x => t(kasten(0.09, 0.4, 0.5), GOLD, [x, 0.18, 0])), t(kasten(0.74, 0.07, 0.5), GOLD, [0, 0.35, 0]), t(Rohr(0.25, 0.25, 0.72, 8, 1, false), 0xb06a35, [0, 0.52, -0.3], [0.5, 0, PI / 2], [1, 1, 0.55]), t(Kugel(0.3, 0), HELLGOLD, [0, 0.42, 0.02], [0, 0, 0], [1.05, 0.6, 0.7]), steine.map((f, i) => t(new THREE.OctahedronGeometry(0.11), f, [-0.18 + i * 0.18, 0.62 - Math.abs(i - 1) * 0.05, 0.1], [0, i, 0], [1, 1.3, 1]))];
const zinnen = (r, h, x, w, f = GOLD) => [t(Rohr(r, r * 1.12, h, 8), f, [x, h / 2, w]), t(Rohr(r * 1.25, r * 1.1, 0.16, 8), HELLGOLD, [x, h + 0.03, w]), reihe(4, (i, a) => t(kasten(0.13, 0.17, 0.13), HELLGOLD, [x + Math.cos(a + 0.78) * r, h + 0.18, w + Math.sin(a + 0.78) * r]))];
const wimpel = (x, y, w, f) => [stange(0.022, 0.55, 0xfff1d8, [x, y + 0.27, w]), t(Dreiecke([[[x, y + 0.55, w], [x, y + 0.27, w], [x + 0.36, y + 0.41, w]]]), f)];
function Goldkanone(d, s) {
  neueSaat(26); const [X, Y, Z] = d.platz, q = d.seite, berg = s >= 7, gipfel = s >= 9 ? 1.75 : 2.5, hoch = berg ? 0.62 : s >= 4 ? 0.42 : 0, U = Y - 1.35, kx = berg ? -q * 0.85 : 0, KZ = Z + (berg ? 0.5 : 0.1), KY = U + hoch + 0.42;
  d.um.dreht(b => {
    b.matt(insel(1.1, s >= 4 ? 0xe8b020 : 0x6fcf5a));
    // 4: Haufen, 7: Berg, 9: Palast obendrauf
    if (s >= 4 && !berg) b.glanz(t(Kegel(1.0, 0.75, 10), m => m.y > 0.35 ? HELLGOLD : GOLD, [0, 0.3, 0], [0, 0, 0], [1, 1, 0.88], 0.09), reihe(16, i => { const a = i * 2.4, r = 0.45 + (i % 4) * 0.17; return t(Rohr(0.12, 0.12, 0.05, 7), i % 3 ? GOLD : HELLGOLD, [Math.cos(a) * r, 0.66 - r * 0.62, Math.sin(a) * r * 0.88], [z() * 0.9 - 0.4, 0, z() * 0.9 - 0.4]); }));
    if (berg) b.glanz(t(Kegel(1.12, gipfel, 11), m => m.y > gipfel * 0.55 ? HELLGOLD : m.y > gipfel * 0.24 ? GOLD : TIEFGOLD, [q * 0.12, gipfel * 0.42, -0.2], [0, 0, 0], [1, 1, 0.85], 0.12), t(Kegel(0.72, 1.05, 8), m => m.y > 0.6 ? HELLGOLD : GOLD, [-q * 0.6, 0.42, 0.12], [0, 0, 0], [1, 1, 0.9], 0.1), t(Kegel(0.5, 0.7, 7), GOLD, [q * 0.72, 0.28, 0.28], [0, 0, 0], [1, 1, 0.9], 0.08));
    // 5: zwei Schatztruhen stehen vorne
    if (s >= 5) b.matt(bewege(truhe([0xff4f8b, 0x35e8ff, 0x7bff9a]).flat(3), [-0.5, 0.02, 0.78], [0, 0.35, 0], 0.85), bewege(truhe([0xb06bff, 0xffffff, 0xff7a3c]).flat(3), [0.5, 0.02, 0.8], [0, -0.35, 0], 0.85));
    // 8: Goldtor mit Stern und rotem Vorhang
    if (s >= 8) { b.glanz([-1, 1].map(x => [t(Rohr(0.14, 0.17, 1.15, 8), GOLD, [x * 0.95, 0.55, 0.55]), t(Kugel(0.2, 0), HELLGOLD, [x * 0.95, 1.2, 0.55])]), t(new THREE.TorusGeometry(0.95, 0.13, 6, 12, PI), GOLD, [0, 1.15, 0.55]), stern(0xfff0a8, [0, 2.2, 0.6], [0, 0, 0], 0.36, 0.5)); b.licht(reihe(7, i => { const a = (i + 0.5) / 7 * PI; return t(Kugel(0.075, 0), 0xffffff, [Math.cos(a) * 0.95, 1.15 + Math.sin(a) * 0.95, 0.7]); })); }
    if (s >= 9) { b.glanz(bewege([zinnen(0.3, 1.5, 0, 0), zinnen(0.21, 1.0, -0.5, 0.1), zinnen(0.21, 1.15, 0.5, 0.05), t(kasten(1.0, 0.62, 0.42), GOLD, [0, 0.31, 0.12]), t(kasten(1.04, 0.09, 0.46), HELLGOLD, [0, 0.65, 0.12])].flat(3), [q * 0.12, 1.15, -0.25], [0, 0, 0], 1.05)); b.licht([[-0.02, 1.25, 0.09], [-0.27, 0.42, 0.36], [0.27, 0.42, 0.36], [0.5, 0.85, 0.28], [-0.5, 0.72, 0.33]].map(([x, y, w]) => t(kasten(0.12, 0.2, 0.05), 0xff7ad0, [q * 0.12 + x * 1.05, 1.15 + y * 1.05, w * 1.05 - 0.22]))); b.matt([[0, 1.6, 0xff4f8b], [-0.5, 1.1, 0x35e8ff], [0.5, 1.25, 0x7bff9a]].map(([x, y, f]) => wimpel(q * 0.12 + x * 1.05, 1.15 + y * 1.05, -0.25, f))); }
  }, [X, U, Z], (o, T) => { o.position.y = U + Math.sin(T * 0.9) * 0.08; });
  // Die Kanone zielt über den Planeten. 2: Doppelrohr. Bei jedem Schuss ein Ruck
  const takt = 2.2, ziel = q * 0.72;
  d.um.dreht(b => { b.glanz((s >= 2 ? [-0.36, 0.36] : [0]).map(w => bewege(rohrlauf, [0, 0, w], [0, 0, 0], s >= 2 ? 0.92 : 1))); b.matt(bewege([rad(s >= 2 ? 0.82 : 0.46), rad(s >= 2 ? -0.82 : -0.46)].flat(3), [0, -0.06, 0], [0, 0, 0], 1)); }, [X + kx, KY, KZ], (o, T) => { const u = umlauf(T, takt, 0.9), ruck = u < 0.18 ? Math.sin(u / 0.18 * PI) * 0.2 : 0; o.position.set(X + kx + Math.sin(ziel) * ruck, KY - ruck * 0.5 + Math.sin(T * 0.9) * 0.08, KZ); o.rotation.set(0, q * 0.35, ziel); o.scale.setScalar(berg ? 0.8 : 1); });
  for (let i = 0; i < (s >= 2 ? 3 : 2); i++) d.um.dreht(b => { b.glanz(reihe(6, k => t(Rohr(0.17, 0.17, 0.07, 8), k % 3 ? GOLD : HELLGOLD, [(z() - 0.5) * 0.95, (z() - 0.5) * 0.8, (z() - 0.5) * 0.7], [z() * 3, z() * 3, 0]))); if (s >= 2) b.glanz(reihe(3, k => t(new THREE.OctahedronGeometry(0.16), [0x35e8ff, 0xff7ad0, 0x7bff9a][k], [(z() - 0.5) * 0.9, (z() - 0.5) * 0.8, (z() - 0.5) * 0.6]))); }, [0, 0, 0], (o, T) => { const u = umlauf(T, takt * (s >= 2 ? 1.5 : 1), 0.9 / (s >= 2 ? 1.5 : 1) + i / (s >= 2 ? 3 : 2)); o.position.set(misch(X + kx - q * 0.7, -q * 4.7, u), KY + 0.9 + 4 * u * (1 - u) * (3.9 - hoch * 0.8) - u * 2.6, Z + 0.5); o.rotation.set(T * 2.2 + i, T * 1.7, 0); o.scale.setScalar(Math.max(0.001, weich(0, 0.07, u) * (1 - weich(0.9, 1, u)) * (0.7 + 0.5 * u))); });
  // 3: Es regnet Gold auf den ganzen Planeten
  if (s >= 3) for (const i of [0, 1, 2]) d.um.dreht(b => b.glanz(reihe(s >= 7 ? 16 : 11, k => { const a = z() * TAU, r = 0.8 + z() * 3.4; return t(new THREE.CircleGeometry(0.17, 7), k % 3 ? GOLD : HELLGOLD, [Math.cos(a) * r, z() * 2.8, 1.0 + Math.sin(a) * r * 0.7], [z() * 1.2 - 0.6, z() * 1.6 - 0.8, 0]); })), [0, 0, 0], (o, T) => { riesel(T, i, 3, 6, 4.4, -5.4, o); o.rotation.y = Math.sin(T * 0.9 + i) * 0.3; });
  // 6: Goldfontäne, sprudelt neben der Kanone hoch
  if (s >= 6 && s < 10) d.um.dreht(b => { b.licht(t(Kegel(0.16, 1.7, 6), 0xfff3a0, [0, 0.85, 0], [0, 0, 0]), reihe(7, (i, a) => linie([[0, 1.45, 0], [Math.cos(a) * 0.36, 1.95, Math.sin(a) * 0.36], [Math.cos(a) * 0.72, 1.35, Math.sin(a) * 0.72], [Math.cos(a) * 0.86, 0.5, Math.sin(a) * 0.86]], 0.055, i % 2 ? 0xffd23f : 0xffe58a, 6, 3))); }, [X + q * (berg ? 0.12 : 0.55), U + (s >= 9 ? 1.35 : berg ? 2.05 : 0.35), Z - 0.35], (o, T) => { o.scale.set(berg ? 0.8 : 1, (1 + 0.09 * Math.sin(T * 9) + 0.05 * Math.sin(T * 23)) * (s >= 9 ? 1.25 : berg ? 0.7 : 1), berg ? 0.8 : 1); o.rotation.y = T * 1.3; });
  // 10: Der Goldberg bricht aus: Lava aus Gold, dazu goldene Flüsse auf dem Planeten
  if (s >= 10) {
    d.faerbt((m, f) => { const w = Math.sin(m.x * 7.1 + m.y * 3.3) + Math.sin(m.y * 8.3 - m.z * 4.1) + Math.sin(m.z * 6.2 + m.x * 2.7); if (Math.abs(w) < 0.34) f.setHex(0xffc21f); else if (Math.abs(w) < 0.5) f.setHex(0xffe58a); });
    d.um.dreht(b => { b.licht(t(Kegel(0.42, 2.5, 7), 0xffa82e, [0, 1.0, 0], [PI, 0, 0]), t(Kegel(0.24, 2.3, 6), 0xfff3a0, [0, 1.0, 0.05], [PI, 0, 0]), reihe(9, (i, a) => { const r = 0.9 + (i % 3) * 0.28; return linie([[0, 1.5, 0], [Math.cos(a) * r * 0.45, 2.5 + (i % 2) * 0.35, Math.sin(a) * r * 0.3], [Math.cos(a) * r, 1.9, Math.sin(a) * r * 0.6], [Math.cos(a) * r * 1.25, 0.7, Math.sin(a) * r * 0.8]], 0.075, i % 2 ? 0xffb01f : 0xffe07a, 7, 4); })); }, [X + q * 0.12, U + 2.0, Z - 0.55], (o, T) => { o.scale.set(0.95, 1 + 0.1 * Math.sin(T * 8) + 0.05 * Math.sin(T * 21), 0.95); o.rotation.y = Math.sin(T * 0.7) * 0.5; });
    for (const i of [0, 1]) d.um.dreht(b => b.licht(reihe(8, (k, a) => t(new THREE.OctahedronGeometry(0.13 + (k % 3) * 0.05), k % 2 ? 0xffd23f : 0xfff3a0, [Math.cos(a + i) * (0.6 + (k % 3) * 0.35), Math.sin(k * 2.3) * 0.4, Math.sin(a + i) * 0.7]))), [0, 0, 0], (o, T) => { const u = umlauf(T, 1.9, i / 2); o.position.set(X + q * 0.12, U + 3.2 + 4 * u * (1 - u) * 1.6 - u * 2.2, Z - 0.3); o.scale.setScalar(Math.max(0.001, (0.35 + u * 1.25) * (1 - weich(0.8, 1, u)))); o.rotation.z = T; });
  }
}

export const DINGE = { Planetenhund, Kuschelpanda, Goldkanone };
