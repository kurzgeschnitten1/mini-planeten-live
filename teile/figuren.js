// Kleine Astronauten und ihre Sachen, für Raketenteile und Planetenteile. Alle schauen nach +z und stehen mit den Füßen bei y = 0. KUEKEN heißt aus alter Zeit noch so: die Anzugfarbe der eigenen Besatzung
import { THREE, t, Kugel, Rohr, Kegel, bewege, kuekenKlein, visier, PI } from './bausteine.js';
import { kasten } from './grundlagen.js';

export const KUEKEN = 0xe9edf5, NACHT = 0x1b1f2c, SCHNABEL = 0xff8f1f, BUNT = [KUEKEN, 0xe0843a, 0x5f86b8, 0x93a06a, 0xc2564a, 0xc9b184];
export const scheibe = (r, n = 8) => new THREE.CircleGeometry(r, n), mal = (n, f) => Array.from({ length: n }, (_, i) => f(i)).flat();
// Stab von a nach b
export const stab = (a, b, d, f, n = 6) => { const A = new THREE.Vector3(...a), v = new THREE.Vector3(...b).sub(A), g = new THREE.CylinderGeometry(d, d, v.length(), n); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().normalize())); const m = A.addScaledVector(v, 0.5); return t(g, f, [m.x, m.y, m.z]); };
// Nur der Helm, Halbmesser 0,5 um die Mitte
const STREIF = f => f === KUEKEN ? 0xe8742a : 0xe9edf5;
export const kopf = (f = KUEKEN) => [t(Kugel(0.5, 1), f), visier(0.525)];
// Hüte sitzen auf einem Kopf mit der Mitte bei 0
export const pudel = f => [t(Kegel(0.47, 0.62, 8), f, [0, 0.55, 0]), t(new THREE.CylinderGeometry(0.5, 0.52, 0.18, 8, 1, true), 0xf4f6ff, [0, 0.29, 0]), t(Kugel(0.17, 0), 0xf4f6ff, [0, 0.92, 0])];
export const zylinder = (f = 0x2b2360, band = 0xe8344e) => [t(Rohr(0.62, 0.62, 0.08, 10), f, [0, 0.36, 0]), t(Rohr(0.42, 0.38, 0.62, 10), f, [0, 0.7, 0]), t(new THREE.CylinderGeometry(0.4, 0.4, 0.14, 10, 1, true), band, [0, 0.48, 0])];
export const strohhut = (f = 0xffd98a, band = 0x3f8cff) => [t(Rohr(0.8, 0.8, 0.07, 10), f, [0, 0.33, 0]), t(Rohr(0.34, 0.44, 0.34, 10), f, [0, 0.52, 0]), t(new THREE.CylinderGeometry(0.46, 0.46, 0.12, 10, 1, true), band, [0, 0.42, 0])];
export const partyhut = f => [t(Kegel(0.36, 0.8, 7), f, [0, 0.72, 0]), t(Kugel(0.13, 0), 0xffffff, [0, 1.14, 0])];
export const stirnband = f => [t(new THREE.CylinderGeometry(0.51, 0.52, 0.16, 10, 1, true), f, [0, 0.24, 0])];
export const katze = () => [t(Kugel(0.54, 1), 0xffdf9e), t(Kugel(0.2, 0), 0xffffff, [0, -0.15, 0.42], [0, 0, 0], [1.3, 0.8, 0.8]), ...[-1, 1].flatMap(q => [0.08, -0.12].map(y => t(kasten(0.2, 0.07, 0.3), 0xb9572a, [q * 0.5, y, 0.12], [0, 0, q * 0.15]))), ...[-1, 1].flatMap(q => [t(Kegel(0.2, 0.42, 4), 0xffdf9e, [q * 0.32, 0.52, 0], [0, PI / 4, -q * 0.3]), t(scheibe(0.12, 7), 0x1f9d5a, [q * 0.2, 0.1, 0.51], [-0.1, q * 0.35, 0])]), t(new THREE.OctahedronGeometry(0.1), 0xff5f8a, [0, -0.07, 0.6]), t(Rohr(0.42, 0.36, 0.2, 8), 0x27409a, [0, 0.5, 0.02]), t(kasten(0.6, 0.06, 0.34), NACHT, [0, 0.42, 0.36])];
// Eine ganze Figur mit hochgerissenen Armen, rund 1,7 hoch. Der Helm sitzt bei WICHTKOPF und ist 0,76 mal so groß wie kopf()
export const WICHTKOPF = [0, 1.32, 0.03], wicht = (f = KUEKEN, arme = true) => bewege(kuekenKlein(arme ? 2.3 : 0.45, f, STREIF(f)), [0, 0, 0], [0, 0, 0], 0.815);
// Kopfschmuck, der für den alten, tieferen und größeren Kopf gebaut wurde (Mitte bei 1,12, Halbmesser 0,5), sitzt damit auf dem Helm
export const aufKopf = (...x) => bewege(x.flat(9), [0, 0.458, 0], [0, 0, 0], 0.77);
export const mitHut = (f, hut, arme = true) => [...wicht(f, arme), ...bewege(hut, WICHTKOPF, [0, 0, 0], 0.77)];
// Noch einfacher, wenn zehn auf einmal da sind
export const sitzer = f => [t(Rohr(0.27, 0.33, 0.6, 6), f, [0, 0.36, 0]), t(Kugel(0.34, 0), f, [0, 0.94, 0.02], [0.2, 0.3, 0]), visier(0.37, [0, 0.94, 0.02], 4, 2), t(kasten(0.4, 0.5, 0.2), 0xaab4c4, [0, 0.5, -0.32])];
// Mit Armen und Beinen, aber nur rund 110 Dreiecke, 2,1 hoch
export const knirps = (f = KUEKEN) => [t(new THREE.CylinderGeometry(0.43, 0.32, 0.62, 6), f, [0, 0.98, 0], [0, 0, 0], [1, 1, 0.84]), t(Kugel(0.5, 0), f, [0, 1.62, 0.02], [0.2, 0.3, 0]), visier(0.52, [0, 1.62, 0.03], 4, 2), t(kasten(0.6, 0.76, 0.28), 0xaab4c4, [0, 1.02, -0.42]), ...[-1, 1].flatMap(q => [t(kasten(0.24, 0.72, 0.28), f, [q * 0.18, 0.36, 0]), t(kasten(0.17, 0.62, 0.2), STREIF(f), [q * 0.52, 0.96, 0.06], [0, 0, q * 0.35])])];
// Winzig, für hundert auf einmal: 26 Dreiecke, rund 1 hoch
export const punkt = f => [t(new THREE.CylinderGeometry(0.2, 0.26, 0.56, 5, 1, true), f, [0, 0.28, 0]), t(new THREE.OctahedronGeometry(0.28), f, [0, 0.74, 0], [0, 0.4, 0]), visier(0.29, [0, 0.74, 0.01], 2, 2)];
