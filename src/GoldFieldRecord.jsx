import React,{useEffect,useRef,useState} from 'react';
import DawnVillageCrest from './DawnVillageCrest.jsx';
import {currentCampaignDay} from './campaignCalendar.js';
import {FieldConditionPortrait,fieldPortraitRoster} from './FieldPortrait.jsx';
import {fieldPackItem,findPackItems} from './cacheEquipment.js';
import {chestItemArt} from './chestItemArt.js';
import {carriedCount} from './carriedSupplies.js';
import {KeyRing} from './WaysideCache.jsx';
import './gold-field-record.css';

const concepts=[['ledger','A','Trail Ledger'],['dispatch','B','Sealed Dispatch'],['manifest','C','Squad Manifest']];
const label=id=>fieldPackItem(id)?.label || id;
const noun=n=>n===1?'item':'items';

function Tokens({items}) {
  return <ul className="fr-tokens">{Object.entries(items || {}).filter(([,n])=>n>0).map(([id,n])=>{
    const item=fieldPackItem(id), src=chestItemArt(id,item?.equipment?item.art:null);
    return <li key={id}>{src&&<img src={src} alt="" draggable={false}/>}<span>{label(id)}</span><b>×{n}</b></li>;
  })}</ul>;
}

export default function GoldFieldRecord({run,node,outcome,drop,finder,balance,onContinue,onPause,onBingo,onWithdraw}) {
  const [layout,setLayout]=useState('ledger');
  const title=useRef(null), current=concepts.find(([id])=>id===layout);
  useEffect(()=>{title.current?.focus({preventScroll:true});},[]);
  const roster=fieldPortraitRoster(run);
  const carriers=drop?.carriers || (drop?.carrier?[{...drop.carrier,items:drop.items,equipment:drop.equipment}]:[]);
  const packed=carriedCount(findPackItems(drop||{}));
  const left=drop?.leftItems || drop?.leftEquipment
    ? findPackItems({items:drop.leftItems,equipment:drop.leftEquipment})
    : drop?.status==='left'?findPackItems({items:drop.offeredItems,equipment:drop.offeredEquipment}):{};
  const leftCount=carriedCount(left), discards=drop?.discarded||{}, handoffs=drop?.handoffs||[];
  const includesGear=Object.values(drop?.equipment||{}).some(n=>n>0);
  const changes=Object.keys({...drop?.items,...discards}).filter(id=>(outcome.inventoryBefore?.[id]||0)!==(outcome.inventoryAfter?.[id]||0));
  return <section className="wayside-shell gold-field-record" data-concept={layout} aria-label="Gold Chest Field Record">
    <div className="fr-mast">
      <div className="fr-brand"><DawnVillageCrest width="38" height="32"/><div><strong>Dawn Village</strong><span>Field dispatch</span></div></div>
      <p>{run.missions.activeMission?.title || 'Field mission'} <i aria-hidden="true">◆</i> Day {currentCampaignDay(run)} <i aria-hidden="true">◆</i> Stage {node?.stage ?? '—'}</p>
      <nav aria-label="Mission controls">
        {onPause&&<button type="button" onClick={onPause}>Pause mission</button>}
        {onBingo&&<button type="button" onClick={onBingo}>Bingo Book</button>}
        {onWithdraw&&<button type="button" onClick={onWithdraw}>Withdraw squad</button>}
      </nav>
    </div>
    <header className="fr-header">
      <div><span>Wayside Chest · Stop completed</span><h1 ref={title} tabIndex={-1}>Field Record</h1></div>
      <nav aria-label="Field Record concepts">
        {concepts.map(([id,letter,name])=><button type="button" key={id} aria-pressed={id===layout} onClick={()=>setLayout(id)}>
          <b aria-hidden="true">{letter}</b> {name}
        </button>)}
      </nav>
    </header>
    <div className="fr-layout">
      <figure className="fr-scene">
        <img src="/images/wayside-cache/gold-open.webp" alt="Open Gold Chest" draggable={false}/>
        <figcaption><span>Training grounds · Gold Chest</span><strong>A Chest for Passing Shinobi</strong></figcaption>
      </figure>
      <article className="fr-report" aria-label={'Receipt in '+current[2]+' layout'}>
        <div className="fr-report-head">
          <div><p className="fr-label">{current[2]}</p><h2>{packed?'Loot secured':'Chest left behind'}</h2>
            {finder&&<p className="fr-opener">Opened by <strong>{finder.name}</strong></p>}</div>
          <div className="fr-key"><img src="/images/treasure/gold-key.webp" alt=""/><div><strong>Gold Key spent</strong><span>{balance}</span></div></div>
        </div>
        <div className="fr-totals" aria-label="Receipt totals">
          <div><b>{packed}</b><span>Packed</span></div>
          <div><b>{carriers.length}</b><span>Carriers</span></div>
          <div><b>{leftCount}</b><span>Left in chest</span></div>
        </div>
        <div className="fr-receipts">
          {carriers.length>0&&<section className="fr-packed" aria-labelledby="fr-packed"><h3 id="fr-packed">Packed by squadmate</h3>
            <div className="fr-carriers">{carriers.map(entry=>{
              const who=roster.find(a=>a.id===entry.id);
              return <div className="fr-carrier" key={entry.id}>
                <div className="fr-portrait">{who&&<FieldConditionPortrait run={run} person={who}/>}</div>
                <div><h4>{entry.name}</h4><Tokens items={findPackItems(entry)}/></div>
              </div>;
            })}</div>
          </section>}
          {leftCount>0&&<section className="fr-left" aria-labelledby="fr-left"><h3 id="fr-left">Left in chest</h3><Tokens items={left}/></section>}
          {Object.keys(discards).length>0&&<section className="fr-left" aria-labelledby="fr-discarded"><h3 id="fr-discarded">Left from packs</h3><Tokens items={discards}/></section>}
        </div>
        <div className="fr-notes">
          {handoffs.length>0&&<p><strong>Pack handoffs</strong> · {handoffs.map(({token,from,to})=>label(token)+' from '+from+' to '+to).join('; ')}</p>}
          {changes.length>0&&<p><strong>Shared supplies</strong> · {changes.map(id=>label(id)+' '+(outcome.inventoryBefore?.[id]||0)+' → '+(outcome.inventoryAfter?.[id]||0)).join(' · ')}</p>}
          {includesGear&&<p>Equipment goes to the Dawn Armory when the report is filed.</p>}
          <details><summary>Shared key ring</summary><KeyRing run={run} tier="Gold"/></details>
        </div>
      </article>
    </div>
    <footer className="fr-footer"><p>Field Record comparison · Campaign saves untouched</p>
      <button type="button" onClick={onContinue}>Continue mission <span aria-hidden="true">→</span></button></footer>
  </section>;
}
