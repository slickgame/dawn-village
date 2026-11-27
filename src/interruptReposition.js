import {
  CHARTED_TERRAIN, chartedMoves, chartedSurveyedTiles, chartedTile, chartedTileKey, isChartedBattlefield
} from './chartedBattlefield.js';
import { getCastInterruptForecast } from './castInterruptForecast.js';
import { previewChartedMoveDraft, validChartedMoveDraft } from './chartedMoveDraft.js';
import { applyChartedHazard } from './chartedCombat.js';
import { getCurrentActor } from './combat.js';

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
  const result = {techniqueName:original.name, tiles};
  const draft = validChartedMoveDraft(battle, moveDraft);
  if (draft?.confirmed) return {...result, reason:'Undo the confirmed move to compare other tiles.'};
  const moves = chartedMoves(battle, actor.id);
  if (!moves.size) return {...result, reason:'This turn’s movement is unavailable.'};

  const surveyed = chartedSurveyedTiles(battle, 'ally');
  const north = battle.chartedBattlefield.chartedNorthRow;
  for (const [key, plan] of moves) {
    if (!plan.path.every(tile => tile.row >= north && surveyed.has(chartedTileKey(tile)))) continue;
    const feature = plan.hazard && CHARTED_TERRAIN[chartedTile(battle, plan.hazard)];
    if (feature?.damage >= actor.hp) continue;
    const projected = previewChartedMoveDraft(battle, {...plan, actorId:actor.id});
    const option = forecast(applyChartedHazard(projected, actor.id, plan.hazard));
    if (option?.status !== 'ready') continue;
    tiles.set(key, {to:plan.to, steps:plan.path.length, option,
      ...(option.aim ? {aim:option.aim} : {}),
      ...(feature?.damage ? {hazard:{label:feature.label, damage:feature.damage}} : {})});
  }
  return tiles.size ? result : {...result, reason:'No surveyed move puts this technique in position before release.'};
}
