import React, { useState } from 'react';
import { MissionIcon } from './missionPresentation.jsx';
import './mission-route-map.css';

const CACHE_CHOICE = 'v16-cache-collect';

function Waypoints({ field }) {
  return <ol className="dv-route-waypoints" aria-label="Mission waypoints" style={{ '--waypoints': Math.max(1, field.nodes.length) }}>
    {field.nodes.map((node, index) => {
      const current = index === field.currentNodeIndex;
      const status = current ? 'current' : node.resolved ? 'reached' : 'ahead';
      return <li key={node.id} className={`dv-route-waypoint is-${status}`} aria-current={current ? 'step' : undefined}>
        <span className="dv-route-pin" aria-hidden="true">{node.resolved ? '✓' : ''}</span>
        <div><small>{current ? 'You are here' : node.resolved ? 'Reached' : 'Ahead'}</small><b>{node.label}</b></div>
      </li>;
    })}
  </ol>;
}

function RouteHistory({ mission }) {
  const recorded = mission.fieldState.nodes.filter(node => node.resolved && node.outcome);
  if (!recorded.length) return null;
  return <details className="dv-route-history">
    <summary>Path taken</summary>
    <ol>{recorded.map(node => {
      const objective = node.type === 'objective' && mission.objectiveState?.resolved ? mission.objectiveState : null;
      const outcome = node.outcome;
      return <li key={node.id}>
        <small>{node.label}</small><b>{objective?.choiceLabel || outcome.label}</b>
        <p>{objective?.narrative || outcome.narrative}</p>
        {outcome.fieldChakraCost > 0 && <span>{outcome.fieldChakraCost} Chakra spent</span>}
      </li>;
    })}</ol>
  </details>;
}

export function MissionRouteOverview({ mission, scene, sceneLabel }) {
  return <section className="dv-route-overview" aria-label="Mission route map">
    <div className="dv-route-landscape" role="img" aria-label={sceneLabel}
      style={{ backgroundImage: `url("${scene}")` }} />
    <div className="dv-route-atlas">
      <div className="dv-route-map-heading"><MissionIcon kind="map" /><h2>Route map</h2></div>
      <Waypoints field={mission.fieldState} />
    </div>
  </section>;
}

function RouteChoiceRead({ choice, mission, node }) {
  const { source, fieldChakraCost, time, intel, readiness, risk } = choice;
  const reserve = mission.resources?.allies?.[source?.actorId]?.chakra;
  const chakraAfter = Number.isFinite(reserve) && fieldChakraCost > 0 && choice.available
    ? `${reserve} → ${reserve - fieldChakraCost}` : null;
  const routeTime = Number.isFinite(time) ? time + (choice.objectiveAction ? Number(node.scenario?.baseline?.time || 0) : 0) : null;
  return <div id="dv-route-choice-read" className="dv-route-choice-read" aria-live="polite">
    <h3>{choice.label}</h3>
    <p>{choice.detail}</p>
    {source && <div className="dv-route-caster"><b>{source.actorName}</b><span>{source.source}</span></div>}
    <dl className="dv-route-costs">
      {Number.isFinite(fieldChakraCost) && <div><dt>Chakra</dt><dd>{chakraAfter || (fieldChakraCost ? `−${fieldChakraCost}` : 'No cost')}</dd></div>}
      {routeTime !== null && <div><dt>Route time</dt><dd>{routeTime ? `+${routeTime}` : 'No delay'}</dd></div>}
      {intel > 0 && <div><dt>Intel</dt><dd>{choice.requirement ? `+${intel}` : `Up to +${intel}`}</dd></div>}
      {readiness > 0 && <div><dt>Readiness</dt><dd>{choice.requirement ? `+${readiness}` : `Up to +${readiness}`}</dd></div>}
      {risk && <div><dt>Risk</dt><dd>{risk}</dd></div>}
    </dl>
    {!choice.available && <p className="dv-route-blocked">{choice.unavailableReason || `Requires ${choice.requirement || 'an available squad member'}.`}</p>}
  </div>;
}

function RouteBranch({ choice, selected, onPreview }) {
  const cost = Number.isFinite(choice.fieldChakraCost)
    ? choice.fieldChakraCost ? `${choice.fieldChakraCost} Chakra` : 'No Chakra cost'
    : choice.risk ? `${choice.risk} risk` : '';
  return <li className={`dv-route-lane${selected ? ' is-selected' : ''}${choice.available ? '' : ' is-locked'}`}>
    <button type="button" className="dv-route-branch" aria-pressed={selected}
      aria-controls="dv-route-choice-read" onClick={() => onPreview(choice.id)}>
      <span className="dv-route-branch-dot" aria-hidden="true" />
      <b>{choice.label}</b>
      <small>{choice.available ? cost : 'Locked'}</small>
    </button>
  </li>;
}

export function MissionRouteChoices({ mission, node, choices, onChoose }) {
  const [previewId, setPreviewId] = useState(null);
  const branches = choices.filter(choice => choice.id !== CACHE_CHOICE);
  const sideChoice = choices.find(choice => choice.id === CACHE_CHOICE);
  const selected = branches.find(choice => choice.id === previewId) || branches.find(choice => choice.available) || branches[0];
  const next = mission.fieldState.nodes[mission.fieldState.currentNodeIndex + 1]?.label || 'Mission report';

  return <>
    {branches.length > 1 && <section className="dv-route-decision" aria-label="Route approaches">
      <div className="dv-route-fork">
        <div className="dv-route-terminal is-origin"><span aria-hidden="true" /><small>From</small><b>{node.label}</b></div>
        <ul className="dv-route-lanes">
          {branches.map(choice => <RouteBranch key={choice.id} choice={choice}
            selected={choice.id === selected?.id} onPreview={setPreviewId} />)}
        </ul>
        <div className="dv-route-terminal is-next"><span aria-hidden="true" /><small>Next stop</small><b>{next}</b></div>
      </div>
      {selected && <div className="dv-route-commit">
        <RouteChoiceRead choice={selected} mission={mission} node={node} />
        <button type="button" className="dv-route-take" disabled={!selected.available} onClick={() => onChoose(selected.id)}>Take this route</button>
      </div>}
    </section>}
    {branches.length === 1 && selected && <div className="dv-route-direct">
      <p>{selected.available ? selected.detail : selected.unavailableReason}</p>
      <button type="button" className="dv-route-take" disabled={!selected.available} onClick={() => onChoose(selected.id)}>{selected.label}</button>
    </div>}
    {sideChoice?.available && <div className="dv-route-stop-action"><button type="button" onClick={() => onChoose(sideChoice.id)}>{sideChoice.label}</button><p>{sideChoice.detail}</p></div>}
    <RouteHistory mission={mission} />
  </>;
}
