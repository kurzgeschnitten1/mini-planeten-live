// Modelle für drei Ereignisse: die Sonne und ihre Feuerwelle (Sonnensturm), das alte Wrack (Schatzschiff), der Weltraumwal. Dazu das Polarlicht.
// Alle schauen nach +z. Gebaut wird einmal, danach liegt alles im Vorrat (ereignisdinge.js, modell).
import { THREE, V, PI, t, Kugel, Rohr, Kegel, Kiste, Reif, Dreh, bewege } from './bausteine.js';
import { klemm, misch } from './huhn.js';
import { mal, scheibe, stab } from './figuren.js';
import { Herde, LEUCHTET, SCHEIN, lichtpunkt, modell, wie } from './ereignisdinge.js';
import { los } from './zutaten.js';

const einmal = new Map(), form = (k, bau) => { if (!einmal.has(k)) einmal.set(k, bau()); return einmal.get(k); }, GERADE = new THREE.Quaternion(), NULLORT = V(0, 0, 0);
// Ein farbiger Schein hinter einem Ding
const schein = (farbe, gross) => { const h = new Herde([[lichtpunkt(), SCHEIN, true]], 1); h.stell(0, NULLORT, GERADE, gross, farbe); h.fertig(1); return h.g; };

// ---------- Sonnensturm ----------
const GLUT = [0xffc23a, 0xff9a1e, 0xff7414, 0xffdf70, 0xf2560f];
// Sonne mit Halbmesser 1: brodelnde Haut, am Rand Bögen aus Glut. wut 0 bis 1: So weit schlagen sie aus
export function sonne() {
  const g = new THREE.Group(), haut = modell('sturmsonne', b => b.dreht(c => c.plasma(t(Kugel(1, 4), m => GLUT[klemm(Math.floor(2.5 + 1.6 * Math.sin(m.x * 5 + m.y * 3) + 1.4 * Math.sin(m.z * 6 - m.y * 4.3)), 0, 4)])), [0, 0, 0], (o, T) => { o.rotation.y = T * 0.16; })),
    boegen = [0.35, 1.15, 1.75, 2.6, 3.3, 4.05, 4.7, 5.6].map((a, i) => { const o = modell('sonnenbogen:' + i % 3, b => b.schein([1, 2.2, 3.6].map((d, k) => t(Reif(0.15 + 0.035 * (i % 3), (0.014 + 0.004 * (i % 3)) * d, 14, PI), [0xffe2a0, 0xff9a3a, 0xa83a10][k])))); o.rotation.z = a - PI / 2; o.position.set(Math.cos(a) * 0.96, Math.sin(a) * 0.96, 0); o.a = i; return o; });
  g.add(schein(0xff7a1e, 2.9), haut, ...boegen);
  return { g, stelle(T, wut = 0.3) { haut.schritt(T); haut.scale.setScalar(1 + 0.025 * wut * Math.sin(T * 9)); for (const o of boegen) { const u = Math.max(0, Math.sin(T * (0.9 + 0.13 * o.a) + o.a * 2.1)); o.scale.set(0.8 + 0.3 * u, 0.1 + u * (0.5 + 1.0 * wut), 1); } } };
}
const WELLE = [0xffe0a0, 0xffb04a, 0xf08024, 0xc85018, 0x983014, 0x5c1a10], ACHSE = V(0, 0, 1);
// Eine Wand aus glühendem Gas, die von oben heranrollt: weiche Wolken aus Licht, vorn fast weiß, hinten dunkelrot
export class Feuerwelle {
  constructor(je = 23, reihen = 4) { this.je = je; this.n = je * reihen; this.reihen = reihen; this.g = new THREE.Group(); this.h = new Herde([[lichtpunkt(), SCHEIN, true]], this.n); this.s = new Herde([[lichtpunkt(), SCHEIN, true]], je); this.g.add(this.s.g, this.h.g); this.p = V(0, 0, 0); this.q = new THREE.Quaternion(); }
  // y: Bildzeile der Vorderkante in der Mitte, hoch: wie dick die Wand ist, stark: 0 weg, 1 voll da. bogen: So viel tiefer hängen die Seiten. loch(x): an dieser Stelle hält sie etwas auf (0 bis 1)
  stelle(B, T, y, { hoch = 150, stark = 1, tief = 32, bogen = 60, loch = null, gross = 1 } = {}) {
    this.g.visible = stark > 0.01; if (!this.g.visible) return; let n = 0;
    for (let r = this.reihen - 1; r >= 0; r--) for (let i = 0; i < this.je; i++) {
      const s = los(i * 3 + r * 41), x = -60 + (i + (r % 2) * 0.5) / (this.je - 1) * 1200 + Math.sin(T * 1.3 + i * 1.9 + r) * 14, m = (x - 540) / 540, roll = Math.sin(x * 0.0105 + T * 1.9 + r * 0.7) * 20 + Math.sin(x * 0.026 - T * 2.6 + r) * 11, auf = loch ? loch(x) : 0;
      const px = (38 + 24 * s + 7 * Math.sin(T * 6 + i * 2.3 + r * 1.7)) * gross * stark * (r ? 1 : 0.84), Y = y + m * m * bogen + roll - 30 * gross - r / (this.reihen - 1) * hoch - auf * 60;
      B.punkt(x, Y, tief + r * 0.5, this.p); this.q.setFromAxisAngle(ACHSE, T * 0.4 + s * 6).premultiply(B.dreh); this.h.stell(n++, this.p, this.q, B.mass(Math.max(0.1, px * (2.1 + 0.5 * r)), tief + r * 0.5), WELLE[Math.min(5, r + (s > 0.62 ? 1 : 0))]); if (!r) this.s.stell(i, this.p, B.dreh, B.mass(Math.max(0.1, px * 3.4), tief), 0xff7a22);
    } this.h.fertig(n); this.s.fertig(this.je);
  }
}
// Einzelne Glutbrocken, die aus der Sonne schießen
export const glutkugeln = n => { const g = new THREE.Group(), kern = new Herde([[form('glutballen', () => t(Kugel(1, 1), 0xffffff)), LEUCHTET, true]], n), hof = new Herde([[lichtpunkt(), SCHEIN, true]], n); g.add(hof.g, kern.g); return { g, stell(i, ort, dreh, gross, farbe = 0xffc24a) { kern.stell(i, ort, dreh, gross, farbe); hof.stell(i, ort, dreh, gross * 3.2, 0xff7a22); }, fertig(k) { kern.fertig(k); hof.fertig(k); } }; };
// Polarlicht: drei Vorhänge aus Licht, unten hell, nach oben ins Nichts. Es gibt ihn nur einmal, der Vorrat behält die Form
const NORD = [[0x3dff9a, 0x1fd0c0], [0x58ffd0, 0x3a7dff], [0x9bff7a, 0xb04dff]].map(l => l.map(f => new THREE.Color(f))), STUECKE = 44;
export class Polarlicht {
  constructor() { this.g = new THREE.Group(); this.p = V(0, 0, 0); this.l = NORD.map((_, k) => { const geo = form('vorhang:' + k, () => { const x = new THREE.BufferGeometry(), ecken = (STUECKE + 1) * 4, i = []; for (const n of ['position', 'color']) { const a = new THREE.BufferAttribute(new Float32Array(ecken * 3), 3); a.setUsage(THREE.DynamicDrawUsage); x.setAttribute(n, a); } for (let s = 0; s < STUECKE; s++) for (let r = 0; r < 3; r++) { const a = s * 4 + r; i.push(a, a + 4, a + 1, a + 1, a + 4, a + 5); } x.setIndex(i); return x; }), m = new THREE.Mesh(geo, SCHEIN); m.frustumCulled = false; m.renderOrder = 4; this.g.add(m); return m; }); this.g.visible = false; }
  stelle(B, T, stark, y = 1010) {
    this.g.visible = stark > 0.01; if (!this.g.visible) return; this.l.forEach((m, k) => { const P = m.geometry.attributes.position, C = m.geometry.attributes.color, [u, o] = NORD[k]; for (let s = 0; s <= STUECKE; s++) {
      const x = -70 + s / STUECKE * 1220, unten = y - k * 92 + 42 * Math.sin(x * 0.0062 + T * 0.55 + k * 2.1) + 17 * Math.sin(x * 0.019 - T * 0.9 + k), hoch = (190 + 70 * Math.sin(x * 0.011 - T * 0.4 + k * 1.3)) * (0.35 + 0.65 * stark), falte = (0.55 + 0.45 * Math.sin(x * 0.034 + T * 1.5 + k * 1.7)) * (0.75 + 0.25 * Math.sin(x * 0.09 - T * 2.2)), h = stark * falte;
      [[0, 0.1, u], [0.12, 0.85, u], [0.5, 0.34, o], [1, 0, o]].forEach(([v, hell, f], r) => { B.punkt(x + v * 26 * Math.sin(T * 0.5 + k), unten - v * hoch, 35 + k, this.p); P.setXYZ(s * 4 + r, this.p.x, this.p.y, this.p.z); C.setXYZ(s * 4 + r, f.r * hell * h, f.g * hell * h, f.b * hell * h); }); } P.needsUpdate = C.needsUpdate = true; });
  }
}

// ---------- Schatzschiff ----------
// Ein altes Frachtschiff, Bug rechts, das Heck ist abgerissen. Rund 8,6 lang und 3,6 hoch. In der Flanke zum Zuschauer sitzt das Tor zum Frachtraum
const BLECH = [0x66708c, 0x59627c, 0x737d9a, 0x4d556d], ROST = [0x9a5632, 0x7d4327], LUKE = [-0.45, -0.05, 1.12], rostig = m => { const u = Math.sin(m.x * 2.3 + m.y * 3.1) + Math.sin(m.z * 4.1 - m.x * 1.7); return u > 1.05 ? ROST[u > 1.45 ? 1 : 0] : BLECH[Math.floor(los(m.x * 7 + m.y * 13 + m.z * 5) * 4)]; };
const KISTEN = [0xc08a2e, 0x8f4a34, 0x3f7f86, 0xa9763c];
export function schatzschiff() {
  const g = new THREE.Group(), leib = new THREE.Group(), rumpf = modell('wrack', b => {
    b.matt(t(new THREE.CylinderGeometry(1.15, 1.15, 4.9, 10, 5), rostig, [-0.1, 0, 0], [0, 0, PI / 2], [1, 1, 1], 0.03), t(new THREE.CylinderGeometry(0.42, 1.15, 1.7, 10, 2), rostig, [3.2, -0.05, 0], [0, 0, -PI / 2], [1, 1, 1], 0.03), t(Kugel(0.44, 1), 0x8b93b0, [4.02, -0.05, 0], [0, 0, 0], [0.9, 1, 1]),
      // Brücke mit Fenstern, geknickter Mast, Schüssel
      t(Kiste(1.5, 0.74, 1.3, 0.16), 0x7d88a6, [1.55, 1.34, 0]), t(Kiste(1.62, 0.14, 1.42, 0.05), 0x4a5168, [1.55, 1.74, 0]), mal(3, i => t(Kiste(0.34, 0.3, 0.04, 0.02), 0x141a33, [1.08 + i * 0.46, 1.4, 0.66])), stab([0.9, 1.7, -0.2], [0.62, 2.5, -0.2], 0.055, 0xa4adc8, 5), stab([0.62, 2.5, -0.2], [0.05, 2.72, -0.1], 0.045, 0xa4adc8, 5), t(new THREE.ConeGeometry(0.34, 0.2, 9, 1, true), 0xc4ccdf, [2.05, 2.02, -0.2], [0.5, 0, -0.5]),
      // Ladung an Deck, mit Gurten
      [[-0.15, 1.36, 0.1, 0], [-1.1, 1.34, -0.15, 1], [-0.7, 1.9, 0, 2]].map(([x, y, z, k], i) => [t(Kiste(0.86, 0.56, 0.9, 0.05), KISTEN[k], [x, y, z], [0, i * 0.2 - 0.15, i === 2 ? 0.08 : 0]), t(Kiste(0.1, 0.6, 0.94, 0.02), 0x2c3350, [x, y, z], [0, i * 0.2 - 0.15, i === 2 ? 0.08 : 0])]),
      // Das abgerissene Heck: Spanten, verbogene Träger, ein Triebwerk hängt noch dran
      [[-2.75, 1.08, 5.1, 0.3], [-3.3, 1.0, 4.3, 1.1], [-3.8, 0.9, 3.3, 1.9]].map(([x, r, w2, a]) => t(new THREE.TorusGeometry(r, 0.075, 5, 12, w2), 0x8b93b0, [x, 0, 0], [0, PI / 2, a])), [[0.9, 0.5], [-0.55, 0.85], [-0.85, -0.5], [0.3, -1.0]].map(([y, z], i) => stab([-2.5, y, z], [-3.5 - 0.5 * los(i), y * 0.86 + 0.1, z * 0.9], 0.06, i % 2 ? ROST[0] : 0x7a839f, 5)),
      bewege([t(new THREE.CylinderGeometry(0.44, 0.66, 0.95, 10, 1, true), 0x525b76, [0, 0, 0]), t(Reif(0.66, 0.08, 12), 0x8b93b0, [0, -0.48, 0], [PI / 2, 0, 0]), t(scheibe(0.44, 10), 0x1a1830, [0, 0.1, 0], [PI / 2, 0, 0])], [-3.55, -0.75, 0.3], [0.3, 0, -1.2]), stab([-2.6, -0.5, 0.2], [-3.3, -0.66, 0.3], 0.1, ROST[1], 5),
      // Flügelstummel und ein zerrissenes Sonnensegel
      t(Kiste(1.3, 0.1, 1.5, 0.03), 0x5d6680, [-1.1, -0.55, 1.35], [0.32, 0.25, 0]), stab([0.9, -0.9, 0.5], [1.5, -1.95, 0.7], 0.06, 0x8b93b0, 5), t(Kiste(1.9, 0.05, 0.9, 0.02), 0x23406f, [1.75, -2.05, 0.72], [0.5, 0, -0.14]), mal(4, i => t(Kiste(0.05, 0.07, 0.92, 0.01), 0x9fb0d2, [1.03 + i * 0.47, -1.95 - i * 0.067, 0.72], [0.5, 0, -0.14])),
      // Rahmen des Tors, dahinter ist es dunkel
      t(Kiste(2.15, 1.42, 0.16, 0.05), 0x3a4159, [LUKE[0], LUKE[1], LUKE[2] - 0.06]), t(Kiste(1.86, 1.14, 0.06, 0.02), 0x0d1024, [LUKE[0], LUKE[1], LUKE[2] + 0.04]));
    b.glanz(mal(4, i => t(new THREE.CylinderGeometry(0.17, 0.17, 0.06, 10), 0x2a3354, [1.45 + i * 0.52 - (i > 2 ? 0.02 : 0), 0.18 - i * 0.02, 1.13 - Math.max(0, i - 1) * 0.15], [PI / 2, 0, 0])));
    b.dreht(c => c.licht(t(Kugel(0.12, 1), 0xff4a3a)), [0.05, 2.8, -0.1], (o, T) => { o.scale.setScalar(T % 1.5 < 0.28 ? 1.25 : 0.45); });
    b.dreht(c => c.licht(t(Kiste(0.3, 0.26, 0.05, 0.02), 0xffd98a)), [1.54, 1.4, 0.68], (o, T) => { o.visible = Math.sin(T * 7) + Math.sin(T * 17.3) > -0.35; });
  }), schatz = modell('wrackschatz', b => { b.matt([[-0.55, -0.3, 0], [0.35, -0.32, 1]].map(([x, y, k]) => [t(Kiste(0.62, 0.42, 0.3, 0.04), KISTEN[k], [x, y, 0]), t(Kiste(0.66, 0.1, 0.34, 0.02), 0xffc928, [x, y + 0.12, 0])])); b.licht([[-0.2, 0.02, 0.3, 0x7fe8ff], [-0.62, 0.14, 0.2, 0xff8fe0], [0.14, 0.2, 0.19, 0xffe27a], [0.62, 0.12, 0.25, 0xb79bff], [0.36, 0.06, 0.15, 0x8dffb0]].map(([x, y, r, f]) => t(new THREE.OctahedronGeometry(r), f, [x, y, 0.06], [0.2, r * 9, 0.3], [0.72, 1.3, 0.72]))); }),
    fluegel = [-1, 1].map(q => { const o = modell('wracktor:' + q, b => b.matt(t(Kiste(0.95, 1.18, 0.09, 0.03), 0x6a7592, [-q * 0.475, 0, 0]), mal(3, i => t(Kiste(0.2, 0.52, 0.03, 0.01), i % 2 ? 0x22283f : 0xf0b62a, [-q * (0.2 + i * 0.27), -0.3, 0.05], [0, 0, 0.5])), t(Kiste(0.1, 0.4, 0.08, 0.02), 0xc4ccdf, [-q * 0.84, 0.18, 0.07]))); o.position.set(LUKE[0] + q * 0.95, LUKE[1], LUKE[2] + 0.1); o.seite = q; return o; }), licht2 = schein(0xffc24a, 2.1);
  schatz.position.set(LUKE[0], LUKE[1] - 0.06, LUKE[2] + 0.1); licht2.position.set(LUKE[0], LUKE[1], LUKE[2] + 0.5); leib.add(rumpf, schatz, ...fluegel, licht2); g.add(leib);
  // auf: Das Tor steht so weit offen (0 zu, 1 ganz). zittern: Es knirscht. luke: hier fliegt der Schatz heraus
  return { g, leib, luke: V(LUKE[0], LUKE[1], LUKE[2] + 0.4), stelle(T, { auf = 0, neig = 0, zittern = 0, roll = 0 } = {}) { rumpf.schritt(T); for (const o of fluegel) o.rotation.y = o.seite * -2.25 * auf; schatz.visible = auf > 0.04; licht2.visible = auf > 0.04; licht2.scale.setScalar(Math.max(0.001, auf * (1 + 0.08 * Math.sin(T * 7)))); leib.rotation.set(0.14 + Math.sin(T * 0.7) * 0.06 + roll, -0.16 + Math.sin(T * 0.43) * 0.1, neig + Math.sin(T * 0.9) * 0.035 + Math.sin(T * 47) * 0.012 * zittern); leib.position.set(Math.sin(T * 53) * 0.03 * zittern, Math.sin(T * 61) * 0.03 * zittern, 0); } };
}
// Kisten und Kristalle, die aus dem Frachtraum fliegen
export const frachtstuecke = (n, matt) => { const g = new THREE.Group(), k = new Herde([[form('frachtkiste', () => t(Kiste(1, 0.72, 0.8, 0.07), 0xffffff)), matt, true]], n), s = new Herde([[form('frachtstein', () => t(new THREE.OctahedronGeometry(0.6), m => m.y > 0.1 ? 0xffffff : 0xd4d4d4, [0, 0, 0], [0, 0, 0], [0.7, 1.3, 0.7])), LEUCHTET, true]], n); g.add(k.g, s.g); let a = 0, b = 0; return { g, kiste(ort, dreh, gross, i) { k.stell(a++, ort, dreh, gross, KISTEN[i % 4]); }, stein(ort, dreh, gross, i) { s.stell(b++, ort, dreh, gross, [0x7fe8ff, 0xff8fe0, 0xffe27a, 0xb79bff, 0x8dffb0][i % 5]); }, fertig() { k.fertig(a); s.fertig(b); a = b = 0; } }; };

// ---------- Weltraumwal ----------
// Kopf nach +x, rund 9 lang und 4 hoch. Blaue Haut voller Sterne, heller Bauch mit Furchen, auf dem Rücken wachsen Kristalle
// Fünf Arten, jedes Mal eine andere: [Rücken, Flanke, Bauch, Furche, Kristalle]
const WALE = [[[0x1c2f4e, 0x22385a, 0x172842], [0x2e4a70, 0x294466, 0x35527a], 0xb8c6d4, 0x8496a8, 0x6fd8f0], [[0x2c2a30, 0x35323a, 0x232127], [0x46424c, 0x3e3b44, 0x514c58], 0xc8c0b4, 0x938b80, 0xffb060], [[0x1f3a38, 0x264644, 0x19302e], [0x355a56, 0x2f524e, 0x3e6660], 0xb4c8b8, 0x80988a, 0x80f0c0], [[0x33284a, 0x3d3058, 0x29203c], [0x524478, 0x493c6a, 0x5c4d84], 0xc4bcd4, 0x8e86a4, 0xb8a0ff], [[0x5a5e66, 0x666a72, 0x4c5058], [0x7c8088, 0x72767e, 0x888c94], 0xd8dce0, 0xa4a8ae, 0x90e0ff]];
const walart = () => WALE[wie(5)];
const PROFIL = [[-3.1, 0.55], [-2.4, 0.86], [-1.5, 1.26], [-0.5, 1.64], [0.6, 1.88], [1.6, 1.8], [2.5, 1.42], [3.2, 0.84], [3.55, 0.3], [3.62, 0]], dick = x => { for (let i = 1; i < PROFIL.length; i++) if (x <= PROFIL[i][0]) { const [a, ra] = PROFIL[i - 1], [b, rb] = PROFIL[i]; return misch(ra, rb, klemm((x - a) / (b - a))); } return 0; };
const walhaut = m => { const [RUECKEN, FLANKE, BAUCH, FURCHE] = walart(); if (m.y < -0.62) return m.x > -1.6 && Math.floor(m.z * 4.2 + 40) % 2 ? FURCHE : BAUCH; const l = m.y > 0.75 ? RUECKEN : FLANKE; return l[Math.floor(los(m.x * 5 + m.y * 11 + m.z * 3) * 3)]; };
export const MAUL = V(3.0, -0.72, 0.5), BLASLOCH = V(1.25, 1.95, 0);
export function raumwal(viele = 12) {
  const [RUECKEN, FLANKE, BAUCH, FURCHE, LEUCHT] = walart(), ART = wie(5), g = new THREE.Group(), leib = new THREE.Group(), rumpf = modell('raumwal' + ART, b => {
    b.matt(t(Dreh(PROFIL.map(([x, r]) => [r, x]), 30), walhaut, [0, 0, 0], [0, 0, -PI / 2], [1, 1, 1], 0.025), t(Kugel(1, 2), 0x2b1230, [1.85, -0.62, 0], [0, 0, -0.04], [1.24, 0.3, 1.02]), t(Kegel(0.34, 0.8, 5), RUECKEN[1], [-1.5, 1.5, 0], [0, 0, 0.75]),
      // Kleines dunkles Auge in einer Falte, alte Narben
      t(Kugel(0.27, 2), RUECKEN[2], [1.75, -0.05, 1.54], [0, 0, 0], [1.25, 0.85, 0.5]), t(Kugel(0.15, 2), 0x0a0c12, [1.8, -0.06, 1.66], [0, 0, 0], [1.1, 0.95, 0.5]), t(Kugel(0.03, 1), 0xe8f0ff, [1.86, 0.0, 1.74]), mal(3, i => t(Kiste(0.05, 0.42, 0.05, 0.01), FURCHE, [0.55 - i * 0.17, 0.5, 1.74 - i * 0.02], [-0.3, 0, 0.35])), t(Reif(0.19, 0.06, 9), RUECKEN[2], [1.25, 1.86, 0], [PI / 2, 0, 0]));
    b.licht(mal(40, i => { const x = -2.7 + los(i) * 5.2, a = (los(i + 50) - 0.35) * 1.5, r = dick(x) * 1.005, q = i % 2 ? 1 : -1; return t(Kugel(0.025 + 0.035 * los(i + 9), 0), i % 4 ? 0xbfe2ff : 0xfff0b0, [x, r * Math.cos(a), q * Math.abs(r * Math.sin(a))]); }));
    b.licht([[-0.35, 0.44, 0.1, LEUCHT], [-0.72, 0.6, -0.25, LEUCHT], [0.05, 0.3, -0.32, LEUCHT], [-0.95, 0.34, 0.25, LEUCHT]].map(([x, h, z, f], i) => t(new THREE.ConeGeometry(0.15 + 0.03 * i, h * 1.9, 5), f, [x, dick(x) * 0.96 + h * 0.5, z], [z * 0.8, 0, (x + 0.4) * -0.5])));
  }), kiefer = modell('walkiefer' + ART, b => b.matt(t(Kugel(1, 2), m => m.y > 0.1 ? 0x6b2a48 : Math.floor(m.z * 4.2 + 40) % 2 ? FURCHE : BAUCH, [1.28, -0.16, 0], [0, 0, 0.03], [1.42, 0.5, 1.24], 0.02))), lid = modell('wallid' + ART, b => b.matt(t(Kugel(0.2, 2), FLANKE[0], [0, 0, 0], [0, 0, 0], [1, 1, 0.62]))),
    flosse = [-1, 1].map(q => { const o = modell('walflosse:' + q + ART, b => b.matt(t(Kugel(1, 1), m => Math.abs(m.z) > 2.05 ? BAUCH : RUECKEN[1], [-0.25, -0.1, q * 1.15], [q * 0.14, q * 0.3, 0], [0.6, 0.13, 1.35], 0.03))); o.position.set(0.55, -0.95, q * 1.35); o.seite = q; return o; }), schwanz = new THREE.Group(), fluke = modell('walfluke' + ART, b => b.matt([-1, 1].map(q => t(Kugel(1, 1), RUECKEN[q > 0 ? 0 : 1], [-0.45, 0, q * 0.95], [0, q * 0.55, 0], [0.62, 0.12, 1.15], 0.03)), t(Kugel(0.36, 1), RUECKEN[0], [0, 0, 0], [0, 0, 0], [1.3, 0.7, 0.9]))), stiel = modell('walstiel' + ART, b => b.matt(t(new THREE.CylinderGeometry(0.58, 0.24, 1.75, 10, 2), walhaut, [-0.8, 0, 0], [0, 0, -PI / 2], [1, 1, 1], 0.03)));
  // Leuchtflecken an der Flanke: einer je Person, erst dunkel, nach dem Futter hell
  const reihen = viele <= 9 ? 1 : viele <= 22 ? 2 : viele <= 42 ? 3 : 4, flecke = new Herde([[form('walfleck:' + (viele > 24), () => t(Kugel(1, viele > 24 ? 0 : 1), 0xffffff)), LEUCHTET, true]], viele), hof = new Herde([[lichtpunkt(), SCHEIN, true]], viele), orte = Array.from({ length: viele }, (_, i) => { const r = i % reihen, k = Math.floor(i / reihen), je = Math.ceil(viele / reihen), x = 1.15 - (k + (r % 2) * 0.5) / Math.max(1, je - 0.5) * 3.7, a = (reihen === 1 ? 1.35 : 0.95 + r * (reihen === 2 ? 0.55 : 0.34)), R = dick(x) * 1.02; return V(x, R * Math.cos(a), R * Math.sin(a)); }), fg = reihen > 2 ? 0.085 : 0.115;
  kiefer.position.set(0.95, -0.72, 0); lid.position.set(1.77, -0.03, 1.68); schwanz.position.set(-2.85, 0, 0); fluke.position.set(-1.6, 0, 0); schwanz.add(stiel, fluke); leib.add(rumpf, kiefer, lid, schwanz, ...flosse, hof.g, flecke.g); g.add(leib);
  return { g, leib, orte,
    // maul 0 zu bis 1 weit offen, auge 0 offen bis 1 zu, dicke 1 normal, schwung: wie kräftig er schlägt, hell(i): 0 bis 1 je Fleck, farbe(i)
    stelle(T, { maul = 0, auge = 0, dicke = 1, schwung = 1, hell = () => 0, farbe = () => 0xffe27a } = {}) {
      const s = Math.sin(T * 1.5 * (0.7 + 0.3 * schwung)) * schwung; kiefer.rotation.z = -0.5 * maul; const zu = Math.max(auge, T % 5.3 < 0.16 ? 1 : 0); lid.scale.set(1, Math.max(0.01, zu), 1); lid.position.y = -0.03 + 0.2 * (1 - zu); lid.visible = zu > 0.05; schwanz.rotation.z = s * 0.2; fluke.rotation.z = Math.sin(T * 1.5 * (0.7 + 0.3 * schwung) - 0.9) * 0.38 * schwung; for (const o of flosse) o.rotation.x = o.seite * (0.82 + Math.sin(T * 1.3 + 0.6) * 0.26 * schwung); leib.scale.set(1, dicke, dicke); leib.rotation.z = s * 0.03;
      orte.forEach((o, i) => { const h = hell(i), f = h > 0.02 ? farbe(i) : FLANKE[2]; flecke.stell(i, o, GERADE, fg * (0.75 + 0.5 * h), f); if (viele <= 24) hof.stell(i, o, GERADE, 0.55 * h * (1 + 0.15 * Math.sin(T * 4 + i)) + 0.0001, f); }); flecke.fertig(viele); hof.fertig(viele <= 24 ? viele : 0);
    } };
}
