import React,{useEffect,useId,useRef,useState} from 'react';
import DawnVillageCrest from './DawnVillageCrest.jsx';
import InkRecordCarousel from './InkRecordCarousel.jsx';
import {FieldConditionPortrait,fieldPortraitRoster} from './FieldPortrait.jsx';
import {fieldPackItem} from './cacheEquipment.js';
import {chestItemArt} from './chestItemArt.js';
import {treasureArtSrc} from './TreasureArt.jsx';
import {campaignMedicalReportRows} from './campaignInjuries.js';
import {hospitalPatients} from './hospitalCare.js';
import MissionPayout from './MissionPayout.jsx';
import CampaignMedicalReport from './CampaignMedicalReport.jsx';
import MissionAttributeGains from './MissionAttributeGains.jsx';
import {FiledPackHandoff} from './PackHandoffLedger.jsx';
import {FieldFinds} from './MissionRewards.jsx';
import {missionDebriefFinds,missionDebriefVitals} from './missionDebriefLedger.js';
import './mission-debrief-ledger.css';

function CoinSeal(){
  const shade=useId(),face=useId();
  return <svg className="mdl-coins" viewBox="0 0 224 144" aria-hidden="true">
    <defs>
      <linearGradient id={shade} x2=".82" y2="1"><stop stopColor="#f7d385"/><stop offset=".52" stopColor="#9b6329"/><stop offset="1" stopColor="#3a2412"/></linearGradient>
      <linearGradient id={face} x1=".1" x2=".8" y2="1"><stop stopColor="#ffe5a1"/><stop offset=".29" stopColor="#c49247"/><stop offset=".70" stopColor="#ac7434"/><stop offset="1" stopColor="#e4bc60"/></linearGradient>
    </defs>
    <path d="M25 123c18-5 44-8 72-10l76-7 24 10-15 7 13 4-55 10-84-2Z" fill="#050b0d" opacity=".85"/>
    {[['translate(82 88) rotate(55) scale(.77)',false],['translate(142 73) rotate(18)',true]].map(([transform,front])=><g key={transform} transform={transform}>
      <rect x="-39" y="-55" width="83" height="120" rx="37" fill={'url(#'+shade+')'} stroke="#21170e" strokeWidth="3"/>
      <rect x="-41" y="-60" width="77" height="116" rx="35" fill={'url(#'+face+')'} stroke="#1b130c" strokeWidth="3"/>
      <rect x="-36" y="-55" width="67" height="106" rx="29" fill="none" stroke="#ffde88" strokeWidth="1.5"/>
      <rect x="-31" y="-50" width="57" height="96" rx="26" fill="none" stroke="#5b3c1e" strokeWidth="1.25" strokeDasharray="2 2"/>
      <path d="M-14-14h25v24h-25Z" fill="#131617" stroke="#4e3017" strokeWidth="4"/>
      <path d="M-13 8H9v-20" fill="none" stroke="#e5b767" strokeWidth="2"/>
      <path d="M-14-35h25M-15-27h27M-4-42v21m-10 23v-42M-17 25H13M-11 33H8M-2 17v24m-11-19 22 16m-1-18-20 18" fill="none" stroke="#735029" strokeWidth="2.2" opacity=".85"/>
      {front&&<path d="M-30-39q8-13 24-15m-25 21-2 8m49 62 8-10" stroke="#fff0ae" strokeWidth="2.3" strokeLinecap="round" fill="none"/>}
    </g>)}
  </svg>;
}

function FindCard({card,index,total}){
  const item=card.id&&['gear','supply'].includes(card.kind)?fieldPackItem(card.kind==='gear'?'gear:'+card.id:card.id):null;
  const art=card.kind==='key'?treasureArtSrc(card.id,'key'):item&&chestItemArt(card.id,item.equipment?item.art:null);
  const name=item?.label||card.label||(card.kind==='key'?card.id+' Key':card.id);
  return <article className="mdl-find" role="group" aria-roledescription="slide" aria-label={name+', '+(index+1)+' of '+total}>
    <div className="mdl-find-art">{art?<img src={art} alt="" draggable={false}/>:<span aria-hidden="true">{card.kind==='insight'?'✧':card.kind==='scroll'?'▤':'◇'}</span>}</div>
    <h3>{name}{card.count!==undefined&&' ×'+card.count}</h3>
    <p className="mdl-paper mdl-find-detail">{card.detail}</p>
  </article>;
}

const ryo=n=>Number(n||0).toLocaleString()+' ryō';
const longName=person=>person?.name||'Squad member';
const short=name=>name.trim().split(/\s+/)[0];
const statusTone=outcome=>outcome==='Success'?'success':['Partial success','Humanitarian aid','Justified Withdrawal'].includes(outcome)?'partial':'return';

export default function MissionDebriefLedger({run,report,onFile,onBoard,onVillage,onClose,onBingo,onRewards,error}) {
  const heading=useRef(null),dialog=useRef(null),dialogTitle=useId();
  const [person,setPerson]=useState(null);
  const people=fieldPortraitRoster(run,report.actors||[]);
  const cards=missionDebriefFinds(report);
  const medical=report.medicalRecords||campaignMedicalReportRows(report);
  const patients=hospitalPatients(run);
  const getBadge=actor=>patients.some(p=>p.id===actor.id&&p.stay)?'Hospitalized':
    actor.hp===0?'Knocked out':medical.some(r=>r.actorId===actor.id&&r.injury)?'Battle wound':null;
  const [panel,setPanel]=useState('');
  useEffect(()=>{heading.current?.focus({preventScroll:true});},[report.finalized]);
  useEffect(()=>{if(panel&&!dialog.current?.open)dialog.current?.showModal();},[panel]);
  const show=(section,actor)=>{setPerson(actor||null);setPanel(section);};
  const close=()=>dialog.current?.close();
  const {gross,squad,dawn}=report.reward||{};
  const squadTotal=Number(squad||0)+Number(report.foundRyo||0);
  const stage=report.routeMap?.visited?.length;
  const title=report.title||'Mission report';
  const elder=person?.id==='player-jonin'?run.jonin:run.squad?.find(s=>s.id===person?.id);
  const fatigue=person?.fatigue??elder?.development?.fatigue??elder?.fatigue;
  return <section className="mdl" aria-label="Mission Ledger">
    <header className="mdl-hero">
      <div className="mdl-mast">
        <div className="mdl-brand"><DawnVillageCrest width="57" height="43"/><strong>Dawn Village</strong></div>
        <nav className="mdl-tools" aria-label="Mission tools">
          {onRewards&&<button type="button" onClick={onRewards}>Quests &amp; Rewards</button>}
          {onBingo&&<button type="button" onClick={onBingo}>Bingo Book</button>}
          {onClose&&<button type="button" onClick={onClose}>Back to Hub</button>}
        </nav>
      </div>
      <h1 ref={heading} tabIndex={-1}>Mission Debrief</h1>
      <p className="mdl-day mdl-paper">Day {run.day}</p>
      <div className="mdl-reportline">
        <h2 className="mdl-paper">{title}</h2>
        <div className="mdl-stage"><strong>Stage {stage} of 12</strong>
          <small>{report.actualRank!==report.postedRank?report.postedRank+' → '+report.actualRank:report.postedRank} rank</small></div>
        <strong className="mdl-stamp" data-tone={statusTone(report.outcome)}>{report.outcome}</strong>
      </div>
    </header>
    <div className="mdl-panels">
      <section className="mdl-frame mdl-pay" aria-label="Contract pay">
        <h2 className="mdl-paper">Contract Pay</h2>
        <CoinSeal/>
        <div className="mdl-rule" aria-hidden="true">◆</div>
        <strong className="mdl-wallet">{ryo(squadTotal)}</strong>
        <p>{report.finalized?'Credited to squad wallet':'To squad wallet on filing'}</p>
        {!!gross&&<p className="mdl-split">{ryo(gross)} gross · {ryo(dawn)} to Dawn</p>}
      </section>
      <section className="mdl-frame mdl-loot" aria-label="Field finds">
        <h2 className="mdl-paper">Field Finds</h2>
        {cards.length?<InkRecordCarousel label="Field finds" positionLabel="Find">
          {cards.map((card,i)=><FindCard key={card.key} card={card} index={i} total={cards.length}/>)}
        </InkRecordCarousel>:<div className="mdl-empty"><span aria-hidden="true">◇</span><p>No field finds to file.</p></div>}
      </section>
      <section className="mdl-frame mdl-crew" aria-label="Squad condition">
        <h2 className="mdl-paper">Squad Condition</h2>
        <div className="mdl-roster" data-count={people.length}>
          {people.map(actor=>{
            const {hp,maxHp,ratio,tone}=missionDebriefVitals(actor);
            const name=longName(actor),badge=getBadge(actor);
            return <button type="button" key={actor.id} className="mdl-person" onClick={()=>show('condition',actor)}
              data-tone={tone} aria-label={name+' condition'+(ratio===null?'':', '+hp+' of '+maxHp+' HP')+(badge?', '+badge:'')} aria-haspopup="dialog">
              <span className="mdl-portrait"><FieldConditionPortrait run={run} person={actor}/></span>
              <strong className="mdl-paper">{short(name)}</strong>
              {ratio!==null&&<span className="mdl-vitals"><span aria-hidden="true" className="mdl-hp"><i style={{width:(100*ratio)+'%'}}/></span><small>HP {hp}/{maxHp}</small></span>}
              {badge&&<span className="mdl-badge">{badge}</span>}
            </button>;
          })}
          {!people.length&&<p className="mdl-empty">No squad condition was recorded.</p>}
        </div>
      </section>
    </div>
    <footer className="mdl-footer">
      <span className="mdl-filing" aria-live="polite">{report.finalized?'Report filed':'Ready to file'}</span>
      {error&&<p role="alert">{error}</p>}
      <button type="button" className="mdl-action" onClick={()=>show('journal')} aria-haspopup="dialog">Mission Journal</button>
      {report.finalized?<><button type="button" className="mdl-action" onClick={onBoard}>Mission Board</button>
        <button type="button" className="mdl-action mdl-primary" onClick={onVillage}>Return to Village</button></>:
        <button type="button" className="mdl-action mdl-primary" onClick={onFile}>File Mission Report</button>}
    </footer>
    <dialog ref={dialog} className="mdl-dialog" aria-labelledby={dialogTitle} onClose={()=>{setPanel('');setPerson(null);}}>
      <header><h2 id={dialogTitle}>{panel==='condition'&&person?longName(person)+' · Squad Condition':'Mission Journal'}</h2>
        <button type="button" autoFocus onClick={close} aria-label="Close details">Close</button></header>
      {panel==='condition'&&person?<div className="mdl-details-body">
        {missionDebriefVitals(person).ratio!==null&&<p><b>HP</b> {person.hp} / {person.maxHp}</p>}
        {Number.isFinite(person.chakra)&&Number.isFinite(person.maxChakra)&&<p><b>Chakra</b> {person.chakra} / {person.maxChakra}</p>}
        {Number.isFinite(fatigue)&&<p><b>Fatigue</b> {fatigue} / 100</p>}
        {getBadge(person)&&<p><strong>{getBadge(person)}</strong></p>}
        <CampaignMedicalReport report={{...report,medicalRecords:medical.filter(row=>row.actorId===person.id)}}/>
      </div>:<div className="mdl-details-body">
        <MissionPayout report={report}/>
        {report.engine==='herb-v28'&&<p>Dawn’s leaves {report.leaves} / 4 · Nao’s leaves {report.naoLeaves} / 4 · Herb patch {report.rootsIntact?'intact':'lost'}</p>}
        {!!report.repair&&<p>Cracked roof tiles repaired · {report.repair} minutes included.</p>}
        {report.contaminationLead&&<p><b>{report.contaminationLead.title}</b> · {report.contaminationLead.note}</p>}
        <FiledPackHandoff report={report}/>
        <FieldFinds state={report}/>
        <CampaignMedicalReport report={report}/>
        <MissionAttributeGains report={report}/>
        {Object.entries(report.gains||{}).filter(([,gains])=>Object.values(gains||{}).some(n=>n>0)).map(([id,gains])=>
          <p key={id}><b>{people.find(p=>p.id===id)?.name||id}</b> · {Object.entries(gains).filter(([,n])=>n>0).map(([skill,n])=>skill+' +'+n).join(' · ')}</p>)}
        {(report.log||[]).length>0&&<ol>{report.log.map((entry,i)=><li key={i}>{typeof entry==='string'?entry:entry.text}</li>)}</ol>}
      </div>}
    </dialog>
  </section>;
}
