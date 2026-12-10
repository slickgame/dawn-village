import React, {useId, useMemo, useRef, useState} from 'react';
import FieldPortrait from './FieldPortrait.jsx';
import {routeFieldState} from './routeFieldState.js';
import {THROWING_FAMILIARITY_CAP} from './throwingFamiliarity.js';
import {
  previewTargetPractice, targetPracticeChoices, targetPracticeMembers,
  targetPracticeTechniques, TARGET_PRACTICE_EXERCISES, TARGET_PRACTICE_TOOLS,
} from './targetPractice.js';
import './target-practice.css';

const toolArt = '/images/target-practice';
const joninId = 'player-jonin';
const rankOf = (run, id) => id === joninId ? 'Jōnin' : run.squad.find(person => person.id === id)?.rank;
const toolCount = (person, tool) => Number(person?.supplies?.[tool] || 0);
const capMarker = '◇';

function exerciseSummary(id, exercise) {
  if (id === 'learn') return 'Requirements and costs vary';
  const {gain, fatigue, tools, winnerBonus, relationship} = exercise;
  if (relationship) {
    const outcome = id === 'pair' ? 'rapport' : 'rivalry';
    return `Pair · +${gain}${winnerBonus ? `–${gain + winnerBonus}` : ''} each · ${Math.round(relationship.chance * 100)}% ${outcome}`;
  }
  return `Solo · +${gain} familiarity · ${fatigue} fatigue · ${tools} tool`;
}

function Panel({name, title, detail, children}) {
  const headingId = useId();
  return <section className={`tp-panel tp-${name}`} aria-labelledby={headingId}>
    <h2 className="tp-panel-title" id={headingId}>{title}{detail && <small>{detail}</small>}</h2>
    {children}
  </section>;
}

function ToolIcon({tool}) {
  return <span className="tp-tool-icon" aria-hidden="true">
    <img src={`${toolArt}/${tool.toLowerCase()}.webp`} alt="" draggable={false}/>
  </span>;
}

function SignedNumber({value}) {
  return value >= 0 ? `+${value}` : `−${Math.abs(value)}`;
}

function Metric({label, before, after, afterMin = after, unit = '', kind}) {
  if (![before, after].every(Number.isFinite)) return null;
  return <div className="tp-metric">
    <div className="tp-metric-label">{label}</div>
    <div className="tp-metric-value">
      <strong>{before}{unit} <i>→</i> {afterMin === after ? after : `${afterMin}–${after}`}{unit}</strong>
      <span className={`tp-delta tp-delta--${kind}`}>
        <SignedNumber value={afterMin - before}/>{afterMin !== after && <>–<SignedNumber value={after - before}/></>}
      </span>
    </div>
  </div>;
}

function Metrics({data, result = false}) {
  const costs = data.costs ?? [];
  return <div className={`tp-values${costs.length > 1 ? ' tp-values--paired' : ''}`}>
    {costs.map(cost => {
      const gains = (data.changes ?? []).filter(change => change.id === cost.id);
      return <div className="tp-actor-values" key={cost.id}>
        {costs.length > 1 && <h3>{cost.name} <small>{cost.role}</small></h3>}
        {gains.map(change => <Metric key={change.label} label={change.label} before={change.before}
          after={change.after} afterMin={result ? change.after : change.afterMin} unit={data.learning ? '%' : ''} kind="gain"/>)}
        {Boolean(cost.fatigue) && <Metric label="Fatigue" before={cost.fatigueBefore}
          after={cost.fatigueBefore + cost.fatigue} kind="fatigue"/>}
        {Boolean(cost.chakra) && <Metric label="Chakra" before={cost.chakraBefore}
          after={cost.chakraBefore - cost.chakra} kind="chakra"/>}
        {Boolean(cost.toolsSpent) && <Metric label={`${data.tool} in kit`}
          before={cost.toolsBefore} after={cost.toolsAfter} kind="tools"/>}
      </div>;
    })}
    {costs.length === 0 && <p className="tp-note">No changes recorded.</p>}
  </div>;
}

function Relationships({outcome}) {
  const relations = outcome.relationships ?? [];
  if (!relations.length) return null;
  return <div className="tp-relationships">
    <h3>Relationship changes</h3>
    <ul>{relations.map(relation => <li key={`${relation.from}-${relation.toward}`}>
      <span>{relation.from} toward {relation.toward}</span>
      <div>{relation.changes.map(change => <b key={change.label}>
        {change.label} <SignedNumber value={change.after - change.before}/>
      </b>)}</div>
    </li>)}</ul>
  </div>;
}

function Masthead({run, node, outcome, onPause, onWithdraw, onBingo}) {
  const menu = useRef(null);
  const map = routeFieldState(run)?.routeMap;
  const stage = node?.stage ?? ((map?.visited?.length ?? 0) + (outcome ? 0 : 1));
  const stages = Math.max(12, ...(map?.nodes ?? []).map(entry => entry.stage));
  const location = run.missions?.activeMission?.destination || 'Dawn Village';

  function act(callback) {
    menu.current.open = false;
    callback();
  }

  return <header className="tp-masthead">
    <div className="tp-event-label"><span aria-hidden="true">{capMarker}</span> Throwing Practice</div>
    <div className="tp-stage">{location} <b aria-hidden="true">◆</b> Stage {stage} of {stages}</div>
    {(onPause || onWithdraw || onBingo) && <details ref={menu} className="tp-menu">
      <summary title="Mission controls" aria-label="Mission controls">⟲</summary>
      <div className="tp-menu-actions">
        {onPause && <button type="button" onClick={() => act(onPause)}>Pause</button>}
        {onBingo && <button type="button" onClick={() => act(onBingo)}>Bingo Book</button>}
        {onWithdraw && <button type="button" onClick={() => act(onWithdraw)}>Withdraw</button>}
      </div>
    </details>}
  </header>;
}

function Hero({outcome}) {
  const skipped = Boolean(outcome?.skipped);
  const result = Boolean(outcome);
  const title = skipped ? ['Practice', 'Skipped'] : outcome?.learned ? ['Technique', 'Learned']
    : result ? ['Practice', 'Complete'] : ['Target', 'Practice'];
  const participant = outcome?.costs?.filter(cost => cost.role !== 'Tutor');
  const line = skipped ? 'The squad moves on.' : outcome?.learned ? outcome.technique
    : outcome?.learning ? `A session at the range for ${outcome.technique}.`
      : result ? participant?.length === 1 ? `${participant[0].name} has finished at the range.` : 'The shinobi have finished at the range.'
      : 'A weathered target stands beside the stream.';
  return <section className="tp-hero">
    <div className="tp-hero-border" aria-hidden="true"/>
    <div className="tp-hero-copy">
      <span className="tp-ribbon"><span aria-hidden="true">{capMarker}</span> {result ? 'Field Report' : 'Field Drill'}</span>
      <h1>{title[0]}<br/>{title[1]}</h1>
      <p>{line}</p>
    </div>
  </section>;
}

function Shell({children, outcome, error, onSkip, onConfirm, onContinue, canConfirm, ...mission}) {
  return <section className="target-practice" data-phase={outcome?.skipped ? 'skipped' : outcome ? 'result' : 'setup'}>
    <Masthead {...mission} outcome={outcome}/>
    <div className="tp-layout">
      <Hero outcome={outcome}/>
      {children}
    </div>
    <footer className="tp-footer">
      {outcome
        ? <p>{error || 'Return to the route to choose your next stop.'}</p>
        : <button className="tp-action tp-action--secondary" type="button" onClick={onSkip}>
          Continue onward <span aria-hidden="true">→</span>
        </button>}
      {error && !outcome && <p className="tp-error" role="alert">{error}</p>}
      <button className="tp-action tp-action--primary" type="button" disabled={!outcome && !canConfirm}
        onClick={outcome ? onContinue : onConfirm}>
        {outcome ? 'Continue mission' : 'Begin practice'} <span aria-hidden="true">→</span>
      </button>
    </footer>
  </section>;
}

function PersonCard({run, person, detail, onClick, disabled, selected}) {
  const rank = rankOf(run, person.id);
  const content = <>
    <FieldPortrait run={run} actorId={person.id} name={person.name}/>
    <span className="tp-choice-copy">
      <strong>{person.name}</strong>
      <small>{[detail, rank].filter(Boolean).join(' · ')}</small>
    </span>
  </>;
  return onClick
    ? <button type="button" className="tp-roster-choice" disabled={disabled}
      aria-pressed={selected} onClick={onClick}>{content}</button>
    : <div className="tp-roster-choice" data-selected="true">{content}</div>;
}

function ToolCard({tool, detail, onClick, disabled, selected}) {
  const content = <>
    <ToolIcon tool={tool}/>
    <span className="tp-choice-copy"><strong>{tool}</strong><small>{detail}</small></span>
  </>;
  return onClick
    ? <button type="button" className="tp-tool-choice" disabled={disabled}
      aria-pressed={selected} onClick={onClick}>{content}</button>
    : <div className="tp-tool-choice" data-selected="true">{content}</div>;
}

function Requirements({lesson}) {
  return <ul className="tp-requirements">
    {lesson.requirements.map((requirement, index) => <li key={`${requirement.label}-${index}`}
      data-met={requirement.met}>
      <span aria-label={requirement.met ? 'Met' : 'Unmet'}>{requirement.met ? '✓' : '◇'}</span>
      {requirement.label}
    </li>)}
  </ul>;
}

function TechniquePicker({dialog, options, current, onSelect, tool}) {
  const headingId = useId();
  return <dialog className="tp-dialog" ref={dialog} aria-labelledby={headingId}>
    <header>
      <h2 id={headingId}>{tool} techniques</h2>
      <button type="button" className="tp-dialog-close" aria-label="Close technique list"
        onClick={() => dialog.current.close()}>×</button>
    </header>
    <div className="tp-techniques">
      {options.map(option => <section className="tp-technique-entry" key={option.label}>
        <button type="button" aria-pressed={option.label === current} onClick={() => onSelect(option.label)}>
          <span className="tp-choice-copy"><strong>{option.label}</strong>
            <small>{option.rank && `${option.rank}-rank · `}{option.requiresTutor ? 'Tutored study' : 'Self-directed study'}</small>
          </span>
          <span className="tp-technique-status" data-met={option.ok}>
            {option.alreadyKnown ? 'Already known' : option.ok ? 'Ready' : 'Requirements'}
          </span>
        </button>
        {!option.alreadyKnown && <p className="tp-lesson-cost">
          +{option.lessonGain} learning points · {option.chakra} chakra · {option.fatigue} fatigue · {option.toolsSpent} {tool.toLowerCase()} spent
        </p>}
        <Requirements lesson={option}/>
      </section>)}
      {!options.length && <p className="tp-note">Choose a shinobi with a carried tool.</p>}
    </div>
  </dialog>;
}

export default function TargetPractice({run, onConfirm, onSkip, ...mission}) {
  const roster = useMemo(() => targetPracticeMembers(run)
    .sort((first, second) => (first.id === joninId) - (second.id === joninId)), [run]);
  const choices = useMemo(() => Object.fromEntries(Object.keys(TARGET_PRACTICE_EXERCISES).map(exercise =>
    [exercise, targetPracticeChoices(run, exercise)])), [run]);
  const defaultChoice = choices.accuracy.find(option => option.actorId !== joninId) || choices.accuracy[0];
  const [selection, setSelection] = useState(() => defaultChoice || {
    mode:'throwing', exercise:'accuracy', actorId:'', partnerId:'', tool:TARGET_PRACTICE_TOOLS[0], technique:'',
  });
  const [slot, setSlot] = useState('actorId');
  const dialog = useRef(null);
  const isStudy = selection.exercise === 'learn';
  const lessons = useMemo(() => isStudy ? targetPracticeTechniques(run, {
    actorId:selection.actorId, tool:selection.tool, partnerId:selection.partnerId,
  }) : [], [run, isStudy, selection.actorId, selection.tool, selection.partnerId]);
  const lesson = lessons.find(option => option.label === selection.technique) || lessons.find(option => option.ok) || lessons[0];
  const hasPartner = Boolean(isStudy ? lesson?.requiresTutor : TARGET_PRACTICE_EXERCISES[selection.exercise].roles.length > 1);
  const choice = {...selection, partnerId:hasPartner ? selection.partnerId : '', technique:lesson?.label || ''};
  const preview = previewTargetPractice(run, choice);

  function chooseTool(tool) {
    const candidates = choices[selection.exercise].filter(candidate => candidate.tool === tool);
    const possible = candidate => roster.find(person => person.id === candidate.actorId)?.id !== joninId;
    const preferred = candidates.find(candidate => candidate.actorId === selection.actorId &&
      candidate.technique === selection.technique) || candidates.find(candidate => candidate.actorId === selection.actorId)
      || candidates.find(possible) || candidates[0];
    setSelection(preferred || {...selection, tool, actorId:roster.find(person => toolCount(person, tool))?.id || '',
      partnerId:'', technique:''});
    setSlot('actorId');
  }

  function chooseExercise(exercise) {
    const candidates = choices[exercise].filter(candidate => candidate.tool === selection.tool && candidate.actorId === selection.actorId);
    const compatible = candidates.find(candidate => candidate.partnerId === selection.partnerId) || candidates[0];
    setSelection(compatible || {...selection, exercise, partnerId:'', technique:''});
    setSlot('actorId');
  }

  function choosePerson(personId) {
    if (slot === 'partnerId') {
      setSelection({...selection, partnerId:personId, technique:lesson?.label || ''});
      return;
    }
    const candidates = choices[selection.exercise].filter(candidate => candidate.tool === selection.tool && candidate.actorId === personId);
    const compatible = candidates.find(candidate => candidate.partnerId === selection.partnerId && candidate.technique === lesson?.label)
      || candidates.find(candidate => candidate.technique === lesson?.label) || candidates[0];
    setSelection(compatible || {...selection, actorId:personId, partnerId:'', technique:lesson?.label || ''});
    if (hasPartner) setSlot('partnerId');
  }

  function chooseTechnique(label) {
    const compatible = choices.learn.find(candidate => candidate.actorId === selection.actorId &&
      candidate.tool === selection.tool && candidate.technique === label);
    setSelection(compatible || {...selection, technique:label, partnerId:''});
    setSlot('actorId');
    dialog.current.close();
  }

  function participantStatus(person) {
    const stock = toolCount(person, selection.tool);
    const familiarity = person.familiarities[selection.tool];
    if (hasPartner && slot === 'partnerId') {
      const allowed = person.id !== selection.actorId && choices[selection.exercise].some(option =>
        option.tool === selection.tool && option.actorId === selection.actorId &&
        option.partnerId === person.id && (!isStudy || option.technique === lesson?.label));
      return {disabled:!allowed, detail:person.id === selection.actorId ? 'Already selected'
        : allowed ? hasPartner && isStudy ? 'Qualified tutor' : `${selection.tool} ×${stock}`
          : isStudy ? 'Does not meet tutor requirements' : !stock ? `No ${selection.tool.toLowerCase()}` : 'Unavailable for this pairing'};
    }
    const atCap = !isStudy && !hasPartner && familiarity >= THROWING_FAMILIARITY_CAP;
    const shortfall = !isStudy && !hasPartner && !atCap ? previewTargetPractice(run, {...choice, actorId:person.id}).reason : '';
    return {disabled:!stock || atCap || Boolean(shortfall), detail:!stock ? `No ${selection.tool.toLowerCase()}`
      : atCap ? 'Familiarity cap reached' : shortfall || `${selection.tool} ×${stock} · ${familiarity} familiarity`};
  }

  const currentSlot = hasPartner ? slot : 'actorId';
  const selectedActor = roster.find(person => person.id === choice.actorId);
  const selectedPartner = roster.find(person => person.id === choice.partnerId);
  const needed = TARGET_PRACTICE_EXERCISES[selection.exercise].tools;
  const tooFewForPair = hasPartner && !isStudy && roster.filter(person => toolCount(person, selection.tool) >= needed).length < 2;
  return <Shell run={run} {...mission} onSkip={onSkip} onConfirm={() => onConfirm(choice)} canConfirm={preview.ok}>
    <Panel name="tools" title="Choose a tool" detail="From deployed kits">
      <div className="tp-tool-list">
        {TARGET_PRACTICE_TOOLS.map(tool => {
          const carriers = roster.filter(person => toolCount(person, tool)).length;
          return <ToolCard key={tool} tool={tool} detail={carriers ? `${carriers} carrying` : 'None carried'}
            disabled={!carriers} selected={tool === selection.tool} onClick={() => chooseTool(tool)}/>;
        })}
      </div>
    </Panel>
    <Panel name="roster" title="Choose a shinobi">
      {hasPartner && <div className="tp-slots" aria-label="Choose participant role">
        <button type="button" aria-pressed={currentSlot === 'actorId'} onClick={() => setSlot('actorId')}>
          <small>Learner</small><strong>{selectedActor?.name || 'Choose'}</strong>
        </button>
        <button type="button" aria-pressed={currentSlot === 'partnerId'} onClick={() => setSlot('partnerId')}>
          <small>{isStudy ? 'Tutor' : 'Partner'}</small><strong>{selectedPartner?.name || 'Choose'}</strong>
        </button>
      </div>}
      <div className="tp-roster-list">
        {roster.map(person => <PersonCard key={person.id} person={person} run={run}
          {...participantStatus(person)} selected={choice[currentSlot] === person.id} onClick={() => choosePerson(person.id)}/>)}
        {!roster.length && <p className="tp-note">No available shinobi.</p>}
      </div>
    </Panel>
    <Panel name="exercises" title="Choose an exercise">
      <div className="tp-exercise-list">
        {Object.entries(TARGET_PRACTICE_EXERCISES).map(([id, exercise]) => <button key={id}
          type="button" className="tp-exercise-choice" aria-pressed={selection.exercise === id} onClick={() => chooseExercise(id)}>
          <span aria-hidden="true">{selection.exercise === id ? '◆' : capMarker}</span>
          <span className="tp-choice-copy"><strong>{exercise.title}</strong><small>{exerciseSummary(id, exercise)}</small></span>
        </button>)}
      </div>
      {isStudy && <button className="tp-select-technique" type="button" aria-haspopup="dialog" onClick={() => dialog.current.showModal()}>
        {lesson?.label || 'Choose a technique'} <span aria-hidden="true">›</span>
      </button>}
    </Panel>
    <Panel name="summary" title="Practice forecast">
      <div className="tp-forecast" aria-live="polite">
        {preview.ok ? <>
          <Metrics data={preview}/>
          {Boolean(preview.relationshipChance) && <p className="tp-note">
            {Math.round(preview.relationshipChance * 100)}% chance of {preview.relationshipLabel.toLowerCase()}.
          </p>}
        </> : <>
          <p className="tp-blocked">{tooFewForPair ? `Two shinobi need ${needed} carried ${selection.tool.toLowerCase()} each.`
            : preview.reason || 'Choose an exercise and an available shinobi.'}</p>
          {lesson && <Requirements lesson={lesson}/>}
        </>}
      </div>
    </Panel>
    <TechniquePicker dialog={dialog} options={lessons} current={lesson?.label} onSelect={chooseTechnique} tool={selection.tool}/>
  </Shell>;
}

export function TargetPracticeOutcome({run, outcome, onContinue, ...mission}) {
  const exercise = TARGET_PRACTICE_EXERCISES[outcome.exercise];
  const costs = outcome.costs ?? [];
  const spent = costs.reduce((total, cost) => total + (cost.toolsSpent || 0), 0);
  const firstCount = costs[0]?.toolsAfter;
  const toolDetail = costs.length === 1 && Number.isFinite(firstCount)
    ? `${firstCount} in kit` : costs.length > 1 ? `${costs.length} participants` : 'Used in practice';
  return <Shell run={run} {...mission} outcome={outcome} onContinue={onContinue}>
    {outcome.skipped ? null : <>
      <Panel name="summary" title="Saved results">
        <span className="tp-result-seal" aria-hidden="true"/>
        <div className="tp-forecast">
          <Metrics data={outcome} result/>
          <Relationships outcome={outcome}/>
          <p className="tp-note">Progress and costs saved.</p>
        </div>
      </Panel>
      <Panel name="roster" title={costs.length > 1 ? 'Participants' : 'Participant'}>
        <div className="tp-roster-list">
          {costs.map(person => <PersonCard key={person.id} person={person} run={run}
            detail={costs.length > 1 ? person.role : exercise?.title}/>)}
        </div>
      </Panel>
      <Panel name="exercises" title="Drill completed">
        <h3 className="tp-result-drill">{outcome.technique || exercise?.title || 'Target Practice'}</h3>
        {outcome.text && <p className="tp-outcome-copy">{outcome.text}</p>}
      </Panel>
      <Panel name="tools" title="Tool used">
        {outcome.tool && <ToolCard tool={outcome.tool} detail={toolDetail}/>}
        <p className="tp-note">{spent ? `${spent} ${outcome.tool?.toLowerCase()} spent.` : 'No tools spent.'}</p>
      </Panel>
    </>}
  </Shell>;
}
