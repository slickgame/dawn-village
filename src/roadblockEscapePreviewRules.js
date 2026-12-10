export const ROADBLOCK_ESCAPE_PREVIEW_RULES = 'roadblock-escape-v1';
export const ROADBLOCK_ESCAPE_LAYOUT = 'roadblock-escape';
export const ROADBLOCK_ESCAPE_TITLE = 'Roadblock Escape';
export const ROADBLOCK_ESCAPE_ROCK_KEY = '11,2'; // C12
export const ROADBLOCK_ESCAPE_ROCK_HP = 34;

export const ROADBLOCK_NO_CONSUMABLES = Object.freeze({
  id: 'no-consumable-items',
  label: 'Use no consumable items',
  reward: Object.freeze({ type: 'chest', tier: 'Bronze', unlocked: true })
});

export function roadblockHasNoConsumablesObjective(mission) {
  return mission?.archetype === ROADBLOCK_ESCAPE_LAYOUT &&
    mission.additionalObjectives?.some(objective => objective.id === ROADBLOCK_NO_CONSUMABLES.id);
}
