// Taten: Was eine Person gerade getan hat, als kurze Bewegung an ihrem Planeten. Eine Station ist ein Planet mit seinen Taten,
// sie wird im Rundflug und in Einzelszenen gleich benutzt. Zeiten zählen ab dem Augenblick, in dem die Station dran ist.
import { THREE, V, PI, t, netz, gruppe, licht, Kugel, Rohr, Kegel, Stern, Herz, Kiste } from './bausteine.js';
import { klemm, misch, weich, wuerfel } from './huhn.js';
import { plopp, Schwarm, qualm, funkel, hell, KRISTALL, bohrturm, arbeiter, schlag, schraube } from './grundlagen.js';
import { AN, lage } from './bausatz.js';
import { WIRKT, atempause, schritttakt, tatenplan, vorlaufVon } from './ablauf.js';
import { Planet, Bauwerk, Standrakete, andereWelt, geltendAn, gesichtVon, mastspitze, richtung, schildAn } from './planet.js';
import { AUSSEN, aussenlage, istAussen } from './aussen.js';
import { raketenteile, reichweite, schaufenster } from './schaufenster.js';
import { VERWANDELT, R } from './boden.js';
import { ganzVon, modellVon, platzVon } from './bauten.js';
import { NAH, aussenblick, insBild, nahblick } from './vordermann.js';
import { LACKE, brenne } from './raketen.js';
import { baustelle, bleche, bretter, farbeimer, kran, kranarm, kranhoch, last, malerhut, pinsel } from './handwerk.js';
import { WERKTAT, WERKTATEN, ablauf, anwesend, seeblick } from './werktaten.js';
import { hof } from './funken.js';
import { pokal } from './werke.js';
import { nahdran, neueFahrt } from './fahrt.js';
import { grabung, stelleGeruest, stelleLieferung } from './baustellen.js';
import { stelleDrohnen, stelleDruckring, stelleKapsel, stelleRichtstrahl } from './baustellen2.js';
import { fall, flitzer, geschenkbild, klein, nett, paket } from './gaben.js';
import { hoer, vorlauf, LEITER } from './klaenge.js';
import { Welt, gibtWelt } from './welten.js';
import { fundstueck } from './funde.js';
import { Forscher, kiste, siehUm } from './reise.js';
import { Karton, WEN } from './tiere.js';

export { geschenkbild, paket };
const WOHIN = ['kern', 'auf', 'um', 'neben', 'draussen'];                                // Gruppen eines Planeten, an denen etwas hängen kann
const RAD = PI / 180, HOCH = V(0, 1, 0), BUNT = [0xffd890, 0xffffff, 0x9fd4ee, 0xffb48a];
export const zahl = n => Math.round(n).toLocaleString('de-DE');
// Ein Platz daneben: Abstand und Himmelsrichtung in Grad (0 oben, 90 rechts, 180 nach vorne)
export const neben = ([l, b], grad, kurs) => { const d = grad * RAD, w = kurs * RAD, sb = Math.sin(b * RAD), cb = Math.cos(b * RAD), s = sb * Math.cos(d) + cb * Math.sin(d) * Math.cos(w); return [l + Math.atan2(Math.sin(w) * Math.sin(d) * cb, Math.cos(d) - sb * s) / RAD, Math.asin(s) / RAD]; };

// ---------- Staub, Kristalle, Funken, Glut: einmal für alle Szenen ----------
export class Buehne {
  constructor() { this.kr = new Schwarm(new THREE.OctahedronGeometry(0.17), funkel, 90); this.st = new Schwarm(Kugel(1.4, 1), qualm, 120); this.fu = new Schwarm(new THREE.OctahedronGeometry(0.62).scale(0.55, 1.5, 0.55), hell, 90); this.hz = new Schwarm(new THREE.OctahedronGeometry(0.5, 1), hell, 40); this.fu.glut = this.hz.glut = true; this.m = gruppe(this.kr.m, this.st.m, this.fu.m, this.hz.m); this.alle = [this.kr, this.st, this.fu, this.hz]; }
  leer() { for (const x of this.alle) x.leer(); }
  schritt(dt) { for (const x of this.alle) { x.schritt(dt); x.stelle(); } }
  // Staubwolke, hinter der etwas ausgetauscht wird. p im Raum, n zeigt vom Boden weg
  wolke(p, n, w = 1, viele = 16) { for (let j = 0; j < viele; j++) { const a = j / viele * 6.28, d = V(Math.cos(a), wuerfel(0.1, 0.7), Math.sin(a)); this.st.wirf(p.clone().addScaledVector(d, w * wuerfel(0.3, 0.8)).addScaledVector(n, wuerfel(0, 0.6) * w), d.multiplyScalar(wuerfel(0.5, 1.3) * w), { g: wuerfel(0.26, 0.46) * w, leben: wuerfel(0.42, 0.66), wachs: 0.35, dreh: 0.5 }); } }
  spritz(p, viele = 14, w = 1, farben = BUNT) { for (let j = 0; j < viele; j++) { const q = V(wuerfel(-1, 1), wuerfel(-0.2, 1), wuerfel(-0.4, 1)).normalize(); this.fu.wirf(p.clone(), q.multiplyScalar(wuerfel(2, 4.6) * w), { g: wuerfel(0.07, 0.15) * w, leben: wuerfel(0.5, 0.9), fall: 2.4, farbe: farben[j % farben.length], dreh: 8 }); this.fx?.wirf(p, q.multiplyScalar(wuerfel(0.9, 1.9)), { farbe: farben[(j + 1) % farben.length], leben: wuerfel(0.6, 1.2), gross: wuerfel(0.14, 0.3) * w, fall: 2.2 }); } }
  dampf(p, n) { const u = wuerfel(0, 6.28), q = new THREE.Quaternion().setFromUnitVectors(HOCH, n); this.st.wirf(p.clone(), V(Math.cos(u), 0.12, Math.sin(u)).applyQuaternion(q).multiplyScalar(wuerfel(1.4, 2.8)), { g: wuerfel(0.16, 0.3), leben: 1.2, wachs: 1.3, dreh: 0.6 }); }
  kristall(p, n, w = 1) { const a = wuerfel(0, 6.28); this.kr.wirf(p, n.clone().multiplyScalar(wuerfel(4.0, 6.0)).add(V(Math.cos(a) * 1.4 * w, 0, Math.sin(a) * 1.4 * w)), { g: wuerfel(0.9, 1.7), leben: 1.3, fall: 8.6, farbe: KRISTALL[Math.floor(wuerfel(0, 4))], dreh: 6 }); }
  // Glut steigt auf: für alles Freundliche (Geschenk, Besuch, Tier)
  herzen(p, viele = 8) { if (this.fx) { for (let j = 0; j < viele * 2; j++) this.fx.wirf(V(p.x + wuerfel(-0.9, 0.9), p.y + wuerfel(-0.4, 0.4), p.z + wuerfel(-0.3, 0.4)), V(wuerfel(-0.7, 0.7), wuerfel(1.0, 2.6), wuerfel(-0.2, 0.6)), { farbe: [0xff9a5a, 0xffc98a, 0xffe9c8][j % 3], leben: wuerfel(1.1, 2.0), gross: wuerfel(0.16, 0.36), fall: -0.4, spaet: wuerfel(0, 0.25) }); return; } for (let j = 0; j < viele; j++) this.hz.wirf(p.clone().add(V(wuerfel(-0.8, 0.8), wuerfel(-0.3, 0.4), wuerfel(-0.3, 0.3))), V(wuerfel(-0.8, 0.8), wuerfel(1.2, 2.6), wuerfel(-0.2, 0.6)), { g: wuerfel(0.12, 0.24), leben: wuerfel(1.0, 1.6), farbe: [0xff5d8a, 0xff9bd2, 0xff3f6e][j % 3], dreh: 0.4 }); }
}

// ---------- Kleine Dinge, die nur zu einer Tat gehören ----------
const kuchen = () => gruppe(netz([t(Rohr(0.62, 0.62, 0.34, 14), 0xf7d9a8, [0, 0.17, 0]), t(Rohr(0.66, 0.66, 0.14, 14), 0xff6fb8, [0, 0.38, 0]), t(Rohr(0.4, 0.4, 0.28, 12), 0xf7d9a8, [0, 0.58, 0]), t(Rohr(0.44, 0.44, 0.12, 12), 0xffffff, [0, 0.76, 0]), ...[0, 1, 2, 3, 4, 5].map(i => t(Kugel(0.1, 0), 0xe8344e, [Math.cos(i * 1.047) * 0.52, 0.5, Math.sin(i * 1.047) * 0.52])), t(Rohr(0.06, 0.06, 0.34, 6), 0x5cc8ff, [0, 0.98, 0])]), netz([t(new THREE.OctahedronGeometry(0.12), 0xffd23f, [0, 1.28, 0], [0, 0, 0], [0.8, 1.4, 0.8])], licht));
const KAPPE = { 'BERGMANN': 0xffc928, 'GÄRTNER': 0x35c27a, PILOT: 0x3f8cff, FORSCHER: 0x9b5cff, MECHANIKER: 0xff7a2f, FUNKER: 0xe8344e };

// ---------- Was am Schild steht. Wie lange eine Tat braucht, rechnet ablauf.js aus ----------
// Nennt der Schritt den Bau schon („Stadion mit Dach“, „Kleiner Rover“, „Zehn Kuppeln“), steht der Name nicht zweimal da. Ist er nur ein Stück vom Namen (der erste „Donut“ der „Donut-Station“), reicht der Name allein
const gross = s => s[0] + s.slice(1).toLowerCase(), nennt = (n, t) => { const l = t.split(' ').at(-1); return t.length <= 18 && (l.endsWith(n) || (l.startsWith(n) || n.startsWith(l)) && Math.abs(l.length - n.length) < 3); };
export const beschriftet = (name, text) => { const n = name.toLowerCase(), t = text.toLowerCase(); return t.startsWith(n) ? text.length <= 22 || text[name.length] !== ' ' ? text : `${name}: ${text.slice(name.length + 1)}` : n.startsWith(t) || n.endsWith(t) ? name : nennt(n, t) ? text : `${name}: ${text}`; };
export const schrittText = s => s.art === 'rakete' ? `neue Rakete: ${s.name}` : beschriftet(s.art === 'teil' ? gross(s.name) : s.name, s.text ?? 'Ausbau ' + s.stufe);

// In der Gruppe sitzt das Schild unten vor dem eigenen Planeten: So steht kein Name näher am Nachbarn, und oben bleibt frei, was gerade passiert
export const schildLage = n => V(0, n > 6 ? -2.75 : n > 3 ? -3.1 : -3.5, 1);
const KNAPP = { pflanzen: t => t, tauchen: t => t.startsWith('springt') ? 'taucht' : t, training: t => t.replace(/^gräbt jetzt (.+) aus$/, '$1'), labor: t => t.replace(/^Rakete (.+) zurück$/, '$1'), konzert: t => t.replace(/^gibt ein /, '').replace(/ Nachbarn? /, ' '), geschaeft: t => t, stern: t => t.replace(/^Stern gibt /, ''), park: t => t.replace(/ Nachbarn? /, ' '), zug: t => t.replace(/^wartet auf den /, ''), museum: t => t };
// Bei sechs oder neun Planeten passen nur ein paar Worte aufs Schild, nie ein halber Satz: „Beiboot“ statt „in deiner Farbe“
export const knapp = (art, text) => { const [a, b] = text.split(': '), kurz = KNAPP[art]; return kurz ? kurz(b ?? a) : art === 'angeln' ? (b ?? a).split(', ')[0] : !b ? art === 'bau' && text.length > 18 ? text.split(' ')[0] : text : art === 'graben' || art === 'kochen' ? b : (art === 'bau' || art === 'tier') && a !== 'neue Rakete' && b.length <= 18 && !/^\p{Ll}/u.test(b) ? b : a; };
// Im Spaziergang: so viele Sekunden nach der Ankunft ist die Kamera ganz nah an dem Bau, um den es geht, kurz danach hüpft er
const ZEIGT = 2.5, HUEPFT = ZEIGT + 0.2;
// So viele Sekunden nach Beginn der Tat platzt ein Geschenk auf, wenn der Planet allein im Bild steht. d: Dauer der Tat
export const platzt = d => klemm(d * 0.32, 0.5, 1.45);
export class Station {
  // e: { nr, name, vorher, nachher, taten } oder nur { nr, name, bild }. je: wie lange die Kamera da ist, ab: ab wann, seite: -1 steht links im Bild, 1 rechts
  // gruppe: so viele Planeten stehen zusammen im Bild, dann bewegt sich am Planeten nur, was gerade getan wird. geteilt: Alles Bewegliche legt erst belebe() an, in Häppchen
  constructor(e, { buehne, je = 2.4, ab = 0, vorlauf = vorlaufVon(je), einfach = false, seite = -1, gruppe: anzahl = 1, geteilt = false, knapp: eng2 = 99, zugleich = -1 } = {}) {          // knapp: So viele Sekunden dürfen alle Taten zusammen höchstens dauern, weil die Kamera dann weiterfliegt. zugleich: Nummer der wichtigsten Tat, alle anderen laufen nebenher
    Object.assign(this, { e, b: buehne, je, ab, einfach, seite, viele: anzahl }); const still = anzahl > 1, eng = anzahl > 3; this.g = new THREE.Group(); this.da = new Set(); this.sofort = [];
    const tt = e.taten ?? [], v = this.vorher = tt[0]?.vorher ?? e.bild, n = this.nachher = tt.at(-1)?.nachher ?? e.bild; this.stufe = v.stufe; this.zwei = v.zweiter ?? 0; this.rahmen = v.teile?.NAMENSSCHILD ?? 0; this.text = '';
    this.fort = !tt.length && !e.frei && anzahl === 1 && gibtWelt(v.flug?.ziel) ? v.flug.ziel : null;           // Wer unterwegs ist, steht im Spaziergang auf seiner Reisewelt
    // Im Spaziergang geht es um einen bestimmten Bau (zeigt): Das Schild nennt ihn, und die Kamera zeigt ihn genau so, als wäre er gerade fertig geworden
    const zeigt = this.zeigt = !tt.length && !e.frei && anzahl === 1 && !this.fort && e.zeigt?.stufe > 0 ? e.zeigt : null;
    // Neu gebaut: Verändert es den ganzen Planeten oder steht rundherum, bekommt es seinen großen Auftritt (riesig). allein: Der Planet ist leer wie beim großen Auftritt, die Kamera kommt trotzdem nah heran
    // Vor dem ersten Großen bleibt etwas Zeit (pause), sonst verschwände das Gewöhnliche davor gleich wieder. Der Dienst schickt das Große immer zuletzt (dienst/regie/gross.mjs)
    const neustes = anzahl === 1 ? tt.findLast(m => m.art === 'bau') : null, ganz = neustes || zeigt ? geltendAn(n, zeigt ? [zeigt.name] : tt.flatMap(m => (m.schritte ?? []).map(s => s.name))).da : null, umbau = s => ganz.has(s.name) && !!ganzVon(s.name, s.stufe), allein = s => !!AUSSEN[s.name]?.allein && !umbau(s), riesig = s => s.art === 'bau' && (s.name === 'Rover' || !!AUSSEN[s.name]?.rundum || allein(s) || umbau(s));
    const pause = neustes?.schritte.findIndex(riesig) > 0 ? atempause(je) : 0, { plan, ende } = tatenplan(tt, { je, vorlauf, knapp: eng2, neustes, pause, zugleich: zugleich >= 0 }); this.plan = plan.map(x => ({ ...x, text: '' })); this.ende = ende; this.nur = this.plan[zugleich] ?? null;
    // Was sich ändert, zeigt die Station selbst: je Ding alle Fassungen von vorher bis nachher
    const F = this.fassungen = new Map(), fassung = (k, art, start) => { if (!F.has(k)) F.set(k, { art, liste: [{ stand: start, ab: -99 }] }); return F.get(k).liste; }; let rk = { nr: v.rakete, teile: { ...(v.teile ?? {}) }, farbe: v.farbe }, neues = []; const blicke = this.blicke = [];
    for (const x of this.plan) {
      const blicke0 = blicke.length;
      // In einer Gruppe hat jeder nur anderthalb Sekunden. Baut dort jemand mehreres auf einmal, dreht sich der Planet gleich zum Wichtigsten (dem letzten, davon spricht auch das Huhn), und das Schild
      // nennt nur das. Alles andere ploppt danach nebenher auf. Sonst stünde auf dem Schild ein Bau, der gerade hinten steht
      const m = x.m, haupt = anzahl > 1 && m.art === 'bau' && m.schritte.length > 1 ? x.haupt = m.schritte.at(-1) : null, l = haupt ? [...m.schritte.filter(s => s.name === haupt.name), ...m.schritte.filter(s => s.name !== haupt.name)] : m.art === 'bau' ? m.schritte : m.art === 'geschenk' ? m.ersatz ?? [] : [], eins = anzahl === 1 && !!m.klasse, auf = eins ? platzt(x.d) : klemm(x.d * 0.42, 0.45, 1.2), vor = m.art === 'geschenk' ? auf + (eins ? klemm(x.d * 0.3, 0.35, 1.45) : 0) : schritttakt(x.d, haupt ? 1 : l.length).vor, abst = m.art === 'geschenk' ? klemm((x.d - vor) * 0.8 / Math.max(1, l.length), 0.22, 1.3) : schritttakt(x.d, l.length).abst; let davor = -99; if (m.art === 'geschenk') x.auf = x.ab + auf;      // auf: Das Geschenk platzt auf. vor: Das Neue ist da
      x.wechsel = l.map((s, i) => {
        const zeit = x.ab + vor + i * abst + (m === neustes && riesig(s) ? pause : 0); let k = s.name;
        if (s.art === 'rakete' || s.ort === 'rakete') { k = 'RAKETE'; const li = fassung(k, 'rakete', { ...rk, teile: { ...rk.teile } }); if (s.art === 'rakete') rk.nr = s.stufe; else rk.teile[s.name] = s.stufe; li.push({ stand: { ...rk, teile: { ...rk.teile } }, ab: zeit }); }
        else if (s.name !== 'NAMENSSCHILD') fassung(k, s.art === 'bau' ? 'bau' : 'teil', s.stufe - 1).push({ stand: s.stufe, ab: zeit });
        // Erst wenn das Neue eine halbe Sekunde zu sehen war, dreht sich der Planet zum nächsten. Ist er halb herum, nennt das Schild schon den nächsten (schild), sonst stünde dort ein Bau, der gerade nach hinten verschwindet
        let schild = zeit + 0.16; if (!i || (abst > 0.55 && !haupt)) { const dreht = Math.max(zeit - vor, davor + klemm(zeit - davor - 0.6, 0.25, 0.5)); blicke.push([dreht, UEBERALL.has(k) || k === 'FAHNE' ? 'ARBEIT' : k]); schild = Math.min(schild, dreht - 0.06 + 0.5 * Math.min(0.7, 0.2 * je)); } davor = zeit; return { zeit, k, s, schild };
      }); if (m.art === 'bau' && anzahl === 1) neues = x.wechsel;
      if (m.ding && (m.ding.bis > m.ding.von || andereWelt(m))) { x.burst = x.ab + vor; if (VERWANDELT[m.ding.name]) this.verwandelt = x.burst; else fassung(m.ding.name, 'ding', m.ding.von).push({ stand: m.ding.bis, ab: x.burst }); }
      // Haustier: Beim Einzug steht erst ein Karton da, wo vorher vielleicht ein anderes Tier war. Beim Füttern bekommt dasselbe Tier etwas Neues
      if (m.tier) { const k = m.tier, alt = k.zieht ? (k.statt ? [k.statt, m.vorher?.tiere?.[k.statt] || 1] : null) : [k.art, k.von || 1], li = fassung('TIER', 'tier', alt); x.da = x.ab + klemm(x.d * 0.42, 0.5, 1.9); if (k.zieht) li.push({ stand: null, ab: x.ab + (alt ? 0.35 : 0) }); if (k.zieht || k.bis > k.von) li.push({ stand: [k.art, k.bis], ab: x.da }); blicke.push([x.ab, 'TIER']); }
      // Neuer Lack: Hinter der Farbwolke wird die Rakete ausgetauscht
      if (m.art === 'farbe') { const li = fassung('RAKETE', 'rakete', { ...rk, teile: { ...rk.teile } }); rk.farbe = m.farbe ?? m.nachher?.farbe; x.malt = x.ab + x.d * WIRKT.farbe; li.push({ stand: { ...rk, teile: { ...rk.teile } }, ab: x.malt, sanft: true }); }
      if ((['graben', 'job', 'geschenk', 'aufstieg'].includes(m.art) || (m.art === 'helfen' && m.huhn)) && !l.length) blicke.push([x.ab, 'ARBEIT']); if (WERKTATEN.has(m.art)) blicke.push([x.ab, m.art]); if (['landung', 'start', 'rueckkehr', 'besuch', 'farbe'].includes(m.art) || (m.art === 'helfen' && !m.huhn)) blicke.push([x.ab, 'RAKETE']); if (this.nur && x !== this.nur) blicke.length = blicke0;
    }
    if (zeigt) { fassung(zeigt.name, 'bau', zeigt.stufe); neues = [{ zeit: ZEIGT, k: zeigt.name, s: { art: 'bau', ...zeigt } }]; }
    // An alles, was keinen großen Auftritt bekommt, fährt die Kamera nah heran
    this.solo = neues.filter(w => riesig(w.s)).map(w => ({ zeit: w.zeit, k: w.k, stufe: w.s.stufe })); if (neues.length) this.nahe = neues.filter(w => !RUNDUM.has(w.k) && (!riesig(w.s) || allein(w.s))).map(w => ({ zeit: w.zeit, k: w.k, probe: PROBE.has(w.s.name) }));
    // Auch an alles andere fährt sie heran: an den Arbeitsplatz, wo gegraben und ausgepackt wird, und an die Rakete, wenn sie landet oder startet
    if (anzahl === 1 && !einfach) { const orte = this.plan.flatMap(x => x.m.art === 'geschenk' ? [{ zeit: x.auf, k: 'GABE' }, ...(x.wechsel.length ? [{ zeit: x.wechsel[0].zeit + 0.2, k: 'RAKETE' }] : x.burst && x.burst !== this.verwandelt ? [{ zeit: x.burst + 0.25, k: 'DING', ding: x.m.ding.name }] : [])] : tatort(x.m) ? [{ zeit: x.ab + Math.min(0.8, x.d * 0.3), k: tatort(x.m) }] : []).map(x => ({ ...x, tatort: true })); if (orte.length) this.nahe = [...(this.nahe ?? []), ...orte].sort((a, b) => a.zeit - b.zeit).filter((x, i, l) => !i || x.k !== l[i - 1].k); }
    // Der Rover fährt ohne Pause. Damit er bei seinem großen Auftritt vorn ist und nicht gerade hinter dem Planeten, fährt er entsprechend früher oder später los (fahrt, in Sekunden)
    const rover = this.solo.filter(x => x.k === 'Rover'), F0 = modellVon('Rover').fahrt; this.fahrt = rover.length ? (F0.mitte(rover.at(-1).stufe) - F0.ab) / F0.tempo - (rover[0].zeit - 0.25 + this.auftrittBis()) / 2 : 0;
    const fest = [...(tt.some(m => this.brauchtPlatz(m)) ? ['WERK'] : []), ...(anzahl === 1 && tt.some(m => m.pokal) ? ['POKAL'] : []), ...tt.filter(m => WERKTATEN.has(m.art)).map(m => m.art)];          // Was am Arbeitsplatz steht, macht dort allem anderen Platz. Einen neuen Pokal stellt die Station selbst auf
    const p = this.planet = this.fort ? new Welt(this.fort, n) : new Planet(n, { ohne: [...F.keys(), ...fest], rakete: false, einfach, still, eng, geteilt, solo: einfach ? [] : this.solo.map(x => x.k), nah: einfach ? [] : (this.nahe ?? []).filter(x => x.k !== 'FAHNE' && !NURNAH.has(x.k) && !this.solo.some(y => y.k === x.k)).map(x => [x.k, F.get(x.k)?.liste.at(-1).stand ?? 1]) }); this.g.add(p.g); if (this.fort) this.forscher = new Forscher(p.kern);
    if (this.verwandelt) { this.alt = new Planet(v, { ohne: [...F.keys(), ...fest], rakete: false, still, eng, geteilt }); this.g.add(this.alt.g); }
    const neueTeile = this.plan.flatMap(x => x.wechsel.map(w => w.s.name)).reverse(); for (const [k, f] of F) for (const y of f.liste) { const s = y.stand; if (f.art === 'tier' ? !s : f.art !== 'rakete' && !(s > 0)) continue; y.o = f.art === 'tier' ? p.tier(...s) : f.art === 'bau' ? new Bauwerk(p, k, s, true) : f.art === 'teil' ? p.teil(k, s) : f.art === 'ding' ? p.ding(k, s) : new Standrakete(p, s.nr, raketenteile(s.teile, n.vorn, neueTeile), false, s.farbe); if (f.art === 'bau') y.o.haenge(); }
    // Neuer Pokal: Erst wächst er riesig aus dem Boden, dann steht der beste an seinem Platz
    const preis = anzahl === 1 && !this.fort ? this.plan.find(x => x.m.pokal) : null, stelle = q => q && this.steh(pokal(q.stufe, q.was).g, p.platzVon('POKAL'), 0.92); if (preis) this.pokale = { ab: preis.ab + preis.d * 0.8 + 0.7, ist: preis.m.pokal, alt: stelle(v.pokal), feier: stelle(preis.m.pokal), neu: stelle(n.pokal), bleibt: n.pokal?.was === preis.m.pokal.was && n.pokal.stufe === preis.m.pokal.stufe };
    // Wann hier etwas passiert, und wie die Kamera dabei fährt (fahrt.js)
    this.fahrtart = anzahl === 1 ? neueFahrt(e.fahrt) : null; this.punkte = this.plan.flatMap(x => x.wechsel.length ? [x.wechsel.at(-1).zeit] : [x.malt ?? x.da ?? x.auf ?? x.ab + x.d * (WIRKT[x.m.art] ?? 0.46)]); if (this.pokale) this.punkte.push(this.pokale.ab);
    const anDerRakete = F.has('RAKETE'); if (!anDerRakete) F.set('RAKETE', { art: 'rakete', liste: [{ stand: { nr: n.rakete, teile: n.teile }, ab: -99, o: new Standrakete(p, n.rakete, raketenteile(n.teile, n.vorn)) }] });
    // Bis zur Verwandlung steht alles, was die Szene selbst zeigt, auf dem alten Planeten, auch die Rakete, danach auf dem neuen
    this.umzug = []; if (this.alt) for (const f of F.values()) for (const y of f.liste) for (const g of [y.o?.g, y.o?.ganzes, y.o?.neben]) { const wo = WOHIN.find(q => g?.parent && g.parent === p[q]); if (wo) this.umzug.push([g, this.alt[wo], p[wo]]); }
    // Boxenstopp: Ist die Rakete eigentlich unterwegs und bekommt etwas Neues, kommt sie kurz vorbei und fliegt danach weiter. Bei allem anderen (GRABEN, ANGELN) bleibt ihr Platz leer
    this.stopp = !!v.flug && !this.fort && anDerRakete && !tt.some(m => ['landung', 'start', 'rueckkehr'].includes(m.art)); this.weg = (!!v.flug && !this.fort && !this.stopp) || tt[0]?.art === 'landung'; this.fliegt = null; for (const x of this.plan) x.lauf = TAT[x.m.art]?.(this, x) ?? (() => {});
    this.ziele = blicke.map(([zeit, k]) => [zeit, WERKTATEN.has(k) ? seeblick(p, k) : p.ziel(k)]); if (!this.ziele.length) this.ziele.push([0, this.zeigt ? p.ziel(this.zeigt.name) : [0, 10]]); p.dreheAuf(this.ziele[0][1]); this.alt?.dreheAuf(this.ziele[0][1]); this.stell(-9);
  }
  // Passiert diese Tat am Arbeitsplatz? Dann ist dort so lange nichts anderes
  brauchtPlatz(m) { return tatort(m) === 'ARBEIT' || m.art === 'geschenk' || (m.schritte ?? []).some(s => UEBERALL.has(s.name)); }
  *belebe() { for (const p of [this.planet, this.alt]) if (p?.belebe) yield* p.belebe(); }
  einmal(k, wann, f) { if (wann && !this.da.has(k)) { this.da.add(k); f(); } }
  // Klang zu dem, was hier gerade passiert, nur solange die Kamera da ist
  hoer(name, o) { if (this.t > -0.35 && this.t < this.je + 0.3) hoer(name, { x: this.links ?? 0, ...o }); }
  // Klang, dessen Treffer auf den Zeitpunkt um fällt. u: jetzt, in derselben Zählung
  klingt(k, um, u, name, o) { const n = name + k; if (this.t < -0.3 || u < um - vorlauf(name) || this.da.has(n)) return; this.da.add(n); if (u < um + 0.3) this.hoer(name, { in: um - u, ...o }); }
  // Etwas auf einen Platz stellen, dreht sich mit dem Planeten
  // Beim großen Auftritt verschwindet es mit allem anderen, nur wer gerade baut, bleibt da (bleibt)
  steh(o, platz, g = 1, dreh = 0, hoch = 0) { const h = new THREE.Group(), auf = wo => lage(richtung(wo), R + (this.planet.huegel?.(wo) ?? 0) + hoch, g, dreh); auf(platz).decompose(h.position, h.quaternion, h.scale); h.add(o); h.mass = g; h.stell = k => { if (!h.bleibt) k *= 1 - (this.leer ?? 0); h.visible = k > 0.001; h.scale.setScalar(Math.max(0.0001, g * k)); }; h.nach = ziel => { auf(ziel).decompose(h.position, h.quaternion, HILFE); }; this.planet.kern.add(h); return h; }
  // Neben einem Bau außerhalb schwebt das Küken auf einer kleinen Scheibe. nach(k): 0 steht daneben, 1 ist zur Seite geflogen
  schwebe(o, name, g = 0.5) { const { staub } = aussenlage(name, this.planet.stand), h = new THREE.Group(), s = netz([t(Rohr(0.62, 0.5, 0.14, 14), 0x8c5ad6, [0, -0.08, 0]), t(Rohr(0.66, 0.66, 0.07, 14), 0xffc928, [0, 0.0, 0])]), l = netz([t(Kegel(0.3, 0.5, 10), 0x8fe6ff, [0, -0.36, 0], [PI, 0, 0])], licht); h.add(o, s, l); h.stell = k => { const N = this.nahBild; h.visible = k > 0.001; h.scale.setScalar(Math.max(0.0001, g * k * (N ? misch(1, klemm(N.weit / 9.5, 0.55, 1), N.g) : 1))); }; const seite = staub.x < -2 ? 1 : -1, blick = this.nahe?.length && !this.einfach ? aussenblick(name, this.fassungen.get(name).liste.at(-1).stand, this.planet.stand) : null, weit = blick?.weit ?? 10, vorn = staub.clone().add(V(seite * klemm(0.2145 * (weit - 1.3) - 0.45, 0.9, 1.9), -0.85, 1.3)); if (blick) insBild(vorn, blick.mitte, weit, 0.7 * g * klemm(weit / 9.5, 0.55, 1));          // Von nahem steht es ganz im Bild, nicht halb am Rand
     h.nach = k => h.position.copy(staub).add(V(seite, -0.2, 0.9)).lerp(vorn, k); h.nach(0); this.planet.um.add(h); return h; }
  platz(name) { return this.planet.platzVon(name); }
  normal(name) { return this.woIst(name, 1).sub(this.woIst(name, 0)).normalize(); }
  // Wo etwas gerade steht, hoch darüber. Alles hat seinen Platz, nur der Rover fährt herum
  woIst(name, hoch) { const o = name === 'Rover' ? this.fassungen.get(name)?.liste.at(-1).o?.um[0] : null; if (!o) return this.planet.ort(name, hoch); const m = this.planet.g.getWorldPosition(V(0, 0, 0)), p = o.getWorldPosition(V(0, 0, 0)); return p.addScaledVector(m.subVectors(p, m).normalize(), hoch); }
  // Einzelbild: Die Kamera fährt an das heran, was gerade neu ist, und am Ende wieder zurück. Gibt { g, p, weit, links } oder null: g wie weit (0 bis 1), p die
  // Mitte des Neuen im Raum, weit der Abstand der Kamera, links: Das Schild rückt an den linken Rand (1) oder an den rechten (-1), damit es das Neue nicht verdeckt
  fokus(T) {
    const z = T - this.ab, N = this.nahe, g = this.naehe(T); this.dicht = 0; if (g <= 0) return this.nahBild = null; let aus = null; const an = {};
    for (const n of N) { const o = this.blickt(n), u = aus ? weich(n.zeit - 0.4, n.zeit + 0.1, z) : 1; for (const k in an) an[k] *= 1 - u; an[n.k] = (an[n.k] ?? 0) + u; if (!aus) aus = o; else if (u > 0) { aus.p.lerp(o.p, u); aus.weit = misch(aus.weit, o.weit, u); aus.links = misch(aus.links, o.links, u); } } aus.g = g; aus.an = an; aus.platz = Object.entries(an).reduce((n, [k, y]) => n + (k === 'GABE' || k === 'DING' ? 0 : y), 0);
    // Es ist immer der ganze Planet zu sehen, mit Rand drumherum: Die Kamera schaut nur ein Stück weit zu dem hin, worum es geht, und kommt nicht näher als NAH
    const m = this.mass ?? 1, c = this.g.getWorldPosition(V(0, 0, 0)); this.weite ??= Math.max(reichweite(this.nachher), this.hochstadt ? 1.12 : 1); const c0 = nahdran(this.fahrtart, z, this.je, this.punkte) * (1 - (this.leer ?? 0)) * (this.gast || this.fort || Object.keys(an).some(k => an[k] > 0 && istAussen(k)) ? 0 : 1), dort = c0 > 0 ? aus.p.clone() : null; this.dicht = c0; aus.weit = Math.max(aus.weit, NAH * this.weite * m) * (1 - 0.27 * c0); aus.p.set(c.x + 0.25 * (aus.p.x - c.x), c.y + 1.75 * m + 0.12 * (aus.p.y - c.y), c.z); if (dort) aus.p.lerp(dort, 0.5 * c0); return this.nahBild = aus;
  }
  naehe(T) { const z = T - this.ab, N = this.nahe; if (!N?.length || this.einfach) return 0; const e = N.at(-1), dann = this.solo.find(x => x.zeit > e.zeit), bis = dann ? Math.max(e.zeit + 0.5, dann.zeit - 1.1) : Math.max(e.zeit + 0.9, Math.min(this.je - 1.7, e.tatort ? 99 : e.zeit + (e.probe ? 3 : 2.6))); return weich(N[0].zeit - 1.05, N[0].zeit - 0.05, z) * (1 - (this.bleibtNah && !dann ? 0 : weich(bis, bis + 1.1, z))); }
  // Im Rundflug steht ein großer Planet kleiner da (mass), dann kommt die Kamera entsprechend näher
  blickt({ k, probe, ding }) {
    const m = this.mass ?? 1;
    // Ein Geschenk platzt vor dem Planeten auf, danach geht es dorthin, wo jetzt das Neue steht
    if (k === 'GABE' || k === 'DING') return { p: this.g.localToWorld(k === 'GABE' ? V(0.1, 1.9, 3.4) : V(0, 0.9, 0).lerp(this.planet.dingort(ding), 0.4)), weit: (k === 'GABE' ? 18.5 : 17.5) * m, links: 0 };
    if (k === 'FAHNE') return { p: this.planet.ort(k, 0).add(V(-0.35, 1.45, 0).multiplyScalar(m)), weit: 16.5 * m, links: -1 };
    if (k === 'ARBEIT' || k === 'TIER') return { p: this.planet.ort(k, 0.95), weit: 16.5 * m, links: 0 };
    if (istAussen(k)) { const { mitte, weit } = aussenblick(k, this.fassungen.get(k).liste.at(-1).stand, this.planet.stand); this.planet.um.updateWorldMatrix(true, false); return { p: this.planet.um.localToWorld(mitte.clone()), weit: weit * m, links: 0 }; }
    if (k !== 'RAKETE') { const { ueber, heb, weit } = nahblick(this.planet, k, this.fassungen.get(k).liste.at(-1).stand); return { p: this.planet.ort(k, ueber).addScaledVector(heb, m), weit: weit * m, links: 0 }; }
    let h = 1.9; for (const y of this.fassungen.get('RAKETE').liste) { const q = y.o.g.userData; h = Math.max(h, (q.hoch + q.fuss) * q.mass); } return { p: this.planet.ort('RAKETE', h / 2 + 0.7 * (this.hub ?? 0)), weit: klemm(4.82 * (h + (probe ? 1.1 : 0.3)), 16.5, 20) * m, links: 1 };
  }
  // Um welche Bauten geht es in dieser Szene?
  get themen() { return this.zeigt ? [this.zeigt.name] : this.plan.flatMap(x => (x.m.schritte ?? []).map(s => s.name)); }
  // Zeigt die Szene eine Stadt mit Türmen, rückt das Schild über deren Spitzen
  get hochstadt() { return (this.fassungen.get('Stadt')?.liste.at(-1).stand ?? 0) >= 13; }
  get schildplatz() { return this.schildort ??= (() => { const o = schildAn(this.nachher, this.themen); if (this.hochstadt) o.y = Math.max(o.y, 5.9); return o; })(); }
  get rakete() { let o = null; for (const y of this.fassungen.get('RAKETE').liste) if (y.ab <= this.t) o = y.o; return o; }

  // Haustier und Rakete stehen vorn. Dreht sich der Planet so weit, dass sie ganz oben am Rand stehen, steckten Kopf und Spitze im gelben Schild: Dann macht sich das Tier halb so groß (sitzt das Schild höher, nur ein wenig kleiner), die Rakete so klein, dass ihre Spitze unter dem Schild bleibt
  get kleinst() { return this.raketenmass ??= Math.min(0.6, 1.3 / Math.max(1, ...this.fassungen.get('RAKETE').liste.map(y => y.o ? (y.o.g.userData.hoch + y.o.g.userData.fuss) * y.o.g.userData.mass : 0))); }
  geduckt(wer) { const p = this.planet; HILFE.copy(p.richtungVon(wer)).applyAxisAngle(OBEN, p.kern.rotation.y).applyAxisAngle(QUER, p.nick.rotation.x); return 1 - (1 - (wer === 'RAKETE' ? this.kleinst : this.schildplatz.y > 6 ? 0.8 : 0.5)) * weich(0.72, 0.95, HILFE.y * 0.973 - HILFE.z * 0.232); }          // die Kamera schaut 13,4 Grad von oben
  stell(zeit) {
    const N = this.nahBild, beiseite = N ? 1 - N.g * Object.entries(N.an).reduce((n, [x, y]) => n + (istAussen(x) ? 0.74 : x === 'Startrampe' ? 0.5 : 0) * y, 0) : 1, da = this.platzda = beiseite * (1 - (this.leer ?? 0)) * this.geduckt('RAKETE'), tier = (1 - (this.leer ?? 0)) * this.geduckt('TIER');          // Fährt die Kamera nach draußen, duckt sich auch die Rakete. Geht es um ihre Rampe, wird sie halb so groß. Beim großen Auftritt verschwindet sie
    this.t = zeit; for (const [k, f] of this.fassungen) { let jetzt = 0; f.liste.forEach((y, i) => { if (y.ab <= zeit) jetzt = i; }); f.liste.forEach((y, i) => { if (!y.o) return; const sicht = i === jetzt ? (y.ab < -90 ? 1 + (k === this.zeigt?.name ? this.huepfer(zeit) : 0) : misch(f.art === 'tier' || y.sanft || (f.art === 'ding' && f.liste[i - 1]?.stand > 0) ? 0.72 : 0, 1, plopp((zeit - y.ab) / 0.42))) : 0; if (k === 'RAKETE') { if (!this.fliegt) y.o.stell(this.weg ? 0 : sicht * da); else if (i !== jetzt) y.o.stell(0); } else y.o.stell(k === 'TIER' ? sicht * tier : sicht); }); } this.planet.zutaten?.TIER?.stell(tier); for (const k of ['WERK', 'POKAL', 'WERK2', 'WERK3']) this.planet.zutaten?.[k]?.stell((1 - (this.leer ?? 0)) * this.geduckt(k)); for (const k of ['STERN', 'ZUG']) this.planet.zutaten?.[k]?.stell(1 - (this.leer ?? 0));
    if (this.alt) { const neu = zeit >= this.verwandelt; if (neu !== this.umgezogen) { this.umgezogen = neu; for (const [g, vorher, nachher] of this.umzug) (neu ? nachher : vorher).add(g); } this.alt.g.visible = zeit < this.verwandelt; this.planet.g.visible = zeit >= this.verwandelt; const q = zeit - this.verwandelt; if (q >= 0) this.planet.g.scale.setScalar(misch(0.8, 1, plopp(q / 0.5))); }
  }
  // Zwei kleine Hüpfer, sobald die Kamera da ist
  huepfer(zeit) { const u = zeit - HUEPFT; return u > 0 && u < 1.1 ? 0.14 * Math.abs(Math.sin(u / 0.55 * PI)) * (1 - u / 1.5) : 0; }
  schritt(T, dt) {
    const zeit = T - this.ab, p = this.planet; if (zeit < -9 || zeit > this.je + 5) return; this.t = zeit;
    // Blick: erst dahin, wo die erste Tat passiert, dann zur nächsten
    const z = this.ziele; let a = z[0][1]; for (let i = 1; i < z.length; i++) { const u = weich(z[i][0] - 0.12, z[i][0] + Math.min(0.7, 0.2 * this.je), zeit); if (u > 0) a = [a[0] + kurz(z[i][1][0] - a[0]) * u, misch(a[1], z[i][1][1], u)]; } p.dreheAuf(a); this.alt?.dreheAuf(a);
    if (this.solo.length && !this.einfach) this.auftritt(zeit);
    this.stell(zeit); p.schritt(AN + zeit); this.alt?.g.visible && this.alt.schritt(AN + zeit); for (const [k, f] of this.fassungen) for (const y of f.liste) if (y.o?.g.visible) y.o.schritt(AN + zeit + (k === 'Rover' ? this.fahrt : 0));
    this.text = this.fort ? `erkundet: ${this.fort}` : this.zeigt ? schrittText({ art: 'bau', ...this.zeigt }) : ''; if (this.zeigt) this.einmal('zeigt', zeit >= HUEPFT, () => { this.b.spritz(this.woIst(this.zeigt.name, 1.2), 10); this.hoer('plink', { staerke: 0.45 }); }); if (this.fort) siehUm(this.forscher, zeit + 8); let davor = null; for (const x of this.plan) { const u = zeit - x.ab; x.lauf(u, dt); if (this.nur ? x === this.nur : u > (davor?.m.fund ? -0.1 : -0.6) || !this.text) { this.text = x.text; this.art = x.m.art; } davor = x; if (x.m.aufstieg && u >= x.d * 0.72) this.aufstieg(x, u - x.d * 0.72); this.zweiter(x, u - x.d * 0.72); if (x.m.gewachsen) this.waechst(x, u - x.d * 0.76); if (x.m.level && this.viele === 1) this.levelauf(x, u - x.d * 0.8); }
    if (this.pokale) this.feierPokal(zeit); if (this.stopp && this.viele === 1) this.fliegtWeiter(zeit);
  }
  // Angeln, Kochen und Bauen haben ein eigenes Level. Steigt es, nennt das Schild es am Ende der Tat
  // Der ganze Planet wird größer: Er holt Schwung, dehnt sich, und ringsum fliegt Staub weg. Danach steht es auf dem Schild
  waechst(x, u) {
    if (u < 0) return; const g = this.planet.g; if (u < 1.1) { const k = 1 + (u < 0.18 ? -0.05 * Math.sin(u / 0.18 * PI) : 0.075 * Math.sin((u - 0.18) * 13) * Math.exp(-(u - 0.18) * 5)); g.scale.setScalar(k); this.dehnt = true; } else if (this.dehnt) { this.dehnt = false; g.scale.setScalar(1); } if (this.viele === 1 && u > 0.1 && u < 1.9 && !x.m.pokal) this.text = 'Planet ist gewachsen';
    this.einmal(x.m.art + 'waechst', true, () => { this.hoer('waechst'); const o = g.getWorldPosition(V(0, 0, 0)); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.28, r = V(Math.cos(a), Math.sin(a), 0.25); this.b.fu.wirf(o.clone().addScaledVector(r, 3.1), r.clone().multiplyScalar(wuerfel(1.6, 3)), { g: wuerfel(0.18, 0.34), leben: 1.3, fall: 0.5, farbe: [0xffe27a, 0xffffff, 0xd8b98a][i % 3] }); } });
  }
  levelauf(x, u) { const { was, bis } = x.m.level; if (u < 0) return; if (!(x.m.aufstieg && u < 0.9)) this.text = `${LEVELNAME[was]} ${bis}`; this.einmal('level' + was + bis, true, () => { this.hoer('plink', { tempo: LEITER[Math.min(9, bis)] }); this.b.spritz(this.planet.ort(was === 'bauen' ? x.wechsel?.[0]?.k && !UEBERALL.has(x.wechsel[0].k) ? x.wechsel[0].k : 'ARBEIT' : 'ARBEIT', 1.7), 14, 0.9, [0xffe27a, 0xffffff]); }); }
  feierPokal(zeit) {
    const { ab, ist, alt, feier, neu, bleibt } = this.pokale, q = zeit - ab, k = this.geduckt('POKAL'); alt?.stell(q < 0 ? k : 0); feier.stell(q < 0 || q > 2.3 ? 0 : plopp(q / 0.45) * misch(1.95, bleibt ? 1 : 0, weich(1.6, 2.3, q))); feier.children[0].rotation.y = q > 0 ? 6.28 * weich(0, 1.5, q) : 0; neu?.stell(q > 2.3 ? k * (bleibt ? 1 : plopp((q - 2.3) / 0.35)) : 0); if (q < 0) return;
    this.text = `Pokal in ${POKALNAME[ist.stufe]}`; this.klingt('p', 0.45, q, 'pokal'); this.einmal('pokal', true, () => { const o = this.planet.ort('POKAL', 1.4); this.b.wolke(this.planet.ort('POKAL', 0.2), this.normal('POKAL'), 0.8, 12); this.b.spritz(o, 26, 1.1, [[0xe0a066, 0xffe27a], [0xf1f5ff, 0xb9c4d8], [0xffe27a, 0xffffff]][ist.stufe - 1]); });
  }
  // Nach dem Boxenstopp hebt die Rakete wieder ab, sobald alles zu sehen war
  fliegtWeiter(zeit) { const ab = Math.max(this.ende ?? 0, this.je - 1.5), u = zeit - ab, rk = this.rakete; if (!rk || u < 0) return; const e = klemm((u - 0.25) / 1.2); this.klingt('weiter', 0.2, u, 'start', { staerke: 0.7 }); if (e >= 1) { this.fliegt = null; this.weg = true; rk.stell(0); return; } this.fliegt = this; const { p0, n } = fliege(this, rk, e * e, [7, 2, -12]); brenne(rk.g, u, klemm(u / 0.25)); this.text = 'fliegt weiter'; if (e < 0.4) this.b.dampf(p0.clone().addScaledVector(n, -0.7), n); }
  auftrittBis() { const e = this.solo.at(-1).zeit; return this.je < 4.6 ? this.je + 0.3 : Math.max(e + 1.9, Math.min(e + 3.2, this.je - 1.7)); }
  // Der große Auftritt: Kurz bevor das Neue da ist, weicht alles andere, und kommt erst wieder, wenn man es gesehen hat. Ist die Kamera nur kurz da, bleibt es weg
  auftritt(zeit) {
    const S = this.solo, a = S[0].zeit, kurz = this.je < 4.6, bis = this.auftrittBis(); this.leer = weich(a - (kurz ? 0.6 : 1.2), a - (kurz ? 0.1 : 0.25), zeit) * (1 - weich(bis, bis + 0.9, zeit)); this.planet.weiche(this.leer);
    this.klingt('weg', a - 0.6, zeit, 'flitzer', { staerke: 0.55, tempo: 0.8 }); if (!kurz) this.klingt('wieder', bis + 0.5, zeit, 'bauplopp', { staerke: 0.6, tempo: 0.8 });
  }
  // Ab Stufe 200 steigt der zweite Planet auf: Er hüpft und sprüht Funken
  zweiter(x, u) { const z = this.planet.zweiter, s = x.m.nachher?.zweiter ?? 0; if (u < 0 || !((x.m.vorher?.zweiter ?? 0) < s)) return; this.zwei = Math.max(this.zwei, s); if (!z) return; if (this.viele === 1) this.text = `Planet 2 ist jetzt Stufe ${s}`; this.einmal('zweiter' + s, true, () => { z.huepfe(); this.hoer('aufstieg', { staerke: 0.7 }); const o = z.g.getWorldPosition(V(0, 0, 0)); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; this.b.fu.wirf(o.clone().add(V(Math.cos(a) * z.r, Math.sin(a) * z.r, 0.5)), V(Math.cos(a) * 1.6, Math.sin(a) * 1.6 + 1, 0.4), { g: wuerfel(0.2, 0.34), leben: 1.3, fall: 1.2, farbe: BUNT[i % 4] }); } }); }
  // Stufe geschafft: Der Planet leuchtet golden auf, Sterne steigen hoch, das Schild zählt weiter
  aufstieg(x, u) {
    if (!x.glanz) { x.glanz = hof(4.15, 0xffc21f, true); this.g.add(x.glanz); } this.stufe = Math.max(this.stufe, x.m.aufstieg.bis); x.glanz.stark(weich(0, 0.18, u) * (1 - weich(0.5, 1.5, u)) * 1.2);
    this.einmal(x, u >= 0, () => { this.hoer('aufstieg'); const o = this.planet.g.getWorldPosition(V(0, 0, 0)); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; this.b.fu.wirf(o.clone().add(V(Math.cos(a) * 3.3, 0.6, Math.sin(a) * 3.3)), V(Math.cos(a) * 0.9, wuerfel(3, 5.4), Math.sin(a) * 0.9), { g: wuerfel(0.16, 0.3), leben: 1.4, fall: 2.2, farbe: BUNT[i % 4] }); } });
  }
  // Serie wächst, während der Planet zu sehen ist: Zahl und Stufe zählen mit, dazu eine Handvoll Herzen und Funken
  zaehle(x) { this.hoer('plink', { tempo: LEITER[Math.min(9, Math.max(0, (x.stand ?? 1) - 1))] }); if (x.stufe > this.stufe) this.stufe = x.stufe; const o = this.planet.ort('ARBEIT', 1.4); this.b.herzen(o.clone(), 6); this.b.spritz(o, 12); }
  schilder() { const o = this.planet.g.getWorldPosition(V(0, 0, 0)), nah = this.nahBild, l = [{ nr: this.e.nr, name: this.e.name, stufe: this.stufe, zweiter: this.zwei, p: o.clone().add(this.viele > 1 ? schildLage(this.viele).lerp(this.schildplatz.clone().multiplyScalar(this.mass ?? 1), this.dran ?? 0) : this.schildplatz.clone().multiplyScalar((this.klein ?? 1) * (this.mass ?? 1))), an: true, gruppe: this.viele > 1 ? this.viele : 0, tat: this.text, knapp: knapp(this.art, this.text), vip: this.nachher.vip, rahmen: this.rahmen, tabu: nah?.g > 0.3 ? nah.p : null, mast: mastspitze(this.planet, (this.fassungen.get('FAHNE')?.liste ?? []).map(y => y.o)) }]; if (this.gast) l.push({ nr: this.gast.nr, name: this.gast.name, stufe: this.gast.stufe, rahmen: this.gast.rahmen, p: this.gastplanet.g.getWorldPosition(V(0, 0, 0)).add(V(0, 5.27 * (this.gastmass ?? 0.56), 0.6)), an: false, tat: this.gast.tat }); if (this.bote?.visible) l.push({ nr: 'bote' + this.e.nr, name: this.e.name, stufe: this.stufe, vip: this.nachher.vip, p: this.bote.getWorldPosition(V(0, 0, 0)).add(V(1.75, 0.75, 0)), an: false, tat: '' }); if (this.viele === 1 && !this.gast) l.push(...zweitesSchild(this.planet, this.e.nr, this.zwei)); return l; }
}
// Der zweite Planet einer Legende trägt sein eigenes kleines Schild, sonst hält man ihn für einen Mond. Ist dort kein Platz, bleibt es weg (anzeige.js)
export const zweitesSchild = (planet, nr, stufe) => { const z = planet.zweiter; if (!z || !(stufe > 0)) return []; const p = z.g.getWorldPosition(V(0, 0, 0)); p.y += z.r * planet.g.scale.y + 0.3; return [{ nr: 'zwei' + nr, name: 'Planet 2', stufe, an: false, tat: '', p }]; };
const kurz = g => ((g + 180) % 360 + 360) % 360 - 180;
// Hier passiert die Tat, dorthin fährt die Kamera
const TATORT = { graben: 'ARBEIT', job: 'ARBEIT', aufstieg: 'ARBEIT', ...Object.fromEntries([...WERKTATEN].map(k => [k, 'ARBEIT'])), landung: 'RAKETE', start: 'RAKETE', rueckkehr: 'RAKETE', farbe: 'RAKETE', tier: 'TIER' }, tatort = m => m.art === 'helfen' && m.huhn ? 'ARBEIT' : TATORT[m.art], LEVELNAME = { bauen: 'Bau-Level', angeln: 'Angel-Level', kochen: 'Koch-Level', pflanzen: 'Garten-Level', tauchen: 'Tauch-Level', training: 'Trainings-Level', labor: 'Labor-Level', konzert: 'Konzert-Level', geschaeft: 'Geschäfts-Level', stern: 'Stern-Level', park: 'Park-Level', zug: 'Zug-Level', museum: 'Museums-Level' }, POKALNAME = ['', 'Bronze', 'Silber', 'Gold'], NURNAH = new Set(['ARBEIT', 'TIER', 'GABE', 'DING']);
// Was überall am Planeten zugleich ist, braucht keinen Blick aus der Nähe. PROBE: Nach diesen Teilen zündet die Rakete einmal kurz
const UEBERALL = new Set(['BEWOHNER', 'LICHTER', 'HIMMEL', 'NAMENSSCHILD']), RUNDUM = new Set(['Rover', ...Object.keys(AUSSEN).filter(k => AUSSEN[k].rundum), ...UEBERALL]), PROBE = new Set(['FEUER', 'MOTOR']);

// Flugbahn vom Startplatz nach draußen: u von 0 (steht) bis 1 (weg). seitlich im Raum
const fp = V(0, 0, 0), fq = V(0, 0, 0), HILFE = V(0, 0, 0), OBEN = V(0, 1, 0), QUER = V(1, 0, 0), quat = new THREE.Quaternion();
// weit: [zur Seite, nach oben, nach hinten, vom Boden weg, Halbmesser eines Loopings]
const bahn = (p0, n, u, weit, aus) => { aus.copy(p0).addScaledVector(n, (weit[3] ?? 13) * u).add(V(weit[0] * u * u * u, weit[1] * u * u, weit[2] * u * u)); if (weit[4]) { const a = 6.283 * klemm((u - 0.1) / 0.32); aus.x -= Math.sin(a) * weit[4]; aus.y += (1 - Math.cos(a)) * 0.35 * weit[4]; } return aus; };
// Verschiedene Flüge: gerade hinaus, als Schraube, mit Looping, zur anderen Seite
const HINAUS = [[7, 2, -12], [6, 2.5, -12], [6, 2, -11, 13, 1.7], [-7, 2.5, -13]], HEREIN = [[-6, 1, -4, 8], [6, 2.5, -8, 9], [-5, 1.5, -5, 9, 1.5], [-2, 3.5, -8, 10]];
function fliege(st, rk, u, weit, dreh = 0) {
  const g = rk.g, { fuss, mass } = g.userData, p0 = st.planet.ort('RAKETE', fuss * mass + (st.planet.bild.bauten?.Startrampe ? 0.12 : 0)), n = st.normal('RAKETE'); bahn(p0, n, u, weit, fp); bahn(p0, n, Math.min(1.1, u + 0.02), weit, fq); fq.sub(fp).normalize();
  g.parent.worldToLocal(g.position.copy(fp)); g.parent.getWorldQuaternion(quat).invert(); g.quaternion.setFromUnitVectors(HOCH, fq).premultiply(quat); if (dreh) g.rotateY(dreh); g.scale.setScalar(mass); g.visible = u < 1; return { p0, n };
}
const ankunft = (st, x, dauer, weit) => { const wie = ablauf(st, x, HEREIN.length); if (wie) weit = HEREIN[wie]; let raus = 0; return (u, dt) => {
  const p = klemm((u + 0.35) / dauer), e = 1 - Math.pow(1 - p, 2.5), rk = st.rakete; if (!rk) return; if (p >= 1) { if (st.fliegt === x) { st.fliegt = null; st.weg = false; } const q = u + 0.35 - dauer, st2 = Math.exp(-q * 5) * Math.cos(q * 17) * 0.13; rk.stell(st.platzda ?? 1); rk.g.scale.multiply(V(1 + st2, 1 - st2, 1 + st2)); brenne(rk.g, u, 1 - klemm(q * 5)); return; }
  if (u < -0.36) { if (st.weg) rk.stell(0); return; } st.fliegt = x; const { p0, n } = fliege(st, rk, 1 - e, weit, wie === 1 ? 11 * (1 - e) : 0); brenne(rk.g, u, 1); raus += dt * (p > 0.62 ? 30 : 0); while (raus > 1) { raus--; st.b.dampf(p0.clone().addScaledVector(n, -0.7), n); }
}; };

// Der Kran steht dort neben der Baustelle, wo am meisten Platz ist, und lässt seine Last genau darauf herunter. Danach schwenkt er zur Seite, damit man das Neue ganz sieht
function stelleKran(st, am, grad, level) {
  const K = kran(level), L = last(level), arm = K.g.children.at(-1), a = kranarm(level), h = kranhoch(level), seil = netz([t(Rohr(0.014, 0.014, 1, 4), 0x1b1740, [0, -0.5, 0])]), pl = st.planet, hier = richtung(am), andere = [...pl.fenster.plaetze].map(x => richtung(x[1])).concat(['RAKETE', ...(pl.fenster.stadt ? ['Stadt'] : []), ...(pl.bild.tier ? ['TIER'] : []), ...(pl.bild.werke?.length ? ['WERK'] : []), ...(pl.bild.pokal ? ['POKAL'] : [])].map(k => pl.richtungVon(k))).filter(q => q.angleTo(hier) > 0.1);
  const ort = [82, 278, 46, 314].map(k => neben(am, grad, k)).map(o => [o, Math.min(2, ...andere.map(q => q.angleTo(richtung(o))))]).sort((x, y) => y[1] - x[1])[0][0], g = st.steh(K.g, ort, 0.98, 0), v = hier.clone().multiplyScalar(R).sub(g.position).applyQuaternion(g.quaternion.clone().invert()), zu = Math.atan2(-v.z, v.x), seite = v.x > 0 ? 1 : -1; arm.add(seil, L.g);
  return (zeit, fertig, T, an, ende) => { g.stell(an * (1 - weich(0, 0.3, zeit - ende - 0.9))); if (!g.visible) return; const da = weich(fertig - 2.1, fertig - 0.95, zeit), ab = weich(fertig - 1.05, fertig - 0.08, zeit), weg = weich(fertig + 0.05, fertig + 0.95, zeit), lang = misch(misch(0.32, h * 0.62, ab), 0.3, weg); arm.userData.dreh = zu + seite * (0.85 * (1 - da) + 1.35 * weg) + 0.02 * Math.sin(T * 1.7); K.schritt(AN + T); seil.position.set(a - 0.08, 0, 0); seil.scale.set(1, lang, 1); L.g.visible = zeit < fertig + 0.02; L.g.position.set(a - 0.08, -lang - 0.32, 0); L.g.rotation.z = 0.1 * Math.sin(T * 3.1) * (1 - ab); st.klingt('kran', fertig - 1.3, zeit, 'kran'); };
}
const TAT = {
  ...WERKTAT,
  // Neu hier: Die Rakete landet auf dem eigenen Planeten, jemand steigt aus und hüpft
  landung(st, x) {
    const flug = Math.min(2.6, x.d * 0.62), an = ankunft(st, x, flug + 0.35, [-6, 1, -4, 8]), wer = arbeiter(), h = st.steh(wer, neben(st.platz('RAKETE'), 21, 222), 0.62, 0.1);
    return (u, dt) => { an(u, dt); st.klingt('', flug, u, 'landung'); st.klingt('', flug, u, 'aufsetzen'); const q = u - flug; h.stell(plopp((q - 0.12) / 0.35)); wer.children[0].position.y = q > 0.4 ? Math.abs(Math.sin(u * 6)) * 0.45 : 0; wer.children[0].rotation.y = Math.sin(u * 3) * 0.4; st.einmal('gelandet', q > 0, () => { st.b.wolke(st.planet.ort('RAKETE', 0.1), st.normal('RAKETE'), 0.9, 12); }); st.einmal('jubel', q > 0.2, () => { st.b.spritz(st.planet.ort('RAKETE', 1.6), 16); st.hoer('fund', { staerke: 0.8 }); }); x.text = q < 0 ? 'landet gerade' : 'ist gelandet'; };
  },
  graben(st, x) {
    const wie = ablauf(st, x, 4); if (wie) return grabung(st, x, wie);
    const m = x.m, p = st.platz('ARBEIT'), bt = bohrturm(), hk = arbeiter('hacke'), g = st.steh(bt.g, p, 0.95, 0.5), h = st.steh(hk, neben(p, 15.5, 215), 0.6, -0.3), erste = x === st.plan[0]; let raus = 0, T = 0, hieb = 0, runde = 0; x.text = `gräbt${m.fuer ? ' für ' + m.fuer : ''}: +${zahl(m.kristalle)}${m.fuer ? '' : ' Kristalle'}`;
    return (u, dt) => { T += dt; const an = erste ? 1 : plopp(u / 0.35), aus = 1 - weich(0, 0.25, u - x.d - 0.9); g.stell(an * aus); h.stell(an * aus); if (!g.visible) return; const k = (T * 0.85) % 1, tief = k < 0.35 ? weich(0, 0.35, k) : 1 - weich(0.55, 1, k); bt.b.position.y = 1.15 - tief * 1.05; bt.b.rotation.y = T * 13; schlag(hk, T); const hz = Math.floor(T * 1.6 + 0.26), rz = Math.floor(T * 0.85 + 0.7); if (u > -0.3 && u < x.d) { if (hz !== hieb) st.hoer('hacke', { tempo: wuerfel(0.93, 1.07) }); if (rz !== runde && u > 0) st.hoer('kristall'); } hieb = hz; runde = rz; if (u < -0.8 || u > x.d + 0.6) return; raus += dt * (tief > 0.8 ? 34 : u > 0 ? 6 : 0); const n = st.normal('ARBEIT'), o = st.planet.ort('ARBEIT', 0.05); while (raus > 1) { raus--; st.b.kristall(o.clone(), n); } };
  },
  // Ausbau: erst wird gehämmert, dann Staub, und das Neue ploppt heraus
  bau(st, x) {
    const schiff = !!x.m.schiff && x.wechsel[0].k === 'RAKETE', hm = arbeiter(schiff ? 'schluessel' : 'hammer'), erster = x.wechsel[0], ort = k => UEBERALL.has(k) ? 'ARBEIT' : k, aussen = istAussen(erster.k), stadt = erster.k === 'Stadt', [vor, nach] = stadt ? [28, 32] : [16, 28], am = aussen ? null : st.platz(ort(erster.k)), h = aussen ? st.schwebe(hm, erster.k) : st.steh(hm, neben(am, vor, 212), (stadt ? 0.46 : 0.6) * Math.min(1, st.planet.mass), -0.4), probe = x.wechsel.findLast(w => PROBE.has(w.s.name)); let T = 0, hieb = 0, raus = 0, wegvor = 0; h.bleibt = true; const hebt = aussen || erster.k === 'RAKETE' || st.viele > 3 ? null : [stelleKran, stelleLieferung, stelleGeruest, stelleKapsel, stelleDrohnen, stelleDruckring, stelleRichtstrahl][ablauf(st, x, 7)](st, am, stadt ? 33 : 24, x.m.vorher?.level?.bauen ?? 0, stadt);
    return (u, dt) => { T += dt; const zeit = u + x.ab; h.stell(x === st.plan[0] ? 1 : plopp(u / 0.3)); const hz = Math.floor(T * 2.4 + 0.26); if (hz !== hieb && zeit > -0.3 && (x === st.plan[0] || u > 0) && zeit < erster.zeit) { st.hoer(schiff ? 'ratsche' : 'hammer', { tempo: wuerfel(0.94, 1.06) }); if (schiff) st.b.spritz(st.planet.ort('RAKETE', wuerfel(0.4, 1.3)), 4, 0.5, [0xffe27a, 0xffffff]); } hieb = hz; hebt?.(zeit, erster.zeit, T, x === st.plan[0] ? 1 : plopp(u / 0.3), x.d + x.ab); if (zeit < erster.zeit + 0.1) (schiff ? schraube : schlag)(hm, T, schiff ? 1.6 : 2.4); else { hm.children[0].position.y = Math.abs(Math.sin(T * 6)) * 0.45; hm.children[0].rotation.y = Math.sin(T * 3) * 0.4; hm.userData.w.rotation.set(-0.5, 0, 0.15); }
      // Fertig: Das Küken hüpft nach vorne weg, damit es das Neue nicht verdeckt
      const weg = weich(erster.zeit + 0.05, erster.zeit + 0.6, zeit); if (weg !== wegvor) h.nach(aussen ? weg : neben(am, misch(vor, nach, weg), misch(212, 203, weg))); wegvor = weg; const nun = x.haupt ?? (x.wechsel.findLast(w => zeit >= w.schild) ?? erster).s; if (nun !== x.nun) { x.nun = nun; x.text = schrittText(nun); }
      for (const w of x.wechsel) { const o = ort(w.k), n = () => st.normal(o); st.klingt(w.zeit, w.zeit, zeit, w.k === 'RAKETE' ? 'schub' : 'bauplopp'); st.einmal(w, zeit >= w.zeit - 0.07, () => { const g = 0.75 * (istAussen(w.k) ? 1 : st.planet.mass); st.b.wolke(st.woIst(o, 0.35), n(), g, 15); }); st.einmal(w.s, zeit >= w.zeit + 0.16, () => st.b.spritz(st.woIst(o, 1.2), 14)); if (w.k === 'NAMENSSCHILD') st.einmal(w.s.stufe + 'schild', zeit >= w.zeit, () => { st.rahmen = w.s.stufe; const m = st.planet.g.getWorldPosition(V(0, 0, 0)).add(st.schildort ?? V(0.5, 5.1, 1)); for (const q of [-1.6, -0.5, 0.5, 1.6]) st.b.spritz(m.clone().add(V(q, -0.2, 0)), 8); }); }
      // Neuer Motor, neues Feuer: Die Rakete hebt zur Probe kurz ab, sonst sähe man die Flamme erst beim nächsten Flug
      if (probe && !st.fliegt && !st.weg) { const q = klemm((zeit - probe.zeit - 0.35) / 2.6), rk = st.rakete; if (rk && q > 0 && q < 1) { const h = weich(0, 0.3, q) * (1 - weich(0.72, 1, q)); st.hub = 1.75 * h; rk.g.position.addScaledVector(HILFE.copy(rk.g.position).normalize(), st.hub + 0.05 * Math.sin(T * 6) * h); brenne(rk.g, T, klemm(h * 2.4)); st.klingt('probe', probe.zeit + 0.7, zeit, 'schub'); raus += dt * (q < 0.25 ? 26 : 5); const n = st.normal('RAKETE'), p0 = st.planet.ort('RAKETE', 0.1); while (raus > 1) { raus--; st.b.dampf(p0.clone(), n); } } else if (rk) { st.hub = 0; brenne(rk.g, T, 0); } } };
  },
  start(st, x) {
    // Beim vierten Ablauf stottert erst der Motor: ein Hüpfer, eine Rauchwolke, dann geht es doch los
    let raus = 0; const m = x.m, wie = ablauf(st, x, HINAUS.length + 1), stottert = wie === HINAUS.length && x.d > 2.6 ? 0.85 : 0, los = Math.min(0.9, x.d * 0.2) + stottert, dauer = Math.max(1.3, x.d - los); x.text = `fliegt los: ${m.ziel}`;
    return (u, dt) => { const rk = st.rakete; if (!rk || u < 0) return; st.klingt('', los, u, 'start'); const e = klemm((u - los) / dauer); if (e >= 1) { st.fliegt = null; st.weg = true; rk.stell(0); return; } st.fliegt = x; const { p0, n } = fliege(st, rk, e * e, HINAUS[wie] ?? HINAUS[0], wie === 1 ? 16 * e * e : 0), hust = stottert ? klemm((u - 0.2) / 0.55) : 0; if (e === 0) { rk.stell(st.geduckt('RAKETE')); rk.g.position.x += Math.sin(u * 80) * 0.02; if (hust > 0 && hust < 1) rk.g.position.addScaledVector(HILFE.copy(rk.g.position).normalize(), 0.55 * Math.sin(hust * PI)); } if (stottert) { st.klingt('hust', 0.25, u, 'schub', { tempo: 0.8 }); st.einmal('hust', hust >= 1, () => { st.b.wolke(st.planet.ort('RAKETE', 0.3), n, 1, 14); st.hoer('bauplopp', { tempo: 0.7 }); }); } brenne(rk.g, u, stottert && u > 0.55 && u < stottert + 0.15 ? 0 : klemm(u / (los * 0.8 + 0.01))); raus += dt * (e < 0.45 ? 34 : 0); while (raus > 1) { raus--; st.b.dampf(p0.clone().addScaledVector(n, -0.7), n); } };
  },
  // Zurück mit Beute: Landung, Kiste voller Kristalle, manchmal ein Fundstück
  rueckkehr(st, x) {
    const m = x.m, flug = Math.min(2.4, x.d * 0.48), an = ankunft(st, x, flug + 0.35, [-6, 1.5, -5, 9]), p = st.platz('RAKETE'), k = st.steh(kiste(), neben(p, 17, 200), 0.85, 0.2), f = m.fund ? st.steh(fundstueck(m.fund.name), neben(p, 17, 200), 1) : null;
    return (u, dt) => { an(u, dt); st.klingt('r', flug, u, 'landung'); st.klingt('r', flug, u, 'aufsetzen'); const q = u - flug; k.stell(plopp((q - 0.05) / 0.35)); st.einmal('kiste', q > 0.05, () => { st.hoer('kiste'); st.b.spritz(st.planet.ort('RAKETE', 0.9), 12); const o = st.planet.ort('RAKETE', 0.8), n = st.normal('RAKETE'); for (let i = 0; i < 9; i++) st.b.kristall(o.clone(), n, 1.3); }); const z = q - (st.e.taten.length > 1 ? 0.1 : Math.min(0.9, x.d * 0.2)); if (f) { f.stell(plopp(z / 0.45)); f.children[0].position.y = 1.1 + 0.7 * plopp(z / 0.6); f.children[0].rotation.y = -0.2 + Math.sin(u * 1.7) * 0.6; f.children[0].schritt(AN + u); st.einmal('fund', z > 0.1, () => { st.hoer('fund'); const w = V(0, 0, 0); f.children[0].getWorldPosition(w); st.b.spritz(w, 18); }); } x.text = q < 0 ? 'kommt zurück' : f && z > 0.05 ? `findet: ${m.fund.name}` : `bringt mit: +${zahl(m.kristalle)} Kristalle`; };
  },
  // Besuch: Ein kleiner Flitzer saust zum Planeten eines anderen Zuschauers, dort gibt es Herzen
  // hilft: Beim Helfen bringt das Küken Bretter mit, und dort wächst zu zweit ein Häuschen
  besuch(st, x, hilft = false) {
    if (st.viele > 1) { const fl = flitzer(), m = V(0, 0, 0); fl.scale.setScalar(0.62); st.g.add(fl); x.text = `${hilft ? 'hilft' : 'besucht'} ${x.m.gastgeber.name}`; return u => { const a = u * 2.6 + 0.6, r = 3.9; fl.position.set(Math.cos(a) * r, 2.2 + Math.sin(a * 0.7) * 0.9, Math.sin(a) * r * 0.8 + 0.6); fl.rotation.set(0, -a, 0.25); fl.visible = u > -0.4; st.klingt('b', 0.6, u, 'flitzer'); st.einmal('da', u > x.d * 0.45, () => { st.hoer('besuch'); fl.getWorldPosition(m); st.b.herzen(m, 8); }); }; }
    // Allein im Bild: Der eigene Planet rückt zur Seite, der andere kommt ganz ins Bild. Ein Küken fliegt mit Kuchen hinüber, dort wird schon gehüpft
    const m = x.m, b = m.gastgeber.bild, s = -1, ort = V(-0.42 * s, 0.8, 0.44).normalize(), nah = p => richtung(p).angleTo(ort) < 0.62, gp = st.gastplanet = new Planet(b, { einfach: true, rakete: !nah(platzVon('RAKETE', gesichtVon(b.dinge))), weg: [...schaufenster(b).plaetze].filter(x => nah(x[1])).map(x => x[0]) });
    const auf = (o, seit, vor, g, dreh) => { const h = new THREE.Group(), da = ort.clone().add(V(seit * s, 0, vor)).normalize(); lage(da, R + gp.huegel(da), g, dreh).decompose(h.position, h.quaternion, h.scale); h.add(o); gp.kern.add(h); return k => { h.visible = k > 0.001; h.scale.setScalar(Math.max(0.0001, g * k)); }; };
    const wirt = arbeiter(hilft ? 'hammer' : undefined), steht = auf(wirt, hilft ? 0.3 : 0.12, hilft ? 0.1 : -0.02, hilft ? 0.95 : 1.15, (hilft ? -0.9 : -0.35) * s), haus = hilft ? baustelle() : null, torte = hilft ? auf(haus.g, -0.02, 0.12, 0.95, 0.15 * s) : auf(kuchen(), -0.1, 0.3, 1.05, 0), hand = hilft ? arbeiter('hammer') : null, packtAn = hilft ? auf(hand, -0.36, 0.16, 0.95, 0.9 * s) : null, fl = flitzer(), korb = hilft ? bretter().g : kuchen(); let hieb = 0; const leine = netz([t(Rohr(0.02, 0.02, 0.8, 5), 0xfff3d6, [0, -0.6, 0])]), last = new THREE.Group(); korb.scale.setScalar(0.62); korb.position.y = -1.5; last.add(leine, korb); fl.add(last); fl.scale.setScalar(0.72); st.g.add(gp.g, fl); st.bote = fl; st.gast = { nr: m.gastgeber.nr, name: m.gastgeber.name, stufe: b.stufe, rahmen: b.teile?.NAMENSSCHILD, tat: '' };
    const W = reichweite(st.nachher), G = st.gastmass = 0.5 * W / reichweite(b);           // Wer Ring und Mond hat, wird von weiter weg gezeigt. Dann rückt alles entsprechend auseinander
    const los = x.d * 0.16, da = x.d * 0.52, A = V(-1.7 * s, -1.55, 0.3).multiplyScalar(W), B = V(2.3 * s, 1.35, -0.9).multiplyScalar(W), p1 = V(0, 0, 0), p2 = V(0, 0, 0), pm = V(0, 0, 0); let fest = false; x.text = `${hilft ? 'hilft' : 'besucht'} ${m.gastgeber.name}`;
    return (u, dt) => {
      const e = weich(-0.7, los, u), f = weich(-0.7, los + 0.25, u), eigen = st.planet.g; eigen.position.copy(A).multiplyScalar(e); eigen.scale.setScalar(st.klein = misch(1, 0.58, e)); (st.schildort ??= schildAn(st.nachher, st.themen)).x = misch(0.5, -1.7 * s, e); gp.g.position.set(misch(7 * W * s, B.x, f), misch(5 * W, B.y, f), misch(-6, B.z, f)); gp.g.scale.setScalar(G); gp.g.rotation.y = 0.12 * Math.sin(u * 0.8); steht(1); wirt.children[0].position.y = Math.abs(Math.sin(u * 6.5)) * (u > da ? 0.6 : 0.3); wirt.children[0].rotation.y = u > da ? Math.sin(u * 3) * 0.5 : 0;
      if (hilft) { const an = u > da + 0.35, fertig = klemm((u - da - 0.35) / Math.max(0.6, x.d - da - 0.9)); wirt.children[0].position.y = an && fertig < 1 ? 0 : Math.abs(Math.sin(u * 6.5)) * (u > da ? 0.5 : 0.25); for (const [i, w] of [wirt, hand].entries()) if (an && fertig < 1) schlag(w, u + i * 0.21, 2.4); else w.userData.w.rotation.set(-0.5, 0, 0.15); hand.children[0].position.y = fertig < 1 ? 0 : Math.abs(Math.sin(u * 6.5 + 1)) * 0.5; packtAn(plopp((u - da - 0.12) / 0.3)); fl.children[1].visible = u < da + 0.12; haus.stell(fertig); const hz = Math.floor(u * 2.4 + 0.26); if (an && fertig < 1 && hz !== hieb) { st.hoer('hammer', { tempo: wuerfel(0.94, 1.06) }); st.b.spritz(gp.ort(ort, 0.8), 3, 0.5); } hieb = hz; st.einmal('dach', fertig >= 0.87, () => { st.hoer('bauplopp'); st.b.wolke(gp.ort(ort, 0.9), V(0, 1, 0), 0.6, 10); st.b.spritz(gp.ort(ort, 1.4), 14, 0.8); }); }
      const w = weich(los, da, u), q = u - da; st.g.worldToLocal(st.planet.ort('RAKETE', 3.1, p1)); if (w > 0) { gp.kern.updateWorldMatrix(true, false); p2.copy(ort).multiplyScalar(R + 2.5); p2.x -= 1.5 * s; gp.kern.localToWorld(p2); st.g.worldToLocal(p2); } else p2.copy(p1); pm.copy(p1).lerp(p2, 0.5).add(V(-0.7 * s, 1.5, 2.6));
      fl.visible = u > -0.5; fl.position.copy(p1).multiplyScalar((1 - w) * (1 - w)).addScaledVector(pm, 2 * w * (1 - w)).addScaledVector(p2, w * w); fl.position.y += Math.sin(u * 3.2) * 0.05; fl.rotation.set(0.12, 0, -s * 0.4 * Math.sin(w * PI) + Math.sin(u * 5) * 0.04); fl.children[1].position.y = 0.05 + (q > 0 ? Math.abs(Math.sin(u * 7)) * 0.3 : 0); last.rotation.z = Math.sin(u * 4.4) * 0.16 + s * 0.35 * Math.sin(w * PI); last.visible = q < 0.1; torte(plopp((q - 0.22) / 0.4));
      st.klingt('b', (los + da) / 2, u, 'flitzer'); st.einmal('da', q >= 0, () => { st.hoer('besuch'); const o = V(0, 0, 0); fl.getWorldPosition(o); st.b.herzen(o, 12); }); st.einmal('torte', q >= 0.24, () => { st.hoer('bauplopp', { staerke: 0.7 }); const o = gp.ort(ort, 1); st.b.spritz(o, 16, 0.8); st.b.herzen(o, 8); x.text = hilft ? `baut mit bei ${m.gastgeber.name}` : `bei ${m.gastgeber.name} zu Gast`; st.gast.tat = `+${zahl(m.gastgeber.kristalle ?? 0)} Kristalle`; });
    };
  },
  // Helfen: bei jemandem mit anpacken. Ist niemand sonst da, geht ein Stapel Bleche nach oben zum Huhn, für dessen Rakete
  helfen(st, x) {
    const m = x.m; if (!m.huhn) return TAT.besuch(st, x, true); const p = st.platz('ARBEIT'), hm = arbeiter('hammer'), h = st.steh(hm, neben(p, 15, 240), 0.62, 0.7), B = bleche(), s = st.steh(B.g, p, 1, 0.12), fl = st.viele > 1 ? null : flitzer(), holt = x.d * 0.44, weg = x.d * 0.58, o = V(0, 0, 0), q = V(0, 0, 0); let T = 0, hieb = 0; if (fl) { fl.scale.setScalar(0.72); fl.visible = false; st.g.add(fl); }
    return (u, dt) => {
      T += dt; const an = anwesend(st, x, u), haut = u < holt - 0.2; h.stell(an); if (haut) schlag(hm, T, 2.2); else { hm.children[0].position.y = Math.abs(Math.sin(T * 6)) * 0.45; hm.userData.w.rotation.set(-0.5, 0, 0.15); } const hz = Math.floor(T * 2.2 + 0.26); if (hz !== hieb && haut && u > -0.3) { st.hoer('hammer', { tempo: wuerfel(1.02, 1.14) }); st.b.spritz(st.planet.ort('ARBEIT', 0.5), 4, 0.5, [0xffe27a, 0xffffff]); } hieb = hz;
      const auf = weich(weg, x.d + 0.1, u), r = weich(holt - 0.7, holt + 0.15, u); s.stell(fl && u > weg ? 0 : an * plopp((u + 0.25) / 0.35)); if (fl) { fl.visible = u > holt - 0.75 && auf < 1; st.g.worldToLocal(st.planet.ort('ARBEIT', 1.75, o)); q.set(o.x + 3.4 * (1 - r) + 1.1 * auf, o.y + 6.5 * (1 - r) + 7.5 * auf * auf, o.z - 1.2 * (1 - r)); fl.position.copy(q); fl.position.y += 0.06 * Math.sin(u * 4); fl.rotation.set(0.1, 0, 0.25 * (1 - r) - 0.15 * auf); if (u > weg && B.g.parent !== fl) { B.g.position.set(0, -1.15, 0); fl.add(B.g); } st.klingt('h', holt - 0.2, u, 'flitzer'); st.klingt('w', weg + 0.5, u, 'flitzer', { tempo: 1.12 }); }
      st.einmal('laedt', u > weg, () => { st.hoer('kiste'); st.b.spritz(st.planet.ort('ARBEIT', 1), 14); }); x.text = u < weg ? 'hilft dem Huhn' : `${m.bleche ?? 3} Bleche für das Huhn`;
    };
  },
  // Farbe: Rund um die Rakete spritzt es bunt, dann steht sie frisch lackiert da
  farbe(st, x) {
    const m = x.m, f0 = LACKE[m.farbe] ?? 0xe8283c, f = Array.isArray(f0) ? f0 : [f0, f0, 0xffffff], haupt = f[0], p = st.platz('RAKETE'), wer = arbeiter(), P = pinsel(haupt), h = st.steh(wer, neben(p, 18, 216), 0.62, 0.35), e = st.steh(farbeimer(haupt).g, neben(p, 17, 176), 0.95, 0), da = x.d * WIRKT.farbe, hut = netz(malerhut(haupt)), hoch = () => { const y = st.rakete?.g.userData; return y ? (y.hoch + y.fuss) * y.mass : 2; }; let T = 0, raus = 0; hut.position.set(0, 1.62, 0.02); hut.scale.setScalar(1.12); wer.children[0].add(hut); P.g.position.set(0.95, 0.75, 0.15); wer.add(P.g); h.bleibt = true;
    const klecks = (n, w) => { const N = st.normal('RAKETE'), H = hoch(), o = st.planet.ort('RAKETE', 0); for (let i = 0; i < n; i++) { const c = wuerfel(0, 6.28), d = V(Math.cos(c), 0, Math.sin(c)); st.b.st.wirf(o.clone().addScaledVector(N, wuerfel(0.15, 0.95) * H).addScaledVector(d, wuerfel(0.35, 0.75)), d.multiplyScalar(wuerfel(0.3, 1) * w).addScaledVector(N, 0.3), { g: wuerfel(0.2, 0.42) * w, leben: wuerfel(0.45, 0.75), wachs: 0.5, dreh: 0.6, farbe: f[i % f.length] }); } };
    return (u, dt) => {
      T += dt; const an = anwesend(st, x, u), q = u - da; h.stell(an); e.stell(an); P.g.rotation.set(0.75 + 0.6 * Math.sin(T * 9) * (q < 0 ? 1 : 0), 0, 0.1); wer.children[0].position.y = q > 0.1 ? Math.abs(Math.sin(T * 6)) * 0.45 : 0; wer.children[0].rotation.y = q < 0 ? 0.3 * Math.sin(T * 4.5) : 0.4 * Math.sin(T * 3);
      raus += dt * (u > -0.3 && q < -0.1 ? 15 : 0); while (raus > 1) { raus--; klecks(1, 0.8); } st.klingt('p', 0.3, u, 'pinsel'); st.klingt('p2', da - 0.5, u, 'pinsel', { tempo: 1.12 }); st.einmal('farbe', q >= -0.1, () => { st.hoer('bauplopp', { tempo: 0.9 }); klecks(30, 1.15); }); st.einmal('neu', q >= 0.3, () => { st.hoer('job'); st.b.spritz(st.planet.ort('RAKETE', hoch() * 0.7), 20, 1, [...f, 0xffffff]); }); x.text = q < 0 ? 'lackiert die Rakete' : `Rakete in ${m.farbe}`;
    };
  },
  job(st, x) {
    const m = x.m, wer = arbeiter(), h = st.steh(wer, st.platz('ARBEIT'), 1.05, 0.1), f = KAPPE[m.job] ?? 0xffc928; wer.children[0].add(netz([t(new THREE.SphereGeometry(0.5, 16, 7, 0, 6.2832, 0, 1.12), f, [0, 1.64, 0.02]), t(Kiste(0.3, 0.1, 0.14, 0.03), 0xfff1c8, [0, 1.98, 0.36], [0.5, 0, 0])])); x.text = `ist jetzt ${gross(m.job)}`;
    return u => { h.stell(plopp((u + 0.1) / 0.4)); wer.children[0].position.y = u > 0.4 ? Math.abs(Math.sin(u * 5.5)) * 0.5 : 0; wer.children[0].rotation.y = u > 0.4 ? Math.sin(u * 2.6) * 0.6 : 0; st.einmal('job', u > 0.15, () => { st.hoer('job'); st.b.wolke(st.planet.ort('ARBEIT', 0.3), st.normal('ARBEIT'), 0.7, 10); st.b.spritz(st.planet.ort('ARBEIT', 1.6), 18); }); };
  },
  // Haustier: Ein Karton wackelt, heraus springt das neue Tier. Wohnt es schon hier, frisst es seinen Napf leer und bekommt danach etwas Neues
  tier(st, x) {
    const k = x.m.tier, um = x.da - x.ab, tiere = st.fassungen.get('TIER').liste.map(y => y.o).filter(Boolean), box = k.zieht ? new Karton(st.planet, k.bis) : null, vor = k.statt ? 0.35 : 0, satt = !k.zieht && k.bis === k.von; let raus = 0; box?.stell(0);
    return (u, dt) => {
      const q = u - um, friss = box ? 0 : weich(0, 0.25, u) * (1 - weich(um - 0.2, um, u)), freu = Math.max(weich(0, 0.12, q) * (1 - weich(1.3, 1.9, q)), k.statt && u < vor ? 1 : 0); for (const o of tiere) { o.friss = friss; o.freu = freu; }
      x.text = q < 0 ? (box ? 'da wackelt ein Karton' : `füttert ${WEN[k.art] ?? k.art}`) : satt ? `${k.art} ist satt und froh` : box ? `${k.art} ${k.von ? 'ist wieder da' : 'zieht ein'}` : `${k.art}: ${k.text}`;
      if (box) { box.stell(q < 0 ? plopp((u - vor) / 0.35) : 0); if (q < 0) box.wackle(u, weich(vor + 0.3, vor + 0.6, u)); st.klingt('k', vor + 0.1, u, 'bauplopp', { staerke: 0.7 }); st.klingt('w', Math.min(um - 0.2, vor + 0.45), u, 'karton'); if (k.statt) st.einmal('tschuess', u >= vor, () => st.b.wolke(tiere[0].punkt(0, 0.6, 0), st.normal('TIER'), 0.8, 12)); }
      else { st.klingt('m', 0.15, u, 'mampf'); raus += dt * (friss > 0.8 ? 11 : 0); while (raus > 1) { raus--; st.b.fu.wirf(tiere[0].punkt(-0.05, 0.25, 0.68), V(wuerfel(-1.1, 1.1), wuerfel(1.2, 2.2), wuerfel(0.2, 1)), { g: 0.06, leben: 0.6, fall: 6, farbe: 0xb9743f }); } }
      st.einmal('da', q >= -0.05, () => { const o = tiere.at(-1).punkt(0, 0.9, 0.3); if (!satt) st.b.wolke(tiere.at(-1).punkt(0, 0.35, 0), st.normal('TIER'), box ? 0.95 : 0.7, box ? 16 : 11); st.b.herzen(o, 9); st.hoer('haustier'); }); st.einmal('funkelt', q >= 0.2, () => st.b.spritz(tiere.at(-1).punkt(0, 1.2, 0.2), box ? 16 : 12));
    };
  },
  // Geschenke unter 99 Münzen haben eigene kleine Auftritte (gaben.js), in Gruppen fällt nur das Paket vom Himmel
  geschenk(st, x) { const m = x.m, wort = m.ding ? beschriftet(m.ding.name, m.ding.text ?? 'Meisterstern') : m.ersatz?.length ? schrittText(m.ersatz.at(-1)) : `+${zahl(m.kristalle)} Kristalle`; return (st.viele > 1 ? fall : m.klasse ? nett : klein)(st, x, wort); },
  aufstieg(st, x) { const wer = arbeiter(), h = st.steh(wer, neben(st.platz('ARBEIT'), 12, 200), 0.7, 0.1); x.text = `ist jetzt Stufe ${x.m.aufstieg?.bis ?? x.m.nachher.stufe}`; return u => { h.stell(plopp((u + 0.1) / 0.35)); wer.children[0].position.y = Math.abs(Math.sin(u * 6)) * 0.5; }; },
};
