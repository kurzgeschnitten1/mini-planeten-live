// Geschenke unter 99 Münzen an einer Station. Die großen Auftritte ab 99 Münzen stehen in grosse.js.
// klein: Bis zu fünf Geschenke schweben an Herzballons herab und platzen vor dem Planeten zu Herzen und Kristallen auf.
// nett:  Ein Küken bringt das Paket im Flitzer, vorne platzt es groß auf, dann fliegt das Geschenk dorthin, wo sich am Planeten etwas verändert.
// fall:  In Gruppen, wenn viele Planeten im Bild stehen, fällt nur das Paket vom Himmel.
// Im Geschenkregen (ab 99 Münzen, mehrere warten) kommt es statt im Flitzer als Komet und schlägt vor dem Planeten ein. Blitz und Wackeln macht die Szene.
// x.auf: Augenblick, in dem das Geschenk aufplatzt. x.burst oder x.wechsel[0].zeit: Augenblick, in dem das Neue da ist.
import { THREE, V, PI, t, netz, gruppe, glanz, Rohr, Reif, Dreh, Kiste, Dreiecke, kueken } from './bausteine.js';
import { klemm, misch, weich, wuerfel } from './huhn.js';
import { plopp, arbeiter, kasten, glas } from './grundlagen.js';
import { reihe, stange, herz } from './dingteile.js';
import { welle } from './funken.js';
import { LEITER } from './klaenge.js';

export const paket = (f = 0xff5fb0, band = 0xffe27a) => netz([t(Kiste(1.1, 0.9, 1.1, 0.08), f), t(Kiste(1.2, 0.26, 1.2, 0.06), f, [0, 0.5, 0]), t(kasten(0.24, 1.2, 1.24), band, [0, 0.06, 0]), t(kasten(1.24, 1.2, 0.24), band, [0, 0.06, 0]), t(Reif(0.22, 0.08, 14), band, [-0.2, 0.82, 0], [0, 0.5, 0.5]), t(Reif(0.22, 0.08, 14), band, [0.2, 0.82, 0], [0, -0.5, -0.5])]);
export const PAKETFARBEN = [[0x4fd2ff, 0xffffff], [0xff5fb0, 0xffe27a], [0x9b5cff, 0xffc928], [0xffc21f, 0xe8344e], [0xe8344e, 0xffe27a]];
export const flitzer = () => { const h = new THREE.Mesh(new THREE.SphereGeometry(0.62, 16, 7, 0, 6.2832, 0, PI / 2), glas); h.position.y = 0.12; return gruppe(netz([t(Dreh([[0, -0.3], [0.7, -0.18], [1.1, 0.02], [0.72, 0.16], [0, 0.18]], 20), m => m.y > 0.03 ? 0xf4f6ff : 0xff7a2f), t(Reif(1.02, 0.07, 26), 0xffc928, [0, 0.03, 0], [PI / 2, 0, 0]), t(Rohr(0.3, 0.2, 0.2, 10), 0x3a3478, [0, -0.32, 0])]), netz(kueken(0.9)), h); };
const laden = new THREE.TextureLoader(), bilder = new Map();
// Das Bild des Geschenks aus TikTok, immer vor allem anderen zu sehen. Fehlt es, zeigt der Auftritt ein Paket
export const geschenkbild = url => { if (!url) return null; let x = bilder.get(url); if (!x) { x = laden.load(url, undefined, undefined, () => { x.kaputt = true; }); x.colorSpace = THREE.SRGBColorSpace; bilder.set(url, x); if (bilder.size > 60) { const [k, y] = bilder.entries().next().value; bilder.delete(k); y.dispose(); } } const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: x, transparent: true, depthTest: false, toneMapped: false })); s.renderOrder = 12; s.textur = x; return s; };
const gut = b => !!b && !!b.textur.image && !b.textur.kaputt;
const schickt = m => `schickt ${m.stand > 1 ? m.stand + ' mal ' : ''}${m.geschenk}`;

const ROT = [0xff3f6e, 0xff7ab0, 0xffc928, 0x57c8ff, 0xb58bff], ROSA = [0xff5d8a, 0xff9bd2, 0xffffff, 0xffe27a];
// Strahlenkranz hinter dem Geschenk
const KRANZ = Dreiecke(reihe(12, (i, a) => [[0, 0, 0], [Math.cos(a - 0.13), Math.sin(a - 0.13), 0], [Math.cos(a + 0.13), Math.sin(a + 0.13), 0]])), KRANZSTOFF = new THREE.MeshBasicMaterial({ color: 0xfff1a8, transparent: true, opacity: 0.55, depthTest: false, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });

// Ein Geschenk als Bild, solange es das Bild gibt, sonst als Paket
function gabe(m, farben) { const o = new THREE.Group(), pk = paket(...farben), bild = geschenkbild(m.bild); o.add(pk); if (bild) o.add(bild); o.stell = k => { const b = gut(bild); o.visible = k > 0.001; if (bild) { bild.visible = b; bild.scale.setScalar(Math.max(0.001, k)); } pk.visible = !b; pk.scale.setScalar(Math.max(0.001, k * 0.52)); }; o.imBild = () => gut(bild); o.neige = w => { if (bild) bild.material.rotation = w; pk.rotation.z = w; }; return o; }

export function klein(st, x, wort) {
  const m = x.m, N = Math.round(klemm(m.stand ?? 1, 1, 5)), auf = x.auf - x.ab, ende = x.d, regen = {}, l = [], stand0 = m.stand ?? 1, gross = [1.9, 1.6, 1.45, 1.25, 1.15][N - 1];
  for (let i = 0; i < N; i++) { const q = i - (N - 1) / 2, o = gabe(m, PAKETFARBEN[0]), ballon = netz([herz(ROT[i], [0, 1.72, 0], [0, 0, 0], 0.62), stange(0.018, 0.95, 0xffffff, [0, 0.72, 0])], glanz); o.add(ballon); st.g.add(o); l.push({ o, ballon, i, x: q * [0, 1.9, 1.6, 1.4, 1.25][N - 1], y: 1.85 - Math.abs(q) ** 1.5 * 0.3, z: 4.2 - Math.abs(q) * 0.25, spaet: i * 0.08 }); }
  const wer = arbeiter(), h = st.steh(wer, st.platz('ARBEIT'), 0.95, 0.1), ort = V(0, 0, 0);
  return u => {
    for (const e of l) {
      const nach = u - auf - e.spaet, p = klemm((u + 0.45 - e.spaet * 0.5) / (auf + 0.45 + e.spaet * 0.5)), s = 1 - (1 - p) ** 1.8, weg = weich(ende - 0.5, ende - 0.08, u + e.spaet * 0.6);
      e.o.position.set(e.x + (1 - s) * (1.8 + e.i * 0.4) + Math.sin(u * 3.2 + e.i * 2) * 0.22 * (1 - p), misch(8.4, e.y, s) + (nach > 0 ? Math.sin(u * 4 + e.i) * 0.05 : 0), misch(2.6, e.z, s)); e.o.rotation.z = nach < 0 ? Math.sin(u * 3.4 + e.i) * 0.14 : 0; e.ballon.visible = nach < 0;
      e.o.stell(p <= 0 ? 0 : (nach < 0 ? 0.92 : misch(0.92, gross, plopp(nach / 0.32))) * (1 - weg)); e.o.neige(nach > 0 ? Math.sin(u * 5 + e.i) * 0.1 : 0);
      st.einmal(e, nach >= 0, () => { if (e.i) st.hoer('plink', { tempo: LEITER[e.i] }); else st.hoer('gabe_klein'); e.o.getWorldPosition(ort).y += 0.9; st.b.spritz(ort.clone(), N > 2 ? 9 : 16, 1.0, ROSA); st.b.herzen(ort.clone(), N > 2 ? 4 : 9); });
    }
    st.einmal(regen, u >= auf + 0.12, () => { st.hoer('kristall'); const n = V(0, 0.75, 0.66); for (let i = 0; i < Math.min(12, 6 + N); i++) st.b.kristall(l[i % N].o.getWorldPosition(ort).clone(), n, 1.6); });
    h.stell(plopp((u - auf * 0.25) / 0.35)); wer.children[0].position.y = u > auf ? Math.abs(Math.sin((u - auf) * 6.5)) * 0.55 : 0; x.text = u < auf || m.stand > stand0 ? schickt(m) : wort;
  };
}

// Der Flitzer kommt von rechts, lässt das Paket über der Mitte fallen und fliegt links davon
function imFlitzer(st, farben, auf, MITTE) {
  const fallzeit = Math.min(0.32, auf * 0.4), los = auf - fallzeit, weg = new THREE.CatmullRomCurve3([[8.2, 5.2, -1], [4.6, 3.2, 3.2], [0.4, 3.05, 4.6], [-3.9, 3.6, 3.4], [-9, 7.0, -2]].map(q => V(...q))), fl = flitzer(), pk = paket(...farben), HER = V(0, 0, 0), ort = V(0, 0, 0); fl.scale.setScalar(0.72); pk.scale.setScalar(0.58); pk.add(netz([stange(0.03, 0.9, 0xffffff, [0, 1.3, 0])])); st.g.add(fl, pk);
  return u => {
    const vor = klemm((u + 0.5) / (los + 0.5)), p = u < los ? 0.5 * (1 - (1 - vor) ** 1.6) : 0.5 + 0.5 * klemm((u - los) / 1.0) ** 1.5; weg.getPoint(klemm(p), fl.position); fl.position.y += Math.sin(u * 7) * 0.07; fl.visible = vor > 0 && p < 1; fl.rotation.set(0.1, Math.sin(u * 2.2) * 0.3, misch(0.32, -0.05, vor) + (u > los ? 0.38 * weich(0, 0.4, u - los) : 0));
    const f = klemm((u - los) / fallzeit); weg.getPoint(0.5, HER); HER.y -= 1.2; pk.visible = fl.visible && u < auf; if (u < los) pk.position.copy(fl.position).add(ort.set(0, -1.2, 0)); else pk.position.lerpVectors(HER, MITTE, f * f); pk.children[0].visible = u < los; pk.rotation.set(0.12, u * 1.6, Math.sin(u * 6) * 0.1 + f * 0.3); st.klingt('n', Math.max(0.1, los * 0.75), u, 'flitzer');
  };
}
const FEUER = [0xffe27a, 0xffa02e, 0xff6a2e], BUNT = [0xffd75e, 0xff9bd2, 0x8fe6ff, 0xffffff];
// Als Komet: aus der Tiefe des Alls im Bogen nach vorn, mit Funkenschweif
function alsKomet(st, m, farben, auf, MITTE) {
  const o = gabe(m, farben), P = [V(9.5, 8.6, -16), V(-5.5, 9.0, 5), MITTE], fx = st.b.fx, ort = V(0, 0, 0), vor = V(0, 0, 0), bahn = (p, aus) => aus.copy(P[0]).multiplyScalar((1 - p) ** 2).addScaledVector(P[1], 2 * p * (1 - p)).addScaledVector(P[2], p * p); st.g.add(o); let rest = 0;
  return (u, dt) => {
    const p = klemm((u + 0.4) / (auf + 0.4)), e = p * p * 0.75 + p * 0.25; o.stell(p > 0 && u < auf ? misch(2.6, 2.0, e) : 0); bahn(e, o.position); o.neige(u * 9); st.klingt('n', auf, u, 'pfeif'); if (!fx || p <= 0 || u >= auf) return;
    bahn(Math.min(1, e + 0.02), vor); vor.sub(o.position).normalize(); rest += dt * 260; while (rest > 1) { rest--; st.g.localToWorld(ort.copy(o.position)).add(V(wuerfel(-0.5, 0.5), wuerfel(-0.5, 0.5), 0)); fx.wirf(ort, vor.clone().multiplyScalar(-wuerfel(1, 5)).add(V(wuerfel(-1.3, 1.3), wuerfel(-1.3, 1.3), wuerfel(-1, 1))), { farbe: FEUER[Math.floor(wuerfel(0, 3))], leben: wuerfel(0.35, 0.9), gross: wuerfel(0.5, 1.2) }); }
  };
}
// Der Einschlag dazu, ab 500 Münzen folgt noch ein kleines Feuerwerk. Die Funken starten auf einer Kugel um das Geschenk, nicht alle in einem Punkt: So bleibt es mitten im Feuer zu erkennen
function einschlag(st, kl, o) {
  st.hoer('einschlag'); const fx = st.b.fx, kf = st.b.kf; if (!fx) return; const n = kl > 2 ? 250 : 190, v = V(0, 0, 0), p = V(0, 0, 0);
  for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + 0.5) / n, k = Math.sqrt(1 - y * y), a = i * 2.39996, heiss = i % 4 === 0; v.set(Math.cos(a) * k, y, Math.sin(a) * k); p.copy(o).addScaledVector(v, 1.7); fx.wirf(p, v.clone().multiplyScalar(heiss ? wuerfel(4, 7) : wuerfel(9, 14)), { farbe: heiss ? FEUER[i % 3] : BUNT[i % 4], leben: heiss ? wuerfel(0.6, 1) : wuerfel(1, 1.6), gross: heiss ? wuerfel(0.6, 0.9) : wuerfel(0.35, 0.6), fall: heiss ? 1.6 : 3 }); }
  for (let i = 0; i < 46; i++) kf?.wirf(o, V(wuerfel(-5, 5), wuerfel(3, 10), wuerfel(-1, 4)), { g: wuerfel(0.8, 1.6), leben: wuerfel(1.8, 3), fall: wuerfel(3.6, 5), farbe: ROT[i % 5], dreh: wuerfel(3, 9) });
}
const KNALLER = [[0.55, -4.0, 2.4, 0x35d6ff, 'kugel', 'knall1'], [1.0, 4.1, 3.4, 0xff4fb0, 'ring', 'knall2'], [1.5, -3.6, 6.0, 0x7bff9a, 'kugel', 'knall3'], [2.0, 3.9, 6.2, 0xffc928, 'weide', 'knall1']];

export function nett(st, x, wort) {
  const m = x.m, kl = m.klasse ?? 1, komet = kl >= 2, farben = PAKETFARBEN[Math.min(4, kl)], N = Math.round(klemm(m.stand ?? 1, 1, 3)), auf = x.auf - x.ab, stand0 = m.stand ?? 1, knall = {}, treffer = {}, ding = m.ding && x.burst ? m.ding.name : null;
  const wann = Math.min(x.d - 0.1, (x.burst ?? x.wechsel[0]?.zeit ?? x.auf + klemm(x.d * 0.27, 0.3, 1.25)) - x.ab), flug = Math.min(0.42, (wann - auf) * 0.45), MITTE = V(0.1, 1.75, 4.5), GROSS = komet ? (N > 1 ? 2.1 : 3.1) : N > 1 ? 1.75 : 2.5, anflug = komet ? alsKomet(st, m, farben, auf, MITTE) : imFlitzer(st, farben, auf, MITTE), stoss = komet ? [welle(0xffe9a0), welle(0xff9bd2)] : [];
  const kranz = new THREE.Mesh(KRANZ, KRANZSTOFF), w = welle(0xffe9a0), l = Array.from({ length: N }, () => gabe(m, farben)), ort = V(0, 0, 0), ziel = V(0, 0, 0); kranz.renderOrder = 11; for (const q of [w, ...stoss]) q.userData.eigen = true; st.g.add(kranz, w, ...stoss, ...l); let rest = 0;
  const wohin = () => ding ? ziel.copy(st.planet.dingort(ding)) : st.g.worldToLocal(st.planet.ort(x.wechsel.length ? 'RAKETE' : 'ARBEIT', 1.0, ziel));
  return (u, dt) => {
    anflug(u, dt);
    // Vorne platzt es auf
    st.klingt('n', wann, u, x.wechsel.length ? 'schub' : 'bauplopp'); st.einmal(knall, u >= auf, () => { const o = st.g.localToWorld(ort.copy(MITTE)).clone(), n = V(0, 0.8, 0.6); if (komet) einschlag(st, kl, o); else st.hoer('gabe_nett'); st.b.spritz(o, 34, 1.25); st.b.herzen(o, 12); for (let i = 0; i < 14; i++) st.b.kristall(o.clone(), n, 1.7); });
    const da = plopp((u - auf) / 0.4), q = klemm((u - wann + flug) / flug), e = q * q * (3 - 2 * q); wohin(); kranz.visible = u >= auf && q < 0.5 && l[0].imBild(); kranz.position.copy(MITTE); kranz.rotation.z = u * 0.8; kranz.scale.setScalar(Math.max(0.001, (GROSS + Math.sin(u * 6) * 0.12) * da * (1 - e * 2))); stoss.forEach((q, i) => { q.position.copy(MITTE); q.lauf(u - auf - i * 0.04, 0.8, 9 - i * 1.4); });
    if (kl > 2 && st.b.fx) KNALLER.forEach(([z, a, b, farbe, art, klang], i) => st.einmal('knaller' + i, u >= auf + z, () => { st.hoer(klang, { staerke: 0.5, x: a / 7 }); st.b.fx.schuss(st.g.localToWorld(ort.set(a, b, -2.5)).clone(), { art, farben: [farbe, farbe, 0xffffff], n: 170, tempo: 6.6, gross: 0.5, leben: 1.6, fall: 1.6 }); }));
    l.forEach((o, i) => { const s = i - (N - 1) / 2, k = GROSS * da * (1 - 0.68 * e); o.stell(u >= auf && u < wann ? k : 0); o.position.lerpVectors(MITTE, ziel, e); o.position.x += s * 1.75 * (1 - e); o.position.y += Math.sin(e * PI) * 1.1 + Math.sin(u * 3.4 + i) * 0.06; o.neige(Math.sin(u * 4.2 + i) * 0.1 + e * 0.6); });
    // Funkenspur bis zu der Stelle, an der gleich etwas Neues steht
    if (q > 0 && u < wann) { rest += dt * 70; while (rest > 1) { rest--; st.b.fu.wirf(st.g.localToWorld(ort.copy(l[0].position)).clone(), V(wuerfel(-0.8, 0.8), wuerfel(-0.6, 0.8), wuerfel(-0.3, 0.5)), { g: wuerfel(0.12, 0.24), leben: wuerfel(0.4, 0.8), fall: 1, farbe: ROSA[Math.floor(wuerfel(0, 4))] }); } }
    st.einmal(treffer, u >= wann, () => { const o = st.g.localToWorld(ort.copy(ziel)).clone(); st.b.spritz(o, 24, 1.1); st.b.wolke(o, V(0, 1, 0), 0.8, 9); }); w.position.copy(ziel); w.rotation.x = -0.25; w.lauf(u - wann, 0.75, 3.0);
    x.text = u < wann || m.stand > stand0 ? schickt(m) : wort;
  };
}

export function fall(st, x, wort) {
  const m = x.m, kl = Math.min(4, m.klasse ?? 0), pk = paket(...PAKETFARBEN[kl]), bild = geschenkbild(m.bild), auf = x.auf - x.ab, oben = V(0, 0, 0), n = V(0, 0, 0), stand0 = m.stand ?? 1, platzt = {}; st.g.add(pk); pk.scale.setScalar(kl ? 0.95 : 0.7); if (bild) { bild.scale.setScalar(0.001); st.g.add(bild); }
  return u => {
    const wo = x.wechsel.length ? 'RAKETE' : 'ARBEIT', o = st.planet.ort(wo, 0.95, oben), p = klemm((u + 0.5) / (auf + 0.5)); n.copy(st.normal(wo)); pk.visible = p > 0 && u < auf; st.g.worldToLocal(pk.position.copy(o)); pk.position.y += (1 - p ** 1.5) * 6.2; pk.rotation.set(0.1, u * 3.2, Math.sin(u * 6) * 0.14);
    st.einmal(platzt, u >= auf, () => { st.hoer(kl ? 'gabe_nett' : 'gabe_klein'); st.b.spritz(o.clone(), kl ? 34 : 20, 1.15); st.b.herzen(o.clone(), kl ? 14 : 8); st.b.wolke(st.planet.ort(wo, 0.3), n, 0.7, 9); for (let i = 0; i < (kl ? 16 : 7); i++) st.b.kristall(o.clone(), n, 1.5); });
    const wann = x.burst ?? x.wechsel[0]?.zeit; if (wann) st.klingt('n', wann - x.ab, u, x.wechsel.length ? 'schub' : 'bauplopp');
    if (bild) { const q = klemm((u - auf) / 0.4), weg = 1 - weich(auf + 1.5, auf + 1.9, u); bild.visible = gut(bild) && u >= auf && weg > 0; bild.position.copy(pk.position); bild.position.y += 0.7 + 1.1 * plopp(q) + Math.sin(u * 3) * 0.06; bild.scale.setScalar(Math.max(0.001, (kl ? 2.4 : 2.0) * plopp(q) * weg)); bild.material.rotation = Math.sin(u * 4) * 0.08; }
    x.text = u < auf || m.stand > stand0 ? schickt(m) : wort;
  };
}
