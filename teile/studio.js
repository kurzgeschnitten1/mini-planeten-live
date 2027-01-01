// Das Studio von Huhn und Wolfgang: ein langer Tisch, links das Huhn, rechts der Wolf, dazwischen das Fenster und die Rakete im Bau. Vor dem Fenster rollt die Tafel herunter (anzeige.js),
// darum bleibt die Mitte frei von Gesichtern. Alles Feste ist verschmolzen, damit es flüssig läuft.
import { THREE, z, neueSaat, V, PI, t, netz, Stern, raketeTeile, flamme } from './bausteine.js';
import { stoff, teil, rund, ball, reif, rohr, am, gr, formen, verschmelze, Folger, klemm } from './huhn.js';
import { Schwarm, federgeo } from './grundlagen.js';
import { wuerfel } from './huhn.js';

// Hier sitzen die beiden, so groß sind sie
export const PLATZ = { huhn: [-2.8, -0.55, -0.1], wolf: [2.8, -0.55, -0.1] }, GROSS = 0.87;
// Fassungen je Einstellung: [Kamera zur Seite, höher, weiter weg, Blick zur Seite, Blick höher, wie weit sie langsam heranfährt (minus: weg), wie weit sie dabei zur Seite wandert]
const FASSUNGEN = {
  beide: [[0, 0, 0, 0, 0, 0.5], [-2.3, 0.05, -0.1, 0.12, 0, 0.3], [2.3, 0.05, -0.1, -0.12, 0, 0.3], [0.4, -0.8, -0.2, 0, 0.14, 0.6], [-0.7, 0.9, 0.3, 0, -0.08, 0.8], [-1.6, 0.35, -0.2, 0.1, 0, 0.1, 2.8], [1.7, -0.45, -0.1, -0.1, 0.1, 0.2, -2.9], [0.2, 0.3, -0.9, 0, 0, -1.2]],
  huhn: [[0, 0, 0, 0, 0, 0.5], [-1.5, -0.1, -2.2, -1.35, 0.06, 0.8], [1.7, 0, -1.3, -1.15, 0, 0.6], [-0.4, -0.7, -0.9, -0.6, 0.16, 1], [-1.3, 0.3, -1.4, -1.0, -0.02, 0.2, 2.1], [0.7, -0.3, -2.3, -1.3, 0.08, -0.9]],
  wolf: [[0, 0, 0, 0, 0, 0.5], [1.5, -0.1, -2.2, 1.35, 0.06, 0.8], [-1.7, 0, -1.3, 1.15, 0, 0.6], [0.4, -0.7, -0.9, 0.6, 0.16, 1], [1.3, 0.3, -1.4, 1.0, -0.02, 0.2, -2.1], [-0.7, -0.3, -2.3, 1.3, 0.08, -0.9]],
  nahhuhn: [[0, 0, 0, 0, 0, 0.6], [1.1, -0.45, -0.5, -0.25, 0.08, 0.8], [-1.1, 0.25, -0.3, 0, 0, 0.6], [-0.7, -0.2, -0.1, 0, 0.04, 0.2, 1.3]],
  nahwolf: [[0, 0, 0, 0, 0, 0.6], [-1.1, -0.45, -0.5, 0.25, 0.08, 0.8], [1.1, 0.25, -0.3, 0, 0, 0.6], [0.7, -0.2, -0.1, 0, 0.04, 0.2, -1.3]],
  wild: [[0, 0, 0, 0, 0, 0.9], [-2.4, -0.7, -0.4, 0, 0.1, 0.9], [2.4, 0.6, 0, 0, -0.05, 1.1]],
};
const ENG = [0.35, 1, 0.45, 0.2, 1, 0.6, 0.2];
const nurFarbe = f => new THREE.MeshBasicMaterial({ color: f });
export class Studio {
  constructor(r) {
    neueSaat(31); const s = this.s = new THREE.Scene(); s.background = new THREE.Color(0x2a1f63); this.zeit = 0;
    const wand = stoff(0x5744b4, 0.9), hell = stoff(0x6552c6, 0.85), dunkel = stoff(0x3a2d84, 0.8), messing = stoff(0xffc24a, 0.32, 0.75), holz = stoff(0xe09a55, 0.5), holzhell = stoff(0xf0b070, 0.5), rot = stoff(0xf0323c, 0.32), chrom = stoff(0xaeb7d6, 0.28, 0.85), schwarz = stoff(0x25233f, 0.55);
    // ---------- Wände, Boden, Teppich ----------
    const fest = gr(teil(rund(30, 11, 0.6, 0.1, 1), wand, [1.5, 1.4, -4.3]), teil(rund(30, 0.4, 16, 0.1, 1), dunkel, [1.5, -2.62, 3]));
    for (let i = -7; i <= 8; i++) fest.add(teil(rund(1.55, 1.7, 0.22, 0.16, 2), i % 2 ? hell : wand, [i * 1.7, 4.7, -3.95]), teil(rund(1.55, 1.9, 0.22, 0.16, 2), i % 2 ? wand : hell, [i * 1.7, -1.72, -3.95]));
    fest.add(teil(rund(30, 0.13, 0.12, 0.05, 1), messing, [1.5, 3.72, -3.85]), teil(rund(30, 0.13, 0.12, 0.05, 1), messing, [1.5, -0.68, -3.85]), teil(rund(9.4, 0.05, 3.0, 0.02, 1), stoff(0xff8a4a, 0.95), [0, -2.4, -0.4]), teil(rund(8.9, 0.06, 2.5, 0.02, 1), stoff(0xffd08a, 0.95), [0, -2.39, -0.4]));
    // Hinter jedem eine eigene Farbe: So hebt sich jeder vom Hintergrund ab, und man sieht auf einen Blick, dass es zwei sind
    for (const [x, f, r] of [[-3.62, 0x8f55d8, 0xb98af0], [3.62, 0x1f86b8, 0x5cc4e8]]) fest.add(teil(rohr(1.72, 1.72, 0.1, 56), stoff(f, 0.9), [x, 0.95, -3.98], [PI / 2, 0, 0]), teil(reif(1.76, 0.075, 10, 72), stoff(r, 0.6), [x, 0.95, -3.92]));
    // ---------- Fenster ins All, zwischen den beiden ----------
    const form = (b, h, q) => { const f = new THREE.Shape(); f.moveTo(-b + q, -h); f.lineTo(b - q, -h); f.quadraticCurveTo(b, -h, b, -h + q); f.lineTo(b, h - q); f.quadraticCurveTo(b, h, b - q, h); f.lineTo(-b + q, h); f.quadraticCurveTo(-b, h, -b, h - q); f.lineTo(-b, -h + q); f.quadraticCurveTo(-b, -h, -b + q, -h); return f; };
    const fx = 0, fy = 1.12, fb = 1.9, fh = 1.72, aussen = form(fb + 0.2, fh + 0.2, 0.85); aussen.holes.push(form(fb, fh, 0.7));
    fest.add(teil(new THREE.ShapeGeometry(form(fb, fh, 0.7), 12), nurFarbe(0x070918), [fx, fy, -3.78], [0, 0, 0], 1, false), teil(new THREE.ExtrudeGeometry(aussen, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 2, curveSegments: 12 }), messing, [fx, fy, -3.82]));
    for (let i = 0; i < 100; i++) fest.add(teil(new THREE.CircleGeometry(0.008 + z() * 0.018, 6), nurFarbe(0xffffff), [fx + (z() - 0.5) * 2 * (fb - 0.2), fy + (z() - 0.5) * 2 * (fh - 0.15), -3.76], [0, 0, 0], 1, false));
    fest.add(teil(ball(0.5, 24, 16), stoff(0x5fd08a, 0.9), [fx + 1.25, fy + 1.05, -3.9], [0, 0, 0], [1, 1, 0.3], false), teil(ball(0.3, 20, 14), stoff(0xffa860, 0.9), [fx - 1.35, fy + 0.35, -3.85], [0, 0, 0], [1, 1, 0.3], false));
    const rahmen = [new THREE.Plane(V(1, 0, 0), -(fx - fb)), new THREE.Plane(V(-1, 0, 0), fx + fb), new THREE.Plane(V(0, 1, 0), -(fy - fh)), new THREE.Plane(V(0, -1, 0), fy + fh)];
    const rk = netz(raketeTeile(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, clippingPlanes: rahmen, side: THREE.DoubleSide })), fl = netz(flamme(-3.1, 1.15), new THREE.MeshBasicMaterial({ vertexColors: true, clippingPlanes: rahmen })); rk.castShadow = false; this.flug = gr(rk, fl); this.flug.scale.setScalar(0.16); this.flug.rotation.set(0.1, 0, -1.05); this.fenster = { fx, fy, fb, fh };
    // ---------- Regal mit Andenken seiner Bruchlandungen ----------
    const rx = -6.6; fest.add(teil(rund(2.0, 0.12, 0.7, 0.04, 2), holzhell, [rx, 2.35, -3.5]), teil(rund(2.0, 0.12, 0.7, 0.04, 2), holzhell, [rx, 1.25, -3.5]), teil(ball(0.33), stoff(0xffe07a, 0.35), [rx - 0.62, 2.73, -3.4]), teil(reif(0.33, 0.05, 8, 30), stoff(0xe8344e, 0.5), [rx - 0.62, 2.63, -3.4], [PI / 2, 0, 0]), am(netz(raketeTeile(0xffffff, 0x3f8cff)), [rx + 0.05, 2.82, -3.4], [0, 0, 0.5], 0.15), teil(rund(0.62, 0.5, 0.06, 0.03, 2), messing, [rx + 0.68, 2.7, -3.4], [0, 0, -0.12]), teil(rund(0.5, 0.38, 0.08, 0.02, 2), stoff(0xfff6df, 0.9), [rx + 0.68, 2.7, -3.38], [0, 0, -0.12]), am(netz([t(Stern(), 0xff7a2f)]), [rx + 0.68, 2.7, -3.31], [0, 0, 0.2], 0.11),
      teil(rohr(0.16, 0.2, 0.46), messing, [rx - 0.62, 1.53, -3.4]), teil(ball(0.2), messing, [rx - 0.62, 1.81, -3.4], [0, 0, 0], [1, 1.15, 0.8]), teil(rund(0.5, 0.36, 0.3, 0.05, 2), stoff(0xe8344e, 0.6), [rx + 0.5, 1.49, -3.4]), teil(rund(0.44, 0.3, 0.3, 0.05, 2), stoff(0x35c27a, 0.6), [rx + 0.55, 1.8, -3.4], [0, 0.2, 0]));
    // ---------- Tisch, Mikrofon, Tasse, Knopf ----------
    const tb = 10.4; fest.add(teil(rund(tb, 0.26, 2.0, 0.1), holz, [0, -1.12, 1.75]), teil(rund(tb - 0.4, 1.5, 1.6, 0.1), dunkel, [0, -1.95, 1.7]), teil(rund(tb, 0.07, 0.07, 0.03, 2), nurFarbe(0xffc94d), [0, -1.3, 2.74]));
    const mikro = () => gr(teil(rohr(0.2, 0.2, 0.42), chrom, [0, 0.16, 0]), teil(ball(0.2, 24, 16), chrom, [0, 0.37, 0], [0, 0, 0], [1, 0.75, 1]), teil(rohr(0.215, 0.215, 0.09), messing, [0, 0.02, 0]), teil(rohr(0.17, 0.12, 0.3), schwarz, [0, -0.16, 0]), ...[0, 1, 2, 3, 4].map(i => teil(reif(0.205, 0.012, 6, 30), schwarz, [0, 0.1 + i * 0.075, 0], [PI / 2, 0, 0])));
    // Jeder hat sein eigenes Mikrofon. Sie stehen zur Mitte hin und bleiben unter der Tafel und neben dem Bauch
    for (const q of [-1, 1]) fest.add(am(mikro(), [q * 1.52, -0.42, 1.95], [0.25, 0, q * -0.62], 0.86), teil(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(q * 1.44, -0.52, 1.95), V(q * 1.22, -0.66, 1.94), V(q * 1.1, -0.82, 1.93), V(q * 1.08, -1.0, 1.93)]), 20, 0.04, 10), schwarz), teil(rohr(0.24, 0.27, 0.08), schwarz, [q * 1.08, -0.95, 1.93]));
    const orange = stoff(0xff7a2f, 0.4); fest.add(teil(rohr(0.2, 0.18, 0.36), orange, [-0.42, -0.81, 2.1]), teil(reif(0.12, 0.035, 8, 24), orange, [-0.63, -0.81, 2.1]), teil(rohr(0.17, 0.17, 0.03), stoff(0x5a3018, 0.3), [-0.42, -0.64, 2.1]), teil(rohr(0.34, 0.38, 0.14), stoff(0xffd23f, 0.45), [-1.82, -0.93, 1.74]));
    // Wolfgangs Helm steht auf dem Kopf und ist voller Kekse
    const helm = gr(teil(formen(ball(0.4, 32, 22), v => { v.y = Math.min(v.y, 0.2); }), stoff(0xf4f1fb, 0.35)), teil(reif(0.355, 0.05, 10, 40), stoff(0xc3cde6, 0.3, 0.75), [0, 0.21, 0], [PI / 2, 0, 0]), teil(formen(new THREE.SphereGeometry(0.415, 28, 14, PI / 2 - 0.85, 1.7, 1.25, 1.0), v => v), stoff(0xffb52e, 0.12, 0.6), [0, 0, 0]), teil(reif(0.24, 0.05, 8, 30), stoff(0x2f45a8, 0.5), [0, -0.36, 0], [PI / 2, 0, 0])), keks = stoff(0xd1914c, 0.8), tupf = stoff(0x4a2a18, 0.7);
    for (const [x, y, w, a, b] of [[-0.14, 0.27, 0.08, 0.5, 0.4], [0.13, 0.3, 0.02, 0.9, -0.5], [0.0, 0.33, 0.16, 1.1, 0.1], [0.02, 0.25, -0.16, 0.4, 0]]) helm.add(am(gr(teil(rohr(0.17, 0.17, 0.06, 22), keks), ...[[0, 0.07], [-0.08, -0.03], [0.07, -0.05]].map(([p, q]) => teil(ball(0.026, 8, 6), tupf, [p, 0.03, q]))), [x, y, w], [a, 0, b])); fest.add(am(helm, [0.66, -0.6, 2.1], [0.12, -0.15, 0], 0.92));
    this.knopf = gr(teil(rohr(0.25, 0.27, 0.16), rot, [0, 0, 0]), teil(ball(0.25, 24, 12), rot, [0, 0.06, 0], [0, 0, 0], [1, 0.35, 1])); this.knopf.position.set(-1.82, -0.82, 1.74); this.druck = new Folger(0, 9, 0.6);
    // ---------- Rakete, an der alle bauen: unten fertig, oben noch Bauplan ----------
    const qx = 0, qy = -0.62, qz = -2.0, qg = 0.72; this.grenze = new Folger(-1.05, 0.5, 0.9); this.unterPlan = new THREE.Plane(V(0, -1, 0), -1.05); this.ueberPlan = new THREE.Plane(V(0, 1, 0), 1.05);
    const fertig = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, clippingPlanes: [this.unterPlan], side: THREE.DoubleSide }), plan = new THREE.MeshBasicMaterial({ color: 0x9fd8ff, wireframe: true, transparent: true, opacity: 0.5, clippingPlanes: [this.ueberPlan] });
    s.add(am(gr(netz(raketeTeile(0xffffff, 0xff7a2f), fertig), netz(raketeTeile(0xffffff, 0xff7a2f), plan)), [qx, qy, qz], [0, -0.35, 0], 0.98 * qg));
    const g = gr(teil(rohr(1.75, 1.9, 0.2), messing, [0, -2.3, 0])); for (const [x, w] of [[-1.55, 0.9], [1.55, 0.9], [-1.55, -0.9], [1.55, -0.9]]) g.add(teil(rohr(0.05, 0.05, 5.0, 10), messing, [x, 0.2, w])); for (const y of [-0.9, 0.7, 2.3]) for (const w of [0.9, -0.9]) g.add(teil(rund(3.2, 0.09, 0.09, 0.03, 1), messing, [0, y, w])); g.add(teil(rund(3.3, 0.08, 0.5, 0.03, 1), holzhell, [0, 0.74, 0.95]), teil(rund(0.4, 0.3, 0.3, 0.04, 2), stoff(0xe8344e, 0.5), [1.1, 0.93, 0.95])); fest.add(am(g, [qx, qy, qz], [0, 0, 0], qg));
    s.add(verschmelze(fest), this.flug, this.knopf);
    // ---------- Licht ----------
    const um = new THREE.Scene(); um.background = new THREE.Color(0x6a5bb8); for (const [x, y, w, a, b, f] of [[-6, 6, 5, 5, 4, 0xfff2d8], [6, 5, 4, 4, 3, 0xcfe0ff], [0, 8, 0, 8, 8, 0xffffff], [0, -6, 0, 12, 12, 0x3a2c80]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(a, b), new THREE.MeshBasicMaterial({ color: f, side: THREE.DoubleSide })); m.position.set(x, y, w); m.lookAt(0, 0, 0); um.add(m); }
    s.environment = new THREE.PMREMGenerator(r).fromScene(um, 0.03).texture; s.environmentIntensity = 0.55;
    const haupt = new THREE.DirectionalLight(0xfff0d6, 2.6); haupt.position.set(-2, 7, 11); haupt.target.position.set(0, 0.2, 0); haupt.castShadow = true; haupt.shadow.mapSize.set(1536, 1536); Object.assign(haupt.shadow.camera, { left: -6.5, right: 6.5, top: 5, bottom: -5, near: 1, far: 26 }); haupt.shadow.bias = -0.0006; haupt.shadow.normalBias = 0.035;
    const kante = new THREE.DirectionalLight(0x8fb6ff, 1.8); kante.position.set(6, 5, -3); const lampe = new THREE.PointLight(0xffb25a, 14, 9); lampe.position.set(-3.9, 2.7, -2.5); s.add(haupt, haupt.target, kante, lampe, new THREE.HemisphereLight(0xf0ecff, 0x7a62c8, 1.0));
    // ---------- Kamera: gleitet nur, springt nie ----------
    this.k = new THREE.PerspectiveCamera(21, 1080 / 576, 0.5, 60); this.lagen = { beide: [0, 1.95, 13.6, 0, 0.62, 0], huhn: [-0.24, 1.92, 13.1, -0.3, 0.64, 0], wolf: [0.24, 1.92, 13.1, 0.3, 0.64, 0], nahhuhn: [-1.6, 1.75, 10.6, -1.8, 0.72, 0], nahwolf: [1.6, 1.75, 10.6, 1.8, 0.72, 0], wild: [0, 1.9, 14.5, 0, 0.86, 0], raum: [0.4, 1.6, 18.4, 0, 0.1, 0], gross: [-0.05, 1.8, 12.3, -0.1, 0.62, -0.4] }; this.kam = this.lagen.beide.map(x => new Folger(x, 0.42, 1)); this.zug = 0; this.seit = 0; this.wo = this.lagen.beide; this.lage = 'beide';
    // ---------- Jubel bei großen Geschenken ----------
    this.federn = new Schwarm(federgeo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x555048 }), 70); this.konfetti = new Schwarm(new THREE.BoxGeometry(0.13, 0.08, 0.01), new THREE.MeshBasicMaterial(), 150); this.party = 0; this.partyBis = -1; this.rest = 0; this.bunt = [0xff4fb0, 0x35d6ff, 0xffc928].map(f => { const l = new THREE.PointLight(f, 0, 14, 1.6); s.add(l); return l; }); s.add(this.federn.m, this.konfetti.m);
    // ---------- Das Huhn fliegt selbst: Draußen ziehen die Sterne vorbei und der Raum wackelt. fahrt.ziel 0 bis 1 ----------
    this.fahrt = new Folger(0, 0.9, 1); this.weg = 0; this.strich = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.03, 0.7), new THREE.MeshBasicMaterial({ color: 0xe6f4ff, transparent: true, opacity: 0, clippingPlanes: rahmen, depthWrite: false }), 46); this.strich.frustumCulled = false; this.strich.visible = false; this.striche = Array.from({ length: 46 }, () => [z(), z(), 0.7 + z() * 0.8]); s.add(this.strich);
  }
  // Jede Einstellung hat mehrere Fassungen: mal mehr von der Seite, mal tiefer, mal näher. Nie zweimal hintereinander dieselbe, und die Kamera schwenkt mal zügig, mal gemächlich hinüber
  get lage() { return this.dort; }
  set lage(name) {
    if (name === this.dort) return; this.dort = name; const l = FASSUNGEN[name] ?? [[0, 0, 0, 0, 0]]; let i = Math.floor(wuerfel(0, l.length)); if (l.length > 1 && i === this.zuletzt?.[name]) i = (i + 1) % l.length; (this.zuletzt ??= {})[name] = i; const f = l[i].map((x, j) => x * (this.eng ? ENG[j] : 1)), o = this.lagen[name];          // eng: Die Tafel hängt gerade zwischen den beiden, dann bleibt die Kamera fast mittig, sonst verdeckt sie ein Gesicht
    this.wo = [o[0] + f[0] + wuerfel(-0.12, 0.12), o[1] + f[1] + wuerfel(-0.05, 0.05), o[2] + f[2], o[3] + f[3], o[4] + f[4], o[5]]; this.zug = f[5] ?? 0; this.quer = f[6] ?? 0; this.seit = 0; const flott = wuerfel(0.3, 0.62); for (const k of this.kam) k.werte(flott, 1);
  }
  // Redet einer länger, rückt die Kamera ganz langsam näher heran oder wandert ein Stück um den Tisch. In langen Gesprächen wechselt sie ab und zu die Fassung
  neu() { const n = this.dort; this.dort = ''; this.lage = n; }
  // anteil 0 bis 1: So weit ist die Rakete fertig
  baut(anteil) { this.grenze.ziel = -1.05 + klemm(anteil) * 2.55; }
  jubel(dauer) { this.partyBis = this.zeit + dauer; }
  federstoss(n, x = PLATZ.huhn[0], y = 0.6) { for (let i = 0; i < n; i++) { const a = wuerfel(0, 6.28), t = wuerfel(1.4, 4.2); this.federn.wirf(V(x + Math.cos(a) * 1.1, y + wuerfel(-0.8, 0.8), 0.6 + wuerfel(0, 0.9)), V(Math.cos(a) * t, wuerfel(1.2, 4.2), Math.sin(a) * 0.9 + 0.5), { g: wuerfel(0.13, 0.24), leben: wuerfel(1.8, 3.2), fall: 2.6, dreh: wuerfel(0.8, 2.6), farbe: 0xffffff }); } }
  schritt(dt) {
    this.zeit += dt; this.seit += dt; const lang = Math.min(1, this.seit / 9), nah = lang * this.zug; this.wo.forEach((x, i) => { this.kam[i].ziel = x + (i === 2 ? -nah : i ? 0 : lang * (this.quer ?? 0)) + 0.022 * (Math.sin(this.zeit * (0.5 + i * 0.13) + i) + 0.5 * Math.sin(this.zeit * (1.21 + i * 0.17) + 2 * i)); this.kam[i].schritt(dt); }); this.grenze.schritt(dt); this.druck.schritt(dt); this.druck.ziel = Math.max(0, this.druck.ziel - dt * 4); this.fahrt.schritt(dt); this.weg += dt * 1.9 * klemm(this.fahrt.y, 0, 1);
    const an = this.zeit < this.partyBis ? 1 : 0; this.party += (an - this.party) * Math.min(1, dt * 3.5); this.rest += dt * an; while (this.rest > 0.022) { this.rest -= 0.022; this.konfetti.wirf(V(wuerfel(-4.5, 5), 4.4, wuerfel(-1.5, 2.4)), V(wuerfel(-0.8, 0.8), wuerfel(-2.6, -1.4), 0), { g: wuerfel(0.8, 1.5), leben: 3, dreh: wuerfel(3, 8), farbe: [0xff4fb0, 0x35d6ff, 0xffc928, 0x7bff9a, 0xffffff, 0xff7a2f][Math.floor(wuerfel(0, 6))] }); if (wuerfel() < 0.16) this.federstoss(1); }
    for (const q of this.federn.d) if (q.an) { q.v.x *= 1 - dt * 1.6; q.v.y = Math.max(q.v.y, -0.9); q.p.x += Math.sin(this.zeit * 3 + q.r.x) * dt * 0.7; } this.federn.schritt(dt); this.konfetti.schritt(dt);
  }
  stelle() {
    const T = this.zeit, { fx, fy, fb, fh } = this.fenster, p = (T % 16) / 16 * 1.7 - 0.35; this.flug.position.set(fx - fb + p * fb * 2, fy - fh * 0.72 + p * fh * 1.5, -3.55); this.flug.children[1].scale.y = 1 + 0.18 * Math.sin(T * 31) * Math.sin(T * 17);
    const v = klemm(this.fahrt.y, 0, 1); this.strich.visible = v > 0.02; this.flug.visible = v < 0.25; if (this.strich.visible) { const m = new THREE.Matrix4(); this.strich.material.opacity = v * 0.9; this.striche.forEach(([a, b, q], i) => this.strich.setMatrixAt(i, m.makeScale(1, 0.25 + v * q, 1).setPosition(fx + (a - 0.5) * 2 * fb, fy + fh * 1.4 - ((b + this.weg * q) % 1) * fh * 2.8, -3.66))); this.strich.instanceMatrix.needsUpdate = true; }
    const [x, y, w, a, b, c] = this.kam.map(f => f.y); const w2 = this.party * 0.05 + v * 0.035; this.k.position.set(x + Math.sin(T * 23) * w2, y + Math.sin(T * 29) * w2, w); this.k.lookAt(a, b + Math.sin(T * 19) * w2 * 0.6, c); this.k.rotateZ(0.006 * Math.sin(T * 0.61) + 0.003 * Math.sin(T * 1.47 + 1)); this.federn.stelle(); this.konfetti.stelle(); this.bunt.forEach((l, i) => { const h = T * 2.6 + i * 2.09; l.position.set(Math.cos(h) * 4.2, 1.4 + Math.sin(h * 0.7) * 1.4, 2.6 + Math.sin(h) * 1.4); l.intensity = this.party * 13; }); this.unterPlan.constant = this.grenze.y; this.ueberPlan.constant = -this.grenze.y; this.knopf.position.y = -0.82 - klemm(this.druck.y, 0, 1) * 0.1;
  }
}
