import {joninAttribute} from './joninAttributes.js';
import { rngFromSeed } from './generator.js';
import { ensureHandSignGrowthState } from './handSignTimeline.js';
import { campaignDowntimeReason, campaignFighterUnavailable, ensureHospitalCareState } from './hospitalCare.js';
import { getJoninKnownTechniqueLabels } from './techniqueLearning.js';
import { techniqueByLabel } from './techniques.js';
import {
  isJutsuProficiencyEligible,
  proficiencyScoreForActor,
  proficiencyTier
} from './jutsuProficiency.js';

const MAX_HISTORY = 16;
const RANK_DIFFICULTY = { E: 0.9, D: 1, C: 1.15, B: 1.35, A: 1.65, S: 2 };

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, value));
}

function studentActor(student) {
  return {
    id: student.id,
    kind: 'genin',
    side: 'ally',
    sourceStudent: student,
    affinity: student?.hidden?.affinity || null
  };
}

function joninActor(jonin) {
  return {
    id: 'player-jonin',
    kind: 'jonin',
    side: 'ally',
    jonin,
    affinity: jonin?.affinity || null
  };
}

function ensurePracticeMaps(run) {
  return {
    ...run,
    jonin: {
      ...run.jonin,
      techniquePracticeXp: { ...(run.jonin?.techniquePracticeXp || {}) }
    },
    squad: (run.squad || []).map(student => ({
      ...student,
      development: {
        ...student.development,
        techniquePracticeXp: { ...(student.development?.techniquePracticeXp || {}) }
      }
    }))
  };
}

export function ensureMasteryTrainingState(runInput) {
  if (!runInput) return runInput;
  const run = ensurePracticeMaps(ensureHandSignGrowthState(runInput));
  return {
    ...run,
    masteryTraining: {
      blocksCompleted: Number(run.masteryTraining?.blocksCompleted || 0),
      history: [...(run.masteryTraining?.history || [])],
      lastResult: run.masteryTraining?.lastResult || null
    }
  };
}

function knownTechniqueRowsForLabels(labels) {
  return [...new Set(labels || [])]
    .map(label => techniqueByLabel(label))
    .filter(Boolean)
    .filter(isJutsuProficiencyEligible)
    .sort((a, b) => a.label.localeCompare(b.label));
}

export function practiceRowsForStudent(student) {
  const actor = studentActor(student);
  return knownTechniqueRowsForLabels(student?.visible?.techniques || []).map(technique => {
    const score = proficiencyScoreForActor(actor, technique) ?? 0;
    return {
      ...technique,
      proficiencyScore: score,
      proficiencyTier: proficiencyTier(score).label,
      combatUses: Number(student?.development?.techniqueUsage?.[technique.label] || 0),
      practiceXp: Number(student?.development?.techniquePracticeXp?.[technique.label] || 0)
    };
  });
}

export function practiceRowsForJonin(jonin) {
  const actor = joninActor(jonin);
  return knownTechniqueRowsForLabels(getJoninKnownTechniqueLabels(jonin)).map(technique => {
    const score = proficiencyScoreForActor(actor, technique) ?? 0;
    return {
      ...technique,
      proficiencyScore: score,
      proficiencyTier: proficiencyTier(score).label,
      combatUses: Number(jonin?.techniqueUsage?.[technique.label] || 0),
      practiceXp: Number(jonin?.techniquePracticeXp?.[technique.label] || 0)
    };
  });
}

function studentTechniqueAptitude(student, technique) {
  const hidden = student?.hidden || {};
  if (technique?.category === 'Genjutsu') return hidden.disciplineAptitudes?.Genjutsu ?? 50;
  if (technique?.category === 'Medical') return hidden.specialtyAptitudes?.['Medical Arts'] ?? 50;
  if (technique?.category === 'Special') return hidden.disciplineAptitudes?.Ninjutsu ?? 50;
  return hidden.disciplineAptitudes?.Ninjutsu ?? 50;
}

function mentorPracticeFactor(jonin, technique, activeMentor) {
  if (!activeMentor) return 1;
  let factor = getJoninKnownTechniqueLabels(jonin).includes(technique.label) ? 1.24 : 1;
  if (technique.category === jonin?.primary) factor += 0.08;
  if (technique.category === jonin?.secondary) factor += 0.04;
  if (jonin?.mentorStyle === 'Patient') factor += 0.08;
  if (jonin?.mentorStyle === 'Adaptive') factor += 0.1;
  if (jonin?.mentorStyle === 'Demanding') factor += 0.05;
  return factor;
}

function affinityPracticeFactor(student, technique) {
  if (!technique?.element) return 1;
  return student?.hidden?.affinity === technique.element ? 1.12 : 0.94;
}

function practiceGainForStudent(student, jonin, technique, score, rng, activeMentor) {
  const aptitude = studentTechniqueAptitude(student, technique);
  const fatigue = Number(student.development?.fatigue || 0);
  const fatigueFactor = 1 - Math.min(fatigue, 90) / 180;
  const aptitudeFactor = 0.72 + aptitude / 120;
  const masteryFactor = clamp(1.08 - score / 145, 0.34, 1);
  const base = 2.4 + rng() * 1.8;
  const difficulty = RANK_DIFFICULTY[technique.rank || 'D'] || 1;
  return Math.max(0.4, base * aptitudeFactor * fatigueFactor * masteryFactor * mentorPracticeFactor(jonin, technique, activeMentor) * affinityPracticeFactor(student, technique) / difficulty);
}

function practiceGainForJonin(jonin, technique, score, rng) {
  const masteryFactor = clamp(1.04 - score / 150, 0.28, 0.75);
  const discipline = technique.category === jonin?.primary ? 1.12 : technique.category === jonin?.secondary ? 1.06 : 1;
  const affinity = technique.element && technique.element === jonin?.affinity ? 1.08 : 1;
  const difficulty = RANK_DIFFICULTY[technique.rank || 'D'] || 1;
  return Math.max(0.3, (2.1 + rng() * 1.3) * masteryFactor * discipline * affinity / difficulty);
}

function handSignAptitudeStudent(student) {
  const stats = student?.hidden?.attributes || {};
  const disciplines = student?.hidden?.disciplineAptitudes || {};
  return Number(stats.Control || 50) * 0.5 + Number(stats.Agility || 50) * 0.2 + Number(disciplines.Ninjutsu || 50) * 0.3;
}

function handSignGain(currentSpeed, aptitude, fatigue, rng, mentorFactor = 1) {
  const fatigueFactor = 1 - Math.min(Number(fatigue || 0), 90) / 185;
  const aptitudeFactor = 0.72 + aptitude / 120;
  const masteryFactor = clamp(1.2 - currentSpeed / 115, 0.22, 0.86);
  return Math.max(0.25, (2.4 + rng() * 1.6) * fatigueFactor * aptitudeFactor * masteryFactor * mentorFactor);
}

function handSignMentorFactor(jonin, activeMentor) {
  if (!activeMentor) return 1;
  let factor = 1.12;
  if (jonin?.primary === 'Ninjutsu') factor += 0.06;
  if (jonin?.mentorStyle === 'Patient') factor += 0.06;
  if (jonin?.mentorStyle === 'Adaptive') factor += 0.08;
  if (jonin?.mentorStyle === 'Demanding') factor += 0.04;
  return factor;
}

function studentPracticeResult(studentInput, run, plan, index, activeMentor) {
  let student = studentInput;
  const rng = rngFromSeed(`${run.seed}|m33d|${run.trainingBlock}|${student.id}|${plan.type}|${plan.techniqueLabel || 'none'}|${index}`);
  const beforeFatigue = Number(student.development?.fatigue || 0);

  if (plan.type === 'rest') {
    const nextFatigue = clamp(beforeFatigue - 18, 0, 100);
    student = {
      ...student,
      development: { ...student.development, fatigue: nextFatigue, blocks: Number(student.development?.blocks || 0) + 1 }
    };
    return {
      student,
      result: {
        studentId: student.id,
        name: student.name,
        type: 'rest',
        label: 'Rest & Recovery',
        narrative: `${student.name} backs off intensive drills and finishes the block fresher.`,
        fatigueBefore: Math.round(beforeFatigue),
        fatigueAfter: Math.round(nextFatigue)
      }
    };
  }

  if (plan.type === 'handsigns') {
    const before = Number(student.development?.handSignSpeed || 50);
    const aptitude = handSignAptitudeStudent(student);
    const gained = handSignGain(before, aptitude, beforeFatigue, rng, handSignMentorFactor(run.jonin, activeMentor));
    const after = clamp(before + gained, 20, 100);
    const nextFatigue = clamp(beforeFatigue + 9, 0, 100);
    student = {
      ...student,
      development: {
        ...student.development,
        handSignSpeed: after,
        handSignTrainingXp: Number(student.development?.handSignTrainingXp || 0) + gained,
        fatigue: nextFatigue,
        blocks: Number(student.development?.blocks || 0) + 1
      }
    };
    return {
      student,
      result: {
        studentId: student.id,
        name: student.name,
        type: 'handsigns',
        label: 'Hand Sign Drills',
        handSignBefore: Math.round(before),
        handSignAfter: Math.round(after),
        gained: Number(gained.toFixed(1)),
        fatigueBefore: Math.round(beforeFatigue),
        fatigueAfter: Math.round(nextFatigue),
        narrative: `${student.name} drills seal transitions for speed and consistency. Hand Sign Speed improves from ${Math.round(before)} to ${Math.round(after)}.`
      }
    };
  }

  const technique = techniqueByLabel(plan.techniqueLabel);
  const known = practiceRowsForStudent(student).some(row => row.label === technique?.label);
  if (!technique || !known) {
    return studentPracticeResult(student, run, { type: 'handsigns' }, index, activeMentor);
  }

  const beforeActor = studentActor(student);
  const beforeScore = proficiencyScoreForActor(beforeActor, technique) ?? 0;
  const beforeTier = proficiencyTier(beforeScore).label;
  const gained = practiceGainForStudent(student, run.jonin, technique, beforeScore, rng, activeMentor);
  const practiceXp = Number(student.development?.techniquePracticeXp?.[technique.label] || 0) + gained;
  const nextFatigue = clamp(beforeFatigue + 10, 0, 100);
  student = {
    ...student,
    development: {
      ...student.development,
      techniquePracticeXp: {
        ...student.development.techniquePracticeXp,
        [technique.label]: practiceXp
      },
      fatigue: nextFatigue,
      blocks: Number(student.development?.blocks || 0) + 1
    }
  };
  const afterScore = proficiencyScoreForActor(studentActor(student), technique) ?? beforeScore;
  const afterTier = proficiencyTier(afterScore).label;
  const mentorNote = activeMentor && getJoninKnownTechniqueLabels(run.jonin).includes(technique.label)
    ? ' Direct correction from the Jonin accelerates the practice.'
    : '';

  return {
    student,
    result: {
      studentId: student.id,
      name: student.name,
      type: 'technique',
      label: 'Technique Practice',
      techniqueLabel: technique.label,
      scoreBefore: beforeScore,
      scoreAfter: afterScore,
      tierBefore: beforeTier,
      tierAfter: afterTier,
      gained: Number(gained.toFixed(1)),
      fatigueBefore: Math.round(beforeFatigue),
      fatigueAfter: Math.round(nextFatigue),
      narrative: `${student.name} repeatedly drills ${technique.label}, improving execution from ${beforeTier} ${beforeScore}% to ${afterTier} ${afterScore}%.${mentorNote}`
    }
  };
}

function resolveJoninPlan(joninInput, run, plan) {
  let jonin = joninInput;
  const rng = rngFromSeed(`${run.seed}|m33d|${run.trainingBlock}|jonin|${plan.type}|${plan.techniqueLabel || 'none'}`);

  if (plan.type === 'handsigns') {
    const before = Number(jonin.handSignSpeed || 78);
    const priority = joninAttribute(jonin, 'Control');
    const agility = joninAttribute(jonin, 'Agility');
    const aptitude = priority * 0.7 + agility * 0.3;
    const gained = handSignGain(before, aptitude, 0, rng, 1);
    const after = clamp(before + gained, 20, 100);
    jonin = {
      ...jonin,
      handSignSpeed: after,
      handSignTrainingXp: Number(jonin.handSignTrainingXp || 0) + gained
    };
    return {
      jonin,
      result: {
        type: 'handsigns',
        label: 'Jonin Hand Sign Drills',
        handSignBefore: Math.round(before),
        handSignAfter: Math.round(after),
        gained: Number(gained.toFixed(1)),
        narrative: `The Jonin spends the block refining seal transitions. Hand Sign Speed improves from ${Math.round(before)} to ${Math.round(after)}.`
      }
    };
  }

  if (plan.type === 'technique') {
    const technique = techniqueByLabel(plan.techniqueLabel);
    const known = practiceRowsForJonin(jonin).some(row => row.label === technique?.label);
    if (technique && known) {
      const beforeScore = proficiencyScoreForActor(joninActor(jonin), technique) ?? 0;
      const beforeTier = proficiencyTier(beforeScore).label;
      const gained = practiceGainForJonin(jonin, technique, beforeScore, rng);
      jonin = {
        ...jonin,
        techniquePracticeXp: {
          ...jonin.techniquePracticeXp,
          [technique.label]: Number(jonin.techniquePracticeXp?.[technique.label] || 0) + gained
        }
      };
      const afterScore = proficiencyScoreForActor(joninActor(jonin), technique) ?? beforeScore;
      const afterTier = proficiencyTier(afterScore).label;
      return {
        jonin,
        result: {
          type: 'technique',
          label: 'Jonin Technique Practice',
          techniqueLabel: technique.label,
          scoreBefore: beforeScore,
          scoreAfter: afterScore,
          tierBefore: beforeTier,
          tierAfter: afterTier,
          gained: Number(gained.toFixed(1)),
          narrative: `The Jonin devotes personal practice time to ${technique.label}, moving from ${beforeTier} ${beforeScore}% to ${afterTier} ${afterScore}%.`
        }
      };
    }
  }

  return {
    jonin,
    result: {
      type: 'mentor',
      label: 'Active Mentorship',
      narrative: 'The Jonin spends the block correcting technique mechanics and hand-sign form with the participating Genin.'
    }
  };
}

function compactHistory(report) {
  return {
    dayStart: report.dayStart,
    dayEnd: report.dayEnd,
    jonin: report.joninResult?.label || null,
    students: report.results.map(result => ({ studentId: result.studentId, label: result.label, techniqueLabel: result.techniqueLabel || null }))
  };
}

export function resolveMasteryTrainingBlock(runInput, plansInput = {}) {
  const blocked = campaignDowntimeReason(runInput);
  if (blocked) throw new Error(blocked);
  const run = ensureMasteryTrainingState(ensureHospitalCareState(runInput));
  const plans = {
    jonin: plansInput.jonin || { type: 'mentor' },
    students: plansInput.students || {}
  };
  const joninAvailable = !campaignFighterUnavailable(run.jonin);
  const activeMentor = joninAvailable && plans.jonin.type === 'mentor';

  const joninResolution = joninAvailable ? resolveJoninPlan(run.jonin, run, plans.jonin) : { jonin: run.jonin, result: null };
  const results = [];
  const squad = run.squad.map((student, index) => {
    if (campaignFighterUnavailable(student)) return student;
    const rows = practiceRowsForStudent(student);
    const fallback = rows.length ? { type: 'technique', techniqueLabel: rows[0].label } : { type: 'handsigns' };
    const plan = plans.students[student.id] || fallback;
    const resolved = studentPracticeResult(student, run, plan, index, activeMentor);
    results.push(resolved.result);
    return resolved.student;
  });

  const report = {
    dayStart: run.day,
    dayEnd: run.day + 4,
    joninResult: joninResolution.result,
    results,
    mentorActive: activeMentor
  };

  const previous = run.masteryTraining;
  const updatedRun = {
    ...run,
    jonin: joninResolution.jonin,
    squad,
    day: run.day + 5,
    trainingBlock: Number(run.trainingBlock || 0) + 1,
    masteryTraining: {
      ...previous,
      blocksCompleted: Number(previous.blocksCompleted || 0) + 1,
      history: [...(previous.history || []), compactHistory(report)].slice(-MAX_HISTORY),
      lastResult: report
    },
    lastTraining: {
      type: 'Mastery Training',
      results,
      joninResult: joninResolution.result,
      dayStart: run.day,
      dayEnd: run.day + 4
    }
  };

  return { run: ensureHospitalCareState(updatedRun), report };
}

