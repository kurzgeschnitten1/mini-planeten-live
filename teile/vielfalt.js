// Nichts doppelt: In vier Stunden laufen über tausend Szenen. Aus der laufenden Nummer einer Szene (m.lauf, sie zählt im Dienst) entstehen hier ihr Himmel, ihr Licht und ihre Kamera.
// Gerechnet wird mit Goldenen-Schnitt-Folgen: Die springen nie im Kreis, und zwei aufeinanderfolgende Nummern liegen immer weit auseinander. Dieselbe Nummer ergibt überall dasselbe Bild (TikTok und Streamlay).
// Reine Rechnung ohne three: Auch Tests und der Dienst können es lesen
const klemm = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), misch = (a, b, q) => a + (b - a) * q;
const SCHRITT = [0.6180339887, 0.7548776662, 0.5698402910, 0.8191725134, 0.6710436067, 0.5497004779, 0.7244919590, 0.4503599627, 0.8566748839, 0.3819660113, 0.2763932023, 0.9159301543];
// n: Nummer, k: welche Eigenschaft. Ergebnis: 0 bis 1
export const wert = (n, k = 0) => { const x = 0.137 + k * 0.3719 + (n + 1) * SCHRITT[k % SCHRITT.length]; return x - Math.floor(x); };
export const um = (n, k, weit) => (wert(n, k) * 2 - 1) * weit;
// Zwei Farben mischen, als Zahl
export const farbmix = (a, b, q) => [16, 8, 0].reduce((s, r) => s | Math.round(misch(a >> r & 255, b >> r & 255, q)) << r, 0);

// [Milchstraße, Nebel, Glut]: gedeckte Töne echter Himmelsaufnahmen. Der Grund bleibt immer fast schwarz (grundlagen.js)
const NEBEL = [[0x2a2f6a, 0x4a3a78, 0xc98a5a], [0x3a2a5a, 0x6a3a5a, 0xe08a5a], [0x1f3a4a, 0x2a5a5e, 0xd8b070], [0x2a2a3a, 0x5a4a4a, 0xd8cfc0], [0x3a2a3a, 0x7a3a3a, 0xf0a060], [0x1a2a4a, 0x3a4a7a, 0x9ac0d8], [0x2a3a3a, 0x3a5a4a, 0xa8d0a0], [0x3a2a1f, 0x7a4f2f, 0xffc070], [0x2a1f4a, 0x5a2f6a, 0xd070a0], [0x1f2a3a, 0x2f4a5a, 0xe8e0d0], [0x3a1f2a, 0x6a2a3a, 0xff7a4a], [0x2f2f4a, 0x4a4a6a, 0xb8a8e0], [0x1f2f2f, 0x4a5a3a, 0xf0d080]];
// Was am Himmel steht, nie ein fremder kleiner Planet (Regel 97). 0: nur Sterne und Nebel. Die Reihe ist so lang und so gemischt, dass dieselbe Kulisse frühestens nach vier anderen Szenen wiederkommt, und dann an anderer Stelle, anders groß, gedreht und gefärbt
export const KULISSEN = ['leer', 'Sonne', 'Galaxie', 'Planetenrand', 'Ringe', 'Nebelwand', 'Doppelsonne', 'Sternhaufen', 'Gesteinsgürtel', 'Schwarzes Loch', 'Ringnebel', 'Sternenrest', 'Komet'];
const REIHE = [3, 2, 0, 5, 1, 8, 10, 4, 0, 7, 6, 2, 11, 3, 0, 9, 5, 12, 1, 0, 4, 10, 8, 6, 2, 0, 7, 3, 11, 5, 9, 0, 1, 12, 4, 8, 0, 10, 6];
const WARM = [0xffd9a0, 0xffb070, 0xfff0d8, 0xe8a888, 0xf0c890, 0xffe8c0], KALT = [0xa8c8e8, 0xc8d8f0, 0x90b8c8, 0xb8b0e0, 0xd0e0e0, 0x88a8b8];
export function himmelVon(n, eigen = null) {
  const a = NEBEL[Math.floor(wert(n, 0) * NEBEL.length)], b = NEBEL[Math.floor(wert(n, 1) * NEBEL.length)], q = wert(n, 2) * 0.6, f = a.map((x, i) => farbmix(x, b[i], q)), art = REIHE[((n % REIHE.length) + REIHE.length + Math.floor(n / REIHE.length) * 17) % REIHE.length];
  const links = wert(n, 3) < 0.5, warm = WARM[Math.floor(wert(n, 4) * WARM.length)], kalt = KALT[Math.floor(wert(n, 5) * KALT.length)];
  return { farben: eigen ? [...eigen.slice(0, 3).map((x, i) => farbmix(x, f[i], 0.42)), klemm((eigen[3] ?? 0.6) + um(n, 6, 0.16), 0.1, 0.9), klemm((eigen[4] ?? 0.6) + um(n, 7, 0.14), 0.3, 0.92)] : [...f, 0.12 + 0.76 * wert(n, 6), 0.4 + 0.5 * wert(n, 7)],
    // Milchstraße: [Neigung, Höhe, wie fein die Wolken sind, wie hell]
    band: [um(n, 8, 1.15), 0.3 + 0.75 * wert(n, 9), 0.75 + 0.6 * wert(n, 10), 0.55 + 0.75 * wert(n, 11)],
    kulisse: { art, x: links ? 0.1 + 0.24 * wert(n, 9) : 0.9 - 0.24 * wert(n, 9), y: 0.9 + 0.24 * wert(n, 10), gross: 0.72 + 0.62 * wert(n, 2), dreh: um(n, 11, Math.PI), a: warm, b: kalt, hell: 0.72 + 0.28 * wert(n, 8), saat: wert(n, 7), links } };
}
// Aus einer der geprüften Kamerafahrten (fahrt.js) wird jedes Mal eine etwas andere: weiter oder enger geschwenkt, höher oder tiefer, anders gehalten, andere Linse, mal früher, mal später. Die ersten laufen genau so, wie sie dort stehen
export function fahrtVon(liste, nr) {
  const f = liste[((nr % liste.length) + liste.length) % liste.length]; if (nr < liste.length) return f; const s = 0.8 + 0.36 * wert(nr, 0), g = um(nr, 1, 0.05), h = um(nr, 2, 0.045), r = wert(nr, 3) < 0.5 ? -1 : 1, l = um(nr, 4, 2.2), w = 1 + 0.03 * wert(nr, 5);
  return { ...f, gier: f.gier.map(x => klemm(x * s + g, Math.min(-0.66, ...f.gier), Math.max(0.08, ...f.gier))), nick: f.nick.map(x => klemm(x * s + h, -0.22, 0.44)), weit: f.weit.map(x => x * w), roll: f.roll.map(x => x * r * (0.7 + 0.6 * wert(nr, 6))), linse: f.linse.map(x => klemm(x + l, 23, 41)), hand: f.hand * (0.75 + 0.5 * wert(nr, 7)), ...(f.nah ? { nah: f.nah * (0.82 + 0.22 * wert(nr, 8)) } : {}) };
}
// Woher die Kamera kommt, wie sie von einem zum anderen fliegt, auf welchem Weg eine Rakete reist: aus einer Liste geprüfter Wege, jeder Wert um bis zu anteil verändert. fest: So viele Werte am Ende bleiben, wie sie sind
export const wegVon = (liste, nr, anteil = 0.2, fest = 0) => { const a = liste[((nr % liste.length) + liste.length) % liste.length]; return nr < liste.length ? a : a.map((x, i) => i >= a.length - fest ? x : x * (1 + um(nr, 2 + i, anteil))); };
// Sonnenstand und Farbe: tief und warm wie am Abend, hoch und weiß wie am Mittag, dazwischen alles. Die Kante leuchtet von hinten in der Gegenfarbe. von links oder rechts, passend zu einer Sonne am Himmel. Steht ein naher Planet am Bildrand, scheint sie von der anderen Seite, sonst sähe man nur seine Nacht
const KANTEN = [0x6f9fe8, 0xffa46a, 0x4fd0b4, 0x8a80e0, 0xe0885f, 0x5fb0e8, 0xd8b878, 0xb878c8];
export function lichtVon(n) {
  const k = himmelVon(n).kulisse, hoch = wert(n, 3) ** 1.25, seite = ([1, 6].includes(k.art) ? (k.links ? -1 : 1) : [3, 4].includes(k.art) ? (k.links ? 1 : -1) : wert(n, 5) < 0.5 ? -1 : 1), gier = 0.42 + 0.72 * wert(n, 6), nick = 0.3 + 0.72 * hoch;
  return { von: [seite * Math.sin(gier) * Math.cos(nick), Math.sin(nick), Math.cos(gier) * Math.cos(nick)], farbe: farbmix(farbmix(0xffb47a, 0xfff4e6, klemm(hoch * 1.9)), 0xdce8ff, klemm(hoch * 1.6 - 0.75) * wert(n, 4)), haupt: 5.3 - 0.9 * hoch, rund: 0.54 + 0.08 * wert(n, 7), kante: KANTEN[Math.floor(wert(n, 8) * KANTEN.length)], rand: 2.8 + 1.2 * wert(n, 9) };
}
