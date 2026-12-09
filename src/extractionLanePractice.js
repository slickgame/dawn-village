import { chartedTileKey, refreshChartedSurvey } from './chartedBattlefield.js';
import { commitLanternEscortInteraction, LANTERN_COURIER_ID } from './lanternEscort.js';
import { makeLanternRunPractice } from './lanternRunPractice.js';

export const extractionLane = Object.freeze({
  carrier: Object.freeze({ row: 6, col: 2 }), // C7
  breach: Object.freeze({ row: 11, col: 2 }), // C12
  breachHp: 34,
  exit: Object.freeze({ row: 14, col: 1 }), // B15
});

export const extractionHandoff = Object.freeze({
  start: Object.freeze({ row: 7, col: 3 }), // D8
  drop: Object.freeze({ row: 9, col: 3 }), // D10, beside both lanes
  recover: Object.freeze({ row: 9, col: 2 }), // C10
  carrierHp: 8,
});

/** Only called by the disposable combat preview. Stock Lantern Run is not changed. */
export function makeExtractionLanePractice() {
  const { run, battle: opening } = makeLanternRunPractice();
  const [leader, first, second, support] = opening.combatants.filter(unit => unit.side === 'ally');
  const [lookout, pursuer] = opening.combatants.filter(unit => unit.side === 'enemy');
  const { carrier, breach, breachHp } = extractionLane;
  const key = chartedTileKey(breach);
  const grid = opening.chartedBattlefield;
  const staged = {
    ...opening,
    missionEncounter: { ...opening.missionEncounter, title: 'Roadblock Escape', subtitle: 'Hoshino Crossing · extraction practice' },
    chartedBattlefield: {
      ...grid,
      positions: {
        ...grid.positions,
        [leader.id]: { ...carrier },
        [first.id]: { row: 8, col: 3 },
        [second.id]: { row: 9, col: 1 },
        [support.id]: { row: 8, col: 2 },
        [lookout.id]: { row: 13, col: 3 },
        [pursuer.id]: { row: 4, col: 2 },
      },
      tiles: { ...grid.tiles, [key]: 'rock' },
      coverHp: { ...grid.coverHp, [key]: breachHp },
    },
    log: ['The squad has a courier to get out. The old road is blocked by cracked rock.'],
  };
  const carried = commitLanternEscortInteraction(staged, leader, grid.lanternEscort.courierAt, {
    id: LANTERN_COURIER_ID,
  });
  return { run, battle: refreshChartedSurvey(carried), openingAim: null };
}

/** Match the fork on both replays. The real move, knockout and pickup still have to happen. */
export function makeExtractionHandoffPractice() {
  const base = makeExtractionLanePractice();
  const grid = base.battle.chartedBattlefield;
  const carrierId = grid.lanternEscort.carrierId;
  const rescuer = base.battle.combatants.find(unit => unit.side === 'ally' && unit.id !== carrierId);
  const { start, drop, recover, carrierHp } = extractionHandoff;
  const battle = refreshChartedSurvey({
    ...base.battle,
    missionEncounter: {
      ...base.battle.missionEncounter,
      title: 'Roadblock Escape · Carrier Handoff',
      subtitle: 'Hoshino Crossing · recover and extract',
    },
    combatants: base.battle.combatants.map(unit => unit.id === carrierId ? { ...unit, hp: carrierHp } : unit),
    chartedBattlefield: {
      ...grid,
      positions: { ...grid.positions, [carrierId]: { ...start }, [rescuer.id]: { ...recover } },
      lanternEscort: { ...grid.lanternEscort, courierAt: { ...start } },
      tiles: { ...grid.tiles, [chartedTileKey(drop)]: 'snare' },
    },
    log: [...base.battle.log, 'Rin is wounded. A wire snare lies beside the fork.'],
  });
  return { ...base, battle };
}
