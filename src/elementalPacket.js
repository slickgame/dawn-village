import {absorbBandWall,wallClock} from './bandWalls.js';
import {absorbSummonBarrier} from './summonGuard.js';
import {substituteHit} from './academyDefenses.js';
import {dampeningFactor} from './sealing.js';
import {directHitConditions,wetMultiplier,defenseReduction} from './combatConditions.js';
import {defenseVulnerability} from './expansionCombat.js';
import {painSuppressionDamage} from './medicalSupport.js';
import {flowingGuardReduction} from './canonicalWater.js';
import {stoneArmorReduction} from './canonicalEarth.js';
// Shared direct elemental packet: intercept pools precede personal mitigation.
// Caller owns the draft and supplies the already-scaled/rolled budget.
export function resolveElementalPacket(s,target,action,budget,logs=[],{mitigation=0,damageTaken=1,applyHP=true,critical=false,measureGuard=false}={}){
 if(!Number.isFinite(budget)||budget<0||!Number.isFinite(mitigation)||mitigation<0||mitigation>1||!Number.isFinite(damageTaken)||damageTaken<0)throw new TypeError('Invalid elemental packet');
 let spill=absorbBandWall(s.bandWalls,target,action,budget,wallClock(s),logs,{precise:true});
 spill=absorbSummonBarrier(target,spill,logs,s,action);
 if(spill<=0)return {damage:0,absorbed:true};
 const ordinary=!target.guardSource||target.guardSource==='guard';
 const bypass=action.bypassGuard||action.tags?.includes('Bypass Guard')||ordinary&&(action.bypassOrdinaryGuard||action.id==='guard-break');
 const guard = target.guarding && !bypass ? .7 : 1;
 // Generic Defense Up is physical-only in the canonical profile. Explicit
 // contact/projectile wards retain their existing eligibility checks.
 const ward=target.conditions?.['defense-up'];
 const physical=['weapon','taijutsu'].includes(action.formula);
 const defended=Math.max(stoneArmorReduction(target,action),flowingGuardReduction(target,action),ward?.contactOnly||ward?.projectileOnly?defenseReduction(target,action):physical&&ward?.remaining>0?.1:0);
 const scaled=spill*(1-mitigation)*(1-defended)*(1+defenseVulnerability(target,action))*guard*damageTaken*dampeningFactor(s,target,action)*wetMultiplier(target,action);
 const predicted=painSuppressionDamage(target,scaled,{precise:true});
 const incoming=Math.round(Math.max(spill*.2,predicted));
 const escape=substituteHit(target,action,incoming,{critical});Object.assign(target,escape.target);if(escape.escaped)return {damage:0,substituted:true};
 const guardReducedDamage=measureGuard&&guard<1&&incoming<Math.round(Math.max(spill*.2,
  painSuppressionDamage(target,scaled/guard,{precise:true})));
 painSuppressionDamage(target,scaled,{consume:true,precise:true});
 target.guarding=false;target.guardSource=null;
 const damage=Math.min(target.hp,Math.max(0,incoming));
 // Ordinary combat owns HP, reveal, interruption and hit riders. Defenses are
 // still consumed on its detached draft; do not apply HP/conditions twice.
 if(applyHP){target.hp-=damage;Object.assign(target,directHitConditions(target,action,damage));if(target.hp<=0)target.pose='ko';}
 return {damage,spill,...(guardReducedDamage?{guardReducedDamage:true}:{})};
}
