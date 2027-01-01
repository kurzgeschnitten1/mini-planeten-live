// Für die Spielseite des Creators (läuft beim Zuschauer). Kein Schlüssel, keine eigene Verbindung: Alles kommt vom Room über die Seite drumherum.
//   import { live } from './zuschauer.js';
//   live.on('stand', (welt) => …);  live.on('boot', (daten) => …);  live.aktion('bauen', { was: 'baum' });
const hoerer = new Map();
// ---- Ton. Die Musik und ihr Regler: Bis die Seite drumherum sagt, was der Zuschauer eingestellt hat, bleibt sie still. Wer sie aus hat, hört auch keinen Anfang.
// Geschenke, Stimme und (am iPhone) die Musik laufen über EINEN Mischer. Das iPhone lässt nur einen hörbaren Abspieler zugleich zu: Ein Geschenk als Film mit Ton
// hielt die Musik an, und sie kam nicht wieder. Im selben Mischer stört sich nichts.
// Am iPhone gilt eine Freigabe nur für das Fenster, in dem getippt wurde. Hat die Seite drumherum schon einen freien Mischer, bekommt sie die Musik als Bytes und spielt sie dort (aussen).
let lied = null, regler = parent === globalThis ? 1 : null, aussen = false;
const melden = (da) => parent.postMessage({ rooms: 1, typ: 'musikda', da }, '*');
const weg = () => Boolean(globalThis.document?.hidden) && Boolean(globalThis.matchMedia?.('(pointer:coarse)').matches);      // am Handy schweigt alles, solange der Bildschirm aus ist
/** Das iPhone lässt sich über volume nicht leiser stellen. Nachfragen genügt nicht: Safari meldet den neuen Wert erst als übernommen und stellt ihn einen Moment später zurück. Deshalb zählt das Gerät. */
let fest_ = null; const fest = () => { if (fest_ === null) { fest_ = typeof globalThis.GestureEvent !== 'undefined' && globalThis.navigator?.maxTouchPoints > 0; if (!fest_) { const a = new Audio(); a.volume = .5; fest_ = Math.abs(a.volume - .5) > .02; } } return fest_; };
let k = null, summe = null, ohr = null, hakt = false, wartet = null; const klaenge = new Map();
const kannMischen = () => Boolean(globalThis.AudioContext || globalThis.webkitAudioContext);
/** Der Mischer. neu = der alte ist hängen geblieben: wegwerfen und die Musik an derselben Stelle weiterspielen. */
function mischer(neu) {
  if (k && (!neu || lied?.netz && !lied.selbst)) return k; const alt = k; for (const [id, e] of [...klaenge]) if (id !== wartet?.id) { if (e.w?.seit) { stoppen(e); } else if (e.w || e.q) klangEnde(id); } if (lied?.selbst) quelleAus(lied);
  const c = k = new (globalThis.AudioContext || globalThis.webkitAudioContext)(); hakt = false; summe = c.createGain(); ohr = c.createAnalyser?.() || null; if (ohr) { summe.connect(ohr); ohr.connect(c.destination); } else summe.connect(c.destination);
  c.onstatechange = () => { if (c !== k) return; if (c.state === 'running') { hakt = false; if (lied?.puffer) { quelleAus(lied); quelleAn(); } if (wartet) { const w = wartet; wartet = null; klangAn(w); } for (const e of [...klaenge.values()]) if (e.w?.seit && !e.q) klangAn(e.w); } else if (!weg()) setTimeout(() => { if (c === k && !weg()) wecken(); }, 500); sagen(); };
  alt?.close?.().catch(() => {}); if (lied?.selbst && lied.netz) { if (lied.puffer) { lied.netz = null; einstellen(); quelleAn(); } else anlegen(lied, lied.mal); } return c;
}
/** Mischer an. Beim Tippen darf er immer, sonst nur, wenn der Browser es erlaubt. Hing er schon beim letzten Tippen, hilft nur ein neuer. */
function wecken(tipp = false) {
  if (weg() || !k && !tipp || !kannMischen() || aussen && !lied?.netz) return; if (tipp && k && (k.state === 'interrupted' || hakt)) mischer(true); const c = mischer(); if (c.state === 'running') return;
  c.resume().catch(() => {}); setTimeout(() => { if (c !== k) return; if (c.state !== 'running' && tipp) hakt = true; sagen(); }, 350);
}
/** Hält der Browser Ton zurück, bis jemand tippt, sagt die Seite drumherum das dem Zuschauer. */
let still = false; function sagen() {
  const zu = Boolean(k) && k.state !== undefined && (k.state !== 'running' || hakt), l = lied, ja = !weg() && (Boolean(wartet) || regler > 0 && Boolean(l && (l.zu || (l.puffer && !l.aus || l.netz) && zu))); if (still !== ja) parent.postMessage({ rooms: 1, typ: 'musikstill', still: still = ja }, '*');
  try { if (navigator.audioSession && !aussen) navigator.audioSession.type = klaenge.size || wartet || l && (regler > 0 || l.quelle || l.netz && l.a && !l.a.paused) ? 'playback' : 'auto'; } catch { /* gibt es nur bei Apple: Ton auch, wenn der Schalter am iPhone auf lautlos steht, wie bei jedem Video */ }
}
/** Lautstärke gleitet in einem Zehntel hinüber, statt zu springen. */
const gleiten = (p, v, c) => { if (c?.state === 'running' && p.setTargetAtTime) p.setTargetAtTime(v, c.currentTime, .035); else p.value = v; };
function einstellen() {
  if (!lied) return; if (lied.fern) return void parent.postMessage({ rooms: 1, typ: 'liedlaut', grund: lied.grund }, '*'); const v = Math.min(1, Math.max(0, lied.grund * (regler ?? 0) ** 2)); if (lied.p) { gleiten(lied.p, v, lied.was.context); return; }      // zum Quadrat: So klingt die Mitte auch wie halb so laut
  if (lied.puffer) { if (!lied.netz) { lied.netz = mischer().createGain(); lied.netz.connect(summe); lied.netz.gain.value = v; } else gleiten(lied.netz.gain, v, k); return; }
  const a = lied.a; if (!a) return;
  if (!lied.netz && a.crossOrigin && kannMischen() && fest() && (lied.selbst || v && v < .98)) { const c = mischer(); lied.netz = c.createGain(); lied.netz.gain.value = v; c.createMediaElementSource(a).connect(lied.netz); lied.netz.connect(summe); }                  // iPhone, langes Lied: leiser geht nur so
  if (lied.netz) { gleiten(lied.netz.gain, v, k); if (a.muted) a.muted = false; return; } a.muted = !v; a.volume = v;                                  // im Mischer nie stumm schalten: Stummschalten aufheben, ohne dass jemand tippt, hält am iPhone die Musik an
}
/** Wer später dazukommt, steigt dort ein, wo das Lied bei den anderen gerade ist. */
const stelle = (l) => l.ab + (Date.now() - l.seit) / 1000;
function quelleAus(l) { const q = l.quelle; l.quelle = null; if (!q) return; q.onended = null; try { q.stop(); } catch { /* lief noch nicht */ } q.disconnect(); }
function quelleAn() {
  const l = lied; if (!l?.puffer || l.quelle || l.aus) return; if (!regler || weg()) return; const d = l.puffer.duration, wo = stelle(l); if (!l.schleife && wo >= d) { l.aus = true; return; }
  const q = l.quelle = k.createBufferSource(); q.buffer = l.puffer; q.loop = l.schleife; q.connect(l.netz); q.onended = () => { if (l.quelle === q) { l.quelle = null; l.aus = !l.schleife; sagen(); } }; q.start(0, wo % d);
}
/** Regler ganz links: Erst ist nur der Mischer auf null, damit Hin- und Herschieben nichts anhält. Nach vier Sekunden hört die Musik wirklich auf. */
let ruheUhr = 0; function ruhe() { clearTimeout(ruheUhr); if (regler === 0 && lied?.selbst && (lied.quelle || lied.netz)) ruheUhr = setTimeout(() => { if (regler || !lied?.selbst) return; quelleAus(lied); if (lied.netz) lied.a?.pause(); sagen(); }, 4000); }
function spielen() {
  if (!lied || regler === null || weg()) return; const l = lied, a = l.a; if (l.puffer) { if (regler) quelleAn(); return sagen(); }
  if (!l.selbst || !a || !a.paused || a.ended || !regler) return sagen();
  const hin = () => { const wo = stelle(l); if (!l.schleife && wo >= a.duration) return false; if (Number.isFinite(a.duration)) a.currentTime = wo % a.duration; return true; };
  if (a.readyState) { if (!hin()) return; } else if (!l.wartet) { l.wartet = true; a.addEventListener('loadedmetadata', () => { if (lied === l && !hin()) a.pause(); }, { once: true }); }
  a.play().then(() => { if (lied === l) { l.zu = false; sagen(); } }, (f) => { if (lied === l && f?.name === 'NotAllowedError') { l.zu = true; sagen(); } });      // sofort im Tippen, nicht erst nach dem Laden: Sonst zählt das Tippen am iPhone nicht
}
/** Ein Aussetzer beim Laden macht die Musik nicht für immer aus: dreimal neu versuchen, erst dann aufgeben. */
function nochmal(l) { if (lied !== l) return; l.a?.pause(); quelleAus(l); if (l.mal >= 3) { lied = null; melden(false); return sagen(); } setTimeout(() => { if (lied === l) anlegen(l, l.mal + 1); }, [1000, 4000, 15000][l.mal]); }
/** Alles anhalten, was von diesem Lied noch läuft, hier oder außen. */
function abraeumen(l) { if (!l?.selbst) return; if (l.a) { l.a.pause(); l.a.removeAttribute('src'); } quelleAus(l); if (l.fern) { l.fern = false; parent.postMessage({ rooms: 1, typ: 'liedaus' }, '*'); } }
async function fern(l) {
  try {
    const r = await fetch(l.was); if (!r.ok) throw new Error(String(r.status)); if (Number(r.headers.get('content-length')) > 4e6) { r.body?.cancel().catch(() => {}); if (lied === l) { abspieler(l); einstellen(); spielen(); } return; }
    const daten = await r.arrayBuffer(); if (lied !== l || !aussen) return; l.fern = true; parent.postMessage({ rooms: 1, typ: 'lied', daten, schleife: l.schleife, ab: l.ab, seit: l.seit, grund: l.grund }, '*', [daten]); sagen();
  } catch { nochmal(l); }
}
function anlegen({ was, schleife, ab, seit, grund }, mal = 0) {
  abraeumen(lied); const l = lied = { was, selbst: true, schleife, ab, seit, grund, mal }; if (aussen) fern(l); else if (fest() && kannMischen()) puffern(l); else abspieler(l); einstellen(); spielen();
}
function abspieler(l) { const a = l.a = new Audio(); a.crossOrigin = 'anonymous'; a.loop = l.schleife; a.preload = 'auto'; a.addEventListener('error', () => nochmal(l)); a.src = l.was; }
/** iPhone: kurze Lieder ganz in den Mischer laden. Lange bleiben beim Abspieler, sie bräuchten zu viel Speicher. */
async function puffern(l) {
  try {
    const r = await fetch(l.was); if (!r.ok) throw new Error(String(r.status)); let b = null; if (!(Number(r.headers.get('content-length')) > 4e6)) b = await mischer().decodeAudioData(await r.arrayBuffer()); else r.body?.cancel().catch(() => {});
    if (lied !== l) return; if (b && b.duration <= 150) l.puffer = b; else abspieler(l); einstellen(); spielen(); wecken();
  } catch { nochmal(l); }
}
/** Ein kurzer Ton von der Seite drumherum: Geschenk oder Stimme. Darf er noch nicht, wartet die Stimme aufs Tippen und beginnt dann von vorn.
    Ein Geschenk-Ton gehört zum Bild (seit = wann der Film anfing): Er läuft unhörbar mit und setzt beim Tippen an der Stelle ein, an der der Film gerade ist. */
function stoppen(e) { if (!e.q) return; e.q.onended = null; try { e.q.stop(); } catch { /* schon aus */ } e.q.disconnect(); e.q = null; }
function klangEnde(id) { const q = klaenge.get(id); if (!klaenge.delete(id)) return; clearTimeout(q.uhr); stoppen(q); parent.postMessage({ rooms: 1, typ: 'klangende', id }, '*'); sagen(); }
function klangAn(w) { const e = klaenge.get(w.id); if (!e) return; clearTimeout(e.uhr); const vorbei = w.seit ? (Date.now() - w.seit) / 1000 : 0, ab = vorbei > .15 ? vorbei : 0; if (ab >= w.b.duration - .05) return klangEnde(w.id); const q = e.q = k.createBufferSource(), g = k.createGain(); g.gain.value = w.laut; q.buffer = w.b; q.connect(g); g.connect(summe); q.onended = () => klangEnde(w.id); e.uhr = setTimeout(() => klangEnde(w.id), (w.b.duration - ab + 2) * 1000); q.start(0, ab); sagen(); }
async function klang({ id, daten, laut = 1, warten }) {
  const seit = warten ? 0 : Date.now(); klaenge.set(id, {}); if (weg() || !kannMischen()) return klangEnde(id);
  try {
    const b = await mischer().decodeAudioData(daten); if (!klaenge.has(id)) return; const w = klaenge.get(id).w = { id, b, laut, seit }; if (k.state !== 'running') { wecken(); await new Promise((r) => setTimeout(r, 350)); if (!klaenge.has(id)) return; }
    if (klaenge.get(id).q) return; if (k.state === 'running') return klangAn(w); if (!warten) { klaenge.get(id).uhr = setTimeout(() => klangEnde(id), Math.max(0, b.duration * 1000 - (Date.now() - seit))); return; } if (wartet) klangEnde(wartet.id); wartet = w; klaenge.get(id).uhr = setTimeout(() => { if (wartet === w) wartet = null; klangEnde(id); }, 20000); sagen();
  } catch { klangEnde(id); }
}
function klangAus(id) { for (const x of id === undefined ? [...klaenge.keys()] : [id]) { if (wartet?.id === x) wartet = null; klangEnde(x); } }
/** Alle zwei Sekunden: Läuft wirklich noch, was laufen soll? */
let stumm = 0, uhrVor = -1; const proben = globalThis.Float32Array ? new Float32Array(2048) : null;
setInterval(() => {
  const l = lied; if (weg() || !regler || !l?.selbst) return void (stumm = 0); if (k && (l.puffer || l.netz) && k.state !== 'running') return wecken(); let geht = true;
  if (l.puffer) { if (l.aus) return; if (!l.quelle) return quelleAn(); if (ohr?.getFloatTimeDomainData) { ohr.getFloatTimeDomainData(proben); geht = k.currentTime !== uhrVor && proben.some((x) => x !== 0); uhrVor = k.currentTime; } }
  else if (l.a) { if (l.zu || l.a.ended) return; if (l.a.paused) return spielen(); geht = l.a.currentTime !== uhrVor; uhrVor = l.a.currentTime; }
  if (geht) { stumm = 0; if (hakt) { hakt = false; sagen(); } if (l.mal && l.puffer || l.a?.currentTime > 5) l.mal = 0; } else if (++stumm >= 4) { stumm = 0; if (l.puffer) { hakt = true; sagen(); } else nochmal(l); }      // einen neuen Mischer gibt es erst beim nächsten Tippen: Ohne Tippen bliebe er am iPhone stumm
}, 2000).unref?.();
const rufen = (n, ...a) => { for (const f of hoerer.get(n) || []) f(...a); };
export const live = {
  /** 'stand' = ganze Welt · 'an' / 'schlaeft' = Creator verbunden oder nicht · sonst der Name aus live.ereignis(name, daten)
   *  'rand' = so viele Pixel verdecken unsere Knöpfe: { oben, unten, rechts }, im CSS auch als var(--rand-oben) usw. */
  on(name, f) { if (!hoerer.has(name)) hoerer.set(name, []); hoerer.get(name).push(f); return live; },
  aktion(name, daten) { parent.postMessage({ rooms: 1, typ: 'aktion', name, daten }, '*'); },
  /** Spielknopf nur für diese Person ändern: live.knopf('skin', { zahl: 2 }) oder { aus: true } oder { rest: 480 } (Sekunden, bis er wieder geht: Er wird grau und zeigt die Zeit). Angelegt werden die Knöpfe im Programm mit live.spielknoepfe(…). Getippt: live.on('knopf', ({ id, wahl, gemerkt }) => …), gemerkt = die Wahl von vorhin, gleich nach dem Laden. */
  knopf(id, { zahl, aus, rest } = {}) { parent.postMessage({ rooms: 1, typ: 'knopf', id, zahl, aus, rest }, '*'); return live; },
  /** Leiste zum Wischen, nur für diese Person: Welche Karten sieht sie, und was kosten sie? Die Karten selbst meldet das Programm mit live.spielknoepfe(…, karten) an.
   *  live.karten('bauen', { haben: 1480, reiter: { neu: [{ id: 'bar', preis: 250 }, { id: 'pool', ab: 8 }], besser: [{ id: 'haus', preis: 380, sterne: 2 }] } })
   *  Reihenfolge wie in der Liste. ab: noch gesperrt. zahl: so viele hat sie schon. Geht die Leiste auf oder zu, kommt live.on('karten', ({ id, auf }) => …). */
  karten(id, { haben, reiter } = {}) { parent.postMessage({ rooms: 1, typ: 'karten', id, haben, reiter }, '*'); return live; },
  /** Was von einer Auswahl hat diese Person schon? live.auswahl('skin', { frei: ['wueste'], haben: 720, an: 'wueste' }). Gilt für Einträge, die im Programm geschenk oder preis haben: Alles, was nicht in frei steht, zeigen wir mit Schloss und dem, womit es aufgeht.
   *  Tippt jemand darauf, fragen wir nach, bevor etwas rausgeht. haben: so viel Spielwährung hat sie. an: was gerade gewählt ist. Nach jedem Geschenk neu melden, sonst bleibt das Schloss zu.
   *  zeigt: nur diese Einträge sind gerade zu sehen, etwa erst nach dem ersten Schritt die Ziele. Geht die Zeile auf oder zu, kommt live.on('auswahl', ({ id, auf }) => …), beim Tippen auf ein Schloss live.on('gesperrt', ({ id, wahl }) => …). */
  auswahl(id, { frei, haben, an, zeigt } = {}) { parent.postMessage({ rooms: 1, typ: 'auswahl', id, frei, haben, an, zeigt }, '*'); return live; },
  /** Einmal aufrufen, wenn das Spiel geladen ist. Danach kommt der Stand, und der Ladebildschirm geht weg.
   *  Muss das Spiel aus dem Stand erst noch etwas bauen: live.bereit({ zeigen: false }), und live.zeigen(), sobald alles zu sehen ist. Nach 12 Sekunden zeigen wir es in jedem Fall. */
  bereit({ zeigen = true } = {}) { flaeche(); parent.postMessage({ rooms: 1, typ: 'bereit', zeigen: zeigen !== false }, '*'); },
  zeigen() { parent.postMessage({ rooms: 1, typ: 'zeigen' }, '*'); },
  /** Freiwillig: Musik anmelden. Dann bekommt jeder Zuschauer einen eigenen Regler dafür, von aus bis voll. Alles andere im Spiel bleibt unberührt.
   *  was: Dateiname neben dem Spiel ('musik/nacht.mp3') · ein eigenes <audio> · ein GainNode, durch den die Musik läuft · null = Musik aus
   *  laut: so laut spielt sie bei vollem Regler (0 bis 1). Später nur noch hierüber ändern: live.musik(dasselbe, { laut: .3 }) */
  musik(was, { laut, schleife = true, ab = 0 } = {}) {
    if (lied && lied.was === was) { if (laut !== undefined) lied.grund = laut; einstellen(); spielen(); return live; }
    abraeumen(lied); lied?.netz?.disconnect(); lied = null;
    if (typeof was === 'string') { anlegen({ was, schleife, ab, seit: Date.now(), grund: laut ?? 1 }); melden(true); return live;
    } else if (was?.gain || typeof was?.value === 'number') { const p = was.gain || was; lied = { was, p, grund: laut ?? p.value }; }
    else if (was) lied = { was, a: was, grund: laut ?? was.volume };
    melden(Boolean(lied)); einstellen(); spielen(); sagen(); return live;
  },
};
addEventListener('message', (e) => {
  if (e.source !== parent || e.data?.rooms !== 1) return; const m = e.data.m;
  if (m.typ === 'rand') for (const k of ['oben', 'unten', 'rechts']) document.documentElement.style.setProperty('--rand-' + k, m[k] + 'px');
  if (m.typ === 'aussen') { if (aussen === (m.an === true)) return; aussen = m.an === true; const l = lied; if (l?.selbst) { abraeumen(l); l.netz?.disconnect(); anlegen(l); } return sagen(); }
  if (m.typ === 'regler') { regler = Math.min(1, Math.max(0, Number(m.musik) || 0)); einstellen(); spielen(); ruhe(); }
  if (m.typ === 'tonstand') parent.postMessage({ rooms: 1, typ: 'tonstand', art: !lied ? 'keiner' : lied.fern ? 'aussen' : lied.puffer ? 'mischer' : lied.netz ? 'gemischt' : 'abspieler', zustand: k?.state || 'aus' }, '*');      // nur für den Handytest
  if (m.typ === 'musik') live.musik(m.datei, { laut: m.laut, schleife: m.schleife, ab: m.ab });
  if (m.typ === 'ruck') return ruckAn(m.an === true);
  if (m.typ === 'klang') return void klang(m); if (m.typ === 'klangaus') return klangAus(m.id);
  if (m.typ === 'messen') { const von = performance.now(); let n = 0, vor = von, lang = 0; const z = (t) => { n++; lang = Math.max(lang, t - vor); vor = t; if (t - von < 8000) requestAnimationFrame(z); else parent.postMessage({ rooms: 1, typ: 'gemessen', bilder: Math.round(n / (t - von) * 1000), langsamstes: Math.round(lang) }, '*'); }; requestAnimationFrame(z); }      // nur für den Handytest
  if (m.typ === 'stand') rufen('stand', m.daten); else if (m.typ === 'ereignis') rufen(m.name, m.daten); else rufen(m.typ, m);
});
// Hoch- und runterwischen gehört dem Feed: Ein schneller senkrechter Wisch blättert zum nächsten LIVE.
// Jeder Tipp aufs Bild ist ein Like (einen Knopf dafür gibt es nicht), auch wenn das Spiel selbst darauf reagiert, auch mit zwei Daumen abwechselnd.
// Keiner ist: ein Tipp auf Knopf, Link oder Feld, auf etwas mit data-kein-like, langes Drücken und Ziehen.
const finger = new Map(); addEventListener('pointerdown', (e) => { if (!e.button) finger.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.timeStamp }); }, true); addEventListener('pointercancel', (e) => finger.delete(e.pointerId), true);
addEventListener('pointerup', (e) => {
  const d = finger.get(e.pointerId); finger.delete(e.pointerId); if (!d || e.timeStamp - d.t > 500 || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 24 || e.target.closest?.('button,a,input,select,textarea,label:not([data-ruck]),[role=button],[data-kein-like]')) return;
  const r = (n) => Math.min(1, Math.max(0, n)); parent.postMessage({ rooms: 1, typ: 'tippen', x: r(e.clientX / innerWidth), y: r(e.clientY / innerHeight) }, '*');
}, true);
// Vibration: Android macht die Seite außen. Das iPhone kennt navigator.vibrate nicht, tippt aber bei einem echten Schalter (input switch) spürbar an, wenn der Finger selbst ihn auslöst.
// Deshalb liegt das Bild auf dem iPhone in einem unsichtbaren <label> mit so einem Schalter. Verschiebt das die Seite, kommt es sofort wieder weg.
let schalter = null, ruckt = false;
function ruckAn(an) { ruckt = an; if (schalter) schalter.disabled = !an; else if (an) for (const c of globalThis.document?.querySelectorAll?.('canvas') || []) if (c.clientWidth * c.clientHeight > innerWidth * innerHeight * .4) { einfassen(c); break; } }
function einfassen(ziel) {
  const d = globalThis.document; if (schalter || !ruckt || !d?.body || navigator.vibrate || !(navigator.maxTouchPoints > 0)) return; const s = d.createElement('input'); if (!('switch' in s)) return;
  let e = ziel; if (e.tagName !== 'CANVAS') while (e && e.parentNode !== d.body) e = e.parentNode; if (!e?.parentNode || e.closest('label') || e.querySelector?.('iframe,video,audio,object')) return;
  const l = d.createElement('label'), mass = () => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round).join(); }, vor = mass(); s.type = 'checkbox'; s.setAttribute('switch', ''); s.tabIndex = -1; s.setAttribute('aria-hidden', 'true'); s.style.cssText = 'display:none!important'; l.dataset.ruck = ''; l.style.cssText = 'display:contents;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none';
  s.addEventListener('click', (x) => x.stopPropagation()); e.before(l); l.append(e, s); if (mass() !== vor) { l.replaceWith(e); return; } schalter = s;
}
addEventListener('click', (e) => { if (schalter && e.target === schalter) e.stopImmediatePropagation(); else if (ruckt && !schalter && e.target?.closest) einfassen(e.target); }, true);
// Ton: Bei Berührung zählt für den Browser erst das Loslassen als Tippen, bei der Maus schon das Drücken.
for (const n of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(n, (e) => { if (n === 'pointerdown' && e?.pointerType === 'touch') return; parent.postMessage({ rooms: 1, typ: 'beruehrt' }, '*'); wecken(true); spielen(); }, true);      // beruehrt: Dieses Tippen gilt auch außen
globalThis.document?.addEventListener?.('visibilitychange', () => { if (weg()) { if (lied?.selbst) { lied.a?.pause(); quelleAus(lied); } klangAus(); k?.suspend?.().catch(() => {}); } else { wecken(); spielen(); } });
/** Langes Drücken markiert nichts und öffnet kein Menü: Sonst liegt am Handy die Lupe oder „Kopieren“ über dem Spiel. Textfelder bleiben normal. Eigene Regeln des Spiels gehen vor (:where zählt nichts). */
{ const d = globalThis.document, s = d?.createElement?.('style'); if (s && d.head) { s.textContent = ':where(html){-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}:where(input,textarea,[contenteditable]){-webkit-user-select:text;user-select:text}'; d.head.prepend(s); } }
addEventListener('contextmenu', (e) => { if (!e.target?.closest?.('input,textarea,[contenteditable]')) e.preventDefault(); });
/** Safari beachtet die Regel nicht überall: Markieren abbrechen, und wenn es doch passiert, sofort zurücknehmen. Erlaubt das Spiel es an einer Stelle selbst (user-select: text oder all), bleibt es dort. */
{ const d = globalThis.document, art = (n) => { const e = n?.nodeType === 1 ? n : n?.parentElement, s = e && getComputedStyle(e); return Boolean(s) && (s.webkitUserSelect || s.userSelect) !== 'none'; };
  d?.addEventListener?.('selectstart', (e) => { if (!art(e.target)) e.preventDefault(); });
  d?.addEventListener?.('selectionchange', () => { const a = d.activeElement, w = !/^(INPUT|TEXTAREA)$/.test(a?.tagName) && !a?.isContentEditable && d.getSelection(); if (w && !w.isCollapsed && !(art(w.anchorNode) && art(w.focusNode))) w.removeAllRanges(); }); }
/** Schnelles Tippen soll nicht zoomen. Lässt sich die Spielseite nicht scrollen, gehört jede Berührung ganz dem Bild: Sonst schluckt der Browser Tipps, wenn zwei Daumen zugleich darauf sind. */
function flaeche(erst) { const e = globalThis.document?.documentElement; if (!e?.style || e.style.touchAction && e.style.touchAction !== 'manipulation') return; e.style.touchAction = erst || e.scrollHeight > innerHeight + 1 ? 'manipulation' : 'none'; } flaeche(true);
let fing = null;
addEventListener('touchstart', (e) => { fing = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, t: e.timeStamp } : null; }, { passive: true });
addEventListener('touchend', (e) => { if (!fing) return; const t = e.changedTouches[0], x = t.clientX - fing.x, y = t.clientY - fing.y; if (Math.abs(y) > 90 && Math.abs(y) > Math.abs(x) * 2 && e.timeStamp - fing.t < 450) parent.postMessage({ rooms: 1, typ: 'wischen', richtung: y < 0 ? 1 : -1 }, '*'); fing = null; }, { passive: true });
