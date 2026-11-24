import { rngFromSeed } from './generator.js';
import { missionFieldLeaderName, missionIncludesShinobi } from './missionDeployment.js';

const ELITE_NAMES = ['Ashen Reed', 'Glass Jackal', 'Hollow Crane', 'Black Current', 'Iron Cicada', 'Pale Viper'];
const SUPPORT_NAMES = ['Contract Scout', 'Hired Enforcer', 'Rogue Shinobi'];
const AFFINITIES = ['Fire', 'Water', 'Wind', 'Earth', 'Lightning'];

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

function statBlock(rank, role) {
  const base = rank === 'A' ? 92 : rank === 'B' ? 84 : 74;
  const roleAdjust = role === 'Scout'
    ? { Vitality: -5, Strength: -5, Agility: 9, Chakra: 2, Control: 4, Perception: 10, Resolve: 0 }
    : role === 'Bruiser'
      ? { Vitality: 8, Strength: 10, Agility: -5, Chakra: -4, Control: -2, Perception: -3, Resolve: 7 }
      : { Vitality: 0, Strength: -3, Agility: 4, Chakra: 9, Control: 10, Perception: 5, Resolve: 4 };
  return Object.fromEntries(Object.entries(roleAdjust).map(([key, delta]) => [key, clamp(base + delta, 58, 108)]));
}

function disciplineBlock(rank, role) {
  const base = rank === 'A' ? 94 : rank === 'B' ? 86 : 76;
  return {
    Ninjutsu: clamp(base + (role === 'Trickster' ? 7 : role === 'Scout' ? 2 : -8), 50, 108),
    Taijutsu: clamp(base + (role === 'Bruiser' ? 9 : role === 'Scout' ? 1 : -6), 50, 108),
    Genjutsu: clamp(base + (role === 'Trickster' ? 8 : -10), 45, 108)
  };
}

function enemyTemplate(rng, rank, role, index, elite = false) {
  const stats = statBlock(rank, role);
  const disciplines = disciplineBlock(rank, role);
  return {
    id: `${elite ? 'elite' : 'support'}-${role.toLowerCase()}-${index}`,
    name: elite ? pick(rng, ELITE_NAMES) : `${pick(rng, SUPPORT_NAMES)} ${index + 1}`,
    role,
    affinity: pick(rng, AFFINITIES),
    stats,
    disciplines,
    tool: elite ? (rank === 'A' ? 98 : rank === 'B' ? 90 : 82) : (rank === 'B' ? 78 : 68),
    hpMultiplier: elite ? (rank === 'A' ? 1.38 : rank === 'B' ? 1.25 : 1.12) : 1,
    chakraMultiplier: elite ? (rank === 'A' ? 1.35 : rank === 'B' ? 1.22 : 1.1) : 1,
    elite
  };
}

export function buildDangerousEncounterSpec(mission, preparation = 'none') {
  const escalation = mission?.hidden?.escalation;
  if (!escalation?.active) return null;
  const rng = rngFromSeed(`${escalation.eliteEncounterSeed || mission.id}|m40c|encounter`);
  const rank = escalation.trueThreatRank || 'C';
  const enemyCount = rank === 'C' ? 2 : 3;
  const roles = rank === 'C' ? ['Scout', 'Trickster'] : ['Scout', 'Bruiser', 'Trickster'];
  const enemies = roles.map((role, index) => enemyTemplate(rng, rank, role, index, index === roles.length - 1));
  const hasJonin = !mission.deployment?.slots || mission.deployment.slots.includes('player-jonin');
  return {
    id: `danger-${mission.id}`,
    missionId: mission.id,
    title: rank === 'C' ? 'Unexpected Shinobi Contact' : rank === 'B' ? 'Elite Hostile Shinobi' : 'Severe Shinobi Threat',
    subtitle: `${mission.rank}-rank briefing · actual opposition exceeds expectations`,
    trueThreatRank: rank,
    enemyCount,
    enemies,
    preparation,
    ...(hasJonin && { powerGap: 'jonin-lead' }),
    initialLog: [hasJonin
      ? 'The mission changes in an instant. Trained hostile shinobi move to intercept the squad. The Jonin must take control of the fight.'
      : 'Trained hostile shinobi move to intercept the squad. The field cell must hold without the Jōnin.'],
    dangerous: true
  };
}

export function checkForDangerousEncounter(runInput) {
  const mission = runInput?.missions?.activeMission;
  const field = mission?.fieldState;
  const escalation = mission?.hidden?.escalation;
  if (!mission || !field || !escalation?.active) return { run: runInput, triggered: false };
  if (mission.encounterState) return { run: runInput, triggered: false };
  const currentIndex = Number(field.currentNodeIndex || 0);
  if (currentIndex < Number(escalation.revealNodeIndex || 99)) return { run: runInput, triggered: false };

  const detectedEarly = (field.warnings || []).length > 0;
  const encounterState = {
    id: `encounter-${mission.id}`,
    status: 'revealed',
    detectedEarly,
    revealedAtNode: currentIndex,
    preparation: null,
    retreatAttempted: false,
    result: null
  };
  const nextMission = { ...mission, status: 'danger-revealed', encounterState };
  return {
    triggered: true,
    run: { ...runInput, missions: { ...runInput.missions, activeMission: nextMission } }
  };
}

export function beginDangerousEncounter(runInput, preparation = 'jonin-lead') {
  const mission = runInput?.missions?.activeMission;
  if (!mission?.encounterState || mission.encounterState.status !== 'revealed') return { run: runInput, ok: false, reason: 'No dangerous encounter is waiting.' };
  if (preparation === 'jonin-lead' && !missionIncludesShinobi(runInput, 'player-jonin')) {
    return { run: runInput, ok: false, reason: 'The Jōnin is not part of this field cell.' };
  }
  const spec = buildDangerousEncounterSpec(mission, preparation);
  const nextMission = {
    ...mission,
    status: 'danger-combat',
    encounterState: { ...mission.encounterState, status: 'combat', preparation, spec }
  };
  return { ok: true, spec, run: { ...runInput, missions: { ...runInput.missions, activeMission: nextMission } } };
}

export function attemptDangerousWithdrawal(runInput) {
  const mission = runInput?.missions?.activeMission;
  const state = mission?.encounterState;
  if (!mission || !state || state.status !== 'revealed') return { run: runInput, ok: false, reason: 'Withdrawal is not available.' };
  const field = mission.fieldState || {};
  const rng = rngFromSeed(`${mission.hidden?.escalation?.eliteEncounterSeed || mission.id}|withdraw`);
  const chance = clamp(32 + Number(field.intel || 0) * 5 + Number(field.readiness || 0) * 4 + (state.detectedEarly ? 24 : 0), 20, 88);
  const roll = rng() * 100;
  const success = roll < chance;

  if (success) {
    const leader = mission.deployment?.leaderId ? missionFieldLeaderName(runInput) : 'The Jōnin';
    const nextMission = {
      ...mission,
      status: 'retreated',
      encounterState: { ...state, status: 'withdrawn', retreatAttempted: true, retreatChance: Math.round(chance), result: 'withdrawn' },
      fieldState: { ...field, log: [...(field.log || []), `${leader} orders an immediate withdrawal before the hostile shinobi can close the distance.`].slice(-24) }
    };
    return { ok: true, success: true, chance: Math.round(chance), run: { ...runInput, missions: { ...runInput.missions, activeMission: nextMission } } };
  }

  const spec = buildDangerousEncounterSpec(mission, 'failed-withdrawal');
  const nextMission = {
    ...mission,
    status: 'danger-combat',
    encounterState: { ...state, status: 'combat', preparation: 'failed-withdrawal', retreatAttempted: true, retreatChance: Math.round(chance), spec }
  };
  return { ok: true, success: false, chance: Math.round(chance), spec, run: { ...runInput, missions: { ...runInput.missions, activeMission: nextMission } } };
}

export function applyMissionEncounterCombatResult(runInput, report) {
  const mission = runInput?.missions?.activeMission;
  const encounter = mission?.encounterState;
  if (!mission || !encounter || encounter.status !== 'combat' || !report?.completed) return runInput;
  const victory = report.winner === 'ally';
  const nextMission = {
    ...mission,
    status: victory ? 'danger-cleared' : 'failed-combat',
    encounterState: {
      ...encounter,
      status: victory ? 'victory' : 'defeat',
      result: victory ? 'victory' : 'defeat',
      combatReportId: report.id,
      round: report.round
    },
    fieldState: {
      ...mission.fieldState,
      readiness: Number(mission.fieldState?.readiness || 0) + (victory ? 2 : 0),
      log: [...(mission.fieldState?.log || []), victory ? 'The squad survives the unexpected shinobi encounter.' : 'The squad is overwhelmed by the unexpected shinobi threat.'].slice(-24)
    }
  };
  return { ...runInput, missions: { ...runInput.missions, activeMission: nextMission } };
}

export function continueAfterDangerousEncounter(runInput) {
  const mission = runInput?.missions?.activeMission;
  if (!mission?.encounterState || mission.encounterState.status !== 'victory') return runInput;
  const nextMission = {
    ...mission,
    status: 'in-field',
    encounterState: { ...mission.encounterState, status: 'cleared' }
  };
  return { ...runInput, missions: { ...runInput.missions, activeMission: nextMission } };
}
