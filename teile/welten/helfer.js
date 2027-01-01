// Gemeinsames Werkzeug für Reisewelten: Ströme, Dinge, die darauf treiben, Figuren, die zur Kamera schauen, Funkelsterne
import { THREE, V, t, Dreiecke, Kegel, PI } from '../bausteine.js';
import { klemm } from '../huhn.js';
import { richtung } from '../bausatz.js';
import { KUEKEN, NACHT, mal, punkt, scheibe } from '../figuren.js';
import { feld, los, umlauf } from '../zutaten.js';

const R = 3;
export const ring = (r, d, f, ort = [0, 0, 0], dreh = [0, 0, 0], n = 16, k = 4, bogen = 6.2832) => t(new THREE.TorusGeometry(r, d, k, n, bogen), f, ort, dreh);
// Ein Strom aus Stützpunkten: [Länge, Breite, Halbmesser, halbe Breite] am Boden, [x, y, z, halbe Breite, 1] im freien Fall. Gibt ein Band und lässt Dinge darauf treiben
export const strom = (punkte, n = 60) => {
  const P = punkte.map(p => p[4] ? V(p[0], p[1], p[2]) : richtung(p).multiplyScalar(p[2])), k = new THREE.CatmullRomCurve3(P), L = P.length - 1, fein = [], VORN = V(0.1, 0.05, 1).normalize();
  const roh = u => { const f = Math.min(L - 1e-6, u * L), j = Math.floor(f), g = f - j, q = g * g * (3 - 2 * g), A = punkte[j], B = punkte[j + 1], frei = (A[4] ?? 0) * (1 - q) + (B[4] ?? 0) * q, p = k.getPoint(u); if (frei < 1) p.lerp(p.clone().setLength(P[j].length() * (1 - g) + P[j + 1].length() * g), 1 - frei); return { p, b: A[3] * (1 - q) + B[3] * q, frei }; };
  let weg = 0; for (let i = 0; i <= 300; i++) { const x = roh(i / 300); if (i) weg += x.p.distanceTo(fein[i - 1].p); x.weg = weg; fein.push(x); }
  const S = []; for (let i = 0, j = 0; i <= n; i++) { while (j < 299 && fein[j + 1].weg < weg * i / n) j++; S.push(fein[j + (i === n ? 1 : 0)]); }
  S.forEach((x, i) => { x.vor = S[Math.min(n, i + 1)].p.clone().sub(S[Math.max(0, i - 1)].p).normalize(); x.auf = x.p.clone().normalize().lerp(VORN, x.frei).normalize(); x.quer = V(0, 0, 0).crossVectors(x.auf, x.vor).normalize(); x.auf.crossVectors(x.vor, x.quer).normalize(); });
  const ort = (x, v, hoch) => { const p = x.p.clone().addScaledVector(x.quer, v * x.b); return x.frei < 1 ? p.lerp(p.clone().setLength(x.p.length()), 1 - x.frei).addScaledVector(x.auf, hoch) : p.addScaledVector(x.auf, hoch); }, m4 = new THREE.Matrix4(), q1 = V(0, 0, 0), q2 = V(0, 0, 0);
  return { S, weg,
    // Band über den ganzen Weg oder ein Stück davon, m Streifen breit, farbe(Streifen, Reihe). Mit fransen endet es in Zacken
    band: (gross, hoch, farbe, { m = 4, von = 0, bis = n, fransen = 0 } = {}) => { const l = [], f = [], p = (i, j) => { const o = ort(S[i], (j / m * 2 - 1) * gross, hoch); if (fransen && i === bis) o.addScaledVector(S[i].vor, fransen * (j % 2 ? 1 : 0) * (0.6 + 0.8 * los(j))); return o.toArray(); }; for (let i = von; i < bis; i++) for (let j = 0; j < m; j++) { const A = p(i, j), B = p(i, j + 1), C = p(i + 1, j + 1), D = p(i + 1, j); l.push([A, D, B], [B, D, C]); f.push([j, i], [j, i]); } let z = -1; return t(Dreiecke(l), () => farbe(...f[++z])); },
    // Etwas an die Stelle u (0 bis 1) setzen, seite -1 bis 1, die Nase (+z) stromab
    stell: (o, u, seite = 0, hoch = 0.02) => { const f = klemm(u) * n, i = Math.min(n - 1, Math.floor(f)), g = f - i, A = S[i], B = S[i + 1]; o.position.copy(ort(A, seite, hoch)).lerp(ort(B, seite, hoch), g); m4.makeBasis(q1.copy(A.quer).lerp(B.quer, g).normalize(), q2.copy(A.auf).lerp(B.auf, g).normalize(), V(0, 0, 0).crossVectors(q1, q2)); o.quaternion.setFromRotationMatrix(m4); },
    // Wie nah eine Richtung am Strom liegt: 0 in der Mitte, 1 am Ufer
    nah: v => { let d = 9; for (let i = 0; i <= n; i += 2) if (S[i].frei < 0.5) d = Math.min(d, v.angleTo(S[i].p) * R / S[i].b); return d; } };
};
// Heller Strich, der auf dem Strom treibt: spitz an beiden Enden, liegt flach in x/z
export const strich = (l, b, f) => t(Dreiecke([[[0, 0, -l / 2], [b / 2, 0, -l * 0.1], [-b / 2, 0, -l * 0.1]], [[-b / 2, 0, -l * 0.1], [b / 2, 0, -l * 0.1], [0, 0, l / 2]]]), f);
export const treibt = (w, F, n, form, v, { hoch = 0.02, weit = 0.7, ab = 0, dreht = 0 } = {}) => { for (let i = 0; i < n; i++) { const s = (los(i * 3 + n) * 2 - 1) * weit; w.frei(c => form(c, i), (o, T) => { const u = umlauf(T, v, i / n + ab); F.stell(o, u, s, hoch); if (dreht) o.rotateY(T * dreht + i); o.scale.setScalar(Math.max(0.001, Math.min(1, u * 14, (1 - u) * 14))); }); } };
// Etwas so auf die Kugel stellen, dass es die Kamera ansieht: am Rand steht es ab wie ein Baum, vorn in der Mitte fast aufrecht. s: wie steil es mindestens aus dem Boden ragt
// auf: 0 bis 1, richtet Hohes am Rand auf, damit es im Bild bleibt
const achsen = (n, s, auf) => { const y = V(n.x, n.y + 2 * n.z, 0).normalize(); if (auf) y.lerp(V(0, 1, 0), auf).normalize(); const d = y.dot(n); if (d < s) y.addScaledVector(n, -d).normalize().multiplyScalar(Math.sqrt(1 - s * s)).addScaledVector(n, s); const z = V(0, 0, 1).addScaledVector(y, -y.z).normalize(); return new THREE.Matrix4().makeBasis(V(0, 0, 0).crossVectors(y, z), y, z); };
export const stand = (l, b, gross = 1, hoch = 0, s = 0.45, dreh = 0, auf = 0) => { const n = richtung([l, b]); return achsen(n, s, auf).setPosition(n.multiplyScalar(R - 0.02 + hoch)).multiply(new THREE.Matrix4().makeRotationY(dreh)).scale(V(gross, gross, gross)); };
// Dasselbe für etwas, das sich bewegt: richtet es dort auf, wo es gerade ist
export const aufrecht = (o, s = 0.45, dreh = 0, auf = 0) => { o.quaternion.setFromRotationMatrix(achsen(o.position.clone().normalize(), s, auf)); if (dreh) o.rotateY(dreh); };
export const stelle = (teile, ...o) => { const m = stand(...o); return [teile].flat(9).map(g => g.clone().applyMatrix4(m)); }, steht = (w, bau, ...o) => { const m = stand(...o); w.frei(bau, x => { m.decompose(x.position, x.quaternion, x.scale); }); };
// Funkelstern mit vier Spitzen, geht kurz an und wieder aus
export const FUNKEL = feld(mal(8, i => { const a = i * PI / 4, r = i % 2 ? 0.17 : 1; return [[Math.sin(a) * r, Math.cos(a) * r]]; }));
export const funkelt = (b, orte, f = 0xffffff, v = 0.42) => orte.forEach(([x, y, z, g], i) => b(c => c.licht(t(FUNKEL, f), t(FUNKEL, f, [0, 0, 0.004], [0, 0, PI / 4], [0.45, 0.45, 1])), (o, T) => { const u = umlauf(T, v, i * 0.37); o.position.set(x, y, z); o.scale.setScalar(Math.max(0.001, g * Math.sin(Math.min(1, u * 2.2) * PI) ** 2)); o.rotation.z = u * 1.3; }));
// Weicher Lichtschein um eine Lampe, für schein(…): innen farbig, zum Rand hin nichts
export const schimmer = (r, farbe, ort = [0, 0, 0], n = 20) => { const g = t(new THREE.CircleGeometry(r, n), farbe), p = g.attributes.position, c = g.attributes.color; for (let i = 0; i < p.count; i++) if (Math.hypot(p.getX(i), p.getY(i)) > r * 0.5) c.setXYZ(i, 0, 0, 0); return g.translate(...ort); };
// Fundstück, das zu groß geraten ist, auf die richtige Größe bringen
export const passt = (gross, hoch, bau) => b => b.dreht(bau, [0, hoch, 0], o => { o.scale.setScalar(gross); });
// Drehkörper aus freien Punkten: form(Profilpunkt, Winkel, Reihe, Spalte) gibt die Ecke
export const drehe = (profil, n, farbe, form = ([r, y], a) => [Math.cos(a) * r, y, Math.sin(a) * r]) => { const l = [], p = (j, k) => form(profil[j], k % n / n * 6.2832, j, k % n); for (let j = 0; j < profil.length - 1; j++) for (let k = 0; k < n; k++) { const A = p(j, k), B = p(j, k + 1), C = p(j + 1, k + 1), D = p(j + 1, k); if (profil[j][0] > 0.001) l.push([A, D, B]); if (profil[j + 1][0] > 0.001) l.push([B, D, C]); } return t(Dreiecke(l), farbe); };
// Weiße Kulleraugen mit Pupille, Blick zur Seite (seit) oder nach oben (hoch), das rechte Auge darf größer sein (zweit)
export const kuller = (x, y, z, r, { hoch = 0, seit = 0, f = NACHT, zweit = 1 } = {}) => [-1, 1].flatMap(q => { const g = q > 0 ? zweit : 1; return [t(scheibe(r * g, 10), 0xffffff, [q * x, y, z], [-0.08, q * 0.3, 0], [1, 1.12, 1]), t(scheibe(r * 0.52 * g, 8), f, [q * x + seit * r, y + hoch * r, z + 0.016], [-0.08, q * 0.3, 0], [1, 1.12, 1])]; });
// Geschlossene Augen: schlafend nach unten gebogen, lachend nach oben
export const zu = (x, y, z, r, f = NACHT, schlaf = true) => [-1, 1].map(q => t(new THREE.TorusGeometry(r, r * 0.26, 4, 7, PI), f, [q * x, y, z], [-0.1, q * 0.3, schlaf ? PI : 0]));
// Kleines Küken mit Augen, 1,1 hoch, und seine Flügel
export const kueken = (f = KUEKEN, wach = true) => [...punkt(f), ...(wach ? [-1, 1].map(q => t(scheibe(0.055, 7), NACHT, [q * 0.17, 0.72, 0.335], [-0.1, q * 0.4, 0])) : zu(0.17, 0.74, 0.35, 0.06))], fluegel = (f = 0xffc21f) => [-1, 1].map(q => t(Kegel(0.12, 0.4, 3), f, [q * 0.4, 0.55, 0.04], [0, 0, q * 0.6]));
// Stern: als Fläche oder mit Körper
export const sternform = (r, innen = 0.46, n = 5) => feld(mal(n * 2, i => { const a = i * PI / n, q = i % 2 ? r * innen : r; return [[Math.sin(a) * q, Math.cos(a) * q]]; }));
export const stern = (r, f, d = 0.06, innen = 0.46) => [t(sternform(r, innen), f, [0, 0, d / 2]), t(sternform(r, innen), f, [0, 0, -d / 2], [0, PI, 0]), ...mal(10, i => { const p = k => { const a = k * PI / 5, q = k % 2 ? r * innen : r; return [Math.sin(a) * q, Math.cos(a) * q]; }, [a, b] = p(i), [c, e] = p(i + 1); return t(Dreiecke([[[a, b, d / 2], [a, b, -d / 2], [c, e, d / 2]], [[c, e, d / 2], [a, b, -d / 2], [c, e, -d / 2]]]), f); })];
