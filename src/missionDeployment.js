import { campaignInjuries } from './campaignInjuries.js';
import { campaignFighterUnavailable, deploymentReadinessReason } from './hospitalCare.js';

const JONIN_ID = 'player-jonin';
const SENIOR_RANKS = new Set(['chunin', 'jonin']);
const SENIOR_MISSION_RANKS = new Set(['B', 'A', 'S']);

function rankKey(rank) {
  return String(rank).normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}

export function missionDeploymentRules(mission) {
  const maximum = mission?.maximumTeamSize;
  const minimum = mission?.minimumTeamSize;
  const max = Number.isInteger(maximum) && maximum >= 2 && maximum <= 6 ? maximum : 4;
  const min = Number.isInteger(minimum) && minimum >= 2 && minimum <= max ? minimum : 2;
  const requiresSenior = mission?.requiresSenior ?? SENIOR_MISSION_RANKS.has(mission?.rank);
  return { min, max, requiresSenior, authority: requiresSenior ? 'Senior leader required' : 'Genin eligible' };
}

export function missionDeploymentRoster(run) {
  const roster = [
    ...(run?.jonin ? [[JONIN_ID, run.jonin]] : []),
    ...(run?.squad || []).map(member => [member.id, member]),
  ];
  return roster.map(([id, member]) => {
    const rank = id === JONIN_ID ? 'Jōnin' : member.rank || 'Genin';
    const available = !campaignFighterUnavailable(member);
    const deceased = member.dead || member.deceased || member.status === 'dead' || member.lifeState === 'dead';
    const injuries = campaignInjuries(member);
    return {
      id, member, name: member.name || member.visible?.name || 'Unnamed shinobi', rank,
      senior: SENIOR_RANKS.has(rankKey(rank)),
      available, injuries,
      reason: available ? '' : deceased ? 'Deceased' : 'Hospitalized',
    };
  });
}

function writeDraft(run, deployment, packing = run.missions.activeMission.packing) {
  return {
    ...run,
    missions: {
      ...run.missions,
      activeMission: {
        ...run.missions.activeMission,
        deployment,
        ...(packing && { packing }),
      },
    },
  };
}

export function beginMissionDeployment(run) {
  const mission = run?.missions?.activeMission;
  if (mission?.status !== 'accepted' || mission.deployment) return run;
  return writeDraft(run, { slots: Array(missionDeploymentRules(mission).max).fill(null), leaderId: null });
}

export function missionDeploymentDraft(run) {
  const mission = run?.missions?.activeMission;
  const { max } = missionDeploymentRules(mission);
  if (Array.isArray(mission?.deployment?.slots)) {
    const { slots, leaderId } = mission.deployment;
    return { slots, leaderId: leaderId ?? null };
  }

  // Older accepted assignments already implicitly included their available squad.
  const roster = missionDeploymentRoster(run).filter(entry => entry.available);
  const hasJonin = roster.some(entry => entry.id === JONIN_ID);
  const selected = roster.filter(entry => hasJonin || entry.senior || Number(entry.member.age) >= 18).slice(0, max);
  const slots = Array.from({ length: max }, (_, index) => selected[index]?.id ?? null);
  return { slots, leaderId: (selected.find(entry => entry.senior) || selected[0])?.id ?? null };
}

export function missionDeploymentReadiness(run) {
  const mission = run?.missions?.activeMission;
  const rules = missionDeploymentRules(mission);
  const { slots, leaderId } = missionDeploymentDraft(run);
  const roster = new Map(missionDeploymentRoster(run).map(entry => [entry.id, entry]));
  const ids = slots.filter(id => id != null);
  const members = ids.map(id => roster.get(id));
  const leader = members.find(entry => entry?.id === leaderId);
  const sizeMet = slots.length === rules.max && ids.length >= rules.min &&
    ids.length <= rules.max && new Set(ids).size === ids.length;
  const leaderMet = !!leader?.available && (!rules.requiresSenior || leader.senior);
  const fit = members.length > 0 && members.every(entry => entry?.available);
  const independent = members.length > 0 && !members.some(entry => entry?.senior);
  const adultIndependent = !independent || members.every(entry => Number(entry?.member.age) >= 18);
  const injured = members.some(entry => entry?.injuries.length);
  const reason = !sizeMet ? `Choose ${rules.min}–${rules.max} shinobi.`
    : !fit ? 'Replace shinobi who are unavailable for duty.'
    : !adultIndependent ? 'Only adult Genin can deploy without a senior shinobi.'
    : !leaderMet ? rules.requiresSenior ? 'Assign a Chūnin or Jōnin as field leader.' : 'Assign a field leader.'
    : '';
  return { ...rules, sizeMet, leaderMet, fit, independent, injured, leader, selectedCount: ids.length, ok: !reason, reason };
}

function unpackDepartingMember(packing, id) {
  if (!packing || !id) return packing;
  const next = { ...packing };
  for (const key of ['packs', 'sealedPacks', 'chakraReserves']) {
    if (!next[key] || !Object.hasOwn(next[key], id)) continue;
    next[key] = { ...next[key] };
    delete next[key][id];
  }
  if (id === JONIN_ID) {
    delete next.readyWeapons;
    delete next.scrollWeapons;
  }
  return next;
}

export function setMissionDeploymentSlot(run, index, id) {
  const mission = run?.missions?.activeMission;
  const draft = missionDeploymentDraft(run);
  const bad = reason => ({ ok: false, run, reason });
  if (mission?.status !== 'accepted' || !Number.isInteger(index) || index < 0 || index >= draft.slots.length) {
    return bad('Choose a valid slot before deployment.');
  }
  const outgoing = draft.slots[index];
  if (id === outgoing) return { ok: true, run };
  if (id !== null && (draft.slots.includes(id) || !missionDeploymentRoster(run).some(entry => entry.id === id && entry.available))) {
    return bad('Choose an available shinobi who is not already assigned.');
  }
  const slots = [...draft.slots];
  slots[index] = id;
  const leaderId = draft.leaderId === outgoing ? null : draft.leaderId;
  return { ok: true, run: writeDraft(run, { slots, leaderId }, unpackDepartingMember(mission.packing, outgoing)) };
}

export function setMissionDeploymentLeader(run, id) {
  const mission = run?.missions?.activeMission;
  const draft = missionDeploymentDraft(run);
  const entry = missionDeploymentRoster(run).find(candidate => candidate.id === id && candidate.available);
  if (mission?.status !== 'accepted' || !draft.slots.includes(id) || !entry) {
    return { ok: false, run, reason: 'Choose an assigned and available shinobi.' };
  }
  if (missionDeploymentRules(mission).requiresSenior && !entry.senior) {
    return { ok: false, run, reason: 'This contract requires a Chūnin or Jōnin field leader.' };
  }
  return { ok: true, run: writeDraft(run, { ...draft, leaderId: id }) };
}

export function missionDepartureReason(run) {
  return run?.missions?.activeMission?.deployment
    ? missionDeploymentReadiness(run).reason
    : deploymentReadinessReason(run);
}

export function missionIncludesShinobi(run, id) {
  const slots = run?.missions?.activeMission?.deployment?.slots;
  return !Array.isArray(slots) || slots.includes(id);
}

export function missionFieldLeaderName(run) {
  const id = run?.missions?.activeMission?.deployment?.leaderId;
  return missionDeploymentRoster(run).find(entry => entry.id === id)?.name || 'The field leader';
}

export function missionFieldAllies(run, combatants) {
  const allies = combatants.filter(actor => actor.side === 'ally');
  const slots = run?.missions?.activeMission?.deployment?.slots;
  if (!Array.isArray(slots)) return allies;
  const byId = new Map(allies.map(actor => [actor.id, actor]));
  return slots.map(id => byId.get(id)).filter(Boolean);
}
