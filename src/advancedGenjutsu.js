import {sensoryVisibleTo} from './sensory.js';
import {hasCondition,applyCondition,removeCondition,releasableIllusions,releaseChance} from './combatConditions.js';
import {allyReleaseBonus,canonicalGenjutsuEffects} from './canonicalGenjutsu.js';
export const isAdvancedGenjutsu=action=>action?.effect==='genjutsu-contest';
export const visibleTo=sensoryVisibleTo;
export const genjutsuTargetEligible=(actor,target)=>!!(target&&target.kind!=='puppet'&&target.hp>0&&target.side!==actor?.side&&visibleTo(actor,target));
export function applyIllusionPackage(target,actor,action,margin=0){
 let result=target;
 const group=`${actor.id}:${action.id}`;
 const bindReady=Number(target.conditionTurn||0)>=Number(target.illusionBindReadyAt||0)&&!hasCondition(target,'bind');
 const effects=action.canonicalGenjutsu?canonicalGenjutsuEffects(target,actor,action,margin):
  action.bindingTier?[margin>=25&&bindReady?{id:'bind',turns:1,power:1}:{id:'slow',turns:1,power:.2}]:(action.illusionStatuses||[]);
 for(const effect of effects){
  const old=result.conditions?.[effect.id];
  const fallback=effect.id==='accuracy-down'?15:effect.id==='slow'?.2:.15;
  if(old?.remaining>0&&(Number(old.power??fallback)>effect.power||!old.physicalOnly&&effect.physicalOnly))continue;
  result=applyCondition(result,effect.id,'illusion',{...effect,turns:Math.max(effect.turns||2,old?.remaining||0),power:effect.power,illusionGroup:group,sourceAction:action.id,casterId:actor.id,casterName:actor.name,strength:Number(actor.stats?.Control||50)+Number(actor.disciplines?.Genjutsu||0)*.3});
 }
 if(action.bindingTier&&margin>=25&&bindReady)result={...result,illusionBindReadyAt:Number(target.conditionTurn||0)+2};
 return result;
}
function releaseGroupIds(target){
 const first=releasableIllusions(target)[0];if(!first)return [];
 const group=target.conditions[first].illusionGroup;
 return group?releasableIllusions(target).filter(id=>target.conditions[id].illusionGroup===group):[first];
}
export function releaseIllusionGroup(target){
 const ids=releaseGroupIds(target);
 return {target:ids.reduce((a,id)=>removeCondition(a,id,true),target),ids};
}
export function releaseChances(actor,target,action){
 const bonus=action?.id==='ally-release'?allyReleaseBonus(actor,target):0;
 const full=releaseGroupIds(target).length?releaseChance(actor,target,bonus):0;
 return {full,partial:full?Math.min(15,95-full):0};
}
export function attemptGenjutsuRelease(actor,target,roll=Math.random,action){
 const ids=releaseGroupIds(target);
 if(!ids.length)return {target,ids,result:'none'};
 const {full,partial}=releaseChances(actor,target,action);
 const sample=roll()*100;
 if(sample<full)return {...releaseIllusionGroup(target),result:'full'};
 if(sample>=full+partial)return {target,ids,result:'failed'};
 const conditions={...target.conditions};
 for(const id of ids){
  const prior=conditions[id];
  conditions[id]={
   ...prior,remaining:Math.max(1,prior.remaining-1),
   strength:Math.max(0,Number(prior.strength??60)-15),
   ...(Number.isFinite(prior.power)?{power:prior.power*.5}:{}),
   ...(Number.isFinite(prior.movementRecovery)?{movementRecovery:prior.movementRecovery*.5}:{}),
   ...Object.fromEntries(['controlPenalty','resolvePenalty','dodgePenalty'].filter(key=>Number.isFinite(prior[key])).map(key=>[key,prior[key]*.5]))
  };
 }
 return {target:{...target,conditions},ids,result:'partial'};
}

