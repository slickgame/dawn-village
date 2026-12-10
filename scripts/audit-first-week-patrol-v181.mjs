import assert from 'node:assert/strict';

import { campaignInjuries } from '../src/campaignInjuries.js';
import { advanceEnemies, getActionPreview, getAvailableActions, getCurrentActor, playerAct } from '../src/combat.js';
import { applyCombatGrowth, createCombatTelemetry, finalizeCombatTelemetry, recordCombatResolution } from '../src/combatGrowth.js';
import { applyCombatRelationshipEvents } from '../src/combatRelationshipPersistence.js';
import { applyDevelopmentTelemetry } from '../src/developmentTelemetry.js';
import { fieldChoicesForCurrentNode, resolveFieldChoice, startMissionField } from '../src/fieldMissionM41b.js';
import { generateSquad, rngFromSeed } from '../src/generator.js';
import { admitHospitalPatient, campaignFighterUnavailable, ensureHospitalCareState, hospitalPatients, restHospitalDay } from '../src/hospitalCare.js';
import { finalizeCreator, freshCreator } from '../src/joninCreation.js';
import { createMissionCombat } from '../src/missionCombat.js';
import { acceptMission, lanternRoadPatrol } from '../src/missionGeneration.js';
import { acknowledgeMissionReport, finalizeMission, initializeMissionResources, updateMissionResourcesFromCombatReport } from '../src/missionPersistence.js';
import { settleMissionRewards } from '../src/missionRewards.js';
import { recordCombatRelationshipSeeds } from '../src/relationshipSeeds.js';
import { applyMissionRelationshipReport, ensureRelationshipState } from '../src/relationships.js';
import { applyRoutineEncounterCombatResult, avoidRoutineEncounter, beginRoutineEncounter, checkForRoutineEncounter, continueAfterRoutineEncounter } from '../src/routineEncounter.js';
import { ensureIntegratedRun, resolveIntegratedTraining } from '../src/trainingIntegration.js';
import { validateTrainingDay } from '../src/trainingDiscovery.js';

const LEADER = 'player-jonin';
const LURE = 'Distant Voice';
const CORRIDOR = 'Looping Corridor';
const SAMPLE_COUNT = Number(process.argv[2] || 64);

assert.ok(Number.isSafeInteger(SAMPLE_COUNT) && SAMPLE_COUNT > 0, 'Use a positive integer seed count.');

const creator = { ...freshCreator(), name: 'Mika', primary: 'Genjutsu', secondary: 'Ninjutsu' };
const ordinary = finalizeCreator(creator);
const equipped = finalizeCreator({
  ...creator,
  selectedTechniqueIds: [
    'distant-voice', 'false-footing', 'looping-corridor', 'chakra-pulse-scan',
    'chakra-signature-suppression', 'concealment-veil-squad'
  ]
});
const treatmentTerms = {
  moderate: { cost: 20, days: 1, startHp: .85 },
  severe: { cost: 40, days: 2, startHp: .65 },
  critical: { cost: 60, days: 3, startHp: .4 }
};
const metrics = new Map();
const mission = run => run.missions.activeMission;
const patient = (run, id) => id === LEADER ? run.jonin : run.squad.find(member => member.id === id);
const persisted = value => JSON.parse(JSON.stringify(value));

function record(label, value) {
  const metric = metrics.get(label) || { samples: 0, total: 0 };
  metric.samples++;
  metric.total += Number(value);
  metrics.set(label, metric);
}

function unwrap(result) {
  assert.equal(result.ok, true, result.reason);
  return result.run;
}

function deploy(run) {
  const accepted = unwrap(acceptMission(run, lanternRoadPatrol(run).id));
  const departure = startMissionField(accepted);
  return departure.ok ? initializeMissionResources(departure.run) : null;
}

function takeFieldChoice(run, choice) {
  const step = resolveFieldChoice(run, choice.id);
  unwrap(step);
  if (choice.fieldChakraCost) {
    const id = choice.source.actorId;
    const before = mission(run).resources.allies[id].chakra;
    assert.equal(mission(step.run).resources.allies[id].chakra, before - choice.fieldChakraCost);
    assert.equal(resolveFieldChoice(persisted(step.run), choice.id).ok, false);
  }
  return { ...step, run: checkForRoutineEncounter(step.run).run };
}

function sampleApproaches(run, choices) {
  for (const choice of choices.filter(row => row.available && row.requirement === 'Field technique')) {
    const { outcome, run: after } = takeFieldChoice(run, choice);
    const { fieldTechnique } = outcome;
    const place = mission(run).fieldState.currentNodeIndex === 1 ? 'Pine Marker' : 'Old River Bridge';
    const key = `${place} ${choice.source.source}`;
    record(`${key} strong or success`, ['strong', 'success'].includes(fieldTechnique.tier));
    record(`${key} Chakra`, choice.fieldChakraCost);
    if (fieldTechnique.moveId === 'distant-voice') record(`${key} bypasses the contact`, fieldTechnique.bypass);
    if (fieldTechnique.moveId === 'looping-corridor') record(`${key} delay points`, fieldTechnique.delayPoints);
    if (fieldTechnique.moveId === 'chakra-pulse-scan') record(`${key} exposes the caster`, fieldTechnique.exposure);
    const contact = mission(after).routineEncounters.active;
    if (fieldTechnique.delayPoints || fieldTechnique.exposure) {
      assert.ok(contact);
      const opened = beginRoutineEncounter(after);
      assert.equal(opened.spec.openingDelays[0].actorId, fieldTechnique.delayTargetId || fieldTechnique.casterId);
      assert.equal(opened.spec.openingDelays[0].points, fieldTechnique.delayPoints || 5);
    }
  }
}

function pickAttack(battle, actor) {
  const victims = battle.combatants.filter(unit => unit.side === 'enemy' && unit.hp > 0);
  const attacks = getAvailableActions(actor, battle).filter(action =>
    action.targetType === 'enemy' && action.basePower > 0 && !action.area && !action.disabled);
  const options = [];
  for (const action of attacks) {
    for (const victim of victims) {
      const preview = getActionPreview(battle, actor.id, action.id, victim.id);
      if (!preview?.maxDamage) continue;
      const score = Math.min(victim.hp, (preview.minDamage + preview.maxDamage) / 2) * preview.hitChance / 100;
      options.push({ action, target: victim.id, score: score + (preview.minDamage >= victim.hp ? 20 : 0) - action.cost * .15 });
    }
  }
  return options.sort((a, b) => b.score - a.score);
}

function fight(run, contact, spec) {
  const savedRandom = Math.random;
  const savedClock = Date.now;
  Math.random = rngFromSeed(`${run.seed}|patrol-battle|day:${run.day}|node:${contact.nodeIndex}`);
  // Report IDs feed later relationship selection, so fix the audit clock as well as battle RNG.
  Date.now = () => Date.UTC(2026, 0, run.day, 0, contact.nodeIndex);
  try {
    let battle = advanceEnemies(createMissionCombat(run, spec));
    let telemetry = createCombatTelemetry(run, battle);
    let moves = 0;
    while (!battle.winner && moves < 100) {
      const actor = getCurrentActor(battle);
      assert.equal(actor?.side, 'ally');
      const options = pickAttack(battle, actor);
      options.push({ action: { id: 'wait', label: 'Wait' }, target: actor.id });
      let advanced = false;
      for (const { action, target } of options) {
        const next = playerAct(battle, action.id, target);
        if (next.gauge?.turns === battle.gauge?.turns && next.log.length === battle.log.length && !next.winner) continue;
        telemetry = recordCombatResolution(telemetry, {
          kind: 'fight', actor, command: action, targetId: target, beforeState: battle, afterState: next
        });
        battle = next;
        advanced = true;
        break;
      }
      assert.ok(advanced, `${run.seed} day ${run.day} actor ${actor.id} could not advance`);
      moves++;
    }
    assert.ok(battle.winner, `Battle action budget exhausted for ${run.seed} on day ${run.day}.`);
    const report = finalizeCombatTelemetry(telemetry, battle);
    const grown = applyCombatGrowth(run, report, { day: run.day });
    const withTelemetry = grown.applied ? applyDevelopmentTelemetry(grown.run, report) : grown.run;
    const related = applyCombatRelationshipEvents(withTelemetry, report);
    const updated = updateMissionResourcesFromCombatReport(related, report);
    return { run: recordCombatRelationshipSeeds(updated, report), report, moves };
  } finally {
    Math.random = savedRandom;
    Date.now = savedClock;
  }
}

function patrol(run, policy, label, sampleChoices = false) {
  let active = deploy(run);
  assert.ok(active, 'Expected the squad to deploy.');
  assert.equal(validateTrainingDay(active).valid, false);
  assert.equal(restHospitalDay(active).ok, false);
  let paidChakra = 0;
  let moves = 0;
  for (let index = 0; index < 20 && !mission(active).fieldState.routeComplete; index++) {
    const contact = mission(active).routineEncounters.active;
    if (contact) {
      const detour = avoidRoutineEncounter(active);
      if (detour.ok) {
        active = detour.run;
        continue;
      }
      const opened = beginRoutineEncounter(active);
      const result = fight(unwrap(opened), contact, opened.spec);
      const decided = applyRoutineEncounterCombatResult(result.run, result.report);
      moves += result.moves;
      active = continueAfterRoutineEncounter(decided);
      if (result.report.winner !== 'ally') break;
      continue;
    }
    const choices = fieldChoicesForCurrentNode(active);
    if (sampleChoices) sampleApproaches(active, choices);
    const node = mission(active).fieldState.currentNodeIndex;
    let selected = choices.find(row => row.available && (row.objectiveAction || !row.requirement));
    if (policy === 'paid') {
      const approach = node === 1 ? LURE : node === 3 ? CORRIDOR : null;
      selected = choices.find(row => approach && row.available && row.source?.source === approach) || selected;
    }
    assert.ok(selected);
    active = takeFieldChoice(active, selected).run;
    paidChakra += selected.fieldChakraCost || 0;
  }

  const filed = finalizeMission(persisted(active));
  const aftermath = ensureHospitalCareState(applyMissionRelationshipReport(unwrap(filed), filed.report));
  const report = aftermath.lastMissionReport;
  assert.ok(report.finalized);
  assert.equal(aftermath.ryo, run.ryo + report.reward.total);
  assert.equal(aftermath.villageTreasury, run.villageTreasury);
  assert.equal(aftermath.day, run.day + report.elapsedDays);
  assert.equal(aftermath.rewardJournal.settled[report.missionId], true);
  assert.equal(settleMissionRewards(aftermath), aftermath);
  assert.equal(finalizeMission(aftermath).ok, false);
  if (report.outcome === 'Success') {
    assert.equal(report.routineContacts.entries.find(row => row.nodeIndex === 4)?.result, 'victory');
  }

  record(`${label} success`, report.outcome === 'Success');
  record(`${label} contacts fought`, report.routineContacts.victories + report.routineContacts.defeats);
  record(`${label} lookout avoided`, report.routineContacts.entries.some(row => row.nodeIndex === 2 && row.result === 'avoided'));
  record(`${label} paid field Chakra`, paidChakra);
  record(`${label} combat actions`, moves);
  record(`${label} mission days`, report.elapsedDays);
  record(`${label} reward ryō`, report.reward.total);
  record(`${label} lowest ending HP percent`, Math.min(...report.resources.map(row => row.hpPercent)));
  for (const severity of Object.keys(treatmentTerms)) {
    record(`${label} ${severity} wounds`, (report.medicalRecords || []).filter(row => row.injury?.severity === severity).length);
  }
  return acknowledgeMissionReport(aftermath);
}

function campPlan(run) {
  const restDay = {
    squadActivityId: 'none',
    assignments: Object.fromEntries(run.squad.map(student => [student.id, { activityId: 'rest' }]))
  };
  return [
    { squadActivityId: 'defensive' }, restDay, { squadActivityId: 'sparring' },
    restDay, { squadActivityId: 'survival' }
  ];
}

function trainingWeek(home, label, treatment) {
  const { run, report } = resolveIntegratedTraining(home, campPlan(home));
  assert.equal(run.day, home.day + 5);
  assert.equal(run.ryo, home.ryo);
  assert.equal(report.dayReports.length, 5);
  for (const day of report.dayReports) {
    for (const member of home.squad) {
      const expected = day.day >= (member.hospitalStay?.dischargeDay || 0);
      assert.equal(day.results.some(row => row.studentId === member.id), expected);
    }
  }
  const returned = deploy(persisted(run));
  assert.ok(returned);
  for (const [id, actor] of Object.entries(mission(returned).resources.allies)) {
    const matching = hospitalPatients(run).find(row => row.id === id);
    const hp = Math.round(actor.maxHp * (matching.terms?.startHp || 1));
    assert.equal(actor.hp, hp);
    assert.equal(actor.chakra, actor.maxChakra);
    assert.equal(actor.medicalEvidence, undefined);
  }
  record(`${label} training teamwork gain`, run.teamwork - home.teamwork);
  record(`${label} training student sessions`, report.results.length);
  record(`${label} training student fatigue change`, run.squad.reduce((sum, member, index) =>
    sum + member.development.fatigue - home.squad[index].development.fatigue, 0) / run.squad.length);
  if (treatment) {
    assert.ok(!campaignFighterUnavailable(patient(run, treatment.id)));
    assert.equal(campaignInjuries(patient(run, treatment.id)).length, 0);
    assert.equal(mission(returned).resources.allies[treatment.id].hp, mission(returned).resources.allies[treatment.id].maxHp);
  }
  return run;
}

function checkTreatment(home, label, selected) {
  const { id, terms } = selected;
  const expected = selected.injuries.map(injury => treatmentTerms[injury.severity])
    .sort((a, b) => b.days - a.days)[0];
  assert.deepEqual(terms, expected);
  const untreated = mission(deploy(home)).resources.allies[id];
  assert.equal(untreated.hp, Math.round(untreated.maxHp * terms.startHp));
  const care = persisted(unwrap(admitHospitalPatient(home, id)));
  assert.equal(care.ryo, home.ryo - terms.cost);
  assert.equal(care.villageTreasury, home.villageTreasury);
  assert.equal(admitHospitalPatient(care, id).ok, false);
  const short = { ...home, ryo: terms.cost - 1 };
  const declined = admitHospitalPatient(short, id);
  assert.equal(declined.ok, false);
  assert.equal(declined.run, short);
  const next = deploy(care);
  assert.ok(next, 'One admission should leave a legal deployment in a fresh campaign.');
  assert.equal(mission(next).resources.allies[id], undefined);
  let waiting = care;
  for (let days = 1; days <= terms.days; days++) {
    waiting = unwrap(restHospitalDay(waiting));
    assert.equal(campaignFighterUnavailable(patient(waiting, id)), days < terms.days);
    assert.equal(waiting.ryo, care.ryo);
  }
  assert.equal(waiting.day, home.day + terms.days);
  assert.equal(campaignInjuries(patient(waiting, id)).length, 0);
  const earlyReturn = mission(deploy(persisted(waiting))).resources.allies[id];
  assert.equal(earlyReturn.hp, earlyReturn.maxHp);
  record(`${label} hospital fee ryō`, terms.cost);
  record(`${label} hospital days`, terms.days);
  record(`${label} earliest untreated deployment day`, home.day);
  record(`${label} earliest patient recovery day`, waiting.day);
  record(`${label} untreated deployment HP percent`, (untreated.hp / untreated.maxHp) * 100);
  return trainingWeek(care, `${label} treated`, selected);
}

for (let index = 0; index < SAMPLE_COUNT; index++) {
  const seed = `lantern-first-week-${index}`;
  for (const [policy, jonin] of [['ordinary', ordinary], ['paid', equipped]]) {
    const start = ensureRelationshipState(ensureIntegratedRun({
      seed, squadNumber: 24, day: 1, ryo: 0, villageTreasury: 0, squad: generateSquad(seed), jonin
    }));
    const home = patrol(start, policy, `${policy} first patrol`, policy === 'paid');
    const training = trainingWeek(home, policy);
    const wound = hospitalPatients(home).filter(row => row.terms && !row.reason)
      .sort((a, b) => b.terms.days - a.terms.days)[0];
    record(`${policy} first patrol left a treatable patient`, Boolean(wound));
    const ready = wound ? checkTreatment(home, policy, wound) : training;
    assert.notEqual(lanternRoadPatrol(ready).id, home.lastMissionReport.missionId);
    record(`${policy} deployment day after five-day training`, ready.day);
    patrol(ready, policy, `${policy} return patrol`);
  }
}

console.log(`Lantern Road Patrol and village downtime, ${SAMPLE_COUNT} paired campaign seeds`);
console.log('Metric\tSamples\tMean');
for (const [label, { samples, total }] of [...metrics].sort(([a], [b]) => a.localeCompare(b))) {
  console.log(`${label}\t${samples}\t${(total / samples).toFixed(3)}`);
}
