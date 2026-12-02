import { currentCampaignDay } from './campaignCalendar.js';
import { SEARCH_APPROACHES } from './catSearch.js';
import { rngFromSeed } from './generator.js';
import { ensureRelationshipState } from './relationships.js';
import { routeFieldState } from './routeFieldState.js';

const contributions = {
  witness: 'got the shopkeeper’s account of the sighting',
  prints: 'traced the cat’s pawprints',
  survey: 'checked the service lanes for signs of the calico',
  leaves: 'matched the leaf markings to the clinic chart',
  soil: 'marked the damp shelf where the silverleaf grows',
  tracks: 'read the footprints around the patch'
};
const JONIN = 'player-jonin';

// Keep each successful finding attached to the actor who actually made it.
// Old surveys without the named checks cannot establish who did the work.
function verifiedFindings(field, herb) {
  if (herb) {
    return (field.clues || []).map(action => {
      const check = field.routeMap.surveyChecks?.[action];
      return check?.verified && { action, actorId: check.actorId, text: check.text };
    });
  }
  const search = field.searchPlan;
  if (!Array.isArray(search?.visited) || !Array.isArray(search.clues)) return [];
  return search.clues.map(clue => {
    const approach = SEARCH_APPROACHES.find(item => item.title === clue.source);
    if (!approach || !search.visited.includes(approach.id)) return null;
    const check = (field.log || []).find(row => row.action === approach.id && row.check?.progress >= 2);
    return check && { action: approach.id, actorId: check.actorId, text: check.text };
  });
}

export function fieldCreditAttribution(note, names) {
  return note.heading + ' · All verified findings credited to ' + names.join(' and ') + '.';
}

export function finishJointFieldNote(run) {
  const mission = run.missions?.activeMission;
  const field = mission && routeFieldState(run);
  const map = field?.routeMap;
  const node = map?.nodes.find(item => item.id === map.active);
  const herb = node?.event === 'herbSurvey';
  const unchanged = {run, note: null};
  if (node?.stage !== 6 || (!herb && node.event !== 'midpoint')) return unchanged;

  const id = mission.id + ':field-credit:' + node.id;
  const notes = run.relationships?.fieldCreditNotes || [];
  const existing = notes.find(note => note.id === id);
  if (existing) return {run, note: existing};
  const findings = verifiedFindings(field, herb);
  if (findings.length < 2 || !findings.every(item => item?.actorId && item.text && contributions[item.action])) return unchanged;
  if (new Set(findings.map(item => item.action)).size !== findings.length) return unchanged;

  const ids = [...new Set(findings.map(item => item.actorId))];
  if (ids.length !== 2) return unchanged;
  const pair = ids.map(personId => {
    const deployed = field.actors.find(actor => actor.id === personId);
    if (!deployed) return null;
    if (personId === JONIN) return run.jonin && deployed;
    const student = run.squad?.find(person => person.id === personId);
    return student && (!student.rank || student.rank === 'Genin') ? deployed : null;
  });
  if (pair.some(person => !person)) return unchanged;

  const last = findings.at(-1).actorId;
  const reporter = pair.find(person => person.id === last);
  const partner = pair.find(person => person.id !== last);
  const credited = rngFromSeed(mission.id + ':midpoint-credit')() < 1 / 3 ? [reporter] : [partner, reporter];
  function describe(person) {
    const work = findings.filter(item => item.actorId === person.id).map(item => contributions[item.action]);
    return person.name + ' ' + work.join(' and ') + '.';
  }
  const note = {
    id, missionId: mission.id, mission: mission.title, day: currentCampaignDay(run),
    heading: herb ? 'Silverleaf survey' : 'Calico search',
    task: herb ? 'surveying the silverleaf patch' : 'putting together the evidence on the calico’s hiding place',
    fromId: partner.id, fromName: partner.name, fromContribution: describe(partner),
    towardId: reporter.id, towardName: reporter.name, towardContribution: describe(reporter),
    findings, creditedIds: credited.map(person => person.id)
  };
  note.writtenText = fieldCreditAttribution(note, credited.map(person => person.name));
  const relationships = ensureRelationshipState(run).relationships;
  return {run: {...run, relationships: {...relationships, fieldCreditNotes: [...notes, note]}}, note};
}
