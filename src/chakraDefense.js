import {suppressedOutput} from './sealing.js';
import {effectiveValue} from './medicalMath.js';
// Working conversion of Guard/Barrier WSS, explicitly documented in v101.
export const chakraGuardValue=a=>Math.round(suppressedOutput(a)*18*(1+(.4*effectiveValue(a.stats?.Vitality)+.35*effectiveValue(a.stats?.Resolve)+.25*effectiveValue(a.stats?.Control))/100));
export function absorbChakraGuard(target,damage,logs=[]){
 const guard=target.conditions?.['chakra-guard'];if(damage<=0||!(guard?.remaining>0))return damage;
 const absorbed=Math.min(damage,Math.max(0,Number(guard.integrity||0)));target.conditions={...target.conditions};delete target.conditions['chakra-guard'];
 logs.push(`${target.name}'s Chakra Guard absorbs ${absorbed} damage and is consumed.`);return damage-absorbed;
}
export const CHAKRA_GUARD={id:'chakra-guard',sourceId:'NIN-012',label:'Chakra Guard',category:'Ninjutsu',type:'Ninjutsu',menu:'Fight',tab:'Ninjutsu',branch:'General Ninjutsu',rank:'C',tp:2,cost:9,handSigns:0,cooldown:2,targetType:'self',targetLabel:'Self · next qualifying direct hit',basePower:0,accuracyBase:100,formula:'support',pose:'guard',tags:['Ninjutsu','Defensive'],effect:'chakra-guard',combatUsable:true,minimumDiscipline:35,requiredEquipment:[],duration:'One hit, expires at next own-turn start',prerequisiteText:'Ninjutsu 35; basic chakra control',description:'Arm a one-hit chakra defense until your next turn. Reduce the first positive direct damage packet by the displayed Guard value, with spill-through. Damage over time does not consume it. Uses the main action; does not grant a bonus reaction turn.'};

