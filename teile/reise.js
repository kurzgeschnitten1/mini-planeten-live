// Reise im Einzelbild: Start zu Hause, Flug mit der Kamera, Landung auf dem Reiseziel. Zurück läuft es andersherum, dort hält das Küken zuerst hoch, was es
// gefunden hat. Alles ohne Schnitt. Dazu das Küken, das sich auf einer Reisewelt umsieht (auch im Spaziergang)
import { um, wegVon, wert } from './vielfalt.js';
import { THREE, V, PI, t, netz, glanz, Kugel, Kiste, Rohr, Kegel, bewege } from './bausteine.js';
import { klemm, misch, weich, wuerfel } from './huhn.js';
import { KRISTALL, arbeiter, kasten, plopp } from './grundlagen.js';
import { AN, Bausatz, Vorrat, lage, richtung } from './bausatz.js';
import { R } from './boden.js';
import { inHaeppchen, mastspitze, schildAn, vorbauen } from './planet.js';
import { platzVon } from './bauten.js';
import { raketenteile } from './schaufenster.js';
import { baueRakete, brenne, lebe } from './raketen.js';
import { Welt, vorbauenWelt, weltweit } from './welten.js';
import { fundstueck } from './funde.js';
import { hof } from './funken.js';
import { partitur } from './klaenge.js';
import { ausgleich } from './fahrt.js';
import { KUEKEN, mal, scheibe, stab, stirnband, wicht } from './figuren.js';
import { GOLD, GRUEN, ORANGE, ROT } from './zutaten.js';

export const kiste = () => netz([t(kasten(1.0, 0.6, 0.75), 0x4b5564, [0, 0.3, 0]), t(kasten(1.08, 0.1, 0.83), 0xffc928, [0, 0.58, 0]), ...[0, 1, 2, 3, 4, 5, 6].map(i => t(new THREE.OctahedronGeometry(0.24), KRISTALL[i % 4], [(i % 4 - 1.5) * 0.25, 0.72 + (i % 3) * 0.12, ((i >> 2) - 0.5) * 0.3], [i, i, 0]))], glanz);

// ---------- Küken mit Stirnlampe, Rucksack und Lupe ----------
const vorrat = new Vorrat(4), DIR = V(0, 0, 0), HILF = V(0, 0, 0);
const figur = () => vorrat.hole('forscher', () => {
  const b = new Bausatz(); b.matt(wicht(KUEKEN, false), t(Rohr(0.1, 0.12, 0.16, 8), 0x3a4250, [0, 1.66, 0.3], [PI / 2 - 0.25, 0, 0]), t(Kiste(0.66, 0.7, 0.32, 0.08), 0x6b7380, [0, 0.56, -0.56]), t(kasten(0.4, 0.24, 0.1), 0x3a4250, [0, 0.45, -0.75]), t(Rohr(0.13, 0.13, 0.74, 8), ORANGE, [0, 1.0, -0.58], [0, 0, PI / 2]), [-1, 1].map(q => t(kasten(0.08, 0.6, 0.06), 0x3a4250, [q * 0.25, 0.55, 0.42], [-0.1, 0, 0]))); b.licht(t(scheibe(0.09, 8), 0xfff6c0, [0, 1.38, 0.66]));
  b.dreht(c => { c.matt(stab([0, 0, 0], [-0.3, 0.16, 0.3], 0.1, KUEKEN, 5), stab([-0.3, 0.05, 0.32], [-0.36, 0.42, 0.36], 0.045, 0x9a6238, 6), t(new THREE.TorusGeometry(0.26, 0.05, 5, 14), GOLD, [-0.4, 0.68, 0.38])); c.glas(t(scheibe(0.24, 14), 0xbfeaff, [-0.4, 0.68, 0.38])); }, [-0.46, 0.68, 0.1], (o, T) => { o.rotation.set(Math.sin(T * 1.7) * 0.25, Math.sin(T * 1.1) * 0.5 + 0.3, 0); });
  b.dreht(c => c.matt(stab([0, 0, 0], [0.24, 0.46, 0.06], 0.1, KUEKEN, 5)), [0.5, 0.62, 0], (o, T) => { o.rotation.z = Math.max(0, Math.sin(T * 0.9)) * Math.sin(T * 9) * 0.5; }); return b.fertig();
});
export class Forscher {
  constructor(eltern) { this.g = new THREE.Group(); this.l = []; this.k = figur().objekt(this.l); this.g.add(this.k); eltern.add(this.g); }
  // von, nach: Stellen am Boden, q: wie weit der Weg geschafft ist, hoch: Hüpfer, blick: wohin es schaut, da: 0 weg, 1 ganz da
  stell(T, { von, nach = von, q = 0, gross = 0.62, hoch = 0, blick = 0, da = 1 }) { DIR.copy(richtung(von)).lerp(HILF.copy(richtung(nach)), q).normalize(); lage(DIR, R - 0.02, 1, blick).decompose(this.g.position, this.g.quaternion, this.g.scale); this.g.scale.setScalar(Math.max(1e-4, gross * da)); this.g.visible = da > 0.002; this.k.position.y = hoch; for (const f of this.l) f(T); }
}
const AUSSTIEG = [25, 42], STELLE = [4, 58], VORN = [-12, 54], RUNDE = [[4, 58], [-12, 52], [10, 47]];
// Es geht von Stelle zu Stelle, bleibt stehen und schaut sich um
export function siehUm(f, T, da = 1) { const e = 3.4, i = Math.floor(Math.max(0, T) / e), u = Math.max(0, T) - i * e, geht = klemm(u / 1.1), a = RUNDE[i % 3], b = RUNDE[(i + 1) % 3], links = Math.sign(b[0] - a[0]); f.stell(AN + T, { von: a, nach: b, q: geht, hoch: geht < 1 ? Math.abs(Math.sin(geht * PI * 3)) * 0.4 : 0, blick: geht < 1 ? links * 1.0 : Math.sin((u - 1.1) * 1.9) * 0.75, da }); }

// Goldener Kranz mit Strahlen hinter einem Fundstück, damit es sich vor jedem Planeten abhebt. Die Strahlen leuchten und laufen spitz zu: Durchsichtig sahen sie vor dem dunklen Weltall aus wie graue Klötze
// Violette Fundstücke gingen auf dem violetten Grund unter, diese liegen auf Türkis (nachgemessen in funde.test)
const TUERKIS = new Set(['Lila Kristallkugel', 'Singender Kristall', 'Fledermaus mit Brille', 'Regenjacke für Blitze', 'Gummistiefel mit Funken', 'Gießkanne voll Sternenstaub', 'Spieluhr mit Mond', 'Hut mit drei Löchern', 'Stück vom Himmelszaun', 'Postkarte vom Kometen', 'Helm mit Beule', 'Wappen mit Huhn', 'Fahne vom höchsten Turm', 'Einzelne Socke', 'Stern in Einzelteilen', 'Topflappen fürs All', 'Zerrspiegel vom Jahrmarkt', 'Sporenlampe', 'Pilzhut', 'Schnappende Blume', 'Butter auf Rädern', 'Verdrehte Sanduhr']);
export const kranzgrund = fund => TUERKIS.has(fund) ? 0x0f8a94 : 0x6a4bd8;
export const kranz = fund => vorrat.hole('kranz' + kranzgrund(fund), () => { const b = new Bausatz(); b.licht(t(scheibe(0.86, 28), kranzgrund(fund), [0, 0, 0.02])); b.glanz(t(new THREE.TorusGeometry(0.88, 0.07, 6, 28), 0xffc928, [0, 0, 0.03])); b.licht(mal(16, i => { const a = i / 16 * 6.283, q = 0.15, r = i % 2 ? 1.14 : 1.32; return t(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([Math.cos(a - q) * 0.9, Math.sin(a - q) * 0.9, 0, Math.cos(a + q) * 0.9, Math.sin(a + q) * 0.9, 0, Math.cos(a) * r, Math.sin(a) * r, 0]), 3)), i % 2 ? 0xffb32e : 0xffe27a); })); return b.fertig(); }).objekt();
export const kristalle = () => vorrat.hole('kristalle', () => { const b = new Bausatz(); b.glanz(mal(5, i => t(new THREE.OctahedronGeometry(i ? 0.24 : 0.42), KRISTALL[i % 4], i ? [Math.cos(i * 1.57) * 0.62, Math.sin(i * 2.4) * 0.16, Math.sin(i * 1.57) * 0.62] : [0, 0, 0], [0, i, 0], [0.75, 1.2, 0.75]))); return b.fertig(); }).objekt();

// Die Beute schwebt an zwei Ballons vor den Planeten, damit man sie auch sieht, wenn dort alles vollsteht
const ballonkiste = () => vorrat.hole('ballonkiste', () => {
  const b = new Bausatz(); b.matt(t(kasten(1.1, 0.62, 0.8), 0x4b5564, [0, 0, 0]), [-0.36, 0.36].map(x => t(kasten(0.12, 0.66, 0.84), 0x2c333e, [x, 0, 0]))); b.glanz(t(kasten(1.18, 0.12, 0.88), 0xffc928, [0, 0.3, 0]), t(kasten(0.26, 0.3, 0.1), 0xffc928, [0, 0.02, 0.42]), mal(9, i => t(new THREE.OctahedronGeometry(0.25), KRISTALL[i % 4], [(i % 4 - 1.5) * 0.27, 0.42 + (i % 3) * 0.13, ((i >> 2) - 1) * 0.24], [i, i, 0])));
  for (const [q, farbe] of [[-1, 0xd9dee8], [1, 0xd08a4a]]) b.dreht(c => { c.glanz(t(Kugel(0.42, 1), farbe, [q * 0.28, 1.72, 0], [0, 0, 0], [1, 1.16, 1]), t(Kegel(0.1, 0.14, 5), farbe, [q * 0.2, 1.2, 0])); c.matt(stab([0, 0, 0], [q * 0.2, 1.16, 0], 0.025, 0xffffff, 4)); }, [q * 0.48, 0.3, 0], (o, T) => { o.rotation.z = Math.sin(T * 1.6 + q) * 0.1; }); return b.fertig();
});
// Wo der andere Planet wartet. Bei der Rückkehr steht der eigene etwas tiefer und weiter innen, sonst schneidet ihn der Bildrand an, solange das Fundstück gezeigt wird
const DRUEBEN = { start: V(17, 3, -95), heim: V(15, 0.8, -95) }, KURS = V(0.42, 0.55, -0.72).normalize(), HOCH = V(0, 1, 0), KASTEN = new THREE.Box3();
// Etwas an eine Stelle eines Planeten stellen
const steh = (x, o, [l, b], gross = 1, hoch = 0) => { const h = new THREE.Group(); lage(richtung([l, b]), R + (x.huegel?.([l, b]) ?? 0) + hoch, gross).decompose(h.position, h.quaternion, h.scale); h.add(o); h.stell = k => { h.visible = k > 0.001; h.scale.setScalar(Math.max(1e-4, gross * k)); }; h.stell(0); x.kern.add(h); return h; };

// Wie die Kamera mitfliegt, reihum. tief: So tief steht sie beim Abheben und schaut der Rakete nach. bogen: Umweg im Flug zur Seite und nach oben. roll: Schräglage in der Kurve. fern: Abstand zur Rakete, kleiner heißt dicht dahinter.
// seite: 1 Rakete links und Ziel rechts, -1 andersherum. rolle: So oft dreht sich die Rakete unterwegs einmal um sich selbst. linse: Blickwinkel im Flug. hebt: So viel weiter oben schaut sie hin, sonst steckte das Ziel unter der dunklen Leiste
export const WEGE = [
  { tief: 0, bogen: [0, 1.6], roll: 0.05, fern: 0.97, seite: 1, rolle: 0, linse: 30 },
  { tief: 1, bogen: [-7, 0.8], roll: 0.13, fern: 0.93, seite: -1, rolle: 1, linse: 34 },
  { tief: 0.35, bogen: [8, 3.4], roll: -0.17, fern: 0.8, seite: -1, rolle: 0, linse: 34 },
  { tief: 0.7, bogen: [-10, 0.2], roll: -0.09, fern: 1, seite: -1, rolle: 1, linse: 27 },
  { tief: 0.9, bogen: [4, -1.2], roll: 0.15, fern: 0.9, seite: -1, rolle: 1, linse: 38 },
  { tief: 0.5, bogen: [-8, 2.6], roll: 0.18, fern: 0.84, seite: -1, rolle: 0, linse: 33 },
  { tief: 0.15, bogen: [-5, 4.0], roll: 0.11, fern: 1.02, seite: 1, rolle: 0, linse: 29, hebt: 1.9 },
  { tief: 1, bogen: [2, 5], roll: -0.07, fern: 0.9, seite: -1, rolle: 0, linse: 32, hebt: 1.2 },
]; let wege = 0;

export function* reise(m, w, { einzelblick, eigen, neben }) {
  const wnr = m.weg ?? wege++, weg0 = WEGE[wnr % WEGE.length], weg = { ...weg0, ...((m.stationen[0].taten.at(-1).flotte?.length ?? 1) > 1 ? {} : { bogen: wegVon(WEGE.map(x => x.bogen), wnr, 0.12) }), ...(wnr < WEGE.length || (m.stationen[0].taten.at(-1).flotte?.length ?? 1) > 1 ? {} : { roll: weg0.roll * (0.7 + 0.6 * wert(wnr, 4)), linse: weg0.linse + um(wnr, 5, 1.6) }) };
  const e = m.stationen[0], tat = e.taten.at(-1), hin = tat.art === 'start', ZIEL = hin ? DRUEBEN.start : DRUEBEN.heim, v = e.taten[0].vorher, n = tat.nachher, { los: LOS, da: DA } = m.reise, K0 = LOS + 1.0, K1 = DA - 1.7, g = new THREE.Group();
  yield* vorbauen(n); const heim = yield* inHaeppchen(hin ? v : n, { rakete: false }); heim.dreheAuf([0, 10]); vorbauenWelt(tat.ziel); yield; const welt = new Welt(tat.ziel, n); yield;
  const A = hin ? heim : welt, B = hin ? welt : heim; g.add(A.g, B.g); const rk = baueRakete(n.rakete, raketenteile(n.teile, n.vorn), false, n.nr, n.farbe), { fuss, mass } = rk.userData; g.add(rk); KASTEN.setFromObject(rk); yield;
  // Je größer die Rakete, desto weiter fliegt sie vor der Kamera her. Sonst füllt eine große das Bild, und ihr Ziel verschwindet dahinter
  const FERN = 13.5 * weg.fern * ausgleich(weg.linse) * Math.max(1, Math.max(KASTEN.max.y - KASTEN.min.y, 1.4 * (KASTEN.max.x - KASTEN.min.x)) * mass / 3.2);
  const forscher = new Forscher(welt.kern), winkt = arbeiter(), pad = platzVon('RAKETE', heim.art), wh = steh(heim, winkt, neben(pad, 21, 222), 0.62), fund = !hin && tat.fund ? fundstueck(tat.fund.name) : null, beute = hin ? null : fund ?? kristalle(), schau = new THREE.Group(), kr = kranz(fund && tat.fund.name), klauf = [], k = hin ? null : ballonkiste().objekt(klauf);       // schau: das Fundstück, groß vor allem anderen
  if (beute) { kr.position.z = -0.7; schau.add(kr, beute); schau.visible = false; k.visible = false; g.add(schau, k); } yield;
  const gl = eigen(hof(4.15, 0xffc21f, true)); B.g.add(gl);
  // Sternstreifen rund um die Kamera, so lang, wie sie schnell ist
  const sn = 84, strich = eigen(new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 0.035, 1), new THREE.MeshBasicMaterial({ color: 0xdcebff, transparent: true, opacity: 0.8 }), sn)), sl = Array.from({ length: sn }, () => { const a = wuerfel(0, 6.283), r = wuerfel(2.6, 9.5); return [Math.cos(a) * r, Math.sin(a) * r, wuerfel(-46, 2)]; }), so = new THREE.Object3D(); strich.frustumCulled = false; strich.visible = false; g.add(strich);
  const [fern, nahfern] = weltweit(tat.ziel), fundgross = 1 + 0.6 * (nahfern - 1), weltblick = () => { const z = V(0, 1.85, 0); return [V(0.2, 5.95, 24.2).multiplyScalar(fern).add(z), z]; }, [am, az] = A === heim ? einzelblick(n) : weltblick(), [bm, bz] = B === heim ? einzelblick(n) : weltblick(), links = V(-1.9, 0, 0), spitze = welt.ort('RAKETE', (rk.userData.hoch + fuss) * mass).y - welt.g.position.y, hohe = spitze > 4.4, weltschild = hohe ? V(0, spitze + 0.5, 1) : V(0.5, 4.9, 1), schildA = A === heim ? schildAn(n).add(links) : weltschild, schildB = B === heim ? schildAn(n) : weltschild;          // Beim Start steht das Schild links neben der Rakete, damit man sie abheben sieht. Bei der Heimkehr steht es wie sonst auch: Weiter links läge es vor der Fahne. Auf der Reisewelt steht es über der Rakete, bei einer hohen Rakete links neben ihrer Spitze (seite), sonst läge es darauf
  bm.add(ZIEL); bz.add(ZIEL);
  const ort = V(0, 0, 0), kz = V(0, 0, 0), alt = V(0, 0, 0), q1 = V(0, 0, 0), q2 = V(0, 0, 0), pa = V(0, 0, 0), na = V(0, 0, 0), pb = V(0, 0, 0), nb = V(0, 0, 0), sicht = V(0, 0, 0), auf = V(0, 0, 0), schild = V(0, 0, 0), nah = V(0, 0, 0), da = new Set(), einmal = (name, wann, f) => { if (wann && !da.has(name)) { da.add(name); f(); } }, rampe = x => fuss * mass + (x === heim && n.bauten?.Startrampe ? 0.12 : 0) - 0.02;
  const toene = partitur([[LOS, 'start'], [(K0 + K1) / 2 + 0.2, 'flitzer', { staerke: 0.9 }], [DA, 'landung'], [DA, 'aufsetzen'], ...(hin ? [[DA + 0.7, 'fund', { staerke: 0.7 }]] : [[0.6, fund ? 'fund' : 'kristall'], [DA + 0.75, 'kiste'], ...(fund ? [[DA + 1.45, 'fund', { staerke: 0.8 }]] : [])]), ...(tat.aufstieg ? [[DA + 1.5, 'aufstieg']] : [])]); let raus = 0, seite = 0;
  return { g, wo: 0, akte: hin ? [[LOS - 0.3, 'staunen'], [DA + 0.1, 'freude']] : [[0.5, fund ? 'freude' : 'staunen'], [DA + 0.1, 'freude']], zaehle() {}, laenger() {}, schritt(T, dt) {
    toene(T); const s = weich(K0, K1, T), sb = weich(K0 - 0.4, K1 - 0.4, T), an = weich(0, 2.2, T); A.g.position.y = Math.sin(T * 0.8) * 0.06; B.g.position.copy(ZIEL); B.g.position.y += Math.sin(T * 0.8 + 1) * 0.06; A.g.visible = s < 0.72; A.g.visible && A.schritt(AN + T); B.schritt(AN + T - K1);
    // Der andere Planet taucht erst auf, wenn der Blick mit der Rakete nach oben geht. Vorher hinge er zur Hälfte unter der dunklen Leiste
    const taucht = weich(LOS + (hin ? 0.6 : 0.15), LOS + (hin ? 1.5 : 1.0), T); B.g.visible = taucht > 0.01; B.g.scale.setScalar(Math.max(0.01, taucht));
    // Kamera: erst beim Start, dann mit der Rakete durchs All, dann vor dem Ziel
    ort.set(misch(1.6, am.x, an), misch(am.y + 2, am.y, an), misch(am.z * 1.26, am.z, an)).lerp(bm, s); ort.x += Math.sin(T * 0.34) * 1.3; ort.x += Math.sin(s * PI) * weg.bogen[0]; ort.y += Math.sin(s * PI) * weg.bogen[1]; const unten = weg.tief * (hin ? weich(LOS - 1.9, LOS - 0.1, T) : 0.7 * weich(LOS - 0.7, LOS + 0.4, T)) * (1 - weich(K0 - 0.3, K0 + 0.9, T)); ort.y -= 4.6 * unten; ort.z -= 0.9 * unten; ort.z -= 1.6 * weich(DA, DA + 4, T); kz.copy(az).lerp(bz, sb); const mit = weich(hin ? LOS + 0.2 : LOS - 0.2, K0 + 0.4, T) * (1 - weich(K0 + 0.4, K1, T)); kz.y += ((hin ? 1.7 : 3.2) + (weg.hebt ?? 0)) * mit; kz.y += 0.7 * unten; if (hin) kz.x += 0.9 * mit; const frei = weich(K0, K0 + 0.9, T) * (1 - weich(K1 - 1.3, K1 + 0.2, T)) * ort.distanceTo(kz); kz.x -= 0.08 * weg.seite * frei; kz.y -= 0.1 * frei; const flugs = weich(K0 - 0.4, K0 + 0.9, T) * (1 - weich(K1 - 1.0, K1 + 0.5, T));          // Beim Abheben geht der Blick mit nach oben und nach rechts, sonst stößt eine große Rakete an den Bildrand. Unterwegs (frei) steht das Ziel rechts oben im Bild und die Rakete links darunter, so sieht man beides
    // Zurück: Zuerst sieht man groß, was gefunden wurde, die Welt bleibt dahinter ganz im Bild
    const fg = beute ? weich(0.1, 0.9, T) * (1 - weich(LOS - 1.1, LOS - 0.1, T)) : 0; if (fg > 0) { welt.ort(richtung(VORN), 0.9, nah); q1.copy(ort).sub(kz).normalize(); q2.copy(nah).add(HILF.set(0.35, 0.1, 0.6)); kz.lerp(q2, 0.55 * fg); ort.lerp(q1.multiplyScalar(17.5 * nahfern).add(q2), fg); }
    w.kamera(ort, kz, T > DA ? Math.exp(-(T - DA) * 7) * 0.1 : T > LOS - 0.1 ? Math.exp(-Math.max(0, T - LOS) * 2.2) * 0.05 : 0, { roll: weg.roll * flugs * (0.75 + 0.25 * Math.cos(T * 1.2)), linse: misch(30, weg.linse, flugs), hand: 0.45 + 1.1 * flugs }); w.folge(s < 0.5 ? V(0, 0, 0) : ZIEL);
    const v0 = T > 0 && dt > 0 ? alt.distanceTo(ort) / dt : 0; alt.copy(ort); const tempo = klemm((v0 - 5) / 32); strich.visible = tempo > 0.01; if (strich.visible) { strich.position.copy(w.k.position); strich.quaternion.copy(w.k.quaternion); sl.forEach((q, i) => { q[2] += v0 * dt * 1.15; if (q[2] > 3) q[2] -= 49; so.position.set(q[0], q[1], q[2]); so.scale.set(1, 1, 0.2 + tempo * 5.5); so.updateMatrix(); strich.setMatrixAt(i, so.matrix); }); strich.instanceMatrix.needsUpdate = true; }
    // Rakete: hebt ab, fliegt vor der Kamera her, landet
    const stelle = (x, p, r) => { x.ort('RAKETE', rampe(x), p); x.ort('RAKETE', rampe(x) + 1, r).sub(p).normalize(); }; stelle(A, pa, na); stelle(B, pb, nb); const tl = Math.max(0, T - LOS), kurs = Math.max(0, tl - 0.45), b0 = weich(LOS + 0.9, LOS + 2.2, T), b1 = weich(DA - 2.5, DA - 1.25, T), u = Math.pow(1 - klemm((T - DA + 2.7) / 2.7), 2.4), flug = T > LOS && T < DA, q = T - DA;
    sicht.copy(kz).sub(ort).normalize(); auf.set(0, 1, 0).applyQuaternion(w.k.quaternion); rk.position.copy(pa).addScaledVector(na, 3.1 * Math.pow(tl, 1.8)).add(q1.set(0.1, 0.12, -1).multiplyScalar(5 * Math.pow(kurs, 2.1))); if (T > LOS - 0.4 && tl < 0.1) rk.position.x += Math.sin(T * 80) * 0.018;
    q1.copy(ort).addScaledVector(sicht, FERN).addScaledVector(auf, FERN * -0.034 + Math.sin(T * 2.6) * 0.16); q1.x += Math.sin(T * 1.9) * 0.25 - FERN * 0.056 * weg.seite; rk.position.lerp(q1, b0); q2.copy(pb).addScaledVector(nb, 8 * u).add(auf.set(-6 * u * u * u, u * u, -4 * u * u)); rk.position.lerp(q2, b1);
    q1.copy(na).lerp(KURS, weich(LOS + 0.5, LOS + 1.9, T)).lerp(nb, b1).normalize(); rk.quaternion.setFromUnitVectors(HOCH, q1); if (flug) rk.rotateY(Math.sin(T * 1.4) * 0.35 * b0 * (1 - b1) + 2 * PI * weg.rolle * weich(LOS + 1.6, LOS + 3.1, T)); const wipp = q >= 0 ? Math.exp(-q * 5) * Math.cos(q * 17) * 0.13 : 0; rk.scale.set(1 + wipp, 1 - wipp, 1 + wipp).multiplyScalar(mass * (1 + 0.12 * b0 * (1 - b1)));
    lebe(rk, AN + T); brenne(rk, T, T < DA ? klemm((T - LOS + 0.45) / 0.45) : 1 - klemm(q * 5)); raus += dt * (T > LOS - 0.35 && T < LOS + 0.7 ? 34 : T > DA - 0.8 && T < DA ? 30 : 0); while (raus > 1) { raus--; const start = T < LOS + 1; w.b.dampf((start ? pa : pb).clone().addScaledVector(start ? na : nb, -0.7), start ? na : nb); }
    einmal('unten', q > 0, () => { w.b.wolke(B.ort('RAKETE', 0.1), nb.clone(), 0.9, 12); });
    if (hin) {
      wh.stell(T < K1 ? plopp(T / 0.4) : 0); winkt.children[0].position.y = Math.abs(Math.sin(T * 6)) * 0.4; winkt.children[0].rotation.y = Math.sin(T * 3) * 0.4; const raus2 = q - 0.35; if (raus2 < 1.2) forscher.stell(AN + T, { von: AUSSTIEG, nach: STELLE, q: klemm(raus2 / 1.1), hoch: raus2 > 0 && raus2 < 1.1 ? Math.abs(Math.sin(raus2 / 1.1 * PI * 3)) * 0.42 : 0, blick: raus2 > 0 && raus2 < 1.1 ? -1.0 : 0, da: plopp(raus2 / 0.3) }); else siehUm(forscher, raus2 - 0.1);
      einmal('jubel', q > 0.7, () => { w.b.spritz(welt.ort('RAKETE', 1.6), 12); });
    } else {
      const weg = klemm((T - LOS + 1.0) / 0.75); forscher.stell(AN + T, { von: VORN, nach: AUSSTIEG, gross: 0.72, q: weg, hoch: weg > 0 && weg < 1 ? Math.abs(Math.sin(weg * PI * 3)) * 0.42 : Math.max(0, Math.sin(T * 5)) * 0.1, blick: weg > 0 ? 1.0 : Math.sin(T * 1.3) * 0.25, da: 1 - klemm((T - LOS + 0.3) / 0.25) });
      // Das Fundstück bleibt lange stehen, dann schwebt es in die Rakete, kurz bevor sie abhebt: Solange redet das Huhn darüber
      const lade = weich(LOS - 0.95, LOS - 0.1, T), zeig = plopp((T - 0.45) / 0.5) * misch(1, 0.12, lade * lade); const heb = T > 0.45 && lade < 0.995, da2 = fund ? weich(0, 0.75, q - 0.75) : 0; beute.rotation.y = fund ? -0.25 + Math.sin(T * 1.6) * 0.45 : T * 1.4; beute.scale.setScalar(fund ? 1.22 : 1); beute.schritt?.(AN + T); kr.rotation.z = T * 0.5; kr.scale.setScalar(1.12 + Math.sin(T * 3) * 0.05); schau.visible = heb || da2 > 0; if (heb) { welt.ort(richtung(VORN), 0.9, schau.position); schau.position.add(q2.set(-0.5 - 1.4 * (fundgross - 1), 0.05 + 0.55 * Math.min(1, zeig) + Math.sin(T * 2.2) * 0.05, 1.5)); if (lade > 0) { schau.position.lerp(q2.copy(rk.position).addScaledVector(na, (rk.userData.hoch * 0.45) * mass).addScaledVector(HILF.set(0.3, 0.2, 1), 0.6), lade); schau.position.y += Math.sin(lade * PI) * 0.7; } schau.scale.setScalar(Math.max(1e-4, zeig * 1.18 * fundgross)); }
      einmal('glitzer', T > 0.5, () => { w.b.spritz(schau.position.clone(), 20); });
      // Aus der Rakete vor den Planeten: erst die Kiste, dann das Fundstück
      const holt = (o, u, x, y, z, gross, ab = 1.4, bogen = 1.3) => { o.position.copy(pb).addScaledVector(nb, ab).lerp(q2.copy(ZIEL).add(HILF.set(x, y, z)), u); o.position.y += Math.sin(u * PI) * bogen + Math.sin(T * 1.9 + x) * 0.07 * u; o.scale.setScalar(Math.max(1e-4, gross * (0.25 + 0.75 * u))); }; for (const f of klauf) f(AN + T); k.visible = q > 0.05; if (k.visible) { holt(k, weich(0.05, 0.85, q), fund ? -1.75 : -0.3, fund ? 1.75 : 1.95, 5.0, fund ? 1.15 : 1.4); k.rotation.y = Math.sin(T * 1.1) * 0.35; } if (da2 > 0) holt(schau, da2, 1.1, 1.3, 5.4, 1.25, 0.2, 0);          // kommt unten aus der Rakete und ohne Bogen, sonst läge es kurz hinter dem Namensschild. Es bleibt unter der Rakete, damit man auch sie ganz sieht
      einmal('kiste', q > 0.75, () => { w.b.spritz(k.position.clone(), 14); for (let i = 0; i < 9; i++) w.b.kristall(k.position.clone().add(V(0, 0.4, 0)), V(wuerfel(-0.5, 0.5), 1, 0.3), 1.3); }); wh.stell(plopp((q - 0.4) / 0.35)); winkt.children[0].position.y = q > 0.6 ? Math.abs(Math.sin(T * 6)) * 0.45 : 0; winkt.children[0].rotation.y = Math.sin(T * 3) * 0.4; einmal('fund', fund && q > 1.5, () => { w.b.spritz(schau.position.clone(), 16); });
    }
    if (tat.aufstieg) { const a = q - 1.5; gl.stark(weich(0, 0.18, a) * (1 - weich(0.5, 1.5, a)) * 1.2); einmal('stufe', a > 0, () => { for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; w.b.fu.wirf(ZIEL.clone().add(V(Math.cos(a) * 3.3, 0.6, Math.sin(a) * 3.3)), V(Math.cos(a) * 0.9, wuerfel(3, 5.4), Math.sin(a) * 0.9), { g: wuerfel(0.16, 0.3), leben: 1.4, fall: 2.2, farbe: 0xffe27a }); } }); }
    schild.copy(schildA); if (!hin) schild.y += 4 * weich(LOS - 0.2, LOS + 0.6, T); schild.lerp(q1.copy(rk.position).addScaledVector(auf.set(0, 1, 0).applyQuaternion(w.k.quaternion), FERN * 0.215), b0).lerp(q1.copy(schildB).add(ZIEL), hin && !hohe ? weich(DA - 2.3, DA - 0.7, T) : weich(DA - 3.1, DA - 1.5, T)); if (fg > 0) schild.lerp(q1.copy(nah).add(HILF.set(0.35, 3.21 * nahfern, 0)), fg); seite = !hohe ? 0 : hin ? -weich(DA - 3.1, DA - 1.5, T) : -(1 - fg) * (1 - b0);
  }, schilder: T => [{ nr: e.nr, name: e.name, stufe: tat.aufstieg && T < DA + 1.5 ? v.stufe : n.stufe, an: true, vip: n.vip, rahmen: n.teile?.NAMENSSCHILD, p: schild.clone(), seite, mast: heim.g.visible && (hin ? T < LOS : T > DA - 1.6) ? mastspitze(heim) : null, tat: hin ? T < LOS + 0.6 ? `fliegt los: ${tat.ziel}` : T < DA ? `unterwegs: ${tat.ziel}` : `erkundet: ${tat.ziel}` : T < LOS - 0.6 ? fund ? `findet: ${tat.fund.name}` : `sammelt Beute: ${tat.ziel}` : fund && T < DA - 0.9 ? `bringt: ${tat.fund.name}` : !fund && T < DA ? 'fliegt nach Hause' : fund && T > DA + 2 ? `Fundstück ${Math.min(5, tat.fund.nr)} von 5` : `bringt mit: +${Math.round(tat.kristalle).toLocaleString('de-DE')} Kristalle` }] };
}
