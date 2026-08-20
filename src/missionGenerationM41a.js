import * as base from './missionGeneration.js';
import { decorateMissionForM41a } from './missionProcedural.js';

export const MISSION_RANKS = base.MISSION_RANKS;
export const MISSION_ARCHETYPES = base.MISSION_ARCHETYPES;
export const fieldUtilityTagsForTechnique = base.fieldUtilityTagsForTechnique;
export const fieldUtilityProfileForRun = base.fieldUtilityProfileForRun;

function decorateActiveMission(mission, run) {
  if (!mission) return null;
  if (mission.m41aVersion === 1) return mission;
  if (mission.fieldState) {
    return { ...mission, m41aVersion: 1, m41aLegacyRoute: true };
  }
  return decorateMissionForM41a(mission, run);
}

function decorateRun(runInput) {
  if (!runInput?.missions) return runInput;
  const board = (runInput.missions.board || []).map(mission => decorateMissionForM41a(mission, runInput));
  const activeMission = decorateActiveMission(runInput.missions.activeMission, runInput);
  return {
    ...runInput,
    missions: {
      ...runInput.missions,
      board,
      activeMission
    }
  };
}

export function generateMission(run, slot = 0, boardCycle = 0) {
  return decorateMissionForM41a(base.generateMission(run, slot, boardCycle), run);
}

export function ensureMissionState(runInput) {
  return decorateRun(base.ensureMissionState(runInput));
}

export function refreshMissionBoard(runInput) {
  return decorateRun(base.refreshMissionBoard(ensureMissionState(runInput)));
}

export function acceptMission(runInput, missionId) {
  const run = ensureMissionState(runInput);
  const result = base.acceptMission(run, missionId);
  return result.ok ? { ...result, run: decorateRun(result.run), mission: decorateMissionForM41a(result.mission, result.run) } : result;
}

export function releaseAcceptedMission(runInput) {
  return decorateRun(base.releaseAcceptedMission(ensureMissionState(runInput)));
}
