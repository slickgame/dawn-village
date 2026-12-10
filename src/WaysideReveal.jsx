import React, {useEffect, useId, useRef, useState} from 'react';
import {treasureArtSrc} from './TreasureArt.jsx';
import {chestRevealDirection,SHRINE_REVEAL_BEATS,SHRINE_REVEAL_PHASES,SHRINE_REVEAL_TIMINGS} from './chestOpening.js';
import ShrineSealReveal from './ShrineSealReveal.jsx';
import './wayside-reveal.css';

// Timing is presentation only. The key and the pending find have already
// been saved by the time this theater appears.
const TIER_TIMINGS = {Bronze:1460, Silver:1820, Gold:2180};
const RITUAL_TIMINGS = {Bronze:2320, Silver:2580, Gold:2840};
const RITUAL_PHASES = ['approach','turning','shaking','opened','glowing'];
const RITUAL_BEATS = [.33,.52,.67,.79];
const DIRECTIONS = {
  a:{name:'Sealbreak', captions:['The seal holds.', 'The seal breaks.', 'The chest is open.']},
  b:{name:'Key Ritual'},
  c:{name:'Dawn Spotlight', captions:['Stillness before the dawn.', 'First light breaks through.', 'The chest is open.']},
};
const PARTICLES = [
  [-24,-74, 20], [30,-80,52], [-56,-48,72], [60,-42,36],
  [-78,-18,100], [79,-21,116], [-29,-90,76], [42,-72,118],
  [-63,-57,18], [69,-43,55], [-80,-10,105], [82,-4,80],
  [-10,-96,82], [52,-83,150], [-50,-80,136], [19,-99,110],
];

function reducedMotion() {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function DawnMark({className}) {
  return <svg className={className} aria-hidden="true" viewBox="0 0 60 44" fill="none">
    <path d="M6 37h48M18 34a12 12 0 0 1 24 0M11 19l7 6m12-20v11m19 3-7 6" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round"/>
  </svg>;
}

function Seal({className}) {
  return <svg className={className} aria-hidden="true" viewBox="0 0 200 200" fill="none">
    <circle cx="100" cy="100" r="93" stroke="currentColor" strokeWidth=".6" opacity=".48"/>
    <circle cx="100" cy="100" r="88" stroke="currentColor" strokeWidth="2" strokeDasharray="28 7 1 5 3 6" opacity=".7"/>
    <circle cx="100" cy="100" r="74" stroke="currentColor" strokeWidth=".8" opacity=".54"/>
    <path d="M100 0l4 8-4 8-4-8zm100 100-8 4-8-4 8-4zm-100 100-4-8 4-8 4 8zM0 100l8-4 8 4-8 4z" fill="currentColor"/>
    <path d="M40 40l18 18m84 84 18 18M40 160l18-18m84-84 18-18" stroke="currentColor" strokeWidth=".6"/>
  </svg>;
}

export default function WaysideReveal({find, direction, onComplete}) {
  const tier = Object.hasOwn(TIER_TIMINGS, find?.chestTier) ? find.chestTier : 'Bronze';
  const unlocked = find?.unlocked === true;
  const styleId = chestRevealDirection(direction);
  const shrine = styleId === 'shrine';
  const ritual = styleId === 'b';
  const duration = (shrine ? SHRINE_REVEAL_TIMINGS : ritual ? RITUAL_TIMINGS : TIER_TIMINGS)[tier];
  const {name, captions} = DIRECTIONS[styleId] || {};
  const [motionReduced, setMotionReduced] = useState(reducedMotion);
  const [phase, setPhase] = useState(0);
  const dismissed = useRef(false);
  const skipRef = useRef(null);
  const doneRef = useRef(onComplete);
  const titleId = useId();
  const tierId = tier.toLowerCase();
  const particles = PARTICLES.slice(0, tier === 'Bronze' ? 5 : tier === 'Silver' ? 10 : 16);

  useEffect(() => { doneRef.current = onComplete; }, [onComplete]);
  useEffect(() => {
    const media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    function update(event) { if (event.matches) setMotionReduced(true); }
    media?.addEventListener?.('change', update);
    return () => media?.removeEventListener?.('change', update);
  }, []);

  function finish() {
    if (dismissed.current) return;
    dismissed.current = true;
    doneRef.current?.();
  }

  useEffect(() => {
    if (motionReduced) { finish(); return; }
    skipRef.current?.focus({preventScroll:true});
    const beats = shrine ? SHRINE_REVEAL_BEATS : ritual ? RITUAL_BEATS : [.32,.64];
    const timers = beats.map((fraction,index) => window.setTimeout(() => setPhase(index + 1), duration * fraction));
    const close = window.setTimeout(finish, duration);
    return () => [...timers, close].forEach(id => window.clearTimeout(id));
  }, [motionReduced, shrine, ritual, duration]);

  if (motionReduced) return null;

  const onKeyDown=event=>{
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); finish(); }
    if (event.key === 'Tab') { event.preventDefault(); skipRef.current?.focus(); }
  };
  const onSkip=event=>{ if(event.detail<=1)finish(); };
  if(shrine)return <ShrineSealReveal {...{tier,duration,titleId,skipRef,onKeyDown,onSkip,unlocked}} phase={SHRINE_REVEAL_PHASES[phase]}/>;

  return <section className="wayside-reveal" data-tier={tierId} data-direction={styleId}
    data-phase={(ritual ? RITUAL_PHASES : ['sealed','unlocking','opened'])[phase]} style={{'--wcr-duration':`${duration}ms`}}
    role="dialog" aria-modal="true" aria-labelledby={titleId} onKeyDown={onKeyDown}>
    <div className="wcr-frame" aria-hidden="true"/>
    <div className="wcr-rails" aria-hidden="true"/>
    <header className="wcr-mast">
      <div className="wcr-brand"><DawnMark/><span>Village in the Dawn<small>Field route · Wayside Chest</small></span></div>
      <button type="button" ref={skipRef} onClick={onSkip}>
        Skip animation <span aria-hidden="true">»</span>
      </button>
    </header>
    {ritual ? <h1 className="wcr-sr" id={titleId}>Opening the {tier} Chest</h1> : <div className="wcr-copy">
      <p className="wcr-kicker">{name}</p>
      <h1 id={titleId}><span className="wcr-sr">Opening the </span>{tier} Chest</h1>
      <p className="wcr-caption" aria-hidden="true">{captions[phase]}</p>
    </div>}
    <div className="wcr-stage" aria-hidden="true">
      <div className="wcr-spot"/>
      <div className="wcr-horizon"/>
      <Seal className="wcr-seal"/>
      <div className="wcr-solar"><DawnMark/></div>
      <div className="wcr-reflection"/>
      <div className="wcr-chest">
        <img className="wcr-closed" src={treasureArtSrc(tier,'chest')} alt="" draggable={false}/>
        <img className="wcr-open" src={`/images/wayside-cache/${tierId}-open.webp`} alt="" draggable={false}/>
        {ritual && !unlocked && <div className="wcr-ritual-key">
          <span className="wcr-key-pivot">
            <img className="wcr-key" src={treasureArtSrc(tier,'key')} alt="" draggable={false}/>
          </span>
        </div>}
      </div>
      <div className="wcr-emission"/>
      <div className="wcr-dust">{particles.map(([x,y,delay], index) => <i key={index}
        style={{'--x':`${x}cqw`,'--y':`${y}cqh`,'--delay':`${delay}ms`}}/>)}</div>
    </div>
    {ritual && <div className="wcr-ritual-bloom" aria-hidden="true"/>}
    <footer className="wcr-footer" aria-hidden="true">
      <div className="wcr-ticks">{Array.from({length:tier === 'Gold' ? 3 : tier === 'Silver' ? 2 : 1}, (_, i) => <i key={i}/>)}</div>
      <div className="wcr-track"/>
    </footer>
  </section>;
}
