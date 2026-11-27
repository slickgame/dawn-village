import {
  chartedOnBoard, chartedPosition, chartedTileKey, chartedTilesInSight, chartedVisible, isChartedBattlefield
} from './chartedBattlefield.js';
import { getCurrentActor, getTimelineEntries } from './combat.js';
import { hidden } from './stealth.js';

const timelineLimit = 48;
const isFighter = actor => actor?.hp > 0 && !actor.noIndependentTurn && typeof actor.name === 'string' && actor.name.trim();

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
