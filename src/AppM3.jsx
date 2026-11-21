import {applyHerbCombatResult} from './herbMission.js';
import {applySupplyCombatResult} from './supplyMission.js';
import React, { useCallback, useState } from 'react';
import AppM2 from './AppM2.jsx';
import CombatSandbox from './MissionAwareCombatSandbox.jsx';
import EquipmentManager from './EquipmentManager.jsx';
import TravelMenu from './TravelMenu.jsx';
import BingoBook from './BingoBook.jsx';
import IntegratedTraining from './IntegratedTraining.jsx';
import { ensureIntegratedRun } from './trainingIntegration.js';
import NinjaDevelopment from './NinjaDevelopment.jsx';
import { applyCatCombatResult } from './catEscalation.js';
import MissionBoard from './MissionBoard.jsx';
import SquadBonds from './SquadBonds.jsx';
import HospitalCare from './HospitalCare.jsx';
import MapRoom from './MapRoom.jsx';
import { ensureHospitalCareState } from './hospitalCare.js';
import { ensurePrototypeVisuals } from './geninAssets.js';
import { ensureEquipmentState } from './equipment.js';
import { ensureBingoBookState, recordBingoBookAnalysis } from './bingoBook.js';
import { applyCombatGrowth, ensureCombatGrowthState } from './combatGrowth.js';
import { ensureMasteryTrainingState } from './masteryTraining.js';
import { applyDevelopmentTelemetry, ensureDevelopmentTelemetryState } from './developmentTelemetry.js';
import { ensureMissionState } from './missionGeneration.js';
import { applyMissionEncounterCombatResult } from './missionEncounter.js';
import { applyRoutineEncounterCombatResult, ensureRoutineEncounterState } from './routineEncounter.js';
import { ensureMissionObjectiveState } from './missionObjectives.js';
import { recordCombatRelationshipSeeds } from './relationshipSeeds.js';
import { applyMissionRelationshipReport, ensureRelationshipState } from './relationships.js';
import { applyCombatRelationshipEvents } from './combatRelationshipPersistence.js';
import { acknowledgeMissionReport, updateMissionResourcesFromCombatReport } from './missionPersistence.js';
import {
  canApplyCombatReport,
  clearCombatCheckpoint,
  combatCheckpointStatus,
  loadCombatCheckpoint,
  saveCombatCheckpoint
} from './combatCheckpoint.js';
import './m3.css';
import './m3-1.css';
import './m3-2.css';
import './m3-2d.css';
import './m3-2f.css';
import './m3-3a.css';
import './m3-3b.css';
import './m3-3c.css';
import './m3-3d.css';
import './m3-3e.css';
import './m4-0a.css';
import './m4-0b.css';
import './m4-0c.css';
import './m4-0d.css';
import './m4-1a.css';
import './m4-1b.css';
import './m4-2a.css';
import './m4-final-cleanup.css';

const SAVE_KEY = 'dawn-village-m1-save';

function hydrateM3Run(run) {
  if (!run) return null;
  const hydrated = ensureMissionState(
    ensureDevelopmentTelemetryState(
      ensureMasteryTrainingState(
        ensureCombatGrowthState(
          ensureBingoBookState(
            ensurePrototypeVisuals(
              ensureEquipmentState(
                ensureIntegratedRun(run)
              )
            )
          )
        )
      )
    )
  );
  let withRelationships = ensureRelationshipState(ensureMissionObjectiveState(ensureRoutineEncounterState(hydrated)));
  if (withRelationships.lastMissionReport?.finalized) {
    withRelationships = applyMissionRelationshipReport(withRelationships, withRelationships.lastMissionReport);
  }
  return ensureHospitalCareState(withRelationships);
}

function loadSavedRun() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    try {
      if (raw && !localStorage.getItem('dawn-village-pre-integration-v6-save')) localStorage.setItem('dawn-village-pre-integration-v6-save', raw);
    } catch { /* A full storage quota must not prevent loading an existing save. */ }
    const save = JSON.parse(raw);
    return save?.run ? hydrateM3Run(save.run) : null;
  } catch {
    return null;
  }
}

function persistRun(run) {
  try {
    const save = JSON.parse(localStorage.getItem(SAVE_KEY)) || {};
    // Any M3/M4 player-facing flow happens after an assignment exists. Persist the
    // underlying M2 screen as the squad hub so closing mission and village screens does
    // not strand the player back on the title screen.
    localStorage.setItem(SAVE_KEY, JSON.stringify({ ...save, screen: 'squad', run }));
  } catch {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ screen: 'squad', run }));
  }
}

function initialResumeStatus() {
  const run = loadSavedRun();
  return run ? combatCheckpointStatus(run) : null;
}

export default function AppM3() {
  const [m2Revision, setM2Revision] = useState(0);
  const [hubScreen, setHubScreen] = useState('title');
  const [combatOpen, setCombatOpen] = useState(false);
  const [combatRun, setCombatRun] = useState(null);
  const [combatCheckpoint, setCombatCheckpoint] = useState(null);
  const [resumeStatus, setResumeStatus] = useState(initialResumeStatus);
  const [missionCombatOpen, setMissionCombatOpen] = useState(false);
  const [travelRun, setTravelRun] = useState(null);
  const [equipmentOpen, setEquipmentOpen] = useState(false);
  const [equipmentRun, setEquipmentRun] = useState(null);
  const [bingoOpen, setBingoOpen] = useState(false);
  const [bingoRun, setBingoRun] = useState(null);
  const [pairPracticeRun, setPairPracticeRun] = useState(null);
  const [developmentOpen, setDevelopmentOpen] = useState(false);
  const [developmentStudentId, setDevelopmentStudentId] = useState(null);
  const [developmentRun, setDevelopmentRun] = useState(null);
  const [missionOpen, setMissionOpen] = useState(false);
  const [missionRun, setMissionRun] = useState(null);
  const [missionBriefingId, setMissionBriefingId] = useState(null);
  const [bondsOpen, setBondsOpen] = useState(false);
  const [bondsRun, setBondsRun] = useState(null);
  const [hospitalRun, setHospitalRun] = useState(null);
  const [mapRoomRun, setMapRoomRun] = useState(null);
  const [devOpen, setDevOpen] = useState(false);

  const handleHubScreenChange = useCallback(screen => {
    setHubScreen(screen);
    // A newly completed assignment has a different checkpoint identity. Refresh
    // when entering its hub so a previous campaign's Resume button cannot linger.
    if (screen === 'squad') setResumeStatus(initialResumeStatus());
  }, []);

  const openCombat = () => {
    const savedRun = loadSavedRun();
    const checkpoint = savedRun ? loadCombatCheckpoint(savedRun) : null;
    setCombatRun(savedRun);
    setCombatCheckpoint(checkpoint);
    setMissionCombatOpen(!!checkpoint?.battle?.missionEncounter);
    setCombatOpen(true);
  };

  const resumeBattle = () => {
    const savedRun = loadSavedRun();
    const checkpoint = savedRun ? loadCombatCheckpoint(savedRun) : null;
    if (!savedRun || !checkpoint) {
      setResumeStatus(null);
      return;
    }
    setCombatRun(savedRun);
    setCombatCheckpoint(checkpoint);
    setMissionCombatOpen(!!checkpoint.battle?.missionEncounter);
    setMissionOpen(false);
    setCombatOpen(true);
  };

  const openEquipment = () => { setEquipmentRun(loadSavedRun()); setEquipmentOpen(true); };
  const openBingoBook = () => { setBingoRun(loadSavedRun()); setBingoOpen(true); };
  const openDevelopment = (studentId = null) => { setDevelopmentStudentId(typeof studentId === 'string' ? studentId : null); setDevelopmentRun(loadSavedRun()); setDevelopmentOpen(true); };
  const openMissionBoard = () => {
    setMissionBriefingId(null);
    setMissionRun(loadSavedRun());
    setMissionOpen(true);
  };
  const openBonds = () => { setBondsRun(loadSavedRun()); setBondsOpen(true); };

  const syncRunCopies = updated => {
    setCombatRun(updated);
    setEquipmentRun(current => current ? updated : current);
    setBingoRun(current => current ? updated : current);
    setPairPracticeRun(current => current ? updated : current);
    setDevelopmentRun(current => current ? updated : current);
    setMissionRun(current => current ? updated : current);
    setBondsRun(current => current ? updated : current);
    setHospitalRun(current => current ? updated : current);
    setMapRoomRun(current => current ? updated : current);
  };

  const refreshResumeFor = run => setResumeStatus(run ? combatCheckpointStatus(run) : null);

  const updateEquipment = nextRun => {
    const hydrated = hydrateM3Run(nextRun);
    persistRun(hydrated);
    syncRunCopies(hydrated);
    refreshResumeFor(hydrated);
    setM2Revision(value => value + 1);
  };

  const updateMissionState = nextRun => {
    const hydrated = hydrateM3Run(nextRun);
    persistRun(hydrated);
    syncRunCopies(hydrated);
    refreshResumeFor(hydrated);
    setM2Revision(value => value + 1);
  };

  const openMapBriefing = missionId => {
    const latest = loadSavedRun();
    if (!latest || latest.missions?.activeMission || combatCheckpointStatus(latest)) return;
    const report = latest.lastMissionReport;
    const next = report?.finalized && !report.acknowledged ? acknowledgeMissionReport(latest) : latest;
    if (next !== latest) persistRun(next);
    setMapRoomRun(null);
    setMissionBriefingId(missionId);
    setMissionRun(next);
    setMissionOpen(true);
  };

  const openMissionCombat = nextRun => {
    const hydrated = hydrateM3Run(nextRun);
    persistRun(hydrated);
    syncRunCopies(hydrated);
    const checkpoint = loadCombatCheckpoint(hydrated);
    setCombatCheckpoint(checkpoint);
    setResumeStatus(checkpoint ? combatCheckpointStatus(hydrated) : null);
    setMissionOpen(false);
    setMissionCombatOpen(true);
    setCombatRun(hydrated);
    setCombatOpen(true);
  };

  const closeCombat = () => {
    setCombatOpen(false);
    setCombatCheckpoint(null);
    const latest = loadSavedRun() || combatRun;
    refreshResumeFor(latest);
    if (!missionCombatOpen) return;
    setMissionCombatOpen(false);
    if (latest) {
      setMissionBriefingId(null);
      setMissionRun(latest);
      setMissionOpen(true);
    }
  };

  const recordAnalysis = snapshot => {
    const baseRun = loadSavedRun() || combatRun;
    if (!baseRun || !snapshot) return;
    const updated = hydrateM3Run(recordBingoBookAnalysis(baseRun, snapshot));
    persistRun(updated);
    syncRunCopies(updated);
  };

  const checkpointCombat = useCallback(snapshot => {
    const baseRun = snapshot?.battle?.missionEncounter ? loadSavedRun() : combatRun || loadSavedRun();
    if (!baseRun || !snapshot?.battle || snapshot.battle.winner) return;
    const saved = saveCombatCheckpoint(baseRun, snapshot);
    if (saved) {
      setResumeStatus({
        round: Number(snapshot.battle.round || 1),
        missionEncounter: snapshot.battle.missionEncounter || null,
        savedAt: new Date().toISOString()
      });
    }
  }, [combatRun]);

  const clearCurrentCombatCheckpoint = useCallback(() => {
    const baseRun = combatRun || loadSavedRun();
    clearCombatCheckpoint(baseRun || null);
    setCombatCheckpoint(null);
    setResumeStatus(null);
  }, [combatRun]);

  const recordCombatResult = report => {
    const missionReport = report?.missionEncounterId || report?.missionId || report?.missionEncounterKind;
    const baseRun = loadSavedRun() || (missionReport ? null : combatRun);
    if (!canApplyCombatReport(baseRun, report)) return null;
    const result = applyCombatGrowth(baseRun, report, { day: baseRun.day });
    const withDevelopmentTelemetry = result.applied ? applyDevelopmentTelemetry(result.run, report) : result.run;
    const withCombatRelationships = report.missionEncounterId
      ? applyCombatRelationshipEvents(withDevelopmentTelemetry, report)
      : withDevelopmentTelemetry;
    const withMissionResources = report.missionEncounterId
      ? updateMissionResourcesFromCombatReport(withCombatRelationships, report)
      : withCombatRelationships;
    const withRelationshipSeeds = report.missionEncounterId
      ? recordCombatRelationshipSeeds(withMissionResources, report)
      : withMissionResources;

    let withMissionResult = withRelationshipSeeds;
    if (report.missionEncounterId) {
      if(report.missionEncounterKind==='herb-v28'){
        withMissionResult=applyHerbCombatResult(withRelationshipSeeds,report);
      } else if (report.missionEncounterKind === 'supply-v24') {
        withMissionResult = applySupplyCombatResult(withRelationshipSeeds, report);
      } else if (report.missionEncounterKind === 'mutant-cat') {
        withMissionResult = applyCatCombatResult(withRelationshipSeeds, report);
      } else if (report.missionEncounterKind === 'routine') {
        withMissionResult = applyRoutineEncounterCombatResult(withRelationshipSeeds, report);
      } else {
        withMissionResult = applyMissionEncounterCombatResult(withRelationshipSeeds, report);
      }
    }

    const updated = hydrateM3Run(withMissionResult);
    persistRun(updated);
    syncRunCopies(updated);
    clearCombatCheckpoint(baseRun);
    setCombatCheckpoint(null);
    setResumeStatus(null);
    if (result.applied) setM2Revision(value => value + 1);
    return result.summary;
  };

  const resumeLabel = resumeStatus?.missionEncounter?.title || 'Combat in Progress';

  return (
    <>
      <AppM2 key={m2Revision} initialScreen={m2Revision > 0 ? 'squad' : 'title'} onScreenChange={handleHubScreenChange}
        onCombat={openCombat} onDevelopment={openDevelopment}
        resumeBattle={resumeStatus ? { round: resumeStatus.round, label: resumeLabel, onResume: resumeBattle } : null}
        onNavigate={{ missions: openMissionBoard, bingo: openBingoBook, relationships: openBonds, equipment: openEquipment, pairPractice: () => setPairPracticeRun(loadSavedRun()), travel: () => setTravelRun(loadSavedRun()), hospital: () => setHospitalRun(loadSavedRun()), mapRoom: () => setMapRoomRun(loadSavedRun()) }}/>



      {travelRun && <TravelMenu run={travelRun} battlePending={!!resumeStatus} onClose={() => setTravelRun(null)} />}
      {equipmentOpen && equipmentRun && <EquipmentManager run={equipmentRun} onChange={updateEquipment} onClose={() => setEquipmentOpen(false)} />}
      {bingoOpen && bingoRun && <BingoBook run={bingoRun} onClose={() => setBingoOpen(false)} />}
      {pairPracticeRun && <IntegratedTraining run={pairPracticeRun} onChange={updateMissionState} onClose={() => setPairPracticeRun(null)} />}
      {developmentOpen && developmentRun && <NinjaDevelopment run={developmentRun} initialStudentId={developmentStudentId} onClose={() => setDevelopmentOpen(false)} />}
      {bondsOpen && bondsRun && <SquadBonds run={bondsRun} onClose={() => setBondsOpen(false)} />}
      {hospitalRun && <HospitalCare run={hospitalRun} battlePending={!!resumeStatus} onChange={updateMissionState} onClose={() => setHospitalRun(null)} />}
      {mapRoomRun && <MapRoom run={mapRoomRun} battlePending={!!resumeStatus} onChange={updateMissionState} onBriefing={openMapBriefing} onClose={() => setMapRoomRun(null)} />}
      {missionOpen && missionRun && <MissionBoard run={missionRun} initialMissionId={missionBriefingId} initialBriefing={!!missionBriefingId} onChange={updateMissionState} onOpenCombat={openMissionCombat} onClose={() => setMissionOpen(false)} />}
      {combatOpen && <CombatSandbox
        run={combatRun}
        initialCheckpoint={combatCheckpoint}
        onCheckpoint={checkpointCombat}
        onCheckpointClear={clearCurrentCombatCheckpoint}
        onAnalyze={recordAnalysis}
        onCombatComplete={recordCombatResult}
        onClose={closeCombat}
      />}
    </>
  );
}

