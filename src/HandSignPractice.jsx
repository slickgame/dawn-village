import React, {useId, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {currentCampaignDay} from './campaignCalendar.js';
import {fieldSignArtFor} from './fieldSignArt.js';
import FieldPortrait from './FieldPortrait.jsx';
import {HAND_EXERCISES, handSignCandidates, previewHandSigns} from './handSignFieldPractice.js';
import {handSignPresentation} from './handSignPresentation.js';
import {ROUTE_STAGES} from './missionRoute.js';
import {routeFieldKey, routeFieldState, travelFieldDestination} from './routeFieldState.js';
import './hand-seal-ledger.css';

const art = '/images/hand-sign-practice/v247';
const exercises = Object.keys(HAND_EXERCISES);
const number = value => Number.isFinite(value) ? Number(value.toFixed(2)) : '—';
const range = (min, max) => min === max ? `${number(max)}` : `${number(min)}–${number(max)}`;
const rankFor = (run,id) => id === 'player-jonin' ? 'Jōnin' : run.squad.find(person => person.id === id)?.rank || 'Genin';
const glyphs = {
  crest:'M3 20h18M7 15 3 9m9 4V3m5 12 4-6',
  compass:'M12 1.5v2m0 17v2m8.5-10.5h2m-21 0h2M16.2 7.7l-2.5 6-5.9 2.5 2.5-6z M12 3.3a8.7 8.7 0 1 1 0 17.4 8.7 8.7 0 0 1 0-17.4z',
  flag:'M5 21V4c4-4 8 4 14 1v10c-6 3-10-4-14-1',book:'M3 4h7l2 2 2-2h7v14h-7l-2 2-2-2H3zM12 6v14',
  arrow:'M4 12h15m-6-6 6 6-6 6',check:'m5 12 4 4 10-10',
};
const icon = exercise => `${art}/icons/${exercise}.webp`;
function Glyph({name}) { return <svg className="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={glyphs[name]}/></svg>; }
function ImageLayer({sources,pose,...attributes}) {
  const [index,setIndex] = useState(0), source = [...new Set(sources.filter(Boolean))][index];
  return source ? <img {...attributes} src={source} alt="" draggable={false} data-pose={index===0 ? pose : undefined} onError={() => setIndex(next => next+1)}/> : null;
}
function Portrait({run, person}) {
  return <span className="participant-portrait" aria-hidden="true"><FieldPortrait key={person.id} run={run} actorId={person.id} name={person.name}/><img className="portrait-ring" src="/images/ui/seal-archive/jade-ring.webp" alt=""/></span>;
}
function Character({run,person,partner}) {
  const image = fieldSignArtFor(run,person.id);
  return <ImageLayer key={image.sources.join('|')} className={`scene-character${partner ? ' partner' : ''}`} sources={image.sources} data-actor-id={person.id} pose={image.pose ? 'field-sign' : undefined}/>;
}
function routeStage(run,node) {
  const route = routeFieldState(run)?.routeMap;
  return node?.stage || route?.nodes.find(entry => entry.id === (route.active || route.visited.at(-1)))?.stage || route?.visited.length || 1;
}
function Header({run,node,result,skipped,onPause,onWithdraw,onBingo}) {
  const menu = useRef(null), mission = run.missions?.activeMission, route = routeFieldState(run)?.routeMap, stage = routeStage(run,node);
  const visited = new Set((route?.visited || []).map(id => route.nodes.find(entry => entry.id === id)?.stage));
  const action = callback => {if(menu.current)menu.current.open=false;callback();};
  return <header className="review-header"><div className="top-row"><div className="brand"><Glyph name="crest"/>Village in the Dawn<i/>Day {currentCampaignDay(run)}</div>
    <div className="top-actions"><span className="plate">Seal Ledger</span><details className="mission-menu" ref={menu}><summary>Mission menu</summary><div>
      {onPause && <button type="button" onClick={() => action(onPause)}>Pause mission</button>}{onBingo && <button type="button" onClick={() => action(onBingo)}>Bingo Book</button>}{onWithdraw && <button type="button" onClick={() => action(onWithdraw)}>Withdraw squad</button>}
    </div></details></div></div><div className="title-row"><span className="rank"><b>{mission?.rank || 'D'}</b><small>Rank</small></span><div className="screen-title"><p className="kicker">Hand-sign development · {mission?.title || 'Field mission'}</p><h1 tabIndex={-1}>{skipped ? 'Practice skipped' : result ? 'Practice complete' : 'Between the Drops'}</h1></div>
    <div className="destination plate"><Glyph name="flag"/><span><b>{travelFieldDestination(run) || (routeFieldKey(run)==='herb' ? 'Silverleaf Stream' : 'Dawnwood Trail')}</b><small>Expected return Day {currentCampaignDay(run)+1}</small></span></div></div>
    <div className="route-rail" aria-label="Mission field route"><span><Glyph name="compass"/>Field route</span><ol>{Array.from({length:ROUTE_STAGES},(_,i)=>i+1).map(value => <li key={value} className={visited.has(value) ? 'visited' : ''} aria-current={value===stage ? 'step' : undefined} data-stage={value} data-status={value===stage ? 'current' : visited.has(value) ? 'completed' : 'upcoming'} aria-label={`Stage ${value}: ${value===stage ? 'current' : visited.has(value) ? 'completed' : 'upcoming'}`}><span>{value}</span>{visited.has(value)&&value!==stage&&<Glyph name="check"/>}</li>)}</ol><span className="route-phase"><Glyph name="book"/>{skipped ? 'Practice skipped' : result ? 'Practice complete' : 'Practice setup'}</span><span className="stage-read"><b>Stage {stage} / {ROUTE_STAGES}</b><small>{route?.visited.length || 0} stops completed</small></span></div>
  </header>;
}
function Scene({run,people,exercise,skipped,legacy}) {
  return <figure className={`practice-scene${people.length===2 ? ' is-paired' : ''}`}><ImageLayer className="scene-background" sources={[`${art}/rain-shelter.webp`,'/images/route-guided/dawn-training-yard.webp']}/>
    {!skipped && people.map((person,i)=><Character key={person.id} run={run} person={person} partner={i>0}/>)}
    <span className="scene-place plate"><Glyph name="compass"/>A passing shower</span><figcaption className="scene-caption"><p className="kicker">{skipped ? 'Onward with the mission' : 'A moment beneath the eaves'}</p><h2>{skipped ? 'The trail continues' : legacy ? 'Hand-sign practice' : HAND_EXERCISES[exercise].title}</h2><p>{skipped ? 'The squad moves on without practicing.' : exercise==='pair' ? 'Take turns setting a rhythm both shinobi can follow.' : exercise==='push' ? 'Try a faster sequence without losing its shape.' : 'Slow the difficult transitions. Let precision become instinct.'}</p></figcaption>
  </figure>;
}
function Participants({run,exercise,members,people,onSelect,recorded}) {
  const count = recorded ? people.length : HAND_EXERCISES[exercise].count;
  return <section className={`participants${recorded ? ' recorded-participants' : ''}`}><div className="participants-heading"><p className="kicker">{recorded ? 'Practiced shinobi' : count===2 ? 'Choose two different shinobi' : 'Practicing shinobi'}</p><small>{recorded ? 'Recorded' : `${members.length} eligible`}</small></div><div className="participant-slots">{Array.from({length:count},(_,i)=>{
    const person=people[i],other=people[1-i];
    const content=<>{person ? <Portrait run={run} person={person}/> : <span className="participant-portrait participant-empty" aria-hidden="true">+</span>}<span className="participant-copy"><b>{person?.name || (i ? 'Choose a partner' : 'Choose a shinobi')}</b><small>{person ? `${rankFor(run,person.id)}${recorded ? ' · Recorded' : ` · ${number(person.handSigns)} hand-sign speed`}` : i ? 'A different eligible teammate' : 'An available deployed shinobi'}</small></span></>;
    return recorded ? <div key={i} className="participant-slot" data-actor-id={person?.id}>{content}</div> : <label key={i} className="participant-slot" data-actor-id={person?.id}>{content}<select aria-label={i ? 'Practice partner' : 'Practicing shinobi'} value={person?.id || ''} onChange={event=>onSelect(i,event.target.value)}><option value="">{i ? 'Choose a partner' : 'Choose a shinobi'}</option>{members.filter(candidate=>candidate.id!==other?.id).map(candidate=><option key={candidate.id} value={candidate.id}>{candidate.name} · {rankFor(run,candidate.id)}</option>)}</select></label>;
  })}</div></section>;
}
function Forecast({record,result,skipped}) {
  const heading=useId();
  if(skipped)return <section className="skipped-record"><p className="kicker">Decision recorded</p><h2>Continued without practice</h2><p>Hand-sign speed, fatigue, chakra, and relationships are unchanged by this stop.</p></section>;
  const display=handSignPresentation(record,{result});
  return <section className="practice-forecast" aria-labelledby={heading}><div className="forecast-heading"><p className="kicker">{result ? 'Saved field record' : 'Before → after practice'}</p><h2 id={heading}>{result ? 'Development recorded' : 'Expected development'}</h2></div>
    {!display.rows.length && <p className="practice-empty">Choose {record?.reason || 'the required shinobi to see their forecast.'}</p>}
    {display.rows.map(person=><div className="forecast-person" key={person.actorId} data-actor-id={person.actorId}><div className="forecast-name"><b>{person.name}</b><small>{result ? 'Saved result' : person.speed.min!==person.speed.max ? 'Possible range' : 'Permanent progress'}</small></div><dl className="forecast-metrics">{[['speed','Hand-sign speed',person.speed],['fatigue','Fatigue',person.fatigue]].map(([kind,label,metric])=><div key={kind} className={`metric-${kind}`} data-resource={kind} data-before={metric.before} data-after={metric.max} data-after-min={metric.min} data-delta-min={metric.gainMin} data-delta={metric.gainMax}><dt>{label}</dt><dd><span>{number(metric.before)}</span><i>→</i><b>{range(metric.min,metric.max)}</b><small>+{range(metric.gainMin,metric.gainMax)}</small></dd></div>)}</dl><p className="participant-chakra" data-resource="chakra" data-before={person.chakra.before} data-after={person.chakra.after}>{person.chakra.cost ? `Chakra ${number(person.chakra.before)} → ${number(person.chakra.after)}` : `Chakra ${number(person.chakra.before)} → ${number(person.chakra.after)} · unchanged`}</p></div>)}
    {display.rows.length>0 && <div className="no-chakra"><Glyph name="check"/>Chakra unchanged<span>No chakra cost</span></div>}
    {result && display.relationships.length>0 && <section className="rapport-record" tabIndex={0} aria-label="Saved rapport changes"><p className="kicker">Shared practice</p><h3>Rapport improved</h3><p>{display.relationships[0].cause}</p>{display.relationships.map((edge,i)=><div key={`${edge.from}-${edge.toward}-${i}`}><b>{edge.from} toward {edge.toward}</b><p>{edge.changes.map(change=>`${change.label}: ${number(change.before)} → ${number(change.after)}`).join(' · ')}</p></div>)}</section>}
  </section>;
}
function Note({exercise,outcome,skipped}) {
  return <div className="practice-note"><span className="note-mark"><Glyph name="book"/></span><p>{outcome ? outcome.text : skipped ? 'The squad moves on without practicing.' : exercise==='push' ? 'Rushing can bring less progress and more fatigue. The result is recorded once after practice.' : exercise==='pair' ? 'Rapport may improve when personalities and past interactions support it.' : 'A short, controlled sequence builds permanent hand-sign speed. This stop permits one practice decision.'}</p></div>;
}
function Footer({exercise,record,result,skipped,onConfirm,onSkip,onContinue}) {
  const rows=handSignPresentation(record,{result,skipped}).rows;
  const sameGains=rows.length===2&&['speed','fatigue'].every(kind=>['gainMin','gainMax'].every(key=>rows[0][kind][key]===rows[1][kind][key]));
  const summary=skipped ? 'No gains or costs · the squad continues onward' : sameGains ? `${rows.map(person=>person.name).join(' + ')} · +${range(rows[0].speed.gainMin,rows[0].speed.gainMax)} speed · +${range(rows[0].fatigue.gainMin,rows[0].fatigue.gainMax)} fatigue each` : rows.length===2 ? `${rows.map(person=>person.name).join(' + ')} · ${result ? 'individual development recorded' : 'individual gains forecast above'}` : rows.length ? `${rows[0].name} · +${range(rows[0].speed.gainMin,rows[0].speed.gainMax)} speed · +${range(rows[0].fatigue.gainMin,rows[0].fatigue.gainMax)} fatigue` : 'Choose the required participants';
  return <footer className="review-footer"><div className="footer-summary"><img className="drill-art" src={icon(exercise)} alt=""/><span><small className="kicker">{result ? 'Field record' : 'Practice forecast'}</small><b>{summary}</b><small>Chakra unchanged</small></span></div><div className="footer-actions">{result ? <button type="button" className="primary brush" onClick={onContinue}>Continue mission<Glyph name="arrow"/></button> : <><button type="button" className="secondary plate" onClick={onSkip}>Continue onward<small>Skip without gains or costs</small></button><button type="button" className="primary brush" onClick={onConfirm} disabled={!record?.ok}>Begin practice<Glyph name="arrow"/></button></>}</div></footer>;
}
function Frame({run,node,exercise,people,result,skipped,legacy,left,right,footer,error,onPause,onWithdraw,onBingo}) {
  const root=useRef(null);
  useLayoutEffect(()=>{const host=root.current?.closest('.dv14-content');if(host)host.scrollTop=0;if(result)root.current?.querySelector('h1')?.focus({preventScroll:true});},[result,skipped]);
  return <section ref={root} className="hand-seal-ledger stage hands-practice" data-exercise={exercise} data-phase={skipped ? 'skipped' : result ? 'result' : 'preview'}><Header {...{run,node,result,skipped,onPause,onWithdraw,onBingo}}/><main className="ledger-workspace"><section className="ledger-scene"><div className="scene-frame brass"><Scene {...{run,people,exercise,skipped,legacy}}/></div><div className="scene-note">{left}</div></section><section className="ledger-panel brass">{right}{error&&<p className="practice-error" role="alert">{error}</p>}</section></main>{footer}</section>;
}

export default function HandSignPractice({run,node,onConfirm,onSkip,onPause,onWithdraw,onBingo,error}) {
  const choices=useMemo(()=>Object.fromEntries(exercises.map(exercise=>[exercise,handSignCandidates(run,exercise)])),[run]);
  const leaderId=run.missions?.activeMission?.deployment?.leaderId || 'player-jonin';
  const initialExercise=exercises.find(kind=>choices[kind].length>=HAND_EXERCISES[kind].count)||'steady';
  const [exercise,setExercise]=useState(initialExercise);
  const [ids,setIds]=useState(()=>[(choices[initialExercise].find(person=>person.id===leaderId)||choices[initialExercise][0])?.id || '','']);
  const members=choices[exercise],spec=HAND_EXERCISES[exercise],people=Array.from({length:spec.count},(_,i)=>members.find(person=>person.id===ids[i]));
  const choice={mode:'hands',exercise,actorId:people[0]?.id,...(spec.count===2 ? {partnerId:people[1]?.id} : {})};
  const preview=previewHandSigns(run,choice);
  const selectExercise=next=>{setExercise(next);setIds(current=>current.map((id,i)=>choices[next].some(person=>person.id===id)&&(i===0||id!==current[0]) ? id : ''));};
  const selectPerson=(slot,id)=>setIds(current=>current.map((value,i)=>i===slot ? id : value===id ? '' : value));
  const right=<><header className="ledger-heading"><p className="kicker">Hand-sign practice</p><h2>Find your rhythm</h2></header><div className="drill-grid" aria-label="Choose a hand-sign exercise">{exercises.map(kind=><button key={kind} type="button" className="drill-card" data-exercise={kind} aria-pressed={exercise===kind} disabled={choices[kind].length<HAND_EXERCISES[kind].count} onClick={()=>selectExercise(kind)}><img className="drill-art" src={icon(kind)} alt=""/><span className="drill-copy"><b>{HAND_EXERCISES[kind].title}</b><small>{kind==='steady' ? 'A controlled solo sequence' : kind==='push' ? 'Faster pace · variable progress' : 'Shared rhythm · possible rapport'}</small><span className="drill-forecast">+{range(...HAND_EXERCISES[kind].gain)} speed · +{range(...HAND_EXERCISES[kind].fatigue)} fatigue{kind==='pair' ? ' each' : ''}</span></span>{exercise===kind&&<span className="drill-selected"><Glyph name="check"/></span>}</button>)}</div>
    <Participants {...{run,exercise,members,people}} onSelect={selectPerson}/><Forecast record={preview.ok ? preview : null}/>
    {!preview.ok&&<p className="practice-availability" role="status">{preview.reason}</p>}</>;
  const footer=<Footer exercise={exercise} record={preview.ok ? preview : null} onConfirm={()=>preview.ok&&onConfirm(choice)} onSkip={onSkip}/>;
  return <Frame {...{run,node,exercise,right,footer,error,onPause,onWithdraw,onBingo}} people={people.filter(Boolean)} left={<Note exercise={exercise}/>}/>;
}

export function HandSignOutcome({run,node,outcome,onContinue,onPause,onWithdraw,onBingo,error}) {
  const skipped=Boolean(outcome.skipped)||(!outcome.actorId&&!outcome.participants?.length),exercise=HAND_EXERCISES[outcome.exercise] ? outcome.exercise : 'steady';
  const display=handSignPresentation(outcome,{result:true,skipped});
  const people=display.rows.map(person=>({...(routeFieldState(run)?.actors || []).find(actor=>actor.id===person.actorId),id:person.actorId,name:person.name}));
  const right=skipped ? <><Forecast skipped/><p className="return-note">Continue to Stage {routeStage(run,node)+1} of the field route.</p></> : <><header className="ledger-heading"><p className="kicker">Hand-sign practice · recorded</p><h2>Practice complete</h2></header><Participants run={run} exercise={exercise} people={people} recorded/><div className="recorded-line"><img src={icon(exercise)} alt=""/><span><small className="kicker">Completed exercise</small><b>{outcome.exercise ? HAND_EXERCISES[exercise].title : 'Hand-sign practice'}</b></span><Glyph name="check"/></div><Forecast record={outcome} result/><p className="return-note">Continue to Stage {routeStage(run,node)+1} of the field route.</p></>;
  const footer=<Footer exercise={exercise} record={outcome} result skipped={skipped} onContinue={onContinue}/>;
  return <Frame {...{run,node,exercise,people,right,footer,skipped,error,onPause,onWithdraw,onBingo}} legacy={!outcome.exercise} result left={<Note {...{exercise,outcome,skipped}}/>}/>;
}
