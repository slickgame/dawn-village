import React, { useState } from 'react';
import MissionPathMap from './MissionPathMap.jsx';
import { fieldPathStages } from './missionPathGraph.js';
import './mission-route-map.css';

const CACHE_CHOICE = 'v16-cache-collect';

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

export function MissionRouteOverview({ scene, sceneFallback, sceneLabel }) {
  const backgroundImage = [...new Set([scene, sceneFallback].filter(Boolean))]
    .map(source => `url("${source}")`).join(', ');
  return <section className="dv-route-overview" aria-label="Mission landscape">
    <div className="dv-route-landscape" role="img" aria-label={sceneLabel}
      style={{ backgroundImage }} />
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

export function MissionRouteChoices({ mission, node, choices, onChoose }) {
  const [previewId, setPreviewId] = useState(null);
  const branches = choices.filter(choice => choice.id !== CACHE_CHOICE);
  const sideChoice = choices.find(choice => choice.id === CACHE_CHOICE);
  const selected = branches.find(choice => choice.id === previewId) || branches.find(choice => choice.available) || branches[0];

  // These are decisions inside a story stop, not alternative travel nodes.
  // The activity itinerary is a separate map with independently saved visits.
  return <>
    {branches.length > 1 ? <section className="dv-route-decision dv-native-approaches" aria-label="Choices at this stop">
      {selected && <div className="dv-route-commit">
        <RouteChoiceRead choice={selected} mission={mission} node={node} />
        <button type="button" className="dv-route-take" disabled={!selected.available} onClick={() => onChoose(selected.id)}>Take this route</button>
      </div>}
      <ul className="dv-native-approach-list">
        {branches.map(choice => <li key={choice.id}>
          <button type="button" className="dv-route-branch" aria-pressed={choice.id === selected?.id}
            aria-controls="dv-route-choice-read" onClick={() => setPreviewId(choice.id)}>
            <span className="dv-route-branch-dot" aria-hidden="true"/>
            <b>{choice.label}</b><small>{choice.available ? Number(choice.fieldChakraCost) > 0 ? `${choice.fieldChakraCost} Chakra` : 'Available' : 'Locked'}</small>
          </button>
        </li>)}
      </ul>
    </section> : <>
      {branches.length === 1 && selected && <div className="dv-route-direct">
        <p>{selected.available ? selected.detail : selected.unavailableReason}</p>
        <button type="button" className="dv-route-take" disabled={!selected.available} onClick={() => onChoose(selected.id)}>{selected.label}</button>
      </div>}
    </>}
    {!mission.travelItinerary && <details className="dv-route-history dv-legacy-waypoints">
      <summary>Required stops</summary>
      <MissionPathMap stages={fieldPathStages({mission, choices:[], branchForecast:()=>[]})}
        label="Required mission stops"/>
    </details>}
    {sideChoice?.available && <div className="dv-route-stop-action"><button type="button" onClick={() => onChoose(sideChoice.id)}>{sideChoice.label}</button><p>{sideChoice.detail}</p></div>}
    <RouteHistory mission={mission} />
  </>;
}
