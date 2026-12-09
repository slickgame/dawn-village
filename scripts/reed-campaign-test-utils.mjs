import assert from 'node:assert/strict';
import { getActionPreview, getAvailableActions, getCurrentActor, playerAct } from '../src/combat.js';
import { recordCombatResolution } from '../src/combatGrowth.js';
import { createChartedMoveDraft, previewChartedMoveDraft, resolveChartedMoveDraft } from '../src/chartedMoveDraft.js';
import { chartedDistance, chartedMoves, chartedPosition } from '../src/chartedBattlefield.js';

export const livingEnemies = battle => battle.combatants.filter(actor => actor.side === 'enemy' && actor.hp > 0);

function bestAttack(battle, actor) {
  const actions = getAvailableActions(actor, battle).filter(action => !action.disabled &&
    action.targetType === 'enemy' && action.basePower > 0);
  return actions.flatMap(action => livingEnemies(battle).map(target => {
    const preview = getActionPreview(battle, actor.id, action.id, target.id);
    return { action, target, score: preview?.cover ? 0 : (preview?.minDamage + preview?.maxDamage) * preview?.hitChance };
  })).filter(row => row.score > 0).sort((a, b) => b.score - a.score)[0];
}

/** Exercise organically available commands while keeping the route tests deterministic. */
export function advanceReedCombatTurn(state, telemetry) {
  const actor = getCurrentActor(state);
  assert.equal(actor?.side, 'ally');
  const enemies = livingEnemies(state);
  const near = point => Math.min(...enemies.map(enemy => chartedDistance(point, chartedPosition(state, enemy.id))));
  const position = chartedPosition(state, actor.id);
  const options = [{ state, move: null, position }, ...Array.from(chartedMoves(state, actor.id).values(), ({ to }) => {
    const move = createChartedMoveDraft(state, to);
    return { move, position: to, state: previewChartedMoveDraft(state, move) };
  }).filter(option => option.move)];
  const candidates = options.map(option => ({ ...option, attack: bestAttack(option.state, actor) }));
  candidates.sort((a, b) => (b.attack?.score || 0) - (a.attack?.score || 0) || near(a.position) - near(b.position));
  const move = candidates[0].move;
  let current = state;
  if (move) {
    const moved = resolveChartedMoveDraft(state, { ...move, confirmed: true });
    assert.ok(moved.ok, moved.reason);
    current = moved.state;
  }
  if (getCurrentActor(current)?.id !== actor.id || current.winner) return { battle: current, telemetry };

  const attack = bestAttack(current, actor);
  const command = attack?.action || getAvailableActions(actor, current).find(action => action.id === 'guard');
  assert.ok(command, `An available command for ${actor.name}`);
  const targetId = attack?.target.id || actor.id;
  const battle = playerAct(current, command.id, targetId);
  assert.notEqual(battle, current, `${actor.name} committed ${command.label}`);
  return { battle, telemetry: recordCombatResolution(telemetry,
    { kind: 'action', beforeState: current, afterState: battle, actor, command, targetId }) };
}
