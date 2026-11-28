import { archiveEnemyAction, archiveRangeChoice } from './archiveReachActions.js';
import { castReadReport } from './advancedSensory.js';
import { chartedPosition, chartedTileKey, chartedTilesInSight, chartedVisible, isChartedBattlefield } from './chartedBattlefield.js';
import { buildFieldTechniqueReach } from './fieldArchiveReach.js';
import { hidden } from './stealth.js';

function readablePendingCast(battle, entry) {
  if (!isChartedBattlefield(battle) || battle.winner || entry?.type !== 'cast' ||
      entry.existing !== true || entry.proposed || entry.actor?.side !== 'enemy') return null;

  const displayed = entry.actor;
  const caster = battle.combatants.find(unit => unit.id === displayed.id);
  const cast = caster?.casting;
  if (caster?.side !== 'enemy' || caster.hp <= 0 || caster.noIndependentTurn || !cast ||
      !displayed.casting || cast.actionId !== displayed.casting.actionId || entry.label !== cast.label ||
      caster.castSequence !== displayed.castSequence ||
      (!caster.castSequence && cast !== displayed.casting)) return null;

  const report = castReadReport(battle, 'ally', caster);
  if (!report?.name) return null;

  const origin = chartedPosition(battle, caster.id);
  if (!origin || origin.row < battle.chartedBattlefield.chartedNorthRow || hidden(caster) ||
      !chartedVisible(battle, 'ally', caster) || !chartedTilesInSight(battle, 'ally').has(chartedTileKey(origin))) return null;

  const action = archiveEnemyAction(battle, caster, 'Cast Read', report.name);
  const choice = archiveRangeChoice(battle, action, 'Cast Read', report.name);
  return choice ? { caster, action, choice } : null;
}

export function canPreviewTurnOrderCast(battle, entry) {
  return !!readablePendingCast(battle, entry);
}

export function getTurnOrderCastReach(battle, entry, options) {
  const pending = readablePendingCast(battle, entry);
  if (!pending) return null;
  return buildFieldTechniqueReach(battle, pending.caster, pending.action, pending.choice, options);
}
