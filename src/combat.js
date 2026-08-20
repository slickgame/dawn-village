import { restartCombat as restartTimelineCombat } from './combatTimeline.js';
import { restartMissionCombat } from './missionCombat.js';

export * from './combatTimeline.js';

export function restartCombat(run) {
  const spec = run?.missions?.activeMission?.encounterState?.spec || null;
  return spec ? restartMissionCombat(run, spec) : restartTimelineCombat(run);
}
