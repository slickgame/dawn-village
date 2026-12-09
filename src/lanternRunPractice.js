import { advanceEnemies } from './combat.js';
import { fieldChoicesForCurrentNode, resolveFieldChoice, startMissionField } from './fieldMissionM41b.js';
import { ensurePrototypeVisuals } from './geninAssets.js';
import { generateSquad } from './generator.js';
import { finalizeCreator, freshCreator } from './joninCreation.js';
import { createMissionCombat } from './missionCombat.js';
import { acceptMission, ensureMissionState, lanternRunContract } from './missionGeneration.js';
import { initializeMissionResources } from './missionPersistence.js';
import { beginRoutineEncounter, checkForRoutineEncounter } from './routineEncounter.js';

const practiceSeed = 'lantern-campaign-0';

function checked(result) {
  if (!result?.ok) throw new Error(`Lantern Run practice: ${result?.reason || 'missing route step'}`);
  return result.run;
}

/** Reach the authored encounter using a disposable mission ledger and ordinary gear. */
export function makeLanternRunPractice() {
  const jonin = finalizeCreator({ ...freshCreator(), name: 'Rin', affinity: 'Fire',
    primary: 'Ninjutsu', secondary: 'Taijutsu', specialty: 'Generalist', selectedTechniqueIds: ['ember-shot'] });
  let run = ensureMissionState(ensurePrototypeVisuals({ seed: practiceSeed, day: 2, squadNumber: 1,
    jonin, squad: generateSquad(practiceSeed), missions: { lanternRoadPatrolCleared: true } }));
  const contract = lanternRunContract(run);
  if (!contract) throw new Error('Lantern Run practice contract is not available.');
  run = checked(acceptMission(run, contract.id));
  run = initializeMissionResources(checked(startMissionField(run)));
  const departure = fieldChoicesForCurrentNode(run).find(choice => choice.available && choice.id === 'departure-baseline');
  if (!departure) throw new Error('Lantern Run practice has no departure choice.');
  run = checkForRoutineEncounter(checked(resolveFieldChoice(run, departure.id))).run;
  const contact = beginRoutineEncounter(run, 'standard');
  run = checked(contact);
  const spec = { ...contact.spec, lanternEscort: { ...contact.spec.lanternEscort, objectiveRewards: false } };
  const battle = advanceEnemies(createMissionCombat(run, spec));
  return { run, battle, openingAim: null };
}
