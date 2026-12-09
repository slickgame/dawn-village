import {
  REED_ISLET_BATTLEFIELD_ID, chartedBlocksAt, chartedTile, chartedTileKey, refreshChartedSurvey, withReedBridgeMantlets
} from '../src/chartedBattlefield.js';
import { restartCombat } from '../src/combat.js';
import { meterSpeed, orderGauge } from '../src/combatConditions.js';
import { resolveFieldChoice, startMissionField } from '../src/fieldMissionM41b.js';
import { ensurePrototypeVisuals } from '../src/geninAssets.js';
import { generateSquad } from '../src/generator.js';
import { finalizeCreator, freshCreator } from '../src/joninCreation.js';
import {
  beginMissionDeployment, missionDeploymentReadiness, missionDeploymentRoster,
  setMissionDeploymentLeader, setMissionDeploymentSlot,
} from '../src/missionDeployment.js';
import { acceptMission, ensureMissionState, reedCrossingSurvey } from '../src/missionGeneration.js';
import { initializeMissionResources } from '../src/missionPersistence.js';
import { beginRoutineEncounter, checkForRoutineEncounter } from '../src/routineEncounter.js';

const seed = 'reed-islet-practice-v1';

function checked(result) {
  if (!result?.ok) throw new Error(`Reed Islet practice setup: ${result?.reason || 'missing route step'}`);
  return result.run;
}

/** Reach the real footbridge encounter and build the separate practice layout. */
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
  if (encounter.reason !== 'reed-footbridge' || contact.spec.id !== `${mission.id}:footbridge` ||
      contact.spec.chartedMapId !== REED_ISLET_BATTLEFIELD_ID) {
    throw new Error('Reed Islet practice did not reach the footbridge encounter.');
  }

  // The practice scenarios already opt into cover and Control separately.
  // In particular, the no-mantlet comparison must stay on the bare grid.
  const { reedIsletRules, ...spec } = contact.spec;
  return { ...run, missions: { ...run.missions, activeMission: { ...mission,
    routineEncounters: { ...mission.routineEncounters, active: { ...encounter, spec } } } } };
}

const shallowsSamples = { steady: 'reed-shallows-3', fall: 'reed-shallows-fall', compare: 'reed-shallows-match-376' };
const casterId = 'player-jonin';
const eastBank = { row: 7, col: 7 }; // H8, immediately south of the shallow entry.
const bridgeWatch = { row: 2, col: 1 }; // B3, leaves both routes to H3 clear.
const lowestControlGenin = battle => battle.combatants.filter(actor => actor.side === 'ally' && actor.kind === 'genin')
  .sort((a, b) => a.stats.Control - b.stats.Control || a.id.localeCompare(b.id))[0];
const point = label => ({ row: Number(label.slice(1)) - 1, col: label.charCodeAt(0) - 65 });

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
  const pilot = reedShallowsUnit(unit) === 'genin' ? lowestControlGenin(original) : caster;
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

export function reedBridgeCoverSetup(value) {
  return value === 'contact' ? 'contact' : 'approach';
}

/** Two positions in the same fight, with an isolated stock-cover comparison. */
export function makeReedBridgeCoverPractice({ setup, cover } = {}) {
  const run = makeReedIsletPractice();
  const original = restartCombat(run);
  const grid = original.chartedBattlefield;
  const squad = original.combatants.filter(actor => actor.side === 'ally');
  const rin = squad.find(actor => actor.id === casterId);
  const lookout = original.combatants.find(actor => actor.name === 'Reed Lookout');
  const enforcer = original.combatants.find(actor => actor.name === 'Toll Enforcer');
  const contact = reedBridgeCoverSetup(setup) === 'contact';
  const pilot = contact ? rin : lowestControlGenin(original);
  const others = squad.filter(actor => actor.id !== pilot?.id && actor.id !== rin?.id);
  const seats = contact
    ? [[rin, 'C6'], [others[0], 'C8'], [others[1], 'D8'], [others[2], 'C9'], [lookout, 'G6'], [enforcer, 'C2']]
    : [[pilot, 'F8'], [rin, 'E8'], [others[0], 'D8'], [others[1], 'E9'], [lookout, 'G6'], [enforcer, 'A3']];
  const positions = { ...grid?.positions };
  for (const [actor, tile] of seats) {
    const at = point(tile);
    if (!actor || !chartedTile(original, at) || chartedBlocksAt(original, at)) {
      throw new Error(`Bridge cover practice needs a clear ${tile} start for each fighter.`);
    }
    positions[actor.id] = at;
  }
  const readyAt = { ...original.gauge.readyAt };
  if (!contact && pilot.id !== rin.id) {
    // Put the flank/bridge decision on the Genin's first turn, with the
    // leader close behind. Neither pilot nor opponent gains different stats.
    readyAt[pilot.id] = readyAt[rin.id];
    readyAt[rin.id] += 5 / meterSpeed(pilot);
  }
  const opening = orderGauge(refreshChartedSurvey({
    ...original, gauge: { ...original.gauge, readyAt },
    chartedBattlefield: { ...grid, positions, shallowsControlPrototype: true }
  }));
  const battle = cover === 'stock' ? opening : withReedBridgeMantlets(opening);
  return { run, battle, pilot };
}

export function reedRouteTacticsSetup(value) {
  return value === 'flank' ? 'flank' : 'bridge';
}

/** Editable positions and turn order for technique practice, never new moves or rules. */
export function stageReedRouteTactics(original, { setup, sample } = {}) {
  const grid = original.chartedBattlefield;
  const allies = original.combatants.filter(actor => actor.side === 'ally');
  const rin = allies.find(actor => actor.id === casterId);
  const lookout = original.combatants.find(actor => actor.name === 'Reed Lookout');
  const enforcer = original.combatants.find(actor => actor.name === 'Toll Enforcer');
  const flank = reedRouteTacticsSetup(setup) === 'flank';
  const genin = allies.filter(actor => actor.id !== casterId);
  const knows = id => genin.find(actor => actor.actions?.some(action => action.id === id));
  const sweep = !flank && knows('sweeping-kick');
  const opener = flank ? rin : sweep || knows('guard-break');
  const openingMove = flank ? 'ember-shot' : sweep ? 'sweeping-kick' : 'guard-break';
  const others = allies.filter(actor => actor.id !== opener?.id && actor.id !== rin?.id);
  const seats = flank
    ? [[rin, 'H8'], [others[0], 'D8'], [others[1], 'E8'], [others[2], 'E9'], [lookout, 'G3'], [enforcer, 'C2']]
    : [[opener, 'C7'], [rin, 'C5'], [others[0], 'C8'], [others[1], 'D8'], [lookout, 'G6'], [enforcer, 'C6']];
  const positions = { ...grid?.positions };
  for (const [actor, tile] of seats) {
    const at = point(tile);
    if (!actor || !chartedTile(original, at) || chartedBlocksAt(original, at)) {
      throw new Error(`Reed route tactics requires a clear ${tile} start and the stock squad techniques.`);
    }
    positions[actor.id] = at;
  }

  const readyAt = { ...original.gauge.readyAt };
  const firstReady = Math.min(...Object.values(readyAt));
  readyAt[opener.id] = firstReady;
  // Give the two displayed actors consecutive opening opportunities. Nothing
  // reserves either action, and all later turns use the regular scheduler.
  const next = flank ? others[0] : rin;
  readyAt[next.id] = firstReady + 5 / meterSpeed(opener);
  const earliestOther = Math.min(...original.combatants.filter(a => a.id !== opener.id && a.id !== next.id)
    .map(a => readyAt[a.id]));
  if (earliestOther <= readyAt[next.id]) {
    readyAt[next.id] = (firstReady + earliestOther) / 2;
  }
  const replay = flank && shallowsSamples[reedShallowsSample(sample)];
  const battle = withReedBridgeMantlets(orderGauge(refreshChartedSurvey({
    ...original, gauge: { ...original.gauge, readyAt },
    combatants: !flank && !sweep
      ? original.combatants.map(actor => actor.id === enforcer.id
        ? { ...actor, guarding: true, guardSource: 'guard' } : actor) : original.combatants,
    chartedBattlefield: { ...grid, positions, shallowsControlPrototype: true,
      ...(replay ? { shallowsControlSeed: replay } : {}) }
  })));
  return { battle, opener, openingMove };
}

export function makeReedRouteTacticsPractice(options) {
  const run = makeReedIsletPractice();
  return { run, ...stageReedRouteTactics(restartCombat(run), options) };
}
