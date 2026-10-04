import React from 'react';
import { controlLands } from './summonArt.js';

// A presentation-only stroke follows measured art anchors, never the HUD or rules.
export default function SummonEffect({kind, beat, phase, from, to, timing}) {
  if (!from || !to || !['release','impact','recover'].includes(phase)) return null;
  const landed=controlLands(beat), wrap=phase==='impact'&&landed&&beat.bind&&['Tongue Snare','Constricting Coil'].includes(beat.action);
  if(kind==='coil'&&!wrap)return null;
  const dx=to.x-from.x,dy=to.y-from.y;
  const curve=`M ${from.x} ${from.y} Q ${from.x+dx*.48} ${from.y+dy*.48+Math.min(25,Math.abs(dx)*.08)} ${to.x} ${to.y}`;
  return <svg className={`dv86-summon-fx ${kind} phase-${phase}`} data-summon-effect={kind} data-summon-recipient={beat.targetId} data-summon-wrap={!!wrap} aria-hidden="true">
    {kind==='tongue'&&<g className="dv86-tongue" style={{'--travel':`${timing.travel}ms`}}>
      <path d={curve} pathLength="1" className="outline"/><path d={curve} pathLength="1" className="core"/>
    </g>}
    {wrap&&<g className="dv86-wrap" transform={`translate(${to.x} ${to.y+5})`}>
      {[-13,0,13].map(y=><g key={y}><ellipse cy={y} rx="28" ry="9" className="outline"/><ellipse cy={y} rx="28" ry="9" className="core"/></g>)}
    </g>}
  </svg>;
}
