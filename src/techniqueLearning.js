import {STARTER_STUDIES} from './starterCurriculum.js';
import {studyPursuingStep} from './physicalRefinements.js';
import { buildJoninCombatProfile, techniqueByLabel } from './techniques.js';
import { techniqueReason } from './joninCreation.js';

export const TECHNIQUE_SOURCE_TYPES = {
  JONIN_INSTRUCTION: 'Jonin Instruction',
  NPC_MENTOR: 'NPC Mentor',
  QUEST: 'Quest',
  SCROLL: 'Scroll',
  SELF_DISCOVERY: 'Self Discovery'
};

const INSTRUCTION_EXCLUSIONS = new Set([
  'Straight Punch',
  'Kunai Throw',
  'Shuriken Toss',
  'Senbon Throw',
  'Basic Slash',
  'Staff Strike',
  'Guard',
  'Wait',
  'Clone Technique',
  'Transformation',
  'Substitution'
]);

const RANK_DIFFICULTY = {
  E: 0.85,
  D: 1,
  C: 1.25,
  B: 1.6,
  A: 2.1,
  S: 2.8
};

const BODY_FLICKER_STUDIES = {
  Substitution: ['Body Flicker Technique'],
  'Body Flicker Technique': ['Body Flicker: Feint Step', 'Body Flicker: Rescue Dash'],
};

const mindMedicineLessons = new Set([
  'GEN-007','GEN-010','GEN-011','GEN-012','GEN-013','GEN-014','GEN-017',
  'MED-001','MED-002','MED-003','MED-010','MED-011','MED-012','MED-014'
]);
const isMindMedicineLesson = technique => mindMedicineLessons.has(technique?.sourceId);
const ninjutsuLessons = new Set([
  'NIN-010','NIN-011','NIN-017','NIN-019','NIN-102','NIN-202','NIN-211','NIN-214','NIN-215',
  'NIN-301','NIN-302','NIN-310','NIN-312','NIN-313','NIN-315','NIN-510','NIN-511','NIN-512'
]);
const isNinjutsuLesson = technique => ninjutsuLessons.has(technique?.sourceId);
const hasLessonGates = technique => isMindMedicineLesson(technique) || isNinjutsuLesson(technique);

function lessonPrerequisites(known, technique) {
  const knownIds = new Set(known.map(label => techniqueByLabel(label)?.id));
  const required = [technique.requires, ...(technique.requiresAll || [])].filter(Boolean);
  return required.every(id => knownIds.has(id)) &&
    (!technique.requiresAny?.length || technique.requiresAny.some(id => knownIds.has(id)));
}

function joninLessonRestriction(jonin, technique) {
  if (!hasLessonGates(technique)) return null;
  const selectedTechniqueIds = jonin.knownTechniques.map(label => techniqueByLabel(label)?.id).filter(Boolean);
  return techniqueReason({ ...jonin, selectedTechniqueIds }, technique, { ignoreBudget: true });
}

function bodyFlickerStudyReason(known, stats, technique) {
  switch (technique?.id) {
    case 'body-flicker':
      if (!known.includes('Substitution')) return 'Requires Substitution.';
      if (!(stats?.Agility >= 55 && stats?.Control >= 55)) return 'Requires Agility 55 and Control 55 for movement training.';
      return null;
    case 'body-flicker-rescue-dash':
      if (!(stats?.Strength >= 70)) return 'Requires Strength 70 for extraction training.';
      // Both branches use learned Body Flicker as their movement foundation.
      return known.includes('Body Flicker Technique') ? null : 'Requires Body Flicker Technique.';
    case 'body-flicker-feint-step':
      return known.includes('Body Flicker Technique') ? null : 'Requires Body Flicker Technique.';
    default:
      return null;
  }
}

export const RELATED_DISCOVERY_RULES = [
  { from: 'Straight Punch', to: 'Driving Strike', minimumUses: 20, chancePerUse: 0.08, progress: 28, discipline: 'Taijutsu', minimumAptitude: 52 },
  { from: 'Sweeping Kick', to: 'Guard Break', minimumUses: 14, chancePerUse: 0.09, progress: 30, discipline: 'Taijutsu', minimumAptitude: 55 },
  { from: 'Projected Strike', to: 'Chakra Burst', minimumUses: 16, chancePerUse: 0.08, progress: 30, discipline: 'Ninjutsu', minimumAptitude: 54 },
  { from: 'False Sound', to: 'Distracting Image', minimumUses: 15, chancePerUse: 0.08, progress: 30, discipline: 'Genjutsu', minimumAptitude: 54 },
  { from: 'Ember Shot', to: 'Cinder Veil', minimumUses: 12, chancePerUse: 0.09, progress: 32 },
  { from: 'Water Bullet', to: 'Flowing Guard', minimumUses: 12, chancePerUse: 0.09, progress: 32 },
  { from: 'Wind Cutter', to: 'Gale Step', minimumUses: 12, chancePerUse: 0.09, progress: 32 },
  { from: 'Stone Spear', to: 'Earthen Guard', minimumUses: 12, chancePerUse: 0.09, progress: 32 },
  { from: 'Spark Needle', to: 'Flash Step', minimumUses: 12, chancePerUse: 0.09, progress: 32 },
  { from: 'Kunai Throw', to: 'Kunai Feint', minimumUses: 18, chancePerUse: 0.08, progress: 25, weaponSkill: 'Kunai', minimumFamiliarity: 55 },
  { from: 'Shuriken Toss', to: 'Shuriken Fan', minimumUses: 16, chancePerUse: 0.08, progress: 25, weaponSkill: 'Shuriken', minimumFamiliarity: 55 },
  { from: 'Senbon Throw', to: 'Senbon Pin', minimumUses: 14, chancePerUse: 0.09, progress: 28, weaponSkill: 'Senbon', minimumFamiliarity: 58 },
  { from: 'Basic Slash', to: 'Crosscut', minimumUses: 18, chancePerUse: 0.07, progress: 25, weaponSkill: 'Blade', minimumFamiliarity: 58 },
  { from: 'Staff Strike', to: 'Staff Sweep', minimumUses: 16, chancePerUse: 0.08, progress: 27, weaponSkill: 'Staff', minimumFamiliarity: 55 }
];

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, value));
}

function unique(list) {
  return [...new Set((list || []).filter(Boolean))];
}

function defaultJoninKnownTechniques(jonin) {
  return unique(
    buildJoninCombatProfile(jonin)
      .actions
      .filter(action => action.menu === 'Fight')
      .map(action => action.label)
  );
}

export function getJoninKnownTechniqueLabels(jonin) {
  if (Array.isArray(jonin?.knownTechniques) && jonin.knownTechniques.length) {
    return unique(jonin.knownTechniques);
  }
  return defaultJoninKnownTechniques(jonin);
}

export function ensureJoninTechniqueLearning(jonin) {
  if (!jonin) return jonin;
  return {
    ...jonin,
    knownTechniques: getJoninKnownTechniqueLabels(jonin),
    techniqueProgress: { ...(jonin.techniqueProgress || {}) },
    techniqueUsage: { ...(jonin.techniqueUsage || {}) },
    techniqueSources: { ...(jonin.techniqueSources || {}) }
  };
}

export function ensureStudentTechniqueLearning(student) {
  if (!student) return student;
  return {
    ...student,
    development: {
      ...(student.development || {}),
      techniqueProgress: { ...(student.development?.techniqueProgress || {}) },
      techniqueUsage: { ...(student.development?.techniqueUsage || {}) },
      techniqueSources: { ...(student.development?.techniqueSources || {}) }
    }
  };
}

function techniqueAptitude(student, technique) {
  const hidden = student?.hidden || {};
  if (technique?.category === 'Taijutsu') return hidden.disciplineAptitudes?.Taijutsu ?? 50;
  if (technique?.category === 'Ninjutsu') return hidden.disciplineAptitudes?.Ninjutsu ?? 50;
  if (technique?.category === 'Genjutsu') return hidden.disciplineAptitudes?.Genjutsu ?? 50;
  if (technique?.category === 'Weapon Arts') {
    const specialty = hidden.specialtyAptitudes?.['Ninja Tools'] ?? 50;
    const familiarity = technique?.weaponSkill ? hidden.toolFamiliarity?.[technique.weaponSkill] : null;
    return familiarity == null ? specialty : Math.round(familiarity * 0.7 + specialty * 0.3);
  }
  if (technique?.category === 'Medical') return hidden.specialtyAptitudes?.['Medical Arts'] ?? 50;
  if (technique?.tags?.includes('Sealing') || technique?.tags?.includes('Fūinjutsu')) return hidden.specialtyAptitudes?.['Sealing Arts'] ?? 50;
  return hidden.specialtyAptitudes?.Generalist ?? 50;
}

function mentorTeachingFactor(jonin, technique) {
  let factor = 1;
  if (technique?.category === jonin?.primary) factor += 0.18;
  if (technique?.category === jonin?.secondary) factor += 0.08;
  if (technique?.category === 'Weapon Arts' && jonin?.specialty === 'Ninja Tools') factor += 0.15;
  if (technique?.category === 'Medical' && jonin?.specialty === 'Medical') factor += 0.15;
  if (jonin?.mentorStyle === 'Patient') factor += 0.08;
  if (jonin?.mentorStyle === 'Adaptive') factor += 0.10;
  if (jonin?.mentorStyle === 'Demanding') factor += 0.06;
  return factor;
}

function affinityLearningFactor(student, technique) {
  if (!technique?.element) return 1;
  if (student?.hidden?.affinity === technique.element) return 1.25;
  return 0.8;
}

export function studentLearningRestriction(student,technique){
 const movementReason = bodyFlickerStudyReason(student?.visible?.techniques || [], student?.hidden?.attributes, technique);
 if (movementReason) return movementReason;
 if (hasLessonGates(technique)) {
  const known=student?.visible?.techniques || [];
  const stats=student?.hidden?.attributes || {};
  const medical=student?.hidden?.specialtyAptitudes?.['Medical Arts'] || 0;
  if (!lessonPrerequisites(known,technique)) return 'Learn the prerequisite technique first.';
  if (student?.rank==='Genin'&&!['D','C'].includes(technique.rank)) return 'This technique requires a higher training tier.';
  if (isNinjutsuLesson(technique)) {
   const ninjutsu=Number(student?.hidden?.disciplineAptitudes?.Ninjutsu||0);
   const sensory=Number(student?.hidden?.specialtyAptitudes?.['Sensory Arts']||0);
   if (technique.sensoryNinjutsuAccess&&ninjutsu<50&&sensory<60) return 'Requires Ninjutsu or Sensory Arts training.';
   if (technique.sensoryPerceptionAccess&&sensory<60&&!(stats.Perception>=58)) return 'Requires Sensory Arts or strong Perception.';
   if ((technique.requiresNinjutsu||technique.requiresCreatorNinjutsu)&&ninjutsu<50) return 'Requires basic Ninjutsu training.';
   for (const key of ['Control','Perception','Chakra','Vitality']) {
    const minimum=Math.floor((technique[`minimumCreator${key}`]||0)*.8);
    if (minimum&&!(stats[key]>=minimum)) return `Requires ${key} ${minimum} for this lesson.`;
   }
  }
  if (technique.category==='Genjutsu'&&!technique.teamReleaseAccess&&
      (student?.hidden?.disciplineAptitudes?.Genjutsu||0)<(technique.rank==='D'?50:65)) return 'Requires Genjutsu training.';
  if (technique.category==='Medical'&&(stats.Control<(technique.rank==='D'?45:55)||
      medical<Math.max(50,technique.minimumMedical||0))) return 'Requires Medical Arts aptitude and Control for this lesson.';
 }
 if(technique?.id==='bitterleaf-flick'&&Number(student?.hidden?.attributes?.Control||0)<45)return 'Requires 45 Control for safe handling.';
 if(technique?.id==='herbal-irritant'&&(Number(student?.hidden?.attributes?.Control||0)<45||Number(student?.hidden?.specialtyAptitudes?.['Medical Arts']||0)<50))return 'Requires 45 Control and 50 Medical Arts aptitude for safe preparation.';
 if(technique?.element&&student?.hidden?.affinity!==technique.element)return `Requires ${technique.element} affinity.`;
 if(technique?.category==='Medical'&&(Number(student?.hidden?.attributes?.Control||0)<45||Number(student?.hidden?.specialtyAptitudes?.['Medical Arts']||0)<50))return 'Requires 45 Control and 50 Medical Arts aptitude.';
 if(technique?.weaponSkill&&Number(student?.hidden?.toolFamiliarity?.[technique.weaponSkill]||0)<55)return 'Requires 55 familiarity with this tool.';
 return null;
}

// Use the same, narrower gates when forecasting a progress grant as when applying it.
export function studentProgressGrantRestriction(student, technique) {
  return hasLessonGates(technique) ? studentLearningRestriction(student, technique) : null;
}

export function canJoninTeachTechnique(jonin, techniqueLabel) {
  return getJoninKnownTechniqueLabels(jonin).includes(techniqueLabel);
}

export function getTeachableTechniquesForStudent(jonin, student) {
  const knownByStudent = new Set(student?.visible?.techniques || []);
  return getJoninKnownTechniqueLabels(jonin)
    .map(label => techniqueByLabel(label))
    .filter(Boolean)
    .filter(technique => technique.menu === 'Fight')
    .filter(technique => !INSTRUCTION_EXCLUSIONS.has(technique.label))
    .filter(technique => !knownByStudent.has(technique.label))
    .map(technique => ({
      ...technique,
      currentProgress: Math.round(student?.development?.techniqueProgress?.[technique.label] || 0),
      teachable: !studentLearningRestriction(student,technique)&&(student?.rank !== 'Genin' || ['E', 'D', 'C'].includes(technique.rank || 'D')),
      restriction: studentLearningRestriction(student,technique)|| (student?.rank === 'Genin' && ['B', 'A', 'S'].includes(technique.rank) ? `${technique.rank}-rank instruction is beyond this Genin's current training tier.` : null)
    }));
}

function addStudentSource(student, techniqueLabel, source) {
  const existing = student.development.techniqueSources?.[techniqueLabel] || [];
  return {
    ...student,
    development: {
      ...student.development,
      techniqueSources: {
        ...student.development.techniqueSources,
        [techniqueLabel]: [...existing, source].slice(-12)
      }
    }
  };
}

export function grantStudentTechniqueProgress(studentInput, techniqueLabel, amount, source = {}) {
  let student = ensureStudentTechniqueLearning(studentInput);
  const technique = techniqueByLabel(techniqueLabel);
  if (!technique) return { student, learned: false, progress: 0, error: 'Unknown technique.' };
  if ((student.visible?.techniques || []).includes(techniqueLabel)) {
    return { student, learned: true, progress: 100, alreadyKnown: true };
  }
  const restriction = studentProgressGrantRestriction(student, technique);
  if (restriction) return { student, learned:false, progress:student.development.techniqueProgress?.[techniqueLabel]||0, error:restriction };

  const previous = student.development.techniqueProgress?.[techniqueLabel] || 0;
  const progress = clamp(previous + Math.max(0, amount), 0, 100);
  const learned = progress >= 100;
  const visible = {
    ...student.visible,
    techniques: learned ? unique([...(student.visible?.techniques || []), techniqueLabel]) : [...(student.visible?.techniques || [])]
  };

  student = {
    ...student,
    visible,
    development: {
      ...student.development,
      techniqueProgress: {
        ...student.development.techniqueProgress,
        [techniqueLabel]: progress
      }
    }
  };

  student = addStudentSource(student, techniqueLabel, {
    type: source.type || TECHNIQUE_SOURCE_TYPES.JONIN_INSTRUCTION,
    sourceName: source.sourceName || null,
    day: source.day ?? null,
    amount: Math.round(progress - previous),
    note: source.note || null
  });

  return { student, learned, progress: Math.round(progress), previous: Math.round(previous) };
}

export function grantJoninTechniqueProgress(joninInput, techniqueLabel, amount, source = {}) {
  const jonin = ensureJoninTechniqueLearning(joninInput);
  const technique = techniqueByLabel(techniqueLabel);
  if (!technique) return { jonin, learned: false, progress: 0, error: 'Unknown technique.' };
  if (jonin.knownTechniques.includes(techniqueLabel)) {
    return { jonin, learned: true, progress: 100, alreadyKnown: true };
  }
  const restriction = joninLessonRestriction(jonin, technique);
  if (restriction) return { jonin, learned:false, progress:jonin.techniqueProgress?.[techniqueLabel]||0, error:restriction };

  const previous = jonin.techniqueProgress?.[techniqueLabel] || 0;
  const progress = clamp(previous + Math.max(0, amount), 0, 100);
  const learned = progress >= 100;
  const existingSources = jonin.techniqueSources?.[techniqueLabel] || [];

  return {
    jonin: {
      ...jonin,
      knownTechniques: learned ? unique([...jonin.knownTechniques, techniqueLabel]) : jonin.knownTechniques,
      techniqueProgress: { ...jonin.techniqueProgress, [techniqueLabel]: progress },
      techniqueSources: {
        ...jonin.techniqueSources,
        [techniqueLabel]: [...existingSources, {
          type: source.type || TECHNIQUE_SOURCE_TYPES.SELF_DISCOVERY,
          sourceName: source.sourceName || null,
          day: source.day ?? null,
          amount: Math.round(progress - previous),
          note: source.note || null
        }].slice(-12)
      }
    },
    learned,
    progress: Math.round(progress),
    previous: Math.round(previous)
  };
}

export function resolveJoninInstruction(studentInput, joninInput, techniqueLabel, context = {}) {
  const student = ensureStudentTechniqueLearning(studentInput);
  const jonin = ensureJoninTechniqueLearning(joninInput);
  const technique = techniqueByLabel(techniqueLabel);

  if (!technique) return { student, error: 'Unknown technique.', gained: 0, progress: 0, learned: false };
  if (!canJoninTeachTechnique(jonin, techniqueLabel)) {
    return { student, error: `${techniqueLabel} cannot be taught because your Jonin does not know it.`, gained: 0, progress: student.development.techniqueProgress?.[techniqueLabel] || 0, learned: false };
  }
  if ((student.visible?.techniques || []).includes(techniqueLabel)) {
    return { student, error: `${student.name} already knows ${techniqueLabel}.`, gained: 0, progress: 100, learned: true };
  }

  const restriction=studentLearningRestriction(student,technique);
  if(restriction)return {student,error:restriction,gained:0,progress:student.development.techniqueProgress?.[techniqueLabel]||0,learned:false};
  const aptitude = techniqueAptitude(student, technique);
  const fatigue = student.development?.fatigue || 0;
  const rankDifficulty = RANK_DIFFICULTY[technique.rank || 'D'] || 1;
  const base = 20 + (context.roll ?? 0.5) * 10;
  const aptitudeFactor = 0.72 + aptitude / 115;
  const fatigueFactor = 1 - Math.min(fatigue, 85) / 190;
  const mentorFactor = mentorTeachingFactor(jonin, technique);
  const affinityFactor = affinityLearningFactor(student, technique);
  const gained = base * aptitudeFactor * fatigueFactor * mentorFactor * affinityFactor / rankDifficulty;

  const result = grantStudentTechniqueProgress(student, techniqueLabel, gained, {
    type: TECHNIQUE_SOURCE_TYPES.JONIN_INSTRUCTION,
    sourceName: 'Player Jonin',
    day: context.day ?? null,
    note: technique.element && student.visible?.affinity === 'Untested' ? 'Affinity influence remains unconfirmed.' : null
  });

  return {
    ...result,
    gained: Math.round(gained),
    aptitude,
    matchingAffinity: technique.element ? student.hidden?.affinity === technique.element : null
  };
}

function ruleEligibleForStudent(student, rule) {
  if (rule.discipline) {
    const aptitude = student?.hidden?.disciplineAptitudes?.[rule.discipline] ?? 0;
    if (aptitude < (rule.minimumAptitude || 0)) return false;
  }
  if (rule.weaponSkill) {
    const familiarity = student?.hidden?.toolFamiliarity?.[rule.weaponSkill] ?? 0;
    if (familiarity < (rule.minimumFamiliarity || 0)) return false;
  }
  return true;
}

const STUDENT_USAGE_EVOLUTIONS = {
  'Ember Shot': ['Fire Wall'],
  'Water Jet': ['Water Bullet'],
  'Water Bullet': ['Slick Ground', 'Water Wall'],
  'Kunai Throw': ['Kunai Fan'],
  ...BODY_FLICKER_STUDIES,
};

function studentUsageEvolution(student, techniqueLabel, usage, context) {
  const discoveries = [];
  if (usage % 4 !== 0) return { student, discoveries };
  // Kunai Throw is granted by an equipped throwing kit; the combat report
  // provides actual usage evidence even though it is absent from learned moves.
  if (techniqueLabel !== 'Kunai Throw' && !student.visible.techniques.includes(techniqueLabel)) {
    return { student, discoveries };
  }
  for (const label of STUDENT_USAGE_EVOLUTIONS[techniqueLabel] || []) {
    if (student.visible.techniques.includes(label)) continue;
    const technique = techniqueByLabel(label);
    if (!technique || studentLearningRestriction(student, technique)) continue;
    const aptitude = Number(student.hidden?.disciplineAptitudes?.Ninjutsu || 0);
    const training = Number(student.development?.combatTrainingGains?.Ninjutsu || 0);
    const effectiveNinjutsu = aptitude + Math.max(0, Math.min(20, training));
    if (effectiveNinjutsu < Number(technique.minimumDiscipline || 0)) continue;
    const granted = grantStudentTechniqueProgress(student, label, 25, {
      type: TECHNIQUE_SOURCE_TYPES.SELF_DISCOVERY,
      sourceName: techniqueLabel,
      day: context.day ?? null,
      note: 'Technique evolution through repeated practice.'
    });
    student = granted.student;
    discoveries.push({ from: techniqueLabel, to: label, progress: granted.progress, learned: granted.learned });
  }
  return { student, discoveries };
}

export function recordStudentTechniqueUse(studentInput, techniqueLabel, context = {}) {
  let student = ensureStudentTechniqueLearning(studentInput);
  const usage = (student.development.techniqueUsage?.[techniqueLabel] || 0) + 1;
  student = {
    ...student,
    development: {
      ...student.development,
      techniqueUsage: { ...student.development.techniqueUsage, [techniqueLabel]: usage }
    }
  };

  const discoveries = [];
  for (const rule of RELATED_DISCOVERY_RULES.filter(item => item.from === techniqueLabel)) {
    if (usage < rule.minimumUses) continue;
    if ((student.visible?.techniques || []).includes(rule.to)) continue;
    if (!ruleEligibleForStudent(student, rule)) continue;
    const roll = typeof context.roll === 'function' ? context.roll() : Math.random();
    if (roll >= rule.chancePerUse) continue;

    const granted = grantStudentTechniqueProgress(student, rule.to, rule.progress, {
      type: TECHNIQUE_SOURCE_TYPES.SELF_DISCOVERY,
      sourceName: techniqueLabel,
      day: context.day ?? null,
      note: `Related-technique insight after ${usage} recorded uses of ${techniqueLabel}.`
    });
    student = granted.student;
    discoveries.push({ from: techniqueLabel, to: rule.to, progress: granted.progress, learned: granted.learned });
  }

  if(usage%4===0){const label=(STARTER_STUDIES[techniqueLabel]||[]).find(label=>!student.visible.techniques.includes(label)&&!studentLearningRestriction(student,techniqueByLabel(label)));if(label){const granted=grantStudentTechniqueProgress(student,label,25,{type:TECHNIQUE_SOURCE_TYPES.SELF_DISCOVERY,sourceName:techniqueLabel,day:context.day,note:'Four-use beginner curriculum milestone; learning is separate from mastery.'});student=granted.student;discoveries.push({from:techniqueLabel,to:label,progress:granted.progress,learned:granted.learned});}}
  const evolution = studentUsageEvolution(student, techniqueLabel, usage, context);
  student = evolution.student;
  discoveries.push(...evolution.discoveries);

  const refinement=studyPursuingStep(student.development,student.visible?.techniques||[],techniqueLabel);
  student={...student,development:refinement.record};
  if(refinement.discovery)discoveries.push(refinement.discovery);
  return { student, usage, discoveries };
}

export function recordJoninTechniqueUse(joninInput, techniqueLabel, context = {}) {
  let jonin = ensureJoninTechniqueLearning(joninInput);
  const usage = (jonin.techniqueUsage?.[techniqueLabel] || 0) + 1;
  jonin = { ...jonin, techniqueUsage: { ...jonin.techniqueUsage, [techniqueLabel]: usage } };
  const discoveries = [];

  for (const rule of RELATED_DISCOVERY_RULES.filter(item => item.from === techniqueLabel)) {
    if (usage < rule.minimumUses || jonin.knownTechniques.includes(rule.to)) continue;
    const roll = typeof context.roll === 'function' ? context.roll() : Math.random();
    if (roll >= rule.chancePerUse) continue;
    const granted = grantJoninTechniqueProgress(jonin, rule.to, rule.progress, {
      type: TECHNIQUE_SOURCE_TYPES.SELF_DISCOVERY,
      sourceName: techniqueLabel,
      day: context.day ?? null,
      note: `Related-technique insight after ${usage} recorded uses of ${techniqueLabel}.`
    });
    jonin = granted.jonin;
    discoveries.push({ from: techniqueLabel, to: rule.to, progress: granted.progress, learned: granted.learned });
  }

  if(usage%4===0){
    const label=(STARTER_STUDIES[techniqueLabel]||[]).find(label=>{
      const technique=techniqueByLabel(label);
      if (!technique||jonin.knownTechniques.includes(label)) return false;
      if (hasLessonGates(technique)) return !joninLessonRestriction(jonin,technique);
      return (!technique.element||technique.element===jonin.affinity)&&
        (technique.category!=='Medical'||['Medical','Medical Arts'].includes(jonin.specialty));
    });
    if(label){
      const granted=grantJoninTechniqueProgress(jonin,label,25,{type:TECHNIQUE_SOURCE_TYPES.SELF_DISCOVERY,
        sourceName:techniqueLabel,day:context.day,note:'Four-use curriculum milestone; learning is separate from mastery.'});
      jonin=granted.jonin;
      discoveries.push({from:techniqueLabel,to:label,progress:granted.progress,learned:granted.learned});
    }
  }
  if (usage % 4 === 0 && jonin.knownTechniques.includes(techniqueLabel)) {
    for (const label of BODY_FLICKER_STUDIES[techniqueLabel] || []) {
      if (jonin.knownTechniques.includes(label)) continue;
      const technique = techniqueByLabel(label);
      if (!technique || bodyFlickerStudyReason(jonin.knownTechniques, jonin.attributes, technique)) continue;
      const earned = grantJoninTechniqueProgress(jonin, label, 25, {
        type: TECHNIQUE_SOURCE_TYPES.SELF_DISCOVERY,
        sourceName: techniqueLabel,
        day: context.day,
        note: 'Movement practice with a learned Body Flicker prerequisite.',
      });
      jonin = earned.jonin;
      discoveries.push({ from: techniqueLabel, to: label, progress: earned.progress, learned: earned.learned });
    }
  }
  const refinement=studyPursuingStep(jonin,jonin.knownTechniques,techniqueLabel);
  jonin=refinement.record;
  if(refinement.discovery)discoveries.push(refinement.discovery);
  return { jonin, usage, discoveries };
}

export function getTechniqueProgressRows(student) {
  const progress = student?.development?.techniqueProgress || {};
  return Object.entries(progress)
    .filter(([, value]) => value > 0 && value < 100)
    .map(([label, value]) => ({ label, progress: Math.round(value), technique: techniqueByLabel(label) }))
    .sort((a, b) => b.progress - a.progress);
}
