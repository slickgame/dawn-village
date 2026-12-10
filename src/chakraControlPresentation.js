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

function savedControlProgress(outcome) {
  const change = outcome.changes?.[0];
  if (!Number.isFinite(change?.before) || !Number.isFinite(change?.after)) return null;
  const gain = change.after - change.before;
  if (gain <= 0) return 'No Control gained';
  if (formatControlValue(gain) === 0) return 'Less than 0.01 Control earned';
  return `${formatControlDelta(gain)} Control earned`;
}

/** Report the exercise verdict separately from the mission and earned progress. */
export function controlResultVerdict(outcome) {
  const treatment = controlResultTreatment(outcome);
  if (!treatment) return null;
  if (treatment === 'skipped') return {
    kind: 'skipped', title: 'Practice skipped', badge: 'Skipped',
    detail: 'No progress or costs were recorded.', progress: null, continues: null,
  };
  const progress = savedControlProgress(outcome);
  if (treatment === 'slipped') return {
    kind: 'failure', title: 'Crossing failed', badge: 'Failure',
    detail: 'Slipped in the shallows. No HP lost.', progress, continues: 'The mission continues.',
  };
  if (treatment === 'steady') return {
    kind: 'success', title: 'Crossing succeeded', badge: 'Success',
    detail: 'Held a steady step through the shallows. No HP lost.', progress, continues: null,
  };
  return {
    kind: 'complete', title: 'Practice complete', badge: 'Complete', progress, continues: null,
    detail: outcome.exercise === 'edge' ? 'Held a steady chakra flow at the water’s edge.'
      : outcome.exercise === 'coached' ? 'Steadied the next step with a coach’s guidance.'
        : 'The learner completed the exercise.',
  };
}
