// Kurze Antworten (INFO, PLATZ, notierte Befehle): Wer kommt als Nächstes in die Zeilen unter der Reihe? Ohne Bild, damit es sich prüfen lässt.
// Fragen gehen vor. Fragen viele zugleich, stehen die Antworten kürzer nebeneinander. Notierte Befehle mehrerer Leute teilen sich eine Zeile.
const RANG = { versteckt: 3, nur_sichtbar: 3, platz: 3, info: 3, frei: 3, nicht_da: 3, noch_nicht: 2, start: 2, graben: 2, flug_gemerkt: 2, folgt: 1, mit: 1, gemerkt: 0 }, rang = q => RANG[q.was] ?? 2;
const VIELE = { gemerkt: 'euer Befehl läuft nach der Pause, andere sofort', frei: 'ihr wartet gerade nicht, schreibt GRABEN oder BAUEN', mit: 'sind dabei' };      // dasselbe für mehrere Leute zugleich
export const LESEN = 6.5, HOECHSTENS = 30, BREIT = 56, FRISCH = 25;      // LESEN: so lange steht eine Zeile (Sekunden). BREIT: so viele Zeichen passen hinein. FRISCH: Danach stimmt eine Antwort nicht mehr
export class Kurzliste {
  constructor() { this.warten = []; this.seit = 0; }
  // q: { nr, name, text, was, knapp }. was: worum es geht, knapp: dieselbe Antwort in zwei, drei Worten. t: Uhr in Sekunden. Fragt jemand noch einmal dasselbe, zählt nur die neue Antwort
  rein(q, t = 0) {
    const alt = this.warten.findIndex(x => x.name && x.name === q.name && x.was === q.was); if (alt >= 0) this.warten[alt] = { ...q, ab: t }; else this.warten.push({ ...q, ab: t });
    while (this.warten.length > HOECHSTENS) { const r = Math.min(...this.warten.map(rang)); this.warten.splice(this.warten.findIndex(x => rang(x) === r), 1); }
  }
  // War die Zeile noch nicht lange genug zu lesen, kommt sie später noch einmal
  zurueck(z) { this.warten.unshift(...z.teile); }
  // Ohne nr: alle
  vergiss(nr) { this.warten = nr === undefined ? [] : this.warten.filter(x => x.nr !== nr); }
  // Ergebnis: { stuecke: [{ namen: [...], mehr, text }], teile } oder null. Meist ist es ein Stück, im Andrang sind es zwei oder drei
  naechste(t = 0) {
    this.warten = this.warten.filter(x => t - x.ab < FRISCH); if (!this.warten.length) return null; // Nach drei Fragen sind die Notierten dran, sonst kämen sie im Andrang nie
    const r = Math.max(...this.warten.map(rang)), q = (this.seit >= 3 && this.warten.find(x => x.was === 'gemerkt')) || this.warten.find(x => rang(x) === r), nimm = l => { this.warten = this.warten.filter(x => !l.includes(x)); return l; };
    this.seit = q.was === 'gemerkt' ? 0 : this.seit + 1;
    // So viele, wie von vorn in eine Zeile passen
    const passt = (l, breite) => { let n = 0; return l.filter((x, i) => (n += breite(x)) <= BREIT || !i); };
    if (VIELE[q.was]) { const l = this.warten.filter(x => x.was === q.was); if (l.length > 1) { const namen = passt(l, x => x.name.length + 2 + VIELE[q.was].length * (x === l[0] ? 0.55 : 0)).map(x => x.name); return { stuecke: [{ namen, mehr: l.length - namen.length, text: VIELE[q.was] }], teile: nimm(l) }; } }
    const kurz = q.knapp ? this.warten.filter(x => x.knapp) : []; if (kurz.length >= 3) { const l = passt(kurz, x => x.name.length + x.knapp.length + 4); if (l.length > 1) return { stuecke: l.map(x => ({ namen: [x.name], mehr: 0, text: x.knapp })), teile: nimm(l) }; }
    return { stuecke: [{ namen: q.name ? [q.name] : [], mehr: 0, text: q.text }], teile: nimm([q]) };
  }
}
