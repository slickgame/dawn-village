import assert from 'node:assert/strict';
import { test } from 'node:test';
import { activeMissionCombatSpec, getCurrentActor, restartCombat } from '../src/combat.js';
import { chartedTile, chartedTileLabel, REED_ISLET_BATTLEFIELD_ID, REED_ISLET_CAMPAIGN_RULES } from '../src/chartedBattlefield.js';
import { getEnemyVisualId } from '../src/enemyAssets.js';
import { missionDeploymentReadiness } from '../src/missionDeployment.js';
import { makeReedIsletPractice } from './reed-practice-test-utils.mjs';
import { buildRoutineEncounterSpec } from '../src/routineEncounter.js';

test('Reed Islet opens the authored footbridge contact with four legal shinobi on the approved grid', () => {
  const run = makeReedIsletPractice();
  const mission = run.missions.activeMission;
  const active = mission.routineEncounters.active;
  const deployment = missionDeploymentReadiness(run);
  assert.equal(deployment.ok, true);
  assert.equal(deployment.selectedCount, 4);
  assert.equal(deployment.leader.id, 'player-jonin');
  assert.equal(active.reason, 'reed-footbridge');
  assert.equal(active.preparation, 'standard');
  assert.equal(active.mandatory, true);

  const battle = restartCombat(run);
  const grid = battle.chartedBattlefield;
  assert.equal(grid.id, REED_ISLET_BATTLEFIELD_ID);
  assert.deepEqual([grid.cols, grid.rows], [8, 10]);
  assert.equal(getCurrentActor(battle).id, 'player-jonin');
  assert.equal(battle.winner, null);
  assert.deepEqual(battle.combatants.filter(actor => actor.side === 'ally').map(actor =>
    chartedTileLabel(grid.positions[actor.id])), ['C9', 'D9', 'E9', 'D10']);
  assert.deepEqual(battle.combatants.filter(actor => actor.side === 'enemy').map(actor =>
    [actor.name, chartedTileLabel(grid.positions[actor.id])]), [['Reed Lookout','G6'], ['Toll Enforcer','C3']]);
  assert.deepEqual(battle.combatants.filter(actor => actor.side === 'enemy').map(getEnemyVisualId),
    ['roadside-scout', 'roadside-bruiser']);
});

test('Base Reed practice leaves campaign-only cover and Control off for its existing A/B drills', () => {
  const run = makeReedIsletPractice();
  const mission = run.missions.activeMission;
  const ordinary = buildRoutineEncounterSpec(mission, mission.routineEncounters.active, 'standard');
  assert.equal(ordinary.chartedMapId, REED_ISLET_BATTLEFIELD_ID);
  assert.equal(ordinary.reedIsletRules, REED_ISLET_CAMPAIGN_RULES);
  const { reedIsletRules: _campaignRules, ...practice } = ordinary;
  assert.deepEqual(activeMissionCombatSpec(run), practice);
  const battle = restartCombat(run);
  assert.equal(battle.chartedBattlefield.reedBridgeMantlets, undefined);
  assert.equal(battle.chartedBattlefield.shallowsControlPrototype, undefined);
  assert.equal(chartedTile(battle, { row: 4, col: 1 }), 'deep-water');
  assert.equal(chartedTile(battle, { row: 5, col: 3 }), 'deep-water');
});

test('Reed practice reset is deterministic and independent of all browser storage', () => {
  const keys = ['localStorage', 'sessionStorage'];
  const descriptors = keys.map(key => Object.getOwnPropertyDescriptor(globalThis, key));
  try {
    for (const key of keys) Object.defineProperty(globalThis, key, { configurable: true,
      get() { throw new Error(`Reed preview must not access ${key}`); } });
    const first = makeReedIsletPractice();
    const restarted = makeReedIsletPractice();
    assert.deepEqual(first, restarted);
    assert.notEqual(first, restarted);
    first.missions.activeMission.routineEncounters.active.spec.enemies[0].name = 'Changed';
    const battle = restartCombat(restarted);
    assert.equal(battle.combatants.find(actor => actor.side === 'enemy').name, 'Reed Lookout');
    assert.deepEqual(restarted, makeReedIsletPractice());
  } finally {
    keys.forEach((key, i) => {
      if (descriptors[i]) Object.defineProperty(globalThis, key, descriptors[i]);
      else delete globalThis[key];
    });
  }
});
