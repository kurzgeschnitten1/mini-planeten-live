// Das Studio von Huhn und Wolfgang: die Kommandobrücke einer Raumstation. Ein langer Tisch, links das Huhn, rechts der Wolf, dahinter das breite Fenster ins All mit dem Planeten, um den die Station kreist, und die Rakete im Bau. In der Mitte hängt die Tafel (anzeige.js),
// darum bleibt die Mitte frei von Gesichtern. Alles Feste ist verschmolzen, damit es flüssig läuft.
import { THREE, z, neueSaat, V, PI, t, netz, Stern, raketeTeile, flamme, schein } from './bausteine.js';
import { stoff, teil, rund, ball, reif, rohr, am, gr, formen, verschmelze, Folger, klemm } from './huhn.js';
import { Schwarm, federgeo, himmel, sterne } from './grundlagen.js';
import { boden, luft } from './boden.js';
import { fuege, netzAus } from './bausatz.js';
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
// Bildschirme an den Pulten: Die Grafikkarte malt laufende Messkurven (0), Balken (1), ein Radar (2) oder Zeilen (3)
const ZEIT = { value: 0 }, schirm = (b, h, art, farbe) => new THREE.Mesh(new THREE.PlaneGeometry(b, h), new THREE.ShaderMaterial({ uniforms: { T: ZEIT, f: { value: new THREE.Color(farbe).convertLinearToSRGB() }, a: { value: art }, v: { value: b / h } }, vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec2 q; uniform float T, a, v; uniform vec3 f; float w(float x){ return fract(sin(x * 91.7) * 4375.5); }
    void main(){ vec2 p = vec2(q.x * v, q.y); float l = 0., g = max(step(.97, fract(p.x * 7.)), step(.965, fract(p.y * 7.))) * .1;
      if (a < .5) { for (int i = 0; i < 3; i++) { float k = float(i), y = .5 + (k - 1.) * .22 + .09 * sin(p.x * (5. + k * 3.) - T * (1.1 + k * .5)) * sin(p.x * 2.3 + k + T * .3); l += smoothstep(.022, .0, abs(q.y - y)) * (1. - k * .25); } }
      else if (a < 1.5) { float n = floor(q.x * 11.), h = .15 + .7 * (.5 + .5 * sin(T * (.5 + w(n)) + n * 1.7)) * (.4 + .6 * w(n + 3.)); l = step(.18, fract(q.x * 11.)) * step(q.y, h) * step(.25, fract(q.y * 15.)) * .75; }
      else if (a < 2.5) { vec2 c = (q - .5) * vec2(v, 1.); float r = length(c), d = mod(atan(c.y, c.x) + T * .9, 6.2832); l = smoothstep(.012, .0, abs(r - .42)) + smoothstep(.01, .0, abs(r - .26)) * .6 + step(r, .42) * smoothstep(5.2, 6.28, d) * .5; for (int i = 0; i < 4; i++) { float k = float(i) * 1.9; l += smoothstep(.03, .0, distance(c, .3 * vec2(cos(k), sin(k * 1.3)))) * (.4 + .6 * step(4.4, mod(d, 6.28))); } }
      else { float z = floor(q.y * 9. + T * .35), x = w(z); l = step(.35, fract(q.y * 9. + T * .35)) * step(.06, q.x) * step(q.x, .2 + .72 * x) * step(.2, fract(q.x * (9. + 6. * x))) * .6; }
      float rand = smoothstep(0., .05, q.x) * smoothstep(1., .95, q.x) * smoothstep(0., .07, q.y) * smoothstep(1., .93, q.y); gl_FragColor = vec4((f * (l + g) + f * .07) * rand, 1.); }` }));
export class Studio {
  constructor(r) {
    neueSaat(31); const s = this.s = new THREE.Scene(); this.zeit = 0;
    const wand = stoff(0x262d36, 0.5, 0.7), platte = stoff(0x39424d, 0.42, 0.75), dunkel = stoff(0x12161c, 0.6, 0.5), messing = stoff(0xa98552, 0.32, 0.9), stahl = stoff(0x66717d, 0.34, 0.85), rot = stoff(0xc4202a, 0.3), chrom = stoff(0xa9b3bf, 0.24, 0.9), schwarz = stoff(0x15181d, 0.5, 0.3), warm = nurFarbe(0xffb866), kalt = nurFarbe(0x8fd8f5), fest = gr();
    // ---------- Draußen: Sterne, Nebel und der Planet, über dem die Station schwebt. Eine eigene Szene mit eigener Sonne, sie wird zuerst gezeichnet ----------
    const a = this.aussen = new THREE.Scene(), erde = this.erde = gr(netzAus(fuege([boden(4, 2).grund], true), 'matt')), sonne = new THREE.DirectionalLight(0xfff0dc, 5.2), rund2 = new THREE.HemisphereLight(0x9fb8d8, 0x10131a, 0.25); erde.children[0].castShadow = erde.children[0].receiveShadow = false; erde.rotation.set(0.5, 0, 0.2); sonne.position.set(-9, 5, -3.5);
    const um2 = gr(erde, luft(0x7fc4ff, 1.1, 3.42)); um2.position.set(-3, -20.2, -26); um2.scale.setScalar(21 / 3); a.add(himmel(0x3a4a68, 0x274a7a, 0xc9783a, 0.78, 0.62), sterne(), um2, sonne, rund2);
    const fl = netz(flamme(-3.1, 1.15), schein), rk = netz(raketeTeile()); rk.castShadow = rk.receiveShadow = false; this.flug = gr(rk, fl); this.flug.scale.setScalar(0.17); this.flug.rotation.set(0.1, 0, -1.05); this.fenster = { fx: 0, fy: 1.7, fb: 8.4, fh: 3.2 }; a.add(this.flug);
    // ---------- Rahmen des großen Fensters: Träger oben, schräge Pfeiler, Pult darunter ----------
    fest.add(teil(rund(30, 1.3, 1.5, 0.12, 2), wand, [0, 4.35, -4.1]), teil(rund(30, 0.16, 0.5, 0.05, 2), platte, [0, 3.66, -3.5]), teil(rund(30, 0.035, 0.05, 0.015, 1), warm, [0, 3.57, -3.3], [0, 0, 0], 1, false), teil(rund(30, 0.3, 16, 0.1, 1), dunkel, [0, -2.62, 3]));
    for (const q of [-1, 1]) {
      fest.add(teil(rund(0.34, 5.4, 0.7, 0.08, 2), wand, [q * 4.55, 1.5, -4.0], [0, 0, q * -0.16]), teil(rund(0.12, 5.2, 0.2, 0.04, 2), platte, [q * 4.55, 1.5, -3.6], [0, 0, q * -0.16]), teil(rund(0.03, 3.6, 0.03, 0.012, 1), kalt, [q * 4.43, 1.55, -3.56], [0, 0, q * -0.16], 1, false), teil(rund(3.4, 6, 1.4, 0.1, 2), wand, [q * 7.75, 1.4, -4.0]), teil(rund(0.16, 5.4, 0.5, 0.05, 2), platte, [q * 6.05, 1.5, -3.3]));
      for (const y of [-0.9, 0.9, 2.7]) fest.add(teil(rund(1.5, 1.5, 0.12, 0.06, 2), platte, [q * 7.1, y, -3.28]), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, w]) => teil(rohr(0.045, 0.045, 0.05, 8), stahl, [q * 7.1 + x * 0.62, y + w * 0.62, -3.2], [PI / 2, 0, 0])));
    }
    fest.add(teil(rund(4.2, 0.07, 0.12, 0.03, 1), platte, [-6.5, 2.85, -3.9]), teil(rund(4.2, 0.07, 0.12, 0.03, 1), platte, [6.5, 2.85, -3.9]));
    fest.add(teil(rund(12.6, 2.3, 1.1, 0.14, 2), wand, [0, -1.6, -3.8]), teil(rund(12.4, 0.12, 1.15, 0.05, 2), platte, [0, -0.36, -3.55], [0.42, 0, 0]), teil(rund(12.4, 0.035, 0.04, 0.015, 1), warm, [0, -0.62, -3.0], [0, 0, 0], 1, false));
    // Knöpfe und Lämpchen auf dem Pult
    for (let i = 0; i < 46; i++) { const x = (z() - 0.5) * 11.6, w = (z() - 0.5) * 0.8; fest.add(teil(rund(0.1, 0.05, 0.07, 0.015, 1), i % 4 ? stahl : i % 8 ? warm : kalt, [x, -0.29 - w * 0.41, -3.55 + w * 0.9], [0.42, 0, 0], 1, false)); }
    const schirme = gr(); for (const q of [-1, 1]) for (const [x, y, w, b, h, art, dreh, farbe] of [[5.25, 2.15, -2.9, 1.5, 0.86, q < 0 ? 0 : 2, -0.5, q < 0 ? 0x6fd0ee : 0xffb454], [5.3, 1.12, -2.85, 1.4, 0.74, q < 0 ? 3 : 1, -0.5, q < 0 ? 0xffb454 : 0x6fd0ee], [1.5, 0.02, -3.3, 1.25, 0.5, q < 0 ? 1 : 3, -0.12, 0x6fd0ee], [3.9, 0.02, -3.3, 1.35, 0.5, q < 0 ? 2 : 0, -0.25, q < 0 ? 0x6fd0ee : 0xffb454]]) {
      const o = gr(teil(rund(b + 0.12, h + 0.12, 0.08, 0.035, 2), schwarz, [0, 0, -0.05]), teil(rund(0.08, 0.5, 0.08, 0.03, 1), stahl, [0, -h / 2 - 0.2, -0.08])); am(o, [q * x, y, w], [-0.06, q * dreh, 0]); fest.add(o); schirme.add(am(schirm(b, h, art, farbe), [q * x, y, w], [-0.06, q * dreh, 0])); }
    // ---------- Andenken an der Wand: Modell der ersten Rakete und ein verbeulter Helm ----------
    fest.add(teil(rund(1.5, 0.08, 0.6, 0.03, 2), stahl, [-6.9, 1.9, -2.9]), am(netz(raketeTeile(0xffffff, 0x3f8cff)), [-7.2, 2.35, -2.9], [0, 0, 0.1], 0.14), teil(ball(0.26), stoff(0xdfe5ea, 0.3, 0.2), [-6.55, 2.18, -2.9]), teil(ball(0.2), stoff(0xc98a3a, 0.08, 0.9), [-6.55, 2.18, -2.78]));
    // ---------- Tisch, Mikrofon, Tasse, Knopf ----------
    const tb = 10.4; fest.add(teil(rund(tb, 0.24, 2.0, 0.06), stoff(0x2b333d, 0.3, 0.65), [0, -1.11, 1.75]), teil(rund(tb - 0.3, 0.02, 1.5, 0.01, 1), stoff(0x161b21, 0.16, 0.5), [0, -0.985, 1.72]), teil(rund(tb - 0.4, 1.5, 1.6, 0.1), dunkel, [0, -1.95, 1.7]), teil(rund(tb - 0.1, 0.035, 0.03, 0.012, 2), warm, [0, -1.17, 2.755], [0, 0, 0], 1, false));
    const mikro = () => gr(teil(rohr(0.2, 0.2, 0.42), chrom, [0, 0.16, 0]), teil(ball(0.2, 24, 16), chrom, [0, 0.37, 0], [0, 0, 0], [1, 0.75, 1]), teil(rohr(0.215, 0.215, 0.09), messing, [0, 0.02, 0]), teil(rohr(0.17, 0.12, 0.3), schwarz, [0, -0.16, 0]), ...[0, 1, 2, 3, 4].map(i => teil(reif(0.205, 0.012, 6, 30), schwarz, [0, 0.1 + i * 0.075, 0], [PI / 2, 0, 0])));
    // Jeder hat sein eigenes Mikrofon. Sie stehen zur Mitte hin und bleiben unter der Tafel und neben dem Bauch
    for (const q of [-1, 1]) fest.add(am(mikro(), [q * 1.52, -0.42, 1.95], [0.25, 0, q * -0.62], 0.86), teil(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(q * 1.44, -0.52, 1.95), V(q * 1.22, -0.66, 1.94), V(q * 1.1, -0.82, 1.93), V(q * 1.08, -1.0, 1.93)]), 20, 0.04, 10), schwarz), teil(rohr(0.24, 0.27, 0.08), schwarz, [q * 1.08, -0.95, 1.93]));
    const orange = stoff(0x3d4650, 0.35, 0.8); fest.add(teil(rohr(0.2, 0.18, 0.36), orange, [-0.42, -0.81, 2.1]), teil(reif(0.12, 0.035, 8, 24), orange, [-0.63, -0.81, 2.1]), teil(rohr(0.17, 0.17, 0.03), stoff(0x5a3018, 0.3), [-0.42, -0.64, 2.1]), teil(rohr(0.34, 0.38, 0.14), stoff(0x4a535e, 0.35, 0.8), [-1.82, -0.93, 1.74]), teil(reif(0.32, 0.018, 8, 36), warm, [-1.82, -0.855, 1.74], [PI / 2, 0, 0], 1, false));
    // Wolfgangs Helm steht auf dem Kopf und ist voller Kekse
    const helm = gr(teil(formen(ball(0.4, 32, 22), v => { v.y = Math.min(v.y, 0.2); }), stoff(0xd9dfe5, 0.3, 0.15)), teil(reif(0.355, 0.05, 10, 40), stoff(0xc3cde6, 0.3, 0.75), [0, 0.21, 0], [PI / 2, 0, 0]), teil(formen(new THREE.SphereGeometry(0.415, 28, 14, PI / 2 - 0.85, 1.7, 1.25, 1.0), v => v), stoff(0xc98a3a, 0.08, 0.9), [0, 0, 0]), teil(reif(0.24, 0.05, 8, 30), stoff(0x3d4650, 0.4, 0.7), [0, -0.36, 0], [PI / 2, 0, 0])), keks = stoff(0xd1914c, 0.8), tupf = stoff(0x4a2a18, 0.7);
    for (const [x, y, w, a, b] of [[-0.14, 0.27, 0.08, 0.5, 0.4], [0.13, 0.3, 0.02, 0.9, -0.5], [0.0, 0.33, 0.16, 1.1, 0.1], [0.02, 0.25, -0.16, 0.4, 0]]) helm.add(am(gr(teil(rohr(0.17, 0.17, 0.06, 22), keks), ...[[0, 0.07], [-0.08, -0.03], [0.07, -0.05]].map(([p, q]) => teil(ball(0.026, 8, 6), tupf, [p, 0.03, q]))), [x, y, w], [a, 0, b])); fest.add(am(helm, [0.66, -0.6, 2.1], [0.12, -0.15, 0], 0.92));
    this.knopf = gr(teil(rohr(0.25, 0.27, 0.16), rot, [0, 0, 0]), teil(ball(0.25, 24, 12), rot, [0, 0.06, 0], [0, 0, 0], [1, 0.35, 1])); this.knopf.position.set(-1.82, -0.82, 1.74); this.druck = new Folger(0, 9, 0.6);
    // ---------- Rakete, an der alle bauen: unten fertig, oben noch Bauplan ----------
    const qx = 0, qy = -0.62, qz = -2.0, qg = 0.72; this.grenze = new Folger(-1.05, 0.5, 0.9); this.unterPlan = new THREE.Plane(V(0, -1, 0), -1.05); this.ueberPlan = new THREE.Plane(V(0, 1, 0), 1.05);
    const fertig = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, clippingPlanes: [this.unterPlan], side: THREE.DoubleSide }), plan = new THREE.MeshBasicMaterial({ color: 0x6fd0ee, wireframe: true, transparent: true, opacity: 0.35, clippingPlanes: [this.ueberPlan] });
    s.add(am(gr(netz(raketeTeile(0xffffff, 0xff7a2f), fertig), netz(raketeTeile(0xffffff, 0xff7a2f), plan)), [qx, qy, qz], [0, -0.35, 0], 0.98 * qg));
    const g = gr(teil(rohr(1.75, 1.9, 0.2), stahl, [0, -2.3, 0])); for (const [x, w] of [[-1.55, 0.9], [1.55, 0.9], [-1.55, -0.9], [1.55, -0.9]]) g.add(teil(rohr(0.05, 0.05, 5.0, 10), stahl, [x, 0.2, w])); for (const y of [-0.9, 0.7, 2.3]) for (const w of [0.9, -0.9]) g.add(teil(rund(3.2, 0.09, 0.09, 0.03, 1), stahl, [0, y, w])); g.add(teil(rund(3.3, 0.08, 0.5, 0.03, 1), platte, [0, 0.74, 0.95]), teil(rund(0.4, 0.3, 0.3, 0.04, 2), messing, [1.1, 0.93, 0.95])); fest.add(am(g, [qx, qy, qz], [0, 0, 0], qg));
    s.add(verschmelze(fest), schirme, this.knopf);
    // ---------- Licht ----------
    const um = new THREE.Scene(); um.background = new THREE.Color(0x0b0f15); for (const [x, y, w, a, b, f] of [[-7, 6, 5, 4, 5, 0xffe8cc], [7, 4, 3, 2.5, 6, 0xa9d4f0], [0, 8, 1, 9, 1.6, 0xffffff], [0, 2, -8, 14, 4, 0x1e3650], [0, -6, 0, 12, 12, 0x14161a]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(a, b), new THREE.MeshBasicMaterial({ color: new THREE.Color(f).multiplyScalar(f > 0x800000 ? 2.6 : 1), side: THREE.DoubleSide, toneMapped: false })); m.position.set(x, y, w); m.lookAt(0, 0, 0); um.add(m); }
    s.environment = new THREE.PMREMGenerator(r).fromScene(um, 0.03).texture; s.environmentIntensity = 0.75;
    const haupt = new THREE.DirectionalLight(0xfff0dc, 3.1); haupt.position.set(-4, 7, 10); haupt.target.position.set(0, 0.2, 0); haupt.castShadow = true; haupt.shadow.mapSize.set(1536, 1536); Object.assign(haupt.shadow.camera, { left: -6.5, right: 6.5, top: 5, bottom: -5, near: 1, far: 26 }); haupt.shadow.bias = -0.0006; haupt.shadow.normalBias = 0.035;
    const kante = new THREE.DirectionalLight(0x86c4ff, 4.2); kante.position.set(7, 4, -6); const kante2 = new THREE.DirectionalLight(0xffb878, 2.6); kante2.position.set(-8, 3, -5); const lampe = new THREE.PointLight(0xffb46a, 7, 9); lampe.position.set(0, 2.9, -2.2); s.add(haupt, haupt.target, kante, kante2, lampe, new THREE.HemisphereLight(0xc4d4e6, 0x2a2622, 0.5));
    // ---------- Kamera: gleitet nur, springt nie ----------
    this.k = new THREE.PerspectiveCamera(21, 1080 / 576, 0.5, 60); this.lagen = { beide: [0, 1.95, 13.6, 0, 0.62, 0], huhn: [-0.24, 1.92, 13.1, -0.3, 0.64, 0], wolf: [0.24, 1.92, 13.1, 0.3, 0.64, 0], nahhuhn: [-1.6, 1.75, 10.6, -1.8, 0.72, 0], nahwolf: [1.6, 1.75, 10.6, 1.8, 0.72, 0], wild: [0, 1.9, 14.5, 0, 0.86, 0], raum: [0.4, 1.6, 18.4, 0, 0.1, 0], gross: [-0.05, 1.8, 12.3, -0.1, 0.62, -0.4] }; this.kam = this.lagen.beide.map(x => new Folger(x, 0.42, 1)); this.zug = 0; this.seit = 0; this.wo = this.lagen.beide; this.lage = 'beide';
    // ---------- Jubel bei großen Geschenken ----------
    this.federn = new Schwarm(federgeo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x555048 }), 70); this.konfetti = new Schwarm(new THREE.BoxGeometry(0.11, 0.07, 0.006), new THREE.MeshStandardMaterial({ metalness: 0.9, roughness: 0.28 }), 150); this.konfetti.glut = true; this.party = 0; this.partyBis = -1; this.rest = 0; this.bunt = [0xff8a3c, 0x6fd0ee, 0xffd9a0].map(f => { const l = new THREE.PointLight(f, 0, 14, 1.6); s.add(l); return l; }); s.add(this.federn.m, this.konfetti.m);
    // ---------- Das Huhn fliegt selbst: Draußen ziehen die Sterne vorbei und der Raum wackelt. fahrt.ziel 0 bis 1 ----------
    this.fahrt = new Folger(0, 0.9, 1); this.weg = 0; this.strich = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.03, 0.7), new THREE.MeshBasicMaterial({ color: 0xe6f4ff, transparent: true, opacity: 0, depthWrite: false }), 46); this.strich.frustumCulled = false; this.strich.visible = false; this.striche = Array.from({ length: 46 }, () => [z(), z(), 0.7 + z() * 0.8]); a.add(this.strich);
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
    const an = this.zeit < this.partyBis ? 1 : 0; this.party += (an - this.party) * Math.min(1, dt * 3.5); this.rest += dt * an; while (this.rest > 0.022) { this.rest -= 0.022; this.konfetti.wirf(V(wuerfel(-4.5, 5), 4.4, wuerfel(-1.5, 2.4)), V(wuerfel(-0.8, 0.8), wuerfel(-2.6, -1.4), 0), { g: wuerfel(0.8, 1.5), leben: 3, dreh: wuerfel(3, 8), farbe: [0xffd9a0, 0xc98a3a, 0xf2f6fa, 0x9fb6c6, 0xffb454, 0x6fd0ee][Math.floor(wuerfel(0, 6))] }); if (wuerfel() < 0.16) this.federstoss(1); }
    for (const q of this.federn.d) if (q.an) { q.v.x *= 1 - dt * 1.6; q.v.y = Math.max(q.v.y, -0.9); q.p.x += Math.sin(this.zeit * 3 + q.r.x) * dt * 0.7; } this.federn.schritt(dt); this.konfetti.schritt(dt);
  }
  // Erst das All vor dem Fenster, dann die Brücke davor
  male(r) { r.render(this.aussen, this.k); r.clearDepth(); r.render(this.s, this.k); }
  stelle() {
    ZEIT.value = this.zeit; this.erde.rotation.y = this.zeit * 0.006; const T = this.zeit, { fx, fy, fb, fh } = this.fenster, p = (T % 16) / 16 * 1.7 - 0.35; this.flug.position.set(fx - fb + p * fb * 2, fy - fh * 0.72 + p * fh * 1.5, -9); this.flug.children[1].scale.y = 1 + 0.18 * Math.sin(T * 31) * Math.sin(T * 17);
    const v = klemm(this.fahrt.y, 0, 1); this.strich.visible = v > 0.02; this.flug.visible = v < 0.25; if (this.strich.visible) { const m = new THREE.Matrix4(); this.strich.material.opacity = v * 0.9; this.striche.forEach(([a, b, q], i) => this.strich.setMatrixAt(i, m.makeScale(1, 0.25 + v * q, 1).setPosition(fx + (a - 0.5) * 2 * fb, fy + fh * 1.4 - ((b + this.weg * q) % 1) * fh * 2.8, -7))); this.strich.instanceMatrix.needsUpdate = true; }
    const [x, y, w, a, b, c] = this.kam.map(f => f.y); const w2 = this.party * 0.05 + v * 0.035; this.k.position.set(x + Math.sin(T * 23) * w2, y + Math.sin(T * 29) * w2, w); this.k.lookAt(a, b + Math.sin(T * 19) * w2 * 0.6, c); this.k.rotateZ(0.006 * Math.sin(T * 0.61) + 0.003 * Math.sin(T * 1.47 + 1)); this.federn.stelle(); this.konfetti.stelle(); this.bunt.forEach((l, i) => { const h = T * 2.6 + i * 2.09; l.position.set(Math.cos(h) * 4.2, 1.4 + Math.sin(h * 0.7) * 1.4, 2.6 + Math.sin(h) * 1.4); l.intensity = this.party * 13; }); this.unterPlan.constant = this.grenze.y; this.ueberPlan.constant = -this.grenze.y; this.knopf.position.y = -0.82 - klemm(this.druck.y, 0, 1) * 0.1;
  }
}
