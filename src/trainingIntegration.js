import { ensureRunDevelopment as ensureCombatDevelopment } from './training.js';
import { ensureRunDevelopment as ensureDiscoveryDevelopment, resolveTrainingSchedule } from './trainingDiscovery.js';
import { ensureMasteryTrainingState } from './masteryTraining.js';
import { ensureJoninThrowingFamiliarity } from './throwingFamiliarity.js';

export function ensureIntegratedRun(run) {
  if (!run) return null;
  const known = {...run, jonin: ensureJoninThrowingFamiliarity(run.jonin), squad: (run.squad || []).map(s => ({
    ...s,
    ...(s.rank==='Genin'&&Number.isFinite(s.age)&&s.age<18?{age:18}:{}),
    visible: {...s.visible, affinity: s.hidden?.affinity || s.visible?.affinity}
  }))};
  return ensureDiscoveryDevelopment(ensureMasteryTrainingState(ensureCombatDevelopment(known)));
}

// Bridge earned planner progress into the fields consumed by the combat engine.
// Existing combat XP is preserved; hydration alone never awards training gains.
export function resolveIntegratedTraining(runInput, schedule) {
  const before = ensureIntegratedRun(runInput);
  const result = resolveTrainingSchedule(before, schedule);
  const squad = result.run.squad.map(student => {
    const old = before.squad.find(candidate => candidate.id === student.id);
    const development = { ...student.development };
    const gains = { ...(old.development.combatTrainingGains || {}) };
    for (const [key, value] of Object.entries(development.proficiencies || {})) {
      const delta = Math.max(0, value - (old.development.proficiencies?.[key] ?? value));
      gains[key] = (gains[key] || 0) + delta;
    }
    const weaponDelta = Math.max(0, (development.specialtyProficiencies?.['Weapon Arts'] ?? 15) - (old.development.specialtyProficiencies?.['Weapon Arts'] ?? 15));
    gains['Weapon Arts'] = (gains['Weapon Arts'] || 0) + weaponDelta;
    const handSignGain = Math.max(0, (gains['Hand Signs'] || 0) - (old.development.combatTrainingGains?.['Hand Signs'] || 0));
    development.handSignSpeed = Math.min(100, old.development.handSignSpeed + handSignGain);
    development.handSignTrainingXp = (old.development.handSignTrainingXp || 0) + handSignGain;
    development.techniquePracticeXp = { ...old.development.techniquePracticeXp };
    for (const [label, value] of Object.entries(development.jutsuMastery || {})) {
      const delta = Math.max(0, value - (old.development.jutsuMastery?.[label] ?? value));
      if (delta) development.techniquePracticeXp[label] = (development.techniquePracticeXp[label] || 0) + delta;
    }
    development.combatTrainingGains = gains;
    return { ...student, development };
  });
  return { ...result, run: ensureIntegratedRun({ ...result.run, squad }) };
}

export function trainingCombatBonuses(student) {
  const gains = student?.development?.combatTrainingGains || {};
  const positive = key => Math.max(0, Number(gains[key]) || 0);
  return {
    disciplines: Object.fromEntries(['Ninjutsu', 'Taijutsu', 'Genjutsu'].map(key => [key, Math.min(20, positive(key))])),
    evasion: Math.min(10, positive('Evasion') * .15),
    guardReduction: Math.min(.15, positive('Guard') * .002),
    weapons: Math.min(20, positive('Weapon Arts'))
  };
}

