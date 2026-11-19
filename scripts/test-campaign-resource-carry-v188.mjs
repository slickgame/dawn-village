import assert from 'node:assert/strict';
import test from 'node:test';
import { createMissionCombat } from '../src/missionCombat.js';
import { fieldChoicesForCurrentNode, resolveFieldChoice, startMissionField } from '../src/fieldMissionM41b.js';
import { loadCombatCheckpoint, saveCombatCheckpoint } from '../src/combatCheckpoint.js';
import { createCombatTelemetry, finalizeCombatTelemetry } from '../src/combatGrowth.js';
import { releaseChakraReserve } from '../src/chakraReserve.js';
import { generateSquad } from '../src/generator.js';
import { finalizeCreator, freshCreator } from '../src/joninCreation.js';
import { acceptMission, lanternRoadPatrol } from '../src/missionGeneration.js';
import { initializeMissionResources, missionResourceRows, updateMissionResourcesFromCombatReport } from '../src/missionPersistence.js';
import { applyRoutineEncounterCombatResult, beginRoutineEncounter, checkForRoutineEncounter, continueAfterRoutineEncounter } from '../src/routineEncounter.js';

const LEADER = 'player-jonin';
const reload = value => JSON.parse(JSON.stringify(value));
const actorFor = (battle, id) => battle.combatants.find(actor => actor.id === id);
const savedFor = (run, id) => run.missions.activeMission.resources.allies[id];
const pools = ({ hp, maxHp, chakra, maxChakra }) => ({ hp, maxHp, chakra, maxChakra });

function attributes(student, vitality, chakra) {
  return { ...student, hidden: { ...student.hidden, attributes: { ...student.hidden.attributes, Vitality: vitality, Chakra: chakra } } };
}

function deploy(seed) {
  const squad = generateSquad(seed);
  squad[0] = attributes(squad[0], 50, 50);
  const jonin = finalizeCreator({ ...freshCreator(), name: 'Reika' });
  const campaign = { seed, day: 1, ryo: 100, jonin, squad };
  const accepted = acceptMission(campaign, lanternRoadPatrol(campaign).id);
  assert.ok(accepted.ok, accepted.reason);
  const departure = startMissionField(accepted.run);
  assert.ok(departure.ok, departure.reason);
  return initializeMissionResources(departure.run);
}

function openNextContact(run) {
  for (let step = 0; step < 8; step++) {
    run = checkForRoutineEncounter(run).run;
    if (run.missions.activeMission.routineEncounters.active) {
      const contact = beginRoutineEncounter(run);
      assert.ok(contact.ok, contact.reason);
      return contact;
    }
    const choice = fieldChoicesForCurrentNode(run).find(row => row.available && !row.requirement);
    assert.ok(choice);
    const next = resolveFieldChoice(run, choice.id);
    assert.ok(next.ok, next.reason);
    run = next.run;
  }
  assert.fail('The next Patrol contact was not reached');
}

function settleContact(contact, currentById) {
  const battle = createMissionCombat(contact.run, contact.spec);
  const telemetry = createCombatTelemetry(contact.run, battle);
  const ending = {
    ...battle, winner: 'ally', combatants: battle.combatants.map(actor => actor.side === 'enemy'
      ? { ...actor, hp: 0 }
      : { ...actor, ...currentById[actor.id] })
  };
  const report = finalizeCombatTelemetry(telemetry, ending);
  const updated = reload(updateMissionResourcesFromCombatReport(contact.run, report));
  assert.equal(updateMissionResourcesFromCombatReport(updated, report), updated);
  return continueAfterRoutineEncounter(applyRoutineEncounterCombatResult(updated, report));
}

function setPools(run, id, hp, chakra) {
  const entry = savedFor(run, id);
  Object.assign(entry, { hp, hpRatio: hp / entry.maxHp, chakra, chakraRatio: chakra / entry.maxChakra });
}

for (const [label, vitality, chakra, expected] of [
  ['increases', 60, 60, { hp: 135, maxHp: 172, chakra: 74, maxChakra: 91 }],
  ['decreases', 35, 35, { hp: 130, maxHp: 130, chakra: 64, maxChakra: 64 }]
]) {
  test(`Genin and promoted squad retain absolute balances through max ${label}`, () => {
    const start = deploy(`v188-carry-${label}`);
    const [student, partner] = start.squad;
    const first = openNextContact(start);
    const battle = createMissionCombat(first.run, first.spec);
    assert.deepEqual(pools(actorFor(battle, student.id)), { hp: 155, maxHp: 155, chakra: 80, maxChakra: 80 });
    const after = reload(settleContact(first, {
      [student.id]: { hp: 135, chakra: 74 },
      [partner.id]: { hp: 0, chakra: 0 }
    }));
    assert.equal(savedFor(after, student.id).hp, 135);
    assert.equal(savedFor(after, student.id).chakra, 74);
    const [changed, ...others] = after.squad;
    after.squad = [attributes({ ...changed, rank: 'Chunin' }, vitality, chakra), ...others];
    const next = openNextContact(after);
    const resumed = createMissionCombat(reload(next.run), next.spec);
    assert.deepEqual(pools(actorFor(resumed, student.id)), expected);
    assert.equal(actorFor(resumed, partner.id).hp, 0);
    assert.equal(actorFor(resumed, partner.id).chakra, 0);
  });
}

test('Genin field balances are absolute from departure and ratio-only saves still hydrate', () => {
  const mission = deploy('v188-carry-field');
  const [student] = mission.squad;
  setPools(mission, student.id, 100, 65);
  mission.squad[0] = attributes(student, 60, 60);
  const contact = openNextContact(reload(mission));
  const battle = createMissionCombat(contact.run, contact.spec);
  assert.deepEqual(pools(actorFor(battle, student.id)), { hp: 100, maxHp: 172, chakra: 65, maxChakra: 91 });

  const legacy = reload(contact.run);
  const entry = savedFor(legacy, student.id);
  delete entry.hp;
  delete entry.chakra;
  Object.assign(entry, { hpRatio: 0.5, chakraRatio: 0.25 });
  const rebuilt = createMissionCombat(legacy, contact.spec);
  assert.deepEqual(pools(actorFor(rebuilt, student.id)), { hp: 86, maxHp: 172, chakra: 23, maxChakra: 91 });
  const row = missionResourceRows(legacy).find(actor => actor.id === student.id);
  assert.deepEqual([row.hp, row.hpPercent, row.chakra, row.chakraPercent], [78, 50, 20, 25]);
});

test('Jōnin keep opening capacity adjustments and later carry the exact saved balance', () => {
  const start = deploy('v188-carry-jonin');
  const initial = savedFor(start, LEADER);
  const first = openNextContact(start);
  const normal = actorFor(createMissionCombat(first.run, first.spec), LEADER);
  assert.deepEqual(pools(normal), pools(initial));
  const spentInField = reload(first.run);
  setPools(spentInField, LEADER, initial.hp, initial.chakra - 5);
  const fieldNormal = actorFor(createMissionCombat(spentInField, first.spec), LEADER);
  assert.equal(fieldNormal.chakra, normal.chakra - 5);

  const openingSpec = { ...first.spec, powerGap: 'jonin-lead' };
  const opening = actorFor(createMissionCombat(first.run, openingSpec), LEADER);
  assert.ok(opening.maxHp > initial.maxHp);
  assert.ok(opening.maxChakra > initial.maxChakra);
  assert.equal(opening.hp, opening.maxHp);
  assert.equal(opening.chakra, opening.maxChakra);
  const fieldOpening = actorFor(createMissionCombat(spentInField, openingSpec), LEADER);
  assert.equal(fieldOpening.chakra, Math.round(opening.maxChakra * (initial.chakra - 5) / initial.maxChakra));

  const after = reload(settleContact(first, { [LEADER]: { hp: 100, chakra: 45 } }));
  const next = openNextContact(after);
  const withLeadBonus = { ...next.spec, powerGap: 'jonin-lead' };
  const resumed = actorFor(createMissionCombat(reload(next.run), withLeadBonus), LEADER);
  assert.equal(resumed.maxHp, opening.maxHp);
  assert.equal(resumed.maxChakra, opening.maxChakra);
  assert.equal(resumed.hp, 100);
  assert.equal(resumed.chakra, 45);
});

test('an absolute-only legacy resource record retains zero and derives missing report percentages', () => {
  const first = openNextContact(deploy('v188-carry-absolute'));
  const [student] = first.run.squad;
  const old = reload(first.run);
  setPools(old, LEADER, 0, 0);
  setPools(old, student.id, 93, 20);
  for (const id of [LEADER, student.id]) {
    const entry = savedFor(old, id);
    delete entry.hpRatio;
    delete entry.chakraRatio;
  }
  const anchored = actorFor(createMissionCombat(old, first.spec), LEADER);
  assert.deepEqual([anchored.hp, anchored.chakra], [0, 0]);
  const row = missionResourceRows(old).find(actor => actor.id === student.id);
  assert.deepEqual([row.hp, row.hpPercent, row.chakra, row.chakraPercent], [93, 60, 20, 25]);
});

test('an active Chakra reserve retains its stored maximum and exact balance until release', () => {
  const start = deploy('v188-carry-reserve');
  const [student] = start.squad;
  start.squad[0] = attributes(student, 60, 60);
  const entry = savedFor(start, student.id);
  Object.assign(entry, { chakra: 33, maxChakra: 70, chakraRatio: 33 / 70, chakraReserve: {
    amount: 10, baseMax: 80, used: false, missionId: start.missions.activeMission.id
  } });
  const contact = openNextContact(reload(start));
  const actor = actorFor(createMissionCombat(contact.run, contact.spec), student.id);
  assert.equal(actor.maxChakra, 70);
  assert.equal(actor.chakra, 33);
  const released = releaseChakraReserve(actor);
  assert.equal(released.chakraReserve.used, true);
  assert.equal(released.maxChakra, 80);
  assert.equal(released.chakra, 43);
  const after = settleContact(contact, { [student.id]: {
    maxChakra: released.maxChakra, chakra: released.chakra - 5, chakraReserve: released.chakraReserve
  } });
  const next = openNextContact(after);
  const resumed = actorFor(createMissionCombat(next.run, next.spec), student.id);
  assert.equal(resumed.maxChakra, 80);
  assert.equal(resumed.chakra, 38);
  assert.equal(releaseChakraReserve(resumed), resumed);
});

test('a mid-battle checkpoint restores the current balance only for its matching encounter', t => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const values = new Map();
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value)
  } });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else delete globalThis.localStorage;
  });
  const first = openNextContact(deploy('v188-carry-checkpoint'));
  const [student] = first.run.squad;
  const battle = createMissionCombat(first.run, first.spec);
  const telemetry = createCombatTelemetry(first.run, battle);
  Object.assign(actorFor(battle, student.id), { hp: 117, chakra: 42 });
  assert.equal(saveCombatCheckpoint(first.run, { battle, telemetry }), true);
  const saved = loadCombatCheckpoint(reload(first.run));
  assert.deepEqual(pools(actorFor(saved.battle, student.id)), { hp: 117, maxHp: 155, chakra: 42, maxChakra: 80 });
  assert.equal(saved.telemetry.id, telemetry.id);
  const second = openNextContact(settleContact(first, { [student.id]: { hp: 117, chakra: 42 } }));
  assert.equal(loadCombatCheckpoint(second.run), null);
});
