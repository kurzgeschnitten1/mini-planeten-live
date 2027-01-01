// Beim ersten Gebrauch übersetzt die Grafikkarte jeden Leuchtstoff, und so lange steht das Bild: bis zu einer halben Sekunde, mitten im ersten großen Geschenk.
// Darum zeichnet die Seite beim Laden jede Sorte einmal, klein wie ein Staubkorn. Die Vorlagen bleiben danach liegen, denn solange es sie gibt, wirft three.js die Übersetzung nicht weg.
// Kommt irgendwo eine neue Sorte dazu, meldet sie test/leuchtstoffe.test.mjs. Dasselbe gilt für die Einblendungen, siehe unten
import { THREE, t } from './bausteine.js';
import { STOFFE, fuege, netzAus } from './bausatz.js';
import { buendle } from './buendel.js';
import { glas, hell, qualm, weissmatt } from './grundlagen.js';
import { hof, schleier, schrift3d, welle } from './funken.js';
import { LEUCHTET, SCHEIN, lichtpunkt } from './ereignisdinge.js';
import { luft } from './boden.js';
import { KRANZ, KRANZSTOFF } from './gaben.js';
import { sternprobe } from './traeger.js';
import { BUNTMATT } from './ereignisbuehne.js';
import { Anzeige } from './anzeige.js';

const WEISS = new THREE.Color(0xffffff), einfach = o => new THREE.MeshBasicMaterial(o), klar = (o = {}) => einfach({ transparent: true, depthWrite: false, ...o }), beide = { side: THREE.DoubleSide };
const viele = (form, stoff, bunt) => { const m = new THREE.InstancedMesh(form, stoff, 1); m.setMatrixAt(0, new THREE.Matrix4()); if (bunt) m.setColorAt(0, WEISS); return m; };

// Alles, was im Weltraum vorkommt
function vorlagen() {
  const g = new THREE.Group(), form = t(new THREE.BoxGeometry(1, 1, 1), 0xffffff), schlank = fuege([form], true), punkt = lichtpunkt(), arten = Object.keys(STOFFE), bild = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); bild.needsUpdate = true;
  // Planeten und Bauten: gebündelt, fertig verschmolzen und als einzelne bewegliche Teile. Auch die Schatten haben Fassungen, und three.js wählt sie nur neu, wenn nach einem Bündel ein einfaches Netz kommt: einmal ein einseitiges (der Stern im Namen), einmal ein beidseitiges
  const bunt = { vertexColors: true }, buendel = () => { const b = new THREE.Group(); for (const k of arten) for (let i = 0; i < 3; i++) b.add(netzAus(form, k)); for (const _ of buendle(b, { ab: 1 })); return b; }, stern = new THREE.Mesh(form, einfach({ ...bunt, toneMapped: false })); stern.castShadow = true;
  g.add(buendel(), stern, buendel(), ...arten.flatMap(k => [netzAus(form, k), netzAus(schlank, k)]));
  const netze = [[form, glas], [form, hell], [form, klar()], [form, klar(beide)], [form, klar({ map: bild })], [form, klar({ ...bunt, ...beide })], [form, klar({ toneMapped: false })], [form, klar({ ...beide, toneMapped: false })], [punkt, SCHEIN], [form, new THREE.MeshLambertMaterial({ transparent: true, flatShading: true })], [KRANZ, KRANZSTOFF]];
  const mengen = [[form, klar()], [form, hell], [form, weissmatt, 1], [form, qualm, 1], [form, LEUCHTET, 1], [punkt, SCHEIN, 1], [form, new THREE.MeshLambertMaterial({ ...bunt, flatShading: true })], [form, new THREE.MeshLambertMaterial({ ...bunt, flatShading: true }), 1], [form, einfach(bunt)], [form, einfach(bunt), 1], [form, SCHEIN, 1], [form, BUNTMATT], [form, BUNTMATT, 1], [form, new THREE.MeshLambertMaterial({ flatShading: true }), 1]];
  g.add(...netze.map(([f, s]) => new THREE.Mesh(f, s)), ...mengen.map(x => viele(...x)), new THREE.Sprite(new THREE.SpriteMaterial({ map: bild, transparent: true, depthTest: false, toneMapped: false })), schrift3d('A'), ...[hof(1, 0xffffff), hof(1, 0xffffff, true), schleier(0xffffff, 1), welle(), luft(0xffffff, 0)], sternprobe());
  g.traverse(o => { o.visible = true; o.frustumCulled = false; }); g.scale.setScalar(1e-4); return g;
}

let bleiben = null;
export function waerme({ r, st, welt, bl, nachbild }) {
  bleiben = vorlagen(); welt.s.add(bleiben); st.strich.visible = true; for (const a of Object.values(bl.arten)) a.g.visible = true; bl.blitz.visible = true;
  const alle = [[st.aussen, st.k], [st.s, st.k], [welt.s, welt.k], [bl.s, bl.k]]; for (const x of alle) r.compile(...x);                            // erst alles in Auftrag geben, dann übersetzt die Karte mehreres nebeneinander
  for (const x of alle) { r.shadowMap.needsUpdate = true; r.render(...x); }
  nachbild?.zeichne(0, 0, 1080, 1344);
  welt.s.remove(bleiben); st.strich.visible = false; bl.ende(); r.clear();
}

// Auch der Browser rechnet beim ersten Mal: für die Schmuckrahmen der Namensschilder eine Drittelsekunde, für Tafel, Mitmach-Satz und Geschenkband zusammen noch einmal so lange.
// Darum spielt eine zweite Anzeige beim Laden alles einmal durch, so blass, dass man sie nicht sieht. Ergebnis: eine Funktion für jedes Bild, sie sagt true, wenn alles durch ist
export function waermeAnzeige(wo) {
  const d = document.createElement('div'); d.className = 'vorab'; wo.append(d); const a = new Anzeige(d), k = new THREE.PerspectiveCamera(30, 1080 / 1344, 0.1, 100); k.position.z = 20; k.updateMatrixWorld();
  const schilder = Array.from({ length: 20 }, (_, i) => ({ nr: i + 1, name: 'A', stufe: 9, tat: 'A', rahmen: i % 10 + 1, vip: i % 3 === 0, ...(i < 10 ? { an: true, oben: i === 9 } : { gruppe: i % 2 ? 9 : 3, unterwegs: i === 12, frei: i === 13 }), p: new THREE.Vector3((i % 4 - 1.5) * 1.6, (i >> 2) * 1.8 - 3.6, 0) }));
  const tafel = { nr: 1, name: 'A', stufe: 9, alter: 0, art: 'A', von: 10, prozent: 80, rest: 5, kristalle: 5, rechts: 'A', tipp: ['BAUEN', 'A'] }, sagt = { rede: { text: 'A das ist gut', name: 'A', worte: ['A', 'das', 'ist', 'gut'].map((text, i) => ({ text, von: i - 1.5, bis: i - 0.5 })) }, redezeit: () => 1 }, ereignis = stand => a.ereignis({ was: 'Meteoriten', wort: 'LASER', teil: 'laeuft', stand, ziel: 9, leute: 1, rest: 60 });
  const plan = [[0, () => { a.offen = true; a.fuelle(tafel); a.untertitel(sagt, sagt); a.reihe({ naechste: [{ nr: 1, name: 'A', alter: 0 }, { nr: 2, name: 'A', alter: 4, vip: true }], mehr: 3 }); a.kurz({ name: 'A', text: 'das ist gut', was: 'A' }); a.rufLos(); }], [0.6, () => { a.rufT = a.werte.ruf_dauer; schilder.forEach(q => { q.stufe++; q.rahmen = q.rahmen % 10 + 1; }); a.fuelle({ ...tafel, neu: ['A'] }); a.offen = false; }],
    [2.1, () => ereignis(3)], [2.7, () => ereignis(4)], [2.85, () => a.ereignis({ was: 'Komet', wort: 'DABEI', teil: 'laeuft', stand: 1, ziel: 3, zeit: 45, leute: 1, rest: 9 })], [3.1, () => { a.ereignis(null); a.setzeBand([{ text: 'A' }, { text: 'A' }, { text: 'A' }]); a.bandLos(); a.bandT = 2; a.untertitel({}); }], [3.7, () => { a.bandT = a.werte.band_dauer; a.tafelHoch(); }]];
  // Am Ende schrumpfen die Schilder wie bei jedem Szenenwechsel: Für den Leuchtrand nimmt der Browser je nach Größe einen anderen Leuchtstoff
  let T = 0; const weg = () => { d.remove(); return true; };
  return { weg, schritt(dt) { while (plan[0]?.[0] <= T) plan.shift()[1](); T += dt; a.schritt(dt); a.zeichneZeile(); a.schilder(schilder, k, T > 3.7); return T > 4.3 && [...a.schild.values()].every(s => s.g < 0.02) && weg(); } };
}
