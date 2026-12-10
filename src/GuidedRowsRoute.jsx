import React, { useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import MissionPathMap from './MissionPathMap.jsx';
import './guided-rows-route.css';

const NODE_ART = '/images/field-dispatch/nodes/';
const DEFAULT_LEGEND = [
  ['Training', NODE_ART + 'hands.webp'],
  ['Loot', NODE_ART + 'loot.webp'],
  ['Relationships', NODE_ART + 'squad.webp'],
  ['Recovery', NODE_ART + 'recovery-resting-hearth.webp'],
  ['Challenge', NODE_ART + 'spar.webp'],
].map(([label, icon]) => ({ label, icon }));

const ROUTE_STATES = [
  ['selected', 'Selected stop'],
  ['available', 'Reachable stop'],
  ['reached', 'Completed path'],
  ['next', 'Exits from selected stop'],
  ['ahead', 'Future path'],
];

const artSource = value => typeof value === 'string' ? { src: value } : value ?? {};
const stageNumber = (row, index) => Number(row.stage ?? row.id) || index + 1;
const imageStyle = image => image.position ? { objectPosition: image.position } : undefined;

function RouteArt({ art, className, decorative = false }) {
  if (!art.src) return null;
  return <img key={art.src} className={className} src={art.src} alt={decorative ? '' : art.alt || ''}
    draggable={false} style={imageStyle(art)} onError={event => {
      const img = event.currentTarget;
      const fallback = art.fallbackSrc || art.fallback;
      if (fallback && img.getAttribute('src') !== fallback) img.src = fallback;
      else img.hidden = true;
    }} />;
}

function RouteLegend({ items }) {
  return <section className="guided-rows-legend" aria-label="Route legend">
    <div>
      <h4>Route Legend</h4>
      <ul>
        {ROUTE_STATES.map(([state, label]) => <li key={state}>
          <i aria-hidden="true" data-route-legend-state={state} />{label}
        </li>)}
      </ul>
    </div>
    <ul className="guided-rows-legend-kinds" aria-label="Activity icons">
      {items.map(({ label, icon, src, art }) => <li key={label}>
        {typeof (icon ?? src ?? art) === 'string' ? <img alt="" src={icon ?? src ?? art} width="18" height="18"
          onError={event => { event.currentTarget.style.visibility = 'hidden'; }} /> : icon}
        <span>{label}</span>
      </li>)}
    </ul>
  </section>;
}

/**
 * Full illustrated field route. The adapters supply the nodes, their exact
 * connections, detail copy, and action. Inspecting or scrolling this screen
 * never resolves a stop by itself.
 */
export default function GuidedRowsRoute({
  stages = [], currentStage, initialStage, missionTitle, rank, background, scene,
  heading = 'Choose your next stop', description, status, onward, action, notes,
  menu, footer, label = 'Route map', sectionTitle, selectedId, onInspect, renderIcon,
  legendItems = DEFAULT_LEGEND, className = '', main = true,
}) {
  const headingId = useId();
  const pane = useRef(null);
  const visibleRows = useRef('');
  const [visible, setVisible] = useState([]);
  const backgroundArt = artSource(background);
  const previewArt = artSource(scene || background);
  const current = Number(currentStage) || 1;
  const stagesKey = stages.map(row => row.id).join(',');
  const graphRows = useMemo(() => stages.map((row,index) => stages.length === 12 ?
    { ...row, label: `Stage ${stageNumber(row, index)}` } : row), [stages]);
  const graph = useMemo(() => new Map(stages.flatMap((row, index) => row.nodes.map(node => [
    node.id, { ...node, stage: stageNumber(row, index) },
  ]))), [stages]);
  const inspected = onInspect ? graph.get(selectedId) : null;
  const exits = inspected ? [...new Set(inspected.next || [])].map(id => graph.get(id)).filter(Boolean) : [];
  const destinationStage = exits.length && exits.every(exit => exit.stage === exits[0].stage) ? exits[0].stage : null;
  const exitLabel = exit => {
    const sameName = exits.some(other => other.id !== exit.id && other.label === exit.label);
    const lane = ['left', 'middle', 'right'][exit.lane];
    return sameName && lane ? `${exit.label} (${lane})` : exit.label;
  };
  const available = stages.flatMap(row => row.nodes).filter(node => node.state === 'available').length;

  function visibleStages(viewport) {
    const frame = viewport.getBoundingClientRect();
    const rows = [...viewport.querySelectorAll('[data-path-map-stage]')].filter(row => {
      const bounds = row.getBoundingClientRect();
      return Math.min(bounds.bottom, frame.bottom) - Math.max(bounds.top, frame.top) > bounds.height * .48;
    }).map(row => row.dataset.pathMapStage);
    const key = rows.join(',');
    if (visibleRows.current !== key) {
      visibleRows.current = key;
      setVisible(rows);
    }
  }

  function viewStage(stage, behavior = 'smooth') {
    const viewport = pane.current?.querySelector('.mpg-scroll');
    if (!viewport) return;
    const value = String(stage);
    const target = [...viewport.querySelectorAll('[data-path-map-stage]')]
      .find(row => row.dataset.pathMapStage === value) ?? viewport.querySelector(
        '[data-path-map-state="available"], [data-path-map-state="current"]')?.closest('[data-path-map-stage]');
    if (!target) return;
    const frame = viewport.getBoundingClientRect();
    const bounds = target.getBoundingClientRect();
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    viewport.scrollTo({
      top: viewport.scrollTop + bounds.bottom - frame.bottom,
      behavior: reduceMotion ? 'instant' : behavior,
    });
    visibleStages(viewport);
  }

  useLayoutEffect(() => {
    const viewport = pane.current?.querySelector('.mpg-scroll');
    if (!viewport) return;
    viewport.tabIndex = 0;
    viewport.setAttribute('aria-label', 'Scrollable route stages');
    const update = () => visibleStages(viewport);
    const target = Number(initialStage) || current;
    const id = stages.find((row,index) => stageNumber(row,index) === target)?.id ?? target;
    viewStage(id, 'instant');
    viewport.addEventListener('scroll', update, { passive: true });
    const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(update) : undefined;
    resize?.observe(viewport);
    return () => {
      resize?.disconnect();
      viewport.removeEventListener('scroll', update);
    };
  }, [current, initialStage, stagesKey]);

  const rankName = rank ? (/-Rank$/i.test(rank) ? rank : `${rank}-Rank`) : null;
  const fallbackDescription = `${available} reachable ${available === 1 ? 'choice' : 'choices'} at stage ${current}. Select a node to see its activity and onward paths.`;
  if (!stages.length) return null;
  return <section className={`guided-rows-route ${className}`.trim()}
    data-guided-screen={main ? 'main' : 'embedded'} aria-labelledby={headingId}>
    <header className="guided-rows-header">
      <h1 id={headingId}>{sectionTitle || label}</h1>
      {menu && <div className="guided-rows-menu">{menu}</div>}
    </header>
    <div className="guided-rows-workspace">
      <div className="guided-rows-chart" ref={pane}>
        <RouteArt art={backgroundArt} className="guided-rows-backdrop" decorative />
        <div className="guided-rows-stagebar">
          <span className="guided-rows-browse">Browse stages</span>
          <nav className="guided-rows-overview" aria-label="Stage overview">
            <div className="guided-rows-stage-list">
              {stages.map((row, index) => {
                const n = stageNumber(row, index);
                return <button key={row.id} type="button" aria-label={`View stage ${n}`}
                  aria-current={n === current ? 'step' : undefined}
                  data-stage-number={n} data-viewport={visible.includes(String(row.id)) ? '' : undefined}
                  data-passed={n < current ? '' : undefined}
                  data-checkpoint={row.nodes.length === 1 ? '' : undefined}
                  onClick={() => viewStage(row.id)}>
                  {n}<span aria-hidden="true" />
                </button>;
              })}
            </div>
            <button type="button" className="guided-rows-locate"
              onClick={() => viewStage(stages.find((row, index) => stageNumber(row, index) === current)?.id ?? current)}>
              <span aria-hidden="true">⇈</span><span>My route</span>
            </button>
          </nav>
        </div>
        <MissionPathMap stages={graphRows} label="Mission route" orientation="vertical" compact={false}
          selectedId={selectedId} onInspect={onInspect} renderIcon={renderIcon} highlightExits={Boolean(inspected)} />
      </div>
      <aside className="guided-rows-details" aria-label="Mission and activity">
        <div className="guided-rows-title" data-long-title={missionTitle?.length > 19 ? '' : undefined}>
          <h2>{missionTitle}</h2>
          {rankName && <small>{rankName}</small>}
        </div>
        {previewArt.src && <div className="guided-rows-scene">
          <RouteArt art={previewArt} className="guided-rows-vista" />
        </div>}
        <div className="guided-rows-report" aria-live="polite" aria-atomic="true">
          <h3>{heading}</h3>
          <div className="guided-rows-description">{description ?? fallbackDescription}</div>
          {status && <div className="guided-rows-status">{status}</div>}
        </div>
        {action && <div className="guided-rows-action">{action}</div>}
        {exits.length > 0 ? <div className="guided-rows-onward" data-exit-count={exits.length} aria-live="polite" aria-atomic="true">
          <strong>{exits.length} {exits.length === 1 ? 'exit' : 'exits'}{destinationStage ? ` to Stage ${destinationStage}` : ''}</strong>
          <span className="guided-rows-exit-names">{exits.map(exitLabel).join(' · ')}</span>
        </div> : onward && <div className="guided-rows-onward">{onward}</div>}
        {notes && <div className="guided-rows-notes">{notes}</div>}
        <RouteLegend items={legendItems} />
      </aside>
    </div>
    {footer && <div className="guided-rows-footer">{footer}</div>}
  </section>;
}
