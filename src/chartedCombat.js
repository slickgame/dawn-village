import {
  CHARTED_TERRAIN, chartedActionRange, chartedArea, chartedBlocksAt, chartedDisplacementPlan, chartedDistance, chartedLineOfSight,
  chartedMoveRecovery, chartedMoves, chartedOnBoard, chartedPosition, chartedSightBlocker, chartedSurveyedTiles, chartedTile, chartedTileKey, chartedTileLabel, chartedTilesInSight,
  chartedVisible, isChartedBattlefield, refreshChartedSurvey, resolveChartedMove
} from './chartedBattlefield.js';
import { isBandMovementAction } from './bodyFlicker.js';
import { sealingAnchorReady } from './sealing.js';
import { windPullChance } from './windMovement.js';
import { wallIntegrityFor } from './bandWalls.js';
import { chartedTerrainMaterial, chartedTerrainMaterialLabel } from './chartedTerrainMaterials.js';
import { concealed } from './sensory.js';

export const CHARTED_PULL_STEPS = 2;

const unadaptedEffects = new Set([
  'anchored-ground', 'band-wall', 'cinder-detonate', 'cinder-disarm', 'cinder-inspect',
  'cinder-mine', 'fire-wall', 'formation-shift-ally', 'frog-transport', 'ground-shift',
  'gust-step', 'loyal-rush', 'medical-extraction', 'moro-pursuit', 'oil-slick',
  'puppet-deploy', 'puppet-step', 'renga-snare', 'route-callout', 'sanctuary-ward',
  'sealing-array', 'sealing-dampening', 'sealing-lockdown', 'slick-ground', 'smoke-withdrawal',
  'static-field', 'stealth-entry', 'tool-caltrops', 'tool-kill-zone', 'tool-smoke', 'tool-trapline',
  'chakra-tether', 'chakra-thread', 'wire-snare-field'
]);
const areaTechniques = {
  'flame-arc': 'Choose a tile within 4 steps. The arc hits enemies on the selected tile and its scouted neighboring tiles, subject to barriers.',
  'gale-front': 'Choose a tile within 4 steps. A hit that deals HP damage can push an enemy in the area one tile. Barriers and occupancy can stop the push.',
  'vacuum-pull': 'Choose a tile within 4 steps. Up to two enemies on that tile or its scouted neighbors contest a pull after a hit. Success pulls them up to two tiles toward the caster, stopping at least one tile away. If the target cannot move, it takes Delay 10 instead.'
};

export function adaptChartedAction(battle, action) {
  if (!action || !isChartedBattlefield(battle)) return action;
  if (battle.chartedBattlefield.earthWallPrototype === true && action.id === 'earth-wall') {
    return {
      ...action, effect: 'charted-earth-wall', targetType: 'tile', chartedArea: true,
      chartedPlacement: 'earth-wall', chartedRadius: 0, chartedRange: 4,
      targetLabel: 'One empty soil or stone tile',
      duration: 'Until broken in this playtest',
      description: 'Raise a breakable wall on one empty, surveyed soil or stone tile within 4 tiles and line of sight. It blocks movement and line of sight until destroyed.'
    };
  }
  if (Object.hasOwn(areaTechniques, action.id)) {
    return {
      ...action, area: true, bandTargets: false, frontmostBandOnly: false,
      chartedArea: true, chartedRadius: 1, chartedRange: 4,
      ...(action.id === 'gale-front' ? { chartedPush: true } : {}),
      ...(action.id === 'vacuum-pull' ? { chartedPull: true } : {}),
      targetLabel: action.id === 'vacuum-pull' ? 'Up to 2 enemies on the tile or its neighbors' : 'Tile and adjacent tiles',
      description: areaTechniques[action.id]
    };
  }
  if (action.effect === 'sensory-pulse') {
    return { ...action, description: 'Scan within 5 tiles. Confirmed contacts become Detected for two target turns and share their current tile with the squad.' };
  }
  if (action.id === 'shoulder-check') {
    return { ...action, chartedPush: true, pushChance: 35, description: action.description +
      ' In this encounter a damaging hit may push its target one tile.' };
  }
  return action;
}

export function chartedActionUnavailable(battle, action) {
  if (!isChartedBattlefield(battle) || !action || action.chartedArea) return null;
  if (isBandMovementAction(action) || unadaptedEffects.has(action.effect) || action.bandTargets || action.area ||
    (action.pushChance && !action.chartedPush) || action.pullChance || action.fanPush || action.wirePull ||
    action.landingCrash || action.houndingRush || action.chainTargets || action.ricochet || action.puppetCommand ||
    action.colonySupport || action.commandSupport || action.sealDirection || action.id === 'water-whip' ||
    action.id === 'surging-current' || action.id === 'tag-kunai' || action.id?.startsWith('firestorm-')) {
    return 'This technique’s formation rules are not yet mapped to this battlefield.';
  }
  return null;
}

export function chartedTargetCode(point) {
  return point && Number.isInteger(point.row) && Number.isInteger(point.col)
    ? `chart:${point.row},${point.col}` : null;
}

export function chartedPointFromTarget(value) {
  const parts = typeof value === 'string' && /^chart:(\d+),(\d+)$/.exec(value);
  return parts ? { row: Number(parts[1]), col: Number(parts[2]) } : null;
}

function earthWallAimPlan(battle, actor, action, center, { knownOnly = true } = {}) {
  const range = chartedActionRange(action);
  const no = (reason, material = null) => ({ legal: false, reason, range, tiles: [], displacements: [], material });
  const grid = battle?.chartedBattlefield;
  const origin = chartedPosition(battle, actor?.id);
  if (grid?.earthWallPrototype !== true || !origin || !chartedOnBoard(battle, center)) {
    return no('Choose an empty soil or stone tile.');
  }
  if (actor.grounded === false || actor.airborne === true || battle.environment?.groundAvailable === false) {
    return no('Earth Wall requires the caster to be grounded.');
  }
  const key = chartedTileKey(center);
  const surveyed = chartedSurveyedTiles(battle, actor.side);
  if (!surveyed.has(key) || (actor.side === 'ally' && center.row < grid.chartedNorthRow)) {
    return no('Survey this tile first.');
  }
  const material = chartedTerrainMaterial(battle, center);
  if (material !== 'soil' && material !== 'stone') {
    const label = chartedTerrainMaterialLabel(material);
    return no(`Earth Wall needs soil or stone.${label ? ' This tile is ' + label.toLowerCase() + '.' : ''}`, material);
  }
  if (chartedDistance(origin, center) > range) return no(`That tile is beyond the ${range}-tile range.`, material);
  const feature = CHARTED_TERRAIN[chartedTile(battle, center)];
  if (feature?.blocks || feature?.stops || grid.objects?.[key] || (grid.lanternEscort &&
    [grid.lanternEscort.courierAt, grid.lanternEscort.exitAt].some(point => chartedDistance(point, center) === 0))) {
    return no('Earth Wall needs free ground without an obstacle, hazard, or field object.', material);
  }
  if (battle.combatants.some(unit => unit.hp > 0 &&
    chartedDistance(chartedPosition(battle, unit.id), center) === 0 &&
    (!knownOnly || chartedVisible(battle, actor.side, unit)))) {
    return no('That tile is occupied.', material);
  }
  if (chartedSightBlocker(battle, origin, center, knownOnly ? surveyed : null)) {
    return no('A barrier blocks this line of sight.', material);
  }
  return {
    legal: true, reason: null, range, material, tiles: [center], displacements: [],
    wallIntegrity: Math.max(1, Math.min(CHARTED_TERRAIN['earth-wall'].maxHp, wallIntegrityFor(actor, action)))
  };
}

export function placeChartedEarthWall(battle, actor, action, point) {
  if (action?.id !== 'earth-wall' || action.chartedPlacement !== 'earth-wall') return battle;
  const plan = earthWallAimPlan(battle, actor, action, point, { knownOnly: false });
  if (!plan.legal) return battle;
  const grid = battle.chartedBattlefield;
  const key = chartedTileKey(point);
  // An enemy can pursue a sighted caster's last position if the new wall obscures them.
  // Remember it only on this opted-in field, and only while this particular wall remains.
  const seenCaster = grid.earthWallResponsePrototype === true && actor.side === 'ally' && chartedVisible(battle, 'enemy', actor)
    ? chartedPosition(battle, actor.id) : null;
  return refreshChartedSurvey({
    ...battle, chartedBattlefield: {
      ...grid,
      tiles: { ...grid.tiles, [key]: 'earth-wall' },
      coverHp: { ...grid.coverHp, [key]: plan.wallIntegrity },
      coverUnderlay: { ...grid.coverUnderlay, [key]: chartedTile(battle, point) },
      ...(seenCaster ? { earthWallLastSeen: { ...grid.earthWallLastSeen, [key]: { ...seenCaster } } } : {})
    }
  });
}

export function chartedAreaAimReason(battle, actor, action, center) {
  const origin = chartedPosition(battle, actor?.id);
  if (!action?.chartedArea || !origin || !chartedOnBoard(battle, center) || chartedBlocksAt(battle, center)) {
    return 'Choose an open tile on the battlefield.';
  }
  const range = chartedActionRange(action);
  if (chartedDistance(origin, center) > range) return `That tile is beyond the ${range}-tile range.`;
  if (!chartedLineOfSight(battle, origin, center)) return 'A barrier blocks this line of sight.';
  return null;
}

export function chartedAreaPlan(battle, actor, action, center, options) {
  if (action?.chartedPlacement === 'earth-wall') return earthWallAimPlan(battle, actor, action, center, options);
  const range = chartedActionRange(action);
  const reason = chartedAreaAimReason(battle, actor, action, center);
  if (reason) {
    const blocker = reason === 'A barrier blocks this line of sight.'
      ? chartedSightBlocker(battle, chartedPosition(battle, actor.id), center, chartedSurveyedTiles(battle, actor.side)) : null;
    return { legal: false, reason, range, tiles: [], displacements: [], blocker };
  }
  const surveyed = chartedSurveyedTiles(battle, actor.side);
  const tiles = chartedAreaFootprint(battle, action, center, surveyed);
  const displacements = !(action.chartedPush || action.chartedPull) ? []
    : chartedAreaRecipients(battle, actor, tiles, action, center)
    .map(target => getChartedDisplacementPreview(battle, actor, action, target))
    .filter(Boolean);
  return { legal: true, reason: null, range, tiles, displacements };
}

export function chartedAreaFootprint(battle, action, center, surveyed) {
  return chartedArea(battle, center, action.chartedRadius).filter(point =>
    surveyed.has(chartedTileKey(point)) && !chartedBlocksAt(battle, point) && chartedLineOfSight(battle, center, point));
}

export function chartedAreaRecipients(battle, actor, tiles, action, center) {
  const recipients = battle.combatants.filter(target => target.hp > 0 && target.side !== actor.side &&
    target.targetable !== false && tiles.some(point => chartedDistance(chartedPosition(battle, target.id), point) === 0));
  if (!action?.chartedPull) return recipients;

  // Visible recipients come first so a hidden contact cannot displace one in the preview.
  const ordered = recipients.map(target => ({
    target, visible: chartedVisible(battle, actor.side, target), point: chartedPosition(battle, target.id)
  }));
  ordered.sort((a, b) => Number(b.visible) - Number(a.visible)
    || chartedDistance(a.point, center) - chartedDistance(b.point, center)
    || a.point.row - b.point.row || a.point.col - b.point.col);
  return ordered.slice(0, action.maxTargets).map(({ target }) => target);
}

export function getChartedDisplacementPreview(battle, actor, action, target) {
  if (!(action?.chartedPush || action?.chartedPull) || !target || !chartedVisible(battle, actor.side, target)) return null;
  const direction = action.chartedPull ? 'pull' : 'push';
  const plan = chartedDisplacementPlan(battle, actor.id, target.id, {
    direction, steps: action.chartedPull ? CHARTED_PULL_STEPS : 1
  });
  if (!plan.legal) return null;
  const contest = action.chartedPull ? { contestChance: windPullChance(actor, target, action.pullChance) } : {};
  if (contest.contestChance === 0) {
    return {
      ...plan, ...contest, direction, actorId: target.id, to: plan.from, path: [], hazard: null,
      stopped: 'obstruction', blocker: { kind: 'immune', point: null }
    };
  }
  if (plan.path.length && sealingAnchorReady(target)) {
    return {
      ...plan, ...contest, direction, actorId: target.id, to: plan.from, path: [], hazard: null, stopped: 'obstruction',
      blocker: { kind: 'anchor', point: plan.from }
    };
  }
  return { ...plan, ...contest, direction, actorId: target.id };
}

export function chartedHazardMessage(battle, name, point, visible = true) {
  const feature = CHARTED_TERRAIN[chartedTile(battle, point)];
  if (!feature?.damage) return null;
  if (!visible) return feature.sprite === 'snare' ? 'A wire snare is heard beyond current sight.' : 'Fire crackles beyond current sight.';
  return name + ' takes ' + feature.damage + ' damage from ' + (feature.sprite === 'snare' ? 'a wire snare' : 'ground fire') + '.';
}

export function applyChartedHazard(battle, actorId, point) {
  const damage = point && CHARTED_TERRAIN[chartedTile(battle, point)]?.damage;
  if (!damage) return battle;
  return { ...battle, combatants: battle.combatants.map(actor => {
    if (actor.id !== actorId || actor.hp <= 0) return actor;
    const hp = Math.max(0, actor.hp - damage);
    return { ...actor, hp, ...(hp === 0 ? { pose: 'ko' } : {}) };
  }) };
}

export function commitChartedMove(battle, actor, destination) {
  const result = resolveChartedMove(battle, actor.id, destination);
  if (!result.ok) return result;
  const recovery = chartedMoveRecovery(result.path);
  const moved = applyChartedHazard(result.battle, actor.id, result.hazard);
  const current = result.shallowsCheck ? moved.combatants.find(unit => unit.id === actor.id) : actor;
  // Detection allows targeting but is not a sighting and does not identify a
  // concealed unit. No opposing roll or Control reading belongs in public intel.
  const hiddenMovement = actor.side === 'enemy' && (!chartedVisible(moved, 'ally', current) ||
    result.shallowsCheck && (concealed(current) || !chartedTilesInSight(moved, 'ally').has(chartedTileKey(result.to))));
  const message = result.hazard && !hiddenMovement
    ? chartedHazardMessage(moved, actor.name, result.hazard)
    : result.stopped === 'obstruction' ? 'The route is obstructed.' : null;
  const movement = actor.side === 'ally' ? `${actor.name} moves to ${chartedTileLabel(result.to)} (+${recovery} recovery).`
    : hiddenMovement ? 'Movement beyond current squad sight.' : `${actor.name} changes position.`;
  const checked = result.shallowsCheck && actor.side === 'ally' ? { actorId: actor.id, ...result.shallowsCheck } : null;
  const shallows = checked ? (checked.passed
    ? `${actor.name} keeps their footing at ${chartedTileLabel(checked.tile)} (rolled ${checked.rolled}, needed ${checked.successChance} or lower).`
    : `${actor.name} slips at ${chartedTileLabel(checked.tile)} (rolled ${checked.rolled}, needed ${checked.successChance} or lower). Movement ends and the action is delayed +${checked.delay}.`)
    : result.shallowsCheck?.passed === false && !hiddenMovement ? 'An enemy slips in the shallows. Their action is delayed.' : null;
  const log = [...(moved.log || []), ...(result.path.length ? [movement] : []),
    ...(shallows ? [shallows] : []), ...(message ? [message] : [])].slice(-18);
  return { ...result, battle: { ...moved, log,
    ...(checked ? { chartedBattlefield: { ...moved.chartedBattlefield, shallowsControlLast: checked } } : {}),
    combatants: moved.combatants.map(unit => unit.id === actor.id
    ? { ...unit, pendingFormationRecovery: Number(unit.pendingFormationRecovery || 0) + recovery } : unit) } };
}

export function chartedApproach(battle, actor) {
  const from = chartedPosition(battle, actor.id);
  if (!from) return null;
  const contacts = battle.combatants.filter(unit => unit.side !== actor.side && chartedVisible(battle, actor.side, unit))
    .map(unit => chartedPosition(battle, unit.id));
  const depth = actor.side === 'enemy' ? 7 : 4;
  const objectives = contacts.length ? contacts : [{ row: depth, col: from.col }];
  const distance = point => Math.min(...objectives.map(goal => chartedDistance(point, goal)));
  return [...chartedMoves(battle, actor.id).values()]
    .filter(plan => !plan.hazard && distance(plan.to) < distance(from))
    .sort((a, b) => distance(a.to) - distance(b.to) || a.path.length - b.path.length)[0]?.to || null;
}

export function chartedPlayerLog(battle) {
  if (!isChartedBattlefield(battle)) return battle.log || [];
  const sight = chartedTilesInSight(battle, 'ally');
  const unseen = battle.combatants.filter(unit => {
    if (unit.side !== 'enemy') return false;
    if (unit.hp > 0) return !chartedVisible(battle, 'ally', unit);
    const point = chartedPosition(battle, unit.id);
    return !point || !sight.has(chartedTileKey(point)) || unit.hidden === true || unit.conditions?.hidden?.remaining > 0;
  });
  return (battle.log || []).map(line => unseen.some(unit => unit.name && line.includes(unit.name))
    ? 'Movement or activity beyond current squad sight.' : line);
}
