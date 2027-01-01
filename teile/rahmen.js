// Die zehn Rahmen für NAMENSSCHILD. Das Aussehen steht in anzeige.css (.r1 bis .r10), hier nur, was am Rahmen hängt. Ansehen: node test/rahmen_ansehen.mjs
// Alles fest eingebaut, hier kommt nie ein Name von Zuschauern hinein
const svg = (art, breit, hoch, innen) => `<svg class="z ${art}" viewBox="0 0 ${breit} ${hoch}">${innen}</svg>`;
const BLUETE = '<g fill="currentColor" stroke="#0002" stroke-width=".8"><circle cx="12" cy="5.4" r="4.7"/><circle cx="18.3" cy="10" r="4.7"/><circle cx="15.9" cy="17.4" r="4.7"/><circle cx="8.1" cy="17.4" r="4.7"/><circle cx="5.7" cy="10" r="4.7"/></g><circle cx="12" cy="12" r="4" fill="#ffd23f" stroke="#c98a12" stroke-width=".8"/>';
const KRONE = '<path d="M4 31 1 8l14 9L25 1l10 16 14-9-3 23Z" fill="#ffc928" stroke="#a86a08" stroke-width="2" stroke-linejoin="round"/><path d="M5 26h40l-.7 5H5.7Z" fill="#f09a1c"/><circle cx="25" cy="20" r="3.8" fill="#ff4f7a"/><circle cx="13" cy="22" r="2.7" fill="#3fc8ff"/><circle cx="37" cy="22" r="2.7" fill="#3fc8ff"/><circle cx="25" cy="2.8" r="2.6" fill="#fff3a8"/>';
const FLUEGEL = '<g stroke-linejoin="round" stroke-width="2"><path d="M3 47C8 18 34 3 73 3c-4 9-9 13-16 16 6 0 9 1 11 3-5 9-13 12-21 13 5 1 7 3 8 5-6 7-14 9-22 8 3 2 4 4 4 6C24 60 6 58 3 47Z" fill="var(--f1)" stroke="var(--f3)"/><path d="M12 44c6-15 19-25 37-31M18 48c8-9 18-14 32-18M25 51c6-4 13-7 21-8" fill="none" stroke="var(--f2)" stroke-linecap="round"/></g>';
const ZACKEN = '<path d="M7 40 2 20 10 8l8 12-3 20Z" fill="#7fe9ff"/><path d="M10 8l8 12-3 20h-5Z" fill="#38b6ee"/><path d="M17 40 16 14 24 0l9 14-3 26Z" fill="#c9a6ff"/><path d="M24 0l9 14-3 26h-7Z" fill="#8a5cf0"/><path d="M30 40l3-15 7-7 6 9-5 13Z" fill="#ffb8f0"/><path d="M40 18l6 9-5 13h-4Z" fill="#ff6ac0"/>';
const FUNKELN = '<path d="M12 0c1 8 4 11 12 12-8 1-11 4-12 12-1-8-4-11-12-12 8-1 11-4 12-12Z" fill="currentColor"/>';
const oft = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
export function zier(r) {
  if (!(r > 0)) return ''; let h = '<i class="ring"></i>';
  if (r === 2) h += oft(6, i => svg('blume b' + i, 24, 24, BLUETE)); if (r === 4) h += '<i class="lampen"></i>';
  if (r >= 8) h += svg('fluegel links', 76, 62, FLUEGEL) + svg('fluegel rechts', 76, 62, FLUEGEL);
  if (r === 9) h += oft(4, i => svg('zacken k' + i, 48, 40, ZACKEN)); if (r === 10) h += oft(7, i => svg('funkeln s' + i, 24, 24, FUNKELN));
  if (r >= 6) h += svg('krone', 50, 33, KRONE); return h;
}
// So weit ragt der Schmuck links und rechts über das Schild hinaus. schmal: ohne die Flügel (anzeige.css, .ns.schmal)
export const ueberstand = (r, schmal = false) => r >= 8 && !schmal ? 58 : r > 0 ? 10 : 0;
