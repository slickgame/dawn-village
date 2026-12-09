import {decorateActionWithProficiency} from './jutsuProficiency.js';
import {TECHNIQUE_LIBRARY} from './techniques.js';
import {LOW_SWEEP} from './canonicalTaijutsuDefense.js';

// Upgrade an in-progress checkpoint once without resetting its combat resources,
// pending casts, inventory, or the already-promised current actor.
function upgradeLegacyCombatRules(battle) {
 if(!battle||battle.combatRulesVersion>=53)return battle;
 const changed=new Set(['transformation','minor-veil','clone-technique','substitution','sweeping-kick','driving-strike','guard-break','shuriken-fan','crosscut','staff-sweep','chakra-focus','static-touch','spark-needle','false-sound','distracting-image','senbon-pin','mutant-form-intimidate','ember-shot']);
 const definitions=new Map(Object.values(TECHNIQUE_LIBRARY).map(a=>[a.id,a]));
 const combatants=battle.combatants.map(actor=>{
  const actions=actor.actions.map(action=>{
   const current=definitions.get(action.id);if(!current||!changed.has(action.id))return action;
   if(['transformation','false-sound','distracting-image','minor-veil'].includes(action.id))return actor.side==='ally'?decorateActionWithProficiency(actor,{...current}):{...current};
   return {...action,area:current.area,maxTargets:current.maxTargets,effect:current.effect,cooldown:current.cooldown,debuff:current.debuff,description:current.description,...(current.cost===0?{cost:0}:{} )};
  });
  const known=actor.sourceStudent?.visible?.techniques||actor.jonin?.knownTechniques||[];
  if(known.includes('Transformation')&&!actions.some(a=>a.id==='transformation'))actions.push(decorateActionWithProficiency(actor,{...TECHNIQUE_LIBRARY.Transformation}));
  const casting=actor.casting&&!actor.casting.rolledAction&&['false-sound','distracting-image','minor-veil','static-touch'].includes(actor.casting.actionId)?{...actor.casting,rolledAction:{...actor.actions.find(a=>a.id===actor.casting.actionId)}}:actor.casting;
  return {...actor,actions,...(casting?{casting}:{})};
 });
 let gauge=battle.gauge;
 if(!gauge){
  const alive=combatants.filter(a=>a.hp>0).map(a=>a.id);
  const queued=[...new Set([...(battle.order||[]).slice(battle.turnIndex||0),...(battle.order||[]),...alive])].filter(id=>alive.includes(id));
  gauge={clock:0,readyAt:Object.fromEntries(queued.map((id,i)=>[id,i*.25])),turns:{}};
  return {...battle,combatants,gauge,order:queued,turnIndex:0,combatRulesVersion:53};
 }
 return {...battle,combatants,gauge,combatRulesVersion:53};
}

// Refresh the revised existing command in checkpoints already upgraded to v53.
// Keep active cooldown counters, pending casts and every battle resource intact.
function refreshGuardBreak(battle){
 const next=upgradeLegacyCombatRules(battle);if(!next)return next;
 const current=TECHNIQUE_LIBRARY['Guard Break'];let changed=false;
 const combatants=next.combatants.map(actor=>{
  let actorChanged=false;const actions=actor.actions.map(action=>{
   if(action.id!=='guard-break'||action.cooldown===current.cooldown&&action.cost===0&&action.tags?.includes('Melee')&&action.description===current.description)return action;
   changed=true;actorChanged=true;return {...action,cost:0,cooldown:current.cooldown,tags:[...current.tags],description:current.description};
  });return actorChanged?{...actor,actions}:actor;
 });return changed?{...next,combatants}:next;
}


// Refresh only revised command metadata. Existing knowledge and battle state stay
// in place; a paid cast keeps its original action snapshot, costs and timing.
function refreshDisruptionCommands(battle){
 const next=refreshGuardBreak(battle);if(!next)return next;
 const revised=new Map(['Kunai Feint','Static Touch'].map(label=>{const a=TECHNIQUE_LIBRARY[label];return [a.id,a];}));
 let changed=false;
 const combatants=next.combatants.map(actor=>{
  let actorChanged=false;
  const actions=actor.actions.map(action=>{
   const current=revised.get(action.id);
   if(!current||action.damageScale===current.damageScale&&action.cooldown===current.cooldown&&action.description===current.description&&JSON.stringify(action.debuff)===JSON.stringify(current.debuff))return action;
   actorChanged=true;
   const updated={...action,cost:current.cost,originalCost:current.cost,cooldown:current.cooldown,damageScale:current.damageScale,debuff:current.debuff,description:current.description,tags:[...current.tags]};
   return actor.side==='ally'?decorateActionWithProficiency(actor,updated):updated;
  });
  if(!actorChanged)return actor;
  changed=true;
  const cast=actor.casting,oldAction=cast&&!cast.rolledAction&&revised.has(cast.actionId)&&actor.actions.find(a=>a.id===cast.actionId);
  return {...actor,actions,...(oldAction?{casting:{...cast,rolledAction:{...oldAction}}}:{})};
 });
 return changed?{...next,combatants}:next;
}

// Reconcile existing commands without re-pricing or re-rolling them.
// Already-paid casts retain their committed definition, including legacy targeting.
export function upgradeCombatRules(battle){
 const next=refreshDisruptionCommands(battle);if(!next)return next;
 const revised=new Map(['False Sound','Distracting Image','Minor Veil','Transformation','Clone Technique','Substitution','Straight Punch','Kunai Throw','Genjutsu Release']
  .map(label=>{const a=TECHNIQUE_LIBRARY[label];return [a.id,a];}));
 let changed=false;
 const combatants=next.combatants.map(actor=>{
  let actorChanged=false;
  const actions=actor.actions.map(action=>{
   if(action.id===LOW_SWEEP.id&&!action.canonicalTrip){
    actorChanged=true;
    const updated={
     ...action, sourceId:LOW_SWEEP.sourceId, sourceName:LOW_SWEEP.sourceName, canonicalTrip:true,
     menu:LOW_SWEEP.menu, tab:LOW_SWEEP.tab,
     tags:[...new Set([...(action.tags||[]),...LOW_SWEEP.tags])], description:LOW_SWEEP.description,
    };
    delete updated.debuff;
    return updated;
   }
   if(action.id===LOW_SWEEP.id&&(action.menu!==LOW_SWEEP.menu||action.tab!==LOW_SWEEP.tab)){
    actorChanged=true;
    return {...action,menu:LOW_SWEEP.menu,tab:LOW_SWEEP.tab};
   }
   const current=revised.get(action.id);
   if(!current)return action;
   const foundation=current.sourceName&&current.rank==='E'?{sourceId:current.sourceId,sourceName:current.sourceName,rank:current.rank}:{};
   if(action.description===current.description&&JSON.stringify(action.tags)===JSON.stringify(current.tags)&&
      Object.entries(foundation).every(([key,value])=>action[key]===value))return action;
   actorChanged=true;
   return {...action,...foundation,tags:[...current.tags],description:current.description};
  });
  if(!actorChanged)return actor;
  changed=true;
  const cast=actor.casting,oldAction=cast&&!cast.rolledAction&&revised.has(cast.actionId)&&actor.actions.find(a=>a.id===cast.actionId);
  return {...actor,actions,...(oldAction?{casting:{...cast,rolledAction:{...oldAction}}}:{})};
 });
 return changed?{...next,combatants}:next;
}
