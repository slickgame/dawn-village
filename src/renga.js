import {formationBandOf,formationMovementBlocked} from './formation.js';
import {windPath,moveThroughWindPath} from './windMovement.js';
import {physicalControlContest,routePhysicalProtect,physicalDeliveryBlocked} from './summonPhysicalControl.js';
import {sensoryVisibleTo} from './sensory.js';
import {disguiseRedirect,disguisePenalty,consumeDisguise} from './transformation.js';
import {divertToClone} from './academyDefenses.js';
import {consumeSealingAnchor} from './sealing.js';
import {hasCondition,meterSpeed} from './combatConditions.js';
import {applyInstantDelay} from './instantDelay.js';
import {shedBonus,spendShed,shedRetreat} from './snakeAdvanced.js';
const base={category:'Taijutsu',type:'Taijutsu',formula:'taijutsu',pose:'attack',targetType:'enemy',handSigns:0,tags:['Summon','Contact']};
export const RENGA_ACTIONS=[
 {...base,id:'renga-snare',label:"Predator’s Snare",category:'Tactics',type:'Tactics',formula:'support',effect:'renga-snare',cost:7,cooldown:3,basePower:0,baseApplication:82,tags:['Summon','Ranged','Direct Control'],description:'82 base application against one enemy in any band. On success,move Renga Front free,drag target to Front up to2 bands,then Bind1 target turn. Blocked/Anchored pull:Delay15,no Bind. Costs7 own Chakra,CD3.'},
 {...base,id:'renga-crushing-coil',label:'Crushing Coil',cost:5,cooldown:1,basePower:18,accuracyBase:82,crushingCoil:true,description:'Contact Power18/Accuracy82. Currently Bound target:+25% final damage. Costs5 own Chakra,CD1. Does not extend Bind.'},
 {...base,id:'renga-tail-hammer',label:'Tail Hammer',cost:0,cooldown:0,basePower:16,accuracyBase:80,landedDelay:10,description:'Contact Power16/Accuracy80;landed Delay10. No Poison or Bind.'}
];
const rule={id:'renga-snare',summonId:'SUM-010',effect:'pull',range:'Ranged'};
const visible=(a,t)=>t&&t.hp>0&&t.side!==a.side&&['ally','enemy'].includes(t.side)&&t.targetable!==false&&!t.hidden&&sensoryVisibleTo(a,t);
export const isBound=a=>['bind','sealing-bind'].some(id=>hasCondition(a,id));
export const massBonus=(a,m={})=>m.ignoreForcedMovementResistance?0:a?.summonPassives?.includes('sanctuary-adhesion')?30:a?.summonPassives?.includes('colony-adhesion')?25:a?.summonPassives?.includes('ironcoil-mass')?20:0;
// Existing automatic displacements have no contest; this adapter gives mass a bounded resistance roll.
export const massAllows=(a,m={})=>!massBonus(a,m)||Math.random()*100>=massBonus(a,m);
export function snarePlan(s,a,t,m=RENGA_ACTIONS[0]){
 if(!a||a.summonId!=='SUM-010'||a.hp<=0||!visible(a,t))return null;
 const from=formationBandOf(a),count=['Front','Mid','Back'].indexOf(from);
 if(count&&(formationMovementBlocked(a)||Number(a.formationShiftBandsThisTurn||0)+count>2||!windPath(s,a,'Front')))return null;
 try{
  const route=routePhysicalProtect({state:s,actor:a,target:t,rule});
  let target=s.combatants.find(x=>x.id===route.targetId);target=disguiseRedirect(s.combatants,a,target,m);
  if(!visible(a,target))return null;
  const blocked=physicalDeliveryBlocked({target});
  const contest=physicalControlContest({actor:a,target,rule,baseApplication:82,disguiseAccuracyPenalty:disguisePenalty(a,target,m)});
  const chance=Math.max(0,contest.applicationChance-shedBonus(target,m)*.25);
  return {target,route,blocked,chance,bindStrength:contest.bindStrength,count};
 }catch(e){if(e instanceof RangeError||e instanceof TypeError)return null;throw e;}
}
export function executeSnare(s,a,t,m,logs,onEntry){
 const plan=snarePlan(s,a,t,m);if(!plan)return s;
 t=plan.target;for(const id of plan.route.consumeProtectFromIds){const ally=s.combatants.find(x=>x.id===id);ally.conditions={...ally.conditions};delete ally.conditions.protect;}
 const shed=spendShed(t,m,logs),diversion=plan.blocked?{target:t,diverted:false}:divertToClone(t,m,Math.random,a);Object.assign(t,diversion.target);
 if(!plan.blocked)consumeDisguise(t,a,m);
 const success=!plan.blocked&&!diversion.diverted&&Math.random()*100<plan.chance;
 if(!success){logs.push(`${m.label} fails to capture ${t.name}.`);if(shed)shedRetreat(s,t,true,logs);return s;}
 const before={...s,combatants:structuredClone(s.combatants)},moved=moveThroughWindPath(s,a,'Front',logs);a.formationShiftBandsThisTurn=Number(a.formationShiftBandsThisTurn||0)+moved;
 s=onEntry(before,s,a.id);a=s.combatants.find(x=>x.id===a.id);t=s.combatants.find(x=>x.id===t.id);
 if(a.hp<=0||formationBandOf(a)!=='Front'){logs.push('Snare capture stops before the pull: Renga cannot hold Front.');return s;}
 const from=formationBandOf(t),anchored=(from!=='Front'&&consumeSealingAnchor(t,logs))||t.anchored||hasCondition(t,'anchored');
 const blocked=from==='Front'||anchored||t.forcedMovementImmune||t.forcedFormationMovementBlocked||!windPath(s,t,'Front');
 if(blocked){const delay=applyInstantDelay(s.gauge,t,15,meterSpeed(t));logs.push(`${m.label}:no completed drag;Delay ${delay},no Bind.`);return s;}
 moveThroughWindPath(s,t,'Front',logs);
 if(t.hp>0&&formationBandOf(t)==='Front'&&!t.bindImmune&&!t.physicalControlImmune){
  const old=t.conditions?.bind;if(!(old?.remaining>0&&Number(old.strength||0)>plan.bindStrength)){const revision=Number(t.conditionRevision||0)+1;t.conditionRevision=revision;t.conditions={...t.conditions,bind:{source:'physical',remaining:Math.max(1,Number(old?.remaining||0)),revision,strength:plan.bindStrength,casterId:a.id}};}
  logs.push(`${t.name} is dragged to Front and Bound for1 target turn (stronger existing Bind retained).`);
 }
 return onEntry(before,s,t.id);
}
