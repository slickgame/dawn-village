import { FIRESTORM_RECIPE } from './firestormReservation.js';
import { campaignFighterUnavailable } from './hospitalCare.js';
import { QUEUED_FUSION_RECIPES } from './queuedFusionRecipes.js';
import { FOLLOWUP_RECIPES, followupKnowledgeKey, followupPairKey } from './terrainFollowups.js';

const RECIPES = { [FIRESTORM_RECIPE.id]: FIRESTORM_RECIPE, ...FOLLOWUP_RECIPES, ...QUEUED_FUSION_RECIPES };
const FIELD_DRILL = 2;
const JONIN_ID = 'player-jonin';

export function missionComboSuccesses(battle) {
  const terrain = (battle.terrainFollowups || [])
    .filter(row => row.status === 'succeeded' && battle.terrainFollowupReceipts?.[row.id]?.status === 'succeeded')
    .map(({ recipeId, actorId, waterId }) => ({ recipeId, firstId: actorId, secondId: waterId }));
  const queued = (battle.queuedFusions || [])
    .filter(row => row.status === 'succeeded' && battle.queuedFusionReceipts?.[row.id]?.status === 'succeeded')
    .map(({ recipeId, primerId, partnerId }) => ({ recipeId, firstId: primerId, secondId: partnerId }));
  return [...terrain, ...queued];
}

function missionParticipants(run, report) {
  const mission = run.missions?.activeMission;
  const members = new Map((run.squad || []).map(member => [member.id, member]));
  if (run.jonin) members.set(JONIN_ID, run.jonin);
  const participants = new Map();
  for (const { id, kind } of report.endingState?.allies || []) {
    const member = members.get(id);
    const expectedKind = id === JONIN_ID ? 'jonin' : 'genin';
    if (!member || campaignFighterUnavailable(member) || kind !== expectedKind ||
        report.startingAllies?.[id]?.actorKind !== expectedKind ||
        !Object.hasOwn(mission.resources?.allies || {}, id)) continue;
    participants.set(id, member.name || member.visible?.name || id);
  }
  return participants;
}

export function missionComboDrill(run, report) {
  if (!report.missionId && !report.missionEncounterId) return null;
  const mission = run.missions?.activeMission;
  const openEncounter = [mission?.encounterState, mission?.routineEncounters?.active].some(encounter =>
    encounter?.status === 'combat' && encounter.spec?.id === report.missionEncounterId
  );
  const encounterKey = report.completed && report.missionComboVerified === true && report.id && report.missionId && report.missionId === mission?.id &&
    report.missionEncounterId && openEncounter ? JSON.stringify([report.missionId, report.missionEncounterId]) : null;
  const canSettle = encounterKey && !Object.hasOwn(run.missionComboDrillReceipts || {}, encounterKey);
  const participants = canSettle ? missionParticipants(run, report) : new Map();
  const claims = {};
  const gains = [];

  function award(next, recipeId, firstId, secondId) {
    const recipe = Object.hasOwn(RECIPES, recipeId) && RECIPES[recipeId];
    if (!recipe || firstId === secondId || !participants.has(firstId) || !participants.has(secondId)) return false;

    const pair = followupPairKey(firstId, secondId);
    const key = followupKnowledgeKey(recipeId, firstId, secondId);
    const knowledge = next.comboKnowledge?.[key];
    if (claims[pair] || run.comboKnowledge?.[key]?.learned !== true || knowledge?.learned !== true) return false;

    claims[pair] = recipeId;
    const drillBefore = Math.max(0, Number(knowledge.drill) || 0);
    const drillAfter = Math.min(100, drillBefore + FIELD_DRILL);
    if (drillAfter > drillBefore) {
      next.comboKnowledge[key] = { ...knowledge, drill: drillAfter };
      gains.push({
        recipeId, label: recipe.label, actorIds: [firstId, secondId],
        pairName: `${participants.get(firstId)} + ${participants.get(secondId)}`,
        drillBefore, drillAfter, drillGain: drillAfter - drillBefore
      });
    }
    return true;
  }

  function commit(next) {
    if (!canSettle) return next;
    // Close the encounter even if it only taught the recipe. Replaying its
    // report cannot turn discovery into Drill or add a new pair after settlement.
    return { ...next, missionComboDrillReceipts: {
      ...next.missionComboDrillReceipts,
      [encounterKey]: claims
    } };
  }

  return { award, commit, gains };
}
