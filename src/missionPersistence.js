import {installArsenalScrolls} from './arsenalScrolls.js';
import {installReadyWeapons} from './readyWeapons.js';
import {installSealedInventory} from './sealedInventory.js';
import {settleMissionRewards} from './missionRewards.js';
import {recoveredSupplies} from './missionConsequences.js';
import { missionTravelLoot } from './missionTravelItinerary.js';
import {createCombatItemInventory} from './fieldInventory.js';
import { createCombat } from './combatFixes.js';
import { FERRY_ESCORT_ARCHETYPE, LANTERN_RUN_ARCHETYPE, REED_CROSSING_ARCHETYPE, ROADBLOCK_ESCAPE_ARCHETYPE, isCourierExtractionArchetype } from './missionGeneration.js';
import { combineMedicalEvidence } from './campaignInjuries.js';
import { campaignFighterUnavailable } from './hospitalCare.js';
import { missionIncludesShinobi } from './missionDeployment.js';
import { mergeMissionAttributeEvidence } from './missionAttributeEvidence.js';
import { ROADBLOCK_NO_CONSUMABLES, roadblockHasNoConsumablesObjective } from './roadblockEscapePreviewRules.js';
import {
  ensureMissionObjectiveState,
  objectiveSummary,
  relationshipHookSummary
} from './missionObjectives.js';
import {
  beginSummonEncounter,
  createSummonMissionState,
  endSummonEncounter,
  knownSummonIds,
  normalizeSummonMissionState
} from './summoning.js';

const MAX_MISSION_HISTORY = 30;
const REP_BY_RANK = { D: 1, C: 2, B: 4, A: 7, S: 12 };

function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
function copySupplies(value) { return Object.fromEntries(Object.entries(value || {}).map(([key, amount]) => [key, Number(amount || 0)])); }

function missionSummonResources(run, existing = null) {
  const ids = missionIncludesShinobi(run, 'player-jonin') ? knownSummonIds(run) : [];
  if (!ids.length && !existing) return null;
  return normalizeSummonMissionState(existing || createSummonMissionState(ids), ids);
}

function resourceFromActor(actor) {
  return {
    hp: Math.max(0, Number(actor.hp || 0)), maxHp: Math.max(1, Number(actor.maxHp || 1)),
    hpRatio: clamp(Number(actor.hp || 0) / Math.max(1, Number(actor.maxHp || 1)), 0, 1),
    chakra: Math.max(0, Number(actor.chakra || 0)), maxChakra: Math.max(1, Number(actor.maxChakra || 1)),
    chakraRatio: clamp(Number(actor.chakra || 0) / Math.max(1, Number(actor.maxChakra || 1)), 0, 1),
    ...(actor.puppetState?{puppetState:{itemId:actor.puppetState.itemId,integrity:actor.puppetState.integrity,maxIntegrity:50,broken:actor.puppetState.broken}}:{}),
    ...(actor.chakraReserve?{chakraReserve:{...actor.chakraReserve}}:{}),
    ...(actor.arsenalScroll?{arsenalScroll:structuredClone(actor.arsenalScroll)}:{}),
    ...(actor.weaponState?{weaponState:structuredClone(actor.weaponState)}:{}),
    supplies: copySupplies(actor.supplies)
  };
}

function makeInitialResources(run) {
  const battle = createCombat(run);
  const allies = battle.combatants.filter(actor => actor.side === 'ally');
  const inventory = { ...(battle.inventory || {}) };
  const summons = missionSummonResources(run);
  return {
    allies: Object.fromEntries(allies.map(actor => [actor.id, resourceFromActor(actor)])),
    inventory, departureInventory: { ...inventory }, encountersCompleted: 0,
    initializedDay: run.day || 1, lastCombatReportId: null,
    ...(summons ? { summons } : {})
  };
}

export function initializeMissionResources(runInput) {
  const withObjective = ensureMissionObjectiveState(runInput);
  const mission = withObjective?.missions?.activeMission;
  if (!mission) return withObjective;
  if (mission.resources) {
    const summons = missionSummonResources(withObjective, mission.resources.summons);
    if (!summons) return withObjective;
    return {
      ...withObjective,
      missions: {
        ...withObjective.missions,
        activeMission: { ...mission, resources: { ...mission.resources, summons } }
      }
    };
  }
  return { ...withObjective, missions: { ...withObjective.missions, activeMission: { ...mission, resources: makeInitialResources(withObjective) } } };
}

function resourceFraction(amount, maximum, ratio) {
  const fraction = Number.isFinite(amount) && Number.isFinite(maximum) && maximum > 0
    ? amount / maximum : ratio == null ? null : Number(ratio);
  return Number.isFinite(fraction) ? clamp(fraction, 0, 1) : null;
}

function carriedResource(amount, ratio, maximum, openingMaximum = null) {
  if (Number.isFinite(amount) && !(Number.isFinite(openingMaximum) && openingMaximum > 0)) {
    return clamp(amount, 0, maximum);
  }
  return clamp(Math.round(maximum * (resourceFraction(amount, openingMaximum, ratio) ?? 1)), 0, maximum);
}

export function applyMissionResourcesToBattle(run, battleInput) {
  const resources = run?.missions?.activeMission?.resources;
  if (!resources || !battleInput || battleInput.storageAccess) return battleInput;
  const combatants = battleInput.combatants.map(actor => {
    if (actor.side !== 'ally') return actor;
    const saved = resources.allies?.[actor.id];
    if (!saved) return actor;
    // The Jōnin's opening combat profile can have a different maximum from the route roster.
    const scaleOpening = actor.kind === 'jonin' && !(resources.encountersCompleted > 0 || resources.lastCombatReportId);
    const reserve = saved.chakraReserve;
    const maxChakra = reserve && Number.isFinite(saved.maxChakra) ? saved.maxChakra : actor.maxChakra;
    return {
      ...actor,
      hp: carriedResource(saved.hp, saved.hpRatio, actor.maxHp, scaleOpening ? saved.maxHp : null),
      chakra: carriedResource(saved.chakra, saved.chakraRatio, maxChakra, scaleOpening && !reserve ? saved.maxChakra : null),
      ...(reserve ? { chakraReserve: { ...reserve }, maxChakra } : {}),
      supplies: Object.keys(saved.supplies || {}).length ? copySupplies(saved.supplies) : actor.supplies,
      ...(saved.puppetState?{puppetState:{...saved.puppetState,deployed:false,controlLost:false}}:{}),
      reservedChakra: 0
    };
  });
  const mission=run.missions.activeMission,field=mission.herb||mission.cat;
  const prepared = installSealedInventory({ ...battleInput, combatants, inventory: { ...(resources.inventory || battleInput.inventory || {}) } },resources.sealedPacks?{...field,sealedPacks:resources.sealedPacks,...(resources.carriedPacks?{carriedPacks:resources.carriedPacks}:{})}:field);
  const next=installArsenalScrolls(installReadyWeapons(prepared,field,resources),field,resources);
  const summonResources = missionSummonResources(run, resources.summons);
  return summonResources
    ? { ...next, summonState: beginSummonEncounter(summonResources, knownSummonIds(run)) }
    : next;
}

export function updateMissionResourcesFromCombatReport(runInput, report) {
  const mission = runInput?.missions?.activeMission;
  const ending = report?.endingState;
  if (!mission?.resources || !ending || (report.missionId && report.missionId !== mission.id)) return runInput;
  const reportIds = new Set([...(mission.resources.combatReportIds || []), mission.resources.lastCombatReportId].filter(Boolean));
  if (reportIds.has(report.id) || mission.resources.lastCombatReportId === report.id) return runInput;
  if (report.id) reportIds.add(report.id);
  const allies = { ...mission.resources.allies };
  for (const actor of ending.allies || []) {
    if (['summon','puppet'].includes(actor.kind)) continue;
    const evidence = combineMedicalEvidence(allies[actor.id]?.medicalEvidence, actor.medicalEvidence);
    allies[actor.id] = { ...resourceFromActor(actor), ...(evidence ? { medicalEvidence: evidence } : {}) };
  }
  let attributeEvidence = mission.resources.attributeEvidence;
  const matchesEncounter = [mission.encounterState, mission.routineEncounters?.active].some(encounter =>
    encounter?.status === 'combat' && encounter.spec?.id === report.missionEncounterId
  );
  if (report.completed && report.id && report.missionId === mission.id && report.missionEncounterId && matchesEncounter) {
    for (const actor of ending.allies || []) {
      if (actor.kind !== 'genin' || !Object.hasOwn(mission.resources.allies || {}, actor.id) ||
          !Object.hasOwn(report.attributeEvidence || {}, actor.id)) continue;
      attributeEvidence = mergeMissionAttributeEvidence(attributeEvidence, { [actor.id]: report.attributeEvidence[actor.id] });
    }
  }
  // Currency and key changes settle once per encounter. Ordinary supplies
  // already travel through ending.inventory and the fighter's ammo snapshot.
  let fieldRecoveries = mission.resources.fieldRecoveries;
  let campaign = runInput;
  let fieldState = mission.fieldState;
  if (matchesEncounter && report.completed && report.missionId === mission.id && report.id &&
      ending.fieldReceipts?.length && !Object.hasOwn(fieldRecoveries || {}, report.missionEncounterId)) {
    const receipts = structuredClone(ending.fieldReceipts);
    fieldRecoveries = {...fieldRecoveries, [report.missionEncounterId]:receipts};
    const keys = {...runInput.fieldInventory?.keys};
    let ryo = Number(runInput.ryo || 0);
    for (const receipt of receipts) {
      ryo += receipt.ryo || 0;
      if (receipt.discovery && fieldState) {
        fieldState = {...fieldState, discoveries:{...fieldState.discoveries, [receipt.discovery]:true}};
      }
      if (receipt.tier) keys[receipt.tier] = Math.max(0, (keys[receipt.tier] || 0) + receipt.keyDelta);
    }
    campaign = {...runInput, ryo, fieldInventory:{...runInput.fieldInventory, keys}};
  }
  const summons = ending.summons ? endSummonEncounter(ending.summons) : mission.resources.summons;
  const trackedConsumables = matchesEncounter && report.completed && report.id &&
    report.missionId === mission.id && roadblockHasNoConsumablesObjective(mission) &&
    Number.isSafeInteger(report.consumablesUsed) && report.consumablesUsed >= 0 &&
    !mission.resources.consumableUseEncounterIds?.includes(report.missionEncounterId);
  const resources = {
    ...mission.resources, allies,...(ending.carriedPacks?{carriedPacks:structuredClone(ending.carriedPacks)}:{}), inventory: { ...(ending.inventory || mission.resources.inventory || {}) },...(ending.sealedPacks?{sealedPacks:structuredClone(ending.sealedPacks)}:{}),
    encountersCompleted: Number(mission.resources.encountersCompleted || 0) + 1, lastCombatReportId: report.id,
    combatReportIds: [...reportIds],
    ...(trackedConsumables ? {
      consumablesUsed: Number(mission.resources.consumablesUsed || 0) + report.consumablesUsed,
      consumableUseEncounterIds: [...new Set([...(mission.resources.consumableUseEncounterIds || []), report.missionEncounterId])]
    } : {}),
    ...(fieldRecoveries ? {fieldRecoveries} : {}),
    ...(attributeEvidence ? { attributeEvidence } : {}),
    ...(summons ? { summons } : {})
  };
  return { ...campaign, missions: { ...campaign.missions, activeMission: { ...mission, ...(fieldState ? {fieldState} : {}), resources } } };
}

export function missionResourceRows(run) {
  const resources = run?.missions?.activeMission?.resources;
  if (!resources) return [];
  const names = new Map([['player-jonin', 'Player Jonin'], ...(run.squad || []).map(student => [student.id, student.name])]);
  return Object.entries(resources.allies || {}).map(([id, entry]) => {
    const hpFraction = resourceFraction(entry.hp, entry.maxHp, entry.hpRatio) ?? 0;
    const chakraFraction = resourceFraction(entry.chakra, entry.maxChakra, entry.chakraRatio) ?? 0;
    return {
      id, name: names.get(id) || id,
      hp: Math.round(entry.hp ?? entry.maxHp * hpFraction),
      maxHp: Math.round(entry.maxHp), hpPercent: Math.round(hpFraction * 100),
      chakra: Math.round(entry.chakra ?? entry.maxChakra * chakraFraction),
      maxChakra: Math.round(entry.maxChakra), chakraPercent: Math.round(chakraFraction * 100),
      supplies: copySupplies(entry.supplies),
      ...(entry.medicalEvidence ? { medicalEvidence: entry.medicalEvidence } : {})
    };
  });
}

function missionOutcome(mission) {
  const encounterStatus = mission?.encounterState?.status;
  if (encounterStatus === 'withdrawn' || mission?.status === 'retreated') return 'Retreated';
  if (encounterStatus === 'defeat' || mission?.status === 'failed-combat') return 'Failed';
  if (mission?.fieldState?.routeComplete) {
    if (mission.objectiveState && !mission.objectiveState.resolved) return 'Incomplete';
    if (mission.objectiveState?.result === 'Failed') return 'Failed';
    return 'Success';
  }
  return 'Incomplete';
}

function routeContributions(mission) {
  const contributions = (mission?.fieldState?.nodes || []).filter(node => node.resolved && node.outcome?.source).map(node => ({
    node: node.scenario?.title || node.label, actorId: node.outcome.source.actorId, actorName: node.outcome.source.actorName,
    source: node.outcome.source.source, capability: node.outcome.requirement,
    intel: Number(node.outcome.intel || 0), readiness: Number(node.outcome.readiness || 0)
  }));
  const escort = isCourierExtractionArchetype(mission?.archetype) && mission.objectiveState?.extraction;
  if (escort) contributions.push({ node: 'Hoshino Crossing', actorId: escort.actorId, actorName: escort.actorName,
    source: 'Brought the courier to the lantern', capability: null, intel: 0, readiness: 0 });
  return contributions;
}

export function elapsedDays(mission) {
  const base = Math.max(1, Number(mission?.distanceDays || 1));
  const fieldTime = Math.max(0, Number(mission?.fieldState?.timeSpent || 0));
  const progress = Math.max(1, Number(mission?.fieldState?.currentNodeIndex || 0) + 1);
  const routeComplete = !!mission?.fieldState?.routeComplete;
  const travel = routeComplete ? base : Math.max(1, Math.ceil(base * Math.min(1, progress / Math.max(1, mission?.fieldState?.nodes?.length || 6))));
  return Math.max(1, travel + Math.floor(fieldTime / 3));
}

function resourceConditionRows(run) {
  return missionResourceRows(run).map(row => ({ ...row, condition: row.hpPercent <= 0 ? 'Knocked out' : row.hpPercent < 25 ? 'Severely battered' : row.hpPercent < 55 ? 'Injured / exhausted' : row.hpPercent < 80 ? 'Worn down' : 'Stable' }));
}

function injuryNotes(rows) {
  return rows.filter(row => row.hpPercent < 55 && !row.medicalEvidence?.injury).map(row => ({
    actorId: row.id, actorName: row.name, condition: row.condition,
    note: row.hpPercent <= 0 ? 'Returned unconscious.' : 'Returned in poor condition.'
  }));
}

function objectiveAdjustmentFor(mission, base) {
  const result = mission?.objectiveState?.result;
  if (result === 'Excellent') return Math.round(base * 0.15 / 25) * 25;
  if (result === 'Compromised') return -Math.round(base * 0.2 / 25) * 25;
  return 0;
}

function rewardFor(mission, outcome) {
  if (outcome !== 'Success') return { base: 0, objectiveAdjustment: 0, dangerBonus: 0, total: 0 };
  const base = Number(mission.reward || 0);
  const objectiveAdjustment = objectiveAdjustmentFor(mission, base);
  const dangerVictory = ['victory', 'cleared'].includes(mission?.encounterState?.status) || mission?.encounterState?.result === 'victory';
  const dangerBonus = dangerVictory ? Math.round(base * 0.3 / 25) * 25 : 0;
  return { base, objectiveAdjustment, dangerBonus, total: Math.max(0, base + objectiveAdjustment + dangerBonus) };
}

function reputationFor(mission, outcome) {
  const base = REP_BY_RANK[mission?.rank] || 1;
  if (outcome === 'Success') {
    const objectiveDelta = mission?.objectiveState?.result === 'Excellent' ? 1 : mission?.objectiveState?.result === 'Compromised' ? -1 : 0;
    const dangerDelta = mission?.encounterState?.result === 'victory' || mission?.encounterState?.status === 'cleared' ? 1 : 0;
    return Math.max(0, base + objectiveDelta + dangerDelta);
  }
  if (outcome === 'Retreated' && mission?.hidden?.escalation?.active) return 0;
  if (outcome === 'Retreated' || outcome === 'Failed') return -1;
  return 0;
}

function routineContactSummary(mission) {
  const history = [...(mission?.routineEncounters?.history || [])];
  const active = mission?.routineEncounters?.active;
  const rows = active?.result && !history.some(entry => entry.id === active.id)
    ? [...history, { id: active.id, result: active.result, nodeIndex: active.nodeIndex, round: active.round || null,
      ...(active.outcomeReason ? {outcomeReason:active.outcomeReason} : {}) }]
    : history;
  return {
    totalResolved: rows.length,
    victories: rows.filter(entry => entry.result === 'victory').length,
    avoided: rows.filter(entry => entry.result === 'avoided').length,
    defeats: rows.filter(entry => entry.result === 'defeat').length,
    entries: rows.map(entry => ({ ...entry }))
  };
}

function additionalObjectiveResults(mission, outcome) {
  if (!roadblockHasNoConsumablesObjective(mission)) return {};
  const used = Number(mission.resources?.consumablesUsed || 0);
  const verified = mission.resources?.consumableUseEncounterIds?.includes(`${mission.id}:escort`);
  const status = outcome === 'Incomplete' ? 'pending'
    : outcome === 'Success' && verified && used === 0 ? 'earned' : 'missed';
  const reason = status !== 'missed' ? null
    : outcome !== 'Success' ? 'mission-not-completed'
    : used > 0 ? 'consumables-used' : 'usage-not-verified';
  return { additionalObjectives: [{
    ...ROADBLOCK_NO_CONSUMABLES, status,
    ...(reason ? { reason } : {})
  }] };
}

export function buildMissionReport(run) {
  const mission = run?.missions?.activeMission;
  if (!mission) return run?.lastMissionReport || null;
  const outcome = missionOutcome(mission);
  const contributions = routeContributions(mission);
  const conditions = resourceConditionRows(run);
  const rewards = rewardFor(mission, outcome);
  const elapsed = elapsedDays(mission);
  const travelLoot = missionTravelLoot(mission);
  const dangerous = !!mission?.encounterState || !!mission?.hidden?.escalation?.active;
  return {
    id: `report-${mission.id}`, missionId: mission.id, title: mission.title, postedRank: mission.rank,
    archetype: mission.archetypeLabel, objective: mission.objective, outcome,
    objectiveResult: objectiveSummary(mission),
    ...additionalObjectiveResults(mission, outcome),
    relationshipHooks: relationshipHookSummary(mission),
    acceptedDay: mission.acceptedDay, completedDay: Number(run.day || 1) + elapsed, elapsedDays: elapsed,
    reward: rewards, reputationChange: reputationFor(mission, outcome), dangerous,
    dangerResult: mission?.encounterState?.result || null,
    routineContacts: routineContactSummary(mission),
    intel: Number(mission?.fieldState?.intel || 0), readiness: Number(mission?.fieldState?.readiness || 0),
    warnings: [...(mission?.fieldState?.warnings || [])], contributions, resources: conditions,
    injuryNotes: injuryNotes(conditions), encountersCompleted: Number(mission?.resources?.encountersCompleted || 0),
    recoveredItems: recoveredSupplies(mission), discoveries: {...mission.fieldState?.discoveries},
    ...(travelLoot.length ? { loot:travelLoot } : {}),
    ...(mission.resources?.fieldRecoveries ? {fieldRecoveries:mission.resources.fieldRecoveries} : {}),
    ...(mission.resources?.attributeEvidence ? { attributeEvidence: mission.resources.attributeEvidence } : {}),
    finalized: false, acknowledged: false
  };
}

function prettyCapability(tag) { return String(tag || 'Field').split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '); }

function applyFieldEvidence(studentInput, contributions) {
  let student = studentInput;
  for (const entry of contributions.filter(item => item.actorId === student.id && item.capability)) {
    const key = `field:${entry.capability}`;
    const previousEvidence = Number(student.development?.fieldEvidence?.[entry.capability] || 0);
    const evidence = previousEvidence + 1;
    const old = student.development?.discoveries?.[key];
    const status = evidence >= 3 ? 'Confirmed' : 'Suspected';
    student = {
      ...student,
      development: {
        ...student.development,
        fieldEvidence: { ...(student.development?.fieldEvidence || {}), [entry.capability]: evidence },
        discoveries: { ...(student.development?.discoveries || {}), [key]: { label: `${prettyCapability(entry.capability)} Field Application`, status: old?.status === 'Confirmed' ? 'Confirmed' : status, read: 'Capable' } }
      }
    };
  }
  return student;
}

function missionRecord(record, outcome, dangerous, utilityCount) {
  const current = { missions: 0, successes: 0, retreats: 0, failures: 0, dangerousMissions: 0, utilityContributions: 0, ...(record || {}) };
  return {
    missions: current.missions + 1, successes: current.successes + (outcome === 'Success' ? 1 : 0),
    retreats: current.retreats + (outcome === 'Retreated' ? 1 : 0), failures: current.failures + (outcome === 'Failed' ? 1 : 0),
    dangerousMissions: current.dangerousMissions + (dangerous ? 1 : 0), utilityContributions: current.utilityContributions + utilityCount
  };
}

function fileReturnedInventory(run, resources) {
  const village = createCombatItemInventory(run);
  const returned = resources?.inventory;
  const departure = resources?.departureInventory;
  if (!departure) return { ...village, ...returned };
  // Apply field changes to the current stock so village rewards claimed during the route stay credited.
  for (const [id, count] of Object.entries(returned || {})) {
    village[id] = Math.max(0, (village[id] || 0) + count - (departure[id] || 0));
  }
  return village;
}

function finalizeMissionBase(runInput) {
  const mission = runInput?.missions?.activeMission;
  if (!mission) return { run: runInput, ok: false, reason: 'No active mission.' };
  const report = buildMissionReport(runInput);
  if (!report || report.outcome === 'Incomplete') return { run: runInput, ok: false, reason: 'The mission has not reached a terminal outcome.' };

  const contributionCounts = Object.fromEntries((runInput.squad || []).map(student => [student.id, report.contributions.filter(entry => entry.actorId === student.id).length]));
  const conditionMap = new Map(report.resources.map(row => [row.id, row]));
  const squad = (runInput.squad || []).map(student => {
    const condition = conditionMap.get(student.id);
    if (!missionIncludesShinobi(runInput, student.id) || (!condition && campaignFighterUnavailable(student))) return student;
    const fatigueGain = 5 + report.elapsedDays + (report.dangerous ? 4 : 0) + (condition?.hpPercent <= 0 ? 8 : condition?.hpPercent < 40 ? 4 : 0);
    const relationshipSeeds = report.relationshipHooks.filter(hook => hook.fromId === student.id || hook.towardId === student.id);
    let next = {
      ...student,
      development: {
        ...student.development,
        fatigue: clamp(Number(student.development?.fatigue || 0) + fatigueGain, 0, 100),
        missionRecord: missionRecord(student.development?.missionRecord, report.outcome, report.dangerous, contributionCounts[student.id] || 0),
        relationshipSeeds: [...(student.development?.relationshipSeeds || []), ...relationshipSeeds].slice(-30),
        history: [...(student.development?.history || []), {
          type: 'Mission', day: report.completedDay, mission: report.title, outcome: report.outcome,
          objectiveResult: report.objectiveResult?.result || null,
          objectiveQuality: report.objectiveResult?.quality || 0,
          utilityContributions: contributionCounts[student.id] || 0,
          condition: condition?.condition || 'Stable', routineCombats: report.routineContacts?.victories || 0,
          relationshipHooks: relationshipSeeds.length
        }].slice(-20)
      }
    };
    next = applyFieldEvidence(next, report.contributions);
    return next;
  });

  const joninUtility = report.contributions.filter(entry => entry.actorId === 'player-jonin').length;
  const joninUnavailable = !missionIncludesShinobi(runInput, 'player-jonin') ||
    (campaignFighterUnavailable(runInput.jonin) && !conditionMap.has('player-jonin'));
  const finalizedReport = { ...report, finalized: true };
  const previousTotals = runInput.missionTotals || {};
  const mapStatus = mission.archetype === REED_CROSSING_ARCHETYPE && report.outcome === 'Success'
    ? mission.objectiveState?.mapStatus : null;
  const ferryEscortRecord = mission.archetype === FERRY_ESCORT_ARCHETYPE && report.outcome === 'Success'
    ? { status: 'escorted', through: mission.reedChartStatus, filedDay: report.completedDay } : null;
  const extractionRecord = isCourierExtractionArchetype(mission.archetype) && report.outcome === 'Success' && mission.objectiveState?.extraction
    ? { status: 'extracted', filedDay: report.completedDay, ...mission.objectiveState.extraction } : null;
  const missions = {
    ...runInput.missions,
    activeMission: null,
    history: [...(runInput.missions?.history || []), finalizedReport].slice(-MAX_MISSION_HISTORY),
    ...(mapStatus ? { reedCrossingMap: { status: mapStatus, filedDay: report.completedDay } } : {}),
    ...(ferryEscortRecord ? { ferryEscortRecord } : {}),
    ...(report.outcome === 'Success' && mission.id?.startsWith('lantern-road-patrol-') ? { lanternRoadPatrolCleared: true } : {}),
    ...(extractionRecord && mission.archetype === LANTERN_RUN_ARCHETYPE ? { lanternRunRecord: extractionRecord } : {}),
    ...(extractionRecord && mission.archetype === ROADBLOCK_ESCAPE_ARCHETYPE ? { roadblockEscapeRecord: extractionRecord } : {})
  };
  const teamworkGain = report.outcome === 'Success'
    ? (report.dangerous ? 2 : 1) + (report.objectiveResult?.result === 'Excellent' ? 1 : 0)
    : 0;
  const run = {
    ...runInput,
    day: Number(runInput.day || 1) + report.elapsedDays,
    ryo: Number(runInput.ryo || 0) + report.reward.total,
    fieldInventory: { ...runInput.fieldInventory, items: fileReturnedInventory(runInput, mission.resources) },
    reputation: Number(runInput.reputation || 0) + report.reputationChange,
    teamwork: Number(runInput.teamwork || 0) + teamworkGain,
    jonin: joninUnavailable ? runInput.jonin
      : { ...runInput.jonin, missionRecord: missionRecord(runInput.jonin?.missionRecord, report.outcome, report.dangerous, joninUtility) },
    squad,
    missions,
    lastMissionReport: finalizedReport,
    missionTotals: {
      completed: Number(previousTotals.completed || 0) + 1,
      successes: Number(previousTotals.successes || 0) + (report.outcome === 'Success' ? 1 : 0),
      retreats: Number(previousTotals.retreats || 0) + (report.outcome === 'Retreated' ? 1 : 0),
      failures: Number(previousTotals.failures || 0) + (report.outcome === 'Failed' ? 1 : 0),
      dangerous: Number(previousTotals.dangerous || 0) + (report.dangerous ? 1 : 0),
      routineCombats: Number(previousTotals.routineCombats || 0) + Number(report.routineContacts?.victories || 0),
      routineAvoided: Number(previousTotals.routineAvoided || 0) + Number(report.routineContacts?.avoided || 0),
      objectivesExcellent: Number(previousTotals.objectivesExcellent || 0) + (report.objectiveResult?.result === 'Excellent' ? 1 : 0),
      objectivesCompromised: Number(previousTotals.objectivesCompromised || 0) + (report.objectiveResult?.result === 'Compromised' ? 1 : 0)
    }
  };
  return { run, ok: true, report: finalizedReport };
}

export function acknowledgeMissionReport(runInput) {
  if (!runInput?.lastMissionReport) return runInput;
  return { ...runInput, lastMissionReport: { ...runInput.lastMissionReport, acknowledged: true } };
}


export function finalizeMission(...args){const result=finalizeMissionBase(...args);if(!result.ok)return result;const run=settleMissionRewards(result.run);return {...result,run,...(result.report?{report:run.lastMissionReport}:{})};}

