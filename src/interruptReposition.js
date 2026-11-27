import {
  CHARTED_TERRAIN, chartedMoves, chartedSurveyedTiles, chartedTileKey, isChartedBattlefield
} from './chartedBattlefield.js';
import { getCastInterruptForecast } from './castInterruptForecast.js';
import { previewChartedMoveDraft, validChartedMoveDraft } from './chartedMoveDraft.js';
import { getChartedMovePreview, getCurrentActor } from './combat.js';

/** Compare alternatives from the turn's committed position, with the same survey as a move draft. */
export function getInterruptReposition(battle, preview, techniqueId, {moveDraft} = {}) {
  if (!isChartedBattlefield(battle) || battle.winner || battle.chartedMovePreview ||
      preview?.source !== 'Cast Read' || typeof techniqueId !== 'string') return null;
  const actor = getCurrentActor(battle);
  if (actor?.side !== 'ally' || actor.casting || actor.hp <= 0) return null;
  const caster = battle.combatants.find(unit => unit.id === preview.ownerId);
  const forecast = state => getCastInterruptForecast(state, caster, {techniqueId})?.rows[0];
  const original = forecast(battle);
  if (original?.status !== 'blocked' && original?.status !== 'range') return null;

  const tiles = new Map();
  const hazards = new Map();
  const result = {techniqueName:original.name, tiles, hazards};
  const draft = validChartedMoveDraft(battle, moveDraft);
  if (draft?.confirmed) return {...result, reason:'Undo the confirmed move to compare other tiles.'};
  const moves = chartedMoves(battle, actor.id);
  const firstMove = moves.values().next().value;
  // One check also catches actor-wide locks and combination holds, which apply to every normal route.
  if (!firstMove || !getChartedMovePreview(battle, actor.id, firstMove.to).legal) {
    return {...result, reason:'This turn’s movement is unavailable.'};
  }

  const surveyed = chartedSurveyedTiles(battle, 'ally');
  const north = battle.chartedBattlefield.chartedNorthRow;
  for (const [key, plan] of moves) {
    if (!plan.path.every(tile => tile.row >= north && surveyed.has(chartedTileKey(tile)))) continue;
    const projected = previewChartedMoveDraft(battle, {...plan, actorId:actor.id});
    const option = forecast(projected);
    if (option?.status !== 'ready') continue;
    const movement = {from:{...plan.from}, to:{...plan.to},
      path:plan.path.map(tile => ({...tile})), steps:plan.path.length};
    if (plan.stopped) {
      // A chart hazard is terminal, and a stopped move cannot chain the selected technique.
      const kind = plan.stopped;
      const feature = CHARTED_TERRAIN[kind];
      if (plan.hazard && feature) hazards.set(key, {...movement,
        hazard:{point:{...plan.hazard}, label:feature.label, damage:feature.damage, kind}});
      continue;
    }
    tiles.set(key, {...movement, option, ...(option.aim ? {aim:option.aim} : {})});
  }
  if (tiles.size) return result;
  return {...result, reason:hazards.size ? 'The surveyed openings stop the move before this technique can be used.'
    : 'No surveyed move puts this technique in position before release.'};
}
