// Ein Planet, gebaut aus dem Spielstand einer Person (den Bilddaten aus dienst/regeln/spiel.mjs, bild()).
// Alles Feste steckt in wenigen Netzen, nur was sich bewegt, bleibt einzeln.
import { THREE, V, PI, t, Kegel, Kiste } from './bausteine.js';
import { misch, weich } from './huhn.js';
import { AN, Bausatz, Vorrat, eckenVon, fuege, lage, leereListe, netzAus, richtung, sammle } from './bausatz.js';
import { R, VARIANTEN, boden, bodenhoehe, umgebung, luft, VERWANDELT, beiseite } from './boden.js';
import { AUSSEN, alterVon, aussenlage, aussenplatz, istAussen, denkmalplatz } from './aussen.js';
import { gesichtVon, reichweite, ruecksicht, schaufenster, verwandlung } from './schaufenster.js';
import { traeger } from './traeger.js';
import { bausatz, drehVon, ganzVon, ganzsatz, geltend, namensbau, platzVon } from './bauten.js';
import { buendle } from './buendel.js';
import { blickAuf } from './blick.js';
import { davor, dingeDavor, landschaftDavor, umfang, vormessen } from './vordermann.js';
import { baueRakete, lebe, planeRakete } from './raketen.js';
import { TEIL } from './planetenteile.js';
import { denkmalinsel, fertigeDenkmaeler } from './funde.js';
import { ANDENKENPLATZ, andenkensatz } from './ereignisdinge.js';
import { Ding, ORTE, dingsatz, gefaerbt, gestreut, verteile } from './dinge.js';
import { hof, kurzname } from './funken.js';
import { Haustier, tiersatz } from './tiere.js';
import { pokal, werk } from './werke.js';
import { bahn, eigenstern, felsfuss } from './werke2.js';
import { kleinerVon, sternplatz } from './werkplatz.js';

const RAD = PI / 180, HOCH = V(0, 1, 0);
export { richtung, blickAuf, reichweite, gesichtVon, verwandlung };
export const andereWelt = tat => !!tat.ding && !!VERWANDELT[tat.ding.name] && (tat.ding.bis > tat.ding.von || verwandlung(tat.vorher) !== verwandlung(tat.nachher));
// Welche Umbauten des ganzen Planeten an diesem Spielstand gerade zu sehen sind. vorrang: Bauten, die gerade gebaut werden
export const geltendAn = (bild, vorrang = []) => geltend(Object.entries(schaufenster(bild, vorrang).bild.bauten), { hut: gesichtVon(bild.dinge) === 'h', vorrang, alter: alterVon(bild), hoechstens: 1 });
const ZELT = fuege([t(Kegel(0.62, 0.8, 4), 0xff7a2f, [0, 0.4, 0], [0, PI / 4, 0]), t(Kiste(0.22, 0.4, 0.1, 0.02), 0x3a2f6b, [0, 0.2, 0.36])]);
// Fertig verschmolzene Planeten: höchstens 5 Millionen Ecken, das sind rund 100 MB
const fest = new Vorrat(5e6, eckenVon);
export const planetenvorrat = fest;
const alleFuegen = l => Object.fromEntries(Object.entries(l).filter(([, x]) => x.length).map(([k, x]) => [k, fuege(x, true)]));

const traegtNamen = (bild, name, stufe) => typeof document === 'object' && bild.name ? namensbau(name, stufe) : null;
// Der Name aus Buchstaben, einmal je Person und Bau
const schriften = new Vorrat(3e5, eckenVon), namenssatz = (bild, name, stufe) => { const wort = kurzname(bild.name); return schriften.hole(`${name}:${stufe}:${wort}`, () => { const c = new Bausatz(); namensbau(name, stufe).bau(c, wort, stufe); return c.fertig(); }); };
// Ein Bau an seinem Platz. ganz: mit den festen Teilen (für Auftritte), sonst nur die beweglichen. wohin: Bauten außerhalb hängen neben dem Planeten und drehen sich nicht mit
const weg = V(0, 0, 0);
export class Bauwerk {
  constructor(planet, name, stufe, ganz = false) {
    const b = this.b = bausatz(name, stufe); this.name = name; this.g = new THREE.Group(); this.laeufe = []; this.platz = b.objekt(this.laeufe, !ganz); this.lagen = planet.lageVon(name); this.platz.matrixAutoUpdate = true; this.lagen.decompose(this.platz.position, this.platz.quaternion, this.platz.scale); this.aussen = istAussen(name); this.gross = this.aussen ? aussenlage(name, planet.stand).gross : planet.massVon(name); this.solo = planet.solo.has(name); this.wohin = this.aussen ? (this.solo ? planet.um : planet.draussen) : this.solo ? planet.kern : planet.auf; this.g.add(this.platz);
    const faehrt = name === 'Rover'; this.g.userData.huegel = r => planet.huegel?.(r) ?? 0; this.um = b.umlauf.map(({ b: c, lauf }, i) => { const o = c.objekt(this.laeufe); this.g.add(o); this.laeufe.push(faehrt && i < 9 ? T => { lauf(o, T); const r = o.position.length(); o.position.multiplyScalar(1 + planet.huegel(weg.copy(o.position).divideScalar(r)) / r); } : T => lauf(o, T)); return o; });          // Der Rover und seine acht kleinen fahren über Berg und Tal. Die vier Riesenräder danach tragen den Planeten und bleiben auf einer Höhe
    if (traegtNamen(planet.bild, name, stufe)) this.platz.add(namenssatz(planet.bild, name, stufe).objekt(this.laeufe));
    // Verändert dieser Ausbau den ganzen Planeten? Das hängt immer neben dem Planeten, auch wenn der Bau selbst auf dem Boden steht
    this.k = 1; this.planet = planet; const G = ganzVon(name, stufe); if (G && planet.gilt.da.has(name)) { this.ganzes = ganzsatz(name, stufe).objekt(this.laeufe, !ganz); if (G.regung && planet.gilt.regt === name) this.laeufe.push(T => G.regung(planet.leib, T, this.k * (1 - (planet.naehe ?? 0)) * (planet.solo.has(name) ? 1 : 1 - (planet.leere ?? 0)), stufe, planet.leere ?? 0)); }          // Fährt die Kamera irgendwo nah heran oder hat ein anderer Bau seinen großen Auftritt, steht der Planet still. leere: Beim großen Auftritt ist sonst nichts da (1)
  }
  // An den Planeten hängen
  haenge() { this.wohin.add(this.g); if (this.ganzes) (this.solo ? this.planet.um : this.planet.draussen).add(this.ganzes); return this; }
  schritt(T) { for (const f of this.laeufe) f(T); }
  // k: 0 unsichtbar, 1 volle Größe
  stell(k) { const s = Math.max(0.0001, k); this.k = k; if (this.ganzes) { this.ganzes.scale.setScalar(s); this.ganzes.visible = k > 0.001; } this.platz.scale.setScalar(this.gross * s); this.platz.visible = k > 0.001; for (const o of this.um) { o.scale.setScalar(s); if (k <= 0.001) o.visible = false; else if (!o.userData.selbst) o.visible = true; } }
  // Nur was um den Planeten kreist: 0 weg, 1 da
  stellUm(k) { for (const o of this.um) { o.scale.setScalar(Math.max(0.0001, k)); if (k <= 0.001) o.visible = false; else if (!o.userData.selbst) o.visible = true; } }
}
// Was aus Geschenken gerade zu sehen ist, als [Name, Stufe, Plätze]. Planeten-Geschenke ruhen, solange ein anderes den Boden bestimmt. Rechts oben steht später der Mond, links oben stehen die Inseln
const sichtbare = (bild, vorrang = []) => { if (!bild) return []; const f = schaufenster(bild, vorrang); return verteile(Object.entries(f.bild.dinge), [...f.traeger.has('mond') ? ['or'] : [], ...f.inseln || f.links ? ['ol'] : []]); };
// Geht es um einen Bau, treten Fahne, Lichter und Rundweg zurück. Bei allem anderen dreht sich der Planet nicht, dann stehen sie nicht im Weg
const STEHT = new Set(['ARBEIT', 'TIER', 'RAKETE', 'Startrampe', 'GABE', 'DING']);
// Wo das Namensschild am einzelnen Planeten sitzt: darüber, nie darunter (dort liegt auf dem Handy der Chat). Trägt der Planet oben etwas (Hut, Baum, Kino) oder läge es mitten in dem, was gerade dazukommt (vorrang: die Bauten dieser Szene), rückt es höher
export const schildAn = (bild, vorrang = []) => { const f = schaufenster(bild, vorrang), hoch = f.traeger.has('krone') || Object.keys(f.wahl).some(k => !AUSSEN[k].rundum && aussenlage(k, { wahl: f.wahl }).ort.y > 3.9 && Math.abs(aussenlage(k, { wahl: f.wahl }).ort.x) < 3.2) || [...geltendAn(bild, vorrang).da].some(k => ganzVon(k, 10).stelle === 'oben' || ganzVon(k, 10).schild); const { FAHNE = 0, LICHTER = 0 } = f.bild.teile ?? {}, rund = vorrang.some(k => ganzVon(k, bild.bauten?.[k] ?? 0)) ? 0 : FAHNE > 3 || LICHTER > 6 ? 6.2 : FAHNE || LICHTER > 2 ? 5.4 : 0; return V(vorrang.includes('FAHNE') && FAHNE > 8 ? 1.15 : 0.5, 7 * Math.max(0, reichweite(bild) - 1.2) + Math.max(rund, hoch ? 6.6 : (f.bild.tier && gesichtVon(f.bild.dinge) === 'g') || sichtbare(bild).some(x => dingsatz(...x).oben) ? 6.2 : 4.75), 1); };          // Fahne und Lichterbögen ragen links oben bis ans Schild. Beim großen Auftritt sind sie nicht da. Trägt der Planet eine Brille, sitzt ihm das Haustier auf dem Kopf. Steht die Kamera weiter weg, ist oben Platz, dann rückt es noch höher
// Stehen mehrere Planeten zusammen, wird einer mit ausladenden Geschenken oder mit Ring und Mond kleiner gezeigt, damit er in seine Lücke passt (0,66 bis 1)
const masse = new Map(), kiste = new THREE.Box3(), zweite = new THREE.Box3();
export function gruppenmass(bild) {
  let m = 1 / reichweite(bild); for (const [k, s, orte] of sichtbare(bild)) {
    const wort = `${k}:${s}:${orte}`; if (!masse.has(wort)) { const o = new Ding({ kern: new THREE.Group(), um: new THREE.Group() }, k, s, true, orte); o.schritt(AN); kiste.setFromObject(o.neben).union(zweite.setFromObject(o.g)); masse.set(wort, kiste.isEmpty() ? 1 : Math.min(1, 4.15 / Math.max(-kiste.min.x, kiste.max.x, 0.1), 4.5 / Math.max(kiste.max.y, 0.1), 3.5 / Math.max(-kiste.min.y, 0.1))); }
    m = Math.min(m, masse.get(wort));
  } return Math.min(1, Math.max(0.66, m));
}
// Fahne, Ding aus einem Geschenk: lässt sich mit Schwung einblenden
export class Zutat { constructor(o, wohin) { this.g = new THREE.Group(); this.g.add(o.g); this.mast = o.g.userData.mast ?? null; this.lauf = o.schritt ? T => o.schritt(T) : null; wohin.add(this.g); } schritt(T) { this.lauf?.(T); } stell(k) { this.g.visible = k > 0.001; this.g.scale.setScalar(Math.max(0.0001, k)); } }
// Spitze des Fahnenmasts im Raum, wenn gerade eine Fahne zu sehen ist, sonst null: Das Namensschild macht ihr Platz (anzeige.js). mehr: Fahnen, die eine Szene selbst dazustellt. Wächst eine erst aus dem Boden, zählt schon, wo sie gleich ist
export const mastspitze = (p, mehr = []) => { const z = [p.zutaten?.FAHNE, ...mehr].find(z => z?.mast && z.g.visible && z.g.scale.x > 0.12); if (!z) return p.mastort ? p.kern.localToWorld(V(...p.mastort)) : null; const um = z.g.parent; um.updateWorldMatrix(true, false); z.mast.h.updateMatrix(); return um.localToWorld(V(z.mast.x ?? 0, z.mast.hoch, 0).applyMatrix4(z.mast.h.matrix)); };
// Eine Rakete auf ihrem Startplatz
export class Standrakete { constructor(planet, nr, teile, still = planet.still, farbe = planet.bild.farbe) { this.planet = planet; this.g = baueRakete(nr, teile, still, planet.bild.nr, farbe); planet.kern.add(this.g); this.stell(1); } schritt(T) { lebe(this.g, T); } stell(k) { const { fuss, mass } = this.g.userData, n = this.planet.richtungVon('RAKETE'), h = (this.planet.huegel?.('RAKETE') ?? 0) + (this.planet.bild.bauten?.Startrampe ? 0.12 : 0); this.k = k; this.g.visible = k > 0.001; this.g.scale.setScalar(Math.max(0.0001, mass * k)); this.g.position.copy(n).multiplyScalar(R + h + fuss * mass * k - 0.02); this.g.quaternion.setFromUnitVectors(HOCH, n); } }

// See, Küche, Garten und alles andere aus eigener Hand: Das zuletzt Gemachte bleibt oben auf dem Planeten stehen, auf einem gewachsenen Planeten zwei weitere vorn, daneben der beste Pokal. Alles steht genauso da wie in der Szene, nur etwas kleiner
// NEIG: Vorn unten sähe man einem Bau sonst nur aufs Dach. Dort lehnt er sich zurück und zeigt seine Vorderseite, darunter steht er auf einem Stück Fels
const NEIG = { WERK2: 0.54, WERK3: 0.52 }, neige = (q, n, k) => { const u = n.clone().multiplyScalar(1 - k).add(V(0, k, 0)).normalize(), f = V(0, 0, 1).addScaledVector(u, -u.z).normalize(); q.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 0, 0).crossVectors(u, f), u, f)); }, GROSS = { WERK: 0.84, WERK2: 0.74, WERK3: 0.74, POKAL: 0.92 }, aufgestellt = (p, name, o) => { const g = new THREE.Group(), h = new THREE.Group(), wo = p.platzVon(name); lage(richtung(wo), R + p.huegel(wo), GROSS[name] * p.klein, 0).decompose(h.position, h.quaternion, h.scale); if (NEIG[name]) { h.translateY(0.24 * h.scale.x); neige(h.quaternion, richtung(wo), NEIG[name]); h.add(felsfuss().g); } h.add(o.g); g.add(h); return { g, schritt: T => o.schritt?.(T) }; };

// Der eigene Stern schwebt über dem Planeten, der Zug fährt um ihn herum. Beide drehen sich nicht mit dem Boden
const schwebt = (o, ort = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...ort); g.add(o.g); return { g, schritt: T => o.schritt(T) }; };

export class Planet {
  // ohne: Namen von Bauten, Teilen und Dingen, die eine Szene selbst zeigt. schau: Name eines Baus, zu dem sich der Planet dreht. einfach: weit weg,
  // nur Boden und Bauten. eng: viele stehen dicht zusammen, darum sind die Bauten etwas kleiner. still: alles ist da, aber nichts bewegt sich, dafür kostet der Planet fast nichts (wenn viele im Bild stehen)
  // nah: Bauten, an die die Kamera heranfährt, als [Name, Stufe]. Was davor steht, kann sich dann ducken (machPlatz). raum: So weit um den Arbeitsplatz herum (Bogenmaß) können Bauten zur Seite gehen (raeumt)
  // solo: Bauten, die gleich ihren großen Auftritt haben. Alles andere kann dann so lange verschwinden (weiche)
  // weg: Bauten, die hier niemand sehen soll. Was gezeigt wird, entscheidet schaufenster.js, alles aus ohne, nah, solo und schau hat dabei Vorrang
  // geteilt: Erst steht nur, was sich nicht bewegt. Den Rest legt belebe() in Häppchen an, sonst ruckelt das laufende Bild bei großen Planeten
  constructor(roh, { ohne = [], weg = [], schau = null, rakete = true, einfach = false, still = false, eng = false, nah = [], raum = 0, solo = [], geteilt = false } = {}) {
    const fenster = this.fenster = schaufenster(roh, [...new Set([...ohne, ...solo, ...nah.map(x => x[0]), ...(typeof schau === 'string' ? [schau] : [])])]), { bild } = fenster; ohne = [...ohne, ...weg]; this.bild = bild; this.hoehen = new Map(); this.g = new THREE.Group(); this.leib = new THREE.Group(); this.g.add(this.leib); this.nick = new THREE.Group(); this.kern = new THREE.Group(); this.leib.add(this.nick); this.nick.add(this.kern); this.um = new THREE.Group(); this.leib.add(this.um); this.draussen = new THREE.Group(); this.um.add(this.draussen); this.solo = new Set(solo); this.auf = this.kern; this.neben = this.um; if (this.solo.size) { this.kern.add(this.auf = new THREE.Group()); this.um.add(this.neben = new THREE.Group()); } this.zutaten = {}; this.laeufe = []; this.T = 0; this.still = still || einfach;
    const lagen = this.art = gesichtVon(bild.dinge), art = this.verwandelt = verwandlung(bild), variante = bild.nr % VARIANTEN, bauten = Object.entries(bild.bauten ?? {}).filter(([, s]) => s > 0), innen = bauten.filter(([k]) => !istAussen(k)), n = innen.filter(([k]) => k !== 'Stadt').length, alter = alterVon(bild), gilt = this.gilt = geltendAn(bild, ohne), huete = [...gilt.da].filter(k => ganzVon(k, 10).hut); this.stand = { alter, hut: lagen === 'h' || huete.length > 0, wahl: fenster.wahl };
    this.mass = misch(1.42, 1.18, weich(1, 5, n)) * (eng ? 0.9 : 1) * (this.klein = kleinerVon(bild));          // wenige Bauten stehen groß da, viele etwas kleiner, damit man jeden erkennt
    const regtSich = (k, s) => { const b = bausatz(k, s), c = gilt.da.has(k) ? ganzsatz(k, s) : null; return b.bewegt.length || b.umlauf.length || c?.bewegt.length || gilt.regt === k || !!traegtNamen(bild, k, s); };
    const duckt = new Map(); for (const [k, s] of nah) for (const [n] of davor(this, k, s, (istAussen(k) ? bauten : innen).filter(([x]) => !ohne.includes(x)))) duckt.set(n, [...duckt.get(n) ?? [], k]);
    // Vor einer Nahaufnahme außerhalb tritt auch zurück, was den ganzen Himmel füllt oder gerade den ganzen Planeten verändert: Davor wäre der kleine Bau nicht zu erkennen
    for (const [k] of nah) if (istAussen(k)) for (const [x] of bauten) if (x !== k && !ohne.includes(x) && (AUSSEN[x]?.rundum || gilt.da.has(x)) && !duckt.get(x)?.includes(k)) duckt.set(x, [...duckt.get(x) ?? [], k]);
    const eigen = fenster.hand, hand = einfach ? null : eigen.oben, steht = hand && !ohne.includes('WERK') ? [hand, bild.level?.[hand] ?? 0] : null, seite = einfach ? [] : eigen.seite.filter(([, k]) => !ohne.includes(k)).map(([wo, k]) => [wo, k, bild.level?.[k] ?? 0]), himmel = einfach ? [] : [...(eigen.stern && !ohne.includes('stern') ? [['STERN', bild.level?.stern ?? 0, this.sternort]] : []), ...(eigen.zug && !ohne.includes('zug') ? [['ZUG', bild.level?.zug ?? 0]] : [])], preis = !einfach && bild.pokal && !ohne.includes('POKAL') ? [bild.pokal.stufe, bild.pokal.was] : null, eigenes = [...(steht ? [['WERK', () => werk(...steht)]] : []), ...(preis ? [['POKAL', () => pokal(...preis)]] : []), ...seite.map(([wo, k, l]) => [wo, () => werk(k, l)])], oben = himmel.map(([k, l, ort]) => [k, () => k === 'STERN' ? schwebt(eigenstern(l), ort) : schwebt(bahn(l))]);
    if (raum) for (const [k] of innen) if (k !== 'Rover' && !ohne.includes(k) && this.richtungVon(k).angleTo(this.richtungVon('ARBEIT')) < raum) duckt.set(k, [...duckt.get(k) ?? [], 'ARBEIT']);
    const zeig = bauten.filter(([k]) => !ohne.includes(k) && !duckt.has(k)), B = boden(alter, variante, art), kahl = [B.pflanzen, B.lichter].map(l => new Set(nah.flatMap(([k, s]) => landschaftDavor(this, k, s, l))));          // kahl: Bäume, Häuser und Boote vor dem Bau fehlen dann
    const teile = Object.entries(bild.teile ?? {}).filter(([k, s]) => s > 0 && TEIL[k] && !ohne.includes(k)), dinge = sichtbare(bild).filter(([k]) => !ohne.includes(k)), dingweg = new Map(), tier = bild.tier && !ohne.includes('TIER') ? [bild.tier, bild.tiere?.[bild.tier] || 1] : null, steine = einfach || ohne.includes('DENKMAL') ? [] : fertigeDenkmaeler(bild.funde), luftig = { ...B.A, hof: null };
    for (const [k, s] of nah) for (const n of dingeDavor(this, k, s, dinge)) dingweg.set(n, [...dingweg.get(n) ?? [], k]);          // auch Geschenke treten zurück, wenn sie genau davor sind
    // Wo schon etwas steht: [Richtung, Winkel]. frei(r, rand): Ist an dieser Stelle noch Platz?
    const besetzt = [[this.richtungVon('RAKETE'), 0.34], [this.richtungVon('ARBEIT'), 0.3], ...innen.map(([k]) => [this.richtungVon(k), k === 'Stadt' ? 0.46 * this.klein : 0.14 + 0.24 * this.mass])]; if (lagen !== 'a') besetzt.push([V(0, 0.36, 0.93).normalize(), 0.62], [V(0, -0.2, 1).normalize(), 0.5]); if (lagen === 'h') besetzt.push([V(0, 1, 0.05).normalize(), 0.72]); this.andenken = Math.min(3, bild.andenken ?? 0); const delle = this.andenken > 0 || !!bild.landeplatz; if (delle) besetzt.push([richtung(ANDENKENPLATZ), 0.26]); if (fenster.stadt && !innen.some(([k]) => k === 'Stadt')) besetzt.push([this.richtungVon('Stadt'), 0.46]); if (bild.tier) besetzt.push([this.richtungVon('TIER'), 0.36]); if (hand) besetzt.push([this.richtungVon('WERK'), 0.42]); if (!einfach) for (const [wo] of eigen.seite) besetzt.push([this.richtungVon(wo), 0.36]); if (bild.pokal && !einfach) besetzt.push([this.richtungVon('POKAL'), 0.16]); this.frei = r => besetzt.every(([q, a]) => q.angleTo(r) > a);
    // Für Kleines aus Geschenken: Zwischen den Bauten ist noch Platz, solange nichts ineinander steckt
    const eng2 = [[besetzt[0][0], 0.2], [besetzt[1][0], 0.2], ...innen.map(([k]) => [this.richtungVon(k), k === 'Stadt' ? 0.44 : 0.205 * this.mass]), ...besetzt.slice(2 + innen.length)]; this.leer = (r, w) => eng2.every(([q, a]) => q.angleTo(r) > a + w * 0.85); this.hoch = r => this.huegel(r);
    const malt = sichtbare(bild).filter(x => dingsatz(...x).grund), maler = malt.map(x => dingsatz(...x).grund);
    const { kern: geo, um, draussen, rest, grund = {}, mast: spitze = null } = fest.hole(JSON.stringify([this.solo.size > 0, alter, variante, art, lagen, this.mass, bauten, [...fenster.plaetze], fenster.wahl, [...fenster.traeger], fenster.stadt, !!bild.tier, !!hand, eigen.seite.length, bild.groesse ?? 0, !!bild.pokal && !einfach, ohne, [...duckt.keys()], ...kahl.map(l => [...l]), bild.teile?.FAHNE ?? 0, this.andenken, delle, dinge, [...dingweg.keys()], malt, [...gilt.da], this.stand, still ? [teile, tier, steht, seite, himmel, preis, steine, bild.zweiter ?? 0, bild.nr % 6, dinge.some(x => dingsatz(...x).mitNamen) || zeig.some(x => namensbau(...x)) ? bild.name : ''] : 0]), () => {
      const erde = maler.length ? gefaerbt(B.grund, maler) : B.grund, l = { ...leereListe(), matt: this.solo.size ? [] : [erde] }, d = leereListe(), frei = this.frei, zelt = richtung([lagen === 'a' ? 26 : 70, 78]); for (const [i, p] of B.pflanzen.entries()) if (frei(p.r) && !kahl[0].has(i)) l.matt.push([p.geo, p.m]); for (const [i, p] of B.lichter.entries()) if (p.immer || (frei(p.r) && !kahl[1].has(i))) l.licht.push([p.geo, p.m]);
      if (alter < 2 && lagen !== 'h' && !delle) l.matt.push([ZELT, lage(zelt, R + this.huegel(zelt), 0.62, 2.6)]);
      if (this.andenken) for (const [stoff, g] of Object.entries(andenkensatz(this.andenken).geo)) l[stoff].push([g, this.andenkenlage]);
      for (const [k, s] of zeig) { const b = bausatz(k, s), m = this.lageVon(k), wo = istAussen(k) ? d : l; for (const [stoff, g] of Object.entries(b.geo)) wo[stoff].push([g, m]); if (gilt.da.has(k)) for (const [stoff, g] of Object.entries(ganzsatz(k, s).geo)) d[stoff].push([g, null]); }
      for (const x of dinge) { if (dingweg.has(x[0])) continue; const D = dingsatz(...x); for (const [stoff, g] of Object.entries(D.am.geo)) l[stoff].push([g, null]); for (const [geo, m] of gestreut(D, this.leer, this.hoch)) for (const [stoff, g] of Object.entries(geo)) l[stoff].push([g, m]); }
      if (!still) return { kern: alleFuegen(l), um: {}, draussen: alleFuegen(d), rest: [], grund: this.solo.size ? alleFuegen({ matt: [erde] }) : {} };
      // Alles Bewegliche in der Haltung einbacken, die es beim Ankommen der Kamera hat
      const u = leereListe(), rk = [], ru = [], rd = [], g = new THREE.Group(), h = new THREE.Group(), lf = []; umgebung(g, lf, luftig); traeger(h, lf, alter, bild.zweiter, fenster.traeger); for (const f of lf) f(AN); sammle(g, u, ru); sammle(h, d, rd);
      for (const [k, s] of zeig) { if (regtSich(k, s)) { const w = new Bauwerk(this, k, s); w.schritt(AN); sammle(w.g, w.aussen ? d : l, w.aussen ? rd : rk); if (w.ganzes) sammle(w.ganzes, d, rd); } }
      let mast = null; for (const [k, s] of teile) { const o = TEIL[k](this, s), M = o.g.userData.mast; o.schritt?.(AN); if (TEIL[k].himmel) sammle(o.g, u, ru); else sammle(o.g, l, rk); if (M) mast = V(M.x ?? 0, M.hoch, 0).applyMatrix4(M.h.matrixWorld).toArray(); }
      if (tier) { const o = new Haustier({ platzVon: k => this.platzVon(k), huegel: k => this.huegel(k), kern: new THREE.Group() }, ...tier); o.schritt(AN); sammle(o.g, l, rk); }
      for (const [k, f] of eigenes) { const o = aufgestellt(this, k, f()); o.schritt(AN); sammle(o.g, l, rk); } for (const [, f] of oben) { const o = f(); o.schritt(AN); sammle(o.g, u, ru); }
      if (steine.length) { const o = denkmalinsel(steine, denkmalplatz(alter, fenster.inseln || fenster.links)); o.schritt(AN); sammle(o.g, u, ru); }
      for (const [k, s, orte] of dinge) { const o = new Ding({ kern: new THREE.Group(), um: new THREE.Group(), bild }, k, s, true, orte); o.schritt(AN); sammle(o.g, l, rk); sammle(o.neben, u, ru); }
      return { mast, kern: alleFuegen(l), um: alleFuegen(u), draussen: alleFuegen(d), rest: [...rk.map(x => [...x, 'kern']), ...ru.map(x => [...x, 'um']), ...rd.map(x => [...x, 'draussen'])] };
    });
    this.mastort = spitze;          // Spitze der Fahne, wenn sie fest eingebaut ist: Das Namensschild macht ihr auch in der Gruppe Platz
    for (const [k, g] of Object.entries(geo)) this.auf.add(netzAus(g, k)); for (const [k, g] of Object.entries(grund)) this.kern.add(netzAus(g, k)); for (const [l, wo] of [[um, this.um], [draussen, this.draussen]]) for (const [k, g] of Object.entries(l)) { const o = netzAus(g, k); o.castShadow = false; wo.add(o); } for (const [o, m, wo] of rest) { const c = o.clone(false); c.matrixAutoUpdate = false; c.matrix.copy(m); this[wo].add(c); }
    this.kern.rotation.y = 0; this.nick.rotation.x = -10 * RAD; if (schau) this.wende(schau);
    if (B.A.hof) this.nick.add(luft(B.A.hof[0], B.A.hof[1] * (einfach ? 0.8 : 1)));
    this.werke = []; this.duckt = []; this.dingduckt = []; if (einfach) { if (rakete && !bild.flug) this.stelleRakete(); return; }
    // Alles, was sich bewegt. schon: Was hier bereits steht, etwa von einer Station dazugestellt, führt sein eigenes Leben und kommt nicht mit ins Bündel
    const ich = this; this.offen = (function* () {
      const schon = new Set(); ich.g.traverse(o => { schon.add(o); });
      if (!still) {
        umgebung(ich.um, ich.laeufe, luftig); ich.zweiter = traeger(ich.draussen, ich.laeufe, alter, bild.zweiter, fenster.traeger); yield;
        for (const [k, s] of zeig) if (regtSich(k, s)) { const w = new Bauwerk(ich, k, s).haenge(); ich.werke.push(w); ich.laeufe.push(T => w.schritt(T)); yield; }
        for (const [k, s] of bauten) if (duckt.has(k)) { const w = new Bauwerk(ich, k, s, true).haenge(); ich.werke.push(w); ich.laeufe.push(T => w.schritt(T)); ich.duckt.push([w, duckt.get(k)]); yield; }
        for (const [k, s] of teile) { ich.zutaten[k] = ich.lebe(ich.teil(k, s)); yield; } if (tier) { ich.zutaten.TIER = ich.lebe(ich.tier(...tier)); yield; } for (const [k, f] of eigenes) { ich.zutaten[k] = ich.lebe(new Zutat(aufgestellt(ich, k, f()), ich.kern)); yield; } for (const [k, f] of oben) { ich.zutaten[k] = ich.lebe(new Zutat(f(), ich.neben)); yield; } if (steine.length) { ich.lebe(new Zutat(denkmalinsel(steine, denkmalplatz(alter, fenster.inseln || fenster.links)), ich.neben)); yield; }
        const heim = ich.solo.size ? { kern: ich.auf, um: ich.neben, leer: ich.leer, hoch: ich.hoch, bild } : ich; for (const [k, s, orte] of dinge) { const weg = dingweg.get(k), o = new Ding(heim, k, s, !weg, orte); ich.laeufe.push(T => o.schritt(T)); if (weg) ich.dingduckt.push([o, weg]); yield; }
      }
      if (rakete && !bild.flug) ich.stelleRakete();
      if (bild.gold) { const h = hof(4.1, 0xffc21f, true); ich.g.add(h); ich.laeufe.push(T => h.stark(0.95 + 0.25 * Math.sin(T * 2.4))); }
      yield; ich.offen = null; ich.schritt(ich.T); if (!still) yield* buendle(ich.g, { schon, ausser: ich.rakete ? [ich.rakete.g] : [] });
    })(); if (!geteilt) for (const _ of this.belebe());
  }
  // Wo der eigene Stern schwebt: dort, wo draußen sonst nichts ist
  get sternort() { const f = this.fenster; return sternplatz([...Object.keys(f.wahl).filter(k => !AUSSEN[k].rundum).map(k => { const { ort } = aussenlage(k, this.stand); return [ort.x, ort.y, ort.z]; }), ...(f.inseln ? [[-3.2, 3.4, 0]] : []), ...(f.traeger.has('mond') ? [[4.05, 3.5, -0.5]] : []), ...(fertigeDenkmaeler(this.bild.funde).length ? [denkmalplatz(this.stand.alter, f.inseln || f.links)] : [])]); }
  // Legt alles Bewegliche an, ein Häppchen je Schritt. Wer den Planeten schon vorher bewegt, bekommt den Rest auf einen Schlag (schritt)
  *belebe() { const x = this.offen; if (x) yield* x; }
  // Wo das Huhn bei seiner Bruchlandung eingeschlagen ist
  get andenkenlage() { return lage(richtung(ANDENKENPLATZ), R + this.huegel(ANDENKENPLATZ), 0.95, 0.2); }
  platzVon(name) { return istAussen(name) ? aussenplatz(name, this.stand) : this.fenster.plaetze.get(name) ?? platzVon(name, this.art); }
  richtungVon(name) { return richtung(this.platzVon(name)); }
  // So viel höher oder tiefer als R steht etwas an diesem Platz auf dem Boden: Name, [Länge, Breite] oder Richtung. Ein Bau steht damit auf seinem Hügel und nicht darin
  huegel(platz) {
    const name = typeof platz === 'string'; if (name && istAussen(platz)) return 0; let h = name ? this.hoehen.get(platz) : undefined; if (h !== undefined) return h;
    h = bodenhoehe(name ? this.richtungVon(platz) : Array.isArray(platz) ? richtung(platz) : platz, !name ? 0.09 : platz === 'RAKETE' || platz === 'ARBEIT' || platz === 'TIER' ? 0.17 : platz === 'Stadt' ? 0.36 : 0.2 * this.mass, this.stand.alter, this.bild.nr % VARIANTEN, this.verwandelt); if (name) this.hoehen.set(platz, h); return h;
  }
  // Lage eines Baus auf dem Boden, mit der Vorderseite zur Kamera
  lageVon(name) { return istAussen(name) ? aussenlage(name, this.stand).m : lage(this.richtungVon(name), R + this.huegel(name), this.massVon(name), drehVon(name, this.art, this.platzVon(name))); }
  // So groß steht dieser Bau da. Die Rampe gehört zur Rakete und wächst nicht mit
  massVon(name) { return name === 'Stadt' ? this.klein : name === 'Startrampe' ? Math.min(1, this.mass) : this.mass * ruecksicht(this.bild.bauten?.[name] ?? 1); }
  // Dreht den Planeten so, dass man einen Platz schräg von der Seite sieht. Ein Gesicht dreht sich nur ein Stück zur Seite
  // Rakete und Arbeitsplatz stehen immer gut im Bild, dafür dreht sich der Planet nicht. So sieht er bei jeder Tat gleich aus
  ziel(platz) { return istAussen(platz) || (this.art === 'a' && ['RAKETE', 'Startrampe', 'ARBEIT', 'TIER'].includes(platz)) ? [0, 10] : platz === 'Rover' ? (this.art === 'a' ? [-6, 36] : [-24, 14]) : blickAuf(typeof platz === 'string' ? this.platzVon(platz) : platz, this.art !== 'a'); }
  dreheAuf([gier, nick]) { this.kern.rotation.y = gier * RAD; this.nick.rotation.x = -nick * RAD; return this; }
  wende(platz) { return this.dreheAuf(this.ziel(platz)); }
  stelleRakete(nr = this.bild.rakete, teile = this.bild.teile) { const x = this.rakete = new Standrakete(this, nr, teile); if (!this.still) this.laeufe.push(T => x.schritt(T)); return x; }
  teil(name, stufe) { return new Zutat(TEIL[name](this, stufe), TEIL[name].himmel ? this.um : this.kern); }
  tier(art, stufe) { return new Haustier(this, art, stufe); }
  ding(name, stufe) { return new Ding(this, name, stufe, false, sichtbare({ ...this.bild, dinge: { ...this.bild.dinge, [name]: stufe } }, [name]).find(x => x[0] === name)?.[2]); }
  // Wo ein Ding aus einem Geschenk steht, im Raum des Planeten. Was den ganzen Planeten bedeckt, zählt als vorne in der Mitte
  dingort(name) { const o = ORTE[sichtbare(this.bild).find(x => x[0] === name)?.[2]?.split('+')[0]]; return o ? V(...o) : V(0, 1.6, 3.2); }
  // Fährt die Kamera an einen Bau heran, machen alle Platz, die davor sind: Der Rundweg der Bewohner, die Fahne mit ihrem langen Band, Lichterketten und der Rover sinken in den Boden, die Wolken vorne lösen sich auf,
  // was andere Bauten um den Planeten kreisen lassen, verschwindet, und Nachbarn im Weg ducken sich. Ring, Mond und alles andere außerhalb wächst über die Kamera hinaus, als flöge sie hindurch. Ein Geschenk, das genau davor ist, verschwindet so lange. Danach kommen alle wieder hervor. k: 0 niemand, 1 alle. an: wie sehr die Kamera gerade welchen Bau zeigt, { Name: 0 bis 1 }
  machPlatz(k, an = {}) {
    if (!k && !this.naehe) return; this.naehe = k; const bau = k * Math.min(1, Object.entries(an).reduce((n, [x, y]) => n + (STEHT.has(x) ? 0 : y), 0)); for (const x of ['BEWOHNER', 'FAHNE', 'LICHTER']) this.zutaten[x]?.stell((1 - bau) * (1 - (this.leere ?? 0))); const wie = fuer => k * Math.min(1, fuer.reduce((n, x) => n + (an[x] ?? 0), 0)); for (const [w, fuer] of this.duckt) w.stell(1 - (AUSSEN[w.name]?.rundum ? 1 : 0.74) * wie(fuer)); for (const [d, fuer] of this.dingduckt) d.stell(1 - wie(fuer));
    for (const w of this.werke) if (w.name === 'Rover') w.stell(1 - k); else if (w.um.length && !w.aussen) w.stellUm(1 - k);
    this.drin = k * Object.entries(an).reduce((n, [x, y]) => n + (istAussen(x) ? 0 : y), 0); this.fern(); const hin = k - this.drin; for (const o of this.draussen.children) if (o.userData.vorbei) { o.visible = hin < 0.97; o.scale.setScalar(1 + 1.5 * hin); }
  }
  // Was außerhalb schwebt, fliegt an der Kamera vorbei
  fern(k = Math.max(this.drin ?? 0, this.leere ?? 0), o = this.draussen) { o.visible = k < 0.97; o.scale.setScalar(1 + 1.5 * k); }
  // Der große Auftritt: Alles auf dem Boden versinkt im Planeten, alles außerhalb fliegt davon, nur der Bau aus solo ist zu sehen. k: 0 alle da, 1 alle weg
  weiche(k) { if (!this.solo.size || (!k && !this.leere)) return; this.leere = k; this.auf.visible = k < 0.999; this.auf.scale.setScalar(misch(1, 0.55, k)); for (const z of Object.values(this.zutaten)) z.stell(1 - k); this.fern(k, this.neben); this.fern(); }
  // Damit am Arbeitsplatz etwas Großes stehen kann, versinken rundherum die Bauten fast ganz, die Rakete macht sich klein, und was außerhalb schwebt, fliegt an der Kamera vorbei. k: 0 bis 1
  raeumt(k) { for (const [w, fuer] of this.duckt) if (fuer.includes('ARBEIT')) w.stell(1 - 0.86 * k); this.rakete?.stell(1 - k); this.zutaten.FAHNE?.stell(1 - k); this.fern(k); }
  lebe(z) { if (z.lauf) this.laeufe.push(T => z.schritt(T)); return z; }
  // Ort eines Platzes im Raum, hoch über dem Boden. Bei Bauten außerhalb zählt hoch von dort aus, wo ihr Staub aufsteigt
  ort(name, hoch = 0, aus = V(0, 0, 0)) { if (istAussen(name)) { const { staub, oben } = aussenlage(name, this.stand); this.um.updateWorldMatrix(true, false); return this.um.localToWorld(aus.copy(staub).addScaledVector(oben, hoch)); } const h = this.huegel(name); aus.copy(typeof name === 'string' ? this.richtungVon(name) : name).multiplyScalar(R + h + hoch); this.kern.updateWorldMatrix(true, false); return this.kern.localToWorld(aus); }
  schritt(T) { if (this.offen) for (const _ of this.belebe()); this.T = T; beiseite.k = this.naehe ?? 0; for (const f of this.laeufe) f(T); beiseite.k = 0; }
}
// Ein Planet, auf dem noch niemand gelandet ist
export const nurFrei = nr => ({ nr, name: '', stufe: 1, alter: 0, bauten: {}, teile: {}, rakete: 1, flug: {}, dinge: {}, sterne: 0 });
// Baut die Modelle eines Planeten einzeln vor, damit das laufende Bild dabei nicht ruckelt. messen: Es wird eine Nahaufnahme, dafür müssen die Größen der Bauten bekannt sein
export function* vorbauen(bild, messen = false) { for (const [k, s] of Object.entries(bild ? schaufenster(bild).bild.bauten : {})) if (s > 0) { bausatz(k, s); if (ganzVon(k, s)) ganzsatz(k, s); if (messen) umfang(k, s); yield; if (traegtNamen(bild, k, s)) { namenssatz(bild, k, s); yield; } } for (const x of sichtbare(bild)) { dingsatz(...x); yield; } if (bild?.tier) { tiersatz(bild.tier, bild.tiere?.[bild.tier] || 1); yield; } if (bild) { const B = boden(bild.stufe >= 200 ? 20 : bild.alter, bild.nr % VARIANTEN, verwandlung(bild)); yield; if (messen) yield* vormessen(B, sichtbare(bild)); yield* planeRakete(bild.rakete, schaufenster(bild).bild.teile, bild.nr, bild.farbe); } }
// Für Szenen: ein ganzer Planet, ohne dass das laufende Bild ruckelt. Vorher vorbauen(bild)
export function* inHaeppchen(bild, o = {}) { const p = new Planet(bild, { ...o, geteilt: true }); yield; yield* p.belebe(); return p; }
