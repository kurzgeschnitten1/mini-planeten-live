// Gemeinsames für alles, was am Arbeitsplatz passiert (werktaten.js, werktaten2.js): der Aufbau mit dem Werk im richtigen Level, Figuren, Würfe, Spritzer und das Ergebnis, das am Ende herauskommt
import { THREE, V, PI, netz } from './bausteine.js';
import { klemm, misch, weich, wuerfel } from './huhn.js';
import { plopp, arbeiter } from './grundlagen.js';
import { AN } from './bausatz.js';
import { WIRKT } from './ablauf.js';
import { werk } from './werke.js';

export const WASSER = [0x7fd0ff, 0xffffff, 0xbfe8ff], FUNKEN = [0xffe27a, 0xffffff], RUNTER = V(0, -1, 0), zahl = n => Math.round(n).toLocaleString('de-DE');
// See, Küche und alles andere liegen am Arbeitsplatz, ein Stück weiter von der Rakete weg. Der Planet neigt sich dabei ein wenig nach vorn, so schaut man von oben hinein, und darüber ist Platz für das, was herauskommt
export const WERKTATEN = new Set(['angeln', 'kochen', 'pflanzen', 'tauchen', 'training', 'labor', 'konzert', 'geschaeft', 'stern', 'park', 'zug', 'museum']), seeplatz = p => p.platzVon('WERK'), seeblick = (p, art) => p.art === 'a' ? [5, art === 'angeln' || art === 'tauchen' ? 1 : 7] : p.ziel('ARBEIT');
export const WERKMASS = { angeln: 1.18, kochen: 1.2, pflanzen: 1.0, tauchen: 1.05, training: 1.0, labor: 1.0, konzert: 1.0, geschaeft: 0.96, stern: 1.0, park: 0.98, zug: 0.96, museum: 0.98 };
// Was am Arbeitsplatz aufgebaut wird, steht schon da, wenn die Kamera kommt. Passiert dort danach noch etwas anderes, macht es rechtzeitig Platz, sonst bleibt es stehen. Ergebnis 0 bis 1
export const anwesend = (st, x, u) => { const danach = st.plan.slice(st.plan.indexOf(x) + 1).some(y => st.brauchtPlatz(y.m)), ende = danach ? x.d - 0.3 : 1e9; return (x === st.plan[0] ? 1 : plopp(u / 0.35)) * (1 - weich(0, 0.25, u - ende)); };

// ---------- Abläufe ----------
// Reihum: Dieselbe Tat sieht zweimal hintereinander nie gleich aus, auch bei verschiedenen Leuten. m.ablauf legt einen fest, das nutzen Proben
const zuletzt = new Map();
export function ablauf(st, x, n) { if (st.viele > 1 || st.einfach) return 0; const w = x.m.ablauf; if (Number.isInteger(w)) return w % n; const z = ((zuletzt.get(x.m.art) ?? (x.m.nr ?? 0)) + 1) % n; zuletzt.set(x.m.art, z); return z; }

// ---------- Gemeinsames ----------
// Eine Figur, die sich nach vorn und hinten lehnen kann: ort trägt Platz und Blickrichtung, wer kippt und hüpft, leib ist der Körper
export function figur(alles, g, [x, y, z], dreh, hut) { const ort = new THREE.Group(), wer = arbeiter(), leib = wer.children[0]; ort.add(wer); ort.position.set(x, y, z); ort.rotation.y = dreh; ort.scale.setScalar(g); if (hut) { const h = netz(hut); h.position.set(0, 1.62, 0.04); h.scale.setScalar(1.12); leib.add(h); ort.hut = h; } alles.add(ort); return Object.assign(ort, { wer, leib, heim: V(x, y, z) }); }
export const huepf = (T, hoch = 0.4, tempo = 6) => Math.abs(Math.sin(T * tempo)) * hoch;
export const freut = (f, T, q, ab = 0.5) => { const k = q > ab ? 1 : 0; f.leib.position.y = k * huepf(T); f.leib.rotation.y = k * 0.4 * Math.sin(T * 3); };
// Fällt nach hinten um, bleibt kurz liegen und steht wieder auf: 0 steht, 1 liegt
export const umfallen = (q, liegt = 0.8) => plopp(q / 0.28) * (1 - weich(liegt, liegt + 0.35, q));
// Wurf im Bogen von a nach b, w: 0 bis 1
export const bogen = (o, a, b, w, hoch) => { o.position.lerpVectors(a, b, w); o.position.y += Math.sin(w * PI) * hoch; };
export const spritzer = (st, alles, [x, y, z], n, w, farben = WASSER, breit = 0.2) => { const o = alles.localToWorld(V(x, y, z)); for (let i = 0; i < n; i++) { const c = wuerfel(0, 6.28); st.b.st.wirf(o.clone().add(V(Math.cos(c) * breit, 0, Math.sin(c) * breit)), V(Math.cos(c) * wuerfel(0.4, 1.7) * w, wuerfel(2, 4.6) * w, Math.sin(c) * wuerfel(0.4, 1.7) * w), { g: wuerfel(0.07, 0.15), leben: wuerfel(0.6, 1), fall: 8.5, farbe: farben[i % farben.length] }); } };
export const dunst = (st, alles, [x, y, z], w = 1, farbe) => st.b.st.wirf(alles.localToWorld(V(x + wuerfel(-0.25, 0.25), y, z + wuerfel(-0.2, 0.2))), V(wuerfel(-0.25, 0.25), wuerfel(0.8, 1.5) * w, 0.1), { g: wuerfel(0.08, 0.17) * w, leben: wuerfel(0.8, 1.2), wachs: 1.3, dreh: 0.5, ...(farbe ? { farbe } : {}) });
// Aufbau einer Tat: Modell im alten Level. Steigt das Level, steht am Ende das neue da, mit einer Staubwolke dazwischen
export function platz(st, x, was, bau = l => werk(was, l)) {
  const m = x.m, l = m.vorher?.level?.[was] ?? 0, bis = m.level?.was === was ? m.level.bis : l, alles = new THREE.Group(), g = st.steh(alles, seeplatz(st.planet), WERKMASS[was], 0), alt = bau(l), neu = bis > l ? bau(bis) : null; alles.add(alt.g); if (neu) { neu.g.visible = false; alles.add(neu.g); }
  return { m, l, alles, da: x.d * (WIRKT[was] ?? 0.46), schritt(u, T) { const an = anwesend(st, x, u), q = u - x.d * 0.8; g.stell(an); if (!g.visible) return false; if (neu && q >= 0) { neu.g.visible = true; alt.g.visible = false; neu.g.scale.setScalar(misch(0.86, 1, plopp(q / 0.4))); st.einmal('waechst' + was, true, () => { if (u < x.d + 1) { st.b.wolke(alles.localToWorld(V(0, 0.4, 0)), st.normal('WERK'), 1.05, 16); st.hoer('bauplopp'); } }); neu.schritt(AN + T); } else alt.schritt(AN + T); return true; } };
}
export const jubel = (st, alles, [x, y, z], n = 14, klang = 'fund', o) => { st.hoer(klang, o); st.b.spritz(alles.localToWorld(V(x, y, z)), n); };
// Hebt ein Ergebnis hoch und lässt es dort schweben
export const zeig = (o, q, gross, [x, von, bis, z], T) => { o.visible = q >= 0; if (q < 0) return; o.scale.setScalar(Math.max(0.001, gross * plopp(q / 0.34))); o.position.set(x, misch(von, bis, plopp(q / 0.55)) + 0.05 * Math.sin(T * 2.6), z); o.rotation.set(0, 0.42 * Math.sin(q * 1.5), 0.05 * Math.sin(T * 2.1)); };
