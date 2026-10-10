import {sealE as E} from './sealing.js';
import {disarmBlocks} from './equipmentControl.js';
const physical=m=>!!(m?.basePower>0&&['weapon','taijutsu'].includes(m.formula)&&!m.element&&!m.area&&!m.bandTargets&&!m.zone&&!m.noReactions&&!m.counterattack&&!m.autoHit&&!m.automatic);
const melee=m=>physical(m)&&!m.tags?.includes('Ranged');
const equipped=a=>a?.hp>0&&a.equipment?.includes('Staff')&&!disarmBlocks(a,{requiredEquipment:['Staff']});
export const vaultReady=(a,m)=>!!(equipped(a)&&a.conditions?.['vaulting-counter']?.remaining>0&&melee(m));
export const circleEligible=(a,m)=>!!(equipped(a)&&a.conditions?.['iron-circle']?.remaining>0&&physical(m));
export const staffEvasion=(a,m)=>vaultReady(a,m)||circleEligible(a,m)?15:0;
export function staffReply(a,m,vault=false){const circle=circleEligible(a,m)&&a.ironCircleUsedTurn!==Number(a.conditionTurn||0);if(!equipped(a)||!physical(m)||!vault&&!circle)return null;return {id:vault?'vaulting-reply':'iron-circle-reply',label:vault?'Vaulting Counter':'Iron Circle Counter',category:'Weapon Arts',type:'Ninja Tools',branch:'Staff',targetType:'enemy',formula:'weapon',weaponSkill:'Staff',requiredEquipment:['Staff'],requiredPriority:'Staff',toolsSpecialty:true,canonicalProjectile:true,basePower:vault?22:14,powerPerHit:vault?22:14,accuracyBase:90,cost:0,handSigns:0,cooldown:0,projectileCost:{},tags:['Ninja Tools','Staff','Reach'],counterattack:true,noReactions:true,noCombination:true};}

export const disarmChance=(a,t,base=55)=>Math.max(5,Math.min(95,base+.15*((E(a.stats?.Agility)+E(a.stats?.Perception))/2-E(t.stats?.Agility))));
