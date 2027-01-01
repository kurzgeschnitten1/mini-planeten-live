// Reiseziele: Jedes Ziel ist eine eigene kleine Welt, auf der die Rakete landet und die Küken sich umsehen. Hier steht, wie eine Welt zusammengesetzt wird,
// die Welten selbst stehen in welten/. Eine Welt verhält sich zu Stationen wie ein Planet (ort, richtungVon, dreheAuf ...), hat aber keine Bauten.
// Wer etwas ändert: Bogen ansehen mit node test/bogen.mjs welt
import { THREE, V } from './bausteine.js';
import { Bausatz, Vorrat, aufBoden, eckenVon, lage, richtung } from './bausatz.js';
import { R, luft } from './boden.js';
import { WELTEN01 } from './welten/welten01.js';
import { WELTEN02 } from './welten/welten02.js';
import { WELTEN08 } from './ziele.js';

export const WELTEN = { ...WELTEN01, ...WELTEN02, ...WELTEN08 };
const RAD = Math.PI / 180, vorrat = new Vorrat(6e5, eckenVon);
// Baut eine Welt. w.fest: alles Unbewegte im Raum des Planeten. w.auf stellt fertige Teile auf den Boden, w.steht etwas mit beweglichen Teilen,
// w.frei etwas, das sich seinen Ort in jedem Bild selbst sucht
class Werkstatt {
  constructor() { this.fest = new Bausatz(); this.stuecke = []; this.freie = []; this.luft = null; }
  auf(teile, l, b, gross = 1, dreh = 0, hoch = 0) { return aufBoden([teile], l, b, gross, dreh, hoch); }
  // neig: lehnt sich so weit nach oben, denn vorn in der Mitte sieht die Kamera sonst nur Köpfe und Rücken
  steht(bau, l, b, gross = 1, dreh = 0, hoch = 0, neig = 0) { const x = new Bausatz(); bau(x); this.stuecke.push({ b: x.fertig(), m: [[l, b], R - 0.02 + hoch, gross, dreh, neig] }); }
  // schweif: Es gehört zum Schweif, der sich auf die andere Seite drehen lässt
  frei(bau, lauf, schweif = false) { const x = new Bausatz(); bau(x); this.freie.push({ b: x.fertig(), lauf, schweif }); }
}
const plan = name => vorrat.hole(name, () => { const w = new Werkstatt(); WELTEN[name](w); w.fest.fertig(); return { fest: w.fest, stuecke: w.stuecke, freie: w.freie, luft: w.luft }; });
export const gibtWelt = name => !!WELTEN[name];
// Damit das laufende Bild nicht ruckelt: einmal vorher bauen
export const vorbauenWelt = name => { if (gibtWelt(name)) plan(name); };

// Breite Welten: so viel weiter weg steht die Kamera, damit nichts am Bildrand abgeschnitten ist. Erst nach der Landung, dann beim Fundstück, wo sie näher herangeht.
// Die Zahlen sind gemessen (test/schilder.test.mjs prüft jede Welt). Wer eine Welt breiter baut, trägt sie hier ein. Nur der Schweif des Eiskometen darf aus dem Bild ragen
export const WELTWEIT = { Trümmerfeld: [1, 1.23], Kaktusplanet: [1, 1.01], Pilzplanet: [1.11, 1.26], Lavawelt: [1, 1.11], Dschungelmond: [1, 1.17], 'Verlassene Station': [1, 1.09], Geisterschiff: [1.06, 1.2], Sturmriese: [1.01, 1.18], Sternennebel: [1.02, 1.1], Roboterwelt: [1, 1.2], Tempelwelt: [1, 1.12], 'Schwarzes Loch': [1.12, 1.19], Schattenplanet: [1, 1.06], Diamantplanet: [1, 1.01], Lichtermeer: [1, 1.08], Spiegelwelt: [1, 1.14], Nebelmond: [1.03, 1.14], Klangwelt: [1, 1.03], Ballonwelt: [1, 1.04], Schrottmond: [1, 1.1], Uhrwerkwelt: [1, 1.07], Kometenschwarm: [1.02, 1.16], Traumwelt: [1.01, 1.19], Doppelsonne: [1, 1.13], Supernova: [1.02, 1.16], 'Fremde Galaxie': [1, 1.12], 'Anfang der Zeit': [1, 1.07], Katzenplanet: [1, 1.09], Frühstücksplanet: [1, 1.07] };
export const weltweit = name => WELTWEIT[name] ?? [1, 1];

// Auf den Reisewelten sind diese zwei Stellen glatt und frei, dafür ist jede Welt gebaut
export const WELTPLATZ = { RAKETE: [36, 50], ARBEIT: [4, 58] };
export class Welt {
  constructor(name, bild) {
    this.name = name; this.bild = { ...bild, bauten: {}, dinge: {}, flug: null }; this.art = 'a'; this.mass = 1.2; this.still = false; this.laeufe = []; this.T = 0;
    this.g = new THREE.Group(); this.nick = new THREE.Group(); this.kern = new THREE.Group(); this.um = new THREE.Group(); this.g.add(this.nick, this.um); this.nick.add(this.kern); this.nick.rotation.x = -10 * RAD;
    const p = plan(name); this.kern.add(p.fest.objekt(this.laeufe)); for (const { b, m: [ort, r, gross, dreh, neig] } of p.stuecke) { const h = new THREE.Group(); lage(richtung(ort), r, gross).decompose(h.position, h.quaternion, h.scale); h.rotateX(-neig).rotateY(dreh); h.add(b.objekt(this.laeufe)); this.kern.add(h); }
    this.schweif = new THREE.Group(); for (const { b, lauf, schweif } of p.freie) { const o = b.objekt(this.laeufe); (schweif ? this.schweif : this.kern).add(o); this.laeufe.push(T => lauf(o, T)); } if (this.schweif.children.length) this.kern.add(this.schweif); if (p.luft) this.nick.add(luft(p.luft[0], p.luft[1]));
  }
  // Steht links daneben noch eine Welt, weht der Schweif nach rechts, sonst sähe er aus wie ein Strahl, der von dort kommt
  schweifNachRechts() { this.schweif.scale.x = -1; }
  platzVon(name) { return WELTPLATZ[name] ?? WELTPLATZ.ARBEIT; }
  massVon() { return this.mass; }
  richtungVon(name) { return richtung(this.platzVon(name)); }
  ziel() { return [0, 10]; }
  dreheAuf([gier, nick]) { this.kern.rotation.y = gier * RAD; this.nick.rotation.x = -nick * RAD; return this; }
  ort(name, hoch = 0, aus = V(0, 0, 0)) { this.kern.updateWorldMatrix(true, false); aus.copy(typeof name === 'string' ? this.richtungVon(name) : name).multiplyScalar(R + hoch); return this.kern.localToWorld(aus); }
  schritt(T) { this.T = T; for (const f of this.laeufe) f(T); }
}
