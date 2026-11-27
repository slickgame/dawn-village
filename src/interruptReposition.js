import {
  CHARTED_TERRAIN, chartedMoveRecovery, chartedMoves, chartedPosition, chartedSurveyedTiles, chartedTileKey, isChartedBattlefield
} from './chartedBattlefield.js';
import { castReadReport } from './advancedSensory.js';
import { getCastInterruptForecast } from './castInterruptForecast.js';
import { createChartedMoveDraft, previewChartedMoveDraft, validChartedMoveDraft } from './chartedMoveDraft.js';
import { getChartedMovePreview, getCurrentActor } from './combat.js';
import { createInterruptTurnOrderComparison } from './interruptTurnOrder.js';
import { getTurnOrderCastReach } from './turnOrderCastReach.js';

const legacyCastKeys = new WeakMap();
function pendingCastKey(caster) {
  const cast = caster?.casting;
  if (!cast || typeof cast !== 'object') return null;
  if (caster.castSequence) return JSON.stringify([caster.id, caster.castSequence, cast.actionId]);
  // Match turn-order's exact object identity for legacy casts without exposing the cast itself.
  if (!legacyCastKeys.has(cast)) legacyCastKeys.set(cast, Symbol());
  return legacyCastKeys.get(cast);
}

// This handoff returns to the same actor's committed turn and starting tile, not a stored route.
const committedPositionKey = (battle, actor) => {
  const position = chartedPosition(battle, actor.id);
  return JSON.stringify([
    battle.chartedBattlefield.id, actor.id, actor.conditionTurn || 0,
    battle.gauge?.turns?.[actor.id] || 0, battle.gauge?.clock || 0,
    position?.row, position?.col
  ]);
};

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
  const castKey = pendingCastKey(caster);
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
  let compareTurnOrder;
  for (const [key, plan] of moves) {
    if (!routeIsSurveyed(plan.path)) continue;
    const projected = previewChartedMoveDraft(battle, {...plan, actorId:actor.id});
    const option = forecast(projected);
    if (option?.status !== 'ready') continue;
    const movement = {from:{...plan.from}, to:{...plan.to}, path:plan.path.map(tile => ({...tile})),
      steps:plan.path.length, recoveryAdded:chartedMoveRecovery(plan.path)};
    if (plan.stopped) {
      // A chart hazard is terminal, and a stopped move cannot chain the selected technique.
      const kind = plan.stopped;
      const feature = CHARTED_TERRAIN[kind];
      if (plan.hazard && feature) hazards.set(key, {...movement,
        hazard:{point:{...plan.hazard}, label:feature.label, damage:feature.damage, kind}});
      continue;
    }
    compareTurnOrder ||= createInterruptTurnOrderComparison(battle);
    const turnOrder = compareTurnOrder(movement.recoveryAdded);
    tiles.set(key, {...movement, turn, castKey, option, ...(option.aim ? {aim:option.aim} : {}),
      ...(turnOrder ? {turnOrder} : {})});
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
  return {ok:true, draft, returnToken:{positionKey:committedPositionKey(battle, actor),
    ownerId:context.caster.id, castKey:context.castKey, techniqueId}};
}

/** Rebuild a staged move's source forecast after Undo. Nothing from the old comparison is reused. */
export function getInterruptRepositionReturn(battle, token) {
  if (!isChartedBattlefield(battle) || battle.winner || battle.chartedMovePreview ||
      typeof token?.positionKey !== 'string' || typeof token.techniqueId !== 'string') return null;
  const actor = getCurrentActor(battle);
  if (actor?.side !== 'ally' || actor.casting || actor.hp <= 0 ||
      committedPositionKey(battle, actor) !== token.positionKey) return null;
  const caster = battle.combatants.find(unit => unit.id === token.ownerId);
  if (!caster?.casting || pendingCastKey(caster) !== token.castKey) return null;

  // Archive reports also work here, including casts not in the visible turn-order window.
  const entry = {type:'cast', actor:caster, label:caster.casting.label, existing:true};
  const reach = getTurnOrderCastReach(battle, entry);
  const row = reach?.interrupt?.rows.find(option => option.id === token.techniqueId);
  if (!row || !row.route && row.status !== 'blocked' && row.status !== 'range') return null;
  return {entry, reach, techniqueId:token.techniqueId};
}
