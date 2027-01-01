// Wo steht, was die Leute selbst machen (See, Garten, Labor, Park …)? Reine Auswahl ohne Bild.
// Oben auf dem Planeten steht das zuletzt Gemachte (WERK), dort passiert auch jede Tat. Ist der Planet gewachsen, stehen bis zu zwei weitere vorn, links unten und unten in der Mitte (WERK2, WERK3), mit viel Abstand.
// Der eigene Stern schwebt links über dem Planeten, der Zug fährt vorn unten herum. Beide stehen nicht auf dem Boden und nehmen niemandem Platz weg.
export const DRAUSSEN = new Set(['stern', 'zug']);
// So viel kleiner steht alles auf einem gewachsenen Planeten (groesse 0 bis 3), und so viel größer ist er selbst im Bild. Zusammen ist er am Ende gut ein Drittel größer als am Anfang
export const KLEINER = [1, 0.95, 0.89, 0.82], SCHAU = [0.9, 0.93, 0.97, 1];
export const kleinerVon = bild => KLEINER[bild?.groesse ?? 0] ?? 1, schauVon = bild => bild?.groesse === undefined ? 1 : SCHAU[bild.groesse] ?? 1;
// art: a normal, sonst trägt der Planet vorn ein Gesicht, dort steht dann nichts. rover: Er fährt vorn unten entlang. ohne: Diese zeigt die Szene gerade selbst
export function werkliste(bild, art = 'a', { rover = false, ohne = [] } = {}) {
  const alle = bild?.werke ?? [], boden = alle.filter(k => !DRAUSSEN.has(k)), platz = art !== 'a' || rover ? 0 : Math.min(2, bild?.groesse ?? 0);
  return { oben: boden[0] ?? null, seite: boden.slice(1).filter(k => !ohne.includes(k)).slice(0, platz).map((k, i) => ['WERK' + (i + 2), k]), stern: alle.includes('stern'), zug: alle.includes('zug') };
}
// Der Stern: links über dem Planeten, noch über der Fahne (die ist dann kleiner), oder rechts, wenn links schon etwas schwebt. belegt: was sonst noch draußen ist, als [x, y, z]
export const STERNPLATZ = [[-3.0, 4.5, -0.9], [3.35, 4.15, -1.2], [-4.0, -2.6, -0.6]];
export const sternplatz = belegt => STERNPLATZ.find(o => belegt.every(x => Math.hypot(x[0] - o[0], x[1] - o[1]) > 1.55)) ?? STERNPLATZ[2];
// Die Bahn: ein Ring dicht über dem Boden, vorn weit unten, hinten weit oben. So bleibt vorn alles frei, was auf dem Planeten steht
export const BAHN = { r: 3.46, neigung: 0.86, tempo: 0.34 };
