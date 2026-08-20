import { restartCombat as restartTimelineCombat } from './combatTimeline.js';
import { restartMissionCombat } from './missionCombat.js';

export * from './combatTimeline.js';

export function restartCombat(run) {
  const mission = run?.missions?.activeMission;
  const dangerous = mission?.encounterState?.status === 'combat' ? mission.encounterState.spec : null;
  const ordinary = mission?.ordinaryEncounterState?.status === 'combat' ? mission.ordinaryEncounterState.spec : null;
  const spec = dangerous || ordinary;
  return spec ? restartMissionCombat(run, spec) : restartTimelineCombat(run);
}
