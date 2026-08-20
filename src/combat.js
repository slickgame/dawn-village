import { restartCombat as restartTimelineCombat } from './combatTimeline.js';
import { restartMissionCombat } from './missionCombat.js';

export * from './combatTimeline.js';

export function activeMissionCombatSpec(run) {
  const mission = run?.missions?.activeMission;
  const dangerous = mission?.encounterState;
  if (dangerous?.status === 'combat' && dangerous.spec) return dangerous.spec;
  const routine = mission?.routineEncounters?.active;
  if (routine?.status === 'combat' && routine.spec) return routine.spec;
  return null;
}

export function restartCombat(run) {
  const spec = activeMissionCombatSpec(run);
  return spec ? restartMissionCombat(run, spec) : restartTimelineCombat(run);
}
