import { rngFromSeed } from './generator.js';

const AFFINITIES = ['Fire', 'Water', 'Wind', 'Earth', 'Lightning'];
const BANDIT_NAMES = ['Road Bandit', 'Toll-Road Enforcer', 'Armed Smuggler', 'Highway Robber'];
const ROGUE_NAMES = ['Rogue Scout', 'Contract Shinobi', 'Runaway Courier-Nin', 'Hired Tracker'];
const WILDLIFE_NAMES = ['Territorial Boar', 'Marsh Hound', 'Forest Predator', 'Rockback Beast'];

function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
function pick(rng, list) { return list[Math.floor(rng() * list.length)]; }

function roleStats(rank, role, profile) {
  const base = rank === 'C' ? 61 : 49;
  const profileBoost = profile === 'rogue-scouts' ? 5 : 0;
  const adjust = role === 'Bruiser'
    ? { Vitality: 10, Strength: 11, Agility: -5, Chakra: -4, Control: -3, Perception: -2, Resolve: 7 }
    : role === 'Scout'
      ? { Vitality: -2, Strength: -3, Agility: 9, Chakra: 1, Control: 2, Perception: 10, Resolve: 0 }
      : { Vitality: 0, Strength: -5, Agility: 4, Chakra: 8, Control: 9, Perception: 5, Resolve: 3 };
  return Object.fromEntries(Object.entries(adjust).map(([key, delta]) => [key, clamp(base + profileBoost + delta, 34, 82)]));
}

function disciplines(rank, role, profile) {
  const base = (rank === 'C' ? 60 : 48) + (profile === 'rogue-scouts' ? 7 : 0);
  return {
    Ninjutsu: clamp(base + (role === 'Trickster' ? 8 : role === 'Scout' ? 2 : -7), 32, 84),
    Taijutsu: clamp(base + (role === 'Bruiser' ? 10 : role === 'Scout' ? 3 : -5), 32, 84),
    Genjutsu: clamp(base + (role === 'Trickster' ? 9 : -9), 28, 84)
  };
}

function profileRoles(profile, count) {
  const source = profile === 'rogue-scouts'
    ? ['Scout', 'Trickster', 'Scout']
    : profile === 'wildlife'
      ? ['Bruiser', 'Bruiser', 'Scout']
      : ['Bruiser', 'Scout', 'Bruiser'];
  return source.slice(0, count);
}

function enemyName(rng, profile, index) {
  if (profile === 'rogue-scouts') return `${pick(rng, ROGUE_NAMES)} ${index + 1}`;
  if (profile === 'wildlife') return `${pick(rng, WILDLIFE_NAMES)} ${index + 1}`;
  return `${pick(rng, BANDIT_NAMES)} ${index + 1}`;
}

function enemyTemplate(rng, mission, node, role, index) {
  const rank = mission.rank === 'C' ? 'C' : 'D';
  const profile = node.encounterProfile || 'bandits';
  const stats = roleStats(rank, role, profile);
  return {
    id: `ordinary-${node.encounterSeed}-${index}`,
    name: enemyName(rng, profile, index),
    role,
    affinity: profile === 'wildlife' ? null : pick(rng, AFFINITIES),
    stats,
    disciplines: disciplines(rank, role, profile),
    tool: profile === 'wildlife' ? 35 : rank === 'C' ? 65 : 52,
    hpMultiplier: profile === 'wildlife' ? 1.08 : 1,
    chakraMultiplier: profile === 'wildlife' ? 0.7 : 1,
    elite: false
  };
}

export function buildOrdinaryEncounterSpec(mission, node, preparation = 'none') {
  if (!mission || !node || node.type !== 'encounter') return null;
  const rng = rngFromSeed(`${mission.hidden?.proceduralRouteSeed || mission.id}|ordinary|${node.encounterSeed}`);
  const rank = mission.rank === 'C' ? 'C' : 'D';
  const profile = node.encounterProfile || 'bandits';
  const count = rank === 'C' ? (rng() < 0.45 ? 2 : 3) : (rng() < 0.58 ? 1 : 2);
  const roles = profileRoles(profile, count);
  const enemies = roles.map((role, index) => enemyTemplate(rng, mission, node, role, index));
  const title = profile === 'rogue-scouts'
    ? 'Hostile Scout Contact'
    : profile === 'wildlife'
      ? 'Territorial Wildlife'
      : 'Roadside Hostiles';
  return {
    id: `ordinary-${mission.id}-${node.id}`,
    missionId: mission.id,
    nodeId: node.id,
    title,
    subtitle: `${mission.rank}-rank · expected-threat encounter`,
    trueThreatRank: rank,
    enemyCount: count,
    enemies,
    preparation: preparation === 'prepared' ? 'defensive-formation' : 'none',
    powerGap: 'normal',
    dangerous: false,
    ordinary: true,
    initialLog: [profile === 'wildlife'
      ? 'The route erupts into motion as aggressive wildlife blocks the squad’s path.'
      : 'A rank-appropriate hostile group commits to the fight. This is dangerous field work, but it matches the mission’s expected threat band.']
  };
}

export function startOrdinaryEncounter(runInput, node, preparation = 'none') {
  const mission = runInput?.missions?.activeMission;
  if (!mission || !node) return { run: runInput, ok: false, reason: 'No ordinary encounter is available.' };
  const spec = buildOrdinaryEncounterSpec(mission, node, preparation);
  if (!spec) return { run: runInput, ok: false, reason: 'Unable to build encounter.' };
  const state = {
    id: `state-${spec.id}`,
    nodeId: node.id,
    status: 'combat',
    preparation,
    spec,
    result: null,
    combatReportId: null
  };
  return {
    ok: true,
    spec,
    run: {
      ...runInput,
      missions: {
        ...runInput.missions,
        activeMission: { ...mission, status: 'ordinary-combat', ordinaryEncounterState: state }
      }
    }
  };
}

export function tryAvoidOrdinaryEncounter(runInput, node, choice) {
  const mission = runInput?.missions?.activeMission;
  if (!mission || !node || !choice?.source) return { run: runInput, avoided: false };
  const field = mission.fieldState || {};
  const rng = rngFromSeed(`${mission.hidden?.proceduralRouteSeed || mission.id}|avoid|${node.id}|${choice.id}`);
  const capability = choice.requirement;
  const base = capability === 'infiltration' ? 72 : capability === 'deception' ? 68 : 55;
  const chance = clamp(base + Number(field.intel || 0) * 2 + Number(field.readiness || 0), 45, 92);
  const avoided = rng() * 100 < chance;
  return { run: runInput, avoided, chance: Math.round(chance) };
}

export function applyOrdinaryEncounterCombatResult(runInput, report) {
  const mission = runInput?.missions?.activeMission;
  const state = mission?.ordinaryEncounterState;
  if (!mission || !state || state.status !== 'combat' || !report?.completed) return runInput;
  if (report.missionEncounterId && state.spec?.id && report.missionEncounterId !== state.spec.id) return runInput;
  const victory = report.winner === 'ally';
  const historyEntry = {
    id: state.spec.id,
    nodeId: state.nodeId,
    title: state.spec.title,
    result: victory ? 'victory' : 'defeat',
    round: report.round,
    combatReportId: report.id
  };
  const previousHistory = mission.ordinaryEncounterHistory || [];
  const history = previousHistory.some(item => item.id === historyEntry.id)
    ? previousHistory
    : [...previousHistory, historyEntry];
  const nextMission = {
    ...mission,
    status: victory ? 'ordinary-cleared' : 'failed-combat',
    ordinaryEncounterHistory: history,
    ordinaryEncounterState: {
      ...state,
      status: victory ? 'victory' : 'defeat',
      result: victory ? 'victory' : 'defeat',
      combatReportId: report.id,
      round: report.round
    },
    fieldState: {
      ...mission.fieldState,
      readiness: Number(mission.fieldState?.readiness || 0) + (victory ? 1 : 0),
      log: [...(mission.fieldState?.log || []), victory ? 'The squad clears the expected-threat encounter and resumes the mission.' : 'The squad is defeated during a routine mission encounter.'].slice(-30)
    }
  };
  return { ...runInput, missions: { ...runInput.missions, activeMission: nextMission } };
}

export function continueAfterOrdinaryEncounter(runInput) {
  const mission = runInput?.missions?.activeMission;
  const state = mission?.ordinaryEncounterState;
  if (!mission || state?.status !== 'victory') return runInput;
  return {
    ...runInput,
    missions: {
      ...runInput.missions,
      activeMission: { ...mission, status: 'in-field', ordinaryEncounterState: null }
    }
  };
}
