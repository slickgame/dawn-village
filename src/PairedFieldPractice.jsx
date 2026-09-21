import React,{useMemo,useRef,useState} from 'react';
import {fieldLearners} from './fieldPractice.js';
import {pairedChoices,previewPairedPractice} from './pairedFieldPractice.js';
import {getGeninAsset} from './geninAssets.js';
export default function PairedFieldPractice({run,mode,onConfirm}){
 const [actorId,setActor]=useState(''),[partnerId,setPartner]=useState(''),[technique,setTechnique]=useState(''),[slot,setSlot]=useState('actor'),[query,setQuery]=useState('');
 const dialog=useRef(null),members=fieldLearners(run),options=useMemo(()=>pairedChoices(run,mode),[run,mode]);
 const first=members.find(a=>a.id===actorId),second=members.find(a=>a.id===partnerId);
 const choice={mode,actorId,partnerId,technique},preview=previewPairedPractice(run,choice);
 const lessons=[...new Set(options.filter(c=>c.actorId===actorId&&c.partnerId===partnerId).map(c=>c.technique))];
 const eligible=members.filter(a=>options.some(c=>slot==='actor'?c.actorId===a.id:c.actorId===actorId&&c.partnerId===a.id));
 function open(which){setSlot(which);setQuery('');dialog.current.showModal();}
 return <div><h2>{mode==='spar'?'Technical sparring':'Learn from the squad'}</h2><p>{mode==='spar'?'Two students practice controlled exchanges. No injury risk. Each gains up to 2 Taijutsu proficiency and 4 fatigue.':'A qualified teammate or Jōnin demonstrates a known technique. Both spend 4 chakra and gain 3 fatigue. New techniques require further practice.'}</p>
 <div className="dv33-choices"><button className="dv33-slot" onClick={()=>open('actor')}>{first?.name|| (mode==='spar'?'+ First student':'+ Choose teacher')}</button><button className="dv33-slot" disabled={!first} onClick={()=>open('partner')}>{second?.name||(mode==='spar'?'+ Second student':'+ Choose learner')}</button></div>
 {mode==='teach'&&second&&<label>Technique<select value={technique} onChange={e=>setTechnique(e.target.value)}><option value="">Choose a lesson</option>{lessons.map(t=><option key={t}>{t}</option>)}</select></label>}
 {preview.ok?<div className="dv33-outcome">{preview.changes.map(c=><p key={c.id}>{c.name}: {c.label} {c.before} → {c.after}</p>)}{preview.costs.map(c=><p key={c.id} className="cost">{c.name}: −{c.chakra} chakra · +{c.fatigue} fatigue</p>)}</div>:<p>{preview.reason}</p>}
 <button className="dv33-primary" disabled={!preview.ok} onClick={()=>onConfirm(choice)}>Confirm practice</button>
 <dialog className="dv33-picker" ref={dialog} aria-label="Choose practice participant"><h2>{slot==='actor'&&mode==='teach'?'Choose teacher':'Choose student'}</h2><label>Search squad<input value={query} onChange={e=>setQuery(e.target.value)}/></label><div>{eligible.filter(a=>a.name.toLowerCase().includes(query.toLowerCase())).map(a=>{const s=run.squad.find(s=>s.id===a.id);return <button key={a.id} onClick={()=>{if(slot==='actor'){setActor(a.id);setPartner('');}else setPartner(a.id);setTechnique('');dialog.current.close();}}>{s&&<img src={getGeninAsset(s)} alt=""/>}<span><b>{a.name}</b><small>{a.id==='player-jonin'?'Jōnin instructor':a.affinity} · Chakra {a.chakra} · Fatigue {a.fatigue}</small></span></button>})}</div>{!eligible.length&&<p>No eligible pairing for this activity.</p>}<button onClick={()=>dialog.current.close()}>Back</button></dialog></div>;
}
