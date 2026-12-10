import {formationBandOf,formationMovementBlocked} from './formation.js';
import {windPath,moveThroughWindPath} from './windMovement.js';
import {hasCondition,meterSpeed} from './combatConditions.js';
import {conscious} from './summonSupport.js';
import {applyInstantAdvance} from './instantDelay.js';
const bite={category:'Taijutsu',type:'Taijutsu',formula:'taijutsu',pose:'attack',targetType:'enemy',handSigns:0,tags:['Summon','Contact']};
const order={category:'Tactics',type:'Tactics',formula:'support',pose:'cast',targetType:'ally',handSigns:0,basePower:0,accuracyBase:100,commandSupport:true,bandTargets:true,friendlyBand:true,maxTargets:2,tags:['Summon']};
export const GENTO_ACTIONS=[
 {id:'gento-leaders-scent',label:"Leader's Scent",category:'Tactics',type:'Tactics',formula:'support',pose:'cast',targetType:'enemy',effect:'mark-prey',cost:8,handSigns:0,cooldown:3,basePower:0,accuracyBase:100,bandTargets:true,anyEnemyBand:true,maxTargets:3,tags:['Summon'],description:'Mark up to 3 currently targetable enemies across bands for 2 target turns. No damage, Revealed or extra information. Chakra 8, CD3.'},
 {...bite,id:'gento-alpha-fang',label:'Alpha Fang',cost:0,cooldown:0,basePower:17,accuracyBase:87,accuracyBonusIfCondition:{id:'mark-prey',bonus:10},freeAdvanceIfCondition:'mark-prey',description:'Contact Power17/Accuracy87. Marked Prey: +10 aim and first required one-band auto-advance free. Normal screening; no damage bonus.'},
 {...order,id:'gento-pursuit-order',label:'Pursuit Order',effect:'hunt-order',cost:7,cooldown:2,remoteSupport:true,anyFriendlyBand:true,maxTargetBands:3,description:'Up to 2 other conscious allies across bands gain Hunt Order until their next turn ends. Next Contact/Reach attempt against Marked Prey: +10 aim, first required one-band auto-advance free; spent hit or miss. Chakra7, CD2.'},
 {...order,id:'gento-pack-guard',label:'Pack Guard',effect:'pack-guard',cost:7,cooldown:3,description:'Up to 2 other conscious allies in Gento’s band share ONE direct-packet redirect to Gento until his next main action. Marked attacker: 20% less redirected HP damage. No AoE, zone or Protect bypass. Chakra7, CD3.'}
];
export function clearPackGuard(combatants,id){for(const a of combatants){if(a.id===id)a.packGuard=null;if(a.conditions?.protect?.source==='pack-guard'&&a.conditions.protect.protectorId===id)a.conditions=Object.fromEntries(Object.entries(a.conditions).filter(([k])=>k!=='protect'));}}
export const KAGEO_ACTIONS=[
 {id:'kageo-double-scent',label:'Double Scent',category:'Tactics',type:'Tactics',formula:'support',pose:'cast',targetType:'enemy',effect:'mark-prey',cost:5,handSigns:0,cooldown:2,basePower:0,accuracyBase:100,bandTargets:true,anyEnemyBand:true,maxTargets:2,tags:['Summon'],description:'Select up to2 currently targetable enemies across bands. Mark Prey for2 target turns;no damage,Revealed or extra information. Costs5 own Chakra,CD2.'},
 {...bite,id:'kageo-pack-fang',label:'Pack Fang',cost:0,cooldown:0,basePower:13,accuracyBase:86,accuracyBonusIfCondition:{id:'mark-prey',bonus:10},freeAdvanceIfCondition:'mark-prey',description:'Contact Power13/Accuracy86. Marked Prey grants10 Accuracy and first required one-band auto-advance costs0 recovery. Normal Front screening;no damage bonus.'},
 {...bite,id:'kageo-hounding-rush',label:'Hounding Rush',cost:4,cooldown:2,basePower:10,accuracyBase:88,houndingRush:true,description:'Contact Power10/Accuracy88. Against Marked Prey,optionally retreat one allied band after the attack without ordinary recovery. Movement blocks/limits/hazards apply;no Guard/Evasion. Costs4 own Chakra,CD2.'}
];
export function chooseKageoRetreat(s,id,enabled){const a=s.combatants.find(a=>a.id===id);if(a?.summonId!=='SUM-024'||a.side!=='ally'||a.hp<=0||a.casting||s.winner)return s;return {...s,combatants:s.combatants.map(a=>a.id===id?{...a,summonReactions:{...a.summonReactions,houndingRetreat:!!enabled}}:a)};}
export function houndingRetreat(s,a,marked,enabled,logs=[]){const to={Front:'Mid',Mid:'Back'}[formationBandOf(a)];if(!marked||!enabled||!conscious(a)||!to||formationMovementBlocked(a)||Number(a.formationShiftBandsThisTurn||0)>=2||!windPath(s,a,to))return;const n=moveThroughWindPath(s,a,to,logs);a.formationShiftBandsThisTurn=Number(a.formationShiftBandsThisTurn||0)+n;if(n)logs.push(`${a.name} uses the optional Hounding Rush retreat.`);}
export function packMomentum(s,attacker,target,action,damage,logs=[]){
 if(!(damage>0)||!conscious(attacker)||attacker.side===target.side||!hasCondition(target,'mark-prey')||action.damageOverTime||action.environmental||action.fixedSecondary||action.zone||action.tags?.includes('Zone'))return;
 for(const dog of s.combatants.filter(a=>a.summonId==='SUM-024'&&a.side===attacker.side&&a.id!==attacker.id&&conscious(a))){
  const turn=Number(dog.conditionTurn||0);if(dog.summonPerTurnFlags?.packMomentumTurn===turn||s.order?.[s.turnIndex]===dog.id)continue;
  dog.summonPerTurnFlags={...dog.summonPerTurnFlags,packMomentumTurn:turn};
  const clock=Math.max(Number(s.gauge?.clock||0),Number(s.gauge?.readyAt?.[s.order?.[s.turnIndex]]||0));
  const points=applyInstantAdvance(s.gauge,dog,15,meterSpeed(dog),clock);
  logs.push(`${dog.name}: Pack Momentum advances ${points} gauge points (once between own turns).`);
 }
}
