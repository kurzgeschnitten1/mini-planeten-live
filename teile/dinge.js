// Alle Dinge aus den Geschenken. Jedes Ding ist eine Funktion (d, s) in dinge/dingeNN.js: d ist der Dingsatz, s die Ausbaustufe 1 bis 10.
//
// Maße: Mitte des Planeten ist 0,0,0, sein Halbmesser 3. x zeigt nach rechts, y nach oben, +z zur Kamera. Nichts ragt weiter als 5,6 von der Mitte weg.
// d.am: sitzt auf dem Planeten und dreht sich mit ihm. d.um: schwebt daneben und bleibt stehen, wenn sich der Planet dreht.
// Beide kennen wie bei den Bauten matt(...), glanz(...), licht(...), glas(...) und dreht(bau, ort, lauf) für Bewegliches, lauf(o, T).
// d.streu(bau, { viele, bedarf, gross, von, bis }): Kleines, das der Planet selbst auf freie Stellen am Boden verteilt, nie in einen Bau hinein.
//   bedarf: Halbmesser, den ein Stück braucht. von, bis: Breite in Grad. Vorne ist +z, die Stücke schauen zur Kamera und bewegen sich nicht.
// d.faerbt(f): färbt den Boden um. f(richtung, farbe, wasser) bekommt je Fläche ihre Farbe (THREE.Color) und darf sie ändern.
// d.platz: freier Platz neben dem Planeten [x, y, z], den das Ding zugeteilt bekam, damit mehrere Geschenke nebeneinander passen (siehe WUNSCH). d.seite: 1 rechts, -1 links.
//   d.orte: alle Plätze, falls ein Ding mehrere braucht. Alles, was neben dem Planeten steht, rechnet von dort aus.
// d.oben = true: Auf dem Planeten sitzt etwas Hohes, das Namensschild rückt nach oben.
// d.mitNamen = (bausatz, wort): zeichnet etwas mit dem Namen der Person (nur im Browser). Es steht neben dem Planeten wie d.um.
// Sicher im Bild ist, was höchstens 4,1 seitlich liegt (weit vorne, bei z = 2, nur 3,8), unten bis -3,4, oben bis 4,9. Darüber beginnt das Namensschild.
// Bei T = AN kommt die Kamera an. Was dann vorne sein soll, rechnet mit T - AN.
import { THREE, V, t, Stern, Kugel } from './bausteine.js';
import { Bausatz, Vorrat, eckenVon, fuege, lage, netzAus } from './bausatz.js';
import { kurzname } from './funken.js';
import { DINGE as d01 } from './dinge/dinge01.js'; import { DINGE as d02 } from './dinge/dinge02.js'; import { DINGE as d03 } from './dinge/dinge03.js'; import { DINGE as d04 } from './dinge/dinge04.js';
import { DINGE as d05 } from './dinge/dinge05.js'; import { DINGE as d06 } from './dinge/dinge06.js'; import { DINGE as d07 } from './dinge/dinge07.js'; import { DINGE as d08 } from './dinge/dinge08.js';

export const DINGE = { ...d01, ...d02, ...d03, ...d04, ...d05, ...d06, ...d07, ...d08 };
// Plätze rund um den Planeten: oben, Mitte und unten, je links und rechts
export const ORTE = { ol: [-3.05, 4.35, 0.7], or: [3.3, 3.2, -0.2], l: [-3.0, 0.75, 2.0], r: [3.0, 0.75, 2.0], ul: [-3.0, -2.1, 2.0], ur: [2.95, -1.75, 2.2] };
// Wohin ein Ding am liebsten möchte. Wer zuerst geschenkt wurde, behält seinen Platz. Zwei Einträge: Das Ding braucht zwei Plätze
const WUNSCH = { 'Donut-Station': ['or ol r l'], Sternenangel: ['l r'], Herzmond: ['r l ol or'], 'Küken-Flugschule': ['ul ur'], 'Foto-Satellit': ['ur ul', 'ol or l r'], Planetenhund: ['ur ul r l'], Kuschelpanda: ['ul ur l r'], Goldkanone: ['r l ur ul'], 'Meteor-Magnet': ['ur ul r l'], Feuerwerk: ['r l ur ul'], Eisplanet: ['ul ur l r'], Ozeanplanet: ['ur ul r l'], Urzeitplanet: ['ul ur l r', 'ur ul r l'], Leuchtplanet: ['ur ul r l'] };
export const wuensche = name => WUNSCH[name] ?? [];
// Verteilt die Plätze: aus [[Name, Stufe], …] in der Reihenfolge der Geschenke wird [[Name, Stufe, 'ur+ol'], …]. Ist alles voll, stehen zwei Dinge am selben Platz. belegt: Plätze, die es an diesem Planeten nicht mehr gibt
export function verteile(liste, belegt = []) { const voll = new Set(belegt); return liste.map(([k, s]) => [k, s, wuensche(k).map(w => { const l = w.split(' '), o = l.find(x => !voll.has(x)) ?? l.find(x => !belegt.includes(x)) ?? l[0]; voll.add(o); return o; }).join('+')]); }
const standard = name => verteile([[name, 1]])[0][2];

export class Dingsatz {
  constructor(orte = '') { this.orte = orte.split('+').filter(Boolean).map(o => ORTE[o]); this.platz = this.orte[0]; this.seite = this.platz?.[0] < 0 ? -1 : 1;
    this.am = new Bausatz(); this.um = new Bausatz(); this.verteilt = []; this.grund = null; this.mitNamen = null; this.oben = false; }      // oben: Auf dem Planeten sitzt etwas, das Namensschild rückt höher
  streu(bau, { viele = 10, bedarf = 0.3, gross = 1, von = -75, bis = 80 } = {}) { const b = new Bausatz(); bau(b); this.verteilt.push({ b: b.fertig(), viele, bedarf, gross, von, bis, nr: this.verteilt.length }); return this; }
  faerbt(f) { this.grund = f; return this; }
  fertig() { this.am.fertig(); this.um.fertig(); return this; }
}
// Solange ein Modell noch fehlt: ein Stern, der mit jeder Stufe wächst und um den Planeten kreist
const stern = name => (d, s) => { let n = 0; for (const c of name) n = (n * 7 + c.charCodeAt(0)) % 97; d.um.dreht(b => { const g = 0.32 + s * 0.03; b.glanz(t(Stern(), 0xffd23f, [0, 0, 0], [0, 0, 0], [g, g, 0.4])); b.licht(t(Kugel(0.1, 1), 0xffffff, [0, 0, 0.18])); }, [0, 0, 0], (o, T) => { const a = T * 0.5 + n; o.position.set(Math.cos(a) * 4.1, 0.8 + n % 5 * 0.5, Math.sin(a) * 3.4); o.rotation.y = T * 2; }); };
const vorrat = new Vorrat(9e5, eckenVon);
export const dingvorrat = vorrat;
export const dingsatz = (name, s, orte = standard(name)) => vorrat.hole(`${name}:${s}:${orte}`, () => { const d = new Dingsatz(orte); (DINGE[name] ?? stern(name))(d, s); return d.fertig(); });

// Freie Stellen: Die ersten drei Fünftel kommen dorthin, wo man sie von vorne sieht, der Rest gleichmäßig rundherum. leer(richtung, winkel): Ist dort in diesem
// Umkreis nichts gebaut? hoch(richtung): so viel höher ist dort der Boden. Für denselben Planeten kommt immer dasselbe heraus
const bruch = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
const dreher = new THREE.Quaternion(), nase = V(0, 0, 0);
const zurKamera = r => { nase.set(0, 0, 1).applyQuaternion(dreher.setFromUnitVectors(V(0, 1, 0), r).invert()); return Math.atan2(nase.x, nase.z); };
// Der Boden mit neuen Farben, Fläche für Fläche
export function gefaerbt(geo, maler) {
  const g = geo.clone(), p = g.attributes.position, c = g.attributes.color, m = V(0, 0, 0), f = new THREE.Color();
  for (let i = 0; i < p.count; i += 3) { m.set(p.getX(i) + p.getX(i + 1) + p.getX(i + 2), p.getY(i) + p.getY(i + 1) + p.getY(i + 2), p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)).normalize(); f.setRGB(c.getX(i), c.getY(i), c.getZ(i)); const wasser = f.b > f.g * 1.25 && f.b > f.r * 2; for (const x of maler) x(m, f, wasser); for (let k = 0; k < 3; k++) c.setXYZ(i + k, f.r, f.g, f.b); }
  return g;
}
export function* gestreut(satz, leer, hoch = () => -0.015) {
  const alle = []; for (const x of satz.verteilt) {
    const u = Math.sin(x.von * Math.PI / 180), o = Math.sin(x.bis * Math.PI / 180), w = x.bedarf / 3, n = Math.max(90, x.viele * 12), da = []; let vorn = 0;
    const orte = Array.from({ length: n }, (_, i) => { const k = i + 1 + x.nr * 31, y = u + (o - u) * bruch(k, 2), a = 6.2832 * bruch(k, 3), q = Math.sqrt(1 - y * y); return { r: V(Math.sin(a) * q, y, Math.cos(a) * q), k }; }).filter(p => leer(p.r, w));
    for (const nur of [true, false]) for (const p of orte) { if (da.length >= x.viele || (nur && (vorn >= Math.ceil(x.viele * 0.6) || p.r.z < 0.05))) continue; if (da.includes(p) || da.some(q => q.r.angleTo(p.r) < w * 1.9) || alle.some(([r, v]) => r.angleTo(p.r) < (w + v) * 0.8)) continue; da.push(p); if (nur) vorn++; }
    for (const { r, k } of da) { alle.push([r, w]); yield [x.b.geo, lage(r, 3 + hoch(r), x.gross * (0.86 + 0.28 * bruch(k, 5)), zurKamera(r) + (bruch(k, 7) - 0.5) * 0.7)]; }
  }
}
// Ein Ding an einem Planeten. ohneFest: Was am Boden sitzt und sich nicht bewegt, steckt schon im Netz des Planeten
export class Ding {
  constructor({ kern, um, leer, bild = null, hoch }, name, stufe, ohneFest = false, orte = undefined) {
    const d = dingsatz(name, stufe, orte); this.laeufe = []; this.g = new THREE.Group(); this.g.add(d.am.objekt(this.laeufe, ohneFest)); this.neben = d.um.objekt(this.laeufe); if (d.mitNamen && bild?.name) { const b = new Bausatz(); d.mitNamen(b, kurzname(bild.name)); this.neben.add(b.fertig().objekt(this.laeufe)); } kern.add(this.g); um.add(this.neben);
    if (!ohneFest && d.verteilt.length) { const l = {}; for (const [geo, m] of gestreut(d, leer, hoch)) for (const [stoff, g] of Object.entries(geo)) (l[stoff] ??= []).push([g, m]); for (const [stoff, x] of Object.entries(l)) this.g.add(netzAus(fuege(x, true), stoff)); }
  }
  schritt(T) { for (const f of this.laeufe) f(T); }
  stell(k) { for (const g of [this.g, this.neben]) { g.visible = k > 0.001; g.scale.setScalar(Math.max(0.0001, k)); } }
}
