import React from 'react';
import DawnVillageCrest from './DawnVillageCrest.jsx';
import {ShrineSealMedallion} from './ShrineSealDecision.jsx';
import './chest-packboard.css';
import './field-ink-banners.css';

export default function ChestPackboardHeader({tier,detail,headingRef,onPause,onBingo,playtest=false}) {
  return <>
    <header className="cpb-hero">
      <div className="cpb-brand"><DawnVillageCrest width="31" height="26"/><div><strong>Dawn Village</strong><span>Wayside Chest</span></div></div>
      <ShrineSealMedallion tier={tier} ringTier="Gold"/>
      <nav className="cpb-controls" aria-label="Mission controls">
        {onPause&&<button type="button" onClick={onPause}>Pause mission</button>}
        {onBingo&&<button type="button" onClick={onBingo}>Bingo Book</button>}
      </nav>
      <span className="cpb-banner">Tactical Packboard</span>
    </header>
    <div className="cpb-title">
      <h1 ref={headingRef} tabIndex={-1} className="field-ink field-ink--hero">Inside the {tier} Chest</h1>
      <p className="field-ink field-ink--red">{detail}{playtest&&<><span className="cpb-divider" aria-hidden="true">◆</span>Playtest only</>}</p>
    </div>
  </>;
}
