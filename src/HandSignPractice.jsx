import React,{useRef,useState} from 'react';
import {fieldLearners,previewFieldPractice} from './fieldPractice.js';
import './hand-sign-practice.css';

// Reuse the approved illustration, with code-defined views of its art regions.
// Text, buttons, and portraits remain live UI, never screenshot controls.
export function HandArt({kind='scene'}){
 const views={scene:'0 58 1672 510',steady:'38 640 200 180',push:'593 640 200 180',pair:'1125 640 200 180'};
 return <svg className={`hand-art hand-art-${kind}`} viewBox={views[kind]} preserveAspectRatio="xMidYMid slice" aria-hidden="true"><image href="/images/ui/hand_signs_approved.png" width="1672" height="941"/></svg>;
}
export function HandSignOutcome({outcome,onContinue}){
 return <div className="hand-screen hand-result"><HandArt/><article className="hand-result-panel"><small>BETWEEN THE DROPS</small><h2>Practice complete</h2><p>{outcome.text}</p><div className="hand-result-row"><strong>{outcome.name}</strong><HandArt kind="steady"/><div><span>Hand-sign speed</span><b>{outcome.before} → <em>{outcome.after}</em></b></div><div><span>Fatigue</span><b>{outcome.fatigueBefore} → <i>{outcome.fatigueBefore+outcome.fatigue}</i></b></div></div><p className="hand-kept">Development saved. Chakra unchanged.</p><button className="dv33-primary" onClick={onContinue}>Continue mission</button></article></div>;
}
export default function HandSignPractice({run,onConfirm,onSkip}){
 const setup=useRef(null),picker=useRef(null),[actorId,setActor]=useState(''),[query,setQuery]=useState('');
 const members=fieldLearners(run).filter(a=>previewFieldPractice(run,{mode:'hands',actorId:a.id}).ok);
 const actor=members.find(a=>a.id===actorId),preview=previewFieldPractice(run,{mode:'hands',actorId});
 const shown=members.filter(a=>a.name.toLowerCase().includes(query.toLowerCase()));
 return <div className="hand-screen"><HandArt/><p className="hand-intro">The squad shelters from a passing shower. While they wait, there’s a chance to practice hand signs.</p><div className="hand-options">{[
 ['steady','Keep the rhythm','Steady hand-sign progress','Light fatigue · One ninja'],
 ['push','Push the sequence','Higher potential, variable progress','More fatigue · One ninja'],
 ['pair','Practice together','Shared practice · Possible rapport','Fatigue for both · Two ninjas']
 ].map(([kind,title,detail,cost])=><article key={kind}><HandArt kind={kind}/><div><h2>{title}</h2><p>{detail}</p><p>{cost}</p><button disabled={kind!=='steady'||!members.length} onClick={()=>{setActor('');setup.current.showModal();}}>{kind==='steady'?'Choose ninja':'Not yet available'}</button></div></article>)}</div><div className="hand-onward"><button onClick={onSkip}>Continue onward</button><span>No changes.</span></div>
 <dialog ref={setup} className="hand-setup" aria-label="Practice preview"><button className="hand-close" aria-label="Close practice preview" onClick={()=>setup.current.close()}>×</button><h2>Keep the rhythm</h2><div className="hand-setup-grid"><button className="hand-slot" onClick={()=>{setQuery('');picker.current.showModal();}}><span className="hand-person">{actor?'✓':'+'}</span><b>{actor?.name||'Select ninja'}</b><small>{actor?'Change participant':'Choose from your squad'}</small></button><div className="hand-preview"><h3>Practice preview</h3><HandArt kind="steady"/><dl><div><dt>Hand-sign speed</dt><dd>{preview.ok?`${preview.before} → ${preview.after}`:'— → —'}</dd></div><div><dt>Fatigue</dt><dd>{preview.ok?`${preview.fatigueBefore} → ${preview.fatigueBefore+preview.fatigue}`:'— → —'}</dd></div><div><dt>Chakra</dt><dd>No cost</dd></div></dl><p>{preview.ok?'A short, controlled sequence.':'Choose a ninja to see expected gains.'}</p></div></div><footer><button onClick={()=>setup.current.close()}>Back</button><button className="dv33-primary" disabled={!preview.ok} onClick={()=>onConfirm({mode:'hands',actorId})}>Confirm practice</button></footer></dialog>
 <dialog ref={picker} className="hand-picker" aria-label="Select participant"><button className="hand-close" aria-label="Close participant list" onClick={()=>picker.current.close()}>×</button><h2>Select participant</h2><p>Eligible squad members</p><label className="hand-search">Search squad<input autoFocus value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search by name"/></label><div className="hand-roster">{shown.map(a=><button key={a.id} onClick={()=>{setActor(a.id);picker.current.close();}}><span className="hand-person" aria-hidden="true"><svg viewBox="0 0 60 60"><circle cx="30" cy="21" r="11"/><path d="M10 55v-6c0-22 40-22 40 0v6Z"/></svg></span><span><b>{a.name}</b><small>Hand-sign speed {a.handSigns} · Fatigue {a.fatigue}</small><small>Expected: +{previewFieldPractice(run,{mode:'hands',actorId:a.id}).after-a.handSigns} speed · +{previewFieldPractice(run,{mode:'hands',actorId:a.id}).fatigue} fatigue</small></span><span aria-hidden="true">›</span></button>)}{!shown.length&&<p>No matching eligible squad members.</p>}</div><footer><span>Select a ninja to return to practice.</span><button onClick={()=>picker.current.close()}>Back</button></footer></dialog>
 </div>;
}
