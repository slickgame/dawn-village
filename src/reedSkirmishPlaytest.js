export const REED_SKIRMISH_PLAYTEST_SEED = 'reed-skirmish-playtest-v1';

const STARTING_FRACTIONS = Object.freeze({
  genin: { hp: .60, chakra: .65 },
  jonin: { hp: .72, chakra: .80 },
});

export function applyReedSkirmishStartingCondition(run) {
  const condition = run?.reedSkirmishPlaytest;
  const mission = run?.missions?.activeMission;
  if (!['fresh','injured'].includes(condition) || run.reedSkirmishConditionApplied ||
      mission?.archetype !== 'reed-survey' || mission.rank !== 'D' || mission.status !== 'deployed' ||
      !mission.fieldState || mission.travelItinerary || !mission.resources?.allies) return run;

  const resources = mission.resources;
  if (condition === 'fresh') return { ...run, reedSkirmishConditionApplied: mission.id };

  const allies = Object.fromEntries(Object.entries(resources.allies).map(([id, actor]) => {
    if (!(actor.hp > 0)) return [id, actor];
    const fraction = STARTING_FRACTIONS[id === 'player-jonin' ? 'jonin' : 'genin'];
    const hp = Math.min(actor.hp, Math.max(1, Math.round(actor.maxHp * fraction.hp)));
    const chakra = Math.min(actor.chakra, Math.round(actor.maxChakra * fraction.chakra));
    return [id, { ...actor, hp, chakra, hpRatio: hp / actor.maxHp, chakraRatio: chakra / actor.maxChakra }];
  }));
  // This only simulates a squad depleted by earlier travel. No new injuries,
  // fatigue, equipment change, training, or hospital state gets applied.
  return { ...run, reedSkirmishConditionApplied: mission.id,
    missions: { ...run.missions, activeMission: { ...mission, resources: { ...resources, allies } } } };
}
