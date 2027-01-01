// Kleine Zutaten für Reisewelten, Fundstücke und Denkmäler: Gesichter, Blätter, Noten, Steine, Pilze, Kakteen, Wollmäuse
import { THREE, V, t, Kugel, Rohr, Kegel, Dreh, Schlauch, Dreiecke, bewege, PI } from './bausteine.js';
import { kasten } from './grundlagen.js';
import { AN } from './bausatz.js';
import { NACHT, mal, scheibe } from './figuren.js';

export const WEISS = 0xf4f6ff, GOLD = 0xffc21f, ROT = 0xe8344e, ORANGE = 0xff7a2f, DUNKEL = 0x3a3478, GRUEN = 0x3fae5a, HELL = 0x63cf74;
// Zufall, der immer gleich bleibt, und eine Runde von 0 bis 1, die sich v mal je Sekunde wiederholt
export const los = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
export const umlauf = (T, v, ab = 0) => (((T - AN) * v + ab) % 1 + 1) % 1;
export const augen = (x, y, z, g, f = NACHT) => [-1, 1].map(q => t(scheibe(g, 8), f === 0xffffff || f === 0xfdfbf5 ? 0x23252f : f, [q * x, y, z]));
// Früher ein lachender Mund. Im Film-Look lacht nichts mehr, was kein Lebewesen mit eigenem Gesicht ist: Es bleibt ein Punkt, den niemand sieht
export const laecheln = (r, y, z, f = NACHT) => t(Dreiecke([[[0, y, z - 0.02], [0.001, y, z - 0.02], [0, y + 0.001, z - 0.02]]]), f);
export const feld = punkte => { const f = new THREE.Shape(); punkte.forEach(([x, y], i) => f[i ? 'lineTo' : 'moveTo'](x, y)); return new THREE.ShapeGeometry(f); };
export const note = f => [t(Kugel(0.13, 0), f, [0, 0, 0], [0, 0, 0.4], [1.25, 0.95, 0.7]), t(kasten(0.05, 0.5, 0.05), f, [0.13, 0.26, 0]), t(kasten(0.24, 0.13, 0.05), f, [0.23, 0.46, 0], [0, 0, -0.4])];
// n Dinge steigen von ort auf und verschwinden wieder
export const steigt = (b, n, ort, form, hoch = 1.5, v = 0.4, breit = 0.22) => { for (let i = 0; i < n; i++) b.dreht(c => form(c, i), ort, (o, T) => { const u = umlauf(T, v, i / n + 0.35); o.position.set(ort[0] + Math.sin(u * 7 + i * 2) * breit, ort[1] + u * hoch, ort[2] + Math.cos(u * 5 + i) * breit * 0.6); o.scale.setScalar(Math.sin(u * PI) ** 0.6 + 0.01); o.rotation.z = Math.sin(u * 9 + i) * 0.3; }); };
export const brocken = (r, f, i = 0) => { const g = new THREE.IcosahedronGeometry(r, 1), p = g.attributes.position, da = new Map(); for (let k = 0; k < p.count; k++) { const s = [p.getX(k), p.getY(k), p.getZ(k)].map(x => x.toFixed(3)).join(); if (!da.has(s)) da.set(s, 0.72 + 0.5 * los(da.size * 3 + i * 17)); const m = da.get(s); p.setXYZ(k, p.getX(k) * m, p.getY(k) * m, p.getZ(k) * m); } return t(g, f, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0.08); };
// Ein Blatt wächst nach +x, hebt sich und hängt am Ende; pflanze: ein Büschel davon
export const blatt = (lang, breit, hoch, f, g, haengt = 0.9) => { const n = 5, p = i => { const u = i / n, b = breit * Math.max(0, Math.sin(Math.min(1, u * 0.95 + 0.05) * PI)) ** 0.75, x = lang * u, y = hoch * Math.sin(u * PI * haengt); return [[x, y + b * 0.25, b], [x, y, 0], [x, y + b * 0.25, -b]]; }, li = [], re = []; for (let i = 0; i < n; i++) { const A = p(i), B = p(i + 1); re.push([A[0], B[0], A[1]], [B[0], B[1], A[1]]); li.push([A[1], B[1], A[2]], [B[1], B[2], A[2]]); } return [t(Dreiecke(re), f), t(Dreiecke(li), g)]; };
export const pflanze = (n, lang, breit, hoch, f, g, ab = 0) => mal(n, i => bewege(blatt(lang * (0.85 + 0.3 * los(i + ab)), breit, hoch * (0.8 + 0.5 * los(i + ab + 9)), f, g), [0, 0, 0], [0, i / n * 6.283 + ab, 0]));
export const pilzkappe = (r, f, y, x = 0) => [t(new THREE.SphereGeometry(r, 13, 6, 0, 6.283, 0, PI * 0.52), f, [x, y, 0], [0, 0, 0], [1, 0.78, 1]), mal(8, i => { const a = i * 2.4, e = 0.3 + (i % 3) * 0.32, d = V(Math.sin(e) * Math.cos(a), Math.cos(e) * 0.78, Math.sin(e) * Math.sin(a)), n = V(d.x, d.y / 0.6, d.z).normalize(), u = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), n), 'ZYX'); return t(scheibe(r * (0.13 + (i % 2) * 0.06), 8), 0xfff6e8, [x + d.x * r * 1.02, y + d.y * r * 1.02, d.z * r * 1.02], [u.x, u.y, u.z]); })];
export const stamm = (h, r) => [t(Dreh([[r * 0.85, 0], [r, h * 0.3], [r, h * 0.78], [r * 0.7, h * 0.95], [0, h]], 9), m => Math.round(Math.atan2(m.z, m.x) * 4.5 / PI) % 2 ? GRUEN : HELL)];
export const bluete = (x, y, z, f = 0xff5fa8) => [mal(5, i => t(Kugel(0.09, 0), f, [x + Math.cos(i * 1.257) * 0.11, y, z + Math.sin(i * 1.257) * 0.11], [0, 0, 0], [1, 0.6, 1])), t(Kugel(0.07, 0), GOLD, [x, y + 0.04, z])];
export const kristall = (h, r, f) => [t(Rohr(r * 0.86, r * 0.7, h * 0.72, 6), f, [0, h * 0.34, 0]), t(Kegel(r * 0.86, h * 0.3, 6), f, [0, h * 0.85, 0])];
// Weicher Ball aus Flusen mit Mauseohren, rund 0,8 hoch
export const wollmaus = (f, g) => [t(Kugel(0.31, 1), f, [0, 0.3, 0]), mal(12, i => { const y = 0.9 - (i + 0.5) / 12 * 1.7, a = i * 2.4 + 1.1, q = Math.sqrt(1 - y * y), x = Math.cos(a) * q, z = Math.sin(a) * q; return z > 0.62 ? [] : t(Kugel(0.15 + los(i) * 0.05, 0), i % 3 ? f : g, [x * 0.27, 0.3 + y * 0.25, z * 0.27], [i, i * 2, 0]); }), [-1, 1].flatMap(q => [t(Rohr(0.15, 0.15, 0.05, 9), f, [q * 0.23, 0.6, 0.02], [PI / 2, 0, 0]), t(scheibe(0.095, 8), 0xffa9c4, [q * 0.23, 0.6, 0.055])]), augen(0.115, 0.37, 0.305, 0.095, WEISS), augen(0.105, 0.36, 0.315, 0.05), t(Kugel(0.045, 0), 0xff7aa0, [0, 0.27, 0.32]), t(Schlauch([[0, 0.14, -0.26], [0.2, 0.08, -0.5], [0.42, 0.2, -0.48], [0.5, 0.42, -0.4]], 0.028, 4), 0xffa9c4)];
