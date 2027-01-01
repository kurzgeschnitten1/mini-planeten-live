// Zeitalter 18 (Sonnensystem): Doppelsonne und Supernova. Regeln und Maße wie in welten/welten01.js, funde/funde01.js und funde/denkmal01.js
import { THREE, V, t, Dreiecke, Kugel, Rohr, Kegel, Kiste, bewege, PI } from '../bausteine.js';
import { kasten } from '../grundlagen.js';
import { richtung } from '../bausatz.js';
import { klemm, weich } from '../huhn.js';
import { KUEKEN, NACHT, kopf, mal, scheibe, stab } from '../figuren.js';
import { offen, rohrform } from '../bauten/hilfe.js';
import { GOLD, ROT, blatt, brocken, feld, laecheln, los, umlauf } from '../zutaten.js';
import { grund, welle } from '../welten/welten01.js';
import { FUNKEL, aufrecht, drehe, fluegel, funkelt, kueken, kuller, passt, ring, stand, stelle, steht, stern, sternform, strom, zu } from '../welten/helfer.js';

const HOLZ = 0x9a5f38, TUERKIS = 0x22c3b6;
// Sonne mit Gesicht, schaut nach +z. Der Strahlenkranz dreht sich von allein
const sonne = (c, r, [hell, mitte, dunkel, strahl], { n = 12, v = 0.5, lacht = false, gesicht = null } = {}) => {
  c.licht(t(Kugel(r, 2), m => m.y > r * 0.42 ? hell : m.y > -r * 0.3 ? mitte : dunkel)); c.matt(lacht ? zu(r * 0.33, r * 0.12, r * 0.93, r * 0.14, NACHT, false) : kuller(r * 0.32, r * 0.14, r * 0.93, r * 0.2, gesicht ?? {}), laecheln(r * 0.24, -r * 0.14, r * 0.98), [-1, 1].map(q => t(scheibe(r * 0.13, 9), 0xff7a5a, [q * r * 0.62, -r * 0.16, r * 0.78], [0, q * 0.68, 0])));
  c.dreht(d => d.licht(mal(n, i => { const a = i / n * 6.2832, l = i % 2 ? 0.3 : 0.46; return t(Kegel(r * 0.17, r * l, 4), i % 2 ? strahl : mitte, [Math.cos(a) * r * (1.1 + l / 2), Math.sin(a) * r * (1.1 + l / 2), -r * 0.12], [0, 0, a - PI / 2]); })), [0, 0, 0], (o, T) => { o.rotation.z = T * v; });
};
const GELBE = [0xfff08a, 0xffd83a, 0xffb52a, 0xffe98a], ROSANE = [0xffc6a0, 0xff8f7a, 0xff6a86, 0xffd0b0];
// Kamel, schaut nach +x: zwei Höcker, zwei Hüte
const kamel = (c, i = 0) => {
  const F = 0xc98a48, D = 0xa86c34; c.matt(t(Kugel(0.44, 1), F, [0, 0.86, 0], [0, 0, 0], [1.35, 0.8, 0.8]), [-1, 1].map(q => t(Kugel(0.27, 1), F, [q * 0.27, 1.2, 0], [0, 0, 0], [0.85, 1.05, 0.8])), [-1, 1].flatMap(q => [t(Rohr(0.32, 0.32, 0.04, 10), q > 0 ? 0xff7ab8 : 0x5fe0e8, [q * 0.27, 1.46, 0], [0, 0, -q * 0.12]), t(Rohr(0.15, 0.19, 0.17, 9), q > 0 ? 0xff9acb : 0x9ff0f4, [q * 0.28, 1.55, 0], [0, 0, -q * 0.12])]));
  c.dreht(d => { d.matt(t(rohrform([[0, 0, 0], [0.26, -0.02, 0], [0.38, 0.24, 0], [0.42, 0.52, 0]], 0.125, 7, 6), F), t(Kugel(0.17, 1), F, [0.45, 0.6, 0]), t(Kugel(0.14, 1), 0xe0ae74, [0.65, 0.54, 0], [0, 0, 0], [1.25, 0.8, 0.9]), [-1, 1].flatMap(q => [t(Kegel(0.05, 0.14, 4), D, [0.38, 0.76, q * 0.11], [q * 0.5, 0, 0.2]), t(scheibe(0.062, 8), 0xffffff, [0.53, 0.68, q * 0.132], [0, q > 0 ? 0.35 : PI - 0.35, 0]), t(scheibe(0.034, 7), NACHT, [0.545, 0.665, q * 0.142], [0, q > 0 ? 0.35 : PI - 0.35, 0]), t(kasten(0.13, 0.035, 0.02), D, [0.53, 0.715, q * 0.143], [0, q > 0 ? 0.35 : PI - 0.35, 0])]), mal(3, k => t(Kugel(0.075, 0), D, [0.36 - k * 0.03, 0.72 - k * 0.09, 0]))); d.dreht(e => e.matt(t(Kugel(0.095, 0), 0xcf9a62, [0, 0, 0], [0, 0, 0], [1.3, 0.55, 0.9])), [0.66, 0.44, 0], (o, T) => { o.position.set(0.66 + Math.sin(T * 4 + i) * 0.025, 0.44 + Math.cos(T * 4 + i) * 0.02, Math.sin(T * 4 + i) * 0.03); }); }, [0.42, 0.92, 0], (o, T) => { o.rotation.z = Math.sin(T * 2.6 + i) * 0.07; });
  for (const [x, z, k] of [[0.34, 0.2, 0], [0.34, -0.2, 1], [-0.36, 0.2, 1], [-0.36, -0.2, 0]]) c.dreht(d => d.matt(stab([0, 0, 0], [0, -0.62, 0], 0.07, F, 6), t(Kugel(0.1, 0), D, [0.03, -0.63, 0], [0, 0, 0], [1.2, 0.6, 1])), [x, 0.68, z], (o, T) => { o.rotation.z = Math.sin(T * 2.6 + i + k * PI) * 0.33; });
  c.dreht(d => d.matt(stab([0, 0, 0], [-0.16, -0.34, 0], 0.03, F, 4), t(Kugel(0.07, 0), D, [-0.17, -0.38, 0])), [-0.56, 0.92, 0], (o, T) => { o.rotation.z = Math.sin(T * 3.1 + i) * 0.25; });
};
// ---------- Supernova ----------
// Stücke aus der Schale einer Kugel: nimmt alle Dreiecke, für die gehört(Richtung) wahr ist, gibt ihnen Dicke und glühende Bruchkanten
const schale = (detail, gehoert, aussen, innen, farbe, glut) => {
  const p = new THREE.IcosahedronGeometry(1, detail).attributes.position, alle = new Map(), l = [], rand = []; for (let i = 0; i < p.count; i += 3) { const P = [0, 1, 2].map(k => V(p.getX(i + k), p.getY(i + k), p.getZ(i + k)).normalize()), m = P[0].clone().add(P[1]).add(P[2]).normalize(), k = gehoert(m, i / 3); if (k === null) continue; if (!alle.has(k)) alle.set(k, []); alle.get(k).push(P); }
  const name = v => v.toArray().map(x => x.toFixed(3)).join(), mal1 = (v, r) => v.clone().multiplyScalar(r).toArray();
  return [...alle].map(([k, D]) => { const kanten = new Map(), L = [], G = []; for (const P of D) { L.push(P.map(v => mal1(v, aussen))); G.push([P[0], P[2], P[1]].map(v => mal1(v, innen))); for (let i = 0; i < 3; i++) { const a = P[i], b = P[(i + 1) % 3], um = name(b) + '|' + name(a); if (kanten.has(um)) kanten.delete(um); else kanten.set(name(a) + '|' + name(b), [a, b]); } }
    for (const [a, b] of kanten.values()) G.push([mal1(a, aussen), mal1(a, innen), mal1(b, aussen)], [mal1(b, aussen), mal1(a, innen), mal1(b, innen)]); return { k, matt: t(Dreiecke(L), farbe, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0.06), licht: t(Dreiecke(G), glut) }; });
};
// Ha-ha-ha: dreimal hüpfen, dann Luft holen. 0 bis 1
const lacht = T => { const u = umlauf(T, 0.42, 0.1); return u < 0.62 ? Math.abs(Math.sin(u / 0.62 * PI * 4)) * (1 - u * 0.7) : 0; };
const RUSS = 0x5b566e;
const brille = (f, g) => [[-1, 1].flatMap(q => [ring(0.17, 0.045, f, [q * 0.2, 0, 0], [0, q * 0.25, 0], 12, 4), t(scheibe(0.155, 11), g, [q * 0.2, 0, 0.0], [0, q * 0.25, 0])]), t(kasten(0.1, 0.05, 0.05), f, [0, 0.02, 0.03])];

export const WELTEN = {
  // Zwei Sonnen spielen Ball, alles hat zwei Schatten, sogar der Sonnenschirm hat zwei Schirme
  'Doppelsonne': w => {
    const b = w.fest, SEE = richtung([-34, -27]);
    b.matt(grund((v, h) => { const s = v.angleTo(SEE); return s < 0.3 ? 0x1fc0c8 : s < 0.36 ? 0xfff3cf : h > 0.012 ? 0xffe89a : h > -0.01 ? 0xffd978 : 0xffc95e; }, v => { const s = v.angleTo(SEE); return s < 0.34 ? -0.02 : 0.016 * welle(v, 3.3, 2.4, 4.2); }, 8, 0.03));
    b.glanz(stelle([t(new THREE.SphereGeometry(3.0, 22, 3, 0, 6.2832, 0, 0.3), m => m.length() > 0 && Math.hypot(m.x, m.z) < 0.5 ? 0x5fe6e6 : 0x36d2d8, [0, -2.99, 0])], -34, -27, 1, 0, 1));
    // Die beiden Sonnen und ihr Ball
    const nicken = (T, ab) => { const u = umlauf(T, 0.24, ab); return Math.sin(klemm(u / 0.12) * PI) * 0.2; };
    w.frei(c => sonne(c, 1.08, GELBE, { gesicht: { seit: 0.3, hoch: 0.12 } }), (o, T) => { o.position.set(-2.95 + nicken(T, 0) * 0.5, 2.85 + Math.sin(T * 0.9) * 0.08 + nicken(T, 0), -1.3); o.rotation.set(-0.22, 0.22, Math.sin(T * 0.9) * 0.06); });
    w.frei(c => sonne(c, 0.86, ROSANE, { n: 10, v: -0.65, gesicht: { seit: -0.3, hoch: 0.2 } }), (o, T) => { o.position.set(4.0 - nicken(T, 0.5) * 0.4, 1.05 + Math.sin(T * 0.9 + 2) * 0.08 + nicken(T, 0.5), -0.9); o.rotation.set(-0.2, -0.22, Math.sin(T * 0.9 + 2) * 0.06); });
    w.frei(c => c.matt(t(Kugel(0.34, 2), m => [ROT, 0xffffff, 0x3f8cff, 0xffffff, 0x35c27a, 0xffffff][Math.floor((Math.atan2(m.z, m.x) + PI) / 6.2833 * 6) % 6])), (o, T) => { const u = umlauf(T, 0.24, 0), k = u < 0.5 ? u * 2 : 2 - u * 2; o.position.set(-1.75 + k * 4.7, 3.1 - k * 1.35 + Math.sin(k * PI) * 1.05, -1.35); o.rotation.set(0.4, T * 1.5, -k * 9); });
    // Steine mit zwei Schatten. Der eine fällt nach rechts, der andere nach links
    const schatten = (l, br, g, weit = 1) => [[17, -13, 0xd48fc0], [-19, -9, 0x8aa6ee]].forEach(([x, y, f], i) => { const F = strom([[l, br, 3.02, 0.2 * g], [l + x * 0.55 * weit, br + y * 0.55 * weit, 3.02, 0.24 * g], [l + x * weit, br + y * weit, 3.02, 0.13 * g]], 8); b.matt(F.band(1, 0.035 + i * 0.012, () => f, { m: 2 })); });
    // Steintürme, wie man sie am Strand baut. Der dicke Stein in der Mitte guckt erst seinem einen Schatten nach, dann dem anderen
    const turm = (l, br, g, i, F) => { schatten(l, br, g, 1.05); steht(w, c => {
      const flach = (r, y, f, k, x = 0) => t(Kugel(r, 1), f, [x, y, 0], [0, k, 0.06 * (k % 3 - 1)], [1.12, 0.6, 1]); c.matt(flach(0.5, 0.2, F[0], i));
      c.dreht(d => { d.matt(flach(0.42, 0, F[1], i + 1), kuller(0.15, 0.05, 0.4, 0.115, { zweit: 1.15 }), t(kasten(0.15, 0.035, 0.03), NACHT, [0, -0.12, 0.395]), flach(0.3, 0.37, F[2], i + 2, 0.05), flach(0.19, 0.63, F[3], i + 4, -0.03), flach(0.11, 0.8, F[4], i, 0.02)); }, [0, 0.68, 0], (o, T) => { const u = umlauf(T, 0.2, i * 0.37); o.rotation.set(0.1, (weich(0.1, 0.2, u) - weich(0.45, 0.55, u)) * 0.75 - (weich(0.55, 0.65, u) - weich(0.92, 1, u)) * 0.75, Math.sin(T * 2 + i) * 0.035); });
    }, l, br, g, 0.02, 0.42, 0, 0.25); };
    turm(-12, 6, 1.12, 1, [0x7f8fc8, 0xf4f6ff, 0xff7a6a, 0x4fc8c0, 0xffffff]); turm(-46, 0, 0.72, 2, [0xff8f7a, 0xc9b8ff, 0x7f8fc8, 0xffffff, 0xff7a6a]); turm(56, -25, 0.66, 3, [0x4fb8c0, 0xffd0b8, 0xffffff, 0x7f8fc8, 0xff8f7a]);
    // Zwei Schirme an einem Stiel, darunter liegt jemand im Schatten. Oder in beiden
    schatten(33, -4, 1.5, 0.85); steht(w, c => {
      c.matt(t(Kiste(1.5, 0.05, 0.62, 0.02), 0xff6fae, [0.02, 0.05, 0.42]), mal(4, i => t(kasten(0.14, 0.055, 0.63), 0xffffff, [-0.52 + i * 0.36, 0.052, 0.42])), stab([0, 0, 0], [0, 1.15, 0], 0.055, 0xffffff, 7)); for (const q of [-1, 1]) c.matt(stab([0, 1.1, 0], [q * 0.44, 1.5, 0], 0.045, 0xffffff, 6)); const schirm = (f, g) => [t(new THREE.ConeGeometry(0.82, 0.4, 10, 1, true), m => Math.floor((Math.atan2(m.z, m.x) + PI) / 6.2833 * 10) % 2 ? f : g), t(new THREE.ConeGeometry(0.8, 0.37, 10, 1, true).scale(-1, 1, 1), 0xd8a0c0, [0, -0.01, 0]), t(Kugel(0.07, 0), GOLD, [0, 0.23, 0])];
      [[-1, 0xffc21f, 0xffffff], [1, 0x22c3b6, 0xffffff]].forEach(([q, f, g]) => c.dreht(d => d.matt(schirm(f, g)), [q * 0.52, 1.6, 0], (o, T) => { o.rotation.set(0.05, Math.sin(T * 0.6) * 0.2, -q * 0.52 + Math.sin(T * 1.4 + q) * 0.03); }));
      c.dreht(d => { d.matt(bewege(kueken(), [0, 0, 0], [0, 0, 0], 0.86), bewege(brille(0x3f8cff, NACHT).flat(9), [0, 0.63, 0.33], [-0.1, 0, 0], 0.78)); }, [0.1, 0.22, 0.42], (o, T) => { o.rotation.set(-0.35, 0, 1.15 + Math.sin(T * 1.6) * 0.05); });
      c.matt(t(Rohr(0.12, 0.08, 0.24, 8), 0xff9a3a, [-0.62, 0.18, 0.66]), stab([-0.62, 0.25, 0.66], [-0.5, 0.52, 0.66], 0.018, 0xffffff, 4), t(scheibe(0.1, 8), 0xffe06a, [-0.74, 0.32, 0.67]));
    }, 33, -4, 0.95, 0.02, 0.42, -0.1, 0.5);
    // Am linken Rand wird der Mais schon am Stiel zu Popcorn
    steht(w, c => {
      c.matt(stab([0, -0.1, 0], [0, 1.35, 0], 0.07, 0x4fae4a, 7), [[0.2, 0.5], [2.6, 0.45], [4.2, 0.72], [5.4, 0.62], [1.2, 0.85]].map(([a, y]) => bewege(blatt(0.85, 0.13, 0.38, 0x5fc85a, 0x3f9a48), [0, y, 0], [0, a, 0]))); for (const q of [-1, 1]) c.dreht(d => d.matt(drehe([[0, -0.3], [0.13, -0.2], [0.17, 0.05], [0.13, 0.28], [0, 0.38]], 9, m => (Math.floor((Math.atan2(m.z, m.x) + PI) * 1.43) + Math.floor((m.y + 1) * 9)) % 2 ? 0xffd23a : 0xffb81f), [-1, 1].map(k => t(Kegel(0.13, 0.42, 4), 0x7fd86a, [k * 0.11, -0.2, 0.02], [0, 0, k * -0.35], [1, 1, 0.5]))), [q * 0.27, 0.98 + q * 0.12, 0.08], (o, T) => { o.rotation.z = -q * 0.42 + Math.sin(T * 13) * 0.05 * (umlauf(T, 0.5, q * 0.2) < 0.5 ? 1 : 0.2); });
      for (let i = 0; i < 9; i++) c.dreht(d => d.matt(t(Kugel(0.1, 0), 0xffffff), t(Kugel(0.075, 0), 0xfff3cf, [0.08, 0.05, 0.02]), t(Kugel(0.07, 0), 0xffffff, [-0.06, 0.07, 0.03])), [0, 0, 0], (o, T) => { const u = umlauf(T, 0.55, i / 9 + los(i) * 0.05), a = los(i + 2) * 6.2832; o.position.set(Math.cos(a) * u * 0.95 + (i % 2 ? 0.27 : -0.27), 1.25 + u * 2.2 - u * u * 3.1, Math.sin(a) * u * 0.6 + 0.1); o.rotation.set(T * 4 + i, 0, T * 3); o.scale.setScalar(Math.max(0.001, 1.2 * Math.min(1, u * 9, (1 - u) * 8))); });
    }, -64, 7, 0.95, 0, 0.42, 0.2, 0.7);
    // Das Kamel trägt auf jedem Höcker einen Hut. Auch seine zwei Schatten laufen mit
    const weg = T => { const a = (T - 40) * 0.3 + 0.5; return [5 + Math.sin(a) * 17, -33 - Math.cos(a) * 2, Math.cos(a)]; };
    w.frei(kamel, (o, T) => { const [l, br, d] = weg(T); stand(l, br, 0.86, 0.06 + Math.abs(Math.sin(T * 2.6)) * 0.03, 0.3, (1 - weich(-0.3, 0.3, d)) * PI + 0.25 * d, 0.45).decompose(o.position, o.quaternion, o.scale); });
    for (const [x, f, i] of [[8, 0xd48fc0, 0], [-8, 0x8aa6ee, 1]]) w.frei(c => c.matt(t(scheibe(0.42, 12), f, [0, 0, 0], [-PI / 2, 0, 0], [1.35, 0.6, 1])), (o, T) => { const [l, br] = weg(T); stand(l + x, br - 4, 1, 0.055 + i * 0.012, 1).decompose(o.position, o.quaternion, o.scale); });
    // Schwimmreifen im See
    w.frei(c => { c.matt(ring(0.3, 0.13, 0xff7ab8, [0, 0.1, 0], [PI / 2, 0, 0], 12, 6), bewege([kueken(0xffffff), fluegel(0xe4e9ff)].flat(9), [0, -0.08, 0], [0, 0, 0], 0.62)); }, (o, T) => { o.position.copy(richtung([-34 + Math.sin(T * 0.5) * 6, -25 + Math.cos(T * 0.7) * 4])).multiplyScalar(3.0); aufrecht(o, 0.42, Math.sin(T * 0.4) * 0.6); o.position.y += Math.sin(T * 1.8) * 0.02; });
    w.luft = [0xffe2a8, 1];
  },
  // Der Stern platzt vor Lachen. Seine Schale fliegt bei jedem Lacher ein Stück weiter weg und kommt zurück
  'Supernova': w => {
    const b = w.fest, VORN = V(0, 0.16, 1).normalize(), OBEN = V(0.2, 0.92, 0.34).normalize(), N = 25, KEIME = Array.from({ length: N }, (_, i) => { const y = 1 - (i + 0.5) / N * 2, a = i * 2.39996, q = Math.sqrt(1 - y * y); return V(Math.cos(a) * q, y, Math.sin(a) * q); });
    const platten = schale(7, (m, i) => { if (m.angleTo(OBEN) < 0.62 + 0.07 * Math.sin(m.x * 9 + m.z * 7)) return 'oben'; if (m.angleTo(VORN) < 0.8) return null; let k = 0, d = 9; KEIME.forEach((s, j) => { const x = s.angleTo(m); if (x < d) { d = x; k = j; } }); return KEIME[k].angleTo(VORN) < 0.62 || KEIME[k].angleTo(OBEN) < 0.55 ? null : k; }, 3, 2.62, m => { const x = los(Math.round(m.x * 5) + Math.round(m.y * 7) * 3 + Math.round(m.z * 6) * 5); return x > 0.66 ? 0x7a56d8 : x > 0.3 ? 0x6442c0 : 0x5236a6; }, m => m.length() > 2.9 ? 0xffb43a : m.length() > 2.7 ? 0xff8f3a : 0xffd86a);
    for (const { k, matt, licht } of platten) if (k === 'oben') { b.matt(matt); b.licht(licht); } else w.frei(c => { c.matt(matt); c.licht(licht); }, (o, T) => { const s = KEIME[k], d = 0.1 + 0.52 * lacht(T - 0.02 * (k % 5)) + 0.18 * (0.5 + 0.5 * Math.sin(T * 1.3 + k * 1.7)); o.position.copy(s).multiplyScalar(d); o.rotation.set(Math.sin(T * 1.3 + k) * 0.03, Math.sin(T * 1.1 + k * 2) * 0.03, 0); });
    // Der Kern mit dem Gesicht
    w.frei(c => { c.licht(t(Kugel(2.5, 4), m => { const a = m.clone().normalize().angleTo(VORN); return a < 0.5 ? 0xfff6b8 : a < 0.82 ? 0xffe468 : a < 1.15 ? 0xffc63a : 0xff9a3a; })); c.dreht(d => {
      d.matt([-1, 1].map(q => t(new THREE.TorusGeometry(0.36, 0.085, 5, 12, PI), 0x4a1f5c, [q * 0.8, 0.26, 2.4], [-0.1, q * 0.34, 0])), t(new THREE.CircleGeometry(0.78, 18, PI, PI), 0x7a1840, [0, -0.02, 2.51], [0.06, 0, 0], [1, 1.12, 1]), t(new THREE.CircleGeometry(0.46, 14), 0xff6f8a, [0, -0.62, 2.475], [0.2, 0, 0], [1, 0.48, 1]), t(kasten(1.36, 0.17, 0.03), 0xffffff, [0, -0.1, 2.525], [0.06, 0, 0]), [-1, 1].map(q => t(scheibe(0.24, 11), 0xff9a5a, [q * 1.27, -0.16, 2.15], [0, q * 0.55, 0]))); }, [0, 0, 0], (o, T) => { const k = lacht(T); o.rotation.set(-0.12 - k * 0.05, 0, Math.sin(T * 1.1) * 0.05); o.scale.setScalar(1 + k * 0.012); });
      for (const q of [-1, 1]) for (const i of [0, 1]) c.dreht(d => d.licht(t(Kugel(0.13, 0), 0x8fe4ff, [0, 0, 0], [0, 0, 0], [0.85, 1.25, 0.8])), [0, 0, 0], (o, T) => { const u = umlauf(T, 0.62, i * 0.5 + (q > 0 ? 0.2 : 0)); o.position.set(q * (1.2 + u * 1.7), 0.5 + u * 1.5 - u * u * 2.5, 2.25 + u * 0.3); o.rotation.z = -q * (0.9 + u); o.scale.setScalar(Math.max(0.001, 1.1 * Math.min(1, u * 7, (1 - u) * 4))); }); }, (o, T) => { const k = lacht(T); o.scale.setScalar(1 + k * 0.022); });
    // Bunte Wolken rasen nach außen, dazwischen Strahlen und Funken
    const F = [0xff6fc8, 0xa27bff, 0x4fe0e6, 0xffc84a, 0xff8f6a, 0x7fb4ff];
    for (let i = 0; i < 24; i++) { const a = i * 2.39996 + 0.3, z = -0.9 + los(i) * 1.1, d = V(Math.cos(a), Math.sin(a), z).normalize(); if (d.y > 0.55 && d.z > -0.2) d.z = -0.7; w.frei(c => c.matt(t(Kugel(0.5, 1), F[i % 6], [0, 0, 0], [i, i * 2, 0], [1, 0.82, 0.9]), t(Kugel(0.33, 0), F[i % 6], [0.36, 0.16, 0.05]), t(Kugel(0.27, 0), F[(i + 1) % 6], [-0.34, -0.08, 0.1])), (o, T) => { const u = umlauf(T, 0.2, i * 0.618); o.position.copy(d).multiplyScalar(2.7 + u * 1.85); o.rotation.z = a + T * 0.2; o.scale.setScalar(Math.max(0.001, (0.62 + u * 0.72) * Math.min(1, u * 6, (1 - u) * 3.2))); }); }
    for (const k of [0, 1, 2]) w.frei(c => c.licht(mal(16, i => { const a = i / 16 * 6.2832 + k * 0.13, z = -0.55 + los(i + k * 16) * 0.5, d = V(Math.cos(a), Math.sin(a), z).normalize(), q = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d), 'ZYX'); return [t(Kegel(0.05, 0.62, 4), F[(i + k) % 6], d.clone().multiplyScalar(3.35).toArray(), [q.x, q.y, q.z]), i % 2 ? [] : t(FUNKEL, 0xffffff, d.clone().multiplyScalar(3.85).toArray(), [0, 0, i], [0.2, 0.2, 1])]; }).flat(9)), (o, T) => { const u = umlauf(T, 0.5, k / 3); o.scale.setScalar(0.72 + u * 0.5); o.visible = u > 0.05 && u < 0.9; });
    // Rechts sitzt das Publikum. Bei jedem Lacher fliegen ihm die Federn nach hinten
    w.frei(c => {
      c.matt(brocken(0.6, 0x6442c0, 5).applyMatrix4(new THREE.Matrix4().makeScale(1.75, 0.62, 0.95).setPosition(0, -0.34, 0))); [[-0.68, KUEKEN], [0, 0xffffff], [0.66, 0xffa9cf]].forEach(([x, f], i) => c.dreht(d => { d.matt(bewege([kueken(f)].flat(9), [0, 0, 0], [0, 0, 0], 0.72), bewege(brille(i === 1 ? ROT : 0x35c27a, NACHT).flat(9), [0, 0.53, 0.27], [-0.1, 0, 0], 0.72)); d.dreht(e => e.matt(mal(4, k => t(Kegel(0.055, 0.34, 4), f, [(k - 1.5) * 0.08, 0.13, 0], [0, 0, (1.5 - k) * 0.25]))), [0, 0.76, 0], (o, T) => { o.rotation.set(0, 0, -0.25 - lacht(T - 0.12) * 0.95); }); }, [x, 0, 0], (o, T) => { const k = lacht(T - 0.12); o.rotation.set(0, -0.55, -k * 0.2); o.position.set(x + k * 0.05, Math.abs(Math.sin(T * 5 + i)) * 0.03, 0); }));
    }, (o, T) => { o.position.set(3.75, -1.5 + Math.sin(T * 1.2) * 0.08, 1.5); o.rotation.set(0.12, -0.1, Math.sin(T * 1.2) * 0.04); });
    // Links röstet jemand etwas Weiches über der Glut
    w.frei(c => {
      c.matt(brocken(0.5, 0x7a56d8, 9).applyMatrix4(new THREE.Matrix4().makeScale(1.25, 0.66, 1).setPosition(0, -0.3, 0)), bewege([kueken(0xffb37a), fluegel(0xff9a5a)].flat(9), [0, 0, 0], [0, 0.6, 0], 0.86)); c.dreht(d => { d.matt(stab([0, 0, 0], [1.25, 0.32, 0.1], 0.03, HOLZ, 4)); d.matt([0, 1].map(k => t(Rohr(0.11, 0.11, 0.17, 9), m => m.y < 0.02 ? 0xf0b070 : 0xffffff, [1.12 + k * 0.2, 0.3 + k * 0.045, 0.1], [0, 0, PI / 2 + 0.25]))); }, [0.24, 0.42, 0.2], (o, T) => { o.rotation.set(0, 0, 0.1 + Math.sin(T * 1.5) * 0.08); });
    }, (o, T) => { o.position.set(-3.75, -1.75 + Math.sin(T * 1.1 + 2) * 0.08, 1.5); o.rotation.z = Math.sin(T * 1.1 + 2) * 0.05; });
    w.luft = [0xffc0ea, 1];
  },
};

// Fragezeichen, 1 hoch
const frage = (g, f) => bewege([t(rohrform([[-0.24, 0.24, 0], [-0.16, 0.44, 0], [0.06, 0.5, 0], [0.24, 0.34, 0], [0.16, 0.12, 0], [0, -0.02, 0], [0, -0.2, 0]], 0.085, 14, 6), f), t(Kugel(0.11, 1), f, [0, -0.42, 0])], [0, 0, 0], [0, 0, 0], g);
const rauch = (b, n, ort, f, hoch = 1, v = 0.4, r = 0.13) => { for (let i = 0; i < n; i++) b.dreht(c => c.matt(t(Kugel(r, i % 2 ? 1 : 0), i % 2 ? f : 0x8f88a8)), ort, (o, T) => { const u = umlauf(T, v, i / n); o.position.set(ort[0] + Math.sin(u * 6 + i) * 0.11 * (0.4 + u), ort[1] + u * hoch, ort[2]); o.scale.setScalar(Math.max(0.001, (0.45 + u) * Math.min(1, u * 6, (1 - u) * 4))); }); };

export const FUNDE = {
  // Einer trägt ihn, der andere läuft einfach mit
  'Sonnenhut für zwei': passt(0.9, -0.06, b => {
    b.matt(t(Rohr(0.6, 0.66, 0.1, 14), 0x7f6fd0, [0, -0.82, 0])); [[-0.34, KUEKEN, 0], [0.34, 0xffffff, 1]].forEach(([x, f, i]) => b.dreht(c => c.matt(bewege([...kopf(f)], [0, 0, 0], [0, 0, 0], 0.62), t(Kugel(0.24, 0), f, [0, -0.38, 0], [0, 0.6, 0]), t(Kegel(0.09, 0.34, 3), i ? 0xe4e9ff : 0xffc21f, [i ? 0.27 : -0.27, -0.3, 0.02], [0, 0, i ? 0.5 : -0.5])), [x, -0.22, 0], (o, T) => { o.rotation.set(0, (i ? -1 : 1) * (0.1 + Math.sin(T * 1.4) * 0.3), 0); o.position.y = -0.22 + Math.abs(Math.sin(T * 2.8)) * 0.02; }));
    b.dreht(c => { const S = 0xffd98a, k = q => [t(Rohr(0.2, 0.29, 0.32, 13), S, [q * 0.34, 0.2, 0]), t(offen(0.3, 0.3, 0.1, 13), q < 0 ? 0xff5f8a : 0x2fb8d8, [q * 0.34, 0.09, 0])]; c.matt(t(Rohr(1, 1, 0.05, 20), m => Math.floor(Math.hypot(m.x, m.z) * 6) % 2 ? S : 0xf2bf68, [0, 0.02, 0], [0, 0, 0], [0.98, 1, 0.62]), k(-1), k(1), t(Kugel(0.075, 0), 0xffffff, [-0.12, 0.09, 0.26]), mal(6, i => t(Kugel(0.055, 0), 0xff7ab8, [-0.12 + Math.cos(i * 1.047) * 0.1, 0.09 + Math.sin(i * 1.047) * 0.1, 0.25]))); }, [0, 0.12, 0], (o, T) => { o.rotation.set(0.2, 0, Math.sin(T * 1.4) * 0.05); o.position.y = 0.12 + Math.abs(Math.sin(T * 2.8)) * 0.02; });
  }),
  // Zwei Schatten, zwei Meinungen
  'Verwirrte Sonnenuhr': passt(0.93, -0.06, b => {
    b.matt(t(Rohr(0.42, 0.5, 0.12, 12), 0x9299c4, [0, -0.9, -0.16]), t(Rohr(0.1, 0.16, 0.5, 9), 0xb9bfe0, [0, -0.62, -0.18]));
    b.dreht(c => {
      c.matt(t(Rohr(0.72, 0.76, 0.14, 20), 0xd6dbf4, [0, 0, 0]), t(new THREE.RingGeometry(0.58, 0.68, 24, 1), 0xffc21f, [0, 0.074, 0], [-PI / 2, 0, 0]), mal(12, i => { const a = i * PI / 6; return t(kasten(i % 3 ? 0.035 : 0.06, 0.02, i % 3 ? 0.09 : 0.14), 0x3a3478, [Math.sin(a) * 0.5, 0.08, Math.cos(a) * 0.5], [0, a, 0]); }), bewege([kuller(0.17, 0.0, 0, 0.12, { zweit: 1.3 }), t(new THREE.TorusGeometry(0.07, 0.022, 4, 9), NACHT, [0.02, -0.19, 0.005], [0, 0, 0], [1, 0.75, 1])].flat(9), [0, 0.085, 0.2], [-PI / 2, 0, 0]));
      c.glanz(t(Dreiecke([[[-0.025, 0, 0.02], [-0.025, 0, -0.5], [-0.025, 0.52, -0.42]], [[0.025, 0, 0.02], [0.025, 0.52, -0.42], [0.025, 0, -0.5]], [[-0.025, 0, 0.02], [-0.025, 0.52, -0.42], [0.025, 0.52, -0.42]], [[-0.025, 0, 0.02], [0.025, 0.52, -0.42], [0.025, 0, 0.02]]]), GOLD, [0, 0.07, -0.02]));
      for (const [q, f] of [[-1, 0x6f86d8], [1, 0xc46fae]]) c.dreht(d => d.matt(t(feld([[-0.05, 0], [0.05, 0], [0.02, 0.6], [-0.02, 0.6]]), f, [0, 0, 0], [-PI / 2, 0, 0])), [0, 0.078 + q * 0.002, -0.1], (o, T) => { const u = umlauf(T, 0.3, q * 0.25); o.rotation.y = q * (0.9 + Math.sin(T * 1.3 + q) * 0.55 + (u < 0.1 ? Math.sin(u * 90) * 0.12 : 0)); });
    }, [0, -0.4, 0], (o, T) => { o.rotation.set(0.72, 0, Math.sin(T * 2.2) * 0.05); });
    for (const [x, q] of [[-0.62, -1], [0.62, 1]]) b.dreht(c => c.licht(bewege(sonnchen(q), [0, 0, 0], [0, 0, 0], 0.16)), [x, 0.52, 0], (o, T) => { o.rotation.z = T * 0.6 * q; o.position.y = 0.52 + Math.sin(T * 1.8 + q) * 0.05; }); b.dreht(c => c.licht(frage(0.42, 0xffffff)), [0, 0.62, 0], (o, T) => { o.rotation.z = Math.sin(T * 2.4) * 0.2; o.position.y = 0.6 + Math.abs(Math.sin(T * 2.4)) * 0.06; });
  }),
  // Lag nur kurz in der Sonne. In beiden
  'Geschmolzene Sonnenbrille': passt(0.92, 0, b => {
    const P = 0xff4f8a, glas = (q, tief) => { const n = 14, l = []; const p = i => { const a = i / n * 6.2832, x = Math.cos(a) * 0.3, y = Math.sin(a) * 0.24; return [q * 0.38 + x, y < 0 ? y * (1.35 + tief * Math.max(0, Math.cos(a * 1 + 1.2 + q * 0.4))) : y * 0.95, 0]; }; for (let i = 0; i < n; i++) l.push([[q * 0.38, -0.05, 0], p(i), p(i + 1)]); return { l, rand: mal(n + 1, i => [p(i % n)]) }; };
    b.matt(t(Rohr(0.86, 0.92, 0.1, 18), 0xffd070, [0, -0.86, 0]));
    b.dreht(c => { for (const q of [-1, 1]) { const G = glas(q, q > 0 ? 1.1 : 0.6); c.glanz(t(Dreiecke(G.l), m => m.y > 0.05 ? 0x3a4fc0 : m.y > -0.12 ? 0x7a4fd0 : 0xff8a4a, [0, 0, 0.015]), t(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(G.rand.slice(0, -1).map(x => V(...x)), true), 22, 0.062, 5, true), P), t(rohrform([[q * 0.66, 0.1, 0], [q * 0.76, 0.02, -0.1], [q * 0.8, -0.24, -0.12], [q * 0.78, -0.52, -0.06], [q * 0.82, -0.64, 0.02]], 0.055, 10, 5), P)); c.licht(t(feld([[q * 0.38 - 0.16, 0.05], [q * 0.38 - 0.08, 0.13], [q * 0.38 - 0.02, 0.02], [q * 0.38 - 0.1, -0.06]]), 0xffffff, [0, 0, 0.03])); } c.glanz(t(rohrform([[-0.12, 0.02, 0], [0, -0.05, 0.02], [0.12, 0.02, 0]], 0.055, 6, 5), P)); }, [0, 0.2, 0], (o, T) => { o.rotation.set(-0.1, Math.sin(T * 0.8) * 0.2, 0); o.scale.y = 1 + Math.sin(T * 1.6) * 0.05; });
    [[-0.42, 0], [0.5, 0.45], [0.02, 0.75], [-0.76, 0.3], [0.8, 0.6]].forEach(([x, ab], i) => b.dreht(c => c.glanz(t(Kugel(0.065, 1), i % 2 ? 0xff7aa8 : P, [0, 0, 0], [0, 0, 0], [0.85, 1.4, 0.85])), [x, 0, 0.02], (o, T) => { const u = umlauf(T, 0.42, ab), k = Math.max(0, u - 0.35) / 0.65, y0 = [-0.24, -0.38, 0.1, -0.5, -0.5][i]; o.position.y = y0 - k * k * (0.76 + y0); o.scale.setScalar(Math.max(0.001, Math.min(1, u * 3) * (u > 0.96 ? 0.4 : 1))); })); b.glanz([[-0.42, 0.2], [0.46, 0.24], [0.0, 0.13]].map(([x, r]) => t(Rohr(r, r * 1.1, 0.03, 10), P, [x, -0.8, 0.04])));
  }),
  // Schmeckt wie eine Brezel, pikst aber mehr
  'Knuspriger Kaktus': passt(0.92, -0.05, b => {
    b.glanz(t(Rohr(0.74, 0.5, 0.09, 18), 0xffffff, [0, -0.84, 0]), t(new THREE.RingGeometry(0.52, 0.6, 22, 1), 0x3f8cff, [0, -0.79, 0], [-PI / 2, 0, 0])); b.matt(t(kasten(0.62, 0.02, 0.62), 0xff9ac0, [0, -0.785, 0], [0, 0.5, 0]));
    b.dreht(c => {
      const F = m => m.y > 0.3 ? 0xc4742a : (Math.round(Math.atan2(m.z, m.x) * 2.55) % 2 ? 0xe0953f : 0xd4853a); c.matt(drehe([[0.24, -0.74], [0.3, -0.5], [0.31, 0.1], [0.27, 0.42], [0.15, 0.6], [0, 0.65]], 16, F)); for (const [q, y, h] of [[-1, -0.12, 0.3], [1, -0.3, 0.42]]) c.matt(t(rohrform([[q * 0.24, y, 0], [q * 0.46, y, 0], [q * 0.58, y + 0.12, 0], [q * 0.58, y + h, 0]], 0.125, 9, 8), (m => m.y > y + h - 0.12 ? 0xc4742a : 0xe0953f)), t(Kugel(0.127, 1), 0xc4742a, [q * 0.58, y + h, 0]));
      c.matt(t(Kugel(0.17, 1), 0xffe6b8, [0.27, 0.47, 0.06]), t(Kugel(0.13, 0), 0xffe6b8, [0.14, 0.62, 0.08]), mal(22, i => { const a = i * 2.4, y = -0.6 + i * 0.05; return y > 0.32 && Math.sin(a) > 0.2 ? [] : t(kasten(0.05, 0.05, 0.04), 0xffffff, [Math.sin(a) * 0.315, y, Math.cos(a) * 0.315], [0.3, a, i]); }), kuller(0.115, 0.0, 0.3, 0.085, { hoch: 0.2 }), laecheln(0.07, -0.16, 0.325), [-1, 1].map(q => t(scheibe(0.045, 7), 0xff8a5a, [q * 0.2, -0.13, 0.265], [0, q * 0.6, 0])));
    }, [0, 0, 0], (o, T) => { o.rotation.set(0, Math.sin(T * 0.9) * 0.3, Math.sin(T * 1.8) * 0.04); });
    for (let i = 0; i < 4; i++) b.dreht(c => c.matt(t(kasten(0.06, 0.05, 0.05), 0xd4853a)), [0, 0, 0], (o, T) => { const u = umlauf(T, 0.5, i / 4); o.position.set(0.3 + i * 0.07, 0.42 - u * 1.18, 0.24); o.rotation.set(T * 5, T * 3, 0); o.scale.setScalar(Math.max(0.001, Math.min(1, u * 8, (1 - u) * 5))); });
  }),
  // Morgens die eine, abends die andere. Oder immer beide
  'Liegestuhl mit zwei Seiten': passt(0.86, -0.02, b => {
    b.matt(t(Rohr(0.98, 1.02, 0.08, 20), 0xffe08a, [0, -0.74, 0], [0, 0, 0], [1, 1, 0.62])); b.dreht(c => {
      for (const q of [-1, 1]) { const S = (q < 0 ? [0xff6fae, 0xffffff] : [0x22c3b6, 0xffffff]), bahn = [[0.0, 0.5], [0.2, 0.06], [0.36, -0.22], [0.62, -0.3], [0.94, -0.26]]; for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const [x, y] = bahn[i], [u, v] = bahn[i + 1], z = -0.3 + j * 0.12, D = [[[q * x, y, z], [q * x, y, z + 0.12], [q * u, v, z]], [[q * u, v, z], [q * x, y, z + 0.12], [q * u, v, z + 0.12]]]; c.matt(t(Dreiecke([...D, ...D.map(([a, b, d]) => [a, d, b])]), S[j % 2])); }
        c.matt([-1, 1].flatMap(k => [stab([q * -0.02, 0.56, k * 0.34], [q * 0.5, -0.7, k * 0.34], 0.032, HOLZ, 5), stab([q * 0.12, -0.7, k * 0.34], [q * 0.98, -0.2, k * 0.34], 0.032, HOLZ, 5)]), stab([q * 0.97, -0.25, -0.34], [q * 0.97, -0.25, 0.34], 0.032, HOLZ, 5));
        c.dreht(d => d.matt(bewege([kueken(q < 0 ? KUEKEN : 0xffffff)].flat(9), [0, 0, 0], [0, 0, 0], 0.62), bewege(brille(q < 0 ? 0x3f8cff : ROT, NACHT).flat(9), [0, 0.455, 0.235], [-0.1, 0, 0], 0.62), t(Kegel(0.05, 0.2, 4), 0xff8f1f, [-0.09, 0.03, 0.26], [PI / 2, 0, 0]), t(Kegel(0.05, 0.2, 4), 0xff8f1f, [0.09, 0.03, 0.26], [PI / 2, 0, 0])), [q * 0.4, -0.2, 0], (o, T) => { o.rotation.set(-0.45, q * 1.0, 0, 'YXZ'); o.position.y = -0.18 + Math.sin(T * 1.6 + q) * 0.015; }); }
      c.matt(stab([0, 0.55, -0.36], [0, 0.55, 0.36], 0.04, HOLZ, 6));
    }, [0, 0.02, 0], (o, T) => { o.rotation.set(0.1, Math.sin(T * 0.7) * 0.22, 0); });
    for (const q of [-1, 1]) b.dreht(c => c.licht(bewege(sonnchen(q), [0, 0, 0], [0, 0, 0], 0.19)), [q * 0.62, 0.74, -0.1], (o, T) => { o.rotation.z = T * 0.6 * q; o.position.y = 0.74 + Math.sin(T * 1.5 + q) * 0.04; });
  }),
  // Brennt seit gestern. Oder schon immer
  'Wunderkerze ohne Ende': passt(0.9, 0, b => {
    const K = new THREE.CatmullRomCurve3([[-0.62, -0.92, 0], [-0.42, -0.5, 0.05], [0.1, -0.42, 0.1], [0.42, -0.1, 0], [0.12, 0.26, -0.1], [-0.36, 0.12, -0.05], [-0.36, -0.26, 0.08], [0.08, -0.18, 0.16], [0.52, 0.3, 0.05], [0.5, 0.72, 0]].map(p => V(...p))); b.dreht(c => {
      c.matt(t(new THREE.TubeGeometry(K, 50, 0.03, 5), (() => { let i = -1; return () => { i++; return i < 80 ? 0xc9d2ee : 0x8a86a8; }; })())); c.dreht(d => { for (const k of [0, 1, 2]) d.dreht(e => e.licht(mal(11, i => { const a = i / 11 * 6.2832 + k * 0.3, z = (los(i + k * 11) - 0.5) * 1.3, v = V(Math.cos(a), Math.sin(a), z).normalize(), l = 0.3 + los(i * 3 + k) * 0.24, m = v.clone().multiplyScalar(0.08 + l / 2); return [stab(v.clone().multiplyScalar(0.06).toArray(), v.clone().multiplyScalar(0.06 + l).toArray(), 0.011, [0xfff6b0, 0xffd84a, 0xffffff][k], 3), t(FUNKEL, i % 2 ? 0xffffff : 0xffe06a, v.clone().multiplyScalar(0.1 + l).toArray(), [0, 0, i], [0.07, 0.07, 1])]; }).flat(9)), [0, 0, 0], (o, T) => { const u = umlauf(T, 1.6, k / 3); o.scale.setScalar(0.55 + u * 0.6); o.rotation.z = k * 2 + Math.floor((T - 40) * 1.6 + k / 3) * 1.7; }); d.licht(t(Kugel(0.1, 1), 0xffffff)); }, [0, 0, 0], (o, T) => { const u = umlauf(T, 0.11, 0.62); K.getPoint(0.26 + u * 0.74, o.position); });
    }, [0, 0, 0], (o, T) => { o.rotation.y = Math.sin(T * 0.8) * 0.3; });
    b.matt(t(Kiste(0.2, 0.24, 0.2, 0.04), ROT, [-0.62, -0.86, 0], [0, 0, -0.35]));
  }),
  // Hat den Stern nur ganz kurz angefasst
  'Handschuh mit Rauchfahne': passt(0.92, -0.14, b => {
    b.dreht(c => {
      const F = 0xff8a2f, D = 0xd9661a; c.matt(t(Kiste(0.62, 0.62, 0.3, 0.12), F, [0, 0, 0]), t(Rohr(0.3, 0.36, 0.3, 12), 0x3f7bff, [0, -0.5, 0], [0, 0, 0], [1.05, 1, 0.75]), t(Rohr(0.38, 0.38, 0.09, 12), 0xffffff, [0, -0.66, 0], [0, 0, 0], [1.02, 1, 0.75])); [-0.225, -0.075, 0.075, 0.225].forEach((x, i) => { const h = [0.3, 0.4, 0.42, 0.32][i]; c.matt(t(new THREE.CapsuleGeometry(0.085, h, 2, 8), i % 2 ? F : 0xff963f, [x, 0.3 + h / 2, 0], [0, 0, -x * 0.35]), t(Kugel(0.088, 1), RUSS, [x + x * 0.12 * h, 0.3 + h, 0.005], [0, 0, 0], [1.03, 0.95, 1.05])); });
      c.dreht(d => d.matt(t(new THREE.CapsuleGeometry(0.095, 0.26, 2, 8), F, [0.1, 0.12, 0], [0, 0, -0.65]), t(Kugel(0.098, 1), RUSS, [0.21, 0.26, 0.005])), [0.28, -0.08, 0.02], (o, T) => { o.rotation.z = -0.15 + Math.sin(T * 2.6) * 0.14; }); c.matt([[-0.16, 0.1, 0.09], [0.14, -0.08, 0.07], [-0.05, -0.17, 0.05]].map(([x, y, r]) => t(scheibe(r, 7), RUSS, [x, y, 0.153])), mal(5, i => t(kasten(0.05, 0.02, 0.01), 0xffe0b0, [-0.2 + i * 0.1, -0.27, 0.153]))); c.licht([[-0.225, 0.62], [0.075, 0.76]].map(([x, y]) => t(Kugel(0.03, 0), 0xff5a2a, [x, y, 0.08])));
    }, [0, -0.12, 0], (o, T) => { o.rotation.set(-0.05, Math.sin(T * 0.9) * 0.4, Math.sin(T * 1.8) * 0.05); });
    rauch(b, 4, [-0.18, 0.68, 0], 0xb0a9c8, 0.5, 0.42, 0.12); rauch(b, 4, [0.12, 0.74, 0], 0xb0a9c8, 0.45, 0.37, 0.13);
  }),
  // Anleitung liegt bei. Ist aber auch verbrannt
  'Stern in Einzelteilen': passt(0.92, -0.04, b => {
    const zu1 = T => { const u = umlauf(T, 0.17, 0.12); return weich(0.05, 0.3, u) * (1 - weich(0.8, 0.86, u)); }, F = [0xffe04a, 0xffb52a, 0xff8f5a, 0xffd060, 0xffc23a];
    b.matt(t(Kiste(1.3, 0.24, 0.66, 0.05), 0x7a56d8, [0, -0.8, 0]), t(Kiste(1.36, 0.06, 0.72, 0.02), 0x9b80ff, [0, -0.67, 0])); b.licht(t(sternform(0.09), 0xffffff, [-0.42, -0.8, 0.335]), t(sternform(0.09), 0xffffff, [0.42, -0.8, 0.335])); b.matt(t(kasten(0.4, 0.1, 0.01), 0xffffff, [0, -0.8, 0.333]));
    b.dreht(c => {
      const g = 0.62, i1 = g * 0.46, D = 0.2, eck = k => { const a = k * PI / 5, q = k % 2 ? i1 : g; return [Math.sin(a) * q, Math.cos(a) * q]; }; for (let i = 0; i < 5; i++) { const s = eck(i * 2), l = eck(i * 2 - 1), r = eck(i * 2 + 1), v = (p, z) => [p[0], p[1], z], w = D / 2, N = [v(s, w), v(l, w), v(r, w)], H = [v(s, -w), v(r, -w), v(l, -w)]; const a = i * 2 * PI / 5; c.dreht(d => d.licht(t(Dreiecke([[N[0], N[1], N[2]], [H[0], H[1], H[2]]]), F[i]), t(Dreiecke([[v(s, w), v(s, -w), v(l, w)], [v(l, w), v(s, -w), v(l, -w)], [v(r, w), v(r, -w), v(s, w)], [v(s, w), v(r, -w), v(s, -w)], [v(l, w), v(l, -w), v(r, w)], [v(r, w), v(l, -w), v(r, -w)]]), 0xe88a1f)), [0, 0, 0], (o, T) => { const k = 1 - zu1(T); o.position.set(Math.sin(a) * k * 0.3, Math.cos(a) * k * 0.24, (i % 2 ? 0.1 : -0.08) * k); o.rotation.z = k * (i % 2 ? 0.35 : -0.4) + Math.sin(T * 1.6 + i) * 0.06 * k; }); }
      c.dreht(d => { d.licht(t(new THREE.CylinderGeometry(i1 * 1.0, i1 * 1.0, D, 5), m => m.z > 0.05 ? 0xffe86a : 0xe88a1f, [0, 0, 0], [PI / 2, PI / 5 * 0, 0]).clone().rotateZ(0)); d.matt(kuller(0.1, 0.05, 0.108, 0.075, { hoch: 0.2 }), laecheln(0.06, -0.09, 0.11)); }, [0, 0, 0], (o, T) => { o.rotation.z = Math.sin(T * 1.8) * 0.06; });
    }, [0, 0.2, 0], (o, T) => { o.rotation.y = Math.sin(T * 0.8) * 0.3; o.position.y = 0.2 + Math.sin(T * 1.7) * 0.03; });
    funkelt((bau, lauf) => b.dreht(bau, [0, 0, 0], lauf), [[-0.72, 0.62, 0.1, 0.2], [0.74, 0.5, 0.1, 0.2], [0.6, -0.4, 0.2, 0.16]], 0xffffff, 0.6);
  }),
  // Darunter ist alles sauber. Nur darunter
  'Verrußte Schutzbrille': passt(0.92, -0.06, b => {
    b.dreht(c => {
      c.matt(t(Kugel(0.56, 2), m => { const x = Math.abs(Math.abs(m.x) - 0.2) / 0.22, y = (m.y - 0.09) / 0.19; return m.z > 0 && x * x + y * y < 1.15 ? KUEKEN : los(Math.round(m.x * 9) + Math.round(m.y * 13) * 3) > 0.7 ? 0x6e6884 : RUSS; }), t(Kegel(0.17, 0.34, 4), 0xff8f1f, [0, -0.1, 0.6], [PI / 2, 0, 0]), kuller(0.2, 0.1, 0.52, 0.125, { hoch: 0.1 }), t(Rohr(0.32, 0.42, 0.4, 9), RUSS, [0, -0.62, 0]), mal(5, i => t(Kegel(0.06, 0.34, 4), i % 2 ? 0x8f88a8 : RUSS, [(i - 2) * 0.11, 0.6 - Math.abs(i - 2) * 0.03, -0.05], [-0.2, 0, (2 - i) * 0.3])));
      c.dreht(d => { d.glanz([-1, 1].flatMap(q => [ring(0.21, 0.06, 0xff7a2f, [q * 0.23, 0, 0], [0, q * 0.32, 0], 14, 5), t(scheibe(0.2, 14), 0x4f6fd0, [q * 0.23, 0, 0], [0, q * 0.32, 0])]), t(kasten(0.1, 0.07, 0.07), 0xff7a2f, [0, 0, 0.04])); d.matt([[-0.3, 0.05, 0.07], [-0.17, -0.08, 0.05], [0.18, 0.06, 0.06], [0.32, -0.06, 0.07], [0.25, 0.1, 0.04]].map(([x, y, r]) => t(scheibe(r, 7), 0x3a3550, [x, y, 0.035 - Math.abs(Math.abs(x) - 0.23) * 0.1], [0, Math.sign(x) * 0.32, 0]))); d.licht([-1, 1].map(q => t(feld([[-0.1, 0.02], [-0.03, 0.12], [0.01, 0.09], [-0.06, -0.01]]), 0xe6f0ff, [q * 0.23, 0, 0.03], [0, q * 0.32, 0]))); }, [0, 0.4, 0.47], (o, T) => { const u = umlauf(T, 0.2, 0.55), k = weich(0.1, 0.2, u) * (1 - weich(0.45, 0.55, u)); o.position.set(0, 0.4 - k * 0.3, 0.46 + k * 0.1); o.rotation.x = -0.62 + k * 0.58; }); c.matt(t(offen(0.585, 0.585, 0.09, 18), 0x3a3478, [0, 0.27, -0.02], [-0.35, 0, 0]));
    }, [0, 0.02, 0], (o, T) => { o.rotation.set(0, Math.sin(T * 1.1) * 0.22, Math.sin(T * 1.7) * 0.05); });
    rauch(b, 3, [-0.12, 0.62, -0.1], 0xb0a9c8, 0.42, 0.4, 0.1);
  }),
  // Für alles, was frisch vom Himmel kommt
  'Topflappen fürs All': passt(0.9, -0.02, b => {
    b.dreht(c => {
      const F = [0xff7ab8, 0xffffff], g = 0.24; c.matt(t(Kiste(1.14, 1.14, 0.12, 0.05), 0x7a56d8)); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (!(i === 3 && j === 0)) c.matt(t(Kiste(g, g, 0.1, 0.03), F[(i + j) % 2], [(i - 1.5) * g * 1.04, (j - 1.5) * g * 1.04, 0.05])); c.matt(t(scheibe(0.2, 9), 0x3a2a4c, [0.38, -0.38, 0.07]), mal(9, i => { const a = i * 0.698; return t(Kegel(0.05, 0.11, 3), 0x8a5a4a, [0.38 + Math.cos(a) * 0.18, -0.38 + Math.sin(a) * 0.18, 0.095], [0, 0, a - PI / 2]); })); c.licht(t(sternform(0.3), 0xffe04a, [-0.06, 0.08, 0.125])); c.matt([-1, 1].map(q => t(scheibe(0.035, 7), NACHT, [-0.06 + q * 0.07, 0.11, 0.13])), laecheln(0.05, 0.04, 0.133), ring(0.13, 0.032, 0x5fe0e8, [-0.62, 0.62, 0], [0, 0, 0], 12, 5));
    }, [0.02, -0.1, -0.02], (o, T) => { o.rotation.set(-0.3, Math.sin(T * 0.9) * 0.3, 0.12 + Math.sin(T * 1.7) * 0.04); });
    b.dreht(c => { c.licht(t(Kugel(0.22, 1), m => m.y > 0.05 ? 0xffe86a : 0xff9a3a)); c.matt(bewege([zu(0.08, 0.02, 0.2, 0.035, NACHT, false), laecheln(0.04, -0.04, 0.21)].flat(9), [0, 0, 0])); c.dreht(d => d.licht(mal(7, i => { const a = i / 7 * 6.2832; return t(Kegel(0.05, 0.15, 4), 0xffc93a, [Math.cos(a) * 0.29, Math.sin(a) * 0.29, 0], [0, 0, a - PI / 2]); })), [0, 0, 0], (o, T) => { o.rotation.z = T; }); }, [0.12, 0.5, 0.3], (o, T) => { const u = umlauf(T, 0.8), h = 4 * u * (1 - u); o.position.set(0.1 + Math.sin((T - 40) * 0.8 * PI) * 0.12, 0.48 + h * 0.32, 0.36); });
    rauch(b, 3, [0.38, -0.38, 0.1], 0xb0a9c8, 0.55, 0.4, 0.085);
  }),
};
// Winzige Sonne, 1 groß, zum Danebenhängen
function sonnchen(q) { const F = q < 0 ? [0xffd83a, 0xffe98a] : [0xff7a86, 0xffc6a0]; return [t(Kugel(0.62, 1), F[0]), ...mal(9, i => { const a = i / 9 * 6.2832; return t(Kegel(0.16, 0.42, 4), F[1], [Math.cos(a) * 0.86, Math.sin(a) * 0.86, 0], [0, 0, a - PI / 2]); })]; }

export const DENKMAELER = {
  // Streiten sich nur darüber, wer wärmer ist
  'Doppelsonne': passt(0.87, 0, b => {
    b.matt(t(Rohr(1.16, 1.24, 0.2, 18), 0xd6dbf4, [0, -0.18, 0]), t(Rohr(1.02, 1.08, 0.12, 18), 0xb9bfe0, [0, -0.03, 0])); b.licht(ring(1.13, 0.03, GOLD, [0, -0.08, 0], [PI / 2, 0, 0], 26, 3));
    [[-1, 0.66, GELBE, 12, 0.5], [1, 0.58, ROSANE, 10, -0.6]].forEach(([q, r, F, n, v]) => b.dreht(c => {
      c.dreht(d => sonne(d, r, F, { n, v, gesicht: { seit: -q * 0.25, hoch: 0.1 } }), [0, 1.62, 0], () => {});
      for (const k of [-1, 1]) c.matt(stab([k * 0.2, 1.62 - r * 0.86, 0], [k * 0.24, 0.16, 0.05], 0.075, F[2], 7), t(Kugel(0.17, 1), q < 0 ? 0x3f7bff : 0x35c27a, [k * 0.25, 0.12, 0.14], [0, 0, 0], [0.9, 0.62, 1.45]));
      // Äußerer Arm winkt, der innere liegt um die andere Sonne
      c.dreht(d => d.matt(stab([0, 0, 0], [q * 0.17, 0.4, 0.1], 0.075, F[2], 7), t(Kugel(0.13, 1), F[1], [q * 0.19, 0.45, 0.12])), [q * r * 0.86, 1.52, 0.14], (o, T) => { o.rotation.z = q * (0.1 + Math.sin(T * 5) * 0.35); });
    }, [q * 0.62, 0, q * 0.06], (o, T) => { o.rotation.z = Math.sin(T * 1.9) * 0.07; o.position.y = Math.abs(Math.sin(T * 1.9)) * 0.03; }));
    b.dreht(c => c.matt(t(rohrform([[-0.2, 1.24, 0.5], [0.16, 1.1, 0.64], [0.5, 1.1, 0.6], [0.78, 1.2, 0.5]], 0.075, 12, 7), GELBE[2]), t(Kugel(0.125, 1), GELBE[1], [0.82, 1.22, 0.5]), t(rohrform([[0.24, 1.26, 0.46], [-0.12, 1.0, 0.66], [-0.5, 1.0, 0.66], [-0.84, 1.12, 0.52]], 0.07, 12, 7), ROSANE[2]), t(Kugel(0.12, 1), ROSANE[1], [-0.88, 1.14, 0.52])), [0, 0, 0], (o, T) => { o.rotation.z = Math.sin(T * 1.9) * 0.04; });
    funkelt((bau, lauf) => b.dreht(bau, [0, 0, 0], lauf), [[-0.1, 2.55, 0.3, 0.24], [1.2, 2.2, 0.3, 0.2], [-1.25, 0.7, 0.4, 0.2]], 0xffffff, 0.5);
  }),
  // Hält die Luft an, so lange es geht. Lange geht es nie
  'Supernova': b => {
    b.matt(t(Rohr(0.86, 0.98, 0.3, 12), 0x7a56d8, [0, -0.13, 0]), t(Rohr(0.7, 0.76, 0.16, 12), 0x9b80ff, [0, 0.08, 0]), t(Rohr(0.2, 0.3, 0.24, 9), 0x6442c0, [0, 0.24, 0])); const puste = T => { const u = umlauf(T, 0.28, 0.55); return { u, k: weich(0, 0.55, u) * (1 - weich(0.6, 0.64, u)), p: klemm((u - 0.62) / 0.34) }; };
    b.dreht(c => {
      c.dreht(d => { const g = 1.0, F = m => { const r = Math.hypot(m.x, m.y); return r < 0.45 ? 0xffe86a : r < 0.72 ? 0xffc93a : 0xff9a3a; }, p = (k, z) => { const a = k * PI / 5, q = k % 2 ? 0.56 : 1; return [Math.sin(a) * q * g, Math.cos(a) * q * g, z]; }, l = []; for (let k = 0; k < 10; k++) { const A = p(k, 0), B = p(k + 1, 0), a = [A[0] * 0.55, A[1] * 0.55, 0.3], e = [B[0] * 0.55, B[1] * 0.55, 0.3], h = q => [q[0], q[1], -q[2]]; l.push([[0, 0, 0.4], e, a], [a, e, A], [e, B, A], [[0, 0, -0.4], h(a), h(e)], [h(a), A, h(e)], [h(e), A, B]); } d.matt(t(Dreiecke(l), F)); }, [0, 0, 0], () => {});
      c.matt(kuller(0.21, 0.13, 0.4, 0.15, { hoch: -0.1 }), t(new THREE.TorusGeometry(0.075, 0.028, 5, 9), NACHT, [0, -0.13, 0.42]), t(Kugel(0.19, 1), 0xff9a5a, [-0.3, -0.12, 0.27], [0, 0, 0], [1, 0.9, 0.65]), t(Kugel(0.19, 1), 0xff9a5a, [0.3, -0.12, 0.27], [0, 0, 0], [1, 0.9, 0.65])); c.licht([0, 1, 2, 3, 4].map(i => { const a = i * 2 * PI / 5 + (i % 2 ? 0.06 : -0.05); return t(feld([[0, 0.17], [0.05, 0.05], [0.012, 0.03], [0.07, -0.09], [0, -0.2], [0.012, -0.06], [-0.045, -0.02], [-0.012, 0.05]]), 0xffffff, [Math.sin(a) * 0.72, Math.cos(a) * 0.72, 0.225], [-0.588, 0, -a]); }));
    }, [0, 1.42, 0], (o, T) => { const { u, k, p } = puste(T), z = Math.sin(T * 34) * 0.012 * k, s = 0.86 + 0.24 * k + (p > 0 && p < 1 ? -0.1 * Math.sin(p * PI) : 0); o.scale.setScalar(s); o.position.set(z, 1.42 + z * 0.5, 0); o.rotation.set(-0.04, Math.sin(T * 0.8) * 0.2, z * 2); });
    // Beim Platzen fliegen Zacken, Kringel und kleine Sterne heraus
    for (let i = 0; i < 18; i++) { const a = i / 18 * 6.2832, z = (i % 3 - 1) * 0.3; b.dreht(c => c.licht(i % 3 === 0 ? stern(0.13, [0xff6fc8, 0x4fe0e6, 0xffffff][i % 9 / 3], 0.05) : i % 3 === 1 ? t(Kegel(0.05, 0.3, 4), [0xffe06a, 0xa27bff][i % 2], [0, 0, 0], [0, 0, a - PI / 2]) : t(new THREE.TorusGeometry(0.075, 0.024, 4, 7, 4.6), [0x7fb4ff, 0xff8f6a][i % 2])), [0, 1.42, 0], (o, T) => { const { p } = puste(T), r = 0.5 + Math.min(0.82, (1 - (1 - p) ** 2) * 0.85) * (i % 2 ? 1 : 0.86); o.position.set(Math.cos(a) * r * 1.02, 1.42 + Math.sin(a) * r, z * p + 0.1); o.rotation.z = i % 3 === 1 ? 0 : T * 2 + i; o.scale.setScalar(Math.max(0.001, p > 0 && p < 1 ? Math.min(1, p * 9, (1 - p) * 3) : 0)); }); }
    b.dreht(c => c.matt(bewege([kueken(), fluegel()].flat(9), [0, 0, 0], [0, -0.5, 0], 0.62), bewege(brille(0x35c27a, NACHT).flat(9), [0, 0.45, 0.23], [-0.1, 0, 0], 0.62).map(g => g.rotateY(-0.5))), [0.78, 0.0, 0.72], (o, T) => { const { p, k } = puste(T); o.position.set(0.78 + 0.1 * Math.sin(p * PI), -0.06 + Math.abs(Math.sin(p * 9)) * 0.1 * (p > 0 && p < 1 ? 1 : 0), 0.72); o.rotation.z = -0.25 * k; });
  },
};
