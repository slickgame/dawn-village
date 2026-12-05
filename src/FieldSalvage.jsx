import React,{useEffect,useRef,useState} from 'react';
import DawnVillageCrest from './DawnVillageCrest.jsx';
import FieldPortrait from './FieldPortrait.jsx';
import FieldSalvageCarousel from './FieldSalvageCarousel.jsx';
import {fieldPackItem} from './cacheEquipment.js';
import {chestItemArt} from './chestItemArt.js';
import {fieldSalvageItemArt} from './fieldSalvage.js';
import './field-salvage.css';
import './field-salvage-concept.css';

export default function FieldSalvage({run,scene,contents,actors,actor,freeSpace,needed,room,pack,discard,freed,
  ready,error,onSelect,onDiscard,onCollect,onLeave,onPause,onBingo}) {
  const heading=useRef(null), picker=useRef(null);
  const [decision,setDecision]=useState('');
  const concept=scene.look==='containment-cel';
  useEffect(()=>{ heading.current?.focus({preventScroll:true}); },[]);
  const shortfall=Math.max(0,needed-room-freed);
  const rows=Object.entries(contents).filter(([,n])=>n>0);
  const slides=rows.map(([id,count])=>{
    const item=fieldPackItem(id);
    const name=item?.label||id;
    const art=fieldSalvageItemArt(scene,id)||chestItemArt(id,item?.equipment?item.art:null);
    return {id,label:`${name} ×${count}`,card:<article className="fsv-item" data-item={id}>
      {art ? <img src={art} alt="" draggable={false}/>
        : <span className="fsv-fallback" aria-hidden="true">◇</span>}
      <h3>{name} <span>×{count}</span></h3>
    </article>};
  });
  const slots=needed===1?'1 pack slot':needed+' pack slots';
  const packLabel=needed===1?'Pack item':'Pack contents';
  const leaveLabel=needed===1?'Leave item':'Leave contents';
  const canContinue=decision==='leave'||(decision==='collect'&&ready);
  const packing=<div className="fsv-packing">
    <div className="fsv-choose-line"><h3 id="fsv-carriers">Choose a carrier</h3><span>{slots}</span></div>
    {actors.length>0 ? <div className="fsv-roster" role="group" aria-labelledby="fsv-carriers">
      {actors.map(person=>{
        const free=Math.max(0,freeSpace(person.id));
        return <button type="button" key={person.id} aria-pressed={actor?.id===person.id}
          aria-label={person.name+', '+(free?free+' free slots':'pack full')} onClick={()=>onSelect(person.id)}>
          <FieldPortrait run={run} actorId={person.id} name={person.name}/>
          <span><strong>{person.name}</strong><small>{free?free+' free':'Pack full'}</small></span>
        </button>;
      })}
    </div> : <p className="fsv-pack-note">No squadmate can carry the find.</p>}
    {!actor && actors.length>0 && <p className="fsv-pack-note">Select an available squadmate.</p>}
    {actor && <p className="fsv-pack-note" aria-live="polite">{shortfall
      ? `Make room for ${shortfall} ${shortfall===1?'slot':'slots'}, or choose another carrier.`
      : freed ? 'The marked supplies will be left behind when you pack this find.'
        : `${actor.name} can carry this find.`}</p>}
    {actor && Object.values(pack).some(n=>n>0) &&
      <details className="fsv-room" key={actor.id} open={room<needed||undefined}>
        <summary>Manage pack space</summary>
        <div className="fsv-packed-items">
          {Object.entries(pack).filter(([,n])=>n>0).map(([id,n])=>{
            const name=fieldPackItem(id)?.label||id;
            return <label key={id}><span>{name} ×{n}</span><span>Leave <input type="number" min="0" max={n}
              value={discard[id]||0} aria-label={'Leave '+name} onChange={e=>onDiscard(id,n,e.target.value)}/></span></label>;
          })}
        </div>
      </details>}
  </div>;

  function openCarrierPicker() {
    // Editing the destination or swap clears the staged choice. Closing the
    // dialog without applying can never commit a different carrier or discard.
    setDecision('');
    if (!picker.current?.open) picker.current?.showModal();
  }
  function stagePack() {
    if (ready&&!freed) setDecision('collect');
    else openCarrierPicker();
  }
  function finish() {
    if (!canContinue) return;
    if (decision==='collect') onCollect();
    else onLeave();
  }
  const tools=<div className="fsv-tools" aria-label="Mission controls">
    <button type="button" onClick={onPause}>Pause mission</button>
    {onBingo && <button type="button" onClick={onBingo}>Bingo Book</button>}
  </div>;
  return <main className={'fsv'+(concept?' fsv-concept':'')} data-look={scene.look} aria-labelledby="fsv-title">
    <header className="fsv-mast">
      <div className="fsv-brand"><DawnVillageCrest width="72" height="50"/><span>Dawn Village</span></div>
      <h1 id="fsv-title" className="fsv-paper" ref={heading} tabIndex={-1}>Field Salvage</h1>
      {concept ? <details className="fsv-mast-side"><summary className="fsv-outcome-stamp" aria-label="Battle resolved, mission controls">Battle Resolved</summary>{tools}</details> : tools}
    </header>
    <div className="fsv-board">
      <figure className="fsv-scene" data-look={scene.look}>
        <img className="fsv-backdrop" src={scene.backdrop} alt={scene.alt} draggable={false}/>
        {scene.support && <img className="fsv-support" src={scene.support} alt={scene.supportAlt} draggable={false}/>}
        {scene.subject && <img className="fsv-subject" src={scene.subject} alt={scene.subjectAlt} draggable={false}/>}
        <figcaption>
          <span>Battle resolved</span>
          <h2>{scene.title}</h2>
          <p>{scene.description}</p>
        </figcaption>
      </figure>
      <section className="fsv-panel" aria-labelledby="fsv-rewards">
        <h2 className="fsv-paper" id="fsv-rewards">Recovered Supplies</h2>
        <div className="fsv-items" data-item-count={rows.length}>
          {slides.length>1 ? <FieldSalvageCarousel slides={slides}/> : slides[0]?.card}
          {concept ? <div className="fsv-source-rule"><span className="fsv-source">{scene.source}</span></div>
            : <span className="fsv-source">{scene.source}</span>}
        </div>
        {!concept && packing}
        {error && <p className="fsv-error" role="alert">{error}</p>}
        {concept ? <div className="fsv-actions">
          <button type="button" aria-pressed={decision==='leave'} onClick={()=>setDecision('leave')}>{leaveLabel}</button>
          <button type="button" aria-pressed={decision==='collect'} onClick={stagePack}>{packLabel}</button>
        </div> : <div className="fsv-actions">
          <button type="button" onClick={onLeave}>{leaveLabel}</button>
          <button type="button" className="fsv-primary" onClick={onCollect} disabled={!ready}>{freed?'Swap and pack':packLabel}</button>
        </div>}
      </section>
    </div>
    {concept ? <>
      <footer className="fsv-concept-footer">
        <div className="fsv-staged">
          <p role="status">{decision==='collect'&&actor ? `Pack with ${actor.name}${freed?' · Swap '+freed:''}`
            : decision==='leave' ? 'Leave the find at the containment site' : ''}</p>
          {decision==='collect' && <button type="button" className="fsv-change-carrier" onClick={openCarrierPicker}>Change carrier</button>}
        </div>
        <button type="button" className="fsv-continue" disabled={!canContinue}
          aria-describedby={canContinue?undefined:'fsv-continue-hint'} onClick={finish}>Continue Mission</button>
        <span id="fsv-continue-hint" hidden>Choose to pack or leave the find before continuing.</span>
      </footer>
      <dialog ref={picker} className="fsv-carrier-picker" aria-labelledby="fsv-picker-heading">
        <h2 className="fsv-paper" id="fsv-picker-heading">Make room in a pack</h2>
        <p>No supplies move until you continue the mission.</p>
        {packing}
        <div className="fsv-actions">
          <button type="button" onClick={()=>picker.current?.close()}>Cancel</button>
          <button type="button" className="fsv-primary" disabled={!ready} onClick={()=>{
            setDecision('collect');
            picker.current?.close();
          }}>{freed?'Set up swap':'Use this carrier'}</button>
        </div>
      </dialog>
    </> : <footer className="fsv-footer"><span>Next</span>{scene.next} <span aria-hidden="true">→</span></footer>}
  </main>;
}
