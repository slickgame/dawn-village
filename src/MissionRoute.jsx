import {FundamentalOutcome} from './FundamentalPractice.jsx';
import FieldTreasure,{TreasureOutcome} from './FieldTreasure.jsx';
import FieldSupplies,{FieldSuppliesOutcome} from './FieldSupplies.jsx';
import ElementFieldPractice,{ElementFieldOutcome} from './ElementFieldPractice.jsx';
import HandSignPractice,{HandSignOutcome} from './HandSignPractice.jsx';
import RouteMap from './RouteMap.jsx';
import RouteRecovery from './RouteRecovery.jsx';
import {RELATIONSHIP_CHOICES} from './fieldRelationships.js';
import {routeFieldState,routeFieldKey,routeLog} from './routeFieldState.js';
import {PairedFieldOutcome} from './PairedFieldPractice.jsx';
import SparringBout from './SparringBout.jsx';
import SquadInstruction from './SquadInstruction.jsx';
import TargetPractice,{TargetPracticeOutcome} from './TargetPractice.jsx';
import ChakraControl,{ChakraControlOutcome} from './ChakraControl.jsx';
import FieldFirstAid,{FieldFirstAidOutcome} from './FieldFirstAid.jsx';
import React,{useRef,useState} from 'react';
import {ROUTE_EVENTS,routeStatus,enterRouteNode,resolveRouteNode,dismissRouteOutcome,withdrawRoute} from './missionRoute.js';
import {fieldLearners} from './fieldPractice.js';
import {getGeninAsset} from './geninAssets.js';
import {CAT_LOCATIONS,SEARCH_APPROACHES} from './catSearch.js';
import './mission-route.css';
import './guided-route.css';
const EVENT_ART={relationship:'/images/backgrounds/battlefield_woodland_v7.png',herbSurvey:'/images/missions/herb_clearing_v28.png',herbSupplies:'/images/backgrounds/battlefield_woodland_v7.png',spar:'/images/backgrounds/training_courtyard_v10.png',teach:'/images/backgrounds/training_courtyard_v10.png',hands:'/images/backgrounds/training_courtyard_v10.png',element:'/images/backgrounds/battlefield_riverland_v7.png',supplies:'/images/missions/cat_tracks_v18.png',midpoint:'/images/missions/cat_shopkeeper_v18.png'};
const NODE_SYMBOL={relationship:'◇',herbSurvey:'?',herbFinale:'⚑',herbSupplies:'▣',spar:'⚔',teach:'◇',hands:'✋',element:'◇',rest:'☘',supplies:'▣',midpoint:'?',finale:'⚑'};
export default function MissionRoute({run,onChange,onClose,onOpenBingoBook,missionOptions}){
 const s=routeFieldState(run),r=s.routeMap,isHerb=routeFieldKey(run)==='herb';
 const herbClues=isHerb&&s.fieldTechniques?.survey?.cover&&!s.clues.includes('tracks')?[...s.clues,'tracks']:s.clues;
 const clues=isHerb?herbClues.map(id=>({text:({leaves:'Silverleaf identified',soil:'Reusable patch mapped',tracks:'Covered approach found'})[id]})):s.searchPlan.clues;
 const [selected,setSelected]=useState(null),[actorId,setActor]=useState(''),[query,setQuery]=useState(''),[error,setError]=useState('');
 const picker=useRef(null),nextRow=useRef(null),freshInstruction=useRef(null);
 const active=r.nodes.find(n=>n.id===r.active),inspected=r.nodes.find(n=>n.id===selected);
 const learners=fieldLearners(run),actor=learners.find(a=>a.id===actorId);
 const choice={actorId};
 const apply=x=>{if(!x.ok){setError(x.reason);return;}setError('');onChange(x.run);};
 const resolve=(extra={})=>apply(resolveRouteNode(run,{...choice,...extra},r.active));
 const reset=()=>{setActor('');setError('');};
 const openPicker=()=>{setQuery('');picker.current.showModal();};
 const eligible=learners;
 const roster=s.actors.map(a=>{const d=a.id==='player-jonin'?run.jonin:run.squad.find(n=>n.id===a.id)?.development;return <div className="dv33-member" key={a.id}><b>{a.name}{a.hp<=0?' · KO':''}</b>{[['HP',a.hp,a.maxHp,'hp'],['Chakra',a.chakra,a.maxChakra,'chakra'],['Fatigue',Number(d?.fatigue||0),100,'fatigue']].map(([label,value,max,type])=><div className="dv33-meter" key={type}><span>{label}</span><meter className={type} min="0" max={max||100} value={Math.max(0,Math.min(max||100,value))} aria-label={`${a.name} ${label}`}/><small>{Math.round(value)}/{max}</small></div>)}</div>;});
 const pickSlot=<button className="dv33-slot" onClick={openPicker}>{actor?`${actor.name} · Change ninja`:'+ Choose ninja'}</button>;
 const outcome=r.outcome;
 const outcomeNode=outcome&&r.nodes.find(n=>n.id===r.visited.at(-1));
 const choosingRoute=!active&&!outcome;
 const withdraw=()=>{if(window.confirm("Withdraw from the mission? Earned progress and finds are kept, but no completion pay is earned."))apply(withdrawRoute(run));};
 const continueRoute=()=>{
  freshInstruction.current=null;
  reset();
  apply(dismissRouteOutcome(run));
 };
 if(active?.event==='rest'||outcome?.kind==='recovery'){
  return <RouteRecovery run={run} isHerb={isHerb} adapted={active?.adapted}
    stage={active?.stage||r.visited.length} outcome={outcome}
    onRest={()=>resolve({mode:'rest'})} onSkip={()=>resolve({mode:'skip'})}
    onContinue={continueRoute}
    onPause={onClose} onWithdraw={withdraw} onBingo={onOpenBingoBook} error={error}/>;
 }
 if(outcome&&(outcome.element||outcomeNode?.event==='element')){
  return <ElementFieldOutcome run={run} outcome={outcome} node={outcomeNode}
    onContinue={continueRoute} onPause={onClose} onWithdraw={withdraw}
    onBingo={onOpenBingoBook} error={error}/>;
 }
 if(active?.event==='element'){
  return <ElementFieldPractice key={active.id} run={run} node={active}
    onConfirm={resolve} onSkip={()=>resolve({mode:'skip'})}
    onPause={onClose} onWithdraw={withdraw} onBingo={onOpenBingoBook} error={error}/>;
 }
 if(outcome?.mode==='teach'||outcomeNode?.event==='teach'){
  const instructionOutcome=outcome.mode==='teach'?outcome:{...outcome,skipped:true};
  return <SquadInstruction run={run} node={outcomeNode} outcome={instructionOutcome}
    animateResult={!instructionOutcome.skipped&&freshInstruction.current===outcomeNode?.id}
    onContinue={continueRoute} onPause={onClose} onWithdraw={withdraw}
    onBingo={onOpenBingoBook} error={error}/>;
 }
 if(active?.event==='teach'){
  const confirmLesson=lesson=>{
   const result=resolveRouteNode(run,lesson,active.id);
   if(result.ok)freshInstruction.current=active.id;
   apply(result);
  };
  return <SquadInstruction key={active.id} run={run} node={active}
    onConfirm={confirmLesson} onSkip={()=>resolve({mode:'skip'})}
    onPause={onClose} onWithdraw={withdraw} onBingo={onOpenBingoBook} error={error}/>;
 }
 if(outcome&&(outcome.mode==='spar'||outcomeNode?.event==='spar')){
  const completed=outcome.mode==='spar'||outcome.kind==='paired';
  const sparringOutcome=completed?outcome:{...outcome,skipped:true};
  return <SparringBout run={run} node={outcomeNode} outcome={sparringOutcome}
    onContinue={continueRoute} onPause={onClose} onWithdraw={withdraw}
    onBingo={onOpenBingoBook} error={error}/>;
 }
 if(active?.event==='spar'){
  return <SparringBout key={active.id} run={run} node={active}
    onConfirm={resolve} onSkip={()=>resolve({mode:'skip'})}
    onPause={onClose} onWithdraw={withdraw} onBingo={onOpenBingoBook} error={error}/>;
 }
 if(outcome&&(outcome.mode==='throwing'||outcomeNode?.event==='throwing')){
  const practiceOutcome=outcome.mode==='throwing'?outcome:{...outcome,skipped:true};
  return <TargetPracticeOutcome run={run} node={outcomeNode} outcome={practiceOutcome}
    onContinue={continueRoute} onPause={onClose} onWithdraw={withdraw}
    onBingo={onOpenBingoBook} error={error}/>;
 }
 if(active?.event==='throwing'){
  return <TargetPractice key={active.id} run={run} node={active}
    onConfirm={resolve} onSkip={()=>resolve({mode:'skip'})}
    onPause={onClose} onWithdraw={withdraw} onBingo={onOpenBingoBook} error={error}/>;
 }
 if(outcome&&(outcome.mode==='control'||outcomeNode?.event==='control')){
  const controlOutcome=outcome.mode==='control'?outcome:{...outcome,skipped:true};
  return <ChakraControlOutcome run={run} node={outcomeNode} outcome={controlOutcome}
    onContinue={continueRoute} onPause={onClose} onWithdraw={withdraw}
    onBingo={onOpenBingoBook} error={error}/>;
 }
 if(active?.event==='control'){
  return <ChakraControl key={active.id} run={run} node={active}
    onConfirm={resolve} onSkip={()=>resolve({mode:'skip'})}
    onPause={onClose} onWithdraw={withdraw} onBingo={onOpenBingoBook} error={error}/>;
 }
 if(outcome&&(outcome.mode==='aid'||outcomeNode?.event==='aid')){
  const aidOutcome=outcome.mode==='aid'?outcome:{...outcome,skipped:true};
  return <FieldFirstAidOutcome run={run} node={outcomeNode} outcome={aidOutcome}
    onContinue={continueRoute} onPause={onClose} onWithdraw={withdraw}
    onBingo={onOpenBingoBook} error={error}/>;
 }
 if(active?.event==='aid'){
  return <FieldFirstAid key={active.id} run={run} node={active}
    onConfirm={resolve} onSkip={()=>resolve({mode:'skip'})}
    onPause={onClose} onWithdraw={withdraw} onBingo={onOpenBingoBook} error={error}/>;
 }
 const guidedScene=isHerb?'silverleaf-overlook':'dawn-overlook';
 return <section
   className={`dv33 ${choosingRoute?'dv33-route-screen':''}`}
   data-route-style={choosingRoute?'guided':undefined}
   data-route-location={choosingRoute?(isHerb?'silverleaf':'dawn'):undefined}
   style={choosingRoute?{'--guided-scene':`url('/images/route-guided/${guidedScene}.webp')`}:undefined}
 >
 {!choosingRoute&&<header><div><small>D-RANK · {isHerb?'MEDICINAL HERB GATHERING':'MISSING CAT RECOVERY'}</small><h1>{outcome?'Field outcome':ROUTE_EVENTS[active.event].title}</h1></div><span>Stage {active?.stage||r.visited.length} / 12</span><button onClick={onClose}>Pause</button><button onClick={withdraw}>Withdraw</button></header>}
 {outcome?.kind==='fundamental'?<FundamentalOutcome run={run} outcome={outcome} onContinue={()=>{reset();apply(dismissRouteOutcome(run));}}/>:outcome?.kind==='treasure'?<TreasureOutcome run={run} outcome={outcome} onContinue={()=>{reset();apply(dismissRouteOutcome(run));}}/>:outcome?.kind==='loot'?<FieldSuppliesOutcome run={run} outcome={outcome} onContinue={()=>{reset();apply(dismissRouteOutcome(run));}}/>:outcome?.label==='Hand-sign speed'?<HandSignOutcome run={run} outcome={outcome} onContinue={()=>{reset();apply(dismissRouteOutcome(run));}}/>:outcome?.kind==='paired'?<PairedFieldOutcome run={run} outcome={outcome} onContinue={()=>{reset();apply(dismissRouteOutcome(run));}}/>:outcome?<div className="dv33-event"><h2>{outcome.name||'The squad moves on'}</h2><p>{outcome.text}</p>{outcome.label&&<div className="dv33-outcome"><p className="gain">{outcome.label}: {outcome.before} → {outcome.after}</p><p className="cost">Chakra {outcome.chakraBefore} → {outcome.chakraBefore-outcome.chakra} · Fatigue {outcome.fatigueBefore} → {outcome.fatigueBefore+outcome.fatigue}</p>{outcome.learning&&<p>Learning progress is saved. This does not grant mastery.{outcome.research?' This technique is not yet combat-ready.':''}</p>}</div>}{outcome.rows?.map(t=><p key={t}>{t}</p>)}{outcome.drop&&outcome.drop.rarity!=='None'&&<div className="dv33-outcome"><span aria-hidden="true">▣</span><b>{outcome.drop.label}</b><span>{outcome.drop.rarity} · Kept in carried supplies</span></div>}<button className="dv33-primary" onClick={()=>{reset();apply(dismissRouteOutcome(run));}}>Continue mission</button></div>:
 ['chest','key'].includes(active?.event)?<FieldTreasure key={active.id} run={run} node={active} onConfirm={resolve}/>:['supplies','herbSupplies'].includes(active?.event)?<FieldSupplies run={run} herb={active.event==='herbSupplies'} onConfirm={resolve} onSkip={()=>resolve({mode:'skip'})}/>:active?.event==='hands'?<HandSignPractice key={active.id} run={run} onConfirm={resolve} onSkip={()=>resolve({mode:'skip'})}/>:active?<div className="dv33-event"><div className="dv33-scene" style={{backgroundImage:`url(${EVENT_ART[active.event]})`}}/><p>{ROUTE_EVENTS[active.event].description}</p>{active.adapted&&<p>No eligible practice is available for the deployed squad. This stop offers a rest instead.</p>}
 {active.event==='relationship'&&<><h2>{r.moment.fromName} &amp; {r.moment.towardName}</h2><p>{r.moment.text}</p><div className="dv33-choices">{RELATIONSHIP_CHOICES.map(c=><button key={c.id} onClick={()=>resolve({mode:c.id})}><h3>{c.title}</h3><p>{c.detail}</p></button>)}</div></>}
 {active.event==='herbSurvey'&&<>
   <h2>Check the patch before the harvest</h2>
   {pickSlot}
   <div className="dv33-choices">
     {[['leaves','Inspect the leaf markings','Field Medicine'],['soil','Examine the growing patch','Survival'],['tracks','Read the other footprints','Reconnaissance']].map(([id,title,skill])=><button key={id} disabled={!actorId||s.visited.includes(id)} onClick={()=>resolve({mode:id})}>{title}<small>{s.visited.includes(id)?'Investigated':skill+' check'}</small></button>)}
   </div>
   {missionOptions}
   {r.investigation&&<p role="status">{r.investigation}</p>}
   <div className="dv33-outcome">{clues.length?clues.map(c=><p key={c.text}>{c.text}</p>):<p>No findings confirmed yet. The clinic chart remains available at the final patch.</p>}</div>
   <button className="dv33-primary" onClick={()=>resolve({mode:'leave'})}>Record findings and continue</button>
 </>}
 {active.event==='midpoint'&&<>
   <h2>Ask, observe, then follow the evidence</h2>
   {pickSlot}
   <div className="dv33-choices">
     {SEARCH_APPROACHES.map(approach=>{
       const visited=s.searchPlan.visited.includes(approach.id);
       const limitReached=s.searchPlan.visited.length>=3;
       const note=visited?'Investigated':limitReached?'Investigation limit reached':approach.skill+' check';
       return <button key={approach.id} disabled={!actorId||visited||limitReached} onClick={()=>resolve({mode:approach.id})}>{approach.title}<small>{note}</small></button>;
     })}
   </div>
   {missionOptions}
   {r.investigation&&<p role="status">{r.investigation}</p>}
   <div className="dv33-outcome"><h3>Clue notebook</h3>{clues.length?clues.map((c,i)=><p key={i}>{c.narrative||c.text}<br/><small>{c.text} · {c.source}</small></p>):<p>No reliable clues yet. Without evidence, the final search will fail.</p>}</div>
   <button className="dv33-primary" onClick={()=>resolve({mode:'leave'})}>Take the borrowed lure and continue</button>
 </>}
 {['supplies','herbSupplies'].includes(active.event)&&<>{pickSlot}<button className="dv33-primary" disabled={!actorId} onClick={()=>resolve({mode:'search'})}>{isHerb?'Search the shelter':'Check the target'}</button></>}
 {!['midpoint','herbSurvey'].includes(active.event)&&<footer><button onClick={()=>resolve({mode:'skip'})}>Continue without changes</button></footer>}
 </div>:
 <RouteMap route={r} isHerb={isHerb} rank={run.missions.activeMission.rank} clues={clues} onPause={onClose} onWithdraw={withdraw} onBingo={onOpenBingoBook} onEnter={id=>{reset();apply(enterRouteNode(run,id));}}/>}

 {error&&<p role="alert">{error}</p>}<footer className="dv33-squad">{choosingRoute&&<strong className="dv33-squad-heading">Squad Status</strong>}{roster}</footer>
 <dialog ref={picker} className="dv33-picker" aria-label="Choose eligible squad ninja"><h2>Choose a ninja</h2><label>Search squad<input autoFocus value={query} onChange={e=>setQuery(e.target.value)} placeholder="Name"/></label><div>{eligible.filter(a=>a.name.toLowerCase().includes(query.toLowerCase())).map(a=>{const student=run.squad.find(n=>n.id===a.id);return <button key={a.id} onClick={()=>{setActor(a.id);picker.current.close();}}>{student&&<img src={getGeninAsset(student)} alt=""/>}<span><b>{a.name}</b><small>{a.affinity||'No nature'} · Hand signs {a.handSigns}<br/>Chakra {a.chakra}/{a.maxChakra} · Fatigue {a.fatigue}</small></span></button>})}{!eligible.length&&<p>No eligible ninja for this exercise. Choose another activity or continue onward.</p>}</div><button onClick={()=>picker.current.close()}>Back</button></dialog>
 </section>;
}
