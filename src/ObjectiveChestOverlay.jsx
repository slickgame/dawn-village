import React, {useEffect, useId, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import WaysideReveal from './WaysideReveal.jsx';
import {RevealedContents} from './ShrineTierChestPacking.jsx';
import {ShrineSealMedallion} from './ShrineSealDecision.jsx';
import {findPackItems} from './cacheEquipment.js';
import './chest-packboard.css';
import './objective-chest-overlay.css';

// A filed chest is saved before any artwork or animation plays. The only
// durable content transfer is the explicit village-storage action.
export default function ObjectiveChestOverlay({flow, onFinishReveal, onStore, onClose}) {
  const dialog = useRef(null);
  const title = useRef(null);
  const [error,setError] = useState('');
  const titleId = useId();
  const contentsId = useId();
  const acquisition = flow.phase === 'acquisition';
  const tier = flow.find.chestTier;

  useEffect(() => {
    if (!acquisition) return;
    const node = dialog.current;
    node?.showModal();
    title.current?.focus({preventScroll:true});
    return () => { if (node?.open) node.close(); };
  }, [acquisition]);

  function store() {
    const result = onStore();
    if (result.ok) onClose();
    else setError(result.reason || 'Unable to add these items to village storage.');
  }

  if (!acquisition) return createPortal(
    <div className="dv14-root objective-chest-reveal">
      <WaysideReveal find={flow.find} direction="shrine" onComplete={onFinishReveal}/>
    </div>,
    document.body,
  );

  return createPortal(
    <dialog ref={dialog} className="objective-chest-dialog chest-packboard" aria-labelledby={titleId}
      onCancel={event => {event.preventDefault(); onClose();}}>
      <header className="objective-chest-heading">
        <ShrineSealMedallion tier={tier}/>
        <div>
          <p>Item acquisition</p>
          <h2 ref={title} id={titleId} tabIndex={-1}>{tier} Chest</h2>
          <span>{flow.missionTitle || 'Additional objective'}</span>
        </div>
      </header>
      <div className="objective-chest-body">
        <RevealedContents items={findPackItems(flow.find)} titleId={contentsId} villageStorage/>
      </div>
      <footer className="objective-chest-footer">
        {error && <p role="alert">{error}</p>}
        <div>
          <button type="button" onClick={onClose}>Review Later</button>
          <button type="button" className="objective-chest-store" onClick={store}>Add to Village Storage</button>
        </div>
      </footer>
    </dialog>,
    document.body,
  );
}
