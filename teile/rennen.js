// Das Raketenrennen (Chatwort RENNEN). Huhn und Wolfgang fliegen immer mit, darum geht es auch allein.
// auftakt: Die beiden fordern sich heraus, die Ampel fährt herunter, das Wort erscheint. sammeln: Startaufstellung, jede angemeldete Person steht mit ihrer echten Rakete und ihrem Namen da, die Ampel zählt herunter.
// finale: Rennen über einem kleinen Rennplaneten. Bei RENNZIEL (ablauf.js) ist die erste Rakete im Ziel, danach landen die ersten drei auf dem Treppchen.
// Wer gewinnt, steht vorher fest (dienst/regeln/ereignisse.mjs, fliegt). Das Bild zeigt nur, wie es dazu kommt.
// Zeitpunkte für den Sprecher wie in ereignisse.js: Auftakt 1,5 und 5,0 s, Sammeln 1,2 s und los + 0,3 s, Finale 0,9 s und RENNZIEL + 0,3 s
import { THREE, V, PI, t, Kiste, Kugel, Rohr, Kegel, bewege, auf, baumA, baumB, kuekenKlein } from './bausteine.js';
import { klemm, misch, weich, wuerfel } from './huhn.js';
import { plopp, KRISTALL } from './grundlagen.js';
import { baueRakete, brenne, lebe, planeRakete } from './raketen.js';
import { schrift3d, wahl } from './funken.js';
import { hoer, partitur, LEITER } from './klaenge.js';
import { namensbreite } from './textmass.js';
import { NACHT, mal, scheibe, stab } from './figuren.js';
import { los } from './zutaten.js';
import { RENNZIEL } from './ablauf.js';
import { Blick, BUNTHELL, BUNTMATT, FEUER, Namen, WORT, chatwort, gedreht, konfetti, lege, wohin, zuschauer } from './ereignisbuehne.js';
import { Herde, huhnrakete, medaille, modell, publikum, treppchen, zugraketen } from './ereignisdinge.js';

const HIMMEL = [0x0b1450, 0x3b2a9c, 0xff7ab0, 0.55, 0.86], RECHTS = wohin(1, 0), GOLD = [0xffc928, 0xffe27a, 0xfff3c0, 0xffa62e], ROT = 0xe8344e, WEISS = 0xf6f8ff, GRAU = 0x7f8cab, HELLGRAU = 0xd8deec;
// Diese Raketen sind breiter als hoch (Untertasse und Sternenfähre). Sie fliegen aufrecht, wie eine Untertasse eben fliegt
const QUER = new Set([9, 12]);

// ---------- Modelle ----------
// Wolfgang im Fenster seiner Rakete, gebaut wie der Kopf des Huhns in huhnrakete
const wolfkopf = () => [t(Kugel(0.6, 2), m => m.y > 0.22 || m.z < -0.1 ? 0x66728f : GRAU, [0, 0, 0], [0, 0, 0], [1.04, 0.98, 0.92]), t(Kugel(0.36, 1), HELLGRAU, [0, -0.2, 0.36], [0, 0, 0], [1.15, 0.78, 1]), t(Kugel(0.12, 1), NACHT, [0, -0.06, 0.74], [0, 0, 0], [1.2, 0.85, 0.8]), t(Kiste(0.34, 0.05, 0.05, 0.015), 0x3a3550, [0, -0.33, 0.68], [0.1, 0, 0.08]),
  [-1, 1].map(q => [t(Kegel(0.24, 0.56, 4), 0x66728f, [q * 0.36, 0.66, -0.05], [0, 0.78, q * -0.24]), t(Kegel(0.13, 0.36, 4), 0xffb0a4, [q * 0.35, 0.62, 0.09], [0.1, 0.78, q * -0.24]), t(Kugel(0.15, 2), 0xffffff, [q * 0.22, 0.1, 0.46], [0, 0, 0], [1, 1.12, 0.5]), t(scheibe(0.07, 9), NACHT, [q * 0.2, 0.09, 0.545]), t(scheibe(0.026, 6), 0xffffff, [q * 0.2 + 0.03, 0.13, 0.55]), t(Kiste(0.28, 0.08, 0.08, 0.02), 0x4b5570, [q * 0.23, 0.31, 0.5], [0, q * 0.2, q * -0.2]), t(Kegel(0.16, 0.34, 4), HELLGRAU, [q * 0.58, -0.16, 0.08], [0, 0, q * -1.9])]), t(new THREE.TorusGeometry(0.52, 0.12, 5, 12), 0xff7a2f, [0, -0.55, 0.02], [PI / 2, 0, 0])].flat(3);
// Seine Rakete: sauber gebaut, weiß und orange wie sein Anzug. Steht auf y = 0, die Nase bei 5,3, wie die des Huhns
export function wolfrakete() {
  const g = new THREE.Group(), leib = modell('wolfrakete', b => {
    b.matt(t(new THREE.LatheGeometry([[0.7, 0.55], [1.08, 1.1], [1.26, 1.9], [1.26, 2.8], [1.08, 3.7], [0.66, 4.5], [0.24, 5.05], [0, 5.3]].map(p => new THREE.Vector2(...p)), 14), m => m.y > 3.95 || m.y < 1.0 ? 0xff7a2f : Math.abs(m.y - 1.45) < 0.24 ? 0x2b3a94 : WEISS), [-1, 1].map(q => [t(Kiste(1.15, 1.7, 0.2, 0.07), 0xff7a2f, [q * 1.4, 1.0, 0], [0, 0, q * 0.2]), t(Rohr(0.24, 0.28, 1.5, 9), 0x2b3a94, [q * 1.95, 1.0, 0]), t(Kegel(0.25, 0.4, 9), 0xffc928, [q * 1.95, 1.95, 0])]).flat(), t(Kiste(0.2, 1.4, 1.0, 0.06), 0xff7a2f, [0, 1.0, -1.25]),
      t(Rohr(0.5, 0.66, 0.5, 12), 0x4a4680, [-0.36, 0.28, 0]), t(Rohr(0.5, 0.66, 0.5, 12), 0x4a4680, [0.36, 0.28, 0]), stab([0.5, 4.3, 0], [1.05, 5.1, 0], 0.04, 0xaab0c8, 5));
    b.licht(t(Kugel(0.12, 1), 0xff5a4a, [1.08, 5.14, 0]));
    b.matt(t(new THREE.TorusGeometry(0.8, 0.13, 6, 18), 0xffc928, [0, 2.7, 1.12], [-0.06, 0, 0]), t(new THREE.CylinderGeometry(0.8, 0.8, 0.4, 18, 1, true), 0x2a2f6a, [0, 2.7, 0.98], [PI / 2 - 0.06, 0, 0]), t(scheibe(0.8, 18), 0x2a2f6a, [0, 2.7, 0.84], [-0.06, 0, 0]));
  }), kopf = modell('wolfkopf', b => b.matt(wolfkopf())), feuer = [-0.36, 0.36].map(x => { const f = modell('wolffeuer', b => b.licht(t(Kegel(0.44, 2.3, 10), 0x3fa8ff, [0, -1.12, 0], [PI, 0, 0]), t(Kegel(0.28, 1.5, 9), 0x9fe4ff, [0, -0.74, 0.04], [PI, 0, 0]), t(Kegel(0.14, 0.9, 7), 0xffffff, [0, -0.46, 0.08], [PI, 0, 0]))); f.position.set(x, 0.1, 0.1); return f; });
  kopf.position.set(0, 2.62, 0.98); kopf.scale.setScalar(1.02); g.add(leib, kopf, ...feuer);
  return { g, leib, stelle(T, { schub = 0, wild = 0, blick = 0, roll = 0 } = {}) { kopf.position.set(Math.sin(T * 1.1) * 0.05 + Math.sin(T * 31) * 0.04 * wild, 2.62 + Math.sin(T * 2.3) * 0.03, 0.98); kopf.rotation.set(0, Math.sin(T * 0.8) * 0.2 + blick, Math.sin(T * 1.5) * 0.06 + Math.sin(T * 27) * 0.06 * wild + roll); feuer.forEach((f, i) => { f.visible = schub > 0.03; f.scale.set(0.75 + 0.25 * schub, schub * (0.9 + 0.16 * Math.sin(T * 41 + i * 2) + 0.1 * Math.sin(T * 67 + i)), 0.75 + 0.25 * schub); }); } };
}
// Startampel mit drei Lampen. farbe je Lampe: 0 aus, 1 rot, 2 gelb, 3 grün. Mitte bei 0, rund 5 breit
const LICHTER = [0x3a3358, 0xff3b3b, 0xffc928, 0x46e07a];
function ampel() {
  const g = modell('ampel', b => { b.matt(t(Kiste(5.2, 1.9, 0.5, 0.3), 0x2a2360), t(Kiste(5.5, 0.28, 0.62, 0.1), 0xffc928, [0, 1.0, 0]), t(Kiste(5.5, 0.28, 0.62, 0.1), 0xffc928, [0, -1.0, 0]), [-1, 0, 1].map(x => t(new THREE.TorusGeometry(0.66, 0.11, 5, 18), 0x5a4fa8, [x * 1.62, 0, 0.27])), [-1, 1].map(q => stab([q * 2.1, 1.0, 0], [q * 2.1, 5, 0], 0.07, 0x8d93b8, 5))); }), lampen = [-1, 0, 1].map(x => LICHTER.map((f, i) => { const l = modell('lampe' + i, b => { b[i ? 'licht' : 'matt'](t(scheibe(0.6, 18), f, [0, 0, 0.3]), ...(i ? [t(scheibe(0.2, 10), 0xffffff, [-0.18, 0.18, 0.31])] : [])); if (i) b.schein(t(Kugel(1.05, 1), f, [0, 0, 0.1])); }); l.position.x = x * 1.62; g.add(l); return l; }));
  return { g, stelle(an) { lampen.forEach((l, i) => l.forEach((o, k) => { o.visible = k === (an[i] ?? 0); })); } };
}
// Schwarz-weißes Band, 1 breit und lang mal so hoch, Mitte bei 0
const karo = (nx, ny, b) => t(new THREE.PlaneGeometry(nx, ny, nx, ny), m => (Math.floor(m.x + nx) + Math.floor(m.y + ny)) % 2 ? WEISS : 0x231d4a, [0, 0, 0], [0, 0, 0], [b, b, 1]);
// Ein Tor, durch das alle hindurchfliegen: Ring mit Lampen, Halbmesser 1. Es steht fast quer zum Bild
const tor = f => modell('renntor' + f, b => { b.matt(t(new THREE.TorusGeometry(1, 0.05, 6, 30), f)); b.licht(mal(12, i => t(Kugel(0.05, 0), 0xfff7d0, [Math.cos(i * 0.5236) * 1.06, Math.sin(i * 0.5236) * 1.06, 0]))); });
// Der Rennplanet unter der Strecke. Man sieht nur seinen oberen Rand, er dreht sich unter den Raketen weg. R: Halbmesser in Einheiten der Szene
const BODEN = [0x7a5be0, 0x6d4fd2, 0x866aee, 0x7355d8], rennplanet = R => modell('rennplanet', b => {
  const ort = (phi, theta) => V(Math.sin(theta) * Math.sin(phi), Math.sin(theta) * Math.cos(phi), Math.cos(theta)), setz = (teile, phi, theta, gross, dreh = 0) => bewege(auf(teile, ort(0, theta), R - 0.05, gross, dreh), [0, 0, 0], [0, 0, -phi]), haus = f => [t(Kiste(1.5, 1.2, 1.3, 0.1), 0xfff3dc, [0, 0.6, 0]), t(Kegel(1.3, 0.9, 4), f, [0, 1.6, 0], [0, PI / 4, 0]), t(Kiste(0.4, 0.6, 0.1, 0.03), 0x5a4fa8, [0, 0.35, 0.67])];
  b.matt(t(Kugel(R, 9), m => BODEN[Math.floor(los(m.x * 3.1 + m.y * 5.7 + m.z * 9.3) * 4)]));
  // Die Rennbahn läuft einmal herum, mit hellem Rand. Von a bis c gemessen ab dem Pol, der zur Kamera zeigt
  const band = (a, c, f, h) => t(new THREE.CylinderGeometry(R * Math.sin(a) + h, R * Math.sin(c) + h, R * (Math.cos(a) - Math.cos(c)), 130, 1, true), f, [0, 0, R * (Math.cos(a) + Math.cos(c)) / 2], [PI / 2, 0, 0]);
  b.matt(band(1.33, 1.42, 0x352a78, 0.14), band(1.318, 1.33, 0xffe9b0, 0.17), band(1.42, 1.432, 0xffe9b0, 0.17));
  // Rings um den Planeten wechseln sich Tribünen, Bäume, Fahnen und Häuser ab
  for (let i = 0; i < 40; i++) {
    const phi = i / 40 * 2 * PI, art = i % 5; if (art === 0) b.matt(setz([t(Kiste(3.4, 0.7, 1.4, 0.1), 0xff8fbf, [0, 0.35, 0.5]), t(Kiste(3.4, 1.4, 1.4, 0.1), 0xffc928, [0, 0.7, -0.7]), ...[-1.1, 0, 1.1].flatMap((x, k) => [...bewege(kuekenKlein(2.3), [x, 0.7, 0.5], [0, 0, 0], 0.62), ...bewege(kuekenKlein(2.3), [x + 0.4 - k * 0.1, 1.4, -0.7], [0, 0, 0], 0.62)])], phi, 1.52, 0.9));
    if (art === 1 || art === 3) b.matt(setz(i % 2 ? baumA : baumB, phi - 0.03, 1.52, 1.5), setz(i % 2 ? baumB : baumA, phi + 0.035, 1.47, 1.2));
    if (art === 2) b.matt(setz([stab([0, 0, 0], [0, 3.4, 0], 0.07, WEISS, 5), bewege([karo(5, 3, 0.36)], [0.95, 2.8, 0])[0]], phi, 1.53, 1));
    if (art === 4) b.matt(setz(haus([ROT, 0x3f8cff, 0x35c27a][i % 3]), phi, 1.5, 0.95, los(i) - 0.5));
    // Auf der Bahn gelbe Pfeile, die zeigen, wohin es geht, weiter unten Krater
    b.matt(setz([t(Rohr(1.1, 1.25, 0.16, 11), 0x9b84f2, [0, 0.02, 0]), t(scheibe(0.86, 11), 0x4a36a4, [0, 0.12, 0], [-PI / 2, 0, 0])], phi + 0.06, 1.27 - 0.13 * los(i + 2), 0.7 + 0.5 * los(i + 7))); b.licht(setz([t(Kiste(0.4, 0.1, 1.5, 0.03), 0xffc928, [0, 0.22, 0.45], [0, -0.75, 0]), t(Kiste(0.4, 0.1, 1.5, 0.03), 0xffc928, [0, 0.22, -0.45], [0, 0.75, 0])], phi, 1.375, 0.95));
  }
});

// Setzt den Rennplaneten unter die Strecke. Ergebnis: weg (zurückgelegte Bildpunkte) => er dreht sich so weit
const HORIZONT = 1424, strecke = (g, B) => { const welt = new THREE.Group(), grund = rennplanet(B.mass(1500, B.weit + 7)); welt.add(grund); g.add(welt); welt.position.copy(B.punkt(540, HORIZONT + 1500, B.weit + 7)); return weg => { welt.quaternion.copy(B.dreh); welt.rotateX(0.13); grund.rotation.z = weg / 1500; }; };

// ---------- Wer fliegt ----------
// Eine echte Rakete, das Huhn oder Wolfgang. Alle liegen gleich: Nase nach +y, Mitte im Ursprung. lang und dick in Einheiten
const HEISST = { huhn: 'Huhn', wolfgang: 'Wolfgang' };
function flieger(x, g) {
  const o = new THREE.Group(), quer = QUER.has(x.rakete); let lang, dick, stelle; if (x.wer) { const r = x.wer === 'huhn' ? huhnrakete() : wolfrakete(); r.g.position.y = -2.65; o.add(r.g); lang = 5.4; dick = 3.4; stelle = (T, w) => r.stelle(T, w); }
  else { const r = baueRakete(x.rakete, x.teile, false, x.nr, x.farbe), k = new THREE.Box3().setFromObject(r.children[0]), m = k.getCenter(V(0, 0, 0)), s = k.getSize(V(0, 0, 0)); r.position.copy(m).negate(); r.position.z = 0; o.add(r); [lang, dick] = quer ? [s.x, s.y] : [s.y, s.x]; stelle = (T, { schub = 0 }) => { lebe(r, T); brenne(r, T, schub * (quer ? 0.4 : 1)); }; }
  o.visible = false; g.add(o); const name = x.wer ? HEISST[x.wer] : x.name;
  return { x, o, quer, lang, dick, name, breit: namensbreite(name, x.vip), vip: x.vip, key: 'r' + (x.wer ?? x.nr), dreh: RECHTS, X: 0, Y: 0, vorn: 0,
    // So viele Bildpunkte je Einheit, damit sie in Länge und Dicke hineinpasst
    mass(l, d) { return Math.min(l / lang, d / dick); },
    stell(B, T, X, Y, tief, px, dreh, w = {}) { this.X = X; this.Y = Y; this.px = px; this.dreh = dreh; const r = quer ? dreh * 0.1 : dreh; lege(o, B, X, Y, tief, px, ORT); o.quaternion.copy(gedreht(B, r, QU)); stelle(T, { ...w, roll: x.wer ? -r : 0 }); o.visible = true; },
    // Namensschild ohne Stufe, X und Y sind die Mitte des Schildes
    schild(B, X, Y) { return { nr: this.key, name, stufe: '', mit: true, gruppe: 5, vip: x.vip, tat: '', p: B.punkt(X, Y + 21, B.weit - 6) }; } };
}
const ORT = V(0, 0, 0), QU = new THREE.Quaternion(), HILF = V(0, 0, 0);
// Lange Striche, die nach links vorbeiziehen: So sieht man, wie schnell es geht. weg: zurückgelegte Bildpunkte, wie: 0 bis 1
function streifen(g, B, n = 46) { const h = new Herde([[new THREE.BoxGeometry(1, 1, 0.02).toNonIndexed(), STRICH, true]], n), quer = gedreht(B, RECHTS); g.add(h.g); return (weg, wie) => { for (let i = 0; i < n; i++) { const tief = B.weit + 2 + los(i) * 9, x = 1200 - ((weg * (1.25 + los(i + 50) * 0.9) + los(i + 9) * 1500) % 1500), l = 60 + 170 * los(i + 21); h.stell(i, B.punkt(x, 752 + los(i + 33) * 620, tief, HILF), quer, B.mass(3 + 2.5 * los(i + 3), tief), wahlhell(i, wie), l / (3 + 2.5 * los(i + 3)) * Math.max(0.05, wie)); } h.fertig(wie > 0.03 ? n : 0); }; }
const STRICH = new THREE.MeshBasicMaterial({ color: 0xffffff }), HELL = [new THREE.Color(0x9fb4ff), new THREE.Color(0xc9a6ff), new THREE.Color(0xffffff)], FARBE = new THREE.Color(), wahlhell = (i, wie) => FARBE.copy(HELL[i % 3]).multiplyScalar((0.25 + 0.4 * los(i + 70)) * wie);

// ---------- Auftakt ----------
export function* rennAuftakt(m, w) {
  const g = new THREE.Group(), B = new Blick(), leute = yield* zuschauer(m, g, B), A = ampel(), zwei = [{ wer: 'huhn' }, { wer: 'wolfgang' }].map(x => flieger(x, g)), wort = chatwort(g, B, m.ereignis.wort), p = V(0, 0, 0); g.add(A.g); yield;
  const toene = partitur([[0.9, 'flitzer', { staerke: 0.8 }], [1.9, 'flitzer', { staerke: 0.7, tempo: 0.85 }], [2.9, 'aufsetzen', { staerke: 0.8 }], [3.2, 'tick'], [3.7, 'tick', { tempo: 1.12 }], [4.2, 'tick', { tempo: 1.26 }], [WORT, 'gabe_nett', { staerke: 0.5 }], [6.4, 'flitzer', { staerke: 0.4, tempo: 1.3 }]]);
  return { g, wo: 0, himmel: HIMMEL, akte: [[0.4, 'staunen'], [WORT, 'freude']], schritt(T, dt) {
    toene(T); B.kamera(w, T, T > 0.5 && T < 1.4 ? 0.04 : 0); const weg = weich(4.2, 5.0, T);
    // Erst flitzt das Huhn von links herein, dann Wolfgang von rechts. Dann stehen sie sich gegenüber und lassen die Motoren aufheulen
    zwei.forEach((f, i) => { const q = i ? 1 : -1, u = weich(0.2 + i * 0.9, 1.5 + i * 0.9, T), X = misch(540 + q * 900, 540 + q * misch(255, 330, weg), u), Y = misch(misch(1150, 960, u), 860, weg) + Math.sin(T * 2.1 + i * 2) * 8, heult = T > 2.6 ? 0.5 + 0.5 * Math.max(0, Math.sin(T * 3.1 + i * PI)) : 0; f.stell(B, T, X + (heult > 0.75 ? Math.sin(T * 60) * 2.5 : 0), Y, 27, misch(44, 38, weg), misch(-q * RECHTS, q * 0.1 * heult, weich(0.72, 1, u)) + Math.sin(T * 1.7 + i) * 0.04, { schub: u < 1 ? 1 : 0.3 + 0.6 * heult, wild: heult > 0.75 ? 1 : 0, blick: u >= 1 && T < 5 ? -q * 0.55 : 0 }); });
    const s = weich(2.2, 2.9, T), auf = T > WORT ? 3 : 0, zahl = Math.floor((T - 2.95) / 0.5); lege(A.g, B, 540, misch(420, misch(905, 850, weg), s) + (T > 2.9 ? Math.sin((T - 2.9) * 9) * 9 * Math.exp(-(T - 2.9) * 3) : 0), 26, misch(50, 40, weg), p); A.g.visible = T > 2.1; A.stelle([0, 1, 2].map(i => auf || (T < 2.95 ? 0 : i <= zahl ? 1 : 0)));
    leute.schritt(T, { ducken: T > 0.5 && T < 2.4 ? 0.8 : 0.1, froh: WORT }); wort(T, w);
  }, schilder: () => leute.schilder() };
}

// ---------- Startaufstellung ----------
// Startplätze für n Raketen: bis 16 in zwei Spalten, jede mit ihrem Namen daneben. Sind es mehr, stehen sie enger, und die Namen tauchen auf, wenn jemand dazukommt
// x, y: Mitte der Rakete, l und d: so lang und dick darf sie sein, kx, kb, kh: Mitte, Breite und Höhe des Feldes dahinter
export function startplaetze(n) {
  const eng = n > 16, spalten = eng ? Math.ceil(Math.sqrt(n / 1.25)) : 2, reihen = Math.ceil(n / spalten), hoch = Math.min(112, 416 / reihen), oben = 892 + (416 - hoch * reihen) / 2, breit = (eng ? 952 : 966) / spalten;
  return Array.from({ length: n }, (_, i) => { const s = i % spalten, r = Math.floor(i / spalten), l = eng ? breit * 0.8 : 142, x = 64 + s * breit + l / 2 + (eng ? breit * 0.1 : 14); return { x, y: oben + (r + 0.5) * hoch, l, d: Math.min(eng ? 60 : 98, hoch * 0.84), kx: eng ? x : 64 + s * breit + 234, kb: eng ? l + 14 : 468, kh: hoch * (eng ? 0.9 : 0.88), eng }; });
}
const KASTEN = () => kasten ??= [t(Kiste(1, 1, 0.05, 0.02), 0xffffff)]; let kasten = null;
export function* rennSammeln(m, w) {
  const g = new THREE.Group(), B = new Blick(), E = m.ereignis, erde = strecke(g, B), A = ampel(), MAX = 64, ECHT = 16, namen = new Namen(B, { oben: 930, unten: 1268, steigt: 0.05 }), klein = zugraketen(MAX, { matt: BUNTMATT, licht: BUNTHELL }), box = new Herde([[KASTEN()[0], BUNTMATT, true]], MAX), p = V(0, 0, 0), flach = B.dreh.clone(), da = new Set(); g.add(A.g, box.g, klein.g); yield;
  const FLUG = 0.95, liste = [], felder = []; let los2 = E.los, soll = [], fuer = 0, los3 = false, ruck = 0, piep = -1, wann = 0.35;
  const BUNTE = [0xff4fb0, 0xffc928, 0xff7a2f, 0x7bff9a, 0x9b7bff, 0x35d6ff];
  // Neue Plätze gibt es immer ein paar mehr als Raketen, die leeren blinken. So sieht jede Person: Da ist noch einer frei
  const ordne = () => { const n = Math.min(MAX, Math.max(6, liste.length + (liste.length % 2 ? 1 : 2))); if (n === fuer) return; fuer = n; soll = startplaetze(n); soll.forEach((q, i) => { felder[i] ??= { ...q, kb: q.kb * 0.3 }; }); };
  const rein = (x, T, still = false) => { if (liste.length >= MAX) return; const i = liste.length, s = { i, x, ab: Math.max(T, wann), farbe: BUNTE[i % 6] }; wann = s.ab + (still ? 0.1 : 0.14); s.f = i < ECHT ? flieger(x, g) : null; liste.push(s); if (x.nr !== undefined) da.add(x.nr); return s; };
  for (const x of [{ wer: 'huhn' }, { wer: 'wolfgang' }, ...E.dabei]) { if (!x.wer && liste.length < ECHT) { yield* planeRakete(x.rakete, x.teile, x.nr, x.farbe); yield; } rein(x, 0.3, true); } ordne();
  // Tauchen viele auf einmal auf, stehen höchstens fünf Namen zugleich da
  const melde = (s, T) => { const q = soll[s.i]; if (q?.eng && s.x.name) namen.rein(s.x, q.x, q.y - 8, Math.max(T, s.ab + FLUG - 0.25), klemm(26 / Math.max(6, liste.filter(x => x.ab + FLUG > T).length), 1.2, 2.2)); }; for (const s of liste) { const ab = s.ab + FLUG - 0.25; if (namen.l.filter(n => n.ab <= ab && n.bis > ab).length < 5) melde(s, 0); }
  const toene = partitur([[0.4, 'flitzer', { staerke: 0.4 }]]);
  // Nach dem Start: erst stehen, dann immer schneller. Ist das Finale noch nicht fertig, kommen alle von links noch einmal durchs Bild
  const weit = q => q <= 0 ? 0 : q < 1.2 ? 520 * q * q : 749 + 1000 * (q - 1.2), RUNDE = 1900;
  return { g, wo: 0, himmel: HIMMEL, akte: [[0.5, 'freude'], ...(Number.isFinite(los2) ? [[los2, 'feier']] : [])],
    laenger(d, x) { los2 = x?.los ?? Infinity; piep = -1; },
    mit(q) { if (da.has(q.nr)) return; const T = w.T; if (liste.length >= MAX || T > los2 - 0.4) { da.add(q.nr); namen.rein(q, 540, 1240, T, 1.6); return; } const s = rein({ nr: q.nr, name: q.name, vip: q.vip, rakete: q.rakete, teile: q.teile, farbe: q.farbe }, T + 0.05); ordne(); melde(s, T); },
    schritt(T, dt) {
      toene(T); const q = T - los2, zieh = 1 - Math.exp(-dt * 7), weg = weich(0, 0.7, q); ruck = Math.max(0, ruck - dt * 0.8);
      // Ampel: Solange gewartet wird, läuft ein gelbes Licht hin und her. Drei Sekunden vor dem Start geht eine Lampe nach der anderen auf Rot, dann alle auf Grün
      const rest = los2 - T, rot = rest <= 3 ? Math.min(3, Math.floor(3 - rest) + 1) : 0, lauf = [0, 1, 2, 1][Math.floor(T * 2.2) % 4]; if (rot > 0 && rest > 0 && piep !== rot) { piep = rot; hoer('plink', { staerke: 0.9, tempo: LEITER[0] }); }
      A.stelle([0, 1, 2].map(i => rest <= 0 ? 3 : rot ? i < rot ? 1 : 0 : i === lauf ? 2 : 0)); lege(A.g, B, 540, misch(misch(560, 826, weich(0, 0.7, T)), 420, weich(0.9, 1.6, q)), 26, 36 * (q > 0 ? 1 + 0.12 * Math.exp(-q * 4) : rot ? 1 + 0.06 * Math.exp(-((3 - rest) % 1) * 7) : 1), p); A.g.visible = q < 1.7;
      if (q > 0 && !los3) { los3 = true; ruck = 0.3; hoer('plink', { staerke: 1, tempo: LEITER[5] }); hoer('flotte', { staerke: 1 }); hoer('flitzer', { in: 0.5, staerke: 0.8 }); hoer('flitzer', { in: 2.2, staerke: 0.6, tempo: 0.9 }); w.fx.schuss(B.punkt(540, 826, 25), { farben: [0x46e07a, 0xffffff], n: 90, tempo: 7, gross: 0.4, leben: 0.9, fall: 0 }); }
      felder.forEach((f, i) => { const s = soll[i]; if (!s) return; f.x += (s.x - f.x) * zieh; f.y += (s.y - f.y) * zieh; for (const k of ['l', 'd', 'kx', 'kb', 'kh']) f[k] += (s[k] - f[k]) * zieh; const l = liste[i], belegt = l && T > l.ab + FLUG, blink = 0.3 + 0.4 * Math.max(0, Math.sin(T * 3.2 - i * 0.7)) ** 3; B.punkt(f.kx, f.y, B.weit + 1.2, p); box.stell(i, p, flach, B.mass(f.kb, B.weit + 1.2) * (1 - weg), belegt ? 0x2b378f : FARBE.set(0x6f86ff).multiplyScalar(blink), f.kh / f.kb); }); box.fertig(Math.min(felder.length, fuer));
      let n = 0, kommt = false; for (const s of liste) { const f = felder[s.i], u = klemm((T - s.ab) / FLUG); if (!f) continue; if (u <= 0) { if (s.f) s.f.o.visible = false; continue; }
        const e = 1 - (1 - u) ** 3, spaet = (s.i % 5) * 0.045 + 0.1, d = weit(q - spaet); let x = misch(-170, f.x, e) + d, y = f.y - Math.sin(u * PI) * 46 * (1 - u); if (x > 1290) x = -420 + ((x - 1290) % RUNDE); const steht = u >= 1 && q <= 0, heult = steht && rot ? 0.5 + 0.35 * Math.sin(T * 17 + s.i) : 0.14 + 0.1 * Math.max(0, Math.sin(T * 2.3 + s.i * 1.7)); if (steht) { y += Math.sin(T * 2.4 + s.i * 1.3) * 2.2; if (rot) x += Math.sin(T * 57 + s.i) * 1.6; } if (u < 1) kommt = true;
        const schub = u < 1 ? 1 : q > spaet ? 1 : heult; if (s.f) { s.f.stell(B, T, x, y, B.weit - 2, s.f.mass(f.l, f.d), RECHTS + (u < 1 ? (1 - u) * 0.3 : 0), { schub: schub * 0.62, wild: rot || q > 0 ? 1 : 0 }); s.f.o.visible = x > -400 && x < 1300; } else { B.punkt(x, y, B.weit - 2, p); klein.stell(n, p, gedreht(B, RECHTS, QU), B.mass(f.l / 1.75), s.farbe); n++; }
        if (u >= 1 && !s.da) { s.da = true; if (s.x.nr !== undefined) hoer('bauplopp', { staerke: 0.7, tempo: LEITER[s.i % 10], x: (f.x / 540 - 1) * 0.7 }); B.punkt(f.x, f.y, B.weit - 3, p); w.fx.schuss(p, { farben: [0xffffff, s.farbe], n: 18, tempo: 2.4, gross: 0.28, leben: 0.5, fall: 0 }); }
        if (q > spaet && Math.random() < dt * 10) { B.punkt(x - f.l * 0.6, y, B.weit - 2, p); w.fx.wirf(p, V(wuerfel(-3, -1), wuerfel(-0.4, 0.4), 0), { farbe: wahl(FEUER), leben: 0.5, gross: 0.3 }); } } klein.fertig(n);
      if (kommt) hoer('flitzer', { staerke: 0.3, tempo: 1.3 }); erde(weit(q - 0.15) * 0.8); B.kamera(w, T, ruck * 0.5 + (rot && q < 0 ? 0.02 : 0));
    },
    // Bis 16 Raketen steht jeder Name die ganze Zeit rechts neben seiner Rakete
    schilder: T => [...namen.schilder(T), ...liste.filter(s => s.f && T > s.ab + FLUG * 0.6 && T - los2 < 0.55 && !soll[s.i]?.eng).map(s => s.f.schild(B, s.f.X + felder[s.i].l / 2 + 14 + s.f.breit / 2, s.f.Y))] };
}

// ---------- Das Rennen ----------
const TEMPO = 460, ZIEL = 870, VORN = 110, RUECKSTAND = [0, 0.18, 0.36, 0.52, 0.66, 0.8, 0.94, 1.08], STUFEN = [3.5, 2.2, 1.3], FUSS = 1405, SM = 69;
// Wie weit die Kamera mitgeflogen ist (Bildpunkte). Zuletzt eilt sie voraus und bleibt an der Ziellinie stehen
const HALT = RENNZIEL - 0.1, BREMST = 2 * (RENNZIEL + (VORN - 390) / TEMPO) - HALT, LINIE = TEMPO * RENNZIEL + VORN;
export const mitflug = T => { const vor = -80 + 140 * weich(8.4, 9.7, Math.min(T, BREMST)); if (T <= BREMST) return TEMPO * T + vor; const q = Math.min(T, HALT) - BREMST; return TEMPO * BREMST + vor + TEMPO * (q - q * q / (2 * (HALT - BREMST))); };
export function* rennFinale(m, w) {
  const g = new THREE.Group(), B = new Blick(), alle = m.ereignis.rennen ?? [], viele = alle.length > 8, p = V(0, 0, 0), a = V(0, 0, 0), q3 = new THREE.Quaternion();
  // In den Bahnen fliegen höchstens acht, Huhn und Wolfgang immer. Sind mehr dabei, fliegen die übrigen darunter im Verfolgerfeld vorbei, jede mit ihrem Namen
  const vorne = viele ? [...alle.filter(x => !x.wer).slice(0, 4), ...alle.filter(x => x.wer)].sort((x, y) => x.platz - y.platz) : alle, hinten = alle.filter(x => !vorne.includes(x)), [oben, unten] = viele ? [790, 1184] : [796, 1326], n = vorne.length, hoch = Math.min(178, (unten - oben) / n), rand = (unten - oben - hoch * n) / 2;
  const liste = []; for (const [i, x] of vorne.entries()) { if (!x.wer) { yield* planeRakete(x.rakete, x.teile, x.nr, x.farbe); yield; } const f = flieger(x, g); liste.push({ f, x, rang: i, zufall: los((x.nr ?? (x.wer === 'huhn' ? 3 : 8)) * 7 + 3), fertig: RENNZIEL + (RUECKSTAND[i] ?? 1.1) }); yield; }
  // Die Reihenfolge der Bahnen verrät nicht, wer gewinnt
  [...liste].sort((x, y) => x.zufall - y.zufall).forEach((s, i) => { s.y = oben + rand + (i + 0.5) * hoch; s.px = s.f.mass(Math.min(270, hoch * 2.5), hoch * (n > 5 ? 1.32 : n > 3 ? 1.1 : 0.96)) * (s.x.wer ? 1 : 1.16); s.halb = s.f.lang * s.px / 2; });
  const erde = strecke(g, B); yield;
  const strich = streifen(g, B), tore = [[3.3, 0xffc928], [6.1, 0x35d6ff]].map(([um, f]) => { const o = tor(f); g.add(o); return { o, um, x: 540 + TEMPO * um }; }), linie = modell('ziellinie', b => { b.matt(karo(3, 26, 1), t(Rohr(0.28, 0.28, 26.6, 8), 0xffc928, [-1.75, 0, 0]), t(Rohr(0.28, 0.28, 26.6, 8), 0xffc928, [1.75, 0, 0])); b.licht(t(Kugel(0.55, 1), 0xff5a4a, [-1.75, 13.5, 0]), t(Kugel(0.55, 1), 0xff5a4a, [1.75, 13.5, 0])); }), schild = schrift3d('ZIEL', { hoch: 1 }); g.add(linie, schild); yield;
  const klein = zugraketen(64, { matt: BUNTMATT, licht: BUNTHELL }), feld = hinten.slice(0, 64).map((x, i, l) => ({ x, i, ab: 0.5 + i * Math.min(0.24, 9.4 / l.length), b: namensbreite(x.name, x.vip) })), je = Math.min(0.24, 9.4 / Math.max(1, feld.length)), flott = Math.min(1250, Math.max(470, 460 / (je * 4))), BUNTE = [0xff4fb0, 0xffc928, 0xff7a2f, 0x7bff9a, 0x9b7bff, 0x35d6ff]; g.add(klein.g);
  // Treppchen
  const podest = new THREE.Group(), sieger = liste.slice(0, 3), med = sieger.map((_, i) => { const o = medaille(i); o.traverse(q => { q.castShadow = false; }); g.add(o); return o; }), volk = publikum(VOLK.length, BUNTMATT); podest.add(treppchen(STUFEN)); [1, 2, 3].forEach((z, i) => { const s = schrift3d(String(z), { hoch: 1.25, tief: 0.14, schichten: 4, oben: '#8a4be0', unten: '#4a1f96' }); s.position.set([0, -4, 4][i], STUFEN[i] * 0.5 + 0.1, 1.66); podest.add(s); }); g.add(podest, volk.g); yield;
  sieger.forEach((s, i) => { s.hoehe = [214, 176, 168][i]; s.px2 = Math.min(s.hoehe / (s.f.quer ? s.f.dick : s.f.lang), 215 / (s.f.quer ? s.f.lang : s.f.dick)); s.zx = 540 + [0, -4, 4][i] * SM; s.steht = FUSS - STUFEN[i] * SM - s.px2 * (s.f.quer ? s.f.dick : s.f.lang) / 2; s.dauert = 2.0 + i * 0.34; s.landet = s.fertig + s.dauert; });
  // Vorsprung einer Rakete gegenüber der Mitte des Feldes: Erst geht es hin und her, dann schiebt sich jede dorthin, wo sie ins Ziel kommt. Wer gewinnt, liegt lange eher hinten
  const lage = (s, T) => { const z = s.zufall * 40, wild = (n > 4 ? 120 : 150) * (0.6 * Math.sin(T * 0.95 + z) + 0.4 * Math.sin(T * 1.8 + z * 1.7)) + (n > 1 ? (s.rang / (n - 1) - 0.5) * 130 * weich(1.5, 5, T) : 0), ende = weich(7.8, RENNZIEL - 0.15, T); return misch(wild, VORN - TEMPO * (s.fertig - RENNZIEL), ende) - 900 * (1 - weich(0.1 + s.zufall * 0.3, 1.5 + s.zufall * 0.3, T)); };
  const wer = sieger[0], ALLE = RENNZIEL + (RUECKSTAND[n - 1] ?? 1.1), toene = partitur([[0.4, 'flotte', { staerke: 0.7 }], [1.6, 'flitzer', { staerke: 0.5 }], [3.3, 'flitzer', { staerke: 0.7, tempo: 1.1 }], [4.8, 'flitzer', { staerke: 0.4, tempo: 0.9 }], [6.1, 'flitzer', { staerke: 0.7, tempo: 1.2 }], [8.2, 'flitzer', { staerke: 0.45 }], [RENNZIEL, 'spannung', { staerke: 0.8 }], [RENNZIEL, 'fanfare'], [RENNZIEL + 0.05, 'knall1', { staerke: 0.5 }], ...sieger.map((s, i) => [s.landet, 'aufsetzen', { staerke: 1 - i * 0.2 }]), [wer.landet + 0.15, 'gabe_nett', { staerke: 0.8 }], [wer.landet + 0.9, 'knall3', { staerke: 0.4 }], [wer.landet + 1.5, 'kristall'], [wer.landet + 2.2, 'kristall']]); let ruck = 0, gewonnen = false;
  return { g, wo: 0, himmel: HIMMEL, akte: [[0.2, 'staunen'], [RENNZIEL, 'feier']], schritt(T, dt) {
    toene(T); ruck = Math.max(0, ruck - dt * 0.6); const C = mitflug(T), fahrt = klemm((mitflug(T + 0.05) - C) / (TEMPO * 0.05)); strich(C, fahrt * weich(0, 1, T)); erde(C); const X = x => x - C;
    for (const o of tore) { const x = X(o.x + 80); o.o.visible = x > -300 && x < 1400; if (!o.o.visible) continue; B.punkt(x, (oben + unten) / 2, B.weit - 2, p); o.o.position.copy(p); o.o.quaternion.copy(B.dreh); o.o.rotateY(1.25); o.o.scale.setScalar(B.mass((unten - oben) / 2 + 26, B.weit - 2)); if (!o.da && T > o.um) { o.da = true; ruck = 0.08; w.fx.schuss(B.punkt(x, (oben + unten) / 2, B.weit - 3), { farben: [0xfff3a0, 0xffffff, 0x9fe4ff], n: 70, tempo: 8, gross: 0.35, leben: 0.7, fall: 0 }); } }
    // Ziellinie: Sie steht am Ziel und versinkt, wenn alle hindurch sind
    const zx = 540 + LINIE - C, sinkt = weich(ALLE + 0.35, ALLE + 1.1, T); linie.visible = schild.visible = zx < 1300 && sinkt < 1; if (linie.visible) { lege(linie, B, zx, 1090 + sinkt * 900, B.weit + 1.5, 26.5, p); lege(schild, B, Math.min(zx, 900), 1330 + sinkt * 900, B.weit - 5, 78 * plopp((T - 10.5) / 0.4) + 0.01, p); }
    for (const s of liste) { const f = s.f, q = T - s.fertig; if (q < 0) { const x = 540 + TEMPO * T + lage(s, T) - C, v = lage(s, T + 0.05) - lage(s, T - 0.05); s.steig = (s.steig ?? 0) + (klemm(v * 0.012, -0.16, 0.16) - (s.steig ?? 0)) * Math.min(1, dt * 6); f.stell(B, T, x, s.y + Math.sin(T * 2.2 + s.zufall * 30) * Math.min(6, hoch * 0.05), B.weit - 2 + (s.rang % 3) * 0.3, s.px, RECHTS + s.steig * 0.5 + Math.sin(T * 1.7 + s.zufall * 20) * 0.03, { schub: 0.62 + 0.3 * klemm(v * 0.05 + 0.4), wild: 0.5 }); if (Math.random() < dt * 5) { B.punkt(x - s.halb - 26, s.y, B.weit - 2, a); w.fx.wirf(a, V(wuerfel(-5, -2), wuerfel(-0.4, 0.4), 0), { farbe: wahl(FEUER), leben: 0.4, gross: 0.26 }); } continue; }
      if (!s.durch) { s.durch = true; B.punkt(ZIEL, s.y, B.weit - 3, a); w.fx.schuss(a, { farben: s.rang ? [0xffffff, 0x9fe4ff] : GOLD, n: s.rang ? 26 : 160, tempo: s.rang ? 4 : 10, gross: 0.36, leben: 0.9, fall: 1 }); if (s.rang) hoer('plink', { staerke: 0.6, tempo: LEITER[Math.max(0, 5 - s.rang)] }); }
      if (s.rang > 2) { const x = ZIEL + TEMPO * q + 700 * q * q; f.stell(B, T, x, s.y, B.weit - 2, s.px, RECHTS, { schub: 1 }); f.o.visible = x < 1500; continue; }
      // Die ersten drei ziehen hinter dem Ziel nach oben, kommen im Bogen zurück und landen auf dem Treppchen
      const i = s.rang, u = klemm(q / s.dauert), y3 = s.steht - 150, k = klemm(u / 0.8), h = 1 - k, bx = z => { const e = 1 - z; return e * e * e * ZIEL + 3 * e * e * z * (ZIEL + TEMPO * s.dauert * 0.27) + 3 * e * z * z * (s.zx + 380) + z * z * z * s.zx; }, by = z => { const e = 1 - z; return e * e * e * s.y + 3 * e * e * z * s.y + 3 * e * z * z * (y3 - 190) + z * z * z * y3; }; let x = bx(k), y = by(k), d = wohin(bx(Math.min(1, k + 0.02)) - bx(k - 0.02), by(Math.min(1, k + 0.02)) - by(k - 0.02)); if (d < RECHTS - 0.6) d += 2 * PI; d = misch(d, 0, weich(0.55, 0.98, k)); if (u > 0.8) { const e = (u - 0.8) / 0.2; y = misch(y3, s.steht, 1 - (1 - e) ** 2); x = s.zx; d = 0; }
      const da = T - s.landet, huepf = da > 0 && !i ? Math.abs(Math.sin(da * 4.6)) * 34 * Math.exp(-da * 0.5) : da > 0 ? Math.abs(Math.sin(da * 4 + i)) * 12 * Math.exp(-da * 0.4) : 0; f.stell(B, T, x, y - huepf, misch(B.weit - 2, B.weit - 1, u), misch(s.px, s.px2, weich(0.2, 0.9, u)), d + (da > 0 ? Math.sin(da * 5 + i) * 0.05 * Math.exp(-da * 0.3) : 0), { schub: da > 0 ? 0 : u > 0.8 ? 0.5 : 0.9, wild: da > 0 && !i ? 0.6 : 0, zu: da > 0 && !i });
      const mg = plopp((da - 0.35) / 0.4); med[i].visible = da > 0.35; if (med[i].visible) { lege(med[i], B, s.zx + (i ? 70 : -86), s.steht + s.hoehe * 0.3 - huepf, B.weit - 4, 30 * Math.max(0.01, mg), p); med[i].quaternion.copy(gedreht(B, Math.sin(T * 2.2 + i) * 0.13, q3)); }
      if (da > 0 && !s.unten) { s.unten = true; B.punkt(s.zx, s.steht + s.hoehe / 2, B.weit - 3, a); for (let j = 0; j < 9; j++) w.b.st.wirf(a, V(wuerfel(-3, 3), wuerfel(0, 1), wuerfel(-0.5, 1)), { g: wuerfel(0.25, 0.5), leben: wuerfel(0.4, 0.8), fall: -0.5, farbe: 0xf4f0ff, dreh: 2 }); if (!i) { konfetti(w, B.punkt(230, 780, B.weit - 3), 60, GOLD); konfetti(w, B.punkt(850, 780, B.weit - 3), 60, GOLD); } else konfetti(w, a, 22); } }
    for (const o of med) if (T < wer.landet) o.visible = false;
    // Verfolgerfeld: vier Reihen unter den Bahnen
    let k = 0; for (const s of feld) { const x = -340 + (T - s.ab) * flott; s.X = x; s.Y = 1218 + (s.i % 4) * 45 + Math.sin(T * 3 + s.i) * 2; s.da = T > s.ab && x < 1500; if (!s.da) continue; B.punkt(x, s.Y, B.weit - 2.5, p); klein.stell(k++, p, gedreht(B, RECHTS + Math.sin(T * 5 + s.i) * 0.05, q3), B.mass(38, B.weit - 2.5), BUNTE[s.i % 6]); } klein.fertig(k);
    const kommt = weich(ALLE - 0.35, ALLE + 0.55, T); podest.visible = kommt > 0; if (podest.visible) lege(podest, B, 540, misch(2000, FUSS, kommt), B.weit, SM, p);
    if (T >= RENNZIEL && !gewonnen) { gewonnen = true; ruck = 0.3; konfetti(w, B.punkt(ZIEL, 800, B.weit - 3), 60); konfetti(w, B.punkt(ZIEL, 1240, B.weit - 3), 40); } w.blitz.stark(gewonnen ? Math.exp(-(T - RENNZIEL) * 6) * 0.3 : 0);
    if (T > wer.landet && T < wer.landet + 4) { w.regen = (w.regen ?? 0) + dt * 16; while (w.regen > 1) { w.regen--; w.kf.wirf(B.punkt(wuerfel(60, 1020), 640, B.weit - wuerfel(0, 4)), V(wuerfel(-0.8, 0.8), wuerfel(-3, -1.4), 0), { g: wuerfel(0.9, 1.7), leben: 3.4, fall: 0.7, farbe: wahl([...GOLD, KRISTALL[0]]), dreh: 5 }); } }
    const laut = T > RENNZIEL ? Math.exp(-(T - RENNZIEL) * 0.12) : 0; VOLK.forEach(([x, y, gr, s], i) => { const auf2 = weich(ALLE + 0.2 + s * 0.5, ALLE + 1.1 + s * 0.5, T); B.punkt(x, misch(2050, y, auf2) - Math.abs(Math.sin(T * (4 + s) + s * 9)) * (10 + 40 * laut), B.weit - 6, a); volk.stell(i, a, q3.setFromEuler(EULER.set(0.12, PI + (540 - x) * 0.0006, Math.sin(T * 3 + s * 7) * 0.1)).premultiply(B.dreh), B.mass(gr, B.weit - 6)); }); volk.fertig(T > ALLE ? VOLK.length : 0);
    B.kamera(w, T, ruck * 0.5);
  }, schilder(T) {
    const l = []; for (const s of liste) { const f = s.f, q = T - s.fertig; if (T < 0.7 || (q > 0 && s.rang > 2 && f.X > 1010)) continue;
      if (T > s.landet) { const siege = s.x.siege ?? 0; l.push({ nr: f.key, name: f.name, stufe: s.x.stufe ?? '', ohne: !s.x.stufe, gruppe: s.rang ? 4 : 3, haupt: !s.rang, vip: s.x.vip, tat: s.rang ? `Platz ${s.rang + 1}` : T < s.landet + 2.6 || !siege ? 'gewinnt das Rennen' : siege === 1 ? 'der erste Sieg' : `schon ${siege} Siege`, p: B.punkt(s.zx, s.steht - s.hoehe / 2 - 22, B.weit - 3) }); continue; }
      // Hinter dem Ziel wandert das Schild von hinter der Rakete über sie
      if (q > 0 && s.rang < 3) { const u = weich(0.05, 0.75, q); l.push(f.schild(B, klemm(misch(f.X - s.halb - 26 - f.breit / 2, f.X, u), 64 + f.breit / 2, 1016 - f.breit / 2), Math.max(790, misch(f.Y, f.Y - s.hoehe * 0.5 - 34, u)))); continue; }
      // Der Name fliegt hinter seiner Rakete her. Ist links kein Platz mehr, rückt er vor ihre Nase
      const platz = f.X - s.halb - 26 - f.breit; s.nase = platz < 30 || (s.nase && platz < 150); f.vorn += ((s.nase ? 1 : 0) - f.vorn) * 0.12; l.push(f.schild(B, misch(f.X - s.halb - 26 - f.breit / 2, f.X + s.halb + 18 + f.breit / 2, f.vorn), s.y)); }
    for (const s of feld) if (s.da && s.X - 60 - s.b > 40 && s.X < 1060) l.push({ nr: 'r' + s.x.nr, name: s.x.name, stufe: '', mit: true, gruppe: 5, vip: s.x.vip, tat: '', p: B.punkt(s.X - 58 - s.b / 2, s.Y + 21, B.weit - 6) }); return l;
  } };
}
const EULER = new THREE.Euler(), VOLK = [[70, 1560, 40], [225, 1530, 42], [385, 1555, 40], [545, 1530, 42], [705, 1555, 40], [860, 1530, 42], [1015, 1560, 40], [-10, 1690, 52], [160, 1680, 54], [345, 1700, 52], [535, 1680, 54], [725, 1700, 52], [915, 1680, 54], [1085, 1700, 52]].map((x, i) => [...x, los(i + 4)]);
