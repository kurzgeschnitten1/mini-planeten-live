// Was Huhn (huhn.js) und Wolf (wolf.js) gemeinsam haben: Knochen in den Armen, biegsamer Körper, Augen mit Lidern, Mund nach Lauten, Stimmungen, Gesten.
// Alles läuft über weiche Nachläufer (Folger), dadurch gibt es keine Sprünge zwischen zwei Haltungen.
import { THREE, z, V, PI } from './bausteine.js';
import { RoundedBoxGeometry } from '../three/RoundedBoxGeometry.js';
import { mergeGeometries } from '../three/BufferGeometryUtils.js';

export const klemm = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), misch = (a, b, t) => a + (b - a) * t;
export const weich = (a, b, x) => { const t = klemm((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const stoff = (farbe, rau = 0.75, metall = 0, extra = {}) => new THREE.MeshStandardMaterial({ color: farbe, roughness: rau, metalness: metall, ...extra });
export const teil = (geo, mat, ort = [0, 0, 0], dreh = [0, 0, 0], sk = [1, 1, 1], schatten = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(...ort); m.rotation.set(...dreh); m.scale.set(...(Array.isArray(sk) ? sk : [sk, sk, sk])); m.castShadow = m.receiveShadow = schatten; return m; };
export const rund = (x, y, w, r = 0.12, n = 4) => new RoundedBoxGeometry(x, y, w, n, r), ball = (r = 1, a = 28, b = 20) => new THREE.SphereGeometry(r, a, b), reif = (R, r, a = 12, b = 48, bogen = PI * 2) => new THREE.TorusGeometry(R, r, a, b, bogen), rohr = (a, b, h, n = 24) => new THREE.CylinderGeometry(a, b, h, n);
export const am = (o, ort, dreh = [0, 0, 0], g = 1) => { o.position.set(...ort); o.rotation.set(...dreh); o.scale.setScalar(g); return o; };
export const gr = (...o) => { const g = new THREE.Group(); if (o.length) g.add(...o); return g; };
export const formen = (geo, f) => { const p = geo.attributes.position, v = V(0, 0, 0); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); f(v); p.setXYZ(i, v.x, v.y, v.z); } geo.computeVertexNormals(); return geo; };

// Feste Teile mit ähnlichem Stoff zu wenigen Netzen verschmelzen, das spart Rechenzeit
export function verschmelze(g) {
  g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), eimer = new Map(), rest = [];
  g.traverse(o => {
    if (!o.isMesh) return; const a = o.material;
    if (o.isInstancedMesh || o.isSkinnedMesh || !['MeshStandardMaterial', 'MeshBasicMaterial'].includes(a.type) || a.clippingPlanes || a.wireframe || a.map) { rest.push(o); return; }
    const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); geo.applyMatrix4(inv.clone().multiply(o.matrixWorld));
    const n = geo.attributes.position.count, alt = a.vertexColors ? geo.attributes.color : null, f = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) f.set(alt ? [alt.getX(i) * a.color.r, alt.getY(i) * a.color.g, alt.getZ(i) * a.color.b] : [a.color.r, a.color.g, a.color.b], i * 3);
    for (const k of Object.keys(geo.attributes)) if (k !== 'position' && k !== 'normal') geo.deleteAttribute(k);
    geo.setAttribute('color', new THREE.BufferAttribute(f, 3));
    const rau = Math.round((a.roughness ?? 0) * 7) / 7, met = Math.round((a.metalness ?? 0) * 4) / 4, key = [a.type, rau, met, a.transparent ? a.opacity : 1, a.side, o.castShadow, a.flatShading].join('|');
    if (!eimer.has(key)) eimer.set(key, { a, rau, met, schatten: o.castShadow, geos: [] }); eimer.get(key).geos.push(geo);
  });
  const neu = new THREE.Group();
  for (const { a, rau, met, schatten, geos } of eimer.values()) {
    const m = a.type === 'MeshBasicMaterial' ? new THREE.MeshBasicMaterial({ vertexColors: true }) : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rau, metalness: met, flatShading: a.flatShading });
    m.side = a.side; m.transparent = a.transparent; m.opacity = a.opacity; const q = new THREE.Mesh(mergeGeometries(geos), m); q.castShadow = q.receiveShadow = schatten; neu.add(q);
  }
  for (const o of rest) { const m = inv.clone().multiply(o.matrixWorld); o.removeFromParent(); m.decompose(o.position, o.quaternion, o.scale); neu.add(o); }
  return neu;
}

// Weicher Nachläufer: folgt einem Ziel mit Tempo f, Dämpfung d und etwas Schwung
export class Folger {
  constructor(x = 0, f = 3, d = 0.8, r = 0) { this.y = this.ziel = this.xp = x; this.v = 0; this.werte(f, d, r); }
  werte(f, d = 0.8, r = 0) { this.k1 = d / (PI * f); this.k2 = 1 / (2 * PI * f) ** 2; this.k3 = r * d / (2 * PI * f); return this; }
  schritt(T) { const xd = (this.ziel - this.xp) / T; this.xp = this.ziel; const k2 = Math.max(this.k2, T * T / 2 + T * this.k1 / 2, T * this.k1); this.y += T * this.v; this.v += T * (this.ziel + this.k3 * xd - this.y - this.k1 * this.v) / k2; return this.y; }
}
let saat = 5; export const wuerfel = (a = 0, b = 1) => { saat = (saat * 1664525 + 1013904223) >>> 0; return a + (b - a) * saat / 4294967296; };

// ---------- Biegsamer Körper ----------
const BIEGE = `uniform vec4 spine; vec3 biege(vec3 p){ float k = clamp((p.y + 1.9) / 3.1, 0.0, 1.15), q = k * k, a = spine.z * q, c = cos(a), s = sin(a); p.xz = vec2(c * p.x + s * p.z, c * p.z - s * p.x); p.x += spine.x * q; p.z += spine.y * q; p.y += spine.w * k - dot(spine.xy, spine.xy) * 0.25 * q; return p; }\n`;
export const biegbar = (mat, spine) => { const m = mat.clone(); m.onBeforeCompile = s => { s.uniforms.spine = spine; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + BIEGE)
  .replace('#include <project_vertex>', 'vec4 mvPosition = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nmvPosition = instanceMatrix * mvPosition;\n#endif\nmvPosition.xyz = biege(mvPosition.xyz);\nmvPosition = modelViewMatrix * mvPosition;\ngl_Position = projectionMatrix * mvPosition;')
  .replace('#include <worldpos_vertex>', 'vec4 worldPosition = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nworldPosition = instanceMatrix * worldPosition;\n#endif\nworldPosition.xyz = biege(worldPosition.xyz);\nworldPosition = modelMatrix * worldPosition;'); }; return m; };

export const federform = (a, b) => formen(new THREE.SphereGeometry(1, a, b), v => { const k = v.y > 0 ? 1 - 0.45 * v.y : 1; v.x *= k; v.z *= k; });
export const feder = federform(6, 5);
export const lage = (ort, hoch, normal, gross) => { const q = new THREE.Vector3().crossVectors(hoch, normal).normalize(), h = new THREE.Vector3().crossVectors(normal, q).normalize(); return new THREE.Matrix4().makeBasis(q, h, normal.clone().normalize()).scale(V(...gross)).setPosition(ort); };
// Viele kleine Federn oder Haarbüschel in einem Netz. liste: [[Ort, hoch, Normale, Größe, Farbe, Drehung?]]
export function federn(liste, mat, form = feder) { const m = new THREE.InstancedMesh(form, mat, liste.length), c = new THREE.Color(); liste.forEach(([ort, hoch, normal, gross, farbe, roll = 0], i) => { m.setMatrixAt(i, lage(ort, hoch, normal, gross).multiply(new THREE.Matrix4().makeRotationZ(roll))); m.setColorAt(i, c.set(farbe)); }); m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; return m; }

// ---------- Arm mit Knochen, Hand mit drei Fingern und Daumen ----------
export const L1 = 0.84, L2 = 0.86, LL = L1 + L2; const FINGER = [[0.13, -0.2, 0], [0, -0.22, 0], [-0.13, -0.2, 0], [0.17, -0.02, 0.04]];
const A = V(0, 0, 0), B = V(0, 0, 0), C = V(0, 0, 0), D = V(0, 0, 0), E = V(0, 0, 0), H = V(0, 0, 0), M = new THREE.Matrix4();
export class Arm {
  // s: -1 links, 1 rechts. haut(nimm, gew, weich): legt Formen um die Knochen, Schulter bei 0, Handgelenk bei -LL. nimm(Form, Lage, Farbe oder Funktion der Stelle, Gewichte), gew(Länge): so folgt eine Stelle den Knochen
  // finger: { form, gross, daumen, farben, dazu(nimm, i, X, y, w, Gewicht) }
  constructor(s, eltern, { haut, finger, rau = 0.92 }) {
    this.s = s; this.tw = 0; const pos = [], nor = [], col = [], si = [], sw = [], idx = [], c = new THREE.Color(), v = V(0, 0, 0), u = V(0, 0, 0), nm = new THREE.Matrix3();
    const gew = y => { const e = weich(L1 - 0.3, L1 + 0.3, y), h = weich(LL - 0.24, LL + 0.04, y); return [0, 1 - e, 1, e * (1 - h), 2, e * h, 0, 0]; };
    const nimm = (geo, m, farbe, gewicht) => {
      const start = pos.length / 3, p = geo.attributes.position, n = geo.attributes.normal; nm.getNormalMatrix(m); if (typeof farbe !== 'function') c.set(farbe);
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); u.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); if (typeof farbe === 'function') c.set(farbe(v)); pos.push(v.x, v.y, v.z); nor.push(u.x, u.y, u.z); col.push(c.r, c.g, c.b); const w = gewicht(v); si.push(w[0], w[2], w[4], w[6]); sw.push(w[1], w[3], w[5], w[7]); }
      for (let i = 0; i < geo.index.count; i++) idx.push(start + geo.index.getX(i));
    };
    haut(nimm, gew);
    const knochen = [], inv = [], neu = (e, x, y, w) => { const b = new THREE.Bone(); b.position.set(x, y, w); e.add(b); knochen.push(b); return b; }, T = (x, y, w) => inv.push(new THREE.Matrix4().makeTranslation(x, y, w));
    this.ober = neu(eltern, 0, 0, 0); T(0, 0, 0); this.unter = neu(eltern, 0, -L1, 0); T(0, L1, 0); this.hand = neu(eltern, 0, -LL, 0); T(0, LL, 0); this.finger = [];
    FINGER.forEach(([x, y, w], i) => { const X = x * s, b = 3 + i * 2, a = neu(this.hand, X, y, w); T(-X, LL - y, -w); const e = neu(a, 0, -0.26, 0); T(-X, LL - y + 0.26, -w); this.finger.push([a, e]);
      const folgt = q => { const k = weich(0.12, 0.38, -LL + y - q.y); return [b, 1 - k, b + 1, k, 0, 0, 0, 0]; }; nimm(finger.form, lage(V(X, -LL + y - 0.24, w), V(0, 1, 0), V(0, 0, 1), i === 3 ? finger.daumen : finger.gross), finger.farben[i], folgt); finger.dazu?.(nimm, i, X, y, w, folgt); });
    const g = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['skinWeight', sw, 4]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setIndex(idx);
    const m = this.netz = new THREE.SkinnedMesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rau })); m.bind(new THREE.Skeleton(knochen, inv), new THREE.Matrix4()); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; eltern.add(m);
  }
  // Schulter, Handgelenk, Ellbogenrichtung, Fingerrichtung, Handfläche, Krümmung, Spreizung, Zeigefinger, Daumen hoch, Größe der Hand
  setze(sch, hand, pol, finger, flaeche, krumm, weit, zeig, hoch = 0, gross = 1) {
    this.hand.scale.setScalar(gross);
    const dir = A.copy(hand).sub(sch); let len = dir.length() || 1; dir.divideScalar(len); len = klemm(len, 0.35, LL - 0.03);
    const achse = B.crossVectors(dir, pol).normalize(), w = Math.acos(klemm((L1 * L1 + len * len - L2 * L2) / (2 * L1 * len), -1, 1)), oben = C.crossVectors(achse, dir).multiplyScalar(Math.sin(w)).addScaledVector(dir, Math.cos(w));
    this.ober.position.copy(sch); this.unter.position.copy(sch).addScaledVector(oben, L1); this.hand.position.copy(sch).addScaledVector(dir, len);
    const unten = D.copy(this.hand.position).sub(this.unter.position).normalize();
    // Hand
    const hy = E.copy(finger).normalize().negate(), hz = H.copy(flaeche).addScaledVector(hy, -flaeche.dot(hy)).normalize(), hx = new THREE.Vector3().crossVectors(hy, hz); this.hand.quaternion.setFromRotationMatrix(M.makeBasis(hx, hy, hz));
    // Unterarm dreht sich zur Hälfte mit der Hand mit
    const uy = unten.clone().negate(), px = hx.clone().addScaledVector(uy, -hx.dot(uy)); if (px.lengthSq() > 0.02) { px.normalize(); let d = Math.atan2(new THREE.Vector3().crossVectors(achse, px).dot(uy), achse.dot(px)) - this.tw; d -= PI * 2 * Math.round(d / (PI * 2)); this.tw += d; if (Math.abs(this.tw) > 5) this.tw -= Math.sign(this.tw) * PI * 2; }
    const stelle = (b, y, x) => b.quaternion.setFromRotationMatrix(M.makeBasis(x, y, new THREE.Vector3().crossVectors(x, y)));
    stelle(this.ober, oben.clone().negate(), achse.clone()); stelle(this.unter, uy, achse.clone().applyAxisAngle(uy, this.tw * 0.45));
    this.finger.forEach(([a, e], i) => { const daumen = i === 3, k = daumen ? (krumm * 0.6 + zeig * 0.4) * (1 - hoch) : klemm(krumm + (i ? zeig * 0.95 : 0), 0, 1.1); a.rotation.set(-k * 1.2, 0, this.s * (daumen ? misch(0.95 - krumm * 0.3 - zeig * 0.25, 1.35, hoch) : [1, 0, -1][i] * (0.08 + 0.34 * weit))); e.rotation.x = -k * 1.35 - 0.06; });
  }
}

// ---------- Sprache: aus Buchstaben werden Mundformen [offen, breit oder rund, Dauer] ----------
const LAUT = { a: [1, 0.15, 1.3], ä: [0.75, 0.55, 1.2], e: [0.5, 0.5, 1], i: [0.3, 0.85, 1], o: [0.7, -0.85, 1.25], ö: [0.5, -0.75, 1.15], u: [0.36, -1, 1.15], ü: [0.32, -0.95, 1.1], y: [0.3, -0.7, 1], m: [0, 0, 0.85], b: [0, 0, 0.6], p: [0, 0, 0.65], f: [0.1, 0.2, 0.8], v: [0.1, 0.2, 0.75], w: [0.12, 0.15, 0.75], l: [0.34, 0.2, 0.65], n: [0.2, 0.2, 0.65], d: [0.2, 0.2, 0.55], t: [0.18, 0.25, 0.55], s: [0.15, 0.5, 0.85], z: [0.15, 0.5, 0.8], ß: [0.15, 0.5, 0.85], r: [0.36, 0.1, 0.65], h: [0.45, 0.1, 0.5], g: [0.3, 0.2, 0.55], k: [0.32, 0.2, 0.55], c: [0.25, -0.3, 0.4], j: [0.25, 0.6, 0.65], q: [0.3, -0.3, 0.5], x: [0.2, 0.4, 0.75],
  sch: [0.28, -0.6, 1.2], ch: [0.28, 0.3, 0.95], ck: [0.3, 0.2, 0.6], ng: [0.25, 0.2, 0.8], pf: [0.05, 0.1, 0.9], ie: [0.32, 0.9, 1.4] };
export function lautfolge(text, tempo) {
  const folge = [], worte = []; let u = 0, wort = null, neu = true;
  for (const m of text.toLowerCase().matchAll(/sch|ch|ck|ng|pf|ie|(\p{L})\1?|[,.!?]|\s+/gu)) {
    const k = m[0]; if (/^\s/.test(k)) { if (wort) { wort.bis = u; wort = null; } neu = true; u += 0.028 / tempo; continue; }
    if (/^[,.!?]$/.test(k)) { if (wort) { wort.bis = u; wort = null; } const d = k === ',' ? 0.17 : 0.3; folge.push({ von: u, bis: u + d, offen: 0, breit: 0.1 }); u += d / tempo; continue; }
    if (!wort) { const e = text.slice(m.index).search(/[\s,.!?]/); wort = { von: u, bis: u, text: text.slice(m.index, e < 0 ? undefined : m.index + e), a: m.index }; worte.push(wort); }
    const l = LAUT[k] ?? LAUT[k[0]] ?? [0.2, 0, 0.6], vokal = /^[aeiouäöü]/.test(k), lang = text.slice(m.index).search(/[^a-zäöüß]/i), d = l[2] * 0.074 * (k.length > 1 && vokal ? 1.2 : 1) / tempo;
    folge.push({ von: u, bis: u + d, offen: l[0] * (vokal && neu ? 1.12 : 1), breit: l[1], schlag: vokal && neu && (lang > 2 || lang < 0) }); if (vokal) neu = false; u += d;
  }
  if (!folge.length) { u = Math.max(u, 0.4); folge.push({ von: 0, bis: u, offen: 0.35, breit: 0.1 }); }      // nur Zahlen oder Zeichen: Der Schnabel geht trotzdem auf
  if (wort) wort.bis = u; return { folge, worte, ende: u + 0.12 };
}
// Mit echter Aufnahme rücken die Wörter dorthin, wo sie wirklich gesprochen werden. worte: [[von, bis]] je Wort in Sekunden, fehlt die Liste, wird gleichmäßig gestreckt
export function strecke(q, worte, lang) {
  const anker = [[0, 0]], dazu = (u, t) => { const [a, b] = anker.at(-1); if (u > a + 1e-4) anker.push([u, Math.max(b, t)]); }; if (worte?.length === q.worte.length) q.worte.forEach((w, i) => { dazu(w.von, worte[i][0]); dazu(w.bis, Math.max(worte[i][1], worte[i][0] + 0.03)); }); dazu(q.ende, lang);
  let i = 0; const um = u => { while (i && anker[i][0] > u) i--; while (i < anker.length - 2 && anker[i + 1][0] < u) i++; const [a, b] = anker[i], [c, d] = anker[i + 1] ?? [a + 1, b + 1]; return b + (d - b) * klemm((u - a) / (c - a)); };
  return { folge: q.folge.map(l => ({ ...l, von: um(l.von), bis: um(l.bis) })), worte: q.worte.map(w => ({ ...w, von: um(w.von), bis: um(w.bis) })), ende: lang };
}

// Grundhaltung je Stimmung: Kopf nicken/kippen/drehen, Körper vor/seitlich/hoch, Lider, Brauen, wie weit der Schnabel aufgeht, Tempo
export const STIMMUNGEN = {
  ruhig:     { nick: 0.02, kipp: 0.04, dreh: 0, vor: 0.03, seite: 0, hoch: 0, lid: 0.1, lidU: 0.12, braue: 0.05, winkel: -0.06, laut: 0.8, tempo: 1, kamm: 0, schulter: 0 },
  schreit:   { nick: -0.2, kipp: 0, dreh: 0, vor: 0.16, seite: 0, hoch: 0.13, lid: -0.1, lidU: 0, braue: 0.07, winkel: 0.2, laut: 1.45, tempo: 0.95, kamm: -0.15, schulter: 0.1 },
  flüstert:  { nick: -0.04, kipp: -0.16, dreh: 0.1, vor: 0.5, seite: -0.12, hoch: -0.08, lid: 0.2, lidU: 0.26, braue: 0.05, winkel: 0.05, laut: 0.42, tempo: 0.86, kamm: 0.1, schulter: 0.12 },
  lacht:     { nick: -0.2, kipp: 0.07, dreh: 0, vor: -0.05, seite: 0.05, hoch: 0.04, lid: 0.3, lidU: 0.96, braue: 0.1, winkel: -0.1, laut: 1.15, tempo: 1, kamm: 0, schulter: 0.05 },
  traurig:   { nick: 0.12, kipp: 0.17, dreh: 0.05, vor: 0.16, seite: 0.14, hoch: -0.13, lid: 0.34, lidU: 0.1, braue: 0.05, winkel: -0.5, laut: 0.6, tempo: 0.74, kamm: 0.95, schulter: -0.1 },
  neidisch:  { nick: 0.02, kipp: -0.12, dreh: -0.26, vor: -0.08, seite: 0.08, hoch: 0.03, lid: 0.42, lidU: 0.44, braue: -0.05, winkel: 0.34, laut: 0.75, tempo: 0.9, kamm: 0, schulter: 0 },
  'freut sich': { nick: -0.08, kipp: 0.08, dreh: 0, vor: 0.05, seite: 0, hoch: 0.09, lid: 0.05, lidU: 0.36, braue: 0.09, winkel: -0.12, laut: 1.15, tempo: 1.08, kamm: -0.1, schulter: 0.06 },
  'flippt aus': { nick: -0.12, kipp: 0, dreh: 0, vor: 0.08, seite: 0, hoch: 0.17, lid: -0.12, lidU: 0, braue: 0.13, winkel: -0.04, laut: 1.55, tempo: 1.08, kamm: -0.3, schulter: 0.16, wild: 1 },
  staunt:    { nick: -0.06, kipp: 0.05, dreh: 0, vor: 0.1, seite: 0, hoch: 0.1, lid: -0.14, lidU: 0, braue: 0.12, winkel: -0.12, laut: 1, tempo: 0.95, kamm: -0.2, schulter: 0.05 },
};
// Haltungen der Arme, geschrieben für die rechte Seite: Handgelenk, Ellbogen, Finger, Handfläche, krumm, weit, zeigen, Daumen hoch, wie groß die Hand ist. Gibt eine Haltung null zurück, bleibt der Arm liegen
const P = (h, p, f, n, k = 0.12, w = 0.5, z = 0, d = 0, g = 1) => ({ h, p, f, n, k, w, z, d, g }), si = (T, hz, ph = 0) => Math.sin(PI * 2 * hz * T + ph);
export const POSEN = {
  tisch: (s, u, T) => P([0.98 + 0.02 * si(T, 0.21, s), -0.37, 1.34], [1, -0.55, -0.35], [-0.6, -0.14, 0.8], [0, -1, 0.05], 0.14 + 0.05 * si(T, 0.33, s * 2), 0.45),
  haengen: (s, u, T, h) => P([1.4, -0.72, 0.16 + 0.3 * Math.sin(h.takt + (s > 0 ? PI : 0)) * h.gehend], [0.7, 0.1, -1], [0.12, -1, 0.22], [-1, 0, 0.1], 0.25, 0.3),
  winken: (s, u, T) => s > 0 ? P([1.44 + 0.13 * si(T, 1.7), 0.9, 0.98], [1, -0.9, -0.1], [0.05 + 0.45 * si(T, 1.7, 0.5), 1, 0.14], [0, 0.05, 1], 0.03, 0.9) : null,
  rufen: () => P([0.9, 1.0, 1.22], [1, -0.6, -0.1], [-0.2, 0.72, 0.6], [-1, 0, 0.12], 0.16, 0.2),
  flüstern: s => s > 0 ? P([0.74, 1.14, 1.24], [1, -0.7, 0], [-0.24, 1, 0.24], [-0.9, 0, -0.3], 0.1, 0.12) : null,
  bauch: (s, u, T) => P([0.66, -0.34 + 0.05 * si(T, 4.6), 1.3], [1, -0.2, -0.3], [-1, -0.08, 0.2], [0, 0, -1], 0.2, 0.3),
  klopfen: (s, u, T) => s < 0 ? P([1.05, -0.33 + 0.42 * Math.max(0, si(T, 2.3)), 1.35], [1, -0.3, -0.3], [-0.25, -0.1 + 0.3 * Math.max(0, si(T, 2.3)), 1], [0, -1, 0.1], 0.1, 0.4) : P([0.66, -0.34 + 0.05 * si(T, 4.6), 1.3], [1, -0.2, -0.3], [-1, -0.08, 0.2], [0, 0, -1], 0.2, 0.3),
  stütze: s => s > 0 ? P([0.86, 0.72, 1.02], [0.7, -1, 0.6], [-0.2, 1, 0.12], [-0.75, 0.1, -0.35], 0.32, 0.2) : null,
  hüfte: () => P([1.36, -0.62, 0.5], [1, 0.3, -0.45], [-0.7, -0.45, 0.5], [-0.6, 0, -0.7], 0.3, 0.3),
  zeigen: (s, u, T) => s > 0 ? P([1.2, -0.02 + 0.05 * si(T, 1.8), 1.5], [1, -0.1, -0.5], [0.05, -0.9, 0.5], [-0.35, -0.5, -0.8], 0.12, 0.2, 1) : null,
  jubeln: (s, u, T) => P([1.5, 0.95 + 0.12 * si(T, 2.6, s), 0.86], [1, -1, 0], [0.12 + 0.2 * si(T, 2.6, 1 + s), 1, 0.12], [0, 0, 1], 0.1, 0.85),
  erklären: (s, u, T) => s > 0 ? P([1.12 + 0.08 * si(T, 0.6), 0.14 + 0.12 * si(T, 0.9, 1), 1.36], [1, -0.7, -0.3], [0.12, 0.35, 0.85], [-0.15, 1, 0.2], 0.18, 0.5) : null,
  knopf: (s, u) => s > 0 ? (u < 0.42 ? P([1.2, 0.4, 1.3], [1, 0.1, -0.5], [0, -0.7, 0.7], [0, -0.7, -0.7], 0.1, 0.3) : u < 0.72 ? P([1.18, 0.0, 1.62], [1, 0.3, -0.5], [0, -1, 0.3], [0, -0.3, -1], 0.05, 0.3) : P([1.2, 0.3, 1.3], [1, 0, -0.5], [0, -0.6, 0.8], [0, -0.8, -0.6], 0.15, 0.3)) : null,
  // Hand geben: Die offene Hand streckt sich dem Zuschauer entgegen und schüttelt. Weiter vor reicht der Arm nicht, darum wird die Hand größer, als käme sie näher. Flach nach vorn sah es aus wie Daumen hoch
  einschlagen: (s, u) => s > 0 ? P([0.66, -0.02 + 0.32 * si(u, 2.1), 2.4], [1, -0.4, -0.3], [-0.75, 0.05, 0.6], [-0.6, 0, -0.75], 0.05, 0.1, 0, 0, 1.4) : null,
  flattern: (s, u, T) => { const a = si(T, 3.3), b = si(T, 3.3, -0.9); return P([1.7 - 0.12 * a, 0.18 + 0.78 * a, 0.62], [1, -0.7, -0.35], [1, 0.1 + 0.95 * b, 0.12], [0, -1, 0.4], 0.04, 0.95); },
  kante: s => P([0.98, 1.24, 1.16], [1, -0.6, -0.2], [-0.05, -0.12, 1], [0, -1, 0], 0.22, 0.4),
  tafel: (s, u, T) => s > 0 ? P([1.74, 0.62 + 0.05 * si(T, 1.6), 0.8], [0.7, -1, 0], [0.95, 0.28, 0.08], [0, -0.3, 0.95], 0.08, 0.3) : null,
  daumen: (s, u, T) => s > 0 ? P([0.98, 0.3 + 0.07 * si(T, 1.5), 1.52], [1, -0.7, -0.3], [-0.12, 0.14, 1], [-1, 0, 0.05], 0.95, 0.05, 0, 1) : null,
  kopf: (s, u, T) => P([1.0, 1.52 + 0.05 * si(T, 2.4, s), 0.58], [1, -0.35, -0.2], [-0.3, 1, -0.05], [-1, 0, -0.1], 0.16, 0.55),
  // Greift in den Helm mit den Keksen und isst einen. Dabei lehnt er sich hinüber, siehe LEHNT
  keks: (s, u, T) => s > 0 ? u < 0.95 ? P([2.05, 0.56 - 0.1 * Math.sin(klemm((u - 0.45) / 0.5) * PI), 1.6], [1, 0.2, -0.6], [0.12, -1, 0.12], [-0.5, -0.1, -0.8], 0.4, 0.15) : u < 3.4 ? P([0.52, 0.98 + 0.03 * si(T, 2.2), 1.56], [1, -0.8, 0], [-0.75, 0.55, 0.05], [0, 0.1, -1], 0.75, 0.1) : null : null,
  // ---------- Reden mit Händen und Füßen: Diese Haltungen wechseln beim Sprechen alle ein, zwei Sekunden ----------
  offen: (s, u, T) => P([1.3 + 0.1 * si(T, 0.8, s), 0.12 + 0.13 * si(T, 1.1, s * 0.6), 1.24], [1, -0.7, -0.3], [0.38, 0.28, 0.85], [-0.15, 1, 0.2], 0.12, 0.65),
  groß: (s, u, T) => { const k = weich(0.05, 0.5, u); return P([0.42 + 0.98 * k, 0.34 + 0.06 * si(T, 1.4), 1.34 - 0.2 * k], [1, -0.7, -0.2], [0.05, 0.35, 0.95], [-1, 0, 0.15], 0.08, 0.5); },
  abwägen: (s, u, T) => P([1.16, 0.08 + 0.3 * si(T, 0.85, s > 0 ? 0 : PI), 1.3], [1, -0.7, -0.3], [0.1, 0.15, 0.95], [-0.1, 1, 0.1], 0.2, 0.5),
  wegwisch: (s, u) => { if (s < 0) return null; const k = (1 - Math.cos(PI * 2 * u / 0.9)) / 2; return P([0.62 + 0.86 * k, 0.22 + 0.16 * Math.sin(k * PI), 1.42 - 0.22 * k], [1, -0.5, -0.3], [-0.15 + 0.7 * k, 0.1, 0.85], [0.3, -0.6, -0.75], 0.08, 0.4); },
  faust: (s, u, T) => { const k = Math.max(0, si(T, 1.5)); return s > 0 ? P([0.92, -0.3 + 0.5 * k, 1.36], [1, -0.3, -0.3], [-0.2, 0.05 + 0.4 * k, 0.95], [-0.5, -0.8, 0], 0.95, 0.1) : null; },
  mahnen: (s, u, T) => s > 0 ? P([1.08 + 0.05 * si(T, 1.9), 0.58 + 0.07 * si(T, 1.9, 1), 1.24], [1, -0.9, 0], [0.3 * si(T, 1.9), 1, 0.2], [-0.2, 0, 1], 0.1, 0.1, 1) : null,
  herz: (s, u, T) => P([0.4, 0.06 + (s > 0 ? 0.14 : 0) + 0.02 * si(T, 1.3), 1.36], [1, -0.5, -0.2], [-0.95, 0.3, 0.1], [0, 0, -1], 0.12, 0.3),
  schultern: (s, u) => { const k = weich(0, 0.25, u); return P([1.14 + 0.18 * k, -0.1 + 0.3 * k, 1.16], [0.6, -1, 0], [0.75, 0.2, 0.6], [-0.1, 1, 0.25], 0.1, 0.7); },
  verschränkt: (s, u, T) => P([0.22, -0.16 + (s > 0 ? 0.17 : 0), 1.4 + (s > 0 ? 0.08 : 0)], [1, -0.35, 0.1], [-1, 0.12, -0.1], [0, 0, -1], 0.25, 0.15),
  klatschen: (s, u, T) => P([0.1 + 0.34 * Math.abs(si(T, 1.5)), 0.3, 1.52], [1, -0.7, -0.1], [-0.12, 0.7, 0.6], [-1, 0, 0.1], 0.06, 0.3),
  lauschen: s => s > 0 ? P([1.06, 1.28, 0.62], [1, -0.5, -0.2], [-0.16, 1, 0.16], [-0.3, 0, 1], 0.22, 0.12) : null,
  tippen: (s, u, T) => P([0.66 + 0.14 * si(T, 0.7, s), -0.33 + 0.1 * Math.max(0, si(T, 3.6, s * 1.4)), 1.42], [1, -0.4, -0.3], [-0.2, -0.28, 0.95], [0, -1, 0.1], 0.3, 0.4),
  zurücklehnen: (s, u, T) => P([0.66, 1.4, -0.3], [1, 0.05, 0.25], [-0.85, 0.35, -0.1], [0, 0, 1], 0.2, 0.3),
  tanzen: (s, u, T) => P([1.06, 0.3 + 0.24 * si(T, 1.25, s > 0 ? 0 : PI), 1.2], [1, -0.8, 0], [-0.15, 0.85, 0.5], [-0.85, 0, 0.4], 0.85, 0.1),
  abklatschen: (s, u) => s > 0 ? P([1.15 + 0.6 * weich(0.9, 1.15, u) - 0.5 * weich(1.4, 1.8, u), 0.78, 1.0], [0.6, -1, 0.1], [0.2, 1, 0.1], [0.95, 0, 0.3], 0.03, 0.5) : null,
  rakete: (s, u, T) => s > 0 ? P([1.72, 0.5 + 0.04 * si(T, 1.2), 0.7], [0.6, -1, 0.2], [0.85, 0.55, 0.05], [0, -0.4, 0.9], 0.1, 0.15, 1) : null,
};
// So weit lehnt sich der Körper bei einer Geste mit: [bis zu dieser Sekunde, zur Seite, nach vorn]
const LEHNT = { keks: [1.0, 0.5, 0.42], einschlagen: [1.8, 0, 0.3], lauschen: [9, 0.3, 0.16], zurücklehnen: [9, 0, -0.34], stütze: [9, 0.16, 0.14], tippen: [9, 0, 0.16], schultern: [0.9, 0, -0.06], faust: [9, 0, 0.16], groß: [9, 0, -0.08], verschränkt: [9, 0, -0.16], abklatschen: [1.4, 0.16, 0.05] };
// Womit sie beim Reden nachhelfen, je nach Stimmung. Nie zweimal hintereinander dasselbe
const REDET = {
  ruhig: ['erklären', 'offen', 'abwägen', 'mahnen', 'herz', 'schultern', 'zeigen', 'groß'], schreit: ['rufen', 'faust', 'groß', 'offen', 'mahnen'], flüstert: ['flüstern', 'herz', 'mahnen'], lacht: ['bauch', 'klatschen', 'klopfen', 'offen'], traurig: ['herz', 'schultern', 'stütze', 'offen'],
  neidisch: ['verschränkt', 'wegwisch', 'mahnen', 'schultern', 'hüfte'], 'freut sich': ['offen', 'groß', 'klatschen', 'tanzen', 'daumen', 'abwägen'], 'flippt aus': ['jubeln', 'flattern', 'kopf', 'groß', 'klatschen'], staunt: ['groß', 'kopf', 'offen', 'schultern', 'zeigen'],
};
// Wie viel Schwung im ganzen Körper steckt, und wie lange eine Geste zum Satz höchstens dauert. Danach geht es mit den Händen weiter, sonst friert der Arm bis zum Satzende ein
const WUCHT = { ruhig: 0.85, schreit: 1.25, flüstert: 0.5, lacht: 1.05, traurig: 0.45, neidisch: 0.8, 'freut sich': 1.15, 'flippt aus': 1.3, staunt: 1 }, HOECHSTENS = { flüstern: 2.6, bauch: 2.2, stütze: 2, hüfte: 1.5, rufen: 1.6, jubeln: 2, keks: 9, rakete: 3 };
// Stehen die Hände auf dem Tisch, bleiben sie dort, auch wenn er sich halb aufrichtet
const AMTISCH = new Set(['tisch', 'klopfen', 'tippen', 'faust']);
export const PUPILLE = { schreit: 0.72, 'flippt aus': 0.55, 'freut sich': 1.2, staunt: 1.24, flüstert: 1.1, traurig: 1.18, neidisch: 0.82 };
// Diese Gesten macht der äußere Arm. Zur Mitte hin hängt meistens die Tafel, dahinter wäre von der Hand nichts zu sehen
const AUSSEN = new Set(['winken', 'erklären', 'zeigen', 'wegwisch', 'mahnen', 'faust', 'lauschen', 'daumen']);
const TEMPO = { nick: [2.6, 0.55, 0.2], dreh: [2.3, 0.62, 0.2], kipp: [2, 0.5], vor: [1.7, 0.62], seite: [1.5, 0.6], twist: [1.6, 0.7], hoch: [2.4, 0.42], schulter: [2.4, 0.65], lidL: [9, 1], lidR: [9, 1], lidU: [6, 0.9], braueL: [5, 0.6], braueR: [4.6, 0.6], winkel: [4, 0.8], blickX: [8.5, 0.95], blickY: [8.5, 0.95], offen: [10.5, 0.85], breit: [8, 0.95], kammX: [2.3, 0.2], kammZ: [2.1, 0.2], lappenX: [2.5, 0.2], lappenZ: [2.4, 0.2], schalX: [1.4, 0.25], schalZ: [1.5, 0.25], kammHaengt: [1.3, 0.8], gier: [1.15, 0.8], hebt: [1.1, 0.75], pup: [2.4, 0.8], schwanz: [2, 0.3], hin: [1.5, 0.85], rx: [0.85, 0.8], rz: [1, 0.8], auf: [1.5, 0.6] };

// Bewegung, Stimmung, Sprache. Wie die Figur aussieht, bauen Huhn und Wolf selbst und übertragen die Werte in stelle()
export class Figur {
  // seite: 1 sitzt links und zeigt mit dem rechten Arm zur Mitte, -1 sitzt rechts, alles gespiegelt. eigen: Zuschläge zu jeder Stimmung, das ist der Charakter
  constructor({ seite = 1, eigen = {} } = {}) {
    this.los = seite > 0 ? 71 : 4099; this.haltung = { seite: 0, vor: 0, twist: 0, kipp: 0, dreh: 0, rx: 0, rz: 0, auf: 0, bis: 0 }; this.gestik = null; this.pauseBis = 0; this.eng = false; this.rolle = null;
    this.g = new THREE.Group(); this.seite = seite; this.eigen = eigen; this.zeit = 0; this.stimmung = 'ruhig'; this.spine = { value: new THREE.Vector4() }; this.takt = 0; this.gehend = 0; this.steht = false; this.schlag = 0; this.lachBis = -1; this.geste = null; this.rede = null; this.gang = null; this.hops = null; this.fall = -1; this.kaut = -1;
    this.f = Object.fromEntries(Object.entries(TEMPO).map(([k, w]) => [k, new Folger(0, ...w)]));
    this.hand = [-1, 1].map(() => ({ h: [0.98, -0.37, 1.34], p: [1, -0.55, -0.35], f: [-0.6, -0.14, 0.8], n: [0, -1, 0.05] })).map(o => Object.fromEntries(Object.entries(o).map(([k, w]) => [k, w.map(x => new Folger(x, ...(k === 'h' ? [2.5, 0.72, 0.1] : [2.8, 0.85])))]))); this.hand.forEach(o => { o.k = new Folger(0.14, 4, 0.8); o.w = new Folger(0.45, 4, 0.8); o.z = new Folger(0, 4, 0.8); o.d = new Folger(0, 4, 0.8); o.g = new Folger(1, 3, 0.85); });
    this.ort = V(0, 0, 0); this.gierZiel = 0; this.blick = { x: 0, y: 0, bis: 0 }; this.blickFest = null; this.lid = -1; this.naechstesLid = 1.4; this.hin = null; this.nickt = null; this.nein = null;
  }
  // ---------- Befehle an die Figur ----------
  // ton: laufende Aufnahme aus ton.js, dann folgen Mund und Untertitel dem, was man hört
  sprich(text, stimmung = 'ruhig', geste, verzug = 0, ton = null) { if (!STIMMUNGEN[stimmung]) stimmung = 'ruhig'; let q = lautfolge(text, STIMMUNGEN[stimmung].tempo); if (ton) q = strecke(q, ton.worte, ton.lang); this.stimmung = stimmung; this.rede = { ...q, text, start: this.zeit + verzug, i: 0, ton }; this.haltung.bis = Math.min(this.haltung.bis, this.zeit + verzug + 0.1); this.gestik = null; if (geste) this.mache(geste, Math.min(q.ende + verzug, HOECHSTENS[geste] ?? 1.7)); return q.ende + verzug; }
  mache(geste, dauer = 2.2) { this.geste = { name: geste, start: this.zeit, bis: this.zeit + dauer }; }
  // Eigener Zufall, damit die Kamera und die Effekte davon nichts merken
  zufall(a = 0, b = 1) { this.los = (this.los * 1664525 + 1013904223) >>> 0; return a + (b - a) * this.los / 4294967296; }
  // Rollt auf seinem Stuhl ein Stück zur Mitte (weit über 0) oder nach außen
  rollt(weit, dauer) { this.rolle = { weit, bis: this.zeit + dauer }; }
  // Wie er gerade sitzt: Gewicht links oder rechts, vorgebeugt, zurückgelehnt, halb aufgestanden. Beim Reden wechselt das alle ein, zwei Sekunden, sonst etwas ruhiger
  setztUm(redet) {
    const T = this.zeit, z = (a, b) => this.zufall(a, b), k = WUCHT[this.stimmung] ?? 1, alt = this.haltung, links = alt.seite > 0 ? -1 : 1, sp = this.seite, auf = redet && z() < 0.3 * k ? z(0.14, 0.3) : 0, rein = sp * (this.eng ? z(-0.1, 0.08) : z(-0.12, redet ? 0.55 : 0.4));
    this.haltung = { seite: links * z(0.1, 0.27) * k, vor: (redet ? z(-0.12, 0.34) : z(-0.16, 0.22)) * k, twist: z(-0.2, 0.2) * k, kipp: -links * z(0.02, 0.13) * k, dreh: z(-0.13, 0.13) * k, rx: rein, rz: z(-0.2, 0.16), auf, bis: T + (redet ? z(0.8, 1.9) : z(1.3, 2.9)) };
  }
  // Nächste Geste beim Reden. Ab und zu liegen die Hände kurz auf dem Tisch
  gestikuliert() {
    const T = this.zeit; if (this.gestik && T > this.gestik.bis) { if (this.zufall() < 0.25) this.pauseBis = T + this.zufall(0.2, 0.5); this.zuletzt = this.gestik.name; this.gestik = null; }
    if (this.gestik || this.geste || T < this.pauseBis) return; const l = REDET[this.stimmung].filter(n => n !== this.zuletzt); this.gestik = { name: l[Math.floor(this.zufall(0, l.length))], start: T, bis: T + this.zufall(0.9, 1.7) };
  }
  huepfe(dauer, hoehe = 0.5, hz = 1.7) { this.hops = { start: this.zeit, bis: this.zeit + dauer, hoehe, hz }; }
  // Sekunden seit Beginn des Satzes. Die Uhr des Tons gilt, solange sie zur Bildzeit passt
  redezeit(q = this.rede) { const u = this.zeit - q.start; return q.ton ? klemm(q.ton.uhr(), u - 0.6, u + 0.6) : u; }
  falle() { this.fall = this.zeit; this.hops = null; this.rede = null; this.mache('flattern', 0.7); }
  lache(dauer) { this.lachBis = this.zeit + dauer; }
  // Dreht sich zum anderen hin (richtung -1 nach links, 1 nach rechts), der Kopf bleibt so weit vorn, dass man das Gesicht sieht
  wende(richtung, dauer, stark = 1) { this.hin = { r: richtung * stark, bis: this.zeit + dauer }; }
  nicke(mal = 1) { this.nickt = { ab: this.zeit, bis: this.zeit + mal * 0.42 }; }
  schuettle() { this.nein = { ab: this.zeit, bis: this.zeit + 0.95 }; }
  schau(x, y, dauer = 1.5) { this.blickFest = { x, y, bis: this.zeit + dauer }; }
  gehe(punkte, dauer, gierEnde = 0) { this.gang = { kurve: new THREE.CatmullRomCurve3(punkte.map(p => V(...p)), false, 'centripetal'), start: this.zeit, dauer, gierEnde, alt: 0 }; this.gang.lang = this.gang.kurve.getLength(); }
  biege(x, y, w, aus) { const s = this.spine.value, k = klemm((y + 1.9) / 3.1, 0, 1.15), q = k * k, a = s.z * q; return aus.set(Math.cos(a) * x + Math.sin(a) * w + s.x * q, y + s.w * k - (s.x * s.x + s.y * s.y) * 0.25 * q, Math.cos(a) * w - Math.sin(a) * x + s.y * q); }
  neige(y, o, teilw = 1) { const s = this.spine.value, k = klemm((y + 1.9) / 3.1, 0, 1.15); o.rotation.set(Math.atan(s.y * 2 * k / 3.1) * teilw, s.z * k * k, -Math.atan(s.x * 2 * k / 3.1) * teilw); }

  schritt(dt) {
    const T = this.zeit += dt, S0 = STIMMUNGEN[this.stimmung], E = this.eigen, sp = this.seite, S = { ...S0, dreh: S0.dreh * sp, kipp: S0.kipp * sp, seite: S0.seite * sp, lid: S0.lid + (E.lid ?? 0), braue: S0.braue + (E.braue ?? 0) }, f = this.f, r = (s, a = 1) => (Math.sin(T * 0.71 * a + s) + 0.6 * Math.sin(T * 1.37 * a + s * 2.3) + 0.4 * Math.sin(T * 2.21 * a + s * 4.1)) / 2;
    // Sprechen
    let offen = 0, breit = 0, redet = false; const q = this.rede;
    if (q) { const u = this.redezeit(q) + 0.045; if (u > q.ende) { this.rede = null; } else if (u > 0) { redet = true; while (q.i < q.folge.length - 1 && u > q.folge[q.i].bis) { q.i++; if (q.folge[q.i].schlag) { this.schlag = 1; this.seiteTakt = -(this.seiteTakt ?? 1); } } const l = q.folge[q.i], la = q.ton ? q.ton.laut(u) : 1; offen = l.offen * S.laut * (q.ton ? la < 0.07 ? 0 : 0.3 + 0.85 * la : 1); breit = l.breit; } }
    this.schlag = Math.max(0, this.schlag - dt * 4.2); const sch = this.schlag * this.schlag * S.laut, lacht = T < this.lachBis, lw = Math.sin(PI * 2 * 4.6 * T);
    if (lacht && !redet) { offen = 0.62 + 0.42 * lw; breit = 0.5; }
    if (this.kaut > T && !redet) { offen = 0.16 + 0.16 * Math.sin(PI * 2 * 2.3 * T); breit = 0.3 * Math.sin(PI * 2 * 1.15 * T); }
    // Gehen
    let tempo = 0; const w = this.gang;
    if (w) { const p = klemm((T - w.start) / w.dauer), e = p * p * (3 - 2 * p), lang = e * w.lang; tempo = (lang - w.alt) / dt; w.alt = lang; w.kurve.getPointAt(e, this.ort); const t = w.kurve.getTangentAt(klemm(e + 0.02, 0, 1)); this.gierZiel = p < 0.86 ? Math.atan2(t.x, t.z) : w.gierEnde; this.takt += dt * tempo * 5.4; if (p >= 1) this.gang = null; }
    this.gehend += (klemm(tempo / 0.9) - this.gehend) * Math.min(1, dt * 7); const ge = this.gehend;
    // Blick: mal in die Kamera, mal hinunter zum Spiel, dazwischen kleine Sprünge
    if (this.blickFest && T > this.blickFest.bis) this.blickFest = null;
    if (T > this.blick.bis) { const a = wuerfel(), alt = this.blick; this.blick = a < 0.62 ? { x: wuerfel(-0.1, 0.1), y: wuerfel(-0.05, 0.1), bis: T + wuerfel(0.9, 2.4) } : a < 0.88 ? { x: wuerfel(-0.25, 0.35) * sp, y: wuerfel(-0.85, -0.6), bis: T + wuerfel(0.6, 1.5) } : { x: wuerfel(-0.8, 0.8), y: wuerfel(-0.1, 0.35), bis: T + wuerfel(0.35, 0.8) }; if (Math.hypot(alt.x - this.blick.x, alt.y - this.blick.y) > 0.6 && wuerfel() < 0.6) this.lid = Math.max(this.lid, 0); }
    if (this.hin && T > this.hin.bis) this.hin = null; if (this.nickt && T > this.nickt.bis) this.nickt = null; if (this.nein && T > this.nein.bis) this.nein = null; const hin = this.hin?.r ?? 0; f.hin.ziel = hin;
    const bl = this.blickFest ?? (hin ? { x: hin * 0.85, y: this.blick.y * 0.3 + 0.03 } : this.blick), mini = 0.03 * Math.sign(Math.sin(T * 2.9) + Math.sin(T * 4.7)); f.blickX.ziel = klemm(bl.x + mini, -1, 1); f.blickY.ziel = klemm(bl.y + mini * 0.6, -1, 1);
    // Lidschlag
    if (T > this.naechstesLid) { this.lid = 0; this.naechstesLid = T + (wuerfel() < 0.18 ? 0.3 : wuerfel(1.9, 4.8)); }
    let zu = 0; if (this.lid >= 0) { this.lid += dt; zu = this.lid < 0.06 ? this.lid / 0.06 : this.lid < 0.09 ? 1 : 1 - (this.lid - 0.09) / 0.12; if (zu <= 0) { zu = 0; this.lid = -1; } }
    // Haltung und Hände. Wer steht, geht oder gerade vom Stuhl fällt, lässt das
    const frei = !this.steht && !this.gang && this.fall < 0, H = this.haltung; if (T > H.bis) this.setztUm(redet && !q.neben); if (redet && !q.neben && frei) this.gestikuliert(); else if (this.gestik) { this.zuletzt = this.gestik.name; this.gestik = null; } if (this.rolle && T > this.rolle.bis) this.rolle = null;
    const wucht = WUCHT[this.stimmung] ?? 1, schwung = Math.sin(T * PI * 2 * 0.46 + sp), wippt = Math.sin(T * PI * 2 * 0.92 + sp * 0.7), sitzt = frei ? 1 : 0.25, tanzt = (this.geste?.name ?? this.gestik?.name) === 'tanzen' ? 1 : 0;
    f.rx.ziel = frei ? this.rolle ? this.rolle.weit * sp : H.rx : 0; f.rz.ziel = frei ? H.rz : 0; f.auf.ziel = frei ? H.auf + tanzt * 0.1 : 0;
    // Ziele für Kopf, Körper, Gesicht
    const la = lacht ? 1 : 0;
    f.nick.ziel = S.nick + sch * 0.2 - H.vor * 0.25 * sitzt + wippt * 0.025 * wucht - bl.y * 0.16 + r(1) * 0.03 + la * lw * 0.05 + (this.nickt ? 0.26 * Math.sin(PI * (T - this.nickt.ab) / 0.42) ** 2 : 0); f.dreh.ziel = S.dreh + H.dreh * sitzt + bl.x * 0.3 + f.hin.y * 0.36 + (this.nein ? 0.3 * Math.sin(PI * 2 * 2.6 * (T - this.nein.ab)) * klemm((this.nein.bis - T) * 4) : 0) + r(2) * 0.05 + sch * 0.09 * (this.seiteTakt ?? 1) - ge * klemm(this.gierZiel, -1.2, 1.2) * 0.45; f.kipp.ziel = S.kipp + H.kipp * sitzt + tanzt * 0.13 * Math.sin(T * PI * 2 * 0.62) + r(3) * 0.04 + sch * 0.07 * (this.seiteTakt ?? 1);
    f.vor.ziel = S.vor + H.vor * sitzt + sch * 0.09 + r(4) * 0.03 + ge * 0.18; f.seite.ziel = S.seite + H.seite * sitzt + schwung * 0.05 * wucht * sitzt + tanzt * 0.26 * Math.sin(T * PI * 2 * 0.62) + r(5) * 0.05 + ge * Math.sin(this.takt) * 0.09; f.twist.ziel = H.twist * sitzt + bl.x * 0.1 + f.hin.y * 0.24 + r(6) * 0.04 + ge * Math.sin(this.takt) * 0.1; f.hoch.ziel = S.hoch + sch * 0.07 + wippt * 0.02 * wucht + tanzt * 0.07 * Math.sin(T * PI * 2 * 1.25) + la * lw * 0.07 + Math.sin(T * PI * 2 * 0.27) * 0.022; f.schulter.ziel = S.schulter + ((this.geste?.name ?? this.gestik?.name) === 'schultern' ? 0.2 : 0) + Math.sin(T * PI * 2 * 0.27 - 0.5) * 0.02 + la * lw * 0.05;
    const lid = S.lid + r(7) * 0.03 - bl.y * 0.07; f.lidL.ziel = lid; f.lidR.ziel = lid + (this.stimmung === 'neidisch' ? 0.1 : 0); f.lidU.ziel = S.lidU + la * 0.1; f.braueL.ziel = S.braue + sch * 0.035 + r(8) * 0.01; f.braueR.ziel = S.braue + sch * 0.05 + r(9) * 0.012 + (this.stimmung === 'neidisch' ? 0.09 : 0); f.winkel.ziel = S.winkel; f.pup.ziel = PUPILLE[this.stimmung] ?? 1; f.offen.ziel = klemm(offen, 0, 1.5); f.breit.ziel = breit;
    f.kammHaengt.ziel = S.kamm; f.kammX.ziel = -f.nick.v * 0.11 - f.hoch.v * 0.25; f.kammZ.ziel = -f.kipp.v * 0.12 - f.dreh.v * 0.08; f.lappenX.ziel = -f.nick.v * 0.12 + f.offen.v * 0.012; f.lappenZ.ziel = -f.kipp.v * 0.1 - f.dreh.v * 0.12; f.schalX.ziel = -f.seite.v * 0.3 - f.dreh.v * 0.05 - ge * 0.05; f.schalZ.ziel = f.hoch.v * 0.2 + ge * Math.sin(this.takt * 2) * 0.05; f.schwanz.ziel = -f.seite.v * 0.4 + ge * Math.sin(this.takt) * 0.12; f.gier.ziel = this.gierZiel; f.hebt.ziel = this.steht ? 1 : 0;
    const macht = this.geste ?? this.gestik, lehnt = macht && LEHNT[macht.name]; if (lehnt && T - macht.start < lehnt[0]) { f.seite.ziel += lehnt[1] * sp; f.vor.ziel += lehnt[2]; }
    if (S.wild) { f.dreh.ziel += 0.3 * Math.sin(T * 14.5); f.kipp.ziel += 0.16 * Math.sin(T * 10.7 + 1); f.seite.ziel += 0.17 * Math.sin(T * 12); f.nick.ziel += 0.12 * Math.sin(T * 17); }
    if (this.hops && T > this.hops.bis) this.hops = null; const hu = this.hops; this.luft = hu ? hu.hoehe * Math.abs(Math.sin(PI * hu.hz * (T - hu.start))) * klemm((hu.bis - T) * 4) : 0; if (hu) f.hoch.ziel += 0.1 * Math.cos(PI * 2 * hu.hz * (T - hu.start)) * -1;
    const fu = this.fall >= 0 ? T - this.fall : -1; if (fu > 0.7 && fu < 3.2 && this.geste?.name !== 'kante') this.mache('kante', 3.1 - fu); if (fu > 4.2) this.fall = -1;
    for (const k in f) f[k].schritt(dt);
    // Arme
    if (this.geste && T > this.geste.bis) this.geste = null; const grund = this.steht ? 'haengen' : 'tisch', jetzt = this.geste ?? this.gestik, name = jetzt?.name, u = jetzt ? T - jetzt.start : 0, tief = f.auf.y / 0.87;
    this.hand.forEach((o, i) => { const s = i ? 1 : -1, p = (name && POSEN[name](s * (AUSSEN.has(name) ? -sp : sp), u, T, this)) || POSEN[grund](s * sp, u, T, this), schub = redet && name !== 'tisch' ? sch * 0.07 : 0; p.h.forEach((x, k) => { o.h[k].ziel = (k ? x : x * s) + (k === 1 ? schub - (!name || AMTISCH.has(name) || !POSEN[name](s * (AUSSEN.has(name) ? -sp : sp), u, T, this) ? tief : 0) : 0); }); for (const k of ['p', 'f', 'n']) p[k].forEach((x, a) => { o[k][a].ziel = a ? x : x * s; }); o.k.ziel = p.k; o.w.ziel = p.w; o.z.ziel = p.z; o.d.ziel = p.d; o.g.ziel = p.g; for (const k of ['h', 'p', 'f', 'n']) o[k].forEach(a => a.schritt(dt)); for (const k of ['k', 'w', 'z', 'd', 'g']) o[k].schritt(dt); });
    this.zu = zu;
  }
  // ---------- Werte auf die Figur übertragen, einmal je Bild ----------
  stelleRumpf() {
    const f = this.f, T = this.zeit, S = this.spine.value, ge = this.gehend, hub = Math.abs(Math.sin(this.takt)) * 0.075 * ge; S.set(f.seite.y, f.vor.y, f.twist.y, f.hoch.y);
    let fy = 0, fz = 0, fr = 0; if (this.fall >= 0) { const u = T - this.fall; if (u < 0.6) { const e = (u / 0.6) ** 2; fy = 0.35 * Math.sin(klemm(u / 0.3) * PI) - 3.1 * e; fr = -1.25 * e; fz = -0.8 * e; } else { fr = misch(-1.25, 0, weich(0.6, 1.2, u)); fz = misch(-0.8, 0, weich(0.6, 1.3, u)); fy = u < 1.75 ? -3.1 : u < 3.1 ? misch(-3.1, -1.56, weich(1.75, 2.15, u)) : misch(-1.56, 0, 1 + 1.9 * Math.pow(klemm((u - 3.1) / 0.6) - 1, 3) + 0.9 * Math.pow(klemm((u - 3.1) / 0.6) - 1, 2)); } }
    this.g.position.set(this.ort.x + f.rx.y, this.ort.y + hub + (this.luft ?? 0) + fy + Math.max(0, f.auf.y), this.ort.z + fz + f.rz.y); this.g.rotation.set(fr, f.gier.y, 0);
    // Kopf bleibt beim Gehen kurz stehen und ruckt dann vor, wie bei echten Hühnern
    const ph = (this.takt / PI) % 1, ruck = (ph < 0.62 ? misch(0.13, -0.13, ph / 0.62) : misch(-0.13, 0.13, weich(0.62, 1, ph))) * ge;
    this.biege(0, 0.95, 0, this.hals.position); this.hals.position.z += ruck; this.neige(0.95, this.hals, 0.3); this.hals.rotation.x += f.nick.y * 0.42 - ruck * 0.3; this.hals.rotation.y += f.dreh.y * 0.4; this.hals.rotation.z += f.kipp.y * 0.5; this.kopf.position.set(0, 0.7, 0.07); this.kopf.rotation.set(f.nick.y * 0.58, f.dreh.y * 0.6, f.kipp.y * 0.5); return { ge, hub };
  }
  stelleAugen({ y = 0.355, z = 1.0 } = {}) {
    const f = this.f;
    // Augen, Lider, Brauen. Die beiden Glanzpunkte (l1, l2) verschwinden, wo ein Lid darüber liegt
    for (const a of this.augen) { const lid = klemm(Math.max(a.q < 0 ? f.lidL.y : f.lidR.y, this.zu * 1.02), -0.12, 1.02), unten = klemm(Math.max(f.lidU.y, this.zu * 0.3), 0, 1); a.i.rotation.set(-f.blickY.y * 0.42, f.blickX.y * 0.5 - a.q * 0.14, 0); a.o.rotation.set(misch(-0.98, 1.36, lid), 0, a.q * -0.12); a.u.rotation.set(PI - misch(-1.2, 0.52, unten), 0, 0); a.b.position.y = y + klemm(a.q < 0 ? f.braueL.y : f.braueR.y, -0.08, 0.13); a.b.rotation.z = a.q * f.winkel.y - a.q * 0.08; a.i.children[1].scale.set(f.pup.y * 0.098, f.pup.y * 0.098, 0.014); a.u.children[1].visible = unten > 0.45; const [, , l1, l2] = a.w.children; l1.visible = lid < 0.36 && unten < 0.86; l2.visible = lid < 0.5 && unten < 0.6; a.b.position.z = z - Math.abs(f.winkel.y) * 0.02; }
  }
  stelleArme(schulter = [1.0, 0.36, 0.18]) {
    const f = this.f;
    this.arme.forEach((a, i) => { const s = i ? 1 : -1, h = this.hand[i], n = k => V(h[k][0].y, h[k][1].y, h[k][2].y); a.setze(this.biege(s * schulter[0], schulter[1], schulter[2], new THREE.Vector3()).add(V(-s * f.schulter.y * 0.15, f.schulter.y, 0)), n('h'), n('p'), n('f'), n('n'), klemm(h.k.y, 0, 1), h.w.y, klemm(h.z.y), klemm(h.d.y), h.g.y); });
  }
}
