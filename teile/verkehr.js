// Raketenverkehr: Zwei oder drei Leute fliegen zugleich los oder kommen zurück, groß im Bild, mit Namen und Ziel. Wer losfliegt, steigt hinauf zu seiner Welt und landet dort.
// Wer heimkommt, sinkt aufrecht von seiner Welt herab wie eine landende Rakete, zeigt daneben, was er mitbringt, und sinkt dann weiter nach Hause
import { THREE, V } from './bausteine.js';
import { klemm, misch, weich, wuerfel } from './huhn.js';
import { plopp } from './grundlagen.js';
import { AN, richtung } from './bausatz.js';
import { nurFrei } from './planet.js';
import { raketenteile } from './schaufenster.js';
import { baueRakete, brenne, lebe, planeRakete } from './raketen.js';
import { Welt, vorbauenWelt } from './welten.js';
import { fundstueck } from './funde.js';
import { partitur } from './klaenge.js';
import { REISEN_DA, REISEN_LOS } from './ablauf.js';
import { kranz, kristalle } from './reise.js';
import { flugbreite } from './textmass.js';

// Plätze der Raketen, solange alle zusammen fliegen (nach Zahl der Leute): oben die Hauptperson, denn unten links liegt der Chat. Zu dritt steht darum nur die mittlere links, ihr Schild bleibt über dem Chat. GROSS: Größe dazu. BEUTE: Größe des Fundstücks, Abstand zur Rakete und wie hoch ein Schild ist
const PLAETZE = [null, [[0.4, 0.2]], [[-2.6, 2.4], [2.6, -1.1]], [[2.7, 2.9], [-2.7, 0.1], [2.6, -2.4]]], BEUTE = [null, [0.95, 0.42, 0], [0.8, 0.5, 0.87], [0.68, 0.35, 0.75]], GROSS = [0, 2.1, 1.7, 1.05];
// Neben der obersten Rakete stehen die Zielwelten, auf der anderen Seite, damit kein Schild auf ihnen liegt (FERNE und WELTEN nach ihrer Zahl, SEITE nach Zahl der Leute). Am Ende fliegt die Kamera mit dorthin, bis auf WEIT heran (nach der Zahl der Welten, auf denen jemand landet)
const FERNE = [null, V(5.4, 6.8, -50), V(7.4, 8.6, -70)], SEITE = [1, 1, 1, -1], WELTEN = [null, [[0, 0]], [[-4.8, 0.35], [4.8, -0.35]]], WEIT = [0, 28, 49];
// GELANDET: So hoch steht eine Rakete am Ziel, nach der Zahl der Welten. Kleiner als im Flug, aber groß genug, dass man sie auf dem Handy als Rakete erkennt (früher 1,25, das waren dort nur 25 Punkte)
const GELANDET = [0, 2.1, 2.5];
// Landen mehrere auf derselben Welt (nach ihrer Zahl), hat jeder seinen Platz und sein Schild darüber, zu zweit links und rechts, zu dritt die Hauptperson in der Mitte. Wer links fliegt, landet auch links, sonst kreuzen sich die Schilder. Unter der Welt läge das Schild im Chat
const LANDEN = [null, [[34, 54]], [[-38, 52], [34, 54]], [[2, 78], [-48, 46], [48, 46]]];
// Auf manchen Welten stünde dort eine Rakete hinter Pilzen, Kakteen oder Häusern, zum Teil fast ganz. Da landet sie daneben, wo sie frei steht (gemessen in landen.test). links2, rechts2: zu zweit, rechts2 auch allein; mitte3, links3, rechts3: zu dritt; oben: die erste einer Flotte
const PLATZ = [null, ['rechts2'], ['links2', 'rechts2'], ['mitte3', 'links3', 'rechts3']], FREI = {
  Eiskomet: { links3: [-44, 56] }, Kristallhöhle: { links2: [-40, 70], links3: [-50, 60] }, Staubmond: { links2: [-38, 70], links3: [-58, 32] },
  Kaktusplanet: { links2: [-36, 60], links3: [-40, 58], oben: [20, 64] }, Pilzplanet: { links2: [-36, 68], links3: [-28, 56] }, Lavawelt: { links2: [-38, 68], links3: [-28, 56] },
  Dschungelmond: { links2: [-38, 68], links3: [-66, 64] }, 'Verlassene Station': { links2: [-42, 70], links3: [-40, 58] }, Ozeanwelt: { links2: [-40, 62], links3: [-28, 56] },
  Geisterschiff: { links3: [-40, 46], rechts3: [52, 56] }, Sternennebel: { rechts2: [44, 70], links2: [-32, 56], links3: [-28, 56], rechts3: [50, 34] },
  Roboterwelt: { links2: [-42, 70], links3: [-66, 64] }, Goldplanet: { links2: [-30, 56], mitte3: [8, 66], links3: [-32, 52] }, Zuckerplanet: { mitte3: [8, 66], links3: [-40, 46] },
  Tempelwelt: { links2: [-30, 56], links3: [-30, 56] }, Kristallsonne: { links2: [-30, 52], links3: [-44, 42] }, Schattenplanet: { links3: [-44, 58] },
  Diamantplanet: { mitte3: [0, 70] }, Nebelmond: { rechts2: [38, 48], links2: [-44, 72], mitte3: [-2, 82], links3: [-50, 34], rechts3: [40, 46] },
  Eisvulkan: { links2: [-36, 68], links3: [-28, 56] }, Klangwelt: { links3: [-48, 38] }, Gewitterplanet: { links2: [-30, 56], links3: [-48, 38] },
  Ballonwelt: { links2: [-30, 56], links3: [-30, 56], oben: [0, 60] }, Schrottmond: { links2: [-30, 52], links3: [-30, 52] }, Kometenschwarm: { links2: [-32, 52], links3: [-32, 52] },
  Asteroidenburg: { links2: [-38, 68], links3: [-30, 56] }, Traumwelt: { links3: [-36, 50] }, Spielzeugplanet: { links2: [-38, 70], links3: [-28, 56] }, Zeitinsel: { links3: [-30, 56] },
  'Rand des Alls': { links2: [-36, 62] }, 'Fremde Galaxie': { links2: [-26, 54], links3: [-30, 52] }, 'Anfang der Zeit': { links2: [-32, 54], links3: [-32, 54] },
  Frühstücksplanet: { mitte3: [0, 72] }, Badewannenplanet: { links2: [-30, 52], mitte3: [0, 62], links3: [-40, 48] }
};
// Landeplatz auf einer Welt: wie viele dort landen (1 bis 3) und der wievielte es ist, die Reihenfolge ist die von LANDEN
export const landeplatz = (welt, anzahl, i) => FREI[welt]?.[PLATZ[anzahl][i]] ?? LANDEN[anzahl][i];
// Hier setzt die erste Rakete einer Flotte auf: oben in der Mitte (gemessen in flotte.test)
export const gipfelplatz = welt => FREI[welt]?.oben ?? landeplatz(welt, 3, 0);
// Mit Flügeln am Rahmen und langem Namen wird ein Schild so breit, dass es unterwegs die Zielwelten verdeckt oder am Ziel über die Mitte ragt. Dann fliegt es ohne Flügel (schmal). BREIT: So breit darf das oberste unterwegs sein (nach Zahl der Leute, dann der Welten), AMZIEL: jedes am Ziel
const BREIT = [null, [0, 900, 900], [0, 520, 420], [0, 570, 480]], AMZIEL = 468;
// Schilder am Ziel: Jedes steht an einer Stange auf seiner Rakete, so sieht man auch bei langen Namen, wem welche gehört. Passen sie nicht nebeneinander, kommt eines in die Zeile darüber, am liebsten die Hauptperson.
// Kein Schild steht vor der Stange eines höheren. l: [{ x: Mitte der Rakete in Bildpunkten, breit, ueber: was am Rahmen seitlich übersteht, haelfte: Bei zwei Welten liegt seine links (-1) oder rechts (1) }], Hauptperson zuerst.
// Ergebnis: [{ mitte, reihe }], Reihe 0 ist unten. Geht es gar nicht ohne Überdeckung (drei sehr lange Namen auf derselben Welt), steht eines über dem anderen
const LUECKE = 12, STANGE = 40;
export function schildplaetze(l) {
  const n = l.length, b = l.map(q => q.breit / 2), von = b.map(x => 64 + x), bis = b.map(x => 1016 - x); let gut = null; for (let k = 0; k < n ** n; k++) {
    const reihe = l.map((_, i) => Math.floor(k / n ** i) % n), hoch = Math.max(...reihe), mitte = Array(n); if (new Set(reihe).size <= hoch) continue; let kosten = hoch * 1000 - (reihe[0] === hoch ? 60 : 0);
    for (let z = 0; z <= hoch && kosten < Infinity; z++) {
      const r = l.map((_, i) => i).filter(i => reihe[i] === z).sort((i, j) => l[i].x - l[j].x), stuecke = r.map(i => { const halb = Math.max(0, b[i] - (l[i].ueber ?? 0) - STANGE); let s = [[Math.max(von[i], l[i].x - halb), Math.min(bis[i], l[i].x + halb)]]; l.forEach((q, j) => { if (reihe[j] > z) s = s.flatMap(([u, v]) => [[u, Math.min(v, q.x - b[i] - LUECKE)], [Math.max(u, q.x + b[i] + LUECKE), v]]); }); return s.filter(([u, v]) => v >= u); });
      let wahl = [[]]; for (const s of stuecke) wahl = wahl.flatMap(w => s.map(x => [...w, x])); let best = null; for (const w of wahl) {          // w: für jedes Schild dieser Zeile ein erlaubtes Stück
        const weit = r.map((i, j) => j ? b[r[j - 1]] + b[i] + LUECKE : 0), lo = [], hi = []; w.forEach(([u], j) => { lo[j] = j ? Math.max(u, lo[j - 1] + weit[j]) : u; }); for (let j = r.length - 1; j >= 0; j--) hi[j] = j < r.length - 1 ? Math.min(w[j][1], hi[j + 1] - weit[j + 1]) : w[j][1]; if (lo.some((u, j) => u > hi[j])) continue;
        const m = r.map((i, j) => klemm(l[i].x, lo[j], hi[j])); for (let d = 0; d < 60; d++) for (let j = 1; j < m.length; j++) { const zu = weit[j] - (m[j] - m[j - 1]); if (zu > 0) { m[j - 1] = klemm(m[j - 1] - zu / 2, lo[j - 1], hi[j - 1]); m[j] = klemm(m[j] + zu / 2, lo[j], hi[j]); } } for (let j = 1; j < m.length; j++) m[j] = Math.max(m[j], m[j - 1] + weit[j]);
        const x = m.reduce((a, c, j) => a + Math.abs(c - l[r[j]].x) + 2 * Math.max(0, (540 - c) * (l[r[j]].haelfte ?? 0)), 0); if (!best || x < best.x) best = { x, m }; }
      if (!best) kosten = Infinity; else { kosten += best.x; r.forEach((i, j) => { mitte[i] = best.m[j]; }); } }
    if (!gut || kosten < gut.kosten) gut = { kosten, mitte, reihe }; }
  return l.map((q, i) => gut.kosten < Infinity ? { mitte: gut.mitte[i], reihe: gut.reihe[i] } : { mitte: klemm(q.x, von[i], Math.max(von[i], bis[i])), reihe: n - 1 - i });
}
const HOCH = V(0, 1, 0), KASTEN = new THREE.Box3();

export function* reisen(m, w, { eigen }) {
  const leute = m.stationen.slice(0, 3), n = leute.length, g = new THREE.Group(), tatVon = e => e.taten.findLast(t => t.art === 'start' || t.art === 'rueckkehr'), ortX = z => { const l = leute.map((e, i) => tatVon(e).ziel === z ? PLAETZE[n][i][0] : null).filter(x => x !== null); return l.reduce((a, b) => a + b, 0) / l.length; }, namen = [...new Set(leute.map(e => tatVon(e).ziel))].slice(0, 2).sort((a, b) => ortX(a) - ortX(b)), FERN = FERNE[namen.length].clone(), ziele = namen.filter(z => leute.some(e => tatVon(e).art === 'start' && tatVon(e).ziel === z)), welten = new Map(), da = new Set(), einmal = (k, wann, f) => { if (wann && !da.has(k)) { da.add(k); f(); } }; FERN.x *= SEITE[n];
  for (const [i, ziel] of namen.entries()) { vorbauenWelt(ziel); yield; const x = new Welt(ziel, nurFrei(0)); if (i) x.schweifNachRechts(); x.g.position.set(...WELTEN[namen.length][i], 0).add(FERN); x.g.updateMatrixWorld(true); g.add(x.g); welten.set(ziel, x); yield; }
  const weltVon = e => welten.get(tatVon(e).ziel) ?? [...welten.values()][0], rk = [], W = namen.length, L = ziele.length === 1 ? 1 : W, dorthin = x => { const l = leute.map((e, i) => i).filter(i => tatVon(leute[i]).art === 'start' && weltVon(leute[i]) === x); return l.length === 2 ? l.sort((a, b) => PLAETZE[n][a][0] - PLAETZE[n][b][0]) : l; }; for (const [i, e] of leute.entries()) {
    const t = tatVon(e), b = e.taten.at(-1).nachher, teile = raketenteile(b.teile, b.vorn); yield* planeRakete(b.rakete, teile, b.nr, b.farbe); const r = baueRakete(b.rakete, teile, false, b.nr, b.farbe), { hoch, fuss, mass } = r.userData, k = GROSS[n] * mass * Math.min(1, 2.3 / ((hoch + fuss) * mass)) ** 0.75, [x, y] = PLAETZE[n][i], welt = weltVon(e), hin = t.art === 'start', dort = dorthin(welt), c = dort.length, j = dort.indexOf(i);
    const nah = V(x, y, -i * 0.5), stelle = richtung(landeplatz(t.ziel, hin ? c : 1, hin ? j : 0)), klein = k * (hin ? klemm(GELANDET[L] / ((hoch + fuss) * k), 0.46, 1) : 0.46); KASTEN.setFromObject(r); const breit = klemm(Math.max(-KASTEN.min.x, KASTEN.max.x) * k, 0.5, 1.8), spitze = KASTEN.max.y * k; g.add(r); yield;
    const schatz = hin ? null : new THREE.Group(), beute = hin ? null : t.fund ? fundstueck(t.fund.name) : kristalle(), kr = beute && kranz(t.fund?.name); if (schatz) { kr.position.z = -0.7; schatz.add(kr, beute); g.add(schatz); yield; }
    const gipfel = hin ? welt.ort(stelle, fuss * klein * 0.9 + hoch * klein, V(0, 0, 0)).sub(welt.g.position) : V(0, 0, 0);          // gipfel: Spitze der gelandeten Rakete, von der Mitte ihrer Welt aus
    rk.push({ e, t, b, r, k, klein, hin, welt, gipfel, oben: hoch * klein, vor: rk.filter(x => x.hin === hin).length, reihe: 0, stelle, nah, seite: x > 0.5 ? -1 : 1, kopf: gipfel.y, schatz, beute, kr, breit, fuss: fuss * klein, hoch: hin ? Math.max(hoch, fuss) * k * 0.62 + 0.4 : Math.max(1.15, spitze) + 0.35, unten: V(x * 0.5, -9, 9), heim: V(x, -8, 11), ort: V(0, 0, 0), normale: V(0, 0, 0), stufe: e.taten.some(t => t.aufstieg) });
  }
  // hub: So viel höher als ihre Rakete schwebt die Beute, genau zwischen dem eigenen Schild und dem der nächsten Rakete darunter
  rk.forEach((x, i) => { const y = rk[i + 1]; x.hub = y ? (x.hoch + y.nah.y - x.nah.y + y.hoch + BEUTE[n][2]) / 2 : 0; });
  const tatText = x => x.hin ? `fliegt los: ${x.t.ziel}` : x.t.fund ? `findet: ${x.t.fund.name}` : `bringt mit: +${Math.round(x.t.kristalle).toLocaleString('de-DE')} Kristalle`, hinaus = rk.filter(x => x.hin);
  const schildVon = (x, tat, schmal) => flugbreite({ name: x.e.name, tat, stufe: x.b.stufe, vip: x.b.vip, rahmen: x.b.teile?.NAMENSSCHILD, schmal }), alle = [...welten.values()], wx = x => L > 1 ? WELTEN[2][alle.indexOf(x.welt)][0] : 0;
  // Am Ziel sagt zu dritt nur eines je Welt, wohin es ging, wenn das keine Zeile mehr kostet, sonst nur die Hauptperson, sonst niemand. Zu zweit steht es bei jedem. JE: Bildpunkte je Einheit dort, wo die Schilder stehen
  const extra = r => L === 1 ? [0, 3, 5][r] : 0, stelleAuf = wer => { let r = 0, l = [], w = 0; for (let i = 0; i < 3; i++) { w = WEIT[L] + extra(r); l = schildplaetze(hinaus.map(x => { const tat = wer(x) ? `erkundet: ${x.t.ziel}` : '', breit = schildVon(x, tat, x.schmal || schildVon(x, tat) > AMZIEL); return { x: 540 + (wx(x) + x.gipfel.x) * 2508 / (w - x.gipfel.z), breit, ueber: breit - schildVon({ ...x, b: { ...x.b, teile: {} } }, tat), haelfte: Math.sign(wx(x)) }; })); const neu = Math.max(0, ...l.map(q => q.reihe)); if (neu <= r) break; r = neu; } return { wer, r, l, w, je: 2508 / (w - 2) }; };
  rk.forEach((x, i) => { x.schmal = i === 0 && schildVon(x, tatText(x)) > BREIT[n][W]; }); const eins = new Set(alle.map(w => hinaus.find(x => x.welt === w))), leer = stelleAuf(() => false), plan = hinaus.length > 2 ? [x => eins.has(x), x => x === hinaus[0]].map(stelleAuf).find(p => p.r <= leer.r) ?? leer : stelleAuf(() => true), amZiel = x => plan.wer(x) ? `erkundet: ${x.t.ziel}` : '';
  hinaus.forEach((x, i) => { x.reihe = plan.l[i].reihe; x.versatz = (plan.l[i].mitte - 540) / plan.je - wx(x); x.schmal ||= schildVon(x, amZiel(x)) > AMZIEL; });
  // Sternstreifen, solange es schnell geht. Kommen alle nur heim, ziehen sie andersherum
  const sn = 80, strich = eigen(new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 0.035, 1), new THREE.MeshBasicMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.75 }), sn)), sl = Array.from({ length: sn }, () => [wuerfel(-10, 10), wuerfel(-10, 13), wuerfel(-46, 6), wuerfel(1.5, 5)]), so = new THREE.Object3D(); strich.frustumCulled = false; strich.rotation.set(0.5, -0.3, 0); g.add(strich); yield;
  // Fliegt niemand los, bleiben die Heimkehrer länger im Bild. Dann geht die unterste Rakete zuerst, sonst sänke die obere auf deren Schild
  const hinauf = rk.some(x => x.hin), LOS = hinauf ? REISEN_LOS : m.dauer - 1.7, STEIGT = REISEN_DA - REISEN_LOS, weit = WEIT[L] + extra(Math.max(...rk.map(x => x.reihe))), zeile = (hinaus.some(amZiel) ? 122 : 98) / (672 / (0.268 * weit)), mitten = WELTEN[W].filter((o, i) => L > 1 || !ziele.length || namen[i] === ziele[0]), HIN = FERN.clone(), oberste = FERN.y + Math.max(...mitten.map(o => o[1])), drueber = Math.max(4.7, ...rk.map(x => x.kopf + 0.4)), oben = oberste + drueber + 0.2 + zeile * Math.max(...rk.map(x => x.reihe)), ziel = oben - 0.6 * 0.268 * weit; if (L === 1) HIN.x += mitten[0][0];
  const ort = V(0, 0, 0), sicht = V(0, 1.3, 0), d = V(0, 0, 0), q = new THREE.Quaternion(), ab = V(0, 0, 0), mitFund = rk.some(x => x.t.fund), toene = partitur([[0.5, 'flotte', { staerke: 0.8 }], ...(rk.some(x => !x.hin) ? [[1.7, mitFund ? 'fund' : 'kristall']] : []), [LOS + 0.3, 'flitzer'], ...(hinauf ? [[LOS + STEIGT, 'aufsetzen']] : [])]);
  // Kommt die Hauptperson heim, während andere landen, gehört die Tafel danach dem ersten, der landet (bei)
  const wechselt = rk[0].hin ? -1 : rk.findIndex(x => x.hin), sz = { g, wo: 0, bei: null, akte: [[0.4, 'staunen'], [mitFund ? 1.7 : LOS + 0.4, 'freude']], schritt(T, dt) {
    toene(T); if (wechselt > 0 && T > LOS + 0.7) sz.bei = wechselt; const mit = hinauf ? weich(LOS + 0.1, LOS + 2.8, T) : 0, ruhig = hinauf ? weich(LOS + 1.6, LOS + 3, T) : 0; ort.set(Math.sin(T * 0.32) * SEITE[n] + HIN.x * mit, misch(3.7, ziel + 3.4, mit), misch(misch(24.6, 23, weich(0, 5, T)), FERN.z + weit, mit)); sicht.set(HIN.x * mit, misch(1.3, ziel, mit), misch(0, FERN.z, mit)); w.kamera(ort, sicht); w.folge(d.set(HIN.x * mit, misch(1, FERN.y, mit), misch(0, FERN.z, mit)), 10);
    for (const x of welten.values()) x.schritt(AN + T); let i = 0; for (const x of welten.values()) { const [wx, wy] = WELTEN[W][i]; x.g.position.set(wx + (L < W && x !== welten.get(ziele[0]) ? Math.sign(wx) * 9 * mit : 0), wy + Math.sin(T * 0.7 + i * 2) * 0.12, 0).add(FERN); x.g.updateMatrixWorld(); i++; }
    // Die Kamera ist einen Augenblick vor den Raketen da: Sonst drängen sich die Schilder unter dem oberen Rand auf die Raketen, die schon gelandet sind
    // Zu zweit und zu dritt fliegt die oberste flacher, sonst schöbe sie sich am oberen Rand unter ihr eigenes Schild. Im Anflug steht auf den Schildern nur der Name, und was oben hängen wird, hat Vorrang, das andere rutscht darunter: So kommt unterwegs kaum ein Schild vor eine Rakete oder ein anderes Schild (gemessen in schilder.test)
    rk.forEach((x, i) => {
      const rein = weich(x.hin ? -0.2 : -0.7, (x.hin ? 1.5 : 1.9) + i * 0.12, T), los = LOS + (x.hin ? x.vor * 0.16 : (hinauf ? i : n - 1 - i) * 0.22), raus = x.hin ? weich(los, los + STEIGT, T) : klemm((T - los) / 1.9) ** 2, landet = x.hin ? raus : 0; x.rein = rein; x.welt.ort(x.stelle, x.fuss * 0.9, ab); x.welt.ort(x.stelle, x.fuss + 1, x.normale).sub(ab).normalize();
      x.r.position.copy(x.hin ? x.unten : ab).lerp(x.nah, rein); x.r.position.x += Math.sin(T * 1.3 + i) * 0.16; x.r.position.y += Math.sin(T * 1.7 + i * 2) * 0.17; if (raus > 0) { x.r.position.lerp(x.hin ? ab : x.heim, raus); if (x.hin) x.r.position.y += Math.sin(raus * Math.PI) * (i ? 1.6 : n > 2 && L === 1 ? 0.3 : 0.8); }
      // Spitze: hinauf zum Ziel. Wer heimkommt, sinkt aufrecht auf seinen Flammen, so erkennt man Rakete und Besatzung. Auf der Welt steht die Rakete gerade
      if (x.hin) d.set(x.nah.x * -0.06, 0.86, -0.42); else d.set(x.nah.x * -0.05 + Math.sin(T * 1.1 + i * 2) * 0.05, 1, 0.1); if (x.hin && raus > 0) d.lerp(ab.clone().sub(x.nah).normalize(), weich(0, 0.35, raus)).lerp(x.normale, weich(0.72, 0.97, raus)); q.setFromUnitVectors(HOCH, d.normalize()); x.r.quaternion.copy(q); x.r.rotateY(Math.sin(T * 0.9 + i) * 0.35 * (1 - landet));
      x.r.scale.setScalar(x.hin ? misch(x.k, x.klein, raus) : misch(x.klein, x.k, rein)); lebe(x.r, AN + T); brenne(x.r, T + i, x.hin ? misch(0.6, 1, weich(los - 0.3, los + 0.4, T)) - klemm((raus - 0.93) / 0.06) : 0.5); x.r.visible = x.hin || raus < 0.98; x.landet = landet; x.weg = raus;
      if (x.schatz) { const auf = plopp((T - 1.5 - i * 0.12) / 0.5) * (1 - klemm(raus * 5)); x.schatz.visible = auf > 0.01; const [rund, frei] = BEUTE[n]; x.schatz.position.copy(x.r.position).add(d.set(x.seite * (x.breit + rund * 0.98 + frei), Math.sin(T * 2.1 + i) * 0.1 + x.hub, 0.4)); x.schatz.scale.setScalar(Math.max(1e-4, auf * rund)); x.beute.rotation.y = x.t.fund ? -0.2 + Math.sin(T * 1.6 + i) * 0.45 : T * 1.3; x.beute.schritt?.(AN + T); x.kr.rotation.z = T * 0.5; einmal('schatz' + i, auf > 0.5, () => w.b.spritz(x.schatz.position.clone(), 12)); }
      einmal('da' + i, x.hin && raus > 0.96, () => { w.b.wolke(ab.clone(), x.normale.clone(), 0.6, 9); w.b.spritz(ab.clone().addScaledVector(x.normale, 1.2), 9, 0.8); }); einmal('stufe' + i, x.stufe && T > 3.2, () => w.b.spritz(x.r.position.clone().add(V(0, x.hoch, 0.6)), 14)); x.ort.copy(x.r.position).add(d.set(0, x.hin ? x.hoch : misch(x.hoch * 0.6, x.hoch, rein), 0.3)); if (x.hin && raus > 0) x.ort.lerp(d.copy(x.welt.g.position).setY(oberste + drueber + zeile * x.reihe).add(ab.set(x.versatz, 0, 2)), weich(0.45, 1, raus));          // Am Ziel steht jeder Name über der Welt. Beide Welten zählen ihre Zeilen von derselben Höhe an
    });
    // Was der Kamera nahe kommt, wird dünner, sonst fliegen graue Balken durchs Bild
    strich.position.x = HIN.x * mit; sl.forEach((s, i) => { s[2] += misch(34, 3, ruhig) * dt * (hinauf ? 1 : -0.5); if (s[2] > 6) s[2] -= 52; else if (s[2] < -46) s[2] += 52; so.position.set(s[0], s[1], s[2]); const dick = klemm((d.set(s[0], s[1], s[2]).applyEuler(strich.rotation).add(strich.position).distanceTo(ort) - 4) / 16); so.scale.set(dick, dick, s[3] * misch(1, 0.1, ruhig)); so.updateMatrix(); strich.setMatrixAt(i, so.matrix); }); strich.instanceMatrix.needsUpdate = true;
  }, schilder: T => rk.filter(x => x.hin || (x.rein > 0.93 && (hinauf ? T < LOS + 0.7 : x.weg < 0.55))).sort((a, b) => T > LOS ? b.reihe - a.reihe : 0).map(x => ({ nr: x.e.nr, name: x.e.name, stufe: x.stufe && T < 3.2 ? x.e.taten[0].vorher.stufe : x.b.stufe, vip: x.b.vip, rahmen: x.b.teile?.NAMENSSCHILD, gruppe: 3, flug: true, haupt: x === rk[sz.bei ?? 0], p: x.ort.clone(), schmal: x.schmal, stab: x.landet > 0.96 ? x.r.localToWorld(V(0, x.r.userData.hoch, 0)) : null, tat: x.landet > 0.96 ? amZiel(x) : x.landet > 0.05 ? '' : tatText(x) })) }; return sz;
}
