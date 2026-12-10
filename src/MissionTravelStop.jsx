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
    nodes: stage.nodes.map(point => ({ ...point, art: pointArt(point, byId) }))
  }));
}

function ActivityKey() {
  return <ul className="mts-activity-key" aria-label="Travel node types">
    {Object.entries(activityTypes).map(([key, {title, icon}]) => <li key={key}>
      <img src={icon} width="19" height="19" alt="" /><span>{title}</span>
    </li>)}
  </ul>;
}

export function MissionTravelMap({ run, label = 'Journey activity map' }) {
  const stages = useMemo(() => withTravelArt(missionTravelItineraryStages(run) || []), [run]);
  if (!stages.length) return null;
  return <div className="mts-readonly-chart">
    <MissionPathMap label={label} stages={stages} orientation="vertical" compact legend/>
    <ActivityKey />
  </div>;
}

function TravelStopPanel({ stop, stages, missionTitle, art, onClose, onVisit, onContinue }) {
  const [previewId, setPreviewId] = useState(null);
  const [error, setError] = useState('');
  const titleId = useId();
  const resultId = useId();
  const chart = useRef(null);
  const { receipt, options = [] } = stop;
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

  useLayoutEffect(() => {
    const viewport = chart.current?.querySelector('.mpg-scroll');
    if (!viewport || viewport.scrollHeight <= viewport.clientHeight) return;
    const point = settled ? viewport.querySelector('[data-path-map-state="current"]')
      : viewport.querySelector('[data-path-map-state="available"]') || viewport.querySelector('[data-path-map-state="current"]');
    const row = point?.closest('.mpg-stage');
    if (!row) return;
    const bounds = viewport.getBoundingClientRect();
    const position = row.getBoundingClientRect();
    if (position.top < bounds.top || position.bottom > bounds.bottom) {
      viewport.scrollTop += position.top - bounds.top - Math.max(6, (bounds.height - position.height) * .38);
    }
  }, [settled, stop.id]);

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
    data-travel-phase={settled ? 'result' : 'choose'} aria-labelledby={titleId}>
    <header className="mts-header" data-landscape={art?.src ? '' : undefined} data-pause={onClose ? '' : undefined}>
      <img src="/images/mission-debrief/cel-icons/map.webp" width="44" height="44" alt="" />
      <div>
        <div className="mts-kicker">{leg}{missionTitle && <> <span aria-hidden="true">·</span> {missionTitle}</>}</div>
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
      <div className="mts-active-chart" ref={chart}>
        <MissionPathMap label="Choose a travel activity" stages={stages} orientation="vertical"
          selectedId={selection?.id} onInspect={settled ? undefined : inspect} compact legend/>
        <ActivityKey />
      </div>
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
