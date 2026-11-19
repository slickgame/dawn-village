import { formationBandOf } from './formation.js';
import { wallRows } from './bandWalls.js';
import { QUEUED_FUSION_RECIPES } from './queuedFusionRecipes.js';
import { followupKnowledgeKey, followupPairKey } from './terrainFollowups.js';

const SHRAPNEL = 'CJ-003';
const SCALDING = 'CJ-005';
const COMPONENT_LABELS = {
  [SHRAPNEL]: ['Kunai Fan', 'Cutting Gale'],
  [SCALDING]: ['Flame Arc', 'Water Wall']
};
const LANE_MOVES = { 'kunai-fan': 'cutting-gale', 'cutting-gale': 'kunai-fan' };
const PRACTICE_DAYS = 3;
const BREAKTHROUGH_CHANCE = 0.05;
const DAILY_CHEMISTRY = 3;
const FIELD_CHEMISTRY = 2;
const DAILY_DRILL = 5;
const capGain = (value, gain) => Math.max(0, Math.min(100, (Number(value) || 0) + gain));

export const QUEUED_FUSION_DRILLS = [
  {
    id: 'shrapnel-cyclone-drill',
    fusionRecipeId: SHRAPNEL,
    label: 'Shrapnel Cyclone Pair Drill',
    description: 'Spend a training day lining up Kunai Fan with Cutting Gale. Each eligible pair gains 3 Chemistry. Discover at 30 Chemistry after three qualifying practice days or field reports, then gain 5 Drill per day.',
    teamwork: 0, fatigue: 5, consumesDay: true
  },
  {
    id: 'scalding-veil-drill',
    fusionRecipeId: SCALDING,
    label: 'Scalding Veil Pair Drill',
    description: 'Spend a training day balancing Flame Arc and Water Wall for a safe retreat. Each eligible pair gains 3 Chemistry. Discover at 35 Chemistry after three qualifying practice days or field reports, then gain 5 Drill per day.',
    teamwork: 0, fatigue: 5, consumesDay: true
  }
];

function fusionPairs(run, recipeId, requireRest = false) {
  const labels = COMPONENT_LABELS[recipeId];
  if (!labels) return new Map();

  const available = member => member && !member.dead && (!requireRest ||
    (!member.hospitalized && Number(member.development?.fatigue || 0) < 85));
  const members = [
    ...(available(run.jonin) ? [{
      id: 'player-jonin',
      name: run.jonin.name || 'Jōnin',
      techniques: run.jonin.knownTechniques || []
    }] : []),
    ...(run.squad || []).filter(available).map(student => ({
      id: student.id,
      name: student.name || student.id,
      techniques: student.visible?.techniques || []
    }))
  ];

  const pairs = new Map();
  for (const a of members.filter(member => member.techniques.includes(labels[0]))) {
    for (const b of members.filter(member => member.techniques.includes(labels[1]))) {
      if (a.id === b.id) continue;
      const key = followupKnowledgeKey(recipeId, a.id, b.id);
      if (!pairs.has(key)) pairs.set(key, {
        name: `${a.name} + ${b.name}`,
        chemistryKey: followupPairKey(a.id, b.id)
      });
    }
  }
  return pairs;
}

export function queuedFusionDrillReason(run, recipeId) {
  if (fusionPairs(run, recipeId, true).size) return null;
  const labels = COMPONENT_LABELS[recipeId];
  return labels ? `Requires a rested pair who already know ${labels[0]} and ${labels[1]}.` : 'Unknown paired fusion drill.';
}

function mutableProgress(run) {
  return {
    ...run,
    comboKnowledge: { ...run.comboKnowledge },
    pairChemistry: { ...run.pairChemistry },
    queuedFusionPractice: { ...run.queuedFusionPractice }
  };
}

export function trainQueuedFusionDay(run, recipeId, day) {
  const token = String(day);
  if (run.queuedFusionDrillReceipts?.[token]) return run;
  const recipe = QUEUED_FUSION_RECIPES[recipeId];
  const pairs = fusionPairs(run, recipeId, true);
  if (!pairs.size || !recipe) return run;

  const next = mutableProgress(run);
  const notes = [];
  for (const [key, pair] of pairs) {
    const chemistry = capGain(next.pairChemistry[pair.chemistryKey], DAILY_CHEMISTRY);
    next.pairChemistry[pair.chemistryKey] = chemistry;
    const knowledge = next.comboKnowledge[key];
    if (knowledge?.learned) {
      const drill = capGain(knowledge.drill, DAILY_DRILL);
      next.comboKnowledge[key] = { ...knowledge, drill };
      notes.push(`${pair.name} · ${recipe.label} Drill ${drill}/${recipe.minimumDrill}, Chemistry ${chemistry}/${recipe.minimumChemistry}.`);
      continue;
    }

    const practice = capGain(next.queuedFusionPractice[key], 1);
    next.queuedFusionPractice[key] = practice;
    if (practice >= PRACTICE_DAYS && chemistry >= recipe.minimumChemistry) {
      next.comboKnowledge[key] = { learned: true, drill: 0, learnedDay: day, route: 'squad-drill-discovery' };
      notes.push(`${pair.name} discovered ${recipe.label}. Paired drills now build mastery.`);
    } else {
      notes.push(`${pair.name} · ${recipe.label} practice ${Math.min(practice, PRACTICE_DAYS)}/${PRACTICE_DAYS}, Chemistry ${chemistry}/${recipe.minimumChemistry}.`);
    }
  }
  next.queuedFusionDrillReceipts = { ...run.queuedFusionDrillReceipts, [token]: recipeId };
  next.queuedFusionDrillNote = notes.join(' ');
  return next;
}

const knows = (actor, id) => actor.actions?.some(move => move.id === id);
const realAlly = actor => actor?.side === 'ally' && actor.hp > 0 && !['puppet', 'summon', 'clone'].includes(actor.kind);

function addObservation(actor, teammate, recipeId, rescuedId = null) {
  const key = followupKnowledgeKey(recipeId, actor.id, teammate.id);
  if (actor.queuedFusionEvidence?.some(event => event.key === key && event.rescuedId === rescuedId)) return;
  actor.queuedFusionEvidence = [
    ...(actor.queuedFusionEvidence || []),
    { key, recipeId, actorId: actor.id, teammateId: teammate.id, rescuedId }
  ];
}

// Call only after an ordinary component deals positive HP damage. Resolve on the
// combat draft so observations survive timeline saves and cannot leak from previews.
export function recordQueuedFusionPractice(state, actor, action, target) {
  const companion = LANE_MOVES[action.id];
  if (!companion && action.id !== 'flame-arc') return;
  if (!realAlly(actor) || target.side === actor.side || !knows(actor, action.id)) return;
  const band = formationBandOf(target);
  if (companion) {
    actor.queuedFusionPracticeLanes = {
      ...actor.queuedFusionPracticeLanes,
      [band]: { component: action.id, turn: Number(actor.conditionTurn || 0) }
    };
    for (const teammate of state.combatants) {
      if (!realAlly(teammate) || teammate.id === actor.id || !knows(teammate, companion)) continue;
      const lane = teammate.queuedFusionPracticeLanes?.[band];
      const age = lane ? Number(teammate.conditionTurn || 0) - lane.turn : Infinity;
      if (lane?.component === companion && age >= 0 && age <= 1) addObservation(actor, teammate, SHRAPNEL);
    }
    return;
  }

  const clock = Number(state.terrainObservationClock ?? state.gauge?.clock ?? 0);
  const wall = wallRows({ ...state, gauge: { ...state.gauge, clock } })
    .find(w => w.element === 'Water' && w.side === actor.side && w.band === band && w.sourceId !== actor.id);
  if (!wall) return;
  const water = state.combatants.find(member => member.id === wall.sourceId);
  if (!realAlly(water) || !knows(water, 'water-wall')) return;

  for (const member of state.combatants) {
    if (realAlly(member) && member.id !== actor.id && formationBandOf(member) === band &&
        member.hp <= member.maxHp * 0.5) addObservation(actor, water, SCALDING, member.id);
  }
}

export function queuedFusionLearningEvidence(battle) {
  return (battle?.combatants || [])
    .filter(actor => actor.side === 'ally')
    .flatMap(actor => actor.queuedFusionEvidence || []);
}

function stableRoll(key) {
  let hash = 2166136261;
  for (const char of key) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return (hash >>> 0) / 4294967296;
}

export function applyQueuedFusionBattleLearning(run, report, awardDrill) {
  const observations = report?.queuedFusionLearning;
  if (!report?.completed || !report.id || !observations?.length || run.queuedFusionLearningReceipts?.[report.id]) {
    return { run, discoveries: [] };
  }

  const eligible = new Map([
    ...fusionPairs(run, SHRAPNEL),
    ...fusionPairs(run, SCALDING)
  ]);
  const next = mutableProgress(run);
  const seen = new Set();
  const discoveries = [];
  for (const { recipeId, actorId, teammateId, rescuedId } of observations) {
    const recipe = QUEUED_FUSION_RECIPES[recipeId];
    if (!recipe) continue;
    const key = followupKnowledgeKey(recipeId, actorId, teammateId);
    const pair = eligible.get(key);
    if (!pair || seen.has(key)) continue;
    if (recipeId === SCALDING &&
        (!rescuedId || !report.endingState?.allies?.some(ally => ally.id === rescuedId && ally.hp > 0))) continue;

    seen.add(key);
    const chemistry = capGain(next.pairChemistry[pair.chemistryKey], FIELD_CHEMISTRY);
    next.pairChemistry[pair.chemistryKey] = chemistry;
    next.queuedFusionPractice[key] = capGain(next.queuedFusionPractice[key], 1);

    if (next.comboKnowledge[key]?.learned) {
      awardDrill?.(next, recipeId, actorId, teammateId);
    } else if (chemistry >= recipe.minimumChemistry &&
        stableRoll(`${run.seed}|${report.id}|${key}`) < BREAKTHROUGH_CHANCE) {
      next.comboKnowledge[key] = { learned: true, drill: 0, learnedDay: report.day ?? run.day, route: 'battlefield-breakthrough' };
      discoveries.push({ actorId: key, actorName: pair.name, to: recipe.label, progress: 100, learned: true });
    }
  }

  if (!seen.size) return { run, discoveries };
  next.queuedFusionLearningReceipts = { ...run.queuedFusionLearningReceipts, [report.id]: true };
  return { run: next, discoveries };
}
