import React, {useId, useMemo, useRef, useState} from 'react';
import FieldPortrait from './FieldPortrait.jsx';
import {
  CONTROL_CROSSING_SLIP_CHANCE, FUNDAMENTALS, controlTrainingScore,
  fundamentalChoices, fundamentalMembers, previewFundamental,
} from './fundamentalPractice.js';
import {routeFieldState} from './routeFieldState.js';
import './chakra-control.css';

const drills = FUNDAMENTALS.control.options;
const joninId = 'player-jonin';
const art = '/images/chakra-control';
const drillDetails = {
  edge: {tag: 'Safe · Solo', icon: 'edge', note: 'Practice from the bank with a steady chakra flow.'},
  crossing: {tag: 'Variable · Solo', icon: 'crossing', note: `${CONTROL_CROSSING_SLIP_CHANCE * 100}% slip chance · Wet feet only · No HP loss`},
  coached: {tag: 'Qualified coach', icon: 'coaching', note: 'Coach needs 70+ Control and more Control than the learner.'},
};
const number = value => Number(value.toFixed(2));
const changeLabel = value => value < 0 ? `−${number(Math.abs(value))}` : `+${number(value)}`;
const rankFor = (run, id) => id === joninId ? 'Jōnin' : run.squad.find(member => member.id === id)?.rank;

function Panel({name, title, children}) {
  const headingId = useId();
  return <section className={`cc-panel cc-${name}`} aria-labelledby={headingId}>
    <h2 id={headingId}>{title}</h2>
    {children}
  </section>;
}

function MissionHeading({run, node, outcome, onPause, onBingo, onWithdraw}) {
  const menu = useRef(null);
  const map = routeFieldState(run)?.routeMap;
  const stage = node?.stage ?? Math.max(1, (map?.visited?.length ?? 0) + (outcome ? 0 : 1));
  const stages = Math.max(12, ...(map?.nodes ?? []).map(entry => entry.stage));
  const location = run.missions?.activeMission?.destination || 'Dawn Village';
  const invoke = action => {
    menu.current.open = false;
    action();
  };

  return <header className="cc-topbar">
    <div className="cc-event-title"><b aria-hidden="true">◇</b> Chakra Control</div>
    <div className="cc-route">{location} <b aria-hidden="true">◆</b> Stage {stage} of {stages}</div>
    {(onPause || onBingo || onWithdraw) && <details ref={menu} className="cc-menu">
      <summary title="Mission controls" aria-label="Mission controls">⟲</summary>
      <div className="cc-menu-actions">
        {onPause && <button type="button" onClick={() => invoke(onPause)}>Pause</button>}
        {onBingo && <button type="button" onClick={() => invoke(onBingo)}>Bingo Book</button>}
        {onWithdraw && <button type="button" onClick={() => invoke(onWithdraw)}>Withdraw</button>}
      </div>
    </details>}
  </header>;
}

function slippedDuring(outcome) {
  return outcome.slipped ?? outcome.text?.includes('slips into the shallows');
}

function Hero({outcome}) {
  let title = 'One More Step';
  let description = 'Steady your chakra at the river’s edge.';
  if (outcome?.skipped) {
    title = 'Practice skipped';
    description = 'The squad continues along the bank.';
  } else if (outcome) {
    title = 'Practice complete';
    const learner = outcome.costs?.[0]?.name ?? outcome.changes?.[0]?.name;
    if (learner) {
      description = {
        edge: `${learner} holds a steady flow at the water’s edge.`,
        crossing: slippedDuring(outcome) ? `${learner} slips into the shallows and resets at the bank.`
          : `${learner} holds a steady step across the shallows.`,
        coached: `${learner} finds a steadier step with guidance.`,
      }[outcome.exercise] ?? outcome.text;
    } else if (outcome.text) description = outcome.text;
  }

  return <section className="cc-hero">
    <div className="cc-hero-frame" aria-hidden="true"/>
    <div className="cc-hero-copy">
      <span className="cc-ribbon"><b aria-hidden="true">≈</b>{outcome ? 'Field report' : 'Chakra control drill'}</span>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  </section>;
}

function ControlShell({outcome, children, error, onSkip, onBegin, onContinue, ready, ...mission}) {
  return <section className="chakra-control" data-phase={outcome?.skipped ? 'skipped' : outcome ? 'result' : 'setup'}>
    <MissionHeading {...mission} outcome={outcome}/>
    <div className="cc-layout">
      <Hero outcome={outcome}/>
      {children}
    </div>
    <footer className="cc-actions">
      {outcome ? <p>Return to the route to choose the next stop.</p>
        : <button type="button" className="cc-action cc-action--secondary" onClick={onSkip}>
          Continue onward <span aria-hidden="true">→</span>
        </button>}
      {error && <p role="alert" className="cc-error">{error}</p>}
      <button type="button" className="cc-action cc-action--primary" disabled={!outcome && !ready}
        onClick={outcome ? onContinue : onBegin}>
        {outcome ? 'Continue mission' : 'Begin practice'} <span aria-hidden="true">→</span>
      </button>
    </footer>
  </section>;
}

function DrillIcon({exercise}) {
  const detail = drillDetails[exercise];
  return detail && <span className="cc-drill-icon" aria-hidden="true">
    <img src={`${art}/${detail.icon}.webp`} alt="" draggable={false}/>
  </span>;
}

function ExerciseChoices({exercise, onChange, choices}) {
  return <Panel name="exercises" title="Choose an exercise">
    <div className="cc-drills">
      {Object.entries(drills).map(([id, drill]) => <button key={id} type="button" className="cc-drill"
        aria-pressed={id === exercise} onClick={() => onChange(id)}>
        <DrillIcon exercise={id}/>
        <span className="cc-drill-copy">
          <strong>{drill.title}</strong>
          <small>{choices[id].length ? drillDetails[id].tag : id === 'coached' ? 'No eligible pair' : 'No eligible learner'}</small>
        </span>
        <span className="cc-drill-costs">
          <b>{id === 'crossing' ? '+0.5–2' : changeLabel(drill.gain)} Control</b>
          <span>−{drill.chakra} chakra · +{drill.fatigue} fatigue</span>
          {id === 'coached' && <small>Coach −2 chakra · +1 fatigue</small>}
        </span>
      </button>)}
    </div>
  </Panel>;
}

function PersonCard({run, person, children, subtitle, disabled, selected, onSelect}) {
  const contents = <>
    <FieldPortrait run={run} actorId={person.id} name={person.name}/>
    <span className="cc-person-copy">
      <strong>{person.name}</strong><small>{subtitle}</small>{children}
    </span>
  </>;
  return onSelect ? <button type="button" className="cc-person" disabled={disabled}
    aria-pressed={selected} onClick={onSelect}>{contents}</button>
    : <div className="cc-person cc-person--saved">{contents}</div>;
}

function ControlCard({label, before, after, low = after, kind}) {
  if (![before, low, after].every(Number.isFinite)) return null;
  const plannedRange = number(low) !== number(after);
  return <div className={`cc-value cc-value--${kind}`}>
    <span>{label}</span>
    <strong>{number(before)} <i>→</i> {plannedRange ? `${number(low)}–${number(after)}` : number(after)}</strong>
    <b>{changeLabel(low - before)}{plannedRange && `–${number(after - before)}`}</b>
  </div>;
}

function Values({data, result}) {
  const learner = data.costs?.[0];
  const coach = data.costs?.[1];
  const control = data.changes?.[0];
  if (!learner) return null;
  return <>
    <div className="cc-values">
      {control && <ControlCard label="Chakra control" kind="control" before={control.before} after={control.after}
        low={result ? control.after : control.afterMin ?? control.after}/>}
      <ControlCard label="Chakra" kind="chakra" before={learner.chakraBefore} after={learner.chakraBefore - learner.chakra}/>
      <ControlCard label="Fatigue" kind="fatigue" before={learner.fatigueBefore} after={learner.fatigueBefore + learner.fatigue}/>
    </div>
    {coach && <p className="cc-coach-cost"><b>{coach.name} · Coach</b>
      <span>Chakra {number(coach.chakraBefore)} → {number(coach.chakraBefore - coach.chakra)}</span>
      <span>Fatigue {number(coach.fatigueBefore)} → {number(coach.fatigueBefore + coach.fatigue)}</span>
    </p>}
  </>;
}

function Forecast({data, exercise, result = false}) {
  const label = result ? 'Saved results' : 'Practice forecast';
  return <Panel name="forecast" title={label}>
    <div className="cc-ripple-seal" aria-hidden="true"/>
    <div className="cc-forecast-content" aria-live={result ? 'off' : 'polite'}>
      {result || data.ok ? <Values data={data} result={result}/>
        : <p className="cc-notice">{data.reason || 'Choose an available shinobi.'}</p>}
      {result ? <>
        <p className="cc-notice"><span aria-hidden="true">✓</span> Progress and costs saved.</p>
        {data.milestone?.text && <p className="cc-milestone"><b>{data.milestone.name}</b> {data.milestone.text}</p>}
      </> : <>
        <p className="cc-notice"><span aria-hidden="true">◇</span> {drillDetails[exercise].note}</p>
        <p className="cc-growth-note">Gains depend on mission rank and the learner’s Control ceiling.</p>
      </>}
    </div>
  </Panel>;
}

const choiceOrder = (first, second) => Number(first.id === joninId) - Number(second.id === joninId);
const optionOrder = (first, second) => Number(first.actorId === joninId) - Number(second.actorId === joninId);
export default function ChakraControl({run, onConfirm, onSkip, ...mission}) {
  const roster = useMemo(() => fundamentalMembers(run).sort(choiceOrder), [run]);
  const options = useMemo(() => Object.fromEntries(Object.keys(drills).map(exercise =>
    [exercise, fundamentalChoices(run, 'control', exercise).sort(optionOrder)])), [run]);
  const defaultChoice = options.crossing[0] ?? options.edge[0] ?? options.coached[0];
  const [selection, setSelection] = useState(() => defaultChoice || {
    mode: 'control', exercise: 'crossing', actorId: '', partnerId: '',
  });
  const coachId = useId();
  const {exercise, actorId, partnerId} = selection;
  const possible = options[exercise];
  const learnerChoices = new Set(possible.map(choice => choice.actorId));
  const coachOptions = possible.filter(choice => choice.actorId === actorId).map(choice => choice.partnerId);
  const eligibleCoaches = roster.filter(person => coachOptions.includes(person.id));
  const preview = previewFundamental(run, selection);

  function changeExercise(id) {
    const candidates = options[id];
    const next = candidates.find(choice => choice.actorId === actorId && choice.partnerId === partnerId)
      ?? candidates.find(choice => choice.actorId === actorId) ?? candidates[0];
    setSelection(next ?? {...selection, exercise: id, partnerId: ''});
  }

  function changeLearner(id) {
    const available = possible.filter(choice => choice.actorId === id);
    setSelection(available.find(choice => choice.partnerId === partnerId) ?? available[0]);
  }

  return <ControlShell run={run} {...mission} onSkip={onSkip} onBegin={() => onConfirm(selection)} ready={preview.ok}>
    <ExerciseChoices exercise={exercise} choices={options} onChange={changeExercise}/>
    <Panel name="roster" title="Choose a shinobi">
      <div className="cc-people" style={{'--cc-people': Math.max(1, Math.min(4, roster.length))}}>
        {roster.map(person => {
          const control = controlTrainingScore(run, person.id);
          const rank = rankFor(run, person.id);
          const blocked = !learnerChoices.has(person.id);
          const reason = blocked && (exercise === 'coached' ? 'No eligible coaching pair'
            : previewFundamental(run, {...selection, actorId: person.id}).reason);
          return <PersonCard key={person.id} run={run} person={person} selected={actorId === person.id} disabled={blocked}
            subtitle={[Number.isFinite(control) ? `Control ${number(control)}` : null, rank].filter(Boolean).join(' · ')}
            onSelect={() => changeLearner(person.id)}>
            {blocked && <small className="cc-unavailable">{reason || 'Unavailable for this drill'}</small>}
          </PersonCard>;
        })}
        {!roster.length && <p className="cc-notice">No available shinobi.</p>}
      </div>
      {exercise === 'coached' && <div className="cc-coach-picker">
        <label htmlFor={coachId}>Coach</label>
        <select id={coachId} value={partnerId || ''} disabled={!eligibleCoaches.length}
          onChange={event => setSelection({...selection, partnerId: event.target.value})}>
          {!eligibleCoaches.length && <option value="">No qualified coach</option>}
          {eligibleCoaches.map(person => <option key={person.id} value={person.id}>
            {person.name} · Control {number(person.stats.Control)}
          </option>)}
        </select>
      </div>}
    </Panel>
    <Forecast data={preview} exercise={exercise}/>
  </ControlShell>;
}

export function ChakraControlOutcome({run, outcome, onContinue, ...mission}) {
  const {exercise} = outcome;
  const detail = exercise === 'crossing' ? slippedDuring(outcome) ? 'Slipped in the shallows · No HP lost'
    : 'Steady crossing · No HP lost' : exercise === 'coached' ? 'Guided practice' : 'Steady footing at the bank';
  return <ControlShell run={run} {...mission} outcome={outcome} onContinue={onContinue}>
    {outcome.skipped ? <Panel name="forecast" title="Drill skipped">
      <p className="cc-notice">No progress or costs were recorded.</p>
    </Panel> : <>
      <Panel name="roster" title="Participants">
        <div className="cc-people">
          {(outcome.costs ?? []).map(person => <PersonCard key={person.id} run={run} person={person} subtitle={person.role}/>)}
        </div>
      </Panel>
      <Panel name="exercises" title="Exercise completed">
        <div className="cc-result-drill">
          <DrillIcon exercise={exercise}/>
          <div><strong>{drills[exercise]?.title ?? 'Chakra Control'}</strong><p>{detail}</p></div>
        </div>
        {outcome.text && <p className="cc-result-note">{outcome.text}</p>}
      </Panel>
      <Forecast data={outcome} exercise={exercise} result/>
    </>}
  </ControlShell>;
}
