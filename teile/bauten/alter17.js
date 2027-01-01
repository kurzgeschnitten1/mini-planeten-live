// Zeitalter 17, Zauberplanet: Zauberturm, Feenwald, Wunschbrunnen, FliegenderTeppich. Sie stehen am Boden, auf den Plätzen von Leuchtturm, Strand, Wasserfall
// und Hafen. Der Boden ist mintgrün, das Wasser dunkelviolett, darum Felsen in Aubergine, Kanten aus Gold und warme, kräftige Farben. Jeder Bau ist eine Funktion (b, s), siehe bauten.js
import { THREE, V, PI, t, Kiste, Kugel, Rohr, Kegel, Dreiecke, bewege } from '../bausteine.js';
import { kasten } from '../grundlagen.js';
import { klemm, misch, weich } from '../huhn.js';
import { wicht, sitzer, KUEKEN } from '../figuren.js';
import { los, feld } from '../zutaten.js';
import { GELB, ORANGE, ROSA, LILA, AUGE, kreis, reihe, offen, tuete, ball, scheibe, kappe, rohrform, stab, augen, versetzt, richte, runde, takt, huepf, hanglage, terrasse, torus, okta, qualm, tint, rein, korona, LIEGT, VOLL } from './hilfe.js';

const GOLD = 0xffc21f, GOLD2 = 0xe08a1c, PFLAUME = 0xb02c96, PFLAUME2 = 0x7d1d70, TUERKIS = 0x14c9bd, SCHEIN = 0xffe27a, HOLZ = 0xb06a32, HOLZ2 = 0x7a4420, FELS = 0x4c2372, FLACH = [-PI / 2, 0, 0];
const sin = (T, v, ab = 0) => Math.sin(takt(T) * v + ab);
// Haut um eine Mittellinie: ringe = [x, y, w, Halbmesser, Drehung, Neigung im Bild], n Ecken, eine Seite zeigt nach vorne. farbe(Ring, Seite). Für krumme Türme, verdrehte Säulen und geknickte Hüte
const haut = (ringe, n, farbe, streu = 0) => {
  const l = [], f = [], p = (i, k) => { const [x, y, w, r, d = 0, q = 0] = ringe[i], a = (k - 0.5) / n * VOLL + d, e = Math.sin(a) * r; return [x + e * Math.cos(q), y + e * Math.sin(q), w + Math.cos(a) * r]; };
  for (let i = 0; i < ringe.length - 1; i++) for (let k = 0; k < n; k++) { const c = typeof farbe === 'function' ? farbe(i, k) : farbe; if (ringe[i][3] > 1e-3) { l.push([p(i, k), p(i, k + 1), p(i + 1, k)]); f.push(c); } if (ringe[i + 1][3] > 1e-3) { l.push([p(i, k + 1), p(i + 1, k + 1), p(i + 1, k)]); f.push(c); } }
  let j = 0; return t(Dreiecke(l), () => f[j++], [0, 0, 0], [0, 0, 0], [1, 1, 1], streu);
};
// Werte zwischen Stützstellen [[u, Wert], ...]
const stufig = (l, u) => { u = klemm(u); let i = 1; while (i < l.length - 1 && u > l[i][0]) i++; const [a, x] = l[i - 1], [e, y] = l[i]; return misch(x, y, (u - a) / (e - a)); };
// Funkelstern mit vier Spitzen
const funkel = (r, f = 0xffffff) => [t(okta(1), f, [0, 0, 0], [0, 0, 0], [r * 0.2, r, r * 0.12]), t(okta(1), f, [0, 0, 0], [0, 0, 0], [r, r * 0.2, r * 0.12])];
// Funken steigen auf: n Stück ab ort, breit gestreut, hoch steigend
const funken = (b, [x, y, w], n, r, { hoch = 1, breit = 0.3, dauer = 3, farben = [0xfff3a0, 0xff9af0, 0x8ff5ff, 0xffffff] } = {}) => { for (let i = 0; i < n; i++) b.dreht(c => c.licht(funkel(r * (0.75 + 0.5 * los(i + 2)), farben[i % farben.length])), [x, y, w], (o, T) => { const u = runde(T, dauer, i / n + 0.1), q = (los(i * 3 + 1) - 0.5) * 2 * breit; o.position.set(x + q * (0.5 + u) + 0.05 * Math.sin(u * 9 + i), y + hoch * u, w + (los(i * 5 + 4) - 0.3) * breit); o.rotation.z = u * 3 + i; o.scale.setScalar(Math.sin(u * PI) ** 0.7 + 0.001); }); };
// Augen, die umherschauen und blinzeln. lid: Farbe der Lider, blick(T): [seitwärts, hoch], schwer: wie weit das Lid herunterhängt
const blinzelt = (T, ab = 0) => 1 - weich(0, 0.035, Math.abs(runde(T, 3.4, ab) - 0.5));
const schauaugen = (c, x, y, w, r, lid, { hoch = 0.1, ab = 0, schwer = 0, aus = 0.12, blick = T => [0.28 * sin(T, 0.9, ab * 6), 0.1 * sin(T, 0.7)] } = {}) => { for (const q of [-1, 1]) {
  c.matt(t(kappe(r, 1.5, 9, 2), 0xffffff, [q * x, y, w], [-hoch, q * aus, 0]));
  c.dreht(d => { d.matt(t(kappe(r * 1.05, 0.74, 8, 2), AUGE)); d.licht(t(scheibe(r * 0.2, 6), 0xffffff, [-r * 0.26, r * 0.34, r])); }, [q * x, y, w], (o, T) => { const [a, e] = blick(T); o.rotation.set(-hoch - e, a - q * 0.08, 0); });
  c.dreht(d => d.matt(t(new THREE.SphereGeometry(r * 1.1, 9, 2, 0, VOLL, 0, PI / 2), lid)), [q * x, y, w], (o, T) => { o.rotation.x = -0.95 + schwer + (2.1 - schwer) * blinzelt(T, ab); });
} };
// Fläche mit rundem Bogen oben, w halbe Breite, h Höhe bis zum Bogen
const bogenform = (w, h, n = 7) => feld([[-w, 0], [w, 0], ...Array.from({ length: n + 1 }, (_, i) => [Math.cos(i / n * PI) * w, h + Math.sin(i / n * PI) * w])]);

// ---------- Zauberturm ----------
// Mittellinie eines geknickten Zauberhuts: r Halbmesser unten, h Länge, knick: so weit biegt sich die Spitze nach rechts. ring(u): Ring für haut, an(u, a, q): Punkt auf dem Hut
const hutlinie = (r, h, knick, n, form = [[0, 1], [0.3, 0.71], [0.6, 0.42], [0.85, 0.18], [1, 0.05]]) => {
  const L = []; let x = 0, y = 0; for (let i = 0; i <= n; i++) { const w = knick * weich(0.4, 0.92, i / n); L.push([x, y, w]); x += Math.sin(w) * h / n; y += Math.cos(w) * h / n; }
  const bei = (u, j) => { const e = klemm(u) * n, i = Math.min(n - 1, Math.floor(e)); return misch(L[i][j], L[i + 1][j], e - i); }, rad = u => r * stufig(form, u);
  return { ring: (u, q = 1) => [bei(u, 0), bei(u, 1), 0, rad(u) * q, 0, -bei(u, 2)], neig: u => bei(u, 2), an: (u, a, q = 1) => { const w = bei(u, 2), e = Math.sin(a) * rad(u) * q; return [bei(u, 0) + e * Math.cos(w), bei(u, 1) - e * Math.sin(w), Math.cos(a) * rad(u) * q]; } };
};
// Krempe von r1 bis r2, hoch(Winkel): wie weit der Rand hoch oder tief steht. Dazu die Punkte des Rands
const krempe = (r1, r2, hoch, n, f) => { const p = (i, q) => { const a = i / n * VOLL, r = misch(r1, r2, q); return [Math.sin(a) * r, hoch(a) * q ** 1.5, Math.cos(a) * r]; }; return [t(Dreiecke(reihe(n, i => [0, 0.5].flatMap(q => [[p(i, q), p(i + 1, q), p(i, q + 0.5)], [p(i + 1, q), p(i + 1, q + 0.5), p(i, q + 0.5)]]))), f, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0.04), Array.from({ length: n }, (_, i) => p(i, 1))]; };
const rundrohr = (punkte, d, n, k = 3) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punkte.map(q => V(...q)), true), n, d, k, true);
// Goldene Spirale wie ein Schneckenhaus, flach nach vorne
const kringel = (r, d, n = 14, k = 3, runden = 1.7) => rohrform(Array.from({ length: 12 }, (_, j) => { const u = j / 11, a = 0.5 + u * runden * VOLL, q = r * (0.08 + 0.92 * u); return [Math.cos(a) * q, Math.sin(a) * q, 0]; }), d, n, k);
const schnalle = (g, ort, dreh) => bewege([t(torus(g, g * 0.24, 4, 4), GOLD, [0, 0, 0], [0, 0, PI / 4], [1, 0.8, 1]), t(kasten(g * 0.22, g * 0.9, g * 0.2), GOLD)], ort, dreh);
const glocke = (r, fein) => [t(fein ? ball(r, 10, 7) : ball(r, 6, 4), GOLD), fein ? t(torus(r * 0.98, r * 0.12, 14, 3), GOLD2, [0, 0, 0], LIEGT) : [], t(kasten(r * 0.2, r * 0.55, r * 0.3), AUGE, [0, -r * 0.62, r * 0.62], [0.75, 0, 0])].flat();
// Kleiner Zauberhut als Dach, die Krempe liegt bei 0
const zauberhut = (c, { r = 0.28, h = 0.84, knick = 1.2, f = PFLAUME, band = TUERKIS, breit = 1.75, muster = [[0.34, 0.3, 0.36], [0.62, -0.35, 0.25]], n = 9, m = 7, rn = 14 } = {}) => {
  const H = hutlinie(r, h, knick, 8), steil = Math.atan(r / h), [flaeche, rand] = krempe(r * 0.9, r * breit, a => r * (0.24 * Math.sin(2 * a + 0.6) - 0.1), rn, f);
  c.matt(haut(Array.from({ length: m + 1 }, (_, i) => H.ring(i / m)), n, f, 0.07), flaeche, haut([H.ring(0.01, 1.05), H.ring(0.17, 1.07)], n, band));
  c.glanz(t(rundrohr(rand, r * 0.07, rn), GOLD), schnalle(r * 0.26, H.an(0.09, 0, 1.06), [-steil, 0, 0]), muster.map(([u, a, g]) => t(kringel(r * g, r * 0.055, 11), GOLD, H.an(u, a, 1.05), [-steil, a, -H.neig(u)])), bewege(glocke(r * 0.24), H.an(1, 0, 0).map((x, i) => x + [r * 0.1, -r * 0.2, 0][i])));
};
// Krummer Turm aus Steinreihen, zwei Hälften mit einem Gelenk in der Mitte. windung: so weit verdreht er sich in sich. beugt: wie tief er sich verbeugt. unten(d) und oben(e, Höhe) hängen Teile an die Hälften
const BAUCH = [[0, 1.24], [0.3, 0.94], [0.62, 0.95], [0.86, 1.13], [1, 1.22]], STEINE = [0xffecd0, 0xffd9a6, 0xfff6e4, 0xf5c48c];
const verbeugt = T => { const u = runde(T, 3.4) * 3.4; return weich(0.4, 1.0, u) * (1 - weich(2.3, 2.95, u)); };
const turm = (c, ort, { r, H, windung = 0, farben = STEINE, schief = [-0.24, 0.16], ab = 0, beugt = 0 }, unten = () => {}, oben = () => {}) => {
  const n = windung ? 6 : 9, reihen = windung ? 5 : 4, f = (i, k) => windung ? farben[k % 2] : farben[Math.floor(los(i * 13 + k * 7) * farben.length)];
  const halb = (u0, u1, j) => haut(Array.from({ length: reihen + 1 }, (_, i) => { const u = misch(u0, u1, i / reihen); return [0, (u - u0) * H, 0, r * stufig(BAUCH, u), windung * u]; }), n, (i, k) => f(i + j, k), 0.05);
  c.dreht(d => {
    d.matt(halb(0, 0.5, 0), t(ball(r * 0.9, 7, 3), farben[1], [0, H / 2, 0])); unten(d);
    d.dreht(e => { e.matt(halb(0.5, 1, 5), t(Rohr(r * 1.34, r * 1.24, 0.06, 9), HOLZ, [0, H / 2 + 0.03, 0])); oben(e, H / 2); }, [0, H / 2, 0], (o, T) => { o.rotation.z = schief[1] + 0.03 * sin(T, 1.7, ab + 1) + beugt * 0.42 * verbeugt(T); });
  }, ort, (o, T) => { const k = beugt * verbeugt(T); o.rotation.set(0.24 * k, 0, schief[0] + 0.025 * sin(T, 1.7, ab) + 0.24 * k); });
};
// Aufgeschlagenes Buch, die Seiten schlagen wie Flügel. 0,36 breit
const buch = (c, f, ab, v = 6.5) => { c.glanz(stab([0, -0.012, -0.12], [0, -0.012, 0.12], 0.02, f, 4)); for (const q of [-1, 1]) c.dreht(d => d.matt(t(kasten(0.18, 0.02, 0.25), f, [q * 0.095, 0, 0]), t(kasten(0.16, 0.03, 0.21), 0xfffaf0, [q * 0.085, 0.022, 0]), [-0.06, 0, 0.06].map(w => t(new THREE.PlaneGeometry(0.11, 0.02), 0x9a7ac8, [q * 0.088, 0.039, w], FLACH))), [0, 0, 0], (o, T) => { o.rotation.z = q * (0.42 + 0.5 * sin(T, v, ab)); }); };
// Kupferkessel auf drei Füßen, das Gebräu leuchtet, Blasen steigen auf und platzen. Halbmesser 1 mal g
const kessel = (c, [x, w], g, brau = [0x8dff4a, 0xe4ffb0]) => {
  versetzt(c, [x, 0, w], [0, 0, 0], g, d => {
    d.matt(t(new THREE.LatheGeometry([[0, 0.12], [0.62, 0.16], [0.98, 0.5], [1, 0.8], [0.82, 1.12], [0.9, 1.26]].map(q => new THREE.Vector2(...q)), 10), 0xe5702a, [0, 0.1, 0], [0, 0, 0], [1, 1, 1], 0.05), kreis(3, 0.6, (p, q) => [stab([p, 0.4, q], [p * 1.35, 0, q * 1.35], 0.13, 0xa8431a, 5)], 0.5));
    d.glanz(t(torus(0.93, 0.12, 12, 3), GOLD, [0, 1.38, 0], LIEGT), [-1, 1].map(q => t(torus(0.2, 0.07, 7, 3), GOLD, [q * 1.12, 1.05, 0], [0, 0, 0])));
    d.licht(t(scheibe(0.88, 12), brau[0], [0, 1.33, 0], FLACH), t(scheibe(0.42, 9), brau[1], [0.1, 1.345, 0.12], FLACH));
  });
  for (let i = 0; i < 5; i++) { const q = g * (0.28 + 0.2 * los(i + 5)); c.dreht(d => { d.glanz(t(ball(q, 6, 4), [brau[0], 0x49e07a, 0xc8ff5a][i % 3])); d.licht(t(scheibe(q * 0.3, 6), 0xffffff, [-q * 0.35, q * 0.4, q * 0.9])); }, [x, 0, w], (o, T) => { const u = runde(T, 2.6, i / 5), a = i * 2.4; o.position.set(x + Math.cos(a) * g * (0.4 + 0.5 * u) + 0.04 * Math.sin(u * 8 + i), g * 1.35 + u * (0.55 + 0.3 * los(i)), w + Math.sin(a) * g * 0.4); o.scale.setScalar(u < 0.88 ? Math.min(1, u * 4) * (0.55 + 0.55 * u) : u < 0.95 ? 1.4 : 0.001); }); }
};
// Kröte im Sitzen, 1 hoch, 1,2 breit, schaut nach vorne. Weiße Augenbrauen und ein Zaubererbart bis auf den Boden
const kroete = c => {
  const F = 0xa6cc2c, H = 0xf0ef9a, W = 0xff8f2e, B = 0xf8f4ff;
  c.matt(t(ball(0.5, 9, 5), F, [0, 0.36, -0.1], [0.2, 0, 0], [1.08, 0.82, 0.98]), t(ball(0.4, 8, 4), H, [0, 0.3, 0.12], [0, 0, 0], [1, 0.8, 0.8]), t(ball(0.42, 10, 5), F, [0, 0.68, 0.14], [0, 0, 0], [1.24, 0.7, 0.98]), t(ball(0.4, 10, 4), H, [0, 0.6, 0.17], [0, 0, 0], [1.2, 0.52, 0.98]),
    [-1, 1].map(q => [t(ball(0.17, 6, 4), F, [q * 0.27, 0.93, 0.12]), t(ball(0.24, 7, 4), F, [q * 0.5, 0.2, -0.04], [0, q * 0.3, 0], [0.75, 0.85, 1.25]), t(ball(0.13, 6, 3), F, [q * 0.52, 0.05, 0.3], [0, q * 0.3, 0], [1.2, 0.4, 1.5]), stab([q * 0.32, 0.42, 0.24], [q * 0.32, 0.05, 0.44], 0.085, F, 5), t(ball(0.1, 6, 3), F, [q * 0.32, 0.04, 0.5], [0, 0, 0], [1.3, 0.4, 1.3]), t(scheibe(0.028, 6), 0x5d7a12, [q * 0.07, 0.76, 0.545], [-0.3, 0, 0]), t(ball(0.11, 6, 3), B, [q * 0.27, 1.1, 0.2], [0, 0, q * -0.25], [1.7, 0.6, 0.8])]),
    [[-0.38, 0.62, -0.28], [0.36, 0.66, -0.24], [0.02, 0.84, -0.26], [-0.46, 0.42, 0.02], [0.47, 0.46, 0.0], [0.02, 0.98, 0.1], [-0.42, 0.74, 0.22], [0.44, 0.72, 0.2]].map(p => t(okta(0.06), W, p)));
  schauaugen(c, 0.27, 0.95, 0.19, 0.13, F, { ab: 0.3, schwer: 0.35, aus: 0.2 });
  c.dreht(d => d.matt(haut([[0, 0.05, 0, 0.2], [0, -0.1, 0.02, 0.23], [0.02, -0.26, 0.03, 0.17], [0.0, -0.4, 0.05, 0.1], [0.05, -0.55, 0.07, 0.01]], 7, (i, k) => k % 2 ? B : 0xdcd2f5).scale(1, 1, 0.55), [-1, 1].map(q => t(ball(0.12, 6, 3), B, [q * 0.17, 0.08, 0.02], [0, 0, -q * 0.35], [1.7, 0.6, 0.7]))), [0, 0.58, 0.56], (o, T) => { o.rotation.z = 0.12 * sin(T, 1.6); o.rotation.x = -0.05; });
};

const TURM = hanglage([-0.96, 0, 0.29], 69);
export const Zauberturm = richte(-6, (b, s) => {
  const gross = s >= 8, R = s < 3 ? 0.46 : s < 6 ? 0.56 : gross ? 0.88 : 0.68, windung = s >= 9 ? 2.6 : 0, beugt = s < 7 ? 0 : s < 9 ? 1 : 0.42;
  const klein = s >= 9; terrasse(b, TURM, { r: R, mitte: s < 3 ? [0.2, 0.34, 0] : s < 6 ? [0.3, 0.42, -0.02] : gross ? [0.84, 0.62, -0.08] : [0.54, 0.52, -0.05], boden: 0x6a35b8, fels: FELS }, c => {
    // 1 Schiefer kleiner Turm mit Tür, Laterne und Fenster. 2 Ein Spitzhut als Dach. 5 Statt des einen Fensters leuchten viele hohe. 9 Alle Türme sind in sich verdreht
    const r = s < 5 ? 0.25 : klein ? 0.27 : 0.29, H = [0, 0.72, 0.72, 0.76, 0.76, 0.88, 0.9, 1.0, 1.02, 1.12, 1.14][s], ort = klein ? [-0.04, 0, -0.36] : gross ? [-0.1, 0, -0.3] : s >= 6 ? [0.12, 0, -0.14] : [0.04, 0, -0.08], vorn = u => r * stufig(BAUCH, u) * (windung ? 0.99 : 0.96), HUT = { r: r * 1.12, h: [0, 0, 0.8, 0.8, 0.8, 0.86, 0.86, 0.9, 0.9, 0.95, 1.0][s], breit: klein ? 1.58 : 1.72, knick: klein ? 1.9 : 1.25 };
    turm(c, ort, { r, H, windung, farben: windung ? [0xfff6e4, 0xff9f6b] : STEINE, schief: klein ? [-0.05, 0.06] : gross ? [-0.16, 0.16] : [-0.24, 0.16], beugt }, d => {
      d.matt(t(bogenform(0.125, 0.2), HOLZ2, [0, 0, vorn(0.06) + 0.035]), t(bogenform(0.095, 0.19), TUERKIS, [0, 0, vorn(0.06) + 0.05]), t(Rohr(s < 3 ? 0.13 : 0.18, s < 3 ? 0.16 : 0.22, 0.05, 8), 0xe8b06a, [0, 0.025, vorn(0) + 0.01])); d.glanz(t(okta(0.022), GOLD, [0.055, 0.15, vorn(0.06) + 0.06]), t(torus(r * 0.97, 0.03, 11, 3), GOLD, [0, H * 0.48, 0], LIEGT));
      d.glanz(stab([r * 0.9, H * 0.34, 0.05], [r + 0.15, H * 0.4, 0.09], 0.02, GOLD, 4)); d.licht(t(Kugel(0.06, 0), SCHEIN, [r + 0.15, H * 0.4 - 0.08, 0.09])); d.glanz(t(tuete(0.07, 0.07, 6), GOLD, [r + 0.15, H * 0.4 - 0.01, 0.09]));
    }, (e, y) => {
      const yf = y * (s < 5 ? 0.55 : 0.46), w = vorn(0.5 + yf / H);
      if (s < 5) { e.glanz(t(torus(0.085, 0.025, 10, 4), GOLD, [0, yf, w + 0.02])); e.licht(t(scheibe(0.085, 9), SCHEIN, [0, yf, w + 0.015])); e.matt(t(kasten(0.16, 0.022, 0.012), HOLZ2, [0, yf - 0.02, w + 0.023])); }
      else { for (const [q, h, g] of [[0, 0.03, 1], [-0.62, -0.08, 0.72], [0.62, -0.08, 0.72], [-0.32, -0.3, 0.5], [0.32, -0.3, 0.5]]) { const a = q * 1.05, k = w * 0.99; e.glanz(bewege([t(bogenform(0.078 * g, 0.2 * g), GOLD)], [Math.sin(a) * k, yf + h - 0.1, Math.cos(a) * k], [0, a, 0])); e.licht(bewege([t(bogenform(0.055 * g, 0.19 * g), SCHEIN, [0, 0.012, 0.014])], [Math.sin(a) * k, yf + h - 0.1, Math.cos(a) * k], [0, a, 0])); e.matt(bewege([t(kasten(0.012, 0.24 * g, 0.012), HOLZ2, [0, 0.11 * g, 0.02])], [Math.sin(a) * k, yf + h - 0.1, Math.cos(a) * k], [0, a, 0])); } e.dreht(d => d.schein(korona(0.03, r * 1.5, 0x8a5a20, 1.4, 16, 4)), [0, yf, w + 0.04], (o, T) => { o.scale.setScalar(1 + 0.08 * sin(T, 1.7)); }); }
      // 3 Aus dem krummen Schornstein kommt lila Rauch
      if (s >= 3) { const x = -r * 1.02, k = 0.03; e.matt(t(rohrform([[x + 0.06, y * 0.62, -0.06], [x - 0.1, y * 0.64, -0.06], [x - 0.13, y * 0.95, -0.06], [x - 0.1, y * 1.25, -0.06]], 0.055, 6, 5), 0xd9643a)); e.glanz(t(torus(0.06, 0.022, 8, 3), GOLD, [x - 0.1, y * 1.27, -0.06], LIEGT)); qualm(e, x - 0.1, y * 1.3, -0.06, 5, (d, i) => d.matt(t(ball(0.13, 6, 4), [0xb86bff, 0xd49aff][i % 2]), t(Kugel(0.09, 0), [0xd49aff, 0xb86bff][i % 2], [0.09, 0.05, 0.04]), t(Kugel(0.08, 0), 0xc985ff, [-0.09, 0.02, 0.02])), { hoch: gross ? 0.95 : 0.85, dauer: 3.6, seit: 0.14 }); }
      const kueken = (hoch, lauf) => e.dreht(d => d.matt(bewege(wicht(KUEKEN), [0, 0, 0], [0, 0, 0], 0.21)), [0, y + hoch, 0], lauf);
      if (s === 1) { e.matt(t(offen(r * 1.42, r * 1.3, 0.13, 9), HOLZ, [0, y + 0.1, 0]), t(scheibe(r * 1.3, 9), 0x3a1c5c, [0, y + 0.065, 0], FLACH)); e.glanz(t(torus(r * 1.4, 0.025, 14, 3), GOLD, [0, y + 0.17, 0], LIEGT)); kueken(0.02, (o, T) => { o.position.y = y + 0.05 + 0.07 * huepf(T, 3); o.rotation.y = 0.5 * sin(T, 1.4); }); return; }
      // 7 Er zieht den Hut und verbeugt sich, darunter sitzt ein Küken. Sonst liegt der Hut einfach oben auf
      if (!beugt) { e.dreht(d => zauberhut(d, HUT), [0, y + 0.07, 0], (o, T) => { o.rotation.set(-0.12, 0, 0.06 * sin(T, 2.1)); o.position.y = y + 0.07 + 0.02 * huepf(T, 2.1); }); return; }
      kueken(0, (o, T) => { const k = verbeugt(T); o.position.y = y + 0.05 + 0.05 * k * huepf(T, 6); o.scale.setScalar(k > 0.08 ? Math.min(1, k * 1.6) : 0.001); o.rotation.y = 0.4 * sin(T, 3); });
      const S = [r * 1.05, y * 0.6, 0.06], X = HUT.r * (HUT.breit - 0.14); e.dreht(d => {
        versetzt(d, [-S[0], y + 0.07 - S[1], -S[2]], [-0.12, 0, 0], 1, h => zauberhut(h, HUT)); d.matt(t(rohrform([[-0.12, -0.16, 0], [0, 0, 0], [X - S[0] + 0.14, 0.02, 0.05], [X - S[0] + 0.03, y + 0.02 - S[1], 0.03]], 0.05, 7, 5), PFLAUME2), t(ball(0.085, 6, 4), ORANGE, [X - S[0] + 0.03, y + 0.05 - S[1], 0.03])); d.glanz(t(torus(0.055, 0.02, 8, 3), GOLD, [X - S[0] + 0.05, y - 0.06 - S[1], 0.03], LIEGT));
      }, S, (o, T) => { const k = verbeugt(T); o.rotation.z = (klein ? -0.5 : -1.35) * k + 0.03 * sin(T, 2.1) * (1 - k); o.position.set(S[0], S[1] + (klein ? 0.2 : 0.06) * k, S[2] - 0.12 * k); });
      e.dreht(d => { d.matt(t(rohrform([[0, 0, 0], [-0.16, -0.08, 0.04], [-0.08, -0.2, 0.17]], 0.05, 5, 5), PFLAUME2), t(ball(0.08, 6, 4), ORANGE, [-0.06, -0.22, 0.2])); }, [-S[0], S[1] - 0.02, S[2]], (o, T) => { o.rotation.y = 0.9 * verbeugt(T); o.rotation.z = 0.08 * sin(T, 2.1); });
    });
    // Funken steigen auf. 4 Bücher flattern um den Turm, vorne ziehen sie höher vorbei, damit das Gesicht frei bleibt
    funken(c, [ort[0], H * 0.7, ort[2] + 0.1], s < 5 ? 6 : 8, 0.06, { hoch: gross ? 1.6 : 1.05, breit: gross ? 0.75 : 0.42 });
    if (s >= 4) [[0xff4b5c, 0.86], [0x2fc7d8, 0.6], [0xffa21f, 1.12], [0x4f7bff, 0.74]].forEach(([f, h], i) => c.dreht(d => buch(d, f, i * 1.7), [0, 0, 0], (o, T) => { const a = i / 4 * VOLL + takt(T) * 0.75 + 0.5, q = gross ? 0.74 : 0.6; o.position.set(ort[0] + Math.cos(a) * q, misch(h * (gross ? 1.35 : 1), H + (gross ? 0.5 : 0.36), weich(0.1, 0.9, Math.sin(a))) + 0.06 * sin(T, 2.2, i), ort[2] + Math.sin(a) * q * 0.75); o.rotation.set(0.62, 0.35 * Math.cos(a), -0.3 * Math.cos(a) + 0.15 * sin(T, 1.6, i)); o.scale.setScalar(gross ? 1.05 : 0.95); }));
    // 6 Kupferkessel mit Blubberblasen
    if (s >= 6) kessel(c, gross ? [-0.5, 0.36] : [-0.33, 0.3], gross ? 0.21 : 0.185);
    // 8 Kröte mit Zaubererbart. 10 Sie schwebt, drei Lichtkugeln kreisen um sie
    if (s >= 8) c.dreht(d => kroete(d), [0.4, 0.02, 0.38], (o, T) => { const g = klein ? 0.58 : 0.64; o.scale.set(g, g * (1 + 0.03 * sin(T, 3)), g); o.rotation.y = -0.22 + 0.08 * sin(T, 0.9); if (s >= 10) { o.position.y = 0.3 + 0.07 * sin(T, 1.6); o.rotation.z = 0.07 * sin(T, 1.1); } });
    if (s >= 10) {
      c.dreht(d => { d.licht(t(new THREE.RingGeometry(0.3, 0.36, 18), 0x8ff5ff, [0, 0, 0], FLACH), t(new THREE.RingGeometry(0.18, 0.21, 14), 0xfff3a0, [0, 0.002, 0], FLACH)); }, [0.4, 0.05, 0.42], (o, T) => { o.scale.setScalar(1 + 0.12 * sin(T, 3.2)); });
      [0xff6fd0, 0xffe14d, 0x5ff0ff].forEach((f, i) => c.dreht(d => { d.licht(t(ball(0.08, 7, 4), f), funkel(0.14, 0xffffff)); }, [0, 0, 0], (o, T) => { const a = takt(T) * 2 + i / 3 * VOLL; o.position.set(0.4 + 0.5 * Math.cos(a), 0.68 + 0.16 * Math.sin(a), 0.42 + 0.42 * Math.sin(a)); o.rotation.z = a; }));
    }
    // 9 Zwei weitere Türme, jeder mit eigenem Hut
    if (s >= 9) [[-0.6, -0.14, 0.19, 0.52, -2.4, [0xffeaf6, 0xff6aae], TUERKIS, GELB, [0.16, -0.06], 2.1], [0.6, -0.24, 0.2, 0.8, 2.4, [0xfff6cf, 0xffa91f], ORANGE, 0x3f6bff, [-0.14, 0.1], 4]].forEach(([x, w, q, h, dreh, f, dach, band, schief, ab]) => turm(c, [x, 0, w], { r: q, H: h, windung: dreh, farben: f, schief, ab }, d => d.matt(t(bogenform(0.085, 0.14), HOLZ2, [0, 0, q * 1.24 + 0.01])), (e, y) => { const v = q * stufig(BAUCH, 0.76) + 0.01; e.glanz(t(torus(0.07, 0.02, 9, 3), GOLD, [0, y * 0.52, v])); e.licht(t(scheibe(0.07, 8), SCHEIN, [0, y * 0.52, v])); e.dreht(d => zauberhut(d, { r: q * 1.14, h: 0.24 + h * 0.5, f: dach, band, knick: dreh * 0.5, muster: [[0.4, 0, 0.36]], n: 8, m: 5, rn: 12 }), [0, y + 0.07, 0], (o, T) => { o.rotation.z = 0.07 * sin(T, 1.9, ab); }); }));
  });
});
// 10 Der ganze Planet trägt einen riesigen Zauberhut mit goldenen Spiralen und Glöckchen. Er wippt, die geknickte Spitze wackelt nach, auf der Krempe rennen zwei Küken im Kreis
Zauberturm.ganz = { ab: 10, schild: 1, stelle: 'oben', hut: true, bau: b => {
  const R = 2.6, Y = 2.3, L = 4.15, H = hutlinie(R, L, 1.35, 15, [[0, 1], [0.12, 0.93], [0.34, 0.66], [0.6, 0.38], [0.82, 0.18], [1, 0.05]]), steil = 0.5, N = 26, hoch = a => 0.3 * Math.sin(3 * a + 0.4) - 0.16 + 0.1 * Math.cos(a), GELENK = [0, 0.4, 0.7, 1], O = GELENK.map(u => H.an(u, 0, 0));
  const spiralen = [[0.27, -0.42, 0.44], [0.29, 0.62, 0.5], [0.27, -1.5, 0.4], [0.27, 1.75, 0.4], [0.5, 0.05, 0.36], [0.52, -1.15, 0.27], [0.52, 1.2, 0.27], [0.62, 0.65, 0.2], [0.79, -0.15, 0.19]], weg = (l, k) => l.map(g => g.translate(-O[k][0], -O[k][1], 0));
  const stueck = (c, k) => { const [u0, u1] = [GELENK[k], GELENK[k + 1]], m = [6, 5, 5][k]; c.matt(weg([haut(Array.from({ length: m + 1 }, (_, i) => H.ring(misch(u0, u1, i / m))), k ? 16 : N, PFLAUME, 0.05)], k)); if (k) c.matt(t(torus(H.ring(u0)[3] * 1.01, [0, 0.13, 0.09][k], k > 1 ? 14 : 20, 5), PFLAUME2, [0, 0, 0], [PI / 2, 0, -H.neig(u0)])); c.glanz(weg(spiralen.filter(([u]) => u >= u0 && u < u1).map(([u, a, g]) => t(kringel(g, 0.052, 16), GOLD, H.an(u, a, 1.035), [-steil, a, -H.neig(u)])), k)); };
  const wipp = (T, v, ab) => v * sin(T, 1.7, ab);
  b.dreht(c => {
    const [flaeche, rand] = krempe(2.35, 3.5, hoch, 34, PFLAUME); c.matt(flaeche, haut([H.ring(0.0, 1.035), H.ring(0.125, 1.045)], N, TUERKIS)); stueck(c, 0);
    c.glanz(t(rundrohr(rand, 0.075, 40), GOLD), [0.004, 0.125].map(u => t(torus(H.ring(u)[3] * 1.05, 0.05, 30, 3), GOLD, [0, H.ring(u)[1], 0], LIEGT)), schnalle(0.46, H.an(0.065, 0, 1.07), [-0.28, 0, 0]));
    c.dreht(d => { stueck(d, 1); d.dreht(e => { stueck(e, 2); e.dreht(f => { f.glanz(bewege(glocke(0.36, true), [0, -0.34, 0])); }, [O[3][0] - O[2][0], O[3][1] - O[2][1], 0], (o, T) => { o.rotation.z = wipp(T, 0.45, -2.4); }); }, [O[2][0] - O[1][0], O[2][1] - O[1][1], 0], (o, T) => { o.rotation.z = wipp(T, 0.15, -1.5); }); }, [O[1][0], O[1][1], 0], (o, T) => { o.rotation.z = wipp(T, 0.075, -0.7); });
    for (const i of [0, 1]) c.dreht(d => d.matt(bewege(wicht([KUEKEN, 0xffffff][i]), [0, 0, 0], [0, PI / 2, 0], 0.4)), [0, 0, 0], (o, T) => { const a = takt(T) * 0.62 + i * 0.42 - 0.5; o.position.set(Math.sin(a) * 3.08, hoch(a) * 0.5 + 0.03 + 0.16 * huepf(T, 6, i), Math.cos(a) * 3.08); o.rotation.set(0, a, 0.12 * sin(T, 6, i)); });
  }, [0, Y, -0.1], (o, T) => { o.position.y = Y + 0.09 * huepf(T, 0.85); o.rotation.set(-0.03, 0, wipp(T, 0.05, 0)); });
  for (let i = 0; i < 14; i++) b.dreht(c => c.licht(funkel(0.2 + 0.14 * los(i), [0xfff3a0, 0xffb8f0, 0xa8fff0, 0xffffff][i % 4])), [0, 0, 0], (o, T) => { const u = runde(T, 4.2, i / 14 + 0.05), q = i % 2 ? 1 : -1, r = 1.5 + 2.6 * los(i + 7); o.position.set(q * r + 0.3 * Math.sin(u * 7 + i), 2.6 + u * (3.7 - r * 0.45), 1.9 - r * 0.3); o.rotation.z = u * 4 + i; o.scale.setScalar(Math.sin(u * PI) ** 0.7 + 0.001); });
} };

// ---------- Feenwald ----------
// Pilz: Stiel h hoch, Kappe r breit, Halskrause und helle Tupfen, Mitte unten bei 0. fein: der große in der Mitte
const TUPFEN = [[0.12, 0, 0.2], [0.72, 0.55, 0.17], [0.8, -0.5, 0.2], [0.7, -1.75, 0.16], [0.75, 1.8, 0.18], [1.22, 0.05, 0.16], [1.25, -1.15, 0.15], [1.24, 1.2, 0.16], [0.8, 3, 0.2]];
const pilz = (r, h, f, fein = false, hell = 0xfffaf0) => [
  haut(fein ? [[0, -0.03, 0, r * 0.34], [0, h * 0.35, 0, r * 0.23], [0, h * 0.8, 0, r * 0.2], [0, h + r * 0.1, 0, r * 0.28]] : [[0, -0.03, 0, r * 0.32], [0, h * 0.45, 0, r * 0.22], [0, h + r * 0.1, 0, r * 0.26]], fein ? 8 : 6, (i, k) => k % 2 ? 0xffefd2 : 0xf6dcb4), fein ? t(offen(r * 0.22, r * 0.44, r * 0.2, 9), 0xfffaf0, [0, h * 0.74, 0]) : [],
  t(new THREE.SphereGeometry(r, fein ? 14 : 8, fein ? 6 : 3, 0, VOLL, 0, PI * 0.55), f, [0, h, 0], [0, 0, 0], [1, 0.8, 1], 0.03), t(scheibe(r * 0.97, fein ? 14 : 8), 0xffe3bd, [0, h - r * 0.06, 0], LIEGT),
  TUPFEN.slice(0, fein ? 8 : 6).map(([e, a, g]) => { const n = V(Math.sin(e) * Math.sin(a), Math.cos(e) / 0.8, Math.sin(e) * Math.cos(a)).normalize(); return t(fein ? ball(r * g, 6, 3) : scheibe(r * g * 1.15, 5), hell, [Math.sin(e) * Math.sin(a) * r * 1.01, h + Math.cos(e) * r * 0.8 * 1.01, Math.sin(e) * Math.cos(a) * r * 1.01].map((x, i) => x + [n.x, n.y, n.z][i] * (fein ? 0 : r * 0.05)), [-Math.asin(n.y), Math.atan2(n.x, n.z), 0], fein ? [1, 1, 0.35] : [1, 1, 1]); })];
// Libellenflügel für eine Seite: oben lang, unten kurz, innen violett, außen türkis und rosa
const fluegelform = (l, b, w, n = 9) => feld(Array.from({ length: n }, (_, i) => { const a = i / n * VOLL, x = l * (0.5 + 0.5 * Math.cos(a)), y = b * Math.sin(a) * (0.45 + 0.75 * x / l); return [x * Math.cos(w) - y * Math.sin(w), x * Math.sin(w) + y * Math.cos(w)]; }));
const libelle = (l, q, n = 9) => [[l, l * 0.2, 0.62, 0xffc4f4, 0x9a6bff], [l * 0.78, l * 0.17, -0.18, 0x8ff7ff, 0x4f9dff]].flatMap(([a, b, w, hell, tief]) => [t(fluegelform(a, b, w, n), tief, [0, 0, 0], [0, 0, 0], [q, 1, 1]), t(fluegelform(a * 0.86, b * 0.68, w, n), hell, [a * 0.08 * Math.cos(w) * q, a * 0.08 * Math.sin(w), 0.012], [0, 0, 0], [q, 1, 1])]);
// Küken-Fee im Blütenkleid, eine Blume auf dem Kopf, schillernde Flügel. 1,7 hoch, Füße bei 0, schaut nach vorne
const fee = (c, f, kleid, { ab = 0, klein = false, blume = 0xffffff } = {}) => {
  c.matt(klein ? sitzer(f) : wicht(f, false), t(offen(klein ? 0.26 : 0.34, klein ? 0.6 : 0.74, 0.44, 8), (m => Math.floor((Math.atan2(m.z, m.x) / VOLL + 1) * 8) % 2 ? kleid : tint(kleid, 0xffffff, 0.35)), [0, 0.36, 0]), klein ? t(okta(0.2), blume, [0.16, 1.32, 0.12]) : bewege([kreis(5, 0.14, (x, y) => [t(okta(0.12), blume, [x, y, 0], [0, 0, 0], [1, 1, 0.5])]), t(Kugel(0.09, 0), GELB, [0, 0, 0.04])].flat(), [0.24, 1.55, 0.3], [-0.6, 0.35, 0]));
  for (const q of [-1, 1]) c.dreht(d => d.licht(libelle(klein ? 0.95 : 1.15, q, klein ? 7 : 10)), [q * 0.12, klein ? 0.75 : 0.9, -0.3], (o, T) => { o.rotation.y = q * (0.2 + 0.42 * sin(T, 13, ab)); });
};
// Schaukel an zwei Seilen, der Drehpunkt ist oben. l: Länge der Seile
const schaukel = (c, l) => { c.matt([-1, 1].map(q => stab([q * 0.1, 0, 0], [q * 0.1, -l, 0], 0.016, 0xfff1c8, 4)), t(kasten(0.3, 0.035, 0.15), 0xffb52e, [0, -l, 0]), bewege(wicht(0xffffff), [0, -l - 0.02, 0.02], [0, 0, 0], 0.2)); };
// Leuchtender Blütenkelch auf gebogenem Stiel, Fuß bei 0, der Kelch schaut schräg nach vorne. Er geht langsam auf und zu
const kelch = (c, [x, w], h, g, F, ab) => {
  const neig = x > 0 ? -1 : 1, oben = [neig * -0.05, h, 0.05]; c.matt(t(rohrform([[0, 0, 0], [neig * 0.12, h * 0.45, -0.02], [neig * 0.05, h * 0.85, -0.02], oben], 0.028, 7, 5), 0x3fd07a).translate(x, 0, w), [-1, 1].map(q => t(okta(), 0x2fae62, [x + neig * 0.09 + q * 0.09, h * 0.36, w], [0, 0, -q * 0.9], [0.05, 0.13, 0.025])));
  c.dreht(d => { d.licht(haut([[0, 0, 0, 0.05], [0, g * 0.55, 0, g * 0.72], [0, g * 1.05, 0, g * 0.8]], 6, (i, k) => tint(F[0], F[1], i * 0.55 + (k % 2) * 0.25)), t(ball(g * 0.42, 7, 4), 0xfff7c8, [0, g * 0.62, 0]));
    for (let k = 0; k < 6; k++) d.dreht(e => e.licht(t(Dreiecke([[[-g * 0.4, 0, 0], [g * 0.4, 0, 0], [0, g * 0.75, g * 0.1]]]), k % 2 ? F[1] : F[2])), [Math.sin(k * VOLL / 6) * g * 0.7, g * 1.05, Math.cos(k * VOLL / 6) * g * 0.7], (o, T) => { o.rotation.order = 'YXZ'; o.rotation.set(0.55 + 0.45 * sin(T, 1.5, ab), k * VOLL / 6, 0); });
  }, [x + oben[0], oben[1], w + oben[2]], (o, T) => { o.rotation.set(0.5, 0, neig * 0.2 + 0.08 * sin(T, 1.2, ab)); });
};
// Winzige Lichtpunkte mit so wenigen Dreiecken wie möglich: Fünfeck und Raute
const vieleck = n => feld(Array.from({ length: n }, (_, i) => [Math.sin(i / n * VOLL), Math.cos(i / n * VOLL)])), PUNKT5 = vieleck(5), PUNKT4 = vieleck(4);
// Kleine Krone mit fünf Zacken und rosa Stein, steht auf 0
const krone = (c, r) => { c.glanz(t(offen(r, r * 0.84, r * 0.55, 8), GOLD, [0, r * 0.27, 0]), kreis(5, r * 0.9, (x, w) => [t(tuete(r * 0.3, r * 0.75, 4), GOLD, [x, r * 0.82, w])], 0.3)); c.licht(t(okta(r * 0.24), 0xff4fa0, [0, r * 0.28, r])); };
// Igel mit Krönchen, schaut nach vorne, 0,95 hoch, 1 breit
const igel = c => {
  const S = [0xc2447f, 0xe0649a, 0x9a2f68]; c.matt(t(ball(0.4, 9, 5), 0xffe0b4, [0, 0.36, 0.12], [0, 0, 0], [1.06, 0.92, 1]), t(Kegel(0.15, 0.26, 7), 0xffe0b4, [0, 0.36, 0.58], [PI / 2 - 0.12, 0, 0]), t(ball(0.075, 7, 4), AUGE, [0, 0.38, 0.72]), [-1, 1].map(q => [t(Kugel(0.1, 0), 0xffc58a, [q * 0.3, 0.62, 0.28], [0, 0, 0], [1, 1, 0.6]), t(scheibe(0.05, 7), 0xff8fa8, [q * 0.24, 0.29, 0.475], [0, q * 0.55, 0]), t(ball(0.09, 6, 3), 0xffc58a, [q * 0.18, 0.03, 0.34], [0, 0, 0], [1, 0.5, 1.4])]), t(torus(0.07, 0.016, 7, 3, PI), AUGE, [0, 0.24, 0.52], [0, 0, PI]));
  c.matt(t(ball(0.4, 9, 5), S[2], [0, 0.42, -0.1], [0, 0, 0], [1.1, 1, 1]), [[0.5, 6], [0.95, 9], [1.4, 10], [1.85, 9]].map(([e, n], j) => reihe(n, i => { const a = (i + (j % 2) / 2) / n * VOLL, d = V(Math.sin(e) * Math.sin(a), Math.cos(e), Math.sin(e) * Math.cos(a)); if (d.z > 0.45) return []; const q = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(d.x, d.y, d.z - 0.35).normalize()), 'ZYX'); return [t(tuete(0.1, 0.32, 4), S[(i + j) % 3], [d.x * 0.48, 0.42 + d.y * 0.44, d.z * 0.44 - 0.12], [q.x, q.y, q.z])]; })));
  c.matt(augen(0.15, 0.5, 0.41, 0.095, 0.15, 8));
  c.dreht(d => krone(d, 0.17), [0.02, 0.84, 0.12], (o, T) => { o.rotation.set(-0.15, 0, -0.16 + 0.06 * sin(T, 3)); });
};
// Schnecke, kriecht nach +x, trägt ein Schneckenhaus und darauf ein Feenhäuschen. 1,7 lang, 1,5 hoch
const schnecke = c => {
  const F = 0xffc86a, G = 0xffe3a8, H = 0x5b7bff; c.matt(t(ball(0.5, 10, 4), F, [0, 0.12, 0], [0, 0, 0], [1.75, 0.34, 0.62]), t(ball(0.5, 9, 3), G, [0.05, 0.05, 0.02], [0, 0, 0], [1.7, 0.2, 0.66]), t(rohrform([[0.5, 0.14, 0], [0.78, 0.26, 0], [0.86, 0.5, 0], [0.9, 0.66, 0]], 0.13, 6, 6), F), t(ball(0.2, 9, 5), F, [0.93, 0.7, 0], [0, 0, 0], [1.05, 0.95, 1]),
    t(ball(0.44, 11, 6), (m => Math.floor((Math.atan2(m.y - 0.55, m.x + 0.12) / VOLL + 1) * 12 + Math.hypot(m.y - 0.55, m.x + 0.12) * 9) % 3 ? H : 0x8ea4ff), [-0.12, 0.55, 0], [0, 0, 0], [1.08, 1, 0.66]));
  c.glanz(t(kringel(0.33, 0.045, 15, 3, 1.8), 0xfff3a0, [-0.12, 0.55, 0.285], [0.02, 0, 0]));
  // Häuschen auf dem Schneckenhaus
  c.matt(t(Kiste(0.44, 0.34, 0.36, 0.05), 0xfff1d8, [-0.14, 1.1, 0]), t(Kegel(0.42, 0.42, 4), ROSA, [-0.14, 1.47, 0], [0, PI / 4, 0]), t(bogenform(0.065, 0.11, 5), 0xa8431a, [-0.23, 0.95, 0.186]), t(kasten(0.09, 0.22, 0.09), 0xd9643a, [-0.32, 1.46, -0.03])); c.licht(t(scheibe(0.07, 8), SCHEIN, [-0.02, 1.12, 0.188])); c.glanz(t(torus(0.07, 0.018, 8, 3), GOLD, [-0.02, 1.12, 0.188]), t(ball(0.05, 6, 3), GOLD, [-0.14, 1.7, 0]));
  c.matt(t(torus(0.075, 0.017, 7, 3, PI), AUGE, [1.03, 0.68, 0.17], [0, 0.62, PI]), t(scheibe(0.045, 7), 0xff8f9f, [0.92, 0.65, 0.205], [0, 0.1, 0]));
  for (const q of [-1, 1]) c.dreht(d => { d.matt(stab([0, 0, 0], [0.05, 0.27, q * 0.05], 0.03, F, 5, 0.024), t(ball(0.09, 7, 4), 0xffffff, [0.06, 0.32, q * 0.06]), t(kappe(0.095, 0.8, 7, 1), AUGE, [0.06, 0.32, q * 0.06], [0, 0.55, 0])); }, [0.93, 0.84, q * 0.1], (o, T) => { o.rotation.z = 0.16 * sin(T, 2.3, q); o.rotation.x = 0.1 * sin(T, 1.7, q * 2); });
};

const FEEN = hanglage([0.92, 0, 0.38], 76);
export const Feenwald = richte(74, (b, s) => {
  const gross = s >= 8, R = s < 3 ? 0.48 : s < 6 ? 0.58 : gross ? 0.92 : 0.7, k = gross ? 1.18 : s >= 6 ? 1.06 : 1;
  terrasse(b, FEEN, { r: R, mitte: s < 3 ? [-0.2, 0.34, -0.04] : s < 6 ? [-0.3, 0.42, -0.08] : gross ? [-0.8, 0.62, -0.22] : [-0.52, 0.52, -0.16], boden: 0x155c46, fels: FELS }, c => {
    // 1 Ein Fliegenpilz. 2 Er wächst, an der Kappe hängt eine Schaukel
    const r = (s === 1 ? 0.38 : s < 4 ? 0.46 : 0.44) * k, h = (s === 1 ? 0.46 : s < 4 ? 0.6 : 0.66) * k * (gross ? 1.12 : 1), X = gross ? 0.02 : 0, W = gross ? -0.3 : s >= 6 ? -0.2 : -0.1;
    c.dreht(d => d.matt(pilz(r, h, 0xf02a3f, true)), [X, 0, W], (o, T) => { o.scale.set(1 + 0.015 * sin(T, 2.4), 1 - 0.02 * sin(T, 2.4), 1 + 0.015 * sin(T, 2.4)); o.rotation.z = 0.02 * sin(T, 1.2); });
    c.matt(reihe(s < 4 ? 7 : 5, i => { const a = i * 2.4 + 0.6, q = R * 0.76; return [bewege([-1, 0, 1].map(j => t(tuete(0.03, 0.17, 3), 0x3fbf6a, [j * 0.04, 0.07, 0], [0, 0, -j * 0.4])), [Math.sin(a) * q, 0, Math.cos(a) * q])]; }));
    if (s < 4) c.matt(bewege(pilz(0.1, 0.1, 0xf02a3f).flat(), [R * 0.6, 0, R * 0.4]), bewege(pilz(0.07, 0.07, 0xf02a3f).flat(), [R * 0.4, 0, R * 0.62]));
    if (s >= 2) { const P = [X - r * 0.42, h + 0.0, W + r * 0.78]; c.dreht(d => d.dreht(e => schaukel(e, h - 0.16), [0, 0, 0], (o, T) => { o.rotation.x = 0.62 * sin(T, 2.6, 0.4); }), P, o => { o.rotation.y = 0.85; }); }
    // 3 Eine Fee mit Laterne schwirrt vorneweg
    if (s >= 3) { const g = gross ? 0.36 : 0.32; c.dreht(d => { fee(d, KUEKEN, 0xff6fc0, { ab: 1 }); d.matt(stab([-0.36, 0.72, 0.2], [-0.78, 0.98, 0.42], 0.035, GOLD, 4), t(tuete(0.13, 0.12, 6), GOLD, [-0.8, 0.94, 0.44])); d.licht(t(ball(0.21, 8, 5), 0xffe45a, [-0.8, 0.74, 0.44]), t(scheibe(0.13, 7), 0xfffbe0, [-0.8, 0.76, 0.66])); d.dreht(e => e.licht(funkel(0.5, 0xfff3a0)), [-0.8, 0.74, 0.4], (o, T) => { o.rotation.z = takt(T) * 0.9; o.scale.setScalar(1 + 0.18 * sin(T, 4)); }); }, [0, 0, 0], (o, T) => { const a = takt(T) * 1.25; o.position.set((gross ? 0.6 : 0.42) * k + 0.16 * Math.sin(a), (gross ? 0.95 : 0.52) * k + 0.1 * Math.sin(a * 2), W + r + 0.12 + 0.1 * Math.cos(a)); o.rotation.set(0.1, -0.3 + 0.3 * Math.sin(a), -0.14 * Math.cos(a)); o.scale.setScalar(g); }); }
    // 4 Pilze in allen Farben
    if (s >= 4) (gross ? [[-0.66, -0.2, 0.26, 0.5, ORANGE], [0.62, -0.26, 0.28, 0.6, TUERKIS], [-0.34, -0.62, 0.3, 1.0, LILA], [0.4, -0.66, 0.28, 0.92, 0x4f86ff], [-0.76, 0.2, 0.15, 0.2, GELB], [0.8, 0.12, 0.17, 0.24, ROSA]] : [[-0.43, -0.02, 0.2, 0.34, ORANGE], [0.42, -0.1, 0.21, 0.42, TUERKIS], [-0.24, -0.4, 0.24, 0.78, LILA], [0.26, -0.42, 0.22, 0.7, 0x4f86ff], [-0.34, 0.36, 0.13, 0.15, GELB], s < 6 ? [0.12, 0.47, 0.12, 0.13, ROSA] : [0.55, 0.24, 0.13, 0.17, ROSA]].map(([x, w, q, h, f]) => [x * k * (s >= 6 ? 1.1 : 1), w * k * (s >= 6 ? 1.1 : 1), q * k, h * k, f])).forEach(([x, w, q, h, f]) => c.matt(bewege(pilz(q, h, f).flat(), [x, 0, w], [0, x, -x * 0.16])));
    // 5 Fünf Feen tanzen im Kreis um den großen Pilz, zwischen ihnen leuchtet eine Girlande
    if (s >= 5) { const q = r + 0.2; c.dreht(d => d.dreht(e => { e.licht(t(torus(q, 0.018, 18, 3), 0xfff3a0, [0, 0.06, 0], LIEGT)); for (let i = 0; i < 5; i++) { const a = i / 5 * VOLL; e.dreht(f => fee(f, [0xffffff, KUEKEN, 0xffa9cf, 0x9fe8c0, 0xa9c8ff][i], [0x8c5cff, 0x18c5b8, 0xffb52e, 0xff5f8a, 0xff7a2f][i], { klein: true, ab: i, blume: [0xffd23f, 0xff6fb0, 0xffffff, 0xffffff, 0xffd23f][i] }), [Math.sin(a) * q, 0, Math.cos(a) * q], (o, T) => { o.position.y = -0.04 + 0.1 * huepf(T, 3, i * PI / 2); o.rotation.y = a; o.rotation.z = 0.2 * sin(T, 3, i * PI / 2); o.scale.setScalar(0.2 * (gross ? 1.15 : 1)); }); } }, [0, 0, 0], (o, T) => { o.rotation.y = takt(T) * 0.8; }), [X, h * 0.78, W], o => { o.rotation.x = 0.16; }); }
    // 6 Leuchtende Blütenkelche gehen auf und zu
    if (s >= 6) (gross ? [[[-0.52, 0.12], 0.86, 0.17, [0xff2f86, 0xff9ad0, 0xffffff], 0], [[0.52, 0.1], 0.74, 0.16, [0xff8a1f, 0xffe14d, 0xffffff], 1.4], [[-0.06, -0.72], 1.72, 0.2, [0x2fb8ff, 0x9ff4ff, 0xffffff], 2.6]] : [[[-0.52, 0.08], 0.78, 0.15, [0xff2f86, 0xff9ad0, 0xffffff], 0], [[0.56, 0.12], 0.62, 0.14, [0xff8a1f, 0xffe14d, 0xffffff], 1.4], [[0.02, -0.54], 1.42, 0.17, [0x2fb8ff, 0x9ff4ff, 0xffffff], 2.6]]).forEach(x => kelch(c, ...x));
    // 7 Igel mit Krönchen
    if (s >= 7) c.dreht(d => igel(d), gross ? [0.46, 0, 0.5] : [0.19, 0, 0.42], (o, T) => { o.scale.setScalar(gross ? 0.52 : 0.65); o.rotation.y = -0.3 + 0.35 * sin(T, 1.1); o.position.y = 0.05 * huepf(T, 4.4); });
    // 8 Schnecke mit Feenhaus
    if (gross) { c.dreht(d => schnecke(d), [0, 0, 0], (o, T) => { const u = sin(T, 0.8); o.position.set(-0.36 + 0.07 * u, 0.02, 0.56); o.scale.set(0.5 * (1 + 0.05 * sin(T, 3.2)), 0.5, 0.5); o.rotation.y = -0.42; }); qualm(c, -0.5, 0.86, 0.5, 3, (d, i) => d.matt(t(ball(0.05, 6, 4), 0xffffff)), { hoch: 0.4, dauer: 3 }); }
    // 9 Hundert Feenlichter: fünf Schwärme mit je zwanzig Lichtpunkten, die zur Kamera zeigen
    if (s >= 9) for (let j = 0; j < 5; j++) c.dreht(d => d.licht(reihe(20, i => { const a = i * 2.4 + j, q = 0.5 + 0.62 * los(i * 5 + j), o = [Math.cos(a) * q, 0.2 + 1.75 * los(i * 3 + j * 11), 0.15 + Math.sin(a) * q * 0.9], g = 0.034 + 0.022 * los(i + j); return [t(PUNKT5, [0xffd02e, 0xffe14d, 0xffb52e, 0xff7fd0, 0xffe14d, 0x4fe8ff][(i + j) % 6], o, [-0.4, 0, 0], [g, g, 1]), t(PUNKT4, 0xffffff, [o[0], o[1] + 0.004, o[2] + 0.01], [-0.4, 0, 0], [g * 0.6, g * 0.6, 1])]; })), [0, 0, 0], (o, T) => { const v = 0.7 + j * 0.13; o.position.set(0.2 * sin(T, v, j * 2), 0.13 * sin(T, v * 1.7, j), 0.12 * sin(T, v * 0.8, j * 3)); o.rotation.y = 0.32 * sin(T, 0.6, j * 1.3); });
    else funken(c, [X, h * 0.4, W + 0.2], s < 4 ? 6 : 8, 0.05, { hoch: 0.8 * k, breit: R * 0.9, dauer: 3.6, farben: [0xfff3a0, 0xffb8f0, 0x9ffcff, 0xffe14d] });
    // 10 Die Feenkönigin landet auf dem Fliegenpilz und wirft Glitzer
    if (s >= 10) {
      const y = h + r * 0.78; c.dreht(d => fee(d, 0xffffff, 0xffc21f, { ab: 2, blume: 0xff5fa8 }), [X, y, W], (o, T) => { o.scale.setScalar(0.38); o.position.y = y + 0.1 * huepf(T, 2.6); o.rotation.y = 0.3 * sin(T, 1.3); });
      for (let i = 0; i < 7; i++) c.dreht(d => d.licht(t(okta(0.05), [0xff5fa8, 0xffe14d, 0x5ff0ff, 0xffffff, 0xb98cff][i % 5], [0, 0, 0], [0, 0, 0], [1, 1, 0.3])), [0, 0, 0], (o, T) => { const u = runde(T, 1.9, i / 7), a = i * 2.4; o.position.set(X + Math.cos(a) * u * 0.75, y + 0.55 + 1.5 * u - 2.6 * u * u, W + 0.1 + Math.sin(a) * u * 0.6); o.rotation.set(u * 9, u * 7 + i, 0); o.scale.setScalar(Math.min(1, u * 8, (1 - u) * 6) + 0.001); });
    }
  });
});
// 10 Eine riesige Gestalt aus Licht steht hinter dem Planeten, die Flügel schlagen langsam. Aus ihrer Hand fällt Glitzer
Feenwald.ganz = { ab: 10, schild: 1, stelle: 'hinten', bau: b => {
  const KOPF = [1.95, 4.35, -2.3], HAND = [1.0, 3.25, 1.75], BUNT = [0xffd9ec, 0xfff0c0, 0xbff4ff, 0xffffff, 0xd8ccff, 0xc8ffdc];
  // Hülle aus Licht: am Rand hell, in der Mitte durchsichtig wie Nebel
  const gewand = (r0, r1, h, f, ab) => { const g = t(offen(r0, r1, h, 20, 6), f, [0, -h / 2, 0]), p = g.attributes.position, c = g.attributes.color; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = (0.42 + 0.58 * Math.abs(Math.cos(a * 1.5 + ab)) ** 2) * (1 + p.getY(i) / h * 0.55); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); } return g; };
  b.dreht(c => {
    c.schein(gewand(0.42, 2.1, 4.6, 0x2a4a80, 0), gewand(0.3, 1.5, 4.4, 0x4a3680, 1.1)); c.dreht(d => d.schein(gewand(0.36, 1.8, 4.5, 0x35607a, 2.2)), [0, 0, 0], (o, T) => { o.rotation.y = takt(T) * 0.22; });
    // Kopf: ein heller Kern mit Hof, darüber ein Kranz aus kleinen Sternen
    c.schein(t(ball(0.5, 16, 12), 0x3f6a9c, [0, 0.55, 0], [0, 0, 0], [0.86, 1.12, 0.86]), t(ball(0.37, 14, 10), 0x5a8cb8, [0, 0.57, 0], [0, 0, 0], [0.86, 1.12, 0.86]), t(ball(0.2, 10, 8), 0x9ac4dc, [0, 0.6, 0])); c.schein(korona(0.3, 2.3, 0x35558a, 1.6).translate(0, 0.55, -0.2)); c.dreht(d => d.licht(kreis(11, 0.86, (x, w, a, i) => [bewege(funkel(0.14 + 0.07 * (i % 3), BUNT[i % 6]), [x, 0, w])])), [0, 1.12, 0], (o, T) => { o.rotation.set(0.25, takt(T) * 0.35, 0); });
    for (const q of [-1, 1]) c.dreht(d => d.schein([[4.4, 0.92, 0.58, 0x343c86], [3.5, 0.74, 0.02, 0x1f5a7c]].flatMap(([l, br, w, f]) => [t(fluegelform(l, br, w, 14), f, [0, 0, 0], [0, 0, 0], [q, 1, 1]), t(fluegelform(l * 0.8, br * 0.62, w, 14), tint(f, 0xffffff, 0.12), [l * 0.1 * Math.cos(w) * q, l * 0.1 * Math.sin(w), 0.03], [0, 0, 0], [q, 1, 1]), stab([0, 0, 0.05], [Math.cos(w) * l * 0.9 * q, Math.sin(w) * l * 0.9, 0.09], 0.04, 0xffffff, 3, 0.01)])), [q * 0.3, -0.5, -0.6], (o, T) => { o.rotation.set(0, q * (0.3 + 0.34 * sin(T, 2.1)), q * 0.06 * sin(T, 2.1, 1)); });
  }, KOPF, (o, T) => { o.position.y = KOPF[1] + 0.1 * sin(T, 1.1); o.rotation.z = -0.16 + 0.03 * sin(T, 0.9); });
  // Der Arm kommt über den Rand nach vorn und streut
  b.dreht(c => { const arm = t(rohrform([[1.1, 0.2, -3.9], [1.3, 0.35, -2.5], [0.95, 0.25, -1.1], [0, 0, 0]], 0.17, 14, 7), 0x35608a); c.schein(arm, t(rohrform([[1.1, 0.2, -3.9], [1.3, 0.35, -2.5], [0.95, 0.25, -1.1], [0, 0, 0]], 0.08, 14, 5), 0x6a9ac0)); c.licht(t(ball(0.17, 9, 6), 0xffffff), [-0.6, -0.2, 0.2, 0.6].map(w => stab([0, 0, 0], [Math.sin(w) * 0.42, -0.34 * Math.cos(w), 0.2], 0.05, 0xeaf6ff, 5, 0.02))); c.schein(korona(0.08, 0.95, 0x35608a, 1.4, 20, 4)); }, HAND, (o, T) => { o.position.set(HAND[0] + 0.32 * sin(T, 2.1), HAND[1] + 0.12 * sin(T, 4.2), HAND[2]); o.rotation.set(0.1 * sin(T, 4.2, 1), 0.1 * sin(T, 2.1, 1), 0); });
  // Glitzer: Wolken aus Funkelsternen fallen aus der Hand, ziehen über den Planeten und gehen dabei auseinander
  const bahn = [[0.9, 3.0, 2.15], [0.55, 2.5, 2.9], [0.15, 1.4, 3.5], [-0.2, 0, 3.75], [-0.45, -1.5, 3.55], [-0.6, -2.8, 3.1]], weg = new THREE.CatmullRomCurve3(bahn.map(q => V(...q)));
  for (let i = 0; i < 10; i++) b.dreht(c => c.licht(reihe(8, j => { const a = j * 2.4 + i, q = 0.35 + 0.65 * los(i * 9 + j); return bewege(funkel(j % 2 ? 0.17 : 0.27 + 0.08 * los(j + i), BUNT[(i + j) % 6]), [Math.cos(a) * q * 1.7, (los(j * 3 + i) - 0.5) * 1.1, Math.sin(a) * q * 0.35], [0, 0, i + j]); })), [0, 0, 0], (o, T) => { const u = runde(T, 5, i / 10), p = weg.getPoint(u), s = (i % 3 - 1) * 1.6 * weich(0, 0.6, u); o.position.set(p.x + s, p.y - Math.abs(s) * 0.12, p.z - Math.abs(s) * 0.25); o.rotation.set(0, 0.6 * Math.sin(u * 7 + i), u * 2 + i); const g = misch(0.16, 1.05, weich(0, 0.6, u)); o.scale.set(g, g, g * (1 - 0.4 * u)); o.scale.multiplyScalar(Math.min(1, u * 14, (1 - u) * 6) + 0.001); });
} };

// ---------- Wunschbrunnen ----------
// Weicher Stern mit runden Spitzen, vorne und hinten gewölbt, zwei Farbtöne im Wechsel. 30 Dreiecke
const weichstern = (r, f, hell = tint(f, 0xffffff, 0.45), dick = 0.34) => { const P = Array.from({ length: 15 }, (_, i) => { const a = Math.floor(i / 3) * VOLL / 5 + [-0.13, 0.13, VOLL / 10][i % 3], q = r * [0.98, 0.98, 0.6][i % 3]; return [Math.sin(a) * q, Math.cos(a) * q, 0]; }), l = [], F = []; for (const w of [1, -1]) P.forEach((p, i) => { l.push([p, P[(i + 1) % 15], [0, 0, w * r * dick]]); F.push(i % 3 === 0 ? hell : i % 3 === 1 ? f : tint(f, hell, 0.5)); }); let j = 0; return t(Dreiecke(l), () => F[j++]); };
// Flache Blüte mit fünf Blättern, schaut nach vorne
const bluetchen = (r, f, g = GELB) => [...Array.from({ length: 5 }, (_, i) => t(PUNKT5, f, [Math.sin(i * VOLL / 5) * r * 0.62, Math.cos(i * VOLL / 5) * r * 0.62, (i % 2) * 0.004], [0, 0, 0], [r * 0.5, r * 0.5, 1])), t(PUNKT5, g, [0, 0, 0.012], [0, 0, 0], [r * 0.36, r * 0.36, 1])];
const LEUCHTWASSER = 0x0be3d6, QUELLSTEIN = [0xfff2df, 0xe6d0f5, 0xd3b8ec, 0xffe0bd];
// Frosch mit Krone, 1,3 hoch, schaut nach vorne, die Kehle bläht sich
const frosch = c => {
  const F = 0x4cd63f, H = 0xe6fba0; c.matt(t(ball(0.4, 9, 5), F, [0, 0.36, -0.06], [0.15, 0, 0], [1, 0.95, 0.95]), t(ball(0.4, 10, 5), F, [0, 0.72, 0.06], [0, 0, 0], [1.12, 0.72, 0.95]), t(ball(0.33, 8, 4), H, [0, 0.38, 0.1], [0, 0, 0], [0.95, 1, 0.85]),
    [-1, 1].map(q => [t(ball(0.16, 7, 4), F, [q * 0.23, 0.98, 0.06]), t(ball(0.21, 7, 4), F, [q * 0.42, 0.2, 0], [0, q * 0.4, 0], [0.75, 0.9, 1.2]), t(ball(0.13, 6, 3), 0x37b52e, [q * 0.42, 0.04, 0.26], [0, q * 0.4, 0], [1.2, 0.4, 1.5]), stab([q * 0.24, 0.42, 0.22], [q * 0.25, 0.05, 0.38], 0.07, F, 5), t(ball(0.09, 6, 3), 0x37b52e, [q * 0.25, 0.04, 0.42], [0, 0, 0], [1.3, 0.4, 1.3]), t(scheibe(0.06, 7), 0xffa0a8, [q * 0.3, 0.68, 0.405], [0, q * 0.6, 0])]), augen(0.23, 0.99, 0.1, 0.13, 0.1, 8), t(torus(0.24, 0.022, 9, 3, PI), 0x1d6b1a, [0, 0.76, 0.385], [0.1, 0, PI], [1, 0.5, 1]));
  c.dreht(d => d.matt(t(ball(0.2, 8, 4), H)), [0, 0.52, 0.24], (o, T) => { o.scale.setScalar(0.75 + 0.5 * Math.max(0, sin(T, 3.4))); }); c.dreht(d => krone(d, 0.19), [0, 1.0, 0.0], (o, T) => { o.position.y = 0.99 + 0.05 * huepf(T, 3.4); o.rotation.z = 0.1 * sin(T, 1.7); });
};
// Goldfisch, schwimmt nach +x, 1,6 lang. Schwanz und Flossen schlagen, ein Küken rudert obendrauf
const goldfisch = c => {
  const O = 0xff7a1c, G = 0xffc72e, H = 0xff9a3a; c.matt(t(ball(0.5, 13, 8), (m => m.y < -0.13 ? 0xffe2b0 : (Math.floor((m.x + 3) * 8.5) + Math.floor((m.y + 3) * 11)) % 2 ? O : H), [0, 0, 0], [0, 0, 0], [1.2, 0.7, 0.62]), t(torus(0.075, 0.04, 9, 4), 0xff8f9f, [0.6, -0.03, 0], [0, PI / 2, 0], [1, 1, 1]));
  for (const q of [-1, 1]) c.matt(t(kappe(0.135, 1.4, 10, 2), 0xffffff, [0.36, 0.1, q * 0.225], [-0.1, q > 0 ? 0.45 : PI - 0.45, 0]), t(kappe(0.142, 0.72, 9, 1), AUGE, [0.36, 0.1, q * 0.225], [-0.12, q > 0 ? 0.62 : PI - 0.62, 0]));
  c.glanz(t(feld([[-0.4, 0.2], [0.18, 0.28], [0.04, 0.5], [-0.16, 0.6], [-0.42, 0.52]]), G));
  c.dreht(d => d.glanz(t(feld([[0.08, 0.07], [-0.2, 0.26], [-0.46, 0.44], [-0.6, 0.34], [-0.42, 0.02], [-0.6, -0.3], [-0.44, -0.4], [-0.2, -0.24], [0.08, -0.07]]), G)), [-0.58, 0.02, 0], (o, T) => { o.rotation.y = 0.6 * sin(T, 6); });
  for (const q of [-1, 1]) c.dreht(d => d.glanz(t(feld([[0, 0.08], [-0.3, 0.1], [-0.36, -0.08], [-0.2, -0.2], [0, -0.06]]), G, [0, 0, 0], [0, 0, 0], [1, 1, q])), [0.08, -0.08, q * 0.3], (o, T) => { o.rotation.y = q * (0.5 + 0.45 * sin(T, 5, 1)); });
};
// Krokodil, nur der Kopf schaut heraus, Schnauze nach +x, 1 lang. Es gähnt
const gaehnt = T => { const u = runde(T, 3.6, 0.08) * 3.6; return weich(0.2, 1.0, u) * (1 - weich(1.9, 2.5, u)); };
const krokodil = c => {
  const F = 0x1f9e78, D = 0x15735a, H = 0xe4f29a; c.matt(t(ball(0.27, 9, 5), F, [-0.05, 0.02, 0], [0, 0, 0], [1.1, 0.9, 0.95])); c.dreht(d => d.matt(t(Kiste(0.72, 0.1, 0.34, 0.05), H, [0.42, 0, 0]), t(Kiste(0.74, 0.07, 0.38, 0.03), F, [0.42, -0.05, 0]), t(ball(0.12, 7, 3), 0xff7f95, [0.36, 0.06, 0], [0, 0, 0], [2.1, 0.35, 0.95])), [-0.02, 0, 0], (o, T) => { o.rotation.z = -0.24 * gaehnt(T); });
  c.dreht(d => {
    d.matt(t(ball(0.27, 9, 5), F, [0, 0.1, 0], [0, 0, 0], [1.1, 0.85, 1]), t(Kiste(0.72, 0.15, 0.38, 0.05), F, [0.44, 0.09, 0]), t(ball(0.17, 8, 4), F, [0.78, 0.13, 0], [0, 0, 0], [0.8, 0.75, 1.15]), [-1, 1].map(q => [t(ball(0.045, 5, 3), D, [0.84, 0.25, q * 0.08]), t(ball(0.12, 7, 4), F, [0.05, 0.31, q * 0.14]), t(kappe(0.105, 1.4, 8, 2), 0xffffff, [0.09, 0.33, q * 0.15], [-0.1, PI / 2 - q * 0.75, 0]), t(kappe(0.112, 0.72, 8, 1), AUGE, [0.09, 0.33, q * 0.15], [-0.12, PI / 2 - q * 0.75, 0]), [0.32, 0.5, 0.68].map(x => t(ball(0.04, 6, 3), 0xffffff, [x, 0.01, q * 0.17], [0, 0, 0], [1, 1.2, 1]))]), [0.24, 0.42, 0.58].map(x => t(tuete(0.055, 0.09, 4), D, [x, 0.2, 0])));
    d.matt(bewege(bluetchen(0.15, 0xff5fa8), [-0.04, 0.4, 0.2], [-0.5, 0.5, 0.2]), bewege(bluetchen(0.12, 0xffffff), [-0.16, 0.36, 0.2], [-0.5, 0.3, 0.2]));
  }, [-0.02, 0.05, 0], (o, T) => { o.rotation.z = 0.04 + 0.4 * gaehnt(T); });
};
const WUNSCH = hanglage([0.89, 0, 0.45], 82);
export const Wunschbrunnen = richte(44, (b, s) => {
  const gross = s >= 8, mittel = s >= 6 && !gross, R = s < 3 ? 0.48 : s < 6 ? 0.58 : gross ? 0.92 : 0.7;
  terrasse(b, WUNSCH, { r: R, mitte: s < 3 ? [-0.2, 0.34, -0.06] : s < 6 ? [-0.3, 0.42, -0.12] : gross ? [-0.78, 0.62, -0.3] : [-0.59, 0.53, -0.255], boden: 0x2f58cc, fels: FELS }, c => {
    // 1 Runder Steinbrunnen mit Stufe und Blumen. Ab 3 läuft türkises Leuchtwasser über den Rand in einen Ring
    const r = s < 3 ? 0.32 : gross ? 0.5 : mittel ? 0.42 : 0.33, H = s < 3 ? 0.4 : gross ? 0.64 : mittel ? 0.6 : 0.42, X = 0, W = gross ? -0.14 : mittel ? -0.08 : -0.05, n = 14, rand = s < 6 ? 1.55 : 1.46, leuchtet = s >= 3, P = s < 6 ? 1.12 : gross ? 1.86 : 1.4, hin = l => bewege([l].flat(9), [X, 0, W]);
    c.matt(hin([haut([[0, 0, 0, r * 1.14], [0, H * 0.34, 0, r * 1.05], [0, H * 0.67, 0, r * 1.0], [0, H, 0, r * 1.02]], n, (i, k) => QUELLSTEIN[Math.floor(los(i * 17 + k * 5 + 2) * 4)], 0.05), t(offen(r * 0.86, r * 0.86, 0.2, n), 0x5a49a8, [0, H - 0.04, 0]),
      t(new THREE.LatheGeometry([[r * 1.0, H - 0.03], [r * 1.17, H - 0.02], [r * 1.17, H + 0.06], [r * 0.84, H + 0.06], [r * 0.84, H - 0.02]].map(q => new THREE.Vector2(...q)), n, -PI / n), 0xfffaf0), t(new THREE.LatheGeometry([[r * 1.14, 0.07], [r * 1.34, 0.07], [r * 1.36, 0]].map(q => new THREE.Vector2(...q)), n), 0xc9a8e6)]));
    if (!leuchtet) c.glanz(t(scheibe(r * 0.86, n), 0x3f9bf0, [X, H - 0.02, W], FLACH)); else {
      c.licht(hin([t(scheibe(r * 0.86, n), LEUCHTWASSER, [0, H + 0.02, 0], FLACH), t(scheibe(r * 0.5, 9), 0x9dfff2, [0, H + 0.028, 0], FLACH), t(new THREE.RingGeometry(r * 1.34, r * (rand - 0.05), 20), LEUCHTWASSER, [0, 0.028, 0], FLACH)])); c.matt(t(torus(r * rand, 0.035, 18, 4), 0xfff2df, [X, 0.03, W], LIEGT));
      const lauf = [[r * 0.8, H + 0.03], [r * 1.16, H + 0.075], [r * 1.24, H * 0.72], [r * 1.24, H * 0.3], [r * 1.4, 0.04]]; c.licht([-2.2, -1.15, 1.15, 2.2].map(a => [[0.09, 0, LEUCHTWASSER], [0.035, 0.012, 0xc8fff8]].map(([br, vor, f]) => t(Dreiecke(lauf.slice(1).flatMap(([q, y], i) => { const [p, z] = lauf[i], e = (x, h, k) => [X + Math.sin(a) * (x + vor) + Math.cos(a) * k * br, h + vor * 0.5, W + Math.cos(a) * (x + vor) - Math.sin(a) * k * br]; return [[e(p, z, -1), e(p, z, 1), e(q, y, -1)], [e(p, z, 1), e(q, y, 1), e(q, y, -1)]]; })), f))));
      for (let i = 0; i < 2; i++) c.dreht(d => d.licht(t(new THREE.RingGeometry(0.86, 1, 14), 0xeafffb, [0, 0, 0], FLACH)), [X, H + 0.035, W], (o, T) => { const u = runde(T, 2.2, i / 2); o.scale.setScalar(r * (0.12 + 0.72 * u)); o.scale.y = 1; o.position.y = H + 0.035 - 0.012 * u; });
    }
    if (s < 4) c.matt([[0.36, 0.26, 0xff6fb0], [-0.38, 0.22, 0xffffff], [0.2, 0.4, 0xffc928]].slice(0, s < 3 ? 3 : 2).map(([x, w, f]) => [stab([x, 0, w], [x, 0.12, w], 0.014, 0x3fd07a, 3), bewege(bluetchen(0.075, f), [x, 0.15, w + 0.02], [-0.5, 0, 0])]));
    // 2 Dach mit Winde, am Seil fährt ein Küken im Eimer auf und ab. Ab 8 hängt der Eimer außen
    if (s >= 2) {
      const q0 = r * 1.08, y = P - 0.24, ex = gross ? q0 + 0.24 : 0, br = q0 * 2 + 0.34, tf = r * (gross ? 0.86 : 1.1), dh = tf * 0.62, dach = c => { c.matt(hin([[-1, 1].map(q => [stab([q * q0, 0, 0], [q * q0 * 1.02, P, 0], 0.045, HOLZ, 6), stab([q * q0 * 1.02, P - 0.22, 0], [q * q0 * 1.02, P + 0.02, tf * 0.6], 0.03, HOLZ2, 4)]), stab([ex ? q0 - 0.1 : -q0 - 0.06, y, 0], [ex ? ex + 0.1 : q0 + 0.12, y, 0], 0.045, HOLZ2, 7),
        [-1, 1].map(q => reihe(7, i => t(kasten(br / 7, i % 2 ? 0.05 : 0.075, Math.hypot(tf, dh) + (i % 2 ? 0.03 : 0.08)), i % 2 ? 0xffc3dd : 0xf5368d, [(i - 3) * br / 7, P + dh / 2 + 0.02, q * tf / 2], [q * Math.atan2(dh, tf), 0, 0]))), [-1, 1].map(q => t(feld([[-tf * 0.9, 0], [tf * 0.9, 0], [0, dh]]), 0xffdca8, [q * (br / 2 - 0.05), P + 0.01, 0], [0, PI / 2, 0]))])); c.glanz(hin([t(kasten(br + 0.06, 0.06, 0.09), GOLD, [0, P + dh + 0.045, 0]), t(torus(0.07, 0.02, 8, 3), GOLD, [ex, y, 0], [0, PI / 2, 0])])); }; if (gross) c.dreht(dach, [0, 0, 0], () => {}); else dach(c);
      c.dreht(d => { d.glanz(stab([0, 0, 0], [0, 0.12, 0], 0.02, GOLD, 4), stab([0, 0.12, 0], [ex ? 0.12 : -0.12, 0.12, 0], 0.024, GOLD, 4)); }, [X + (ex ? ex + 0.1 : -q0 - 0.07), y, W], (o, T) => { o.rotation.x = 5 * sin(T, 0.9); });
      const tief = gross ? 0.36 : H + 0.16, hoch = y - 0.36, stand = T => misch(tief, hoch, 0.5 + 0.5 * sin(T, 1.3, 0.2)); c.dreht(d => d.matt(t(offen(0.014, 0.014, 1, 4), 0xfff1c8, [0, 0.5, 0])), [X + ex, 0, W], (o, T) => { const e = stand(T); o.position.y = e + 0.16; o.scale.y = y - e - 0.16; });
      c.dreht(d => { d.matt(t(offen(0.13, 0.1, 0.17, 9), HOLZ, [0, 0, 0]), t(scheibe(0.12, 7), 0x5a3216, [0, 0.03, 0], FLACH), bewege(wicht(KUEKEN, false), [0, -0.06, 0], [0, 0.2, 0], 0.17)); d.glanz(t(torus(0.13, 0.016, 10, 3), GOLD, [0, 0.075, 0], LIEGT), t(torus(0.12, 0.012, 8, 3, PI), GOLD, [0, 0.07, 0])); }, [X + ex, 1, W], (o, T) => { o.position.y = stand(T); o.rotation.z = 0.12 * sin(T, 2.1); });
    }
    // 4 Frosch mit Krone hüpft auf dem Rand, ab 8 davor. 10 Er spannt einen Schirm auf
    if (s >= 4) { const o0 = gross ? [0.66, 0.02, 0.5] : [X + r * 0.92, H + 0.05, W + r * 0.42], g = gross ? 0.46 : mittel ? 0.36 : 0.34; c.dreht(d => {
      frosch(d); if (s >= 10) { d.matt(stab([0.56, 0.2, 0.3], [0.5, 1.9, 0.05], 0.035, 0xfff1c8, 5), t(new THREE.ConeGeometry(0.86, 0.4, 10, 1, true), m => [0xff4f8a, 0xffe14d, 0x2fd0c4, 0xffffff, 0x8c5cff][Math.floor((Math.atan2(m.z - 0.05, m.x - 0.45) / VOLL + 1) * 10) % 5], [0.45, 1.9, 0.05], [0, 0, -0.12])); d.glanz(t(ball(0.07, 6, 3), GOLD, [0.48, 2.13, 0.05])); }
    }, o0, (o, T) => { o.scale.set(g, g * (1 + 0.05 * sin(T, 6.8)), g); o.position.y = o0[1] + 0.14 * Math.max(0, sin(T, 3.4, -0.4)) ** 2; o.rotation.y = (gross ? -0.35 : -0.15) + 0.12 * sin(T, 0.9); }); }
    // 5 Wunschsterne steigen aus dem Wasser auf, links und rechts am Dach vorbei
    if (leuchtet) for (let i = 0; i < (s < 5 ? 5 : 7); i++) { const f = [0xffd21f, 0xff8fd8, 0xffe14d, 0x7df5ff, 0xffb52e, 0xffe39a, 0xffd21f][i], g = s < 5 ? 0.045 : (gross ? 0.15 : 0.12) * (0.85 + 0.3 * los(i)); c.dreht(d => d.licht(s < 5 ? t(ball(g, 6, 4), i % 2 ? 0xc8fff8 : 0x5ffcee) : weichstern(g, f)), [0, 0, 0], (o, T) => { const u = runde(T, s < 5 ? 2.6 : 4.4, i / (s < 5 ? 5 : 7) + 0.1), q = i % 2 ? 1 : -1; o.position.set(X + q * (r * 0.25 + (s < 5 ? r * 0.4 : r * 0.83 + 0.34 + 0.16 * los(i + 3) + (gross && q > 0 ? 0.3 : 0)) * weich(0, 0.5, u)) + 0.05 * Math.sin(u * 9 + i), H + u * (s < 5 ? 0.5 : P - H + 0.55), W + r * 0.5 * (1 - u * 0.4)); o.rotation.set(-0.25, 0.5 * sin(T, 1.4, i), 0.35 * sin(T, 1.1, i * 2)); o.scale.setScalar(Math.min(1, u * 6, (1 - u) * 5) + 0.001); }); }
    // 6 Auf dem Brunnenrand leuchten Runen auf, eine nach der anderen. 7 Er spuckt Blumen
    if (s >= 6) {
      const vor = W + r * 1.02, m = [X, H * 0.27, vor + 0.02]; [-1.05, -0.7, -0.35, 0, 0.35, 0.7, 1.05].forEach((a, i) => c.dreht(e => { const g = r * 0.17, R = [[[0, -1, 0, 1], [0, 1, 0.5, 0.45], [0, 0.35, 0.5, -0.2]], [[-0.4, -1, -0.4, 1], [0.4, -1, 0.4, 1], [-0.4, 0.5, 0.4, -0.3]], [[0, -1, 0, 1], [-0.5, 0.5, 0, 0], [0.5, 0.5, 0, 0]], [[-0.4, 1, 0.4, 0.3], [0.4, 0.3, -0.4, -0.3], [-0.4, -0.3, 0.4, -1]]][i % 4]; e.licht(R.map(([x, y, u, v]) => stab([x * g, y * g, 0], [u * g, v * g, 0], g * 0.13, 0x9ffff0, 4))); e.schein(korona(0.01, g * 2.1, 0x1f8f88, 1.3, 14, 4)); }, [X + Math.sin(a) * r * 1.04, H * 0.6, W + Math.cos(a) * r * 1.04], (o, T) => { o.rotation.y = a; o.scale.setScalar(0.72 + 0.38 * Math.max(0, Math.cos(takt(T) * 1.8 - i * 0.9)) ** 2); }));
      if (s >= 7) c.matt(t(torus(r * 0.2, r * 0.06, 11, 4), 0x8a93a0, m), t(scheibe(r * 0.18, 11), 0x141018, [m[0], m[1], m[2] + 0.006]));
      if (s >= 7) { const F = [0xff4fa0, 0xffc928, 0xffffff, 0x9b6bff, 0xff7a2f, 0x35d8ff, 0xff8fd0, 0xffe14d], N = 8; for (let i = 0; i < N; i++) c.dreht(d => d.matt(bluetchen(gross ? 0.13 : 0.115, F[i], i % 4 === 1 ? 0xff7a2f : GELB)), m, (o, T) => { const u = runde(T, 2.4, i / N), q = [-1, 0.75, -0.45, 1.05, -0.8, 0.3, -1.1, 0.95][i]; o.position.set(m[0] + q * u * R * 1.3, m[1] + 0.42 * u - 1.02 * u * u, m[2] + 0.05 + 0.62 * u * (1.25 - 0.5 * Math.abs(q))); o.rotation.set(-0.3, 0, u * 7 * Math.sign(q)); o.scale.setScalar(Math.min(1, 0.35 + u * 3.5, (1 - u) * 6) + 0.001); }); c.matt([[-0.62, 0.5], [-0.35, 0.72], [0.22, 0.78], [-0.74, 0.16], [0.76, 0.1]].slice(0, gross ? 5 : 3).map(([x, w], i) => bewege(bluetchen(0.1, F[(i * 3 + 1) % 8]), [x * R, 0.035, w * R], [-PI / 2 + 0.25, 0, i]))); }
    }
    // 8 Ein Goldfisch, groß wie ein Boot, obendrauf rudert ein Küken
    if (gross) c.dreht(d => { goldfisch(d); d.matt(bewege(wicht(0xffffff), [0.02, 0.28, 0.06], [0, 0.45, 0], 0.24)); d.dreht(e => e.matt(stab([0, 0.05, -0.03], [0.05, -0.42, 0.22], 0.022, HOLZ2, 4), t(ball(0.08, 6, 3), GELB, [0.055, -0.46, 0.24], [0, 0, 0], [0.8, 1.5, 0.4])), [-0.04, 0.4, 0.2], (o, T) => { o.rotation.set(0.12 * sin(T, 2.6, 1), 0, -0.28 + 0.36 * sin(T, 2.6)); }); }, [X, 0, W - (s >= 9 ? 0.1 : 0)], (o, T) => { o.position.y = H + (s >= 9 ? 0.5 : 0.3) + 0.05 * sin(T, 2.6); o.rotation.set(0.1, -0.35 + 0.1 * sin(T, 0.8), 0.08 * sin(T, 2.6, 0.8)); });
    // 9 Vorne schaut ein Krokodil aus dem Wasser und gähnt, hinten wedelt sein Schwanz
    if (s >= 9) {
      c.dreht(d => krokodil(d), [X - 0.1, H + 0.2, W + 0.3], (o, T) => { o.scale.setScalar(0.76); o.rotation.set(0, -2.3 + 0.08 * sin(T, 1.1), 0); });
      c.dreht(d => d.matt(haut([[0, 0, 0, 0.13], [0.07, 0.2, 0, 0.1, 0, -0.35], [0.2, 0.36, 0, 0.07, 0, -0.7], [0.37, 0.45, 0, 0.04, 0, -1.1], [0.5, 0.46, 0, 0.004, 0, -1.4]], 7, (i, k) => k < 2 || k > 5 ? 0x1f9e78 : 0x15735a), [[-0.02, 0.22, 0.3], [0.09, 0.42, 0.7], [0.26, 0.53, 1.1]].map(([x, y, a]) => t(tuete(0.05, 0.1, 4), 0x15735a, [x, y, 0], [0, 0, 0.7 - a * 0.6]))), [X + r * 0.62, H, W + 0.1], (o, T) => { o.rotation.z = 0.2 * sin(T, 3.1); });
    }
    // 10 Sterne regnen herab und hüpfen vom Schirm
    if (s >= 10) for (let i = 0; i < 8; i++) c.dreht(d => d.licht(weichstern(0.085, [0xffd21f, 0xffe39a, 0xff8fd8, 0x7df5ff][i % 4])), [0, 0, 0], (o, T) => { const u = runde(T, 2.1, i / 8), x = [-0.7, 0.55, -0.3, 0.8, -0.86, 0.68, 0.1, 0.4][i], auf = [0, 0.86, 0, 0.8, 0, 0.88, 0, 0.8][i], w = 0.35 + 0.35 * los(i + 9), k = klemm((u - 0.7) / 0.3); o.position.set(x + k * 0.25 * (i % 2 ? 1 : -1), u < 0.7 ? misch(2.35, auf + 0.1, (u / 0.7) ** 1.4) : auf + 0.1 + 0.32 * Math.sin(k * PI) - k * 0.1, w); o.rotation.z = u * 5 + i; o.scale.setScalar(Math.min(1, u * 9, (1 - u) * 8) + 0.001); });
  });
});
// 10 Regen aus Sternen: 34 große weiche Sterne mit kurzem Leuchtschweif ziehen schräg am Planeten vorbei, vorne und hinten. Sechs landen auf dem Rand, hüpfen dreimal weiter und verglühen
Wunschbrunnen.ganz = { ab: 10, schild: 1, stelle: 'rundum', bau: b => {
  const F = [0xffd21f, 0xff7fd0, 0xffb52e, 0x5fe9ff, 0xffe39a, 0xb48cff], SCHRAEG = 0.36;
  // Schweif: schmales Band, vorne hell und breit, hinten spitz, liegt schräg nach oben in der Flugrichtung
  const schweif = (r, l, f) => { const n = 4, B = [0.5, 0.42, 0.29, 0.14, 0], p = (i, q) => [q * B[i] * r, i / n * l, -0.05], L = [], C = []; for (let i = 0; i < n; i++) { L.push([p(i, -1), p(i, 1), p(i + 1, -1)]); C.push(tint(f, 0xffffff, 0.35 - i * 0.12)); if (i < n - 1) { L.push([p(i, 1), p(i + 1, 1), p(i + 1, -1)]); C.push(tint(f, 0xffffff, 0.35 - i * 0.12)); } } let j = 0; return t(Dreiecke(L), () => C[j++]); };
  for (let i = 0; i < 28; i++) {
    const vorne = i % 2 === 0, r = (vorne ? 0.34 : 0.44) + 0.2 * los(i * 7 + 1), f = F[i % 6], x0 = misch(-5.2, 7.2, (i * 0.7549 + 0.13) % 1), z = vorne ? misch(3.5, 4.3, los(i + 3)) : misch(-3.2, -1.6, los(i + 3)), dauer = 5.6 + (i % 4) * 0.7, ab = (i * 0.5698 + 0.05) % 1;
    b.dreht(c => c.licht(schweif(r, r * 3.4, f), weichstern(r, f)), [0, 0, 0], (o, T) => { const u = runde(T, dauer, ab), y = misch(6, -5, u), x = x0 + (y - 1) * Math.tan(SCHRAEG); o.position.set(klemm(x, -6.2, 6.2), y, z); o.rotation.set(0, 0.4 * sin(T, 1.3, i), -SCHRAEG + 0.05 * sin(T, 1.1, i)); o.scale.setScalar(Math.min(1, u * 9, (1 - u) * 7) * klemm((6.2 - Math.abs(x)) * 1.6) + 0.001); });
  }
  // Landende Sterne: Sturz auf den Rand, dann drei Hüpfer den Hang hinunter
  for (let i = 0; i < 6; i++) { const q = i % 2 ? 1 : -1, r = 0.36 + 0.1 * los(i + 2), w0 = [0.42, 0.5, 0.62, 0.34, 0.24, 0.72][i], f = F[(i * 2 + (i > 2 ? 1 : 0)) % 6]; b.dreht(c => { c.licht(weichstern(r, f)); }, [0, 0, 0], (o, T) => {
    const u = runde(T, 5.4, i / 6 + 0.02) * 5.4, fall = klemm(u / 1.5), h = klemm((u - 1.5) / 3), n = Math.min(2, Math.floor(h * 3)), k = h * 3 - n, a = w0 + 0.62 * h, R = 3.12 + r * 0.8 + (h > 0 ? [0.95, 0.7, 0.45][n] * Math.sin(Math.min(1, k) * PI) : 0) + (1 - fall) * 3.2; o.position.set(q * Math.sin(a) * R, Math.cos(a) * R, 0.9); o.rotation.set(0, 0.4 * sin(T, 2, i), -q * (h * 5.5 + fall * 0.8)); const sch = h > 0 ? 1 - 0.18 * Math.max(0, 1 - Math.min(k, 1 - k) * 9) : 1; o.scale.set(1, sch, 1); o.scale.multiplyScalar(Math.min(1, u * 3, (4.5 - u) * 3 > 0 ? (4.5 - u) * 3 : 0) + 0.001); }); }
} };
// ---------- Fliegender Teppich ----------
// Stoff aus schmalen Streifen, die auf einer laufenden Welle liegen. Jeder wird geschert, nicht gedreht, so bleiben die Nähte dicht. L lang (vorne ist -x), B breit, innen nx mal nz Felder mit Rauten, je nz Felder eine, außen ein Saum.
// P: Farben der Rauten von innen nach außen, welle(x, T): Höhe an der Stelle x, biege(x, z): feste Biegung dazu, dazu(i, x): was fest auf dem Streifen i sitzt, zahl: Fransen je Ende
const teppich = (c, { L, B, nx = 8, nz = 4, P, rand = [GOLD, 0xffd95e], saum = 0.06, dick = 0.045, franse = 0.09, welle, biege, quaste = false, kantig = GOLD2, zahl = Math.round(B / 0.075), dazu }) => {
  const kante = (i, n, g) => i <= 0 ? -g / 2 : i >= n + 2 ? g / 2 : -g / 2 + saum + (i - 1) / n * (g - 2 * saum);
  for (let i = 0; i < nx + 2; i++) {
    const x0 = kante(i, nx, L), x1 = kante(i + 1, nx, L), xm = (x0 + x1) / 2, h = (x1 - x0) / 2, saumfeld = i === 0 || i === nx + 1; c.dreht(d => {
      const l = [], f = [], dr = (a, b, e, farbe) => { l.push([a, b, e]); f.push(farbe); }, p = (q, w, y = 0) => [q * h, y + (biege?.(xm + q * h, w) ?? 0), w], vier = (a, b, e, g, farbe) => { dr(a, b, e, farbe); dr(a, e, g, farbe); };
      for (let k = 0; k < nz + 2; k++) {
        const w0 = kante(k, nz, B), w1 = kante(k + 1, nz, B), A = p(-1, w0), D = p(-1, w1), C = p(1, w1), E = p(1, w0);
        if (saumfeld || k === 0 || k === nz + 1) vier(A, D, C, E, rand[(i + k) % rand.length]); else {
          const u = (i - 1) % nz - nz / 2 + 0.5, w = k - 0.5 - nz / 2, r = (a, b) => P[Math.min(P.length - 1, Math.floor(Math.abs(u + a) + Math.abs(w + b)))], s = 1 / 6;
          if (u * w > 0) { dr(A, D, E, r(-s, -s)); dr(D, C, E, r(s, s)); } else { dr(A, D, C, r(-s, s)); dr(A, C, E, r(s, -s)); }
        }
      }
      const g = B / 2; vier(p(-1, g), p(-1, g, -dick), p(1, g, -dick), p(1, g), kantig); for (const [a, b] of biege ? Array.from({ length: nz + 2 }, (_, k) => [kante(k, nz, B), kante(k + 1, nz, B)]) : [[-g, g]]) vier(p(-1, a, -dick), p(1, a, -dick), p(1, b, -dick), p(-1, b, -dick), 0x9c1638);
      if (saumfeld) { const q = i ? 1 : -1, n = zahl; if (franse) for (let j = 0; j < n; j++) { const w = -B / 2 + (j + 0.5) / n * B, g = B / n, y = p(q, w)[1] - 0.006, y1 = y - franse * 0.4, x = q * (h + franse), a = [q * h, y, w - g * 0.34], b = [q * h, y, w + g * 0.34], e = [x, y1, w + g * 0.44], r = [x, y1, w - g * 0.44]; if (q > 0) vier(a, b, e, r, rand[j % 2]); else vier(r, e, b, a, rand[j % 2]); } }
      let j = 0; d.matt(t(Dreiecke(l), () => f[j++]), saumfeld && quaste ? (() => { const q = i ? 1 : -1, [x, y, w] = p(q, B / 2, -0.02); return [t(ball(0.04, 6, 4), GOLD, [x, y, w]), t(tuete(0.05, 0.12, 5), 0xffd95e, [x, y - 0.075, w])]; })() : [], dazu?.(i, xm) ?? []);
    }, [xm, 0, 0], (o, T) => { const a = welle(x0, T), e = welle(x1, T); o.matrixAutoUpdate = false; o.matrix.set(1, 0, 0, xm, (e - a) / (2 * h), 1, 0, (a + e) / 2, 0, 0, 1, 0, 0, 0, 0, 1); o.matrixWorldNeedsUpdate = true; });
  }
};
// Wer mitfährt, sitzt auf dem Stoff und schaukelt mit der Welle. e: halbe Breite
const mitfahrer = (c, welle, x, w, g, bau, e = 0.06, lauf) => c.dreht(bau, [x, 0, w], (o, T) => { const a = welle(x - e, T), b = welle(x + e, T); o.position.y = Math.max(a, b, welle(x, T)) * 0.6 + (a + b) * 0.2; o.rotation.z = Math.atan2(b - a, 2 * e) * 0.8; o.scale.setScalar(g); lauf?.(o, T); });
// Schlanke graublaue Katze mit hellem Bauch, sitzt aufrecht, 1,3 hoch. Der pinke Schal weht nach rechts, der Schwanz wedelt
const katze = (c, fein = false) => {
  const F = 0x6d84cf, H = 0xfff1dc, D = 0x4a5ca6, S = 0xff3f93;
  c.matt(t(ball(0.28, 9, 6), F, [0, 0.36, -0.04], [0, 0, 0], [0.9, 1.3, 0.9]), t(ball(0.2, 8, 4), H, [0, 0.38, 0.1], [0, 0, 0], [0.85, 1.3, 0.75]), t(torus(0.19, 0.07, 9, 4), S, [0, 0.64, 0.02], LIEGT), [-1, 1].map(q => [t(ball(0.17, 6, 3), F, [q * 0.2, 0.15, 0.02], [0, 0, 0], [0.8, 0.95, 1.25]), stab([q * 0.1, 0.45, 0.13], [q * 0.115, 0.06, 0.25], 0.065, F, 5), t(ball(0.085, 6, 3), H, [q * 0.115, 0.05, 0.28], [0, 0, 0], [1, 0.65, 1.3])]));
  c.dreht(d => {
    d.matt(t(ball(0.33, 9, 6), F, [0, 0, 0], [0, 0, 0], [1.12, 0.92, 0.95]), [-1, 1].map(q => [t(tuete(0.16, 0.36, 4), F, [q * 0.23, 0.3, -0.03], [0, 0, -q * 0.3]), t(Dreiecke([[[-0.075, -0.1, 0], [0.075, -0.1, 0], [0, 0.12, 0]]]), 0xffa6bb, [q * 0.225, 0.3, 0.1], [-0.2, 0, -q * 0.3]), t(ball(0.105, 6, 3), H, [q * 0.075, -0.12, 0.245], [0, 0, 0], [1.05, 0.8, 0.8])]), t(okta(0.05), 0xff5f86, [0, -0.06, 0.335], [0, 0, 0], [1.3, 0.8, 0.8]), [-0.09, 0, 0.09].map(x => t(kasten(0.035, 0.12, 0.03), D, [x, 0.22 - Math.abs(x) * 0.2, 0.245], [-0.62, 0, 0])));
    if (fein) schauaugen(d, 0.14, 0.05, 0.225, 0.108, F, { hoch: 0.06, ab: 0.4 }); else d.matt(augen(0.14, 0.05, 0.225, 0.108, 0.06, 8));
  }, [0, 0.9, 0.04], (o, T) => { o.rotation.set(0.04 * sin(T, 1.9), 0.18 * sin(T, 0.9), 0.08 * sin(T, 1.3)); });
  c.dreht(d => d.matt(t(rohrform([[0, 0, 0], [0.17, 0.02, -0.04], [0.33, 0.2, -0.07], [0.33, 0.5, -0.06], [0.45, 0.68, -0.03]], 0.06, 7, 4), F), t(ball(0.08, 6, 3), H, [0.46, 0.7, -0.03])), [0.14, 0.1, -0.14], (o, T) => { o.rotation.set(0, 0.2 * sin(T, 2.1), 0.16 * sin(T, 2.6)); });
  for (const [w, g, ab] of [[0.1, 0.62, 0], [-0.06, 0.48, 0.9]]) c.dreht(d => { const st = [[g / 3, 0.075], [g / 3, 0.085], [g / 3, 0.1]], glied = (e, i) => { const [l, br] = st[i], q = i ? st[i - 1][1] : 0.055; e.matt(t(Dreiecke([[[0, -q, 0], [l, -br, 0], [l, br, 0]], [[0, -q, 0], [l, br, 0], [0, q, 0]]]), i === 2 ? 0xffd43a : S)); if (i < 2) e.dreht(f => glied(f, i + 1), [l, 0, 0], (o, T) => { o.rotation.z = 0.42 * sin(T, 5.2, ab - 1.1 * (i + 1)); }); }; glied(d, 0); }, [0.15, 0.62, w], (o, T) => { o.rotation.set(-0.35, 0, 0.2 + 0.2 * sin(T, 5.2, ab)); });
};
// Bauchige Teekanne mit Punkten, Tülle nach links, 0,85 hoch. Der Deckel klappert, aus der Tülle kommt Dampf
const kanne = c => {
  const F = 0xfff7e8, P = 0x7a4bff; c.matt(t(haut([[0, 0.02, 0, 0.2], [0, 0.12, 0, 0.31], [0, 0.27, 0, 0.36], [0, 0.42, 0, 0.3], [0, 0.52, 0, 0.17]], 10, F), F), t(rohrform([[-0.28, 0.2, 0], [-0.44, 0.24, 0], [-0.5, 0.4, 0], [-0.62, 0.52, 0]], 0.065, 6, 5), P), t(torus(0.17, 0.045, 8, 4, PI * 1.1), P, [0.31, 0.29, 0], [0, 0, -PI * 0.55]), [[0, 0.27, 0], [0.66, 0.25, 1], [-0.66, 0.25, 1], [0.38, 0.42, 1], [-0.38, 0.42, 1], [0.36, 0.11, 1], [-0.36, 0.11, 1]].map(([a, y, k]) => { const r = stufig([[0.02, 0.2], [0.12, 0.31], [0.27, 0.36], [0.42, 0.3], [0.52, 0.17]], y) + 0.012, neig = (y - 0.27) * 1.9; return t(scheibe(k ? 0.062 : 0.1, 7), k ? 0xff4f8a : P, [Math.sin(a) * r, y, Math.cos(a) * r], [-neig, a, 0]); }));
  c.glanz(t(offen(0.2, 0.24, 0.07, 10), GOLD, [0, 0.03, 0]));
  c.dreht(d => { d.matt(t(new THREE.SphereGeometry(0.19, 10, 2, 0, VOLL, 0, PI / 2), P, [0, 0, 0], [0, 0, 0], [1, 0.62, 1])); d.glanz(t(Kugel(0.065, 0), GOLD, [0, 0.16, 0]), t(offen(0.19, 0.205, 0.045, 10), GOLD, [0, 0.01, 0])); }, [0, 0.52, 0], (o, T) => { const u = runde(T, 1.7, 0.1); o.position.y = 0.52 + (u < 0.45 ? 0.07 * Math.abs(Math.sin(u / 0.45 * 2 * PI)) : 0); o.rotation.z = u < 0.45 ? 0.16 * Math.sin(u / 0.45 * 4 * PI) * (1 - u / 0.45) : 0; });
  qualm(c, -0.64, 0.58, 0, 3, d => d.licht(t(Kugel(0.12, 0), 0xffffff)), { hoch: 0.55, dauer: 2.6, seit: 0.1 });
};
// Rundes Sofa mit dicken Kissen, 1,1 breit
const sofa = c => {
  const F = 0x12aec6, H = 0x74e4e6; c.matt(t(Kiste(1.0, 0.22, 0.46, 0.06), F, [0, 0.17, 0.02]), t(Kiste(1.0, 0.48, 0.17, 0.08), F, [0, 0.42, -0.2], [-0.14, 0, 0]), [-1, 1].map(q => [t(Rohr(0.1, 0.1, 0.5, 9), F, [q * 0.52, 0.37, 0.03], LIEGT), t(kasten(0.17, 0.3, 0.46), F, [q * 0.52, 0.21, 0.02]), t(scheibe(0.075, 9), H, [q * 0.52, 0.37, 0.285]), t(Kiste(0.42, 0.11, 0.42, 0.045), H, [q * 0.215, 0.32, 0.07])])); c.glanz([-1, 1].map(q => t(tuete(0.06, 0.12, 4), GOLD, [q * 0.44, 0.03, 0.2], [PI, 0, 0])));
};
const kissen = (f, k) => [t(ball(0.17, 9, 4), m => m.y > 0.012 && Math.hypot(m.x, m.z) < 0.09 ? k : f, [0, 0.07, 0], [0, 0, 0], [1, 0.46, 1]), t(okta(0.04), k, [0, 0.145, 0]), kreis(4, 0.17, (x, w) => [t(tuete(0.035, 0.08, 4), k, [x * 1.08, 0.055, w * 1.08])], 0.785)];
// Winziges Küken für die Menge, 25 Dreiecke, rund 1 hoch
const knirps = f => [t(Kugel(0.42, 0), f, [0, 0.45, 0], [0, 0.4, 0], [0.95, 1.2, 0.9]), t(tuete(0.15, 0.3, 3), 0xff7a1a, [0, 0.5, 0.46], [PI / 2, 0, 0]), t(Dreiecke([-1, 1].map(q => [[q * 0.2 - 0.1, 0.6, 0.42], [q * 0.2 + 0.1, 0.6, 0.42], [q * 0.2, 0.8, 0.36]])), AUGE)];
// Rundflug: rund acht Sekunden schwebt er in kleinen Schleifen über seinem Platz, dann fliegt er links herum einmal um den ganzen Planeten. C: Mitte des Planeten, D: sein Platz
const UMLAUF = 24, WARTET = 8.2, FLUG = 13.6, KURS = [[0, 0], [0.16, 0], [0.25, -0.5], [0.42, -1.57], [0.625, -3.14], [0.79, -4.38], [0.92, -5.25], [1, -VOLL]];
const fahrt = v => { const A = 0.1, E = 0.16, N = 1 - A / 2 - E / 2; return (v < A ? v * v / (2 * A) : v > 1 - E ? N - (1 - v) ** 2 / (2 * E) : v - A / 2) / N; };
const rundflug = (C, D, r) => new THREE.CatmullRomCurve3([D, ...[[12, 0.42], [-30, 0.25], [-75, 0], [-122, 0], [180, 0.2], [125, -0.1], [82, -0.35]].map(([g, y]) => [C[0] + Math.sin(g * PI / 180) * r, y + D[1] - 0.58, C[2] + Math.cos(g * PI / 180) * r])].map(q => V(...q)), true, 'catmullrom', 0.5);
const fliege = (o, T, weg, e0, neig, acht, ab = 0) => {
  const e = e0 + fahrt(klemm((runde(T, UMLAUF, 2 / UMLAUF) * UMLAUF - WARTET) / FLUG)), u = e % 1, p = weg.getPoint(u), a = takt(T) * 1.05 + 0.6 - ab;
  o.position.set(p.x + acht * Math.sin(a), p.y + acht * 0.6 * Math.sin(2 * a), p.z + acht * 0.7 * Math.cos(a)); o.rotation.order = 'YXZ'; o.rotation.set(neig, stufig(KURS, u) - (e >= 1 ? VOLL : 0) + 0.12 * Math.sin(a + 0.8), 0.09 * Math.cos(a));
};
const LANDUNG = hanglage([-0.91, 0, 0.41], 78), STOFFE = [[0xffc21f, 0xef2140, 0x10bdb6, 0xc4153a], [0xffffff, 0x2f7bff, 0xffd43a, 0x1f55d6], [0xffffff, 0xffb01f, 0x8a3fe0, 0xff8a1f], [0xffe14d, 0xff4fa8, 0xffffff, 0xd12c86], [0xffffff, 0x8f4dff, 0x5ff0c8, 0x6a2fd0]];
export const FliegenderTeppich = richte(-46, (b, s) => {
  const gross = s >= 8, voll = s >= 9, liegt = s < 3, R = liegt ? 0.52 + s * 0.03 : s < 6 ? 0.6 : gross ? 0.9 : 0.7, mitte = liegt ? [0.2, 0.34, -0.05] : s < 6 ? [0.3, 0.42, -0.1] : gross ? [0.8, 0.62, -0.26] : [0.52, 0.52, -0.2], C = rein(LANDUNG, mitte, [0, -2.1, 0]);
  terrasse(b, LANDUNG, { r: R, mitte, boden: 0x0f6f8c, fels: FELS }, c => {
    const [L, B, nx, nz] = liegt ? [0.74 + s * 0.06, 0.5 + s * 0.03, 8, 4] : s < 4 ? [1.12, 0.7, 8, 4] : s < 6 ? [1.4, 0.78, 8, 4] : !gross ? [1.75, 0.9, 8, 4] : !voll ? [2.25, 0.94, 12, 4] : [2.55, 1.28, 12, 6], P = s < 2 ? [0xfff0d0, 0xef2140, 0xd3183a, 0xef2140] : voll ? [0xffc21f, 0xef2140, 0x10bdb6, 0xfff0d0, 0xef2140, 0xc4153a] : STOFFE[0];
    const [A, lang, v, ruhe] = gross ? voll ? [0.1, 1.3, 2.8, 0.6] : [0.19, 1.22, 3, 0.8] : [0.055, L * 0.8, 3.2, 0.45], welle = liegt ? (x, T) => 0.085 + 0.03 * Math.sin(9.5 * x - 3 * takt(T)) + 0.2 * weich(0.2, 0.52, -x / L) * (0.55 + 0.45 * sin(T, 2)) + 0.06 * weich(0.3, 0.5, x / L) : (x, T) => A * (ruhe + (1 - ruhe) * (x / L + 0.5)) * Math.sin(VOLL / lang * x - v * takt(T));
    // Landestelle: heller Ring, ab 3 liegen dort die Kissen
    c.matt(t(new THREE.RingGeometry(R * 0.62, R * 0.74, 18), 0xffe9c0, [0, 0.028, 0], FLACH)); if (!liegt) c.matt([[-0.42, 0.42, 0xffc928, 0xff4fa8, 1], [0.38, 0.5, 0xff4fa8, 0xffe14d, 0.92], [-0.02, 0.62, 0x9b5cff, 0xffe14d, 0.8]].map(([x, w, f, k, g]) => bewege([kissen(f, k)].flat(9), [x * R, 0.02, w * R], [0, x * 3, 0], g * (gross ? 1.25 : s >= 6 ? 1.1 : 1))));
    const D = liegt ? [0, 0, 0] : gross ? voll ? [0.2, 0.88, 0.55] : [0.12, 0.86, 0.45] : s >= 6 ? [0.16, 0.68, 0.22] : [0.08, 0.58, 0.16], weg = rundflug(C, D, voll ? 3.3 : 3), neig = liegt ? 0 : 0.32;
    c.dreht(d => {
      // 9 Hundert Küken sitzen auf dem Stoff
      const KF = [KUEKEN, 0xffffff, KUEKEN, 0xffd23f, KUEKEN, 0xffa9cf, 0xffd23f], dazu = voll ? (i, xm) => i < 1 || i > nx ? [] : reihe(9, j => { const w = -0.54 + j * 0.126 + (i % 2) * 0.04, n = i * 10 + j; return w > 0.58 || w < -0.03 && Math.abs(xm - 0.12) < 0.52 || Math.hypot(xm + 0.98, w - 0.32) < 0.2 || Math.hypot(xm + 0.42, w - 0.46) < 0.17 || Math.hypot(xm - 0.98, w + 0.22) < 0.25 ? [] : [bewege(knirps(KF[n * 3 % 7]), [(j % 2 - 0.5) * 0.07 + (los(n) - 0.5) * 0.03, 0, w], [0, (los(n + 5) - 0.5) * 0.7, 0], 0.16 + 0.02 * los(n + 9))]; }) : undefined;
      teppich(d, { L, B, nx, nz, P, welle, rand: s < 2 ? [0x10bdb6, 0x0d9f9c] : undefined, kantig: s < 2 ? 0x0a7f80 : undefined, franse: s < 2 ? 0 : liegt ? 0.14 : voll ? 0.15 : 0.12, saum: voll ? 0.08 : 0.06, quaste: s >= 2, dazu });
      // Ein Küken sitzt von Anfang an darauf, ab 6 auf dem Sofa
      if (s < 6) mitfahrer(d, welle, s < 4 ? 0 : s < 5 ? -0.28 : 0.0, 0.02, liegt ? 0.2 : 0.27, e => e.matt(wicht(KUEKEN)), 0.06, (o, T) => { o.position.y += 0.05 * huepf(T, 3.4); });
      // 4 Teekanne. 5 Katze. 6 Sofa
      if (s >= 4) mitfahrer(d, welle, voll ? 0.98 : L / 2 - (s >= 6 ? 0.27 : 0.32), voll ? -0.22 : s >= 6 ? 0.12 : -0.02, 0.6, kanne, 0.12);
      if (s >= 5) mitfahrer(d, welle, voll ? -0.98 : -L / 2 + 0.26, voll ? 0.32 : 0.06, 0.46, d => katze(d), 0.09);
      if (s >= 6) mitfahrer(d, welle, voll ? 0.12 : gross ? 0.18 : 0, voll ? -0.34 : -0.14, voll ? 0.9 : 0.8, e => { sofa(e); for (const q of [-1, 1]) e.dreht(f => f.matt(q < 0 ? wicht(KUEKEN) : wicht(0xffffff)), [q * 0.23, 0.36, 0.1], (o, T) => { o.position.y = 0.36 + 0.09 * huepf(T, 3.2, q); o.rotation.set(0, -q * 0.12, 0.08 * sin(T, 3.2, q)); o.scale.setScalar(0.27); }); }, 0.3);
      // 8 Der Teppich schlägt Wellen, ein Küken surft darauf
      if (gross) mitfahrer(d, welle, voll ? -0.42 : -0.32, voll ? 0.46 : 0.32, 0.28, e => { e.matt(t(ball(0.8, 10, 4), (m => Math.abs(m.z) < 0.1 ? 0xffffff : 0xffe14d), [0, 0.08, 0], [0, 0, 0], [1.1, 0.12, 0.36]), bewege(wicht(0xff9fd0), [0, 0.1, 0], [0, 0.35, 0], 1)); }, 0.1, (o, T) => { o.position.y += 0.03; o.rotation.x = 0.1 * sin(T, 2.2); });
      // Goldstaub weht hinten herunter
      if (!liegt) for (let i = 0; i < 6; i++) d.dreht(e => e.licht(funkel(0.055 + 0.03 * los(i), [0xfff3a0, 0xffffff, 0xffc4ee][i % 3])), [0, 0, 0], (o, T) => { const u = runde(T, 2, i / 6); o.position.set(L / 2 + 0.12 + 0.5 * u, 0.02 - 0.34 * u * u, (los(i + 4) - 0.35) * B * 0.8); o.rotation.z = u * 3 + i; o.scale.setScalar(Math.sin(u * PI) + 0.001); });
    }, D, liegt ? (o, T) => { o.position.y = 0; } : (o, T) => fliege(o, T, weg, 0, neig, 0.09));
    // 7 Vier kleine Teppiche fliegen in einer Reihe voraus
    if (s >= 7) for (let i = 0; i < 4; i++) {
      const e0 = (voll ? 0.148 : gross ? 0.136 : 0.108) + i * 0.048, w = (x, T) => 0.045 * Math.sin(VOLL / 0.62 * x - 3.4 * takt(T) + i), traegt = s >= 10 && i === 1; c.dreht(d => {
        teppich(d, { L: 0.78, B: 0.5, nx: 4, nz: 2, P: STOFFE[i + 1], welle: w, saum: 0.06, franse: 0.09 }); if (!traegt) mitfahrer(d, w, 0, 0, 0.29, e => e.matt(sitzer([0xffffff, KUEKEN, 0x9fe8ff, 0xffb347][i])), 0.05, (o, T) => { o.position.y += 0.05 * huepf(T, 3.4, i); });
        // 10 Der dritte trägt einen kleinen Planeten mit Ring und Krone
        else mitfahrer(d, w, 0, 0, 1.12, e => { e.dreht(f => { f.matt(t(ball(0.24, 10, 6), m => Math.sin(m.x * 15 + 1) + Math.sin(m.y * 17 + m.z * 8) > 0.95 ? 0x5b34c9 : 0x7fe39c), [[0.5, 0.5], [-0.7, 0.95], [2.6, 0.7]].map(([a, h]) => { const n = V(Math.sin(a) * Math.cos(h), Math.sin(h), Math.cos(a) * Math.cos(h)); return [stab(n.clone().multiplyScalar(0.23).toArray(), n.clone().multiplyScalar(0.31).toArray(), 0.022, 0xfff0d2, 3), t(okta(0.065), 0xf02a3f, n.multiplyScalar(0.32).toArray(), [0, 0, 0], [1.1, 0.7, 1.1])]; })); }, [0, 0.29, 0], (o, T) => { o.rotation.y = takt(T) * 0.6; }); e.glanz(t(torus(0.37, 0.04, 15, 3), 0xffa8e6, [0, 0.29, 0], [PI / 2 - 0.42, 0.3, 0], [1, 1, 0.4])); }, 0.05);
      }, [0, 0, 0], (o, T) => fliege(o, T, weg, e0, neig, 0.06, 0.7 + i * 0.7));
    }
  });
});
// 10 Der ganze Planet ruht auf einem riesigen Teppich, der sich wie Wasser wellt. Die Ecken rollen sich hoch, vorne links lenkt die Katze, rechts dampft die Teekanne, an der Kante winken drei Küken
FliegenderTeppich.ganz = { ab: 10, stelle: 'unten', regung: (o, T, k) => { o.position.set(0, 0.15 * sin(T, 1.3) * k, 0); o.rotation.set(0, 0, 0.045 * sin(T, 0.95, 0.7) * k); }, bau: b => {
  const L = 11.1, B = 5.2, NEIG = 0.2, seite = x => Math.abs(x) / (L / 2), welle = (x, T) => (0.09 + 0.27 * seite(x) ** 1.5) * Math.sin(1.15 * x - 1.9 * takt(T)) + 0.5 * seite(x) ** 2.4, biege = (x, w) => { const q = Math.abs(w) / (B / 2); return 0.95 * seite(x) ** 5 * q ** 3 + 0.14 * q ** 4; };
  b.dreht(c => {
    teppich(c, { L, B, nx: 16, nz: 8, P: [0xffc21f, 0xfff0d0, 0x10bdb6, 0xef2140, 0xd3183a, 0xffc21f, 0x10bdb6, 0x0d9f9c], welle, biege, saum: 0.42, dick: 0.17, franse: 0.62, zahl: 14 });
    const steht = (x, w, g, bau, e, lauf) => mitfahrer(c, (y, T) => welle(y, T) + biege(x, w), x, w, g, bau, e, (o, T) => { o.rotation.x = 0.04 - NEIG; lauf?.(o, T); });
    steht(-4.15, 1.35, 1.6, d => katze(d, true), 0.4); steht(4.2, 1.25, 2.05, kanne, 0.4);
    [[-1.75, KUEKEN], [0.15, 0xffffff], [2.0, 0xffa9cf]].forEach(([x, f], i) => steht(x, 2.12, 0.56, d => d.matt(wicht(f)), 0.2, (o, T) => { o.position.y += 0.22 * huepf(T, 3.2, i * 0.9); o.rotation.y = -x * 0.05; }));
  }, [0, -3.5, 0.15], (o, T) => { o.rotation.x = NEIG; });
  // Goldstaub weht hinten herunter
  funken(b, [4.9, -3.6, 1.2], 8, 0.2, { hoch: 1.9, breit: 0.9, dauer: 3.2, farben: [0xfff3a0, 0xffffff, 0xffc4ee] });
} };
