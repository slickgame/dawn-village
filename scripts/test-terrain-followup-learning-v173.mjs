import test from 'node:test';
import assert from 'node:assert/strict';
import { creationTechnique, finalizeCreator, freshCreator } from '../src/joninCreation.js';
import { createCombat } from '../src/combatTimeline.js';
import { resolveSingleAction } from '../src/combatBaseCore.js';
import { applyCombatGrowth, createCombatTelemetry, finalizeCombatTelemetry, recordCombatResolution } from '../src/combatGrowth.js';
import { resolveTrainingDay, validateTrainingDay } from '../src/trainingDiscovery.js';
import { followupKnowledgeKey, followupPairKey, previewTerrainFollowup } from '../src/terrainFollowups.js';
import { generateSquad } from '../src/generator.js';
import { resolveFieldPractice } from '../src/fieldPractice.js';
import { recordStudentTechniqueUse } from '../src/techniqueLearning.js';
import {
  applyTerrainFollowupBattleLearning,
  terrainFollowupLearningEvidence,
  trainTerrainFollowupDay
} from '../src/terrainFollowupLearning.js';

function fixed(fn, value = .1) {
  const old = Math.random;
  Math.random = () => value;
  try { return fn(); } finally { Math.random = old; }
}

function roster(component = 'Chain Arc') {
  const jonin = finalizeCreator({ ...freshCreator(), name: 'Aoi', primary: 'Ninjutsu', secondary: 'Taijutsu', affinity: 'Water' });
  jonin.knownTechniques = ['Slick Ground'];
  return {
    day: 1,
    seed: 173,
    jonin,
    squad: [
      { id: 'caster', name: 'Cinder', hidden: { attributes: {} }, visible: { attributes: {}, techniques: [component] } },
      { id: 'other', name: 'Other', hidden: { attributes: {} }, visible: { attributes: {}, techniques: [component] } }
    ]
  };
}

function battleFixture(component = 'chain-arc') {
  const run = roster(creationTechnique(component).label);
  const battle = createCombat({ ...run, squad: [] });
  const water = battle.combatants.find(actor => actor.kind === 'jonin');
  water.actions = [creationTechnique('slick-ground')];
  const caster = { ...structuredClone(water), id: 'caster', kind: 'genin', name: 'Cinder',
    actions: [creationTechnique(component)], terrainBandChoice: 'Mid', terrainDirectionChoice: 'Back' };
  battle.combatants.push(caster);
  const target = battle.combatants.find(actor => actor.side === 'enemy');
  for (const actor of battle.combatants) {
    actor.hp = actor.maxHp = actor.chakra = actor.maxChakra = 1000;
    actor.conditions = {};
    actor.formationBand = actor.id === target.id ? 'Mid' : 'Front';
    actor.stats = { Strength: 50, Vitality: 50, Agility: 50, Chakra: 50, Control: 50, Perception: 50, Resolve: 50 };
    actor.disciplines = { Ninjutsu: 50, Taijutsu: 50, Genjutsu: 50 };
  }
  battle.order = [water.id, caster.id, ...battle.combatants.filter(actor => actor.side === 'enemy').map(actor => actor.id)];
  battle.turnIndex = 0;
  const placed = fixed(() => resolveSingleAction(battle, water.id, 'slick-ground'));
  assert.ok(placed.combatants.find(actor => actor.id === water.id).elementalFields?.length);
  return { run, placed, water, caster, target };
}

const thunderKey = followupKnowledgeKey('CJ-002', 'player-jonin', 'caster');
const mudslideKey = followupKnowledgeKey('CJ-004', 'player-jonin', 'caster');
const chemistryKey = followupPairKey('player-jonin', 'caster');

test('ordinary Chain Arc through a real teammate field earns exact-pair discovery after a completed restored battle', () => {
  const { run, placed, caster, target } = battleFixture();
  const before = JSON.stringify(placed);
  const landed = fixed(() => resolveSingleAction(placed, caster.id, 'chain-arc', target.id));
  assert.equal(JSON.stringify(placed), before);
  assert.equal(terrainFollowupLearningEvidence(landed).length, 1);

  const telemetry = createCombatTelemetry(run, placed);
  assert.equal(finalizeCombatTelemetry(telemetry, landed), null);
  const restored = JSON.parse(JSON.stringify({ ...landed, winner: 'ally' }));
  const report = finalizeCombatTelemetry(telemetry, restored);
  const { run: next, summary } = applyCombatGrowth(run, report);
  assert.deepEqual(next.comboKnowledge[thunderKey], { learned: true, drill: 0, learnedDay: 1, route: 'battlefield-breakthrough' });
  assert.equal(next.comboKnowledge[followupKnowledgeKey('CJ-002', 'player-jonin', 'other')], undefined);
  assert.equal(next.pairChemistry[chemistryKey], 2);
  assert.equal(summary.discoveries.at(-1).to, 'Thunder Current');
  assert.equal(applyCombatGrowth(next, report).applied, false);
});

test('misses, substitutions, airborne contacts, expired fields and self-owned fields never teach Thunder Current', () => {
  for (const mode of ['miss', 'substitution', 'airborne', 'expired', 'self']) {
    const { placed, water, caster, target } = battleFixture();
    const actualTarget = placed.combatants.find(actor => actor.id === target.id);
    const field = placed.combatants.find(actor => actor.id === water.id).elementalFields[0];
    if (mode === 'substitution') actualTarget.substitutionPrepared = { mode: 'next' };
    if (mode === 'airborne') actualTarget.airborne = true;
    if (mode === 'expired') field.expiresAt = placed.gauge.clock;
    if (mode === 'self') field.ownerId = caster.id;
    const end = fixed(() => resolveSingleAction(placed, caster.id, 'chain-arc', target.id), mode === 'miss' ? .99 : .1);
    assert.deepEqual(terrainFollowupLearningEvidence(end), [], mode);
  }
});

test('Mudslide learns from three distinct Ground Shift overlaps, retaining real report idempotency', () => {
  const { run, placed, caster } = battleFixture('ground-shift');
  const landed = fixed(() => resolveSingleAction(placed, caster.id, 'ground-shift'));
  const evidence = terrainFollowupLearningEvidence(landed);
  assert.equal(evidence[0]?.key, mudslideKey);
  const base = { ...run, pairChemistry: { [chemistryKey]: 24 } };
  const one = applyTerrainFollowupBattleLearning(base, { id: 'one', completed: true, terrainFollowupLearning: [...evidence, ...evidence] }).run;
  assert.equal(one.terrainFollowupPractice[mudslideKey], 1);
  assert.equal(one.comboKnowledge[mudslideKey], undefined);
  assert.equal(applyTerrainFollowupBattleLearning(one, { id: 'one', completed: true, terrainFollowupLearning: evidence }).run, one);
  const two = applyTerrainFollowupBattleLearning(one, { id: 'two', completed: true, terrainFollowupLearning: evidence }).run;
  const three = applyTerrainFollowupBattleLearning(two, { id: 'three', completed: true, terrainFollowupLearning: evidence }).run;
  assert.equal(three.comboKnowledge[mudslideKey].route, 'battlefield-breakthrough');
  assert.equal(three.comboKnowledge[mudslideKey].drill, 0);
});

test('ordinary Ground Shift in an empty band never awards a practice credit', () => {
  const { placed, caster, target } = battleFixture('ground-shift');
  placed.combatants.find(actor => actor.id === target.id).airborne = true;
  const end = fixed(() => resolveSingleAction(placed, caster.id, 'ground-shift'));
  assert.deepEqual(terrainFollowupLearningEvidence(end), []);
});

test('existing full-day training resolver advances recipe mastery only for learned, rested, exact pairs', () => {
  const run = roster();
  run.comboKnowledge = { [thunderKey]: { learned: true, drill: 10 } };
  run.pairChemistry = { [chemistryKey]: 22 };
  const trained = resolveTrainingDay(run, {}, 'thunder-current-drill');
  assert.equal(trained.run.day, run.day + 1);
  assert.equal(trained.run.pairChemistry[chemistryKey], 25);
  assert.equal(trained.run.comboKnowledge[thunderKey].drill, 15);
  assert.equal(trained.run.comboKnowledge[followupKnowledgeKey('CJ-002', 'player-jonin', 'other')], undefined);
  assert.match(trained.report.squadNote, /Thunder Current Drill 15, Chemistry 25/);
  assert.equal(trainTerrainFollowupDay(trained.run, 'CJ-004', run.day), trained.run);
  assert.equal(run.comboKnowledge[thunderKey].drill, 10);
});

test('repeated paid Mudslide training discovers the recipe before building Drill, without granting moves', () => {
  const run = roster('Ground Shift');
  run.pairChemistry = { [chemistryKey]: 21 };
  let next = run;
  for (let day = 1; day <= 3; day++) next = resolveTrainingDay(next, {}, 'mudslide-shift-drill').run;
  assert.equal(next.comboKnowledge[mudslideKey].route, 'terrain-training-discovery');
  assert.equal(next.comboKnowledge[mudslideKey].drill, 0);
  next = resolveTrainingDay(next, {}, 'mudslide-shift-drill').run;
  assert.equal(next.comboKnowledge[mudslideKey].drill, 5);
  assert.deepEqual(next.jonin.knownTechniques, ['Slick Ground']);
  assert.deepEqual(next.squad[0].visible.techniques, ['Ground Shift']);
});

test('trainer rejects missing components, sick pairs and same-person components without spending a day', () => {
  const run = roster();
  run.squad[0].hospitalized = true;
  run.squad[1].visible.techniques = [];
  run.jonin.knownTechniques.push('Chain Arc');
  assert.equal(validateTrainingDay(run, {}, 'thunder-current-drill').valid, false);
  assert.throws(() => resolveTrainingDay(run, {}, 'thunder-current-drill'), /Requires a rested pair/);
  assert.equal(run.day, 1);
  assert.equal(run.comboKnowledge, undefined);
});

test('ordinary campaign Water field lessons and use evolution allow a Lightning Jōnin and Water Genin to use Thunder Current', () => {
  const generated = Array.from({ length: 16 }, (_, seed) => generateSquad(`water-evolution-${seed}`)).flat()
    .find(student => student.hidden.affinity === 'Water' && student.hidden.disciplineAptitudes.Ninjutsu >= 35 &&
      !student.visible.techniques.some(label => ['Water Jet', 'Water Bullet', 'Slick Ground'].includes(label)));
  assert.ok(generated, 'fixture must begin with an ordinary Water-affinity Genin and no component');
  const jonin = finalizeCreator({ ...freshCreator(), name: 'Lightning Mentor', primary: 'Ninjutsu', secondary: 'Taijutsu',
    affinity: 'Lightning', selectedTechniqueIds: ['spark-needle', 'chain-arc'] });
  let run = { seed: 'water-evolution-campaign', day: 1, jonin, squad: [generated],
    missions: { activeMission: { title: 'Water field practice', cat: {
      actors: [{ id: generated.id, name: generated.name, stats: generated.hidden.attributes, hp: 100, chakra: 100 }]
    } } } };
  for (let practice = 0; practice < 4; practice++) {
    const result = resolveFieldPractice(run, { mode: 'learn', element: 'Water', actorId: generated.id });
    assert.ok(result.ok, result.reason);
    run = result.run;
  }
  assert.ok(run.squad[0].visible.techniques.includes('Water Jet'));
  assert.ok(!run.squad[0].visible.techniques.includes('Slick Ground'));
  // The field lesson assignment is complete before the squad returns to train.
  run = { ...run, missions: { ...run.missions, activeMission: null } };

  for (const [source, destination] of [['Water Jet', 'Water Bullet'], ['Water Bullet', 'Slick Ground']]) {
    for (let use = 0; use < 16; use++) {
      const beforeState = createCombat(run);
      const actor = beforeState.combatants.find(candidate => candidate.id === generated.id);
      const target = beforeState.combatants.find(candidate => candidate.side === 'enemy');
      const command = actor.actions.find(candidate => candidate.label === source);
      assert.ok(command);
      const acted = fixed(() => resolveSingleAction(beforeState, actor.id, command.id, target.id));
      assert.notEqual(acted, beforeState);
      const afterState = { ...acted, winner: 'ally' };
      const telemetry = recordCombatResolution(createCombatTelemetry(run, beforeState), {
        beforeState, afterState, actor, command, targetId: target.id
      });
      const report = finalizeCombatTelemetry(telemetry, afterState);
      assert.equal(report.techniqueUses[0]?.actualLabel, source);
      run = applyCombatGrowth(run, report).run;
      if (use < 15) assert.ok(!run.squad[0].visible.techniques.includes(destination));
    }
    assert.ok(run.squad[0].visible.techniques.includes(destination));
  }

  const prepareBattle = currentRun => {
    const battle = createCombat(currentRun);
    const water = battle.combatants.find(actor => actor.id === generated.id);
    const caster = battle.combatants.find(actor => actor.id === 'player-jonin');
    const target = battle.combatants.find(actor => actor.side === 'enemy');
    water.terrainBandChoice = 'Mid';
    target.formationBand = 'Mid';
    battle.order = [water.id, caster.id, ...battle.combatants.filter(actor => actor.side === 'enemy').map(actor => actor.id)];
    battle.turnIndex = 0;
    battle.gauge.clock = 0;
    battle.gauge.readyAt[water.id] = 0;
    battle.gauge.readyAt[caster.id] = 0;
    const placed = fixed(() => resolveSingleAction(battle, water.id, 'slick-ground'));
    return { placed, water, caster, target };
  };

  let { placed, water, caster, target } = prepareBattle(run);
  const touched = fixed(() => resolveSingleAction(placed, caster.id, 'chain-arc', target.id));
  run = applyCombatGrowth(run, finalizeCombatTelemetry(createCombatTelemetry(run, placed), { ...touched, winner: 'ally' })).run;
  assert.ok(run.comboKnowledge?.[followupKnowledgeKey('CJ-002', water.id, caster.id)]?.learned);

  for (let day = 0; day < 8; day++) run = resolveTrainingDay(run, {}, 'thunder-current-drill').run;
  ({ placed, water, caster, target } = prepareBattle(run));
  const field = placed.combatants.find(actor => actor.id === water.id).elementalFields[0];
  const preview = previewTerrainFollowup(placed, {
    recipeId: 'CJ-002', actorId: caster.id, fieldId: field.id, targetIds: [target.id]
  });
  assert.ok(preview.ok, preview.reason);
});

test('water usage evolution requires the actual prior move, Water affinity and Ninjutsu 35 for Slick Ground', () => {
  const setup = { hidden: { affinity: 'Water', disciplineAptitudes: { Ninjutsu: 34 } },
    visible: { techniques: ['Water Bullet'] },
    development: { techniqueUsage: { 'Water Bullet': 3 }, techniqueProgress: { 'Slick Ground': 75 } } };
  for (const blocked of [setup, { ...setup, hidden: { ...setup.hidden, affinity: 'Fire', disciplineAptitudes: { Ninjutsu: 70 } } },
    { ...setup, visible: { techniques: [] } }]) {
    assert.ok(!recordStudentTechniqueUse(blocked, 'Water Bullet', { roll: () => 1 }).student.visible.techniques.includes('Slick Ground'));
  }
  const trained = { ...setup, development: { ...setup.development, combatTrainingGains: { Ninjutsu: 1 } } };
  assert.ok(recordStudentTechniqueUse(trained, 'Water Bullet', { roll: () => 1 }).student.visible.techniques.includes('Slick Ground'));
});
