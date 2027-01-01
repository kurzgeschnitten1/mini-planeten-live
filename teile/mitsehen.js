// Das Streambild außerhalb dieses Laptops: Auf Streamlay läuft dieselbe Seite bei jedem Zuschauer im Browser. Sie führt nie, sie sieht nur mit. Alles kommt in kleinen gepackten Stücken von Mein Spiel/programm.mjs.
// Hier steht nur, was dort anders ist. Nichts davon fasst den Bildschirm an, darum läuft es auch im Test (test/streamlay.test.mjs).
const bytes = d => { const s = atob(d), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; };
export const entpacke = async d => JSON.parse(await new Response(new Blob([bytes(d)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text());

// Setzt die Stücke zusammen und gibt Nachrichten in der richtigen Reihenfolge weiter. nimm(m): eine fertige Nachricht. ruhe: So lange (ms) muss es nach dem Einstieg still sein, dann ist alles nachgeliefert
export class Eingang {
  constructor({ nimm, fehler = () => {}, ruhe = 250, hoechstens = 1500, geduld = 20000 }) { Object.assign(this, { nimm, fehler, ruhe, hoechstens, geduld }); this.teile = new Map(); this.kette = Promise.resolve(); this.toene = new Map(); this.warten = new Map(); this.start = null; this.da = false; }
  stand(x) { if (typeof x?.d !== 'string') return; for (const n of this.teile.keys()) if (n < x.n) this.teile.delete(n); this.reihe(x.d); }
  stueck(s) {
    if (!s || typeof s.d !== 'string' || !(s.v >= 1 && s.v < 2000) || !(s.i >= 0 && s.i < s.v)) return; if (s.v === 1) return this.fertig(s.d, s.u); let t = this.teile.get(s.n); if (!t) { this.teile.set(s.n, t = { l: [], da: 0, u: null }); if (this.teile.size > 40) this.teile.delete(this.teile.keys().next().value); }
    if (s.u) t.u = s.u; if (t.l[s.i] === undefined) { t.l[s.i] = s.d; t.da++; } if (t.da === s.v) { this.teile.delete(s.n); this.fertig(t.l.join(''), t.u); }
  }
  fertig(d, u) { if (u) this.liefere(u, bytes(d).buffer); else this.reihe(d); }
  reihe(d) { this.kette = this.kette.then(() => entpacke(d)).then(m => this.kommt(m)).catch(f => this.fehler('Nachricht', f)); }
  // Wer neu dazukommt, bekommt erst den Stand und dann auf einen Schlag alles, was seitdem war. Daraus wird ein einziger frischer Stand, sonst liefe die Szene von vorn
  kommt(m) {
    if (this.da) return this.nimm(m); if (!this.start) { if (m.art !== 'zustand') return; this.start = { z: m, l: [], ab: Date.now() }; } else this.start.l.push(m);
    clearTimeout(this.wecker); this.wecker = setTimeout(() => this.beginne(), Date.now() - this.start.ab > this.hoechstens ? 0 : this.ruhe);
  }
  beginne() { const { z, l } = this.start; this.start = null; this.da = true; for (const m of verdichte(z, l)) this.nimm(m); }
  // ---------- Aufnahmen: Das Programm schickt sie, kurz bevor sie gebraucht werden ----------
  liefere(u, b) { const w = this.warten.get(u); if (w) { this.warten.delete(u); w(b); return; } this.toene.delete(u); this.toene.set(u, b); while (this.toene.size > 48) this.toene.delete(this.toene.keys().next().value); }
  ton(u) { const b = this.toene.get(u); if (b) { this.toene.delete(u); return Promise.resolve(b); } return new Promise((gut, schlecht) => { const zeit = setTimeout(() => { this.warten.delete(u); schlecht(new Error('kam nicht an')); }, this.geduld); this.warten.set(u, x => { clearTimeout(zeit); gut(x); }); }); }
}
// z: der letzte Stand, l: alles danach. Ergebnis: die Nachrichten, mit denen die Seite genau dort einsteigt, wo es gerade ist
export function verdichte(z, l) {
  z = { ...z }; let rest = []; for (const m of l) {
    if (m.art === 'zustand') { z = { ...m }; rest = []; continue; } const szene = id => [z.szene, z.kommt].find(s => s && s.id === id);
    if (m.art === 'da' || m.art === 'takt') { if (z.kommt?.id === m.id) { z.szene = z.kommt; z.kommt = null; } if (z.szene?.id === m.id) z.seit = m.seit * 1000; }
    else if (m.art === 'sag') { const s = szene(m.id); if (s) s.rede = [...(s.rede ?? []).filter(r => !m.statt?.includes(r.id)), m.rede]; }
    else if (m.art === 'dauer') { const s = szene(m.id); if (s) s.dauer = m.dauer; if (m.los !== undefined) rest.push(m); }
    else if (m.art === 'reihe' || m.art === 'ereignis') z[m.art] = m; else if (m.art === 'huhn') z.huhn = m; else if (m.art === 'werte') z.werte = { ...z.werte, ...m.werte }; else if (m.art === 'pause') z.pause = m.text; else if (m.art !== 'kurz' && m.art !== 'zeig') rest.push(m);
  } return [z, ...rest];
}
// Das Bild ist 1080 mal 1920. Auf langen Handys bleibt Platz übrig, der kommt nach oben, bis die Knöpfe dort frei sind, der Rest nach unten, wo der Chat liegt. rand: so viele Punkte verdecken die Knöpfe
export const lage = (b, h, rand = {}) => { const s = Math.min(b / 1080, h / 1920), frei = Math.max(0, h - 1920 * s); return `translate(${(b - 1080 * s) / 2}px, ${Math.min(frei, rand.oben ?? 0)}px) scale(${s})`; };
// Wie schnell die Seite laufen muss, um mit dem Streambild Schritt zu halten. rueckstand: Sekunden hinter ihm. Große Lücken holt erst der nächste Szenenwechsel auf
export const tempo = rueckstand => rueckstand > 0.4 ? 1 + Math.min(0.12, rueckstand * 0.08) : rueckstand < -0.6 ? 0.95 : 1;
// Handys rechnen weniger fein, damit es flüssig bleibt
export const feinheit = tasten => tasten ? 0.75 : 1;
