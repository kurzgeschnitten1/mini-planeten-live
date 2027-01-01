// Was auf einem Planeten zu sehen ist. Wer lange spielt, besitzt 80 Bauten, alle zugleich wären nur Gewusel. Darum ist der Planet ein Schaufenster:
// höchstens drei Bauten groß und mit viel Abstand auf dem Boden, einer draußen, zwei Dinge aus Geschenken. Verloren geht nichts, die anderen stehen nur gerade nicht im Fenster.
// Vorn steht, was die Szene gerade zeigt (vorrang), dann das, woran zuletzt gebaut wurde (bild.vorn aus dienst/regeln/spiel.mjs), dann das Neueste.
import { AUSSEN, INSELN, TRAEGER, alterVon, istAussen } from './aussen.js';
import { PLATZ, ganzVon, rangVon } from './bauten.js';
import { VERWANDELT } from './boden.js';
import { STERNPLATZ, schauVon, werkliste } from './werkplatz.js';

export const HOECHSTENS = { boden: 3, draussen: 1, dinge: 2, zuletzt: 3 }, RUNDHERUM = ['FAHNE', 'BEWOHNER', 'LICHTER', 'HIMMEL'];          // RUNDHERUM: Diese vier Teile umgeben den ganzen Planeten, davon ist nur das zuletzt gebaute zu sehen
// Feste Plätze am Boden [Länge, Breite], mindestens 41 Grad auseinander. Die letzten zwei sind nur zur Not da, wenn eine Szene mehr als drei Bauten zeigt. a: normal, g: Planet mit Brille oder Bart, h: dazu ein Hut. Links wächst die Stadt, rechts oben steht die Rakete, vorn in der Mitte ist Platz für das Haustier.
// Ohne Stadt gehört ihr Platz dem Neuesten. Steht oben etwas aus eigener Hand (See, Küche, Garten …, bild.werke), ist es ein Bau weniger, damit nicht mehr dasteht als vorher.
// Ist der Planet gewachsen, stehen vorn bis zu zwei weitere eigene Sachen. Dann rücken die Bauten nach rechts und an den Rand (NEBEN), damit überall mindestens 41 Grad Abstand bleiben
const NEBEN = [[50, -4], [4, -29], [-98, 6], [96, 14]];
export const STELLEN = {
  a: [[50, -4], [-8, -26], [-98, 6], [96, 14]],
  g: [[-80, 6], [84, -14], [0, -54], [-62, -34], [-124, 34]],
  h: [[62, -18], [-50, -50], [26, -54], [112, 6], [-112, 0]],
};
const da = o => Object.entries(o ?? {}).filter(([, s]) => s > 0), waehle = (alle, wer, n) => { const l = []; for (const k of wer) if (alle.has(k) && !l.includes(k)) { l.push(k); if (l.length >= n) break; } return l; };
// Die Rakete soll wie eine Rakete aussehen: Lack, Motor und Feuer sind immer dran, von den Anbauten nur der, an dem zuletzt gebaut wurde
const ANBAU = ['CREW', 'RADAR', 'FRACHTRAUM', 'GREIFARM', 'BEIBOOT'];
export function raketenteile(teile = {}, vorn = [], vorrang = []) { const l = new Set(ANBAU.filter(k => teile[k] > 0)), dran = waehle(l, [...vorrang, ...vorn, ...ANBAU], 1); return Object.fromEntries(Object.entries(teile).filter(([k]) => !l.has(k) || dran.includes(k))); }
// So weit ausgebaut ist etwas im Alltag zu sehen. Alles darüber zeigt die Szene, in der daran gebaut wird, sonst verdeckt die Rampe die Rakete und das Fahnenband den Planeten
const ALLTAG = { Startrampe: 3, FAHNE: 8, BEWOHNER: 4, LICHTER: 4 }, alltag = (o, vorrang) => Object.fromEntries(Object.entries(o).map(([k, s]) => [k, k in ALLTAG && !vorrang.includes(k) ? Math.min(ALLTAG[k], s) : s]));
// Das zuletzt geschenkte Planeten-Geschenk bestimmt den Boden, die anderen ruhen so lange
export const verwandlung = bild => { if (bild.welt && bild.dinge?.[bild.welt] > 0) return bild.welt; let w = null, n = 0; for (const k of Object.keys(VERWANDELT)) if ((bild.dinge?.[k] ?? 0) > n) { n = bild.dinge[k]; w = k; } return w; };
// Hat der Planet ein Gesicht? a: nein, g: Brille oder Bart, h: dazu ein Hut
export const gesichtVon = dinge => { const h = dinge?.['Hut und Schnurrbart'] ?? 0, b = dinge?.Sonnenbrille ?? 0; return h >= 3 ? 'h' : h || b ? 'g' : 'a'; };

const weit = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], (a[2] - b[2]) * 0.5);
const merk = new WeakMap();
// Ergebnis: { bild (mit weniger bauten und dinge), plaetze: Name → [Länge, Breite], wahl: Name → welcher Platz draußen, traeger: Menge }
export function schaufenster(bild, vorrang = []) {
  if (!vorrang.length && merk.has(bild)) return merk.get(bild);
  const alter = alterVon(bild), art = gesichtVon(bild.dinge), alle = new Map(da(bild.bauten)), neu = [...alle.keys()].sort((a, b) => rangVon(b) - rangVon(a)), vorn = bild.vorn ?? [];
  const boden = new Set(neu.filter(k => !istAussen(k) && k !== 'Startrampe' && k !== 'Stadt')), draussen = new Set(neu.filter(istAussen)), muss = l => vorrang.filter(k => l.has(k)), folge = l => [...muss(l), ...vorn.filter(k => l.has(k)).slice(0, HOECHSTENS.zuletzt), ...neu];
  const stadt = alle.has('Stadt') || vorrang.includes('Stadt'), unten = waehle(boden, folge(boden), Math.max(muss(boden).length, HOECHSTENS.boden - (stadt ? 1 : 0) - (bild.werke?.some(k => k !== 'stern' && k !== 'zug') ? 1 : 0))), hand = werkliste(bild, art, { rover: unten.includes('Rover'), ohne: vorrang }), vorne = hand.seite.length ? NEBEN.filter(x => hand.seite.length < 2 || x[1] !== -29) : STELLEN[art], stellen = stadt ? vorne : [PLATZ.Stadt[art], ...vorne];
  // Jeder Bau hat seine Lieblingsstelle. Ist sie besetzt, nimmt er die nächste freie. Der Rover fährt vorn unten entlang, dort steht dann nichts
  const plaetze = new Map(), frei = stellen.map((_, i) => i), unterwegs = stellen.length - 3; if (unten.includes('Rover')) { plaetze.set('Rover', PLATZ.Rover[art]); frei.splice(unterwegs, 1); }
  const fest = unten.filter(k => k !== 'Rover').slice(0, Math.max(frei.length, muss(boden).length)); for (const k of fest.sort((a, b) => rangVon(a) - rangVon(b))) { const i = frei.length ? frei.splice(Math.max(0, frei.findIndex(x => x >= rangVon(k) % Math.max(1, stellen.length - 2))), 1)[0] : fest.indexOf(k) % stellen.length; plaetze.set(k, stellen[i]); }
  // Draußen: nur das Neueste und was ein gezeigter Bau braucht. Ring, Mond und alles andere zugleich wäre ein Gedränge
  const oben = [], wahl = {}, belegt = hand.stern ? [STERNPLATZ[0]] : [], braucht = new Set();          // Der eigene Stern hat seinen Platz links über dem Planeten, dort kommt nichts anderes hin
  for (const k of [...waehle(draussen, folge(draussen), 99)]) {
    const a = AUSSEN[k], orte = [a.ort, ...(a.dann ?? []).map(x => x.ort)], dabei = vorrang.includes(k); if (oben.length >= HOECHSTENS.draussen && !dabei) continue; if (a.rundum && !dabei && oben.some(x => AUSSEN[x].rundum)) continue;
    const i = a.rundum ? 0 : orte.findIndex(o => belegt.every(x => weit(x, o) > 1.5)); if (i < 0 && !dabei) continue; wahl[k] = Math.max(0, i); oben.push(k); if (!a.rundum) belegt.push(orte[wahl[k]]); if (a.an) braucht.add(a.an);
  }
  const neuester = Object.entries(TRAEGER).filter(([k, ab]) => alter >= ab && !(hand.stern && k === 'inseln')).at(-1)?.[0], traeger = new Set([...(neuester ? [neuester] : []), ...[...braucht].filter(k => alter >= TRAEGER[k])]);
  if (traeger.has('zwilling')) for (const k of oben) { const a = AUSSEN[k]; if (a.an !== 'zwilling' && !wahl[k] && a.dann && weit(a.ort, AUSSEN.Zwillingsdorf.ort) < 2.4) wahl[k] = 1; }
  // Dinge aus Geschenken: das zuletzt Geschenkte zuerst, gezeigt in der Reihenfolge, in der sie kamen. So behält jedes seinen Platz
  const welt = verwandlung(bild), dinge = new Map(da(bild.dinge).filter(([k]) => !VERWANDELT[k] || k === welt)), gezeigt = new Set(waehle(dinge, [...vorrang, ...(welt ? [welt] : []), ...vorn, ...[...dinge.keys()].reverse()], Math.max(HOECHSTENS.dinge, vorrang.filter(k => dinge.has(k)).length)));
  // Das Schloss schwebt genau dort, wo die Fahne weht. Solange es zu sehen ist, ruht sie, sonst stünde sie davor
  const rund = RUNDHERUM.filter(k => (bild.teile?.[k] ?? 0) > 0 && (k !== 'FAHNE' || !oben.includes('Schloss') || vorrang.includes(k))), ruht = !rund.includes('FAHNE') && oben.includes('Schloss'), einer = vorn.find(k => rund.includes(k)) ?? rund[0], teile = alltag(Object.fromEntries(Object.entries(raketenteile(bild.teile, vorn, vorrang)).filter(([k]) => !(ruht && k === 'FAHNE') && (!rund.includes(k) || k === einer || vorrang.includes(k)))), vorrang);
  const zeigt = new Set([...plaetze.keys(), ...oben, 'Startrampe', 'Stadt']), f = { hand, bild: { ...bild, teile, bauten: alltag(Object.fromEntries([...alle].filter(([k]) => zeigt.has(k))), vorrang), dinge: Object.fromEntries([...dinge].filter(([k]) => gezeigt.has(k))) }, plaetze, wahl, traeger, stadt, inseln: traeger.has('inseln') || oben.some(k => INSELN.has(k)), links: hand.stern };
  if (!vorrang.length) merk.set(bild, f); merk.set(f.bild, f); return f;          // Aus der Auswahl selbst wird nicht noch einmal ausgewählt
}
// Wie viel weiter weg die Kamera steht, damit alles ins Bild passt, was außerhalb schwebt (1 bis 1,5)
const WEIT = { ring: 1.19, mond: 1.25, inseln: 1.25, krone: 1.2, zwilling: 1.36, wolken: 1.2, raeder: 1.2, schweif: 1.3, sonne: 1.36, nebel: 1.25, spirale: 1.42 }, GANZWEIT = { Solarfeld: 1.2, Sternenfabrik: 1.4, Wunschbrunnen: 1.4, Sonnensegel: 1.4, Klangharfe: 1.4, Kristallriese: 1.4, Urknallkanone: 1.4, 'Fliegender Teppich': 1.4, Wolkenstadt: 1.4, Sternenanker: 1.35, Sonnenthron: 1.35, Luftschiff: 1.32, Zeitmaschine: 1.32, Feuermond: 1.3, Rohrpost: 1.3, Steuerhaus: 1.28, Nebelgarten: 1.25 }, RUND = { Satellitenkette: 1.2, Kometenschweif: 1.36, Sternbild: 1.4, Spiralarme: 1.5, Himmelsuhr: 1.45, 'Eigene Sonne': 1.45, Gasriese: 1.4 };
// Ab Stufe 8 werden die Modelle sehr groß. Damit sie sich auf dem kleinen Planeten nicht berühren, stehen sie dann etwas kleiner da
export const ruecksicht = stufe => [1, 1, 1, 1, 1, 1, 1, 0.94, 0.88, 0.84, 0.8][stufe] ?? 0.8;
export function reichweite(bild) {
  if (!bild) return 1; const f = schaufenster(bild); if (f.weit) return f.weit; let w = 1; for (const k of f.traeger) w = Math.max(w, WEIT[k]);
  for (const k in f.wahl) { const a = AUSSEN[k], [x, y] = f.wahl[k] ? a.dann[f.wahl[k] - 1].ort : a.ort; w = Math.max(w, RUND[k] ?? Math.max((Math.abs(x) + 0.95) / 4.45, (1.9 - y) / 5.0)); } for (const k in f.bild.bauten) if (ganzVon(k, f.bild.bauten[k]) || (k === 'Solarfeld' && f.bild.bauten[k] > 9)) w = Math.max(w, GANZWEIT[k] ?? 1.2); return f.weit = Math.min(1.5, w) / schauVon(bild);          // Ein gewachsener Planet steht etwas größer im Bild, ein ganz neuer etwas kleiner
}
