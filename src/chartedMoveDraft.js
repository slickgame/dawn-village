import { getCurrentActor, playerMoveOnChart } from './combat.js';
import {
  chartedMovePlan, chartedMoveRecovery, chartedPosition, chartedSurveyedTiles, chartedTilesInSight, chartedVisible,
  isChartedBattlefield
} from './chartedBattlefield.js';

const tileEquals = (a, b) => !!a && !!b && a.row === b.row && a.col === b.col;
const turnKey = (battle, actor) =>
  `${actor.id}:${actor.conditionTurn || 0}:${battle.gauge?.turns?.[actor.id] || 0}:${battle.gauge?.clock || 0}`;

export function validChartedMoveDraft(battle, draft) {
  if (!draft || !isChartedBattlefield(battle) || battle.winner) return null;
  const actor = getCurrentActor(battle);
  if (actor?.side !== 'ally' || actor.casting || draft.turn !== turnKey(battle, actor)
    || !tileEquals(draft.from, chartedPosition(battle, actor.id))) return null;
  const plan = chartedMovePlan(battle, actor.id, draft.to);
  const { shallowsCheck: _previousCheck, ...pending } = draft;
  return plan.legal ? { ...pending, ...plan } : null;
}

export function createChartedMoveDraft(battle, to) {
  if (!isChartedBattlefield(battle) || battle.winner) return null;
  const actor = getCurrentActor(battle);
  if (actor?.side !== 'ally' || actor.casting) return null;
  const plan = chartedMovePlan(battle, actor.id, to);
  return plan.legal ? { ...plan, actorId: actor.id, turn: turnKey(battle, actor), confirmed: false } : null;
}

// This view is for geometry/target previews only. It never samples hidden
// occupancy, discovers terrain, rolls detection, starts recovery, or mutates
// the combat checkpoint. Only committed commands resolve the real path.
export function previewChartedMoveDraft(battle, draft) {
  if (!draft) return battle;
  const grid = battle.chartedBattlefield;
  const known = chartedSurveyedTiles(battle, 'ally');
  const recovery = chartedMoveRecovery(draft.path);
  return {
    ...battle,
    combatants: battle.combatants.map(actor => actor.id === draft.actorId
      ? { ...actor, pendingFormationRecovery: Number(actor.pendingFormationRecovery || 0) + recovery }
      : actor),
    chartedMovePreview: {
      actorId: draft.actorId,
      ...(draft.stopped && draft.hazard && known.has(`${draft.hazard.row},${draft.hazard.col}`) ? {stop:draft.stopped} : {}),
      sight: chartedTilesInSight(battle, 'ally'),
      contacts: new Set(battle.combatants.filter(unit => unit.side === 'enemy' &&
        chartedVisible(battle, 'ally', unit)).map(unit => unit.id))
    },
    chartedBattlefield: {
      ...grid,
      tiles: Object.fromEntries(Object.entries(grid.tiles).filter(([key]) => known.has(key))),
      positions: { ...grid.positions, [draft.actorId]: draft.to }
    }
  };
}

export function resolveChartedMoveDraft(battle, draft) {
  const route = validChartedMoveDraft(battle, draft);
  if (!route?.confirmed) return { ok: false, ready: false, state: battle };
  const result = playerMoveOnChart(battle, route.to, { actorId: route.actorId });
  const actor = result.ok && getCurrentActor(result.state);
  return {
    ...result,
    ready: !!(result.ok && !result.stopped && tileEquals(result.to, route.to)
      && actor?.id === route.actorId && !result.state.winner)
  };
}
