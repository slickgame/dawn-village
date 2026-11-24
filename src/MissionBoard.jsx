import FieldLootPacking from './FieldLootPacking.jsx';
import MissionPacking from './MissionPacking.jsx';
import HerbMission,{HerbReport} from './HerbMission.jsx';
import {HERB_TYPE,herbContract,acceptHerb,deployHerb} from './herbMission.js';
import MissionRewards from './MissionRewards.jsx';
import SupplyMission,{SupplyReport} from './SupplyMission.jsx';
import {SUPPLY_TYPE,supplyContract,acceptSupply,deploySupply} from './supplyMission.js';
import CatMission,{CatReport} from './CatMission.jsx';
import {CAT_TYPE,catContract,acceptCat,deployCat} from './catMission.js';
import RelayMission,{RelayReport} from './RelayMission.jsx';
import {RELAY_TYPE,relayContract,acceptRelay,deployRelay} from './relayMission.js';
import {catRelocationContract} from './catEscalation.js';
import React,{useMemo,useState} from 'react';
import MissionField from './MissionField.jsx';
import MissionBriefing from './MissionBriefing.jsx';
import MissionReport from './MissionReport.jsx';
import {acceptMission,ensureMissionState,ferryEscort,fieldUtilityProfileForRun,lanternRoadPatrol,reedCrossingSurvey,releaseAcceptedMission} from './missionGeneration.js';
import {startMissionField} from './fieldMission.js';
import {initializeMissionResources} from './missionPersistence.js';
import {splitSpecialistPay} from './missionRewards.js';
import {ensureRoutineEncounterState} from './routineEncounter.js';
import {Crest,missionScene} from './missionPresentation.jsx';
import './mission-ui-v14.css';
import './mission-concept-v17.css';
const missionTravel=m=>m.engine===CAT_TYPE?'Within village':m.distanceDays===0?'Local route':`${m.distanceDays} ${m.distanceDays===1?'day':'days'}`;
function postedPayout(mission){
 const shared=[CAT_TYPE,HERB_TYPE,SUPPLY_TYPE,RELAY_TYPE].includes(mission.engine);
 return shared
  ? {label:'Posted squad pay',...splitSpecialistPay(mission.reward)}
  : {label:'Base squad pay',squad:mission.reward};
}
export default function MissionBoard({run:input,onChange,onClose,onOpenCombat,onOpenBingoBook,onReviewEquipment,initialMissionId=null,initialBriefing=false}){const run=useMemo(()=>ensureMissionState(input),[input]);const[rewardsOpen,setRewardsOpen]=useState(false);const[selectedId,setSelectedId]=useState(initialMissionId),[rank,setRank]=useState('All'),[briefing,setBriefing]=useState(initialBriefing&&!!initialMissionId),[error,setError]=useState('');if(!run)return null;const active=run.missions.activeMission,report=!active&&run.lastMissionReport&&!run.lastMissionReport.acknowledged;const relay=relayContract(run),cat=catContract(run),relocation=catRelocationContract(run);const supply=supplyContract(run);const herb=herbContract(run);const patrol=lanternRoadPatrol(run);
  const cRankContracts = run.missions.board.filter(mission => mission.rank === 'C' && mission.status === 'available');
  const board = [ferryEscort(run), reedCrossingSurvey(run), herb, cat, patrol, ...cRankContracts]
    .filter(Boolean)
    .filter(mission => rank === 'All' || mission.rank === rank);
  const selected = board.find(mission => mission.id === selectedId) || board[0];
  const browsingContracts = !active && !report && !rewardsOpen && !(briefing && selected);
  const bingoButton = onOpenBingoBook && (
    <button type="button" aria-haspopup="dialog" onClick={onOpenBingoBook}>Bingo Book</button>
  );
  const missionTools = !browsingContracts && bingoButton && (
    <nav aria-label="Mission tools" style={{ display: 'flex', justifyContent: 'flex-end' }}>
      {bingoButton}
    </nav>
  );
  const boardControls = (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6 }}>
      <nav className="dv14-filters" aria-label="Mission ranks" style={{ flex: 1, minWidth: 0 }}>
        {['All', 'D', 'C'].map(value => (
          <button key={value} type="button" aria-pressed={rank === value} onClick={() => { setRank(value); setError(''); }}>
            {value === 'All' ? value : `${value} Rank`}
          </button>
        ))}
      </nav>
      {bingoButton}
    </div>
  );
  const accept = id => {
    if (!board.some(offer => offer.id === id)) { setError('This contract is no longer posted.'); return; }
    const result = id === herb?.id ? acceptHerb(run)
      : id === supply?.id ? acceptSupply(run)
      : id === relocation?.id ? acceptCat(run, true)
      : id === cat?.id ? acceptCat(run)
      : id === relay?.id ? acceptRelay(run) : acceptMission(run, id);
    if (!result.ok) { setError(result.reason); return; }
    setBriefing(false);
    setError('');
    onChange(result.run);
  };
  if (!active && !report && !rewardsOpen && briefing && selected) {
    return (
      <MissionBriefing key={selected.id} run={run} mission={selected} payout={postedPayout(selected)}
        travel={missionTravel(selected)} utility={fieldUtilityProfileForRun(run)} error={error}
        onAccept={accept} onBack={() => { setBriefing(false); setError(''); }}
        onReviewEquipment={onReviewEquipment} onOpenBingoBook={onOpenBingoBook} />
    );
  }
  const deploy=()=>{const r=active?.engine===HERB_TYPE?deployHerb(run,{branching:true}):active?.engine===SUPPLY_TYPE?deploySupply(run):active?.engine===CAT_TYPE?deployCat(run,{branching:true}):active?.engine===RELAY_TYPE?deployRelay(run):startMissionField(run);if(!r.ok){setError(r.reason);return;}onChange([CAT_TYPE,RELAY_TYPE,SUPPLY_TYPE,HERB_TYPE].includes(active?.engine)?r.run:ensureRoutineEncounterState(initializeMissionResources(r.run)));};return <div className="dv14-root"><main className="dv14-shell"><header className="dv14-header"><Crest/><div><h1>{(report||active?.herb?.stage==='return'||active?.supply?.stage==='return'||active?.relay?.stage==='return'||active?.fieldState?.routeComplete||['defeat','withdrawn'].includes(active?.encounterState?.status))?'Mission Debrief':active?'Field Mission':'Mission Board'}</h1><span>Dawn Village · Day {run.day}</span></div><button onClick={()=>setRewardsOpen(!rewardsOpen)}>Quests & Rewards</button><button onClick={onClose}>Back to Hub</button></header>{missionTools}<div className="dv14-content">{rewardsOpen?<MissionRewards run={run} onChange={onChange} onBack={()=>setRewardsOpen(false)}/>:(active?.herb?.pendingFinds?.length||active?.cat?.pendingFinds?.length)?<FieldLootPacking key={(active.herb||active.cat).pendingFinds[0].id} run={run} onChange={onChange} onClose={onClose}/>:report&&run.lastMissionReport.engine===HERB_TYPE?<HerbReport run={run} onChange={onChange} onClose={onClose}/>:active?.herb?<HerbMission run={run} onChange={onChange} onClose={onClose} onOpenCombat={onOpenCombat}/>:report&&run.lastMissionReport.engine===SUPPLY_TYPE?<SupplyReport run={run} onChange={onChange} onClose={onClose}/>:active?.supply?<SupplyMission run={run} onChange={onChange} onClose={onClose} onOpenCombat={onOpenCombat}/>:report&&run.lastMissionReport.engine===CAT_TYPE?<CatReport run={run} onChange={onChange} onClose={onClose}/>:active?.cat?<CatMission run={run} onChange={onChange} onClose={onClose} onOpenCombat={onOpenCombat}/>:report&&run.lastMissionReport.engine===RELAY_TYPE?<RelayReport run={run} onChange={onChange} onClose={onClose}/>:active?.relay?<RelayMission run={run} onChange={onChange} onClose={onClose}/>:report?<MissionReport run={run} onChange={onChange} onClose={onClose}/>:active?.fieldState?<MissionField run={run} onChange={onChange} onClose={onClose} onOpenCombat={onOpenCombat}/>:active&&[CAT_TYPE,HERB_TYPE].includes(active.engine)?<MissionPacking run={run} onChange={onChange} onDeploy={deploy} onRelease={()=>onChange(releaseAcceptedMission(run))} onClose={onClose} error={error}/>:active?<section className="dv14-briefing"><header><span className="dv14-rank">{active.rank}</span><div><h1>{active.title}</h1><p>Assignment accepted · {active.destination}</p></div></header><img className="dv14-preparation-scene" src={missionScene(active)} alt="Mission route"/><h2>Prepare to depart</h2><p>{active.objective}</p><p>Review squad and supplies in the hub before deploying. This assignment stays saved.</p><p>{active.route.hazards.join(' · ')}</p>{error&&<p role="alert">{error}</p>}<footer><button onClick={()=>onChange(releaseAcceptedMission(run))}>Release Assignment</button><button onClick={onClose}>Review Squad & Supplies</button><button className="dv14-primary" onClick={deploy}>Deploy Squad</button></footer></section>:<>{boardControls}<div className="dv14-board"><div className="dv14-contracts">{board.map(m=><button key={m.id} className={`dv14-contract ${m.id===selected?.id?'selected':''}`} aria-pressed={m.id===selected?.id} onClick={()=>setSelectedId(m.id)} style={{backgroundImage:`linear-gradient(90deg,#10243655,#102436ed 45%),url("${missionScene(m)}")`}}><span className="dv14-rank">{m.rank}</span><div><h2>{m.title}</h2><p>{m.archetypeLabel} · {m.terrain}</p><span>{missionTravel(m)} · {postedPayout(m).squad.toLocaleString()} ryō to squad</span></div></button>)}</div>{selected?<aside className="dv14-selection"><img className="dv14-scene" src={missionScene(selected)} alt={`${selected.terrain} route`}/><h2>{selected.title}</h2><p>{selected.objective}</p><dl><div><dt>Expected danger</dt><dd>{selected.publicRisk}</dd></div><div><dt>Travel</dt><dd>{missionTravel(selected)}</dd></div><div><dt>{postedPayout(selected).label}</dt><dd>{postedPayout(selected).squad.toLocaleString()} ryō</dd></div></dl><button className="dv14-primary" onClick={()=>setBriefing(true)}>View Briefing</button></aside>:<p>No contracts at this rank.</p>}</div></>}</div></main></div>;}
