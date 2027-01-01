// Der Alien-Angriff: Kleine freche Aliens wollen die Riesen-Badeente des Huhns klauen. Wer VERTEIDIGEN schreibt, füllt ein Feld im Schutzschild und bekommt es mit Namen.
// auftakt: Die Aliens kommen, und das Wort erscheint. sammeln: Der Schild wächst von außen nach innen, oben in der Mitte bleibt eine Lücke, solange Leute fehlen.
// finale: Jedes Feld hält eine Schleimkugel ab, dann kommt die dicke. Ist der Schild zu, prallt sie zurück aufs Mutterschiff. Ist oben noch eine Lücke, nehmen die Aliens die Ente mit. Den Zuschauern fehlt nie etwas.
// Zeitpunkte für den Sprecher wie in ereignisse.js: Auftakt 1,5 und 5,0 s, Sammeln 1,2 s und los + 0,3 s, Finale 0,9 s und dauer - 5,6 s
import { THREE, V, PI, t } from './bausteine.js';
import { klemm, misch, weich, wuerfel } from './huhn.js';
import { plopp } from './grundlagen.js';
import { wahl } from './funken.js';
import { hoer, partitur, LEITER } from './klaenge.js';
import { los } from './zutaten.js';
import { Blick, BUNTMATT, Namen, WORT, chatwort, dazwischen, geschafft, konfetti, kristallregen, lege, reihenfolge, zuschauer } from './ereignisbuehne.js';
import { SCHEIN } from './ereignisdinge.js';
import { SCHILDFARBEN, SCHLEIM, badeente, denkblase, kleckse, mutterschiff, pfuetze, schildfelder, schildplaetze, schleimball, schleimkugeln, untertasse } from './aliendinge.js';

const HIMMEL = [0x16285e, 0x4a2a9a, 0x54d468, 0.5, 0.88], KLEIN = [[164, 858, 42], [916, 858, 42]], ENTE = [540, 1372, 70];
// Ort und Größe des Mutterschiffs und die Bildzeile seiner Kanonenmündung. Ist der Schild hoch, ist das Schiff etwas kleiner
const schiffsplatz = (viele = false) => viele ? [540, 866, 44, 937] : [540, 884, 51, 966];
const GRUENES = [0xc8ff6a, 0x9bf03c, 0xffffff], ZIEH = new THREE.Vector3(), FARBE = new THREE.Color(), LEERRAND = new THREE.Color(0x5b78e0), WEISS = new THREE.Color(0xffffff);
// Fangstrahl: oben schmal und hell, unten breit und blass, 1 hoch, Spitze im Ursprung
let kegel = null; const strahlform = () => kegel ??= t(new THREE.CylinderGeometry(0.16, 0.5, 1, 22, 6, true).translate(0, -0.5, 0), m => FARBE.setRGB(0.2, 0.34, 0.12).multiplyScalar(0.35 + 0.65 * (1 + m.y)).getHex());

// Alles, was in den drei Szenen gleich ist: die Ente in ihrer Pfütze, das Mutterschiff und zwei Untertassen, Schleim, der kleben bleibt
function aufbauen(g, B) {
  const ente = badeente(), nass = pfuetze(), schiff = mutterschiff(), kleine = [untertasse(0), untertasse(1)], kugeln = schleimkugeln(28, BUNTMATT), klecks = kleckse(40), p = V(0, 0, 0), q = new THREE.Quaternion(), flecken = []; g.add(nass, ente, schiff.g, ...kleine.map(k => k.g), kugeln.g, klecks.g); let k = 0, quiekt = -9;
  return {
    ente, nass, schiff, kleine, p,
    // Die Ente schaukelt. hoch: so weit ist sie schon vom Fangstrahl gehoben (0 bis 1), dreh: dabei dreht sie sich, angst: Sie zittert
    enteStell(T, { hoch = 0, bis = 900, dreh = 0, angst = 0, huepf = 0 } = {}) { const [x, y, s] = ENTE, u = hoch * hoch * (3 - 2 * hoch); lege(nass, B, x, y, 31.5, s, p); nass.rotateX(0.3); nass.schritt(T); lege(ente, B, x + Math.sin(T * 43) * 3 * angst, misch(y - Math.sin(T * 2.1) * 4 - huepf, bis, u), 31, s * misch(1, 0.16, weich(0.55, 1, hoch)), p); ente.rotateY(-0.6 + dreh); ente.rotateZ(Math.sin(T * 1.7) * 0.06 + Math.sin(T * 9) * 0.1 * Math.min(1, hoch * 5)); ente.visible = hoch < 0.995; },
    quietscht(T, staerke = 0.8, tempo = 1) { if (T - quiekt < 0.4) return; quiekt = T; hoer('ente', { staerke, tempo }); },
    schiffStell(T, x, y, s, o = {}) { lege(schiff.g, B, x, y, 27, s, p); schiff.stelle(T, o); },
    kleinStell(T, i, x, y, s, o = {}) { lege(kleine[i].g, B, x, y, 27.5, s, p); kleine[i].stelle(T, o); },
    // Ein Klecks auf dem Schild, auf der Ente oder auf dem Schiff. an: Objekt, an dem er klebt (Ort in dessen Maßen), sonst Bildpunkte
    spritz(T, x, y, gross, { tief = 29, bleibt = 1.1, an = null, rutscht = 16 } = {}) { flecken.push({ T, x, y, gross, tief, bleibt, an, rutscht, dreh: wuerfel(-0.5, 0.5), farbe: wahl(SCHLEIM) }); if (flecken.length > 40) flecken.shift(); },
    kugel(x, y, px, tief = 28.5, farbe = SCHLEIM[k % 2]) { kugeln.stell(k++, B.punkt(x, y, tief, p), B.dreh, B.mass(px, tief), farbe); },
    fertig(T) {
      kugeln.fertig(k); k = 0; let n = 0; for (const f of flecken) { const s = T - f.T, u = plopp(s / 0.22) * (1 - weich(f.bleibt, f.bleibt + 0.5, s)); if (s < 0 || u <= 0.01) continue; const sinkt = f.rutscht * weich(0.2, f.bleibt + 0.5, s); if (f.an) { p.set(f.x, f.y, f.tief); f.an.updateWorldMatrix(true, false); f.an.localToWorld(p); p.addScaledVector(B.hoch, -B.mass(sinkt, 27)); } else B.punkt(f.x, f.y + sinkt, f.tief, p); klecks.stell(n++, p, q.setFromAxisAngle(ZIEH.set(0, 0, 1), f.dreh).premultiply(B.dreh), B.mass(f.gross, f.an ? 27 : f.tief) * u, f.farbe, 1 + 0.35 * weich(0.2, f.bleibt, s)); } klecks.fertig(n);
      while (flecken.length && T - flecken[0].T > flecken[0].bleibt + 0.6) flecken.shift();
    },
  };
}
// Der Schutzschild. ziel: so viele Leute sind nötig, jede Person füllt gleich viele Felder. Kommen mehr, macht jede weitere ein Feld stärker
// pl: andere Plätze als der Bogen über der Ente, zum Beispiel der flache Schild beim Sonnensturm. pl.steil: so weit außen liegt ein Platz für die Welle aus Licht, die durch den Schild läuft
export class Schild {
  constructor(g, B, ziel, pl = schildplaetze(Math.max(1, ziel))) { this.B = B; this.ziel = Math.max(1, ziel); this.pl = pl; this.steil = pl.steil ?? 1; this.n = this.pl.length; this.h = this.pl.gross; this.f = schildfelder(this.n); this.an = Array(this.n).fill(Infinity); this.blitz = Array(this.n).fill(-9); this.stark = Array(this.n).fill(0); this.q = new THREE.Quaternion(); this.p = V(0, 0, 0); this.beule = -9; this.wucht = 0; this.leuft = -9; this.aus = Infinity; g.add(this.f.g); }
  // Felder von Person i (0, 1, 2 …), das erste davon ist ihr eigenes: Dort steht ihr Name
  felder(i) { if (i >= this.ziel) return [(i * 7 + 3) % this.n]; const a = Math.floor(i * this.n / this.ziel), b = Math.floor((i + 1) * this.n / this.ziel); return Array.from({ length: Math.max(1, b - a) }, (_, k) => a + k); }
  platz(i) { return this.pl[this.felder(i)[0]]; }
  fuelle(i, ab) { this.felder(i).forEach((f, k) => { if (i >= this.ziel) { this.stark[f] = 1; this.blitz[f] = ab; } this.an[f] = Math.min(this.an[f], ab + k * 0.07); }); }
  treffer(i, T) { this.blitz[this.felder(i)[0]] = T; }
  get voll() { return this.an.every(Number.isFinite); }
  schritt(T) {
    const { B, q, p } = this, rand = this.rand ??= new THREE.Color(), fuell = this.fuell ??= new THREE.Color(), weg = weich(0, 0.7, T - this.aus);
    this.pl.forEach(([x, y, a, r], i) => {
      const seit = T - this.an[i], da = seit >= 0, treff = T - this.blitz[i], hell = treff >= 0 ? Math.exp(-treff * 5) : 0, A = Math.abs(a) * this.steil, lauf = T - this.leuft - (1.2 - A) * 0.55, welle = lauf > 0 ? Math.exp(-lauf * 3.2) : 0, B2 = T - this.beule, druck = (B2 >= 0 ? Math.exp(-B2 * 4) * Math.cos(B2 * 16) * this.wucht * Math.exp(-((A / 0.45) ** 2)) : 0) + hell * 9 * Math.cos(Math.max(0, treff) * 20), pop = da ? 1 + 0.35 * (1 - klemm(seit / 0.3)) : 1;
      const f = FARBE.set(SCHILDFARBEN[(r + i) % 3]); if (da) { rand.copy(f).lerp(WEISS, 0.25 + 0.75 * Math.max(hell, welle) + (this.stark[i] ? 0.2 : 0)); fuell.copy(f).multiplyScalar(0.34 + 0.07 * Math.sin(T * 2.4 + i * 0.9) + 0.9 * hell + 0.8 * welle + 0.12 * this.stark[i]); } else { rand.copy(LEERRAND).multiplyScalar(0.3 + 0.4 * Math.max(0, Math.sin(T * 3 - i * 0.45)) ** 4); fuell.setRGB(0, 0, 0); }
      B.punkt(x - Math.sin(a) * druck, y + Math.cos(a) * druck, 30, p); q.setFromAxisAngle(ZIEH.set(0, 0, 1), -a + PI / 6).premultiply(B.dreh); this.f.stell(i, p, q, B.mass(this.h, 30) * pop * (1 - weg), rand, fuell);
    }); this.f.fertig(this.n);
  }
}

export function* alienAuftakt(m, w) {
  const g = new THREE.Group(), B = new Blick(), leute = yield* zuschauer(m, g, B), A = aufbauen(g, B), wort = chatwort(g, B, m.ereignis.wort), blase = denkblase(), p = V(0, 0, 0); g.add(blase); yield;
  // Erst flitzen die zwei kleinen quer durchs Bild, dann schwebt das Mutterschiff herein, und alle schauen auf die Ente
  const QUER = [[0.35, 0, -160, 1010, 1260, 800], [0.85, 1, 1260, 1130, -160, 900]], RUHE = [2.55, 2.95], [sx, sy, ss] = schiffsplatz(), toene = partitur([[0.55, 'flitzer', { staerke: 0.8 }], [1.05, 'flitzer', { staerke: 0.7, tempo: 1.15 }], [2.6, 'ufo', { staerke: 0.9 }], [3.35, 'bauplopp', { tempo: 0.8 }], [3.75, 'ente', { staerke: 0.9 }], [WORT, 'gabe_nett', { staerke: 0.5 }]]);
  return { g, wo: 0, himmel: HIMMEL, akte: [[0.4, 'staunen'], [3.7, 'flattern'], [WORT + 0.4, 'freude']], schritt(T, dt) {
    toene(T); B.kamera(w, T, T > 0.4 && T < 1.5 ? 0.03 : 0); leute.schritt(T, { ducken: T < 3.2 ? 1 : 0.2, froh: WORT }); wort(T, w);
    KLEIN.forEach(([x, y, s], i) => { const [ab, wer, x0, y0, x1, y1] = QUER[i], u = (T - ab) / 0.95, q = weich(0, 0.8, T - RUHE[i]); A.kleine[wer].g.visible = (u > 0 && u < 1) || q > 0; if (q > 0) A.kleinStell(T, wer, misch(i ? 1300 : -220, x, q), misch(700, y, q) + Math.sin(T * 1.9 + i * 2) * 7, s, { neig: (1 - q) * (i ? 0.5 : -0.5), miene: 0, froh: T > WORT ? 0.8 : 0 }); else if (u > 0 && u < 1) { A.kleinStell(T, wer, misch(x0, x1, u), misch(y0, y1, u) - Math.sin(u * PI) * 60, 46, { neig: x1 > x0 ? -0.35 : 0.35, miene: 2, froh: 1 }); if (Math.random() < dt * 40) w.fx.wirf(A.p, V(0, 0, 0), { farbe: wahl(GRUENES), leben: 0.6, gross: 0.35 }); } });
    const u = weich(1.75, 3.1, T); A.schiff.g.visible = T > 1.7; if (T > 1.7) A.schiffStell(T, misch(1420, sx, u), misch(1120, sy, u) - Math.sin(u * PI) * 90 + Math.sin(T * 1.7) * 6, misch(70, ss, u), { neig: (1 - u) * 0.35, miene: T > 3.3 && T < 4.7 ? 2 : 0, froh: T > 3.3 && T < 4.7 ? 1 : T > WORT ? 0.5 : 0 });
    // Woran sie denken: die Badeente
    const d = plopp((T - 3.35) / 0.35) * (1 - weich(4.55, 4.8, T)); blase.visible = d > 0.01; if (blase.visible) { lege(blase, B, 838, 1022, 25, 62 * d, p); blase.scale.multiplyScalar(1 + 0.03 * Math.sin(T * 6)); }
    A.enteStell(T, { angst: T > 3.7 && T < WORT ? 1 : 0 }); A.fertig(T);
  }, schilder: () => leute.schilder() };
}

export function* alienSammeln(m, w) {
  const g = new THREE.Group(), B = new Blick(), E = m.ereignis, leute = yield* zuschauer(m, g, B), A = aufbauen(g, B), S = new Schild(g, B, E.ziel || 1), [sx, sy, ss] = schiffsplatz(S.n > 28), namen = new Namen(B, { tabu: [540, 890, 100], oben: 960, unten: 1236, steigt: 0.05 }); yield;
  const FUELL = 0.2, liste = reihenfolge(E.dabei.map(q => ({ ...q, mal: 1 })), 0.5, Math.min(6, Math.max(1.4, E.los - 1.5)), { eng: 0.08, weit: 0.5, hoechstens: 64 }), da = new Set(E.dabei.map(q => q.nr)); let ende = E.los, gestartet = false, voll = -1, schuss = null, naechster = 3.4, ruck = 0;
  // Der Name steht an seinem Feld. Kommen am Anfang viele auf einmal, stehen höchstens fünf zugleich da
  const melde = (s, T, immer) => { const [x, y] = S.platz(s.i), ab = Math.max(T, s.ab + FUELL); if (!immer && namen.l.filter(n => n.ab <= ab && n.bis > ab).length >= 5) return; namen.rein(s.q, x, y, ab, immer ? klemm(24 / Math.max(8, namen.l.length + 6), 1.4, 2.6) : 1.7); }; liste.forEach((s, i) => { s.i = i; S.fuelle(i, s.ab + FUELL); melde(s, 0); });
  const toene = partitur([[0.6, 'ufo', { staerke: 0.35, tempo: 1.1 }]]);
  return { g, wo: 0, himmel: HIMMEL, akte: [[0.5, 'freude'], ...(Number.isFinite(ende) ? [[ende + 0.1, 'freude']] : [])],
    laenger(d, x) { ende = x?.los ?? Infinity; },
    mit(q) { if (da.has(q.nr)) return; da.add(q.nr); const T = w.T; if (T > ende - 0.2) { namen.rein(q, 540, 1290, T, 1.6); return; } const s = { q: { nr: q.nr, name: q.name, vip: q.vip }, ab: Math.max(T, (liste.at(-1)?.ab ?? 0) + 0.12), i: liste.length }; liste.push(s); S.fuelle(s.i, s.ab + FUELL); melde(s, T, true); },
    schritt(T, dt) {
      toene(T); const q = T - ende, da2 = liste.filter(s => T >= s.ab + FUELL).length; ruck = Math.max(0, ruck - dt * 0.8);
      for (const s of liste) if (!s.da && T >= s.ab + FUELL) { s.da = true; const [x, y] = S.platz(s.i); hoer('schild', { staerke: 0.7, tempo: LEITER[da2 % 10], x: (x / 540 - 1) * 0.7 }); w.fx.schuss(B.punkt(x, y, 29, A.p), { farben: [0xffffff, SCHILDFARBEN[s.i % 3]], n: 18, tempo: 2.4, gross: 0.3, leben: 0.6, fall: 0 }); }
      if (voll < 0 && da2 >= S.ziel) { voll = T; S.leuft = T; if (T > 0.3) hoer('aufstieg', { staerke: 0.8 }); }
      if (q > 0 && !gestartet) { gestartet = true; S.leuft = T; hoer('ufo', { in: 0.5, staerke: 0.8, tempo: 0.85 }); hoer('spannung', { in: 3.0, staerke: 0.6 }); ruck = 0.15; }
      // Zwischendurch schießt eine Untertasse zur Probe auf ein volles Feld, damit man sieht, wozu der Schild da ist
      if (T > naechster && q < -2.5) { naechster = T + 4.4; const gut = S.pl.map((_, i) => i).filter(i => S.an[i] < T); if (gut.length) { const f = gut[Math.floor(los(T * 3.1) * gut.length)], von = S.pl[f][0] < 540 ? 0 : 1; schuss = { ab: T, f, von }; } }
      if (schuss) { const u = (T - schuss.ab) / 0.7, [x, y, a] = S.pl[schuss.f], [x0, y0] = KLEIN[schuss.von]; if (u < 1) A.kugel(misch(x0, x + Math.sin(a) * 34, u), misch(y0 + 30, y - Math.cos(a) * 34, u) - Math.sin(u * PI) * 26, 13 + 5 * u); else { S.blitz[schuss.f] = T; A.spritz(T, x + Math.sin(a) * 10, y - Math.cos(a) * 10, 30); hoer('schleim', { staerke: 0.45, tempo: 1.2, x: (x / 540 - 1) * 0.7 }); schuss = null; } }
      const lade = klemm(1 - (ende - T) / 45) * 0.75 + 0.25 * weich(0, 2.5, q), froh = q > 0 ? 1 : T % 9 > 7.2 ? 1 : 0; A.schiffStell(T, sx + Math.sin(T * 0.6) * 16, sy + Math.sin(T * 1.7) * 6, ss, { lade, miene: q > 0 ? 2 : voll >= 0 && T - voll < 3 ? 1 : froh ? 2 : 0, froh, zittern: q > 1 ? 1 : 0 });
      KLEIN.forEach(([x, y, s], i) => { const kreis = weich(0.4, 1.6, q) * (1 - weich(3.0, 4.2, q)), a = q * 4 + i * PI; A.kleinStell(T, i, x + Math.sin(T * 0.8 + i * 3) * 14 + Math.sin(a) * 60 * kreis * (i ? -1 : 1), y + Math.sin(T * 1.9 + i * 2) * 8 + Math.cos(a) * 30 * kreis, s, { miene: froh ? 2 : 0, froh: froh * 0.8 }); });
      A.enteStell(T, { angst: q > 0 ? 0.6 : 0 }); S.schritt(T); A.fertig(T); leute.schritt(T, { ducken: q > 0.5 ? 0.5 : 0, froh: voll >= 0 && T - voll < 4 ? voll : -1 }); B.kamera(w, T, ruck * 0.4);
    }, schilder: T => [...leute.schilder(), ...namen.schilder(T)] };
}

export function* alienFinale(m, w) {
  const g = new THREE.Group(), B = new Blick(), E = m.ereignis, leute = yield* zuschauer(m, g, B), A = aufbauen(g, B), S = new Schild(g, B, E.ziel || 1), ENDE = m.dauer - 5.6, [sx, sy, ss, SCHUSS] = schiffsplatz(S.n > 28), namen = new Namen(B, { tabu: [540, 890, 100], oben: 960, unten: 1236, steigt: 0.05 }), ball = schleimball(), strahl = new THREE.Mesh(strahlform(), SCHEIN), jubel = E.geschafft ? geschafft(g, B, ENDE + 2.0, 930) : null; strahl.renderOrder = 6; g.add(ball, strahl); yield;
  // Wer sich angemeldet hat, dessen Feld hält eine Kugel ab. Danach lädt das Mutterschiff die dicke Kugel
  const FLUG = 0.72, liste = reihenfolge(E.dabei.map(q => ({ ...q, mal: 1 })), 1.6, ENDE - 2.6, { eng: 0.13, weit: 1.15, hoechstens: 64 }), oben = Math.min(...S.pl.map(q => q[1])) - S.h, p = V(0, 0, 0); let ruck = 0, traf = false, zurueck = false, entert = false, drin = false;
  liste.forEach((s, i) => { s.i = i; S.fuelle(i, -9); }); if (E.geschafft) S.an.fill(-9); const dazu = s => { const [x, y] = S.platz(s.i); s.von = s.i % 5 === 4 ? 2 : x < 540 ? 0 : 1; namen.rein(s.q, x, y - 4, s.ab - 0.1, klemm((ENDE - 4) / Math.max(1, liste.length) * 4, 1.3, 2.2)); };
  // Die Kugeln fliegen abwechselnd nach links und rechts, dann stehen die Namen nicht alle auf einem Haufen
  { const zeiten = liste.map(s => s.ab), seite = q => liste.filter(s => (S.platz(s.i)[0] < 540) === q), L = seite(true), R = seite(false), folge = []; while (L.length || R.length) folge.push(...L.splice(0, 1), ...R.splice(0, 1)); folge.forEach((s, k) => { s.ab = zeiten[k]; }); } liste.forEach(dazu);
  const toene = partitur([[0.4, 'ufo', { staerke: 0.5, tempo: 0.9 }], [ENDE - 0.55, 'spannung', { staerke: 0.8 }], ...(E.geschafft ? [[ENDE, 'einschlag', { staerke: 0.7 }], [ENDE + 0.62, 'schleim', { tempo: 0.7 }], [ENDE + 0.9, 'schleim', { staerke: 0.5, tempo: 0.9 }], [ENDE + 1.1, 'flitzer', { staerke: 0.7, tempo: 1.15 }], [ENDE + 2.0, 'fanfare', { staerke: 0.9 }], [ENDE + 2.5, 'kristall'], [ENDE + 3.2, 'kristall'], [ENDE + 2.3, 'ente', { staerke: 0.7, tempo: 1.1 }]] : [[ENDE + 0.3, 'schleim', { tempo: 0.7 }], [ENDE + 0.45, 'ente'], [ENDE + 0.9, 'strahl'], [ENDE + 1.7, 'ente', { staerke: 0.6, tempo: 1.2 }], [ENDE + 2.65, 'bauplopp'], [ENDE + 3.4, 'flitzer', { staerke: 0.8, tempo: 0.85 }]])]);
  return { g, wo: 0, himmel: HIMMEL, akte: [[0.2, 'staunen'], ...(E.geschafft ? [[ENDE + 0.6, 'feier']] : [[ENDE + 0.6, 'flattern']])],
    mit(q) { const T = w.T; if (T > ENDE - 2.4 || liste.length >= 64) return; const s = { q: { nr: q.nr, name: q.name, vip: q.vip }, ab: dazwischen(liste, T + FLUG + 0.1, ENDE - 1.4), i: liste.length }; liste.push(s); S.fuelle(s.i, T); dazu(s); },
    schritt(T, dt) {
      toene(T); const nach = T - ENDE; ruck = Math.max(0, ruck - dt * 0.6);
      for (const s of liste) { const u = 1 + (T - s.ab) / FLUG; if (u < 0 || s.da) continue; const [x, y, a] = S.platz(s.i), zx = x + Math.sin(a) * S.h * 0.9, zy = y - Math.cos(a) * S.h * 0.9, [x0, y0] = s.von === 2 ? [sx, SCHUSS] : [KLEIN[s.von][0], KLEIN[s.von][1] + 30]; if (u < 1) A.kugel(misch(x0, zx, u), misch(y0, zy, u) - Math.sin(u * PI) * 30, 14 + 7 * u); else { s.da = true; S.treffer(s.i, T); A.spritz(T, zx, zy + 6, 40); ruck = Math.min(0.07, ruck + 0.03); hoer('schleim', { staerke: 0.5, tempo: 0.95 + los(s.i) * 0.4, x: (x / 540 - 1) * 0.7 }); w.fx.schuss(B.punkt(zx, zy, 28.6, p), { farben: GRUENES, n: 14, tempo: 2.6, gross: 0.3, leben: 0.5, fall: 3 }); } }
      // Die dicke Kugel: erst wächst sie in der Mündung, dann fliegt sie los
      const lade = weich(ENDE - 2.8, ENDE - 0.55, T), fliegt = T > ENDE - 0.45, trifft = oben - 30, by = SCHUSS + 34; let bx = sx, bh = by, sq = 1, zeigt = fliegt && T < ENDE; if (zeigt) { const u = (T - ENDE + 0.45) / 0.45; bh = misch(by, trifft, u * u); sq = 1.12; }
      if (E.geschafft) { if (nach >= 0 && nach < 0.62) { zeigt = true; const platt = Math.exp(-nach * 9); sq = 1 - 0.45 * platt; const u = weich(0.1, 0.62, nach); bh = misch(trifft + 10 * platt, sy - 20, u); } if (nach >= 0 && !traf) { traf = true; S.beule = T; S.wucht = 46; S.leuft = T - 0.4; ruck = 0.3; w.fx.schuss(B.punkt(540, oben, 28, p), { farben: [0x9fe4ff, 0xffffff, ...GRUENES], n: 200, tempo: 9, gross: 0.5, leben: 1.1, fall: 1.5 }); }
        if (nach >= 0.62 && !zurueck) { zurueck = true; ruck = 0.25; for (const [x, y, s] of [[-0.55, 0.15, 40], [1.5, 0.3, 36], [-1.75, 0.35, 32], [0.45, 1.95, 21], [-1.1, 1.15, 17], [2.5, 0.05, 24], [0.55, 0.75, 24]]) A.spritz(T + los(x * 7 + y) * 0.12, x, y, s, { tief: y > 0.6 ? 1.35 : 2.75 - Math.abs(x) * 0.55, bleibt: 9, an: A.schiff.kipp, rutscht: 12 }); w.fx.schuss(B.punkt(sx, sy, 26, p), { farben: GRUENES, n: 220, tempo: 9, gross: 0.5, leben: 1.2, fall: 4 }); }
      } else if (nach >= 0 && nach < 0.3) { zeigt = true; bh = misch(trifft, ENTE[1] - 120, nach / 0.3); sq = 1.35; } else if (nach >= 0.3 && !traf) { traf = true; ruck = 0.12; A.spritz(T, 520, ENTE[1] - 104, 62, { tief: 29.6, bleibt: 0.9 }); w.fx.schuss(B.punkt(540, ENTE[1] - 110, 29, p), { farben: GRUENES, n: 120, tempo: 6, gross: 0.42, leben: 0.9, fall: 5 }); }
      ball.visible = zeigt; if (zeigt) { lege(ball, B, bx, bh, 28, 34, p); ball.scale.set(ball.scale.x / Math.sqrt(sq), ball.scale.y * sq, ball.scale.z / Math.sqrt(sq)); }
      // Schiffe: Geschafft heißt, das Mutterschiff trudelt voller Schleim davon. Sonst zieht der Fangstrahl die Ente hoch, und dann hauen sie ab
      let x = sx + Math.sin(T * 0.6) * 12 * (1 - lade), y = sy + Math.sin(T * 1.7) * 6 - (T > ENDE - 0.5 && nach < 0 ? 10 : 0), neig = 0, miene = T % 6 > 4.4 ? 2 : 0, froh = T % 6 > 4.4 ? 0.8 : 0, s = ss, zittern = lade > 0 && nach < 0 ? 1.2 * lade : 0;
      if (E.geschafft && nach > 0) { miene = nach > 0.62 ? (nach < 1.4 ? 1 : 3) : nach > 0.1 ? 1 : 2; froh = 0; const d = Math.max(0, nach - 0.62), u = klemm((nach - 1.7) / 2.0) ** 2; neig = Math.sin(d * 9) * 0.34 * Math.exp(-d * 0.8) * (nach > 0.62 ? 1 : 0) + u * 0.9; x += -u * 980; y += (nach > 0.62 ? -24 * Math.exp(-d * 5) : 0) - u * 130 + Math.sin(d * 8) * 7 * (nach > 0.62 ? 1 : 0); if (nach > 1.7 && x > -200 && Math.random() < dt * 60) w.fx.wirf(B.punkt(x, y, 27, p), V(wuerfel(-0.5, 1.5), wuerfel(-1, 1), 0), { farbe: wahl(GRUENES), leben: 0.9, gross: 0.4, fall: 1 }); }
      if (!E.geschafft && nach > 0.2) { miene = 2; froh = 1; const u = klemm((nach - 3.0) / 1.7) ** 2; x += u * 900; y -= u * 120; neig = -u * 0.5; }
      A.schiff.g.visible = x > -300 && x < 1400; if (A.schiff.g.visible) A.schiffStell(T, x, y, s, { lade: fliegt ? 0 : 0.2 + 0.8 * lade, miene, froh, neig, zittern });
      KLEIN.forEach(([kx, ky, ks], i) => { const ab = E.geschafft ? 0.75 + i * 0.2 : 3.0 + i * 0.25, u = klemm((nach - ab) / 1.1) ** 2, raus = i ? 1 : E.geschafft ? -1 : 1, schreck = E.geschafft && nach > 0.62; A.kleine[i].g.visible = u < 1; if (u < 1) A.kleinStell(T, i, kx + Math.sin(T * 0.8 + i * 3) * 12 + raus * u * (raus > 0 ? 1400 : 700), ky + Math.sin(T * 1.9 + i * 2) * 8 - u * 90, ks, { miene: schreck ? 1 : !E.geschafft && nach > 0.3 ? 2 : 0, froh: !E.geschafft && nach > 0.3 ? 1 : 0, neig: -raus * u * 0.6, zittern: schreck ? 1 : 0 }); });
      const zieht = !E.geschafft ? klemm((nach - 1.0) / 1.65) : 0, an = !E.geschafft ? weich(0.75, 1.0, nach) * (1 - weich(2.65, 2.9, nach)) : 0; strahl.visible = an > 0.01; if (strahl.visible) { const lang = B.mass(ENTE[1] - SCHUSS + 10, 32.4); lege(strahl, B, sx, SCHUSS, 32.4, 1, p); strahl.scale.set(lang * 0.72 * an * (1 + 0.04 * Math.sin(T * 23)), lang, lang * 0.72 * an); }
      if (!E.geschafft && nach > 0.72 && !entert) { entert = true; S.aus = T + 0.3; } if (zieht >= 1 && !drin) { drin = true; w.fx.schuss(B.punkt(sx, SCHUSS, 26, p), { farben: [0xffe27a, 0xffffff, ...GRUENES], n: 60, tempo: 4, gross: 0.4, leben: 0.8, fall: 0 }); }
      A.enteStell(T, { hoch: zieht, bis: SCHUSS, dreh: zieht * 7, angst: nach < 0 && T > ENDE - 2.4 ? 1 : 0, huepf: E.geschafft && nach > 0.8 ? Math.abs(Math.sin((nach - 0.8) * 5)) * 46 * Math.exp(-(nach - 0.8) * 0.3) : 0 });
      if (E.geschafft && nach > 1.6) { if (nach > 2.0 && nach < 5) kristallregen(w, B, dt, 18); if (nach < 1.6 + dt * 1.5) for (const kx of [240, 540, 840]) konfetti(w, B.punkt(kx, 1100, 28, p), 26); } jubel?.(T);
      S.schritt(T); A.fertig(T); leute.schritt(T, { ducken: nach < 0.6 && T > 1 ? 0.55 : 0, froh: E.geschafft ? ENDE + 0.7 : ENDE + 4.2 }); B.kamera(w, T, ruck);
    }, schilder: T => [...leute.schilder(), ...namen.schilder(T)] };
}
