import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveSingleAction } from '../src/combatBaseCore.js';
import { applyCombatGrowth, createCombatTelemetry, finalizeCombatTelemetry } from '../src/combatGrowth.js';
import { defaultEquipmentLoadout } from '../src/equipment.js';
import { actFirestorm } from '../src/firestormCombat.js';
import { comboTeamKey } from '../src/firestormReservation.js';
import { generateSquad } from '../src/generator.js';
import { creationTechnique, finalizeCreator, freshCreator } from '../src/joninCreation.js';
import { createMissionCombat } from '../src/missionCombat.js';
import { resolvePairPractice } from '../src/pairPractice.js';
import { actQueuedFusion, cancelQueuedFusion, previewQueuedFusion } from '../src/queuedFusions.js';
import { commitTerrainFollowup, settleTerrainFollowup, followupKnowledgeKey, followupPairKey } from '../src/terrainFollowups.js';

const leaderId = 'player-jonin';
const partnerId = 'partner';
const alternateId = 'alternate';
const missionId = 'lantern-road-test';
const recipes = [
  { id: 'CJ-002', label: 'Thunder Current', leader: 'slick-ground', partner: 'chain-arc', evidence: 'terrainFollowupLearning' },
  { id: 'CJ-004', label: 'Mudslide Shift', leader: 'slick-ground', partner: 'ground-shift', evidence: 'terrainFollowupLearning' },
  { id: 'CJ-003', label: 'Shrapnel Cyclone', leader: 'cutting-gale', partner: 'kunai-fan', evidence: 'queuedFusionLearning' },
  { id: 'CJ-005', label: 'Scalding Veil', leader: 'flame-arc', partner: 'water-wall', evidence: 'queuedFusionLearning' },
];
const firestorm = { id: 'CJ-001', leader: 'fire-wall', partner: 'vacuum-pull' };
const fighter = (battle, id) => battle.combatants.find(actor => actor.id === id);

function reload(value) {
  return JSON.parse(JSON.stringify(value));
}

function withRoll(value, resolve) {
  const previous = Math.random;
  Math.random = () => value;
  try {
    return resolve();
  } finally {
    Math.random = previous;
  }
}

function fixture(recipe, { drill = 20, learned = true, encounterId = 'patrol:first', routine = true } = {}) {
  const [first, second] = generateSquad('mission-pair-drill');
  const componentLabel = creationTechnique(recipe.partner).label;
  const squad = [first, second].map((student, index) => ({
    ...student,
    id: index ? alternateId : partnerId,
    equipmentLoadout: defaultEquipmentLoadout(),
    hidden: { ...student.hidden, toolFamiliarity: { ...student.hidden.toolFamiliarity, Kunai: 55 } },
    visible: { ...student.visible, techniques: [componentLabel] }
  }));
  const spec = { id: encounterId, missionId, kind: routine ? 'routine' : 'dangerous', enemyCount: 1 };
  const encounter = { status: 'combat', spec };
  const mission = {
    id: missionId,
    ...(routine ? { routineEncounters: { active: encounter } } : { encounterState: encounter }),
    resources: { allies: Object.fromEntries([leaderId, partnerId, alternateId].map(id => [id, {
      hp: 1000, hpRatio: 1, chakra: 1000, chakraRatio: 1, supplies: { Kunai: 8 }
    }])) }
  };
  const recipeKey = recipe.id === firestorm.id ? comboTeamKey : (a, b) => followupKnowledgeKey(recipe.id, a, b);
  const key = recipeKey(leaderId, partnerId);
  const alternateKey = recipeKey(leaderId, alternateId);
  const run = {
    seed: 'mission-pair-study', day: 5,
    jonin: {
      ...finalizeCreator({ ...freshCreator(), name: 'Mentor', primary: 'Ninjutsu', secondary: 'Taijutsu', affinity: 'Water' }),
      knownTechniques: [creationTechnique(recipe.leader).label]
    },
    squad,
    comboKnowledge: { ...(learned ? { [key]: { learned: true, drill } } : {}), [alternateKey]: { learned: true, drill: 10 } },
    pairChemistry: { [followupPairKey(leaderId, partnerId)]: 35 },
    missions: { activeMission: mission }
  };
  const battle = createMissionCombat(run, spec);
  for (const actor of battle.combatants) {
    actor.hp = actor.maxHp = actor.chakra = actor.maxChakra = 1000;
    actor.conditions = {};
    actor.formationBand = 'Mid';
    actor.stats = { Strength: 50, Vitality: 50, Agility: 50, Chakra: 50, Control: 50, Perception: 50, Resolve: 50 };
    actor.disciplines = { Ninjutsu: 50, Taijutsu: 50, Genjutsu: 50 };
    if (actor.side !== 'ally') continue;
    actor.actions = [creationTechnique(actor.id === leaderId ? recipe.leader : recipe.partner)];
    actor.terrainBandChoice = 'Mid';
    actor.terrainDirectionChoice = 'Back';
  }
  if (recipe.id === 'CJ-005') battle.combatants.find(actor => actor.id === partnerId).hp = 500;
  const target = battle.combatants.find(actor => actor.side === 'enemy');
  battle.order = [leaderId, partnerId, alternateId, target.id];
  battle.turnIndex = 0;
  battle.gauge = { ...battle.gauge, clock: 0, readyAt: { [leaderId]: 0, [partnerId]: 0, [alternateId]: 0, [target.id]: 0 } };
  return { run, battle, key, alternateKey, targetId: target.id };
}

function reportWithComponents(recipe, setup, winner = 'ally', teammateId = partnerId) {
  const {run, battle, targetId} = setup;
  const terrain = recipe.evidence === 'terrainFollowupLearning';
  const first = { id: terrain ? leaderId : teammateId, command: terrain ? recipe.leader : recipe.partner };
  const second = { id: terrain ? teammateId : leaderId, command: terrain ? recipe.partner : recipe.leader };
  const telemetry = setup.telemetry || createCombatTelemetry(run, battle);
  const placed = withRoll(.1, () => resolveSingleAction(battle, first.id, first.command, targetId));
  const restored = reload({ battle: placed, telemetry });
  const finished = withRoll(.1, () => resolveSingleAction(restored.battle, second.id, second.command, targetId));
  assert.equal(finalizeCombatTelemetry(restored.telemetry, finished), null);
  return finalizeCombatTelemetry(restored.telemetry, { ...reload(finished), winner });
}

for (const recipe of recipes) {
  test(`${recipe.label} uses the real component resolution after reload and awards the exact learned pair once`, () => {
    const setup = fixture(recipe, { routine: recipe.id !== 'CJ-004' });
    const { run, key, alternateKey } = setup;
    const report = reportWithComponents(recipe, setup);
    assert.deepEqual(report[recipe.evidence].map(row => row.key), [key]);
    report[recipe.evidence].push({ ...report[recipe.evidence][0] });
    const { run: updated, summary } = applyCombatGrowth(run, report);
    assert.equal(updated.comboKnowledge[key].drill, 22);
    assert.equal(updated.comboKnowledge[alternateKey].drill, 10);
    assert.equal(run.comboKnowledge[key].drill, 20);
    assert.equal(summary.comboDrill.length, 1);
    const [award] = summary.comboDrill;
    assert.equal(award.recipeId, recipe.id);
    assert.equal(award.label, recipe.label);
    assert.deepEqual([...award.actorIds].sort(), [partnerId, leaderId].sort());
    assert.ok(award.pairName.includes(run.jonin.name));
    assert.ok(award.pairName.includes(run.squad[0].name));
    assert.equal(award.drillBefore, 20);
    assert.equal(award.drillAfter, 22);
    assert.equal(award.drillGain, 2);
    assert.equal(applyCombatGrowth(reload(updated), report).applied, false);
    const repeatedEncounter = applyCombatGrowth(reload(updated), { ...report, id: 'alternate-report-id' });
    assert.equal(repeatedEncounter.run.comboKnowledge[key].drill, 22);
  });
}

test('a different mission encounter can award Drill again and respects the 100 cap', () => {
  const recipe = recipes[0];
  const first = fixture(recipe, { drill: 97 });
  const firstReport = reportWithComponents(recipe, first);
  const completed = applyCombatGrowth(first.run, firstReport).run;
  assert.equal(completed.comboKnowledge[first.key].drill, 99);
  const second = fixture(recipe, { encounterId: 'patrol:second' });
  const nextRun = { ...reload(completed), missions: second.run.missions };
  const updated = applyCombatGrowth(nextRun, reportWithComponents(recipe, { ...second, run: nextRun })).run;
  assert.equal(updated.comboKnowledge[first.key].drill, 100);
});

test('two different pairs can each earn one award in the same encounter', () => {
  const recipe = recipes[0];
  const setup = fixture(recipe);
  const report = reportWithComponents(recipe, setup);
  const alternate = reportWithComponents(recipe, setup, 'ally', alternateId);
  assert.deepEqual(alternate[recipe.evidence].map(row => row.key), [setup.alternateKey]);
  report[recipe.evidence].push(...alternate[recipe.evidence]);
  const { run, summary } = applyCombatGrowth(setup.run, report);
  assert.equal(run.comboKnowledge[setup.key].drill, 22);
  assert.equal(run.comboKnowledge[setup.alternateKey].drill, 12);
  assert.equal(summary.comboDrill.length, 2);
});

function settleCombination(recipe, setup, cancel = false) {
  const {battle, targetId} = setup;
  if (recipe.evidence === 'terrainFollowupLearning') {
    const prepared = withRoll(.1, () => resolveSingleAction(battle, leaderId, recipe.leader));
    const fieldId = fighter(prepared, leaderId).elementalFields[0].id;
    prepared.turnIndex = 1;
    const committed = commitTerrainFollowup(prepared, { recipeId: recipe.id, actorId: partnerId, fieldId,
      targetIds: [targetId], direction: 'Back' }, { random: () => .1 });
    assert.ok(committed.ok, committed.reason);
    const settled = settleTerrainFollowup(reload(committed.state), committed.id, { interrupted: cancel });
    assert.ok(settled.ok, settled.reason);
    assert.equal(settled.receipt.status, cancel ? 'interrupted' : 'succeeded');
    return settled.state;
  }

  fighter(battle, leaderId).formationBand = fighter(battle, partnerId).formationBand = 'Front';
  const choice = { recipeId: recipe.id, partnerId, targetIds: [targetId], band: 'Mid' };
  const preview = previewQueuedFusion(battle, leaderId, choice);
  assert.ok(preview.ok, preview.reason);
  const primed = actQueuedFusion(battle, leaderId, 'prime', choice, { random: () => .1 });
  assert.ok(primed.spentAction);
  const restored = { ...reload(primed.state), turnIndex: 1 };
  const id = restored.queuedFusions[0].id;
  const settled = cancel ? cancelQueuedFusion(restored, id) : actQueuedFusion(restored, partnerId, 'complete').state;
  assert.equal(settled.queuedFusionReceipts[id].status, cancel ? 'cancelled' : 'succeeded');
  return settled;
}

for (const recipe of recipes) {
  test(`${recipe.label} awards a confirmed combination and ignores its cancelled or interrupted transaction`, () => {
    for (const cancel of [false, true]) {
      const setup = fixture(recipe, { drill: 30 });
      const settled = settleCombination(recipe, setup, cancel);
      const telemetry = createCombatTelemetry(setup.run, setup.battle);
      const report = finalizeCombatTelemetry(telemetry, { ...reload(settled), winner: 'ally' });
      const result = applyCombatGrowth(setup.run, report);
      assert.equal(result.run.comboKnowledge[setup.key].drill, cancel ? 30 : 32);
    }
  });
}

test('one unordered pair trains one recipe per encounter when two ordinary opportunities qualify', () => {
  const terrain = fixture(recipes[0]);
  const queued = fixture(recipes[2]);
  const report = reportWithComponents(recipes[0], terrain);
  report.queuedFusionLearning = reportWithComponents(recipes[2], queued).queuedFusionLearning;
  terrain.run.jonin.knownTechniques.push(creationTechnique(recipes[2].leader).label);
  terrain.run.squad[0].visible.techniques.push(creationTechnique(recipes[2].partner).label);
  terrain.run.comboKnowledge[queued.key] = { learned: true, drill: 20 };
  const { run, summary } = applyCombatGrowth(terrain.run, report);
  assert.equal(run.comboKnowledge[terrain.key].drill, 22);
  assert.equal(run.comboKnowledge[queued.key].drill, 20);
  assert.equal(summary.comboDrill.length, 1);
});

test('sandbox, mismatched encounters and non-deployed teammates earn no field Drill', () => {
  const recipe = recipes[0];
  const setup = fixture(recipe);
  const {run, key} = setup;
  const valid = reportWithComponents(recipe, setup);
  const sandbox = { ...setup, battle: { ...setup.battle, missionEncounter: null } };
  const missingPartner = { ...valid, endingState: { ...valid.endingState,
    allies: valid.endingState.allies.filter(actor => actor.id !== partnerId) } };
  const excluded = [
    reportWithComponents(recipe, sandbox),
    reportWithComponents(recipe, { ...sandbox, telemetry: createCombatTelemetry(run, setup.battle) }),
    { ...valid, missionEncounterId: 'another-encounter' },
    { ...valid, missionId: 'another-mission' },
    { ...valid, startingAllies: { [leaderId]: valid.startingAllies[leaderId] } },
    missingPartner,
    { ...valid, endingState: { ...valid.endingState, allies: valid.endingState.allies.map(actor =>
      actor.id === partnerId ? { ...actor, kind: 'summon' } : actor) } }
  ];
  for (const report of excluded) {
    const updated = applyCombatGrowth(run, report).run;
    assert.equal(updated.comboKnowledge[key].drill, 20);
  }
  const hospitalized = reload(run);
  hospitalized.squad[0].hospitalized = true;
  assert.equal(applyCombatGrowth(hospitalized, valid).run.comboKnowledge[key].drill, 20);
  const leftInVillage = reload(run);
  delete leftInVillage.missions.activeMission.resources.allies[partnerId];
  assert.equal(applyCombatGrowth(leftInVillage, valid).run.comboKnowledge[key].drill, 20);
});

test('incomplete encounters and newly discovered recipes do not award Drill', () => {
  const recipe = recipes[0];
  const setup = fixture(recipe);
  const valid = reportWithComponents(recipe, setup);
  assert.equal(applyCombatGrowth(setup.run, { ...valid, completed: false }).run.comboKnowledge[setup.key].drill, 20);
  const unknown = fixture(recipe, { learned: false });
  const learningReport = reportWithComponents(recipe, unknown);
  const discovered = applyCombatGrowth(unknown.run, learningReport).run;
  assert.equal(discovered.comboKnowledge[unknown.key].learned, true);
  assert.equal(discovered.comboKnowledge[unknown.key].drill, 0);
  const replayed = applyCombatGrowth(reload(discovered), { ...learningReport, id: 'replayed-discovery' }).run;
  assert.equal(replayed.comboKnowledge[unknown.key].drill, 0);
});

test('a completed defeat can still credit a previously demonstrated recipe', () => {
  const recipe = recipes[0];
  const setup = fixture(recipe);
  const report = reportWithComponents(recipe, setup, 'enemy');
  const {run, summary} = applyCombatGrowth(setup.run, report);
  assert.equal(summary.result, 'Defeat');
  assert.equal(run.comboKnowledge[setup.key].drill, 22);
});

test('Scalding Veil needs the protected wounded ally alive at settlement', () => {
  const recipe = recipes.at(-1);
  const setup = fixture(recipe);
  const report = reportWithComponents(recipe, setup);
  assert.deepEqual(report[recipe.evidence].map(row => row.rescuedId), [partnerId]);
  report.endingState.allies.find(actor => actor.id === partnerId).hp = 0;
  assert.equal(applyCombatGrowth(setup.run, report).run.comboKnowledge[setup.key].drill, 20);
});

function firestormSuccessReport({run, battle, targetId}) {
  fighter(battle, leaderId).formationBand = 'Front';
  fighter(battle, partnerId).formationBand = 'Front';
  fighter(battle, leaderId).firestormChoice = {
    partnerId, component: 'fire-wall', boundary: 'Front-Mid', targetBand: 'Mid', targetIds: [targetId]
  };
  const primed = actFirestorm(battle, leaderId, 'firestorm-prime', { random: () => .1 });
  assert.equal(primed.firestormReservations[0].status, 'primed');
  const restored = { ...reload(primed), turnIndex: 1 };
  const settled = actFirestorm(restored, partnerId, 'firestorm-complete');
  assert.equal(settled.firestormSettlements[0].status, 'succeeded');
  return finalizeCombatTelemetry(createCombatTelemetry(run, battle), { ...settled, winner: 'ally' });
}

test('a Firestorm success retains its existing +2 Drill without a second mission award', () => {
  const setup = fixture(firestorm);
  const {run, key} = setup;
  const report = firestormSuccessReport(setup);
  const other = fixture(recipes[0]);
  report.terrainFollowupLearning = reportWithComponents(recipes[0], other).terrainFollowupLearning;
  run.jonin.knownTechniques.push(creationTechnique(recipes[0].leader).label);
  run.squad[0].visible.techniques.push(creationTechnique(recipes[0].partner).label);
  run.comboKnowledge[other.key] = { learned: true, drill: 20 };
  const updated = applyCombatGrowth(run, report).run;
  assert.equal(updated.comboKnowledge[key].drill, 22);
  assert.equal(updated.comboKnowledge[other.key].drill, 20);
  assert.equal(updated.pairChemistry[followupPairKey(leaderId, partnerId)], 39);
  const replayed = applyCombatGrowth(reload(updated), { ...report, id: 'another-firestorm-report' });
  assert.equal(replayed.run.comboKnowledge[key].drill, 22);
  assert.equal(replayed.run.comboKnowledge[other.key].drill, 20);
});

test('a successful sandbox Firestorm keeps legacy Drill and Chemistry learning', () => {
  const setup = fixture(firestorm);
  setup.battle.missionEncounter = null;
  setup.run.missions.activeMission = null;
  const report = firestormSuccessReport(setup);
  const {run} = applyCombatGrowth(setup.run, report);
  assert.equal(run.comboKnowledge[setup.key].drill, 22);
  assert.equal(run.pairChemistry[followupPairKey(leaderId, partnerId)], 37);
});

test('one-day Pair Practice remains available to learned pairs after returning to the village', () => {
  const {run, key} = fixture(recipes[0]);
  const practice = resolvePairPractice({ ...run, missions: { activeMission: null } }, 'thunder-current-drill');
  assert.ok(practice.ok, practice.reason);
  assert.equal(practice.run.day, run.day + 1);
  assert.equal(practice.run.comboKnowledge[key].drill, 25);
});
