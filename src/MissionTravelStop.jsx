import React, { useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import GuidedRowsRoute from './GuidedRowsRoute.jsx';
import { GuidedSquadStatus } from './FieldDispatchRoute.jsx';
import MissionPathMap from './MissionPathMap.jsx';
import { missionResourceRows } from './missionPersistence.js';
import { missionGuidedArt } from './missionGuidedArt.js';
import { FIELD_ITEM_LIBRARY } from './fieldInventory.js';
import {
  continueMissionTravel,
  missionTravelItineraryStages,
  missionTravelStop,
  resolveMissionTravelStop
} from './missionTravelItinerary.js';
import './mission-travel-stop.css';

const activityTypes = {
  rest: { title: 'Recovery', icon: '/images/field-dispatch/nodes/recovery-resting-hearth.webp', detail: 'A sheltered spot for the squad to recover.' },
  training: { title: 'Training', icon: '/images/field-dispatch/nodes/hands.webp', detail: 'A place to practice reading the ground and nearby trails.' },
  supplies: { title: 'Supplies', icon: '/images/field-dispatch/nodes/supplies.webp', detail: 'A roadside stop where the squad may find supplies.' },
  encounter: { title: 'Chance encounter', icon: '/images/mission-debrief/cel-icons/compass.webp', detail: 'A disturbance on the trail. The outcome is unknown.' },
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

export function withTravelArt(stages, options = []) {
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

export const TravelRouteLegendItems = ['training','supplies','rest','encounter'].map(kind => {
  const {title,icon} = activityTypes[kind];
  return {label:title,icon};
});

export function guidedRouteActors(run) {
  const mission = run?.missions?.activeMission;
  const specialized = mission?.supply?.actors || mission?.relay?.actors;
  return (specialized || missionResourceRows(run)).map(actor => actor.id === 'player-jonin'
    ? {...actor, name: run.jonin?.name || actor.name} : actor);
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

function TravelNotes({ mission }) {
  const satchel = mission.resources?.inventory;
  const items = Object.entries(satchel || {}).filter(([,quantity]) => quantity > 0);
  return <details className="mts-guided-notes">
    <summary>{satchel ? 'Mission notes & supplies' : 'Mission notes'}</summary>
    {mission.objective && <p>{mission.objective}</p>}
    {satchel && (items.length ? <ul>{items.map(([id,quantity]) => <li key={id}>
      {FIELD_ITEM_LIBRARY[id]?.label || id.replaceAll('-', ' ')} <span>×{quantity}</span>
    </li>)}</ul> : <p>No shared supplies remain.</p>)}
  </details>;
}

function GuidedTravelStop({ run, stop, stages, onClose, onOpenRewards, onOpenBingoBook, onVisit, onContinue }) {
  const mission = run.missions.activeMission;
  const [selectedId, setSelectedId] = useState(null);
  const [error, setError] = useState('');
  const { receipt, options } = stop;
  const settled = Boolean(receipt);
  const stage = Number(stop.stage);
  const graph = useMemo(() => stages.map(row => ({...row, nodes:row.nodes.map(point => ({
    ...point, selectable: !settled
  }))})), [stages, settled]);
  const pointById = useMemo(() => new Map(graph.flatMap(row => row.nodes.map(point => [point.id, point]))), [graph]);
  const receiptChoice = receipt?.optionId || receipt?.choiceId;
  const selected = settled ? pointById.get(`${stop.id}:${receiptChoice}`) : pointById.get(selectedId);
  const selectedOption = selected?.stage === stage ? options.find(option => option.id === selected.choiceId) : null;
  const reachable = options.filter(option => option.available).length;
  const selectedKind = optionKind(selectedOption?.kind || selected?.kind || receipt?.kind);
  const art = missionGuidedArt(mission, stop.leg === 'return' ? 'return' : 'travel');
  const onward = !settled && selected?.next?.length ? [...new Set(selected.next
    .map(id => pointById.get(id)?.label).filter(Boolean))] : [];
  const access = selected?.stage === stage
    ? (selectedOption?.available ? `Reachable · Stage ${stage}` : selectedOption?.unavailableReason || 'This stop is not reachable.')
    : selected?.state === 'reached' ? `Completed · Stage ${selected.stage}`
      : selected ? `Preview only · Stage ${selected.stage}` : undefined;
  const description = settled ? receipt.description || receipt.detail || receipt.text
    : selected ? selectedOption?.description || selectedKind?.detail || 'A required stop on this mission route.'
      : `${reachable} reachable ${reachable === 1 ? 'choice' : 'choices'} at stage ${stage}. Select a node to see its activity and onward paths.`;
  const apply = () => {
    if (!settled && !selectedOption?.available) return;
    const result = settled ? onContinue() : onVisit(selectedOption.id);
    if (!result?.ok) setError(result?.reason || 'The route could not advance.');
  };
  return <section className="mission-travel-stop mts-guided" data-travel-leg={stop.leg} data-travel-phase={settled ? 'result' : 'choose'}
    data-travel-stage={stage} data-long-route="">
    <GuidedRowsRoute stages={graph} currentStage={stage} missionTitle={mission.title} rank={mission.rank}
      background={art.background} scene={art.scene} selectedId={selected?.id}
      onInspect={settled ? undefined : id => {setSelectedId(id);setError('');}}
      heading={settled ? receipt.title || receipt.label || selected?.label || 'Stop completed' : selected?.label || 'Choose your next stop'}
      description={description} status={settled ? `Stop outcome · Stage ${stage}` : access}
      onward={onward.length ? `Next: ${onward.join(' · ')}` : null}
      legendItems={TravelRouteLegendItems}
      action={<>{error && <p className="mts-error" role="alert">{error}</p>}
        {(settled || selected) && <button type="button" className="mts-guided-action" disabled={!settled && !selectedOption?.available} onClick={apply}>
          {settled ? 'Continue journey' : 'Visit stop'} <span aria-hidden="true">›</span>
        </button>}</>}
      menu={<div className="mts-guided-menu">
        {onOpenRewards && <button type="button" onClick={onOpenRewards}>Quests &amp; Rewards</button>}
        {onOpenBingoBook && <button type="button" onClick={onOpenBingoBook}>Bingo Book</button>}
        {onClose && <button type="button" onClick={onClose}>Pause</button>}
      </div>}
      notes={<TravelNotes mission={mission}/>}
      footer={<GuidedSquadStatus run={run} actors={guidedRouteActors(run)}/>}/>
  </section>;
}

export default function MissionTravelStop({ run, onChange, art, onClose, onOpenRewards, onOpenBingoBook }) {
  const stop = missionTravelStop(run);
  const stages = useMemo(() => withTravelArt(missionTravelItineraryStages(run) || [], stop?.options), [run]);
  if (!stop) return null;
  const commit = (result) => {
    if (result?.ok) onChange?.(result.run);
    return result;
  };
  const actions = {
    onVisit: optionId => commit(resolveMissionTravelStop(run, stop.id, optionId)),
    onContinue: () => commit(continueMissionTravel(run, stop.id))
  };
  if (stop.stage && numberedJourney(stages)) {
    return <GuidedTravelStop key={stop.id} {...{ run, stop, stages, onClose, onOpenRewards, onOpenBingoBook, ...actions }}/>;
  }
  return <TravelStopPanel key={stop.id} {...{ stop, stages, art, onClose, ...actions }} missionTitle={run.missions?.activeMission?.title}/>;
}
