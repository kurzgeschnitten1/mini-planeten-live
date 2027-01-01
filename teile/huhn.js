// Das Huhn: weiße Federn, Fliegerhaube, Brille, Schal, Schnabel nach Lauten. Wie es sich bewegt, steht in figur.js
import { THREE, z, V, PI } from './bausteine.js';
import { Arm, Figur, LL, am, ball, biegbar, feder, federform, federn, formen, gr, klemm, lage, misch, reif, rohr, rund, stoff, teil, verschmelze, weich } from './figur.js';
export * from './figur.js';

const A = V(0, 0, 0), B = V(0, 0, 0), C = V(0, 0, 0), D = V(0, 0, 0), E = V(0, 0, 0), H = V(0, 0, 0);
// ---------- Flügel: Arm mit Federn ----------
const CREME = [0xffffff, 0xfffaf0, 0xfff3e0, 0xfdf6ea];
function federkleid(nimm, gew) {
  const dick = q => 0.36 - 0.135 * q, prof = [[0, -LL - 0.24], [0.13, -LL - 0.2], [0.2, -LL - 0.1]]; for (let i = 16; i >= 0; i--) prof.push([dick(i / 16), -LL * i / 16]); prof.push([0.33, 0.12], [0.22, 0.24], [0, 0.3]);
  nimm(new THREE.LatheGeometry(prof.map(q => new THREE.Vector2(...q)), 16), new THREE.Matrix4().makeScale(1, 1, 0.72), 0xffffff, q => gew(-q.y));
  for (let i = 1; i < 20; i++) for (let j = 0; j < 12; j++) { const y = i / 20 * LL, a = (j + (i % 2) * 0.5) / 12 * PI * 2, r = dick(i / 20), w = gew(y); nimm(feder, lage(V(Math.cos(a) * r, -y, Math.sin(a) * r * 0.72), V(0, 1, 0), V(Math.cos(a), -0.14, Math.sin(a) * 0.8).normalize(), [0.1, 0.19, 0.03]), CREME[(i * 7 + j) % 4], () => w); }
  // Schwungfedern an der Außenkante, machen aus dem Arm einen Flügel
  for (let i = 0; i < 9; i++) { const y = LL * (0.34 + i * 0.068), d = V(0, -0.78, -0.62).normalize(), w = gew(y); nimm(feder, lage(V((i % 2 - 0.5) * 0.05, -y, -0.1).addScaledVector(d, 0.2), d.clone().negate(), V(1, 0, (i % 2 - 0.5) * 0.3).normalize(), [0.115, 0.31 - Math.abs(i - 4) * 0.012, 0.035]), CREME[i % 4], () => w); }
}
class Bein {
  constructor(s, eltern, horn, gefieder) {
    this.huefte = V(s * 0.5, -1.52, 0.04); this.ober = teil(formen(rohr(0.34, 0.13, 0.62, 18), v => { v.y -= 0.24; }), gefieder); this.lauf = teil(formen(rohr(0.085, 0.07, 0.56, 14), v => { v.y -= 0.26; }), horn);
    this.fuss = gr(...[-0.55, 0, 0.55].map(d => teil(ball(1, 14, 10), horn, [Math.sin(d) * 0.22, 0, Math.cos(d) * 0.22], [0, d, 0], [0.08, 0.065, 0.28])), teil(ball(1, 12, 8), horn, [0, 0, -0.12], [0, 0, 0], [0.065, 0.06, 0.15])); this.fuss = verschmelze(this.fuss); this.g = gr(this.ober, this.lauf, this.fuss); eltern.add(this.g);
  }
  setze(x, y, w, nick) {
    const l = 0.5, ziel = A.set(x, y, w), d = B.copy(ziel).sub(this.huefte); let len = klemm(d.length(), 0.3, l * 2 - 0.01); d.normalize(); const q = C.set(0, 0, -1).addScaledVector(d, d.z).normalize(), k = Math.sqrt(Math.max(0, l * l - len * len / 4)), knie = D.copy(this.huefte).addScaledVector(d, len / 2).addScaledVector(q, k);
    this.ober.position.copy(this.huefte); this.ober.quaternion.setFromUnitVectors(E.set(0, -1, 0), H.copy(knie).sub(this.huefte).normalize()); const f = this.huefte.clone().addScaledVector(d, len); this.lauf.position.copy(knie); this.lauf.quaternion.setFromUnitVectors(E.set(0, -1, 0), H.copy(f).sub(knie).normalize()); this.fuss.position.copy(f); this.fuss.rotation.x = nick;
  }
}


export class Huhn extends Figur {
  constructor(wie) {
    super(wie); const g = this.g;
    const gefieder = stoff(0xffffff, 0.92), koerper = biegbar(gefieder, this.spine), tiefe = biegbar(new THREE.MeshDepthMaterial(), this.spine), leder = stoff(0x7a4526, 0.5), messing = stoff(0xffc24a, 0.32, 0.75), rot = stoff(0xf0323c, 0.32), blau = stoff(0x2a6cf5, 0.85), schwarz = stoff(0x25233f, 0.55), horn = stoff(0xffa01c, 0.34), braun = stoff(0x7a4526, 0.9);
    // Körper mit Federn
    const profil = new THREE.CatmullRomCurve3([[0, -1.9], [0.75, -1.8], [1.25, -1.35], [1.4, -0.75], [1.3, -0.1], [1.1, 0.4], [0.86, 0.75], [0.74, 1.2]].map(([x, y]) => V(x, y, 0))), pu = profil.getPoints(30).map(p => new THREE.Vector2(Math.max(0, p.x), p.y)), radius = y => { for (let i = 1; i < pu.length; i++) if (pu[i].y >= y) { const a = (y - pu[i - 1].y) / (pu[i].y - pu[i - 1].y); return pu[i - 1].x + a * (pu[i].x - pu[i - 1].x); } return 0.8; };
    const rumpf = teil(new THREE.LatheGeometry(pu, 40).scale(1, 1, 0.92), koerper), liste = []; let reihe = 0;
    for (let y = 0.72; y > -1.6; y -= 0.105, reihe++) { const r = radius(y), n = Math.round(r * 6.28 / 0.15), neig = (radius(y + 0.06) - radius(y - 0.06)) / 0.12; for (let i = 0; i < n; i++) { const a = (i + (reihe % 2) * 0.5 + (z() - 0.5) * 0.2) / n * 6.283, no = V(Math.cos(a), -neig * 0.9 - 0.1, Math.sin(a)).normalize(); liste.push([V(Math.cos(a) * r, y, Math.sin(a) * r * 0.92), V(0, 1, 0), no, [0.095 + z() * 0.02, 0.19 + z() * 0.045, 0.03], CREME[Math.floor(z() * 4)], (z() - 0.5) * 0.3]); } }
    const kleid = federn(liste, koerper); rumpf.customDepthMaterial = kleid.customDepthMaterial = tiefe; rumpf.frustumCulled = false; g.add(rumpf, kleid);
    // Schwanzfedern
    this.schwanz = gr(federn([-0.7, -0.35, 0, 0.35, 0.7].flatMap((a, i) => [[V(Math.sin(a) * 0.5, 0.42 * Math.cos(a), -0.34), V(-Math.sin(a), -Math.cos(a), 0.55).normalize(), V(Math.sin(a) * 0.4, 0.4, 1).normalize(), [0.24, 0.62, 0.055], CREME[i % 4]]]), gefieder)); g.add(this.schwanz);
    // Hals, Kopf
    this.hals = gr(); this.kopf = gr(); this.hals.add(this.kopf); g.add(this.hals); const kopf = this.kopf, fest = gr(teil(ball(0.88, 40, 28), gefieder, [0, 0, 0], [0, 0, 0], [1, 0.96, 0.95]));
    fest.add(teil(new THREE.SphereGeometry(0.94, 44, 22, 0, 6.2832, 0, 1.36), leder, [0, 0.02, -0.03], [-0.42, 0, 0], [1, 0.98, 0.97]), teil(reif(0.905, 0.055, 10, 60), stoff(0x55301a, 0.6), [0, 0.2, 0.04], [PI / 2 - 0.42, 0, 0], [1.005, 0.98, 1]));
    for (const x of [-0.3, 0.3]) fest.add(teil(reif(0.915, 0.014, 6, 40, 2.1), stoff(0xd9a066, 0.7), [x, 0.03, -0.05], [0, PI / 2, 0]));
    for (const q of [-1, 1]) fest.add(teil(ball(1), leder, [q * 0.87, -0.12, 0.02], [0, 0, q * 0.1], [0.12, 0.4, 0.32]), teil(ball(1, 16, 10), messing, [q * 0.98, -0.08, 0.04], [0, 0, 0], [0.045, 0.075, 0.075]));
    fest.add(teil(reif(0.93, 0.06, 8, 60), schwarz, [0, 0.42, 0], [PI / 2 - 0.3, 0, 0], [1, 0.97, 1.6]), teil(rund(0.16, 0.09, 0.09, 0.03), messing, [0, 0.62, 0.86], [-0.6, 0, 0]));
    for (const q of [-1, 1]) fest.add(am(gr(teil(reif(0.27, 0.07, 14, 40), messing), teil(ball(0.27, 28, 14), stoff(0x4fc3ff, 0.06, 0.1), [0, 0, 0], [0, 0, 0], [1, 1, 0.32]), teil(new THREE.CircleGeometry(0.07, 18), new THREE.MeshBasicMaterial({ color: 0xffffff }), [-0.1, 0.1, 0.1], [0, 0, 0], [1.5, 0.7, 1], false)), [q * 0.32, 0.63, 0.73], [-0.62, q * 0.3, 0]));
    kopf.add(verschmelze(fest)); const kl = []; for (let i = 0; i < 420; i++) { const y = 1 - 2 * (i + 0.5) / 420, a = i * 2.39996, r = Math.sqrt(1 - y * y), n = V(Math.cos(a) * r, y, Math.sin(a) * r); if (y > 0.3 || (n.z > 0.72 && Math.abs(n.x) < 0.62 && y > -0.42) || n.z < -0.4) continue; kl.push([n.clone().multiplyScalar(0.87).multiply(V(1, 0.96, 0.95)), V(0, 1, 0).addScaledVector(n, -n.y).normalize(), n.clone().add(V(0, 0.2, 0)).normalize(), [0.08, 0.135, 0.026], CREME[i % 4]]); } kopf.add(federn(kl, gefieder));
    // Kamm und Kehllappen, schwingen nach
    this.kamm = [[0.27, 0.82, 0.13, 0.27, 0.19, 0.45], [0, 0.86, 0.14, 0.34, 0.2, 0], [-0.28, 0.8, 0.12, 0.25, 0.18, -0.45]].map(([w, y, a, b, c, d]) => { const k = gr(teil(ball(1, 22, 16), rot, [0, b * 0.82, 0], [0, 0, 0], [a, b, c])); k.position.set(0, y, w); k.userData.d = d; return k; }); kopf.add(am(gr(...this.kamm), [0, 0, 0], [0, -0.95, 0]));
    this.lappen = [-1, 1].map(q => { const k = gr(teil(ball(1, 20, 14), rot, [0, -0.2, 0], [0, 0, 0], [0.12, 0.24, 0.1])); k.position.set(q * 0.12, -0.46, 0.84); k.userData.q = q; kopf.add(k); return k; });
    // Augen
    const weiss = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.08, clearcoat: 1 }), iris = stoff(0x1f9e8f, 0.2), pupille = stoff(0x120d2c, 0.12), lidstoff = stoff(0xf3dfc2, 0.8), hell = new THREE.MeshBasicMaterial({ color: 0xffffff }), halb = new THREE.SphereGeometry(0.297, 30, 14, 0, 6.2832, 0, PI / 2), rand = reif(0.296, 0.011, 6, 36), kappe = (q, w) => new THREE.SphereGeometry(q, 30, 10, 0, 6.2832, 0, w).rotateX(PI / 2), irisrand = stoff(0x0f5f5c, 0.3);
    this.augen = [-1, 1].map(q => { const i = gr(teil(kappe(0.2785, 0.66), irisrand), teil(ball(1, 24, 14), pupille, [0, 0, 0.274], [0, 0, 0], [0.098, 0.098, 0.014]), teil(kappe(0.2805, 0.56), iris)), lid = () => gr(teil(halb, lidstoff), teil(rand, braun, [0, 0, 0], [PI / 2, 0, 0])), o = lid(), u = lid(), a = gr(teil(ball(0.275), weiss), i, teil(ball(0.05, 12, 8), hell, [-0.06, 0.085, 0.292], [0, 0, 0], [1.15, 1.15, 0.3], false), teil(ball(0.024, 10, 6), hell, [0.062, -0.055, 0.297], [0, 0, 0], [1, 1, 0.35], false), o, u), b = teil(ball(1, 20, 12), braun, [q * 0.37, 0.36, 1.0], [0, q * 0.3, 0], [0.21, 0.055, 0.06]); kopf.add(am(a, [q * 0.32, 0.05, 0.68], [0, q * 0.16, 0], 1.08), b); return { q, i, o, u, b, w: a }; });
    // Schnabel mit zwei Gelenken, Mundhöhle, Zunge
    const form = () => formen(new THREE.SphereGeometry(1, 30, 20), v => { const k = (v.z + 1) / 2, e = 1 - 0.78 * Math.pow(k, 1.25); v.x *= e; v.y = v.y * e - 0.32 * k * k; });
    this.oben = gr(teil(form(), horn, [0, 0, 0.36], [0, 0, 0], [0.33, 0.23, 0.46]), ...[-1, 1].map(q => teil(ball(1, 12, 8), stoff(0x9c5608, 0.6), [q * 0.09, 0.1, 0.62], [0, 0, q * 0.4], [0.018, 0.035, 0.03]))); this.oben.position.set(0, -0.2, 0.62);
    this.unten = gr(teil(form(), stoff(0xf08a12, 0.4), [0, 0, 0.3], [0, 0, 0], [0.26, 0.11, 0.36]), teil(ball(1, 18, 12), stoff(0xff7a8c, 0.45), [0, 0.075, 0.33], [0, 0, 0], [0.12, 0.045, 0.19])); this.unten.position.set(0, -0.355, 0.62);
    this.schlund = teil(ball(1, 24, 16), stoff(0x7d1a2c, 0.6), [0, -0.33, 0.84]); kopf.add(this.oben, this.unten, this.schlund);
    // Schal: Ring und schwingender Zipfel
    this.schal = gr(teil(formen(reif(0.86, 0.25, 14, 138), v => { const a = Math.atan2(v.y, v.x), r = Math.hypot(v.x, v.y), k = 1 + Math.sin(a * 46) * 0.014; v.x *= k; v.y *= k; v.z *= 0.82 + Math.sin(a * 46) * 0.05; }), blau, [0, 0, 0], [PI / 2 - 0.12, 0, 0])); g.add(this.schal);
    const zg = new THREE.BufferGeometry(), zi = []; for (let i = 0; i < 14; i++) for (let j = 0; j < 10; j++) { const a = i * 10 + j, b = i * 10 + (j + 1) % 10; if (i < 13) zi.push(a, b, a + 10, b, b + 10, a + 10); } zg.setIndex(zi); zg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(140 * 3), 3)); this.zipfel = teil(zg, new THREE.MeshStandardMaterial({ color: 0x2a6cf5, roughness: 0.85, side: THREE.DoubleSide })); this.zipfel.frustumCulled = false; g.add(this.zipfel);
    this.fransen = gr(...[0, 1, 2, 3, 4].map(i => teil(new THREE.CapsuleGeometry(0.032, 0.13, 3, 8), blau, [(i - 2) * 0.1, -0.09, 0]))); g.add(this.fransen);
    // Flügel und Beine
    this.arme = [-1, 1].map(s => new Arm(s, g, { haut: federkleid, finger: { form: federform(10, 10), gross: [0.125, 0.33, 0.085], daumen: [0.105, 0.27, 0.075], farben: CREME } })); this.beine = [new Bein(-1, g, horn, gefieder), new Bein(1, g, horn, gefieder)];
  }
  // Werte auf die Figur übertragen, einmal je Bild
  stelle() {
    const f = this.f, T = this.zeit, S = this.spine.value; const { ge, hub } = this.stelleRumpf();
    this.biege(0, 0.66, 0, this.schal.position); this.neige(0.66, this.schal); this.biege(0, -0.85, -1.1, this.schwanz.position); this.schwanz.rotation.set(-0.25 + f.hoch.v * 0.08, f.schwanz.y, f.schwanz.y * 0.5);
    this.kamm.forEach((k, i) => k.rotation.set(k.userData.d + f.kammX.y * (1 + i * 0.15) + f.kammHaengt.y * 0.35, 0, f.kammZ.y - f.kammHaengt.y * 0.95)); this.lappen.forEach(k => k.rotation.set(0.1 + f.lappenX.y, 0, k.userData.q * 0.12 + f.lappenZ.y));
    this.stelleAugen();
    // Schnabel
    const o = klemm(f.offen.y, 0, 1.6), b = klemm(f.breit.y, -1.1, 1.1), bx = 1 + (b > 0 ? 0.17 : 0.24) * b; this.oben.rotation.x = 0.06 - o * 0.17; this.unten.rotation.x = 0.16 + o * 0.56; this.oben.scale.set(bx, 1, 1 - Math.max(0, -b) * 0.05); this.unten.scale.set(bx, 1, 1 - Math.max(0, -b) * 0.08); this.schlund.position.y = -0.33 - o * 0.06; this.schlund.rotation.x = 0.12 + o * 0.17; this.schlund.scale.set(0.2 * bx, 0.045 + o * 0.115, 0.25);
    // Schalzipfel als Band nachrechnen
    const p = this.zipfel.geometry.attributes.position, x = f.schalX.y, w = f.schalZ.y, P0 = this.biege(0.58, 0.68, 0.98, new THREE.Vector3()), P1 = this.biege(0.72 + x * 0.35, 0.14, 1.17 + Math.max(0, w) * 0.4, new THREE.Vector3()), P2 = V(0.82 + x, -0.44 + Math.abs(x) * 0.1, 1.27 + Math.max(-0.03, w)).add(V(S.x * 0.2, 0, S.y * 0.2)), quer = V(0.86, 0.14, -0.5).normalize(), raus = V(0.5, 0.12, 0.86).normalize(), v = A;
    for (let i = 0; i < 14; i++) { const t = i / 13, a = (1 - t) * (1 - t), c = 2 * t * (1 - t), d = t * t, breite = 0.2 + t * 0.06, wl = Math.sin(t * 5 + T * 1.3) * 0.012; for (let j = 0; j < 10; j++) { const h = j / 10 * PI * 2, hx = Math.sign(Math.cos(h)) * Math.pow(Math.abs(Math.cos(h)), 0.6) * breite, hz = Math.sign(Math.sin(h)) * Math.pow(Math.abs(Math.sin(h)), 0.6) * 0.075 + wl; v.set(0, 0, 0).addScaledVector(P0, a).addScaledVector(P1, c).addScaledVector(P2, d).addScaledVector(quer, hx).addScaledVector(raus, hz); p.setXYZ(i * 10 + j, v.x, v.y, v.z); } }
    p.needsUpdate = true; this.zipfel.geometry.computeVertexNormals(); this.fransen.position.copy(P2); this.fransen.rotation.set(-w * 1.2, 0.52, x * 0.8);
    this.stelleArme();
    // Beine
    const auf = this.steht || this.gehend > 0.02; this.beine.forEach((c, i) => { c.g.visible = auf; if (!auf) return; const ph = ((this.takt / (PI * 2)) + (i ? 0.5 : 0)) % 1, heb = ph > 0.58 ? Math.sin((ph - 0.58) / 0.42 * PI) : 0, vor = ph < 0.58 ? misch(0.32, -0.32, ph / 0.58) : misch(-0.32, 0.32, weich(0.58, 1, ph)), s = i ? 1 : -1; c.setze(s * 0.46, -2.42 - hub + heb * 0.3 * ge, 0.06 + vor * ge, heb * 0.5 * ge); });
  }
}
