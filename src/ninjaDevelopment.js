import { describeLoadout, equippedItems } from './equipment.js';
import { castProfileForAction } from './handSignTimeline.js';
import {
  getJutsuProficiencyProfile,
  isJutsuProficiencyEligible,
  proficiencyTier
} from './jutsuProficiency.js';
import { getTechniqueProgressRows } from './techniqueLearning.js';
import { techniqueByLabel } from './techniques.js';
import { getDiscoveryRows } from './training.js';

function unique(list) {
  return [...new Set((list || []).filter(Boolean))];
}

function studentActor(student) {
  return {
    id: student?.id,
    kind: 'genin',
    side: 'ally',
    sourceStudent: student,
    affinity: student?.visible?.affinity && student.visible.affinity !== 'Untested' ? student.visible.affinity : null
  };
}

function readableSource(entries = []) {
  if (!entries.length) return 'Academy / starting repertoire';
  return unique(entries.map(entry => {
    const type = entry?.type || 'Training';
    const source = entry?.sourceName ? ` · ${entry.sourceName}` : '';
    return `${type}${source}`;
  })).join(' · ');
}

function knownTechniqueRows(student) {
  const actor = studentActor(student);
  const labels = unique(student?.visible?.techniques || []);
  return labels.map(label => {
    const technique = techniqueByLabel(label);
    if (!technique) {
      return {
        label,
        category: 'Unknown',
        type: 'Technique',
        rank: null,
        element: null,
        proficiencyScore: null,
        proficiencyTier: null,
        fieldUses: Number(student?.development?.techniqueUsage?.[label] || 0),
        practiceXp: Number(student?.development?.techniquePracticeXp?.[label] || 0),
        source: readableSource(student?.development?.techniqueSources?.[label] || []),
        cast: null,
        profile: null
      };
    }

    const eligible = isJutsuProficiencyEligible(technique);
    const profile = eligible ? getJutsuProficiencyProfile(actor, technique) : null;
    const score = profile?.score ?? null;
    const cast = castProfileForAction(actor, {
      ...technique,
      proficiency: score == null ? null : { score }
    });

    return {
      ...technique,
      proficiencyScore: score,
      proficiencyTier: score == null ? null : proficiencyTier(score).label,
      fieldUses: Number(student?.development?.techniqueUsage?.[label] || 0),
      practiceXp: Number(student?.development?.techniquePracticeXp?.[label] || 0),
      source: readableSource(student?.development?.techniqueSources?.[label] || []),
      cast,
      profile
    };
  }).sort((a, b) => {
    const aScore = a.proficiencyScore ?? -1;
    const bScore = b.proficiencyScore ?? -1;
    if (aScore !== bScore) return bScore - aScore;
    return a.label.localeCompare(b.label);
  });
}

function familiarityRead(fieldUses, knownTechniques) {
  if (fieldUses >= 12) return 'Well established in field';
  if (fieldUses >= 5) return 'Developing field familiarity';
  if (fieldUses >= 1) return 'Observed in field';
  if (knownTechniques > 0) return 'Academy-trained · field read pending';
  return 'Not yet assessed';
}

function weaponFamiliarityRows(student) {
  const items = equippedItems(student?.equipmentLoadout || {});
  const keys = unique(items.map(item => item.familiarityKey));
  const usage = student?.development?.techniqueUsage || {};
  const knownLabels = student?.visible?.techniques || [];

  return keys.map(key => {
    const techniqueFieldUses = Object.entries(usage).reduce((total, [label, count]) => {
      return total + (techniqueByLabel(label)?.weaponSkill === key ? Number(count || 0) : 0);
    }, 0);
    const telemetryUses = Number(student?.development?.fieldRecord?.weaponFamilies?.[key] || 0);
    const fieldUses = Math.max(techniqueFieldUses, telemetryUses);
    const knownTechniques = knownLabels.filter(label => techniqueByLabel(label)?.weaponSkill === key).length;
    return {
      key,
      fieldUses,
      knownTechniques,
      assessment: familiarityRead(fieldUses, knownTechniques)
    };
  });
}

function recentTrainingRows(run, student) {
  const masteryRows = (run?.masteryTraining?.history || [])
    .map(entry => {
      const result = entry.students?.find(row => row.studentId === student.id);
      if (!result) return null;
      return {
        kind: 'Mastery',
        day: `${entry.dayStart}–${entry.dayEnd}`,
        label: result.label,
        detail: result.techniqueLabel || null
      };
    })
    .filter(Boolean);

  const recentGeneral = run?.lastTraining?.type !== 'Mastery Training'
    ? run?.lastTraining?.results?.find(row => row.studentId === student.id)
    : null;
  const generalRow = recentGeneral ? {
    kind: 'Squad Training',
    day: run?.lastTraining?.completedDay ? `through Day ${run.lastTraining.completedDay}` : 'recent',
    label: recentGeneral.activity,
    detail: recentGeneral.techniqueProgress?.label || null
  } : null;

  return [...masteryRows, ...(generalRow ? [generalRow] : [])].slice(-6).reverse();
}

function handSignRead(speed) {
  if (speed >= 90) return 'Elite seal speed';
  if (speed >= 75) return 'Very quick';
  if (speed >= 60) return 'Quick';
  if (speed >= 45) return 'Developing';
  return 'Deliberate';
}

function developmentSummary(student, techniques, discoveries, combatRecord) {
  const sentences = [];
  const top = techniques.find(row => row.proficiencyScore != null);
  if (top) sentences.push(`${student.name}'s strongest documented jutsu is ${top.label} at ${top.proficiencyTier} (${top.proficiencyScore}%).`);
  else if (techniques.length) sentences.push(`${student.name} has ${techniques.length} known technique${techniques.length === 1 ? '' : 's'}, but none currently use the per-jutsu proficiency model.`);
  else sentences.push(`${student.name} has no documented field-ready jutsu beyond baseline combat actions yet.`);

  const speed = Math.round(Number(student?.development?.handSignSpeed || 50));
  sentences.push(`Hand Sign Speed is ${speed}, currently read as ${handSignRead(speed).toLowerCase()}.`);

  const confirmed = discoveries.filter(row => row.status === 'Confirmed');
  if (confirmed.length) sentences.push(`Confirmed aptitude assessments include ${confirmed.slice(0, 2).map(row => `${row.label}: ${row.read}`).join(' and ')}.`);
  else if (student?.visible?.affinity && student.visible.affinity !== 'Untested') sentences.push(`${student.visible.affinity} affinity is confirmed, while other aptitude reads remain incomplete.`);

  if ((combatRecord?.battles || 0) > 0) sentences.push(`Field record: ${combatRecord.battles} battle${combatRecord.battles === 1 ? '' : 's'}, ${combatRecord.kos || 0} KO${combatRecord.kos === 1 ? '' : 's'}, ${combatRecord.timesKnockedOut || 0} time${combatRecord.timesKnockedOut === 1 ? '' : 's'} knocked out.`);
  else sentences.push('No completed combat telemetry has been recorded for this Genin yet.');

  return sentences.join(' ');
}

export function buildStudentDevelopmentRecord(run, student) {
  if (!student) return null;
  const techniques = knownTechniqueRows(student);
  const discoveries = getDiscoveryRows(student)
    .slice()
    .sort((a, b) => (a.status === b.status ? a.label.localeCompare(b.label) : a.status === 'Confirmed' ? -1 : 1));
  const combatRecord = {
    battles: 0,
    victories: 0,
    defeats: 0,
    actionsTaken: 0,
    techniqueUses: 0,
    kos: 0,
    timesKnockedOut: 0,
    ...(student?.development?.combatRecord || {})
  };
  const fieldRecord = {
    itemUses: 0,
    tacticUses: 0,
    analyzes: 0,
    weaponArtsUses: 0,
    weaponFamilies: {},
    ...(student?.development?.fieldRecord || {})
  };
  const castingRows = techniques.filter(row => row.cast?.handSigns > 0);
  const delayed = castingRows.filter(row => row.cast?.delaySteps > 0).length;
  const signless = techniques.filter(row => !row.cast || row.cast.handSigns <= 0).length;
  const speed = Math.round(Number(student?.development?.handSignSpeed || 50));

  return {
    student,
    summary: developmentSummary(student, techniques, discoveries, combatRecord),
    techniques,
    partialTechniques: getTechniqueProgressRows(student),
    discoveries,
    combatRecord,
    fieldRecord,
    equipment: describeLoadout(student?.equipmentLoadout || {}),
    familiarity: weaponFamiliarityRows(student),
    trainingHistory: recentTrainingRows(run, student),
    casting: {
      handSignSpeed: speed,
      handSignRead: handSignRead(speed),
      signBasedKnown: castingRows.length,
      delayedKnown: delayed,
      immediateOrSignless: techniques.length - delayed,
      signlessKnown: signless
    },
    fatigue: Math.round(Number(student?.development?.fatigue || 0)),
    trainingBlocks: Number(student?.development?.blocks || 0),
    affinity: student?.visible?.affinity || 'Untested'
  };
}

