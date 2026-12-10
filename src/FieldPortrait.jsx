import React,{useState} from 'react';
import {getGeninAsset, GENIN_VISUAL_LIBRARY} from './geninAssets.js';
import {routeFieldState} from './routeFieldState.js';
const joninPortrait=new URL('../Jonin/Player_Jonin_Game_Ready_Assets/portraits/jonin_portrait_neutral.png',import.meta.url).href;
export default function FieldPortrait({run,actorId,name,portraitOverride}){
 const student=run.squad.find(n=>n.id===actorId),src=portraitOverride||(actorId==='player-jonin'?joninPortrait:student&&getGeninAsset(student));
 const [failed,setFailed]=useState(null);
 return <span className="field-portrait" aria-hidden="true">{src&&failed!==src?<img src={src} alt="" onError={()=>setFailed(src)}/>:<span>{(name||'?').split(' ').map(s=>s[0]).slice(0,2).join('')}</span>}</span>;
}


export const fieldPortraitState = (hp, maxHp) => hp <= 0 ? 'ko' : hp < maxHp ? 'injured' : 'neutral';

export function fieldPortraitRoster(run, actors=routeFieldState(run)?.actors||[]) {
  return actors.map(actor => {
    const leader = actor.id === 'player-jonin';
    const owner = leader ? run.jonin : run.squad.find(member => member.id === actor.id);
    const profile = owner?.visualProfile;
    const artId = leader ? 'rin' : profile?.artSetId || profile?.libraryAssetId;
    const appearance = leader || Object.hasOwn(GENIN_VISUAL_LIBRARY, artId) ? artId : null;
    return {...actor, appearance, state:fieldPortraitState(actor.hp, actor.maxHp), rank:leader ? 'Jōnin' : owner?.rank || 'Genin'};
  }).sort((a,b) => Number(a.id === 'player-jonin') - Number(b.id === 'player-jonin') || a.name.localeCompare(b.name));
}

export function FieldConditionPortrait({run, person}) {
  const src = person.appearance && `/images/field-first-aid/a2/${person.appearance}-${person.state}.webp`;
  const [failed, setFailed] = useState(null);
  return src && src !== failed ? <img src={src} alt="" draggable={false} onError={() => setFailed(src)}/>
    : <FieldPortrait run={run} actorId={person.id} name={person.name}/>;
}

