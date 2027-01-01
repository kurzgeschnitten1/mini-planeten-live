// Alle Bauten. Jeder Bau ist eine Funktion (b, s) in bauten/alterNN.js: b ist der Bausatz, s die Ausbaustufe 1 bis 10.
//
// Maße: Alles steht auf y = 0, vorne ist +z, die Kamera schaut von vorne oben. Halbmesser höchstens 0,65, Höhe höchstens 1,6.
// Ab Stufe 8 darf es größer werden, bis 1,0 und 2,6. Jede Stufe muss man bei Tag aus der Ferne sehen, also Umriss oder kräftige Farbe ändern.
// b.matt(...) normaler Stoff, b.glanz(...) Metall und Kristall, b.licht(...) leuchtet von selbst, b.glas(...) durchsichtig, b.schein(...) Lichtschein, der nur heller macht.
// b.dreht(bau, ort, lauf) ein bewegliches Teil am Platz, b.kreist(bau, lauf) etwas, das um den ganzen Planeten läuft (Mitte 0,0,0, Halbmesser 3).
import { t, Kugel, Rohr, Kegel, Kiste } from './bausteine.js';
import { kasten } from './grundlagen.js';
import { Bausatz, Vorrat, eckenVon } from './bausatz.js';
import { seiteZur } from './blick.js';
import * as alter01 from './bauten/alter01.js'; import * as alter02 from './bauten/alter02.js'; import * as alter03 from './bauten/alter03.js'; import * as alter04 from './bauten/alter04.js'; import * as alter05 from './bauten/alter05.js'; import * as alter06 from './bauten/alter06.js'; import * as alter07 from './bauten/alter07.js';
import * as alter08 from './bauten/alter08.js'; import * as alter09 from './bauten/alter09.js'; import * as alter10 from './bauten/alter10.js'; import * as alter11 from './bauten/alter11.js'; import * as alter12 from './bauten/alter12.js'; import * as alter13 from './bauten/alter13.js'; import * as alter14 from './bauten/alter14.js'; import * as alter15 from './bauten/alter15.js';
import * as alter16 from './bauten/alter16.js'; import * as alter17 from './bauten/alter17.js'; import * as alter18 from './bauten/alter18.js'; import * as alter19 from './bauten/alter19.js'; import * as alter20 from './bauten/alter20.js'; import * as stadt from './bauten/stadt.js';

export const BAU = { ...alter01, ...alter02, ...alter03, ...alter04, ...alter05, ...alter06, ...alter07, ...alter08, ...alter09, ...alter10, ...alter11, ...alter12, ...alter13, ...alter14, ...alter15, ...alter16, ...alter17, ...alter18, ...alter19, ...alter20, ...stadt };
const namen = new Map(Object.keys(BAU).map(k => [k.toLowerCase(), k])), schluessel = n => n.toLowerCase().replace(/[^a-zäöüß]/g, '');
export const modellVon = name => BAU[namen.get(schluessel(name))] ?? null;
// Solange ein Modell noch fehlt: ein Turm aus bunten Stockwerken, der mit jeder Stufe wächst
const FARBEN = [0xff7a2f, 0x3f8cff, 0xffc928, 0x35c27a, 0xff5fb0, 0x9b5cff, 0x4fd2ff];
const platzhalter = name => (b, s) => {
  let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0; const f = FARBEN[h % 7], g = FARBEN[(h >> 3) % 7 === h % 7 ? (h + 2) % 7 : (h >> 3) % 7];
  b.matt(t(Rohr(0.6, 0.66, 0.1, 16), 0x5a5784, [0, 0.05, 0])); for (let i = 0; i < s; i++) { const r = 0.5 - i * 0.022; b.matt(t(Kiste(r * 1.7, 0.19, r * 1.7, 0.05), i % 2 ? g : f, [0, 0.2 + i * 0.2, 0], [0, i * 0.12, 0]), t(kasten(r * 0.9, 0.09, r * 1.74), 0xfff0b0, [0, 0.2 + i * 0.2, 0], [0, i * 0.12, 0])); }
  b.matt(t(Kegel(0.34, 0.36, 4), h % 2 ? 0xe8344e : 0x2b3a94, [0, 0.28 + s * 0.2, 0], [0, 0.78, 0])); b.licht(t(Kugel(0.09, 1), 0xfff3a0, [0, 0.5 + s * 0.2, 0]));
};
const vorrat = new Vorrat(1.5e6, eckenVon);                         // höchstens 1,5 Millionen Ecken, rund 55 MB
export const bautenvorrat = vorrat;
// Mancher Ausbau verändert den ganzen Planeten: Name.ganz = { ab, stelle, bau(b, s), regung(o, T, k, s), hut, bis, schild } am Bau. bau zeichnet neben dem Planeten, Mitte 0/0/0, Halbmesser 3.
// stelle: oben, unten, rundum, hinten oder reif (eng um den Planeten herum). Je Stelle ist nur einer zu sehen, der aus dem spätesten Zeitalter. regung bewegt den ganzen Planeten, auch das macht immer nur einer. bis: Ab diesem Zeitalter ist es nur noch zu sehen, während es gebaut wird. schild: 1 = Das Namensschild rückt höher, weil es sonst mitten davor läge
export const ganzVon = (name, s) => { const g = modellVon(name)?.ganz; return g && s >= g.ab ? g : null; };
export const ganzsatz = (name, s) => vorrat.hole(`${name}:${s}:ganz`, () => { const b = new Bausatz(); modellVon(name).ganz.bau?.(b, s); return b.fertig(); });
// bauten: [[Name, Stufe], ...]. hut: Der Planet trägt einen Hut aus einem Geschenk, dann bleibt oben alles, wie es ist. vorrang: Diese Bauten zeigt die Szene gerade, sie gehen vor. Ergebnis: { da: Namen, die zu sehen sind, regt: der Name, der bewegt }
// hoechstens: so viele zugleich, die gerade gebauten nicht mitgezählt
export function geltend(bauten, { hut = false, vorrang = [], alter = 0, hoechstens = 99 } = {}) {
  const l = bauten.filter(([k, s]) => ganzVon(k, s) && !(hut && modellVon(k).ganz.stelle === 'oben') && (vorrang.includes(k) || alter < (modellVon(k).ganz.bis ?? 99))).map(([k]) => k).sort((a, b) => vorrang.includes(b) - vorrang.includes(a) || (rang.get(b) ?? 0) - (rang.get(a) ?? 0)), stellen = new Set(), da = new Set();
  for (const k of l) { const { stelle } = modellVon(k).ganz; if ((stelle && stellen.has(stelle)) || (!vorrang.includes(k) && da.size >= hoechstens)) continue; stellen.add(stelle); da.add(k); } return { da, regt: l.find(k => da.has(k) && modellVon(k).ganz.regung) ?? null };
}
// Trägt der Bau den Namen der Person? Name.mitNamen = { ab, bau(b, wort, s) } am Bau, in denselben Maßen wie der Bau. Nur im Browser, wort sind höchstens zwölf Großbuchstaben (namenszug in hilfe.js malt sie)
export const namensbau = (name, s) => { const n = modellVon(name)?.mitNamen; return n && s >= n.ab ? n : null; };
export const bausatz = (name, s) => vorrat.hole(`${name}:${s}`, () => { const b = new Bausatz(); (modellVon(name) ?? platzhalter(name))(b, s); return b.fertig(); });

// ---------- Plätze ----------
// [Länge, Breite] in Grad, 0/0 zeigt zur Kamera, plus ist rechts und oben. a: normal, g: Planet mit Brille oder Bart, h: dazu ein Hut
// Oben am Rand stehen vor dem dunklen Himmel von links nach rechts die Stadt, der Arbeitsplatz und die Rakete. Das Haustier wohnt vorn in der Mitte, die Bauten bekommen ihre Stellen in schaufenster.js
export const PLATZ = {
  RAKETE: { a: [46, 44], g: [80, 34], h: [80, 34] }, ARBEIT: { a: [-6, 57], g: [62, 58], h: [-74, 34] }, FAHNE: { a: [-75, 66], g: [-90, 72], h: [-112, 40] }, Stadt: { a: [-54, 24], g: [-62, 46], h: [-60, -4] }, TIER: { a: [8, 15], g: [22, 74], h: [48, 10] },
  WERK: { a: [-13, 55], g: [62, 58], h: [-74, 34] }, POKAL: { a: [17, 37], g: [-14, 58], h: [-46, 12] }, WERK2: { a: [-46, -18], g: [-80, 6], h: [-112, 0] }, WERK3: { a: [4, -29], g: [0, -54], h: [26, -54] },          // WERK: See, Küche, Garten und alles andere, was die Leute selbst aufbauen. Daneben ihr bester Pokal. WERK2 und WERK3 gibt es erst auf einem gewachsenen Planeten (werkplatz.js)
  'Startrampe': { a: [46, 44], g: [80, 34], h: [80, 34] }, 'Rover': { a: [0, -19], g: [0, -19], h: [0, -19] },
};
// Für diese Blickrichtung ist jeder Bau gemacht. Steht er woanders, dreht er sich so, dass die Kamera ihn von derselben Seite sieht
export const HEIMAT = {
  'Solarfeld': [-38, 48], 'Mine': [-2, 28], 'Kuppel': [62, 28], 'Garten': [-30, 18], 'Funkturm': [-74, 44], 'Weltraumkatze': [26, 20], 'Windrad': [112, 52], 'Wolkenmaschine': [-60, 20], 'Bohrturm': [86, 14], 'Roboterhund': [60, 2],
  'Wald': [-46, -8], 'Bauernhof': [-14, 0], 'Stadion': [14, -6], 'Achterbahn': [-76, -28], 'Strand': [-2, -32], 'Wasserfall': [-34, -36], 'Hafen': [32, -34], 'Leuchtturm': [66, -26],
  'Wohnturm': [-38, 48], 'Kino': [-2, 28], 'Disko': [62, 28], 'Flugtaxis': [112, 52], 'Neonstraße': [-30, 18], 'Riesenrad': [-74, 44], 'Reaktor': [-60, 20], 'Lichtkanone': [86, 14],
  'Kristallwald': [-46, -8], 'Regenbogenprisma': [-14, 0], 'Klangharfe': [14, -6], 'Kristallriese': [-76, -28], 'Feenwald': [-2, -32], 'Wunschbrunnen': [-34, -36], 'Fliegender Teppich': [32, -34], 'Zauberturm': [66, -26],
};
// FOLGE: So kommen die Bauten im Spiel dazu, vom ersten bis zum letzten Zeitalter, wie in daten/spielplan.json. Danach richtet sich, was als neu gilt. ordne: eine andere Reihenfolge
const FOLGE = ('Solarfeld,Mine,Kuppel,Rover,Startrampe,Garten,Funkturm,Weltraumkatze,Windrad,Wolkenmaschine,Bohrturm,Roboterhund,Wald,Bauernhof,Stadion,Achterbahn,Strand,Wasserfall,Hafen,Leuchtturm,' +
  'Wohnturm,Kino,Disko,Flugtaxis,Neonstraße,Riesenrad,Reaktor,Lichtkanone,Raumhafen,Satellitenkette,Mini-Alien,Ringstation,Mondbasis,Mondaufzug,Sternwarte,Riesenschirm,Schwebende Insel,Schloss,' +
  'Drache,Sternenkraftwerk,Sonnenthron,Goldbrunnen,Sonnensegel,Ehrentor,Zwillingsdorf,Sternenbrücke,Rohrpost,Riesenschaukel,Kristallwald,Klangharfe,Regenbogenprisma,Kristallriese,Wolkenstadt,' +
  'Luftschiff,Regenbogenrutsche,Blitzfänger,Riesenzahnrad,Dampfmaschine,Roboterwerkstatt,Murmelbahn,Riesendüse,Kometenschweif,Steuerhaus,Sternenanker,Zauberturm,Feenwald,Wunschbrunnen,' +
  'Fliegender Teppich,Eigene Sonne,Feuermond,Gasriese,Planetenkarussell,Sternbild,Nebelgarten,Sternenfabrik,Zeitmaschine,Spiralarme,Weltentor,Himmelsuhr,Urknallkanone').split(',');
const rang = new Map();
export const ordne = namen => { rang.clear(); namen.forEach((n, i) => rang.set(n, i)); }, rangVon = name => rang.get(name) ?? -1;
ordne(FOLGE);
// Der feste Platz von etwas, das nicht wandert. Bauten: ihre Heimat, solange kein Planet ihnen eine Stelle gibt (Planet.platzVon)
export const platzVon = (name, art = 'a') => PLATZ[name]?.[art] ?? HEIMAT[name] ?? HEIMAT.Mine;
// Drehung um die Hochachse an der Stelle p
export const drehVon = (name, art = 'a', p = platzVon(name, art)) => { const q = HEIMAT[name]; return name === 'Stadt' || name === 'TIER' ? seiteZur(p, art !== 'a') : q ? seiteZur(p, art !== 'a') - seiteZur(q, false, true) : 0; };
