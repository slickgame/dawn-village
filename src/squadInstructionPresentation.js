import {PAIRED_INSTRUCTION_XP} from './pairedFieldPractice.js';

const noCosts = Object.freeze([]);
const empty = {
  measureLabel: null, before: null, after: null, delta: null,
  learningPoints: null, proficiencyDelta: null, practiceXp: null,
  technique: null, learnerName: null, willLearn: false, costs: noCosts,
};
const validPercent = value => Number.isFinite(value) && value >= 0 && value <= 100;

/**
 * Interpret a teach preview or saved teach outcome without changing either.
 * Proficiency is a derived percentage, not the amount of technique XP earned.
 */
export function getSquadInstructionPresentation(details, {result = false, skipped = false} = {}) {
  if (skipped || details?.skipped) return {
    ...empty, kind: 'skipped', title: 'Lesson skipped', note: 'No progress or costs were recorded.',
  };

  const change = details?.changes?.[0];
  if (!details || details.ok === false || (details.mode && details.mode !== 'teach')
      || typeof change?.learning !== 'boolean' || !validPercent(change.before)
      || !validPercent(change.after) || change.after <= change.before) return {
    ...empty, kind: 'idle', title: 'Lesson forecast',
    note: details?.reason || 'Choose an eligible mentor, learner, and technique.',
  };

  const {before, after, learning} = change;
  const delta = after - before;
  const completed = learning && change.learned === true && after === 100;
  const technique = typeof details.technique === 'string' && details.technique ? details.technique
    : typeof change.label === 'string' ? change.label.replace(/ (learning|proficiency)$/, '') : null;
  const shared = {
    ...empty, before, after, delta, technique,
    learnerName: change.name || null,
    costs: Array.isArray(details.costs) ? details.costs.map(cost => ({...cost})) : noCosts,
  };

  if (!learning) return {
    ...shared, kind: 'practice', measureLabel: 'Proficiency',
    title: result ? 'Practice XP saved' : 'Practice forecast',
    note: 'This technique is already known.',
    proficiencyDelta: delta, practiceXp: PAIRED_INSTRUCTION_XP,
  };

  return {
    ...shared, kind: result && completed ? 'learned' : 'learning', measureLabel: 'Learning',
    title: result ? (completed ? 'Technique learned' : 'Learning progress saved') : 'Learning forecast',
    note: completed ? (result ? 'Now available for use.' : 'This lesson will unlock the technique.')
      : 'Unlocks at 100% learning.',
    learningPoints: delta, willLearn: !result && completed,
  };
}
