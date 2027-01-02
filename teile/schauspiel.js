// Huhn und Wolfgang in ihrem Studio: was sie zu welcher Szene tun. Die Sätze wählt der Dienst aus, hier werden sie gespielt.
// Einer spricht, der andere hört zu: Er dreht sich hin, nickt, lacht mit, schüttelt den Kopf oder sagt leise ein, zwei Wörter dazwischen (dazwischen). Eine Antwort (nach) kommt mal sofort, mal nach einem kleinen Augenblick,
// und manchmal fällt sie dem anderen ins Wort (luft unter 0). Dann sind für einen Wimpernschlag beide zu hören, wie in jedem echten Gespräch. Wie lange, plant der Dienst (wolfgang.mjs, luft).
import { wuerfel } from './huhn.js';
import { hoer } from './klaenge.js';
import { PLATZ } from './studio.js';

const HIN = [PLATZ.huhn, [-2.55, -0.03, -0.45], [-2.1, -0.03, -0.7], [-1.78, -0.03, -0.55]], HER = [...HIN].reverse();
const NAH = new Set(['flüstert', 'traurig']), GRUSS = new Set(['einschlagen', 'winken']);
// Kleine Auftritte der beiden, die Szene sagt nur, wann
const AKTE = {
  hinunter: s => s.schau(0, -0.8, 1.1),
  staunen: s => { s.laune('staunt'); s.schau(0, -0.85, 1.3); s.halte(1.3); },
  freude: s => { s.st.jubel(1.8); s.h.huepfe(1.5, 0.36, 1.8); s.st.federstoss(6); s.laune('freut sich', s.wolf); s.w.mache('daumen', 1.9); s.w.huepfe(0.9, 0.2, 1.7); s.halte(1.6); },
  jubel: s => { s.weit(); s.st.jubel(3.4); s.st.federstoss(12); s.jubelt(2.8); s.h.huepfe(2.6, 0.46, 1.8); s.laune('freut sich', s.wolf); s.w.mache('jubeln', 2.8); s.w.huepfe(2.4, 0.3, 1.6); s.halte(3.2); },
  feier: s => { s.weit(); s.st.jubel(5.4); s.st.federstoss(18); s.jubelt(4); s.h.huepfe(3.8, 0.54, 1.75); s.laune('freut sich', s.wolf); s.w.mache('jubeln', 4); s.w.huepfe(3.6, 0.38, 1.6); s.halte(4.6); },
  ausrasten: s => { s.weit(); s.st.jubel(6.2); s.st.federstoss(24); s.jubelt(5); s.h.huepfe(5.0, 0.62, 1.75); s.laune('staunt', s.wolf); s.w.mache('kopf', 1.7); s.spaeter(1.7, () => { if (s.w.rede) return; s.w.stimmung = 'freut sich'; s.w.mache('jubeln', 3); s.w.huepfe(3, 0.42, 1.65); }); s.halte(5); },
  abflug: s => { s.st.fahrt.ziel = 1; s.w.mache('kopf', 2.4); s.spaeter(16, () => { s.st.fahrt.ziel = 0; }); },      // Die Rakete des Huhns fliegt wirklich, das Studio ist ihr Cockpit
  aufprall: s => { s.st.fahrt.ziel = 0; s.st.federstoss(14, PLATZ.huhn[0], 0.2); s.laune('staunt', s.wolf); },
  flattern: s => { s.h.mache('flattern', 2.2); s.laune('staunt', s.wolf); s.w.mache('kopf', 2); s.halte(2.2); for (const d of [0.1, 0.65, 1.2, 1.7]) s.spaeter(d, () => hoer('fluegel')); },
  // Das Huhn kippt mit dem Stuhl um, Wolfgang schaut erst erschrocken hin und muss dann lachen
  fallen: s => { hoer('stuhl', { in: 0.6 }); s.h.falle(); s.st.federstoss(16, PLATZ.huhn[0], 0.2); s.laune('staunt', s.wolf); s.w.wende(-1, 4.2); s.halte(4.6); s.spaeter(0.7, () => { s.h.stimmung = 'staunt'; if (!s.h.steht) s.st.lage = 'beide'; }); s.spaeter(1.9, () => { if (s.w.rede) return; s.w.stimmung = 'lacht'; s.w.lache(1.9); s.w.mache('bauch', 2); }); s.spaeter(2.2, () => s.h.schau(-0.8, 0.1, 0.5)); s.spaeter(2.8, () => s.h.schau(0.8, 0.1, 0.5)); s.spaeter(3.6, () => { s.h.stimmung = 'ruhig'; }); },
};
// Was man dabei leise hört: [Klang, wie oft, nach so vielen Sekunden]
const AMTISCH = { klopfen: ['finger', 0.9, 0.3], stütze: ['knarz', 0.5, 0.3], hüfte: ['knarz', 0.6, 0.3], erklären: ['papier', 0.4, 0.2] };
const NEBENHER = { huhn: [['winken', 1.6], ['stütze', 2], ['klopfen', 1.2], ['tanzen', 2.6], ['hüfte', 1.6], ['tippen', 1.8], ['flattern', 0.9], ['zurücklehnen', 2.2], ['tanzen', 2.2]], wolf: [['stütze', 2], ['daumen', 1.4], ['klopfen', 1.2], ['winken', 1.6], ['verschränkt', 2.2], ['tippen', 2], ['zurücklehnen', 2.4], ['tanzen', 2.4], ['hüfte', 1.6]] };
// Und das macht, wer gerade zuhört
const ZUHOERT = [['stütze', 2], ['lauschen', 1.5], ['verschränkt', 2], ['hüfte', 1.6], ['zurücklehnen', 1.9], ['klopfen', 0.9], ['herz', 1.3]];
// Was der Zuhörer für ein Gesicht macht und wie oft
const MIT = { lacht: ['lacht', 0.75], schreit: ['staunt', 0.6], 'flippt aus': ['staunt', 0.8], traurig: ['traurig', 0.5], staunt: ['staunt', 0.45], 'freut sich': ['freut sich', 0.6], neidisch: ['neidisch', 0.35] };

// Einer der beiden. hin: Dort sitzt der andere, -1 links, 1 rechts. haltBis: So lange gehört das Gesicht einem Auftritt, ruheAb: Dann schaut er wieder normal
const einer = (wer, f, hin) => ({ wer, f, hin, sagt: null, haltBis: 0, ruheAb: 0, stillSeit: 0, naechst: wuerfel(1, 2.5), zuletzt: '' });

export class Schauspiel {
  // still: Gleich kommt etwas anderes, niemand fängt mehr einen neuen Satz an. gesagt: Kennung → { ende, soll } für die Sätze dieser Szene. geplant: Diesen Satz sagt das Huhn erst, wenn es an seiner Rakete steht
  constructor({ huhn, wolf, studio, anzeige }) {
    this.h = huhn; this.w = wolf; this.huhn = einer('huhn', huhn, 1); this.wolf = einer('wolf', wolf, -1); this.beide = [this.huhn, this.wolf]; this.st = studio; this.an = anzeige; this.T = 0; this.akte = []; this.reden = []; this.dann = []; this.stummSeit = 0; this.geht = false; this.knopfT = -99; this.beiRede = () => {}; this.nr = 0; this.still = false; this.sagt = null; this.gesagt = new Map(); this.geplant = null; this.redner = null;
  }
  get zeit() { return this.h.zeit; }
  // Wer gerade spricht. Reden kurz beide, der, der zuletzt angefangen hat. Leise Einwürfe (neben) zählen nicht
  spricht(p) { return !!p.f.rede && !p.f.rede.neben; }
  get redet() { return this.redner && this.spricht(this.redner) ? this.redner : this.beide.find(p => this.spricht(p)) ?? null; }
  spaeter(d, f) { this.dann.push([this.zeit + d, f]); }
  halte(d) { for (const p of this.beide) { p.haltBis = Math.max(p.haltBis, this.zeit + d); p.ruheAb = p.haltBis + 0.1; } }
  laune(was, nur = null) { for (const p of this.beide) if ((!nur || p === nur) && !(p === this.wolf && p.f.rede)) p.f.stimmung = was; }
  schau(x, y, dauer) { for (const p of this.beide) p.f.schau(x + p.hin * 0.12, y, dauer); }
  // Spricht das Huhn gerade, macht es schon die Geste zu seinem Satz
  jubelt(dauer) { if (!this.h.rede) { this.h.stimmung = 'freut sich'; this.h.mache('jubeln', dauer); } }
  weit() { if (!this.h.steht) this.st.lage = 'wild'; }
  ruhig(p) { p.ruheAb = 0; if (this.zeit >= p.haltBis && !p.f.rede) p.f.stimmung = 'ruhig'; }

  // Eine Szene ist gerade sichtbar geworden (seit: so viele Sekunden läuft sie schon)
  // Ein großes Geschenk schneidet beiden das Wort ab, wie jedem, der gerade überrascht wird. Eine Antwort an jemanden sagen sie zu Ende
  szene(m, sz, seit = 0) {
    this.T = seit; this.nr++; this.still = false; this.geplant = null; this.gesagt.clear(); if (m.art === 'auftritt' && this.redet && !this.sagt?.zuruf) this.verstumme(); this.akte = (sz.akte ?? []).filter(([t]) => t >= seit - 0.1).sort((a, b) => a[0] - b[0]); this.reden = (m.rede ?? []).filter(r => r.ab >= seit - 0.4).sort((a, b) => a.ab - b.ab);
    for (const p of this.beide) { p.ruheAb ||= this.zeit + 0.4; if (!this.akte.length && this.zeit > p.haltBis && !this.geht) p.f.schau(p.hin * 0.15, -0.75, 0.9); }
  }
  // Fällt ein Satz weg, dann auch jede Antwort auf ihn und der Rest seines Gesprächs
  ohne(weg) { const w = new Set(weg), k = new Set(weg.map(r => r.kette).filter(Boolean)), ids = new Set(weg.map(r => r.id)); for (const r of this.reden) if (!w.has(r) && ((r.kette && k.has(r.kette)) || (r.nach && ids.has(r.nach) && !this.gesagt.has(r.nach)))) { w.add(r); ids.add(r.id); } this.reden = this.reden.filter(r => !w.has(r)); }
  // Die Szene endet früher als geplant: Was dann nicht mehr passt, sagen sie nicht
  kuerze(dauer) { this.ohne(this.reden.filter(r => r.ab >= dauer - 1.5)); }
  // Eine Antwort oder ein Dank kommt dazwischen. statt: Kennungen von Sätzen, die dafür ausfallen
  rein(r, statt = []) { this.reden = [...this.reden.filter(x => !statt.includes(x.id)), r].sort((a, b) => a.ab - b.ab); }
  // Verstummt mitten im Satz und sagt aus dieser Szene auch nichts mehr. satz: nur dieser eine, falls er gerade dran ist oder noch kommt
  schweig(satz = '') { this.reden = satz ? this.reden.filter(r => r.id !== satz) : []; if (this.redet && (!satz || this.sagt?.id === satz)) this.verstumme(); }
  verstumme() { this.h.rede = this.w.rede = null; this.huhn.sagt = this.wolf.sagt = null; this.stummSeit = this.zeit; this.ton?.schweig?.(); }

  sag(r) {
    const p = r.wer === 'wolf' ? this.wolf : this.huhn, f = p.f, z = this.zeit; if (f.rede?.neben) this.ton?.stopp?.(p.wer); this.sagt = p.sagt = r; this.redner = p; const text = r.name ? `${r.name}, ${r.text}` : r.text, lang = f.sprich(text, r.stimmung, r.geste, 0, this.ton?.sprich(r) ?? null); f.rede.name = r.name ?? ''; f.rede.an = r.an ?? ''; if (GRUSS.has(r.geste)) f.mache(r.geste, Math.min(1.9, Math.max(1.5, lang))); this.gesagt.set(r.id, { ende: z + lang, soll: r.ab + r.lang }); p.stillSeit = z;
    // Im Gespräch bleibt die Kamera auf beiden, sonst gleitet sie ein Stück zu dem, der länger etwas erzählt
    const folgt = this.reden.some(x => x.nach === r.id || (r.kette && x.kette === r.kette)), zuZweit = folgt || !!r.nach || !!r.kette; if (!this.h.steht && z > p.haltBis) this.st.lage = zuZweit ? 'beide' : NAH.has(r.stimmung) && !this.an.offen ? 'nah' + p.wer : lang > 2 ? p.wer : 'beide';
    // Ab und zu sieht man mitten im Satz den, der zuhört
    if (lang > 2.6 && !this.an.offen && wuerfel() < 0.2) this.spaeter(lang * wuerfel(0.35, 0.5), () => { if (p.sagt !== r || this.h.steht || this.geht || this.an.offen || this.zeit <= p.haltBis) return; this.st.lage = p === this.huhn ? 'wolf' : 'huhn'; });
    if (r.nach || r.neckt) f.wende(p.hin, Math.min(1.7, lang * 0.6), 0.85); else if (folgt) this.spaeter(lang * 0.62, () => { if (this.sagt === r && f.rede) f.wende(p.hin, lang * 0.36, 0.75); });
    if (r.stimmung === 'lacht') this.spaeter(lang + 0.1, () => { if (!f.rede) f.lache(0.8); }); const o = p === this.huhn ? this.wolf : this.huhn; this.hoertZu(o, r, lang); if (r.dazwischen) this.spaeter(r.dazwischen.um * lang / r.lang, () => this.wirfEin(o, p, r)); this.beiRede(r); return lang;
  }
  // Der andere hört zu
  hoertZu(o, r, lang) {
    const f = o.f, frei = () => !f.rede && this.zeit > o.haltBis && !(o === this.huhn && this.geht); if (!frei()) return; o.stillSeit = Math.max(o.stillSeit, this.zeit - 2); if (wuerfel() < 0.85) this.spaeter(wuerfel(0.12, 0.35), () => { if (frei()) f.wende(o.hin, lang * wuerfel(0.7, 1), 0.9); });
    const [mit, oft] = MIT[r.stimmung] ?? ['', 0]; if (r.neckt) this.spaeter(lang * 0.7, () => { if (!frei()) return; f.stimmung = 'neidisch'; o.ruheAb = this.zeit + 1.2; if (wuerfel() < 0.6) f.schuettle(); });
    else if (mit && wuerfel() < oft) this.spaeter(lang * wuerfel(0.3, 0.55), () => { if (!frei()) return; f.stimmung = mit; o.ruheAb = this.zeit + lang * 0.5 + 0.5; if (mit === 'lacht') f.lache(lang * 0.4 + 0.5); }); else if (wuerfel() < 0.55) this.spaeter(lang * wuerfel(0.45, 0.8), () => { if (frei()) f.nicke(wuerfel() < 0.4 ? 2 : 1); });
  }
  // Ein leises „Ja, stimmt.“ des Zuhörers, während der andere weiterredet. Nur wenn man es auch hört, und nie, wenn er gerade kaut, geht oder vom Stuhl gefallen ist
  wirfEin(o, p, r) {
    const f = o.f, e = r.dazwischen; if (p.sagt !== r || !this.spricht(p) || f.rede || f.kaut > this.zeit || f.geste?.name === 'keks' || (o === this.huhn && (this.geht || f.fall >= 0 && this.zeit - f.fall < 4))) return; const t = this.ton?.nebenbei?.(e); if (!t) return;
    const alt = f.stimmung, lang = f.sprich(e.text, e.stimmung, undefined, 0, t); f.rede.neben = true; f.nicke(); if (this.zeit < o.haltBis) f.stimmung = alt; else o.ruheAb = Math.max(o.ruheAb, this.zeit + lang + 0.5);
  }
  // Das Huhn drückt den roten Knopf auf dem Tisch. Ergebnis: Sekunden, bis er unten ist, 0 heißt: gerade nicht
  knopf() { if (this.h.steht || this.h.rede || this.zeit < this.huhn.haltBis || this.zeit - this.knopfT < 14) return 0; this.knopfT = this.zeit; this.h.mache('knopf', 1.0); this.h.schau(0.5, -0.7, 0.8); this.spaeter(0.62, () => { this.st.druck.ziel = 1; hoer('knopf'); }); return 0.62; }
  // Spaziergang zu seiner Rakete, nur wenn sonst nichts los ist. Den Satz sagt es erst dort, aber nicht mehr, wenn inzwischen etwas anderes zu sehen ist
  zurRakete(rede) {
    if (this.geht || this.h.steht) return; const szene = this.nr; this.geht = true; this.geplant = rede?.id ?? null; this.an.tafelHoch(); this.h.steht = true; this.h.stimmung = 'ruhig'; this.h.gehe(HIN, 3.7, 0.12); this.st.lage = 'raum'; this.w.wende(-1, 3.4, 0.9);
    this.spaeter(4.0, () => { this.st.lage = 'gross'; this.h.schau(0.75, 0.2, 1.4); if (szene !== this.nr) return; this.geplant = null; if (rede && !this.still && !this.redet) this.sag({ ...rede, geste: 'rakete' }); }); this.spaeter(9.2, () => { if (!this.h.rede) this.h.stimmung = 'freut sich'; this.h.mache('winken', 1.6); });
    this.spaeter(11, () => { if (!this.h.rede) this.h.stimmung = 'ruhig'; this.h.gehe(HER, 3.7, 0); this.st.lage = 'raum'; }); this.spaeter(14.7, () => { this.h.steht = false; this.geht = false; this.ruhig(this.huhn); this.st.lage = 'beide'; });
  }

  // Ist der nächste Satz dran? Antworten warten auf den Satz davor und kommen dann sofort, auch wenn es etwas später wird. Alles andere verfällt nach anderthalb Sekunden
  naechster(z) {
    const r = this.reden[0]; if (!r || this.still) return; const faellt = r.wer !== 'wolf' && this.h.fall >= 0 && z - this.h.fall < 3.4;
    if (r.nach) { const v = this.gesagt.get(r.nach); if (!v) { if (r.nach !== this.geplant && !this.reden.some(x => x.id === r.nach)) this.ohne([r]); return; } const luft = r.luft ?? Math.min(0.6, Math.max(0.04, r.ab - v.soll)); if (faellt || (luft < 0 ? this.spricht(r.wer === 'wolf' ? this.wolf : this.huhn) : this.redet) || z < v.ende + luft) return; this.reden.shift(); return this.sag(r); }
    if (this.T < r.ab) return; if (r.akt === 'rakete') { this.reden.shift(); return this.zurRakete(r); }
    if (!this.redet && !faellt && z - this.stummSeit > 0.1) { this.reden.shift(); this.sag(r); } else if (this.T > r.ab + (r.wichtig ? 4 : 1.6)) this.ohne([r]);
  }
  // Nie wie eine Puppe dasitzen: ab und zu eine kleine Geste. Wolfgang holt sich dabei gern einen Keks aus seinem Helm, aber nur, wenn er danach nicht gleich etwas sagen muss
  nebenher(p, z) {
    if (p.f.rede || z <= p.haltBis || z - p.stillSeit < p.naechst || (p === this.huhn && this.geht)) return; p.stillSeit = z; const andere = this.redet; p.naechst = andere ? wuerfel(2.2, 3.8) : wuerfel(2.4, 4.6); if (!andere && this.zuZweit(z)) return;
    if (p === this.wolf && !p.f.geste && wuerfel() < 0.14 && !this.reden.some(r => r.wer === 'wolf' && r.ab < this.T + 5)) { p.f.mache('keks', 4.4); p.f.schau(-0.5, -0.8, 1.1); hoer('tasse', { in: 0.85, x: 0.2 }); return; }
    const l = (andere ? ZUHOERT : NEBENHER[p.wer]).filter(x => x[0] !== p.zuletzt), [g, d] = !andere && this.an.offen && wuerfel() < 0.2 ? ['tafel', 1.8] : l[Math.floor(wuerfel(0, l.length))]; p.zuletzt = g; p.f.mache(g, d); if (andere && wuerfel() < 0.5) p.f.nicke(wuerfel() < 0.5 ? 2 : 1); const laut = AMTISCH[g]; if (laut && wuerfel() < laut[1]) hoer(laut[0], { in: laut[2], x: p.hin * -0.35, tempo: wuerfel(0.9, 1.12), staerke: wuerfel(0.6, 1) }); if (g === 'stütze' && !andere) p.f.schau(p.hin * 0.3, 0.3, 1.6);
  }
  // Ab und zu etwas zu zweit, nur wenn die Tafel nicht dazwischen hängt und gleich niemand etwas sagen muss: abklatschen, zusammen tanzen oder die Köpfe zusammenstecken
  zuZweit(z) {
    if (this.an.offen || this.h.steht || this.geht || this.h.fall >= 0 || z < (this.zweiAb ??= z + 6) || this.beide.some(p => p.f.rede || p.f.geste?.name === 'keks' || z <= p.haltBis) || this.reden.some(r => r.ab < this.T + 2.6)) return false;
    this.zweiAb = z + wuerfel(13, 24); this.paar = ((this.paar ?? Math.floor(wuerfel(0, 3))) + 1) % 3; const beide = f => { for (const p of this.beide) { f(p); p.stillSeit = z; p.naechst = wuerfel(3, 5); } };
    if (this.paar === 0) { beide(p => { p.f.rollt(1.12, 1.9); p.f.mache('abklatschen', 1.9); p.f.wende(p.hin, 1.8, 0.8); p.f.stimmung = 'freut sich'; p.ruheAb = z + 2.6; }); hoer('finger', { in: 1.12, staerke: 1, tempo: 0.8 }); }
    else if (this.paar === 1) beide(p => { p.f.rollt(0.55, 3.6); p.f.mache('tanzen', 3.6); p.f.stimmung = 'freut sich'; p.ruheAb = z + 3.8; });
    else beide(p => { p.f.rollt(0.95, 2.6); p.f.wende(p.hin, 2.5, 0.9); if (p === this.huhn) { p.f.mache('lauschen', 2.4); p.f.nicke(2); } else { p.f.mache('mahnen', 1.6); this.spaeter(1.7, () => { if (!p.f.rede) p.f.lache(0.9); }); } });
    return true;
  }
  schritt(dt) {
    for (const p of this.beide) p.f.eng = !!this.an.offen;
    this.T += dt; const z = this.zeit; if (this.dann.length) { const jetzt = this.dann.filter(([t]) => t <= z); if (jetzt.length) { this.dann = this.dann.filter(([t]) => t > z); for (const [, f] of jetzt) f(); } }
    while (this.akte.length && this.T >= this.akte[0][0]) AKTE[this.akte.shift()[1]]?.(this);
    for (const p of this.beide) if (p.sagt && !this.spricht(p)) { const g = this.gesagt.get(p.sagt.id); if (g) g.ende = z; p.sagt = null; p.stillSeit = z; p.ruheAb = Math.max(p.ruheAb, z + 0.25); if (this.redet) continue; this.redner = null; this.stummSeit = z; for (const o of this.beide) { o.stillSeit = z; o.ruheAb = Math.max(o.ruheAb, z + 0.25); } } this.naechster(z);
    for (const p of this.beide) { if (p.ruheAb && z > p.ruheAb && !p.f.rede && !(p === this.huhn && this.geht)) this.ruhig(p); this.nebenher(p, z); }
    // Hängt die Tafel, rückt die Kamera zur Mitte. In langen Gesprächen wandert sie alle paar Sekunden ein Stück
    if (!!this.an.offen !== !!this.st.eng) { this.st.eng = !!this.an.offen; if (!this.h.steht && !this.geht) this.st.neu(); } else if (this.st.lage === 'beide' && this.st.seit > (this.wandert ??= wuerfel(7, 13)) && !this.h.steht && !this.geht) { this.wandert = wuerfel(7, 13); this.st.neu(); }
    if (!this.redet && z - this.stummSeit > 0.7 && !this.h.steht && !this.geht && this.beide.every(p => z > p.haltBis)) this.st.lage = 'beide';
  }
}
