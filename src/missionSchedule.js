import { campaignCalendarEvents, currentCampaignDay } from './campaignCalendar.js';
import { fieldUtilitySourcesForRun, materializeFieldNodes } from './fieldMission.js';
import { ensureMissionObjectiveState, objectiveChoicesForRun } from './missionObjectives.js';
import { elapsedDays } from './missionPersistence.js';
import { ensureRoutineEncounterState } from './routineEncounter.js';
import { CAT_TYPE } from './catMission.js';
import { HERB_TYPE } from './herbMission.js';
import { SUPPLY_TYPE } from './supplyMission.js';
import { RELAY_TYPE } from './relayMission.js';
import { FERRY_ESCORT_ARCHETYPE, REED_CROSSING_ARCHETYPE } from './missionGeneration.js';
import { currentReadingAssignment } from './currentReading.js';

const ONE_DAY_MISSIONS = new Set([CAT_TYPE, HERB_TYPE, SUPPLY_TYPE]);

export function missionEstimateLabel(first, last, unit) {
  if (first == null) return 'Unavailable';
  const value = last != null && last !== first ? `${first}–${last}` : first;
  return unit === 'date' ? `Day ${value}` : `${value} ${value === 1 ? 'day' : 'days'}`;
}

function projectedFieldDays(run, mission) {
  if (!mission.route?.nodes?.length || !Number.isSafeInteger(mission.distanceDays) || mission.distanceDays < 0) return null;
  const nodes = materializeFieldNodes(mission);
  const currentNodeIndex = nodes.findIndex(node => node.type === 'objective');
  if (currentNodeIndex < 0 || nodes.some(node => !node.scenario)) return null;

  const fieldState = { nodes, currentNodeIndex, routeComplete: true, timeSpent: 0 };
  const previewMission = {
    ...mission,
    fieldState,
    ...(mission.archetype === FERRY_ESCORT_ARCHETYPE && { assignedCurrentReader: currentReadingAssignment(run) }),
  };
  const preview = ensureRoutineEncounterState(ensureMissionObjectiveState({
    ...run,
    missions: { ...run?.missions, activeMission: previewMission },
  }));
  const utility = fieldUtilitySourcesForRun(preview);
  let earliest = 0;
  let latest = 0;
  for (const { scenario } of nodes) {
    const time = [scenario.baseline.time, ...scenario.utility
      .filter(choice => utility.byTag[choice.tag]).map(choice => choice.time)];
    earliest += Math.min(...time);
    latest += Math.max(...time);
  }

  // Reed's permanent chart can only use the surveyed shortcut. Charting adds back
  // the time saved by surveying, so it cannot exceed the high-bank route's time.
  if (![REED_CROSSING_ARCHETYPE, FERRY_ESCORT_ARCHETYPE].includes(mission.archetype)) {
    const times = objectiveChoicesForRun(preview).map(choice => choice.time);
    if (times.length) {
      earliest += Math.min(...times);
      latest += Math.max(...times);
    }
  }

  // A detour around a detected optional contact costs one field-time unit.
  latest += preview.missions.activeMission.routineEncounters.plan.filter(contact => !contact.mandatory).length;
  return [earliest, latest].map(timeSpent => elapsedDays({ ...mission, fieldState: { ...fieldState, timeSpent } }));
}

function projectedDuration(run, mission) {
  if (!mission) return null;
  if (ONE_DAY_MISSIONS.has(mission.engine)) return [1, 1];
  // The relay adds eight return hours to its field clock, whose final interval
  // can finish past the 28-hour start cutoff. Filing advances two or three days.
  if (mission.engine === RELAY_TYPE) return [2, 3];
  return projectedFieldDays(run, mission);
}

function calendarConflict(event, earliestReturnDay) {
  const label = event.title.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
  const isDeadline = event.style === 'deadline' || !event.style && /\b(nominations? clos(?:e|es|ing)|nomination deadline)\b/.test(label);
  const isExam = event.style === 'exam' || !event.style && /\bchunin (?:promotion )?exam$/.test(label);
  if (!isDeadline && !isExam) return null;
  const timing = event.day < earliestReturnDay ? 'away' : 'possible';
  const forecastNote = timing === 'away' ? 'The squad is estimated to be away that day.'
    : event.day === earliestReturnDay ? 'This event falls on the earliest estimated return day.'
    : 'This event falls within the estimated return window.';
  return { ...event, timing, forecastNote };
}

export function missionSchedule(run, mission) {
  const departureDay = currentCampaignDay(run);
  const duration = projectedDuration(run, mission);
  if (!duration) return {
    departureDay, earliestDuration: null, latestDuration: null, earliestReturnDay: null, latestReturnDay: null,
    conflicts: [], routeEstimate: false,
  };
  const [earliestDuration, latestDuration] = duration;
  const earliestReturnDay = departureDay + earliestDuration;
  const latestReturnDay = departureDay + latestDuration;
  const conflicts = Array.from(campaignCalendarEvents(run))
    .filter(([day]) => day >= departureDay && day <= latestReturnDay)
    .flatMap(([, events]) => events.map(event => calendarConflict(event, earliestReturnDay)).filter(Boolean));
  return { departureDay, earliestDuration, latestDuration, earliestReturnDay, latestReturnDay, conflicts, routeEstimate: !ONE_DAY_MISSIONS.has(mission.engine) };
}
