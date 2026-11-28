import React, { useId, useRef, useState } from 'react';
import FieldPortrait from './FieldPortrait.jsx';
import MissionRankStamp from './MissionRankStamp.jsx';
import RouteMap, { WaypointIcon } from './RouteMap.jsx';
import { ROUTE_EVENTS, routeStatus } from './missionRoute.js';
import { currentCampaignDay } from './campaignCalendar.js';
import './FieldDispatchRoute.css';

const ARCHIVE = '/images/ui/seal-archive/';
const ATLAS = '/images/route-guided/';
const HERB_SCENE = '/images/route-silverleaf/stream.webp';
const CAT_SCENE = ATLAS + 'dawn-training-yard.webp';
const NUMBERS = ['Zero', 'One', 'Two', 'Three'];

const glyphs = {
  crest: 'M3 20h18M7 15 3 9m9 4V3m5 12 4-6',
  compass: 'M12 1.5v2m0 17v2m8.5-10.5h2m-21 0h2M16.2 7.7l-2.5 6-5.9 2.6 2.5-6z M12 3.3a8.7 8.7 0 1 1 0 17.4 8.7 8.7 0 0 1 0-17.4z',
  flag: 'M5 21V4c4-4 8 4 14 1v10c-6 3-10-4-14-1',
  map: 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zm6-2v16m6-14v16',
  chevron: 'm9 5 7 7-7 7',
  team: 'M9 11c-4 0-4-6 0-6s4 6 0 6zm-6 8v-3c0-4 12-4 12 0v3zm14-8c-2 0-2-5 0-5m1 7c3 0 3 2 3 5',
  close: 'm6 6 12 12M18 6 6 18',
};
function Glyph({ name, className = '' }) {
  return <svg viewBox="0 0 24 24" className={`glyph ${className}`} fill="none" stroke="currentColor"
    strokeWidth="1.57" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={glyphs[name]} /></svg>;
}
const cardLabel = event => event === 'midpoint' ? 'Clues & Capture Supplies'
  : event === 'herbFinale' ? 'Silverleaf harvest' : event === 'finale' ? 'Final search' : ROUTE_EVENTS[event]?.category;

function FieldNotes({ clues, isHerb }) {
  return <details className="field-notes">
    <summary>
      <WaypointIcon event={isHerb ? 'herbSurvey' : 'midpoint'} />
      <span>Field notes<small>{clues.length ? `${clues.length} verified ${clues.length === 1 ? 'clue' : 'clues'}` : 'No verified clues yet'}</small></span>
      <Glyph name="chevron" />
    </summary>
    <div className="field-notes-sheet">
      {clues.length ? <ul>{clues.map((clue, index) => <li key={index}>{clue.narrative || clue.text}</li>)}</ul>
        : <p>Your midpoint investigation will be recorded here.</p>}
    </div>
  </details>;
}

function SquadFooter({ actors, run }) {
  const format = value => Math.round(Number(value) || 0);
  return <footer className="squad-footer" aria-label="Squad Status" style={{ '--route-squad-size': Math.max(1, actors.length) }}>
    <div className="squad-title"><Glyph name="team" /><b>Squad Status</b></div>
    {actors.map((actor, index) => {
      const record = actor.id === 'player-jonin' ? run.jonin : run.squad.find(member => member.id === actor.id)?.development;
      const values = [
        ['HP', actor.hp, actor.maxHp, 'life'],
        ['Chakra', actor.chakra, actor.maxChakra, 'chakra'],
        ['Fatigue', Number(record?.fatigue || 0), 100, 'fatigue'],
      ];
      return <div key={actor.id} className={`member${index === 0 ? ' lead' : ''}`}>
        <span className="portrait"><FieldPortrait run={run} actorId={actor.id} name={actor.name} />
          <img className="portrait-ring" src={ARCHIVE + 'jade-ring.webp'} alt="" /></span>
        <div><b>{actor.name}{actor.hp <= 0 && ' · KO'}</b>
          <div className="vitals">{values.map(([label, value, max, type]) => {
            const fill = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
            return <div key={type} className={`vital ${type}`}>
              <span id={`field-route-${actor.id}-${type}`}>{label}</span>
              <i role="meter" aria-label={`${actor.name} ${label}`} aria-valuemin={0} aria-valuemax={max || 100}
                aria-valuenow={format(fill * (max || 100))}><b style={{ width: `${fill * 100}%` }} /></i>
              <strong>{format(value)}/{max}</strong>
            </div>;
          })}</div>
        </div>
      </div>;
    })}
  </footer>;
}

export default function FieldDispatchRoute({ run, route, actors, isHerb, clues, onPause, onWithdraw, onBingo, onEnter, error }) {
  const mission = run.missions.activeMission;
  const headingId = useId();
  const inspectId = useId();
  const dialogId = useId();
  const menu = useRef(null);
  const dialog = useRef(null);
  const [selection, setSelection] = useState(null);
  const [mapStage, setMapStage] = useState(null);
  const stages = Math.max(1, ...route.nodes.map(node => node.stage));
  const current = Math.min(stages, route.visited.length + 1);
  const reachable = route.nodes.filter(node => routeStatus(route, node) === 'Reachable' && ROUTE_EVENTS[node.event])
    .sort((a, b) => a.lane - b.lane);
  const inspected = reachable.find(node => node.id === selection);
  const event = inspected && ROUTE_EVENTS[inspected.event];
  const activeDay = currentCampaignDay(run);
  // Branching Herb and Cat contracts are both local one-day assignments.
  const expectedReturn = activeDay + 1;
  const missionTitle = isHerb ? 'Gather the Silverleaf' : 'Find the Stray Cat';
  const place = isHerb ? 'Silverleaf Stream' : 'Dawn Training Grounds';
  const scene = isHerb ? HERB_SCENE : CAT_SCENE;
  const background = ATLAS + (isHerb ? 'silverleaf-overlook.webp' : 'dawn-overlook.webp');
  const onward = inspected ? [...new Set(inspected.next.map(id => route.nodes.find(node => node.id === id))
    .filter(Boolean).map(node => cardLabel(node.event)).filter(Boolean))] : [];
  const closeMenu = action => {
    if (menu.current) menu.current.open = false;
    action?.();
  };
  function openMap(stage = current) {
    if (!dialog.current.open) dialog.current.showModal();
    setMapStage(stage);
  }

  return <section className="field-dispatch-route" aria-labelledby={headingId} style={{ '--field-scene': `url("${background}")`, '--stages': stages }}>
    <div className="scene-wash" aria-hidden="true" />
    {['nw','ne','sw','se'].map(corner => <span className={`edge ${corner}`} key={corner} aria-hidden="true" />)}
    <header className="scene-head">
      <div className="upper">
        <div className="brand"><Glyph name="crest" /> Village in the Dawn <i /> Day {activeDay}</div>
        <span className="concept dispatch-label">Field Dispatch Scroll</span>
        <details className="mission-menu" ref={menu}>
          <summary>Mission menu <b aria-hidden="true">···</b></summary>
          <div className="route-menu-actions">
            <button type="button" onClick={() => closeMenu(onPause)}>Pause</button>
            <button type="button" onClick={() => closeMenu(onWithdraw)}>Withdraw</button>
            {onBingo && <button type="button" onClick={() => closeMenu(onBingo)}>Bingo Book</button>}
          </div>
        </details>
      </div>
      <div className="title-line">
        <MissionRankStamp rank={mission.rank || 'D'} />
        <div><span className="kicker">{mission.title}</span><h1 id={headingId}>Choose your route</h1></div>
        <div className="mission-hint"><Glyph name="flag" /><div><b>{place}</b><small>Expected return Day {expectedReturn}</small></div></div>
      </div>
      <nav className="stage-bar" aria-label="Stage overview">
        <span>View stage</span><div className="stage-list">{Array.from({ length: stages }, (_, index) => index + 1).map(stage =>
          <button type="button" key={stage} aria-label={`View stage ${stage}`}
            aria-current={stage === current ? 'step' : undefined} data-visited={stage < current ? '' : undefined}
            onClick={() => openMap(stage)}>{stage}</button>)}</div>
        <button type="button" className="route-locate" onClick={() => openMap()}><Glyph name="compass" /> My route</button>
        <span className="stage-meter"><b>Stage {current} / {stages}</b><small>{route.visited.length} {route.visited.length === 1 ? 'stop' : 'stops'} completed</small></span>
      </nav>
    </header>
    <div className="workspace decision">
      <div className="decision-hero">
        <figure className="vista">
          <img src={scene} className="vista-art" alt="" />
          <figcaption><span className="kicker"><Glyph name="compass" /> Field view</span><b>{place}</b></figcaption>
        </figure>
        <section className="slate-objective" aria-label="Mission objective and stop inspection">
          <div className="objective-order" id={inspectId} aria-live="polite">
            {event ? <>
              <p className="retained-objective">Current objective · {missionTitle}</p>
              <span className="kicker">Inspect stop <i aria-hidden="true">◆</i> <strong className="route-rank">Stage {current}</strong></span>
              <h2>{event.title}</h2><p>{event.description}</p>
              {onward.length > 0 && <p className="onward-note"><b>Possible next stops</b> · {onward.join(' · ')}</p>}
            </> : <>
              <span className="kicker">Current objective <i aria-hidden="true">◆</i> <strong className="route-rank">{mission.rank || 'D'}-Rank</strong></span>
              <h2>{missionTitle}</h2><p>{mission.objective}</p>
            </>}
          </div>
          <div className="objective-ornament" aria-hidden="true" />
          <div className="slate-bottom">
            <FieldNotes clues={clues} isHerb={isHerb} />
            <button type="button" className="plain-plate route-open-map" onClick={() => openMap()}><Glyph name="map" /> Open route map</button>
            {inspected && <button type="button" className="view-activity" onClick={() => onEnter(inspected.id)}>View activity <Glyph name="chevron" /></button>}
          </div>
        </section>
      </div>
      <section className="decision-choices" aria-label="Reachable stops">
        <header>
          <div><span className="kicker">Stage {current} <i aria-hidden="true">◆</i> {NUMBERS[reachable.length] ?? reachable.length} reachable {reachable.length === 1 ? 'choice' : 'choices'}</span><h2>Choose your next stop</h2></div>
          <p>Inspect any stop to see its activity and possible onward paths.</p>
        </header>
        <div className="choice-grid" style={{ '--route-choices': Math.max(1, reachable.length) }}>
          {reachable.map(node => <button type="button" className="choice decision-choice" key={node.id}
            aria-label={`${cardLabel(node.event)} Reachable`} aria-controls={inspectId}
            aria-pressed={selection === node.id} onClick={() => setSelection(selection === node.id ? null : node.id)}>
            <span className="node-art"><WaypointIcon event={node.event} /></span>
            <span className="choice-copy"><b>{cardLabel(node.event)}</b><small>{selection === node.id ? 'Inspecting' : 'Reachable'}</small></span>
            <Glyph name="chevron" className="choice-arrow" />
          </button>)}
        </div>
      </section>
      {error && <p role="alert" className="field-dispatch-error">{error}</p>}
    </div>
    <SquadFooter actors={actors} run={run} />
    <dialog className="field-dispatch-map" ref={dialog} aria-labelledby={dialogId} onClose={() => setMapStage(null)}>
      <div className="field-dispatch-map-head"><h2 id={dialogId}>Route map</h2>
        <button type="button" onClick={() => dialog.current.close()}><Glyph name="close" /> Close route map</button></div>
      {mapStage != null && <section className="dv33 dv33-route-screen" data-route-style="guided"
        data-route-location={isHerb ? 'silverleaf' : 'dawn'} style={{ '--guided-scene': `url("${background}")` }}>
        <RouteMap route={route} isHerb={isHerb} rank={mission.rank} clues={clues} embedded
          initialStage={mapStage} initialStop={inspected?.id}
          onEnter={id => { if (onEnter(id)) dialog.current?.close(); }} />
        {error && <p role="alert">{error}</p>}
      </section>}
    </dialog>
  </section>;
}
