import React from 'react';
import { EFFECT_PROFILES } from './combatEffectProfiles.js';

// Small, code-native silhouettes. No new character images or sprite sheets.
export function EffectGlyph({ kind }) {
  let shape;
  switch (kind) {
    case 'fire': shape = <>
      <path className="jfx-shade" d="M5 29 40 35 30 12 63 28 80 34Q99 48 81 66L56 78 37 64 7 72 25 49Z"/>
      <path className="jfx-color" d="M21 37 57 42 48 24Q86 32 89 48Q86 66 57 69L33 58 52 53Z"/>
      <path className="jfx-core" d="M48 42Q76 39 81 49Q75 62 53 58L62 50Z"/>
    </>; break;
    case 'water': shape = <>
      <path className="jfx-shade" d="M8 50Q43 20 67 25Q96 28 94 50Q89 77 66 75Q42 73 8 50Z"/>
      <path className="jfx-color" d="M16 49Q57 24 75 33Q93 40 83 59Q66 75 16 49Z"/>
      <path className="jfx-line" d="M34 43Q64 32 78 40M24 57Q57 72 78 64"/>
    </>; break;
    case 'wind': shape = <>
      <path className="jfx-color" d="M30 3Q113 44 33 97Q76 50 30 3Z"/>
      <path className="jfx-core" d="M46 13Q99 49 48 86Q79 48 46 13Z"/>
      <path className="jfx-line" d="M15 21 38 30M6 50H41M13 77 39 68"/>
    </>; break;
    case 'lightning': shape = <>
      <path className="jfx-shade" d="M2 43 35 39 26 20 73 42 64 25 98 52 62 58 72 80 26 57 33 72Z"/>
      <path className="jfx-bolt" d="M4 47 36 44 31 31 76 53 65 40 95 52M51 43 57 25 75 18M39 54 48 77 32 82"/>
    </>; break;
    case 'earth': shape = <>
      <path className="jfx-shade" d="M8 92 19 47 34 60 52 4 70 61 84 40 95 92Z"/>
      <path className="jfx-color" d="M20 87 26 53 36 68 52 13 59 86Z"/>
      <path className="jfx-core" d="M52 13 57 83 67 63Z"/>
      <path className="jfx-line" d="m17 94 24-5 25 4 27-2"/>
    </>; break;
    case 'genjutsu': shape = <>
      <ellipse className="jfx-orbit" cx="50" cy="50" rx="41" ry="18"/>
      <ellipse className="jfx-orbit" cx="50" cy="50" rx="18" ry="41"/>
      <path className="jfx-line" d="M18 50Q50 16 82 50Q50 84 18 50Z"/>
      <circle className="jfx-core" cx="50" cy="50" r="8"/>
    </>; break;
    case 'smoke': shape = <>
      <path className="jfx-shade" d="M15 78Q-2 63 17 48Q9 17 38 21Q62 1 74 30Q100 26 93 53Q108 77 79 85Q63 102 44 83Q28 96 15 78Z"/>
      <path className="jfx-color" d="M19 62Q4 45 28 41Q25 16 49 29Q70 12 76 41Q99 44 83 65Q77 87 54 72Q30 86 19 62Z"/>
    </>; break;
    case 'guard': shape = <>
      <path className="jfx-shade" d="M50 6 86 21 80 65 50 94 20 65 14 21Z"/>
      <path className="jfx-outline" d="M50 13 79 25 74 62 50 85 26 62 21 25Z"/>
      <path className="jfx-line" d="m33 48 12 12 24-26"/>
    </>; break;
    case 'heal': shape = <>
      <circle className="jfx-orbit" cx="50" cy="50" r="36"/>
      <path className="jfx-color" d="M40 24H60V40H76V60H60V76H40V60H24V40H40Z"/>
      <path className="jfx-line" d="M50 33V67M33 50H67"/>
    </>; break;
    case 'weapon': shape = <>
      <path className="jfx-shade" d="M13 42H47L97 50 47 58H13Z"/>
      <path className="jfx-core" d="M45 44 91 50H45Z"/>
      <path className="jfx-line" d="M6 37H27M2 61H26"/>
    </>; break;
    case 'melee': shape = <>
      <path className="jfx-color" d="m49 8 9 26 29-17-17 29 25 7-28 9 14 26-26-18-13 24-2-29-32 8 25-22-20-21 29 11Z"/>
      <path className="jfx-core" d="m48 31 9 16 18 5-18 5-9 15-4-17-15-8 16-2Z"/>
    </>; break;
    default: shape = <>
      <circle className="jfx-shade" cx="53" cy="50" r="30"/>
      <circle className="jfx-color" cx="57" cy="48" r="22"/>
      <circle className="jfx-core" cx="59" cy="45" r="11"/>
      <path className="jfx-line" d="M6 35H28M2 50H23M10 66H29"/>
    </>;
  }
  return <svg className="jfx-glyph" viewBox="0 0 100 100" focusable="false" aria-hidden="true">{shape}</svg>;
}

const PARTICLES = [
  [0, -45, -15], [35, -28, 30], [48, 12, 65], [20, 43, 110],
  [-24, 39, 155], [-47, 6, 210], [-29, -33, 260]
];

export default function JutsuEffect({ kind = 'chakra', phase, point, end, duration = 300, strong = false, guard = false }) {
  const profile = EFFECT_PROFILES[kind] || EFFECT_PROFILES.chakra;
  const dx = end ? end.x - point.x : 0, dy = end ? end.y - point.y : 0;
  const style = {
    left: point.x, top: point.y, '--jfx-color': profile.color, '--jfx-core': profile.core,
    '--jfx-shade': profile.shade, '--jfx-duration': `${duration}ms`,
    '--jfx-dx': `${dx}px`, '--jfx-dy': `${dy}px`, '--jfx-angle': `${Math.atan2(dy, dx) * 180 / Math.PI}deg`
  };
  return <span className={`jfx jfx-${phase} jfx-${kind}${strong ? ' jfx-strong' : ''}${guard ? ' jfx-defensive' : ''}`} style={style} aria-hidden="true">
    <span className="jfx-ring"/>
    <span className="jfx-mark"><EffectGlyph kind={kind}/></span>
    {(phase === 'disrupt' || phase === 'impact' || phase === 'self' || phase === 'charge') && PARTICLES.map(([x,y,angle],i) =>
      <i key={i} className="jfx-particle" style={{ '--px': `${x}px`, '--py': `${y}px`, '--pa': `${angle}deg`, '--pi': i }}/>
    )}
  </span>;
}

export function GroundTrail({ from, to, duration }) {
  return <>{[.16, .38, .62, .86].map((fraction, i) =>
    <span key={i} className="jfx-ground-step" style={{
      left: from.x + (to.x - from.x) * fraction, top: from.y + (to.y - from.y) * fraction,
      '--ground-delay': `${duration * i / 4}ms`, '--ground-duration': `${duration}ms`
    }}><EffectGlyph kind="earth"/></span>
  )}</>;
}

export function CoverLink({ from, to, duration = 480 }) {
  const dx = to.x - from.x, dy = to.y - from.y;
  return <svg className="jfx-cover-link" style={{ '--jfx-duration': `${duration}ms` }} aria-hidden="true">
    <path d={`M ${from.x} ${from.y} Q ${from.x + dx * .5} ${from.y + dy * .5 - 48} ${to.x} ${to.y}`}/>
    <circle cx={from.x} cy={from.y} r="5"/>
  </svg>;
}
