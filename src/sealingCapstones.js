import {sealE,sealControl,sealMetadata,suppressedOutput} from './sealing.js';
import {applyCondition} from './combatConditions.js';
import {sensoryVisibleTo} from './sensory.js';
const active=(a,id)=>Number(a?.conditions?.[id]?.remaining||0)>0;
// Working exposure bridge to the existing status vocabulary; Slow/marks alone do not qualify.
export const chakraLockExposed=t=>['defense-down','off-balance','sealing-bind','bind','restrained','immobilized','paralysis','freeze','sleep'].some(id=>active(t,id));
export const chakraLockTarget=(a,t)=>!!a&&!!t&&t.hp>0&&t.side!==a.side&&sensoryVisibleTo(a,t)&&chakraLockExposed(t);
export const chakraLocked=a=>active(a,'sealing-chakra-lock');
export const lockedTechnique=(a,action)=>chakraLocked(a)&&Number(action?.baseCost??action?.cost??0)>0;
export const lockdownBand=a=>['Front','Mid','Back'].includes(a?.lockdownBandChoice)?a.lockdownBandChoice:'Front';
export const lockdownTargets=(state,a,action={})=>state.combatants.filter(t=>t.side!==a.side&&t.hp>0&&(t.formationBand||'Front')===(action.committedLockdownBand||lockdownBand(a)));
export const capstoneChance=(a,t,restraint=false)=>t?.controlImmune?0:Math.max(10,Math.min(95,70+.25*(sealControl(a)-(restraint?.45*sealE(t?.stats?.Resolve)+.35*sealE(t?.stats?.Strength)+.2*sealE(t?.stats?.Agility):.6*sealE(t?.stats?.Control)+.4*sealE(t?.stats?.Resolve)))));
export function applySealingArray(state,a,action,logs,roll=Math.random){
 if(action.effect==='sealing-array'){
  for(const t of state.combatants.filter(t=>t.side===a.side&&t.hp>0&&!['summon','puppet'].includes(t.kind)&&!t.noIndependentTurn)){
   const integrity=Math.round(30*suppressedOutput(a));Object.assign(t,applyCondition(t,'barrier','sealing',{...sealMetadata(a,action),integrity,turns:2,layeredBarrier:true}));logs.push(`${t.name} receives ${integrity} Barrier from Barrier Array.`);
  }
 }else for(const t of lockdownTargets(state,a,action)){
  if(t.controlImmune){logs.push('An occupant is immune to Lockdown Array.');continue;}
  const bound=roll()*100<capstoneChance(a,t,true)&&!t.bindImmune;
  // AoE reaches the band, without granting detection or identity information.
  const condition=bound?'sealing-bind':'sealing-slow',old=t.conditions?.[condition];
  if(!(old?.remaining>=1&&(bound||Number(old.power||0)>=.1)))Object.assign(t,applyCondition(t,condition,'sealing',{...sealMetadata(a,action),turns:1,...(!bound?{power:.1}:{})}));
  if(t.cloneDecoy)t.cloneDecoy=null;
  logs.push(`Lockdown Array: ${sensoryVisibleTo(a,t)?t.name:'concealed occupant'} receives ${bound?'Bind':'Slow I'} for1 target turn.`);
 }
}
