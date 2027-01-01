// Was alle gemeinsamen Ereignisse im Bild brauchen: Kamera und Bildpunkte, die Planeten der Zuschauer unten, das große Wort für den Chat, Namen, die kurz auftauchen, Konfetti und Kristallregen.
// Die Szenen selbst stehen in ereignisse.js und alienangriff.js
import { THREE, V } from './bausteine.js';
import { verfilme } from './film.js';
import { klemm, weich, wuerfel } from './huhn.js';
import { plopp, KRISTALL } from './grundlagen.js';
import { AN } from './bausatz.js';
import { Planet, gruppenmass, vorbauen } from './planet.js';
import { schrift3d, wahl } from './funken.js';
import { hoer, LEITER } from './klaenge.js';
import { namensbreite } from './textmass.js';

export const FEUER = [0xffe27a, 0xffa02e, 0xff6a2e], PX = 2508, WORT = 5.0, BUNT = [0xffce7a, 0xbfe4ff, 0xff9a5a, 0xffffff, 0xd8c49a, 0x8fb8d8];
export const eigen = o => { o.userData.eigen = true; return o; }, NULL = V(0, -1.5, 0), ACHSE = V(0, 0, 1), qz = new THREE.Quaternion();
// Drehung in der Bildebene. wohin: Winkel, bei dem +y in Richtung (dx, dy) zeigt, gemessen in Bildpunkten (dy nach unten)
export const gedreht = (B, w, aus = new THREE.Quaternion()) => aus.copy(B.dreh).multiply(qz.setFromAxisAngle(ACHSE, w)), wohin = (dx, dy) => Math.atan2(-dx, -dy);
export const BUNTMATT = verfilme(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })), BUNTHELL = new THREE.MeshBasicMaterial({ vertexColors: true });

// ---------- Kamera, Planeten und Wort, für alle gleich ----------
// Rechnet Bildpunkte des Streambilds (x 0 bis 1080, y 576 bis 1920) in Orte im Raum um. tief: Abstand von der Kamera
export class Blick {
  constructor(ort = V(0, 8.6, 33), ziel = V(0, 1.2, 0)) { this.ort = ort; this.ziel = ziel; this.vor = ziel.clone().sub(ort).normalize(); this.rechts = V(0, 0, 0).crossVectors(this.vor, V(0, 1, 0)).normalize(); this.hoch = V(0, 0, 0).crossVectors(this.rechts, this.vor); this.weit = ort.distanceTo(ziel); this.dreh = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(this.rechts, this.hoch, this.vor.clone().negate())); this.k = V(0, 0, 0); this.d = V(0, 0, 0); }
  punkt(x, y, tief = this.weit, aus = V(0, 0, 0)) { const k = tief / PX; return aus.copy(this.ort).addScaledVector(this.vor, tief).addScaledVector(this.rechts, (x - 540) * k).addScaledVector(this.hoch, (1248 - y) * k); }
  // Umgekehrt: Wo im Bild liegt dieser Ort?
  bild(p) { const d = this.d.copy(p).sub(this.ort), t = d.dot(this.vor); return [540 + d.dot(this.rechts) / t * PX, 1248 - d.dot(this.hoch) / t * PX]; }
  // So viele Einheiten sind so viele Bildpunkte in dieser Tiefe
  mass(px, tief = this.weit) { return px * tief / PX; }
  // Kamera schwebt ganz leicht. ruck: Wackeln in Einheiten
  kamera(w, T, ruck = 0) { w.folge(NULL, 10); this.k.copy(this.ort).addScaledVector(this.rechts, Math.sin(T * 0.5) * 0.35).addScaledVector(this.hoch, Math.sin(T * 0.37) * 0.2); w.kamera(this.k, this.ziel, ruck, { hand: 0.12 }); }          // Auf der Bühne ist alles genau eingerichtet, auch die Schrift. Dort hält sie jemand mit ruhiger Hand
}
// Plätze der Planeten als [x, y, Größe] in Bildpunkten. Mit Bauten und Fahne reicht jeder rund 1,35 Halbmesser weit: So berührt keiner den Nachbarn, und kein Schild liegt auf einem fremden Planeten
export const BOGEN = { 1: [[540, 1560, 0.66]], 2: [[300, 1510, 0.6], [780, 1510, 0.6]], 3: [[888, 1496, 0.53], [192, 1496, 0.53], [540, 1716, 0.53]] };
// Höchstens drei, damit jeder Planet ganz zu sehen ist und kein Schild auf dem Nachbarn liegt
export function* zuschauer(m, g, B, hoechstens = 3, bildVon = e => e.bild) {
  const l = [], leute = m.stationen.slice(0, hoechstens), P = BOGEN[leute.length] ?? []; for (const [i, e] of leute.entries()) { const bild = bildVon(e, i); yield* vorbauen(bild); const p = new Planet(bild, { still: true, eng: true }), [x, y, s] = P[i], q = { e, p, x, y, s: s * gruppenmass(e.bild), ort: B.punkt(x, y), i, hops: -9, duck: 0 }; p.schritt(AN); p.g.position.copy(q.ort); p.g.scale.setScalar(q.s); g.add(p.g); l.push(q); yield; }
  // ducken: 0 bis 1, hops: Zeitpunkt, ab dem sie vor Freude springen
  l.schritt = (T, { ducken = 0, froh = -1 } = {}) => { for (const q of l) { q.duck += (ducken - q.duck) * 0.08; const h = froh >= 0 && T > froh ? Math.abs(Math.sin((T - froh) * 5 + q.i * 0.9)) * 0.55 * Math.exp(-(T - froh) * 0.22) : 0; q.p.g.position.copy(q.ort).addScaledVector(B.hoch, Math.sin(T * 0.8 + q.i * 1.7) * 0.07 - q.duck * 0.32 + h); q.p.g.scale.set(q.s * (1 + q.duck * 0.05), q.s * (1 - q.duck * 0.1), q.s); q.p.g.rotation.z = Math.sin(T * 27 + q.i * 2) * 0.012 * q.duck; q.p.g.rotation.y = Math.sin(T * 0.35 + q.i) * 0.14; } };
  l.oben = (q, aus = V(0, 0, 0)) => aus.copy(q.p.g.position).addScaledVector(B.hoch, 3.15 * q.p.g.scale.y);
  // Ohne Flügel am Rahmen: Mit ihnen lag das Schild auf dem, worum es in der Mitte geht
  l.schilder = () => l.map(q => ({ nr: q.e.nr, name: q.e.frei ? 'Noch frei' : q.e.name, frei: q.e.frei, stufe: q.e.bild.stufe, gruppe: 3, schmal: true, vip: q.e.vip, rahmen: q.e.bild.teile?.NAMENSSCHILD, tat: '', p: l.oben(q).addScaledVector(B.hoch, 0.35).addScaledVector(B.vor, -2.4) }));
  return l;
}
// Das Wort steht groß im Bild, damit man es auch ohne Ton mitbekommt. y: Bildzeile seiner Mitte
export function chatwort(g, B, wort, { ab = WORT, y = 1100, tief = 20, breit = 900 } = {}) {
  const hoch = Math.min(1.25, 6.4 / [...wort].length / 0.86), gross = schrift3d(wort, { hoch }), eng = Math.min(1, B.mass(breit, tief) / gross.userData.breit), klein = schrift3d('SCHREIB', { hoch: 0.46, tief: 0.2, schichten: 6, oben: '#ffffff', unten: '#ffd76a' }), alle = [...klein.children.map((l, i) => [l, 0.46, i * 0.03, 0]), ...gross.children.map((l, i) => [l, hoch, 0.22 + i * 0.07, i])], t = new THREE.Group(); t.add(gross, klein); g.add(t); klein.position.y = hoch * 0.62 + 0.42; t.quaternion.copy(B.dreh); t.position.copy(B.punkt(540, y, tief)); let da = false;
  return (T, w) => { const q = T - ab; t.visible = q > 0; if (q <= 0) return; if (!da) { da = true; w.fx.schuss(B.punkt(540, y, tief + 0.6), { farben: [0xffd75e, 0xffffff, 0xff9bd2], n: 130, tempo: 7, gross: 0.4, leben: 1.1, fall: 1 }); gross.children.forEach((_, i) => hoer('plink', { in: 0.3 + i * 0.07, tempo: LEITER[Math.min(9, i)], staerke: 0.8 })); } for (const [l, s, spaet, i] of alle) { const u = plopp((q - spaet) / 0.42); l.scale.setScalar(Math.max(0.0001, s * u)); l.position.y = u ? Math.sin(q * 3.2 - i * 0.55) * 0.05 * s : 0; l.rotation.z = Math.sin(q * 2.3 + i) * 0.03; } const puls = 1 + 0.035 * Math.max(0, Math.sin(q * 5)) * weich(1, 1.4, q); t.scale.setScalar(puls * eng); t.position.copy(B.punkt(540, y, tief)); };
}
// Namen, die kurz auftauchen: rein(Name, x, y, Zeitpunkt, wie lange), x und y in Bildpunkten. Zwei Namen zur selben Zeit liegen nie übereinander,
// der spätere rückt zur Seite. Alle steigen gleich schnell, verglichen wird darum die Höhe in dem Augenblick, in dem der spätere dazukommt. Ist nirgends Platz, kommt er einen Augenblick später. tabu: [x, y, Halbmesser], dort steht keiner, zum Beispiel auf dem Gesicht des Kometen
// Über Zeile 736 blendet die Anzeige jeden Namen aus (anzeige.js, schilder), dort stehen die kurzen Antworten. Ein Name ist 42 hoch und steigt noch: So tief muss er mindestens anfangen, sonst sähe ihn niemand
const OBERKANTE = 736 + 42;
export const RUECKT = [0, 1, -1, 2, -2, 3, -3, 4].flatMap(v => [0, 0.55, -0.55, 1.1, -1.1].map(s => [s, v * 56])).sort((a, b) => Math.hypot(a[0] * 170, a[1]) - Math.hypot(b[0] * 170, b[1]));
export class Namen { constructor(B, { tief = B.weit - 8, tabu = null, oben = 748, unten = 1236, steigt = 0.35 } = {}) { this.B = B; this.l = []; Object.assign(this, { tief, tabu, oben, unten, steigt }); }
  rein(q, x, y, ab, lang = 1.3) { for (let spaet = 0; spaet < 4; spaet += 0.2) { const n = this.stelle(q, x, y, ab + spaet, lang); if (n) return n; } return null; }
  stelle(q, x, y, ab, lang) { const b = namensbreite(q.name, q.vip), v = this.steigt * PX / this.tief, oben = Math.max(this.oben, OBERKANTE + v * lang), da = this.l.filter(n => n.ab < ab + lang && n.bis > ab).map(n => ({ x: n.x, b: n.b, y: n.y + v * (n.ab - ab) })), rand = 60 + b / 2; let gut = null; for (const [dx, dy] of RUECKT) { const X = klemm(x + dx * b, rand, 1080 - rand), Y = klemm(y + dy, oben, this.unten); if (da.some(n => Math.abs(n.x - X) < (n.b + b) / 2 + 8 && Math.abs(n.y - Y) < 54) || (this.tabu && Math.abs(X - this.tabu[0]) < this.tabu[2] + b / 2 && Math.abs(Y - this.tabu[1]) < this.tabu[2] + 26)) continue; gut = [X, Y]; break; }
    if (!gut) return null; const n = { q, x: gut[0], y: gut[1], b, ab, bis: ab + lang, ort: this.B.punkt(gut[0], gut[1], this.tief) }; this.l.push(n); return n; } schilder(T) { this.l = this.l.filter(x => T < x.bis); const da = new Set(); return this.l.filter(x => T >= x.ab && !da.has(x.q.nr) && da.add(x.q.nr)).map(x => ({ nr: 'm' + x.q.nr, name: x.q.name, stufe: '', mit: true, gruppe: 5, vip: x.q.vip, tat: '', p: x.ort.clone().addScaledVector(this.B.hoch, (T - x.ab) * this.steigt) })); }
  // Zwei Spalten links und rechts: Jeder Name bekommt den nächsten freien Platz und bleibt dort stehen
  spalten(liste, { links = 200, rechts = 880, oben = this.oben, je = 64, reihen = 6, lang = 1.5 } = {}) { liste.forEach(({ q, ab }, i) => this.rein(q, i % 2 ? rechts : links, oben + (((i >> 1) * (reihen % 5 ? 5 : 7) + (i % 2) * 2) % reihen) * je, ab, lang)); } }
// Wer wann dran ist: Erst alle einmal, dann die zweite und dritte Runde. Zu wenige bekommen mehr Zeit, zu viele rücken zusammen. Ergebnis: [{ q, ab }]
export function reihenfolge(dabei, von, bis, { eng = 0.15, weit = 2.2, hoechstens = 60 } = {}) { const l = []; for (let r = 0; r < 3; r++) for (const q of dabei) if ((q.mal ?? 1) > r && l.length < hoechstens) l.push(q); const je = klemm((bis - von) / Math.max(1, l.length), eng, weit); return l.map((q, i) => ({ q, ab: von + i * je })); }
// Wer erst mitten im Finale dazukommt, rückt zwischen die Geplanten: in die größte Lücke der nächsten anderthalb Sekunden ab frueh, spätestens bis. Hinten angestellt käme diese Person erst dran, wenn schon alles vorbei ist
export const dazwischen = (liste, frueh, bis) => { let gut = frueh, weit = -1; for (let t = frueh; t <= Math.min(bis, frueh + 1.5) + 1e-6; t += 0.05) { const d = Math.min(0.15, ...liste.map(s => Math.abs(s.ab - t))); if (d > weit + 1e-6) { weit = d; gut = t; } } return Math.min(gut, bis); };
// Sind alle Plätze vergeben, überlässt jemand, der ohnehin mehrmals drankommt, der neuen Person einen davon
export const uebernimmt = (liste, namen, q, T) => { const s = liste.find(s => s.ab > T + 0.2 && liste.some(o => o.q === s.q && o.ab < s.ab)); if (!s) return; const n = namen.l.filter(n => n.q === s.q).sort((a, b) => Math.abs(a.ab - s.ab) - Math.abs(b.ab - s.ab))[0], neu = { nr: q.nr, name: q.name, vip: q.vip }; s.q = neu; if (n) namen.l.splice(namen.l.indexOf(n), 1); namen.rein(neu, n?.x ?? 540, n?.y ?? 1000, n?.ab ?? s.ab, n ? n.bis - n.ab : 1.3); return true; };
export const konfetti = (w, ort, n, farben = BUNT) => { for (let i = 0; i < n; i++) w.kf.wirf(ort, V(wuerfel(-7, 7), wuerfel(3, 12), wuerfel(-1, 4)), { g: wuerfel(0.9, 1.8), leben: wuerfel(2.6, 4.2), fall: wuerfel(3.4, 5), farbe: wahl(farben), dreh: wuerfel(3, 9) }); };
// Kristalle regnen vom Himmel auf die Planeten
export const kristallregen = (w, B, dt, je = 22) => { w.regen = (w.regen ?? 0) + dt * je; while (w.regen > 1) { w.regen--; w.b.kr.wirf(B.punkt(wuerfel(40, 1040), wuerfel(560, 700), B.weit - wuerfel(0, 4)), V(wuerfel(-0.6, 0.6), wuerfel(-6, -3.4), 0), { g: wuerfel(1.3, 2.7), leben: wuerfel(1.7, 2.4), fall: 2.2, farbe: wahl(KRISTALL), dreh: 5 }); } };
// Im Finale steht am Ende groß, dass es geklappt hat
export function geschafft(g, B, ab, y = 930) { const s = schrift3d('GESCHAFFT', { hoch: 1.0 }), t = new THREE.Group(); s.scale.setScalar(B.mass(900, 20) / s.userData.breit); t.add(s); g.add(t); t.quaternion.copy(B.dreh); t.position.copy(B.punkt(540, y, 20)); return T => { const q = T - ab; t.visible = q > 0; if (q > 0) s.children.forEach((l, i) => { const u = plopp((q - i * 0.05) / 0.45); l.scale.setScalar(Math.max(0.0001, u)); l.position.y = Math.abs(Math.sin(q * 4 - i * 0.5)) * 0.16 * Math.exp(-q * 0.4) * u; }); }; }
// Strahlen: vorne ein heller Kern, außen ein farbiger Schein. zeig(i, von, nach, dick, farbe)
export class Strahlen {
  constructor(g, n = 16) { const geo = new THREE.CylinderGeometry(1, 1, 1, 7, 1, true); this.l = Array.from({ length: n }, () => { const kern = eigen(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }))), aussen = eigen(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, toneMapped: false, blending: THREE.AdditiveBlending, depthWrite: false }))), o = new THREE.Group(); kern.scale.set(0.3, 1, 0.3); aussen.renderOrder = 7; o.add(kern, aussen); o.visible = false; g.add(o); return { o, aussen }; }); this.v = V(0, 0, 0); this.i = 0; }
  leer() { this.i = 0; for (const { o } of this.l) o.visible = false; }
  zeig(von, nach, dick, farbe) { if (this.i >= this.l.length || dick <= 0.002) return; const { o, aussen } = this.l[this.i++]; this.v.copy(nach).sub(von); const lang = this.v.length(); o.visible = true; o.position.copy(von).addScaledVector(this.v, 0.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), this.v.multiplyScalar(1 / lang)); o.scale.set(dick, lang, dick); aussen.material.color.set(farbe); }
}
// Ein Modell an einen Bildpunkt stellen, px: so groß wird eine Einheit, p: Hilfspunkt, darin steht danach der Ort
export const lege = (o, B, x, y, tief, px, p) => { B.punkt(x, y, tief, p); o.position.copy(p); o.quaternion.copy(B.dreh); o.scale.setScalar(B.mass(px, tief)); };
