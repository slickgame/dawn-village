import {
  chartedActionRange, chartedArea, chartedCoverObject, chartedDistance, chartedPosition, chartedSurveyedTiles,
  chartedTargetPlan, chartedTileKey, chartedTileLabel, chartedVisible
} from './chartedBattlefield.js';
import { chartedAreaPlan } from './chartedCombat.js';

const note = (kind, label, detail = label) => ({ kind, label, detail });
const blocked = (label, detail) => note('blocked', label, detail);

function failure(reason, obstacle = null) {
  if (/outside|beyond.*range/i.test(reason)) return blocked('Out of range', reason);
  if (/line of sight/i.test(reason)) return obstacle
    ? { ...blocked('Sight blocked', `${obstacle.name} at ${chartedTileLabel(obstacle.point)} blocks this line of sight.`), blocker: obstacle }
    : blocked('Sight blocked', reason);
  if (/not Detected|not currently in.*sight/i.test(reason)) return blocked('Target not visible', reason);
  return blocked('Invalid target', reason);
}

/** Compares a public target or an already-aimed tile without changing a command. */
export function readTechniqueAim(battle, actor, action, { target, point, cover } = {}, acceptsTarget) {
  if (!actor || !action || action.disabled || (!target && !point)) return null;
  if (target?.side !== actor.side && target && !chartedVisible(battle, actor.side, target)) return null;
  if (action.targetType === 'self' && !action.chartedArea) {
    return target?.id === actor.id ? null : note('different', 'Self only', 'This technique targets the acting ninja.');
  }
  if (action.chartedArea) {
    if (target?.side === actor.side) return note('different', 'Enemy area', 'Aim this attack at an area containing enemies.');
    if (!target) {
      const plan = chartedAreaPlan(battle, actor, action, point);
      return plan.legal ? null : failure(plan.reason, plan.blocker && chartedCoverObject(battle, plan.blocker));
    }
    const from = chartedPosition(battle, actor.id);
    const to = chartedPosition(battle, target.id);
    if (!from || !to) return null;
    const legalCenters = chartedArea(battle, to, action.chartedRadius).filter(center =>
      center.row >= battle.chartedBattlefield.chartedNorthRow && chartedDistance(from, center) <= chartedActionRange(action));
    if (!legalCenters.length) return blocked('Out of range', 'No aim tile in range can reach this enemy.');
    const scouted = chartedSurveyedTiles(battle, actor.side);
    const scoutedCenters = legalCenters.filter(center => scouted.has(chartedTileKey(center)));
    if (scoutedCenters.some(center => chartedAreaPlan(battle, actor, action, center).tiles.some(tile =>
      chartedTileKey(tile) === chartedTileKey(to)))) {
      return note('different', 'Aim at a tile', 'This area technique needs a tile rather than a unit target.');
    }
    return scoutedCenters.length === legalCenters.length
      ? blocked('Area cannot reach', 'No scouted aim tile in range can include this target.')
      : note('different', 'Aim at a tile', 'Choose a tile to check the area without revealing unscouted terrain.');
  }
  if (cover && !target && action.targetType === 'enemy') {
    const plan = chartedTargetPlan(battle, actor, action, cover);
    if (!plan.legal) return failure(plan.reason);
    return note('cover', 'Hits ' + plan.cover.name.toLowerCase(), `This attack strikes ${plan.cover.name} at ${chartedTileLabel(plan.cover.point)}.`);
  }
  if (!target) return note('different', 'Choose a unit', 'Choose a fighter for this technique.');
  if (action.targetType === 'ally' && target.side !== actor.side) {
    return note('different', 'Choose an ally', 'This technique cannot target an enemy.');
  }
  if (action.targetType === 'enemy' && target.side === actor.side) {
    return note('different', 'Choose an enemy', 'This technique cannot target an ally.');
  }
  if (action.targetType === 'enemy') {
    const plan = chartedTargetPlan(battle, actor, action, target);
    if (!plan.legal) return failure(plan.reason, plan.blocker && chartedCoverObject(battle, plan.blocker));
    if (plan.cover) return note('cover', 'Hits ' + plan.cover.name.toLowerCase(),
      `${plan.cover.name} at ${chartedTileLabel(plan.cover.point)} intercepts this attack.`);
  }
  return acceptsTarget && !acceptsTarget(target, action) ? blocked('Invalid target', 'This target does not meet the technique’s requirements.') : null;
}
