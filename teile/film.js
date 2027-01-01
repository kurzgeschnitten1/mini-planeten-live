// Das Aussehen von Weltraum und Studio an einer Stelle: gedeckte Farben statt Bonbonfarben, Gestein und Metall statt glatter Flächen, hartes Sonnenlicht mit dunkler Nachtseite,
// Filmfarben und ein Leuchten um alles Helle. Alles steckt in den Leuchtstoffen der Grafikkarte, die Modelle selbst bleiben, wie sie sind.
import * as THREE from 'three';

// ---------- Rauschen: einmal gerechnet, wiederholt sich nahtlos ----------
// r: große Flecken, g: Fasern, b: feines Korn, a: Platten (für Metall)
const zufall = a => () => { a = (a + 0x6d2b79f5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const N = 256, misch = (a, b, t) => a + (b - a) * t;
function feld(saat, buckel, stufen, halb = 0.55) {
  const f = new Float32Array(N * N), w = zufall(saat), s = x => x * x * (3 - 2 * x); let a = 1, tief = 1e9, hoch = -1e9;
  for (let n = 0, m = buckel; n < stufen; n++, m *= 2, a *= halb) { const g = Float32Array.from({ length: m * m }, w); for (let y = 0; y < N; y++) { const v = y / N * m, j = v | 0, sy = s(v - j), z0 = j * m, z1 = (j + 1) % m * m; for (let x = 0; x < N; x++) { const u = x / N * m, i = u | 0, k = (i + 1) % m, sx = s(u - i); f[y * N + x] += a * misch(misch(g[z0 + i], g[z0 + k], sx), misch(g[z1 + i], g[z1 + k], sx), sy); } } }
  for (const x of f) { if (x < tief) tief = x; if (x > hoch) hoch = x; } return f.map(x => (x - tief) / (hoch - tief));
}
let bild = null;
const rausch = () => {
  if (bild) return bild; const r = feld(3, 4, 5), g = feld(7, 8, 5), b = feld(11, 24, 4, 0.7), d = new Uint8Array(N * N * 4), w = zufall(5), ton = Float32Array.from({ length: 64 }, w);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, reihe = y >> 5, vx = (x + (reihe % 2) * 16) % N, fuge = Math.min(vx % 32, 31 - vx % 32, y % 32, 31 - y % 32) < 1 ? 0 : 1, t = ton[(reihe * 8 + (vx >> 5)) % 64]; d.set([r[i] * 255, g[i] * 255, b[i] * 255, fuge ? 120 + t * 135 : 0], i * 4); }
  bild = new THREE.DataTexture(d, N, N); Object.assign(bild, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: 2, needsUpdate: true }); return bild;
};

// ---------- Gemeinsame Werte ----------
// zeit: Sekunden, für Glitzern auf dem Wasser
export const FILM = { zeit: { value: 0 } };

// ---------- Farben ----------
// Rosa und Lila verlieren am meisten Farbe, Grün wird dunkler und erdiger, Weiß wird zu hellem Metall. So passen alte und neue Modelle zusammen
const FARBE = `vec3 filmfarbe(vec3 c) {
  vec3 g = sqrt(max(c, 0.)); float hoch = max(g.r, max(g.g, g.b)), tief = min(g.r, min(g.g, g.b)), grau = dot(g, vec3(.3, .59, .11));
  float lila = smoothstep(.04, .34, min(g.r, g.b) - g.g), gruen = smoothstep(.02, .3, g.g - max(g.r, g.b)), gelb = smoothstep(.2, .55, min(g.r, g.g) - g.b), weiss = smoothstep(.68, .98, tief), blau = smoothstep(.12, .5, g.b - max(g.r, g.g)), rot = smoothstep(.3, .65, g.r - max(g.g, g.b)), petrol = smoothstep(.15, .5, min(g.g, g.b) - g.r);
  g = mix(vec3(grau), g, .8 - .56 * lila - .18 * gruen - .2 * gelb - .2 * blau - .16 * rot - .2 * petrol);
  g += lila * vec3(-.02, .015, .0) + gruen * vec3(.035, -.055, -.02) + gelb * vec3(-.01, -.045, -.0) + blau * vec3(-.03, .05, -.05) + rot * vec3(-.05, .01, -.01);
  g *= .9 - .12 * weiss - .1 * lila - .08 * gruen - .1 * petrol - .05 * gelb; return max(g, 0.) * max(g, 0.);
}`;
// Für Farben, die nicht durch einen Leuchtstoff laufen (Schilder, Nebel): dasselbe als Rechnung
export function filmfarbe(f) {
  const c = f.isColor ? f : new THREE.Color(f), g = [c.r, c.g, c.b].map(x => Math.sqrt(Math.max(0, x))), glatt = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, tief = Math.min(...g), grau = 0.3 * g[0] + 0.59 * g[1] + 0.11 * g[2];
  const lila = glatt(0.04, 0.34, Math.min(g[0], g[2]) - g[1]), gruen = glatt(0.02, 0.3, g[1] - Math.max(g[0], g[2])), gelb = glatt(0.2, 0.55, Math.min(g[0], g[1]) - g[2]), weiss = glatt(0.68, 0.98, tief), blau = glatt(0.12, 0.5, g[2] - Math.max(g[0], g[1])), rot = glatt(0.3, 0.65, g[0] - Math.max(g[1], g[2])), petrol = glatt(0.15, 0.5, Math.min(g[1], g[2]) - g[0]), s = 0.8 - 0.56 * lila - 0.18 * gruen - 0.2 * gelb - 0.2 * blau - 0.16 * rot - 0.2 * petrol, hell = 0.9 - 0.12 * weiss - 0.1 * lila - 0.08 * gruen - 0.1 * petrol - 0.05 * gelb;
  const plus = [-0.02 * lila + 0.035 * gruen - 0.01 * gelb - 0.03 * blau - 0.05 * rot, 0.015 * lila - 0.055 * gruen - 0.045 * gelb + 0.05 * blau + 0.01 * rot, -0.02 * gruen - 0.05 * blau - 0.01 * rot]; return new THREE.Color(...g.map((x, i) => Math.max(0, (grau + (x - grau) * s + plus[i]) * hell) ** 2));
}

// ---------- Oberflächen ----------
// art: 'stein' (Lambert: Gestein, Putz, Stoff) oder 'metall' (Phong: gebürstet, spiegelt einen dunklen Raum mit hellen Streifen)
// Die Farbe einer schlanken Planetenform trägt im vierten Wert, was es ist: 1 alles andere, darunter Boden. hoch: 0 tiefes Meer, 0,5 Ufer, 1 Berg. Mit stadt leuchten nachts Lichter
export const bodenwert = (hoch, stadt = false) => Math.round(255 * ((stadt ? 0.5 : 0.01) + 0.48 * Math.min(1, Math.max(0, hoch)))), istNass = w => (w / 255 - (w >= 127 ? 0.5 : 0.01)) / 0.48 < 0.5;
// Der Boden einer Reisewelt: Blaue Flächen sind Wasser oder Eis und spiegeln, alles andere ist Land
export function alsBoden(g) { const c = g.attributes.color, k = g.userData.kenn = new Uint8Array(c.count); for (let i = 0; i < k.length; i++) k[i] = bodenwert(c.getZ(i) > c.getY(i) * 1.25 && c.getZ(i) > c.getX(i) * 2 ? 0.25 : 0.85); return g; }
const ECKE = `varying vec3 vOrt; varying vec3 vRund; varying float vBlank;\n${FARBE}\n`, ECKE_ENDE = `
  vOrt = position; vRund = normalMatrix * position; vBlank = 0.;
  #if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR )
    vBlank = step( distance( vColor.rgb, vec3( .571, .25, .0123 ) ), .008 ); if ( vColor.r > .985 && vColor.g > .77 && vColor.g < .915 && vColor.b > .265 && vColor.b < .45 ) vBlank = 2.; vColor.rgb = filmfarbe( vColor.rgb );
  #endif
`;
const KOPF = `varying vec3 vOrt; varying vec3 vRund; varying float vBlank; uniform sampler2D rausch; uniform float filmzeit;
vec2 flach(vec3 p, vec3 n) { n = abs(n); return n.x > n.y && n.x > n.z ? p.yz : n.y > n.z ? p.xz : p.xy; }
vec3 raum(vec3 r) { float h = r.y * .5 + .5; vec3 c = mix(vec3(.05, .055, .075), vec3(.22, .27, .36), smoothstep(.35, 1., h)); c += vec3(1.15, 1.05, .9) * smoothstep(.06, .0, abs(r.x * .8 + r.y * .35 - .42)) * smoothstep(-.1, .4, r.z + .3); return c + vec3(.35, .22, .12) * smoothstep(.35, .0, h); }
float erde, nass, korn, hoch;
`;
// vBlank: 1 das Visier eines Helms, 2 ein Fenster oder eine Lampe (blasses Gelb wie 0xffe690, 0xfff3a0): leuchtet von selbst
// Nach der Farbe: Was für eine Stelle ist das, und wie ist sie beschaffen?
const FLAECHE = art => `
  vec3 ox = dFdx(vOrt), oy = dFdy(vOrt), nOrt = normalize(cross(ox, oy)); float weit = length(vOrt); vec3 rund3 = vOrt / max(weit, .001);
  #ifdef USE_COLOR_ALPHA
    erde = vColor.a < .991 ? 1. : 0.; float stadt = vColor.a >= .497 && erde > .5 ? 1. : 0.; hoch = (vColor.a - (stadt > .5 ? .5 : .01)) / .48;
  #else
    erde = 0.; float stadt = 0.;
  #endif
  vec2 stelle = flach(vOrt, nOrt); vec4 r1 = texture2D(rausch, erde > .5 ? flach(vOrt, rund3) * .17 : stelle * .9), r2 = texture2D(rausch, (erde > .5 ? flach(vOrt, rund3) * .62 : stelle * 2.7) + .37);
  korn = r1.g * .55 + r2.b * .45; diffuseColor.a = opacity; nass = erde > .5 && hoch + (r2.g - .5) * .05 < .5 ? 1. : 0.;
  if (erde > .5) {
    if (nass > .5) { float tief = smoothstep(.5, .2, hoch); diffuseColor.rgb *= mix(1., .3, tief) * mix(.8, 1.05, r1.r); diffuseColor.rgb += vec3(.5, .55, .55) * smoothstep(.455, .49, hoch + (r2.g - .5) * .05) * smoothstep(.4, .7, r2.b) * .6; }
    else { float fels = smoothstep(.5, .78, r1.r * .62 + r2.g * .45); diffuseColor.rgb = mix(diffuseColor.rgb * mix(.6, 1.16, r1.g), vec3(dot(diffuseColor.rgb, vec3(.34))) * vec3(1.05, .96, .86) * mix(.7, 1.25, r2.b), fels * .62); }
  } else { ${art === 'metall' ? 'diffuseColor.rgb *= vBlank > 1.5 ? .3 : mix(.82, 1.1, r1.a) * mix(.9, 1.06, r2.b);' : 'diffuseColor.rgb *= vBlank > 1.5 ? .3 : vBlank > .5 ? .55 : mix(.74, 1.14, korn);'} }
`;
// Nach der Richtung der Fläche: Boden ist rund statt eckig, mit kleinen Hügeln
const RICHTUNG = `
  vec3 eckig = normal;
  if (erde > .5) {
    vec3 glatt = normalize(vRund), vx = dFdx(-vViewPosition), vy = dFdy(-vViewPosition); normal = normalize(mix(normal, glatt, nass > .5 ? 1. : .7));
    if (nass > .5) normal = normalize(normal + .03 * sin(vOrt.yzx * 9. + vOrt.zxy * 5. + filmzeit * vec3(.7, .9, .8)) + .022 * sin(vOrt.zxy * 23. - vOrt.yzx * 17. + filmzeit * vec3(1.3, 1.1, 1.5)));
    float h = r1.g * .11 + r2.b * .05; vec3 qx = cross(vy, normal), qy = cross(normal, vx); float d = dot(vx, qx); vec3 steig = sign(d) * (dFdx(h) * qx + dFdy(h) * qy); if (nass < .5) { float s = length(steig); normal = normalize(abs(d) * normal - steig * min(1., .8 * abs(d) / max(s, 1e-9))); }
  }
`;
const LICHT = art => `
  vec3 blick = normalize(vViewPosition); float kante = pow(1. - clamp(abs(dot(normal, blick)), 0., 1.), 3.);
  ${art === 'metall' ? 'outgoingLight += raum(reflect(-blick, normal)) * (diffuseColor.rgb * .75 + .06) * (.55 + .75 * kante);' : 'outgoingLight += diffuseColor.rgb * kante * vec3(.2, .26, .38) * .7; if (vBlank > .5 && vBlank < 1.5) outgoingLight += raum(reflect(-blick, normal)) * vec3(1.25, .82, .36);'}
  if (vBlank > 1.5) outgoingLight += vec3(1.5, .86, .36) * mix(.5, 1.05, smoothstep(.35, .65, r1.g)) * (1.06 - kante * .5);
  #if NUM_DIR_LIGHTS > 0
    float tag = dot(normalize(vRund), directionalLights[0].direction);
    if (erde > .5 && nass > .5) { vec3 m = normalize(directionalLights[0].direction + blick); outgoingLight += directionalLights[0].color * (pow(max(dot(normal, m), 0.), 130.) * .2 + pow(max(dot(normal, m), 0.), 16.) * .02); }
    if (stadt > .5) { vec2 z = flach(vOrt, rund3) * 9.; vec2 mitte = fract(z) - .5; float an = step(.55, fract(sin(dot(floor(z), vec2(12.99, 78.23))) * 43758.5)) * smoothstep(.45, .7, r1.r + r1.g * .3); outgoingLight += vec3(1.5, .95, .45) * an * smoothstep(.2, .02, length(mitte)) * smoothstep(.12, -.22, tag) * 1.5; }
  #endif
`;
// Nimmt einen Stoff mit Farben je Ecke und macht daraus Gestein oder Metall. Wird er geklont, muss der Klon auch hierher
export function verfilme(stoff, art = 'stein') {
  if (art === 'licht') return verleuchte(stoff); if (art === 'plasma') return verglue(stoff);
  stoff.onBeforeCompile = s => {
    Object.assign(s.uniforms, { rausch: { value: rausch() }, filmzeit: FILM.zeit });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + ECKE).replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n' + ECKE_ENDE);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + KOPF).replace('#include <color_fragment>', '#include <color_fragment>\n' + FLAECHE(art)).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + RICHTUNG).replace('#include <opaque_fragment>', LICHT(art) + '\n#include <opaque_fragment>');
  };
  stoff.customProgramCacheKey = () => 'film-' + art; stoff.userData.film = art; return stoff;
}

// Leuchtendes (Lampen, Feuer, Strahlen) bleibt hell, verliert aber das Bonbonhafte
export function verleuchte(stoff) {
  stoff.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + FARBE).replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
  #if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR )
    vColor.rgb = mix( vColor.rgb, filmfarbe( vColor.rgb ), .7 );
  #endif`); };
  stoff.customProgramCacheKey = () => 'film-licht'; stoff.userData.film = 'licht'; return stoff;
}

// Oberfläche einer Sonne: Körnung, die langsam brodelt, dunkle Flecken, helle Adern, zum Rand hin dunkler und röter. Für Kugeln, deren Mitte im Ursprung ihres Teils liegt
export function verglue(stoff) {
  stoff.onBeforeCompile = s => {
    Object.assign(s.uniforms, { rausch: { value: rausch() }, filmzeit: FILM.zeit });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOrt; varying vec3 vRund; varying vec3 vBlick;').replace('#include <project_vertex>', '#include <project_vertex>\n  vOrt = position; vBlick = -mvPosition.xyz; vRund = normalMatrix * position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vOrt; varying vec3 vRund; varying vec3 vBlick; uniform sampler2D rausch; uniform float filmzeit;
vec4 drei(vec3 p, vec3 n) { vec3 w = pow(abs(n), vec3(4.)); w /= w.x + w.y + w.z; return texture2D(rausch, p.yz) * w.x + texture2D(rausch, p.xz + .37) * w.y + texture2D(rausch, p.xy + .71) * w.z; }`).replace('#include <color_fragment>', `#include <color_fragment>
  #ifdef USE_SKINNING
    vec3 glatt = normalize(cross(dFdx(-vBlick), dFdy(-vBlick)));
  #else
    vec3 glatt = normalize(vRund);
  #endif
  float weit = max(length(vOrt), .001); vec3 o = vOrt / weit; float w1 = drei(o * .31 + filmzeit * .0021, o).r; vec4 g1 = drei(o * .9 + w1 * .16 - filmzeit * .0052, o), g2 = drei(o * 2.1 - w1 * .2 + filmzeit * .0083, o);
  float ader = 1. - abs(g1.g * 2. - 1.), korn = g2.b * .5 + g2.g * .5, heiss = clamp(.18 + pow(ader, 3.) * .75 + (korn - .45) * .9 + (w1 - .5) * .8, 0., 1.6), rand = clamp(dot(glatt, normalize(vBlick)), 0., 1.), fleck = smoothstep(.34, .2, w1) * smoothstep(.55, .3, g1.r);
  vec3 tief = diffuseColor.rgb * vec3(.55, .16, .05), hellt = mix(diffuseColor.rgb, vec3(1., .93, .78), .45) * 1.9; diffuseColor.rgb = mix(tief, diffuseColor.rgb * vec3(1.15, .8, .5), smoothstep(0., .5, heiss)); diffuseColor.rgb = mix(diffuseColor.rgb, hellt, smoothstep(.5, 1.25, heiss)); diffuseColor.rgb *= mix(1., .22, fleck);
  diffuseColor.rgb *= mix(vec3(.75, .3, .12), vec3(1.), pow(rand, .55)); diffuseColor.rgb += vec3(1., .42, .12) * pow(1. - rand, 5.) * .9;`);
  };
  stoff.customProgramCacheKey = () => 'film-plasma'; stoff.userData.film = 'plasma'; return stoff;
}

// Qualm und Dampf: Kugeln, die zum Rand hin verschwinden und fleckig sind. Für viele auf einmal
export function verqualme(stoff) {
  stoff.transparent = true; stoff.depthWrite = false;
  stoff.onBeforeCompile = s => {
    Object.assign(s.uniforms, { rausch: { value: rausch() }, filmzeit: FILM.zeit });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vFleck;').replace('#include <project_vertex>', '#include <project_vertex>\n  vFleck = normalize(normalMatrix * position).xy * .22 + vec2(.37, .61);\n  #ifdef USE_INSTANCING\n    vFleck += fract(instanceMatrix[3].xy * .13);\n  #endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vFleck; uniform sampler2D rausch; uniform float filmzeit;').replace('#include <opaque_fragment>', `float r = clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0., 1.), w = texture2D(rausch, vFleck + filmzeit * .012).g * .6 + texture2D(rausch, vFleck * 2.3 - filmzeit * .02).b * .4; diffuseColor.a = opacity * smoothstep(.08, .95, r) * smoothstep(.12, .62, w * .7 + r * .3); outgoingLight = mix(outgoingLight, diffuseColor.rgb * .42, .35) * mix(.72, 1.1, w);\n#include <opaque_fragment>`);
  };
  stoff.customProgramCacheKey = () => 'film-qualm'; stoff.userData.film = 'qualm'; return stoff;
}

// Farbe für alles, was fliegt und glüht (Funken, Feuerwerk, Folie): aus Rosa wird Kupfer, aus Lila Stahlblau, aus Grün helles Eis
const glut = new Map(), GLUT = [[0, 0xff6a3c], [0.06, 0xff8a48], [0.13, 0xffc27a], [0.17, 0xffdf9e], [0.3, 0xbfeee0], [0.5, 0x8fdcf2], [0.6, 0x8fb8ff], [0.72, 0xa9bcf0], [0.84, 0xffb08a], [0.94, 0xff8a66], [1, 0xff6a3c]];
export function glutfarbe(f) {
  if (f?.isColor) f = f.getHex(); let x = glut.get(f); if (x !== undefined) return x; const c = new THREE.Color(f), h = c.getHSL({ h: 0, s: 0, l: 0 }, THREE.SRGBColorSpace); if (h.s < 0.25) x = f; else { const i = GLUT.findIndex(([w]) => w >= h.h), [b, B] = GLUT[Math.max(1, i)], [a, A] = GLUT[Math.max(1, i) - 1]; x = new THREE.Color(A).lerp(new THREE.Color(B), (h.h - a) / (b - a)).lerp(c, 0.12).lerp(new THREE.Color(0xffffff), Math.max(0, h.l - 0.72)).getHex(); } if (glut.size > 400) glut.clear(); glut.set(f, x); return x;
}

// ---------- Filmfarben ----------
// Dunkles bleibt dunkel und wird kühl, Helles wird warm und reißt nicht aus. Gilt für alles, was die Seite zeichnet
const TON = `vec3 CustomToneMapping( vec3 color ) {
  color = max(color, 0.) * toneMappingExposure; vec3 x = color * .72; x = (x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14); x = clamp(x, 0., 1.);
  float l = dot(x, vec3(.2126, .7152, .0722)); x = mix(vec3(l), x, 1.06); x += vec3(-.004, .001, .009) * (1. - smoothstep(0., .25, l)) + vec3(.012, .002, -.014) * smoothstep(.3, .9, l); return clamp(x, 0., 1.);
}`;
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace(/vec3 CustomToneMapping\( vec3 color \) \{[^}]*\}/, TON);
export const filmton = (r, hell = 1) => { r.toneMapping = THREE.CustomToneMapping; r.toneMappingExposure = hell; return r; };

// ---------- Leuchten ----------
// Kopiert das fertige Bild, behält nur das Helle, macht es weich und legt es noch einmal darüber. Dazu dunklere Ecken. Kostet rund eine Millisekunde, in der Sparstufe fällt es weg
const QUAD = 'varying vec2 q; void main(){ q = uv; gl_Position = vec4(position.xy, 0., 1.); }';
export class Nachbild {
  constructor(r) {
    this.r = r; this.k = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.s = new THREE.Scene(); this.m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.m.frustumCulled = false; this.s.add(this.m); this.groessen = new Map(); this.ort = new THREE.Vector2();
    const stoff = (u, f, mehr = {}) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: u, vertexShader: QUAD, fragmentShader: f, ...mehr });
    this.hell = stoff({ b: { value: null }, p: { value: new THREE.Vector2() } }, 'varying vec2 q; uniform sampler2D b; uniform vec2 p; vec3 h(vec2 o){ vec3 c = texture2D(b, q + o * p).rgb; float l = max(c.r, max(c.g, c.b)); return c * smoothstep(.62, 1., l); } void main(){ gl_FragColor = vec4((h(vec2(-1., -1.)) + h(vec2(1., -1.)) + h(vec2(-1., 1.)) + h(vec2(1., 1.))) * .25, 1.); }');
    this.weich = stoff({ b: { value: null }, p: { value: new THREE.Vector2() } }, 'varying vec2 q; uniform sampler2D b; uniform vec2 p; void main(){ vec3 c = texture2D(b, q).rgb * .227; c += (texture2D(b, q + p * 1.385).rgb + texture2D(b, q - p * 1.385).rgb) * .316; c += (texture2D(b, q + p * 3.231).rgb + texture2D(b, q - p * 3.231).rgb) * .07; gl_FragColor = vec4(c, 1.); }');
    this.drauf = stoff({ b: { value: null }, c: { value: null }, a: { value: 0.5 }, ecke: { value: 0.3 } }, 'varying vec2 q; uniform sampler2D b, c; uniform float a, ecke; void main(){ vec3 l = (texture2D(b, q).rgb * .6 + texture2D(c, q).rgb * .9) * a; vec2 e = (q - .5) * vec2(1.5, 1.35); float v = ecke * smoothstep(.35, 1.1, dot(e, e) * 1.25); gl_FragColor = vec4(l, clamp(v + max(l.r, max(l.g, l.b)) * .55, 0., 1.)); }',
      { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
  }
  ziele(b, h) {
    const k = `${b}:${h}`; let z = this.groessen.get(k); if (z) return z; for (const [a, y] of this.groessen) if (this.groessen.size > 3) { this.groessen.delete(a); y.ganz.dispose(); for (const x of y.l) x.dispose(); }
    const ziel = t => new THREE.WebGLRenderTarget(Math.max(1, b >> t), Math.max(1, h >> t), { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false }); const ganz = new THREE.FramebufferTexture(b, h); ganz.minFilter = ganz.magFilter = THREE.LinearFilter; z = { ganz, l: [ziel(2), ziel(2), ziel(4), ziel(4)] }; this.groessen.set(k, z); return z;
  }
  male(stoff, ziel) { this.m.material = stoff; this.r.setRenderTarget(ziel); this.r.render(this.s, this.k); }
  // x, y, b, h: der Ausschnitt, von links unten in Bildpunkten der Seite. a: wie stark es leuchtet
  zeichne(x, y, b, h, a = 0.5, ecke = 0.3) {
    const r = this.r, pr = r.getPixelRatio(), B = Math.floor(b * pr), H = Math.floor(h * pr), z = this.ziele(B, H), [a1, a2, b1, b2] = z.l; this.ort.set(Math.floor(x * pr), Math.floor(y * pr)); r.copyFramebufferToTexture(z.ganz, this.ort); const schatten = r.shadowMap.needsUpdate; r.shadowMap.needsUpdate = false;
    this.hell.uniforms.b.value = z.ganz; this.hell.uniforms.p.value.set(1 / B, 1 / H); this.male(this.hell, a1);
    for (const [von, nach, dx, dy] of [[a1, a2, 1, 0], [a2, a1, 0, 1]]) { this.weich.uniforms.b.value = von.texture; this.weich.uniforms.p.value.set(dx / von.width, dy / von.height); this.male(this.weich, nach); }
    for (const [von, nach, dx, dy] of [[a1, b1, 1, 0], [b1, b2, 0, 1], [b2, b1, 1.6, 0], [b1, b2, 0, 1.6]]) { this.weich.uniforms.b.value = von.texture; this.weich.uniforms.p.value.set(dx / (b >> 4) / pr, dy / (h >> 4) / pr); this.male(this.weich, nach); }
    Object.assign(this.drauf.uniforms.b, { value: a1.texture }); this.drauf.uniforms.c.value = b2.texture; this.drauf.uniforms.a.value = a; this.drauf.uniforms.ecke.value = ecke; this.male(this.drauf, null); r.shadowMap.needsUpdate = schatten;
  }
}
