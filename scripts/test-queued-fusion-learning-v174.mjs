import test from 'node:test';
import assert from 'node:assert/strict';
import { createCombat, getAvailableActions } from '../src/combatTimeline.js';
import { resolveSingleAction } from '../src/combatBaseCore.js';
import { applyCombatGrowth, createCombatTelemetry, finalizeCombatTelemetry, recordCombatResolution } from '../src/combatGrowth.js';
import { defaultEquipmentLoadout } from '../src/equipment.js';
import { resolveFieldPractice } from '../src/fieldPractice.js';
import { resolveFundamental } from '../src/fundamentalPractice.js';
import { generateSquad } from '../src/generator.js';
import { finalizeCreator, freshCreator } from '../src/joninCreation.js';
import { applyQueuedFusionBattleLearning, queuedFusionLearningEvidence, trainQueuedFusionDay } from '../src/queuedFusionLearning.js';
import { previewQueuedFusion } from '../src/queuedFusions.js';
import { followupKnowledgeKey, followupPairKey } from '../src/terrainFollowups.js';
import { recordStudentTechniqueUse } from '../src/techniqueLearning.js';
import { resolveTrainingDay, validateTrainingDay } from '../src/trainingDiscovery.js';

const SHRAPNEL = 'CJ-003';
const SCALDING = 'CJ-005';
const MENTOR = 'player-jonin';

function fixed(fn, value = .1) {
  const original = Math.random;
  Math.random = () => value;
  try { return fn(); } finally { Math.random = original; }
}

function creator(affinity, selectedTechniqueIds) {
  return finalizeCreator({ ...freshCreator(), name: `${affinity} Mentor`, primary: 'Ninjutsu', secondary: 'Taijutsu', affinity, selectedTechniqueIds });
}

function generatedStudent(filter) {
  const student = Array.from({ length: 16 }, (_, seed) => generateSquad(`fusion-evolution-${seed}`)).flat().find(filter);
  assert.ok(student, 'expected an eligible generated Genin');
  return student;
}

function campaignUse(run, studentId, label) {
  const before = createCombat(run);
  const actor = before.combatants.find(candidate => candidate.id === studentId);
  const target = before.combatants.find(candidate => candidate.side === 'enemy');
  const command = actor.actions.find(candidate => candidate.label === label);
  assert.ok(command);
  const acted = fixed(() => resolveSingleAction(before, actor.id, command.id, target.id));
  assert.notEqual(acted, before);
  const after = { ...acted, winner: 'ally' };
  const telemetry = recordCombatResolution(createCombatTelemetry(run, before), {
    beforeState: before, afterState: after, actor, command, targetId: target.id
  });
  const report = finalizeCombatTelemetry(telemetry, after);
  assert.equal(report.techniqueUses[0]?.actualLabel, label);
  return applyCombatGrowth(run, report).run;
}

function drillToMastery(run, id, days) {
  for (let day = 0; day < days; day++) run = resolveTrainingDay(run, {}, id).run;
  return run;
}

function restAfterFieldPractice(run, studentId) {
  run = { ...run, missions: {} };
  while (run.squad.find(student => student.id === studentId).development?.fatigue > 0) {
    run = resolveTrainingDay(run, { [studentId]: { activityId: 'rest', method: 'self' } }).run;
  }
  return run;
}

function knownRoster(recipe = SHRAPNEL) {
  const shrapnel = recipe === SHRAPNEL;
  const jonin = shrapnel ? creator('Wind', ['wind-blade', 'cutting-gale']) : creator('Fire', ['ember-shot', 'flame-arc']);
  const genin = generatedStudent(student => shrapnel
    ? student.hidden.toolFamiliarity.Kunai >= 40
    : student.hidden.affinity === 'Water' && student.hidden.disciplineAptitudes.Ninjutsu >= 35);
  const component = shrapnel ? 'Kunai Fan' : 'Water Wall';
  return {
    seed: 'fusion-learning', day: 1, jonin, squad: [{
      ...genin, equipmentLoadout: defaultEquipmentLoadout(),
      hidden: shrapnel ? { ...genin.hidden, toolFamiliarity: { ...genin.hidden.toolFamiliarity, Kunai: 55 } } : genin.hidden,
      visible: { ...genin.visible, techniques: [component] },
      development: { ...genin.development, fatigue: 0 }
    }]
  };
}

function placeActors(battle, studentId, band = 'Front') {
  const student = battle.combatants.find(actor => actor.id === studentId);
  const jonin = battle.combatants.find(actor => actor.id === MENTOR);
  const target = battle.combatants.find(actor => actor.side === 'enemy');
  student.formationBand = band;
  jonin.formationBand = band;
  target.formationBand = band;
  target.hp = target.maxHp = 1000;
  battle.order = [student.id, jonin.id, ...battle.combatants.filter(actor => actor.side === 'enemy').map(actor => actor.id)];
  battle.turnIndex = 0;
  battle.gauge = { ...battle.gauge, clock: 0, readyAt: { ...battle.gauge.readyAt, [student.id]: 0, [jonin.id]: 0 } };
  return { student, jonin, target };
}

test('Shrapnel campaign earns Kunai familiarity, then learns from equipped throws and qualifies the pair', () => {
  const raw = generatedStudent(student => student.hidden.toolFamiliarity.Kunai >= 40 && student.hidden.toolFamiliarity.Kunai < 55 &&
    !student.visible.techniques.includes('Kunai Fan'));
  const student = { ...raw, equipmentLoadout: defaultEquipmentLoadout(), development: { ...raw.development, fatigue: 0 } };
  const jonin = creator('Wind', ['wind-blade', 'cutting-gale']);
  let run = {
    day: 1, seed: 'shrapnel-campaign', jonin, squad: [student],
    missions: { activeMission: { id: 'target-course', title: 'Target course', cat: {
      routeMap: { active: 'target' },
      actors: [{ id: student.id, name: student.name, stats: student.hidden.attributes, hp: 100, chakra: 100, supplies: { Kunai: 4 } }]
    } } }
  };
  assert.equal(validateTrainingDay(run, {}, 'shrapnel-cyclone-drill').valid, false);
  for (let pass = student.hidden.toolFamiliarity.Kunai; pass < 55; pass++) {
    const practice = resolveFundamental(run, { mode: 'throwing', exercise: 'accuracy', tool: 'Kunai', actorId: student.id });
    assert.ok(practice.ok, practice.reason);
    run = practice.run;
  }
  assert.equal(run.squad[0].hidden.toolFamiliarity.Kunai, 55);
  run = restAfterFieldPractice(run, student.id);

  for (let use = 0; use < 16; use++) {
    run = campaignUse(run, student.id, 'Kunai Throw');
    if (use < 15) assert.ok(!run.squad[0].visible.techniques.includes('Kunai Fan'));
  }
  assert.ok(run.squad[0].visible.techniques.includes('Kunai Fan'));
  assert.equal(run.jonin.knownTechniques.includes('Kunai Fan'), false);

  run = drillToMastery(run, 'shrapnel-cyclone-drill', 14);
  const key = followupKnowledgeKey(SHRAPNEL, student.id, MENTOR);
  assert.equal(run.comboKnowledge[key].drill, 20);
  const battle = createCombat(run);
  const placed = placeActors(battle, student.id);
  const fan = getAvailableActions(placed.student, battle).find(move => move.id === 'kunai-fan');
  assert.ok(!fan.disabled, fan.disabledReason);
  assert.equal(fan.menu, 'Fight');
  const preview = previewQueuedFusion(battle, placed.student.id, {
    recipeId: SHRAPNEL, partnerId: placed.jonin.id, band: 'Front', targetIds: [placed.target.id]
  });
  assert.ok(preview.ok, preview.reason);
  assert.equal(preview.kunaiCost, 3);
});

test('Scalding campaign learns the Water Wall branch through Water shaping practice and qualifies the pair', () => {
  const raw = generatedStudent(student => student.hidden.affinity === 'Water' &&
    student.hidden.disciplineAptitudes.Ninjutsu >= 35 &&
    !student.visible.techniques.some(label => ['Water Jet', 'Water Bullet', 'Water Wall'].includes(label)));
  const student = { ...raw, development: { ...raw.development, fatigue: 0 } };
  let run = {
    seed: 'scalding-campaign', day: 1, jonin: creator('Fire', ['ember-shot', 'flame-arc']), squad: [student],
    missions: { activeMission: { title: 'Water shaping practice', cat: {
      actors: [{ id: student.id, name: student.name, stats: student.hidden.attributes, hp: 100, chakra: 100 }]
    } } }
  };
  assert.equal(validateTrainingDay(run, {}, 'scalding-veil-drill').valid, false);
  for (let training = 0; training < 4; training++) {
    const learned = resolveFieldPractice(run, { mode: 'learn', element: 'Water', actorId: student.id });
    assert.ok(learned.ok, learned.reason);
    run = learned.run;
  }
  assert.ok(run.squad[0].visible.techniques.includes('Water Jet'));
  for (const [source, destination] of [['Water Jet', 'Water Bullet'], ['Water Bullet', 'Water Wall']]) {
    for (let use = 0; use < 16; use++) {
      run = campaignUse(run, student.id, source);
      if (use < 15) assert.ok(!run.squad[0].visible.techniques.includes(destination));
    }
    assert.ok(run.squad[0].visible.techniques.includes(destination));
  }
  assert.ok(run.squad[0].visible.techniques.includes('Slick Ground'));
  run = restAfterFieldPractice(run, student.id);
  run = drillToMastery(run, 'scalding-veil-drill', 17);
  const key = followupKnowledgeKey(SCALDING, student.id, MENTOR);
  assert.equal(run.comboKnowledge[key].drill, 25);
  const battle = createCombat(run);
  const placed = placeActors(battle, student.id);
  const wall = getAvailableActions(placed.student, battle).find(move => move.id === 'water-wall');
  assert.ok(!wall.disabled, wall.disabledReason);
  const preview = previewQueuedFusion(battle, placed.student.id, {
    recipeId: SCALDING, partnerId: placed.jonin.id, band: 'Front', targetIds: [placed.target.id]
  });
  assert.ok(preview.ok, preview.reason);
  assert.equal(preview.kunaiCost, 0);
});

test('Genin needs Kunai familiarity to learn from ordinary throws and Water affinity for Water Wall', () => {
  const student = { hidden: { affinity: 'Fire', toolFamiliarity: { Kunai: 54 }, disciplineAptitudes: { Ninjutsu: 80 } },
    visible: { techniques: ['Water Bullet'] }, development: {
      techniqueUsage: { 'Kunai Throw': 3, 'Water Bullet': 3 }, techniqueProgress: { 'Kunai Fan': 75, 'Water Wall': 75 }
    } };
  const kunai = recordStudentTechniqueUse(student, 'Kunai Throw', { roll: () => 1 });
  assert.ok(!kunai.student.visible.techniques.includes('Kunai Fan'));
  const water = recordStudentTechniqueUse(student, 'Water Bullet', { roll: () => 1 });
  assert.ok(!water.student.visible.techniques.includes('Water Wall'));
});

test('training validates exact distinct rested pair, spends one day, and records one drill receipt', () => {
  const run = knownRoster();
  const [student] = run.squad;
  const key = followupKnowledgeKey(SHRAPNEL, student.id, MENTOR);
  const pair = followupPairKey(student.id, MENTOR);
  run.pairChemistry = { [pair]: 21 };
  const trained = drillToMastery(run, 'shrapnel-cyclone-drill', 3);
  assert.equal(trained.day, run.day + 3);
  assert.equal(trained.pairChemistry[pair], 30);
  assert.equal(trained.comboKnowledge[key].route, 'squad-drill-discovery');
  assert.equal(trained.comboKnowledge[key].drill, 0);
  assert.equal(trainQueuedFusionDay(trained, SCALDING, trained.day - 1), trained);
  assert.equal(validateTrainingDay({ ...run, squad: [{ ...student, hospitalized: true }] }, {}, 'shrapnel-cyclone-drill').valid, false);
  assert.equal(validateTrainingDay({ ...run, squad: [], jonin: {
    ...run.jonin, knownTechniques: ['Kunai Fan', 'Cutting Gale']
  } }, {}, 'shrapnel-cyclone-drill').valid, false);
});

test('normal same-lane Kunai Fan and Cutting Gale generate durable exact-pair evidence once', () => {
  const run = knownRoster();
  const battle = createCombat(run);
  const { student, jonin, target } = placeActors(battle, run.squad[0].id);
  const fan = fixed(() => resolveSingleAction(battle, student.id, 'kunai-fan', target.id));
  assert.equal(queuedFusionLearningEvidence(fan).length, 0);
  const gale = fixed(() => resolveSingleAction(fan, jonin.id, 'cutting-gale', target.id));
  const saved = JSON.parse(JSON.stringify(gale));
  assert.equal(queuedFusionLearningEvidence(saved).length, 1);
  const report = finalizeCombatTelemetry(createCombatTelemetry(run, battle), { ...saved, winner: 'ally' });
  const next = applyCombatGrowth(run, report).run;
  const key = followupKnowledgeKey(SHRAPNEL, student.id, jonin.id);
  assert.equal(next.queuedFusionPractice[key], 1);
  assert.equal(next.pairChemistry[followupPairKey(student.id, jonin.id)], 2);
  assert.equal(applyQueuedFusionBattleLearning(next, report).run, next);
  assert.equal(run.queuedFusionPractice, undefined);
});

test('Shrapnel lane observation expires after a participant takes another turn', () => {
  const run = knownRoster();
  const battle = createCombat(run);
  const { student, jonin, target } = placeActors(battle, run.squad[0].id);
  const fan = fixed(() => resolveSingleAction(battle, student.id, 'kunai-fan', target.id));
  const former = fan.combatants.find(actor => actor.id === student.id);
  former.conditionTurn = Number(former.conditionTurn || 0) + 2;
  const gale = fixed(() => resolveSingleAction(fan, jonin.id, 'cutting-gale', target.id));
  assert.deepEqual(queuedFusionLearningEvidence(gale), []);
});

test('Scalding battlefield route requires an active allied Water Wall and a surviving wounded teammate', () => {
  const run = knownRoster(SCALDING);
  const battle = createCombat(run);
  const { student, jonin, target } = placeActors(battle, run.squad[0].id);
  student.hp = Math.floor(student.maxHp / 2);
  const wall = fixed(() => resolveSingleAction(battle, student.id, 'water-wall'));
  assert.equal(wall.bandWalls['ally:Front'].element, 'Water');
  const arc = fixed(() => resolveSingleAction(wall, jonin.id, 'flame-arc', target.id));
  const evidence = queuedFusionLearningEvidence(arc);
  assert.equal(evidence.length, 1);
  assert.equal(evidence[0].rescuedId, student.id);
  const report = finalizeCombatTelemetry(createCombatTelemetry(run, battle), { ...arc, winner: 'ally' });
  const key = followupKnowledgeKey(SCALDING, student.id, jonin.id);
  assert.equal(applyCombatGrowth(run, report).run.queuedFusionPractice[key], 1);
  const failedRescue = { ...report, endingState: { allies: [{ id: student.id, hp: 0 }] } };
  assert.equal(applyQueuedFusionBattleLearning(run, failedRescue).run, run);
  const expired = { ...wall, terrainObservationClock: wall.bandWalls['ally:Front'].expiresAt };
  const late = fixed(() => resolveSingleAction(expired, jonin.id, 'flame-arc', target.id));
  assert.deepEqual(queuedFusionLearningEvidence(late), []);
});

test('rare battlefield breakthroughs use stable report luck and do not grant Drill or component moves', () => {
  const run = knownRoster();
  const [student] = run.squad;
  const pair = followupPairKey(student.id, MENTOR);
  const key = followupKnowledgeKey(SHRAPNEL, student.id, MENTOR);
  run.pairChemistry = { [pair]: 28 };
  const reportBase = { completed: true, queuedFusionLearning: [{ recipeId: SHRAPNEL, actorId: student.id, teammateId: MENTOR }] };
  const reports = Array.from({ length: 200 }, (_, index) => ({ ...reportBase, id: `fusion-report-${index}` }));
  const breakthrough = reports.find(report => applyQueuedFusionBattleLearning(run, report).discoveries.length);
  assert.ok(breakthrough);
  const one = applyQueuedFusionBattleLearning(run, breakthrough);
  assert.deepEqual(applyQueuedFusionBattleLearning(run, JSON.parse(JSON.stringify(breakthrough))), one);
  assert.equal(one.run.comboKnowledge[key].drill, 0);
  assert.equal(one.run.comboKnowledge[key].route, 'battlefield-breakthrough');
  assert.deepEqual(one.run.jonin.knownTechniques, run.jonin.knownTechniques);
  assert.deepEqual(one.run.squad[0].visible.techniques, ['Kunai Fan']);
});
