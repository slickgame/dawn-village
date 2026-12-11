import {FundamentalOutcome} from './FundamentalPractice.jsx';
import FieldTreasure,{TreasureOutcome} from './FieldTreasure.jsx';
import FieldSupplies,{FieldSuppliesOutcome} from './FieldSupplies.jsx';
import ElementFieldPractice,{ElementFieldOutcome} from './ElementFieldPractice.jsx';
import HandSignPractice,{HandSignOutcome} from './HandSignPractice.jsx';
import FieldDispatchRoute from './FieldDispatchRoute.jsx';
import RouteRecovery from './RouteRecovery.jsx';
import BetweenSquadmates from './BetweenSquadmates.jsx';
import {routeFieldState,routeFieldKey,routeLog} from './routeFieldState.js';
import {PairedFieldOutcome} from './PairedFieldPractice.jsx';
import SparringBout from './SparringBout.jsx';
import SquadInstruction from './SquadInstruction.jsx';
import TargetPractice,{TargetPracticeOutcome} from './TargetPractice.jsx';
import ChakraControl,{ChakraControlOutcome} from './ChakraControl.jsx';
import FieldFirstAid,{FieldFirstAidOutcome} from './FieldFirstAid.jsx';
import SilverleafSurvey from './SilverleafSurvey.jsx';
import React,{useRef,useState} from 'react';
import {ROUTE_EVENTS,routeStatus,enterRouteNode,resolveRouteNode,dismissRouteOutcome,withdrawRoute} from './missionRoute.js';
import {fieldLearners} from './fieldPractice.js';
import {getGeninAsset} from './geninAssets.js';
import MarketInvestigation from './MarketInvestigation.jsx';
import './mission-route.css';
import './guided-route.css';
const EVENT_ART={herbSupplies:'/images/backgrounds/battlefield_woodland_v7.png',spar:'/images/backgrounds/training_courtyard_v10.png',teach:'/images/backgrounds/training_courtyard_v10.png',hands:'/images/backgrounds/training_courtyard_v10.png',element:'/images/backgrounds/battlefield_riverland_v7.png',supplies:'/images/missions/cat_tracks_v18.png',midpoint:'/images/missions/cat_shopkeeper_v18.png'};
const NODE_SYMBOL={relationship:'◇',herbSurvey:'?',herbFinale:'⚑',herbSupplies:'▣',spar:'⚔',teach:'◇',hands:'✋',element:'◇',rest:'☘',supplies:'▣',midpoint:'?',finale:'⚑'};
export default function MissionRoute({run,onChange,onClose,onOpenBingoBook,missionOptions,travelActivity=false}){
 const s=routeFieldState(run),r=s.routeMap,isHerb=routeFieldKey(run)==='herb';
 const herbClues=isHerb&&s.fieldTechniques?.survey?.cover&&!s.clues.includes('tracks')?[...s.clues,'tracks']:s.clues;
 const clues=isHerb?herbClues.map(id=>({text:({leaves:'Silverleaf identified',soil:'Reusable patch mapped',tracks:'Covered approach found'})[id]})):s.searchPlan.clues;
 const [selected,setSelected]=useState(null),[actorId,setActor]=useState(''),[query,setQuery]=useState(''),[error,setError]=useState('');
 const picker=useRef(null),nextRow=useRef(null),freshInstruction=useRef(null);
 const active=r.nodes.find(n=>n.id===r.active),inspected=r.nodes.find(n=>n.id===selected);
 const learners=fieldLearners(run),actor=learners.find(a=>a.id===actorId);
 const choice={actorId};
 const apply=x=>{
  if(!x.ok){setError(x.reason);return false;}
  if(!travelActivity){setError('');onChange(x.run);return true;}
  const committed=onChange(x.run);
  if(committed?.ok===false){setError(committed.reason||'This activity could not be saved.');return false;}
  setError('');return true;
 };
 const resolve=(extra={})=>apply(resolveRouteNode(run,{...choice,...extra},r.active));
 const reset=()=>{setActor('');setError('');};
 const openPicker=()=>{setQuery('');picker.current.showModal();};
 const eligible=learners;
 const roster=s.actors.map(a=>{const d=a.id==='player-jonin'?run.jonin:run.squad.find(n=>n.id===a.id)?.development;return <div className="dv33-member" key={a.id}><b>{a.name}{a.hp<=0?' · KO':''}</b>{[['HP',a.hp,a.maxHp,'hp'],['Chakra',a.chakra,a.maxChakra,'chakra'],['Fatigue',Number(d?.fatigue||0),100,'fatigue']].map(([label,value,max,type])=><div className="dv33-meter" key={type}><span>{label}</span><meter className={type} min="0" max={max||100} value={Math.max(0,Math.min(max||100,value))} aria-label={`${a.name} ${label}`}/><small>{Math.round(value)}/{max}</small></div>)}</div>;});
 const pickSlot=<button className="dv33-slot" onClick={openPicker}>{actor?`${actor.name} · Change ninja`:'+ Choose ninja'}</button>;
 const outcome=r.outcome;
 const outcomeNode=outcome&&r.nodes.find(n=>n.id===r.visited.at(-1));
 const choosingRoute=!active&&!outcome;
 const withdraw=travelActivity?undefined:()=>{if(window.confirm("Withdraw from the mission? Earned progress and finds are kept, but no completion pay is earned."))apply(withdrawRoute(run));};
 const continueRoute=()=>{
  freshInstruction.current=null;
  reset();
  apply(dismissRouteOutcome(run));
 };
 if(choosingRoute){
  if(travelActivity)return null;
  return <FieldDispatchRoute run={run} route={r} actors={s.actors} isHerb={isHerb} clues={clues}
   onPause={onClose} onWithdraw={withdraw} onBingo={onOpenBingoBook} error={error}
   onEnter={id=>{reset();return apply(enterRouteNode(run,id));}}/>;
 }
 if(active?.event==='relationship'||outcome?.kind==='relationship'||outcomeNode?.event==='relationship'){
  const node=active||outcomeNode;
  return <BetweenSquadmates key={node?.id} run={run} node={node} outcome={outcome} onConfirm={resolve}
    onSkip={()=>resolve({mode:'skip'})} onContinue={continueRoute} onPause={onClose}
    onBingo={onOpenBingoBook} onWithdraw={withdraw} error={error}/>;
 }
 if(outcome?.kind==='treasure'||(outcome?.kind==='loot'&&(outcome.chestTier||outcome.drop?.chestTier||outcomeNode?.event==='chest'))){
  return <TreasureOutcome run={run} node={outcomeNode} outcome={outcome} onContinue={continueRoute}
    onPause={onClose} onBingo={onOpenBingoBook} onWithdraw={withdraw} error={error}/>;
 }
 if(['chest','key'].includes(active?.event)){
  return <FieldTreasure key={active.id} run={run} node={active} onConfirm={resolve}
    onPause={onClose} onBingo={onOpenBingoBook} onWithdraw={withdraw} error={error}/>;
 }
 if(!isHerb&&outcomeNode?.event==='midpoint'){
  return <MarketInvestigation run={run} node={outcomeNode} report
    onContinue={continueRoute} onPause={onClose} onWithdraw={withdraw} error={error}/>;
 }
 if(!isHerb&&active?.event==='midpoint'){
  return <MarketInvestigation key={active.id} run={run} node={active} missionOptions={missionOptions}
    onCheck={(mode,actorId)=>resolve({mode,actorId})} onRecord={()=>resolve({mode:'leave'})}
    onPause={onClose} onWithdraw={withdraw} error={error}/>;
 }
 if(active?.event==='rest'||outcome?.kind==='recovery'){
  return <RouteRecovery key={active?.id || outcomeNode?.id} run={run} isHerb={isHerb} adapted={active?.adapted}
    stage={active?.stage||outcomeNode?.stage||r.visited.length} outcome={outcome}
    onRest={()=>resolve({mode:'rest'})} onSkip={()=>resolve({mode:'skip'})}
    onDrill={(fromId,towardId)=>resolve({mode:'trail-knots',fromId,towardId})}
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
 if(outcome&&(outcome.kind==='hands'||outcome.label==='Hand-sign speed'||outcomeNode?.event==='hands')){
  // Older skip saves only carry text. Keep their shape in the campaign and
  // derive the skipped presentation from the last visited activity.
  const handsOutcome=outcome.kind==='hands'||outcome.label==='Hand-sign speed'
    ? outcome : {...outcome,skipped:true};
  return <HandSignOutcome run={run} outcome={handsOutcome} node={outcomeNode}
    onContinue={continueRoute} onPause={onClose} onWithdraw={withdraw}
    onBingo={onOpenBingoBook} error={error}/>;
 }
 if(active?.event==='hands'){
  return <HandSignPractice key={active.id} run={run} node={active}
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
 if(outcome&&(outcome.kind==='herbSurvey'||outcomeNode?.event==='herbSurvey')){
  return <SilverleafSurvey run={run} node={outcomeNode} outcome={outcome}
    onContinue={continueRoute} onPause={onClose} onWithdraw={withdraw}
    onBingo={onOpenBingoBook} error={error}/>;
 }
 if(active?.event==='herbSurvey'){
  return <SilverleafSurvey key={active.id} run={run} node={active}
    onCheck={resolve} onRecord={()=>resolve({mode:'leave'})} missionOptions={missionOptions}
    onPause={onClose} onWithdraw={withdraw} onBingo={onOpenBingoBook} error={error}/>;
 }
 return <section className="dv33">
 <header><div><small>{travelActivity?`${run.missions.activeMission.rank||'D'}-RANK · ${run.missions.activeMission.title}`:`D-RANK · ${isHerb?'MEDICINAL HERB GATHERING':'MISSING CAT RECOVERY'}`}</small><h1>{outcome?'Field outcome':ROUTE_EVENTS[active.event].title}</h1></div><span>Stage {active?.stage||outcomeNode?.stage||r.visited.length} / 12</span>{onClose&&<button onClick={onClose}>Pause</button>}{withdraw&&<button onClick={withdraw}>Withdraw</button>}</header>
 {outcome?.kind==='fundamental'?<FundamentalOutcome run={run} outcome={outcome} onContinue={()=>{reset();apply(dismissRouteOutcome(run));}}/>:outcome?.kind==='loot'?<FieldSuppliesOutcome run={run} outcome={outcome} onContinue={()=>{reset();apply(dismissRouteOutcome(run));}}/>:outcome?.kind==='paired'?<PairedFieldOutcome run={run} outcome={outcome} onContinue={()=>{reset();apply(dismissRouteOutcome(run));}}/>:outcome?<div className="dv33-event"><h2>{outcome.name||'The squad moves on'}</h2><p>{outcome.text}</p>{outcome.label&&<div className="dv33-outcome"><p className="gain">{outcome.label}: {outcome.before} → {outcome.after}</p><p className="cost">Chakra {outcome.chakraBefore} → {outcome.chakraBefore-outcome.chakra} · Fatigue {outcome.fatigueBefore} → {outcome.fatigueBefore+outcome.fatigue}</p>{outcome.learning&&<p>Learning progress is saved. This does not grant mastery.{outcome.research?' This technique is not yet combat-ready.':''}</p>}</div>}{outcome.rows?.map(t=><p key={t}>{t}</p>)}{outcome.drop&&outcome.drop.rarity!=='None'&&<div className="dv33-outcome"><span aria-hidden="true">▣</span><b>{outcome.drop.label}</b><span>{outcome.drop.rarity} · Kept in carried supplies</span></div>}<button className="dv33-primary" onClick={()=>{reset();apply(dismissRouteOutcome(run));}}>Continue mission</button></div>:
 ['supplies','herbSupplies'].includes(active?.event)?<FieldSupplies run={run} herb={active.event==='herbSupplies'} onConfirm={resolve} onSkip={()=>resolve({mode:'skip'})}/>:active?<div className="dv33-event"><div className="dv33-scene" style={{backgroundImage:`url(${EVENT_ART[active.event]})`}}/><p>{ROUTE_EVENTS[active.event].description}</p>{active.adapted&&<p>No eligible practice is available for the deployed squad. This stop offers a rest instead.</p>}
 {['supplies','herbSupplies'].includes(active.event)&&<>{pickSlot}<button className="dv33-primary" disabled={!actorId} onClick={()=>resolve({mode:'search'})}>{isHerb?'Search the shelter':'Check the target'}</button></>}
 <footer><button onClick={()=>resolve({mode:'skip'})}>Continue without changes</button></footer>
 </div>:null}

 {error&&<p role="alert">{error}</p>}<footer className="dv33-squad">{roster}</footer>
 <dialog ref={picker} className="dv33-picker" aria-label="Choose eligible squad ninja"><h2>Choose a ninja</h2><label>Search squad<input autoFocus value={query} onChange={e=>setQuery(e.target.value)} placeholder="Name"/></label><div>{eligible.filter(a=>a.name.toLowerCase().includes(query.toLowerCase())).map(a=>{const student=run.squad.find(n=>n.id===a.id);return <button key={a.id} onClick={()=>{setActor(a.id);picker.current.close();}}>{student&&<img src={getGeninAsset(student)} alt=""/>}<span><b>{a.name}</b><small>{a.affinity||'No nature'} · Hand signs {a.handSigns}<br/>Chakra {a.chakra}/{a.maxChakra} · Fatigue {a.fatigue}</small></span></button>})}{!eligible.length&&<p>No eligible ninja for this exercise. Choose another activity or continue onward.</p>}</div><button onClick={()=>picker.current.close()}>Back</button></dialog>
 </section>;
}
