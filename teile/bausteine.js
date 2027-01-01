// Gemeinsame Zeichenteile für alle Skizzen: Low-Poly mit Vertexfarben, alles selbst gebaut.
import * as THREE from 'three';
import { mergeGeometries } from '../three/BufferGeometryUtils.js';
import { filmton, verfilme, verglue, verleuchte } from './film.js';
export { THREE };

let saat = 11;
export const neueSaat = s => { saat = s; };
export const z = () => { saat = (saat * 1664525 + 1013904223) >>> 0; return saat / 4294967296; };
export const V = (x, y, w) => new THREE.Vector3(x, y, w), PI = Math.PI;

// Ein Teil: Form, Farbe, Ort, Drehung, Größe. "streu" macht jede Fläche etwas heller oder dunkler. Farbe: Zahl oder Funktion, die die Mitte jeder Fläche bekommt.
// Tausende Male je Planet aufgerufen, darum alles in einem Durchgang: Größe, Drehung um X, Y und Z, Ort. Das Runden (rund) nach jedem Schritt hält die Formen bis aufs Bit gleich
const rund = Math.fround, formAus = (p, c, q) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('normal', new THREE.BufferAttribute(q, 3)); return g; };
export function t(geo, farbe, [ox, oy, oz] = [0, 0, 0], [dx, dy, dz] = [0, 0, 0], [sx, sy, sz] = [1, 1, 1], streu = 0) {
  const P = geo.attributes.position.array, I = geo.index?.array, n = (I ? I.length : P.length / 3) * 3, p = new Float32Array(n), a = new Float32Array(n), q = new Float32Array(n), cx = Math.cos(dx), ex = Math.sin(dx), cy = Math.cos(dy), ey = Math.sin(dy), cz = Math.cos(dz), ez = Math.sin(dz);
  for (let i = 0; i < n; i += 3) {
    const j = I ? I[i / 3] * 3 : i; let x = rund(P[j] * sx), y = rund(P[j + 1] * sy), w = rund(P[j + 2] * sz), h;
    if (dx) { h = rund(cx * y - ex * w); w = rund(ex * y + cx * w); y = h; }
    if (dy) { h = rund(cy * x + ey * w); w = rund(-ey * x + cy * w); x = h; }
    if (dz) { h = rund(cz * x - ez * y); y = rund(ez * x + cz * y); x = h; }
    p[i] = x + ox; p[i + 1] = y + oy; p[i + 2] = w + oz;
  }
  const c = new THREE.Color(), m = V(0, 0, 0), je = typeof farbe === 'function'; if (!je) c.set(farbe); const { r: R, g: G, b: B } = c;
  for (let i = 0; i < n; i += 9) {
    const x = p[i + 3], y = p[i + 4], w = p[i + 5], ax = p[i] - x, ay = p[i + 1] - y, aw = p[i + 2] - w, bx = p[i + 6] - x, by = p[i + 7] - y, bw = p[i + 8] - w;
    if (je) { m.set((p[i] + x + p[i + 6]) / 3, (p[i + 1] + y + p[i + 7]) / 3, (p[i + 2] + w + p[i + 8]) / 3); c.set(farbe(m)); } else if (streu) { c.r = R; c.g = G; c.b = B; }
    if (streu) c.offsetHSL(0, 0, (z() - 0.5) * streu);
    let u = rund(by * aw - bw * ay), v = rund(bw * ax - bx * aw), k = rund(bx * ay - by * ax); const l = 1 / (Math.sqrt(u * u + v * v + k * k) || 1); u *= l; v *= l; k *= l;
    for (let e = i; e < i + 9; e += 3) { a[e] = c.r; a[e + 1] = c.g; a[e + 2] = c.b; q[e] = u; q[e + 1] = v; q[e + 2] = k; }
  }
  return formAus(p, a, q);
}
// Kopie eines fertigen Teils an einer anderen Stelle
const richtungen = new THREE.Matrix3();
export function kopie(g, m) {
  const A = g.attributes; if (g.index || !A.color || !A.normal || A.color.itemSize !== 3) return g.clone().applyMatrix4(m);
  const P = A.position.array, N = A.normal.array, n = P.length, p = new Float32Array(n), q = new Float32Array(n), e = m.elements, f = richtungen.getNormalMatrix(m).elements;
  for (let i = 0; i < n; i += 3) {
    const x = P[i], y = P[i + 1], w = P[i + 2], a = N[i], b = N[i + 1], c = N[i + 2]; p[i] = e[0] * x + e[4] * y + e[8] * w + e[12]; p[i + 1] = e[1] * x + e[5] * y + e[9] * w + e[13]; p[i + 2] = e[2] * x + e[6] * y + e[10] * w + e[14];
    const u = f[0] * a + f[3] * b + f[6] * c, v = f[1] * a + f[4] * b + f[7] * c, k = f[2] * a + f[5] * b + f[8] * c, l = 1 / (Math.sqrt(u * u + v * v + k * k) || 1); q[i] = u * l; q[i + 1] = v * l; q[i + 2] = k * l;
  }
  return formAus(p, A.color.array.slice(), q);
}
export const matt = verfilme(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide }));
export const glanz = verfilme(new THREE.MeshPhongMaterial({ vertexColors: true, flatShading: true, shininess: 70, specular: 0x8a8478, side: THREE.DoubleSide }), 'metall');
export const licht = verleuchte(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
// Oberfläche von Sonnen, leuchtet von selbst
export const plasma = verglue(new THREE.MeshBasicMaterial({ vertexColors: true }));
// Lichtschein: wird zum Bild dazugezählt, macht also nur heller. Für Flammen, Strahlen und den Hof um Leuchtröhren
// Ohne Filmkurve: Die hebt das Dunkle ins Blaue, und wo viele Schichten übereinander leuchten, würde Feuer rosa
export const schein = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.5, toneMapped: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false });
export const netz = (teile, mat = matt) => { const m = new THREE.Mesh(mergeGeometries(teile), mat); m.castShadow = m.receiveShadow = mat !== licht && mat !== schein && mat !== plasma; if (mat === schein) m.renderOrder = 6; return m; };
export const gruppe = (...o) => { const g = new THREE.Group(); g.add(...o); return g; };
// Kiste mit abgeschrägten Kanten: 44 Dreiecke statt 300 wie bei einer rund gezogenen, sieht im Low-Poly-Stil genauso gut aus
export function Kiste(x, y, w, r = 0.12) {
  const X = x / 2, Y = y / 2, W = w / 2, c = Math.min(r * 0.68, X * 0.9, Y * 0.9, W * 0.9), p = [], eck = (a, b, d) => [[a * X, b * (Y - c), d * (W - c)], [a * (X - c), b * Y, d * (W - c)], [a * (X - c), b * (Y - c), d * W]];
  const dreieck = (a, b, d) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2], n = (uy * vz - uz * vy) * (a[0] + b[0] + d[0]) + (uz * vx - ux * vz) * (a[1] + b[1] + d[1]) + (ux * vy - uy * vx) * (a[2] + b[2] + d[2]); p.push(...a, ...(n > 0 ? b : d), ...(n > 0 ? d : b)); }, viereck = (a, b, d, e) => { dreieck(a, b, d); dreieck(a, d, e); };
  const E = {}, S = [-1, 1]; for (const a of S) for (const b of S) for (const d of S) { E[[a, b, d]] = eck(a, b, d); dreieck(...E[[a, b, d]]); } const e = (a, b, d, i) => E[[a, b, d]][i];
  for (const a of S) { viereck(e(a, -1, -1, 0), e(a, 1, -1, 0), e(a, 1, 1, 0), e(a, -1, 1, 0)); viereck(e(-1, a, -1, 1), e(1, a, -1, 1), e(1, a, 1, 1), e(-1, a, 1, 1)); viereck(e(-1, -1, a, 2), e(1, -1, a, 2), e(1, 1, a, 2), e(-1, 1, a, 2)); }
  for (const a of S) for (const b of S) { viereck(e(a, b, -1, 0), e(a, b, 1, 0), e(a, b, 1, 1), e(a, b, -1, 1)); viereck(e(a, -1, b, 0), e(a, 1, b, 0), e(a, 1, b, 2), e(a, -1, b, 2)); viereck(e(-1, a, b, 1), e(1, a, b, 1), e(1, a, b, 2), e(-1, a, b, 2)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); return g;
}
export const Kugel = (r, d = 1) => new THREE.IcosahedronGeometry(r, d), Rohr = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n),
  Kegel = (r, h, n = 8) => new THREE.ConeGeometry(r, h, n), Reif = (r, d, n = 24, bogen = 6.2832) => new THREE.TorusGeometry(r, d, d < 0.09 ? 5 : 6, n, bogen),
  Dreh = (p, n = 14) => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), n), Schlauch = (p, d, n = 16) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q => V(...q))), n, d, 6);
const kasten = (x, y, w) => new THREE.BoxGeometry(x, y, w);

export const Dreiecke = punkte => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(punkte.flat(2)), 3)); return g; };

const hilf = new THREE.Object3D();
// Fertige Teile zusammen verschieben, drehen, vergrößern
export function bewege(teile, ort = [0, 0, 0], dreh = [0, 0, 0], sk = 1) { hilf.position.set(...ort); hilf.rotation.set(...dreh); hilf.scale.setScalar(sk); hilf.updateMatrix(); const m = hilf.matrix.clone(); return teile.map(g => kopie(g, m)); }
// Fertige Teile auf die Kugel stellen
export function auf(teile, richtung, r, gross = 1, dreh = 0) { const n = richtung.clone().normalize(); hilf.position.copy(n).multiplyScalar(r); hilf.quaternion.setFromUnitVectors(V(0, 1, 0), n); hilf.rotateY(dreh); hilf.scale.setScalar(gross); hilf.updateMatrix(); const m = hilf.matrix.clone(); return teile.map(g => kopie(g, m)); }
export function setze(o, richtung, r, dreh = 0) { const n = richtung.clone().normalize(); o.position.copy(n).multiplyScalar(r); o.quaternion.setFromUnitVectors(V(0, 1, 0), n); o.rotateY(dreh); return o; }
// Eine flache Form um die Kugel biegen
export function biege(geo, r) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i) / r, q = r + p.getZ(i); p.setXYZ(i, Math.sin(a) * q, p.getY(i), Math.cos(a) * q); } geo.computeVertexNormals(); return geo; }

export function lampen(s, schatten) {
  s.add(new THREE.HemisphereLight(0xbcd0f0, 0x3a3a52, 0.75));
  const a = new THREE.DirectionalLight(0xfff0d8, 4.2); a.position.set(-18, 34, 40);
  if (schatten) { a.castShadow = true; a.shadow.mapSize.set(2048, 2048); Object.assign(a.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 5, far: 110 }); a.shadow.bias = -0.0006; a.shadow.normalBias = 0.05; }
  const b = new THREE.DirectionalLight(0x6f9fe0, 2.6); b.position.set(26, -4, -24); s.add(a, b);
}
export function maler(id) { const c = document.getElementById(id), r = new THREE.WebGLRenderer({ canvas: c, antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(c.width, c.height, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; return filmton(r); }
// Viele kleine Bilder auf eine Leinwand malen
export function kacheln(id, spalten, breite, hoehe, dinge, blick = { y: 2.2, weit: 27, ziel: 0 }) {
  const r = maler(id), ganz = r.domElement.height; r.shadowMap.enabled = false; r.setScissorTest(true); r.autoClear = false; r.setClearColor(0, 0); r.clear();
  dinge.forEach(({ bau, abstand = 0 }, i) => {
    const s = new THREE.Scene(); lampen(s, false); s.add(bau());
    const k = new THREE.PerspectiveCamera(26, breite / hoehe, 1, 200); k.position.set(0, blick.y, blick.weit); k.lookAt(0, blick.ziel, 0);
    const x = (i % spalten) * breite, y = ganz - (Math.floor(i / spalten) + 1) * (hoehe + abstand) + abstand; r.setViewport(x, y, breite, hoehe); r.setScissor(x, y, breite, hoehe); r.render(s, k);
  });
}

// ---------- Pflanzen, Häuser, Planet ----------
export const baumA = [t(Rohr(0.09, 0.13, 0.6, 6), 0x9a6238, [0, 0.3, 0]), t(Kegel(0.55, 0.95, 7), 0x2fa35a, [0, 0.95, 0]), t(Kegel(0.42, 0.8, 7), 0x3bb968, [0, 1.45, 0])];
export const baumB = [t(Rohr(0.09, 0.13, 0.7, 6), 0x9a6238, [0, 0.35, 0]), t(Kugel(0.55, 1), 0x4cc262, [0, 1.05, 0], [0, 0, 0], [1, 0.95, 1])];
export const blume = f => [t(Rohr(0.06, 0.06, 0.8, 5), 0x3aa655, [0, 0.4, 0]), ...[0, 1, 2, 3, 4].map(i => t(Kugel(0.25, 0), f, [Math.cos(i * 1.257) * 0.27, 0.88, Math.sin(i * 1.257) * 0.27], [0, 0, 0], [1, 0.5, 1])), t(Kugel(0.19, 0), 0xffd23f, [0, 0.95, 0])];
export const haus = (w, d) => [t(Kiste(1.15, 1, 1.05, 0.05), w, [0, 0.5, 0]), t(Kegel(0.98, 0.46, 4), d, [0, 1.22, 0], [0, PI / 4, 0]), t(kasten(0.14, 0.4, 0.14), d, [0.28, 1.36, -0.2]), t(kasten(0.28, 0.5, 0.1), 0x3a2e28, [0, 0.28, 0.53]), t(kasten(0.24, 0.24, 0.08), 0xffe690, [0.35, 0.62, 0.53]), t(kasten(0.24, 0.24, 0.08), 0xffe690, [-0.35, 0.62, 0.53])];
const turm = f => [t(Kiste(0.8, 2.6, 0.8, 0.06), f, [0, 1.3, 0]), ...[0.6, 1.2, 1.8, 2.3].flatMap(y => [t(kasten(0.5, 0.22, 0.84), 0xffe690, [0, y, 0]), t(kasten(0.84, 0.22, 0.5), 0xffe690, [0, y, 0])])];
const zapfen = [t(Kegel(0.3, 1.5, 5), 0xbfeaff, [0, 0.7, 0], [0, 0, 0], [1, 1, 1], 0.06), t(Kegel(0.22, 1, 5), 0xe4f7ff, [0.32, 0.45, 0.1], [0, 0, -0.25]), t(Kegel(0.18, 0.8, 5), 0x9fdcff, [-0.28, 0.35, 0.12], [0, 0, 0.3])];
const schneetanne = [t(Rohr(0.09, 0.13, 0.5, 6), 0x8a6a4a, [0, 0.25, 0]), t(Kegel(0.55, 0.95, 7), 0xeaf6ff, [0, 0.85, 0]), t(Kegel(0.42, 0.8, 7), 0xffffff, [0, 1.35, 0])];
export const palme = [t(Schlauch([[0, 0, 0], [0.12, 0.7, 0], [0.4, 1.4, 0]], 0.1, 6), 0xa9764a), ...[0, 1, 2, 3, 4, 5].map(i => t(Kugel(0.5, 0), i % 2 ? 0x37a94f : 0x49c25f, [0.4 + Math.cos(i * 1.05) * 0.5, 1.38, Math.sin(i * 1.05) * 0.5], [0, -i * 1.05, -0.0], [1.15, 0.14, 0.34]))];
const farn = [0, 1, 2, 3, 4, 5, 6].map(i => t(Kegel(0.17, 1.2, 4), i % 2 ? 0x2f8f3f : 0x4fb04a, [Math.cos(i * 0.9) * 0.35, 0.4, Math.sin(i * 0.9) * 0.35], [Math.sin(i * 0.9) * 0.85, 0, -Math.cos(i * 0.9) * 0.85]));
const FARBEN = { gruen: [0x35a7ee, 0xf6dc93, 0x7ed056, 0x56b24a], eis: [0x7fcdf2, 0xcfeeff, 0xf4faff, 0xffffff], ozean: [0x1b74cf, 0x2590e2, 0x2f9eea, 0x46b4f2], urzeit: [0x2f8f86, 0x9a7440, 0x4a9a3f, 0x35793a], leucht: [0x3f6bff, 0x6f5fe0, 0x5b45bd, 0x7a5fe0], sand: [0x35b8ee, 0xf6dc93, 0xf8e2a4, 0xf2cf80] };
const BEWUCHS = { gruen: [baumA, baumB, baumA, blume(0xff6fae), blume(0xffffff), haus(0xfff1d8, 0xe4573d)], eis: [zapfen, schneetanne, schneetanne], urzeit: [farn, palme, farn], sand: [palme], ozean: [], leucht: [] };
export const hoehe = v => Math.sin(v.x * 3.1 + 1) * Math.cos(v.y * 2.7) + Math.sin(v.z * 3.7 + v.x * 2) * 0.55;
// Kleiner Planet, Halbmesser 3. "ohne" hält Stellen frei: [Richtung, Winkel]
export function planet(art = 'gruen', pflanzen = 60, ohne = [], R = 3) {
  const F = FARBEN[art], k = new THREE.IcosahedronGeometry(R, 11), p = k.attributes.position, v = V(0, 0, 0);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const h = hoehe(v); v.multiplyScalar(R * (1 + (h < -0.35 ? -0.018 : Math.min(0.032, (h + 0.35) * 0.028)))); p.setXYZ(i, v.x, v.y, v.z); }
  const teile = [t(k, m => { const h = hoehe(m.clone().normalize()); return h < -0.35 ? F[0] : h < -0.17 ? F[1] : h > 0.95 ? F[3] : F[2]; }, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0.04)], da = [], arten = BEWUCHS[art];
  for (let i = 0; arten.length && i < pflanzen * 6 && da.length < pflanzen; i++) {
    const r = V(z() * 2 - 1, z() * 2 - 1, z() * 1.7 - 0.5).normalize(), w = z(), g = z(), d = z() * 6;
    if (hoehe(r) < -0.1 || da.some(q => q.angleTo(r) < 0.19) || ohne.some(([q, a]) => q.clone().normalize().angleTo(r) < a)) continue;
    da.push(r); teile.push(...auf(arten[Math.floor(w * arten.length)], r, R * 1.01, 0.3 + g * 0.14, d));
  }
  return netz(teile);
}

// ---------- Einzelteile ----------
export const donutTeile = (guss, stufe = 3, R = 2.7, r = 1.2, viele = 46) => {
  const matte = [t(new THREE.TorusGeometry(R, r, 12, 30), m => m.y > r * 0.1 + Math.sin(Math.atan2(m.z, m.x) * 7) * r * 0.2 ? guss : 0xe9a55c, [0, 0, 0], [PI / 2, 0, 0], [1, 1, 1], 0.03)], hell = [];
  if (stufe >= 2) for (let i = 0; i < viele; i++) { const a = z() * 6.283, b = 0.35 + z() * 2.3, q = R + Math.cos(b) * r * 1.06; matte.push(t(kasten(0.36, 0.14, 0.14), [0xffffff, 0x4fd2ff, 0xffe14d, 0x7bff9a][i % 4], [Math.cos(a) * q, Math.sin(b) * r * 1.06, Math.sin(a) * q], [0, z() * 3, 0])); }
  if (stufe >= 3) { matte.push(t(Rohr(0.09, 0.09, 1.5, 6), 0xdfe6ff, [R, r * 1.58, 0]), t(Kugel(0.26, 1), 0xff4040, [R, r * 2.25, 0])); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; hell.push(t(Kugel(0.26, 0), 0xfff3a0, [Math.cos(a) * (R + r * 1.025), -0.22, Math.sin(a) * (R + r * 1.025)])); } }
  return { matte, hell };
};
export const donut = (guss, stufe, R, r, viele) => { const d = donutTeile(guss, stufe, R, r, viele), g = gruppe(netz(d.matte)); if (d.hell.length) g.add(netz(d.hell, licht)); return g; };
export const raketeTeile = (a = 0xffffff, b = 0xff4d4d) => [t(Dreh([[0.62, -1.9], [0.95, -1.2], [1.06, 0], [0.92, 1.2], [0.5, 2.3], [0, 3]]), m => m.y > 1.35 || m.y < -1.25 ? b : a), ...[0, 1, 2].map(i => t(Kiste(0.16, 1.5, 1.1, 0.05), b, [Math.sin(i * 2.094) * 1.18, -1.55, Math.cos(i * 2.094) * 1.18], [0, i * 2.094, 0])), t(Rohr(0.5, 0.5, 0.2, 14), 0xffc928, [0, 0.45, 0.98], [PI / 2, 0, 0]), t(Rohr(0.36, 0.36, 0.26, 14), 0x4fd2ff, [0, 0.45, 1], [PI / 2, 0, 0])];
// Leuchtender Strahl, gehört in den Stoff schein: vier Hüllen ineinander, innen weißglühend, nach außen und zur Spitze hin dunkel. Beginnt bei ort und zeigt nach unten, mit auf nach oben (Lagerfeuer, Fackel)
// f: Farbe außen, kern: Farbe innen, r: Halbmesser, h: Länge, knoten: helle Stellen im Strahl wie bei einem echten Triebwerk, wind: wie stark er sich biegt
export function strahl({ f = 0xff6a1f, kern = 0xffe6bf, r = 0.5, h = 3, n = 9, ort = [0, 0, 0], auf = false, knoten = auf ? 0 : 3, wind = 0, stark = 1, huellen = 4 } = {}) {
  const p = [], c = [], A = new THREE.Color(f), K = new THREE.Color(kern), F = new THREE.Color(), R = auf ? 1 : -1, form = auf ? [[0, 0.45], [0.1, 0.85], [0.26, 1], [0.5, 0.66], [0.76, 0.28], [1, 0.02]] : [[0, 0.7], [0.07, 0.95], [0.18, 1], [0.42, 0.7], [0.72, 0.34], [1, 0.04]];
  const ecke = (u, rr, i, hell, innen, lang) => { const a = i / n * 2 * PI, y = u * h * lang, q = wind * u * u * h; F.copy(A).lerp(K, innen * (1 - u * 0.7)).multiplyScalar(hell * (1 - u) ** 1.25 * stark); p.push(ort[0] + Math.cos(a) * rr + Math.sin(u * 7) * q * 0.5, ort[1] + R * y, ort[2] + Math.sin(a) * rr - Math.sin(u * 5) * q); c.push(F.r, F.g * (auf ? 1 - u * 0.45 : 1), F.b * (auf ? 1 - u * 0.7 : 1)); };
  for (const [weit, lang, hell, innen] of huellen < 3 ? [[1, 1, 0.55, 0], [0.5, 0.75, 1, 0.45]] : [[1, 1, 0.2, 0], [0.74, 0.86, 0.36, 0.2], [0.48, 0.68, 0.62, 0.6], [0.25, 0.5, 1, 1]]) for (let k = 0; k < 5; k++) for (let i = 0; i < n; i++) { const [u, a] = form[k], [v, b] = form[k + 1], e = (q, rr, j) => ecke(q, rr * r * weit, j, hell, innen, lang); e(u, a, i); e(v, b, i); e(v, b, i + 1); e(u, a, i); e(v, b, i + 1); e(u, a, i + 1); }
  const P = new Float32Array(p), g = formAus(P, new Float32Array(c), new Float32Array(p.length).map((_, i) => i % 3 === 1 ? 1 : 0)), dazu = []; for (let k = 0; k < knoten; k++) dazu.push(t(new THREE.OctahedronGeometry(r * (0.34 - k * 0.07)), F.copy(K).multiplyScalar(0.8 - k * 0.22).getHex(), [ort[0], ort[1] + R * h * (0.13 + k * 0.13), ort[2]], [0, 0, 0], [1, 1.7, 1])); return dazu.length ? mergeGeometries([g, ...dazu]) : g;
}
export const flamme = (y = -3.1, s = 1) => [strahl({ r: 0.56 * s, h: 3.5 * s, ort: [0, y + 1.3 * s, 0] })];
const herzflaeche = new THREE.Shape(); herzflaeche.moveTo(0, -0.95); herzflaeche.bezierCurveTo(-0.3, -0.62, -1.12, -0.15, -1.12, 0.42); herzflaeche.bezierCurveTo(-1.12, 0.98, -0.38, 1.12, 0, 0.58); herzflaeche.bezierCurveTo(0.38, 1.12, 1.12, 0.98, 1.12, 0.42); herzflaeche.bezierCurveTo(1.12, -0.15, 0.3, -0.62, 0, -0.95);
export const Herz = () => { const g = new THREE.ExtrudeGeometry(herzflaeche, { depth: 0.4, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.16, bevelSegments: 3, curveSegments: 9 }); g.translate(0, 0, -0.2); return g; };
const sternflaeche = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + PI / 2, r = i % 2 ? 0.45 : 1; sternflaeche[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
export const Stern = () => { const g = new THREE.ExtrudeGeometry(sternflaeche, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.08, bevelSegments: 1 }); g.translate(0, 0, -0.1); return g; };

// Hut, Schnurrbart, Augen, Brille: machen aus dem Planeten ein Gesicht (Halbmesser 3)
const bartform = new THREE.Shape(); bartform.moveTo(0, 0.3); bartform.bezierCurveTo(0.5, 0.66, 1.1, 0.36, 1.5, 0.12); bartform.bezierCurveTo(1.85, -0.06, 2.15, 0.14, 2.3, 0.72); bartform.bezierCurveTo(2.62, 0.0, 2.2, -0.6, 1.5, -0.6); bartform.bezierCurveTo(0.9, -0.62, 0.35, -0.42, 0, -0.1);
bartform.bezierCurveTo(-0.35, -0.42, -0.9, -0.62, -1.5, -0.6); bartform.bezierCurveTo(-2.2, -0.6, -2.62, 0.0, -2.3, 0.72); bartform.bezierCurveTo(-2.15, 0.14, -1.85, -0.06, -1.5, 0.12); bartform.bezierCurveTo(-1.1, 0.36, -0.5, 0.66, 0, 0.3);
export function bart(farbe, gross = 1, R = 3, y = -0.55) { const g = new THREE.ExtrudeGeometry(bartform, { depth: 0.34, bevelEnabled: true, bevelThickness: 0.16, bevelSize: 0.12, bevelSegments: 2, curveSegments: 7 }); g.scale(gross, gross, 1); g.translate(0, y, 0.05); biege(g, Math.sqrt(R * R - y * y)); return netz([t(g, farbe)], glanz); }
const krempe = (r, d, biegung, f, y = 0) => { const g = new THREE.CylinderGeometry(r, r, d, 26, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + biegung * (p.getX(i) / r) ** 2 - biegung * 0.25 * (p.getZ(i) / r) ** 2); return t(g, f, [0, y, 0]); };
export function hut(art) {
  const H = {
    stroh: () => [krempe(2.75, 0.16, -0.25, 0xf2cf74), t(Dreh([[1.62, 0], [1.6, 0.55], [1.4, 1.1], [0.9, 1.42], [0, 1.5]], 18), 0xf7dc92, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0.05), t(Rohr(1.68, 1.7, 0.42, 18), 0xe8344e, [0, 0.3, 0])],
    cowboy: () => [krempe(3.05, 0.2, 1.05, 0xb98048), t(Dreh([[1.62, 0], [1.6, 0.8], [1.42, 1.6], [1.18, 1.95], [0.75, 1.98], [0, 1.62]], 16), 0xc98f55, [0, 0, 0], [0, 0, 0], [1, 1, 0.86], 0.04), t(Rohr(1.66, 1.7, 0.4, 16), 0x5e3620, [0, 0.35, 0], [0, 0, 0], [1, 1, 0.88]), t(Stern(), 0xffd23f, [0, 0.4, 1.5], [0, 0, 0], [0.34, 0.34, 0.5])],
    zylinder: () => [krempe(2.3, 0.18, 0.2, 0x2c2760), t(Rohr(1.62, 1.5, 2.5, 20), 0x3a3478, [0, 1.25, 0]), t(Rohr(1.56, 1.54, 0.5, 20), 0xe8344e, [0, 0.42, 0])],
    zauber: () => [krempe(2.55, 0.18, 0.25, 0x5b34b8), t(Dreh([[1.62, 0], [1.25, 1.1], [0.85, 2.2], [0.4, 3.2], [0, 3.9]], 14), 0x7a4ce0, [0, 0, 0], [0, 0, -0.06], [1, 1, 1], 0.05), t(Rohr(1.58, 1.64, 0.4, 14), 0xffc928, [0, 0.3, 0]), ...[[0.35, 1.2, 1.18, 0.3], [-0.45, 1.9, 0.85, 0.24], [0.2, 2.6, 0.62, 0.18]].map(([x, y, w, s]) => t(Stern(), 0xffe27a, [x, y, w], [-0.3, 0, 0], [s, s, 0.4]))],
  };
  return H[art]();
}
export const haeuschen = () => [...bewege(haus(0xfff1d8, 0xe4573d), [0, 1.55, 0], [0, 0.35, 0], 1.1), t(Rohr(0.12, 0.12, 0.5, 6), 0x8a5a3a, [0.42, 3.05, -0.1]), ...[0, 1, 2].map(i => t(Kugel(0.16 + i * 0.07, 1), 0xf4f1ff, [0.5 + i * 0.22, 3.5 + i * 0.42, -0.1]))];
export function hutstadt() { const teile = []; for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283, r = 2.42, f = [[0xfff1d8, 0xe4573d], [0xd9ecff, 0x3f7fd9], [0xffd9c2, 0x8c5ad6]][i % 3], x = Math.cos(a) * r; teile.push(...bewege(haus(...f), [x, 0.12 + 1.05 * (x / 3.05) ** 2, Math.sin(a) * r], [0, -a + PI / 2, 0], 0.5)); } teile.push(...bewege(turm(0x7fb4ff), [0, 1.5, 0], [0, 0.4, 0], 0.72), ...bewege(turm(0xffb0d2), [-0.75, 1.5, 0.1], [0, 0.1, 0], 0.5), ...bewege(turm(0xffd27a), [0.75, 1.5, 0.15], [0, 0.7, 0], 0.56)); return teile; }
export const kulleraugen = (R = 3) => netz([-1, 1].flatMap(s => { const r = V(s * 0.27, 0.27, 0.92).normalize(); return [t(Kugel(0.6, 2), 0xffffff, r.clone().multiplyScalar(R).toArray(), [0, 0, 0], [1, 1, 0.7]), t(Kugel(0.27, 1), 0x1b1740, [r.x * R + (s > 0 ? 0.12 : 0.2), r.y * R + (s > 0 ? 0.16 : -0.14), r.z * R + 0.36], [0, 0, 0], [1, 1, 0.5]), t(Kugel(0.08, 0), 0xffffff, [r.x * R + (s > 0 ? 0.22 : 0.3), r.y * R + (s > 0 ? 0.28 : -0.02), r.z * R + 0.5])]; }), glanz);
const glasform = new THREE.Shape(); glasform.moveTo(-2.35, 1.25); glasform.lineTo(2.35, 1.4); glasform.quadraticCurveTo(2.75, 1.35, 2.6, 0.5); glasform.quadraticCurveTo(2.1, -1.75, 0.3, -1.75); glasform.quadraticCurveTo(-2, -1.7, -2.6, 0.4); glasform.quadraticCurveTo(-2.75, 1.2, -2.35, 1.25);
// Sonnenbrille für Halbmesser 10
export function brille(rahmen = 0x2b1d5e, glas = [0xff5fb8, 0x8a5cff, 0x3fa0ff]) {
  const b = new THREE.Group(), rand = new THREE.ExtrudeGeometry(glasform, { depth: 0.42, bevelEnabled: true, bevelThickness: 0.16, bevelSize: 0.3, bevelSegments: 1, curveSegments: 6 }), scheibe = new THREE.ExtrudeGeometry(glasform, { depth: 0.12, bevelEnabled: false, curveSegments: 6 });
  for (const s of [-1, 1]) {
    const g = netz([t(rand, rahmen, [0, 0, 0], [0, 0, 0], [s, 1, 1])], glanz), sch = netz([t(scheibe, m => m.y - m.x * 0.5 * s > 0.55 ? glas[0] : m.y - m.x * 0.5 * s > -0.45 ? glas[1] : glas[2], [0, 0, 0.5], [0, 0, 0], [s * 0.94, 0.94, 1])], glanz);
    const blitz = netz([t(Kiste(0.34, 1.9, 0.05, 0.02), 0xffffff, [-1.0, 0.1, 0.68], [0, 0, -0.5]), t(Kiste(0.16, 1.5, 0.05, 0.02), 0xffffff, [-0.45, 0.05, 0.68], [0, 0, -0.5])], licht), auge = gruppe(g, sch, blitz), r = V(s * 0.345, 0.36, 0.86).normalize();
    auge.position.copy(r).multiplyScalar(10.55); auge.lookAt(r.clone().multiplyScalar(30).add(V(0, -1.5, 16))); b.add(auge);
  }
  const buegel = Reif(10.9, 0.3, 40, 0.8);
  b.add(netz([t(new THREE.TorusGeometry(1.15, 0.3, 8, 14, PI), rahmen, [0, 3.75, 10.35]), t(buegel, rahmen, [0, 4.6, -0.6], [PI / 2, -0.25, 0]), t(buegel, rahmen, [0, 4.6, -0.6], [PI / 2, 2.34, 0])], glanz)); return b;
}

// Bahn: Gleis als Kreis um den Planeten, Wagen darauf
export function kreisbahn(kipp = 0.36, lage = 0.5) { const U = V(Math.cos(lage) * Math.cos(kipp), Math.sin(lage) * Math.cos(kipp), Math.sin(kipp)), W = V(-Math.sin(lage), Math.cos(lage), 0); return { ort: a => U.clone().multiplyScalar(Math.cos(a)).addScaledVector(W, Math.sin(a)), vor: a => U.clone().multiplyScalar(-Math.sin(a)).addScaledVector(W, Math.cos(a)) }; }
export function bahnVorn(neig = -0.6, roll = 0) { const e = new THREE.Euler(neig, 0, roll), q = (x, w) => V(x, 0, w).applyEuler(e); return { ort: a => q(Math.cos(a), Math.sin(a)), vor: a => q(-Math.sin(a), Math.cos(a)) }; }
export function aufBahn(teile, k, a, r, gross = 1, rueck = true) { const h = k.ort(a), v = k.vor(a); if (rueck) v.negate(); const m = new THREE.Matrix4().makeBasis(v, h, new THREE.Vector3().crossVectors(v, h)).scale(V(gross, gross, gross)); m.setPosition(h.clone().multiplyScalar(r)); return teile.map(g => g.clone().applyMatrix4(m)); }
const rad = (x, w) => [t(Rohr(0.32, 0.32, 0.16, 10), 0x2b2f55, [x, 0.32, w], [PI / 2, 0, 0]), t(Rohr(0.14, 0.14, 0.2, 8), 0xffd04a, [x, 0.32, w], [PI / 2, 0, 0])];
const raeder = [-0.75, 0.75].flatMap(x => [-0.62, 0.62].flatMap(w => rad(x, w)));
export const lok = (a = 0xe8344e, b = 0x8a1f35) => [t(Kiste(2.5, 0.35, 1.2, 0.08), b, [0, 0.62, 0]), t(Rohr(0.56, 0.56, 1.6, 12), a, [0.38, 1.3, 0], [0, 0, PI / 2]), t(Rohr(0.62, 0.62, 0.18, 12), 0xffc928, [1.2, 1.3, 0], [0, 0, PI / 2]), t(Kiste(0.95, 1.5, 1.2, 0.1), a, [-0.8, 1.45, 0]), t(Kiste(1.2, 0.2, 1.42, 0.08), 0xffc928, [-0.8, 2.28, 0]), t(Kiste(0.5, 0.5, 1.26, 0.05), 0xbfefff, [-0.8, 1.68, 0]), t(Rohr(0.3, 0.17, 0.75, 10), 0x2b2f55, [0.8, 2.12, 0]), t(Kugel(0.2, 1), 0xfff3a0, [1.36, 1.3, 0]), ...raeder];
export const wagen = (f, d) => [t(Kiste(2.2, 1.35, 1.2, 0.14), f, [0, 1.25, 0]), t(Kiste(2.35, 0.2, 1.36, 0.08), d, [0, 2.02, 0]), ...[-0.65, 0, 0.65].map(x => t(kasten(0.42, 0.5, 1.26), 0xfff0b0, [x, 1.42, 0])), ...raeder];
export function gleis(k, r, gross = 1, n = 130, wo = () => true) { const teile = [], s = [t(kasten(0.24, 0.12, 1.5), 0x9c6b42), t(kasten(0.52, 0.12, 0.13), 0xe8eeff, [0, 0.12, 0.62]), t(kasten(0.52, 0.12, 0.13), 0xe8eeff, [0, 0.12, -0.62])]; for (let i = 0; i < n; i++) if (wo(k.ort(i / n * 6.283))) teile.push(...aufBahn(s, k, i / n * 6.283, r, gross)); return teile; }

// Ring aus Bändern und Steinen, Halbmesser 10
export function ring(baender = [[13.0, 13.7, 0xff8fd0, 0.95], [13.8, 14.9, 0xb18cff, 0.95], [15.0, 15.45, 0x7fdcff, 0.95], [15.55, 16.5, 0x6a7dff, 0.8]], steine = 150) {
  const g = new THREE.Group(), o = new THREE.Object3D(), c = new THREE.Color();
  for (const [a, b, f, d] of baender) { const r = new THREE.RingGeometry(a, b, 72, 1); r.rotateX(-PI / 2); g.add(new THREE.Mesh(t(r, f, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0.10), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: d }))); }
  const m = new THREE.InstancedMesh(t(Kugel(0.2, 0), 0xffffff), new THREE.MeshLambertMaterial({ flatShading: true, emissive: 0x55508a }), steine), innen = baender[0][0], breit = baender[baender.length - 1][1] - innen;
  for (let i = 0; i < steine; i++) { const a = z() * 6.283, r = innen + z() * breit; o.position.set(Math.cos(a) * r, 0.12 + z() * 0.25, Math.sin(a) * r); o.rotation.set(z() * 6, z() * 6, 0); o.scale.setScalar(0.6 + z() * 1.1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set([0xffffff, 0xffe9a8, 0xd8f6ff][i % 3])); }
  g.add(m); return g;
}
export function wal(extra = []) {
  const k = Dreh([[0, -4.3], [0.34, -3.9], [0.62, -3.1], [1.05, -2], [1.62, -0.6], [1.9, 0.7], [1.78, 1.9], [1.3, 2.8], [0.6, 3.3], [0, 3.42]]), punkte = []; for (let i = 0; i < 13; i++) punkte.push(...[-1, 1].map(q => t(Kugel(0.11, 0), 0x9ff4ff, [1.3 - i * 0.4, 0.95 - Math.abs(i - 4) * 0.055, q * (1.42 - i * 0.075)])));
  return gruppe(netz([t(k, m => m.y < -0.55 ? 0xeaf3ff : 0x3d6fe0, [0, 0, 0], [0, 0, -PI / 2], [1, 1, 1], 0.03), t(Kugel(1, 1), 0x3d6fe0, [-4.7, 0.35, 1.05], [0.1, -0.55, 0], [0.62, 0.14, 1.25]), t(Kugel(1, 1), 0x3d6fe0, [-4.7, 0.35, -1.05], [-0.1, 0.55, 0], [0.62, 0.14, 1.25]), t(Kugel(1, 1), 0x3560c8, [0.7, -0.9, 2.1], [0.55, 0.35, 0], [0.7, 0.16, 1.3]), t(Kugel(1, 1), 0x3560c8, [0.7, -0.9, -2.1], [-0.55, -0.35, 0], [0.7, 0.16, 1.3]), ...[-1, 1].flatMap(q => [t(Kugel(0.3, 2), 0xffffff, [2.0, 0.2, q * 1.42]), t(Kugel(0.17, 1), 0x14183c, [2.12, 0.22, q * 1.62]), t(Schlauch([[2.9, -0.42, q * 0.72], [2.35, -0.62, q * 1.22], [1.7, -0.42, q * 1.62]], 0.06, 8), 0x1c2f7a)]), t(Kegel(0.4, 0.8, 5), 0x3560c8, [-1.4, 1.62, 0], [0, 0, 0.5]), ...extra]), netz(punkte, licht));
}

// ---------- Figuren ----------
const ei = Dreh([[0, -1.1], [0.55, -1.02], [0.92, -0.65], [1.02, -0.2], [0.9, 0.3], [0.7, 0.75], [0.62, 1.05], [0.46, 1.33], [0, 1.46]], 18);
// Die Sprecherfigur: Huhn mit Fliegerhaube, Brille und Schal. blick: -1 links, 1 rechts, offen: Schnabel auf
export function huhn({ blick = 0, offen = false, braue = 0, links = 0, rechts = 0, zu = false, verband = false } = {}) {
  const p = blick * 0.05, b = offen ? 0.16 : 0;
  return netz([t(ei, m => m.y > 0.98 && m.z < 0.36 ? 0x8a5230 : 0xfff8ea, [0, 0, 0], [0, 0, 0], [1, 1, 0.95], 0.02),
    t(Kugel(0.2, 1), 0xf0353f, [0, 1.6, 0.12]), t(Kugel(0.17, 1), 0xf0353f, [0, 1.56, -0.15]), t(Kugel(0.17, 1), 0xf0353f, [0, 1.5, 0.36]), t(Reif(0.665, 0.07, 22), 0x5e3620, [0, 0.98, 0], [PI / 2 - 0.12, 0, 0]),
    ...[-1, 1].flatMap(s => [t(Reif(0.2, 0.06, 16), 0xffc928, [s * 0.24, 1.18, 0.52], [-0.3, s * 0.25, 0]), t(Rohr(0.18, 0.18, 0.05, 14), 0x7fdcff, [s * 0.24, 1.18, 0.52], [PI / 2 - 0.3, 0, 0]),
      t(Kugel(0.2, 3), 0xffffff, [s * 0.27, 0.72, 0.56], [0, 0, 0], [1, 1.15, 0.6]), ...(zu ? [t(Kugel(0.212, 3), 0xf1e6cf, [s * 0.27, 0.735, 0.565], [0, 0, 0], [1, 1.12, 0.62]), t(Kiste(0.3, 0.045, 0.06, 0.02), 0x5e3620, [s * 0.27, 0.66, 0.69])] : [t(Kugel(0.095, 2), 0x1b1740, [s * 0.24 + (blick ? p : -s * 0.03), 0.72, 0.675], [0, 0, 0], [1, 1.2, 0.4]), t(Kugel(0.03, 1), 0xffffff, [s * 0.24 + (blick ? p : -s * 0.03) + 0.035, 0.77, 0.715])]),
      ...(braue ? [t(Kiste(0.3, 0.07, 0.08, 0.03), 0x5e3620, [s * 0.28, 0.97, 0.66], [0, 0, -s * braue])] : [])]),
    t(Kegel(0.21, 0.46, 4), 0xffab1f, [0, 0.47 + b * 0.4, 0.86], [PI / 2 - b, 0, 0], [1.25, 1, 1]), t(Kegel(0.15, 0.3, 4), 0xe88a12, [0, 0.31 - b * 0.5, 0.78], [PI / 2 + 0.25 + b * 2, 0, 0], [1.2, 1, 1]), t(Kugel(0.12, 1), 0xf0353f, [0, 0.16 - b * 0.5, 0.82], [0, 0, 0], [0.8, 1.35, 0.6]),
    t(Reif(0.86, 0.13), 0x2f7bff, [0, 0.12, 0], [PI / 2 - 0.1, 0, 0]), t(Kiste(0.26, 0.72, 0.1, 0.04), 0x2f7bff, [0.62, -0.25, 0.72], [-0.12, 0.5, 0.18]),
    ...[[-1, links], [1, rechts]].flatMap(([s, w]) => bewege([t(Kugel(0.5, 1), 0xf1e6cf, [0, -0.45, 0], [0, 0, 0], [0.36, 1.05, 0.8]), ...(w ? [-0.24, 0, 0.24].map(q => t(Kugel(0.2, 0), 0xe6d7b8, [0, -0.95, q], [0, 0, 0], [0.5, 1.1, 0.7])) : [])], [s * 0.85, 0.2, 0.14], [0.06, 0, s * (0.4 + w)])),
    ...(verband ? [t(Kiste(0.5, 0.16, 0.05, 0.02), 0xf3c9a0, [0.2, 1.35, 0.52], [-0.5, 0.2, 0.7]), t(Kiste(0.5, 0.16, 0.05, 0.02), 0xf3c9a0, [0.2, 1.35, 0.53], [-0.5, 0.2, -0.8])] : []),
    ...[-0.36, 0.36].flatMap(x => [t(Rohr(0.055, 0.055, 0.42, 6), 0xffab1f, [x, -1.24, 0.1]), ...[-0.35, 0, 0.35].map(w => t(Kiste(0.1, 0.07, 0.36, 0.03), 0xffab1f, [x + w * 0.42, -1.45, 0.24], [0, w, 0]))])]);
}
// ---------- Die Besatzung ----------
// Astronauten im Raumanzug, rund 2,1 hoch, stehen auf y = 0 und schauen nach +z. Helm: Mitte bei HELM, Halbmesser 0,46. Im Programm heißen sie noch kueken, weil früher Küken an ihrer Stelle standen
// arm: wie weit die Arme abstehen, 0 hängen, 1,5 waagerecht, 2,6 nach oben. f: Anzug, streif: Farbe der Streifen. VISIER erkennt film.js genau an dieser Farbe und lässt es spiegeln
export const VISIER = 0xc7891d, ANZUG = 0xe9edf5, STREIF = 0xe8742a, HELM = [0, 1.62, 0.04];
const STIEFEL = 0x39414f, GERAET = 0x8f9aac;
// Rohr von a (unten, Halbmesser r1) nach b (oben, r2)
const glied = (a, b, r1, r2, f, n = 6, offen = false) => { const A = V(...a), v = V(...b).sub(A), g = new THREE.CylinderGeometry(r2, r1, v.length(), n, 1, offen); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), v.clone().normalize())); const m = A.addScaledVector(v, 0.5); return t(g, f, [m.x, m.y, m.z]); };
export const visier = (r, ort = [0, 0, 0], n = 7, m = 3) => t(new THREE.SphereGeometry(r, n, m, PI / 2 - 1.12, 2.24, 1.08, 0.98), VISIER, ort);
const hand = (s, arm, l = 0.56) => [s * (0.42 + Math.sin(arm) * l), 1.17 - Math.cos(arm) * l, 0.1];
export const kueken = (arm = 0.5, f = ANZUG, streif = STREIF) => [
  t(Kugel(0.46, 2), f, HELM), visier(0.485, HELM, 10, 5), t(Reif(0.33, 0.07, 14), GERAET, [0, 1.25, 0.02], [PI / 2, 0, 0]), t(Kiste(0.12, 0.72, 0.05, 0.02), streif, [0, 1.9, -0.2], [-0.95, 0, 0]),
  t(Dreh([[0, 0], [0.31, 0], [0.4, 0.2], [0.43, 0.4], [0.34, 0.55], [0, 0.58]], 10), f, [0, 0.7, 0], [0, 0, 0], [1, 1, 0.84]), t(Rohr(0.35, 0.34, 0.1, 10), STIEFEL, [0, 0.74, 0], [0, 0, 0], [1, 1, 0.9]),
  t(Kiste(0.66, 0.8, 0.32, 0.08), 0xb6c0d0, [0, 1.02, -0.44]), t(Kiste(0.5, 0.14, 0.2, 0.04), streif, [0, 1.46, -0.44]), t(Rohr(0.018, 0.018, 0.5, 4), GERAET, [0.26, 1.66, -0.5]), t(Kugel(0.045, 0), 0xff4a3a, [0.26, 1.92, -0.5]),
  t(Kiste(0.36, 0.22, 0.12, 0.03), STIEFEL, [0, 1.0, 0.36]), t(kasten(0.08, 0.06, 0.03), 0x6fd0ee, [-0.09, 1.03, 0.43]), t(kasten(0.08, 0.06, 0.03), 0xffb454, [0.06, 1.03, 0.43]),
  ...[-1, 1].flatMap(s => { const h = hand(s, arm), sch = [s * 0.42, 1.17, 0.02], m = h.map((x, i) => x * 0.45 + sch[i] * 0.55); return [t(Kugel(0.17, 1), f, sch), glied(h, sch, 0.1, 0.145, f, 8), glied(m, m.map((x, i) => x + (sch[i] - h[i]) * 0.14), 0.15, 0.155, streif, 8), t(Kugel(0.13, 1), STIEFEL, h),
    glied([s * 0.2, 0.14, 0], [s * 0.18, 0.76, 0], 0.145, 0.17, f, 8), t(Rohr(0.168, 0.165, 0.08, 8), streif, [s * 0.193, 0.42, 0]), t(Kiste(0.28, 0.2, 0.44, 0.06), STIEFEL, [s * 0.2, 0.1, 0.06])]; })];
// Dieselbe Figur mit wenigen Dreiecken, für alles, was klein auf dem Planeten steht
export const kuekenKlein = (arm = 0.5, f = ANZUG, streif = STREIF) => [
  t(Kugel(0.46, 1), f, HELM), visier(0.485, HELM), t(Rohr(0.43, 0.31, 0.56, 8), f, [0, 0.97, 0], [0, 0, 0], [1, 1, 0.84]), t(new THREE.CylinderGeometry(0.36, 0.36, 0.1, 8, 1, true), streif, [0, 0.76, 0], [0, 0, 0], [1, 1, 0.9]), t(kasten(0.62, 0.78, 0.3), 0xb6c0d0, [0, 1.02, -0.44]), t(kasten(0.34, 0.2, 0.1), STIEFEL, [0, 1.0, 0.36]),
  ...[-1, 1].flatMap(s => { const h = hand(s, arm); return [glied(h, [s * 0.4, 1.19, 0.02], 0.11, 0.15, f, 5), t(Kugel(0.13, 0), streif, h), glied([s * 0.2, 0.14, 0], [s * 0.18, 0.74, 0], 0.145, 0.17, f, 5, true), t(kasten(0.27, 0.2, 0.42), STIEFEL, [s * 0.2, 0.1, 0.06])]; })];
export const astronaut = [t(Kugel(0.42, 2), 0xf4f6ff, [0, 1.35, 0]), t(Kugel(0.35, 2), VISIER, [0, 1.35, 0.15], [0, 0, 0], [1, 0.72, 0.86]), t(Kiste(0.7, 0.7, 0.5, 0.18), 0xf4f6ff, [0, 0.72, 0]), t(Kiste(0.5, 0.6, 0.26, 0.1), 0xc9d2ee, [0, 0.8, -0.32]), t(Kiste(0.22, 0.45, 0.26, 0.08), 0xf4f6ff, [-0.18, 0.22, 0]), t(Kiste(0.22, 0.45, 0.26, 0.08), 0xf4f6ff, [0.18, 0.22, 0]), t(Rohr(0.1, 0.1, 0.5, 8), 0xf4f6ff, [-0.46, 0.75, 0.1], [0, 0, -0.5]), t(Rohr(0.1, 0.1, 0.5, 8), 0xf4f6ff, [0.46, 0.75, 0.1], [0, 0, 0.5]), t(Kiste(0.3, 0.16, 0.06, 0.02), 0xff7a2f, [0, 0.86, 0.26])];
