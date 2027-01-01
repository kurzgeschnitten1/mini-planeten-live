// Die Rennstrecken: zehn Landschaften für den kleinen Planeten unter dem Rennen, dazu passende Tore und ein passender Himmel.
// nr: das wievielte Rennen es ist (zählt dienst/regeln/ereignisse.mjs). Nach zehn Rennen kommt dieselbe Landschaft wieder, aber mit anderen Farben, anderer Anordnung und anderen Toren
import { THREE, V, PI, t, Kiste, Kugel, Rohr, Kegel, bewege, auf, kuekenKlein } from './bausteine.js';
import { modell } from './ereignisdinge.js';
import { mal, scheibe, stab } from './figuren.js';
import { los } from './zutaten.js';
import { farbmix, wert } from './vielfalt.js';

const L = (i, k) => los(i * 7.31 + k * 3.17), FENSTER = 0xffe6a8;
const fels = (f, i, h, b = 1) => t(Kugel(1, 1), f, [0, h * 0.3, 0], [L(i, 1) * 3, L(i, 2) * 6, 0], [b, h, b * 0.8], 0.3);
const tanne = (x, z, h, f) => [t(Rohr(0.09, 0.13, h * 0.3, 5), 0x4a3a2c, [x, h * 0.15, z]), [0, 1, 2].map(k => t(Kegel(h * (0.27 - k * 0.06), h * 0.42, 7), f, [x, h * (0.38 + k * 0.23), z], [0, k, 0]))];
const fensterwand = (b, h, x, z, i) => mal(Math.floor(h / 0.5), r => mal(Math.max(1, Math.floor(b / 0.36)), s => L(i + r * 5, s) > 0.42 ? t(Kiste(0.17, 0.2, 0.05, 0.01), FENSTER, [x - b / 2 + 0.24 + s * 0.36, 0.4 + r * 0.5, z]) : null)).flat().filter(Boolean);
const nadel = (f, i, h, k) => t(Kegel(0.16 + h * 0.12, h, 5), f, [(k - 1) * 0.55, h * 0.42, (L(i, k) - 0.5) * 0.9], [(L(i, k + 3) - 0.5) * 0.5, k, (1 - k) * 0.3 + (L(i, k + 6) - 0.5) * 0.25]);

// boden: vier Töne, bahn: Fahrbahn, rand: Lichtkante, pfeil: Richtungspfeile, himmel: wie in himmel() (grundlagen.js)
// hinten(i): steht hinter der Bahn am Horizont, vorn(i): liegt vor der Bahn. Beides gibt Teile je Stoff zurück
const LAND = [
  { name: 'Canyon', boden: [0x8a4a2c, 0x7a4026, 0x965434, 0x6e3a24], bahn: 0x352721, rand: 0xffd9a0, himmel: [0x3a1f1c, 0x7a3f28, 0xffb070, 0.4, 0.85],
    hinten: i => ({ matt: i % 3 === 1 ? [t(new THREE.TorusGeometry(1.7, 0.5, 5, 9, PI), 0x8f5032, [0, 0, 0], [0, 0.2, 0], [1, 1.25, 1], 0.14)] : mal(4, k => t(Rohr(1.25 - k * 0.14, 1.5 - k * 0.14, 0.62 + L(i, k) * 0.4, 8), k % 2 ? 0xa8623c : 0x7e432a, [0, 0.3 + k * 0.72, 0], [0, k * 0.4 + i, 0], [1, 1, 0.8], 0.08)) }),
    vorn: i => ({ matt: [fels(0x6f3c26, i, 0.5 + L(i, 1) * 0.5, 0.7), bewege([fels(0x84492e, i + 3, 0.4, 0.45)], [1.2, 0, 0.5])] }) },
  { name: 'Eisfeld', boden: [0x93aebf, 0xa8c0ce, 0x7f9db1, 0xbacfd9], bahn: 0x22303e, rand: 0x8fdcff, himmel: [0x142a44, 0x2f5a7a, 0xbfe4f0, 0.5, 0.85],
    hinten: i => i % 4 === 1 ? { matt: [t(Kiste(1.9, 1.0, 1.3, 0.12), 0xb8632e, [0, 0.6, 0]), t(Kiste(2.1, 0.16, 1.5, 0.05), 0xd8e2e8, [0, 1.18, 0]), stab([0.8, 1.1, 0], [0.8, 3.4, 0], 0.05, 0x8a929c, 5)], licht: [t(Kiste(0.5, 0.34, 0.06, 0.02), FENSTER, [-0.4, 0.68, 0.66]), t(Kugel(0.1, 0), 0xff5a4a, [0.8, 3.45, 0])] } : { glanz: mal(3, k => nadel([0xb8dcea, 0x9cc8dc, 0xd4ecf4][k], i, 1.6 + L(i, k) * 2.2, k)) },
    vorn: i => ({ glanz: mal(3, k => bewege([nadel(0xa8d0e0, i + 5, 0.5 + L(i, k) * 0.5, k)], [k * 0.3, 0, 0])) }) },
  { name: 'Nachtstadt', boden: [0x23262e, 0x1d2028, 0x2a2e38, 0x20242c], bahn: 0x101218, rand: 0x58d0f0, himmel: [0x1a1f3a, 0x3a2f5a, 0xff9a5a, 0.25, 0.8],
    hinten: i => { const h = 1.8 + L(i, 1) * 3.2, h2 = 1.2 + L(i, 2) * 2; return { matt: [t(Kiste(1.2, h, 1.1, 0.06), 0x343a48, [-0.5, h / 2, 0]), t(Kiste(0.95, h2, 0.9, 0.05), 0x2b303c, [0.75, h2 / 2, 0.2]), stab([-0.5, h, 0], [-0.5, h + 0.9, 0], 0.03, 0x6a7280, 4)], licht: [...fensterwand(1.2, h - 0.3, -0.5, 0.57, i), ...fensterwand(0.95, h2 - 0.2, 0.75, 0.67, i + 9), t(Kugel(0.08, 0), 0xff4a3a, [-0.5, h + 0.95, 0])] }; },
    vorn: i => ({ licht: [t(Kiste(2.2, 0.05, 0.07, 0.01), i % 2 ? 0x3aa0c8 : 0xd8843a, [0, 0.07, 0]), t(Kiste(0.07, 0.05, 1.6, 0.01), 0x3a6a8a, [0.9, 0.07, 0])], matt: [t(Kiste(0.9, 0.3, 0.7, 0.05), 0x2f3440, [-0.6, 0.15, 0.5])] }) },
  { name: 'Vulkan', boden: [0x2a2422, 0x332a26, 0x241f1e, 0x3a2e28], bahn: 0x171413, rand: 0xff8a3a, himmel: [0x2a1414, 0x5a241c, 0xff7a3a, 0.35, 0.88],
    hinten: i => { const h = 1.8 + L(i, 1) * 1.9; return i % 2 ? { matt: [t(new THREE.CylinderGeometry(0.45, 1.9, h, 9, 1, true), 0x2f2623, [0, h / 2 - 0.1, 0], [0, i, 0], [1, 1, 0.9], 0.13)], licht: [t(scheibe(0.44, 9), 0xff7a2a, [0, h - 0.16, 0], [-PI / 2, 0, 0]), t(Kiste(0.12, h * 0.7, 0.1, 0.03), 0xff6a24, [0.42, h * 0.52, 0.86], [-0.62, 0, 0.2])] } : { matt: mal(4, k => t(Rohr(0.34, 0.38, 1.1 + L(i, k) * 1.6, 6), k % 2 ? 0x3a312d : 0x2c2522, [(k - 1.5) * 0.6, 0.6, (k % 2) * 0.5])) }; },
    vorn: i => ({ licht: [t(Kiste(1.7, 0.05, 0.14, 0.02), 0xff6a24, [0, 0.05, 0], [0, L(i, 4) * 2, 0]), t(Kiste(0.9, 0.05, 0.1, 0.02), 0xffa040, [0.7, 0.05, 0.4], [0, L(i, 5) * 3, 0])], matt: [fels(0x2a2321, i, 0.5, 0.6)] }) },
  { name: 'Mondbasis', boden: [0x84848a, 0x76767c, 0x929298, 0x6c6c74], bahn: 0x2c2e36, rand: 0xfff0c8, himmel: [0x14161f, 0x2a2e3e, 0xd8dce8, 0.2, 0.7],
    hinten: i => [{ matt: [t(new THREE.SphereGeometry(1.3, 14, 6, 0, PI * 2, 0, PI / 2), 0xc8ccd4, [0, 0, 0]), t(Kiste(0.8, 0.8, 0.9, 0.08), 0x8a9098, [0, 0.4, 1.15])], licht: [t(Kiste(0.44, 0.44, 0.05, 0.02), FENSTER, [0, 0.45, 1.62]), ...mal(5, k => t(Kugel(0.1, 0), FENSTER, [Math.sin(k * 0.6 - 1.2) * 1.12, 0.72, Math.cos(k * 0.6 - 1.2) * 1.12]))] },
      { matt: [stab([0, 0, 0], [0, 1.9, 0], 0.13, 0x9aa0a8, 6), t(new THREE.ConeGeometry(1.25, 0.55, 14, 1, true), 0xd8dce2, [0, 2.3, 0.15], [PI + 0.75, 0, 0])], licht: [t(Kugel(0.1, 0), 0xff5a4a, [0, 2.75, 0.55])] },
      { matt: mal(3, k => [stab([(k - 1) * 1.15, 0, 0], [(k - 1) * 1.15, 0.9, 0], 0.05, 0x8a9098, 4)]).flat(), glanz: mal(3, k => t(Kiste(1.0, 0.06, 1.3, 0.01), 0x24406a, [(k - 1) * 1.15, 1.05, 0], [0.65, 0, 0])) }][i % 3],
    vorn: i => ({ matt: [t(Rohr(1.1, 1.3, 0.2, 12), 0x9c9ca2, [0, 0.03, 0]), t(scheibe(0.9, 12), 0x54545c, [0, 0.145, 0], [-PI / 2, 0, 0])] }) },
  { name: 'Nadelwald', boden: [0x3a4a30, 0x44563a, 0x324228, 0x4c5a3c], bahn: 0x2a2822, rand: 0xffe0a0, himmel: [0x16302a, 0x2f5a4a, 0xa8e0b0, 0.6, 0.85],
    hinten: i => i % 5 === 1 ? { matt: [t(Kiste(1.7, 1.0, 1.2, 0.05), 0x5a4230, [0, 0.5, 0]), t(Kegel(1.45, 0.9, 4), 0x3a3634, [0, 1.42, 0], [0, PI / 4, 0]), ...tanne(1.5, -0.3, 2.3, 0x2c4430), ...tanne(-1.5, 0, 1.9, 0x36503a)].flat(3), licht: [t(Kiste(0.34, 0.34, 0.05, 0.02), FENSTER, [-0.4, 0.55, 0.62]), t(Kiste(0.34, 0.34, 0.05, 0.02), FENSTER, [0.4, 0.55, 0.62])] } : { matt: mal(5, k => tanne((k - 2) * 0.72 + L(i, k) * 0.3, L(i, k + 4) * 1.1 - 0.5, 1.6 + L(i, k + 8) * 1.5, [0x2a4230, 0x34503a, 0x3c5a40][k % 3])).flat(3) },
    vorn: i => ({ matt: i % 2 ? [fels(0x5e6058, i, 0.45, 0.6)] : [tanne(0, 0, 1.0, 0x3c5a40), tanne(0.7, 0.3, 0.7, 0x2f4a34)].flat(3) }) },
  { name: 'Werft', boden: [0x4a5058, 0x40464e, 0x545b64, 0x3a4048], bahn: 0x1d2026, rand: 0xffb84a, himmel: [0x1a2430, 0x34485a, 0xffc48a, 0.45, 0.8],
    hinten: i => [{ matt: [stab([0, 0, 0], [0, 3.6, 0], 0.16, 0xc8892e, 4), stab([-1.2, 3.5, 0], [2.6, 3.5, 0], 0.13, 0xc8892e, 4), stab([0, 4.3, 0], [2.4, 3.55, 0], 0.04, 0x8a8f98, 4), stab([1.9, 3.5, 0], [1.9, 2.0, 0], 0.03, 0x8a8f98, 4), t(Kiste(0.8, 0.5, 0.6, 0.04), 0x5a7482, [1.9, 1.8, 0]), t(Kiste(0.7, 0.6, 0.6, 0.04), 0x6a7078, [-1.1, 3.2, 0])], licht: [t(Kugel(0.1, 0), 0xff4a3a, [0, 4.35, 0])] },
      { matt: mal(6, k => t(Kiste(1.5, 0.62, 0.7, 0.04), [0x8a4630, 0x3a6a7c, 0xa8843a, 0x5a6670, 0x6a7a4a, 0x7a4a3a][(k + i) % 6], [(k % 2) * 1.6 - 0.8, 0.32 + Math.floor(k / 2) * 0.64, L(i, k) * 0.15])) },
      { matt: [t(Rohr(0.85, 0.85, 2.0, 14), 0xb8bcc2, [-0.6, 1.0, 0]), t(Kugel(0.85, 2), 0xa8acb2, [-0.6, 2.0, 0], [0, 0, 0], [1, 0.4, 1]), t(Rohr(0.5, 0.5, 2.8, 12), 0x8a5a3a, [1.0, 1.4, 0.1])], licht: [t(Kiste(0.06, 1.6, 0.06, 0.01), 0xffd890, [-0.6, 1.1, 0.87])] }][i % 3],
    vorn: i => ({ matt: [stab([-1.3, 0.14, 0], [1.3, 0.14, 0], 0.14, 0x7a6a5a, 6), stab([-1.3, 0.14, 0.4], [1.3, 0.14, 0.4], 0.1, 0x5a6670, 6)], licht: [t(Kugel(0.09, 0), i % 2 ? 0xffb84a : 0x58c8f0, [1.3, 0.3, 0.2])] }) },
  { name: 'Kristallfeld', boden: [0x2c2638, 0x342c42, 0x262030, 0x3a3250], bahn: 0x15121c, rand: 0x80e0d0, himmel: [0x1c1a3a, 0x3a2f62, 0x80d8c8, 0.55, 0.88],
    hinten: i => ({ glanz: mal(2, k => nadel([0x4a7a90, 0x6a5a9a][(i + k) % 2], i, 1.5 + L(i, k) * 1.6, k * 2)), licht: [nadel(i % 2 ? 0x58c8b8 : 0x8a78e0, i + 2, 2.0 + L(i, 5) * 1.6, 1)], matt: [fels(0x2a2434, i, 0.6, 1.2)] }),
    vorn: i => ({ licht: [bewege([nadel(i % 2 ? 0x8a78e0 : 0x58c8b8, i, 0.55, 1)], [0, 0, 0])], matt: [fels(0x332b40, i, 0.35, 0.6)] }) },
  { name: 'Wrackfeld', boden: [0xb8ac96, 0xc4b9a4, 0xa89c86, 0xcec4b2], bahn: 0x3a342c, rand: 0xffa860, himmel: [0x2a2a30, 0x5a5048, 0xf0d8b0, 0.5, 0.8],
    hinten: i => i % 3 ? { matt: mal(5, k => t(new THREE.TorusGeometry(1.5 - Math.abs(k - 2) * 0.2, 0.09, 4, 9, PI * (0.6 + 0.4 * L(i, k))), k % 2 ? 0x7a5a44 : 0x6a6058, [(k - 2) * 0.55, 0, 0], [0, PI / 2 - 0.25, 0])) } : { matt: [t(Rohr(1.0, 1.25, 2.6, 11), 0x8a8078, [0.3, 0.8, 0], [0, 0, 1.15], [1, 1, 1], 0.06), t(Kiste(0.14, 1.6, 1.3, 0.04), 0x8a4a34, [1.3, 1.5, 0], [0, 0, -0.5]), t(Kegel(0.95, 1.1, 11), 0x6a6460, [-1.3, 0.35, 0], [0, 0, 1.3])], licht: [t(Kugel(0.12, 0), 0xff7a3a, [1.0, 1.9, 0.7])] },
    vorn: i => ({ matt: [t(Kiste(1.0, 0.07, 0.7, 0.02), 0x8a7f70, [0, 0.12, 0], [0.16, L(i, 3) * 3, 0.1]), t(Kiste(0.5, 0.06, 0.4, 0.02), 0x8a4a34, [0.8, 0.1, 0.3], [0, L(i, 4) * 3, 0.2])] }) },
  { name: 'Ruinen', boden: [0x7c6e54, 0x70634b, 0x887a5e, 0x675a44], bahn: 0x2e2a24, rand: 0xa8e8d8, himmel: [0x24303a, 0x4a5a5a, 0xf0d890, 0.6, 0.86],
    hinten: i => i % 3 === 1 ? { matt: [t(Kegel(0.62, 4.0, 4), 0x8c7e62, [0, 2.0, 0], [0, PI / 4, 0]), t(Kiste(1.3, 0.4, 1.3, 0.05), 0x6f634c, [0, 0.2, 0])], licht: [t(Kiste(0.09, 1.9, 0.05, 0.01), 0x8af0d8, [0, 1.3, 0.36], [-0.11, 0, 0])] } : { matt: mal(4, k => { const h = [2.6, 2.6, 1.2, 2.0][(k + i) % 4]; return [t(Rohr(0.25, 0.29, h, 9), 0xa0916f, [(k - 1.5) * 0.95, h / 2, 0]), t(Kiste(0.68, 0.18, 0.68, 0.03), 0x8a7c5e, [(k - 1.5) * 0.95, h, 0])]; }).flat().concat([t(Kiste(1.9, 0.34, 0.6, 0.04), 0x94866a, [-0.95, 2.8, 0], [0, 0, (i % 2) * 0.06])]) },
    vorn: i => ({ matt: [t(Kiste(0.8, 0.44, 0.5, 0.05), 0x8a7c5e, [0, 0.2, 0], [0.1, L(i, 3) * 3, 0.14]), t(Rohr(0.26, 0.26, 0.9, 9), 0x9a8c6c, [0.9, 0.24, 0.3], [PI / 2, 0, L(i, 5) * 3])] }) },
];
export const LANDSCHAFTEN = LAND.map(l => l.name);
// Nicht der Reihe nach: Erst kommen alle zehn dran, in jeder Runde anders gemischt
export const landVon = nr => { const runde = Math.floor(nr / LAND.length); return ((nr % LAND.length) * [3, 7, 9, 1][runde % 4] + runde * 3) % LAND.length; };
export const rennhimmel = nr => LAND[landVon(nr)].himmel;

// Der Planet unter der Strecke. Man sieht nur seinen oberen Rand, er dreht sich unter den Raketen weg. R: Halbmesser in Einheiten der Szene
export const rennplanet = (R, nr = 0) => modell('rennplanet' + nr, b => {
  const l = LAND[landVon(nr)], runde = Math.floor(nr / LAND.length), fremd = LAND[landVon(nr + 4)], ton = (f, i) => runde ? farbmix(f, fremd.boden[i % 4], 0.16 + 0.24 * wert(nr, i)) : f, boden = l.boden.map(ton), saat = nr * 41;
  const ort = (phi, theta) => V(Math.sin(theta) * Math.sin(phi), Math.sin(theta) * Math.cos(phi), Math.cos(theta)), setz = (teile, phi, theta, gross, dreh = 0) => bewege(auf(teile, ort(0, theta), R - 0.05, gross, dreh), [0, 0, 0], [0, 0, -phi]), stell = (x, ...wo) => { for (const [stoff, teile] of Object.entries(x)) b[stoff](setz(teile.flat(4).filter(Boolean), ...wo)); };
  b.matt(t(Kugel(R, 15), m => boden[Math.floor(los(m.x * 3.1 + m.y * 5.7 + m.z * 9.3) * 4)]));
  // Die Rennbahn läuft einmal herum, mit leuchtender Kante. Von a bis c gemessen ab dem Pol, der zur Kamera zeigt
  const band = (a, c, f, h) => t(new THREE.CylinderGeometry(R * Math.sin(a) + h, R * Math.sin(c) + h, R * (Math.cos(a) - Math.cos(c)), 130, 1, true), f, [0, 0, R * (Math.cos(a) + Math.cos(c)) / 2], [PI / 2, 0, 0]);
  b.matt(band(1.33, 1.42, l.bahn, 0.14)); b.licht(band(1.325, 1.33, l.rand, 0.17), band(1.42, 1.425, l.rand, 0.17));
  for (let i = 0; i < 40; i++) {
    const phi = i / 40 * 2 * PI, j = i + saat;
    // Alle zehn Plätze eine Tribüne aus Stahl mit Flutlicht, sonst die Landschaft
    if (i % 10 === 4) { b.matt(setz([t(Kiste(3.4, 0.7, 1.4, 0.06), 0x5a626e, [0, 0.35, 0.5]), t(Kiste(3.4, 1.4, 1.4, 0.06), 0x6c7480, [0, 0.7, -0.7]), [-1.5, 1.5].map(x => stab([x, 1.3, -1], [x, 3.6, -1], 0.07, 0x8a929c, 5)), ...[-1.1, 0, 1.1].flatMap((x, k) => [...bewege(kuekenKlein(2.3), [x, 0.7, 0.5], [0, 0, 0], 0.62), ...bewege(kuekenKlein(2.3), [x + 0.4 - k * 0.1, 1.4, -0.7], [0, 0, 0], 0.62)])].flat(2), phi, 1.52, 0.9)); b.licht(setz([-1.5, 1.5].map(x => t(Kiste(0.7, 0.3, 0.12, 0.03), 0xfff4d8, [x, 3.7, -0.92], [0.3, 0, 0])), phi, 1.52, 0.9)); }
    else stell(l.hinten(j), phi + (L(j, 11) - 0.5) * 0.05, 1.5 + L(j, 12) * 0.035, 0.85 + 0.5 * L(j, 13), (L(j, 14) - 0.5) * 0.9);
    stell(l.vorn(j), phi + 0.06 + L(j, 15) * 0.03, 1.27 - 0.13 * L(j, 16), 0.7 + 0.5 * L(j, 17));
    // Auf der Bahn leuchtende Pfeile, die zeigen, wohin es geht
    b.licht(setz([t(Kiste(0.26, 0.08, 1.3, 0.02), l.rand, [0, 0.22, 0.4], [0, -0.75, 0]), t(Kiste(0.26, 0.08, 1.3, 0.02), l.rand, [0, 0.22, -0.4], [0, 0.75, 0])], phi, 1.375, 0.95));
  }
});
// Ein Tor, durch das alle hindurchfliegen: aus Stahl mit Lampen, Halbmesser 1, rund, sechseckig, achteckig oder eckig. Es steht fast quer zum Bild
const ECKEN = [30, 6, 8, 4, 12];
export const renntor = (nr, k) => { const l = LAND[landVon(nr)], n = ECKEN[(nr + k) % ECKEN.length], f = k ? 0x58c8f0 : l.rand, r = n < 10 ? 1 / Math.cos(PI / n) : 1; return modell(`renntor${nr}_${k}`, b => { b.matt(t(new THREE.TorusGeometry(r, 0.06, 5, n), 0x5f6874, [0, 0, 0], [0, 0, n === 4 ? PI / 4 : 0]), t(new THREE.TorusGeometry(r * 1.07, 0.025, 4, n), 0x39404a, [0, 0, -0.08], [0, 0, n === 4 ? PI / 4 : 0])); b.licht(t(new THREE.TorusGeometry(r * 0.955, 0.016, 4, n), f, [0, 0, 0.03], [0, 0, n === 4 ? PI / 4 : 0]), mal(12, i => { const w = i * PI / 6 + PI / 12; return t(Kugel(0.035, 0), 0xfff7e0, [Math.cos(w) * 1.02, Math.sin(w) * 1.02, 0.06]); })); }); };
