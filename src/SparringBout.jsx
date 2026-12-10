import React, {useLayoutEffect, useMemo, useRef, useState} from 'react';
import {currentCampaignDay} from './campaignCalendar.js';
import FieldPortrait from './FieldPortrait.jsx';
import {fieldLearners} from './fieldPractice.js';
import {getGeninAsset} from './geninAssets.js';
import {ROUTE_STAGES} from './missionRoute.js';
import {pairedChoices, previewPairedPractice} from './pairedFieldPractice.js';
import {routeFieldKey, routeFieldState, travelFieldDestination} from './routeFieldState.js';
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
const icon = id => `${artRoot}/v248/${id}.webp`;
const glyphs = {
  crest:'M3 20h18M7 15 3 9m9 4V3m5 12 4-6',
  compass:'M12 1.5v2m0 17v2m8.5-10.5h2m-21 0h2M16.2 7.7l-2.5 6-5.9 2.5 2.5-6z M12 3.3a8.7 8.7 0 1 1 0 17.4 8.7 8.7 0 0 1 0-17.4z',
  flag:'M5 21V4c4-4 8 4 14 1v10c-6 3-10-4-14-1',
  book:'M3 4h7l2 2 2-2h7v14h-7l-2 2-2-2H3zM12 6v14',
  arrow:'M4 12h15m-6-6 6 6-6 6',check:'m5 12 4 4 10-10',
};
const sceneCopy = {
  technical:'Trade controlled strikes. Keep your stance steady.',
  hard:'Pick up the pace while keeping each strike under control.',
  coached:'Watch the footwork, then repeat it with your coach.',
};
const coachingRequirement = 'The Jōnin needs Taijutsu specialization or 70 proficiency, and must be more proficient than the learner.';
function Glyph({name}) {
  return <svg className="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={glyphs[name]}/></svg>;
}
const rankFor = (run, id) => id === joninId ? 'Jōnin' : run.squad.find(person => person.id === id)?.rank || 'Genin';
const taijutsuFor = (run, id) => id === joninId ? coachingLevel(run)
  : run.squad.find(person => person.id === id)?.development?.proficiencies?.Taijutsu ?? 0;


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
    onError={() => setIndex(current => current + 1)} />;
}

function PairFigure({run, person, side}) {
  const poses = figureArt(run, person);
  return <div className={`figure ${side}`} aria-hidden="true">
    {poses.length > 0 && <StanceImage key={poses[0].src} poses={poses} side={side} />}
  </div>;
}

function Header({run, stage, route, location, completed, skipped, onPause, onWithdraw, onBingo}) {
  const menu = useRef(null), mission = run.missions?.activeMission, day = currentCampaignDay(run);
  const visited = new Set((route?.visited || []).map(id => route.nodes.find(entry => entry.id === id)?.stage));
  const act = callback => { if (menu.current) menu.current.open = false; callback(); };
  const phase = skipped ? 'Practice skipped' : completed ? 'Practice complete' : 'Practice setup';
  return <header className="review-header">
    <div className="top-row"><div className="brand"><Glyph name="crest"/>Village in the Dawn<i/>Day {day}</div>
      {(onPause || onWithdraw || onBingo) && <div className="top-actions"><details ref={menu} className="bout-menu mission-menu">
        <summary className="plate" aria-label="Mission controls">Mission menu</summary><div className="bout-menu-actions">
          {onPause && <button type="button" onClick={() => act(onPause)}>Pause mission</button>}
          {onBingo && <button type="button" onClick={() => act(onBingo)}>Bingo Book</button>}
          {onWithdraw && <button type="button" onClick={() => act(onWithdraw)}>Withdraw squad</button>}
        </div></details></div>}
    </div>
    <div className="title-row"><span className="rank"><b>{mission?.rank || 'D'}</b><small>Rank</small></span>
      <div className="screen-title"><p className="kicker">Field Sparring · {mission?.title || 'Field mission'}</p>
        <h1 tabIndex={-1}>{skipped ? 'Practice Skipped' : completed ? 'Practice Complete' : 'A Friendly Bout'}</h1></div>
      <div className="destination plate"><span aria-hidden="true">◇</span><span><b>{travelFieldDestination(run) || (location === 'silverleaf' ? 'Silverleaf Stream' : 'Dawnwood Trail')}</b><small>Expected return Day {day + 1}</small></span></div>
    </div>
    <div className="route-rail" aria-label="Mission field route"><span><span aria-hidden="true">◇</span> Field route</span><ol>
      {Array.from({length:ROUTE_STAGES},(_,i)=>i+1).map(value=><li key={value} className={visited.has(value) ? 'visited' : ''}
        aria-current={value === stage ? 'step' : undefined} aria-label={`Stage ${value}: ${value === stage ? 'current' : visited.has(value) ? 'completed' : 'upcoming'}`}>{value}</li>)}
      </ol><span className="route-phase"><Glyph name="book"/>{phase}</span><span className="stage-read"><b>Stage {stage} / {ROUTE_STAGES}</b><small>{route?.visited?.length || 0} {(route?.visited?.length || 0) === 1 ? 'stop' : 'stops'} completed</small></span>
    </div>
  </header>;
}

function Participants({run, people, candidates, labels, completed, onSelect, exercise}) {
  const count = new Set(candidates.flat().filter(person => person.id !== joninId).map(person => person.id)).size;
  return <section className="participants" aria-label={completed ? 'Recorded participants' : 'Sparring participants'}>
    <div className="participants-heading"><p className="kicker">{completed ? 'Recorded participants' : exercise === 'coached' ? 'Choose the coach and learner' : 'Choose the sparring pair'}</p>
      <small>{completed ? 'Recorded' : `${count} eligible ${count === 1 ? 'student' : 'students'}`}</small></div>
    <div className="participant-slots">{labels.map((label, i) => {
      const person = people[i];
      const content = <><span className="participant-portrait" aria-hidden="true">{person ? <>
        <FieldPortrait run={run} actorId={person.id} name={person.name}/><img className="portrait-ring" src="/images/ui/seal-archive/jade-ring.webp" alt=""/>
      </> : <span>+</span>}</span><span className="participant-copy"><b>{person?.name || `Choose ${label.toLowerCase()}`}</b>
        <small>{person ? `Taijutsu ${taijutsuFor(run, person.id)} · Fatigue ${person.fatigue ?? 0}` : 'Available deployed shinobi'}</small></span></>;
      return completed ? <div key={i} className="participant-slot" data-actor-id={person?.id}>{content}</div>
        : <label key={i} className="participant-slot" data-actor-id={person?.id}>{content}
          <select aria-label={label} value={person?.id || ''} onChange={event=>onSelect(i, event.target.value)} disabled={!candidates[i].length}>
            {(!person || !candidates[i].length) && <option value="">Choose {label.toLowerCase()}</option>}
            {candidates[i].map(candidate=><option key={candidate.id} value={candidate.id}>{candidate.name} · {rankFor(run, candidate.id)}</option>)}
          </select></label>;
    })}</div>
  </section>;
}

function ExerciseOptions({active, choices, onSelect, coachingHint}) {
  return <section className="exercise-section" aria-label="Choose a sparring exercise">
    <div className="drill-grid exercises">{exercises.map(([id,spec])=>{
      const unavailable = !choices[id].length;
      return <button key={id} type="button" className="drill-card exercise-card exercise" data-exercise={id} disabled={unavailable}
        aria-describedby={unavailable && id === 'coached' ? 'sparring-coached-reason' : undefined}
        aria-pressed={active === id} onClick={()=>onSelect(id)}>
        <img className="drill-art" src={icon(id)} alt=""/><span className="drill-copy"><b>{spec.title}</b>
          <span className="drill-forecast">{spec.summary.replace(' proficiency each', '')}</span></span>
        {active === id && <span className="drill-selected"><Glyph name="check"/></span>}
      </button>;
    })}</div>
    {coachingHint && <p className="coached-reason" id="sparring-coached-reason">{coachingHint}</p>}
  </section>;
}

const range = (lower, upper) => lower === upper ? upper : `${lower}–${upper}`;

function ForecastStat({kind, label, before, minimum, maximum}) {
  return <div className={`metric-${kind}`} data-resource={kind === 'gain' ? 'taijutsu' : kind} data-before={before}
    data-after={before + maximum} data-after-min={before + minimum} data-delta={maximum} data-delta-min={minimum}>
    <dt>{label}</dt><dd><span>{before}</span><i aria-hidden="true">→</i><b>{range(before + minimum, before + maximum)}</b><small>+{range(minimum, maximum)}</small></dd>
  </div>;
}

function DevelopmentCard({cost, change, completed, actor}) {
  const hp = cost.hpBefore ?? actor?.hp;
  const hpAfter = completed ? hp - (cost.hpLoss || 0) : hp;
  return <article className="forecast-person stat-card" data-actor-id={cost.id}>
    <div className="forecast-name"><b>{cost.name}</b><small>{completed ? 'Saved result' : change ? 'Permanent proficiency' : 'Coach'}</small></div>
    <dl className="forecast-metrics">
      {change ? <ForecastStat label={change.label} kind="gain" before={change.before}
        minimum={(completed ? change.after : change.afterMin ?? change.after) - change.before} maximum={change.after - change.before}/>
        : <div className="stat-note"><dt>Coaching</dt><dd>Demonstrates and corrects the exercise.</dd></div>}
      <ForecastStat label="Fatigue" kind="fatigue" before={cost.fatigueBefore}
        minimum={completed ? cost.fatigue : cost.fatigueMin ?? cost.fatigue} maximum={cost.fatigue}/>
    </dl>
    {Number.isFinite(hp) && <p className="hp-record" data-resource="hp" data-before={hp} data-after={hpAfter}>
      {!completed && cost.hpRisk ? `HP ${hp} · ${Math.round(cost.hitChance * 100)}% glancing-hit chance · −${cost.hpRisk} HP if hit`
        : `HP ${hp} → ${hpAfter} · ${hpAfter === hp ? 'unchanged' : `−${cost.hpLoss} HP`}`}
    </p>}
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

function Forecast({details, routeActors, exercise, completed, skipped}) {
  return <section className="practice-forecast" aria-live={completed ? undefined : 'polite'} aria-label={completed ? 'Recorded development' : 'Expected development'}>
    <header className="forecast-heading"><p className="kicker">{completed ? 'Saved field record' : 'Before → after practice'}</p>
      <h2>{skipped ? 'Continued without practice' : completed ? 'Development recorded' : 'Expected development'}</h2></header>
    {skipped ? <p className="practice-empty">No Taijutsu gains, fatigue, chakra cost, HP loss or relationship changes from this stop.</p>
      : !details?.costs?.length ? <p className="practice-empty">{details?.reason || 'Choose an eligible pair to see projected gains and costs.'}</p> : <>
        {details.costs.map(cost=><DevelopmentCard key={cost.id} cost={cost} change={details.changes?.find(change=>change.id === cost.id)}
          actor={routeActors.find(actor=>actor.id === cost.id)} completed={completed}/>)}
        <p className="practice-safety">{completed ? 'Progress and costs saved' : exercise === 'hard' ? 'Possible HP loss · No lasting injury' : 'Controlled practice · No injury risk'}</p>
        <p className="chakra-note">Chakra unchanged for both shinobi</p>
        <BoutRecords details={details} completed={completed}/>
      </>}
  </section>;
}

export default function SparringBout({run, node, outcome, error, onConfirm, onSkip, onContinue, onPause, onWithdraw, onBingo}) {
  const completed = Boolean(outcome), skipped = Boolean(outcome?.skipped), root = useRef(null);
  const members = useMemo(()=>fieldLearners(run).sort((a,b)=>a.name.localeCompare(b.name)),[run]);
  const choices = useMemo(()=>Object.fromEntries(exercises.map(([id])=>[id, completed ? [] : pairedChoices(run,'spar',id)])),[run, completed]);
  function pickPair(available, previous = {}) {
    const match = (actorId,partnerId) => available.find(pair=>pair.actorId === actorId && pair.partnerId === partnerId);
    const {actorId, partnerId} = previous;
    return match(actorId,partnerId) || members.map(person=>match(actorId,person.id)).find(Boolean)
      || members.map(person=>match(person.id,partnerId)).find(Boolean)
      || members.flatMap(actor=>members.map(partner=>match(actor.id,partner.id))).find(Boolean) || {};
  }
  const [selection, setSelection] = useState(()=>{
    const exercise = exercises.find(([id])=>choices[id].length)?.[0] || 'technical';
    return {exercise,...pickPair(choices[exercise])};
  });
  const exercise = (completed ? outcome.exercise : selection.exercise) || 'technical';
  const spec = SPARRING_EXERCISES[exercise] || SPARRING_EXERCISES.technical;
  const choice = {mode:'spar',...selection};
  const details = completed ? outcome : previewPairedPractice(run,choice);
  const field = routeFieldState(run), route = field?.routeMap, routeActors = field?.actors || [];
  const stage = node?.stage || route?.nodes.find(entry=>entry.id === (route.active || route.visited.at(-1)))?.stage || route?.visited.length || 1;
  const location = routeFieldKey(run) === 'herb' ? 'silverleaf' : 'dawn';
  const slots = ['actorId','partnerId'];
  const ids = completed ? (outcome.costs || []).map(cost=>cost.id) : slots.map(key=>choice[key]);
  const labels = exercise === 'coached' ? ['Coach','Learner'] : ['Shinobi 1','Shinobi 2'];
  const people = ids.map((id,i)=>members.find(person=>person.id === id) || (completed && outcome.costs?.[i]
    ? {...outcome.costs[i],fatigue:outcome.costs[i].fatigueBefore + outcome.costs[i].fatigue} : null));
  const options = choices[exercise] || [];
  const candidates = slots.map((key,i)=>members.filter(person=>options.some(pair=>pair[key] === person.id
    && (!ids[1-i] || pair[slots[1-i]] === ids[1-i]))));
  const coachDeployed = members.some(person=>person.id === joninId);
  const coachingHint = choices.coached.length ? '' : !coachDeployed ? 'An available deployed Jōnin is required for coached practice.'
    : coachingLevel(run) < 70 ? coachingRequirement : 'No eligible coach and learner pair. Check Taijutsu proficiency and available fatigue.';
  const note = completed ? outcome.text || 'The squad continued without practice.' : exercise === 'hard'
    ? 'A faster bout can earn more progress, but a glancing hit can cost HP. This stop permits one practice decision.'
    : exercise === 'coached' ? 'A qualified Jōnin demonstrates and corrects the learner’s footing. This stop permits one practice decision.'
      : 'A controlled exchange builds permanent Taijutsu proficiency. This stop permits one practice decision.';
  let summary = 'Choose an eligible sparring pair.';
  if (skipped) summary = 'No gains or costs';
  else if (details?.costs?.length) {
    const [a,b] = details.costs, [first, second] = details.changes || [];
    const gain = change => [((completed ? change.after : change.afterMin ?? change.after) - change.before), change.after - change.before];
    const fatigue = cost => [completed ? cost.fatigue : cost.fatigueMin ?? cost.fatigue, cost.fatigue];
    const same = (x,y) => x[0] === y[0] && x[1] === y[1];
    summary = details.costs.map(cost=>cost.name).join(' + ');
    if (a && b && first && second && same(gain(first),gain(second)) && same(fatigue(a),fatigue(b))) {
      summary += ` · +${range(...gain(first))} Taijutsu · +${range(...fatigue(a))} fatigue each`;
    } else if (completed) summary += ' · Development recorded';
  }
  useLayoutEffect(()=>{
    const host = root.current?.closest('.dv14-content');
    if (host) host.scrollTop = 0;
    if (completed) root.current?.querySelector('h1')?.focus({preventScroll:true});
  },[completed]);

  return <section ref={root} className="sparring-bout" data-exercise={exercise} data-phase={skipped ? 'skipped' : completed ? 'result' : 'setup'} data-location={location}>
    <Header {...{run,stage,route,location,completed,skipped,onPause,onWithdraw,onBingo}}/>
    <div className="ledger-workspace">
      <section className="ledger-scene" aria-label="Sparring scene">
        <div className="scene-frame brass"><figure className="hero practice-scene" data-location={location}>
          {!skipped && <><PairFigure run={run} person={people[0]} side="left"/><PairFigure run={run} person={people[1]} side="right"/></>}
          <span className="scene-place plate">{travelFieldDestination(run) ? 'Field practice courtyard' : location === 'silverleaf' ? 'Silverleaf practice veranda' : 'Dawn village practice courtyard'}</span>
          <figcaption className="scene-caption"><p className="kicker">{skipped ? 'Onward with the mission' : 'A moment between missions'}</p>
            <h2>{skipped ? 'The trail continues' : outcome && !outcome.exercise ? 'Sparring practice' : spec.title}</h2>
            <p>{skipped ? 'The squad moves on without practicing.' : sceneCopy[exercise]}</p></figcaption>
        </figure></div>
        <div className="practice-note"><span className="note-mark" aria-hidden="true">◇</span><p>{note}</p></div>
      </section>
      <section className="ledger-panel brass">
        {!completed ? <><header className="ledger-heading"><h2>Sharpen your technique</h2></header>
          <ExerciseOptions active={exercise} choices={choices} coachingHint={coachingHint}
            onSelect={id=>setSelection(previous=>({exercise:id,...pickPair(choices[id],{
              ...previous, partnerId:id === 'coached' ? previous.partnerId || previous.actorId : previous.partnerId,
            })}))}/>
        </> : !skipped && <div className="recorded-line"><img className="drill-art" src={icon(exercise)} alt=""/>
          <span><small className="kicker">Completed exercise</small><b>{outcome.exercise ? spec.title : 'Sparring practice'}</b></span><Glyph name="check"/></div>}
        {!skipped && <Participants {...{run,people,candidates,labels,completed,exercise}}
          onSelect={(i,id)=>setSelection(previous=>({...previous,[slots[i]]:id}))}/>}
        <Forecast {...{details,routeActors,exercise,completed,skipped}}/>
        {error && <p className="practice-error sparring-error" role="alert">{error}</p>}
      </section>
    </div>
    <footer className="review-footer"><div className="footer-summary"><img className="drill-art" src={icon(exercise)} alt=""/><span>
      <small className="kicker">{completed ? 'Field record' : 'Practice forecast'}</small><b>{summary}</b>
      <small>{skipped ? 'The squad continues onward' : completed ? 'Chakra unchanged' : 'No chakra cost · One practice decision at this stop'}</small>
    </span></div><div className="footer-actions">{completed ? <button type="button" className="primary brush" onClick={onContinue}>Continue mission<Glyph name="arrow"/></button>
      : <><button type="button" className="secondary plate" onClick={onSkip}>Continue onward<small>Skip without gains or costs</small></button>
        <button type="button" className="primary brush" disabled={!details?.ok} onClick={()=>details?.ok && onConfirm(choice)}>Begin sparring<Glyph name="arrow"/></button></>}
    </div></footer>
  </section>;
}
