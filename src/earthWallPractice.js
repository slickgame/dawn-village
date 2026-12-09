import { chartedPosition, chartedTile, refreshChartedSurvey } from './chartedBattlefield.js';
import { restartCombat } from './combat.js';
import { finalizeCreator, freshCreator } from './joninCreation.js';
import { initializeMissionResources } from './missionPersistence.js';
import { makeReedIsletPractice } from './reedIsletPreview.js';

const casterId = 'player-jonin';
const opening = { row: 7, col: 5 }; // F8, on the south bank
const bridgeApproach = { row: 4, col: 2 }; // C5, on the bridge

/** The Reed practice roster and map, with a legal Earth user in an authored opening. */
export function makeEarthWallPractice({ scenario } = {}) {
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
  const positions = { ...grid.positions, [casterId]: { ...opening } };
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
  const battle = refreshChartedSurvey({ ...standard, chartedBattlefield: {
    ...grid, earthWallPrototype: true, positions,
  } });
  return { run, battle };
}
