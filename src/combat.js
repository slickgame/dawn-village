import { restartCombat as restartTimelineCombat } from './combatTimeline.js';
import { restartMissionCombat } from './missionCombat.js';

export * from './combatTimeline.js';

export function restartCombat(run) {
  const encounter = run?.missions?.activeMission?.encounterState;
  const spec = encounter?.status === 'combat' ? encounter.spec : null;
  return spec ? restartMissionCombat(run, spec) : restartTimelineCombat(run);
}