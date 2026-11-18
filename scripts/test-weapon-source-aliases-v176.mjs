import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CREATOR_CATALOGUE, creationTechnique, finalizeCreator, freshCreator, techniqueReason } from '../src/joninCreation.js';
import { buildJoninCombatProfile, techniqueById } from '../src/techniques.js';

const { tabs } = JSON.parse(readFileSync(new URL('../docs/source-physical-v176.json', import.meta.url), 'utf8'));
const eligibilityRows = new Map(tabs['Starting Eligibility Matrix'].slice(1).map(row => [row[0], row]));
const aliases = [
  ['BUK-002', 'PLN-TOOL-010', 'shuriken-volley', 'Shuriken'],
  ['BUK-004', 'PLN-TOOL-032', 'explosive-tag-kunai', 'Kunai'],
  ['BUK-005', 'PLN-TOOL-021', 'senbon-barrage', 'Senbon'],
  ['BUK-101', 'PLN-TOOL-050', 'sword-quickdraw', 'Sword'],
  ['BUK-102', 'PLN-TOOL-051', 'crosscut', 'Sword'],
  ['BUK-103', 'PLN-TOOL-052', 'deflecting-guard', 'Sword'],
  ['BUK-110', 'PLN-TOOL-053', 'quickdraw-counter', 'Sword'],
  ['BUK-112', 'PLN-TOOL-054', 'guard-break-cleave', 'Sword'],
  ['BUK-210', 'PLN-TOOL-041', 'staff-sweep', 'Staff']
];

test('weapon source aliases resolve uniquely across creator and combat definitions', () => {
  for (const [sourceAlias, primarySource, id, weapon] of aliases) {
    const source = eligibilityRows.get(sourceAlias);
    assert.ok(source, sourceAlias);
    const choice = creationTechnique(id);
    const combatMove = techniqueById(id);
    assert.deepEqual(CREATOR_CATALOGUE.filter(move => move.sourceAliases?.includes(sourceAlias)), [choice], sourceAlias);
    assert.equal(choice.tp, Number(source[8]), id);
    for (const move of [choice, combatMove]) {
      assert.equal(move.label, source[1], id);
      assert.equal(move.rank, source[4], id);
      assert.equal(move.sourceId, primarySource, id);
      assert.deepEqual(move.sourceAliases, [sourceAlias], id);
      assert.deepEqual(move.requiredEquipment, [weapon], id);
      assert.equal(move.requiredPriority, weapon, id);
    }
  }
  for (const excluded of ['BUK-111', 'BUK-201']) {
    assert.equal(CREATOR_CATALOGUE.some(move => move.sourceId === excluded || move.sourceAliases?.includes(excluded)), false, excluded);
  }
});

test('original weapon selections still purchase and load with their original runtime IDs', () => {
  for (const [sourceAlias, , id, weapon] of aliases) {
    const choice = creationTechnique(id);
    const creator = { ...freshCreator(), name: 'Weapon source test', specialty: 'Ninja Tools', priorityWeapons: [weapon] };
    const selectedTechniqueIds = [id];
    let prerequisite = choice.requires;
    while (prerequisite) {
      selectedTechniqueIds.unshift(prerequisite);
      prerequisite = creationTechnique(prerequisite).requires;
    }
    assert.match(techniqueReason({ ...creator, specialty: 'Generalist' }, choice), /Ninja Tools/, id);
    assert.match(techniqueReason({ ...creator, priorityWeapons: [] }, choice), /Priority Weapon/, id);
    assert.ok(!buildJoninCombatProfile(finalizeCreator(creator)).actions.some(move => move.id === id), id);

    const saved = JSON.parse(JSON.stringify(finalizeCreator({ ...creator, selectedTechniqueIds })));
    assert.deepEqual(saved.purchasedTechniqueIds, selectedTechniqueIds, id);
    const actions = buildJoninCombatProfile(saved).actions.filter(move => move.id === id);
    assert.equal(actions.length, 1, id);
    assert.deepEqual(actions[0].sourceAliases, [sourceAlias], id);
    assert.equal(actions[0].cooldown, choice.cooldown, id);
  }
});
