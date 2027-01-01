// Die zehn Rahmen für NAMENSSCHILD. Das Aussehen steht in anzeige.css (.r1 bis .r10), hier nur, was am Rahmen hängt. Ansehen: node test/rahmen_ansehen.mjs
// Alles fest eingebaut, hier kommt nie ein Name von Zuschauern hinein
const svg = (art, breit, hoch, innen) => `<svg class="z ${art}" viewBox="0 0 ${breit} ${hoch}">${innen}</svg>`;
const BLUETE = '<path d="M12 1c3 3 3.6 6 2 9 3-2 6-1 9 2-3 3-6 4-9 2 2 3 1 6-2 9-3-3-4-6-2-9-3 2-6 1-9-2 3-3 6-4 9-2-2-3-1-6 2-9Z" fill="currentColor" stroke="#0007" stroke-width="1"/><circle cx="12" cy="12" r="2.4" fill="#3a2410"/>';
const KRONE = '<path d="M5 31 1 7l13 12L25 1l11 18L49 7l-4 24Z" fill="#d9a04a"/><path d="M25 1l11 18L49 7l-4 24H25Z" fill="#a06a22"/><path d="M25 1 14 19l11 5Z" fill="#ffe2a8"/><path d="M5 27h40l-.7 4H5.7Z" fill="#5e3b14"/>';
const FLUEGEL = '<path d="M2 46 20 22 75 4 58 19Z" fill="var(--f1)"/><path d="M2 46 58 19 52 31Z" fill="var(--f2)"/><path d="M6 50 24 38l43-14-15 14Z" fill="var(--f1)"/><path d="M6 50l46-12-6 10Z" fill="var(--f2)"/><path d="M12 55l14-8 31-7-14 11Z" fill="var(--f1)"/><path d="M12 55l31-4-7 6Z" fill="var(--f3)"/>';
const ZACKEN = '<path d="M7 40 2 20 10 8l8 12-3 20Z" fill="#a5e6fa"/><path d="M10 8l8 12-3 20h-5Z" fill="#3f9ec0"/><path d="M17 40 16 14 24 0l9 14-3 26Z" fill="#dff6fc"/><path d="M24 0l9 14-3 26h-7Z" fill="#2f7f9f"/><path d="M30 40l3-15 7-7 6 9-5 13Z" fill="#8fd0e4"/><path d="M40 18l6 9-5 13h-4Z" fill="#1c5a78"/>';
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
