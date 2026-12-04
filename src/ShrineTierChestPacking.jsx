import React,{useEffect,useId,useRef} from 'react';
import {fieldPackItem} from './cacheEquipment.js';
import {chestItemArt} from './chestItemArt.js';
import {carrierLimit} from './carriedSupplies.js';
import {treasureArtSrc} from './TreasureArt.jsx';
import {ShrineSealBrand,ShrineSealFrame,ShrineSealMedallion} from './ShrineSealDecision.jsx';
import {KeyRing,WaysideRoster} from './WaysideCache.jsx';
import {shrinePackProjection} from './shrinePackingView.js';
import './shrine-tier-packing.css';

const label=id=>fieldPackItem(id)?.label||id;
const plural=(n,one,many=one+'s')=>n===1?one:many;
const quantities=items=>Object.entries(items).filter(([,amount])=>amount>0);

function ItemIcon({id}) {
  const item=fieldPackItem(id),art=chestItemArt(id,item?.equipment?item.art:null);
  return art?<img src={art} alt="" draggable={false}/>:<span aria-hidden="true">◇</span>;
}

function RevealedContents({items,needed,armory,includesGear,titleId}) {
  return <section className="stp-panel stp-loot" aria-labelledby={titleId}>
    <h2 id={titleId}>Revealed contents</h2>
    <p className="stp-panel-caption">{needed} {plural(needed,'pack slot')}</p>
    <ul className="stp-list stp-loot-list">
      {quantities(items).map(([id,n])=>{
        const item=fieldPackItem(id);
        return <li key={id} data-gear={!!item?.equipment}>
          <div className="stp-loot-art"><ItemIcon id={id}/><b aria-hidden="true">×{n}</b></div>
          <div className="stp-loot-copy">
            <strong>{label(id)} <span className="stp-sr">×{n}</span></strong>
            <p>{item?.equipment?'Armory gear':'Field supply'}</p>
            {item?.equipment&&<p>Armory copies owned · {armory[item.id]??0}</p>}
            {item?.fieldPassive?.description&&<p className="stp-passive">{item.fieldPassive.description}</p>}
          </div>
        </li>;
      })}
    </ul>
    {includesGear&&<p className="stp-footnote">Gear goes to the Dawn Armory when you file the report.</p>}
  </section>;
}

function SelectedPack({actor,pack,room,needed,freed,discard,sealed,onDiscard,titleId}) {
  if(!actor)return <section className="stp-panel stp-stock" aria-labelledby={titleId}>
    <h2 id={titleId}>Selected pack</h2><p className="stp-panel-caption">Choose a conscious squadmate to carry the bundle.</p>
  </section>;
  const limit=carrierLimit(actor.id);
  const {occupied,projected,shortfall,slots}=shrinePackProjection({limit,room,leaving:freed,needed});
  const current=quantities(pack), marked=quantities(discard).map(([id,n])=>label(id)+' ×'+n).join(', ');
  return <section className="stp-panel stp-stock" aria-labelledby={titleId}>
    <h2 id={titleId}>{actor.name.split(' ')[0]}’s pack</h2>
    <div className="stp-capacity" aria-live="polite" aria-atomic="true" data-over={!!shortfall}>
      <div className="stp-capacity-caption"><p>{occupied} / {limit} occupied</p><strong>{projected} / {limit} after packing</strong></div>
      <div className="stp-slots" aria-hidden="true">{slots.map((value,i)=><i key={i} data-slot={value}/>)}</div>
      <p className="stp-capacity-key" aria-hidden="true"><span>Kept</span><span data-legend="incoming">Incoming</span><span data-legend="empty">Free</span></p>
      <p className="stp-capacity-message">{shortfall?`Make room for ${shortfall} more ${plural(shortfall,'slot')}, or choose another carrier.`
        : `Room for the whole bundle.`}</p>
    </div>
    {!current.length?<p className="stp-footnote">This pack is empty.</p>:<>
      <div className="stp-inventory-heading"><strong>Carried supplies</strong><span>Leave</span></div>
      <ul className="stp-list stp-stock-list" aria-label="Pack items available to leave">
        {current.map(([id,n])=><li key={id} data-marked={!!discard[id]}>
          <div className="stp-mini-art"><ItemIcon id={id}/></div>
          <strong>{label(id)} <span>×{n}</span></strong>
          <input type="number" aria-label={`Number of ${label(id)} to leave`} min="0" max={n} step="1"
            value={discard[id]||0} onChange={event=>onDiscard(id,n,event.target.value)}/>
        </li>)}
      </ul>
    </>}
    {!!sealed&&<p className="stp-footnote">{sealed} sealed {plural(sealed,'supply','supplies')} · New finds use ordinary pack space.</p>}
    {!!freed&&<p className="stp-footnote stp-departures" role="status">Leaves behind {marked} if you collect.</p>}
  </section>;
}

export default function ShrineTierChestPacking({run,tier,detail,contents,needed,includesGear,armory,room,pack,discard,
  freed,sealed,actor,actorId,actors,freeSpace,ready,onDiscard,onSelect,onCollect,onLeave,onPause,onBingo,error}) {
  const title=useRef(null),lootId=useId(),packId=useId(),carrierId=useId();
  useEffect(()=>{title.current?.focus({preventScroll:true});},[]);
  return <section className="wayside-shell tier-packing" data-tier={tier.toLowerCase()} data-phase="packing"
    data-kind="chest" aria-label="Shrine Seal chest packing">
    <header className="stp-hero">
      <div className="stp-mast">
        <ShrineSealBrand/>
        <nav className="stp-controls" aria-label="Mission controls">
          {onPause&&<button type="button" onClick={onPause}>Pause mission</button>}
          {onBingo&&<button type="button" onClick={onBingo}>Bingo Book</button>}
        </nav>
      </div>
      <ShrineSealMedallion tier={tier}/>
      <details className="stp-key-ring">
        <summary>Shared key ring</summary>
        <KeyRing run={run} tier={tier}/>
      </details>
      <div className="stp-location">Wayside Chest</div>
    </header>
    <div className="stp-title">
      <div className="stp-titleplate"><ShrineSealFrame kind="title"/><h1 ref={title} tabIndex={-1}>Inside the {tier} Chest</h1></div>
      <p className="stp-spend"><img src={treasureArtSrc(tier,'key')} alt="" draggable={false}/>{detail}</p>
    </div>
    <div className="stp-board">
      <RevealedContents items={contents} {...{needed,armory,includesGear}} titleId={lootId}/>
      <SelectedPack {...{actor,pack,room,needed,freed,discard,sealed,onDiscard}} titleId={packId}/>
      <section className="stp-panel stp-roster" aria-labelledby={carrierId}>
        <h2 id={carrierId}>Choose a carrier</h2>
        <p className="stp-panel-caption">One squadmate carries the whole bundle.</p>
        <WaysideRoster {...{run,actors,onSelect}} selected={actorId} role="carrier"
          subtitle={person=>`${freeSpace(person.id)} of ${carrierLimit(person.id)} free`}/>
      </section>
    </div>
    <footer className="stp-footer">
      {error&&<p className="stp-error" role="alert">{error}</p>}
      <div className="stp-actions" onClickCapture={event=>{if(event.detail>1)event.stopPropagation();}}>
        <button type="button" className="stp-leave" onClick={onLeave}>Leave contents</button>
        <button type="button" className="stp-collect" disabled={!ready} onClick={onCollect}>
          {freed?'Swap and collect':includesGear?'Pack contents':'Collect supplies'}
        </button>
      </div>
    </footer>
  </section>;
}
