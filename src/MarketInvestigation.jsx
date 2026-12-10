import React, { useEffect, useRef, useState } from 'react';
import { SEARCH_APPROACHES } from './catSearch.js';
import FieldPortrait from './FieldPortrait.jsx';
import { fieldLearners } from './fieldPractice.js';
import { previewFieldGearCheck } from './fieldGearPassives.js';
import { ROUTE_STAGES } from './missionRoute.js';
import { routeFieldState } from './routeFieldState.js';
import './market-watch.css';

const art = '/images/missions/market-watch';
const trailArt = '/images/missions/lantern-trail';
const pulseArt = '/images/creator/techniques/chakra-pulse-scan-icon.webp';
const imageByCheck = { witness: 'check-witness-anime', prints: 'check-tracks-anime', survey: 'check-lanes-anime' };
const iconByCheck = { witness: 'icon-case', prints: 'icon-paw', survey: 'icon-watch' };
const attemptLimit = SEARCH_APPROACHES.length;

function Panel({ className, title, meta, children }) {
  return <section className={`panel ${className}`}>
    <header className="section-head">
      <h2>{title}</h2>
      {meta && <span className="panel-meta">{meta}</span>}
    </header>
    {children}
  </section>;
}

function Action({ id, primary = true, children, ...props }) {
  return <button type="button" className={`button ${primary ? 'primary' : 'secondary'}`} data-action={id} {...props}>
    {children}<span aria-hidden="true">→</span>
  </button>;
}

function MissionHeading({ mission, stage, onPause, onWithdraw }) {
  const menu = useRef(null);
  function select(action) {
    menu.current.open = false;
    action();
  }
  return <header className="case-header">
    <div className="masthead"><span className="masthead-mark" aria-hidden="true">❖</span>Market Investigation</div>
    <div className="mission-location">{mission.destination || 'Dawn Market'} <span aria-hidden="true">◆</span>
      <span className="stage-label">Stage {stage} of {ROUTE_STAGES}</span>
    </div>
    <details ref={menu} className="market-menu">
      <summary className="overview-btn" aria-label="Mission controls" title="Mission controls">❖</summary>
      <div className="market-menu-actions">
        <button type="button" onClick={() => select(onPause)}>Pause</button>
        <button type="button" onClick={() => select(onWithdraw)}>Withdraw</button>
      </div>
    </details>
  </header>;
}

function InvestigationChecks({ plan, report, selected, onSelect }) {
  const exhausted = plan.visited.length >= attemptLimit;
  return <Panel className="market-checks" title={report ? 'Investigation record' : 'Choose a check'}
    meta={`${plan.visited.length} of ${attemptLimit} checked`}>
    <div className="checks" role={report ? undefined : 'group'} aria-label={report ? undefined : 'Investigation checks'}>
      {SEARCH_APPROACHES.map(approach => {
        const { id, title, skill } = approach;
        const used = plan.visited.includes(id);
        const verified = used && plan.clues.some(clue => clue.source === title);
        const active = selected?.id === id;
        const status = used ? verified ? 'Clue recorded' : 'No clue found'
          : report ? 'Not checked' : exhausted ? 'Limit reached' : active ? 'Selected' : 'Open';
        const content = <>
          <span className={`check-art${id === 'witness' ? ' witness-art' : ''}`}>
            <img src={`${art}/${imageByCheck[id]}.webp`} alt=""/>
          </span>
          <span className="check-copy"><strong className="check-name">{title}</strong><span className="check-skill">{skill}</span></span>
          <span className="card-status">{status}</span>
        </>;
        const className = `check-card${used ? verified ? ' is-confirmed' : ' is-inconclusive' : ''}`;
        return report
          ? <div key={id} className={className} data-choice={id}>{content}</div>
          : <button key={id} type="button" className={className} data-choice={id}
              aria-pressed={active} disabled={used || exhausted} onClick={() => onSelect(id)}>{content}</button>;
      })}
    </div>
  </Panel>;
}

function Investigator({ run, candidates, state, selected, investigator, onSelect, missionOptions, gear }) {
  return <Panel className="market-actor" title="Choose an investigator" meta={selected?.skill}>
    <div className="actor-row" role="group" aria-label="Squad investigators">
      {candidates.map(actor => {
        const rank = actor.id === 'player-jonin' ? 'Jōnin' : run.squad.find(member => member.id === actor.id)?.rank || 'Genin';
        const skill = selected ? actor.fieldSkills?.[selected.skill]?.tier || 'Untrained' : rank;
        return <button key={actor.id} type="button" className="actor-chip" data-actor={actor.id}
          aria-pressed={investigator?.id === actor.id} onClick={() => onSelect(actor.id)}>
          <FieldPortrait run={run} actorId={actor.id} name={actor.name}/>
          <span><strong>{actor.name}</strong><small>{skill}</small></span>
        </button>;
      })}
    </div>
    {candidates.length === 0 && <p className="panel-note warning">No squad member can investigate.</p>}
    {gear && <p className="panel-note" data-field-passive={gear.itemId}>
      <strong>{gear.label}</strong> · {gear.amount > 0 ? `+${gear.amount} percentage points on this check` : 'This check is already at its chance cap'}
    </p>}
    {missionOptions}
    {state.actors.length > 0 && <details className="field-tools market-status">
      <summary>Squad status</summary>
      {state.actors.map(actor => {
        const member = actor.id === 'player-jonin' ? run.jonin : run.squad.find(row => row.id === actor.id)?.development;
        return <p key={actor.id}><b>{actor.name}</b> · {actor.hp}/{actor.maxHp} HP · {actor.chakra}/{actor.maxChakra} Chakra
          · {Number(member?.fatigue || 0)} Fatigue</p>;
      })}
    </details>}
  </Panel>;
}

function Findings({ plan, state, report }) {
  const latest = plan.visited.at(-1);
  const logFor = id => id && state.log.findLast(entry => entry.action === id);
  const latestLog = logFor(latest);
  const latestSource = SEARCH_APPROACHES.find(approach => approach.id === latest)?.title || latestLog?.technique;
  const appliedGear = latestLog?.check?.gearPassive;
  const confirmedLatest = plan.clues.some(clue => clue.source === latestSource);
  return <Panel className="market-notes" title="Clue notebook" meta={`${plan.clues.length} reliable`}>
    <div className="clue-entries" aria-live="polite">
      {plan.clues.map((clue, index) => {
        const approach = SEARCH_APPROACHES.find(row => row.title === clue.source);
        const log = approach ? logFor(approach.id) : logFor('chakra-pulse-scan');
        const investigator = state.actors.find(actor => actor.id === log?.actorId);
        const icon = approach ? `${trailArt}/${iconByCheck[approach.id]}.webp` : pulseArt;
        return <div className="clue-entry" key={index}>
          <span className="clue-icon"><img src={icon} alt=""/></span>
          <div>
            <span className="clue-source">{clue.source}{investigator ? ` · ${investigator.name}` : ''}</span>
            <strong className="clue-fact">{clue.text.replace(/^./, first => first.toUpperCase())}</strong>
            {clue.narrative && clue.narrative !== `The signs point somewhere ${clue.text}.` &&
              <p className="clue-copy">{clue.narrative}</p>}
          </div>
        </div>;
      })}
    </div>
    {!report && latestLog && !confirmedLatest && <p className="case-activity" role="status">{latestLog.text}</p>}
    {appliedGear && <p className="panel-note" data-field-passive-used={appliedGear.itemId}>
      <strong>{appliedGear.label}</strong> · {appliedGear.amount > 0 ? `Added ${appliedGear.amount} percentage points to the check` : 'Check was already at its chance cap'}
    </p>}
    {plan.clues.length > 0
      ? <p className="panel-note">Reliable clues carry into the final search.</p>
      : <p className="panel-note warning">
        {report ? 'No reliable clues will carry forward. Without evidence, the final search will fail.'
          : 'No reliable clues yet. The final search needs at least one.'}
      </p>}
    {plan.visited.includes('chakra-pulse-scan') && <details className="field-tools">
      <summary>Field jutsu · {logFor('chakra-pulse-scan')?.technique || 'Chakra Pulse: Scan'}</summary>
      {logFor('chakra-pulse-scan') && <p>{logFor('chakra-pulse-scan').text}</p>}
    </details>}
    {plan.events?.length > 0 && <details className="field-tools">
      <summary>Along the way · {plan.events.length}</summary>
      {plan.events.map((event, index) => <p key={index}>{event}</p>)}
    </details>}
  </Panel>;
}

export default function MarketInvestigation({
  run, node, report = false, missionOptions, onCheck, onRecord, onContinue, onPause, onWithdraw, error,
}) {
  const state = routeFieldState(run);
  const plan = state.searchPlan;
  const mission = run.missions.activeMission;
  const candidates = fieldLearners(run);
  const [selectedId, setSelected] = useState(null);
  const [investigatorId, setInvestigator] = useState(null);
  const titleRef = useRef(null);
  const layoutRef = useRef(null);
  const exhausted = plan.visited.length >= attemptLimit;
  const selected = !exhausted && SEARCH_APPROACHES.find(approach => approach.id === selectedId && !plan.visited.includes(approach.id));
  const investigator = candidates.find(actor => actor.id === investigatorId);
  const canCheck = Boolean(selected && investigator);
  const gear = canCheck && !report ? previewFieldGearCheck(state, investigator, selected.skill,
    {difficulty:mission.rank === 'C' ? 32 : 24, partial:false}).gearPassive : null;
  const title = report ? plan.clues.length ? 'Notes Secured' : 'The Squad Moves On' : 'Follow the Market Trail';
  const filedByline = report && state.routeMap.outcome?.fieldCreditNote?.writtenText;
  const summary = report
    ? plan.clues.length ? 'The squad packs away the clue notebook and takes the shopkeeper’s lure.'
      : 'The squad leaves with the shopkeeper’s lure. The location is still uncertain.'
    : 'Question the shopkeeper, read the ground, or scout the back lanes for evidence.';

  useEffect(() => {
    layoutRef.current.scrollTop = 0;
    const missionScroll = layoutRef.current.closest('.dv14-content');
    if (missionScroll) missionScroll.scrollTop = 0;
    titleRef.current.focus({ preventScroll: true });
  }, [report]);

  const status = report ? `The next route stop is Stage ${node.stage + 1}.`
    : canCheck ? `${investigator.name} · ${selected.skill} check`
    : exhausted ? 'All three checks are complete.'
    : candidates.length ? 'Choose a lead and the shinobi who will follow it.' : 'Record the findings to continue.';
  return <section className="market-shell market-watch" data-view={report ? 'record' : 'investigate'} aria-label="Market investigation">
    <MissionHeading mission={mission} stage={node.stage} onPause={onPause} onWithdraw={onWithdraw}/>
    <div ref={layoutRef} className="market-layout">
      <section className="market-hero">
        {report && <img className="hero-prop" src={`${art}/notebook-lure-anime.webp`} alt=""/>}
        <div className="hero-copy">
          <span className="ribbon"><span aria-hidden="true">◇</span> {mission.rank}-rank · {report ? 'Field record' : mission.title}</span>
          <h1 ref={titleRef} className="scene-title" tabIndex={-1}>{title}</h1>
          <p className="scene-intro">{filedByline || summary}</p>
        </div>
        <span className="scene-caption">Dawn Market · {report ? 'Investigation complete' : 'Fish stalls'}</span>
      </section>
      <InvestigationChecks plan={plan} report={report} selected={selected} onSelect={setSelected}/>
      {report ? <Panel className="market-actor" title="Borrowed lure">
        <div className="clue-entry">
          <span className="clue-icon"><img src={`${trailArt}/icon-fish.webp`} alt=""/></span>
          <div><strong className="clue-fact">Fish &amp; familiar feeding call</strong>
            <p className="clue-copy">The shopkeeper lends the squad a little fish and describes the calico’s feeding call.</p>
          </div>
        </div>
      </Panel> : <Investigator run={run} state={state} candidates={candidates} selected={selected} investigator={investigator}
        onSelect={setInvestigator} missionOptions={missionOptions} gear={gear}/>}
      <Findings plan={plan} state={state} report={report}/>
    </div>
    <footer className="case-footer">
      {error ? <p className="footer-copy market-feedback" role="alert">{error}</p>
        : <p className="footer-copy" role="status">{status}</p>}
      <div className="footer-actions">
        {report ? <Action id="continue" onClick={onContinue}>Continue mission</Action> : <>
          <Action id="record" primary={exhausted || candidates.length === 0} onClick={onRecord}>Borrow lure &amp; record findings</Action>
          <Action id="run" disabled={!canCheck} onClick={() => canCheck && onCheck(selected.id, investigator.id)}>Run check</Action>
        </>}
      </div>
    </footer>
  </section>;
}
