// Alles, was ab Zeitalter 8 außerhalb des Planeten steht: wo die Träger sind (Ring, Mond, Inseln, Krone, Zwilling ...), wo die Bauten darauf sitzen
// und wie weit die Kamera dafür zurückgeht. Raum: Mitte des Planeten 0/0/0, Halbmesser 3, x nach rechts, y nach oben, +z zur Kamera. Er dreht sich nicht mit dem Planeten mit.
import { THREE, V, PI } from './bausteine.js';

const RAD = PI / 180;
// Neigung des Rings. amRing: Punkt in seiner Ebene, 0 Grad ist rechts, 90 vorne, 180 links
export const RINGNEIG = [0.3, 0, -0.3], RINGMITTE = 4.38; const NEIG = new THREE.Quaternion().setFromEuler(new THREE.Euler(...RINGNEIG));
export const amRing = (grad, r = RINGMITTE, hoch = 0) => V(Math.cos(grad * RAD) * r, hoch, Math.sin(grad * RAD) * r).applyQuaternion(NEIG).toArray();
export const MOND = { ort: [4.05, 3.5, -0.5], r: 1.05 }, KRONE_ORT = { ort: [0, 3.72, -0.3], gross: 0.62 }, ZWILLING = { ort: [4.85, 0.5, 0.5], r: 0.95 };
// Die Insel mit dem neuesten Denkmal: erst links oben. Ab Stufe 90 stehen dort die schwebenden Inseln, dann links unten. Ab Stufe 130 beginnt dort die Reihe der Bauten, dann rechts oben neben dem Mond
// inseln: Sind die schwebenden Inseln gerade zu sehen? Sonst bleibt der erste Platz frei
export const denkmalplatz = (alter, inseln = alter >= 9) => !inseln ? [-3.3, 2.5, -0.2] : alter < 13 ? [-4.7, -3.6, 0.6] : [3.0, 4.75, -1.4];

// Sechs Plätze in einer Reihe unter dem Planeten, von links nach rechts. Wer dort Platz macht, rückt nach hinten unter den Ring und wird kleiner
const UNTEN = [[-5.2, -4.6, 0.9], [-3.1, -4.75, 1.1], [-1.05, -4.85, 1.3], [1.05, -4.85, 1.3], [3.1, -4.75, 1.1], [5.2, -4.6, 0.9]], HINTER = [[-5.7, -3.2, -1.4], [-4.3, -3.5, -1.4], [-2.6, -3.6, -1.4], [-0.9, -3.7, -1.4], [0.9, -3.7, -1.4], [2.6, -3.6, -1.4], [4.3, -3.5, -1.4]];

// Die Bauten: ort, dreh (Bogenmaß) oder nach (die Hochachse zeigt dorthin), gier (Drehung um die eigene Hochachse), gross.
// staub: Hier steigt der Baustaub auf (Maße des Modells), daneben schwebt das Küken. blick: feste Mitte (Maße des Modells) und Abstand der Nahaufnahme, auch als Funktion der Ausbaustufe, sonst wird gemessen
// rundum: Der Bau umgibt den ganzen Planeten oder füllt den Himmel, die Kamera bleibt weit weg. hut: So steht er, solange der Planet einen Hut trägt.
// dann: Steht an diesem Platz schon etwas Neueres, zieht er um: [{ ab: Nummer des Zeitalters, in dem das Neuere dazukam, ort, gross }]. an: Dieser Träger muss dann auch zu sehen sein
export const AUSSEN = {
  Raumhafen: { an: 'ring', ort: amRing(14), dreh: RINGNEIG, gier: -0.25, gross: 0.78, dann: [{ ab: 11, ort: amRing(42), gross: 0.55 }] }, Satellitenkette: { ort: [0, 0, 0], gross: 1, staub: amRing(75, 4.6), rundum: true }, 'Mini-Alien': { an: 'ring', ort: amRing(72), dreh: RINGNEIG, gross: 0.72 }, Ringstation: { an: 'ring', ort: amRing(166), dreh: RINGNEIG, gier: 0.2, gross: 0.72 },
  Mondbasis: { an: 'mond', ort: MOND.ort, gross: MOND.r, staub: [0, 0.7, 0.8], blick: s => s < 7 ? [0.08, 0.45, 0, 12.5] : [0.08, 0.6, 0, 13] }, Mondaufzug: { an: 'mond', ort: [2.8, 1.02, 0.4], nach: MOND.ort, gross: 0.87 }, Sternwarte: { an: 'mond', ort: MOND.ort, gross: MOND.r, staub: [0.3, 1.1, 0.3] }, Riesenschirm: { an: 'mond', ort: MOND.ort, gross: MOND.r, staub: [-0.2, 1.2, 0.2] },
  'Schwebende Insel': { ort: [-4.6, 2.3, 0.9], gross: 0.62 }, Schloss: { ort: [-2.75, 4.35, -0.9], gross: 0.62 }, Drache: { ort: [-4.45, 4.2, 0.1], gross: 0.62 }, Sternenkraftwerk: { ort: [-3.3, 3.05, 0.9], gross: 0.55 },
  // 11 Sonnenkrone: über der Krone, links und rechts von ihr und rechts neben dem Planeten
  Sonnenthron: { an: 'krone', ort: [0, 4.55, -0.3], gross: 0.5, hut: { ort: [0, 3.2, 1.75] } }, Goldbrunnen: { an: 'krone', ort: [-1.55, 4.0, 0.3], gross: 0.5 }, Ehrentor: { an: 'krone', ort: [1.9, 4.2, -0.4], gross: 0.5 }, Sonnensegel: { ort: [4.6, 0.0, -0.2], gross: 0.72, dann: [{ ab: 11, ort: [-5.2, -1.6, 0.6], gross: 0.62 }, { ab: 13, ort: HINTER[1], gross: 0.45 }] },
  // 12 Zwillingswelt: auf dem Zwilling, zwischen den beiden Planeten und darunter
  Zwillingsdorf: { an: 'zwilling', ort: ZWILLING.ort, gross: ZWILLING.r, staub: [-0.1, 0.9, 0.5], blick: [0.05, 0.75, 0, 12.5] }, 'Sternenbrücke': { an: 'zwilling', ort: [3.44, 0.36, 0.36], gross: 0.58, blick: s => s < 6 ? [0, 0.7, 0.1, 6.5] : s < 9 ? [0, 1, 0.1, 7.2] : [0, 1.54, 0.1, 8.5] }, Rohrpost: { an: 'zwilling', ort: [3.5, -0.2, 1.15], gross: 0.6, blick: [0.05, 0.3, 0.1, 7.8] }, Riesenschaukel: { an: 'zwilling', ort: [4.9, -3.2, 0.6], gross: 0.7, blick: [0.05, 1.65, 0, 10.2], dann: [{ ab: 14, ort: [4.9, -2.34, 0.6], gross: 0.47 }] },
  // 13 Kristallplanet steht auf dem Boden. 14 Wolkenreich: links neben und unter dem Planeten
  Wolkenstadt: { ort: [-5.3, -1.7, 0.6], blick: s => s < 8 ? [0, 1.45, 0, 9.4] : [0, 1.62, 0, 10.2], gross: 0.66 }, Luftschiff: { ort: [-5.4, -0.1, 0.9], blick: [0, 1.26, 0, 7.8], gross: 0.6 }, Regenbogenrutsche: { ort: UNTEN[4], blick: s => s < 3 ? [0, 1.2, 0, 9.2] : s < 5 ? [0, 1.35, 0, 10] : s < 6 ? [0, 1.28, 0, 9.8] : s < 8 ? [0, 1.21, 0, 9.3] : [0, 1.47, 0, 10.8], gross: 0.75, dann: [{ ab: 18, ort: HINTER[5], gross: 0.45 }] }, 'Blitzfänger': { ort: UNTEN[1], blick: s => s < 3 ? [0, 0.95, 0, 8.5] : s < 5 ? [0, 1.1, 0, 9.2] : s < 9 ? [0, 1.36, 0, 10.2] : [0, 1.48, 0, 10.9], gross: 0.75, dann: [{ ab: 15, ort: HINTER[2], gross: 0.45 }] },
  // 15 Maschinenwelt: unten in einer Reihe
  Riesenzahnrad: { ort: UNTEN[0], gross: 0.75, blick: s => s < 3 ? [0, 0.55, 0, 8] : s < 5 ? [0.05, 0.95, 0, 8.6] : s < 8 ? [0.05, 1.2, 0, 9.6] : [0.05, 1.4, 0, 10.8], dann: [{ ab: 18, ort: HINTER[0], gross: 0.45 }] }, Dampfmaschine: { ort: UNTEN[2], gross: 0.75, blick: s => s < 3 ? [0, 0.8, 0, 8.4] : s < 7 ? [0.1, 1.1, 0, 9.4] : s < 10 ? [0.05, 1.45, 0, 11] : [0.05, 1.5, 0, 11.5], dann: [{ ab: 18, ort: HINTER[3], gross: 0.45 }] }, Roboterwerkstatt: { ort: UNTEN[3], gross: 0.75, blick: s => s < 4 ? [0, 0.62, 0, 8.2] : s < 9 ? [0, 0.72, 0, 8.8] : [0, 1.1, 0, 10], dann: [{ ab: 17, ort: HINTER[4], gross: 0.45 }] }, Murmelbahn: { ort: UNTEN[5], gross: 0.75, blick: s => s < 2 ? [0, 0.35, 0, 7.6] : s < 4 ? [0, 0.65, 0, 8.4] : s < 7 ? [0, 1.0, 0, 9.2] : s < 9 ? [0, 1.2, 0, 10] : [-0.2, 1.3, 0, 10.8], dann: [{ ab: 19, ort: HINTER[6], gross: 0.45 }] },
  // 16 Kometenplanet: hinten am Planeten, hinter allem, oben links auf dem Planeten und unten
  'Riesendüse': { ort: [1.95, -2.1, -0.75], nach: [5.2, -5.6, -2.0], gross: 0.8, staub: [0.6, 1.4, 0.4], allein: true, blick: s => [-0.2, s < 3 ? 0.5 : s < 6 ? 0.9 : 1.2, 0, s < 3 ? 10 : s < 6 ? 12 : 13.5] }, Kometenschweif: { ort: [0, 0, 0], gross: 1, rundum: true, staub: [3.4, -2.6, -2] }, Steuerhaus: { ort: [-2.05, 3.1, 1.3], gross: 0.42, blick: s => s < 9 ? [0.05, s < 2 ? 1.2 : 1.75, 0, s < 2 ? 6.4 : 7] : [0, 2.8, 0, 8.6] }, Sternenanker: { ort: UNTEN[1], gross: 0.75, blick: s => [0.1, [2.3, 2.7, 2.6, 2.9, 2.5, 2.9, 2.6, 2.4, 2.5, 2.5][s - 1], 0, s < 3 ? 9.2 : s < 6 ? 10.4 : 11.2], dann: [{ ab: 19, ort: [-1.0, -4.0, -1.7], gross: 0.45 }] },
  // 17 Zauberplanet steht auf dem Boden. 18 Sonnensystem: weit hinten, links außen und unten in der Mitte
  'Eigene Sonne': { ort: [-6.6, 4.4, -9], gross: 1, staub: [0.3, -1.5, 1.2], blick: s => [s < 8 ? 0.1 : s < 10 ? 0.5 : -0.2, [0.6, 0.85, 1.25, 1.35, 1.3, 1.45, 1.45, 2, 2.4, 2.4][s - 1], 0, [6.8, 8.5, 10.5, 11.5, 14, 15, 15, 24, 25, 26][s - 1]] }, Feuermond: { ort: [-6.25, 1.05, -0.6], gross: 0.62, staub: [-0.85, -0.2, -0.2], blick: s => [0, s < 3 ? 0.46 : 1.1, 0, s < 3 ? 7 : s < 8 ? 8.6 : 9.6] }, Gasriese: { ort: [7.5, 1.3, -9], gross: 1, blick: s => [s < 9 ? 0 : s < 10 ? -0.6 : -1.9, s < 9 ? 0.75 : s < 10 ? 2.6 : 3.3, 0, s < 3 ? 8.6 : s < 5 ? 10.5 : s < 9 ? 12.5 : 27] },
  Planetenkarussell: { ort: UNTEN[3], gross: 0.75, blick: s => s < 2 ? [0, 1, 0, 8.6] : s < 7 ? [0, 1.35, 0, 9.6] : [0, 1.75, 0, 11.4] },
  // 19 Sternenreich
  Sternbild: { ort: [0, 0, 0], gross: 1, rundum: true, staub: [-4.7, 4.9, -3] }, Nebelgarten: { ort: UNTEN[0], gross: 0.75, blick: s => s < 3 ? [0, 0.7, 0, 8.4] : [0, 1.6, 0, 10.8] }, Sternenfabrik: { ort: UNTEN[4], gross: 0.75, blick: s => s < 8 ? [0, 1.15, 0, 9.4] : s < 9 ? [0, 1.4, 0, 10] : [0, 1.6, 0, 10.8] }, Zeitmaschine: { ort: UNTEN[2], gross: 0.75, blick: s => s < 2 ? [0, 1.5, 0, 10.6] : s < 6 ? [0, 1.3, 0, 9.8] : s < 7 ? [0, 1.7, 0, 11] : [0, 1.85, 0, 11.5] },
  // 20 Galaxie
  Spiralarme: { ort: [0, 0, 0], gross: 1, rundum: true, staub: amRing(60, 5.4) }, Weltentor: { ort: UNTEN[5], gross: 0.75, blick: s => s < 2 ? [-0.15, 1.45, 0, 8.6] : s < 3 ? [-0.15, 1.95, 0, 9] : s < 8 ? [-0.3, 2.15, 0, 10.4] : [0, 2.05, 0, 11.8] }, Himmelsuhr: { ort: [0, 0, 0], gross: 1, rundum: true, staub: [0, 5.4, -3] }, Urknallkanone: { ort: UNTEN[1], gross: 0.75, blick: s => s < 2 ? [0.4, 1.7, 0, 9.6] : s < 6 ? [0.6, 2.3, 0, 11] : [0.5, 2.75, 0, 12.6] },
};
export const istAussen = name => !!AUSSEN[name], INSELN = new Set(['Schwebende Insel', 'Schloss', 'Drache', 'Sternenkraftwerk']);          // INSELN: schweben links oben auf eigenen Inseln
const lagen = new Map(), m4 = new THREE.Matrix4();
// Welcher seiner Plätze gerade gilt. stand: { alter, hut, wahl } vom Planeten. wahl (aus schaufenster.js): der wievielte Platz, 0 ist der vorderste. Ohne wahl entscheidet das Zeitalter
const platzwahl = (name, { alter = 0, hut = false, wahl = null } = {}) => { const a = AUSSEN[name]; if (hut && a.hut) return ['hut', a.hut]; const d = wahl && name in wahl ? a.dann?.[wahl[name] - 1] : a.dann?.findLast(x => alter >= x.ab); return d ? [d.ab, d] : ['', null]; };
// { ort, q, gross, oben, m, staub } eines Baus außerhalb, als fertige Vektoren im Raum neben dem Planeten
export function aussenlage(name, stand) {
  const [wo, anders] = platzwahl(name, stand), schluessel = name + wo; let x = lagen.get(schluessel); if (x) return x; const { ort, dreh = [0, 0, 0], gier = 0, gross = 1, nach, staub = [0, 0.3, 0.2] } = { ...AUSSEN[name], ...anders }, o = V(...ort), q = new THREE.Quaternion();
  if (nach) { const y = V(...nach).sub(o).normalize(), z = V(0, 0.25, 1); z.addScaledVector(y, -y.dot(z)).normalize(); q.setFromRotationMatrix(m4.makeBasis(V(0, 0, 0).crossVectors(y, z), y, z)); } else q.setFromEuler(new THREE.Euler(...dreh));
  if (gier) q.multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), gier)); const m = new THREE.Matrix4().compose(o, q, V(gross, gross, gross));
  x = { ort: o, q, gross, oben: V(0, 1, 0).applyQuaternion(q), m, staub: V(...staub).applyMatrix4(m), wo }; lagen.set(schluessel, x); return x;
}
// Als [Länge, Breite] in Grad: in welcher Richtung vom Planeten aus der Bau steht
export const aussenplatz = (name, stand) => { const p = aussenlage(name, stand).staub; return [Math.atan2(p.x, p.z) / RAD, Math.asin(p.y / (p.length() || 1)) / RAD]; };

// ---------- Ab wann es welchen Träger gibt. Welche davon zu sehen sind, entscheidet schaufenster.js ----------
export const TRAEGER = { ring: 7, mond: 8, inseln: 9, krone: 10, zwilling: 11, wolken: 13, raeder: 14, schweif: 15, sonne: 17, nebel: 18, spirale: 19 };
export const alterVon = bild => !bild ? 0 : bild.stufe >= 200 ? 20 : bild.alter ?? 0;
