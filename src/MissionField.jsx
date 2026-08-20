import React, { useMemo, useState } from 'react';
import DangerousEncounter from './DangerousEncounter.jsx';
import OrdinaryEncounter from './OrdinaryEncounter.jsx';
import MissionReport from './MissionReport.jsx';
import {
  currentFieldNode,
  fieldChoicesForCurrentNode,
  resolveFieldChoice
} from './fieldMissionM41a.js';
import { checkForDangerousEncounter } from './missionEncounter.js';
import { missionResourceRows } from './missionRewardsM41a.js';

function displayNodeLabel(node) {
  if (node.skipped) return 'Skipped Route';
  if (node.type === 'branch-choice') return 'Route Decision';
  if (!node.resolved && ['social', 'environment', 'investigation', 'opportunity', 'encounter'].includes(node.type)) return 'Unknown';
  return node.label;
}

function RouteStrip({ mission }) {
  const current = mission.fieldState?.currentNodeIndex || 0;
  return (
    <div className="m40b-route-strip m41a-route-strip">
      {mission.fieldState.nodes.map((node, index) => (
        <React.Fragment key={node.id}>
          <div className={`m40b-route-step ${node.resolved ? 'resolved' : ''} ${node.skipped ? 'skipped' : ''} ${index === current ? 'current' : ''} ${node.type === 'branch-choice' ? 'branch' : ''} ${node.branchPath ? `branch-${node.branchPath}` : ''}`}>
            <small>{node.branchPath ? `${node.branchPath} path` : node.type}</small>
            <b>{displayNodeLabel(node)}</b>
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
      {choice.source
        ? <small>{choice.unavailableReason || `Available via ${choice.source.actorName} · ${choice.source.source}${choice.fieldChakraCost ? ` · ${choice.fieldChakraCost} Chakra` : ''}`}</small>
        : choice.requirement
          ? <small>Requires documented {choice.requirement.replaceAll('-', ' ')} capability</small>
          : <small>{choice.branchPath ? `${choice.branchPath === 'safe' ? 'Safer / slower' : 'Faster / less predictable'} route` : 'Standard field option'}</small>}
    </button>
  );
}

function MissionResources({ run }) {
  const mission = run?.missions?.activeMission;
  const rows = missionResourceRows(run);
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
      <small>HP, Chakra, projectile stock, and shared combat items carry between ordinary encounters, dangerous escalations, and field-technique use until the squad returns to Dawn.</small>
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
  const dangerStatus = mission.encounterState?.status || null;
  const ordinaryStatus = mission.ordinaryEncounterState?.status || null;

  const choose = choiceId => {
    const result = resolveFieldChoice(run, choiceId);
    if (!result.ok) { setError(result.reason || 'Unable to resolve field choice.'); return; }
    setError('');
    setLastOutcome(result.outcome);
    if (result.run?.missions?.activeMission?.ordinaryEncounterState?.status === 'combat') {
      onChange?.(result.run);
      return;
    }
    const encounterCheck = checkForDangerousEncounter(result.run);
    onChange?.(encounterCheck.run);
  };

  if (['defeat', 'withdrawn'].includes(dangerStatus)) {
    return <MissionReport run={run} onChange={onChange} onClose={onClose}/>;
  }

  if (['revealed', 'combat', 'victory'].includes(dangerStatus)) {
    return <DangerousEncounter run={run} onChange={onChange} onOpenCombat={onOpenCombat} onClose={onClose}/>;
  }

  if (ordinaryStatus === 'defeat') {
    return <MissionReport run={run} onChange={onChange} onClose={onClose}/>;
  }

  if (['combat', 'victory'].includes(ordinaryStatus)) {
    return <OrdinaryEncounter run={run} onChange={onChange} onOpenCombat={onOpenCombat} onClose={onClose}/>;
  }

  if (state.routeComplete) {
    return <MissionReport run={run} onChange={onChange} onClose={onClose}/>;
  }

  const scenario = node?.scenario || { title: node?.label || 'Route Decision', text: 'Choose how the squad will proceed.' };

  return (
    <section className="m40b-field">
      <header className="m40b-field-header">
        <div><p className="m40b-eyebrow">M4.1A · Procedural Field Mission</p><h1>{mission.title}</h1><p>{mission.objective}</p></div>
        <div className="m40b-field-status"><span>{mission.rank}-Rank</span><b>{mission.route.terrain}</b></div>
      </header>

      <RouteStrip mission={mission}/>

      <div className="m40b-field-metrics"><div><span>Field Intel</span><b>{state.intel}</b></div><div><span>Readiness</span><b>{state.readiness}</b></div><div><span>Route Time</span><b>{state.timeSpent}</b></div><div><span>Route</span><b>{state.routeBranch ? `${state.routeBranch} branch` : 'Uncommitted'}</b></div></div>

      <MissionResources run={run}/>

      {lastOutcome && <div className={`m40b-outcome ${lastOutcome.warning ? 'warning' : ''}`}><b>{lastOutcome.label}</b><p>{lastOutcome.narrative}</p>{lastOutcome.fieldChakraCost > 0 && <small>Field Chakra spent: {lastOutcome.fieldChakraCost}</small>}{lastOutcome.warning && <strong>⚠ {lastOutcome.warning}</strong>}</div>}
      {error && <p className="m40b-error">{error}</p>}

      {node && <article className={`m40b-node-card ${node.type === 'branch-choice' ? 'm41a-branch-card' : ''}`}>
        <p className="m40b-eyebrow">Current Node · {node.type.replaceAll('-', ' ')}</p>
        <h2>{scenario.title}</h2>
        <p>{scenario.text}</p>
        <div className="m40b-choice-grid">{choices.map(choice => <ChoiceCard key={choice.id} choice={choice} onChoose={choose}/>)}</div>
      </article>}

      <aside className="m40b-log">
        <p className="m40b-eyebrow">Field Log</p>
        {state.log.slice().reverse().map((entry, index) => <p key={`${entry}-${index}`}>{entry}</p>)}
      </aside>
    </section>
  );
}
