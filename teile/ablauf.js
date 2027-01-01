// Wann an einer Station was passiert: reine Rechnung, ohne Bild. Das Bild richtet sich danach (taten.js), und der Dienst rechnet damit aus, wann ein neuer Bau
// dasteht (dienst/regie/sprecher.mjs). So redet das Huhn über den Bagger, wenn er auftaucht, und nicht drei Sekunden vorher
const klemm = (x, a, b) => Math.min(b, Math.max(a, x));
// Wie viel Zeit eine Tat im Vergleich zu den anderen bekommt, und wie viele Sekunden höchstens
export const GEWICHT = { landung: 1.6, graben: 1.1, bau: 1.3, start: 1.4, rueckkehr: 1.7, besuch: 1.6, job: 0.9, geschenk: 1.7, aufstieg: 0.9, tier: 1.5, angeln: 1.6, kochen: 1.4, farbe: 1.3, helfen: 1.6, pflanzen: 1.5, tauchen: 1.6, training: 1.4, labor: 1.4, konzert: 1.6, geschaeft: 1.6, stern: 1.6, park: 1.6, zug: 1.6, museum: 1.5 }, HOECHSTENS = { landung: 4.6, graben: 5.5, bau: 5.2, start: 5, rueckkehr: 5.4, besuch: 5.6, job: 4, geschenk: 5, aufstieg: 3.5, tier: 5.2, angeln: 5.6, kochen: 5.4, farbe: 4.8, helfen: 5.6, pflanzen: 5.4, tauchen: 5.6, training: 5.2, labor: 5.2, konzert: 5.8, geschaeft: 5.6, stern: 5.6, park: 5.8, zug: 5.8, museum: 5.4 };
const gewichtVon = m => GEWICHT[m.art] + 0.35 * Math.max(0, (m.schritte?.length ?? 1) - 1);
// So viele Sekunden brauchen diese Taten zusammen, wenn jede ihre Zeit bekommen soll. je: Sekunden je Gewicht
export const brauchen = (taten, je) => taten.reduce((a, m) => a + Math.min(HOECHSTENS[m.art] ?? 4, je * gewichtVon(m)), 0);
// Wann im Bild das passiert, worum es geht, als Anteil an der Dauer der Tat: Der Fisch springt aus dem See, die Rakete kommt frisch lackiert aus der Farbwolke
export const WIRKT = { angeln: 0.42, farbe: 0.44, tauchen: 0.45 };
// Jede Tat hat mehrere Abläufe (werktaten.js, baustellen.js, taten.js), sie wechseln reihum. Der Dienst sucht aus (leiter.mjs), das Bild zeigt genau den, und darum können Huhn und Wolfgang darüber reden:
// null: nichts Besonderes, sonst [Name, ab wann er zu sehen ist: Sekunden vor (minus) oder nach dem Augenblick, um den es geht, null: von Anfang an]
export const ABLAEUFE = {
  angeln: [null, ['Tauziehen', -0.8], ['reingezogen', 0], ['Schnur reißt', -0.3]], kochen: [null, ['Zutaten fliegen', null], ['kocht über', -0.4], ['Stichflamme', -0.35]], pflanzen: [null, ['zieht am Kraut', null], ['Wunderdünger', -0.1]],
  tauchen: [null, ['mit Anlauf', -0.6], ['Fontäne', 0.1]], training: [null, ['Liegestütze', null], ['Seilspringen', null]], labor: [null, ['Knall', 0.1], ['Blitze', null]], konzert: [null, ['Gesang', null], ['Sprung ins Publikum', 0]],
  geschaeft: [null, ['Raumschiff hält', null], ['Stapel kippt', -0.3]], stern: [null, ['Stern geht aus', -0.8], ['Sternschnuppe', -0.4]], park: [null, ['Karussell dreht durch', 0], ['Ballonfahrt', -0.6]], zug: [null, ['fährt vorbei', null], ['Fracht purzelt', 0]], museum: [null, ['Alarm', null], ['Stück fällt', -0.4]],
  graben: [null, ['Presslufthammer', null], ['Sprengung', null], ['Riesenkristall', null]], bau: [null, ['Lieferung', null], ['Gerüst', null], null, null, null, null], start: [null, null, null, null, null], rueckkehr: [null, null, null, null], landung: [null, null, null, null],
};
// Bauten außerhalb des Planeten: Dort hämmert die Figur auf einer Scheibe, ohne Kran, Flieger oder Gerüst. Ein Test vergleicht das mit aussen.js
export const AUSSENBAU = new Set(['Raumhafen', 'Satellitenkette', 'Mini-Alien', 'Ringstation', 'Mondbasis', 'Mondaufzug', 'Sternwarte', 'Riesenschirm', 'Schwebende Insel', 'Schloss', 'Drache', 'Sternenkraftwerk', 'Sonnenthron', 'Goldbrunnen', 'Ehrentor', 'Sonnensegel', 'Zwillingsdorf', 'Sternenbrücke', 'Rohrpost', 'Riesenschaukel', 'Wolkenstadt', 'Luftschiff', 'Regenbogenrutsche', 'Blitzfänger', 'Riesenzahnrad', 'Dampfmaschine', 'Roboterwerkstatt', 'Murmelbahn', 'Riesendüse', 'Kometenschweif', 'Steuerhaus', 'Sternenanker', 'Eigene Sonne', 'Feuermond', 'Gasriese', 'Planetenkarussell', 'Sternbild', 'Nebelgarten', 'Sternenfabrik', 'Zeitmaschine', 'Spiralarme', 'Weltentor', 'Himmelsuhr', 'Urknallkanone']);
export const besonders = t => { const a = ABLAEUFE[t.art]?.[t.ablauf]; if (!a) return null; if (t.art === 'bau') { const s = t.schritte?.[0]; if (s?.art !== 'bau' || AUSSENBAU.has(s.name) || t.schritte.at(-1).art !== 'bau') return null; } return { name: `ABLAUF ${t.art} ${a[0]}`, um: a[1] }; };
// So viele Sekunden nach dem Beginn eines Halts geht es los, vorher fliegt die Kamera noch hin. In der Einzelszene steht sie gleich davor (EINZELN)
export const vorlaufVon = je => Math.min(1.3, 0.28 * je), EINZELN = 1.1;
// Mehrere Planeten (n) an einem Halt von so vielen Sekunden (zeit): Erst sind so lange alle zusammen zu sehen, dann fliegt die Kamera zur Hauptperson
export const alleDa = (n, zeit) => Math.min(n < 3 ? 1.75 : n < 4 ? 2.2 : 2.5, 0.52 * zeit);
// Mehrere fliegen zusammen los (verkehr.js): Ab wann steigen sie auf, und wann setzt der Erste auf?
export const REISEN_LOS = 5, REISEN_DA = 7.7;
// Raketenrennen (ereignisse.js): So viele Sekunden nach dem Beginn des Finales ist die erste Rakete im Ziel
export const RENNZIEL = 11.4;
// Vor dem großen Auftritt am Ende eines BAUEN bleibt etwas Zeit, sonst verschwände das Gewöhnliche davor gleich wieder
export const atempause = je => klemm(je * 0.2, 0.6, 2);
// Alle Taten der Reihe nach: { plan: [{ m, ab, d }], ende }. pause: so viele Sekunden mehr bekommt neustes, das jüngste BAUEN. knapp: Alle zusammen dürfen höchstens so lange dauern
// zugleich: Für eins nach dem anderen ist keine Zeit, alles passiert auf einmal (Planeten am Rand einer Gruppe)
export function tatenplan(taten, { je, vorlauf, knapp = 99, neustes = null, pause = 0, zugleich = false }) {
  const gw = taten.map(gewichtVon), summe = gw.reduce((a, b) => a + b, 0) || 1, frei = Math.max(0.7, Math.min(knapp, je - vorlauf - 0.12) - pause); let ab = vorlauf;
  if (zugleich) return { plan: taten.map(m => ({ m, ab, d: Math.min(HOECHSTENS[m.art] ?? 4, frei) })), ende: ab + frei };
  return { plan: taten.map((m, i) => { const d = Math.min(HOECHSTENS[m.art] ?? 4, frei * gw[i] / summe), x = { m, ab, d }; ab += d + (m === neustes ? pause : 0); return x; }), ende: ab };
}
// Mehrere Ausbauten in d Sekunden. vor: So lange wird gehämmert, bis der erste dasteht. abst: Sekunden von einem zum nächsten, danach bleibt noch Zeit für den letzten, um den es am meisten geht
export const schritttakt = (d, n) => ({ vor: klemm(d * 0.3, 0.22, n > 1 ? 0.9 : 1.2), abst: klemm(d * 0.62 / Math.max(1, n), 0.22, 1.1) });
// Ein Planet allein im Bild: So viele Sekunden nach dem Beginn des Halts steht der letzte Ausbau der Tat m da, oder der Fisch springt heraus. gross: Der letzte bekommt nach Gewöhnlichem seinen großen Auftritt
const taucht = ({ m, ab, d }, pause) => { if (WIRKT[m.art]) return ab + d * WIRKT[m.art]; const n = m.schritte?.length ?? 1, { vor, abst } = schritttakt(d, n); return ab + vor + (n - 1) * abst + pause; };
// Der Augenblick, um den es bei dieser Tat geht, auch dort, wo man vorher schon etwas sieht
export function augenblick(taten, m, { je, vorlauf = vorlaufVon(je) }) { const x = tatenplan(taten, { je, vorlauf }).plan.find(x => x.m === m); return x.ab + x.d * (WIRKT[m.art] ?? (m.art === 'graben' ? 0.5 : 0.46)); }
export function stehtNach(taten, m, { je, vorlauf = vorlaufVon(je), gross = false }) {
  const neustes = taten.findLast(t => t.art === 'bau'), pause = gross && m === neustes ? atempause(je) : 0, x = tatenplan(taten, { je, vorlauf, neustes, pause }).plan.find(x => x.m === m); return taucht(x, pause);
}
// Dasselbe für alle Taten: [{ m, ab, d, da }]. gross(t): Bekommt der letzte Ausbau dieser Tat nach Gewöhnlichem seinen großen Auftritt?
export function fahrplan(taten, { je, vorlauf = vorlaufVon(je), gross = () => false }) { const neustes = taten.findLast(t => t.art === 'bau'), pause = neustes && gross(neustes) ? atempause(je) : 0; return tatenplan(taten, { je, vorlauf, neustes, pause }).plan.map(x => ({ ...x, da: taucht(x, x.m === neustes ? pause : 0) })); }
