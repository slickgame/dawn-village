import React, {useEffect, useId, useRef, useState} from 'react';
import FieldPortrait from './FieldPortrait.jsx';
import {fieldLearners} from './fieldPractice.js';
import {previewFieldGearCheck} from './fieldGearPassives.js';
import {herbRouteTechniqueChoices} from './herbRouteTechniques.js';
import {ROUTE_STAGES} from './missionRoute.js';
import {routeFieldState} from './routeFieldState.js';
import './silverleaf-survey.css';

const art = '/images/silverleaf-survey';
const checks = [
  {
    id: 'leaves', icon: 'leaf', title: 'Inspect the leaf markings', skill: 'Field Medicine',
    brief: 'Match the silver veins and stem to the clinic chart.', subject: 'Plant identity',
    discovery: 'Silverleaf identified', carry: 'Verified for harvest.',
    legacy: 'The silver underside and stem match the clinic chart.',
  },
  {
    id: 'soil', icon: 'soil', title: 'Examine the growing patch', skill: 'Survival',
    brief: 'Mark the damp shelf where the plant can regrow.', subject: 'Patch viability',
    discovery: 'Reusable patch mapped', carry: 'Preserve the roots to file the site as reusable.',
    legacy: 'The damp shelf is marked for a later harvest.',
  },
  {
    id: 'tracks', icon: 'tracks', title: 'Read the other footprints', skill: 'Reconnaissance',
    brief: 'Read the bank for traffic and a covered approach.', subject: 'Approach from cover',
    discovery: 'Covered approach found', carry: 'Cover is available if a fight breaks out.',
    legacy: 'The survey marked a covered approach to the patch.',
  },
];

function getObservations(state, outcome) {
  const saved = outcome?.surveyChecks ?? state.routeMap.surveyChecks ?? {};
  const observations = {};
  const technique = state.fieldTechniques?.survey;
  for (const id of state.visited ?? []) {
    const check = checks.find(check => check.id === id);
    if (!check) continue;
    const verified = state.clues?.includes(id) ?? false;
    const lastText = state.visited.at(-1) === id && state.routeMap.investigation !== technique?.text
      ? state.routeMap.investigation : null;
    observations[id] = saved[id] ?? {verified, text: lastText || (verified ? check.legacy : 'No finding confirmed.')};
  }
  return {...observations, ...saved};
}

function evidenceStatus(observation) {
  if (!observation) return 'open';
  return observation.verified ? 'confirmed' : 'reviewed';
}

function Panel({type, title, children}) {
  const id = useId();
  return <section className={`panel ${type}`} aria-labelledby={id}>
    <h2 id={id}>{title}</h2>
    {children}
  </section>;
}

function MissionHeading({run, stage, onPause, onBingo, onWithdraw}) {
  const menu = useRef(null);
  const destination = run.missions.activeMission.destination || 'Silverleaf Stream';
  const options = [['Pause', onPause], ['Bingo Book', onBingo], ['Withdraw', onWithdraw]].filter(([, action]) => action);

  return <header className="topbar">
    <div className="event-title"><b aria-hidden="true">◇</b> Silverleaf Herb Survey</div>
    <div className="route">{destination} <b aria-hidden="true">◆</b> Stage {stage} of {ROUTE_STAGES}</div>
    {options.length > 0 && <details className="mission-menu" ref={menu}>
      <summary aria-label="Mission controls" title="Mission controls">⟲</summary>
      <div className="mission-menu-actions">{options.map(([label, action]) =>
        <button type="button" key={label} onClick={() => {menu.current.open = false; action();}}>{label}</button>)}</div>
    </details>}
  </header>;
}

function CheckCards({observations, report, selected, onSelect}) {
  return <Panel type="checks" title={report ? 'Survey record' : 'Choose a survey check'}>
    <div className="survey-options">
      {checks.map(check => {
        const observation = observations[check.id];
        const status = evidenceStatus(observation);
        const active = selected.id === check.id;
        const label = status === 'confirmed' ? 'Confirmed' : status === 'reviewed' ? 'Unverified'
          : report ? 'Unexamined' : active ? 'Selected' : 'Open';
        const content = <>
          <span className="check-icon"><img src={`${art}/${check.icon}.webp`} alt=""/></span>
          <span className="check-copy">
            <strong>{check.title}</strong>
            <small>{report && observation?.name ? `${observation.name} · ` : ''}{check.skill}</small>
            <span>{report ? (observation?.text || 'Left unexamined.') : check.brief}</span>
          </span>
          <span className="check-state">{label}</span>
        </>;
        return report
          ? <div key={check.id} className="survey-check" data-check={check.id} data-status={status}>{content}</div>
          : <button key={check.id} className="survey-check" type="button" data-check={check.id}
              data-status={status} aria-pressed={active} onClick={() => onSelect(check.id)}>{content}</button>;
      })}
    </div>
  </Panel>;
}

function Findings({observations, state, report}) {
  const effects = {leaves: state.identified, soil: state.nodeKnown, tracks: state.cover || state.fieldTechniques?.survey?.cover};
  return <Panel type="findings" title={report ? 'Carries into the harvest' : 'Field ledger'}>
    <div className="ledger">{checks.map(check => {
      const confirmed = effects[check.id] || state.clues?.includes(check.id) || observations[check.id]?.verified;
      const status = confirmed ? 'confirmed' : evidenceStatus(observations[check.id]);
      const detail = confirmed ? check.carry : status === 'reviewed' ? 'Check completed without a verified finding.'
        : report ? 'Left unexamined.' : 'Awaiting investigation.';
      return <div key={check.id} className="ledger-row" data-check={check.id} data-status={status}>
        <span className="ledger-mark" aria-hidden="true">{status === 'confirmed' ? '✓' : status === 'reviewed' ? '·' : '◇'}</span>
        <span className="ledger-copy"><strong>{confirmed ? check.discovery : check.subject}</strong><small>{detail}</small></span>
        <span className="ledger-status">{status === 'confirmed' ? 'Recorded' : status === 'reviewed' ? 'Unverified' : report ? 'Unexamined' : 'Open'}</span>
      </div>;
    })}</div>
    <p className="ledger-note">{effects.leaves || observations.leaves?.verified ? 'Keep the roots intact when you reach the final patch.'
      : 'The clinic chart can verify the plant at the final patch.'}</p>
  </Panel>;
}

function Person({run, actor, skill, descriptionId, children}) {
  const rank = actor.id === 'player-jonin' ? 'Jōnin' : actor.rank || run.squad.find(member => member.id === actor.id)?.rank;
  return <>
    <span className="portrait"><FieldPortrait run={run} actorId={actor.id} name={actor.name}/></span>
    <span className="person-copy" id={descriptionId}><small>{rank}</small><strong>{actor.name}</strong><span>{skill}</span></span>
    {children}
  </>;
}

function Picker({dialog, title, modifier = '', children}) {
  const id = useId();
  return <dialog ref={dialog} className={`picker ${modifier}`} aria-labelledby={id}>
    <div className="picker-header">
      <h2 id={id}>{title}</h2>
      <button type="button" className="picker-close" aria-label={`Close ${title.toLowerCase()}`} onClick={() => dialog.current.close()}>×</button>
    </div>
    {children}
  </dialog>;
}

export default function SilverleafSurvey({run, node, outcome, onCheck, onRecord, onContinue, onPause, onBingo, onWithdraw, missionOptions, error}) {
  const state = routeFieldState(run);
  const report = Boolean(outcome);
  const reportSummary = outcome?.fieldCreditNote?.writtenText || 'The clinic chart and survey notes travel with the squad to the final patch.';
  const stage = node?.stage ?? state.routeMap.visited.length + (report ? 0 : 1);
  const roster = fieldLearners(run);
  const [selection, setSelection] = useState(null);
  const [actorId, setActor] = useState(null);
  const investigatorPicker = useRef(null);
  const techniquePicker = useRef(null);
  const reportHeading = useRef(null);
  const investigatorDescription = useId();
  const observations = getObservations(state, outcome);
  const attempted = checks.filter(check => observations[check.id]);
  const nextCheck = checks.find(check => !observations[check.id]);
  const latest = checks.find(check => check.id === state.visited?.at(-1));
  const selected = (selection && (selection.review || !observations[selection.id]) && checks.find(check => check.id === selection.id))
    || nextCheck || latest || checks[0];
  const observation = observations[selected.id];
  const eligible = roster.find(actor => actor.id === actorId) ?? roster[0];
  const recordedActor = observation?.actorId && (state.actors.find(actor => actor.id === observation.actorId)
    ?? {id: observation.actorId, name: observation.name});
  const investigator = observation ? recordedActor : eligible;
  const technique = state.fieldTechniques?.survey;
  const canUseTechnique = !report && missionOptions && herbRouteTechniqueChoices(run).length > 0;
  const canRun = !report && !observation && Boolean(eligible) && !state.pendingFinds?.length;
  const gear = canRun && selected.id === 'leaves' ? previewFieldGearCheck(state, eligible, selected.skill,
    {difficulty:24, partial:false}).gearPassive : null;
  const note = observation?.text || state.routeMap.investigation || technique?.text
    || (eligible ? 'Choose a deployed shinobi to examine the selected lead.' : 'No deployed shinobi is available to investigate.');

  useEffect(() => {
    if (report) reportHeading.current?.focus();
  }, [report]);

  useEffect(() => {
    if (!canUseTechnique && techniquePicker.current?.open) techniquePicker.current.close();
  }, [canUseTechnique]);

  return <section className="silverleaf-survey" data-phase={report ? 'report' : 'setup'}>
    <MissionHeading run={run} stage={stage} onPause={onPause} onBingo={onBingo} onWithdraw={onWithdraw}/>
    <div className="layout">
      <section className="hero">
        <span className="hero-frame" aria-hidden="true"/>
        <div className="hero-copy">
          <span className="hero-tag"><b aria-hidden="true">✧</b> {report ? 'Field report' : 'Dawn Clinic · Field survey'}</span>
          <h1 tabIndex={-1} ref={reportHeading}>{report ? 'Survey Complete' : 'Trace the Silverleaf'}</h1>
          <p>{report ? reportSummary : 'Survey the riverbank and carry your findings into the final harvest.'}</p>
        </div>
      </section>
      <CheckCards observations={observations} report={report} selected={selected}
        onSelect={id => setSelection({id, review: Boolean(observations[id])})}/>
      {!report && <Panel type="investigator" title="Investigator">
        {investigator ? <button type="button" className="person" aria-label="Change investigator" aria-haspopup="dialog"
          aria-describedby={investigatorDescription} disabled={Boolean(observation)} onClick={() => investigatorPicker.current.showModal()}>
          <Person run={run} actor={investigator} skill={selected.skill} descriptionId={investigatorDescription}>
            <span className="person-arrow" aria-hidden="true">›</span>
          </Person>
        </button> : observation && <p className="investigator-note">Investigator not recorded.</p>}
        <p className="investigator-note" role="status">{note}</p>
        {gear && <p className="investigator-note" data-field-passive={gear.itemId}>
          <strong>{gear.label}</strong> · {gear.amount > 0 ? `+${gear.amount} percentage points on this check` : 'This check is already at its chance cap'}
        </p>}
        {canUseTechnique && <button type="button" className="investigator-techniques" aria-haspopup="dialog"
          onClick={() => techniquePicker.current.showModal()}>Field techniques <span aria-hidden="true">›</span></button>}
      </Panel>}
      <Findings observations={observations} state={state} report={report}/>
    </div>
    <footer className="actions">
      <p>{report ? `Return to the route and choose a stop at Stage ${stage + 1}.`
        : `${attempted.length} of ${checks.length} checks completed. Record findings whenever you’re ready.`}</p>
      {error && <p className="survey-error" role="alert">{error}</p>}
      {!report && <button type="button" className="action secondary" disabled={Boolean(state.pendingFinds?.length)}
        onClick={onRecord}>Record findings <span aria-hidden="true">→</span></button>}
      <button type="button" className="action primary" disabled={!report && !canRun}
        onClick={report ? onContinue : () => onCheck({mode: selected.id, actorId: eligible.id})}>
        {report ? 'Continue mission' : 'Run check'} <span aria-hidden="true">→</span>
      </button>
    </footer>
    {!report && <>
      <Picker dialog={investigatorPicker} title="Choose investigator">
        <div className="picker-roster">{roster.map(actor => <button type="button" className="person" key={actor.id}
          aria-pressed={actor.id === eligible?.id} onClick={() => {setActor(actor.id); investigatorPicker.current.close();}}>
          <Person run={run} actor={actor} skill={selected.skill}/>
        </button>)}</div>
      </Picker>
      {missionOptions && <Picker dialog={techniquePicker} title="Field techniques" modifier="field-techniques-picker">{missionOptions}</Picker>}
    </>}
  </section>;
}
