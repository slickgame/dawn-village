import test from 'node:test';
import assert from 'node:assert/strict';
import { createCombat } from '../src/combat.js';
import { freshCreator, finalizeCreator, creationTechnique, techniqueReason, techniqueSpent, includedIds } from '../src/joninCreation.js';
import { recordStudentTechniqueUse, recordJoninTechniqueUse, studentLearningRestriction } from '../src/techniqueLearning.js';
import { techniqueById } from '../src/techniques.js';
import { generateSquad } from '../src/generator.js';

const draft = (overrides = {}) => ({ ...freshCreator(), name: 'Flicker test', ...overrides });
const flickers = ['body-flicker', 'body-flicker-feint-step', 'body-flicker-rescue-dash'];
const flickerLabels = ['Body Flicker Technique', 'Body Flicker: Feint Step', 'Body Flicker: Rescue Dash'];

test('six canonical foundations retain their stable runtime IDs and use no TP', () => {
  const ids = {
    'transformation': 'NIN-001', 'clone-technique': 'NIN-002', 'substitution': 'NIN-003',
    'straight-punch': 'TAI-001', 'kunai-throw': 'BUK-001', 'genjutsu-release': 'GEN-016'
  };
  for (const [id, sourceId] of Object.entries(ids)) {
    assert.equal(creationTechnique(id).sourceId, sourceId);
    assert.equal(creationTechnique(id).tp, 0);
    assert.match(techniqueReason(draft(), creationTechnique(id)), /Included foundation/);
  }
  const character = finalizeCreator(draft());
  assert.equal(character.creationPointsSpent, 0);
  assert.ok(character.fundamentalTechniqueIds.includes('kunai-throw'));
  assert.ok(character.knownTechniques.includes('Straight Punch'));
  assert.ok(!character.knownTechniques.includes('Kunai Throw'));
  const combatant = createCombat({jonin: character, squad: []}).combatants.find(a => a.kind === 'jonin');
  assert.ok(combatant.actions.some(move => move.id === 'kunai-throw'));
});

test('an unequipped reserve Kunai pouch does not grant the starting command', () => {
  const build = draft({ specialty: 'Ninja Tools', priorityWeapons: ['Shuriken'] });
  assert.ok(!includedIds(build).includes('kunai-throw'));
  assert.match(techniqueReason(build, creationTechnique('kunai-throw')), /kit is equipped/);
  assert.throws(() => finalizeCreator({ ...build, selectedTechniqueIds: ['kunai-throw'] }), /kit is equipped/);
  const fighter = createCombat({jonin: finalizeCreator(build), squad: []}).combatants.find(a => a.kind === 'jonin');
  assert.ok(!fighter.actions.some(move => move.id === 'kunai-throw'));
});

test('all three Flicker techniques cost five TP and survive save and combat hydration', () => {
  const build = draft({selectedTechniqueIds: flickers});
  assert.equal(techniqueSpent(build), 5);
  assert.deepEqual(flickers.map(id => creationTechnique(id).sourceId), ['NIN-004','NIN-013','NIN-014']);
  assert.deepEqual(flickers.map(id => techniqueById(id).cost), [8,8,10]);
  const character = JSON.parse(JSON.stringify(finalizeCreator(build)));
  const fighter = createCombat({jonin: character, squad: []}).combatants.find(a => a.kind === 'jonin');
  for (const id of flickers) assert.ok(fighter.actions.some(move => move.id === id));
  for (const label of flickerLabels) assert.ok(character.knownTechniques.includes(label));
});

test('Flicker enforces the workbook branches, discipline or mobility access, and carrying strength', () => {
  const martial = draft({primary: 'Taijutsu', secondary: 'Genjutsu'});
  assert.match(techniqueReason(martial, creationTechnique(flickers[0])), /Agility 85/);
  const mobile = { ...martial, attributes: {...martial.attributes, Agility: 85, Control: 75}, selectedTechniqueIds: [flickers[0]] };
  assert.equal(techniqueReason(mobile, creationTechnique(flickers[0])), '');
  assert.match(techniqueReason(mobile, creationTechnique(flickers[1])), /Primary or Secondary Ninjutsu/);
  assert.equal(techniqueReason(mobile, creationTechnique(flickers[2])), '');
  assert.match(techniqueReason(draft(), creationTechnique(flickers[1])), /Requires Body Flicker Technique/);
  const weak = draft({attributes: {...draft().attributes, Strength: 69}, selectedTechniqueIds: [flickers[0], flickers[2]]});
  assert.throws(() => finalizeCreator(weak), /Strength 70/);
});

test('movement practice earns the branch with its actual foundation and never bypasses strength', () => {
  const original = { visible: { techniques: ['Substitution'] }, hidden: { attributes: { Strength: 64, Agility: 60, Control: 61 } }, development: {} };
  assert.match(studentLearningRestriction(original, techniqueById(flickers[1])), /Body Flicker Technique/);
  let student = original;
  for (let i=0; i<16; i+=1) student = recordStudentTechniqueUse(student, 'Substitution', {roll: () => 1}).student;
  assert.ok(student.visible.techniques.includes(flickerLabels[0]));
  for (let i=0; i<16; i+=1) student = recordStudentTechniqueUse(student, flickerLabels[0], {roll: () => 1}).student;
  assert.ok(student.visible.techniques.includes(flickerLabels[1]));
  assert.ok(!student.visible.techniques.includes(flickerLabels[2]));
  const nowStrong = {...student, hidden: {attributes: {...student.hidden.attributes, Strength: 70}}};
  assert.equal(studentLearningRestriction(nowStrong, techniqueById(flickers[2])), null);
  assert.deepEqual(original.visible.techniques, ['Substitution']);
});

test('an existing Jōnin can earn Body Flicker without altering their purchased techniques', () => {
  const old = finalizeCreator(draft());
  let jonin = old;
  for (let i=0; i<16; i+=1) jonin = recordJoninTechniqueUse(jonin, 'Substitution', {roll: () => 1}).jonin;
  assert.ok(jonin.knownTechniques.includes(flickerLabels[0]));
  assert.deepEqual(jonin.purchasedTechniqueIds, old.purchasedTechniqueIds);
  assert.equal(jonin.creationPointsSpent, old.creationPointsSpent);
});

test('an eligible Ninjutsu Genin can have Body Flicker as one Academy choice', () => {
  const fighter = generateSquad('flicker-33').find(a=>a.id==='genin-2-266177363');
  assert.ok(fighter);
  assert.ok(fighter.hidden.attributes.Agility >= 60 && fighter.hidden.attributes.Control >= 55);
  assert.ok(fighter.visible.techniques.includes('Substitution'));
  assert.ok(fighter.visible.techniques.includes('Body Flicker Technique'));
  assert.ok(!fighter.visible.techniques.includes('Body Flicker: Feint Step'));
  assert.ok(!fighter.visible.techniques.includes('Body Flicker: Rescue Dash'));
  assert.equal(fighter.visible.techniques.length, 5);
});
