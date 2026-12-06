import React,{useEffect,useRef,useState} from 'react';
import DawnVillageCrest from './DawnVillageCrest.jsx';
import GoldChestDragBoard from './GoldChestDragBoard.jsx';
import {commitSalvageDragBoard} from './goldChestDragState.js';
import FieldSalvageCarousel from './FieldSalvageCarousel.jsx';
import {fieldPackItem} from './cacheEquipment.js';
import {chestItemArt} from './chestItemArt.js';
import {fieldSalvageItemArt} from './fieldSalvage.js';
import './field-salvage.css';
import './field-salvage-concept.css';

export default function FieldSalvage({run,state,find,scene,contents,actors,armory,needed,
  error,onCommit,onLeave,onPause,onBingo}) {
  const heading=useRef(null), packButton=useRef(null);
  const [decision,setDecision]=useState('');
  const [plan,setPlan]=useState(null);
  const [boardOpen,setBoardOpen]=useState(false);
  const [planError,setPlanError]=useState('');
  const concept=scene.look==='containment-cel';
  useEffect(()=>{ heading.current?.focus({preventScroll:true}); },[]);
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
  const packLabel=needed===1?'Pack item':'Pack contents';
  const leaveLabel=needed===1?'Leave item':'Leave contents';
  const canContinue=decision==='leave'||(decision==='collect'&&!!plan);
  const editPlan=()=>{
    setPlanError('');
    setBoardOpen(true);
  };
  const closeBoard=()=>{
    setBoardOpen(false);
    requestAnimationFrame(()=>packButton.current?.focus({preventScroll:true}));
  };
  function reviewPlan(draft,summary) {
    const result=commitSalvageDragBoard(run,find.id,draft);
    if (!result.ok) return result.reason;
    if (!concept) {
      onCommit(result.run);
      return;
    }
    setPlan({draft,...summary});
    setDecision('collect');
    closeBoard();
  }
  function finish() {
    if (!canContinue) return;
    if (decision==='leave') {
      onLeave();
      return;
    }
    const result=commitSalvageDragBoard(run,find.id,plan.draft);
    if (result.ok) onCommit(result.run);
    else {
      setPlan(null);
      setDecision('');
      setPlanError(result.reason);
    }
  }
  const tools=<div className="fsv-tools" aria-label="Mission controls">
    <button type="button" onClick={onPause}>Pause mission</button>
    {onBingo && <button type="button" onClick={onBingo}>Bingo Book</button>}
  </div>;
  return <><main className={'fsv'+(concept?' fsv-concept':'')} data-look={scene.look} aria-labelledby="fsv-title" hidden={boardOpen}>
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
        {(planError||error) && <p className="fsv-error" role="alert">{planError||error}</p>}
        <div className="fsv-actions">
          <button type="button" aria-pressed={concept?decision==='leave':undefined} onClick={()=>{
            if (!concept) {onLeave();return;}
            setPlanError('');
            setPlan(null);
            setDecision('leave');
          }}>{leaveLabel}</button>
          <button type="button" ref={packButton} className={concept?undefined:'fsv-primary'}
            aria-pressed={concept?decision==='collect':undefined}
            onClick={editPlan}>{packLabel}</button>
        </div>
      </section>
    </div>
    {concept ?
      <footer className="fsv-concept-footer">
        <div className="fsv-staged">
          <p role="status">{decision==='collect'&&plan
            ? `Pack ${plan.collected}${plan.left?` · Leave ${plan.left}`:''}`
            : decision==='leave' ? 'Leave the find at the containment site' : ''}</p>
          {decision==='collect' && <button type="button" className="fsv-change-carrier" onClick={editPlan}>Edit packs</button>}
        </div>
        <button type="button" className="fsv-continue" disabled={!canContinue}
          aria-describedby={canContinue?undefined:'fsv-continue-hint'} onClick={finish}>Continue Mission</button>
        <span id="fsv-continue-hint" hidden>Choose to pack or leave the find before continuing.</span>
      </footer>
      : <footer className="fsv-footer"><span>Next</span>{scene.next} <span aria-hidden="true">→</span></footer>}
  </main>
    {boardOpen&&<GoldChestDragBoard {...{run,state,find,armory,actors}} detail={find.salvagePlaytest||scene.source}
      playtest={!!find.salvagePlaytest}
      onPause={onPause} onBingo={onBingo} salvage={{scene,draft:plan?.draft,onBack:closeBoard,onApply:reviewPlan,
        confirmLabel:concept?'Use packing plan':'Confirm packing',
        hint:concept?'Assign what you want to keep. Nothing moves until you choose Continue Mission.':
          'Assign what you want to keep. Nothing moves until you confirm.'}}/>}
  </>;
}
