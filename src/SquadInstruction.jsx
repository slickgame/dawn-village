import React, {useId, useMemo, useRef, useState} from 'react';
import FieldPortrait from './FieldPortrait.jsx';
import {fieldLearners} from './fieldPractice.js';
import {getGeninAsset, PROTOTYPE_VISUAL_ORDER} from './geninAssets.js';
import {proficiencyScoreForActor} from './jutsuProficiency.js';
import {pairedChoices, previewPairedPractice} from './pairedFieldPractice.js';
import {routeFieldKey, routeFieldState} from './routeFieldState.js';
import {techniqueCardArt} from './techniqueCardArt.js';
import {techniqueByLabel} from './techniques.js';
import './squad-instruction.css';

const art = '/images/squad-instruction';
const joninId = 'player-jonin';
const joninPortrait = new URL('../Jonin/Player_Jonin_Game_Ready_Assets/portraits/jonin_portrait_neutral.png', import.meta.url).href;
const lessonSeal = `${art}/lesson-seal.webp`;
const instructionMark = '❖';
const initialSelection = {actorId:'', partnerId:'', technique:''};
const roleTitles = {actorId:'mentor', partnerId:'learner'};

function ImageLayer({src, fallback, pose, ...attributes}) {
  const [active, setActive] = useState(src);
  if (!active) return null;
  const customPose = active === src ? pose : undefined;
  return <img {...attributes} src={active} alt="" draggable={false}
    data-custom={customPose ? 'true' : undefined} data-pose={customPose}
    onError={() => setActive(active === src && fallback !== src ? fallback : null)} />;
}

function RoleArt({run, person, role, techniqueName}) {
  const student = run.squad.find(entry => entry.id === person?.id);
  const isJonin = person?.id === joninId;
  const neutral = isJonin ? joninPortrait : student && getGeninAsset(student);
  const artId = student?.visualProfile?.artSetId || student?.visualProfile?.libraryAssetId;
  const isDemonstrating = isJonin && role === 'mentor';
  const handSign = PROTOTYPE_VISUAL_ORDER.includes(artId);
  const pose = isDemonstrating ? 'ren-mentor' : handSign ? 'hand-sign' : undefined;
  const file = handSign ? `hand-sign-${artId}` : pose;
  const src = file ? `${art}/${file}.webp` : neutral;
  const mirrored = handSign && (artId === 'kaori' ? role === 'learner' : role === 'mentor');
  return <div className={`figure ${role}`} data-actor-id={person?.id} data-mirrored={mirrored || undefined} aria-hidden="true">
    {src && <ImageLayer key={src} className="character" src={src} fallback={neutral} pose={pose} />}
    {isDemonstrating && techniqueName === 'Chakra Burst' && <ImageLayer className="chakra-wisp" src={`${art}/chakra-wisp.webp`} />}
  </div>;
}

function personRank(run, id) {
  if (id === joninId) return 'Jōnin';
  return run.squad.find(student => student.id === id)?.rank || 'Genin';
}

function RoleLabel({run, person, role, detail, onChange}) {
  return <div className={`role ${role}`}>
    <span className="ribbon">{role === 'mentor' ? 'Mentor' : 'Learner'}</span>
    <div className="role-copy">
      <h2>{person?.name || `Choose a ${role}`}</h2>
      {person && <p>{personRank(run, person.id)}{detail && <><b aria-hidden="true">·</b> {detail}</>}</p>}
    </div>
    {onChange && <button className="change" type="button" aria-haspopup="dialog" onClick={onChange}>
      {person ? `Change ${role}` : `Choose ${role}`} <span aria-hidden="true">›</span>
    </button>}
  </div>;
}

function CostCard({person, role, result, skipped, cost}) {
  return <section className="costs forecast-card">
    <h3><span aria-hidden="true">◆</span> {person?.name || (role === 'mentor' ? 'Mentor' : 'Learner')}</h3>
    <p className="small-heading">{role} costs{result && !skipped ? ' applied' : ''}</p>
    {cost ? <>
      <div className="metric"><span>Chakra</span><strong>{cost.chakraBefore} <i>→</i> {cost.chakraBefore-cost.chakra}</strong><b className="chakra">−{cost.chakra}</b></div>
      <div className="metric"><span>Fatigue</span><strong>{cost.fatigueBefore} <i>→</i> {cost.fatigueBefore+cost.fatigue}</strong><b className="fatigue">+{cost.fatigue}</b></div>
    </> : <p className="learning-note">{skipped ? 'No costs applied.' : 'Choose an eligible lesson to preview costs.'}</p>}
  </section>;
}

function LessonCard({techniqueName, technique, lessons, onChange, learner, change, result, skipped, animateResult}) {
  const selectId = useId();
  const candidateArt = technique && techniqueCardArt(technique);
  const icon = techniqueName === 'Chakra Burst' ? `${art}/chakra-burst.webp` : candidateArt?.dedicated ? candidateArt.icon : lessonSeal;
  const progressName = change?.learning ? 'learning' : 'proficiency';
  const learnerName = (learner?.name || change?.name || 'Learner').split(/\s+/)[0];
  return <section className="lesson forecast-card">
    <ImageLayer key={icon} className="seal" src={icon} fallback={lessonSeal} />
    {result ? <div className="lesson-intro">
      <p className="small-heading">{skipped ? 'Field report' : 'Technique practiced'}</p>
      <h3>{techniqueName || 'No lesson recorded'}</h3>
    </div> : <div className="lesson-intro">
      <label className="small-heading" htmlFor={selectId}>Technique to teach</label>
      <select id={selectId} value={techniqueName} onChange={onChange} disabled={!lessons.length}>
        {!techniqueName && <option value="" disabled>Choose a technique</option>}
        {lessons.map(lesson => <option key={lesson} value={lesson}>{lesson}</option>)}
      </select>
    </div>}
    {technique && <p className="rank">{technique.rank ? `${technique.rank}-rank ` : ''}{technique.category}</p>}
    {change ? <>
      <div className="progress-row">
        <span>{result ? `${learnerName}’s ${progressName}` : `Projected ${progressName}`}</span>
        <strong>{change.before}% <i>→</i> {change.after}%</strong>
        <b>+{change.after-change.before} pts</b>
      </div>
      <div className="progress" role="progressbar" aria-label={`${techniqueName} ${progressName}`}
        aria-valuemin={0} aria-valuemax={100} aria-valuenow={change.after}>
        <span className="progress-fill" style={{'--progress-before':`${change.before}%`, '--progress-after':`${change.after}%`}}
          data-animate={result && animateResult && change.after > change.before ? 'true' : undefined} />
      </div>
      {change.learning && <p className="learning-note">
        {result && change.learned ? 'Technique learned. Available in combat.' : 'Available for use at 100% learning.'}
      </p>}
    </> : <p className="learning-note">{skipped ? 'The squad moved on without a lesson.' : 'Choose a mentor, learner, and technique.'}</p>}
  </section>;
}

function LessonPicker({run, dialog, search, trigger, titleId, query, setQuery, role, members, selectedId, onSelect}) {
  const shown = members.filter(person => person.name.toLowerCase().includes(query.trim().toLowerCase()));
  return <dialog ref={dialog} className="participant-picker" aria-labelledby={titleId}
    onClose={() => trigger.current?.focus()}>
    <header className="picker-head"><h2 id={titleId}>Choose a {role}</h2>
      <button type="button" onClick={() => dialog.current.close()} aria-label="Close picker">×</button>
    </header>
    <label className="picker-search">Search eligible shinobi
      <input ref={search} type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search by name"
        onKeyDown={event => {
          if (event.key === 'Escape') {
            event.preventDefault();
            dialog.current.close();
          }
        }} />
    </label>
    <div className="picker-roster">
      {shown.map(person => <button key={person.id} type="button" className="picker-entry"
        aria-pressed={selectedId === person.id} onClick={() => onSelect(person.id)}>
        <FieldPortrait run={run} actorId={person.id} name={person.name} />
        <span><b>{person.name}</b><small>{personRank(run, person.id)} · Chakra {person.chakra} · Fatigue {person.fatigue}</small></span>
      </button>)}
      {!shown.length && <p className="picker-empty">{query.trim() ? 'No eligible shinobi match your search.' : `No eligible ${role}s for this lesson.`}</p>}
    </div>
  </dialog>;
}

export default function SquadInstruction({run, onConfirm, onSkip, onContinue, onPause, onWithdraw, onBingo, node, outcome, error, animateResult = false}) {
  const isResult = Boolean(outcome);
  const skipped = Boolean(outcome?.skipped);
  const [selection, setSelection] = useState(null);
  const [slot, setSlot] = useState('actorId');
  const [query, setQuery] = useState('');
  const picker = useRef(null);
  const pickerSearch = useRef(null);
  const pickerTrigger = useRef(null);
  const menu = useRef(null);
  const pickerTitle = useId();
  const routeState = routeFieldState(run);
  const locationKey = routeFieldKey(run) === 'herb' ? 'silverleaf' : 'dawn';
  const location = locationKey === 'silverleaf' ? 'Silverleaf Stream' : 'Dawn Village';
  const stage = node?.stage ?? ((routeState?.routeMap?.visited?.length ?? 0) + (isResult ? 0 : 1));
  const options = useMemo(() => isResult ? [] : pairedChoices(run, 'teach'), [run, isResult]);
  const members = useMemo(() => fieldLearners(run), [run]);
  const chosen = selection || options[0] || initialSelection;
  const lessons = [...new Set(options.filter(option => option.actorId === chosen.actorId && option.partnerId === chosen.partnerId).map(option => option.technique))];
  const choice = {mode:'teach', actorId:chosen.actorId, partnerId:chosen.partnerId, technique:chosen.technique};
  const preview = useMemo(() => !isResult && choice.actorId && choice.partnerId && choice.technique
    ? previewPairedPractice(run, choice) : null, [run, isResult, choice.actorId, choice.partnerId, choice.technique]);
  const details = outcome || (preview?.ok ? preview : null);
  const change = details?.changes?.[0];
  const mentorCost = details?.costs?.[0];
  const learnerCost = details?.costs?.[1];
  const mentorId = isResult ? mentorCost?.id : chosen.actorId;
  const learnerId = isResult ? learnerCost?.id : chosen.partnerId;
  const mentor = members.find(person => person.id === mentorId) || mentorCost;
  const learner = members.find(person => person.id === learnerId) || learnerCost;
  const techniqueName = isResult ? outcome.technique || change?.label?.replace(/ (learning|proficiency)$/, '') || '' : chosen.technique;
  const technique = techniqueName && techniqueByLabel(techniqueName);
  const physical = technique && ['Taijutsu', 'Weapon Arts'].includes(technique.category);
  const mentorStudent = run.squad.find(person => person.id === mentorId);
  const mentorScore = !physical && technique && mentor && proficiencyScoreForActor(mentorId === joninId
    ? {kind:'jonin', jonin:run.jonin, affinity:mentor.affinity}
    : {kind:'genin', sourceStudent:mentorStudent, affinity:mentor.affinity}, techniqueName);
  const mentorDetail = Number.isFinite(mentorScore) ? `${mentorScore}% technique proficiency` : physical && details ? 'Qualified to teach' : null;
  const learnerControl = learner?.stats?.Control;
  const learnerDetail = Number.isFinite(learnerControl) ? `${learnerControl} Chakra Control` : null;
  const eligibleIds = new Set(options.filter(option => slot === 'actorId' || !chosen.actorId || option.actorId === chosen.actorId).map(option => option[slot]));
  const eligible = members.filter(person => eligibleIds.has(person.id));

  function openPicker(which, event) {
    pickerTrigger.current = event.currentTarget;
    setSlot(which);
    setQuery('');
    if (!picker.current.open) picker.current.showModal();
    pickerSearch.current.focus();
  }

  function selectParticipant(id) {
    const next = {...chosen, [slot]:id};
    const matching = options.filter(option => option.actorId === next.actorId && option.partnerId === next.partnerId);
    if (slot === 'actorId' && !matching.length) next.partnerId = '';
    if (!matching.some(option => option.technique === next.technique)) next.technique = '';
    setSelection(next);
    picker.current.close();
  }

  function useMenuAction(callback) {
    menu.current.open = false;
    callback();
  }

  const requirements = physical ? 'Qualified physical mentor, learner Control ≥25' : 'Mentor proficiency ≥70%, learner Control ≥25';
  const conditions = [requirements, technique?.element && `${technique.element} affinity`,
    technique?.category === 'Medical' && 'Medical foundations', technique?.weaponSkill && 'Compatible equipment and tool familiarity'].filter(Boolean).join(' · ');
  const status = isResult ? outcome.text : preview?.ok ? <>Requirements met <i>·</i> {conditions}</> : preview?.reason || (!options.length ? 'No eligible lesson for the deployed squad.' : 'Choose a mentor, learner, and technique.');
  const title = skipped ? 'Lesson Skipped' : isResult ? change?.learned ? 'Technique Learned' : 'Lesson Complete' : 'Field Instruction';
  return <section className="squad-instruction game" data-phase={skipped ? 'skipped' : isResult ? 'result' : 'preview'} data-location={locationKey}>
    <header className="masthead">
      <div className="game-name"><span aria-hidden="true" className="village-mark">{instructionMark}</span> Squad Instruction</div>
      <div className="location">{location} <b aria-hidden="true">◆</b> Stage {stage} of 12</div>
      {(onPause || onWithdraw || onBingo) && <details ref={menu} className="instruction-menu">
        <summary className="pause" aria-label="Mission controls" title="Mission controls">
          <span aria-hidden="true" className="village-mark">{instructionMark}</span>
        </summary>
        <div className="instruction-menu-actions">
          {onPause && <button type="button" onClick={() => useMenuAction(onPause)}>Pause</button>}
          {onWithdraw && <button type="button" onClick={() => useMenuAction(onWithdraw)}>Withdraw</button>}
          {onBingo && <button type="button" onClick={() => useMenuAction(onBingo)}>Bingo Book</button>}
        </div>
      </details>}
    </header>
    <main className="instruction-main">
      <div className="title-band">
        <div className="flourish" aria-hidden="true"><i>◆</i></div>
        <h1>{title}</h1>
        <div className="flourish reverse" aria-hidden="true"><i>◆</i></div>
      </div>
      <section className="diptych" aria-label="Mentor and learner">
        <ImageLayer key={locationKey} className="scene" src={`${art}/${locationKey}.webp`} fallback="/images/ui/field_courtyard_approved.webp" />
        <RoleArt run={run} person={mentor} role="mentor" techniqueName={techniqueName} />
        <RoleArt run={run} person={learner} role="learner" techniqueName={techniqueName} />
        <span className="seam" aria-hidden="true" />
        {!skipped && <>
          <RoleLabel run={run} person={mentor} role="mentor" detail={mentorDetail}
            onChange={isResult ? null : event => openPicker('actorId', event)} />
          <RoleLabel run={run} person={learner} role="learner" detail={learnerDetail}
            onChange={isResult ? null : event => openPicker('partnerId', event)} />
        </>}
      </section>
      <section className="forecast" aria-label="Lesson and resources">
        <CostCard person={mentor} role="mentor" result={isResult} skipped={skipped} cost={mentorCost} />
        <LessonCard techniqueName={techniqueName} technique={technique} lessons={lessons}
          onChange={event => setSelection({...chosen, technique:event.target.value})}
          learner={learner} change={change} result={isResult} skipped={skipped} animateResult={animateResult} />
        <CostCard person={learner} role="learner" result={isResult} skipped={skipped} cost={learnerCost} />
      </section>
      {error && <p className="instruction-error" role="alert">{error}</p>}
    </main>
    <footer>
      {!isResult && <button type="button" className="secondary" onClick={onSkip}>Continue onward <span aria-hidden="true">→</span></button>}
      <span className="status" role="status">{(preview?.ok || (isResult && !skipped)) && <span aria-hidden="true">✓</span>} {status}</span>
      {isResult ? <button type="button" className="primary" onClick={onContinue}>Continue mission <span aria-hidden="true">→</span></button>
        : <button type="button" className="primary" disabled={!preview?.ok} onClick={() => onConfirm(choice)}>Begin lesson <span aria-hidden="true">→</span></button>}
    </footer>
    {!isResult && <LessonPicker run={run} dialog={picker} search={pickerSearch} trigger={pickerTrigger} titleId={pickerTitle} query={query}
      setQuery={setQuery} role={roleTitles[slot]} members={eligible} selectedId={chosen[slot]} onSelect={selectParticipant} />}
  </section>;
}
