// Fährt die Kamera an einen Bau heran, ducken sich die Nachbarn, die davor stehen. Hier steht, wie groß ein Bau ist und wer im Weg ist.
import { THREE, V, PI } from './bausteine.js';
import { AN, STOFFE, Vorrat } from './bausatz.js';
import { R } from './boden.js';
import { bausatz } from './bauten.js';
import { dingsatz } from './dinge.js';
import { AUSSEN, aussenlage, istAussen } from './aussen.js';

const RAD = PI / 180, masse = new Map(), a = V(0, 0, 0), b = V(0, 0, 0), c = V(0, 0, 0), KORN = 0.13;
// Ein Bau, so wie er beim Ankommen der Kamera steht: seine Höhe und seine Oberfläche als grobe Körner (punkte: x, y, z hintereinander). Licht und Glas zählen nicht, sie verdecken kaum etwas. Am Boden zählt erst, was über der Erde ist, außerhalb des Planeten alles
export function umfang(name, stufe) {
  const k = `${name}:${stufe}`; let u = masse.get(k); if (u) return u; const l = [], g = bausatz(name, stufe).objekt(l), da = new Set(), punkte = [], schwebt = istAussen(name); for (const f of l) f(AN); g.updateMatrixWorld(true); let hoch = 0;
  const nimm = kornIn(da, punkte), korn = (x, y, z) => { if (y < 0.05 && !schwebt) return; if (y > hoch) hoch = y; nimm(x, y, z); };
  g.traverseVisible(o => {
    if (o.isMesh && (o.material === STOFFE.matt || o.material === STOFFE.glanz)) koernen(o.geometry, o.matrixWorld, korn);
  });
  u = { hoch: Math.min(3.2, Math.max(0.3, hoch)), punkte }; masse.set(k, u); return u;
}
// Merkt sich jedes Korn nur einmal. da: was es schon gibt, l: bekommt x, y, z hintereinander
const kornIn = (da, l) => (x, y, z) => { const X = Math.round(x / KORN), Y = Math.round(y / KORN), Z = Math.round(z / KORN), s = (X + 64) * 16384 + (Y + 64) * 128 + Z + 64; if (!da.has(s)) { da.add(s); l.push(X * KORN, Y * KORN, Z * KORN); } };
// Zerlegt eine Form in Körner, auch große Flächen werden dicht genug belegt. korn(x, y, z): bekommt jedes
function koernen(form, m, korn) {
  const p = form.attributes.position; for (let i = 0; i + 2 < p.count; i += 3) { a.fromBufferAttribute(p, i).applyMatrix4(m); b.fromBufferAttribute(p, i + 1).applyMatrix4(m); c.fromBufferAttribute(p, i + 2).applyMatrix4(m); const n = Math.min(12, Math.ceil(Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) / (KORN * 1.6))); if (n < 2) { korn((a.x + b.x + c.x) / 3, (a.y + b.y + c.y) / 3, (a.z + b.z + c.z) / 3); continue; } for (let q = 0; q <= n; q++) for (let r = 0; r <= n - q; r++) { const u = q / n, v = r / n, w = 1 - u - v; korn(a.x * w + b.x * u + c.x * v, a.y * w + b.y * u + c.y * v, a.z * w + b.z * u + c.z * v); } }
}
// Die Rakete ist als schlanke Säule genau genug
const SAEULE = { hoch: 2.4, punkte: Array.from({ length: 17 * 9 }, (_, i) => [((i % 3) - 1) * 0.28, 0.1 + Math.floor(i / 9) * 0.14, (Math.floor(i / 3) % 3 - 1) * 0.28]).flat() };
const BLICK = V(0.2, 5.05, 20.2).normalize(), RECHTS = V(0, 1, 0).cross(BLICK).normalize(), HOCH = BLICK.clone().cross(RECHTS), dreh = new THREE.Matrix4(), hilf = new THREE.Matrix4(), p = V(0, 0, 0), ka = V(0, 0, 0);
// Rahmt einen Bau ein, gerechnet in Zeilen des Streambilds: Das Namensschild reicht bis 885, ab etwa 1260 liegt links der Chat. Oben darf fast nichts hinter das Schild (nur Rauch und Fahnenspitzen),
// Kleines steht in der Mitte dazwischen, Hohes gleich unter dem Schild, und was zu hoch ist, sieht man von weiter weg. m: Lage des Baus, mitte (wird verschoben) und weit: Punkt, auf den die Kamera schaut, und ihr Abstand
const OBEN = 895, MITTE = 1072, UNTEN = 1400;
function rahme(punkte, m, mitte, weit) {
  if (punkte.length < 60) return weit; const l = new Float32Array(punkte.length / 3);
  for (let runde = 0; runde < 4; runde++) {
    ka.copy(mitte).add(V(-0.02 * weit, -0.087 * weit, 0)).addScaledVector(BLICK, weit); for (let i = 0; i < l.length; i++) { p.set(punkte[i * 3], punkte[i * 3 + 1], punkte[i * 3 + 2]).applyMatrix4(m).sub(ka); l[i] = 1248 - p.dot(HOCH) / Math.max(0.5, -p.dot(BLICK)) * 2508; }
    l.sort(); const o = l[Math.floor(l.length * 0.005)], u = l[Math.floor(l.length * 0.985)], h = u - o; if (h > UNTEN - OBEN + 4) { weit *= h / (UNTEN - OBEN); continue; }
    const d = Math.max(OBEN + h / 2, MITTE) - (o + u) / 2; if (Math.abs(d) < 3) break; mitte.addScaledVector(HOCH, d * weit / 2508);
  } return weit;
}
// So nah kommt die Kamera an einen Bau auf dem Boden: Sie schaut auf den Punkt ueber dem Boden, um heb verschoben, aus dem Abstand weit. Gerechnet für den Augenblick, in dem sich der Planet zu ihm gedreht hat
const nahe = new Map(), drehung = (gier, nick) => dreh.makeRotationX(-nick * RAD).multiply(hilf.makeRotationY(gier * RAD));
// Näher als NAH kommt die Kamera keinem Planeten: So ist er immer ganz zu sehen, mit Rand drumherum (Wunsch des Inhabers: „alles gut und mit bisschen Abstand“)
export const NAH = 21.5;
export function nahblick(planet, name, stufe) {
  const mass = planet.massVon(name), [gier, nick] = planet.ziel(name), auf = R + planet.huegel(name), k = `${name}:${stufe}:${planet.platzVon(name)}:${gier}:${nick}:${mass}:${auf.toFixed(3)}`; let x = nahe.get(k); if (x) return x; const { hoch, punkte } = umfang(name, stufe), h = Math.min(3, Math.max(0.9, hoch)) * mass;
  const q = drehung(gier, nick), wo = planet.richtungVon(name).clone().applyMatrix4(q).multiplyScalar(auf + h / 2), mitte = wo.clone(), weit = Math.min(NAH + 2, rahme(punkte, new THREE.Matrix4().multiplyMatrices(q, planet.lageVon(name)), mitte, NAH));
  x = { ueber: h / 2, heb: mitte.sub(wo), weit }; nahe.set(k, x); return x;
}
// Dasselbe für einen Bau außerhalb: Mitte im Raum neben dem Planeten und Abstand, so dass er zwischen Schild und Chat passt. Gemessen wird das Modell, was um den Planeten kreist, zählt nicht
const kaesten = new Map(), kasten = new THREE.Box3();
export function aussenblick(name, stufe, stand) {
  const { m, gross, wo } = aussenlage(name, stand), k = `${name}:${stufe}:${wo}`; let x = kaesten.get(k); if (x) return x; const B = AUSSEN[name].blick, fest = typeof B === 'function' ? B(stufe) : B, l = [], g = bausatz(name, stufe).objekt(l); for (const f of l) f(AN); g.updateMatrixWorld(true); kasten.setFromObject(g); if (kasten.isEmpty()) kasten.set(V(-0.5, 0, -0.5), V(0.5, 1, 0.5));
  const g0 = AUSSEN[name].gross ?? 1, nah = fest ? Math.max(NAH, fest[3] * Math.sqrt(gross / g0)) : 0;          // Steht er später kleiner woanders, kommt die Kamera mit, und die Oberkante bleibt unter dem Schild
  const s = kasten.getSize(V(0, 0, 0)).multiplyScalar(gross), mitte = fest ? V(fest[0], fest[1] + 0.0558 * (fest[3] / g0 - nah / gross), fest[2]) : kasten.getCenter(V(0, 0, 0)); x = { mitte: mitte.applyMatrix4(m), weit: fest ? nah : Math.min(NAH + 2, Math.max(NAH, 5.7 * s.y, 3.6 * s.x)) }; if (!fest) x.weit = rahme(umfang(name, stufe).punkte, m, x.mitte, x.weit); kaesten.set(k, x); return x;
}
// Der Baumeister neben einem Bau außerhalb: Er bleibt in der Nahaufnahme ganz im Bild. o: sein Platz (wird verschoben), halb: seine halbe Breite, nach rechts kommt noch der Hammer dazu. Links und rechts bleiben 30 Punkte frei, die Füße stehen höchstens auf Zeile 1660
export function insBild(o, mitte, weit, halb) {
  ka.copy(mitte).add(V(-0.02 * weit, -0.087 * weit, 0)).addScaledVector(BLICK, weit); p.copy(o).sub(ka); const t = Math.max(0.5, -p.dot(BLICK)) / 2508, x = p.dot(RECHTS), tief = -p.dot(HOCH) - 412 * t, frei = Math.max(0, 510 * t - halb * (x > 0 ? 1.45 : 1));
  if (Math.abs(x) > frei) o.addScaledVector(RECHTS, Math.sign(x) * frei - x); if (tief > 0) o.addScaledVector(HOCH, tief); return o;
}
// Legt jede Form so auf ein Raster, wie die Kamera sie von nahem sieht, der Planet ist schon zu diesem Bau gedreht. ziel: seine Felder mit ihrem Abstand. raster(punkte, lage, f): f(Feld, Abstand) für jedes Korn. boden: Drehung des Planeten
function aufsRaster(planet, name, stufe) {
  const rakete = name === 'RAKETE', aussen = istAussen(name), u = rakete ? SAEULE : umfang(name, stufe), m = planet.mass, [gier, nick] = planet.ziel(name), { mitte, ueber, heb, weit } = aussen ? aussenblick(name, stufe, planet.stand) : rakete ? { ueber: SAEULE.hoch * m / 2, weit: 5.8 * SAEULE.hoch * m } : nahblick(planet, name, stufe); drehung(gier, nick);
  if (aussen) ka.copy(mitte); else { ka.copy(planet.richtungVon(name)).applyMatrix4(dreh).multiplyScalar(R + planet.huegel(name) + ueber); if (heb) ka.add(heb); } ka.add(V(-(rakete ? 0.0638 : 0.02) * weit, -0.087 * weit, 0)).addScaledVector(BLICK, weit);
  const boden = dreh.clone(), lage = k => (istAussen(k) ? new THREE.Matrix4() : boden.clone()).multiply(planet.lageVon(k)), raster = (l, q, f) => { for (let i = 0; i < l.length; i += 3) { p.set(l[i], l[i + 1], l[i + 2]).applyMatrix4(q).sub(ka); const t = -p.dot(BLICK); if (t > 1) f(Math.round(p.dot(RECHTS) / t * weit / 0.17) * 1000 + Math.round(p.dot(HOCH) / t * weit / 0.17), t); } };
  const ziel = new Map(); raster(u.punkte, lage(name), (s, t) => { const x = ziel.get(s); if (x === undefined || t < x) ziel.set(s, t); }); return { ziel, raster, lage, boden, hier: planet.richtungVon(name), rakete, aussen };
}
const verdeckt = ({ ziel, raster }, punkte, lage) => { const deckt = new Set(); raster(punkte, lage, (z, t) => { if (t < (ziel.get(z) ?? -1) - 0.08) deckt.add(z); }); return deckt.size / ziel.size; };
// Welche Bauten stehen vor diesem? Ergebnis: [Name, Stufe, Anteil, den er verdeckt], die schlimmsten zuerst
export function davor(planet, name, stufe, bauten, { ab = 0.07, hoechstens = 6 } = {}) {
  const S = aufsRaster(planet, name, stufe), { rakete, aussen, hier } = S, l = [];
  for (const [k, s] of bauten) { if (k === name || k === 'Rover' || (rakete && k === 'Startrampe') || (!aussen && istAussen(k)) || AUSSEN[k]?.rundum || (!aussen && planet.richtungVon(k).angleTo(hier) > 1.15)) continue; const n = verdeckt(S, umfang(k, s).punkte, S.lage(k)); if (n >= ab) l.push([k, s, n]); }
  return l.sort((x, y) => y[2] - x[2]).slice(0, hoechstens);
}
// Dasselbe für Dinge aus Geschenken, etwa eine Sonnenbrille vor der Mine: Was auf dem Planeten sitzt, dreht sich mit ihm, was daneben schwebt, bleibt stehen. dinge: [[Name, Stufe, Orte]]. Ergebnis: die Namen
const dingkoerner = new Vorrat(60), dingkorn = (k, s, orte) => dingkoerner.hole(`${k}:${s}:${orte}`, () => { const d = dingsatz(k, s, orte); return [d.am, d.um].map(b => { const l = [], o = b.objekt(l), da = new Set(), punkte = []; for (const f of l) f(AN); o.updateMatrixWorld(true); const korn = kornIn(da, punkte); o.traverseVisible(x => { if (x.isMesh && (x.material === STOFFE.matt || x.material === STOFFE.glanz || x.material === STOFFE.licht)) koernen(x.geometry, x.matrixWorld, korn); }); return punkte; }); });
export function dingeDavor(planet, name, stufe, dinge, ab = 0.08) {
  if (!dinge.length) return []; const S = aufsRaster(planet, name, stufe), still = new THREE.Matrix4(); return dinge.filter(([k, s, orte]) => { const [am, um] = dingkorn(k, s, orte); return verdeckt(S, am, S.boden) + verdeckt(S, um, still) >= ab; }).map(x => x[0]);
}
// Häuser, Bäume und Boote der Landschaft gehören fest zum Boden und können sich nicht ducken. Wer davon vor dem Bau steht, fehlt in dieser Szene ganz. pflanzen: [{ geo, m, r }] aus boden(). Ergebnis: ihre Nummern
const gekoernt = new WeakMap(), kornVon = x => { let l = gekoernt.get(x); if (l) return l; l = []; koernen(x.geo, x.m, kornIn(new Set(), l)); gekoernt.set(x, l); return l; };
// Zerlegt Landschaft und Geschenke schon vorher in Körner, ein Häppchen je Schritt, damit das laufende Bild nicht ruckelt
export function* vormessen(B, dinge) { let n = 0; for (const x of [...B.pflanzen, ...B.lichter]) if (!gekoernt.has(x)) { kornVon(x); if (++n % 6 === 0) yield; } for (const x of dinge) { dingkorn(...x); yield; } }
export function landschaftDavor(planet, name, stufe, pflanzen, ab = 0.015) {
  const S = aufsRaster(planet, name, stufe), l = []; for (const [i, x] of pflanzen.entries()) if ((S.aussen || x.r.angleTo(S.hier) < 1.15) && verdeckt(S, kornVon(x), S.boden) >= ab) l.push(i); return l;
}
