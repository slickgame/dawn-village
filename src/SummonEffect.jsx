import React from 'react';
import { controlLands } from './summonArt.js';

// A presentation-only stroke follows measured art anchors, never the HUD or rules.
export default function SummonEffect({kind, beat, phase, from, to, timing}) {
  if (!from || !to || !['release','impact','recover'].includes(phase)) return null;
  if(['regeneration','barrier','barrier-hit','cleanse','protect','intercept','rush','riposte'].includes(kind))return <svg className={`dv86-summon-fx dv88-support-fx ${kind} phase-${phase}`} data-summon-effect={kind} data-summon-recipient={beat.targetId} aria-hidden="true">
    <g transform={`translate(${to.x} ${to.y})`}>
      {['barrier','barrier-hit','protect','intercept'].includes(kind)&&<path className="dv88-shield" d="M 0 -46 Q 23 -31 37 -30 L 32 10 Q 22 33 0 46 Q -22 33 -32 10 L -37 -30 Q -23 -31 0 -46 Z"/>}
      {['regeneration','cleanse'].includes(kind)&&<g className="dv88-sustain">{[-24,0,24].map((x,i)=><g key={x} transform={`translate(${x} ${i===1?-15:8})`}><path d="M -7 0 H 7 M 0 -7 V 7"/></g>)}<ellipse cy="35" rx="39" ry="12"/></g>}
      {kind==='riposte'&&<path className="dv88-staff" d="M -36 24 L 36 -24"/>}
      {kind==='rush'&&<path className="dv88-rush" d="M -30 -12 L -12 0 L -30 12 M -10 -12 L 8 0 L -10 12"/>}
    </g>
  </svg>;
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
