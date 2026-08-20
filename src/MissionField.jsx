import React, { useMemo, useState } from 'react';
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

function ChoiceCard({ choice, onChoose }) {
  return (
    <button type="button" className={`m40b-choice ${choice.requirement ? 'utility' : 'baseline'} ${choice.objectiveAction ? 'm41b-objective-choice' : ''} ${choice.available ? '' : 'locked'}`} disabled={!choice.available} onClick={() => onChoose(choice.id)}>
      <div className="m40b-choice-head">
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
      <small>HP, Chakra, projectile stock, and shared combat items carry between encounters until the squad returns to Dawn. Field-use ninjutsu also consumes Chakra from this same mission pool.</small>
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
  const node = useMemo(() => currentFieldNode(run), [run]);
  const choices = useMemo(() => fieldChoicesForCurrentNode(run), [run]);
  const [lastOutcome, setLastOutcome] = useState(null);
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

  return (
    <section className="m40b-field">
      <header className="m40b-field-header">
        <div><p className="m40b-eyebrow">M4.1B · Field Mission</p><h1>{mission.title}</h1><p>{mission.objective}</p></div>
        <div className="m40b-field-status"><span>{mission.rank}-Rank</span><b>{mission.route.terrain}</b></div>
      </header>

      <RouteStrip mission={mission}/>

      <div className="m40b-field-metrics"><div><span>Field Intel</span><b>{state.intel}</b></div><div><span>Readiness</span><b>{state.readiness}</b></div><div><span>Route Time</span><b>{state.timeSpent}</b></div><div><span>Warnings</span><b>{state.warnings.length}</b></div></div>

      <ObjectiveTracker mission={mission}/>
      <MissionResources run={run}/>

      {lastOutcome && <div className={`m40b-outcome ${lastOutcome.warning ? 'warning' : ''}`}><b>{lastOutcome.label}</b><p>{lastOutcome.narrative}</p>{lastOutcome.objectiveResult && <small>Objective result: {lastOutcome.objectiveResult} · quality {lastOutcome.objectiveQuality}%</small>}{lastOutcome.relationshipHook && <small>Relationship memory: {lastOutcome.relationshipHook.fromName} → {lastOutcome.relationshipHook.towardName}</small>}{lastOutcome.fieldChakraCost > 0 && <small>Field Chakra spent: {lastOutcome.fieldChakraCost}</small>}{lastOutcome.warning && <strong>⚠ {lastOutcome.warning}</strong>}</div>}
      {error && <p className="m40b-error">{error}</p>}

      {node && <article className={`m40b-node-card ${node.type === 'objective' ? 'm41b-objective-node' : ''}`}>
        <p className="m40b-eyebrow">Current Node · {node.type}</p>
        <h2>{node.type === 'objective' ? mission.objectiveState?.title || node.scenario.title : node.scenario.title}</h2>
        <p>{node.type === 'objective' ? 'The squad has reached the point where the mission is actually judged. Earlier Intel, Readiness, route choices, and resource decisions now shape how safely and effectively the objective can be completed.' : node.scenario.text}</p>
        <div className="m40b-choice-grid">{choices.map(choice => <ChoiceCard key={choice.id} choice={choice} onChoose={choose}/>)}</div>
      </article>}

      <aside className="m40b-log">
        <p className="m40b-eyebrow">Field Log</p>
        {state.log.slice().reverse().map((entry, index) => <p key={`${entry}-${index}`}>{entry}</p>)}
      </aside>
    </section>
  );
}
