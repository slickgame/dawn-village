import {consciousSensor,revealedFor,detectionChance} from './sensory.js';
import {predictionReady,predictedEligible} from './advancedSensory.js';
import {applyInstantAdvance} from './instantDelay.js';
import {meterSpeed} from './combatConditions.js';
const turn=a=>Number(a?.conditionTurn||0);
export const advanceReady=(a,action)=>predictedEligible(action)&&a?.tacticalAdvance?.uses>0&&a.tacticalAdvance.until>turn(a);
export const tacticalEvasion=(a,action)=>Math.max(predictionReady(a,action)?15:0,advanceReady(a,action)?10:0,predictedEligible(action)?Number(a?.battlefieldSenseBonus||0):0);
export function consumeAdvance(a,action){if(advanceReady(a,action))a.tacticalAdvance={...a.tacticalAdvance,uses:0};}
export function applyTacticalAdvance(state,caster,logs){
 const activeId=state.order?.[state.turnIndex],clock=Number(state.gauge?.readyAt?.[activeId]??state.gauge?.clock??0);
 for(const a of state.combatants.filter(a=>a.side===caster.side&&consciousSensor(a)&&!a.noIndependentTurn&&a.kind!=='puppet')){
  a.tacticalAdvance={uses:1,until:turn(a)+1+(a.id===activeId?1:0)};
  if(state.gauge){
   if(a.id===activeId)a.pendingGaugeAdvance=Math.min(90,Number(a.pendingGaugeAdvance||0)+10);
   else applyInstantAdvance(state.gauge,a,10,meterSpeed(a),clock);
  }
  logs.push(`${a.name}: Tactical Advance up to +10% Gauge (external cap applies); next direct attack +10 Evasion until next completed main turn.`);
 }
}
export const hunterReady=(actor,target,action)=>action?.targetType==='enemy'&&(action.basePower>0||action.effect==='damage')&&!action.damageOverTime&&!action.fixedSecondary&&!action.environmental&&target?.hunterLocks?.[actor?.side]?.uses>0&&target.hunterLocks[actor.side].until>turn(target)&&revealedFor(actor,target);
export const hunterMultiplier=(actor,target,action)=>hunterReady(actor,target,action)?1.1:1;
export function consumeHunter(actor,target,action){if(hunterReady(actor,target,action))target.hunterLocks={...target.hunterLocks,[actor.side]:{...target.hunterLocks[actor.side],uses:target.hunterLocks[actor.side].uses-1}};}
export function applyHunterLock(actor,target,logs,roll=Math.random){
 if(!revealedFor(actor,target)&&roll()*100>=detectionChance(actor,target,35)){logs.push(`Hunter's Lock fails its tracking contest; existing detection is preserved.`);return;}
 const until=turn(target)+3,old=target.sensoryIntel?.[actor.side]||{};
 target.sensoryIntel={...target.sensoryIntel,[actor.side]:{...old,detectedUntil:Math.max(Number(old.detectedUntil||0),until),revealedUntil:until}};
 target.hunterLocks={...target.hunterLocks,[actor.side]:{uses:2,until}};
 logs.push(`${target.name}: Revealed for3 target turns; Hunter's Lock grants +10% damage to the next2 landed allied attacks.`);
}
