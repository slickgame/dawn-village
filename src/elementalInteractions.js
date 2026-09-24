import {hasCondition} from './combatConditions.js';

// Authored combatant flags; unspecified combatants retain ordinary reach.
export function elementalTargetReason(target,action){
 if(!target||!action)return null;
 if(action.tags?.includes('Grounded')&&(target.grounded===false||target.airborne===true))return 'Requires a grounded target.';
 if(action.tags?.includes('Melee')&&target.contactReachable===false)return 'Target is outside contact reach.';
 return null;
}
export function elementalInteraction(target,action){
 if(action.id==='kindling-touch')return hasCondition(target,'wet')?'Wet blocks Burn on this hit; Fire deals 20% less damage and dries the target.':'Contact setup hit; resisted Burn chance. Burn Treatment or Water counters Burn.';
 if(action.id==='ankle-wash')return 'Grounded target only. Applies Wet, extinguishes Burn and may Slow. Wet increases the next Lightning hit by 20%.';
 if(action.id==='crosswind-nudge')return 'Next projectile attack within 2 recipient turns. Shares Steady Aim; no stacking or free ammunition.';
 return null;
}
