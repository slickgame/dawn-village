import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { buildGeninCombatProfile, buildJoninCombatProfile, techniqueById, techniqueByLabel } from '../src/techniques.js';
import { creationTechnique, creatorErrors, finalizeCreator, freshCreator, techniqueReason } from '../src/joninCreation.js';
import { generateSquad } from '../src/generator.js';
import { ensureIntegratedRun } from '../src/trainingIntegration.js';
import { grantStudentTechniqueProgress, recordJoninTechniqueUse, studentLearningRestriction } from '../src/techniqueLearning.js';

const draft = (changes = {}) => ({ ...freshCreator(), name:'Ninjutsu creator test', ...changes });
const checkBuild = (character, ids, spend) => {
  const build = { ...character, selectedTechniqueIds: ids };
  assert.deepEqual(creatorErrors(build), []);
  const saved = JSON.parse(JSON.stringify(finalizeCreator(build)));
  assert.equal(saved.creationPointsSpent, spend);
  const actions = buildJoninCombatProfile(saved).actions;
  for (const id of ids) assert.ok(actions.some(action=>action.id===id), id);
  return saved;
};

test('the last 20 source rows match the workbook rank, TP, and unique runtime ID', () => {
  const ids = {
    'NIN-010':'chakra-signature-suppression', 'NIN-011':'chakra-pulse-scan',
    'NIN-017':'chakra-burst-shockwave', 'NIN-019':'concealment-veil-squad',
    'NIN-102':'phoenix-ember-volley', 'NIN-110':'ember-shot',
    'NIN-202':'flowing-guard-current', 'NIN-210':'water-bullet', 'NIN-211':'water-whip',
    'NIN-214':'water-prison', 'NIN-215':'surging-current', 'NIN-301':'stone-rampart',
    'NIN-302':'ground-snare', 'NIN-310':'stone-shot', 'NIN-312':'mud-bind', 'NIN-313':'stone-armor',
    'NIN-315':'anchored-ground', 'NIN-510':'spark-needle-precision', 'NIN-511':'lightning-step', 'NIN-512':'static-field'
  };
  const source = JSON.parse(readFileSync(new URL('../docs/source-ninjutsu-v178.json', import.meta.url)));
  const matrix = new Map(source.tabs['Starting Eligibility Matrix'].map(row=>[row[0],row]));
  for (const [sourceId,id] of Object.entries(ids)) {
    const move=creationTechnique(id), row=matrix.get(sourceId);
    assert.ok(row&&move,id);
    assert.deepEqual([move.sourceId,move.rank,move.tp],[sourceId,row[4],Number(row[8])],id);
    assert.equal(techniqueById(id).sourceId,sourceId);
  }
  for (const id of ['flowing-guard','flash-step','spark-needle','chakra-burst','chakra-suppression','chakra-pulse','concealment-veil']) {
    assert.ok(techniqueById(id), id);
    assert.ok(!Object.values(ids).includes(id), id);
  }
});

test('full Fire, Water, Earth, and Lightning examples fit the creator budget and round-trip into Fight', () => {
  checkBuild(draft({affinity:'Fire'}), ['ember-shot','phoenix-ember-volley'],3);
  checkBuild(draft({affinity:'Water'}), ['water-bullet','flowing-guard-current','water-whip','water-prison','surging-current'],10);
  checkBuild(draft({affinity:'Earth'}), ['stone-shot','stone-rampart','ground-snare','mud-bind','earth-wall','stone-armor','anchored-ground'],13);
  checkBuild(draft({affinity:'Lightning'}), ['spark-needle-precision','lightning-step','static-field'],5);
  checkBuild(draft({affinity:'Lightning'}), ['spark-needle-precision','nerve-shock','chain-arc'],6);
  assert.match(techniqueReason(draft({affinity:'Fire'}),creationTechnique('lightning-step')), /Lightning affinity/);
  assert.match(techniqueReason(draft({affinity:'Water'}),creationTechnique('water-prison')), /Water Whip or Slick Ground/);
  assert.match(techniqueReason(draft({affinity:'Earth'}),creationTechnique('ground-snare')), /Stone Rampart/);
});

test('general Ninjutsu honors Sensory, strong Perception, prior training, and Chakra gates', () => {
  const outsider = draft({ primary:'Taijutsu',secondary:'Genjutsu',specialty:'Medical Arts' });
  const scan = creationTechnique('chakra-pulse-scan'), suppression=creationTechnique('chakra-signature-suppression');
  assert.match(techniqueReason(outsider,scan), /Perception 85/);
  assert.match(techniqueReason(outsider,suppression), /Sensory Arts/);
  const aptitude={...outsider,attributes:{...outsider.attributes,Perception:85,Strength:70}};
  checkBuild(aptitude,[scan.id],1);
  checkBuild({...outsider,specialty:'Sensory Arts'},[suppression.id,scan.id,'concealment-veil-squad'],4);
  const low=draft({attributes:{...draft().attributes,Chakra:74}});
  assert.match(techniqueReason(low,creationTechnique('chakra-burst-shockwave')), /Chakra 75/);
  checkBuild(draft(),[suppression.id,'chakra-burst-shockwave','concealment-veil-squad'],5);
});

test('seeded rare starters include valid predecessors and create adult squad members', () => {
  for (const [seed,name,predecessor] of [
    [133,'Surging Current','Water Bullet'],[199,'Phoenix Ember Volley','Ember Shot'],
    [4945,'Anchored Ground','Earth Wall'],[5481,'Ground Snare','Stone Rampart'],
    [944,'Static Field','Spark Needle: Precision']
  ]) {
    const squad=generateSquad('ninjutsu-v178-'+seed);
    assert.ok(squad.every(member=>member.age>=18));
    const trained=squad.find(member=>member.visible.techniques.includes(name));
    assert.ok(trained,name);
    assert.ok(trained.visible.techniques.includes(predecessor));
    assert.equal(trained.visible.techniques.length,5);
    assert.equal(trained.hidden.affinity,techniqueByLabel(name).element);
    assert.equal(studentLearningRestriction(trained,techniqueByLabel(name)),null);
    assert.ok(buildGeninCombatProfile(trained).actions.some(action=>action.label===name),name);
  }
  const fresh=generateSquad('ninjutsu-v178-133');
  const legacy={...fresh[0],age:14};
  const migrated=ensureIntegratedRun({squad:[legacy,...fresh.slice(1)]});
  assert.equal(migrated.squad[0].age,18);
  assert.equal(migrated.squad[0].id,legacy.id);
  assert.equal(legacy.age,14);
});

test('training preserves the nature and prerequisite gates without spending creator points again', () => {
  const trainee=generateSquad('ninjutsu-v178-133').find(member=>member.visible.techniques.includes('Surging Current'));
  const untrained={...trainee,visible:{...trainee.visible,techniques:[]}};
  const refusals=[['Surging Current',/prerequisite/],['Stone Shot',/Earth affinity/]];
  for (const [label,reason] of refusals) {
    const trial=grantStudentTechniqueProgress(untrained,label,100);
    assert.equal(trial.learned,false);
    assert.match(trial.error,reason);
  }
  const base=finalizeCreator(draft({affinity:'Earth',selectedTechniqueIds:['stone-shot']}));
  let jonin=base;
  for(let i=0;i<16;i++) jonin=recordJoninTechniqueUse(jonin,'Stone Shot',{roll:()=>1}).jonin;
  assert.ok(jonin.knownTechniques.includes('Stone Rampart'));
  assert.deepEqual(jonin.purchasedTechniqueIds,base.purchasedTechniqueIds);
  assert.equal(jonin.creationPointsSpent,1);
});
