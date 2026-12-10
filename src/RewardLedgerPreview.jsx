import React,{useState} from 'react';
import DawnVillageCrest from './DawnVillageCrest.jsx';
import {missionScene} from './missionPresentation.jsx';
import {lanternRunContract,lanternRoadPatrol,reedCrossingSurvey} from './missionGeneration.js';
import {catContract} from './catMission.js';
import {herbContract} from './herbMission.js';
import {splitSpecialistPay} from './missionRewards.js';
import './reward-ledger-preview-art.css';

// Read-only concept review. No campaign state, rewards, or acceptance mutations.
const sample={day:3,seed:'reward-ledger-review',missions:{history:[]}};
const offers=[lanternRunContract(sample,{preview:true}),catContract(sample),herbContract(sample),lanternRoadPatrol(sample),reedCrossingSurvey(sample)].filter(Boolean);
const art=name=>'/images/mission-board/reward-ledger/'+name+'.webp';
const scene=offer=>offer.archetype==='lantern-run'?art('lantern-scene'):missionScene(offer);
const pay=offer=>['cat-v18','herb-v28'].includes(offer.engine)?splitSpecialistPay(offer.reward).squad:offer.reward;
const travel=offer=>offer.distanceDays===0?'Local route':offer.distanceDays+' day'+(offer.distanceDays===1?'':'s')+' travel';
function Rank({rank}){return <span className="rlp-rank" aria-label={rank+' rank'} style={{backgroundImage:'url('+art('rank-'+rank.toLowerCase())+')'}}>{rank}</span>}
function Icon({name}){return <img className="rlp-icon" src={art(name)} alt=""/>}
const objectives=[
 ['All squad members survive','Bronze'],
 ['No consumable items used','Silver'],
 ['All enemies defeated','Silver'],
 ['Courier takes no damage','Gold']
];
export default function RewardLedgerPreview(){
 const [index,setIndex]=useState(0),[page,setPage]=useState(0),[brief,setBrief]=useState(false);
 const offer=offers[index],rows=offer.archetype==='lantern-run'?objectives:[],pageSize=3,pageCount=Math.ceil(offers.length/pageSize);
 function select(i){setIndex(i);setPage(Math.floor(i/pageSize));setBrief(false)}
 return <main className="rlp">
 <header className="rlp-header"><div className="rlp-brand"><DawnVillageCrest/><div><strong>DAWN VILLAGE</strong><small>MISSION BOARD</small></div></div><div className="rlp-tools"><span>Day 3 · Design preview</span><a href="/">Return to game</a></div></header>
 <div className="rlp-layout">
 <section className="rlp-rail" aria-label="Posted contracts"><h1 className="rlp-heading">Mission Board</h1><div className="rlp-posts">{offers.slice(page*pageSize,(page+1)*pageSize).map((entry,i)=><button key={entry.id} className="rlp-post" type="button" aria-pressed={entry.id===offer.id} onClick={()=>select(page*pageSize+i)}><Rank rank={entry.rank}/><div className="rlp-post-copy"><strong>{entry.title}</strong><small><Icon name="clock"/>{travel(entry)}</small><small><Icon name="coins"/>{pay(entry)} ryō</small></div><img className="rlp-post-scene" src={scene(entry)} alt=""/></button>)}</div><nav className="rlp-pager" aria-label="Contract pages"><button type="button" aria-label="Previous page" disabled={page===0} onClick={()=>select((page-1)*pageSize)}>‹</button><span>{page+1} / {pageCount}</span><button type="button" aria-label="Next page" disabled={page>=pageCount-1} onClick={()=>select((page+1)*pageSize)}>›</button></nav></section>
 <section className="rlp-note rlp-main" aria-label="Selected contract"><div className="rlp-title"><Rank rank={offer.rank}/><h2>{offer.title}</h2></div><div className="rlp-terms"><span><Icon name="clock"/>{travel(offer)}</span><span><Icon name="coins"/>Squad pay: <b>{pay(offer)} ryō</b></span></div><h3 className="rlp-section">Primary Objective</h3><p className="rlp-objective">{offer.objective}</p><img className="rlp-scene" src={scene(offer)} alt={offer.destination||'Mission location'}/><p className="rlp-location">{offer.destination} · {offer.publicRisk}</p><button type="button" className="rlp-action" onClick={()=>setBrief(v=>!v)} aria-expanded={brief}><Icon name="scroll"/>{brief?'Close Briefing':'View Briefing'} <span aria-hidden="true">›</span></button>{brief&&<div className="rlp-brief">{(offer.briefingNotes||[]).map(note=><p key={note}>{note}</p>)}</div>}</section>
 <aside className="rlp-ledger" aria-label="Proposed additional objectives"><h2 className="rlp-heading">Reward Ledger</h2><div className="rlp-note rlp-rewards"><h3>Additional Objectives</h3>{rows.length?rows.map(([label,tier])=><div className="rlp-row" key={label}><span className="rlp-unmarked" aria-hidden="true"/><strong>{label}</strong><div className="rlp-reward"><img src={art(tier.toLowerCase()+'-chest')} alt=""/><span>{tier} Chest</span></div></div>):<p className="rlp-empty">Additional objectives for this contract have not been configured in this study.</p>}<p className="rlp-foot">{rows.length?'Proposed unlocked rewards · No key required.':'Existing mission rewards are unchanged.'}</p><img className="rlp-wave" src={art('wave')} alt=""/></div></aside>
 </div><p className="rlp-caption">Read-only visual study · Contract availability and travel labels are illustrative, not a campaign schedule. Optional chest rewards are not yet earnable. No changes to campaign saves or mission acceptance.</p>
 </main>;
}
