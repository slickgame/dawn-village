import {consciousSensor,sensoryRange,concealed,detectedFor,revealedFor,detectionChance,intel,resolveSensoryEvents} from './sensory.js';
import {applyInstantAdvance} from './instantDelay.js';
import {meterSpeed} from './combatConditions.js';
const turn=a=>Number(a?.conditionTurn||0);
const damaging=action=>action?.targetType==='enemy'&&(action.basePower>0||action.effect==='damage')&&!action.damageOverTime&&!action.fixedSecondary&&!action.environmental;
export const coordinatedBonus=(a,action)=>damaging(action)&&(action.coordinatedCommitted||a.coordinatedOpening?.uses>0&&a.coordinatedOpening.until>turn(a))?15:0;
export function commitCoordinated(a,action){if(!coordinatedBonus(a,action))return action;a.coordinatedOpening={...a.coordinatedOpening,uses:0};return {...action,coordinatedCommitted:true};}
export const battlefieldBonus=(a,action)=>damaging(action)?Number(a?.battlefieldSenseBonus||0):0;
export function applyEliteSensory(state,caster,action,logs,roll=Math.random){
 const activeId=state.order?.[state.turnIndex];
 if(action.effect==='elite-battlefield'){
  caster.battlefieldSense={until:turn(caster)+2+(caster.id===activeId?1:0),revision:Number(caster.battlefieldSense?.revision||0)+1};
  const resolved=resolveSensoryEvents(state,roll);state.sensoryEvents=resolved.sensoryEvents;
  for(const updated of resolved.combatants)Object.assign(state.combatants.find(a=>a.id===updated.id),updated);
  logs.push('Battlefield Sense: squad Accuracy/Evasion +10; concealed signatures checked at +20 detection.');
 }else if(action.effect==='elite-coordinated'){
  const clock=Number(state.gauge?.readyAt?.[activeId]??state.gauge?.clock??0);
  for(const a of state.combatants.filter(a=>a.side===caster.side&&consciousSensor(a)&&!a.noIndependentTurn&&a.kind!=='puppet')){
   a.coordinatedOpening={uses:1,until:turn(a)+2+(a.id===activeId?1:0)};
   if(state.gauge){if(a.id===activeId)a.pendingGaugeAdvance=Math.min(90,Number(a.pendingGaugeAdvance||0)+20);else applyInstantAdvance(state.gauge,a,20,meterSpeed(a),clock);}
   logs.push(`${a.name}: Gauge up to +20% (external cap applies); next damaging attack Accuracy/Critical Chance +15, strongest only.`);
  }
 }else if(action.effect==='elite-sweep'){
  for(const t of state.combatants.filter(t=>sensoryRange(caster,t))){
   const known=detectedFor(caster,t),hidden=concealed(t);
   if(revealedFor(caster,t)){intel(t,caster.side,2);t.sensoryIntel[caster.side]={...t.sensoryIntel[caster.side],revealedUntil:turn(t)+2};logs.push(`${t.name}: Revealed refreshed for2 target turns.`);continue;}
   if(!hidden)intel(t,caster.side,2);
   if(hidden||known){if(roll()*100<detectionChance(caster,t,30)){intel(t,caster.side,2,true);logs.push(`${t.name}: Revealed for2 target turns.`);}else logs.push('Sweep contest failed; existing Detection retained.');}
   else logs.push(`${t.name}: Detected; no unrelated information revealed.`);
  }
 }
}
