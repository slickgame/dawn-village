import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  DOJO_BATTLEFIELD_ID,
  HOSHINO_BATTLEFIELD_ID,
  REED_ISLET_BATTLEFIELD_ID,
  REED_BRIDGE_MANTLET_TERRAIN,
  CHARTED_TERRAIN,
  chartedCoverObject,
  chartedDistance,
  chartedMoveRange,
  chartedPosition,
  chartedSurveyedTiles,
  chartedTile,
  chartedTileKey,
  chartedTileLabel,
  chartedTilesInSight
} from './chartedBattlefield.js';
import { chartedFieldLoot, chartedObjectAt, chartedObjectInteraction, fieldObjectiveProgress } from './chartedObjects.js';
import { hoshinoFieldObjectives } from './hoshinoField.js';
import { getLanternEscort, lanternCourierProtectionHint, lanternEscortObjectives } from './lanternEscort.js';
import { FieldActions, FieldInspection, fieldObjectImage } from './ChartedFieldDetails.jsx';
import { ArchiveReachReadout, archiveCastAimLabel, archiveReachRangeLabel, archiveReachTileLabels } from './ArchiveReachMap.jsx';
import { getFieldArchiveReach } from './fieldArchiveReach.js';
import { hidden } from './stealth.js';
import './charted-battlefield.css';
import './sensory-map-context.css';
import './sensory-command-strip.css';
import './interrupt-route-map.css';
import './lantern-run.css';
import './reed-islet-grid.css';

const interruptTileNames = {
  origin: ['Attacker', 'Acting ninja origin'],
  caster: ['Caster', 'Enemy caster'],
  aim: ['Aim', 'Your chosen aim'],
  blocker: ['Stops', 'Blocks interrupt line'],
  limit: ['Limit', 'Technique range limit'],
  path: [null, 'Interrupt route']
};
const canSelectInterrupt = option => Boolean(option.route);

function InterruptLine({ path, rows, cols, status }) {
  if (path.length < 2) return null;
  const points = path.map(({row, col}) => (col + .5) + ',' + (row + .5)).join(' ');
  return <svg className="interrupt-map-line" data-interrupt-route-line={status} aria-hidden="true"
    viewBox={`0 0 ${cols} ${rows}`} preserveAspectRatio="none">
    <polyline className="interrupt-map-line-shadow" points={points} vectorEffect="non-scaling-stroke"/>
    <polyline points={points} vectorEffect="non-scaling-stroke"/>
  </svg>;
}

export function MapGlyph({ kind }) {
  return <span className="map-first-glyph" data-hud-glyph={kind} aria-hidden="true"/>;
}

function TerrainLegend({ legend, reedIslet = false }) {
  return <div className="charted-key" aria-label="Terrain legend">
    {legend.map(([terrain, label]) => <span key={terrain}>
      {reedIslet && (terrain === 'water' || terrain === 'deep-water')
        ? <span className="reed-islet-legend-mark" data-reed-water-legend={terrain === 'water' ? 'walkable' : 'blocked'}>
          <ReedIsletWaterGlyph blocked={terrain === 'deep-water'}/>
        </span>
        : <i data-terrain={terrain}/>}
      {label}</span>)}
  </div>;
}

function FieldObjectiveTracker({ objectives, escortStatus, hint }) {
  if (!objectives.length) return null;
  const completed = objectives.filter(objective => objective.done).length;
  return <section className="charted-objective-tracker" aria-label="Field objectives" aria-live="polite" aria-atomic="true"
    data-escort-status={escortStatus}>
    <div className="charted-objective-heading"><b>Field objectives</b><span>{completed}/{objectives.length}</span></div>
    <ul>{objectives.map(({ id, done, label }) =>
      <li key={id} data-objective-id={id} data-state={done ? 'complete' : 'pending'}>
        <i aria-hidden="true">{done ? '✓' : ''}</i>{label}
      </li>)}</ul>
    {hint && <p className="lantern-run-objective-hint">{hint}</p>}
  </section>;
}

function LanternRunGlyph({ kind, ...props }) {
  const path = {
    flag: 'M4 21V4m0 1 4-2 4 2 4-2 4 2v10l-4-2-4 2-4-2-4 2',
    courier: 'M8 5a4 3 0 1 0 8 0 4 3 0 1 0-8 0zm-3 9c1-4 5-5 7-5s6 1 7 5v6H5z'
  }[kind];
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    <path d={path}/>
  </svg>;
}

const terrainSymbols = { cover: '◩', rock: '◩', tree: '♠', wall: '▦', snare: '⌁', water: '≈', mist: '≋' };

function ChartedCoverHealth({ cover }) {
  const { hp, maxHp, kind } = cover;
  const earthWall = kind === 'earth-wall';
  const mantlet = kind === REED_BRIDGE_MANTLET_TERRAIN;
  if ((!earthWall && !mantlet) || !(hp > 0 && maxHp > 0)) return null;
  const remaining = Math.min(1, Math.max(0, hp / maxHp));
  return <span className={earthWall ? 'charted-cover-health charted-earth-wall-health' : 'charted-cover-health'}
    data-earth-wall-health={earthWall ? '' : undefined} data-bridge-mantlet-health={mantlet ? '' : undefined}
    data-hp={hp} data-max-hp={maxHp} data-critical={remaining <= 0.25 || undefined}
    aria-hidden="true" style={{ '--charted-cover-health': `${remaining * 100}%` }}>
    <span className={earthWall ? 'charted-cover-health-track charted-earth-wall-health-track' : 'charted-cover-health-track'}>
      <span data-earth-wall-health-fill={earthWall ? '' : undefined} data-bridge-mantlet-health-fill={mantlet ? '' : undefined}/>
    </span>
    <span className={earthWall ? 'charted-earth-wall-health-count' : 'charted-bridge-mantlet-health-count'}>{hp}/{maxHp}</span>
  </span>;
}

const displacementStopLabels = {
  barrier: 'Barrier', fire: 'Ground fire', snare: 'Wire snare', occupied: 'Occupied tile', edge: 'Board edge', anchor: 'Anchoring seal',
  braced: 'Resists displacement', adjacent: 'Already next to caster', immune: 'Immune to pull', tree: 'Tree', 'deep-water': 'Rough current'
};
const reedIsletTerrainLabels = {
  open: 'Dry bank', bridge: 'Dry bridge', 'raised-ground': 'Dry gravel islet',
  water: 'Shallows · walkable', 'deep-water': 'Rough current · blocked',
  cover: 'Rock cover · blocks movement'
};

function ReedIsletWaterGlyph({ blocked = false }) {
  return <svg className={blocked ? 'reed-islet-blocked' : 'reed-islet-ripples'}
    viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
    <path d={blocked ? 'M6 6l12 12m0-12L6 18' : 'M3 7c3.5-4.5 5.5 4.5 9 0s6 4.5 9 0M3 12c3.5-4.5 5.5 4.5 9 0s6 4.5 9 0M3 17c3.5-4.5 5.5 4.5 9 0s6 4.5 9 0'}
      stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>;
}

function ReedIsletSurface({ terrain }) {
  const blocked = terrain === 'deep-water';
  return <>
    <span className="reed-islet-surface" aria-hidden="true"/>
    {(blocked || terrain === 'water') && <span className="reed-islet-water-mark"
      data-reed-water={blocked ? 'blocked' : 'walkable'} aria-hidden="true">
      <ReedIsletWaterGlyph blocked={blocked}/>
      {!blocked && <b>Walkable</b>}
    </span>}
  </>;
}
const hoshinoPresentation = {
  name: 'Hoshino Crossing', kicker: 'Lantern Road Patrol', system: 'Charted Advance',
  objectives: hoshinoFieldObjectives,
  art: ['north', 'middle', 'south'].map(section => ({
    section, src: `/images/backgrounds/hoshino-crossing-${section}.webp`
  })),
  wallLabel: CHARTED_TERRAIN.wall.label,
  legend: [['cover', 'Cover'], ['wall', 'Barrier'], ['snare', 'Snare'], ['fog', 'Unsurveyed']]
};
const lanternRunPresentation = {
  ...hoshinoPresentation, name: 'Lantern Run', kicker: 'Hoshino Crossing · Courier extraction', objectives: undefined
};
const extendedLanternRunArt = [
  ...hoshinoPresentation.art.slice(0, 2),
  { section: 'lower-road', src: '/images/battlefields/lantern-run-lower-road.webp' },
  ...hoshinoPresentation.art.slice(2)
];
const mapPresentation = {
  [HOSHINO_BATTLEFIELD_ID]: hoshinoPresentation,
  'lantern-run': lanternRunPresentation,
  [REED_ISLET_BATTLEFIELD_ID]: {
    name: 'Reed Islet', kicker: 'Reed Crossing Survey · Toll at the Footbridge', system: 'Charted Advance',
    art: [{ section: 'reed-islet', src: '/images/backgrounds/reed-islet-channel-aligned.webp' }],
    wallLabel: CHARTED_TERRAIN.wall.label,
    legend: Object.entries(reedIsletTerrainLabels)
  },
  [DOJO_BATTLEFIELD_ID]: {
    name: 'Sparring Dojo', kicker: 'Indoor Sparring', system: '2v2 Sparring',
    art: [{ section: 'floor', src: '/images/battlefields/dawn-dojo-floor.webp' }],
    wallLabel: 'Pillar', fitBoard: true, pillar: true,
    legend: [['wall', 'Pillar'], ['open', 'Clear floor']]
  }
};

const zoomStops = [75, 100, 125, 150];
const defaultZoom = 100;
const dragThreshold = 6;
const LAST_ROW = Number.MAX_SAFE_INTEGER;
const noPlan = new Map();
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function zoneFor(grid, row) {
  return row >= grid.squadStartRow ? 'squad' : row < grid.enemyRows ? 'opposition' : 'crossing';
}

function tileArrow(before, after) {
  if (after.row < before.row) return '↑';
  if (after.row > before.row) return '↓';
  return after.col < before.col ? '←' : '→';
}

const stopLabel = (kind, wallLabel) => kind === 'barrier' ? wallLabel : displacementStopLabels[kind];

function DisplacementRead({ direction, plans, actors, seen, surveyed, casterPosition, wallLabel, battle }) {
  const pulling = direction === 'pull';
  return (
    <div className="charted-displace-read" data-charted-push-summary={pulling ? undefined : ''}
      data-charted-pull-summary={pulling ? '' : undefined} role="status">
      <span>{pulling ? 'Pull preview' : 'Push preview'}</span>
      <ul>{plans.map(plan => {
        const actor = actors.find(candidate => candidate.id === plan.actorId);
        const name = actor?.side === 'enemy' && (hidden(actor) || !seen.has(chartedTileKey(plan.from)))
          ? 'Detected contact' : actor?.name;
        const origin = chartedTileLabel(plan.from);
        const landing = chartedTileLabel(plan.to);
        const blocker = plan.blocker;
        const hazard = plan.hazard && surveyed.has(chartedTileKey(plan.hazard)) && CHARTED_TERRAIN[chartedTile(battle, plan.hazard)]?.label;
        const stop = blocker && stopLabel(blocker.kind, wallLabel);
        const stopAt = blocker?.point && surveyed.has(chartedTileKey(blocker.point))
          && ['barrier', 'tree', 'occupied'].includes(blocker.kind)
          ? ' at ' + chartedTileLabel(blocker.point) : '';
        const forecast = plan.path.some(point => !surveyed.has(chartedTileKey(point))) ? 'Unsurveyed route'
          : pulling && chartedDistance(plan.to, casterPosition) === 1 ? 'Stops next to caster' : null;
        const chance = pulling && plan.contestChance > 0
          ? `${plan.contestChance}% chance to ${plan.path.length ? 'pull' : 'delay'} on hit` : null;
        return <li key={plan.actorId}>
          {name && <b>{name}</b>}
          <strong>{plan.path.length ? origin + ' → ' + landing : 'Stays at ' + origin}</strong>
          {stop ? stop + stopAt : hazard ? hazard + ' stops movement there'
            : [`If ${direction} succeeds`, forecast].filter(Boolean).join(' · ')}
          {chance && <small>{chance}</small>}
        </li>;
      })}</ul>
    </div>
  );
}

function ShallowsMoveForecast({ check }) {
  if (!check) return null;
  return <span className="charted-shallows-forecast" data-shallows-forecast="">
    <strong>Shallows Control check at {chartedTileLabel(check.tile)}</strong>
    <span>Control {check.control} · {check.successChance}% success · Slip: +{check.delay} delay. Cross shallows commits the move and rolls now.</span>
  </span>;
}

function TechniqueReachReadout({ reach, command, moveDraft, hazardName, shallowsCheck }) {
  const area = reach.kind === 'area';
  const count = area ? reach.tiles.size : reach.targetIds.size;
  const noun = area ? 'aim tile' : 'target';
  return <p className="charted-reach-readout" data-reach-readout="" role="status">
    <span className="charted-reach-stage">{moveDraft.confirmed ? 'Move confirmed' : 'Move preview'}</span>
    <strong>{command.label} <small>from {chartedTileLabel(reach.origin)}</small></strong>
    <span className="charted-reach-count">Known reach · {count} {noun}{count !== 1 && 's'}</span>
    <span>{moveDraft.confirmed ? 'Undo until you act.' : shallowsCheck ? 'Confirm move to roll.' : 'Confirm move to act.'}
      {hazardName && ' ' + hazardName + ' on landing.'}</span>
    <ShallowsMoveForecast check={shallowsCheck}/>
  </p>;
}

function TileActor({ actor, detected, current, art }) {
  const health = Math.max(0, Math.min(100, 100 * actor.hp / (actor.maxHp || 1)));
  return (
    <span className={'charted-unit ' + actor.side} data-active={current || undefined} aria-hidden="true">
      <span className="charted-portrait m3-fighter-art">{detected
        ? <span className="charted-contact-seal" aria-hidden="true">?</span> : art(actor)}</span>
      <span className="charted-unit-name">{detected ? 'Detected' : actor.name}</span>
      {!detected && <span className="charted-unit-hp" style={{ '--charted-hp': health + '%' }}/>}
    </span>
  );
}

export default function ChartedBattlefield({
  battle, committedBattle = battle, actors, currentId, busy, canAct, art, targetId, targetOk,
  onTarget, moves = noPlan, onMove, moveDraft, moveNotice, onConfirmMove, onUndoMove,
  command, techniqueReach, onArea, areaCenter, areaPlan, areaPlans = noPlan,
  displacement, previewDisplacement, actionSummary, resumed, returnToCommands,
  inspectMode: inspecting = false, openingInspection, onReadInspection, onInspectModeChange,
  pendingCastReach, onClosePendingCastReach, chosenArea,
  coverImpact, coverBlocksSight, onCoverTarget, coverTargetOk, fieldNotice, onInteract,
  moveControlHost, moveModeRevision, turnPortrait, turnEquipment = [], turnSupply
}) {
  const grid = battle.chartedBattlefield;
  const presentation = mapPresentation[grid.id] || hoshinoPresentation;
  const reedIslet = grid.id === REED_ISLET_BATTLEFIELD_ID;
  const escort = getLanternEscort(committedBattle);
  const objectives = escort ? lanternEscortObjectives(committedBattle)
    : reedIslet ? [{ id: 'reed-islet-poachers', label: 'Defeat both poachers', done: committedBattle.winner === 'ally' }]
      : fieldObjectiveProgress(grid, mapPresentation[grid.id]?.objectives);
  const escortCarrier = escort?.carrierId && battle.combatants.find(actor => actor.id === escort.carrierId);
  const escortHint = escort?.status === 'dropped' && escort.courierAt
    ? `Courier down at ${chartedTileLabel(escort.courierAt)}. Move alongside to recover.` : escortCarrier
      ? lanternCourierProtectionHint(committedBattle) || escortCarrier.name + ' is escorting the courier.'
      : lanternCourierProtectionHint(committedBattle);
  const extendedEscort = grid.id === 'lantern-run' && grid.rows === 16;
  const battlefieldArt = extendedEscort ? extendedLanternRunArt : presentation.art;
  const moveRange = chartedMoveRange(battle);
  const inspectMode = inspecting || !!pendingCastReach;
  const inspectToggle = useRef(null);
  const [inspectedPoint, setInspectedPoint] = useState(openingInspection?.point ?? null);
  const [archiveRequest, setArchiveRequest] = useState(null);
  const [interruptId, setInterruptId] = useState(null);
  const reportReach = useMemo(() => {
    if (!inspecting || !archiveRequest) return null;
    const next = getFieldArchiveReach(battle, archiveRequest.point, archiveRequest.subjectId, archiveRequest.key, {chosenArea});
    return next?.ownerId === archiveRequest.ownerId ? next : null;
  }, [battle, inspecting, archiveRequest, chosenArea]);
  const archiveReach = pendingCastReach || reportReach;
  const interruptOption = archiveReach?.interrupt?.rows.find(option => option.id === interruptId);
  const activeInterrupt = interruptOption;
  const interruptRoute = activeInterrupt?.route;
  const canCenterInterrupt = Boolean(interruptRoute);
  const interruptOrigin = interruptRoute && chartedTileKey(interruptRoute.origin);
  const interruptTarget = interruptRoute && chartedTileKey(interruptRoute.target);
  const interruptAim = interruptRoute?.aim && chartedTileKey(interruptRoute.aim);
  const interruptBlocker = interruptRoute?.blocker && chartedTileKey(interruptRoute.blocker);
  const archiveOriginKey = archiveReach && chartedTileKey(archiveReach.origin);
  const castIntent = archiveReach?.intent;
  const castAimKey = castIntent ? chartedTileKey(castIntent.aim) : null;
  const castInterceptKey = castIntent?.status === 'intercepted' && castIntent.impact
    ? chartedTileKey(castIntent.impact) : null;
  const returnFromArchiveReach = useCallback(() => setArchiveRequest(null), []);
  useEffect(() => {
    if (archiveRequest && !reportReach) returnFromArchiveReach();
  }, [archiveRequest, reportReach, returnFromArchiveReach]);
  const closeReach = useCallback(() => {
    setInterruptId(null);
    if (pendingCastReach) onClosePendingCastReach();
    else returnFromArchiveReach();
  }, [pendingCastReach, onClosePendingCastReach, returnFromArchiveReach]);
  useEffect(() => {
    if (!interruptOption && interruptId != null) setInterruptId(null);
  }, [interruptId, interruptOption]);
  const previewArchiveReach = (point, subjectId, key) => {
    const next = getFieldArchiveReach(battle, point, subjectId, key, {chosenArea});
    if (!next) return false;
    setArchiveRequest({point, subjectId, key, ownerId:next.ownerId});
    return true;
  };
  const viewport = useRef(null);
  const frameInspectedTile = useCallback(point => {
    const view = viewport.current;
    const tile = view?.querySelector(`[data-charted-tile][data-row="${point.row}"][data-col="${point.col}"]`);
    if (!tile) return;
    const previous = { top: view.scrollTop, left: view.scrollLeft };
    const reveal = () => {
      const bounds = view.getBoundingClientRect();
      const cell = tile.getBoundingClientRect();
      if (cell.top < bounds.top || cell.bottom > bounds.bottom)
        view.scrollTop += (cell.top + cell.bottom - bounds.top - bounds.bottom) / 2;
      if (cell.left < bounds.left || cell.right > bounds.right)
        view.scrollLeft += (cell.left + cell.right - bounds.left - bounds.right) / 2;
    };
    const frame = requestAnimationFrame(reveal);
    const observer = new ResizeObserver(reveal);
    observer.observe(view);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      view.scrollTop = previous.top;
      view.scrollLeft = previous.left;
    };
  }, []);
  const world = useRef(null);
  const surveyDialog = useRef(null);
  const northEdge = useRef(0);
  const scrollFrame = useRef(0);
  const edgeFrame = useRef(0);
  const zoomAnchor = useRef(null);
  const drag = useRef(null);
  const suppressDragClick = useRef(false);
  const [zoom, setZoom] = useState(() => openingInspection && window.matchMedia('(min-width: 901px)').matches ? 75 : defaultZoom);
  const [panning, setPanning] = useState(false);
  const [visibleBounds, setVisibleBounds] = useState([grid.chartedNorthRow, LAST_ROW, 0, grid.cols - 1]);
  const [moving, setMoving] = useState(false);
  const [displacementFocus, setDisplacementFocus] = useState(null);
  const tiles = useMemo(() => Array.from({ length: grid.rows * grid.cols }, (_, index) => ({
    row: Math.floor(index / grid.cols), col: index % grid.cols
  })), [grid.rows, grid.cols]);
  const seen = useMemo(() => chartedTilesInSight(battle, 'ally'), [battle]);
  const surveyed = useMemo(() => chartedSurveyedTiles(battle, 'ally'), [battle]);
  const interruptPath = [];
  for (const key of interruptRoute?.path || []) {
    const [row, col] = key.split(',').map(Number);
    if (!surveyed.has(key) || row < grid.chartedNorthRow) break;
    interruptPath.push({row, col});
  }
  const interruptPathKeys = new Set(interruptPath.map(chartedTileKey));
  const interruptEndpoint = interruptPath.at(-1);
  const interruptLimit = activeInterrupt?.status === 'range' && !interruptRoute?.gap && interruptEndpoint && interruptPath.length > 1
    ? chartedTileKey(interruptEndpoint) : null;
  const legend = [...presentation.legend, ...['tree', 'water', 'mist', 'fire', REED_BRIDGE_MANTLET_TERRAIN].filter(kind =>
    !presentation.legend.some(([terrain]) => terrain === kind) &&
    Object.entries(grid.tiles).some(([key, terrain]) => terrain === kind && surveyed.has(key))).map(kind => [kind, CHARTED_TERRAIN[kind].label])];
  const pillarPosition = presentation.pillar && tiles.find(point =>
    surveyed.has(chartedTileKey(point)) && chartedTile(battle, point) === 'wall');
  const contacts = useMemo(() => new Map(actors.flatMap(actor => {
    const point = chartedPosition(battle, actor.id);
    return point ? [[chartedTileKey(point), actor]] : [];
  })), [battle, actors]);
  const objectTiles = useMemo(() => new Map(tiles.flatMap(point => {
    if (point.row < grid.chartedNorthRow) return [];
    const object = chartedObjectAt(battle, point, 'ally', surveyed);
    return object ? [[chartedTileKey(point), { point, object }]] : [];
  })), [battle, grid.chartedNorthRow, surveyed, tiles]);
  const enemies = actors.filter(actor => actor.side === 'enemy' && actor.hp > 0);
  const position = chartedPosition(battle, currentId);
  const nearbyObjects = !inspectMode && onInteract && canAct && !busy ? [...objectTiles.values()].filter(({ point, object }) => {
    const distance = chartedDistance(position, point);
    return object.actionLabel && (distance === (object.blocks ? 1 : 0) ||
      (object.kind === 'escort-courier' && object.dropped && distance === 0));
  }).map(entry =>
      ({ ...entry, plan: chartedObjectInteraction(battle, currentId, entry.point) })) : [];
  const loot = useMemo(() => chartedFieldLoot(battle), [battle]);
  const knownCoverImpact = coverImpact?.point && surveyed.has(chartedTileKey(coverImpact.point))
    && coverImpact.point.row >= grid.chartedNorthRow ? coverImpact : null;
  const impactKey = knownCoverImpact && chartedTileKey(knownCoverImpact.point);
  const impactLabel = knownCoverImpact && (coverBlocksSight ? 'Blocks sight' : knownCoverImpact.id === targetId ? 'Cover target' : 'Intercepts');
  const inspectedKey = inspectedPoint && chartedTileKey(inspectedPoint);
  const inspectedKnown = inspectedPoint && inspectedPoint.row >= grid.chartedNorthRow && surveyed.has(inspectedKey);
  const hazardName = moveDraft?.hazard && surveyed.has(chartedTileKey(moveDraft.hazard)) && CHARTED_TERRAIN[chartedTile(battle, moveDraft.hazard)]?.label;
  const shallowRoute = moveDraft?.shallowsCheck;
  const shallowsCheck = shallowRoute?.tile && surveyed.has(chartedTileKey(shallowRoute.tile)) ? shallowRoute : null;
  const shallowOutcome = moveNotice?.kind === 'shallows-control' ? moveNotice : null;
  const shallowFallKey = shallowOutcome?.outcome === 'slipped' && chartedTileKey(shallowOutcome.tile);
  const movePath = new Set((moveDraft?.path || []).map(chartedTileKey));
  const moveKey = moveDraft && chartedTileKey(moveDraft.to);
  const moveStartKey = moveDraft && chartedTileKey(moveDraft.from);
  const movingNow = !inspectMode && canAct && !moveDraft?.confirmed && moves.size > 0 && (moving || !command);
  const earthWallPlacement = command?.chartedPlacement === 'earth-wall';
  const earthWallAiming = earthWallPlacement && !inspectMode && !movingNow && !busy && canAct;
  const reach = !earthWallPlacement && !inspectMode && moveDraft && command && !movingNow && !busy && canAct ? techniqueReach : null;
  const reachOrigin = reach && chartedTileKey(reach.origin);
  const previewsDisplacement = command?.chartedPush || command?.chartedPull;
  const direction = command?.chartedPull ? 'pull' : 'push';
  const inspectKey = !inspectMode && !movingNow && !busy && canAct && previewsDisplacement
    && displacementFocus?.actionId === command.id && displacementFocus.currentId === currentId ? displacementFocus.key : null;
  const inspectedActor = inspectKey && !targetId && contacts.get(inspectKey);
  const inspectedArea = inspectKey && !areaCenter && areaPlans.get(inspectKey);
  const shownArea = areaPlan || inspectedArea;
  const areaKeys = new Set((shownArea?.tiles || []).map(chartedTileKey));
  const areaKey = areaCenter ? chartedTileKey(areaCenter) : inspectedArea ? inspectKey : null;
  const directDisplacement = displacement || (inspectedActor && previewDisplacement?.(inspectedActor));
  const displacementPlans = inspectMode || movingNow || busy || !canAct ? []
    : shownArea?.displacements || (directDisplacement ? [directDisplacement] : []);
  const displacementOrigins = new Set();
  const displacementPaths = new Map();
  const displacementStops = new Map();
  for (const plan of displacementPlans) {
    displacementOrigins.add(chartedTileKey(plan.from));
    plan.path.forEach((point, index) => displacementPaths.set(chartedTileKey(point), {
      arrow: tileArrow(index === 0 ? plan.from : plan.path[index - 1], point),
      landing: index === plan.path.length - 1
    }));
    if (plan.blocker?.point) {
      const key = chartedTileKey(plan.blocker.point);
      if (surveyed.has(key)) displacementStops.set(key, plan.blocker.kind);
    }
    if (plan.hazard && surveyed.has(chartedTileKey(plan.hazard))) displacementStops.set(chartedTileKey(plan.hazard), chartedTile(battle, plan.hazard));
  }

  const inspectDisplacement = key => setDisplacementFocus({ key, actionId: command.id, currentId });
  const clearDisplacement = key => setDisplacementFocus(previous => previous?.key === key ? null : previous);

  const cameraGeometry = () => {
    const view = viewport.current;
    const map = world.current;
    if (!view || !map) return null;
    const viewRect = view.getBoundingClientRect();
    const mapRect = map.getBoundingClientRect();
    const tiles = map.querySelector('.charted-tiles');
    const style = window.getComputedStyle(tiles);
    const rowHeight = (mapRect.height + parseFloat(style.rowGap)) / grid.rows;
    const colWidth = (mapRect.width + parseFloat(style.columnGap)) / grid.cols;
    if (!rowHeight || !colWidth) return null;
    return { view, rowHeight, colWidth,
      x: viewRect.left + view.clientLeft - mapRect.left,
      y: viewRect.top + view.clientTop - mapRect.top };
  };
  const measure = () => {
    const geometry = cameraGeometry();
    if (!geometry) return;
    const { view, rowHeight, colWidth, x, y } = geometry;
    northEdge.current = Math.min(grid.chartedNorthRow * rowHeight, view.scrollHeight - view.clientHeight);
    if (view.scrollTop < northEdge.current) view.scrollTop = northEdge.current;
    const firstRow = Math.max(grid.chartedNorthRow, Math.floor((view.scrollTop + 1) / rowHeight));
    const lastRow = Math.min(grid.rows - 1, Math.floor((Math.max(y, view.scrollTop) + view.clientHeight - 1) / rowHeight));
    const firstCol = clamp(Math.floor((x + 1) / colWidth), 0, grid.cols - 1);
    const lastCol = clamp(Math.floor((x + view.clientWidth - 1) / colWidth), 0, grid.cols - 1);
    const next = [firstRow, lastRow, firstCol, lastCol];
    setVisibleBounds(previous => previous.every((value, index) => value === next[index]) ? previous : next);
  };

  const queueMeasure = () => {
    if (scrollFrame.current) return;
    scrollFrame.current = requestAnimationFrame(() => {
      scrollFrame.current = 0;
      measure();
    });
  };

  const scrollMap = (rows = 0, cols = 0) => {
    const geometry = cameraGeometry();
    if (!geometry) return;
    const { view, rowHeight, colWidth } = geometry;
    if (rows) view.scrollTop = Math.max(northEdge.current, view.scrollTop + rowHeight * rows);
    if (cols) view.scrollLeft += colWidth * cols;
    queueMeasure();
  };

  const centerMap = (x, y) => {
    const geometry = cameraGeometry();
    if (!geometry) return;
    const { view, rowHeight, colWidth, x: originX, y: originY } = geometry;
    view.scrollLeft += x * colWidth - originX - view.clientWidth / 2;
    view.scrollTop = Math.max(northEdge.current, view.scrollTop + y * rowHeight - originY - view.clientHeight / 2);
    queueMeasure();
  };
  const centerOnActive = () => centerMap((position?.col ?? (grid.cols - 1) / 2) + .5,
    (position?.row ?? grid.squadStartRow) + .5);
  const archiveOrigin = archiveReach?.origin;
  const archiveAim = castIntent?.aim;
  const castZoom = useRef(null);
  const castMidpoint = archiveAim && [
    (archiveAim.col + archiveOrigin.col + 1) / 2,
    (archiveAim.row + archiveOrigin.row + 1) / 2
  ];
  const castViewFits = (geometry, scale = 1) => geometry &&
    (Math.abs(archiveAim.row - archiveOrigin.row) + 1) * geometry.rowHeight * scale <= geometry.view.clientHeight &&
    (Math.abs(archiveAim.col - archiveOrigin.col) + 1) * geometry.colWidth * scale <= geometry.view.clientWidth;
  const centerOnPreview = () => {
    if (!archiveOrigin) return;
    if (archiveAim && castViewFits(cameraGeometry())) return centerMap(...castMidpoint);
    const focus = archiveAim || archiveOrigin;
    centerMap(focus.col + .5, focus.row + .5);
  };
  const centerOnInterrupt = (route, onlyIfOffscreen = false) => {
    const geometry = cameraGeometry();
    if (!geometry || !route) return;
    const endpoint = route.blocker || route.aim || route.target;
    const points = [route.origin, endpoint];
    const { view, rowHeight, colWidth, x, y } = geometry;
    const minRow = Math.min(...points.map(tile => tile.row));
    const maxRow = Math.max(...points.map(tile => tile.row)) + 1;
    const minCol = Math.min(...points.map(tile => tile.col));
    const maxCol = Math.max(...points.map(tile => tile.col)) + 1;
    if (onlyIfOffscreen && minRow * rowHeight >= y && maxRow * rowHeight <= y + view.clientHeight &&
      minCol * colWidth >= x && maxCol * colWidth <= x + view.clientWidth) return;
    const frameAxis = (min, max, span, axis) => {
      if (max - min <= span) return (min + max) / 2;
      return endpoint[axis] + .5;
    };
    centerMap(frameAxis(minCol, maxCol, view.clientWidth / colWidth, 'col'),
      frameAxis(minRow, maxRow, view.clientHeight / rowHeight, 'row'));
  };
  const selectInterrupt = id => {
    const option = archiveReach?.interrupt?.rows.find(row => row.id === id && canSelectInterrupt(row));
    setInterruptId(option?.id ?? null);
  };
  useLayoutEffect(() => {
    if (canCenterInterrupt) centerOnInterrupt(interruptRoute, true);
  }, [interruptId, activeInterrupt?.status, interruptOrigin, interruptTarget, interruptAim, interruptBlocker]);
  useLayoutEffect(() => {
    const framing = castZoom.current;
    if (!archiveAim && framing) {
      castZoom.current = null;
      if (zoom === framing.temporary) {
        zoomAnchor.current = framing.anchor;
        setZoom(framing.previous);
        return;
      }
    }
    if (archiveAim && !framing) {
      const geometry = cameraGeometry();
      const fitZoom = !castViewFits(geometry) &&
        zoomStops.findLast(candidate => candidate < zoom && castViewFits(geometry, candidate / zoom));
      if (fitZoom) {
        const {view, x, y, rowHeight, colWidth} = geometry;
        castZoom.current = {previous:zoom, temporary:fitZoom,
          anchor:[(x + view.clientWidth / 2) / colWidth, (y + view.clientHeight / 2) / rowHeight]};
        zoomAnchor.current = castMidpoint;
        setZoom(fitZoom);
        return;
      }
    }
    centerOnPreview();
  }, [archiveOrigin?.row, archiveOrigin?.col, archiveAim?.row, archiveAim?.col]);

  const stopEdgePan = () => {
    if (edgeFrame.current) cancelAnimationFrame(edgeFrame.current);
    edgeFrame.current = 0;
  };

  const finishDrag = () => {
    const active = drag.current;
    if (!active) return;
    drag.current = null;
    if (active.started) {
      setPanning(false);
      const view = viewport.current;
      if (view?.hasPointerCapture(active.pointerId)) view.releasePointerCapture(active.pointerId);
    }
  };

  const startDrag = event => {
    if (drag.current) return;
    suppressDragClick.current = false;
    if (!event.isPrimary || event.button !== 0 || event.pointerType !== 'mouse') return;
    const view = event.currentTarget;
    const { left, top } = view.getBoundingClientRect();
    const x = event.clientX - left - view.clientLeft;
    const y = event.clientY - top - view.clientTop;
    if (x < 0 || y < 0 || x >= view.clientWidth || y >= view.clientHeight) return;
    if (view.scrollWidth === view.clientWidth
      && view.scrollHeight - view.clientHeight <= northEdge.current) return;
    stopEdgePan();
    drag.current = {
      pointerId: event.pointerId,
      x: event.clientX, y: event.clientY,
      left: view.scrollLeft, top: view.scrollTop,
      started: false
    };
  };

  const moveDrag = event => {
    const active = drag.current;
    if (active?.pointerId !== event.pointerId) return;
    if (!(event.buttons & 1)) {
      finishDrag();
      return;
    }
    const dx = event.clientX - active.x;
    const dy = event.clientY - active.y;
    const view = event.currentTarget;
    if (!active.started) {
      if (Math.hypot(dx, dy) < dragThreshold) return;
      active.started = true;
      suppressDragClick.current = true;
      view.setPointerCapture(event.pointerId);
      view.focus({ preventScroll: true });
      setPanning(true);
    }
    view.scrollLeft = active.left - dx;
    view.scrollTop = Math.max(northEdge.current, active.top - dy);
    queueMeasure();
  };

  const endPointerDrag = event => {
    if (drag.current?.pointerId === event.pointerId) finishDrag();
  };

  const cancelDragClick = event => {
    if (!suppressDragClick.current || !event.detail) return;
    suppressDragClick.current = false;
    event.preventDefault();
    event.stopPropagation();
  };

  const changeZoom = next => {
    if (next === zoom) return;
    stopEdgePan();
    finishDrag();
    const geometry = cameraGeometry();
    if (geometry) {
      const { view, rowHeight, colWidth, x, y } = geometry;
      zoomAnchor.current = [
        clamp((x + view.clientWidth / 2) / colWidth, 0, grid.cols),
        clamp((y + view.clientHeight / 2) / rowHeight, grid.chartedNorthRow, grid.rows)
      ];
    }
    setZoom(next);
  };
  const stepZoom = direction => changeZoom(zoomStops[clamp(zoomStops.indexOf(zoom) + direction, 0, zoomStops.length - 1)]);

  const startEdgePan = (event, direction) => {
    if (edgeFrame.current || drag.current || event.pointerType !== 'mouse'
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const began = performance.now();
    let last = began;
    const tick = now => {
      const node = viewport.current;
      if (!node) return;
      if (now - began >= 180) node.scrollTop = Math.max(northEdge.current, node.scrollTop + direction * Math.min(now - last, 32) * .23);
      last = now;
      edgeFrame.current = requestAnimationFrame(tick);
    };
    edgeFrame.current = requestAnimationFrame(tick);
  };

  const hasOpened = useRef(false);
  useLayoutEffect(() => {
    measure();
    if (!hasOpened.current) {
      const target = targetId && actors.some(actor => actor.id === targetId) && chartedPosition(battle, targetId);
      if (openingInspection && position) {
        const { row, col } = openingInspection.point;
        if (window.matchMedia('(max-width: 700px)').matches) centerMap(col + .5, row + .5);
        else centerMap((col + position.col + 1) / 2, (row + position.row + 1) / 2);
      } else if (target && seen.has(chartedTileKey(target))) centerMap(target.col + .5, target.row + .5);
      else centerOnActive();
      hasOpened.current = true;
    } else if (zoomAnchor.current) {
      centerMap(...zoomAnchor.current);
      zoomAnchor.current = null;
    }
    const observer = new ResizeObserver(measure);
    if (viewport.current) observer.observe(viewport.current);
    return () => {
      observer.disconnect();
      if (scrollFrame.current) cancelAnimationFrame(scrollFrame.current);
      scrollFrame.current = 0;
    };
  }, [grid.chartedNorthRow, grid.squadStartRow, position?.row, position?.col, zoom]);

  useEffect(() => {
    setMoving(false);
  }, [currentId]);

  useEffect(() => {
    if (command?.id) setMoving(false);
  }, [command?.id, moveModeRevision]);

  useEffect(() => {
    window.addEventListener('blur', finishDrag);
    return () => {
      stopEdgePan();
      window.removeEventListener('blur', finishDrag);
    };
  }, []);

  const canUndoOnBoard = movingNow || !command || ((moveDraft?.confirmed || reach) && !command.chartedArea);
  const undoMove = () => {
    onUndoMove?.();
    setMoving(true);
  };
  const selectTile = (point, key, actor) => {
    if (point.row < grid.chartedNorthRow) return;
    if (archiveReach) return;
    if (inspectMode) {
      setInspectedPoint(point);
      return;
    }
    if (!canAct || busy) return;
    if (key === moveStartKey && canUndoOnBoard) {
      undoMove();
      return;
    }
    if (movingNow) {
      if (moves.has(key)) {
        onMove(point);
        if (command?.menu === 'Fight') setMoving(false);
      }
      return;
    }
    if (command?.chartedArea) {
      const plan = areaPlans.get(key);
      const canAim = earthWallPlacement ? surveyed.has(key) && plan?.legal === true
        : plan?.legal || (surveyed.has(key) && plan?.blocker);
      if (canAim) {
        onArea(point);
        returnToCommands?.();
      }
      return;
    }
    const cover = surveyed.has(key) && chartedCoverObject(battle, point);
    if (cover && coverTargetOk?.(cover.id)) {
      onCoverTarget(cover.id);
      returnToCommands?.();
      return;
    }
    if (actor && (actor.hp > 0 || reach?.targetIds.has(actor.id))) {
      onTarget(actor.id);
      returnToCommands?.();
    }
  };

  useEffect(() => {
    if (!inspectMode) return;
    const close = event => {
      if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return;
      event.preventDefault();
      event.stopPropagation();
      if (archiveReach) {
        closeReach();
        return;
      }
      onInspectModeChange(false);
      inspectToggle.current?.focus({ preventScroll: true });
    };
    window.addEventListener('keydown', close, true);
    return () => window.removeEventListener('keydown', close, true);
  }, [inspectMode, archiveReach, onInspectModeChange, closeReach]);
  const viewKeys = event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (['+', '=', '-', '0'].includes(event.key)) {
      event.preventDefault();
      if (event.key === '0') changeZoom(defaultZoom);
      else stepZoom(event.key === '-' ? -1 : 1);
      return;
    }
    const deltas = { ArrowUp: [-1], ArrowDown: [1], PageUp: [-4], PageDown: [4], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    if (event.target !== event.currentTarget || !Object.hasOwn(deltas, event.key)) return;
    event.preventDefault();
    scrollMap(...deltas[event.key]);
  };
  const tileKeys = (event, { row, col }) => {
    const arrows = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    if (!Object.hasOwn(arrows, event.key)) return;
    event.preventDefault();
    const [dr, dc] = arrows[event.key];
    viewport.current?.querySelector(`[data-row="${row + dr}"][data-col="${col + dc}"]:not([data-camera-locked])`)?.focus();
  };

  const moveMessage = moveDraft
    ? moveDraft.confirmed
      ? `Movement spent at ${chartedTileLabel(moveDraft.to)}. Undo until you act.${hazardName ? ' ' + hazardName + ' resolves on commitment.' : ''}`
      : [`${chartedTileLabel(moveDraft.to)} · ${moveDraft.path.length} tiles · ${shallowsCheck ? 'Confirm to roll or undo' : 'Confirm or undo'}`,
          hazardName && hazardName + ' on landing'].filter(Boolean).join(' · ')
    : movingNow ? 'Choose a highlighted tile. You can move through allies, but can’t stop on their tile.'
      : earthWallAiming ? 'Raise Earth Wall on a highlighted soil or stone tile.'
        : command?.chartedPull ? 'Choose a highlighted tile to aim the pull.'
        : command?.chartedArea ? 'Choose a tile for the area technique.' : '';
  const unitActive = actors.find(actor => actor.id === currentId && actor.side === 'ally');
  const movementControl = <button type="button" data-charted-mode="move" aria-pressed={movingNow}
    disabled={inspectMode || !canAct || busy || !moves.size || !!moveDraft?.confirmed}
    onClick={() => setMoving(value => command ? !value : true)}>
    <MapGlyph kind="move"/>
    <span>{moveDraft?.confirmed ? 'Move spent' : 'Move'} <small>{moveDraft?.confirmed ? null : moveRange + ' tiles'}</small></span>
  </button>;

  return (
    <section className="dv-charted-board" aria-label={`${presentation.name} battle map`} data-charted-map={grid.id}
      data-fit-board={presentation.fitBoard || undefined} data-camera-row={grid.chartedNorthRow}
      data-archive-reach-mode={archiveReach ? '' : undefined}
      data-charted-zoom={zoom} data-inspect-mode={inspecting || undefined} data-reach-mode={reach?.kind} data-displacement-direction={displacementPlans.length ? direction : undefined}>
      <header className="charted-header">
        <div><span className="charted-kicker">{presentation.kicker}</span><h2>{presentation.name}</h2></div>
        <FieldObjectiveTracker objectives={objectives} escortStatus={escort?.status} hint={escortHint}/>
        <div className="charted-header-meta">
          {resumed && <span className="charted-resumed">Save restored</span>}
          <span className="charted-system">{presentation.system}</span>
          <span>{grid.cols} × {grid.rows} tiles</span>
          {onInspectModeChange && <button type="button" ref={inspectToggle} data-inspect-toggle="" className="map-first-inspect-trigger"
            disabled={Boolean(archiveReach)}
            aria-pressed={inspecting} onClick={() => { setInspectedPoint(null); onInspectModeChange(!inspecting); }}>
            <i aria-hidden="true"/>{inspecting ? 'Exit inspect' : 'Inspect'}
          </button>}
          <button type="button" className="map-first-survey-trigger" aria-haspopup="dialog"
            onClick={() => surveyDialog.current?.showModal()}>{presentation.fitBoard ? 'Arena' : 'Survey'}</button>
        </div>
      </header>
      <div className="charted-content">
        <div className="charted-map">
          <div className="charted-controls">
            <div className="map-first-active-turn">
              {turnPortrait && <span className="map-first-turn-portrait">{turnPortrait}</span>}
              <div className="map-first-turn-readout">
                <strong className="charted-turn" aria-live="polite">{busy ? 'Resolving turn…'
                  : unitActive && !battle.winner ? unitActive.name + '’s turn' : battle.winner ? 'Battle ended' : 'Battle in progress'}</strong>
                {unitActive && !battle.winner && <span className="map-first-vitals">HP {Math.round(unitActive.hp)}/{Math.round(unitActive.maxHp)}
                  <span aria-hidden="true"> · </span>Chakra {Math.round(unitActive.chakra)}/{Math.round(unitActive.maxChakra)}</span>}
              </div>
              {!!turnPortrait && <details className="map-first-unit-details" key={unitActive?.id}>
                <summary aria-label="Active unit equipment and supplies" title="Active unit equipment and supplies">i</summary>
                <div><b>{unitActive?.name}</b><p>Affinity: {unitActive?.affinityKnown ? unitActive.affinity : 'Untested'}</p>
                  <p>Hand sign speed: {Math.round(unitActive?.handSignSpeed || 0)}</p>
                  <p>Equipped: {turnEquipment.join(', ') || 'None'}</p><p>Supply: {turnSupply}</p></div>
              </details>}
            </div>
            {moveControlHost ? createPortal(movementControl, moveControlHost) : movementControl}
            <button type="button" className="charted-confirm" data-confirm-shallows={shallowsCheck ? '' : undefined}
              disabled={inspectMode || !canAct || !moveDraft || moveDraft.confirmed || busy}
              onClick={() => { onConfirmMove?.(); setMoving(false); }}><MapGlyph kind="confirm"/>{shallowsCheck ? 'Cross shallows' : 'Confirm move'}</button>
            <button type="button" className="charted-undo" disabled={inspectMode || !canAct || !moveDraft || busy}
              onClick={undoMove}><MapGlyph kind="undo"/>Undo move</button>
            <button type="button" className="charted-center"
              aria-label={canCenterInterrupt ? 'Center on interrupt preview' : castIntent ? 'Center on cast preview' : archiveReach ? 'Center on technique origin' : 'Center on active ninja'}
              disabled={!archiveReach && !position} onClick={canCenterInterrupt ? () => centerOnInterrupt(interruptRoute)
                : archiveReach ? centerOnPreview : centerOnActive}>Center</button>
            <div className="charted-zoom" role="group" aria-label="Battlefield zoom">
              <button type="button" aria-label="Zoom out" title="Zoom out (−)" disabled={zoom === zoomStops[0]}
                onClick={() => stepZoom(-1)}>−</button>
              <button type="button" className="charted-zoom-value" aria-label="Reset zoom"
                title="Reset zoom (0)" onClick={() => changeZoom(defaultZoom)}><span aria-live="polite">{zoom}%</span></button>
              <button type="button" aria-label="Zoom in" title="Zoom in (+)" disabled={zoom === zoomStops.at(-1)}
                onClick={() => stepZoom(1)}>+</button>
            </div>
          </div>
          {archiveReach && <ArchiveReachReadout preview={archiveReach} onReturn={closeReach}
            selectedInterruptId={interruptOption?.id} onSelectInterrupt={selectInterrupt}
            returnLabel={pendingCastReach ? 'Back to turn order' : 'Back to report'}/>}
          {!presentation.fitBoard && <button type="button" className="charted-edge" aria-label="Survey north"
            aria-disabled={visibleBounds[0] <= grid.chartedNorthRow}
            onPointerMove={event => startEdgePan(event, -1)} onPointerLeave={stopEdgePan}
            onBlur={stopEdgePan} onClick={() => scrollMap(-2)}>↑ <span>Survey north</span></button>}
          <div className="charted-viewport" data-charted-viewport data-panning={panning || undefined}
            ref={viewport} onScroll={queueMeasure}
            onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endPointerDrag}
            onPointerCancel={endPointerDrag} onLostPointerCapture={endPointerDrag}
            onPointerLeave={event => { if (!drag.current?.started) endPointerDrag(event); }}
            onClickCapture={cancelDragClick} onDragStart={event => event.preventDefault()}
            tabIndex={0} onKeyDown={viewKeys}
            aria-label={(archiveReach ? 'Read-only technique range map.' : 'Battle map.') +
              ' Drag or use arrow keys to pan. Plus, minus or zero changes zoom.'}>
            <div className="charted-world" ref={world} style={{ '--charted-cols': grid.cols, '--charted-rows': grid.rows,
              '--charted-frontier': grid.chartedNorthRow, '--charted-scale': zoom / 100, '--charted-width': `${zoom}%` }}>
              {!!battlefieldArt.length && <div className="charted-world-art" data-escort-world-parts={extendedEscort ? 4 : undefined} aria-hidden="true">
                {battlefieldArt.map(({ section, src }) => <img key={section} data-charted-art={section}
                  src={src} alt="" draggable={false}/>)}
                {reedIslet && <img data-reed-islet-bridge-deck="" src="/images/backgrounds/reed-islet-bridge-deck.webp" alt="" draggable={false}/>}
              </div>}
              <div className="charted-tiles">
              {tiles.map(point => {
                const key = chartedTileKey(point);
                const locked = point.row < grid.chartedNorthRow;
                const actor = locked ? null : contacts.get(key);
                const visible = !locked && seen.has(key);
                const known = !locked && surveyed.has(key);
                const archiveMark = known && archiveReach && (key === archiveOriginKey ? 'origin'
                  : archiveReach.coverTiles?.has(key) ? 'cover' : archiveReach.blockedTiles?.has(key) ? 'blocked'
                    : archiveReach.tiles.has(key) ? 'reach' : null);
                const castAim = known && key === castAimKey ? castIntent.kind : null;
                const castIntercept = known && key === castInterceptKey;
                const castFootprint = known && castIntent?.kind === 'area' && castIntent.footprint?.has(key);
                const interruptMark = known && interruptRoute && (key === interruptOrigin ? 'origin'
                  : key === interruptBlocker ? 'blocker' : key === interruptAim ? 'aim' : key === interruptTarget ? 'caster'
                    : key === interruptLimit ? 'limit' : interruptPathKeys.has(key) ? 'path' : null);
                const interruptFootprint = known && interruptRoute?.footprint?.has(key);
                const terrain = known ? chartedTile(battle, point) : null;
                const object = objectTiles.get(key)?.object;
                const courierHere = object?.kind === 'escort-courier';
                const exitHere = object?.kind === 'escort-exit';
                const carrierHere = actor && escort?.carrierId === actor.id;
                const cover = known && chartedCoverObject(battle, point);
                const areaAim = areaPlans.get(key);
                const earthWallAim = earthWallAiming && known && areaAim?.legal === true;
                const earthWallReason = earthWallPlacement && known && (earthWallAiming || inspectMode)
                  && areaAim?.legal === false ? areaAim.reason : null;
                const coverAim = cover && !inspectMode && !movingNow && !command?.chartedArea && coverTargetOk?.(cover.id);
                const impact = !archiveReach && key === impactKey;
                const shallowFall = known && !inspectMode && !archiveReach && key === shallowFallKey;
                const inspectingHere = inspectMode && !archiveReach && key === inspectedKey;
                const pillar = terrain === 'wall' && presentation.pillar;
                const detected = actor?.side === 'enemy' && (!visible || hidden(actor));
                const intel = detected ? 'detected' : visible ? 'visible' : known ? 'charted' : 'unseen';
                const here = !!actor && actor.id === currentId;
                const aimed = key === moveKey || (earthWallPlacement ? earthWallAim && key === areaKey
                  : (actor && actor.id === targetId) || (cover && cover.id === targetId) || key === areaKey);
                const reachable = movingNow && moves.has(key);
                const pathHere = !archiveReach && movePath.has(key);
                const allyTile = actor?.side === 'ally' && !here && actor.hp > 0;
                const allyTransit = !inspectMode && pathHere && key !== moveKey && key !== moveStartKey && allyTile;
                const inReach = !locked && reach?.tiles.has(key);
                const reachTarget = actor && reach?.targetIds.has(actor.id);
                const fromHere = key === reachOrigin;
                const marked = !inspectMode && !movingNow && !locked && areaKeys.has(key) && (!earthWallPlacement || earthWallAim);
                const undoHere = !archiveReach && key === moveStartKey && canUndoOnBoard;
                const selectable = !archiveReach && !locked && (inspectMode || (canAct && !busy && (undoHere || (movingNow ? reachable :
                  earthWallPlacement ? earthWallAim
                    : command?.chartedArea ? areaAim?.legal || (known && areaAim?.blocker) : coverAim || actor?.hp > 0 || reachTarget))));
                const displacementStep = !locked && displacementPaths.get(key);
                const displacementStop = !locked && displacementStops.get(key);
                const displacementSource = !locked && displacementOrigins.has(key);
                const canInspectDisplacement = !inspectMode && selectable && !movingNow && previewsDisplacement;
                const terrainLabel = terrain === 'wall' ? presentation.wallLabel
                  : (reedIslet && reedIsletTerrainLabels[terrain]) || CHARTED_TERRAIN[terrain]?.label;
                const reedMantlet = reedIslet && terrain === REED_BRIDGE_MANTLET_TERRAIN;
                const sprite = terrain !== 'fire' && CHARTED_TERRAIN[terrain]?.sprite;
                const label = [chartedTileLabel(point), locked ? 'Beyond survey limit' : terrainLabel || 'Unsurveyed',
                  inspectMode && !archiveReach ? 'Inspect tile' : null, object?.label, cover && cover.hp + '/' + cover.maxHp + ' cover HP', impact && impactLabel,
                  actor ? detected ? 'Detected contact' : actor.name + ' · ' + Math.round(actor.hp) + ' HP' : null,
                  allyTile && (movingNow || allyTransit) && 'Ally tile · pass-through only',
                  carrierHere && 'Escorting the courier',
                  undoHere ? 'return to turn start' : null, !archiveReach && key === moveKey ? (moveDraft?.confirmed ? 'move confirmed' : 'move preview') : null,
                  archiveMark === 'reach' ? archiveReachRangeLabel(archiveReach.kind) : archiveReachTileLabels[archiveMark],
                  castAim && archiveCastAimLabel[castAim], castIntercept && 'Expected cover interception',
                  castFootprint && 'Inside potential effect area',
                  interruptTileNames[interruptMark]?.[1], interruptFootprint && 'In potential interrupt effect area',
                  fromHere ? 'technique origin' : reachTarget ? 'target in reach' : inReach ? (reach.kind === 'area' ? 'known aim tile' : 'in known technique reach') : null,
                  earthWallAim && (key === areaKey ? 'Earth Wall aimed here' : 'Earth Wall placement available'), earthWallReason,
                  reachable ? 'reachable' : null, marked ? 'inside effect area' : null,
                  displacementStep?.landing ? `possible ${direction} landing` : displacementStep ? `${direction} path` : null,
                  displacementStop && !CHARTED_TERRAIN[displacementStop]?.stops ? `blocks ${direction}` : null].filter(Boolean).join(', ');
                return (
                  <button type="button" className="charted-tile" key={key} data-charted-tile=""
                    data-row={point.row} data-col={point.col} data-zone={zoneFor(grid, point.row)} data-intel={intel}
                    data-terrain={terrain || undefined} data-pillar={pillar || undefined}
                    data-escort-tile={courierHere ? 'courier' : exitHere ? 'exit' : undefined}
                    data-escort-carrier={carrierHere || undefined}
                    data-field-object={object?.kind} data-object-open={object?.opened || undefined}
                    data-inspected={inspectingHere || undefined} data-cover-impact={impact || undefined} data-cover-target={coverAim || undefined}
                    data-shallows-fall={shallowFall || undefined}
                    data-actor-id={detected ? undefined : actor?.id} data-actor-side={actor?.side} data-camera-locked={locked || undefined}
                    data-reachable={reachable || undefined} data-path={pathHere || undefined}
                    data-ally-transit={allyTransit || undefined}
                    data-technique-reach={inReach || undefined} data-reach-target={reachTarget || undefined}
                    data-reach-origin={fromHere || undefined} data-move-start={!archiveReach && key === moveStartKey || undefined}
                    data-archive-reach={archiveMark || undefined}
                    data-cast-intent={castAim || undefined} data-cast-intercept={castIntercept || undefined}
                    data-cast-footprint={castFootprint || undefined}
                    data-interrupt-route={interruptMark || undefined}
                    data-interrupt-footprint={interruptFootprint || undefined}
                    data-move-draft={!archiveReach && key === moveKey ? (moveDraft.confirmed ? 'confirmed' : 'preview') : undefined}
                    data-aimed={!inspectMode && aimed || undefined} data-current={!archiveReach && here || undefined} data-area={marked || undefined}
                    data-earth-wall-aim={earthWallAim || undefined}
                    data-targetable={!earthWallPlacement && !inspectMode && (reach ? reachTarget : actor && targetOk(actor)) || undefined} data-displace={displacementStep?.landing || undefined}
                    data-displace-path={displacementStep ? true : undefined} data-displace-source={displacementSource || undefined}
                    data-displace-stop={displacementStop || undefined}
                    data-selectable={selectable || undefined} aria-pressed={archiveReach ? undefined : inspectMode ? inspectingHere : aimed || false}
                    aria-disabled={archiveReach ? true : undefined} tabIndex={selectable || archiveMark === 'origin' || castAim ||
                      interruptMark && interruptMark !== 'path' ? 0 : -1}
                    title={label} aria-label={label} onKeyDown={event => tileKeys(event, point)}
                    onPointerEnter={canInspectDisplacement ? event => {
                      if (event.pointerType === 'mouse' && event.buttons === 0) inspectDisplacement(key);
                    } : undefined}
                    onPointerLeave={canInspectDisplacement ? () => clearDisplacement(key) : undefined}
                    onFocus={canInspectDisplacement ? event => {
                      if (event.currentTarget.matches(':focus-visible')) inspectDisplacement(key);
                    } : undefined}
                    onBlur={canInspectDisplacement ? () => clearDisplacement(key) : undefined}
                    onClick={() => selectTile(point, key, actor)}>
                    {reedIslet && (reedIsletTerrainLabels[terrain] || reedMantlet) && <ReedIsletSurface terrain={terrain}/>}
                    <span className="charted-coordinate">{chartedTileLabel(point)}</span>
                    {archiveMark && <span className="archive-reach-wash" aria-hidden="true"/>}
                    {castFootprint && <span className="archive-cast-footprint" aria-hidden="true"/>}
                    {castAim && <span className="archive-cast-reticle" aria-hidden="true"/>}
                    {castIntercept && <span className="archive-cast-intercept" aria-hidden="true"/>}
                    {interruptFootprint && <span className="interrupt-map-footprint" aria-hidden="true"/>}
                    {interruptTileNames[interruptMark]?.[0] && <span className="interrupt-map-mark" aria-hidden="true">
                      {interruptTileNames[interruptMark][0]}
                    </span>}
                    {(castAim || castIntercept) && <span className="archive-cast-tile-mark" aria-hidden="true">
                      {castIntercept ? 'Intercept' : castAim === 'area' ? 'Aim' : castAim === 'self' ? 'Self' : 'Target'}
                    </span>}
                    {!castAim && !castIntercept && archiveMark && archiveMark !== 'reach' && <span className="archive-reach-tile-mark" aria-hidden="true">
                      {archiveMark === 'origin' ? 'Origin' : archiveMark === 'cover' ? 'Cover' : 'Blocked'}
                    </span>}
                    {earthWallAim && <span className="charted-reach-wash" aria-hidden="true" style={{borderWidth: key === areaKey ? 2 : 1}}/>}
                    {inReach && !fromHere && <span aria-hidden="true" className="charted-reach-wash" style={{
                      borderTopWidth: reach.tiles.has(chartedTileKey({row: point.row - 1, col: point.col})) ? 0 : 2,
                      borderRightWidth: reach.tiles.has(chartedTileKey({row: point.row, col: point.col + 1})) ? 0 : 2,
                      borderBottomWidth: reach.tiles.has(chartedTileKey({row: point.row + 1, col: point.col})) ? 0 : 2,
                      borderLeftWidth: reach.tiles.has(chartedTileKey({row: point.row, col: point.col - 1})) ? 0 : 2
                    }}/>}
                    {reach && (fromHere || reachTarget || key === moveStartKey) && <span className="charted-reach-mark" aria-hidden="true">
                      {fromHere ? 'Origin' : reachTarget ? 'In reach' : 'Start'}
                    </span>}
                    {!pillar && sprite && !(reedIslet && terrain === 'water') && <img className="charted-terrain-art" data-bridge-mantlet-art={reedMantlet ? '' : undefined} aria-hidden="true" alt=""
                      src={`/images/battlefields/terrain/${sprite}.webp`} draggable={false}/>}
                    {!archiveReach && cover && <ChartedCoverHealth cover={cover}/>}
                    {shallowFall && <span className="charted-shallows-fall-ring" aria-hidden="true"/>}
                    {terrain === 'fire' && <img className="charted-terrain-art charted-fire" src="/images/map-objects/fire.webp" alt="" draggable={false}/>}
                    {object && !(courierHere || exitHere) && <img className="charted-field-object-art" src={fieldObjectImage(object)} alt="" draggable={false}/>}
                    {courierHere && <><img className="lantern-run-courier-prop" src={fieldObjectImage(object)} alt="" draggable={false}/>
                      <span className="lantern-run-map-label" aria-hidden="true"><LanternRunGlyph kind="courier"/>Courier</span></>}
                    {exitHere && <><img className="lantern-run-exit-prop" aria-hidden="true" src={fieldObjectImage(object)} alt="" draggable={false}/>
                      <span className="lantern-run-map-label" aria-hidden="true"><LanternRunGlyph kind="flag"/>Lantern exit</span></>}
                    {impact && !inspectMode && <span className="charted-impact-mark" aria-hidden="true">{impactLabel}</span>}
                    {pillar ? <span className="charted-pillar" aria-hidden="true"/>
                      : !sprite && !(reedIslet && reedIsletTerrainLabels[terrain]) && terrainSymbols[terrain] && <span className="charted-feature" aria-hidden="true">{terrainSymbols[terrain]}</span>}
                    {displacementStep && <span className="charted-displace-marker" aria-hidden="true">
                      <b>{displacementStep.arrow}</b>{displacementStep.landing && (displacementStop === 'snare' ? 'Snare landing' : displacementStop === 'fire' ? 'Fire landing' : 'Landing')}
                    </span>}
                    {displacementStop && !displacementStep && !displacementSource && <span className="charted-displace-marker stop" aria-hidden="true">
                      {stopLabel(displacementStop, presentation.wallLabel)}
                    </span>}
                    {actor && <TileActor actor={actor} detected={detected} current={!archiveReach && here} art={art}/>}
                    {carrierHere && <span className="lantern-run-carrier" aria-hidden="true"><LanternRunGlyph kind="courier"/>Courier</span>}
                  </button>
                );
              })}
              </div>
              <InterruptLine path={interruptPath} rows={grid.rows} cols={grid.cols} status={activeInterrupt?.status}/>
            </div>
          </div>
          {!presentation.fitBoard && <button type="button" className="charted-edge" aria-label="Survey south"
            aria-disabled={visibleBounds[1] >= grid.rows - 1}
            onPointerMove={event => startEdgePan(event, 1)} onPointerLeave={stopEdgePan}
            onBlur={stopEdgePan} onClick={() => scrollMap(2)}>↓ <span>Survey south</span></button>}
        </div>
        <dialog className="map-first-survey" ref={surveyDialog} aria-labelledby="charted-survey-heading">
          <header><h3 id="charted-survey-heading">{presentation.fitBoard ? 'Training floor' : 'Field survey'}</h3>
            <form method="dialog"><button type="submit">Close</button></form>
          </header>
          <div className="charted-brief">
          <p className="charted-limit">{grid.cols} × {grid.rows} tiles · {presentation.system}</p>
          {presentation.fitBoard ? <p className="charted-limit">
            {pillarPosition && <>{presentation.wallLabel} <strong>{chartedTileLabel(pillarPosition)}</strong> · </>}
            Move limit <strong>{moveRange} tiles</strong>
          </p>
            : <p className="charted-limit">Northern limit <strong>Row {grid.chartedNorthRow + 1}</strong></p>}
          <div className="charted-minimap" aria-label="Charted terrain and contacts" style={{ '--charted-cols': grid.cols }}>
            {tiles.map(point => {
              const key = chartedTileKey(point);
              const locked = point.row < grid.chartedNorthRow;
              const actor = locked ? null : contacts.get(key);
              const [firstRow, lastRow, firstCol, lastCol] = visibleBounds;
              return <span key={key} data-known={!locked && surveyed.has(key) || undefined}
                data-in-view={!locked && point.row >= firstRow && point.row <= lastRow
                  && point.col >= firstCol && point.col <= lastCol || undefined}
                data-side={actor?.side} data-pillar={!locked && surveyed.has(key) && presentation.pillar
                  && chartedTile(battle, point) === 'wall' || undefined}
                data-reed-terrain={reedIslet && !locked && surveyed.has(key) ? chartedTile(battle, point) : undefined}
                aria-hidden="true"/>;
            })}
          </div>
          <p className="charted-instructions">{(!presentation.fitBoard || zoom > defaultZoom) &&
            <span className="charted-pan-tip">Drag the map to pan. </span>}{reedIslet
              ? 'Rough current blocks movement. Shallows are walkable and protect against Fire damage. The bridge and gravel islet are dry.'
              : presentation.fitBoard ? 'The pillar blocks movement and line of sight.'
              : zoom > defaultZoom ? 'Pan sideways to see the whole map width.'
                : 'Advance to chart the road. Contacts depend on sight and squad detection.'}</p>
          <div className="charted-contacts"><span className="charted-kicker">{presentation.fitBoard ? 'Opponents' : 'Enemy intel'}</span>
            {enemies.length ? <ul>{enemies.flatMap(actor => {
              const point = chartedPosition(battle, actor.id);
              if (!point || point.row < grid.chartedNorthRow) return [];
              const identified = seen.has(chartedTileKey(point)) && !hidden(actor);
              return <li key={actor.id}>{identified ? actor.name : 'Detected contact'} <strong>{chartedTileLabel(point)}</strong></li>;
            })}</ul> : <p>No confirmed contacts.</p>}
          </div>
          <TerrainLegend legend={legend} reedIslet={reedIslet}/>
          </div>
        </dialog>
      </div>
      {!pendingCastReach && <footer className="charted-footer" data-reach-footer={reach ? '' : undefined}>
        {inspecting ? <FieldInspection battle={battle} point={inspectedPoint} initialSubjectKind={openingInspection?.subjectKind}
          initialFullProfile={openingInspection?.fullProfile} onReadInspection={onReadInspection} onFrameInspection={frameInspectedTile}
          previewingRange={Boolean(archiveReach)} onPreviewRange={previewArchiveReach}
          known={inspectedKnown} visible={seen.has(inspectedKey)}
          terrain={inspectedKnown ? chartedTile(battle, inspectedPoint) : null}
          cover={inspectedKnown ? chartedCoverObject(battle, inspectedPoint) : null} object={objectTiles.get(inspectedKey)?.object}
          impact={inspectedKey && inspectedKey === impactKey ? impactLabel : null} wallLabel={presentation.wallLabel}/>
        : <>
        {reach && <TechniqueReachReadout reach={reach} command={command} moveDraft={moveDraft} hazardName={hazardName} shallowsCheck={shallowsCheck}/>}
        {displacementPlans.length > 0 && <DisplacementRead direction={direction} plans={displacementPlans} actors={actors}
            seen={seen} surveyed={surveyed} battle={battle} casterPosition={position} wallLabel={presentation.wallLabel}/>}
        {!reach && (!displacementPlans.length || shallowsCheck || shallowOutcome) &&
          <p role="status" data-shallows-outcome={shallowOutcome?.outcome}>
            {shallowOutcome?.message || moveNotice || moveMessage || actionSummary || (unitActive ? unitActive.name + ' is ready.' : 'Survey the battlefield.')}
            <ShallowsMoveForecast check={shallowsCheck}/>
          </p>}
        {onInteract && <FieldActions entries={nearbyObjects} canInteract={canAct && !busy} onInteract={onInteract}
          moveDraft={moveDraft} notice={fieldNotice} loot={loot}/>}
        {!reach && !nearbyObjects.length && !fieldNotice && <TerrainLegend legend={legend} reedIslet={reedIslet}/>}
        </>}
      </footer>}
    </section>
  );
}
