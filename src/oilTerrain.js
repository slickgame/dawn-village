const bands=['Front','Mid','Back'];
const band=a=>bands.includes(a?.formationBand)?a.formationBand:'Front';
export const oilChoice=a=>({side:['ally','enemy'].includes(a?.toolSideChoice)?a.toolSideChoice:a.side,band:bands.includes(a?.toolBandChoice)?a.toolBandChoice:'Front'});
export const activeOil=s=>(s?.combatants||[]).flatMap(a=>{const f=a.summonEncounterFlags?.oilSlick;return a.hp>0&&f&&Number(a.conditionTurn||0)<f.until?[{...f,ownerId:a.id}]:[];});
export const oilAt=(fields,t)=>fields.filter(f=>f.side===t?.side&&f.band===band(t));
export const oilBonus=(s,t,m)=>m?.element==='Fire'&&m.basePower>0&&oilAt(activeOil(s),t).length?.15:0;
export function placeOil(a,m){const choice=m.committedOil||oilChoice(a);if(!bands.includes(choice.band)||!['ally','enemy'].includes(choice.side))return false;const revision=Number(a.summonEncounterFlags?.oilRevision||0)+1;a.summonEncounterFlags={...a.summonEncounterFlags,oilRevision:revision,oilSlick:{...choice,id:`${a.id}:oil:${revision}`,until:Number(a.conditionTurn||0)+3}};return true;}
export function consumeOil(actors,ids){for(const a of actors)if(ids.has(a.summonEncounterFlags?.oilSlick?.id))a.summonEncounterFlags={...a.summonEncounterFlags,oilSlick:null};}
export function oilRecovery(s,a,from,to){const fields=activeOil(s).filter(f=>f.side===a?.side),start=bands.indexOf(from),end=bands.indexOf(to);if(start<0||end<0||start===end)return 0;let added=0;for(let i=start;i!==end;i+=Math.sign(end-start)){const next=i+Math.sign(end-start);if(fields.some(f=>f.band===bands[i]||f.band===bands[next]))added+=10;}return added;}
