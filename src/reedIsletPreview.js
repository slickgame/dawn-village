import { REED_ISLET_BATTLEFIELD_ID } from './chartedBattlefield.js';
import { resolveFieldChoice, startMissionField } from './fieldMissionM41b.js';
import { ensurePrototypeVisuals } from './geninAssets.js';
import { generateSquad } from './generator.js';
import { finalizeCreator, freshCreator } from './joninCreation.js';
import {
  beginMissionDeployment, missionDeploymentReadiness, missionDeploymentRoster,
  setMissionDeploymentLeader, setMissionDeploymentSlot,
} from './missionDeployment.js';
import { acceptMission, ensureMissionState, reedCrossingSurvey } from './missionGeneration.js';
import { initializeMissionResources } from './missionPersistence.js';
import { beginRoutineEncounter, checkForRoutineEncounter } from './routineEncounter.js';

const seed = 'reed-islet-practice-v1';

function checked(result) {
  if (!result?.ok) throw new Error(`Reed Islet practice setup: ${result?.reason || 'missing route step'}`);
  return result.run;
}

/** Reach the real footbridge encounter, then opt this disposable copy into grid B. */
export function makeReedIsletPractice() {
  const jonin = finalizeCreator({ ...freshCreator(), name: 'Rin', affinity: 'Fire',
    primary: 'Ninjutsu', secondary: 'Taijutsu', specialty: 'Generalist', selectedTechniqueIds: ['ember-shot'] });
  let run = ensureMissionState(ensurePrototypeVisuals({ seed, day: 3, squadNumber: 1,
    ryo: 150, jonin, squad: generateSquad(seed) }));
  const offer = reedCrossingSurvey(run);
  run = beginMissionDeployment(checked(acceptMission(run, offer.id)));
  const team = missionDeploymentRoster(run).filter(actor => actor.available).slice(0, 4);
  team.forEach((actor, slot) => { run = checked(setMissionDeploymentSlot(run, slot, actor.id)); });
  run = checked(setMissionDeploymentLeader(run, 'player-jonin'));
  const deployment = missionDeploymentReadiness(run);
  if (!deployment.ok || deployment.selectedCount !== 4) throw new Error('Reed Islet practice needs four available shinobi.');

  run = initializeMissionResources(checked(startMissionField(run)));
  for (const choice of ['reed-departure-baseline', 'reed-flood-markers-baseline']) {
    run = checkForRoutineEncounter(checked(resolveFieldChoice(run, choice))).run;
  }
  const contact = beginRoutineEncounter(run, 'standard');
  run = checked(contact);
  const mission = run.missions.activeMission;
  const encounter = mission.routineEncounters.active;
  if (encounter.reason !== 'reed-footbridge' || contact.spec.id !== `${mission.id}:footbridge`) {
    throw new Error('Reed Islet practice did not reach the footbridge encounter.');
  }

  // Replace Reed's legacy band-wide water only in the opt-in grid preview.
  const spec = { ...contact.spec, chartedMapId: REED_ISLET_BATTLEFIELD_ID,
    environment: { ...contact.spec.environment, waterBands: [] } };
  return { ...run, missions: { ...run.missions, activeMission: { ...mission,
    routineEncounters: { ...mission.routineEncounters, active: { ...encounter, spec } } } } };
}
