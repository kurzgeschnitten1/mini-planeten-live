// Blenden zwischen zwei Szenen: Etwas zieht durchs Bild und deckt es in der Mitte ganz zu. Genau dann wechselt dahinter die Szene.
// Drei Sorten: eine Wand aus vielen Dingen (Ballons, Herzen, Eier), eine gezeichnete Fläche (Vorhang, Streifen) und ein großes Ding (rollender Planet).
// Eine neue Blende braucht einen Eintrag in arten, einen Klang mit demselben Namen (klaenge.js, klaenge/bauen.py) und ihren Namen in EFFEKTE (dienst/regie/leiter.mjs).
// node test/blenden_ansehen.mjs zeigt alle nebeneinander und prüft, dass in der Mitte nichts durchscheint
import { THREE, V, PI, t, netz, Kugel, Rohr, Kegel, Dreh, Stern, Herz, baumA, baumB, blume, haus, auf, hoehe } from './bausteine.js';
import { klemm, weich, wuerfel } from './huhn.js';
import { HH, federgeo, rakete, brenne } from './grundlagen.js';

const B = 540, H = HH / 2, MITTE = 0.5, LANG = 1.25;
const srgb = f => ({ value: new THREE.Color(f).convertLinearToSRGB() });
// Form auf Halbmesser 1 bringen und in die Mitte rücken
const eins = g => { g.computeBoundingBox(); const m = g.boundingBox.getCenter(V(0, 0, 0)), s = g.boundingBox.getSize(V(0, 0, 0)); g.translate(-m.x, -m.y, -m.z); const k = 2 / Math.max(s.x, s.y); g.scale(k, k, k); return g; };

// ---------- Wand aus vielen Dingen ----------
// Alles liegt so, als zöge es nach oben (Richtung +y), die ganze Wand ist dann gedreht. winkel: Richtung in Grad, 90 nach oben, 0 nach rechts, -90 nach unten
// aufrecht: Die Dinge selbst stehen trotzdem gerade. vorweg: Platz für etwas, das vor der Wand herfliegt
function wand(geo, mat, { spalten, zeilen, farben, grund, winkel = 90, gross, regung = null, tempo = null, aufrecht = true, vorweg = 0, unruhe = 1 }) {
  const a = winkel * PI / 180, quer = B * Math.abs(Math.sin(a)) + H * Math.abs(Math.cos(a)) + 150, laengs = B * Math.abs(Math.cos(a)) + H * Math.abs(Math.sin(a)), G = laengs * 1.44, n = spalten * zeilen, g = new THREE.Group(), m = new THREE.InstancedMesh(geo, mat, n), c = new THREE.Color(), d = [], o = new THREE.Object3D(), schief = a - PI / 2; m.frustumCulled = false;
  for (let i = 0; i < n; i++) { const x = ((i % spalten) + 0.5 + (Math.floor(i / spalten) % 2 ? 0.25 : -0.25) + wuerfel(-0.22, 0.22)) / spalten * 2 - 1, y = (Math.floor(i / spalten) + 0.5 + wuerfel(-0.3, 0.3)) / zeilen * 2 - 1; d.push({ x: x * quer, y: y * G, w: wuerfel(-300, 300), ph: wuerfel(0, 6.28), r: wuerfel(0, 6.28), dreh: wuerfel(-1, 1), g: wuerfel(...gross), tempo: tempo ? wuerfel(...tempo) : 0 }); m.setColorAt(i, c.set(farben[Math.floor(wuerfel(0, farben.length))])); }
  const f = new THREE.Mesh(new THREE.PlaneGeometry(2 * quer + 900, G * 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { a: srgb(grund[0]), b: srgb(grund[1]) }, vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 q; uniform vec3 a, b; void main(){ float d = abs(q.y - .5) * 2.; vec3 c = mix(b, a, smoothstep(.0, 1., d)); gl_FragColor = vec4(c, 1. - smoothstep(.77, .99, d)); }' })); f.position.z = -900; f.renderOrder = -1;
  g.add(f, m); g.rotation.z = schief; g.visible = false; const ganz = laengs + G + 170;
  return { g, G, stell(p, T) {
    const s = 2 * (p + 0.055 * Math.sin(p * PI * 2)) - 1, weg = s * (ganz + (s < 0 ? vorweg : 0)); g.position.set(Math.cos(a) * weg, Math.sin(a) * weg, 0);
    d.forEach((q, i) => { o.position.set(q.x + Math.sin(T * 3 + q.ph) * 16 * unruhe, q.y + Math.cos(T * 2.3 + q.ph) * 12 * unruhe + weg * q.tempo, q.w); o.rotation.set(0, 0, aufrecht ? -schief : 0); regung?.(o.rotation, q, T); o.scale.setScalar(q.g); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true;
  } };
}

// ---------- Gezeichnete Flächen ----------
// kern: füllt das ganze Bild. q läuft von -1 bis 1, p von 0 bis 1 (in der Mitte ist alles zu), t in Sekunden. zu() und auf() sind fertige Verläufe fürs Schließen und Öffnen
function flaeche(kern) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { p: { value: 0 }, t: { value: 0 } }, vertexShader: 'varying vec2 q; void main(){ q = uv * 2. - 1.; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 q; uniform float p, t; float h(vec2 v){ return fract(sin(dot(v, vec2(127.1, 311.7))) * 43758.5453); } float zu(){ return smoothstep(0., .43, p); } float auf(){ return smoothstep(.57, 1., p); } float offen(){ return p < .5 ? 1. - zu() : auf(); }
      vec3 bunt(float i){ return i < 1. ? vec3(1., .31, .55) : i < 2. ? vec3(1., .55, .18) : i < 3. ? vec3(1., .82, .2) : i < 4. ? vec3(.24, .8, .52) : i < 5. ? vec3(.2, .66, 1.) : vec3(.6, .37, 1.); } ${kern}` }));
  m.frustumCulled = false; m.visible = false; return { g: m, stell(p, T) { m.material.uniforms.p.value = p; m.material.uniforms.t.value = T; } };
}
const FLAECHEN = {
  // Theatervorhang: zwei Hälften mit Falten und goldenem Saum gehen zu und wieder auf
  vorhang: `void main(){ float e = 1.1 * offen(), x = abs(q.x) - e + .018 * sin(q.y * 5. + t * 7.) * step(.02, e); if (x < 0.) discard; float u = x / max(.12, 1.1 - e), f = sin(u * 27. + sin(q.y * 2.6 + t * 3.) * .5); vec3 c = mix(vec3(.45, .03, .12), vec3(.93, .17, .27), .5 + .5 * f);
    if (x < .04) c = vec3(1., .8, .22) * (.86 + .14 * sin(q.y * 90.)); float w = -.93 + .012 * sin(q.x * 40.); if (q.y < w) c = vec3(1., .78, .2) * (.72 + .28 * step(.45, fract(q.x * 46.))); else if (q.y < w + .02) c = vec3(.78, .5, .1); gl_FragColor = vec4(c, 1.); }`,
  // Kreisblende wie im alten Zeichentrick, außen Weltraum, am Rand ein goldener Ring
  iris: `void main(){ vec2 e = q * vec2(540., 672.) + vec2(0., 40.); float r = length(e), R = 920. * offen(), d = r - R, b = min(1., R / 120.); if (d < 0.) discard; vec2 z = floor(e / 26.), o = fract(e / 26.) - .5; float s = step(.93, h(z)) * smoothstep(.2, .05, length(o - (vec2(h(z + 7.), h(z + 3.)) - .5) * .6));
    vec3 c = mix(vec3(.24, .13, .55), vec3(.07, .04, .22), clamp(r / 800., 0., 1.)) + s * vec3(.9, .85, .7); if (d < 30. * b) c = vec3(1., .8, .2); else if (d < 52. * b) c = vec3(1., .5, .18); gl_FragColor = vec4(c, 1.); }`,
  // Bunte Bänder schießen abwechselnd von links und rechts herein
  streifen: `void main(){ vec2 e = q * vec2(540., 672.); float u = e.x * .88 + e.y * .47, v = -e.x * .47 + e.y * .88, n = floor((v + 900.) / 128.), o = fract((v + 900.) / 128.), k = h(vec2(n, 3.)), L = 800.; if (mod(n, 2.) > .5) u = -u; float f1 = -L - 80. + (2. * L + 170.) * smoothstep(k * .14, .28 + k * .14, p), f2 = -L - 80. + (2. * L + 170.) * smoothstep(.57 + k * .12, .87 + k * .12, p);
    if (u > f1 || u < f2) discard; vec3 c = bunt(mod(n, 6.)); c *= o < .1 ? .82 : o > .86 ? 1.12 : 1.; if (f1 - u < 34. || u - f2 < 34.) c = vec3(1.); gl_FragColor = vec4(min(c, 1.), 1.); }`,
  // Flug durch einen Sternentunnel: schließt von außen nach innen, öffnet sich aus der Mitte
  tunnel: `void main(){ vec2 e = q * vec2(540., 672.); float r = length(e) / 862., a = atan(e.y, e.x) / 6.2832 + .5, n = 84., k = floor(a * n), z = h(vec2(k, 1.)), y = fract(log(max(r, .012)) * .6 - t * (.9 + z) + z * 7.), s = smoothstep(.45, 1., y) * smoothstep(.5, .12, abs(fract(a * n) - .5)) * step(.3, z), R = 1.12 * offen();
    vec3 c = mix(vec3(.5, .72, 1.), vec3(.12, .07, .4), smoothstep(0., .7, r)); c = mix(c, mix(vec3(1.), vec3(1., .82, .5), step(.75, z)), s * (.3 + .7 * min(1., r * 1.6))); gl_FragColor = vec4(c, smoothstep(R - .1, R + .001, r)); }`,
  // Low-Poly-Dreiecke wachsen von unten links nach oben rechts zu und schrumpfen wieder weg
  dreiecke: `void main(){ vec2 e = q * vec2(540., 672.); float g = 190.; vec2 s = vec2(e.x - e.y * .57735, e.y * 1.1547) / g, z = floor(s), f = fract(s); float o = step(1., f.x + f.y); vec3 b = o < .5 ? vec3(f, 1. - f.x - f.y) : vec3(1. - f, f.x + f.y - 1.); float m = min(b.x, min(b.y, b.z)) * 3., k = h(z + o * 37.), w = clamp(((z.x + z.y * .5 + .5) * g + z.y * .866 * g + 1212.) / 2424., 0., 1.);
    float ein = clamp((p - w * .2 - k * .07) / .15, 0., 1.), aus = clamp((p - .57 - w * .2 - k * .07) / .15, 0., 1.); if (m < 1. - ein - .001 || m < aus * 1.001 - .001 || aus >= 1.) discard; vec3 c = bunt(floor(h(z * 1.7 + o * 11.) * 6.)); gl_FragColor = vec4(min(c * (.86 + .24 * h(z + o * 5.)), 1.), 1.); }`,
  // Eine Welle steigt von unten auf und läuft oben wieder ab
  welle: `void main(){ float x = q.x * 540., y = q.y * 672. + 672., oben = -150. + 1700. * zu() + sin(x * .011 + t * 8.) * 38. + sin(x * .023 - t * 6.) * 18., unten = -150. + 1700. * auf() + sin(x * .013 - t * 7.) * 38. + sin(x * .027 + t * 5.) * 14.; if (y > oben || y < unten) discard; float d = min(oben - y, y - unten);
    vec3 c = mix(vec3(.08, .42, .86), vec3(.16, .78, .95), clamp(y / 1344., 0., 1.)); c = mix(c, vec3(.5, .93, 1.), .4 * step(.8, sin(y * .021 + sin(x * .012 + t * 3.) * 1.7 - t * 4.))); vec2 z = floor(vec2(x, y - t * 420.) / 90.), o = fract(vec2(x, y - t * 420.) / 90.) - .5; float r = length(o - (vec2(h(z), h(z + 5.)) - .5) * .5), g = .1 + .14 * h(z + 9.);
    if (h(z + 2.) > .55 && r < g) c = mix(c, vec3(1.), r > g * .76 ? .8 : .22); if (d < 26. + 12. * sin(x * .05 + t * 9.)) c = vec3(1.); else if (d < 60. + 16. * sin(x * .04 - t * 7.)) c = mix(c, vec3(1.), .45); gl_FragColor = vec4(c, 1.); }`,
};

// ---------- Ein ganzer Planet rollt vorbei ----------
function rollt() {
  const R = 1000, k = new THREE.IcosahedronGeometry(1, 9), P = k.attributes.position, v = V(0, 0, 0); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).normalize(); const h = hoehe(v); v.multiplyScalar(1 + (h < -0.35 ? -0.012 : Math.min(0.03, (h + 0.35) * 0.024))); P.setXYZ(i, v.x, v.y, v.z); }
  const teile = [t(k, m => { const h = hoehe(m.clone().normalize()); return h < -0.35 ? 0x35a7ee : h < -0.17 ? 0xf6dc93 : h > 0.95 ? 0x56b24a : 0x7ed056; }, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0.05)], arten = [baumA, baumB, blume(0xff6fae), baumB, haus(0xfff1d8, 0xe4573d), blume(0xffffff)], da = [];
  for (let i = 0; i < 900 && da.length < 64; i++) { const r = V(wuerfel(-1, 1), wuerfel(-1, 1), wuerfel(-0.15, 0.75)).normalize(); if (hoehe(r) < -0.1 || da.some(q => q.angleTo(r) < 0.2)) continue; teile.push(...auf(arten[da.length % arten.length], r, 1.005, 0.085 + 0.03 * (i % 3), i)); da.push(r); }
  const o = netz(teile, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })), g = new THREE.Group(); o.castShadow = o.receiveShadow = false; o.scale.setScalar(R); g.add(o); g.visible = false;
  return { g, stell(p) { const s = 2 * (p + 0.055 * Math.sin(p * PI * 2)) - 1, x = -s * (B + R + 190); g.position.set(x, Math.abs(Math.sin(s * PI * 1.5)) * 26 - 13, 0); g.rotation.z = -x / R; } };
}

export class Blenden {
  constructor() {
    this.s = new THREE.Scene(); this.k = new THREE.OrthographicCamera(-B, B, H, -H, -3000, 3000); const a = new THREE.DirectionalLight(0xffffff, 2.4); a.position.set(-0.5, 1, 1.2); this.s.add(a, new THREE.HemisphereLight(0xffffff, 0xb9a0ff, 1.9)); this.lauf = null;
    const hart = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 90, specular: 0x666666 }), kantig = new THREE.MeshPhongMaterial({ vertexColors: true, flatShading: true, shininess: 90, specular: 0x888888 }), flach = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x4a443c }), leucht = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), wolke = new THREE.MeshLambertMaterial({ flatShading: true, emissive: 0x6a5fa8 });
    const kug = new THREE.SphereGeometry(1, 20, 14).toNonIndexed(), pb = kug.attributes.position; for (let i = 0; i < pb.count; i++) { const y = pb.getY(i); pb.setY(i, y * 1.16 - (y < 0 ? y * y * 0.12 : 0)); }
    // Runde Dinge brauchen weiche Flächen: Die Senkrechten zeigen von der Mitte weg
    const rund = (g, hoch, bis = Infinity) => { const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < Math.min(p.count, bis); i++) { const v = V(p.getX(i), p.getY(i) / hoch, p.getZ(i)).normalize(); n.setXYZ(i, v.x, v.y, v.z); } return g; };
    const ballon = (() => { const g = netz([t(kug, 0xffffff), t(Kegel(0.13, 0.2, 7), 0xffffff, [0, -1.26, 0]), t(Rohr(0.012, 0.012, 1.4, 4), 0xffffff, [0, -2.0, 0]), t(Kugel(0.2, 2), 0xffffff, [-0.42, 0.55, 0.72], [0, 0, 0.5], [1.5, 0.8, 0.4])]).geometry; g.computeVertexNormals(); return rund(g, 1.3, pb.count); })();
    const schnuppe = netz([t(Stern(), 0xffffff), t(Kegel(0.62, 5.2, 4), 0xffffff, [0, -3.0, -0.1], [PI, PI / 4, 0], [1, 1, 0.08])]).geometry;
    // Osterei mit drei dunkleren Bändern
    const ei = (() => { const k = Dreh(Array.from({ length: 13 }, (_, i) => { const u = i / 12 * PI; return [Math.max(0.001, Math.sin(u) * 0.8), -Math.cos(u) * (u < PI / 2 ? 0.92 : 1.16)]; }), 16), g = t(k, m => Math.abs(m.y - 0.1) < 0.12 || Math.abs(m.y - 0.62) < 0.1 || Math.abs(m.y + 0.45) < 0.1 ? 0xa8a0b8 : 0xffffff); return rund(g, 1.3); })();
    const kristall = eins(netz([t(Rohr(0.42, 0.5, 1.1, 6), 0xffffff, [0, 0, 0]), t(Kegel(0.42, 0.75, 6), 0xf0f0ff, [0, 0.92, 0]), t(Kegel(0.5, 0.45, 6), 0xd8d8f0, [0, -0.77, 0], [PI, 0, 0])]).geometry);
    const bluete = eins(netz([...[0, 1, 2, 3, 4, 5].map(i => t(Kugel(0.44, 1), 0xffffff, [Math.cos(i * 1.047) * 0.62, Math.sin(i * 1.047) * 0.62, 0], [0, 0, i * 1.047], [1.05, 0.72, 0.34])), t(Kugel(0.36, 1), 0xffe27a, [0, 0, 0.16], [0, 0, 0], [1, 1, 0.6])]).geometry), herz = eins(t(Herz(), 0xffffff));
    // Seifenblase: innen fast durchsichtig, am Rand schillernd
    const seife = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec3 n; varying vec3 f; void main(){ n = normalize(position); f = instanceColor; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 n; varying vec3 f; void main(){ float r = 1. - abs(n.z), g = smoothstep(.12, .0, distance(n.xy, vec2(-.42, .5))); vec3 c = mix(f, .5 + .5 * cos(6.28 * (r * 1.3 + n.y * .35 + vec3(0., .33, .67))), .45); gl_FragColor = vec4(mix(c, vec3(1.), g), clamp(.16 + .85 * r * r + g, 0., 1.)); }' });
    const schaukelt = (w, tempo = 2.6) => (r, q, T) => { r.z += Math.sin(T * tempo + q.ph) * w; }, taumelt = tempo => (r, q, T) => { r.set(q.ph + T * tempo * (0.6 + Math.abs(q.dreh)), q.r + T * tempo * 0.8 * q.dreh, q.r + q.dreh * T * 2); }, dreht = tempo => (r, q, T) => { r.z += q.r + q.dreh * T * tempo; };
    const PASTELL = [0xff9ec4, 0xffd66b, 0x8fd8ff, 0xa6e88a, 0xc9a6ff, 0xffb08a], KRAEFTIG = [0xff4f8b, 0xffc928, 0x3f8cff, 0x35c27a, 0xff7a2f, 0x9b5cff, 0x35e0e8];
    this.arten = {
      ballons: wand(ballon, hart, { spalten: 7, zeilen: 11, farben: KRAEFTIG, grund: [0xff8fc0, 0xffb0d4], gross: [125, 165], regung: schaukelt(0.12) }),
      federn: wand(federgeo, flach, { spalten: 13, zeilen: 19, farben: [0xffffff, 0xfff3e0, 0xfffaf0, 0xffe9c8], grund: [0xfff3df, 0xfffaf0], winkel: -90, gross: [95, 150], regung: (r, q, T) => r.set(Math.sin(T * 4 + q.ph) * 0.7, Math.cos(T * 3 + q.ph) * 0.7, q.r + q.dreh * 2.2 * T) }),
      sternschnuppen: wand(schnuppe, leucht, { spalten: 17, zeilen: 19, farben: [0xffffff, 0xffe27a, 0x9fe4ff, 0xffc4f0, 0xfff6c8], grund: [0x5a4fe0, 0x20277f], winkel: -121, gross: [24, 66], aufrecht: false, tempo: [0, 0.35] }),
      rauch: wand(Kugel(1, 2), wolke, { spalten: 8, zeilen: 12, farben: [0xffffff, 0xf0ecff, 0xe2dcff, 0xfff4e6], grund: [0xefeaff, 0xffffff], gross: [120, 185], regung: dreht(1) }),
      herzen: wand(herz, hart, { spalten: 8, zeilen: 11, farben: [0xff3f6e, 0xff6f9f, 0xff9ec4, 0xff2f55, 0xffffff], grund: [0xff7fae, 0xffb3d0], gross: [80, 135], regung: schaukelt(0.32, 3.4), unruhe: 1.5 }),
      eier: wand(ei, hart, { spalten: 8, zeilen: 11, farben: PASTELL, grund: [0xffe08a, 0xfff1c4], winkel: -90, gross: [92, 128], regung: dreht(3.4) }),
      kristalle: wand(kristall, kantig, { spalten: 10, zeilen: 11, farben: [0x5ce1ff, 0xff7ad0, 0x9b7bff, 0x7bf0d8, 0xd8f6ff], grund: [0x3b2fb8, 0x6a4fe6], winkel: 62, gross: [90, 150], aufrecht: false, regung: (r, q, T) => { r.y = q.r + T * 3; r.z += q.dreh * 0.35; }, tempo: [0, 0.12] }),
      blumen: wand(bluete, flach, { spalten: 8, zeilen: 11, farben: [0xffffff, 0xff7ab8, 0xffb13d, 0xb98cff, 0x7fd4ff, 0xff6a6a], grund: [0x6fce62, 0x9be57f], winkel: 180, gross: [95, 140], regung: dreht(3) }),
      konfetti: wand(t(new THREE.BoxGeometry(1.5, 1, 0.06), 0xffffff), flach, { spalten: 17, zeilen: 24, farben: KRAEFTIG, grund: [0x5b34d8, 0x8b52f0], winkel: -90, gross: [38, 66], regung: taumelt(5), tempo: [-0.1, 0.16], unruhe: 2 }),
      blasen: wand(new THREE.SphereGeometry(1, 22, 14), seife, { spalten: 8, zeilen: 12, farben: [0xffb8ec, 0xa8ecff, 0xd8c4ff, 0xfff2b0], grund: [0x59b8f2, 0x9fe0ff], gross: [60, 150], tempo: [-0.08, 0.12], unruhe: 2 }),
      schweif: wand(Kugel(1, 2), wolke, { spalten: 10, zeilen: 12, farben: [0xffffff, 0xfff0e0, 0xffd9b0, 0xe8e2ff], grund: [0xffe2c0, 0xffffff], winkel: 58, gross: [120, 190], regung: dreht(1), vorweg: 700 }),
      rollt: rollt(), ...Object.fromEntries(Object.entries(FLAECHEN).map(([n, kern]) => [n, flaeche(kern)])),
    };
    // Vor dem Qualm fliegt eine große Rakete her
    const w = this.arten.schweif, r = rakete(0xffffff, 0xff4d4d, 120); r.position.set(0, w.G + 330, 700); w.g.add(r); const alt = w.stell; w.stell = (p, T) => { alt(p, T); r.rotation.y = T * 2.4; brenne(r, T, 1); };
    for (const x of Object.values(this.arten)) this.s.add(x.g);
    // Lichtblitz: weich und einmalig, flackert nie
    this.blitz = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { p: { value: 0 }, aus: { value: 1 }, w: { value: 0 } }, vertexShader: 'varying vec2 q; void main(){ q = uv * 2. - 1.; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'varying vec2 q; uniform float p, aus, w; void main(){ vec2 e = q * vec2(.8, 1.); float d = length(e), h = atan(e.y, e.x); float s = .5 + .5 * sin(h * 14. + w) * sin(h * 9. - w * .7); float a = clamp(p * 2.5 - d * (1. - p) * 1.6 - s * .5 * (1. - p), 0., 1.); a = a * a * (3. - 2. * a); vec3 c = mix(vec3(1., .74, .38), vec3(1., .95, .8), clamp(1.15 - d * .75 + s * .18, 0., 1.)); gl_FragColor = vec4(c, a * aus * mix(1., smoothstep(0., .9, aus + s * .35), 1. - aus)); }' })); this.blitz.frustumCulled = false; this.blitz.visible = false; this.s.add(this.blitz);
  }
  // Sekunden bis zu dem Augenblick, in dem alles zugedeckt ist
  static halb(name) { return name === 'lichtblitz' ? 0.85 * 0.42 : LANG * MITTE; }
  // tausch: läuft, wenn alles zugedeckt ist. Ergebnis: So viele Sekunden dauert es bis dahin
  starte(name, tausch) { if (this.lauf) { if (!this.lauf.weg) this.lauf.tausch(); this.ende(); } if (name !== 'lichtblitz' && !this.arten[name]) name = this.irgendeine(); this.lauf = { name, t: 0, dauer: name === 'lichtblitz' ? 0.85 : LANG, tausch, weg: false }; return Blenden.halb(name); }
  irgendeine() { const l = Object.keys(this.arten); return l[Math.floor(Math.random() * l.length)]; }
  ende() { for (const a of Object.values(this.arten)) a.g.visible = false; this.blitz.visible = false; this.lauf = null; }
  schritt(dt) { const l = this.lauf; if (!l) return; l.t += dt; if (!l.weg && l.t >= Blenden.halb(l.name)) { l.weg = true; l.tausch(); } if (l.t >= l.dauer) this.ende(); }
  stelle() {
    const l = this.lauf; if (!l) return; const p = klemm(l.t / l.dauer); if (l.name === 'lichtblitz') { this.blitz.visible = true; const u = this.blitz.material.uniforms; u.p.value = weich(0, 0.4, p); u.aus.value = 1 - weich(0.42, 0.97, p); u.w.value = l.t * 1.5; return; }
    const a = this.arten[l.name]; a.g.visible = true; a.stell(p, l.t);
  }
}
