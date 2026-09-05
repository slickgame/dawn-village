import { rngFromSeed } from './generator.js';

export const TRAINING_ACTIVITIES = [
  { id: 'physical', label: 'Physical Conditioning', description: 'Build strength and endurance.', focus: ['Strength','Vitality'], aptitude: 'growth', fatigue: 12 },
  { id: 'agility', label: 'Agility Drills', description: 'Footwork, reactions, and movement.', focus: ['Agility'], aptitude: 'growth', fatigue: 10 },
  { id: 'chakra', label: 'Chakra Conditioning', description: 'Expand usable chakra reserves.', focus: ['Chakra'], aptitude: 'growth', fatigue: 9 },
  { id: 'control', label: 'Chakra Control', description: 'Precision, efficiency, and fine chakra work.', focus: ['Control'], aptitude: 'growth', fatigue: 8 },
  { id: 'ninjutsu', label: 'Ninjutsu Practice', description: 'Technique execution and chakra application.', focus: ['Ninjutsu'], aptitude: 'discipline', fatigue: 9 },
  { id: 'taijutsu', label: 'Taijutsu Practice', description: 'Sparring, strikes, defense, and movement.', focus: ['Taijutsu'], aptitude: 'discipline', fatigue: 12 },
  { id: 'genjutsu', label: 'Genjutsu Practice', description: 'Illusion theory, perception, and mental control.', focus: ['Genjutsu'], aptitude: 'discipline', fatigue: 8 },
  { id: 'tools', label: 'Tool Practice', description: 'Kunai, shuriken, wire, and field equipment.', focus: ['Ninja Tools'], aptitude: 'specialty', fatigue: 8 },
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

export function ensureDevelopment(student) {
  return {
    ...student,
    development: {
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
    day: run.day ?? 1,
    trainingBlock: run.trainingBlock ?? 0,
    teamwork: run.teamwork ?? 0,
    squad: run.squad.map(ensureDevelopment)
  };
}

function mentorModifier(jonin, activity) {
  let growth = 1;
  let evidence = 1;
  let fatigue = 1;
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

function addEvidence(student, activity, aptitude, amount) {
  const key = discoveryKey(activity);
  if (!key) return { student, discovery: null };
  const previous = student.development.evidence[key] ?? 0;
  const next = previous + amount;
  const oldStatus = student.development.discoveries[key]?.status ?? 'Unknown';
  let status = oldStatus;
  if (next >= 90) status = 'Confirmed';
  else if (next >= 42 && oldStatus === 'Unknown') status = 'Suspected';
  const updated = {
    ...student,
    development: {
      ...student.development,
      evidence: { ...student.development.evidence, [key]: next },
      discoveries: {
        ...student.development.discoveries,
        [key]: { status, read: qualityLabel(aptitude), label: activity.label }
      }
    }
  };
  if (status !== oldStatus) return { student: updated, discovery: { key, status, read: qualityLabel(aptitude), label: activity.label } };
  return { student: updated, discovery: null };
}

function applyGrowth(student, activity, aptitude, rng, modifier) {
  if (activity.aptitude === 'rest' || activity.aptitude === 'affinity') return { student, gain: 0 };
  const fatiguePenalty = 1 - Math.min(student.development.fatigue, 80) / 160;
  const aptitudeFactor = 0.55 + aptitude / 120;
  const base = 1.2 + rng() * 1.4;
  const gain = base * aptitudeFactor * fatiguePenalty * modifier.growth;

  if (activity.aptitude === 'growth') {
    const hidden = { ...student.hidden, attributes: { ...student.hidden.attributes } };
    activity.focus.forEach(key => {
      hidden.attributes[key] = clamp(hidden.attributes[key] + gain / activity.focus.length, 20, 99);
    });
    const visible = { ...student.visible, attributes: { ...student.visible.attributes } };
    activity.focus.forEach(key => { if (visible.attributes[key] !== 'Unknown') visible.attributes[key] = currentAssessment(hidden.attributes[key]); });
    return { student: { ...student, hidden, visible }, gain };
  }
  return { student, gain };
}

function trainingNarrative(student, activity, aptitude, rng) {
  if (activity.id === 'rest') return `${student.name} takes the block lightly and returns noticeably fresher.`;
  if (activity.id === 'affinity') return `${student.name}'s chakra test reacts clearly: ${student.hidden.affinity}.`;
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

function resolveStudent(studentInput, activity, run, index) {
  let student = ensureDevelopment(studentInput);
  const rng = rngFromSeed(`${run.seed}|m2|${run.trainingBlock}|${student.id}|${activity.id}|${index}`);
  const mod = mentorModifier(run.jonin, activity);
  const beforeFatigue = student.development.fatigue;

  if (activity.id === 'affinity') {
    const visible = { ...student.visible, affinity: student.hidden.affinity };
    student = { ...student, visible, development: { ...student.development, blocks: student.development.blocks + 1, fatigue: clamp(beforeFatigue + 3, 0, 100) } };
    return { student, result: { studentId: student.id, activity: activity.label, narrative: trainingNarrative(student, activity, 50, rng), discoveries: [{ key:'affinity', status:'Confirmed', read:student.hidden.affinity, label:'Natural Affinity' }], fatigue: Math.round(student.development.fatigue) } };
  }

  if (activity.id === 'rest') {
    student = { ...student, development: { ...student.development, fatigue: clamp(beforeFatigue - 18, 0, 100), blocks: student.development.blocks + 1 } };
    return { student, result: { studentId: student.id, activity: activity.label, narrative: trainingNarrative(student, activity, 50, rng), discoveries: [], fatigue: Math.round(student.development.fatigue) } };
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
  const narrative = trainingNarrative(student, activity, aptitude, rng);
  return { student, result: { studentId: student.id, activity: activity.label, narrative, discoveries, fatigue: Math.round(student.development.fatigue) } };
}

function resolveSquadDrill(run, squadActivity) {
  if (!squadActivity || squadActivity.id === 'none') return { teamworkGain: 0, note: 'No formal squad drill was scheduled.' };
  const base = squadActivity.id === 'formation' ? 3 : squadActivity.id === 'survival' ? 2 : 2;
  const mentor = run.jonin.mentorStyle === 'Adaptive' || run.jonin.mentorStyle === 'Patient' ? 1 : 0;
  return { teamworkGain: base + mentor, note: `${squadActivity.label} improved the squad's shared routines and familiarity.` };
}

export function resolveTrainingBlock(runInput, plans, squadActivityId = 'formation') {
  const run = ensureRunDevelopment(runInput);
  const results = [];
  const squad = run.squad.map((student, index) => {
    const activity = TRAINING_ACTIVITIES.find(a => a.id === plans[student.id]) || TRAINING_ACTIVITIES[0];
    const resolved = resolveStudent(student, activity, run, index);
    results.push(resolved.result);
    return resolved.student;
  });
  const squadActivity = SQUAD_ACTIVITIES.find(a => a.id === squadActivityId) || SQUAD_ACTIVITIES[0];
  const squadResult = resolveSquadDrill(run, squadActivity);
  const updatedSquad = squad.map(student => ({
    ...student,
    development: {
      ...student.development,
      fatigue: clamp(student.development.fatigue + (squadActivity.id === 'sparring' ? 5 : squadActivity.id === 'survival' ? 3 : squadActivity.id === 'formation' ? 2 : -2), 0, 100)
    }
  }));
  return {
    run: {
      ...run,
      day: run.day + 5,
      trainingBlock: run.trainingBlock + 1,
      teamwork: run.teamwork + squadResult.teamworkGain,
      squad: updatedSquad,
      lastTraining: { results, squadActivity: squadActivity.label, squadNote: squadResult.note, completedDay: run.day + 5 }
    },
    report: { results, squadActivity: squadActivity.label, squadNote: squadResult.note, completedDay: run.day + 5 }
  };
}

export function getDiscoveryRows(student) {
  const discoveries = student.development?.discoveries || {};
  return Object.values(discoveries).filter(d => d.status !== 'Unknown');
}
