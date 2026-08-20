import React, { useMemo, useState } from 'react';
import DangerousEncounter from './DangerousEncounter.jsx';
import {
  currentFieldNode,
  fieldChoicesForCurrentNode,
  resolveFieldChoice
} from './fieldMission.js';
import { checkForDangerousEncounter } from './missionEncounter.js';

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
          {index < mission.fieldState.nodes.length - 1 && <span>→</span>}
        </React.Fragment>
      ))}
    </div>
  );
}

function ChoiceCard({ choice, onChoose }) {
  return (
    <button type="button" className={`m40b-choice ${choice.requirement ? 'utility' : 'baseline'} ${choice.available ? '' : 'locked'}`} disabled={!choice.available} onClick={() => onChoose(choice.id)}>
      <div className="m40b-choice-head">
        <b>{choice.label}</b>
        {choice.requirement && <span>{choice.requirement.replaceAll('-', ' ')}</span>}
      </div>
      <p>{choice.detail}</p>
      {choice.source ? <small>Available via {choice.source.actorName} · {choice.source.source}</small> : choice.requirement ? <small>Requires documented {choice.requirement.replaceAll('-', ' ')} capability</small> : <small>Standard field option</small>}
    </button>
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
  const encounterBlocksRoute = ['revealed', 'combat', 'victory', 'defeat', 'withdrawn'].includes(encounterStatus);

  const choose = choiceId => {
    const result = resolveFieldChoice(run, choiceId);
    if (!result.ok) { setError(result.reason || 'Unable to resolve field choice.'); return; }
    setError('');
    setLastOutcome(result.outcome);
    const encounterCheck = checkForDangerousEncounter(result.run);
    onChange?.(encounterCheck.run);
  };

  if (encounterBlocksRoute) {
    return <DangerousEncounter run={run} onChange={onChange} onOpenCombat={onOpenCombat} onClose={onClose}/>;
  }

  if (state.routeComplete) {
    return (
      <section className="m40b-field-complete">
        <p className="m40b-eyebrow">M4.0C · Route Complete</p>
        <h1>{mission.title}</h1>
        <p>The squad has completed the generated route shell. Mission-wide resources, rewards, reputation, and final outcome processing arrive in M4.0D.</p>
        <div className="m40b-field-metrics"><div><span>Field Intel</span><b>{state.intel}</b></div><div><span>Readiness</span><b>{state.readiness}</b></div><div><span>Route Time</span><b>{state.timeSpent}</b></div><div><span>Warnings</span><b>{state.warnings.length}</b></div></div>
        {state.warnings.length > 0 && <div className="m40b-warning-list">{state.warnings.map((warning, index) => <p key={`${warning}-${index}`}>⚠ {warning}</p>)}</div>}
        <button type="button" onClick={onClose}>Return to Game</button>
      </section>
    );
  }

  return (
    <section className="m40b-field">
      <header className="m40b-field-header">
        <div><p className="m40b-eyebrow">M4.0C · Field Mission</p><h1>{mission.title}</h1><p>{mission.objective}</p></div>
        <div className="m40b-field-status"><span>{mission.rank}-Rank</span><b>{mission.route.terrain}</b></div>
      </header>

      <RouteStrip mission={mission}/>

      <div className="m40b-field-metrics"><div><span>Field Intel</span><b>{state.intel}</b></div><div><span>Readiness</span><b>{state.readiness}</b></div><div><span>Route Time</span><b>{state.timeSpent}</b></div><div><span>Warnings</span><b>{state.warnings.length}</b></div></div>

      {lastOutcome && <div className={`m40b-outcome ${lastOutcome.warning ? 'warning' : ''}`}><b>{lastOutcome.label}</b><p>{lastOutcome.narrative}</p>{lastOutcome.warning && <strong>⚠ {lastOutcome.warning}</strong>}</div>}
      {error && <p className="m40b-error">{error}</p>}

      {node && <article className="m40b-node-card">
        <p className="m40b-eyebrow">Current Node · {node.type}</p>
        <h2>{node.scenario.title}</h2>
        <p>{node.scenario.text}</p>
        <div className="m40b-choice-grid">{choices.map(choice => <ChoiceCard key={choice.id} choice={choice} onChoose={choose}/>)}</div>
      </article>}

      <aside className="m40b-log">
        <p className="m40b-eyebrow">Field Log</p>
        {state.log.slice().reverse().map((entry, index) => <p key={`${entry}-${index}`}>{entry}</p>)}
      </aside>
    </section>
  );
}
