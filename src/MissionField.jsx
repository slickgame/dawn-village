import React, { useMemo, useState } from 'react';
import {SquadCondition,missionScene} from './missionPresentation.jsx';
import DangerousEncounter from './DangerousEncounter.jsx';
import RoutineEncounter from './RoutineEncounter.jsx';
import MissionReport from './MissionReport.jsx';
import {
  currentFieldNode,
  fieldChoicesForCurrentNode,
  resolveFieldChoice
} from './fieldMissionM41b.js';
import { checkForDangerousEncounter } from './missionEncounter.js';
import { checkForRoutineEncounter, routineEncounterSummary } from './routineEncounter.js';
import { missionResourceRows } from './missionPersistence.js';
import { objectiveSummary } from './missionObjectives.js';
import './reed-survey.css';

const mapStatusLabel = {
  surveyed: 'Verified crossing map',
  detour: 'Temporary detour marked'
};

function RouteStrip({ mission }) {
  const current = mission.fieldState?.currentNodeIndex || 0;
  return (
    <div className="m40b-route-strip">
      {mission.fieldState.nodes.map((node, index) => (
        <React.Fragment key={node.id}>
          <div className={`m40b-route-step ${node.resolved ? 'resolved' : ''} ${index === current ? 'current' : ''}`}>
            <small>{node.type}</small>
            <b>{node.label}</b>
          </div>
          {index < mission.fieldState.nodes.length - 1 && <span className="m40a-route-arrow">→</span>}
        </React.Fragment>
      ))}
    </div>
  );
}

function ChoiceCard({ choice, onChoose, mission }) {
  return (
    <button type="button" className={`m40b-choice ${choice.requirement ? 'utility' : 'baseline'} ${choice.objectiveAction ? 'm41b-objective-choice' : ''} ${choice.available ? '' : 'locked'}`} disabled={!choice.available} onClick={() => onChoose(choice.id)}>
      <div className="dv17-choice-art" style={{backgroundImage:`url("${missionScene(mission)}")`,backgroundSize:'180% auto',backgroundPosition:choice.application?'0% 55%':choice.requirement?'50% 45%':'100% 70%'}} aria-hidden="true"/><div className="m40b-choice-head">
        <b>{choice.label}</b>
        {choice.objectiveAction && <span>{choice.risk} risk</span>}
        {!choice.objectiveAction && choice.requirement && <span>{choice.requirement.replaceAll('-', ' ')}</span>}
      </div>
      <p>{choice.detail}</p>
      {choice.unavailableReason ? <small>{choice.unavailableReason}</small> : choice.source ? <small>{`Available via ${choice.source.actorName} · ${choice.source.source}${choice.fieldChakraCost ? ` · ${choice.fieldChakraCost} Chakra` : ''}`}</small> : choice.requirement ? <small>{choice.objectiveAction ? choice.requirement : `Requires documented ${choice.requirement.replaceAll('-', ' ')} capability`}</small> : <small>{choice.objectiveAction ? 'Mission-objective decision' : 'Standard field option'}</small>}
    </button>
  );
}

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

export default function MissionField({ run, onChange, onClose, onOpenCombat }) {
  const mission = run?.missions?.activeMission;
  const reedSurvey = mission?.archetype === 'reed-survey';
  const node = useMemo(() => currentFieldNode(run), [run]);
  const choices = useMemo(() => fieldChoicesForCurrentNode(run), [run]);
  const [lastOutcome, setLastOutcome] = useState(run?.missions?.activeMission?.fieldState?.lastConsequence||null);
  const [error, setError] = useState('');
  const [showAll,setShowAll]=useState(false);
  const orderedChoices=[...choices.filter(c=>c.id==='v16-cache-collect'),...choices.filter(c=>c.id!=='v16-cache-collect'&&c.available&&!c.requirement),...choices.filter(c=>c.available&&c.application),...choices.filter(c=>c.available&&c.requirement&&!c.application),...choices.filter(c=>!c.available)];
  const availableChoices=orderedChoices.filter(choice=>choice.available);
  const routeTechnique=availableChoices.find(choice=>choice.id.startsWith('route-technique:'));
  const firstChoices=availableChoices.slice(0,3);
  const showAllChartOptions = reedSurvey && node?.type === 'objective';
  const shownChoices=showAll || showAllChartOptions ? orderedChoices : routeTechnique&&!firstChoices.includes(routeTechnique)
    ? [...firstChoices.slice(0,2),routeTechnique] : firstChoices;

  if (!mission?.fieldState) return null;
  const state = mission.fieldState;
  const encounterStatus = mission.encounterState?.status || null;
  const routineStatus = mission.routineEncounters?.active?.status || null;

  const choose = choiceId => {
    const result = resolveFieldChoice(run, choiceId);
    if (!result.ok) { setError(result.reason || 'Unable to resolve field choice.'); return; }
    setError('');
    setShowAll(false);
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
    return <RoutineEncounter run={run} onChange={onChange} onOpenCombat={onOpenCombat} onClose={onClose}/>;
  }

  if (state.routeComplete) {
    return <MissionReport run={run} onChange={onChange} onClose={onClose}/>;
  }

  const mapStatus = reedSurvey && mapStatusLabel[mission.objectiveState?.mapStatus];
  const showOutcome = lastOutcome && (lastOutcome.source || lastOutcome.warning ||
    lastOutcome.label === 'Roadside pouch recovered' || node?.type === 'return');
  const scenario = node?.scenario;

  return <section className={`dv14-field${reedSurvey ? ' dv14-reed-survey' : ''}`}>
    <header className="dv14-field-heading"><div><h1>{mission.title}</h1><p>{mission.rank}-Rank · {mission.route.terrain}</p></div><details><summary>Mission Journal</summary><div className="dv14-journal"><h3>Field Log</h3>{state.log.slice().reverse().map((entry,i)=><p key={i}>{entry}</p>)}</div></details><button onClick={onClose}>Pause</button></header>
    <RouteStrip mission={mission}/>
    <div className="dv14-field-layout"><div className="dv14-field-main">
      <div className="dv14-field-scene" style={{backgroundImage:`url("${missionScene(mission)}")`}} role="img" aria-label={reedSurvey ? 'The lantern-lit footbridge at Reed Crossing' : mission.route.terrain}/>
      {showOutcome && <div className="dv14-outcome" role="status">
        <b>{lastOutcome.label}</b><p>{lastOutcome.narrative}</p>
        {lastOutcome.warning && <strong>{lastOutcome.warning}</strong>}
        {lastOutcome.fieldChakraCost > 0 && <small>Chakra spent: {lastOutcome.fieldChakraCost}</small>}
      </div>}
      {error&&<p role="alert">{error}</p>}
      {node && <article className="dv14-node">
        <h2>{node.type === 'objective' ? mission.objectiveState?.title || scenario.title : scenario.title}</h2>
        <p>{node.type === 'objective' && !reedSurvey ? mission.objective : scenario.text}</p>
        {scenario.speaker && scenario.dialogue && <figure className="dv14-field-dialogue">
          <figcaption>{scenario.speaker}</figcaption>
          <blockquote>{scenario.dialogue}</blockquote>
        </figure>}
        <div className="dv14-choices">{shownChoices.map(choice => <ChoiceCard key={choice.id} choice={choice} mission={mission} onChoose={choose}/>)}</div>
        {!showAllChartOptions && orderedChoices.length > 3 && <button className="dv17-more" onClick={() => setShowAll(!showAll)}>{showAll ? 'Show main approaches' : `Other approaches (${orderedChoices.length - shownChoices.length})`}</button>}
      </article>}
    </div><div className="dv14-field-side"><SquadCondition run={run}/><section className="dv14-objective"><h2>Mission Objective</h2><p>{mission.objective}</p>{mapStatus && <p className="dv14-survey-map-status"><b>{mapStatus}</b><span>Ready to file at the Map Room</span></p>}<div className="dv14-chips">{state.applications?.concealedCargo&&<span>Courier disguise active</span>}{state.applications?.earthSteps&&<span>Earth steps prepared</span>}{state.applications?.guideLine&&<span>Safe footing marked</span>}{state.discoveries?.recipient&&<span>Recipient details recorded</span>}{state.discoveries?.route&&<span>Approach scouted</span>}{state.cache?.status==='spotted'&&<span>Unsearched roadside pouch</span>}</div><details><summary>Route details</summary><p>Intel {state.intel} · Readiness {state.readiness} · Route time {state.timeSpent}</p></details><button onClick={onClose}>Pause & Return to Hub</button><small>Mission progress stays saved.</small></section></div></div>
  </section>;
}
