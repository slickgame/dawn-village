import {sealingPower} from './sealing.js';
import {distanceAccuracyPenalty} from './illusionStats.js';
import {toxinRiderPower} from './toxinState.js';
import {disguisePenalty} from './transformation.js';
import {hasCondition,removeCondition,isOffensiveAction} from './combatConditions.js';
import {isAreaAttack} from './academyDefenses.js';
import {injuryPenalty} from './medicalSupport.js';
export const BEGINNER_ILLUSIONS=new Set(['false-sound','distracting-image','minor-veil','heavy-sleeves','swaying-floor','dread-reflection',
 'shattered-focus','false-footing','phantom-double','distant-voice','looping-corridor','fear-echo']);
export const isBeginnerIllusion=action=>BEGINNER_ILLUSIONS.has(action?.id);
export const exposurePenalty=(target,action)=>isBeginnerIllusion(action)?Math.min(3,Math.max(0,Number(target?.illusionExposure?.[action.id]||0)))*10:0;
export function recordIllusionExposure(target,action){
 if(!isBeginnerIllusion(action))return target;
 return {...target,illusionExposure:{...target.illusionExposure,[action.id]:Math.min(3,Number(target.illusionExposure?.[action.id]||0)+1)}};
}
export function targetedVeilApplies(actor,target,action){
 return hasCondition(actor,'veiled-target')&&actor.conditions['veiled-target'].casterId===target?.id&&!isAreaAttack(action)&&isOffensiveAction(action);
}
export function accuracyPenalty(actor,target,action){
 return Math.max(hasCondition(actor,'flash-accuracy-down')?15:0,sealingPower(actor,'accuracy-down'),distanceAccuracyPenalty(actor,action),toxinRiderPower(actor,'accuracy-down'),disguisePenalty(actor,target,action),injuryPenalty(actor,'accuracy-down',15),targetedVeilApplies(actor,target,action)?Number(actor.conditions['veiled-target'].power??20):0,actor.herbalIrritant?20:0);
}
export function consumeVeilAttempt(actor,target,action){return targetedVeilApplies(actor,target,action)?removeCondition(actor,'veiled-target'):actor;}
export function illusionOptions(actor,action){return {...action.debuff?.options,strength:Number(actor.stats?.Control||50)+Number(actor.disciplines?.Genjutsu||0)*.3,...(action.id==='minor-veil'?{casterId:actor.id,casterName:actor.name}:{})};}
export function illusionRead(target,action,chance){
 const role={'false-sound':'Hearing; aim −15, 2 turns.','distracting-image':'Sight; next physical hit, 1 turn.','minor-veil':'Sight; caster only, 2 turns.'}[action.id];
 if(role)return `${role} After delivery: ${chance}%. Exposure −${exposurePenalty(target,action)}. Release cures.`;
 return `No direct damage. ${chance}% effect chance after a successful delivery, resisted by Resolve and Perception. Repeat exposure: −${exposurePenalty(target,action)} percentage points (up to −30). Genjutsu Release can remove this illusion.`;
}


