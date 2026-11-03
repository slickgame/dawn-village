// Staged damage phase, NOT a complete settlement adapter. No `ok:true` return:
// callers must finish Pull/BurnII/zone before closing the whole settlement.
import {sealE as E,dampeningFactor,suppressedOutput} from './sealing.js';
import {damageFactor,defenseFactor,wetMultiplier,directHitConditions,hasCondition} from './combatConditions.js';
import {guardDamage,divertToClone,substituteHit} from './academyDefenses.js';
import {absorbSummonBarrier} from './summonGuard.js';
import {absorbBandWall,wallClock} from './bandWalls.js';
import {painSuppressionDamage} from './medicalSupport.js';
import {sensoryVisibleTo} from './sensory.js';
import {activeOil,oilAt,consumeOil} from './oilTerrain.js';
import {fireIntensity} from './fireEnvironment.js';

export const FIRESTORM_DAMAGE_POLICY=Object.freeze({areaEfficiency:.8,baseHit:72,criticalMultiplier:1}); // WORKING, not locked source values.
const action=Object.freeze({id:'firestorm-vortex',sourceId:'COM-001',label:'Firestorm Vortex',element:'Fire',formula:'ninjutsu',category:'Ninjutsu',targetType:'enemy',basePower:28,area:true,tags:['Ninjutsu','Fire Release','Ranged','AoE']});
const find=(s,id)=>s.combatants.find(a=>a.id===id);
const valid=n=>typeof n==='number'&&Number.isFinite(n);
const band=a=>a.formationBand||'Front';
export function firestormHitChance(reservation,target){
 const execution=reservation.math?.averageExecution;
 if(!valid(execution))throw new Error('Missing committed execution.');
 return Math.max(5,Math.min(95,72+.15*execution-.15*E(target.stats?.Agility)));
}

// Mutates only a caller-owned draft. Invoke inside an atomic parent transaction.
export function resolveFirestormDamage(draft,settlement,roll){return damagePhase(draft,settlement,roll,action);}
function damagePhase(draft,settlement,roll,packetAction){
 const action=packetAction;
 const r=draft.firestormReservations?.find(r=>r.id===settlement.id),p=settlement.payload;
 if(!r||r.status!=='succeeded'||settlement.status!=='succeeded'||p?.kind!=='fusion'||p.resultId!=='COM-001'||p.fullComponents!==false||!valid(p.unmitigatedBudget)||p.unmitigatedBudget<0||p.unmitigatedBudget!==r.math?.unmitigatedBudget)throw new Error('Invalid fusion damage commitment.');
 if(!Array.isArray(p.targetIds)||!p.targetIds.length||p.targetIds.length>3||new Set(p.targetIds).size!==p.targetIds.length||p.targetIds.some(id=>!r.targetIds.includes(id))||p.targetBand!==r.targetBand||p.boundary!==r.boundary)throw new Error('Invalid committed damage targets.');
 const fingerprint=JSON.stringify(settlement),prior=draft.firestormDamageReceipts?.[r.id];
 if(prior){if(prior.fingerprint!==fingerprint)throw new Error('Damage commitment changed.');return {...structuredClone(prior.result),alreadyApplied:true};}
 const a=find(draft,r.primerId),b=find(draft,r.partnerId);
 if(!a||!b||a.side!==b.side)throw new Error('Missing or incompatible fusion participants.');
 if(typeof roll!=='function')throw new Error('Explicit replayable random source required.');
 const sample=()=>{const n=roll();if(!valid(n)||n<0||n>=1)throw new Error('Invalid damage random sample.');return n;};
 const outgoing=[a,b].reduce((sum,c)=>sum+damageFactor(c,action)*suppressedOutput(c)*(c.weakened>0?.7:1),0)/2;
 const results=[],logs=[],oils=activeOil(draft),spentOil=new Set();
 for(const id of p.targetIds){
  const t=find(draft,id);
  if(!t||t.hp<=0||t.side===a.side||band(t)!==p.targetBand||!sensoryVisibleTo(a,t)||!sensoryVisibleTo(b,t)){results.push({id,outcome:'ineligible',damage:0});continue;}
  const wet=hasCondition(t,'wet');
  Object.assign(t,divertToClone(t,action,sample).target); // area clears decoy without diversion RNG
  const hitChance=firestormHitChance(r,t);
  if(sample()*100>=hitChance){results.push({id,outcome:'miss',damage:0,hitChance,wasWet:wet});continue;}
  const variance=.88+.24*sample();
  const fire=action.element==='Fire',intensity=fire?fireIntensity(draft,band(t)):1;
  const exposedOil=fire&&intensity>0?oilAt(oils,t):[];
  let damage=intensity===0?0:Math.max(1,Math.round(p.unmitigatedBudget*.8*outgoing*intensity*(exposedOil.length?1.15:1)*Math.max(0,defenseFactor(t,action))*wetMultiplier(t,action)*variance));
  damage=absorbBandWall(draft.bandWalls,t,action,damage,wallClock(draft),logs);
  damage=Math.max(0,Math.round(guardDamage(t,action,damage)));
  const escape=substituteHit(t,action,damage);Object.assign(t,escape.target);
  if(escape.escaped){results.push({id,outcome:'substituted',damage:0,hitChance,wasWet:wet});continue;}
  for(const field of exposedOil)spentOil.add(field.id);
  t.guarding=false;t.guardSource=null;
  damage=absorbSummonBarrier(t,damage,logs,draft,action);
  damage=Math.round(damage*dampeningFactor(draft,t,action));
  damage=painSuppressionDamage(t,damage,{consume:true});
  damage=Math.min(t.hp,Math.max(0,damage));t.hp-=damage;
  Object.assign(t,directHitConditions(t,action,damage));
  if(t.hp<=0)t.pose='ko';
  results.push({id,outcome:'hit',damage,hitChance,wasWet:wet,survived:t.hp>0});
  logs.push(`${t.name||id} takes ${damage} Firestorm HP damage.`);
 }
 consumeOil(draft.combatants,spentOil);
 draft.log=[...(draft.log||[]),...logs].slice(-40);
 const result={damageResolved:true,ridersPending:true,targets:results,alreadyApplied:false};
 draft.firestormDamageReceipts={...draft.firestormDamageReceipts,[r.id]:{fingerprint,result:structuredClone(result)}};
 return result;
}

// Reuse the exact packet defenses, but only a 60% Vacuum budget; temporary
// calculation records are not added to the real reservation/settlement ledger.
export function resolveReducedVacuum(draft,reservation,actor,roll){
 const budget=8*(1+E(actor.stats?.Control)/100)*(1+.004*E(actor.disciplines?.Ninjutsu))*.6/.8;
 const id=reservation.id+':partial-wind';
 const r={...reservation,id,status:'succeeded',primerId:actor.id,partnerId:actor.id,math:{averageExecution:.5*E(actor.stats?.Control)+.2*E(actor.stats?.Perception)+.3*E(actor.disciplines?.Ninjutsu),unmitigatedBudget:budget}};
 const p={kind:'fusion',resultId:'COM-001',fullComponents:false,unmitigatedBudget:budget,targetIds:r.targetIds.slice(0,2),boundary:r.boundary,targetBand:r.targetBand};
 const temp={...draft,firestormReservations:[r]};
 const result=damagePhase(temp,{id,status:'succeeded',payload:p},roll,{...action,id:'vacuum-pull',element:'Wind',basePower:8,tags:['Ninjutsu','Wind Release','Ranged','AoE']});
 draft.log=temp.log;draft.firestormDamageReceipts=temp.firestormDamageReceipts;
 return result;
}
