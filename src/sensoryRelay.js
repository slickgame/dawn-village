import {coordinatedBonus,battlefieldBonus} from './eliteSensory.js';
import {combatRelayBonus} from './advancedSensory.js';
import {sensoryVisibleTo,consciousSensor} from './sensory.js';
const turn=a=>Number(a?.conditionTurn||0);
const active=(a,e)=>!!e&&e.uses>0&&e.until>turn(a);
export const relayTargetValid=(a,t)=>consciousSensor(a)&&!!t&&t.hp>0&&a.side!==t.side&&sensoryVisibleTo(a,t);
export const relayAttack=a=>a?.targetType==='enemy'&&(Number(a.basePower)>0||a.effect==='damage');
export function relayAccuracy(actor,target,action){
 if(!relayAttack(action))return {bonus:0,penalty:0};
 const mark=target?.tacticalRelay?.callout?.[actor.side];
 const penalties=Object.values(actor.tacticalRelay?.threats||{}).filter(e=>(e.allOpponents||e.side===target.side)&&active(actor,e));
 return {bonus:Math.max(active(target,mark)?10:0,combatRelayBonus(actor,target,action),coordinatedBonus(actor,action),battlefieldBonus(actor,action)),penalty:penalties.length?10:0};
}
// Called once per resolved attack action, before its first accuracy roll. The
// returned snapshot serves every hit/target; marks consume even on a miss.
export function commitRelayCallout(actor,target,action){
 const bonus=relayAccuracy(actor,target,action).bonus;
 if(active(target,target?.tacticalRelay?.callout?.[actor.side]))target.tacticalRelay={...target.tacticalRelay,callout:{...target.tacticalRelay.callout,[actor.side]:{...target.tacticalRelay.callout[actor.side],uses:0}}};
 return bonus;
}
export function commitRelayAttempt(actor,targets,action,{deferCallouts=false}={}){
 if(!relayAttack(action))return {bonuses:{},penalties:{}};
 const bonuses={},penalties={};
 for(const target of targets){
  const value=relayAccuracy(actor,target,action);bonuses[target.id]=value.bonus;penalties[target.side]=value.penalty;
  if(!deferCallouts)commitRelayCallout(actor,target,action);
 }
 const threats={...actor.tacticalRelay?.threats};
 for(const [key,e] of Object.entries(threats))if((e.allOpponents&&Object.values(penalties).some(Boolean)||penalties[e.side])&&active(actor,e))threats[key]={...e,uses:e.uses-1};
 if(Object.keys(threats).length)actor.tacticalRelay={...actor.tacticalRelay,threats};
 return {bonuses,penalties};
}
export function applyRelayAction(actor,target,action,logs){
 const old=target.tacticalRelay||{};
 if(action.id==='target-callout')target.tacticalRelay={...old,callout:{...old.callout,[actor.side]:{uses:1,until:turn(target)+2}}};
 else target.tacticalRelay={...old,threats:{...old.threats,[`${actor.side}:${action.id}`]:{side:actor.side,allOpponents:action.id==='threat-read',uses:action.id==='threat-relay'?2:1,until:turn(target)+2}}};
 logs.push(`${actor.name} uses ${action.label} on ${target.name}: ${action.description}`);
}
