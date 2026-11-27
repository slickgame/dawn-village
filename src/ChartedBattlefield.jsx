import React, { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  DOJO_BATTLEFIELD_ID,
  HOSHINO_BATTLEFIELD_ID,
  CHARTED_TERRAIN,
  chartedBlocksAt,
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
import { getLanternEscort, lanternEscortObjectives } from './lanternEscort.js';
import { FieldActions, FieldInspection, fieldObjectImage } from './ChartedFieldDetails.jsx';
import { ArchiveReachReadout, MovementTurnOrderReadout, archiveCastAimLabel, archiveReachRangeLabel, archiveReachTileLabels } from './ArchiveReachMap.jsx';
import { getFieldArchiveReach } from './fieldArchiveReach.js';
import { getInterruptReposition } from './interruptReposition.js';
import { hidden } from './stealth.js';
import './charted-battlefield.css';
import './sensory-map-context.css';
import './sensory-command-strip.css';
import './interrupt-route-map.css';
import './lantern-run.css';

const interruptTileNames = {
  origin: ['Attacker', 'Acting ninja origin'],
  caster: ['Caster', 'Enemy caster'],
  aim: ['Aim', 'Suggested aim'],
  blocker: ['Stops', 'Blocks interrupt line'],
  limit: ['Limit', 'Technique range limit'],
  path: [null, 'Interrupt route']
};
const canSelectInterrupt = option => option.route || option.status === 'blocked' || option.status === 'range';

function InterruptLine({ path, rows, cols, status }) {
  if (path.length < 2) return null;
  const points = path.map(({row, col}) => (col + .5) + ',' + (row + .5)).join(' ');
  return <svg className="interrupt-map-line" data-interrupt-route-line={status} aria-hidden="true"
    viewBox={`0 0 ${cols} ${rows}`} preserveAspectRatio="none">
    <polyline className="interrupt-map-line-shadow" points={points} vectorEffect="non-scaling-stroke"/>
    <polyline points={points} vectorEffect="non-scaling-stroke"/>
  </svg>;
}

function InterruptMovementTrail({ path, rows, cols, caution }) {
  if (path.length < 2) return null;
  // Give the walking trail its own lane when the technique traces back over the same tiles.
  const points = path.map(({row, col}) => (col + .33) + ',' + (row + .62)).join(' ');
  return <>
    <svg className="interrupt-movement-line" data-interrupt-movement-line={caution ? 'stopped' : 'clear'}
      aria-hidden="true" viewBox={`0 0 ${cols} ${rows}`} preserveAspectRatio="none">
      <polyline className="interrupt-movement-line-shadow" points={points} vectorEffect="non-scaling-stroke"/>
      <polyline points={points} vectorEffect="non-scaling-stroke"/>
    </svg>
    <div className="interrupt-movement-beads" aria-hidden="true">
      {path.map(({row,col}, index) => {
        const terminal = caution && index === path.length - 1;
        return <span className="interrupt-movement-bead" key={index} data-hazard={terminal || undefined}
          style={{left:`${100 * (col + .33) / cols}%`, top:`${100 * (row + .62) / rows}%`}}>
          {terminal ? '!' : index === 0 ? '◆' : index}
        </span>;
      })}
    </div>
  </>;
}

export function MapGlyph({ kind }) {
  return <span className="map-first-glyph" data-hud-glyph={kind} aria-hidden="true"/>;
}

function TerrainLegend({ legend }) {
  return <div className="charted-key" aria-label="Terrain legend">
    {legend.map(([terrain, label]) => <span key={terrain}><i data-terrain={terrain}/>{label}</span>)}
  </div>;
}

function FieldObjectiveTracker({ objectives }) {
  if (!objectives.length) return null;
  const completed = objectives.filter(objective => objective.done).length;
  return <section className="charted-objective-tracker" aria-label="Field objectives" aria-live="polite" aria-atomic="true">
    <div className="charted-objective-heading"><b>Field objectives</b><span>{completed}/{objectives.length}</span></div>
    <ul>{objectives.map(({ id, done, label }) =>
      <li key={id} data-objective-id={id} data-state={done ? 'complete' : 'pending'}>
        <i aria-hidden="true">{done ? '✓' : ''}</i>{label}
      </li>)}</ul>
  </section>;
}

function LanternRunGlyph({ kind, ...props }) {
  const path = {
    seal: 'M12 2v3m0 14v3M2 12h3m14 0h3M8 8l3 3 5-3-3 5 3 3-5-2-3 2 2-4z',
    flag: 'M4 21V4m0 1 4-2 4 2 4-2 4 2v10l-4-2-4 2-4-2-4 2',
    eye: 'M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6zm12 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0z',
    shield: 'M12 22s7-4 7-10V5l-7-3-7 3v7c0 6 7 10 7 10zm-3-10 2 2 4-4',
    route: 'M4 18l5-5 3 3 7-9m-5 0h5v5',
    lantern: 'M7 6h10M7 18h10M9 6V4h6v2m-8 1 1 10h8l1-10M12 8v7m0 4v3',
    courier: 'M8 5a4 3 0 1 0 8 0 4 3 0 1 0-8 0zm-3 9c1-4 5-5 7-5s6 1 7 5v6H5z'
  }[kind];
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    {kind === 'seal' && <circle cx="12" cy="12" r="8.5"/>}<path d={path}/>
  </svg>;
}

export function LanternRunObjectives({ battle }) {
  const objectives = lanternEscortObjectives(battle);
  const escort = getLanternEscort(battle);
  if (!escort) return null;
  const carrier = escort.carrierId && battle.combatants.find(actor => actor.id === escort.carrierId);
  const progress = objectives.filter(objective => objective.done).length;
  return <>
    <div className="lantern-run-contract" aria-hidden="true"><span>Field contract</span><b>D</b><span>Courier rescue</span></div>
    <section className="lantern-run-objectives" aria-label="Field objectives" data-escort-status={escort.status} aria-live="polite">
      <div className="lantern-run-objective-eyebrow"><LanternRunGlyph kind="flag"/><strong>Field objectives</strong><span>{progress}/{objectives.length}</span></div>
      <h2>Evacuate the courier</h2>
      <ol>{objectives.map(({id, done, label}, index) => <li key={id} data-objective-id={id} data-state={done ? 'complete' : 'pending'}>
        <span aria-hidden="true">{done ? '✓' : index + 1}</span>{label}</li>)}</ol>
      <p>{escort.status === 'extracted' ? 'The courier is safe.' : escort.status === 'dropped'
        ? `Courier down at ${chartedTileLabel(escort.courierAt)}. Move alongside to recover.` : carrier
          ? carrier.name + ' is escorting the courier.' : 'Extraction ends the encounter.'}</p>
    </section>
  </>;
}

export function LanternRunNotes() {
  return <div className="lantern-run-notes" aria-label="Escort field notes">
    <div><LanternRunGlyph kind="shield"/><span><strong>Cover and movement</strong><small>Short exposed lane or a longer route behind cover.</small></span></div>
    <div><LanternRunGlyph kind="route"/><span><strong>Squad support</strong><small>Guard the escort. A packed First Aid Kit is optional.</small></span></div>
    <div><LanternRunGlyph kind="lantern"/><span><strong>Lantern line</strong><small>The courier must reach B11.</small></span></div>
  </div>;
}

const terrainSymbols = { cover: '◩', rock: '◩', tree: '♠', wall: '▦', snare: '⌁', water: '≈', mist: '≋' };
const displacementStopLabels = {
  barrier: 'Barrier', fire: 'Ground fire', snare: 'Wire snare', occupied: 'Occupied tile', edge: 'Board edge', anchor: 'Anchoring seal',
  braced: 'Resists displacement', adjacent: 'Already next to caster', immune: 'Immune to pull', tree: 'Tree'
};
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
  ...hoshinoPresentation, name: 'Lantern Run', kicker: 'Hoshino Crossing', objectives: undefined
};
const mapPresentation = {
  [HOSHINO_BATTLEFIELD_ID]: hoshinoPresentation,
  'lantern-run': lanternRunPresentation,
  [DOJO_BATTLEFIELD_ID]: {
    name: 'Sparring Dojo', kicker: 'Indoor Sparring', system: '2v2 Sparring',
    art: [{ section: 'floor', src: '/images/battlefields/dawn-dojo-floor.webp' }],
    wallLabel: 'Pillar', fitBoard: true, pillar: true,
    legend: [['wall', 'Pillar'], ['open', 'Clear floor']]
  }
};

const lanternRoutes = [
  { id: 'covered', label: 'Screened detour', description: 'Longer · use cover', cells: ['D7','D8','D9','C9','B9','A9','A10','A11','B11'] },
  { id: 'direct', label: 'Direct retreat', description: 'Shorter · exposed', cells: ['D7','C7','C8','C9','B9','B10','B11'] }
];
const escortTile = (cell) => ({row:Number(cell.slice(1))-1,col:cell.charCodeAt(0)-65});

function LanternRunCourses({ battle, survey, show }) {
  if (!show) return null;
  const {rows, cols, chartedNorthRow} = battle.chartedBattlefield;
  return <svg className="lantern-run-courses" viewBox={`0 0 ${cols} ${rows}`} preserveAspectRatio="none" aria-hidden="true">
    {lanternRoutes.flatMap(({id, cells}) => {
      const track = id === 'covered' ? .4 : .59;
      const runs = [[]];
      cells.forEach((cell, index) => {
        const point = escortTile(cell);
        const current = runs[runs.length-1];
        if (point.row >= chartedNorthRow && survey.has(chartedTileKey(point)) && (!index || !chartedBlocksAt(battle, point))) current.push(point);
        else if (current.length) runs.push([]);
      });
      return runs.filter(line => line.length >= 2).map((line,index) => {
        const points = line.map(({row,col}) => `${col + track},${row + track}`).join(' ');
        return <g key={id+index} data-escort-course={id}>
          <polyline className="lantern-run-course-under" points={points}/>
          <polyline className="lantern-run-course-line" points={points}/>
        </g>;
      });
    })}
  </svg>;
}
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

function TechniqueReachReadout({ reach, command, moveDraft, hazardName }) {
  const area = reach.kind === 'area';
  const count = area ? reach.tiles.size : reach.targetIds.size;
  const noun = area ? 'aim tile' : 'target';
  return <p className="charted-reach-readout" data-reach-readout="" role="status">
    <span className="charted-reach-stage">{moveDraft.confirmed ? 'Move confirmed' : 'Move preview'}</span>
    <strong>{command.label} <small>from {chartedTileLabel(reach.origin)}</small></strong>
    <span className="charted-reach-count">Known reach · {count} {noun}{count !== 1 && 's'}</span>
    <span>{moveDraft.confirmed ? 'Undo until you act.' : 'Confirm move to act.'}
      {hazardName && ' ' + hazardName + ' on landing.'}</span>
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
  onTarget, moves = noPlan, onMove, moveDraft, moveNotice, onConfirmMove, onUndoMove, stagedTurnOrder,
  command, techniqueReach, onArea, areaCenter, areaPlan, areaPlans = noPlan,
  displacement, previewDisplacement, actionSummary, resumed, returnToCommands,
  inspectMode: inspecting = false, openingInspection, onReadInspection, onInspectModeChange,
  pendingCastReach, onClosePendingCastReach, onStageInterruptMove, onReturnInterruptForecast, resumeInterruptTechnique,
  coverImpact, coverBlocksSight, onCoverTarget, coverTargetOk, fieldNotice, onInteract,
  moveControlHost, moveModeRevision, turnPortrait, turnEquipment = [], turnSupply
}) {
  const grid = battle.chartedBattlefield;
  const presentation = mapPresentation[grid.id] || hoshinoPresentation;
  const objectives = fieldObjectiveProgress(grid, mapPresentation[grid.id]?.objectives);
  const escort = getLanternEscort(battle);
  const escortIsActive = !!escort && escort.status !== 'extracted';
  const [escortGuide, setEscortGuide] = useState(true);
  const escortGuideShown = escortGuide && escortIsActive && !inspecting && !pendingCastReach;
  const moveRange = chartedMoveRange(battle);
  const inspectMode = inspecting || !!pendingCastReach;
  const turnOrderNoteId = useId();
  const showStagedOrder = !!stagedTurnOrder && !inspectMode && canAct && !busy;
  const inspectToggle = useRef(null);
  const [inspectedPoint, setInspectedPoint] = useState(openingInspection?.point ?? null);
  const [archiveRequest, setArchiveRequest] = useState(null);
  const [interruptId, setInterruptId] = useState(null);
  const [repositionKey, setRepositionKey] = useState(null);
  const [stageRepositionNotice, setStageRepositionNotice] = useState('');
  const confirmMove = useRef(null);
  const focusStagedMove = useRef(null);
  const returnForecastButton = useRef(null);
  const focusAfterUndo = useRef(false);
  const frameResumedForecast = useRef(false);
  const reportReach = useMemo(() => {
    if (!inspecting || !archiveRequest) return null;
    const next = getFieldArchiveReach(battle, archiveRequest.point, archiveRequest.subjectId, archiveRequest.key);
    return next?.ownerId === archiveRequest.ownerId ? next : null;
  }, [battle, inspecting, archiveRequest]);
  const archiveReach = pendingCastReach || reportReach;
  const interruptOption = archiveReach?.interrupt?.rows.find(option => option.id === interruptId);
  const reposition = useMemo(() => interruptOption
    ? getInterruptReposition(committedBattle, archiveReach, interruptOption.id, {moveDraft})
    : null, [committedBattle, archiveReach, interruptOption, moveDraft]);
  const repositionTile = reposition?.tiles.get(repositionKey) || reposition?.hazards?.get(repositionKey);
  const movementTrail = repositionTile?.from ? [repositionTile.from, ...repositionTile.path] : [];
  const movementSteps = new Map(movementTrail.map((point, index) => [chartedTileKey(point), index]));
  const activeInterrupt = repositionTile ? repositionTile.option : interruptOption;
  const interruptRoute = activeInterrupt?.route;
  const canCenterInterrupt = !!(interruptRoute || reposition?.tiles.size || reposition?.hazards?.size);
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
    setRepositionKey(null);
    setStageRepositionNotice('');
    if (pendingCastReach) onClosePendingCastReach();
    else returnFromArchiveReach();
  }, [pendingCastReach, onClosePendingCastReach, returnFromArchiveReach]);
  useLayoutEffect(() => {
    frameResumedForecast.current = !!resumeInterruptTechnique;
    if (!resumeInterruptTechnique) return;
    setRepositionKey(null);
    setStageRepositionNotice('');
    setInterruptId(resumeInterruptTechnique);
  }, [resumeInterruptTechnique]);
  useEffect(() => {
    if (!interruptOption && interruptId != null) setInterruptId(null);
    if (!repositionTile && repositionKey != null) setRepositionKey(null);
  }, [interruptId, interruptOption, repositionKey, repositionTile]);
  const previewArchiveReach = (point, subjectId, key) => {
    const next = getFieldArchiveReach(battle, point, subjectId, key);
    if (!next) return false;
    setArchiveRequest({point, subjectId, key, ownerId:next.ownerId});
    return true;
  };
  const stageReposition = candidate => {
    if (!archiveReach || !interruptOption || !candidate?.option || candidate !== repositionTile) return;
    const staged = onStageInterruptMove(archiveReach, interruptOption.id, candidate);
    if (!staged?.ok) {
      setStageRepositionNotice(staged?.reason || 'This route is no longer available. Choose another tile.');
      return;
    }
    focusStagedMove.current = staged.draft.to;
    setStageRepositionNotice('');
    setInterruptId(null);
    setRepositionKey(null);
    setMoving(false);
    returnFromArchiveReach();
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
  const legend = [...presentation.legend, ...['tree', 'water', 'mist', 'fire'].filter(kind =>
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
  const escortActions = escort ? nearbyObjects.filter(({object}) => object.kind === 'escort-courier' || object.kind === 'escort-exit') : [];
  const regularFieldActions = escort ? nearbyObjects.filter(entry => !escortActions.includes(entry)) : nearbyObjects;
  const loot = useMemo(() => chartedFieldLoot(battle), [battle]);
  const knownCoverImpact = coverImpact?.point && surveyed.has(chartedTileKey(coverImpact.point))
    && coverImpact.point.row >= grid.chartedNorthRow ? coverImpact : null;
  const impactKey = knownCoverImpact && chartedTileKey(knownCoverImpact.point);
  const impactLabel = knownCoverImpact && (coverBlocksSight ? 'Blocks sight' : knownCoverImpact.id === targetId ? 'Cover target' : 'Intercepts');
  const inspectedKey = inspectedPoint && chartedTileKey(inspectedPoint);
  const inspectedKnown = inspectedPoint && inspectedPoint.row >= grid.chartedNorthRow && surveyed.has(inspectedKey);
  const hazardName = moveDraft?.hazard && surveyed.has(chartedTileKey(moveDraft.hazard)) && CHARTED_TERRAIN[chartedTile(battle, moveDraft.hazard)]?.label;
  const movePath = new Set((moveDraft?.path || []).map(chartedTileKey));
  const moveKey = moveDraft && chartedTileKey(moveDraft.to);
  const moveStartKey = moveDraft && chartedTileKey(moveDraft.from);
  const movingNow = !inspectMode && canAct && !moveDraft?.confirmed && moves.size > 0 && (moving || !command);
  const reach = !inspectMode && moveDraft && command && !movingNow && !busy && canAct ? techniqueReach : null;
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
    if (!geometry) return;
    const alternatives = repositionTile ? [] : [...(reposition?.tiles.values() || []),
      ...(reposition?.hazards?.values() || [])].map(tile => tile.to);
    const endpoint = route && (route.blocker || route.aim || route.target);
    const points = [route?.origin, endpoint, ...alternatives, ...movementTrail].filter(Boolean);
    if (!points.length) return;
    const focus = repositionTile?.to || alternatives[0] || endpoint;
    const { view, rowHeight, colWidth, x, y } = geometry;
    const minRow = Math.min(...points.map(tile => tile.row));
    const maxRow = Math.max(...points.map(tile => tile.row)) + 1;
    const minCol = Math.min(...points.map(tile => tile.col));
    const maxCol = Math.max(...points.map(tile => tile.col)) + 1;
    if (onlyIfOffscreen && minRow * rowHeight >= y && maxRow * rowHeight <= y + view.clientHeight &&
      minCol * colWidth >= x && maxCol * colWidth <= x + view.clientWidth) return;
    // Prioritize the complete walking trail when possible and keep the destination in frame at any zoom.
    const frameAxis = (min, max, span, axis) => {
      if (max - min <= span) return (min + max) / 2;
      const selected = focus[axis];
      if (!repositionTile) {
        // If the entire line won’t fit, keep the candidate tiles together so they can still be compared.
        if (alternatives.length) {
          const coordinates = alternatives.map(point => point[axis]);
          const first = Math.min(...coordinates);
          const last = Math.max(...coordinates) + 1;
          if (last - first <= span) return (first + last) / 2;
        }
        return selected + .5;
      }
      if (span < 1) return selected + .5;
      const from = movementTrail.map(point => point[axis]);
      const towards = endpoint?.[axis] ?? movementTrail[0]?.[axis] ?? selected;
      const preferred = towards === selected ? selected + .5
        : towards < selected ? selected + 1 - span / 2 : selected + span / 2;
      const moveMin = Math.min(...from);
      const moveMax = Math.max(...from) + 1;
      return moveMax - moveMin <= span ? clamp(preferred, moveMax - span / 2, moveMin + span / 2) : preferred;
    };
    centerMap(frameAxis(minCol, maxCol, view.clientWidth / colWidth, 'col'),
      frameAxis(minRow, maxRow, view.clientHeight / rowHeight, 'row'));
  };
  const selectInterrupt = id => {
    const option = archiveReach?.interrupt?.rows.find(row => row.id === id && canSelectInterrupt(row));
    setRepositionKey(null);
    setStageRepositionNotice('');
    setInterruptId(option?.id ?? null);
  };
  useLayoutEffect(() => {
    if (canCenterInterrupt) centerOnInterrupt(interruptRoute, true);
  }, [interruptId, activeInterrupt?.status, repositionKey, reposition]);
  useLayoutEffect(() => {
    const framing = castZoom.current;
    if (!archiveAim && framing) {
      castZoom.current = null;
      if (zoom === framing.temporary) {
        const staged = focusStagedMove.current;
        zoomAnchor.current = staged ? [staged.col + .5, staged.row + .5] : framing.anchor;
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
      } else if (escort && window.matchMedia('(min-width: 951px) and (min-height: 650px)').matches) centerMap(grid.cols / 2, grid.rows - 4);
      else if (target && seen.has(chartedTileKey(target))) centerMap(target.col + .5, target.row + .5);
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

  useLayoutEffect(() => {
    const point = focusStagedMove.current;
    const button = confirmMove.current;
    if (!point || archiveReach || inspectMode || !moveDraft || !button || button.disabled) return;
    // The cast overlay can restore the ordinary zoom and change its layout before this frame.
    const frame = requestAnimationFrame(() => {
      if (!button.isConnected || button.disabled) return;
      focusStagedMove.current = null;
      button.focus({preventScroll:true});
      // On phones, bringing just the button into view can leave the map below the fold.
      const compact = window.matchMedia('(max-width: 500px), (max-height: 500px)').matches;
      button.scrollIntoView({block:compact ? 'start' : 'nearest', inline:'nearest', behavior:'instant'});
      centerMap(point.col + .5, point.row + .5);
    });
    return () => cancelAnimationFrame(frame);
  }, [archiveReach, inspectMode, moveDraft, canAct, busy, zoom]);

  useLayoutEffect(() => {
    if (!frameResumedForecast.current || !resumeInterruptTechnique || !interruptOption || !canCenterInterrupt) return;
    // Returning straight to a technique should frame its alternatives after cast zoom settles.
    const frame = requestAnimationFrame(() => {
      frameResumedForecast.current = false;
      centerOnInterrupt(interruptRoute);
    });
    return () => cancelAnimationFrame(frame);
  }, [resumeInterruptTechnique, interruptOption, canCenterInterrupt, interruptRoute, reposition, zoom]);

  useLayoutEffect(() => {
    const button = returnForecastButton.current;
    if (!focusAfterUndo.current || !button || button.hidden || button.disabled) return;
    focusAfterUndo.current = false;
    button.focus({preventScroll:true});
    button.scrollIntoView({block:'nearest', inline:'nearest', behavior:'instant'});
  }, [onReturnInterruptForecast, inspectMode, canAct, busy]);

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
    focusAfterUndo.current = !!onUndoMove?.();
    setMoving(true);
  };
  const selectTile = (point, key, actor) => {
    if (point.row < grid.chartedNorthRow) return;
    if (archiveReach) {
      if (reposition?.tiles.has(key) || reposition?.hazards?.has(key)) {
        setStageRepositionNotice('');
        setRepositionKey(previous => previous === key ? null : key);
      }
      return;
    }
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
      if (plan?.legal || (surveyed.has(key) && plan?.blocker)) {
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
      : [`${chartedTileLabel(moveDraft.to)} · ${moveDraft.path.length} tiles · Confirm or undo`,
          hazardName && hazardName + ' on landing'].filter(Boolean).join(' · ')
    : movingNow ? 'Choose a highlighted tile to preview your move.'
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
      {escort && <div className="lantern-run-hero">
        <div className="lantern-run-eyebrow"><LanternRunGlyph kind="seal"/><span>Dawn Village</span><i/><span>Courier extraction</span></div>
        <h1>Lantern Run</h1>
        <p>Make contact at the roadblock, then bring the courier back to the lantern line.</p>
      </div>}
      <header className="charted-header">
        <div><span className="charted-kicker">{presentation.kicker}</span><h2>{escort ? 'Southbound escort' : presentation.name}</h2></div>
        <FieldObjectiveTracker objectives={objectives}/>
        <div className="charted-header-meta">
          {resumed && <span className="charted-resumed">Save restored</span>}
          {escort && <LanternRunGlyph kind="eye"/>}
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
            <button type="button" className="charted-confirm" ref={confirmMove} disabled={inspectMode || !canAct || !moveDraft || moveDraft.confirmed || busy}
              aria-describedby={showStagedOrder ? turnOrderNoteId : undefined}
              onClick={() => { onConfirmMove?.(); setMoving(false); }}><MapGlyph kind="confirm"/>Confirm move</button>
            <button type="button" className="charted-undo" disabled={inspectMode || !canAct || !moveDraft || busy}
              onClick={undoMove}><MapGlyph kind="undo"/>Undo move</button>
            {showStagedOrder && <MovementTurnOrderReadout projection={stagedTurnOrder} variant="staged" id={turnOrderNoteId}/>}
            {!!escortActions.length && <FieldActions entries={escortActions} canInteract={canAct && !busy}
              onInteract={onInteract} moveDraft={moveDraft} loot={{keys:{},ryo:0}}/>}
            {onReturnInterruptForecast && <button type="button" ref={returnForecastButton} className="charted-return-forecast"
              data-interrupt-return-forecast="" hidden={inspectMode} disabled={!canAct || busy}
              onClick={event => onReturnInterruptForecast(event.currentTarget)}>
              <MapGlyph kind="undo"/><span>Return to forecast</span>
            </button>}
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
            reposition={reposition} repositionTile={repositionTile} onClearReposition={() => {
              setRepositionKey(null);
              setStageRepositionNotice('');
            }}
            onStageReposition={canAct && !busy && onStageInterruptMove ? stageReposition : undefined}
            stageRepositionNotice={stageRepositionNotice}
            focusInterruptOnOpen={!!resumeInterruptTechnique}
            returnLabel={resumeInterruptTechnique ? 'Back to battlefield' : pendingCastReach ? 'Back to turn order' : 'Back to report'}/>}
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
              <div className="charted-world-art" aria-hidden="true">
                {presentation.art.map(({ section, src }) => <img key={section} data-charted-art={section}
                  src={src} alt="" draggable={false}/>)}
              </div>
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
                const repositionHere = known && (reposition?.tiles.get(key) || reposition?.hazards?.get(key));
                const repositionSelected = !!repositionHere && key === repositionKey;
                const movementStep = known ? movementSteps.get(key) : undefined;
                const movementHazard = repositionHere?.hazard;
                const movementRecovery = !movementHazard && repositionHere?.option?.status === 'ready'
                  ? repositionHere.recoveryAdded : undefined;
                const repositionState = repositionHere && (movementHazard
                  ? (repositionSelected ? 'hazard-selected' : 'hazard') : (repositionSelected ? 'selected' : 'candidate'));
                const terrain = known ? chartedTile(battle, point) : null;
                const object = objectTiles.get(key)?.object;
                const courierHere = object?.kind === 'escort-courier';
                const exitHere = object?.kind === 'escort-exit';
                const carrierHere = actor && escort?.carrierId === actor.id;
                const cover = known && chartedCoverObject(battle, point);
                const areaAim = areaPlans.get(key);
                const coverAim = cover && !inspectMode && !movingNow && !command?.chartedArea && coverTargetOk?.(cover.id);
                const impact = !archiveReach && key === impactKey;
                const inspectingHere = inspectMode && !archiveReach && key === inspectedKey;
                const pillar = terrain === 'wall' && presentation.pillar;
                const detected = actor?.side === 'enemy' && (!visible || hidden(actor));
                const intel = detected ? 'detected' : visible ? 'visible' : known ? 'charted' : 'unseen';
                const here = !!actor && actor.id === currentId;
                const aimed = (actor && actor.id === targetId) || (cover && cover.id === targetId) || key === moveKey || key === areaKey;
                const reachable = movingNow && moves.has(key);
                const inReach = !locked && reach?.tiles.has(key);
                const reachTarget = actor && reach?.targetIds.has(actor.id);
                const fromHere = key === reachOrigin;
                const marked = !inspectMode && !movingNow && !locked && areaKeys.has(key);
                const undoHere = !archiveReach && key === moveStartKey && canUndoOnBoard;
                const selectable = !archiveReach && !locked && (inspectMode || (canAct && !busy && (undoHere || (movingNow ? reachable :
                  command?.chartedArea ? areaAim?.legal || (known && areaAim?.blocker) : coverAim || actor?.hp > 0 || reachTarget))));
                const displacementStep = !locked && displacementPaths.get(key);
                const displacementStop = !locked && displacementStops.get(key);
                const displacementSource = !locked && displacementOrigins.has(key);
                const canInspectDisplacement = !inspectMode && selectable && !movingNow && previewsDisplacement;
                const terrainLabel = terrain === 'wall' ? presentation.wallLabel : CHARTED_TERRAIN[terrain]?.label;
                const sprite = terrain !== 'fire' && CHARTED_TERRAIN[terrain]?.sprite;
                const label = [chartedTileLabel(point), locked ? 'Beyond survey limit' : terrainLabel || 'Unsurveyed',
                  inspectMode && !archiveReach ? 'Inspect tile' : null, object?.label, cover && cover.hp + '/' + cover.maxHp + ' cover HP', impact && impactLabel,
                  actor ? detected ? 'Detected contact' : actor.name + ' · ' + Math.round(actor.hp) + ' HP' : null,
                  carrierHere && 'Escorting the courier',
                  undoHere ? 'return to turn start' : null, !archiveReach && key === moveKey ? (moveDraft?.confirmed ? 'move confirmed' : 'move preview') : null,
                  archiveMark === 'reach' ? archiveReachRangeLabel(archiveReach.kind) : archiveReachTileLabels[archiveMark],
                  castAim && archiveCastAimLabel[castAim], castIntercept && 'Expected cover interception',
                  castFootprint && 'Inside potential effect area',
                  interruptTileNames[interruptMark]?.[1], interruptFootprint && 'In potential interrupt effect area',
                  repositionHere && `${movementHazard ? 'Movement stops here, queued technique canceled' : 'Opens interrupt line'}, ${repositionHere.steps} move ${repositionHere.steps === 1 ? 'step' : 'steps'}`,
                  movementRecovery != null && `Adds ${movementRecovery} movement recovery points when this turn ends`,
                  movementHazard && `${movementHazard.label}, ${movementHazard.damage} HP on entry`,
                  movementStep === 0 ? 'Movement trail start' : movementStep && `Movement trail step ${movementStep}`,
                  fromHere ? 'technique origin' : reachTarget ? 'target in reach' : inReach ? (reach.kind === 'area' ? 'known aim tile' : 'in known technique reach') : null,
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
                    data-actor-id={detected ? undefined : actor?.id} data-actor-side={actor?.side} data-camera-locked={locked || undefined}
                    data-reachable={reachable || undefined} data-path={!archiveReach && movePath.has(key) || undefined}
                    data-technique-reach={inReach || undefined} data-reach-target={reachTarget || undefined}
                    data-reach-origin={fromHere || undefined} data-move-start={!archiveReach && key === moveStartKey || undefined}
                    data-archive-reach={archiveMark || undefined}
                    data-cast-intent={castAim || undefined} data-cast-intercept={castIntercept || undefined}
                    data-cast-footprint={castFootprint || undefined}
                    data-interrupt-route={interruptMark || undefined}
                    data-interrupt-footprint={interruptFootprint || undefined}
                    data-interrupt-reposition={repositionState || undefined}
                    data-interrupt-move-recovery={movementRecovery}
                    data-interrupt-movement-step={movementStep} data-interrupt-movement-hazard={movementHazard?.kind}
                    data-move-draft={!archiveReach && key === moveKey ? (moveDraft.confirmed ? 'confirmed' : 'preview') : undefined}
                    data-aimed={!inspectMode && aimed || undefined} data-current={!archiveReach && here || undefined} data-area={marked || undefined}
                    data-targetable={!inspectMode && (reach ? reachTarget : actor && targetOk(actor)) || undefined} data-displace={displacementStep?.landing || undefined}
                    data-displace-path={displacementStep ? true : undefined} data-displace-source={displacementSource || undefined}
                    data-displace-stop={displacementStop || undefined}
                    data-selectable={selectable || undefined} aria-pressed={repositionHere ? repositionSelected
                      : archiveReach ? undefined : inspectMode ? inspectingHere : aimed || false}
                    aria-disabled={archiveReach && !repositionHere ? true : undefined} tabIndex={selectable || repositionHere || archiveMark === 'origin' || castAim ||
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
                    <span className="charted-coordinate">{chartedTileLabel(point)}</span>
                    {archiveMark && <span className="archive-reach-wash" aria-hidden="true"/>}
                    {castFootprint && <span className="archive-cast-footprint" aria-hidden="true"/>}
                    {castAim && <span className="archive-cast-reticle" aria-hidden="true"/>}
                    {castIntercept && <span className="archive-cast-intercept" aria-hidden="true"/>}
                    {interruptFootprint && <span className="interrupt-map-footprint" aria-hidden="true"/>}
                    {repositionHere && <span className="interrupt-reposition-tile" aria-hidden="true">
                      {movementHazard ? 'Stops move' : <>
                        <span>{repositionSelected ? <>Preview<span className="interrupt-reposition-here"> here</span></> : 'Opens line'}</span>
                        {movementRecovery != null && <span className="interrupt-reposition-recovery">
                          +{movementRecovery} rec<span className="interrupt-reposition-full-recovery">overy</span><span className="interrupt-reposition-short-recovery">.</span>
                        </span>}
                      </>}
                    </span>}
                    {!repositionSelected && interruptTileNames[interruptMark]?.[0] && <span className="interrupt-map-mark" aria-hidden="true">
                      {interruptTileNames[interruptMark][0]}
                    </span>}
                    {(castAim || castIntercept) && <span className="archive-cast-tile-mark" aria-hidden="true">
                      {castIntercept ? 'Intercept' : castAim === 'area' ? 'Aim' : castAim === 'self' ? 'Self' : 'Target'}
                    </span>}
                    {!castAim && !castIntercept && archiveMark && archiveMark !== 'reach' && <span className="archive-reach-tile-mark" aria-hidden="true">
                      {archiveMark === 'origin' ? 'Origin' : archiveMark === 'cover' ? 'Cover' : 'Blocked'}
                    </span>}
                    {inReach && !fromHere && <span aria-hidden="true" className="charted-reach-wash" style={{
                      borderTopWidth: reach.tiles.has(chartedTileKey({row: point.row - 1, col: point.col})) ? 0 : 2,
                      borderRightWidth: reach.tiles.has(chartedTileKey({row: point.row, col: point.col + 1})) ? 0 : 2,
                      borderBottomWidth: reach.tiles.has(chartedTileKey({row: point.row + 1, col: point.col})) ? 0 : 2,
                      borderLeftWidth: reach.tiles.has(chartedTileKey({row: point.row, col: point.col - 1})) ? 0 : 2
                    }}/>}
                    {reach && (fromHere || reachTarget || key === moveStartKey) && <span className="charted-reach-mark" aria-hidden="true">
                      {fromHere ? 'Origin' : reachTarget ? 'In reach' : 'Start'}
                    </span>}
                    {!pillar && sprite && <img className="charted-terrain-art" aria-hidden="true" alt=""
                      src={`/images/battlefields/terrain/${sprite}.webp`} draggable={false}/>}
                    {terrain === 'fire' && <img className="charted-terrain-art charted-fire" src="/images/map-objects/fire.webp" alt="" draggable={false}/>}
                    {object && !(courierHere || exitHere) && <img className="charted-field-object-art" src={fieldObjectImage(object)} alt="" draggable={false}/>}
                    {escort && key === '4,2' && !locked && <span className="lantern-run-roadblock" aria-hidden="true">Roadblock</span>}
                    {courierHere && <span className="lantern-run-map-label" aria-hidden="true">
                      <img src={fieldObjectImage(object)} alt="" draggable={false}/>Courier</span>}
                    {exitHere && <><img className="lantern-run-exit-prop" aria-hidden="true" src={fieldObjectImage(object)} alt="" draggable={false}/>
                      <span className="lantern-run-map-label" aria-hidden="true"><LanternRunGlyph kind="flag"/>Lantern exit</span></>}
                    {impact && !inspectMode && <span className="charted-impact-mark" aria-hidden="true">{impactLabel}</span>}
                    {pillar ? <span className="charted-pillar" aria-hidden="true"/>
                      : !sprite && terrainSymbols[terrain] && <span className="charted-feature" aria-hidden="true">{terrainSymbols[terrain]}</span>}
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
              {escort && <LanternRunCourses battle={battle} survey={surveyed} show={escortGuideShown && !archiveReach}/>}
              <InterruptLine path={interruptPath} rows={grid.rows} cols={grid.cols} status={activeInterrupt?.status}/>
              <InterruptMovementTrail path={movementTrail} rows={grid.rows} cols={grid.cols} caution={!!repositionTile?.hazard}/>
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
                aria-hidden="true"/>;
            })}
          </div>
          <p className="charted-instructions">{(!presentation.fitBoard || zoom > defaultZoom) &&
            <span className="charted-pan-tip">Drag the map to pan. </span>}{presentation.fitBoard ? 'The pillar blocks movement and line of sight.'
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
          <TerrainLegend legend={legend}/>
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
        {reach && <TechniqueReachReadout reach={reach} command={command} moveDraft={moveDraft} hazardName={hazardName}/>}
        {displacementPlans.length ? <DisplacementRead direction={direction} plans={displacementPlans} actors={actors}
            seen={seen} surveyed={surveyed} battle={battle} casterPosition={position} wallLabel={presentation.wallLabel}/>
          : !reach && <p role="status">{moveNotice || moveMessage || actionSummary || (unitActive ? unitActive.name + ' is ready.' : 'Survey the battlefield.')}</p>}
        {onInteract && <FieldActions entries={regularFieldActions} canInteract={canAct && !busy} onInteract={onInteract}
          moveDraft={moveDraft} notice={fieldNotice} loot={loot}/>}
        {escort && !reach && !inspecting && escortIsActive && <div className="lantern-run-route-key" aria-label="Escort routes">
          {lanternRoutes.map(({id,label,description}) => <div key={id} data-escort-course={id}><i/><span><b>{label}</b><small>{description}</small></span></div>)}
          <button type="button" aria-pressed={escortGuide} onClick={() => setEscortGuide(value => !value)}>Route guide</button>
        </div>}
        {!escort && !reach && !nearbyObjects.length && !fieldNotice && <TerrainLegend legend={legend}/>}
        </>}
      </footer>}
    </section>
  );
}
