import {sealE as E} from './sealing.js';
import {shurikenScore} from './shurikenTechniques.js';
// Source locks attributes and 50/50 proficiency. Coefficients use the existing
// canonical weapon/copy bridge; they remain working calibration values.
export const fanWindPower=(actor,move)=>move.basePower*(1+E(actor.stats?.Control)/100)*(1+.004*(E(actor.disciplines?.Ninjutsu)+E(shurikenScore(actor,'War Fan')))/2);
