import { castReadReport } from './advancedSensory.js';
import { archiveEnemyAction } from './archiveReachActions.js';
import { getCastInterruptForecast } from './castInterruptForecast.js';
import { getCastReadAim } from './castReadAim.js';
import {
  chartedPosition, chartedSurveyedTiles, chartedTileKey, chartedTilesInSight, chartedVisible
} from './chartedBattlefield.js';
import { getAvailableActions } from './combat.js';
import { chartedKnownTechniqueTiles } from './draftTechniqueReach.js';
import { fieldInspectionSubjects, publicFieldOccupants } from './fieldInspectionInfo.js';
import { hidden } from './stealth.js';

/** Read only what the inspected fighter and the squad's survey already expose. */
export function getFieldArchiveReach(battle, point, subjectId, key, options) {
  if (typeof subjectId !== 'string' || typeof key !== 'string') return null;
  const subjects = fieldInspectionSubjects(battle, point).filter(subject => subject.kind === 'unit');
  const index = subjects.findIndex(subject => subject.id === subjectId);
  const subject = subjects[index];
  const choice = subject?.seal.rangeTechniques?.find(option => option.key === key);
  if (!choice) return null;
  const caster = publicFieldOccupants(battle, point)[index];
  const { name, source } = choice;
  const alliedTechnique = subject.seal.allyProfile?.techniques.find(entry => entry.name === name);
  const action = source === 'Ally'
    ? getAvailableActions(caster, battle).find(action => action.id === alliedTechnique?.id)
    : archiveEnemyAction(battle, caster, source, name);
  if (!action) return null;
  return buildFieldTechniqueReach(battle, caster, action, choice, options);
}

/** Geometry for a technique the caller has already verified the squad can read. */
export function buildFieldTechniqueReach(battle, caster, action, { name, source }, options) {
  const surveyed = chartedSurveyedTiles(battle, 'ally');
  const reach = chartedKnownTechniqueTiles(battle, caster, action, surveyed);
  if (!reach) return null;
  const { kind, origin, tiles } = reach;
  const sight = chartedTilesInSight(battle, 'ally');
  const targetIds = new Set();
  const north = battle.chartedBattlefield.chartedNorthRow;

  if (kind !== 'area') {
    for (const unit of battle.combatants) {
      const sameSide = unit.side === caster.side;
      if (kind === 'self' && unit.id !== caster.id || kind === 'ally' && !sameSide || kind === 'direct' && sameSide) continue;
      if (unit.hp <= 0 || unit.targetable === false) continue;
      const position = chartedPosition(battle, unit.id);
      if (!position || position.row < north) continue;
      const tile = chartedTileKey(position);
      if (unit.side === 'enemy' && (!sight.has(tile) || hidden(unit) || !chartedVisible(battle, 'ally', unit))) continue;
      if (unit.id !== caster.id && !surveyed.has(tile)) continue;
      if (kind === 'direct' && !tiles.has(tile)) continue;
      tiles.add(tile);
      targetIds.add(unit.id);
    }
  }

  const report = source === 'Cast Read' && castReadReport(battle, 'ally', caster);
  const intent = report?.name && getCastReadAim(battle, caster, action, reach, surveyed, sight);
  const interrupt = report?.name && getCastInterruptForecast(battle, caster, options);
  return { ...reach, origin:{...origin}, targetIds,
    ownerId:caster.id, casterName:caster.name, techniqueName:name, source,
    ...(report?.name ? {castSteps:Number(report.remainingSteps)} : {}),
    ...(interrupt ? {interrupt} : {}),
    ...(intent ? {intent} : {}) };
}
