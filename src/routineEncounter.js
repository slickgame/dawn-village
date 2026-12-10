import { rngFromSeed } from './generator.js';
import { hoshinoField } from './hoshinoField.js';
import { ROADBLOCK_ESCAPE_ARCHETYPE, isCourierExtractionArchetype } from './missionGeneration.js';
import { LANTERN_COURIER_ID, LANTERN_EXTRACTED, LANTERN_RUN_BATTLEFIELD_ID } from './lanternEscort.js';
import { REED_ISLET_BATTLEFIELD_ID, REED_ISLET_CAMPAIGN_RULES } from './chartedBattlefield.js';
import { ROADBLOCK_ESCAPE_LAYOUT, ROADBLOCK_ESCAPE_PREVIEW_RULES, ROADBLOCK_ESCAPE_TITLE } from './roadblockEscapePreviewRules.js';

const AFFINITIES = ['Fire', 'Water', 'Wind', 'Earth', 'Lightning'];
const ROUTINE_NAMES = {
  Scout: ['Roadside Lookout', 'Bandit Scout', 'Hired Watcher', 'Trail Runner'],
  Bruiser: ['Roadside Enforcer', 'Bandit Heavy', 'Armed Raider', 'Hired Muscle'],
  Trickster: ['Rogue Initiate', 'Bandit Tactician', 'Hired Shinobi', 'Roadside Schemer'],
  Leader: ['Bandit Leader']
};

const ARCHETYPE_CHANCE = {
  escort: 0.42,
  patrol: 0.38,
  delivery: 0.22,
  investigation: 0.36,
  rescue: 0.34,
  suppression: 1
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

function unique(list) {
  return [...new Set((list || []).filter(value => value != null))];
}

function roleStats(rank, role, veteran = false) {
  const base = rank === 'C' ? 59 : 49;
  const veteranBonus = veteran ? 5 : 0;
  const adjust = role === 'Leader'
    ? { Vitality: 8, Strength: 8, Agility: 5, Chakra: 6, Control: 7, Perception: 8, Resolve: 10 }
    : role === 'Scout'
      ? { Vitality: -4, Strength: -4, Agility: 8, Chakra: 0, Control: 2, Perception: 8, Resolve: -1 }
      : role === 'Bruiser'
        ? { Vitality: 8, Strength: 9, Agility: -5, Chakra: -5, Control: -3, Perception: -2, Resolve: 6 }
        : { Vitality: 0, Strength: -3, Agility: 3, Chakra: 7, Control: 8, Perception: 4, Resolve: 2 };
  return Object.fromEntries(Object.entries(adjust).map(([key, delta]) => [key, clamp(base + veteranBonus + delta, 34, role === 'Leader' ? 84 : 76)]));
}

function roleDisciplines(rank, role, veteran = false) {
  const base = (rank === 'C' ? 60 : 50) + (veteran ? 5 : 0);
  if (role === 'Leader') {
    return {
      Ninjutsu: clamp(base + 5, 35, 84),
      Taijutsu: clamp(base + 8, 35, 84),
      Genjutsu: clamp(base + 2, 30, 84)
    };
  }
  return {
    Ninjutsu: clamp(base + (role === 'Trickster' ? 7 : role === 'Scout' ? 2 : -8), 35, 78),
    Taijutsu: clamp(base + (role === 'Bruiser' ? 9 : role === 'Scout' ? 2 : -5), 35, 78),
    Genjutsu: clamp(base + (role === 'Trickster' ? 8 : -10), 30, 78)
  };
}

function enemyTemplate(rng, rank, role, index, veteran = false) {
  const leader = role === 'Leader';
  return {
    id: `routine-${role.toLowerCase()}-${index}`,
    name: pick(rng, ROUTINE_NAMES[role] || ROUTINE_NAMES.Scout),
    role,
    affinity: pick(rng, AFFINITIES),
    stats: roleStats(rank, role, veteran),
    disciplines: roleDisciplines(rank, role, veteran),
    tool: clamp((rank === 'C' ? 62 : 52) + (role === 'Scout' ? 8 : 0) + (leader ? 12 : 0) + (veteran ? 5 : 0), 38, leader ? 86 : 78),
    hpMultiplier: leader ? 1.22 : veteran ? 1.08 : 1,
    chakraMultiplier: leader ? 1.16 : veteran ? 1.08 : 1,
    elite: leader
  };
}

function buildPlan(mission) {
  const seed = `${mission?.hidden?.generationSeed || mission?.id || 'mission'}|m41a|routine-plan`;
  const rng = rngFromSeed(seed);
  const rank = mission?.rank === 'C' ? 'C' : 'D';
  const archetype = mission?.archetype || 'patrol';
  const baseChance = ARCHETYPE_CHANCE[archetype] ?? 0.32;
  const chance = clamp(baseChance + (rank === 'C' ? 0.14 : 0), 0, 1);
  const mandatory = archetype === 'suppression';
  const firstActive = mandatory || rng() < chance;
  const secondActive = firstActive && rank === 'C' && !mandatory && rng() < 0.18;
  const dangerIndex = mission?.hidden?.escalation?.active ? Number(mission.hidden.escalation.revealNodeIndex) : null;
  const candidates = unique([2, 3, 4].filter(index => index !== dangerIndex));

  const firstIndex = mandatory
    ? 4
    : candidates[Math.floor(rng() * candidates.length)] ?? 3;
  const remaining = candidates.filter(index => index !== firstIndex);
  const secondIndex = remaining[Math.floor(rng() * remaining.length)] ?? null;

  const rows = [];
  if (firstActive) rows.push({
    id: `routine-${mission.id}-1`,
    nodeIndex: firstIndex,
    mandatory,
    reason: mandatory ? 'mission-objective' : 'route-contact',
    seed: Math.floor(rng() * 1_000_000_000)
  });
  if (secondActive && secondIndex != null) rows.push({
    id: `routine-${mission.id}-2`,
    nodeIndex: secondIndex,
    mandatory: false,
    reason: 'secondary-contact',
    seed: Math.floor(rng() * 1_000_000_000)
  });

  return rows.sort((a, b) => a.nodeIndex - b.nodeIndex);
}

export function ensureRoutineEncounterState(runInput) {
  const mission = runInput?.missions?.activeMission;
  if (!mission) return runInput;
  if (mission.routineEncounters?.plan) return runInput;
  const nextMission = {
    ...mission,
    routineEncounters: {
      plan: buildPlan(mission),
      resolvedIds: [],
      history: [],
      active: null
    }
  };
  return { ...runInput, missions: { ...runInput.missions, activeMission: nextMission } };
}

function routineState(run) {
  return run?.missions?.activeMission?.routineEncounters || null;
}

function dangerBlocksRoutine(mission) {
  const status = mission?.encounterState?.status;
  return ['revealed', 'combat', 'victory', 'defeat'].includes(status);
}

function detectedEarly(mission) {
  const field = mission?.fieldState || {};
  return (field.warnings || []).length > 0 || Number(field.intel || 0) >= 4 || Number(field.readiness || 0) >= 4;
}

export function checkForRoutineEncounter(runInput) {
  const ensured = ensureRoutineEncounterState(runInput);
  const mission = ensured?.missions?.activeMission;
  const state = routineState(ensured);
  const field = mission?.fieldState;
  if (!mission || !state || !field || state.active || dangerBlocksRoutine(mission) || field.routeComplete) {
    return { run: ensured, triggered: false };
  }

  const currentIndex = Number(field.currentNodeIndex || 0);
  const resolved = new Set(state.resolvedIds || []);
  const planned = (state.plan || []).find(entry => !resolved.has(entry.id) && Number(entry.nodeIndex) <= currentIndex);
  if (!planned) return { run: ensured, triggered: false };

  const approach = field.nodes?.[currentIndex-1]?.outcome?.fieldTechnique;
  const prepared = approach?.encounterId === planned.id;
  const active = {
    ...planned,
    status: 'revealed',
    detectedEarly: detectedEarly(mission),
    preparation: null,
    result: null,
    ...(prepared ? {fieldTechnique:approach} : {})
  };
  const nextMission = {
    ...mission,
    status: 'routine-contact',
    routineEncounters: { ...state, active }
  };
  return {
    triggered: true,
    run: { ...ensured, missions: { ...ensured.missions, activeMission: nextMission } }
  };
}

function encounterRoles(rank, rng, leaderFight = false) {
  if (leaderFight) return ['Scout', 'Bruiser', 'Leader'];
  if (rank === 'C') {
    const third = rng() < 0.55 ? 'Trickster' : 'Bruiser';
    return ['Scout', 'Bruiser', third];
  }
  return rng() < 0.5 ? ['Scout', 'Bruiser'] : ['Scout', 'Trickster'];
}

export function buildRoutineEncounterSpec(mission, active, preparation = 'standard') {
  if (!mission || !active) return null;
  const rank = mission.rank === 'C' ? 'C' : 'D';
  const rng = rngFromSeed(`${active.seed || active.id}|m41a|routine-combat`);
  const approach = active.fieldTechnique;
  const openingDelays = approach?.delayPoints>0
    ? [{actorId:approach.delayTargetId,points:approach.delayPoints,text:'Looping Corridor slows the lookout’s arrival.'}]
    : approach?.exposure
      ? [{actorId:approach.casterId,points:5,text:'The lookout reacts to the caster’s exposed Chakra signature.'}]
      : [];
  if (isCourierExtractionArchetype(mission.archetype) && active.reason === mission.archetype
      && active.id === `${mission.id}:escort`) {
    // Existing accepted preview-v1 contracts kept the Lantern archetype and saved this marker.
    const roadblockEscape = mission.archetype === ROADBLOCK_ESCAPE_ARCHETYPE ||
      mission.roadblockEscapePreview === ROADBLOCK_ESCAPE_PREVIEW_RULES;
    const lookout = { ...enemyTemplate(rng, rank, 'Scout', 0), name: 'Roadblock Lookout', affinity: 'Wind' };
    const guard = { ...enemyTemplate(rng, rank, 'Trickster', 1), name: 'Roadblock Shinobi', affinity: 'Wind' };
    return {
      id: active.id, missionId: mission.id, kind: 'routine', title: roadblockEscape ? ROADBLOCK_ESCAPE_TITLE : 'Lantern Run',
      subtitle: 'Hoshino Crossing · escort the courier south',
      trueThreatRank: rank, dangerous: false, powerGap: 'baseline', preparation,
      enemyCount: 2, enemies: [lookout, guard], chartedMapId: LANTERN_RUN_BATTLEFIELD_ID,
      lanternEscort: { layout: roadblockEscape ? ROADBLOCK_ESCAPE_LAYOUT : 'extended', courierAt: {row:6,col:3}, exitAt: {row:14,col:1} },
      initialLog: ['A courier is stranded at the old Hoshino roadblock. Reach the courier, then escort them to the lantern.']
    };
  }
  if (active.reason === 'reed-footbridge') {
    const scout = enemyTemplate(rng, rank, 'Scout', 0);
    const bruiser = enemyTemplate(rng, rank, 'Bruiser', 1);
    if (preparation === 'prepared-ambush' && !openingDelays.some(delay => delay.actorId === scout.id)) {
      openingDelays.push({ actorId: scout.id, points: 8, text: 'Reconnaissance delays the lookout’s first move.' });
    }
    return {
      id: active.id, missionId: mission.id, kind: 'routine',
      title: 'Toll at the Footbridge', subtitle: 'Reed Crossing · two toll poachers',
      trueThreatRank: rank, dangerous: false, powerGap: 'baseline', preparation,
      enemyCount: 2, enemies: [{ ...scout, name: 'Reed Lookout' }, { ...bruiser, name: 'Toll Enforcer' }],
      chartedMapId: REED_ISLET_BATTLEFIELD_ID, reedIsletRules: REED_ISLET_CAMPAIGN_RULES,
      environment: { waterBands: [] },
      ...(openingDelays.length ? { openingDelays } : {}),
      initialLog: ['Two poachers block the footbridge with a toll rope. The squad moves to reopen the crossing.']
    };
  }
  if (active.reason === 'ferry-landing') {
    const surveyed = mission.reedChartStatus === 'surveyed';
    const scout = enemyTemplate(rng, rank, 'Scout', 0);
    const partner = enemyTemplate(rng, rank, surveyed ? 'Trickster' : 'Bruiser', 1);
    if (preparation === 'prepared-ambush' && !openingDelays.some(delay => delay.actorId === scout.id)) {
      openingDelays.push({ actorId: scout.id, points: 8, text: 'Advance warning delays the rope thief’s first move.' });
    }
    return {
      id: active.id, missionId: mission.id, kind: 'routine',
      title: 'Rope Thieves at the Landing', subtitle: `${mission.destination} · two rope thieves`,
      trueThreatRank: rank, dangerous: false, powerGap: 'baseline', preparation,
      enemyCount: 2, enemies: [{ ...scout, name: 'Rope Thief' }, { ...partner, name: surveyed ? 'Slipway Trickster' : 'Ridge Strongarm' }],
      environment: { waterBands: surveyed ? ['Mid'] : [] },
      ...(openingDelays.length ? { openingDelays } : {}),
      initialLog: ['Mina keeps the passengers behind the squad while two thieves hold the mooring ropes.']
    };
  }
  const chartedRoadblock = mission.id?.startsWith('lantern-road-patrol-') && mission.destination === 'Hoshino Crossing'
    && active.id === `${mission.id}:roadblock` && active.mandatory === true && active.reason === 'mission-objective'
    && active.nodeIndex === 4 && active.seed === 17902;
  const objectiveFight = active.mandatory || active.reason === 'mission-objective';
  const leaderFight = rank === 'C' && objectiveFight && mission?.archetype === 'suppression';
  const roles = encounterRoles(rank, rng, leaderFight);
  const enemies = roles.map((role, index) => enemyTemplate(rng, rank, role, index, leaderFight || (rank === 'C' && index === roles.length - 1)));
  return {
    id: active.id,
    missionId: mission.id,
    kind: 'routine',
    title: chartedRoadblock ? 'Hoshino Crossing Roadblock' : leaderFight ? 'Bandit Leader Confrontation' : objectiveFight ? 'Mission Opposition' : 'Routine Hostile Contact',
    ...(chartedRoadblock ? { chartedMapId: 'hoshino-crossing', ...hoshinoField } : {}),
    subtitle: leaderFight
      ? `${mission.rank}-rank suppression · a veteran bandit captain commands the final resistance`
      : `${mission.rank}-rank mission · opposition consistent with the posting`,
    trueThreatRank: rank,
    enemyCount: enemies.length,
    enemies,
    ...(openingDelays.length ? {openingDelays} : {}),
    preparation,
    powerGap: 'baseline',
    dangerous: false,
    initialLog: [leaderFight
      ? 'The squad reaches the heart of the bandit operation. A veteran captain steps forward with two hardened subordinates, turning the mission objective into an elite confrontation.'
      : objectiveFight
        ? 'The squad reaches armed opposition tied directly to the mission objective. This is the kind of fight the posting warned about.'
        : 'Armed opposition moves onto the route. The threat appears consistent with the mission briefing; this is a chance for the Genin to work under Jonin supervision.']
  };
}

export function beginRoutineEncounter(runInput, preparation = 'standard') {
  const ensured = ensureRoutineEncounterState(runInput);
  const mission = ensured?.missions?.activeMission;
  const state = routineState(ensured);
  const active = state?.active;
  if (!mission || !active || active.status !== 'revealed') {
    return { run: ensured, ok: false, reason: 'No routine encounter is waiting.' };
  }
  if (active.reason === 'reed-footbridge' && preparation === 'prepared-ambush' && !active.detectedEarly) {
    return { run: ensured, ok: false, reason: 'Survey the flood markers to prepare this opening.' };
  }
  if (active.reason === 'ferry-landing' && preparation === 'prepared-ambush' && !active.detectedEarly) {
    return { run: ensured, ok: false, reason: 'Detect the rope thieves to prepare this opening.' };
  }
  const spec = buildRoutineEncounterSpec(mission, active, preparation);
  const nextActive = { ...active, status: 'combat', preparation, spec };
  const nextMission = {
    ...mission,
    status: 'routine-combat',
    routineEncounters: { ...state, active: nextActive }
  };
  return { ok: true, spec, run: { ...ensured, missions: { ...ensured.missions, activeMission: nextMission } } };
}

export function avoidRoutineEncounter(runInput) {
  const ensured = ensureRoutineEncounterState(runInput);
  const mission = ensured?.missions?.activeMission;
  const state = routineState(ensured);
  const active = state?.active;
  if (!mission || !active || active.status !== 'revealed') return { run: ensured, ok: false, reason: 'No avoidable encounter is waiting.' };
  if (active.mandatory) return { run: ensured, ok: false, reason: 'This opposition is tied to the mission objective and cannot be bypassed.' };
  if (!active.detectedEarly) return { run: ensured, ok: false, reason: 'The squad did not detect the contact early enough to avoid it safely.' };

  const field = mission.fieldState || {};
  const historyEntry = { id: active.id, result: 'avoided', nodeIndex: active.nodeIndex, day: ensured.day || 1 };
  const nextMission = {
    ...mission,
    status: 'in-field',
    fieldState: {
      ...field,
      timeSpent: Number(field.timeSpent || 0) + 1,
      log: [...(field.log || []), 'Advance warning lets the Jonin route the squad around a routine hostile contact. The detour costs time but preserves combat resources.'].slice(-24)
    },
    routineEncounters: {
      ...state,
      resolvedIds: unique([...(state.resolvedIds || []), active.id]),
      history: [...(state.history || []), historyEntry].slice(-12),
      active: null
    }
  };
  return { ok: true, run: { ...ensured, missions: { ...ensured.missions, activeMission: nextMission } } };
}

export function applyRoutineEncounterCombatResult(runInput, report) {
  const mission = runInput?.missions?.activeMission;
  const state = mission?.routineEncounters;
  const active = state?.active;
  if (!mission || !state || !active || active.status !== 'combat' || !report?.completed) return runInput;
  if (report.missionEncounterKind !== 'routine' || report.missionEncounterId !== active.id) return runInput;

  const courierExtraction = isCourierExtractionArchetype(mission.archetype) && active.reason === mission.archetype;
  const exit = active.spec?.lanternEscort?.exitAt;
  const receipt = courierExtraction && exit && report.outcomeReason === LANTERN_EXTRACTED && report.endingState?.fieldReceipts?.find(entry =>
    entry.kind === 'courier-extraction' && entry.objectId === LANTERN_COURIER_ID && entry.tile === `${exit.row},${exit.col}`
      && report.endingState.allies?.some(actor => actor.id === entry.actorId));
  // Defeating every foe cannot substitute for an extraction receipt.
  if (courierExtraction && report.winner === 'ally' && !receipt) return runInput;
  const victory = report.winner === 'ally';
  const extracted = victory && !!receipt;
  const extraction = extracted ? {
    actorId: receipt.actorId,
    actorName: report.endingState.allies?.find(actor => actor.id === receipt.actorId)?.name || 'The squad',
    tile: receipt.tile
  } : null;
  const nextActive = {
    ...active,
    status: victory ? 'victory' : 'defeat',
    result: victory ? 'victory' : 'defeat',
    combatReportId: report.id,
    round: report.round,
    ...(courierExtraction ? { outcomeReason: extracted ? LANTERN_EXTRACTED : 'courier-not-extracted' } : {}),
    ...(extraction ? { extraction } : {})
  };
  const nextMission = {
    ...mission,
    status: victory ? 'routine-cleared' : 'failed-combat',
    ...(courierExtraction ? { objectiveState: {
      ...mission.objectiveState, archetype: mission.archetype, title: 'Evacuate the Courier',
      primaryLabel: 'Courier', secondaryLabel: 'Carrier', resolved: true,
      result: extracted ? 'Secure' : 'Failed', quality: extracted ? 80 : 0,
      choiceLabel: extracted ? 'Courier extracted' : 'Courier not extracted',
      narrative: extracted ? receipt.message : 'The squad did not get the courier to the lantern exit.',
      extraction
    } } : {}),
    fieldState: {
      ...mission.fieldState,
      readiness: Number(mission.fieldState?.readiness || 0) + (victory ? 1 : 0),
      log: [...(mission.fieldState?.log || []), courierExtraction
        ? extracted ? receipt.message : 'The squad could not extract the courier.' : victory
        ? 'The squad clears the expected hostile contact and regroups.'
        : 'The squad is overwhelmed by opposition that was within the mission’s expected threat range.'].slice(-24)
    },
    routineEncounters: { ...state, active: nextActive }
  };
  return { ...runInput, missions: { ...runInput.missions, activeMission: nextMission } };
}

export function continueAfterRoutineEncounter(runInput) {
  const mission = runInput?.missions?.activeMission;
  const state = mission?.routineEncounters;
  const active = state?.active;
  if (!mission || !state || !active || active.status !== 'victory') return runInput;
  const historyEntry = {
    id: active.id,
    result: 'victory',
    nodeIndex: active.nodeIndex,
    round: active.round || null,
    combatReportId: active.combatReportId || null,
    day: runInput.day || 1,
    ...(active.outcomeReason ? {outcomeReason:active.outcomeReason} : {}),
    ...(active.extraction ? {extraction:active.extraction} : {})
  };
  const nextMission = {
    ...mission,
    status: 'in-field',
    routineEncounters: {
      ...state,
      resolvedIds: unique([...(state.resolvedIds || []), active.id]),
      history: [...(state.history || []), historyEntry].slice(-12),
      active: null
    }
  };
  return { ...runInput, missions: { ...runInput.missions, activeMission: nextMission } };
}

export function routineEncounterSummary(mission) {
  const state = mission?.routineEncounters;
  return {
    planned: state?.plan?.length || 0,
    victories: (state?.history || []).filter(entry => entry.result === 'victory').length,
    avoided: (state?.history || []).filter(entry => entry.result === 'avoided').length,
    active: state?.active || null
  };
}

