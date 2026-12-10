import { SQUAD_ACTIVITIES } from './trainingDiscovery.js';
import { loadCombatCheckpoint } from './combatCheckpoint.js';
import { firestormMentorAvailable, trainFirestormMentorDay } from './firestormLearning.js';
import { FIRESTORM_RECIPE, comboTeamKey } from './firestormReservation.js';
import { firestormTrainingPairs, trainFirestormDay } from './firestormTraining.js';
import { campaignDowntimeReason, campaignFighterUnavailable, ensureHospitalCareState } from './hospitalCare.js';
import { queuedFusionDrillReason, trainQueuedFusionDay } from './queuedFusionLearning.js';
import { terrainFollowupDrillReason, trainTerrainFollowupDay } from './terrainFollowupLearning.js';
import { QUEUED_FUSION_RECIPES } from './queuedFusionRecipes.js';
import { FOLLOWUP_RECIPES } from './terrainFollowups.js';

export const COMBINATION_GUIDE = [
  [FIRESTORM_RECIPE, 'Fire Wall + Vacuum Pull',
    'A Fire Genin can develop Fire Wall through Ember Shot practice. A Wind Jōnin can select Vacuum Pull at creation. Pair drills can discover the recipe. Field practice can earn a mentor referral.'],
  [FOLLOWUP_RECIPES['CJ-002'], 'Slick Ground + Chain Arc',
    'Water Bullet practice develops Slick Ground. Land ordinary Chain Arc through a teammate’s live Slick Ground in mission combat to discover the recipe.'],
  [QUEUED_FUSION_RECIPES['CJ-003'], 'Kunai Fan + Cutting Gale',
    'An equipped Kunai Throw builds toward Kunai Fan when familiarity is high enough. Pair drills build the shared recipe.'],
  [FOLLOWUP_RECIPES['CJ-004'], 'Slick Ground + Ground Shift',
    'Water Bullet practice develops Slick Ground. Earn Chemistry and at least three qualifying drills or field reports to discover the recipe.'],
  [QUEUED_FUSION_RECIPES['CJ-005'], 'Flame Arc + Water Wall',
    'Water Bullet practice develops Water Wall. A Fire Jōnin can select Flame Arc at creation. Pair drills build the shared recipe.'],
].map(([recipe, components, path]) => ({
  id: recipe.id, label: recipe.label, components, path,
  chemistry: recipe.minimumChemistry ?? recipe.chemistry,
  drill: recipe.minimumDrill ?? recipe.drill,
}));

const sessions = [
  {
    id: 'firestorm', label: 'Firestorm Pair Drill',
    description: 'Put Fire Wall and Vacuum Pull together. Eligible pairs build Chemistry and can discover Firestorm. Pairs who know the recipe also earn Drill.',
    available: run => firestormTrainingPairs(run).length > 0,
    practice: trainFirestormDay, note: 'firestormTrainingNote', receipts: 'firestormTrainingReceipts'
  },
  {
    id: 'firestorm-mentor', label: 'Firestorm Mentor Lesson',
    description: 'Use an earned referral. Two separate lessons teach Firestorm to an eligible pair, and later pair drills build reliability.',
    available: firestormMentorAvailable,
    practice: trainFirestormMentorDay, note: 'firestormTrainingNote', receipts: 'firestormMentorReceipts'
  },
  ...SQUAD_ACTIVITIES.filter(activity => activity.recipeId).map(({id, label, description, recipeId}) => ({
    id, label, description,
    available: run => !terrainFollowupDrillReason(run, recipeId),
    practice: (run, day) => trainTerrainFollowupDay(run, recipeId, day),
    note: 'terrainFollowupDrillNote', receipts: 'terrainFollowupDrillReceipts'
  })),
  ...SQUAD_ACTIVITIES.filter(activity => activity.fusionRecipeId).map(({id, label, description, fusionRecipeId}) => ({
    id, label, description,
    available: run => !queuedFusionDrillReason(run, fusionRecipeId),
    practice: (run, day) => trainQueuedFusionDay(run, fusionRecipeId, day),
    note: 'queuedFusionDrillNote', receipts: 'queuedFusionDrillReceipts'
  }))
];

function pairPracticeContext(run, { battlePending = false } = {}) {
  if (!run) return { reason: 'Open a campaign to practice.' };
  const reason = campaignDowntimeReason(run, { battlePending: battlePending || !!loadCombatCheckpoint(run) });
  if (reason) return { reason };

  const ready = ensureHospitalCareState(run);
  const day = Math.max(1, Number(ready.day) || 1);
  if (sessions.some(session => ready[session.receipts]?.[day])) {
    return { reason: 'The squad has already completed a pair session today.' };
  }

  const available = member => member && !campaignFighterUnavailable(member) &&
    Number(member.development?.fatigue ?? member.fatigue ?? 0) < 85;
  const participants = {
    ...ready,
    jonin: available(ready.jonin) ? ready.jonin : null,
    squad: (ready.squad || []).filter(available)
  };
  return { ready, day, participants, sessions: sessions.filter(session => session.available(participants)) };
}

function mentorProgress(before, after) {
  const names = new Map([['player-jonin', before.jonin?.name || 'Jōnin'], ...before.squad.map(student => [student.id, student.name])]);
  const updates = [];
  for (const pair of firestormTrainingPairs(before)) {
    const key = comboTeamKey(...pair);
    const offer = after.firestormMentorOffers?.[key];
    if (!offer || offer.progress === before.firestormMentorOffers?.[key]?.progress) continue;
    const team = pair.map(id => names.get(id) || id).join(' + ');
    updates.push(after.comboKnowledge?.[key]?.learned
      ? `${team} learned Firestorm Vortex. Pair drills can now build its reliability.`
      : `${team} completed lesson ${offer.progress} of ${offer.requiredDays || 2}.`);
  }
  return [...new Set(updates)].join(' ');
}

export function pairPracticeChoices(run, options) {
  const context = pairPracticeContext(run, options);
  return (context.sessions || []).map(({id, label, description}) => ({id, label, description, days: 1}));
}

export function resolvePairPractice(run, id, options) {
  const context = pairPracticeContext(run, options);
  if (context.reason) return { ok: false, run, reason: context.reason };
  const session = context.sessions.find(row => row.id === id);
  if (!session) return { ok: false, run, reason: 'This pair session is no longer available.' };

  const { ready, day, participants } = context;
  const practiced = session.practice(participants, day);
  // Recipe resolvers update pair progress against the eligible roster. Keep the full campaign roster on return.
  const next = ensureHospitalCareState({ ...practiced, jonin: ready.jonin, squad: ready.squad, day: day + 1 });
  const message = id === 'firestorm-mentor' ? mentorProgress(participants, practiced) : practiced[session.note];
  return { ok: true, run: next, label: session.label, message };
}
