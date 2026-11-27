import assert from 'node:assert/strict';
import test from 'node:test';
import { makeCombatMenuPractice } from '../src/combatMenuPractice.js';
import { fieldInspectionSubjects } from '../src/fieldInspectionInfo.js';
import { fieldAllyOverview } from '../src/fieldAllyOverview.js';

const values = rows => Object.fromEntries(rows.map(({label, value}) => [label, value]));
function inspectAlly(battle, id) {
  const tile = battle.chartedBattlefield.positions[id];
  const ally = fieldInspectionSubjects(battle, tile).find(subject => subject.kind === 'unit');
  return values(ally.seal.groups.find(group => group.title === 'Squad record').rows);
}

test('the field seal reads the jōnin profile, actual discipline scores and remaining equipped tools', () => {
  const {battle} = makeCombatMenuPractice({field:true});
  const ren = battle.combatants.find(unit => unit.kind === 'jonin');
  const details = inspectAlly(battle, ren.id);
  assert.equal(details.Profile, 'Jōnin · Sensory Arts · Wind affinity');
  assert.equal(details.Disciplines, 'Ninjutsu 92 · Taijutsu 80 · Genjutsu 68');
  assert.equal(details.Equipment, 'Standard Kunai Pouch · Kunai ×6');
  assert.equal(details.Chakra, '151/151');
  ren.supplies.Kunai = 0;
  ren.weaponState = {loadout:{weapon:'field-staff', tool:'standard-kunai-pouch'}};
  ren.equipment = ['Staff', 'Kunai'];
  assert.equal(inspectAlly(battle, ren.id).Equipment, 'Field Staff · Standard Kunai Pouch · Kunai ×0');
});

test('known genin disciplines and affinity come from the public roster, including unknown grades', () => {
  const {battle} = makeCombatMenuPractice({field:true});
  const aya = battle.combatants.find(unit => unit.name === 'Aya Oda');
  const details = inspectAlly(battle, aya.id);
  assert.equal(details.Profile, 'Genin · Earth affinity');
  assert.equal(details.Disciplines, 'Ninjutsu Needs Work · Taijutsu Average · Genjutsu Unknown');
  aya.affinity = 'Lightning';
  aya.coreTrait = 'Secret trait';
  aya.disciplines = {Ninjutsu:931, Taijutsu:932, Genjutsu:933};
  aya.sourceStudent.hidden = {affinity:'Lightning', specialty:{'Secret arts':97}};
  const visible = aya.sourceStudent.visible;
  aya.sourceStudent.visible = {...visible, affinity:'Untested', disciplines:{Ninjutsu:'Above Average'}};
  const after = inspectAlly(battle, aya.id);
  assert.equal(after.Profile, 'Genin · Affinity unconfirmed');
  assert.equal(after.Disciplines, 'Ninjutsu Above Average · Taijutsu Unknown · Genjutsu Unknown');
  assert.doesNotMatch(JSON.stringify(after), /Lightning|Secret|93[123]/);
});

test('legacy genin without a public roster record cannot reveal latent scores', () => {
  const details = values(fieldAllyOverview({side:'ally', kind:'genin', affinityKnown:true, affinity:'Fire',
    equipment:['Sword'], disciplines:{Ninjutsu:95}, supplies:{Kunai:2}}));
  assert.equal(details.Profile, 'Genin · Affinity unconfirmed');
  assert.equal(details.Disciplines, 'Ninjutsu Unknown · Taijutsu Unknown · Genjutsu Unknown');
  assert.equal(details.Equipment, 'Sword · Kunai ×2');
});

test('summons and puppets never inherit a ninja profile from other fields', () => {
  for (const kind of ['summon', 'puppet']) {
    const unit = {kind, side:'ally', disciplines:{Genjutsu:99}, jonin:{specialty:'Sensory Arts', affinity:'Wind'}};
    assert.deepEqual(fieldAllyOverview(unit), []);
    assert.deepEqual(values(fieldAllyOverview({...unit, equipment:['Shield']})), {Equipment:'Shield'});
  }
  assert.deepEqual(fieldAllyOverview({kind:'jonin', side:'enemy', equipment:['Kunai']}), []);
});
