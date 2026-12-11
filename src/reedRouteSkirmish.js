import { REED_SURVEY_BANK_BATTLEFIELD_ID } from './chartedBattlefield.js';

export const REED_ROUTE_SKIRMISH_REASON = 'reed-route-skirmish';
export const REED_ROUTE_SKIRMISH_TITLE = 'Poachers at the Survey Marker';

const activeMission = run => run?.missions?.activeMission;
const bad = (run, reason) => ({ ok:false, run, reason });
const asCampaign = (run, mission) => ({ ...run, missions:{...run.missions, activeMission:mission} });

export function isReedSkirmishEnabled(run) {
  const mission = activeMission(run);
  return ['fresh', 'injured'].includes(run?.reedSkirmishPlaytest) &&
    mission?.archetype === 'reed-survey' && mission.rank === 'D' && !!mission.fieldState;
}

export function reedRouteSkirmishUnavailable(run) {
  const mission = activeMission(run);
  if (!isReedSkirmishEnabled(run)) return 'This skirmish is only available in the Reed Crossing playtest.';
  if (mission.fieldState.currentNodeIndex !== 1 || mission.fieldState.routeComplete ||
      mission.routineEncounters?.active || ['combat','victory','defeat','revealed','withdrawn'].includes(mission.encounterState?.status)) {
    return 'The squad is no longer at this fork.';
  }
  if (!Object.values(mission.resources?.allies || {}).some(actor => actor.hp > 0)) {
    return 'At least one conscious shinobi is required.';
  }
  return null;
}

export function visitReedRouteSkirmish(run, option, stop) {
  const reason = reedRouteSkirmishUnavailable(run);
  if (reason) return bad(run, reason);

  const mission = activeMission(run);
  const travel = mission.travelItinerary;
  const node = travel?.nodes?.find(row => row.id === option?.id);
  const stopId = mission.id + ':travel:stage:1';
  if (travel?.version !== 2 || travel.reedSkirmish || travel.fieldActivity || travel.visited?.length ||
      stop?.id !== stopId || stop.stage !== 1 || stop.leg !== 'outbound' || option?.kind !== 'skirmish' ||
      !option.available || !option.reachable || node?.stage !== 1 || node.kind !== 'skirmish' ||
      Object.hasOwn(travel.receipts || {}, node.id)) {
    return bad(run, 'Choose the reachable Skirmish before committing to another stop.');
  }

  const reedSkirmish = {
    id: mission.id + ':reed-route-skirmish:' + node.id,
    stopId, optionId:node.id, stage:node.stage, status:'briefing'
  };
  return { ok:true, run:asCampaign(run, {...mission, travelItinerary:{...travel, reedSkirmish}}) };
}

function poacher(id, name, role, affinity, overrides) {
  return {
    id, name, role, affinity,
    stats:{Vitality:43, Strength:41, Agility:45, Chakra:38, Control:42, Perception:43, Resolve:44, ...overrides},
    disciplines:{Ninjutsu:40, Taijutsu:45, Genjutsu:34},
    tool:role === 'Scout' ? 47 : 40,
    hpMultiplier:role === 'Scout' ? 0.72 : 0.78,
    chakraMultiplier:0.75, elite:false
  };
}

export function buildReedRouteSkirmishSpec(mission, encounter) {
  const enemies = [
    poacher('reed-survey-poacher', 'Reedbank Poacher', 'Bruiser', 'Earth', {Vitality:48, Strength:46}),
    poacher('reed-survey-lookout', 'Poacher Lookout', 'Scout', 'Wind', {Agility:49, Perception:49})
  ];
  return {
    id:encounter.id, missionId:mission.id, kind:'routine', title:REED_ROUTE_SKIRMISH_TITLE,
    subtitle:'Reed Crossing · optional skirmish on the dry bank',
    trueThreatRank:'D', dangerous:false, powerGap:'baseline', preparation:'standard',
    enemyCount:enemies.length, enemies,
    chartedMapId:REED_SURVEY_BANK_BATTLEFIELD_ID, environment:{waterBands:[]},
    initialLog:['Two poachers rush the squad near a survey marker on the dry bank. The main bridge lies farther along the trail.']
  };
}

export function beginReedRouteSkirmish(run) {
  const reason = reedRouteSkirmishUnavailable(run);
  if (reason) return bad(run, reason);
  const mission = activeMission(run);
  const travel = mission.travelItinerary;
  const pending = travel?.reedSkirmish;
  if (pending?.status !== 'briefing' || travel.visited?.length || travel.receipts?.[pending.optionId]) {
    return bad(run, 'No Skirmish briefing is waiting.');
  }

  const spec = buildReedRouteSkirmishSpec(mission, pending);
  const contact = {
    id:pending.id, reason:REED_ROUTE_SKIRMISH_REASON, nodeIndex:mission.fieldState.currentNodeIndex,
    mandatory:false, status:'combat', preparation:spec.preparation, spec
  };
  const routine = mission.routineEncounters || {plan:[],resolvedIds:[],history:[],active:null};
  return { ok:true, spec, run:asCampaign(run, {
    ...mission, status:'routine-combat',
    routineEncounters:{...routine, active:contact},
    travelItinerary:{...travel, reedSkirmish:{...pending, status:'combat', priorMissionStatus:mission.status}}
  }) };
}

export function applyReedRouteSkirmishResult(run, report) {
  const mission = activeMission(run);
  const travel = mission?.travelItinerary;
  const pending = travel?.reedSkirmish;
  const routine = mission?.routineEncounters;
  const contact = routine?.active;
  // AppM3 has already applied actual combat progression and resource deltas.
  // A result from another contact, another mission, or an already-filed fight
  // can never consume this branch or strand the required bridge contact.
  if (!isReedSkirmishEnabled(run) || pending?.status !== 'combat' ||
      contact?.status !== 'combat' || contact.reason !== REED_ROUTE_SKIRMISH_REASON ||
      pending.id !== contact.id || !report?.id || !report.completed ||
      report.missionEncounterKind !== 'routine' || report.missionEncounterId !== pending.id ||
      report.missionId !== mission.id || !['ally','enemy'].includes(report.winner) ||
      travel.receipts?.[pending.optionId]) return run;

  const victory = report.winner === 'ally';
  const resolved = {
    ...pending, status:victory ? 'victory' : 'defeat',
    combatReportId:report.id, round:report.round
  };
  const reportLine = victory
    ? 'The squad drives off two poachers at the survey marker and regroups before the footbridge.'
    : 'The squad is overwhelmed during the optional skirmish at the survey marker.';
  const fieldState = {...mission.fieldState, log:[...(mission.fieldState.log || []),reportLine]};
  if (!victory) {
    return asCampaign(run, {
      ...mission, status:'failed-combat', fieldState,
      routineEncounters:{...routine,active:{...contact,status:'defeat',result:'defeat',
        combatReportId:report.id,round:report.round}},
      travelItinerary:{...travel,reedSkirmish:resolved}
    });
  }

  const receipt = {
    optionId:pending.optionId, kind:'skirmish', label:'Skirmish', title:'Skirmish won',
    description:reportLine, acknowledged:false, combatReportId:report.id
  };
  return asCampaign(run,{
    ...mission, status:pending.priorMissionStatus, fieldState, routineEncounters:{...routine,active:null},
    travelItinerary:{...travel,reedSkirmish:resolved,visited:[...travel.visited,pending.optionId],
      receipts:{...travel.receipts,[pending.optionId]:receipt}}
  });
}

export function acknowledgeReedRouteSkirmish(run) {
  const mission = activeMission(run);
  const travel = mission?.travelItinerary;
  const pending = travel?.reedSkirmish;
  const receipt = travel?.receipts?.[pending?.optionId];
  if (!isReedSkirmishEnabled(run) || pending?.status !== 'victory' || !receipt ||
      receipt.kind !== 'skirmish' || receipt.acknowledged || !travel.visited.includes(pending.optionId)) {
    return bad(run, 'No Skirmish result is waiting.');
  }
  const {reedSkirmish, ...nextTravel} = travel;
  const receipts = {...travel.receipts,[pending.optionId]:{...receipt,acknowledged:true}};
  return {ok:true,run:asCampaign(run,{...mission,travelItinerary:{...nextTravel,receipts}})};
}
