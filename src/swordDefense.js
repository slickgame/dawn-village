import {sealE as E} from './sealing.js';
import {shurikenScore} from './shurikenTechniques.js';
import {disarmBlocks} from './equipmentControl.js';
export function swordDeflectionEligible(t,m){return !!(t?.hp>0&&t.conditions?.['sword-deflection']?.remaining>0&&t.equipment?.includes('Sword')&&!disarmBlocks(t,{requiredEquipment:['Sword']})&&m?.formula==='weapon'&&m.basePower>0&&!m.element&&!m.area&&!m.bandTargets&&!m.zone&&!m.autoHit&&!m.automatic&&!m.noReactions&&!m.counterattack&&!m.tooLargeToDeflect&&!m.tags?.some(x=>['AoE','Area','Automatic','Oversized'].includes(x)));}
const execution=(a,skill)=>(E(a.stats?.Agility)+E(a.stats?.Perception)+E(shurikenScore(a,skill)))/3;
export const swordDeflectionChance=(a,t,m)=>Math.round(Math.max(10,Math.min(90,60+.35*(execution(t,'Blade')-execution(a,m.weaponSkill||'Blade')))));
export function resolveSwordDeflection(a,t,m,roll){if(!swordDeflectionEligible(t,m))return {target:t,multiplier:1,success:false};const success=roll*100<swordDeflectionChance(a,t,m),heavy=m.tags?.includes('Heavy')||Number(m.powerPerHit??m.basePower)>20,conditions={...t.conditions};delete conditions['sword-deflection'];return {target:{...t,conditions},multiplier:success?(heavy?.5:0):1,success};}
