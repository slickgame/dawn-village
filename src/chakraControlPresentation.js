// Shared UI formatting for the Riverbank Ledger. The activity engine still owns
// eligibility, caps, costs, and the saved result.
import {previewFundamental} from './fundamentalPractice.js';

export const formatControlValue = value => Number.isFinite(value) ? Number(value.toFixed(2)) : null;
export const formatControlDelta = value => {
  const rounded = formatControlValue(value);
  return rounded === null ? '—' : rounded < 0 ? `−${Math.abs(rounded)}` : `+${rounded}`;
};
export function formatControlRange(low, high) {
  const lo = formatControlValue(low);
  const hi = formatControlValue(high);
  if (lo === null || hi === null) return '—';
  return lo === hi ? formatControlDelta(lo) : `${formatControlDelta(lo)}–${hi}`;
}

/** A change of drill must never silently select a different trainee. */
export function controlCandidateForLearner(choices, actorId, preferredCoach) {
  const matching = choices.filter(choice => choice.actorId === actorId);
  return matching.find(choice => choice.partnerId === preferredCoach) ?? matching[0] ?? null;
}
export function controlExercisePreview(run, choices, actorId, preferredCoach) {
  const choice = controlCandidateForLearner(choices, actorId, preferredCoach);
  return choice ? previewFundamental(run, choice) : null;
}

export function controlResultTreatment(outcome) {
  if (!outcome) return null;
  if (outcome.skipped) return 'skipped';
  if (outcome.exercise !== 'crossing') return 'practised';
  // Older saves may store only the resolved event text.
  const slipped = outcome.slipped ?? outcome.text?.includes('slips into the shallows');
  return slipped ? 'slipped' : 'steady';
}
