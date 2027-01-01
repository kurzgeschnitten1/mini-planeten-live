// Kleine Küken und ihre Sachen, für Raketenteile und Planetenteile. Alle schauen nach +z und stehen mit den Füßen bei y = 0
import { THREE, t, Kugel, Rohr, Kegel, bewege, PI } from './bausteine.js';
import { kasten } from './grundlagen.js';

export const KUEKEN = 0xffe06a, NACHT = 0x1b1740, SCHNABEL = 0xff8f1f, BUNT = [KUEKEN, 0xffffff, 0xffa9cf, 0x9fe8c0, 0xa9c8ff, 0xffb37a];
export const scheibe = (r, n = 8) => new THREE.CircleGeometry(r, n), mal = (n, f) => Array.from({ length: n }, (_, i) => f(i)).flat();
// Stab von a nach b
export const stab = (a, b, d, f, n = 6) => { const A = new THREE.Vector3(...a), v = new THREE.Vector3(...b).sub(A), g = new THREE.CylinderGeometry(d, d, v.length(), n); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().normalize())); const m = A.addScaledVector(v, 0.5); return t(g, f, [m.x, m.y, m.z]); };
// Nur der Kopf, Halbmesser 0,5 um die Mitte
export const kopf = (f = KUEKEN) => [t(Kugel(0.5, 1), f), t(Kegel(0.16, 0.32, 4), SCHNABEL, [0, -0.07, 0.56], [PI / 2, 0, 0]), ...[-1, 1].map(q => t(scheibe(0.115, 7), NACHT, [q * 0.2, 0.12, 0.475], [-0.15, q * 0.35, 0]))];
// Hüte sitzen auf einem Kopf mit der Mitte bei 0
export const pudel = f => [t(Kegel(0.47, 0.62, 8), f, [0, 0.55, 0]), t(new THREE.CylinderGeometry(0.5, 0.52, 0.18, 8, 1, true), 0xf4f6ff, [0, 0.29, 0]), t(Kugel(0.17, 0), 0xf4f6ff, [0, 0.92, 0])];
export const zylinder = (f = 0x2b2360, band = 0xe8344e) => [t(Rohr(0.62, 0.62, 0.08, 10), f, [0, 0.36, 0]), t(Rohr(0.42, 0.38, 0.62, 10), f, [0, 0.7, 0]), t(new THREE.CylinderGeometry(0.4, 0.4, 0.14, 10, 1, true), band, [0, 0.48, 0])];
export const strohhut = (f = 0xffd98a, band = 0x3f8cff) => [t(Rohr(0.8, 0.8, 0.07, 10), f, [0, 0.33, 0]), t(Rohr(0.34, 0.44, 0.34, 10), f, [0, 0.52, 0]), t(new THREE.CylinderGeometry(0.46, 0.46, 0.12, 10, 1, true), band, [0, 0.42, 0])];
export const partyhut = f => [t(Kegel(0.36, 0.8, 7), f, [0, 0.72, 0]), t(Kugel(0.13, 0), 0xffffff, [0, 1.14, 0])];
export const stirnband = f => [t(new THREE.CylinderGeometry(0.51, 0.52, 0.16, 10, 1, true), f, [0, 0.24, 0])];
export const katze = () => [t(Kugel(0.54, 1), 0xffdf9e), t(Kugel(0.2, 0), 0xffffff, [0, -0.15, 0.42], [0, 0, 0], [1.3, 0.8, 0.8]), ...[-1, 1].flatMap(q => [0.08, -0.12].map(y => t(kasten(0.2, 0.07, 0.3), 0xb9572a, [q * 0.5, y, 0.12], [0, 0, q * 0.15]))), ...[-1, 1].flatMap(q => [t(Kegel(0.2, 0.42, 4), 0xffdf9e, [q * 0.32, 0.52, 0], [0, PI / 4, -q * 0.3]), t(scheibe(0.12, 7), 0x1f9d5a, [q * 0.2, 0.1, 0.51], [-0.1, q * 0.35, 0])]), t(new THREE.OctahedronGeometry(0.1), 0xff5f8a, [0, -0.07, 0.6]), t(Rohr(0.42, 0.36, 0.2, 8), 0x27409a, [0, 0.5, 0.02]), t(kasten(0.6, 0.06, 0.34), NACHT, [0, 0.42, 0.36])];
// Ein ganzes Küken mit hochgerissenen Flügeln, rund 1,7 hoch
export const wicht = (f = KUEKEN, fluegel = true) => [t(Kugel(0.52, 0), f, [0, 0.45, 0], [0, 0.6, 0]), ...bewege(kopf(f), [0, 1.12, 0.04]), ...(fluegel ? [-1, 1].map(q => t(Kegel(0.17, 0.62, 3), 0xffc21f, [q * 0.62, 0.86, 0], [0, 0, -q * 0.55], [1, 1, 0.5])) : [])];
export const mitHut = (f, hut, fluegel = true) => [...wicht(f, fluegel), ...bewege(hut, [0, 1.12, 0.04])];
// Noch einfacher, wenn zehn auf einmal da sind
export const sitzer = f => [t(Kugel(0.42, 0), f, [0, 0.35, 0], [0, 0.6, 0]), t(Kugel(0.4, 0), f, [0, 0.92, 0.05], [0.2, 0.3, 0]), t(Kegel(0.13, 0.28, 4), SCHNABEL, [0, 0.9, 0.48], [PI / 2, 0, 0]), ...[-1, 1].map(q => t(scheibe(0.09, 6), NACHT, [q * 0.17, 1.06, 0.42]))];
// Winzig, für hundert auf einmal: 26 Dreiecke, rund 1 hoch
export const punkt = f => [t(Kugel(0.42, 0), f, [0, 0.42, 0], [0, 0.4, 0], [0.9, 1.2, 0.9]), t(Kegel(0.14, 0.26, 3), SCHNABEL, [0, 0.62, 0.42], [PI / 2, 0, 0])];
