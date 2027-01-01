// Geschenke 1: Blumenmeer, Donut-Station, Hut und Schnurrbart. Maße und Regeln: siehe dinge.js
import { THREE, V, PI, t, z, neueSaat, Kiste, Kugel, Rohr, Kegel, Dreiecke, bewege, raketeTeile, flamme, hut, haeuschen, hutstadt } from '../bausteine.js';
import { klemm, misch, weich } from '../huhn.js';
import { kasten } from '../grundlagen.js';
import { AN, klebe } from '../bausatz.js';
import { TAU, reihe, stange, funkel, riesel, umlauf } from '../dingteile.js';

// ---------- Blumenmeer ----------
// Blüte aus wenigen Flächen, der Stiel endet bei y = 0
const bluete = (r, farbe, mitte = 0xffd23f, n = 5, hoch = 0.3) => { const p = (a, q, y) => [Math.cos(a) * q * r, y * r, Math.sin(a) * q * r], w = PI / n; return [t(Dreiecke(reihe(n, (_, a) => { const m = p(a, 0, 0), l = p(a - w * 0.8, 0.62, hoch * 0.8), s1 = p(a - w * 0.42, 1, hoch), s2 = p(a + w * 0.42, 1, hoch), e = p(a + w * 0.8, 0.62, hoch * 0.8); return [[m, l, s1], [m, s1, s2], [m, s2, e]]; }).flat()), farbe, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0.08), t(new THREE.ConeGeometry(r * 0.36, r * 0.32, 5, 1, true), mitte, [0, r * 0.2, 0])]; };
const blatt = (h, r, a) => t(Dreiecke([[[0, 0, 0], [r * 0.6, r * 0.45, r * 0.28], [r, r * 0.35, 0]], [[0, 0, 0], [r, r * 0.35, 0], [r * 0.6, r * 0.45, -r * 0.28]]]), 0x4cc262, [0, h, 0], [0, a, 0]);
const blume = (h, r, farbe, mitte, n) => [stange(r * 0.11, h, 0x3aa655), ...bewege(bluete(r, farbe, mitte, n), [0, h, 0])], grosseBlume = (h, r, farbe, mitte, n) => [...blume(h, r, farbe, mitte, n), blatt(h * 0.3, r * 0.9, 1), blatt(h * 0.45, r * 0.8, 4)], an = (teile, x, w, kipp = 0) => bewege(teile, [x, 0, w], [w * kipp, 0, -x * kipp]);
const BLUMEN = [0xff5fae, 0xffffff, 0xffc928, 0xb06bff, 0xff7a3c, 0x5fb8ff];
const falter = f => [t(Rohr(0.035, 0.03, 0.42, 5), 0x5a4a8e, [0, 0, 0], [PI / 2, 0, 0]), ...[-1, 1].flatMap(s => [t(Dreiecke([[[0, 0, -0.16], [s * 0.36, 0.02, -0.5], [s * 0.62, 0.02, -0.34]], [[0, 0, -0.16], [s * 0.62, 0.02, -0.34], [s * 0.5, 0.02, -0.02]], [[0, 0, -0.16], [s * 0.5, 0.02, -0.02], [s * 0.05, 0, 0.06]]]), f[0]), t(Dreiecke([[[s * 0.02, 0, 0.0], [s * 0.44, 0.02, 0.02], [s * 0.42, 0.02, 0.28]], [[s * 0.02, 0, 0.0], [s * 0.42, 0.02, 0.28], [s * 0.18, 0, 0.36]]]), f[1]), t(new THREE.ConeGeometry(0.08, 0.02, 6, 1, true), 0xffffff, [s * 0.4, 0.05, -0.26]), stange(0.012, 0.2, 0x5a4a8e, [s * 0.05, 0.05, -0.28], [-1.1, s * -0.4, 0])])];
const biene = [t(Kugel(0.15, 1), m => m.z > 0.06 || (m.z < -0.02 && m.z > -0.09) ? 0x3a2a3e : 0xffc21f, [0, 0, 0], [0, 0, 0], [0.8, 0.8, 1.15]), ...[-1, 1].map(s => t(new THREE.ConeGeometry(0.15, 0.03, 5, 1, true), 0xffffff, [s * 0.15, 0.13, 0.0], [0, 0, s * 0.35], [1, 1, 0.65]))];
const rose = r => [t(Kugel(r, 0), 0xe8204a, [0, 0, 0], [0, 0, 0], [1, 0.8, 1], 0.14), t(Kegel(r * 0.72, r * 0.5, 5), 0xff5f80, [0, r * 0.62, 0], [PI, 0, 0]), t(new THREE.ConeGeometry(r * 0.36, r * 0.4, 4, 1, true), 0xb3123a, [0, r * 0.86, 0])];
// Wie viel vom Boden blüht, wächst mit jeder Stufe: Wiese mit Feldern in einer Farbe, am Ende auch Seerosen auf dem Wasser
const FELD = [0xff6fb5, 0xffd94a, 0xc58bff, 0xffffff, 0xff8a4a], tief = new THREE.Color(0x3f9e45), zufall = m => { const x = Math.sin(m.x * 127.1 + m.y * 311.7 + m.z * 74.7) * 43758.5453; return x - Math.floor(x); };
const wiese = s => (m, f, wasser) => {
  const fleck = Math.sin(m.x * 5.3 + 1.7) * Math.cos(m.z * 4.6) + Math.sin(m.y * 5.9 + m.x * 2.4) * 0.7, q = zufall(m), feld = Math.sin(m.x * 3.1 + 0.4) + Math.sin(m.y * 3.7 + 1.1) + Math.sin(m.z * 2.9 + 2.2) + 3, farbe = FELD[Math.floor(feld * 1.9) % 5];
  if (wasser) { if (s >= 10 && q < 0.34) f.set(q < 0.17 ? 0x5fcf6a : 0xff9fd0); return; } if (fleck > 1.15 - s * 0.29) { const blueht = (feld * 1.9) % 1; f.set(blueht > 0.86 - s * 0.05 && q < 0.72 ? farbe : 0x5dc04e).lerp(tief, (q * 7 % 1) * 0.22); }
};

function Blumenmeer(d, s) {
  neueSaat(21); if (s >= 2) d.faerbt(wiese(s));
  // 1: runde Beete mit Holzrand, 2: Blumengruppen auf der Wiese, 3: mannshohe Blumen
  d.streu(b => b.matt(t(Rohr(0.36, 0.4, 0.09, 8), 0x9a6238, [0, 0.03, 0]), t(new THREE.CircleGeometry(0.32, 8), 0x5e3b28, [0, 0.085, 0], [-PI / 2, 0, 0]), reihe(5, (i, a) => an(blume(0.3, 0.21, BLUMEN[i]), Math.cos(a) * 0.23, Math.sin(a) * 0.23, 0.8)), blume(0.42, 0.21, BLUMEN[5])), { viele: 8, bedarf: 0.42, gross: 1.25 });
  if (s >= 2) for (const f of [0, 1, 2]) d.streu(b => b.matt(an(blume(0.24, 0.2, BLUMEN[f]), 0, 0.12, 0.8), an(blume(0.18, 0.16, BLUMEN[(f + 3) % 6]), 0.16, -0.1, 0.8), an(blume(0.2, 0.16, BLUMEN[(f + 1) % 6]), -0.16, -0.07, 0.8)), { viele: 7, bedarf: 0.24, gross: 1.1 });
  if (s >= 3) for (const [i, f] of [0xff4f9a, 0xffb52e, 0x9b6bff].entries()) d.streu(b => b.matt(grosseBlume(0.92, 0.42, f, i === 1 ? 0x8a4a22 : 0xffe14d, 7)), { viele: 4, bedarf: 0.3, von: -50 });
  if (s >= 4) [[4.2, 0.9, 0.6, [0xff8a3f, 0xffe27a]], [4.0, -1.05, 1.9, [0x4fc4ff, 0xe0f8ff]], [3.7, 0.2, -1.5, [0xff6fc8, 0xffe0f4]], [4.3, -1.5, -0.7, [0xb88aff, 0xffffff]], [4.1, 2.6, 2.9, [0xffd23f, 0xff6f9f]]].forEach(([r, ab, y, f], i) => d.um.dreht(b => b.matt(falter(f)), [0, 0, 0], (o, T) => { const v = i % 2 ? 0.34 : -0.3, a = ab + (T - AN) * v; o.position.set(Math.sin(a) * r, y + Math.sin((T - AN) * 0.9 + i * 2) * 0.4, Math.cos(a) * r); o.rotation.set(1.0, a + Math.sign(v) * -0.9, 0, 'YXZ'); o.scale.set(1.65 * (0.4 + 0.6 * Math.abs(Math.sin(T * 6 + i * 1.3 + 1))), 1.65, 1.65); }));
  // 5: Bögen voller Blüten
  if (s >= 5) d.streu(b => { b.matt([-1, 1].map(x => stange(0.05, 0.62, 0xffffff, [x * 0.5, 0.31, 0], [0, 0, 0], 4)), t(new THREE.TorusGeometry(0.5, 0.05, 3, 9, PI), 0xffffff, [0, 0.6, 0]), reihe(12, i => { const u = i / 11, a = PI * (1 - klemm((u - 0.2) / 0.6)), y = u < 0.2 ? u / 0.2 * 0.6 : u > 0.8 ? (1 - u) / 0.2 * 0.6 : 0.6 + Math.sin(a) * 0.5; return bewege(bluete(0.22, BLUMEN[i % 4]), [Math.cos(a) * 0.5, y, 0.07], [PI / 2 - 0.3, 0, 0]); })); }, { viele: 4, bedarf: 0.52, von: -5, bis: 72, gross: 1.2 });
  // 6: Brunnen mit rosa Duft, der in Wölkchen um den Planeten zieht
  if (s >= 6) { d.streu(b => { b.matt(t(Rohr(0.46, 0.38, 0.24, 8), 0xf8f0ff, [0, 0.12, 0]), stange(0.08, 0.6, 0xf8f0ff, [0, 0.36, 0], [0, 0, 0], 5), t(Rohr(0.26, 0.1, 0.12, 8), 0xf8f0ff, [0, 0.64, 0])); b.licht(t(new THREE.CircleGeometry(0.4, 8), 0xff8fd6, [0, 0.25, 0], [-PI / 2, 0, 0]), t(new THREE.ConeGeometry(0.12, 0.44, 5, 1, true), 0xffb8e6, [0, 0.9, 0]), reihe(6, (i, a) => t(new THREE.TorusGeometry(0.15, 0.035, 3, 5, PI), 0xffb8e6, [Math.cos(a) * 0.24, 0.62, Math.sin(a) * 0.24], [0, -a, 0], [1, 1.5, 1]))); }, { viele: 4, bedarf: 0.48, von: -30, bis: 60, gross: 1.2 });
    for (const i of [0, 1, 2]) d.um.dreht(b => b.glas([[0, 0.05, 0, 0.44], [0.42, 0.12, 0.05, 0.32], [-0.4, 0.06, 0.02, 0.3]].map(([x, y, w, r]) => t(Kugel(r, 1), 0xff9be0, [x, y, w]))), [0, 0, 0], (o, T) => { const a = (T - AN) * 0.5 + i * 2.1 + 0.8; riesel(T, i, 3, 9, -2.6, 3.6, o); o.position.x = Math.sin(a) * 3.75; o.position.z = Math.cos(a) * 3.75; }); }
  // 7: Rosen auf Hecken, 8: Bienenkörbe mit Bienen
  if (s >= 7) d.streu(b => b.matt(t(Kiste(0.86, 0.34, 0.42, 0.14), 0x2f8f4a, [0, 0.16, 0]), [[-0.27, 0.42, 0.08], [0.26, 0.46, -0.04], [0, 0.42, 0.2], [0.02, 0.46, -0.14]].map(p => bewege(rose(0.2), p, [p[2] * 1.4, 0, -p[0]]))), { viele: 7, bedarf: 0.44, gross: 1.15 });
  if (s >= 8) { d.streu(b => b.matt([[0.3, 0.38], [0.38, 0.4], [0.36, 0.3], [0.24, 0.12]].map(([u, o], i) => t(Rohr(o, u, 0.19, 8), i % 2 ? 0xf0ac2e : 0xffcf57, [0, 0.27 + i * 0.19, 0])), t(new THREE.CircleGeometry(0.12, 6), 0x3a2418, [0, 0.4, 0.41]), t(kasten(0.74, 0.1, 0.74), 0x8a5a3a, [0, 0.13, 0])), { viele: 4, bedarf: 0.42, von: -30, gross: 1.15 });
    for (const i of [0, 1]) d.um.dreht(b => b.matt(reihe(3, (k, a) => bewege(biene, [Math.sin(a + k * 0.3) * 3.75, 0.7 * Math.sin(k * 2.4), Math.cos(a + k * 0.3) * 3.75], [0, a + k * 0.3 - PI / 2 + (i ? PI : 0), 0], 1.6))), [0, 0, 0], (o, T) => { o.rotation.set((i ? -0.35 : 0.4) + Math.sin(T * 5 + i) * 0.02, (T - AN) * (i ? -0.6 : 0.5), 0); }); }
  // 9: Blütenblätter regnen, 10: Blumen überall und ein Kranz drumherum
  if (s >= 9) for (const i of [0, 1, 2]) d.um.dreht(b => b.licht(reihe(18, () => { const a = z() * TAU, r = 3.2 + z() * 1.4; return t(Dreiecke([[[-0.13, 0, 0], [0, 0.05, 0.1], [0.15, 0, 0]], [[-0.13, 0, 0], [0.15, 0, 0], [0, 0.05, -0.1]]]), [0xff8fc8, 0xffb4dc, 0xffd8ee][Math.floor(z() * 3)], [Math.cos(a) * r, z() * 2.7, Math.sin(a) * r], [z() * 2, z() * 6, z() * 2], [1.6, 1.6, 1.6]); })), [0, 0, 0], (o, T) => { riesel(T, i, 3, 10, 4.2, -5.6, o); o.rotation.y = T * 0.22 + i * 2; });
  if (s >= 10) { for (const [i, f] of BLUMEN.entries()) d.streu(b => b.matt(blume(0.34, 0.29, f, i === 2 ? 0x8a4a22 : 0xffe14d, 6)), { viele: 10, bedarf: 0.17 }); d.um.dreht(b => b.matt(reihe(22, (i, a) => bewege(bluete(i % 2 ? 0.36 : 0.5, BLUMEN[i % 6], i % 6 === 2 ? 0x8a4a22 : 0xffe14d, 6), [Math.sin(a) * 4.05, 0, Math.cos(a) * 4.05], [PI / 2 - 0.35, a, 0, 'YXZ'])), t(new THREE.TorusGeometry(4.0, 0.07, 3, 36), 0x3aa655, [0, 0, 0], [PI / 2, 0, 0])), [0, 0, 0], (o, T) => { o.rotation.set(0.42, (T - AN) * 0.16, 0.2, 'ZXY'); }); }
}

// ---------- Donut-Station ----------
const GUSS = { rosa: 0xff7cc0, minze: 0x5fe0b8, schoko: 0x7a4426, zitrone: 0xffe05a, blau: 0x6fb8ff, lila: 0xb58bff, gold: 0xffc21f }, STREUSEL = [0xffffff, 0x4fd2ff, 0xffe14d, 0x7bff9a, 0xff5f8a];
// Kringel mit Guss, Achse zeigt nach oben. fein: Ecken im Querschnitt und im Kreis
const kringel = (guss, R, r, [q, n] = [8, 18]) => t(new THREE.TorusGeometry(R, r, q, n), m => m.y > r * 0.08 + Math.sin(Math.atan2(m.z, m.x) * 6) * r * 0.24 ? guss : 0xeaa862, [0, 0, 0], [PI / 2, 0, 0], [1, 1, 1], 0.03);
const streusel = (R, r, n, g = 1) => reihe(n, i => { const a = z() * TAU, b = 0.45 + z() * 2.2, q = R + Math.cos(b) * r * 1.05; return t(kasten(0.3 * g, 0.1 * g, 0.1 * g), STREUSEL[i % 5], [Math.cos(a) * q, Math.sin(b) * r * 1.05, Math.sin(a) * q], [0, z() * 3, 0]); });
function Donut(d, s) {
  neueSaat(9); const gross = s >= 7 ? 1.5 : 1, gold = s >= 9, R = 0.74, r = 0.34, [X, Y, Z] = d.platz, q = d.seite, MITTE = [X - q * (gross - 1) * 0.75, Y - 0.15 + (gross - 1) * 0.35, Z], haupt = gold ? GUSS.gold : GUSS.rosa;
  // Die Station dreht sich um ihre eigene Achse, schräg zur Kamera geneigt. Ab Stufe 10 trägt der große Donut um den Planeten alles
  d.um.dreht(b => {
    const l = []; if (gold) b.glanz(kringel(haupt, R, r)); else l.push(kringel(haupt, R, r)); if (s >= 2) l.push(streusel(R, r, 26, 0.62)); b.matt(l);
    // 3: Licht, Antenne und Sonnenflügel machen eine Station daraus
    if (s >= 3) { b.matt(t(Rohr(0.27, 0.27, 0.5, 8), 0xf4f6ff), stange(0.03, 0.9, 0xdfe6ff, [0, 0.65, 0]), [-1, 1].map(x => [t(kasten(0.62, 0.05, 0.42), 0x2f6fe0, [x * 1.55, 0, 0]), t(kasten(0.2, 0.07, 0.07), 0xdfe6ff, [x * 1.16, 0, 0]), t(kasten(0.03, 0.06, 0.42), 0xbfe0ff, [x * 1.55, 0.01, 0])])); b.licht(t(Kugel(0.12, 0), 0xff4040, [0, 1.14, 0]), reihe(10, (i, a) => t(Kugel(0.085, 0), 0xfff3a0, [Math.cos(a) * (R + r), -0.04, Math.sin(a) * (R + r)])), t(Rohr(0.28, 0.28, 0.12, 8), 0x8fe9ff, [0, 0.12, 0])); }
  }, MITTE, (o, T) => { o.position.y = MITTE[1] + Math.sin(T * 1.1) * 0.1; o.scale.setScalar(gross); o.rotation.set(0.72, (T - AN) * 0.5, -0.3, 'ZXY'); });
  // 4: zweiter Donut hängt an einem Tunnel
  if (s >= 4) d.um.dreht(b => { b.matt(bewege([kringel(GUSS.minze, 0.6, 0.28), streusel(0.6, 0.28, 16, 0.55)].flat(), [0, 0, 0], [0.5, 0, 0.5])); b.matt(t(Rohr(0.09, 0.09, 0.9, 6), 0xdfe6ff, [-0.75, 0.55, 0], [0, 0, 0.95])); b.licht(reihe(3, i => t(Kugel(0.06, 0), 0xfff3a0, [-0.45 - i * 0.28, 0.42 + i * 0.2, 0.08]))); }, [X + q * 0.75, Y - 1.65, Z + 0.4], (o, T) => { o.position.y = Y - 1.65 + Math.sin(T * 1.1 + 0.5) * 0.1; o.rotation.y = Math.sin(T * 0.6) * 0.3; });
  // 5: kleine Donuts kreisen um die Station
  if (s >= 5) d.um.dreht(b => b.matt(reihe(8, (i, a) => bewege([kringel(Object.values(GUSS)[i % 6], 0.17, 0.09, [5, 9])], [Math.cos(a) * 1.55, 0, Math.sin(a) * 1.55], [0.9, a, 0]))), MITTE, (o, T) => { o.position.y = MITTE[1] + Math.sin(T * 1.1) * 0.1; o.scale.setScalar(1 + (gross - 1) * 0.55); o.rotation.set(0.95, -(T - AN) * 0.8, 0.25, 'ZXY'); });
  // 6: Schalter mit Markise und Leuchtpfeil, eine Rakete holt sich etwas ab
  if (s >= 6) {
    d.um.dreht(b => { b.matt(t(Kiste(0.86, 0.5, 0.44, 0.08), 0xfff1d8, [0, 0, 0]), t(kasten(0.6, 0.26, 0.1), 0x5a3a2a, [0, 0.04, 0.2]), t(kasten(1.0, 0.07, 0.24), 0xffffff, [0, -0.16, 0.3]), reihe(5, i => t(kasten(0.2, 0.05, 0.4), i % 2 ? 0xffffff : 0xff4f8b, [-0.4 + i * 0.2, 0.33, 0.28], [0.5, 0, 0]))); b.licht(t(kasten(0.42, 0.14, 0.08), 0x7bff9a, [-0.12, 0.72, 0]), t(new THREE.ConeGeometry(0.2, 0.26, 3), 0x7bff9a, [0.2, 0.72, 0], [0, 0, -PI / 2], [1, 1, 0.4])); }, [X - q * 0.95, Y + 1.1, Z + 0.7], (o, T) => { o.position.y = Y + 1.1 + (gross > 1 ? 0.42 : 0) + Math.sin(T * 1.1) * 0.1; o.rotation.set(0.12, -0.2 + Math.sin(T * 0.7) * 0.12, 0.08); o.scale.setScalar(1.05); });
    d.um.dreht(b => { b.matt(raketeTeile(0xffffff, 0x3f8cff)); b.schein(flamme(-2.9)); }, [0, 0, 0], (o, T) => { const u = umlauf(T, 8, 0.31), da = weich(0, 0.28, u) * (1 - weich(0.62, 1, u)), weg = u > 0.5; o.position.set(misch(q * (weg ? -3.5 : 5.6), X - q * 1.95, da), misch(weg ? 6.6 : 5.9, Y + 1.15 + (gross > 1 ? 0.4 : 0), da) + Math.sin(T * 3) * 0.04, Z + 0.95); o.rotation.set(0, 0, q * (weg ? 0.9 : 1.25)); o.scale.setScalar(0.17 * Math.max(0.001, weich(0, 0.06, u) * (1 - weich(0.94, 1, u)))); });
  }
  // 8: Streusel regnen auf den Planeten
  if (s >= 8) for (const i of [0, 1, 2]) d.um.dreht(b => b.licht(reihe(20, k => { const a = z() * TAU, q = 1.0 + z() * 3.2; return t(kasten(0.3, 0.09, 0.09), STREUSEL[k % 5], [Math.cos(a) * q, z() * 2.8, 1.2 + Math.sin(a) * q * 0.8], [z() * 3, z() * 3, z() * 3]); })), [0, 0, 0], (o, T) => { riesel(T, i, 3, 7, 4.4, -5.4, o); o.rotation.y = Math.sin(T * 0.3 + i) * 0.3; });
  // 9: Goldguss funkelt, 10: Der Planet steckt mitten in einem Riesendonut
  if (gold) d.um.dreht(b => b.licht(reihe(7, (i, a) => funkel(i % 2 ? 0.3 : 0.2, 0xfffbe0, [Math.cos(a) * (i % 2 ? 1.8 : 1.45), Math.sin(a) * (i % 2 ? 1.6 : 1.8), 0.9], a))), MITTE, (o, T) => { o.rotation.z = -T * 0.4; o.scale.setScalar(0.9 + 0.22 * Math.sin(T * 4)); });
  if (s >= 10) d.um.dreht(b => { b.matt(kringel(GUSS.rosa, 4.05, 0.62, [9, 40]), reihe(64, i => { const a = z() * TAU, w = 0.35 + z() * 2.3, q = 4.05 + Math.cos(w) * 0.65; return t(kasten(0.34, 0.11, 0.11), STREUSEL[i % 5], [Math.cos(a) * q, Math.sin(w) * 0.65, Math.sin(a) * q], [0, z() * 3, 0]); })); b.licht(reihe(20, (i, a) => t(Kugel(0.12, 0), 0xfff3a0, [Math.cos(a) * 4.7, -0.05, Math.sin(a) * 4.7]))); }, [0, -0.35, 0], (o, T) => { o.rotation.set(0.3, (T - AN) * 0.12, 0.16, 'ZXY'); });
}

// ---------- Hut und Schnurrbart ----------
// Umriss um eine Mittellinie mit wechselnder Breite, daraus eine dicke Form, die auf der Kugel klebt. Punkte: [x, y, halbe Breite]
const strich = (punkte, dick = 0.3, seite = 1) => {
  const k = new THREE.CatmullRomCurve3(punkte.map(p => V(...p))), n = punkte.length * 4, o = [], u = []; for (let i = 0; i <= n; i++) { const p = k.getPoint(i / n), v = k.getTangent(i / n), l = Math.hypot(v.x, v.y) || 1; o.push([p.x - v.y / l * p.z, p.y + v.x / l * p.z]); u.push([p.x + v.y / l * p.z, p.y - v.x / l * p.z]); }
  const f = new THREE.Shape(); [...o, ...u.reverse()].forEach(([x, y], i) => f[i ? 'lineTo' : 'moveTo'](x * seite, y)); const g = new THREE.ExtrudeGeometry(f, { depth: dick, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.08, bevelSegments: 1, curveSegments: 1 }); g.translate(0, 0, 0.04); return klebe(g);
};
// 1: buschig und breit wie ein Besen, 2: lang mit Kringeln an den Enden
const SCHNAUZER = [[0, -0.42, 0.2], [0.55, -0.4, 0.34], [1.15, -0.62, 0.36], [1.65, -0.98, 0.2], [1.78, -1.14, 0.06]], ZWIRBEL = [[0, -0.42, 0.13], [0.5, -0.4, 0.27], [1.15, -0.66, 0.27], [1.75, -0.72, 0.17], [2.15, -0.42, 0.12], [2.16, 0.02, 0.1], [1.84, 0.14, 0.08], [1.68, -0.1, 0.05]];
// Sitzt so hoch, dass darunter noch der Rover durchfährt
const bartTeile = (p, f) => [1, -1].map(x => t(strich(p.map(([a, b, c]) => [a, b + 0.2, c]), 0.3, x), f, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0.06));
function HutUndBart(d, s) { d.oben = true;
  const gold = s >= 8, form = s >= 2 ? ZWIRBEL : SCHNAUZER; d.am.dreht(b => { if (gold) b.glanz(bartTeile(form, 0xffc21f)); else b.matt(bartTeile(form, 0x5e3620)); }, [0, 0, 0], (o, T) => { o.rotation.z = Math.sin(T * 2.6) * 0.035; o.rotation.x = -(Math.max(0, Math.sin(T * 1.3)) ** 6) * 0.07; });
  if (gold) d.am.dreht(b => b.licht([[-1.75, -0.1], [1.2, -0.05], [0.2, -0.6]].map(([x, y]) => funkel(0.26, 0xffffff, [x, y, 3.62 - x * x * 0.3]))), [0, 0, 0], (o, T) => { o.visible = Math.sin(T * 3) > -0.4; });
  // 5: Kulleraugen, die sich umsehen und blinzeln
  if (s >= 5) { const O = [-1, 1].map(x => V(x * 0.27, 0.27, 0.92).normalize().multiplyScalar(3)); d.am.glanz(O.map(p => t(Kugel(0.62, 2), 0xffffff, p.toArray(), [0, 0, 0], [1, 1, 0.7]))); d.am.dreht(b => { b.matt(O.map(p => t(Kugel(0.3, 1), 0x1b1740, [p.x, p.y, p.z + 0.36], [0, 0, 0], [1, 1, 0.5]))); b.licht(O.map(p => t(Kugel(0.09, 0), 0xffffff, [p.x + 0.1, p.y + 0.13, p.z + 0.5]))); }, [0, 0, 0], (o, T) => { const u = Math.floor(T / 1.7); o.position.set([0.12, -0.14, 0, 0.16, -0.1][u % 5], [0.05, 0.1, -0.12, 0.02, -0.06][u % 5], 0); });
    d.am.dreht(b => b.matt(O.map(p => t(new THREE.SphereGeometry(0.66, 10, 5, 0, TAU, 0, PI / 2), 0xffb27a, p.toArray(), [0, 0, 0], [1, 1, 0.72]))), [0, 0, 0], (o, T) => { const w = (T % 3.4) / 0.24; o.visible = w < 1; o.position.set(0, w < 1 ? -0.1 : 0, 0.04); }); }
  // 3 bis 10: Hüte. Ab und zu lüftet er ihn
  const art = ['', '', '', 'stroh', 'cowboy', 'cowboy', 'zylinder', 'zauber', 'zauber', 'stroh', 'stroh'][s]; if (!art) return;
  d.am.dreht(b => {
    b.matt(bewege(hut(art), [0, 0, 0])); if (s === 9) b.matt(haeuschen()); if (s >= 10) b.matt(hutstadt());
    // 9: Rauch aus dem Schornstein, 10: Straßenbahn auf der Krempe und Lichter auf den Türmen
    if (s === 9) for (const i of [0, 1, 2]) b.dreht(c => c.matt(t(Kugel(0.24, 1), 0xf4f1ff)), [0.42, 3.3, -0.1], (o, T) => { const u = (T * 0.35 + i / 3) % 1; o.position.set(0.42 + u * 0.7, 3.3 + u * 1.3, -0.1); o.scale.setScalar(0.4 + u * 1.1 * (1 - weich(0.8, 1, u))); });
    if (s >= 10) { b.dreht(c => { c.matt([0, 1].map(k => [t(Kiste(0.5, 0.3, 0.26, 0.06), k ? 0xffc928 : 0xe8344e, [2.0 * Math.cos(k * 0.29), 0.32, 2.0 * Math.sin(k * 0.29)], [0, PI / 2 - k * 0.29, 0]), t(kasten(0.34, 0.12, 0.3), 0xbfefff, [2.0 * Math.cos(k * 0.29), 0.38, 2.0 * Math.sin(k * 0.29)], [0, PI / 2 - k * 0.29, 0])])); }, [0, 0, 0], (o, T) => { o.rotation.y = 1.9 + (T - AN) * -0.5; }); b.licht(t(Kugel(0.13, 0), 0xff4040, [0, 3.6, 0]), t(Kugel(0.1, 0), 0xfff3a0, [-0.75, 2.95, 0.1]), t(Kugel(0.1, 0), 0xfff3a0, [0.75, 3.1, 0.15])); }
  }, [0, 2.78, 0.05], (o, T) => { const h = Math.max(0, Math.sin(T * 1.1)) ** 8; o.position.y = 2.78 + h * 0.36; o.rotation.set(0.08, 0, -0.07 - h * 0.12); o.scale.setScalar(0.82); });
}

export const DINGE = { Blumenmeer, 'Donut-Station': Donut, 'Hut und Schnurrbart': HutUndBart };
