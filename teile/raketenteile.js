// Raketenteile: MOTOR, FRACHTRAUM, CREW, RADAR, LACK, FEUER, GREIFARM, BEIBOOT, je zehn Ausbauten, passend auf alle zwanzig Raketen.
// Jedes Teil ist eine Funktion (b, s, A) in raketenteile/*.js: b der Bausatz, s der Ausbau 1 bis 10, A die Maße der Rakete, auf der es sitzt.
//
// Raum der Rakete: Mitte 0,0,0, Nase nach +y, zum Zuschauer +z, rechts +x. Die Kurierrakete (2) reicht von y -2,3 bis 3, ihre Haut ist 1,06 dick. Auf dem Planeten ist
// eine Rakete nur rund ein Viertel des Bildes hoch, darum muss jedes Teil groß und kräftig sein. Winkel w in Grad: 0 vorne, 90 rechts, -90 links, 180 hinten.
//   A.nr, A.oben (Nasenspitze), A.unten (tiefster Punkt), A.hoch (Höhe insgesamt), A.breit (halbe Breite mit Flügeln)
//   A.y(k)                 Höhe an der Stelle k: 0 ist unten, 1 die Nasenspitze
//   A.r(y, w)              wie weit die Haut dort von der Mitte weg ist
//   A.ort(w, y, d)         Punkt auf der Haut, d davor
//   A.auf(teile, w, y, { d, g, dreh, steil })   Teile auf die Haut setzen: ihr +z zeigt dann nach außen, +y nach oben. steil: bleibt senkrecht, auch wo die Haut schräg ist
//   A.band(unten, oben, farbe, { d, n, von, bis })   ein Streifen, der genau auf der Haut liegt. unten und oben dürfen Funktionen des Winkels sein (Flammen, Wellen, Zacken)
//   A.stufen, A.farbe      Ausbau aller Teile dieser Rakete und die Farbe der Person (dieselbe wie auf ihrer Fahne)
//   A.haut(f, alles)       nur LACK: malt die Haut um, mit alles auch Flügel und Fenster. f(mitte, alteFarbe) gibt eine neue Farbe oder null zurück. A.glanz = true macht sie zu Metall
//   A.duesen               wo die Flammen austreten, [[x, y, z, Größe], ...]. Nur MOTOR darf es ändern, wenn seine Düsen tiefer oder woanders sitzen
// Was sich bewegt, kommt in b.dreht(bau, ort, lauf). In Gruppenbildern steht alles still, so wie es bei T = AN aussieht.
import { THREE, t } from './bausteine.js';
import * as heck from './raketenteile/heck.js'; import * as bug from './raketenteile/bug.js';

export const RTEIL = { ...heck, ...bug };
// Reihenfolge beim Bauen: erst die Haut, dann was daran hängt
export const RFOLGE = ['LACK', 'MOTOR', 'FRACHTRAUM', 'GREIFARM', 'RADAR', 'CREW', 'BEIBOOT'];

const RAD = Math.PI / 180, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), hilf = new THREE.Object3D();
export class Mass {
  // haut: Formen, die die Haut der Rakete sind. alle: alle Formen
  // achsen: [[x, Formen], ...], wenn die Rakete aus mehreren Rümpfen besteht. Streifen laufen dann um jeden einzeln
  constructor(nr, haut, alle, duesen, achsen = null) {
    this.achsen = achsen ?? [[0, haut]]; this.nr = nr; this.hautformen = haut; this.duesen = duesen; this.lack = null; this.glanz = false; const k = new THREE.Box3(), q = new THREE.Box3(); for (const g of alle) { g.computeBoundingBox(); k.union(g.boundingBox); } for (const g of haut) { g.computeBoundingBox(); q.union(g.boundingBox); }
    this.oben = k.max.y; this.unten = k.min.y; this.hoch = k.max.y - k.min.y; this.breit = Math.max(k.max.x, -k.min.x); this.hautOben = q.max.y; this.hautUnten = q.min.y; this.merk = new Map();
  }
  y(k) { return this.unten + this.hoch * k; }
  // Strahl von der Mitte nach außen, der äußerste Treffer auf der Haut zählt. Über und unter der Haut gilt ihr Rand
  r(y, w, x = 0, formen = this.hautformen) {
    y = Math.min(this.hautOben - 0.04, Math.max(this.hautUnten + 0.02, y)); const wort = `${y.toFixed(2)}:${Math.round(w * 2)}:${x}`; if (this.merk.has(wort)) return this.merk.get(wort); const dx = Math.sin(w * RAD), dz = Math.cos(w * RAD); let weit = 0;
    for (const g of formen) { const p = g.attributes.position, idx = g.index, n = idx ? idx.count : p.count; for (let i = 0; i < n; i += 3) {
      const [i0, i1, i2] = idx ? [idx.getX(i), idx.getX(i + 1), idx.getX(i + 2)] : [i, i + 1, i + 2], y0 = p.getY(i0), y1 = p.getY(i1), y2 = p.getY(i2); if (Math.min(y0, y1, y2) > y || Math.max(y0, y1, y2) < y) continue;
      // Schnitt der Ebene auf Höhe y mit dem Dreieck ist eine Strecke, sie wird mit dem Strahl geschnitten
      a.fromBufferAttribute(p, i0); b.fromBufferAttribute(p, i1); c.fromBufferAttribute(p, i2); const s = []; for (const [e, f] of [[a, b], [b, c], [c, a]]) if ((e.y - y) * (f.y - y) <= 0 && e.y !== f.y) { const k = (y - e.y) / (f.y - e.y); s.push([e.x + (f.x - e.x) * k - x, e.z + (f.z - e.z) * k]); }
      for (let j = 0; j + 1 < s.length; j++) { const [x0, z0] = s[j], ex = s[j + 1][0] - x0, ez = s[j + 1][1] - z0, nenner = dx * ez - dz * ex; if (Math.abs(nenner) < 1e-9) continue; const weg = (x0 * ez - z0 * ex) / nenner, u = (x0 * dz - z0 * dx) / nenner; if (u >= -1e-6 && u <= 1 + 1e-6 && weg > weit) weit = weg; }
    } }
    if (!weit) weit = 0.3; this.merk.set(wort, weit); return weit;
  }
  ort(w, y, d = 0) { const r = this.r(y, w) + d; return [Math.sin(w * RAD) * r, y, Math.cos(w * RAD) * r]; }
  auf(teile, w, y, { d = 0, g = 1, dreh = 0, steil = false } = {}) {
    const neig = steil ? 0 : Math.atan2(this.r(y - 0.12, w) - this.r(y + 0.12, w), 0.24); hilf.position.set(...this.ort(w, y, d)); hilf.rotation.set(-neig, w * RAD, dreh, 'YXZ'); hilf.scale.setScalar(g); hilf.updateMatrix(); const m = hilf.matrix.clone(); return [teile].flat(4).map(x => x.clone().applyMatrix4(m));
  }
  band(unten, oben, farbe, { d = 0.03, n = 28, von = 0, bis = 360, reihen = 2 } = {}) {
    const f = x => typeof x === 'function' ? x : () => x, u = f(unten), o = f(oben), p = [];
    for (const [x, formen] of this.achsen) for (let i = 0, ecke = (w, k) => { const y = u(w) + (o(w) - u(w)) * k, r = this.r(y, w, x, formen) + d; return [x + Math.sin(w * RAD) * r, y, Math.cos(w * RAD) * r]; }; i < n; i++) { const w0 = von + (bis - von) * i / n, w1 = von + (bis - von) * (i + 1) / n; if (o((w0 + w1) / 2) - u((w0 + w1) / 2) < 0.01) continue; for (let j = 0; j < reihen; j++) { const k0 = j / reihen, k1 = (j + 1) / reihen, A = ecke(w0, k0), B = ecke(w1, k0), C = ecke(w1, k1), D = ecke(w0, k1); p.push(A, B, C, A, C, D); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p.flat()), 3)); return t(g, farbe);
  }
  haut(f, alles = false) { this.lack = f; this.lackAlles = alles; }
  // Dieselben Maße, aber nur für einen Rumpf und mit dessen Mitte bei 0
  nur([x, formen]) { const m = Object.create(this); m.achsen = [[0, formen.map(g => x ? g.clone().translate(-x, 0, 0) : g)]]; m.hautformen = m.achsen[0][1]; m.merk = new Map(); return m; }
}
