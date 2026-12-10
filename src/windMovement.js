import {applyToolEntry} from './toolFields.js';
import {sealingAnchorReady} from './sealing.js';
import {formationBandOf,formationMovementBlocked} from './formation.js';
import {distanceRecovery,illusionStat} from './illusionStats.js';
const bands=['Front','Mid','Back'];
const crossing=(entry,side,from,to)=>entry.active!==false&&(!entry.side||entry.side===side)&&((entry.from===from&&entry.to===to)||(entry.to===from&&entry.from===to));
export function windPath(state,actor,to){
 const from=formationBandOf(actor),start=bands.indexOf(from),end=bands.indexOf(to);
 if(end<0||start===end)return null;
 const path=[];for(let i=start;i!==end;i+=Math.sign(end-start))path.push({from:bands[i],to:bands[i+Math.sign(end-start)]});
 if(path.some(p=>(state?.formationBlockedBoundaries||[]).some(b=>b.blocked!==false&&crossing(b,actor.side,p.from,p.to))))return null;
 return path;
}
export function gustStepBand(actor){return bands.includes(actor?.gustStepBandChoice)?actor.gustStepBandChoice:formationBandOf(actor)==='Front'?'Mid':'Front';}
export function gustStepPlan(state,actor,action={}){
 if(!actor||actor.hp<=0||formationMovementBlocked(actor))return null;
 const to=action.committedGustBand||gustStepBand(actor),path=windPath(state,actor,to);
 if(!path||Number(actor.formationShiftBandsThisTurn||0)+path.length>2)return null;
 return {to,path,recovery:path.length*distanceRecovery(actor)};
}
export function pullDestination(state,target){
 const to=bands[bands.indexOf(formationBandOf(target))-1];
 if(!to||target.forcedMovementImmune||target.forcedFormationMovementBlocked||formationMovementBlocked(target,{forced:true})||target.anchored||target.conditions?.anchored?.remaining>0||!windPath(state,target,to))return null;
 return to;
}
export function windPullChance(actor,target,base=60){
 if(target.controlImmune)return 0;
 const pressure=Number(actor.stats?.Control||50)*.6+Number(actor.disciplines?.Ninjutsu||50)*.4;
 const resistance=Number(target.stats?.Strength||50)*.45+Number(target.stats?.Agility||50)*.35+illusionStat(target,'Resolve')*.2;
 const size=target.summonSize||target.size;
 const sizePenalty=size==='Giant'?35:size==='Large'?20:0;
 const anchor=target.anchored||target.conditions?.anchored?.remaining>0?20:0;
 return Math.round(Math.max(10,Math.min(90,base+(pressure-resistance)*.25-sizePenalty-anchor-Number(target.forcedMovementResistance||0))));
}
// Applies only to a cloned combatant. Authored hazards have side/from/to/damage.
// Cross each boundary in order, stopping if a hazard incapacitates the mover.
export function moveThroughWindPath(state,actor,to,logs=[],roll=Math.random){
 const path=windPath(state,actor,to);if(!path)return 0;
 let crossed=0;
 for(const step of path){
  actor.formationBand=step.to;crossed++;
  const wireBound=applyToolEntry(state,actor,step.from,step.to,logs,roll);
  for(const hazard of state?.formationBoundaryHazards||[]){if(!crossing(hazard,actor.side,step.from,step.to))continue;
   const damage=Math.min(actor.hp,Math.max(0,Math.round(Number(hazard.damage)||0)));actor.hp-=damage;
   if(damage){actor.disguise=null;logs.push(`${actor.name} takes ${damage} boundary hazard damage entering ${step.to}.`);}
  }
  if(actor.hp<=0){actor.pose='ko';logs.push(`${actor.name} is knocked out while crossing the boundary.`);break;}
  if(wireBound)break;
 }
 return crossed;
}
export function windMoveRead(state,actor,target,action){
 if(action.pullChance){const to=sealingAnchorReady(target)?null:pullDestination(state,target);return `${windPullChance(actor,target,action.pullChance)}% Pull contest after delivery · ${to?`move to ${to}`:'Delay 10 if successful'} · boundary hazards apply`;}
 if(action.id==='gale-front')return 'Positive HP damage: 60% base push contest toward Back; blocked movement has no fallback. Boundary hazards apply.';
 return action.description;
}

