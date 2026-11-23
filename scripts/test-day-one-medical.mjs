import assert from 'node:assert/strict';
import test from 'node:test';
import { generateSquad } from '../src/generator.js';
import { finalizeCreator, freshCreator } from '../src/joninCreation.js';
import { acceptMission, ensureMissionState, fieldUtilityProfileForRun } from '../src/missionGeneration.js';
import {
  currentFieldNode, fieldChoicesForCurrentNode, fieldUtilitySourcesForRun, resolveFieldChoice, startMissionField
} from '../src/fieldMissionM41b.js';

const seed = 'day-one-medical-27';
const jonin = finalizeCreator({ ...freshCreator(), name: 'Akira', specialty: 'Medical Arts' });
const run = ensureMissionState({ seed, day: 1, jonin, squad: generateSquad(seed) });
const mission = run.missions.board.find(offer => offer.rank === 'C' && offer.archetype === 'rescue');
assert.ok(mission?.requestedUtility.includes('medical'));
const accepted = acceptMission(run, mission.id);
assert.equal(accepted.ok, true);
const deployed = startMissionField(accepted.run);
assert.equal(deployed.ok, true);
let arrived = deployed.run;
const event = deployed.mission.fieldState.nodes.find(node => node.scenario.id === 'injured-traveler');
assert.ok(event);
for (let index = 0; index < event.index; index++) {
  const choice = fieldChoicesForCurrentNode(arrived).find(candidate => !candidate.requirement && candidate.available);
  const result = resolveFieldChoice(arrived, choice.id);
  assert.equal(result.ok, true);
  arrived = result.run;
}
assert.equal(currentFieldNode(arrived).scenario.id, 'injured-traveler');

function atEvent(specialty, { hp = 10, chakra = 10, hospitalized = false } = {}) {
  const active = arrived.missions.activeMission;
  return {
    ...arrived,
    jonin: { ...arrived.jonin, specialty, hospitalized },
    missions: { ...arrived.missions, activeMission: {
      ...active,
      resources: { allies: { 'player-jonin': { hp, chakra, maxChakra: 10 } } }
    } }
  };
}

function medicalChoice(input) {
  return fieldChoicesForCurrentNode(input).find(choice => choice.requirement === 'medical');
}

for (const specialty of [jonin.specialty, 'Medical']) {
  test(`${specialty} qualifies for rescue support and pays the established field cost`, () => {
    const input = atEvent(specialty);
    const { tags } = fieldUtilityProfileForRun(input);
    assert.ok(tags.includes('medical') && tags.includes('stabilization'));
    assert.equal(fieldUtilitySourcesForRun(input).byTag.medical[0].actorId, 'player-jonin');
    const choice = medicalChoice(input);
    assert.equal(choice.available, true);
    assert.equal(choice.fieldChakraCost, 3);
    const resolution = resolveFieldChoice(input, choice.id);
    assert.equal(resolution.ok, true);
    assert.equal(resolution.run.missions.activeMission.resources.allies['player-jonin'].chakra, 7);
  });

  test(`${specialty} uses the usual hospital, HP and Chakra gates`, () => {
    const hospitalized = atEvent(specialty, { hospitalized: true });
    assert.ok(!fieldUtilityProfileForRun(hospitalized).tags.includes('medical'));
    for (const input of [hospitalized, atEvent(specialty, { hp: 0 }), atEvent(specialty, { chakra: 2 })]) {
      const choice = medicalChoice(input);
      assert.equal(choice.available, false);
      assert.equal(resolveFieldChoice(input, choice.id).ok, false);
    }
  });
}
