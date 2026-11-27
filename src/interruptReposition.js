import {
  CHARTED_TERRAIN, chartedMoves, chartedSurveyedTiles, chartedTileKey, isChartedBattlefield
} from './chartedBattlefield.js';
import { castReadReport } from './advancedSensory.js';
import { getCastInterruptForecast } from './castInterruptForecast.js';
import { createChartedMoveDraft, previewChartedMoveDraft, validChartedMoveDraft } from './chartedMoveDraft.js';
import { getChartedMovePreview, getCurrentActor } from './combat.js';

function openingContext(battle, preview, techniqueId) {
  if (!isChartedBattlefield(battle) || battle.winner || battle.chartedMovePreview ||
      preview?.source !== 'Cast Read' || typeof techniqueId !== 'string') return null;
  const actor = getCurrentActor(battle);
  if (actor?.side !== 'ally' || actor.casting || actor.hp <= 0) return null;
  const caster = battle.combatants.find(unit => unit.id === preview.ownerId);
  if (!caster?.casting) return null;
  const forecast = state => getCastInterruptForecast(state, caster, {techniqueId})?.rows[0];
  const original = forecast(battle);
  if (original?.status !== 'blocked' && original?.status !== 'range') return null;
  const castKey = JSON.stringify([caster.id, caster.castSequence || caster.conditionTurn || 0, caster.casting.actionId]);
  return {actor, caster, castKey, forecast, original};
}

function surveyedRoute(battle) {
  const surveyed = chartedSurveyedTiles(battle, 'ally');
  const north = battle.chartedBattlefield.chartedNorthRow;
  return path => path.every(tile => tile.row >= north && surveyed.has(chartedTileKey(tile)));
}

const samePoint = (a, b) => !!a && !!b && a.row === b.row && a.col === b.col;

/** Compare alternatives from the turn's committed position, with the same survey as a move draft. */
export function getInterruptReposition(battle, preview, techniqueId, {moveDraft} = {}) {
  const context = openingContext(battle, preview, techniqueId);
  if (!context) return null;
  const {actor, castKey, forecast, original} = context;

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
  const turn = createChartedMoveDraft(battle, firstMove.to)?.turn;
  if (!turn) return {...result, reason:'This turn’s movement is unavailable.'};

  const routeIsSurveyed = surveyedRoute(battle);
  for (const [key, plan] of moves) {
    if (!routeIsSurveyed(plan.path)) continue;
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
    tiles.set(key, {...movement, turn, castKey, option, ...(option.aim ? {aim:option.aim} : {})});
  }
  if (tiles.size) return result;
  return {...result, reason:hazards.size ? 'The surveyed openings stop the move before this technique can be used.'
    : 'No surveyed move puts this technique in position before release.'};
}

/** Stage a previously shown opening as a standard, unconfirmed move, without resolving the turn. */
export function stageInterruptReposition(battle, preview, techniqueId, candidate, {moveDraft} = {}) {
  const fail = reason => ({ok:false, reason});
  if (moveDraft?.confirmed) return fail('Undo the confirmed move before staging another.');
  if (candidate?.hazard || candidate?.option?.status !== 'ready' || candidate.option.id !== techniqueId) {
    return fail('Only a clear interrupt opening can be staged.');
  }
  const context = openingContext(battle, preview, techniqueId);
  if (!context || candidate.castKey !== context.castKey ||
      preview.techniqueName !== castReadReport(battle, 'ally', context.caster)?.name) {
    return fail('This interrupt forecast is no longer current.');
  }

  const {actor, forecast} = context;
  const draft = createChartedMoveDraft(battle, candidate.to);
  if (!draft || draft.turn !== candidate.turn || !samePoint(draft.from, candidate.from) ||
      draft.hazard || draft.stopped || !surveyedRoute(battle)(draft.path) ||
      !getChartedMovePreview(battle, actor.id, draft.to).legal ||
      !Array.isArray(candidate.path) || candidate.steps !== draft.path.length ||
      candidate.path.length !== draft.path.length || !draft.path.every((tile, index) => samePoint(tile, candidate.path[index]))) {
    return fail('This surveyed move is no longer available. Preview the route again.');
  }
  if (forecast(previewChartedMoveDraft(battle, draft))?.status !== 'ready') {
    return fail('The move no longer puts this technique in position before release.');
  }
  return {ok:true, draft};
}
