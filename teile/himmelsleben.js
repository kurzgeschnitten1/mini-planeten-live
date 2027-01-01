// Was weit hinten vorbeizieht, während vorn ein Planet im Bild ist: Kometen, Satelliten, Frachter, Brocken, Sternschnuppen, Stationen, ein Sonnensegler, ein Verband, ein Schlepper, Wrackteile. So steht der Himmel nie still.
// Was wann kommt, in welcher Farbe, wie groß, wie schnell und auf welcher Bahn, ergibt sich aus der Nummer der Szene (vielfalt.js). So kommt nichts gleich wieder, und TikTok und Streamlay zeigen dasselbe.
// Immer nur eins, klein, in der oberen Hälfte und hinter allem anderen. Es fliegt im Raum, nicht am Bild: Schwenkt die Kamera, zieht es mit.
import { THREE, V, PI, t, Kugel, Kiste } from './bausteine.js';
import { misch } from './huhn.js';
import { wert } from './vielfalt.js';
import { mal } from './figuren.js';
import { SCHEIN, modell } from './ereignisdinge.js';
import { los } from './zutaten.js';

// Ein Schweif nach links: vorn hell, hinten nichts mehr
const schweif = (lang, dick, farbe) => { const c = new THREE.Color(farbe), g = new THREE.BufferGeometry(), p = [], f = [], i = []; for (let k = 0; k <= 8; k++) { const u = k / 8, h = (1 - u) ** 2, d = dick * (0.35 + 0.65 * u); for (const [y, s] of [[-d, 0], [0, 1], [d, 0]]) { p.push(-lang * u, y, 0); f.push(c.r * h * s, c.g * h * s, c.b * h * s); } if (k) for (const q of [0, 1]) { const a = (k - 1) * 3 + q; i.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); } } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(f, 3)); g.setIndex(i); const m = new THREE.Mesh(g, SCHEIN); m.frustumCulled = false; return m; };
// bau: das Ding, Flugrichtung nach +x. zeit: so lange braucht es quer durchs Bild. gross: Größe in Hundertsteln der Bildbreite
const ARTEN = [
  { name: 'Komet', zeit: 7, gross: 2.2, arten: 4, bau: i => { const g = new THREE.Group(), [f, h] = [[0x6fc8ff, 0xd8f4ff], [0xffb070, 0xffe8c8], [0x8fe0b8, 0xe0fff0], [0xb0a8e8, 0xf0ecff]][i]; g.add(schweif(9, 0.8, f), schweif(6, 0.4, h), modell('fernkomet', b => b.licht(t(Kugel(0.42, 1), 0xe4f8ff)))); return g; } },
  { name: 'Satellit', zeit: 11, gross: 2.6, dreht: 0.5, bau: () => modell('fernsatellit', b => { b.matt(t(Kiste(0.7, 0.6, 0.6, 0.06), 0xd8b45a), [-1, 1].map(q => [t(Kiste(0.16, 0.08, 0.5, 0.02), 0xa4adc8, [0, 0, q * 0.5]), t(Kiste(0.72, 0.05, 1.5, 0.02), 0x2c56a0, [0, 0, q * 1.5]), mal(3, i => t(Kiste(0.76, 0.06, 0.05, 0.01), 0x9fb8e8, [0, 0.01, q * (1.1 + i * 0.4)]))])); b.licht(t(Kugel(0.1, 0), 0xff6a5a, [0.3, 0.38, 0])); }) },
  { name: 'Frachter', zeit: 14, gross: 3.4, bau: () => { const g = new THREE.Group(); g.add(schweif(2.4, 0.3, 0x7fd0ff), modell('fernfrachter', b => { b.matt(t(Kiste(3.0, 0.34, 0.5, 0.08), 0x8d97b8, [1.5, 0, 0]), mal(4, i => t(Kiste(0.52, 0.5, 0.72, 0.05), [0xc2603a, 0x3f7f9a, 0xd8a23a, 0x6a7a9a][i], [0.55 + i * 0.58, 0.3, 0])), t(Kiste(0.56, 0.62, 0.6, 0.1), 0xdfe4f2, [2.9, 0.26, 0])); b.licht(t(Kiste(0.08, 0.16, 0.5, 0.02), 0xffe9a0, [3.17, 0.36, 0]), t(Kugel(0.16, 1), 0x9fe4ff, [-0.02, 0, 0])); })); return g; } },
  { name: 'Brocken', zeit: 16, gross: 2.1, dreht: 0.9, arten: 3, bau: i => modell('fernbrocken' + i, b => b.matt(t(Kugel(0.9, 1), m => los(m.x * 7 + m.y * 5 + m.z * 3 + i) > 0.5 ? [0x8a8088, 0x8a6a52, 0x7c93a4][i] : [0x6c646c, 0x6a4c3a, 0x5f7484][i], [0, 0, 0], [0, 0, 0], [[1.25, 0.85, 1], [1.7, 0.7, 0.8], [1, 1, 1.1]][i], 0.16), t(Kugel(0.3, 0), 0x55505a, [0.5, 0.35, 0.6], [0, 0, 0], [1, 1, 0.5]))) },
  // Ringstation: dreht sich um ihre Achse, innen brennt Licht
  { name: 'Ringstation', zeit: 19, gross: 2.8, dreht: 0.35, bau: () => modell('fernring', b => { b.matt(t(new THREE.TorusGeometry(1.15, 0.14, 6, 20), 0xb9c2d0), t(Kiste(0.5, 0.5, 1.1, 0.08), 0x8d97a8), [0, 1].map(i => t(Kiste(i ? 0.1 : 2.3, i ? 2.3 : 0.1, 0.1, 0.02), 0x7c8698))); b.licht(mal(8, i => t(Kiste(0.09, 0.09, 0.32, 0.02), 0xffe2a0, [Math.cos(i * PI / 4) * 1.15, Math.sin(i * PI / 4) * 1.15, 0])), t(Kugel(0.12, 1), 0x9fe4ff, [0, 0, 0.6])); }) },
  // Sonnensegler: vier große Folien, winziges Boot
  { name: 'Sonnensegler', zeit: 15, gross: 2.9, arten: 2, bau: i => modell('fernsegler' + i, b => { b.glanz([0, 1, 2, 3].map(k => t(Kiste(1.15, 1.15, 0.03, 0.01), (k % 2 ? [0xe8d2a0, 0xc8d8e8] : [0xd0a860, 0x9fb4c8])[i], [(k % 2 - 0.5) * 1.25, ((k >> 1) - 0.5) * 1.25, 0], [0.1 * (k - 1.5), 0.5, 0]))); b.matt(t(Kiste(0.34, 0.2, 0.9, 0.04), 0x59626f, [0, 0, 0.45])); b.licht(t(Kugel(0.07, 0), 0xff7a5a, [0, 0.16, 0.8])); }) },
  // Drei kleine Schiffe in Keilform
  { name: 'Verband', zeit: 6, gross: 3.2, arten: 2, bau: i => { const g = new THREE.Group(); for (const [x, y] of [[0, 0], [-1.1, 0.62], [-1.1, -0.62]]) { const s = schweif(2.6, 0.13, [0x7fd0ff, 0xffa860][i]); s.position.set(x - 0.35, y, 0); g.add(s); } g.add(modell('fernverband' + i, b => { for (const [x, y] of [[0, 0], [-1.1, 0.62], [-1.1, -0.62]]) { b.matt(t(Kiste(0.72, 0.15, 0.2, 0.05), 0xaeb7c6, [x, y, 0]), t(Kiste(0.26, 0.05, 0.76, 0.02), 0x5d6878, [x - 0.14, y, 0])); b.licht(t(Kugel(0.08, 0), [0xbfeaff, 0xffd8a0][i], [x - 0.38, y, 0])); } })); return g; } },
  // Ein Schlepper zieht einen Erzbrocken am Seil
  { name: 'Schlepper', zeit: 17, gross: 3.3, bau: () => { const g = new THREE.Group(); g.add(modell('fernschlepper', b => { b.matt(t(Kugel(0.62, 1), m => los(m.x * 9 + m.y * 4) > 0.5 ? 0x7d6a58 : 0x655546, [-1.5, 0, 0], [0, 0, 0], [1.2, 0.9, 1], 0.14), t(Kiste(1.7, 0.03, 0.03, 0.01), 0xc8ced8, [-0.3, 0.02, 0]), t(Kiste(0.8, 0.44, 0.5, 0.1), 0xc08a3c, [0.9, 0, 0]), t(Kiste(0.34, 0.3, 0.42, 0.06), 0x3c4654, [1.38, 0.12, 0])); b.licht(t(Kiste(0.05, 0.12, 0.3, 0.02), 0xffe9a0, [1.57, 0.16, 0]), [-1, 1].map(q => t(Kugel(0.09, 1), 0x8fdcff, [0.48, 0, q * 0.17]))); })); return g; } },
  // Ein Stück von etwas, das einmal größer war
  { name: 'Wrack', zeit: 18, gross: 2.5, dreht: 0.55, bau: () => modell('fernwrack', b => { b.matt(t(Kiste(1.5, 0.5, 0.5, 0.06), 0x6c7480, [0, 0, 0], [0, 0, 0.2]), t(Kiste(0.7, 0.06, 1.3, 0.02), 0x3d5878, [0.5, 0.2, 0.3], [0.3, 0, 0.5]), mal(5, i => t(Kiste(0.05, 0.05, 0.5 + los(i) * 0.5, 0.01), 0x9aa2b0, [-0.8, (i - 2) * 0.1, 0.1], [los(i + 2), los(i + 5) * 2, 0])), t(Kugel(0.16, 0), 0x8a4a34, [-0.7, 0.45, -0.4])); b.licht(t(Kugel(0.06, 0), 0xff5a4a, [0.7, 0.34, 0])); }) },
  { name: 'Sternschnuppe', zeit: 1.1, gross: 1.5, steil: 0.34, bau: () => { const g = new THREE.Group(); g.add(schweif(11, 0.34, 0xfff2c0), modell('fernschnuppe', b => b.licht(t(Kugel(0.2, 1), 0xffffff)))); return g; } },
];
const TIEFE = 120, a = V(0, 0, 0), x = V(1, 0, 0);
export class Himmelsleben {
  constructor() { this.g = new THREE.Group(); this.l = new Map(); this.an = null; this.pause = 2.5; this.nr = 0; this.zahl = 0; }
  // Bildpunkt (0 bis 1, von links unten) weit hinten, vom jetzigen Blick der Kamera aus
  punkt(k, u, v) { const h = Math.tan(k.fov * PI / 360) * TIEFE; return V((u * 2 - 1) * h * k.aspect, (v * 2 - 1) * h, -TIEFE).applyQuaternion(k.quaternion).add(k.position); }
  // darf: Gerade passt es, also kein Ereignis, kein Geschenk im Bild. nr: die laufende Nummer der Szene
  schritt(dt, k, darf, nr = 0) {
    if (!darf) { this.leer(); return; } if (nr !== this.nr) { this.nr = nr; this.zahl = 0; }
    if (!this.an) {
      this.pause -= dt; if (this.pause > 0) return; const n = nr * 3 + this.zahl++, W = (i, von = 0, bis = 1) => misch(von, bis, wert(n, i)), nummer = (n * 7 + Math.floor(n / ARTEN.length) * 3) % ARTEN.length, art = ARTEN[nummer], fassung = Math.floor(W(1) * (art.arten ?? 1)), wer = `${nummer}:${fassung}`; if (!this.l.has(wer)) this.l.set(wer, art.bau(fassung));
      const o = this.l.get(wer), rechts = W(2) < 0.5 ? 1 : -1, v = W(3, 0.72, 0.93), fall = art.steil ? art.steil * W(4, 0.6, 1.3) : W(4, -0.09, 0.11), s = rechts > 0 ? -0.22 : 1.22; this.g.add(o);
      this.an = { o, art, T: 0, zeit: art.zeit * W(5, 0.82, 1.3), von: this.punkt(k, s, v + fall / 2), bis: this.punkt(k, 1 - s, v - fall / 2), lehnt: W(6, -0.5, 0.5), gross: art.gross * W(7, 0.75, 1.3) / 100 * 2 * Math.tan(k.fov * PI / 360) * TIEFE * k.aspect }; o.scale.setScalar(this.an.gross);
    }
    const q = this.an, u = (q.T += dt) / q.zeit; if (u >= 1) { this.g.remove(q.o); this.an = null; this.pause = misch(2, 5, wert(this.nr * 3 + this.zahl, 8)); return; }
    a.copy(q.bis).sub(q.von).normalize(); q.o.position.lerpVectors(q.von, q.bis, u); q.o.quaternion.setFromUnitVectors(x, a); q.o.rotateX(q.lehnt); if (q.art.dreht) q.o.rotateX(q.T * q.art.dreht).rotateY(q.T * q.art.dreht * 0.6); q.o.schritt?.(q.T);
  }
  leer() { if (this.an) this.g.remove(this.an.o); this.an = null; this.pause = Math.max(this.pause, 1.2); }
}
