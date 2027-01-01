// Alle Klänge des Spiels an einer Stelle. Die Dateien liegen in bild/klaenge und sind nur errechnet (klaenge/bauen.py), also frei von fremden Rechten.
// Eine Szene ruft hoer('aufstieg'). Auf Seiten ohne Ton (Bildbogen, Probe) passiert dabei nichts.
// Je Klang: [Treffer, Ruhe, Rang]
//   Treffer: Sekunde in der Datei, die auf den Augenblick im Bild fallen soll, zum Beispiel der Knall nach dem Pfeifen
//   Ruhe:    so viele Sekunden ist derselbe Klang danach nicht noch einmal zu hören. Bei neun Planeten im Bild hackt sonst ein ganzes Bergwerk
//   Rang:    0 fällt aus, wenn schon viel zu hören ist, 1 meistens nicht, 2 nie
export const KLAENGE = {
  sternschnuppen: [0.55, 0, 1], ballons: [0.5, 0, 1], rauch: [0.42, 0, 1], federn: [0.45, 0, 1], lichtblitz: [0.5, 0, 1],
  vorhang: [0.5, 0, 1], rollt: [0.6, 0, 1], herzen: [0.5, 0, 1], streifen: [0.5, 0, 1], eier: [0.5, 0, 1], iris: [0.5, 0, 1], kristalle: [0.5, 0, 1], welle: [0.58, 0, 1], konfetti: [0.3, 0, 1], tunnel: [0.55, 0, 1], blumen: [0.5, 0, 1], dreiecke: [0.5, 0, 1], blasen: [0.5, 0, 1], schweif: [0.45, 0, 1],
  knopf: [0, 1, 1], tafel: [0.12, 0.6, 0],
  landung: [2.6, 1.5, 1], aufsetzen: [0.08, 0.12, 1], start: [0.35, 1, 1], flotte: [0.3, 2, 1],
  hacke: [0, 0.45, 0], kristall: [0, 0.5, 0], hammer: [0, 0.3, 0], bauplopp: [0.09, 0.14, 1], schub: [0.3, 0.25, 1], aufstieg: [0, 0.6, 1], fund: [0, 0.6, 1], kiste: [0, 0.4, 1], besuch: [0, 0.8, 1], job: [0, 0.4, 1], haustier: [0, 0.5, 1], karton: [0, 0.8, 0], mampf: [0, 0.6, 0],
  gabe_klein: [0, 0.2, 1], flitzer: [0.5, 1, 0], gabe_nett: [0, 0.4, 2], pfeif: [1.25, 1, 1], einschlag: [0, 1, 2], steigt: [0.95, 0.25, 0], knall1: [0, 0.1, 2], knall2: [0, 0.1, 2], knall3: [0, 0.1, 2], fanfare: [0.34, 2, 2], ausnahme: [0, 4, 2], laser: [0.03, 0.08, 0], niesen: [1.08, 3, 2],
  glutwelle: [1.1, 1, 1], nordlicht: [0.8, 2, 1], knarzt: [0.5, 0.9, 1], haken: [0.02, 0.07, 1], walruf: [0.6, 1.4, 1], magen: [0.35, 1, 1], happs: [0.02, 0.07, 1], blas: [0.05, 1, 2], waechst: [0.15, 1, 1],
  ente: [0.05, 0.3, 1], schleim: [0.02, 0.09, 0], schild: [0, 0.06, 1], ufo: [0.8, 1, 1], strahl: [0.1, 1, 1], tick: [0, 0.3, 1],
  platsch: [0.02, 0.2, 1], kurbel: [0, 0.8, 0], blubber: [0, 1.4, 0], ratsche: [0, 0.35, 0], pinsel: [0.05, 0.8, 0], kran: [0.2, 1.5, 0],
  giessen: [0.1, 0.9, 0], hantel: [0, 0.3, 1], funke: [0, 0.2, 0], riff: [0, 2, 1], gesang: [0, 2, 1], applaus: [0.15, 1.5, 1], pokal: [0.4, 1.5, 2], rattern: [0, 0.6, 0],
  plink: [0, 0.04, 1], spannung: [2.4, 2, 1], wirbel: [4.9, 4, 1], zeitalter: [1.28, 1, 2], denkmal: [0, 1, 2], stuhl: [0.28, 2, 2], fluegel: [0.1, 0.4, 0],
  finger: [0, 4, 0], knarz: [0.25, 5, 0], papier: [0.15, 6, 0], tasse: [0, 3, 0],
};
export const LEITER = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 9 / 4, 5 / 2, 3, 10 / 3];        // fünf Töne, die immer zusammenpassen, zwei Oktaven hoch
const PLATZ = [4, 9, 16];                                                                 // so viele Klänge dürfen je Rang schon laufen
export const klaenge = { ton: null, stumm: false, uhr: () => performance.now() / 1000, zuletzt: new Map(), beiKlang: null };

// in: Sekunden, bis der Treffer kommen soll. x: -1 links bis 1 rechts. tempo ändert auch die Tonhöhe. Ergebnis: Ist der Klang zu hören?
export function hoer(name, { in: bis = 0, staerke = 1, tempo = 1, x = 0 } = {}) {
  const t = klaenge.ton; if (!t || klaenge.stumm) return false; const [treff, ruhe, rang] = KLAENGE[name], um = klaenge.uhr() + bis, her = um - (klaenge.zuletzt.get(name) ?? -99); if (Math.abs(her) < ruhe || t.klingt >= PLATZ[rang]) return false;
  const vor = bis - treff / tempo; if (!t.klang(name, { verzug: Math.max(0, vor), ab: Math.max(0, -vor * tempo), staerke: staerke * (her < 1 && ruhe < 0.25 && rang < 2 ? 0.6 : 1), tempo, x })) return false;      // Kommt er gleich noch einmal, dann leiser
  klaenge.zuletzt.set(name, um); klaenge.beiKlang?.(name, bis, staerke); return true;
}
// Sekunden, die ein Klang vor seinem Treffer schon läuft: So früh muss er losgehen
export const vorlauf = name => KLAENGE[name][0];
// Klänge einer ganzen Szene, wie Noten: [Zeitpunkt des Treffers, Klang, Werte]. Ergebnis: einmal je Bild mit der Szenenzeit aufrufen
export function partitur(noten) { const l = noten.map(([um, name, o]) => [um - vorlauf(name), um, name, o]).sort((a, b) => a[0] - b[0]); let i = 0; return T => { while (i < l.length && T >= l[i][0]) { const [, um, name, o] = l[i++]; if (T < um + 0.3) hoer(name, { in: um - T, ...o }); } }; }
