import {attributeGain,ensureAttributeGrowth} from './attributeGrowth.js';
import { rngFromSeed } from './generator.js';
import { campaignDowntimeReason, campaignFighterUnavailable, ensureHospitalCareState } from './hospitalCare.js';
import {
  ensureJoninTechniqueLearning,
  ensureStudentTechniqueLearning,
  resolveJoninInstruction
} from './techniqueLearning.js';

export const TRAINING_ACTIVITIES = [
  { id: 'physical', label: 'Physical Conditioning', description: 'Build strength and endurance.', focus: ['Strength','Vitality'], aptitude: 'growth', fatigue: 12 },
  { id: 'agility', label: 'Agility Drills', description: 'Footwork, reactions, and movement.', focus: ['Agility'], aptitude: 'growth', fatigue: 10 },
  { id: 'chakra', label: 'Chakra Conditioning', description: 'Expand usable chakra reserves.', focus: ['Chakra'], aptitude: 'growth', fatigue: 9 },
  { id: 'control', label: 'Chakra Control', description: 'Precision, efficiency, and fine chakra work.', focus: ['Control'], aptitude: 'growth', fatigue: 8 },
  { id: 'ninjutsu', label: 'Ninjutsu Practice', description: 'Technique execution and chakra application.', focus: ['Ninjutsu'], aptitude: 'discipline', fatigue: 9 },
  { id: 'taijutsu', label: 'Taijutsu Practice', description: 'Sparring, strikes, defense, and movement.', focus: ['Taijutsu'], aptitude: 'discipline', fatigue: 12 },
  { id: 'genjutsu', label: 'Genjutsu Practice', description: 'Illusion theory, perception, and mental control.', focus: ['Genjutsu'], aptitude: 'discipline', fatigue: 8 },
  { id: 'tools', label: 'Tool Practice', description: 'Kunai, shuriken, wire, and field equipment.', focus: ['Ninja Tools'], aptitude: 'specialty', fatigue: 8 },
  { id: 'instruction', label: 'Technique Instruction', description: 'Work toward learning one technique your Jonin personally knows.', focus: [], aptitude: 'instruction', fatigue: 10 },
  { id: 'affinity', label: 'Affinity Testing', description: 'Identify the student’s natural chakra affinity.', focus: [], aptitude: 'affinity', fatigue: 3 },
  { id: 'rest', label: 'Rest & Recovery', description: 'Reduce fatigue instead of training.', focus: [], aptitude: 'rest', fatigue: -18 }
];

export const SQUAD_ACTIVITIES = [
  { id: 'formation', label: 'Formation Drills', description: 'Practice spacing, signals, and protecting teammates.' },
  { id: 'survival', label: 'Survival Exercise', description: 'Navigation, observation, and operating as a team.' },
  { id: 'sparring', label: 'Squad Sparring', description: 'Controlled live practice with the entire squad.' },
  { id: 'none', label: 'No Squad Drill', description: 'Leave the final day open for recovery and personal study.' }
];

function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

function qualityLabel(v) {
  if (v >= 82) return 'Exceptional';
  if (v >= 68) return 'High';
  if (v >= 50) return 'Moderate';
  return 'Limited';
}

function currentAssessment(value) {
  if (value >= 68) return 'Excellent';
  if (value >= 58) return 'Good';
  if (value >= 48) return 'Average';
  if (value >= 38) return 'Below Average';
  return 'Poor';
}

export function ensureDevelopment(studentInput) {
  const student = ensureStudentTechniqueLearning(studentInput);
  return {
    ...student,
    development: {
      ...student.development,
      fatigue: student.development?.fatigue ?? 0,
      blocks: student.development?.blocks ?? 0,
      discoveries: student.development?.discoveries ?? {},
      evidence: student.development?.evidence ?? {},
      history: student.development?.history ?? []
    }
  };
}

export function ensureRunDevelopment(run) {
  if (!run) return run;
  return {
    ...run,
    jonin: ensureJoninTechniqueLearning(run.jonin),
    day: run.day ?? 1,
    trainingBlock: run.trainingBlock ?? 0,
    teamwork: run.teamwork ?? 0,
    squad: run.squad.map(s=>ensureDevelopment(ensureAttributeGrowth(s)))
  };
}

function mentorModifier(jonin, activity) {
  let growth = 1;
  let evidence = 1;
  let fatigue = 1;

  if (!jonin) return { growth, evidence, fatigue };

  if (activity.aptitude === 'discipline') {
    if (activity.focus[0] === jonin.primary) growth += 0.18;
    if (activity.focus[0] === jonin.secondary) growth += 0.08;
  }
  if (activity.id === 'tools' && jonin.specialty === 'Ninja Tools') growth += 0.15;
  if (jonin.mentorStyle === 'Demanding') { growth += 0.12; fatigue += 0.2; }
  if (jonin.mentorStyle === 'Patient') { evidence += 0.18; fatigue -= 0.08; }
  if (jonin.mentorStyle === 'Protective') fatigue -= 0.12;
  if (jonin.mentorStyle === 'Independent') growth += 0.05;
  if (jonin.mentorStyle === 'Adaptive') evidence += 0.12;

  return { growth, evidence, fatigue };
}

function getAptitude(student, activity) {
  const hidden = student.hidden;
  if (activity.aptitude === 'growth') {
    return Math.round(activity.focus.reduce((sum, key) => sum + (hidden.growth[key] ?? 50), 0) / activity.focus.length);
  }
  if (activity.aptitude === 'discipline') return hidden.disciplineAptitudes[activity.focus[0]] ?? 50;
  if (activity.aptitude === 'specialty') return hidden.specialtyAptitudes[activity.focus[0]] ?? 50;
  return 50;
}

function discoveryKey(activity) {
  if (activity.aptitude === 'growth') return `growth:${activity.focus.join('+')}`;
  if (activity.aptitude === 'discipline') return `discipline:${activity.focus[0]}`;
  if (activity.aptitude === 'specialty') return `specialty:${activity.focus[0]}`;
  return null;
}

function discoveryLabel(activity) {
  if (activity.aptitude === 'growth') {
    if (activity.focus.length === 1) return `${activity.focus[0]} Development`;
    return `${activity.focus.join(' / ')} Development`;
  }
  if (activity.aptitude === 'discipline') return `${activity.focus[0]} Aptitude`;
  if (activity.aptitude === 'specialty') return `${activity.focus[0]} Aptitude`;
  return activity.label;
}

function addEvidence(student, activity, aptitude, amount) {
  const key = discoveryKey(activity);
  if (!key) return { student, discovery: null, previousStatus: 'Unknown', status: 'Unknown', evidence: 0 };

  const previous = student.development.evidence[key] ?? 0;
  const next = previous + amount;
  const oldStatus = student.development.discoveries[key]?.status ?? 'Unknown';
  let status = oldStatus;

  if (next >= 90) status = 'Confirmed';
  else if (next >= 42 && oldStatus === 'Unknown') status = 'Suspected';

  const label = discoveryLabel(activity);
  const entry = { status, read: qualityLabel(aptitude), label };
  const updated = {
    ...student,
    development: {
      ...student.development,
      evidence: { ...student.development.evidence, [key]: next },
      discoveries: { ...student.development.discoveries, [key]: entry }
    }
  };

  const discovery = status !== oldStatus ? { key, ...entry } : null;
  return { student: updated, discovery, previousStatus: oldStatus, status, evidence: next };
}

function applyGrowth(student, activity, aptitude, rng, modifier) {
  if (activity.aptitude === 'rest' || activity.aptitude === 'affinity' || activity.aptitude === 'instruction') return { student, gain: 0 };

  const fatiguePenalty = 1 - Math.min(student.development.fatigue, 80) / 160;
  const aptitudeFactor = 0.55 + aptitude / 120;
  const base = 1.2 + rng() * 1.4;
  const gain = base * aptitudeFactor * fatiguePenalty * modifier.growth;

  if (activity.aptitude === 'growth') {
    const hidden = { ...student.hidden, attributes: { ...student.hidden.attributes } };
    activity.focus.forEach(key => {
      hidden.attributes[key] = attributeGain(student,key,gain / activity.focus.length).after;
    });

    const visible = { ...student.visible, attributes: { ...student.visible.attributes } };
    activity.focus.forEach(key => {
      if (visible.attributes[key] !== 'Unknown') visible.attributes[key] = currentAssessment(hidden.attributes[key]);
    });

    return { student: { ...student, hidden, visible }, gain:activity.focus.reduce((n,k)=>n+hidden.attributes[k]-student.hidden.attributes[k],0) };
  }

  return { student, gain };
}

function baseTrainingNarrative(student, activity, aptitude, rng) {
  const q = qualityLabel(aptitude);
  if (q === 'Exceptional') return `${student.name} adapts unusually quickly to ${activity.label.toLowerCase()}, making progress well beyond what the starting record suggested.`;
  if (q === 'High') return `${student.name} shows strong instincts during ${activity.label.toLowerCase()} and improves quickly once the drills become demanding.`;
  if (q === 'Moderate') return `${student.name} makes steady progress in ${activity.label.toLowerCase()} without a dramatic breakthrough.`;

  const variants = [
    `${student.name} struggles to make the exercise feel natural, though repeated practice produces some progress.`,
    `${student.name} completes the work but needs more correction than the others during ${activity.label.toLowerCase()}.`
  ];
  return variants[Math.floor(rng() * variants.length)];
}

function trainingNarrative(student, activity, aptitude, rng, evidenceContext = null) {
  if (activity.id === 'rest') return `${student.name} takes the block lightly and returns noticeably fresher.`;
  if (activity.id === 'affinity') return `${student.name}'s chakra test reacts clearly: ${student.hidden.affinity}.`;

  const q = qualityLabel(aptitude);
  const label = discoveryLabel(activity).toLowerCase();

  if (evidenceContext?.previousStatus === 'Suspected' && evidenceContext.status === 'Confirmed') {
    if (q === 'Limited') return `${student.name} continues to need unusual amounts of correction. Repeated results now confirm that ${label} is a difficult area for them.`;
    return `${student.name} repeats the earlier pattern under harder drills. The consistency is now strong enough to confirm ${q.toLowerCase()} ${label}.`;
  }

  if (evidenceContext?.status === 'Confirmed') {
    if (q === 'Limited') return `${student.name} continues to find ${activity.label.toLowerCase()} difficult, reinforcing the confirmed assessment of limited ${label}.`;
    return `${student.name} continues to progress in line with the confirmed assessment of ${q.toLowerCase()} ${label}.`;
  }

  if (evidenceContext?.status === 'Suspected') {
    if (evidenceContext.previousStatus === 'Unknown') {
      return `${baseTrainingNarrative(student, activity, aptitude, rng)} The pattern is now strong enough to form an initial assessment.`;
    }
    return `${baseTrainingNarrative(student, activity, aptitude, rng)} This reinforces your earlier suspicion, but more evidence is still needed.`;
  }

  const base = baseTrainingNarrative(student, activity, aptitude, rng);
  if (q === 'High' || q === 'Exceptional' || q === 'Limited') {
    return `${base} The result is notable, but one block is not enough to draw a firm conclusion.`;
  }
  return `${base} No clear aptitude pattern has emerged yet.`;
}

function instructionNarrative(student, techniqueLabel, instruction) {
  if (instruction.error) return instruction.error;
  if (instruction.learned) return `${student.name} completes the training sequence and learns ${techniqueLabel}. The technique is now part of their usable repertoire.`;
  return `${student.name} spends the block drilling ${techniqueLabel} under the Jonin's direct instruction. Progress reaches ${instruction.progress}% toward a reliable field-ready version.`;
}

function resolveStudent(studentInput, activity, run, mentor, index, instructionTechniqueLabel = null) {
  let student = ensureDevelopment(studentInput);
  const rng = rngFromSeed(`${run.seed}|m2|${run.trainingBlock}|${student.id}|${activity.id}|${instructionTechniqueLabel || 'none'}|${index}`);
  const mod = mentorModifier(mentor, activity);
  const beforeFatigue = student.development.fatigue;

  if (activity.id === 'instruction') {
    if (!mentor) return {
      student,
      result: {
        studentId: student.id,
        activity: activity.label,
        narrative: 'The Jōnin was unavailable to teach during this block.',
        discoveries: [],
        fatigue: Math.round(beforeFatigue)
      }
    };
    const instruction = instructionTechniqueLabel
      ? resolveJoninInstruction(student, mentor, instructionTechniqueLabel, { roll: rng(), day: run.day + 5 })
      : { student, error: 'No technique was selected for instruction.', gained: 0, progress: 0, learned: false };
    student = instruction.student;
    student = {
      ...student,
      development: {
        ...student.development,
        blocks: student.development.blocks + 1,
        fatigue: clamp(beforeFatigue + activity.fatigue * mod.fatigue, 0, 100)
      }
    };
    return {
      student,
      result: {
        studentId: student.id,
        activity: activity.label,
        narrative: instructionNarrative(student, instructionTechniqueLabel || 'the selected technique', instruction),
        discoveries: instruction.learned && !instruction.alreadyKnown ? [{ key: `technique:${instructionTechniqueLabel}`, status: 'Learned', read: instructionTechniqueLabel, label: 'New Technique' }] : [],
        techniqueProgress: instructionTechniqueLabel ? { label: instructionTechniqueLabel, progress: Math.round(instruction.progress || 0), gained: Math.round(instruction.gained || 0), learned: !!instruction.learned } : null,
        fatigue: Math.round(student.development.fatigue)
      }
    };
  }

  if (activity.id === 'affinity') {
    const visible = { ...student.visible, affinity: student.hidden.affinity };
    student = {
      ...student,
      visible,
      development: {
        ...student.development,
        blocks: student.development.blocks + 1,
        fatigue: clamp(beforeFatigue + 3, 0, 100)
      }
    };
    return {
      student,
      result: {
        studentId: student.id,
        activity: activity.label,
        narrative: trainingNarrative(student, activity, 50, rng),
        discoveries: [{ key: 'affinity', status: 'Confirmed', read: student.hidden.affinity, label: 'Natural Affinity' }],
        fatigue: Math.round(student.development.fatigue)
      }
    };
  }

  if (activity.id === 'rest') {
    student = {
      ...student,
      development: {
        ...student.development,
        fatigue: clamp(beforeFatigue - 18, 0, 100),
        blocks: student.development.blocks + 1
      }
    };
    return {
      student,
      result: {
        studentId: student.id,
        activity: activity.label,
        narrative: trainingNarrative(student, activity, 50, rng),
        discoveries: [],
        fatigue: Math.round(student.development.fatigue)
      }
    };
  }

  const aptitude = getAptitude(student, activity);
  const grown = applyGrowth(student, activity, aptitude, rng, mod);
  student = grown.student;

  const evidenceGain = (18 + rng() * 18) * (0.65 + Math.abs(aptitude - 50) / 70) * mod.evidence;
  const evidenceResult = addEvidence(student, activity, aptitude, evidenceGain);
  student = evidenceResult.student;

  student = {
    ...student,
    development: {
      ...student.development,
      fatigue: clamp(beforeFatigue + activity.fatigue * mod.fatigue, 0, 100),
      blocks: student.development.blocks + 1
    }
  };

  const discoveries = evidenceResult.discovery ? [evidenceResult.discovery] : [];
  const narrative = trainingNarrative(student, activity, aptitude, rng, evidenceResult);

  return {
    student,
    result: {
      studentId: student.id,
      activity: activity.label,
      narrative,
      discoveries,
      fatigue: Math.round(student.development.fatigue)
    }
  };
}

function resolveSquadDrill(squadActivity, mentor, hasParticipants) {
  if (!squadActivity || squadActivity.id === 'none') {
    return { teamworkGain: 0, note: 'No formal squad drill was scheduled.' };
  }
  if (!hasParticipants) return { teamworkGain: 0, note: 'No Genin were available for the squad drill.' };

  const base = squadActivity.id === 'formation' ? 3 : squadActivity.id === 'survival' ? 2 : 2;
  const mentorBonus = mentor?.mentorStyle === 'Adaptive' || mentor?.mentorStyle === 'Patient' ? 1 : 0;
  return { teamworkGain: base + mentorBonus, note: `${squadActivity.label} improved the squad's shared routines and familiarity.` };
}

export function resolveTrainingBlock(runInput, plans, squadActivityId = 'formation', instructionSelections = {}) {
  const blocked = campaignDowntimeReason(runInput);
  if (blocked) throw new Error(blocked);
  const run = ensureRunDevelopment(ensureHospitalCareState(runInput));
  const mentor = campaignFighterUnavailable(run.jonin) ? null : run.jonin;
  const results = [];

  const squad = run.squad.map((student, index) => {
    if (campaignFighterUnavailable(student)) return student;
    const activity = TRAINING_ACTIVITIES.find(a => a.id === plans[student.id]) || TRAINING_ACTIVITIES[0];
    const resolved = resolveStudent(student, activity, run, mentor, index, instructionSelections[student.id] || null);
    results.push(resolved.result);
    return resolved.student;
  });

  const squadActivity = SQUAD_ACTIVITIES.find(a => a.id === squadActivityId) || SQUAD_ACTIVITIES[0];
  const squadResult = resolveSquadDrill(squadActivity, mentor, results.length > 0);

  const updatedSquad = squad.map(student => campaignFighterUnavailable(student) ? student : ({
    ...student,
    development: {
      ...student.development,
      fatigue: clamp(
        student.development.fatigue + (squadActivity.id === 'sparring' ? 5 : squadActivity.id === 'survival' ? 3 : squadActivity.id === 'formation' ? 2 : -2),
        0,
        100
      )
    }
  }));

  return {
    run: ensureHospitalCareState({
      ...run,
      day: run.day + 5,
      trainingBlock: run.trainingBlock + 1,
      teamwork: run.teamwork + squadResult.teamworkGain,
      squad: updatedSquad,
      lastTraining: {
        results,
        squadActivity: squadActivity.label,
        squadNote: squadResult.note,
        completedDay: run.day + 5
      }
    }),
    report: {
      results,
      squadActivity: squadActivity.label,
      squadNote: squadResult.note,
      completedDay: run.day + 5
    }
  };
}

export function getDiscoveryRows(student) {
  const discoveries = student.development?.discoveries || {};
  return Object.values(discoveries).filter(d => d.status !== 'Unknown');
}

