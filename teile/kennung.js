// Jede offene Seite hat eine Kennung, daran erkennt der Dienst sie nach dem Neuladen wieder. Wer einen Reiter verdoppelt, verdoppelt auch die Kennung, und die
// beiden Seiten würfen sich gegenseitig hinaus. Eine Sperre im Browser zeigt, ob die Kennung noch einer anderen offenen Seite gehört. Dann bekommt die zweite eine neue
const NAME = 'mp-kennung', warte = ms => new Promise(f => setTimeout(f, ms));
export async function kennungFuer({ merk = () => sessionStorage, sperren = () => navigator.locks, geduld = 600 } = {}) {
  const neu = () => { const k = crypto.randomUUID(); try { merk().setItem(NAME, k); } catch { /* dann eben ohne Gedächtnis */ } return k; }; let alt = null; try { alt = merk().getItem(NAME); } catch { /* wie eben */ }
  // Die Sperre bleibt, solange die Seite offen ist. Gibt es keine Sperren oder antwortet der Browser nicht, gilt die Kennung als frei
  const meine = k => Promise.race([warte(1500).then(() => true), new Promise(f => { try { sperren().request(NAME + k, { ifAvailable: true }, l => { f(!!l); return l ? new Promise(() => {}) : null; }).catch(() => f(true)); } catch { f(true); } })]);
  // Lädt sich eine Seite neu, gibt die alte ihre Sperre manchmal erst einen Augenblick später her
  if (alt) { if (await meine(alt)) return alt; await warte(geduld); if (await meine(alt)) return alt; } const k = neu(); await meine(k); return k;
}
