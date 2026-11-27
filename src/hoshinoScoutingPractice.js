import { advanceEnemies } from './combat.js';
import { currentFieldNode, fieldChoicesForCurrentNode, resolveFieldChoice, startMissionField } from './fieldMissionM41b.js';
import { ensurePrototypeVisuals } from './geninAssets.js';
import { generateSquad } from './generator.js';
import { finalizeCreator, freshCreator } from './joninCreation.js';
import { createMissionCombat } from './missionCombat.js';
import { acceptMission, ensureMissionState, lanternRoadPatrol } from './missionGeneration.js';
import { initializeMissionResources } from './missionPersistence.js';
import { beginRoutineEncounter, checkForRoutineEncounter } from './routineEncounter.js';

const seed = 'lantern-campaign-0';
export const HOSHINO_SCOUTING_LEADER = 'player-jonin';
export const HOSHINO_SCOUTING_SCAN = 'chakra-pulse-scan';

function checked(result) {
  if (!result?.ok) throw new Error(`Hoshino practice setup: ${result?.reason || 'missing route step'}`);
  return result.run;
}

/** Rebuild a disposable opening from the real Lantern Road Patrol mission route. */
export function makeHoshinoScoutingPractice({ withSensory = false, profile = 'scan-only' } = {}) {
  const creator = freshCreator();
  // Alternate creator access at Perception 85 lets the public pair isolate
  // active Scan without adding passive Basic Chakra Sense to either opening.
  const specialty = profile === 'specialty';
  const jonin = finalizeCreator({ ...creator, name: 'Rin', affinity: 'Fire', primary: 'Ninjutsu', secondary: 'Genjutsu',
    specialty: specialty && withSensory ? 'Sensory Arts' : 'Generalist',
    attributes: specialty ? creator.attributes : { ...creator.attributes, Perception: 85, Vitality: 70 },
    selectedTechniqueIds: ['distant-voice', 'ember-shot', ...(withSensory ? [HOSHINO_SCOUTING_SCAN] : [])]
  });
  let run = ensureMissionState(ensurePrototypeVisuals({ seed, squadNumber: 1, day: 1, jonin, squad: generateSquad(seed) }));
  run = checked(acceptMission(run, lanternRoadPatrol(run).id));
  run = initializeMissionResources(checked(startMissionField(run)));

  const route = [];
  for (const choiceId of ['departure-baseline', 'distant-voice', 'concealed-trail-baseline', 'travel-3-baseline']) {
    const choice = fieldChoicesForCurrentNode(run).find(row => row.available && (row.id === choiceId ||
      (choiceId === 'distant-voice' && row.id.startsWith('route-technique:') && row.id.endsWith(`:${choiceId}:${HOSHINO_SCOUTING_LEADER}`))));
    if (!choice) throw new Error(`Hoshino practice setup: missing ${choiceId}`);
    route.push([currentFieldNode(run)?.label, choice.label]);
    run = checkForRoutineEncounter(checked(resolveFieldChoice(run, choice.id))).run;
  }

  const contact = beginRoutineEncounter(run, 'standard');
  run = checked(contact);
  if (contact.spec.chartedMapId !== 'hoshino-crossing' || !contact.spec.id.endsWith(':roadblock')) {
    throw new Error('Hoshino practice setup did not reach the charted roadblock.');
  }
  const battle = advanceEnemies(createMissionCombat(run, contact.spec));
  return { run, battle, openingAim: null, route };
}
