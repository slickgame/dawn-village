import React, { useMemo, useState } from 'react';
import {Crest,SquadCondition,missionScene} from './missionPresentation.jsx';
import DangerousEncounter from './DangerousEncounter.jsx';
import RoutineEncounter from './RoutineEncounter.jsx';
import MissionReport from './MissionReport.jsx';
import MissionTravelArchive from './MissionTravelArchive.jsx';
import GuidedRowsRoute from './GuidedRowsRoute.jsx';
import { GuidedSquadStatus } from './FieldDispatchRoute.jsx';
import { guidedRouteActors, TravelRouteLegendItems, withTravelArt } from './MissionTravelStop.jsx';
import { MissionRouteChoices, MissionRouteOverview } from './MissionRouteMap.jsx';
import {
  currentFieldNode,
  fieldChoicesForCurrentNode,
  resolveFieldChoice
} from './fieldMissionM41b.js';
import { checkForDangerousEncounter } from './missionEncounter.js';
import { checkForRoutineEncounter, routineEncounterSummary } from './routineEncounter.js';
import { missionResourceRows } from './missionPersistence.js';
import { objectiveSummary } from './missionObjectives.js';
import { REED_CROSSING_ARCHETYPE, ROADBLOCK_ESCAPE_ARCHETYPE } from './missionGeneration.js';
import { FIELD_ITEM_LIBRARY } from './fieldInventory.js';
import { roadblockFieldArt } from './roadblockFieldPresentation.js';
import { reedRouteArt, REED_ROUTE_TERRAIN } from './reedRoutePresentation.js';
import { missionGuidedArt } from './missionGuidedArt.js';
import { missionTravelItineraryStages } from './missionTravelItinerary.js';
import { ROUTE_MIDPOINT, ROUTE_STAGES } from './missionRouteTopology.js';
import PreparationPortrait from './PreparationPortrait.jsx';
import './reed-survey.css';
import './roadblock-field-route.css';
import './guided-native-checkpoints.css';

const mapStatusLabel = {
  surveyed: 'Verified crossing map',
  detour: 'Temporary detour marked'
};

function MissionResources({ run }) {
  const mission = run?.missions?.activeMission;
  const rows = missionResourceRows(run);
  const routine = routineEncounterSummary(mission);
  const inventory = mission?.resources?.inventory || {};
  const itemText = Object.entries(inventory)
    .filter(([, amount]) => Number(amount) > 0)
    .map(([id, amount]) => `${id.replaceAll('-', ' ')} ×${amount}`)
    .join(' · ');
  if (!rows.length) return null;
  return (
    <section className="m40d-resource-panel">
      <div className="m40d-section-title"><div><p className="m40d-eyebrow">Mission Resources</p><h3>Current squad condition</h3></div><span>{mission.resources?.encountersCompleted || 0} combat encounter{Number(mission.resources?.encountersCompleted || 0) === 1 ? '' : 's'} completed</span></div>
      <div className="m40d-resource-grid">
        {rows.map(row => <div className="m40d-resource-card" key={row.id}>
          <b>{row.name}</b>
          <span>HP {row.hpPercent}% · Chakra {row.chakraPercent}%</span>
          <small>{Object.entries(row.supplies || {}).map(([kind, amount]) => `${kind} ${amount}`).join(' · ') || 'No projectile stock'}</small>
        </div>)}
      </div>
      <p className="m40d-inventory-line"><b>Shared items:</b> {itemText || 'No remaining field items.'}</p>
      {(routine.victories > 0 || routine.avoided > 0) && <p className="m41a-routine-line"><b>Routine contacts:</b> {routine.victories} cleared · {routine.avoided} avoided</p>}
      <small>HP, Chakra, projectile stock, and shared combat items carry between encounters until the squad returns to Dawn. Field techniques use the same mission Chakra pool.</small>
    </section>
  );
}

function ObjectiveTracker({ mission }) {
  const summary = objectiveSummary(mission);
  if (!summary) return null;
  const hooks = mission.relationshipHooks || [];
  const latestHook = hooks[hooks.length - 1] || null;
  return (
    <section className={`m41b-objective-panel ${summary.result.toLowerCase()}`}>
      <div className="m41b-objective-head"><div><p className="m41b-eyebrow">Mission Objective</p><h3>{summary.title}</h3></div><span>{summary.resolved ? summary.result : 'In Progress'}</span></div>
      <div className="m41b-objective-metrics">
        <div><small>{summary.primaryLabel}</small><b>{summary.resolved ? summary.primaryValue : 'Pending'}</b></div>
        <div><small>{summary.secondaryLabel}</small><b>{summary.resolved ? summary.secondaryValue : 'Pending'}</b></div>
        <div><small>Objective quality</small><b>{summary.resolved ? `${summary.quality}%` : '—'}</b></div>
      </div>
      {summary.choiceLabel && <p><b>{summary.choiceLabel}</b> · {summary.narrative}</p>}
      {latestHook && <div className="m41b-relationship-hook"><small>Relationship memory recorded for M4.2</small><b>{latestHook.fromName} → {latestHook.towardName}</b><span>{latestHook.note}</span></div>}
    </section>
  );
}

const fieldPropsArt = '/images/mission-debrief/cel-icons/';

function FieldProp({ name }) {
  return <img className="rfr-prop" src={fieldPropsArt + name + '.webp'} alt="" />;
}

function FieldVigor({ row }) {
  return <span className="rfr-vitals">
    {[['HP',row.hpPercent],['Chakra',row.chakraPercent]].map(([label,value]) => <span key={label}
      className={label==='HP' ? 'rfr-vital rfr-hp' : 'rfr-vital rfr-chakra'}>
      <span>{label}</span>
      <meter aria-label={row.name+' '+label} min="0" max="100" value={Math.max(0,Math.min(100,value))}/>
      <span>{value}%</span>
    </span>)}
  </span>;
}

function IllustratedRouteSquad({ run, mission }) {
  const rows = missionResourceRows(run).map(row => row.id === 'player-jonin'
    ? { ...row, name: run.jonin?.name || row.name }
    : row);
  const items = Object.entries(mission.resources?.inventory || {}).filter(([,count]) => count > 0);
  return <section className="rfr-panel rfr-squad" aria-label="Squad condition">
    <h2><FieldProp name="people"/>Squad <span>{rows.length} on route</span></h2>
    {rows.length > 0 && <ul className="rfr-team">
      {rows.map(row => <li key={row.id}>
        <PreparationPortrait run={run} actorId={row.id} name={row.name} />
        <div><b>{row.name}</b><FieldVigor row={row}/></div>
      </li>)}
    </ul>}
    <details className="rfr-inventory">
      <summary><FieldProp name="pouch"/>Shared supplies</summary>
      {items.length > 0 ? <ul>{items.map(([id,count]) => <li key={id}>
        <span>{FIELD_ITEM_LIBRARY[id]?.label || id.replaceAll('-',' ')}</span><b>×{count}</b>
      </li>)}</ul> : <p>No shared supplies remain.</p>}
    </details>
  </section>;
}

function ReedTerrainGuide() {
  return <section className="rfr-panel rfr-terrain" aria-label="Reed Crossing terrain guide">
    <h2><FieldProp name="map"/>Read the river</h2>
    <ul className="rfr-terrain-list">{REED_ROUTE_TERRAIN.map(({id,label,tag,cue}) => <li key={id} data-terrain={id}>
      <span className="rfr-terrain-swatch" aria-hidden="true"/>
      <div><b>{label}</b><small>{cue}</small></div><span className="rfr-terrain-tag">{tag}</span>
    </li>)}</ul>
  </section>;
}

function GuidedCheckpointNotes({ mission, reed, onOpenRewards, onOpenBingoBook }) {
  const state = mission.fieldState;
  const extraction = mission.objectiveState?.extraction;
  const mapStatus = reed && mapStatusLabel[mission.objectiveState?.mapStatus];
  const inventory = Object.entries(mission.resources?.inventory || {}).filter(([, count]) => count > 0);
  return <div className="guided-native-notes">
    <details>
      <summary><FieldProp name="report"/> Mission Objective</summary>
      <div className="guided-native-note-sheet">
        <p>{extraction ? 'The courier reached the lantern line.' : mission.objective}</p>
        {mapStatus && <p>{mapStatus} · Ready to file at the Map Room</p>}
        <ul className="guided-native-flags">
          {state.applications?.concealedCargo && <li>Courier disguise active</li>}
          {state.applications?.earthSteps && <li>Earth steps prepared</li>}
          {state.applications?.guideLine && <li>Safe footing marked</li>}
          {state.discoveries?.recipient && <li>Recipient details recorded</li>}
          {state.discoveries?.route && <li>Approach scouted</li>}
          {state.cache?.status === 'spotted' && <li>Unsearched roadside pouch</li>}
        </ul>
      </div>
    </details>
    {reed && <details>
      <summary><FieldProp name="map"/> Read the river</summary>
      <div className="guided-native-note-sheet"><ReedTerrainGuide /></div>
    </details>}
    <details>
      <summary><FieldProp name="report"/> Mission Journal</summary>
      <div className="guided-native-note-sheet">
        <p>Intel {state.intel} · Readiness {state.readiness} · Route time {state.timeSpent}</p>
        {state.log.slice().reverse().map((entry, i) => <p key={i}>{entry}</p>)}
      </div>
    </details>
    <details>
      <summary><FieldProp name="pouch"/> Shared supplies</summary>
      <div className="guided-native-note-sheet">
        {inventory.length ? <ul>{inventory.map(([id,count]) => <li key={id}>
          {FIELD_ITEM_LIBRARY[id]?.label || id.replaceAll('-', ' ')} ×{count}
        </li>)}</ul> : <p>No shared supplies remain.</p>}
      </div>
    </details>
    {(onOpenBingoBook || onOpenRewards) && <details>
      <summary>Field Tools</summary>
      <div className="guided-native-note-sheet guided-native-tools">
        {onOpenBingoBook && <button type="button" onClick={onOpenBingoBook}>Bingo Book</button>}
        {onOpenRewards && <button type="button" onClick={onOpenRewards}>Quests &amp; Rewards</button>}
      </div>
    </details>}
  </div>;
}

function GuidedNativeFieldRoute({
  run, mission, node, stages, choices, choose, onClose, onOpenRewards, onOpenBingoBook, showOutcome, lastOutcome, error
}) {
  const reed = mission.archetype === REED_CROSSING_ARCHETYPE;
  const illustrated = reed || mission.archetype === ROADBLOCK_ESCAPE_ARCHETYPE;
  const departure = mission.fieldState.currentNodeIndex === 0;
  const finale = node.type === 'return';
  const checkpoint = departure ? 'departure' : finale ? 'return' : 'midpoint';
  const currentStage = departure ? 1 : finale ? ROUTE_STAGES : ROUTE_MIDPOINT;
  const beat = departure ? 'departure' : finale ? 'return' : node.type === 'objective' ? 'handoff' : 'travel';
  const { background, scene } = missionGuidedArt(mission, beat);
  const scenario = node.scenario;
  const heading = !illustrated && node.type === 'objective' ? mission.objectiveState?.title || scenario.title : scenario.title;
  const description = !illustrated && node.type === 'objective' && mission.archetype !== 'ferry-escort'
    ? mission.objective : scenario.text;

  return <GuidedRowsRoute className="guided-native-checkpoint" stages={withTravelArt(stages)} currentStage={currentStage}
    missionTitle={mission.title} rank={mission.rank} background={background} scene={scene}
    heading={heading} description={description}
    status={departure ? 'Departure · before Stage 1' : `Required stop · Stage ${currentStage} / ${ROUTE_STAGES}`}
    menu={<button type="button" onClick={onClose}>Pause</button>}
    action={<div className="guided-native-actions" data-guided-checkpoint={checkpoint} aria-label="Field order">
      {scenario.speaker && scenario.dialogue && <figure className="guided-native-dialogue">
        <figcaption>{scenario.speaker}</figcaption><blockquote>{scenario.dialogue}</blockquote>
      </figure>}
      {showOutcome && lastOutcome && <div className="guided-native-outcome" role="status">
        <b>{lastOutcome.label}</b><p>{lastOutcome.narrative}</p>
        {lastOutcome.warning && <strong>{lastOutcome.warning}</strong>}
        {lastOutcome.fieldChakraCost > 0 && <small>Chakra spent: {lastOutcome.fieldChakraCost}</small>}
      </div>}
      {error && <p role="alert">{error}</p>}
      <MissionRouteChoices key={node.id} mission={mission} node={node} choices={choices} onChoose={choose}/>
    </div>}
    notes={<GuidedCheckpointNotes {...{mission,reed,onOpenRewards,onOpenBingoBook}}/>}
    footer={<GuidedSquadStatus run={run} actors={guidedRouteActors(run)} />}
    legendItems={TravelRouteLegendItems}
  />;
}

function IllustratedFieldRoute({
  run, mission, node, choices, choose, onClose, onOpenRewards, onOpenBingoBook, showOutcome, lastOutcome, error
}) {
  const state = mission.fieldState;
  const reed = mission.archetype === REED_CROSSING_ARCHETYPE;
  const beat = node?.type === 'objective' ? 'handoff' :
    (node?.type === 'event' || node?.type === 'travel') ? 'travel' : node?.type || 'departure';
  const art = reed ? reedRouteArt(beat) : roadblockFieldArt(beat);
  const extraction = mission.objectiveState?.extraction;
  const mapStatus = reed && mapStatusLabel[mission.objectiveState?.mapStatus];
  return <section className="rfr-shell" data-roadblock-route={reed ? undefined : ''} data-reed-route={reed ? '' : undefined}
    data-route-beat={beat} aria-labelledby="rfr-title">
    <header className="rfr-top">
      <div className="rfr-brand"><Crest/><span>Dawn Village</span><small>Field Route</small></div>
      <div className="rfr-heading"><h1 id="rfr-title">{mission.title}</h1><span>{mission.rank}-Rank · {mission.route.terrain}</span></div>
      <nav className="rfr-tools" aria-label="Field tools">
        <details className="rfr-journal">
          <summary><FieldProp name="report"/>Mission Journal</summary>
          <section aria-label="Field log"><h2>Field Log</h2>
            {state.log.slice().reverse().map((entry,i) => <p key={i}>{entry}</p>)}
            <p className="rfr-route-metrics">Intel {state.intel} · Readiness {state.readiness} · Route time {state.timeSpent}</p>
          </section>
        </details>
        {(onOpenRewards || onOpenBingoBook) && <details className="rfr-aux-tools">
          <summary>Field Tools</summary>
          <section aria-label="Field references">
            {onOpenBingoBook && <button type="button" onClick={onOpenBingoBook}>Bingo Book</button>}
            {onOpenRewards && <button type="button" onClick={onOpenRewards}>Quests &amp; Rewards</button>}
          </section>
        </details>}
        <button type="button" onClick={onClose}>Pause</button>
      </nav>
    </header>

    <div className="rfr-body">
      <div className="rfr-main">
        <div className="rfr-scene" style={{'--rfr-scene-position':art.position || 'center'}}>
          <MissionRouteOverview scene={art.src} sceneFallback={art.fallbackSrc} sceneLabel={art.alt}/>
          <span className="rfr-scene-location"><FieldProp name="map"/>{node?.label || mission.destination}</span>
        </div>

        {node && <article className="rfr-panel rfr-order" aria-label="Field order">
          <p className="rfr-overline">Current Stop <span>{state.currentNodeIndex+1} / {state.nodes.length}</span></p>
          <h2>{node.scenario.title}</h2>
          <p className="rfr-order-copy">{node.scenario.text}</p>
          {node.scenario.speaker && node.scenario.dialogue && <figure className="rfr-dialogue">
            <figcaption>{node.scenario.speaker}</figcaption><blockquote>{node.scenario.dialogue}</blockquote>
          </figure>}
          {showOutcome && lastOutcome && <div className="rfr-outcome" role="status">
            <b>{lastOutcome.label}</b><span>{lastOutcome.narrative}</span>
            {lastOutcome.warning && <strong>{lastOutcome.warning}</strong>}
            {lastOutcome.fieldChakraCost>0 && <small>Chakra spent: {lastOutcome.fieldChakraCost}</small>}
          </div>}
          {error && <p role="alert">{error}</p>}
          <MissionRouteChoices key={mission.id+':'+node.id} mission={mission} node={node} choices={choices} onChoose={choose}/>
          <MissionTravelArchive run={run}/>
        </article>}
      </div>

      <aside className="rfr-side" aria-label="Mission and squad">
        <section className="rfr-panel rfr-objective" aria-label="Mission objective">
          <h2><FieldProp name="report"/>Mission Objective</h2>
          <b>{reed ? 'Mark the crossing' : 'Evacuate the courier'}</b>
          {extraction
            ? <p className="rfr-complete">The courier reached the lantern line.</p>
            : <p>{mission.objective}</p>}
          {mapStatus && <p className="rfr-complete">{mapStatus} · Ready to file at the Map Room</p>}
        </section>
        {reed && (beat === 'travel' || beat === 'handoff') && <ReedTerrainGuide />}
        <IllustratedRouteSquad run={run} mission={mission}/>
      </aside>
    </div>
  </section>;
}

export default function MissionField({ run, onChange, onClose, onOpenCombat, onOpenRewards, onOpenBingoBook }) {
  const mission = run?.missions?.activeMission;
  const reedSurvey = mission?.archetype === REED_CROSSING_ARCHETYPE;
  const node = useMemo(() => currentFieldNode(run), [run]);
  const choices = useMemo(() => fieldChoicesForCurrentNode(run), [run]);
  const [lastOutcome, setLastOutcome] = useState(run?.missions?.activeMission?.fieldState?.lastConsequence||null);
  const [error, setError] = useState('');

  if (!mission?.fieldState) return null;
  const state = mission.fieldState;
  const encounterStatus = mission.encounterState?.status || null;
  const routineStatus = mission.routineEncounters?.active?.status || null;

  const choose = choiceId => {
    const result = resolveFieldChoice(run, choiceId);
    if (!result.ok) { setError(result.reason || 'Unable to resolve field choice.'); return; }
    setError('');
    setLastOutcome(result.outcome);
    if(result.fieldEvent){onChange?.(result.run);return;}

    // Hidden dangerous escalation has priority when both systems would reveal at the same route point.
    const dangerCheck = checkForDangerousEncounter(result.run);
    if (dangerCheck.triggered) {
      onChange?.(dangerCheck.run);
      return;
    }
    const routineCheck = checkForRoutineEncounter(dangerCheck.run);
    onChange?.(routineCheck.run);
  };

  if (['defeat', 'withdrawn'].includes(encounterStatus)) {
    return <MissionReport run={run} onChange={onChange} onClose={onClose}/>;
  }

  if (['revealed', 'combat', 'victory'].includes(encounterStatus)) {
    return <DangerousEncounter run={run} onChange={onChange} onOpenCombat={onOpenCombat} onClose={onClose}/>;
  }

  if (routineStatus) {
    return <RoutineEncounter run={run} onChange={onChange} onOpenCombat={onOpenCombat} onClose={onClose}
      onOpenRewards={onOpenRewards} onOpenBingoBook={onOpenBingoBook}/>;
  }

  if (state.routeComplete) {
    return <MissionReport run={run} onChange={onChange} onClose={onClose}/>;
  }

  const showOutcome = lastOutcome && (lastOutcome.source || lastOutcome.warning ||
    lastOutcome.label === 'Roadside pouch recovered' || node?.type === 'return');
  const scenario = node?.scenario;

  // Authored field stops use the same view as route activities without changing
  // their choices or intercepting encounters. Older saves keep their own chart.
  const stages = mission.travelItinerary?.version === 2 && scenario ? missionTravelItineraryStages(run) : [];
  if (stages.length === ROUTE_STAGES) {
    return <GuidedNativeFieldRoute key={node.id}
      {...{run,mission,node,stages,choices,choose,onClose,onOpenRewards,onOpenBingoBook,showOutcome,lastOutcome,error}} />;
  }

  if (reedSurvey || mission.archetype === ROADBLOCK_ESCAPE_ARCHETYPE) {
    return <IllustratedFieldRoute {...{run,mission,node,choices,choose,onClose,onOpenRewards,onOpenBingoBook,showOutcome,lastOutcome,error}} />;
  }

  return <section className="dv14-field dv14-atlas-field">
    <header className="dv14-field-heading"><div><h1>{mission.title}</h1><p>{mission.rank}-Rank · {mission.route.terrain}</p></div><details><summary>Mission Journal</summary><div className="dv14-journal"><h3>Field Log</h3>{state.log.slice().reverse().map((entry,i)=><p key={i}>{entry}</p>)}</div></details><button onClick={onClose}>Pause</button></header>
    <div className="dv14-field-layout"><div className="dv14-field-main">
      <MissionRouteOverview scene={missionScene(mission)} sceneLabel={mission.route.terrain}/>
      {showOutcome && <div className="dv14-outcome" role="status">
        <b>{lastOutcome.label}</b><p>{lastOutcome.narrative}</p>
        {lastOutcome.warning && <strong>{lastOutcome.warning}</strong>}
        {lastOutcome.fieldChakraCost > 0 && <small>Chakra spent: {lastOutcome.fieldChakraCost}</small>}
      </div>}
      {error&&<p role="alert">{error}</p>}
      {node && <article className="dv14-node">
        <h2>{node.type === 'objective' ? mission.objectiveState?.title || scenario.title : scenario.title}</h2>
        <p>{node.type === 'objective' && mission.archetype !== 'ferry-escort' ? mission.objective : scenario.text}</p>
        {scenario.speaker && scenario.dialogue && <figure className="dv14-field-dialogue">
          <figcaption>{scenario.speaker}</figcaption>
          <blockquote>{scenario.dialogue}</blockquote>
        </figure>}
        <MissionRouteChoices key={`${mission.id}:${node.id}`} mission={mission} node={node} choices={choices} onChoose={choose} />
        <MissionTravelArchive run={run}/>
      </article>}
    </div><div className="dv14-field-side"><SquadCondition run={run}/><section className="dv14-objective"><h2>Mission Objective</h2><p>{mission.objective}</p><div className="dv14-chips">{state.applications?.concealedCargo&&<span>Courier disguise active</span>}{state.applications?.earthSteps&&<span>Earth steps prepared</span>}{state.applications?.guideLine&&<span>Safe footing marked</span>}{state.discoveries?.recipient&&<span>Recipient details recorded</span>}{state.discoveries?.route&&<span>Approach scouted</span>}{state.cache?.status==='spotted'&&<span>Unsearched roadside pouch</span>}</div><details><summary>Route details</summary><p>Intel {state.intel} · Readiness {state.readiness} · Route time {state.timeSpent}</p></details><button onClick={onClose}>Pause & Return to Hub</button><small>Mission progress stays saved.</small></section></div></div>
  </section>;
}
