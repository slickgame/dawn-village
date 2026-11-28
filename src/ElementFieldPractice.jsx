import React, {useId, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {currentCampaignDay} from './campaignCalendar.js';
import {ELEMENT_EXERCISES, FIELD_PRACTICE_BALANCE, affinityFor, fieldLearners, previewFieldPractice, practiceTechniques} from './fieldPractice.js';
import {elementPracticePresentation} from './elementPracticePresentation.js';
import {getGeninAsset, PROTOTYPE_VISUAL_ORDER} from './geninAssets.js';
import FieldPortrait from './FieldPortrait.jsx';
import {ROUTE_STAGES} from './missionRoute.js';
import {routeFieldKey, routeFieldState} from './routeFieldState.js';
import './element-sentry.css';

const art = '/images/element-development';
const icons = `${art}/sentry-v246`;
const natures = Object.keys(ELEMENT_EXERCISES);
const modes = ['nature', 'known', 'learn'];
const joninId = 'player-jonin';
const joninPortrait = new URL('../Jonin/Player_Jonin_Game_Ready_Assets/portraits/jonin_portrait_neutral.png', import.meta.url).href;
const glyphs = {
  crest:'M3 20h18M7 15 3 9m9 4V3m5 12 4-6',
  compass:'M12 1.5v2m0 17v2m8.5-10.5h2m-21 0h2M16.2 7.7l-2.5 6-5.9 2.5 2.5-6z M12 3.3a8.7 8.7 0 1 1 0 17.4 8.7 8.7 0 0 1 0-17.4z',
  flag:'M5 21V4c4-4 8 4 14 1v10c-6 3-10-4-14-1',
  book:'M3 4h7l2 2 2-2h7v14h-7l-2 2-2-2H3zM12 6v14',
  arrow:'M4 12h15m-6-6 6 6-6 6', check:'m5 12 4 4 10-10',
};
const number = value => Number.isFinite(value) ? Number(value.toFixed(2)) : '—';
const signed = value => `${value < 0 ? '−' : '+'}${number(Math.abs(value))}`;
const natureIcon = element => `${icons}/element-${element.toLowerCase()}.webp`;
const practiceIcon = (mode, element) => mode === 'nature' ? element === 'Wind' ? `${icons}/practice-shape-wind.webp` : natureIcon(element)
  : `${icons}/${mode === 'known' ? 'practice-refine-v3' : 'practice-learn'}.webp`;
const rankFor = (run, id) => id === joninId ? 'Jōnin' : run.squad.find(student => student.id === id)?.rank || 'Genin';

function Glyph({name}) {
  return <svg className="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={glyphs[name]}/></svg>;
}

function practiceOptions(run, element) {
  const byMode = {nature:[], known:[], learn:[]}, eligible = new Set();
  for (const actor of fieldLearners(run, element)) {
    for (const mode of modes) {
      const choices = mode === 'known' ? practiceTechniques(run, actor.id, element) : [{label:''}];
      const options = choices.flatMap(({label, score}) => {
        const choice = {element, mode, actorId:actor.id, technique:label};
        const preview = previewFieldPractice(run, choice);
        return preview.ok ? [{choice, preview, score}] : [];
      });
      if (options.length) { eligible.add(actor.id); byMode[mode].push({actor, options}); }
    }
  }
  return {byMode, eligible};
}

function ImageLayer({sources, ...attributes}) {
  const [index, setIndex] = useState(0);
  const source = [...new Set(sources.filter(Boolean))][index];
  return source ? <img {...attributes} src={source} alt="" draggable={false} onError={() => setIndex(next => next + 1)}/> : null;
}

function CharacterArt({run, actor}) {
  if (!actor) return null;
  const student = run.squad.find(entry => entry.id === actor.id);
  const isJonin = actor.id === joninId;
  const artId = isJonin ? 'jonin' : student?.visualProfile?.artSetId || student?.visualProfile?.libraryAssetId;
  const sign = isJonin || PROTOTYPE_VISUAL_ORDER.includes(artId) ? `/images/squad-instruction/field-signs/${artId}.webp` : null;
  const neutral = isJonin ? joninPortrait : student && getGeninAsset(student);
  return <ImageLayer key={actor.id} className="scene-character" sources={[sign, neutral]} data-actor-id={actor.id}/>;
}

function Portrait({run, actor}) {
  return <span className="portrait" aria-hidden="true"><FieldPortrait key={actor.id} run={run} actorId={actor.id} name={actor.name}/><img src="/images/ui/seal-archive/jade-ring.webp" alt=""/></span>;
}

function ParticipantSummary({run, actor, element, recorded}) {
  return <div className="participant-summary" data-actor-id={actor?.id}>
    {actor && <Portrait run={run} actor={actor}/>}
    <span><small className="kicker">{recorded ? 'Practiced shinobi' : 'Practicing shinobi'}</small><b>{actor?.name || 'No shinobi available'}</b>
      {actor && <small>{rankFor(run, actor.id)} · {element} affinity</small>}</span>
    <img className="participant-affinity" src={natureIcon(element)} alt=""/>
  </div>;
}

function stageOf(run, node) {
  const route = routeFieldState(run)?.routeMap;
  const id = node?.id || route?.active || route?.visited?.at(-1);
  return node?.stage || route?.nodes?.find(entry => entry.id === id)?.stage || 4;
}

function Header({run, node, title, result, skipped, onPause, onWithdraw, onBingo}) {
  const menu = useRef(null);
  const menuAction = callback => { if (menu.current) menu.current.open = false; callback(); };
  const state = routeFieldState(run), route = state?.routeMap, stage = stageOf(run, node);
  const visited = new Set((route?.visited || []).map(id => route?.nodes?.find(entry => entry.id === id)?.stage));
  const mission = run.missions?.activeMission;
  return <header className="review-header">
    <div className="top-row"><div className="brand"><Glyph name="crest"/>Village in the Dawn<i/>Day {currentCampaignDay(run)}</div>
      <div className="top-actions"><span className="plate">Sentry Ledger</span><details ref={menu} className="mission-menu"><summary>Mission menu</summary><div>
        {onPause && <button type="button" onClick={() => menuAction(onPause)}>Pause mission</button>}{onBingo && <button type="button" onClick={() => menuAction(onBingo)}>Bingo Book</button>}{onWithdraw && <button type="button" onClick={() => menuAction(onWithdraw)}>Withdraw squad</button>}
      </div></details></div></div>
    <div className="title-row"><span className="rank"><strong>{mission?.rank || 'D'}</strong><small>Rank</small></span>
      <div><p className="kicker">Elemental development · {mission?.title || 'Field mission'}</p><h1 tabIndex={-1}>{title}</h1></div>
      <div className="destination plate"><Glyph name="flag"/><span><b>{routeFieldKey(run) === 'herb' ? 'Silverleaf Stream' : 'Dawnwood Trail'}</b><small>Expected return Day {currentCampaignDay(run) + 1}</small></span></div></div>
    <div className="route-rail" aria-label="Mission field route"><span><Glyph name="compass"/>Field route</span><ol>
      {Array.from({length:route?.maxStages || ROUTE_STAGES}, (_, i) => i + 1).map(value => <li key={value} className={visited.has(value) ? 'visited' : ''}
        data-stage={value} data-status={value === stage ? 'current' : visited.has(value) ? 'completed' : 'upcoming'} aria-current={value === stage ? 'step' : undefined}
        aria-label={`Stage ${value}: ${value === stage ? 'current' : visited.has(value) ? 'completed' : 'upcoming'}`}>
        <span className="route-number">{value}</span>{visited.has(value) && value !== stage && <Glyph name="check"/>}</li>)}
    </ol><span className="route-phase"><Glyph name="book"/>{skipped ? 'Practice skipped' : result ? 'Practice complete' : 'Practice setup'}</span>
      <span className="stage-read"><b>Stage {stage} / {route?.maxStages || ROUTE_STAGES}</b><small>{route?.visited?.length || 0} stops completed</small></span></div>
  </header>;
}

function Scene({run, actor, element, skipped}) {
  const herb = routeFieldKey(run) === 'herb', exercise = ELEMENT_EXERCISES[element];
  return <figure className="element-scene brass">
    <ImageLayer key={`${herb}-${element}`} className="scene-plate" sources={[`${art}/${herb ? 'stream' : 'trail'}-${element.toLowerCase()}.webp`, herb ? '/images/route-silverleaf/stream.webp' : '/images/route-guided/dawn-training-yard.webp']}/>
    {!skipped && <CharacterArt run={run} actor={actor}/>}<span className="scene-place"><Glyph name="compass"/>{herb ? 'Silverleaf Stream' : 'Dawnwood Trail'}</span>
    <figcaption><p className="kicker">{skipped ? 'Onward with the mission' : `${element} nature exercise`}</p><h2>{skipped ? 'The trail continues' : exercise.title}</h2><p>{skipped ? 'The squad moves on without practicing.' : exercise.exercise}</p></figcaption>
  </figure>;
}

function Forecast({record, actor, mode, result = false}) {
  const headingId = useId();
  if (!record) return <section className="forecast"><div className="forecast-head"><p className="kicker">Before → after practice</p><h2>{actor ? 'Choose an exercise' : 'Practice unavailable'}</h2></div><p className="growth-note">{actor ? 'Choose a compatible technique to see its development and costs.' : 'No deployed shinobi can complete an exercise here.'}</p></section>;
  const display = elementPracticePresentation(record, {mode, result, maxChakra:actor?.maxChakra});
  return <section className="forecast" aria-labelledby={headingId} aria-label={result ? 'Development report' : 'Practice forecast'} data-growth-kind={display.kind}>
    <div className="forecast-head"><p className="kicker">{result ? 'Saved field record' : 'Before → after practice'}</p><h2 id={headingId}>{display.title}</h2></div>
    <p className="growth-label">{display.label}</p><div className="growth-values" data-resource="gain" data-metric="gain" data-before={display.before} data-after={display.after} data-delta={display.delta}>
      <span>{number(display.before)}{display.percent && '%'}</span><i>→</i><b>{number(display.after)}{display.percent && '%'}</b><small>{display.gain}</small></div>
    <div className="growth-track" role="progressbar" aria-label={display.label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={display.after}><span className="forecast-fill" style={{width:`${display.after}%`}}/><span className="current-fill" style={{width:`${display.before}%`}}/></div>
    <p className="growth-note">{display.note}</p><dl className="costs">{display.costs.map(cost => <div key={cost.resource} className="cost-row" data-resource={cost.resource} data-metric={cost.resource} data-before={cost.before} data-after={cost.after} data-delta={cost.delta}>
      <dt>{cost.label}</dt><dd><span>{number(cost.before)}</span><i>→</i><b>{number(cost.after)}{Number.isFinite(cost.max) && <small> / {number(cost.max)}</small>}</b><em>{signed(cost.delta)}</em></dd>
    </div>)}</dl><p className="requirements"><Glyph name="check"/>{result ? 'Development and costs recorded once' : mode === 'learn' ? `Chakra control ${number(actor?.stats?.Control)} / ${FIELD_PRACTICE_BALANCE.control} required` : `${actor?.affinity} affinity confirmed`}</p>
  </section>;
}

function Frame({run, node, actor, element, title, result, skipped, left, right, footer, error, onPause, onWithdraw, onBingo}) {
  const root = useRef(null);
  useLayoutEffect(() => {
    const host = root.current?.closest('.dv14-content');
    if (host) host.scrollTop = 0;
    if (result) root.current?.querySelector('h1')?.focus({preventScroll:true});
  }, [result, skipped]);
  return <section ref={root} className="element-sentry stage" data-phase={skipped ? 'skipped' : result ? 'result' : 'preview'} data-state={result ? 'result' : 'setup'} data-element={element.toLowerCase()}
    style={{'--review-scene':`url('${art}/${routeFieldKey(run) === 'herb' ? 'stream' : 'trail'}-${element.toLowerCase()}.webp')`}}>
    <Header {...{run, node, title, result, skipped, onPause, onWithdraw, onBingo}}/>
    <div className="concept-body affinity-layout"><div className="affinity-left"><Scene {...{run, actor, element, skipped}}/>{left}</div>
      <div className="affinity-ledger brass">{right}{error && <p className="practice-error" role="alert">{error}</p>}</div></div>{footer}
  </section>;
}

function Footer({element, summary, children, result}) {
  return <footer className="review-footer"><div className="footer-summary"><img src={natureIcon(element)} alt=""/><span><small className="kicker">{result ? 'Field record' : 'Practice forecast'}</small><b>{summary}</b></span></div><div className="footer-actions">{children}</div></footer>;
}

export default function ElementFieldPractice({run, node, onConfirm, onSkip, onPause, onWithdraw, onBingo, error}) {
  const [selectedElement, setElement] = useState(null), [actorId, setActorId] = useState(''), [selectedMode, setMode] = useState('nature'), [technique, setTechnique] = useState('');
  const availability = useMemo(() => Object.fromEntries(natures.map(element => [element, practiceOptions(run, element)])), [run]);
  const leaderId = run.missions?.activeMission?.deployment?.leaderId || joninId;
  const leaderElement = affinityFor(run, leaderId);
  const element = selectedElement || (availability[leaderElement]?.eligible.size ? leaderElement : natures.find(name => availability[name].eligible.size)) || 'Wind';
  const available = availability[element];
  const members = fieldLearners(run, element).filter(actor => available.eligible.has(actor.id));
  const actor = members.find(entry => entry.id === actorId) || members.find(entry => entry.id === leaderId) || members[0];
  const modeOptions = Object.fromEntries(modes.map(mode => [mode, available.byMode[mode].find(entry => entry.actor.id === actor?.id)?.options || []]));
  const mode = modeOptions[selectedMode].length ? selectedMode : modes.find(name => modeOptions[name].length) || 'nature';
  const options = modeOptions[mode];
  const selection = options.find(option => option.choice.technique === technique) || (options.length === 1 ? options[0] : null);
  const target = ELEMENT_EXERCISES[element].technique;
  const deployed = routeFieldState(run)?.actors || [];
  const selectElement = name => {setElement(name); setActorId(''); setMode('nature'); setTechnique('');};
  const selectActor = id => {setActorId(id); setElement(affinityFor(run, id)); setMode('nature'); setTechnique('');};
  const summary = selection ? `${actor.name} · ${elementPracticePresentation(selection.preview, {mode}).gain} · ${selection.preview.chakra} chakra · +${selection.preview.fatigue} fatigue` : 'Choose an available shinobi and exercise';
  const left = <section className="affinity-bench"><div><p className="kicker">Chakra nature</p><small>Match the shinobi’s affinity</small></div><div className="nature-tabs" aria-label="Choose chakra nature">{natures.map(name => <button key={name} type="button" data-element={name.toLowerCase()} data-nature={name.toLowerCase()} aria-pressed={name === element} disabled={!availability[name].eligible.size} onClick={() => selectElement(name)}>
    <img src={natureIcon(name)} alt=""/><b>{name}</b><small>{availability[name].eligible.size ? `${availability[name].eligible.size} eligible` : 'No available practice'}</small></button>)}</div></section>;
  const right = <><p className="kicker">Field practice</p><h2>Choose your focus</h2><section className="participant-picker"><ParticipantSummary {...{run, actor, element}}/>
    <label className="participant-change"><span>Choose shinobi</span><select aria-label="Choose a shinobi" value={actor?.id || ''} onChange={event => selectActor(event.target.value)}>
      {!actor && <option value="">No shinobi available</option>}{deployed.map(person => {const eligible = natures.some(name => availability[name].eligible.has(person.id)); return <option key={person.id} value={person.id} disabled={!eligible}>{person.name} · {affinityFor(run, person.id)}{eligible ? '' : person.hp <= 0 ? ' · Incapacitated' : ' · Unavailable'}</option>;})}
    </select></label></section><div className="exercise-modes" aria-label="Practice focus">{modes.map(name => {
      const enabled = modeOptions[name].length > 0;
      const reason = !enabled && actor ? previewFieldPractice(run, {mode:name, element, actorId:actor.id, technique:practiceTechniques(run, actor.id, element)[0]?.label}).reason : '';
      return <button key={name} type="button" data-mode={name} aria-pressed={mode === name} disabled={!enabled} title={reason || undefined} onClick={() => {setMode(name);setTechnique('');}}>
        <img src={practiceIcon(name, element)} alt=""/><span><b>{name === 'nature' ? `Shape ${element.toLowerCase()} nature` : name === 'known' ? 'Refine a known jutsu' : `Learn ${target}`}</b><small>{name === 'nature' ? 'Permanent nature proficiency' : name === 'known' ? 'Technique XP and proficiency' : 'Learning points toward 100%'}</small></span>{mode === name && <Glyph name="check"/>}</button>;
    })}</div>
    {mode === 'known' && <label className="technique-picker">Known jutsu{options.length > 1 ? <select aria-label="Choose a known jutsu" value={selection?.choice.technique || ''} onChange={event => setTechnique(event.target.value)}><option value="">Choose a technique</option>{options.map(option => <option key={option.choice.technique} value={option.choice.technique}>{option.choice.technique} · {number(option.preview.before)}% proficiency</option>)}</select> : <b>{selection?.choice.technique}</b>}</label>}
    <Forecast record={selection?.preview} {...{actor, mode}}/>
  </>;
  const footer = <Footer {...{element, summary}}><button className="secondary plate" type="button" onClick={onSkip}>Continue onward<small>Skip without gains or costs</small></button><button className="primary brush" type="button" disabled={!selection} onClick={() => selection && onConfirm(selection.choice)}>Begin practice<Glyph name="arrow"/></button></Footer>;
  return <Frame {...{run, node, actor, element, left, right, footer, error, onPause, onWithdraw, onBingo}} title="Shape your nature"/>;
}

export function ElementFieldOutcome({run, outcome, node, onContinue, onPause, onWithdraw, onBingo}) {
  const skipped = !outcome.element, element = outcome.element || 'Wind';
  const actor = (routeFieldState(run)?.actors || []).find(person => person.id === outcome.actorId);
  const recordedActor = actor ? {...actor, affinity:element} : null;
  const mode = outcome.mode || (outcome.learning ? 'learn' : 'nature');
  const display = elementPracticePresentation(outcome, {mode, result:true, skipped});
  const nextStage = stageOf(run, node) + 1;
  const title = skipped ? 'Practice skipped' : display.learned ? 'Technique learned' : 'Practice complete';
  const left = <div className="field-note"><p className="kicker">Field note</p><h3>{skipped ? 'Onward together' : 'Practice recorded'}</h3><p>{outcome.text}</p></div>;
  const right = skipped ? <section className="skipped-record"><p className="kicker">Decision recorded</p><h2>Continued without practice</h2><p>The squad’s chakra, fatigue, and development are unchanged by this stop.</p><p className="return-note">Continue to Stage {nextStage} of the field route.</p></section> : <>
    <p className="kicker">Field practice · recorded</p><h2>{title}</h2><section className="participant-picker"><ParticipantSummary run={run} actor={recordedActor} element={element} recorded/></section>
    <div className="recorded-line"><img src={practiceIcon(mode, element)} alt=""/><span><small className="kicker">Completed exercise</small><b>{mode === 'nature' ? `Shape ${element.toLowerCase()} nature` : mode === 'known' ? 'Refine a known jutsu' : `Learn ${ELEMENT_EXERCISES[element].technique}`}</b></span><Glyph name="check"/></div>
    <Forecast record={outcome} actor={recordedActor} mode={mode} result/><p className="return-note">Continue to Stage {nextStage} of the field route.</p>
  </>;
  const footer = <Footer element={element} summary={skipped ? 'No gains or costs · the squad continues onward' : `${outcome.name || actor?.name} · ${display.gain} · ${outcome.chakra} chakra · +${outcome.fatigue} fatigue`} result><button className="primary brush" type="button" onClick={onContinue}>Continue mission<Glyph name="arrow"/></button></Footer>;
  return <Frame {...{run, node, element, title, skipped, left, right, footer, onPause, onWithdraw, onBingo}} actor={recordedActor} result/>;
}
