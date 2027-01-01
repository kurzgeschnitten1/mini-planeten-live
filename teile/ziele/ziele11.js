// Zeitalter 11 (Sonnenkrone): Diamantplanet und Lichtermeer. Die Welten im Raum des Planeten, die Fundstücke rund 1 groß, die Denkmäler rund 2,4 hoch
import { THREE, V, t, Kugel, Rohr, Kegel, Kiste, Reif, Dreh, Dreiecke, bewege, PI } from '../bausteine.js';
import { kasten } from '../grundlagen.js';
import { klemm, misch, weich } from '../huhn.js';
import { AN, fuege, grosskreis, richtung } from '../bausatz.js';
import { KUEKEN, NACHT, SCHNABEL, mal, scheibe, stab, wicht } from '../figuren.js';
import { GOLD, feld, los, umlauf } from '../zutaten.js';
import { FUNKEL, aufrecht, fluegel, kueken, passt, schimmer, stelle, steht, sternform } from '../welten/helfer.js';

const RAD = PI / 180, RUND = 2 * PI;
// ---------- Werkzeug ----------
const rund = (r, n = 7, m = 5) => new THREE.SphereGeometry(r, n, m), stern = (f, q = 0.45) => [t(FUNKEL, f), t(FUNKEL, f, [0, 0, 0.004], [0, 0, PI / 4], [q, q, 1])];
// Gitter aus freien Punkten: ort(u, v) von 0 bis 1, farbe(u, v)
const raster = (n, m, ort, farbe, streu = 0) => { const l = [], f = []; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const A = ort(i / n, j / m), B = ort((i + 1) / n, j / m), C = ort((i + 1) / n, (j + 1) / m), D = ort(i / n, (j + 1) / m), uv = [(i + 0.5) / n, (j + 0.5) / m]; l.push([A, B, C], [A, C, D]); f.push(uv, uv); } let k = -1; return t(Dreiecke(l), typeof farbe === 'function' ? () => farbe(...f[++k]) : farbe, [0, 0, 0], [0, 0, 0], [1, 1, 1], streu); };
// Farben je Bild neu mischen: f(Nummer des Dreiecks, Farbe) ändert die Farbe an Ort und Stelle
const faerbe = (m, f) => { const g = m.geometry, c = g.attributes.color, R = g.userData.farbe ??= c.array.slice(), x = [0, 0, 0]; for (let i = 0; i < R.length; i += 9) { x[0] = R[i]; x[1] = R[i + 1]; x[2] = R[i + 2]; f(i / 9, x); for (let k = 0; k < 9; k++) c.array[i + k] = x[k % 3]; } c.needsUpdate = true; };
// Ecken der Dreiecke in einem Gitter aus n mal m Feldern. Jeder Punkt wird so nur einmal gerechnet und dann verteilt
const ECKEN = [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]], gitter = (n, m) => mal(n, i => mal(m, j => ECKEN.map(([c, d]) => (i + c) * (m + 1) + j + d)));
// Gitter mit weichen Farbverläufen: farbe(u, v, T, x) füllt x mit rot, grün, blau je Ecke. netz.male(o, T) mischt neu
const fluss = (n, m, ort, farbe) => { const E = gitter(n, m), l = mal(n + 1, i => mal(m + 1, j => [ort(i / n, j / m)])), R = new Float64Array(l.length * 3), x = [0, 0, 0], male = (g, T) => { const c = g.attributes.color, C = c.array; let h = 0, o = 0; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { farbe(i / n, j / m, T, x); R[h++] = x[0]; R[h++] = x[1]; R[h++] = x[2]; } for (const e of E) { C[o++] = R[e * 3]; C[o++] = R[e * 3 + 1]; C[o++] = R[e * 3 + 2]; } c.needsUpdate = true; return g; }; return { geo: male(t(Dreiecke([E.map(e => l[e])]), 0xffffff), AN), male: (m, T) => male(m.geometry, T) }; };
const ton = f => new THREE.Color(f).toArray(), mische = (x, A, B, k) => { for (let i = 0; i < 3; i++) x[i] = A[i] + (B[i] - A[i]) * k; return x; };
// Streifen aus freien Punkten, die sich in jedem Bild bewegen: k Streifen, n lang, m breit. ort(k, u, v, T) gibt [x, y, z], farbe(k, u, v, T, x) füllt x. Mehrere Lagen [k, n, m, ort, farbe] teilen sich ein Netz
const tuch = (...lagen) => {
  const L = (typeof lagen[0] === 'number' ? [lagen] : lagen).map(l => [...l, gitter(l[1], l[2]), new Float64Array((l[1] + 1) * (l[2] + 1) * 6)]), N = L.reduce((s, l) => s + l[0] * l[5].length, 0), x = [0, 0, 0];
  const stell = (g, T) => { const p = g.attributes.position, c = g.attributes.color, A = p.array, B = c.array; let o = 0;
    for (const [k, n, m, ort, farbe, E, R] of L) for (let a = 0; a < k; a++) { let h = 0; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const q = ort(a, i / n, j / m, T); farbe(a, i / n, j / m, T, x); R[h++] = q[0]; R[h++] = q[1]; R[h++] = q[2]; R[h++] = x[0]; R[h++] = x[1]; R[h++] = x[2]; }
      for (const e of E) for (let d = 0, r = e * 6; d < 3; d++, o++) { A[o] = R[r + d]; B[o] = R[r + 3 + d]; } }
    p.needsUpdate = c.needsUpdate = true; return g; };
  return { geo: stell(t(Dreiecke([Array.from({ length: N }, () => [0, 0, 0])]), 0xffffff), AN), stell: (m, T) => { m.frustumCulled = false; stell(m.geometry, T); } };
};
// Sammelstelle: Was einzeln treibt, hüpft oder blinkt, kommt je Stoff in ein gemeinsames Netz, sonst kostet jedes Stück einen eigenen Zeichenaufruf.
// dazu(stoff, teile, (o, T) => …) meldet ein Stück an, eine zurückgegebene Matrix wirkt darin zuerst. fertig(frei) baut die Netze
const hilf = new THREE.Object3D(), kehr = new THREE.Matrix3(), sammler = () => { const l = {}; return {
  dazu(stoff, teile, stellt) { const s = [teile].flat(9), { position, normal } = fuege(s).attributes; (l[stoff] ??= []).push([s, stellt, position.array, normal.array]); },
  fertig(frei) { for (const [stoff, S] of Object.entries(l)) frei(c => c[stoff](S.map(s => s[0])), (o, T) => { const g = o.children[0].geometry.attributes, A = g.position.array, B = stoff === 'matt' || stoff === 'glanz' ? g.normal.array : null; let j = 0; o.children[0].frustumCulled = false;
    for (const [, stellt, P, Q] of S) { hilf.position.set(0, 0, 0); hilf.rotation.set(0, 0, 0); hilf.scale.set(1, 1, 1); const innen = stellt(hilf, T), M = hilf.matrix; hilf.updateMatrix(); if (innen?.isMatrix4) M.multiply(innen); const e = M.elements, n = B && kehr.getNormalMatrix(M).elements;
      for (let i = 0; i < P.length; i += 3, j += 3) for (let k = 0; k < 3; k++) { A[j + k] = e[k] * P[i] + e[4 + k] * P[i + 1] + e[8 + k] * P[i + 2] + e[12 + k]; if (B) B[j + k] = n[k] * Q[i] + n[3 + k] * Q[i + 1] + n[6 + k] * Q[i + 2]; } }
    g.position.needsUpdate = true; if (B) g.normal.needsUpdate = true; }); }
}; };
// Weicher Lichthof um eine Lampe: innen hell, nach außen nichts mehr
const glut = (r, farbe, kraft = 1, ort = [0, 0, 0], hoch = 2.6, innen = 0, n = 12, m = 3) => { const F = ton(farbe), f = fluss(n, m, (u, v) => { const q = innen + (r - innen) * v; return [Math.cos(u * RUND) * q + ort[0], Math.sin(u * RUND) * q + ort[1], ort[2]]; }, (u, v, T, x) => { const k = kraft * (1 - v) ** hoch; x[0] = F[0] * k; x[1] = F[1] * k; x[2] = F[2] * k; }); return f.geo; };
// Schlauch mit wechselnder Dicke d(u) durch Punkte
const ast = (punkte, d, n, k, farbe) => { const K = new THREE.CatmullRomCurve3(punkte.map(q => V(...q))), g = new THREE.TubeGeometry(K, n, 1, k), p = g.attributes.position; for (let i = 0; i <= n; i++) { const m = K.getPointAt(i / n), r = Math.max(0.004, d(i / n)); for (let j = 0; j <= k; j++) { const a = i * (k + 1) + j; p.setXYZ(a, m.x + (p.getX(a) - m.x) * r, m.y + (p.getY(a) - m.y) * r, m.z + (p.getZ(a) - m.z) * r); } } return t(g, farbe); };
const auge = (x, y, z, r, dx = 0, dy = 0) => [t(scheibe(r, 11), 0xffffff, [x, y, z]), t(scheibe(r * 0.56, 9), NACHT, [x + dx * r, y + dy * r, z + 0.012]), t(scheibe(r * 0.19, 6), 0xffffff, [x + dx * r + r * 0.2, y + dy * r + r * 0.24, z + 0.022])], mund = (r, y, z, f = NACHT, x = 0, dick = 0.18) => t(new THREE.TorusGeometry(r, r * dick, 4, 9, PI), f, [x, y, z], [0, 0, PI]);
const herz = (r, f) => t(feld(mal(14, i => { const a = i / 14 * RUND; return [[Math.sin(a) ** 3 * r, (0.81 * Math.cos(a) - 0.32 * Math.cos(2 * a) - 0.13 * Math.cos(3 * a) - 0.06 * Math.cos(4 * a)) * r]]; })), f);
// Knopfauge mit Glanzpunkt, sitzt schräg auf runden Köpfen
const knopf = (x, y, z, r, gier = 0) => [t(scheibe(r, 10), NACHT, [x, y, z], [-0.08, gier, 0], [1, 1.15, 1]), t(scheibe(r * 0.36, 7), 0xffffff, [x + r * 0.3, y + r * 0.4, z + 0.014], [-0.08, gier, 0])];
const zwinker = (T, i) => { const u = umlauf(T, 0.2 + 0.12 * los(i + 3), los(i * 5 + 1)); return u > 0.92 ? Math.max(0.06, Math.abs(1 - (u - 0.92) / 0.04)) : 1; };

// ---------- Edelsteine ----------
// Kleiner Brillant, die breiteste Stelle bei y = 0, Tafel oben: 30 Dreiecke
const klunker = (r, [f1, f2, f3, f4 = f3], n = 8, tafel = 0.56, oben = 0.36, tief = 0.85) => { const T = k => [Math.sin(k / n * RUND) * r * tafel, r * oben, Math.cos(k / n * RUND) * r * tafel], G = k => [Math.sin((k + 0.5) / n * RUND) * r, 0, Math.cos((k + 0.5) / n * RUND) * r], C = [0, -r * tief, 0], l = [], f = []; for (let k = 0; k < n; k++) { if (k > 1) { l.push([T(0), T(k - 1), T(k)]); f.push(f1); } l.push([T(k), G(k), T(k + 1)], [G(k - 1), G(k), T(k)], [G(k - 1), C, G(k)]); f.push(k % 2 ? f2 : f1, k % 2 ? f3 : f2, k % 2 ? f4 : f2); } let j = -1; return t(Dreiecke(l), () => f[++j]); };
const RUBIN = [0xffc2d8, 0xff6c9f, 0xf0276d, 0xc9114f], SAPHIR = [0xbfe4ff, 0x54a8ff, 0x2470f0, 0x1a4fc4], SMARAGD = [0xc9ffe0, 0x4fe0a0, 0x12b877, 0x0b8a5c], TOPAS = [0xfff3b0, 0xffd23f, 0xffa51f, 0xe8801a], BRILLANT = [0xffffff, 0xdcf5ff, 0xa6e2ff, 0x7accff], ROSA = [0xffeaf6, 0xffb8e0, 0xff7cc4, 0xf25aae];

// ---------- Der große Diamant ----------
// Punkt aus Abstand zur Achse, Winkel (0 vorn, plus rechts) und Höhe. Vielecke werden rundum etwas eingerückt, dazwischen scheint der helle Kern als Kante durch
const P = (r, a, y) => V(Math.sin(a * RAD) * r, y, Math.cos(a * RAD) * r);
const einruecken = (p, e) => p.map((q, i) => { const a = p[(i + p.length - 1) % p.length].clone().sub(q).normalize(), b = p[(i + 1) % p.length].clone().sub(q).normalize(), s = Math.sqrt(Math.max(0.02, (1 - a.dot(b)) / 2)); return q.clone().addScaledVector(a.add(b).normalize(), e / s); });
const faecher = p => p.slice(2).map((q, i) => [p[0].toArray(), p[i + 1].toArray(), q.toArray()]);
// Brillantschliff: Tafel, acht Kronenflächen, Rundiste, Spitze. Die Kronenflächen berühren eine Kugel mit Halbmesser 2,93, darauf steht alles wie auf einem Planeten
const SCHLIFF = (() => {
  const H = 2.93, kr = Math.cos(52 * RAD), ky = Math.sin(52 * RAD), c22 = Math.cos(22.5 * RAD), yt = 2.6, rt = (H - yt * ky) / kr, rg = 3.9, yg = (H - rg * kr) / ky, yu = yg - 0.14, yc = -3.92, fs = 0.38, rs = (rt + fs * (rg - rt)) / c22, ys = yt - fs * (yt - yg), fl = 0.62, rl = rg * (1 - fl) / c22, yl = yu - fl * (yu - yc);
  const A = k => -9 + 45 * k, T = k => P(rt, A(k), yt), S = k => P(rs, A(k) + 22.5, ys), G = k => P(rg, A(k), yg), Q = k => P(rg, A(k) + 22.5, yg), g = k => P(rg, A(k), yu), q = k => P(rg, A(k) + 22.5, yu), L = k => P(rl, A(k) + 22.5, yl), C = P(0, 0, yc), M = P(0, 0, yt);
  const W = 0xffffff, H1 = 0xc4ecff, H2 = 0x7fd0ff, H3 = 0x46a8f2, R1 = 0xffd3ec, R2 = 0xff9dd4, R3 = 0xf56fb8, krone = [], unten = [], z = (l, f, ...p) => l.push({ p, f });
  for (let k = 0; k < 8; k++) { const h = k % 2;
    z(krone, h ? 0xeaf8ff : 0xffeef8, M, T(k), T(k + 1)); z(krone, [H2, R2][h], T(k), S(k), T(k + 1)); z(krone, [W, H1][h], T(k), S(k - 1), G(k)); z(krone, [H1, R1][h], T(k), G(k), S(k)); z(krone, [H3, R2][h], S(k), G(k), Q(k)); z(krone, [R1, H2][h], S(k), Q(k), G(k + 1));
    z(unten, W, G(k), g(k), q(k), Q(k)); z(unten, 0xd8f3ff, Q(k), q(k), g(k + 1), G(k + 1)); z(unten, [H2, R3][h], g(k), L(k), q(k)); z(unten, [R2, H3][h], q(k), L(k), g(k + 1)); z(unten, [H1, H3][h], g(k), L(k - 1), C); z(unten, [H3, R1][h], g(k), C, L(k)); }
  const ebenen = [...krone, ...unten].map(({ p: [a, b, c] }) => { const n = b.clone().sub(a).cross(c.clone().sub(a)).normalize(), d = n.dot(a); return d < 0 ? [n.negate(), -d] : [n, d]; });
  return { krone, unten, rg, yg, ebenen };
})();
// Abstand der Oberfläche vom Mittelpunkt in Richtung v und die Normale der Fläche, die dort liegt
const stein = v => { let r = 99, n = null; for (const [m, d] of SCHLIFF.ebenen) { const c = v.dot(m); if (c > 1e-4 && d / c < r) { r = d / c; n = m; } } return [r, n]; }, hoch = (l, b) => stein(richtung([l, b]))[0] - 3;

// ---------- Bewohner des Diamanten ----------
// Hamster mit Backen voller Klunker: Er schiebt noch einen Stein nach, dann beult sich eine Backe. Rund 1,35 hoch
const hamster = b => {
  const F = 0xf7a83e, D = 0xdd8428, C = 0xfff4e2, R = 0xff9ab2, takt = (T, v = 0.3) => umlauf(T, v, 0.1);
  b.matt(t(rund(0.5, 11, 7), F, [0, 0.47, -0.02], [0, 0, 0], [1.05, 0.98, 0.94]), t(rund(0.4, 10, 6), C, [0, 0.42, 0.16], [0, 0, 0], [0.92, 0.95, 0.85]), [-1, 1].map(q => t(rund(0.15, 7, 4), R, [q * 0.24, 0.07, 0.38], [0, 0, 0], [0.9, 0.5, 1.35])));
  b.dreht(k => {
    k.matt(t(rund(0.45, 12, 8), F, [0, 0, 0], [0, 0, 0], [1.08, 0.92, 0.94]), t(rund(0.2, 8, 5), C, [0, -0.1, 0.33], [0, 0, 0], [1.1, 0.75, 0.6]), [-1, 1].flatMap(q => [t(rund(0.15, 8, 5), D, [q * 0.33, 0.37, -0.04], [0, 0, 0], [1, 1, 0.5]), t(scheibe(0.095, 8), R, [q * 0.33, 0.37, 0.045]), knopf(q * 0.17, 0.1, 0.415, 0.088, q * 0.35), t(scheibe(0.05, 6), 0xffffff, [q * 0.19, 0.27, 0.385], [-0.5, q * 0.35, 0], [1, 0.6, 1])]), t(rund(0.05, 6, 4), 0xe8557f, [0, 0.0, 0.47], [0, 0, 0], [1.25, 0.8, 0.8]), t(scheibe(0.13, 10), 0x8a2348, [0, -0.17, 0.465], [0, 0, 0], [1.15, 0.85, 1]), [-1, 1].map(q => t(kasten(0.052, 0.085, 0.03), 0xffffff, [q * 0.03, -0.095, 0.48])));
    k.glanz(bewege([klunker(0.085, SMARAGD, 6)], [-0.105, -0.17, 0.5], [0.7, 0.4, 0.5]), bewege([klunker(0.085, SAPHIR, 6)], [0.105, -0.19, 0.5], [0.7, 0, -0.5]));
    for (const q of [-1, 1]) k.dreht(c => c.matt(t(rund(0.35, 12, 8), F, [0, 0, 0], [0, 0, 0], [1, 0.98, 0.9]), t(rund(0.27, 10, 6), C, [q * -0.02, -0.05, 0.12], [0, 0, 0], [0.98, 0.9, 0.85]), t(rund(0.1, 7, 5), F, [q * 0.2, 0.2, 0.17]), t(rund(0.1, 7, 5), F, [q * 0.3, -0.08, 0.14])), [q * 0.42, -0.15, 0.12], (o, T) => { const u = takt(T), k = u > 0.5 ? Math.exp(-(u - 0.5) * 7) * Math.sin((u - 0.5) * 44) * 0.22 + 0.12 * (1 - weich(0.8, 1, u)) : 0, s = 1 + Math.max(-0.12, k) * (q > 0 ? 1 : 0.35); o.scale.set(s, s, s); });
  }, [0, 1.02, 0.05], (o, T) => { const u = takt(T); o.rotation.set(-0.1 * weich(0.2, 0.45, u) * (1 - weich(0.5, 0.6, u)), Math.sin(T * 0.9) * 0.1, Math.sin(u * RUND) * 0.05); });
  // Der große Stein kommt vom Haufen hoch und verschwindet im Mund, beide Pfoten schieben
  const hebt = T => { const u = takt(T); return [weich(0.02, 0.34, u), weich(0.4, 0.52, u), weich(0.62, 0.95, u)]; };
  b.dreht(c => c.glanz(klunker(0.25, RUBIN)), [0, 0.4, 0.8], (o, T) => { const [h, r] = hebt(T); o.position.set(0, misch(0.36, 0.83, h), misch(0.8, 0.86, h) - r * 0.34); o.scale.setScalar(Math.max(0.001, Math.min(1, h * 6) * (1 - r) ** 0.6)); o.rotation.set(0.9, 0, Math.sin(T * 3) * 0.08); });
  for (const q of [-1, 1]) b.dreht(c => c.matt(ast([[0, 0, 0], [q * 0.06, 0.04, 0.2], [q * -0.06, 0.1, 0.4]], u => 0.1 - 0.02 * u, 4, 6, F), t(rund(0.09, 6, 4), R, [q * -0.07, 0.11, 0.42])), [q * 0.36, 0.62, 0.3], (o, T) => { const [h, r, z] = hebt(T); o.rotation.x = 0.55 - h * 0.75 - r * 0.1 + z * 0.9 * (1 - h); });
  b.glanz([[0.62, 0.1, 0.42, 0.17, SAPHIR, 0], [0.86, 0.1, 0.2, 0.2, TOPAS, 1], [0.62, 0.12, 0.08, 0.2, SMARAGD, 2], [-0.66, 0.11, 0.36, 0.19, ROSA, 3], [-0.82, 0.09, 0.08, 0.16, TOPAS, 4], [0.7, 0.32, 0.22, 0.16, RUBIN, 5]].map(([x, y, z, r, f, i]) => bewege([klunker(r, f, 6)], [x, y, z], [0.7 + i * 0.5, i, 0.4 - i * 0.3])));
};
// Waschbär als Fensterputzer in der Gondel. Die Fläche liegt links, er dreht sich halb zum Bild
const waschbaer = b => {
  const G = 0x9aa3c4, D = 0x3b3a63, H = 0xf4f6ff, S = 0xe9ecff;
  b.matt(t(kasten(1.2, 0.09, 0.66), 0xe88a12, [0, -0.05, 0]), t(Kiste(1.24, 0.2, 0.07, 0.03), GOLD, [0, 0.36, 0.33]), t(Kiste(1.24, 0.14, 0.07, 0.03), GOLD, [0, 0.08, 0.33]), t(Kiste(0.07, 0.2, 0.62, 0.03), GOLD, [0.6, 0.36, 0]), [-0.58, 0, 0.58].map(x => t(kasten(0.07, 0.44, 0.07), 0xe88a12, [x, 0.18, 0.31])), [-0.58, 0.58].flatMap(x => [stab([x, 0.36, 0.31], [x * 0.92, 0.95, 0], 0.022, S, 4), stab([x, 0.36, -0.31], [x * 0.92, 0.95, 0], 0.022, S, 4), stab([x * 0.92, 0.95, 0], [x * 0.92, 2.1, 0], 0.022, S, 4)]));
  // Eimer mit Schaum hängt außen
  b.matt(t(Rohr(0.17, 0.13, 0.26, 9), 0x19c8d8, [0.32, 0.22, 0.52]), mal(6, i => t(rund(0.075 + los(i) * 0.03, 6, 4), 0xffffff, [0.32 + Math.sin(i * 1.05) * 0.1, 0.37 + (i % 2) * 0.04, 0.52 + Math.cos(i * 1.05) * 0.1])));
  b.dreht(c => {
    c.matt(t(rund(0.32, 9, 7), G, [0, 0.36, 0], [0, 0, 0], [1, 1.2, 0.9]), t(rund(0.23, 8, 6), H, [0, 0.36, 0.13], [0, 0, 0], [0.95, 1.15, 0.85]));
    // Ringelschwanz schwenkt nach hinten hinaus
    c.dreht(d => d.matt(ast([[0, 0, 0], [0.12, 0.1, -0.28], [0.2, 0.34, -0.5], [0.16, 0.62, -0.6]], u => 0.08 + 0.09 * Math.sin(Math.min(1, u * 1.15) * PI * 0.8), 9, 7, m => Math.floor(m.length() * 7.4) % 2 ? D : G)), [0, 0.2, -0.22], (o, T) => { o.rotation.y = Math.sin(T * 2.1) * 0.25; o.rotation.z = Math.sin(T * 1.6) * 0.12; });
    c.dreht(k => { k.matt(t(rund(0.36, 11, 7), G, [0, 0, 0], [0, 0, 0], [1.16, 0.92, 0.88]), [-1, 1].flatMap(q => [t(Kegel(0.13, 0.24, 5), G, [q * 0.27, 0.31, 0], [0, 0, -q * 0.35]), t(Kegel(0.075, 0.15, 4), H, [q * 0.265, 0.3, 0.055], [0, 0, -q * 0.35]), t(rund(0.15, 8, 5), D, [q * 0.17, 0.01, 0.235], [0, q * 0.45, -q * 0.5], [1.2, 0.8, 0.5]), t(scheibe(0.09, 9), H, [q * 0.18, 0.165, 0.3], [-0.45, q * 0.4, -q * 0.32], [1.3, 0.5, 1]), t(scheibe(0.075, 9), 0xffffff, [q * 0.165, 0.02, 0.33], [-0.05, q * 0.3, 0]), t(scheibe(0.046, 8), NACHT, [q * 0.165 - 0.02, 0.02, 0.342], [-0.05, q * 0.3, 0]), t(rund(0.14, 7, 5), H, [q * 0.29, -0.12, 0.13], [0, 0, 0], [1, 0.8, 0.8])]), t(rund(0.15, 8, 6), H, [0, -0.1, 0.29], [0, 0, 0], [1.05, 0.72, 0.95]), t(rund(0.055, 6, 4), NACHT, [0, -0.045, 0.43], [0, 0, 0], [1.25, 0.85, 0.8])); k.licht(mund(0.055, -0.13, 0.436, NACHT, 0, 0.24)); }, [0, 0.96, 0.05], (o, T) => { o.rotation.set(Math.sin(T * 3) * 0.05, 0.3 + Math.sin(T * 0.8) * 0.14, Math.sin(T * 1.5) * 0.06); });
    // Arm mit Abzieher fährt über die Fläche
    c.dreht(d => { d.matt(ast([[0, 0, 0], [0.04, -0.04, 0.22], [0, 0.02, 0.4]], () => 0.075, 4, 6, G), t(rund(0.085, 6, 4), D, [0, 0.02, 0.42]), stab([0, -0.06, 0.4], [0, 0.12, 0.74], 0.028, 0xff4f8b, 5), t(Kiste(0.42, 0.07, 0.08, 0.02), 0xff4f8b, [0, 0.13, 0.76]), t(kasten(0.42, 0.05, 0.03), NACHT, [0, 0.13, 0.815])); }, [-0.14, 0.62, 0.22], (o, T) => { const u = umlauf(T, 0.32); o.rotation.x = -0.55 + 1.05 * (u < 0.62 ? weich(0, 0.62, u) : 1 - weich(0.68, 1, u)); });
    c.matt(ast([[0.22, 0.66, 0.05], [0.36, 0.46, 0.14], [0.26, 0.34, 0.3]], () => 0.07, 4, 5, G), t(rund(0.08, 6, 4), D, [0.26, 0.34, 0.32]));
  }, [0.02, 0, -0.02], (o, T) => { o.rotation.y = -0.95; o.position.y = Math.abs(Math.sin(T * 1.0)) * 0.03; });
};
// Elster in einem Nest voller Schmuck: langer Schwanz, weißer Bauch, im Schnabel baumelt noch ein Ring. Schaut nach +x
const elster = b => {
  const S = 0x2a2758, W = 0xffffff, B = 0x2f86ff, G = 0x14c2b4;
  b.matt(t(Reif(0.4, 0.14, 11), 0xb3713d, [0, 0, 0], [PI / 2, 0, 0], [1, 1, 0.9]), t(Rohr(0.38, 0.2, 0.2, 9), 0x8a5230, [0, -0.1, 0]), mal(9, i => { const a = i * 0.7; return stab([Math.sin(a) * 0.34, -0.05 + los(i) * 0.1, Math.cos(a) * 0.34], [Math.sin(a + 0.8) * 0.62, 0.02 + los(i + 5) * 0.16, Math.cos(a + 0.8) * 0.56], 0.024, i % 2 ? 0xc98a52 : 0x8a5230, 4); }), mal(8, i => t(rund(0.062, 6, 4), W, [-0.36 + i * 0.085, -0.08 - Math.sin((i + 0.5) / 8 * PI) * 0.27, 0.52])));
  b.glanz(bewege([klunker(0.17, RUBIN, 6)], [0.33, 0.15, 0.3], [0.5, 0, -0.4]), bewege([klunker(0.15, SMARAGD, 6)], [-0.36, 0.14, 0.28], [0.6, 1, 0.5]), bewege([klunker(0.13, TOPAS, 6)], [0, 0.15, 0.43], [0.8, 0, 0]));
  b.dreht(c => {
    c.matt(t(rund(0.31, 10, 7), m => m.y < 0.02 && m.x > -0.2 ? W : S, [0, 0, 0], [0, 0, 0], [1.2, 0.95, 0.9]), [-1, 1].map(q => t(rund(0.22, 8, 5), m => m.x > 0.07 ? W : m.y < -0.04 ? B : S, [-0.08, 0.05, q * 0.24], [0, 0, 0.35], [1.25, 0.7, 0.35])));
    c.dreht(d => d.matt([-1, 1].map(q => t(feld([[0, -0.06], [0, 0.06], [-0.6, 0.15], [-0.84, 0.13], [-0.93, 0.0], [-0.84, -0.13], [-0.6, -0.13]]), S, [0, 0, q * 0.02])), [-1, 1].map(q => t(feld([[-0.12, -0.02], [-0.12, 0.03], [-0.6, 0.09], [-0.8, 0.07], [-0.86, 0.0], [-0.8, -0.05], [-0.6, -0.05]]), G, [0, 0, q * 0.034])), [-1, 1].map(q => t(feld([[-0.2, -0.004], [-0.2, 0.012], [-0.76, 0.03], [-0.76, -0.016]]), B, [0, 0, q * 0.046]))), [-0.28, 0.04, 0], (o, T) => { o.rotation.z = -0.75 - Math.max(0, Math.sin(T * 1.9)) ** 6 * 0.4; });
    c.dreht(k => { k.matt(t(rund(0.24, 10, 7), S), t(Kegel(0.085, 0.36, 5), 0x15132e, [0.34, -0.03, 0], [0, 0, -PI / 2]), [-1, 1].map(q => [t(scheibe(0.1, 10), W, [0.09, 0.07, q * 0.218], [0, q > 0 ? 0.38 : PI - 0.38, 0]), t(scheibe(0.056, 8), NACHT, [0.115, 0.06, q * 0.225], [0, q > 0 ? 0.38 : PI - 0.38, 0])])); k.dreht(r => { r.glanz(t(Reif(0.13, 0.032, 14), GOLD, [0, -0.13, 0]), bewege([klunker(0.105, RUBIN, 6)], [0, -0.3, 0], [PI, 0, 0])); }, [0.44, -0.05, 0], (o, T) => { o.rotation.z = Math.sin(T * 3.1) * 0.3; }); }, [0.26, 0.36, 0], (o, T) => { const u = umlauf(T, 0.26); o.rotation.set(0, u < 0.45 ? -0.35 : u < 0.8 ? -1.1 : -0.7, u < 0.45 ? 0.1 : -0.12); });
  }, [-0.02, 0.36, 0], (o, T) => { o.position.y = 0.36 + Math.abs(Math.sin(T * 2.4)) * 0.03; });
};

// ---------- Bewohner des Lichtermeers ----------
// Quallen: Glocke aus Licht mit hellen Streifen, darunter wehen Fäden. Beim Zusammenziehen steigen sie
const qualle = (c, r, [hell, voll, tief], { n = 12, m = 5, faeden = 6, lang = 2.4, arme = 3, breit = 0.09, tempo = 0.45, ab = 0, fein = 9 } = {}) => {
  const H = ton(hell), F = ton(voll), D = ton(tief), puls = T => Math.sin(umlauf(T, tempo, ab) * RUND), glocke = [1, n, m, (k, u, v, T) => { const p = puls(T - v * 0.12), a = u * RUND, w1 = v * PI * 0.56, q = Math.sin(w1) * (1 + 0.07 * p * v * v * 2), zack = v > 0.99 ? 0.07 * Math.cos(u * n * PI) : 0; return [Math.sin(a) * q * r, (Math.cos(w1) * 0.92 * (1 - 0.05 * p) - zack) * r, Math.cos(a) * q * r]; }, (k, u, v, T, x) => { const s = Math.round(u * n) % 2; mische(x, H, F, klemm(v * 1.5 - (s ? 0.1 : 0.35))); if (v > 0.75) mische(x, x, D, (v - 0.75) * 2.6 * (s ? 1 : 0.4)); }];
  const faden = [faeden, fein, 1, (k, u, v, T) => { const a = (k + 0.5) / faeden * RUND, q = 0.82 * r * (1 + 0.07 * puls(T - u * 0.6)), z = u * lang * r, s = Math.sin(u * 5.2 - T * 2.1 + k * 1.9) * 0.2 * u * r; return [Math.sin(a) * q * (1 - 0.35 * u) + s + (v - 0.5) * breit * r * 2 * (1 - 0.75 * u), -0.12 * r - z + Math.sin(k * 5) * 0.2 * r * u, Math.cos(a) * q * (1 - 0.3 * u)]; }, (k, u, v, T, x) => { mische(x, k % 2 ? H : F, D, u * 0.8); const l = (0.5 + 0.5 * Math.sin(u * 7 - T * 3 + k)) ** 6; mische(x, x, H, l * 0.8); }];
  const wedel = [arme, fein - 1, fein > 7 ? 2 : 1, (k, u, v, T) => { const q = (k - (arme - 1) / 2) * 0.34 * r, s = Math.sin(u * 4 - T * 1.7 + k * 2.1) * 0.13 * r * u; return [q + s + (v - 0.5) * r * 0.42 * (1 - u) ** 0.7 * (1 + 0.25 * Math.sin(u * 16 + k)), -0.1 * r - u * lang * 0.62 * r, 0.12 * r * Math.sin(k * 2 + 1) + Math.abs(v - 0.5) * 0.1 * r]; }, (k, u, v, T, x) => mische(x, H, F, klemm(u * 0.9 + Math.abs(v - 0.5) * 0.5))];
  const boden = [1, n, 1, (k, u, v, T) => { const s = 0.94 * r * v * (1 + 0.12 * puls(T - 0.12)); return [Math.cos(u * RUND) * s, -0.06 * r, Math.sin(u * RUND) * s]; }, (k, u, v, T, x) => mische(x, D, D, 0)], netz = tuch(boden, glocke, wedel, faden);
  c.dreht(d => d.licht(netz.geo), [0, 0, 0], (o, T) => netz.stell(o.children[0], T));
};
// Papierlaterne: Tonne aus hellen Rippen mit Deckel und Quaste
const papierlaterne = (r, hell, voll, h = 1.1, n = 8) => [t(Dreh([[r * 0.6, -h * r], [r, -h * r * 0.4], [r, h * r * 0.4], [r * 0.6, h * r]], n), m => Math.abs(m.y) < h * r * 0.35 ? hell : voll), t(Kegel(r * 0.76, r * 0.42, 8), 0x7a2f8a, [0, h * r + r * 0.2, 0]), t(Kegel(r * 0.72, r * 0.3, 8), 0x7a2f8a, [0, -h * r - r * 0.14, 0], [PI, 0, 0]), t(Kegel(r * 0.17, r * 0.62, 4), 0xff5f8a, [0, -h * r - r * 0.46, 0], [PI, 0, 0])];
// Laternenfisch mit lesendem Küken, Ursprung an der Wasserlinie, rund 1,6 hoch
const leselampe = b => {
  const K = 0xff7a52, H = 0xffe7c4, D = 0xe0502f, F = 0xffc23a;
  b.dreht(f => {
    f.matt(t(rund(0.66, 13, 9), m => m.y < -0.14 && m.z > 0 ? H : K, [0, 0.12, 0], [0, 0, 0], [1.02, 0.84, 1.12]), [-1, 1].map(q => t(rund(0.21, 9, 6), K, [q * 0.36, 0.52, 0.42])), t(rund(0.52, 11, 6), H, [0, 0.0, 0.28], [0, 0, 0], [1.02, 0.6, 1]));
    f.licht([-1, 1].map(q => bewege(auge(0, 0, 0, 0.18, q * -0.1, 0.25), [q * 0.375, 0.575, 0.645], [-0.22, q * 0.16, 0])), t(new THREE.TorusGeometry(0.34, 0.035, 5, 14, PI), NACHT, [0, 0.22, 0.735], [0.14, 0, PI], [1.15, 0.72, 1]), [-1, 1].map(q => t(Kegel(0.055, 0.13, 4), 0xffffff, [q * 0.17, 0.06, 0.79], [0.1, 0, 0])), [-1, 1].map(q => t(scheibe(0.085, 8), 0xff4f6a, [q * 0.52, 0.27, 0.6], [0, q * 0.75, 0], [1.2, 0.8, 1])));
    for (const q of [-1, 1]) f.dreht(c => c.licht(t(feld([[0, 0.12], [0.3, 0.3], [0.52, 0.12], [0.46, -0.1], [0.24, -0.2], [0, -0.12]]), 0xffb52e), [-1, 1].map(k => t(feld([[0.05, 0.03], [0.34, 0.18], [0.36, 0.1], [0.06, -0.03]]), D, [0, 0, k * 0.012]))), [q * 0.6, 0.08, 0.1], (o, T) => { o.rotation.set(0.2, q > 0 ? 0 : PI, 0.25 + Math.sin(T * 2.6 + q) * 0.35); });
    f.dreht(c => c.matt(t(feld([[-0.06, 0], [-0.34, 0.5], [-0.05, 0.38], [0.05, 0.38], [0.34, 0.5], [0.06, 0]]), F)), [0, 0.18, -0.68], (o, T) => { o.rotation.set(-0.35, Math.sin(T * 2.2) * 0.5, 0); });
    // Angel mit Laterne
    f.matt(ast([[0.05, 0.62, 0.34], [0.2, 1.1, 0.42], [0.52, 1.5, 0.5], [0.84, 1.42, 0.52]], u => 0.05 - 0.022 * u, 9, 5, D));
    f.dreht(c => { c.matt(stab([0, 0, 0], [0, -0.12, 0], 0.014, NACHT, 4)); c.licht(bewege(papierlaterne(0.21, 0xfff8cf, 0xffc93a), [0, -0.42, 0])); c.schein(glut(1.05, 0xffc040, 0.8, [0, -0.42, 0.05])); }, [0.84, 1.42, 0.52], (o, T) => { o.rotation.z = Math.sin(T * 1.9) * 0.2; o.rotation.x = Math.sin(T * 1.3) * 0.1; });
    // Küken mit Brille und Buch
    f.dreht(c => {
      c.matt(t(rund(0.25, 9, 6), KUEKEN, [0, 0.2, 0]), t(rund(0.23, 9, 7), KUEKEN, [0, 0.54, 0.02]), t(Kegel(0.07, 0.15, 4), SCHNABEL, [0, 0.49, 0.27], [PI / 2, 0, 0]), mal(3, i => t(Kegel(0.035, 0.14, 4), 0xffc21f, [(i - 1) * 0.05, 0.78, 0], [0, 0, (1 - i) * 0.4])), [-1, 1].map(q => t(rund(0.09, 6, 4), 0xffc21f, [q * 0.25, 0.26, 0.13], [0, 0, 0], [0.7, 1, 1.3])));
      c.licht([-1, 1].flatMap(q => [t(scheibe(0.034, 7), NACHT, [q * 0.09, 0.545, 0.248]), t(new THREE.TorusGeometry(0.075, 0.014, 4, 10), 0xd6336c, [q * 0.092, 0.555, 0.25], [-0.05, q * 0.3, 0])]), t(kasten(0.04, 0.016, 0.016), 0xd6336c, [0, 0.56, 0.262]));
      // Buch: zwei Seiten, eine blättert um
      c.dreht(d => { d.matt([-1, 1].map(q => t(kasten(0.27, 0.32, 0.03), 0x2f86ff, [q * 0.135, 0, -0.02], [0, -q * 0.3, 0]))); d.licht([-1, 1].map(q => t(kasten(0.24, 0.28, 0.02), 0xfffbe8, [q * 0.128, 0.005, 0.012], [0, -q * 0.3, 0]))); d.dreht(s => s.licht(t(new THREE.PlaneGeometry(0.23, 0.27), 0xf1e6c8, [0.118, 0, 0])), [0, 0.005, 0.03], (o, T) => { const u = weich(0.8, 1, umlauf(T, 0.24)); o.rotation.y = -0.32 - u * 2.5; }); }, [0, 0.27, 0.36], o => { o.rotation.set(-0.95, 0, 0); });
    }, [-0.12, 0.6, -0.14], (o, T) => { o.rotation.set(0.05, 0.12 + Math.sin(T * 0.7) * 0.08, Math.sin(T * 1.1) * 0.04); });
  }, [0, 0, 0], (o, T) => { o.position.y = Math.sin(T * 1.1) * 0.06; o.rotation.set(Math.sin(T * 0.9) * 0.04, 0, Math.sin(T * 0.8) * 0.05); });
};
// Motte, die ihre Laterne umarmt, Herzen steigen auf. Mitte bei 0
const motte = b => {
  const F = 0xf2dcb8, D = 0xb9804a, R = 0xff8fb0;
  b.licht(bewege(papierlaterne(0.3, 0xfff8cf, 0xffc93a, 1.1), [0, -0.2, 0.12])); b.schein(glut(1.2, 0xffc040, 0.8, [0, -0.1, -0.4]));
  b.dreht(c => {
    for (const q of [-1, 1]) c.dreht(d => d.matt(t(feld([[0, 0.02], [0.3, 0.42], [0.66, 0.54], [0.74, 0.26], [0.46, 0.0], [0, -0.06]]), D), t(feld([[0, -0.04], [0.4, -0.04], [0.52, -0.3], [0.27, -0.46], [0, -0.14]]), R, [0, 0, 0.004]), t(scheibe(0.12, 9), F, [0.52, 0.32, 0.014]), t(scheibe(0.06, 7), 0x7a4a2b, [0.52, 0.32, 0.024]), t(scheibe(0.065, 7), 0xffffff, [0.31, -0.24, 0.016])), [q * 0.06, 0.06, -0.06], (o, T) => { o.scale.x = q; o.rotation.y = -q * (0.1 + 0.55 * (0.5 + 0.5 * Math.sin(T * 9))); });
    c.matt(t(rund(0.17, 9, 6), F, [0, -0.02, 0], [0, 0, 0], [1, 1.45, 1]), t(rund(0.2, 9, 7), F, [0, 0.34, 0.05]), t(rund(0.15, 8, 5), 0xffffff, [0, 0.15, 0.05], [0, 0, 0], [1.3, 0.6, 1.1]), [-1, 1].flatMap(q => [ast([[q * 0.07, 0.5, 0.05], [q * 0.16, 0.68, 0.08], [q * 0.34, 0.74, 0.1]], u => 0.022 + 0.024 * u, 4, 4, D), ast([[q * 0.14, 0.08, 0.08], [q * 0.36, -0.04, 0.24], [q * 0.2, -0.14, 0.52]], () => 0.036, 5, 4, D)]));
    c.licht([-1, 1].map(q => t(new THREE.TorusGeometry(0.05, 0.016, 3, 7, PI), NACHT, [q * 0.09, 0.35, 0.245], [0, q * 0.3, 0])), [-1, 1].map(q => t(scheibe(0.045, 7), 0xff6f9a, [q * 0.145, 0.275, 0.222], [0, q * 0.5, 0])), t(new THREE.TorusGeometry(0.04, 0.013, 3, 6, PI), NACHT, [0, 0.27, 0.256], [0, 0, PI]));
  }, [0, 0.16, -0.16], (o, T) => { o.rotation.set(0.05, 0, Math.sin(T * 1.6) * 0.1); });
  const herzen = sammler(); for (const i of [0, 1, 2]) herzen.dazu('licht', herz(0.17, 0xff4f8b), (o, T) => { const u = umlauf(T, 0.35, i / 3); o.position.set((i - 1) * 0.16 + Math.sin(u * 6 + i) * 0.1, 0.72 + u * 0.7, 0.15); o.scale.setScalar(Math.max(0.001, Math.sin(u * PI) ** 0.7)); o.rotation.z = Math.sin(u * 8 + i) * 0.25; }); herzen.fertig((c, f) => b.dreht(c, [0, 0, 0], f));
};

export const WELTEN = {
  // Der ganze Planet ist ein geschliffener Diamant. Auf der Tafel stehen Türme aus Kristall, ein Bach aus Licht läuft über die Krone und stürzt über den Rand
  'Diamantplanet': w => {
    const b = w.fest, { krone, unten, rg, yg } = SCHLIFF, klein = sammler();
    b.licht(t(Dreiecke([...krone, ...unten].flatMap(z => faecher(z.p))), 0xffffff, [0, 0, 0], [0, 0, 0], [0.994, 0.994, 0.994]));
    const flach = l => { const nr = [], d = l.flatMap((z, i) => faecher(einruecken(z.p, 0.03)).map(x => (nr.push(i), x))); let j = -1; return [t(Dreiecke(d), () => l[nr[++j]].f), nr.map(i => { const m = l[i].p.reduce((s, x) => s.add(x), V(0, 0, 0)); return [Math.atan2(m.x, m.z), los(i * 7 + l.length)]; })]; };
    // Ein Lichtschein wandert ringsum, jede Fläche fängt ihn einen Moment früher oder später
    const [kg, kb] = flach(krone), [ug, ub] = flach(unten), lauf = (B, T, kraft) => (i, x) => { const [a, s] = B[i], k = (0.5 + 0.5 * Math.cos(a - (T - AN) * 0.8 + s * 6.28)) ** 12 * kraft; for (let j = 0; j < 3; j++) x[j] = misch(x[j], 1, k); };
    w.frei(c => { c.matt(kg); c.licht(ug); }, (o, T) => { faerbe(o.children[0], lauf(kb, T, 0.85)); faerbe(o.children[1], lauf(ub, T, 0.9)); });
    b.schein(schimmer(4.7, 0x2f5fd8, [0, 0.5, -2.6], 40));

    // Kristalltürme auf der Tafel und an der linken Schulter: sechs Kanten, schräge Spitze, Fenster. Ein Leuchten steigt darin auf
    const turm = (h, r, [f1, f2, f3], zeilen) => { const e = (k, y, q) => [Math.sin(k / 6 * RUND) * r * q, y, Math.cos(k / 6 * RUND) * r * q], l = [], f = [], n = 3; for (let k = 0; k < 6; k++) { const c = [f2, f3, f2, f3, f2, f1][k]; for (let i = 0; i < n; i++) { const y1 = i ? h * 0.72 * i / n : -0.3, y2 = h * 0.72 * (i + 1) / n, q1 = 0.84 + 0.16 * i / n, q2 = 0.84 + 0.16 * (i + 1) / n; l.push([e(k, y1, q1), e(k + 1, y1, q1), e(k + 1, y2, q2)], [e(k, y1, q1), e(k + 1, y2, q2), e(k, y2, q2)]); f.push(c, c); } l.push([e(k, h * 0.72, 1), e(k + 1, h * 0.72, 1), [r * 0.2, h, r * 0.1]]); f.push([f1, f2, f3, f2, f1, 0xffffff][k]); } let j = -1;
      return [t(Dreiecke(l), () => f[++j]), mal(zeilen, i => [-1, 0].filter(k => (i + k) % 2 || zeilen < 3).map(k => { const a = (k + 0.5) / 6 * RUND, y = h * (0.2 + 0.5 * i / zeilen), q = r * 0.866 * misch(0.84, 1, y / h / 0.72) + 0.014; return t(kasten(r * 0.44, h * 0.11, 0.012), 0xffcf1f, [Math.sin(a) * q, y, Math.cos(a) * q], [0, a, 0]); }))]; };
    const TUERKIS = [0x8ff5ee, 0x35dbe0, 0x12a6c8], PINK = [0xffa6d8, 0xff5cb0, 0xdb3390], EIS = [0xf2fbff, 0xa9dcff, 0x5cb2f5], tuerme = [], hoehen = [];
    for (const [l, br, h, r, f, z] of [[-62, 76, 1.9, 0.44, TUERKIS, 4], [-22, 72, 1.35, 0.34, PINK, 3], [-100, 62, 1.7, 0.38, EIS, 3], [130, 82, 1.3, 0.34, EIS, 3], [-78, 50, 1.6, 0.44, PINK, 3], [-96, 42, 1.9, 0.4, TUERKIS, 4], [-64, 42, 1.0, 0.3, EIS, 2], [-86, 33, 1.25, 0.32, PINK, 2]]) { const [koerper, fenster] = turm(h, r, f, z), stell = x => w.auf([x].flat(9), l, br, 1, 0.3, hoch(l, br)); const p = koerper.attributes.position; for (let i = 0; i < p.count; i += 3) hoehen.push((p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3 / h + tuerme.length * 0.17); tuerme.push(stell(koerper)); b.licht(stell(fenster)); }
    w.frei(c => c.licht(tuerme), (o, T) => { const u = (T - AN) * 0.45; faerbe(o.children[0], (i, x) => { const k = (0.5 + 0.5 * Math.cos((hoehen[i] - u) * RUND)) ** 8 * 0.6; for (let j = 0; j < 3; j++) x[j] = misch(x[j], 1, k); }); });

    // Bach aus Licht: über die Krone gelegt, am Rand fällt er frei und zerläuft in Strähnen
    const WEG = [[0.5, -100], [1.1, -58], [1.9, -36], [2.6, -45], [3.3, -36], [3.93, -34]], K = new THREE.CatmullRomCurve3(WEG.map(([r, a]) => P(r, a, 0))), RAND = P(rg + 0.05, -34, yg), AUS = P(1, -34, 0), QUER = P(1, 56, 0);
    const oberhalb = (x, z) => { let y = 9; for (const [n, d] of SCHLIFF.ebenen) if (n.y > 0.05) y = Math.min(y, (d - n.x * x - n.z * z) / n.y); return y; };
    const oben = (gross, hebt) => (s, v) => { const q = (v * 2 - 1) * gross, p = K.getPoint(s), d = K.getTangent(s), br = misch(0.15, 0.33, weich(0, 0.5, s)) * q, x = p.x + d.z * br, z = p.z - d.x * br; return [x, oberhalb(x, z) + hebt, z]; };
    const fall = (mitte, breit, lang, hebt, spitz) => (s, v) => RAND.clone().addScaledVector(AUS, 0.02 + 0.34 * (1 - Math.exp(-4 * s * lang / 3)) + hebt).addScaledVector(QUER, mitte * (1 + 0.6 * s) + (v * 2 - 1) * breit * (spitz ? Math.min(1, (1 - s) * 2.4) : 1 + 0.5 * s)).add(V(0, 0.03 - lang * s ** 1.2, 0)).toArray();
    const LICHT = (weg, v, T, x) => { const r = Math.abs(v - 0.5) * 2, s = weg - (T - AN) * 1.25, k = klemm(0.95 - r * 0.8 + 0.5 * (0.5 + 0.5 * Math.sin(s * 6.5 - r * 2.2 + Math.sin(v * 11) * 0.7)) ** 2 - 0.12); x[0] = 1; x[1] = misch(0.66, 1, k); x[2] = misch(0.08, 0.94, k ** 1.6); };
    const lauf1 = fluss(40, 6, oben(1, 0.035), (u, v, T, x) => LICHT(u * 4.2, v, T, x)), F2 = fall(0, 0.36, 1, 0, false), lang = v => [1.75, 2.5, 1.95, 2.95, 2.1, 2.7, 1.85, 2.35, 1.65][Math.round(v * 8)], lauf2 = fluss(16, 8, (s, v) => { const L = lang(v), y = L * s, p = F2(Math.min(1.2, y / 2.3), v); p[1] = yg + 0.03 - y ** 1.12; return p; }, (u, v, T, x) => LICHT(4.2 + u * lang(v), v, T, x)); w.frei(c => c.licht(lauf1.geo), (o, T) => lauf1.male(o.children[0], T)); w.frei(c => c.licht(lauf2.geo), (o, T) => lauf2.male(o.children[0], T));
    const hof = fluss(12, 10, fall(0, 0.95, 3.4, -0.2, false), (u, v, T, x) => { const k = Math.sin(v * PI) ** 3 * Math.min(1, u * 3.5) * (1 - u) ** 0.8 * (0.8 + 0.08 * Math.sin(T * 1.7 + u * 6)); x[0] = k * 0.95; x[1] = k * 0.6; x[2] = k * 0.16; }); w.frei(c => c.schein(hof.geo), (o, T) => hof.male(o.children[0], T));
    const UNTEN = RAND.clone().addScaledVector(AUS, 0.36);
    mal(12, i => { const q = (los(i * 3 + 1) - 0.5) * 0.95, zack = i % 3 === 2, f = zack ? [0xff5fb2, 0x35dbe0, 0xffffff, 0xffcf1f][i >> 2] : i % 2 ? 0xffffff : 0xffe25a; klein.dazu('licht', zack ? stern(f, 0.5) : t(rund(0.085, 6, 5), f, [0, 0, 0], [0, 0, 0], [0.75, 1.7, 0.75]), (o, T) => { const u = umlauf(T, 0.5, i * 0.29); o.position.copy(UNTEN).addScaledVector(QUER, q * (1 + u * 0.7)); o.position.y = -1.25 - u * 0.7 - u * u * 1.9; if (zack) o.rotation.z = u * 4 + i; o.scale.setScalar(Math.max(0.001, (zack ? 0.26 : 1) * Math.min(1, u * 5) * (1 - u) ** 0.5)); }); return []; });
    // Wasserrutsche: zwei Küken sausen im Schwimmring den Lichtbach hinunter
    for (const [i, f, r] of [[0, 0xffa9cf, 0x19c8d8], [1, 0xf4f6ff, 0xff3d7f]]) klein.dazu('matt', [bewege(wicht(f), [0, -0.12, 0]), t(Reif(0.55, 0.2, 14), m => Math.floor(Math.atan2(m.z, m.x) / RUND * 8 + 8) % 2 ? r : 0xffffff, [0, 0.16, 0], [PI / 2, 0, 0])], (o, T) => { const u = umlauf(T, 0.16, i * 0.5 + 0.42), s = Math.min(1, u / 0.6), f = klemm((u - 0.6) / 0.4); if (!f) { const p = oben(1, 0.03)(s, 0.5); o.position.set(...p); } else { o.position.copy(RAND).addScaledVector(AUS, 0.08 + 0.45 * Math.sqrt(f)); o.position.y = yg + 0.1 + 0.35 * f - 3.6 * f * f; } o.rotation.set(-0.15 + f * 0.9, -0.5 + Math.sin(T * 2.2 + i) * 0.5, Math.sin(T * 3 + i * 2) * 0.16); o.scale.setScalar(Math.max(0.001, 0.34 * weich(0.02, 0.12, u) * (1 - weich(0.9, 1, u)))); });

    // Bewohner
    steht(w, hamster, -7, 11, 0.94, hoch(-7, 11) - 0.02, 0.45, 0.08);
    w.frei(waschbaer, (o, T) => { o.position.set(3.16 + Math.sin(T * 0.8) * 0.03, -1.4 + Math.sin(T * 0.45) * 0.08, 1.85); o.rotation.z = Math.sin(T * 0.8) * 0.025; });
    { const v = richtung([-78, 50]).multiplyScalar(3 + hoch(-78, 50) + 1.5); w.frei(elster, o => { o.position.copy(v); o.rotation.y = -0.25; o.scale.setScalar(1.08); }); }
    // Ausleger für die Gondel und Schaum auf der Fläche, die gerade geputzt wird: Der Abzieher nimmt ihn mit, dann blitzt es
    b.matt(stab([2.55, 0.66, 1.85], [3.86, 0.72, 1.85], 0.055, GOLD, 6), t(rund(0.09, 6, 4), 0xff4f8b, [3.86, 0.72, 1.85]), [-0.53, 0.53].map(x => t(Rohr(0.09, 0.09, 0.07, 8), 0xff4f8b, [3.16 + x, 0.7 + x * 0.05, 1.86], [PI / 2, 0, 0])));
    mal(9, i => { const [r] = stein(P(1, 52 + (i % 3) * 7, -0.18 - i * 0.055).normalize()), v = P(1, 52 + (i % 3) * 7, -0.18 - i * 0.055).normalize().multiplyScalar(r + 0.03); klein.dazu('licht', t(rund(0.1 + los(i) * 0.07, 7, 5), i % 2 ? 0xffffff : 0xe6f6ff), (o, T) => { const u = umlauf(T, 0.32), weg = 0.1 + i / 9 * 0.45; o.position.copy(v); o.scale.setScalar(Math.max(0.001, u < 0.7 ? 1 - weich(weg, weg + 0.08, u) : weich(0.78 + i * 0.01, 0.95, u))); }); return []; });
    klein.dazu('licht', stern(0xffffff), (o, T) => { const u = umlauf(T, 0.32), k = Math.sin(klemm((u - 0.58) / 0.22) * PI); o.position.set(2.45, -0.75, 2.2); o.rotation.z = u * 2; o.scale.setScalar(Math.max(0.001, k * 0.55)); });
    // Blinksterne an den Ecken, bunte Funken dort, wo getreten wird
    [[-1.35, 1.35, 3.6, 0.5], [2.95, 1.35, 2.6, 0.55], [1.5, 0.4, 4.0, 0.42], [-0.62, -0.05, 4.2, 0.45], [0.9, -1.2, 3.2, 0.5], [3.95, 0.75, 1.2, 0.45], [0.2, -2.9, 1.6, 0.45], [-4.0, 0.7, 0.9, 0.42]].forEach(([x, y, z, g], i) => klein.dazu('licht', stern(0xffffff), (o, T) => { const u = umlauf(T, 0.3, i * 0.37); o.position.set(x, y, z); o.scale.setScalar(Math.max(0.001, g * Math.sin(Math.min(1, u * 2.2) * PI) ** 2)); o.rotation.z = u * 1.3; }));
    mal(14, i => { const [l, br] = [[-14, 44], [-4, 47], [10, 41], [18, 53], [24, 36], [-20, 50], [2, 50], [30, 38], [-9, 58], [12, 58], [16, 45], [-22, 42], [6, 40], [22, 60]][i], v = richtung([l, br]), [r, n] = stein(v), q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), n), f = [0xff2f93, 0x12b4f5, 0xffc21f, 0x1fc97a][i % 4]; klein.dazu('licht', stern(f, 0.5), (o, T) => { const u = umlauf(T, 0.55, i * 0.39); o.position.copy(v).multiplyScalar(r + 0.03); o.quaternion.copy(q); o.rotateZ(u * 1.2 + i); o.scale.setScalar(Math.max(0.001, 0.3 * Math.sin(Math.min(1, u * 1.7) * PI))); }); return []; });
    klein.fertig((c, f) => w.frei(c, f));
  },
  // Nachtblaues Wasser mit Wellenringen. Laternen und Quallen aus Licht treiben darüber auf und ab, ihr Schein liegt auf den Wellen
  'Lichtermeer': w => {
    const b = w.fest, SEE = 2.9, TIEF = ton(0x0a1240), MITTE = ton(0x16307f), KAMM = ton(0x3a7be0), RAND = ton(0x3fd8f0), KAM = V(0, 0.141, 0.99), GELB = 0xffc93a, TUERKIS = 0x2fe0dc, ROSA2 = 0xff6fc0, WARM = [0xfff6c4, GELB], ORANGE2 = [0xffe0a0, 0xff9a3c], ROT2 = [0xffc6dc, 0xff5f9e], licht = [], treibt = sammler();
    // Jede Lampe hat einen Ort, der sich hebt und senkt. Das Wasser fragt danach und färbt sich darunter
    // Der Schein läuft über einen kräftigen Zwischenton ins Dunkle, sonst wird Gold auf Nachtblau zu Braun
    const lampe = (ort, farbe, kraft, i, auf = 0.16) => { const [F, Z] = (farbe === TUERKIS ? [0x35ecd8, 0x1a62e0] : farbe === ROSA2 || farbe === ROT2[1] ? [0xff6fc4, 0x7a2be0] : farbe === ORANGE2[1] ? [0xff9f45, 0xa62bb8] : [0xffca45, 0xb03ac0]).map(ton), l = { F, Z, kraft, ort, wo: T => [ort[0] + Math.sin(T * 0.31 + i * 2.1) * 0.1, ort[1] + Math.sin(T * 0.62 + i * 1.7) * auf, ort[2]] }; licht.push(l); return l; };

    // Wasser: Jede Fläche mischt ihre Farbe aus Wellen, Randlicht und dem Schein der Lampen
    const see = new THREE.IcosahedronGeometry(1, 8), roh = see.attributes.position.array.slice(), nummer = new Map(), ecken = [], welche = mal(roh.length / 3, i => { const p = [roh[i * 3], roh[i * 3 + 1], roh[i * 3 + 2]], s = p.reduce((a, x) => a * 20001 + Math.round(x * 9999) + 10000, 0); if (!nummer.has(s)) { nummer.set(s, ecken.length); ecken.push(p); } return nummer.get(s); }), hub = new Float64Array(ecken.length);
    const flaechen = mal(roh.length / 9, i => { const v = V(0, 0, 0); for (let k = 0; k < 3; k++) v.add(V(...ecken[welche[i * 3 + k]])); v.normalize(); return { v, a: los(i) * 1.4, b: los(i + 99), rand: (1 - klemm(v.dot(KAM))) ** 3 * 0.6 }; }); let nah = null;
    w.frei(c => c.licht(t(see, 0x16307f)), (o, T) => { const m = o.children[0], p = m.geometry.attributes.position, A = p.array, z = T - AN; m.frustumCulled = false; nah ??= flaechen.map(({ v }) => licht.map((l, j) => j).filter(j => 1 - v.dot(V(...licht[j].ort).normalize()) < 0.13));
      ecken.forEach(([x, y, q], i) => { hub[i] = SEE + 0.03 * (Math.sin(x * 6 + z * 1.2) * Math.cos(y * 5 - z * 0.9) + 0.6 * Math.sin(q * 9 + y * 4 + z * 1.5)); }); for (let i = 0; i < welche.length; i++) for (let k = i * 3, r = hub[welche[i]]; k < i * 3 + 3; k++) A[k] = roh[k] * r; p.needsUpdate = true;
      const orte = licht.map(l => { const [x, y, q] = l.wo(T), d = Math.hypot(x, y, q); return [x / d, y / d, q / d, 0.014 + 0.036 * l.kraft / (1 + Math.max(0, d - 3.2) * 0.8), l.F, l.Z]; });
      faerbe(m, (i, x) => { const { v, a: a1, b: b1, rand } = flaechen[i], s = 0.5 + 0.25 * (Math.sin(v.x * 7 + z * 1.2 + a1) * Math.cos(v.y * 6 - z * 0.9) + Math.sin(v.z * 8 + v.y * 5 + z * 1.4 + b1)); mische(x, TIEF, MITTE, s); if (s > 0.74) mische(x, x, KAMM, (s - 0.74) * 2.6); mische(x, x, RAND, rand); for (const j of nah[i]) { const [a, e, f, weit, F, Z] = orte[j], d = 1 - (v.x * a + v.y * e + v.z * f); if (d < weit) { const g = (1 - d / weit) ** 1.2 * (s > 0.5 ? 1.15 : 0.5); mische(x, x, Z, Math.min(0.92, g * 1.9)); if (g > 0.3) mische(x, x, F, Math.min(0.95, (g - 0.3) * 1.6)); } } }); });
    b.schein(glut(4.3, 0x2fb4f0, 0.6, [0, 0, -0.6], 1.8, 2.8, 40, 3));

    // Seerosenblätter: flach auf dem Wasser, Rand leicht hochgebogen, eine Kerbe
    const blatt = (l, br, w0, kerbe, [f1, f2], hoch = 0, n = 18, m = 4) => { const c = richtung([l, br]), e1 = V(0, 1, 0).addScaledVector(c, -c.y).normalize(), e2 = V(0, 0, 0).crossVectors(e1, c).negate(), P2 = (a, w1, r) => c.clone().multiplyScalar(Math.cos(w1)).addScaledVector(e1, Math.cos(a) * Math.sin(w1)).addScaledVector(e2, Math.sin(a) * Math.sin(w1)).multiplyScalar(r).toArray(); return raster(n, m, (u, v) => { const j = m > 2 ? Math.round(v * 4) : [0, 3, 4][Math.round(v * 2)], s = [0, 0.5, 0.92, 1, 1.0][j], k = m > 2 ? [0, 0.02, 0.2, 0.22, 0.22][j] : 0.22, a = kerbe - k - u * (RUND - 2 * k), r = 2.985 + hoch + [0, 0, 0, 0.06, -0.12][j]; return P2(a, w0 * s, r); }, (u, v) => v > 0.7 ? 0xd8ffb0 : Math.floor(u * n) % 2 ? f1 : f2); };
    const GRUEN2 = [0x8df09a, 0x5bd684]; b.matt(blatt(36, 50, 0.31, -0.7, [0xfff0bf, 0xffdf86], 0.012), blatt(-3, 54, 0.33, 2.2, GRUEN2), blatt(-46, 40, 0.2, 2.6, GRUEN2, 0, 14), blatt(66, 29, 0.17, 2, GRUEN2, 0, 12));

    // Helle Blüten: spitze Blätter, außen rosa, innen fast weiß, in der Mitte ein gelbes Licht
    const kranz = (n, r1, r2, hebt, br, f1, f2, ab = 0) => mal(n, i => { const a = ab + i / n * RUND, d = [Math.sin(a), Math.cos(a)], q = [Math.cos(a), -Math.sin(a)], p = (r, y, s) => [d[0] * r + q[0] * s, y, d[1] * r + q[1] * s], m = r1 + (r2 - r1) * 0.45; const A = p(r1, 0, 0), L = p(m, hebt * 0.5, -br), M = p(m, hebt * 0.28, 0), R2 = p(m, hebt * 0.5, br), S = p(r2, hebt, 0); let k = -1; return [t(Dreiecke([[A, M, L], [A, R2, M], [L, M, S], [M, R2, S]]), () => [f1, f1, f2, f2][++k])]; });
    const seerose = (r, f1 = 0xfff4fa, f2 = 0xffa6d6, f3 = 0xff6fb8) => [kranz(8, r * 0.1, r, r * 0.3, r * 0.36, f2, f3), kranz(7, r * 0.1, r * 0.8, r * 0.66, r * 0.33, f1, f2, 0.3), t(rund(r * 0.24, 8, 5), 0xffd23f, [0, r * 0.32, 0])];
    // Landeplatz: rund um das helle Blatt stehen Blütenblätter, nur zum Küken hin ist frei
    { const c = richtung([36, 50]), e1 = V(0, 1, 0).addScaledVector(c, -c.y).normalize(), e2 = V(0, 0, 0).crossVectors(e1, c).negate(), D = (a, w1, r) => c.clone().multiplyScalar(Math.cos(w1)).addScaledVector(e1, Math.cos(a) * Math.sin(w1)).addScaledVector(e2, Math.sin(a) * Math.sin(w1)).multiplyScalar(r).toArray(); for (const [n, w1, w2, h, br, f1, f2, ab] of [[8, 0.27, 0.56, 0.2, 0.2, 0xffa6d6, 0xff7cc0, 0], [7, 0.27, 0.46, 0.34, 0.2, 0xffffff, 0xffd0ea, 0.2]]) b.licht(mal(n, i => { const a = 0.3 - ab - i * 0.4, m = w1 + (w2 - w1) * 0.6, A = D(a, w1, 2.97), L = D(a - br, m, 3 + h * 0.6), M = D(a, m, 3 + h * 0.3), R2 = D(a + br, m, 3 + h * 0.6), S = D(a, w2, 3 + h); let k = -1; return [t(Dreiecke([[A, L, M], [A, M, R2], [L, S, M], [M, S, R2]]), () => [f1, f1, f2, f2][++k])]; })); }
    for (const [l, br, r, i] of [[-46, 40, 0.52, 0], [66, 29, 0.42, 1]]) b.licht(stelle(seerose(r, ...(i % 2 ? [0xfffbe0, 0xffe27a, 0xffb83a] : [])), l, br, 1, 0.03, 0.5));

    // Wellenringe laufen von den Blättern und unter den Lampen auseinander
    const RINGE = [[-3, 54, 0.33, 0.75, 0], [36, 50, 0.3, 0.75, 0.3], [-9, 6, 0.16, 0.62, 0.1], [-9, 6, 0.16, 0.62, 0.6], [40, -4, 0.02, 0.42, 0.2], [-48, -14, 0.02, 0.42, 0.55], [8, -42, 0.02, 0.4, 0.8], [58, 14, 0.02, 0.36, 0.7], [-42, 20, 0.02, 0.34, 0.35], [30, -28, 0.02, 0.34, 0.05]].map(([l, br, ...r]) => { const c = richtung([l, br]), q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), c); return [[c, V(1, 0, 0).applyQuaternion(q), V(0, 1, 0).applyQuaternion(q)].map(p => p.toArray()), ...r]; }), HELL = ton(0x7fe8ff);
    const ringe = tuch(RINGE.length, 26, 1, (k, u, v, T) => { const [[c, e1, e2], w1, w2, ab] = RINGE[k], a = w1 + (w2 - w1) * umlauf(T, 0.24, ab), s = 2.955 * Math.sin(a) * (1 - 0.09 * v), h = 2.955 * Math.cos(a), x = Math.cos(u * RUND) * s, y = Math.sin(u * RUND) * s, p = j => c[j] * h + e1[j] * x + e2[j] * y; return [p(0), p(1), p(2)]; }, (k, u, v, T, x) => { const z = umlauf(T, 0.24, RINGE[k][3]), f = Math.min(1, z * 8) * (1 - z) ** 1.2 * 1.6; for (let j = 0; j < 3; j++) x[j] = HELL[j] * f; }); w.frei(c => c.schein(ringe.geo), (o, T) => ringe.stell(o.children[0], T));

    // Riesenqualle oben links, das Gesicht geht mit der Glocke mit
    const G = lampe([-3.2, 3.0, 0.2], ROSA2, 0.8, 0, 0.18); w.frei(c => { qualle(c, 1.28, [0xffe6f6, 0xff7cc8, 0xc93aa0], { n: 18, m: 6, faeden: 9, lang: 2.3, arme: 3, tempo: 0.3 }); c.dreht(k => k.licht([-1, 1].map(q => bewege(auge(0, 0, 0, 0.26, 0.14, -0.1), [q * 0.42, 0.3, 1.27], [-0.26, q * 0.3, 0])), mund(0.17, 0.08, 1.38, 0x7a1560, 0, 0.26), [-1, 1].map(q => t(scheibe(0.12, 9), 0xff4fa8, [q * 0.74, 0.03, 1.17], [-0.05, q * 0.6, 0], [1.2, 0.8, 1]))), [0, 0, 0], (o, T) => { const p = Math.sin(umlauf(T, 0.3) * RUND); o.scale.set(1 + 0.03 * p, 1, 1 + 0.07 * p); }); c.schein(glut(2.1, 0xff5fc0, 0.6, [0, 0.1, -0.4], 2.2, 0, 20, 4)); }, (o, T) => { const [x, y, z] = G.wo(T); o.position.set(x, y, z); o.rotation.set(0.05, 0.35, 0.16 + Math.sin(T * 0.5) * 0.05); });
    // Kleine Quallen in drei Farben
    [[2.75, -0.55, 2.35, 0.46, [0xe6fffb, 0x4fe6dc, 0x1292b8], TUERKIS, 0.2], [-2.55, -1.5, 2.0, 0.42, [0xfffbd8, 0xffd447, 0xf08a2a], GELB, 0.6], [1.15, -2.55, 2.25, 0.36, [0xffeaf7, 0xff86cc, 0xc93aa0], ROSA2, 0.4], [-4.15, -1.0, -0.2, 0.44, [0xe6fffb, 0x4fe6dc, 0x1292b8], TUERKIS, 0.8], [3.95, -2.0, 0.0, 0.5, [0xffeaf7, 0xff86cc, 0xc93aa0], ROSA2, 0.1]].forEach(([x, y, z, r, f, fl, ab], i) => { const l = lampe([x, y, z], fl, 0.75, i + 3, 0.22), lage = (o, T) => { const [a, e, q] = l.wo(T); o.position.set(a, e, q); o.rotation.set(0.1, Math.sin(T * 0.4 + i) * 0.3, Math.sin(T * 0.7 + i * 2) * 0.12); }; w.frei(c => qualle(c, r, f, { n: 10, m: 4, faeden: 5, lang: 2.1, arme: 2, breit: 0.13, tempo: 0.42, ab, fein: 7 }), lage); treibt.dazu('licht', [[-1, 1].map(q => t(scheibe(r * 0.14, 8), NACHT, [q * r * 0.3, r * 0.3, r * 1.0], [-0.15, q * 0.3, 0])), t(new THREE.TorusGeometry(r * 0.13, r * 0.035, 3, 6, PI), NACHT, [0, r * 0.14, r * 1.06], [0, 0, PI])], lage); treibt.dazu('schein', glut(r * 2.7, fl, 0.65, [0, 0, -r * 0.6]), lage); });
    // Laternen treiben ringsum
    [[-1.72, 4.0, -0.6, 0.27, WARM], [-0.75, 4.25, -1.0, 0.2, ROT2], [4.35, 1.35, -0.4, 0.26, WARM], [4.25, -0.65, -0.4, 0.22, ORANGE2], [-3.35, -2.55, 0.6, 0.27, ORANGE2], [-0.2, -3.05, 1.6, 0.24, WARM], [1.75, 0.95, 2.85, 0.2, ROT2], [-1.35, -1.75, 2.95, 0.2, WARM], [2.35, -1.75, 2.55, 0.23, ORANGE2], [-2.35, 0.75, 2.5, 0.19, WARM], [-4.5, 0.75, -0.8, 0.2, WARM]].forEach(([x, y, z, r, f], i) => { const l = lampe([x, y, z], f[1], 0.7, i + 9, 0.2), lage = (o, T) => { const [a, e, q] = l.wo(T); o.position.set(a, e, q); o.rotation.z = Math.sin(T * 0.9 + i * 1.3) * 0.14; }; treibt.dazu('licht', papierlaterne(r, ...f, i % 3 === 1 ? 0.85 : 1.15), lage); treibt.dazu('schein', glut(r * 3.4, f[1], 0.75, [0, 0, -r * 1.05]), lage); });
    // Viele kleine Lichter ziehen langsam um den Planeten
    mal(5, g => { treibt.dazu('licht', mal(15, i => { const a = (i + los(i * 7 + g)) / 15 * RUND, r = 3.35 + los(i * 3 + g * 11) * 1.35, y = (los(i * 5 + g * 7) - 0.5) * 5.4, q = Math.sqrt(Math.max(0.3, 1 - (y / 5.2) ** 2)); return [t(new THREE.OctahedronGeometry(0.03 + 0.03 * los(i + g * 3)), [0xffffff, 0xffd86a, 0x7ff5ee, 0xff9ad4][(i + g) % 4], [Math.sin(a) * r * q, y, Math.cos(a) * r * q])]; }), (o, T) => { o.rotation.y = (T - AN) * (0.05 + g * 0.012) + g; o.position.y = Math.sin(T * 0.4 + g * 1.3) * 0.18; }); return []; });
    // Laternenumzug: Küken hüpfen von Blatt zu Blatt rund um den Planeten
    const ZN = 16, zug = grosskreis([0, -0.27, 1], [1, -0.06, 0]); b.matt(mal(ZN, i => { const p = zug.ort(i / ZN * RUND), l = Math.atan2(p.x, p.z) / RAD, br = Math.asin(p.y) / RAD; return [blatt(l, br, 0.1, i * 2.1, i % 2 ? GRUEN2 : [0xb8f58a, 0x86dc6a], 0, 9, 2)]; }));
    mal(8, i => { const f = [KUEKEN, 0xffa9cf, 0xffffff][i % 3], lf = [0xffd23f, 0xff6fc0, 0x2fe0dc][(i + 1) % 3], gang = (o, T) => { const s = (T - AN) * 0.75 + i * 2, j = Math.floor(s), u = weich(0.35, 1, s - j), p = zug.ort((j + u) / ZN * RUND); o.position.copy(p).multiplyScalar(3.0 + 0.26 * Math.sin(u * PI)); aufrecht(o, 0.12, 0.6); o.scale.set(0.56, 0.56 * (1 + 0.12 * Math.sin(u * PI) - (s - j < 0.3 ? 0.1 * Math.sin((s - j) / 0.3 * PI) : 0)), 0.56); }, schwung = new THREE.Matrix4(), haengt = (o, T) => { gang(o, T); return schwung.makeRotationZ(Math.sin(T * 3.4 + i) * 0.28).setPosition(0.72, 1.22, 0.36); };
      treibt.dazu('matt', [kueken(f), stab([0.34, 0.5, 0.2], [0.72, 1.25, 0.34], 0.03, 0xc98a52, 4)], gang); treibt.dazu('licht', i % 3 === 1 ? [t(sternform(0.36, 0.5), lf, [0, -0.36, 0]), t(sternform(0.22, 0.5), 0xffffff, [0, -0.36, 0.02])] : i % 3 === 2 ? [t(rund(0.27, 8, 5), lf, [0, -0.32, 0]), t(rund(0.17, 6, 4), 0xffffff, [0, -0.32, 0.14])] : [t(feld([...mal(9, k => { const a = 0.75 + k / 8 * 4.78; return [[Math.cos(a) * 0.36, Math.sin(a) * 0.36]]; }), ...mal(7, k => { const a = 5.0 - (k + 1) / 8 * 3.7; return [[0.17 + Math.cos(a) * 0.27, Math.sin(a) * 0.27]]; })]), lf, [0, -0.36, 0], [0, 0, -0.35])], haengt); treibt.dazu('schein', glut(0.9, lf, 0.7, [0, -0.33, -0.1], 2.4, 0, 9, 2), haengt); return []; });
    treibt.fertig((c, f) => w.frei(c, f));
    // Der Laternenfisch ist eine prima Leselampe: Auf seinem Rücken liest ein Küken im Schein seiner Laterne
    steht(w, leselampe, -11, 11, 1.02, -0.1, 0.35, 0.28);
    // Eine Motte ist in ihre Laterne verliebt
    { const l = lampe([3.05, 0.35, 2.0], GELB, 0.9, 30, 0.14); w.frei(motte, (o, T) => { const [x, y, z] = l.wo(T); o.position.set(x, y, z); o.rotation.set(0, -0.25, Math.sin(T * 1.3) * 0.1); o.scale.setScalar(1.05); }); }
  },
};

// ---------- Fundstücke ----------
// Funkelstern, der kurz aufblitzt: v mal je Sekunde an ort, g groß
const blitz = (b, ort, g, v = 0.4, ab = 0, f = 0xffffff) => b.dreht(c => c.licht(stern(f)), ort, (o, T) => { const u = umlauf(T, v, ab); o.scale.setScalar(Math.max(0.001, g * Math.sin(Math.min(1, u * 2.4) * PI) ** 2)); o.rotation.z = u * 1.4; });
export const FUNDE = {
  // Ein Backenzahn grinst, und einer seiner Zähne ist selbst ein Edelstein
  'Funkelnder Zahn': b => {
    b.dreht(z => {
      z.matt(t(rund(0.5, 15, 10), 0xffffff, [0, 0.1, 0], [0, 0, 0], [1.16, 0.96, 0.86]), [-1, 1].map(q => t(rund(0.27, 10, 7), 0xffffff, [q * 0.28, 0.42, -0.02], [0, 0, 0], [1.05, 0.85, 1.05])), [-1, 1].map(q => ast([[q * 0.27, -0.14, -0.02], [q * 0.34, -0.5, -0.05], [q * 0.3, -0.84, -0.02]], u => 0.27 - 0.21 * u, 6, 8, 0xeaf3ff)));
      z.licht([-1, 1].map(q => bewege(auge(0, 0, 0, 0.145, q * -0.08, 0.05), [q * 0.2, 0.27, 0.435], [-0.12, q * 0.22, 0])), t(feld([[-0.3, 0.03], [0.3, 0.03], [0.27, -0.1], [0.17, -0.2], [0, -0.24], [-0.17, -0.2], [-0.27, -0.1]]), 0x9c1f4a, [0, 0.04, 0.452]), t(scheibe(0.12, 9), 0xff7f9f, [0.02, -0.13, 0.458], [0, 0, 0], [1.2, 0.55, 1]), [-2, -1, 0, 2].map(i => t(kasten(0.105, 0.1, 0.03), 0xffffff, [i * 0.112, 0.022, 0.464])), [-1, 1].map(q => t(scheibe(0.07, 9), 0xffa3bd, [q * 0.43, 0.08, 0.352], [0, q * 0.7, 0], [1.2, 0.8, 1])));
      z.glanz(bewege([klunker(0.082, [0xe0fffb, 0x5ff0e4, 0x18c3cc, 0x0f9fb4], 8, 0.6)], [0.112, 0.012, 0.462], [PI / 2, 0, 0]));
      blitz(z, [0.13, 0.03, 0.56], 0.42, 0.45, 0.1);
      z.matt(ast([[-0.5, 0.0, 0.08], [-0.74, -0.12, 0.14], [-0.5, -0.24, 0.3]], () => 0.055, 6, 6, 0xffffff), t(rund(0.075, 7, 5), 0xffffff, [-0.48, -0.25, 0.32]));
    }, [0, 0, 0], (o, T) => { o.rotation.z = Math.sin(T * 1.8) * 0.05; o.position.y = Math.abs(Math.sin(T * 1.8)) * 0.02; });
    // Zahnbürste schrubbt an der Backe
    b.dreht(c => { c.matt(ast([[-0.16, -0.02, -0.2], [-0.05, -0.05, -0.05], [0.02, -0.02, 0]], () => 0.055, 4, 6, 0xffffff), t(rund(0.075, 7, 5), 0xffffff, [0.03, -0.02, 0.01]), t(Kiste(0.075, 0.72, 0.06, 0.03), 0xff4f8b, [0.03, 0.02, 0.02]), t(Kiste(0.085, 0.28, 0.1, 0.03), 0xff4f8b, [0.03, 0.5, 0.02])); c.licht(mal(4, i => t(kasten(0.1, 0.05, 0.085), i % 2 ? 0x2fd3dc : 0xffffff, [-0.055, 0.405 + i * 0.062, 0.02]))); }, [0.68, -0.06, 0.24], (o, T) => { o.position.y = -0.06 + Math.sin(T * 6) * 0.05; });
  },
  // Goldring, so groß, dass ein Küken darin schaukelt
  'Ring für einen Riesen': b => {
    b.glanz(t(new THREE.TorusGeometry(0.51, 0.095, 8, 30), m => Math.hypot(m.x, m.y + 0.27) < 0.47 ? 0xffb514 : 0xffcf2f, [0, -0.27, 0]), t(Rohr(0.2, 0.1, 0.17, 8), 0xffb514, [0, 0.36, 0]), mal(6, i => { const a = (i + 0.5) / 6 * RUND; return [stab([Math.sin(a) * 0.17, 0.33, Math.cos(a) * 0.17], [Math.sin(a) * 0.455, 0.6, Math.cos(a) * 0.455], 0.03, 0xffcf2f, 5), t(rund(0.045, 6, 4), 0xffcf2f, [Math.sin(a) * 0.44, 0.61, Math.cos(a) * 0.44])]; }));
    b.dreht(c => c.licht(klunker(0.43, [0xffffff, 0xd4f1ff, 0x93d8ff, 0x55b4f7], 10, 0.56, 0.34, 0.86)), [0, 0.57, 0], (o, T) => { o.rotation.y = T * 0.5; });
    blitz(b, [0.3, 0.66, 0.38], 0.36, 0.4, 0); blitz(b, [-0.26, 0.56, 0.42], 0.26, 0.4, 0.55); blitz(b, [-0.42, -0.5, 0.2], 0.2, 0.33, 0.3);
    b.dreht(c => { c.matt([-1, 1].map(q => stab([q * 0.05, 0, 0], [q * 0.15, -0.52, 0], 0.013, 0xffffff, 4)), t(Kiste(0.36, 0.05, 0.18, 0.02), 0xe8344e, [0, -0.53, 0]), bewege([t(rund(0.44, 9, 7), KUEKEN, [0, 0.45, 0]), t(rund(0.4, 10, 7), KUEKEN, [0, 1.08, 0.05]), t(Kegel(0.13, 0.28, 4), SCHNABEL, [0, 1.02, 0.5], [PI / 2, 0, 0]), [-1, 1].flatMap(q => [t(Kegel(0.15, 0.55, 4), 0xffc21f, [q * 0.52, 0.85, 0], [0, 0, -q * 0.7]), t(scheibe(0.1, 8), NACHT, [q * 0.17, 1.2, 0.42], [-0.15, q * 0.35, 0]), stab([q * 0.16, 0.12, 0.2], [q * 0.17, -0.02, 0.62], 0.05, SCHNABEL, 4)])].flat(9), [0, -0.52, 0.02], [0, 0, 0], 0.27)); }, [0, 0.12, 0], (o, T) => { o.rotation.z = Math.sin(T * 2.4) * 0.42; });
  },
  // Durch den gläsernen Bauch sieht man, wer die Erdbeere gegessen hat
  'Käfer aus Glas': b => {
    const F = 0x23cfdc, D = 0x0f93b0;
    for (const q of [-1, 1]) b.dreht(c => { c.glas(t(rund(0.5, 9, 6), F, [q * 0.24, -0.1, 0], [0, 0, q * 0.18], [0.62, 1.12, 0.32])); c.licht([[0.3, 0.2, 0.09], [0.4, -0.12, 0.075], [0.26, -0.4, 0.06]].map(([x, y, r]) => t(scheibe(r, 8), 0xffffff, [q * x, y, 0.17]))); }, [q * 0.1, 0, -0.26], (o, T) => { o.rotation.y = -q * (0.12 + 0.1 * Math.sin(T * 5)); o.rotation.z = q * 0.16; });
    b.dreht(e => { e.matt(t(Dreh([[0, -0.24], [0.11, -0.19], [0.21, 0.0], [0.19, 0.12], [0, 0.18]], 10), 0xf0284a), mal(8, i => { const a = i * 2.4, y = -0.12 + i * 0.026; return t(new THREE.TetrahedronGeometry(0.026), 0xffe27a, [Math.sin(a) * (0.175 + y * 0.3), y, Math.cos(a) * (0.175 + y * 0.3)]); }), mal(5, i => t(Kegel(0.05, 0.17, 3), 0x36c25a, [Math.sin(i * 1.257) * 0.08, 0.2, Math.cos(i * 1.257) * 0.08], [Math.cos(i * 1.257) * 1.25, 0, -Math.sin(i * 1.257) * 1.25])), stab([0, 0.17, 0], [0.03, 0.28, 0], 0.016, 0x2a9a48, 4)); }, [0, -0.24, 0.05], (o, T) => { o.position.y = -0.25 + Math.sin(T * 1.9) * 0.035; o.rotation.set(0.1, T * 0.7, 0.35 + Math.sin(T * 1.3) * 0.12); });
    b.glas(t(rund(0.46, 12, 7), 0xd6fbff, [0, -0.22, 0.05], [0, 0, 0], [1.02, 1, 0.9])); b.licht(t(new THREE.TorusGeometry(0.455, 0.017, 3, 24), 0xe9ffff, [0, -0.22, 0.06], [0, 0, 0], [1.02, 1, 1]), t(new THREE.TorusGeometry(0.34, 0.026, 4, 9, 0.95), 0xffffff, [0, -0.22, 0.36], [0, 0, 2.0]), t(rund(0.032, 6, 4), 0xffffff, [-0.33, -0.23, 0.37]));
    // Kopf mit Fühlern und ertapptem Blick, Arme halten den Bauch, Füße
    b.dreht(k => { k.glanz(t(rund(0.31, 11, 7), F, [0, 0, 0], [0, 0, 0], [1.18, 0.88, 0.92])); k.matt([-1, 1].flatMap(q => [ast([[q * 0.13, 0.2, 0.02], [q * 0.22, 0.4, 0.04], [q * 0.38, 0.42, 0.08]], () => 0.024, 4, 4, D), t(rund(0.058, 6, 4), GOLD, [q * 0.39, 0.42, 0.08])])); k.licht([-1, 1].map(q => bewege(auge(0, 0, 0, 0.125, 0.28, -0.12), [q * 0.15, 0.03, 0.275], [-0.08, q * 0.25, 0])), t(new THREE.TorusGeometry(0.05, 0.014, 4, 8), NACHT, [0.02, -0.14, 0.262], [0.2, 0, 0]), [-1, 1].map(q => t(scheibe(0.05, 8), 0xff8fb5, [q * 0.27, -0.09, 0.2], [0, q * 0.8, 0]))); }, [0, 0.42, 0.08], (o, T) => { o.rotation.set(0.06, Math.sin(T * 0.9) * 0.16, Math.sin(T * 1.5) * 0.07); });
    b.matt([-1, 1].flatMap(q => [ast([[q * 0.36, 0.08, 0.12], [q * 0.62, -0.12, 0.26], [q * 0.4, -0.3, 0.42]], () => 0.036, 5, 4, D), t(rund(0.055, 6, 4), D, [q * 0.39, -0.31, 0.43]), ast([[q * 0.42, -0.3, 0.02], [q * 0.68, -0.42, 0.06], [q * 0.74, -0.7, 0.1]], () => 0.034, 4, 4, D), ast([[q * 0.2, -0.6, 0.08], [q * 0.25, -0.75, 0.14], [q * 0.32, -0.77, 0.3]], () => 0.042, 4, 4, D)]));
    blitz(b, [-0.2, 0.02, 0.5], 0.24, 0.35, 0.2);
  },
  // Die Diva unter den Brillen: Sie rutscht dem Küken von der Nase, dann schiebt es sie wieder hoch
  'Brille mit Diamanten': passt(0.84, 0.03, b => {
    const R = 0xff2f8e, H = 0xffb3d6;
    b.matt(t(rund(0.56, 14, 9), KUEKEN, [0, -0.12, -0.05], [0, 0, 0], [1.12, 1.02, 0.92]), mal(3, i => t(Kegel(0.075, 0.3, 5), 0xffc21f, [(i - 1) * 0.12, 0.53, -0.05], [0, 0, (1 - i) * 0.45])), t(Kegel(0.18, 0.34, 4), SCHNABEL, [0, -0.32, 0.56], [PI / 2 + 0.1, 0, 0], [1.3, 0.95, 1]));
    b.licht([-1, 1].map(q => t(scheibe(0.09, 9), 0xff9d5c, [q * 0.43, -0.28, 0.375], [0, q * 0.75, 0], [1.1, 0.75, 1])));
    const rutsch = T => { const u = umlauf(T, 0.3); return 0.12 * weich(0.1, 0.62, u) * (1 - weich(0.7, 0.78, u)); };
    b.dreht(c => {
      for (const q of [-1, 1]) {
        c.matt(t(new THREE.TorusGeometry(0.255, 0.052, 6, 16), R, [q * 0.31, 0, 0]), t(feld([[0, 0], [0.3, 0.26], [0.13, -0.1]]), R, [q * 0.47, 0.13, 0.02], [0, q > 0 ? 0 : PI, 0]), t(feld([[0, 0], [0.3, 0.26], [0.13, -0.1]]), R, [q * 0.47, 0.13, -0.02], [0, q > 0 ? 0 : PI, 0]), stab([q * 0.55, 0.05, 0], [q * 0.6, 0.05, -0.42], 0.03, R, 5));
        c.licht(t(scheibe(0.235, 16), 0xf4fdff, [q * 0.31, 0, 0.005]), t(feld([[-0.16, 0.05], [-0.05, 0.17], [0, 0.17], [-0.16, -0.02]]), 0xbfeaff, [q * 0.31, 0, 0.012]));
        c.glanz(mal(8, i => { const a = (i + 0.5) / 8 * RUND; return bewege([klunker(0.058, i % 2 ? BRILLANT : [0xffffff, 0xaef6ff, 0x3fdcec, 0x1fb4d8], 5, 0.6)], [q * 0.31 + Math.sin(a) * 0.258, Math.cos(a) * 0.258, 0.045], [PI / 2, 0, 0]); }), bewege([klunker(0.105, BRILLANT, 8, 0.6)], [q * 0.71, 0.34, 0.03], [PI / 2, 0, 0]));
        c.dreht(p => { const r = q > 0 ? 0.135 : 0.1; p.licht(t(scheibe(r, 12), NACHT), t(scheibe(r * 0.36, 8), 0xffffff, [r * 0.32, r * 0.36, 0.006]), t(scheibe(r * 0.17, 6), 0xffffff, [-r * 0.35, -r * 0.3, 0.006])); }, [q * 0.31, 0, 0.022], (o, T) => { o.position.set(q * 0.31 + Math.sin(T * 0.8) * 0.05, rutsch(T) * 0.7 - 0.02, 0.022); });
      }
      c.matt(ast([[-0.1, 0.04, 0.02], [0, 0.09, 0.05], [0.1, 0.04, 0.02]], () => 0.036, 4, 5, R));
      blitz(c, [0.72, 0.36, 0.12], 0.32, 0.45, 0); blitz(c, [-0.72, 0.36, 0.12], 0.28, 0.45, 0.5); blitz(c, [0.12, -0.2, 0.12], 0.18, 0.4, 0.25);
    }, [0, 0.1, 0.52], (o, T) => { const r = rutsch(T); o.position.set(0, 0.1 - r, 0.52 + r * 0.35); o.rotation.x = r * 1.6; });
    // Der Flügel schiebt sie hoch
    b.dreht(c => c.matt(t(rund(0.15, 8, 6), 0xffc21f, [0.05, 0.13, 0], [0, 0, 0.3], [0.62, 1.35, 0.55])), [0.52, -0.5, 0.36], (o, T) => { const u = umlauf(T, 0.3), h = weich(0.58, 0.7, u) * (1 - weich(0.82, 0.96, u)); o.position.set(0.54 - 0.02 * h, -0.52 + 0.36 * h, 0.3 + 0.2 * h); o.rotation.z = 0.35 - 0.45 * h; });
    b.matt(t(rund(0.15, 8, 6), 0xffc21f, [-0.58, -0.42, 0.18], [0, 0, 0.5], [0.62, 1.35, 0.55]));
  }),
  // Statt Schnee lauter geschliffene Steine, die Nase ist ein Topas
  'Schneemann aus Klunkern': passt(0.88, -0.05, b => {
    const TON = [0xffffff, 0xeaf8ff, 0xc9ebff, 0x9ad8ff, 0xffffff, 0xffd9ee], ball = (r, i) => { let k = i; return t(Kugel(r, 1), () => TON[Math.floor(los(k++) * 6)]); };
    b.glanz(bewege([ball(0.41, 3)], [0, -0.46, 0]));
    b.dreht(m => {
      m.glanz(bewege([ball(0.3, 70)], [0, 0, 0]), [[RUBIN, 0.1], [SMARAGD, -0.06]].map(([f, y], i) => bewege([klunker(0.062, f, 7, 0.6)], [0, y, 0.285 + (i ? 0.008 : 0)], [PI / 2, 0, 0])));
      // Goldkette mit Herz, Arme aus Gold mit Ringen
      m.glanz(t(new THREE.TorusGeometry(0.235, 0.028, 5, 20), GOLD, [0, 0.17, 0.03], [PI / 2 + 0.35, 0, 0]), mal(3, i => t(rund(0.03, 5, 4), GOLD, [(i - 1) * 0.05, 0.075 - (i === 1 ? 0.03 : 0), 0.275])));
      for (const q of [-1, 1]) m.dreht(a => { a.glanz(stab([0, 0, 0], [q * 0.36, 0.2, 0.04], 0.026, 0xffb514, 5), stab([q * 0.27, 0.15, 0.03], [q * 0.34, 0.32, 0.03], 0.02, 0xffb514, 4), stab([q * 0.3, 0.165, 0.03], [q * 0.45, 0.15, 0.05], 0.02, 0xffb514, 4)); a.glanz(bewege([klunker(0.07, q > 0 ? RUBIN : SAPHIR, 7, 0.6)], [q * 0.38, 0.22, 0.1], [1.2, 0, 0]), t(Reif(0.05, 0.016, 10), 0xffffff, [q * 0.36, 0.2, 0.05], [0, PI / 2, 0.5])); }, [q * 0.25, 0.04, 0.02], (o, T) => { o.rotation.z = q * (0.08 + Math.max(0, Math.sin(T * 2.2 + (q > 0 ? 0 : 2))) * 0.4); });
      m.dreht(k => {
        k.glanz(ball(0.24, 170), t(Kegel(0.055, 0.32, 6), m2 => m2.y > 0.02 ? 0xffb52e : 0xff8a1f, [0, -0.01, 0.35], [PI / 2, 0, 0]), mal(5, i => { const a = (i - 2) * 0.36; return bewege([klunker(0.026, RUBIN, 5, 0.6)], [Math.sin(a) * 0.13, -0.06 - Math.cos(a) * 0.075, 0.213], [PI / 2, 0, 0]); }));
        k.licht([-1, 1].map(q => knopf(q * 0.085, 0.07, 0.222, 0.042, q * 0.3)));
        k.matt(t(Rohr(0.3, 0.3, 0.045, 14), 0x0fa86a, [0, 0.2, 0]), t(Rohr(0.2, 0.18, 0.28, 12), 0x12b877, [0, 0.35, 0])); k.glanz(t(new THREE.CylinderGeometry(0.193, 0.19, 0.075, 12, 1, true), GOLD, [0, 0.26, 0]), bewege([klunker(0.07, RUBIN, 7, 0.6)], [0, 0.265, 0.19], [PI / 2, 0, 0]));
      }, [0, 0.42, 0.02], (o, T) => { o.rotation.set(0.04, Math.sin(T * 0.9) * 0.22, Math.sin(T * 1.8) * 0.09); });
    }, [0, 0.08, 0], (o, T) => { o.rotation.z = Math.sin(T * 1.8) * 0.045; });
    blitz(b, [-0.24, -0.36, 0.42], 0.34, 0.4, 0); blitz(b, [0.26, -0.58, 0.4], 0.28, 0.4, 0.5); blitz(b, [0.2, 0.12, 0.36], 0.24, 0.4, 0.25);
  }),
  // Die Laterne reißt den Mund auf: Ihre Kerze macht sich mit dem Koffer davon
  'Laterne ohne Kerze': passt(0.82, 0.02, b => {
    const M = 0x18b8c8, M2 = 0x0d7f98, G = 0xffc928;
    b.dreht(l => {
      l.matt(t(Rohr(0.47, 0.52, 0.13, 8), M, [0, -0.66, 0], [0, PI / 8, 0]), t(Rohr(0.42, 0.42, 0.05, 8), M2, [0, -0.575, 0], [0, PI / 8, 0]), t(new THREE.CylinderGeometry(0.55, 0.5, 0.1, 8), M2, [0, 0.13, 0], [0, PI / 8, 0]), t(Rohr(0.2, 0.55, 0.34, 8), M, [0, 0.35, 0], [0, PI / 8, 0]), t(Rohr(0.13, 0.17, 0.09, 8), G, [0, 0.56, 0]));
      l.matt([-1, 1].flatMap(q => [t(kasten(0.07, 0.68, 0.07), M, [q * 0.4, -0.24, 0.17]), t(kasten(0.07, 0.68, 0.07), M, [q * 0.4, -0.24, -0.2])]), t(kasten(0.8, 0.66, 0.05), 0x241b52, [0, -0.24, -0.24]), [-1, 1].map(q => t(kasten(0.04, 0.64, 0.34), 0x34287a, [q * 0.4, -0.24, -0.02])));
      // leerer Halter mit Wachsrest, ein Rauchkringel als Fragezeichen
      l.glanz(t(Rohr(0.2, 0.14, 0.06, 10), G, [0, -0.52, 0.04]), t(Rohr(0.07, 0.07, 0.1, 8), G, [0, -0.45, 0.04]), t(Reif(0.055, 0.018, 8), G, [0.22, -0.5, 0.06])); l.matt(t(rund(0.06, 7, 4), 0xfff3dc, [0, -0.4, 0.04], [0, 0, 0], [1.1, 0.5, 1.1]));
      l.licht([-1, 1].map(q => bewege([t(scheibe(0.165, 13), 0xffffff)], [q * 0.19, 0.28, 0.475], [-0.32, q * 0.12, 0])), [-1, 1].map(q => t(kasten(0.17, 0.04, 0.03), M2, [q * 0.2, 0.5, 0.35], [-0.5, 0, q * 0.32])));
      for (const q of [-1, 1]) l.dreht(p => p.licht(t(scheibe(0.08, 10), NACHT), t(scheibe(0.028, 6), 0xffffff, [0.024, 0.03, 0.006])), [q * 0.19, 0.28, 0.49], (o, T) => { const k = Math.sin(T * 2.6) * 0.012; o.position.set(q * 0.19 + 0.06, 0.235 + k, 0.515); o.rotation.set(-0.32, q * 0.12, 0); });
      // Tür steht offen und schwingt
      l.dreht(d => { d.matt(t(kasten(0.06, 0.62, 0.04), M, [0.03, 0, 0]), t(kasten(0.06, 0.62, 0.04), M, [0.37, 0, 0]), t(kasten(0.4, 0.06, 0.04), M, [0.2, 0.28, 0]), t(kasten(0.4, 0.06, 0.04), M, [0.2, -0.28, 0]), t(rund(0.035, 6, 4), G, [0.37, 0, 0.04])); d.glas(t(kasten(0.29, 0.5, 0.015), 0xfff0b0, [0.2, 0, 0])); }, [-0.42, -0.25, 0.22], (o, T) => { o.rotation.y = PI + 0.75 + Math.sin(T * 1.7) * 0.16; });
      l.dreht(h => h.glanz(t(Reif(0.17, 0.03, 14, PI), G, [0, 0, 0]), [-1, 1].map(q => t(rund(0.045, 6, 4), G, [q * 0.17, 0, 0]))), [0, 0.6, 0], (o, T) => { o.rotation.x = 0.3 + Math.sin(T * 1.6) * 0.25; });
    }, [-0.06, 0.02, 0], (o, T) => { o.rotation.z = Math.sin(T * 1.6) * 0.04; });
    // Die Kerze schleicht auf Zehenspitzen
    const takt = T => T * 5.2;
    b.dreht(k => {
      k.matt(t(Rohr(0.115, 0.125, 0.36, 10), 0xfff3dc, [0, 0.33, 0]), t(rund(0.115, 9, 4), 0xfff3dc, [0, 0.5, 0], [0, 0, 0], [1, 0.4, 1]), t(rund(0.04, 6, 4), 0xfff3dc, [-0.1, 0.42, 0.05], [0, 0, 0], [0.7, 1.7, 0.7]), t(rund(0.035, 6, 4), 0xfff3dc, [0.07, 0.4, 0.09], [0, 0, 0], [0.7, 2, 0.7]), stab([0, 0.53, 0], [0, 0.6, 0], 0.012, NACHT, 4));
      k.licht([-1, 1].flatMap(q => [t(scheibe(0.03, 8), NACHT, [0.02 + q * 0.045, 0.4, 0.122], [0, q * 0.35, 0])]), t(new THREE.TorusGeometry(0.035, 0.01, 3, 6, PI), NACHT, [0.02, 0.33, 0.127], [0, 0, PI]));
      k.dreht(f => f.licht(t(Dreh([[0, -0.08], [0.075, 0.0], [0.05, 0.1], [0, 0.22]], 8), 0xffa51f), t(Dreh([[0, -0.05], [0.042, 0.0], [0.026, 0.06], [0, 0.12]], 7), 0xfff3a0, [0, 0, 0.05])), [0, 0.68, 0], (o, T) => { o.scale.set(1 + Math.sin(T * 5) * 0.08, 1 + Math.sin(T * 4.3) * 0.12, 1); o.rotation.z = 0.2 + Math.sin(T * 3.1) * 0.12; }); k.schein(glut(0.4, 0xffb030, 0.8, [0, 0.68, -0.05]));
      for (const q of [-1, 1]) k.dreht(s => s.matt(stab([0, 0, 0], [0, -0.14, 0], 0.02, NACHT, 4), t(rund(0.055, 7, 4), 0xe8344e, [0.03, -0.16, 0.01], [0, 0, -0.35], [1.35, 0.6, 0.9])), [q * 0.055, 0.17, 0.02], (o, T) => { const a = takt(T) + (q > 0 ? PI : 0); o.rotation.z = Math.sin(a) * 0.55; o.position.y = 0.17 + Math.max(0, Math.cos(a)) * 0.04; });
      k.dreht(s => s.matt(stab([0, 0.12, 0], [0, 0.0, 0], 0.018, NACHT, 4), t(Kiste(0.24, 0.17, 0.1, 0.03), 0xe8344e, [0, -0.1, 0]), t(kasten(0.04, 0.18, 0.11), GOLD, [-0.065, -0.1, 0]), t(kasten(0.04, 0.18, 0.11), GOLD, [0.065, -0.1, 0])), [0.17, 0.26, 0.05], (o, T) => { o.rotation.z = Math.sin(takt(T)) * 0.2; });
    }, [0.56, -0.68, 0.42], (o, T) => { o.position.set(0.5 + Math.sin(T * 0.9) * 0.035, -0.66 + Math.abs(Math.sin(takt(T))) * 0.035, 0.44); o.rotation.set(0, 0.25, -0.1); o.scale.setScalar(1.08); });
  }),
  // Die Qualle leuchtet im Goldfischglas und winkt über den Rand
  'Leuchtqualle im Glas': b => {
    const R = 0.66;
    b.matt(mal(9, i => { const a = i * 2.4, r = 0.1 + los(i) * 0.24; return t(rund(0.08 + los(i + 3) * 0.03, 6, 4), [0xff8fb5, 0xffd23f, 0x35dbe0, 0xffffff][i % 4], [Math.sin(a) * r, -0.66 + r * 0.16, Math.cos(a) * r]); }));
    b.dreht(q => { qualle(q, 0.38, [0xfff2fa, 0xff7cc8, 0xd6308f], { n: 12, m: 4, faeden: 5, lang: 1.25, arme: 2, breit: 0.15, tempo: 0.5, fein: 7 }); q.licht([-1, 1].map(s => bewege(auge(0, 0, 0, 0.088, 0.05, 0.05), [s * 0.135, 0.095, 0.39], [-0.22, s * 0.28, 0])), t(new THREE.TorusGeometry(0.055, 0.018, 3, 7, PI), 0x8a1560, [0, 0.015, 0.41], [0, 0, PI]), [-1, 1].map(s => t(scheibe(0.04, 7), 0xff2f90, [s * 0.225, 0.005, 0.345], [0, s * 0.55, 0], [1.2, 0.8, 1]))); }, [0, -0.02, 0], (o, T) => { o.position.y = -0.02 + Math.sin(T * 1.5) * 0.045; o.rotation.z = Math.sin(T * 1.1) * 0.08; });
    b.schein(glut(0.88, 0xff5fb8, 0.9, [0, 0, -0.3], 1.8, 0, 16, 3));
    // Wasser, Glas, Rand und zwei Glanzlichter
    b.glas(t(new THREE.SphereGeometry(R, 14, 8, 2.85, 4.25, 0.68, PI - 0.68), m => m.y > 0.12 ? 0xd8fff8 : 0x4fc8ff, [0, -0.14, 0]), t(new THREE.CircleGeometry(0.58, 14), 0xbff6ff, [0, 0.14, 0], [-PI / 2, 0, 0])); b.licht(t(new THREE.TorusGeometry(0.42, 0.045, 5, 18), 0xe8fdff, [0, 0.37, 0], [PI / 2, 0, 0]), t(new THREE.TorusGeometry(R - 0.1, 0.03, 3, 7, 0.85), 0xffffff, [0, -0.14, 0.34], [0, 0, 2.15]), t(rund(0.038, 5, 3), 0xffffff, [-0.545, -0.28, 0.34]));
    const arm = tuch(2, 11, 4, (k, u, v, T) => { const q = k ? 1 : -1, w1 = Math.sin(T * 3 + k * 2) * 0.12, p = [[0.12, 0.12, 0.1], [0.3, 0.42, 0.12], [0.47, 0.5, 0.14], [0.68 + w1 * 0.4, 0.42 + (k ? 0.14 + w1 : 0), 0.18], [0.74 + w1 * 0.3, 0.18 + (k ? 0.5 + w1 : 0), 0.2]], f = u * 4, i = Math.min(3, Math.floor(f)), g = f - i, s = g * g * (3 - 2 * g), a = v * RUND, d = 0.075 - 0.028 * u, m = j => p[i][j] + (p[i + 1][j] - p[i][j]) * s; return [q * m(0) + Math.cos(a) * d * 0.7, m(1) + Math.cos(a) * d * 0.7, m(2) + Math.sin(a) * d]; }, (k, u, v, T, x) => mische(x, ton(0xffc4e6), ton(0xff5fb2), u)); b.dreht(c => c.licht(arm.geo), [0, 0, 0], (o, T) => arm.stell(o.children[0], T));
    mal(5, i => { b.dreht(c => c.licht(t(rund(0.03 + los(i) * 0.02, 5, 3), 0xf2ffff)), [0, 0, 0], (o, T) => { const u = umlauf(T, 0.32, i / 5); o.position.set((los(i * 3) - 0.5) * 0.8 + Math.sin(u * 9 + i) * 0.03, -0.55 + u * 0.8, 0.3 - los(i) * 0.15); o.scale.setScalar(Math.max(0.001, Math.min(1, u * 5) * (u > 0.94 ? (1 - u) / 0.06 : 1))); }); return []; });
  },
  // Mit Schwimmreif und Taucherbrille kann ihr nichts passieren. Die Schraubfassung trägt sie wie eine Badekappe
  'Schwimmende Glühbirne': passt(0.88, -0.04, b => {
    b.dreht(g => {
      const form = [[0.02, -0.44], [0.24, -0.4], [0.38, -0.26], [0.44, -0.06], [0.42, 0.12], [0.32, 0.28], [0.21, 0.4], [0.185, 0.5]], birne = fluss(14, 9, (u, v) => { const f = v * 7, i = Math.min(6, Math.floor(f)), s = f - i, r = form[i][0] + (form[i + 1][0] - form[i][0]) * s, y = form[i][1] + (form[i + 1][1] - form[i][1]) * s; return [Math.sin(u * RUND) * r, y, Math.cos(u * RUND) * r]; }, (u, v, T, x) => mische(x, ton(0xfffbd4), ton(0xffc428), klemm(0.95 - Math.sin(v * PI * 0.9 + 0.2) * 0.85 * (0.55 + 0.45 * Math.cos(u * RUND)))));
      g.licht(birne.geo, t(new THREE.TorusGeometry(0.33, 0.028, 3, 6, 0.8), 0xffffff, [0, 0.0, 0.25], [0, 0, 2.1]));
      g.glanz(mal(4, i => t(new THREE.CylinderGeometry(0.215 - i * 0.012, 0.215 - i * 0.012, 0.047, 11, 1, true), i % 2 ? 0x8089b4 : 0xdfe5f8, [0, 0.505 + i * 0.045, 0], [0, 0, 0.07])), t(Kegel(0.18, 0.12, 9), 0x3a3560, [0, 0.71, 0]), t(rund(0.055, 6, 4), 0xdfe5f8, [0, 0.755, 0]));
      // Glühfaden unter der Fassung, Mund
      g.licht(mal(6, i => { const x = i => -0.12 + i * 0.04, y = i => i === 0 || i === 6 ? 0.38 : 0.27 + (i % 2 ? 0.05 : -0.02), z = i => 0.47 - y(i) * 0.5; return stab([x(i), y(i), z(i)], [x(i + 1), y(i + 1), z(i + 1)], 0.014, 0xff6a14, 3); }), t(new THREE.TorusGeometry(0.075, 0.02, 3, 8, PI), 0x8a3a12, [0, -0.11, 0.436], [0.1, 0, PI]));
      // Taucherbrille mit Schnorchel
      g.matt([-1, 1].map(q => t(new THREE.TorusGeometry(0.128, 0.034, 4, 12), 0xff3d7f, [q * 0.142, 0.06, 0.425], [-0.1, q * 0.24, 0])), t(new THREE.TorusGeometry(0.44, 0.03, 3, 11, 4.3), 0xff3d7f, [0, 0.06, 0], [PI / 2, -2.56, 0]), ast([[0.42, -0.14, 0.16], [0.55, -0.12, 0.14], [0.59, 0.1, 0.1], [0.58, 0.52, 0.08]], () => 0.048, 7, 5, m => m.y > 0.36 ? 0xff7a2f : 0x2fd3dc));
      g.licht([-1, 1].map(q => t(scheibe(0.115, 12), 0xd8fbff, [q * 0.142, 0.06, 0.43], [-0.1, q * 0.24, 0]))); for (const q of [-1, 1]) g.dreht(p => p.licht(t(scheibe(0.06, 9), NACHT), t(scheibe(0.021, 6), 0xffffff, [0.018, 0.024, 0.006])), [q * 0.142, 0.06, 0.45], (o, T) => { o.position.set(q * 0.146 + Math.sin(T * 0.9) * 0.028, 0.06 + Math.sin(T * 1.7) * 0.014, 0.45); o.rotation.set(-0.1, q * 0.24, 0); o.scale.y = zwinker(T, 5); });
      g.matt(t(new THREE.TorusGeometry(0.4, 0.125, 5, 16), m => Math.floor((Math.atan2(m.z, m.x) / RUND + 1) * 8) % 2 ? 0xe8344e : 0xffffff, [0, -0.33, 0], [PI / 2, 0, 0]));
      for (const q of [-1, 1]) g.dreht(c => c.licht(mal(3, i => { const a = q * (1.05 + i * 0.36); return t(kasten(0.036, 0.13, 0.02), 0xfff08a, [Math.sin(a) * 0.6, 0.05 + Math.cos(a) * 0.6, -0.02], [0, 0, -a]); }).slice(q > 0 ? 0 : 0, 3)), [0, 0, 0], (o, T) => { o.scale.setScalar(1 + 0.07 * Math.sin(T * 2.4)); }); g.schein(glut(0.85, 0xffc030, 0.85, [0, 0.06, -0.3], 2, 0, 16, 3));
    }, [0, 0.06, 0], (o, T) => { o.position.y = 0.06 + Math.sin(T * 2) * 0.045; o.rotation.z = Math.sin(T * 1.6) * 0.12; });
    // Wellen schwappen um den Reif
    const see = tuch(1, 18, 3, (k, u, v, T) => { const a = u * RUND, r = 0.28 + v * 0.5; return [Math.sin(a) * r, -0.4 - v * v * 0.1 + Math.sin(a * 4 + T * 2.6) * 0.035 * (0.4 + v) + (v > 0.99 ? -0.06 : 0), Math.cos(a) * r * 0.92]; }, (k, u, v, T, x) => mische(x, ton(0xeafcff), ton(0x2f9df0), klemm(v * 2.6 + 0.2 * Math.sin(u * RUND * 4 + T * 2.6)))); b.dreht(c => c.licht(see.geo), [0, 0, 0], (o, T) => see.stell(o.children[0], T)); b.licht(t(new THREE.CylinderGeometry(0.77, 0.46, 0.28, 18, 1, true), 0x1f6fd0, [0, -0.69, 0], [0, 0, 0], [1, 1, 0.92]));
  }),
  // Eine Krabbe hat die Lichterkette am Grund gefunden und hängt sie sich gleich um
  'Lichterkette vom Grund': passt(0.85, 0.1, b => {
    const K = 0xff5a36, D = 0xd63a1e, H = 0xffd9c0;
    b.dreht(k => {
      k.matt(t(rund(0.38, 10, 6), m => m.y < -0.1 && m.z > 0.1 ? H : K, [0, 0, 0], [0, 0, 0], [1.2, 0.8, 0.9]), [-1, 1].flatMap(q => [stab([q * 0.14, 0.24, 0.12], [q * 0.17, 0.44, 0.16], 0.04, K, 6), mal(3, i => ast([[q * 0.36, -0.1 - i * 0.03, 0.1 - i * 0.12], [q * (0.56 + i * 0.03), -0.06 - i * 0.05, 0.14 - i * 0.14], [q * (0.6 + i * 0.04), -0.32 - i * 0.02, 0.18 - i * 0.16]], u => 0.05 - 0.025 * u, 3, 3, D))]));
      k.licht([-1, 1].map(q => bewege(auge(0, 0, 0, 0.12, q * -0.1, -0.2), [q * 0.17, 0.5, 0.285], [-0.05, q * 0.12, 0])), t(new THREE.TorusGeometry(0.12, 0.026, 3, 7, PI), NACHT, [0, 0.03, 0.352], [0.1, 0, PI]), [-1, 1].map(q => t(scheibe(0.055, 8), 0xffa07a, [q * 0.25, 0.03, 0.3], [0, q * 0.6, 0], [1.2, 0.8, 1])));
      k.matt([-1, 1].map(q => t(rund(0.125, 7, 4), K, [q * 0.17, 0.5, 0.15])));
      // Scheren halten die Enden hoch
      for (const q of [-1, 1]) k.dreht(c => { c.matt(ast([[0, 0, 0], [q * 0.18, 0.02, 0.05], [q * 0.22, 0.22, 0.08]], () => 0.055, 4, 4, K), t(rund(0.15, 7, 4), K, [q * 0.22, 0.34, 0.08], [0, 0, 0], [0.95, 1, 0.65]), bewege([t(Kegel(0.085, 0.24, 5), K, [0, 0.12, 0], [0, 0, 0], [1, 1, 0.8])], [q * 0.13, 0.42, 0.08], [0, 0, 0.35]), bewege([t(Kegel(0.075, 0.2, 5), D, [0, 0.1, 0], [0, 0, 0], [1, 1, 0.8])], [q * 0.31, 0.42, 0.08], [0, 0, -0.45])); }, [q * 0.36, 0.08, 0.08], (o, T) => { o.rotation.z = q * (Math.sin(T * 2.6 + (q > 0 ? 0 : 1)) * 0.09 - 0.02); });
    }, [0, 0.0, -0.06], (o, T) => { o.position.y = Math.abs(Math.sin(T * 2.6)) * 0.04; o.rotation.z = Math.sin(T * 2.6) * 0.05; });
    // Kette mit bunten Birnen, sie leuchten der Reihe nach
    const bogen = u => { const x = -0.68 + u * 1.36; return [x, 0.38 - 0.86 * Math.sin(u * PI) ** 0.75, 0.2 + 0.26 * Math.sin(u * PI)]; }, FARBE = [0xff3d8f, 0xffd21f, 0x25e0d8, 0x5be35f, 0xff8a1f];
    b.matt(t(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(mal(13, i => [V(...bogen(i / 12))])), 16, 0.022, 3), 0x1c5c46), stab([-0.68, 0.38, 0.2], [-0.8, 0.2, 0.22], 0.02, 0x1c5c46, 4), t(kasten(0.1, 0.09, 0.07), NACHT, [-0.8, 0.16, 0.22]), [-1, 1].map(q => t(kasten(0.02, 0.07, 0.02), 0xd5dcf2, [-0.8 + q * 0.025, 0.085, 0.22])));
    mal(7, i => { const [x, y, z] = bogen((i + 0.5) / 7), f = FARBE[i % 5]; b.dreht(c => { c.matt(t(Kegel(0.06, 0.09, 5), 0x174a3a, [0, -0.035, 0])); c.dreht(l => { l.licht(t(rund(0.1, 6, 5), f, [0, -0.145, 0], [0, 0, 0], [0.92, 1.2, 0.92]), t(scheibe(0.03, 5), 0xffffff, [-0.03, -0.11, 0.096])); l.schein(glut(0.27, f, 1, [0, -0.145, 0.06], 1.8, 0, 7, 2)); }, [0, 0, 0], (o, T) => { const k = 0.5 + 0.5 * Math.cos((T * 0.8 - i / 3) * RUND); o.children[1].scale.setScalar(0.25 + 0.85 * k * k); o.children[1].position.y = -0.135 * (1 - (0.25 + 0.85 * k * k)); o.scale.setScalar(0.94 + 0.12 * k); }); }, [x, y, z], (o, T) => { o.rotation.z = Math.sin(T * 1.9 + i * 0.8) * 0.16; }); return []; });
    // Tang und ein Seestern sind mit hochgekommen
    b.matt(mal(2, i => { const [x, y, z] = bogen([0.24, 0.7][i]); return ast([[x, y + 0.02, z + 0.03], [x + 0.06, y - 0.16, z + 0.06], [x - 0.03, y - 0.3, z + 0.04]], u => 0.05 - 0.035 * u, 4, 3, i ? 0x2fae62 : 0x49c877); }));
  }),
  // Die Perle zwinkert und leuchtet im selben Takt
  'Blinkende Perle': b => {
    const A = 0xff8a7a, A2 = 0xffb39c, I = 0xffe3ee, I2 = 0xffc2dc;
    // Schalen: Fächer mit Rippen, innen Perlmutt. ort(u, v): u quer, v vom Schloss zum Rand
    const schale = (aussen, tief) => raster(16, 5, (u, v) => { const a = (u - 0.5) * PI * 1.12, r = 0.72 * v * (0.84 + 0.16 * Math.cos(a)) * (1 + (v > 0.9 ? 0.028 * Math.cos(u * 16 * PI) : 0)), w1 = Math.sin(v * PI * 0.86) * tief + Math.cos(u * 16 * PI) * 0.016 * v + (aussen ? 0.03 : 0); return [Math.sin(a) * r * 1.08, -w1, Math.cos(a) * r]; }, (u, v) => aussen ? Math.floor(u * 16) % 2 ? A : A2 : v > 0.8 ? 0xff9fc4 : Math.floor(u * 16) % 2 ? I : I2);
    b.matt(bewege([schale(true, 0.27)], [0, -0.42, -0.3], [0.1, 0, 0])); b.licht(bewege([schale(false, 0.25)], [0, -0.42, -0.3], [0.1, 0, 0]));
    b.dreht(o1 => {
      o1.matt(bewege([schale(true, 0.27)], [0, 0, 0], [0, 0, PI])); o1.licht(bewege([schale(false, 0.25)], [0, 0, 0], [0, 0, PI]));
    }, [0, -0.36, -0.36], (o, T) => { o.rotation.x = -1.22 + Math.sin(T * 1.25) * 0.09; });
    b.dreht(p => {
      p.glanz(t(rund(0.31, 14, 9), m => m.y > 0.12 ? 0xffffff : m.x > 0.05 ? 0xffe6f2 : 0xf0f4ff));
      p.licht(bewege(auge(0, 0, 0, 0.085, 0.05, 0.05), [-0.115, 0.055, 0.293], [-0.12, -0.36, 0]), t(new THREE.TorusGeometry(0.075, 0.02, 4, 9, PI), NACHT, [0.015, -0.06, 0.305], [0.18, 0, PI + 0.12]), [-1, 1].map(q => t(scheibe(0.046, 8), 0xff8fb5, [q * 0.2, -0.045, 0.238], [0, q * 0.75, 0], [1.2, 0.8, 1])));
      p.dreht(e => e.licht(auge(0, 0, 0, 0.085, -0.05, 0.05)), [0.125, 0.055, 0.29], (o, T) => { const u = umlauf(T, 0.5, 0.15); o.rotation.set(-0.12, 0.38, 0); o.scale.set(1, u > 0.55 && u < 0.95 ? 0.001 : 1, 1); }); p.dreht(e => e.licht(t(new THREE.TorusGeometry(0.07, 0.02, 4, 8, PI), NACHT)), [0.125, 0.03, 0.294], (o, T) => { const u = umlauf(T, 0.5, 0.15); o.rotation.set(-0.12, 0.38, 0.1); o.scale.setScalar(u > 0.55 && u < 0.95 ? 1 : 0.001); });
    }, [0, -0.2, 0.06], (o, T) => { o.rotation.set(-0.08, Math.sin(T * 0.8) * 0.12, Math.sin(T * 1.6) * 0.08); o.position.y = -0.2 + Math.abs(Math.sin(T * 1.57)) * 0.025; });
    // Beim Zwinkern leuchten Strahlen auf, mit Abstand zur Perle, sonst sähen sie wie Stacheln aus
    b.dreht(c => c.licht(mal(9, i => { const a = (i - 4) * 0.3; return t(feld([[-0.035, 0.4], [0.035, 0.4], [0.012, 0.6 - (i % 2) * 0.07], [-0.012, 0.6 - (i % 2) * 0.07]]), i % 2 ? 0xffffff : 0xfff08a, [0, 0, 0], [0, 0, -a]); })), [0, -0.2, 0.12], (o, T) => { const u = umlauf(T, 0.5, 0.15); o.scale.setScalar(Math.max(0.001, weich(0.5, 0.56, u) * (1 - weich(0.94, 1, u)) * (1 + 0.07 * Math.sin((u - 0.55) * 24)))); });
    b.schein(glut(0.6, 0xffe9a0, 0.9, [0, -0.2, 0.1], 2, 0, 16, 3)); blitz(b, [-0.16, 0.02, 0.4], 0.24, 0.5, 0.45);
  },
};
// ---------- Denkmäler ----------
export const DENKMAELER = {
  // Der Diamant steppt auf drei Beinen über eine kleine Bühne, das dritte Bein tanzt aus der Reihe
  'Diamantplanet': b => {
    const S = 0.268, HOCH = 1.78, H = 1.215;
    b.matt(t(Rohr(0.98, 1.06, 0.14, 16), 0xff4f9a, [0, 0.07, 0]), t(Rohr(0.9, 0.9, 0.05, 16), m => Math.floor((Math.atan2(m.z, m.x) / RUND + 1) * 16 + 0.5) % 2 ? 0xffffff : 0xbfeaff, [0, 0.16, 0])); b.glanz(t(new THREE.TorusGeometry(1.0, 0.045, 5, 24), GOLD, [0, 0.14, 0], [PI / 2, 0, 0]));
    // Lampen am Bühnenrand gehen der Reihe nach an
    mal(3, g => { b.dreht(c => c.licht(mal(4, i => { const a = (i * 3 + g + 0.5) / 12 * RUND; return [t(rund(0.055, 6, 4), 0xfff3a0, [Math.sin(a) * 1.05, 0.06, Math.cos(a) * 1.05])]; })), [0, 0, 0], (o, T) => { const k = 0.5 + 0.5 * Math.cos((T * 0.7 - g / 3) * RUND); faerbe(o.children[0], (i, x) => { x[0] *= 0.45 + 0.55 * k; x[1] *= 0.3 + 0.7 * k; x[2] *= 0.2 + 0.8 * k; }); }); return []; });
    const takt = T => T * 4.2;
    b.dreht(d => {
      const zellen = [...SCHLIFF.krone, ...SCHLIFF.unten], nr = [], l = zellen.flatMap((z, i) => faecher(einruecken(z.p, 0.045)).map(x => (nr.push(i), x))); let j = -1;
      const mitte = nr.map(i => { const m = zellen[i].p.reduce((s, x) => s.add(x), V(0, 0, 0)); return [Math.atan2(m.x, m.z), los(i * 7)]; }), stein2 = x => bewege(x, [0, 0, 0], [0, 9 * RAD, 0], S);
      d.dreht(c => c.licht(stein2([t(Dreiecke(l), () => zellen[nr[++j]].f)])), [0, 0, 0], (o, T) => faerbe(o.children[0], (i, x) => { const [a, s] = mitte[i], k = (0.5 + 0.5 * Math.cos(a - T * 0.9 + s * 6.28)) ** 12 * 0.85; for (let q = 0; q < 3; q++) x[q] = misch(x[q], 1, k); }));
      d.licht(stein2([t(Dreiecke(zellen.flatMap(z => faecher(z.p))), 0xffffff, [0, 0, 0], [0, 0, 0], [0.988, 0.988, 0.988])]));
      // Gesicht
      d.matt([-1, 1].map(q => t(rund(0.21, 11, 8), 0xffffff, [q * 0.25, -0.13, 0.74]))); d.licht([-1, 1].map(q => t(scheibe(0.06, 8), 0xff4f98, [q * 0.4, -0.39, 0.72], [0.3, q * 0.4, 0], [1.3, 0.85, 1])), t(feld([[-0.17, 0.03], [0.17, 0.03], [0.14, -0.07], [0.07, -0.13], [-0.07, -0.13], [-0.14, -0.07]]), 0x8a1c50, [0, -0.41, 0.72], [0.25, 0, 0]), t(scheibe(0.07, 8), 0xff7fa6, [0, -0.495, 0.715], [0.25, 0, 0], [1.1, 0.6, 1]));
      for (const q of [-1, 1]) d.dreht(p => p.licht(t(scheibe(0.115, 11), NACHT), t(scheibe(0.04, 7), 0xffffff, [0.04, 0.05, 0.008])), [q * 0.25, -0.13, 0.95], (o, T) => { o.position.set(q * 0.245 + Math.sin(T * 1.1) * 0.05, -0.13 - 0.02 * Math.cos(T * 2.2), 0.95); o.scale.y = zwinker(T, 2); });
      blitz(d, [-0.62, 0.38, 0.7], 0.42, 0.4, 0); blitz(d, [0.74, 0.1, 0.72], 0.36, 0.4, 0.5); blitz(d, [0.32, -0.78, 0.62], 0.26, 0.4, 0.25);
    }, [0, HOCH, 0], (o, T) => { const a = takt(T); o.position.set(Math.sin(a * 0.5) * 0.05, HOCH + Math.abs(Math.sin(a)) * 0.05, -0.1); o.rotation.set(-0.36, Math.sin(T * 0.8) * 0.12, Math.sin(a * 0.5) * 0.075); });
    // Drei Beine mit Ringelstrümpfen. Der Körper lehnt sich zurück, weil man im Stream von oben auf Denkmäler schaut
    [[-0.32, -0.02, 0], [0.32, -0.02, 1], [0, -0.1, 2]].forEach(([x, z, i]) => { const q = Math.sign(x), F = [0x12aecb, 0xff2f86, 0xffa81a][i]; b.dreht(c => { c.matt(ast([[0, 0.06, 0], [q * 0.12, -0.24, 0.05], [q * 0.24, -0.52, 0.02], [q * 0.24, -0.86, 0]], u => 0.105 - 0.018 * u, 13, 8, m => Math.floor(m.y * -10 + 0.9) % 2 ? 0xffffff : F), t(rund(0.17, 9, 6), 0xe8344e, [q * 0.25, -0.905, 0.08], [0, q * 0.4, 0], [0.9, 0.7, 1.4]), t(kasten(0.26, 0.05, 0.44), 0xffffff, [q * 0.25, -1.005, 0.08], [0, q * 0.4, 0])); }, [x, H, z], (o, T) => { const a = takt(T); if (i < 2) { const k = Math.max(0, Math.sin(a + (i ? PI : 0))); o.position.y = H + k * 0.1; o.rotation.set(-0.16 * k, 0, q * 0.24 * k); } else { const u = umlauf(T, 0.267), k = weich(0.05, 0.2, u) * (1 - weich(0.55, 0.7, u)), tipp = k * (0.5 + 0.5 * Math.sin(T * 9)); o.position.set(0, H + k * 0.05 + tipp * 0.05, z); o.rotation.set(-0.42 * k - 0.14 * tipp, 0, Math.sin(T * 4.5) * 0.3 * k); } }); });
  },
  // Die Riesenqualle leuchtet über einem Wasserbecken, Lichtpunkte laufen ihre Fäden hinunter
  'Lichtermeer': b => {
    b.matt(t(Rohr(0.98, 0.86, 0.26, 14), 0xe9edff, [0, 0.1, 0]), t(Rohr(1.04, 1.04, 0.08, 14), 0xffd76a, [0, 0.24, 0]), t(Rohr(0.74, 0.86, 0.1, 14), 0x8f9ae0, [0, -0.06, 0]));
    const see = tuch(1, 22, 4, (k, u, v, T) => { const a = u * RUND, r = 0.95 * v; return [Math.sin(a) * r, 0.29 + Math.sin(v * 13 - T * 3) * 0.018 * (1 - v * 0.6), Math.cos(a) * r]; }, (k, u, v, T, x) => mische(x, ton(0x2257c8), ton(0x8ff2ff), (0.5 + 0.5 * Math.sin(v * 13 - T * 3)) ** 2)); b.dreht(c => c.licht(see.geo), [0, 0, 0], (o, T) => see.stell(o.children[0], T));
    b.dreht(q => {
      qualle(q, 0.95, [0xfffbe2, 0xff86cc, 0x7a4df0], { n: 18, m: 7, faeden: 9, lang: 1.55, arme: 3, breit: 0.085, tempo: 0.4 });
      q.dreht(k => { k.licht([-1, 1].map(s => bewege(auge(0, 0, 0, 0.2, 0.05, 0.02), [s * 0.32, 0.24, 0.97], [-0.26, s * 0.3, 0])), mund(0.13, 0.07, 1.06, 0x7a1560, 0, 0.26), [-1, 1].map(s => t(scheibe(0.09, 9), 0xff3f9a, [s * 0.56, 0.03, 0.9], [-0.05, s * 0.6, 0], [1.2, 0.8, 1]))); }, [0, 0, 0], (o, T) => { const p = Math.sin(umlauf(T, 0.4) * RUND); o.scale.set(1 + 0.03 * p, 1, 1 + 0.07 * p); });
      q.schein(glut(1.2, 0xff6fd0, 0.9, [0, 0.0, -0.5], 1.8, 0, 22, 4));
    }, [0, 1.88, 0], (o, T) => { o.position.y = 1.88 + Math.sin(T * 1.25) * 0.07; o.rotation.set(0.04, 0, Math.sin(T * 0.8) * 0.06); });
    // Lichter kreisen, ein Küken staunt, eins hebt seine Laterne
    b.dreht(c => c.licht(mal(12, i => { const a = i / 12 * RUND, r = 1.18 + 0.14 * los(i); return [t(new THREE.OctahedronGeometry(0.045 + 0.02 * los(i + 5)), [0xffe14a, 0x5ff5ea, 0xffffff, 0xff9ad4][i % 4], [Math.sin(a) * r, (los(i * 3) - 0.5) * 1.5, Math.cos(a) * r])]; })), [0, 1.5, 0], (o, T) => { o.rotation.y = T * 0.45; o.position.y = 1.5 + Math.sin(T * 0.9) * 0.08; });
    for (const [x, z, f, i] of [[-0.62, 0.72, KUEKEN, 0], [0.66, 0.68, 0xffffff, 1]]) b.dreht(c => { c.matt(kueken(f)); c.dreht(d => d.matt(fluegel()), [0, 0, 0], (o, T) => { o.position.y = Math.abs(Math.sin(T * 4 + i)) * 0.05; }); if (i) { c.matt(stab([0.4, 0.55, 0.1], [0.62, 1.15, 0.2], 0.035, 0xc98a52, 4)); c.licht(bewege(papierlaterne(0.2, 0xfff8cf, 0xffc93a), [0.62, 0.86, 0.24])); c.schein(glut(0.62, 0xffc040, 0.9, [0.62, 0.86, 0.1], 2, 0, 10, 2)); } }, [x, 0.28, z], (o, T) => { o.scale.setScalar(0.46); o.rotation.set(-0.38, x > 0 ? -0.5 : 0.5, 0); o.position.y = 0.28 + Math.abs(Math.sin(T * 2 + i * 1.3)) * 0.05; });
  },
};
