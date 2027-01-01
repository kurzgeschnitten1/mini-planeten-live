// Modelle für den Alien-Angriff: die Riesen-Badeente des Huhns, kleine grüne Aliens mit Stielaugen, ihre Untertassen, das Mutterschiff mit der Schleimkanone und der Schutzschild aus Sechsecken.
// Alle schauen nach +z. Gebaut wird einmal, danach liegt alles im Vorrat (ereignisdinge.js, modell).
import { THREE, V, PI, t, Kugel, Rohr, Kegel, Kiste, Reif, auf, bewege } from './bausteine.js';
import { fuege, richtung } from './bausatz.js';
import { NACHT, mal, scheibe, stab } from './figuren.js';
import { Herde, LEUCHTET, SCHEIN, modell, wie } from './ereignisdinge.js';
import { los } from './zutaten.js';

export const SCHLEIM = [0x9bf03c, 0x6fd62b, 0xc8ff6a], SCHILDFARBEN = [0x35d6ff, 0x4fe6d2, 0x6fa8ff];
const einmal = new Map(), form = (k, bau) => { if (!einmal.has(k)) einmal.set(k, bau()); return einmal.get(k); }, lathe = (p, n) => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), n);

// ---------- Badeente ----------
// Steht mit der Fliegerbrille und dem Schal des Huhns da, rund 2,3 hoch, Schnabel nach +z. Ursprung unten in der Mitte
const GELB = 0xffd42e, GELB2 = 0xffe36e, SCHNABEL = 0xff7f1f;
export const badeente = () => modell('badeente', b => {
  b.matt(t(Kugel(1, 2), m => m.y > 0.35 ? GELB2 : GELB, [0, 0.68, -0.05], [-0.1, 0, 0], [0.98, 0.74, 1.18]), t(Kegel(0.42, 0.8, 7), GELB2, [0, 1.2, -1.12], [-0.75, 0, 0], [1, 1, 0.7]),
    [-1, 1].map(q => t(Kugel(0.55, 1), GELB2, [q * 0.88, 0.8, -0.18], [0.25, q * 0.25, q * -0.2], [0.34, 0.66, 1.05])),
    t(Kugel(0.66, 2), GELB, [0, 1.7, 0.5]), t(Kegel(0.13, 0.36, 5), GELB2, [0, 2.38, 0.4], [-0.5, 0, 0]), t(Kegel(0.1, 0.28, 5), GELB2, [0.12, 2.33, 0.34], [-0.7, 0, -0.5]),
    t(Kugel(0.34, 1), SCHNABEL, [0, 1.66, 1.16], [-0.12, 0, 0], [1.12, 0.36, 0.95]), t(Kugel(0.3, 1), 0xe8620f, [0, 1.52, 1.1], [0.2, 0, 0], [0.95, 0.28, 0.85]),
    [-1, 1].flatMap(q => [t(Kugel(0.17, 1), 0xffffff, [q * 0.27, 1.86, 0.98], [0, 0, 0], [1, 1.2, 0.6]), t(scheibe(0.1, 10), NACHT, [q * 0.25, 1.86, 1.095], [0, q * 0.18, 0]), t(scheibe(0.035, 7), 0xffffff, [q * 0.25 + 0.035, 1.91, 1.105], [0, q * 0.18, 0]), t(scheibe(0.1, 8), 0xff9a7a, [q * 0.46, 1.62, 0.96], [0, q * 0.6, 0])]),
    // Fliegerbrille hochgeschoben auf dem Kopf, blauer Schal um den Hals: So sieht jeder, wem sie gehört
    t(new THREE.TorusGeometry(0.62, 0.05, 4, 18), 0x5a3a2a, [0, 1.98, 0.46], [PI / 2 - 0.42, 0, 0]), t(new THREE.TorusGeometry(0.56, 0.15, 5, 14), 0x2f6bff, [0, 1.2, 0.38], [PI / 2 - 0.35, 0, 0]), t(Kiste(0.26, 0.62, 0.12, 0.04), 0x2f6bff, [0.42, 0.92, 0.94], [-0.35, 0.3, 0.18]));
  b.glanz([-1, 1].flatMap(q => [t(new THREE.TorusGeometry(0.2, 0.055, 5, 12), 0xffb52e, [q * 0.23, 2.2, 0.9], [-0.55, q * 0.2, 0]), t(scheibe(0.18, 10), 0x9fe8ff, [q * 0.23, 2.2, 0.9], [-0.55, q * 0.2, 0])]));
});
// Worauf sie schwimmt: eine runde Pfütze auf einem kleinen Felsen, mit Schaum und Seifenblasen
export const pfuetze = () => modell('pfuetze', b => {
  b.matt(t(lathe([[1.95, 0], [1.75, -0.34], [1.05, -0.78], [0, -1.02]], 13), m => los(m.x * 9 + m.y * 5 + m.z * 7) > 0.5 ? 0x6a5f9c : 0x574d86, [0, 0, 0], [0, 0, 0], [1, 1, 0.9]), t(new THREE.CylinderGeometry(1.95, 1.95, 0.05, 13), 0x8a80bd, [0, 0, 0], [0, 0, 0], [1, 1, 0.9]),
    mal(11, i => { const a = i / 11 * 6.283 + 0.2, r = 1.62 + 0.12 * los(i); return t(Kugel(0.2 + 0.13 * los(i + 4), 1), i % 3 ? 0xffffff : 0xe2f4ff, [Math.cos(a) * r, 0.1, Math.sin(a) * r * 0.9]); }));
  b.glanz(t(new THREE.CylinderGeometry(1.6, 1.6, 0.06, 18), 0x46c8f5, [0, 0.03, 0], [0, 0, 0], [1, 1, 0.9]));
  for (let i = 0; i < 4; i++) b.dreht(c => c.glanz(t(Kugel(0.11 + 0.05 * los(i), 1), 0xd8f6ff)), [0, 0, 0], (o, T) => { const u = (T * 0.24 + i * 0.25) % 1; o.position.set(Math.cos(i * 2.2) * 1.5 + Math.sin(T * 1.6 + i) * 0.12, 0.2 + u * 2.1, Math.sin(i * 2.2) * 0.5 + 0.9); o.scale.setScalar(Math.max(0.001, Math.min(1, u * 6) * (1 - u ** 6))); });
});

// ---------- Aliens ----------
// Klein und grün: schmaler Körper im dunklen Druckanzug, großer Kopf, schwarze, spiegelnde Augen. Rund 2 hoch. Jede Besatzung hat einen etwas anderen Ton
const HAUT = [[0x7fa868, 0x6a9458], [0x8fae7a, 0x5f8a6a], [0x6f9c7c, 0x567f66], [0x9aa860, 0x7c8c4a]], ANZUGE = [0x2c333e, 0x3c3340, 0x30382f, 0x40342c], MUND = 0x1c1420;
const leib = b => {
  const [hell, tief] = HAUT[wie(4)], anzug = ANZUGE[wie(4)];
  b.matt(t(Kugel(0.5, 2), anzug, [0, 0.5, 0], [0, 0, 0], [1, 1.12, 0.78]), t(Kiste(0.44, 0.3, 0.12, 0.04), 0x1f242c, [0, 0.52, 0.36], [-0.1, 0, 0])); b.glanz(t(new THREE.TorusGeometry(0.33, 0.075, 6, 16), 0x8a929c, [0, 0.96, 0.02], [PI / 2, 0, 0])); b.licht(t(Kugel(0.045, 0), 0x6fe0ff, [-0.1, 0.56, 0.43]), t(Kugel(0.045, 0), 0xffb04a, [0.1, 0.56, 0.43]));
  b.dreht(c => { c.matt(t(Kugel(0.6, 3), m => m.y > 0.1 ? hell : tief, [0, 0.38, 0], [0, 0, 0], [0.92, 1.06, 0.88]), t(Kugel(0.34, 2), tief, [0, -0.06, 0.14], [0, 0, 0], [0.9, 0.7, 0.9])); c.glanz([-1, 1].map(q => t(Kugel(0.25, 2), 0x0b0d12, [q * 0.25, 0.34, 0.42], [0.1, q * 0.35, q * 0.5], [0.78, 1.2, 0.5]))); c.licht([-1, 1].map(q => t(Kugel(0.04, 1), 0xf4f8ff, [q * 0.25 + 0.07, 0.46, 0.56]))); }, [0, 1.1, 0], (o, T) => { o.rotation.y = Math.sin(T * 0.9) * 0.16; o.rotation.z = Math.sin(T * 1.3) * 0.05; });
};
// Mund: 0 schmaler Strich, 1 erschrickt, 2 lacht, 3 zieht ihn nach unten
const mund = art => art === 1 ? [t(scheibe(0.085, 12), MUND, [0, 1.05, 0.5], [-0.1, 0, 0], [0.85, 1.2, 1])] : art === 3 ? [t(new THREE.TorusGeometry(0.12, 0.022, 4, 9, PI), MUND, [0, 0.97, 0.49], [-0.1, 0, 0])] : art === 2 ? [t(new THREE.CircleGeometry(0.17, 14, PI, PI), MUND, [0, 1.1, 0.5], [-0.1, 0, 0])] : [t(Kiste(0.2, 0.026, 0.03, 0.01), MUND, [0.02, 1.05, 0.5], [-0.1, 0, 0.1])];
const arm = q => modell(`alienarm:${q}:${wie(4)}`, b => b.matt(stab([0, 0, 0], [q * 0.42, 0.3, 0.1], 0.075, ANZUGE[wie(4)], 6), [-0.35, 0, 0.35].map(w => t(Kugel(0.06, 1), HAUT[wie(4)][1], [q * (0.47 + Math.cos(w) * 0.09), 0.36 + Math.sin(w * q) * 0.17, 0.12]))));
export function alien() {
  const g = new THREE.Group(), koerper = modell('alien' + wie(4), leib), mien = [0, 1, 2, 3].map(a => modell('alienmund:' + a, b => b.matt(mund(a)))), arme = [-1, 1].map(q => { const a = arm(q); a.position.set(q * 0.5, 0.68, 0.18); g.add(a); return a; }); g.add(koerper, ...mien);
  // froh: 0 bis 1, die Arme fliegen hoch
  return { g, stelle(T, { miene = 0, froh = 0, takt = 0 } = {}) { koerper.schritt(T + takt * 7); mien.forEach((m, i) => { m.visible = i === miene; }); arme.forEach((a, i) => { const q = i ? 1 : -1; a.rotation.z = q * (0.5 - froh * 1.0) + Math.sin(T * (froh > 0.3 ? 13 : 3) + takt + i * 2) * (0.12 + froh * 0.3); }); } };
}

// ---------- Untertassen ----------
// Rumpf aus Waffenstahl, jede Flotte hat ihre eigene Lichtfarbe: [oben, Rand, unten], Lampen
const STAHL = [[0x7a828e, 0x4a515c, 0x343a44], [0x8a7f74, 0x54483e, 0x3c342d], [0x6a7a7a, 0x3e4c4c, 0x2c3737], [0x74707f, 0x494455, 0x332f3e], [0x8c8f94, 0x3a3d42, 0x26282c]], LAMPEN = [0x6fe0ff, 0xffb04a, 0x8affa0, 0xff6a7a, 0xc8a0ff], lampe = () => LAMPEN[wie(5)];
const rumpf = (r, h, [oben, rand, unten], n = 22) => t(lathe([[0, -0.52 * h], [r * 0.42, -0.46 * h], [r * 0.8, -0.16 * h], [r, 0.02 * h], [r * 0.985, 0.16 * h], [r * 0.7, 0.36 * h], [r * 0.5, 0.52 * h], [r * 0.46, 0.3 * h], [0, 0.26 * h]], n), m => m.y > 0.17 * h ? oben : m.y > -0.08 * h ? rand : unten);
// Lampen laufen außen herum. Vom Glasdach steht nur die Rückwand, sonst sähe man die Aliens dahinter kaum
const lampen = (b, n, r, y, g) => b.dreht(c => c.licht(mal(n, i => { const a = i / n * 6.283; return t(Kugel(g, 1), i % 2 ? 0xffffff : lampe(), [Math.cos(a) * r, 0, Math.sin(a) * r]); })), [0, y, 0], (o, T) => { o.rotation.y = T * 0.9; });
const dach = (b, r, y) => { b.glas(t(new THREE.SphereGeometry(r, 12, 6, PI, PI, 0, PI / 2), 0xa8ecff, [0, y, 0], [0, 0, 0], [1, 1.35, 1])); b.glanz(t(new THREE.TorusGeometry(r, 0.055, 5, 16, PI), 0xffffff, [0, y, 0], [0, 0, 0], [1, 1.35, 1]), t(Reif(r, 0.06, 20), 0xffffff, [0, y, 0], [PI / 2, 0, 0])); };
const schuettle = (g, T, k) => { g.rotation.z = Math.sin(T * 41) * 0.03 * k; };
export function untertasse(art = 0) {
  const g = new THREE.Group(), kipp = new THREE.Group(), schiff = modell(`untertasse:${art}:${wie(5)}`, b => { b.glanz(rumpf(1.7, [1.15, 0.9, 1.3, 1.0, 0.8][wie(5)], STAHL[(wie(5) + art) % 5], [22, 8, 22, 6, 26][wie(5)])); b.licht(t(new THREE.TorusGeometry(1.7, 0.03, 4, 30), lampe(), [0, 0.03, 0], [PI / 2, 0, 0])); lampen(b, 8, 1.62, 0.12, 0.13); dach(b, 0.8, 0.52); b.licht(t(new THREE.CylinderGeometry(0.42, 0.5, 0.1, 12), SCHLEIM[2], [0, -0.6, 0])); }), a = alien(); a.g.scale.setScalar(0.74); a.g.position.set(0, 0.3, 0.12); kipp.add(schiff, a.g); kipp.rotation.x = 0.24; g.add(kipp);
  return { g, stelle(T, o = {}) { schiff.schritt(T); a.stelle(T, { takt: art * 3 + 1, ...o }); kipp.rotation.z = Math.sin(T * 1.6 + art * 2) * 0.08 + (o.neig ?? 0); schuettle(schiff, T, o.zittern ?? 0); } };
}
// Das Mutterschiff: zwei Stockwerke, drei Aliens an Bord, unten die Schleimkanone. rohr: Ort der Mündung im Schiff
export const MUENDUNG = V(0, -1.62, 0.3);
export function mutterschiff() {
  const g = new THREE.Group(), kipp = new THREE.Group(), schiff = modell('mutterschiff' + wie(5), b => {
    b.glanz(rumpf(3.0, [1.5, 1.2, 1.7, 1.35, 1.1][wie(5)], STAHL[wie(5)], [26, 10, 30, 8, 26][wie(5)]), mal(18, i => { const w = i / 18 * 6.283; return t(Kiste(0.34, 0.14 + 0.1 * los(i), 0.5 + 0.3 * los(i + 5), 0.03), STAHL[wie(5)][1 + i % 2], [Math.sin(w) * 2.35, 0.34, Math.cos(w) * 2.35], [0, w, 0]); }), t(lathe([[1.9, 0.42], [1.86, 0.72], [1.46, 0.98], [1.36, 0.74], [0, 0.7]], 22), STAHL[wie(5)][1]), t(Rohr(0.62, 0.8, 0.5, 12), 0x2c3038, [0, -0.92, 0.1]), t(Rohr(0.5, 0.42, 0.56, 12), 0x9aa2ac, [0, -1.3, 0.18], [-0.12, 0, 0]));
    b.glanz(t(Reif(0.52, 0.12, 16), SCHLEIM[1], [0, -1.52, 0.24], [PI / 2 - 0.12, 0, 0]), [-1, 1].map(q => t(Kugel(0.3, 1), SCHLEIM[0], [q * 0.95, -0.72, 0.42])), [-1, 1].map(q => stab([q * 0.95, -0.78, 0.42], [q * 0.46, -1.1, 0.24], 0.09, SCHLEIM[1], 6)));
    lampen(b, 12, 2.86, 0.18, 0.19); dach(b, 1.36, 0.94); b.matt([-1, 1].map(q => stab([q * 1.9, 0.5, -0.4], [q * 2.35, 1.5, -0.5], 0.05, 0x9aa2ac, 5))); b.licht(t(new THREE.TorusGeometry(3.0, 0.045, 4, 40), lampe(), [0, 0.03, 0], [PI / 2, 0, 0]), [-1, 1].map(q => t(Kugel(0.12, 1), lampe(), [q * 2.35, 1.56, -0.5])));
  }), crew = [[0, 0.62, 0.35, 1.0], [-1.12, 0.52, 0.5, 0.68], [1.12, 0.52, 0.5, 0.68]].map(([x, y, w, s], i) => { const a = alien(); a.g.position.set(x, y, w); a.g.scale.setScalar(s); kipp.add(a.g); a.takt = i * 2.3; return a; }), ball = schleimball(); kipp.add(schiff, ball); kipp.rotation.x = 0.2; g.add(kipp);
  // lade: 0 bis 1, so groß ist die Schleimkugel in der Mündung. mienen: eine Miene für alle oder je Alien eine
  return { g, kipp, stelle(T, { lade = 0, miene = 0, froh = 0, neig = 0, zittern = 0 } = {}) { schiff.schritt(T); crew.forEach((a, i) => { a.stelle(T, { miene: Array.isArray(miene) ? miene[i] : miene, froh, takt: a.takt }); a.g.position.y = (i ? 0.52 : 0.62) + Math.abs(Math.sin(T * 6 + i * 1.4)) * 0.22 * froh; }); kipp.rotation.z = Math.sin(T * 1.3) * 0.05 + neig; schuettle(schiff, T, zittern); ball.visible = lade > 0.02; if (ball.visible) { const s = 0.18 + 0.62 * lade; ball.position.copy(MUENDUNG); ball.position.y -= s * 0.72; ball.scale.set(s * (1 + 0.05 * Math.sin(T * 9)), s * (1 - 0.05 * Math.sin(T * 9)), s); } } };
}
// Die große Schleimkugel im Flug, dieselbe Form wie in der Mündung
export const schleimball = () => modell('schleimball', b => b.glanz(t(Kugel(1, 2), m => SCHLEIM[Math.floor(los(m.x * 7 + m.y * 3 + m.z * 11) * 2.4)], [0, 0, 0], [0, 0, 0], [1, 1, 1], 0.03), t(Kugel(0.3, 1), 0xf0ffd0, [-0.36, 0.46, 0.68])));
// Denkblase mit der Ente darin: Auf die haben sie es abgesehen
export const denkblase = () => { const g = new THREE.Group(), e = badeente(), blase = modell('denkblase', b => b.licht(t(new THREE.CylinderGeometry(1.5, 1.5, 0.08, 26), 0xffffff, [0, 0, 0], [PI / 2, 0, 0], [1.12, 1, 0.92]), [[-1.5, 1.2, 0.3], [-2.05, 1.62, 0.18]].map(([x, y, r]) => t(new THREE.CylinderGeometry(r, r, 0.08, 14), 0xffffff, [x, y, 0], [PI / 2, 0, 0])))); e.scale.setScalar(0.82); e.position.set(0, -0.98, 0.5); e.rotation.y = -0.6; g.add(blase, e); g.ente = e; return g; };

// ---------- Schleim und Schild ----------
const kugelform = () => form('kugel', () => t(Kugel(1, 1), 0xffffff, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0.05));
// Ein Klecks aus runden Tropfen, unten laufen drei Nasen herunter, oben links glänzt er
const klecksform = () => form('klecks', () => { const f = 0xdadada, rund = (x, y, r, c = f, z = 0) => t(new THREE.CircleGeometry(r, 14), c, [x, y, z]); return fuege([rund(0, 0, 0.62), ...[[0.55, 0.32, 0.27], [-0.5, 0.42, 0.24], [0.02, 0.66, 0.2], [-0.72, -0.08, 0.2], [0.74, -0.12, 0.17], [0.95, 0.42, 0.09], [-0.98, 0.3, 0.1], [0.35, 0.92, 0.08]].map(q => rund(...q)), ...[[-0.36, 0.95, 0.13], [0.08, 1.2, 0.16], [0.42, 0.85, 0.11]].flatMap(([x, l, r]) => [t(new THREE.PlaneGeometry(r * 1.7, l), f, [x, -l / 2, 0]), rund(x, -l, r)]), rund(-0.2, 0.26, 0.15, 0xffffff, 0.02), rund(-0.42, 0.08, 0.07, 0xffffff, 0.02)]); });
export const schleimkugeln = (n, matt) => new Herde([[kugelform(), matt, true]], n);
export const kleckse = n => new Herde([[klecksform(), LEUCHTET, true]], n);
// Schildfelder: Rahmen und Füllung getrennt, damit leere Plätze blass zu sehen sind. stell(i, Ort, Drehung, Größe, Rahmenfarbe, Füllfarbe)
export function schildfelder(n) {
  const rahmen = new Herde([[form('sechsrahmen', () => t(new THREE.RingGeometry(0.8, 0.97, 6), 0xffffff)), LEUCHTET, true]], n), platte = new Herde([[form('sechsplatte', () => t(new THREE.CircleGeometry(0.8, 6), 0xffffff)), SCHEIN, true]], n), g = new THREE.Group(); g.add(platte.g, rahmen.g);
  return { g, stell(i, ort, dreh, gross, rand, fuell) { rahmen.stell(i, ort, dreh, gross, rand); platte.stell(i, ort, dreh, gross, fuell); }, fertig(k) { rahmen.fertig(k); platte.fertig(k); } };
}
// Plätze im Schild: Bögen aus Sechsecken über der Ente. Ergebnis: [x, y, Winkel] in Bildpunkten, die äußeren zuerst, zuletzt die oben in der Mitte. Dort bleibt die Lücke, solange Leute fehlen
// gross: Halbmesser eines Felds. Bei drei und vier Reihen rücken sie enger zusammen, damit über dem Schild noch Platz für die Schiffe ist
export const SCHILDMITTE = [540, 1388];
export function schildplaetze(n) {
  let reihen = 1; while (reihen < 4 && [13, 28, 45, 64][reihen - 1] < n) reihen++; const l = [], [mx, my] = SCHILDMITTE, viele = reihen > 2, R0 = viele ? 236 : 262, weit = viele ? 46 : 56; for (let r = 0; r < reihen; r++) { const k = 13 + 2 * r, R = R0 + weit * r; for (let i = 0; i < k; i++) { const a = (i - (k - 1) / 2) / (k - 1) * 2.2; l.push([mx + Math.sin(a) * R, my - Math.cos(a) * R, a, r]); } }
  l.sort((a, b) => Math.abs(b[2]) - Math.abs(a[2]) || a[2] - b[2]); l.gross = viele ? 26 : 29; return l;
}
