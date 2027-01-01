// Bündel: Ein voll ausgebauter Planet hat über tausend bewegliche Teile. Einzeln gezeichnet kostet jedes einen eigenen Aufruf, zusammen rund 10 ms je Bild.
// Ein Bündel ist ein einziges Netz mit allen Teilen aus demselben Stoff. Jedes Teil hängt darin wie an einem Knochen: Die Teile bleiben im Baum, wo sie sind,
// und werden weiter von ihren Läufen bewegt und versteckt, das Bündel liest nur ab, wo sie gerade stehen. Selbst gemalt werden sie nicht mehr,
// dafür sorgt die leere Ebene (layers). Die Sichtbarkeit bleibt frei für die Läufe.
import { THREE } from './bausteine.js';
import { STOFF, STOFFE } from './bausatz.js';
import { verfilme } from './film.js';

// Eigene Fassung jedes Stoffes, sonst baut three.js beim Wechsel zwischen Bündel und Einzelteil jedes Mal um
const GEBUENDELT = Object.fromEntries(Object.entries(STOFFE).map(([k, m]) => [k, m.userData.film ? verfilme(m.clone(), m.userData.film) : m.clone()]));
// Die Farben als Bytes. Die Richtung einer Fläche rechnet die Grafikkarte selbst aus (flatShading). So braucht eine Ecke 28 statt 36 Bytes
const bunt = new WeakMap(), farben = g => { let f = bunt.get(g); if (f) return f; const c = g.attributes.color.array, n = c.length / 3; f = new Uint8ClampedArray(n * 4); for (let i = 0, j = 0, k = 0; i < n; i++, j += 3, k += 4) { f[k] = c[j] * 255; f[k + 1] = c[j + 1] * 255; f[k + 2] = c[j + 2] * 255; f[k + 3] = 255; } bunt.set(g, f); return f; };
// Die Lagen aller Teile, einmal je Bild abgelesen. Wer versteckt ist oder nicht mehr am Planeten hängt, schrumpft auf einen Punkt
class Lagen extends THREE.Skeleton {
  constructor(teile, wurzel) { super([], []); this.teile = teile; this.wurzel = wurzel; const n = Math.max(4, Math.ceil(Math.sqrt(teile.length * 4) / 4) * 4); this.boneMatrices = new Float32Array(n * n * 4); this.boneTexture = new THREE.DataTexture(this.boneMatrices, n, n, THREE.RGBAFormat, THREE.FloatType); }
  update() { const d = this.boneMatrices, w = this.wurzel, l = this.teile; for (let i = 0; i < l.length; i++) { const o = l[i]; let p = o; while (p && p !== w && p.visible) p = p.parent; if (p === w) d.set(o.matrixWorld.elements, i * 16); else d.fill(0, i * 16, i * 16 + 16); } this.boneTexture.needsUpdate = true; }
}
class Buendel extends THREE.SkinnedMesh {
  constructor(teile, wurzel, stoff) {
    let n = 0; for (const o of teile) n += o.geometry.attributes.position.count; // k und w: je Ecke vier Knochen und vier Gewichte. Es zählt immer nur der erste, darum lässt sich eine Ecke auf einen Schlag füllen (die Reihenfolge der Bytes ist auf jedem heutigen Rechner gleich)
    const p = new Float32Array(n * 3), c = new Uint8ClampedArray(n * 4), k = new BigUint64Array(n), w = new Uint32Array(n).fill(255); let a = 0;
    for (const [i, o] of teile.entries()) { const q = o.geometry.attributes.position, e = a + q.count; p.set(q.array, a * 3); c.set(farben(o.geometry), a * 4); k.fill(BigInt(i), a, e); a = e; o.layers.disableAll(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 4, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(k.buffer), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(w.buffer), 4, true)); super(g, GEBUENDELT[stoff]);
    // Die Lagen gelten in der Welt, darum bleibt das Bündel selbst immer im Ursprung. Für Messungen (Box3) ist es leer, die Teile zählen selbst
    this.skeleton = new Lagen(teile, wurzel); this.isBuendel = true; this.frustumCulled = this.matrixAutoUpdate = this.matrixWorldAutoUpdate = false; this.boundingBox = new THREE.Box3(); this.boundingSphere = new THREE.Sphere(); const [o] = teile; this.castShadow = o.castShadow; this.receiveShadow = o.receiveShadow; this.renderOrder = o.renderOrder;
  }
  dispose() { this.geometry.dispose(); this.skeleton.dispose(); }
}
// Fasst alles Bewegliche unter wurzel zusammen. ausser: Äste, die ihr eigenes Leben führen (die Rakete fliegt auch einmal davon). schon: einzelne Teile, die nicht dazugehören. Ein Häppchen je Bündel
export function* buendle(wurzel, { ausser = [], schon = null, ab = 24 } = {}) {
  const l = new Map(); let n = 0; const geh = o => {
    if (ausser.includes(o)) return; const k = !schon?.has(o) && o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && STOFF.get(o.material), a = o.geometry?.attributes;
    if (k && a.color?.itemSize === 3 && !o.geometry.index && a.position.count) { const w = [k, o.castShadow, o.receiveShadow, o.renderOrder].join(); if (!l.has(w)) l.set(w, [k, []]); l.get(w)[1].push(o); n++; } for (const c of o.children) geh(c);
  }; geh(wurzel); if (n < ab) return; for (const [k, teile] of l.values()) if (teile.length > 2) { yield; wurzel.add(new Buendel(teile, wurzel, k)); }
}
