import { attributeAssessment, attributeGain } from './attributeGrowth.js';
import { campaignFighterUnavailable } from './hospitalCare.js';
import { MISSION_ATTRIBUTES } from './missionAttributeEvidence.js';

const BASE_MISSION_GAIN = .5;
const GROWTH_OUTCOMES = new Set(['Success', 'Partial success', 'Humanitarian aid']);

export function applyMissionAttributeGrowth(run, report) {
  if (!report.attributeEvidence || !GROWTH_OUTCOMES.has(report.outcome)) return { run, report };

  const deployed = new Set((report.actors || report.resources || []).map(actor => actor.id));
  const gains = [];
  const squad = (run.squad || []).map(student => {
    const evidence = Object.hasOwn(report.attributeEvidence, student.id) && report.attributeEvidence[student.id];
    if (!evidence || !deployed.has(student.id) || campaignFighterUnavailable(student)) return student;

    const attributes = { ...student.hidden?.attributes };
    const assessments = { ...student.visible?.attributes };
    let changed = false;
    for (const attribute of MISSION_ATTRIBUTES) {
      if (evidence[attribute] !== true || !Number.isFinite(attributes[attribute])) continue;
      const { before, after, gain, ceiling } = attributeGain(student, attribute, BASE_MISSION_GAIN, {
        missionRank: report.postedRank
      });
      if (gain <= 0) continue;

      attributes[attribute] = after;
      if (assessments[attribute] && assessments[attribute] !== 'Unknown') {
        assessments[attribute] = attributeAssessment(after);
      }
      gains.push({ actorId: student.id, name: student.name, attribute, before, after, gain, ceiling });
      changed = true;
    }
    return changed ? {
      ...student,
      hidden: { ...student.hidden, attributes },
      visible: { ...student.visible, attributes: assessments }
    } : student;
  });

  return gains.length ? { run: { ...run, squad }, report: { ...report, attributeGains: gains } } : { run, report };
}
