import React, { useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import MissionPathMap from './MissionPathMap.jsx';
import {
  continueMissionTravel,
  missionTravelItineraryStages,
  missionTravelStop,
  resolveMissionTravelStop
} from './missionTravelItinerary.js';
import './mission-travel-stop.css';

const activityTypes = {
  rest: { title: 'Rest', icon: '/images/field-dispatch/nodes/recovery-resting-hearth.webp' },
  training: { title: 'Training', icon: '/images/field-dispatch/nodes/hands.webp' },
  supplies: { title: 'Supplies', icon: '/images/field-dispatch/nodes/supplies.webp' },
  encounter: { title: 'Chance encounter', icon: '/images/mission-debrief/cel-icons/compass.webp' },
  bypass: { title: 'Direct travel', icon: '/images/mission-debrief/cel-icons/map.webp' },
};

function optionKind(kind) {
  return activityTypes[kind] || (['direct', 'skip', 'travel', 'move'].includes(kind) ? activityTypes.bypass : null);
}

function pointArt(point, options) {
  const option = options.get(point.choiceId);
  const kind = optionKind(option?.kind || point.kind || point.choiceId);
  return (kind?.icon || option?.art || point.art) ??
    '/images/mission-debrief/cel-icons/gate.webp';
}

function withTravelArt(stages, options = []) {
  const byId = new Map(options.map(option => [option.id, option]));
  return stages.map(stage => ({
    ...stage,
    label: Number.isFinite(stage.stage) ? `Stage ${stage.stage}` : stage.label,
    nodes: stage.nodes.map(point => ({
      ...point,
      art: pointArt(point, byId),
      hint: point.hint || [point.label, point.statusLabel].filter(Boolean).join(' · ')
    }))
  }));
}

function ActivityKey() {
  return <ul className="mts-activity-key" aria-label="Travel node types">
    {Object.entries(activityTypes).map(([key, {title, icon}]) => <li key={key}>
      <img src={icon} width="19" height="19" alt="" /><span>{title}</span>
    </li>)}
  </ul>;
}

const numberedJourney = stages => stages.length === 12 &&
  stages.every((row, index) => Number(row.stage ?? row.id) === index + 1);

function TravelRouteChart({ stages, currentStage, selectedId, onInspect, label, className, preferAvailable = false }) {
  const chart = useRef(null);
  const wholeJourney = numberedJourney(stages);
  const [view, setView] = useState({mode:'whole', stage:null});

  useLayoutEffect(() => {
    const viewport = chart.current?.querySelector('.mpg-scroll');
    const rows = chart.current?.querySelectorAll('[data-path-map-stage]');
    if (!viewport || !rows?.length) return;
    const stage = view.stage ?? currentStage;
    const current = viewport.querySelector('[data-path-map-state="current"]');
    const available = viewport.querySelector('[data-path-map-state="available"]');
    const point = preferAvailable ? available || current : current || available;
    const row = wholeJourney && Number.isFinite(stage) ? rows[stage - 1] : point?.closest('.mpg-stage');
    if (!row || viewport.scrollHeight <= viewport.clientHeight) return;
    const bounds = viewport.getBoundingClientRect();
    const box = row.getBoundingClientRect();
    if (box.top < bounds.top || box.bottom > bounds.bottom || view.mode === 'stage') {
      viewport.scrollTop += box.top - bounds.top - Math.max(0, (bounds.height - box.height) / 2);
    }
  }, [view, currentStage, wholeJourney, preferAvailable]);

  const focusStage = stage => setView({mode:'stage', stage});
  const focusedStage = view.mode === 'stage' ? view.stage ?? currentStage : null;

  return <div className={className} ref={chart}
    data-numbered-journey={wholeJourney ? '' : undefined}
    data-chart-mode={wholeJourney ? view.mode : undefined}>
    {wholeJourney && <div className="mts-chart-toolbar">
      <div className="mts-chart-heading">
        <span className="mts-chart-title">Full route <small>12 stages</small></span>
        <div className="mts-chart-actions" aria-label="Route map view">
          <button type="button" aria-pressed={view.mode === 'whole'}
            onClick={() => setView({mode:'whole', stage:null})}>Whole map</button>
          {currentStage && <button type="button" aria-pressed={focusedStage === currentStage}
            onClick={() => focusStage(currentStage)}>My stop</button>}
        </div>
      </div>
      <nav className="mts-stage-overview" aria-label="Stage overview">
        {stages.map((row, index) => {
          const stage = index + 1;
          return <button key={row.id} type="button" aria-label={`View stage ${stage}`}
            title={stage === 6 ? 'Midpoint checkpoint' : stage === 12 ? 'Final checkpoint' : `View stage ${stage}`}
            aria-current={stage === currentStage ? 'step' : undefined}
            data-viewed={stage === focusedStage ? '' : undefined}
            data-checkpoint={stage === 6 || stage === 12 ? '' : undefined}
            data-passed={stage < currentStage ? '' : undefined}
            onClick={() => focusStage(stage)}>{stage}</button>;
        })}
      </nav>
    </div>}
    <MissionPathMap label={label} stages={stages} orientation="vertical"
      selectedId={selectedId} onInspect={onInspect} compact legend/>
    <ActivityKey />
  </div>;
}

export function MissionTravelMap({ run, label = 'Journey activity map' }) {
  const stages = useMemo(() => withTravelArt(missionTravelItineraryStages(run) || []), [run]);
  if (!stages.length) return null;
  const currentStage = stages.find(row => row.nodes.some(node => node.state === 'current' || node.state === 'available'))?.stage;
  return <TravelRouteChart className="mts-readonly-chart" stages={stages}
    currentStage={Number(currentStage) || undefined} label={label}/>;
}

function TravelStopPanel({ stop, stages, missionTitle, art, onClose, onVisit, onContinue }) {
  const [previewId, setPreviewId] = useState(null);
  const [error, setError] = useState('');
  const titleId = useId();
  const resultId = useId();
  const { receipt, options = [] } = stop;
  const currentStage = Number(stop.stage) || undefined;
  const settled = Boolean(receipt);
  const selectedId = settled ? (receipt.optionId || receipt.choiceId) : previewId;
  const selected = options.find(option => option.id === selectedId);
  const selection = stages.flatMap(stage => stage.nodes).find(node => node.id === stop.id + ':' + selectedId);
  const optionType = optionKind(selected?.kind || receipt?.kind);
  const displayArt = optionType?.icon || selected?.art || '/images/mission-debrief/cel-icons/map.webp';
  const readTitle = settled ? receipt.title || receipt.label || selected?.label || 'Stop completed'
    : selected?.label || 'Choose your next stop';
  const readDetail = settled
    ? receipt.description || receipt.detail || receipt.text
    : selected?.description || 'Inspect an available activity on the map before deciding where your squad goes.';
  const leg = stop.leg === 'return' ? 'Return journey' : 'Outbound journey';

  const inspect = (_, node) => {
    if (!node.choiceId || !options.some(option => option.id === node.choiceId)) return;
    setPreviewId(node.choiceId);
    setError('');
  };

  const apply = () => {
    const result = settled ? onContinue() : onVisit(selectedId);
    if (!result?.ok) setError(result?.reason || 'The route could not advance.');
  };

  return <section className="mission-travel-stop" data-travel-leg={stop.leg}
    data-travel-phase={settled ? 'result' : 'choose'} data-travel-stage={currentStage}
    data-long-route={currentStage ? '' : undefined} aria-labelledby={titleId}>
    <header className="mts-header" data-landscape={art?.src ? '' : undefined} data-pause={onClose ? '' : undefined}>
      <img src="/images/mission-debrief/cel-icons/map.webp" width="44" height="44" alt="" />
      <div>
        <div className="mts-kicker">{currentStage ? `Stage ${currentStage} of ${stop.totalStages || 12}` : leg}
          {missionTitle && <> <span aria-hidden="true">·</span> {missionTitle}</>}</div>
        <h2 id={titleId}>{stop.title || 'Travel itinerary'}</h2>
        {stop.description && <p>{stop.description}</p>}
      </div>
      {art?.src && <div className="mts-vista">
        <img src={art.src} alt={art.alt || ''} style={{ objectPosition: art.position || 'center' }}
          onError={event => {
            if (art.fallbackSrc && event.currentTarget.getAttribute('src') !== art.fallbackSrc) {
              event.currentTarget.src = art.fallbackSrc;
            }
          }} />
      </div>}
      {onClose && <button type="button" className="mts-pause" onClick={onClose}>Pause</button>}
    </header>
    <div className="mts-workbench">
      <TravelRouteChart className="mts-active-chart" currentStage={currentStage} stages={stages}
        label="Choose a travel activity" preferAvailable={!settled}
        selectedId={selection?.id} onInspect={settled ? undefined : inspect}/>
      <div className="mts-side">
        <div className="mts-preview" aria-labelledby={resultId}>
          <div className="mts-read" aria-live="polite" aria-atomic="true">
            <img className="mts-stop-art" src={displayArt} width="128" height="128" alt="" />
            <div>
              <div className="mts-kicker">{settled ? 'Stop outcome' : optionType?.title || 'Activity preview'}</div>
              <h3 id={resultId}>{readTitle}</h3>
              {readDetail && <p>{readDetail}</p>}
            </div>
          </div>
          {!settled && selected?.unavailableReason && <p className="mts-blocked">{selected.unavailableReason}</p>}
          {error && <p className="mts-error" role="alert">{error}</p>}
          <button type="button" className="mts-action" disabled={!settled && !selected?.available} onClick={apply}>
            {settled ? 'Continue journey' : 'Visit stop'} <span aria-hidden="true">›</span>
          </button>
        </div>
      </div>
    </div>
  </section>;
}

export default function MissionTravelStop({ run, onChange, art, onClose }) {
  const stop = missionTravelStop(run);
  const stages = useMemo(() => withTravelArt(missionTravelItineraryStages(run) || [], stop?.options), [run]);
  if (!stop) return null;
  const commit = (result) => {
    if (result?.ok) onChange?.(result.run);
    return result;
  };
  return <TravelStopPanel key={stop.id} stop={stop} stages={stages} art={art} onClose={onClose} missionTitle={run?.missions?.activeMission?.title}
    onVisit={optionId => commit(resolveMissionTravelStop(run, stop.id, optionId))}
    onContinue={() => commit(continueMissionTravel(run, stop.id))}/>;
}
