import React, {useId, useMemo, useRef, useState} from 'react';
import FieldPortrait from './FieldPortrait.jsx';
import {FUNDAMENTALS, fundamentalChoices, fundamentalMembers, previewFundamental} from './fundamentalPractice.js';
import {proficiencyScoreForActor} from './jutsuProficiency.js';
import {ROUTE_STAGES} from './missionRoute.js';
import {routeFieldState} from './routeFieldState.js';
import './field-first-aid.css';

const art = '/images/field-first-aid';
const joninId = 'player-jonin';
const treatments = {
  bandage: {icon: 'bandage', tag: 'Field Medicine', benefit: 'Up to 38 HP', cost: '1 First Aid Kit', fatigue: '+2 helper fatigue',
    action: 'Apply bandage', detail: 'Field Medicine practice · 1 kit used'},
  medical: {icon: 'healing-palm', tag: 'Known technique', benefit: 'Up to 20 HP', cost: '−10 healer chakra', fatigue: '+3 healer fatigue',
    action: 'Begin practice', detail: 'Known technique · No kit used'},
  learn: {icon: 'lesson', tag: 'No HP restored', benefit: '+25 learning', cost: '−4 chakra each', fatigue: '+3 fatigue each',
    action: 'Begin lesson', detail: 'Supervised study · No HP restored'},
};
const careSpecs = FUNDAMENTALS.aid.options;
const order = Object.keys(treatments);
const number = value => Number(Number(value).toFixed(2));
const delta = value => `${value < 0 ? '−' : '+'}${number(Math.abs(value))}`;
const firstName = name => name.split(' ')[0];
const roleLabel = role => role === 'Teacher' ? 'Tutor' : role;
const geninFirst = (a, b) => Number(a.actorId === joninId) - Number(b.actorId === joninId);

function Panel({name, title, children}) {
  const id = useId();
  return <section className={`first-aid-panel first-aid-${name}`} aria-labelledby={id}>
    <h2 id={id}>{title}</h2>
    {children}
  </section>;
}

function MissionHeading({run, node, outcome, onPause, onBingo, onWithdraw}) {
  const menu = useRef(null);
  const map = routeFieldState(run)?.routeMap;
  const stage = node?.stage ?? Math.max(1, (map?.visited?.length ?? 0) + (outcome ? 0 : 1));
  const location = run.missions.activeMission?.destination || 'Dawn Village';
  const invoke = action => {
    menu.current.open = false;
    action();
  };

  return <header className="first-aid-topbar">
    <div className="first-aid-title first-aid-event-title"><b aria-hidden="true">✧</b> Field Medicine</div>
    <div className="first-aid-route">{location} <b aria-hidden="true">◆</b> Stage {stage} of {ROUTE_STAGES}</div>
    {(onPause || onBingo || onWithdraw) && <details ref={menu} className="first-aid-menu">
      <summary title="Mission controls" aria-label="Mission controls">⟲</summary>
      <div className="first-aid-menu-actions">
        {onPause && <button type="button" onClick={() => invoke(onPause)}>Pause</button>}
        {onBingo && <button type="button" onClick={() => invoke(onBingo)}>Bingo Book</button>}
        {onWithdraw && <button type="button" onClick={() => invoke(onWithdraw)}>Withdraw</button>}
      </div>
    </details>}
  </header>;
}

function Hero({outcome}) {
  let title = 'Field First Aid';
  let description = 'Treat a squadmate before returning to the trail.';
  if (outcome?.skipped) {
    title = 'First Aid Skipped';
    description = 'The squad moves on without applying treatment.';
  } else if (outcome) {
    const [lead, partner] = outcome.costs ?? [];
    title = outcome.learning ? outcome.learned ? 'Technique Learned' : 'Lesson Complete' : 'First Aid Complete';
    description = outcome.text;
    if (lead && partner) {
      description = {
        bandage: `${lead.name} dresses ${firstName(partner.name)}’s wound. The squad packs away its supplies.`,
        medical: `${lead.name} uses Healing Palm to ease ${firstName(partner.name)}’s wound.`,
        learn: `${lead.name} studies Healing Palm under ${firstName(partner.name)}’s supervision.`,
      }[outcome.exercise] ?? description;
    }
  }
  return <section className="first-aid-hero">
    <span className="first-aid-hero-frame" aria-hidden="true"/>
    <div className="first-aid-hero-copy">
      <span className="first-aid-kicker"><b aria-hidden="true">✧</b>{outcome ? 'Field report' : 'Mission route · Squad care'}</span>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  </section>;
}

function AidScreen({outcome, children, onSkip, onBegin, onContinue, ready, action, error, ...mission}) {
  const phase = outcome?.skipped ? 'skipped' : outcome ? 'result' : 'setup';
  return <section className="first-aid" data-phase={phase}>
    <MissionHeading {...mission} outcome={outcome}/>
    <div className="first-aid-layout">
      <Hero outcome={outcome}/>
      {children}
    </div>
    <footer className="first-aid-actions">
      {outcome ? <p>Return to the route to choose the next stop.</p>
        : <button type="button" className="first-aid-action first-aid-action--secondary secondary" onClick={onSkip}>
          Continue onward <span aria-hidden="true">→</span>
        </button>}
      {error && <p role="alert" className="first-aid-forecast-note">{error}</p>}
      <button type="button" className="first-aid-action first-aid-action--primary primary" disabled={!outcome && !ready}
        onClick={outcome ? onContinue : onBegin}>
        {outcome ? 'Continue mission' : action} <span aria-hidden="true">→</span>
      </button>
    </footer>
  </section>;
}

function CareIcon({exercise}) {
  return <span className="first-aid-drill-icon" aria-hidden="true">
    <img src={`${art}/${treatments[exercise].icon}.webp`} alt="" draggable={false}/>
  </span>;
}

function CareOptions({options, exercise, onChange}) {
  return <Panel name="care" title="Choose care">
    <div className="first-aid-drills">
      {order.map(id => {
        const treatment = treatments[id];
        const available = options[id].length > 0;
        return <button type="button" key={id} className="first-aid-drill" aria-pressed={id === exercise}
          data-available={available} onClick={() => onChange(id)}>
          <CareIcon exercise={id}/>
          <span className="first-aid-drill-label">
            <strong>{careSpecs[id].title}</strong>
            <small>{available ? treatment.tag : 'Unavailable'}</small>
          </span>
          <span className="first-aid-drill-facts">
            <b>{treatment.benefit}</b><span>{treatment.cost}</span><span>{treatment.fatigue}</span>
          </span>
        </button>;
      })}
    </div>
  </Panel>;
}

function roleDetail(run, person, role) {
  const member = run.squad.find(entry => entry.id === person.id);
  if (role === 'Patient') return Number.isFinite(person.hp) ? `HP ${person.hp} / ${person.maxHp}` : '';
  if (role === 'Learner' && person.stats) {
    const requirement = member ? `Medical Arts aptitude ${member.hidden?.specialtyAptitudes?.['Medical Arts'] ?? 0}` : 'Medical Arts Jōnin';
    return `Control ${number(person.stats.Control)} · ${requirement}`;
  }
  if (role === 'Tutor' || role === 'Healer') {
    const actor = member ? {kind: 'genin', sourceStudent: member, affinity: person.affinity}
      : {kind: 'jonin', jonin: run.jonin, affinity: person.affinity};
    const score = proficiencyScoreForActor(actor, 'Healing Palm');
    if (score != null) return `${score}% Healing Palm proficiency`;
  }
  return Number.isFinite(person.fatigue) ? `Fatigue ${person.fatigue}` : '';
}

function Person({run, person, role, onSelect, canChange}) {
  const className = `first-aid-person${role === 'Patient' ? ' first-aid-person-patient' : ''}`;
  const rank = person && (person.id === joninId ? 'Jōnin' : run.squad.find(member => member.id === person.id)?.rank);
  const content = <>
    {person && <span className="first-aid-portrait"><FieldPortrait run={run} actorId={person.id} name={person.name}/></span>}
    <span className="first-aid-person-copy">
      <small>{role}{rank && ` · ${rank}`}</small>
      <strong>{person?.name ?? 'Unavailable'}</strong>
      {person && <span>{roleDetail(run, person, role)}</span>}
    </span>
    {canChange && <span className="first-aid-person-edit" aria-hidden="true">›</span>}
  </>;
  return canChange ? <button type="button" className={className} onClick={onSelect}
    aria-haspopup="dialog" aria-label={`Change ${role.toLowerCase()}`}>
    {content}
  </button> : <div className={className}>{content}</div>;
}

function Metric({kind, label, before, after, amount, beforeText, afterText}) {
  return <div className={`first-aid-metric first-aid-metric--${kind}`}>
    <span className="first-aid-metric-caption">{label}</span>
    <div className="first-aid-metric-reading">
      <strong>{beforeText ?? number(before)} <i aria-hidden="true">→</i> {afterText ?? number(after)}</strong>
      <b>{delta(amount ?? after - before)}</b>
    </div>
  </div>;
}

function Forecast({data, exercise, result = false, unavailable}) {
  const {supply, healing} = data;
  const [lead, tutor] = data.costs ?? [];
  const skill = data.changes?.find(change => change.label === 'Field Medicine');
  const tier = skill?.beforeText?.split(' ').slice(0, -1).join(' ');
  const afterTier = skill?.afterText?.split(' ').slice(0, -1).join(' ');
  const skillReading = text => text?.split(' ').at(-1)?.replace('/', ' / ');
  let note = 'No kit used.';
  if (exercise === 'bandage') note = `${tier ? `${firstName(lead.name)} practices Field Medicine at the ${tier} tier. ` : ''}No chakra cost.`;
  if (exercise === 'bandage' && tier && afterTier && tier !== afterTier) {
    note = `Field Medicine ${tier} → ${afterTier}. No chakra cost.`;
  }
  if (exercise === 'learn' && tutor) {
    note = `${firstName(tutor.name)} · Chakra ${number(tutor.chakraBefore)} → ${number(tutor.chakraBefore - tutor.chakra)} · Fatigue ${tutor.fatigueBefore} → ${tutor.fatigueBefore + tutor.fatigue}. ${data.learned ? 'Healing Palm becomes available in combat.' : 'No HP restored.'}`;
  }
  return <Panel name="forecast" title={result ? 'Saved results' : 'Care forecast'}>
    <div aria-live={result ? 'off' : 'polite'}>
      {unavailable ? <p className="first-aid-forecast-note">{unavailable}</p> : <>
        <div className="first-aid-metrics">
          {healing && <Metric kind="health" label={`${firstName(healing.name)}’s HP`} {...healing}/>}
          {supply && <Metric kind="supply" label={supply.label} before={supply.before} after={supply.after}/>}
          {data.changes?.filter(change => change !== skill).map(change => <Metric key={change.label}
            kind="progress" label={change.label} before={change.before} after={change.after}
            beforeText={`${number(change.before)}%`} afterText={`${number(change.after)}%`}/>)}
          {lead?.chakra > 0 && <Metric kind="chakra" label={`${firstName(lead.name)}’s chakra`}
            before={lead.chakraBefore} after={lead.chakraBefore - lead.chakra}/>}
          {lead?.fatigue > 0 && <Metric kind="fatigue" label={`${firstName(lead.name)}’s fatigue`}
            before={lead.fatigueBefore} after={lead.fatigueBefore + lead.fatigue}/>}
          {skill && <Metric kind="field-medicine" label={skill.label} before={skill.before} after={skill.after}
            beforeText={skillReading(skill.beforeText)} afterText={skillReading(skill.afterText)}/>}
        </div>
        <p className="first-aid-forecast-note">{result && <><b aria-hidden="true">✓</b> Care and costs recorded. </>}{note}</p>
      </>}
    </div>
  </Panel>;
}

function unavailableReason(run, exercise, roster) {
  if (exercise === 'bandage' && !routeFieldState(run)?.inventory?.['first-aid-kit']) {
    return 'Bandaging requires a First Aid Kit. Pack one before departure or find one along the route.';
  }
  if (exercise !== 'learn' && !roster.some(person => person.maxHp - person.hp > 0 && person.maxHp - person.hp <= 38)) {
    return 'This treatment requires a conscious squadmate with 1–38 missing HP.';
  }
  if (exercise === 'bandage') return 'Bandaging requires a second shinobi who can take 2 fatigue.';
  if (exercise === 'medical') return 'The healer must already know Healing Palm, meet medical foundations, and be able to spend 10 chakra and take 3 fatigue.';
  return 'Study requires an eligible learner with 45 Control and medical aptitude, a qualified tutor with 70+ Healing Palm proficiency, and enough chakra and fatigue capacity for both.';
}

export default function FieldFirstAid({run, onConfirm, onSkip, ...mission}) {
  const roster = useMemo(() => fundamentalMembers(run), [run]);
  const options = useMemo(() => Object.fromEntries(order.map(exercise =>
    [exercise, fundamentalChoices(run, 'aid', exercise).sort(geninFirst)])), [run]);
  const [preference, setChoice] = useState(() => order.map(exercise => options[exercise][0]).find(Boolean)
    ?? {mode: 'aid', exercise: 'bandage'});
  const [pickerRole, setPickerRole] = useState(0);
  const picker = useRef(null);
  const pickerTitle = useId();
  const {exercise} = preference;
  const candidates = options[exercise];
  const choice = candidates.find(candidate => candidate.actorId === preference.actorId && candidate.partnerId === preference.partnerId)
    ?? candidates.find(candidate => candidate.actorId === preference.actorId)
    ?? candidates[0] ?? preference;
  const {actorId, partnerId} = choice;
  const roles = careSpecs[exercise].roles.map(roleLabel);
  const selection = [actorId, partnerId];
  const pickerChoices = new Set((pickerRole === 0 ? candidates : candidates.filter(candidate => candidate.actorId === actorId))
    .map(candidate => pickerRole === 0 ? candidate.actorId : candidate.partnerId));
  const preview = previewFundamental(run, choice);

  function changeCare(id) {
    const available = options[id];
    setChoice(available.find(candidate => candidate.actorId === actorId && candidate.partnerId === partnerId)
      ?? available.find(candidate => candidate.actorId === actorId)
      ?? available[0] ?? {mode: 'aid', exercise: id});
  }

  function openPicker(index) {
    setPickerRole(index);
    picker.current.showModal();
  }

  function selectPerson(id) {
    if (pickerRole === 0) {
      const pairs = candidates.filter(candidate => candidate.actorId === id);
      setChoice(pairs.find(candidate => candidate.partnerId === partnerId) ?? pairs[0]);
    } else {
      setChoice(candidates.find(candidate => candidate.actorId === actorId && candidate.partnerId === id));
    }
    picker.current.close();
  }

  return <AidScreen run={run} {...mission} onSkip={onSkip} onBegin={() => onConfirm(choice)}
    action={treatments[exercise].action} ready={preview.ok}>
    <CareOptions exercise={exercise} options={options} onChange={changeCare}/>
    <Panel name="roles-panel" title="Assign roles">
      <div className="first-aid-roles">
        {roles.map((role, index) => <Person key={role} run={run} role={role}
          person={roster.find(person => person.id === selection[index])}
          canChange={candidates.length > 0} onSelect={() => openPicker(index)}/>)}
      </div>
    </Panel>
    <Forecast data={preview} exercise={exercise}
      unavailable={!preview.ok && (candidates.length ? preview.reason : unavailableReason(run, exercise, roster))}/>
    <dialog ref={picker} className="first-aid-picker" aria-labelledby={pickerTitle}>
      <div className="first-aid-picker-header">
        <h2 id={pickerTitle}>Choose {roles[pickerRole].toLowerCase()}</h2>
        <button type="button" className="first-aid-picker-close" aria-label="Close participant list"
          onClick={() => picker.current.close()}>×</button>
      </div>
      <div className="first-aid-roster">
        {roster.filter(person => pickerChoices.has(person.id)).map(person => <button type="button" key={person.id}
          className="first-aid-person" aria-pressed={selection[pickerRole] === person.id}
          onClick={() => selectPerson(person.id)}>
          <span className="first-aid-portrait"><FieldPortrait run={run} actorId={person.id} name={person.name}/></span>
          <span className="first-aid-person-copy">
            <strong>{person.name}</strong>
            <small>{person.id === joninId ? 'Jōnin' : run.squad.find(member => member.id === person.id)?.rank}</small>
            <span>{roleDetail(run, person, roles[pickerRole])}</span>
          </span>
        </button>)}
      </div>
    </dialog>
  </AidScreen>;
}

export function FieldFirstAidOutcome({run, outcome, onContinue, ...mission}) {
  const exercise = treatments[outcome.exercise] ? outcome.exercise : 'bandage';
  const participants = routeFieldState(run)?.actors ?? [];
  return <AidScreen run={run} outcome={outcome} onContinue={onContinue} {...mission}>
    {outcome.skipped ? <Panel name="forecast" title="Care skipped">
      <p className="first-aid-forecast-note">The squad carries on with its supplies and resources intact.</p>
    </Panel> : <>
      <Panel name="roles-panel" title="Squad members">
        <div className="first-aid-roles">
          {(outcome.costs ?? []).map(cost => {
            const actor = participants.find(person => person.id === cost.id);
            return <Person key={cost.id} run={run} role={roleLabel(cost.role)}
              person={{...actor, id: cost.id, name: cost.name, fatigue: cost.fatigueBefore + cost.fatigue}}/>;
          })}
        </div>
      </Panel>
      <Panel name="care" title={outcome.learning ? 'Lesson completed' : 'Care administered'}>
        <div className="first-aid-recorded-care">
          <CareIcon exercise={exercise}/>
          <div><h3>{careSpecs[exercise].title}</h3><p>{treatments[exercise].detail}</p></div>
        </div>
      </Panel>
      <Forecast data={outcome} exercise={exercise} result/>
    </>}
  </AidScreen>;
}
