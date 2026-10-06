import {visibleTo} from './advancedGenjutsu.js';
import {formationBandOf} from './formation.js';
import {elementalTargetReason} from './elementalInteractions.js';

export const isBandAttack=action=>action?.bandTargets===true;
export function bandTargetEligible(actor,action,target,band=null){
 return !!(actor&&target&&target.hp>0&&(action.friendlyBand?target.side===actor.side&&formationBandOf(target)===formationBandOf(actor):target.side!==actor.side)&&visibleTo(actor,target)&&!elementalTargetReason(target,action)&&(!band||formationBandOf(target)===band));
}
export function bandChoices(state,actor,action,preferredId=null){
 const saved=actor?.bandTargetSelections?.[action?.id];
 if(Array.isArray(saved))return saved;
 const target=state?.combatants?.find(a=>a.id===preferredId&&bandTargetEligible(actor,action,a))||state?.combatants?.find(a=>bandTargetEligible(actor,action,a));
 return target?[target.id]:[];
}
export function validBandTargets(state,actor,action,ids=bandChoices(state,actor,action)){
 if(!isBandAttack(action)||!Array.isArray(ids)||ids.length<1||ids.length>3||new Set(ids).size!==ids.length)return false;
 const first=state.combatants.find(a=>a.id===ids[0]);
 return !!first&&ids.every(id=>bandTargetEligible(actor,action,state.combatants.find(a=>a.id===id),formationBandOf(first)));
}
export function chooseBandTargets(state,actorId,action,ids){
 const actor=state?.combatants?.find(a=>a.id===actorId);
 if(!actor||actor.hp<=0||actor.casting||actor.side!=='ally'||state.winner||state.order[state.turnIndex]!==actorId||!Array.isArray(ids)||(ids.length&&!validBandTargets(state,actor,action,ids)))return state;
 return {...state,combatants:state.combatants.map(a=>a.id===actorId?{...a,bandTargetSelections:{...a.bandTargetSelections,[action.id]:[...ids]}}:a)};
}
export function commitBandTargets(state,actor,action,preferredId){
 const ids=bandChoices(state,actor,action,preferredId);
 return validBandTargets(state,actor,action,ids)?{...action,committedTargetIds:[...ids],...(action.friendlyBand?{materialCount:ids.length}:{}),committedBand:formationBandOf(state.combatants.find(a=>a.id===ids[0]))}:null;
}
export function remainingBandTargets(state,actor,action){
 return (action.committedTargetIds||[]).filter(id=>bandTargetEligible(actor,action,state.combatants.find(a=>a.id===id),action.committedBand));
}
