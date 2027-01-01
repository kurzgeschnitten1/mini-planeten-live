// Was die Leute mit den Händen tun: angeln, kochen, bauen mit Kran, die Rakete lackieren. Hier stehen die Modelle dazu, die Bewegung dazu steht in taten.js.
// See, Küche und Kran wachsen mit dem Level der Person (dienst/regeln/handwerk.mjs): Jede Stufe bis 10 bringt ein neues Teil, das den Umriss ändert, danach bleibt es dabei.
// Alle Modelle stehen bei y = 0 und schauen nach +z. Fische schwimmen nach +x, ihre Mitte liegt bei 0, und sie sind rund 1,7 lang, damit man ihre Seite sieht
import { THREE, V, PI, t, Kugel, Rohr, Kegel, Kiste, Reif, Stern, Schlauch, bewege } from './bausteine.js';
import { Bausatz, Vorrat, eckenVon } from './bausatz.js';
import { KRISTALL, kasten } from './grundlagen.js';
import { klemm } from './huhn.js';
import { scheibe, stab, strohhut } from './figuren.js';
import { rohrform } from './bauten/hilfe.js';

// Gewicht eines Fischs, geschrieben wie im Dienst (dienst/regeln/handwerk.mjs, gewicht)
export const kilo = g => g < 1000 ? `${g} g` : `${String(Math.round(g / 100) / 10).replace('.', ',')} kg`;
export const vorrat = new Vorrat(4e5, eckenVon), stufe = l => klemm(Math.floor(l ?? 0), 0, 10), mal = (n, f) => Array.from({ length: n }, (_, i) => f(i)).flat(), im = (n, r, f, a0 = 0) => mal(n, i => { const a = a0 + i / n * 6.283; return f(Math.cos(a) * r, Math.sin(a) * r, a, i); });
export const modell = (wort, bau) => { const laeufe = [], g = vorrat.hole(wort, () => { const b = new Bausatz(); bau(b); return b.fertig(); }).objekt(laeufe); return { g, schritt: T => { for (const f of laeufe) f(T); } }; };
const HOLZ = 0xa9693a, HELLHOLZ = 0xcf9152, STEIN = 0xa7a3c4, GRAU = 0x77739a, GRUEN = 0x3fae55, GELB = 0xffc928, ROT = 0xe8344e, WEISS = 0xf4f6ff, NACHT = 0x1b1740, WASSER = 0x2f9df0, TIEF = 0x1a6fd0;

// ---------- See ----------
// Halbmesser des Wassers, dort sitzt auch der Angler
export const seeweite = l => 0.78 + 0.03 * stufe(l);
export const see = level => { const s = stufe(level); return modell('see' + s, b => {
  const r = seeweite(s); b.matt(t(Rohr(r + 0.13, r + 0.34, 0.5, 22), 0xe9cf92, [0, -0.12, 0]), t(Rohr(r + 0.05, r + 0.05, 0.02, 22), 0xf6e3b0, [0, 0.135, 0]));          // Strand, der ein Stück im Boden steckt
  b.glanz(t(Rohr(r, r, 0.04, 26), WASSER, [0, 0.14, 0]), t(Rohr(r * 0.62, r * 0.62, 0.02, 22), TIEF, [0, 0.165, 0]));
  b.matt(im(6 + (s >> 1), r + 0.14, (x, z, a, i) => t(Kugel([0.17, 0.12, 0.2, 0.14][i % 4], 0), i % 2 ? STEIN : GRAU, [x, 0.12, z], [i, a, 0], [1, 0.75, 1]), 0.5));
  for (const [k, w] of [[0, 0], [1, 1.6]]) b.dreht(c => c.licht(t(Reif(0.5, 0.018, 26), 0xbfeaff, [0, 0, 0], [PI / 2, 0, 0])), [0, 0.185, 0], (o, T) => { const q = (T * 0.31 + w / 3.2) % 1; o.scale.set(0.3 + q * r * 1.55, 1, 0.3 + q * r * 1.55); o.visible = q < 0.92 && k < 2; });
  if (s >= 1) b.matt(mal(5, i => { const a = -2.25 + i * 0.17, x = Math.cos(a) * (r + 0.05), z = Math.sin(a) * (r + 0.05), h = 0.62 + (i % 3) * 0.16; return [t(Rohr(0.018, 0.028, h, 4), GRUEN, [x, h / 2 + 0.08, z]), t(Rohr(0.05, 0.05, 0.2, 6), 0x7a4a2b, [x, h + 0.12, z])]; }));          // Schilf hinten
  if (s >= 2) b.matt(mal(5, i => t(kasten(0.4, 0.05, 0.13), i % 2 ? HOLZ : HELLHOLZ, [-r - 0.12 + i * 0.145, 0.27, 0.12], [0, PI / 2, 0])), [-0.05, 0.29].map(z => t(Rohr(0.035, 0.035, 0.4, 5), 0x7a4a2b, [-r + 0.42, 0.14, z])));          // Steg von links
  if (s >= 3) { const blatt = (x, z, g, f) => [t(Rohr(0.15 * g, 0.15 * g, 0.02, 9), 0x3fbf5f, [x, 0.185, z]), t(Kugel(0.075 * g, 0), f, [x + 0.02, 0.24, z]), im(5, 0.075 * g, (u, v, a) => t(Kegel(0.04 * g, 0.12 * g, 4), f, [x + 0.02 + u, 0.24, z + v], [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9]))]; b.matt(blatt(r * 0.62, 0.42, 1.15, 0xff8fc8), blatt(r * 0.3, 0.62, 0.9, 0xffffff), blatt(r * 0.72, -0.05, 0.85, 0xffe27a)); }
  if (s >= 4) b.dreht(c => c.matt(t(Kiste(0.62, 0.18, 0.3, 0.07), ROT, [0, 0, 0]), t(kasten(0.46, 0.06, 0.2), 0x7a4a2b, [0, 0.08, 0]), t(kasten(0.05, 0.05, 0.3), HELLHOLZ, [0, 0.13, 0]), stab([-0.2, 0.14, 0.05], [0.25, 0.3, 0.32], 0.018, HELLHOLZ)), [r * 0.42, 0.24, -r * 0.5], (o, T) => { o.rotation.set(0.05 * Math.sin(T * 1.7), 0.35, 0.06 * Math.sin(T * 1.3)); });          // Ruderboot
  if (s >= 5) b.matt(bewege([t(Kiste(0.62, 0.5, 0.5, 0.04), 0x5bb6e8, [0, 0.25, 0]), t(Kegel(0.52, 0.36, 4), 0xf4f6ff, [0, 0.67, 0], [0, PI / 4, 0]), t(kasten(0.17, 0.3, 0.04), 0x7a4a2b, [-0.12, 0.16, 0.26]), t(kasten(0.15, 0.14, 0.04), 0xffe690, [0.14, 0.3, 0.26])], [r * 0.45, 0.06, -r - 0.24], [0, 0.1, 0], 1.05));          // Hütte hinten
  if (s >= 6) { b.matt(stab([-r * 0.95, 0, -r * 0.62], [-r * 0.95, 1.15, -r * 0.62], 0.03, 0x7a4a2b)); b.licht(t(Kugel(0.13, 1), 0xffe27a, [-r * 0.95, 1.18, -r * 0.62])); b.schein(t(Kugel(0.28, 1), 0xffb52e, [-r * 0.95, 1.18, -r * 0.62])); }          // Laterne
  if (s >= 7) b.matt(bewege([t(Kugel(0.36, 0), STEIN, [0, 0.12, 0], [0, 0.4, 0], [1.2, 1, 0.9]), t(Kugel(0.26, 0), GRAU, [0.02, 0.45, -0.04], [0.5, 0, 0]), t(kasten(0.13, 0.5, 0.03), 0x9fe4ff, [0, 0.32, 0.3], [-0.16, 0, 0])], [-r * 0.34, 0.06, -r - 0.05]));          // Wasserfall
  if (s >= 8) { b.matt(bewege([t(Rohr(0.15, 0.22, 1.1, 10), m => Math.floor(m.y * 4.2) % 2 ? ROT : WEISS, [0, 0.55, 0]), t(Rohr(0.21, 0.21, 0.06, 10), NACHT, [0, 1.12, 0]), t(Kegel(0.2, 0.2, 10), ROT, [0, 1.46, 0])], [r + 0.2, 0, -r * 0.45])); b.licht(t(Rohr(0.13, 0.13, 0.22, 8), 0xfff3a0, [r + 0.2, 1.25, -r * 0.45])); }          // Leuchtturm
  if (s >= 9) b.glanz(bewege(fischform(GELB, 0xffa82e), [-r * 0.34, 0.98, -r - 0.08], [0, 0, 0.5], 0.4));          // goldener Fisch auf dem Wasserfall
  if (s >= 10) b.licht(mal(9, i => { const q = i / 8, x = -r * 0.95 + (r * 1.95 + 0.2) * q, y = 1.12 + 0.14 * q - 0.34 * Math.sin(q * PI); return t(Kugel(0.055, 0), [ROT, GELB, 0x35c27a, 0x3f8cff][i % 4], [x, y, -r * 0.62 + 0.17 * r * q]); }));          // Lichterkette
}); };

// ---------- Fische ----------
export const auge = (x, y, z, r = 0.11) => [-1, 1].flatMap(q => [t(Kugel(r, 1), 0xffffff, [x, y, q * z], [0, 0, 0], [1, 1, 0.55]), t(Kugel(r * 0.62, 1), NACHT, [x + 0.02, y, q * (z + r * 0.36)], [0, 0, 0], [1, 1, 0.5])]);
const dreieck = (a, b, c, d = 0.05) => { const f = new THREE.Shape(); f.moveTo(...a); f.lineTo(...b); f.lineTo(...c); f.closePath(); const g = new THREE.ExtrudeGeometry(f, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; };
const schwanz = (x, f, g = 1) => [t(dreieck([0, 0], [-0.42 * g, 0.4 * g], [-0.27 * g, 0]), f, [x, 0, 0]), t(dreieck([0, 0], [-0.27 * g, 0], [-0.42 * g, -0.4 * g]), f, [x, 0, 0])];
const flosse = (x, y, f, g = 1, r = 0) => t(dreieck([-0.24, 0], [0.24, 0], [-0.2, 0.36]), f, [x, y, 0], [0, 0, r], [g, g, 1]);
// Schlichter Fisch in einem Stück, auch für die Statue
const fischform = (f, f2) => [t(Kugel(0.62, 1), f, [0.05, 0, 0], [0, 0, 0], [1.12, 0.62, 0.42]), schwanz(-0.55, f2, 1.05), flosse(0, 0.34, f2)].flat();
// Je Fisch: b füllt den Körper, gibt zurück, wo der Schwanz anfängt. hinten: Teile, die mit dem Schwanz schlagen
const FISCHE = {
  // klein, silbern, mit einem Mond auf der Seite
  Mondsardine: { g: 0.86, koerper: b => { b.glanz(t(Kugel(0.6, 2), m => m.y > 0.05 ? 0x8fa4d8 : 0xeaf2ff, [0, 0, 0], [0, 0, 0], [1.35, 0.46, 0.34])); b.licht([-1, 1].map(q => t(Reif(0.13, 0.05, 12, 3.6), 0xffe27a, [0.05, 0.02, q * 0.21], [0, 0, 1.3]))); b.matt(auge(0.52, 0.06, 0.13, 0.09), flosse(-0.05, 0.22, 0x6f86c8, 0.8)); }, hinten: b => b.glanz(schwanz(-0.7, 0x8fa4d8, 0.9)) },
  // gelb, auf dem Rücken stehen Sterne
  Sternbarsch: { g: 0.95, koerper: b => { b.matt(t(Kugel(0.62, 2), m => Math.sin(m.x * 11) > 0.62 && m.y > -0.2 ? 0xff9f1f : 0xffd23f, [0, 0, 0], [0, 0, 0], [1.15, 0.74, 0.44]), auge(0.44, 0.1, 0.2), [[-0.34, 0.5, 0.17], [0, 0.6, 0.22], [0.33, 0.52, 0.16]].map(([x, y, g]) => t(Stern(), 0xff7a2f, [x, y, 0], [0, 0, x], [g, g, 0.24])), t(Kegel(0.06, 0.1, 5), 0xff7a2f, [0.72, -0.05, 0], [0, 0, -1.57])); }, hinten: b => b.matt(schwanz(-0.6, 0xff7a2f, 1.05)) },
  // blau, zieht einen leuchtenden Schweif hinter sich her
  Kometenkarpfen: { g: 1, koerper: b => { b.matt(t(Kugel(0.62, 2), m => m.y > 0.16 ? 0x2458d8 : 0x3f8cff, [0.12, 0, 0], [0, 0, 0], [1.08, 0.72, 0.5]), auge(0.56, 0.12, 0.22), flosse(0.08, 0.4, 0x8fe6ff, 1.15)); }, hinten: b => { b.licht(t(Kegel(0.3, 1.5, 7), 0x8fe6ff, [-1.05, 0, 0], [0, 0, 1.57]), t(Kegel(0.17, 1.9, 6), 0xffffff, [-1.2, 0, 0], [0, 0, 1.57]), t(Kegel(0.13, 1.0, 5), 0x5cc8ff, [-0.9, 0.3, 0], [0, 0, 1.2]), t(Kegel(0.13, 1.0, 5), 0x5cc8ff, [-0.9, -0.3, 0], [0, 0, 1.94])); } },
  // kugelrund mit dicken Backen
  Kugelblubber: { g: 0.95, koerper: b => { b.matt(t(Kugel(0.72, 2), m => m.y < -0.22 ? 0xffe3f0 : 0xff7ab8, [0, 0, 0], [0, 0, 0], [1, 0.97, 0.9]), [-1, 1].map(q => t(Kugel(0.27, 1), 0xff9fcf, [0.42, -0.1, q * 0.38])), auge(0.46, 0.26, 0.38, 0.15), t(Reif(0.1, 0.045, 10), 0xd93f86, [0.72, -0.07, 0], [0, 1.57, 0]), flosse(-0.05, 0.62, 0xd93f86, 0.85), [-1, 1].map(q => t(dreieck([0, 0], [-0.36, 0.16], [-0.34, -0.2]), 0xd93f86, [-0.05, -0.05, q * 0.68], [0, q * 0.5, 0]))); }, hinten: b => b.matt(schwanz(-0.62, 0xd93f86, 0.8)) },
  // lang und spitz, trägt einen Ring wie ein Planet
  Ringhecht: { g: 1.08, koerper: b => { b.matt(t(Kugel(0.6, 2), m => m.y < -0.06 ? 0xe5f7b0 : Math.sin(m.x * 9) > 0.55 ? 0x2c8f52 : 0x55c46a, [0, 0, 0], [0, 0, 0], [1.5, 0.42, 0.36]), t(Kegel(0.17, 0.62, 6), 0x55c46a, [1.02, -0.02, 0], [0, 0, -1.57], [1, 1, 0.8]), auge(0.7, 0.1, 0.15, 0.09), flosse(-0.42, 0.18, 0x2c8f52, 0.9)); b.glanz(t(Reif(0.62, 0.07, 26), GELB, [0, 0, 0], [0.25, 1.35, 0], [1, 0.62, 1]), t(Reif(0.78, 0.035, 26), 0xffe9a8, [0, 0, 0], [0.25, 1.35, 0], [1, 0.62, 1])); }, hinten: b => b.matt(schwanz(-0.82, 0x2c8f52, 1)) },
  // schaut aus einem alten Raumstiefel heraus
  Stiefelfisch: { g: 1, koerper: b => { b.matt(t(Kiste(0.62, 0.95, 0.52, 0.12), 0xd9dff2, [-0.2, -0.05, 0]), t(Kiste(1.1, 0.42, 0.54, 0.14), 0xd9dff2, [0.08, -0.42, 0]), t(kasten(1.16, 0.14, 0.58), 0x5c5890, [0.08, -0.66, 0]), t(kasten(0.68, 0.15, 0.58), 0xff7a2f, [-0.2, 0.36, 0]), t(kasten(0.66, 0.08, 0.56), 0xff7a2f, [-0.2, -0.08, 0])); b.dreht(c => c.matt(t(Kugel(0.34, 2), 0x35c2b0, [0, 0, 0], [0, 0, 0], [1.05, 0.95, 0.78]), auge(0.2, 0.1, 0.2, 0.11), t(Kegel(0.07, 0.12, 5), 0xff9fb0, [0.38, -0.03, 0], [0, 0, -1.57]), flosse(-0.06, 0.26, 0x1f8f86, 0.7)), [-0.12, 0.66, 0], (o, T) => { o.position.y = 0.66 + 0.07 * Math.sin(T * 5); o.rotation.z = 0.12 * Math.sin(T * 3.1); }); }, hinten: null },
  // dunkel mit Zähnen, vorne leuchtet seine Laterne
  Laternenfisch: { g: 1.02, koerper: b => { b.matt(t(Kugel(0.66, 2), m => m.y < -0.24 ? 0x6b58b8 : 0x43358c, [0, 0, 0], [0, 0, 0], [1.05, 0.86, 0.62]), auge(0.4, 0.17, 0.33, 0.13), mal(5, i => t(Kegel(0.055, 0.17, 4), 0xffffff, [0.62 - Math.abs(i - 2) * 0.05, -0.16, (i - 2) * 0.11], [PI, 0, 0.35])), flosse(-0.2, 0.44, 0x7a5fe0, 1), t(rohrform([[0.1, 0.5, 0], [0.42, 0.98, 0], [0.86, 0.86, 0], [0.98, 0.62, 0]], 0.03, 9, 4), 0x7a5fe0)); b.licht(t(Kugel(0.17, 1), 0xfff3a0, [0.99, 0.5, 0])); b.schein(t(Kugel(0.38, 1), 0xffb52e, [0.99, 0.5, 0])); }, hinten: b => b.matt(schwanz(-0.6, 0x7a5fe0, 1)) },
  // breit und flach, schlägt mit den Flügeln
  Nebelrochen: { g: 1.12, kippt: 0.75, koerper: b => { b.matt(t(Kugel(0.5, 2), m => m.y > 0 ? 0xb088ff : 0xefe6ff, [0.05, 0, 0], [0, 0, 0], [1.2, 0.34, 0.7]), auge(0.44, 0.15, 0.16, 0.09)); for (const q of [-1, 1]) b.dreht(c => c.matt(t(dreieck([0.55, 0], [-0.5, 0], [-0.2, 0.95]), 0x9a6bf5, [0, 0, 0], [q * PI / 2, 0, 0], [1, 1, 1])), [0.05, 0, q * 0.12], (o, T) => { o.rotation.x = q * 0.42 * Math.sin(T * 4.2); }); }, hinten: b => b.matt(t(Kegel(0.06, 1.15, 5), 0x7a4fe0, [-0.95, 0, 0], [0, 0, 1.57])) },
  // rot, hinten hat er eine Düse
  Raketenlachs: { g: 1.08, koerper: b => { b.matt(t(Kugel(0.6, 2), m => m.y < -0.1 ? 0xffd9cf : 0xf0503c, [0.1, 0, 0], [0, 0, 0], [1.38, 0.56, 0.44]), auge(0.66, 0.08, 0.2, 0.1), flosse(0.02, 0.27, WEISS, 1.1), flosse(-0.1, -0.24, WEISS, 0.8, PI), t(Rohr(0.2, 0.27, 0.3, 10), 0x4a4680, [-0.8, 0, 0], [0, 0, -1.57]), t(Rohr(0.29, 0.29, 0.09, 10), GELB, [-0.93, 0, 0], [0, 0, 1.57])); b.dreht(c => c.licht(t(Kegel(0.2, 0.85, 7), 0xffa82e, [-0.42, 0, 0], [0, 0, 1.57]), t(Kegel(0.11, 0.55, 6), 0xfff3a0, [-0.28, 0, 0], [0, 0, 1.57])), [-0.97, 0, 0], (o, T) => { o.scale.set(1 + 0.25 * Math.sin(T * 37), 1, 1); }); }, hinten: null },
  // türkis, auf dem Rücken wachsen Kristalle
  Kristallkarpfen: { g: 1.12, koerper: b => { b.glanz(t(Kugel(0.64, 1), 0x2fd6cc, [0, 0, 0], [0, 0, 0], [1.16, 0.7, 0.5], 0.12), [[-0.36, 0.46, 0.17, 0.5], [-0.08, 0.6, 0.24, 0.12], [0.24, 0.52, 0.17, -0.35]].map(([x, y, g, r], i) => t(new THREE.OctahedronGeometry(g), KRISTALL[i], [x, y, 0], [0, 0.6, r], [0.7, 1.7, 0.7])), [-1, 1].map(q => t(new THREE.OctahedronGeometry(0.13), 0xff7ad0, [-0.05, -0.05, q * 0.31], [0, 0, 0.4], [1.3, 1, 0.6]))); b.matt(auge(0.5, 0.1, 0.22)); }, hinten: b => b.glanz(t(new THREE.OctahedronGeometry(0.3), 0x5ce1ff, [-0.86, 0.23, 0], [0, 0, 0.7], [1.3, 0.62, 0.3]), t(new THREE.OctahedronGeometry(0.3), 0x5ce1ff, [-0.86, -0.23, 0], [0, 0, -0.7], [1.3, 0.62, 0.3])) },
  // ganz aus Gold, mit langen Schleierflossen
  Goldflosse: { g: 1.16, koerper: b => { b.glanz(t(Kugel(0.6, 2), 0xffc21f, [0.12, 0, 0], [0, 0, 0], [1.14, 0.74, 0.48]), t(dreieck([0.35, 0], [-0.55, 0], [-0.75, 0.68]), 0xffe27a, [0.12, 0.34, 0]), t(dreieck([0.2, 0], [-0.4, 0], [-0.62, -0.5]), 0xffe27a, [0.1, -0.32, 0])); b.matt(auge(0.58, 0.1, 0.22)); b.licht([-1, 1].map(q => t(Stern(), 0xfffbe0, [0.02, -0.02, q * 0.3], [0, 0, 0.2], [0.1, 0.1, 0.06]))); }, hinten: b => b.glanz(t(dreieck([0, 0], [-0.95, 0.72], [-0.6, 0.06]), 0xffd84a, [-0.5, 0, 0]), t(dreieck([0, 0], [-0.6, -0.06], [-0.95, -0.72]), 0xffd84a, [-0.5, 0, 0])) },
  // der größte von allen, mit langem Bart, und auf seinem Rücken stehen kleine Bäume
  Planetenwels: { g: 1.42, koerper: b => { b.matt(t(Kugel(0.68, 2), m => m.y < -0.16 ? 0x9fc4f5 : Math.sin(m.x * 7 + m.z * 6) > 0.72 ? 0x4f8fe0 : 0x23418f, [0, 0, 0], [0, 0, 0], [1.3, 0.74, 0.66]), t(Kugel(0.42, 1), 0x23418f, [0.66, -0.08, 0], [0, 0, 0], [0.95, 0.62, 1.15]), auge(0.72, 0.17, 0.33, 0.11), [-1, 1].flatMap(q => [t(rohrform([[0.98, -0.08, q * 0.24], [1.28, 0.06, q * 0.5], [1.2, -0.28, q * 0.72], [0.9, -0.56, q * 0.78]], 0.032, 9, 4), 0xbfe0ff), t(rohrform([[0.95, -0.2, q * 0.14], [1.1, -0.42, q * 0.24], [0.96, -0.74, q * 0.3]], 0.028, 7, 4), 0xbfe0ff)]), [[-0.42, 0.42, 0.75], [-0.05, 0.5, 1], [0.28, 0.44, 0.65]].flatMap(([x, y, g]) => [t(Rohr(0.035 * g, 0.045 * g, 0.18 * g, 5), HOLZ, [x, y + 0.07 * g, 0]), t(Kegel(0.17 * g, 0.36 * g, 6), GRUEN, [x, y + 0.3 * g, 0])])); }, hinten: b => b.matt(schwanz(-0.78, 0x4f8fe0, 1.15)) },
};
// Wo die Krone sitzt: vorn, hinten am Kopf, geneigt, Größe
const KRONE = { Mondsardine: [0.3, 0.3, -0.2, 0.85], Sternbarsch: [0.46, 0.42, -0.5, 0.85], Kometenkarpfen: [0.44, 0.45, -0.32, 0.95], Kugelblubber: [0.24, 0.72, -0.3, 1.05], Ringhecht: [0.6, 0.27, -0.2, 0.85], Stiefelfisch: [-0.04, 1.03, -0.12, 0.95], Laternenfisch: [-0.12, 0.6, 0.16, 1], Nebelrochen: [0.3, 0.22, -0.1, 0.9], Raketenlachs: [0.46, 0.35, -0.22, 0.9], Kristallkarpfen: [0.46, 0.42, -0.45, 0.85], Goldflosse: [0.46, 0.42, -0.35, 0.95], Planetenwels: [0.62, 0.42, -0.35, 1.1] };
export const FISCHARTEN = Object.keys(FISCHE), fischgroesse = art => FISCHE[art]?.g ?? 1;
// Ein zappelnder Fisch. krone: Er ist der größte des Tages
export function fisch(art, krone = false) {
  if (!FISCHE[art]) art = 'Mondsardine'; const F = FISCHE[art], [kx, ky, kr, kg] = KRONE[art], o = modell(`fisch${art}${krone ? 1 : 0}`, b => {
    F.koerper(b); if (F.hinten) b.dreht(F.hinten, [0, 0, 0], (o, T) => { o.rotation.y = 0.3 * Math.sin(T * 9); });
    if (krone) b.glanz(bewege([t(Rohr(0.27, 0.24, 0.13, 10), GELB, [0, 0, 0]), im(5, 0.25, (x, z, a) => [t(Kegel(0.075, 0.26, 4), GELB, [x, 0.17, z]), t(Kugel(0.05, 0), ROT, [x, 0.32, z])])].flat(3), [kx, ky, 0], [0, 0, kr], kg));
  });
  if (!F.kippt) return o; const g = new THREE.Group(); o.g.rotation.x = F.kippt; g.add(o.g); return { g, schritt: o.schritt };          // Ein flacher Fisch zeigt seine Oberseite
}

// ---------- Angler, Koch und Maler ----------
export const angelhut = strohhut(0xffd98a, 0x3f8cff), kochhut = () => [t(Rohr(0.4, 0.36, 0.42, 12), 0xffffff, [0, 0.52, 0]), im(5, 0.24, (x, z, a, i) => t(Kugel(0.27, 1), 0xffffff, [x, 0.82, z], [0, a, 0], [1, 0.85, 1])), t(Kugel(0.3, 1), 0xffffff, [0, 0.95, 0]), t(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 12, 1, true), ROT, [0, 0.36, 0])].flat(), malerhut = f => [t(Kugel(0.5, 1), f, [0.06, 0.42, 0], [0, 0, -0.16], [1.12, 0.4, 1.08]), t(Rohr(0.03, 0.03, 0.16, 5), NACHT, [0.02, 0.66, 0])];
// Angelrute: beginnt bei 0 in der Hand, zeigt nach vorn oben. SPITZE: wo ihre Spitze ist
export const RUTENSPITZE = V(0, 1.45, 1.75);
export const rute = () => modell('rute', b => { b.matt(stab([0, -0.25, -0.35], [0, 0.35, 0.5], 0.06, 0x7a4a2b), stab([0, 0.35, 0.5], RUTENSPITZE.toArray(), 0.032, 0xffc928), t(Rohr(0.12, 0.12, 0.09, 9), ROT, [0.07, 0.12, 0.17], [0, 0, 1.57])); });
export const schwimmer = () => modell('schwimmer', b => b.matt(t(Kugel(0.12, 1), m => m.y > 0 ? ROT : WEISS), t(Rohr(0.015, 0.015, 0.2, 4), NACHT, [0, 0.16, 0])));

// ---------- Kochstelle, die zur Küche wird ----------
// Mitte: der große Topf. HERDHOCH: so hoch ist sein Rand
export const topfrand = l => stufe(l) >= 3 ? 1.24 : 0.86;
export const kueche = (level, suppe = 0xff8a3f) => { const s = stufe(level); return modell(`kueche${s}:${suppe}`, b => {
  const gold = s >= 10, herd = s >= 3, y = herd ? 0.72 : 0.36, k = 1 + 0.05 * Math.min(s, 4), topf = gold ? 0xffc21f : 0x47436e;
  b[gold ? 'glanz' : 'matt'](t(Rohr(0.5 * k, 0.4 * k, 0.48, 16), topf, [0, y + 0.24, 0]), t(Reif(0.5 * k, 0.045, 18), gold ? 0xffe27a : 0x6f6a9c, [0, y + 0.48, 0], [PI / 2, 0, 0]), [-1, 1].map(q => t(Reif(0.11, 0.035, 10), gold ? 0xffe27a : 0x6f6a9c, [q * 0.53 * k, y + 0.36, 0], [0, 0, 0])));
  b.matt(t(Rohr(0.46 * k, 0.46 * k, 0.02, 16), suppe, [0, y + 0.482, 0]));
  for (const [x, z, w] of [[-0.18, 0.1, 0], [0.16, 0.16, 1.3], [0.04, -0.18, 2.4]]) b.dreht(c => c.matt(t(Kugel(0.1, 1), suppe, [0, 0, 0], [0, 0, 0], [1, 0.8, 1], 0.1)), [x * k, y + 0.49, z * k], (o, T) => { const q = (T * 1.4 + w) % 1; o.scale.setScalar(0.3 + q); o.visible = q < 0.9; });
  const flammen = (hoch, g) => { for (let i = 0; i < 4; i++) b.dreht(c => c.licht(t(Kegel(0.15 * g, 0.42 * g, 6), i % 2 ? 0xffc21f : 0xff7a1f, [0, 0.2 * g, 0]), t(Kegel(0.08 * g, 0.25 * g, 5), 0xfff3a0, [0, 0.13 * g, 0.05 * g])), [(i - 1.5) * 0.17 * g, hoch, 0.1 * g + (i % 2) * 0.09], (o, T) => { o.scale.set(1, 0.8 + 0.35 * Math.sin(T * (11 + i * 3) + i), 1); o.rotation.z = 0.12 * Math.sin(T * 7 + i); }); };
  if (!herd) { b.matt(im(8, 0.6, (x, z, a, i) => t(Kugel(0.14, 0), i % 2 ? STEIN : GRAU, [x, 0.05, z], [i, a, 0])), [0.5, 1.55, 2.6].map(a => t(Rohr(0.07, 0.07, 0.85, 6), 0x7a4a2b, [0, 0.1, 0], [PI / 2, 0, a]))); flammen(0.05, 1); b.matt(im(3, 0.74, (x, z) => stab([x, 0, z], [0, 1.72, 0], 0.035, HOLZ), -0.52), stab([0, 1.66, 0], [0, y + 0.72, 0], 0.018, NACHT), t(Reif(0.44 * k, 0.02, 12, PI), NACHT, [0, y + 0.44, 0], [0, 0, 0], [1, 0.7, 1])); }          // Feuerstelle mit Dreibein
  else { b.matt(t(Kiste(1.3, 0.72, 0.95, 0.08), 0xc9604a, [0, 0.36, 0]), t(kasten(1.4, 0.1, 1.05), WEISS, [0, 0.72, 0]), t(kasten(0.62, 0.4, 0.05), NACHT, [0, 0.3, 0.47])); flammen(0.13, 0.85); b.matt([-0.52, 0.52].map(x => t(Kugel(0.07, 1), GELB, [x, 0.56, 0.5]))); }          // gemauerter Herd
  if (s >= 1) b.matt(bewege([t(kasten(0.5, 0.32, 0.4), HOLZ, [0, 0.16, 0]), t(kasten(0.54, 0.06, 0.44), HELLHOLZ, [0, 0.33, 0]), [-0.13, 0.02, 0.15].map((x, i) => [t(Kegel(0.07, 0.3, 6), 0xff8a1f, [x, 0.45, 0.02 * i], [PI, 0, 0.2 * (i - 1)]), t(Kegel(0.06, 0.16, 5), GRUEN, [x, 0.66, 0.02 * i])])].flat(2), [1.0, 0, 0.35], [0, -0.3, 0], 1.1));          // Kiste mit Möhren
  if (s >= 2) b.matt(bewege([t(kasten(0.72, 0.07, 0.46), HELLHOLZ, [0, 0.52, 0]), [[-0.3, -0.17], [0.3, -0.17], [-0.3, 0.17], [0.3, 0.17]].map(([x, z]) => t(kasten(0.06, 0.52, 0.06), HOLZ, [x, 0.26, z])), t(Rohr(0.16, 0.11, 0.06, 10), WEISS, [-0.18, 0.58, 0.04]), t(Rohr(0.16, 0.11, 0.06, 10), 0x8fe6ff, [-0.18, 0.64, 0.04]), t(Kugel(0.12, 1), 0xe8344e, [0.16, 0.65, 0.04]), t(Rohr(0.02, 0.02, 0.1, 4), GRUEN, [0.16, 0.78, 0.04])].flat(), [1.08, 0, -0.42], [0, -0.25, 0]));          // Tisch
  if (s >= 4) { b.matt(t(Rohr(0.15, 0.17, 1.25, 8), 0xc9604a, [-0.48, 1.32, -0.34]), t(Rohr(0.2, 0.2, 0.1, 8), WEISS, [-0.48, 1.95, -0.34])); for (let i = 0; i < 3; i++) b.dreht(c => c.matt(t(Kugel(0.15, 1), 0xf4f6ff)), [-0.48, 2.05, -0.34], (o, T) => { const q = (T * 0.45 + i / 3) % 1; o.position.set(-0.48 - 0.25 * q, 2.05 + 0.85 * q, -0.34); o.scale.setScalar(0.4 + 1.1 * q * (1 - q * 0.5)); o.visible = q < 0.88; }); }          // Schornstein, er raucht
  if (s >= 5) b.matt(bewege([t(kasten(0.95, 0.95, 0.06), HELLHOLZ, [0, 0.95, 0]), [0.72, 1.12].map(h => t(kasten(0.92, 0.05, 0.22), HOLZ, [0, h, 0.1])), mal(4, i => t(Rohr(0.07, 0.07, 0.17, 7), [ROT, GRUEN, GELB, 0x3f8cff][i], [-0.33 + i * 0.22, 0.83, 0.12])), mal(3, i => t(Rohr(0.09, 0.09, 0.13, 7), [0xff8a1f, 0x9b5cff, WEISS][i], [-0.26 + i * 0.26, 1.21, 0.12]))].flat(), [0.62, 0, -0.75], [0, -0.12, 0]));          // Gewürzregal
  if (s >= 6) b.matt([-1, 1].map(q => stab([q * 1.02, 0, 0.12], [q * 1.02, 2.02, 0.12], 0.035, WEISS)), mal(8, i => t(kasten(0.3, 0.05, 0.92), i % 2 ? WEISS : ROT, [-1.05 + i * 0.3, 2.16, -0.2], [0.26, 0, 0])), mal(8, i => t(kasten(0.3, 0.17, 0.04), i % 2 ? WEISS : ROT, [-1.05 + i * 0.3, 1.97, 0.25])));          // Markise
  if (s >= 7) { b.matt(bewege([t(kasten(0.6, 0.5, 0.55), 0xc9604a, [0, 0.25, 0]), t(kasten(0.66, 0.06, 0.6), WEISS, [0, 0.52, 0]), t(Rohr(0.24, 0.2, 0.07, 12), NACHT, [0, 0.59, 0]), t(kasten(0.4, 0.04, 0.06), NACHT, [-0.4, 0.61, 0.08]), t(Rohr(0.19, 0.19, 0.04, 12), 0xf5b34a, [0, 0.64, 0])], [-1.12, 0, 0.1], [0, 0.25, 0])); }          // zweite Kochstelle mit Pfanne
  if (s >= 8) b.licht(mal(8, i => t(Kugel(0.06, 0), [GELB, 0x8fe6ff, 0xff9bd2, 0x9fe8c0][i % 4], [-1.03 + i * 0.294, 1.83 - 0.05 * (i % 2), 0.3])));          // Lichterkette an der Markise
  if (s >= 9) { b.matt(t(Kiste(1.0, 0.42, 0.08, 0.03), 0x5a34c4, [0, 2.5, 0.05])); b.licht([-0.27, 0, 0.27].map(x => t(Stern(), 0xffe27a, [x, 2.5, 0.1], [0, 0, 0], [0.11, 0.11, 0.08]))); }          // drei Sterne für die Küche
}); };

// Was am Ende auf dem Teller liegt. Jedes Gericht aus daten/spielplan.json (gerichte) sieht anders aus
const teller = (f = WEISS, r = 0.62) => [t(Rohr(r, r * 0.62, 0.1, 18), f, [0, 0.05, 0]), t(Reif(r * 0.97, 0.03, 20), 0x3f8cff, [0, 0.1, 0], [PI / 2, 0, 0])], schale = (f, inhalt) => [t(Rohr(0.6, 0.32, 0.36, 16), f, [0, 0.18, 0]), t(Reif(0.6, 0.045, 20), WEISS, [0, 0.36, 0], [PI / 2, 0, 0]), t(Rohr(0.55, 0.55, 0.02, 16), inhalt, [0, 0.362, 0])];
const fischlein = (f, ort, dreh = [0, 0, 0], g = 0.6) => bewege(fischform(f, f), ort, dreh, g), flossen = (x = 0.14, f = 0x5cc8ff) => bewege(schwanz(0, f, 1.05), [x, 0.52, 0.02], [0, 0, -PI / 2 + 0.25], 1);
const GERICHTE = {
  Mondsuppe: b => { b.matt(schale(0x5a4fd0, 0xfff0b0)); b.licht(t(Reif(0.2, 0.08, 14, 3.7), 0xffd23f, [0, 0.4, 0], [-PI / 2, 0, 1.2])); },
  Fischsuppe: b => b.matt(schale(0x3f8cff, 0xffa95c), flossen(), t(Kugel(0.1, 1), GRUEN, [-0.25, 0.38, 0.16]), t(Kugel(0.1, 1), ROT, [-0.1, 0.38, -0.25])),
  Sternennudeln: b => { b.matt(schale(ROT, 0xffd98a), [0, 0.7, 1.4, 2.1].map((a, i) => t(Reif(0.3 - i * 0.05, 0.06, 14), 0xffe08a, [0.05 * i, 0.4 + i * 0.07, 0], [PI / 2 + 0.25 * Math.sin(a * 3), 0.2 * i, 0]))); b.licht([[-0.3, 0.2], [0.28, 0.24], [0.05, -0.3]].map(([x, z]) => t(Stern(), 0xffffff, [x, 0.5, z], [-0.7, 0, x], [0.1, 0.1, 0.06]))); },
  Fischstäbchen: b => b.matt(teller(), [[-0.2, 0.17, 0.12], [0.02, 0.17, 0.02], [0.24, 0.17, 0.1], [-0.08, 0.34, 0.06], [0.14, 0.34, 0.05]].map(([x, y, z]) => t(Kiste(0.17, 0.16, 0.66, 0.03), 0xf09a35, [x, y, z], [0, 0.12 * x, 0])), t(Kugel(0.12, 1), WEISS, [-0.42, 0.16, 0.2])),
  Kraterauflauf: b => b.matt(t(Kiste(1.15, 0.34, 0.8, 0.08), 0x3f8cff, [0, 0.17, 0]), t(Kiste(1.0, 0.16, 0.66, 0.05), 0xf2b04a, [0, 0.36, 0]), [[-0.26, 0.1, 0.13], [0.2, -0.08, 0.16], [0.3, 0.17, 0.09]].map(([x, z, r]) => [t(Reif(r, 0.045, 12), 0xffd98a, [x, 0.45, z], [PI / 2, 0, 0]), t(Rohr(r, r, 0.02, 12), 0xc9604a, [x, 0.445, z])])),
  Fischburger: b => b.matt(teller(), t(Rohr(0.42, 0.44, 0.16, 14), 0xe09a45, [0, 0.18, 0]), t(Rohr(0.5, 0.5, 0.05, 9), 0x6fcf5a, [0, 0.29, 0]), fischlein(0xf5a53f, [0.05, 0.38, 0.04], [0.2, 0.2, 0], 0.72), t(Rohr(0.46, 0.46, 0.05, 14), ROT, [0, 0.47, 0]), t(Kugel(0.45, 2), 0xe9a94f, [0, 0.52, 0], [0, 0, 0], [1, 0.62, 1]), im(6, 0.24, (x, z) => t(Kugel(0.035, 0), 0xfff3d6, [x, 0.76, z]))),
  Kometeneintopf: b => b.matt(schale(0x35c27a, 0xc9743f), [[-0.24, 0.12, 0xff8a1f], [0.2, 0.2, GRUEN], [0.1, -0.2, 0xffd23f], [-0.12, -0.22, ROT], [0.3, -0.05, 0xff8a1f]].map(([x, z, f]) => t(Kugel(0.11, 0), f, [x, 0.4, z]))),
  Fischpfanne: b => b.matt(t(Rohr(0.62, 0.52, 0.14, 18), NACHT, [0, 0.08, 0]), t(Kiste(0.75, 0.08, 0.13, 0.03), 0x7a4a2b, [0.95, 0.12, 0]), t(Rohr(0.54, 0.54, 0.02, 16), 0x4a4680, [0, 0.16, 0]), fischlein(0xf5a53f, [0, 0.27, 0.12], [-1.2, 0, 0.1], 0.72), t(Kugel(0.12, 1), 0xffe14d, [-0.28, 0.22, -0.26]), t(Kugel(0.1, 1), GRUEN, [0.2, 0.22, -0.3])),
  Planetenpizza: b => b.matt(t(Rohr(0.72, 0.72, 0.09, 20), 0xe9a94f, [0, 0.05, 0]), t(Rohr(0.62, 0.62, 0.05, 20), 0xffd23f, [0, 0.1, 0]), im(5, 0.38, (x, z) => t(Rohr(0.13, 0.13, 0.04, 10), ROT, [x, 0.14, z])), t(Rohr(0.13, 0.13, 0.04, 10), ROT, [0, 0.14, 0]), im(4, 0.22, (x, z) => t(Kugel(0.05, 0), GRUEN, [x, 0.16, z]), 0.5)),
  Backfisch: b => b.matt(teller(), fischlein(0xf0a03a, [0.03, 0.34, 0], [-0.35, 0, 0.12], 0.95), t(Kugel(0.13, 1), 0xffe14d, [0.36, 0.18, 0.3], [0, 0, 0], [1.2, 0.8, 0.8])),
  Ringelpfannkuchen: b => { b.matt(teller(), [0, 1, 2, 3].map(i => t(Rohr(0.46 - i * 0.02, 0.46 - i * 0.02, 0.1, 16), i % 2 ? 0xf5c06a : 0xe09a45, [0.02 * (i % 2), 0.16 + i * 0.11, 0]))); b.glanz(t(Rohr(0.3, 0.34, 0.05, 12), 0xc04f8f, [0, 0.57, 0]), t(Kugel(0.09, 1), ROT, [0, 0.65, 0])); },
  Fischcurry: b => b.matt(schale(0xffc928, 0xffb52e), flossen(0.1, 0xff7a2f), t(Kugel(0.27, 1), 0xffffff, [-0.24, 0.4, 0.05], [0, 0, 0], [1, 0.7, 1])),
  Nebelknödel: b => b.matt(schale(0x9b5cff, 0xc9743f), [[-0.22, 0.1], [0.22, 0.1], [0, -0.2]].map(([x, z]) => t(Kugel(0.23, 1), 0xffffff, [x, 0.46, z])), t(Kugel(0.07, 0), GRUEN, [0.02, 0.62, 0.08])),
  Räucherfisch: b => b.matt(t(Kiste(1.35, 0.08, 0.72, 0.03), HELLHOLZ, [0, 0.05, 0]), fischlein(0xb8733a, [0.02, 0.32, 0], [-0.4, 0, 0.05], 1.0), t(Kugel(0.12, 1), 0xffe14d, [-0.42, 0.16, 0.22])),
  'Milchstraßentorte': b => { b.matt(teller(), t(Rohr(0.5, 0.5, 0.28, 18), 0x5a34c4, [0, 0.24, 0]), t(Rohr(0.52, 0.52, 0.07, 18), 0xff9bd2, [0, 0.4, 0]), t(Rohr(0.32, 0.32, 0.26, 16), 0x3f8cff, [0, 0.55, 0]), t(Rohr(0.34, 0.34, 0.06, 16), WEISS, [0, 0.69, 0])); b.licht(im(6, 0.51, (x, z, a) => t(Stern(), 0xffe27a, [x, 0.25, z], [0, PI / 2 - a, 0], [0.075, 0.075, 0.05])), t(Stern(), 0xffe27a, [0, 0.88, 0], [0, 0, 0], [0.15, 0.15, 0.12])); },
  Fischplatte: b => { b.glanz(t(Rohr(0.85, 0.72, 0.07, 22), 0xd5dcf0, [0, 0.04, 0], [0, 0, 0], [1, 1, 0.72])); b.matt(fischlein(0xff8f6f, [-0.05, 0.24, 0.28], [-0.6, 0, 0], 0.72), fischlein(0x5cc8ff, [0.05, 0.28, 0], [-0.6, 0, 0], 0.72), fischlein(0xffd23f, [-0.05, 0.32, -0.28], [-0.6, 0, 0], 0.72)); },
  Galaxienbuffet: b => { b.matt(t(Kiste(1.75, 0.1, 0.9, 0.03), 0x5a34c4, [0, 0.05, 0]), bewege([...schale(ROT, 0xffd98a)], [-0.55, 0.1, 0.05], [0, 0, 0], 0.62), bewege([t(Rohr(0.5, 0.5, 0.28, 14), 0xff6fb8, [0, 0.24, 0]), t(Rohr(0.3, 0.3, 0.26, 14), WEISS, [0, 0.5, 0]), t(Kugel(0.1, 1), ROT, [0, 0.7, 0])], [0, 0.05, -0.05], [0, 0, 0], 0.75), bewege([...schale(0x35c27a, 0xff8a3f)], [0.56, 0.1, 0.05], [0, 0, 0], 0.62)); b.licht(t(Stern(), 0xffe27a, [0, 0.78, -0.05], [0, 0, 0], [0.13, 0.13, 0.1])); },
  Festmahl: b => { b.glanz(t(Rohr(0.92, 0.78, 0.08, 22), GELB, [0, 0.04, 0], [0, 0, 0], [1, 1, 0.78])); b.matt(fischlein(0xf5a53f, [0, 0.4, 0], [-0.25, 0, 0.06], 1.25), im(9, 0.72, (x, z, a, i) => t(Kugel(0.1, 0), [ROT, GRUEN, 0xffe14d][i % 3], [x, 0.13, z * 0.74]))); b.licht(t(Stern(), 0xffe27a, [0.02, 0.98, 0], [0, 0, 0], [0.14, 0.14, 0.1])); },
};
export const GERICHTNAMEN = Object.keys(GERICHTE);
export const gericht = name => modell('gericht' + name, b => (GERICHTE[name] ?? GERICHTE.Mondsuppe)(b));
// Die Farbe im Topf, passend zum Gericht
export const suppenfarbe = name => ({ Mondsuppe: 0xfff0b0, Fischsuppe: 0xffa95c, Nebelknödel: 0xc9b6ff, Fischcurry: 0xffb52e, Kometeneintopf: 0xc9743f, 'Milchstraßentorte': 0x9b7bff })[name] ?? 0xff8a3f;
export const loeffel = () => modell('loeffel', b => b.matt(t(Rohr(0.045, 0.045, 1.3, 6), HELLHOLZ, [0, 0.25, 0]), t(Kugel(0.15, 1), HELLHOLZ, [0, -0.42, 0], [0, 0, 0], [1, 0.6, 1])));

// ---------- Kran ----------
// Wächst mit dem Bau-Level: höher, längerer Arm, mehr Teile. Der Arm zeigt nach +x, an ihm hängt die Last. kranhoch: So hoch ist sein Arm
export const kranhoch = l => 1.35 + 0.11 * stufe(l), kranarm = l => 1.15 + 0.03 * stufe(l);
export const kran = level => { const s = stufe(level); return modell('kran' + s, b => {
  const h = kranhoch(s), a = kranarm(s), f = s >= 10 ? 0xffc21f : s >= 7 ? 0xff7a2f : GELB, dunkel = 0x5c5890, stoff = s >= 10 ? 'glanz' : 'matt';
  b.matt(t(kasten(0.6, 0.14, 0.6), dunkel, [0, 0.02, 0])); if (s >= 2) b.matt([-1, 1].flatMap(q => t(Kiste(0.2, 0.2, 0.78, 0.06), NACHT, [q * 0.32, 0.06, 0])));          // ab 2 mit Raupen
  b[stoff]([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => t(kasten(0.05, h, 0.05), f, [x * 0.11, h / 2, z * 0.11])), mal(Math.floor(h / 0.27), i => [t(kasten(0.3, 0.035, 0.035), f, [0, 0.2 + i * 0.27, 0.11], [0, 0, i % 2 ? 0.75 : -0.75]), t(kasten(0.035, 0.035, 0.3), f, [0.11, 0.2 + i * 0.27, 0], [i % 2 ? 0.75 : -0.75, 0, 0])]));
  if (s >= 3) b.matt([-1, 1].map(q => stab([q * 0.42, 0.05, 0.3], [q * 0.1, h * 0.45, 0.1], 0.03, dunkel)));          // Stützen
  b.dreht(c => {
    c[stoff](t(kasten(a + 0.55, 0.09, 0.09), f, [a / 2 - 0.27, 0.05, 0]), t(kasten(a, 0.045, 0.045), f, [a / 2, 0.24, 0], [0, 0, -0.1]), mal(4, i => t(kasten(0.04, 0.2, 0.04), f, [0.15 + i * a * 0.24, 0.14, 0], [0, 0, i % 2 ? 0.5 : -0.5])));
    c.matt(t(kasten(0.26, 0.24, 0.26), dunkel, [-0.44, -0.04, 0]), t(Kiste(0.32, 0.34, 0.32, 0.05), s >= 4 ? ROT : WEISS, [0.05, -0.12, 0.17]), t(kasten(0.24, 0.17, 0.02), 0x8fe6ff, [0.05, -0.08, 0.34]));
    if (s >= 5) c.matt(stab([0, 0.05, 0], [0, 0.55, 0], 0.03, f), stab([0, 0.55, 0], [a * 0.8, 0.1, 0], 0.016, NACHT), stab([0, 0.55, 0], [-0.44, 0.08, 0], 0.016, NACHT));          // Spitze mit Seilen
    if (s >= 6) c.licht(t(Kugel(0.07, 1), 0xff5a4a, [s >= 5 ? 0 : a, s >= 5 ? 0.6 : 0.14, 0]));
    if (s >= 8) c.matt(stab([a - 0.05, 0.08, 0], [a - 0.05, 0.42, 0], 0.014, NACHT), t(kasten(0.24, 0.15, 0.02), ROT, [a - 0.17, 0.36, 0]));          // Fähnchen an der Spitze
    if (s >= 9) c.licht(mal(5, i => t(Kugel(0.042, 0), i % 2 ? 0xffffff : 0x8fe6ff, [0.2 + i * a * 0.19, -0.02, 0.06])));
  }, [0, h, 0], (o, T) => { o.rotation.y = o.userData.dreh ?? 0; });
}); };
// Haken mit Last: ein Stein mit Gurt, ab Bau-Level 5 ein ganzes Fertigteil
export const last = level => modell('last' + (stufe(level) >= 5 ? 1 : 0), b => { b.matt(stab([0, 0, 0], [0, 0.34, 0], 0.014, NACHT), t(Reif(0.06, 0.02, 8), NACHT, [0, 0.02, 0])); if (stufe(level) >= 5) b.matt(t(Kiste(0.52, 0.32, 0.42, 0.04), 0xf4f6ff, [0, -0.17, 0]), t(kasten(0.17, 0.15, 0.02), 0x8fe6ff, [-0.11, -0.15, 0.22]), t(kasten(0.56, 0.07, 0.46), ROT, [0, -0.02, 0])); else b.matt(t(Kiste(0.4, 0.26, 0.32, 0.05), 0xd97a5a, [0, -0.14, 0]), t(kasten(0.07, 0.3, 0.36), GELB, [0, -0.13, 0])); });

// ---------- Farbe ----------
export const farbeimer = f => modell('eimer' + f, b => b.matt(t(Rohr(0.3, 0.25, 0.42, 12), 0xc9d2ee, [0, 0.21, 0]), t(Rohr(0.27, 0.27, 0.02, 12), f, [0, 0.42, 0]), t(Reif(0.3, 0.03, 14), WEISS, [0, 0.42, 0], [PI / 2, 0, 0]), [[0.2, 0.13], [-0.05, 0.24], [0.27, -0.1]].map(([x, z], i) => t(Kugel(0.075, 0), f, [x * 1.35, 0.32 - i * 0.05, z * 1.35], [0, 0, 0], [0.8, 1.9, 0.8]))));
export const pinsel = f => modell('pinsel' + f, b => b.matt(t(Rohr(0.055, 0.055, 1.0, 6), HELLHOLZ, [0, 0.3, 0]), t(Kiste(0.44, 0.14, 0.16, 0.03), 0xc9d2ee, [0, 0.82, 0]), t(Kiste(0.46, 0.34, 0.17, 0.05), f, [0, 1.05, 0])));

// ---------- Helfen ----------
export const bretter = () => modell('bretter', b => b.matt([[-0.22, 0, 0], [0.22, 0, 0.02], [0, 0.17, 0]].map(([x, y, z], i) => t(kasten(0.36, 0.13, 1.5), i % 2 ? HOLZ : HELLHOLZ, [x, y, z])), [-0.45, 0.45].map(z => t(kasten(0.86, 0.36, 0.08), 0x3f8cff, [0, 0.07, z]))));
export const bleche = () => modell('bleche', b => { b.glanz([0, 1, 2].map(i => t(Kiste(1.0, 0.09, 0.8, 0.02), i % 2 ? 0xc3cddd : 0xe3eaf8, [0.05 * (i - 1), 0.05 + i * 0.12, 0], [0, 0.12 * (i - 1), 0]))); b.matt([[-0.4, 0.3], [0.4, 0.3], [-0.4, -0.3], [0.4, -0.3]].map(([x, z]) => t(Kugel(0.05, 0), 0x5c5890, [x, 0.36, z]))); });
// Ein halbfertiges Häuschen: Beim Helfen wächst es Brett für Brett. k: 0 nur der Rahmen, 1 fertig mit Dach
export const baustelle = () => {
  const g = new THREE.Group(), stueck = (wort, bau) => { const o = modell('baustelle' + wort, bau); g.add(o.g); return o.g; }, rahmen = stueck('rahmen', b => b.matt(t(kasten(1.5, 0.12, 1.1), STEIN, [0, 0, 0]), [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => t(kasten(0.1, 1.0, 0.1), HOLZ, [x * 0.62, 0.5, z * 0.42])), [-0.42, 0.42].map(z => t(kasten(1.34, 0.1, 0.1), HOLZ, [0, 1.0, z])))), wand = [0, 1, 2, 3].map(i => stueck('wand' + i, b => b.matt([-0.44, 0.44].map(z => t(kasten(1.2, 0.22, 0.07), i % 2 ? HELLHOLZ : 0xe0a868, [0, 0.18 + i * 0.235, z])), [-0.63, 0.63].map(x => t(kasten(0.07, 0.22, 0.86), i % 2 ? HELLHOLZ : 0xe0a868, [x, 0.18 + i * 0.235, 0]))))), dach = stueck('dach', b => { b.matt(t(Kegel(1.05, 0.62, 4), 0x3f8cff, [0, 1.36, 0], [0, PI / 4, 0], [1.05, 1, 0.82]), t(kasten(0.28, 0.5, 0.06), 0x7a4a2b, [0.02, 0.3, 0.48])); b.licht(t(kasten(0.2, 0.18, 0.05), 0xffe690, [0.38, 0.62, 0.48]), t(kasten(0.2, 0.18, 0.05), 0xffe690, [-0.38, 0.62, 0.48])); });
  rahmen.visible = true; return { g, stell(k) { wand.forEach((w, i) => { w.visible = k > 0.14 + i * 0.17; }); dach.visible = k > 0.86; } };
};
