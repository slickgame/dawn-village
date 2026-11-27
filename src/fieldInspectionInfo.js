import {
  CHARTED_TERRAIN, chartedCoverObject, chartedDistance, chartedOnBoard,
  chartedPosition, chartedSurveyedTiles, chartedTile, chartedTileKey,
  chartedTileLabel, chartedTilesInSight, chartedVisible, isChartedBattlefield
} from './chartedBattlefield.js';
import { chartedObjectAt } from './chartedObjects.js';
import { castReadReport } from './advancedSensory.js';
import { CONDITIONS, conditionRows } from './combatConditions.js';
import { hidden } from './stealth.js';
import { anonymousSeal, fieldObjectImage, seenFighterArt } from './fieldInspectionArt.js';

const row = (label, value) => ({ label, value: String(value) });
const health = unit => Math.round(unit.hp) + '/' + Math.round(unit.maxHp) + ' HP';

const group = (title, rows, guidance = null) => ({title, rows, guidance, locked: Boolean(guidance)});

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
  if (unit.side === 'ally') {
    if (Number.isFinite(unit.maxChakra)) rows.push(row('Chakra', Math.round(unit.chakra) + '/' + Math.round(unit.maxChakra)));
    if (unit.equipment?.length) rows.push(row('Equipment', unit.equipment.join(', ')));
    rows.push(row('Visible effects', conditionRows(unit).map(effect => effect.label).join(', ') || 'None'));
    groups.push(group('Squad record', rows.slice(1)));
  } else {
    const profile = unit.bingoEntry;
    const scannedHere = unit.analyzedBy?.some(id => battle.combatants.some(actor => actor.side === 'ally' && actor.id === id));
    if (scannedHere && profile) {
      rows.push(row('Combat profile', [profile.role, profile.affinity].filter(Boolean).join(' · ') || 'Unclassified'));
      if (profile.strongestAttributes?.length) rows.push(row('Observed strengths', profile.strongestAttributes.join(', ')));
      if (profile.strongestDisciplines?.length) rows.push(row('Disciplines', profile.strongestDisciplines.join(', ')));
      if (profile.techniques?.length) rows.push(row('Recorded techniques', profile.techniques.join(', ')));
      if (profile.equipment?.length) rows.push(row('Recorded equipment', profile.equipment.join(', ')));
    } else {
      rows.push(row('Combat profile', 'Requires Analyze on this enemy'));
      if (profile && unit.bingoKnown) notes.push('The Bingo Book has an earlier entry for this enemy type. This fighter has yet to be analyzed.');
    }
    // Tactical values are snapshots taken on this specific combatant. A saved
    // enemy-type record can also contain an older tacticalReport.
    const scan = unit.analysisIntel?.ally;
    if (scan) {
      rows.push(row('Chakra at scan', scan.chakraBand));
      const conditions = (scan.conditions || []).map(id => CONDITIONS[id]?.label || id.replaceAll('-', ' '));
      rows.push(row('Effects at scan', conditions.join(', ') || 'None'));
      const estimates = Object.entries(scan.hitChances || {}).map(([name, chance]) => name + ' ' + chance + '%');
      if (estimates.length) rows.push(row('Hit chances at scan', estimates.join(', ')));
    } else rows.push(row('Sensory report', 'Requires trained Analyze on this enemy'));
    groups.push(group('Combat profile', rows.slice(scannedHere && profile ? 1 : 2),
      scannedHere && profile ? null : 'Use Analyze on this enemy'));
    const cast = castReadReport(battle, 'ally', unit);
    if (cast) {
      const castRows = [row('Cast Read', [cast.name || 'Unidentified technique', cast.rank, cast.type, cast.nature].filter(Boolean).join(' · ')),
        row('Completion', cast.remainingSteps + ' timeline ' + (cast.remainingSteps === 1 ? 'step' : 'steps'))];
      rows.push(...castRows);
      groups.push(group('Cast details', castRows));
    } else {
      rows.push(row('Cast details', 'Requires Cast Read and an interruptible cast'));
      groups.push(group('Cast details', [], 'Use Cast Read on an interruptible cast'));
    }
  }
  const seal = {...seenFighterArt(unit), contact:false, vital:vital('HP', unit.hp, unit.maxHp), groups};
  return { id, kind: 'unit', title: unit.name, subtitle: (unit.side === 'ally' ? 'Ally' : 'Enemy') + ' · ' + tile, rows, notes, seal };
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
  const title = cover?.name || (terrain === 'open' ? 'Clear ground' : feature.label);
  const rows = [row('Movement', cover ? 'Impassable' : feature.stops ? 'Stops on entry' : 'Passable')];
  const notes = [];
  if (cover) {
    rows.push(row('Integrity', cover.hp + '/' + cover.maxHp + ' HP'), row('Line of sight', feature.opaque ? 'Blocked' : 'Clear across this tile'));
    notes.push('Intercepts direct, tangible attacks along this line. Piercing techniques can pass through. At zero HP the tile becomes open ground.');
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
    for (const actor of battle.combatants) {
      if (chartedDistance(chartedPosition(battle, actor.id), point) !== 0) continue;
      if (actor.side !== 'ally' && !chartedVisible(battle, 'ally', actor)) continue;
      const id = 'unit:' + key + ':' + subjects.length;
      subjects.push(fighterDossier(battle, point, actor, inSight, id));
    }
    const object = known && chartedObjectAt(battle, point, 'ally', surveyed);
    if (object) subjects.push(objectDossier(point, object));
  }
  subjects.push(terrainDossier(battle, point, known));
  return subjects;
}
