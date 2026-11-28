import {FIELD_PRACTICE_BALANCE} from './fieldPractice.js';

/** Present resolver forecasts and saved receipts using the same resource snapshot. */
export function elementPracticePresentation(record, {mode, result = false, skipped = false, maxChakra} = {}) {
  if (skipped || !record) return {kind: 'skipped', title: 'Practice skipped', costs: [], gain: null};
  const practiceMode = mode || record.mode || (record.learning ? 'learn' : 'nature');
  const {before, after} = record;
  const delta = after - before;
  const learned = practiceMode === 'learn' && !record.research && after >= 100;
  const practiceXp = practiceMode === 'known' ? record.practiceXp ?? FIELD_PRACTICE_BALANCE.practiceXp : null;
  const kind = practiceMode === 'nature' ? 'nature' : practiceMode === 'known' ? 'practice'
    : record.research ? 'research' : learned && result ? 'learned' : 'learning';
  const gain = practiceMode === 'nature' ? `+${delta} nature proficiency`
    : practiceMode === 'known' ? `+${practiceXp} technique XP` : `+${delta} ${record.research ? 'research' : 'learning'} points`;
  const note = practiceMode === 'nature' ? 'Permanent nature growth · normal cap 100.'
    : practiceMode === 'known' ? 'XP and proficiency are separate measures.'
      : record.research ? 'Research only. This technique is not combat-ready.'
        : learned ? result ? 'Technique learned. Available in combat.' : 'This practice will make the technique usable.'
          : 'Usable at 100% learning. Further practice is needed.';
  return {kind, mode: practiceMode, before, after, delta, practiceXp, learned, gain, note,
    label: record.label, percent: practiceMode === 'known',
    title: result ? kind === 'learned' ? 'Technique learned' : practiceMode === 'known' ? 'Practice XP saved'
      : practiceMode === 'learn' ? 'Learning progress saved' : 'Development recorded' : 'Expected development',
    costs: [
      {resource: 'chakra', label: 'Chakra', before: record.chakraBefore, after: record.chakraBefore - record.chakra, delta: -record.chakra, max: maxChakra},
      {resource: 'fatigue', label: 'Fatigue', before: record.fatigueBefore, after: record.fatigueBefore + record.fatigue, delta: record.fatigue, max: 100},
    ],
  };
}
