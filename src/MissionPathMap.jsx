import React, {useLayoutEffect, useMemo, useRef, useState} from 'react';
import {PATH_STATES} from './missionPathGraph.js';
import {getVisualEdgeState, ROUTE_VISUALS} from './missionRouteVisuals.js';
import './mission-path-map.css';

const edgeLayer = style => ['closed','future','entry','available','reached','selected','exit'].indexOf(style);

function pathStyle(from, to, selectedId, highlightExits) {
  if (from.id === selectedId) return highlightExits ? 'exit' : 'selected';
  if (to.id === selectedId && !highlightExits) return 'selected';
  if (from.state === 'reached' && ['current', 'reached'].includes(to.state)) return 'reached';
  if (to.id === selectedId) return 'entry';
  if (from.state === 'current' && to.state === 'available' || from.state === 'available' && to.state === 'ahead') return 'available';
  return 'future';
}

function RoutePoint({node, selected, isExit, visualState, cutOff, onInspect, pointRef, renderIcon}) {
  const state = PATH_STATES[node.state] ? node.state : 'ahead';
  const className = 'mpg-point';
  const badge = ROUTE_VISUALS[visualState];
  const markup = <>
    <span className="mpg-medallion" ref={pointRef} aria-hidden="true">
      {node.art ? <img src={node.art} alt="" draggable={false}/>
        : renderIcon?.(node) || <span>{state === 'reached' ? '✓' : ''}</span>}
    </span>
    <span className="mpg-point-copy"><strong>{node.label}</strong>
      {badge ? <small className="mpg-route-status">
        <span aria-hidden="true">{badge.symbol}</span>{badge.label}
      </small> : <small>{node.statusLabel || PATH_STATES[state]}</small>}
    </span>
  </>;
  const common = {
    className,
    'aria-current': state === 'current' ? 'step' : undefined,
    'data-path-map-node': node.id,
    'data-path-map-state': state,
    'data-route-visual-state': visualState,
    'data-path-map-exit': isExit ? '' : undefined,
    'data-selected': selected ? '' : undefined,
    title: cutOff ? 'No path from your current stop' : node.hint || undefined,
  };
  return onInspect && node.selectable !== false
    ? <button {...common} type="button" aria-pressed={selected} onClick={() => onInspect(node.id, node)}>{markup}</button>
    : <div {...common}>{markup}</div>;
}

/**
 * Stages are in journey order, earliest first. Vertical maps show the route
 * climbing toward its destination. Every edge must be explicitly declared by
 * the mission adapter. onInspect previews a node, it never makes a field move.
 */
export default function MissionPathMap({
  stages = [], label = 'Mission route', orientation = 'horizontal',
  compact = true, selectedId, onInspect, renderIcon, legend = false, highlightExits = false, visuals, previewExitIds,
}) {
  const canvas = useRef(null);
  const scroll = useRef(null);
  const pinElements = useRef(new Map());
  const [positions, setPositions] = useState({});
  const graph = useMemo(() => new Map(stages.flatMap(stage => stage.nodes.map(node => [node.id, node]))), [stages]);
  const vertical = orientation === 'vertical';
  const currentId = [...graph.values()].find(node => node.state === 'current')?.id;
  const explicitLaneCount = Math.max(0,...[...graph.values()].map(node => Number.isInteger(node.lane) && node.lane >= 0 ? node.lane+1 : 0));

  useLayoutEffect(() => {
    const map = canvas.current;
    if (!map || !graph.size) return;
    const measure = () => {
      const bounds = map.getBoundingClientRect();
      const result = {};
      for (const [id, point] of pinElements.current) {
        const rect = point.getBoundingClientRect();
        result[id] = {x: rect.left + rect.width / 2 - bounds.left, y: rect.top + rect.height / 2 - bounds.top};
      }
      setPositions(prior => Object.keys(result).length === Object.keys(prior).length &&
        Object.entries(result).every(([id, point]) => prior[id]?.x === point.x && prior[id]?.y === point.y)
        ? prior : result);
    };
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    observer?.observe(map);
    window.addEventListener('resize', measure);
    measure();
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [graph]);

  useLayoutEffect(() => {
    const viewport = scroll.current;
    const point = pinElements.current.get(currentId);
    if (vertical || !viewport || !point || viewport.scrollWidth <= viewport.clientWidth) return;
    const frame = viewport.getBoundingClientRect();
    const active = point.getBoundingClientRect();
    if (active.left < frame.left || active.right > frame.right) {
      viewport.scrollLeft += active.left - frame.left - Math.max(10, frame.width * .25);
    }
  }, [currentId, vertical]);

  if (!stages.length || !graph.size) return null;
  const exitIds = highlightExits ? new Set(previewExitIds ?? graph.get(selectedId)?.next ?? []) : null;
  const connections = [...graph.values()].flatMap(node => (node.next || []).flatMap(id => {
    const from = positions[node.id], to = positions[id], target = graph.get(id);
    if (!from || !to || !target) return [];
    const fromX = from.x, fromY = from.y, toX = to.x, toY = to.y;
    const d = vertical
      ? `M${fromX},${fromY} C${fromX},${(fromY+toY)/2} ${toX},${(fromY+toY)/2} ${toX},${toY}`
      : `M${fromX},${fromY} C${(fromX+toX)/2},${fromY} ${(fromX+toX)/2},${toY} ${toX},${toY}`;
    const style = visuals ? getVisualEdgeState(visuals, node.id, id, selectedId, exitIds)
      : pathStyle(node,target,selectedId,highlightExits);
    return [{from:node.id,to:id,d,style}];
  })).sort((left,right) => visuals ? edgeLayer(left.style) - edgeLayer(right.style)
    : Number(['selected','exit'].includes(left.style)) - Number(['selected','exit'].includes(right.style)));

  return <section aria-label={label} className="mpg-map" data-orientation={vertical ? 'vertical' : 'horizontal'}
    data-compact={compact ? '' : undefined} data-showing-route-exits={highlightExits ? '' : undefined}>
    <div className="mpg-scroll" ref={scroll} tabIndex={vertical ? undefined : 0} aria-label={vertical ? undefined : "Scrollable route stages"}>
      <div className="mpg-network" ref={canvas} style={{'--mpg-stages':stages.length}}>
        <svg className="mpg-edges" aria-hidden="true">
          {connections.map(({ from, to, d, style }) => <path key={from+'>'+to} d={d}
            data-from={from} data-to={to} data-line-state={style} />)}
        </svg>
        <ol className="mpg-stages">
          {stages.map(stage => <li key={stage.id} className="mpg-stage" data-path-map-stage={stage.id}>
            {stage.label && <span className="mpg-stage-caption">{stage.label}</span>}
            <ul className="mpg-stage-points" style={{'--mpg-points': vertical && explicitLaneCount ? Math.max(explicitLaneCount,stage.nodes.length) : stage.nodes.length}}>
              {stage.nodes.map(node => <li key={node.id} style={vertical && Number.isInteger(node.lane) && node.lane >= 0 ? {gridColumn:node.lane+1} : undefined}>
                <RoutePoint {...{node, onInspect, renderIcon}} selected={node.id === selectedId}
                  isExit={exitIds?.has(node.id)} visualState={visuals?.states.get(node.id)}
                  cutOff={visuals?.cutOff.has(node.id)}
                  pointRef={element => {
                    if (element) pinElements.current.set(node.id, element);
                    else pinElements.current.delete(node.id);
                  }}/>
              </li>)}
            </ul>
          </li>)}
        </ol>
      </div>
    </div>
    {legend && <ul className="mpg-legend" aria-label="Route map legend">
      {['current','available','reached','ahead'].map(state => <li key={state}><i data-path-map-state={state}/>{PATH_STATES[state]}</li>)}
    </ul>}
  </section>;
}
