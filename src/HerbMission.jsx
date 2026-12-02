import MissionAttributeGains from './MissionAttributeGains.jsx';
import CampaignMedicalReport from './CampaignMedicalReport.jsx';
import MissionPayout from './MissionPayout.jsx';
import ChakraReserveField from './ChakraReserveField.jsx';
import MissionRoute from './MissionRoute.jsx';
import HerbRouteTechniques from './HerbRouteTechniques.jsx';
import SilverleafHarvest from './SilverleafHarvest.jsx';
import SilverleafHarvestReport from './SilverleafHarvestReport.jsx';
import React,{useState,useEffect,useRef} from 'react';
import {HERB_ART,herbChoices,herbKey,actHerb,herbReport,fileHerb} from './herbMission.js';
import {HERB_WARNINGS} from './herbThreat.js';
import {FieldFinds} from './MissionRewards.jsx';
import { FiledPackHandoff } from './PackHandoffLedger.jsx';
import {MissionIcon} from './missionPresentation.jsx';
import './herb-mission.css';
const titles={travel:'A harvest for the clinic',survey:'Silver veins beneath the leaves',claimant:'Someone reached the patch first',dilemma:'Talk with Nao',commit:'Before you draw a weapon',harvest:'Leave enough for the roots',combat:'The contested silverleaf'};
const harvestNode = '12:0';
const harvestStages = ['harvest', 'claimant', 'dilemma', 'commit', 'combat'];

export function HerbReport({run,onChange,onClose,onOpenBingoBook}) {
 const r = herbReport(run);
 const [error,setError] = useState('');
 const file = () => {
  const result = fileHerb(run);
  if (!result.ok) { setError(result.reason); return; }
  setError('');
  onChange(result.run);
 };
 const acknowledge = () => onChange({...run,lastMissionReport:{...r,acknowledged:true}});
 const returnToVillage = () => { acknowledge(); onClose(); };
 if (r.routeMap?.visited.includes(harvestNode)) {
  return <SilverleafHarvestReport run={run} report={r} onFile={file} onMissionBoard={acknowledge}
    onReturn={returnToVillage} onClose={onClose} onOpenBingoBook={onOpenBingoBook} error={error}/>;
 }
 return <section className="dv28-herb"><header><div><small>POSTED D · ACTUAL {r.actualRank} · {r.outcome}</small><h1>Back at the clinic</h1></div><span>{r.routeMap?`${r.routeMap.visited.length} / 12 stages`:`${r.minutes} minutes · 1 day`}</span></header><div className="dv28-report-hero" style={{backgroundImage:`linear-gradient(90deg,#102638dd,#10263844),url(${HERB_ART.clearing})`}}><h2>{r.leaves===4?'A full harvest for Dawn':r.leaves===2?'Enough to start, not enough to finish':r.humanitarian?'Nao carries the full dose home':'The clinic is still waiting'}</h2><p>{r.log.at(-1)}</p></div><div className="dv28-totals"><span><b>{r.leaves} / 4</b>Dawn’s leaves</span><span><b>{r.naoLeaves} / 4</b>Nao’s leaves</span><span><b>{r.rootsIntact?'Intact':'Lost'}</b>Herb patch</span></div><MissionPayout report={r}/>{r.humanitarian&&<p className="dv28-notice">Dawn needs a replacement harvest. Your relief reward is included; the clinic’s contract remains incomplete.</p>}{r.won&&<p className="dv28-notice">Nao’s brother still needs medical relief. His need is recorded; winning the fight did not cure him.</p>}<CampaignMedicalReport report={r}/><MissionAttributeGains report={r}/><FiledPackHandoff report={r}/><FieldFinds state={r}/><details><summary>Mission journal</summary>{r.log.map((text,i)=><p key={i}>{text}</p>)}</details>{error&&<p role="alert">{error}</p>}<footer>{r.finalized?<><button onClick={acknowledge}>Mission Board</button><button onClick={returnToVillage}>Return to Village</button></>:<button className="dv14-primary" onClick={file}>File Mission Report</button>}</footer></section>;}
function LegacyHerbMission({run,onChange,onClose,onOpenCombat,onOpenBingoBook}){const s=run.missions.activeMission.herb,[lead,setLead]=useState(''),[error,setError]=useState(''),heading=useRef();useEffect(()=>{heading.current?.closest('.dv14-content')?.scrollTo({top:0});heading.current?.focus({preventScroll:true});},[s.stage]);if(s.stage==='return')return <HerbReport run={run} onChange={onChange} onClose={onClose} onOpenBingoBook={onOpenBingoBook}/>;const claimant=['claimant','dilemma','commit'].includes(s.stage);const act=id=>{const out=actHerb(run,id,lead,herbKey(s));if(!out.ok){setError(out.reason);return;}setError('');onChange(out.run);if(id==='engage')onOpenCombat?.(out.run);};
 if(s.routeMap?.active===harvestNode&&harvestStages.includes(s.stage)){
  return <SilverleafHarvest run={run} onAction={act} onResumeCombat={()=>onOpenCombat?.(run)}
    onClose={onClose} onOpenBingoBook={onOpenBingoBook} error={error}
    fieldTechniques={<HerbRouteTechniques run={run} onChange={onChange}/>}/>;
 }
 return <section className="dv28-herb"><header><div><small>D-RANK ASSIGNMENT · MEDICINAL HERB GATHERING</small><h1 ref={heading} tabIndex={-1}>{titles[s.stage]}</h1></div></header><div className="dv28-stage"><figure className="dv28-scene"><img src={HERB_ART.clearing} alt="Silverleaf growing beside a sheltered stream"/>{claimant&&<img className="dv28-nao" src={HERB_ART.nao} alt="Nao, a worried wandering medic, blocking the herb patch"/>}<figcaption>{claimant?<><b>Nao</b><p>{s.stage==='claimant'?'“Please stop there. I need those leaves.”':'“My brother’s waiting for me. I can’t just leave him without medicine.”'}</p></>:<><b>Silverleaf stream</b><p>{s.stage==='travel'?'The clinic supplied a chart and wrapping cloth. The marked path leads to the sheltered bank.':s.identified?'Silverleaf identified · four mature leaves available.':'Compare the plant with the clinic’s chart before collecting it.'}</p></>}</figcaption></figure><aside><h2><MissionIcon kind="book"/>{claimant?"The decision":"Field notes"}</h2>{!claimant&&<ul><li>{s.routeMap?'Final encounter · Stage 12':`${s.minutes} minutes elapsed`}</li><li>{s.identified?'Plant verified':'Plant unverified'}</li><li>{s.nodeKnown?'Reusable patch mapped':'Patch not yet mapped'}</li><li>{s.cover?'Covered approach found':'No tactical cover prepared'}</li></ul>}{s.threatRevealed&&<div className="dv28-threat" role="status"><b>{s.rank}-RANK THREAT</b><p>{HERB_WARNINGS[s.rank]}</p><small>No combat begins unless you confirm. You can leave safely before attacking.</small></div>}{s.stage==='dilemma'&&<div className="dv28-doses"><p>Dawn’s fever ward and Nao’s poisoned brother each need <b>four leaves</b>. Sharing starts care for both, but completes neither course.</p></div>}</aside></div>{['travel','survey'].includes(s.stage)&&<label className="dv28-investigator">Ninja leading the fieldwork<select value={lead} onChange={e=>setLead(e.target.value)}><option value="">Choose a ninja</option>{s.actors.filter(a=>a.hp>0).map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select></label>}<HerbRouteTechniques run={run} onChange={onChange}/><div className="dv28-choices">{herbChoices(run).map(c=><button key={c.id} className={c.id==='engage'?'dv28-danger':''} onClick={()=>act(c.id)}><b>{c.title}</b><span>{c.detail}</span></button>)}{s.stage==='combat'&&<button onClick={()=>onOpenCombat?.(run)}>Resume encounter</button>}</div>{error&&<p role="alert">{error}</p>}{s.log.length>0&&!claimant&&<p className="dv28-feedback" role="status">{s.log.at(-1)}</p>}<FieldFinds state={s}/><details><summary>Mission journal · {s.log.length} entries</summary>{s.log.map((text,i)=><p key={i}>{text}</p>)}</details></section>;}

export default function HerbMission(props){return <><ChakraReserveField {...props}/>{props.run.missions.activeMission.herb.stage==='route'?<MissionRoute {...props} missionOptions={<HerbRouteTechniques {...props} route/>}/>:<LegacyHerbMission {...props}/>}</>;}

