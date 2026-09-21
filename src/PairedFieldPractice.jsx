import React,{useMemo,useRef,useState} from 'react';
import {fieldLearners} from './fieldPractice.js';
import {pairedChoices,previewPairedPractice} from './pairedFieldPractice.js';
import FieldPortrait from './FieldPortrait.jsx';
import './hand-sign-practice.css';
import './paired-field-practice.css';

const title=mode=>mode==='spar'?'A Friendly Bout':'A Moment of Instruction';
const role=(mode,index)=>mode==='spar'?`Student ${index+1}`:index===0?'Teacher':'Learner';
function Courtyard(){return <img className="paired-scene" src="/images/ui/field_courtyard_approved.webp" alt="Sunlit practice courtyard with wooden training posts"/>;}
function Changes({change,cost,mode}){
 return <dl className="paired-values">
  {change?<div><dt>{change.label}</dt><dd className="paired-gain">{change.before} → {change.after}<small>+{change.after-change.before}{change.learning?' learning progress':' proficiency'}</small></dd></div>:<p>{mode==='teach'?'Demonstrates the technique.':'Choose a student to see their progress.'}</p>}
  <div><dt>Chakra</dt><dd>{cost?`${cost.chakraBefore} → ${cost.chakraBefore-cost.chakra}`:'— → —'}<small className={cost?.chakra?'paired-cost':''}>{cost?.chakra?`−${cost.chakra}`:'No cost'}</small></dd></div>
  <div><dt>Fatigue</dt><dd className="paired-cost">{cost?`${cost.fatigueBefore} → ${cost.fatigueBefore+cost.fatigue}`:'— → —'}<small>+{cost?.fatigue??(mode==='spar'?4:3)}</small></dd></div>
 </dl>;
}
function LearningNote({change,complete=false}){
 if(!change?.learning)return null;
 return <p className="paired-learning">{change.learned?(complete?'Technique learned and available in combat. Proficiency develops with practice.':'This lesson completes learning and makes the technique available in combat.'):'Learning progress only. The technique becomes available when learning reaches 100.'}</p>;
}
export function PairedFieldOutcome({run,outcome,onContinue}){
 const learner=outcome.changes.find(c=>c.learning);
 return <div className="hand-screen paired-screen paired-result"><Courtyard/><article className="hand-result-panel"><small>{title(outcome.mode).toUpperCase()}</small><h2>{learner?.learned?'Technique learned':outcome.mode==='teach'?'Lesson complete':'Practice complete'}</h2><p>{outcome.text}</p><div className="paired-result-grid">{outcome.costs.map((cost,i)=><section className="paired-result-card" key={cost.id}><small>{role(outcome.mode,i)}</small><div className="field-person-name"><FieldPortrait run={run} actorId={cost.id} name={cost.name}/><h3>{cost.name}</h3></div><Changes mode={outcome.mode} cost={cost} change={outcome.changes.find(c=>c.id===cost.id)}/></section>)}</div><LearningNote change={learner} complete/><p className="hand-kept">Progress and costs saved.</p><button className="dv33-primary" onClick={onContinue}>Continue mission</button></article></div>;
}
export default function PairedFieldPractice({run,mode,onConfirm,onSkip}){
 const [actorId,setActor]=useState(''),[partnerId,setPartner]=useState(''),[technique,setTechnique]=useState(''),[slot,setSlot]=useState('actor'),[query,setQuery]=useState('');
 const setup=useRef(null),picker=useRef(null),members=fieldLearners(run),options=useMemo(()=>pairedChoices(run,mode),[run,mode]);
 const ids=[actorId,partnerId],choice={mode,actorId,partnerId,technique},preview=previewPairedPractice(run,choice);
 const lessons=[...new Set(options.filter(c=>c.actorId===actorId&&c.partnerId===partnerId).map(c=>c.technique))];
 const eligible=members.filter(a=>options.some(c=>slot==='actor'?c.actorId===a.id&&(mode==='teach'||!partnerId||c.partnerId===partnerId):c.partnerId===a.id&&(!actorId||c.actorId===actorId)));
 const shown=eligible.filter(a=>a.name.toLowerCase().includes(query.trim().toLowerCase()));
 function open(which){setSlot(which);setQuery('');picker.current.showModal();}
 function select(id){
  if(slot==='actor'){
   setActor(id);
   if(!options.some(c=>c.actorId===id&&c.partnerId===partnerId)){setPartner('');setTechnique('');}
   else if(!options.some(c=>c.actorId===id&&c.partnerId===partnerId&&c.technique===technique))setTechnique('');
  }else{setPartner(id);if(!options.some(c=>c.actorId===actorId&&c.partnerId===id&&c.technique===technique))setTechnique('');}
  picker.current.close();
 }
 return <div className="hand-screen paired-screen"><Courtyard/><p className="hand-intro">{mode==='spar'?'The squad pauses for a few controlled exchanges. Two students can work on their footing and timing.':'A teammate has a technique to share. Choose a qualified teacher and a learner who can follow the lesson.'}</p>
 <article className="paired-invitation"><div><h2>{mode==='spar'?'Technical sparring':'Share a technique'}</h2><p>{mode==='spar'?'Up to +2 Taijutsu proficiency each · +4 fatigue each':'Improve a known technique or work toward learning an eligible one.'}</p><p>{mode==='spar'?'Controlled practice · No injury risk · No chakra cost':'Teacher and learner: −4 chakra · +3 fatigue each'}</p></div><button className="dv33-primary" disabled={!options.length} onClick={()=>{setActor('');setPartner('');setTechnique('');setup.current.showModal();}}>{mode==='spar'?'Choose sparring pair':'Choose teacher and learner'}</button></article>
 <div className="hand-onward"><button onClick={onSkip}>Continue onward</button><span>No changes.</span></div>
 <dialog ref={setup} className="hand-setup paired-setup" aria-label="Practice preview"><button className="hand-close" aria-label="Close practice preview" onClick={()=>setup.current.close()}>×</button><h2>{mode==='spar'?'Technical sparring':'A Moment of Instruction'}</h2><div className="hand-setup-scroll"><div className="paired-slots">{ids.map((id,i)=>{const actor=members.find(a=>a.id===id);return <button key={i} className="hand-slot" disabled={mode==='teach'&&i===1&&!actorId} aria-label={`${actor?'Change':'Select'} ${role(mode,i).toLowerCase()}${actor?': '+actor.name:''}`} onClick={()=>open(i===0?'actor':'partner')}><small>{role(mode,i)}</small>{actor?<FieldPortrait run={run} actorId={actor.id} name={actor.name}/>:<span className="hand-person">+</span>}<b>{actor?.name||`Select ${role(mode,i).toLowerCase()}`}</b><small>{actor?'Change participant':mode==='teach'&&i===1&&!actorId?'Choose a teacher first':'Choose from your squad'}</small></button>;})}</div>
 {mode==='teach'&&<label className="paired-lesson">Technique<select aria-label="Technique" value={technique} disabled={!partnerId} onChange={e=>setTechnique(e.target.value)}><option value="">Choose a lesson</option>{lessons.map(t=><option key={t}>{t}</option>)}</select></label>}
 <section className="paired-preview" aria-live="polite"><h3>Practice preview</h3>{preview.ok?<><div className="paired-preview-grid">{preview.costs.map((cost,i)=><section key={cost.id}><h4>{cost.name} <small>· {role(mode,i)}</small></h4><Changes mode={mode} cost={cost} change={preview.changes.find(c=>c.id===cost.id)}/></section>)}</div><LearningNote change={preview.changes[0]}/></>:<p>{!actorId||!partnerId?`Select ${mode==='spar'?'two different students':'a teacher and learner'} to preview their progress and costs.`:!technique&&mode==='teach'?'Choose a technique to preview this lesson.':preview.reason}</p>}</section></div><footer><button onClick={()=>setup.current.close()}>Back</button><button className="dv33-primary" disabled={!preview.ok} onClick={()=>onConfirm(choice)}>{mode==='spar'?'Confirm practice':'Confirm lesson'}</button></footer></dialog>
 <dialog ref={picker} className="hand-picker" aria-label="Select participant"><button className="hand-close" aria-label="Close participant list" onClick={()=>picker.current.close()}>×</button><h2>Select {role(mode,slot==='actor'?0:1).toLowerCase()}</h2><p>Eligible deployed squad members</p><label className="hand-search">Search squad<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search by name"/></label><div className="hand-roster">{shown.map(a=>{const d=run.squad.find(s=>s.id===a.id)?.development;const count=new Set(options.filter(c=>slot==='actor'?c.actorId===a.id:c.actorId===actorId&&c.partnerId===a.id).map(c=>c.technique)).size;return <button key={a.id} onClick={()=>select(a.id)}><FieldPortrait run={run} actorId={a.id} name={a.name}/><span><b>{a.name}</b><small>{mode==='spar'?`Taijutsu proficiency ${d?.proficiencies?.Taijutsu||0}`:`${a.id==='player-jonin'?'Jōnin':a.affinity} · ${count} eligible ${count===1?'lesson':'lessons'}`}</small><small>Chakra {a.chakra}/{a.maxChakra} · Fatigue {a.fatigue}</small></span><span aria-hidden="true">›</span></button>;})}{!shown.length&&<p>No matching eligible squad members.</p>}</div><footer><span>Select a ninja to return to practice.</span><button onClick={()=>picker.current.close()}>Back</button></footer></dialog></div>;
}
