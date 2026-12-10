import MissionAttributeGains from './MissionAttributeGains.jsx';
import CampaignMedicalReport from './CampaignMedicalReport.jsx';
import MissionPayout from './MissionPayout.jsx';
import ChakraReserveField from './ChakraReserveField.jsx';
import MissionRoute from './MissionRoute.jsx';
import {FieldFinds} from './MissionRewards.jsx';
import { FiledPackHandoff } from './PackHandoffLedger.jsx';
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
import CatFinaleFrame, { CaseButton, CaseChoices, CaseObservation, CasePanel } from './CatFinaleFrame.jsx';
import CatFinaleReport from './CatFinaleReport.jsx';
export function CatReport({run,onChange,onClose}){
 const r=catReport(run),[error,setError]=useState('');
 const file=()=>{
  const result=fileCat(run);
  if(result.ok)onChange(result.run);
  else setError(result.reason);
 };
 const acknowledge=exit=>{
  onChange({...run,lastMissionReport:{...r,acknowledged:true}});
  if(exit)onClose();
 };
 if(r.routeMap?.visited?.includes('12:0'))return <CatFinaleReport report={r} onClose={onClose} onFile={file}
   onBoard={()=>acknowledge(false)} onVillage={()=>acknowledge(true)} error={error}/>;
 const hidingPlace=CAT_LOCATIONS.find(location=>location.id===r.searchPlan?.chosen);
 const recoveryArt=r.mutated&&r.recovered?'/assets/enemies/mutant_cat/mutant_cat_subdued_alive.png':
  r.recovered?CAT_ART[hidingPlace?.art||'rooftop']:CAT_ART.market;
 const recoveryAlt=r.mutated&&r.recovered?'The recovered calico cat':
  r.recovered?(hidingPlace?.title||'The recovered calico cat'):'Dawn market';
 return <section className="dv18-report"><header><span className="dv14-rank">{r.actualRank||r.postedRank}</span><div><small>MISSION REPORT · {r.outcome}</small><h1>{r.title}</h1></div><span>{r.routeMap?`${r.routeMap.visited.length} / 12 stages`:r.minutes+' minutes'} · 1 campaign day</span></header><div className="dv18-report-body"><img src={recoveryArt} alt={recoveryAlt}/><div><h2>{r.mutated&&r.recovered?'Alive, in supervised care':r.justified?'Threat reported safely':r.defeated?'Containment unsuccessful':r.recovered?'Home, unharmed':'The search ended early'}</h2><p>{r.mutated&&r.recovered?'The handler takes custody of the stabilized cat. Transport is complete; the chakra anomaly remains under investigation.':r.justified?'The verified C-rank threat was reported. No reputation penalty; partial posted-contract pay.':r.defeated?'The wildlife team takes over. Squad condition and spent supplies are recorded; no completion pay.':r.recovered?'The owner receives her cat safely. The borrowed equipment is returned.':'The cat remains missing. No reward is claimed.'}</p>{r.repair>0&&<p>Cracked roof tiles repaired · 30 minutes included.</p>}<FiledPackHandoff report={r}/><FieldFinds state={r}/><MissionPayout report={r}/><h3>Squad condition</h3><div className="dv21-report-condition">{r.actors.map(a=><p key={a.id}><b>{a.name}</b><br/>{a.hp}/{a.maxHp} HP · {a.chakra}/{a.maxChakra} Chakra</p>)}</div><>{r.foundScrolls?.length>0&&<section><h3>Scrolls kept</h3><p>{r.foundScrolls.map(x=>x.title).join(", ")}</p></section>}</><CampaignMedicalReport report={r}/><MissionAttributeGains report={r}/><h3>Field practice</h3>{r.actors.filter(a=>Object.values(r.gains[a.id]||{}).some(n=>n>0)).map(a=><p key={a.id}><b>{a.name}</b><br/>{Object.entries(r.gains[a.id]).filter(([,n])=>n>0).map(([k,n])=>`${k} +${n}`).join(' · ')}</p>)}<>{r.contaminationLead&&<aside className="dv22-lead"><b>{r.contaminationLead.title}</b><p>{r.contaminationLead.evidence}</p><small>{r.contaminationLead.status}</small></aside>}</><details><summary>Mission journal · {r.log.length} entries</summary>{r.log.map((e,i)=><p key={i}>{e.text}</p>)}</details></div></div>{error&&<p role="alert">{error}</p>}<footer>{r.finalized?<><button onClick={()=>onChange({...run,lastMissionReport:{...r,acknowledged:true}})}>Mission Board</button><button className="dv14-primary" onClick={()=>{onChange({...run,lastMissionReport:{...r,acknowledged:true}});onClose();}}>Return to Village</button></>:<button className="dv14-primary" onClick={()=>{const x=fileCat(run);if(x.ok)onChange(x.run);else setError(x.reason);}}>File Mission Report</button>}</footer></section>;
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
 return <details className="field-tools">
  <summary>Field jutsu · {caster.move.label}</summary>
  <div className="field-technique">
   <img className="field-technique-icon" src="/images/creator/techniques/chakra-pulse-scan-icon.webp" alt=""/>
   <div className="field-technique-copy">{picker}{button}{feedback}</div>
  </div>
 </details>;
}
const recoveryArtByChoice = {
  lure: 'icon-fish',
  stairs: 'icon-paw',
  owner: 'icon-watch',
  patience: 'icon-basket',
  reach: 'icon-paw',
};

const recoverySceneByLocation = {
  roof: {
    art: 'quiet-roof-cel',
    description: 'The calico waits by the awning. Keep your footing quiet and give her room to come out.',
  },
  drain: {
    art: 'quiet-drain-cel',
    description: 'She is watching from the shelter of the footbridge. Keep the bank quiet and give her room to come out.',
  },
  store: {
    art: 'quiet-store-cel',
    description: 'She is tucked beside the storeroom shutters. Keep the alley quiet and leave her a clear path to the basket.',
  },
};

function CatFinaleRecovery({
  mission, state, place, choices, squad, lead, setLead,
  onPause, onAct, onOpen, fieldOptionCount, error, children,
}) {
  const [selected, setSelected] = useState(null);
  const choice = choices.find(({ id }) => id === selected);
  const availableLeads = state.actors.filter(actor => actor.hp > 0 && squad?.some(member => member.id === actor.id));
  const selectedLead = availableLeads.find(actor => actor.id === lead);
  const scene = recoverySceneByLocation[place?.id] ?? recoverySceneByLocation.roof;
  const startled = state.used.includes('reach');
  const act = () => {
    if (!choice || !selectedLead) return;
    setSelected(null);
    onAct(choice.id);
  };
  const options = <CasePanel kind="options" title="Choose a recovery approach">
    <CaseChoices choices={choices.map(row => ({ ...row, art: recoveryArtByChoice[row.id] }))}
      label="Recovery approaches" selected={selected} onSelect={setSelected}/>
    <label className="case-field-label">
      Recovery lead
      <select value={selectedLead?.id ?? ''} onChange={event => setLead(event.target.value)}>
        <option value="">Choose a ninja</option>
        {availableLeads.map(actor => <option key={actor.id} value={actor.id}>
          {actor.name}
        </option>)}
      </select>
    </label>
  </CasePanel>;
  const evidence = <CasePanel kind="evidence" title="Field assessment">
    <div className="observations">
      {state.fish && <CaseObservation icon="icon-fish" type="Midpoint clue" title="Familiar feeding call">
        The shopkeeper lent a little fish. Two taps on the bowl are the signal.
      </CaseObservation>}
      {!state.fish && state.safeRoute && <CaseObservation icon="icon-paw" type="Safe route" title="Quiet approach">
        The squad has a clear path to the hiding place.
      </CaseObservation>}
      <CaseObservation icon="icon-basket" type="Objective" title="Bring her home unharmed">
        Leave the basket open and give the calico space.
      </CaseObservation>
    </div>
    <details className="case-details">
      <summary>Squad &amp; supplies</summary>
      {state.actors.map(actor => <p key={actor.id}>
        <b>{actor.name}</b> · {actor.hp}/{actor.maxHp} HP · {actor.chakra}/{actor.maxChakra} Chakra
      </p>)}
      {Object.entries(state.inventory).filter(([, count]) => count > 0).map(([id, count]) =>
        <p key={id}>{FIELD_ITEM_LIBRARY[id]?.label ?? id} ×{count}</p>)}
      <p>Owner’s basket{state.fish ? ' · borrowed fish' : ''} · mission use only</p>
    </details>
    <div className="case-field-actions">
      <CaseButton kind="secondary" onClick={() => onOpen('journal')}>Mission journal</CaseButton>
      {fieldOptionCount > 0 && <CaseButton kind="secondary" onClick={() => onOpen('jutsu')}>
        Field jutsu · {fieldOptionCount}
      </CaseButton>}
    </div>
  </CasePanel>;
  return <CatFinaleFrame mission={mission.title} destination={mission.destination} view="recovery"
    artwork={scene.art} illustration="calico-normal" illustrationAlt="The ordinary calico watches quietly"
    title={startled ? 'Give Her a Little Space' : 'The Calico Is Located'}
    ribbon={`${mission.rank}-rank · Quiet recovery`}
    description={startled ? 'The calico backed away. Let her settle before trying a quieter approach.' : scene.description}
    site={place?.title} place={place?.id} onPause={onPause} options={options} evidence={evidence}
    status={availableLeads.length === 0 ? 'No conscious student can lead the recovery.'
      : state.damaged ? 'Repair the cracked tiles before leaving.' : state.log.at(-1)?.text}
    error={error} actions={<>
      <CaseButton kind="secondary" onClick={() => onOpen('withdraw')}>Withdraw</CaseButton>
      <CaseButton disabled={!choice || !selectedLead} onClick={act}>Recover the calico</CaseButton>
    </>}>{children}</CatFinaleFrame>;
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
 const fieldDialog=className=>{
  const titles={journal:'Mission Journal',withdraw:'Return without the cat?',jutsu:'Field Jutsu'};
  return <dialog ref={dialog} className={className} aria-label={titles[panel]}>
   <header>
    <h2>{titles[panel]}</h2>
    <button type="button" aria-label="Close" onClick={()=>dialog.current.close()}>×</button>
   </header>
   {panel==='journal'&&(s.log.length
    ? s.log.map((entry,index)=><p key={index}>{entry.text}</p>)
    : <p>The squad has arrived at the market. Choose a search approach.</p>)}
   {panel==='withdraw'&&<>
    <p>The owner will still be waiting. No contract pay is claimed.</p>
    <button type="button" onClick={()=>act('withdraw')}>Return Early</button>
   </>}
   {panel==='jutsu'&&<>
    {jutsu.length>0&&<>
     <label className="dv23-caster">Clone Technique user
      <select value={caster} onChange={event=>setCaster(event.target.value)}>
       <option value="">Choose a ninja</option>
       {casters.map(actor=><option key={actor.id} value={actor.id}>
        {actor.name} · proficiency {actor.proficiency}% · success {actor.chance}%
       </option>)}
      </select>
     </label>
     {jutsu.map(choice=><button type="button" disabled={!caster} key={choice.id} onClick={()=>act(choice.id)}>
      <b>{choice.title}</b><p>{choice.detail}</p>
      <small>The visual decoy redirects onlookers. It cannot carry the cat.</small>
     </button>)}
    </>}
    <CatRouteTechniqueOptions run={run} recovery onChange={next=>{
     dialog.current?.close();
     setError('');
     onChange(next);
    }}/>
   </>}
  </dialog>;
 };
 if(s.routeMap&&s.stage==='recovery')return <CatFinaleRecovery mission={m} state={s} place={hidingPlace}
   choices={main} squad={run.squad} lead={lead} setLead={setLead} onPause={onClose}
   onAct={act} onOpen={open} fieldOptionCount={fieldOptionCount} error={error}>
   {fieldDialog('case-dialog')}
 </CatFinaleRecovery>;
 return <section className="dv18-cat"><header className="dv18-heading"><span className="dv14-rank">{m.rank}</span><div><h1>{m.title}</h1><p>Day {run.day} · {s.routeMap?'Final encounter':s.minutes===0?'Late morning':`${s.minutes} minutes elapsed`}</p></div><button onClick={()=>open('journal')}><Crest/>Mission Journal</button><button onClick={onClose}>Ⅱ &nbsp; Pause</button></header><div className="dv18-layout"><main className="dv18-main"><nav className="dv18-stages" aria-label="Mission progress">{['Briefing','Search','Recovery','Return'].map((name,i)=><span key={name} className={(search?1:2)===i?'current':i<(search?1:2)?'done':''} aria-current={(search?1:2)===i?'step':undefined}>{name}{i===0?' ✓':''}</span>)}</nav><figure className="dv18-scene dv18-frame"><img src={CAT_ART[sceneArt]} alt={sceneAlt}/><figcaption aria-live="polite"><h2>{search?'A lead near the market':s.used.at(-1)==='reach'?'Give her a little space':s.searchPlan?'The calico is located':'The calico above the awnings'}</h2><p>{search?m.variant==='relocation'?'The handler has reported a giant calico near the market. Locate her and clear the area before containment.':'A cat was heard above the awnings. Fresh pawprints lead into a narrow alley.':s.log.at(-1)?.text}</p></figcaption></figure><div className="dv18-choices">{main.map(c=><button className="dv18-choice dv18-frame" key={c.id} onClick={()=>act(c.id)}><img src={CAT_ART[c.id==='reach'&&hidingPlace?hidingPlace.art:c.art]} alt=""/><span><b>{c.title}</b><small>{s.routeMap?c.detail.replace(/ · .*?min/g,''):c.detail}</small></span></button>)}</div>{error&&<p role="alert">{error}</p>}</main><aside className="dv18-sidebar dv18-frame"><h2>Squad<Crest/></h2><small className="dv18-lead-hint">Select a student to lead the approach.</small><div className="dv18-roster">{s.actors.map(a=>{const student=run.squad?.find(x=>x.id===a.id),src=student?getGeninAsset(student):joninPortrait;return <button className={`dv18-actor ${lead===a.id?'lead':''}`} key={a.id} disabled={!student||a.hp<=0} aria-pressed={lead===a.id} aria-label={`${a.name}${student?', select as lead':''}`} onClick={()=>setLead(a.id)}><img src={src} alt=""/><div><b>{a.name}</b>{[['HP',a.hp,a.maxHp],['Chakra',a.chakra,a.maxChakra]].map(([name,value,max])=><div className={`dv18-meter ${name==='Chakra'?'chakra':''}`} key={name}><span>{name}</span><progress aria-label={`${a.name} ${name}`} value={value} max={max}/></div>)}</div><small>{lead===a.id?'Lead':a.hp>0?'Ready':'KO'}</small></button>;})}</div><h2>Supplies<Crest/></h2><div className="dv18-supplies">{Object.entries(s.inventory).filter(([,n])=>n>0).slice(0,2).map(([id,n])=><div key={id}><MissionIcon kind={id.includes('ration')?'coin':'shield'}/><span>{FIELD_ITEM_LIBRARY[id]?.label||id}<b>{n}</b></span></div>)}{!Object.values(s.inventory).some(n=>n>0)&&<span>No packed supplies</span>}</div><small>Owner’s basket{s.fish?' · borrowed fish':''} · mission use only</small><h2>Mission Objective<Crest/></h2><ul><li>{m.objective}</li><li>{s.damaged?'Repair the cracked tiles before leaving.':'Avoid property damage.'}</li></ul>{fieldOptionCount>0&&<button className="dv18-field-jutsu" onClick={()=>open('jutsu')}>Field jutsu · {fieldOptionCount} {fieldOptionCount===1?'option':'options'}</button>}<button className="dv18-withdraw" onClick={()=>open('withdraw')}>Withdraw</button></aside></div>{fieldDialog('dv18-dialog')}</section>;
}

