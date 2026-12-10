import React,{useEffect,useId,useRef,useState} from 'react';
import ChestPackboardHeader from './ChestPackboardHeader.jsx';
import {FieldConditionPortrait} from './FieldPortrait.jsx';
import {fieldPackItem} from './cacheEquipment.js';
import {chestItemArt} from './chestItemArt.js';
import {carrierLimit} from './carriedSupplies.js';
import {orderedPackTokens} from './packSlotOrder.js';
import {shrinePackProjection} from './shrinePackingView.js';
import './gold-chest-drag.css';

const label=id=>fieldPackItem(id)?.label||id;
const plural=(n,one,many=one+'s')=>n===1?one:many;
const quantities=items=>Object.entries(items).filter(([,amount])=>amount>0);

function ItemIcon({id}) {
  const item=fieldPackItem(id),art=chestItemArt(id,item?.equipment?item.art:null);
  return art?<img src={art} alt="" draggable={false}/>:<span aria-hidden="true">◇</span>;
}

export function RevealedContents({items,needed,armory={},includesGear,titleId,villageStorage=false}) {
  const rows=quantities(items).sort(([a],[b])=>Number(!!fieldPackItem(b)?.equipment)-Number(!!fieldPackItem(a)?.equipment));
  return <section className="cpb-panel cpb-reveal" aria-labelledby={titleId}>
    <h2 id={titleId} className="field-ink field-ink--paper">Revealed contents</h2>
    <p className="cpb-loot-guide">{villageStorage ? 'Send these supplies directly to Dawn.' : 'Choose a carrier for the whole bundle.'}</p>
    <div className="cpb-loot-window">
      <ul className="cpb-loot-list" tabIndex={0} aria-label="Loot in the chest">
        {rows.map(([id,n])=>{
          const item=fieldPackItem(id);
          return <li key={id} className="cpb-loot-row" data-gear={item?.equipment?true:undefined}>
            <span className="cpb-illustration"><ItemIcon id={id}/></span>
            <div className="cpb-loot-copy">
              <h3 className="field-ink field-ink--red">{label(id)}{(n>1 || villageStorage)&&<span className="cpb-quantity">×{n}</span>}</h3>
              {item?.equipment&&<p>Armory copies owned: <strong>{armory[item.id]??0}</strong></p>}
              {item?.fieldPassive&&<p className="cpb-passive">{item.fieldPassive.description}</p>}
            </div>
          </li>;
        })}
      </ul>
    </div>
    <div className="cpb-loot-count">
      {rows.length} {plural(rows.length,'item type')}{!villageStorage && <> · {needed} {plural(needed,'pack slot')}</>}
      {!villageStorage && includesGear&&<p>Gear goes to the Dawn Armory when you file the report.</p>}
    </div>
  </section>;
}

function SelectedPack({actor,pack,packOrder,room,needed,freed,sealed,onDiscard,titleId}) {
  // The index highlights the specific slot the player clicked. The underlying
  // transaction still receives the number of each item marked to leave.
  const [marked,setMarked]=useState([]);
  if(!actor)return <section className="cpb-panel cpb-pack" aria-labelledby={titleId}>
    <h2 id={titleId} className="field-ink field-ink--paper">Carrier pack</h2>
    <p className="cpb-pack-status field-ink field-ink--state" data-state="waiting">Choose a conscious carrier</p>
  </section>;
  const limit=carrierLimit(actor.id);
  const {occupied,projected,shortfall}=shrinePackProjection({limit,room,leaving:freed,needed});
  const slots=orderedPackTokens(pack,limit,packOrder);
  const mark=(index,id)=>{
    const next=marked.includes(index)?marked.filter(slot=>slot!==index):[...marked,index];
    setMarked(next);
    onDiscard(id,pack[id],next.filter(slot=>slots[slot]===id).length);
  };
  return <section className="cpb-panel cpb-pack" aria-labelledby={titleId}>
    <h2 id={titleId} className="field-ink field-ink--paper">{actor.name.split(' ')[0]}’s pack</h2>
    <p className="cpb-pack-status field-ink field-ink--state" data-state={shortfall?'short':'ready'}>{occupied}/{limit} occupied</p>
    <div className="cpb-slot-grid" role="group" aria-label={actor.name+'’s pack slots'} data-capacity={limit}>
      {slots.map((id,index)=>id?<button key={index} type="button" className="cpb-slot"
        data-leaving={marked.includes(index)} aria-pressed={marked.includes(index)}
        aria-label={'Mark slot '+(index+1)+': '+label(id)+' to leave'} onClick={()=>mark(index,id)}>
        <ItemIcon id={id}/><span className="cpb-slot-name">{label(id)}</span>
        {marked.includes(index)&&<span className="cpb-leave-mark field-ink field-ink--red" aria-hidden="true">− Leave</span>}
      </button>:<div key={index} className="cpb-slot cpb-empty"><b aria-hidden="true">+</b>Empty</div>)}
    </div>
    <div className="cpb-pack-note">
      <p aria-live="polite">{shortfall?(`Make room for ${shortfall} more ${plural(shortfall,'slot')}.`):
        `${projected}/${limit} occupied after packing.`}</p>
      <p>{occupied?'Select pack items to mark them to leave.':'The pack is empty.'}
        {!!sealed&&` ${sealed} sealed ${plural(sealed,'supply','supplies')} stay in the pack.`}</p>
    </div>
  </section>;
}

export default function ShrineTierChestPacking({run,tier,detail,contents,needed,includesGear,armory,room,pack,packOrder,
  freed,sealed,actor,actorId,actors,freeSpace,ready,onDiscard,onSelect,onCollect,onLeave,onPause,onBingo,error}) {
  const title=useRef(null),lootId=useId(),packId=useId(),carrierId=useId();
  useEffect(()=>{title.current?.focus({preventScroll:true});},[]);
  return <section className="wayside-shell chest-packboard cpb-drag-board" data-tier={tier.toLowerCase()} data-phase="packing"
    data-kind="chest" aria-label="Tactical Chest Packboard">
    <ChestPackboardHeader {...{tier,detail,onPause,onBingo}} headingRef={title}/>
    <div className="cpb-board">
      <RevealedContents items={contents} {...{needed,armory,includesGear}} titleId={lootId}/>
      <SelectedPack key={actorId} {...{actor,pack,packOrder,room,needed,freed,sealed,onDiscard}} titleId={packId}/>
      <section className="cpb-panel cpb-crew" aria-labelledby={carrierId}>
        <h2 id={carrierId} className="field-ink field-ink--paper">Squad packs</h2>
        <div className="cpb-carriers" role="group" aria-label="Choose a carrier">
          {actors.map(person=>{
            const capacity=carrierLimit(person.id),free=freeSpace(person.id),used=capacity-free,available=person.hp>0;
            return <button type="button" key={person.id} className="cpb-carrier" data-actor={person.id}
              aria-pressed={actorId===person.id} disabled={!available}
              aria-label={'Choose '+person.name+' as carrier, '+(available?free+' of '+capacity+' free':'knocked out')}
              onClick={()=>onSelect(person.id)}>
              <span className="cpb-portrait"><FieldConditionPortrait run={run} person={person}/></span>
              <span className="cpb-carrier-copy"><strong className="field-ink field-ink--red">{person.name}</strong>
                <span>{available?(free?free+' free · '+used+'/'+capacity:<><b className="field-ink field-ink--gold">Full</b> · {used}/{capacity}</>):'Knocked out'}</span>
              </span>
            </button>;
          })}
        </div>
        <p className="cpb-one-carrier">One squadmate carries the whole bundle.</p>
      </section>
    </div>
    <footer className="cpb-footer">
      <div className="cpb-drag-status" data-error={!!error} aria-live="polite" aria-atomic="true">
        {error||(freed?`${freed} pack ${plural(freed,'item')} marked to leave. Nothing moves until you collect.`:'Nothing moves until you collect.')}
      </div>
      <div className="cpb-actions" onClickCapture={event=>{if(event.detail>1)event.stopPropagation();}}>
        <button type="button" onClick={onLeave}>Leave contents</button>
        <button type="button" className="cpb-confirm" disabled={!ready} onClick={onCollect}>
          {freed?'Swap and collect':includesGear?'Pack contents':'Collect supplies'}
        </button>
      </div>
    </footer>
  </section>;
}
