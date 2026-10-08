import {smokeCovers} from './toolFields.js';
import {effectiveValue} from './medicalMath.js';
import {consciousSensor,sensorScore,revealedFor,resolveSensoryEvents} from './sensory.js';
import {formationBandOf,formationMovementBlocked} from './formation.js';
import {windPath,moveThroughWindPath} from './windMovement.js';
import {distanceRecovery} from './illusionStats.js';
const turn=a=>Number(a?.conditionTurn||0);
const bands=['Front','Mid','Back'];
export const hidden=a=>a?.hidden===true||a?.conditions?.hidden?.remaining>0;
export const hunterScore=a=>.6*effectiveValue(a?.stats?.Control)+.4*effectiveValue(a?.sensoryProficiency||0);
export const observers=(state,a)=>state.combatants.filter(o=>o.side!==a.side&&o.kind!=='puppet'&&consciousSensor(o));
export function observed(state,a){if(smokeCovers(state,a))return false;const authored=a.observationByBand?.[formationBandOf(a)]??a.directlyObserved;return authored??observers(state,a).length>0;}
export const observationKey=(state,a)=>JSON.stringify([observed(state,a),a.observationRevision||0,formationBandOf(a)]);
export const hiddenEntryChance=(state,a,bonus=0)=>Math.max(5,Math.min(95,50+hunterScore(a)-Math.max(0,...observers(state,a).map(sensorScore))+bonus));
export const revealedToOpponent=(state,a)=>observers(state,a).some(o=>revealedFor(o,a));
export function breakHidden(a){if(!hidden(a)&&!a.ambushOpening)return a;const conditions={...a.conditions};delete conditions.hidden;return {...a,hidden:false,stealthHidden:false,ambushOpening:false,conditions,concealmentRevision:Number(a.concealmentRevision||0)+1};}
function enterHidden(state,a,bonus,logs,roll){
 if(revealedToOpponent(state,a)){Object.assign(a,breakHidden(a));logs.push(`${a.name} is Revealed and cannot enter Hidden.`);return;}
 if(!observed(state,a)||roll()*100<hiddenEntryChance(state,a,bonus)){a.hidden=true;a.stealthHidden=true;a.ambushOpening=true;a.hiddenObservationKey=observationKey(state,a);a.hiddenAtHp=a.hp;a.concealmentRevision=Number(a.concealmentRevision||0)+1;logs.push(`${a.name} becomes Hidden; Ambush Opening prepared.`);}else logs.push(`${a.name}'s concealment attempt fails; action and Chakra spent.`);
}
export function blindspotBand(a){return bands.includes(a?.blindspotBandChoice)?a.blindspotBandChoice:formationBandOf(a);}
export function blindspotPlan(state,a,action={}){
 if(!consciousSensor(a))return null;
 const to=action.committedBlindspotBand||blindspotBand(a),from=formationBandOf(a),distance=Math.abs(bands.indexOf(to)-bands.indexOf(from));
 if(!bands.includes(to)||distance>1)return null;if(!distance)return {to,bands:0};
 if(formationMovementBlocked(a)||Number(a.formationShiftBandsThisTurn||0)+distance>2||!windPath(state,a,to))return null;
 return {to,bands:distance};
}
export function stealthTargetValid(state,a,action,t){return consciousSensor(a)&&(action.effect==='stealth-veil'?consciousSensor(t)&&a.side===t.side&&a.id!==t.id&&t.kind!=='puppet':action.effect==='stealth-entry'?!!blindspotPlan(state,a,action):true);}
export function applyStealthAction(state,a,action,t,logs,roll=Math.random){
 if(action.effect==='stealth-suppression'){
  a.chakraSuppressed=true;a.suppressionMaintenance={paidTurn:turn(a)};a.concealmentRevision=Number(a.concealmentRevision||0)+1;
  if(!hidden(a)&&!observed(state,a))enterHidden(state,a,0,logs,roll);
  logs.push(`${a.name} suppresses Chakra: +20 anti-sensory Concealment; upkeep2 per subsequent own turn.`);return;
 }
 if(action.effect==='stealth-entry'){
  const plan=blindspotPlan(state,a,action);if(!plan)return;
  if(plan.bands){const crossed=moveThroughWindPath(state,a,plan.to,logs);a.formationShiftBandsThisTurn=Number(a.formationShiftBandsThisTurn||0)+crossed;a.pendingFormationRecovery=Number(a.pendingFormationRecovery||0)+crossed*distanceRecovery(a);}
  if(a.hp>0)enterHidden(state,a,15,logs,roll);return;
 }
 for(const recipient of [a,t]){recipient.concealmentVeil={until:turn(recipient)+2+(recipient.id===a.id?1:0)};recipient.concealmentRevision=Number(recipient.concealmentRevision||0)+1;enterHidden(state,recipient,10,logs,roll);}
}
export function suppressionTurnStart(state,id){
 const a=state.combatants.find(a=>a.id===id);if(!a?.suppressionMaintenance||a.suppressionMaintenance.paidTurn>=turn(a))return state;
 const next=consciousSensor(a)&&a.chakra>=2?{...a,chakra:a.chakra-2,suppressionMaintenance:{paidTurn:turn(a)}}:{...a,chakraSuppressed:false,suppressionMaintenance:null,concealmentRevision:Number(a.concealmentRevision||0)+1};
 return {...state,combatants:state.combatants.map(x=>x.id===id?next:x),log:[...(state.log||[]),next.chakraSuppressed?`${a.name} pays2 Chakra to maintain Suppression.`:`${a.name}'s Suppression ends: insufficient Chakra or incapacitation.`].slice(-18)};
}
export function releaseSuppression(state,id){const a=state.combatants.find(a=>a.id===id);if(!a?.suppressionMaintenance)return state;return resolveSensoryEvents({...state,combatants:state.combatants.map(x=>x.id===id?{...x,chakraSuppressed:false,suppressionMaintenance:null,concealmentRevision:Number(x.concealmentRevision||0)+1}:x),log:[...(state.log||[]),`${a.name} ends Chakra Suppression voluntarily; no action spent.`].slice(-18)});}
export function ambushProfile(a,t,action){const eligible=action?.targetType==='enemy'&&(action.basePower>0||action.effect==='damage');const ready=action.ambushCommitted?action.ambushReady:hidden(a)&&a.ambushOpening;return eligible&&ready&&!revealedFor(t,a)?{accuracy:10,damage:1.1}:{accuracy:0,damage:1};}
export function commitStealthAction(a,action){
 if(action.ambushCommitted)return action;
 const damaging=action.targetType==='enemy'&&(action.basePower>0||action.effect==='damage');
 const highOutput=action.category!=='Sensory Arts'&&(action.highOutput===true||['B','A','S'].includes(action.rank)&&action.cost>0);
 const revealing=damaging||highOutput||action.revealing===true||action.targetType==='enemy'&&!['support'].includes(action.formula);
 const committed={...action,ambushCommitted:true,ambushReady:damaging&&hidden(a)&&!!a.ambushOpening};
 if(revealing)Object.assign(a,breakHidden(a));
 if((damaging||highOutput)&&a.suppressionMaintenance){a.chakraSuppressed=false;a.suppressionMaintenance=null;a.concealmentRevision=Number(a.concealmentRevision||0)+1;}
 return committed;
}
export function resolveStealthEvents(state){
 let changed=false;const combatants=state.combatants.map(a=>{if(!hidden(a)||!a.stealthHidden)return a;if(a.hp<=0||a.hp<Number(a.hiddenAtHp??a.hp)||revealedToOpponent(state,a)||observed(state,a)&&a.hiddenObservationKey!==observationKey(state,a)){changed=true;return breakHidden(a);}return a;});return changed?{...state,combatants}:state;
}
