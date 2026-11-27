import React from 'react';
import {getGeninAsset} from './geninAssets.js';
import {missionResourceRows} from './missionPersistence.js';
import joninPortrait from '../Jonin/Player_Jonin_Game_Ready_Assets/portraits/jonin_portrait_neutral.png';
export function Crest(){return <svg viewBox="0 0 64 48" aria-hidden="true" className="dv14-icon"><path d="M6 42h52M18 28L9 15M32 24V5M46 28l9-13" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round"/></svg>;}
export function MissionIcon({kind='map'}){const paths={map:'M6 10l16-5 20 6 16-5v40l-16 5-20-6-16 5z M22 5v40M42 11v40',coin:'M10 17c0-14 44-14 44 0s-44 14-44 0v24c0 14 44 14 44 0V17M10 29c0 14 44 14 44 0',people:'M18 25a9 9 0 1 0 0-18 9 9 0 0 0 0 18M45 25a9 9 0 1 0 0-18 9 9 0 0 0 0 18M4 51V39c0-14 28-14 28 0v12M33 34c7-9 27-6 27 6v11',book:'M32 12C21 5 9 5 4 9v42c10-5 20-3 28 2 9-5 20-7 28-2V9c-10-4-20-3-28 3v41',clock:'M32 3a26 26 0 1 0 0 52 26 26 0 0 0 0-52M32 12v19l12 8',shield:'M32 4L8 13v18c0 15 24 26 24 26s24-11 24-26V13z'};return <svg className="dv14-icon" viewBox="0 0 64 64" aria-hidden="true"><path d={paths[kind]||paths.map} fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round"/></svg>;}
export function missionScene(mission) {
  if (mission?.archetype === 'reed-survey') return '/images/reed-crossing-survey-v205.webp';
  if (mission?.archetype === 'lantern-run') return '/images/backgrounds/hoshino-crossing-south.webp';
  if (mission?.engine === 'herb-v28') return '/images/missions/herb_clearing_v28.png';
  if (mission?.engine === 'supply-v24') return '/images/missions/supply_wagon_v24.png';
  if (mission?.engine === 'cat-v18') return '/images/missions/cat_market_v18.png';
  if (mission?.engine === 'relay-v15') return '/images/missions/relay_station_v17.png';
  if (mission?.archetype === 'delivery') return '/images/missions/delivery_checkpoint_v17.png';
  const terrain = String(mission?.route?.terrain || mission?.terrain || 'Open Road').toLowerCase().replaceAll(' ', '_');
  const backgrounds = ['open_road', 'woodland', 'deep_forest', 'riverland', 'wetlands', 'rocky_hills'];
  return `/images/backgrounds/battlefield_${backgrounds.includes(terrain) ? terrain : 'open_road'}_v7.png`;
}
export function SquadCondition({run}){const rows=missionResourceRows(run);const items=Object.entries(run.missions?.activeMission?.resources?.inventory||{}).filter(([,n])=>n>0);return <aside className="dv14-squad"><h2><Crest/>Squad</h2>{rows.map(row=>{const student=run.squad?.find(s=>s.id===row.id),src=row.id==='player-jonin'?joninPortrait:getGeninAsset(student);return <div className="dv14-actor" key={row.id}>{src?<img src={src} alt="" onError={e=>{e.currentTarget.style.visibility='hidden';}}/>:<MissionIcon kind="people"/>}<div><b>{row.name}</b>{[['HP',row.hpPercent],['Chakra',row.chakraPercent]].map(([label,value])=><div className="dv14-meter" key={label}><span>{label}</span><meter aria-label={`${row.name} ${label}`} min="0" max="100" value={Math.max(0,Math.min(100,value))}/><small>{value}%</small></div>)}</div></div>})}<h3>Supplies</h3><div className="dv14-supplies">{items.slice(0,2).map(([id,n])=><span key={id}>{id.replaceAll('-',' ')} <b>×{n}</b></span>)}</div>{items.length>2&&<details className="dv17-all-supplies"><summary>More supplies ({items.length-2})</summary><div className="dv14-supplies">{items.slice(2).map(([id,n])=><span key={id}>{id.replaceAll('-',' ')} <b>×{n}</b></span>)}</div></details>}</aside>;}
