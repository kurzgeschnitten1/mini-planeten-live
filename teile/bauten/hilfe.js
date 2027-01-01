// Werkzeug für die Bauten ab Zeitalter 6. Maße und Regeln: siehe bauten.js
import { THREE, neueSaat, V, PI, t, bewege, Dreiecke, Rohr } from '../bausteine.js';
import { AN, richtung } from '../bausatz.js';
import { RINGNEIG } from '../aussen.js';
import { punkteAus } from '../funken.js';
import { misch } from '../huhn.js';
import { los } from '../zutaten.js';

export const ROT = 0xe8344e, GELB = 0xffc928, WEISS = 0xf4f6ff, ORANGE = 0xff7a2f, DUNKEL = 0x3a3478, BLAU = 0x2f7bff, TUERKIS = 0x22c3b6, ROSA = 0xff6fb0, LILA = 0x8c5ad6, GRUEN = 0x35c27a, HIMMEL = 0x4fc8ff, CREME = 0xffe9c4, AUGE = 0x1b1740, BUNT5 = [0xff5d8a, 0xffc928, 0x35c27a, 0x3f8cff, 0x9b5cff];
export const kreis = (n, r, f, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * 6.283; return f(Math.cos(a) * r, Math.sin(a) * r, a, i); }).flat();
export const reihe = (n, f) => Array.from({ length: n }, (_, i) => f(i)).flat();
// Sparsame Formen: Rohr ohne Deckel, Tüte ohne Boden, Kugel mit wenigen Dreiecken, flache Scheibe, Kugelkappe mit Blick nach +z
export const offen = (a, b, h, n = 5, k = 1) => new THREE.CylinderGeometry(a, b, h, n, k, true), tuete = (r, h, n = 6) => new THREE.ConeGeometry(r, h, n, 1, true), ball = (r, n = 7, m = 4) => new THREE.SphereGeometry(r, n, m), scheibe = (r, n = 8) => new THREE.CircleGeometry(r, n), kappe = (r, w, n = 8, m = 2) => new THREE.SphereGeometry(r, n, m, 0, 6.2832, 0, w).rotateX(PI / 2);
// Gebogenes Rohr durch Punkte, sparsam: n Stücke, k Seiten
export const rohrform = (p, d, n = 8, k = 4) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q => q.isVector3 ? q : V(...q))), n, d, k);
// Stange von a nach b, am Ende mit Halbmesser r2
export const stab = (a, b, r, f, n = 5, r2 = r) => { const d = V(...b).sub(V(...a)); return t(offen(r2, r, d.length(), n).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())), f, a.map((x, i) => (x + b[i]) / 2)); };
// Augenpaar mit Blick nach +z, hoch: wie weit es nach oben schaut
export const augen = (x, y, w, r, hoch = 0.3, n = 8) => [-1, 1].flatMap(q => [t(kappe(r, 1.45, n, 2), 0x15161d, [q * x, y, w], [-hoch, q * 0.15, 0]), t(kappe(r * 1.07, 0.7, n, 1), AUGE, [q * x, y, w], [-hoch - 0.08, -q * 0.12, 0])]);
// Teile eines Baus gemeinsam versetzen, drehen und verkleinern. Alles Bewegliche darin hängt an einem gemeinsamen Drehpunkt
export const versetzt = (b, ort, dreh, gross, bau) => {
  const l = [], fest = k => (...x) => b[k](bewege(x.flat(9).filter(Boolean), ort, dreh, gross));
  bau({ matt: fest('matt'), glanz: fest('glanz'), licht: fest('licht'), glas: fest('glas'), schein: fest('schein'), dreht: (...x) => { l.push(x); }, kreist: (...x) => { b.kreist(...x); } });
  if (l.length) b.dreht(c => l.forEach(x => c.dreht(...x)), ort, o => { o.rotation.set(dreh[0], dreh[1], dreh[2]); o.scale.setScalar(gross); });
};
// Der Planet dreht sich zum Bauplatz hin, dabei liegt der Bau im Bild schräg am Hang. richte dreht seinen Grundriss so, dass seine Vorderseite (+z) zur Kamera
// zeigt (Winkel je Platz: node …/winkel.mjs, steht auch in bauten.js), und rückt ihn um [x, u] über die Planetenkugel von den Nachbarn weg
export const richte = (grad, bau, [x, u] = [0, 0]) => (b, s) => { neueSaat(31); const Q = () => new THREE.Quaternion(), q = Q().setFromAxisAngle(V(0, 1, 0), grad * PI / 180), o = V(x, 0, u).applyQuaternion(q), e = new THREE.Euler().setFromQuaternion(Q().setFromUnitVectors(V(0, 1, 0), V(o.x, 3, o.z).normalize()).multiply(q)); versetzt(b, [o.x, -(x * x + u * u) / 6, o.z], [e.x, e.y, e.z], 1, c => bau(c, s)); };
// Der Boden fällt nach außen ab, der Planet ist rund. huegel: gewölbte Fläche mit Rand, der im Boden steckt
export const hang = (x, w, hoch = 0.14) => hoch - (x * x + w * w) / 5.5;
export const huegel = (rx, rz, f, hoch = 0.14, cx = 0, cz = 0, n = 18) => { const g = new THREE.LatheGeometry([[1.07, 1], [1, 0], [0.55, 0], [0, 0]].map(q => new THREE.Vector2(...q)), n), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = cx + p.getX(i) * rx, w = cz + p.getZ(i) * rz; p.setXYZ(i, x, Math.max(-0.3, hang(x, w, hoch) - p.getY(i) * 0.25), w); } return t(g, f); };
// Ring auf dem gewölbten Boden, von r1 bis r2, farbe(Winkel). Mit von und bogen nur ein Stück: PI bis 2 PI ist die vordere Hälfte
export const band = (r1, r2, farbe, hoch = 0.16, n = 28, von = 0, bogen = 2 * PI) => { const g = new THREE.RingGeometry(r1, r2, n, 1, von, bogen).rotateX(-PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, hang(p.getX(i), p.getZ(i), hoch)); return t(g, typeof farbe === 'function' ? m => farbe(Math.atan2(m.z, m.x)) : farbe); };
// Figur auf den Boden stellen: ort [x, z], Blickrichtung, neig: im Bild nach oben lehnen, gross
export const stell = (teile, [x, w], dreh = 0, neig = 0, gross = 1, hoch = 0) => bewege(teile.flat(9), [x, hang(x, w) + hoch, w], [-neig, dreh, 0], gross);
// Was den Planeten umkreist, hängt neben dem Bauplatz (Bauwerk in planet.js): So weiß es, wo der Bau gerade steht
export const platz = o => o.parent?.children[0] ?? o;
// Lage eines Rings um den Planeten: achse als [Länge, Breite], oben ist die Richtung bei Winkel 0
export const ringlage = (achse, oben = [0, 1, 0]) => { const n = richtung(achse), u = V(...oben).addScaledVector(n, -n.dot(V(...oben))).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(u, V(0, 0, 0).crossVectors(n, u), n)); };
// Umlaufbahn, die vor dem Bau von links nach rechts vorbeizieht: vor ist der Winkel vom Bau zur Kamera hin. Gibt die Drehung einer Bahn, die in der
// Ebene x/y liegt: Winkel 0 ist die Stelle vor dem Bau, gefahren wird mit wachsendem Winkel. grad wie bei richte
export const bahnlage = (o, grad, vor = 0.28, steigt = 0) => o.userData.bahn ??= (() => { const p = platz(o).quaternion, a = grad * PI / 180, hoch = V(0, 1, 0).applyQuaternion(p), F = V(Math.sin(a), 0, Math.cos(a)).applyQuaternion(p), S = V(Math.cos(a), 0, -Math.sin(a)).applyQuaternion(p), u = hoch.multiplyScalar(Math.cos(vor)).addScaledVector(F, Math.sin(vor)), w = V(0, 0, 0).crossVectors(u, S), v = S.multiplyScalar(Math.cos(steigt)).addScaledVector(w, Math.sin(steigt)); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(u, v, V(0, 0, 0).crossVectors(u, v))); })();
// Fahrzeug (Nase nach +x, oben +y) fest auf eine solche Bahn setzen: Winkel, Halbmesser, seitlicher Versatz, Größe
export const aufBahn = (teile, a, r, seite = 0, gross = 1) => { const m = new THREE.Matrix4().makeBasis(V(-Math.sin(a), Math.cos(a), 0), V(Math.cos(a), Math.sin(a), 0), V(0, 0, -1)).scale(V(gross, gross, gross)).setPosition(Math.cos(a) * r, Math.sin(a) * r, seite); return teile.flat(9).map(g => g.clone().applyMatrix4(m)); };
const HOCHACHSE = V(0, 0, 1), DREHUNG = new THREE.Quaternion();
export const kreise = (o, lage, a) => o.quaternion.copy(lage).multiply(DREHUNG.setFromAxisAngle(HOCHACHSE, a));
// Was auf so einer Bahn über den Boden rollt oder läuft (Fuß bei x = 3,02), geht mit Berg und Tal auf und ab. Die Höhe kennt der Planet (Bauwerk in planet.js)
const UNTER = V(0, 0, 0);
export const bergauf = o => { UNTER.set(1, 0, 0).applyQuaternion(o.quaternion); o.position.copy(UNTER).multiplyScalar(o.parent?.userData.huegel?.(UNTER) ?? 0); };
// Polarlicht für den Stoff schein: ein gewellter Vorhang aus Licht, unten hell, oben dunkel. Lichtfinger: Strahl nach +x, der nach außen vergeht
export const vorhang = (breit, hoch, unten, oben, tief = 0.16, wellen = 2.2) => { const g = t(new THREE.PlaneGeometry(breit, hoch, 26, 5), 0xffffff, [0, hoch / 2, 0]), p = g.attributes.position, c = g.attributes.color, A = new THREE.Color(unten), B = new THREE.Color(oben), F = new THREE.Color(); for (let i = 0; i < p.count; i++) { const u = p.getX(i) / breit + 0.5, y = Math.min(1, Math.max(0, p.getY(i) / hoch)), k = (y < 0.05 ? 0.35 : (1 - y) ** 1.5) * Math.max(0, Math.sin(u * PI)) ** 0.6 * (0.62 + 0.38 * Math.sin(u * 43) * Math.sin(u * 19 + 1)); F.copy(A).lerp(B, y).multiplyScalar(k); c.setXYZ(i, F.r, F.g, F.b); p.setZ(i, Math.sin(u * 6.28 * wellen) * tief * (1 - 0.3 * y)); } return g; };
export const lichtfinger = (l, innen, aussen, f, n = 9) => { const g = t(offen(aussen, innen, l, n, 3), f, [0, l / 2, 0]), p = g.attributes.position, c = g.attributes.color; for (let i = 0; i < p.count; i++) { const k = Math.max(0, 1 - p.getY(i) / l) ** 1.4; c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); } return g.rotateZ(-PI / 2); };
// Leuchtender Hof um eine Kugel, für den Stoff schein: innen hell, nach außen dunkel. hoehe: wie schnell er vergeht
export const korona = (r, weit, f, hoehe = 2, n = 44, m = 6) => { const g = t(new THREE.RingGeometry(r, weit, n, m), f), p = g.attributes.position, c = g.attributes.color; for (let i = 0; i < p.count; i++) { const u = (Math.hypot(p.getX(i), p.getY(i)) - r) / (weit - r), a = Math.atan2(p.getY(i), p.getX(i)), k = Math.max(0, 1 - u) ** hoehe * (1 - 0.3 * u * (1 + Math.sin(a * 7) * Math.sin(a * 3 + 1))); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); } return g; };
// Buchstaben aus Balken, vier breit und sechs hoch, Mitte unten bei 0/0. Nur was gebraucht wird, ein Test achtet darauf, dass keiner fehlt
export const BALKEN = { K: [[0, 0, 0, 6], [0, 3, 3, 6], [0, 3, 3, 0]], I: [[0, 0, 0, 6]], L: [[0, 6, 0, 0], [0, 0, 3, 0]], N: [[0, 0, 0, 6], [0, 6, 3, 0], [3, 0, 3, 6]], O: [[0, 0, 0, 6], [0, 6, 3, 6], [3, 6, 3, 0], [3, 0, 0, 0]], Z: [[0, 6, 3, 6], [3, 6, 0, 0], [0, 0, 3, 0]], T: [[0, 6, 3, 6], [1.5, 0, 1.5, 6]], A: [[0, 0, 1.5, 6], [1.5, 6, 3, 0], [0.7, 2.4, 2.3, 2.4]], X: [[0, 0, 3, 6], [0, 6, 3, 0]], H: [[0, 0, 0, 6], [3, 0, 3, 6], [0, 3, 3, 3]], E: [[3, 6, 0, 6], [0, 6, 0, 0], [0, 0, 3, 0], [0, 3, 2.3, 3]] }, WEITE = { I: 0 };
export const wort = (text, hoch, farbe, dick = 0.18, tief = 0.05) => { const e = hoch / 6, l = []; let x = 0; for (const c of text) { for (const [a, y, a2, y2] of BALKEN[c] ?? []) { const dx = (a2 - a) * e, dy = (y2 - y) * e, q = Math.hypot(dx, dy); l.push(t(new THREE.BoxGeometry(q + dick * hoch, dick * hoch, tief), farbe, [x + (a + a2) / 2 * e, (y + y2) / 2 * e, 0], [0, 0, Math.atan2(dy, dx)])); } x += ((WEITE[c] ?? 3) + 1.9) * e; } return bewege(l, [-(x - 1.9 * e) / 2, 0, 0]); };
// Der Name einer Person als flache Schrift nach +z, Mitte bei 0, höchstens breit und hoch. farbe(y): von -0,5 (unten) bis 0,5 (oben). rand: dunkler Umriss. Nur im Browser. Gibt je Buchstabe { x, teile }
// Leerzeichen und unsichtbare Zeichen fehlen in der Liste. Ist vom ganzen Namen nichts zu sehen (manche heißen so), steht DANKE da
export const buchstaben = (wort, { breit = 2, hoch = 0.5, farbe = y => y > 0.1 ? 0xffffff : 0xffe14d, rand = 0x24155e, dick = 0.09 } = {}) => {
  const fein = 9, malt = w => punkteAus(w, fein).filter(x => x.punkte.length), da = malt(wort), P = (da.length ? da : malt('DANKE')).map(x => ({ ...x, mitte: x.mitte * 1.1 })), weit = Math.max(...P.map(x => x.mitte + 0.4)) - Math.min(...P.map(x => x.mitte - 0.4)), H = Math.min(hoch, breit / weit), je = fein / 115;
  const streifen = l => { const s = []; for (const [x, y] of l) { const a = s.at(-1); if (a && a[2] === y && x - a[1] < je * 1.5) a[1] = x; else s.push([x, x, y]); } return s; }, platte = ([a, b, y], r, w, f) => t(new THREE.PlaneGeometry((b - a + je) * H + r * 2, je * H * 1.06 + r * 2), f, [(a + b) / 2 * H, y * H, w]);
  return P.map(({ mitte, punkte }) => ({ x: mitte * H, teile: streifen(punkte).flatMap(x => [...(rand === null ? [] : [platte(x, dick * H, -0.02 * H - 0.004, rand)]), platte(x, 0, 0, farbe(x[2]))]) })); };
export const namenszug = (wort, o) => buchstaben(wort, o).flatMap(({ x, teile }) => bewege(teile, [x, 0, 0]));
// ---------- Für Bauten außerhalb des Planeten (ab Zeitalter 8) ----------
// Anteil einer Runde von 0 bis 1. ab: Stand, wenn die Kamera ankommt
export const runde = (T, dauer, ab = 0) => { const u = ((T - AN) / dauer + ab) % 1; return u < 0 ? u + 1 : u; };
// ringlauf dreht etwas in der Ebene des Rings um den Planeten, Winkel 90 Grad ist vorne
const NEIG = new THREE.Quaternion().setFromEuler(new THREE.Euler(...RINGNEIG)), SENKRECHT = V(0, 1, 0);
// ---------- Terrassen ----------
// Der Planet dreht sich zum Bauplatz hin, dabei liegt der Boden dort im Bild schräg wie ein steiler Hang, und was gerade herauswächst, liegt auf der Seite.
// Darum steht jeder dieser Bauten auf einer Terrasse aus dunklem Kristall mit Goldrand, die sich um grad im Bild nach oben neigt. bild: wohin im Bild oben ist, in den Achsen des
// Baus (nach richte). Auf der Terrasse ist x im Bild rechts, y oben, z zur Kamera hin, sie schaut rund 24 Grad von oben
export const hanglage = (bild, grad) => { const g = V(bild[0], 0, bild[2]).normalize(), a = grad * PI / 180, Y = V(0, Math.cos(a), 0).addScaledVector(g, Math.sin(a)), K = V(-0.05, 0.71, 0.71), Z = K.addScaledVector(Y, -K.dot(Y)).normalize(), X = V(0, 0, 0).crossVectors(Y, Z), e = new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); return { X, Y, Z, dreh: [e.x, e.y, e.z] }; };
// Ein Punkt in den Achsen des Baus, umgerechnet auf die Terrasse L mit der Mitte M
export const rein = (L, M, [x, y, w]) => { const p = V(x - M[0], y - M[1], w - M[2]); return [p.dot(L.X), p.dot(L.Y), p.dot(L.Z)]; };
export const terrasse = (b, L, { r, mitte = [0, 0.4, 0], n = 9, boden, fels = 0x3f35a0, rand = 0xffc21f }, bau) => {
  const M = V(...mitte), ring = (i, q, u) => { const a = i / n * 2 * PI, k = u ? 1 + (los(i % n + 3) - 0.5) * 0.24 * (u < 1 ? 1.6 : 1) : 1, p = M.clone().addScaledVector(L.X, Math.sin(a) * r * q * k).addScaledVector(L.Z, Math.cos(a) * r * q * k); p.y = misch(p.y, -0.24, u); return p.toArray(); };
  const naht = (q, u, q2, u2) => reihe(n, i => [[ring(i, q, u), ring(i + 1, q, u), ring(i, q2, u2)], [ring(i + 1, q, u), ring(i + 1, q2, u2), ring(i, q2, u2)]]);
  b.matt(t(Dreiecke([...naht(1, 0, 0.94, 0.45), ...naht(0.94, 0.45, 0.74, 1)]), fels, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0.12));
  versetzt(b, mitte, L.dreh, 1, c => { c.glanz(t(Rohr(r * 1.05, r * 1.02, 0.08, n), rand, [0, -0.04, 0])); c.matt(t(Rohr(r * 0.93, r * 0.93, 0.03, n), boden, [0, 0.005, 0])); bau(c); });
};

// ---------- Kleine Formen und Bewegungen, die viele Bauten brauchen (ab Zeitalter 15) ----------
export const VOLL = 2 * PI, LIEGT = [PI / 2, 0, 0], torus = (r, d, n = 16, m = 4, bogen = VOLL) => new THREE.TorusGeometry(r, d, m, n, bogen), okta = r => new THREE.OctahedronGeometry(r);
// Sekunden, seit die Kamera da ist, und Hüpfen von 0 bis 1
export const takt = T => T - AN, huepf = (T, v, ab = 0) => Math.abs(Math.sin(takt(T) * v + ab));
// Wolken, die aufsteigen und dabei größer werden: n Stück, form(c, i) malt eine
export const qualm = (b, x, y, w, n, form, { hoch = 0.9, dauer = 3.4, seit = 0.12, ab = 0 } = {}) => { for (let i = 0; i < n; i++) b.dreht(c => form(c, i), [x, y, w], (o, T) => { const u = runde(T, dauer, i / n + ab); o.position.set(x + Math.sin(u * 6 + i * 2 + ab * 9) * seit * u, y + u * hoch, w); o.scale.setScalar(Math.max(0.001, Math.sin(Math.min(1, u * 1.12) * PI) ** 0.7) * (0.55 + u * 0.75)); }); };
export const wolke = g => c => c.matt(t(ball(g, 7, 4), 0xffffff)), puff = g => c => c.matt(t(ball(g, 7, 5), 0xffffff), t(ball(g * 0.72, 6, 4), 0xeef2ff, [g * 0.72, -g * 0.12, g * 0.1]), t(ball(g * 0.62, 6, 4), 0xffffff, [-g * 0.68, -g * 0.1, 0]));
// Untere Hälfte einer Scheibe, zum Beispiel ein lachender Mund. d: Tiefe
export const halbrund = (r, d, n = 12) => { const s = new THREE.Shape(); for (let i = 0; i <= n; i++) { const a = PI + i / n * PI; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } return d ? new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }) : new THREE.ShapeGeometry(s); };
// Farbe zwischen a und b
export const tint = (a, b, u) => new THREE.Color(a).lerp(new THREE.Color(b), u).getHex();

export const ringlauf = (o, a) => { o.position.set(0, 0, 0); o.quaternion.copy(NEIG).multiply(DREHUNG.setFromAxisAngle(SENKRECHT, a)); };
