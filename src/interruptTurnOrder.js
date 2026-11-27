import {
  chartedMoveRecovery, chartedOnBoard, chartedPosition, chartedSurveyedTiles, chartedTileKey,
  chartedTilesInSight, chartedVisible, isChartedBattlefield
} from './chartedBattlefield.js';
import { validChartedMoveDraft } from './chartedMoveDraft.js';
import { getChartedMovePreview, getCurrentActor, getTimelineEntries } from './combat.js';
import { hidden } from './stealth.js';

const timelineLimit = 48;
const isFighter = actor => actor?.hp > 0 && !actor.noIndependentTurn && typeof actor.name === 'string' && actor.name.trim();
const stagedRoute = Symbol('Staged interrupt route');

export function createSurveyedInterruptPathCheck(battle) {
  const surveyed = chartedSurveyedTiles(battle, 'ally');
  const north = battle.chartedBattlefield.chartedNorthRow;
  return path => path.every(tile => tile.row >= north && surveyed.has(chartedTileKey(tile)));
}

const pointKey = point => Number.isInteger(point?.row) && Number.isInteger(point?.col) ? chartedTileKey(point) : null;
function routeKey(battle, draft) {
  if (typeof draft.actorId !== 'string' || typeof draft.turn !== 'string' || !Array.isArray(draft.path)) return null;
  return JSON.stringify([battle.chartedBattlefield.id, draft.actorId, draft.turn,
    pointKey(draft.from), pointKey(draft.to), draft.path.map(pointKey)]);
}

/** Record only the stage's exact path identity, never its old projected turns or odds. */
export function withStagedInterruptRoute(battle, draft, token) {
  return {...token, [stagedRoute]:routeKey(battle, draft)};
}

/** The recovery note belongs to a valid same-turn stage, even if its original enemy cast has ended. */
export function getStagedInterruptTurnOrder(battle, moveDraft) {
  const key = moveDraft?.interruptReturn?.[stagedRoute];
  if (typeof key !== 'string' || !isChartedBattlefield(battle) || battle.winner || battle.chartedMovePreview ||
      routeKey(battle, moveDraft) !== key) return null;
  const draft = validChartedMoveDraft(battle, moveDraft);
  const actor = getCurrentActor(battle);
  if (!draft || !isFighter(actor) || draft.actorId !== actor.id ||
      draft.hazard || draft.stopped || routeKey(battle, draft) !== key ||
      !createSurveyedInterruptPathCheck(battle)(draft.path) || !getChartedMovePreview(battle, actor.id, draft.to).legal) return null;
  return createInterruptTurnOrderComparison(battle)(chartedMoveRecovery(draft.path));
}

function publicFighters(battle) {
  const sight = chartedTilesInSight(battle, 'ally');
  return new Map(battle.combatants.filter(actor => {
    if (!isFighter(actor)) return false;
    if (actor.side === 'ally') return true;
    if (actor.side !== 'enemy' || hidden(actor) || !chartedVisible(battle, 'ally', actor)) return false;
    const point = chartedPosition(battle, actor.id);
    return chartedOnBoard(battle, point) && point.row >= battle.chartedBattlefield.chartedNorthRow &&
      sight.has(chartedTileKey(point));
  }).map(actor => [actor.id, {id:actor.id, name:actor.name, side:actor.side}]));
}

function nextSlots(battle, moverId, fighters) {
  const counts = new Map();
  const sequence = [];
  let started = false;
  for (const entry of getTimelineEntries(battle, null, null, timelineLimit)) {
    // Technique release events are not the caster's own turn slots.
    if (entry.type !== 'actor') continue;
    const id = entry.actor?.id;
    if (!started) {
      if (id !== moverId) return null;
      started = true;
    } else if (id === moverId) return {counts, sequence};
    else if (fighters.has(id)) {
      sequence.push(id);
      counts.set(id, (counts.get(id) || 0) + 1);
    }
  }
  return null;
}

/** A per-comparison cache for current, public initiative slots with only move recovery varied. */
export function createInterruptTurnOrderComparison(battle) {
  if (!isChartedBattlefield(battle) || battle.winner || battle.chartedMovePreview || !battle.gauge) return () => null;
  const actor = getCurrentActor(battle);
  if (!isFighter(actor) || actor.side !== 'ally' || actor.casting) return () => null;
  const pending = Number(actor.pendingFormationRecovery || 0);
  if (!Number.isFinite(pending) || !Number.isFinite(battle.gauge.readyAt?.[actor.id] ?? battle.gauge.clock)) return () => null;

  const fighters = publicFighters(battle);
  const baseline = nextSlots(battle, actor.id, fighters);
  if (!baseline) return () => null;
  const cache = new Map();
  return recoveryAdded => {
    if (!Number.isFinite(recoveryAdded) || recoveryAdded < 0) return null;
    if (cache.has(recoveryAdded)) return cache.get(recoveryAdded);
    // As in a move draft, keep the action, casts, positions and every other initiative input unchanged.
    const projected = {...battle, combatants:battle.combatants.map(member => member.id === actor.id
      ? {...member, pendingFormationRecovery:pending + recoveryAdded} : member)};
    const moved = nextSlots(projected, actor.id, fighters);
    let result = null;
    if (moved) {
      const traversed = new Map();
      const added = new Set();
      const newlyBefore = [];
      for (const id of moved.sequence) {
        const seen = (traversed.get(id) || 0) + 1;
        traversed.set(id, seen);
        const oldCount = baseline.counts.get(id) || 0;
        if (seen <= oldCount || added.has(id)) continue;
        added.add(id);
        newlyBefore.push({...fighters.get(id), alreadyBefore:oldCount > 0, addedTurns:moved.counts.get(id) - oldCount});
      }
      result = {actorName:actor.name, newlyBefore};
    }
    cache.set(recoveryAdded, result);
    return result;
  };
}
