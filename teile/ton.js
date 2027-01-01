// Ton der Streamseite: die Stimmen von Huhn und Wolfgang, Klänge und Musik. Nur die Seite, die führt, ist zu hören, sonst spräche es doppelt.
// Jede Aufnahme bringt ihre Lautstärke Schritt für Schritt mit (laut), danach geht der Schnabel auf und zu.
// Damit nichts abgespielt klingt (Wunsch des Inhabers, 31.12.2026): Jede Wiedergabe ist eine Spur schneller oder langsamer, lauter oder leiser, wer flüstert, ist nah am Mikrofon, wer ruft, weiter weg, wer zum anderen spricht, dreht den Kopf
// ein Stück vom Mikrofon weg, und beide sitzen hörbar im selben kleinen Raum.
const TEMPO = { schreit: 0.012, 'flippt aus': 0.015, 'freut sich': 0.006, traurig: -0.012 }, NAEHE = { 'flüstert': [1.08, 0.45], traurig: [1, 0.8], schreit: [0.94, 1.7], 'flippt aus': [0.94, 1.8] };      // Stimmung → [so laut, so viel Raum]
const JE = 100, VORRAT = 64, SEITE = 0.14, RAUM = 0.12, NEBENBEI = 0.62;                                                       // Lautstärkewerte je Sekunde, so viele Aufnahmen bleiben im Speicher, so weit links und rechts klingen die beiden
export class Ton {
  // quelle(url): holt eine Aufnahme als Bytes
  constructor({ hinweis = () => {}, wurf = Math.random, quelle = url => fetch(url).then(a => { if (!a.ok) throw new Error('fehlt (' + a.status + ')'); return a.arrayBuffer(); }) } = {}) { this.hinweis = hinweis; this.wurf = wurf; this.quelle = quelle; this.stimmen = { huhn: null, wolf: null }; this.neben = { huhn: null, wolf: null }; this.leiseBis = 0; this.an = false; this.staerke = { huhn: 1, klang: 0.7, musik: 0.4 }; this.lager = new Map(); this.klangdatei = new Map(); this.k = null; this.w = null; this.spielt = new Set(); this.klingt = 0; this.fehlt = new Set(); }
  // Erst wenn es etwas zu hören gibt. LIVE Studio erlaubt Ton sofort, ein normaler Browser erst nach einem Klick ins Bild
  auf() {
    if (this.k) return this.k; const K = window.AudioContext; if (!K) return null; const k = this.k = new K({ latencyHint: 'playback' }), g = (v, ziel) => { const n = k.createGain(); n.gain.value = v; n.connect(ziel); return n; };
    const deckel = k.createDynamicsCompressor(); deckel.threshold.value = -7; deckel.knee.value = 5; deckel.ratio.value = 20; deckel.attack.value = 0.002; deckel.release.value = 0.14; const schluss = g(0.97, k.destination);          // Gemessen mit echter Stimme, Musik und Klängen: rund -16,5 LUFS, Spitze -1,5 dB (stimme/mitschnitt.py)
    deckel.connect(schluss); const alles = g(this.an ? 1 : 0, deckel), ducke = g(1, alles), leiser = g(1, alles), tritt = g(1, ducke), regler = g(1, tritt);          // regler: auf Streamlay stellt hier jeder die Musik für sich ein
    // Mit Kopfhörern hört man, wer wo sitzt. Der Regler nimmt einer Aufnahme 3 dB weg, die kommen dahinter wieder dazu
    const stimme = seite => { const s = k.createStereoPanner(); s.pan.value = seite; s.connect(g(Math.SQRT2, alles)); return g(this.staerke.huhn, s); };
    this.w = { deckel: schluss, alles, ducke, leiser, tritt, huhn: stimme(-SEITE), wolf: stimme(SEITE), klang: g(this.staerke.klang, leiser), regler, musik: g(this.staerke.musik, regler) }; const hall = k.createConvolver(); hall.buffer = kleinerRaum(k); hall.connect(alles); this.w.raum = g(this.staerke.huhn, hall); const los = () => { if (k.state === 'suspended') k.resume().catch(() => {}); }; for (const n of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(n, los); los(); return k;          // Am Handy zählt erst das Loslassen
  }
  get lage() { return !this.k ? 'nichts' : !this.an ? 'stumm' : this.k.state === 'running' ? 'laeuft' : 'gesperrt'; }
  setzeAn(an) { this.an = an; if (this.w) this.w.alles.gain.setTargetAtTime(an ? 1 : 0, this.k.currentTime, 0.05); }
  stelle(s = {}) { for (const w of ['huhn', 'klang', 'musik']) if (typeof s[w] === 'number') { this.staerke[w] = s[w]; if (this.w) for (const x of w === 'huhn' ? ['huhn', 'wolf', 'raum'] : [w]) this.w[x].gain.setTargetAtTime(s[w], this.k.currentTime, 0.1); } }      // Beide Stimmen hängen an einem Regler

  // ---------- Laden: kurz bevor es gebraucht wird ----------
  hole(url) {
    let e = this.lager.get(url); if (e) { this.lager.delete(url); this.lager.set(url, e); return e.p; } const k = this.auf(); if (!k) return Promise.resolve(null);
    e = { da: null }; e.p = this.quelle(url).then(b => k.decodeAudioData(b)).then(puffer => e.da = { puffer, laut: huelle(puffer) }).catch(f => { this.lager.delete(url); if (!this.fehlt.has(url)) { this.fehlt.add(url); this.hinweis(`Aufnahme ${url} ${f.message}`); } return null; });
    this.lager.set(url, e); for (const u of this.lager.keys()) { if (this.lager.size <= VORRAT) break; this.lager.delete(u); } return e.p;
  }
  lade(rede = []) { for (const r of rede ?? []) if (r.ton) { this.hole(r.ton.satz); if (r.ton.name) this.hole(r.ton.name); if (r.dazwischen) this.hole(r.dazwischen.ton.satz); } }
  // Klänge bleiben alle im Speicher, zusammen rund 20 MB. Sie müssen auf das Bild genau da sein
  ladeKlaenge(namen) { const k = this.auf(); if (!k) return Promise.resolve(0); return Promise.all(namen.map(n => fetch(`./klaenge/${n}.ogg`).then(a => { if (!a.ok) throw new Error('fehlt (' + a.status + ')'); return a.arrayBuffer(); }).then(b => k.decodeAudioData(b)).then(p => { this.klangdatei.set(n, p); return 1; }).catch(f => { this.hinweis(`Klang ${n} ${f.message}`); return 0; }))).then(l => l.reduce((a, b) => a + b, 0)); }
  da(url) { return url ? this.lager.get(url)?.da ?? null : null; }

  spiele(puffer, ab, ziel, tempo = 1) { const q = this.k.createBufferSource(); q.buffer = puffer; q.playbackRate.value = tempo; q.connect(ziel); q.start(ab); this.spielt.add(q); q.onended = () => { this.spielt.delete(q); q.disconnect(); }; return q; }
  // Der Platz am Mikrofon für einen Satz: Lautstärke, Raum und ob der Kopf weggedreht ist. Ergebnis: dort hinein spielen
  platz(weg, stimmung, { weggedreht = false, staerke = 1 } = {}) {
    const k = this.k, [laut, raum] = NAEHE[stimmung] ?? [1, 1], g = k.createGain(), nass = k.createGain(); g.gain.value = staerke * laut * (0.94 + 0.12 * this.wurf()); nass.gain.value = RAUM * raum * (weggedreht ? 1.35 : 1); let ziel = g;
    if (weggedreht) { ziel = k.createBiquadFilter(); ziel.type = 'highshelf'; ziel.frequency.value = 3600; ziel.gain.value = -2.6; ziel.connect(g); } g.connect(this.w[weg]); g.connect(nass); nass.connect(this.w.raum); return { ein: ziel, g, weg: () => { ziel.disconnect(); g.disconnect(); nass.disconnect(); } };
  }
  // Beginnt sofort: erst der Name, nach einer kleinen Lücke der Satz. Ergebnis für Schnabel und Untertitel:
  // { lang, worte [[von, bis]], uhr() Sekunden seit Beginn, laut(u) 0 bis 1 }. null: nichts zu hören, dann bewegt sich nur der Mund
  sprich(r) {
    const k = this.k; if (!r.ton || !this.an || !k || k.state !== 'running') return null; const s = this.da(r.ton.satz), n = this.da(r.ton.name); if (!s) return null;
    const ab = k.currentTime + 0.03, weg = r.wer === 'wolf' ? 'wolf' : 'huhn', tempo = 1 + (TEMPO[r.stimmung] ?? 0) + 0.036 * (this.wurf() - 0.5), vor = n ? r.ton.vor / tempo : 0, bis = r.ton.bis ? Math.min(r.ton.bis, s.puffer.duration) : 0, lang = vor + (bis || s.puffer.duration) / tempo, platz = this.platz(weg, r.stimmung, { weggedreht: !!(r.nach || r.neckt || r.kette) && !r.name }), q = this.spiele(s.puffer, ab + vor, platz.ein, tempo), spielt = [n && this.spiele(n.puffer, ab, platz.ein, tempo), q].filter(Boolean);
    // bis: Hier fällt ihm der andere ins Wort. Er bricht ab, nicht wie abgeschnitten, sondern in einem Zug leiser
    if (bis) { platz.g.gain.setValueAtTime(platz.g.gain.value, ab + lang - 0.09); platz.g.gain.linearRampToValueAtTime(0, ab + lang + 0.05); q.stop(ab + lang + 0.07); } const auf = q.onended; q.onended = () => { auf(); platz.weg(); }; this.stimmen[weg] = this.stimme = { weg, spielt, g: platz.g, ende: ab + lang + (bis ? 0.07 : 0) };
    const leise = this.leiseBis = Math.max(this.leiseBis, ab + lang), d = this.w.ducke.gain; d.cancelScheduledValues(ab); d.setTargetAtTime(0.32, ab - 0.02, 0.09); d.setTargetAtTime(1, leise + 0.25, 0.45); const kl = this.w.leiser.gain; kl.cancelScheduledValues(ab); kl.setTargetAtTime(0.55, ab - 0.02, 0.06); kl.setTargetAtTime(1, leise + 0.1, 0.25);                       // Musik und Klänge treten zurück, solange jemand spricht
    const nw = r.name ? r.name.trim().split(/\s+/).length : 0, nl = n ? n.puffer.duration / tempo : 0, namen = Array.from({ length: nw }, (_, i) => [nl * i / nw, nl * (i + 1) / nw]), worte = r.ton.worte ? [...namen, ...r.ton.worte.map(([a, b]) => [a / tempo + vor, b / tempo + vor])] : null;
    const laut = u => { const h = u < vor ? n?.laut : s.laut, i = Math.floor((u < vor ? u : u - vor) * tempo * JE); return h?.[i] ?? 0; }; return { lang, worte, laut, uhr: () => k.currentTime - ab - (k.outputLatency || 0) };
  }
  // Ein leises Wort des Zuhörers, während der andere weiterredet. Es klingt wie von der Seite. Ergebnis wie bei sprich
  nebenbei(e) {
    const k = this.k; if (!this.an || !k || k.state !== 'running') return null; const s = this.da(e.ton.satz); if (!s) return null; const ab = k.currentTime + 0.02, weg = e.wer, tempo = 1 + 0.036 * (this.wurf() - 0.5), platz = this.platz(weg, e.stimmung, { weggedreht: true, staerke: NEBENBEI }), q = this.spiele(s.puffer, ab, platz.ein, tempo), auf = q.onended; q.onended = () => { auf(); platz.weg(); };
    this.neben[weg] = { weg, spielt: [q], g: platz.g, ende: ab + s.puffer.duration / tempo }; return { lang: s.puffer.duration / tempo, worte: null, laut: u => s.laut[Math.floor(u * tempo * JE)] ?? 0, uhr: () => k.currentTime - ab - (k.outputLatency || 0) };
  }
  // Einer von beiden ist sofort still, kurz ausgeblendet, damit es nicht knackt
  stopp(weg) {
    const k = this.k; if (!k) return; const t = k.currentTime, l = [this.stimmen[weg], this.neben[weg]].filter(x => x && x.ende > t); this.stimmen[weg] = this.neben[weg] = null; if (!l.length) return;
    for (const x of l) { x.g.gain.cancelScheduledValues(t); x.g.gain.setTargetAtTime(0, t, 0.012); for (const q of x.spielt) try { q.stop(t + 0.08); } catch { /* war schon zu Ende */ } }
  }
  // Beide verstummen mitten im Satz
  schweig() {
    const k = this.k; if (!k || !this.stimme) return; const t = k.currentTime; this.stopp('huhn'); this.stopp('wolf'); this.stimme = null; this.leiseBis = 0;
    for (const w of ['ducke', 'leiser']) { const d = this.w[w].gain; d.cancelScheduledValues(t); d.setTargetAtTime(1, t + 0.1, 0.3); }
  }
  // Ein Klang aus klaenge.js. verzug: Sekunden bis zum Anfang, ab: Stelle in der Datei, x: -1 links bis 1 rechts
  klang(name, { verzug = 0, ab = 0, staerke = 1, tempo = 1, x = 0 } = {}) {
    const k = this.k, p = this.klangdatei.get(name); if (!this.an || !k || k.state !== 'running' || !p || ab >= p.duration) return false; const q = k.createBufferSource(), g = k.createGain(), um = k.currentTime + verzug; let ziel = this.w.klang; q.buffer = p; q.playbackRate.value = tempo;
    if (ab > 0.005) { g.gain.setValueAtTime(0, um); g.gain.linearRampToValueAtTime(staerke, um + 0.025); } else g.gain.value = staerke; if (Math.abs(x) > 0.05) { const s = k.createStereoPanner(); s.pan.value = Math.max(-0.55, Math.min(0.55, x)); s.connect(ziel); ziel = s; }
    g.connect(ziel); q.connect(g); q.start(um, ab); this.klingt++; q.onended = () => { this.klingt--; q.disconnect(); g.disconnect(); if (ziel !== this.w.klang) ziel.disconnect(); }; return true;
  }
  // Bei großen Geschenken macht die Musik für ein paar Sekunden Platz
  trittZurueck(dauer) { if (!this.w) return; const t = this.k.currentTime, g = this.w.tritt.gain; g.cancelScheduledValues(t); g.setTargetAtTime(0.12, t, 0.3); g.setTargetAtTime(1, t + dauer, 1.2); }
}
// Wie ein kleines Studio klingt: ein paar frühe Echos von Tisch und Wänden, danach ist nach einer Viertelsekunde Ruhe. Errechnet, keine fremde Aufnahme
export function kleinerRaum(k) {
  const rate = k.sampleRate || 48000, n = Math.floor(rate * 0.3), p = k.createBuffer(2, n, rate); let z = 7; const wurf = () => (z = (z * 16807) % 2147483647) / 2147483647 * 2 - 1;
  for (let c = 0; c < 2; c++) { const x = p.getChannelData(c); let tief = 0; for (let i = 0; i < n; i++) { const t = i / rate; tief += (wurf() - tief) * 0.34; x[i] = t < 0.006 ? 0 : tief * Math.exp(-t / 0.055) * 0.5; } for (const [ms, s] of [[7.3, 0.8], [11.9, -0.55], [17.1, 0.45], [23.8, -0.32], [31.6, 0.22]]) { const i = Math.floor((ms + c * 1.7) / 1000 * rate); x[i] += s; x[i + 1] += s * 0.6; x[i + 2] += s * 0.25; } } return p;
}
// Lautstärke in kleinen Schritten, auf 0 bis 1 gebracht
export function huelle(puffer) {
  const x = puffer.getChannelData(0), n = Math.floor(puffer.sampleRate / JE), l = new Float32Array(Math.ceil(x.length / n)); for (let i = 0; i < l.length; i++) { let q = 0; const a = i * n, b = Math.min(x.length, a + n); for (let j = a; j < b; j += 2) q += x[j] * x[j]; l[i] = Math.sqrt(q / Math.max(1, (b - a) / 2)); }
  const hoch = Float32Array.from(l).sort()[Math.floor(l.length * 0.93)] || 1; for (let i = 0; i < l.length; i++) l[i] = Math.min(1, l[i] / hoch); return l;
}
