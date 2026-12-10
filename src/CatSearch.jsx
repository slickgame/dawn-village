import React,{useState} from 'react';
import {SEARCH_APPROACHES,CAT_LOCATIONS,actCatSearch} from './catSearch.js';
import './cat-search.css';
import CatFinaleFrame, { CaseButton, CaseChoices, CaseObservation, CasePanel } from './CatFinaleFrame.jsx';

const clueIcons = {
  'Question the shopkeeper': 'icon-case',
  'Examine the tracks': 'icon-paw',
  'Investigate the service lanes': 'icon-watch',
};
const locationChoices = CAT_LOCATIONS.map(({ id, title, facts }) => ({
  id, title, detail: facts.join(' · ').replace(/^./, char => char.toUpperCase()), art: `location-${id}-cel`,
}));

function CatFinalDeduction({ mission, plan, onClose, onInvestigate, error }) {
  const [selected, setSelected] = useState(null);
  const site = locationChoices.find(({ id }) => id === selected);
  const options = <CasePanel kind="options" title="Choose a location">
    <CaseChoices choices={locationChoices} label="Search locations" selected={selected} onSelect={setSelected} />
  </CasePanel>;
  const evidence = <CasePanel kind="evidence" title="Case notes">
    {plan.clues.length > 0 ? <div className="observations">
      {plan.clues.map((clue, index) => <CaseObservation key={index} icon={clueIcons[clue.source] ?? 'icon-case'}
        type={clue.source} title={clue.text.replace(/^./, char => char.toUpperCase())}>
        {clue.narrative === `The signs point somewhere ${clue.text}.` ? null : clue.narrative}
      </CaseObservation>)}
    </div> : <p className="panel-note">No reliable clues were recorded.</p>}
    <p className="panel-note">The squad has one search left. Without a reliable clue or the right location, the search fails.</p>
    {plan.events.length > 0 && <details className="case-details">
      <summary>Along the way · {plan.events.length}</summary>
      {plan.events.map((event, index) => <p key={index}>{event}</p>)}
    </details>}
  </CasePanel>;
  return <CatFinaleFrame mission={mission.title} destination={mission.destination} view="clue"
    artwork="lantern-roofs-cel" title="Where Is the Cat?" ribbon={`${mission.rank}-rank · Tracking assignment`}
    description={plan.clues.length ? 'Read the case notes and pick the location that matches the evidence.' : 'The district is closing. Choose where the squad will make its last search.'}
    site="Dawn Market · Service lanes" onPause={onClose} options={options} evidence={evidence}
    status={site ? `Search ${site.title.toLowerCase()} · 30 min` : 'Select one location to search.'}
    actions={<CaseButton disabled={!site} onClick={() => site && onInvestigate(`location:${site.id}`)}>Search location</CaseButton>}
    error={error} />;
}

export default function CatSearch({run,onChange,onClose}){
 const m=run.missions.activeMission,s=m.cat,p=s.searchPlan,[lead,setLead]=useState(''),[error,setError]=useState('');
 const deduction=s.stage==='deduction';
 const act=id=>{const r=actCatSearch(run,id,lead,`${s.stage}:${s.step}`);if(r.ok){setError('');onChange(r.run);}else setError(r.reason);};
 if(deduction&&s.routeMap)return <CatFinalDeduction mission={m} plan={p} onClose={onClose} onInvestigate={act} error={error}/>;
 return <section className="dv23-search"><header><div><small>{m.rank}-RANK · {m.title}</small><h1>{deduction?'Where is the cat?':`Investigate · ${p.visited.length}/3 approaches used`}</h1></div><button onClick={onClose}>Pause</button></header><div className="dv23-search-body"><main><img className="dv23-scene" src="/images/missions/cat_market_v18.png" alt="Market district search area"/><div className="dv23-caption" aria-live="polite">{s.log.at(-1)?.text||'The cat was last seen in the market district. Gather reliable clues before choosing where to search.'}</div><div className="dv23-options">{(deduction?CAT_LOCATIONS:SEARCH_APPROACHES.filter(a=>!p.visited.includes(a.id))).map(a=><button key={a.id} disabled={!deduction&&!lead} onClick={()=>act(deduction?'location:'+a.id:a.id)}><img src={`/images/missions/cat_${deduction&&a.id==='roof'?'market':a.art}_v18.png`} alt=""/><b>{a.title}</b><small>{deduction?a.facts.join(' · '):`${a.skill} check · 20 min`}</small></button>)}</div></main><aside><h2>Case notes</h2><p>{s.routeMap?'Stage 12 · Final search':`${s.minutes} minutes elapsed`}</p>{p.clues.length?<ul>{p.clues.map((c,i)=><li key={i}><b>{c.source}</b><br/>{c.narrative||c.text}{c.narrative&&<small>{c.text}</small>}</li>)}</ul>:<p>No reliable clues yet.</p>}{!deduction&&<><label>Who investigates?<select value={lead} onChange={e=>setLead(e.target.value)}><option value="">Choose a ninja</option>{s.actors.filter(a=>a.hp>0).map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select></label><p>Choose up to three different approaches. A failed check may leave you without a clue.</p><button onClick={()=>act('deduce')}>Finish investigating & choose a location</button></>}<p className="dv23-warning">One final location choice. No reliable clues or the wrong location means mission failure.</p>{p.events.length>0&&<details><summary>Along the way · {p.events.length}</summary>{p.events.map((e,i)=><p key={i}>{e}</p>)}</details>}{error&&<p role="alert">{error}</p>}</aside></div></section>;
}
