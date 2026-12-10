import React, {useId, useLayoutEffect, useMemo, useRef, useState} from 'react';
import FieldPortrait from './FieldPortrait.jsx';
import MissionRankStamp from './MissionRankStamp.jsx';
import {currentCampaignDay} from './campaignCalendar.js';
import {getGeninPortrait} from './geninAssets.js';
import {getMissionResultPose} from './missionResultPoses.js';
import {
  CONTROL_CROSSING_SLIP_CHANCE, FUNDAMENTALS, controlTrainingScore,
  fundamentalChoices, fundamentalMembers, previewFundamental,
} from './fundamentalPractice.js';
import {routeFieldKey, routeFieldState, travelFieldDestination} from './routeFieldState.js';
import {
  controlCandidateForLearner, controlExercisePreview, controlResultTreatment, controlResultVerdict,
  formatControlRange, formatControlValue,
} from './chakraControlPresentation.js';
import './chakra-control.css';

const drills = FUNDAMENTALS.control.options;
const joninId = 'player-jonin';
const art = '/images/chakra-control';
const jadeRing = '/images/ui/seal-archive/jade-ring.webp';
const waypoint = '/images/field-dispatch/nodes/chakra-water-step.webp';
const drillDetails = {
  edge: {tag: 'Safe · Solo', icon: 'edge', note: 'Hold a steady chakra flow from the bank.'},
  crossing: {tag: 'Variable · Solo', icon: 'crossing', note: `${CONTROL_CROSSING_SLIP_CHANCE * 100}% slip chance · Wet feet only, no HP loss.`},
  coached: {tag: 'Learner + coach', icon: 'coaching', note: 'Coach needs 70+ Control and more than the learner.'},
};
const treatments = {
  steady: {art: 'ledger-steady-effects'},
  slipped: {art: 'ledger-slip-effects'},
  practised: {art: 'ledger-practice-effects'},
};
const verdictIcons = {success: 'check', failure: 'cross', complete: 'check', skipped: 'skip'};
const verdictPhases = {success: 'Exercise succeeded', failure: 'Exercise failed', complete: 'Exercise finished', skipped: 'Exercise skipped'};
const glyphs = {
  crest: 'M3 20h18M7 15 3 9m9 4V3m5 12 4-6',
  compass: 'M12 1.5v2m0 17v2m8.5-10.5h2m-21 0h2M16.2 7.7l-2.5 6-5.9 2.6 2.5-6z M12 3.3a8.7 8.7 0 1 1 0 17.4 8.7 8.7 0 0 1 0-17.4z',
  flag: 'M5 21V4c4-4 8 4 14 1v10c-6 3-10-4-14-1',
  book: 'M3 4h7l2 2 2-2h7v14h-7l-2 2-2-2H3zM12 6v14',
  team: 'M9 11c-4 0-4-6 0-6s4 6 0 6zm-6 8v-3c0-4 12-4 12 0v3zm14-8c-2 0-2-5 0-5m1 7c3 0 3 2 3 5',
  check: 'm5 12 4 4 10-10',
  cross: 'M6 6l12 12M18 6 6 18',
  skip: 'M5 6l8 6-8 6V6zm11 0v12',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
};
function Glyph({name}) {
  return <svg className="cc-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={glyphs[name]}/>
  </svg>;
}
const rankFor = (run, id) => id === joninId ? 'Jōnin' : run.squad.find(member => member.id === id)?.rank;
const traineeOf = outcome => outcome?.costs?.[0] ?? outcome?.changes?.[0];
function resultFlavor(outcome, learner, treatment) {
  if (!outcome) return 'Steady your chakra at the river’s edge.';
  if (outcome.skipped) return 'The squad continues along the bank.';
  if (!learner) return outcome.text;
  if (outcome.exercise === 'edge') return `${learner.name} holds a steady flow at the water’s edge.`;
  if (outcome.exercise === 'coached') return `${learner.name} finds a steadier step with guidance.`;
  return treatment === 'slipped' ? `${learner.name} slips into the shallows and resets at the bank.`
    : `${learner.name} holds a steady step across the shallows.`;
}

function stageInfo(run, node, outcome) {
  const map = routeFieldState(run)?.routeMap;
  const completed = map?.visited?.length ?? 0;
  const stages = Math.max(1, ...(map?.nodes ?? []).map(entry => entry.stage));
  const stage = node?.stage ?? Math.max(1, Math.min(stages, completed + (outcome ? 0 : 1)));
  const visited = new Set(map?.visited ?? []);
  const visitedStages = new Set((map?.nodes ?? []).filter(stop => visited.has(stop.id)).map(stop => stop.stage));
  return {completed, stages, stage, visitedStages};
}
function MissionHeading({run, stage, stages, completed, visitedStages, verdict, headingId, location,
  onPause, onBingo, onWithdraw}) {
  const menu = useRef(null);
  const mission = run.missions?.activeMission;
  const day = currentCampaignDay(run);
  const title = verdict?.title ?? 'One More Step';
  const invoke = action => {
    menu.current.open = false;
    action();
  };
  return <header className="cc-topbar">
    <div className="cc-upper">
      <div className="cc-brand"><Glyph name="crest"/> Village in the Dawn <i aria-hidden="true"/> Day {day}</div>
      <span className="cc-ledger-name">Riverbank Ledger</span>
      {(onPause || onBingo || onWithdraw) && <details ref={menu} className="cc-menu">
        <summary aria-label="Mission controls">Mission menu <b aria-hidden="true">···</b></summary>
        <div className="cc-menu-actions">
          {onPause && <button type="button" onClick={() => invoke(onPause)}>Pause</button>}
          {onBingo && <button type="button" onClick={() => invoke(onBingo)}>Bingo Book</button>}
          {onWithdraw && <button type="button" onClick={() => invoke(onWithdraw)}>Withdraw</button>}
        </div>
      </details>}
    </div>
    <div className="cc-title-row">
      <MissionRankStamp rank={mission?.rank}/>
      <div><span className="cc-kicker">Chakra Control{mission?.title && ` · ${mission.title}`}</span><h1 id={headingId}>{title}</h1></div>
      <div className="cc-location"><Glyph name="flag"/><span><b>{location}</b><small>Expected return Day {day + 1}</small></span></div>
    </div>
    <div className="cc-route">
      <span className="cc-route-title"><Glyph name="compass"/> Field route</span>
      <ol aria-label="Route stages" style={{'--cc-stages': stages}}>
        {Array.from({length: stages}, (_, index) => index + 1).map(number => <li key={number}
          aria-current={number === stage ? 'step' : undefined} data-visited={visitedStages.has(number) ? '' : undefined}>{number}</li>)}
      </ol>
      <div className="cc-route-status">
        <span className="cc-phase" data-verdict={verdict?.kind}>
          <Glyph name={verdictIcons[verdict?.kind] ?? 'book'}/>
          {verdict ? verdictPhases[verdict.kind] : 'Practice setup'}
        </span>
        <span className="cc-stage-read"><b>Stage {stage} / {stages}</b><small>{completed} {completed === 1 ? 'stop' : 'stops'} completed</small></span>
      </div>
    </div>
  </header>;
}

function RingPortrait({run, person, className = ''}) {
  return <span className={`cc-ring-portrait ${className}`}>
    <FieldPortrait run={run} actorId={person.id} name={person.name}/>
    <img className="cc-portrait-ring" src={jadeRing} alt="" draggable={false}/>
  </span>;
}

function ResultPortrait({run, learner, treatment}) {
  const student = run.squad.find(member => member.id === learner.id);
  const artSet = student?.visualProfile?.artSetId || student?.visualProfile?.libraryAssetId;
  const crossingActing = artSet === 'nobu' && ['steady', 'slipped'].includes(treatment);
  const custom = crossingActing && `${art}/ledger-sumi-${treatment === 'slipped' ? 'slip' : 'steady'}.webp`;
  const expression = treatment === 'steady' ? getGeninPortrait(student, 'happy') : null;
  const [failed, markFailed] = useState(null);
  const selected = custom || expression;
  if (!selected || failed === selected) return <RingPortrait run={run} person={learner} className="cc-result-portrait"/>;
  if (custom) return <span className="cc-result-portrait cc-acting-portrait">
    <img src={jadeRing} className="cc-portrait-ring" alt="" draggable={false}/>
    <img className="cc-acting-sprite" src={custom} alt="" draggable={false} onError={() => markFailed(custom)}/>
  </span>;
  return <span className="cc-ring-portrait cc-result-portrait">
    <span className="cc-face"><img src={expression} alt="" draggable={false} onError={() => markFailed(expression)}/></span>
    <img className="cc-portrait-ring" src={jadeRing} alt="" draggable={false}/>
  </span>;
}

function CrossingScene({pose, effect, onError}) {
  return <div className="cc-crossing-art" aria-hidden="true">
    <img className="cc-full-body-reflection" src={pose} width="768" height="1152" alt="" draggable={false}/>
    <img className="cc-crossing-water cc-crossing-water-back" src={effect} alt="" draggable={false}/>
    <img className="cc-full-body" src={pose} width="768" height="1152" alt="" draggable={false} onError={onError}/>
    <img className="cc-crossing-water cc-crossing-water-front" src={effect} alt="" draggable={false}/>
  </div>;
}

function Hero({run, outcome, location, treatment, isHerb, verdict}) {
  const learner = traineeOf(outcome);
  const presentation = treatments[treatment];
  const portrait = outcome && learner && presentation;
  const crossing = treatment === 'steady' || treatment === 'slipped';
  const ford = isHerb && crossing;
  const pose = crossing && learner ? getMissionResultPose(run, learner.id, treatment) : null;
  const [failedPose, setFailedPose] = useState(null);
  const fullBody = Boolean(pose && failedPose !== pose);
  const effect = presentation ? `${art}/${presentation.art}.webp` : null;
  return <div className="cc-scene">
    <figure className={`cc-hero${crossing ? ' cc-crossing-hero' : ''}`} data-full-body={fullBody || undefined}>
      <img className="cc-landscape" src={`${art}/${ford ? 'willow-ford' : isHerb ? 'riverbank-ledger' : 'stillwater-crossing'}.webp`} alt="" draggable={false}/>
      {fullBody ? <CrossingScene pose={pose} effect={effect} onError={() => setFailedPose(pose)}/> : portrait && <div className="cc-result-subject" aria-hidden="true">
        <ResultPortrait run={run} learner={learner} treatment={treatment}/>
        <img className="cc-result-effect" src={effect} alt="" draggable={false}/>
      </div>}
      <figcaption className="cc-hero-copy">
        <span className="cc-kicker"><Glyph name="compass"/> {outcome ? 'Field report' : location}</span>
        <b>{portrait ? learner.name : 'Riverbank training ground'}</b>
        <p>{resultFlavor(outcome, learner, treatment)}</p>
      </figcaption>
      {ford && <span className="cc-site-tag">Willow Ford</span>}
      {portrait && verdict && <span className="cc-result-stamp" data-verdict={verdict.kind}>
        <Glyph name={verdictIcons[verdict.kind]}/>{verdict.title}
      </span>}
    </figure>
    <div className="cc-field-note">
      <span className="cc-waypoint"><img src={waypoint} alt="" draggable={false}/></span>
      <div><span className="cc-kicker">{outcome ? 'Field note' : 'Chakra Control drill'}</span>
        <strong>{outcome ? outcome.skipped ? 'No exercise recorded' : 'One drill recorded' : 'One learner, one drill'}</strong>
        <p>{outcome ? outcome.skipped ? 'No gains or costs were recorded.' : 'The ledger records what actually changed.'
          : 'Pick a shinobi and compare the drills. The forecast reflects the trainee you select.'}</p></div>
    </div>
  </div>;
}

function ControlShell({run, node, outcome, verdict, panel, roster, error, onSkip, onBegin, onContinue, ready, ...mission}) {
  const headingId = useId();
  const screen = useRef(null);
  const timing = stageInfo(run, node, outcome);
  const isHerb = routeFieldKey(run) === 'herb';
  // The current Herb and Cat branching contracts are local one-day assignments.
  const location = travelFieldDestination(run) || (isHerb ? 'Silverleaf Stream' : 'Dawn Training Grounds');
  const treatment = controlResultTreatment(outcome);
  // The folio and practice controls can be scrolled on narrow screens. A new
  // activity/report starts at its own heading, not the prior screen's offset.
  useLayoutEffect(() => {
    const root = screen.current;
    if (root) root.scrollIntoView({block: 'start', inline: 'nearest', behavior: 'instant'});
  }, [treatment]);
  return <section ref={screen} className="chakra-control" aria-labelledby={headingId}
    data-phase={outcome?.skipped ? 'skipped' : outcome ? 'result' : 'setup'}
    data-treatment={treatment ?? undefined} data-location={isHerb ? 'silverleaf' : 'training-grounds'}>
    <div className="cc-scene-wash" aria-hidden="true"/>
    {['nw', 'ne', 'sw', 'se'].map(corner => <span key={corner} className={`cc-foliage cc-${corner}`} aria-hidden="true"/>)}
    <MissionHeading run={run} {...timing} {...mission} verdict={verdict} headingId={headingId} location={location}/>
    <div className="cc-layout">
      <Hero run={run} outcome={outcome} treatment={treatment} location={location} isHerb={isHerb} verdict={verdict}/>
      <article className="cc-ledger" aria-label={outcome ? 'Practice record' : 'Practice decisions'}>
        <div className="cc-ledger-ornament" aria-hidden="true"/>
        {panel}
        {error && <p role="alert" className="cc-error">{error}</p>}
        <footer className="cc-actions">
          {outcome ? <p className="cc-return"><Glyph name="flag"/> {timing.stage < timing.stages
            ? `Return to the route · Stage ${timing.stage + 1} / ${timing.stages}` : 'Return to the route'}</p>
            : <button type="button" className="cc-action cc-action--secondary"
              aria-label="Continue onward" aria-description="Skip without gains or costs" onClick={onSkip}>
              Continue onward <small>Skip without gains or costs</small>
            </button>}
          <button type="button" className="cc-action cc-action--primary" disabled={!outcome && !ready}
            onClick={outcome ? onContinue : onBegin}>
            {outcome ? 'Continue mission' : 'Begin practice'} <Glyph name="arrow"/>
          </button>
        </footer>
      </article>
    </div>
    {roster}
  </section>;
}

function Panel({name, title, badge, children}) {
  const headingId = useId();
  return <section className={`cc-panel cc-${name}`} aria-labelledby={headingId}>
    <div className="cc-panel-heading"><h2 id={headingId}>{title}</h2>{badge && <span>{badge}</span>}</div>
    {children}
  </section>;
}

function DrillIcon({exercise}) {
  const detail = drillDetails[exercise];
  return detail && <span className="cc-drill-icon"><img src={`${art}/${detail.icon}.webp`} alt="" draggable={false}/></span>;
}

function ExerciseChoices({exercise, onChange, options, previews, learner}) {
  return <Panel name="exercises" title="Choose an exercise" badge={learner && `For ${learner.name}`}>
    <div className="cc-drills">
      {Object.entries(drills).map(([id, drill]) => {
        const change = previews[id]?.changes?.[0];
        const cost = previews[id]?.costs?.[0];
        const coach = previews[id]?.costs?.[1];
        const available = Boolean(change && cost);
        const tag = !options[id].length ? id === 'coached' ? 'No eligible pair' : 'No eligible learner'
          : available ? drillDetails[id].tag : 'Choose another learner for this drill';
        return <button key={id} type="button" className="cc-drill" aria-pressed={id === exercise}
          data-available={available} onClick={() => onChange(id)}>
          <DrillIcon exercise={id}/>
          <span className="cc-drill-copy"><strong>{drill.title}</strong><small>{tag}</small></span>
          <span className="cc-drill-costs">
            <b>{available ? `${formatControlRange((change.afterMin ?? change.after) - change.before, change.after - change.before)} Control` : 'Unavailable for learner'}</b>
            {available && <span>−{cost.chakra} chakra · +{cost.fatigue} fatigue</span>}
            {coach && <small>Coach −{coach.chakra} chakra · +{coach.fatigue} fatigue</small>}
          </span>
        </button>;
      })}
    </div>
  </Panel>;
}

function PersonCard({run, person, children, subtitle, disabled, selected, onSelect, ...props}) {
  const control = formatControlValue(controlTrainingScore(run, person.id));
  const contents = <>
    <RingPortrait run={run} person={person}/>
    <span className="cc-person-copy">
      <strong>{person.name}</strong><small>{subtitle}</small>
      {control !== null && <span>Control {control}</span>}
      {children}
    </span>
  </>;
  return onSelect ? <button type="button" className="cc-person" disabled={disabled}
    aria-pressed={selected} onClick={onSelect} {...props}>{contents}{selected && <span className="cc-selected-marker">Selected</span>}</button>
    : <div className="cc-person cc-person--saved" {...props}>{contents}</div>;
}

function RosterDock({run, roster, onSelect, selected, learnerChoices, blockReason, coach}) {
  const id = useId();
  const result = !onSelect;
  return <section className="cc-roster" aria-labelledby={id}>
    <div className="cc-roster-heading">
      <Glyph name="team"/><h2 id={id}>{result ? 'Participants' : 'Choose a shinobi'}</h2>
      <span>{result ? 'Recorded' : 'Learner'}</span>
    </div>
    <div className="cc-people" style={{'--cc-people': Math.max(1, Math.min(4, roster.length))}}>
      {roster.map(person => {
        const blocked = !result && !learnerChoices.has(person.id);
        return <PersonCard key={person.id} run={run} person={person} selected={person.id === selected}
          disabled={blocked} subtitle={result ? person.role : rankFor(run, person.id)} onSelect={onSelect && (() => onSelect(person.id))}
          data-role={result ? person.role?.toLowerCase() : undefined}>
          {blocked && <small className="cc-unavailable">{blockReason(person)}</small>}
        </PersonCard>;
      })}
      {!roster.length && <p className="cc-notice">{result ? 'Nobody practiced at this stop.' : 'No available shinobi.'}</p>}
    </div>
    {coach}
  </section>;
}

function ControlCard({label, before, after, low = after, kind}) {
  if (![before, low, after].every(Number.isFinite)) return null;
  const min = formatControlValue(low);
  const max = formatControlValue(after);
  const plannedRange = min !== max;
  return <div className={`cc-value cc-value--${kind}`}>
    <span>{label}</span>
    <strong>{formatControlValue(before)} <i>→</i> {plannedRange ? `${min}–${max}` : max}</strong>
    <b>{formatControlRange(low - before, after - before)}</b>
  </div>;
}

function Values({data, result}) {
  const learner = data.costs?.[0];
  const coach = data.costs?.[1];
  const control = data.changes?.[0];
  if (!learner) return null;
  return <>
    <div className="cc-values">
      {control && <ControlCard label="Control" kind="control" before={control.before} after={control.after}
        low={result ? control.after : control.afterMin ?? control.after}/>}
      <ControlCard label="Chakra" kind="chakra" before={learner.chakraBefore} after={learner.chakraBefore - learner.chakra}/>
      <ControlCard label="Fatigue" kind="fatigue" before={learner.fatigueBefore} after={learner.fatigueBefore + learner.fatigue}/>
    </div>
    {coach && <p className="cc-coach-cost"><b>{coach.name} · Coach</b>
      <span>Chakra {formatControlValue(coach.chakraBefore)} → {formatControlValue(coach.chakraBefore - coach.chakra)}</span>
      <span>Fatigue {formatControlValue(coach.fatigueBefore)} → {formatControlValue(coach.fatigueBefore + coach.fatigue)}</span>
    </p>}
  </>;
}

function Forecast({data, exercise, learner, result = false}) {
  return <Panel name="forecast" title={result ? 'Saved results' : 'Practice forecast'} badge={result ? 'Actual outcome' : learner?.name}>
    <div className="cc-forecast-content" aria-live={result ? 'off' : 'polite'}>
      {result || data.ok ? <Values data={data} result={result}/>
        : <p className="cc-notice">{data.reason || 'Choose an available shinobi.'}</p>}
      {result ? <>
        <p className="cc-notice cc-confirmed"><Glyph name="check"/> Progress and costs saved.</p>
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
  const [selection, setSelection] = useState(() => options.crossing[0] ?? options.edge[0] ?? options.coached[0] ?? {
    mode: 'control', exercise: 'crossing', actorId: '', partnerId: '',
  });
  const coachId = useId();
  const {exercise, actorId, partnerId} = selection;
  const possible = options[exercise];
  const learner = roster.find(person => person.id === actorId);
  const learnerChoices = new Set(possible.map(choice => choice.actorId));
  const coachOptions = possible.filter(choice => choice.actorId === actorId).map(choice => choice.partnerId);
  const eligibleCoaches = roster.filter(person => coachOptions.includes(person.id));
  const previews = useMemo(() => Object.fromEntries(Object.keys(drills).map(drill =>
    [drill, controlExercisePreview(run, options[drill], actorId, partnerId)])), [run, options, actorId, partnerId]);
  const confirmedChoice = controlCandidateForLearner(possible, actorId, partnerId) ?? selection;
  const preview = previews[exercise] ?? previewFundamental(run, confirmedChoice);

  function changeExercise(id) {
    // A drill comparison keeps the current person. The player decides whether to change trainee.
    const next = controlCandidateForLearner(options[id], actorId, partnerId);
    setSelection(next ?? {...selection, exercise: id, partnerId: ''});
  }
  function changeLearner(id) {
    const next = controlCandidateForLearner(possible, id, partnerId);
    if (next) setSelection(next);
  }
  const coach = exercise === 'coached' && <div className="cc-coach-picker">
    <label htmlFor={coachId}>Coach</label>
    <select id={coachId} value={confirmedChoice.partnerId || ''} disabled={!eligibleCoaches.length}
      onChange={event => setSelection({...selection, partnerId: event.target.value})}>
      {!eligibleCoaches.length && <option value="">No qualified coach</option>}
      {eligibleCoaches.map(person => <option key={person.id} value={person.id}>
        {person.name} · Control {formatControlValue(person.stats.Control)}
      </option>)}
    </select>
  </div>;
  return <ControlShell run={run} {...mission}
    onSkip={onSkip} onBegin={() => onConfirm(confirmedChoice)} ready={preview.ok}
    panel={<>
      <ExerciseChoices exercise={exercise} options={options} previews={previews} learner={learner} onChange={changeExercise}/>
      {coach}
      <Forecast data={preview} exercise={exercise} learner={learner}/>
    </>}
    roster={<RosterDock run={run} roster={roster} selected={actorId} learnerChoices={learnerChoices}
      onSelect={changeLearner} blockReason={person => exercise === 'coached' ? 'No eligible coaching pair'
        : previewFundamental(run, {...selection, actorId: person.id}).reason || 'Unavailable for this drill'}/>}/>;
}

function ExerciseVerdict({exercise, verdict}) {
  return <Panel name="exercises" title="Exercise result">
    <div className="cc-result-drill" data-verdict={verdict.kind}>
      {drills[exercise] ? <DrillIcon exercise={exercise}/> :
        <span className="cc-verdict-mark"><Glyph name={verdictIcons[verdict.kind]}/></span>}
      <div className="cc-result-drill-copy">
        <div className="cc-verdict-identity">
          <strong>{drills[exercise]?.title ?? 'Chakra Control'}</strong>
          <span className="cc-verdict-label"><Glyph name={verdictIcons[verdict.kind]}/>{verdict.badge}</span>
        </div>
        <p>{verdict.detail}</p>
        {(verdict.progress || verdict.continues) && <p className="cc-verdict-progress">
          {verdict.progress && <b>{verdict.progress}</b>}
          {verdict.continues && <span>{verdict.continues}</span>}
        </p>}
      </div>
    </div>
  </Panel>;
}

export function ChakraControlOutcome({run, outcome, onContinue, ...mission}) {
  const {exercise} = outcome;
  const verdict = controlResultVerdict(outcome);
  return <ControlShell run={run} {...mission} outcome={outcome} verdict={verdict} onContinue={onContinue}
    panel={<>
      <ExerciseVerdict exercise={exercise} verdict={verdict}/>
      {!outcome.skipped && <Forecast data={outcome} exercise={exercise} result/>}
    </>}
    roster={<RosterDock run={run} roster={outcome.skipped ? [] : outcome.costs ?? []}/>}/>;
}
