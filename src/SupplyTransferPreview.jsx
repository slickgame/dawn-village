import React,{useEffect,useId,useRef,useState} from 'react';
import DawnVillageCrest from './DawnVillageCrest.jsx';
import {FieldConditionPortrait,fieldPortraitRoster} from './FieldPortrait.jsx';
import {applySupplyTransfer,goldChestTransferSetup,previewSupplyTransfer,supplyTransferField,transferableSupply} from './fieldSupplyTransferPreview.js';
import {carriedCount,carrierLimit} from './carriedSupplies.js';
import {carriedFindPack,fieldPackItem} from './cacheEquipment.js';
import {chestItemArt} from './chestItemArt.js';
import {chestPackboardSlots} from './chestPackboardState.js';
import './supply-transfer-preview.css';
import './twin-packboard.css';
import './field-ink-banners.css';

const layouts={twin:'A · Twin Packs',grid:'B · Slot Board',manifest:'C · Supply Ledger'};
const shortName = name => name?.split(' ')[0] || 'Squadmate';
const label = id => fieldPackItem(id)?.label || id;
const itemCounts = marks => Object.fromEntries(Object.entries(marks).map(([id,units])=>[id,units.length]).filter(([,n])=>n>0));
const positive = pack => Object.entries(pack).filter(([,n])=>n>0);

function Art({item}) {
  const object=fieldPackItem(item), src=chestItemArt(item,object?.equipment ? object.art : null);
  return <span className="stp-item-art" aria-hidden="true">{src ? <img src={src} alt="" draggable={false}/> : '◇'}</span>;
}

function Capacity({before,after,capacity,hero=false}) {
  const changed=after !== before;
  return <span className="stp-capacity" data-over={after>capacity}>
    {changed ? <><span>{before}/{capacity}</span><b aria-hidden="true">→</b><strong>{after}/{capacity}</strong></> :
      <strong>{before}/{capacity}{!hero && ' occupied'}</strong>}
  </span>;
}

function PackHeading({run,people,person,other,onSelect,side,summary,hero=false,fixed=false}) {
  return <section className="stp-pack-head" data-side={side}>
    <div className="stp-portrait">{person && <FieldConditionPortrait run={run} person={person}/>}</div>
    <div>
      {!fixed && <label htmlFor={`stp-carrier-${side}`}>{side === 'left' ? 'Left pack' : 'Right pack'}</label>}
      {fixed ? <strong className="tpb-fixed-name field-ink field-ink--red">{person?.name}</strong> : <select id={`stp-carrier-${side}`} className={hero ? 'field-ink-picker' : undefined} value={person?.id || ''} onChange={event=>onSelect(event.currentTarget.value)}>
        {!person && <option value="">Choose a squadmate</option>}
        {people.map(a=><option key={a.id} value={a.id} disabled={a.hp<=0 || a.id===other?.id}>
          {a.name}{a.hp<=0 ? ' · Knocked out' : a.id===other?.id ? ' · Other pack' : ''}
        </option>)}
      </select>}
      {person && <p>{fixed ? 'Chest carrier' : person.rank} {!hero && <span aria-hidden="true">◆</span>} <Capacity {...summary} hero={hero}/></p>}
    </div>
  </section>;
}

function Quantity({item,amount,units,actor,destination,change}) {
  if (!amount) return <span className="stp-none">—</span>;
  if (!transferableSupply(item)) return <span className="stp-locked">×{amount} · Stays packed</span>;
  const who=shortName(actor?.name);
  return <div className="stp-quantity">
    <span className="stp-amount">×{amount}</span>
    <button type="button" disabled={!units.length} aria-label={`Unmark ${label(item)} from ${who}`} onClick={()=>change(item,-1)}>−</button>
    <strong aria-label={`${units.length} marked`}>{units.length}</strong>
    <button type="button" disabled={units.length>=amount || !destination} aria-label={`Mark ${label(item)} from ${who}`} onClick={()=>change(item,1)}>+</button>
  </div>;
}

function PackItems({side,layout,pack,marks,person,destination,capacity,order,adjust,toggle}) {
  if (!person) return <div className="stp-pack-items" data-side={side}><p>Choose a squadmate.</p></div>;
  return <section className="stp-pack-items" data-side={side} aria-label={`${shortName(person.name)}’s supplies`}>
    {layout==='grid' ? <div className="stp-slots" data-capacity={capacity}>
      {chestPackboardSlots(pack,capacity,order).map(({key,id})=>{
        if (!id) return <div key={key} className="stp-empty-slot">Empty</div>;
        const unit=Number(key.slice(key.lastIndexOf(':')+1)), selected=!!marks[id]?.includes(unit);
        return <button key={key} type="button" aria-pressed={selected} disabled={!transferableSupply(id)||!destination}
          aria-label={`${label(id)}, unit ${unit+1}, ${shortName(person.name)}’s pack`}
          onClick={()=>toggle(id,unit)}><Art item={id}/><span>{label(id)}</span>{selected && <b className="field-ink field-ink--gold">Send</b>}</button>;
      })}
    </div> : <ul>
      {positive(pack).map(([item,amount])=><li key={item}>
        <Art item={item}/><strong>{label(item)}</strong><Quantity {...{item,amount,destination}} units={marks[item] || []}
          actor={person} change={adjust}/>
      </li>)}
      {!positive(pack).length && <li className="stp-empty-list">Pack is empty.</li>}
    </ul>}
  </section>;
}

function Manifest({left,right,leftPack,rightPack,marks,adjust}) {
  const ids=[...new Set([...positive(leftPack),...positive(rightPack)].map(([id])=>id))];
  return <div className="stp-manifest"><table aria-label="Compare both packs by supply">
    <thead><tr><th scope="col">{shortName(left?.name)}</th><th scope="col">Supply</th><th scope="col">{shortName(right?.name)}</th></tr></thead>
    <tbody>{ids.map(item=><tr key={item}>
      <td><Quantity {...{item}} amount={leftPack[item]||0} units={marks.left[item]||[]} actor={left} destination={right} change={(id,n)=>adjust('left',id,n)}/></td>
      <th scope="row"><div><Art item={item}/>{label(item)}</div></th>
      <td><Quantity {...{item}} amount={rightPack[item]||0} units={marks.right[item]||[]} actor={right} destination={left} change={(id,n)=>adjust('right',id,n)}/></td>
    </tr>)}</tbody></table>
    {!ids.length && <p>Both packs are empty.</p>}
  </div>;
}

function TransferLines({left,right}) {
  const deliveries=[[left,right],[right,left]].filter(([from,to])=>to&&Object.keys(from?.outgoing||{}).length);
  return deliveries.length ? <ul>{deliveries.map(([from,to])=><li key={from.id}>
    <strong>{shortName(from.name)} <span aria-hidden="true">→</span><span className="stp-sr"> sends to </span> {shortName(to.name)}</strong>
    <span>{Object.entries(from.outgoing).map(([item,n])=>`${label(item)} ×${n}`).join(', ')}</span>
  </li>)}</ul> : <p>Mark supplies on either side. Nothing moves until you confirm.</p>;
}

function DirectionArrow({backward}) {
  return <svg className="tpb-arrow" data-backward={backward} viewBox="0 0 190 29" preserveAspectRatio="none" aria-hidden="true">
    <path d="M2 14.5 146 10 154 10l-2-9 36 13.5L152 28l2-9h-8Z" fill="currentColor"/>
    <path d="M14 16 151 15m-107 2 88 .5" fill="none" stroke="#a66f3e" strokeWidth=".7" opacity=".58"/>
  </svg>;
}

function TransferLane({from,to,backward}) {
  const marked=Object.entries(from?.outgoing||{});
  return <section className="tpb-lane" data-populated={marked.length>0}>
    <h3 className="field-ink field-ink--paper">{shortName(from?.name)} <span aria-hidden="true">→</span><span className="stp-sr"> sends to </span> {shortName(to?.name)}</h3>
    {marked.length ? <ul className="tpb-outgoing" data-many={marked.length>1}>
      {marked.map(([id,n])=><li key={id}>
        <Art item={id}/><span>{label(id)} <b>×{n}</b></span>
      </li>)}
    </ul> : <p className="tpb-lane-empty">No supplies marked</p>}
    <DirectionArrow backward={backward}/>
  </section>;
}

export default function SupplyTransferPreview({run,onChange,onClose,layout:initial,chest=null}) {
  const dialog=useRef(null),heading=useRef(null),titleId=useId();
  const [layout,setLayout]=useState(initial);
  const field=supplyTransferField(run,chest),people=fieldPortraitRoster(run);
  const [pair,setPair]=useState(()=>{
    if (chest) return {left:chest.carrierId,right:goldChestTransferSetup(run,chest)?.recipientId || ''};
    const available=(run.squad||[]).filter(a=>field?.actors.some(p=>p.id===a.id&&p.hp>0));
    return {left:available[0]?.id || '',right:available[1]?.id || ''};
  });
  const [marks,setMarks]=useState({left:{},right:{}});
  const [receipt,setReceipt]=useState(null), [error,setError]=useState('');
  useEffect(()=>{
    const node=dialog.current;
    if (node && !node.open) {node.showModal();heading.current?.focus({preventScroll:true});}
  },[]);
  const left=people.find(a=>a.id===pair.left),right=people.find(a=>a.id===pair.right);
  const leftPack=field ? carriedFindPack(field,left?.id) : {}, rightPack=field ? carriedFindPack(field,right?.id) : {};
  const request={leftId:pair.left,rightId:pair.right,left:itemCounts(marks.left),right:itemCounts(marks.right)};
  const plan=previewSupplyTransfer(run,request,chest), active=carriedCount(request.left)+carriedCount(request.right)>0;
  const asSummary=(person,pack,index)=>plan.sides?.[index]||{before:carriedCount(pack),after:carriedCount(pack),capacity:carrierLimit(person?.id)};
  const apply=()=>{
    const result=applySupplyTransfer(run,request,chest);
    if (!result.ok) { setError(result.reason); return; }
    onChange(result.run); setReceipt(result.receipt); setMarks({left:{},right:{}}); setError('');
  };
  const select=(side,id)=>{setPair(old=>({...old,[side]:id}));setMarks({left:{},right:{}});setReceipt(null);setError('');};
  const setUnits=(side,id,fn)=>{setMarks(old=>({...old,[side]:{...old[side],[id]:fn(old[side][id]||[])}}));setError('');setReceipt(null);};
  const toggle=(side,id,i)=>setUnits(side,id,units=>units.includes(i)?units.filter(n=>n!==i):[...units,i]);
  const adjust=(side,id,delta)=>{
    const count=(side==='left'?leftPack:rightPack)[id]||0;
    setUnits(side,id,units=>{
      if (delta<0) return units.slice(0,-1);
      const free=Array.from({length:count},(_,i)=>i).find(i=>!units.includes(i));
      return free===undefined ? units : [...units,free];
    });
  };
  const panel=(side,person,other,pack,index)=><PackItems {...{side,person,pack,layout}} destination={other} marks={marks[side]}
    capacity={asSummary(person,pack,index).capacity} order={field?.packSlotOrder?.[person?.id]} adjust={(id,n)=>adjust(side,id,n)} toggle={(id,i)=>toggle(side,id,i)}/>;
  if (layout==='grid') {
    const [from,to]=(receipt?.sides||plan.sides) ?? [
      left && {name:left.name,outgoing:{}}, right && {name:right.name,outgoing:{}}
    ];
    const chestRoom = chest && field ? Math.max(0,carrierLimit(chest.carrierId) - carriedCount(leftPack)) : 0;
    const needed = chest ? chest.needed ?? goldChestTransferSetup(run,chest)?.needed : 0;
    const shortfall = Math.max(0,(needed || 0) - chestRoom);
    return <dialog className="stp-dialog tpb-dialog" ref={dialog} onClose={onClose} aria-labelledby={titleId} data-layout="grid">
      <div className="tpb-surface">
        <div className="tpb-top">
          <div className="tpb-brand"><DawnVillageCrest/><div><strong>Dawn Village</strong><span>{chest ? 'Wayside Chest' : 'Recovery'}</span></div></div>
          <div className="tpb-title">
            <h1 id={titleId} ref={heading} tabIndex={-1} className="field-ink field-ink--hero">Transfer Supplies</h1>
            <p className="field-ink field-ink--red">Twin Packboard</p>
          </div>
          <span className="tpb-preview">Isolated playtest</span>
        </div>
        <div className="tpb-board">
          <div className="tpb-pack tpb-framed" data-side="left">
            <PackHeading {...{run,people}} hero fixed={!!chest} person={left} other={right} side="left" onSelect={id=>select('left',id)} summary={asSummary(left,leftPack,0)}/>
            {panel('left',left,right,leftPack,0)}
          </div>
          <div className="tpb-pack tpb-framed" data-side="right">
            <PackHeading {...{run,people}} hero person={right} other={left} side="right" onSelect={id=>select('right',id)} summary={asSummary(right,rightPack,1)}/>
            {panel('right',right,left,rightPack,1)}
          </div>
          <section className="tpb-bridge tpb-framed" aria-label={receipt?'Transfer receipt':'Transfer review'} aria-live="polite">
            {receipt && <h2>Transfer complete</h2>}
            <TransferLane from={from} to={to}/>
            <TransferLane from={to} to={from} backward/>
            {receipt ? <p className="tpb-review-note">{chest ? (shortfall
              ? `${shortName(left?.name)} still needs ${shortfall} more ${shortfall === 1 ? 'slot' : 'slots'}.`
              : `${shortName(left?.name)} has room for the assigned loot.`) : 'Squad supply totals unchanged.'}</p>
              : (active&&!plan.ok || !field) ? <p className="stp-error tpb-review-note">{plan.reason}</p>
                : !active && <p className="tpb-review-note">{chest ? (shortfall ? `Free ${shortfall} ${shortfall === 1 ? 'slot' : 'slots'} in ${shortName(left?.name)}’s pack.`
                  : `${shortName(left?.name)} has room for the assigned loot.`) : 'Mark a slot to send a supply.'}</p>}
            {active && <button type="button" className="tpb-clear" onClick={()=>{setMarks({left:{},right:{}});setError('');}}>Clear marks</button>}
          </section>
        </div>
        <footer className="tpb-footer">
          {error && <p className="stp-error" role="alert">{error}</p>}
          <div className="tpb-actions">
            <button type="button" onClick={()=>dialog.current?.close()}>{chest ? 'Back to chest' : 'Back to recovery'}</button>
            <button type="button" className="stp-confirm" disabled={!plan.ok} onClick={apply}>Confirm transfer</button>
          </div>
          <p>{chest ? 'The chest stays open. Collect its contents separately when you return.' : 'Ordinary consumables only. Nothing moves until you confirm.'}</p>
        </footer>
      </div>
    </dialog>;
  }
  return <dialog className="stp-dialog" ref={dialog} onClose={onClose} aria-labelledby={titleId} data-layout={layout}>
    <div className="stp-folio">
      <header className="stp-banner">
        <div><p>Recovery stop · Isolated playtest</p><h1 id={titleId} ref={heading} tabIndex={-1}>Transfer Supplies</h1>
          <p>Hand off an item or trade both ways. Nothing is discarded.</p></div>
        <button type="button" onClick={()=>dialog.current?.close()}>Back to recovery</button>
      </header>
      <nav className="stp-layouts" aria-label="Preview layout concepts">
        {Object.entries(layouts).map(([key,name])=><button type="button" key={key} aria-pressed={layout===key} onClick={()=>setLayout(key)}>{name}</button>)}
      </nav>
      <div className="stp-board">
        <PackHeading {...{run,people}} person={left} other={right} side="left" onSelect={id=>select('left',id)} summary={asSummary(left,leftPack,0)}/>
        <PackHeading {...{run,people}} person={right} other={left} side="right" onSelect={id=>select('right',id)} summary={asSummary(right,rightPack,1)}/>
        {layout==='manifest' ? <Manifest {...{left,right,leftPack,rightPack,marks,adjust}}/>
          : <>{panel('left',left,right,leftPack,0)}{panel('right',right,left,rightPack,1)}</>}
        <section className="stp-ledger" aria-label={receipt?'Transfer receipt':'Transfer review'} aria-live="polite">
          <h2>{receipt ? 'Transfer complete' : 'Transfer review'}</h2>
          <TransferLines left={(receipt?.sides||plan.sides)?.[0]} right={(receipt?.sides||plan.sides)?.[1]}/>
          {receipt && <p>{receipt.sides.map(side=>`${shortName(side.name)} ${side.before}/${side.capacity} → ${side.after}/${side.capacity}`).join(' · ')}. Squad supply totals unchanged.</p>}
          {!receipt && ((active&&!plan.ok) || !field) && <p className="stp-error">{plan.reason}</p>}
        </section>
      </div>
      <footer className="stp-footer">
        <div><p>Ordinary consumables only. Sealed supplies, equipment and technique materials stay put.</p>{error && <p className="stp-error" role="alert">{error}</p>}</div>
        <button type="button" className="stp-clear" disabled={!active} onClick={()=>{setMarks({left:{},right:{}});setError('');}}>Clear marks</button>
        <button type="button" className="stp-confirm" disabled={!plan.ok} onClick={apply}>Confirm transfer</button>
      </footer>
    </div>
  </dialog>;
}
