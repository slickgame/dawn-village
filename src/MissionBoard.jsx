import FieldLootPacking from './FieldLootPacking.jsx';
import {fieldSalvageScene} from './fieldSalvage.js';
import WaysideReveal from './WaysideReveal.jsx';
import ObjectiveChestOverlay from './ObjectiveChestOverlay.jsx';
import {newChestRevealId} from './chestOpening.js';
import HerbMission,{HerbReport} from './HerbMission.jsx';
import {HERB_TYPE,herbContract,acceptHerb,deployHerb,herbReport,fileHerb} from './herbMission.js';
import MissionRewards from './MissionRewards.jsx';
import SupplyMission,{SupplyReport} from './SupplyMission.jsx';
import {SUPPLY_TYPE,supplyContract,acceptSupply,deploySupply} from './supplyMission.js';
import CatMission,{CatReport} from './CatMission.jsx';
import {CAT_TYPE,catContract,acceptCat,deployCat,catReport,fileCat} from './catMission.js';
import RelayMission,{RelayReport} from './RelayMission.jsx';
import {RELAY_TYPE,relayContract,acceptRelay,deployRelay} from './relayMission.js';
import {catRelocationContract} from './catEscalation.js';
import React,{useMemo,useRef,useState} from 'react';
import MissionField from './MissionField.jsx';
import MissionTravelStop from './MissionTravelStop.jsx';
import { initializeMissionTravel, missionTravelStop } from './missionTravelItinerary.js';
import { reedRouteArt } from './reedRoutePresentation.js';
import { roadblockFieldArt } from './roadblockFieldPresentation.js';
import MissionBriefing from './MissionBriefing.jsx';
import MissionPreparation from './MissionPreparation.jsx';
import PhysicalMissionBoard from './PhysicalMissionBoard.jsx';
import {currentCampaignDay} from './campaignCalendar.js';
import {missionEstimateLabel,missionSchedule} from './missionSchedule.js';
import MissionReport from './MissionReport.jsx';
import MissionDebriefLedger from './MissionDebriefLedger.jsx';
import {usesMissionDebriefLedger} from './missionDebriefLedger.js';
import {acceptMission,ensureMissionState,ferryEscort,fieldUtilityProfileForRun,lanternRoadPatrol,lanternRunContract,reedCrossingSurvey,releaseAcceptedMission,REED_CROSSING_ARCHETYPE,ROADBLOCK_ESCAPE_ARCHETYPE,roadblockEscapeContract} from './missionGeneration.js';
import {startMissionField} from './fieldMission.js';
import {beginMissionDeployment} from './missionDeployment.js';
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
const CONTRACTS_PER_PAGE = 3;

function contractNotice(run, mission) {
  const schedule = missionSchedule(run, mission);
  const fullDanger = mission.publicRisk || 'Unavailable';
  return {
    id: mission.id,
    title: mission.title,
    rank: mission.rank,
    type: mission.archetypeLabel,
    terrain: mission.terrain,
    destination: mission.destination,
    objective: mission.objective,
    additionalObjectives: mission.additionalObjectives,
    scene: missionScene(mission),
    duration: missionEstimateLabel(schedule.earliestDuration, schedule.latestDuration),
    returnDay: missionEstimateLabel(schedule.earliestReturnDay, schedule.latestReturnDay, 'date'),
    danger: fullDanger.startsWith('Normally quiet') ? 'Quiet' : fullDanger.split(' · ')[0],
    fullDanger,
    pay: `${postedPayout(mission).squad.toLocaleString()} ryō`,
    conflicts: schedule.conflicts,
  };
}

export default function MissionBoard({run:input,onChange,onClose,onOpenCombat,onOpenBingoBook,onReviewEquipment,onOpenObjectiveChest,initialMissionId=null,initialBriefing=false,chestRevealDirection='shrine',classicDebrief=false,classicSalvage=false}) {
  const run = useMemo(() => ensureMissionState(input), [input]);
  const [rewardsOpen, setRewardsOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(initialMissionId);
  const [rank, setRank] = useState('All');
  const [requestedPage, setPage] = useState(null);
  const [briefing, setBriefing] = useState(initialBriefing && !!initialMissionId);
  const [browsePosted, setBrowsePosted] = useState(false);
  const [error, setError] = useState('');
  const [chestRevealId, setChestRevealId] = useState(null);
  const [objectiveChestFlow, setObjectiveChestFlow] = useState(null);
  const objectiveChestOpener = useRef(null);
  if (!run) return null;

  function showObjectiveChest(missionId, objectiveId) {
    if (!onOpenObjectiveChest || run.missions.activeMission?.status === 'deployed') {
      return {ok:false, reason:'Open bonus chests after returning to Dawn.'};
    }
    if (objectiveChestFlow) return {ok:false, reason:'A bonus chest is already open.'};
    const saved = Object.values(run.rewardJournal?.objectiveChests || {})
      .find(chest => chest.missionId === missionId && chest.objectiveId === objectiveId);
    if (saved?.opened && saved.stored !== false) {
      return {ok:false, reason:'These contents are already in village storage.'};
    }
    const resume = saved?.opened && saved.stored === false;
    const result = resume
      ? {ok:true,chest:saved,find:{...saved.contents,status:'pending'}}
      : onOpenObjectiveChest(missionId, objectiveId, 'open');
    if (result?.ok) {
      const trigger = document.activeElement;
      objectiveChestOpener.current = {trigger, entry: trigger?.closest('[data-objective-chest-entry]')};
      setObjectiveChestFlow({
        missionId, objectiveId, missionTitle: result.chest?.missionTitle,
        find: result.find, phase: resume ? 'acquisition' : 'reveal'
      });
    }
    return result || {ok:false,reason:'Unable to open this bonus chest.'};
  }

  function closeObjectiveChest() {
    setObjectiveChestFlow(null);
    requestAnimationFrame(() => {
      const source = objectiveChestOpener.current;
      objectiveChestOpener.current = null;
      const target = source?.trigger?.isConnected ? source.trigger :
        source?.entry?.querySelector('[data-chest-storage-receipt]') ||
        document.querySelector('.dv27-rewards [aria-pressed="true"]');
      if (target?.isConnected) target.focus({preventScroll:true});
    });
  }

  const active = run.missions.activeMission;
  const preparing = active?.status === 'accepted';
  const showPosted = !active || preparing && browsePosted;
  const report = !active && run.lastMissionReport && !run.lastMissionReport.acknowledged;
  const relay = relayContract(run);
  const cat = catContract(run);
  const relocation = catRelocationContract(run);
  const supply = supplyContract(run);
  const herb = herbContract(run);
  const patrol = lanternRoadPatrol(run);
  const cRankContracts = run.missions.board.filter(mission => mission.rank === 'C' && mission.status === 'available');
  const board = [roadblockEscapeContract(run), lanternRunContract(run), ferryEscort(run), reedCrossingSurvey(run), herb, patrol, cat, ...cRankContracts].filter(Boolean);
  const filtered = board.filter(mission => rank === 'All' || mission.rank === rank);
  const pageCount = Math.max(1, Math.ceil(filtered.length / CONTRACTS_PER_PAGE));
  const selectedIndex = filtered.findIndex(mission => mission.id === selectedId);
  const page = Math.min(requestedPage ?? Math.max(0, Math.floor(selectedIndex / CONTRACTS_PER_PAGE)), pageCount - 1);
  const pageMissions = filtered.slice(page * CONTRACTS_PER_PAGE, (page + 1) * CONTRACTS_PER_PAGE);
  const selected = pageMissions.find(mission => mission.id === selectedId) ?? pageMissions[0];
  const missionTools = onOpenBingoBook && (
    <nav className="dv14-field-tools" aria-label="Mission tools" style={{ display: 'flex', justifyContent: 'flex-end' }}>
      <button type="button" aria-haspopup="dialog" onClick={onOpenBingoBook}>Bingo Book</button>
    </nav>
  );
  const accept = id => {
    if (active) { setError('Finish or release your accepted assignment before taking another.'); return; }
    if (!board.some(offer => offer.id === id)) { setError('This contract is no longer posted.'); return; }
    const result = id === herb?.id ? acceptHerb(run)
      : id === supply?.id ? acceptSupply(run)
      : id === relocation?.id ? acceptCat(run, true)
      : id === cat?.id ? acceptCat(run)
      : id === relay?.id ? acceptRelay(run) : acceptMission(run, id);
    if (!result.ok) { setError(result.reason); return; }
    setBriefing(false);
    setError('');
    setBrowsePosted(false);
    onChange(beginMissionDeployment(result.run));
  };
  const release = () => {
    setBriefing(false);
    setBrowsePosted(false);
    setError('');
    onChange(releaseAcceptedMission(run));
  };
  if (showPosted && !report && !rewardsOpen && briefing && selected) {
    return (
      <MissionBriefing key={selected.id} run={run} mission={selected} payout={postedPayout(selected)}
        travel={missionTravel(selected)} utility={fieldUtilityProfileForRun(run)} error={error}
        onAccept={accept} onBack={() => { setBriefing(false); setError(''); }}
        onReviewEquipment={onReviewEquipment} onOpenBingoBook={onOpenBingoBook} />
    );
  }
  if (showPosted && !report && !rewardsOpen) {
    const entries = pageMissions.map(mission => contractNotice(run, mission));
    return (
      <PhysicalMissionBoard
        day={currentCampaignDay(run)}
        rank={rank}
        onRankChange={nextRank => {
          if (nextRank === rank) return;
          setRank(nextRank);
          setPage(0);
          setSelectedId(null);
          setError('');
        }}
        entries={entries}
        selected={entries.find(entry => entry.id === selected?.id)}
        onSelect={setSelectedId}
        onBriefing={() => {
          if (!selected) return;
          setSelectedId(selected.id);
          setBriefing(true);
        }}
        onClose={onClose}
        onRewards={() => setRewardsOpen(true)}
        onResume={preparing ? () => { setBrowsePosted(false); setError(''); } : undefined}
        onRelease={preparing ? release : undefined}
        onBingo={onOpenBingoBook}
        page={page}
        pageCount={pageCount}
        onPageChange={nextPage => {
          setPage(Math.max(0, Math.min(nextPage, pageCount - 1)));
          setSelectedId(null);
        }}
      />
    );
  }
  const deploy = () => {
    const result = active?.engine === HERB_TYPE ? deployHerb(run, { branching: true })
      : active?.engine === SUPPLY_TYPE ? deploySupply(run)
      : active?.engine === CAT_TYPE ? deployCat(run, { branching: true })
      : active?.engine === RELAY_TYPE ? deployRelay(run) : startMissionField(run);
    if (!result.ok) { setError(result.reason); return; }
    const deployed = [CAT_TYPE, RELAY_TYPE, SUPPLY_TYPE, HERB_TYPE].includes(active?.engine) ? result.run
      : ensureRoutineEncounterState(initializeMissionResources(result.run));
    onChange(initializeMissionTravel(deployed));
  };
  if (preparing && !rewardsOpen) {
    return <MissionPreparation key={active.id} run={run} canPack={[CAT_TYPE, HERB_TYPE].includes(active.engine)}
      onChange={onChange} onDeploy={deploy} onRelease={release} error={error} onReviewEquipment={onReviewEquipment}
      onBoard={() => { setBrowsePosted(true); setBriefing(false); setError(''); }} />;
  }

  const routeReport = report ? run.lastMissionReport : active?.cat?.stage==='return' ? catReport(run)
    : active?.herb?.stage==='return' ? herbReport(run) : null;
  if (!rewardsOpen && !classicDebrief && usesMissionDebriefLedger(routeReport)) {
    const file = () => {
      const result = (routeReport.engine===CAT_TYPE ? fileCat : fileHerb)(run);
      if (!result.ok) { setError(result.reason); return; }
      setError('');
      onChange(result.run);
    };
    const acknowledge = () => onChange({...run,lastMissionReport:{...routeReport,acknowledged:true}});
    return <div className="dv14-root mdl-root">
      <MissionDebriefLedger key={routeReport.id} run={run} report={routeReport} error={error}
        onFile={file} onBoard={acknowledge} onVillage={()=>{acknowledge();onClose();}}
        onClose={onClose} onBingo={onOpenBingoBook} onRewards={()=>setRewardsOpen(true)}/>
    </div>;
  }

  const travelStop = active ? missionTravelStop(run) : null;
  const travelBeat = travelStop?.leg === 'return' ? 'return' : 'travel';
  const travelArt = active?.archetype === REED_CROSSING_ARCHETYPE ? reedRouteArt(travelBeat)
    : active?.archetype === ROADBLOCK_ESCAPE_ARCHETYPE ? roadblockFieldArt(travelBeat)
      : active ? {src:missionScene(active),alt:active.route?.terrain || 'Mission countryside'} : null;
  const isDebrief = !travelStop && (report || active?.herb?.stage === 'return' || active?.supply?.stage === 'return'
    || active?.relay?.stage === 'return' || active?.fieldState?.routeComplete
    || active?.routineEncounters?.active?.status === 'defeat'
    || ['defeat', 'withdrawn'].includes(active?.encounterState?.status));
  const fieldProps = { run, onChange, onClose, onOpenCombat, onOpenBingoBook };
  const pendingFind = (active?.herb || active?.cat)?.pendingFinds?.[0];
  if (!rewardsOpen && !classicSalvage && fieldSalvageScene(active,pendingFind)) {
    return <div className="dv14-root fsv-root"><FieldLootPacking key={pendingFind.id} {...fieldProps}/></div>;
  }
  function changeField(next) {
    const revealId = newChestRevealId(run, next);
    if (revealId && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) setChestRevealId(revealId);
    onChange(next);
  }
  let content = null;
  if (rewardsOpen) content = <MissionRewards run={run} onChange={onChange} onOpenObjectiveChest={showObjectiveChest} onBack={() => setRewardsOpen(false)} />;
  else if (pendingFind) {
    content = chestRevealId === pendingFind.id
      ? <WaysideReveal key={pendingFind.id} run={run} find={pendingFind} direction={chestRevealDirection}
          onComplete={() => setChestRevealId(null)} />
      : <FieldLootPacking key={pendingFind.id} {...fieldProps} classicSalvage={classicSalvage} />;
  } else if (travelStop) {
    content = <MissionTravelStop key={travelStop.id} run={run} onChange={onChange} onClose={onClose} art={travelArt}
      onOpenRewards={()=>setRewardsOpen(true)} onOpenBingoBook={onOpenBingoBook} />;
  } else if (report && run.lastMissionReport.engine === HERB_TYPE) content = <HerbReport {...fieldProps} />;
  else if (active?.herb) content = <HerbMission {...fieldProps} onChange={changeField} />;
  else if (report && run.lastMissionReport.engine === SUPPLY_TYPE) content = <SupplyReport {...fieldProps} />;
  else if (active?.supply) content = <SupplyMission {...fieldProps} />;
  else if (report && run.lastMissionReport.engine === CAT_TYPE) content = <CatReport {...fieldProps} />;
  else if (active?.cat) content = <CatMission {...fieldProps} onChange={changeField} />;
  else if (report && run.lastMissionReport.engine === RELAY_TYPE) content = <RelayReport {...fieldProps} />;
  else if (active?.relay) content = <RelayMission {...fieldProps} />;
  else if (report) content = <MissionReport {...fieldProps} onOpenObjectiveChest={showObjectiveChest} />;
  else if (active?.fieldState) content = <MissionField {...fieldProps} onOpenRewards={() => setRewardsOpen(true)} />;

  const contact = active?.routineEncounters?.active;
  const illustratedContact = !rewardsOpen && !travelStop && ['revealed', 'combat', 'victory'].includes(contact?.status) &&
    (active?.archetype === ROADBLOCK_ESCAPE_ARCHETYPE ||
      (active?.archetype === REED_CROSSING_ARCHETYPE && contact.reason === 'reed-footbridge'));

  return <>
    <div className="dv14-root" inert={!!objectiveChestFlow}>
      <main className="dv14-shell">
        <header className="dv14-header">
          <Crest />
          {illustratedContact
            ? <div><h1>Dawn Village</h1><span>Field Route · Day {run.day}</span></div>
            : <div><h1>{isDebrief ? 'Mission Debrief' : active ? 'Field Mission' : 'Mission Board'}</h1><span>Dawn Village · Day {run.day}</span></div>}
          <button onClick={() => setRewardsOpen(!rewardsOpen)}>Quests &amp; Rewards</button>
          {illustratedContact && onOpenBingoBook && <button type="button" aria-haspopup="dialog" onClick={onOpenBingoBook}>Bingo Book</button>}
          <button onClick={onClose}>Back to Hub</button>
        </header>
        {!illustratedContact && missionTools}
        <div className="dv14-content">{content}</div>
      </main>
    </div>
    {objectiveChestFlow && <ObjectiveChestOverlay flow={objectiveChestFlow}
      onFinishReveal={() => setObjectiveChestFlow(current => current ? {...current,phase:'acquisition'} : null)}
      onStore={() => onOpenObjectiveChest(objectiveChestFlow.missionId,objectiveChestFlow.objectiveId,'store')}
      onClose={closeObjectiveChest}/>}
  </>;
}

