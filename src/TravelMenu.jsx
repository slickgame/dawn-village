import {naoInvitationStatus} from './naoStory.js';
import React, {useEffect,useRef,useState} from 'react';
import {travelDestinations} from './travel.js';
import './travel.css';
export default function TravelMenu({run,onClose,battlePending=false}) {
 const [selected,setSelected]=useState(null), panel=useRef(null);
 const destinations=travelDestinations(run), destination=destinations.find(d=>d.id===selected);
 useEffect(()=>{const old=document.activeElement;panel.current?.focus();return()=>old?.focus?.();},[]);
 function keys(e){if(e.key==='Escape'){e.stopPropagation();if(selected)setSelected(null);else onClose();}if(e.key==='Tab'){const nodes=[...panel.current.querySelectorAll('button:not(:disabled)')];if(!nodes.length){e.preventDefault();return;}const first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&(document.activeElement===first||document.activeElement===panel.current)){e.preventDefault();last.focus();}else if(!e.shiftKey&&(document.activeElement===last||document.activeElement===panel.current)){e.preventDefault();first.focus();}}}
 return <div className="dv30-backdrop"><section className="dv30-travel" role="dialog" aria-modal="true" aria-labelledby="dv30-title" tabIndex={-1} ref={panel} onKeyDown={keys}>
 <header><div><small>DAWN VILLAGE · TRAVEL</small><h1 id="dv30-title">{destination?destination.name:'Known destinations'}</h1></div><button onClick={onClose} aria-label="Close Travel">×</button></header>
 {destination?<div className="dv30-camp"><img src="/images/missions/nao_portrait_neutral_front.png" alt="Nao"/><div><h2>Nao and her brother</h2><p>{destination.description}</p><dl><dt>Last meeting</dt><dd>{destination.contact.stance}</dd><dt>Moving to Dawn</dt><dd>{naoInvitationStatus(run).label}</dd><dt>Medicine delivered</dt><dd>{destination.contact.brotherTreatment}</dd></dl><p className="dv30-note">Camp contact recorded. The camp visit and hospital referral story are coming next.</p><button onClick={()=>setSelected(null)}>Back to destinations</button></div></div>:<><p>Follow up with people you have met beyond the village.</p>{destinations.length?destinations.map(d=><article key={d.id} className="dv30-destination"><img src="/images/missions/nao_portrait_neutral_front.png" alt=""/><div><h2>{d.name}</h2><p>{d.description}</p><button disabled={!d.available||battlePending} onClick={()=>setSelected(d.id)}>View camp</button>{(!d.available||battlePending)&&<p role="status">{battlePending?'Finish your saved battle before travelling.':d.reason}</p>}</div></article>):<p className="dv30-note">No destinations discovered yet. Meet Nao during the herb assignment and file your mission report to add her camp.</p>}</>}
 <footer><span>Viewing destinations does not advance time or spend supplies.</span><button onClick={onClose}>Return to Village</button></footer>
 </section></div>;
}
