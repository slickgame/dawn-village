import React,{useEffect,useId,useRef} from 'react';
import DawnVillageCrest from './DawnVillageCrest.jsx';
import InkRecordCarousel from './InkRecordCarousel.jsx';
import {currentCampaignDay} from './campaignCalendar.js';
import {FieldConditionPortrait,fieldPortraitRoster} from './FieldPortrait.jsx';
import {cacheGearId,fieldPackItem} from './cacheEquipment.js';
import {chestItemArt} from './chestItemArt.js';
import {chestFieldRecordModel} from './chestFieldRecord.js';
import {shrineChestSrc} from './ShrineSealDecision.jsx';
import {treasureArtSrc} from './TreasureArt.jsx';
import {KeyRing} from './WaysideCache.jsx';
import './ink-chronicle-record.css';

const label=id=>fieldPackItem(id)?.label||id;
const first=name=>name?.split(' ')[0]||'';
const positive=items=>Object.entries(items||{}).filter(([,n])=>n>0);
const noun=n=>n===1?'item':'items';

function ResultItems({items}) {
  const list=positive(items);
  return <ul className="ink-result-items" data-single={list.length===1} tabIndex={list.length>2?0:undefined}>{list.map(([id,n])=>{
    const item=fieldPackItem(id), src=chestItemArt(id,item?.equipment?item.art:null);
    return <li key={id}>
      {src&&<img src={src} alt="" draggable={false}/>}
      <span>{label(id)} <b>×{n}</b></span>
    </li>;
  })}</ul>;
}

function SceneCut() {
  return <svg className="ink-scene-cut" viewBox="0 0 1400 76" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 72 566 57 583 38 1400 4V76H0Z" fill="#101c27"/>
    <path d="M0 72 566 57 583 38 1400 4" className="ink-tier-cut-line" fill="none" stroke="#f8dfaa" strokeWidth="4"/>
  </svg>;
}

function BrushUnderline() {
  return <svg className="ink-hero-underline" viewBox="0 0 624 72" preserveAspectRatio="none" aria-hidden="true">
    <path fill="#ce442f" d="M16 55 43 41 28 43C105 18 237 1 406 6c79 2 143 7 206 14-52-3-134-5-186-3-103 0-202 13-299 28l-33 10 19-11-75 24 10-10-43 11Z"/>
    <path fill="#ad3326" d="M71 52C201 24 391 15 600 20l-33 3c-180-1-358 13-505 34Z"/>
    <path d="M109 45C223 19 425 12 587 17M15 66l33-12m-16 5 46-15" fill="none" stroke="#ee6947" strokeWidth="2.3" strokeLinecap="round"/>
  </svg>;
}

function ContinueFrame() {
  const metal=useId();
  return <svg className="ink-continue-frame" viewBox="0 0 632 100" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id={metal} x1="0" x2="1" y1="0" y2="1">
      <stop style={{stopColor:'var(--ink-button-start,#c99140)'}}/>
      <stop offset=".38" style={{stopColor:'var(--ink-button-peak,#ffe0a0)'}}/>
      <stop offset=".84" style={{stopColor:'var(--ink-button-mid,#eab360)'}}/>
      <stop offset="1" style={{stopColor:'var(--ink-button-end,#a86a2f)'}}/>
    </linearGradient></defs>
    <path d="M65 4H607L628 23L603 96H4Z" fill={'url(#'+metal+')'} className="ink-continue-edge" stroke="#75481f" strokeWidth="3"/>
    <path d="M70 10H604L621 25L598 90H14Z" fill="none" className="ink-continue-etch" stroke="#8a562a" strokeWidth="1.6"/>
    <path d="M74 15h106m394 0h27l7 6M24 86h132m440-2h-72" fill="none" className="ink-continue-glint" stroke="#fff0b5" strokeOpacity=".72" strokeWidth="1.4"/>
  </svg>;
}

export default function InkChronicleFieldRecord({run,node,outcome,drop,finder,balance,onContinue,onPause,onBingo,onWithdraw,tier='Gold'}) {
  const heading=useRef(null), details=useRef(null), detailsButton=useRef(null), grit=useId(), detailsTitle=useId();
  useEffect(()=>{heading.current?.focus({preventScroll:true});},[]);
  const roster=fieldPortraitRoster(run);
  const {cards,packed,leftCount,dropped,discarded,handoffs}=chestFieldRecordModel(drop,outcome);
  const withSeal=tier==='Bronze'||tier==='Silver';
  const hasGear=positive(drop?.equipment).length>0;
  const changes=Object.keys({...drop?.items,...discarded}).filter(id=>!cacheGearId(id) &&
    (outcome.inventoryBefore?.[id]||0)!==(outcome.inventoryAfter?.[id]||0));
  return <section className="wayside-shell ink-field-record" data-tier={tier.toLowerCase()}
    data-seal={withSeal?true:undefined} aria-label="Ink Chronicle Field Record">
    <header className="ink-scene">
      <div className="ink-scene-paint" aria-hidden="true"/>
      <div className="ink-scene-wash" aria-hidden="true"/>
      <div className="ink-brand"><DawnVillageCrest width="60" height="46"/><strong>Dawn Village</strong></div>
      <nav className="ink-mission-tools" aria-label="Mission controls">
        {onPause&&<button type="button" onClick={onPause}>Pause mission</button>}
        {onBingo&&<button type="button" onClick={onBingo}>Bingo Book</button>}
        {onWithdraw&&<button type="button" onClick={onWithdraw}>Withdraw squad</button>}
      </nav>
      <svg width="0" height="0" aria-hidden="true" className="ink-title-filter">
        <defs><filter id={grit} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency=".065 .18" numOctaves="2" seed="11" result="grain"/>
          <feDisplacementMap in="SourceGraphic" in2="grain" scale="4.2" xChannelSelector="R" yChannelSelector="G"/>
        </filter></defs>
      </svg>
      <h1 ref={heading} tabIndex={-1} aria-label="Field Record" style={{filter:'url(#'+grit+')'}}>
        <span aria-hidden="true">Field</span><span aria-hidden="true">Record</span>
      </h1>
      <BrushUnderline/>
      {withSeal?<div className="ink-tier-medallion">
        <img className="ink-tier-ring" src="/images/wayside-cache/shrine-seal/gold-brush-seal.webp" alt="" draggable={false}/>
        <img className="ink-tier-chest" src={shrineChestSrc(tier,true)} alt={`Open ${tier} Chest`} draggable={false}/>
      </div>:<img className="ink-hero-chest" src="/images/wayside-cache/gold-open.webp" alt="Open Gold Chest" draggable={false}/>}
      <div className="ink-key-stamp">
        <img src={treasureArtSrc(tier,'key')} alt="" draggable={false}/>
        <strong>{tier} Key Spent</strong>
      </div>
      <SceneCut/>
    </header>

    <div className="ink-results">
      <div className="ink-tally">
        <p className="ink-route-name">{run.missions.activeMission?.title||'Field mission'} · Day {currentCampaignDay(run)} · Stage {node?.stage??'—'}</p>
        <p>{packed} packed <span aria-hidden="true">◆</span> {leftCount} left in chest{dropped>0&&<> <span aria-hidden="true">◆</span> {dropped} left from packs</>}</p>
      </div>
      <InkRecordCarousel>
        {cards.map(({id,kind,name,actorId,items},index)=>{
          const person=actorId&&roster.find(p=>p.id===actorId);
          return <article className="ink-result-card" key={id} data-kind={kind}
          role="group" aria-roledescription="result card" aria-label={name+', '+(index+1)+' of '+cards.length}>
          {person&&<div className="ink-carrier-portrait"><FieldConditionPortrait run={run} person={person}/></div>}
          <div className="ink-card-content" data-portrait={!!person}>
            <h2>{name}</h2>
            {positive(items).length>0?<ResultItems items={items}/>:<p>{outcome.text||'The squad moves on.'}</p>}
          </div>
        </article>;})}
      </InkRecordCarousel>
    </div>

    <footer className="ink-footer">
      <div className="ink-notes">
        {handoffs.length>0?<div className="ink-handoff"><b>Pack Handoff</b>
          <p>{label(handoffs[0].token)} · {first(handoffs[0].from)} to {first(handoffs[0].to)}
            {handoffs.length>1&&<small> +{handoffs.length-1} more</small>}</p>
        </div>:<p className="ink-outcome-note">{packed?packed+' '+noun(packed)+' secured.':leftCount?'No loot packed.':outcome.text||'No loot packed.'}</p>}
        <button type="button" className="ink-details-toggle" ref={detailsButton} aria-haspopup="dialog"
          onClick={()=>{if(details.current&&!details.current.open)details.current.showModal();}}>
          <span aria-hidden="true">◆</span> Record details
        </button>
      </div>
      <button type="button" className="ink-continue" onClick={event=>{if(event.detail<=1)onContinue();}}>
        <ContinueFrame/> Continue Mission <span aria-hidden="true">→</span>
      </button>
    </footer>
    <dialog ref={details} className="ink-details" aria-labelledby={detailsTitle} onClose={()=>detailsButton.current?.focus({preventScroll:true})}>
      <header><h2 id={detailsTitle}>Record details</h2>
        <button type="button" aria-label="Close record details" onClick={()=>details.current?.close()}><span aria-hidden="true">×</span></button>
      </header>
      <div className="ink-details-body">
        {balance&&<p><b>{balance}</b></p>}
        {finder&&<p>Opened by <b>{finder.name}</b>.</p>}
        {changes.length>0&&<p><b>Shared supplies</b> · {changes.map(id=>label(id)+' '+(outcome.inventoryBefore?.[id]||0)+' → '+(outcome.inventoryAfter?.[id]||0)).join(' · ')}</p>}
        {hasGear&&<p>Equipment goes to the Dawn Armory when the report is filed.</p>}
        {handoffs.length>0&&<div><strong>Pack Handoffs</strong><ul>{handoffs.map(({token,from,to},i)=><li key={token+':'+i}>{label(token)} · {from} to {to}</li>)}</ul></div>}
        <KeyRing run={run} tier={tier}/>
      </div>
    </dialog>
  </section>;
}
