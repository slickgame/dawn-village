import React from 'react';
import {ShrineSealArt,ShrineSealBrand,ShrineSealFrame,ShrineSealTitle} from './ShrineSealDecision.jsx';
import {treasureArtSrc} from './TreasureArt.jsx';
import './shrine-seal-reveal.css';

const CAPTIONS={
  approach:'Unlocking chest',
  turn:'Unlocking chest',
  release:'Seal released',
  opened:'Chest opened',
  handoff:'Chest opened',
};
const EMBERS=[
  [-50,-32],[-37,-61],[-22,-45],[-7,-73],[9,-59],[26,-51],
  [38,-66],[56,-34],[-62,-17],[64,-19],[-26,-71],[21,-79],
];

export default function ShrineSealReveal({tier,phase,duration,titleId,skipRef,onKeyDown,onSkip,unlocked=false}) {
  const caption = unlocked && (phase === 'approach' || phase === 'turn') ? 'Opening chest' : CAPTIONS[phase];
  return <section className="wayside-shell shrine-seal ss-reveal" data-kind="chest" data-style="shrine"
    data-tier={tier.toLowerCase()} data-phase={phase} style={{'--ss-duration':duration+'ms'}}
    role="dialog" aria-modal="true" aria-labelledby={titleId} onKeyDown={onKeyDown}>
    <header className="ss-mast">
      <ShrineSealBrand/>
      <button className="ss-reveal-skip" type="button" ref={skipRef} onClick={onSkip}>Skip animation <span aria-hidden="true">»</span></button>
    </header>
    <ShrineSealTitle heading={tier+' Chest'} status={caption} titleId={titleId}
      accessibleTitle={'Opening the '+tier+' Chest'}/>
    <ShrineSealArt tier={tier} opening>
      <div className="ss-unlock-wash"/>
      <div className="ss-lock-spark"/>
      {!unlocked && <div className="ss-ritual-key"><img src={treasureArtSrc(tier,'key')} alt="" draggable={false}/></div>}
      <div className="ss-ember-field">
        {EMBERS.slice(0,tier==='Bronze'?5:tier==='Silver'?8:12).map(([x,y],i)=>
          <i key={i} style={{'--ember-x':x+'cqw','--ember-y':y+'cqh','--ember-delay':(i%4)*30+'ms'}}/>)}
      </div>
    </ShrineSealArt>
    <footer className="ss-reveal-footer">
      <div className="ss-reveal-ticket">
        <ShrineSealFrame kind="dock"/>
        {!unlocked && <img src={treasureArtSrc(tier,'key')} alt="" draggable={false}/>}
        <span>{unlocked ? 'No key required' : `1 ${tier} Key spent`}</span>
      </div>
    </footer>
  </section>;
}
