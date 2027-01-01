// Zeitalter 3, Erste Luft: Windrad, Wolkenmaschine, Bohrturm, Roboterhund.
// Jeder Bau ist eine Funktion (b, s): b ist der Bausatz, s die Ausbaustufe 1 bis 10. Maße: siehe bauten.js
import { THREE, neueSaat, V, PI, t, Kiste, Kugel, Rohr, Kegel, Dreh, Schlauch, Dreiecke, bewege, auf } from '../bausteine.js';
import { kasten } from '../grundlagen.js';
import { weich } from '../huhn.js';
import { AN, richtung } from '../bausatz.js';

const WEISS = 0xf4f6ff, HELL = 0xd8def2, ROT = 0xe8344e, GELB = 0xffc928, ORANGE = 0xff7a2f, HOLZ = 0x9a6238, DUNKEL = 0x3a3478, BLAU = 0x3f8cff;
const kreis = (n, r, f, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * 6.283; return f(Math.cos(a) * r, Math.sin(a) * r, a, i); }).flat();
// Runde Kugel mit 42 Dreiecken, für Augen und kleine Bäusche
const ball = (r, n = 7, m = 4) => new THREE.SphereGeometry(r, n, m);
// Der Planet dreht sich zum Bauplatz hin. Von wo die Kamera ihn dann sieht, hängt vom Platz ab (PLATZ in bauten.js), und das ist selten +z.
// richte dreht den ganzen Bau um so viele Grad, dass seine Vorderseite (+z) dann zur Kamera zeigt. Alles Bewegliche hängt an einem gemeinsamen Drehpunkt
const richte = (grad, bau) => (b, s) => {
  neueSaat(31); const w = grad * PI / 180, l = [], fest = k => (...x) => b[k](bewege(x.flat(4).filter(Boolean), [0, 0, 0], [0, w, 0]));
  bau({ matt: fest('matt'), glanz: fest('glanz'), licht: fest('licht'), glas: fest('glas'), dreht: (...x) => { l.push(x); }, kreist: (...x) => { b.kreist(...x); } }, s);
  if (l.length) b.dreht(c => l.forEach(x => c.dreht(...x)), [0, 0, 0], o => { o.rotation.y = w; });
};
// Was den Planeten umkreist, hängt neben dem Bauplatz (Bauwerk in planet.js): So weiß es, wo der Bau gerade steht
const platz = o => o.parent?.children[0] ?? o;
// Hügel mit flacher Kuppe, reicht ein Stück in den Boden, damit am Hang nichts schwebt
const huegel = (r, f, h = 0.05) => t(Dreh([[r * 1.12, -0.18 - r * r * 0.14], [r, h - 0.03], [r * 0.9, h], [0, h]], 16), f);
// Weiter außen fällt der Boden ab: stellt Teile dort schräg an den Hang
const amHang = (l, x, w, dreh = 0, r = 2.35) => auf(l, V(x, Math.sqrt(r * r - x * x - w * w), w), r, 1, dreh).map(g => g.translate(0, -r, 0));
// Stange zwischen zwei Punkten, am Ende b mit Halbmesser r2
const stab = (a, b, r, f, n = 5, r2 = r) => { const d = V(...b).sub(V(...a)); return t(Rohr(r2, r, d.length(), n).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())), f, a.map((x, i) => (x + b[i]) / 2)); };

// ---------- Windrad ----------
// Flügel aus flachen Stücken, abwechselnd in zwei Farben, innen schmal, dann breit, außen spitz
const fluegel = (l, breit, f1, f2, n = 4) => Array.from({ length: n }, (_, i) => { const q = u => breit * (u < 0.25 ? 0.5 + u * 2 : 1.12 - u * 0.5); return t(Rohr(q((i + 1) / n), q(i / n), l / n, 4), i % 2 ? f2 : f1, [0, l * (i + 0.5) / n + 0.03, 0], [0, 0.3, 0], [1, 1, 0.28]); });
const rotor = (l, breit, f1, f2, nabe, n = 4) => [0, 1, 2].flatMap(i => fluegel(l, breit, f1, f2, n).map(g => g.rotateZ(i * 2.094))).concat(t(Kegel(breit * 0.95, breit * 1.5, 8), nabe, [0, 0, breit * 0.45], [PI / 2, 0, 0]));
const mast = (x, w, h, g, ringe) => [t(Rohr(0.045 * g, 0.09 * g, h + 0.33, 8), WEISS, [x, h / 2 - 0.165, w]), t(Kiste(0.16 * g, 0.16 * g, 0.36 * g, 0.05), HELL, [x, h, w - 0.01]), ...(ringe ? [0.3, 0.6].map(q => t(Rohr((0.078 - q * 0.04) * g, (0.092 - q * 0.04) * g, h * 0.12, 8), ROT, [x, h * q, w])) : [])];
const lampen = (r, g) => [0, 1, 2].map(k => t(Kugel(g, 0), 0xffe14d, [0, r, 0]).rotateZ(k * 2.094));
// Haut über Ringe [Halbmesser, Höhe], jeder Ring um dreh weitergedreht: So laufen die Farben als Spirale hinauf. mitte(y) schiebt die Ringe zur Seite
const strudel = (ringe, n, dreh, farben, mitte = () => [0, 0]) => {
  const p = (i, k) => { const [r, y] = ringe[i], a = k / n * 6.2832 + i * dreh, [x, w] = mitte(y); return [x + Math.cos(a) * r, y, w + Math.sin(a) * r]; }, l = farben.map(() => []);
  for (let i = 0; i < ringe.length - 1; i++) for (let k = 0; k < n; k++) l[(k >> 1) % farben.length].push([p(i, k), p(i + 1, k), p(i + 1, k + 1)], [p(i, k), p(i + 1, k + 1), p(i, k + 1)]); return l.map((x, j) => t(Dreiecke(x), farben[j]));
};
export const Windrad = richte(112, (b, s) => {
  const streif = s >= 2, F = streif ? ROT : WEISS, N = streif ? GELB : HELL;
  b.matt(huegel(s >= 4 ? 0.92 : s >= 3 ? 0.78 : 0.44, 0x8fdc62));
  // [x, z, Nabenhöhe, Flügellänge]: das große hinten in der Mitte, daneben fallen je zwei kleinere ab wie ein Fächer. Ab Stufe 8 fliegen die vier kleinen davon.
  // Der Bau steht im Bild oben auf dem Planeten, höher als 1,6 beginnt das Namensschild: lieber breit als hoch
  const [gw, gh, gl, gd] = s < 3 ? [0, 1.12, 0.62, 1.25] : [-0.45, 0.94, 0.5, 1.05], klein = s < 3 ? [] : s < 7 ? [[-0.74, -0.14, 0.8, 0.33], [0.74, -0.14, 0.8, 0.33], [-1.14, 0.2, 0.44, 0.26], [1.14, 0.2, 0.44, 0.26]] : [[-0.96, -0.32, 1.02, 0.29], [1.02, -0.36, 1.2, 0.29], [-1.22, 0, 0.54, 0.23], [1.26, -0.08, 0.66, 0.23]];
  b.matt(mast(0, gw, gh, gd, streif));
  b.dreht(c => { c.matt(rotor(gl, 0.1 * gd, WEISS, F, N)); if (s >= 5) { c.matt(t(new THREE.TorusGeometry(gl + 0.07, 0.03, 3, 27), GELB)); c.licht(kreis(9, gl + 0.07, (x, y, a, i) => t(Kugel(0.092, 0), [0xffe14d, 0xff6fc4, 0x5cf0ff][i % 3], [x, y, 0.02]))); } }, [0, gh, gw + 0.2 * gd], (o, T) => { o.rotation.set(-0.16, 0, 1.56 - T * 1.5); });
  if (s < 8) klein.forEach(([x, w, h, l], i) => { b.matt(mast(x, w, h, 0.7, streif)); b.dreht(c => { c.matt(rotor(l, 0.082, WEISS, F, N, 3)); if (s >= 5) c.licht(lampen(l + 0.03, 0.06)); }, [x, h, w + 0.15], (o, T) => { o.rotation.set(-0.16, 0, -T * (2.1 + i * 0.35) - i); }); });
  // Alte Windmühle aus hellem Holz auf einem Steinsockel, leicht schief, mit vier Segeln
  if (s >= 4) {
    const x = s >= 7 ? -0.52 : 0, w = s >= 7 ? 0.42 : 0.5, g = s >= 7 ? 0.96 : 1.1, BRAUN = 0x96592e;
    b.matt(bewege([t(Rohr(0.31, 0.38, 0.48, 8), 0xd2c8ee, [0, -0.06, 0]), t(Rohr(0.19, 0.29, 0.58, 8), 0xffc584, [0, 0.47, 0]), t(Rohr(0.38, 0.38, 0.05, 10), BRAUN, [0, 0.19, 0]), t(Rohr(0.235, 0.235, 0.05, 8), BRAUN, [0, 0.76, 0]), t(Kegel(0.28, 0.32, 8), 0x2f6fd8, [0, 0.94, 0]), t(Kugel(0.055, 0), GELB, [0, 1.12, 0]), t(kasten(0.15, 0.17, 0.06), BRAUN, [0, 0.085, 0.33]), t(kasten(0.12, 0.13, 0.05), 0xfff0a0, [0, 0.36, 0.25])], [x, 0.03, w], [0, 0, 0.05], g));
    b.dreht(c => { c.matt([0, 1, 2, 3].flatMap(i => [t(kasten(0.042, 0.52, 0.035), BRAUN, [0, 0.26, 0]), t(kasten(0.17, 0.37, 0.02), 0xfffaf0, [0.1, 0.32, 0]), t(kasten(0.17, 0.07, 0.028), ROT, [0.1, 0.47, 0]), t(kasten(0.18, 0.025, 0.03), BRAUN, [0.1, 0.27, 0.005])].map(q => q.rotateZ(i * PI / 2))), t(Rohr(0.06, 0.06, 0.14, 8), GELB, [0, 0, 0], [PI / 2, 0, 0])); if (s >= 5) c.licht([0, 1, 2, 3].map(i => t(Kugel(0.055, 0), 0xffe14d, [0, 0.54, 0.02]).rotateZ(i * PI / 2))); }, [x - 0.03, 0.03 + 0.74 * g, w + 0.32 * g], (o, T) => { o.rotation.set(-0.12, 0, 0.5 - T * 0.8); o.scale.setScalar(g); });
  }
  if (s >= 6) {
    const w = 0.98, y = 0.46, stoff = (x, y, a, h, f, d = 0) => t(kasten(a, h, 0.025), f, [x, y, 0], [0, 0, d]); b.matt([-0.7, 0.7].flatMap(x => [t(Rohr(0.032, 0.04, 0.84, 5), HOLZ, [x, 0.08, w]), t(kasten(0.05, 0.05, 0.18), HOLZ, [x, y + 0.02, w])]), t(kasten(1.4, 0.02, 0.02), WEISS, [0, y, w]));
    // Hemd, gepunktete Unterhose, zwei Socken, blaue Hose
    [[stoff(0, -0.12, 0.18, 0.22, 0xffd21f), stoff(-0.12, -0.06, 0.12, 0.08, 0xffd21f, 0.6), stoff(0.12, -0.06, 0.12, 0.08, 0xffd21f, -0.6)],
      [stoff(0, -0.06, 0.22, 0.12, 0xff5fa8), stoff(-0.062, -0.15, 0.095, 0.1, 0xff5fa8), stoff(0.062, -0.15, 0.095, 0.1, 0xff5fa8), ...[[-0.06, -0.05], [0.05, -0.08], [-0.06, -0.15], [0.065, -0.16]].map(([a, d]) => t(kasten(0.036, 0.036, 0.035), 0xffffff, [a, d, 0], [0, 0, 0.7]))],
      [stoff(-0.055, -0.1, 0.075, 0.2, 0x35c27a), stoff(-0.03, -0.2, 0.13, 0.07, 0x35c27a), t(kasten(0.085, 0.045, 0.035), 0xffffff, [-0.055, -0.03, 0]), stoff(0.075, -0.1, 0.075, 0.2, ORANGE), stoff(0.1, -0.2, 0.13, 0.07, ORANGE), t(kasten(0.085, 0.045, 0.035), 0xffffff, [0.075, -0.03, 0])],
      [stoff(0, -0.05, 0.19, 0.1, 0x2f6fe0), stoff(-0.055, -0.18, 0.08, 0.2, 0x2f6fe0), stoff(0.055, -0.18, 0.08, 0.2, 0x2f6fe0)]
    ].forEach((l, i) => b.dreht(c => c.matt(bewege(l, [0, 0, 0], [0, 0, 0], 1.3)), [-0.49 + i * 0.33, y, w], (o, T) => { o.rotation.set(-0.55 - Math.sin(T * 4.2 + i * 1.1) * 0.32, Math.sin(T * 3.1 + i) * 0.12, 0); }));
  }
  // Riesenventilator, größer als die Mühle. Der Kopf schaut langsam hin und her
  if (s >= 7) {
    const x = 0.66, w = 0.32, y = 0.8, r = 0.5, F1 = 0x25c9bd;
    b.matt(t(Rohr(0.28, 0.33, 0.22, 14), F1, [x, 0.03, w]), t(Rohr(0.06, 0.08, 0.75, 8), HELL, [x, 0.4, w - 0.08]), ...[ROT, GELB, BLAU].map((f, i) => t(Kugel(0.055, 0), f, [x - 0.12 + i * 0.12, 0.13, w + 0.24])));
    b.dreht(c => {
      c.matt(t(Rohr(0.11, 0.16, 0.24, 10), F1, [0, 0, -0.13], [PI / 2, 0, 0]), t(new THREE.TorusGeometry(r, 0.05, 5, 22), F1), kreis(6, r / 2, (a, d, q) => t(kasten(r, 0.018, 0.018), WEISS).rotateZ(q).translate(a, d, 0.09)), t(Rohr(0.1, 0.1, 0.05, 10), GELB, [0, 0, 0.11], [PI / 2, 0, 0]));
      c.dreht(d => d.matt([0, 1, 2, 3].map(i => t(Rohr(0.185, 0.185, 0.025, 9), i % 2 ? ORANGE : 0xffb52e, [0, 0.255, 0], [PI / 2, 0.45, 0], [0.9, 1, 1.1]).rotateZ(i * PI / 2))), [0, 0, 0.01], (o, T) => { o.rotation.z = -T * 5; });
    }, [x, y, w], (o, T) => { o.rotation.set(-0.14, Math.sin(T * 0.7) * 0.4, 0); });
  }
  // Die vier kleinen haben sich mitsamt ihrem Stück Wiese losgerissen und schweben wie Hubschrauber im Bogen darüber
  if (s >= 8) [[-1.74, 1.36, -0.1], [-1.02, 1.32, -0.25], [1.13, 1.35, -0.25], [1.72, 1.22, -0.1]].forEach(([x, y, w], i) => b.dreht(c => {
    c.matt(t(Rohr(0.05, 0.075, 0.46, 6), WEISS, [0, -0.23, 0]), t(Rohr(0.066, 0.075, 0.12, 6), ROT, [0, -0.26, 0]), t(Rohr(0.22, 0.17, 0.08, 7), 0x7ed056, [0, -0.48, 0]), t(Kegel(0.17, 0.2, 7), 0x8a5a34, [0, -0.61, 0], [PI, 0.3, 0]), t(Kugel(0.09, 0), HELL));
    c.dreht(d => { d.matt(rotor(0.31, 0.095, WEISS, ROT, GELB, 3)); d.licht(lampen(0.34, 0.055)); }, [0, 0.09, 0], (o, T) => { o.rotation.set(-PI / 2, 0, (i % 2 ? T : -T) * 4.5 - i); });
  }, [x, y, w], (o, T) => { o.position.set(x + Math.sin(T * 0.7 + i * 2) * 0.05, y + Math.sin(T * 1.3 + i * 1.8) * 0.07, w); o.rotation.set(0.25 + Math.sin(T * 1.1 + i) * 0.1, 0, Math.cos(T * 0.9 + i * 1.7) * 0.16); }));
  // Kleine Windhose: ein Trichter mit Spiralstreifen, oben schaut man in den Strudel. Ein Küken, eine Socke und eine Unterhose fahren darin Karussell
  if (s >= 9) b.dreht(c => {
    c.dreht(d => d.matt(strudel([[0.05, 0], [0.09, 0.22], [0.13, 0.46], [0.18, 0.7], [0.25, 0.93], [0.34, 1.14], [0.41, 1.3], [0.35, 1.34], [0.24, 1.16], [0.03, 0.9]], 12, 0.42, [0xffffff, 0x4fc8f0], y => [Math.sin(y * 4.2) * 0.08, Math.cos(y * 4.2) * 0.08])), [0, 0, 0], (o, T) => { o.rotation.y = -T * 3.4; });
    c.dreht(d => d.matt(kreis(6, 0.2, (x, w, q, i) => t(Kugel(0.12 + (i % 2) * 0.035, 0), i % 2 ? 0xfff0d2 : 0xe2cda4, [x, 0.03, w]))), [0, 0, 0], (o, T) => { o.rotation.y = -T * 2; });
    c.dreht(d => d.matt(bewege(mini, [0.52, 0.66, 0], [0.3, 0.9, -0.5], 0.21), bewege([t(kasten(0.11, 0.26, 0.05), ROT), t(kasten(0.22, 0.11, 0.05), ROT, [0.055, -0.13, 0]), t(kasten(0.12, 0.07, 0.06), 0xffffff, [0, 0.12, 0])], [-0.3, 0.9, 0.46], [0.3, 0.8, 0.6]), bewege([t(kasten(0.28, 0.14, 0.05), 0xff5fa8), ...[-1, 1].map(q => t(kasten(0.12, 0.12, 0.05), 0xff5fa8, [q * 0.08, -0.12, 0]))], [-0.28, 0.55, -0.42], [0.2, -0.6, -0.4])), [0, 0, 0], (o, T) => { o.rotation.y = -T * 1.7 - 0.7; o.position.y = Math.sin(T * 1.9) * 0.08; });
  }, [-1.28, -0.38, 0.3], (o, T) => { o.position.set(-1.28 + Math.sin(T * 0.8) * 0.05, -0.38, 0.3 + Math.cos(T * 0.6) * 0.06); o.rotation.set(Math.sin(T * 1.1) * 0.07, 0, Math.cos(T * 0.9) * 0.08); });
  // Großer Propeller vorn am Planeten wie an der Nase eines Flugzeugs
  if (s >= 10) b.kreist(c => {
    c.matt(t(Rohr(0.36, 0.52, 1.5, 12), HELL, [0, 0, 3.3], [PI / 2, 0, 0]), t(Rohr(0.8, 0.9, 0.2, 14), DUNKEL, [0, 0, 2.98], [PI / 2, 0, 0]));
    c.dreht(d => { d.matt([0, 1, 2].flatMap(i => fluegel(2.3, 0.5, WEISS, ROT, 5).map(g => g.rotateZ(i * 2.094))), t(Dreh([[0.56, -0.3], [0.58, 0], [0.45, 0.38], [0.22, 0.68], [0, 0.77]], 12), GELB, [0, 0, 0], [PI / 2, 0, 0])); d.licht([0, 1, 2].map(i => t(Kugel(0.2, 1), 0xffe14d, [0, 2.4, 0]).rotateZ(i * 2.094))); }, [0, 0, 4.1], (o, T) => { o.rotation.z = -T * 2.2; });
  }, o => { const p = platz(o).position; o.rotation.set(0.17, Math.atan2(p.x, p.z) - 0.02, 0, 'YXZ'); });
});

// ---------- Wolkenmaschine ----------
// Wolke aus Kugeln [x, y, z, Halbmesser], unten etwas dunkler
const BALL = [[0, 0, 0, 0.3], [0.33, -0.05, 0.03, 0.22], [-0.33, -0.06, 0, 0.21], [0.13, 0.17, -0.04, 0.2], [-0.15, 0.13, 0.06, 0.18]];
const wolke = (f, f2, g = 1, n = 5, fein = 3) => BALL.slice(0, n).map(([x, y, w, r], i) => t(i < fein ? Kugel(r * g, 1) : ball(r * g), m => m.y < -0.06 * g ? f2 : f, [x * g, y * g, w * g], [0, 0, 0], [1, 0.85, 0.95]));
// Schlauch mit wechselnder Dicke, r bekommt 0 bis 1
const wurst = (p, r, n = 12, k = 7) => { const w = new THREE.CatmullRomCurve3(p.map(q => V(...q))), g = new THREE.TubeGeometry(w, n, 1, k), a = g.attributes.position; for (let i = 0; i <= n; i++) { const m = w.getPointAt(i / n), q = r(i / n); for (let j = 0; j <= k; j++) { const x = i * (k + 1) + j; a.setXYZ(x, m.x + (a.getX(x) - m.x) * q, m.y + (a.getY(x) - m.y) * q, m.z + (a.getZ(x) - m.z) * q); } } return g; };
// Küken aus wenigen Dreiecken, 2 hoch, für alles, was nur nebenbei mitspielt
const mini = [t(ball(0.74), 0xffd84a, [0, 0.72, 0], [0, 0, 0], [1, 0.92, 0.95]), t(ball(0.58, 8, 5), 0xffe06a, [0, 1.58, 0.08]), t(Kegel(0.13, 0.4, 4), 0xffb52e, [0, 2.2, 0], [-0.4, 0, 0]), ...[-1, 1].map(q => t(Kugel(0.13, 0), 0x1b1740, [q * 0.24, 1.6, 0.53])), t(Kegel(0.17, 0.36, 4), 0xff8f1f, [0, 1.42, 0.7], [PI / 2, 0, 0], [1.2, 1, 1])];
// Schaf mit Blick nach +x
const schaf = [t(Kugel(0.19, 1), 0xffffff, [-0.02, 0.2, 0], [0, 0, 0], [1.25, 0.95, 1]), t(Kugel(0.11, 0), 0xffffff, [-0.12, 0.33, 0]), t(Kugel(0.11, 0), 0xffffff, [0.08, 0.35, 0.02]), t(Kugel(0.11, 0), 0x3a2f4b, [0.25, 0.26, 0], [0, 0, 0], [1, 1.15, 0.9]), ...[-1, 1].flatMap(q => [t(kasten(0.05, 0.04, 0.12), 0x3a2f4b, [0.2, 0.34, q * 0.11], [q * 0.5, 0, 0]), t(kasten(0.05, 0.075, 0.065), 0xffffff, [0.325, 0.3, q * 0.055]), t(kasten(0.03, 0.04, 0.032), 0x1b1740, [0.345, 0.3, q * 0.05]), t(kasten(0.04, 0.12, 0.04), 0x3a2f4b, [0.1, 0.03, q * 0.09]), t(kasten(0.04, 0.12, 0.04), 0x3a2f4b, [-0.14, 0.03, q * 0.09])])];
// Bett mit schlafendem Küken, das Kopfteil steht hinten
const bett = [t(kasten(0.38, 0.1, 0.56), 0xc8643a, [0, 0.07, 0]), t(Kiste(0.46, 0.4, 0.07, 0.05), ROT, [0, 0.2, -0.29]), t(kasten(0.46, 0.2, 0.07), ROT, [0, 0.1, 0.29]), t(Kiste(0.37, 0.14, 0.38, 0.05), 0x2f8cff, [0, 0.16, 0.08]), t(kasten(0.38, 0.04, 0.08), 0xffffff, [0, 0.225, -0.1]), t(Kiste(0.33, 0.1, 0.15, 0.04), 0xffffff, [0, 0.16, -0.19]), ...[[-0.1, 0.02], [0.09, 0.09], [-0.07, 0.2]].map(([x, w]) => t(kasten(0.08, 0.02, 0.08), 0xffe14d, [x, 0.235, w], [0, 0.6, 0])),
  t(ball(0.095, 8, 5), 0xffe06a, [0, 0.27, -0.17]), t(Kegel(0.032, 0.07, 4), 0xff8f1f, [0, 0.29, -0.08], [PI / 2 - 0.4, 0, 0]), ...[-1, 1].map(q => t(kasten(0.036, 0.012, 0.012), 0x1b1740, [q * 0.042, 0.32, -0.092])), t(Kegel(0.088, 0.2, 7), 0x8a5cf0, [0.02, 0.38, -0.23], [-0.7, 0, -0.35]), t(Kugel(0.036, 0), 0xffffff, [0.06, 0.45, -0.3])];
// Elefant aus Wolken mit Blick nach +x: Bäusche auf dem Rücken, der Rüssel steigt vorne wieder hoch
const LILA = 0xd3d9f8, weissoben = h => m => m.y < h ? LILA : 0xffffff;
const elefant = [t(Kugel(0.44, 1), weissoben(-0.1), [-0.22, 0, 0], [0, 0, 0], [1.25, 0.98, 1]), ...[[-0.52, 0.3, 0.1, 0.2], [-0.24, 0.41, -0.06, 0.23], [0.02, 0.4, 0.1, 0.17], [0.42, 0.68, 0.03, 0.15]].map(([x, y, w, r]) => t(ball(r), 0xffffff, [x, y, w])), t(Kugel(0.38, 1), weissoben(0.08), [0.42, 0.3, 0]),
  ...[-1, 1].flatMap(q => [...bewege([t(ball(0.36, 9, 5), 0xffffff, [0, 0, 0], [0, 0, 0], [0.92, 1.08, 0.24]), t(Rohr(0.25, 0.25, 0.05, 9), 0xff9fd2, [0, -0.02, q * 0.085], [PI / 2, 0, 0], [0.9, 1.1, 1])], [0.13, 0.26, q * 0.4], [q * 0.12, q * -0.42, 0]), ...[-0.5, 0.06].map(x => t(Rohr(0.135, 0.17, 0.42, 6), LILA, [x, -0.43, q * 0.2])),
    t(ball(0.075), 0x1b1740, [0.72, 0.42, q * 0.18], [0, 0, 0], [0.8, 1.25, 1]), t(Kugel(0.03, 0), 0xffffff, [0.785, 0.465, q * 0.17 - 0.02]), t(Kugel(0.075, 0), 0xff8cc4, [0.68, 0.22, q * 0.27], [0, 0, 0], [0.7, 0.7, 1])]),
  t(wurst([[0.68, 0.22, 0], [0.93, 0.02, 0], [1.17, 0.0, 0], [1.35, 0.2, 0], [1.37, 0.5, 0], [1.24, 0.74, 0]], u => 0.17 - u * 0.075 + Math.abs(Math.sin(u * 15.7)) * 0.018, 11, 7), 0xffffff), t(Rohr(0.13, 0.1, 0.06, 7), 0xff9fd2, [1.22, 0.76, 0], [0, 0, 0.5]), t(wurst([[-0.74, 0.08, 0], [-0.88, 0.1, 0], [-0.96, 0.24, 0]], () => 0.04, 3, 4), LILA), t(Kugel(0.08, 0), 0xffffff, [-0.97, 0.29, 0])];
export const Wolkenmaschine = richte(-55, (b, s) => {
  // Der Kessel steht vorne, alles andere schwebt links und rechts daneben. Höher als 1,6 im Bild beginnt das Namensschild
  const KUPFER = 0xf08a3c, gross = s >= 10, lang = s >= 3, KZ = 0.45, mx = lang ? gross ? 0.04 : -0.16 : 0, hoch = lang ? 1.42 : 0.84, vorn = l => bewege(l, [0, 0, KZ]), hoehe = (y, w) => (y + 0.62 * w) / 0.79;
  b.matt(vorn([huegel(0.54, 0x5a5784), t(Rohr(0.45, 0.49, 0.16, 12), 0xb4a9cf, [0, 0.1, 0])]));
  // Zwei Messuhren sehen aus wie Augen, die Ofenklappe wie ein Mund, der beim Pusten auf und zu geht
  b.matt(vorn([t(Dreh([[0.3, 0.16], [0.42, 0.24], [0.46, 0.4], [0.43, 0.56], [0.32, 0.7], [0.17, 0.77], [0, 0.78]], 13), KUPFER), ...[0.3, 0.62].map((y, i) => t(new THREE.TorusGeometry([0.455, 0.395][i], 0.028, 3, 14), GELB, [0, y, 0], [PI / 2, 0, 0])), ...[-1, 1].flatMap(q => [t(Rohr(0.135, 0.135, 0.07, 10), GELB, [q * 0.16, 0.52, 0.39], [PI / 2 - 0.25, 0, 0]), t(Rohr(0.107, 0.107, 0.03, 10), 0xffffff, [q * 0.16, 0.528, 0.425], [PI / 2 - 0.25, 0, 0]), t(ball(0.054), 0x1b1740, [q * 0.145, 0.525, 0.447], [0, 0, 0], [1, 1.2, 0.5])]),
    t(Schlauch([[0.4, 0.4, 0], [0.62, 0.42, 0.02], [0.66, 0.66, 0.02], [0.62, 0.86, 0]], 0.055, 8), GELB), t(Rohr(0.1, 0.06, 0.1, 8), GELB, [0.61, 0.9, 0])]));
  b.dreht(c => { const halb = (r, w, f) => t(new THREE.CylinderGeometry(r, r, 0.05, 10, 1, false, 0, PI), f, [0, 0, w], [PI / 2, 0, -PI / 2]); c.matt(halb(0.19, 0, 0x8a3a24)); c.licht(halb(0.15, 0.013, 0xffc23a)); }, [0, 0.375, KZ + 0.455], (o, T) => { o.scale.set(1 - Math.sin(T * 3) * 0.06, 0.98 + Math.sin(T * 3) * 0.2, 1); });
  if (!lang) b.matt(vorn([t(Rohr(0.15, 0.13, 0.14, 10), GELB, [0, 0.82, 0])]));
  // Langer Schornstein aus sechs dicken Trommeln, ein bisschen krumm
  else { const p = [[0, 0.68], [0.08, 0.81], [0.11, 0.94], [0.06, 1.06], [mx / 2, 1.17], [mx, 1.29], [mx, 1.41]]; b.matt(p.slice(1).map((q, i) => stab([p[i][0], p[i][1], KZ - 0.03], [q[0], q[1], KZ - 0.03], i % 2 ? 0.125 : 0.145, i % 2 ? 0xfff6e4 : ROT, 9)), t(Rohr(0.23, 0.14, 0.15, 10), GELB, [mx, 1.45, KZ - 0.03])); }
  // Ohne Pause steigt Neues auf: aus dem Schornstein Wölkchen, ab Stufe 4 Ringe, dazu pustet dann das Seitenrohr. [x, y, z] Start, hub Steighöhe
  const steigt = (n, i, l, [x, y, w], hub, gr = 1) => b.dreht(c => c.matt(l), [x, y, w], (o, T) => { const u = (T * 0.24 + i / n) % 1; o.position.set(x + Math.sin(u * 5 + i) * 0.05, y + u * hub, w); o.scale.setScalar(0.001 + gr * (0.35 + u * 0.75) * weich(0, 0.12, u) * (1 - weich(0.88, 1, u))); o.rotation.y = i * 2 + T * 0.4; });
  const bausch = [t(ball(0.18, 8, 5), 0xffffff), t(Kugel(0.12, 0), 0xffffff, [0.15, -0.03, 0.04]), t(Kugel(0.12, 0), 0xffffff, [-0.14, 0.02, -0.04])], ring = [t(new THREE.TorusGeometry(0.3, 0.09, 4, 11), 0xffffff, [0, 0, 0], [PI / 2, 0, 0])], oben = [mx, hoch, KZ];
  for (let i = 0; i < (gross ? 2 : 3); i++) if (s >= 4 && !gross) steigt(3, i, ring, oben, 0.55); else steigt(gross ? 2 : 3, i, bausch, oben, s === 2 ? 0.4 : 0.55);
  if (s >= 4) for (let i = 0; i < (gross ? 1 : 2); i++) steigt(gross ? 1 : 2, i, bausch, [0.61, 0.95, KZ], 0.4, 0.62);
  const schwebt = (l, x, y, w, i) => b.dreht(c => c.matt(l), [x, hoehe(y, w), w], (o, T) => { o.position.set(x + Math.sin(T * 0.5 + i) * 0.03, hoehe(y, w) + Math.sin(T * 0.9 + i * 2) * 0.045, w); });
  // Die erste Wolke: erst über dem Kessel, dann rechts daneben, ab Stufe 8 größer am Ende der Treppe, mit dem Bett darauf
  if (s >= 2) schwebt([wolke(0xffffff, 0xd3dcf6, s === 2 ? 1.25 : s < 8 ? 1.05 : 1.35, 5, s < 9 ? 3 : 1), s >= 9 ? bewege(bett, [0, 0.24, 0.06], [0.1, 0.6, 0], 1.36) : []].flat(), s === 2 ? 0 : s < 8 ? 0.66 : 0.62, s === 2 ? 0.86 : s < 8 ? 0.98 : 0.74, s === 2 ? KZ : s < 8 ? -0.1 : -0.35, 0);
  if (s >= 5) { schwebt(wolke(0xff94cc, 0xe06fb0, gross ? 1.05 : 1, 4, gross ? 1 : 3), gross ? -0.46 : -0.82, gross ? 0.36 : 0.86, gross ? -0.38 : -0.1, 1); schwebt(wolke(0xff94cc, 0xe06fb0, gross ? 0.95 : 0.8, 4, gross ? 1 : 3), s < 8 ? 1.16 : gross ? -1.2 : -1.42, s < 8 ? 0.42 : gross ? 0.36 : 0.6, s < 8 ? 0.2 : gross ? -0.32 : 0, 2); }
  // Regenwolke mit eigener Pfütze
  if (s >= 6) {
    const x = -0.98, w = 0.4; schwebt(wolke(0x65709f, 0x474f7d, 0.92, 5, gross ? 1 : 3), x, 0.34, w, 3); b.matt(amHang([t(Rohr(0.29, 0.31, 0.06, 12), 0x3f9dff), t(new THREE.TorusGeometry(0.18, 0.014, 3, 10), 0xcfeaff, [0, 0.035, 0], [PI / 2, 0, 0])], -0.84, 0.4));
    for (let i = 0; i < 3; i++) b.dreht(c => c.matt(kreis(4, 0.21, (a, d) => t(Kegel(0.045, 0.2, 4), 0x7fd4ff, [a, 0, d]), i), t(Kegel(0.045, 0.2, 4), 0x7fd4ff, [0.03 * i, 0.04, 0])), [x + 0.06, 0.6, w], (o, T) => { const u = (T * 1.1 + i / 3) % 1; o.position.y = 0.58 - u * 0.74; });
  }
  // Schäfchenwolken hüpfen vorne vor dem Kessel
  if (s >= 7) for (let i = 0; i < 3; i++) { const x = i * 0.46 - 0.42, w = [1.09, 1.15, 1.05][i], y = [-0.29, -0.27, -0.27][i]; b.dreht(c => c.matt(bewege(schaf, [0, 0, 0], [0, 0, 0], 0.98)), [x, 0, w], (o, T) => { const h = Math.abs(Math.sin(T * 2.2 - i * 0.7)); o.position.y = y + h * 0.17; o.rotation.set(0, -1.0 + Math.sin(T * 0.7 + i) * 0.25, 0.15 - h * 0.25); }); }
  // Wolkentreppe: große bauschige Stufen im Bogen vom Boden bis zur Wolke, ein Küken hüpft hinauf
  if (s >= 8) {
    const p = [[0.84, -0.5, 0.6], [0.99, -0.33, 0.43], [1.1, -0.15, 0.26], [1.17, 0.03, 0.1], [1.19, 0.21, -0.06], [1.15, 0.39, -0.2], [1.04, 0.56, -0.32]].map(([x, y, w]) => [x, hoehe(y, w), w]), n = p.length;
    b.dreht(c => {
      c.matt(p.map(([x, y, w], i) => { const f = i % 2 ? 0xffffff : 0xff94cc; return [t(ball(0.21, 8, 4), f, [x, y, w], [0, 0, 0], [1.2, 0.5, 1]), gross ? [] : t(Kugel(0.15, 0), f, [x + 0.2, y - 0.02, w + 0.04], [0, i, 0], [1, 0.62, 1])]; }));
      c.dreht(d => d.matt(bewege(mini, [0, 0, 0], [0, -0.5, 0], 0.2)), [1, 0, 0], (o, T) => { const u = (T * 0.9) % (n + 1.5), i = Math.min(n - 1, Math.floor(u)), j = Math.min(n - 1, i + 1), k = weich(0.35, 1, u - i), a = p[i], d = p[j]; o.position.set(a[0] + (d[0] - a[0]) * k, a[1] + (d[1] - a[1]) * k + 0.08 + Math.sin(k * PI) * 0.15, a[2] + (d[2] - a[2]) * k); o.scale.setScalar(0.001 + weich(0, 0.3, u) * (1 - weich(n + 1, n + 1.5, u))); });
    }, [0, 0, 0], (o, T) => { o.position.y = Math.sin(T * 0.9) * 0.03; });
  }
  // Der Wolkenelefant steht auf den rosa Wolken und bläst die Ringe jetzt selbst. Leicht nach hinten gelehnt, sonst sieht die Kamera nur seinen Rücken
  if (gross) {
    b.dreht(c => c.matt(elefant), [-0.78, hoehe(0.95, -0.4), -0.4], (o, T) => { o.position.y = hoehe(0.95, -0.4) + Math.sin(T * 1.1) * 0.04; o.rotation.set(-0.35, -2.32 + Math.sin(T * 0.6) * 0.1, Math.sin(T * 0.8) * 0.03); o.scale.setScalar(1.02); });
    for (let i = 0; i < 2; i++) steigt(2, i, ring, [-1.64, 2.05, 0.05], 0.6, 0.8);
  }
});

// ---------- Bohrturm ----------
// Gewundene Stange von y0 bis y1. r(u): Halbmesser über die Höhe 0 bis 1, w: Windung, rille: wie tief sie eingedrückt ist
const gewinde = (y0, y1, r, w, rille = 0, n = 12, k = 8) => { const g = new THREE.CylinderGeometry(1, 1, y1 - y0, k, n, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) + (y0 + y1) / 2, a = Math.atan2(p.getZ(i), p.getX(i)), q = r((y - y0) / (y1 - y0)) * (1 - rille * (0.5 + 0.5 * Math.cos(a * 2))); p.setXYZ(i, Math.cos(a + y * w) * q, y, Math.sin(a + y * w) * q); } return g; };
// Farben je Spalte, die sich mit der Stange winden
const winde = (w, f, k = 8) => m => f[Math.floor(((Math.atan2(m.z, m.x) - m.y * w) / 6.2832 % 1 + 1) % 1 * k) % f.length];
// Wendel wie am Erdbohrer: ein rotes Band, das sich von y0 bis y1 hochschraubt, innen ri(u), außen ra(u), steigt je Umdrehung um g, der Rand ist heller
const BLATT = [0xe8344e, 0xff5a6e, 0xd42c48, 0xffa3b4], wendel = (y0, y1, ri, ra, g, dick, n = 12) => { const k = Math.round((y1 - y0) / g * n), l = BLATT.map(() => []), p = (i, r, h = 0) => { const a = i / n * 6.2832; return [Math.cos(a) * r(i / k), y0 + (y1 - y0) * i / k + h, Math.sin(a) * r(i / k)]; }; for (let i = 0; i < k; i++) { l[(i >> 1) % 3].push([p(i, ri), p(i, ra), p(i + 1, ra)], [p(i, ri), p(i + 1, ra), p(i + 1, ri)]); l[3].push([p(i, ra), p(i, ra, -dick), p(i + 1, ra, -dick)], [p(i, ra), p(i + 1, ra, -dick), p(i + 1, ra)]); } return l.map((x, j) => t(Dreiecke(x), BLATT[j])); };
// Weißer Kern vom Riesenbohrer, leicht schattiert, weil er von selbst leuchtet
const KERN = m => [0xe3dcf8, 0xffffff, 0xf3effd][Math.floor(Math.atan2(m.z, m.x) * 1.592 + 5) % 3];
const STAHL = [0x8f97c8, 0xf4f6ff, 0xf4f6ff, 0x8f97c8], TUERKIS = 0x25c9bd, ERDE = 0x8a5632, LEHM = 0xa56a3c;
// Vier Beine, die oben zusammenlaufen: u unten, o oben, h Höhe, d Dicke
const gestell = (u, o, h, d, f, f2) => { const p = (i, v) => { const q = u + (o - u) * v; return [[1, 1], [1, -1], [-1, -1], [-1, 1]][i % 4].map(x => x * q).flatMap((x, j) => j ? [h * v, x] : [x]); }; return [0, 1, 2, 3].flatMap(i => [stab(p(i, -0.12), p(i, 1), d, f), ...[0.3, 0.66].map(v => stab(p(i, v), p(i + 1, v), d * 0.75, f2, 3))]); };
// Rundes Huhn als Nickpumpe, schaut nach +x und kippt um den Nullpunkt
const pumphuhn = [t(Kugel(0.25, 1), 0xffffff, [-0.06, 0.1, 0], [0, 0, 0], [1.2, 0.95, 0.9]), t(Rohr(0.11, 0.19, 0.24, 7), 0xffffff, [0.15, 0.25, 0], [0, 0, -0.5]), t(ball(0.17, 8, 5), 0xffffff, [0.25, 0.38, 0]), ...[[0.15, 0.53, 0.08], [0.25, 0.58, 0.09], [0.35, 0.54, 0.075]].map(([x, y, r]) => t(Kugel(r, 0), ROT, [x, y, 0], [0, 0, 0], [1, 1.15, 0.7])), t(Kegel(0.09, 0.25, 4), 0xff9a1f, [0.5, 0.35, 0], [0, 0, -PI / 2 - 0.15]), t(Kugel(0.065, 0), ROT, [0.39, 0.22, 0], [0, 0, 0], [0.8, 1.4, 0.7]),
  ...[-1, 1].flatMap(q => [t(ball(0.052, 6, 4), 0x1b1740, [0.34, 0.42, q * 0.13]), t(Kugel(0.02, 0), 0xffffff, [0.365, 0.45, q * 0.17]), t(Kugel(0.16, 0), HELL, [-0.1, 0.15, q * 0.19], [0, 0, 0.3], [1.25, 0.8, 0.45])]), ...[ROT, GELB, BLAU].map((f, i) => t(Kugel(0.155, 0), f, [-0.38 + i * 0.07, 0.22 + i * 0.1, 0], [0, 0, -0.45 - i * 0.4], [1.5, 0.45, 0.5]))];
// Geringelter Regenwurm: Der Kopf schaut oben aus dem Erdhaufen nach vorne oben, ein Buckel vorne aus dem Hang
const RINGEL = [0xff5fa8, 0xffb8da], wurm = [t(Schlauch([[0.08, -0.3, 0], [0.16, 0, -0.02], [-0.09, 0.2, 0], [0, 0.46, 0.04]], 0.11, 11), m => RINGEL[Math.floor(m.y * 12 + 9) % 2]), ...bewege([t(ball(0.142, 8, 5), RINGEL[1]), ...[-1, 1].flatMap(q => [t(ball(0.076), 0xffffff, [q * 0.075, 0.055, 0.1]), t(ball(0.045, 6, 3), 0x1b1740, [q * 0.07, 0.06, 0.16])]), t(kasten(0.12, 0.03, 0.03), 0xb52468, [0, -0.06, 0.13])], [0, 0.49, 0.05], [-0.5, 0, 0])];
const buckel = t(new THREE.TorusGeometry(0.16, 0.095, 6, 9, PI), m => RINGEL[Math.floor(Math.atan2(m.y, m.x) * 2.9 + 9) % 2]);
// Leuchtkugel mit hellem Scheitel und dunklerem Bauch, sonst sieht sie aus wie eine flache Scheibe
const leuchte = (r, x, y, w, f = [0xffef8a, 0xffd42e, 0xffae1c], g = ball(r)) => t(g, m => m.y > y + r * 0.35 ? f[0] : m.y > y - r * 0.35 ? f[1] : f[2], [x, y, w]);
// So weit dreht sich der Ausgang der Bohrspitze um die Planetenachse, damit er Achterbahn und Dackelring ausweicht. AUSGANGG: Planet mit Gesicht
const AUSGANG = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), -0.44), AUSGANGG = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), 0.17);
export const Bohrturm = richte(88, (b, s) => {
  const riesig = s >= 10, zucker = s >= 7, voll = s >= 8, [tx, tw] = s < 2 ? [0, 0] : riesig ? [0, -0.1] : [0.06, -0.16], P = s < 2 ? 0.52 : s < 4 ? 0.9 : voll ? 1.04 : 1;
  b.matt(huegel(P, 0xf2d79c));
  // Bohrturm an [x, w] mit Kopf, Bohrer und Drehgriff. Ab Stufe 4 leuchten die Enden vom Griff
  const turm = (x, w, h, u, o, d, f, f2, zf, dir) => {
    const g = h, oben = zucker ? h + 0.62 * g : h + 0.3 * g, r = zucker ? 0.17 * g : 0.15 * g, wi = dir * (zucker ? 4.6 : 7) / g;
    b.matt(bewege([...gestell(u, o, h, d, f, 0xffffff), t(Kiste(o * 2.7, 0.2 * g, o * 2.3, 0.05), f2, [0, h + 0.05 * g, 0]), t(Rohr(r + 0.07 * g, r + 0.1 * g, 0.06, 9), ERDE, [0, 0.06, 0]), t(Rohr(r + 0.02 * g, r + 0.02 * g, 0.02, 9), 0x2c2145, [0, 0.09, 0])], [x, 0, w]));
    b.dreht(c => {
      const F = zucker ? winde(wi, [zf, zf, 0xffffff, 0xffffff]) : winde(wi, STAHL), stange = t(gewinde(-0.12, oben, () => r, wi, zucker ? 0 : 0.5, 11), F); if (zucker) c.matt(stange); else c.glanz(stange);
      c.matt(t(kasten(0.52 * g, 0.07 * g, 0.07 * g), GELB, [0, oben + 0.02, 0]), t(ball(zucker ? r * 1.12 : 0.1 * g, 8, 4), GELB, [0, oben + 0.02, 0]));
      if (s >= 4) c.licht([-1, 1].map(q => leuchte(0.14 * g, q * 0.3 * g, oben + 0.02, 0))); else c.matt([-1, 1].map(q => t(ball(0.07 * g), ROT, [q * 0.3 * g, oben + 0.02, 0])));
    }, [x, 0, w], (o, T) => { o.rotation.y = dir * T * 1.7; o.position.y = Math.sin(T * 0.9 + dir) * 0.05; });
  };
  if (!riesig) turm(tx, tw, 1, 0.34, 0.15, 0.045, ORANGE, TUERKIS, ROT, 1);
  if (s >= 2) turm(...(riesig ? [-0.84, -0.08, 0.5] : [-0.62, -0.06, 0.68]), 0.23, 0.1, 0.036, TUERKIS, ORANGE, 0x2fc26a, -1);
  // Brauner Erdhaufen mit Schaufel, oben schaut ein Wurm heraus. Vom Bohrer fliegen Brocken herüber
  if (s >= 3) {
    const [x, w, g] = voll ? [0.9, 0, 0.86] : [0.66, 0.2, 1], berg = (r, h, y, x, w) => t(Dreh([[r * 1.15, -0.2], [r, 0], [r * 0.68, h * 0.55], [r * 0.3, h * 0.93], [0, h]], 9), y, [x, 0.03, w], [0, x * 3, 0], [1, 1, 1], 0.09);
    b.matt(bewege([berg(0.42, 0.5, ERDE, 0, 0), berg(0.23, 0.26, LEHM, 0.27, 0.2), ...bewege([buckel], [-0.13, 0.12, 0.34], [-0.25, 0.25, 0]), stab([0.16, 0.2, 0], [0.42, 0.8, -0.06], 0.03, 0xffd98a), stab([0.33, 0.8, -0.02], [0.51, 0.8, -0.1], 0.038, ROT), t(kasten(0.19, 0.2, 0.03), 0xc9d2ee, [0.16, 0.26, 0.04], [0.1, 0, -0.35])], [x, 0, w], [0, 0, 0], g));
    b.dreht(c => c.matt(bewege(wurm, [0, 0, 0], [0, 0, 0], g)), [x, 0.5, w], (o, T) => { o.position.y = g * (0.5 - 0.3 * weich(0.55, 0.95, Math.sin(T * 0.8 + 2))); o.rotation.set(0.06, Math.sin(T * 0.9) * 0.4 - 0.15, Math.sin(T * 1.7) * 0.14); });
    if (!riesig) for (let i = 0; i < 3; i++) b.dreht(c => c.matt(t(Kugel(0.06 + i * 0.01, 0), i % 2 ? LEHM : ERDE)), [tx, 0, tw], (o, T) => { const u = (T * 0.75 + i / 3) % 1; o.position.set(tx + (x - tx) * u, 0.08 + u * 0.28 + Math.sin(u * PI) * 0.5, tw + (w - tw) * u); o.rotation.set(T * 4, T * 3 + i, 0); });
  }
  // Gelbe Warnlampen auf rot-weißen Pfosten
  if (s >= 4) for (const [x, w] of [[-1.0, 0.2], [-0.34, -0.84], voll ? [1.03, 0.46] : [0.3, 0.86]]) { b.matt(t(new THREE.CylinderGeometry(0.05, 0.055, 0.5, 5, 4, true), m => Math.floor((m.y + 0.12) / 0.125 + 9) % 2 ? 0xffffff : ROT, [x, 0.13, w]), t(Rohr(0.12, 0.12, 0.05, 7), DUNKEL, [x, 0.39, w])); b.licht(leuchte(0.15, x, 0.49, w)); }
  // Die Pumpe pickt wie ein Huhn in ihr eigenes Loch
  if (s >= 5) {
    const [x, w] = riesig ? [-0.66, 0.58] : [-0.58, 0.5], d = -0.35; b.matt(bewege([...[-1, 1].flatMap(q => [-1, 1].map(p => stab([p * 0.2, -0.05, q * 0.26], [0, 0.4, q * 0.24], 0.045, 0xff9a1f))), t(Rohr(0.05, 0.05, 0.6, 7), BLAU, [0, 0.4, 0], [PI / 2, 0, 0]), t(Rohr(0.12, 0.17, 0.12, 8), ERDE, [0.66, 0.08, 0]), t(Rohr(0.085, 0.085, 0.02, 8), 0x2c2145, [0.66, 0.145, 0])], [x, 0, w], [0, d, 0]));
    b.dreht(c => c.matt(pumphuhn), [x, 0.4, w], (o, T) => { const p = Math.max(0, Math.sin(T * 2.6)); o.rotation.set(0, d, 0.08 - p * p * 0.92); });
  }
  // Heißer Geysir: eine Fontäne aus wirbelndem Wasser, oben eine Dampfwolke mit Tropfen
  if (s >= 6) {
    const [x, w] = riesig ? [0.8, -0.7] : [0.72, -0.66], hoch = T => (riesig ? 0.8 : 1.02) + Math.sin(T * 1.4) * (riesig ? 0.1 : 0.17);
    b.matt(t(Rohr(0.25, riesig ? 0.31 : 0.4, 0.5, 10), 0xff7a3c, [x, -0.08, w]), t(Rohr(0.2, 0.22, 0.05, 10), GELB, [x, 0.18, w]), t(Rohr(0.15, 0.15, 0.03, 9), 0x35d0e0, [x, 0.2, w]));
    b.dreht(c => c.matt(t(gewinde(0, 1, u => 0.1 + u * u * 0.09, 4, 0, 5), winde(4, [0x5fd0ff, 0x5fd0ff, 0xffffff, 0xffffff]))), [x, 0.15, w], (o, T) => { o.scale.set(1, hoch(T) - 0.15, 1); o.rotation.y = T * 2; });
    b.dreht(c => c.matt([[0, 0.06, 0, 0.23], [0.24, -0.03, 0.03, 0.17], [-0.23, -0.02, 0.04, 0.18], [0.02, -0.01, 0.22, 0.17], [0, 0, -0.2, 0.15]].map(([a, y, d, r], i) => t(ball(r), i % 2 ? 0xc8f1ff : 0xffffff, [a, y, d]))), [x, 1, w], (o, T) => { o.position.y = hoch(T); o.rotation.y = T * 0.6; });
    for (let i = 0; i < 2; i++) b.dreht(c => c.matt(kreis(6, 0.3, (a, d) => t(new THREE.OctahedronGeometry(0.075, 0), i ? 0xffffff : 0x9fe6ff, [a, 0, d], [0, 0, 0], [1, 1.6, 1]), i * 0.5)), [x, 1, w], (o, T) => { const u = (T * 0.7 + i / 2) % 1; o.position.y = hoch(T) + 0.1 + u * 0.35 - u * u * 1.35; o.scale.set(0.4 + u * 1.15, 1, 0.4 + u * 1.15); });
  }
  // Warmes Planschbecken, darin ein Küken mit Schwimmreifen
  if (voll) {
    const [x, w, g] = riesig ? [0.66, 0.69, 0.88] : [0.52, 0.62, 1]; b.matt(bewege([...[0x2f8cff, GELB, 0xff6fb5].map((f, i) => t(new THREE.TorusGeometry(0.33, 0.075, 4, 12), f, [0, 0.1 + i * 0.115, 0], [PI / 2, 0, 0])), t(new THREE.CircleGeometry(0.32, 13), 0x57dcf5, [0, 0.3, 0], [-PI / 2, 0, 0])], [x, 0, w], [0, 0, 0], g));
    b.dreht(c => c.matt(bewege([...bewege(mini, [0, -0.04, 0], [0, 0, 0], 0.22), t(new THREE.TorusGeometry(0.16, 0.055, 4, 10), m => Math.floor(Math.atan2(m.z, m.x) * 1.592 + 5) % 2 ? 0xffffff : ROT, [0, 0.03, 0], [PI / 2, 0, 0])], [0, 0, 0], [0, 0, 0], g)), [x, 0.34, w], (o, T) => { o.position.set(x + Math.sin(T * 0.7) * 0.06, g * 0.33 + Math.sin(T * 2.3) * 0.02, w + Math.cos(T * 0.7) * 0.05); o.rotation.set(Math.sin(T * 1.9) * 0.08, Math.sin(T * 0.5) * 0.8, 0); });
    for (let i = 0; i < 3; i++) b.dreht(c => c.matt(t(ball(0.09), 0xffffff)), [x, 0.4, w], (o, T) => { const u = (T * 0.35 + i / 3) % 1; o.position.set(x + Math.sin(i * 2.1 + u * 3) * 0.17, 0.4 + u * 0.6, w - 0.12); o.scale.setScalar(0.001 + weich(0, 0.35, u) * (1 - weich(0.7, 1, u))); });
  }
  // Glühendes Bohrloch: ein weißglühendes Loch mit Zacken aus Glut. Ringsum strahlt es unter dem Sand hervor, und Glutkugeln springen heraus
  if (s >= 9) {
    const r = riesig ? 0.48 : 0.38, stern = (x, w, R, q, f, y) => t(Dreiecke(Array.from({ length: 22 }, (_, i) => { const p = j => { const a = j / 22 * 6.2832 + 0.14, l = j % 2 ? q : R * (0.88 + 0.12 * Math.sin(j * 2.3)); return [x + Math.cos(a) * l, y, w + Math.sin(a) * l]; }; return [[x, y, w], p(i), p((i + 1) % 22)]; })), f);
    b.licht(stern(0, 0, 0.93, 0.62, 0xff8a2e, 0.056), stern(tx * 0.5, tw * 0.5, 0.74, 0.5, 0xffc53a, 0.064), t(Rohr(r, r + 0.05, 0.05, 14), m => Math.hypot(m.x - tx, m.z - tw) > r * 0.75 ? 0xffe35a : 0xfff8cf, [tx, 0.085, tw]));
    const kranz = (R, q, f, y, tief, n = 15) => t(Dreiecke(Array.from({ length: n * 2 }, (_, i) => { const p = (j, l, h) => { const a = j / n * PI; return [Math.cos(a) * l, h, Math.sin(a) * l]; }, k = j => j % 2 ? [q, y - tief * 0.6] : [R * (0.95 + 0.05 * Math.sin(j % (n * 2) * 1.9)), y - tief]; return [[p(i, 1, y), p(i + 1, ...k(i + 1)), p(i, ...k(i))], [p(i, 1, y), p(i + 1, 1, y), p(i + 1, ...k(i + 1))]]; }).flat()), f);
    b.dreht(c => c.licht(kranz(1.54, 1.24, 0xff7a24, -0.1, 0.22), kranz(1.38, 1.17, 0xffd93a, -0.05, 0.13)), [0, 0, 0], (o, T) => { o.rotation.y = T * 0.12; o.scale.setScalar(1 + 0.03 * Math.sin(T * 2.4)); });
    for (let i = 0; i < 5; i++) b.dreht(c => c.licht(leuchte(0.11, 0, 0, 0, i % 2 ? [0xffe14d, 0xff8a2e, 0xf0561c] : undefined, Kugel(0.11, 0))), [tx, 0.1, tw], (o, T) => { const u = (T * 0.5 + i / 5) % 1, a = i * 1.257 + 0.35; o.position.set(tx + Math.cos(a) * (0.2 + u * 0.75), 0.1 + Math.sin(u * PI) * 1.1, tw + Math.sin(a) * (0.2 + u * 0.75)); o.scale.setScalar(0.001 + weich(0, 0.15, u) * (1 - weich(0.85, 1, u))); });
  }
  // Riesiger roter Erdbohrer, oben reitet ein Küken. Auf der anderen Seite des Planeten kommt die Spitze heraus
  if (riesig) {
    const hoch = T => Math.sin(T * 0.9) * 0.06, dreh = T => (T - AN) * 1.1 - 1.7;
    b.matt(bewege([...kreis(4, 0.7, (a, d) => stab([a, -0.1, d], [a * 0.88, 0.46, d * 0.88], 0.06, ORANGE), PI / 4), t(new THREE.CylinderGeometry(0.6, 0.62, 0.12, 14, 1, true), TUERKIS, [0, 0.46, 0])], [tx, 0, tw]));
    b.dreht(c => { c.matt(t(Rohr(0.2, 0.28, 0.12, 10), TUERKIS, [0, 1.22, 0]), t(Rohr(0.08, 0.08, 1.24, 7), TUERKIS, [0, 1.26, 0], [0, 0, PI / 2])); c.licht(t(gewinde(-0.1, 1.2, () => 0.22, 0, 0, 1, 10), KERN), wendel(-0.05, 1.1, () => 0.2, () => 0.55, 0.42, 0.07), [-1, 1].map(q => leuchte(0.15, q * 0.62, 1.26, 0))); }, [tx, 0, tw], (o, T) => { o.rotation.y = dreh(T); o.position.y = hoch(T); });
    b.dreht(c => c.matt(bewege(mini, [0, 0, 0], [0, 0, 0], 0.27)), [tx, 1.3, tw], (o, T) => { o.position.y = 1.3 + hoch(T) + Math.abs(Math.sin(T * 3)) * 0.04; o.rotation.set(-0.1, Math.sin(T * 0.8) * 0.6, Math.sin(T * 1.9) * 0.12); });
    // Die Spitze kommt nicht genau gegenüber heraus, sondern ein Stück weiter unten. Nur so sieht man sie, wenn die Kamera auf den Bohrturm schaut, und dort ist mehr Platz
    b.kreist(c => {
      // Auf vollen Planeten ist die Spitze schmaler
      const breit = o => 0.25 + 0.53 * platz(o.parent).scale.x;
      c.dreht(d => d.matt(kreis(8, 1.8, (x, y, a, i) => t(Kugel(0.26 + (i % 3) * 0.06, 0), i % 2 ? ERDE : LEHM, [x, -2.5, y]))), [0, 0, 0], o => { const f = breit(o); o.scale.set(f, 1, f); });
      c.dreht(d => d.licht(t(gewinde(-4.8, -2.3, u => 1.2 * Math.max(0, u) + 0.001, 0, 0, 5, 10), m => m.y < -4.2 ? 0xffd42e : KERN(m)), wendel(-4.3, -2.3, u => 0.2 + 0.9 * u, u => 0.5 + 1.25 * Math.pow(u, 0.75), 0.62, 0.12)), [0, 0, 0], (o, T) => { const f = breit(o); o.scale.set(f, 1, f); o.rotation.y = dreh(T); o.position.y = hoch(T) * 1.8; });
      c.dreht(d => d.matt(kreis(6, 1.9, (x, y, a, i) => t(Kugel(0.14 + (i % 3) * 0.05, 0), i % 2 ? ERDE : LEHM, [x, -2.9 - (i % 3) * 0.35, y]))), [0, 0, 0], (o, T) => { const f = breit(o); o.scale.set(f, 1, f); o.rotation.y = T * 0.5; o.position.y = Math.sin(T * 1.7) * 0.12; });
    }, o => { const p = platz(o), v = p.position.z > 0; o.quaternion.set(0, 0, 0, 1).slerp(p.quaternion, v ? 0.68 : 0.45).premultiply(v ? AUSGANG : AUSGANGG); });
  }
});

// ---------- Roboterhund ----------
const BLECH = 0xd6e1ff, KUPFER = 0xf27c34, SILBER = 0xf6f8ff, ROSA = 0xff6fb0, WOLLE = [ROSA, 0xffe066, TUERKIS], STIEFEL = [ROT, 0x2f8cff, 0xffd21f, 0x35c27a, 0xff6fb0, 0x9b5cff, 0xff8a2e, 0x25c9bd];
// Dackelkopf mit Blick nach +x, der Hals sitzt im Nullpunkt: Blech, lange Schnauze und große Schlappohren aus Kupfer. Ab Stufe 3 leuchten Lampen statt Augen
const dackelkopf = lampe => {
  const matt = [stab([-0.12, -0.08, 0], [0.12, 0.24, 0], 0.14, BLECH, 8), t(Kugel(0.255, 1), BLECH, [0.17, 0.35, 0], [0, 0, 0], [1.05, 0.98, 1]), t(Rohr(0.125, 0.185, 0.34, 8), m => m.y < 0.235 ? SILBER : BLECH, [0.46, 0.27, 0], [0, 0, -PI / 2 - 0.06]), t(Rohr(0.195, 0.2, 0.055, 8), KUPFER, [0.32, 0.28, 0], [0, 0, -PI / 2 - 0.06]),
    t(ball(0.11), 0x1b1740, [0.65, 0.33, 0]), t(kasten(0.17, 0.045, 0.13), 0xff5f95, [0.53, 0.1, 0], [0, 0, -0.8])], licht = [];
  for (const q of [-1, 1]) {
    matt.push(t(ball(0.21, 8, 5), KUPFER, [-0.01, 0.13, q * 0.3], [q * -0.34, 0, 0.12], [0.76, 1.6, 0.36]), t(Kugel(0.055, 0), SILBER, [0.02, 0.43, q * 0.235]));
    const o = lampe ? [0.29, 0.52, q * 0.165] : [0.31, 0.49, q * 0.125], auge = l => auf(l, V(0.8, 0.42, q * 0.4), 0).map(g => g.translate(...o));
    if (lampe) { matt.push(...auge([t(Rohr(0.195, 0.12, 0.14, 10), KUPFER, [0, 0.03, 0]), t(ball(0.075, 6, 3), 0x1b1740, [0, 0.115, 0])])); licht.push(...auge([t(Rohr(0.165, 0.165, 0.025, 10), 0xffe95c, [0, 0.1, 0]), t(Kugel(0.03, 0), 0xffffff, [0.03, 0.18, 0.02])])); }
    else matt.push(...auge([t(ball(0.125, 8, 5), 0xffffff), t(ball(0.075, 6, 3), 0x1b1740, [0, 0.075, 0]), t(Kugel(0.028, 0), 0xffffff, [0.03, 0.145, 0.02])]));
  }
  return { matt, licht };
};
const schluessel = [t(Rohr(0.035, 0.035, 0.2, 5), GELB, [0, 0.08, 0]), ...[-1, 1].map(q => t(new THREE.TorusGeometry(0.09, 0.036, 3, 8), GELB, [q * 0.095, 0.24, 0]))];
const propeller = [t(ball(0.075), GELB), ...[ROT, 0xffffff, ROT, 0xffffff].map((f, i) => t(Kugel(0.21, 0), f, [0.23, 0, 0], [0.45, 0, 0], [1, 0.14, 0.46]).rotateY(i * PI / 2))];
// Sprungfeder, hängt von oben herunter
const feder = (l, r = 0.1, d = 0.04) => t(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 16 }, (_, i) => V(Math.cos(i * 1.257) * r, -l * i / 15, Math.sin(i * 1.257) * r))), 20, d, 3), TUERKIS);
// Schraube mit Schlitz, der Kopf liegt auf 0, das Gewinde zeigt nach unten
const schraube = f => [t(Rohr(0.115, 0.115, 0.07, 8), f, [0, 0.035, 0]), t(kasten(0.19, 0.02, 0.045), DUNKEL, [0, 0.073, 0]), t(gewinde(-0.34, 0, u => 0.02 + Math.min(1, u * 3) * 0.045, 16, 0.4, 6, 7), 0x9fb0dc)];
const pfote = f => [t(Kiste(0.27, 0.13, 0.17, 0.06), f, [0.05, 0.065, 0])];
// Gummistiefel, die Sohle liegt auf 0
const stiefel = f => [t(Rohr(0.125, 0.1, 0.24, 7), f, [0, 0.17, 0]), t(Kiste(0.34, 0.14, 0.21, 0.07), f, [0.08, 0.07, 0])];
// Strickschlauch aus dicken Wulsten entlang x, k Wulste
const strick = (x0, x1, k, r, f) => { const p = [[r - 0.04, 0]]; for (let i = 1; i < k * 2; i++) p.push([r + (i % 2 ? 0.055 : 0), i / (k * 2) * (x1 - x0)]); p.push([r - 0.04, x1 - x0]); return t(Dreh(p, 10), m => f(Math.min(k - 1, Math.floor((m.x - x0) / (x1 - x0) * k))), [x0, 0, 0], [0, 0, -PI / 2]); };
// Runde um den Planeten: Die Achse [Länge, Breite] schaut ungefähr zur Kamera, so sieht man den ganzen Ring, und sie führt an den anderen Bauten vorbei. oben: Richtung, die im Bild oben liegt
const ringlage = (achse, oben) => { const n = richtung(achse), u = V(...oben).addScaledVector(n, -n.dot(V(...oben))).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(u, V(0, 0, 0).crossVectors(n, u), n)); };
const RB = 3.62, RINGA = ringlage([12, -18], [0.29, 0.83, 0.48]), RINGG = ringlage([8, 46], [0, 1, 0]);
const amRing = (l, a, g = 1, hoch = 0) => { const c = Math.cos(a), d = Math.sin(a), m = new THREE.Matrix4().makeBasis(V(-d, c, 0), V(c, d, 0), V(0, 0, -1)).scale(V(g, g, g)).setPosition(c * (RB + hoch), d * (RB + hoch), 0); return l.map(x => x.clone().applyMatrix4(m)); };
const hopp = T => Math.abs(Math.sin(T * 3.4)), gang = T => (T - AN) * 0.75 + 2.2, wende = T => { const w = Math.cos(gang(T)); return w / Math.sqrt(w * w + 0.2); };   // wende: -1 läuft nach links, 1 nach rechts
export const Roboterhund = richte(24, (b, s) => {
  const weit = s >= 5, [px, pw, pg] = s >= 7 ? [0.16, 0.12, 0.88] : weit ? [0.12, 0.18, 1] : [0, 0, 1], lampe = s >= 3, federn = s >= 4, pulli = s >= 6;
  // Hundekissen, rückt zusammen, sobald der Napf kommt
  b.matt(huegel(weit ? 0.98 : 0.74, 0xc9b4f2), t(Rohr(0.55 * pg, 0.6 * pg, 0.1, 16), 0xfff0d2, [px, 0.07, pw]), t(new THREE.TorusGeometry(0.57 * pg, 0.08, 4, 16), 0x3f6fe8, [px, 0.09, pw], [PI / 2, 0, 0]));
  const kopf = dackelkopf(lampe), setzeKopf = c => { c.matt(kopf.matt); if (lampe) c.licht(kopf.licht); };
  const schwanz = (c, x, y) => c.dreht(d => { d.matt(stab([0, 0, 0], [-0.12, 0.44, 0], 0.04, SILBER)); if (s >= 2) d.dreht(e => e.matt(propeller), [-0.13, 0.48, 0], (o, T) => { o.rotation.y = T * 9; }); else d.matt(t(ball(0.085), KUPFER, [-0.13, 0.48, 0])); }, [x, y, 0], (o, T) => { o.rotation.set(Math.sin(T * 8) * (s >= 2 ? 0.12 : 0.4), 0, 0); });
  // Der Dackel hüpft auf seinem Kissen hin und her. Beim Umdrehen schaut er immer zur Kamera
  if (s < 8) b.dreht(c => {
    const L = federn ? 0.5 : 0.17, hoehe = T => federn ? L * (0.5 + 0.7 * weich(0, 0.5, hopp(T))) : L;
    c.matt(t(Dreh([[0, -0.52], [0.14, -0.49], [0.21, -0.38], [0.21, -0.14], [0.225, -0.14], [0.225, -0.07], [0.21, -0.07], [0.21, 0.38], [0.14, 0.49], [0, 0.52]], 10), m => m.x > 0.07 && m.x < 0.14 && !pulli ? KUPFER : BLECH, [0, 0, 0], [0, 0, PI / 2]), pulli ? [strick(-0.43, 0.43, 6, 0.225, i => WOLLE[i % 3]), t(new THREE.TorusGeometry(0.17, 0.075, 4, 9), 0xffffff, [0.47, 0.08, 0], [0, PI / 2, 0.75])] : [-0.3, 0.3].flatMap(x => [-1, 1].map(q => t(Kugel(0.045, 0), KUPFER, [x, 0.13, q * 0.16]))));
    // Kurze Blechbeine, ab Stufe 4 Sprungfedern, die sich nach außen spreizen
    const beine = [[0.34, 1], [0.34, -1], [-0.34, 1], [-0.34, -1]], aussen = federn ? 0.33 : 0.15;
    c.dreht(d => d.matt(beine.map(([x, q]) => federn ? bewege([feder(L * 1.08)], [x, 0, q * 0.14], [-q * 0.36, 0, 0]) : t(Rohr(0.075, 0.075, L, 6), BLECH, [x, -L / 2, q * 0.13]))), [0, -0.1, 0], (o, T) => { o.scale.y = hoehe(T) / L; });
    c.dreht(d => d.matt(beine.map(([x, q]) => bewege(pfote(KUPFER), [x, 0, q * aussen]))), [0, -0.12 - L, 0], (o, T) => { o.position.y = -0.17 - hoehe(T); });
    c.dreht(d => setzeKopf(d), [0.45, 0.1, 0], (o, T) => { o.rotation.set(0, -0.4 * wende(T) + Math.sin(T * 1.1) * 0.12, -0.2 + Math.sin(T * 6.8) * 0.07); }); schwanz(c, -0.5, 0.08);
    c.dreht(d => d.matt(schluessel), [0.05, pulli ? 0.25 : 0.2, 0], (o, T) => { o.rotation.y = T * 2.2; });
  }, [0, 0.4, 0], (o, T) => {
    const p = hopp(T), steht = federn ? 0.17 + 0.5 * (0.5 + 0.7 * weich(0, 0.5, p)) + Math.max(0, p - 0.3) * 0.4 : 0.34 + p * 0.16;
    o.position.set((weit ? 0.08 : 0) + Math.sin(gang(T)) * 0.2, 0.12 + steht, weit ? 0.25 : 0.08); o.rotation.set(0, -1.8 + wende(T) * 0.75, Math.sin(T * 6.8) * 0.1);
  });
  // Riesensteckdose, gerade gestellt für die Kamera, mit orangem Kabel zum Kissen
  if (weit) b.matt(bewege([t(Kiste(1.36, 1.36, 0.22, 0.2), 0xffffff), t(Rohr(0.57, 0.57, 0.06, 16), HELL, [0, 0, 0.11], [PI / 2, 0, 0]), t(Rohr(0.49, 0.49, 0.04, 16), 0x93a6da, [0, 0, 0.13], [PI / 2, 0, 0]), ...[-1, 1].flatMap(q => [t(Rohr(0.125, 0.125, 0.04, 10), 0x1b1740, [q * 0.21, 0, 0.145], [PI / 2, 0, 0]), t(kasten(0.18, 0.09, 0.08), GELB, [0, q * 0.42, 0.14])])], [0.02, 0.86, -0.64], [-0.2, 0, 0.72]), t(Schlauch([[0.45, 0.42, -0.64], [0.86, 0.36, -0.56], [0.9, 0.1, -0.28], [0.62, 0.09, 0.0]], 0.055, 10), ORANGE));
  // Napf voller Schrauben mit Knochen vorne drauf
  if (s >= 7) b.matt(amHang([t(Dreh([[0.34, -0.02], [0.335, 0.04], [0.25, 0.24], [0.2, 0.24], [0.19, 0.18]], 12), m => m.y > 0.235 ? 0xffffff : ROT, [0, 0, 0], [0, PI / 12, 0]), t(ball(0.21, 9, 5), 0x7e8fd0, [0, 0.2, 0], [0, 0, 0], [1, 0.6, 1]), ...bewege([t(kasten(0.2, 0.065, 0.05), 0xffffff), ...[-1, 1].flatMap(x => [-1, 1].map(y => t(Kugel(0.058, 0), 0xffffff, [x * 0.11, y * 0.04, 0])))], [0, 0.125, 0.3], [-0.42, 0, 0]),
    ...[[-0.1, 0.3, 0.09, 0.45, 0.35, SILBER], [0.13, 0.31, 0.05, 0.3, -0.5, 0xffc93a], [0.02, 0.31, -0.13, -0.4, 0, SILBER]].flatMap(([x, y, w, rx, rz, f]) => bewege(schraube(f), [x, y, w], [rx, 0, rz])), ...bewege(schraube(0xffc93a), [-0.12, 0.26, -0.06], [-0.3, 0, PI - 0.6])], -0.26, 0.89));
  // Extralanger Dackel: acht Glieder aus Wolle, durch die eine Welle läuft, der Kopf links oben. Ab Stufe 9 hat er acht Paar Gummistiefel
  if (s >= 8 && s < 10) {
    const x0 = i => -0.98 + i * 0.27, welle = (T, i) => T * 1.5 - i * 0.55, y = (T, i) => (s >= 9 ? 0.78 : 0.68) - x0(i) * x0(i) / 8 + 0.07 * Math.sin(welle(T, i) * 2), z = (T, i) => pw - 0.03 + 0.13 * Math.sin(welle(T, i)), neig = (T, i) => -x0(i) / 4 - 0.26 * Math.cos(welle(T, i) * 2), gier = (T, i) => 0.26 * Math.cos(welle(T, i)), vor = T => px * 0.5 + Math.sin(T * 0.8) * 0.05;
    for (let i = 0; i < 8; i++) b.dreht(c => {
      c.matt(t(Dreh([[0.19, 0], [0.25, 0.07], [0.25, 0.27], [0.19, 0.34]], 10), WOLLE[i % 3], [-0.17, 0, 0], [0, 0, -PI / 2]));
      if (s >= 9) c.matt([-1, 1].flatMap(q => [stab([0, -0.08, q * 0.16], [0, -0.4, q * 0.32], 0.05, SILBER), ...bewege(stiefel(STIEFEL[i]), [0, -0.66, q * 0.36], [0, PI + q * 0.7, 0])])); else if (i < 1 || i > 6) c.matt([-1, 1].flatMap(q => [...bewege([feder(0.38)], [0, -0.1, q * 0.14], [-q * 0.42, 0, 0]), ...bewege(pfote(KUPFER), [0, -0.55, q * 0.32], [0, PI, 0])]));
    }, [x0(i), 0.5, pw], (o, T) => { o.position.set(x0(i) + vor(T), y(T, i), z(T, i)); o.rotation.set(0, gier(T, i), neig(T, i)); });
    b.dreht(c => { c.matt(t(new THREE.TorusGeometry(0.17, 0.075, 4, 9), 0xffffff, [0.02, 0, 0], [0, PI / 2, 0.75])); setzeKopf(c); }, [-1.1, 0.6, pw], (o, T) => { o.position.set(-1.12 + vor(T), y(T, -0.5) + 0.05, z(T, -0.6)); o.rotation.set(0, -2.3 + Math.sin(T * 1.1) * 0.2, -0.25 + Math.sin(T * 3.4) * 0.08); });
    b.dreht(c => { c.matt(t(ball(0.2), BLECH)); c.dreht(d => schwanz(d, 0, 0.05), [0, 0, 0], o => { o.rotation.y = PI; }); }, [1.1, 0.5, pw], (o, T) => { o.position.set(1.06 + vor(T), y(T, 7.6), z(T, 7.6)); });
    b.dreht(c => c.matt(schluessel), [0, 0.8, pw], (o, T) => { o.position.set(x0(4) + vor(T), y(T, 4) + 0.24, z(T, 4)); o.rotation.y = T * 2.2; });
  }
  // Auf dem Kissen liegt jetzt das Wollknäuel, und der Dackel rennt einmal rund um den Planeten seinem Schwanz hinterher
  if (s >= 10) {
    b.matt(t(Kugel(0.38, 2), m => Math.floor((m.x * 0.6 + m.y - m.z * 0.4) * 10 + 40) % 2 ? TUERKIS : 0x7fe6dc, [px, 0.45, pw]), stab([px - 0.34, 1.0, pw - 0.1], [px + 0.12, 0.2, pw + 0.05], 0.035, SILBER), stab([px + 0.32, 1.02, pw - 0.05], [px - 0.1, 0.2, pw], 0.035, SILBER), t(ball(0.085), GELB, [px - 0.35, 1.02, pw - 0.1]), t(ball(0.085), GELB, [px + 0.33, 1.04, pw - 0.05]));
    const LANG = 5.25, g = 2.2, paare = 11; b.kreist(c => c.dreht(d => {
      d.matt(t(wurst(Array.from({ length: 25 }, (_, i) => [Math.cos(-LANG * i / 24) * RB, Math.sin(-LANG * i / 24) * RB, 0]), u => { const k = u * 52 % 2; return u < 0.012 || u > 0.988 ? 0.26 : 0.36 + (k < 0.5 || k > 1.5 ? 0 : 0.08); }, 52, 7), m => { const a = -Math.atan2(m.y, m.x), i = Math.floor(((a + 6.2832) % 6.2832) / LANG * 26); return i > 25 ? BLECH : WOLLE[i % 3]; }));
      d.dreht(e => { for (const k of ['matt', 'licht']) e[k](amRing(bewege(kopf[k], [0, 0, 0], [0, 1.2, 0]), 0.08, 2.05, -0.3)); }, [0, 0, 0], (o, T) => { o.rotation.z = Math.sin(T * 4) * 0.03; });
      d.matt(amRing([stab([0, 0, 0], [-0.2, 0.4, 0], 0.04, SILBER)], -LANG, g), amRing(schluessel, -0.9, g, 0.36));
      d.dreht(e => e.dreht(f => f.matt(bewege(propeller, [0, 0, 0], [0, 0, 0], g)), [0, 0, 0], (o, T) => { o.rotation.y = T * 9; }), [Math.cos(LANG) * (RB + 0.44 * g) - Math.sin(LANG) * 0.21 * g, -Math.sin(LANG) * (RB + 0.44 * g) - Math.cos(LANG) * 0.21 * g, 0], o => { o.rotation.z = -LANG - PI / 2; });
      for (const q of [0, 1]) d.dreht(e => { for (let i = 0; i < paare; i++) for (const k of [-1, 1]) if ((i + (k > 0 ? 1 : 0)) % 2 === q) e.matt(amRing([stab([0, -0.1, k * 0.1], [0, -0.2, k * 0.17], 0.045, TUERKIS, 4), t(Rohr(0.075, 0.065, 0.14, 6), STIEFEL[i % 8], [0, -0.22, k * 0.18]), t(Kiste(0.25, 0.1, 0.15, 0.05), STIEFEL[i % 8], [0.05, -0.285, k * 0.18])], -0.22 - i * 0.48, g)); }, [0, 0, 0], (o, T) => { o.rotation.z = Math.sin(T * 9 + q * PI) * 0.045; });
    }, [0, 0, 0], (o, T) => { o.rotation.z = (T - AN) * 0.32 + 0.1; o.scale.setScalar(1 + hopp(T) * 0.018); }), o => { o.quaternion.copy(platz(o).position.z > 0 ? RINGA : RINGG); });
  }
});
