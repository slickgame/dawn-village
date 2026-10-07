import {hasCondition,applyCondition,removeCondition,releasableIllusions} from './combatConditions.js';
export const isAdvancedGenjutsu=action=>action?.effect==='genjutsu-contest';
export function visibleTo(actor,target){
 if(!actor||!target||target.targetable===false)return false;
 const hidden=target.hidden===true||hasCondition(target,'hidden');
 return !hidden||target.revealed===true||hasCondition(target,'revealed')||target.detectedBy?.includes(actor.side);
}
export const genjutsuTargetEligible=(actor,target)=>!!(target&&target.kind!=='puppet'&&target.hp>0&&target.side!==actor?.side&&visibleTo(actor,target));
export function applyIllusionPackage(target,actor,action,margin=0){
 let result=target;
 const group=`${actor.id}:${action.id}`;
 const bindReady=Number(target.conditionTurn||0)>=Number(target.illusionBindReadyAt||0)&&!hasCondition(target,'bind');
 const effects=action.bindingTier?[margin>=25&&bindReady?{id:'bind',turns:1,power:1}:{id:'slow',turns:1,power:.2}]:(action.illusionStatuses||[]);
 for(const effect of effects){
  const old=result.conditions?.[effect.id];
  const fallback=effect.id==='accuracy-down'?15:effect.id==='slow'?.2:.15;
  if(old?.remaining>0&&(Number(old.power??fallback)>effect.power||!old.physicalOnly&&effect.physicalOnly))continue;
  result=applyCondition(result,effect.id,'illusion',{...effect,turns:Math.max(effect.turns||2,old?.remaining||0),power:effect.power,illusionGroup:group,sourceAction:action.id,casterId:actor.id,strength:Number(actor.stats?.Control||50)+Number(actor.disciplines?.Genjutsu||0)*.3});
 }
 if(action.bindingTier&&margin>=25&&bindReady)result={...result,illusionBindReadyAt:Number(target.conditionTurn||0)+2};
 return result;
}
export function releaseIllusionGroup(target){
 const first=releasableIllusions(target)[0];if(!first)return {target,ids:[]};
 const group=target.conditions[first].illusionGroup;
 const ids=group?releasableIllusions(target).filter(id=>target.conditions[id].illusionGroup===group):[first];
 return {target:ids.reduce((a,id)=>removeCondition(a,id,true),target),ids};
}

