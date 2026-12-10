import {sealingPower} from './sealing.js';
export const chainSlowed=t=>!!(t?.conditions?.slow?.remaining>0||t?.conditions?.['caltrop-slow']?.remaining>0||sealingPower(t,'slow')>0);
export function chainStage(m,index){
 if(!m?.chainSequence)return m;
 const lock=m.chainSequence==='lock',bonus=!lock||m.sequenceWasSlowed,power=index?(lock?22:18):(lock?8:6);
 return {...m,basePower:power*2,powerPerHit:power,accuracyBase:index?(lock?86:88):(lock?80:82),chainSlowChance:index?0:100,chainSlowPower:lock?.3:.2,chainSlowTurns:lock?2:1,landedDelay:!index&&lock?20:0,woundBleed:index&&bonus?(lock?65:50):0,finalDamageBonus:index&&bonus?.15:0};
}
