import { rollTreasureContents } from './fieldTreasure.js';

const LANTERN_RUN = 'lantern-run';
// This contract uses the standard D-rank pool, not Cat or Silverleaf signature loot.
const LANTERN_CHEST_POOL_VERSION = 49;

export const LANTERN_REWARD_OBJECTIVES = Object.freeze([
  { id: 'squad-survives', label: 'All squad members survive', tier: 'Bronze', evidenceKey: 'squadSurvived' },
  { id: 'no-consumables', label: 'No consumable items used', tier: 'Silver', evidenceKey: 'noConsumablesUsed' },
  { id: 'all-enemies', label: 'All enemies defeated', tier: 'Silver', evidenceKey: 'allEnemiesDefeated' },
  { id: 'courier-unharmed', label: 'Courier takes no damage', tier: 'Gold', evidenceKey: 'courierUnharmed' }
].map(Object.freeze));

export function evaluateLanternRewardObjectives(mission, outcome) {
  if (mission?.archetype !== LANTERN_RUN || mission.optionalObjectivesEnabled !== true) return undefined;
  const evidence = mission.objectiveState?.lanternRewardEvidence;
  const success = outcome === 'Success' && !!mission.objectiveState?.extraction;
  return LANTERN_REWARD_OBJECTIVES.map(({ id, label, tier, evidenceKey }) => ({
    id, label, tier,
    result: !success ? 'missed' : evidence?.[evidenceKey] === true ? 'met'
      : evidence?.[evidenceKey] === false ? 'missed' : 'untracked'
  }));
}

// Pure calculation. The existing reward journal is the one-time settlement gate.
// Contents are generated only when the report is filed and then stored on it.
export function lanternObjectiveRewardsForReport(report) {
  const items = {};
  const equipment = {};
  const drops = [];
  const rows = report?.optionalObjectives;
  if (!report?.finalized || report.outcome !== 'Success' || !report.missionId
      || report.objectiveResult?.archetype !== LANTERN_RUN || report.postedRank !== 'D'
      || !Array.isArray(rows)) return { items, equipment, drops };

  const objectives = LANTERN_REWARD_OBJECTIVES.map(({ id, label, tier }) => {
    const row = rows.find((entry) => entry.id === id);
    const result = row?.result === 'met' || row?.result === 'missed' ? row.result : 'untracked';
    if (result !== 'met') return { id, label, tier, result };
    // Seed by objective, not tier. Both Silver chests can be earned independently.
    const contents = rollTreasureContents(report.missionId, 'objective:' + id, tier,
      LANTERN_CHEST_POOL_VERSION, { kind: LANTERN_RUN, rank: report.postedRank });
    const reward = { ...contents, missionId: report.missionId, objectiveId: id,
      channel: 'objective-chest', unlocked: true, keySpent: false, status: 'collected' };
    for (const [itemId, count] of Object.entries(reward.items)) items[itemId] = (items[itemId] || 0) + count;
    for (const [gearId, count] of Object.entries(reward.equipment || {})) equipment[gearId] = (equipment[gearId] || 0) + count;
    drops.push(reward);
    return { id, label, tier, result, reward };
  });
  return { items, equipment, drops, objectives };
}
