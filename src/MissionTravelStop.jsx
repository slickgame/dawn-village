import React, { useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import GuidedRowsRoute from './GuidedRowsRoute.jsx';
import { GuidedSquadStatus } from './FieldDispatchRoute.jsx';
import MissionPathMap from './MissionPathMap.jsx';
import MissionRoute from './MissionRoute.jsx';
import { missionResourceRows } from './missionPersistence.js';
import { missionGuidedArt } from './missionGuidedArt.js';
import { FIELD_ITEM_LIBRARY } from './fieldInventory.js';
import { routeWaypointArt } from './routeWaypointIcons.js';
import {
  presentUniversalRouteNode,
  routeActivityHeading,
  UNIVERSAL_ROUTE_ACTIVITIES,
  universalRouteActivity,
  universalRouteLegend,
} from './universalRouteActivities.js';
import {
  continueMissionTravel,
  missionTravelItineraryStages,
  missionTravelStop,
  resolveMissionTravelStop
} from './missionTravelItinerary.js';
import { commitTravelFieldActivity, travelFieldActivityView } from './travelFieldActivities.js';
import './mission-travel-stop.css';

export function withTravelArt(stages, options = []) {
  const byId = new Map(options.map(option => [option.id, option]));
  return stages.map(stage => ({
    ...stage,
    label: Number.isFinite(stage.stage) ? `Stage ${stage.stage}` : stage.label,
    nodes: stage.nodes.map(point => {
      const option = byId.get(point.choiceId);
      const legacyMilestone = point.id === 'mission:return' || point.id === 'travel:report'
        ? 'finale' : 'checkpoint';
      const kind = option?.kind || point.kind || point.choiceId || legacyMilestone;
      const presentation = presentUniversalRouteNode(point, kind);
      const legend = universalRouteActivity(kind)?.legendLabel;
      const statusLabel = legend && point.statusLabel?.includes(' · ')
        ? point.statusLabel.replace(/^[^·]+ · /, `${legend} · `) : point.statusLabel;
      return {
        ...presentation,
        statusLabel,
        art: presentation.art || option?.art || routeWaypointArt('checkpoint'),
        hint: point.hint || [presentation.label, statusLabel].filter(Boolean).join(' · '),
      };
    }),
  }));
}

export const TravelRouteLegendItems = ['hands','spar','relationship','supplies','rest','encounter'].map(universalRouteLegend);
const skirmishRouteLegend = ['hands','spar','relationship','supplies','rest','field-event','skirmish'].map(universalRouteLegend);
export const travelRouteLegendFor = mission => mission?.travelItinerary?.nodes?.some(point => point.kind === 'skirmish')
  ? skirmishRouteLegend
  : TravelRouteLegendItems;

export function guidedRouteActors(run) {
  const mission = run?.missions?.activeMission;
  const specialized = mission?.supply?.actors || mission?.relay?.actors;
  return (specialized || missionResourceRows(run)).map(actor => actor.id === 'player-jonin'
    ? {...actor, name: run.jonin?.name || actor.name} : actor);
}

function ActivityKey() {
  return <ul className="mts-activity-key" aria-label="Travel node types">
    {Object.entries(UNIVERSAL_ROUTE_ACTIVITIES).filter(([key]) => !['bypass','field-event','skirmish'].includes(key)).map(([key, {title, icon}]) => <li key={key}>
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

function TravelStopPanel({ stop, stages, missionTitle, art, onClose, onVisit }) {
  const [previewId, setPreviewId] = useState(null);
  const [error, setError] = useState('');
  const titleId = useId();
  const resultId = useId();
  const { options = [] } = stop;
  const currentStage = Number(stop.stage) || undefined;
  const selectedId = previewId;
  const selected = options.find(option => option.id === selectedId);
  const selection = stages.flatMap(stage => stage.nodes).find(node => node.id === stop.id + ':' + selectedId);
  const kind = selected?.kind;
  const optionType = universalRouteActivity(kind);
  const displayArt = optionType?.icon || selected?.art || routeWaypointArt('bypass');
  const readTitle = selected?.label || routeActivityHeading(kind) || 'Choose your next stop';
  const readDetail = selected?.description || 'Inspect an available activity on the map before deciding where your squad goes.';
  const leg = stop.leg === 'return' ? 'Return journey' : 'Outbound journey';

  const inspect = (_, node) => {
    if (!node.choiceId || !options.some(option => option.id === node.choiceId)) return;
    setPreviewId(node.choiceId);
    setError('');
  };

  const apply = () => {
    if (!selected?.available) return;
    const result = onVisit(selectedId);
    if (!result?.ok) setError(result?.reason || 'The route could not advance.');
  };

  return <section className="mission-travel-stop" data-travel-leg={stop.leg}
    data-travel-phase="choose" data-travel-stage={currentStage}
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
        label="Choose a travel activity" preferAvailable
        selectedId={selection?.id} onInspect={inspect}/>
      <div className="mts-side">
        <div className="mts-preview" aria-labelledby={resultId}>
          <div className="mts-read" aria-live="polite" aria-atomic="true">
            <img className="mts-stop-art" src={displayArt} width="128" height="128" alt="" />
            <div>
              <div className="mts-kicker">Activity preview</div>
              <h3 id={resultId}>{readTitle}</h3>
              {readDetail && <p>{readDetail}</p>}
            </div>
          </div>
          {selected?.unavailableReason && <p className="mts-blocked">{selected.unavailableReason}</p>}
          {error && <p className="mts-error" role="alert">{error}</p>}
          <button type="button" className="mts-action" disabled={!selected?.available} onClick={apply}>
            Visit stop <span aria-hidden="true">›</span>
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

function GuidedTravelStop({ run, stop, stages, onClose, onOpenRewards, onOpenBingoBook, onVisit }) {
  const mission = run.missions.activeMission;
  const [selectedId, setSelectedId] = useState(null);
  const [error, setError] = useState('');
  const { options } = stop;
  const stage = Number(stop.stage);
  const graph = useMemo(() => stages.map(row => ({...row, nodes:row.nodes.map(point => ({
    ...point, selectable: true
  }))})), [stages]);
  const pointById = useMemo(() => new Map(graph.flatMap(row => row.nodes.map(point => [point.id, point]))), [graph]);
  const selected = pointById.get(selectedId);
  const selectedOption = selected?.stage === stage ? options.find(option => option.id === selected.choiceId) : null;
  const reachable = options.filter(option => option.available).length;
  const kind = selectedOption?.kind || selected?.kind;
  const selectedKind = universalRouteActivity(kind);
  const art = missionGuidedArt(mission, stop.leg === 'return' ? 'return' : 'travel');
  const access = selected?.stage === stage
    ? (selectedOption?.available ? `Reachable · Stage ${stage}` : selectedOption?.unavailableReason || 'This stop is not reachable.')
    : selected?.state === 'reached' ? `Taken · Stage ${selected.stage}`
      : selected?.state === 'blocked' || selected?.state === 'not-taken' ? `Not taken · Stage ${selected.stage}`
        : selected ? `Preview only · Stage ${selected.stage}` : undefined;
  const description = selected ? selectedOption?.description || selectedKind?.detail || 'A required stop on this mission route.'
      : `${reachable} reachable ${reachable === 1 ? 'choice' : 'choices'} at stage ${stage}. Select a node to see its activity and onward paths.`;
  const apply = () => {
    if (!selectedOption?.available) return;
    const result = onVisit(selectedOption.id);
    if (!result?.ok) setError(result?.reason || 'The route could not advance.');
  };
  return <section className="mission-travel-stop mts-guided" data-travel-leg={stop.leg} data-travel-phase="choose"
    data-travel-stage={stage} data-long-route="">
    <GuidedRowsRoute stages={graph} currentStage={stage} missionTitle={mission.title} rank={mission.rank}
      background={art.background} scene={art.scene} selectedId={selected?.id}
      onInspect={id => {setSelectedId(id);setError('');}}
      heading={selected?.label || 'Choose your next stop'}
      description={description} status={access}
      legendItems={travelRouteLegendFor(mission)}
      action={<>{error && <p className="mts-error" role="alert">{error}</p>}
        {selected && <button type="button" className="mts-guided-action" disabled={!selectedOption?.available} onClick={apply}>
          Visit stop <span aria-hidden="true">›</span>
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

function TravelStopReceipt({ stop, mission, onClose, onContinue }) {
  const {receipt} = stop;
  const titleId = useId();
  const heading = useRef(null);
  const continuing = useRef(false);
  const [error, setError] = useState('');
  useLayoutEffect(() => { heading.current?.focus({preventScroll:true}); }, []);

  const art = missionGuidedArt(mission, stop.leg === 'return' ? 'return' : 'travel');
  const vista = art.scene || art.background;
  const icon = routeWaypointArt(receipt.kind) || routeWaypointArt('bypass');
  const title = routeActivityHeading(receipt.kind, receipt) || 'Stop completed';
  const detail = receipt.description || receipt.detail || receipt.text;
  const recovery = receipt.recovery;
  const changes = [
    recovery?.hp > 0 && [`+${recovery.hp}`, 'Squad HP'],
    recovery?.chakra > 0 && [`+${recovery.chakra}`, 'Squad chakra'],
    recovery?.fatigue > 0 && [`−${recovery.fatigue}`, 'Squad fatigue'],
    receipt.practice?.amount > 0 && [`+${receipt.practice.amount}`, 'Practice'],
    receipt.rations > 0 && [`×${receipt.rations}`, 'Field ration'],
    ...Object.entries(receipt.drop?.items || {}).filter(([,quantity]) => quantity > 0).map(([id,quantity]) =>
      [`×${quantity}`, FIELD_ITEM_LIBRARY[id]?.label || id.replaceAll('-', ' ')])
  ].filter(Boolean);
  const next = () => {
    if (continuing.current) return;
    continuing.current = true;
    const result = onContinue();
    if (!result?.ok) {
      continuing.current = false;
      setError(result?.reason || 'The route could not advance.');
    }
  };

  return <section className="mission-travel-stop mts-guided mts-receipt" data-travel-phase="result"
    data-travel-leg={stop.leg} data-travel-stage={stop.stage} aria-labelledby={titleId}>
    <header className="mts-receipt-header">
      <div><strong>{mission.title}</strong><span>{stop.stage ? `Stage ${stop.stage} of ${stop.totalStages || 12}` : stop.leg === 'return' ? 'Return journey' : 'Outbound journey'}</span></div>
      {onClose && <button type="button" onClick={onClose}>Pause</button>}
    </header>
    {vista?.src && <div className="mts-receipt-scene">
      <img src={vista.src} alt={vista.alt || ''} style={{objectPosition:vista.position || 'center'}} onError={event => {
        if (vista.fallbackSrc && event.currentTarget.getAttribute('src') !== vista.fallbackSrc) event.currentTarget.src = vista.fallbackSrc;
      }} />
    </div>}
    <div className="mts-receipt-details">
      <img className="mts-receipt-icon" src={icon} width="80" height="80" alt="" />
      <div>
        <div className="mts-receipt-kicker">Stop outcome</div>
        <h2 id={titleId} tabIndex={-1} ref={heading}>{title}</h2>
        {detail && <p>{detail}</p>}
        {changes.length > 0 && <dl className="mts-receipt-changes" aria-label="Changes from this stop">
          {changes.map(([value,label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>}
      </div>
    </div>
    <footer className="mts-receipt-footer">
      {error && <p className="mts-error" role="alert">{error}</p>}
      <button type="button" className="mts-guided-action" onClick={next}>Continue journey <span aria-hidden="true">›</span></button>
    </footer>
  </section>;
}

function TravelStopSelection({ run, stop, art, onClose, onOpenRewards, onOpenBingoBook, onVisit }) {
  const stages = useMemo(() => withTravelArt(missionTravelItineraryStages(run) || [], stop.options), [run, stop]);
  if (stop.stage && numberedJourney(stages)) {
    return <GuidedTravelStop key={stop.id} {...{ run, stop, stages, onClose, onOpenRewards, onOpenBingoBook, onVisit }}/>;
  }
  return <TravelStopPanel key={stop.id} {...{ stop, stages, art, onClose, onVisit }} missionTitle={run.missions?.activeMission?.title}/>;
}

export default function MissionTravelStop({ run, onChange, art, onClose, onOpenRewards, onOpenBingoBook }) {
  const commit = (result) => {
    if (result?.ok) onChange?.(result.run);
    return result;
  };
  const projected = travelFieldActivityView(run);
  if (projected) {
    const activity = run.missions.activeMission.travelItinerary.fieldActivity;
    return <div className="travel-activity-window" data-travel-phase="activity" data-travel-stage={activity.stage}
      data-travel-activity-state={activity.outcome ? 'result' : 'choose'}>
      <MissionRoute key={activity.id} run={projected} travelActivity onClose={onClose}
        onOpenBingoBook={onOpenBingoBook} onChange={next => commit(commitTravelFieldActivity(run, next))}/>
    </div>;
  }
  const stop = missionTravelStop(run);
  if (!stop) return null;
  if (stop.receipt) return <TravelStopReceipt key={stop.id} stop={stop} mission={run.missions.activeMission}
    onClose={onClose} onContinue={() => commit(continueMissionTravel(run, stop.id))}/>;
  return <TravelStopSelection {...{ run, stop, art, onClose, onOpenRewards, onOpenBingoBook }}
    onVisit={optionId => commit(resolveMissionTravelStop(run, stop.id, optionId))}/>;
}
