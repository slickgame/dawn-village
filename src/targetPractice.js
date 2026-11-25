import { fieldLearners } from './fieldPractice.js';
import { projectileCostForAction, spendProjectileSupply } from './fieldInventory.js';
import { rngFromSeed } from './generator.js';
import { applyFieldRelationshipEvent, relationshipEdge } from './relationships.js';
import { routeFieldState } from './routeFieldState.js';
import {
  getJoninKnownTechniqueLabels, grantJoninTechniqueProgress, grantStudentTechniqueProgress,
} from './techniqueLearning.js';
import { techniqueByLabel } from './techniques.js';
import {
  setThrowingFamiliarity, throwingFamiliarityFor, THROWING_FAMILIARITY_CAP, THROWING_TOOLS,
} from './throwingFamiliarity.js';
import { ensureIntegratedRun } from './trainingIntegration.js';

export const TARGET_PRACTICE_TOOLS = THROWING_TOOLS;

// Starting balance for one route stop. A tool cost is per participating thrower.
export const TARGET_PRACTICE_EXERCISES = {
  accuracy: {
    title: 'Accuracy practice', detail: 'Solo · +4 familiarity · +4 fatigue · spends 1 tool',
    roles: ['Learner'], gain: 4, fatigue: 4, tools: 1,
  },
  pair: {
    title: 'Take turns throwing', detail: 'Pair · +2 familiarity, +5 fatigue and 1 tool each · 40% rapport chance',
    roles: ['Learner', 'Partner'], gain: 2, fatigue: 5, tools: 1,
    relationship: { chance: .4, label: 'Rapport', type: 'routine-cohesion' },
  },
  contest: {
    title: 'Friendly target contest', detail: 'Pair · +1–3 familiarity, +6 fatigue and 2 tools each · 55% rivalry chance',
    roles: ['Learner', 'Partner'], gain: 1, winnerBonus: 2, fatigue: 6, tools: 2,
    relationship: { chance: .55, label: 'Positive rivalry', type: 'rivalry-inspiration' },
  },
  learn: {
    title: 'Study a throwing technique', detail: 'Practice a specific technique · costs and requirements vary',
    roles: ['Learner'],
  },
};

// These are prerequisites for this field opportunity. Starting selections, established
// combat discoveries and other authored acquisition routes still have their own gates.
const LESSONS = [
  { label: 'Kunai Feint', tool: 'Kunai', familiarity: 55, tools: 1, chakra: 2, fatigue: 4, gain: 25 },
  { label: 'Kunai Fan', tool: 'Kunai', familiarity: 72, tutor: 70, tools: 2, chakra: 3, fatigue: 5, gain: 25 },
  { label: 'Senbon Pin', tool: 'Senbon', familiarity: 58, tools: 1, chakra: 2, fatigue: 4, gain: 25 },
  { label: 'Double Needle', tool: 'Senbon', familiarity: 76, known: 'Senbon Pin', tools: 2, chakra: 3, fatigue: 5, gain: 25 },
  { label: 'Shuriken Fan', tool: 'Shuriken', familiarity: 64, tools: 2, chakra: 3, fatigue: 5, gain: 25 },
  { label: 'Ricochet Shuriken', tool: 'Shuriken', familiarity: 92, report: true, tools: 2, chakra: 4, fatigue: 6, gain: 20 },
];

const JONIN_ID = 'player-jonin';
const unit = (run, id) => id === JONIN_ID ? run.jonin : run.squad.find(member => member.id === id);
const development = (run, id) => id === JONIN_ID ? run.jonin : unit(run, id)?.development;
const knownTechniques = (run, id) => id === JONIN_ID
  ? getJoninKnownTechniqueLabels(run.jonin)
  : unit(run, id)?.visible?.techniques || [];
const requirement = (label, met) => ({ label, met: Boolean(met) });
const failure = reason => ({ ok: false, reason });

export function targetPracticeMembers(input) {
  const run = ensureIntegratedRun(input);
  return membersFor(run);
}

function membersFor(run) {
  return fieldLearners(run).map(member => ({
    ...member,
    familiarities: Object.fromEntries(TARGET_PRACTICE_TOOLS.map(tool => [
      tool, throwingFamiliarityFor(run, member.id, tool),
    ])),
  }));
}

function hasSilverleafReport(run) {
  return Number(run.rewardJournal?.stats?.herbCare || 0) > 0 || Boolean(run.missions?.history?.some(report =>
    report.finalized && report.engine === 'herb-v28' && report.outcome === 'Success'));
}

function tutorRequirements(run, learner, tutor, lesson) {
  const distinctTutor = tutor && tutor.id !== learner?.id;
  return [
    requirement(`Choose another available shinobi as tutor`, distinctTutor),
    requirement(`Tutor knows ${lesson.label}`, distinctTutor && knownTechniques(run, tutor.id).includes(lesson.label)),
    requirement(`Tutor ${lesson.tool} familiarity ${lesson.tutor}`, distinctTutor && tutor.familiarities[lesson.tool] >= lesson.tutor),
    requirement('Tutor has room for 3 fatigue', distinctTutor && tutor.fatigue + 3 <= 100),
  ];
}

function lessonRequirements(run, learner, tutor, lesson) {
  const action = techniqueByLabel(lesson.label);
  // The current learned Fan remains the legacy three-shuriken action. Creator-purchased
  // canonical Fan and its higher combat cost are still kept separately by combat profiles.
  const projectileAction = action?.id === 'shuriken-fan' ? action.id : action;
  const toolsRequired = Math.max(lesson.tools, projectileCostForAction(projectileAction)[lesson.tool] || 1);
  const known = learner ? knownTechniques(run, learner.id) : [];
  const requirements = [
    requirement('Select an available shinobi.', learner),
    requirement(`${lesson.tool} familiarity ${lesson.familiarity}`, learner?.familiarities[lesson.tool] >= lesson.familiarity),
    ...(lesson.known ? [requirement(`Know ${lesson.known}`, known.includes(lesson.known))] : []),
    ...(lesson.tutor ? tutorRequirements(run, learner, tutor, lesson) : []),
    ...(lesson.report ? [requirement('File a successful Medicinal Herb Gathering report', hasSilverleafReport(run))] : []),
    requirement(`Carry ${toolsRequired} ${lesson.tool.toLowerCase()}`, (learner?.supplies?.[lesson.tool] || 0) >= toolsRequired),
    requirement(`${lesson.chakra} chakra`, (learner?.chakra || 0) >= lesson.chakra),
    requirement(`Room for ${lesson.fatigue} fatigue`, Boolean(learner) && learner.fatigue + lesson.fatigue <= 100),
  ];
  const alreadyKnown = known.includes(lesson.label);
  const reason = alreadyKnown ? 'This technique is already known.' : requirements.find(x => !x.met)?.label || null;
  return {
    label: lesson.label, rank: action?.rank, requiresTutor: Boolean(lesson.tutor),
    minimumFamiliarity: lesson.familiarity, tool: lesson.tool, requirements, toolsRequired,
    ok: !reason, reason, alreadyKnown,
    progress: alreadyKnown ? 100 : Number(development(run, learner?.id)?.techniqueProgress?.[lesson.label] || 0),
    lessonGain: lesson.gain, toolsSpent: lesson.tools, fatigue: lesson.fatigue, chakra: lesson.chakra,
  };
}

export function targetPracticeTechniques(input, { actorId, tool, partnerId } = {}) {
  const run = ensureIntegratedRun(input);
  const members = membersFor(run);
  const learner = members.find(member => member.id === actorId);
  const tutor = members.find(member => member.id === partnerId);
  return LESSONS.filter(lesson => lesson.tool === tool).map(lesson => lessonRequirements(run, learner, tutor, lesson));
}

function costFor(actor, role, tool, { chakra = 0, fatigue, tools = 0, toolsRequired = tools }) {
  const toolsBefore = Number(actor.supplies?.[tool] || 0);
  return {
    id: actor.id, name: actor.name, role, chakraBefore: actor.chakra, chakra,
    fatigueBefore: actor.fatigue, fatigue, toolsBefore, toolsAfter: toolsBefore - tools,
    toolsSpent: tools, toolsRequired,
  };
}

function preview(run, members, choice) {
  const { actorId, partnerId, exercise, tool, technique } = choice;
  const spec = TARGET_PRACTICE_EXERCISES[exercise];
  if (!spec) return failure('Choose a target practice exercise.');
  if (!TARGET_PRACTICE_TOOLS.includes(tool)) return failure('Choose a carried throwing tool.');
  const learner = members.find(member => member.id === actorId);
  const partner = members.find(member => member.id === partnerId);
  if (!learner) return failure('Choose an available deployed shinobi.');
  const base = { kind: 'fundamental', mode: 'throwing', exercise, tool };

  if (exercise === 'learn') {
    if (!technique) return failure('Choose a technique to study.');
    const lesson = LESSONS.find(row => row.tool === tool && row.label === technique);
    if (!lesson) return failure('This technique cannot be studied with the selected tool.');
    const availability = lessonRequirements(run, learner, partner, lesson);
    if (!availability.ok) return failure(availability.reason);
    const before = availability.progress;
    const after = Math.min(100, before + lesson.gain);
    if (before >= after) return failure('This lesson has no further learning to record.');
    const costs = [costFor(learner, 'Learner', tool, { ...lesson, toolsRequired: availability.toolsRequired })];
    if (lesson.tutor) costs.push(costFor(partner, 'Tutor', tool, { fatigue: 3 }));
    return {
      ...base, ok: true, technique, learning: true, learned: after === 100,
      changes: [{ id: learner.id, name: learner.name, label: `${technique} learning`, before, after, afterMin: after }],
      costs, relationshipChance: 0,
    };
  }

  const pair = spec.roles.length > 1;
  if (pair && (!partner || partner.id === actorId)) return failure('Choose two different, available deployed shinobi.');
  const participants = pair ? [learner, partner] : [learner];
  const costs = participants.map((actor, index) => costFor(actor, spec.roles[index], tool, spec));
  const shortage = costs.find(cost => cost.toolsBefore < cost.toolsRequired);
  if (shortage) return failure(`${shortage.name} needs ${shortage.toolsRequired} carried ${tool.toLowerCase()}.`);
  const tired = costs.find(cost => cost.fatigueBefore + cost.fatigue > 100);
  if (tired) return failure(`${tired.name} needs room for ${tired.fatigue} fatigue.`);
  const changes = participants.map(actor => {
    const before = actor.familiarities[tool];
    return {
      id: actor.id, name: actor.name, label: `${tool} familiarity`, before,
      after: Math.min(THROWING_FAMILIARITY_CAP, before + spec.gain + (spec.winnerBonus || 0)),
      afterMin: Math.min(THROWING_FAMILIARITY_CAP, before + spec.gain),
    };
  });
  if (changes.every(change => change.before === change.after)) {
    return failure(`No participant can improve past ${THROWING_FAMILIARITY_CAP} ${tool.toLowerCase()} familiarity.`);
  }
  return {
    ...base, ok: true, costs, changes,
    relationshipChance: spec.relationship?.chance || 0, relationshipLabel: spec.relationship?.label,
  };
}

export function previewTargetPractice(input, choice) {
  const run = ensureIntegratedRun(input);
  return preview(run, membersFor(run), choice);
}

export function targetPracticeChoices(input, exercise) {
  const run = ensureIntegratedRun(input);
  const spec = TARGET_PRACTICE_EXERCISES[exercise];
  if (!spec) return [];
  const members = membersFor(run);
  const choices = [];
  for (const learner of members) for (const tool of TARGET_PRACTICE_TOOLS) {
    const lessons = exercise === 'learn' ? LESSONS.filter(lesson => lesson.tool === tool) : [null];
    for (const lesson of lessons) {
      const partners = lesson?.tutor || spec.roles.length > 1 ? members : [null];
      for (const partner of partners) {
        const choice = { mode: 'throwing', exercise, actorId: learner.id, partnerId: partner?.id || null, tool, technique: lesson?.label };
        if (preview(run, members, choice).ok) choices.push(choice);
      }
    }
  }
  return choices;
}

function awardLearning(run, choice, result) {
  const tutor = result.costs.find(cost => cost.role === 'Tutor');
  const source = {
    type: tutor ? tutor.id === JONIN_ID ? 'Jonin Instruction' : 'Peer Instruction' : 'Self Discovery',
    sourceName: tutor?.name, day: run.day, note: 'Target Practice',
  };
  const change = result.changes[0];
  const amount = change.after - change.before;
  if (choice.actorId === JONIN_ID) {
    const grant = grantJoninTechniqueProgress(run.jonin, result.technique, amount, source);
    if (!grant.error) run.jonin = grant.jonin;
    return grant;
  }
  const grant = grantStudentTechniqueProgress(unit(run, choice.actorId), result.technique, amount, source);
  if (!grant.error) run.squad = run.squad.map(member => member.id === choice.actorId ? grant.student : member);
  return grant;
}

function settlePracticeRelationship(run, result, seed, winnerId) {
  const spec = TARGET_PRACTICE_EXERCISES[result.exercise];
  if (!spec.relationship || rngFromSeed(`${seed}:rapport`)() >= spec.relationship.chance) return { run, relationships: [] };
  const [a, b] = result.costs;
  const [from, toward] = winnerId === a.id ? [b, a] : [a, b];
  const cause = winnerId
    ? `${from.name} respects ${toward.name}’s grouping and asks for a rematch.`
    : `${a.name} and ${b.name} trade useful corrections while taking turns.`;
  const seeds = [{ id: `${seed}:bond`, type: spec.relationship.type, intensity: 1, positive: true,
    fromId: from.id, towardId: toward.id, fromName: from.name, towardName: toward.name, trigger: 'Target Practice', note: cause }];
  const afterRun = applyFieldRelationshipEvent(run, seeds);
  const relationships = [[a, b], [b, a]].flatMap(([x, y]) => {
    const before = relationshipEdge(run, x.id, y.id);
    const after = relationshipEdge(afterRun, x.id, y.id);
    const changes = ['trust', 'respect', 'rivalry', 'friction', 'familiarity']
      .filter(key => before[key] !== after[key]).map(key => ({ label: key, before: before[key], after: after[key] }));
    return changes.length ? [{ from: x.name, toward: y.name, cause, changes }] : [];
  });
  return { run: afterRun, relationships, cause };
}

export function resolveTargetPractice(input, choice) {
  const normalized = ensureIntegratedRun(input);
  const result = preview(normalized, membersFor(normalized), choice);
  if (!result.ok) return { ...result, run: input };
  const run = structuredClone(normalized);
  const state = routeFieldState(run);
  const ids = result.costs.map(cost => cost.id).sort().join(':');
  const seed = `${run.missions.activeMission.id}:${state.routeMap.active}:target:${result.exercise}:${result.tool}:${ids}`;
  const spec = TARGET_PRACTICE_EXERCISES[result.exercise];
  const subject = result.costs.filter(cost => cost.role !== 'Tutor').map(cost => cost.name).join(' and ');
  let winner;
  let text;
  if (result.learning) {
    const grant = awardLearning(run, choice, result);
    if (grant.error) return { ...failure(grant.error), run: input };
    result.learned = grant.learned;
    text = `${subject} studies ${result.technique}. ${result.learned ? 'The technique is ready to equip.' : 'Learning progress recorded.'}`;
  } else {
    if (spec.winnerBonus) {
      winner = result.changes.map(change => ({ id: change.id, name: change.name, value: change.before + rngFromSeed(`${seed}:${change.id}`)() * 18 }))
        .sort((a, b) => b.value - a.value || a.id.localeCompare(b.id))[0];
    }
    for (const change of result.changes) {
      change.after = Math.min(THROWING_FAMILIARITY_CAP, change.afterMin + (change.id === winner?.id ? spec.winnerBonus : 0));
      change.afterMin = change.after;
      setThrowingFamiliarity(run, change.id, result.tool, change.after);
    }
    text = winner ? `${winner.name} lands the tighter group.` : `${subject} finish${result.costs.length === 1 ? 'es' : ''} the drill and review${result.costs.length === 1 ? 's' : ''} the grouping.`;
  }
  const relationship = settlePracticeRelationship(run, result, seed, winner?.id);
  if (relationship.relationships.length) text += ` ${relationship.cause}`;
  for (const cost of result.costs) {
    const actor = state.actors.find(row => row.id === cost.id);
    const owner = development(run, cost.id);
    owner.fatigue = cost.fatigueBefore + cost.fatigue;
    actor.chakra -= cost.chakra;
    if (cost.toolsSpent) {
      actor.supplies = spendProjectileSupply(actor.supplies, { projectileCost: { [result.tool]: cost.toolsSpent } });
    }
    if (result.learned && cost.id === choice.actorId) {
      actor.techniques = [...new Set([...(actor.techniques || []), result.technique])];
      owner.history = [...(owner.history || []), { type: 'Technique Learned', day: run.day, mission: run.missions.activeMission.title, text }];
    }
  }
  return {
    ok: true, run: relationship.run,
    outcome: { ...result, winner: winner?.name, relationships: relationship.relationships, text },
  };
}
