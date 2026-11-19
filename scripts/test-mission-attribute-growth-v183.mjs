import assert from 'node:assert/strict';
import test from 'node:test';
import { actCat, catKey, deployCat, acceptCat, fileCat } from '../src/catMission.js';
import { generateSquad } from '../src/generator.js';
import { finalizeCreator, freshCreator } from '../src/joninCreation.js';
import { beginPacking } from '../src/missionPacking.js';
import { finalizeMission, updateMissionResourcesFromCombatReport } from '../src/missionPersistence.js';
import { settleMissionRewards } from '../src/missionRewards.js';

const reload = run => JSON.parse(JSON.stringify(run));

function campaign(seed) {
  return {
    seed, day: 1, ryo: 0, squad: generateSquad(seed),
    jonin: finalizeCreator({ ...freshCreator(), name: 'Mika' }),
    missions: { activeMission: null, history: [] }
  };
}

function withStats(student, values, options = {}) {
  return {
    ...student,
    hidden: {
      ...student.hidden,
      attributes: { ...student.hidden.attributes, ...values },
      attributePotential: { Strength: 0, Agility: 0, Perception: 0, ...options.potential }
    },
    visible: { ...student.visible, attributes: { ...student.visible.attributes, ...options.assessments } }
  };
}

function expectSuccess(result) {
  assert.equal(result.ok, true, result.reason);
  return result.run;
}

test('Cat field evidence survives reload and awards only the investigating Genin when the recovered cat report is filed', () => {
  let investigated;
  let investigatingId;
  for (let i = 0; i < 150; i++) {
    const start = campaign(`filing-cat-v183-${i}`);
    start.squad[0] = withStats(start.squad[0], { Perception: 49 }, { assessments: { Perception: 'Unknown' } });
    const accepted = expectSuccess(acceptCat(start));
    const deployed = expectSuccess(deployCat(beginPacking(accepted)));
    const { cat } = deployed.missions.activeMission;
    if (cat.mutation) continue;
    const attempt = actCat(deployed, 'prints', start.squad[0].id, catKey(cat));
    const after = expectSuccess(attempt);
    const field = after.missions.activeMission.cat;
    if (!field.attributeEvidence?.[start.squad[0].id] || field.pendingFinds?.length) continue;
    assert.equal(after.squad[0].hidden.attributes.Perception, 49);
    investigatingId = start.squad[0].id;
    investigated = reload(after);
    break;
  }
  assert.ok(investigated);
  const act = (run, action) =>
    expectSuccess(actCat(run, action, investigatingId, catKey(run.missions.activeMission.cat)));
  const location = investigated.missions.activeMission.cat.searchPlan.location;
  const complete = act(act(act(investigated, 'deduce'), `location:${location}`), 'stairs');
  const filed = expectSuccess(fileCat(reload(complete)));
  assert.equal(filed.squad[0].hidden.attributes.Perception, 49.5);
  assert.equal(filed.squad[0].visible.attributes.Perception, 'Unknown');
  assert.equal(filed.squad[1].hidden.attributes.Perception, complete.squad[1].hidden.attributes.Perception);
  assert.deepEqual(filed.lastMissionReport.attributeGains.map(({ actorId, attribute, gain }) =>
    ({ actorId, attribute, gain })), [{ actorId: investigatingId, attribute: 'Perception', gain: .5 }]);
  assert.deepEqual(filed.missions.history.at(-1).attributeGains, filed.lastMissionReport.attributeGains);

  const saved = reload(filed);
  assert.equal(settleMissionRewards(saved), saved);
  assert.equal(fileCat(saved).ok, false);
});

const resource = { hp: 60, maxHp: 60, hpRatio: 1, chakra: 40, maxChakra: 40, chakraRatio: 1, supplies: {} };
function missionFixture(results = 'Success') {
  const start = campaign('filing-patrol-v183');
  start.squad[0] = withStats(start.squad[0], { Strength: 54.75, Agility: 57.75, Perception: 55.75 }, {
    potential: { Strength: -3 },
    assessments: { Strength: 'Average', Agility: 'Average', Perception: 'Average' }
  });
  start.squad[1] = { ...start.squad[1], hospitalized: true };
  start.missions.activeMission = {
    id: 'patrol-v183', title: 'Patrol', rank: 'D', reward: 100,
    resources: { allies: { [start.squad[0].id]: resource } },
    fieldState: { routeComplete: true, nodes: [] },
    objectiveState: { resolved: true, result: results },
    encounterState: { status: 'combat', spec: { id: 'first-contact' } }
  };
  return start;
}

function combatReceipt(run, id, encounter, evidence) {
  return {
    id, completed: true,
    missionId: run.missions.activeMission.id,
    missionEncounterId: encounter,
    attributeEvidence: evidence,
    endingState: {
      allies: [{ id: run.squad[0].id, kind: 'genin', ...resource }],
      inventory: {}
    }
  };
}

test('Patrol files capped gains once across encounter receipts and refreshes only known assessments', () => {
  const start = missionFixture();
  const [lead, absent] = start.squad;
  const claims = {
    [lead.id]: { Strength: true, Agility: true, Perception: true, Vitality: true },
    [absent.id]: { Strength: true }
  };
  const before = combatReceipt(start, 'contact-receipt', 'first-contact', claims);
  const confirmed = updateMissionResourcesFromCombatReport(start, before);
  const continued = reload(confirmed);
  assert.equal(updateMissionResourcesFromCombatReport(continued, before), continued);
  assert.equal(continued.squad[0].hidden.attributes.Strength, 54.75);

  continued.missions.activeMission.encounterState.spec.id = 'second-contact';
  const repeated = combatReceipt(continued, 'another-receipt', 'second-contact', claims);
  const after = updateMissionResourcesFromCombatReport(continued, repeated);
  after.missions.activeMission.encounterState.status = 'victory';
  const applied = finalizeMission(reload(after));
  assert.equal(applied.ok, true, applied.reason);
  const filed = applied.run;
  const [trained, excluded] = filed.squad;
  assert.equal(trained.hidden.attributes.Strength, 55);
  assert.equal(trained.hidden.attributes.Agility, 58);
  assert.equal(trained.hidden.attributes.Perception, 56);
  assert.equal(trained.hidden.attributes.Vitality, lead.hidden.attributes.Vitality);
  assert.equal(trained.visible.attributes.Agility, 'Good');
  assert.deepEqual(excluded, absent);
  assert.deepEqual(filed.lastMissionReport.attributeGains.map(({ attribute, gain }) => [attribute, gain]),
    [['Strength', .25], ['Agility', .25], ['Perception', .25]]);
  const saved = reload(filed);
  assert.equal(settleMissionRewards(saved), saved);
  assert.equal(finalizeMission(saved).ok, false);
});

test('unmatched combat, failed assignments and legacy reports without evidence leave attributes alone', () => {
  for (const [outcome, encounter] of [['Success', 'foreign-contact'], ['Failed', 'first-contact'], ['Success', null]]) {
    const start = missionFixture(outcome);
    const lead = start.squad[0];
    const report = combatReceipt(start, 'uncredited-receipt', encounter, encounter ? { [lead.id]: { Strength: true } } : undefined);
    const updated = updateMissionResourcesFromCombatReport(start, report);
    updated.missions.activeMission.encounterState.status = 'victory';
    const filed = expectSuccess(finalizeMission(updated));
    assert.equal(filed.squad[0].hidden.attributes.Strength, lead.hidden.attributes.Strength);
    assert.equal(filed.lastMissionReport.attributeGains, undefined);
  }
});
