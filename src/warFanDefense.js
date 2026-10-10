import {disarmBlocks} from './equipmentControl.js';
import {counterActorReady} from './advancedSensory.js';
const bands=['Front','Mid','Back'];
const band=a=>bands.includes(a?.formationBand)?a.formationBand:'Front';
const gear={weaponSkill:'War Fan',requiredEquipment:['War Fan']};
export const usableFan=a=>a?.hp>0&&a.affinity==='Wind'&&a.equipment?.includes('War Fan')&&!disarmBlocks(a,gear)&&(a.jonin?.priorityWeapons||a.sourceStudent?.priorityWeapons||[]).includes('War Fan');
export const physicalProjectile=m=>m?.basePower>0&&m.formula==='weapon'&&!m.element&&m.tags?.includes('Ranged')&&!m.tags?.includes('Contact')&&!m.automatic&&!m.autoHit&&m.accuracyBase!=='Automatic'&&!m.tags?.includes('Automatic');
export const fanReactionReady=(a,m)=>!!(usableFan(a)&&counterActorReady(a)&&a.actions?.some(x=>x.id==='deflecting-fan')&&!(a.cooldowns?.['deflecting-fan']>0)&&!m.noReactions&&physicalProjectile(m)&&!m.area&&!m.bandTargets&&!m.projectileCopies&&!m.oversized&&!m.tags?.some(t=>['Heavy','AoE','Point Blank'].includes(t))&&Number(m.powerPerHit??m.basePower)<=30);
export function fanScreenChoice(actor,target){return {side:actor.side,band:band(target||actor),incomingSide:actor.side==='ally'?'enemy':'ally'};}
export function placeFanScreen(actor,choice){actor.fanScreen={...choice,until:Number(actor.conditionTurn||0)+3};}
export function fanScreenPenalty(state,attacker,target,move){
 if(!physicalProjectile(move)||!attacker||!target||attacker.side===target.side)return 0;
 return (state?.combatants||[]).some(owner=>{const f=owner.fanScreen;return owner.hp>0&&f&&Number(owner.conditionTurn||0)<f.until&&f.side===target.side&&f.incomingSide===attacker.side&&bands.indexOf(f.band)<=bands.indexOf(band(target));})?15:0;
}
export const hasWindTraining=a=>a?.actions?.some(m=>m.element==='Wind'&&m.basePower>0);
// Named sources are keyed records, with fractional bonus and optional own-turn
// expiry. Never sum them with Conduit or with each other.
export function windAmplification(actor,move){
 if(move?.element!=='Wind'||!(move.basePower>0))return 0;
 const conduit=usableFan(actor)&&hasWindTraining(actor)&&actor.actions?.some(m=>m.id==='wind-conduit') ? .1 : 0;
 const named=Object.values(actor?.windAmplifications||{}).filter(e=>e&&e.active!==false&&(e.until==null||Number(actor.conditionTurn||0)<e.until)).map(e=>Math.max(0,Number(e.bonus)||0));
 return Math.max(conduit,...named);
}
