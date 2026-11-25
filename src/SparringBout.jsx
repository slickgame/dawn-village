import React, {useId, useMemo, useRef, useState} from 'react';
import FieldPortrait from './FieldPortrait.jsx';
import {fieldLearners} from './fieldPractice.js';
import {getGeninAsset} from './geninAssets.js';
import {ROUTE_STAGES} from './missionRoute.js';
import {pairedChoices, previewPairedPractice} from './pairedFieldPractice.js';
import {routeFieldKey, routeFieldState} from './routeFieldState.js';
import {coachingLevel, SPARRING_EXERCISES} from './sparringPractice.js';
import './sparring-bout.css';

const artRoot = '/images/sparring';
const joninId = 'player-jonin';
const joninPortrait = new URL('../Jonin/Player_Jonin_Game_Ready_Assets/portraits/jonin_portrait_neutral.png', import.meta.url).href;
const customPoses = {
  kaori: {file: 'kaori.webp', faces: 'right'},
  toma: {file: 'toma.webp', faces: 'right'},
  sora: {file: 'sora.webp', faces: 'right'},
  kohana: {file: 'kohana.webp', faces: 'right'},
  nobu: {file: 'nobu.webp', faces: 'right'},
  kiko: {file: 'kiko.webp', faces: 'right'},
  sade: {file: 'sade.webp', faces: 'right'},
  ren: {file: 'marek.webp', faces: 'right'},
  minori: {file: 'asha.webp', faces: 'left'},
};
const sideStances = {
  kiko:'/Kiko/Kiko_Game_Ready_Assets/battle_front/kiko_battle_side_idle.png',
  minori:'/Minori/Minori_Renamed_Game_Assets/07_minori_side_combat_idle_pose.png',
  nobu:'/Nobu/Nobu_Game_Ready_Assets/battle_front/nobu_battle_front_side_combat_idle.png',
  sade:'/Sade/Sade_Game_Ready_Assets/battle_front/battle_side_idle.png',
};
const rightFacingCombat = new Set(['kaori', 'kiko', 'kohana', 'minori', 'nobu']);
const exercises = Object.entries(SPARRING_EXERCISES);
const activityMark = '❖';

function figureArt(run, actor) {
  if (!actor) return [];
  if (actor.id === joninId) return [
    {src:`${artRoot}/jonin-coach.webp`, faces:'right', kind:'dedicated', artId:'jonin'},
    {src:'/images/squad-instruction/ren-mentor.webp', faces:'right', kind:'dedicated', artId:'jonin'},
    {src:joninPortrait, kind:'portrait', artId:'jonin'},
  ];
  const student = run.squad.find(member => member.id === actor.id);
  const artId = student?.visualProfile?.artSetId || student?.visualProfile?.libraryAssetId;
  const custom = Object.hasOwn(customPoses, artId) ? customPoses[artId] : null;
  const side = Object.hasOwn(sideStances, artId) ? `/assets/genin${sideStances[artId]}` : null;
  return [
    custom && {src:`${artRoot}/${custom.file}`, faces:custom.faces, kind:'dedicated', artId},
    {src:side || getGeninAsset(student, 'fullBody', 'idle'), faces:rightFacingCombat.has(artId) ? 'right' : 'left', kind:'combat', artId},
    {src:getGeninAsset(student), kind:'portrait', artId},
  ].filter(entry => entry?.src);
}

function StanceImage({poses, side}) {
  const [index, setIndex] = useState(0);
  const pose = poses[index];
  if (!pose) return null;
  const mirror = pose.faces && pose.faces === side;
  return <img className="stance" src={pose.src} alt="" draggable={false}
    data-kind={pose.kind} data-art={pose.artId} data-mirror={mirror || undefined}
    onError={() => setIndex(index + 1)} />;
}

function PairFigure({run, person, side}) {
  const poses = figureArt(run, person);
  return <div className={`figure ${side}`} aria-hidden="true">
    {poses.length > 0 && <StanceImage key={poses[0].src} poses={poses} side={side} />}
  </div>;
}

function PairBanner({person, label, index, onChange}) {
  return <article className={`pair person-${index}${person ? '' : ' empty'}`}>
    <div><small className="role">{label}</small><h3>{person?.name || 'Choose a shinobi'}</h3></div>
    {onChange && <button className="change" type="button" aria-haspopup="dialog"
      aria-label={person ? `Change ${label.toLowerCase()}: ${person.name}` : `Select ${label.toLowerCase()}`}
      onClick={onChange}>{person ? 'Change' : 'Select'} <span aria-hidden="true">›</span></button>}
  </article>;
}

function ExerciseOptions({active, choices, onSelect}) {
  return <section className="exercise-section">
    <h2>Choose an exercise</h2>
    <div className="exercises">
      {exercises.map(([id, spec]) => {
        const [gains, fatigue] = spec.summary.split(' · ');
        const unavailable = !choices[id].length;
        const risk = id === 'hard' ? '20% glancing-hit chance per student · 3% max HP on a hit, rounded up'
          : id === 'coached' ? 'Qualified deployed Jōnin required' : 'No injury risk';
        return <button key={id} type="button" className={`exercise${active === id ? ' selected' : ''}`}
          disabled={unavailable} aria-pressed={active === id} onClick={() => onSelect(id)}>
          <strong>{spec.title}</strong><span>{gains} <i>·</i> {fatigue}</span>
          <small>{risk}{unavailable && ' · Unavailable'}</small>
        </button>;
      })}
    </div>
  </section>;
}

const range = (lower, upper) => lower === upper ? upper : `${lower}–${upper}`;

function ForecastStat({kind, label, before, minimum, maximum}) {
  const delta = range(minimum, maximum);
  return <div className={`stat ${kind}`}><span>{label}</span>
    <b>{before} <i>→</i> {range(before + minimum, before + maximum)}</b>
    <em>{maximum > 0 ? `+${delta}` : delta}</em>
  </div>;
}

function DevelopmentCard({cost, change, completed}) {
  return <article className="stat-card">
    <h3>{cost.name}</h3>
    {change ? <ForecastStat label={change.label} kind="gain" before={change.before}
      minimum={(completed ? change.after : change.afterMin ?? change.after) - change.before}
      maximum={change.after - change.before} /> :
      <p className="stat-note">Demonstrates and corrects the exercise.</p>}
    <ForecastStat label="Fatigue" kind="cost" before={cost.fatigueBefore}
      minimum={completed ? cost.fatigue : cost.fatigueMin ?? cost.fatigue} maximum={cost.fatigue} />
    {cost.hpRisk > 0 && <div className="stat risk">
      <span>{completed ? 'HP' : 'Glancing-hit risk'}</span>
      <b>{completed ? <>{cost.hpBefore} <i>→</i> {cost.hpBefore - (cost.hpLoss || 0)}</> : `${Math.round(cost.hitChance * 100)}% chance`}</b>
      <em>{completed ? cost.hpLoss ? `−${cost.hpLoss} HP` : 'No hit' : `−${cost.hpRisk} HP`}</em>
    </div>}
  </article>;
}

function BoutRecords({details, completed}) {
  const practice = details.teachingPractice ?? [];
  const discoveries = details.discoveries ?? [];
  const relationships = details.relationships ?? [];
  const chances = completed ? [] : details.breakthroughPreview ?? [];
  if (!(practice.length || discoveries.length || relationships.length || chances.length)) return null;
  return <section className="sparring-records" aria-label="Additional development">
    {practice.map(row => <p key={row.id}><strong>{row.name}</strong> · {row.technique} teaching practice {row.before} → {row.after}/4
      {row.after === 4 && (completed ? ' · Practice requirement met' : ' · Completes the practice requirement')}</p>)}
    {chances.map(row => <p key={row.id}><strong>{row.name}</strong> · 5% chance to begin learning {row.candidates.map(candidate => candidate.technique).join(' or ')}</p>)}
    {discoveries.map(row => <article key={row.id}>
      <h3>{row.name} began learning {row.technique}</h3><p>{row.text}</p>
      <p>Learning {row.before} → {row.after}% · Available in combat at 100% learning</p>
    </article>)}
    {relationships.map(row => <article key={`${row.from}-${row.toward}`}>
      <h3>{row.from} → {row.toward}</h3><p>{row.cause}</p>
      {row.changes.map(change => <p key={change.label}>{change.label}: {change.before} → {change.after}</p>)}
    </article>)}
  </section>;
}

function ParticipantPicker({run, dialog, search, trigger, labelId, label, candidates, activeId, query, setQuery, onSelect}) {
  const matching = candidates.filter(candidate => candidate.name.toLowerCase().includes(query.trim().toLowerCase()));
  return <dialog ref={dialog} className="participant-picker" aria-labelledby={labelId} onClose={() => trigger.current?.focus()}>
    <header className="picker-head"><h2 id={labelId}>Choose {label.toLowerCase()}</h2>
      <button type="button" aria-label="Close picker" onClick={() => dialog.current.close()}>×</button>
    </header>
    <label className="picker-search">Search eligible shinobi
      <input type="search" ref={search} value={query} placeholder="Search by name" onChange={event => setQuery(event.target.value)}
        onKeyDown={event => {
          if (event.key === 'Escape') {
            event.preventDefault();
            dialog.current.close();
          }
        }} />
    </label>
    <div className="picker-roster">
      {matching.map(person => {
        const proficiency = person.id === joninId ? coachingLevel(run)
          : run.squad.find(student => student.id === person.id)?.development?.proficiencies?.Taijutsu ?? 0;
        return <button className="picker-entry" type="button" key={person.id} aria-pressed={activeId === person.id}
          onClick={() => onSelect(person.id)}>
          <FieldPortrait run={run} actorId={person.id} name={person.name} />
          <span><strong>{person.name}</strong><small>Taijutsu {proficiency} · Fatigue {person.fatigue}</small></span>
          <b aria-hidden="true">›</b>
        </button>;
      })}
      {!matching.length && <p className="picker-empty">{query.trim() ? 'No eligible shinobi match your search.' : 'No eligible shinobi for this slot.'}</p>}
    </div>
  </dialog>;
}

export default function SparringBout({run, node, outcome, error, onConfirm, onSkip, onContinue, onPause, onWithdraw, onBingo}) {
  const completed = Boolean(outcome);
  const skipped = Boolean(outcome?.skipped);
  const [selection, setSelection] = useState({exercise:'technical', actorId:'', partnerId:''});
  const [slot, setSlot] = useState('actorId');
  const [query, setQuery] = useState('');
  const menu = useRef(null), dialog = useRef(null), search = useRef(null), trigger = useRef(null);
  const pickerTitle = useId();
  const members = useMemo(() => fieldLearners(run), [run]);
  const choices = useMemo(() => Object.fromEntries(exercises.map(([id]) => [
    id, completed ? [] : pairedChoices(run, 'spar', id),
  ])), [run, completed]);
  const exercise = (completed ? outcome.exercise : selection.exercise) || 'technical';
  const spec = SPARRING_EXERCISES[exercise] || SPARRING_EXERCISES.technical;
  const options = choices[exercise] || [];
  const choice = {mode:'spar', ...selection};
  const filled = Boolean(choice.actorId && choice.partnerId);
  const details = completed ? outcome : filled ? previewPairedPractice(run, choice) : null;
  const showingDevelopment = !skipped && (completed ? Boolean(outcome.costs?.length) : details?.ok);
  const rosterIds = completed ? (outcome.costs ?? []).map(cost => cost.id) : [choice.actorId, choice.partnerId];
  const people = [0, 1].map(index => members.find(person => person.id === rosterIds[index]) || outcome?.costs?.[index]);
  const otherSlot = slot === 'actorId' ? 'partnerId' : 'actorId';
  const eligibleIds = new Set(options.filter(option => !choice[otherSlot] || option[otherSlot] === choice[otherSlot]).map(option => option[slot]));
  const candidates = members.filter(person => eligibleIds.has(person.id));
  const labels = exercise === 'coached' ? ['Coach', 'Learner']
    : completed ? ['Participant', 'Participant'] : ['Shinobi 1', 'Shinobi 2'];
  const location = routeFieldKey(run) === 'herb' ? 'silverleaf' : 'dawn';
  const route = routeFieldState(run)?.routeMap;
  const stage = node?.stage ?? ((route?.visited?.length ?? 0) + (completed ? 0 : 1));

  function selectExercise(id) {
    const available = choices[id];
    setSelection(previous => {
      const keepBoth = available.some(pair => pair.actorId === previous.actorId && pair.partnerId === previous.partnerId);
      if (keepBoth) return {...previous, exercise:id};
      const keepFirst = available.some(pair => pair.actorId === previous.actorId);
      return {
        exercise:id,
        actorId:keepFirst ? previous.actorId : '',
        partnerId:!keepFirst && available.some(pair => pair.partnerId === previous.partnerId) ? previous.partnerId : '',
      };
    });
  }

  function openPicker(id, event) {
    trigger.current = event.currentTarget;
    setSlot(id);
    setQuery('');
    dialog.current.showModal();
    search.current.focus();
  }

  function selectParticipant(id) {
    setSelection(previous => ({...previous, [slot]:id}));
    dialog.current.close();
  }

  function runMenuAction(callback) {
    menu.current.open = false;
    callback();
  }

  const status = skipped ? 'The squad continued without spending resources.'
    : completed ? 'Progress and costs saved.'
      : !options.length ? 'This exercise has no eligible pair. Choose another exercise or continue onward.'
        : details?.reason || spec.risk;

  return <section className="sparring-bout" data-phase={skipped ? 'skipped' : completed ? 'result' : 'setup'} data-location={location}>
    <header className="mast">
      <div className="mast-name"><b aria-hidden="true">{activityMark}</b> Field Sparring</div>
      <small className="location">{location === 'silverleaf' ? 'Silverleaf Stream' : 'Dawn Village'} <span aria-hidden="true">◆</span> Stage {stage} of {ROUTE_STAGES}</small>
      {(onPause || onWithdraw || onBingo) && <details ref={menu} className="bout-menu">
        <summary className="pause" aria-label="Mission controls" title="Mission controls">{activityMark}</summary>
        <div className="bout-menu-actions">
          {onPause && <button type="button" onClick={() => runMenuAction(onPause)}>Pause</button>}
          {onWithdraw && <button type="button" onClick={() => runMenuAction(onWithdraw)}>Withdraw</button>}
          {onBingo && <button type="button" onClick={() => runMenuAction(onBingo)}>Bingo Book</button>}
        </div>
      </details>}
    </header>
    <div className="title-row"><h1>{skipped ? 'Practice Skipped' : completed ? 'Practice Complete' : 'A Friendly Bout'}</h1></div>
    <section className="hero" data-location={location} aria-label="Sparring pair">
      {!skipped && <>
        <PairFigure run={run} person={people[0]} side="left" />
        <PairFigure run={run} person={people[1]} side="right" />
        <div className="hero-inner">
          {people.map((person, index) => <PairBanner key={index} person={person} label={labels[index]} index={index}
            onChange={completed ? undefined : event => openPicker(index === 0 ? 'actorId' : 'partnerId', event)} />)}
        </div>
      </>}
    </section>
    {completed ? <div className="report-line">
      <div className="practice-label"><span aria-hidden="true" />{skipped ? 'Field report' : spec.title}</div>
      <p>{outcome.text}</p>
    </div> : <ExerciseOptions active={exercise} choices={choices} onSelect={selectExercise} />}
    {!skipped && <section className="development" aria-live="polite">
      <h2>{completed ? 'Development recorded' : 'Projected development'}</h2>
      {showingDevelopment ? <div className="split-stats">
        {details.costs.map(cost => <DevelopmentCard key={cost.id} cost={cost}
          change={details.changes?.find(change => change.id === cost.id)} completed={completed} />)}
      </div> : <p className="stat-note">{completed ? 'No participant development was recorded.' : 'Choose a pair to see projected gains and costs.'}</p>}
      {showingDevelopment && <BoutRecords details={details} completed={completed} />}
    </section>}
    {error && <p className="sparring-error" role="alert">{error}</p>}
    <footer>
      {!completed && <button type="button" className="secondary" onClick={onSkip}>Continue onward <span aria-hidden="true">→</span></button>}
      <p className={completed && !skipped ? 'saved' : undefined} role="status">{completed && !skipped && <b aria-hidden="true">✓</b>}{status}</p>
      {completed ? <button type="button" className="primary" onClick={onContinue}>Continue mission <span aria-hidden="true">→</span></button>
        : <button type="button" className="primary" disabled={!details?.ok} onClick={() => onConfirm(choice)}>Begin sparring <span aria-hidden="true">→</span></button>}
    </footer>
    {!completed && <ParticipantPicker run={run} dialog={dialog} search={search} trigger={trigger}
      labelId={pickerTitle} label={labels[slot === 'actorId' ? 0 : 1]} candidates={candidates} activeId={choice[slot]}
      query={query} setQuery={setQuery} onSelect={selectParticipant} />}
  </section>;
}
