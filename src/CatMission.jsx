import MissionAttributeGains from './MissionAttributeGains.jsx';
import CampaignMedicalReport from './CampaignMedicalReport.jsx';
import MissionPayout from './MissionPayout.jsx';
import ChakraReserveField from './ChakraReserveField.jsx';
import MissionRoute from './MissionRoute.jsx';
import {FieldFinds} from './MissionRewards.jsx';
import {CAT_LOCATIONS} from './catSearch.js';
import CatSearch from './CatSearch.jsx';
import {catCloneCasters} from './catClone.js';
import CatContainment from './CatContainment.jsx';
import React,{useRef,useState} from 'react';
import {getGeninAsset} from './geninAssets.js';
import {FIELD_ITEM_LIBRARY} from './fieldInventory.js';
import joninPortrait from '../Jonin/Player_Jonin_Game_Ready_Assets/portraits/jonin_portrait_neutral.png';
import {Crest,MissionIcon} from './missionPresentation.jsx';
import {CAT_ART,catChoices,catKey,actCat,catReport,fileCat} from './catMission.js';
import {catRouteTechniqueChoices,catRouteTechniqueKey,resolveCatRouteTechnique} from './catRouteTechniques.js';
import './cat-mission.css';
export function CatReport({run,onChange,onClose}){
 const r=catReport(run),[error,setError]=useState('');
 const hidingPlace=CAT_LOCATIONS.find(location=>location.id===r.searchPlan?.chosen);
 const recoveryArt=r.mutated&&r.recovered?'/assets/enemies/mutant_cat/mutant_cat_subdued_alive.png':
  r.recovered?CAT_ART[hidingPlace?.art||'rooftop']:CAT_ART.market;
 const recoveryAlt=r.mutated&&r.recovered?'The recovered calico cat':
  r.recovered?(hidingPlace?.title||'The recovered calico cat'):'Dawn market';
 return <section className="dv18-report"><header><span className="dv14-rank">{r.actualRank||r.postedRank}</span><div><small>MISSION REPORT · {r.outcome}</small><h1>{r.title}</h1></div><span>{r.routeMap?`${r.routeMap.visited.length} / 12 stages`:r.minutes+' minutes'} · 1 campaign day</span></header><div className="dv18-report-body"><img src={recoveryArt} alt={recoveryAlt}/><div><h2>{r.mutated&&r.recovered?'Alive, in supervised care':r.justified?'Threat reported safely':r.defeated?'Containment unsuccessful':r.recovered?'Home, unharmed':'The search ended early'}</h2><p>{r.mutated&&r.recovered?'The handler takes custody of the stabilized cat. Transport is complete; the chakra anomaly remains under investigation.':r.justified?'The verified C-rank threat was reported. No reputation penalty; partial posted-contract pay.':r.defeated?'The wildlife team takes over. Squad condition and spent supplies are recorded; no completion pay.':r.recovered?'The owner receives her cat safely. The borrowed equipment is returned.':'The cat remains missing. No reward is claimed.'}</p>{r.repair>0&&<p>Cracked roof tiles repaired · 30 minutes included.</p>}<FieldFinds state={r}/><MissionPayout report={r}/><h3>Squad condition</h3><div className="dv21-report-condition">{r.actors.map(a=><p key={a.id}><b>{a.name}</b><br/>{a.hp}/{a.maxHp} HP · {a.chakra}/{a.maxChakra} Chakra</p>)}</div><>{r.foundScrolls?.length>0&&<section><h3>Scrolls kept</h3><p>{r.foundScrolls.map(x=>x.title).join(", ")}</p></section>}</><CampaignMedicalReport report={r}/><MissionAttributeGains report={r}/><h3>Field practice</h3>{r.actors.filter(a=>Object.values(r.gains[a.id]||{}).some(n=>n>0)).map(a=><p key={a.id}><b>{a.name}</b><br/>{Object.entries(r.gains[a.id]).filter(([,n])=>n>0).map(([k,n])=>`${k} +${n}`).join(' · ')}</p>)}<>{r.contaminationLead&&<aside className="dv22-lead"><b>{r.contaminationLead.title}</b><p>{r.contaminationLead.evidence}</p><small>{r.contaminationLead.status}</small></aside>}</><details><summary>Mission journal · {r.log.length} entries</summary>{r.log.map((e,i)=><p key={i}>{e.text}</p>)}</details></div></div>{error&&<p role="alert">{error}</p>}<footer>{r.finalized?<><button onClick={()=>onChange({...run,lastMissionReport:{...r,acknowledged:true}})}>Mission Board</button><button className="dv14-primary" onClick={()=>{onChange({...run,lastMissionReport:{...r,acknowledged:true}});onClose();}}>Return to Village</button></>:<button className="dv14-primary" onClick={()=>{const x=fileCat(run);if(x.ok)onChange(x.run);else setError(x.reason);}}>File Mission Report</button>}</footer></section>;
}
export default function CatMission(props){
 const s=props.run.missions.activeMission.cat;
 const missionOptions=<CatRouteTechniqueOptions run={props.run} onChange={props.onChange}/>;
 return <><ChakraReserveField {...props}/>{s.routeMap&&s.stage==='route'?<MissionRoute {...props} missionOptions={missionOptions}/>:<LegacyCatMission {...props}/>}</>;
}
function CatRouteTechniqueOptions({run,onChange,recovery=false}){
 const [casterId,setCasterId]=useState(''),[error,setError]=useState('');
 const choices=catRouteTechniqueChoices(run);
 const choice=choices.find(row=>row.caster.id===casterId)||choices.find(row=>row.caster.available)||choices[0];
 if(!choice)return null;
 const {caster}=choice,expectedKey=catRouteTechniqueKey(run);
 const cast=()=>{
  const result=resolveCatRouteTechnique(run,choice.id,caster.id,expectedKey);
  if(!result.ok){setError(result.reason);return;}
  setError('');onChange(result.run);
 };
 const picker=choices.length>1&&<label className="dv23-caster">Field jutsu caster<select value={caster.id} onChange={event=>setCasterId(event.target.value)}>
  {choices.map(({caster:option})=><option key={option.id} value={option.id}>{option.name}{option.available?'':' · Unavailable'}</option>)}
 </select></label>;
 const button=<button data-cat-technique={choice.id} disabled={!caster.available} onClick={cast}>
  <b>{choice.title}</b><br/><small>{caster.name} · {caster.move.label} · {caster.cost} Chakra<br/>{caster.available?choice.detail:'The caster needs enough Chakra and must be conscious.'}</small>
 </button>;
 const feedback=error&&<p role="alert">{error}</p>;
 if(recovery)return <>{picker}{button}{feedback}</>;
 return <section aria-label="Field jutsu">{picker}<div className="dv33-choices">{button}</div>{feedback}</section>;
}
function LegacyCatMission({run,onChange,onClose,onOpenCombat}){
 const m=run.missions.activeMission,s=m.cat;
 const [caster,setCaster]=useState('');const casters=catCloneCasters(run);
 const [lead,setLead]=useState(s.actors.find(a=>a.id!=='player-jonin'&&a.hp>0)?.id),[error,setError]=useState(''),[panel,setPanel]=useState('journal');const dialog=useRef();
 if(s.searchPlan&&['search','deduction'].includes(s.stage))return <CatSearch run={run} onChange={onChange} onClose={onClose}/>;
 if(['warning','combat','pacify'].includes(s.stage))return <CatContainment run={run} onChange={onChange} onClose={onClose} onOpenCombat={onOpenCombat}/>;
 if(s.stage==='return')return <CatReport run={run} onChange={onChange} onClose={onClose}/>;
 const choices=catChoices(run),main=choices.filter(c=>c.id!=='clone'),jutsu=choices.filter(c=>c.id==='clone'),search=s.stage==='search';
 const fieldOptionCount=jutsu.length+Number(catRouteTechniqueChoices(run).length>0);
 const hidingPlace=CAT_LOCATIONS.find(location=>location.id===s.searchPlan?.chosen);
 const sceneArt=search?'market':hidingPlace?.art||(s.searchPlan?'market':'rooftop');
 const sceneAlt=search?'Sunlit market street; pawprints lead past the stalls':hidingPlace?.title||'The calico above the awnings';
 const act=id=>{const x=actCat(run,id,lead,catKey(s),caster);if(x.ok){dialog.current?.close();setError('');onChange(x.run);}else setError(x.reason);};
 const open=which=>{setPanel(which);dialog.current.showModal();};
 return <section className="dv18-cat"><header className="dv18-heading"><span className="dv14-rank">{m.rank}</span><div><h1>{m.title}</h1><p>Day {run.day} · {s.routeMap?'Final encounter':s.minutes===0?'Late morning':`${s.minutes} minutes elapsed`}</p></div><button onClick={()=>open('journal')}><Crest/>Mission Journal</button><button onClick={onClose}>Ⅱ &nbsp; Pause</button></header><div className="dv18-layout"><main className="dv18-main"><nav className="dv18-stages" aria-label="Mission progress">{['Briefing','Search','Recovery','Return'].map((name,i)=><span key={name} className={(search?1:2)===i?'current':i<(search?1:2)?'done':''} aria-current={(search?1:2)===i?'step':undefined}>{name}{i===0?' ✓':''}</span>)}</nav><figure className="dv18-scene dv18-frame"><img src={CAT_ART[sceneArt]} alt={sceneAlt}/><figcaption aria-live="polite"><h2>{search?'A lead near the market':s.used.at(-1)==='reach'?'Give her a little space':s.searchPlan?'The calico is located':'The calico above the awnings'}</h2><p>{search?m.variant==='relocation'?'The handler has reported a giant calico near the market. Locate her and clear the area before containment.':'A cat was heard above the awnings. Fresh pawprints lead into a narrow alley.':s.log.at(-1)?.text}</p></figcaption></figure><div className="dv18-choices">{main.map(c=><button className="dv18-choice dv18-frame" key={c.id} onClick={()=>act(c.id)}><img src={CAT_ART[c.id==='reach'&&hidingPlace?hidingPlace.art:c.art]} alt=""/><span><b>{c.title}</b><small>{s.routeMap?c.detail.replace(/ · .*?min/g,''):c.detail}</small></span></button>)}</div>{error&&<p role="alert">{error}</p>}</main><aside className="dv18-sidebar dv18-frame"><h2>Squad<Crest/></h2><small className="dv18-lead-hint">Select a student to lead the approach.</small><div className="dv18-roster">{s.actors.map(a=>{const student=run.squad?.find(x=>x.id===a.id),src=student?getGeninAsset(student):joninPortrait;return <button className={`dv18-actor ${lead===a.id?'lead':''}`} key={a.id} disabled={!student||a.hp<=0} aria-pressed={lead===a.id} aria-label={`${a.name}${student?', select as lead':''}`} onClick={()=>setLead(a.id)}><img src={src} alt=""/><div><b>{a.name}</b>{[['HP',a.hp,a.maxHp],['Chakra',a.chakra,a.maxChakra]].map(([name,value,max])=><div className={`dv18-meter ${name==='Chakra'?'chakra':''}`} key={name}><span>{name}</span><progress aria-label={`${a.name} ${name}`} value={value} max={max}/></div>)}</div><small>{lead===a.id?'Lead':a.hp>0?'Ready':'KO'}</small></button>;})}</div><h2>Supplies<Crest/></h2><div className="dv18-supplies">{Object.entries(s.inventory).filter(([,n])=>n>0).slice(0,2).map(([id,n])=><div key={id}><MissionIcon kind={id.includes('ration')?'coin':'shield'}/><span>{FIELD_ITEM_LIBRARY[id]?.label||id}<b>{n}</b></span></div>)}{!Object.values(s.inventory).some(n=>n>0)&&<span>No packed supplies</span>}</div><small>Owner’s basket{s.fish?' · borrowed fish':''} · mission use only</small><h2>Mission Objective<Crest/></h2><ul><li>{m.objective}</li><li>{s.damaged?'Repair the cracked tiles before leaving.':'Avoid property damage.'}</li></ul>{fieldOptionCount>0&&<button className="dv18-field-jutsu" onClick={()=>open('jutsu')}>Field jutsu · {fieldOptionCount} {fieldOptionCount===1?'option':'options'}</button>}<button className="dv18-withdraw" onClick={()=>open('withdraw')}>Withdraw</button></aside></div><dialog ref={dialog} className="dv18-dialog" aria-label={panel==='journal'?'Mission journal':panel==='withdraw'?'Withdraw from mission':'Field jutsu'}><header><h2>{panel==='journal'?'Mission Journal':panel==='withdraw'?'Return without the cat?':'Field Jutsu'}</h2><button aria-label="Close" onClick={()=>dialog.current.close()}>×</button></header>{panel==='journal'?(s.log.length?s.log.map((l,i)=><p key={i}>{l.text}</p>):<p>The squad has arrived at the market. Choose a search approach.</p>):panel==='withdraw'?<><p>The owner will still be waiting. No contract pay is claimed.</p><button onClick={()=>act('withdraw')}>Return Early</button></>:<>{jutsu.length>0&&<><label className="dv23-caster">Clone Technique user<select value={caster} onChange={e=>setCaster(e.target.value)}><option value="">Choose a ninja</option>{casters.map(a=><option key={a.id} value={a.id}>{a.name} · proficiency {a.proficiency}% · success {a.chance}%</option>)}</select></label>{jutsu.map(c=><button disabled={!caster} key={c.id} onClick={()=>act(c.id)}><b>{c.title}</b><p>{c.detail}</p><small>The visual decoy redirects onlookers; it cannot carry the cat.</small></button>)}</>}<CatRouteTechniqueOptions run={run} recovery onChange={next=>{dialog.current?.close();setError('');onChange(next);}}/></>}</dialog></section>;
}

