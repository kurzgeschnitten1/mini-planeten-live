// Das Riesenfernrohr, an dem alle zusammen bauen. Zehn Stücke, jedes für sich, damit es heranfliegen und einrasten kann (ereignisse.js, „Fernrohr“).
// Nullpunkt: Mitte des Felsens, y = 0 ist seine Oberseite. Rund 6 breit, der Fels reicht bis -2, das fertige Rohr bis 6. Das Rohr zeigt nach +z des Drehtellers.
// Namen der Stücke: daten/spielplan.json, fernrohr.schritte
import { THREE, V, t, Kugel, Rohr, Kegel, Kiste, Reif, Dreh, bewege, huhn, kuekenKlein, PI } from './bausteine.js';
import { modell } from './ereignisdinge.js';
import { mal } from './figuren.js';
import { offen, kappe, rohrform, scheibe, stab } from './bauten/hilfe.js';
import { AN } from './bausatz.js';

const CREME = 0xfff0d2, WEISS = 0xf7f8ff, GOLD = 0xffc928, TUERKIS = 0x1fb8ac, ORANGE = 0xff7a2f, NACHT = 0x2a2560, ROT = 0xe8344e, KRAN = 0xffb81f, HOLZ = 0xb9773f, STEIN = [0xe9c9a4, 0xc99a7c, 0xa8748a, 0x7f5a96];
export const TELLER = 2.32, LAGER = 1.42, SCHRITTE = 10;                                       // Höhe des Drehtellers, darüber die Achse des Rohrs
const LINSE = 3.3, WEIT = 1.5;                                                                 // so weit vorn sitzt die Linse, so groß ist sie
const rohr = (a, b, von, bis, farbe, n = 16) => t(offen(b, a, bis - von, n), farbe, [0, 0, (von + bis) / 2], [PI / 2, 0, 0]), ring = (r, d, z, farbe = GOLD, n = 22) => t(Reif(r, d, n), farbe, [0, 0, z]);
const helm = f => [t(kappe(0.62, 1.5, 9, 3), f, [0, 1.72, 0.06], [-PI / 2, 0, 0]), t(Rohr(0.72, 0.72, 0.07, 11), f, [0, 1.76, 0.12])];

// Jedes Stück: [wo es hängt, wie es gebaut wird]. fest: am Fels. dreh: dreht sich mit dem Teller. nick: kippt mit dem Rohr
const STUECKE = [
  [['fest', b => {                                                                             // 1 Fels, davor zwei Küken mit Bauhelm
    b.matt(t(Dreh([[0, -2.15], [0.9, -2.0], [1.9, -1.55], [2.75, -0.95], [3.0, -0.34], [2.6, -0.04], [1.5, 0.04], [0, 0.02]], 11), m => m.y > -0.2 ? STEIN[0] : m.y > -0.8 ? STEIN[1] : m.y > -1.5 ? STEIN[2] : STEIN[3], [0, 0, 0], [0, 0, 0], [1, 1, 0.82], 0.05),
      t(Kugel(0.62, 1), STEIN[1], [-2.75, -0.55, 0.9], [0.4, 0.3, 0], [1, 0.8, 1], 0.05), t(Kugel(0.5, 1), STEIN[1], [2.7, -0.7, 0.7], [0, 1, 0], [1, 0.8, 1], 0.05), t(Kugel(0.42, 0), STEIN[2], [1.1, -1.9, 0.7]), [[-1.3, 1.45, 0.34], [2.0, 1.0, 0.26], [0.5, 1.85, 0.2]].map(([x, z, r]) => [t(Reif(r, 0.07, 12), STEIN[1], [x, 0.03, z], [PI / 2, 0, 0]), t(scheibe(r, 10), STEIN[3], [x, 0.05, z], [-PI / 2, 0, 0])]),
      t(Kiste(0.62, 0.5, 0.56, 0.05), HOLZ, [2.05, 0.24, 0.2], [0, 0.3, 0]), t(Kiste(0.66, 0.08, 0.1, 0.02), 0x8a5530, [2.05, 0.24, 0.5], [0, 0.3, 0]), t(Kiste(0.46, 0.4, 0.44, 0.05), 0xd08f52, [2.12, 0.68, 0.16], [0, -0.2, 0]));
    b.dreht(c => c.matt(bewege([...kuekenKlein(0.9), ...helm(GOLD)], [0, 0, 0], [0, 0, 0], 0.46), stab([0.3, 0.42, 0.22], [0.5, 0.78, 0.42], 0.035, HOLZ, 4), t(Kiste(0.13, 0.13, 0.26, 0.02), 0x8b93b4, [0.52, 0.82, 0.44], [0.3, 0.4, 0])), [0.55, 0.02, 1.75], (o, T) => { const h = Math.max(0, Math.sin(T * 5)); o.position.y = 0.02 + h * 0.1; o.rotation.set(-h * 0.2, 0.35, 0); });
    b.dreht(c => c.matt(bewege([...kuekenKlein(1.5), ...helm(ORANGE)], [0, 0, 0], [0, 0, 0], 0.4)), [-1.95, 0.02, 1.35], (o, T) => { o.position.y = 0.02 + Math.abs(Math.sin(T * 2.6)) * 0.13; o.rotation.set(0, Math.sin(T * 0.9) * 0.6, Math.sin(T * 2.6) * 0.07); });
  }], ['kran', b => {
    b.matt(t(Kiste(0.86, 0.26, 0.8, 0.05), 0x8b93b4, [0, 0.1, 0]), [-1, 1].flatMap(x => [-1, 1].map(z => t(Kiste(0.09, 4.9, 0.09, 0.02), KRAN, [x * 0.2, 2.6, z * 0.2]))), mal(7, i => t(Kiste(0.44, 0.07, 0.44, 0.02), 0xe79a12, [0, 0.55 + i * 0.68, 0])), t(Kiste(0.62, 0.56, 0.6, 0.08), TUERKIS, [0, 5.2, 0.1]), t(Kiste(0.44, 0.28, 0.04, 0.02), 0xbdf0ff, [0, 5.24, 0.42]));
    b.dreht(c => { c.matt(t(Kiste(3.7, 0.2, 0.24, 0.04), KRAN, [1.15, 0, 0]), t(Kiste(3.3, 0.08, 0.1, 0.02), 0xe79a12, [1.1, 0.36, 0]), mal(7, i => t(Kiste(0.08, 0.36, 0.08, 0.02), 0xe79a12, [-0.4 + i * 0.52, 0.18, 0], [0, 0, i % 2 ? 0.7 : -0.7])), t(Kiste(0.6, 0.62, 0.5, 0.06), 0x6d6199, [-0.9, -0.12, 0]), stab([2.55, 0, 0], [2.55, -1.0, 0], 0.03, NACHT, 4), t(Kiste(0.2, 0.2, 0.16, 0.03), ROT, [2.55, -1.06, 0]), t(Reif(0.12, 0.045, 8, 4.4), GOLD, [2.55, -1.28, 0], [0, 0, -2.4])); c.licht(t(Kugel(0.11, 1), 0xff5a5a, [2.98, 0.18, 0])); }, [0, 5.62, 0], (o, T) => { o.rotation.y = 0.2 + Math.sin(T * 0.45) * 0.32; });
  }]],
  [['fest', b => {                                                                             // 2 drei dicke Beine
    b.matt([0.52, 2.62, 4.72].map(a => { const x = Math.cos(a), z = Math.sin(a) * 0.86; return [stab([x * 1.62, 0.12, z * 1.62], [x * 0.42, 2.02, z * 0.42], 0.33, CREME, 9, 0.25), t(Rohr(0.42, 0.5, 0.26, 9), ORANGE, [x * 1.66, 0.12, z * 1.66]), stab([x * 1.2, 0.79, z * 1.2], [x * 1.06, 1.0, z * 1.06], 0.35, TUERKIS, 9, 0.33)]; }), t(Rohr(0.74, 0.62, 0.34, 12), ORANGE, [0, 2.0, 0]), t(Rohr(0.16, 0.16, 1.7, 7), 0x8b93b4, [0, 1.1, 0]));
  }]],
  [['dreh', b => {                                                                             // 3 Drehteller mit Zahnrad und Gabel
    b.glanz(t(Rohr(1.16, 1.16, 0.26, 20), GOLD, [0, 0.02, 0]), mal(14, i => { const a = i / 14 * 6.283; return t(Kiste(0.26, 0.24, 0.24, 0.03), GOLD, [Math.cos(a) * 1.24, 0.02, Math.sin(a) * 1.24], [0, -a, 0]); })); b.matt(t(Rohr(0.92, 0.98, 0.16, 16), NACHT, [0, 0.22, 0]), t(Kiste(2.5, 0.24, 0.8, 0.06), TUERKIS, [0, 0.36, 0]), [-1, 1].map(s => [t(Kiste(0.28, 1.34, 0.66, 0.08), TUERKIS, [s * 1.14, 0.94, 0]), t(Rohr(0.36, 0.36, 0.32, 12), ORANGE, [s * 1.16, LAGER, 0], [0, 0, PI / 2])]));
  }], ['fest', b => { b.dreht(c => c.glanz(t(Rohr(0.42, 0.42, 0.22, 12), 0xe79a12), mal(8, i => { const a = i / 8 * 6.283; return t(Kiste(0.2, 0.2, 0.17, 0.03), 0xe79a12, [Math.cos(a) * 0.47, 0, Math.sin(a) * 0.47], [0, -a, 0]); })), [1.42, 2.34, 0.95], (o, T) => { o.rotation.y = T * 1.1; }); b.matt(stab([1.42, 0, 0.95], [1.42, 2.3, 0.95], 0.09, 0x8b93b4, 6)); }]],
  [['nick', b => { b.matt(rohr(0.58, 0.8, -2.0, 0.15, CREME), t(scheibe(0.58, 16), 0xe9d7b0, [0, 0, -2.0], [0, PI, 0]), rohr(0.83, 0.83, -0.42, 0.05, TUERKIS), rohr(0.26, 0.24, -2.42, -1.95, NACHT, 11), ring(0.3, 0.09, -2.44, ORANGE, 14)); }]],   // 4 hinteres Rohr mit Guckloch
  [['nick', b => { b.matt(rohr(0.86, 1.02, 0.1, 2.75, WEISS), rohr(1.0, 1.02, 1.75, 2.15, ORANGE), rohr(0.92, 0.94, 0.75, 0.95, TUERKIS), t(scheibe(1.0, 16), NACHT, [0, 0, 2.68])); }]],                                                  // 5 vorderes Rohr
  [['nick', b => { b.glanz(ring(0.92, 0.13, 0.12), ring(1.0, 0.12, 1.42), ring(1.05, 0.15, 2.75), ring(0.6, 0.1, -1.98)); }]],                                                                                                                // 6 goldene Ringe
  [['dreh', b => {                                                                             // 7 Leiter auf Rollen und Sitz fürs Huhn
    b.matt(stab([0, 0.3, -0.7], [0, -0.55, -2.55], 0.11, 0x8b93b4, 7), t(Rohr(0.56, 0.5, 0.2, 12), ROT, [0, -0.36, -2.62]), t(Rohr(0.6, 0.6, 0.1, 12), GOLD, [0, -0.5, -2.62]), t(Kiste(0.95, 0.72, 0.14, 0.07), ROT, [0, 0.02, -3.12], [0.12, 0, 0]));
    b.matt([-0.3, 0.3].map(x => stab([x, -0.42, -3.0], [x, -2.12, -3.42], 0.055, HOLZ, 5)), mal(5, i => stab([-0.3, -0.72 - i * 0.3, -3.075 - i * 0.074], [0.3, -0.72 - i * 0.3, -3.075 - i * 0.074], 0.045, 0xe0a568, 4)), [-0.34, 0.34].map(x => t(Rohr(0.17, 0.17, 0.09, 9), ORANGE, [x, -2.16, -3.44], [0, 0, PI / 2])));
  }]],
  [['nick', b => {                                                                             // 8 Sucher mit Fähnchen
    b.matt(t(offen(0.27, 0.22, 1.5, 10), ORANGE, [0, 1.36, 0.35], [PI / 2, 0, 0]), t(offen(0.34, 0.3, 0.26, 10), WEISS, [0, 1.36, 1.16], [PI / 2, 0, 0]), t(scheibe(0.28, 10), NACHT, [0, 1.36, 1.22]), [-0.1, 0.85].map(z => t(Kiste(0.14, 0.5, 0.14, 0.03), TUERKIS, [0, 1.06, z])), stab([0, 1.0, 2.62], [0, 1.95, 2.62], 0.045, HOLZ, 5), t(rohrform([[0, 1.9, 2.62], [0, 1.66, 1.7], [0, 1.62, 0.6], [0, 1.52, -0.5], [0, 0.72, -1.9]], 0.025, 12, 4), 0x8a5530));
    b.dreht(c => c.matt(mal(9, i => { const u = (i + 0.5) / 9, z = 2.62 - u * 4.5, y = 1.86 - 0.36 * Math.sin(Math.min(1, u * 1.5) * PI / 2) - Math.max(0, u - 0.66) * 1.9; return t(new THREE.ConeGeometry(0.17, 0.34, 3, 1).scale(0.35, 1, 1), [0xff4fb0, 0x35d6ff, GOLD, 0x7bff9a, ORANGE][i % 5], [0, y - 0.18, z], [PI, 0, 0]); })), [0, 0, 0], (o, T) => { o.position.x = Math.sin(T * 3) * 0.02; });
  }]],
  [['nick', b => { for (const h of [0, 1]) b.dreht(c => c.licht(mal(17, i => { const k = i * 2 + h, u = k / 33, a = u * 6.283 * 4.5, r = 0.72 + 0.46 * Math.min(1, u * 1.35); return t(Kugel(0.105, 0), [0xffe27a, 0xff9bd2, 0x9fe8ff, 0xffb35c][k % 4], [Math.cos(a) * r, Math.sin(a) * r, -1.8 + u * 4.3]); })), [0, 0, 0], (o, T) => { const u = 1 + 0.03 * Math.sin(T * 4 + h * PI); o.scale.set(u, u, 1); }); }],   // 9 Lichterkette
    ['nick', b => { b.matt(t(rohrform(mal(40, i => { const u = i / 39, a = u * 6.283 * 4.5, r = 0.72 + 0.46 * Math.min(1, u * 1.35); return [[Math.cos(a) * r, Math.sin(a) * r, -1.8 + u * 4.3]]; }), 0.028, 78, 3), 0x3a2f6a)); }], ['fest', b => { b.licht([0.52, 2.62, 4.72].flatMap((a, j) => mal(4, i => { const u = 0.15 + i * 0.22, r = 1.62 - u * 1.2, x = Math.cos(a) * r, z = Math.sin(a) * 0.86 * r, n = 0.34; return t(Kugel(0.1, 0), [0xffe27a, 0xff9bd2, 0x9fe8ff][(i + j) % 3], [x + Math.cos(a) * n * 0.6, 0.12 + u * 1.9 + n * 0.7, z + (z >= 0 ? n * 0.6 : 0)]); }))); }]],
  [['nick', b => {                                                                             // 10 Linse, groß wie ein Haus
    b.matt(rohr(1.02, WEIT, 2.7, LINSE, TUERKIS, 20)); b.glanz(ring(WEIT, 0.19, LINSE, GOLD, 26)); b.licht(t(kappe(2.45, 0.612, 22, 5), m => { const d = Math.hypot(m.x + 0.55, m.y - 0.6); return d < 0.55 ? 0xe6fbff : d < 0.95 ? 0xb8efff : d < 1.4 ? 0x86dcff : d < 1.85 ? 0x5ec2ff : 0x3f9df0; }, [0, 0, LINSE - 2.02]));
    b.licht(t(rohrform([[-1.0, 0.16, 0], [-0.84, 0.64, 0], [-0.42, 0.96, 0]], 0.08, 7, 4), 0xffffff, [0, 0, LINSE + 0.24]), t(Kugel(0.1, 1), 0xffffff, [-0.1, 1.04, LINSE + 0.22])); b.dreht(c => c.licht(mal(4, i => t(Kegel(0.13, 0.75, 4), 0xffffff, [Math.cos(i * PI / 2) * 0.36, Math.sin(i * PI / 2) * 0.36, 0], [0, 0, i * PI / 2 - PI / 2], [1, 1, 0.4])), t(Kugel(0.17, 0), 0xffffff)), [0.62, -0.45, LINSE + 0.36], (o, T) => { const u = Math.max(0, Math.sin(T * 1.7)); o.scale.setScalar(0.25 + u * 0.85); o.rotation.z = T * 0.6; });
  }]],
];
const MITTEN = [null, ['fest', [0, 0.1, 0]], ['fest', [0, 2.1, 0]], ['dreh', [0, 1.2, 0]], ['nick', [0, 0.75, -1.0]], ['nick', [0, 1.0, 1.5]], ['nick', [0, 1.05, 1.42]], ['dreh', [0, 0.1, -2.7]], ['nick', [0, 1.6, 0.9]], ['nick', [0, 1.1, 0.6]], ['nick', [0, 1.4, 3.1]]], q0 = new THREE.Quaternion(), v0 = V(0, 0, 0);
const sitzt = zu => modell('fernrohr:huhn:' + zu, b => b.matt(eckig(huhn({ zu, offen: !zu })))), eckig = m => { const g = m.geometry; m.geometry = null; return g; };

// Ein Fernrohr mit allen Stücken bis schritt. neu: Dieses Stück lässt sich mit bring() bewegen
export function fernrohr({ schritt = SCHRITTE, huhnDa = schritt >= 7, kran = schritt < SCHRITTE } = {}) {
  const g = new THREE.Group(), dreh = new THREE.Group(), nick = new THREE.Group(), laeufe = [], stuecke = []; dreh.position.y = TELLER; nick.position.y = LAGER; dreh.add(nick); g.add(dreh);
  STUECKE.slice(0, schritt).forEach((teile, i) => { stuecke[i + 1] = teile.filter(([wo]) => wo !== 'kran' || kran).map(([wo, bau], k) => { const x = modell(`fernrohr:${i + 1}:${k}`, bau), h = new THREE.Group(); h.add(x); laeufe.push(T => x.schritt(T)); if (wo === 'kran') h.position.set(-2.05, 0, -1.25); ({ dreh, nick })[wo]?.add(h) ?? g.add(h); h.userData.ort = h.position.clone(); return h; }); });
  const h = huhnDa ? [false, true].map(sitzt) : [], vogel = new THREE.Group(); if (huhnDa) { vogel.add(...h); vogel.scale.setScalar(0.5); vogel.position.set(0, 0.44, -2.62); dreh.add(vogel); }
  const o = { g, dreh, nick, vogel, stuecke, schritt,
    // gier: 0 schaut zur Kamera, PI / 2 nach rechts. hoch: Winkel nach oben. guckt: Das Huhn hat das Auge am Guckloch
    stelle(T, { gier = PI / 2, hoch = 0.5, guckt = false, huepf = 0 } = {}) { for (const f of laeufe) f(AN + T); dreh.rotation.y = gier; nick.rotation.x = -hoch; if (!huhnDa) return; h[0].visible = !guckt; h[1].visible = guckt; vogel.position.y = 0.44 + Math.abs(Math.sin(T * 7)) * 0.3 * huepf + Math.sin(T * 2.4) * 0.015; vogel.rotation.set(guckt ? 0.05 : -0.08, guckt ? 0 : -0.75 + Math.sin(T * 0.9) * 0.35, Math.sin(T * 1.7) * 0.05); },
    // Verschiebt ein Stück aus seiner Lage: weg im Raum des ganzen Fernrohrs, egal woran das Stück hängt. gross: Größe
    bring(i, weg, gross = 1) { for (const x of stuecke[i] ?? []) { q0.identity(); if (x.parent !== g) { q0.copy(dreh.quaternion); if (x.parent === nick) q0.multiply(nick.quaternion); q0.invert(); } x.position.copy(x.userData.ort).add(v0.copy(weg).applyQuaternion(q0)); x.scale.setScalar(Math.max(0.001, gross)); } },
    // Mitte eines Stücks im Raum des Fernrohrs, dort hängen die Seile
    mitte(i, aus = V(0, 0, 0)) { const [wo, ort] = MITTEN[i]; aus.set(...ort); if (wo === 'nick') aus.applyQuaternion(nick.quaternion).add(nick.position); if (wo !== 'fest') aus.applyQuaternion(dreh.quaternion).add(dreh.position); return aus; },
    // Mitte der Linse im Raum
    linse(aus = V(0, 0, 0)) { nick.updateWorldMatrix(true, false); return nick.localToWorld(aus.set(0, 0, LINSE)); },
  }; return o;
}
export const LINSENGROESSE = WEIT;
