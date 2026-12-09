import { chartedBlocksAt, chartedPosition, chartedTile, chartedTileKey, chartedTileLabel, refreshChartedSurvey } from './chartedBattlefield.js';
import { restartCombat } from './combat.js';
import { finalizeCreator, freshCreator } from './joninCreation.js';
import { initializeMissionResources } from './missionPersistence.js';
import { makeReedIsletPractice } from './reedIsletPreview.js';

const casterId = 'player-jonin';
const opening = { row: 7, col: 5 }; // F8, on the south bank
const bridgeApproach = { row: 4, col: 2 }; // C5, on the bridge

export function earthWallResponseSetup(setup) {
  return setup === 'detour' || setup === 'pressure' ? setup : 'breach';
}

function responsePositions(battle, positions, setup) {
  // Only stage positions. All combatants keep their real kits, visibility,
  // starting resources, and turn order on the unchanged Reed Islet map.
  const seats = {
    breach: { caster: 'H10' },
    detour: { caster: 'D8', D9: 'C8', E9: 'C9', D10: 'B9', 'Toll Enforcer': 'F8' },
    pressure: { 'Toll Enforcer': 'C5' }
  }[setup];
  const result = { ...positions };
  for (const [seat, tile] of Object.entries(seats)) {
    const unit = battle.combatants.find(actor => {
      if (seat === 'caster') return actor.id === casterId;
      if (actor.side === 'enemy') return actor.name === seat;
      const start = positions[actor.id];
      return start && chartedTileLabel(start) === seat;
    });
    const point = { row: Number(tile.slice(1)) - 1, col: tile.charCodeAt(0) - 65 };
    if (!unit || !chartedTile(battle, point) || chartedBlocksAt(battle, point)) {
      throw new Error(`The Earth Wall response drill requires a clear ${tile} start for ${seat}.`);
    }
    result[unit.id] = point;
  }
  if (new Set(Object.values(result).map(chartedTileKey)).size !== Object.keys(result).length) {
    throw new Error('The Earth Wall response drill requires separate actor starts.');
  }
  return result;
}

/** The Reed practice roster and map, with a legal Earth user in an authored opening. */
export function makeEarthWallPractice({ scenario, setup, responsePolicy } = {}) {
  const reed = makeReedIsletPractice();
  const jonin = finalizeCreator({ ...freshCreator(), name: 'Rin', affinity: 'Earth',
    primary: 'Ninjutsu', secondary: 'Taijutsu', specialty: 'Generalist', selectedTechniqueIds: ['earth-wall'] });
  // The preview has not spent route resources. Rebuild them so the Earth
  // creator's live combat stats and supplies are used instead of Fire Rin's.
  const { resources, ...mission } = reed.missions.activeMission;
  const run = initializeMissionResources({ ...reed, jonin,
    missions: { ...reed.missions, activeMission: mission } });
  const standard = restartCombat(run);
  const grid = standard.chartedBattlefield;
  if (!grid || chartedTile(standard, opening) !== 'open' || standard.combatants.some(unit => {
    const position = chartedPosition(standard, unit.id);
    return position?.row === opening.row && position?.col === opening.col;
  })) throw new Error('Earth Wall practice requires an empty south-bank opening.');
  let positions = { ...grid.positions, [casterId]: { ...opening } };
  if (scenario === 'choke-point') {
    const enforcer = standard.combatants.find(unit => unit.side === 'enemy' && unit.name === 'Toll Enforcer');
    if (!enforcer || chartedTile(standard, bridgeApproach) !== 'bridge' || standard.combatants.some(unit => {
      const position = chartedPosition(standard, unit.id);
      return position?.row === bridgeApproach.row && position?.col === bridgeApproach.col;
    })) throw new Error('The Earth Wall choke-point drill requires a clear C5 bridge start.');
    // Start the same test at the moment the enforcer is approaching the
    // bridge exit. All actors, turns, techniques, and responses remain real.
    positions[enforcer.id] = { ...bridgeApproach };
  }
  const response = scenario === 'enemy-response';
  if (response) positions = responsePositions(standard, positions, earthWallResponseSetup(setup));
  const battle = refreshChartedSurvey({ ...standard, chartedBattlefield: {
    ...grid, earthWallPrototype: true,
    ...(response && responsePolicy !== 'stock' ? { earthWallResponsePrototype: true } : {}), positions,
  } });
  return { run, battle };
}
