// Musik im Hintergrund: ein Stück nach dem anderen in gemischter Folge, weich übergeblendet. Liegen eigene Stücke im Ordner musik/, laufen nur die,
// sonst die vier eingebauten. Lange Dateien laufen als Strom, sie liegen nie ganz im Speicher. Beim Sprechen macht ton.js die Musik leiser.
const BLENDE = 3, ZIEL = 0.071;                                                    // Sekunden Überblenden, angestrebte Lautstärke (rund -23 dB)
export class Musik {
  // liste(): Promise mit { stuecke: [Adresse], eigene }. ton: die Tonanlage der Seite
  // fremd: Die Seite liegt in einem fremden Rahmen (Streamlay), dort gibt der Browser den Ton nur so an die Tonanlage weiter
  constructor({ ton, liste, hinweis = () => {}, wuerfel = Math.random, fremd = false }) { Object.assign(this, { ton, liste, hinweis, wuerfel, fremd }); this.rest = []; this.da = null; this.weg = []; this.kaputt = new Set(); this.name = ''; this.wartet = 0; }
  get soll() { const t = this.ton; return t.an && t.staerke.musik > 0 && t.k?.state === 'running'; }
  // Einmal je halbe Sekunde
  async schritt() {
    for (const s of this.weg) if (this.ton.k.currentTime > s.bis) { s.e.pause(); s.e.removeAttribute('src'); s.e.load(); s.g.disconnect(); s.fertig = true; } this.weg = this.weg.filter(s => !s.fertig);
    if (!this.soll) { if (this.da && !this.da.e.paused) this.da.e.pause(); return; } const s = this.da; if (s?.e.paused && !s.zuEnde) s.e.play().catch(() => {}); if (s) this.gleiche(s);
    if (s && !s.zuEnde && !(s.e.duration - s.e.currentTime < BLENDE)) return; if (this.holt || this.ton.k.currentTime < this.wartet) return; this.holt = true; try { await this.naechstes(); } finally { this.holt = false; }
  }
  async naechstes() {
    if (!this.rest.length) { const l = await this.liste().catch(() => null), alle = (l?.stuecke ?? []).filter(u => !this.kaputt.has(u)); if (!alle.length) { this.wartet = this.ton.k.currentTime + 20; return; } for (let i = alle.length - 1; i > 0; i--) { const j = Math.floor(this.wuerfel() * (i + 1)); [alle[i], alle[j]] = [alle[j], alle[i]]; } if (alle.length > 1 && alle[0] === this.name) alle.push(alle.shift()); this.rest = alle; this.eigene = !!l.eigene; }
    const url = this.rest.shift(), k = this.ton.k, e = new Audio(); if (this.fremd) e.crossOrigin = 'anonymous'; e.preload = 'auto'; e.src = url; const g = k.createGain(), m = k.createAnalyser(), q = k.createMediaElementSource(e); m.fftSize = 2048; q.connect(m); m.connect(g); g.connect(this.ton.w.musik); g.gain.value = 0;
    const s = { e, g, m, url, laut: this.eigene ? 0.35 : 1, mittel: 0, fest: !this.eigene, werte: new Float32Array(2048) }; e.onended = () => { s.zuEnde = true; }; e.onerror = () => { if (s.fertig || s.zuEnde) return; s.zuEnde = true; if (!this.kaputt.has(url)) { this.kaputt.add(url); this.hinweis(`Das Musikstück „${decodeURIComponent(url.split('/').pop())}“ lässt sich nicht abspielen`); } };
    const alt = this.da, t = k.currentTime; if (alt) { alt.g.gain.cancelScheduledValues(t); alt.g.gain.setTargetAtTime(0, t, BLENDE / 4); alt.bis = t + BLENDE + 0.5; this.weg.push(alt); } g.gain.setTargetAtTime(s.laut, t, alt ? BLENDE / 4 : 1); this.da = s; this.name = url; await e.play().catch(() => {});
  }
  // Fremde Stücke sind sehr verschieden laut: mitmessen und langsam angleichen
  gleiche(s) { if (s.fest || s.e.paused) return; s.m.getFloatTimeDomainData(s.werte); let q = 0; for (const x of s.werte) q += x * x; q /= s.werte.length; if (q < 1e-5) return; s.mittel = s.mittel ? s.mittel * 0.95 + q * 0.05 : q; const soll = Math.max(0.06, Math.min(1.8, ZIEL / Math.sqrt(s.mittel))); if (Math.abs(soll - s.laut) > s.laut * 0.08) { s.laut = soll; s.g.gain.setTargetAtTime(soll, this.ton.k.currentTime, 2); } }
}
