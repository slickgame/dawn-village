import {
  CHARTED_TERRAIN, REED_ISLET_BATTLEFIELD_ID, REED_BRIDGE_MANTLET_TERRAIN, chartedCoverObject, chartedDistance, chartedOnBoard,
  chartedPosition, chartedSurveyedTiles, chartedTile, chartedTileKey,
  chartedTileLabel, chartedTilesInSight, chartedVisible, isChartedBattlefield
} from './chartedBattlefield.js';
import { chartedTerrainMaterial, chartedTerrainMaterialLabel } from './chartedTerrainMaterials.js';
import { chartedObjectAt } from './chartedObjects.js';
import { castReadReport } from './advancedSensory.js';
import { conditionRows } from './combatConditions.js';
import { fieldAnalyzeRows } from './fieldAnalyzeRows.js';
import { hidden } from './stealth.js';
import { anonymousSeal, fieldObjectImage, seenFighterArt } from './fieldInspectionArt.js';
import { fieldAllyOverview } from './fieldAllyOverview.js';
import { fieldAllyArchive } from './fieldAllyArchive.js';
import { archiveEnemyAction, archiveRangeChoice } from './archiveReachActions.js';

const row = (label, value) => ({ label, value: String(value) });
const health = unit => Math.round(unit.hp) + '/' + Math.round(unit.maxHp) + ' HP';

const group = (title, rows, guidance = null, source = null) => ({title, rows, guidance, locked: Boolean(guidance), source});

function vital(label, current, maximum) {
  return {
    label, value: Math.round(current) + ' / ' + Math.round(maximum),
    percentage: maximum > 0 ? Math.max(0, Math.min(100, 100 * current / maximum)) : 0
  };
}

function fighterDossier(battle, point, unit, inSight, id) {
  const tile = chartedTileLabel(point);
  if (unit.side === 'enemy' && (!inSight || hidden(unit))) {
    const rows = [row('Contact', 'Chakra signature detected')];
    return { id, kind: 'unit', title: 'Detected contact', subtitle: 'Unidentified · ' + tile, rows,
      notes: ['Establish visual contact to identify this fighter and check their health.'],
      seal: { art:anonymousSeal, artFit:'cover', contact:true, vital:null, groups:[group('Contact', rows)] } };
  }
  const rows = [row('Health', health(unit))];
  const notes = [];
  const groups = [];
  const rangeTechniques = [];
  if (unit.side === 'ally') {
    if (Number.isFinite(unit.maxChakra)) rows.push(row('Chakra', Math.round(unit.chakra) + '/' + Math.round(unit.maxChakra)));
    rows.push(...fieldAllyOverview(unit));
    rows.push(row('Visible effects', conditionRows(unit).map(effect => effect.label).join(', ') || 'None'));
    groups.push(group('Squad record', rows.slice(1)));
  } else {
    const {profileRows, scanRows, techniqueNames} = fieldAnalyzeRows(battle, unit);
    const hasProfile = profileRows.length > 0;
    if (hasProfile) rows.push(...profileRows);
    else {
      rows.push(row('Combat profile', 'Requires Analyze on this enemy'));
      if (unit.bingoEntry && unit.bingoKnown) notes.push('The Bingo Book has an earlier entry for this enemy type. This fighter has yet to be analyzed.');
    }
    const sensoryRows = scanRows.length ? scanRows : [row('Sensory report', 'Requires trained Analyze on this enemy')];
    rows.push(...sensoryRows);
    groups.push(group('Combat profile', [...profileRows, ...sensoryRows], hasProfile ? null : 'Use Analyze on this enemy', hasProfile || scanRows.length ? 'Analyze' : null));
    for (const name of new Set(techniqueNames)) {
      const choice = archiveRangeChoice(battle, archiveEnemyAction(battle, unit, 'Analyze', name), 'Analyze', name);
      if (choice) rangeTechniques.push(choice);
    }
    const cast = castReadReport(battle, 'ally', unit);
    if (cast) {
      const castRows = [row('Cast Read', [cast.name || 'Unidentified technique', cast.rank, cast.type, cast.nature].filter(Boolean).join(' · ')),
        row('Completion', cast.remainingSteps + ' timeline ' + (cast.remainingSteps === 1 ? 'step' : 'steps'))];
      rows.push(...castRows);
      groups.push(group('Cast details', castRows, null, 'Cast Read'));
      if (cast.name) {
        const choice = archiveRangeChoice(battle, archiveEnemyAction(battle, unit, 'Cast Read', cast.name), 'Cast Read', cast.name);
        if (choice) rangeTechniques.push(choice);
      }
    } else {
      rows.push(row('Cast details', 'Requires Cast Read and an interruptible cast'));
      groups.push(group('Cast details', [], 'Use Cast Read on an interruptible cast'));
    }
  }
  const seal = {...seenFighterArt(unit), contact:false, vital:vital('HP', unit.hp, unit.maxHp), groups, rangeTechniques};
  if (unit.side === 'ally') {
    seal.allyProfile = fieldAllyArchive(battle, unit);
    rangeTechniques.push(...seal.allyProfile.techniques.map(entry => entry.rangeChoice).filter(Boolean));
  }
  return { id, kind: 'unit', side: unit.side, title: unit.name, subtitle: (unit.side === 'ally' ? 'Ally' : 'Enemy') + ' · ' + tile, rows, notes, seal };
}

function objectDossier(point, object) {
  const rows = [];
  const notes = [];
  if (object.opened) {
    rows.push(row('State', 'Open and empty'), row('Movement', 'Passable'));
    notes.push(object.description);
  } else {
    rows.push(row('Field action', object.actionLabel), row('Reach', object.blocks ? 'Adjacent tile' : 'Same tile'));
    if (object.kind === 'chest') rows.push(row('Lock', object.tier ? 'Requires one ' + object.tier + ' key' : 'Unlocked'));
    if (object.kind === 'civilian' || object.kind === 'mission-item') {
      rows.push(row('Mission report', object.kind === 'civilian' ? 'Records the evacuation' : 'Records the recovery'));
    }
    if (object.kind === 'first-aid') rows.push(row('Storage', 'Requires room in the acting ninja’s pack'));
    notes.push(object.description, 'Completing this interaction keeps the acting ninja’s turn. A confirmed move then becomes final.');
  }
  const seal = { art:fieldObjectImage(object), artFit:'contain', contact:false, vital:null, groups:[group('Field interaction', rows)] };
  return { id: 'object:' + object.id, kind: 'object', title: object.label, subtitle: 'Field object · ' + chartedTileLabel(point), rows, notes, seal };
}

function terrainDossier(battle, point, known) {
  const id = 'terrain:' + chartedTileKey(point);
  const subtitle = 'Terrain · ' + chartedTileLabel(point);
  if (!known) return { id, kind: 'terrain', title: 'Unsurveyed tile', subtitle, rows: [],
    notes: ['Bring this tile into squad sight to identify its terrain and objects.'],
    seal:{art:'/images/ui/sensory-seal/uncharted.webp', artFit:'contain', contact:false, vital:null, groups:[]} };
  const terrain = chartedTile(battle, point);
  const feature = CHARTED_TERRAIN[terrain];
  const cover = chartedCoverObject(battle, point);
  const grid = battle.chartedBattlefield;
  const reedIslet = grid.id === REED_ISLET_BATTLEFIELD_ID;
  const roughCurrent = reedIslet && terrain === 'deep-water';
  const mantlet = reedIslet && terrain === REED_BRIDGE_MANTLET_TERRAIN;
  const shallows = reedIslet && terrain === 'water';
  const shallowsCheck = shallows && grid.shallowsControlPrototype === true;
  const title = cover?.name || (roughCurrent ? 'Rough current' : shallows ? 'Walkable shallows'
    : terrain === 'open' ? 'Clear ground' : feature.label);
  const rows = [row('Movement', cover || roughCurrent ? 'Impassable' : feature.stops ? 'Stops on entry'
    : shallowsCheck ? 'Passable · Control check' : 'Passable')];
  if (grid.earthWallPrototype === true || mantlet) {
    const material = chartedTerrainMaterialLabel(chartedTerrainMaterial(battle, point));
    if (material !== null) rows.push(row('Material', material));
  }
  const notes = [];
  if (cover) {
    rows.push(row('Integrity', cover.hp + '/' + cover.maxHp + ' HP'), row('Line of sight', feature.opaque ? 'Blocked' : 'Clear across this tile'));
    const brokenGround = mantlet ? 'At zero HP it breaks, exposing impassable rough current.'
      : terrain === 'earth-wall' ? 'At zero HP the original terrain is restored.'
      : reedIslet && grid.coverUnderlay?.[chartedTileKey(point)] === 'deep-water'
        ? 'At zero HP the tile returns to impassable rough current.' : 'At zero HP the tile becomes open ground.';
    notes.push((mantlet ? 'The low timber shield catches direct, tangible attacks without blocking sight. '
      : 'Intercepts direct, tangible attacks along this line. ') + 'Piercing techniques can pass through. ' + brokenGround);
  } else if (roughCurrent) {
    rows.push(row('Line of sight', 'Clear across this tile'));
    notes.push('Neither side can enter rough current. It does not cause a fall or status roll.');
  } else if (shallows) {
    notes.push('Fighters can enter or cross these shallows. They have an open line of sight. Fire fizzles against targets here.');
    if (shallowsCheck) notes.push('Crossing checks Control on the first shallows tile. A slip stops movement and delays the next action without spending it.');
  } else if (feature.damage) {
    rows.push(row('Entry damage', feature.damage + ' HP'));
    notes.push('The hazard resolves when movement is committed. Previewing a destination costs no health.');
  } else if (terrain === 'mist') {
    rows.push(row('Field tactic', 'Hide in rear mist'));
    notes.push('An ally can spend an action to hide here. Leaving the mist or attacking breaks concealment.');
  } else if (terrain === 'water') {
    notes.push('Fighters can enter or cross shallow water. It provides an open line of sight.');
  } else notes.push('Fighters can enter or cross this ground. The terrain provides an open line of sight.');
  const art = terrain === 'open' ? '/images/ui/sensory-seal/clear-ground.webp'
    : terrain === 'fire' ? '/images/map-objects/fire.webp'
    : feature.sprite && cover?.name !== 'Pillar' ? '/images/battlefields/terrain/' + feature.sprite + '.webp' : null;
  const seal = { art, artFit:'contain', contact:false, vital:cover ? vital('Integrity', cover.hp, cover.maxHp) : null,
    groups:[group(cover ? 'Cover' : 'Terrain', rows.filter(entry => entry.label !== 'Integrity'))] };
  return { id, kind: 'terrain', title, subtitle, rows, notes, seal };
}

// The public order also determines the identifiers for co-located subjects.
export function publicFieldOccupants(battle, point) {
  if (!isChartedBattlefield(battle) || !chartedOnBoard(battle, point) || point.row < battle.chartedBattlefield.chartedNorthRow) return [];
  return battle.combatants.filter(actor => chartedDistance(chartedPosition(battle, actor.id), point) === 0 &&
    (actor.side === 'ally' || chartedVisible(battle, 'ally', actor)));
}

/** Public, read-only dossiers for the squad. A detected signature does not identify its tile's terrain. */
export function fieldInspectionSubjects(battle, point) {
  if (!isChartedBattlefield(battle) || !chartedOnBoard(battle, point)) return [];
  const key = chartedTileKey(point);
  const surveyed = chartedSurveyedTiles(battle, 'ally');
  const insideSurvey = point.row >= battle.chartedBattlefield.chartedNorthRow;
  const known = insideSurvey && surveyed.has(key);
  const subjects = [];
  if (insideSurvey) {
    const inSight = chartedTilesInSight(battle, 'ally').has(key);
    for (const actor of publicFieldOccupants(battle, point)) {
      const id = 'unit:' + key + ':' + subjects.length;
      subjects.push(fighterDossier(battle, point, actor, inSight, id));
    }
    const object = known && chartedObjectAt(battle, point, 'ally', surveyed);
    if (object) subjects.push(objectDossier(point, object));
  }
  subjects.push(terrainDossier(battle, point, known));
  return subjects;
}
