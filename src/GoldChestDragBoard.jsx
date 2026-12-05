import React,{useEffect,useMemo,useRef,useState} from 'react';
import ChestPackboardHeader from './ChestPackboardHeader.jsx';
import {FieldConditionPortrait} from './FieldPortrait.jsx';
import {fieldPackItem} from './cacheEquipment.js';
import {chestItemArt} from './chestItemArt.js';
import {fieldSalvageItemArt} from './fieldSalvage.js';
import {commitGoldDragBoard,goldDragChestUnits,goldDragModel,goldDragSummary,moveGoldUnit,unitLocation} from './goldChestDragState.js';
import './gold-chest-drag.css';

const label=id=>fieldPackItem(id)?.label || id;
const first=name=>name?.split(' ')[0];
const noun=n=>n===1?'item':'items';

function Art({token,scene}) {
  const item=fieldPackItem(token), art=fieldSalvageItemArt(scene,token)||chestItemArt(token,item?.equipment ? item.art : null);
  return art?<img alt="" src={art} draggable={false}/>:<span aria-hidden="true">◇</span>;
}

function DiscardDialog({unit,onCancel,onConfirm,salvage}) {
  const ref=useRef(null);
  useEffect(()=>{const node=ref.current;if(node&&!node.open)node.showModal();},[]);
  const fromChest=!unit.owner;
  return <dialog className="cpb-discard-dialog" ref={ref} aria-labelledby="cpb-discard-title" onCancel={onCancel}>
    <p>{salvage?(fromChest?'Recovered supplies':'Outside the salvage and packs'):(fromChest?'Chest loot':'Outside chest and packs')}</p>
    <h2 id="cpb-discard-title">{fromChest?'Leave '+label(unit.token)+(salvage?' at the site?':' in the chest?'):'Discard '+label(unit.token)+'?'}</h2>
    <p>{fromChest?'This item won’t be packed unless you assign it again.':salvage?'This item will be left behind when the packing plan is used. You can undo this mark before then.':'This item will be left behind when you confirm the chest. You can still undo this mark before then.'}</p>
    <footer>
      <button type="button" autoFocus onClick={onCancel}>Cancel</button>
      <button type="button" onClick={onConfirm}>{fromChest?(salvage?'Leave at site':'Leave in chest'):'Mark for discard'}</button>
    </footer>
  </dialog>;
}

export default function GoldChestDragBoard({run,state,find,detail,armory,actors,onChange,onPause,onBingo,onLeave,playtest=false,salvage}) {
  const model=useMemo(()=>goldDragModel(state,find),[state,find]);
  const [draft,setDraft]=useState(()=>salvage?.draft??model.initial);
  const [active,setActive]=useState(()=>actors.find(a=>a.hp>0)?.id || '');
  const [selected,setSelected]=useState('');
  const [hover,setHover]=useState('');
  const [ghost,setGhost]=useState(null);
  const [warning,setWarning]=useState(null);
  const [feedback,setFeedback]=useState({text:'',error:false});
  const pointer=useRef(null),suppressClick=useRef(false),heading=useRef(null),sourceFocus=useRef(null);
  const board=useRef(null),pendingFocus=useRef(null);
  const actor=model.people[active], slots=draft.packs[active] || [];
  const summary=goldDragSummary(model,draft), selectedUnit=model.units[selected];
  const grouped=Object.values(goldDragChestUnits(model,draft).reduce((rows,key)=>{
    const {token}=model.units[key]; (rows[token] ||= []).push(key); return rows;
  },{})).sort(([a],[b])=>Number(!!fieldPackItem(model.units[b].token)?.equipment)-Number(!!fieldPackItem(model.units[a].token)?.equipment));
  useEffect(()=>{heading.current?.focus({preventScroll:true});},[]);
  useEffect(()=>{
    const key=pendingFocus.current;
    if(!key)return;
    pendingFocus.current=null;
    const destination=[...(board.current?.querySelectorAll('[data-cpb-source]')||[])]
      .find(el=>el.dataset.cpbSource===key);
    (destination||heading.current)?.focus({preventScroll:true});
  },[draft,active]);

  const report=(text,error=false)=>setFeedback({text,error});
  const update=(key,target,follow=false)=>{
    const r=moveGoldUnit(model,draft,key,target,salvage?'salvage':'chest');
    if(!r.ok){report(r.error,true);return false;}
    if(follow&&r.draft!==draft)pendingFocus.current=key;
    setDraft(r.draft);
    setSelected('');
    if(target.kind==='pack')setActive(target.actor);
    report(r.note || '');
    return true;
  };
  const discard=(key,origin)=>{
    const unit=model.units[key];
    if(!unit || (unit.owner!==null && !unitLocation(draft,key)))return;
    sourceFocus.current=origin;
    setWarning(unit);
    setSelected('');
    setHover('');
  };
  const closeWarning=(confirm)=>{
    if(confirm) {
      update(warning.key,{kind:'discard'});
      heading.current?.focus({preventScroll:true});
    } else {
      const from=sourceFocus.current;
      // Modal removal restores the previous item if it still has a slot.
      requestAnimationFrame(()=>{
        if (from?.isConnected) from.focus({preventScroll:true});
        else heading.current?.focus({preventScroll:true});
      });
    }
    setWarning(null);
  };
  const select=(key)=>{
    if(selected===key){setSelected('');report('Move canceled.');return;}
    setSelected(key);report(label(model.units[key].token)+' picked up. Choose a slot or squadmate.');
  };
  const dragProps=(key)=>({
    'data-cpb-source':key||undefined,
    draggable:false,
    onPointerDown:event=>{
      if(!key || warning || event.button!==0 || !event.isPrimary)return;
      pointer.current={id:event.pointerId,key,x:event.clientX,y:event.clientY,moved:false};
      sourceFocus.current=event.currentTarget;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
  });
  const getZone=(el)=>{
    if(!el?.closest('.cpb-drag-board'))return null;
    const node=el.closest('[data-cpb-drop]');
    if(!node)return {kind:'discard'};
    const {cpbDrop,actor,slot}=node.dataset;
    if(cpbDrop==='chest')return {kind:'chest'};
    if(cpbDrop==='pack')return {kind:'pack',actor,index:slot===undefined?undefined:Number(slot)};
    return {kind:'discard'};
  };
  const pointedZone=event=>getZone(document.elementFromPoint(event.clientX,event.clientY));
  const clearPointer=()=>{
    pointer.current=null;
    setGhost(null);setHover('');
  };
  const onPointerMove=event=>{
    const start=pointer.current;
    if(!start||start.id!==event.pointerId)return;
    if(!start.moved) {
      if(Math.hypot(event.clientX-start.x,event.clientY-start.y)<7)return;
      start.moved=true;
      setSelected(start.key);report('');
    }
    const zone=pointedZone(event);
    setGhost({x:event.clientX,y:event.clientY,key:start.key});
    setHover(zone?.kind==='pack'?zone.actor+':'+(zone.index??'all'):zone?.kind||'');
  };
  const onPointerUp=event=>{
    const start=pointer.current;
    if(!start||start.id!==event.pointerId)return;
    clearPointer();
    if(!start.moved)return;
    suppressClick.current=true;
    event.preventDefault();
    const target=pointedZone(event);
    setSelected('');
    if(!target)return;
    if(target.kind==='discard'){discard(start.key,sourceFocus.current);return;}
    update(start.key,target);
  };
  const save=()=>{
    if(salvage) {
      const error=salvage.onApply(draft,summary);
      if(error)report(error,true);
      return;
    }
    const result=commitGoldDragBoard(run,find.id,draft);
    if(!result.ok){report(result.reason,true);return;}
    onChange(result.run);
  };
  const confirmLabel=salvage?salvage.confirmLabel:summary.collected
    ? (summary.left?'Pack '+summary.collected+' · Leave '+summary.left:'Pack all '+summary.collected+' '+noun(summary.collected))
    : summary.changed?'Save packs · Leave loot':'Pack selected items';
  return <section className="wayside-shell chest-packboard cpb-drag-board" ref={board} aria-label={salvage?'Salvage Squad Inventory':'Tactical Chest Packboard'}
    data-field-salvage={salvage?true:undefined} data-moving={!!selected} data-hover={hover}
    onPointerDownCapture={()=>{suppressClick.current=false;}}
    onPointerMove={onPointerMove} onPointerUp={onPointerUp}
    onPointerCancel={()=>{if(pointer.current?.moved)setSelected('');clearPointer();}}
    onClickCapture={event=>{if(suppressClick.current&&event.detail){suppressClick.current=false;event.preventDefault();event.stopPropagation();}}}
    onKeyDown={event=>{if(event.key==='Escape'&&!warning&&selected){clearPointer();setSelected('');report('Move canceled.');}}}>
    <ChestPackboardHeader tier="Gold" {...{detail,onPause,onBingo,playtest}} headingRef={heading} salvage={salvage?.scene}/>

    <div className="cpb-board">
      <section className="cpb-panel cpb-reveal" data-cpb-drop="chest" data-target={hover==='chest'}
        aria-labelledby="cpb-drag-loot">
        <h2 id="cpb-drag-loot" className="field-ink field-ink--paper">{salvage?'Recovered supplies':'Revealed contents'}</h2>
        <p className="cpb-loot-guide">Drag loot into a slot or onto a squadmate.</p>
        <div className="cpb-loot-window">
          {grouped.length===0?<div className="cpb-chest-empty">
            {!salvage&&<img src="/images/wayside-cache/gold-open.webp" alt="" draggable={false}/>}
            <strong>{salvage?'All finds assigned':'Chest empty in this draft'}</strong>
            <p>{salvage?'Drag recovered items back here to leave them at the site.':'Drag packed chest loot back here to leave it behind.'}</p>
          </div>:<ul className="cpb-loot-list" tabIndex={0} aria-label={salvage?'Unassigned recovered supplies':'Loot still in the chest'}>
            {grouped.map(keys=>{
              const {token}=model.units[keys[0]], item=fieldPackItem(token), single=keys.length===1, one=keys[0];
              return <li key={token} className="cpb-loot-row" data-gear={item?.equipment?true:undefined}>
                {single ? <button type="button" className="cpb-illustration cpb-drag-art" {...dragProps(one)}
                  aria-label={'Pick up '+label(token)} aria-pressed={selected===one}
                  onClick={()=>select(one)}><Art token={token} scene={salvage?.scene}/></button>
                  : <span className="cpb-illustration"><Art token={token} scene={salvage?.scene}/></span>}
                <div className="cpb-loot-copy">
                  <h3 className="field-ink field-ink--red">{label(token)}{!single&&<span className="cpb-quantity">×{keys.length}</span>}</h3>
                  {item?.equipment&&<p>Armory copies owned: <strong>{armory[item.id]??0}</strong></p>}
                  {item?.fieldPassive&&<p className="cpb-passive">{item.fieldPassive.description}</p>}
                  <div className="cpb-loot-targets">
                    {keys.map((key,i)=><label key={key}>
                        {!single&&<button type="button" {...dragProps(key)} aria-pressed={selected===key}
                          aria-label={'Pick up '+label(token)+', unit '+(i+1)} onClick={()=>select(key)}>↕ {i+1}</button>}
                        <select aria-label={'Carrier for '+label(token)+(single?'':', unit '+(i+1))}
                          value="" onChange={event=>{
                            const id=event.target.value;if(id)update(key,{kind:'pack',actor:id},true);
                          }}>
                          <option value="">Choose carrier</option>
                          {actors.filter(person=>person.hp>0).map(person=><option key={person.id} value={person.id}>{person.name}</option>)}
                        </select>
                      </label>)}
                  </div>
                </div>
              </li>;
            })}
          </ul>}
        </div>
        <div className="cpb-loot-count" aria-live="polite">{summary.left} {salvage?'unassigned':'still in chest'} · {summary.collected} assigned to packs</div>
        {selectedUnit?.owner===null&&unitLocation(draft,selected)&&<button type="button" className="cpb-return-loot"
          onClick={()=>update(selected,{kind:'chest'},true)}>{salvage?'Return selected loot to salvage':'Return selected loot to chest'}</button>}
      </section>
      <section className="cpb-panel cpb-pack" aria-labelledby="cpb-drag-current" data-cpb-drop={actor?'pack':undefined} data-actor={actor?.id}>
        <h2 id="cpb-drag-current" className="field-ink field-ink--paper">{actor?first(actor.name)+'’s pack':'Carrier pack'}</h2>
        <p className="cpb-pack-status field-ink field-ink--state" data-state={actor?'ready':'waiting'}>
          {actor?slots.filter(Boolean).length+'/'+slots.length+' occupied':'Choose a conscious carrier'}</p>
        {actor&&<div className="cpb-slot-grid" role="group" aria-label={actor.name+'’s pack slots'} data-capacity={slots.length}>
          {slots.map((key,i)=>{
            const unit=model.units[key], name=unit&&label(unit.token);
            return <button key={i} type="button" className={'cpb-slot'+(!unit?' cpb-empty':'')}
              data-cpb-drop="pack" data-actor={active} data-slot={i} data-target={hover===active+':'+i}
              data-incoming={unit?.owner===null} data-picked={selected===key&&!!key}
              aria-label={'Slot '+(i+1)+': '+(name||'Empty')}
              aria-pressed={unit?key===selected:undefined}
              onClick={()=>{if(selected&&selected!==key)update(selected,{kind:'pack',actor:active,index:i},true);else if(key)select(key);}}
              {...dragProps(key)}>
              {unit?<><Art token={unit.token} scene={unit.owner===null?salvage?.scene:null}/><span className="cpb-slot-name">{name}</span>
                {unit.owner===null&&<span className="cpb-drop-tag">{salvage?'Salvage':'Chest'}</span>}</>:<><b aria-hidden="true">+</b> Empty</>}
            </button>;
          })}
        </div>}
        <div className="cpb-pack-note"><p>Drag within a pack to reorder.</p><p>Drop onto another squadmate to hand off a supply.</p></div>
        {draft.discarded.length>0&&<div className="cpb-discard-tray" aria-label="Marked to leave behind">
          <strong>Marked to leave</strong>{draft.discarded.map(key=><button key={key} type="button"
            onClick={()=>update(key,{kind:'pack',actor:model.units[key].owner})}>Undo {label(model.units[key].token)}</button>)}
        </div>}
      </section>
      <section className="cpb-panel cpb-crew" aria-labelledby="cpb-drag-squad">
        <h2 id="cpb-drag-squad" className="field-ink field-ink--paper">Squad packs</h2>
        <div className="cpb-carriers" role="group" aria-label="Inspect or hand off to a squadmate">
          {actors.map(person=>{
            const pack=draft.packs[person.id], used=pack?.filter(Boolean).length ?? 0, free=(pack?.length ?? 0)-used;
            return <button type="button" key={person.id} className="cpb-carrier" data-cpb-drop={pack?'pack':undefined}
              data-actor={person.id} data-target={hover===person.id+':all'} aria-pressed={active===person.id} disabled={!pack}
              aria-label={(selected?'Place selected in ':'View ')+person.name+'’s pack, '+(pack?free+' free slots':'knocked out')}
              onClick={()=>{if(selected)update(selected,{kind:'pack',actor:person.id},true);else setActive(person.id);}}>
              <span className="cpb-portrait"><FieldConditionPortrait run={run} person={person}/></span>
              <span className="cpb-carrier-copy"><strong className="field-ink field-ink--red">{person.name}</strong>
                <span>{pack?(free?free+' free · '+used+'/'+pack.length:<><b className="field-ink field-ink--gold">Full</b> · {used}/{pack.length}</>):'Knocked out'}</span>
              </span>
            </button>;
          })}
        </div>
        <p className="cpb-one-carrier">Pick up and place by click or keyboard, too.</p>
      </section>
    </div>
    <footer className="cpb-footer">
      <div className="cpb-drag-status" data-error={feedback.error} aria-live="polite" aria-atomic="true">
        <span>{feedback.text||(salvage?salvage.hint:'Drop outside the chest and packs to discard. Nothing moves until you confirm.')}</span>
        {selectedUnit&&unitLocation(draft,selected)&&<button type="button" onClick={event=>discard(selected,event.currentTarget)}>Discard selected</button>}
        {summary.changed&&<button type="button" onClick={()=>{setDraft(model.initial);setSelected('');report('Pack changes reset.');}}>Reset changes</button>}
      </div>
      <div className="cpb-actions">
        <button type="button" onClick={salvage?.onBack||onLeave}>
          {salvage?'Back to salvage':summary.changed?'Leave without changes':'Leave all contents'}</button>
        <button type="button" className="cpb-confirm" disabled={salvage?!summary.collected:!summary.changed} onClick={save}>{confirmLabel}</button>
      </div>
    </footer>
    {ghost&&<span aria-hidden="true" className="cpb-drag-ghost" style={{left:ghost.x,top:ghost.y}}>
      <Art token={model.units[ghost.key].token} scene={model.units[ghost.key].owner===null?salvage?.scene:null}/>{label(model.units[ghost.key].token)}
    </span>}
    {warning&&<DiscardDialog unit={warning} salvage={!!salvage} onCancel={()=>closeWarning(false)} onConfirm={()=>closeWarning(true)}/>}
  </section>;
}
