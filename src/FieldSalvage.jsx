import React,{useEffect,useRef} from 'react';
import DawnVillageCrest from './DawnVillageCrest.jsx';
import FieldPortrait from './FieldPortrait.jsx';
import {fieldPackItem} from './cacheEquipment.js';
import {chestItemArt} from './chestItemArt.js';
import {fieldSalvageItemArt} from './fieldSalvage.js';
import './field-salvage.css';

export default function FieldSalvage({run,scene,contents,actors,actor,freeSpace,needed,room,pack,discard,freed,
  ready,error,onSelect,onDiscard,onCollect,onLeave,onPause,onBingo}) {
  const heading=useRef(null);
  useEffect(()=>{ heading.current?.focus({preventScroll:true}); },[]);
  const shortfall=Math.max(0,needed-room-freed);
  const rows=Object.entries(contents).filter(([,n])=>n>0);
  const slots=needed===1?'1 pack slot':needed+' pack slots';
  return <main className="fsv" data-look={scene.look} aria-labelledby="fsv-title">
    <header className="fsv-mast">
      <div className="fsv-brand"><DawnVillageCrest width="72" height="50"/><span>Dawn Village</span></div>
      <h1 id="fsv-title" className="fsv-paper" ref={heading} tabIndex={-1}>Field Salvage</h1>
      <div className="fsv-tools" aria-label="Mission controls">
        <button type="button" onClick={onPause}>Pause mission</button>
        {onBingo && <button type="button" onClick={onBingo}>Bingo Book</button>}
      </div>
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
        <div className="fsv-items">
          {rows.map(([id,count])=> {
            const item=fieldPackItem(id);
            const art=fieldSalvageItemArt(scene,id) || chestItemArt(id,item?.equipment?item.art:null);
            return <article key={id} className="fsv-item" data-item={id}>
              {art ? <img src={art} alt="" draggable={false}/>
                : <span className="fsv-fallback" aria-hidden="true">◇</span>}
              <h3>{item?.label||id} <span>×{count}</span></h3>
            </article>;
          })}
          <span className="fsv-source">{scene.source}</span>
        </div>
        <div className="fsv-packing">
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
        </div>
        {error && <p className="fsv-error" role="alert">{error}</p>}
        <div className="fsv-actions">
          <button type="button" onClick={onLeave}>{needed===1?'Leave item':'Leave contents'}</button>
          <button type="button" className="fsv-primary" onClick={onCollect} disabled={!ready}>
            {freed?'Swap and pack':needed===1?'Pack item':'Pack contents'}
          </button>
        </div>
      </section>
    </div>
    <footer className="fsv-footer"><span>Next</span>{scene.next} <span aria-hidden="true">→</span></footer>
  </main>;
}
