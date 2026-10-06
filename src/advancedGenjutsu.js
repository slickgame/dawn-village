import {hasCondition,applyCondition,removeCondition,releasableIllusions} from './combatConditions.js';
export const isAdvancedGenjutsu=action=>action?.effect==='genjutsu-contest';
export function visibleTo(actor,target){
 if(!actor||!target||target.targetable===false)return false;
 const hidden=target.hidden===true||hasCondition(target,'hidden');
 return !hidden||target.revealed===true||hasCondition(target,'revealed')||target.detectedBy?.includes(actor.side);
}
export const genjutsuTargetEligible=(actor,target)=>!!(target&&target.hp>0&&target.side!==actor?.side&&visibleTo(actor,target));
export function applyIllusionPackage(target,actor,action){
 let result=target;
 const group=`${actor.id}:${action.id}`;
 for(const effect of action.illusionStatuses||[]){
  const old=result.conditions?.[effect.id];
  const fallback=effect.id==='accuracy-down'?15:effect.id==='slow'?.2:.15;
  if(old?.remaining>0&&(Number(old.power??fallback)>effect.power||!old.physicalOnly&&effect.physicalOnly))continue;
  result=applyCondition(result,effect.id,'illusion',{turns:Math.max(effect.turns||2,old?.remaining||0),power:effect.power,illusionGroup:group,sourceAction:action.id,casterId:actor.id,strength:Number(actor.stats?.Control||50)+Number(actor.disciplines?.Genjutsu||0)*.3});
 }
 return result;
}
export function releaseIllusionGroup(target){
 const first=releasableIllusions(target)[0];if(!first)return {target,ids:[]};
 const group=target.conditions[first].illusionGroup;
 const ids=group?releasableIllusions(target).filter(id=>target.conditions[id].illusionGroup===group):[first];
 return {target:ids.reduce((a,id)=>removeCondition(a,id,true),target),ids};
}
