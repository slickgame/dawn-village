import {sensoryVisibleTo,consciousSensor} from './sensory.js';
const turn=a=>Number(a?.conditionTurn||0);
export const relayLive=(a,t,key)=>!!a&&!!t&&a.side!==t.side&&Number(t.advancedSensory?.[key]?.[a.side]?.until||0)>turn(t)&&sensoryVisibleTo(a,t);
export const combatRelayBonus=(a,t,action)=>action?.targetType==='enemy'&&(action.basePower>0||action.effect==='damage')&&relayLive(a,t,'combat-relay')?10:0;
export const interruptibleCast=t=>!!t?.casting&&Number(t.casting.remainingSteps)>0&&t.casting.interruptible!==false&&t.casting.rolledAction?.interruptible!==false&&!t.casting.rolledAction?.uninterruptible;
export function castReadInterruptChance(base,a,t){return Math.min(100,base+(base>0&&interruptibleCast(t)&&relayLive(a,t,'cast-read')?20:0));}
export function markAdvanced(a, t, key) {
 const previous = t.advancedSensory?.[key]?.[a.side];
 const next = {until:turn(t)+2};
 // Refreshing a still-active legacy mark does not turn an existing reading into new intel.
 if (key === 'cast-read' && (previous?.inspectionEnabled || !relayLive(a,t,key) || !interruptibleCast(t))) next.inspectionEnabled=true;
 t.advancedSensory={...t.advancedSensory,[key]:{...t.advancedSensory?.[key],[a.side]:next}};
}
export function castReadReport(state,side,t){
 if(!interruptibleCast(t)||!relayLive({side},t,'cast-read'))return null;
 const action=t.casting.rolledAction||{},label=action.label||t.casting.label,id=action.id||t.casting.actionId;
 const known=t.identifiedTechniques?.[side]?.includes(id)||t.bingoEntry?.techniques?.includes(label)||state.combatants.some(a=>a.side===side&&(a.jonin?.knownTechniques?.includes(label)||a.knownTechniques?.includes(label)||a.sourceStudent?.visible?.techniques?.includes(label)||a.actions?.some(x=>x.label===label)));
 return {name:known?label:null,rank:action.rank||t.casting.rank||'Unranked',type:action.type||action.category||action.formula||'Unknown',nature:action.element||null,remainingSteps:t.casting.remainingSteps};
}
export const castReadText=r=>r?`${r.name||'Unidentified technique'} · ${r.rank} · ${r.type}${r.nature?` · ${r.nature}`:''} · completes in ${r.remainingSteps} timeline step(s) · Interrupt +20pp`:'';
export const predictedEligible=action=>action?.targetType==='enemy'&&(action.basePower>0||action.effect==='damage')&&!action.counterattack&&!action.noReactions&&!action.damageOverTime&&!action.fixedSecondary&&!action.environmental;
export const predictionReady=(a,action)=>predictedEligible(action)&&a?.predictedCounter?.uses>0&&a.predictedCounter.until>turn(a);
export function preparePrediction(a,t){t.predictedCounter={uses:1,until:turn(t)+2+(a.id===t.id?1:0)};}
export const basicAttackCandidate=a=>a.basicAttack===true||['straight-punch','kunai-throw','shuriken-toss','senbon-throw','basic-slash','staff-strike'].includes(a.id);
export const counterActorReady=a=>consciousSensor(a)&&!a.casting&&!a.actionLocked&&a.kind!=='puppet'&&
 !['water-prison','water-prison-channel'].some(key=>a.conditions?.[key]?.remaining>0);

export const predictionRecipient=a=>consciousSensor(a)&&a.kind!=='puppet';
