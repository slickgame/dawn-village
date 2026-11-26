import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  CHARTED_MOVE_RANGE,
  chartedPosition,
  chartedSurveyedTiles,
  chartedTile,
  chartedTileKey,
  chartedTileLabel,
  chartedTilesInSight
} from './chartedBattlefield.js';
import { hidden } from './stealth.js';
import './charted-battlefield.css';

const terrainLabels = { cover: 'Cover', wall: 'Barrier', snare: 'Wire snare', open: 'Clear' };
const terrainSymbols = { cover: '◩', wall: '▦', snare: '⌁' };
const LAST_ROW = Number.MAX_SAFE_INTEGER;
const noPlan = new Map();

function zoneFor(grid, row) {
  return row >= grid.squadStartRow ? 'squad' : row < grid.enemyRows ? 'opposition' : 'crossing';
}

function TileActor({ actor, detected, current, art }) {
  const health = Math.max(0, Math.min(100, 100 * actor.hp / (actor.maxHp || 1)));
  return (
    <span className={'charted-unit ' + actor.side} data-active={current || undefined} aria-hidden="true">
      <span className="charted-portrait m3-fighter-art">{art(actor)}</span>
      <span className="charted-unit-name">{detected ? 'Detected' : actor.name}</span>
      {!detected && <span className="charted-unit-hp" style={{ '--charted-hp': health + '%' }}/>}
    </span>
  );
}

export default function ChartedBattlefield({
  battle, actors, currentId, busy, canAct, art, targetId, targetOk,
  onTarget, moves = noPlan, onMove, command, onArea, areaCenter, areaPlan, areaPlans = noPlan,
  displacement = [], actionSummary, resumed, returnToCommands
}) {
  const grid = battle.chartedBattlefield;
  const viewport = useRef(null);
  const northEdge = useRef(0);
  const scrollFrame = useRef(0);
  const edgeFrame = useRef(0);
  const [viewportRows, setViewportRows] = useState([grid.chartedNorthRow, LAST_ROW]);
  const [course, setCourse] = useState(null);
  const [moving, setMoving] = useState(false);
  const [notice, setNotice] = useState('');
  const tiles = useMemo(() => Array.from({ length: grid.rows * grid.cols }, (_, index) => ({
    row: Math.floor(index / grid.cols), col: index % grid.cols
  })), [grid.rows, grid.cols]);
  const seen = useMemo(() => chartedTilesInSight(battle, 'ally'), [battle]);
  const surveyed = useMemo(() => chartedSurveyedTiles(battle, 'ally'), [battle]);
  const contacts = useMemo(() => new Map(actors.flatMap(actor => {
    const point = chartedPosition(battle, actor.id);
    return point ? [[chartedTileKey(point), actor]] : [];
  })), [battle, actors]);
  const enemies = actors.filter(actor => actor.side === 'enemy' && actor.hp > 0);
  const position = chartedPosition(battle, currentId);
  const selectedMove = course && moves.get(chartedTileKey(course));
  const movePath = new Set((selectedMove?.path || []).map(chartedTileKey));
  const areaKeys = new Set((areaPlan?.tiles || []).map(chartedTileKey));
  const areaKey = areaCenter && chartedTileKey(areaCenter);
  const moveKey = course && chartedTileKey(course);
  const destinationKeys = new Set(displacement.map(chartedTileKey));
  const movingNow = moving && canAct;

  const pitch = () => {
    const node = viewport.current;
    const first = node?.querySelector('[data-row="0"][data-col="0"]');
    const second = node?.querySelector('[data-row="1"][data-col="0"]');
    return first && second ? second.offsetTop - first.offsetTop : 0;
  };
  const measure = () => {
    const node = viewport.current;
    const size = pitch();
    if (!node || !size) return;
    northEdge.current = grid.chartedNorthRow * size;
    if (node.scrollTop < northEdge.current) node.scrollTop = northEdge.current;
    const first = Math.floor((node.scrollTop + 1) / size);
    const last = Math.floor((node.scrollTop + node.clientHeight - 1) / size);
    setViewportRows(previous => previous[0] === first && previous[1] === last ? previous : [first, last]);
  };

  const queueMeasure = () => {
    if (scrollFrame.current) return;
    scrollFrame.current = requestAnimationFrame(() => {
      scrollFrame.current = 0;
      measure();
    });
  };

  const scrollRows = delta => {
    const node = viewport.current;
    if (!node) return;
    node.scrollTop = Math.max(northEdge.current, node.scrollTop + pitch() * delta);
    queueMeasure();
  };

  const seek = row => {
    const node = viewport.current;
    const size = pitch();
    if (!node || !size) return;
    node.scrollTop = Math.max(northEdge.current, (row + .5) * size - node.clientHeight * .5);
    queueMeasure();
  };

  const stopEdgePan = () => {
    if (edgeFrame.current) cancelAnimationFrame(edgeFrame.current);
    edgeFrame.current = 0;
  };

  const startEdgePan = (event, direction) => {
    if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    stopEdgePan();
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
      seek(position?.row ?? grid.squadStartRow);
      hasOpened.current = true;
    }
    const observer = new ResizeObserver(measure);
    if (viewport.current) observer.observe(viewport.current);
    return () => {
      observer.disconnect();
      if (scrollFrame.current) cancelAnimationFrame(scrollFrame.current);
      scrollFrame.current = 0;
    };
  }, [grid.chartedNorthRow, grid.squadStartRow, position?.row]);

  useEffect(() => {
    setCourse(null);
    setMoving(false);
    setNotice('');
  }, [currentId]);

  useEffect(() => {
    if (command?.id) {
      setCourse(null);
      setMoving(false);
      setNotice('');
    }
  }, [command?.id]);

  useEffect(() => () => stopEdgePan(), []);

  const selectTile = (point, key, actor) => {
    if (!canAct || busy || point.row < grid.chartedNorthRow) return;
    if (movingNow) {
      if (moves.has(key)) {
        setCourse(point);
        setNotice('');
      }
      return;
    }
    if (command?.chartedArea) {
      if (areaPlans.get(key)?.legal) {
        onArea(point);
        returnToCommands?.();
      }
      return;
    }
    if (actor && actor.hp > 0) {
      onTarget(actor.id);
      returnToCommands?.();
    }
  };

  const confirmMove = () => {
    if (!selectedMove || busy || !canAct) return;
    const result = onMove(course);
    if (!result?.ok) {
      setNotice(result?.reason || 'That route is unavailable.');
      return;
    }
    setCourse(null);
    setMoving(false);
    setNotice(result.reason || (result.stopped === 'snare' ? 'Movement ended at a wire snare.'
      : result.stopped === 'obstruction' ? 'Something obstructed the route.'
      : 'Moved to ' + chartedTileLabel(result.to || course) + '.'));
  };

  const viewKeys = event => {
    const deltas = { ArrowUp: -1, ArrowDown: 1, PageUp: -4, PageDown: 4 };
    if (event.target !== event.currentTarget || !Object.hasOwn(deltas, event.key)) return;
    event.preventDefault();
    scrollRows(deltas[event.key]);
  };
  const tileKeys = (event, { row, col }) => {
    const arrows = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    if (!Object.hasOwn(arrows, event.key)) return;
    event.preventDefault();
    const [dr, dc] = arrows[event.key];
    viewport.current?.querySelector(`[data-row="${row + dr}"][data-col="${col + dc}"]:not([data-camera-locked])`)?.focus();
  };

  const moveMessage = selectedMove
    ? [`${chartedTileLabel(course)} · ${selectedMove.path.length} tiles`, selectedMove.hazard && 'Wire snare stops movement'].filter(Boolean).join(' · ')
    : movingNow ? 'Choose a highlighted route.' : command?.chartedArea ? 'Choose a tile for the area technique.' : '';
  const unitActive = actors.find(actor => actor.id === currentId && actor.side === 'ally');

  return (
    <section className="dv-charted-board" aria-label="Hoshino Crossing battle map" data-camera-row={grid.chartedNorthRow}>
      <header className="charted-header">
        <div><span className="charted-kicker">Lantern Road Patrol</span><h2>Hoshino Crossing</h2></div>
        <div className="charted-header-meta">
          {resumed && <span className="charted-resumed">Save restored</span>}
          <span className="charted-system">Charted Advance</span>
          <span>{grid.cols} × {grid.rows} tiles</span>
        </div>
      </header>
      <div className="charted-content">
        <div className="charted-map">
          <div className="charted-controls">
            <button type="button" data-charted-mode="move" aria-pressed={movingNow} disabled={!canAct || busy || !moves.size}
              onClick={() => { setMoving(value => !value); setCourse(null); setNotice(''); }}>Move <small>{CHARTED_MOVE_RANGE} tiles</small></button>
            <button type="button" className="charted-confirm" disabled={!movingNow || !selectedMove || busy}
              onClick={confirmMove}>Confirm move</button>
            <button type="button" className="charted-center" aria-label="Center on active ninja" disabled={!position}
              onClick={() => seek(position?.row ?? grid.squadStartRow)}>Center</button>
          </div>
          <button type="button" className="charted-edge" aria-label="Survey north"
            aria-disabled={viewportRows[0] <= grid.chartedNorthRow}
            onPointerEnter={event => startEdgePan(event, -1)} onPointerLeave={stopEdgePan}
            onBlur={stopEdgePan} onClick={() => scrollRows(-2)}>↑ <span>Survey north</span></button>
          <div className="charted-viewport" data-charted-viewport ref={viewport} onScroll={queueMeasure}
            tabIndex={0} onKeyDown={viewKeys} aria-label="Battle map. Use arrow keys to survey.">
            <div className="charted-tiles" style={{ '--charted-cols': grid.cols }}>
              {tiles.map(point => {
                const key = chartedTileKey(point);
                const locked = point.row < grid.chartedNorthRow;
                const actor = locked ? null : contacts.get(key);
                const visible = !locked && seen.has(key);
                const known = !locked && surveyed.has(key);
                const terrain = known ? chartedTile(battle, point) : null;
                const detected = actor?.side === 'enemy' && (!visible || hidden(actor));
                const intel = detected ? 'detected' : visible ? 'visible' : known ? 'charted' : 'unseen';
                const here = actor?.id === currentId;
                const aimed = (actor && actor.id === targetId) || key === moveKey || key === areaKey;
                const reachable = movingNow && moves.has(key);
                const marked = !movingNow && !locked && areaKeys.has(key);
                const selectable = canAct && !busy && !locked && (movingNow ? reachable :
                  command?.chartedArea ? areaPlans.get(key)?.legal : actor?.hp > 0);
                const label = [chartedTileLabel(point), locked ? 'Beyond survey limit' : terrain ? terrainLabels[terrain] : 'Unsurveyed',
                  actor ? detected ? actor.name + ' detected' : actor.name + ' · ' + Math.round(actor.hp) + ' HP' : null,
                  reachable ? 'reachable' : null, marked ? 'inside effect area' : null].filter(Boolean).join(', ');
                return (
                  <button type="button" className="charted-tile" key={key} data-charted-tile=""
                    data-row={point.row} data-col={point.col} data-zone={zoneFor(grid, point.row)} data-intel={intel}
                    data-terrain={terrain || undefined} data-actor-id={actor?.id} data-camera-locked={locked || undefined}
                    data-reachable={reachable || undefined} data-path={movingNow && movePath.has(key) || undefined}
                    data-aimed={aimed || undefined} data-current={here || undefined} data-area={marked || undefined}
                    data-targetable={actor && targetOk(actor) || undefined} data-displace={!movingNow && destinationKeys.has(key) || undefined}
                    data-selectable={selectable || undefined} aria-pressed={aimed || false} tabIndex={selectable ? 0 : -1}
                    title={label} aria-label={label} onKeyDown={event => tileKeys(event, point)}
                    onClick={() => selectTile(point, key, actor)}>
                    <span className="charted-coordinate">{chartedTileLabel(point)}</span>
                    {terrainSymbols[terrain] && <span className="charted-feature" aria-hidden="true">{terrainSymbols[terrain]}</span>}
                    {actor && <TileActor actor={actor} detected={detected} current={here} art={art}/>}
                  </button>
                );
              })}
            </div>
          </div>
          <button type="button" className="charted-edge" aria-label="Survey south"
            aria-disabled={viewportRows[1] >= grid.rows - 1}
            onPointerEnter={event => startEdgePan(event, 1)} onPointerLeave={stopEdgePan}
            onBlur={stopEdgePan} onClick={() => scrollRows(2)}>↓ <span>Survey south</span></button>
        </div>
        <aside className="charted-brief" aria-label="Survey and enemy contacts">
          <span className="charted-kicker">Field survey</span>
          <p className="charted-limit">Northern limit <strong>Row {grid.chartedNorthRow + 1}</strong></p>
          <div className="charted-minimap" aria-label="Charted terrain and contacts" style={{ '--charted-cols': grid.cols }}>
            {tiles.map(point => {
              const key = chartedTileKey(point);
              const locked = point.row < grid.chartedNorthRow;
              const actor = locked ? null : contacts.get(key);
              return <span key={key} data-known={!locked && surveyed.has(key) || undefined}
                data-in-view={point.row >= viewportRows[0] && point.row <= viewportRows[1] || undefined}
                data-side={actor?.side} aria-hidden="true"/>;
            })}
          </div>
          <p className="charted-instructions">Advance to chart the road. Contacts depend on sight and squad detection.</p>
          <div className="charted-contacts"><span className="charted-kicker">Enemy intel</span>
            {enemies.length ? <ul>{enemies.flatMap(actor => {
              const point = chartedPosition(battle, actor.id);
              if (!point || point.row < grid.chartedNorthRow) return [];
              return <li key={actor.id}>{actor.name} <strong>{chartedTileLabel(point)}</strong></li>;
            })}</ul> : <p>No confirmed contacts.</p>}
          </div>
        </aside>
      </div>
      <footer className="charted-footer">
        <p role="status">{notice || moveMessage || actionSummary || (unitActive ? unitActive.name + ' is ready.' : 'Survey the battlefield.')}</p>
        <div className="charted-key" aria-label="Terrain legend">
          <span><i data-terrain="cover"/>Cover</span><span><i data-terrain="wall"/>Barrier</span>
          <span><i data-terrain="snare"/>Snare</span><span><i data-terrain="fog"/>Unsurveyed</span>
        </div>
      </footer>
    </section>
  );
}
