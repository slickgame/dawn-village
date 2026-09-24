import React,{useState} from 'react';
import {getGeninAsset} from './geninAssets.js';
const joninPortrait=new URL('../Jonin/Player_Jonin_Game_Ready_Assets/portraits/jonin_portrait_neutral.png',import.meta.url).href;
export default function FieldPortrait({run,actorId,name}){
 const student=run.squad.find(n=>n.id===actorId),src=actorId==='player-jonin'?joninPortrait:student&&getGeninAsset(student);
 const [failed,setFailed]=useState(null);
 return <span className="field-portrait" aria-hidden="true">{src&&failed!==src?<img src={src} alt="" onError={()=>setFailed(src)}/>:<span>{(name||'?').split(' ').map(s=>s[0]).slice(0,2).join('')}</span>}</span>;
}
