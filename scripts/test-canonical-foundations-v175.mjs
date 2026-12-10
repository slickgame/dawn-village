import test from 'node:test';
import assert from 'node:assert/strict';
import { TECHNIQUE_LIBRARY as moves, techniqueById, techniqueByLabel } from '../src/techniques.js';
import { chooseClonePriority, cloneDiversionChance, divertToClone, prepareSubstitution, substituteHit } from '../src/academyDefenses.js';
import { getActionPreview, resolveSingleAction } from '../src/combatBase.js';
import { createCombat } from '../src/combatTimeline.js';
import { upgradeCombatRules } from '../src/combatRulesMigration.js';
import { applyCondition } from '../src/combatConditions.js';
import { releaseChances } from '../src/advancedGenjutsu.js';
import { resolveElementalPacket } from '../src/elementalPacket.js';

const foundationRows = [
  ['NIN-001', 'Transformation Technique', 'transformation'],
  ['NIN-002', 'Clone Technique', 'clone-technique'],
  ['NIN-003', 'Substitution Technique', 'substitution'],
  ['TAI-001', 'Straight Strike', 'straight-punch'],
  ['BUK-001', 'Kunai Throw', 'kunai-throw'],
  ['GEN-016', 'Genjutsu Release', 'genjutsu-release']
];

function fixture() {
  const jonin = { name: 'Academy test', primary: 'Taijutsu', secondary: 'Ninjutsu', affinity: 'Fire', knownTechniques: Object.keys(moves) };
  const state = createCombat({ jonin, squad: [] });
  const caster = state.combatants.find(actor => actor.side === 'ally');
  const enemy = state.combatants.find(actor => actor.side === 'enemy');
  state.combatants = [
    { ...caster, maxHp: 100, hp: 100, maxChakra: 100, chakra: 100, conditionTurn: 1, coreTrait: 'Calm' },
    { ...caster, id: 'partner', name: 'Partner', maxHp: 100, hp: 100, conditionTurn: 4, conditions: {}, cloneDecoy: null },
    { ...enemy, id: 'observer', maxHp: 100, hp: 100, formationBand: 'Front', actions: [moves['Straight Punch']] }
  ];
  state.order = [caster.id, 'partner', 'observer'];
  state.turnIndex = 0;
  return state;
}

function withRoll(value, callback) {
  const random = Math.random;
  Math.random = () => value;
  try { return callback(); }
  finally { Math.random = random; }
}

test('canonical foundation names, ranks and IDs map to the same six runtime commands', () => {
  for (const [sourceId, name, id] of foundationRows) {
    const move = techniqueById(id);
    assert.equal(move.sourceId, sourceId);
    assert.equal(move.rank, 'E');
    assert.equal(techniqueByLabel(name), move);
  }
  assert.deepEqual(techniqueById('kunai-throw').requiredEquipment, ['Kunai']);
});

test('Clone ally priority is validated, previews correctly, and spends only one caster action and chakra cost', () => {
  const state = fixture();
  const caster = state.combatants[0];
  assert.equal(chooseClonePriority(state, caster.id, { mode: 'ally', targetId: 'observer' }), state);
  const selected = chooseClonePriority(state, caster.id, { mode: 'ally', targetId: 'partner' });
  const saved = JSON.parse(JSON.stringify(selected));
  const preview = getActionPreview(saved, caster.id, 'clone-technique', caster.id);
  assert.match(preview.supportLabel, /^Partner · 50%/);
  const result = resolveSingleAction(saved, caster.id, 'clone-technique', caster.id);
  const [afterCaster, partner, observer] = result.combatants;
  assert.equal(result.turnIndex, state.turnIndex + 1);
  assert.equal(afterCaster.chakra, caster.chakra - moves['Clone Technique'].cost);
  assert.ok(!afterCaster.cloneDecoy && !observer.cloneDecoy);
  assert.equal(partner.cloneDecoy.ownerId, caster.id);
  assert.equal(partner.cloneDecoy.expiresAt, partner.conditionTurn + 3);
  const invalid = structuredClone(saved);
  invalid.combatants[1].hp = 0;
  assert.equal(getActionPreview(invalid, caster.id, 'clone-technique', caster.id), null);
  assert.equal(resolveSingleAction(invalid, caster.id, 'clone-technique', caster.id), invalid);
});

test('Clone spread saves two weaker charges and independent diversion respects perception', () => {
  const state = fixture();
  const caster = state.combatants[0];
  const selected = chooseClonePriority(state, caster.id, { mode: 'spread', targetId: 'partner' });
  const result = resolveSingleAction(selected, caster.id, 'clone-technique', caster.id);
  const [afterCaster, partner] = JSON.parse(JSON.stringify(result)).combatants;
  assert.equal(afterCaster.cloneDecoy.baseChance, 25);
  assert.equal(partner.cloneDecoy.baseChance, 25);
  const perceptive = { stats: { Perception: 90 } };
  const distracted = { stats: { Perception: 10 } };
  const highChance = cloneDiversionChance(afterCaster, distracted);
  const lowChance = cloneDiversionChance(afterCaster, perceptive);
  const sample = () => (highChance + lowChance) / 200;
  assert.ok(highChance > lowChance);
  assert.equal(divertToClone(afterCaster, moves['Straight Punch'], sample, perceptive).diverted, false);
  assert.equal(divertToClone(afterCaster, moves['Straight Punch'], sample, distracted).target.cloneDecoy, null);
  assert.equal(partner.cloneDecoy.baseChance, 25);
  assert.equal(divertToClone(partner, { area: true }, () => { throw Error('AoE should not roll diversion.'); }).clearedByArea, true);
});

test('Genjutsu Release shows one contest and a partial win weakens only the detected illusion group', () => {
  const state = fixture();
  const caster = state.combatants[0];
  let partner = state.combatants[1];
  partner = applyCondition(partner, 'bind', 'illusion', { turns: 2, hidden: true, illusionGroup: 'secret' });
  partner = applyCondition(partner, 'accuracy-down', 'illusion', { turns: 3, power: 20, strength: 63, illusionGroup: 'visible' });
  partner = applyCondition(partner, 'dread', 'illusion', { turns: 2, power: 10, strength: 63, illusionGroup: 'visible' });
  partner = applyCondition(partner, 'slow', 'physical', { turns: 2, power: .2 });
  state.combatants[1] = partner;
  const { full, partial } = releaseChances(caster, partner);
  const preview = getActionPreview(state, caster.id, 'genjutsu-release', partner.id);
  assert.equal(preview.hitChance, full);
  assert.match(preview.interactionLabel, /partial release/);
  const near = withRoll((full + partial / 2) / 100, () => resolveSingleAction(state, caster.id, 'genjutsu-release', partner.id));
  const changed = near.combatants[1].conditions;
  assert.equal(changed['accuracy-down'].power, 10);
  assert.equal(changed['accuracy-down'].remaining, 2);
  assert.equal(changed.dread.remaining, 1);
  assert.deepEqual(changed.bind, partner.conditions.bind);
  assert.deepEqual(changed.slow, partner.conditions.slow);
  assert.match(near.log.join(' '), /weakens/);
  const complete = withRoll(0, () => resolveSingleAction(state, caster.id, 'genjutsu-release', partner.id));
  assert.ok(!complete.combatants[1].conditions.dread && complete.combatants[1].conditions.bind);
  const failed = withRoll(.99, () => resolveSingleAction(state, caster.id, 'genjutsu-release', partner.id));
  assert.deepEqual(failed.combatants[1].conditions, partner.conditions);
});

test('Critical/Heavy Substitution distinguishes trigger type from damage threshold and protects migrated packets', () => {
  const armed = prepareSubstitution({ id: 'target', hp: 100, maxHp: 100, substitutionChoice: { mode: 'critical-heavy' } });
  assert.equal(substituteHit(armed, {}, 100).escaped, false);
  assert.equal(substituteHit(armed, { tags: ['Heavy'] }, 1).escaped, true);
  assert.equal(substituteHit(armed, {}, 1, { critical: true }).escaped, true);
  assert.equal(substituteHit(armed, { inescapable: true }, 20, { critical: true }).escaped, false);
  const target = structuredClone(armed);
  const packet = resolveElementalPacket({ combatants: [target] }, target, moves['Straight Punch'], 30, [], { critical: true });
  assert.equal(packet.substituted, true);
  assert.equal(target.hp, 100);
  assert.equal(target.substitutionPrepared, null);
});

test('checkpoint migration adds canonical metadata without resetting paid casts, resources or armed legacy defenses', () => {
  const state = fixture();
  state.combatRulesVersion = 53;
  const caster = state.combatants[0];
  caster.actions = caster.actions.map(action => action.id==='genjutsu-release'
    ? { ...action, rank: 'D', sourceId: undefined, sourceName: undefined }
    : action);
  caster.casting = { actionId: 'genjutsu-release', rolledAction: caster.actions.find(action => action.id==='genjutsu-release'), reservedChakra: 4 };
  caster.cloneDecoy = { expiresAt: 2 };
  caster.cooldowns = { 'clone-technique': 2 };
  const migrated = upgradeCombatRules(state);
  assert.equal(migrated.combatants[0].actions.find(action=>action.id==='genjutsu-release').sourceId, 'GEN-016');
  assert.equal(migrated.combatants[0].casting, caster.casting);
  assert.equal(migrated.combatants[0].chakra, caster.chakra);
  assert.equal(migrated.combatants[0].cooldowns, caster.cooldowns);
  assert.equal(cloneDiversionChance(migrated.combatants[0]), 50);
  assert.equal(upgradeCombatRules(migrated), migrated);
});
