import { restoreChartedCover } from './chartedBattlefield.js';
import { LEGACY_CAMPAIGN_ID } from './campaignSaves.js';

const COMBAT_CHECKPOINT_KEY = 'dawn-village-m3-combat-checkpoint';
const CHECKPOINT_VERSION = 1;

function checkpointKey(campaignId) {
  return campaignId && campaignId !== LEGACY_CAMPAIGN_ID ? `${COMBAT_CHECKPOINT_KEY}:${campaignId}` : COMBAT_CHECKPOINT_KEY;
}

function encounterSpec(run) {
  const mission = run?.missions?.activeMission;
  const dangerous = mission?.encounterState;
  if (dangerous?.status === 'combat' && dangerous.spec) return dangerous.spec;
  const routine = mission?.routineEncounters?.active;
  if (routine?.status === 'combat' && routine.spec) return routine.spec;
  return null;
}

export function matchesActiveMissionCombat(run, encounter) {
  const missionId = run?.missions?.activeMission?.id;
  const spec = encounterSpec(run);
  return Boolean(missionId && spec?.id && encounter &&
    encounter.missionId === missionId && encounter.id === spec.id &&
    encounter.kind === (spec.kind || (spec.dangerous ? 'dangerous' : 'routine')));
}

export function canApplyCombatReport(run, report) {
  if (!run || !report?.id || !report.completed) return false;
  const { missionId, missionEncounterId, missionEncounterKind } = report;
  if (!missionId && !missionEncounterId && !missionEncounterKind) return true;
  return matchesActiveMissionCombat(run, { missionId, id: missionEncounterId, kind: missionEncounterKind });
}

export function combatCheckpointIdentity(run) {
  if (!run) return null;
  const seed = run.seed || 'unseeded';
  const mission = run?.missions?.activeMission;
  const spec = encounterSpec(run);
  if (mission?.id && spec?.id) return `mission:${seed}:${mission.id}:${spec.id}`;
  return `sandbox:${seed}:day-${Number(run.day || 0)}`;
}

function readRawCheckpoint(campaignId) {
  try {
    return JSON.parse(localStorage.getItem(checkpointKey(campaignId)));
  } catch {
    return null;
  }
}

export function loadCombatCheckpoint(run, campaignId) {
  const identity = combatCheckpointIdentity(run);
  if (!identity) return null;
  const saved = readRawCheckpoint(campaignId);
  if (!saved || saved.version !== CHECKPOINT_VERSION || saved.identity !== identity) return null;
  if (!saved.battle || saved.battle.winner || saved.battle.chartedMovePreview) return null;
  return {
    battle: restoreChartedCover(saved.battle),
    telemetry: saved.telemetry || null,
    inspectionReads: saved.inspectionReads || {},
    savedAt: saved.savedAt || null,
    identity
  };
}

export function saveCombatCheckpoint(run, snapshot, campaignId) {
  const identity = combatCheckpointIdentity(run);
  if (!identity || !snapshot?.battle || snapshot.battle.winner || snapshot.battle.chartedMovePreview) return false;
  const encounter = snapshot.battle.missionEncounter;
  if (encounter && !matchesActiveMissionCombat(run, encounter)) return false;
  try {
    localStorage.setItem(checkpointKey(campaignId), JSON.stringify({
      version: CHECKPOINT_VERSION,
      identity,
      savedAt: new Date().toISOString(),
      battle: snapshot.battle,
      telemetry: snapshot.telemetry || null,
      inspectionReads: snapshot.inspectionReads || {}
    }));
    return true;
  } catch {
    return false;
  }
}

export function clearCombatCheckpoint(run = null, campaignId) {
  try {
    const key = checkpointKey(campaignId);
    if (!run) {
      localStorage.removeItem(key);
      return true;
    }
    const existing = readRawCheckpoint(campaignId);
    const identity = combatCheckpointIdentity(run);
    if (!existing || !identity || existing.identity === identity) {
      localStorage.removeItem(key);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function combatCheckpointStatus(run, campaignId) {
  const checkpoint = loadCombatCheckpoint(run, campaignId);
  if (!checkpoint) return null;
  return {
    identity: checkpoint.identity,
    savedAt: checkpoint.savedAt,
    round: Number(checkpoint.battle?.round || 1),
    missionEncounter: checkpoint.battle?.missionEncounter || null
  };
}
