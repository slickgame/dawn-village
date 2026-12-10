import { currentCampaignDay } from './campaignCalendar.js';
import { fieldLearners } from './fieldPractice.js';
import { campaignFighterUnavailable } from './hospitalCare.js';
import { ensureRelationshipState } from './relationships.js';
import { routeFieldState } from './routeFieldState.js';

export const trailKnotDrillId = (missionId, nodeId) => missionId + ':trail-knots:' + nodeId;

export function trailKnotPartners(run) {
  return fieldLearners(run).filter(actor => {
    const isJonin = actor.id === 'player-jonin';
    const member = isJonin ? run.jonin : run.squad.find(person => person.id === actor.id);
    return member && (isJonin || !member.rank || member.rank === 'Genin') && !campaignFighterUnavailable(member);
  });
}

export function completeTrailKnotDrill(run, node, choice) {
  const field = routeFieldState(run);
  const map = field?.routeMap;
  const stop = map?.nodes.find(item => item.id === map.active);
  if (field?.stage !== 'route' || !stop || stop.id !== node?.id || stop.event !== 'rest' ||
      map.outcome || map.visited.includes(stop.id) || choice?.mode !== 'trail-knots') {
    return { ok: false, run, reason: 'Trail-knot practice requires an open Recovery stop.' };
  }

  const partners = trailKnotPartners(run);
  const first = partners.find(actor => actor.id === choice.fromId);
  const second = partners.find(actor => actor.id === choice.towardId);
  if (!first || !second || first.id === second.id) {
    return { ok: false, run, reason: 'Choose two different, available shinobi from the deployed squad.' };
  }

  const mission = run.missions.activeMission;
  const id = trailKnotDrillId(mission.id, stop.id);
  const drills = run.relationships?.trailKnotDrills || [];
  if (drills.some(drill => drill.id === id)) {
    return { ok: false, run, reason: 'The pair has already finished this drill.' };
  }

  const drill = {
    id, missionId: mission.id, mission: mission.title, day: currentCampaignDay(run),
    nodeId: stop.id, stage: stop.stage, task: 'trail-knots',
    fromId: first.id, fromName: first.name, towardId: second.id, towardName: second.name,
  };
  const text = first.name + ' and ' + second.name + ' each tie the three marked knots and check their partner’s cord. The squad finishes its rest.';
  const { relationships } = ensureRelationshipState(run);
  return { ok: true, run: { ...run, relationships: { ...relationships, trailKnotDrills: [...drills, drill] } }, drill, text };
}
