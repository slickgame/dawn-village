import {
  REED_ISLET_BATTLEFIELD_ID, chartedBlocksAt, chartedTile, chartedTileKey, refreshChartedSurvey
} from './chartedBattlefield.js';
import { restartCombat } from './combat.js';
import { meterSpeed, orderGauge } from './combatConditions.js';
import { resolveFieldChoice, startMissionField } from './fieldMissionM41b.js';
import { ensurePrototypeVisuals } from './geninAssets.js';
import { generateSquad } from './generator.js';
import { finalizeCreator, freshCreator } from './joninCreation.js';
import {
  beginMissionDeployment, missionDeploymentReadiness, missionDeploymentRoster,
  setMissionDeploymentLeader, setMissionDeploymentSlot,
} from './missionDeployment.js';
import { acceptMission, ensureMissionState, reedCrossingSurvey } from './missionGeneration.js';
import { initializeMissionResources } from './missionPersistence.js';
import { beginRoutineEncounter, checkForRoutineEncounter } from './routineEncounter.js';

const seed = 'reed-islet-practice-v1';

function checked(result) {
  if (!result?.ok) throw new Error(`Reed Islet practice setup: ${result?.reason || 'missing route step'}`);
  return result.run;
}

/** Reach the real footbridge encounter, then opt this disposable copy into grid B. */
export function makeReedIsletPractice() {
  const jonin = finalizeCreator({ ...freshCreator(), name: 'Rin', affinity: 'Fire',
    primary: 'Ninjutsu', secondary: 'Taijutsu', specialty: 'Generalist', selectedTechniqueIds: ['ember-shot'] });
  let run = ensureMissionState(ensurePrototypeVisuals({ seed, day: 3, squadNumber: 1,
    ryo: 150, jonin, squad: generateSquad(seed) }));
  const offer = reedCrossingSurvey(run);
  run = beginMissionDeployment(checked(acceptMission(run, offer.id)));
  const team = missionDeploymentRoster(run).filter(actor => actor.available).slice(0, 4);
  team.forEach((actor, slot) => { run = checked(setMissionDeploymentSlot(run, slot, actor.id)); });
  run = checked(setMissionDeploymentLeader(run, 'player-jonin'));
  const deployment = missionDeploymentReadiness(run);
  if (!deployment.ok || deployment.selectedCount !== 4) throw new Error('Reed Islet practice needs four available shinobi.');

  run = initializeMissionResources(checked(startMissionField(run)));
  for (const choice of ['reed-departure-baseline', 'reed-flood-markers-baseline']) {
    run = checkForRoutineEncounter(checked(resolveFieldChoice(run, choice))).run;
  }
  const contact = beginRoutineEncounter(run, 'standard');
  run = checked(contact);
  const mission = run.missions.activeMission;
  const encounter = mission.routineEncounters.active;
  if (encounter.reason !== 'reed-footbridge' || contact.spec.id !== `${mission.id}:footbridge`) {
    throw new Error('Reed Islet practice did not reach the footbridge encounter.');
  }

  // Replace Reed's legacy band-wide water only in the opt-in grid preview.
  const spec = { ...contact.spec, chartedMapId: REED_ISLET_BATTLEFIELD_ID,
    environment: { ...contact.spec.environment, waterBands: [] } };
  return { ...run, missions: { ...run.missions, activeMission: { ...mission,
    routineEncounters: { ...mission.routineEncounters, active: { ...encounter, spec } } } } };
}

const shallowsSamples = { steady: 'reed-shallows-3', fall: 'reed-shallows-fall', compare: 'reed-shallows-match-376' };
const casterId = 'player-jonin';
const eastBank = { row: 7, col: 7 }; // H8, immediately south of the shallow entry.
const bridgeWatch = { row: 2, col: 1 }; // B3, leaves both routes to H3 clear.

export function reedShallowsSample(value) {
  return Object.hasOwn(shallowsSamples, value) ? value : 'random';
}

export function reedShallowsUnit(value) {
  return value === 'genin' ? 'genin' : 'rin';
}

export function makeReedShallowsPractice(sample, unit) {
  const run = makeReedIsletPractice();
  const original = restartCombat(run);
  const grid = original.chartedBattlefield;
  const caster = original.combatants.find(actor => actor.id === casterId);
  const lowestControl = original.combatants.filter(actor => actor.side === 'ally' && actor.kind === 'genin')
    .sort((a, b) => a.stats.Control - b.stats.Control || a.id.localeCompare(b.id))[0];
  const pilot = reedShallowsUnit(unit) === 'genin' ? lowestControl : caster;
  const bridgeGuard = original.combatants.find(actor => actor.side === 'enemy' && actor.name === 'Toll Enforcer');
  const everyOccupied = new Set(Object.values(grid?.positions || {}).map(chartedTileKey));
  if (!grid || !caster || !pilot || !bridgeGuard || [eastBank, bridgeWatch].some(point =>
    !chartedTile(original, point) || chartedBlocksAt(original, point) || everyOccupied.has(chartedTileKey(point)))) {
    throw new Error('Reed shallows practice requires clear H8 and B3 starts.');
  }
  const positions = { ...grid.positions, [casterId]: eastBank, [bridgeGuard.id]: bridgeWatch };
  if (pilot.id !== casterId) {
    positions[casterId] = positions[pilot.id];
    positions[pilot.id] = eastBank;
  }
  // Swap the test pilot into the opening slot, and stage a teammate just behind
  // them. Native readiness and actions take over when the first command is used.
  const { readyAt } = original.gauge;
  const nextAlly = original.order.map(id => original.combatants.find(actor => actor.id === id))
    .find(actor => actor?.side === 'ally' && actor.id !== pilot.id);
  const openingReady = readyAt[casterId];
  const nearby = openingReady + 5 / meterSpeed(pilot);
  if (!nextAlly || original.order[0] !== casterId || !Number.isFinite(nearby)) {
    throw new Error('Reed shallows practice requires an opening pilot turn and a ready teammate.');
  }
  const followerReady = readyAt[nextAlly.id] > openingReady ? Math.min(nearby, readyAt[nextAlly.id]) : nearby;
  const replay = shallowsSamples[reedShallowsSample(sample)];
  const battle = orderGauge(refreshChartedSurvey({ ...original,
    gauge: { ...original.gauge, readyAt: { ...readyAt, [pilot.id]: openingReady, [nextAlly.id]: followerReady } },
    chartedBattlefield: { ...grid, positions, shallowsControlPrototype: true,
      ...(replay ? { shallowsControlSeed: replay } : {}) }
  }));
  return { run, battle, pilot };
}
