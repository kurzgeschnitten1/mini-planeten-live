// Wie sich ein Planet dreht, damit man einen Bauplatz gut sieht, und von welcher Seite die Kamera dann auf den Bau schaut
import { THREE, V, PI } from './bausteine.js';
import { klemm } from './huhn.js';
import { richtung } from './bausatz.js';
const RAD = PI / 180;
// Beste Drehung [Gier, Nick] in Grad: Der Platz soll rund 46 Grad neben der Blickrichtung liegen, also unter dem Namensschild, und möglichst aufrecht stehen. Die Rakete soll dabei nicht hinter das Schild geraten.
// alt: So wurde gedreht, als die Kamera noch ganz nah kam. Für diesen Blick sind die Bauten gemacht (HEIMAT in bauten.js), Planeten mit Gesicht drehen sich weiter so
const RAKETE = [46, 44];
const merk = new Map(), KY = Math.sin(17.5 * RAD), KZ = Math.cos(17.5 * RAD);
export function blickAuf([l, b], gesicht, alt = gesicht) {
  const k = `${l}:${b}:${gesicht}:${alt}`; if (merk.has(k)) return merk.get(k); let best = null, wert = 1e9; const cb = Math.cos(b * RAD), sb = Math.sin(b * RAD), l0 = ((l + 180) % 360 + 360) % 360 - 180;
  for (let n = gesicht ? -6 : -14; n <= (gesicht ? 14 : alt ? 48 : 84); n += 2) for (let z = -72; z <= 72; z += 4) {
    let g = z - l0; g = ((g + 180) % 360 + 360) % 360 - 180; if (gesicht && Math.abs(g) > 52) continue;
    const x = Math.sin(z * RAD) * cb, v = Math.cos(z * RAD) * cb, y = sb * Math.cos(n * RAD) + v * Math.sin(n * RAD), t = v * Math.cos(n * RAD) - sb * Math.sin(n * RAD), w = Math.acos(klemm(y * KY + t * KZ, -1, 1)) / RAD, schief = Math.atan2(Math.abs(x), y * KZ - t * KY) / RAD;
    const rx = Math.sin((RAKETE[0] + g) * RAD) * Math.cos(RAKETE[1] * RAD), hinter = alt || n > 40 || Math.cos((RAKETE[0] + g) * RAD) < -0.6 ? 0 : 0.5 * Math.max(0, 1 - Math.abs(rx - 0.05) / 0.46) ** 2;
    const c = ((w - (alt ? 52 : 46)) / 14) ** 2 + (schief / (alt ? 42 : 36)) ** 2 + (n / 60) ** 2 + (gesicht ? (g / 70) ** 2 : Math.abs(g) / 500) + (Math.sign(z) === Math.sign(l0) || !l0 ? 0 : 0.05) + hinter; if (c < wert) { wert = c; best = [g, n]; }
  }
  best ??= blickAuf([l, b], false, alt); merk.set(k, best); return best;                                   // steht der Bau ganz hinten, dreht sich auch ein Gesicht weg
}
// Winkel um die Hochachse des Baus, unter dem die Kamera ihn dann sieht: 0 heißt genau von vorne (+z), plus ist rechts herum
const seiten = new Map(), QX = V(1, 0, 0), QY = V(0, 1, 0);
export function seiteZur(platz, gesicht, alt = gesicht) {
  const k = `${platz}:${gesicht}:${alt}`; if (seiten.has(k)) return seiten.get(k); const [g, n] = blickAuf(platz, gesicht, alt), c = V(0, KY, KZ).applyAxisAngle(QX, n * RAD).applyAxisAngle(QY, -g * RAD).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(QY, richtung(platz)).invert());
  const w = Math.atan2(c.x, c.z); seiten.set(k, w); return w;
}
