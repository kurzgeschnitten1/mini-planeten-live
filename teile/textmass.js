// Wie breit wird ein Text auf der Seite (Bildpunkte bei 1080 Breite)? Gemessen mit derselben Schrift wie in anzeige.css, bevor es das Schild gibt.
// Namen können aus Emojis oder lauter W bestehen, dann sind sie doppelt so breit wie gewöhnliche. Darum wird gemessen und nicht gezählt
import { ueberstand } from './rahmen.js';
let stift = null; const merk = new Map();
export function textbreite(text, groesse, dicke = 900) { const k = `${dicke}|${groesse}|${text}`; let b = merk.get(k); if (b === undefined) { stift ??= document.createElement('canvas').getContext('2d'); stift.font = `${dicke} ${groesse}px "Segoe UI", Arial, sans-serif`; b = stift.measureText(String(text)).width; if (merk.size > 600) merk.clear(); merk.set(k, b); } return b; }
// Name bei einem gemeinsamen Ereignis (anzeige.css, .ns.mit)
export const namensbreite = (name, vip = false) => 36 + (vip ? 32 : 0) + Math.min(290, textbreite(name, 32));
// Schild an einer Rakete auf Reisen (.ns.g3.flug), mit allem, was am Rahmen seitlich übersteht
export const flugbreite = ({ name, tat = '', stufe = 1, vip = false, rahmen = 0, schmal = false }) => 5 + Math.max(56, 18 + textbreite(stufe, 30)) + 11 + (vip ? 38 : 0) + Math.min(420, Math.max(textbreite(name, 34), textbreite(tat, 27, 700))) + 22 + 2 * ueberstand(Math.min(10, rahmen), schmal);
