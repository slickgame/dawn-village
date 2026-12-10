import {sealE as E} from './sealing.js';
import {shurikenScore} from './shurikenTechniques.js';
// Source weights are locked; coefficients reuse the working canonical bridge.
export const chakraBladePower=(a,m)=>m.powerPerHit*Number(m.hitCount||1)*(1+(.7*E(a.stats?.Strength)+.3*E(a.stats?.Control))/100)*(1+.004*E(m.weaponFamiliarity??shurikenScore(a,'Chakra Blades')));
