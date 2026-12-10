import {projectJoninThrowingCombatFamiliarity} from './throwingFamiliarity.js';

// Source: Ninja Tools Simple Pool, PLN-TOOL-020/021. Scaling coefficients are working bridges.
const base={category:'Weapon Arts',type:'Ninja Tools',branch:'Senbon',cost:0,handSigns:0,combatUsable:true,toolsSpecialty:true,targetType:'enemy',pose:'ranged',formula:'weapon',weaponSkill:'Senbon',requiredPriority:'Senbon',requiredEquipment:['Senbon'],canonicalProjectile:true,tags:['Ninja Tools','Senbon','Ranged']};
export const SENBON_CATALOGUE=[
 {...base,id:'precision-needle',sourceId:'PLN-TOOL-020',label:'Precision Needle',rank:'D',tp:1,cooldown:0,basePower:9,powerPerHit:9,accuracyBase:95,projectileCost:{Senbon:1},debuff:{label:'Slow',baseChance:35,options:{power:.2,turns:1}},description:'Spend1 carried senbon. Power9,95-base Accuracy; on a landed hit,35% base chance of Slow −20% for1 target turn. Strength/Senbon damage; Agility/Perception precision.'},
 {...base,id:'senbon-barrage',sourceId:'PLN-TOOL-021',sourceAliases:['BUK-005'],label:'Senbon Barrage',rank:'C',tp:2,cooldown:1,basePower:16,powerPerHit:16,accuracyBase:86,projectileCost:{Senbon:4},description:'Spend4 carried senbon for one grouped volley: total Power16,86-base Accuracy. One attack resolution and at most one prepared coating delivery; damage is not multiplied by four.'}
];

SENBON_CATALOGUE.push(
 {...base,id:'nerve-strike',sourceId:'PLN-TOOL-022',label:'Nerve Strike',rank:'C',tp:2,requires:'precision-needle',cooldown:2,basePower:8,powerPerHit:8,accuracyBase:90,projectileCost:{Senbon:1},senbonDisruption:'nerve',description:'Spend1 senbon; Power8,90-base Accuracy. Choose Leg (Slow −20%) or Arm (Damage Down −10%) before attacking. Landed hit:60% application,2 target turns. Working creator training route:Precision Needle.'},
 {...base,id:'precision-point-cascade',sourceId:'PLN-TOOL-023',label:'Precision Point Cascade',rank:'B',tp:3,requires:'nerve-strike',cooldown:3,basePower:14,powerPerHit:14,accuracyBase:88,projectileCost:{Senbon:3},senbonDisruption:'cascade',description:'Spend3 senbon; Power14,88-base Accuracy. Choose Slow −30%,Damage Down −15%,or Accuracy Down −15. Landed hit:75% application,2 target turns. Requires Nerve Strike.'},
 {...base,id:'eight-point-suppression',sourceId:'PLN-TOOL-024',label:'Eight-Point Suppression',rank:'A',tp:5,requires:'precision-point-cascade',cooldown:4,basePower:20,powerPerHit:20,accuracyBase:86,projectileCost:{Senbon:6},senbonDisruption:'eight',description:'Spend6 senbon; Power20,86-base Accuracy. Choose two DIFFERENT disruptions before attacking:Slow −30%,Damage Down −15%,Accuracy Down −15. Each independently checks75% on a landed attack;2 target turns.'}
);
export const SENBON_EFFECTS={'slow':{label:'Slow −30%',power:.3},'damage-down':{label:'Damage Down −15%',power:.15},'accuracy-down':{label:'Accuracy Down −15',power:15}};
export const senbonOptions=m=>m.senbonDisruption==='nerve'?['leg','arm']:Object.keys(SENBON_EFFECTS);
export function senbonChoices(a,m){return m.committedSenbonChoices??a.senbonSelections?.[m.id]??(m.senbonDisruption==='nerve'?['leg']:m.senbonDisruption==='eight'?['slow','damage-down']:['slow']);}
export function validSenbonChoices(a,m){if(!m?.senbonDisruption)return true;const xs=senbonChoices(a,m);return Array.isArray(xs)&&xs.length===(m.senbonDisruption==='eight'?2:1)&&new Set(xs).size===xs.length&&xs.every(x=>senbonOptions(m).includes(x));}
export function commitSenbon(a,m){return m?.senbonDisruption?{...m,committedSenbonChoices:[...senbonChoices(a,m)]}:m;}
export function senbonDisruptionChance(a,m,target){
 if(!m.finesseDisruption||!target)return m.senbonDisruption==='nerve'?60:75;
 if(target.controlImmune)return 0;
 const familiarity=a.weaponFamiliarities?.Senbon??projectJoninThrowingCombatFamiliarity(a.jonin,'Senbon',a.tool??0);
 const execution=(E(a.stats?.Perception)+E(familiarity))/2;
 const resistance=(E(target.stats?.Resolve)+E(target.stats?.Agility))/2;
 return Math.round(Math.max(15,Math.min(90,60+.25*(execution-resistance))));
}
export function senbonRiders(a,m,roll=Math.random,target=null){if(!m?.senbonDisruption||!validSenbonChoices(a,m))return [];return senbonChoices(a,m).filter(()=>roll()*100<senbonDisruptionChance(a,m,target)).map(k=>k==='leg'?{id:'slow',power:.2}:k==='arm'?{id:'damage-down',power:.1}:{id:k,power:SENBON_EFFECTS[k].power});}
import {sealE as E} from './sealing.js';
