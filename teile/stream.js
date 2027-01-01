// Das Programm der Streamseite: hört auf den Dienst, baut Szenen im Hintergrund, spielt sie ab und meldet zurück.
import { THREE } from './bausteine.js';
import { FILM, Nachbild, filmton } from './film.js';
import { Huhn, klemm } from './huhn.js';
import { Wolf } from './wolf.js';
import { GROSS, PLATZ, Studio } from './studio.js';
import { Blenden } from './blenden.js';
import { Welt, baue } from './szenen.js';
import { EHRUNG } from './ereignisse.js';
import { Anzeige } from './anzeige.js';
import { Schauspiel } from './schauspiel.js';
import { Ton } from './ton.js';
import { Musik } from './musik.js';
import { KLAENGE, hoer, klaenge } from './klaenge.js';
import { Takt, einpassen, karteVon, ohneKarte, groesse } from './messen.js';
import { planetenvorrat } from './planet.js';
import { bautenvorrat } from './bauten.js';
import { waerme, waermeAnzeige } from './vorwaermen.js'; import { kennungFuer } from './kennung.js'; import { tempo } from './mitsehen.js';

const q = new URLSearchParams(location.search), wo = document.querySelector('#bild'), STUDIO = q.has('winName') || /live\s?studio/i.test(navigator.userAgent);
// Auf Streamlay läuft dieselbe Seite bei den Zuschauern (mitsehen.js). Dort meldet sie nichts zurück, führt nie und bekommt alles über AUSSEN: { lage(b, h), fein, ton(url), verbinde(nimm), zeigen(), musik(regler) }
const AUSSEN = globalThis.mpAussen ?? null, kennung = AUSSEN ? '' : await kennungFuer();
const passe = () => { wo.style.transform = AUSSEN ? AUSSEN.lage(innerWidth, innerHeight) : einpassen(STUDIO, innerWidth, innerHeight); }; passe(); addEventListener('resize', passe);
// frist: So lange wartet es auf die Antwort (Millisekunden). Ohne kommt sie bei einem hängenden Programm irgendwann oder nie
const post = AUSSEN ? async () => {} : (pfad, was = {}, frist = 0) => fetch('/bild/' + pfad, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kennung, ...was }), ...(frist && { signal: AbortSignal.timeout(frist) }) }).catch(() => {});
const fehler = (wobei, f) => { const text = `${wobei}: ${f?.message ?? f}`; console.error(text, f); post('fehler', { text: text.slice(0, 400), stelle: String(f?.stack ?? '').split('\n').slice(1, 4).join(' | ').slice(0, 500) }); };
addEventListener('error', e => fehler('Seite', e.error ?? e.message)); addEventListener('unhandledrejection', e => fehler('Seite', e.reason));
// Jeder Teil läuft für sich: Geht in einem etwas schief, bewegen sich die anderen weiter. Derselbe Fehler wird nur einmal gemeldet
const schon = new Set(); let schief = false;
function sicher(wobei, f, dann) { try { return f(); } catch (e) { schief = true; const t = `${wobei}: ${e?.message ?? e}`; if (!schon.has(t) && schon.size < 60) { schon.add(t); fehler(wobei, e); } return dann?.(e); } }
// Lädt die Seite neu, danach geht dieselbe Szene an derselben Stelle weiter. Nie öfter als alle abstand Millisekunden, sonst käme bei einem dauernden Fehler gar kein Bild mehr
function neuLaden(warum, abstand = 120000) { if (AUSSEN) { if (performance.now() > 60000) setTimeout(() => location.reload(), 300); return performance.now() > 60000; } const t = performance.timeOrigin + performance.now(); try { if (t - (+sessionStorage.getItem('mp-neu') || 0) < abstand) return false; sessionStorage.setItem('mp-neu', String(t)); } catch { return false; } post('fehler', { text: 'Die Seite lädt sich neu: ' + warum, art: 'hinweis' }); setTimeout(() => location.reload(), 300); return true; }

const r = new THREE.WebGLRenderer({ canvas: document.querySelector('#c'), antialias: true, powerPreference: 'high-performance' }); let fein = 1; const aufloesung = () => { r.setPixelRatio(q.has('px') ? +q.get('px') : klemm((STUDIO ? 1 : Math.min(innerWidth / 1080, innerHeight / 1920)) * (devicePixelRatio || 1), 0.45, AUSSEN?.fein ?? 1) * fein); r.setSize(1080, 1920, false); }; aufloesung(); addEventListener('resize', aufloesung);
r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false; filmton(r); r.localClippingEnabled = true; r.autoClear = false; r.setScissorTest(true);
const nachbild = new Nachbild(r), st = new Studio(r), h = new Huhn(), w = new Wolf({ seite: -1 }), bl = new Blenden(), welt = new Welt(), an = new Anzeige(wo), sp = new Schauspiel({ huhn: h, wolf: w, studio: st, anzeige: an }); const hinweis = text => post('fehler', { text, art: 'hinweis' }), ton = sp.ton = klaenge.ton = new Ton({ hinweis, ...(AUSSEN ? { quelle: AUSSEN.ton } : {}) }), musik = new Musik({ ton, hinweis, ...(AUSSEN ? { fremd: true, liste: async () => ({ eigene: false, stuecke: [1, 2, 3, 4].map(n => `./klaenge/musik${n}.ogg`) }) } : { liste: () => fetch('/bild/musik').then(a => a.json()) }) }); ton.ladeKlaenge(Object.keys(KLAENGE)); setInterval(() => musik.schritt().catch(f => fehler('Musik', f)), 500); for (const [f, ort] of [[h, PLATZ.huhn], [w, PLATZ.wolf]]) { f.g.scale.setScalar(GROSS); f.ort.set(...ort); st.s.add(f.g); }

// ---------- Szenen: eine läuft, die nächste entsteht nebenher in kleinen Stücken ----------
// Licht und Himmel gehen reihum. Der Dienst zählt (lauf), damit alle Seiten dasselbe zeigen
const zeige = (m, sz) => { if (m.lauf !== undefined) welt.nr = m.lauf; welt.zeige(sz); };
class Regie {
  // jetzt: läuft. kommt: ist bestellt und entsteht. imWechsel: Der Knopf ist gedrückt oder die Blende läuft, gleich ist sie zu sehen
  constructor() { this.T = 0; this.jetzt = null; this.kommt = null; this.imWechsel = null; this.haengt = 0; this.gemeldet = false; this.wo = -1; this.tafeln = []; }
  get rest() { return this.jetzt ? this.jetzt.m.dauer - this.T : 0; }
  get wechselt() { return !!this.imWechsel || !!bl.lauf; }
  zeigt(id) { return !!id && (id === this.jetzt?.m.id || id === this.imWechsel?.m.id); }
  meldeDa() { post('da', { id: this.jetzt.m.id, seit: +this.T.toFixed(2) }); }
  meldeBald() { this.gemeldet = true; post('bald', { id: this.jetzt.m.id, seit: +this.T.toFixed(2), kaputt: this.jetzt.kaputt }); }
  // Bestellt der Dienst eine Szene, die schon läuft, hat er die Meldung „ist zu sehen“ nicht bekommen
  nimm(m) {
    if (m.id === this.jetzt?.m.id) { this.gemeldet = false; return this.meldeDa(); } if (m.id === this.imWechsel?.m.id) return; if (m.id === this.kommt?.m.id) { if (m.sofort) sp.still = this.kommt.m.sofort = true; return; }
    sp.still = !!(m.sofort || this.imWechsel?.m.sofort);          // Kommt doch nichts Eiliges mehr, redet das Huhn weiter
    this.kommt = { m, gen: baue(m, welt), sz: null, seit: performance.now() };
  }
  // Alles, was die laufende Szene selbst rechnet. Wirft sie einen Fehler, ist sie zu Ende und die nächste kommt
  spielt(f, sonst) { const j = this.jetzt; return sicher('Szene ' + (j?.m.art ?? ''), f, () => { if (j) { j.kaputt = true; this.T = Math.max(this.T, j.m.dauer); } return sonst; }); }
  // Höchstens so viel bauen, wie bis zum nächsten Bild Zeit ist
  // Bei langen Rundflügen entstehen die hinteren Halte erst, während die vorderen schon zu sehen sind. Das geht vor
  bau(ms) {
    const bis = performance.now() + ms, j = this.jetzt; if (j?.sz.weiter) { try { do { if (j.sz.weiter.next().done) j.sz.weiter = null; } while (j.sz.weiter && performance.now() < bis); } catch (f) { j.sz.weiter = null; fehler('Szene ' + j.m.art, f); } if (j.sz.weiter) return; }
    const k = this.kommt; if (!k || k.sz) return; try { do { const x = k.gen.next(); if (x.done) { k.sz = x.value; k.gebaut = performance.now() - k.seit; return; } } while (performance.now() < bis); } catch (f) { this.kommt = null; fehler('Szene ' + k.m.art, f); post('bald', { id: this.jetzt?.m.id ?? null, uebersprungen: k.m.id }); }
  }
  // Nach dem Neuladen: dieselbe Szene an derselben Stelle weiter
  springe(m, seit) { try { const gen = baue(m, welt); let x; do x = gen.next(); while (!x.done); if (x.value.weiter) { while (!x.value.weiter.next().done); x.value.weiter = null; } this.jetzt = { m, sz: x.value }; this.gemeldet = false; this.wo = -1; this.tafeln = []; zeige(m, x.value); klaenge.stumm = true; for (let t = 0; t < seit; t += 1 / 15) welt.schritt(1 / 15); this.T = seit; this.tafelZuBeginn(m, seit); sp.szene(m, x.value, seit); } catch (f) { fehler('Weiter mit ' + m.art, f); if (this.jetzt?.m === m) { this.jetzt.kaputt = true; this.T = m.dauer; } post('bald', { id: m.id, kaputt: true }); } finally { klaenge.stumm = false; } }
  tausche(k) {
    this.imWechsel = null; this.jetzt = k; this.T = 0; this.gemeldet = false; this.wo = -1; this.tafeln = []; this.meldeDa(); this.spielt(() => { zeige(k.m, k.sz); for (const x of k.spaet ?? []) k.sz.mit?.(x); });
    sicher('Tafel', () => this.tafelZuBeginn(k.m, 0)); sicher('Schauspiel', () => { sp.szene(k.m, k.sz); if (k.m.art === 'auftritt') ton.trittZurueck(k.m.dauer - 1); if (k.m.art === 'zeitalter' || k.m.art === 'denkmal') ton.trittZurueck(5); });
  }
  wechsle() {
    const k = this.kommt; this.kommt = null; if (!this.jetzt) return this.tausche(k); this.imWechsel = k; this.haengt = 0; const eff = k.m.effekt, meins = f => { if (this.imWechsel === k) f(); };
    const los = () => meins(() => sicher('Blende', () => { const bis = bl.starte(eff, () => meins(() => this.tausche(k))); hoer(bl.lauf.name, { in: bis }); }, blendeWeg)), d = sicher('Schauspiel', () => sp.knopf()); if (d) sp.spaeter(d, los); else los();
  }
  // Tafel je Szene. Bei großen Geschenken bleibt sie erst oben, damit das Huhn Platz zum Ausrasten hat
  tafelZuBeginn(m, seit) { const t = m.stationen[0]?.tafel; this.tafeln = []; if (m.art === 'ereignis') { an.tafelHoch(); if (m.was === 'Siegerehrung') an.rangtafel(m.ereignis, EHRUNG.map(z => z - seit)); return; } if (m.art === 'rundflug' || m.art === 'leerlauf') return an.tafelHoch(); if (m.art === 'auftritt') { an.tafelHoch(); const ab = [0, 0, 99, 4.8, 11.6][m.klasse] ?? 99; if (t && ab < m.dauer) this.tafeln.push([ab, t]); } else if (m.art === 'zeitalter') { an.tafelHoch(); if (t) this.tafeln.push([2.7, t]); } else if (t) this.tafeln.push([0, t]); while (this.tafeln.length && this.tafeln[0][0] < seit) an.tafel(this.tafeln.shift()[1]); }
  tafelWeiter(j) {
    while (this.tafeln.length && this.T >= this.tafeln[0][0]) an.tafel(this.tafeln.shift()[1]); const bei = j.sz.bei ?? j.m.haupt?.[j.sz.wo] ?? j.sz.wo; if ((j.m.art === 'rundflug' || j.m.art === 'leerlauf' || (j.m.art === 'reisen' && j.sz.bei)) && !j.sz.zieht && (j.sz.wo !== this.wo || bei !== this.bei)) { this.wo = j.sz.wo; this.bei = bei; const s = j.m.stationen[bei]; if (s && !sp.geht) { if (s.tafel) an.tafel(s.tafel, an.offen); else an.tafelHoch(); } }
    if (j.m.art === 'ereignis' && j.m.teil === 'finale' && !j.gesagt && this.T >= j.m.dauer - (j.m.was === 'Huhnstart' ? 6.4 : 5.6)) { j.gesagt = true; an.ereignisSchluss(j.m); }
  }
  schritt(dt) {
    const j = this.jetzt; this.T += dt; this.spielt(() => welt.schritt(dt)); if (j) sicher('Tafel', () => this.tafelWeiter(j)); if (j && !this.gemeldet && this.rest < Math.min(5, j.m.dauer * 0.6)) this.meldeBald();
    if (this.imWechsel && (this.haengt += dt) > 4) blendeWeg();                       // Ein Wechsel dauert keine zwei Sekunden. Hängt er, geht es ohne Blende weiter
    const k = this.kommt; if (k?.sz && !this.wechselt && (!this.jetzt || k.m.sofort || this.rest < 0.65)) return this.wechsle();
    // Mitten in langen Szenen springt die Kamera hinter einer Blende zum nächsten Planeten, statt hinzufliegen
    const z = !this.wechselt && !k?.m.sofort && j ? this.spielt(() => j.sz.blendet?.(this.T, Blenden.halb())) : null; if (z) sicher('Blende', () => { const bis = bl.starte(z.name, () => {}); bl.lauf.t = z.seit; hoer(bl.lauf.name, { in: bis - z.seit }); }, blendeWeg);
  }
  // Serie wächst, während ihr Auftritt läuft: Zahl am Schild mitzählen
  nachtrag(x) { for (const k of [this.jetzt, this.imWechsel, this.kommt]) { const s = k?.m.stationen.find(s => s.nr === x.nr), t = s?.taten?.findLast(t => t.art === 'geschenk' && t.geschenk === x.geschenk); if (t) { t.stand = Math.max(t.stand ?? 1, x.stand ?? 1); if (k === this.jetzt) { st.federstoss(4); k.sz.zaehle?.(x); } } } }
  // Jemand meldet sich gerade an (sammeln), oder das Finale läuft schon oder kommt gleich: Der Name erscheint sofort
  // Ist die Szene noch nicht zu sehen, wartet der Name (spaet), bis es losgeht
  mit(x) { for (const k of [this.jetzt, this.imWechsel, this.kommt]) if (k?.m.art === 'ereignis' && (k.m.teil === 'finale' || k.m.teil === 'sammeln') && k.m.ereignis.dabei) { if (k === this.jetzt) this.spielt(() => k.sz.mit?.(x)); else if (![...k.m.ereignis.dabei, ...(k.spaet ??= [])].some(q => q.nr === x.nr)) k.spaet.push({ nr: x.nr, name: x.name, vip: x.vip, rakete: x.rakete, teile: x.teile, farbe: x.farbe }); } }
  // Jemand schenkt immer weiter: Die Szene bleibt noch etwas stehen. Oder ein großes Geschenk wartet: Der Rundflug endet früher. los: Beim Sammeln ist die Zeit jetzt um, alle ziehen los
  dauer(x) { const j = this.jetzt; if (AUSSEN) for (const k of [this.imWechsel, this.kommt]) if (k?.m.id === x.id) k.m.dauer = x.dauer; if (j?.m.id !== x.id || j.kaputt) return; if (x.dauer < j.m.dauer) sp.kuerze(x.dauer); j.m.dauer = x.dauer; this.gemeldet = false; j.sz.laenger?.(x.dauer, x); }
}
const regie = new Regie();
// Die Blende macht Ärger: weg damit, und was hinter ihr wartet, ist sofort zu sehen
const blendeWeg = () => { try { bl.ende(); } catch { bl.lauf = null; } const k = regie.imWechsel; if (k) regie.tausche(k); };

// ---------- Post vom Dienst ----------
let fuehrt = false, verbunden = false, steht = false, spiel = null, ziel = null; const huhnrakete = x => { if (x) st.baut(x.anteil ?? 0); };
const HOERT = {
  // Kommt nach jedem Verbinden. Riss die Verbindung mitten im Szenenwechsel, ist die Seite dem Dienst eine Szene voraus: Dann bleibt sie dabei und meldet es nach
  zustand(m) {
    // Inzwischen ist ein anderes Spiel im Bild, etwa nach einem Neustart mitten in der Vorführung: Kurze Antworten an die Leute von vorhin gelten nicht mehr
    if (spiel !== null && m.spiel !== spiel) sicher('Anzeige', () => an.raus()); spiel = m.spiel; fuehrt = m.fuehrt; sicher('Anzeige', () => { ton.setzeAn(fuehrt); ton.stelle(m.werte?.laut); ton.lade(m.szene?.rede); ton.lade(m.kommt?.rede); an.pause(m.pause); an.setzeBand(m.band); Object.assign(an.werte, m.werte ?? {}); an.reihe(m.reihe); huhnrakete(m.huhn); an.ereignis(m.ereignis); });
    // War die Seite lange weg, zeigt sie noch etwas Altes: Dann geht es gleich weiter, am besten mit dem, was ohnehin als Nächstes kommt
    const alt = m.szene && !regie.zeigt(m.szene.id) && !regie.zeigt(m.kommt?.id); if (alt && regie.jetzt) { regie.gemeldet = false; return regie.nimm({ ...(m.kommt ?? m.szene), sofort: true }); }
    if (alt) regie.springe(m.szene, Math.min(m.seit / 1000, m.szene.dauer - 0.1)); if (m.kommt) regie.nimm(m.kommt); else regie.gemeldet = false;
  },
  szene(m) { regie.nimm(m.szene); ton.lade(m.szene.rede); }, sag(m) { ton.lade([m.rede]); if (regie.jetzt?.m.id === m.id) sp.rein(m.rede, m.statt); else if (AUSSEN) for (const k of [regie.imWechsel, regie.kommt]) if (k?.m.id === m.id) k.m.rede = [...(k.m.rede ?? []).filter(r => !m.statt?.includes(r.id)), m.rede]; }, stumm(m) { if (regie.jetzt?.m.id === m.id) sp.schweig(m.satz); }, reihe(m) { an.reihe(m); }, kurz(m) { an.kurz(m); }, weg(m) { an.raus(m.nr); }, ereignis(m) { an.ereignis(m); }, mit(m) { regie.mit(m); }, nachtrag(m) { regie.nachtrag(m); }, dauer(m) { regie.dauer(m); }, huhn(m) { huhnrakete(m); }, rolle(m) { fuehrt = m.fuehrt; ton.setzeAn(fuehrt); }, werte(m) { Object.assign(an.werte, m.werte); ton.stelle(m.werte?.laut); if (m.band) an.setzeBand(m.band); }, zeig(m) { if (m.was === 'band') an.bandLos(); if (m.was === 'ruf') an.rufLos(); }, pause(m) { an.pause(m.text); }, neu() { location.reload(); },
  // Nur außen: So weit ist das Streambild gerade. Zeigt es schon die nächste Szene, und hier liefe die alte noch eine Weile, geht es gleich weiter
  takt(m) { ziel = { id: m.id, T: m.seit, um: performance.now() }; if (m.uhr !== undefined) { an.gleich = m.uhr - an.uhr; if (Math.abs(m.ruf - an.rufT) > 1.5) an.rufT = m.ruf; } }, da(m) { HOERT.takt(m); const k = regie.kommt; if (k?.m.id === m.id && !regie.zeigt(m.id) && regie.rest > 1.2) regie.nimm({ ...k.m, sofort: true }); },
};
// Kommt eine halbe Minute lang gar nichts vom Programm, ist es abgestürzt oder hängt. Dann hört niemand mehr zu, und das Bild verspricht nichts mehr, bis es wieder da ist. da: Eben kam etwas an
let gehoert = performance.now(); function lebt(da) { const t = performance.now(); if (da) gehoert = t; const allein = t - gehoert > 30000; if (allein !== an.allein) { an.allein = allein; sicher('Anzeige', () => an.reihe(an.letzteReihe)); } }
const hoere = m => { lebt(true); try { HOERT[m.art]?.(m); } catch (f) { fehler('Nachricht', f); } };
if (AUSSEN) { AUSSEN.musik(ton.auf() && ton.w.regler); AUSSEN.verbinde(hoere); verbunden = true; document.addEventListener('visibilitychange', () => { if (document.hidden) { ton.schweig(); ton.k?.suspend().catch(() => {}); } else ton.k?.resume().catch(() => {}); }); } else {
const strom = new EventSource(`/strom?seite=bild&kennung=${encodeURIComponent(kennung)}&studio=${STUDIO ? 1 : 0}`); strom.onopen = () => { verbunden = true; melde(true); }; strom.onerror = () => { verbunden = false; }; strom.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (f) { lebt(true); fehler('Nachricht', f); return; } hoere(m); }; }

// ---------- Bild ----------
let nr = 0, rechnen = 8, sparen = 0; const SCHRITT = 1 / 60;
const still = () => { h.rede = w.rede = null; sp.reden = []; };                           // Stolpern die beiden über einen Satz, lassen sie die übrigen dieser Szene weg
function schritt(dt) {
  for (let d = dt; d > 1e-4; d -= SCHRITT) { const e = Math.min(d, SCHRITT); sicher('Huhn', () => h.schritt(e), still); sicher('Wolf', () => w.schritt(e), still); sicher('Studio', () => st.schritt(e)); sicher('Schauspiel', () => sp.schritt(e), still); }
  sicher('Blende', () => bl.schritt(dt), blendeWeg); regie.schritt(dt); const m = regie.jetzt?.m; sicher('Anzeige', () => an.schritt(dt, m?.klasse >= 2, m?.art === 'auftritt' || m?.art === 'ereignis'));
  if (vorab) sicher('Vorwärmen', () => { if (vorab.schritt(dt)) vorab = null; }, () => { vorab?.weg(); vorab = null; });
}
function zeichne() {
  // Der Weltraum bekommt in jedem Bild neue Schatten (0,1 bis 0,3 ms). Sonst liegen Planeten, die schnell wegrücken, jedes zweite Bild in ihrem eigenen alten Schatten und flackern. Im Studio (1,5 ms) reicht jedes zweite
  nr++; const schatten = sparen < 1;
  sicher('Studio', () => { h.stelle(); w.stelle(); st.stelle(); r.setViewport(0, 1344, 1080, 576); r.setScissor(0, 1344, 1080, 576); r.clear(); r.shadowMap.needsUpdate = schatten && nr % 2 === 0; st.male(r); if (schatten) nachbild.zeichne(0, 1344, 1080, 576, 0.4, 0.35); });
  regie.spielt(() => { r.setViewport(0, 0, 1080, 1344); r.setScissor(0, 0, 1080, 1344); r.clear(); r.shadowMap.needsUpdate = schatten; FILM.zeit.value = welt.T; r.render(welt.s, welt.k); if (schatten) nachbild.zeichne(0, 0, 1080, 1344); }); sicher('Blende', () => { bl.stelle(); if (bl.lauf) { r.clearDepth(); r.render(bl.s, bl.k); } }, blendeWeg);
  const l = bl.lauf, u = l ? l.t / l.dauer : 0, namen = regie.spielt(() => regie.jetzt?.sz.schilder(welt.T), []) ?? []; sicher('Schilder', () => an.schilder(namen, welt.k, !!l && u > 0.12 && u < 0.72)); sicher('Untertitel', () => an.untertitel(h, w)); sicher('Zeile', () => an.zeichneZeile());
}
sicher('Vorwärmen', () => waerme({ r, st, welt, bl, nachbild })); let vorab = null; sicher('Vorwärmen', () => { vorab = waermeAnzeige(wo); });
let reihum = 0, gezeigt = false; const takt = new Takt(dt => {
  if (steht) return; if (ziel && ziel.id === regie.jetzt?.m.id) dt *= tempo(ziel.T + (performance.now() - ziel.um) / 1000 - regie.T); if (AUSSEN && !gezeigt && regie.jetzt && regie.T > 0) { gezeigt = true; AUSSEN.zeigen(); } const a = performance.now(); schief = false; schritt(dt); zeichne(); const weg = performance.now() - a; rechnen += (weg - rechnen) * 0.1; regie.bau(regie.jetzt ? klemm(30 - weg, 3, 12) : 30);
  reihum = schief ? reihum + 1 : 0; if (reihum > 900 && neuLaden('Ein Fehler kam eine halbe Minute lang in jedem Bild wieder.')) reihum = 0;
});
// Windows setzt die Grafikkarte manchmal zurück. Danach ist alles Gezeichnete weg, nur Neuladen hilft
let karteWeg = 0; r.domElement.addEventListener('webglcontextlost', () => { fehler('Grafikkarte', 'Verbindung verloren'); clearTimeout(karteWeg); karteWeg = setTimeout(() => neuLaden('Die Grafikkarte blieb weg.', 10000), 8000); }); r.domElement.addEventListener('webglcontextrestored', () => { clearTimeout(karteWeg); neuLaden('Die Grafikkarte ist wieder da.', 10000); });

// ---------- Lebenszeichen und Messwerte, dazu die Sparstufen für schwache Augenblicke ----------
// Ab Stufe 1 ohne Schatten. castShadow bleibt dabei an: Ändert sich die Zahl der Schattenlichter, übersetzt die Grafikkarte alle Leuchtstoffe neu, und das Bild steht zwei Sekunden
const karte = karteVon(r.getContext()), schattenlichter = [welt.licht]; st.s.traverse(o => { if (o.isDirectionalLight && o.castShadow) schattenlichter.push(o); }); let zaeh = 0, gut = 0, fenster = 0, warte = 36, seit = 99;
function stufe(n) { sparen = n; for (const l of schattenlichter) l.shadow.intensity = n < 1 ? 1 : 0; fein = [1, 1, 0.8, 0.66][n]; aufloesung(); post('fehler', { text: `Sparstufe ${n}`, art: 'hinweis' }); }
function melde(neu = false) { lebt(false); const e = takt.ergebnis(); post(neu ? 'bereit' : 'werte', { studio: STUDIO, ...groesse(innerWidth, innerHeight, devicePixelRatio), px: globalThis.devicePixelRatio || 1, karte, ohneKarte: ohneKarte(karte), id: regie.jetzt?.m.id ?? null, T: +regie.T.toFixed(2), uhr: +an.uhr.toFixed(1), ruf: +an.rufT.toFixed(1), ton: ton.lage, sparen, bilder: +e.bilder.toFixed(1), spaet: +e.spaet.toFixed(1), rechnen: +e.rechnen.toFixed(1), laengste: Math.round(e.laengste), haken: e.haken, lauf: Math.round(performance.timeOrigin), dreiecke: r.info.render.triangles, formen: r.info.memory.geometries, bilderImSpeicher: r.info.memory.textures, speicher: Math.round((performance.memory?.usedJSHeapSize ?? 0) / 1048576), sichtbar: document.visibilityState }, 8000).then(a => lebt(!!a?.ok)); return e; }
// Alle 5 Sekunden: zweimal unter 26 Bildern je Sekunde heißt sparen, nach 3 guten Minuten geht es eine Stufe zurück. Reicht die Kraft dann doch nicht, dauert der nächste Versuch doppelt so lange.
// Die ersten 15 Sekunden zählen nicht: Da lädt noch alles, und das ist keine Überlast
setInterval(() => {
  const e = melde(); if (q.has('stufe') || document.visibilityState !== 'visible' || !regie.jetzt || ++fenster <= 3) return; seit++;
  if (e.bilder < 26) { gut = 0; if (++zaeh >= 2 && sparen < 3) { zaeh = 0; if (seit < 24) warte = Math.min(288, warte * 2); stufe(sparen + 1); } } else { zaeh = 0; if (sparen && e.bilder > 29 && ++gut >= warte) { gut = seit = 0; stufe(sparen - 1); } }
}, 5000);
// Ein verdeckter Reiter zeichnet nicht, und nach einer Weile darf er nur noch einmal in der Minute etwas melden. Kommt er wieder nach vorn, beginnt das Zählen neu, und der Dienst erfährt es gleich
document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible') return; takt.frisch(); melde(true); });
if (q.has('stufe')) stufe(+q.get('stufe'));
window.mp = { regie, an, h, w, st, sp, ton, musik, klaenge, welt, r, bl, takt, schritt, zeichne, vorraete: () => `${planetenvorrat.m.size} (${(planetenvorrat.summe / 1e6).toFixed(1)} Mio Ecken), Bauten ${bautenvorrat.m.size} (${(bautenvorrat.summe / 1e6).toFixed(1)})`, get fuehrt() { return fuehrt; }, get verbunden() { return verbunden; }, get sparen() { return sparen; }, steh(x = true) { steht = x; } };
