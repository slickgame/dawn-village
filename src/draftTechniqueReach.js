import {
  chartedActionNeedsSight, chartedActionRange, chartedArea, chartedAttackCover, chartedBlocksAt, chartedCanStrikeCover,
  chartedPiercingAttack, chartedPosition, chartedShotBlocker, chartedSightBlocker,
  chartedSurveyedTiles, chartedTileKey, chartedVisible, isChartedBattlefield
} from './chartedBattlefield.js';
import { chartedAreaAimReason } from './chartedCombat.js';

// A surveyed endpoint can still lie beyond an unknown stretch of ground. Treat
// those cells as opaque while testing sight, including the two sides of a corner.
export function surveyedSightMap(battle, surveyed) {
  const grid = battle.chartedBattlefield;
  const tiles = { ...grid.tiles };
  for (let row = 0; row < grid.rows; row++) {
    for (let col = 0; col < grid.cols; col++) {
      const key = chartedTileKey({ row, col });
      if (!surveyed.has(key)) tiles[key] = 'wall';
    }
  }
  return { ...battle, chartedBattlefield: { ...grid, tiles } };
}

export function chartedTechniqueReachKind(action) {
  const kind = action?.chartedArea ? 'area' : action?.targetType === 'enemy' ? 'direct' : action?.targetType;
  return ['direct', 'area', 'self', 'ally', 'any'].includes(kind) ? kind : null;
}

// The caller supplies the viewer's fog of war. Unknown cells mask the line of
// sight but never become a highlighted obstruction.
export function chartedKnownTechniqueTiles(battle, actor, action, surveyed) {
  const origin = chartedPosition(battle, actor.id);
  const kind = chartedTechniqueReachKind(action);
  if (!origin || !kind) return null;

  const north = battle.chartedBattlefield.chartedNorthRow;
  const offensive = kind === 'area' || kind === 'direct';
  const range = offensive ? chartedActionRange(action) : null;
  const tiles = new Set();
  const coverTiles = new Set();
  const blockedTiles = new Set();

  const sightMap = offensive ? surveyedSightMap(battle, surveyed) : null;
  const strikesCover = chartedCanStrikeCover(action);
  if (offensive) {
    for (const point of chartedArea(battle, origin, range)) {
      const key = chartedTileKey(point);
      if (point.row < north || !surveyed.has(key)) continue;
      const solid = chartedBlocksAt(battle, point);
      let blocker;
      if (kind === 'area') {
        if (chartedAreaAimReason(sightMap, actor, action, point)) blocker = solid ? point : chartedSightBlocker(sightMap, origin, point);
      } else {
        if (key === chartedTileKey(origin)) continue;
        if (solid && !strikesCover) blocker = point;
        else if (strikesCover && !chartedPiercingAttack(action)) {
          const first = chartedShotBlocker(sightMap, origin, point);
          if (first && chartedTileKey(first) !== key) blocker = first;
        } else if (chartedActionNeedsSight(action)) {
          blocker = chartedSightBlocker(sightMap, origin, point);
        }
      }
      if (blocker) {
        if (surveyed.has(chartedTileKey(blocker))) blockedTiles.add(key);
        continue;
      }
      tiles.add(key);
      if (kind === 'direct' && solid && strikesCover) coverTiles.add(key);
    }
  }
  return { kind, origin, range, tiles, coverTiles, blockedTiles };
}

// Read the projected position and frozen pre-move contacts without resolving
// a move, revealing new terrain, forecasting damage or consuming an action.
export function getDraftTechniqueReach(battle, actor, action, acceptsTarget) {
  if (!isChartedBattlefield(battle) || !battle.chartedMovePreview || !actor || actor.side !== 'ally' ||
      !action || action.disabled) return null;
  const surveyed = chartedSurveyedTiles(battle, actor.side);
  const reach = chartedKnownTechniqueTiles(battle, actor, action, surveyed);
  if (!reach) return null;
  const { kind, origin, range, tiles } = reach;
  const north = battle.chartedBattlefield.chartedNorthRow;
  const targetIds = new Set();

  if (kind !== 'area') {
    for (const unit of battle.combatants) {
      const friendly = unit.side === actor.side;
      if (kind === 'self' && unit.id !== actor.id || kind === 'ally' && !friendly || kind === 'direct' && friendly) continue;
      if (!friendly && !chartedVisible(battle, actor.side, unit)) continue;
      const position = chartedPosition(battle, unit.id);
      if (!position || position.row < north) continue;
      const key = chartedTileKey(position);
      if (unit.id !== actor.id && !surveyed.has(key)) continue;
      if (kind === 'direct' && !tiles.has(key)) {
        const cover = chartedAttackCover(battle, actor, action, unit.id);
        if (!cover || !tiles.has(chartedTileKey(cover.point))) continue;
      }
      if (!acceptsTarget(unit)) continue;
      tiles.add(key);
      targetIds.add(unit.id);
    }
  }
  return { kind, origin, range, tiles, targetIds };
}
