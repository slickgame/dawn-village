import { TERRAIN_FOLLOWUP_DRILLS, terrainFollowupDrillReason, trainTerrainFollowupDay } from './terrainFollowupLearning.js';
import { QUEUED_FUSION_DRILLS, queuedFusionDrillReason, trainQueuedFusionDay } from './queuedFusionLearning.js';
import {attributeGain,ensureAttributeGrowth} from './attributeGrowth.js';
import { ATTRIBUTES } from './gameData.js';
import { rngFromSeed } from './generator.js';
import { campaignDowntimeReason, campaignFighterUnavailable, ensureHospitalCareState } from './hospitalCare.js';

export const CORE_PROFICIENCIES = ['Ninjutsu', 'Taijutsu', 'Genjutsu', 'Hand Signs', 'Guard', 'Evasion'];

export const TRAINING_METHODS = [
  { id: 'solo', label: 'Solo', description: 'Independent practice. Safe and flexible, but less efficient than expert supervision.', growth: 0.9, evidence: 0.88, fatigue: 1 },
  { id: 'jonin', label: 'Jonin Supervised', description: 'Your Jonin personally coaches this session. Only one individual session can be supervised at a time.', growth: 1.16, evidence: 1.22, fatigue: 0.94 },
  { id: 'trainer', label: 'External Trainer', description: 'A specialist instructor supervises the session. Requires an available trainer.', growth: 1.2, evidence: 1.1, fatigue: 0.96 }
];

export const TRAINING_INTENSITIES = [
  { id: 'light', label: 'Light', description: 'Lower gains, much lower fatigue and injury pressure.', growth: 0.72, evidence: 0.86, fatigue: 0.55 },
  { id: 'standard', label: 'Standard', description: 'Balanced development and fatigue.', growth: 1, evidence: 1, fatigue: 1 },
  { id: 'hard', label: 'Hard', description: 'Faster progress, but fatigue and training-injury risk rise sharply.', growth: 1.24, evidence: 1.08, fatigue: 1.48 }
];

export const TRAINING_ACTIVITIES = [
  { id: 'vitality', label: 'Endurance Training', description: 'Conditioning, recovery work, and sustained physical output.', focus: ['Vitality'], aptitude: 'growth', fatigue: 11, category: 'attribute' },
  { id: 'strength', label: 'Strength Training', description: 'Power, grappling force, and heavy striking mechanics.', focus: ['Strength'], aptitude: 'growth', fatigue: 12, category: 'attribute' },
  { id: 'agility', label: 'Agility Drills', description: 'Footwork, acceleration, reactions, and movement.', focus: ['Agility'], aptitude: 'growth', fatigue: 10, category: 'attribute' },
  { id: 'chakra', label: 'Chakra Capacity Training', description: 'Expand usable chakra reserves and sustained output.', focus: ['Chakra'], aptitude: 'growth', fatigue: 9, category: 'attribute' },
  { id: 'control', label: 'Chakra Control', description: 'Precision, efficiency, stability, and delicate chakra work.', focus: ['Control'], aptitude: 'growth', fatigue: 8, category: 'attribute' },
  { id: 'perception', label: 'Perception Training', description: 'Observation, reactions, targeting, and threat recognition.', focus: ['Perception'], aptitude: 'growth', fatigue: 6, category: 'attribute' },
  { id: 'resolve', label: 'Resolve Training', description: 'Concentration, composure, mental resistance, and pressure drills.', focus: ['Resolve'], aptitude: 'growth', fatigue: 6, category: 'attribute' },

  { id: 'handSigns', label: 'Hand Sign Practice', description: 'Improve casting speed, sequence reliability, and interruption resistance.', focus: ['Hand Signs'], aptitude: 'proficiency', fatigue: 6, category: 'proficiency' },
  { id: 'guard', label: 'Guard Drills', description: 'Blocking, bracing, defensive posture, and protecting openings.', focus: ['Guard'], aptitude: 'proficiency', fatigue: 8, category: 'proficiency' },
  { id: 'evasion', label: 'Evasion Drills', description: 'Dodging, slipping attacks, repositioning, and defensive footwork.', focus: ['Evasion'], aptitude: 'proficiency', fatigue: 9, category: 'proficiency' },

  { id: 'ninjutsu', label: 'Ninjutsu Practice', description: 'Technique execution, chakra application, and ninjutsu fundamentals.', focus: ['Ninjutsu'], aptitude: 'discipline', fatigue: 9, category: 'discipline' },
  { id: 'taijutsu', label: 'Taijutsu Practice', description: 'Strikes, defense, movement, timing, and controlled sparring.', focus: ['Taijutsu'], aptitude: 'discipline', fatigue: 12, category: 'discipline' },
  { id: 'genjutsu', label: 'Genjutsu Practice', description: 'Illusion construction, perception, disruption, and mental control.', focus: ['Genjutsu'], aptitude: 'discipline', fatigue: 8, category: 'discipline' },

  { id: 'weapons', label: 'Weapon Arts Practice', description: 'Blades, staffs, projectiles, wire, tags, and field equipment.', focus: ['Weapon Arts'], aptitude: 'specialty', fatigue: 8, category: 'specialty' },
  { id: 'jutsuMastery', label: 'Technique Mastery', description: 'Practice one known technique to improve speed, reliability, efficiency, and power.', focus: [], aptitude: 'jutsu', fatigue: 9, category: 'technique', requiresTarget: true },
  { id: 'affinity', label: 'Affinity Testing', description: 'Identify the student’s natural chakra affinity.', focus: [], aptitude: 'affinity', fatigue: 3, category: 'discovery' },
  { id: 'rest', label: 'Rest & Recovery', description: 'Reduce fatigue instead of training.', focus: [], aptitude: 'rest', fatigue: -18, category: 'recovery' }
];

export const SQUAD_ACTIVITIES = [
  ...TERRAIN_FOLLOWUP_DRILLS,
  ...QUEUED_FUSION_DRILLS,
  { id:'firestorm-mentor', label:'Firestorm Mentor Lesson', description:'Requires an earned elemental mentor referral from three qualifying field reports. Two full days teach the recipe; Drill20 is still required. No component grants.', teamwork:0, fatigue:5, consumesDay:true },
  { id:'firestorm', label:'Firestorm Pair Drill', description:'Paid full-day elemental practice for rested Fire Wall / Vacuum Pull pairs. +3 pair Chemistry; rare breakthrough at35, then +5 recipe Drill/day. No free component techniques.', teamwork:0, fatigue:5, consumesDay:true },
  { id: 'formation', label: 'Formation Drills', description: 'Practice spacing, signals, and protecting teammates.', teamwork: 3, fatigue: 2, consumesDay: true },
  { id: 'defensive', label: 'Defensive Coordination', drillFocus: 'Guard', drillGain: 1, benefit: '+1 Guard proficiency per Genin', description: 'Practice covering allies, rotating defenders, and protecting vulnerable teammates.', teamwork: 4, fatigue: 4, consumesDay: true },
  { id: 'combination', retired: true, label: 'Combination Practice', description: 'Build timing for follow-ups, setups, and coordinated attacks.', teamwork: 4, fatigue: 5, consumesDay: true },
  { id: 'cover', retired: true, label: 'Cover & Interception', description: 'Train allies to step in, redirect pressure, and defend one another.', teamwork: 3, fatigue: 4, consumesDay: true },
  { id: 'rescue', retired: true, label: 'Rescue Drill', description: 'Practice extracting injured allies and stabilizing a collapsing formation.', teamwork: 3, fatigue: 4, consumesDay: true },
  { id: 'survival', label: 'Survival Exercise', drillFocus: 'Perception', drillGain: 0.5, benefit: '+0.5 Perception per Genin', description: 'Navigation, observation, and operating as a team away from village support.', teamwork: 2, fatigue: 4, consumesDay: true },
  { id: 'sparring', label: 'Squad Sparring', drillFocus: 'Taijutsu', drillGain: 1.5, benefit: '+1.5 Taijutsu proficiency per Genin', description: 'Controlled live practice with the entire squad.', teamwork: 2, fatigue: 7, consumesDay: true },
  { id: 'none', label: 'No Squad Drill', description: 'Use the day for individual training, recovery, or personal study.', teamwork: 0, fatigue: 0, consumesDay: false }
];

export const TEAMWORK_UNLOCKS = [
  { threshold: 10, id: 'coverAlly', label: 'Cover Ally' },
  { threshold: 18, id: 'rescue', retired: true, label: 'Rescue' },
  { threshold: 25, id: 'followUp', label: 'Follow-Up' },
  { threshold: 35, id: 'guardFormation', label: 'Guard Formation' },
  { threshold: 45, id: 'comboAttack', label: 'Combo Attack' }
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

export function getFatigueState(value) {
  if (value >= 100) return 'Forced Recovery';
  if (value >= 85) return 'Dangerously Exhausted';
  if (value >= 70) return 'Exhausted';
  if (value >= 50) return 'Fatigued';
  if (value >= 30) return 'Tired';
  return 'Fresh';
}

function fatigueGrowthMultiplier(value) {
  if (value >= 85) return 0.3;
  if (value >= 70) return 0.55;
  if (value >= 50) return 0.75;
  if (value >= 30) return 0.9;
  return 1;
}

function developmentRoomMultiplier(value, softCeiling = 68) {
  if (value <= 45) return 1.15;
  if (value <= softCeiling) return Math.max(0.72, 1.15 - (value - 45) * 0.018);
  return Math.max(0.16, 0.72 - (value - softCeiling) * 0.027);
}

function initialProficiency(student, key) {
  const attributes = student.hidden?.attributes || {};
  const disciplines = student.hidden?.disciplineAptitudes || {};
  if (key === 'Ninjutsu' || key === 'Taijutsu' || key === 'Genjutsu') {
    return clamp(Math.round((disciplines[key] ?? 50) * 0.55), 15, 55);
  }
  if (key === 'Hand Signs') return clamp(Math.round(((attributes.Control ?? 50) + (attributes.Agility ?? 50)) / 4), 15, 50);
  if (key === 'Guard') return clamp(Math.round(((attributes.Vitality ?? 50) + (attributes.Strength ?? 50)) / 4), 15, 50);
  if (key === 'Evasion') return clamp(Math.round(((attributes.Agility ?? 50) + (attributes.Perception ?? 50)) / 4), 15, 50);
  return 20;
}

function initialJutsuMastery(student) {
  const result = {};
  for (const technique of student.visible?.techniques || []) {
    result[technique] = ['Clone Technique', 'Transformation', 'Substitution'].includes(technique) ? 32 : 20;
  }
  return result;
}

function initialSpecialtyProficiencies(student) {
  const aptitudes = student.hidden?.specialtyAptitudes || {};
  const result = {};
  for (const key of Object.keys(aptitudes)) {
    result[key] = clamp(Math.round((aptitudes[key] ?? 50) * 0.42), 10, 45);
  }
  return result;
}

export function ensureDevelopment(student) {
  const existing = student.development || {};
  const proficiencies = { ...existing.proficiencies };
  for (const key of CORE_PROFICIENCIES) {
    if (!Number.isFinite(proficiencies[key])) proficiencies[key] = initialProficiency(student, key);
  }

  return {
    ...student,
    development: {
      ...existing,
      fatigue: existing.fatigue ?? 0,
      injury: existing.injury ?? null,
      injuries: existing.injuries ?? [],
      blocks: existing.blocks ?? 0,
      fieldExperience: existing.fieldExperience ?? 0,
      discoveries: existing.discoveries ?? {},
      evidence: existing.evidence ?? {},
      history: existing.history ?? [],
      proficiencies,
      specialtyProficiencies: { ...initialSpecialtyProficiencies(student), ...(existing.specialtyProficiencies || {}) },
      jutsuMastery: { ...initialJutsuMastery(student), ...(existing.jutsuMastery || {}) }
    }
  };
}

function pairKey(a, b) {
  return [a, b].sort().join('|');
}

function ensurePairSynergy(run) {
  const existing = run.teamSynergy?.pairs || {};
  const pairs = { ...existing };
  for (let a = 0; a < run.squad.length; a += 1) {
    for (let b = a + 1; b < run.squad.length; b += 1) {
      const key = pairKey(run.squad[a].id, run.squad[b].id);
      if (!Number.isFinite(pairs[key])) pairs[key] = 0;
    }
  }
  return pairs;
}

export function ensureRunDevelopment(run) {
  if (!run) return run;
  const squad = run.squad.map(s=>ensureDevelopment(ensureAttributeGrowth(s)));
  const base = {
    ...run,
    day: run.day ?? 1,
    trainingBlock: run.trainingBlock ?? 0,
    teamwork: run.teamwork ?? 0,
    trainers: run.trainers ?? [],
    squad
  };
  return {
    ...base,
    teamSynergy: {
      ...run.teamSynergy,
      pairs: ensurePairSynergy(base),
      unlocked: run.teamSynergy?.unlocked ?? []
    }
  };
}

function getMethod(id = 'solo') {
  return TRAINING_METHODS.find(entry => entry.id === id) || TRAINING_METHODS[0];
}

function getIntensity(id = 'standard') {
  return TRAINING_INTENSITIES.find(entry => entry.id === id) || TRAINING_INTENSITIES[1];
}

function mentorModifier(jonin, activity, methodId = 'solo') {
  if (methodId !== 'jonin') return { growth: 1, evidence: 1, fatigue: 1 };
  let growth = 1;
  let evidence = 1;
  let fatigue = 1;

  if (activity.aptitude === 'discipline') {
    if (activity.focus[0] === jonin.primary) growth += 0.18;
    if (activity.focus[0] === jonin.secondary) growth += 0.08;
  }

  if (activity.id === 'weapons' && ['Weapon Arts', 'Ninja Tools'].includes(jonin.specialty)) growth += 0.15;
  if (activity.id === 'control' && ['Medical Arts', 'Sealing Arts', 'Barrier Arts'].includes(jonin.specialty)) growth += 0.06;
  if (activity.id === 'perception' && jonin.specialty === 'Sensory Arts') growth += 0.1;
  if (activity.id === 'handSigns' && ['Sealing Arts', 'Barrier Arts'].includes(jonin.specialty)) growth += 0.08;

  if (jonin.mentorStyle === 'Demanding') { growth += 0.12; fatigue += 0.2; }
  if (jonin.mentorStyle === 'Patient') { evidence += 0.18; fatigue -= 0.08; }
  if (jonin.mentorStyle === 'Protective') fatigue -= 0.12;
  if (jonin.mentorStyle === 'Independent') growth += 0.05;
  if (jonin.mentorStyle === 'Adaptive') evidence += 0.12;

  return { growth, evidence, fatigue };
}

function proficiencyAptitude(student, key) {
  const growth = student.hidden?.growth || {};
  if (key === 'Hand Signs') return Math.round(((growth.Control ?? 50) + (growth.Agility ?? 50)) / 2);
  if (key === 'Guard') return Math.round(((growth.Vitality ?? 50) + (growth.Strength ?? 50)) / 2);
  if (key === 'Evasion') return Math.round(((growth.Agility ?? 50) + (growth.Perception ?? 50)) / 2);
  return 50;
}

function getAptitude(student, activity) {
  const hidden = student.hidden;
  if (activity.aptitude === 'growth') {
    return Math.round(activity.focus.reduce((sum, key) => sum + (hidden.growth[key] ?? 50), 0) / activity.focus.length);
  }
  if (activity.aptitude === 'discipline') return hidden.disciplineAptitudes[activity.focus[0]] ?? 50;
  if (activity.aptitude === 'specialty') return hidden.specialtyAptitudes[activity.focus[0]] ?? 50;
  if (activity.aptitude === 'proficiency') return proficiencyAptitude(student, activity.focus[0]);
  if (activity.aptitude === 'jutsu') return Math.round(((hidden.growth.Control ?? 50) + (hidden.growth.Chakra ?? 50)) / 2);
  return 50;
}

function discoveryKey(activity) {
  if (activity.aptitude === 'growth') return `growth:${activity.focus.join('+')}`;
  if (activity.aptitude === 'discipline') return `discipline:${activity.focus[0]}`;
  if (activity.aptitude === 'specialty') return `specialty:${activity.focus[0]}`;
  if (activity.aptitude === 'proficiency') return `proficiency:${activity.focus[0]}`;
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

  if (status !== oldStatus) {
    return { student: updated, discovery: { key, status, read: qualityLabel(aptitude), label: activity.label } };
  }
  return { student: updated, discovery: null };
}

function applyGrowth(student, activity, aptitude, rng, modifier, target = null) {
  if (activity.aptitude === 'rest' || activity.aptitude === 'affinity') return { student, gain: 0, focusGains: [] };

  const fatigueMultiplier = fatigueGrowthMultiplier(student.development.fatigue);
  const aptitudeFactor = 0.55 + aptitude / 120;
  const base = 1.1 + rng() * 1.25;
  const rawGain = base * aptitudeFactor * fatigueMultiplier * modifier.growth;
  const focusGains = [];

  if (activity.aptitude === 'growth') {
    const hidden = { ...student.hidden, attributes: { ...student.hidden.attributes } };
    const visible = { ...student.visible, attributes: { ...student.visible.attributes } };

    for (const key of activity.focus) {
      const current = hidden.attributes[key] ?? 50;
      const gain = (rawGain / activity.focus.length) * developmentRoomMultiplier(current, 68);
      hidden.attributes[key] = attributeGain(student,key,gain).after;
      if (visible.attributes[key] !== 'Unknown') visible.attributes[key] = currentAssessment(hidden.attributes[key]);
      focusGains.push({ key, gain: activity.aptitude === 'growth' ? hidden.attributes[key]-current : Math.max(0,Math.min(gain,100-current)) });
    }

    return { student: { ...student, hidden, visible }, gain: focusGains.reduce((n,x)=>n+x.gain,0), focusGains };
  }

  if (activity.aptitude === 'discipline' || activity.aptitude === 'proficiency') {
    const key = activity.focus[0];
    const proficiencies = { ...student.development.proficiencies };
    const current = proficiencies[key] ?? initialProficiency(student, key);
    const gain = rawGain * 1.22 * developmentRoomMultiplier(current, 72);
    proficiencies[key] = clamp(current + gain, 0, 100);
    focusGains.push({ key, gain: Math.max(0, Math.min(gain, (activity.aptitude === 'growth' ? 99 : 100) - current)) });

    return {
      student: { ...student, development: { ...student.development, proficiencies } },
      gain,
      focusGains
    };
  }

  if (activity.aptitude === 'specialty') {
    const key = activity.focus[0];
    const specialtyProficiencies = { ...student.development.specialtyProficiencies };
    const current = specialtyProficiencies[key] ?? 15;
    const gain = rawGain * 1.15 * developmentRoomMultiplier(current, 70);
    specialtyProficiencies[key] = clamp(current + gain, 0, 100);
    focusGains.push({ key, gain: Math.max(0, Math.min(gain, (activity.aptitude === 'growth' ? 99 : 100) - current)) });

    return {
      student: { ...student, development: { ...student.development, specialtyProficiencies } },
      gain,
      focusGains
    };
  }

  if (activity.aptitude === 'jutsu') {
    if (!target || !(student.visible?.techniques || []).includes(target)) return { student, gain: 0, focusGains: [] };
    const jutsuMastery = { ...student.development.jutsuMastery };
    const current = jutsuMastery[target] ?? 15;
    const gain = rawGain * 1.3 * developmentRoomMultiplier(current, 78);
    jutsuMastery[target] = clamp(current + gain, 0, 100);
    focusGains.push({ key: target, gain: Math.max(0, Math.min(gain, 100 - current)) });

    return {
      student: { ...student, development: { ...student.development, jutsuMastery } },
      gain,
      focusGains
    };
  }

  return { student, gain: 0, focusGains: [] };
}

function trainingNarrative(student, activity, aptitude, rng, target = null) {
  if (activity.id === 'rest') return `${student.name} takes the session lightly and returns noticeably fresher.`;
  if (activity.id === 'affinity') return `${student.name}'s chakra test reacts clearly: ${student.hidden.affinity}.`;
  if (activity.id === 'jutsuMastery' && target) return `${student.name} repeats ${target} until its execution becomes cleaner and more reliable.`;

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

function trainingInjuryRisk(fatigueBefore, activity, intensity) {
  if (activity.id === 'rest' || activity.id === 'affinity') return 0;
  let risk = 0;
  if (fatigueBefore >= 85) risk += 0.11;
  else if (fatigueBefore >= 70) risk += 0.055;
  else if (fatigueBefore >= 50) risk += 0.018;

  if (intensity.id === 'hard') risk += 0.025;
  if (activity.fatigue >= 11) risk += 0.008;
  return risk;
}

function sessionFatigue(activity, intensity, multiplier) {
  if (activity.id === 'rest') return activity.fatigue * (intensity.id === 'light' ? 1.15 : 1);
  return Math.max(0, activity.fatigue) * multiplier;
}

function resolveStudent(studentInput, activity, run, index, options = {}) {
  let student = ensureDevelopment(studentInput);
  const method = getMethod(options.method || 'solo');
  const intensity = getIntensity(options.intensity || 'standard');
  const target = options.target || null;
  const rng = rngFromSeed(`${run.seed}|training|${run.trainingBlock}|${run.day}|${student.id}|${activity.id}|${method.id}|${intensity.id}|${target || 'none'}|${index}`);
  const mentor = mentorModifier(run.jonin, activity, method.id);
  const modifier = {
    growth: method.growth * intensity.growth * mentor.growth,
    evidence: method.evidence * intensity.evidence * mentor.evidence,
    fatigue: method.fatigue * intensity.fatigue * mentor.fatigue
  };

  const beforeFatigue = student.development.fatigue;
  const fatigueDelta = sessionFatigue(activity, intensity, modifier.fatigue);

  if (activity.id === 'affinity') {
    const visible = { ...student.visible, affinity: student.hidden.affinity };
    student = {
      ...student,
      visible,
      development: {
        ...student.development,
        blocks: student.development.blocks + 1,
        fatigue: clamp(beforeFatigue + fatigueDelta, 0, 100)
      }
    };
    return {
      student,
      result: {
        studentId: student.id,
        activity: activity.label,
        method: method.label,
        intensity: intensity.label,
        narrative: trainingNarrative(student, activity, 50, rng),
        discoveries: [{ key: 'affinity', status: 'Confirmed', read: student.hidden.affinity, label: 'Natural Affinity' }],
        focusGains: [],
        fatigue: Math.round(student.development.fatigue),
        fatigueState: getFatigueState(student.development.fatigue),
        injury: null
      }
    };
  }

  if (activity.id === 'rest') {
    student = {
      ...student,
      development: {
        ...student.development,
        fatigue: clamp(beforeFatigue + fatigueDelta, 0, 100),
        blocks: student.development.blocks + 1
      }
    };
    return {
      student,
      result: {
        studentId: student.id,
        activity: activity.label,
        method: method.label,
        intensity: intensity.label,
        narrative: trainingNarrative(student, activity, 50, rng),
        discoveries: [],
        focusGains: [],
        fatigue: Math.round(student.development.fatigue),
        fatigueState: getFatigueState(student.development.fatigue),
        injury: null
      }
    };
  }

  const aptitude = getAptitude(student, activity);
  const grown = applyGrowth(student, activity, aptitude, rng, modifier, target);
  student = grown.student;

  const evidenceGain = (17 + rng() * 17) * (0.65 + Math.abs(aptitude - 50) / 70) * modifier.evidence;
  const evidenceResult = addEvidence(student, activity, aptitude, evidenceGain);
  student = evidenceResult.student;

  const injuryRisk = trainingInjuryRisk(beforeFatigue, activity, intensity);
  let injury = null;
  if (rng() < injuryRisk) injury = 'Minor Training Strain';

  student = {
    ...student,
    development: {
      ...student.development,
      fatigue: clamp(beforeFatigue + fatigueDelta, 0, 100),
      injury: injury || student.development.injury,
      injuries: injury ? [...student.development.injuries, { name: injury, day: run.day }] : student.development.injuries,
      blocks: student.development.blocks + 1
    }
  };

  const discoveries = evidenceResult.discovery ? [evidenceResult.discovery] : [];
  return {
    student,
    result: {
      studentId: student.id,
      activity: activity.label,
      method: method.label,
      intensity: intensity.label,
      narrative: trainingNarrative(student, activity, aptitude, rng, target),
      discoveries,
      focusGains: grown.focusGains,
      fatigue: Math.round(student.development.fatigue),
      fatigueState: getFatigueState(student.development.fatigue),
      injury
    }
  };
}

function updatedUnlocks(teamwork, existing = []) {
  const unlocked = new Set(existing);
  for (const unlock of TEAMWORK_UNLOCKS) {
    if (teamwork >= unlock.threshold) unlocked.add(unlock.id);
  }
  return [...unlocked];
}

function applyPairSynergy(run, amount) {
  const pairs = { ...(run.teamSynergy?.pairs || {}) };
  const ids = run.squad.filter(student => !campaignFighterUnavailable(student)).map(student => student.id);
  for (let a = 0; a < ids.length; a += 1) {
    for (let b = a + 1; b < ids.length; b += 1) {
      const key = pairKey(ids[a], ids[b]);
      pairs[key] = clamp((pairs[key] || 0) + amount, 0, 100);
    }
  }
  return pairs;
}

function resolveSquadDrill(run, squadActivity) {
  if (!squadActivity || squadActivity.id === 'none') {
    return {
      teamworkGain: 0,
      pairGain: 0,
      fatigue: 0,
      note: 'No formal squad drill was scheduled.'
    };
  }

  const mentor = !campaignFighterUnavailable(run.jonin) &&
    (run.jonin.mentorStyle === 'Adaptive' || run.jonin.mentorStyle === 'Patient') ? 1 : 0;
  return {
    teamworkGain: squadActivity.teamwork + mentor,
    pairGain: Math.max(1, Math.round(squadActivity.teamwork / 2)),
    fatigue: squadActivity.fatigue,
    note: `${squadActivity.label} improved the squad's shared routines and familiarity.`
  };
}

export function getTrainingProjection(runInput, studentId, assignment = {}) {
  const run = ensureRunDevelopment(runInput);
  const student = run.squad.find(entry => entry.id === studentId);
  if (!student) return null;

  const activity = TRAINING_ACTIVITIES.find(entry => entry.id === assignment.activityId) || TRAINING_ACTIVITIES[0];
  const method = getMethod(assignment.method || 'solo');
  const intensity = getIntensity(assignment.intensity || 'standard');
  const mentor = mentorModifier(run.jonin, activity, method.id);
  const fatigueDelta = sessionFatigue(activity, intensity, method.fatigue * intensity.fatigue * mentor.fatigue);
  const projectedFatigue = clamp(student.development.fatigue + fatigueDelta, 0, 100);

  const modifier = {growth: method.growth * intensity.growth * mentor.growth};
  const aptitude = getAptitude(student, activity);
  const low = applyGrowth(student, activity, aptitude, () => 0, modifier, assignment.target);
  const high = applyGrowth(student, activity, aptitude, () => 1, modifier, assignment.target);
  const projectedGains = low.focusGains.map((entry, index) => ({
    key: entry.key, min: entry.gain, max: high.focusGains[index]?.gain ?? entry.gain,
    unit: activity.aptitude === 'growth' ? 'attribute' : 'proficiency'
  }));
  return {
    activity,
    method,
    intensity,
    projectedGains,
    focus: activity.id === 'jutsuMastery' && assignment.target ? [assignment.target] : activity.focus,
    currentFatigue: Math.round(student.development.fatigue),
    projectedFatigue: Math.round(projectedFatigue),
    currentFatigueState: getFatigueState(student.development.fatigue),
    projectedFatigueState: getFatigueState(projectedFatigue),
    warning: projectedFatigue >= 85
      ? 'Dangerously exhausted: severe diminishing returns and elevated injury risk.'
      : projectedFatigue >= 70
        ? 'Exhausted: training efficiency will be substantially reduced.'
        : projectedFatigue >= 50
          ? 'Fatigued: development gains will begin to fall.'
          : null
  };
}

export function getTrainingScheduleProjection(runInput, schedule = []) {
  const run = ensureRunDevelopment(runInput);
  const fatigueByStudent = Object.fromEntries(run.squad.map(student => [student.id, student.development.fatigue]));
  const daily = [];
  let teamworkGain = 0;
  let joninDays = 0;

  for (let index = 0; index < 5; index += 1) {
    const day = schedule[index] || {};
    const roster = ensureHospitalCareState({ ...run, day: run.day + index,
      squad: run.squad.map(student => ({ ...student, development: { ...student.development, fatigue: fatigueByStudent[student.id] } })) });
    const available = roster.squad.filter(student => !campaignFighterUnavailable(student));
    const joninAvailable = !campaignFighterUnavailable(roster.jonin);
    const { squadActivity, errors, valid } = validateTrainingDay(roster, day.assignments, day.squadActivityId);
    const entries = [];

    if (squadActivity.consumesDay) {
      teamworkGain += resolveSquadDrill(roster, squadActivity).teamworkGain;
      for (const student of available) {
        const before = fatigueByStudent[student.id];
        const after = clamp(before + squadActivity.fatigue, 0, 100);
        fatigueByStudent[student.id] = after;
        entries.push({
          studentId: student.id,
          activity: squadActivity.label,
          before: Math.round(before),
          after: Math.round(after),
          state: getFatigueState(after)
        });
      }
    } else {
      for (const student of available) {
        const assignment = day.assignments?.[student.id];
        if (!assignment) continue;
        const activity = TRAINING_ACTIVITIES.find(entry => entry.id === assignment.activityId) || TRAINING_ACTIVITIES[0];
        const method = getMethod(assignment.method || 'solo');
        const intensity = getIntensity(assignment.intensity || 'standard');
        const mentor = mentorModifier(roster.jonin, activity, method.id);
        if (method.id === 'jonin' && joninAvailable) joninDays += 1;

        const before = fatigueByStudent[student.id];
        const delta = sessionFatigue(activity, intensity, method.fatigue * intensity.fatigue * mentor.fatigue);
        const after = clamp(before + delta, 0, 100);
        fatigueByStudent[student.id] = after;
        entries.push({
          studentId: student.id,
          activity: activity.label,
          method: method.label,
          intensity: intensity.label,
          before: Math.round(before),
          after: Math.round(after),
          state: getFatigueState(after)
        });
      }
    }

    daily.push({
      index,
      day: run.day + index,
      errors,
      valid,
      availableIds: available.map(student => student.id),
      joninAvailable,
      squadActivity: squadActivity.consumesDay ? squadActivity.label : null,
      entries
    });
  }

  return {
    startDay: run.day,
    endDay: run.day + 5,
    teamworkGain,
    joninDays,
    fatigueByStudent: Object.fromEntries(Object.entries(fatigueByStudent).map(([id, value]) => [id, Math.round(value)])),
    fatigueStateByStudent: Object.fromEntries(Object.entries(fatigueByStudent).map(([id, value]) => [id, getFatigueState(value)])),
    daily
  };
}

export function validateTrainingDay(runInput, assignments = {}, squadActivityId = 'none') {
  const run = ensureRunDevelopment(ensureHospitalCareState(runInput));
  const squadActivity = SQUAD_ACTIVITIES.find(entry => entry.id === squadActivityId) || SQUAD_ACTIVITIES.at(-1);
  const blocked = campaignDowntimeReason(run);
  if (blocked) return { valid: false, errors: [blocked], squadActivity, joninSupervisionCount: 0 };
  const errors = [];
  if(squadActivityId==='firestorm-mentor'&&!firestormMentorAvailable(run))errors.push('Firestorm Mentor Lesson requires an earned referral and an eligible rested pair.');
  if (squadActivity.recipeId) {
    const reason = terrainFollowupDrillReason(run, squadActivity.recipeId);
    if (reason) errors.push(reason);
  }
  if (squadActivity.fusionRecipeId) {
    const reason = queuedFusionDrillReason(run, squadActivity.fusionRecipeId);
    if (reason) errors.push(reason);
  }

  if (squadActivity.consumesDay) {
    return { valid: errors.length===0, errors, squadActivity, joninSupervisionCount: 0 };
  }

  let joninSupervisionCount = 0;
  for (const student of run.squad) {
    if (campaignFighterUnavailable(student)) continue;
    const assignment = assignments[student.id];
    if (!assignment) {
      errors.push(`${student.name} has no assignment.`);
      continue;
    }

    const activity = TRAINING_ACTIVITIES.find(entry => entry.id === assignment.activityId);
    if (!activity) errors.push(`${student.name} has an invalid training activity.`);
    if (activity?.requiresTarget && !assignment.target) errors.push(`${student.name}'s technique mastery session needs a target technique.`);
    if (assignment.method === 'jonin') {
      if (campaignFighterUnavailable(run.jonin)) errors.push('The Jōnin is unavailable to supervise training.');
      joninSupervisionCount += 1;
    }
    if (assignment.method === 'trainer' && !(run.trainers || []).length) errors.push(`${student.name} cannot use an external trainer because none are available.`);
  }

  if (joninSupervisionCount > 1) errors.push('The Jonin can personally supervise only one individual training session per day.');
  return { valid: errors.length === 0, errors, squadActivity, joninSupervisionCount };
}

export function resolveTrainingDay(runInput, assignments = {}, squadActivityId = 'none', dayIndex = 0) {
  let run = ensureRunDevelopment(ensureHospitalCareState(runInput));
  const validation = validateTrainingDay(run, assignments, squadActivityId);
  if (!validation.valid) throw new Error(validation.errors.join(' '));

  const squadActivity = validation.squadActivity;
  const results = [];

  if (squadActivity.consumesDay) {
    if (squadActivity.recipeId) run = trainTerrainFollowupDay(run, squadActivity.recipeId, run.day);
    if (squadActivity.fusionRecipeId) run = trainQueuedFusionDay(run, squadActivity.fusionRecipeId, run.day);
    const squadResult = resolveSquadDrill(run, squadActivity);
    const teamwork = run.teamwork + squadResult.teamworkGain;
    const squad = run.squad.map(student => {
      if (campaignFighterUnavailable(student)) return student;
      let trained = student;
      const key = squadActivity.drillFocus;
      const focusGains = [];
      if (key) {
        const attribute = key === 'Perception';
        const current = attribute ? student.hidden.attributes[key] : student.development.proficiencies[key];
        const value = attribute ? attributeGain(student,key,squadActivity.drillGain).after : Math.min(100,current+squadActivity.drillGain);
        focusGains.push({key, gain: value - current});
        trained = attribute
          ? {...student, hidden: {...student.hidden, attributes: {...student.hidden.attributes, [key]:value}}, visible: {...student.visible, attributes: {...student.visible.attributes, [key]:student.visible.attributes[key] === 'Unknown' ? 'Unknown' : currentAssessment(value)}}}
          : {...student, development: {...student.development, proficiencies: {...student.development.proficiencies, [key]:value}}};
      }
      trained = {...trained, development: {...trained.development,
        fatigue: clamp(student.development.fatigue + squadResult.fatigue, 0, 100),
        blocks: student.development.blocks + 1}};
      results.push({studentId:student.id, activity:squadActivity.label, narrative:squadActivity.benefit || 'Practiced squad formation and coordination.',
        focusGains, discoveries:[], fatigue:Math.round(trained.development.fatigue), fatigueState:getFatigueState(trained.development.fatigue)});
      return trained;
    });

    run = {
      ...run,
      day: run.day + 1,
      teamwork,
      squad,
      teamSynergy: {
        pairs: applyPairSynergy({ ...run, squad }, squadResult.pairGain),
        unlocked: updatedUnlocks(teamwork, run.teamSynergy?.unlocked)
      }
    };

    if(squadActivity.id==='firestorm')run=trainFirestormDay(run,run.day-1);
    if(squadActivity.id==='firestorm-mentor')run=trainFirestormMentorDay(run,run.day-1);
    run = ensureHospitalCareState(run);
    return {
      run,
      report: {
        dayIndex,
        day: run.day - 1,
        squadActivity: squadActivity.label,
        squadNote: squadActivity.recipeId ? run.terrainFollowupDrillNote :
          squadActivity.fusionRecipeId ? run.queuedFusionDrillNote :
          squadActivity.id.startsWith('firestorm') ? run.firestormTrainingNote : squadResult.note,
        results
      }
    };
  }

  const squad = run.squad.map((student, index) => {
    if (campaignFighterUnavailable(student)) return student;
    const assignment = assignments[student.id];
    const activity = TRAINING_ACTIVITIES.find(entry => entry.id === assignment.activityId) || TRAINING_ACTIVITIES[0];
    const resolved = resolveStudent(student, activity, run, index, assignment);
    results.push(resolved.result);
    return resolved.student;
  });

  run = ensureHospitalCareState({ ...run, day: run.day + 1, squad });
  return {
    run,
    report: {
      dayIndex,
      day: run.day - 1,
      squadActivity: 'Individual Training',
      squadNote: 'Each Genin completed the assigned personal development session.',
      results
    }
  };
}

export function resolveTrainingSchedule(runInput, schedule = []) {
  let run = ensureRunDevelopment(runInput);
  const dayReports = [];
  const startDay = run.day;

  for (let index = 0; index < 5; index += 1) {
    const day = schedule[index] || {};
    const resolved = resolveTrainingDay(run, day.assignments || {}, day.squadActivityId || 'none', index);
    run = resolved.run;
    dayReports.push(resolved.report);
  }

  const results = dayReports.flatMap(day => day.results);
  const squadActivities = dayReports.filter(day => day.squadActivity !== 'Individual Training').map(day => day.squadActivity);
  run = {
    ...run,
    trainingBlock: run.trainingBlock + 1,
    lastTraining: {
      results,
      dayReports,
      squadActivity: squadActivities.length ? squadActivities.join(', ') : 'Individual Training',
      squadNote: 'The five-day plan is complete.',
      completedDay: startDay + 5
    }
  };

  return {
    run,
    report: {
      results,
      dayReports,
      squadActivity: run.lastTraining.squadActivity,
      squadNote: run.lastTraining.squadNote,
      completedDay: startDay + 5
    }
  };
}

/* Legacy M2A resolver retained while the new five-day planner UI is being
   replaced. It keeps old saves and the current prototype functional until
   TrainingPlanScreen switches to resolveTrainingSchedule. */
export function resolveTrainingBlock(runInput, plans, squadActivityId = 'formation') {
  const run = ensureRunDevelopment(runInput);
  const results = [];
  const squad = run.squad.map((student, index) => {
    const activity = TRAINING_ACTIVITIES.find(a => a.id === plans[student.id]) || TRAINING_ACTIVITIES[0];
    const resolved = resolveStudent(student, activity, run, index, { method: 'solo', intensity: 'standard' });
    results.push(resolved.result);
    return resolved.student;
  });

  const squadActivity = SQUAD_ACTIVITIES.find(a => a.id === squadActivityId) || SQUAD_ACTIVITIES[0];
  const squadResult = resolveSquadDrill(run, squadActivity);
  const teamwork = run.teamwork + squadResult.teamworkGain;
  const updatedSquad = squad.map(student => ({
    ...student,
    development: {
      ...student.development,
      fatigue: clamp(student.development.fatigue + squadResult.fatigue, 0, 100)
    }
  }));

  return {
    run: {
      ...run,
      day: run.day + 5,
      trainingBlock: run.trainingBlock + 1,
      teamwork,
      teamSynergy: {
        pairs: applyPairSynergy({ ...run, squad: updatedSquad }, squadResult.pairGain),
        unlocked: updatedUnlocks(teamwork, run.teamSynergy?.unlocked)
      },
      squad: updatedSquad,
      lastTraining: {
        results,
        squadActivity: squadActivity.label,
        squadNote: squadResult.note,
        completedDay: run.day + 5
      }
    },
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

import {trainFirestormDay} from './firestormTraining.js';
import {trainFirestormMentorDay,firestormMentorAvailable} from './firestormLearning.js';
