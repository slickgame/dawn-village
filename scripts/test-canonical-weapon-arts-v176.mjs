import assert from 'node:assert/strict';
import test from 'node:test';
import {createCombat, getActionPreview, getAvailableActions, playerAct} from '../src/combatTimeline.js';
import {resolveSingleAction} from '../src/combatBaseCore.js';
import {shiftFormationActor} from '../src/formation.js';
import {moveThroughWindPath} from '../src/windMovement.js';
import {freshCreator, finalizeCreator} from '../src/joninCreation.js';

const playerId = 'player-jonin';
const fighter = (state, id = playerId) => state.combatants.find(actor => actor.id === id);
const fixed = (fn, value = .1) => {
  const previous = Math.random;
  Math.random = () => value;
  try { return fn(); } finally { Math.random = previous; }
};
function fixture(ids) {
  const initial = freshCreator();
  const jonin = finalizeCreator({
    ...initial, name: 'Field Tester', specialty: 'Ninja Tools',
    priorityWeapons: ids.includes('senbon-nerve-strike') ? ['Senbon'] : ['Kunai'],
    anatomyTraining: true, attributes: {...initial.attributes, Strength: 70, Perception: 85}, selectedTechniqueIds: ids
  });
  const state = createCombat({jonin, squad: []});
  for (const actor of state.combatants) {
    Object.assign(actor, {hp: 1000, maxHp: 1000, conditionTurn: 0, conditions: {}, formationBand: 'Front'});
    actor.stats = {...actor.stats, Agility: 50, Perception: 50, Strength: 50, Resolve: 50};
  }
  const player = fighter(state);
  player.equipment = ['Kunai', 'Shuriken', 'Senbon'];
  player.supplies = {Kunai: 12, Shuriken: 12, Senbon: 12};
  player.stats.Perception = 85;
  state.inventory = {'wire-charge': 3, 'explosive-tag': 4};
  state.carriedPacks = {[playerId]: {...state.inventory}};
  state.order = [playerId, ...state.combatants.filter(actor => actor.side === 'enemy').map(actor => actor.id)];
  state.turnIndex = 0;
  state.gauge = {clock: 0, turns: {}, readyAt: Object.fromEntries(state.order.map(id => [id, id===playerId?0:100]))};
  return {state, player, target: fighter(state,state.order[1]), other: fighter(state,state.order[2])};
}

test('direct Wire Snare applies physical one-turn Bind without damage, spends supplies on an attempt', () => {
  const {state, player, target} = fixture(['wire-snare']);
  const result = fixed(() => resolveSingleAction(state, playerId, 'wire-snare', target.id));
  assert.equal(fighter(result, target.id).hp, 1000);
  assert.equal(fighter(result, target.id).conditions.bind?.remaining, 1);
  assert.equal(fighter(result, target.id).conditions.bind.source, 'physical');
  assert.equal(fighter(result).supplies.Kunai, player.supplies.Kunai - 1);
  assert.equal(result.inventory['wire-charge'], 2);
  target.physicalControlImmune = true;
  const immune = fixed(() => resolveSingleAction(state, playerId, 'wire-snare', target.id));
  assert.equal(fighter(immune, target.id).conditions.bind, undefined);
});

test('Wire Snare trip line is a learned combat option and stops a multi-band shift once after reload', () => {
  const {state, target, other, player} = fixture(['wire-snare']);
  assert.ok(getAvailableActions(player, state).some(action => action.id === 'wire-snare-trip-line'));
  const placed = fixed(() => playerAct(state, 'wire-snare-trip-line', null));
  assert.equal(placed.inventory['wire-charge'], 2);
  assert.equal(fighter(placed).supplies.Kunai, 11);
  assert.ok(!fighter(placed).actions.some(action => action.id === 'wire-snare-trip-line'));
  assert.ok(getAvailableActions(fighter(placed), placed).find(action => action.id === 'wire-snare').disabled);
  const reloaded = JSON.parse(JSON.stringify(placed));
  const crossed = fixed(() => shiftFormationActor(reloaded, target.id, 'Back'));
  assert.equal(crossed.destinationBand, 'Mid');
  assert.equal(crossed.bandsMoved, 1);
  assert.equal(crossed.recoveryAdded, 10);
  assert.equal(fighter(crossed.state,target.id).conditions.bind.remaining, 1);
  const after = fixed(() => shiftFormationActor(crossed.state, other.id, 'Back'));
  assert.equal(after.destinationBand, 'Back');
  assert.equal(fighter(after.state,other.id).conditions.bind, undefined);
  const wind = JSON.parse(JSON.stringify(placed));
  assert.equal(moveThroughWindPath(wind, fighter(wind,target.id), 'Back', [], () => .1), 1);
});

test('Wire Snare rejects unavailable boundary and exposes the other legal choice', () => {
  const {state, player} = fixture(['wire-snare']);
  state.formationBlockedBoundaries = [{from: 'Front', to: 'Mid', side: 'enemy'}];
  assert.match(getActionPreview(state, playerId, 'wire-snare-trip-line', playerId).supportLabel, /Mid ↔ Back/);
  state.formationBlockedBoundaries.push({from: 'Back', to: 'Mid'});
  assert.equal(playerAct(state, 'wire-snare-trip-line', null), state);
  assert.equal(state.inventory['wire-charge'], 3);
  const noWire = fixture(['explosive-tag-volley']);
  assert.ok(!getAvailableActions(noWire.player, noWire.state).some(action => action.id === 'wire-snare-trip-line'));
});

test('Ricochet Throw requires a clear authored path and spends the preferred equipped projectile', () => {
  const {state, player, target} = fixture(['ricochet-throw']);
  const id = 'ricochet-throw';
  player.preferredBasicAttackId = 'shuriken-toss';
  assert.equal(getActionPreview(state, playerId, id, target.id), null);
  assert.equal(resolveSingleAction(state, playerId, id, target.id), state);
  const path = {hard:true, surfaceId:'test-wall', fromSide:'ally', fromBand:'Front', toSide:'enemy', toBand:'Front'};
  state.environment.ricochetPaths = [path];
  const simple = getActionPreview(state, playerId, id, target.id);
  target.simpleCoverAccuracyPenalty = 25;
  assert.equal(getActionPreview(state, playerId, id, target.id).hitChance, simple.hitChance);
  path.complexity = 2;
  assert.equal(getActionPreview(state, playerId, id, target.id).hitChance, simple.hitChance-10);
  const result = fixed(() => playerAct(state, id, target.id));
  assert.equal(fighter(result).supplies.Shuriken, 11);
  assert.equal(fighter(result).supplies.Kunai, 12);
  assert.ok(fighter(result,target.id).hp < 1000);
});

test('Explosive Tag Volley selects the whole band, warns of collateral and pays exactly two supplies', () => {
  const {state, player, target, other} = fixture(['explosive-tag-volley']);
  const id = 'explosive-tag-volley';
  player.blastZone = 'shared';
  other.blastZone = 'shared';
  const back = state.combatants.find(actor => actor.side==='enemy'&&actor.id!==target.id&&actor.id!==other.id);
  back.formationBand = 'Back';
  const preview = getActionPreview(state, playerId, id, other.id);
  assert.deepEqual(preview.tagVolleyPlan.targets.map(entry => entry.id), [target.id, other.id, playerId]);
  assert.match(preview.interactionLabel, /friendly fire/);
  const result = fixed(() => playerAct(state, id, other.id));
  for (const unit of [target.id, other.id, playerId]) assert.ok(fighter(result,unit).hp < 1000);
  assert.equal(fighter(result,back.id).hp, 1000);
  assert.equal(fighter(result).supplies.Kunai, 10);
  assert.equal(result.inventory['explosive-tag'], 2);
  assert.equal(result.carriedPacks[playerId]['explosive-tag'], 2);
  assert.ok(!fighter(result).actions.find(action => action.id===id).committedBlast);
});

test('Volley misses pay once; another carrier stock and hidden fighters cannot select a band', () => {
  const {state, target} = fixture(['explosive-tag-volley']);
  const id = 'explosive-tag-volley';
  const missed = fixed(() => resolveSingleAction(state, playerId, id, target.id), .999);
  assert.ok(missed.combatants.every(actor => actor.hp === 1000));
  assert.equal(missed.inventory['explosive-tag'], 2);
  state.carriedPacks[playerId]['explosive-tag'] = 1;
  state.carriedPacks.other = {'explosive-tag': 3};
  assert.equal(playerAct(state,id,target.id), state);
  state.carriedPacks[playerId]['explosive-tag'] = 2;
  assert.equal(playerAct(state,id,playerId), state);
  target.hidden = true;
  assert.equal(playerAct(state,id,target.id), state);
});

test('Senbon Nerve Strike spends one needle and has a selected precision rider and fast recovery', () => {
  const {state, player, target} = fixture(['senbon-nerve-strike']);
  const id = 'senbon-nerve-strike';
  player.senbonSelections = {[id]: ['arm']};
  const preview = getActionPreview(state, playerId, id, target.id);
  assert.match(preview.supportLabel, /Damage Down/);
  const result = fixed(() => resolveSingleAction(state, playerId, id, target.id));
  assert.equal(fighter(result).supplies.Senbon, 11);
  assert.equal(fighter(result).pendingGaugeAdvance, 10);
  assert.equal(fighter(result,target.id).conditions['damage-down'].power, .1);
  assert.equal(fighter(result,target.id).conditions['damage-down'].remaining, 2);
  assert.equal(fighter(result,target.id).conditions.slow, undefined);
});
