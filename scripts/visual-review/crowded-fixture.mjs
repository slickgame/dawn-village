import path from 'node:path';
import { pathToFileURL } from 'node:url';

const defaultSourceDirectory = path.resolve(import.meta.dirname, '../../src');

/** Builds a seven-fighter checkpoint from the production combat roster. */
export function makeCrowdedFixture(sourceDirectory = defaultSourceDirectory) {
  return buildCrowdedFixture(sourceDirectory, {});
}

/** Gives the same crowded roster a legal two-target Water technique. */
export function makeCrowdedBandFixture(sourceDirectory = defaultSourceDirectory) {
  return buildCrowdedFixture(sourceDirectory, {
    affinity: 'Water', selectedTechniqueIds: ['water-bullet', 'surging-current'],
  });
}

async function buildCrowdedFixture(sourceDirectory, creatorOverrides) {
  const load = file => import(pathToFileURL(path.resolve(sourceDirectory, file)).href);
  const [
    { createCombat },
    { generateSquad },
    { ensureIntegratedRun },
    { ensureMissionState },
    { ensurePrototypeVisuals },
    { creationTechnique, finalizeCreator, freshCreator },
    { applyCondition },
    { combatCheckpointIdentity },
  ] = await Promise.all([
    load('combat.js'),
    load('generator.js'),
    load('trainingIntegration.js'),
    load('missionGeneration.js'),
    load('geninAssets.js'),
    load('joninCreation.js'),
    load('combatConditions.js'),
    load('combatCheckpoint.js'),
  ]);

  const seed = 'status-review-48';
  const jonin = finalizeCreator({
    ...freshCreator(), name: 'Sensei', primary: 'Ninjutsu', secondary: 'Taijutsu',
    ...creatorOverrides,
  });
  jonin.knownTechniques = [...jonin.knownTechniques, 'Shuriken Fan'];
  const run = ensureMissionState(ensurePrototypeVisuals(ensureIntegratedRun({
    seed, day: 1, ryo: 0, jonin, squad: generateSquad(seed),
  })));
  const battle = createCombat(run);
  const [leader, partner, next, reserve] = battle.combatants.filter(actor => actor.side === 'ally');
  const enemies = battle.combatants.filter(actor => actor.side === 'enemy');

  Object.assign(leader, {
    formationBand: 'Front',
    actions: [...leader.actions, creationTechnique('kunai-fan')],
    equipment: [...new Set([...leader.equipment, 'Kunai', 'Shuriken'])],
    supplies: { ...leader.supplies, Kunai: 6, Shuriken: 9 },
    priorityWeapon: 'Kunai',
    weaponPriority: 'Kunai',
    tool: 75,
    toolsProficiency: 75,
    weaponFamiliarities: { ...leader.weaponFamiliarities, Kunai: 75, Shuriken: 75 },
    chakra: 100,
    maxChakra: Math.max(100, leader.maxChakra),
    jonin: { ...leader.jonin, specialty: 'Ninja Tools', priorityWeapons: ['Kunai'] },
    stats: { ...leader.stats, Perception: 75, Control: 75, Resolve: 75 },
  });
  Object.assign(partner, {
    formationBand: 'Front',
    actions: [...partner.actions, creationTechnique('cutting-gale')],
    chakra: 100,
    maxChakra: Math.max(100, partner.maxChakra),
    stats: { ...partner.stats, Perception: 75, Control: 75, Resolve: 75 },
    disciplines: { ...partner.disciplines, Ninjutsu: 75 },
  });
  next.formationBand = 'Back';
  reserve.formationBand = 'Back';
  for (const enemy of enemies) {
    enemy.formationBand = 'Mid';
    enemy.hp = 120;
    enemy.maxHp = 120;
  }
  Object.assign(enemies[0], applyCondition(enemies[0], 'off-balance', 'physical', { turns: 3 }));
  Object.assign(enemies[1], applyCondition(enemies[1], 'wet', 'water', { turns: 3 }));
  Object.assign(enemies[2], applyCondition(enemies[2], 'slow', 'physical', { turns: 3 }));

  const enemyIds = enemies.map(actor => actor.id);
  battle.order = [leader.id, partner.id, next.id, reserve.id, ...enemyIds];
  battle.turnIndex = 0;
  battle.gauge = {
    clock: 0,
    readyAt: {
      [leader.id]: 0, [partner.id]: .01, [next.id]: .02, [reserve.id]: .03,
      [enemyIds[0]]: 2, [enemyIds[1]]: 3, [enemyIds[2]]: 4,
    },
    turns: {},
  };
  const recipeId = 'CJ-003';
  const pair = [leader.id, partner.id].sort();
  battle.comboKnowledge = { [JSON.stringify([recipeId, ...pair])]: { learned: true, drill: 90 } };
  battle.pairChemistry = { [JSON.stringify(pair)]: 90 };
  battle.environment = { ...battle.environment, groundAvailable: true };
  const fusionChoice = { recipeId, partnerId: partner.id, band: 'Mid', targetIds: enemyIds };
  const identity = combatCheckpointIdentity(run);
  return { run, battle, identity, leaderId: leader.id, partnerId: partner.id, nextId: next.id, enemyIds, fusionChoice };
}
