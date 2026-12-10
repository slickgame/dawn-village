import React,{useLayoutEffect,useMemo,useRef,useState} from 'react';
import MissionPathMap from './MissionPathMap.jsx';
import {ROUTE_EVENTS,routeStatus} from './missionRoute.js';
import { ROUTE_WAYPOINT_ICONS } from './routeWaypointIcons.js';

export function RouteIcon({event}){
 const type=event==='control'?'element':['herbSupplies','supplies','chest'].includes(event)?'loot':['relationship'].includes(event)?'talk':['rest'].includes(event)?'rest':['finale','herbFinale'].includes(event)?'flag':['midpoint','herbSurvey'].includes(event)?'search':event;
 return <svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">{type==='throwing'?<><circle cx="29" cy="34" r="23" fill="#d7b771"/><circle cx="29" cy="34" r="14"/><circle cx="29" cy="34" r="5" fill="#10263a"/><path d="m29 34 24-24m-9-1h11v11"/></>:type==='aid'?<><path fill="#efd8a4" d="M8 18h48v36H8z"/><path d="M22 18V9h20v9"/><path fill="#10263a" d="M28 25h8v7h7v8h-7v7h-8v-7h-7v-8h7z"/></>:type==='key'?<><circle cx="20" cy="20" r="12" fill="#d9b56c"/><path d="m29 29 25 25m-13-13 8-8m0 16 8-8"/></>:type==='loot'?<><path fill="#b98a39" d="M10 26h44v27H10z"/><path fill="#e8bb63" d="M10 26l6-14h33l5 14z"/><path d="M9 32h46M20 13v13m24-13v13"/><path fill="#10263a" d="M27 29h10v12H27z"/></>:type==='talk'?<><path fill="#f5dfac" d="M5 13h35v25H21l-10 9v-9H5z"/><path d="M43 26h15v23h-7l-8 8v-8H30v-6M14 25h1m8 0h1m8 0h1"/></>:type==='rest'?<><path fill="#f5dfac" d="M12 29h32v8c0 13-32 13-32 0z"/><path d="M44 29h8c9 0 5 14-9 13M8 51h40M26 23c-10-9 13-10 4-20"/></>:type==='flag'?<><path d="M17 57V8l32 3-8 12 8 12-32-3"/><path fill="#deb66b" d="M20 11l24 2-7 10 7 9-24-3z"/></>:type==='search'?<><circle cx="27" cy="26" r="16"/><path d="m39 39 16 16M19 25l6 6 12-13"/></>:type==='element'?<><path fill="#78bde1" d="M32 5C29 19 12 28 12 41a20 20 0 0 0 40 0C52 28 35 19 32 5Z"/><path d="M21 40c0 6 4 10 10 10"/></>:type==='spar'?<><path fill="#efd8a4" d="m10 8 32 31-7 7L5 15zm44 0L23 39l7 7 29-31Z"/><path d="m27 39 13 13M24 45l-9 12m24-18L25 52m17-7 9 12"/></>:type==='teach'?<><path fill="#d7b771" d="M6 14q15-5 26 4 12-9 26-4v36q-15-5-26 4-11-9-26-4z"/><path d="M32 18v36M13 25l11 3m-11 7 11 3m16-10 10-3m-10 13 10-3"/></>:<><path fill="#ead4a8" d="m30 7-2 22-9 10-7 5 8 13 12-13V7zm4 0 2 22 9 10 7 5-8 13-12-13V7"/><path d="m28 30-7 12m15-12 7 12"/></>}</svg>;
}
const art=event=>['herbSurvey','herbFinale'].includes(event)?'/images/missions/herb_clearing_v28.png':['hands','spar','teach','throwing'].includes(event)?'/images/backgrounds/training_courtyard_v10.png':['element','control'].includes(event)?'/images/backgrounds/battlefield_riverland_v7.png':'/images/missions/cat_market_v18.png';

const GUIDED_ART = '/images/route-guided/';
const SILVERLEAF_SCENE = '/images/route-silverleaf/stream.webp';
const FIRST_AID_SCENE = '/images/field-first-aid/trailside-station.webp';
const SILVERLEAF_SURVEY_SCENE = '/images/silverleaf-survey/silverleaf-bank.webp';
const SILVERLEAF_HARVEST_SCENE = '/images/silverleaf-harvest/silverleaf-bend.webp';
const TRAINING_YARD = GUIDED_ART + 'dawn-training-yard.webp';
const CAT_TRAINING = new Set(['control', 'element', 'hands', 'spar', 'teach', 'throwing']);
const waypointLabel = event => event === 'midpoint' ? 'Clues & Capture Supplies' : ROUTE_EVENTS[event].category;
export function WaypointIcon({ event }) {
  const [missingIcon, setMissingIcon] = useState(null);
  const icon = ROUTE_WAYPOINT_ICONS[event];
  if (!icon || icon === missingIcon) return <RouteIcon event={event} />;
  return (
    <img
      className="dv33-waypoint-art"
      src={`/images/field-dispatch/nodes/${icon}.webp`}
      alt=""
      draggable={false}
      data-route-icon={event}
      onError={() => setMissingIcon(icon)}
    />
  );
}

export default function RouteMap({ route, isHerb, rank, clues, onPause, onWithdraw, onBingo, onEnter, initialStage, initialStop, embedded = false }) {
  const scroll = useRef(null);
  const [selected, setSelected] = useState(initialStop ?? null);
  const [visible, setVisible] = useState([]);
  const total = Math.max(1, ...route.nodes.map(node => node.stage));
  const current = Math.min(total, route.visited.length + 1);
  const pathStages = useMemo(() => Array.from({length:total}, (_, index) => {
    const stage = index + 1;
    return {
      id: stage,
      label: stage === current ? 'Stage '+stage+' · Choose your next stop' : 'Stage '+stage,
      nodes: route.nodes.filter(node => node.stage === stage).sort((a,b) => a.lane-b.lane).map(node => {
        const status = routeStatus(route,node);
        const artName = ROUTE_WAYPOINT_ICONS[node.event];
        return {
          id:node.id,
          label:waypointLabel(node.event),
          state:({'Reachable':'available','You are here':'current','Completed':'reached','Not taken':'blocked','Unreachable':'blocked'})[status] || 'ahead',
          next:node.next,
          statusLabel:status,
          art:artName ? '/images/field-dispatch/nodes/'+artName+'.webp' : undefined,
          lane:[6,12].includes(stage) ? 1 : node.lane,
        };
      }),
    };
  }), [route, total, current]);
  const inspected = route.nodes.find(node => node.id === selected);
  const reachable = route.nodes.filter(node => routeStatus(route, node) === 'Reachable');
  const inspectedEvent = inspected && ROUTE_EVENTS[inspected.event];
  const inspectedStatus = inspected && routeStatus(route, inspected);
  const canEnter = inspectedStatus === 'Reachable';
  const onwardIds = new Set(canEnter ? inspected.next : []);
  const onward = [...new Set(route.nodes.filter(node => onwardIds.has(node.id)).map(node => waypointLabel(node.event)))];
  const isCatTraining = !isHerb && (!inspected || CAT_TRAINING.has(inspected.event));
  const scene = inspected?.event === 'aid' ? FIRST_AID_SCENE
    : inspected?.event === 'herbSurvey' ? SILVERLEAF_SURVEY_SCENE
    : inspected?.event === 'herbFinale' ? SILVERLEAF_HARVEST_SCENE
    : isHerb ? SILVERLEAF_SCENE : isCatTraining ? TRAINING_YARD : art(inspected.event);
  const sceneFallback = isHerb ? art('herbSurvey') : '/images/missions/cat_market_v18.png';

  function view(stage, behavior = 'smooth') {
    const viewport = scroll.current;
    const row = viewport?.querySelector('[data-path-map-stage="'+stage+'"]');
    if (!row || !viewport) return;
    const goal = row.getBoundingClientRect().bottom - viewport.getBoundingClientRect().bottom + viewport.scrollTop;
    viewport.scrollTo({ top: goal, behavior });
  }

  function visibleRows() {
    const viewport = scroll.current;
    if (!viewport) return;
    const screen = viewport.getBoundingClientRect();
    setVisible(Array.from(viewport.querySelectorAll('[data-path-map-stage]')).flatMap(row => {
      const box = row.getBoundingClientRect();
      const overlap = Math.min(screen.bottom, box.bottom) - Math.max(screen.top, box.top);
      return overlap > box.height / 2 ? [Number(row.dataset.pathMapStage)] : [];
    }));
  }

  useLayoutEffect(() => {
    view(initialStage ?? current, 'instant');
    visibleRows();
    if (!scroll.current || typeof ResizeObserver==='undefined') return;
    const observer=new ResizeObserver(visibleRows);
    observer.observe(scroll.current);
    return () => observer.disconnect();
  }, [initialStage,current,pathStages]);

  return (
    <div className="dv33-map-layout">
      <div className="dv33-map-column">
        <div className="dv33-route-toolbar">
          {embedded ? <h3 className="dv33-route-plaque">Browse stages</h3> : <h1 className="dv33-route-plaque">Choose your route</h1>}
          <nav className="dv33-overview" aria-label="Stage overview">
          {Array.from({ length: total }, (_, index) => index + 1).map(stage => (
            <button
              key={stage}
              className={visible.includes(stage) ? 'in-view' : ''}
              data-resolved={stage < current ? 'true' : undefined}
              aria-label={`View stage ${stage}`}
              aria-current={current === stage ? 'step' : undefined}
              onClick={() => view(stage)}
            >{stage}</button>
          ))}
            <button className="dv33-locate" onClick={() => view(current)}><span aria-hidden="true">⇈</span> My route</button>
          </nav>
          {!embedded && <details className="dv33-route-actions">
            <summary aria-label="Mission menu">⋯</summary>
            <div>
              <button type="button" onClick={onPause}>Pause</button>
              <button type="button" onClick={onWithdraw}>Withdraw</button>
              {onBingo && <button type="button" onClick={onBingo}>Bingo Book</button>}
            </div>
          </details>}
        </div>
        <div ref={scroll} onScroll={visibleRows} className="dv33-map-scroll field-dispatch-shared-path">
          <div className="dv33-map">
            <MissionPathMap stages={pathStages} selectedId={selected} onInspect={setSelected}
              orientation="vertical" compact={false} label="Mission route" />
          </div>
        </div>
      </div>
      <aside className="dv33-route-details">
        <div className="dv33-mission-title">
          <h2>{isHerb ? 'Gather the Silverleaf' : 'Find the Stray Cat'}</h2>
          <small>{rank || 'D'}-Rank</small>
        </div>
        <div className="dv33-detail-art-frame">
          <img
            className="dv33-detail-art"
            src={scene}
            alt=""
            onError={event => {
              const image = event.currentTarget;
              if (!image.src.endsWith(sceneFallback)) image.src = sceneFallback;
            }}
          />
        </div>
        <h3>{inspectedEvent?.title || 'Choose your next stop'}</h3>
        <p>{inspectedEvent?.description || `${reachable.length} reachable choices at stage ${current}. Select a node to see its activity and onward paths.`}</p>
        {inspected && (
          <>
            <p className="dv33-detail-status">{inspectedStatus} · Stage {inspected.stage}</p>
            <button className="dv33-primary" disabled={!canEnter} onClick={() => onEnter(inspected.id)}>View activity</button>
            {canEnter && <small className="dv33-onward"><strong>Next:</strong> {onward.join(' · ') || 'Final encounter'}</small>}
          </>
        )}
        <details className="dv33-notebook">
          <summary>
            <WaypointIcon event={isHerb ? 'herbSurvey' : 'midpoint'} />
            {isHerb ? 'Field notes' : 'Clues & Supplies'}
            {!!clues.length && <span className="dv33-notebook-count">{clues.length}</span>}
          </summary>
          {clues.length
            ? clues.map((clue, index) => <p key={index}>{clue.narrative || clue.text}</p>)
            : <p>Your midpoint investigation will be recorded here.</p>}
        </details>
        <div className="dv33-legend">
          <div className="dv33-legend-states">
            <h4>Route Legend</h4>
            <span><i className="gold selected" />Selected stop</span>
            <span><i className="gold" />Reachable stop</span>
            <span><i className="green" />Completed path</span>
            <span><i className="gold" />Highlighted path</span>
            <span><i />Future path</span>
          </div>
          <div className="dv33-legend-events" aria-label="Activity icons">
            {[
              ['hands', 'Training'],
              ['chest', 'Loot'],
              ['relationship', 'Relationships'],
              ['rest', 'Recovery'],
              ['spar', 'Challenge'],
            ].map(([event, label]) => (
              <span key={event}><WaypointIcon event={event} />{label}</span>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
