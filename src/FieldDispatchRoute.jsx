import React, { useMemo, useRef, useState } from 'react';
import PreparationPortrait from './PreparationPortrait.jsx';
import GuidedRowsRoute from './GuidedRowsRoute.jsx';
import { WaypointIcon } from './RouteMap.jsx';
import { ROUTE_EVENTS, routeActivityFallback, routeStatus } from './missionRoute.js';
import { getRouteStopGameplay } from './routeStopGameplay.js';
import { presentUniversalRouteNode, universalRouteActivity, universalRouteLegend } from './universalRouteActivities.js';
import './FieldDispatchRoute.css';

const GUIDED_ART = '/images/route-guided/';
const CAT_SCENE = GUIDED_ART + 'dawn-training-yard.webp';
const CAT_MARKET = '/images/missions/cat_market_v18.png';
const HERB_SCENE = '/images/route-silverleaf/stream.webp';
const CAT_TRAINING = new Set(['control', 'element', 'hands', 'spar', 'teach', 'throwing']);
const SCENE_BY_EVENT = {
  aid: '/images/field-first-aid/trailside-station.webp',
  midpoint: '/images/missions/market-watch/market-interview-anime.webp',
  herbSurvey: '/images/silverleaf-survey/silverleaf-bank.webp',
  herbFinale: '/images/silverleaf-harvest/silverleaf-bend.webp',
};
const STATE_FROM_STATUS = {
  Reachable: 'available',
  'You are here': 'current',
  Completed: 'reached',
  'Not taken': 'blocked',
  Unreachable: 'blocked',
  Future: 'ahead',
};
const waypointLegend = isHerb => [
  { label: 'Training', icon: <WaypointIcon event="hands" /> },
  { label: 'Loot', icon: <WaypointIcon event="chest" /> },
  universalRouteLegend(isHerb ? 'herbSupplies' : 'supplies'),
  { label: 'Relationships', icon: <WaypointIcon event="relationship" /> },
  universalRouteLegend('rest'),
  { label: 'Challenge', icon: <WaypointIcon event="spar" /> },
];

function waypointLabel(event) {
  if (event === 'midpoint') return 'Clues & Capture Supplies';
  return universalRouteActivity(event)?.title || ROUTE_EVENTS[event]?.category || 'Field activity';
}

function FieldNotes({ clues, isHerb, objective }) {
  return <details className="guided-field-notes">
    <summary><WaypointIcon event={isHerb ? 'herbSurvey' : 'midpoint'} />
      <span>{isHerb ? 'Field notes' : 'Clues & Supplies'}</span>
      {!!clues.length && <small aria-label={clues.length + ' verified clues'}>{clues.length}</small>}
    </summary>
    <div className="guided-field-sheet">
      {objective && <p>{objective}</p>}
      {clues.length
        ? <ul>{clues.map((clue, index) => <li key={index}>{clue?.narrative || clue?.text || (typeof clue === 'string' ? clue : '')}</li>)}</ul>
        : <p>Your midpoint investigation will be recorded here.</p>}
    </div>
  </details>;
}

function StopGameplay({ rows }) {
  if (!rows.length) return null;
  return <details className="guided-field-notes guided-gameplay-notes">
    <summary><span>Gameplay details</span></summary>
    <dl className="guided-field-sheet">
      {rows.map(({ label, value }, index) => <div key={index + ':' + label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>
  </details>;
}

const gaugeValue = value => Math.round(Number(value) || 0);

export function GuidedSquadStatus({ actors = [], run }) {
  if (!actors.length) return null;
  return <footer className="guided-squad-status" aria-label="Squad Status" style={{ '--guided-squad-size': actors.length }}>
    <b className="guided-squad-title">Squad Status</b>
    {actors.map(actor => {
      const record = actor.id === 'player-jonin' ? run?.jonin : run?.squad?.find(member => member.id === actor.id)?.development;
      const values = [
        ['HP', actor.hp, actor.maxHp, 'life'],
        ['Chakra', actor.chakra, actor.maxChakra, 'chakra'],
        ['Fatigue', actor.fatigue ?? record?.fatigue ?? 0, 100, 'fatigue'],
      ];
      return <div key={actor.id} className="guided-squad-member">
        <PreparationPortrait run={run} actorId={actor.id} name={actor.name} />
        <div>
          <b>{actor.name}{actor.hp <= 0 && ' · KO'}</b>
          {values.map(([label, value, max, type]) => {
            const limit = Math.max(1, gaugeValue(max));
            return <div key={type} className={'guided-vital ' + type}>
              <span>{label}</span>
              <meter aria-label={actor.name + ' ' + label} min={0} max={limit} value={Math.min(limit, Math.max(0, gaugeValue(value)))} />
              <small>{gaugeValue(value)}/{gaugeValue(max)}</small>
            </div>;
          })}
        </div>
      </div>;
    })}
  </footer>;
}

function MissionMenu({ onPause, onWithdraw, onBingo }) {
  const menu = useRef(null);
  function choose(action) {
    if (menu.current) menu.current.open = false;
    action?.();
  }
  return <details ref={menu} className="guided-field-menu">
    <summary>Mission menu <span aria-hidden="true">⋯</span></summary>
    <div>
      {onPause && <button type="button" onClick={() => choose(onPause)}>Pause</button>}
      {onWithdraw && <button type="button" onClick={() => choose(onWithdraw)}>Withdraw</button>}
      {onBingo && <button type="button" onClick={() => choose(onBingo)}>Bingo Book</button>}
    </div>
  </details>;
}

export default function FieldDispatchRoute({ run, route, actors, isHerb, clues = [], onPause, onWithdraw, onBingo, onEnter, error }) {
  const mission = run.missions.activeMission;
  const [selection, setSelection] = useState(null);
  const total = Math.max(1, ...route.nodes.map(node => node.stage));
  const current = Math.min(total, route.visited.length + 1);
  const reachableNodes = useMemo(() => route.nodes.filter(node => routeStatus(route,node) === 'Reachable'),[route]);
  const fallbacks = useMemo(() => new Map(reachableNodes.map(node => [node.id,routeActivityFallback(run,node)])),[run,reachableNodes]);
  const reachable = reachableNodes.filter(node => !fallbacks.get(node.id)).length;
  const stages = useMemo(() => Array.from({ length: total }, (_, index) => {
    const stage = index + 1;
    const nodes = route.nodes.filter(node => node.stage === stage).sort((a, b) => a.lane - b.lane);
    return {
      id: stage,
      stage,
      label: 'Stage ' + stage,
      nodes: nodes.map(node => {
        const fallback = fallbacks.get(node.id);
        const statusLabel = fallback ? 'Unavailable' : routeStatus(route, node);
        return presentUniversalRouteNode({
          id: node.id,
          event: node.event,
          label: waypointLabel(node.event),
          lane: nodes.length === 1 ? 1 : node.lane,
          next: node.next,
          statusLabel,
          state: fallback ? 'blocked' : STATE_FROM_STATUS[statusLabel] || 'ahead',
          ...(fallback ? {hint:fallback.reason} : {}),
        }, node.event, { native: true });
      }),
    };
  }), [route, total, fallbacks]);
  const inspected = route.nodes.find(node => node.id === selection);
  const status = inspected && routeStatus(route, inspected);
  const connected = status === 'Reachable';
  const event = inspected && ROUTE_EVENTS[inspected.event];
  const fallback = fallbacks.get(inspected?.id);
  const passThrough = fallback?.event === 'direct';
  // Declining an activity is not an activity node. Only offer a no-gain
  // continuation (or the native recovery alternative) if the chosen lane
  // left no usable activity. A disconnected node never becomes selectable.
  const canEnter = connected && (!fallback || reachable === 0);
  const gameplay = canEnter ? getRouteStopGameplay(run, inspected, fallback) : [];
  const missionTitle = isHerb ? 'Gather the Silverleaf' : 'Find the Stray Cat';
  const defaultScene = isHerb ? HERB_SCENE : CAT_SCENE;
  const scene = inspected && (SCENE_BY_EVENT[inspected.event] ||
    (!isHerb && !CAT_TRAINING.has(inspected.event) && CAT_MARKET)) || defaultScene;

  return <div className="field-dispatch-route" data-native-guided-route={isHerb ? 'silverleaf' : 'cat'}>
    <GuidedRowsRoute
      stages={stages}
      currentStage={current}
      missionTitle={missionTitle}
      rank={mission.rank || 'D'}
      background={{ src: GUIDED_ART + (isHerb ? 'silverleaf-overlook.webp' : 'dawn-overlook.webp') }}
      scene={{ src: scene, fallbackSrc: defaultScene, alt: '' }}
      selectedId={selection}
      onInspect={id => setSelection(id)}
      heading={universalRouteActivity(inspected?.event)?.title || event?.title || 'Choose your next stop'}
      description={fallback ? fallback.reason + (canEnter
        ? passThrough ? ' This is a connected stop and you can continue without gains.' : ' This is a connected stop and you can choose Recovery instead.'
        : ' Choose another available stop.')
        : event?.description || (reachable ? reachable + ' available ' + (reachable === 1 ? 'stop' : 'stops') + ' at Stage ' + current + '. Inspect a node to see its activity and onward paths.'
          : 'No activities are available on this row. Inspect a connected stop to see how you can continue.')}
      status={inspected ? (fallback ? 'Unavailable' : status) + ' · Stage ' + inspected.stage : null}
      action={inspected && <button type="button" disabled={!canEnter} onClick={() => canEnter && onEnter(inspected.id)}>
        {canEnter && fallback ? passThrough ? 'Continue without activity' : 'Use as Recovery' : 'View activity'}
      </button>}
      menu={<MissionMenu onPause={onPause} onWithdraw={onWithdraw} onBingo={onBingo} />}
      notes={<>
        {error && <p role="alert" className="guided-field-error">{error}</p>}
        <StopGameplay key={inspected?.id || 'none'} rows={gameplay} />
        <FieldNotes clues={clues} isHerb={isHerb} objective={mission.objective} />
      </>}
      footer={<GuidedSquadStatus actors={actors} run={run} />}
      renderIcon={node => <WaypointIcon event={node.event} />}
      legendItems={waypointLegend(isHerb)}
    />
  </div>;
}
