// Wolfgang: Wolf mit graublauem Fell im orangen Raumanzug, ein Ohr geknickt. Wie er sich bewegt, steht in figur.js. Selbst gebaut, keiner bekannten Figur nachempfunden
import { THREE, z, V, PI } from './bausteine.js';
import { Arm, Figur, L1, LL, am, ball, biegbar, federn, formen, gr, klemm, reif, rohr, rund, stoff, teil, verschmelze, wuerfel } from './figur.js';

const MITTE = 0x7f98bf, DUNKEL = 0x556c96, HELL = 0xb7c9e2, CREME = 0xfbf4e8, ORANGE = 0xff7a20, WEISS = 0xf4f1fb, BLAU = 0x2f45a8, STAHL = 0xc3cde6, NACHT = 0x24223e;
// Ein Haarbüschel: oben angewachsen, unten eine lange Spitze. Es fängt das Licht fast wie die Haut darunter, sonst sähe das Fell nach Schuppen aus
const weichhaar = geo => { const n = geo.attributes.normal, v = V(0, 0, 0); for (let i = 0; i < n.count; i++) { v.fromBufferAttribute(n, i).multiplyScalar(0.3); v.z = 1; v.normalize(); n.setXYZ(i, v.x, v.y, v.z); } return geo; };
const zottel = weichhaar(formen(new THREE.SphereGeometry(1, 5, 5), v => { if (v.y < 0) { const k = 1 + 0.94 * v.y; v.x *= k; v.z *= k; v.y *= 1.6; } else v.y *= 0.7; }));
const lathe = (prof, n = 24) => new THREE.LatheGeometry(prof.map(q => new THREE.Vector2(...q)), n);
// Von der Schnauze weg, zur Seite hin leicht nach unten: So liegt das Fell im Gesicht
const strich = n => { const d = n.clone().sub(V(0, -0.12, 1)).add(V(0, n.y < 0.35 ? -0.35 : 0, 0)); return d.addScaledVector(n, -d.dot(n)).normalize(); };

// Ärmel mit Falten am Ellbogen, Ring am Handgelenk, Handschuh mit Pfotenballen
function anzugarm(nimm, gew) {
  const folgt = q => gew(-q.y), voll = new THREE.Matrix4().makeScale(1, 1, 0.92), flach = new THREE.Matrix4().makeScale(1, 1, 0.76), dick = y => 0.41 - 0.1 * y / LL + 0.03 * Math.exp(-(((y - L1) / 0.2) ** 2)) * Math.cos((y - L1) * PI * 2 / 0.115), prof = [];
  for (let i = 40; i >= 0; i--) { const y = (LL - 0.12) * i / 40; prof.push([dick(y), -y]); } prof.push([0.38, 0.12], [0.27, 0.25], [0, 0.32]); nimm(lathe(prof, 20), voll, ORANGE, folgt);
  nimm(lathe([[0.38, -0.55], [0.412, -0.53], [0.415, -0.4], [0.385, -0.38]], 20), voll, WEISS, folgt); nimm(lathe([[0.24, -LL - 0.01], [0.335, -LL + 0.02], [0.34, -LL + 0.13], [0.28, -LL + 0.17]], 20), voll, STAHL, folgt);
  nimm(lathe([[0, -LL - 0.28], [0.17, -LL - 0.24], [0.255, -LL - 0.12], [0.25, -LL], [0.24, -LL + 0.05]], 18), flach, WEISS, folgt); nimm(new THREE.SphereGeometry(1, 12, 8), new THREE.Matrix4().makeScale(0.13, 0.1, 0.05).setPosition(0, -LL - 0.1, 0.175), BLAU, folgt);
}
const ballen = (nimm, i, X, y, w, folgt) => nimm(new THREE.SphereGeometry(1, 10, 6), new THREE.Matrix4().makeScale(0.07, 0.085, 0.04).setPosition(X, -LL + y - (i === 3 ? 0.32 : 0.38), w + 0.088), BLAU, folgt);
// Der Name auf der Brust
function namensschild() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 144; const x = c.getContext?.('2d'); if (!x) return null; x.fillStyle = '#2f45a8'; x.fillRect(0, 0, 512, 144); x.fillStyle = '#f4f1fb'; x.fillRect(13, 13, 486, 118); x.fillStyle = '#24223e'; x.font = '900 86px "Segoe UI", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('WOLFGANG', 256, 76, 456);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export class Wolf extends Figur {
  constructor(wie) {
    super({ eigen: { lid: 0.13, braue: -0.01 }, ...wie }); const g = this.g, aus = -this.seite;          // aus: auf dieser Seite sitzt niemand
    const fell = stoff(0xffffff, 0.95), anzug = stoff(ORANGE, 0.82), weiss = stoff(WEISS, 0.6), stahl = stoff(STAHL, 0.3, 0.75), blau = stoff(BLAU, 0.6), nacht = stoff(NACHT, 0.25), mitte = stoff(MITTE, 0.95), dunkel = stoff(DUNKEL, 0.95), hell = stoff(HELL, 0.95), creme = stoff(CREME, 0.95), rosa = stoff(0xe8a2a0, 0.8);
    // ---------- Anzug: alles, was am Körper sitzt, biegt sich mit ----------
    const leib = lathe([[0, -1.9], [0.8, -1.86], [1.26, -1.46], [1.38, -0.85], [1.36, -0.35], [1.27, 0.08], [1.1, 0.4], [0.9, 0.62], [0.76, 0.74]], 44).scale(1, 1, 0.9), fest = gr(teil(leib, anzug));
    fest.add(teil(reif(0.8, 0.135, 14, 64), stahl, [0, 0.74, 0], [PI / 2, 0, 0]), teil(reif(0.93, 0.045, 8, 64), blau, [0, 0.62, 0], [PI / 2, 0, 0], [1, 0.97, 1])); for (const a of [-0.75, 0.75]) fest.add(teil(rund(0.16, 0.2, 0.12, 0.04, 2), weiss, [Math.sin(a) * 0.93, 0.72, Math.cos(a) * 0.93], [0, a, 0]));
    for (const q of [-1, 1]) fest.add(teil(rund(0.2, 0.86, 0.07, 0.03, 2), weiss, [q * 0.66, 0.12, 1.02], [-0.36, q * 0.42, q * -0.06]));                         // Gurte
    const pack = gr(teil(rund(1.02, 0.52, 0.28, 0.1, 3), weiss), teil(rund(0.9, 0.05, 0.04, 0.02, 1), blau, [0, 0.13, 0.14]), teil(rohr(0.13, 0.13, 0.05, 24), stoff(0x24306e, 0.4), [-0.3, -0.05, 0.14], [PI / 2, 0, 0]), teil(reif(0.13, 0.024, 8, 28), stahl, [-0.3, -0.05, 0.165]), teil(rund(0.02, 0.1, 0.02, 0.008, 1), stoff(0xffd23f, 0.4), [-0.275, -0.02, 0.172], [0, 0, -0.6]));
    [[0xff4d5e, 0.0], [0xffd23f, 0.19], [0x43d483, 0.38]].forEach(([f, x]) => pack.add(teil(ball(0.075, 16, 10), stoff(f, 0.3), [x, -0.05, 0.145], [0, 0, 0], [1, 1, 0.6]))); fest.add(am(pack, [0, -0.22, 1.24], [-0.05, 0, 0]));
    fest.add(teil(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(aus * 0.45, -0.34, 1.3), V(aus * 0.8, -0.6, 1.36), V(aus * 1.15, -0.55, 1.05), V(aus * 1.32, -0.2, 0.55)]), 26, 0.07, 10), stoff(0x8d9ac4, 0.5)));
    // Abzeichen: Stern auf der einen Seite, Keks auf der anderen
    const stern = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * PI / 5, r = i % 2 ? 0.055 : 0.125; stern[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } const abzeichen = (x, ...o) => am(gr(teil(rohr(0.19, 0.19, 0.04, 28), blau, [0, 0, 0], [PI / 2, 0, 0]), teil(reif(0.19, 0.022, 8, 32), stoff(0xffd23f, 0.4), [0, 0, 0.015]), ...o), [x, 0.05, Math.abs(x) > 0.9 ? 0.86 : 1.0], [-0.3, x * 0.78, 0]);
    fest.add(abzeichen(-0.98, teil(new THREE.ShapeGeometry(stern), stoff(0xffffff, 0.5), [0, 0, 0.026])), abzeichen(0.98, teil(rohr(0.12, 0.12, 0.03, 20), stoff(0xc98544, 0.8), [0, 0, 0.026], [PI / 2, 0, 0]), ...[[0, 0.05], [-0.05, -0.03], [0.055, -0.02]].map(([a, b]) => teil(ball(0.022, 8, 6), stoff(0x4a2a18, 0.7), [a, b, 0.045]))));
    // Rucksack mit Antenne
    fest.add(teil(rund(1.9, 1.9, 0.62, 0.2, 3), weiss, [0, 0.12, -1.2]), teil(rund(0.5, 0.16, 0.5, 0.05, 2), blau, [aus * 0.62, 1.08, -1.2]), teil(rohr(0.025, 0.03, 0.95, 10), stahl, [aus * 0.72, 1.55, -1.2]));
    const kleid = verschmelze(fest), tiefe = biegbar(new THREE.MeshDepthMaterial(), this.spine); for (const m of kleid.children) { m.material = biegbar(m.material, this.spine); m.customDepthMaterial = tiefe; m.frustumCulled = false; } g.add(kleid);
    this.lampe = teil(ball(0.075, 14, 10), new THREE.MeshBasicMaterial({ color: 0xff5a3c }), [0, 0, 0], [0, 0, 0], 1, false); g.add(this.lampe); this.lampenort = [aus * 0.72, 2.05, -1.2];
    const schild = namensschild(); if (schild) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 0.2925, 8, 4), biegbar(new THREE.MeshStandardMaterial({ map: schild, roughness: 0.6 }), this.spine)); m.geometry.applyMatrix4(new THREE.Matrix4().makeRotationX(-0.62).setPosition(0, 0.33, 1.1)); m.frustumCulled = false; m.receiveShadow = true; g.add(m); }
    // ---------- Kopf ----------
    this.hals = gr(); this.kopf = gr(); this.hals.add(this.kopf, teil(ball(1, 26, 18), dunkel, [0, 0.12, -0.04], [0, 0, 0], [0.66, 0.6, 0.62])); g.add(this.hals); const kopf = this.kopf, SCH = V(0.93, 0.84, 0.84);
    const schnauze = (x, y, w, spitz = 0.34, senk = 0.1) => formen(new THREE.SphereGeometry(1, 30, 22), v => { const k = (v.z + 1) / 2, e = 1 - spitz * Math.pow(k, 1.7); v.x *= e; v.y = v.y * e - senk * k * k; }).scale(x, y, w);
    const starr = gr(teil(ball(1, 40, 28), mitte, [0, 0, 0], [0, 0, 0], SCH.toArray()), teil(ball(1, 34, 22), creme, [0, -0.25, 0.25], [0, 0, 0], [0.76, 0.52, 0.64]), teil(schnauze(0.45, 0.32, 0.64), creme, [0, -0.2, 0.78]), teil(schnauze(0.26, 0.2, 0.62, 0.3, 0.06), mitte, [0, -0.045, 0.72]), teil(ball(1, 22, 16), nacht, [0, -0.045, 1.4], [0.15, 0, 0], [0.2, 0.145, 0.13]), teil(ball(1, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }), [-0.065, 0.035, 1.5], [0, 0, 0.35], [0.05, 0.024, 0.02], false));
    // Mund: Rinne unter der Nase, zwei Bögen, zwei Eckzähne
    starr.add(teil(new THREE.CapsuleGeometry(0.014, 0.12, 3, 8), nacht, [0, -0.25, 1.405], [0.22, 0, 0])); for (const q of [-1, 1]) starr.add(teil(reif(0.13, 0.016, 8, 26, PI * 0.92), nacht, [q * 0.125, -0.33, 1.335], [0.35, q * 0.5, PI + (q > 0 ? 0.25 : 0)]), teil(new THREE.ConeGeometry(0.05, 0.16, 12), stoff(0xfffdf4, 0.25), [q * 0.215, -0.5, 1.16], [PI + 0.1, 0, q * 0.06])); for (const [x, y, w] of [[0.25, -0.2, 1.24], [0.33, -0.26, 1.12], [0.3, -0.13, 1.14]]) for (const q of [-1, 1]) starr.add(teil(ball(0.017, 8, 6), nacht, [q * x, y, w]));
    kopf.add(verschmelze(starr));
    // Fell: in Strichrichtung, die Wangen hell und lang
    const liste = [], ton = (f, a) => new THREE.Color(f).multiplyScalar(1 + (z() - 0.5) * a), N = 560; for (let i = 0; i < N; i++) { const y = 1 - 2 * (i + 0.5) / N, a = i * 2.39996, r = Math.sqrt(1 - y * y), n = V(Math.cos(a) * r, y, Math.sin(a) * r); if (n.y < -0.72 || (n.z > 0.5 && Math.abs(n.x) < 0.74 && n.y < 0.52)) continue; const d = strich(n), wange = n.y < 0.02 && n.z > -0.15, oben = n.y > 0.5 && Math.abs(n.x) < 0.5; liste.push([n.clone().multiply(SCH).multiplyScalar(0.985), d.clone().negate(), n.clone().addScaledVector(d, 0.28).normalize(), [0.11, wange ? 0.2 : 0.17, 0.045], wange ? ton(z() < 0.6 ? CREME : HELL, 0.06) : ton(oben ? 0x6b82ad : MITTE, 0.16), (z() - 0.5) * 0.45]); }
    for (const q of [-1, 1]) for (let i = 0; i < 9; i++) { const k = i / 8, d = V(q * (1 - k * 0.45), 0.1 - k * 0.95, -0.12).normalize(); liste.push([V(q * (0.8 - k * k * 0.26), 0.1 - k * 0.56, 0.2 - (i % 2) * 0.12), d.clone().negate(), V(q * 0.25, 0.1, 1).normalize(), [0.13, 0.27 + 0.07 * Math.sin(k * PI), 0.05], i % 3 === 0 ? HELL : CREME]); }
    for (let i = 0; i < 7; i++) { const k = (i - 3) / 3; liste.push([V(k * 0.24, 0.77 - Math.abs(k) * 0.05, 0.3 - (i % 2) * 0.12), V(-k * 0.5 + 0.12, -1, -0.35).normalize(), V(0, 0.25, 1).normalize(), [0.1, 0.25 - Math.abs(k) * 0.04, 0.06], i % 2 ? DUNKEL : MITTE]); }          // Haarschopf
    kopf.add(federn(liste, fell, zottel));
    // Halskrause: quillt aus dem Halsring
    const krause = []; for (let reihe = 0; reihe < 2; reihe++) for (let i = 0; i < 24; i++) { const a = (i + reihe * 0.5) / 24 * PI * 2, n = V(Math.sin(a), 0, Math.cos(a)), vorn = n.z > -0.1; krause.push([n.clone().multiply(V(0.63 + reihe * 0.07, 1, 0.6 + reihe * 0.08)).add(V(0, 0.08 - reihe * 0.14, 0)), n.clone().multiplyScalar(-0.75).add(V(0, 0.75, 0)).normalize(), n.clone().add(V(0, 0.65, 0)).normalize(), [0.13, 0.24, 0.06], vorn ? (i % 3 ? CREME : HELL) : (i % 2 ? MITTE : DUNKEL), (z() - 0.5) * 0.3]); } this.hals.add(federn(krause, fell, zottel));
    // ---------- Ohren: eins steht, beim anderen knickt die Spitze ----------
    const ohr = [[0, 0], [0.33, 0], [0.335, 0.16], [0.28, 0.42], [0.17, 0.68], [0.07, 0.86], [0, 0.91]], flach = (p, k, h = 1) => lathe(p.map(([x, y]) => [x * k, y * h]), 22).scale(1, 1, 0.42);
    this.ohren = [-1, 1].map(q => {
      const o = gr(), knick = q === aus; if (!knick) o.add(teil(flach(ohr, 1), mitte), teil(flach(ohr, 0.66, 0.82), rosa, [0, 0.06, 0.085]), teil(ball(1, 12, 8), dunkel, [0, 0.8, -0.01], [0, 0, 0], [0.1, 0.14, 0.055]));
      else { const unten = ohr.slice(0, 4).concat([[0.262, 0.48], [0.15, 0.54], [0, 0.56]]), oben = [[0, -0.1], [0.16, -0.07], [0.27, 0], [0.2, 0.22], [0.09, 0.42], [0, 0.48]]; o.add(teil(flach(unten, 1), mitte), teil(flach(unten, 0.66, 0.9), rosa, [0, 0.05, 0.085])); o.userData.spitze = gr(teil(flach(oben, 1), mitte), teil(ball(1, 12, 8), dunkel, [0, 0.36, -0.01], [0, 0, 0], [0.105, 0.14, 0.058])); o.userData.spitze.position.set(0, 0.5, 0.04); o.add(o.userData.spitze); }
      o.position.set(q * 0.5, 0.56, -0.06); o.userData.q = q; kopf.add(o); return o;
    }); this.zuck = { q: 1, ab: -9, naechst: 3 };
    // ---------- Augen ----------
    const weissauge = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.08, clearcoat: 1 }), iris = stoff(0xf5a81c, 0.2), irisrand = stoff(0x9a4f0c, 0.3), pupille = stoff(0x120d2c, 0.12), lidstoff = stoff(0x8ea5c8, 0.9), blitz = new THREE.MeshBasicMaterial({ color: 0xffffff }), halb = new THREE.SphereGeometry(0.297, 30, 14, 0, 6.2832, 0, PI / 2), rand = reif(0.296, 0.012, 6, 36), kappe = (q, w) => new THREE.SphereGeometry(q, 30, 10, 0, 6.2832, 0, w).rotateX(PI / 2);
    this.augen = [-1, 1].map(q => { const i = gr(teil(kappe(0.2785, 0.64), irisrand), teil(ball(1, 24, 14), pupille, [0, 0, 0.274], [0, 0, 0], [0.098, 0.098, 0.014]), teil(kappe(0.2805, 0.54), iris)), lid = () => gr(teil(halb, lidstoff), teil(rand, nacht, [0, 0, 0], [PI / 2, 0, 0])), o = lid(), u = lid(), a = gr(teil(ball(0.275), weissauge), i, teil(ball(0.05, 12, 8), blitz, [-0.06, 0.085, 0.292], [0, 0, 0], [1.15, 1.15, 0.3], false), teil(ball(0.024, 10, 6), blitz, [0.062, -0.055, 0.297], [0, 0, 0], [1, 1, 0.35], false), o, u);
      const b = verschmelze(gr(...[[-0.13, -0.01, 0.12, 0.075], [0.02, 0.012, 0.15, 0.085], [0.16, -0.012, 0.12, 0.06]].map(([x, y, w, h]) => teil(ball(1, 14, 10), stoff(0x3d4e74, 0.9), [q * x, y, -Math.abs(x) * 0.35], [0, 0, 0], [w, h, 0.08])))); b.position.set(q * 0.37, 0.44, 0.9); kopf.add(am(a, [q * 0.33, 0.13, 0.62], [-0.04, q * 0.2, 0], 0.98), b); return { q, i, o, u, b, w: a }; });
    // ---------- Unterkiefer mit Zunge, Mundhöhle ----------
    this.kiefer = gr(teil(schnauze(0.34, 0.15, 0.5, 0.42, 0.02), stoff(0xeee2d0, 0.95), [0, 0, 0.42]), teil(ball(1, 18, 12), stoff(0xff7a8c, 0.45), [0, 0.1, 0.5], [0.05, 0, 0], [0.17, 0.05, 0.3]), ...[-1, 1].map(q => teil(new THREE.ConeGeometry(0.035, 0.11, 10), stoff(0xfffdf4, 0.25), [q * 0.15, 0.14, 0.74], [0.1, 0, 0]))); this.kiefer.position.set(0, -0.47, 0.44);
    this.schlund = teil(ball(1, 24, 16), stoff(0x6d1728, 0.6), [0, -0.42, 0.94]); kopf.add(this.kiefer, this.schlund);
    // ---------- Arme, Keks in der Hand ----------
    const glatt = new THREE.SphereGeometry(1, 12, 10); this.arme = [-1, 1].map(s => new Arm(s, g, { haut: anzugarm, finger: { form: glatt, gross: [0.14, 0.3, 0.12], daumen: [0.118, 0.25, 0.105], farben: [WEISS, WEISS, WEISS, WEISS], dazu: ballen }, rau: 0.78 }));
    this.keks = verschmelze(gr(teil(rohr(0.24, 0.24, 0.08, 24), stoff(0xd1914c, 0.8), [0, 0, 0], [PI / 2, 0, 0]), ...[[0, 0.09], [-0.1, -0.02], [0.09, -0.06], [-0.02, -0.13], [0.12, 0.08]].map(([a, b]) => teil(ball(0.038, 8, 6), stoff(0x4a2a18, 0.7), [a, b, 0.04])))); this.keks.position.set(0, -0.36, 0.2); this.keks.visible = false; this.arme[this.seite > 0 ? 1 : 0].hand.add(this.keks);
  }
  schritt(dt) {
    super.schritt(dt); const T = this.zeit, u = this.geste?.name === 'keks' ? T - this.geste.start : -1; this.kaut = u > 1.75 && u < 4.3 ? T + 0.1 : -1; this.happen = u > 0.75 && u < 2.1; if (T > this.zuck.naechst) this.zuck = { q: wuerfel() < 0.5 ? -1 : 1, ab: T, naechst: T + wuerfel(2.5, 7) };
  }
  stelle() {
    const f = this.f, T = this.zeit; this.stelleRumpf(); this.stelleAugen({ y: 0.43, z: 0.9 });
    // Ohren: hängen bei Traurigkeit, stehen bei Schreck, zucken ab und zu
    const h = f.kammHaengt.y, zu = T - this.zuck.ab; for (const o of this.ohren) { const q = o.userData.q, zuckt = this.zuck.q === q && zu < 0.36 ? Math.sin(zu / 0.36 * PI * 3) * 0.2 * (1 - zu / 0.36) : 0; o.rotation.set(-0.06 + f.kammX.y * 0.8 - Math.max(0, h) * 0.3, q * (0.28 + h * 0.2) + f.hin.y * 0.2, -q * (0.2 + h * 0.85 + zuckt) + f.kammZ.y * 0.7); o.userData.spitze?.rotation.set(klemm(2.35 + f.kammX.y * 2.4 + zuckt * 1.5 + Math.min(0, h) * 2, 1.3, 2.75), 0, -q * 0.3 + f.kammZ.y); }
    // Mund
    const o = klemm(f.offen.y, 0, 1.6), b = klemm(f.breit.y, -1.1, 1.1), bx = 1 + (b > 0 ? 0.12 : 0.2) * b; this.kiefer.rotation.x = 0.05 + o * 0.4; this.kiefer.scale.set(bx, 1, 1 - Math.max(0, -b) * 0.06); this.schlund.position.y = -0.43 - o * 0.08; this.schlund.rotation.x = 0.08 + o * 0.16; this.schlund.scale.set(0.25 * bx, 0.02 + o * 0.13, 0.36);
    this.biege(...this.lampenort, this.lampe.position); this.lampe.scale.setScalar(T % 1.6 < 0.8 ? 1 : 0.62); this.keks.visible = !!this.happen; this.stelleArme([1.05, 0.34, 0.12]);
  }
}
