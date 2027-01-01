// Misst, wie flüssig das Bild läuft, und hält es bei 30 Bildern in der Sekunde (mehr sendet LIVE Studio nicht).
export const karteVon = gl => { const e = gl.getExtension('WEBGL_debug_renderer_info'); return String(e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)); };
export const ohneKarte = name => /swiftshader|llvmpipe|basic render|software/i.test(name);
// Wie groß ist die Seite, so wie es in LIVE Studio eingetragen ist? Meist sind das die Punkte der Seite selbst. Je nach Fenster steckt aber die Vergrößerung von Windows (d, auf diesem Laptop 1,25) darin,
// dann ist die Seite nur 864 Punkte breit und füllt trotzdem genau 1080
export const groesse = (b, h, d = 1) => { const m = Math.abs(b * d - 1080) < 4 ? d : 1; return { breite: Math.round(b * m), hoehe: Math.round(h * m) }; };
// LIVE Studio macht eine Quelle nie höher als den nutzbaren Bildschirm. Auf dem Laptop bleiben von 1920 nur 816 übrig, und das Bild wäre ein schmaler Streifen. Darum ist die Quelle dort quer eingestellt
// (W 1451, H 816), das Bild legt sich auf die linke Seite, und der Inhaber dreht sie einmal im Uhrzeigersinn: So ist es groß und scharf. Im Browser steht es immer aufrecht.
// studio: Läuft die Seite in LIVE Studio? b, h: Größe des Fensters. einpassen: die Verschiebung für #bild (1080 mal 1920, Ursprung links oben), immer mittig
export const liegt = (studio, b, h) => !!studio && b > h * 1.5;
export const einpassen = (studio, b, h) => { const q = liegt(studio, b, h), s = q ? Math.min(b / 1920, h / 1080) : Math.min(b / 1080, h / 1920); return q ? `translate(${(b - 1920 * s) / 2}px, ${(h + 1080 * s) / 2}px) rotate(-90deg) scale(${s})` : `translate(${(b - 1080 * s) / 2}px, ${(h - 1920 * s) / 2}px) scale(${s})`; };
// Ruft f(dt) im Mittel 30-mal je Sekunde auf und zählt mit. ergebnis() gibt die Werte seit dem letzten Aufruf zurück. Der Bildschirm fragt je nach Gerät 50- bis 240-mal: Gezeichnet wird, sobald das nächste
// Bild fällig ist (faellig). Bei 60 Hz ist das jedes zweite Mal, bei 75 Hz abwechselnd das zweite und dritte
export class Takt {
  constructor(f, { proSekunde = 30 } = {}) { this.f = f; this.je = 1000 / proSekunde; this.alt = performance.now(); this.faellig = this.alt + this.je; this.leer(); this.lauf = this.lauf.bind(this); this.an = true; requestAnimationFrame(this.lauf); }
  leer() { this.von = performance.now(); this.bilder = 0; this.spaet = 0; this.haken = 0; this.rechnen = 0; this.laengste = 0; }
  // War die Seite verdeckt, hat der Browser nichts gezeichnet. Diese Lücke ist kein Haken
  frisch() { this.alt = performance.now(); this.faellig = this.alt + this.je; this.leer(); }
  lauf(n) {
    if (!this.an) return; requestAnimationFrame(this.lauf); const spaeter = n - this.faellig; if (spaeter < -4) return; const d = n - this.alt; this.alt = n;
    this.faellig = Math.abs(spaeter) < 1 || spaeter > this.je ? n + this.je : this.faellig + this.je;      // kleine Abweichungen summieren sich nicht, und nach einer Lücke wird nichts nachgeholt
    const a = performance.now(); this.f(Math.min(0.1, d / 1000)); this.rechnen += performance.now() - a; this.bilder++; if (d > 45) this.spaet++; if (d > 100) this.haken++; if (d > this.laengste) this.laengste = d;
  }
  // Kam gar kein Bild, ist die Lücke bis jetzt der längste Haken
  ergebnis() { const t = performance.now(), s = (t - this.von) / 1000, e = { bilder: this.bilder / s, spaet: this.bilder ? this.spaet / this.bilder * 100 : 0, rechnen: this.bilder ? this.rechnen / this.bilder : 0, laengste: this.bilder ? this.laengste : t - this.alt, haken: this.haken }; this.leer(); return e; }
}
