import {clearPackGuard} from './dogAdvanced.js';
import {sanctuaryOwner} from './sanctuarySlug.js';
import {barrierEnvelope} from './puppetEffects.js';
import {absorbChakraGuard} from './chakraDefense.js';
import { conscious } from './summonSupport.js';
import { formationBandOf, formationMode, formationPlanForAction } from './formation.js';
import { hasCondition, removeCondition } from './combatConditions.js';
const ready=(actor,key,cost)=>conscious(actor)&&!actor.casting&&!actor.actionLocked&&actor.chakra>=cost&&!Number(actor.cooldowns?.[key]||0);
const direct=action=>action?.targetType==='enemy'&&action.basePower>0&&!action.area&&!action.zone&&!action.counterattack&&!action.tags?.some(t=>['AoE','Area','Zone'].includes(t));
const interceptable=action=>direct(action)&&!action.bypassProtect&&!action.bypassInterception&&!action.tags?.includes('Bypass Protect');
export function chooseRokuReactions(state,id,patch){
 const actor=state?.combatants?.find(a=>a.id===id);
 if(!actor||actor.summonId!=='SUM-018'||actor.side!=='ally'||!conscious(actor)||state.winner)return state;
 const allowed=Object.fromEntries(['intercept','riposte'].filter(k=>typeof patch?.[k]==='boolean').map(k=>[k,patch[k]]));
 return {...state,combatants:state.combatants.map(a=>a.id===id?{...a,summonReactions:{...a.summonReactions,...allowed}}:a)};
}
export function spendReaction(actor,key,cost){
 actor.chakra-=cost;
 // Reactions occur outside Roku's turn; two future Roku turn completions.
 actor.cooldowns={...actor.cooldowns,[key]:2};
}
export function routeSummonPacket(combatants,attacker,intended,action,logs=[]){
 const original={target:intended,markedGuard:false};if(!interceptable(action))return original;
 const protect=intended.conditions?.protect;
 let guard=hasCondition(intended,'protect')?combatants.find(a=>a.id===protect.protectorId):null;
 if(!conscious(guard)||guard.id===intended.id||guard.side!==intended.side||guard.casting||guard.actionLocked||formationBandOf(guard)!==formationBandOf(intended))guard=null;
 if(guard&&protect.source==='pack-guard'&&guard.packGuard?.active){clearPackGuard(combatants,guard.id);logs.push(`${guard.name} spends the shared Pack Guard charge.`);return {target:guard,sharedPackGuard:true,markedGuard:hasCondition(attacker,'mark-prey')?.8:false};}
 if(guard&&protect.source==='loyal-rush'){
  Object.assign(intended,removeCondition(intended,'protect'));
  logs.push(`${guard.name} uses Loyal Rush to intercept the attack on ${intended.name}.`);
  return {target:guard,markedGuard:hasCondition(attacker,'mark-prey')?.85:false};
 }
 if(formationMode(action)!=='contact')return original;
 guard=combatants.find(a=>a.id!==intended.id&&a.side===intended.side&&a.summonId==='SUM-018'&&a.summonReactions?.intercept&&formationBandOf(a)===formationBandOf(intended)&&ready(a,'roku-guardstaff-intercept',3));
 if(!guard||!conscious(intended))return original;
 spendReaction(guard,'roku-guardstaff-intercept',3);logs.push(`${guard.name} uses Guardstaff Intercept to protect ${intended.name}.`);
 return {target:guard,markedGuard:false};
}
export function absorbSummonBarrier(target,damage,logs=[],state=null,action={}){
 damage=absorbChakraGuard(target,damage,logs);
 if(action.bypassBarrier||action.tags?.includes('Bypass Barrier'))return damage;
 const owner=sanctuaryOwner(state,target,action),ward=owner?.sanctuaryWard,b=target.conditions?.barrier;
 const personal=hasCondition(target,'barrier')?Number(b.integrity||0):0,integrity=Math.max(personal,Number(ward?.integrity||0));
 if(integrity<=0||damage<=0)return damage;
 const absorbed=Math.min(damage,integrity);
 if(ward)owner.sanctuaryWard={...ward,integrity:Math.max(0,ward.integrity-absorbed)};
 if(personal>0){target.conditions={...target.conditions,barrier:b.layers?barrierEnvelope(b,b.layers.map(l=>({...l,integrity:Math.max(0,l.integrity-absorbed)}))):{...b,integrity:b.integrity-absorbed}};if(!target.conditions.barrier||target.conditions.barrier.integrity<=0)delete target.conditions.barrier;}
 logs.push(`${target.name}'s ${ward?'shared/personal ':''}Barrier absorbs ${absorbed} damage.`);
 return damage-absorbed;
}
export function riposteAction(state,roku,attacker,trigger){
 if(roku.summonId!=='SUM-018'||!roku.summonReactions?.riposte||!direct(trigger)||formationMode(trigger)!=='contact'||!ready(roku,'roku-staff-riposte',2)||!conscious(attacker)||attacker.targetable===false||attacker.hidden||hasCondition(attacker,'hidden'))return null;
 const action={id:'roku-staff-riposte-hit',label:'Staff Riposte',category:'Weapon Arts',type:'Weapon Arts',cost:0,cooldown:0,handSigns:0,targetType:'enemy',formula:'taijutsu',pose:'attack',basePower:8,accuracyBase:88,counterattack:true,tags:['Weapon Arts','Reach','Staff','Summon']};
 const p=formationPlanForAction(state,roku,action,attacker);
 return p.legal&&!p.bandsMoved?action:null;
}

