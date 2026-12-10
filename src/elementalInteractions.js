import {hasCondition} from './combatConditions.js';

// Authored combatant flags; unspecified combatants retain ordinary reach.
export function elementalTargetReason(target,action){
 if(!target||!action)return null;
 if(action.id==='false-sound'&&target.hearingAvailable===false)return 'Requires the target to hear the illusion.';
 if(action.tags?.includes('Visual')&&target.sightAvailable===false)return action.category==='Genjutsu'?'Requires the target to see the illusion.':'Requires the target to see the distraction.';
 if(action.tags?.includes('Grounded')&&(target.grounded===false||target.airborne===true))return 'Requires a grounded target.';
 if(action.tags?.includes('Melee')&&target.contactReachable===false)return 'Target is outside contact reach.';
 return null;
}
export function elementalInteraction(target,action){
 if(action.id==='dust-marker')return hasCondition(target,'wet')?'Wet blocks the mark. Sachet still spent on a throw.':'Next weapon projectile +10, 2 turns. No stacking. Water washes off; misses spend.';
 if(action.id==='paper-skitter')return 'Next attack −15, 2 turns. Clear Sight cures; Release and Clearing Gust cannot.';
 if(action.id==='bitterleaf-flick')return 'Light hit; Poison for 4 turns. Poison Purge cures. One packet spent, even on misses.';
 if(action.id==='anchored-step')return 'Spends your turn. Blocks one physical Slow through next turn; no Ice, injury or illusion cure.';
 if(action.id==='low-berm')return 'One projectile hit within 2 ally turns. Contact/area bypass. Shares Defense Up; no stacking.';
 if(action.id==='swaying-floor')return 'Illusion, 1 turn. May interrupt casts. Release cures; medical cannot. Exposure resists.';
 if(action.id==='static-touch')return 'Contact only. Paralysis: 4 turns, no consecutive skips. Nerve Release cures.';
 if(action.id==='heavy-sleeves')return 'Next damaging move, 2 turns. Release cures; medical cannot. Exposure resists.';
 if(action.id==='soot-wisp')return hasCondition(target,'wet')?'Wet blocks the penalty and is consumed. No damage or Burn.':'Next attack within 2 turns. Clear Sight cures; Release cannot. No damage or Burn.';
 if(action.id==='spark-flinch')return 'Next attack within 2 turns. Wet: damage +20%, same status odds. Clear Sight cures.';
 if(action.id==='firm-grip')return 'Physical attacks only; 2 recipient turns. No healing. Stronger Damage Up stays unchanged.';
 if(action.id==='kindling-touch')return hasCondition(target,'wet')?'Wet blocks Burn on this hit; Fire deals 20% less damage and dries the target.':'Contact setup hit; resisted Burn chance. Burn Treatment or Water counters Burn.';
 if(action.id==='ankle-wash')return 'Grounded target only. Wet clears Burn; next Lightning hit +20%. Slow is resisted.';
 if(action.id==='crosswind-nudge')return 'Next projectile attack within 2 recipient turns. Shares Steady Aim; no stacking or free ammunition.';
 return null;
}
