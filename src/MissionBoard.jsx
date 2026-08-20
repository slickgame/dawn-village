import React, { useMemo, useState } from 'react';
import MissionField from './MissionField.jsx';
import MissionReport from './MissionReport.jsx';
import {
  acceptMission,
  ensureMissionState,
  fieldUtilityProfileForRun,
  releaseAcceptedMission
} from './missionGeneration.js';
import { startMissionField } from './fieldMission.js';
import { initializeMissionResources } from './missionPersistence.js';
import { ensureRoutineEncounterState } from './routineEncounter.js';

function rankClass(rank) {
  return `m40a-rank m40a-rank-${String(rank || 'D').toLowerCase()}`;
}

function UtilityChip({ label, available }) {
  return <span className={`m40a-utility-chip ${available ? 'available' : ''}`}>{label.replaceAll('-', ' ')}</span>;
}

function RoutePreview({ mission }) {
  return (
    <div className="m40a-route-preview">
      {mission.route.nodes.map((node, index) => (
        <React.Fragment key={node.id}>
          <div className={`m40a-route-node ${node.status === 'unresolved' ? 'unknown' : ''}`}>
            <small>{node.type}</small>
            <b>{node.status === 'unresolved' ? 'Unresolved Field Node' : node.label}</b>
          </div>
          {index < mission.route.nodes.length - 1 && <span className="m40a-route-arrow">→</span>}
        </React.Fragment>
      ))}
    </div>
  );
}

function MissionCard({ mission, selected, onSelect }) {
  return (
    <button className={`m40a-mission-card ${selected ? 'selected' : ''}`} type="button" onClick={onSelect}>
      <header><span className={rankClass(mission.rank)}>{mission.rank}</span><span className="m40a-card-type">{mission.archetypeLabel}</span></header>
      <h3>{mission.title}</h3><p>{mission.objective}</p>
      <div className="m40a-card-meta">
        <span><small>Risk</small><b>{mission.publicRisk}</b></span>
        <span><small>Distance</small><b>{mission.distanceDays} day{mission.distanceDays === 1 ? '' : 's'}</b></span>
        <span><small>Reward</small><b>{mission.reward.toLocaleString()} ryō</b></span>
      </div>
      <footer><span>{mission.terrain}</span><span>Intel: {mission.briefingConfidence}</span></footer>
    </button>
  );
}

function Briefing({ mission, utility, onAccept, acceptingError }) {
  const available = new Set(utility.tags || []);
  const matched = mission.requestedUtility.filter(tag => available.has(tag));
  return (
    <section className="m40a-briefing">
      <header className="m40a-briefing-head">
        <div><p className="m40a-eyebrow">Mission Briefing</p><h2>{mission.title}</h2><p>{mission.objective}</p></div>
        <span className={rankClass(mission.rank)}>{mission.rank}-RANK</span>
      </header>
      <div className="m40a-briefing-grid">
        <div><span>Archetype</span><b>{mission.archetypeLabel}</b></div><div><span>Client</span><b>{mission.client}</b></div>
        <div><span>Destination</span><b>{mission.destination}</b></div><div><span>Terrain</span><b>{mission.terrain}</b></div>
        <div><span>Expected opposition</span><b>{mission.expectedOpposition}</b></div><div><span>Civilian risk</span><b>{mission.civilianRisk}</b></div>
        <div><span>Briefing confidence</span><b>{mission.briefingConfidence}</b></div><div><span>Village reward</span><b>{mission.reward.toLocaleString()} ryō</b></div>
      </div>
      <div className="m40a-intel-box"><p className="m40a-eyebrow">Dawn Intelligence Notes</p>{mission.briefingNotes.map((note, index) => <p key={`${note}-${index}`}>• {note}</p>)}<small>Mission rank reflects what Dawn Command currently knows. Ordinary armed contacts can occur even when the briefing is accurate, while rare escalations may still exceed it.</small></div>
      <div className="m40a-route-box">
        <div className="m40a-section-title"><div><p className="m40a-eyebrow">Route Shell</p><h3>{mission.route.routeName}</h3></div><span>{mission.route.terrain}</span></div>
        <RoutePreview mission={mission}/><p className="m40a-hazards"><b>Known terrain concerns:</b> {mission.route.hazards.join(' · ')}</p><small>The objective is no longer just a destination marker: Escort, Rescue, Investigation, Patrol, Delivery, and Suppression are judged differently in the field.</small>
      </div>
      <div className="m40a-utility-box">
        <div className="m40a-section-title"><div><p className="m40a-eyebrow">Field Utility</p><h3>Potentially useful capabilities</h3></div><span>{matched.length}/{mission.requestedUtility.length} covered</span></div>
        <div className="m40a-chip-row">{mission.requestedUtility.map(tag => <UtilityChip key={tag} label={tag} available={available.has(tag)}/>)}</div>
        {utility.sensory && <p className="m40a-sensory-note"><b>Sensory coverage available.</b> The squad has documented sensing / ambush-warning utility that can reveal hostile contacts early, improve dangerous-encounter warning, and sometimes let the Jonin bypass ordinary opposition.</p>}
        <p className="m40a-known-utility"><b>Current documented utility:</b> {utility.tags.length ? utility.tags.join(' · ') : 'No specialized field utility documented yet.'}</p>
      </div>
      {acceptingError && <p className="m40a-error">{acceptingError}</p>}
      <footer className="m40a-briefing-footer"><div><b>{mission.reward.toLocaleString()} ryō</b><span>Estimated travel: {mission.distanceDays} day{mission.distanceDays === 1 ? '' : 's'}</span></div><button type="button" onClick={() => onAccept(mission.id)}>Accept Mission</button></footer>
    </section>
  );
}

function ActiveMission({ mission, onRelease, onDeploy }) {
  return (
    <section className="m40a-active">
      <header><div><p className="m40a-eyebrow">Active Assignment</p><h1>{mission.title}</h1><p>{mission.objective}</p></div><span className={rankClass(mission.rank)}>{mission.rank}-RANK</span></header>
      <div className="m40a-active-banner"><b>Mission accepted.</b><span>Review the route, then deploy the squad. HP, Chakra, items, and projectile stock persist in the field; Intel and Readiness earned before the objective can change which situational approaches are safe or available.</span></div>
      <RoutePreview mission={mission}/>
      <div className="m40a-active-grid"><div><span>Accepted</span><b>Day {mission.acceptedDay}</b></div><div><span>Destination</span><b>{mission.destination}</b></div><div><span>Terrain</span><b>{mission.terrain}</b></div><div><span>Reward</span><b>{mission.reward.toLocaleString()} ryō</b></div></div>
      <div className="m40a-hidden-rule"><b>Incomplete intelligence is intentional.</b> The player sees the posted rank and briefing—not the mission generator's hidden escalation truth.</div>
      <footer><button className="secondary" type="button" onClick={onRelease}>Release Assignment (prototype)</button><button className="primary" type="button" onClick={onDeploy}>Deploy Squad</button></footer>
    </section>
  );
}

export default function MissionBoard({ run: runInput, onChange, onClose, onOpenCombat }) {
  const run = useMemo(() => ensureMissionState(runInput), [runInput]);
  const [selectedId, setSelectedId] = useState(run?.missions?.board?.[0]?.id || null);
  const [error, setError] = useState('');
  if (!run) return null;

  if (!run.missions.activeMission && run.lastMissionReport && !run.lastMissionReport.acknowledged) {
    return <div className="m40a-backdrop"><main className="m40a-shell"><MissionReport run={run} onChange={onChange} onClose={onClose}/></main></div>;
  }

  const selected = run.missions.board.find(mission => mission.id === selectedId) || run.missions.board[0];
  const utility = fieldUtilityProfileForRun(run);

  const handleAccept = missionId => {
    const result = acceptMission(run, missionId);
    if (!result.ok) { setError(result.reason || 'Unable to accept mission.'); return; }
    setError(''); onChange?.(result.run);
  };
  const handleRelease = () => onChange?.(releaseAcceptedMission(run));
  const handleDeploy = () => {
    const result = startMissionField(run);
    if (!result.ok) { setError(result.reason || 'Unable to deploy squad.'); return; }
    setError('');
    const withResources = initializeMissionResources(result.run);
    onChange?.(ensureRoutineEncounterState(withResources));
  };

  return (
    <div className="m40a-backdrop"><main className="m40a-shell">
      <header className="m40a-header"><div><p className="m40a-eyebrow">M4.1B · Dawn Command</p><h1>Mission Board</h1><p>Choose assignments from incomplete intelligence, navigate with field techniques, manage persistent resources, and make archetype-specific decisions when the squad finally reaches the mission objective.</p></div><button className="m40a-close" type="button" onClick={onClose}>×</button></header>
      {run.missions.activeMission?.fieldState ? <MissionField run={run} onChange={onChange} onClose={onClose} onOpenCombat={onOpenCombat}/> : run.missions.activeMission ? <ActiveMission mission={run.missions.activeMission} onRelease={handleRelease} onDeploy={handleDeploy}/> : <>
        <section className="m40a-board-summary"><div><span>Village Day</span><b>{run.day}</b></div><div><span>Available Missions</span><b>{run.missions.board.length}</b></div><div><span>Jonin Specialty</span><b>{run.jonin?.specialty || 'Generalist'}</b></div><div><span>Reputation</span><b>{run.reputation || 0}</b></div></section>
        <p className="m40a-board-note">The board remains stable for the current village day. New postings are generated as time advances, preventing free rerolls for hidden danger.</p>
        <div className="m40a-layout"><aside className="m40a-list">{run.missions.board.map(mission => <MissionCard key={mission.id} mission={mission} selected={mission.id === selected?.id} onSelect={() => { setSelectedId(mission.id); setError(''); }}/>)}</aside>{selected && <Briefing mission={selected} utility={utility} onAccept={handleAccept} acceptingError={error}/>}</div>
      </>}
    </main></div>
  );
}
