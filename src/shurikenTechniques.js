import {sealE as E} from './sealing.js';
import {combatFamiliarityForThrowingTool, projectJoninThrowingCombatFamiliarity} from './throwingFamiliarity.js';
const base={category:'Weapon Arts',type:'Ninja Tools',branch:'Shuriken',cost:0,handSigns:0,combatUsable:true,toolsSpecialty:true,targetType:'enemy',pose:'ranged',formula:'weapon',weaponSkill:'Shuriken',requiredPriority:'Shuriken',requiredEquipment:['Shuriken'],canonicalProjectile:true,tags:['Ninja Tools','Shuriken','Ranged']};
export const SHURIKEN_CATALOGUE=[
 {...base,id:'shuriken-fan',sourceId:'PLN-TOOL-011',label:'Shuriken Fan',rank:'D',tp:1,cooldown:1,basePower:8,powerPerHit:8,accuracyBase:78,bandTargets:true,maxTargets:3,area:true,projectileCost:{Shuriken:4},description:'Spend4 carried shuriken once. Select1–3 visible enemies in one band: Power8 and78-base Accuracy per target. Clears decoys without revealing hidden enemies.'},
 {...base,id:'ricochet-shuriken',sourceId:'PLN-TOOL-012',label:'Ricochet Shuriken',rank:'C',tp:2,cooldown:1,basePower:16,powerPerHit:16,accuracyBase:80,ricochet:true,description:'Spend1 shuriken; Power16,80-base Accuracy. Requires a clear encounter-authored bank off a hard surface to the target. Ignores ordinary simple-cover Accuracy only, not smoke, Guard or Barrier.'},
 {...base,id:'projectile-multiplication',sourceId:'PLN-TOOL-015',label:'Projectile Multiplication Technique',rank:'A',tp:5,cost:16,handSigns:6,cooldown:4,basePower:24,powerPerHit:8,hitCount:3,accuracyBase:82,requires:'shuriken-storm',requiresNinjutsu:true,projectileCopies:true,bandTargets:true,anyEnemyBand:true,maxTargets:4,area:true,description:'Spend1 original shuriken and16 base Chakra;6 signs. Up to4 visible enemies receive3 Power8 attempts at82 base. Copies scale with Control and50/50 Ninjutsu/Shuriken. Only first selected target’s first physical projectile can deliver one prepared coating; copies cannot duplicate supplies.'},
 {...base,id:'shuriken-volley',sourceId:'PLN-TOOL-010',sourceAliases:['BUK-002'],label:'Shuriken Volley',rank:'D',tp:1,cooldown:1,basePower:25,powerPerHit:5,hitCount:5,randomAttempts:'volley',accuracyBase:84,description:'Spend5 carried shuriken. Roll1–5 attempts with probabilities10/25/30/25/10%; each rolls84-base Accuracy separately. Power5 per attempt. One prepared coating at most per technique.'},
 {...base,id:'crossfire-pattern',sourceId:'PLN-TOOL-013',label:'Crossfire Pattern',rank:'C',tp:2,cooldown:2,basePower:20,powerPerHit:10,hitCount:2,crossfire:true,accuracyBase:82,description:'Spend4 carried shuriken for two Power10 attacks at82-base Accuracy. If the first lands or is Guarded, the second gains+10 Accuracy. One prepared coating at most; no extra ammunition cost.'},
 {...base,id:'shuriken-storm',sourceId:'PLN-TOOL-014',label:'Shuriken Storm',rank:'B',tp:3,requires:'shuriken-volley',cooldown:3,basePower:21,powerPerHit:7,hitCount:3,randomAttempts:'storm',accuracyBase:80,bandTargets:true,anyEnemyBand:true,maxTargets:3,area:true,description:'Requires Shuriken Volley. Spend8 carried shuriken once. Select1–3 visible enemies across bands; each independently receives1/2/3 attempts with50/35/15% odds. Power7 and80-base Accuracy per attempt. At most one prepared coating delivery for the entire technique.'}
];
export function shurikenAttempts(kind,roll=Math.random){const n=roll()*100;return kind==='volley'?n<10?1:n<35?2:n<65?3:n<90?4:5:kind==='storm'?n<50?1:n<85?2:3:2;}
export function shurikenScore(a, skill = 'Shuriken') {
  const explicit = a?.weaponFamiliarities?.[skill];
  const base = Number(explicit ?? a?.sourceStudent?.hidden?.toolFamiliarity?.[skill] ?? a?.jonin?.toolFamiliarity?.[skill] ??
    (a?.jonin?.priorityWeapons?.includes(skill) ? 92 : a?.tool ?? 50));
  return explicit == null && a?.jonin
    ? projectJoninThrowingCombatFamiliarity(a.jonin, skill, base)
    : combatFamiliarityForThrowingTool(skill, base);
}
export const shurikenPower=(a,m)=>m.powerPerHit*Number(m.hitCount||1)*(1+E(m.copyPacket?a?.stats?.Control:a?.stats?.Strength)/100)*(1+.004*(m.copyPacket?(E(a?.disciplines?.Ninjutsu)+E(m.weaponFamiliarity??shurikenScore(a,m.weaponSkill)))/2:E(m.weaponFamiliarity??shurikenScore(a,m.weaponSkill))));
// Source fixes bases and attributes; coefficients remain the shared working bridge.
export const shurikenAccuracy=(a,t,m)=>m.accuracyBase+.15*((E(a.stats?.Agility)+E(a.stats?.Perception))/2-E(t.stats?.Agility));

export const projectilePacket=(action,original)=>action.projectileCopies?{...action,copyPacket:!original,formula:original?'weapon':'ninjutsu'}:action;
