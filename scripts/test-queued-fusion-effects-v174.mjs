import test from 'node:test';
import assert from 'node:assert/strict';
import { getActionPreview } from '../src/combatBaseCore.js';
import { creationTechnique } from '../src/joninCreation.js';
import { resolveToolMovement } from '../src/toolFields.js';
import { moveThroughWindPath } from '../src/windMovement.js';
import {
  activeSteamZones, applyQueuedFusion, exposeSteamZones, steamAccuracyPenalty, steamObscures, steamPrecisionPenalty,
} from '../src/queuedFusionEffects.js';

function unit(id, side, formationBand, actions = []) {
  return {
    id, name:id, side, formationBand, actions, hp:200, maxHp:200, chakra:50, maxChakra:100,
    conditionTurn:0, conditions:{}, cooldowns:{}, equipment:['Kunai'], supplies:{Kunai:0},
    jonin:{priorityWeapons:['Kunai']}, tool:50, stats:{Strength:50, Agility:50, Control:50, Perception:50, Chakra:50},
    disciplines:{Ninjutsu:50}, training:{},
  };
}

function fixture(recipeId = 'CJ-003') {
  const shrapnel = recipeId === 'CJ-003';
  const components = {
    primer: creationTechnique(shrapnel ? 'kunai-fan' : 'flame-arc'),
    partner: creationTechnique(shrapnel ? 'cutting-gale' : 'water-wall'),
  };
  const primer = unit('a','ally','Front',[components.primer]);
  const partner = unit('b','ally','Mid',[components.partner]);
  const ally = unit('c','ally','Mid',[creationTechnique('kunai-throw')].filter(Boolean));
  const enemy = unit('e','enemy','Mid');
  const second = unit('f','enemy','Mid');
  const third = unit('g','enemy','Back');
  const combatants = [primer,partner,ally,enemy,second,third];
  const state = { combatants, order:['b','g'], turnIndex:0, log:[], gauge:{clock:1,readyAt:{b:1,g:4}}, bandWalls:{} };
  const record = {
    id:recipeId+':1', recipeId, primerId:primer.id, partnerId:partner.id, targetIds:[enemy.id,second.id],
    band:'Mid', components, releasedRoles:['primer','partner'], math:{budget:shrapnel?34:8,accuracy:75,averageExecution:50},
    executionClock:1,
  };
  return { state, record, primer, partner, ally, enemy, second, third };
}

const succeeds = {status:'succeeded',margin:17};
const succeedsOnAim = () => .5;
const get = (state, id) => state.combatants.find(actor => actor.id === id);

test('Shrapnel shares one budget and reserves only a small portion for an exposed ally', () => {
  const { state, record, primer, partner, ally, enemy, second, third } = fixture();
  const result = applyQueuedFusion(state, record, succeeds, succeedsOnAim);
  assert.equal(result.targets.length, 2);
  assert.equal(result.allies.length, 1);
  assert.equal(200-enemy.hp, 15);
  assert.equal(200-second.hp, 15);
  assert.equal(200-ally.hp, 4);
  assert.equal(partner.hp, 200);
  assert.equal(primer.hp, 200);
  assert.equal(third.hp, 200);
  assert.equal(enemyrider(enemy).remaining, 1);
  assert.equal(enemyrider(ally), undefined);
  assert.equal(primer.supplies.Kunai, 0);
  assert.equal(partner.chakra, 50);
});

const enemyrider = target => target.conditions['defense-down'];

test('Shrapnel does not reroute a departed target or redistribute its committed share', () => {
  const { state, record, enemy, second } = fixture();
  record.committedTargetIds = [...record.targetIds];
  record.targetIds = [enemy.id];
  second.formationBand = 'Back';
  const result = applyQueuedFusion(state,record,succeeds,succeedsOnAim);
  assert.deepEqual(result.targets.map(row => row.id), [enemy.id]);
  assert.equal(200 - enemy.hp, 15);
  assert.equal(second.hp, 200);
});

test('Shrapnel honors walls, substitution, and positive damage gating on Defense Down', () => {
  const d = fixture();
  d.second.substitutionPrepared = { mode:'next' };
  d.state.bandWalls['enemy:Mid'] = { integrity:15, element:'Earth', band:'Mid', side:'enemy', expiresAt:100 };
  const result = applyQueuedFusion(d.state,d.record,succeeds,succeedsOnAim);
  assert.equal(d.state.bandWalls['enemy:Mid'].integrity, 0);
  assert.equal(d.enemy.hp, 200);
  assert.equal(d.second.hp, 200);
  assert.equal(d.second.substitutionPrepared, null);
  assert.equal(enemyrider(d.enemy), undefined);
  assert.equal(enemyrider(d.second), undefined);
  assert.equal(result.targets[1].outcome, 'substituted');
});

test('Shrapnel failure runs both reduced ordinary moves from prepaid slots', () => {
  const { state, record } = fixture();
  const result = applyQueuedFusion(state,record,{status:'failed',reason:'synchronization',margin:-3},succeedsOnAim);
  assert.deepEqual(result.fallback.map(row => row.componentId), ['kunai-fan','cutting-gale']);
  assert.ok(get(state,'e').hp < 200);
  assert.equal(enemyrider(get(state,'e')), undefined);
  assert.equal(get(state,'c').hp, 200);
  assert.equal(get(state,'a').supplies.Kunai, 0);
  assert.equal(get(state,'b').chakra, 50);
  assert.equal(state.turnIndex, 0);
});

const reduced = { status: 'failed', reason: 'synchronization', margin: -3 };

test('Shrapnel reduced components share the ceiling for one to three targets and ally exposure', () => {
  for (const count of [1, 2, 3]) {
    for (const exposure of [0, 1, 2]) {
      const d = fixture();
      d.third.formationBand = 'Mid';
      d.ally.formationBand = exposure ? 'Mid' : 'Back';
      if (exposure === 2) d.state.combatants.push(unit('another-ally', 'ally', 'Mid'));
      d.record.targetIds = [d.enemy.id, d.second.id, d.third.id].slice(0, count);
      const fullState = structuredClone(d.state);
      const full = applyQueuedFusion(fullState, d.record, succeeds, succeedsOnAim);
      const fallback = applyQueuedFusion(d.state, d.record, reduced, succeedsOnAim);
      assert.deepEqual(fallback.fallback.map(move => move.componentId), ['kunai-fan', 'cutting-gale']);
      assert.equal(full.allies.length, exposure);
      assert.deepEqual(fallback.allies, []);
      assert.equal(get(d.state, d.ally.id).hp, 200);
      for (const hit of full.targets) {
        const fallbackDamage = fallback.targets.filter(row => row.id === hit.id).reduce((sum, row) => sum + row.damage, 0);
        assert.ok(fallbackDamage > 0 && fallbackDamage < hit.damage, `${count} targets, ${exposure} exposed allies`);
        assert.ok(fallbackDamage <= hit.damage * .65 + 1, 'allow at most one HP of packet rounding');
        assert.equal(enemyrider(get(fullState, hit.id)).remaining, 1);
        assert.equal(enemyrider(get(d.state, hit.id)), undefined);
      }
    }
  }
});

test('Shrapnel reduced release keeps the committed share after a target leaves and a component drops out', () => {
  const baseline = fixture();
  baseline.record.math.budget = 24;
  const standard = applyQueuedFusion(baseline.state, baseline.record, reduced, succeedsOnAim);
  const variant = fixture();
  variant.record.math.budget = 24;
  variant.record.committedTargetIds = [...variant.record.targetIds];
  variant.record.targetIds = [variant.enemy.id];
  variant.second.formationBand = 'Back';
  variant.primer.actions = [];
  const result = applyQueuedFusion(variant.state, variant.record, reduced, succeedsOnAim);
  assert.deepEqual(result.fallback.map(move => move.componentId), ['cutting-gale']);
  assert.deepEqual(result.targets, standard.fallback[1].targets.filter(hit => hit.id === variant.enemy.id));
  assert.equal(get(variant.state, variant.second.id).hp, 200);
});

test('Shrapnel reduced packets still hit walls and respect Substitution', () => {
  const d = fixture();
  d.record.targetIds = [d.enemy.id];
  d.state.bandWalls['enemy:Mid'] = { integrity: 100, element: 'Earth', band: 'Mid', side: 'enemy', expiresAt: 100 };
  applyQueuedFusion(d.state, d.record, reduced, succeedsOnAim);
  assert.equal(get(d.state, d.enemy.id).hp, 200);
  const remaining = d.state.bandWalls['enemy:Mid'].integrity;
  assert.ok(remaining < 100 && remaining > 80, 'the smaller prepaid packets apply to the wall');

  const baseline = fixture();
  baseline.record.targetIds = [baseline.enemy.id];
  const clean = applyQueuedFusion(baseline.state, baseline.record, reduced, succeedsOnAim);
  const escape = fixture();
  escape.record.targetIds = [escape.enemy.id];
  escape.enemy.substitutionPrepared = { mode: 'next' };
  const result = applyQueuedFusion(escape.state, escape.record, reduced, succeedsOnAim);
  assert.deepEqual(result.fallback[0].targets, []);
  assert.deepEqual(result.fallback[1].targets, clean.fallback[1].targets);
  assert.equal(get(escape.state, escape.enemy.id).substitutionPrepared, null);
});

test('Full steam scalds enemy occupants, applies first Burn, and uses turn-safe exposure receipts', () => {
  const d = fixture('CJ-005');
  d.record.targetIds = [d.enemy.id];
  const expanded = applyQueuedFusion(d.state,d.record,succeeds,succeedsOnAim);
  assert.equal(expanded.zoneId, 'CJ-005:1');
  assert.deepEqual(expanded.targets.map(target => target.id), ['e', 'f']);
  assert.equal(activeSteamZones(d.state)[0].turns, 2);
  assert.equal(d.enemy.hp, 192);
  assert.equal(d.enemy.conditions.burn.tier, 1);
  assert.equal(d.ally.hp, 200);
  assert.equal(d.third.hp, 200);
  assert.deepEqual(exposeSteamZones(d.state,d.enemy), []);
  const save = JSON.parse(JSON.stringify(d.state));
  const enemy = get(save,'e');
  enemy.conditionTurn++;
  delete enemy.conditions.burn;
  assert.equal(exposeSteamZones(save,enemy)[0].damage, 8);
  assert.equal(enemy.conditions.burn, undefined);
  const third = get(save,'g');
  third.formationBand = 'Mid';
  assert.equal(exposeSteamZones(save,third)[0].burn, true);
  assert.deepEqual(exposeSteamZones(save,third), []);
  save.gauge.clock = save.steamZones[0].expiresAt;
  assert.equal(activeSteamZones(save).length, 0);
  assert.equal(steamPrecisionPenalty(save,enemy), 0);
});

test('An absorbed scald does not consume the first meaningful Burn exposure', () => {
  const d = fixture('CJ-005');
  d.enemy.conditions.barrier = { remaining:2,integrity:8 };
  applyQueuedFusion(d.state,d.record,succeeds,succeedsOnAim);
  assert.equal(d.enemy.hp, 200);
  assert.equal(d.enemy.conditions.burn, undefined);
  d.enemy.conditionTurn++;
  assert.equal(exposeSteamZones(d.state,d.enemy)[0].burn, true);
});

test('Steam scalds a two-band crossing at the intermediate band exactly once', () => {
  const d = fixture('CJ-005');
  applyQueuedFusion(d.state,d.record,succeeds,succeedsOnAim);
  const shifted = { ...d.state, combatants:d.state.combatants.map(actor => actor.id === 'g'
    ? { ...actor, formationBand:'Front' }
    : actor) };
  const moved = resolveToolMovement(d.state,shifted);
  const runner = get(moved,'g');
  assert.equal(runner.formationBand, 'Front');
  assert.equal(runner.hp, 192);
  assert.equal(runner.conditions.burn.tier, 1);
  assert.match(moved.log.at(-1), /takes 8 HP scald/);
  moveThroughWindPath(moved,runner,'Back');
  assert.equal(runner.hp, 192);
  assert.equal(d.third.hp, 200);

  const late = structuredClone(d.state);
  late.gauge.readyAt.b = late.steamZones[0].expiresAt;
  const afterExpiry = { ...late, combatants:late.combatants.map(actor => actor.id === 'g'
    ? { ...actor, formationBand:'Front' }
    : actor) };
  assert.equal(get(resolveToolMovement(late,afterExpiry),'g').hp, 200);
});

test('Steam obscures both directions and supports same-band, sensor, and area counterplay', () => {
  const d = fixture('CJ-005');
  const shot = {targetType:'enemy',tags:['Ranged']};
  applyQueuedFusion(d.state,d.record,succeeds,succeedsOnAim);
  assert.equal(steamAccuracyPenalty(d.state,d.primer,d.enemy,shot), 15);
  assert.equal(steamAccuracyPenalty(d.state,d.third,d.ally,shot), 15);
  assert.equal(steamAccuracyPenalty(d.state,d.enemy,d.primer,shot), 25);
  assert.equal(steamObscures(d.state,d.ally,d.enemy,shot), false);
  assert.equal(steamObscures(d.state,d.primer,d.enemy,{...shot,area:true}), false);
  assert.equal(steamAccuracyPenalty(d.state,d.enemy,d.primer,{...shot,area:true}), 25);
  d.primer.knownTechniques = ['Basic Chakra Sense'];
  d.enemy.detectedBy = ['ally'];
  assert.equal(steamAccuracyPenalty(d.state,d.primer,d.enemy,shot), 0);
});

test('Production attack preview reflects bilateral steam cover and Precision Down', () => {
  const d = fixture('CJ-005');
  d.primer.actions.push(creationTechnique('ember-shot'));
  d.enemy.actions = [creationTechnique('ember-shot')];
  const before = getActionPreview(d.state,'a','ember-shot','e').hitChance;
  const reverse = getActionPreview(d.state,'e','ember-shot','a').hitChance;
  applyQueuedFusion(d.state,d.record,succeeds,succeedsOnAim);
  assert.equal(getActionPreview(d.state,'a','ember-shot','e').hitChance, before-15);
  assert.equal(getActionPreview(d.state,'e','ember-shot','a').hitChance, reverse-25);
});

test('A narrow miss produces smaller partial steam without scald, and loses its effects at expiry', () => {
  const d = fixture('CJ-005');
  const shot = {targetType:'enemy',tags:['Ranged']};
  const result = applyQueuedFusion(d.state,d.record,{status:'failed',reason:'synchronization',margin:-10},succeedsOnAim);
  assert.equal(result.partial, true);
  assert.equal(activeSteamZones(d.state)[0].turns, 1);
  assert.equal(steamPrecisionPenalty(d.state,d.enemy), 15);
  assert.equal(steamPrecisionPenalty(d.state,d.ally), 0);
  assert.equal(steamAccuracyPenalty(d.state,d.primer,d.enemy,shot), 10);
  assert.equal(steamAccuracyPenalty(d.state,d.enemy,d.primer,shot), 15);
  assert.equal(steamAccuracyPenalty(d.state,d.third,d.ally,shot), 0);
  assert.equal(d.enemy.hp, 200);
  assert.equal(d.enemy.conditions.burn, undefined);
  assert.deepEqual(exposeSteamZones(d.state,d.enemy), []);
  d.state.gauge.clock = d.state.steamZones[0].expiresAt;
  assert.equal(steamPrecisionPenalty(d.state,d.enemy), 0);
});

test('Overlap collapse uses the legal dominant released component and never makes a steam zone', () => {
  const d = fixture('CJ-005');
  d.record.targetIds = [];
  d.partner.stats.Control = 65;
  const result = applyQueuedFusion(d.state,d.record,{status:'failed',reason:'overlap-lost',margin:20},succeedsOnAim);
  assert.deepEqual(result.fallback.map(row => row.componentId), ['water-wall']);
  assert.equal(d.state.bandWalls['ally:Mid'].integrity, 21);
  assert.equal(activeSteamZones(d.state).length, 0);
  const cancel = fixture('CJ-005');
  cancel.record.releasedRoles = [];
  applyQueuedFusion(cancel.state,cancel.record,{status:'cancelled',margin:-50},succeedsOnAim);
  assert.equal(activeSteamZones(cancel.state).length, 0);
  assert.deepEqual(cancel.state.bandWalls, {});
});
