import assert from 'node:assert/strict';
import test from 'node:test';
import { buildGeninCombatProfile, buildJoninCombatProfile, techniqueById } from '../src/techniques.js';
import { creatorErrors, creationTechnique, finalizeCreator, freshCreator, includedIds, techniqueReason } from '../src/joninCreation.js';
import { generateSquad } from '../src/generator.js';
import { grantStudentTechniqueProgress, recordJoninTechniqueUse } from '../src/techniqueLearning.js';

function draft(changes = {}) {
  return { ...freshCreator(), name: 'Creator v177 test', ...changes };
}

test('all 14 new source identities resolve uniquely at their workbook rank and creator cost', () => {
  const definitions = [
    ['shattered-focus', 'GEN-007', 'B', 3], ['false-footing', 'GEN-010', 'D', 1],
    ['phantom-double', 'GEN-011', 'D', 1], ['distant-voice', 'GEN-012', 'D', 1],
    ['looping-corridor', 'GEN-013', 'C', 2], ['fear-echo', 'GEN-014', 'C', 2], ['ally-release', 'GEN-017', 'D', 1],
    ['field-stabilization', 'MED-001', 'D', 1], ['mystical-palm-technique', 'MED-002', 'C', 2],
    ['chakra-scalpel-precision', 'MED-003', 'B', 3], ['chakra-diagnostic', 'MED-010', 'D', 1],
    ['wound-closure', 'MED-011', 'D', 1], ['hemorrhage-control', 'MED-012', 'C', 2],
    ['combat-pain-suppression', 'MED-014', 'C', 2],
  ];
  for (const [id, source, rank, tp] of definitions) {
    const creator = creationTechnique(id);
    assert.ok(creator, id);
    assert.deepEqual([creator.sourceId, creator.rank, creator.tp], [source, rank, tp]);
    assert.equal(techniqueById(id).sourceId, source);
  }
  assert.equal(techniqueById('healing-palm').rank, 'D');
  assert.equal(techniqueById('pain-suppression').cost, 8);
  assert.equal(techniqueById('chakra-scalpel').basePower, 24);
  assert.equal(techniqueById('emergency-stabilization').label, 'Emergency Stabilization');
});

test('hospital background enables only the D-rank first-aid path and grants no extra free lessons', () => {
  const field = creationTechnique('field-stabilization'), diagnostic = creationTechnique('chakra-diagnostic');
  assert.match(techniqueReason(draft(), diagnostic), /Hospital First Aid/);
  const trainee = draft({medicalBackground:'hospital'});
  assert.equal(techniqueReason(trainee, diagnostic), '');
  assert.match(techniqueReason(trainee, field), /Control 85/);
  const ready = {
    ...trainee, attributes: {...trainee.attributes, Control:85, Strength:70},
    selectedTechniqueIds: [diagnostic.id, field.id]
  };
  const character = JSON.parse(JSON.stringify(finalizeCreator(ready)));
  assert.equal(character.medicalBackground, 'hospital');
  assert.equal(character.medicalProficiency, 40);
  assert.equal(character.creationPointsSpent, 2);
  assert.ok(!includedIds(ready).includes('healing-palm'));
  assert.match(techniqueReason(ready,creationTechnique('wound-closure')), /Medical Arts/);
  const actions = buildJoninCombatProfile(character).actions;
  assert.ok(actions.some(move => move.id === diagnostic.id));
  assert.ok(actions.some(move => move.id === field.id));
});

test('full seven-technique Medical chain finalizes and hands off while the two existing foundations stay free', () => {
  const options = draft({specialty:'Medical Arts'});
  const ids = ['field-stabilization','chakra-diagnostic','wound-closure','hemorrhage-control',
    'mystical-palm-technique','chakra-scalpel-precision','combat-pain-suppression'];
  assert.match(techniqueReason(options,creationTechnique('chakra-scalpel-precision')), /Control 90/);
  const supported = {...options, attributes:{...options.attributes,Control:90,Strength:60}, selectedTechniqueIds:ids};
  assert.deepEqual(creatorErrors(supported), []);
  const saved = JSON.parse(JSON.stringify(finalizeCreator(supported)));
  assert.equal(saved.creationPointsSpent, 12);
  assert.equal(saved.medicalProficiency, 70);
  const actions = buildJoninCombatProfile(saved).actions;
  for (const id of [...ids,'healing-palm','emergency-stabilization']) assert.ok(actions.some(move => move.id===id), id);
  const withoutTaijutsu={...supported,secondary:'Genjutsu'};
  assert.match(techniqueReason(withoutTaijutsu,creationTechnique('chakra-scalpel-precision')), /Taijutsu/);
});

test('discipline limits and team grounding prerequisites remain distinct', () => {
  const focus = creationTechnique('shattered-focus');
  const corridor = creationTechnique('looping-corridor');
  const release = creationTechnique('ally-release');
  assert.match(techniqueReason(draft({specialty:'Generalist'}),focus), /Primary or Secondary Genjutsu/);
  const specialist = draft({primary:'Genjutsu',secondary:'Ninjutsu'});
  assert.match(techniqueReason(specialist,focus), /Sensory Static or Binding Image/);
  assert.match(techniqueReason(specialist,corridor), /False Footing/);
  const learned = finalizeCreator({...specialist, selectedTechniqueIds:['false-opening','binding-image','shattered-focus','false-footing','looping-corridor']});
  assert.equal(learned.creationPointsSpent,9);
  assert.equal(techniqueReason(draft({specialty:'Medical Arts'}),release),'');
  assert.equal(techniqueReason(draft({specialty:'Generalist'}),release),'');
});

test('seeded Academy options retain the starter cap and include paired or rare lessons only with their prerequisites', () => {
  const examples = [
    [1, 'Ally Release', 'Genjutsu Release'],
    [13, 'Wound Closure', 'Chakra Diagnostic'],
    [1396, 'Fear Echo'],
    [1509, 'Mystical Palm Technique', 'Field Stabilization'],
  ];
  for (const [seed, name, prior] of examples) {
    const squad = generateSquad('mind-medicine-'+seed);
    const learner = squad.find(member=>member.visible.techniques.includes(name));
    assert.ok(learner, name);
    assert.equal(learner.visible.techniques.length,5);
    if (prior) assert.ok(learner.visible.techniques.includes(prior));
    assert.ok(buildGeninCombatProfile(learner).actions.some(action=>action.label===name));
  }
  const rookie = generateSquad('mind-medicine-13').find(s=>s.visible.techniques.includes('Wound Closure'));
  const stripped = {...rookie,visible:{...rookie.visible,techniques:[]}};
  const trial = grantStudentTechniqueProgress(stripped,'Hemorrhage Control',100);
  assert.match(trial.error,/prerequisite/);
  assert.equal(trial.learned,false);
});

test('known prerequisite practice can earn a lesson without retroactively spending creator TP', () => {
  const original = finalizeCreator(draft({specialty:'Medical Arts',selectedTechniqueIds:['chakra-diagnostic']}));
  let student = original;
  for (let i=0;i<16;i++) student=recordJoninTechniqueUse(student,'Chakra Diagnostic',{roll:()=>1}).jonin;
  assert.ok(student.knownTechniques.includes('Wound Closure'));
  assert.deepEqual(student.purchasedTechniqueIds,original.purchasedTechniqueIds);
  assert.equal(student.creationPointsSpent,1);
});
