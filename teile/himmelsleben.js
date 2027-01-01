// Was weit hinten vorbeizieht, während vorn ein Planet im Bild ist: ein Komet, ein Satellit, ein Frachter, ein Brocken, eine Sternschnuppe. So steht der Himmel nie still.
// Immer nur eins, klein, in der oberen Hälfte und hinter allem anderen. Es fliegt im Raum, nicht am Bild: Schwenkt die Kamera, zieht es mit.
import { THREE, V, PI, t, Kugel, Kiste } from './bausteine.js';
import { klemm, misch, wuerfel } from './huhn.js';
import { mal } from './figuren.js';
import { SCHEIN, modell } from './ereignisdinge.js';
import { los } from './zutaten.js';

// Ein Schweif nach links: vorn hell, hinten nichts mehr
const schweif = (lang, dick, farbe) => { const c = new THREE.Color(farbe), g = new THREE.BufferGeometry(), p = [], f = [], i = []; for (let k = 0; k <= 8; k++) { const u = k / 8, h = (1 - u) ** 2, d = dick * (0.35 + 0.65 * u); for (const [y, s] of [[-d, 0], [0, 1], [d, 0]]) { p.push(-lang * u, y, 0); f.push(c.r * h * s, c.g * h * s, c.b * h * s); } if (k) for (const q of [0, 1]) { const a = (k - 1) * 3 + q; i.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); } } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(f, 3)); g.setIndex(i); const m = new THREE.Mesh(g, SCHEIN); m.frustumCulled = false; return m; };
// bau: das Ding, Flugrichtung nach +x. zeit: so lange braucht es quer durchs Bild. gross: Größe in Hundertsteln der Bildbreite
const ARTEN = [
  { name: 'Komet', zeit: 7, gross: 2.2, bau: () => { const g = new THREE.Group(); g.add(schweif(9, 0.8, 0x6fc8ff), schweif(6, 0.4, 0xd8f4ff), modell('fernkomet', b => b.licht(t(Kugel(0.42, 1), 0xe4f8ff)))); return g; } },
  { name: 'Satellit', zeit: 11, gross: 2.6, dreht: 0.5, bau: () => modell('fernsatellit', b => { b.matt(t(Kiste(0.7, 0.6, 0.6, 0.06), 0xd8b45a), [-1, 1].map(q => [t(Kiste(0.16, 0.08, 0.5, 0.02), 0xa4adc8, [0, 0, q * 0.5]), t(Kiste(0.72, 0.05, 1.5, 0.02), 0x2c56a0, [0, 0, q * 1.5]), mal(3, i => t(Kiste(0.76, 0.06, 0.05, 0.01), 0x9fb8e8, [0, 0.01, q * (1.1 + i * 0.4)]))])); b.licht(t(Kugel(0.1, 0), 0xff6a5a, [0.3, 0.38, 0])); }) },
  { name: 'Frachter', zeit: 14, gross: 3.4, bau: () => { const g = new THREE.Group(); g.add(schweif(2.4, 0.3, 0x7fd0ff), modell('fernfrachter', b => { b.matt(t(Kiste(3.0, 0.34, 0.5, 0.08), 0x8d97b8, [1.5, 0, 0]), mal(4, i => t(Kiste(0.52, 0.5, 0.72, 0.05), [0xc2603a, 0x3f7f9a, 0xd8a23a, 0x6a7a9a][i], [0.55 + i * 0.58, 0.3, 0])), t(Kiste(0.56, 0.62, 0.6, 0.1), 0xdfe4f2, [2.9, 0.26, 0])); b.licht(t(Kiste(0.08, 0.16, 0.5, 0.02), 0xffe9a0, [3.17, 0.36, 0]), t(Kugel(0.16, 1), 0x9fe4ff, [-0.02, 0, 0])); })); return g; } },
  { name: 'Brocken', zeit: 16, gross: 2.1, dreht: 0.9, bau: () => modell('fernbrocken', b => b.matt(t(Kugel(0.9, 1), m => los(m.x * 7 + m.y * 5 + m.z * 3) > 0.5 ? 0x8a7f9c : 0x766b8a, [0, 0, 0], [0, 0, 0], [1.25, 0.85, 1], 0.16), t(Kugel(0.3, 0), 0x5d5372, [0.5, 0.35, 0.6], [0, 0, 0], [1, 1, 0.5]))) },
  { name: 'Sternschnuppe', zeit: 1.1, gross: 1.5, steil: 0.34, bau: () => { const g = new THREE.Group(); g.add(schweif(11, 0.34, 0xfff2c0), modell('fernschnuppe', b => b.licht(t(Kugel(0.2, 1), 0xffffff)))); return g; } },
];
const TIEFE = 120, a = V(0, 0, 0), x = V(1, 0, 0);
export class Himmelsleben {
  constructor() { this.g = new THREE.Group(); this.l = []; this.an = null; this.pause = 2.5; this.nr = Math.floor(wuerfel(0, ARTEN.length)); }
  // Bildpunkt (0 bis 1, von links unten) weit hinten, vom jetzigen Blick der Kamera aus
  punkt(k, u, v) { const h = Math.tan(k.fov * PI / 360) * TIEFE; return V((u * 2 - 1) * h * k.aspect, (v * 2 - 1) * h, -TIEFE).applyQuaternion(k.quaternion).add(k.position); }
  // darf: Gerade passt es, also kein Ereignis, kein Geschenk im Bild
  schritt(dt, k, darf) {
    if (!darf) { this.leer(); return; }
    if (!this.an) { this.pause -= dt; if (this.pause > 0) return; const i = this.nr = (this.nr + 1 + Math.floor(wuerfel(0, ARTEN.length - 1))) % ARTEN.length, art = ARTEN[i], o = this.l[i] ??= art.bau(), rechts = wuerfel(0, 1) < 0.5 ? 1 : -1, v = wuerfel(0.74, 0.93), fall = art.steil ?? wuerfel(-0.05, 0.07); this.g.add(o); const s = rechts > 0 ? -0.22 : 1.22; this.an = { o, art, T: 0, von: this.punkt(k, s, v + fall / 2), bis: this.punkt(k, 1 - s, v - fall / 2), gross: art.gross / 100 * 2 * Math.tan(k.fov * PI / 360) * TIEFE * k.aspect }; o.scale.setScalar(this.an.gross); }
    const q = this.an, u = (q.T += dt) / q.art.zeit; if (u >= 1) { this.g.remove(q.o); this.an = null; this.pause = wuerfel(2, 5); return; }
    a.copy(q.bis).sub(q.von).normalize(); q.o.position.lerpVectors(q.von, q.bis, u); q.o.quaternion.setFromUnitVectors(x, a); if (q.art.dreht) q.o.rotateX(q.T * q.art.dreht).rotateY(q.T * q.art.dreht * 0.6); q.o.schritt?.(q.T);
  }
  leer() { if (this.an) this.g.remove(this.an.o); this.an = null; this.pause = Math.max(this.pause, 1.2); }
}
