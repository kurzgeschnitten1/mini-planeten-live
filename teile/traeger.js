// Die Träger rund um den Planeten, ab Zeitalter 8: Ring, Mond, Inseln, Krone, Zwilling, Wolken, Räder, Schweif, Umlaufbahnen, Nebel und Sternenspirale.
// Ring und Mond bleiben für immer, von den übrigen ist nur der neueste zu sehen und was ein gezeigter Bau braucht (schaufenster.js). Auf ihnen stehen die Bauten (AUSSEN in aussen.js), darum bewegen sie sich nur, wo nichts darauf steht.
import { THREE, z, neueSaat, PI, t, Kugel, bewege, auf, baumA, baumB, palme, blume, ring } from './bausteine.js';
import { Vorrat, fuege, netzAus, richtung } from './bausatz.js';
import { am, scheinbild } from './grundlagen.js';
import { ALTER, KRONE, insel, kleinePlanetform, krater, woelkchen, zahnrad } from './boden.js';
import { KRONE_ORT, MOND, RINGNEIG, TRAEGER, ZWILLING } from './aussen.js';

const vorrat = new Vorrat(60), geo = (k, bau) => vorrat.hole(k, () => fuege(bau())), klar = (f, d) => new THREE.MeshBasicMaterial({ color: f, transparent: true, opacity: d, side: THREE.DoubleSide, depthWrite: false });
// Sterne als runde, weiche Lichtpunkte. Die Größe gilt am Planeten und schrumpft mit ihm, sonst wären sie in der Übersicht riesig
const punkte = new Map(), punktstoff = d => { let m = punkte.get(d); if (!m) { m = new THREE.PointsMaterial({ size: d, map: scheinbild(), vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('gl_PointSize = size;', 'gl_PointSize = size * length( modelMatrix[ 0 ].xyz );'); }; m.customProgramCacheKey = () => 'sternpunkte'; punkte.set(d, m); } return m; };
// Für das Vorwärmen beim Laden: ein einzelner solcher Stern
export const sternprobe = () => new THREE.Points(wolke('probe', 1, () => [0, 0, 0, 0xffffff, 1]), punktstoff(0.24));
const wolke = (k, n, ort) => vorrat.hole(k, () => { neueSaat(4); const p = new Float32Array(n * 3), f = new Float32Array(n * 3), c = new THREE.Color(); for (let i = 0; i < n; i++) { const [x, y, w, farbe, hell] = ort(i); p.set([x, y, w], i * 3); c.set(farbe).multiplyScalar(hell).toArray(f, i * 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(f, 3)); return g; });
// Weicher Farbfleck am Himmel hinter dem Planeten
const flecken = new Map(); function fleck(f, g, x, y, w, d = 0.8) { let b = flecken.get(f); if (!b && typeof document === 'object') { const c = document.createElement('canvas'); c.width = c.height = 128; const m = c.getContext('2d'), q = m.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, f + 'ff'); q.addColorStop(0.45, f + '88'); q.addColorStop(1, f + '00'); m.fillStyle = q; m.fillRect(0, 0, 128, 128); flecken.set(f, b = new THREE.CanvasTexture(c)); } const o = new THREE.Mesh(new THREE.PlaneGeometry(g, g), new THREE.MeshBasicMaterial({ map: b, transparent: true, opacity: d, depthWrite: false })); o.position.set(x, y, w); return o; }

const BAUE = {
  ring(g, l) { neueSaat(5); const o = ring([[13.0, 13.9, 0xd8c4a2, 0.95], [14.0, 15.3, 0x94826c, 0.95], [15.45, 16.2, 0x8fb2c4, 0.9]], 70); const q = new THREE.Group(); q.rotation.set(...RINGNEIG); o.scale.setScalar(0.3); q.add(o); g.add(q); l.push(T => { o.rotation.y = T * 0.1; }); },      // Die Neigung steckt in der äußeren Gruppe, sonst eiert der Ring
  mond(g) { const m = netzAus(geo('mond', () => [t(Kugel(0.985, 4), 0xd9d3c4, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0.06), ...[[6, -4, 0.62], [50, 22, 0.3], [-52, -8, 0.36], [26, -50, 0.3], [-150, 20, 0.5], [120, -10, 0.5]].flatMap(([l, b, s]) => auf(krater, richtung([l, b]), 0.97, s))]), 'matt'); am(m, MOND.ort, [0, 0, 0], MOND.r); g.add(m); },
  // Kleine Inseln, auf denen noch niemand baut. Die vier Bauten bringen ihre eigene mit
  inseln(g, l) { for (const [i, [x, y, w, d, s, f]] of [[-5.25, 3.25, -0.9, 0.4, 0.5, baumA], [-3.65, 5.15, -1.8, -0.4, 0.46, baumB]].entries()) { const o = netzAus(geo('insel' + i, () => insel(f)), 'matt'); am(o, [x, y, w], [0, d, 0], s); g.add(o); l.push(T => { o.position.y = y + Math.sin(T * 0.9 + i * 2) * 0.1; }); } },
  krone(g, l) { const { ort: [x, y, w], gross } = KRONE_ORT, k = netzAus(geo('krone', () => KRONE), 'glanz'); am(k, [x, y, w], [0.1, 0, 0], gross); g.add(k); },
  zwilling(g) { const o = netzAus(geo('zwilling', () => kleinePlanetform([0x2f5f7a, 0xd8b888, 0xb0643c, 0x84442c], [baumB, palme, blume(0xffffff)], 16, 0.46, -0.4)), 'matt'); am(o, ZWILLING.ort, [0, 0, 0], ZWILLING.r / 3); g.add(o); },
  // Kleine Wolken unter dem Ring, sie ziehen im Kreis
  wolken(g, l) { const q = new THREE.Group(), m = netzAus(geo('wolken', () => { const a = []; for (let i = 0; i < 9; i++) { const w = i / 9 * 6.283 + 0.3; a.push(...bewege(woelkchen, [Math.cos(w) * 4.5, [0, 0.12, -0.08][i % 3], Math.sin(w) * 4.5], [0, -w, 0], [0.62, 0.46, 0.54][i % 3])); } return a; }), 'matt'); q.add(m); q.rotation.set(...RINGNEIG); q.position.y = -0.45; q.userData.vorbei = true; g.add(q); l.push(T => { m.rotation.y = -T * 0.08; }); },
  raeder(g, l) { const q = new THREE.Group(); q.userData.vorbei = true; g.add(q); for (const [i, [r, f, n, x, y, w, d]] of [[0.56, 0x6f8f96, 12, -3.1, -3.1, -1.2, 1], [0.38, 0xe0e6f5, 10, -4.0, -2.69, -1.3, -1.45], [0.27, 0xb07c3e, 8, -3.46, -2.24, -1.15, 2]].entries()) { const o = netzAus(geo('rad' + i, () => zahnrad(r, f, n, 0.22)), 'glanz'); am(o, [x, y, w], [-0.2, 0.15, 0]); q.add(o); l.push(T => { o.rotation.z = T * 0.6 * d; }); } },
  // Der Planet wird selbst zum Kometen: Hinter ihm glitzert eine Spur aus Eis
  schweif(g, l) { const m = netzAus(geo('eis', () => { neueSaat(21); return Array.from({ length: 70 }, (_, i) => { const e = (i + z()) / 70, a = z() * 6.283, r = 0.3 + e * 1.2; return t(new THREE.OctahedronGeometry(0.05 + z() * 0.05), [0xffffff, 0x9fe8ff, 0x7fc8ff][i % 3], [2.0 + e * 5.4 + Math.cos(a) * r * 0.5, -2.2 - e * 3.4 + Math.sin(a) * r, -2.6 - z() * 1.5]); }); }), 'licht'); g.add(m); l.push(T => { m.position.x = Math.sin(T * 0.7) * 0.12; m.position.y = Math.sin(T * 0.9 + 1) * 0.1; }); },
  // Umlaufbahnen wie bei einem Sonnensystem, darauf kleine Planeten. vorbei: Fährt die Kamera draußen an einen Bau heran, fliegt das an ihr vorbei (machPlatz)
  sonne(g, l) { const q = new THREE.Group(); q.userData.vorbei = true; g.add(q); for (const [i, [r, f, a0, s, v]] of [[6.3, 0xff8a5a, 0.4, 0.2, 0.16], [6.9, 0x8fdcff, 2.6, 0.26, 0.11], [7.6, 0xf0c79a, 4.4, 0.23, 0.08]].entries()) { const b = new THREE.Mesh(new THREE.TorusGeometry(r, 0.018, 4, 90), klar(0xcfd8ff, 0.4)); b.rotation.set(PI / 2 + 0.22, 0.12 * (i - 1), 0); q.add(b); const o = netzAus(geo('klein' + i, () => [t(Kugel(1, 2), m => i === 2 && Math.abs(m.y) < 0.3 ? 0xd9a06a : f, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0.08)]), 'matt'); o.scale.setScalar(s); q.add(o); l.push(T => { const a = a0 + T * v; o.position.set(Math.cos(a) * r, Math.sin(a) * r, 0).applyEuler(b.rotation); }); } },
  nebel(g) { g.add(fleck('#a8406a', 12.5, -3.6, 1.8, -7, 0.6), fleck('#3a58b8', 13, 3.8, 1.9, -7.2, 0.65), fleck('#2a8f96', 9.5, 0.8, -4.2, -7.1, 0.5)); },
  // Drei Arme aus Sternen und dazwischen leuchtender Staub
  spirale(g, l) {
    const arme = (k, n, weite, hell, farben) => wolke('spirale' + k, n, i => { const a = z(), b = z(), e = Math.pow((i + 0.5) / n, 0.7), q = (i % 3) / 3 * 6.283 + e * 4.2 + (a - 0.5) * weite * (0.9 - e * 0.4), r = 5.0 + e * 3.6; return [Math.cos(q) * r, (b - 0.5) * 0.35 * (1.2 - e), Math.sin(q) * r, farben[i % farben.length], hell * (0.25 + 0.75 * z() ** 2) * (1 - 0.5 * e)]; });
    const m = new THREE.Group(), q = new THREE.Group(); m.add(new THREE.Points(arme(1, 1300, 1, 1, [0xffffff, 0xf0d8c8, 0x9fc8ff, 0xa8b0e8, 0xffd9a0]), punktstoff(0.24)), new THREE.Points(arme(2, 110, 0.55, 0.11, [0x8a9cff, 0xffb890, 0x9a7ce0]), punktstoff(2.3)));
    q.userData.vorbei = true; q.add(m); q.rotation.set(...RINGNEIG); g.add(q); l.push(T => { m.rotation.y = -T * 0.1; });
  },
};
// Ab Stufe 200 wächst rechts hinter der Legende ein zweiter Planet. Er trägt den Boden seines Zeitalters und wird mit jeder Stufe etwas größer
const HINTEN = [6.6, 4.1, -4.6]; export const zweiterRadius = s => 0.9 + 0.65 * Math.sqrt(Math.min(200, s) / 200);
function zweiterPlanet(g, laeufe, s) {
  const alter = Math.min(ALTER.length - 1, Math.floor(s / 10)), A = ALTER[alter], m = netzAus(geo('zweiter' + alter, () => kleinePlanetform(A.farben, A.arten, Math.min(18, A.viele), Math.max(0.55, A.gross * 1.3), A.meer ?? -0.5)), 'matt'), r = zweiterRadius(s); let T = 0, ab = -99; g.add(m);
  // Beim Aufstieg hüpft er zweimal und plustert sich kurz auf
  const lauf = t => { T = t; const q = t - ab, h = q >= 0 && q < 1.6 ? Math.abs(Math.sin(q * 3.93)) * Math.exp(-q * 1.1) : 0; m.position.set(HINTEN[0], HINTEN[1] + Math.sin(t * 0.8 + 2) * 0.12 + h * 1.3, HINTEN[2]); m.scale.setScalar(r / 3 * (1 + h * 0.16)); m.rotation.set(0.32, t * 0.12, 0.2); }; lauf(0); laeufe.push(lauf);
  return { g: m, r, huepfe: () => { ab = T; } };
}
// Die Träger bis zu diesem Zeitalter, nur die aus zeigt (Menge). laeufe: wird in jedem Bild mit der Zeit aufgerufen. zweiter: Stufe des zweiten Planeten, 0 heißt noch keiner
export function traeger(g, laeufe, alter, zweiter = 0, zeigt = null) { for (const [k, ab] of Object.entries(TRAEGER)) if (alter >= ab && (!zeigt || zeigt.has(k))) BAUE[k](g, laeufe); return zweiter ? zweiterPlanet(g, laeufe, zweiter) : null; }
