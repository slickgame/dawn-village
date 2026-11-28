import React, {useId, useLayoutEffect, useMemo, useRef, useState} from 'react';
import FieldPortrait from './FieldPortrait.jsx';
import MissionRankStamp from './MissionRankStamp.jsx';
import {currentCampaignDay} from './campaignCalendar.js';
import {fieldLearners} from './fieldPractice.js';
import {getGeninAsset, PROTOTYPE_VISUAL_ORDER} from './geninAssets.js';
import {proficiencyScoreForActor} from './jutsuProficiency.js';
import {PAIRED_INSTRUCTION_XP, pairedChoices, previewPairedPractice} from './pairedFieldPractice.js';
import {routeFieldKey, routeFieldState} from './routeFieldState.js';
import {getSquadInstructionPresentation} from './squadInstructionPresentation.js';
import {techniqueCardArt} from './techniqueCardArt.js';
import {techniqueByLabel} from './techniques.js';
import './squad-instruction.css';

const art = '/images/squad-instruction';
const joninId = 'player-jonin';
const joninPortrait = new URL('../Jonin/Player_Jonin_Game_Ready_Assets/portraits/jonin_portrait_neutral.png', import.meta.url).href;
const jadeRing = '/images/ui/seal-archive/jade-ring.webp';
const emptySelection = {actorId:'', partnerId:'', technique:''};
const glyphs = {
  crest:'M3 20h18M7 15 3 9m9 4V3m5 12 4-6',
  compass:'M12 1.5v2m0 17v2m8.5-10.5h2m-21 0h2M16.2 7.7l-2.5 6-5.9 2.5 2.5-6z M12 3.3a8.7 8.7 0 1 1 0 17.4 8.7 8.7 0 0 1 0-17.4z',
  flag:'M5 21V4c4-4 8 4 14 1v10c-6 3-10-4-14-1',
  book:'M3 4h7l2 2 2-2h7v14h-7l-2 2-2-2H3zM12 6v14',
  arrow:'M4 12h15m-6-6 6 6-6 6', check:'m5 12 4 4 10-10', skip:'M5 6l8 6-8 6V6zm11 0v12',
};
const percent = value => Number.isFinite(value) ? `${Number(value.toFixed(2))}%` : '—';
const amount = value => Number.isFinite(value) ? Number(value.toFixed(2)) : '—';
const lessonRanks = ['S', 'A', 'B', 'C', 'D', 'E'];

function orderLessons(first, second) {
  const rank = name => {
    const index = lessonRanks.indexOf(techniqueByLabel(name)?.rank);
    return index < 0 ? lessonRanks.length : index;
  };
  return rank(first) - rank(second) || first.localeCompare(second);
}

function Glyph({name}) {
  return <svg className="si-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={glyphs[name]}/></svg>;
}

function ImageLayer({sources, pose, ...attributes}) {
  const [index, setIndex] = useState(0);
  const options = [...new Set(sources.filter(Boolean))];
  const src = options[index];
  return src ? <img {...attributes} src={src} alt="" draggable={false}
    data-pose={index === 0 ? pose : undefined} onError={() => setIndex(next => next + 1)} /> : null;
}

function personRank(run, id) {
  return id === joninId ? 'Jōnin' : run.squad.find(student => student.id === id)?.rank || 'Genin';
}

function transferSkill(run, person, technique) {
  if (!person || !technique || ['Taijutsu', 'Weapon Arts'].includes(technique.category)) return null;
  return proficiencyScoreForActor(person.id === joninId
    ? {kind:'jonin', jonin:run.jonin, affinity:person.affinity}
    : {kind:'genin', sourceStudent:run.squad.find(student => student.id === person.id), affinity:person.affinity}, technique.label);
}

function RoleArt({run, person, role}) {
  if (!person) return null;
  const student = run.squad.find(entry => entry.id === person.id);
  const isJonin = person.id === joninId;
  const neutral = isJonin ? joninPortrait : student && getGeninAsset(student);
  const artId = isJonin ? 'jonin' : student?.visualProfile?.artSetId || student?.visualProfile?.libraryAssetId;
  const sign = isJonin || PROTOTYPE_VISUAL_ORDER.includes(artId) ? `${art}/field-signs/${artId}.webp` : null;
  return <div className={`si-figure si-${role}`} data-actor-id={person.id} aria-hidden="true">
    <ImageLayer key={sign || neutral} className="si-character" sources={[sign, neutral]} pose={sign ? 'field-sign' : null}/>
  </div>;
}

function Portrait({run, person}) {
  return <span className="si-portrait" aria-hidden="true">
    <FieldPortrait run={run} actorId={person.id} name={person.name}/>
    <img src={jadeRing} alt="" draggable={false}/>
  </span>;
}

function RoleSection({run, number, role, options, selected, onSelect, skill, recorded}) {
  const headingId = useId();
  const noun = role.toLowerCase();
  return <section className="si-role-section" aria-labelledby={headingId}>
    <div className="si-role-step"><span aria-hidden="true">{number}</span><h2 id={headingId}>{role}</h2>
      <small>{recorded ? options.length ? 'Recorded' : 'None' : `${options.length} eligible`}</small></div>
    <div className="si-roster">
      {options.map(person => {
        const active = selected === person.id;
        const note = role === 'Mentor' && active && Number.isFinite(skill) ? `${amount(skill)}% proficiency`
          : recorded ? 'Participant' : Number.isFinite(person.chakra) ? `${amount(person.chakra)} chakra` : '';
        const content = <><Portrait run={run} person={person}/><span><b>{person.name}</b>
          <small>{personRank(run, person.id)}{note && ` · ${note}`}</small></span>{active && <Glyph name="check"/>}</>;
        return recorded ? <div className="si-roster-card" key={person.id} data-recorded>{content}</div>
          : <button type="button" className="si-roster-card" key={person.id} aria-pressed={active}
            aria-label={`Select ${noun} ${person.name}`} onClick={() => onSelect(person.id)}>{content}</button>;
      })}
      {!options.length && <p className="si-empty">{recorded ? `No ${noun} recorded.` : role === 'Learner' ? 'Choose a mentor to see eligible learners.' : 'No eligible mentors.'}</p>}
    </div>
  </section>;
}

function RoleCaption({role, number, person, detail, run}) {
  return <div className="si-scene-role">
    <span className="si-kicker">{number} · {role}</span>
    <strong>{person?.name || `Choose a ${role.toLowerCase()}`}</strong>
    {person && <small>{personRank(run, person.id)}{detail ? ` · ${detail}` : ''}</small>}
  </div>;
}

function TeachingScene({run, isHerb, mentor, learner, mentorDetail, learnerDetail, technique, outcome, skipped}) {
  const label = isHerb ? 'Silverleaf training clearing' : 'Dawn training grounds';
  const scene = isHerb ? 'silverleaf-practice-clearing' : 'dawn';
  return <section className="si-field" aria-label="Teaching scene">
    <figure className="si-scene si-frame">
      <div className="si-actor-space">
        <ImageLayer key={scene} className="si-landscape" sources={[
          `${art}/${scene}.webp`, isHerb ? `${art}/silverleaf.webp` : null, '/images/ui/field_courtyard_approved.webp',
        ]}/>
        <span className="si-location-tag"><Glyph name="compass"/>{label}</span>
        {!skipped && <><RoleArt run={run} person={mentor} role="mentor"/><RoleArt run={run} person={learner} role="learner"/></>}
      </div>
      {!skipped && <figcaption className="si-scene-caption">
        <RoleCaption run={run} role="Mentor" number="01" person={mentor} detail={mentorDetail}/>
        <RoleCaption run={run} role="Learner" number="02" person={learner} detail={learnerDetail}/>
      </figcaption>}
    </figure>
    <div className="si-lesson-note">
      <h2>{outcome ? 'Field report' : 'What this lesson teaches'}</h2>
      <p>{outcome?.text || (skipped ? 'The squad moved on without a lesson.' : lessonDescription(technique) || 'Choose a technique to review the lesson.')}</p>
    </div>
  </section>;
}

function lessonDescription(technique) {
  if (!technique) return null;
  if (technique.label === 'Distant Voice') return 'Project a false voice to distract opponents.';
  if (technique.label === 'Genjutsu Release') return 'Attempt to break a detected illusion on yourself or an ally.';
  return technique.description;
}

function TechniqueTile({name, technique, view, active, onSelect}) {
  const candidateArt = technique && techniqueCardArt(technique);
  const source = name === 'Chakra Burst' ? `${art}/chakra-burst.webp` : candidateArt?.dedicated ? candidateArt.icon : `${art}/lesson-seal.webp`;
  const tile = <><ImageLayer key={source} className="si-technique-icon" sources={[source, `${art}/lesson-seal.webp`]}/>
    <span className="si-technique-name"><b>{name}</b>{technique && <small>{technique.rank ? `${technique.rank}-rank · ` : ''}{technique.category}</small>}</span>
    {onSelect && (view.kind === 'practice' ? <span className="si-gain">+{view.practiceXp} technique XP</span>
      : Number.isFinite(view.learningPoints) && <span className="si-gain">+{amount(view.learningPoints)} learning</span>)}
    {!onSelect && <span className="si-gain"><Glyph name="check"/> Saved</span>}</>;
  return onSelect ? <button type="button" className="si-technique-tile" aria-pressed={active} onClick={onSelect}>{tile}</button>
    : <div className="si-technique-tile" data-recorded>{tile}</div>;
}

function SectionTitle({title, badge, id}) {
  return <div className="si-section-title"><h2 id={id}>{title}</h2>{badge && <small>{badge}</small>}</div>;
}

function LessonProgress({view, isResult, animateResult, techniqueName, learner}) {
  const id = useId();
  const hasValue = Number.isFinite(view.before) && Number.isFinite(view.after);
  if (!hasValue) return <><SectionTitle title={view.title} id={id}/><p className="si-empty">{view.note}</p></>;
  const learnerLabel = learner?.name || view.learnerName || 'Learner';
  const isPractice = view.kind === 'practice';
  return <section className="si-progress" aria-labelledby={id}>
    <SectionTitle title={view.title} badge={isResult ? 'Actual outcome' : isPractice ? 'Known technique' : 'New technique'} id={id}/>
    <p className="si-progress-label">{learnerLabel} · {view.measureLabel}</p>
    <div className="si-progress-values">
      <strong>{percent(view.before)} <i aria-hidden="true">→</i> {percent(view.after)}</strong>
      <span className="si-gain">{isPractice ? `+${view.practiceXp} technique XP` : `+${amount(view.learningPoints)} learning points`}</span>
    </div>
    <div className="si-progress-track" role="progressbar" aria-label={`${techniqueName} ${view.measureLabel}`}
      aria-valuemin={0} aria-valuemax={100} aria-valuenow={view.after}>
      <span style={{'--si-progress-from':percent(view.before),'--si-progress-to':percent(view.after)}}
        data-animate={isResult && animateResult && view.after > view.before ? true : undefined}/>
    </div>
    {view.note && <p className="si-progress-note">{view.note}</p>}
  </section>;
}

function CostTile({role, cost}) {
  return <div className="si-cost-tile">
    <div><span className="si-kicker">{role}</span><strong>{cost.name || role}</strong></div>
    <dl>
      <div><dt>Chakra</dt><dd>{amount(cost.chakraBefore)} <i aria-hidden="true">→</i> {amount(cost.chakraBefore-cost.chakra)}</dd><b>−{amount(cost.chakra)}</b></div>
      <div><dt>Fatigue</dt><dd>{amount(cost.fatigueBefore)} <i aria-hidden="true">→</i> {amount(cost.fatigueBefore+cost.fatigue)}</dd><b>+{amount(cost.fatigue)}</b></div>
    </dl>
  </div>;
}

function routeSnapshot(run, node, outcome) {
  const map = routeFieldState(run)?.routeMap;
  const visited = new Set(map?.visited ?? []);
  const stages = Math.max(1, ...(map?.nodes ?? []).map(stop => stop.stage));
  const stage = node?.stage ?? Math.max(1, Math.min(stages, visited.size + (outcome ? 0 : 1)));
  return {stages, stage, completed:visited.size, visitedStages:new Set((map?.nodes ?? []).filter(stop => visited.has(stop.id)).map(stop => stop.stage))};
}

function InstructionHeader({run, title, phase, snapshot, location, headingId, onPause, onBingo, onWithdraw}) {
  const menu = useRef(null);
  const mission = run.missions?.activeMission;
  const day = currentCampaignDay(run);
  const {stages,stage,completed,visitedStages} = snapshot;
  const invoke = action => { if (menu.current) menu.current.open = false; action(); };
  const prettyPhase = phase === 'preview' ? 'Lesson setup' : phase === 'skipped' ? 'Lesson skipped' : title;
  return <header className="si-topbar">
    <div className="si-upper">
      <div className="si-brand"><Glyph name="crest"/> Village in the Dawn <i aria-hidden="true"/> Day {day}</div>
      <span className="si-nameplate">Instructor Ledger</span>
      {(onPause || onWithdraw || onBingo) && <details ref={menu} className="si-menu">
        <summary aria-label="Mission controls">Mission menu <b aria-hidden="true">···</b></summary>
        <div className="si-menu-actions">
          {onPause && <button type="button" onClick={() => invoke(onPause)}>Pause</button>}
          {onBingo && <button type="button" onClick={() => invoke(onBingo)}>Bingo Book</button>}
          {onWithdraw && <button type="button" onClick={() => invoke(onWithdraw)}>Withdraw</button>}
        </div>
      </details>}
    </div>
    <div className="si-title-row">
      <MissionRankStamp rank={mission?.rank}/>
      <div><span className="si-kicker">Squad Instruction{mission?.title && ` · ${mission.title}`}</span><h1 id={headingId}>{title}</h1></div>
      <div className="si-location"><Glyph name="flag"/><span><b>{location}</b><small>Expected return Day {day + 1}</small></span></div>
    </div>
    <div className="si-route">
      <span className="si-route-title"><Glyph name="compass"/> Field route</span>
      <ol aria-label="Route stages" style={{'--si-stages': stages}}>
        {Array.from({length: stages}, (_, index) => index+1).map(number => <li key={number}
          aria-current={number === stage ? 'step' : undefined} data-visited={visitedStages.has(number) ? true : undefined}>{number}</li>)}
      </ol>
      <div className="si-route-status">
        <span className="si-phase"><Glyph name={phase === 'preview' ? 'book' : phase === 'skipped' ? 'skip' : 'check'}/>{prettyPhase}</span>
        <span className="si-stage-read"><b>Stage {stage} / {stages}</b><small>{completed} {completed === 1 ? 'stop' : 'stops'} completed</small></span>
      </div>
    </div>
  </header>;
}

export default function SquadInstruction({run, onConfirm, onSkip, onContinue, onPause, onWithdraw, onBingo, node, outcome, error, animateResult = false}) {
  const isResult = Boolean(outcome);
  const skipped = Boolean(outcome?.skipped);
  const phase = skipped ? 'skipped' : isResult ? 'result' : 'preview';
  const [selection, setSelection] = useState(null);
  const headingId = useId();
  const root = useRef(null);
  const isHerb = routeFieldKey(run) === 'herb';
  const location = isHerb ? 'Silverleaf Stream' : 'Dawn Village';
  const snapshot = routeSnapshot(run, node, outcome);
  const options = useMemo(() => isResult ? [] : pairedChoices(run, 'teach'), [run, isResult]);
  const members = useMemo(() => fieldLearners(run), [run]);
  const selectedRoles = selection || options[0] || emptySelection;
  const pair = useMemo(() => options.filter(option => option.actorId === selectedRoles.actorId && option.partnerId === selectedRoles.partnerId)
    .sort((a,b) => orderLessons(a.technique, b.technique)), [options, selectedRoles.actorId, selectedRoles.partnerId]);
  const chosen = selection || pair[0] || selectedRoles;
  const previews = useMemo(() => new Map(pair.map(choice => [choice.technique, previewPairedPractice(run, choice)])), [run, pair]);
  const preview = previews.get(chosen.technique);
  const view = getSquadInstructionPresentation(outcome || (preview?.ok ? preview : null), {result:isResult, skipped});
  const [mentorCost, learnerCost] = view.costs ?? [];
  const mentorId = isResult ? mentorCost?.id : chosen.actorId;
  const learnerId = isResult ? learnerCost?.id : chosen.partnerId;
  const mentor = members.find(person => person.id === mentorId) || mentorCost;
  const learner = members.find(person => person.id === learnerId) || learnerCost;
  const techniqueName = isResult ? outcome.technique || view.technique || '' : chosen.technique;
  const technique = techniqueName && techniqueByLabel(techniqueName);
  const physical = technique && ['Taijutsu', 'Weapon Arts'].includes(technique.category);
  const mentorScore = transferSkill(run, mentor, technique);
  const mentorDetail = Number.isFinite(mentorScore) ? `${amount(mentorScore)}% technique proficiency` : physical ? 'Qualified to teach' : null;
  const control = learner?.stats?.Control;
  const learnerDetail = Number.isFinite(control) ? `${amount(control)} Chakra Control` : null;
  const mentorIds = new Set(options.map(option => option.actorId));
  const learnerIds = new Set(options.filter(option => option.actorId === chosen.actorId).map(option => option.partnerId));
  const roleOptions = isResult ? [mentor ? [mentor] : [], learner ? [learner] : []]
    : [members.filter(person => mentorIds.has(person.id)), members.filter(person => learnerIds.has(person.id))];

  useLayoutEffect(() => {
    if (isResult && root.current) root.current.closest('.dv14-content')?.scrollTo(0, 0);
  }, [isResult]);

  function selectParticipant(field, id) {
    const next = {...chosen, [field]:id};
    const matching = options.filter(option => option.actorId === next.actorId && option.partnerId === next.partnerId);
    if (field === 'actorId' && !matching.length) next.partnerId = '';
    if (!matching.some(option => option.technique === next.technique)) next.technique = '';
    setSelection(next);
  }

  const requirements = [physical ? 'Qualified physical mentor' : 'Mentor proficiency 70%+', 'Learner Control 25+',
    technique?.element && `${technique.element} affinity`, technique?.category === 'Medical' && 'Medical foundations',
    technique?.weaponSkill && 'Compatible equipment and tool familiarity'].filter(Boolean).join(' · ');
  const title = skipped ? 'Lesson skipped' : !isResult ? 'Field Instruction' : view.kind === 'learned' ? 'Technique learned'
    : view.kind === 'practice' ? 'Practice complete' : 'Lesson complete';
  const choices = [...previews.entries()].filter(([, proposal]) => proposal.ok);
  return <section ref={root} className="squad-instruction game" data-phase={phase} data-location={isHerb ? 'silverleaf' : 'dawn'} aria-labelledby={headingId}>
    <div className="si-scene-wash" aria-hidden="true"/><div className="si-foliage" aria-hidden="true"/>
    <InstructionHeader run={run} title={title} phase={phase} snapshot={snapshot} location={location} headingId={headingId}
      onPause={onPause} onWithdraw={onWithdraw} onBingo={onBingo}/>
    <main className="si-workspace">
      <aside className="si-pairing si-frame" aria-label="Mentor and learner selection">
        <RoleSection run={run} number="01" role="Mentor" options={roleOptions[0]} selected={mentorId}
          onSelect={id => selectParticipant('actorId', id)} skill={mentorScore} recorded={isResult}/>
        <RoleSection run={run} number="02" role="Learner" options={roleOptions[1]} selected={learnerId}
          onSelect={id => selectParticipant('partnerId', id)} recorded={isResult}/>
      </aside>
      <TeachingScene run={run} isHerb={isHerb} mentor={mentor} learner={learner} mentorDetail={mentorDetail} learnerDetail={learnerDetail}
        technique={technique} outcome={outcome} skipped={skipped}/>
      <section className="si-ledger si-frame" aria-label="Technique, forecast, and costs">
        <div className="si-ledger-content" tabIndex={0}>
          {!skipped && <>
            <SectionTitle title={isResult ? 'Lesson outcome' : 'Choose a technique'} badge={isResult ? 'Saved record' : `${choices.length} teachable`}/>
            <div className="si-techniques">
              {isResult ? techniqueName && <TechniqueTile name={techniqueName} technique={technique}/>
                : choices.map(([name, proposal]) => <TechniqueTile key={name} name={name} technique={techniqueByLabel(name)}
                  view={getSquadInstructionPresentation(proposal)} active={name === chosen.technique}
                  onSelect={() => setSelection({...chosen, technique:name})}/>)}
              {!isResult && !choices.length && <p className="si-empty">{options.length ? 'Choose a mentor and learner to see their lessons.' : 'No eligible lesson for the deployed squad.'}</p>}
            </div>
          </>}
          <div aria-live={isResult ? 'off' : 'polite'}>
            <LessonProgress view={view} isResult={isResult} animateResult={animateResult} techniqueName={techniqueName} learner={learner}/>
            {!skipped && <>
              <SectionTitle title={isResult ? 'Costs applied' : 'Costs per shinobi'} badge={isResult ? 'Saved' : 'Before → after'}/>
              {mentorCost && learnerCost ? <div className="si-costs"><CostTile role="Mentor" cost={mentorCost}/><CostTile role="Learner" cost={learnerCost}/></div>
                : <p className="si-empty">Choose a lesson to see both participants’ costs.</p>}
              {!isResult && <>
                {preview?.ok && <p className="si-requirements"><Glyph name="check"/><b>Requirements met</b><span>{requirements}</span></p>}
                <div className="si-learning-key"><b>Learning points ≠ practice XP</b><span>Eligible practice for a known technique grants +{PAIRED_INSTRUCTION_XP} technique XP instead.</span></div>
              </>}
            </>}
          </div>
        </div>
      </section>
      {error && <p className="si-error" role="alert">{error}</p>}
    </main>
    <footer className="si-actions">
      {!isResult ? <button type="button" className="si-secondary" onClick={onSkip} aria-label="Continue onward">Continue onward
        <small>Skip without gains or costs</small></button> : <p className="si-return"><Glyph name="flag"/> Return to the route
        {snapshot.stage < snapshot.stages && ` · Stage ${snapshot.stage + 1} / ${snapshot.stages}`}</p>}
      {isResult ? <button type="button" className="si-primary" onClick={onContinue}>Continue mission <Glyph name="arrow"/></button>
        : <button type="button" className="si-primary" disabled={!preview?.ok} onClick={() => onConfirm({...chosen, mode:'teach'})}>Begin lesson <Glyph name="arrow"/></button>}
    </footer>
  </section>;
}
