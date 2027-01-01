// Reiseziele ab Zeitalter 8: je Zeitalter eine Datei in ziele/ mit den Welten, Fundstücken und Denkmälern seiner beiden Ziele.
// Reihenfolge überall wie in daten/inhalte.json, denn fundeVon in funde.js zählt danach. Fertige Ziele stehen auch in REISEWELTEN (dienst/regie/reihe.mjs)
import * as z08 from './ziele/ziele08.js';
import * as z09 from './ziele/ziele09.js';
import * as z10 from './ziele/ziele10.js';
import * as z11 from './ziele/ziele11.js';
import * as z12 from './ziele/ziele12.js';
import * as z13 from './ziele/ziele13.js';
import * as z14 from './ziele/ziele14.js';
import * as z15 from './ziele/ziele15.js';
import * as z16 from './ziele/ziele16.js';
import * as z17 from './ziele/ziele17.js';
import * as z18 from './ziele/ziele18.js';
import * as z19 from './ziele/ziele19.js';
import * as z20 from './ziele/ziele20.js';
// Geheime Planeten, die alle zusammen mit dem Riesenfernrohr entdecken
import * as g1 from './ziele/katzen.js';
import * as g2 from './ziele/fruehstueck.js';
import * as g3 from './ziele/badewanne.js';
const alle = [z08, z09, z10, z11, z12, z13, z14, z15, z16, z17, z18, z19, z20, g1, g2, g3], sammle = art => Object.assign({}, ...alle.map(z => z[art]));
export const WELTEN08 = sammle('WELTEN'), FUNDE08 = sammle('FUNDE'), DENKMAL08 = sammle('DENKMAELER');
