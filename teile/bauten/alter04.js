// Zeitalter 4, Grüner Planet: Wald, Bauernhof, Stadion, Achterbahn.
// Jeder Bau ist eine Funktion (b, s): b ist der Bausatz, s die Ausbaustufe 1 bis 10. Maße: siehe bauten.js
import { THREE, z, neueSaat, V, PI, t, Kiste, Kugel, Rohr, Kegel, Dreh, Dreiecke, bewege } from '../bausteine.js';
import { kasten } from '../grundlagen.js';
import { AN, richtung } from '../bausatz.js';
import { klemm, weich } from '../huhn.js';

const ROT = 0xe8344e, GELB = 0xffc928, WEISS = 0xf4f6ff, ORANGE = 0xff7a2f, DUNKEL = 0x3a3478, BLAU = 0x2f7bff, TUERKIS = 0x22c3b6, AUGE = 0x1b1740, ROSA = 0xff6fb0;
const kreis = (n, r, f, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * 6.283; return f(Math.cos(a) * r, Math.sin(a) * r, a, i); }).flat();
// Sparsame Formen: Rohr ohne Deckel, Tüte ohne Boden, Kugel mit 42 Dreiecken, flache Scheibe, Kugelkappe mit Blick nach +z
const offen = (a, b, h, n = 5, k = 1) => new THREE.CylinderGeometry(a, b, h, n, k, true), tuete = (r, h, n = 6) => new THREE.ConeGeometry(r, h, n, 1, true), ball = (r, n = 7, m = 4) => new THREE.SphereGeometry(r, n, m), scheibe = (r, n = 8) => new THREE.CircleGeometry(r, n), kappe = (r, w, n = 8, m = 2) => new THREE.SphereGeometry(r, n, m, 0, 6.2832, 0, w).rotateX(PI / 2);
// Stange von a nach b, am Ende mit Halbmesser r2
const stab = (a, b, r, f, n = 5, r2 = r) => { const d = V(...b).sub(V(...a)); return t(offen(r2, r, d.length(), n).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())), f, a.map((x, i) => (x + b[i]) / 2)); };
// Augenpaar mit Blick nach +z, hoch: wie weit es nach oben schaut
const augen = (x, y, w, r, hoch = 0.3, n = 8) => [-1, 1].flatMap(q => [t(kappe(r, 1.45, n, 2), 0xffffff, [q * x, y, w], [-hoch, q * 0.15, 0]), t(kappe(r * 1.07, 0.7, n, 1), AUGE, [q * x, y, w], [-hoch - 0.08, -q * 0.12, 0])]);
// Teile eines Baus gemeinsam versetzen, drehen und verkleinern. Alles Bewegliche darin hängt an einem gemeinsamen Drehpunkt
const versetzt = (b, ort, dreh, gross, bau) => {
  const l = [], fest = k => (...x) => b[k](bewege(x.flat(4).filter(Boolean), ort, dreh, gross));
  bau({ matt: fest('matt'), glanz: fest('glanz'), licht: fest('licht'), glas: fest('glas'), dreht: (...x) => { l.push(x); }, kreist: (...x) => { b.kreist(...x); } });
  if (l.length) b.dreht(c => l.forEach(x => c.dreht(...x)), ort, o => { o.rotation.set(dreh[0], dreh[1], dreh[2]); o.scale.setScalar(gross); });
};
// Der Planet dreht sich zum Bauplatz hin, dabei liegt der Bau im Bild schräg am Hang (PLATZ in bauten.js). richte dreht seinen Grundriss so,
// dass er zur Kamera passt, und rückt ihn um [x, u] über die Planetenkugel von den Nachbarn weg
const richte = (grad, bau, [x, u] = [0, 0]) => (b, s) => { neueSaat(31); const Q = () => new THREE.Quaternion(), q = Q().setFromAxisAngle(V(0, 1, 0), grad * PI / 180), o = V(x, 0, u).applyQuaternion(q), e = new THREE.Euler().setFromQuaternion(Q().setFromUnitVectors(V(0, 1, 0), V(o.x, 3, o.z).normalize()).multiply(q)); versetzt(b, [o.x, -(x * x + u * u) / 6, o.z], [e.x, e.y, e.z], 1, c => bau(c, s)); };
// Der Boden fällt nach außen ab, der Planet ist rund. huegel: gewölbte Fläche mit Rand, der im Boden steckt
const hang = (x, w, hoch = 0.14) => hoch - (x * x + w * w) / 5.5;
const huegel = (rx, rz, f, hoch = 0.14, cx = 0, cz = 0, n = 18) => { const g = new THREE.LatheGeometry([[1.07, 1], [1, 0], [0.55, 0], [0, 0]].map(q => new THREE.Vector2(...q)), n), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = cx + p.getX(i) * rx, w = cz + p.getZ(i) * rz; p.setXYZ(i, x, Math.max(-0.3, hang(x, w, hoch) - p.getY(i) * 0.25), w); } return t(g, f); };
// Figur auf den Boden stellen: ort [x, z], Blickrichtung, neig: im Bild nach oben lehnen, gross
const stell = (teile, [x, w], dreh = 0, neig = 0, gross = 1) => bewege(teile.flat(4), [x, hang(x, w), w], [-neig, dreh, 0], gross);
// Was den Planeten umkreist, hängt neben dem Bauplatz (Bauwerk in planet.js): So weiß es, wo der Bau gerade steht
const platz = o => o.parent?.children[0] ?? o;
// Lage eines Rings um den Planeten: achse als [Länge, Breite], oben ist die Richtung bei Winkel 0
const ringlage = (achse, oben = [0, 1, 0]) => { const n = richtung(achse), u = V(...oben).addScaledVector(n, -n.dot(V(...oben))).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(u, V(0, 0, 0).crossVectors(n, u), n)); };

// ---------- Wald ----------
const MOOS = 0x3f9a58, HERBSTBODEN = 0xf0a030, BORKE = 0x8a5230, STAMM = 0xd59656, TANNE = [0x146b5e, 0x1f9172, 0x3cc088], LAERCHE = [0xe2761a, 0xf79a22, 0xffc640];
// Laubfarben als [unten, oben]: im Sommer grün, im Herbst vor allem rot
const SOMMER = [[0x7cc93a, 0xb0e858], [0x5dbb48, 0x92dd62], [0xa3d435, 0xd2f070]], HERBST = [[0xcf2433, 0xff4f45], [0xd8331f, 0xff6a3a], [0xf7a81a, 0xffd94f], [0xc01f4a, 0xf0435f], [0xf0701c, 0xffa03a]];
const kegelbaum = (h, n, f, y0 = 0) => [[0.32, 0.46, 0.4], [0.25, 0.4, 0.62], [0.175, 0.34, 0.83]].map(([r, k, y], i) => t(tuete(r * h, k * h, n), f[i], [0, y0 + y * h, 0], [0, i * 0.5, 0]));
const tanne = (h, n = 6, f = TANNE) => [t(offen(h * 0.05, h * 0.07, h * 0.3, 5), BORKE, [0, h * 0.12, 0]), ...kegelbaum(h, n, f)];
const laubbaum = (h, r, [f, f2]) => [t(offen(r * 0.2, r * 0.3, h * 0.6, 5), BORKE, [0, h * 0.24, 0]), t(ball(r, 7, 4), m => m.y > h - r * 0.95 ? f2 : f, [0, h - r * 1.05, 0], [0, h * 9, 0], [1, 1.1, 1])];
// Zunge einer Flamme: unten hell, oben rot
const zunge = (r, h, x = 0, w = 0) => t(Dreh([[0.02, 0], [r, h * 0.28], [r * 0.66, h * 0.6], [0, h]], 6), m => m.y < h * 0.3 ? 0xfff07a : m.y < h * 0.6 ? 0xffb32e : 0xff5a1f, [x, 0, w], [0, w * 9, 0]);
// Hirsch mit Blick nach +z, der Kopf ist ein eigenes Teil
const FELL = 0xb4662e, CREME = 0xffe9c4;
const hirsch = [t(ball(0.19, 8, 5), m => m.y < 0.43 ? CREME : FELL, [0, 0.52, -0.06], [0, 0, 0], [0.92, 0.95, 1.6]), stab([0, 0.55, 0.14], [0, 0.9, 0.27], 0.13, FELL, 7, 0.09), t(ball(0.12, 6, 4), CREME, [0, 0.6, 0.22], [0, 0, 0], [0.95, 1.25, 0.8]), t(Kegel(0.05, 0.14, 5), CREME, [0, 0.6, -0.37], [-0.9, 0, 0]), ...[[-1, 0.13], [1, 0.13], [-1, -0.24], [1, -0.24]].flatMap(([q, w]) => [stab([q * 0.1, 0.45, w], [q * 0.11, 0.1, w + 0.02], 0.05, 0x9c5524, 5, 0.034), stab([q * 0.11, 0.1, w + 0.02], [q * 0.11, 0, w + 0.03], 0.036, 0x4a2c22, 5, 0.045)])];
const hirschkopf = [t(ball(0.125, 8, 5), FELL, [0, 0.04, 0.03], [0, 0, 0], [0.95, 1, 1.1]), t(ball(0.085, 6, 4), CREME, [0, -0.02, 0.15], [0, 0, 0], [0.95, 0.85, 1.25]), t(Kugel(0.036, 0), 0x3a2430, [0, 0.02, 0.255]), ...augen(0.066, 0.075, 0.09, 0.047), ...[-1, 1].flatMap(q => [t(Kegel(0.05, 0.17, 4), FELL, [q * 0.17, 0.12, -0.01], [0, 0, -q * 1.25], [1, 1, 0.5]), stab([q * 0.05, 0.13, 0], [q * 0.2, 0.33, -0.03], 0.038, CREME, 5, 0.034), stab([q * 0.2, 0.33, -0.03], [q * 0.17, 0.62, 0.02], 0.034, CREME, 5, 0.014), stab([q * 0.2, 0.33, -0.03], [q * 0.36, 0.48, 0.02], 0.032, CREME, 4, 0.012), stab([q * 0.19, 0.46, -0.01], [q * 0.31, 0.62, 0.04], 0.028, CREME, 4, 0.012)])];
// Blockhaus mit Giebel nach +z: drei Lagen dicke Stämme, blaues Dach
const blockhaus = [...[0, 1, 2].map(i => t(kasten(i % 2 ? 0.5 : 0.56, 0.11, i % 2 ? 0.56 : 0.5), i % 2 ? 0xb5713e : 0x91542e, [0, 0.055 + i * 0.11, 0])), ...[-1, 1].map(q => t(Dreiecke([[[-0.26, 0.33, q * 0.25], [0.26, 0.33, q * 0.25], [0, 0.6, q * 0.25]]]), 0xd59a5e)), ...[-1, 1].flatMap(q => [t(kasten(0.48, 0.06, 0.66), q > 0 ? 0x2f9bff : 0x2487ea, [q * 0.16, 0.47, 0], [0, 0, -q * 0.79]), t(kasten(0.48, 0.075, 0.05), WEISS, [q * 0.16, 0.475, 0.335], [0, 0, -q * 0.79])]), t(kasten(0.12, 0.34, 0.12), 0xd9d3e6, [-0.19, 0.6, -0.14]), t(kasten(0.17, 0.24, 0.04), ROT, [0, 0.12, 0.275])];
const hausfenster = [-1, 1].map(q => t(kasten(0.11, 0.12, 0.03), 0xffe85a, [q * 0.18, 0.18, 0.275]));
// Eule mit Blick nach +z, Augen wie Lampen
const EULE = 0x8f5ff0, eule = [t(ball(0.23, 9, 6), m => m.z > 0.09 ? CREME : EULE, [0, 0.25, 0], [0, 0.35, 0], [1, 1.15, 0.95]), ...[-1, 1].flatMap(q => [t(ball(0.12, 6, 4), 0x6440c8, [q * 0.22, 0.25, -0.02], [0, 0, q * 0.2], [0.5, 1.6, 1.15]), t(kasten(0.11, 0.05, 0.12), ORANGE, [q * 0.09, 0, 0.14])])];
const eulenkopf = [t(ball(0.25, 9, 6), EULE, [0, 0.15, 0], [0, 0.35, 0], [1.2, 0.88, 0.95]), ...[-1, 1].flatMap(q => [t(Kegel(0.09, 0.24, 4), 0x6440c8, [q * 0.2, 0.36, 0], [0, 0, -q * 0.45]), t(kappe(0.17, 1.15, 10, 1), CREME, [q * 0.135, 0.16, 0.12], [-0.1, q * 0.14, 0])]), t(Kegel(0.05, 0.13, 4), ORANGE, [0, 0.07, 0.29], [2.3, 0, 0])];
const eulenaugen = [-1, 1].map(q => t(kappe(0.14, 1.1, 10, 1), 0xfff02e, [q * 0.137, 0.16, 0.165], [-0.1, q * 0.14, 0])), pupillen = [-1, 1].map(q => t(kappe(0.146, 0.5, 8, 1), AUGE, [q * 0.13, 0.16, 0.168], [-0.1, 0, 0]));
// Mammutbaum: dicker rostroter Stamm, oben eine spitze Krone aus Wolken
const mammut = (h, a) => [t(offen(0.1, 0.2, h * 0.92, 8), 0xcf6238, [0, h * 0.46, 0]), t(tuete(0.34, 0.55, 8), 0xa94a28, [0, 0.2, 0]), ...[[0.66, 0.36, 0.1], [0.82, 0.3, -0.07], [0.95, 0.2, 0.03]].map(([y, r, x], i) => t(ball(r, 8, 4), m => m.y > y * h ? 0x4cc774 : 0x228a4e, [Math.cos(a + i * 2) * x, y * h, Math.sin(a + i * 2) * x], [0, i, 0], [1, 0.74, 1]))];
// Baum mit Gesicht, Blick nach +z: dicker Stamm mit Astnase und breitem Lachen, darüber die Krone
const gesichtsbaum = [t(Dreh([[0.46, -0.08], [0.31, 0.12], [0.27, 0.45], [0.31, 0.85], [0.2, 1.2]], 10), STAMM), ...kreis(5, 0.36, (x, w, a) => t(Kegel(0.1, 0.36, 5), BORKE, [x, 0.02, w], [Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2]), 0.3),
  ...[[0, 1.78, -0.1, 0.42, 2], [-0.36, 1.42, -0.08, 0.36, 4], [0.36, 1.44, -0.08, 0.36, 0]].map(([x, y, w, r, i]) => t(ball(r, 8, 5), m => m.y > y ? HERBST[i][1] : HERBST[i][0], [x, y, w], [0, x * 5, 0])),
  t(ball(0.1, 7, 4), 0xe8743a, [0, 0.67, 0.31]),
  ...[-1, 1].map(q => t(kasten(0.22, 0.06, 0.06), 0x6b3a20, [q * 0.15, 1.04, 0.27], [0, 0, -q * 0.22])), t(kappe(0.21, 1.25, 10, 1), 0x5a1a35, [0, 0.4, 0.13], [0, 0, 0], [1.1, 0.72, 1]), t(kappe(0.13, 1.1, 7, 1), 0xff6f80, [0, 0.32, 0.22], [0, 0, 0], [1, 0.45, 1])];
// Baum, der spazieren geht: Gesicht in der Krone, die Beine sind eigene Teile
const bein = q => [stab([q * 0.07, 0.4, 0], [q * 0.13, 0.08, 0.02], 0.065, 0x7a4526, 4, 0.055), t(kasten(0.2, 0.09, 0.17), 0x5e331f, [q * 0.14 + 0.03, 0.045, 0.04])];
const wanderer = i => { const [f, f2] = [HERBST[0], HERBST[2], TANNE, HERBST[4], HERBST[3]][i % 5], nadel = i % 5 === 2, y = nadel ? 0.7 : 0.94, w = nadel ? 0.25 : 0.33; return [t(offen(0.1, 0.13, 0.36, 5), BORKE, [0, 0.45, 0]), ...(nadel ? kegelbaum(1, 7, TANNE, 0.28) : [t(ball(0.37, 8, 5), m => m.y > 0.98 ? f2 : f, [0, 0.88, 0], [0, 0.39, 0], [1.08, 1, 0.9])]), ...[-1, 1].flatMap(q => [stab([q * 0.08, 0.5, 0], [q * 0.4, 0.5, 0.12], 0.04, 0x7a4526, 4, 0.03), t(scheibe(0.115, 8), 0xffffff, [q * 0.125, y, w], [-0.12, q * 0.2, 0]), t(scheibe(0.062, 6), AUGE, [q * 0.11, y, w + 0.014], [-0.12, q * 0.2, 0])]), t(new THREE.CircleGeometry(0.1, 5, PI, PI), 0x3a1530, [0, y - 0.13, w + 0.03], [0.1, 0, 0])]; };

export const Wald = richte(-61, (b, s) => {
  const herbst = s >= 5, riesen = s >= 8, gross = s >= 9, zieht = s >= 10, FARBEN = herbst ? HERBST : SOMMER, BLICK = 1.45, wind = riesen ? 0.03 : 0.055;
  const rx = s < 2 ? 0.55 : s < 4 ? 0.8 : riesen ? 0.98 : 0.9, rz = s < 2 ? 0.76 : s < 4 ? 0.94 : riesen ? 1.08 : 1.02;
  // 5 Rote Herbstblätter: Auch der Boden liegt voller Laub
  b.matt(huegel(rx, rz, herbst ? HERBSTBODEN : MOOS));
  // 1 Drei große Tannen, 2 dazu siebzehn kleinere Bäume. In der Mitte bleibt eine Schneise, dort fährt der Rover hindurch
  const T3 = s < 2 ? [[-0.1, 0.02, 1.35], [0.08, -0.47, 1.08], [0.1, 0.48, 0.98]] : gross ? [[-0.12, -0.9, 1.05], [0.75, -0.86, 0.8], [-0.08, 1.06, 0.8]] : riesen ? [[-0.36, -0.14, 1.2], [0.24, -0.9, 0.9], [-0.08, 1.06, 0.8]] : [[-0.3, -0.3, 1.35], [-0.1, -0.76, 1.1], [-0.3, 0.74, 1.05]];
  const F = [0.6, -0.13], H = gross ? [0.72, -0.5] : [0.65, -0.55], B = [0.3, 0.84], O = [-0.3, 0.7], G = [-0.3, -0.34], M = gross ? [[-0.95, 0.68, 2.2, 2], [-0.6, 0.95, 1.85, 0], [0.36, -0.98, 1.75, 4]] : [[-0.66, -0.24, 2.3, 2], [-0.6, 0.95, 1.95, 0], [-0.5, -0.62, 1.95, 4]];
  const baeume = T3.map(([x, w, h]) => ({ x, w, l: tanne(h, 8) }));
  if (s >= 2) {
    // Wo etwas Wichtiges steht oder wo Bäume es verdecken würden, bleibt frei: [x, z, Abstand, Schneise davor]. Die Bäume stehen so weit auseinander, wie es geht
    const frei = [...T3.map(q => [q[0], q[1], 0.22]), ...(s >= 3 ? [[...F, 0.3, 1]] : []), ...(s >= 4 ? [[...H, gross ? 0.27 : 0.31, 1]] : []), ...(s >= 6 ? [[...B, 0.4, 1]] : []), ...(s >= 7 ? [[...O, 0.24, 1]] : []), ...(riesen ? M.map(q => [q[0], q[1], 0.24]) : []), ...(gross ? [[...G, 0.36, 1]] : [])], l = [], wahl = T3.map(q => [q[0], q[1]]);
    for (let r = 0; r < 21; r++) for (let k = -10; k <= 10; k++) { const w = -1 + r * 0.1, x = k * 0.1 + (r % 2 ? 0.05 : 0); if ((x / (rx - 0.08)) ** 2 + (w / (rz - 0.08)) ** 2 > 1 || (w > 0.02 && w < 0.52) || frei.some(([a, c, q, vorne]) => Math.hypot(x - a, w - c) < q || (vorne && x > a && Math.abs(w - c) < q))) continue; l.push([x, w]); }
    for (let i = 0; i < 17; i++) {
      let k = 0, d = -1; l.forEach(([x, w], j) => { const e = Math.min(...wahl.map(q => Math.hypot(q[0] - x, q[1] - w))); if (e > d) { d = e; k = j; } });
      const [[x, w]] = l.splice(k, 1), h = 0.6 - x * 0.3 + z() * 0.1; wahl.push([x, w]); baeume.push({ x, w, l: i % 3 === 1 ? tanne(h * 1.15, 6, herbst ? LAERCHE : TANNE) : laubbaum(h, 0.155 + z() * 0.03, FARBEN[i % FARBEN.length]) });
    }
  }
  // 8 Mammutbäume
  if (riesen) baeume.push(...M.map(([x, w, h, a]) => ({ x, w, l: mammut(h, a) })));
  // Drei Reihen wiegen sich um ihre eigene Bodenlinie, der Wind läuft durch. Am Ende hüpfen sie mit
  const reihen = [[], [], []]; for (const q of baeume) reihen[q.w < -0.33 ? 0 : q.w < 0.24 ? 1 : 2].push(q);
  for (const [k, l] of reihen.entries()) if (l.length) { const w0 = l.reduce((a, q) => a + q.w, 0) / l.length; b.dreht(c => c.matt(l.map(q => bewege(q.l, [q.x, hang(q.x, q.w) - 0.02, q.w - w0], [0, q.x * 9, 0]))), [0, 0, w0], (o, T) => { o.rotation.set(Math.sin(T * 1.5 + k * 1.3) * wind + Math.sin(T * 2.7 + k) * 0.012, 0, Math.sin(T * 1.1 + k * 0.8) * 0.03); if (zieht) o.position.y = Math.abs(Math.sin(T * 2.6 + k * 0.9)) * 0.06; }); }
  // 3 Lagerfeuer auf einer Lichtung
  if (s >= 3) {
    const y = hang(...F); b.matt(huegel(0.3, 0.3, 0xf3dca4, 0.155, ...F, 12), kreis(7, 0.21, (x, w, a) => t(new THREE.OctahedronGeometry(0.075), 0xaab2cc, [F[0] + x, y + 0.03, F[1] + w], [a, a, 0])), [0.4, 1.45, 2.5].map(a => stab([F[0] - Math.cos(a) * 0.19, y + 0.03, F[1] - Math.sin(a) * 0.19], [F[0] + Math.cos(a) * 0.15, y + 0.15, F[1] + Math.sin(a) * 0.15], 0.045, 0x7a4526)));
    b.dreht(c => c.licht(zunge(0.17, 0.72), zunge(0.11, 0.46, 0.03, 0.13), zunge(0.11, 0.42, 0.03, -0.13), zunge(0.09, 0.32, 0.14, 0)), [F[0], y + 0.04, F[1]], (o, T) => { const f = Math.sin(T * 11) * 0.5 + Math.sin(T * 17.3) * 0.5; o.scale.set(1 - f * 0.07, 1 + f * 0.13, 1 - f * 0.07); o.rotation.set(-0.16 + Math.sin(T * 5) * 0.04, 0, Math.sin(T * 7) * 0.05); });
  }
  // 4 Großer Hirsch, er schaut sich um
  if (s >= 4) b.dreht(c => { c.matt(hirsch); c.dreht(k => k.matt(hirschkopf), [0, 0.92, 0.29], (o, T) => { o.rotation.set(Math.sin(T * 0.9) * 0.07 - 0.12, Math.sin(T * 0.55) * 0.3 + 0.25, Math.sin(T * 0.8) * 0.06); }); }, [H[0], hang(...H) - 0.01, H[1]], o => { o.rotation.set(-0.26, BLICK - 0.7, 0); o.scale.setScalar(gross ? 0.92 : 1.12); });
  // 5 Laub am Boden, Blätter fallen
  if (herbst) {
    b.matt([[0.7, 0.45, 0.14, 0], [0.84, 0.1, 0.11, 2]].map(([x, w, r, i]) => t(Kugel(r, 0), HERBST[i][1], [x, hang(x, w) + 0.01, w], [0, i, 0], [1.2, 0.5, 1])));
    for (const j of [0, 1]) b.dreht(c => c.matt(kreis(7, s < 7 ? 0.66 : 0.5, (x, w, a, i) => t(new THREE.PlaneGeometry(0.17, 0.12), HERBST[(i + j) % 5][1], [x * (0.5 + (i % 3) * 0.28), (i * 5 % 7) * 0.1, w * (0.5 + (i % 3) * 0.28)], [a, i, a * 2]))), s < 7 ? [0, 0, 0] : [0.35, 0, 0.35], (o, T) => { const k = (T * 0.16 + j * 0.5) % 1; o.position.y = 1.25 - k * 1.2; o.rotation.y = T * 0.5 + j * 2; o.scale.setScalar(klemm(Math.min(k * 6, (1 - k) * 6), 0.001, 1)); });
  }
  // 6 Blockhaus mit Rauch
  if (s >= 6) {
    const DA = [B, BLICK - 0.4, 0.2, 1.12]; b.matt(stell(blockhaus, ...DA)); b.licht(stell(hausfenster, ...DA));
    b.dreht(c => c.dreht(k => k.matt([[0, 0, 0, 0.06], [0.04, 0.13, 0, 0.08], [0, 0.29, 0.02, 0.1]].map(([x, y, w, r]) => t(Kugel(r, 0), 0xf3f0fb, [x, y, w]))), [-0.19, 0.8, -0.14], (o, T) => { const f = T * 0.4 % 1; o.position.y = 0.8 + f * 0.16; o.scale.setScalar(0.72 + 0.4 * f); }), [B[0], hang(...B), B[1]], o => { o.rotation.set(-DA[2], DA[1], 0); o.scale.setScalar(DA[3]); });
  }
  // 7 Eule auf einem Baumstumpf: Sie dreht den Kopf und zwinkert, ihre Augen leuchten
  if (s >= 7) {
    const y = hang(...O), hoch = 0.62; b.matt(t(offen(0.15, 0.2, hoch + 0.1, 8), 0x8f5430, [O[0], y + hoch / 2 - 0.05, O[1]]), t(scheibe(0.15, 8), 0xe9bd84, [O[0], y + hoch, O[1]], [-PI / 2, 0, 0]));
    b.dreht(c => c.dreht(e => {
      e.matt(eule); e.dreht(k => { k.matt(eulenkopf); k.dreht(q => { q.licht(eulenaugen); q.matt(pupillen); }, [0, 0.16, 0], (o, T) => { o.scale.y = T % 3.7 < 0.16 ? 0.12 : 1; }); }, [0, 0.46, 0], (o, T) => { o.rotation.set(-0.3, Math.sin(T * 0.8) * 0.5, Math.sin(T * 0.53) * 0.2); });
    }, [0, 0, 0], (o, T) => { o.rotation.x = -0.12; o.scale.set(1.15, 1.15 + Math.sin(T * 2.2) * 0.03, 1.15); }), [O[0], y + hoch, O[1]], o => { o.rotation.set(-0.2, BLICK - 0.15, 0); });
  }
  // 9 Baum mit Gesicht: Er winkt mit den Ästen und zwinkert
  if (gross) { const y = hang(...G) - 0.02; b.dreht(c => c.dreht(e => {
    e.matt(gesichtsbaum); e.dreht(k => k.matt(augen(0.14, 0, 0, 0.14, 0.15, 9)), [0, 0.86, 0.2], (o, T) => { o.scale.y = T % 4.3 < 0.16 ? 0.12 : 1; });
    e.dreht(k => k.matt([-1, 1].map(q => [stab([q * 0.22, 0, 0], [q * 0.56, 0.1, 0.1], 0.075, BORKE, 5, 0.055), stab([q * 0.56, 0.1, 0.1], [q * 0.72, 0.34, 0.14], 0.055, BORKE, 5, 0.03), t(ball(0.15, 6, 4), 0xffd23f, [q * 0.75, 0.42, 0.14])])), [0, 0.55, 0.04], (o, T) => { o.rotation.z = Math.sin(T * 2.4) * 0.2; });
  }, [0, 0, 0], (o, T) => { o.rotation.set(-0.16, 0, Math.sin(T * 1.2) * 0.05); }), [G[0], y, G[1]], (o, T) => { o.rotation.set(-0.27, BLICK, 0); o.scale.setScalar(1.15); if (zieht) o.position.y = y + Math.abs(Math.sin(T * 2.6)) * 0.05; }); }
  // 10 Wald geht spazieren: Acht Bäume laufen auf ihren Wurzeln um den ganzen Planeten
  if (zieht) {
    const N = 8, a = ringlage([-15, 0]), g = ringlage([-30, 15]), R = 3.04, G2 = 1.6, lauf = T => -(T - AN) * 0.09, tritt = T => Math.sin(T * 5.2);
    b.kreist(c => {
      for (const q of [-1, 1]) c.dreht(k => k.matt(Array.from({ length: N }, (_, i) => { const w = i / N * 2 * PI; return bewege(bein(q), [Math.cos(w) * R, Math.sin(w) * R, 0], [0, 0, w - PI / 2], G2); })), [0, 0, 0], (o, T) => { o.rotation.z = lauf(T) + tritt(T) * q * 0.04; });
      for (let i = 0; i < N; i++) c.dreht(k => k.matt(bewege(wanderer(i), [0, 0, 0], [0, 0.3, 0], G2)), [0, 0, 0], (o, T) => { const w = i / N * 2 * PI + lauf(T), h = Math.abs(Math.cos(T * 5.2)) * 0.05; o.position.set(Math.cos(w) * (R + h), Math.sin(w) * (R + h), 0); o.rotation.z = w - PI / 2 + tritt(T) * 0.13; });
    }, o => { o.quaternion.copy(platz(o).position.z > 0 ? a : g); });
  }
}, [-0.12, 0]);

// ---------- Bauernhof ----------
const WIESE = 0x5db843, STROH = 0xffdc6e, SCHWEIN = 0xff93bb, SCHLAMM = 0x7a4a2c;
// Scheune mit Mansarddach, Giebel nach +z
const scheune = [t(kasten(0.6, 0.36, 0.66), ROT, [0, 0.18, 0]), ...[-0.33, 0.33].map(w => t(Dreiecke([[[-0.3, 0.36, w], [0.3, 0.36, w], [0.21, 0.58, w]], [[-0.3, 0.36, w], [0.21, 0.58, w], [-0.21, 0.58, w]], [[-0.21, 0.58, w], [0.21, 0.58, w], [0, 0.7, w]]]), ROT)),
  ...[-1, 1].flatMap(q => [[0.268, 0.455, 0.29, 1.2], [0.112, 0.648, 0.27, 0.52]].flatMap(([x, y, l, a], i) => [t(kasten(l, 0.04, 0.76), i ? 0xd52a44 : 0xb51f38, [q * x, y, 0], [0, 0, -q * a]), t(kasten(l, 0.055, 0.035), WEISS, [q * x, y, 0.385], [0, 0, -q * a])])),
  t(kasten(0.07, 0.05, 0.8), WEISS, [0, 0.722, 0]), ...[-1, 1].map(q => t(kasten(0.035, 0.34, 0.035), WEISS, [q * 0.29, 0.17, 0.325])),
  t(kasten(0.28, 0.27, 0.02), 0xa31a30, [0, 0.135, 0.335]), t(kasten(0.32, 0.03, 0.03), WEISS, [0, 0.28, 0.34]), ...[-1, 1].flatMap(q => [t(kasten(0.03, 0.27, 0.03), WEISS, [q * 0.145, 0.135, 0.34]), t(kasten(0.36, 0.03, 0.02), WEISS, [0, 0.135, 0.348], [0, 0, q * 0.75])]), t(kasten(0.17, 0.13, 0.02), 0x5a1424, [0, 0.46, 0.335]), t(kasten(0.2, 0.06, 0.07), STROH, [0, 0.42, 0.36])];
// Kuh mit Blick nach +z, 0,34 hoch, der Kopf hängt am Hals
const kuh = i => [t(ball(0.12, 8, 5), m => Math.sin(m.x * 19 + i * 2.1) + Math.sin(m.z * 23 + i * 1.3) > 0.8 ? 0x2b2540 : 0xffffff, [0, 0.22, 0], [0, 0, 0], [0.9, 0.88, 1.45]), ...[[-1, 0.11], [1, 0.11], [-1, -0.11], [1, -0.11]].map(([q, w]) => t(offen(0.03, 0.026, 0.17, 4), w > 0 ? 0xffffff : 0x2b2540, [q * 0.06, 0.08, w])), stab([0, 0.27, -0.16], [0.03, 0.12, -0.2], 0.012, 0x2b2540, 4)];
const kuhkopf = [t(ball(0.078, 7, 4), m => m.x > 0.02 && m.y > 0 ? 0x2b2540 : 0xffffff, [0, 0.01, 0.04], [0, 0, 0], [1, 1, 1.05]), t(ball(0.06, 6, 4), 0xffa9be, [0, -0.03, 0.105], [0, 0, 0], [1.1, 0.75, 0.9]), ...[-1, 1].flatMap(q => [t(scheibe(0.034, 7), 0xffffff, [q * 0.042, 0.038, 0.108], [-0.35, q * 0.35, 0]), t(scheibe(0.02, 6), AUGE, [q * 0.044, 0.038, 0.113], [-0.35, q * 0.35, 0]), t(tuete(0.028, 0.09, 4), 0x2b2540, [q * 0.1, 0.055, 0.02], [0, 0, -q * 1.35]), t(tuete(0.017, 0.065, 4), 0xffe9c4, [q * 0.045, 0.1, 0.03], [0, 0, -q * 0.4])])];
const kueki = (f = 0xffd84a) => [t(ball(0.1, 6, 4), f, [0, 0.09, 0]), t(ball(0.085, 7, 4), 0xffdf5e, [0, 0.23, 0.01]), t(tuete(0.03, 0.07, 4), ORANGE, [0, 0.215, 0.11], [PI / 2, 0, 0]), ...[-1, 1].map(q => t(new THREE.OctahedronGeometry(0.022), AUGE, [q * 0.042, 0.25, 0.078]))];
// Trecker mit Blick nach +z
const trecker = [t(Kiste(0.15, 0.14, 0.26, 0.05), BLAU, [0, 0.19, 0.12]), t(Kiste(0.21, 0.13, 0.18, 0.05), 0x2467e0, [0, 0.17, -0.08]), t(kasten(0.13, 0.06, 0.02), WEISS, [0, 0.2, 0.255]), stab([0.045, 0.24, 0.18], [0.045, 0.42, 0.18], 0.02, DUNKEL, 5), ...bewege([...kueki(), t(tuete(0.13, 0.05, 8), 0xffe9a8, [0, 0.31, 0]), t(tuete(0.07, 0.12, 7), 0xffe9a8, [0, 0.36, 0]), t(offen(0.062, 0.072, 0.03, 7), ROT, [0, 0.325, 0])], [0, 0.23, -0.05], [0, 0, 0], 1.05), ...[-1, 1].flatMap(q => [t(Rohr(0.14, 0.14, 0.08, 9), 0x2b2540, [q * 0.14, 0.14, -0.1], [0, 0, PI / 2]), t(Rohr(0.075, 0.065, 0.1, 7), ORANGE, [q * 0.14, 0.14, -0.1], [0, 0, PI / 2]), t(Rohr(0.085, 0.085, 0.06, 8), 0x2b2540, [q * 0.11, 0.085, 0.17], [0, 0, PI / 2]), t(Rohr(0.045, 0.04, 0.075, 6), ORANGE, [q * 0.11, 0.085, 0.17], [0, 0, PI / 2])])];
// Sonnenblume, die Blüte schaut nach +z und etwas nach oben
const sonnenblume = (h, r) => [stab([0, 0, 0], [0, h, 0], 0.022, 0x2f9a45, 4), t(new THREE.OctahedronGeometry(0.09), 0x3fb552, [0.07, h * 0.45, 0], [0, 0, 0.5], [1, 0.3, 0.6]), ...bewege([t(Dreiecke(kreis(10, 1, (x, y, a) => [[[Math.cos(a - 0.36) * r * 0.62, Math.sin(a - 0.36) * r * 0.62, 0], [Math.cos(a + 0.36) * r * 0.62, Math.sin(a + 0.36) * r * 0.62, 0], [x * r * 1.15, y * r * 1.15, 0.02]]])), 0xffd21f), t(scheibe(r * 0.72, 10), 0xffb800, [0, 0, 0.004]), t(kappe(r * 0.5, 1.2, 8, 1), 0x6b3a20, [0, 0, -0.01])], [0, h, 0.03], [-0.65, 0, 0])];
const schwein = [t(ball(0.12, 8, 5), SCHWEIN, [0, 0, 0], [0, 0, 0], [1, 0.95, 1.25]), t(Rohr(0.045, 0.05, 0.06, 7), 0xff6f9f, [0, 0.0, 0.165], [PI / 2, 0, 0]), ...[-1, 1].flatMap(q => [t(scheibe(0.034, 7), 0xffffff, [q * 0.055, 0.065, 0.128], [-0.45, q * 0.35, 0]), t(scheibe(0.02, 6), AUGE, [q * 0.056, 0.066, 0.133], [-0.45, q * 0.35, 0]), t(tuete(0.04, 0.08, 4), 0xff6f9f, [q * 0.075, 0.13, 0.06], [0.3, 0, -q * 0.35]), t(offen(0.022, 0.026, 0.1, 4), SCHLAMM, [q * 0.06, -0.12, 0.07]), t(offen(0.022, 0.026, 0.1, 4), SCHLAMM, [q * 0.06, -0.12, -0.08])])];
const silo = (h, f) => [t(offen(0.13, 0.13, h, 10), 0xe9ecf8, [0, h / 2, 0]), ...[0.25, 0.55, 0.85].map(y => t(offen(0.138, 0.138, 0.09, 10), f, [0, y * h, 0])), t(new THREE.SphereGeometry(0.14, 10, 3, 0, 6.2832, 0, 1.57), f, [0, h, 0])];
const ballen = (x, w, dreh, f) => bewege([t(kasten(0.5, 0.23, 0.25), f, [0, 0.115, 0]), ...[-1, 1].map(q => t(kasten(0.035, 0.24, 0.26), ROT, [q * 0.13, 0.115, 0]))], [x, 0, w], [0, dreh, 0]);
// Riesenhahn mit Blick nach +z: Rumpf mit goldenem Kragen und Sichelfedern, dazu Kopf und Flügel als eigene Teile
const sichel = (l, k, b, f, dreh) => { const p = i => [Math.sin(i * k) * l * 1.15, (1 - Math.cos(i * k)) * l], n = 5, B = i => b * Math.sin(0.55 + i / n * 2.4), l1 = []; for (let i = 0; i < n; i++) { const [y, w] = p(i), [y2, w2] = p(i + 1), u = B(i), v = B(i + 1); l1.push([[-u, y, -w], [u, y, -w], [v, y2, -w2]], [[-u, y, -w], [v, y2, -w2], [-v, y2, -w2]]); } return t(Dreiecke(l1), f, [Math.sin(dreh) * -0.06, 0.92, -0.4], [0, dreh, 0]); };
const riesenhahn = [...[-1, 1].flatMap(q => [stab([q * 0.19, 0.5, -0.02], [q * 0.2, 0.05, 0.02], 0.065, 0xffa61f, 5, 0.055), ...[-0.6, 0, 0.6].map(a => stab([q * 0.2, 0.05, 0], [q * 0.2 + Math.sin(a) * 0.26, 0.02, Math.cos(a) * 0.28], 0.06, 0xffa61f, 4, 0.03))]),
  t(ball(0.5, 11, 7), m => m.z > 0.1 && m.y < 0.95 ? 0xff8a2a : 0xe8482a, [0, 0.76, -0.08], [-0.25, 0.28, 0], [1, 0.92, 1.1]), t(tuete(0.45, 0.95, 11), 0xff9f22, [0, 1.15, 0.08], [0.08, 0, 0]), t(offen(0.18, 0.4, 0.46, 10), 0xffc53a, [0, 1.28, 0.09], [0.08, 0, 0]),
  ...[[0.52, 0.52, 0.21, TUERKIS, 0], [0.48, 0.55, 0.2, BLAU, 0.75], [0.48, 0.55, 0.2, BLAU, -0.75], [0.38, 0.58, 0.18, 0x5b3fd0, 1.35], [0.38, 0.58, 0.18, 0x5b3fd0, -1.35]].map(q => sichel(...q))];
const hahnkopf = [t(ball(0.25, 10, 7), 0xffc93e, [0, 0.24, 0.03], [0, 0.31, 0]), t(Kegel(0.11, 0.3, 4), 0xff8f1f, [0, 0.24, 0.34], [PI / 2, 0.785, 0], [1, 0.7, 1]), ...[[0.17, 0.43, 0.1], [0.04, 0.54, 0.13], [-0.13, 0.53, 0.125], [-0.27, 0.4, 0.1]].map(([w, y, r]) => t(ball(r, 7, 4), ROT, [0, y, w], [0, 0, 0], [0.62, 1.2, 1])), ...[-1, 1].map(q => t(ball(0.075, 6, 4), ROT, [q * 0.075, 0.02, 0.24], [0, 0, 0], [0.8, 1.5, 0.7])), ...augen(0.14, 0.31, 0.15, 0.095, 0.4, 9)];
const fluegel = q => [t(ball(0.26, 7, 4), 0xc9402a, [q * 0.06, -0.12, -0.05], [0, 0, q * 0.12], [0.35, 1.05, 1.15]), ...[-0.18, 0, 0.18].map(w => t(tuete(0.1, 0.3, 4), 0xffb02a, [q * 0.09, -0.4, -0.05 + w], [PI, 0, 0], [0.5, 1, 1]))];

export const Bauernhof = richte(28, (b, s) => {
  const viel = s >= 3, S = viel ? [-0.12, -0.4] : s > 1 ? [-0.16, -0.2] : [0, -0.05], SG = viel ? 0.96 : s > 1 ? 1.12 : 1.3, F = [0.22, 0.5], boden = (x, w) => hang(x, w);
  b.matt(huegel(s >= 9 ? 1.02 : viel ? 0.94 : s > 1 ? 0.88 : 0.72, viel ? 0.88 : s > 1 ? 0.78 : 0.68, WIESE, 0.14, s >= 9 ? -0.06 : 0, 0.02));
  // 1 Rote Scheune
  b.matt(stell(scheune, S, 0.3, 0, SG));
  // 2 Vier Kühe kauen und grasen. Je zwei stehen nebeneinander, ihre Köpfe hängen an einer Achse
  if (s >= 2) {
    const K = viel ? [[0.45, -0.2, 0.25, -0.25], [0.8, -0.05, 0.24, -0.45]] : [[-0.02, 0.46, 0.52, 0.45], [0.6, -0.1, 0.48, -0.3]], g = viel ? 0.95 : 1.4;
    for (const [i, [x, w, l, dreh]] of K.entries()) b.dreht(c => {
      c.matt([-1, 1].map(q => bewege(kuh(i * 2 + q), [q * l / 2, 0, q * 0.03], [0, 0, 0], g)));
      c.dreht(k => k.matt([-1, 1].map(q => bewege(kuhkopf, [q * l / 2, 0, q * 0.03], [0, q * 0.12, 0], g))), [0, 0.27 * g, 0.14 * g], (o, T) => { const u = klemm(Math.sin(T * 0.7 + i * 2.4) * 2.2 + 0.4, 0, 1); o.rotation.set(0.95 - u * 0.95 + Math.sin(T * 7) * 0.05, Math.sin(T * 0.45 + i) * 0.12, 0); o.position.x = Math.sin(T * 7 + 1.5) * 0.008; });
    }, [x, boden(x, w) - 0.005, w], o => { o.rotation.y = dreh; });
  }
  // 3 Ratternder Traktor fährt Runden um den Acker
  if (viel) {
    const RX = 0.45, RZ = 0.32, acker = (rx, rz, f, h) => huegel(rx, rz, f, h, F[0], F[1], 16);
    b.matt(acker(RX + 0.09, RZ + 0.09, 0xd9b679, 0.15), acker(0.33, 0.21, s < 4 ? 0x8a5a34 : 0xffd83a, 0.17), s < 4 && [-2, -1, 0, 1, 2].map(i => { const l = 0.3 * Math.sqrt(1 - (i / 2.9) ** 2), w = F[1] + i * 0.075; return [-1, 1].map(q => t(kasten(l, 0.035, 0.035), 0x6d4427, [F[0] + q * l / 2, hang(F[0] + q * l / 2, w, 0.175), w], [0, 0, -(F[0] + q * l / 2) * 0.36])); }));
    b.dreht(c => { c.matt(trecker); c.dreht(k => k.matt([[0, 0, 0, 0.035], [0.02, 0.1, -0.03, 0.05], [-0.01, 0.22, -0.08, 0.065]].map(([x, y, w, r]) => t(Kugel(r, 0), 0xe6e2f2, [x, y, w]))), [0.045, 0.42, 0.18], (o, T) => { const f = T * 1.7 % 1; o.position.y = 0.42 + f * 0.07; o.scale.setScalar(0.6 + 0.5 * f); }); }, [0, 0, 0], (o, T) => {
      const w = (T - AN) * 0.55 + (s > 3 ? -0.6 : 0.6), x = F[0] + Math.cos(w) * RX, u = F[1] + Math.sin(w) * RZ; o.position.set(x, hang(x, u, 0.155) + Math.abs(Math.sin(T * 23)) * 0.012, u); o.rotation.set(Math.sin(T * 31) * 0.02, Math.atan2(-Math.sin(w) * RX, Math.cos(w) * RZ), Math.sin(T * 27) * 0.035); o.scale.setScalar(s > 3 ? 0.88 : 1.05);
    });
  }
  // 4 Gelbes Kornfeld, der Wind läuft durch
  if (s >= 4) for (const j of [0, 1]) b.dreht(c => c.matt([-3, -2, -1, 0, 1, 2, 3].filter(i => (i + 3) % 2 === j).flatMap(i => { const w = F[1] + i * 0.06, l = 0.33 * Math.sqrt(1 - (i / 3.9) ** 2), n = Math.round(l * 2 / 0.094); return Array.from({ length: n }, (_, k) => { const x = F[0] - l + (k + 0.5) * 2 * l / n + (z() - 0.5) * 0.02, h = 0.2 + z() * 0.05; return t(tuete(0.09, h, 5), [0xffe84e, 0xfff28a, 0xffdc34][(k + i + 9) % 3], [x, hang(x, w, 0.16) + h / 2, w], [0, k, 0]); }); })), [0, 0, 0], (o, T) => { o.rotation.set(0, 0, Math.sin(T * 1.8 + j * 0.9) * 0.022); o.position.x = Math.sin(T * 1.8 + j * 0.9) * 0.014; });
  // 5 Sonnenblumen am Zaun nicken im Wind
  if (s >= 5) {
    const Z0 = [0.24, -0.56], Z1 = [0.92, -0.38], an = k => [Z0[0] + (Z1[0] - Z0[0]) * k, Z0[1] + (Z1[1] - Z0[1]) * k], w = -Math.atan2(Z1[1] - Z0[1], Z1[0] - Z0[0]);
    b.matt([0, 0.25, 0.5, 0.75, 1].map(k => { const [x, u] = an(k); return t(kasten(0.045, 0.24, 0.045), WEISS, [x, boden(x, u) + 0.09, u], [0, w, 0]); }), [0.25, 0.75].flatMap(k => { const [x, u] = an(k), a = an(k - 0.25), e = an(k + 0.25), fall = Math.atan2(boden(...e) - boden(...a), 0.345); return [0.08, 0.16].map(h => t(kasten(0.36, 0.035, 0.025), WEISS, [0, 0, 0], [0, 0, fall]).rotateY(w).translate(x, boden(x, u) + h, u)); }));
    b.dreht(c => c.matt([[0.06, 0.5], [0.28, 0.62], [0.5, 0.52], [0.72, 0.64], [0.95, 0.5]].map(([k, h], i) => { const [x, u] = an(k); return bewege(sonnenblume(h, 0.13), [x, boden(x, u) - 0.02, u - 0.06 + 0.33], [0, 0.1 - i * 0.05, 0]); })), [0, 0, -0.33], (o, T) => { o.rotation.set(Math.sin(T * 1.3) * 0.06, 0, Math.sin(T * 0.9) * 0.03); });
  }
  // 6 Drei Schweine wälzen sich im Schlamm
  if (s >= 6) {
    const M = [-0.56, 0.11], y = boden(...M); b.matt(huegel(0.29, 0.28, 0x9c6840, 0.15, ...M, 12), huegel(0.25, 0.24, 0x6b4028, 0.165, ...M, 12));
    for (const [i, [x, w, dreh, art]] of [[-0.16, 0.05, 0.9, 0], [0.07, 0.14, -0.3, 1], [0.08, -0.15, 0.3, 2]].entries()) b.dreht(c => c.matt(schwein), [M[0] + x, y + 0.08, M[1] + w], (o, T) => { const u = Math.sin(T * 1.5 + i * 2); o.rotation.set(0, dreh, art === 1 ? PI + u * 0.7 : u * 0.22); o.position.y = y + 0.07 + Math.abs(u) * 0.025; o.scale.setScalar(0.84); });
  }
  // 7 Zwei hohe Silos
  if (s >= 7) b.matt(stell(silo(1.2, TUERKIS), [-0.84, -0.18]), stell(silo(1.45, BLAU), [-0.88, -0.5]));
  // 8 Kuh auf dem Dach
  if (s >= 8) b.dreht(c => c.dreht(k => { k.matt(kuh(3)); k.dreht(q => q.matt(kuhkopf), [0, 0.27, 0.14], (o, T) => { o.rotation.set(Math.sin(T * 5) * 0.06, Math.sin(T * 0.8) * 0.5, 0); }); }, [0, 0.68 * SG, 0.05], (o, T) => { o.rotation.set(0, 0.25, Math.sin(T * 1.9) * 0.13); o.scale.setScalar(1.5); }), [S[0], boden(...S), S[1]], o => { o.rotation.y = 0.3; });
  // 9 Turm aus Strohballen: Jede Lage liegt quer zur Lage darunter, obenauf ein Küken. Der Turm schwankt
  if (s >= 9) {
    const T9 = [-0.55, -0.5], lage = (von, n) => Array.from({ length: n }, (_, i) => { const a = (von + i) % 2 * 1.571 + (z() - 0.5) * 0.3; return bewege([-1, 1].flatMap(q => ballen(0, q * 0.128, 0, (von + i + (q > 0)) % 2 ? STROH : 0xf7c24a)), [(z() - 0.5) * 0.05, i * 0.23, (z() - 0.5) * 0.05], [0, a, 0]); });
    b.dreht(c => {
      c.matt(lage(0, 2));
      c.dreht(k => { k.matt(lage(2, 2)); k.dreht(e => { e.matt(lage(4, 2), bewege(kueki(), [0, 0.45, 0], [0, 0, 0], 1.6)); }, [0, 0.46, 0], (o, T) => { o.rotation.set(0, 0, Math.sin(T * 1.4 + 0.5) * 0.07 + 0.05); }); }, [0, 0.46, 0], (o, T) => { o.rotation.set(Math.sin(T * 0.9) * 0.02, 0, Math.sin(T * 1.4) * 0.05 - 0.04); });
    }, [T9[0], boden(...T9) - 0.02, T9[1]], o => { o.rotation.y = 0.35; });
  }
  // 10 Riesenhahn: Alle paar Sekunden kräht er und schlägt mit den Flügeln
  if (s >= 10) {
    const kraeht = T => weich(0, 0.5, (T - AN + 4.5) % 6) * (1 - weich(1.9, 2.4, (T - AN + 4.5) % 6));
    b.dreht(c => {
      c.matt(riesenhahn); c.dreht(k => { k.matt(hahnkopf); k.dreht(e => e.matt(t(Kegel(0.095, 0.24, 4), 0xf07818, [0, 0, 0.12], [PI / 2, 0.785, 0], [1, 0.5, 1])), [0, 0.17, 0.22], (o, T) => { o.rotation.x = 0.1 + kraeht(T) * 0.65; }); }, [0, 1.36, 0.11], (o, T) => { const u = kraeht(T); o.rotation.set(-0.25 - 0.35 * u, Math.sin(T * 0.9) * 0.25 * (1 - u), Math.sin(T * 1.3) * 0.08 * (1 - u)); o.scale.setScalar(1 + 0.08 * u); });
      for (const q of [-1, 1]) c.dreht(k => k.matt(fluegel(q)), [q * 0.45, 0.95, 0], (o, T) => { const u = kraeht(T); o.rotation.set(0, 0, q * (0.12 + u * (0.75 + Math.sin(T * 17) * 0.55))); });
    }, [0, boden(0, -0.84) - 0.02, -0.84], (o, T) => { o.rotation.set(0, 0.1, -0.13 + Math.sin(T * 1.1) * 0.02); o.scale.setScalar(1.15); });
  }
}, [-0.05, -0.06]);

// ---------- Stadion ----------
const TEAM = [0xff4f9e, 0x14cfc0];
// Fußball mit dunklen Fünfecken an den zwölf Ecken der Kugelform
const fussball = r => t(Kugel(r, 2), m => { const x = Math.abs(m.x), y = Math.abs(m.y), w = Math.abs(m.z); return Math.max(1.618 * y + x, y + 1.618 * w, 1.618 * x + w) / (m.length() * 1.902) > 0.95 ? AUGE : 0xffffff; });
// Küken im Trikot. Die Mütze trägt die Farbe der Mannschaft, so sieht man sie auch von oben
const spieler = f => [t(ball(0.1, 7, 4), f, [0, 0.09, 0], [0, 0, 0], [1, 0.95, 1]), t(ball(0.085, 7, 4), 0xffdc4e, [0, 0.225, 0.01]), t(new THREE.SphereGeometry(0.098, 7, 2, 0, 6.2832, 0, 1.3), f, [0, 0.23, 0], [-0.8, 0, 0]), t(tuete(0.036, 0.08, 4), ORANGE, [0, 0.225, 0.115], [1.3, 0, 0]), ...[-1, 1].map(q => t(new THREE.OctahedronGeometry(0.028), AUGE, [q * 0.045, 0.268, 0.072]))];
const tor = [...[-1, 1].map(q => t(kasten(0.03, 0.2, 0.03), WEISS, [0, 0.1, q * 0.13])), t(kasten(0.03, 0.03, 0.29), WEISS, [0, 0.2, 0]), ...[-1, 1].map(q => stab([0, 0.2, q * 0.13], [0.1, 0, q * 0.13], 0.01, WEISS, 4)), stab([0.1, 0.01, -0.13], [0.1, 0.01, 0.13], 0.01, WEISS, 4)];
const flach = (x, w, bx, bz, y, f) => t(Dreiecke([[[x - bx, y, w - bz], [x - bx, y, w + bz], [x + bx, y, w + bz]], [[x - bx, y, w - bz], [x + bx, y, w + bz], [x + bx, y, w - bz]]]), f);
// Maskottchen: weißer Hase im Trikot beider Mannschaften mit Blick nach +z, die Ohren sind eigene Teile
const hase = [t(ball(0.18, 10, 6), m => m.y < 0.11 ? 0xffffff : m.x < 0 ? TEAM[0] : TEAM[1], [0, 0.22, 0], [0, 0.31, 0], [1, 1.1, 0.95]), t(ball(0.2, 9, 6), 0xffffff, [0, 0.55, 0.02], [0, 0.35, 0], [1.08, 0.92, 0.95]), t(ball(0.085, 6, 4), 0xffffff, [0, 0.49, 0.18], [0, 0, 0], [1.3, 0.8, 0.8]), t(Kugel(0.04, 0), ROSA, [0, 0.535, 0.255]), t(kasten(0.06, 0.06, 0.02), 0xffffff, [0, 0.425, 0.235]), t(kappe(0.07, 1.2, 7, 1), 0x8a2a4a, [0, 0.43, 0.17], [0.3, 0, 0], [1.1, 0.7, 1]), ...augen(0.095, 0.61, 0.155, 0.075, 0.35), ...[-1, 1].flatMap(q => [t(ball(0.09, 6, 3), ORANGE, [q * 0.11, 0.03, 0.07], [0, 0, 0], [0.95, 0.6, 1.6]), stab([q * 0.15, 0.3, 0.02], [q * 0.32, 0.38, 0.1], 0.05, 0xffffff, 5, 0.045), t(Kugel(0.065, 0), 0xffffff, [q * 0.34, 0.39, 0.11])])];
const hasenohr = q => [t(ball(0.08, 6, 4), 0xffffff, [0, 0.2, 0], [0, 0, 0], [0.95, 2.7, 0.55]), t(ball(0.05, 6, 4), 0xff8fc0, [0, 0.2, 0.026], [0, 0, 0], [0.85, 2.7, 0.55])].map(g => g.translate(q * 0.09, 0, 0));
const pokal = [t(Dreh([[0.27, -0.25], [0.25, 0.16], [0.2, 0.2]], 10), 0x5b3fb8), t(Dreh([[0.2, 0.2], [0.1, 0.32], [0.08, 0.62], [0.13, 0.74], [0.36, 0.95], [0.47, 1.3], [0.52, 1.68], [0.45, 1.68], [0.34, 1.2]], 12), GELB), ...[-1, 1].map(q => t(new THREE.TorusGeometry(0.24, 0.05, 4, 8, PI * 1.05), 0xffb81f, [q * 0.47, 1.33, 0], [0, 0, -q * PI / 2 - 0.08]))];
// La-Ola-Welle: Wasser mit Schaumkrone auf einem Einheitskreis, der Kamm liegt bei Winkel 0. BW: halbe Breite
const BW = 0.8, kamm = d => { d = Math.abs(d); return d < BW ? Math.cos(d / BW * PI / 2) ** 2 : 0; };
const wasser = (() => { const P = [[-0.3, 0], [-0.24, 0.7], [-0.1, 1], [0.12, 0.86], [0.27, 0]], F = [0x2f9bff, 0xffffff, 0x7fd0ff, 0x2f9bff], l = [[], [], [], []], ort = (i, k) => { const a = (i / 6 - 1) * BW, r = 1 + P[k][0]; return [Math.cos(a) * r, P[k][1] * 0.4 * kamm(a) - (P[k][1] ? 0.02 : 0.1), Math.sin(a) * r]; }; for (let i = 0; i < 12; i++) for (let k = 0; k < 4; k++) l[k].push([ort(i, k), ort(i, k + 1), ort(i + 1, k + 1)], [ort(i, k), ort(i + 1, k + 1), ort(i + 1, k)]); return [...l.map((x, k) => t(Dreiecke(x), F[k])), ...[-0.42, -0.2, 0.02, 0.24, 0.44].map((a, i) => t(Kugel(0.1 - Math.abs(a) * 0.08, 0), 0xffffff, [Math.cos(a) * 0.8, 0.36 * kamm(a), Math.sin(a) * 0.8], [i, i, 0]))]; })();
// Flugbahn der Flanke: steil aus dem Stadion hinaus, einmal außen um den Planeten und durch das offene Dach zurück. u von 0 bis 1, das Stadion liegt bei x > 0, die Achse zeigt nach +z
const flugbahn = (u, aus) => { u -= Math.floor(u); const f = weich(0, 0.2, u) * (1 - weich(0.8, 1, u)), n = 0.47 + 0.78 * f, F = weich(0.05, 0.16, u) * (1 - weich(0.85, 0.95, u)), r = 4.25 * F + (3.4 + 1.2 * weich(0, 0.05, u) * (1 - weich(0.95, 1, u))) * (1 - F), a = -u * 2 * PI; return aus.set(Math.sin(n) * Math.cos(a) * r, Math.sin(n) * Math.sin(a) * r, Math.cos(n) * r); };
const P0 = V(0, 0, 0), P1 = V(0, 0, 0), P2 = V(0, 0, 0), quer = V(0, 0, 0), M4 = new THREE.Matrix4();

export const Stadion = richte(20, (b, s) => {
  const voll = s >= 3, PX = voll ? 0.43 : 0.56, PZ = voll ? 0.28 : 0.36, Y = 0.16, Z0 = voll ? -0.17 : -0.12;
  // Ab Stufe 7 rückt das Stadion zusammen, rechts daneben stehen Maskottchen und Pokal
  versetzt(b, [s >= 7 ? 0.01 : voll ? 0.12 : 0, 0, Z0], [0, 0, 0], s >= 7 ? 0.86 : 1, b => {
    // Achteck um das Feld, o: Abstand vom Rand. Ecken 0 und 1 rechts, 2 und 3 vorne, 4 und 5 links, 6 und 7 hinten
    const ecken = o => { const a = PX + o, d = PZ + o, c = 0.07 + o * 0.5; return [[a, -d + c], [a, d - c], [a - c, d], [-a + c, d], [-a, d - c], [-a, -d + c], [-a + c, -d], [a - c, -d]]; };
    const hoch = (y, j) => typeof y === 'function' ? y(j) : y, ring = (o1, y1, o2, y2, f) => { const A = ecken(o1), B = ecken(o2); return t(Dreiecke(A.flatMap((q, i) => { const k = (i + 1) % 8, a = [q[0], hoch(y1, i), q[1]], e = [A[k][0], hoch(y1, k), A[k][1]], c = [B[i][0], hoch(y2, i), B[i][1]], d = [B[k][0], hoch(y2, k), B[k][1]]; return [[a, e, d], [a, d, c]]; })), f); };
    // 1 Bolzplatz: Rasen in Streifen, weiße Linien, zwei Tore. Alles liegt flach auf einer Platte
    b.matt(t(Dreiecke(ecken(0.1).map((q, i, l) => [[0, Y - 0.004, 0], [l[(i + 1) % 8][0], Y - 0.004, l[(i + 1) % 8][1]], [q[0], Y - 0.004, q[1]]])), 0xe0925e), ring(0.1, Y - 0.004, 0.14, -0.25, 0xb96f45));
    b.matt(Array.from({ length: 8 }, (_, i) => flach((i - 3.5) * PX / 4, 0, PX / 8, PZ, Y, i % 2 ? 0x2fa84a : 0x4bd066)), [-1, 1].flatMap(q => [flach(0, q * PZ, PX + 0.012, 0.012, Y + 0.004, 0xffffff), flach(q * PX, 0, 0.012, PZ, Y + 0.004, 0xffffff), flach(q * PX * 0.72, 0, 0.009, PZ * 0.55, Y + 0.004, 0xffffff), ...[-1, 1].map(e => flach(q * PX * 0.86, e * PZ * 0.55, PX * 0.14, 0.009, Y + 0.004, 0xffffff)), bewege(tor, [q * PX, Y, 0], [0, q > 0 ? 0 : PI, 0], voll ? 0.95 : 1.2)]), flach(0, 0, 0.009, PZ, Y + 0.004, 0xffffff), t(new THREE.RingGeometry(PZ * 0.3, PZ * 0.3 + 0.018, 14, 1).rotateX(-PI / 2), 0xffffff, [0, Y + 0.005, 0]));
    // Der Ball rollt von Tor zu Tor. Am Ende fliegt er um den Planeten
    const BR = voll ? 0.08 : 0.105, bx = T => Math.sin(T * 1.3) * PX * 0.8, bz = T => Math.sin(T * 0.83 + 1) * PZ * (s > 1 ? 0.15 : 0.5);
    if (s < 10) b.dreht(c => c.matt(fussball(BR)), [0, Y + BR, 0], (o, T) => { const x = bx(T), u = bz(T); o.position.set(x, Y + BR + Math.abs(Math.sin(T * 2.6)) * 0.02, u); o.rotation.set(u / BR, 0, -x / BR); });
    // 2 Zwei Mannschaften aus Küken hüpfen dem Ball nach, links Pink, rechts Türkis. In der Mitte bleibt die Bahn für den Ball frei
    if (s >= 2) for (const q of [-1, 1]) for (const j of [0, 1]) b.dreht(c => c.matt((j ? [[0.16, 0.74]] : [[0.48, -0.74], [0.7, 0.74]]).map(([x, w]) => bewege(spieler(TEAM[q > 0 ? 1 : 0]), [q * x * PX, 0, q * w * PZ], [0, q > 0 ? -1.2 : -0.25, 0], voll ? 0.9 : 1.3))), [0, Y, 0], (o, T) => { o.position.set(bx(T) * 0.1 + Math.sin(T * 1.7 + j * 2 + q) * 0.015, Y + Math.abs(Math.sin(T * 5.5 + j * 1.6 + q)) * (voll ? 0.045 : 0.07), bz(T) * 0.6); });
    // 3 Volle Ränge: hinten und rechts hoch, links und vorne niedrig, denn von dort schaut die Kamera herein. Links sitzt Pink, rechts Türkis
    const K = [1, 1, 0.34, 0.34, 0.34, 0.34, 1, 1], N = 2, O = i => 0.06 + i * 0.125, H = i => j => Y + (0.04 + i * 0.15) * K[j], OA = O(N);
    if (voll) {
      for (let i = 0; i < N; i++) b.matt(ring(O(i), H(i), O(i + 1), H(i), 0xd3d9f0), ring(O(i), i ? H(i - 1) : Y - 0.004, O(i), H(i), 0x8f9ac8));
      b.matt(ring(OA, H(N - 0.4), OA + 0.03, H(N - 0.4), 0xffffff), ring(OA, H(N - 1), OA, H(N - 0.4), 0x8f9ac8), ring(OA + 0.03, H(N - 0.4), OA + 0.045, 0.04, WEISS), ring(OA + 0.045, 0.04, OA + 0.07, -0.3, 0x5b4fd0));
      const wer = Array.from({ length: s >= 5 ? 10 : 2 }, () => []), W = wer.length;
      for (let i = 0; i < N; i++) { const E = ecken(O(i) + 0.065), h = H(i); for (let j = 0; j < 8; j++) {
        const A = E[j], B = E[(j + 1) % 8], n = Math.max(1, Math.round(Math.hypot(B[0] - A[0], B[1] - A[1]) / 0.15));
        for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, x = A[0] + (B[0] - A[0]) * u, w = A[1] + (B[1] - A[1]) * u, y = h(j) + (h((j + 1) % 8) - h(j)) * u; wer[s >= 5 ? Math.floor((Math.atan2(w / (PZ + 0.18), x / (PX + 0.18)) / (2 * PI) + 1) * W) % W : (j + k + i) % 2].push(t(tuete(0.082, 0.18, 5), TEAM[x > 0 ? 1 : 0], [x, y + 0.085, w], [0, z(), 0]), t(Kugel(0.06, 0), m => (j + k) % 2 && m.y > y + 0.2 ? TEAM[x > 0 ? 1 : 0] : 0xffdc4e, [x, y + 0.195, w], [0, z(), 0])); }
      } }
      // 5 La-Ola-Welle: Wasser mit Schaumkrone läuft durch die Ränge und hebt alle hoch, die dort sitzen
      const wo = T => (T - AN) * 1.15 - 1.9, hebt = (T, i) => kamm(((wo(T) - (i + 0.5) / W * 2 * PI) % (2 * PI) + 3 * PI) % (2 * PI) - PI);
      wer.forEach((l, i) => b.dreht(c => c.matt(l), [0, 0, 0], (o, T) => { o.position.y = s < 5 ? Math.max(0, Math.sin(T * 5 + i * PI)) * 0.035 : hebt(T, i) * 0.24; }));
      if (s >= 5) b.dreht(c => c.dreht(k => k.licht(wasser), [0, 0, 0], (o, T) => { o.rotation.y = -wo(T); }), [0, 0, 0], (o, T) => { o.scale.set(PX + 0.18, 1, PZ + 0.18); o.position.y = Y + 0.15 + Math.cos(wo(T) + 0.8) * 0.055; });
    }
    // 4 Flutlicht: vier hohe Masten hinten und rechts, damit nichts vor dem Feld steht
    if (s >= 4) for (const [x, w, h, dreh] of s < 7 ? [[0.94, 0.28, 1.2, -1.25], [0.94, -0.32, 1.35, -0.95], [0.24, -0.76, 1.35, -0.7], [-0.36, -0.76, 1.2, -0.45]] : s < 9 ? [[0.78, -0.48, 1.2, -1.05], [0.44, -0.8, 1.32, -0.85], [0, -0.84, 1.32, -0.65], [-0.44, -0.82, 1.24, -0.5]] : [[0.86, -0.32, 1.05, -1.1], [0.78, -0.62, 1.12, -1], [0.48, -0.82, 1.16, -0.85], [0.14, -0.86, 1.16, -0.7]]) {
      const lampe = g => bewege([g], [x, h, w], [0.35, dreh, 0], s < 9 ? 1 : 0.8); b.matt(stab([x, -0.3, w], [x, h, w], 0.04, 0x5b4fd0, 6, 0.028), lampe(t(kasten(0.4, 0.29, 0.05), 0x3a3478)));
      b.licht([-0.122, 0, 0.122].flatMap(u => [-0.066, 0.066].map(v => lampe(t(kasten(0.108, 0.118, 0.03), 0xfff9cf, [u, v, 0.03])))), lampe(t(Dreiecke(kreis(8, 1, (x, y, a) => [[[x * 0.25 - y * 0.035, y * 0.2 + x * 0.035, 0], [x * 0.25 + y * 0.035, y * 0.2 - x * 0.035, 0], [x * 0.36, y * 0.31, 0]]], 0.39)), 0xffe27a)));
    }
    // 6 Stadion mit Dach: ein Ring auf Säulen über den hohen Rängen, vorne links bleibt es offen
    if (s >= 6) {
      const A = ecken(OA + 0.1), E = ecken(0.13), ha = H(N - 0.4)(0), tiefer = q => [q[0], q[1] - 0.05, q[2]]; let f = 0;
      for (const [j, u0, u1, n] of [[5, 0.45, 1, 1], [6, 0, 1, 4], [7, 0, 1, 2], [0, 0, 1, 3], [1, 0, 0.55, 1]]) for (let i = 0; i < n; i++) {
        const p = (Q, u, y) => { const v = u0 + (u1 - u0) * u, a = Q[j], c = Q[(j + 1) % 8]; return [a[0] + (c[0] - a[0]) * v, y, a[1] + (c[1] - a[1]) * v]; }, a = p(A, i / n, 0.98), c = p(A, (i + 1) / n, 0.98), d = p(E, (i + 1) / n, 0.86), e = p(E, i / n, 0.86);
        f++; b.matt(t(Dreiecke([[a, d, c], [a, e, d]]), f % 2 ? 0xffffff : 0xffa92e), t(Dreiecke([[e, tiefer(e), tiefer(d)], [e, tiefer(d), d], [a, tiefer(c), tiefer(a)], [a, c, tiefer(c)]]), 0x5b4fd0), stab([a[0], ha - 0.02, a[2]], a, 0.022, WEISS, 4));
      }
    }
  });
  // 7 Hüpfendes Maskottchen auf einem Trampolin
  if (s >= 7) {
    const x = 0.98, w = 0.08, y = hang(x, w, 0.14) + 0.36, h = T => Math.abs(Math.sin(T * 3.4)); b.matt([[0.27, 0.6, 0x5b4fd0], [0.285, 0.12, WEISS]].map(([r, l, f]) => t(offen(r, r, l, 12), f, [x, y - l / 2, w])), t(scheibe(0.285, 12), WEISS, [x, y, w], [-PI / 2, 0, 0]), t(scheibe(0.22, 12), 0xff9a2a, [x, y + 0.01, w], [-PI / 2, 0, 0]));
    b.dreht(c => { c.matt(hase); for (const q of [-1, 1]) c.dreht(k => k.matt(hasenohr(q)), [0, 0.69, 0], (o, T) => { o.rotation.set(-0.25 - Math.cos(T * 6.8) * 0.18, 0, -q * (0.2 + h(T) * 0.12)); }); }, [x, y, w], (o, T) => { const u = h(T); o.position.y = y + u * 0.28; o.rotation.set(-0.3, -1 + Math.sin(T * 1.7) * 0.25, 0); o.scale.set(1.16 - u * 0.12, 1.05 + u * 0.14, 1.16 - u * 0.12); });
  }
  // 8 Konfettiwolke: Über dem Dach schwebt eine Wolke voller bunter Schnipsel, sie rieseln aufs Stadion herab
  if (s >= 8) {
    const BUNT = [0xff4f9e, 0x14cfc0, 0xffd23f, 0xff7a2f, 0x9b6bff, 0xffffff], BALL = [[0, 0, 0, 0.27], [0.3, -0.05, 0.03, 0.2], [-0.29, -0.06, 0, 0.2], [0.07, 0.14, -0.08, 0.22]], WO = [0.04, 1.95, -0.92];
    b.dreht(c => {
      c.matt(BALL.map(([x, y, w, r], i) => t(ball(r, 8, 5), 0xffffff, [x, y, w], [0, i, 0], [1, 0.86, 1])));
      c.licht(BALL.flatMap(([x, y, w, r], i) => Array.from({ length: i ? 4 : 7 }, (_, k) => { const h = 0.9 - k * (i ? 0.4 : 0.24), a = k * 2.4 + i, q = Math.sqrt(1 - h * h), n = V(Math.cos(a) * q, h, Math.sin(a) * q); return t(new THREE.PlaneGeometry(0.17, 0.12).rotateZ(k).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), n)), BUNT[(k + i) % 5], [x + n.x * r * 1.03, y + n.y * r * 0.9, w + n.z * r * 1.03]); })));
    }, WO, (o, T) => { o.position.y = WO[1] + Math.sin(T * 1.6) * 0.05; o.rotation.set(-0.2, Math.sin(T * 0.8) * 0.2, Math.sin(T * 1.1) * 0.06); });
    for (let j = 0, n = s < 9 ? 3 : 2; j < n; j++) b.dreht(c => c.licht(Array.from({ length: 10 }, (_, i) => { const a = i * 2.4 + j, r = 0.72 * Math.sqrt((i + 0.5) / 10); return t(new THREE.PlaneGeometry(0.25, 0.17), BUNT[(i + j) % 6], [Math.cos(a) * r, (z() - 0.5) * 0.5, Math.sin(a) * r * 0.6], [-1.1 + (z() - 0.5) * 1.6, -0.6 + (z() - 0.5) * 1.6, z() * 6]); })), [0.1, 1.2, -0.55], (o, T) => { const k = (T * 0.16 + j / n + 0.2) % 1; o.position.set(0.1, 1.75 - k * 1.25, -0.72 + k * 0.35); o.rotation.y = Math.sin(T * 0.7 + j * 2) * 0.4; o.scale.setScalar(klemm(Math.min(k * 5, (1 - k) * 5), 0.001, 1)); });
  }
  // 9 Riesenpokal: Er ragt hinten über das Dach und dreht sich, um ihn glitzert es
  if (s >= 9) {
    const x = -0.7, w = -0.8, y = hang(x, w, 0.12);
    b.dreht(c => c.glanz(pokal), [x, y, w], (o, T) => { o.rotation.set(-0.13, -1 + Math.sin(T * 0.6) * 0.28, 0); o.scale.setScalar(0.77); });
    b.dreht(c => c.licht([[0.42, 0.35, 0.35, 0.16], [-0.35, 0.05, 0.45, 0.13], [0.3, -0.4, 0.4, 0.11]].flatMap(([u, v, d, r]) => [t(new THREE.OctahedronGeometry(r), 0xfffbe0, [u, v, d], [0, 0, 0], [0.22, 1.5, 0.22]), t(new THREE.OctahedronGeometry(r), 0xfffbe0, [u, v, d], [0, 0, 0], [1.5, 0.22, 0.22])])), [x, y + 1.05, w - 0.06], (o, T) => { o.rotation.y = -0.9; o.scale.setScalar(0.9 + Math.sin(T * 4) * 0.2); });
  }
  // 10 Flanke um den Planeten: Der Ball fliegt aus dem Stadion hinaus, wird riesig, fliegt außen um den Planeten und wieder hinein
  if (s >= 10) {
    const a = ringlage([-13, -12], richtung([14, -6]).toArray()), g = ringlage([43, -2], richtung([69, -9]).toArray()), BUNT = [0xff4f9e, 0xffd23f, 0x3fe0cf], N = 36, bahn = T => { const u = (T - AN) / 12; return u + Math.sin(u * 2 * PI) * 0.04; };
    b.kreist(c => {
      c.licht(Array.from({ length: N }, (_, i) => { const p = flugbahn(i / N, V(0, 0, 0)), q = flugbahn(i / N + 0.004, V(0, 0, 0)).sub(p).normalize(), h = V(-q.y, q.x, 0).normalize(), e = (u, v) => p.clone().addScaledVector(q, u).addScaledVector(h, v).toArray(); return t(Dreiecke([[e(-0.2, 0), e(0, 0.12), e(0.2, 0)], [e(-0.2, 0), e(0.2, 0), e(0, -0.12)]]), BUNT[i % 3]); }));
      // Schweif in drei Farben, gebogen wie die Bahn. Im Stadion ist er noch kurz
      const schweif = BUNT.flatMap((f, j) => { const L = 3 - Math.abs(j - 1) * 0.5, n = 6, ort = (k, d, e) => { const x = -0.1 - L * k / n, breit = 0.13 * (1 - k / n); return [x, (1 - j) * 0.27 * (1 - 0.55 * k / n) - x * x / 8.4 + breit * d, breit * e]; }; return Array.from({ length: n }, (_, k) => [[1, 0], [0, 1]].map(([d, e]) => t(Dreiecke([[ort(k, d, e), ort(k, -d, -e), ort(k + 1, d, e)], [ort(k, -d, -e), ort(k + 1, -d, -e), ort(k + 1, d, e)]]), f))).flat(); });
      const draussen = u => weich(0.05, 0.16, u) * (1 - weich(0.8, 0.93, u));
      c.dreht(k => { k.dreht(e => e.matt(fussball(0.52)), [0, 0, 0], (o, T) => { o.rotation.set(T * 1.5, T * 4, 0); o.scale.setScalar(0.3 + 0.7 * draussen(bahn(T) - Math.floor(bahn(T)))); }); k.dreht(e => e.licht(schweif), [0, 0, 0], (o, T) => { const u = draussen(bahn(T) - Math.floor(bahn(T))); o.scale.set(0.1 + 0.9 * u, 0.3 + 0.7 * u, 0.3 + 0.7 * u); }); }, [0, 0, 0], (o, T) => {
        const u = bahn(T); flugbahn(u, P0); flugbahn(u + 0.004, P1).sub(P0).normalize(); P2.copy(P0).normalize(); P2.addScaledVector(P1, -P2.dot(P1)).normalize(); quer.crossVectors(P1, P2); M4.makeBasis(P1, P2, quer); o.quaternion.setFromRotationMatrix(M4); o.position.copy(P0);
      });
    }, o => { o.quaternion.copy(platz(o).position.z > 1.9 ? a : g); });
  }
}, [0.06, 0.03]);

// ---------- Achterbahn ----------
// Farben der Schiene: Rand, zwei Schwellen im Wechsel, Unterseite. Gelb ist die Bahn, Pink die Schleife, Türkis der Korkenzieher, die letzte leuchtet im All
const GLEIS = [[0xffd92e, 0xf5921c, 0xe0701a, 0xf2a21a], [0xff8fc8, 0xd93a8c, 0xc22a7c, 0xf24f9f], [0x4df0dc, 0x1a9f9a, 0x128a8c, 0x22c3b6], [0xffffff, 0x8df2ff, 0x3cc4ff, 0x59dcff]];
const LEUCHTRAND = [0xfff27a, 0xffb8dc, 0x9ffff2, 0xffffff];
// Strecke der Stufe s. Gefahren wird vorne nach rechts, hinten nach links, am linken Ende nach vorne. o: Ort, f: Farbe, h: wo beim Wagen oben ist, ohne Angabe legt er sich selbst in die Kurve
const TURM = -0.87, strecke = s => {
  const p = [], bei = {}, nimm = (f, ...l) => { for (const q of l) p.push({ o: q.slice(0, 3), f, h: q[3] }); }, tief = (x, w, d = 0) => [x, hang(x, w, 0.2) + d, w], merke = (k, i = 1) => { bei[k] = p.length - i; };
  // Hügel mit runder Kuppe, r: Halbmesser der Kuppe, dx und dw: Fahrtrichtung
  const berg = (x, w, h, r, dx, dw = 0) => nimm(0, ...[[-1.3, 1.7, -1.05, 0.4], [-0.82, 0.45, -0.8, 0.55], [0, 0, 0, 1], [0.82, 0.45, 0.8, 0.55], [1.3, 1.7, 1.05, 0.4]].map(([a, e, u, v]) => [x + dx * a * r, h - e * r, w + dw * a * r, [dx * u, v, dw * u]]));
  if (s < 2) { nimm(0, tief(-0.42, 0.33), tief(0, 0.42), tief(0.42, 0.33), [0.64, 0.24, 0.02], [0.5, 0.36, -0.28]); berg(0, -0.38, 1.0, 0.24, -1); merke('start', 3); nimm(0, [-0.5, 0.36, -0.28], [-0.64, 0.24, 0.02]); return { p, bei }; }
  // vorne
  if (s < 6) { nimm(0, tief(-0.76, 0.32)); berg(-0.44, 0.48, 0.88, 0.15, 1); nimm(0, tief(-0.11, 0.52), tief(0.11, 0.52)); berg(0.44, 0.48, 0.8, 0.15, 1); nimm(0, tief(0.76, 0.32), [0.9, 0.28, 0.0]); }
  else {
    if (s < 7) { nimm(0, tief(-0.84, 0.28)); berg(-0.53, 0.48, 0.64, 0.14, 1); } else { nimm(0, tief(-0.76, 0.4), tief(-0.6, 0.51, -0.07), tief(-0.42, 0.53, -0.11)); merke('wasser'); nimm(0, tief(-0.24, 0.52, -0.06)); }
    for (let i = 0; i <= 16; i++) { const a = i / 16 * 4 * PI, r = 0.18; nimm(2, [-0.08 + i / 16 * 0.73, hang(0.32, 0.5, 0.2) + r - Math.cos(a) * r, 0.5 + Math.sin(a) * r, [0, Math.cos(a), -Math.sin(a)]]); if (i === 13) merke('kork'); }
    nimm(0, [0.89, 0.2, 0.38, [-0.25, 1, -0.2]]); berg(0.95, 0.03, 0.62, 0.13, 0, -1);
  }
  // hinten
  nimm(0, s < 5 ? [0.82, 0.34, -0.3] : [0.92, 0.32, -0.38]); const x = s < 5 ? 0.45 : 0.68, r = s < 5 ? 0.155 : 0.13, zh = s < 5 ? -0.43 : s < 9 ? -0.58 : -0.6; berg(x, zh, s < 5 ? 1.08 : 0.94, r, -1); merke('kuppe', 3); if (s < 3) merke('start', 3);
  if (s < 5) nimm(0, [0.11, 0.4, -0.45], [-0.11, 0.4, -0.45]); else { nimm(0, [0.43, 0.42, -0.51], [0.26, 0.345, -0.4]); for (let i = 0; i <= 8; i++) { const a = i / 8 * 2 * PI, l = -Math.sin(a), c = 0.99, d = 0.14, R = s < 10 ? 0.31 : 0.28; nimm(1, [0.1 + l * R * c, 0.33 + (s < 10 ? 0.5 : 0.41) * (1 - Math.cos(a)), -0.36 + 0.26 * weich(1, 7, i) - l * R * d, [-l * c, Math.cos(a), l * d]]); if (i === 6) merke('schleife'); if (i === 1) merke('schleife0'); } nimm(0, [-0.25, 0.345, -0.08, [0, 1, 0.3]], [-0.51, 0.44, -0.23, [0.05, 0.7, 0.7]]); }
  berg(s < 5 ? -x : -0.72, zh, s < 5 ? 1.34 : 1.12, r, -1); if (s > 2 && s < 5) merke('start', 2);
  // links
  if (s < 7) nimm(0, s < 5 ? [-0.82, 0.36, -0.3] : [-0.93, 0.34, -0.38], [-0.92, 0.27, 0.0]); else if (s < 9) { nimm(0, [-0.93, 0.34, -0.4]); berg(-0.97, 0.05, 0.7, 0.14, 0, 1); }
  else {
    const X = TURM, HI = [0, 0, -1], VO = [0, 0, 1]; nimm(0, [-0.87, 0.46, -0.45], [X, 0.48, -0.2, [0, 0.6, -0.8]], [X, 0.9, -0.09, HI], [X, 1.4, -0.09, HI]);
    if (s < 10) { nimm(0, [X, 1.95, -0.04, [0, 0.6, -0.8]], [X, 2.12, 0.11, [0, 1, 0]], [X, 1.95, 0.26, [0, 0.6, 0.8]]); merke('sturz'); nimm(0, [X, 1.5, 0.31, VO]); }
    else { // Die große Schleife ins All. Ihre Fahrgäste schauen zur Mitte und zum Zuschauer
      nimm(3, [-0.92, 1.72, -0.09, [0.8, 0, -0.5]]); for (let i = 0; i <= 10; i++) { const a = PI * (0.98 - i * 0.153); nimm(3, [0.12 + Math.cos(a) * 1.08, 2.2 + Math.sin(a) * 0.71, -0.08 + i * 0.02, [-Math.cos(a) * 0.55, -Math.sin(a) * 0.55, 0.85]]); if (i === 5) merke('all'); }
      nimm(3, [-0.42, 1.57, 0.2, [0, 0.6, 0.8]], [-0.74, 1.52, 0.28, [-0.1, 0.5, 0.9]], [-0.87, 1.34, 0.31, [-0.05, 0.1, 1]]); nimm(0, [X, 1.08, 0.31, VO]);
    }
    nimm(0, [X, 0.72, 0.31, VO], [-0.86, 0.36, 0.36, [0, 0.5, 0.85]]);
  }
  return { p, bei };
};
// Aus der Strecke wird eine geschlossene Bahn: P und Q sind Ort und Lage in N gleichen Schritten. Bergauf geht es langsam, bergab schnell: vorn(T) sagt, bei welchem Schritt der erste Wagen ist
const N = 512, bahnaus = ({ p, bei }, runde, start) => {
  const n = p.length, M = n * 20, kurve = (l, art) => new THREE.CatmullRomCurve3(l, true, art, 0.5), oben = p.map((q, i) => {
    if (q.h) return V(...q.h).normalize(); const a = p[(i + n - 1) % n].o, c = p[(i + 1) % n].o, vx = c[0] - a[0], vw = c[2] - a[2], d = vx * vx + vw * vw, quer = ((a[0] + c[0]) / 2 - q.o[0]) * vw - ((a[2] + c[2]) / 2 - q.o[2]) * vx, k = klemm(quer * 2 / d ** 1.5, -0.9, 0.9) / Math.sqrt(d); return V(vw * k, 1, -vx * k).normalize();
  }), ort = kurve(p.map(q => V(...q.o)), 'centripetal'), hoch = kurve(oben, 'catmullrom'), roh = Array.from({ length: M + 1 }, (_, i) => ort.getPoint(i / M % 1)), weit = [0]; for (let i = 1; i <= M; i++) weit.push(weit[i - 1] + roh[i].distanceTo(roh[i - 1]));
  const L = weit[M], P = [], Q = [], F = [], O = []; for (let k = 0, i = 0; k < N; k++) { while (weit[i + 1] < k / N * L) i++; const u = (i + (k / N * L - weit[i]) / (weit[i + 1] - weit[i])) / M; P.push(ort.getPoint(u)); O.push(hoch.getPoint(u)); F.push(p[Math.round(u * n) % n].f); }
  for (let k = 0; k < N; k++) { const v = P[(k + 1) % N].clone().sub(P[(k + N - 1) % N]).normalize(), o = O[k].addScaledVector(v, -O[k].dot(v)).normalize(); Q.push(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 0, 0).crossVectors(o, v), o, v))); }
  const zug = Math.round(1.1 / L * N), y = P.map((_, k) => { let h = 0; for (let i = 0; i < zug; i++) h += P[(k + N - i) % N].y; return h / zug; }), lo = Math.min(...y), hi = Math.max(...y), zeit = [0]; for (let k = 0; k < N; k++) zeit.push(zeit[k] + 1 / Math.sqrt(0.3 + 2 * (hi - y[k]) / (hi - lo)));
  const wo = new Float32Array(N + 1); for (let j = 0, k = 0; j <= N; j++) { const u = j / N * zeit[N]; while (k < N - 1 && zeit[k + 1] < u) k++; wo[j] = k + (u - zeit[k]) / (zeit[k + 1] - zeit[k]); }
  const schritt = k => weit[bei[k] * 20] / L * N, wann = k => zeit[Math.round(schritt(k))] / zeit[N], t0 = wann(start);
  return { P, Q, F, L, schritt, eins: N / L, spaeter: k => ((wann(k) - t0 + 1) % 1) * runde, vorn: T => { let u = t0 + (T - AN - 1.2) / runde; u = (u - Math.floor(u)) * N; const i = Math.min(N - 1, Math.floor(u)); return wo[i] + (wo[i + 1] - wo[i]) * (u - i); } };
};
const stelleAufBahn = (o, w, a) => { a = (a % N + N) % N; const i = Math.floor(a) % N, j = (i + 1) % N; o.position.lerpVectors(w.P[i], w.P[j], a - i); o.quaternion.slerpQuaternions(w.Q[i], w.Q[j], a - i); };
// Schiene als Band mit sechs Kanten: links und rechts der helle Rand, dazwischen die Schwellen
const schienen = (w, schritt, leuchtet) => {
  const l = GLEIS.map(() => [[], [], [], []]), n = Math.round(w.L / schritt), S = [[-0.088, 0], [-0.045, 0], [0.045, 0], [0.088, 0], [0.06, -0.075], [-0.06, -0.075]], an = i => Math.round(i / n * N) % N, schnitt = i => S.map(([u, v]) => V(u, v, 0).applyQuaternion(w.Q[an(i)]).add(w.P[an(i)]).toArray());
  for (let i = 0; i < n; i++) { const a = schnitt(i), e = schnitt(i + 1), f = l[w.F[an(i + 0.5)]]; S.forEach((_, j) => { const k = (j + 1) % 6; f[j === 1 ? 1 + i % 2 : j > 2 ? 3 : 0].push([a[j], e[j], e[k]], [a[j], e[k], a[k]]); }); }
  return l.map((q, i) => q.map((d, j) => d.length && t(Dreiecke(d), leuchtet && !j ? LEUCHTRAND[i] : GLEIS[i][j])));
};
// Weiße Stützböcke mit gespreizten Beinen, im Grundriss alle weite, wo unter der Schiene Platz ist
const stuetzen = (w, weite) => {
  const da = []; for (let k = 0; k < N; k += 2) {
    const p = w.P[k], g = hang(p.x, p.z, 0.05), nah = (q, r) => Math.hypot(q.x - p.x, q.z - p.z) < r; if (w.F[k] || p.y - g < 0.24 || V(0, 1, 0).applyQuaternion(w.Q[k]).y < 0.2 || da.some(q => nah(q.p, weite)) || w.P.some((q, j) => Math.min(Math.abs(j - k), N - Math.abs(j - k)) > w.eins * 0.7 && q.y < p.y && nah(q, 0.16))) continue;
    da.push({ p, g, e: V(1, 0, 0).applyQuaternion(w.Q[k]).setY(0).normalize() });
  }
  return da.flatMap(({ p, g, e }) => [-1, 1].map(q => { const u = q * (0.05 + (p.y - g) * 0.1); return stab([p.x + e.x * u, g - 0.06, p.z + e.z * u], [p.x + e.x * q * 0.04, p.y - 0.05, p.z + e.z * q * 0.04], 0.028, WEISS, 4); }));
};
// Wagen mit Blick nach +z, das Küken reißt die Flügel hoch
const fahrgast = [t(ball(0.092, 7, 4), 0xffdc4e, [0, 0.235, -0.01]), t(tuete(0.036, 0.08, 4), ORANGE, [0, 0.215, 0.095], [PI / 2, 0, 0]), ...[-1, 1].flatMap(q => [t(new THREE.OctahedronGeometry(0.025), AUGE, [q * 0.045, 0.262, 0.064]), stab([q * 0.075, 0.13, -0.01], [q * 0.18, 0.29, 0.01], 0.034, 0xffc21f, 4, 0.034)])];
const wagen = i => [t(Kiste(0.22, 0.17, 0.215, 0.06), ROT, [0, 0.07, 0]), t(kasten(0.228, 0.034, 0.19), 0xffffff, [0, 0.07, 0]), ...(i ? [] : [t(ball(0.095, 7, 4), ROT, [0, 0.065, 0.1], [0, 0, 0], [1, 0.8, 0.9]), ...[-1, 1].map(q => t(new THREE.OctahedronGeometry(0.034), 0xfff3a0, [q * 0.055, 0.085, 0.17]))]), ...fahrgast];
// Würstchen im Brötchen mit Senf, das erste hat Augen
const wurst = i => [...[-1, 1].map(q => t(ball(0.105, 7, 4), 0xffdc9c, [q * 0.075, 0.065, 0], [0, 0, 0], [0.62, 0.78, 1.25])), t(ball(0.085, 7, 6), 0xd9482a, [0, 0.13, 0], [PI / 2, 0, 0], [0.95, 2.35, 0.95]), t(Dreiecke([0, 1, 2, 3].flatMap(k => { const a = w => [(w % 2 ? 1 : -1) * 0.036, 0.222 - (w - 2) ** 2 * 0.012, (w - 2) * 0.07], [x, y, u] = a(k), [x2, y2, u2] = a(k + 1); return [[[x, y, u - 0.028], [x2, y2, u2 + 0.028], [x2, y2, u2 - 0.028]], [[x, y, u - 0.028], [x, y, u + 0.028], [x2, y2, u2 + 0.028]]]; })), 0xffe633), ...(i ? [] : augen(0.055, 0.2, 0.14, 0.052, 0.2, 7))];
// Wasserkrone mit Tropfen, sie spritzt hoch, wenn ein Zug durchs Becken fährt
const krone = (rx, rz, h, weit, n, f, g) => t(Dreiecke(kreis(n, 1, (x, y, a) => { const q = (d, k, u) => [Math.cos(a + d) * rx * k, u, Math.sin(a + d) * rz * k], m = PI / n; return [[q(-m, 1, 0), q(m, 1, 0), q(m, 1 + weit * 0.45, h * 0.45)], [q(-m, 1, 0), q(m, 1 + weit * 0.45, h * 0.45), q(-m, 1 + weit * 0.45, h * 0.45)], [q(-m, 1 + weit * 0.45, h * 0.45), q(m, 1 + weit * 0.45, h * 0.45), q(0, 1 + weit, h)]]; })), m => Math.sin(Math.atan2(m.z / rz, m.x / rx) * n * 2) > 0 ? f : g);
const platsch = [krone(0.25, 0.17, 0.5, 0.75, 9, 0xffffff, 0xd9f4ff), krone(0.29, 0.2, 0.34, 0.8, 11, 0x8fe0ff, 0x6fd0fa), kreis(7, 1, (x, y, a, i) => t(Kugel(0.05 - i % 2 * 0.012, 0), i % 2 ? 0xffffff : 0xb4f0ff, [x * 0.46, 0.56 - i % 3 * 0.08, y * 0.34]))];
const funkel = (x, y, w, r, f = 0xfff0a0) => [[0.22, 1.5, 0.22], [1.5, 0.22, 0.22]].map(k => t(new THREE.OctahedronGeometry(r), f, [x, y, w], [0, 0, 0], k));

export const Achterbahn = richte(-3, (b, s) => {
  const [rx, rz] = s < 2 ? [0.8, 0.6] : s < 5 ? [1, 0.74] : s < 10 ? [1.03, 0.78] : [0.88, 0.66]; b.matt(huegel(rx, rz, 0x8370f0, 0.125, 0, s < 10 ? 0 : 0.28));
  // Auf der letzten Stufe wird die Bahn kleiner, damit die Schleife ins All noch ins Bild passt
  versetzt(b, s < 10 ? [0, 0, 0] : [0, -0.015, 0.28], [s < 10 ? 0 : 0.1, 0, 0], s < 10 ? 1 : 0.83, b => {
    const w = bahnaus(strecke(s), [0, 7, 8, 8, 8, 10, 11, 12, 12, 13, 16][s], s < 5 ? 'start' : s === 5 ? 'schleife' : s === 6 ? 'kork' : s < 9 ? 'wasser' : s < 10 ? 'sturz' : 'all'), GROSS = [0, 1.35, 1.2][s] ?? (s < 10 ? 1 : 1.06);
    const [gelb, pink, tuerkis, hell] = schienen(w, s < 9 ? 0.105 : 0.13, s >= 4); b.matt([gelb, pink, tuerkis].map(([rand, ...x]) => { b[s < 4 ? 'matt' : 'licht'](rand); return x; }), stuetzen(w, 0.16)); b.licht(hell);
    // 1 Ein Hügel, ein Wagen. 3 Sechs rote Wagen
    for (let i = 0; i < (s < 3 ? 1 : 6); i++) b.dreht(c => c.matt(wagen(i)), [0, 0, 0], (o, T) => { stelleAufBahn(o, w, w.vorn(T) - i * 0.23 * GROSS * w.eins); o.rotateZ(Math.sin(T * 31 + i * 2) * 0.03); o.scale.setScalar(GROSS); });
    // 4 Schienen mit Lichtern: Der Rand der Schienen leuchtet, bunte Lampen laufen in drei Gruppen um die Bahn
    if (s >= 4) {
      const l = [[], [], []], n = Math.round(w.L / (s < 5 || s > 8 ? 0.34 : 0.27)), r = s < 5 ? 0.12 : 0.085;
      for (let i = 0; i < n; i++) { const k = Math.round(i / n * N) % N; if (w.F[k] === 3 || w.P[k].y < hang(w.P[k].x, w.P[k].z, 0.15)) continue; const e = V(1, 0, 0).applyQuaternion(w.Q[k]); if (e.z + e.y * 0.6 < 0) e.negate(); l[i % 3].push(t(new THREE.OctahedronGeometry(r), [0xffffff, 0x62f3ff, 0xff7ac8][i % 3], e.multiplyScalar(s < 5 ? 0.19 : 0.13).add(w.P[k]).toArray())); }
      l.forEach((x, j) => b.dreht(c => c.licht(x), [0, 0, 0], (o, T) => { o.visible = (T * 1.6 + j / 3) % 1 < 0.7; }));
    }
    const WG = 1.2 * GROSS, T2 = s < 8 ? 0 : w.spaeter(s < 9 ? 'schleife0' : 'kuppe');
    // 7 Platsch ins Wasser: Fährt ein Zug durch das Becken, spritzt es
    if (s >= 7) {
      const X = -0.42, W = 0.51, D = s < 10 ? 0.16 : 0.18; b.matt(huegel(0.38, 0.27, WEISS, D, X, W, 14), huegel(0.325, 0.215, 0x2ba6ff, D + 0.015, X, W, 14));
      const ks = w.schritt('wasser'), nass = a => { const d = ((a - ks) / N + 0.03 + 1) % 1 * w.L - 0.03 * w.L; return klemm(Math.min((d + 0.2) * 5, (1.35 - d) * 3), 0, 1); };
      b.dreht(c => c.licht(platsch), [X, hang(X, W, 0.15), W + 0.02], (o, T) => { const u = Math.max(nass(w.vorn(T)), s >= 8 ? nass(w.vorn(T + T2)) : 0) * (0.9 + 0.1 * Math.sin(T * 19)); o.visible = u > 0.05; o.scale.set(0.6 + 0.5 * u, 0.05 + 1.1 * u, 0.6 + 0.5 * u); });
    }
    // 8 Zug aus Würstchen
    if (s >= 8) for (let i = 0; i < 5; i++) b.dreht(c => c.matt(wurst(i)), [0, 0, 0], (o, T) => { stelleAufBahn(o, w, w.vorn(T + T2) - i * 0.37 * WG * w.eins); o.scale.setScalar(WG); });
    // 9 Turm für den senkrechten Sturz
    if (s >= 9) b.matt(Array.from({ length: s < 10 ? 6 : 5 }, (_, i) => t(kasten(0.34, 0.31, 0.22), i % 2 ? 0xffffff : ROT, [TURM, 0.1 + i * 0.31, 0.11])));
    // 10 Abstecher ins All, um einen Ringplaneten herum. Dort oben gibt es kein Unten: Er schaut so, wie der Zuschauer schaut
    if (s >= 10) {
      b.dreht(c => c.matt(t(ball(0.37, 12, 8), m => Math.abs(m.y + 0.06) < 0.11 ? 0x8ff5e2 : 0x22cdb4), t(new THREE.RingGeometry(0.45, 0.6, 22, 1).rotateX(-PI / 2 + 0.38), 0xffc23a), augen(0.135, 0.1, 0.28, 0.11, 0.1, 9), t(new THREE.CircleGeometry(0.1, 7, PI, PI), 0x14506a, [0, -0.06, 0.4], [0.1, 0, 0])), [0.16, 2.1, -0.04], (o, T) => { o.rotation.set(-0.62 + Math.sin(T * 0.9) * 0.06, Math.sin(T * 0.7) * 0.3, -1.25 + Math.sin(T * 0.5) * 0.1); });
      for (const j of [0, 1]) b.dreht(c => c.licht(j ? [funkel(1.2, -0.45, 0, 0.13), funkel(-1.28, 0.6, 0, 0.14)] : [funkel(1.26, 0.4, 0, 0.16), funkel(-1.45, -0.3, 0, 0.12)]), [0.12, 2.2, 0], (o, T) => { o.scale.setScalar(1 + Math.sin(T * 2.6 + j * PI) * 0.07); });
    }
  });
}, [-0.09, -0.04]);
