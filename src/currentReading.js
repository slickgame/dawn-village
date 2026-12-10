import { loadCombatCheckpoint } from './combatCheckpoint.js';
import { campaignDowntimeReason, campaignFighterUnavailable, ensureHospitalCareState } from './hospitalCare.js';

export const CURRENT_READING_COST = 4;

function currentReadingState(run) {
  return {
    learnedIds: Array.isArray(run?.currentReading?.learnedIds) ? run.currentReading.learnedIds : [],
    assignedId: run?.currentReading?.assignedId ?? null
  };
}

export function currentReadingRoster(run) {
  const state = currentReadingState(run);
  const members = [
    ...(run?.jonin ? [{ id: 'player-jonin', member: run.jonin }] : []),
    ...(run?.squad || []).map(member => ({ id: member.id, member }))
  ];
  return members.map(({ id, member }) => ({
    id,
    name: member.name || 'Unnamed ninja',
    available: !campaignFighterUnavailable(member),
    learned: state.learnedIds.includes(id),
    assigned: state.assignedId === id
  }));
}

export function currentReadingAssignment(run) {
  const caster = currentReadingRoster(run).find(member => member.assigned && member.learned && member.available);
  return caster ? { actorId: caster.id, actorName: caster.name } : null;
}

export function currentReadingChangeReason(run, { battlePending = false } = {}) {
  if (!run) return 'Open a campaign to prepare a field technique.';
  const blocked = campaignDowntimeReason(run, { battlePending: battlePending || !!loadCombatCheckpoint(run) });
  if (blocked) return blocked;
  return ['surveyed', 'detour'].includes(run.missions?.reedCrossingMap?.status)
    ? '' : 'File Tomoe’s Reed Crossing Survey first.';
}

export function learnCurrentReading(run, actorId, options) {
  const ready = ensureHospitalCareState(run);
  const reason = currentReadingChangeReason(ready, options);
  if (reason) return { ok: false, run, reason };
  const learner = currentReadingRoster(ready).find(member => member.id === actorId);
  if (!learner?.available) return { ok: false, run, reason: 'Choose an available squad member.' };
  if (learner.learned) return { ok: false, run, reason: `${learner.name} already knows Current Reading.` };
  const state = currentReadingState(ready);
  const day = Math.max(1, Number(ready.day) || 1) + 1;
  return {
    ok: true,
    run: ensureHospitalCareState({
      ...ready,
      day,
      currentReading: { ...state, learnedIds: [...state.learnedIds, actorId] }
    }),
    message: `${learner.name} learned Current Reading. It is now day ${day}.`
  };
}

export function prepareCurrentReading(run, actorId, options) {
  const ready = ensureHospitalCareState(run);
  const reason = currentReadingChangeReason(ready, options);
  if (reason) return { ok: false, run, reason };
  const state = currentReadingState(ready);
  if (actorId == null) return {
    ok: true,
    run: { ...ready, currentReading: { ...state, assignedId: null } },
    message: 'Current Reading is no longer prepared.'
  };
  const caster = currentReadingRoster(ready).find(member => member.id === actorId);
  if (!caster?.available || !caster.learned) return {
    ok: false, run, reason: 'Choose an available squad member who knows Current Reading.'
  };
  return {
    ok: true,
    run: { ...ready, currentReading: { ...state, assignedId: actorId } },
    message: `${caster.name} will carry Current Reading into the ferry escort.`
  };
}
