import assert from 'node:assert/strict';
import test from 'node:test';
import { getActionPreview, getCurrentActor, playerAct } from '../src/combat.js';
import { BURST_STEP, bodyFlickerDestinations } from '../src/bodyFlicker.js';
import { applyFormationPlan, formationPlanForAction } from '../src/formation.js';
import { creationTechnique, finalizeCreator, freshCreator, includedIds, techniqueReason } from '../src/joninCreation.js';
import { buildJoninCombatProfile, techniqueById } from '../src/techniques.js';

const draft = (changes = {}) => ({ ...freshCreator(), name: 'Physical creator test', ...changes });
const pace = { Strength: 74, Agility: 68, Control: 74, Perception: 65, Resolve: 65, Vitality: 72, Chakra: 70 };
const unit = (id, side, band, actions = [], patch = {}) => ({
  id, name: id, kind: side === 'ally' ? 'genin' : 'enemy', side, formationBand: band,
  hp: 100, maxHp: 100, chakra: 100, maxChakra: 100, stats: pace,
  disciplines: { Taijutsu: 80, Ninjutsu: 50, Genjutsu: 50 }, conditionTurn: 0,
  conditions: {}, cooldowns: {}, equipment: [], supplies: {}, actions, ...patch,
});

function battleWith(actor = {}) {
  return {
    combatants: [
      unit('ninja', 'ally', 'Front', [BURST_STEP], { bodyFlickerBandChoice: 'Back', ...actor }),
      unit('ally', 'ally', 'Mid', [techniqueById('guard')]),
      unit('target', 'enemy', 'Front', [techniqueById('guard')]),
    ],
    round: 1, order: ['ninja', 'ally', 'target'], turnIndex: 0, log: [], winner: null,
    gauge: { clock: 0, readyAt: { ninja: 0, ally: .1, target: 3 }, turns: {} },
  };
}

test('Burst Step takes the normal action and charges one recovery band only for a two-band route', () => {
  const gauge = {};
  for (const [to, formationRecovery] of [['Mid', 0], ['Back', 10]]) {
    const battle = battleWith({ bodyFlickerBandChoice: to });
    const preview = getActionPreview(battle, 'ninja', BURST_STEP.id);
    assert.equal(preview.action.cost, 0);
    assert.equal(preview.bodyFlicker.formationRecovery, formationRecovery);
    const result = playerAct(battle, BURST_STEP.id);
    const ninja = result.combatants[0];
    assert.equal(ninja.formationBand, to);
    assert.equal(ninja.chakra, 100);
    assert.equal(ninja.conditionTurn, 1);
    assert.equal(ninja.conditions['flicker-evasion'], undefined);
    assert.equal(getCurrentActor(result).id, 'ally');
    gauge[to] = result.gauge.readyAt.ninja;
  }
  assert.ok(gauge.Back > gauge.Mid);
});

test('Burst Step respects blocked movement and stops on a lethal first boundary', () => {
  const map = battleWith();
  map.formationBlockedBoundaries = [{ side: 'ally', from: 'Mid', to: 'Back' }];
  assert.deepEqual(bodyFlickerDestinations(map, map.combatants[0], BURST_STEP), ['Mid']);
  const rejected = playerAct(map, BURST_STEP.id);
  assert.equal(rejected.turnIndex, map.turnIndex);
  assert.equal(rejected.combatants[0].formationBand, 'Front');
  assert.equal(rejected.combatants[0].chakra, 100);
  delete map.formationBlockedBoundaries;
  map.formationBoundaryHazards = [{ side: 'ally', from: 'Front', to: 'Mid', damage: 100 }];
  const result = playerAct(map, BURST_STEP.id);
  assert.equal(result.combatants[0].hp, 0);
  assert.equal(result.combatants[0].formationBand, 'Mid');
  assert.equal(map.combatants[0].hp, 100);
});

test('Driving Shoulder waives one base recovery band and respects map boundaries', () => {
  const move = techniqueById('driving-shoulder');
  assert.ok(move);
  const state = battleWith({ formationBand: 'Back', actions: [move] });
  const [actor, , target] = state.combatants;
  const plan = formationPlanForAction(state, actor, move, target);
  assert.equal(plan.bandsMoved, 2);
  assert.equal(plan.recoveryAdded, 10);
  const approached = applyFormationPlan(state, actor.id, plan);
  assert.equal(approached.combatants[0].formationBand, 'Front');
  assert.equal(approached.combatants[0].pendingFormationRecovery, 10);
  const blocked = { ...state, formationBlockedBoundaries: [{ from: 'Mid', to: 'Front', side: 'ally' }] };
  assert.equal(formationPlanForAction(blocked, actor, move, target).legal, false);
});

test('buying and restoring new actions enforces rank, compatible equipment and creator prerequisites', () => {
  const palm = creationTechnique('chakra-driven-palm');
  assert.match(techniqueReason(draft(), palm), /Primary Taijutsu/);
  assert.match(techniqueReason(draft({ primary: 'Taijutsu', secondary: 'Ninjutsu' }), palm), /Guard Breaker/);
  const strong = draft({ primary: 'Taijutsu', secondary: 'Ninjutsu', selectedTechniqueIds: ['guard-breaker', 'chakra-driven-palm', 'burst-step'] });
  const restored = JSON.parse(JSON.stringify(finalizeCreator(strong)));
  assert.equal(restored.creationPointsSpent, 6);
  assert.ok(buildJoninCombatProfile(restored).actions.some(action => action.id === 'chakra-driven-palm'));
  assert.match(techniqueReason(draft({ attributes: { ...pace, Agility: 69 } }), creationTechnique('burst-step')), /Agility 70/);
  assert.equal(techniqueById('guard-break').rank, 'D');
  assert.equal(techniqueById('guard-breaker').rank, 'C');

  const nerve = creationTechnique('senbon-nerve-strike');
  const needles = draft({ specialty: 'Ninja Tools', priorityWeapons: ['Senbon'], selectedTechniqueIds: [nerve.id] });
  assert.ok(includedIds(needles).includes('senbon-throw'));
  assert.ok(!includedIds(needles).includes('kunai-throw'));
  assert.throws(() => finalizeCreator(needles), /anatomy training/);
  assert.equal(finalizeCreator({ ...needles, anatomyTraining: true }).anatomyTraining, true);

  const ricochet = creationTechnique('ricochet-throw');
  const thrower = draft({ specialty: 'Ninja Tools', priorityWeapons: ['Shuriken'], selectedTechniqueIds: [ricochet.id] });
  assert.match(techniqueReason(thrower, ricochet), /Perception 85/);
  thrower.attributes = { ...thrower.attributes, Strength: 70, Perception: 85 };
  assert.ok(buildJoninCombatProfile(finalizeCreator(thrower)).actions.some(action => action.id === ricochet.id));
});
