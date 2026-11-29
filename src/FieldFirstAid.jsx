import React, {createContext, useContext, useEffect, useId, useMemo, useRef, useState} from 'react';
import {currentCampaignDay} from './campaignCalendar.js';
import {campaignInjuries} from './campaignInjuries.js';
import FieldPortrait from './FieldPortrait.jsx';
import {FUNDAMENTALS, fundamentalChoices, previewFundamental} from './fundamentalPractice.js';
import {medicalFoundations} from './fieldTechniqueLessons.js';
import {getJoninKnownTechniqueLabels} from './techniqueLearning.js';
import {GENIN_VISUAL_LIBRARY} from './geninAssets.js';
import {ROUTE_STAGES} from './missionRoute.js';
import {routeFieldKey, routeFieldState} from './routeFieldState.js';
import './field-first-aid.css';
import './field-first-aid-record.css';

export const FieldFirstAidPreviewCare = createContext(null);

const art = '/images/field-first-aid';
const joninId = 'player-jonin';
const treatments = {
  bandage: {icon:'bandage', tag:'Field Medicine', summary:'1 kit · +2 helper fatigue', action:'Apply bandage', short:'Bandage'},
  medical: {icon:'healing-palm', tag:'Known technique', summary:'10 chakra · +3 healer fatigue', action:'Begin practice', short:'Healing Palm practice'},
  learn: {icon:'lesson', tag:'No HP restored', summary:'4 chakra · +3 fatigue each', action:'Begin lesson', short:'Healing Palm study'},
};
const order = Object.keys(treatments);
const careSpecs = FUNDAMENTALS.aid.options;
const roleLabel = role => role === 'Teacher' ? 'Tutor' : role;
const firstName = name => name?.split(' ')[0] || 'Squad member';
const number = value => Number(Number(value).toFixed(2));
const delta = value => (value < 0 ? '−' : '+') + number(Math.abs(value));
const geninFirst = (a, b) => Number(a.actorId === joninId) - Number(b.actorId === joninId);
const pairKeys = ['actorId', 'partnerId'];
const healthState = (hp, maxHp) => hp <= 0 ? 'ko' : hp < maxHp ? 'injured' : 'neutral';
const roleMarks = {Helper:'✧', Healer:'✧', Patient:'✚', Learner:'◇', Tutor:'✦'};

function fieldRoster(run) {
  return (routeFieldState(run)?.actors ?? []).map(actor => {
    const leader = actor.id === joninId;
    const owner = leader ? run.jonin : run.squad.find(member => member.id === actor.id);
    const progress = leader ? owner : owner?.development;
    const profile = owner?.visualProfile;
    const artId = leader ? 'rin' : profile?.artSetId || profile?.libraryAssetId;
    const appearance = leader || Object.hasOwn(GENIN_VISUAL_LIBRARY, artId) ? artId : null;
    const state = healthState(actor.hp, actor.maxHp);
    return {...actor, appearance, state, rank:leader ? 'Jōnin' : owner?.rank || 'Genin',
      fatigue:Number(progress?.fatigue || 0), practiceInjury:progress?.injury, wounds:campaignInjuries(owner)};
  }).sort((a,b) => Number(a.id === joninId) - Number(b.id === joninId) || a.name.localeCompare(b.name));
}

function condition(person) {
  if (person.state === 'ko') return 'Knocked out';
  if (person.state === 'injured') return 'Hurt';
  return 'Full health';
}

function HealthBar({person}) {
  const percent = person.maxHp ? Math.max(0, Math.min(100, person.hp / person.maxHp * 100)) : 0;
  return <span className="faa-hpbar" aria-hidden="true"><i style={{width:percent + '%'}}/></span>;
}

function Portrait({run, person}) {
  const src = person.appearance && `${art}/a2/${person.appearance}-${person.state}.webp`;
  const [failed, setFailed] = useState(null);
  return src && src !== failed ? <img src={src} alt="" draggable={false} onError={() => setFailed(src)}/>
    : <FieldPortrait run={run} actorId={person.id} name={person.name}/>;
}

function MissionHeading({run, node, location, outcome, onPause, onBingo, onWithdraw}) {
  const menu = useRef(null);
  const mission = run.missions.activeMission;
  const route = routeFieldState(run)?.routeMap;
  const visits = route?.visited || [];
  const visited = new Set((route?.nodes || []).filter(stop => visits.includes(stop.id)).map(stop => stop.stage));
  const stage = node?.stage ?? Math.min(ROUTE_STAGES, Math.max(1, visits.length + (outcome ? 0 : 1)));
  const invoke = callback => { menu.current.open = false; callback(); };
  return <header className="faa-header">
    <div className="faa-toprow"><div className="faa-brand"><span aria-hidden="true">☀</span> Village in the Dawn <i aria-hidden="true"/> Day {currentCampaignDay(run)}</div>
      {(onPause || onBingo || onWithdraw) && <details ref={menu} className="first-aid-menu">
        <summary aria-label="Mission controls">Mission menu</summary>
        <div className="first-aid-menu-actions">
          {onPause && <button type="button" onClick={() => invoke(onPause)}>Pause mission</button>}
          {onBingo && <button type="button" onClick={() => invoke(onBingo)}>Bingo Book</button>}
          {onWithdraw && <button type="button" onClick={() => invoke(onWithdraw)}>Withdraw squad</button>}
        </div>
      </details>}
    </div>
    <div className="faa-titlerow"><span className="faa-rank"><b>{mission?.rank || 'D'}</b><small>RANK</small></span>
      <div className="faa-title"><p className="faa-kicker">Squad care · {mission?.title || 'Field mission'}</p><h1>Field First Aid</h1></div>
      <div className="faa-destination"><b>{location}</b><small>Trailslope shelter</small></div>
    </div>
    <div className="faa-route" aria-label="Mission field route"><span>◇ &nbsp;Field route</span><ol aria-label="Mission stages">
      {Array.from({length:ROUTE_STAGES}, (_,i) => i + 1).map(value => <li key={value} data-visited={visited.has(value) || undefined}
        aria-current={stage === value ? 'step' : undefined} aria-label={`Stage ${value}, ${stage === value ? 'current' : visited.has(value) ? 'completed' : 'upcoming'}`}>{value}</li>)}
    </ol><aside><b>Stage {stage} / {ROUTE_STAGES}</b><small>{visits.length} {visits.length === 1 ? 'stop' : 'stops'} completed</small></aside></div>
  </header>;
}

function ConditionGallery({run, roster, onClose}) {
  const dialog = useRef(null);
  const title = useId();
  const [activeId, setActive] = useState(roster.find(person => person.state !== 'neutral')?.id || roster[0]?.id);
  const member = roster.find(person => person.id === activeId) || roster[0];
  useEffect(() => { if (!dialog.current.open) dialog.current.showModal(); }, []);
  return <dialog ref={dialog} className="faa-portraits-dialog" aria-labelledby={title} onClose={onClose}
    onClick={event => { if (event.target === dialog.current) {
      const rect = dialog.current.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.current.close();
    } }}>
    <header className="faa-gallery-heading"><h2 id={title}>Portrait states</h2>
      <button type="button" autoFocus onClick={() => dialog.current.close()}>Close</button></header>
    <div className="faa-gallery-members" role="group" aria-label="Choose a squadmate">{roster.map(person =>
      <button type="button" key={person.id} aria-pressed={person.id === member?.id} onClick={() => setActive(person.id)}>
        <Portrait run={run} person={person}/><span>{person.name}</span></button>)}</div>
    {member && <section aria-label={member.name + ' health portraits'} className="faa-gallery-states">
      {(member.appearance ? ['neutral','injured','ko'] : [member.state]).map(state =>
        <figure key={state} data-condition={state}><div><Portrait run={run} person={{...member,state}}/></div>
          <figcaption><strong>{condition({state})}</strong>
            <small>{state === 'ko' ? '0 HP' : state === 'injured' ? 'Below maximum HP' : 'At maximum HP'}</small></figcaption>
        </figure>)}</section>}
  </dialog>;
}

function SquadCondition({run, roster, projected}) {
  const [galleryOpen, setGalleryOpen] = useState(false);
  const title = projected ? 'Projected squad condition' : 'Squad condition';
  return <section className="faa-squad" aria-label={title}><header className="faa-squad-heading"><h2>{title}</h2>
    {!!roster.length && <button className="faa-condition-link" type="button" aria-haspopup="dialog" onClick={() => setGalleryOpen(true)}>
      Portrait states <span aria-hidden="true">↗</span></button>}</header>
    <div className="faa-roster">{roster.map(person => <div key={person.id} className="faa-member" data-actor-id={person.id} data-condition={person.state}>
      <Portrait run={run} person={person}/><div><strong>{person.name}</strong><small>{person.hp} / {person.maxHp} HP</small>
        <em>{person.state === 'injured' ? `${person.maxHp - person.hp} HP missing` : condition(person)}</em>
        {!!person.wounds.length && <small>Battle wound on record</small>}</div><HealthBar person={person}/>
    </div>)}</div>
    {galleryOpen && <ConditionGallery run={run} roster={roster} onClose={() => setGalleryOpen(false)}/>}
  </section>;
}

function CareIcon({exercise}) {
  return <span className="first-aid-drill-icon" aria-hidden="true"><img src={`${art}/${treatments[exercise].icon}.webp`} alt="" draggable={false}/></span>;
}

function CareOptions({options, exercise, onChange, outcome, reviewing = false}) {
  const locked = reviewing || Boolean(outcome);
  return <section className="first-aid-care faa-care"><header><h2>Field care</h2><small>{outcome ? 'Field record' : reviewing ? 'Selected treatment' : 'Choose a treatment'}</small></header>
    {outcome && (!exercise || outcome.skipped) ? <div className="first-aid-recorded-care">
      {!outcome.skipped && exercise && <CareIcon exercise={exercise}/>}<div><h3>{outcome.skipped ? 'Care skipped' : careSpecs[exercise]?.title || 'Recorded first aid'}</h3>
        <p>{outcome.text || (outcome.skipped ? 'The squad continued without spending resources.' : 'The squad completed this stop.')}</p></div>
    </div> : <div className="first-aid-drills">{order.map(id => <button type="button" key={id} className="first-aid-drill"
      data-exercise={id} data-available={locked || options[id].length > 0} disabled={locked} aria-pressed={id === exercise} onClick={() => onChange(id)}>
      <CareIcon exercise={id}/><span className="first-aid-drill-label"><strong>{careSpecs[id].title}</strong>
        <small>{treatments[id].summary}</small></span><span className="faa-treatment-tag">{locked || options[id].length ? treatments[id].tag : 'Unavailable'}</span>
    </button>)}</div>}
  </section>;
}

function AidScreen({run, node, roster, exercise, outcome, review, onBack, onSkip, onBegin, onContinue, ready, error, names, children, ...controls}) {
  const phase = outcome?.skipped ? 'skipped' : outcome ? 'result' : review ? 'preview' : 'setup';
  const creekside = routeFieldKey(run) === 'herb';
  const location = creekside ? 'Silverleaf Stream' : run.missions.activeMission.destination || 'Dawnwood Trail';
  const sceneTitle = outcome?.skipped ? 'First aid skipped' : outcome?.learning ? outcome.learned ? 'Technique learned' : 'Lesson complete'
    : outcome ? 'First aid complete' : 'A steady hand';
  const sceneCopy = outcome?.text || (outcome ? 'Return to the route when the squad is ready.' : review ? 'Review the outcome before committing to care.' : 'Tend to the squad before pressing on.');
  return <section className="first-aid faa-shell" data-phase={phase} data-location={creekside ? 'silverleaf' : 'trail'}>
    <MissionHeading {...controls} {...{run,node,location,outcome}}/>
    <div className="first-aid-layout faa-workspace">
      <figure className="faa-scene"><span className="faa-place">{location} · Trailslope shelter</span>
        <figcaption className="faa-caption"><p className="faa-kicker">{outcome ? 'Field report' : 'A pause on the trail'}</p>
          <h2>{sceneTitle}</h2><p>{sceneCopy}</p></figcaption></figure>
      <SquadCondition run={run} roster={roster} projected={review}/>
      {children}
    </div>
    <footer className="first-aid-actions"><div className="faa-summary">
      {exercise && !outcome?.skipped && <CareIcon exercise={exercise}/>}<div><small>{outcome ? 'Field record' : review ? 'Treatment preview' : 'Selected care'}</small>
        <strong>{outcome?.skipped ? 'Continued without treatment' : [treatments[exercise]?.short, names].filter(Boolean).join(' · ') || 'Field First Aid'}</strong>
        <small>{outcome ? 'Stop completed' : review ? 'No resources spent yet' : 'One action at this stop'}</small></div></div>
      {error && <p role="alert" className="first-aid-forecast-note">{error}</p>}
      {!outcome && <button type="button" className="first-aid-action first-aid-action--secondary secondary" onClick={review ? onBack : onSkip}>
        {review ? 'Back to setup' : <>Continue onward<small>Skip this stop</small></>}</button>}
      <button type="button" className="first-aid-action first-aid-action--primary primary" disabled={!outcome && !ready}
        onKeyDown={event => { if (event.repeat && ['Enter',' '].includes(event.key)) event.preventDefault(); }}
        onClick={event => {
          // The same control advances two phases. A double-click must stop on the first preview.
          if (event.detail > 1) return;
          if (outcome) onContinue(); else onBegin();
        }}>
        {outcome ? 'Continue mission' : review ? treatments[exercise].action : 'Preview result'} <span aria-hidden="true">→</span></button>
    </footer>
  </section>;
}

function RolePlate({role, name}) {
  return <><span className="faa-role-mark" aria-hidden="true">{roleMarks[role] || '◇'}</span>
    <span><small>{role}</small><strong>{name || 'Unassigned'}</strong></span></>;
}

function RecordedPair({run, roster, exercise, costs}) {
  if (!costs?.length) return null;
  return <div className="faa-record-pair" aria-label="Treatment participants">{costs.map((cost,index) => {
    const role = roleLabel(cost.role || (careSpecs[exercise]?.roles || ['Helper','Patient'])[index]);
    const person = roster.find(member => member.id === cost.id);
    return <div key={cost.id || index} className="faa-record-person" data-actor-id={cost.id} data-condition={person?.state}>
      {person && <span className="faa-record-art"><Portrait run={run} person={person}/></span>}
      <div><small>{role}</small><strong>{cost.name || person?.name}</strong>
        {person && <span>{condition(person)} · {person.hp}/{person.maxHp} HP</span>}</div>
    </div>;
  })}</div>;
}

function unavailableReason(run, exercise, roster) {
  if (exercise === 'bandage' && !(routeFieldState(run)?.inventory?.['first-aid-kit'] > 0)) return 'Pack a First Aid Kit before departure or find one along the route.';
  if (exercise !== 'learn' && !roster.some(person => person.hp > 0 && !person.practiceInjury && person.maxHp - person.hp > 0 && person.maxHp - person.hp <= 38))
    return 'This treatment requires a conscious squadmate with 1–38 missing HP.';
  if (exercise === 'bandage') return 'Bandaging requires a second available shinobi with room for 2 fatigue.';
  if (exercise === 'medical') return 'A healer needs Healing Palm, medical foundations, 10 chakra and room for 3 fatigue.';
  return 'Study requires an eligible learner, a qualified tutor with 70 Healing Palm proficiency, and 4 chakra and room for 3 fatigue each.';
}

function blockedReason(run, exercise, person, slot, other, roster) {
  if (person.hp <= 0) return 'Knocked out';
  if (person.practiceInjury) return 'Recovering from injury';
  if (exercise !== 'learn' && slot === 1) {
    if (person.hp === person.maxHp) return 'Already at full health';
    if (person.maxHp - person.hp > 38) return 'More than 38 HP missing';
  }
  if (person.id === other) return 'Already assigned to the other role';
  if (!other) return unavailableReason(run, exercise, roster);
  const choice = {mode:'aid', exercise, [pairKeys[slot]]:person.id, [pairKeys[1-slot]]:other};
  return previewFundamental(run, choice).reason || 'No eligible partner';
}

// Use the resolver's full explanation for assistive text. Short card labels leave room for the portraits.
function cardReason(run, person, reason, exercise) {
  if (reason === 'Not enough chakra or fatigue capacity.' || reason === 'Participants need enough chakra and room for the fatigue cost.') {
    const chakra = exercise === 'medical' ? 10 : exercise === 'learn' ? 4 : 0;
    const fatigue = exercise === 'bandage' ? 2 : 3;
    if (person.chakra < chakra) return `Needs ${chakra} chakra`;
    if (person.fatigue + fatigue > 100) return 'Too fatigued';
    return 'Pair needs rest';
  }
  if (reason === 'The teacher must know Healing Palm, meet medical foundations, and have 70 proficiency.') {
    const known = person.id === joninId ? getJoninKnownTechniqueLabels(run.jonin) : run.squad.find(member => member.id === person.id)?.visible?.techniques || [];
    if (!known.includes('Healing Palm')) return 'Must know Healing Palm';
    if (!medicalFoundations(run, person.id)) return 'Needs medical foundations';
    return 'Needs Palm proficiency 70';
  }
  const labels = {
    'Requires 45 Control and 50 Medical Arts aptitude (or a Medical Arts Jōnin).': 'Needs medical foundations',
    'The healer must already know Healing Palm.': 'Must know Healing Palm',
    'This technique is already known.': 'Already knows Healing Palm',
    'Pack a First Aid Kit before departure or find one along the route.': 'No First Aid Kit',
    'This treatment requires a conscious squadmate with 1–38 missing HP.': 'No eligible patient',
    'Bandaging requires a second available shinobi with room for 2 fatigue.': 'No eligible helper',
    'A healer needs Healing Palm, medical foundations, 10 chakra and room for 3 fatigue.': 'No eligible healer',
    'Study requires an eligible learner, a qualified tutor with 70 Healing Palm proficiency, and 4 chakra and room for 3 fatigue each.': 'No eligible teaching pair',
  };
  return labels[reason] || reason;
}

function SquadRail({run, roster, exercise, choices, choice, slot, setSlot, onChange}) {
  const id = useId();
  const roles = careSpecs[exercise].roles.map(roleLabel);
  const selected = pairKeys.map(key => choice[key]);
  const other = selected[1-slot];
  const tabRefs = useRef([]);
  const cards = useMemo(() => roster.map(person => {
    const matches = choices.filter(pair => pair[pairKeys[slot]] === person.id);
    const match = matches.find(pair => pair[pairKeys[1-slot]] === other) || matches[0];
    let note;
    if (!match) note = blockedReason(run, exercise, person, slot, other, roster);
    else if (selected[slot] === person.id) note = 'Assigned';
    else if (other && match[pairKeys[1-slot]] !== other) note = 'Pairs with ' + firstName(roster.find(member => member.id === match[pairKeys[1-slot]])?.name);
    else note = 'Available';
    return {person,match,note,shortNote:match ? note : cardReason(run,person,note,exercise)};
  }), [run, roster, exercise, choices, slot, selected[slot], other]);
  function moveTab(event, index) {
    const next = ({ArrowRight:1-index, ArrowLeft:1-index, Home:0, End:1})[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setSlot(next);
    tabRefs.current[next]?.focus();
  }
  return <div className="faa-rail"><div className="faa-role-tabs" role="tablist" aria-label="Assign care roles">
    {roles.map((role,index) => <button key={role} ref={button => { tabRefs.current[index] = button; }} type="button" role="tab" id={id+'-tab-'+index}
      aria-controls={id+'-cards'} aria-selected={slot === index} tabIndex={slot === index ? 0 : -1} data-slot={index} data-actor-id={selected[index]}
      onClick={() => setSlot(index)} onKeyDown={event => moveTab(event,index)}>
      <RolePlate role={role} name={roster.find(person => person.id === selected[index])?.name}/></button>)}
  </div><div className="faa-candidates" role="tabpanel" aria-labelledby={id+'-tab-'+slot} id={id+'-cards'}>
    {cards.map(({person,match,note,shortNote}) => <button key={person.id} type="button" className="faa-candidate" data-actor-id={person.id} data-condition={person.state}
      data-eligible={!!match} title={!match ? note : undefined}
      aria-label={`${person.name}, ${person.rank}, ${condition(person)}, ${person.hp} of ${person.maxHp} HP. ${note}`} aria-disabled={!match} disabled={!match} aria-pressed={person.id === selected[slot]}
      onClick={() => match && onChange(match)}>
      <span className="faa-portrait-window"><Portrait run={run} person={person}/><small className="faa-card-rank">{person.rank}</small>
        {person.id === selected[slot] && <span className="faa-check" aria-label="Assigned">✓</span>}</span>
      <span className="faa-card-copy"><strong>{person.name}</strong><span className="faa-condition"><span>{condition(person)}</span><small>{person.hp}/{person.maxHp} HP</small></span>
        <HealthBar person={person}/><small className="faa-reason">{shortNote}</small></span>
    </button>)}
  </div></div>;
}

function Metric({resource, label, before, after, beforeText, afterText}) {
  if (!Number.isFinite(before) || !Number.isFinite(after)) return null;
  return <div className={`first-aid-metric first-aid-metric--${resource}`} data-resource={resource} data-before={before} data-after={after}>
    <span className="first-aid-metric-caption">{label}</span><div className="first-aid-metric-reading">
      <strong>{beforeText ?? number(before)} <i aria-hidden="true">→</i> {afterText ?? number(after)}</strong>
      <b>{delta(after - before)}</b></div>
  </div>;
}

function Forecast({data, exercise, unavailable, result, reviewing, children}) {
  const healing = data?.healing;
  const supply = data?.supply;
  const costs = data?.costs || [];
  let note = exercise === 'bandage' ? 'Bandaging practices Field Medicine. The helper spends one packed First Aid Kit.'
    : exercise === 'medical' ? 'Healing Palm uses chakra and practices a known technique.' : 'Healing Palm becomes available at 100% learning. No HP restored.';
  if (data?.learned) note = result ? 'Healing Palm is now available in combat.' : 'This lesson will unlock Healing Palm for combat.';
  const fieldSkill = data?.changes?.find(change => change.label === 'Field Medicine');
  const tier = text => text?.split(' ').slice(0,-1).join(' ');
  if (fieldSkill?.beforeText && fieldSkill.afterText && tier(fieldSkill.beforeText) !== tier(fieldSkill.afterText)) {
    note = `Field Medicine advances from ${tier(fieldSkill.beforeText)} to ${tier(fieldSkill.afterText)}. No chakra cost.`;
  }
  if (result && !exercise) note = data.text || 'Care recorded at this stop.';
  return <section className="first-aid-forecast faa-forecast"><header><h2>{data?.skipped ? 'Care skipped' : result ? 'Saved results' : reviewing ? 'Treatment preview' : 'Care forecast'}</h2>
    <small>{result ? 'Field record' : reviewing ? 'Projected outcome' : 'Before → after'}</small></header>{children}
    {data?.skipped ? <p className="first-aid-forecast-note">The squad spent no resources at this stop.</p>
      : unavailable ? <p className="first-aid-forecast-note" role="status">{unavailable}</p>
      : <div aria-live={result ? 'off' : 'polite'}>
        <div className="first-aid-metrics">
          {healing && <Metric resource="hp" label={`${firstName(healing.name)} · HP`} {...healing}/>}
          {(data?.changes || []).map((change,index) => {
            const fieldMedicine = change.label === 'Field Medicine';
            const fieldProgress = text => text?.split(' ').at(-1);
            return <Metric key={change.id + ':' + index} resource={fieldMedicine ? 'field-medicine' : 'progress'}
              label={`${firstName(change.name || costs.find(cost => cost.id === change.id)?.name)} · ${change.label}`}
              before={change.before} after={change.after}
              beforeText={fieldMedicine ? fieldProgress(change.beforeText) : `${number(change.before)}%`}
              afterText={fieldMedicine ? fieldProgress(change.afterText) : `${number(change.after)}%`}/>;
          })}
          {supply && <Metric resource="supply" label={supply.label} before={supply.before} after={supply.after}/>}
          {costs.map(cost => <React.Fragment key={cost.id}>
            {cost.chakra > 0 && <Metric resource="chakra" label={`${firstName(cost.name)} · Chakra`} before={cost.chakraBefore} after={cost.chakraBefore - cost.chakra}/>}
            {cost.fatigue > 0 && <Metric resource="fatigue" label={`${firstName(cost.name)} · Fatigue`} before={cost.fatigueBefore} after={cost.fatigueBefore + cost.fatigue}/>}
          </React.Fragment>)}
        </div><p className="first-aid-forecast-note">{note}</p>
      </div>}
  </section>;
}

export default function FieldFirstAid({run, onConfirm, onSkip, ...mission}) {
  const roster = useMemo(() => fieldRoster(run), [run]);
  const options = useMemo(() => Object.fromEntries(order.map(id => [id, fundamentalChoices(run,'aid',id)
    .sort(geninFirst)])), [run]);
  const initialCare = useContext(FieldFirstAidPreviewCare);
  const [preference,setChoice] = useState(() => options[initialCare]?.[0]
    || order.map(id => options[id][0]).find(Boolean) || {mode:'aid',exercise:'bandage'});
  const [slot,setSlot] = useState(0);
  const [reviewing,setReviewing] = useState(false);
  const exercise = preference.exercise;
  const choices = options[exercise];
  const choice = choices.find(pair => pair.actorId === preference.actorId && pair.partnerId === preference.partnerId)
    || choices.find(pair => pair.actorId === preference.actorId) || choices[0] || {mode:'aid',exercise};
  const preview = useMemo(() => choices.length ? previewFundamental(run,choice) : null, [run,choices,choice]);
  const names = preview?.costs?.map(cost => firstName(cost.name)).join(' + ');
  const review = reviewing && preview?.ok;
  const projected = review && preview.healing ? roster.map(person => person.id === preview.healing.id
    ? {...person,hp:preview.healing.after,state:healthState(preview.healing.after, person.maxHp)} : person) : roster;
  function changeCare(id) {
    const eligible = options[id];
    setChoice(eligible.find(pair => pair.actorId === choice.actorId && pair.partnerId === choice.partnerId)
      || eligible.find(pair => pair.actorId === choice.actorId) || eligible[0] || {mode:'aid',exercise:id});
    setSlot(0);
  }
  return <AidScreen {...mission} run={run} roster={projected} exercise={exercise} names={names} onSkip={onSkip}
    review={review} ready={preview?.ok} onBack={() => setReviewing(false)}
    onBegin={review ? () => onConfirm(choice) : () => setReviewing(true)}>
    <CareOptions {...{options,exercise}} reviewing={review} onChange={changeCare}/>
    <Forecast data={preview} exercise={exercise} reviewing={review} unavailable={preview?.ok ? null : preview?.reason || unavailableReason(run,exercise,roster)}>
      {review ? <RecordedPair run={run} roster={projected} exercise={exercise} costs={preview.costs}/>
        : <SquadRail {...{run,roster,exercise,choices,choice,slot,setSlot}} onChange={setChoice}/>}
    </Forecast>
  </AidScreen>;
}

export function FieldFirstAidOutcome({run, outcome, onContinue, ...mission}) {
  const roster = useMemo(() => fieldRoster(run), [run]);
  // Early route saves may contain only narrative text; never manufacture costs or a treatment for such records.
  const exercise = Object.hasOwn(treatments,outcome.exercise) ? outcome.exercise : null;
  const costs = outcome.costs || [];
  const names = costs.map(cost => firstName(cost.name)).join(' + ');
  return <AidScreen {...mission} {...{run,roster,exercise,outcome,names,onContinue}}>
    <CareOptions exercise={exercise} outcome={outcome}/>
    <Forecast data={outcome} exercise={exercise} result>
      {!outcome.skipped && <RecordedPair {...{run,roster,exercise,costs}}/>}
    </Forecast>
  </AidScreen>;
}
