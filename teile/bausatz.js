// Ein Bausatz sammelt die Teile eines Modells nach Stoff sortiert und verschmilzt sie zu wenigen Netzen.
// So kostet ein voller Planet nur eine Handvoll Zeichenaufrufe. Bewegliche Teile bleiben einzeln.
import { THREE, V, matt, glanz, licht, plasma, setze, auf } from './bausteine.js';
import { buntglas, schein } from './grundlagen.js';

// Planetenzeit: Bei T = AN kommt die Kamera an. Alles, was dann vorne sein soll, rechnet mit T - AN
export const AN = 40;
export const STOFFE = { matt, glanz, licht, glas: buntglas, schein, plasma }, leereListe = () => Object.fromEntries(Object.keys(STOFFE).map(k => [k, []]));
export const netzAus = (geo, stoff) => { const m = new THREE.Mesh(geo, STOFFE[stoff]); m.castShadow = stoff === 'matt' || stoff === 'glanz'; m.receiveShadow = stoff === 'matt'; if (stoff === 'glas') m.renderOrder = 5; if (stoff === 'schein') m.renderOrder = 6; return m; };

// Viele Formen zu einer. Einträge: Form oder [Form, Matrix]
// schlank: für fertige Planeten, 20 statt 36 Bytes je Ecke. Eine schlanke Form lässt sich nicht noch einmal verschmelzen
// Ist der Boden einer Welt dabei (userData.kenn, siehe boden.js), wird die Form immer schlank: Nur dort steht im vierten Farbwert, was Boden ist
export function fuege(liste, schlank = false) {
  let n = 0; for (const e of liste) { const g = Array.isArray(e) ? e[0] : e; n += g.attributes.position.count; if (g.userData.kenn) schlank = true; } if (schlank) return fuegeSchlank(liste, n);
  const p = new Float32Array(n * 3), q = new Float32Array(n * 3), c = new Float32Array(n * 3); let o = 0;
  for (const e of liste) {
    const [g, m] = Array.isArray(e) ? e : [e, null], P = g.attributes.position.array, N = g.attributes.normal.array, C = g.attributes.color.array, k = P.length; c.set(C, o);
    if (!m) { p.set(P, o); q.set(N, o); } else {
      const w = m.elements, s = 1 / Math.hypot(w[0], w[1], w[2]);
      for (let i = 0; i < k; i += 3) {
        const x = P[i], y = P[i + 1], z = P[i + 2], a = N[i], b = N[i + 1], d = N[i + 2], j = o + i;
        p[j] = w[0] * x + w[4] * y + w[8] * z + w[12]; p[j + 1] = w[1] * x + w[5] * y + w[9] * z + w[13]; p[j + 2] = w[2] * x + w[6] * y + w[10] * z + w[14];
        q[j] = (w[0] * a + w[4] * b + w[8] * d) * s; q[j + 1] = (w[1] * a + w[5] * b + w[9] * d) * s; q[j + 2] = (w[2] * a + w[6] * b + w[10] * d) * s;
      }
    }
    o += k;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(q, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}
function fuegeSchlank(liste, n) {
  const p = new Float32Array(n * 3), q = new Int8Array(n * 4), c = new Uint8ClampedArray(n * 4); let o = 0, u = 0;
  for (const e of liste) {
    const [g, m] = Array.isArray(e) ? e : [e, null], P = g.attributes.position.array, N = g.attributes.normal.array, C = g.attributes.color.array, k = P.length, kenn = g.userData.kenn, w = m?.elements ?? EINS, s = 127 / Math.hypot(w[0], w[1], w[2]);
    for (let i = 0; i < k; i += 3) {
      const x = P[i], y = P[i + 1], z = P[i + 2], a = N[i], b = N[i + 1], d = N[i + 2];
      p[o++] = w[0] * x + w[4] * y + w[8] * z + w[12]; p[o++] = w[1] * x + w[5] * y + w[9] * z + w[13]; p[o++] = w[2] * x + w[6] * y + w[10] * z + w[14];
      q[u] = (w[0] * a + w[4] * b + w[8] * d) * s; q[u + 1] = (w[1] * a + w[5] * b + w[9] * d) * s; q[u + 2] = (w[2] * a + w[6] * b + w[10] * d) * s;
      c[u] = C[i] * 255; c[u + 1] = C[i + 1] * 255; c[u + 2] = C[i + 2] * 255; c[u + 3] = kenn ? kenn[i / 3] : 255; u += 4;
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(q, 4, true)); g.setAttribute('color', new THREE.BufferAttribute(c, 4, true)); return g;
}
const EINS = new THREE.Matrix4().elements;
// Alles, was unter einem Objekt hängt, in die Listen je Stoff einsortieren, so wie es gerade steht. rest: was sich nicht verschmelzen lässt
export const STOFF = new Map(Object.entries(STOFFE).map(([k, m]) => [m, k]));
export function sammle(wurzel, l, rest) {
  wurzel.updateMatrixWorld(true); const geh = o => { if (!o.visible) return; if (o.isMesh || o.isPoints || o.isSprite) { const k = STOFF.get(o.material), a = o.geometry?.attributes; if (k && !o.isInstancedMesh && a.color?.itemSize === 3 && !o.geometry.index) l[k].push([o.geometry, o.matrixWorld.clone()]); else rest.push([o, o.matrixWorld.clone()]); } for (const c of o.children) geh(c); }; geh(wurzel);
}
const hilf = new THREE.Object3D(), RAD = Math.PI / 180;
// Richtung zu einem Platz [Länge, Breite] in Grad, 0/0 zeigt zur Kamera, plus ist rechts und oben
export const richtung = ([l, b]) => V(Math.sin(l * RAD) * Math.cos(b * RAD), Math.sin(b * RAD), Math.cos(l * RAD) * Math.cos(b * RAD));
// Fertige Teile an einem Platz auf den Boden stellen
export const aufBoden = (teile, l, b, gross = 1, dreh = 0, hoch = 0) => auf(teile.flat(4), richtung([l, b]), 2.985 + hoch, gross, dreh);
// Eine flache Form auf die Kugel kleben: x läuft um den Planeten herum, y nach oben, z vom Boden weg
export const klebe = (geo, R = 3) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i) / R, b = p.getY(i) / R, q = R + p.getZ(i); p.setXYZ(i, Math.sin(a) * Math.cos(b) * q, Math.sin(b) * q, Math.cos(a) * Math.cos(b) * q); } geo.computeVertexNormals(); return geo; };
// Matrix, die etwas an eine Stelle der Kugel stellt
export function lage(richtung, r, gross = 1, dreh = 0) { setze(hilf, richtung, r, dreh); hilf.scale.setScalar(gross); hilf.updateMatrix(); return hilf.matrix.clone(); }

export class Bausatz {
  constructor() { this.l = leereListe(); this.bewegt = []; this.umlauf = []; }
  dazu(stoff, teile) { for (const x of teile.flat(4)) if (x) this.l[stoff].push(x); return this; }
  matt(...x) { return this.dazu('matt', x); }
  glanz(...x) { return this.dazu('glanz', x); }
  licht(...x) { return this.dazu('licht', x); }
  glas(...x) { return this.dazu('glas', x); }
  schein(...x) { return this.dazu('schein', x); }
  plasma(...x) { return this.dazu('plasma', x); }
  // Bewegliches Teil am Bauplatz. bau(b) füllt es, lauf(o, T, i) stellt es in jedem Bild (o.position beginnt bei ort)
  dreht(bau, ort, lauf) { const b = new Bausatz(); bau(b); this.bewegt.push({ b: b.fertig(), ort, lauf }); return this; }
  // Fährt oder läuft um den ganzen Planeten: lauf(o, T) bekommt ein Objekt im Mittelpunkt des Planeten
  kreist(bau, lauf) { const b = new Bausatz(); bau(b); this.umlauf.push({ b: b.fertig(), lauf }); return this; }
  fertig() { this.geo = {}; for (const [k, l] of Object.entries(this.l)) if (l.length) this.geo[k] = fuege(l); this.l = null; return this; }
  // Als eigenes Objekt mit beweglichen Teilen. laeufe sammelt, was in jedem Bild gestellt werden muss
  objekt(laeufe = [], ohneFest = false) {
    const g = new THREE.Group(); if (!ohneFest) for (const [k, geo] of Object.entries(this.geo)) g.add(netzAus(geo, k));
    for (const { b, ort, lauf } of this.bewegt) { const o = b.objekt(laeufe); o.position.set(...ort); o.userData.ort = ort; g.add(o); laeufe.push(T => lauf(o, T)); }
    return g;
  }
}
// ---------- Vorrat und Aufräumen ----------
// Teuer gebaute Dinge nur einmal bauen. Formen aus einem Vorrat stehen in BLEIBT und überleben das Ende einer Szene, alles andere gibt die Szene
// am Ende frei (szenen.js, raeume). Fliegt etwas aus dem Vorrat, wird es sofort freigegeben. Ist es gerade noch im Bild, lädt es die Grafikkarte
// einmal nach, und das Ende der Szene räumt es weg
export const BLEIBT = new WeakSet();
export function formenIn(x, aus = [], da = new Set()) {
  if (!x || typeof x !== 'object' || da.has(x) || ArrayBuffer.isView(x) || x.isMatrix4 || x.isVector3 || x.isMaterial) return aus; da.add(x);
  if (x.isBufferGeometry) aus.push(x); else if (x.isObject3D) x.traverse(o => formenIn(o.geometry, aus, da)); else for (const y of Array.isArray(x) ? x : Object.values(x)) formenIn(y, aus, da); return aus;
}
export const eckenVon = x => formenIn(x).reduce((n, g) => n + (g.attributes.position?.count ?? 0), 0);
// Die ältesten fliegen raus, wenn es zu viele werden. gewicht: zählt nicht Stück, sondern Größe
export class Vorrat {
  constructor(n = 60, gewicht = () => 1) { this.n = n; this.m = new Map(); this.gewicht = gewicht; this.summe = 0; }
  hole(k, bau) {
    let x = this.m.get(k); if (x !== undefined) { this.m.delete(k); this.m.set(k, x); return x[0]; } const neu = bau(); x = [neu, this.gewicht(neu)]; for (const g of formenIn(neu)) BLEIBT.add(g); this.summe += x[1]; this.m.set(k, x);
    while (this.summe > this.n && this.m.size > 1) { const [a, [alt, w]] = this.m.entries().next().value; this.m.delete(a); this.summe -= w; for (const g of formenIn(alt)) { BLEIBT.delete(g); g.dispose(); } } return neu;
  }
  hat(k) { return this.m.has(k); }
}
// Laufbahn auf der Kugel: ein Großkreis durch die Richtung a, Fahrtrichtung zur Richtung b
export function grosskreis(a, b) { const u = V(...a).normalize(), w = V(...b).addScaledVector(u, -u.dot(V(...b))).normalize(); return { ort: q => u.clone().multiplyScalar(Math.cos(q)).addScaledVector(w, Math.sin(q)), vor: q => u.clone().multiplyScalar(-Math.sin(q)).addScaledVector(w, Math.cos(q)) }; }
const m4 = new THREE.Matrix4(), quer = V(0, 0, 0);
// Ein Objekt auf die Laufbahn stellen, Nase (+x) voraus
export function stelleAuf(o, k, winkel, r) { const h = k.ort(winkel), v = k.vor(winkel); quer.crossVectors(v, h); m4.makeBasis(v, h, quer); o.quaternion.setFromRotationMatrix(m4); o.position.copy(h).multiplyScalar(r); return o; }
