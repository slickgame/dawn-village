import {applyCondition,hasCondition} from './combatConditions.js';
import {sealE,chakraOutput,dampeningFactor} from './sealing.js';
import {absorbSummonBarrier} from './summonGuard.js';
import {fireIntensity,fireDurationLoss} from './fireEnvironment.js';
const boundaries=['Front-Mid','Mid-Back'];
export const fireBoundaryChoice=a=>boundaries.includes(a?.fireBoundaryChoice)?a.fireBoundaryChoice:'Front-Mid';
export const activeFireWalls=s=>(s?.combatants||[]).flatMap(a=>a.hp>0?(a.fireWalls||[]).filter(f=>Number(a.conditionTurn||0)<f.until-fireDurationLoss(s)):[]);
export function placeFireWall(a,m,logs=[]){
 const boundary=m.committedFireBoundary||fireBoundaryChoice(a);if(!boundaries.includes(boundary))return false;
 const revision=Number(a.fireWallRevision||0)+1;a.fireWallRevision=revision;
 const power=chakraOutput(a,{...m,basePower:8},8*(1+.004*sealE(a.stats?.Control)+.003*sealE(a.disciplines?.Ninjutsu)));
 a.fireWalls=[{id:a.id+':fire-wall:'+revision,ownerId:a.id,side:a.side==='ally'?'enemy':'ally',boundary,until:Number(a.conditionTurn||0)+3,power}];
 logs.push(a.name+' places Fire Wall at enemy '+boundary+' for two subsequent own turns.');return true;
}
// Called once for each adjacent crossing; the shared movement revision prevents
// the outer timeline wrapper replaying exposure already applied by a path helper.
export function applyFireCrossing(s,a,from,to,logs=[],roll=Math.random){
 const fields=activeFireWalls(s);if(!fields.length||from===to||a.hp<=0)return;
 a.trapMovementRevision=Number(a.trapMovementRevision||0)+1;
 const boundary=[from,to].sort((x,y)=>['Front','Mid','Back'].indexOf(x)-['Front','Mid','Back'].indexOf(y)).join('-');
 for(const f of fields.filter(f=>f.side===a.side&&f.boundary===boundary)){
  const wet=hasCondition(a,'wet'),incoming=Math.round(f.power*fireIntensity(s,to)*(wet?.75:1)*dampeningFactor(s,a,{element:'Fire'}));
  const damage=Math.min(a.hp,absorbSummonBarrier(a,incoming,logs,s,{element:'Fire',zone:true,tags:['Zone']}));
  a.hp-=damage;if(damage)a.disguise=null;
  if(damage>0&&a.hp>0&&!wet&&!a.burnImmune&&roll()<.3)Object.assign(a,applyCondition(a,'burn','chakra',{turns:2}));
  logs.push(a.name+' crosses Fire Wall at '+boundary+': '+damage+' Fire HP damage.');
  if(a.hp<=0){a.pose='ko';break;}
 }
}
