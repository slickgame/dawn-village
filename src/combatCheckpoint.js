const COMBAT_CHECKPOINT_KEY = 'dawn-village-m3-combat-checkpoint';
const CHECKPOINT_VERSION = 1;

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

function readRawCheckpoint() {
  try {
    return JSON.parse(localStorage.getItem(COMBAT_CHECKPOINT_KEY));
  } catch {
    return null;
  }
}

export function loadCombatCheckpoint(run) {
  const identity = combatCheckpointIdentity(run);
  if (!identity) return null;
  const saved = readRawCheckpoint();
  if (!saved || saved.version !== CHECKPOINT_VERSION || saved.identity !== identity) return null;
  if (!saved.battle || saved.battle.winner) return null;
  return {
    battle: saved.battle,
    telemetry: saved.telemetry || null,
    savedAt: saved.savedAt || null,
    identity
  };
}

export function saveCombatCheckpoint(run, snapshot) {
  const identity = combatCheckpointIdentity(run);
  if (!identity || !snapshot?.battle || snapshot.battle.winner) return false;
  const encounter = snapshot.battle.missionEncounter;
  if (encounter && !matchesActiveMissionCombat(run, encounter)) return false;
  try {
    localStorage.setItem(COMBAT_CHECKPOINT_KEY, JSON.stringify({
      version: CHECKPOINT_VERSION,
      identity,
      savedAt: new Date().toISOString(),
      battle: snapshot.battle,
      telemetry: snapshot.telemetry || null
    }));
    return true;
  } catch {
    return false;
  }
}

export function clearCombatCheckpoint(run = null) {
  try {
    if (!run) {
      localStorage.removeItem(COMBAT_CHECKPOINT_KEY);
      return true;
    }
    const existing = readRawCheckpoint();
    const identity = combatCheckpointIdentity(run);
    if (!existing || !identity || existing.identity === identity) {
      localStorage.removeItem(COMBAT_CHECKPOINT_KEY);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function combatCheckpointStatus(run) {
  const checkpoint = loadCombatCheckpoint(run);
  if (!checkpoint) return null;
  return {
    identity: checkpoint.identity,
    savedAt: checkpoint.savedAt,
    round: Number(checkpoint.battle?.round || 1),
    missionEncounter: checkpoint.battle?.missionEncounter || null
  };
}
