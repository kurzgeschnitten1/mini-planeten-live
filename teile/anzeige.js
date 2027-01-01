// Alles, was als Schrift über dem Bild liegt: Tafel, Schilder, Reihe, Untertitel, Mitmach-Satz, Geschenkband, kurze Antworten.
// Namen kommen von Fremden: Sie werden immer als Text eingesetzt, nie als HTML.
import { THREE } from './bausteine.js';
import { klemm } from './huhn.js';
import { hoer } from './klaenge.js';
import { ueberstand, zier } from './rahmen.js';
import { Kurzliste, LESEN } from './kurz.js';

// Farben der kleinen Planetenkugel je Zeitalter
const KUGEL = ['#a9a5cf, #6d6a92', '#b9a5ef, #6b5aa8', '#a8c48a, #5f8f86', '#8ee05c, #2f9a4d', '#8fe0ff, #2f8fd8', '#ffd08a, #c9773a', '#c08bff, #4a2f9a', '#cfeeff, #5fb2e0', '#e0e4ff, #7f8fc8', '#d8c6ff, #7a62d8', '#ffe27a, #d99a1c', '#ffb0c8, #c8507a', '#bff4ff, #5a8fe0', '#d0f0ff, #6fa8d8', '#ffb35c, #b0563a', '#b0fff0, #3aa8b8', '#ffb8f0, #a04fc0', '#fff0a0, #ff9a2e', '#e0a8ff, #6a4fd0', '#ffd6f5, #8a6ae0'], GOLD = '#fff3a8, #f0a01e';
export const kugelfarbe = (alter, stufe = 1) => stufe >= 200 ? GOLD : KUGEL[klemm(alter ?? 0, 0, 19)];
export const zahl = n => Math.round(n).toLocaleString('de-DE');
const KRISTALL = '<svg viewBox="0 0 30 34"><path d="M15 0 28 11 15 34 2 11Z" fill="#5ce1ff"/><path d="M15 0 28 11H2Z" fill="#c9f6ff"/><path d="M15 34 10 11h10Z" fill="#2fb4e8"/></svg>';
const STERN = '<svg class="stern" viewBox="0 0 24 24"><path d="M12 1.6l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.7l-6.4 3.5L7 14.1l-5.3-5 7.2-.9z" fill="#ffb41f" stroke="#c97f12" stroke-width="1.4" stroke-linejoin="round"/></svg>', ROSE = './geschenke/Rose_1c.webp';
// Zeile eines gemeinsamen Ereignisses. f: Farbe, g: Balken, laeuft: solange das Wort zählt, finale: während alle dran sind
const viele = (n, eins, mehr) => `${n} ${n === 1 ? eins : mehr}`, EREIGNIS = {
  Meteoriten: { f: '#a8341c', g: '#e0602a', laeuft: e => `${e.stand} von ${e.ziel} Treffern`, finale: e => viele(e.stand, 'Treffer', 'Treffer') + ', alle zusammen', vorbei: 'Er ist entwischt, eure Kristalle behaltet ihr' },
  Sternschnuppen: { f: '#2c2f9a', g: '#5a5ae0', laeuft: e => `${e.stand} von ${e.ziel} Sternen`, finale: e => viele(e.stand, 'Stern', 'Sterne') + ' von euch', vorbei: 'Klein, aber schön, eure Kristalle behaltet ihr' },
  Komet: { f: '#0f5f8e', g: '#25a3d8', finale: e => viele(e.stand, 'Rakete jagt', 'Raketen jagen') + ' mit', vorbei: 'Er ist entwischt, eure Kristalle behaltet ihr' },
  'Alien-Angriff': { f: '#1c6238', g: '#37b765', finale: e => viele(e.stand, 'Person verteidigt', 'Leute verteidigen') + ' mit', vorbei: 'Sie haben nur die Badeente erwischt, euch fehlt nichts' },
  Sonnensturm: { f: '#8a3208', g: '#f08a1c', finale: e => viele(e.stand, 'Person hält', 'Leute halten') + ' den Schild', vorbei: 'Ganz schön warm, euren Planeten ist nichts passiert' },
  Schatzschiff: { f: '#6a4a12', g: '#d8a02a', finale: e => viele(e.stand, 'Rakete zieht', 'Raketen ziehen') + ' mit', vorbei: 'Das Seil ist gerissen, eure Kristalle behaltet ihr' },
  Weltraumwal: { f: '#1c3f8a', g: '#4a8ae8', finale: e => viele(e.stand, 'Person füttert', 'Leute füttern') + ' den Wal', vorbei: 'Er hat noch Hunger, eure Kristalle behaltet ihr' },
  Huhnstart: { f: '#a82a62', g: '#e0508c', laeuft: e => `Schub ${e.stand} von ${e.ziel}`, finale: e => viele(e.leute, 'Person gibt', 'Leute geben') + ' Schub', vorbei: 'Gelandet, danke fürs Schieben' },
  // offen: Hier fehlt nie jemand, es zählt nur, wie viele am Start sind. Huhn und Wolfgang fliegen immer mit, darum zwei mehr
  Rennen: { f: '#4d2299', g: '#8a4fe6', offen: true, finale: e => `${e.stand + 2} Raketen fliegen um die Wette`, vorbei: '' },
  'Händler': { f: '#8a4f14', g: '#8a4f14', laeuft: () => 'alles ein Viertel billiger' },
}, GUT = 'Geschafft! Extra-Kristalle für alle, die dabei waren', GUTAN = 'Geschafft! Extrapunkte für alle, die dabei waren', RING = 2 * Math.PI * 52, RANG = { stufe: ['Die höchsten Stufen', n => 'Stufe ' + n], funde: ['Die meisten Fundstücke', n => viele(n, 'Fund', 'Funde')], fluege: ['Die meisten Flüge', n => viele(n, 'Flug', 'Flüge')], woche: ['Fleißig seit Montag', n => viele(n, 'Tat', 'Taten')] };
const siegt = x => x ? `${x.wer === 'huhn' ? 'Das Huhn' : x.wer ? 'Wolfgang' : x.name} gewinnt das Rennen` : '';
export const rangwert = (liste, n) => (RANG[liste] ?? RANG.stufe)[1](zahl(n));
// Teile eines Namens, zwischen denen eine neue Zeile gut aussieht: nach _ - . und Leerzeichen, vor und nach Zahlen, vor einem Großbuchstaben mitten im Wort
export const silben = name => name.split(/(?<=[_\-.\s])(?=[^_\-.\s])|(?<=[^\d_\-.\s])(?=\d)|(?<=\d)(?=[^\d_\-.\s])|(?<=\p{Ll})(?=\p{Lu})/u).filter(Boolean);
// Ein langer Name in zwei möglichst gleich langen Zeilen, getrennt dort, wo ein neuer Teil anfängt. Was in einem Stück geschrieben ist, bleibt eine Zeile
export const zeilen = name => { const l = silben(name); if (name.length < 14 || l.length < 2) return [name]; let gut = null; for (let i = 1; i < l.length; i++) { const p = [l.slice(0, i).join('').trim(), l.slice(i).join('').trim()], b = Math.max(p[0].length, p[1].length); if (p[0] && p[1] && (!gut || b < gut.b)) gut = { p, b }; } return gut && gut.b < name.length - 2 ? gut.p : [name]; };
const el = (art, klasse, text) => { const e = document.createElement(art); if (klasse) e.className = klasse; if (text !== undefined && text !== null) e.textContent = text; return e; };
// Schrift so weit verkleinern, dass die Zeile ganz hineinpasst
const passend = (e, gross, klein, breite) => { let g = gross; e.style.fontSize = g + 'px'; while (g > klein && e.scrollWidth > breite) e.style.fontSize = --g + 'px'; };

// Zwei Zeilen Untertitel: Das Kästchen wird so schmal, dass beide Zeilen etwa gleich lang sind und rechts nichts leer bleibt
const knapp = e => { const s = e.style; s.maxWidth = ''; const hoch = e.offsetHeight; if (!(hoch > 66)) return; s.whiteSpace = 'nowrap'; const lang = e.offsetWidth; s.whiteSpace = ''; for (const zu of [44, 90, 140]) { s.maxWidth = Math.ceil(lang / 2 + zu) + 'px'; if (e.offsetHeight <= hoch) return; } s.maxWidth = ''; };

// Diese Tiere nennt die Befehlszeile nacheinander, eins je Runde
const RUFFARBEN = ['ROT', 'BLAU', 'GOLD', 'PINK', 'GRÜN', 'LILA', 'TÜRKIS', 'BUNT'], ERSTE = 10.5, WEITERE = 6;          // so viele Sekunden steht die erste Seite der Befehlszeile, so lange jede weitere
const RUFTIERE = ['HUND', 'KATZE', 'LÖWE', 'PFERD', 'HASE', 'PAPAGEI', 'TIGER', 'SCHILDKRÖTE', 'WOLF', 'HAMSTER', 'ESEL', 'FISCH', 'HUHN'];
// Steht ein Fahnenmast (Spitze bei mx, my) im Namensschild (Mitte x, Unterkante y, halbe Breite b), rückt es nach rechts daneben, denn Fahnen wehen nach links. Ergebnis: um wie viel
const DANN = 2.6;
export const nebenMast = (x, y, b, mx, my) => my < y + 6 && mx > x - b - 32 && mx < x + b ? Math.max(0, Math.min(1016 - b, mx + 34 + b) - x) : 0;
export class Anzeige {
  constructor(wo) {
    wo.insertAdjacentHTML('beforeend', `<div id="oben"></div><div id="kante"></div><div id="ki">KI-Figuren, KI-Stimmen</div><div id="text"><span></span></div><div id="wolftext"><span></span></div>
      <div id="zeile"><div id="befehle"><div class="an"><span><b>GRABEN</b>Kristalle holen</span><span><b>BAUEN</b>ausbauen</span><span><b>ERKUNDEN</b>losfliegen</span></div><div class="gross"><span><b>UPGRADE</b>bessere Rakete</span><span><b>ANGELN</b>Fische fangen</span></div><div class="gross"><span><b>GARTEN</b>Zutaten ernten</span><span><b>KOCHEN</b>für die Crew</span></div><div class="gross"><span><b>GESCHÄFT</b>verkaufen</span><span><b>STERN</b>mehr XP</span></div><div class="gross"><span><b>STADT</b>gründen</span><span class="weit"><b>HAUSTIER <u class="tier">HUND</u></b>zieht ein</span></div><div class="gross"><span><b>TAUCHEN</b>Schätze suchen</span><span><b>SPORT</b>stark werden</span></div><div class="gross"><span><b>PARK</b>Karussell für alle</span><span><b>ZUG</b>Fracht holen</span></div><div class="gross"><span><b>LABOR</b>Antrieb verbessern</span><span><b>KONZERT</b>für alle</span></div><div class="gross"><span><b>FARBE <u class="farbe">ROT</u></b>neuer Lack</span><span class="rennen"><b>RENNEN</b>um die Wette</span></div><div class="gross"><span><b>MUSEUM</b>Funde zeigen</span><span><b>HELFEN <u>NAME</u></b>mitbauen</span></div><div class="gross"><span><b>INFO</b>dein Stand</span><span><b>RANG</b>dein Platz</span></div></div><div id="ruf"><span>Schreib <b>RAKETE</b> und lande auf deinem Planeten</span></div><div id="ereignis"><i></i><u>Schreib</u><b></b><span></span><em></em></div></div>
      <div id="reihe"></div><div id="leiste"><div id="band"></div></div><div id="anmeldung"><div class="wort"><u>Schreib</u><b></b></div><div class="fehlt"><b></b><span></span></div><div class="uhr"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><circle class="rest" cx="60" cy="60" r="52"/></svg><em></em></div><i></i></div><div id="kurz"></div><div id="schilder"></div>
      <div id="rollo" class="zu"><div class="tuch"><div class="in"><div class="kopf"><div class="kugel"></div><div><h3></h3><div class="art"></div></div></div><div class="xp"><i></i><span></span></div><div class="zeile"><span></span><em></em></div><div class="tipp"><b></b><span></span></div><div class="neu"></div></div><div class="rang"></div></div><div class="st"></div><div class="leiste"></div></div>`);
    const $ = s => wo.querySelector(s); this.sagt = [$('#text'), $('#wolftext')].map(e => ({ e, rede: null, woerter: [] })); this.e = { zeile: $('#zeile'), befehle: $('#befehle'), leiste: $('#leiste'), band: $('#band'), ruf: $('#ruf'), ereignis: $('#ereignis'), anmeldung: $('#anmeldung'), reihe: $('#reihe'), kurz: $('#kurz'), schilder: $('#schilder'), rollo: $('#rollo') };
    const r = s => this.e.rollo.querySelector(s); this.t = { in: r('.in'), kugel: r('.kugel'), name: r('h3'), art: r('.art'), balken: r('.xp i'), xp: r('.xp span'), kr: r('.zeile span'), rechts: r('.zeile em'), zeile: r('.zeile'), tipp: r('.tipp'), bef: r('.tipp b'), wo: r('.tipp span'), neu: r('.neu') };
    this.uhr = 0; this.rufT = -8; this.bandT = -1; this.bandUhr = 0; this.bandNr = 0; this.bandListe = []; this.kurze = new Kurzliste(); this.kurzPlatz = 3; this.schild = new Map(); this.pv = new THREE.Vector3(); this.dann = []; this.allein = false;
    this.werte = { ruf_an: true, ruf_alle: 40, ruf_dauer: 6, band_an: true, band_alle: 270, band_dauer: 11, namen: true };
  }
  spaeter(d, f) { this.dann.push([this.uhr + d, f]); }
  // Kommt an, was jemand schreibt? Nicht, wenn der Chat fehlt (werte.chat) oder wenn das Programm nicht mehr antwortet (allein, stream.js). Dann verspricht das Bild nichts und lädt niemanden ein
  get hoert() { return this.werte.chat !== false && !this.allein; }

  // ---------- Tafel ----------
  // zweiter: Stufe des zweiten Planeten, der ab Stufe 200 wächst, dann gehören Balken und Rest zu ihm
  // d: { nr, name, stufe, alter, art, von, prozent, rest, kristalle, rechts, tipp: [Befehl, wofür], neu: [Namen], alt: { stufe, alter, art, von, prozent, rest } }
  // alt: So steht es noch, bis das Neue im Bild wirkt. Springt das Schild auf die neue Stufe, blättert die Tafel mit um
  // dann: { rechts, stolz, tipp: [Überschrift, Text], nach } steht nach DANN Sekunden da, zum Beispiel erst „Mine 3 von 10“, dann „Bau-Level 5“. stolz: Ein Level ist gestiegen, die Zeile leuchtet gelb
  // nach: Zeigt die Szene mehrere Befehle („5 Befehle“), blättert die Zeile erst nach so vielen Sekunden um, wenn der letzte zu sehen ist. um: diese Uhrzeit, sie bleibt, auch wenn die Tafel dazwischen neu gefüllt wird
  fuelle(d) {
    const blatt = this.blattNr = (this.blattNr ?? 0) + 1; if (d.dann) this.spaeter(d.dann.nach ? Math.max(0.6, (d.dann.um ??= this.uhr + d.dann.nach) - this.uhr) : d.alt ? DANN * 2 : DANN, () => { if (this.blattNr === blatt && this.offen && this.wird) this.blaettere(d.dann); });
    this.hebt = d.alt ? d : null; if (d.alt) d = { ...d, ...d.alt }; const t = this.t; t.tipp.className = 'tipp'; t.rechts.className = d.stolz ? 'stolz' : ''; t.kugel.textContent = d.stufe; t.kugel.className = 'kugel' + (d.stufe > 99 ? ' lang' : ''); t.kugel.style.background = `radial-gradient(circle at 32% 28%, ${kugelfarbe(d.alter, d.stufe)})`; t.name.textContent = d.name; t.name.className = ''; t.art.textContent = d.art;
    t.xp.textContent = d.zweiter && d.rest ? `noch ${zahl(d.rest)} XP bis Stufe ${d.zweiter + 1}` : d.stufe >= 200 ? 'höchste Stufe, du bist Legende' : `noch ${zahl(d.rest)} XP bis Stufe ${d.stufe + 1}`; t.kr.innerHTML = KRISTALL; t.kr.append(zahl(d.kristalle)); t.rechts.textContent = d.rechts ?? ''; t.bef.textContent = d.tipp?.[0] ?? ''; t.wo.textContent = d.tipp?.[1] ?? '';
    const neu = d.neu?.length; t.neu.replaceChildren(...(neu ? [el('b', '', 'Neu: '), d.neu.slice(0, 4).join(', ')] : [])); t.neu.style.display = neu ? '' : 'none'; t.zeile.style.display = neu ? 'none' : ''; t.tipp.style.display = neu || !d.tipp ? 'none' : '';
    // Passt der Text rechts neben den Kristallen nicht, fällt erst der Name weg (er steht groß am Schild), dann „von 10“. Bei einer Rakete steht dann, die wievielte es ist (kurz), denn „Unendlichkeit“ allein versteht niemand. So wird nichts abgeschnitten und nichts winzig
    passend(t.xp, 28, 20, t.xp.clientWidth); if (!neu) { passend(t.tipp, 29, 21, t.in.clientWidth - 44); this.rechtsZeile(d.rechts ?? '', d.kurz); }
    // Ein langer Name wird erst kleiner und steht dann in zwei Zeilen, abgeschnitten wird er nur im Notfall. Er bricht möglichst dort um, wo ein neuer Teil anfängt (silben), nie mitten in einer Jahreszahl
    const platz = t.in.clientWidth - 44 - 96 - 16; passend(t.name, 52, /\s/.test(d.name) ? 36 : 28, platz); if (t.name.scrollWidth > platz) { t.name.className = 'zwei'; t.name.replaceChildren(...silben(d.name).flatMap((x, i) => i ? [el('wbr'), x] : [x])); let g = 31; do t.name.style.fontSize = g + 'px'; while (t.name.scrollHeight > t.name.clientHeight + g * 0.6 && --g > 24); }
    t.in.classList.remove('blatt'); t.balken.style.transition = 'none'; t.balken.style.width = (d.von ?? 0) + '%'; void this.e.rollo.offsetWidth; t.balken.style.transition = ''; if (this.offen) t.in.classList.add('blatt'); else hoer('tafel', { in: 0.3 }); this.e.rollo.className = 'auf'; this.offen = true; t.balken.style.width = d.prozent + '%';
  }
  // Mehrere Befehle, mehrere Stufen in einer Szene: Die Kugel zählt mit dem Schild mit, der Balken springt erst bei der letzten um
  zwischen(stufe) { const t = this.t; this.hebt = { ...this.hebt, alt: { ...this.hebt.alt, stufe } }; t.kugel.textContent = stufe; t.kugel.className = 'kugel' + (stufe > 99 ? ' lang' : ''); t.xp.textContent = `Stufe ${stufe} geschafft`; t.balken.style.width = '100%'; }
  rechtsZeile(lang, kurz = lang.replace(/^.+ (\d+ von 10)$/, 'Ausbau $1')) { const t = this.t, frei = t.in.clientWidth - 60 - t.kr.offsetWidth; for (const x of [lang, kurz, kurz.replace(/ von \d+$/, '')]) { t.rechts.textContent = x; passend(t.rechts, 28, 23, frei); if (t.rechts.scrollWidth <= frei) break; } passend(t.rechts, parseInt(t.rechts.style.fontSize), 20, frei); }
  // Klappt um, was sich ändert, der Rest der Tafel bleibt stehen. Zählt die Tafel gerade auf, was es Neues gibt, bleibt das stehen
  blaettere({ rechts, stolz, tipp }) {
    const t = this.t, klapp = e => { e.classList.remove('klapp'); void e.offsetWidth; e.classList.add('klapp'); }; if (t.zeile.style.display === 'none') return;
    if (rechts) { this.rechtsZeile(rechts); t.rechts.className = stolz ? 'stolz' : ''; klapp(t.rechts); } if (tipp) { t.bef.textContent = tipp[0]; t.wo.textContent = tipp[1]; t.tipp.className = 'tipp info'; t.tipp.style.display = ''; passend(t.tipp, 30, 21, t.in.clientWidth - 44); klapp(t.tipp); }
  }
  // blatt: gleich weiterblättern (Rundflug), sonst rollt die Tafel erst hoch und mit dem neuen Planeten wieder herunter
  tafel(d, blatt = false) { if (!d) return this.tafelHoch(); if (this.offen && !blatt) { this.tafelHoch(); this.wird = d; this.spaeter(0.34, () => { if (this.wird === d) this.fuelle(d); }); } else { this.wird = d; this.fuelle(d); } }
  tafelHoch() { this.offen = false; this.wird = null; this.hebt = null; this.e.rollo.className = /liste/.test(this.e.rollo.className) ? 'zu liste' : 'zu'; }
  // Siegerehrung: fünf Plätze. ab: Sekunden, bis der Name auf Platz 1, 2, 3, 4, 5 erscheint, vorher steht dort ein Fragezeichen
  rangtafel({ liste, plaetze }, ab = []) {
    const wo = this.e.rollo.querySelector('.rang'), [titel, wert] = RANG[liste] ?? RANG.stufe, zeilen = plaetze.slice(0, 5).map((p, i) => { const z = el('p', 'p' + (i + 1)), n = el('span', '', '?'), w = el('em'); z.append(el('b', '', i + 1), n, w); this.spaeter(Math.max(0, ab[i] ?? 0), () => { if (!z.isConnected) return; n.textContent = p.name; w.textContent = wert(p.wert); passend(n, 32, 23, n.clientWidth); z.classList.add('da'); }); return z; });
    wo.replaceChildren(el('h4', '', titel), ...zeilen); this.wird = this.hebt = null; this.spaeter(0.34, () => { this.e.rollo.className = 'auf liste'; this.offen = true; hoer('tafel', { in: 0.3 }); });
  }

  // ---------- Wer gleich dran ist ----------
  // Angehalten: Statt der Namen steht dort, dass es gleich losgeht und alles zählt
  pause(text) { this.pausentext = text || ''; this.reihe(this.letzteReihe); }
  reihe({ naechste = [], mehr = 0 } = {}) {
    const pause = this.hoert ? this.pausentext : this.pausentext?.replace(/ Deine Befehle.*$/, ''); this.letzteReihe = { naechste, mehr }; if (pause) { mehr += naechste.length; naechste = []; } const wo = this.e.reihe, soll = []; let x = 0, rest = mehr;
    const teil = (key, bau, klasse, farbe) => { let k = [...wo.children].find(q => q.dataset.k === key); if (!k) { k = el('span'); k.dataset.k = key; k.style.left = '960px'; wo.append(k); void k.offsetWidth; } bau(k); k.className = klasse; if (farbe) k.style.setProperty('--f', farbe); return k; }, stell = k => { k.style.left = x + 'px'; x += k.offsetWidth + 10; soll.push(k); };
    if (pause) stell(teil('pause', k => { k.textContent = pause; }, 'text')); else if (!naechste.length) stell(teil('frei', k => { k.textContent = this.hoert ? 'Niemand wartet, du bist sofort dran' : 'Gerade wartet niemand'; }, 'text'));
    naechste.forEach((q, i) => { if (rest > mehr) { rest++; return; } const k = teil('n' + q.nr, k => { k.textContent = q.name + (i === 0 ? ', gleich' : ''); if (q.rose) k.insertAdjacentHTML('afterbegin', `<img src="${ROSE}" alt="">`); else if (q.vip) k.insertAdjacentHTML('afterbegin', STERN); }, q.rose ? 'rose' : (i === 0 ? 'eins' : '') + (q.vip ? ' vip' : ''), kugelfarbe(q.alter).split(',')[0]); if (i && x + k.offsetWidth > 952 - 90) { rest++; if (!soll.includes(k)) k.remove(); return; } stell(k); });
    if (rest) stell(teil('mehr', k => { k.textContent = '+' + rest; }, 'text')); for (const k of [...wo.children]) if (!soll.includes(k)) k.remove();
  }

  // ---------- Kurze Antworten ----------
  kurz(q) { this.kurze.rein(q, this.uhr); }
  // Gesperrt oder gelöscht: Der Name verschwindet sofort, auch aus den Antworten, die noch warten. Wer mit in derselben Zeile stand, kommt noch einmal. Ohne nr: Ein anderes Spiel ist im Bild, dann gilt keine Antwort mehr
  raus(nr) { this.kurze.vergiss(nr); for (const q of this.kurzDa ?? []) if (nr === undefined || q.was.teile.some(x => x.nr === nr)) { if (!q.geht && nr !== undefined) this.kurze.zurueck({ teile: q.was.teile.filter(x => x.nr !== nr) }); q.geht = this.uhr; q.e.remove(); } }
  // platz: so viele Zeilen sind frei. Bei einem großen Geschenk keine, dort steht der Name der Person riesig im Bild. Sonst so viele, wie über das gelbe
  // Schild passen. Muss eine Zeile zu früh weichen, kommt sie später noch einmal
  kurzSchritt(platz = this.kurzPlatz) {
    const l = this.kurzDa ??= [], fort = q => { q.geht = this.uhr + 0.35; q.e.classList.add('weg'); }; for (const q of l) if (!q.geht && this.uhr > q.bis) fort(q);
    for (let da = l.filter(q => !q.geht); da.length > platz; da.pop()) { const q = da.at(-1); fort(q); if (q.bis - this.uhr > LESEN * 0.45) this.kurze.zurueck(q.was); }
    for (const q of l.filter(q => q.geht && this.uhr > q.geht)) { q.e.remove(); l.splice(l.indexOf(q), 1); } if (l.length >= platz) return;
    const q = this.kurze.naechste(this.uhr); if (!q) return; const e = el('p'); q.stuecke.forEach((x, i) => { for (const n of x.namen) e.append(el('b', i ? 'neben' : '', n)); if (x.mehr) e.append(el('b', '', '+' + x.mehr)); e.append(x.text); }); this.e.kurz.append(e); l.push({ e, bis: this.uhr + LESEN, was: q });
  }

  // ---------- Mitmach-Satz und Geschenkband: kommen ab und zu, nie während eines großen Geschenks ----------
  setzeBand(liste) { this.bandListe = liste ?? []; }
  // Fünf Geschenke je Durchlauf, vom kleinen bis zum großen, dazu immer die Rose. Nach fünf Durchläufen waren alle da
  bandLos() {
    if (!this.bandListe.length || this.bandT >= 0) return; const immer = this.bandListe.filter(q => q.immer), l = this.bandListe.filter(q => !q.immer), n = Math.min(5, l.length), weit = Math.ceil(l.length / 5), teil = [...immer, ...Array.from({ length: n }, (_, i) => (this.bandNr % weit + i * weit) % l.length).sort((a, b) => a - b).map(i => l[i])]; this.bandNr++;
    this.e.band.replaceChildren(...teil.map(q => { const s = el('span'), d = el('div'); if (q.bild) { const i = el('img'); i.src = q.bild; i.alt = ''; i.onerror = () => i.remove(); s.append(i); } d.append(el('b', '', q.text)); if (q.name) d.append(el('i', '', q.name)); s.append(d); return s; })); this.bandT = 0; this.bandUhr = 0;
  }
  // Auf Knopfdruck kommt der Mitmach-Satz einmal, auch wenn er ausgeschaltet ist (rufHand)
  rufLos() { this.rufT = 0; this.rufHand = true; }
  // ---------- Gemeinsames Ereignis: Wort, Zähler und Restzeit ----------
  // m: { was, wort, teil, stand, ziel, leute, rest }, ohne was läuft keins. Gesendet wird nur, wenn sich etwas ändert, die Uhr zählt hier weiter. zeit: Es ist eine Anmeldung mit so vielen Sekunden
  ereignis(m) { const e = this.er; this.er = m?.was ? { ...m, bis: this.uhr + (m.rest ?? 0), seit: e?.was === m.was ? e.seit : this.uhr, schluss: e?.was === m.was ? e.schluss : null } : null; if (this.er && e?.was === m.was && m.stand > e.stand) { const s = m.zeit ? this.e.anmeldung : this.e.ereignis; s.classList.remove('hupf'); void s.offsetWidth; s.classList.add('hupf'); } }
  // Das Ergebnis steht fest, passend zum Bild. m: die Szene
  ereignisSchluss(m) { if (this.er) this.er.schluss = m.ereignis.rennen ? siegt(m.ereignis.rennen[0]) : m.ereignis.huhn ? `Gelandet bei ${m.ereignis.huhn.name}, ein Andenken bleibt da` : m.ereignis.geschafft ? this.er.zeit ? GUTAN : GUT : EREIGNIS[m.was]?.vorbei ?? ''; }
  // Anmeldung (Kometenjäger, Alien-Angriff, Rennen): Solange sie läuft, steht nur das Wichtige da, und zwar groß: das Wort, wie viele Leute noch fehlen und wie die Zeit abläuft
  anmeldeSchritt() {
    const r = this.er, E = EREIGNIS[r?.was], rest = r ? Math.max(0, r.bis - this.uhr) : 0, an = !!(E && r.zeit && r.teil === 'laeuft' && rest <= r.zeit + 0.4 && this.hoert && !this.not); if (!an && !this.amAn) return false; const e = this.e.anmeldung; if (an) {
      const s = Math.ceil(rest - 0.05), fehlt = r.ziel - r.stand, los = rest <= 0, key = [r.was, r.stand, r.ziel, los].join('|'), [wort, leute, uhr, balken] = e.children; uhr.querySelector('.rest').style.strokeDashoffset = (RING * (1 - Math.min(1, rest / r.zeit))).toFixed(1); if (s !== this.amS) { this.amS = s; uhr.lastChild.textContent = s; e.classList.toggle('knapp', s <= 10); if (s > 0 && s <= 5) hoer('tick', { tempo: s % 2 ? 1 : 0.84 }); }
      if (key !== this.amKey) { this.amKey = key; e.style.setProperty('--f', E.f); e.style.setProperty('--g', E.g); wort.lastChild.textContent = r.wort; e.classList.toggle('lang', r.wort.length > 7); e.classList.toggle('voll', los || (!E.offen && fehlt <= 0)); e.classList.toggle('los', los);
        leute.firstChild.textContent = los ? 'Los geht’s!' : E.offen ? r.stand + 2 : fehlt > 0 ? fehlt : 'Geschafft!'; leute.lastChild.textContent = los ? r.stand || E.offen ? E.finale(r) : 'Beim nächsten Mal klappt es' : E.offen ? 'Raketen am\u00a0Start' : fehlt > 1 ? 'Leute fehlen noch' : fehlt === 1 ? 'Person fehlt noch' : 'Wer will noch mit?'; balken.style.width = E.offen ? '0' : Math.min(100, r.stand / r.ziel * 100) + '%'; }
    } if (an !== !!this.amAn) { this.amAn = an; e.classList.toggle('an', an); if (an && this.bandT >= 0) this.bandT = this.werte.band_dauer; } return an;
  }
  // Ergebnis: Ist die Zeile zu sehen? Beim Händler (vier Minuten) stehen dazwischen immer wieder die Befehle
  ereignisSchritt() {
    const gross = this.anmeldeSchritt(), r = this.er, E = r?.zeit && r.teil === 'laeuft' ? null : EREIGNIS[r?.was]; if (!E && !this.erAn) return gross; const e = this.e.ereignis; let an = !!E; if (E) {
      const seit = this.uhr - r.seit, rest = Math.max(0, Math.ceil(r.bis - this.uhr)), laeuft = r.teil === 'laeuft', da = laeuft && r.ziel > 0 && r.stand >= r.ziel; if (r.was === 'Händler') an = seit < 16 || rest < 20 || seit % 24 > 10; if (laeuft && !this.hoert) an = false;          // „Schreib LASER“ steht nur da, wenn es auch ankommt
      const text = r.schluss ?? (laeuft ? E.laeuft(r) + (da ? ', geschafft!' : '') : E.finale?.(r) ?? ''), uhr = laeuft ? `${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, '0')}` : '', key = [r.was, r.teil, text, uhr].join('|');
      if (key !== this.erKey) { this.erKey = key; const [balken, vor, wort, span, zeit] = e.children; e.style.setProperty('--f', E.f); e.style.setProperty('--g', E.g); balken.style.width = laeuft && r.ziel ? Math.min(100, r.stand / r.ziel * 100) + '%' : '100%'; vor.style.display = laeuft ? '' : 'none'; wort.textContent = r.wort; wort.style.display = r.schluss ? 'none' : ''; span.textContent = text; span.className = r.schluss ? 'mitte' : ''; zeit.textContent = uhr; }
    } if (an !== this.erAn) { this.erAn = an; e.classList.toggle('an', an); if (an && this.bandT >= 0) this.bandT = this.werte.band_dauer; } return an || gross;
  }
  // gross: Gerade läuft ein großes Geschenk oder ein Geschenkregen. auftritt: Es hat die Bühne für sich allein
  schritt(dt, gross = false, auftritt = false) {
    this.uhr += dt; const w = this.werte; if (this.dann.length) { const jetzt = this.dann.filter(([z]) => z <= this.uhr); if (jetzt.length) { this.dann = this.dann.filter(([z]) => z > this.uhr); for (const [, f] of jetzt) f(); } }
    if (this.ereignisSchritt()) gross = true;
    this.rufT += dt; if (gross && this.rufT < w.ruf_dauer && this.rufT > 0) this.rufT = w.ruf_dauer; if (this.rufT >= w.ruf_dauer) this.rufHand = false; if (this.rufT > w.ruf_alle && w.ruf_an && !this.allein && !gross && this.bandT < 0) this.rufT = 0;
    this.bandUhr += dt; if (this.bandT >= 0) { this.bandT += dt; if (this.bandT > w.band_dauer) this.bandT = -1; } else if (w.band_an && !this.allein && this.bandUhr > w.band_alle && !gross && !(this.rufT < w.ruf_dauer)) this.bandLos();
    this.kurzSchritt(auftritt ? 0 : this.kurzPlatz);
  }
  // Acht Seiten im Wechsel: erst Graben, Bauen, Erkunden, dann alles andere, jedes Mal mit einem anderen Tier und einer anderen Farbe. Ist das Rennen abgeschaltet, steht es nicht da
  befehlSchritt() {
    const l = [...this.e.befehle.children], runde = ERSTE + (l.length - 1) * WEITERE, jetzt = Math.max(0, this.uhr + (this.gleich ?? 0)), u = jetzt % runde, s = u < ERSTE ? 0 : Math.min(l.length - 1, 1 + Math.floor((u - ERSTE) / WEITERE)); if (s === (this.seite ?? 0)) return; this.seite = s; const nr = Math.floor(jetzt / runde);          // gleich: So viel geht die Uhr der Seite gegenüber dem Streambild nach
    for (const [wo, liste] of [['.tier', RUFTIERE], ['.farbe', RUFFARBEN]]) { const w = l[s].querySelector(wo); if (w) w.textContent = liste[nr % liste.length]; } const r = l[s].querySelector('.rennen'); if (r) r.style.display = this.werte.rennen === false ? 'none' : ''; l.forEach((x, i) => x.classList.toggle('an', i === s));
  }
  zeichneZeile() {
    this.befehlSchritt(); const w = this.werte, b = this.e.band, an = ((w.ruf_an && !this.allein) || this.rufHand) && this.bandT < 0 && this.rufT >= 0 && this.rufT < w.ruf_dauer; if (an !== this.rufAn) { this.rufAn = an; this.e.ruf.classList.toggle('an', an); }
    if (this.bandT >= 0) { const lang = b.scrollWidth, p = klemm(this.bandT / (w.band_dauer - 0.2)); b.style.transform = `translateX(${(1080 - p * (1080 + lang)).toFixed(1)}px)`; if (!this.bandAn) { this.bandAn = true; this.e.leiste.className = 'an'; } if (p > 0.97) this.e.leiste.className = ''; } else if (this.bandAn) { this.bandAn = false; b.style.transform = 'translateX(1100px)'; this.e.leiste.className = ''; }
  }

  // ---------- Untertitel: links das Huhn, rechts Wolfgang, jeder in seiner Farbe ----------
  // Fällt einer dem anderen ins Wort, steht sofort nur noch seiner da. Ein leiser Einwurf (neben) hat keinen
  untertitel(huhn, wolf = {}) { const a = huhn.rede?.neben ? null : huhn.rede, b = wolf.rede?.neben ? null : wolf.rede, leer = { rede: null }; this.untertitelVon(this.sagt[0], !a || (b && b.start > a.start) ? leer : huhn); this.untertitelVon(this.sagt[1], !b || (a && a.start > b.start) ? leer : wolf); }
  // f.rede: { text, worte: [{ von, bis, text }], start, ende, name }. Der Name steht in einem eigenen Kästchen
  untertitelVon(z, f) {
    const e = z.e, w = f.rede; if (!w) { if (z.rede) { e.classList.remove('an'); z.rede = null; } return; } const u = f.redezeit(w);
    if (w !== z.rede) { z.rede = w; const teile = []; let i = 0; const nw = w.name && w.text.startsWith(w.name) ? w.name.trim().split(/\s+/).length : 0; w.worte.forEach((x, k) => { const j = w.text.indexOf(x.text, i); if (j < 0) return; if (j > i) { let z = w.text.slice(i, j); const davor = teile.at(-1); if (z[0] === ',' && davor?.className === 'name') { davor.textContent += ','; z = z.slice(1); } teile.push(z); } i = j + x.text.length; const m = /^[,.!?]+/.exec(w.text.slice(i))?.[0] ?? '', c = el('i', '', x.text + (k < nw ? '' : m)); c.dataset.k = k; if (k < nw) { if (k) { teile.pop(); teile.at(-1).textContent = w.name.trim(); return; } c.className = 'name'; c.dataset.n = 1; } else i += m.length; teile.push(c); }); if (w.an && !nw) { const n = el('i', 'name', w.an); n.dataset.n = 1; teile.unshift(n, ' '); } e.firstElementChild.replaceChildren(...teile); knapp(e.firstElementChild); z.woerter = [...e.querySelectorAll('i')]; }
    e.classList.toggle('an', u > -0.05); z.woerter.forEach(x => { if (x.dataset.n) return; const a = w.worte[+x.dataset.k]; if (!a) return; const k = u > a.von && u < a.bis + 0.03 ? 'jetzt' : u >= a.bis ? 'da' : ''; if (x.className !== k) x.className = k; });
  }

  // ---------- Namensschilder ----------
  // zwei: Ein langer Name darf in zwei Zeilen stehen, wo es seitlich eng ist
  // liste: [{ nr, name, stufe, tat, an, vip, rahmen (Ausbau von NAMENSSCHILD), tabu (Mitte von dem, was gerade neu ist: Dort steht kein Schild von Nachbarn), unterwegs, frei, gruppe (so viele stehen zusammen), haupt, oben (steht fest über allem, bei großen Geschenken), rand (bleibt am Bildrand stehen, statt dort zu verschwinden), schmal (ohne Flügel am Rahmen), ohne (ohne Stufe: Huhn und Wolfgang beim Rennen), stab (Spitze der gelandeten Rakete: Dorthin reicht vom Schild eine Stange), p (Ort im Raum) }]. verdeckt: gerade deckt ein Blendeffekt alles zu
  schilder(liste, kamera, verdeckt = false) {
    let oben = 9999; const da = new Set(), belegt = [], fluege = [], pv = this.pv, l = liste.map((q, i) => ({ q, i, weit: q.p.distanceTo(kamera.position) })).sort((a, b) => (b.q.an ? 1 : 0) - (a.q.an ? 1 : 0) || (a.q.flug && b.q.flug ? a.i - b.i : a.weit - b.weit));
    for (const { q, weit } of l) {
      let s = this.schild.get(q.nr); if (da.has(q.nr)) continue;
      if (!s) { const e = el('div', 'ns'), b = el('b'), t = el('div'), n = el('span', '', q.name), em = el('em'); t.append(n, em); e.append(b, t); this.e.schilder.append(e); s = { e, b, n, em, t, stufe: q.stufe, g: 0, name: q.name, tat: '', art: '', zu: 0 }; b.textContent = q.stufe; this.schild.set(q.nr, s); s.breit = 0; }
      da.add(q.nr); let neu = false; if (!!q.vip !== !!s.vip) { s.vip = !!q.vip; if (s.vip) s.t.insertAdjacentHTML('beforebegin', STERN); else s.e.querySelector('.stern')?.remove(); neu = true; } if (s.name !== q.name || !!s.zwei !== !!q.zwei) { s.name = q.name; s.zwei = !!q.zwei; const l = q.zwei ? zeilen(q.name) : [q.name]; s.paar = l.length > 1; s.n.replaceChildren(...l.flatMap((x, i) => i ? [el('br'), x] : [x])); neu = true; } if (s.stufe !== q.stufe) { if (q.stufe > s.stufe) { s.e.classList.remove('hoch'); void s.e.offsetWidth; s.hochBis = this.uhr + 0.9; } s.stufe = q.stufe; s.b.textContent = q.stufe; neu = true; } const tat = q.tat ?? ''; if (s.tat !== tat) { s.tat = tat; s.em.textContent = tat; neu = true; }
      const r = Math.min(10, q.rahmen ?? 0); if ((s.r ?? 0) !== r) { s.z?.remove(); s.z = null; if (r) { s.z = el('div', `zier r${r}${s.r === undefined ? '' : ' neu'}`); s.z.innerHTML = zier(r); s.e.append(s.z); } } s.r = r; s.zu = ueberstand(r, q.schmal);
      const art = 'ns' + (q.an ? ' an' : '') + (q.unterwegs ? ' weg' : '') + (q.frei ? ' frei' : '') + (q.vip ? ' vip' : '') + (q.gruppe ? q.gruppe > 3 ? ' g9' : ' g3' : '') + (q.flug ? ' flug' : '') + (q.haupt ? ' haupt' : '') + (q.oben ? ' oben' : '') + (q.mit ? ' mit' : '') + (q.schmal ? ' schmal' : '') + (q.ohne ? ' ohne' : '') + (s.paar ? ' zwei' : '') + (s.hochBis > this.uhr ? ' hoch' : ''); if (s.art !== art) { s.art = art; s.e.className = art; neu = true; s.n.style.fontSize = ''; if (q.gruppe) passend(s.n, q.gruppe > 3 ? 30 : 34, q.gruppe > 3 ? 23 : 28, s.n.clientWidth); } if (neu || !s.breit) { s.breit = s.e.offsetWidth; s.hoch = s.e.offsetHeight; }
      pv.copy(q.p).project(kamera); let x = (pv.x * 0.5 + 0.5) * 1080, y = 576 + (0.5 - pv.y * 0.5) * 1344; const ziel = q.an || q.gruppe ? 1 : klemm(30 / weit, 0.6, 0.86), b = (s.breit / 2 + s.zu * (q.gruppe > 3 ? 0.66 : q.an || q.gruppe ? 1 : 0.8)) * ziel; if (q.rand && Math.abs(pv.x) < 1) x = klemm(x, 25 + b, 1055 - b); let sicht = !verdeckt && pv.z < 1 && (q.an || q.gruppe ? (q.an && q.tabu) || (Math.abs(pv.x) < 1.6 && Math.abs(pv.y) < 1.5) : x - b > 24 && x + b < 1056 && y > 830 && y < 1840);
      if (q.oben) { x = 540; y = 838; sicht = !verdeckt; } else if (q.gruppe) { x = Math.min(1016 - b, Math.max(64 + b, x + (q.seite ?? 0) * (b + 8))); if (q.flug) {          // seite: Das Schild steht mit seiner linken (1) oder rechten (-1) Kante an seinem Ort
          // Fliegen mehrere zur selben Welt, kommen sich die Schilder nahe. Dann rutscht das spätere weich unter das frühere
          y = Math.max(806, y); let tief = y; if (sicht) { for (const k of fluege) if (x - b < k[2] && x + b > k[0] && tief - s.hoch < k[3] && tief > k[1]) tief = k[3] + s.hoch + 8; } s.tiefer = s.g < 0.05 ? tief - y : (s.tiefer ?? 0) + (tief - y - (s.tiefer ?? 0)) * 0.25; y += s.tiefer; if (sicht) fluege.push([x - b, y - s.hoch, x + b, y]);
        } else if (y - s.hoch < 736) sicht = false; } else if (q.an) { x = Math.min(1016 - b, Math.max(64 + b, x + (q.seite ?? 0) * (b + 8))); y = Math.min(1700, Math.max(864, y)); let schub = 0; if (q.mast) { pv.copy(q.mast).project(kamera); schub = nebenMast(x, y, b, (pv.x * 0.5 + 0.5) * 1080, 576 + (0.5 - pv.y * 0.5) * 1344); } s.schub = s.g < 0.05 ? schub : (s.schub ?? 0) + (schub - (s.schub ?? 0)) * 0.14; x += s.schub; }      // darüber bleibt immer eine Zeile für kurze Antworten frei

      if (sicht && !q.oben) oben = Math.min(oben, y - s.hoch * ziel - (s.zu > 20 ? 30 : 0)); if (this.hebt?.nr === q.nr && q.stufe >= this.hebt.stufe && (q.zweiter ?? 999) >= (this.hebt.zweiter ?? 0)) this.fuelle({ ...this.hebt, alt: null }); else if (this.hebt?.nr === q.nr && q.stufe > this.hebt.alt.stufe) this.zwischen(q.stufe);
      const kasten = [x - b - 6, y - s.hoch * ziel - 4, x + b + 6, y + 4]; if (sicht && !q.an && !q.gruppe && belegt.some(k => kasten[0] < k[2] && kasten[2] > k[0] && kasten[1] < k[3] && kasten[3] > k[1])) sicht = false; if (sicht) belegt.push(kasten); if (q.tabu) { pv.copy(q.tabu).project(kamera); const tx = (pv.x * 0.5 + 0.5) * 1080, ty = 576 + (0.5 - pv.y * 0.5) * 1344; belegt.push([tx - 270, ty - 230, tx + 270, ty + 230]); }
      s.g += ((sicht ? ziel : 0) - s.g) * 0.22; s.e.style.zIndex = q.an || q.haupt ? 999 : Math.round(500 - weit); s.e.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%) scale(${s.g.toFixed(3)})`; const auf = s.g > 0.03; if (auf !== s.auf) { s.auf = auf; s.e.style.visibility = auf ? 'visible' : 'hidden'; }
      // Die Stange steht hinter dem Schild und reicht bis knapp auf die Rakete
      if (q.stab) { if (!s.stab) { s.stab = el('i', 'stab'); s.e.append(s.stab); } pv.copy(q.stab).project(kamera); s.stab.style.left = klemm((pv.x * 0.5 + 0.5) * 1080 - x + s.breit / 2, 24, s.breit - 24).toFixed(1) + 'px'; s.stab.style.height = Math.max(0, 576 + (0.5 - pv.y * 0.5) * 1344 - y + 6).toFixed(1) + 'px'; } else if (s.stab) { s.stab.remove(); s.stab = null; }
    }
    for (const [n, s] of this.schild) if (!da.has(n)) { s.e.remove(); this.schild.delete(n); }
    this.kurzPlatz = klemm(Math.floor((oben - 732 + 14) / 52), 1, 3);      // so viele Zeilen kurzer Antworten passen über das oberste Schild, egal wem es gehört
  }
}
