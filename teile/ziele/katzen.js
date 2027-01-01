// Geheimer Planet 1: der Katzenplanet. Welt, fünf Fundstücke und Denkmal. Regeln und Maße wie in welten/welten01.js, funde/funde01.js und funde/denkmal01.js
import { THREE, V, t, Kugel, Rohr, Kegel, Kiste, Dreh, Dreiecke, bewege, PI } from '../bausteine.js';
import { kasten } from '../grundlagen.js';
import { AN } from '../bausatz.js';
import { NACHT, mal, scheibe, stab } from '../figuren.js';
import { rohrform } from '../bauten/hilfe.js';
import { GOLD, ROT, feld, los, steigt, umlauf } from '../zutaten.js';
import { glatt } from '../welten/welten01.js';
import { ring, steht } from '../welten/helfer.js';

const R = 3, WOLLE = [[0xff8286, 0xd83f55], [0xfb666f, 0xc4304a]], KERN = 0x8f2140, KARTON = 0xd9a066;
// Fäden um eine Kugel: Jedes Bündel [Achse x, y, z, Abstand vom größten Kreis] hat mehrere Fäden nebeneinander, das spätere liegt über dem früheren. Ein Faden ist ein kleines Dach
const wolle = (r, buendel, farben, { faeden = 5, breit = 0.1, hoch = 0.032, n = 40, vorn = -99, eben = () => 1 } = {}) => {
  const l = [], f = [], alle = buendel.map(([x, y, z, mitte = 0]) => ({ a: V(x, y, z).normalize(), mitte })), rand = faeden / 2 * breit;
  alle.forEach(({ a, mitte }, b) => {
    const u = V(0, 0, 0).crossVectors(Math.abs(a.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0), a).normalize(), w = V(0, 0, 0).crossVectors(a, u), oben = alle.slice(b + 1);
    const wo = (i, j, q) => { const th = i / n * 2 * PI + b, ph = mitte + (j - (faeden - 1) / 2) * breit + q * breit / 2; return V(0, 0, 0).addScaledVector(u, Math.cos(th) * Math.cos(ph)).addScaledVector(w, Math.sin(th) * Math.cos(ph)).addScaledVector(a, Math.sin(ph)); };
    const p = (i, j, q) => { const d = wo(i, j, q); return d.multiplyScalar(r * (1 + b * 0.0035 + (q ? 0 : hoch) * eben(d))); };
    for (let j = 0; j < faeden; j++) for (let i = 0; i < n; i++) {
      const m = wo(i + 0.5, j, 0); if (m.z * r < vorn || oben.some(o => Math.abs(Math.asin(m.dot(o.a)) - o.mitte) < rand - breit * 0.35)) continue;
      const [A, B, C] = [-1, 0, 1].map(q => p(i, j, q)), [D, E, F] = [-1, 0, 1].map(q => p(i + 1, j, q)), g = farben[(j + b) % farben.length];
      for (const [d, x] of [[[A, D, B], 0], [[B, D, E], 0], [[B, E, C], 1], [[C, E, F], 1]]) { const k = V(0, 0, 0).crossVectors(d[1].clone().sub(d[0]), d[2].clone().sub(d[0])).dot(m) < 0; l.push((k ? [d[0], d[2], d[1]] : d).map(v => v.toArray())); f.push(g[x]); }
    }
  }); let z = -1; return t(Dreiecke(l), () => f[++z]);
};
const RUND = [[1, 0.25, 0.1], [0.2, 1, 0.15], [-0.7, 0.6, 0.35], [0.55, 0.75, -0.35]];
const knaeuel = (r, [hell, dunkel, kern], o = {}) => [t(Kugel(r * 0.985, 1), kern), wolle(r, RUND, [[hell, dunkel]], { faeden: 3, breit: 0.27, hoch: 0.075, n: 14, ...o })];
const faden = (p, d, f, n = 8) => t(rohrform(p, d, n, 5), f), herz = g => feld([[0, -1], [0.9, 0], [0.95, 0.5], [0.5, 0.85], [0, 0.5], [-0.5, 0.85], [-0.95, 0.5], [-0.9, 0]].map(([x, y]) => [x * g, y * g]));
// Katzenkopf um die Mitte, schaut nach +z. zu: schnurrt mit geschlossenen Augen
const kopf = (f, { w = 0xffffff, ohr = f, auge = 0x7ce04a, zu = false, bart = 0xffffff } = {}) => [t(Kugel(0.36, 1), f, [0, 0, 0], [0, 0.3, 0], [1.16, 0.94, 0.96]), t(Kugel(0.05, 0), 0xff6f93, [0, -0.05, 0.4], [0, 0, 0], [1.4, 0.85, 0.7]),
  [-1, 1].flatMap(q => [t(Kegel(0.2, 0.36, 4).rotateY(PI / 4), ohr, [q * 0.245, 0.37, -0.02], [0, 0, -q * 0.22], [1, 1, 0.55]), t(feld([[-0.085, 0], [0.085, 0], [0, 0.2]]), 0xff9ab5, [q * 0.235, 0.29, 0.085], [-0.3, 0, -q * 0.22]), t(Kugel(0.13, 1), w, [q * 0.09, -0.13, 0.285], [0, 0, 0], [1.05, 0.8, 0.75]),
    [0, 1].map(i => t(kasten(0.32, 0.022, 0.022), bart, [q * 0.36, -0.1 - i * 0.08, 0.27], [0, 0, q * (0.12 - i * 0.24)])), zu ? ring(0.085, 0.022, NACHT, [q * 0.16, 0.03, 0.335], [0, q * 0.3, 0], 7, 3, PI) : [t(scheibe(0.105, 9), auge, [q * 0.16, 0.05, 0.328], [-0.1, q * 0.35, 0]), t(scheibe(0.1, 8), NACHT, [q * 0.158, 0.05, 0.342], [-0.1, q * 0.35, 0], [0.45, 0.88, 1]), t(scheibe(0.026, 6), 0xffffff, [q * 0.158 + 0.03, 0.09, 0.354])]])].flat(9);
const pfoten = (f, g) => [-1, 1].flatMap(q => [stab([q * 0.1, 0.02, 0.24], [q * 0.09, 0.46, 0.17], 0.07, f, 5), t(Kugel(0.095, 0), g, [q * 0.1, 0.05, 0.29], [0, 0, 0], [1, 0.75, 1.3])]);
const leib = (f, g) => [t(Dreh([[0, 0], [0.32, 0.03], [0.36, 0.2], [0.28, 0.5], [0.17, 0.74], [0, 0.78]], 9), f), t(Kugel(0.18, 1), g, [0, 0.46, 0.14], [0, 0, 0], [0.95, 1.35, 0.8]), [-1, 1].map(q => t(Kugel(0.19, 1), f, [q * 0.25, 0.16, 0.08], [0, 0, 0], [0.85, 0.9, 1.25]))];
const SCHWANZ = [[0, 0, 0], [0.24, 0.02, 0.02], [0.44, 0.18, 0], [0.42, 0.46, 0], [0.54, 0.66, 0]];
// Sitzende Katze: Kopf wiegt sich, Schwanz schlägt. knetet: der Milchtritt, eine Pfote nach der anderen
const sitzt = (c, f, { g = 0xffffff, knetet = false, schau = 0, ab = 0, ...k } = {}) => {
  c.matt(leib(f, g)); if (!knetet) c.matt(pfoten(f, g)); else for (const q of [-1, 1]) c.dreht(d => d.matt(stab([0, 0, 0.08], [0, 0.44, -0.06], 0.075, f, 5), t(Kugel(0.11, 0), g, [0, 0.03, 0.13], [0, 0, 0], [1, 0.75, 1.3])), [q * 0.12, 0, 0.2], (o, T) => { o.position.y = Math.max(0, Math.sin(T * 4.2 + (q > 0 ? PI : 0))) * 0.24; });
  c.dreht(d => d.matt(kopf(f, { w: g, ...k })), [0, 0.98, 0.07], (o, T) => { o.rotation.set(knetet ? 0.05 + Math.sin(T * 4.2) * 0.04 : 0, schau + Math.sin(T * 0.8 + ab) * 0.35, Math.sin(T * 1.1 + ab) * 0.1); });
  c.dreht(d => d.matt(faden(SCHWANZ, 0.065, f), t(Kugel(0.085, 0), g, [0.54, 0.68, 0])), [0.2, 0.08, -0.14], (o, T) => { o.rotation.set(0, 0.3 + Math.sin(T * 2.1 + ab) * 0.4, Math.sin(T * 2.1 + ab + 1) * 0.12); });
};

export const WELTEN = {
  // Ein riesiges rotes Wollknäuel mit Stricknadeln. Ein Kätzchen jagt außen herum einem Knäuel nach, eines schaukelt am losen Faden, die dicke Graue schnurrt
  'Katzenplanet': w => {
    const b = w.fest; b.matt(t(Kugel(2.95, 3), KERN), wolle(R, [[0.9, 0.35, 0.1, 0.3], [0.15, 1, 0.1, -0.6], [1, -0.2, 0.3, -0.3], [-0.3, 0.9, 0.5, 0.75], [0.8, 0.6, 0.2, -0.75], [-0.75, 0.55, 0.3, -0.55], [0.1, 1, -0.2, 0], [0.75, 0.6, -0.4, 0.35], [-0.65, 0.75, 0.1, 0.1]], WOLLE, { vorn: -0.7, eben: v => 0.12 + 0.88 * glatt(v) }));
    // Stricknadeln, über Kreuz durchgesteckt
    for (const [x, y, z, f] of [[-3.3, 3.55, -0.7, 0x2fd6cf], [3.55, 3.35, -0.9, 0xffc93a]]) { const a = V(x, y, z), d = a.clone().normalize(); b.glanz(stab(d.clone().multiplyScalar(1.5).toArray(), a.toArray(), 0.12, f, 7), stab(d.clone().multiplyScalar(-1.5).toArray(), d.clone().multiplyScalar(-3.9).toArray(), 0.12, f, 7), t(Kegel(0.12, 0.5, 7), f, d.clone().multiplyScalar(-4.14).toArray(), new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().negate()), 'ZYX').toArray().slice(0, 3)), t(Kugel(0.36, 1), 0xffffff, a.toArray())); }
    // Auf dem linken Knauf balanciert eine weiße Katze
    w.frei(c => { c.matt(leib(0xffffff, 0xffe9f2), pfoten(0xffffff, 0xffe9f2)); c.dreht(d => d.matt(kopf(0xffffff, { w: 0xffe9f2, ohr: 0xe9e4ff, auge: 0x3fb8ff, bart: 0xb9b2dc })), [0, 0.98, 0.07], (o, T) => { o.rotation.set(0.12, 0.35 + Math.sin(T * 0.7) * 0.4, -Math.sin(T * 1.5) * 0.12); }); c.dreht(d => d.matt(faden(SCHWANZ, 0.07, 0xe9e4ff)), [-0.16, 0.1, -0.1], (o, T) => { o.rotation.set(0, PI, Math.sin(T * 2.3) * 0.3); }); }, (o, T) => { o.position.set(-3.38, 3.83, -0.66); o.rotation.z = Math.sin(T * 1.5) * 0.13; o.scale.setScalar(0.92); });
    // Am rechten Knauf hängt der lose Faden, daran schaukelt ein Kätzchen
    w.frei(c => { const F = 0xffe6b8; c.matt(faden([[0, 0, 0], [0.05, -0.6, 0.02], [-0.04, -1.2, 0], [0, -1.9, 0]], 0.05, 0xfb666f, 7), t(Kugel(0.27, 1), F, [0, -2.42, 0], [0, 0, 0], [0.95, 1.45, 0.85]), t(Kugel(0.17, 1), 0xffffff, [0, -2.42, 0.13], [0, 0, 0], [0.9, 1.5, 0.7]), [-1, 1].map(q => stab([q * 0.17, -2.2, 0.06], [q * 0.05, -1.62 - q * 0.08, 0.05], 0.065, F, 5)), bewege(kopf(F, { auge: 0x3fd08a }), [0, -2.02, 0.18], [-0.15, -0.25, 0.1], 0.86)); for (const q of [-1, 1]) c.dreht(d => d.matt(stab([0, 0, 0], [q * 0.05, -0.34, 0.08], 0.07, F, 5), t(Kugel(0.09, 0), 0xffffff, [q * 0.05, -0.36, 0.1])), [q * 0.13, -2.72, 0], (o, T) => { o.rotation.x = Math.sin(T * 5 + q) * 0.6; }); c.dreht(d => d.matt(faden([[0, 0, 0], [0.12, -0.2, 0], [0.34, -0.3, 0], [0.46, -0.14, 0]], 0.055, F, 6)), [0.05, -2.72, -0.12], (o, T) => { o.rotation.z = Math.sin(T * 3) * 0.4; }); },
      (o, T) => { o.position.set(3.68, 3.48, -0.55); o.rotation.set(0, 0, Math.sin(T * 1.6) * 0.3); });
    // Die Jagd läuft am Rand entlang, immer von der Seite zu sehen
    w.frei(c => { const F = 0xffffff, D = 0x4a4680; c.dreht(d => {
      d.matt(t(Kugel(0.3, 1), F, [0, 0.5, 0], [0, 0, 0], [1.6, 0.88, 0.85]), t(Kugel(0.2, 1), D, [-0.2, 0.62, 0.05], [0, 0, 0], [1.2, 0.8, 1.05]), t(Kugel(0.13, 0), D, [0.2, 0.52, 0.17]), bewege(kopf(F, { ohr: D, auge: 0xffc93a }), [0.56, 0.78, 0.05], [0, 0.85, 0.05], 0.88));
      for (const [x, z, p] of [[0.32, 0.14, 0], [0.3, -0.14, 0.6], [-0.32, 0.14, PI], [-0.34, -0.14, PI + 0.6]]) d.dreht(e => e.matt(stab([0, 0, 0], [0.02, -0.4, 0], 0.065, F, 5), t(Kugel(0.085, 0), F, [0.05, -0.42, 0])), [x, 0.46, z], (o, T) => { o.rotation.z = Math.sin(T * 10 + p) * 0.8; });
      d.dreht(e => e.matt(faden([[0, 0, 0], [-0.2, 0.1, 0], [-0.34, 0.34, 0], [-0.24, 0.62, 0]], 0.06, D, 6)), [-0.42, 0.6, 0], (o, T) => { o.rotation.z = Math.sin(T * 6) * 0.25; });
    }, [0, 0, 0], (o, T) => { o.position.y = Math.abs(Math.sin(T * 5)) * 0.14; o.rotation.z = Math.sin(T * 10) * 0.07; }); }, (o, T) => { const a = 2.7 - (T - AN) * 0.42; o.position.set(Math.cos(a) * 3.02, Math.sin(a) * 3.02, 0.72); o.rotation.z = a - PI / 2; });
    w.frei(c => c.matt(knaeuel(0.34, [0x7ff0e4, 0x22b3b0, 0x0f7f86])), (o, T) => { const a = 2.7 - (T - AN) * 0.42 - 0.5; o.position.set(Math.cos(a) * 3.42, Math.sin(a) * 3.42, 0.72); o.rotation.z = -(T - AN) * 3.6; });
    // Die Graue schläft vorn links, Herzen steigen auf
    steht(w, c => { const F = 0x9aa0c8, D = 0x6d73a6; c.dreht(d => d.matt(t(Kugel(0.62, 1), m => Math.sin(m.x * 11 + m.y * 3) > 0.62 && m.y > 0.3 ? D : F, [0, 0.36, 0], [0, 0, 0], [1.3, 0.7, 0.95])), [0, 0, 0], (o, T) => { o.scale.set(1, 1 + Math.sin(T * 1.7) * 0.07, 1); });
      c.matt(faden([[0.72, 0.2, -0.05], [0.88, 0.14, 0.42], [0.5, 0.13, 0.78], [0, 0.14, 0.82]], 0.12, F, 9), t(Kugel(0.13, 0), 0xffffff, [-0.02, 0.14, 0.82]), [-0.42, -0.12].map(x => t(Kugel(0.12, 0), 0xffffff, [x, 0.1, 0.78], [0, 0, 0], [1, 0.75, 1.3]))); c.dreht(d => d.matt(bewege(kopf(F, { ohr: D, zu: true }), [0, 0, 0], [-0.12, 0.1, 0.16], 1.12)), [-0.46, 0.46, 0.5], (o, T) => { o.position.y = 0.46 + Math.sin(T * 1.7) * 0.035; });
      steigt(c, 3, [-0.35, 1.0, 0.5], (d, i) => d.licht(t(herz(0.13 + i * 0.025), 0xffd3e2)), 1.1, 0.3, 0.16); }, -31, 5, 1.32, 0.02, 0.62, 0.1);
    // Die Schwarze macht den Milchtritt, die Bunte schaut der Rakete zu
    steht(w, c => sitzt(c, 0x413c78, { knetet: true, auge: 0xffd23f, bart: 0xd9d4ff }), 2, -20, 1.18, 0, 0.36, 0.05);
    steht(w, c => { sitzt(c, 0xffffff, { ohr: 0xe0913f, auge: 0x5fd84a, schau: 0.2, ab: 2, bart: 0xb9b2dc }); c.matt(t(Kugel(0.2, 1), 0xe0913f, [0.2, 0.36, -0.02], [0, 0, 0], [0.9, 1.3, 1]), t(Kugel(0.17, 1), 0x5b5488, [-0.22, 0.24, 0.02], [0, 0, 0], [0.8, 1.1, 1])); }, 33, -8, 1.05, 0, 0.45, -0.3);
    // Fremde Knäuel
    for (const [i, f] of [[0, [0xffe07a, 0xe8a21f, 0xb97412]], [1, [0xa9f08a, 0x3fbf5f, 0x1f8a45]]]) w.frei(c => c.matt(knaeuel([0.46, 0.38][i], f), faden([[0.2, -0.3, 0], [0.5, -0.55, 0.1], [0.3, -0.85, 0], [0.62, -1.05, 0]], 0.04, f[1], 7)), (o, T) => { o.position.set([-4.1, 3.9][i] + Math.sin(T * 0.5 + i) * 0.1, [-1.5, -2.2][i] + Math.sin(T * 0.8 + i * 2) * 0.13, [0.9, 0.8][i]); o.rotation.set(T * 0.1, T * 0.3 + i, Math.sin(T * 0.6 + i) * 0.4); });
    w.luft = [0xff9fb0, 0.7];
  },
};

export const FUNDE = {
  // Spielzeugmaus auf Rädern, der goldene Schlüssel dreht sich
  'Maus zum Aufziehen': b => b.dreht(c => {
    const F = 0xa8e0ea, D = 0x5fb6c8; c.matt(t(Kugel(0.4, 2), F, [0.04, 0.02, 0], [0, 0, 0], [1.28, 0.92, 0.9]), t(Kegel(0.3, 0.5, 9), F, [-0.52, -0.06, 0], [0, 0, PI / 2 + 0.12], [1, 1, 0.95]), t(Kugel(0.08, 1), 0xff6f93, [-0.79, -0.1, 0]), [-1, 1].flatMap(q => [t(Kugel(0.21, 1), F, [-0.18, 0.4, q * 0.24], [q * 0.5, 0, 0.35], [0.7, 1.15, 0.28]), t(scheibe(0.13, 8), 0xff9ab5, [-0.185, 0.4, q * 0.24 + 0.065], [q * 0.5, 0, 0.35], [0.7, 1.15, 1]), t(Kugel(0.075, 1), NACHT, [-0.46, 0.11, q * 0.225]), t(Kugel(0.026, 0), 0xffffff, [-0.49, 0.145, q * 0.285])]), t(scheibe(0.05, 7), 0xff9ab5, [-0.42, -0.06, 0.275], [0, -0.35, 0]));
    c.matt([0, 1].map(i => t(kasten(0.2, 0.024, 0.024), 0xffffff, [-0.66, -0.12 - i * 0.07, 0.2], [0, 0.7, 0.15 - i * 0.3])), t(kasten(0.72, 0.08, 0.46), D, [0.04, -0.33, 0]));
    for (const [x, z] of [[-0.24, 0.27], [0.32, 0.27], [-0.24, -0.27], [0.32, -0.27]]) c.dreht(d => d.matt(t(Rohr(0.14, 0.14, 0.09, 10), ROT, [0, 0, 0], [PI / 2, 0, 0]), t(Rohr(0.06, 0.06, 0.11, 7), 0xfff0b0, [0, 0, 0], [PI / 2, 0, 0]), t(kasten(0.05, 0.22, 0.1), 0xfff0b0)), [x, -0.37, z], (o, T) => { o.rotation.z = (T - AN) * 5; });
    c.dreht(d => d.glanz(stab([0, -0.1, 0], [0, 0.22, 0], 0.045, 0xffb81f, 6), [-1, 1].map(q => ring(0.135, 0.05, 0xffc93a, [q * 0.17, 0.34, 0], [0, 0, 0], 12, 5)), t(kasten(0.12, 0.14, 0.07), 0xffb81f, [0, 0.28, 0])), [0.2, 0.42, 0], (o, T) => { o.rotation.y = 0.4 + (T - AN) * 2.6; });
    c.dreht(d => d.matt(faden([[0, 0, 0], [0.16, 0.02, 0], [0.24, 0.18, 0], [0.16, 0.34, 0], [0.26, 0.48, 0]], 0.035, 0xff8fae, 9)), [0.52, -0.04, 0], (o, T) => { o.rotation.z = Math.sin(T * 6) * 0.14; });
  }, [0, 0, 0], (o, T) => { o.rotation.set(0.12, 0.42 + Math.sin(T * 1.2) * 0.1, Math.sin(T * 9) * 0.02); o.position.x = 0.03 + Math.sin(T * 1.2) * 0.04; }),
  // Der Karton hat selbst schon Ohren, und innen wohnt jemand
  'Karton mit Katzenohren': b => b.dreht(c => {
    const D = 0xb67f48; c.matt(t(Kiste(1.12, 0.84, 0.8, 0.03), m => m.z < 0.38 && Math.abs(m.x) > 0.54 ? 0xc78d53 : KARTON, [0, -0.12, 0]), t(kasten(1.16, 0.05, 0.84), D, [0, 0.3, 0]), t(kasten(0.17, 0.02, 0.85), 0xf6d9a4, [0, 0.335, 0]), t(kasten(0.17, 0.09, 0.02), 0xf6d9a4, [0, 0.265, 0.412]),
      [-1, 1].flatMap(q => [t(Kegel(0.27, 0.44, 4).rotateY(PI / 4), KARTON, [q * 0.37, 0.54, 0.05], [0, 0, -q * 0.14], [1, 1, 0.42]), t(feld([[-0.12, 0], [0.12, 0], [0, 0.26]]), 0xff9ab5, [q * 0.365, 0.4, 0.125], [-0.2, 0, -q * 0.14]), [0, 1, 2].map(i => t(kasten(0.24, 0.03, 0.02), 0x5a3a24, [q * 0.36, -0.24 - i * 0.09, 0.41], [0, 0, q * (0.2 - i * 0.2)]))]), t(feld([[-0.06, 0.04], [0.06, 0.04], [0, -0.05]]), 0xff6f93, [0, -0.2, 0.413]), [-1, 1].map(q => ring(0.055, 0.016, 0x5a3a24, [q * 0.055, -0.27, 0.41], [0, 0, PI], 7, 3, PI)), t(scheibe(0.3, 14), 0x2a1a3a, [0, 0.03, 0.409], [0, 0, 0], [1.32, 0.5, 1]));
    c.dreht(d => d.licht([-1, 1].flatMap(q => [t(scheibe(0.105, 10), 0xc8ff5a, [q * 0.17, 0, 0]), t(scheibe(0.1, 8), NACHT, [q * 0.17, 0, 0.008], [0, 0, 0], [0.4, 0.85, 1])])), [0, 0.03, 0.42], (o, T) => { o.position.x = Math.sin(T * 1.3) * 0.075; o.scale.y = umlauf(T, 0.42) > 0.93 ? 0.12 : 1; });
    c.dreht(d => d.matt(faden([[0, 0, 0], [0.12, 0.03, 0], [0.24, 0.2, 0], [0.17, 0.44, 0], [0.27, 0.6, 0]], 0.06, 0x6d73a6, 9), t(Kugel(0.08, 0), 0xffffff, [0.27, 0.62, 0])), [0.52, -0.34, 0.05], (o, T) => { o.rotation.z = Math.sin(T * 3.2) * 0.14 - 0.04; });
  }, [-0.1, 0, 0], (o, T) => { const u = umlauf(T, 0.5), h = u < 0.35 ? Math.sin(u / 0.35 * PI) : 0; o.position.y = -0.08 + h * 0.16; o.rotation.set(0.1, -0.24, h * 0.07 * Math.sin(T * 9)); }),
  // Der rote Punkt saust im Glas umher, eine Pfote will ihn haben
  'Roter Punkt in der Dose': b => {
    b.glas(t(new THREE.CylinderGeometry(0.44, 0.44, 0.92, 14, 1, true), 0xd8f6ff, [-0.12, -0.14, 0])); b.matt(t(Rohr(0.45, 0.45, 0.06, 14), 0xeaf6ff, [-0.12, -0.6, 0])); b.licht(t(kasten(0.06, 0.62, 0.02), 0xffffff, [-0.38, -0.12, 0.36], [0, -0.7, 0]));
    b.glanz(t(Rohr(0.48, 0.48, 0.2, 14), 0xffc93a, [-0.12, 0.42, 0]), ring(0.48, 0.03, 0xe8961f, [-0.12, 0.34, 0], [PI / 2, 0, 0], 16, 4)); b.matt(t(Rohr(0.4, 0.4, 0.03, 12), 0xffe08a, [-0.12, 0.53, 0]), mal(5, i => t(Rohr(0.045, 0.045, 0.02, 6), 0x7a4a12, [-0.12 + Math.cos(i * 1.257) * 0.22, 0.55, Math.sin(i * 1.257) * 0.22])));
    b.dreht(c => { c.licht(t(Kugel(0.12, 1), 0xff1f3d), t(Kugel(0.05, 0), 0xffd0d6, [-0.04, 0.05, 0.1])); c.schein(t(Kugel(0.23, 1), 0xb01830)); }, [-0.12, -0.14, 0], (o, T) => { const u = T * 1.5; o.position.set(-0.12 + Math.sin(u * 1.7) * 0.25, -0.14 + Math.sin(u * 2.3 + 1) * 0.28, Math.cos(u * 1.3) * 0.18); o.scale.setScalar(1 + Math.sin(T * 5) * 0.12); });
    b.dreht(c => c.matt(stab([0.36, -0.2, -0.06], [0.1, 0, 0], 0.13, 0x9aa0c8, 7), t(Kugel(0.18, 1), 0xffffff, [0.04, 0.05, 0.02], [0, 0, 0.6], [1.05, 1.1, 0.9]), mal(3, i => t(Kugel(0.06, 0), 0xffffff, [-0.11 + i * 0.05, 0.16 - i * 0.015 + (i === 1 ? 0.045 : 0), 0.1])), t(scheibe(0.07, 7), 0xff9ab5, [0.02, 0.03, 0.19]), mal(3, i => t(scheibe(0.032, 6), 0xff9ab5, [-0.08 + i * 0.075, 0.13 + (i === 1 ? 0.03 : 0), 0.175]))), [0.42, 0.0, 0.34], (o, T) => { const u = Math.max(0, Math.sin(T * 3.1)); o.rotation.z = -0.16 + u * 0.4; o.position.set(0.46 - u * 0.1, -0.06 + u * 0.1, 0.36); });
  },
  // Ein Geschenk, wie Katzen es mögen
  'Fisch mit Schleife': b => b.dreht(c => {
    c.matt(t(Kugel(0.46, 2), m => m.y < -0.13 ? 0xeafff6 : Math.floor((m.x + 5) * 4.4 + Math.abs(m.y) * 1.6) % 2 ? 0x35d3c4 : 0x1fb3b5, [-0.08, -0.12, 0], [0, 0, 0], [1.42, 0.92, 0.62]), t(feld([[0, 0], [0.12, 0.26], [0.34, 0.3], [0.42, 0]]), 0x158f9c, [-0.3, 0.2, 0]), t(feld([[0, 0], [0.2, -0.05], [0.24, -0.24], [0.06, -0.2]]), 0x158f9c, [-0.12, -0.48, 0.12]), t(Kugel(0.115, 1), 0xffffff, [-0.48, 0, 0.215], [0, 0, 0], [1, 1, 0.6]), t(Kugel(0.062, 1), NACHT, [-0.51, 0, 0.275]), t(Kugel(0.02, 0), 0xffffff, [-0.535, 0.03, 0.33]), t(scheibe(0.055, 7), 0xff9ab5, [-0.4, -0.16, 0.275], [0.2, -0.3, 0]), ring(0.075, 0.02, NACHT, [-0.6, -0.17, 0.2], [0, -0.7, PI], 8, 3, PI));
    c.dreht(d => d.matt(t(feld([[0, 0.09], [0.22, 0.34], [0.33, 0.33], [0.24, 0], [0.33, -0.33], [0.22, -0.34], [0, -0.09]]), 0x158f9c), t(feld([[0.02, 0.05], [0.2, 0.2], [0.17, 0], [0.2, -0.2], [0.02, -0.05]]), 0x35d3c4, [0, 0, 0.012]), t(feld([[0.02, 0.05], [0.2, 0.2], [0.17, 0], [0.2, -0.2], [0.02, -0.05]]), 0x35d3c4, [0, 0, -0.012])), [0.51, -0.12, 0], (o, T) => { o.rotation.y = Math.sin(T * 5.5) * 0.55; });
    c.glanz(ring(0.435, 0.055, 0xff3355, [0.12, -0.12, 0], [0, PI / 2, 0], 18, 4).scale(1, 1, 1)); c.dreht(d => { d.glanz([-1, 1].flatMap(q => [ring(0.15, 0.075, 0xff3355, [q * 0.23, 0.08, 0], [0, 0, q * 0.35], 10, 5).scale(1, 1, 1), t(kasten(0.13, 0.32, 0.04), 0xe01f45, [q * 0.12, -0.2, 0.03], [0, 0, q * 0.35])]), t(Kugel(0.1, 1), 0xffc93a, [0, 0.03, 0.05])); }, [0.12, 0.38, 0.12], (o, T) => { o.rotation.z = Math.sin(T * 2.4) * 0.1; });
  }, [0, 0, 0], (o, T) => { o.position.y = Math.sin(T * 2) * 0.05; o.rotation.set(0.05, 0.2 + Math.sin(T * 1.4) * 0.16, Math.sin(T * 2.7) * 0.06); }),
  // Auf der Decke lag jemand. Man sieht genau, wer
  'Decke voller Katzenhaare': b => {
    b.dreht(c => {
      const n = 8, m = 7, p = (i, j) => [(i / n - 0.5) * 1.42, (0.5 - j / m) * 1.12, 0.07 * Math.sin(i * 1.5 + j * 0.5) + (j === 0 ? 0 : 0.03 * Math.sin(j * 1.8))], l = [], f = []; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const A = p(i, j), B = p(i + 1, j), C = p(i + 1, j + 1), D = p(i, j + 1), q = i === 0 || i === n - 1 ? 0xffd23f : j % 3 === 0 ? 0x12908f : 0x1fb8b0; l.push([A, D, B], [B, D, C]); f.push(q, q); } let z = -1;
      c.matt(t(Dreiecke(l), () => f[++z]), mal(12, i => t(kasten(0.06, 0.16, 0.02), 0xffe9a8, [-0.64 + i * 0.1165, -0.62, 0.05], [0, 0, (i % 3 - 1) * 0.16])), stab([-0.8, 0.59, 0], [0.8, 0.59, 0], 0.045, 0xb9743f, 6), [-1, 1].map(q => t(Kugel(0.075, 0), GOLD, [q * 0.8, 0.59, 0])));
      // Abdruck einer sitzenden Katze aus Haarbüscheln
      const drin = (x, y) => (x / 0.27) ** 2 + ((y + 0.22) / 0.27) ** 2 < 1 || (x / 0.19) ** 2 + ((y - 0.17) / 0.16) ** 2 < 1 || Math.abs(Math.abs(x) - 0.13) < 0.09 - (y - 0.27) * 0.45 && y > 0.22 && y < 0.48 || Math.abs(Math.hypot(x - 0.28, y + 0.3) - 0.17) < 0.055 && y < -0.16, h = []; for (let i = 0; i < 15; i++) for (let j = 0; j < 17; j++) { const x = -0.42 + i * 0.066 + (j % 2) * 0.03, y = -0.52 + j * 0.06; if (drin(x, y)) h.push(t(Kegel(0.045, 0.16, 3), [0xffffff, 0xf4f0ff, 0xffffff, 0xded8ee][(i * 3 + j * 5) % 4], [x, y, 0.13 + los(i * 17 + j) * 0.05], [0.95 + los(i + j * 9) * 0.5, 0, (los(i * 5 + j) - 0.5) * 2.2])); } c.matt(h, t(scheibe(0.26, 12), 0xf3eefc, [0, -0.22, 0.125]), t(scheibe(0.2, 12), 0xf3eefc, [0, 0.16, 0.13]), [-1, 1].map(q => t(feld([[-0.1, 0], [0.09, 0], [0, 0.22]]), 0xf3eefc, [q * 0.125, 0.27, 0.132], [0, 0, -q * 0.2])), t(new THREE.RingGeometry(0.12, 0.215, 10, 1, -2.2, 3.4), 0xf3eefc, [0.28, -0.3, 0.128]));
    }, [0, 0.02, 0], (o, T) => { o.rotation.set(Math.sin(T * 1.3) * 0.08, -0.12 + Math.sin(T * 0.8) * 0.12, Math.sin(T * 1.1) * 0.025); });
    steigt(b, 5, [0.05, -0.05, 0.28], (d, i) => d.matt(faden([[-0.13, 0, 0], [0, 0.07 * (i % 2 ? 1 : -1), 0], [0.13, 0, 0]], 0.014, 0xffffff, 4)), 0.8, 0.22, 0.3);
  },
};

export const DENKMAELER = {
  // Eine Katze, von oben bis unten aus Wolle gewickelt, mit Knopfaugen. Der Schwanz ist der Faden, und der spielt mit einem Knäuel
  'Katzenplanet': b => {
    const F = [0xff8286, 0xd83f55, KERN], knopf = q => [t(Rohr(0.13, 0.13, 0.05, 11), 0xffd23f, [q * 0.21, 0.06, 0.47], [PI / 2, 0, 0]), ring(0.12, 0.022, 0xe8961f, [q * 0.21, 0.06, 0.498], [0, 0, 0], 11, 3), [-1, 1].flatMap(x => [-1, 1].map(y => t(scheibe(0.022, 5), NACHT, [q * 0.21 + x * 0.038, 0.06 + y * 0.038, 0.501])))];
    b.matt(t(Rohr(0.86, 0.96, 0.16, 11), 0x4a4480, [0, 0.02, 0])); b.glanz(ring(0.88, 0.04, GOLD, [0, 0.1, 0], [PI / 2, 0, 0], 22, 4));
    b.matt(bewege(knaeuel(0.66, F, { faeden: 4, breit: 0.17, hoch: 0.055, n: 22 }), [0, 0.72, 0]), [-1, 1].flatMap(q => [bewege([t(Kugel(0.2, 1), 0xffe9ee, [0, 0, 0], [0, 0, 0], [1, 0.75, 1.3]), ...mal(2, i => t(kasten(0.02, 0.1, 0.03), 0xd83f55, [-0.05 + i * 0.1, 0.02, 0.25]))], [q * 0.27, 0.22, 0.56]), t(Kugel(0.24, 1), F[1], [q * 0.5, 0.36, 0.22], [0, 0, 0], [0.8, 1, 1.2])]));
    b.dreht(c => { c.matt(knaeuel(0.5, F, { faeden: 4, breit: 0.17, hoch: 0.055, n: 20 }), [-1, 1].flatMap(q => [t(Kegel(0.26, 0.46, 4).rotateY(PI / 4), F[1], [q * 0.32, 0.5, 0], [0, 0, -q * 0.24], [1, 1, 0.55]), t(feld([[-0.11, 0], [0.11, 0], [0, 0.26]]), 0xffc2d2, [q * 0.305, 0.4, 0.14], [-0.28, 0, -q * 0.24]), t(Kugel(0.17, 1), 0xffe9ee, [q * 0.11, -0.16, 0.42], [0, 0, 0], [1, 0.75, 0.7]), [0, 1].map(i => t(kasten(0.42, 0.028, 0.028), 0xffffff, [q * 0.48, -0.12 - i * 0.1, 0.4], [0, q * 0.4, q * (0.12 - i * 0.24)]))]), t(Kugel(0.07, 0), 0x8f2140, [0, -0.06, 0.56], [0, 0, 0], [1.4, 0.9, 0.7])); c.glanz(knopf(-1), knopf(1)); }, [0, 1.62, 0.1], (o, T) => { o.rotation.set(0.04, Math.sin(T * 0.9) * 0.3, Math.sin(T * 1.4) * 0.13); });
    b.dreht(c => c.matt(faden([[0, 0, 0], [0.32, 0.1, 0.02], [0.5, 0.5, 0], [0.34, 0.92, 0], [0.52, 1.26, 0.05]], 0.085, F[0], 14), t(Kugel(0.11, 0), 0xffe9ee, [0.53, 1.28, 0.05])), [0.42, 0.3, -0.25], (o, T) => { o.rotation.set(0, Math.sin(T * 1.8) * 0.3, Math.sin(T * 1.8 + 0.6) * 0.14 - 0.04); });
    b.dreht(c => c.matt(knaeuel(0.24, [0x7ff0e4, 0x22b3b0, 0x0f7f86])), [-0.72, 0.36, 0.5], (o, T) => { const x = Math.sin(T * 1.5); o.position.x = -0.62 - x * 0.2; o.rotation.z = x * 1.2; });
  },
};
