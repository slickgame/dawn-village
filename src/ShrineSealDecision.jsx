import React,{useId} from 'react';
import DawnVillageCrest from './DawnVillageCrest.jsx';
import {treasureArtSrc} from './TreasureArt.jsx';
import './wayside-chest-decision.css';

const ROOT='/images/wayside-cache/shrine-seal';
const RING=ROOT+'/gold-brush-seal.webp';
const TRIM={
  title:{
    viewBox:'0 0 520 105',
    edge:'M35 4H485l7 14 13 7 11 11v33l-11 11-13 7-7 14H35l-7-14-13-7L4 69V36l11-11 13-7Z',
    inset:'M38 9H482l7 13 13 7 9 9v29l-9 9-13 7-7 13H38l-7-13-13-7-9-9V38l9-9 13-7Z',
    shine:'M40 7h106m225 0h109M43 98h104m229 0h104',
  },
  dock:{
    viewBox:'0 0 920 129',
    edge:'M27 4H894l22 22v77l-22 22H27L4 103V26Z',
    inset:'M31 10H890l20 20v69l-20 20H31l-20-20V30Z',
    shine:'M32 6h179m501 0h177M37 123h102m634 0h113',
  },
};

export function ShrineSealFrame({kind}) {
  const light=useId(), {viewBox,edge,inset,shine}=TRIM[kind];
  return <svg className="ss-frame" viewBox={viewBox} preserveAspectRatio="none" focusable="false" aria-hidden="true">
    <defs><linearGradient id={light} x2=".79" y2="1">
      <stop stopColor="#ffdb8d"/><stop offset=".27" stopColor="#947343"/>
      <stop offset=".57" stopColor="#f6d492"/><stop offset="1" stopColor="#8c5f30"/>
    </linearGradient></defs>
    <path d={edge} fill="none" stroke="#070d12" strokeWidth="7" vectorEffect="non-scaling-stroke"/>
    <path d={edge} fill="none" stroke={'url(#'+light+')'} strokeWidth="2.5" vectorEffect="non-scaling-stroke"/>
    <path d={inset} fill="none" stroke="#a9824c" strokeWidth=".75" vectorEffect="non-scaling-stroke"/>
    <path d={shine} fill="none" stroke="#ffde99" strokeOpacity=".78" strokeWidth=".7" vectorEffect="non-scaling-stroke"/>
  </svg>;
}

export function shrineChestSrc(tier,open=false) {
  if(tier==='Gold')return ROOT+'/'+(open?'open':'closed')+'-gold.webp';
  return open?`/images/wayside-cache/${tier.toLowerCase()}-open.webp`:treasureArtSrc(tier,'chest');
}

function ChestImage({tier,open=false,className,decorative=false}) {
  const fallback=open?`/images/wayside-cache/${tier.toLowerCase()}-open.webp`:treasureArtSrc(tier,'chest');
  return <img className={className} src={shrineChestSrc(tier,open)} alt={decorative?'':`${open?'Open':'Closed'} ${tier} Chest`}
    draggable={false} onError={event=>{
      if(fallback&&!event.currentTarget.src.endsWith(fallback))event.currentTarget.src=fallback;
    }}/>;
}

export function ShrineSealBrand() {
  return <div className="ss-brand"><DawnVillageCrest width="57" height="43"/><strong>Dawn Village</strong></div>;
}

export function ShrineSealTitle({heading,status,titleId,accessibleTitle}) {
  return <header className="ss-heading">
    <div className="ss-title">
      <ShrineSealFrame kind="title"/>
      <h1 id={titleId} aria-label={accessibleTitle}>{heading}</h1>
    </div>
    <p className="ss-locked" aria-hidden={accessibleTitle?true:undefined}>{status}</p>
  </header>;
}

export function ShrineSealArt({tier,opening=false,children}) {
  return <figure className="ss-art" aria-hidden={opening?true:undefined}>
    <img className="ss-ring-art" src={RING} alt="" draggable={false}/>
    <ChestImage tier={tier} className="ss-chest-art" decorative={opening}/>
    {opening&&<ChestImage tier={tier} open className="ss-open-chest-art" decorative/>}
    {children}
  </figure>;
}

export function ShrineSealMedallion({tier,ringTier=tier}) {
  return <div className="cpb-medallion ss-medallion" data-tier={ringTier.toLowerCase()}>
    <img src={RING} className="ss-medallion-ring" alt="" draggable={false}/>
    <ChestImage tier={tier} open className="ss-medallion-chest"/>
  </div>;
}

export default function ShrineSealDecision({tier,heading,keys,detail,routeText,inscription,title,studySummary,ring,
  onPause,onBingo,onWithdraw,error,onActionClick,actions,children}) {
  const canOpen=keys>0;
  return <section className="wayside-shell shrine-seal chest-decision" data-phase="setup" data-kind="chest"
    data-tier={tier.toLowerCase()} aria-label="Wayside Chest">
    <header className="ss-mast">
      <ShrineSealBrand/>
      <details className="ss-mission">
        <summary aria-label="Shrine Seal, mission controls"><span>Shrine Seal</span><i aria-hidden="true"/></summary>
        <div className="ss-mission-body">
          <p className="ss-mission-title">{title}</p>
          <p><em>{inscription}</em></p><p>{routeText}</p><p>{detail}</p>
          {(onPause||onBingo||onWithdraw)&&<nav aria-label="Mission controls">
            {onPause&&<button type="button" onClick={onPause}>Pause mission</button>}
            {onBingo&&<button type="button" onClick={onBingo}>Bingo Book</button>}
            {onWithdraw&&<button type="button" onClick={onWithdraw}>Withdraw squad</button>}
          </nav>}
          {studySummary&&<p className="ss-study"><b>Isolated loot playtest.</b> {studySummary}. Gear replaces one supply slot. Campaign saves are untouched.</p>}
        </div>
      </details>
    </header>
    <ShrineSealTitle heading={heading} status="Locked chest"/>
    <ShrineSealArt tier={tier}/>
    <aside className="ss-panel ss-keys" aria-label="Key inventory">
      <h2>Shared key ring</h2>
      {ring}
      {!canOpen&&<p className="ss-missing">Matching {tier} Key missing</p>}
    </aside>
    <section className="ss-panel ss-openers" aria-label="Opener roster">{children}</section>
    <footer className="ss-footer">
      {error&&<p className="ss-error" role="alert">{error}</p>}
      <div className="ss-actions" onClickCapture={onActionClick}>{actions}</div>
    </footer>
  </section>;
}
