import {
  chartedActionRange, chartedArea, chartedBlocksAt, chartedLineOfSight, chartedPosition,
  chartedSurveyedTiles, chartedTileKey, chartedVisible, isChartedBattlefield
} from './chartedBattlefield.js';
import { chartedAreaAimReason } from './chartedCombat.js';

// A surveyed endpoint can still lie beyond an unknown stretch of ground. Treat
// those cells as opaque while testing sight, including the two sides of a corner.
function surveyedSightMap(battle, surveyed) {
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

// Read the projected position and frozen pre-move contacts without resolving
// a move, revealing new terrain, forecasting damage or consuming an action.
export function getDraftTechniqueReach(battle, actor, action, acceptsTarget) {
  if (!isChartedBattlefield(battle) || !battle.chartedMovePreview || !actor || actor.side !== 'ally' ||
      !action || action.disabled) return null;
  const origin = chartedPosition(battle, actor.id);
  if (!origin) return null;
  const kind = action.chartedArea ? 'area' : action.targetType === 'enemy' ? 'direct' : action.targetType;
  if (!['direct', 'area', 'self', 'ally', 'any'].includes(kind)) return null;

  const surveyed = chartedSurveyedTiles(battle, actor.side);
  const north = battle.chartedBattlefield.chartedNorthRow;
  const offensive = kind === 'area' || kind === 'direct';
  const range = offensive ? chartedActionRange(action) : null;
  const tiles = new Set();
  const targetIds = new Set();

  if (offensive) {
    const sightMap = surveyedSightMap(battle, surveyed);
    for (const point of chartedArea(battle, origin, range)) {
      const key = chartedTileKey(point);
      if (point.row < north || !surveyed.has(key) || chartedBlocksAt(battle, point)) continue;
      if (kind === 'area') {
        if (chartedAreaAimReason(sightMap, actor, action, point)) continue;
      } else {
        if (key === chartedTileKey(origin)) continue;
        if (!action.chartedIgnoreSight && !chartedLineOfSight(sightMap, origin, point)) continue;
      }
      tiles.add(key);
    }
  }

  if (kind !== 'area') {
    for (const unit of battle.combatants) {
      const friendly = unit.side === actor.side;
      if (kind === 'self' && unit.id !== actor.id || kind === 'ally' && !friendly || kind === 'direct' && friendly) continue;
      if (!friendly && !chartedVisible(battle, actor.side, unit)) continue;
      const position = chartedPosition(battle, unit.id);
      if (!position || position.row < north) continue;
      const key = chartedTileKey(position);
      if (kind === 'direct' ? !tiles.has(key) : unit.id !== actor.id && !surveyed.has(key)) continue;
      if (!acceptsTarget(unit)) continue;
      tiles.add(key);
      targetIds.add(unit.id);
    }
  }
  return { kind, origin, range, tiles, targetIds };
}
