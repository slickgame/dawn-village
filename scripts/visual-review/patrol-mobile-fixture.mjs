import {
  getActionPreview, getAvailableActions, getCurrentActor, playerAct
} from '../../src/combat.js';
import { fieldChoicesForCurrentNode } from '../../src/fieldMissionM41b.js';

export { getCurrentActor as currentActor };
export const guard = { id: 'guard', label: 'Guard', menu: 'Tactics' };
export const wait = { id: 'wait', label: 'Wait', menu: 'Tactics' };

export function missionChoices(run) {
  return fieldChoicesForCurrentNode(run).filter(choice => choice.available);
}

// Prefer a reliable finishing blow, then favor damage with a small penalty for Chakra.
export function attackChoices(battle) {
  const actor = getCurrentActor(battle);
  const targets = battle.combatants.filter(unit => unit.side === 'enemy' && unit.hp > 0);
  const attacks = getAvailableActions(actor, battle).filter(action =>
    action.menu === 'Fight' && action.targetType === 'enemy' && action.basePower > 0 &&
    !action.area && !action.bandTargets && !action.disabled);
  const choices = [];
  for (const action of attacks) {
    for (const target of targets) {
      const preview = getActionPreview(battle, actor.id, action.id, target.id);
      if (!preview?.maxDamage) continue;
      const damage = Math.min(target.hp, (preview.minDamage + preview.maxDamage) / 2);
      const score = damage * preview.hitChance / 100 + (preview.minDamage >= target.hp ? 20 : 0) - action.cost * .15;
      choices.push({ action, target: target.id, targetName: target.name, score });
    }
  }
  return choices.sort((a, b) => b.score - a.score);
}

// Check a detached snapshot using the replay roll. The page still receives a
// normal Guard tap and runs its own combat resolution.
export function guardForesight(battle) {
  const actor = getCurrentActor(battle);
  if (actor?.kind !== 'genin' || actor.missionAttributeEvidence?.Vitality) return null;
  const previous = Math.random;
  try {
    Math.random = () => .4;
    const after = playerAct(structuredClone(battle), 'guard');
    if (after.combatants.find(member => member.id === actor.id)?.missionAttributeEvidence?.Vitality) {
      return { action: guard, target: actor.id, targetName: actor.name };
    }
    return null;
  } finally {
    Math.random = previous;
  }
}
