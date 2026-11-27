import { castReadReport } from './advancedSensory.js';
import {
  chartedAttackCover, chartedDistance, chartedOnBoard,
  chartedPosition, chartedSurveyedTiles, chartedTileKey, chartedVisible, isChartedBattlefield
} from './chartedBattlefield.js';
import { chartedAreaFootprint } from './chartedCombat.js';
import { surveyedSightMap } from './draftTechniqueReach.js';
import { hidden } from './stealth.js';

/** Read the live commitment. Knowledge of the technique alone says nothing about its aim. */
export function getCastReadAim(battle, caster, action, reach, surveyed, sight) {
  if (!isChartedBattlefield(battle) || battle.winner || caster?.side !== 'enemy' ||
      caster.hp <= 0 || hidden(caster) || !action || !reach?.origin) return null;
  const report = castReadReport(battle, 'ally', caster);
  const cast = caster.casting;
  const north = battle.chartedBattlefield.chartedNorthRow;
  const isRevealedTile = point => chartedOnBoard(battle, point) && point.row >= north &&
    surveyed.has(chartedTileKey(point));
  if (!report?.name || action.id !== cast.actionId || !isRevealedTile(reach.origin) ||
      !sight.has(chartedTileKey(reach.origin)) || !chartedVisible(battle, 'ally', caster)) return null;

  const result = (kind, aim, details = {}) => ({
    kind, aim:{...aim}, footprint:new Set(), status:'clear', resolvesIn:Number(report.remainingSteps), ...details
  });
  const reachIssue = point => chartedDistance(reach.origin, point) > reach.range ? 'out-of-range'
    : reach.blockedTiles.has(chartedTileKey(point)) ? 'blocked' : null;

  if (reach.kind === 'area') {
    const aim = cast.rolledAction?.chartedCenter;
    if (!isRevealedTile(aim)) return null;
    const key = chartedTileKey(aim);
    if (!reach.tiles.has(key)) return result('area', aim, {status:reachIssue(aim) || 'uncertain'});
    // Keep only cells the caster can affect and the player can already survey.
    // The public terrain mask rules out paths through any undisclosed square.
    const known = new Set([...chartedSurveyedTiles(battle, caster.side)].filter(key => surveyed.has(key)));
    const footprint = new Set(chartedAreaFootprint(surveyedSightMap(battle, surveyed), action, aim, known)
      .filter(isRevealedTile).map(chartedTileKey));
    return result('area', aim, {footprint});
  }
  if (reach.kind === 'self') return result('self', reach.origin, {targetName:caster.name});

  // Enemy wind-ups lock a unit. A saved cover ID by itself does not identify a
  // unit that the enemy resolver will honor on release.
  const target = battle.combatants.find(unit => unit.id === cast.targetId);
  if (!target || target.hp <= 0 || target.targetable === false || hidden(target) ||
      !chartedVisible(battle, 'ally', target) ||
      reach.kind === 'direct' && target.side === caster.side ||
      reach.kind === 'ally' && target.side !== caster.side) return null;

  const aim = chartedPosition(battle, target.id);
  if (!isRevealedTile(aim)) return null;
  const key = chartedTileKey(aim);
  if (target.side === 'enemy' && !sight.has(key)) return null;
  const details = { targetName:target.name };
  if (target.id === battle.chartedMovePreview?.actorId) details.projected = true;
  if (reach.kind !== 'direct') return result('target', aim, details);

  const issue = reachIssue(aim);
  if (!reach.tiles.has(key) && issue !== 'blocked') {
    return result('target', aim, {...details, status:issue || 'uncertain'});
  }
  const cover = chartedAttackCover(battle, caster, action, cast.targetId);
  if (cover && isRevealedTile(cover.point) && reach.coverTiles.has(chartedTileKey(cover.point))) {
    return result('target', aim, {
      ...details, impact:{...cover.point}, interceptName:cover.name,
      status:'intercepted'
    });
  }
  return result('target', aim, {
    ...details, status:issue || (!chartedVisible(battle, caster.side, target) ? 'uncertain' : 'clear')
  });
}
