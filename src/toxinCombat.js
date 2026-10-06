import {applyCondition,removeCondition} from './combatConditions.js';
import {medicalEffectChance} from './medicalMath.js';
import {visibleTo} from './advancedGenjutsu.js';
import {chosenToxinCarrier,poisonSuppressed,toxinCarriers} from './toxinState.js';
export function toxinTargetValid(actor,target,action){
 if(!actor||actor.hp<=0||!target||target.hp<=0)return false;
 if(action.effect==='toxin-assess')return visibleTo(actor,target);
 if(action.effect==='toxin-coat')return actor.id===target.id&&(action.committedCarrier?toxinCarriers(actor).includes(action.committedCarrier):!!chosenToxinCarrier(actor));
 if(actor.side!==target.side||(actor.formationBand||'Front')!==(target.formationBand||'Front'))return false;
 if(action.effect==='toxin-suppress')return target.conditions?.poison?.remaining>0&&!(target.conditions?.['toxin-suppression']?.remaining>0);
 return action.effect==='toxin-antidote';
}
export function prepareCoating(actor,action){return {...actor,toxinCoating:{...action.toxin,carrier:action.committedCarrier||chosenToxinCarrier(actor),remaining:2,sourceAction:action.id,armedAt:Number(actor.conditionTurn||0)}};}
export function deliverCoating(target,actor,coating,roll=Math.random()){
 if(target.hp<=0||roll*100>=medicalEffectChance(actor,target,coating.chance))return target;
 return applyCondition(target,'poison','toxin',{turns:3,tier:coating.tier,tickDamage:coating.damage,...(coating.rider?{rider:{...coating.rider,remaining:2}}:{})});
}
export function assessToxin(target,actor){
 const p=target.conditions?.poison,active=p?.remaining>0;
 const snapshot={targetId:target.id,observedTurn:Number(target.conditionTurn||0),tier:active?(p.tier||'ordinary / unspecified'):null,remainingTicks:active?p.remaining:0,riders:active&&p.rider?.remaining>0?[{...p.rider}]:[],suppressed:poisonSuppressed(target)};
 return {...target,toxinAssessments:{...target.toxinAssessments,[actor.side]:snapshot}};
}
export function antitoxinTreatment(target){
 let next=target.conditions?.poison?.antidoteResistant?target:removeCondition(target,'poison');
 return applyCondition(next,'antitoxin','medical',{turns:2});
}
