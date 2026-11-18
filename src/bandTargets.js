import {purifiable,supportPlan} from './summonSupport.js';
import {colonyEligible} from './colonySlug.js';
import {puppetSupportEligible} from './puppetEffects.js';
import {visibleTo} from './advancedGenjutsu.js';
import {formationBandOf,frontmostOccupiedBand} from './formation.js';
import {elementalTargetReason} from './elementalInteractions.js';
import {shockwaveReach} from './canonicalGeneralNinjutsu.js';

const bandIndex=a=>['Front','Mid','Back'].indexOf(formationBandOf(a));
export const adjacentChainLink=(a,b)=>!!a&&!!b&&Math.abs(bandIndex(a)-bandIndex(b))<=1;
export function bandPairChoice(actor,action){const pair=actor?.bandPairSelections?.[action?.id];return pair==='Mid+Back'?['Mid','Back']:['Front','Mid'];}
export const isBandAttack=action=>action?.bandTargets===true;
export function bandTargetEligible(actor,action,target,band=null){
 if(action.canonicalGenjutsu&&target?.kind==='puppet')return false;
 if(action.chakraShockwave&&!shockwaveReach(actor,target))return false;
 return !!(actor&&target&&(target.hp>0||action.allowIncapacitatedSupport&&target.hp===0)&&(!action.commandSupport||supportPlan(actor,target,action))&&(!action.colonySupport||colonyEligible(actor,target,action)&&(action.effect!=='summon-purify'||purifiable(target,action.purifyMaxTier||2)))&&(!action.puppetFriendlyBand||puppetSupportEligible(actor,target))&&(action.friendlyBand?target.side===actor.side&&(action.puppetFriendlyBand||action.anyFriendlyBand||formationBandOf(target)===formationBandOf(actor)):target.side!==actor.side)&&visibleTo(actor,target)&&!elementalTargetReason(target,action)&&(!band||formationBandOf(target)===band));
}
export const frontmostBandEligible=(state,action,target)=>!action?.frontmostBandOnly||!!target&&formationBandOf(target)===frontmostOccupiedBand(state,target.side);
export function bandChoices(state,actor,action,preferredId=null){
 if(action?.chakraShockwave)return state?.combatants?.filter(a=>bandTargetEligible(actor,action,a)).map(a=>a.id)||[];
 const saved=actor?.bandTargetSelections?.[action?.id];
 if(Array.isArray(saved))return saved;
 const requested=state?.combatants?.find(a=>a.id===preferredId&&bandTargetEligible(actor,action,a)&&frontmostBandEligible(state,action,a));
 const target=requested||(action?.phoenixVolley&&preferredId!=null?null:state?.combatants?.find(a=>bandTargetEligible(actor,action,a)&&frontmostBandEligible(state,action,a)));
 return target?[target.id]:[];
}
export function validBandTargets(state,actor,action,ids=bandChoices(state,actor,action)){
 if(action?.chakraShockwave){
  const targets=bandChoices(state,actor,action);
  return Array.isArray(ids)&&ids.length>0&&targets.length===ids.length&&targets.every(id=>ids.includes(id));
 }
 if(!isBandAttack(action)||!Array.isArray(ids)||ids.length<1||ids.length>Number(action.maxTargets||3)||new Set(ids).size!==ids.length)return false;
 if(action.frontmostBandOnly&&!ids.every(id=>frontmostBandEligible(state,action,state.combatants.find(a=>a.id===id))))return false;
 if(action.maxTargetBands)return new Set(ids.map(id=>formationBandOf(state.combatants.find(a=>a.id===id)))).size<=action.maxTargetBands&&ids.every(id=>bandTargetEligible(actor,action,state.combatants.find(a=>a.id===id)));
 if(action.anyEnemyBand)return ids.every(id=>bandTargetEligible(actor,action,state.combatants.find(a=>a.id===id)));
 if(action.chainTargets)return ids.every((id,i)=>{const target=state.combatants.find(a=>a.id===id);return bandTargetEligible(actor,action,target)&&(!i||adjacentChainLink(state.combatants.find(a=>a.id===ids[i-1]),target));});
 if(action.adjacentBands)return ids.every(id=>{const t=state.combatants.find(a=>a.id===id);return bandTargetEligible(actor,action,t)&&bandPairChoice(actor,action).includes(formationBandOf(t));});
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
 return validBandTargets(state,actor,action,ids)?{...action,committedTargetIds:[...ids],...(action.maxTargetBands?{committedBands:[...new Set(ids.map(id=>formationBandOf(state.combatants.find(a=>a.id===id))))]}:{}),...(action.adjacentBands?{committedBands:bandPairChoice(actor,action)}:{}),...(action.friendlyBand&&action.material?{materialCount:ids.length}:{}),committedBand:formationBandOf(state.combatants.find(a=>a.id===ids[0]))}:null;
}
export function remainingBandTargets(state,actor,action){
 if(action.chakraShockwave)return bandChoices(state,actor,action);
 if(action.colonySupport||action.commandSupport)return (action.committedTargetIds||[]).filter(id=>bandTargetEligible(actor,action,state.combatants.find(a=>a.id===id)));
 if(action.maxTargetBands)return (action.committedTargetIds||[]).filter(id=>{const t=state.combatants.find(a=>a.id===id);return bandTargetEligible(actor,action,t)&&action.committedBands?.includes(formationBandOf(t));});
 if(action.anyEnemyBand)return (action.committedTargetIds||[]).filter(id=>bandTargetEligible(actor,action,state.combatants.find(a=>a.id===id)));
 if(action.chainTargets){const ids=[];for(const id of action.committedTargetIds||[]){const target=state.combatants.find(a=>a.id===id),previous=state.combatants.find(a=>a.id===ids.at(-1));if(!bandTargetEligible(actor,action,target)||previous&&!adjacentChainLink(previous,target))break;ids.push(id);}return ids;}

 if(action.adjacentBands)return (action.committedTargetIds||[]).filter(id=>{const t=state.combatants.find(a=>a.id===id);return bandTargetEligible(actor,action,t)&&action.committedBands?.includes(formationBandOf(t));});
 return (action.committedTargetIds||[]).filter(id=>bandTargetEligible(actor,action,state.combatants.find(a=>a.id===id),action.committedBand)&&frontmostBandEligible(state,action,state.combatants.find(a=>a.id===id)));
}

// Snapshot conductivity before Lightning consumes Wet. Preview and execution share this rule.
export function chainScales(state,action,ids){
 const scales={};let value=1;
 for(let i=0;i<ids.length;i++){if(i){const previous=state.combatants.find(a=>a.id===ids[i-1]),target=state.combatants.find(a=>a.id===ids[i]);value*=previous?.conditions?.wet?.remaining>0&&target?.conditions?.wet?.remaining>0?Number(action.wetChainRetention||.85):Number(action.chainRetention||.75);}scales[ids[i]]=value;}
 return scales;
}
