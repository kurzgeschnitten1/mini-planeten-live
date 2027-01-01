// Ein Planet zum Drehen, für die Webseite: eine Leinwand, ein Planet, ziehen mit Finger oder Maus. Dreht sich langsam von allein weiter
// und rechnet nur, solange man ihn sieht. Der Himmel dahinter kommt von der Seite, die Leinwand ist durchsichtig.
import { THREE, V } from './bausteine.js';
import { lampen } from './grundlagen.js';
import { AN } from './bausatz.js';
import { Planet, planetenvorrat, vorbauen } from './planet.js';
import { bautenvorrat, ordne } from './bauten.js';
import { istAussen } from './aussen.js';
import { klemm } from './huhn.js';

const RAD = Math.PI / 180, GRUND = 14, SCHRAEG = 32, TAN = Math.tan(15 * RAD), kurz = a => a - 360 * Math.round(a / 360);
planetenvorrat.n = 9e5; bautenvorrat.n = Math.min(bautenvorrat.n, 9e5);          // Handys haben weniger Speicher als der Laptop im Stream
export { ordne };

export class Schau {
  // schild(ort, dahinter): bekommt bei jedem Bild, wo der gewählte Bau auf der Leinwand steht (in Bildpunkten der Seite), oder null
  constructor(leinwand, { ruhig = false, schild = () => {} } = {}) {
    this.c = leinwand; this.ruhig = ruhig; this.schild = schild; const r = this.r = new THREE.WebGLRenderer({ canvas: leinwand, antialias: true, alpha: true }); r.setClearColor(0, 0); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.04;
    this.s = new THREE.Scene(); lampen(this.s, 7.5); this.lichter = this.s.children.slice(0, 3); this.tag = this.zielTag = 1; this.k = new THREE.PerspectiveCamera(30, 1, 1, 90); this.teller = new THREE.Group(); this.s.add(this.teller);
    this.gier = -18; this.nick = GRUND; this.schwung = 0; this.zielGier = null; this.zielNick = GRUND; this.kipp = this.zielKipp = 0; this.T = AN; this.da = 0; this.p = null; this.wahl = null; this.weit = 1; this.punkte = Math.min(2, globalThis.devicePixelRatio || 1); this.langsam = 0; this.sicht = true; this.auftrag = 0; this.mass = { r: 4.4, hoch: 4.4, mitte: 0.7 }; this.fern = null; this.mitte = 0.7;
    this.greife(); this.messe(); new ResizeObserver(() => this.messe()).observe(leinwand); new IntersectionObserver(l => { this.sicht = l.at(-1).isIntersecting; if (this.sicht) this.los(); }).observe(leinwand); this.los();
  }
  messe() { const b = this.c.clientWidth, h = this.c.clientHeight; if (!b || !h) return; this.r.setPixelRatio(this.punkte); this.r.setSize(b, h, false); this.k.aspect = b / h; this.k.updateProjectionMatrix(); this.breit = b / h; }
  // Waagerecht ziehen dreht. Senkrecht gehört auf dem Handy dem Blättern der Seite, mit der Maus kippt es den Planeten
  greife() {
    const c = this.c; c.style.touchAction = 'pan-y'; let an = null;
    c.addEventListener('pointerdown', e => { if (an || (e.pointerType === 'mouse' && e.button)) return; an = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() }; this.zielGier = null; this.schwung = 0; this.haelt = true; c.setPointerCapture?.(e.pointerId); });
    c.addEventListener('pointermove', e => { if (an?.id !== e.pointerId) return; const t = performance.now(), dx = e.clientX - an.x, dy = e.clientY - an.y, grad = 180 / Math.max(260, c.clientWidth * 0.8); this.gier += dx * grad; if (e.pointerType === 'mouse') this.zielNick = this.nick = klemm(this.nick + dy * grad, -24, 62); this.schwung = this.schwung * 0.6 + 0.4 * dx * grad / Math.max(0.008, (t - an.t) / 1000); Object.assign(an, { x: e.clientX, y: e.clientY, t }); if (Math.abs(dx) > 1) this.waehle(null); });
    const los = e => { if (an?.id !== e.pointerId) return; if (performance.now() - an.t > 90) this.schwung = 0; an = null; this.haelt = false; }; for (const w of ['pointerup', 'pointercancel', 'lostpointercapture']) c.addEventListener(w, los);
  }
  // Tag und Nacht wechseln weich. Nachts scheint nur der Mond, und alles, was leuchtet, kommt heraus
  nachts(an) { this.zielTag = an ? 0 : 1; if (this.ruhig) this.tag = this.zielTag; this.beleuchte(); }
  beleuchte() { const t = this.tag, [himmel, sonne, rand] = this.lichter, m = (n, h) => n + (h - n) * t; himmel.intensity = m(0.5, 1.75); himmel.color.setHex(0x6d86ff).lerp(TAG[0], t); himmel.groundColor.setHex(0x2a2160).lerp(TAG[1], t); sonne.intensity = m(0.75, 2.7); sonne.color.setHex(0xa9c0ff).lerp(TAG[2], t); rand.intensity = m(1.9, 1.5); }
  // Wieder so stehen wie am Anfang
  gerade() { this.waehle(null); this.schwung = 0; this.zielNick = GRUND; this.zielGier = this.gier + kurz(-18 - this.gier); }
  drehe(grad) { this.waehle(null); this.schwung = 0; this.zielGier = (this.zielGier ?? this.gier) + grad; }
  // Baut den Planeten in kleinen Stücken und tauscht ihn dann aus. Kommt schon der nächste Wunsch, wird dieser fallen gelassen
  // vorn: Dieser Bau soll auf jeden Fall zu sehen sein, auch wenn sonst andere im Schaufenster stehen
  async zeige(bild, { sofort = false, vorn = null } = {}) {
    if (vorn && vorn !== 'TIER') bild = { ...bild, vorn: [vorn, ...(bild.vorn ?? []).filter(k => k !== vorn)] }; this.bild0 = bild;
    const nr = ++this.auftrag, gen = vorbauen(bild); let t = performance.now(), x; while (!(x = gen.next()).done) if (!sofort && performance.now() - t > 14) { await new Promise(f => setTimeout(f)); if (nr !== this.auftrag) return false; t = performance.now(); }
    const p = new Planet({ nr: 1, name: '', stufe: 1, alter: 0, bauten: {}, teile: {}, funde: {}, dinge: {}, rakete: 1, flug: null, sterne: 0, ...bild }); if (this.p) { this.teller.remove(this.p.g); this.p.g.traverse(o => { if (o.isBuendel) o.dispose(); }); } this.p = p; p.schritt(this.T); this.mass = ausmass(p.g); this.teller.add(p.g); this.waehle(null); this.da = sofort || this.ruhig ? 1 : 0; this.zielNick = GRUND; return true;
  }
  // Dreht den Planeten zu einem Bau und zeigt so lange dessen Schild. Der Planet rollt dabei so, dass man den Bau schräg von vorn sieht und nicht aufs Dach
  waehle(name) { if (name === this.wahl) return; this.wahl = null; this.zielKipp = 0; this.schild(null); if (!name || !this.p) return; if (name !== 'TIER' && !(this.p.fenster.bild.bauten[name] > 0) && this.bild0?.bauten?.[name] > 0) { this.zeige(this.bild0, { vorn: name }).then(da => da && this.p.fenster.bild.bauten[name] > 0 && this.waehle(name)); return; } const [l, b] = this.p.platzVon(name) ?? []; if (l === undefined) return; this.wahl = name; this.schwung = 0; this.zielGier = this.gier + kurz(-l - this.gier); this.zielNick = GRUND; this.zielKipp = istAussen(name) ? 0 : klemm(GRUND + SCHRAEG - b, -40, 80); }
  los() { if (this.laeuft) return; this.laeuft = true; this.vor = performance.now(); requestAnimationFrame(t => this.bild(t)); }
  bild(t) {
    if (!this.sicht) { this.laeuft = false; return; } requestAnimationFrame(q => this.bild(q)); const roh = (t - this.vor) / 1000; if (roh < 0.014) return; this.vor = t; const dt = Math.min(0.05, Math.max(0, roh)); this.schritt(dt);
    // Kommt das Handy nicht nach, wird erst das Bild gröber, dann fallen die Schatten weg
    this.langsam = klemm(this.langsam + (roh > 0.045 ? 1 : -0.5), 0, 60); if (this.langsam >= 60) { this.langsam = 0; if (this.punkte > 1.3) { this.punkte = Math.max(1.2, this.punkte * 0.7); this.messe(); } else if (this.r.shadowMap.enabled) { this.r.shadowMap.enabled = false; this.s.traverse(o => { if (o.isLight) o.castShadow = false; }); } }
  }
  schritt(dt) {
    this.T += dt; this.da = Math.min(1, this.da + dt / 0.55); const f = 1 - Math.exp(-dt * 5); if (this.tag !== this.zielTag) { this.tag += (this.zielTag - this.tag) * f; if (Math.abs(this.tag - this.zielTag) < 0.01) this.tag = this.zielTag; this.beleuchte(); }
    if (this.zielGier !== null) { this.gier += (this.zielGier - this.gier) * f; if (!this.wahl && Math.abs(this.zielGier - this.gier) < 0.3) this.zielGier = null; } else if (!this.haelt) { this.gier += (this.schwung + (this.ruhig ? 0 : 5)) * dt; this.schwung *= Math.exp(-dt * 2.6); }
    this.nick += (this.zielNick - this.nick) * f; this.kipp += (this.zielKipp - this.kipp) * f; const x = this.da - 1, gross = this.da >= 1 ? 1 : 1 + 2.2 * x ** 3 + 1.2 * x ** 2;
    this.teller.rotation.set(-this.kipp * RAD, this.gier * RAD, 0); this.teller.scale.setScalar(Math.max(0.001, gross)); this.p?.schritt(this.T);
    // So weit weg, dass beim Drehen nichts über den Rand ragt. Zwischen zwei Planeten fährt die Kamera weich
    const seite = Math.sin(Math.atan(TAN * (this.breit || 1))), will = Math.max(this.mass.r / seite, this.mass.hoch / TAN + 1.2), g = this.fern === null || this.ruhig ? 1 : f; this.fern = (this.fern ?? will) + (will - (this.fern ?? will)) * g; this.mitte += (this.mass.mitte - this.mitte) * g; const n = this.fern, a = this.nick * RAD, m = this.mitte; this.k.position.set(0, m + Math.sin(a) * n, Math.cos(a) * n); this.k.lookAt(0, m, 0);
    if (this.wahl) { const o = this.p.ort(this.wahl, 1.5, ORT); o.project(this.k); this.schild({ x: (o.x * 0.5 + 0.5) * this.c.clientWidth, y: (0.5 - o.y * 0.5) * this.c.clientHeight, name: this.wahl === 'TIER' ? this.bild0.tier : this.wahl }); }
    this.r.render(this.s, this.k);
  }
}
const ORT = V(0, 0, 0), ECKE = V(0, 0, 0), TAG = [0xcfe0ff, 0x7a5fae, 0xfff0cf].map(f => new THREE.Color(f));
// Wie weit ein Planet zur Seite und nach oben und unten reicht. Es reicht, jede siebte Ecke anzusehen. Einzelne Spitzen zählen nicht
export function ausmass(g) {
  const weit = [], hoch = []; g.updateMatrixWorld(true); const zurueck = g.matrixWorld.clone().invert(), m = new THREE.Matrix4();
  g.traverse(o => { const p = o.isMesh && !o.isInstancedMesh && !o.isBuendel && o.visible && o.material.blending !== THREE.AdditiveBlending && o.geometry.attributes.position; if (!p) return; m.multiplyMatrices(zurueck, o.matrixWorld); for (let i = 0; i < p.count; i += 7) { ECKE.fromBufferAttribute(p, i).applyMatrix4(m); weit.push(Math.hypot(ECKE.x, ECKE.z)); hoch.push(ECKE.y); } });
  if (weit.length < 50) return { r: 4.4, hoch: 4.4, mitte: 0.7 }; weit.sort((a, b) => a - b); hoch.sort((a, b) => a - b); const bei = (l, x) => l[Math.floor((l.length - 1) * x)], oben = bei(hoch, 0.998), unten = bei(hoch, 0.004);
  return { r: klemm(bei(weit, 0.996) + 0.15, 3.9, 8), hoch: klemm((oben - unten) / 2 + 0.3, 3.9, 7.5), mitte: klemm((oben + unten) / 2, 0, 1.6) };
}
