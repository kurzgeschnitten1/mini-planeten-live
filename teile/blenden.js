// Blenden zwischen zwei Szenen: Etwas zieht durchs Bild und deckt es in der Mitte ganz zu. Genau dann wechselt dahinter die Szene.
// Drei Sorten: eine Wand aus vielen Dingen (Metallkugeln, Hitzekacheln, Asteroiden), eine gezeichnete Fläche (Schott, Schienen) und ein großes Ding (rollender Planet).
// Die Namen stammen noch aus der ersten Fassung, an ihnen hängen die Klänge: ballons sind Metallkugeln, herzen Hitzekacheln, eier Asteroiden, blumen Zahnräder, konfetti Goldfolie, vorhang ein Schott
// Eine neue Blende braucht einen Eintrag in arten, einen Klang mit demselben Namen (klaenge.js, klaenge/bauen.py) und ihren Namen in EFFEKTE (dienst/regie/leiter.mjs).
// node test/blenden_ansehen.mjs zeigt alle nebeneinander und prüft, dass in der Mitte nichts durchscheint
import { THREE, V, PI, t, netz, Kugel, Rohr, Kegel, baumA, baumB, haus, auf, hoehe } from './bausteine.js';
import { klemm, weich, wuerfel } from './huhn.js';
import { HH, federgeo, rakete, brenne } from './grundlagen.js';
import { verfilme } from './film.js';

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
      vec3 bunt(float i){ return i < 1. ? vec3(.16, .19, .25) : i < 2. ? vec3(.55, .30, .15) : i < 3. ? vec3(.27, .32, .40) : i < 4. ? vec3(.10, .12, .17) : i < 5. ? vec3(.20, .36, .46) : vec3(.40, .44, .50); } float buerste(vec2 e){ return .86 + .14 * h(vec2(floor(e.x * .35), floor(e.y * .04))) + .05 * sin(e.y * .7); } ${kern}` }));
  m.frustumCulled = false; m.visible = false; return { g: m, stell(p, T) { m.material.uniforms.p.value = p; m.material.uniforms.t.value = T; } };
}
const FLAECHEN = {
  // Schott: zwei schwere Torhälften mit Streben, Warnstreifen und einer Fuge, aus der Licht kommt
  vorhang: `void main(){ vec2 e = q * vec2(540., 672.); float o = 1.1 * offen(), zahn = .05 * (step(.5, fract(q.y * 2.2)) - .5), re = q.x - o - zahn, li = -q.x - o + zahn, x = max(re, li), seite = re > li ? 1. : -1.; if (x < 0.) discard; float u = x * 540.; vec3 c = mix(vec3(.13, .15, .19), vec3(.30, .34, .40), .5 + .5 * sin(e.y * .0045 + 1.)) * buerste(e.yx);
    vec2 f = vec2(u, e.y + 1000.); float fuge = min(abs(fract(f.x / 190.) - .5) * 190., abs(fract(f.y / 224.) - .5) * 224.); c *= mix(.35, 1., smoothstep(0., 5., fuge)); c += .16 * smoothstep(9., 5., abs(fuge - 9.)); vec2 n = (fract(f / vec2(190., 224.)) - .5) * vec2(190., 224.); c *= mix(.5, 1., smoothstep(6., 9., distance(abs(n), vec2(74., 91.)))); c += .2 * smoothstep(6., 3., distance(abs(n), vec2(74., 91.)));
    if (x * 540. < 46.) { float w = fract((e.y + seite * u) / 74.); c = mix(vec3(.06, .065, .08), vec3(.86, .52, .12), step(.5, w)) * (.75 + .25 * smoothstep(0., 40., x * 540.)); } float zuu = smoothstep(.06, .0, o); c += vec3(1., .72, .38) * exp(-x * 540. * .09) * (1. - .55 * zuu); gl_FragColor = vec4(c, 1.); }`,
  // Mechanische Irisblende: acht Lamellen aus dunklem Stahl drehen sich zu und wieder auf
  iris: `void main(){ vec2 e = q * vec2(540., 672.) + vec2(0., 40.); float R = 920. * offen(), dreh = (1. - offen()) * 1.1, a = atan(e.y, e.x) + dreh, n = 8., k = floor(a / 6.2832 * n), m = (k + .5) / n * 6.2832 - dreh; vec2 r = vec2(cos(m), sin(m)), s = vec2(-r.y, r.x); float d = dot(e, r) - R * .93; if (d < 0.) discard; float t2 = dot(e, s);
    vec3 c = mix(vec3(.11, .125, .16), vec3(.34, .38, .45), h(vec2(mod(k, 8.), 4.)) * .7 + .15) * buerste(vec2(t2 + d * .6, d)); c *= .72 + .28 * smoothstep(-260., 260., t2 + d * .4); float kante = abs(a / 6.2832 * n - k - .5) * 2.; c *= mix(1., .45, smoothstep(.93, 1., kante)); c += vec3(.9, .95, 1.) * .35 * exp(-d * .12); c += vec3(1., .6, .25) * .5 * exp(-d * .035) * smoothstep(0., 260., R); gl_FragColor = vec4(c, 1.); }`,
  // Schienen aus Stahl und Kupfer schießen abwechselnd von links und rechts herein, vorne glühen sie
  streifen: `void main(){ vec2 e = q * vec2(540., 672.); float u = e.x * .88 + e.y * .47, v = -e.x * .47 + e.y * .88, n = floor((v + 900.) / 128.), o = fract((v + 900.) / 128.), k = h(vec2(n, 3.)), L = 800.; if (mod(n, 2.) > .5) u = -u; float f1 = -L - 80. + (2. * L + 170.) * smoothstep(k * .14, .28 + k * .14, p), f2 = -L - 80. + (2. * L + 170.) * smoothstep(.57 + k * .12, .87 + k * .12, p);
    if (u > f1 || u < f2) discard; vec3 c = bunt(mod(n, 6.)) * buerste(vec2(u, v)); c *= o < .05 ? .3 : o > .9 ? 1.35 : .8 + .35 * o; c += vec3(1., .66, .3) * (exp(-(f1 - u) * .03) + exp(-(u - f2) * .03)); gl_FragColor = vec4(min(c, 1.), 1.); }`,
  // Flug durch einen Sternentunnel: schließt von außen nach innen, öffnet sich aus der Mitte
  tunnel: `void main(){ vec2 e = q * vec2(540., 672.); float r = length(e) / 862., a = atan(e.y, e.x) / 6.2832 + .5, n = 84., k = floor(a * n), z = h(vec2(k, 1.)), y = fract(log(max(r, .012)) * .6 - t * (.9 + z) + z * 7.), s = smoothstep(.45, 1., y) * smoothstep(.5, .12, abs(fract(a * n) - .5)) * step(.3, z), R = 1.12 * offen();
    vec3 c = mix(vec3(.42, .56, .72), vec3(.015, .025, .055), smoothstep(0., .6, r)); c = mix(c, mix(vec3(1.), vec3(1., .82, .5), step(.75, z)), s * (.3 + .7 * min(1., r * 1.6))); gl_FragColor = vec4(c, smoothstep(R - .1, R + .001, r)); }`,
  // Titanplatten wachsen von unten links nach oben rechts zu und schrumpfen wieder weg
  dreiecke: `void main(){ vec2 e = q * vec2(540., 672.); float g = 190.; vec2 s = vec2(e.x - e.y * .57735, e.y * 1.1547) / g, z = floor(s), f = fract(s); float o = step(1., f.x + f.y); vec3 b = o < .5 ? vec3(f, 1. - f.x - f.y) : vec3(1. - f, f.x + f.y - 1.); float m = min(b.x, min(b.y, b.z)) * 3., k = h(z + o * 37.), w = clamp(((z.x + z.y * .5 + .5) * g + z.y * .866 * g + 1212.) / 2424., 0., 1.);
    float ein = clamp((p - w * .2 - k * .07) / .15, 0., 1.), aus = clamp((p - .57 - w * .2 - k * .07) / .15, 0., 1.); if (m < 1. - ein - .001 || m < aus * 1.001 - .001 || aus >= 1.) discard; vec3 c = mix(vec3(.15, .175, .22), vec3(.42, .47, .54), h(z * 1.7 + o * 11.)); c = mix(c, vec3(.5, .29, .15), step(.86, h(z + o * 23.))) * (.8 + .3 * h(z + o * 5.)) * buerste(e); c *= mix(.45, 1., smoothstep(.02, .07, m)); c += vec3(1., .62, .28) * smoothstep(.10, .0, abs(m - (1. - ein))) * (1. - ein); gl_FragColor = vec4(min(c, 1.), 1.); }`,
  // Dunkles Wasser steigt von unten auf und läuft oben wieder ab
  welle: `void main(){ float x = q.x * 540., y = q.y * 672. + 672., oben = -150. + 1700. * zu() + sin(x * .011 + t * 8.) * 38. + sin(x * .023 - t * 6.) * 18., unten = -150. + 1700. * auf() + sin(x * .013 - t * 7.) * 38. + sin(x * .027 + t * 5.) * 14.; if (y > oben || y < unten) discard; float d = min(oben - y, y - unten);
    vec3 c = mix(vec3(.012, .045, .085), vec3(.05, .21, .29), clamp(y / 1344., 0., 1.)); c = mix(c, vec3(.22, .48, .56), .22 * smoothstep(.2, 1., sin(y * .016 + sin(x * .007 + t * 2.) * 2.6 - t * 3.)) * smoothstep(-.4, 1., sin(x * .011 - y * .006 + t))); vec2 z = floor(vec2(x, y - t * 420.) / 90.), o = fract(vec2(x, y - t * 420.) / 90.) - .5; float r = length(o - (vec2(h(z), h(z + 5.)) - .5) * .5), g = .1 + .14 * h(z + 9.);
    if (h(z + 2.) > .55 && r < g) c = mix(c, vec3(.7, .9, .95), r > g * .8 ? .45 : .06); c = mix(c, vec3(.82, .93, .96), .9 * exp(-max(0., d - 6. * sin(x * .05 + t * 9.)) * .055)); gl_FragColor = vec4(c, 1.); }`,
};

// ---------- Ein ganzer Planet rollt vorbei ----------
function rollt() {
  const R = 1000, k = new THREE.IcosahedronGeometry(1, 9), P = k.attributes.position, v = V(0, 0, 0); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).normalize(); const h = hoehe(v); v.multiplyScalar(1 + (h < -0.35 ? -0.012 : Math.min(0.03, (h + 0.35) * 0.024))); P.setXYZ(i, v.x, v.y, v.z); }
  const teile = [t(k, m => { const h = hoehe(m.clone().normalize()); return h < -0.35 ? 0x2a5f80 : h < -0.17 ? 0xb5a284 : h > 0.95 ? 0x8a837a : h > 0.5 ? 0x6c7355 : 0x78804f; }, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0.05)], fels = [t(Kugel(0.62, 1), 0x8d867c, [0, 0.2, 0], [0.4, 0.3, 0], [1.2, 0.8, 1], 0.12), t(Kugel(0.34, 0), 0x6f6962, [0.6, 0.1, 0.2], [0, 0.5, 0.3], [1, 0.9, 1], 0.1)], arten = [baumA, fels, baumA, baumB, fels, haus(0xd8d4c8, 0x8a5a44)], da = [];
  for (let i = 0; i < 900 && da.length < 64; i++) { const r = V(wuerfel(-1, 1), wuerfel(-1, 1), wuerfel(-0.15, 0.75)).normalize(); if (hoehe(r) < -0.1 || da.some(q => q.angleTo(r) < 0.2)) continue; teile.push(...auf(arten[da.length % arten.length], r, 1.005, 0.085 + 0.03 * (i % 3), i)); da.push(r); }
  const o = netz(teile, verfilme(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }))), g = new THREE.Group(); o.castShadow = o.receiveShadow = false; o.scale.setScalar(R); g.add(o); g.visible = false;
  return { g, stell(p) { const s = 2 * (p + 0.055 * Math.sin(p * PI * 2)) - 1, x = -s * (B + R + 190); g.position.set(x, Math.abs(Math.sin(s * PI * 1.5)) * 26 - 13, 0); g.rotation.z = -x / R; } };
}

export class Blenden {
  constructor() {
    this.s = new THREE.Scene(); this.k = new THREE.OrthographicCamera(-B, B, H, -H, -3000, 3000); const a = new THREE.DirectionalLight(0xfff0dc, 3.6); a.position.set(-0.8, 1, 1.0); const a2 = new THREE.DirectionalLight(0x6f9fe0, 1.4); a2.position.set(1, -0.6, 0.4); this.s.add(a, a2, new THREE.HemisphereLight(0xbcd0f0, 0x2a2c38, 0.9)); this.lauf = null;
    // Poliertes Metall: spiegelt einen dunklen Raum mit einem hellen Streifen
    const metall = (o = {}) => { const m = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 120, specular: 0x8a8478, ...o }); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `vec3 sp = reflect(vec3(0., 0., -1.), normal); float hh = sp.y * .5 + .5; outgoingLight = outgoingLight * .55 + diffuseColor.rgb * (mix(vec3(.05, .055, .075), vec3(.35, .42, .55), smoothstep(.3, 1., hh)) + vec3(1.5, 1.35, 1.15) * smoothstep(.16, .0, abs(sp.x * .8 + sp.y * .5 - .3)) + vec3(.55, .3, .12) * smoothstep(.3, .0, hh));\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'blende-metall'; return m; };
    const hart = metall(), kantig = metall({ flatShading: true }), stein = verfilme(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })), flach = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x4a443c }), leucht = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), wolke = new THREE.MeshLambertMaterial({ emissive: 0x23242c });
    const kug = new THREE.SphereGeometry(1, 20, 14).toNonIndexed(), pb = kug.attributes.position; for (let i = 0; i < pb.count; i++) { const y = pb.getY(i); pb.setY(i, y * 1.16 - (y < 0 ? y * y * 0.12 : 0)); }
    // Runde Dinge brauchen weiche Flächen: Die Senkrechten zeigen von der Mitte weg
    const rund = (g, hoch, bis = Infinity) => { const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < Math.min(p.count, bis); i++) { const v = V(p.getX(i), p.getY(i) / hoch, p.getZ(i)).normalize(); n.setXYZ(i, v.x, v.y, v.z); } return g; };
    // Metallkugel mit Äquatorring, wie eine alte Raumsonde
    const ballon = (() => { const g = netz([t(new THREE.SphereGeometry(1, 24, 16).toNonIndexed(), 0xffffff)]).geometry; rund(g, 1); const r = t(new THREE.TorusGeometry(1.02, 0.07, 8, 36), 0x6a6f7a, [0, 0, 0], [PI / 2 + 0.3, 0, 0.2]); return netz([g, r]).geometry; })();
    const schnuppe = netz([t(Kugel(0.5, 1), 0xffffff), t(Kegel(0.42, 7.5, 4), 0xffd9a8, [0, -3.9, -0.1], [PI, PI / 4, 0], [1, 1, 0.08])]).geometry;
    // Asteroid: kantiger Brocken mit Mulden
    const ei = (() => { const k = new THREE.IcosahedronGeometry(1, 3), P = k.attributes.position, v = V(0, 0, 0); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).normalize(); const h = hoehe(v.clone().multiplyScalar(1.4)), m = Math.max(0, 0.34 - v.distanceTo(V(0.3, 0.4, 0.86).normalize())) + Math.max(0, 0.28 - v.distanceTo(V(-0.6, -0.1, 0.78).normalize())); v.multiplyScalar(0.94 + h * 0.13 - m * 0.55); P.setXYZ(i, v.x * 1.06, v.y * 0.92, v.z); } return t(k, 0xffffff, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0.1); })();
    const kristall = eins(netz([t(Rohr(0.42, 0.5, 1.1, 6), 0xffffff, [0, 0, 0]), t(Kegel(0.42, 0.75, 6), 0xf0f0ff, [0, 0.92, 0]), t(Kegel(0.5, 0.45, 6), 0xd8d8f0, [0, -0.77, 0], [PI, 0, 0])]).geometry);
    // Zahnrad und sechseckige Hitzekachel mit glühendem Rand
    const bluete = eins(netz([t(new THREE.TorusGeometry(0.72, 0.2, 6, 30), 0xffffff, [0, 0, 0], [0, 0, 0], [1, 1, 0.9]), ...Array.from({ length: 12 }, (_, i) => t(new THREE.BoxGeometry(0.2, 0.24, 0.3), 0xe8ecf2, [Math.cos(i * PI / 6) * 0.98, Math.sin(i * PI / 6) * 0.98, 0], [0, 0, i * PI / 6 - PI / 2])), ...[0, 1, 2].map(i => t(new THREE.BoxGeometry(0.15, 1.35, 0.16), 0xd0d5de, [0, 0, 0], [0, 0, i * PI / 3])), t(Rohr(0.24, 0.24, 0.36, 12), 0xaeb4c0, [0, 0, 0], [PI / 2, 0, 0])]).geometry);
    const herz = eins(netz([t(Rohr(0.86, 1, 0.26, 6), 0xffffff, [0, 0, 0], [PI / 2, 0, 0]), t(Rohr(0.5, 0.56, 0.12, 6), 0x8a8f9a, [0, 0, 0.17], [PI / 2, 0, 0])]).geometry);
    // Seifenblase: innen fast durchsichtig, am Rand schillernd
    const seife = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec3 n; varying vec3 f; void main(){ n = normalize(position); f = instanceColor; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 n; varying vec3 f; void main(){ float r = 1. - abs(n.z), g = smoothstep(.12, .0, distance(n.xy, vec2(-.42, .5))); vec3 c = mix(f, .5 + .5 * cos(6.28 * (r * 1.3 + n.y * .35 + vec3(0., .33, .67))), .22); gl_FragColor = vec4(mix(c, vec3(1.), g), clamp(.16 + .85 * r * r + g, 0., 1.)); }' });
    // Qualm: Kugel mit vielen Beulen, weich beleuchtet
    const qualm = (() => { const g = new THREE.SphereGeometry(1, 20, 14), P = g.attributes.position, v = V(0, 0, 0), b = Array.from({ length: 17 }, (_, i) => { const y = 1 - 2 * (i + 0.5) / 17, r = Math.sqrt(1 - y * y), a = i * 2.4; return V(Math.cos(a) * r, y, Math.sin(a) * r); }); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).normalize(); const d = Math.max(...b.map(q => v.dot(q))); v.multiplyScalar(0.84 + 0.26 * Math.sqrt(Math.max(0, d - 0.72) / 0.28)); P.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; })();
    const schaukelt = (w, tempo = 2.6) => (r, q, T) => { r.z += Math.sin(T * tempo + q.ph) * w; }, taumelt = tempo => (r, q, T) => { r.set(q.ph + T * tempo * (0.6 + Math.abs(q.dreh)), q.r + T * tempo * 0.8 * q.dreh, q.r + q.dreh * T * 2); }, dreht = tempo => (r, q, T) => { r.z += q.r + q.dreh * T * tempo; };
    const GESTEIN = [0x6a6470, 0x857a72, 0x57606e, 0x8f7f6c, 0x4a4650], EDEL = [0xd9dee6, 0xe2b36a, 0x9aa6b8, 0xc98352, 0x6f7f96, 0xf0f2f6];
    this.arten = {
      ballons: wand(ballon, hart, { spalten: 7, zeilen: 11, farben: EDEL, grund: [0x141a26, 0x2a3446], gross: [110, 165], regung: schaukelt(0.35, 1.4) }),
      federn: wand(federgeo, flach, { spalten: 13, zeilen: 19, farben: [0xf4efe6, 0xe6dccb, 0xfaf7f0, 0xd9c8ae], grund: [0x3a3632, 0x6a6258], winkel: -90, gross: [95, 150], regung: (r, q, T) => r.set(Math.sin(T * 4 + q.ph) * 0.7, Math.cos(T * 3 + q.ph) * 0.7, q.r + q.dreh * 2.2 * T) }),
      sternschnuppen: wand(schnuppe, leucht, { spalten: 17, zeilen: 19, farben: [0xffffff, 0xffe2b8, 0xbfe0f5, 0xffc890, 0xf4f0ff], grund: [0x0a1430, 0x04070f], winkel: -121, gross: [24, 66], aufrecht: false, tempo: [0, 0.35] }),
      rauch: wand(qualm, wolke, { spalten: 8, zeilen: 12, farben: [0x8a8d98, 0x6f7480, 0xa09c9a, 0x5a5f6c], grund: [0x3c404a, 0x6c707c], gross: [120, 185], regung: dreht(1) }),
      herzen: wand(herz, kantig, { spalten: 8, zeilen: 11, farben: [0x3a3e48, 0x565c68, 0xc96a34, 0x2c2f38, 0x8c929e], grund: [0x8a3a14, 0xe07a30], gross: [88, 128], regung: schaukelt(0.5, 2.2), unruhe: 1.2 }),
      eier: wand(ei, stein, { spalten: 8, zeilen: 11, farben: GESTEIN, grund: [0x141219, 0x2c2830], winkel: -68, gross: [88, 150], aufrecht: false, regung: taumelt(1.3) }),
      kristalle: wand(kristall, kantig, { spalten: 10, zeilen: 11, farben: [0x9fdcee, 0xd8eef6, 0x6fa8c8, 0xb8d4e4, 0xeef8fc], grund: [0x0c1c2c, 0x1e4258], winkel: 62, gross: [90, 150], aufrecht: false, regung: (r, q, T) => { r.y = q.r + T * 3; r.z += q.dreh * 0.35; }, tempo: [0, 0.12] }),
      blumen: wand(bluete, kantig, { spalten: 8, zeilen: 11, farben: EDEL, grund: [0x1c1a18, 0x3c3026], winkel: 180, gross: [95, 145], regung: dreht(3) }),
      konfetti: wand(t(new THREE.BoxGeometry(1.5, 1, 0.04), 0xffffff), kantig, { spalten: 17, zeilen: 24, farben: [0xf0c070, 0xffe0a8, 0xd9dee6, 0xe09a50, 0xffffff], grund: [0x2a1c0c, 0x6a4418], winkel: -90, gross: [38, 66], regung: taumelt(5), tempo: [-0.1, 0.16], unruhe: 2 }),
      blasen: wand(new THREE.SphereGeometry(1, 22, 14), seife, { spalten: 8, zeilen: 12, farben: [0x9fd8ee, 0xa8c8ff, 0xffc890, 0xd8f0ff], grund: [0x04141f, 0x0e3a4e], gross: [60, 150], tempo: [-0.08, 0.12], unruhe: 2 }),
      schweif: wand(qualm, wolke, { spalten: 10, zeilen: 12, farben: [0xb0aca8, 0x8a8684, 0xe0a468, 0x6c6e78], grund: [0x5a4a3c, 0xa08468], winkel: 58, gross: [120, 190], regung: dreht(1), vorweg: 700 }),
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
