import {chartedPosition,chartedTile,REED_ISLET_BATTLEFIELD_ID} from './chartedBattlefield.js';

// Authored encounter facts only. No random weather or silent campaign mutation.
export function fireEnvironment(input={}){return {...input,rain:['rain','heavy'].includes(input?.rain)?input.rain:'none',wind:input?.wind==='gusty'?'gusty':'calm',waterBands:[...new Set((Array.isArray(input?.waterBands)?input.waterBands:[]).filter(b=>['Front','Mid','Back'].includes(b)))]};}
export function fireIntensity(state,band){const e=fireEnvironment(state?.environment);if(e.waterBands.includes(band))return 0;return (e.rain==='heavy'?.5:e.rain==='rain'?.75:1)*(e.wind==='gusty'?1.15:1);}
export function fireDurationLoss(state){const e=fireEnvironment(state?.environment);return e.rain!=='none'||e.wind==='gusty'?1:0;}
export function fireEnvironmentRead(state){const e=fireEnvironment(state?.environment);return `Fire environment: ${e.rain==='none'?'dry':e.rain+' rain'}, ${e.wind} wind${e.waterBands.length?'; standing water: '+e.waterBands.join(', '):''}. Authored working intensity/duration modifiers.`;}
// Tile-specific exception for the isolated charted Reed encounter.
export function reedIsletShallows(state,target){
 return state?.chartedBattlefield?.id===REED_ISLET_BATTLEFIELD_ID&&!!target?.id&&
  chartedTile(state,chartedPosition(state,target.id))==='water';
}
