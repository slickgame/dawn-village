import { actionById } from './combat.js';
import { isChartedBattlefield } from './chartedBattlefield.js';
import { adaptChartedAction, chartedActionUnavailable } from './chartedCombat.js';
import { chartedTechniqueReachKind } from './draftTechniqueReach.js';

export function archiveRangeChoice(battle, action, source, name = action?.label) {
  if (!name || !isChartedBattlefield(battle) || !chartedTechniqueReachKind(action) || chartedActionUnavailable(battle, action)) return null;
  return { key: source + ':' + name, name, source };
}

// Resolve geometry from the fighter's own action. The caller must check that
// this action name was publicly disclosed by the corresponding source.
export function archiveEnemyAction(battle, actor, source, name) {
  if (source === 'Cast Read') {
    const cast = actor.casting;
    return cast ? adaptChartedAction(battle, cast.rolledAction || actionById(cast.actionId, actor)) : null;
  }
  const recorded = actor.actions?.find(action => action.label === name && action.menu !== 'Tactics');
  return recorded ? adaptChartedAction(battle, actionById(recorded.id, actor) || recorded) : null;
}
