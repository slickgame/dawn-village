import {activeCinderMines,cinderEntry,commitCinderReceipts} from './cinderMines.js';
import {activeFireWalls,applyFireCrossing} from './fireWall.js';
import {exposeElementalTerrain,activeElementalTerrain} from './elementalTerrain.js';
import {sealE as E} from './sealing.js';
import {applyInstantDelay} from './instantDelay.js';
import {meterSpeed} from './combatConditions.js';
import {applyCondition} from './combatConditions.js';
import {absorbSummonBarrier} from './summonGuard.js';
import {wireRestraintChance,wireRestraintQuality} from './canonicalWeaponArts.js';
const bands=['Front','Mid','Back'];
const band=a=>bands.includes(a?.formationBand)?a.formationBand:'Front';
const enemySide=actor=>actor.side==='ally'?'enemy':'ally';
const boundaryKey=(from,to)=>[from,to].sort((a,b)=>bands.indexOf(a)-bands.indexOf(b)).join('-');
export function wireTripLineBoundaries(state,actor){
 const side=enemySide(actor);
 return ['Front-Mid','Mid-Back'].filter(key=>!(state?.formationBlockedBoundaries||[]).some(boundary=>
  boundary.active!==false&&boundary.blocked!==false&&(!boundary.side||boundary.side===side)&&boundaryKey(boundary.from,boundary.to)===key));
}
export function wireTripLineBoundary(state,actor,action){
 const legal=wireTripLineBoundaries(state,actor);
 if(action?.committedToolField)return legal.includes(action.committedToolField.boundary)?action.committedToolField.boundary:null;
 return legal.includes(actor.wireTripLineChoice)?actor.wireTripLineChoice:legal[0]||null;
}
export function toolFieldChoice(a,move,state){
 if(move?.effect==='wire-snare-field')return {side:enemySide(a),boundary:wireTripLineBoundary(state,a,move)};
 return {tag:a?.trapTagChoice||'none',band:bands.includes(a?.toolBandChoice)?a.toolBandChoice:'Front',side:['tool-caltrops','tool-trapline','tool-kill-zone'].includes(move?.effect)?enemySide(a):['ally','enemy'].includes(a?.toolSideChoice)?a.toolSideChoice:a.side};
}
export function activeToolFields(state){return (state?.combatants||[]).flatMap(a=>a.hp>0?(a.toolFields||[]).filter(f=>Number(a.conditionTurn||0)<f.until):[]);}
export const smokeCovers=(state,a)=>activeToolFields(state).some(f=>f.kind==='smoke'&&f.side===a?.side&&f.band===band(a));
export const smokePenalty=(state,a,move)=>!move?.ignoresSmoke&&!move?.area&&move?.targetType==='enemy'&&smokeCovers(state,a)?10:0;
export function placeToolField(a,move,logs=[]){
 if(move.effect==='wire-snare-field'){
  const choice=move.committedToolField||toolFieldChoice(a,move);
  if(!choice.boundary)return false;
  const revision=Number(a.toolFieldRevision||0)+1;
  a.toolFieldRevision=revision;
  const field={...choice,kind:'wire-snare',ownerId:a.id,ownerSide:a.side,id:`${a.id}:wire-snare:${revision}`,until:Number(a.conditionTurn||0)+3,placement:wireRestraintQuality(a)};
  a.toolFields=[...(a.toolFields||[]).filter(f=>f.kind!==field.kind),field];
  logs.push(`${a.name} arms a Wire Snare on ${choice.boundary} for two subsequent turns.`);
  return true;
 }
 const choice=move.committedToolField||toolFieldChoice(a,move),kind=move.effect==='tool-smoke'?'smoke':move.effect==='tool-trapline'?'trapline':move.effect==='tool-kill-zone'?'kill-zone':'caltrops';
 if(!bands.includes(choice.band)||!['ally','enemy'].includes(choice.side))return false;
 const revision=Number(a.toolFieldRevision||0)+1;a.toolFieldRevision=revision;
 const field={...choice,kind,ownerId:a.id,ownerSide:a.side,id:`${a.id}:${kind}:${revision}`,until:Number(a.conditionTurn||0)+(['trapline','kill-zone'].includes(kind)?4:3),tool:Number(a.tool||0),placement:.5*E(a.stats?.Perception)+.5*E(a.tool)};
 a.toolFields=[...(a.toolFields||[]).filter(f=>f.kind!==kind),field];logs.push(`${a.name} places ${move.label} in ${choice.side} ${choice.band} for${['trapline','kill-zone'].includes(kind)?3:2} subsequent own turns.`);return true;
}
// Mutates only the cloned mover. The saved token prevents reload/re-entry rerolls.
export function applyToolEntry(state,a,from,to,logs=[],roll=Math.random,executionClock){
 if(from===to||a.hp<=0)return;
 exposeFirestormZone(state,a);
 const terrainState=executionClock===undefined?state:{...state,terrainObservationClock:executionClock};
 exposeElementalTerrain(terrainState,a,roll,logs);if(a.hp<=0)return;
 exposeSteamZones(state,a,roll,executionClock,logs);if(a.hp<=0)return;
 cinderEntry(state,a,from,to,logs,roll);if(a.hp<=0)return;
 applyFireCrossing(state,a,from,to,logs,roll);if(a.hp<=0)return;
 const wireBound=applyTrapEntry(state,a,from,to,logs,roll);if(a.hp<=0)return;
 for(const f of activeToolFields(state).filter(f=>f.kind==='caltrops'&&f.side===a.side&&f.ownerSide!==a.side&&f.band===to)){
  const token=Number(a.conditionTurn||0);if(a.toolEntryTokens?.[f.id]===token)continue;
  a.toolEntryTokens={...a.toolEntryTokens,[f.id]:token};
  const incoming=Math.max(1,Math.round(4*(1+.004*E(f.tool)))),damage=Math.min(a.hp,absorbSummonBarrier(a,incoming,logs));
  a.hp-=damage;if(damage)a.disguise=null;
  const chance=a.controlImmune||a.caltropSlowImmune?0:Math.max(10,Math.min(95,60+.25*(f.placement-E(a.stats?.Agility))));
  if(a.hp>0&&roll()*100<chance)Object.assign(a,applyCondition(a,'caltrop-slow','physical',{turns:1,power:.2}));
  logs.push(`${a.name} triggers Caltrop Scatter in ${to}: ${damage} HP damage.`);
  if(a.hp<=0){a.pose='ko';break;}
 }
 return wireBound;
}
export function resolveToolMovement(before,after){
 const clock=before.terrainObservationClock??Math.max(before.gauge?.clock||0,before.gauge?.readyAt?.[before.order?.[before.turnIndex]]||0);
 if(!activeElementalTerrain(after).length&&!activeSteamZones(after,clock).length&&!activeFirestormZones(after).length&&!activeCinderMines(after).length&&!after.combatants.some(a=>a.cinderReceipts)&&!activeFireWalls(after).length&&!activeToolFields(after).some(f=>['caltrops','trapline','kill-zone','wire-snare'].includes(f.kind))&&!after.combatants.some(a=>a.pendingTrapDelay))return after;
 const logs=[],combatants=after.combatants.map(a=>({...a}));
 const state={...after,combatants,gauge:after.gauge?{...after.gauge,readyAt:{...after.gauge.readyAt}}:undefined};
 for(const mover of combatants){const old=before.combatants.find(x=>x.id===mover.id);if(!old||mover.hp<=0||band(old)===band(mover)||Number(old.trapMovementRevision||0)!==Number(mover.trapMovementRevision||0))continue;
  const from=bands.indexOf(band(old)),to=bands.indexOf(band(mover));
  for(let i=from;i!==to;i+=Math.sign(to-from)){const entered=bands[i+Math.sign(to-from)];mover.formationBand=entered;const wireBound=applyToolEntry(state,mover,bands[i],entered,logs,Math.random,clock);if(mover.hp<=0||wireBound)break;}
 }
 commitCinderReceipts(combatants);
 // Commit recipient receipts to the persistent owner before a defeated summon
 // or puppet can be removed from the encounter.
 for(const mover of combatants)if(mover.trapReceipts){for(const [fieldId,counts]of Object.entries(mover.trapReceipts)){
  const owner=combatants.find(a=>(a.toolFields||[]).some(f=>f.id===fieldId));if(!owner)continue;
  const spent={...owner.trapConsumed?.[fieldId]};for(const [key,n]of Object.entries(counts))spent[key]=Number(spent[key]||0)+n;
  owner.trapConsumed={...owner.trapConsumed,[fieldId]:spent};
 }delete mover.trapReceipts;}
 for(const mover of combatants)if(mover.pendingTrapDelay){
  const old=before.combatants.find(a=>a.id===mover.id)||mover,current=before.order?.[before.turnIndex]===mover.id,ready=state.gauge?.readyAt?.[mover.id];
  const applied=applyInstantDelay(state.gauge,mover,mover.pendingTrapDelay,meterSpeed(old));
  // A current actor's ready time is reset at turn end: retain Delay as recovery.
  if(current&&applied){state.gauge.readyAt[mover.id]=ready;mover.pendingFormationRecovery=Number(mover.pendingFormationRecovery||0)+applied;}
  delete mover.pendingTrapDelay;
 }
 return {...state,log:[...(after.log||[]),...logs].slice(-18)};
}
// Receipts live on cloned recipients; counting the whole encounter makes charges
// shared across enemies without mutating the original owner's field object.
export function trapSpent(state,field,key,recipient){return Number(state.combatants?.find(a=>a.id===field.ownerId)?.trapConsumed?.[field.id]?.[key]||0)+(state.combatants||[]).filter(a=>a.id!==recipient?.id).reduce((n,a)=>n+Number(a.trapReceipts?.[field.id]?.[key]||0),0)+Number(recipient?.trapReceipts?.[field.id]?.[key]||0);}
export function applyTrapEntry(state,a,from,to,logs=[],roll=Math.random){
 const fields=activeToolFields(state).filter(f=>['trapline','kill-zone','wire-snare'].includes(f.kind));if(!fields.length)return;
 a.trapMovementRevision=Number(a.trapMovementRevision||0)+1;
 let wireBound=false;
 for(const f of fields){if(f.side!==a.side||f.ownerSide===a.side)continue;
  const key=f.kind==='kill-zone'?'zone':boundaryKey(from,to);
  if(f.kind==='kill-zone'?to!==f.band:!['Front-Mid','Mid-Back'].includes(key))continue;
  if(f.kind==='wire-snare'&&(f.boundary!==key||a.airborne||a.grounded===false))continue;
  if(trapSpent(state,f,key,a)>=(f.kind==='kill-zone'?2:1))continue;
  a.trapReceipts={...a.trapReceipts,[f.id]:{...a.trapReceipts?.[f.id],[key]:Number(a.trapReceipts?.[f.id]?.[key]||0)+1}};
  if(f.kind==='wire-snare'){
   const restrained=roll()*100<wireRestraintChance(f.placement,a)?
    applyCondition(a,'bind','physical',{turns:1,sourceTag:'wire-snare'}):a;
   const bound=restrained!==a;
   if(bound){Object.assign(a,restrained);wireBound=true;}
   logs.push(`${a.name} triggers Wire Snare and ${bound?'is bound for one turn':'resists the restraint'}.`);
   continue;
  }
  const power=f.kind==='kill-zone'||f.tag===key?20:0;
  const damage=power?Math.min(a.hp,absorbSummonBarrier(a,Math.round(power*(1+.004*E(f.tool))),logs)):0;
  a.hp-=damage;if(damage)a.disguise=null;
  if(a.hp>0&&!a.controlImmune){a.pendingTrapDelay=Number(a.pendingTrapDelay||0)+15;if(!a.caltropSlowImmune)Object.assign(a,applyCondition(a,'caltrop-slow','physical',{turns:1,power:.2}));}
  logs.push(`${a.name} triggers ${f.kind==='kill-zone'?'Kill Zone':'Layered Trapline'}: ${damage} HP; Delay15 and Slow−20% unless immune.`);
  if(a.hp<=0){a.pose='ko';break;}
 }
 return wireBound;
}

export function clearSmokeField(state,target){for(const a of state.combatants){if(a.toolFields)a.toolFields=a.toolFields.filter(f=>!(f.kind==='smoke'&&f.side===target.side&&f.band===band(target)));}}
import {exposeFirestormZone,activeFirestormZones} from './firestormZone.js';
import {activeSteamZones,exposeSteamZones} from './steamZones.js';
