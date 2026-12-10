import {applyHerbCombatResult} from './herbMission.js';
import {applySupplyCombatResult} from './supplyMission.js';
import React, { useCallback, useEffect, useRef, useState } from 'react';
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
import { ensureChestLootDiscoveries } from './chestLootDiscovery.js';
import { ensurePrototypeVisuals } from './geninAssets.js';
import { ensureEquipmentState } from './equipment.js';
import { ensureBingoBookState, recordBingoBookAnalysis } from './bingoBook.js';
import { applyCombatGrowth, ensureCombatGrowthState } from './combatGrowth.js';
import { ensureMasteryTrainingState } from './masteryTraining.js';
import { applyDevelopmentTelemetry, ensureDevelopmentTelemetryState } from './developmentTelemetry.js';
import { ensureMissionState } from './missionGeneration.js';
import { applyMissionEncounterCombatResult } from './missionEncounter.js';
import { applyRoutineEncounterCombatResult, ensureRoutineEncounterState } from './routineEncounter.js';
import { missionDeploymentDraft, missionDeploymentRoster } from './missionDeployment.js';
import { readyPackingOptions, readyPackingReason } from './readyWeapons.js';
import { scrollPackingOptions, scrollPackingReason } from './arsenalScrolls.js';
import { ensureMissionObjectiveState } from './missionObjectives.js';
import { recordCombatRelationshipSeeds } from './relationshipSeeds.js';
import { applyMissionRelationshipReport, ensureRelationshipState } from './relationships.js';
import { applyCombatRelationshipEvents } from './combatRelationshipPersistence.js';
import { acknowledgeMissionReport, updateMissionResourcesFromCombatReport } from './missionPersistence.js';
import { openObjectiveChest, storeObjectiveChestContents } from './missionRewards.js';
import { readCampaign, saveCampaign } from './campaignSaves.js';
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
import './campaign-saves.css';

const fullScreenDialogStyle = {
  inset: 0, margin: 0, border: 0, padding: 0, width: '100%', height: '100%',
  maxWidth: 'none', maxHeight: 'none', background: 'transparent',
};

function BingoBookDialog({ run, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog ref={ref} aria-label="Bingo Book" onClose={onClose} style={fullScreenDialogStyle}>
      <BingoBook run={run} onClose={() => ref.current.close()} />
    </dialog>
  );
}

function BriefingEquipmentDialog({ run, onChange, onClose, initialCharacterId, readOnly }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog ref={ref} aria-label="Review Equipment" style={fullScreenDialogStyle}
      onClose={event => { if (event.target === event.currentTarget) onClose(); }}>
      <EquipmentManager run={run} initialCharacterId={initialCharacterId} readOnly={readOnly} onChange={onChange}
        onClose={() => ref.current.close()} />
    </dialog>
  );
}

function reconcilePackedEquipment(before, run) {
  const mission = run.missions?.activeMission;
  if (mission?.status !== 'accepted' || !mission.packing || before.missions?.activeMission?.id !== mission.id) return run;

  const packing = mission.packing;
  const edited = { ...packing };
  if (Array.isArray(packing.scrollWeapons) && !scrollPackingReason(before) && scrollPackingReason(run)) {
    const available = new Set(scrollPackingOptions(run).map(weapon => weapon.id));
    edited.scrollWeapons = packing.scrollWeapons.filter(id => available.has(id));
  }
  if (Array.isArray(packing.readyWeapons) && !readyPackingReason(before) && readyPackingReason(run)) {
    const choices = readyPackingOptions(run);
    const required = choices.filter(weapon => weapon.equipped).map(weapon => weapon.id);
    const allowed = new Set(choices.map(weapon => weapon.id));
    const retained = packing.readyWeapons.filter(id => allowed.has(id) && !edited.scrollWeapons?.includes(id));
    edited.readyWeapons = [...new Set([...required, ...retained])].slice(0, 2);
  }

  if (edited.scrollWeapons === packing.scrollWeapons && edited.readyWeapons === packing.readyWeapons) return run;
  return { ...run, missions: { ...run.missions, activeMission: { ...mission, packing: edited } } };
}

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
  return ensureChestLootDiscoveries(ensureHospitalCareState(withRelationships));
}

export default function AppM3({ initialCampaignId = null, startAtMissionBoard = false, initialBoardMissionId = null }) {
  const activeCampaignId = useRef(initialCampaignId);
  const [initialCampaignRun] = useState(() => initialCampaignId ? hydrateM3Run(readCampaign(initialCampaignId)?.run) : null);
  const [initialResume] = useState(() => initialCampaignRun ? combatCheckpointStatus(initialCampaignRun, initialCampaignId) : null);
  const pendingSave = useRef(null);
  const [m2Revision, setM2Revision] = useState(0);
  const [hubScreen, setHubScreen] = useState(initialCampaignRun ? 'squad' : 'title');
  const [combatOpen, setCombatOpen] = useState(false);
  const [combatCampaignId, setCombatCampaignId] = useState(null);
  const [combatRun, setCombatRun] = useState(null);
  const [combatCheckpoint, setCombatCheckpoint] = useState(null);
  const [resumeStatus, setResumeStatus] = useState(initialResume);
  const [hasPendingSave, setHasPendingSave] = useState(false);
  const [missionCombatOpen, setMissionCombatOpen] = useState(false);
  const [travelRun, setTravelRun] = useState(null);
  const [equipmentSource, setEquipmentSource] = useState(null);
  const [equipmentRun, setEquipmentRun] = useState(null);
  const [equipmentCharacterId, setEquipmentCharacterId] = useState(null);
  const [bingoOpen, setBingoOpen] = useState(false);
  const [bingoRun, setBingoRun] = useState(null);
  const [pairPracticeRun, setPairPracticeRun] = useState(null);
  const [developmentOpen, setDevelopmentOpen] = useState(false);
  const [developmentStudentId, setDevelopmentStudentId] = useState(null);
  const [developmentRun, setDevelopmentRun] = useState(null);
  const [missionOpen, setMissionOpen] = useState(startAtMissionBoard && !!initialCampaignRun && !initialResume);
  const [missionRun, setMissionRun] = useState(startAtMissionBoard ? initialCampaignRun : null);
  const [missionBriefingId, setMissionBriefingId] = useState(null);
  const [bondsOpen, setBondsOpen] = useState(false);
  const [bondsRun, setBondsRun] = useState(null);
  const [hospitalRun, setHospitalRun] = useState(null);
  const [mapRoomRun, setMapRoomRun] = useState(null);
  const [devOpen, setDevOpen] = useState(false);
  const renderedCampaignId = activeCampaignId.current;
  const equipmentReadOnly = combatOpen || !!resumeStatus || equipmentRun?.missions?.activeMission?.status === 'deployed';

  const resolveCampaign = useCallback((id = activeCampaignId.current) => {
    const stored = readCampaign(id);
    const pending = pendingSave.current;
    return pending?.id === id ? { ...stored, ...pending.data, id } : stored;
  }, []);

  const loadSavedRun = useCallback(id => {
    try { return hydrateM3Run(resolveCampaign(id)?.run); } catch { return null; }
  }, [resolveCampaign]);

  const persistRun = useCallback((run, checkpointToClear = null) => {
    const id = activeCampaignId.current;
    if (!id) return false;
    const pending = pendingSave.current;
    const checkpoint = checkpointToClear || (pending?.id === id ? pending.checkpointToClear : null);
    // All M3/M4 campaign menus belong to the squad already accepted in M2.
    const data = { screen: 'squad', run };
    if (!saveCampaign(id, data)) {
      pendingSave.current = { id, data, checkpointToClear: checkpoint };
      setHasPendingSave(true);
      return false;
    }
    if (checkpoint) clearCombatCheckpoint(checkpoint, id);
    pendingSave.current = null;
    setHasPendingSave(false);
    return true;
  }, []);

  const retryPendingSave = useCallback(() => {
    const pending = pendingSave.current;
    return !pending || persistRun(pending.data.run);
  }, [persistRun]);

  const canChangeCampaign = useCallback(id => (
    id === activeCampaignId.current || retryPendingSave()
  ), [retryPendingSave]);

  const handleCampaignChange = useCallback(id => {
    if (id === activeCampaignId.current) return;
    activeCampaignId.current = id;
    setCombatOpen(false);
    setCombatRun(null);
    setCombatCampaignId(null);
    setCombatCheckpoint(null);
    setMissionCombatOpen(false);
    setMissionOpen(false);
    setMissionRun(null);
    setMissionBriefingId(null);
    setEquipmentSource(null);
    setEquipmentRun(null);
    setEquipmentCharacterId(null);
    setBingoOpen(false);
    setBingoRun(null);
    setDevelopmentOpen(false);
    setDevelopmentRun(null);
    setBondsOpen(false);
    setBondsRun(null);
    setPairPracticeRun(null);
    setTravelRun(null);
    setHospitalRun(null);
    setMapRoomRun(null);
  }, []);

  const handleHubScreenChange = useCallback(screen => {
    setHubScreen(screen);
    const id = activeCampaignId.current;
    if (screen === 'squad' && id) setResumeStatus(combatCheckpointStatus(loadSavedRun(id), id));
    else setResumeStatus(null);
  }, [loadSavedRun]);

  const openCombat = () => {
    const id = activeCampaignId.current;
    const savedRun = loadSavedRun();
    const checkpoint = id && savedRun ? loadCombatCheckpoint(savedRun, id) : null;
    setCombatCampaignId(id);
    setCombatRun(savedRun);
    setCombatCheckpoint(checkpoint);
    setMissionCombatOpen(!!checkpoint?.battle?.missionEncounter);
    setCombatOpen(true);
  };

  const resumeBattle = () => {
    const id = activeCampaignId.current;
    const savedRun = loadSavedRun();
    const checkpoint = id && savedRun ? loadCombatCheckpoint(savedRun, id) : null;
    if (!savedRun || !checkpoint) {
      setResumeStatus(null);
      return;
    }
    setCombatCampaignId(id);
    setCombatRun(savedRun);
    setCombatCheckpoint(checkpoint);
    setMissionCombatOpen(!!checkpoint.battle?.missionEncounter);
    setMissionOpen(false);
    setCombatOpen(true);
  };

  const openEquipment = () => {
    setEquipmentCharacterId(null);
    setEquipmentRun(loadSavedRun());
    setEquipmentSource('squad');
  };
  const openBriefingEquipment = characterId => {
    const roster = missionDeploymentRoster(missionRun).filter(member => member.available);
    const availableIds = new Set(roster.map(member => member.id));
    const draft = missionRun?.missions?.activeMission?.status === 'accepted'
      ? missionDeploymentDraft(missionRun)
      : null;
    const candidates = [characterId, draft?.leaderId, ...(draft?.slots || []), 'player-jonin'];
    setEquipmentCharacterId(candidates.find(id => availableIds.has(id)) ?? roster[0]?.id ?? null);
    setEquipmentRun(missionRun);
    setEquipmentSource('briefing');
  };
  const closeEquipment = () => {
    setEquipmentCharacterId(null);
    setEquipmentSource(null);
    setEquipmentRun(null);
  };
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

  const refreshResumeFor = run => {
    const id = activeCampaignId.current;
    setResumeStatus(run && id ? combatCheckpointStatus(run, id) : null);
  };

  const updateEquipment = nextRun => {
    if (!equipmentRun || !renderedCampaignId || renderedCampaignId !== activeCampaignId.current
      || equipmentReadOnly || combatCheckpointStatus(equipmentRun, renderedCampaignId)) return;
    const hydrated = reconcilePackedEquipment(equipmentRun, hydrateM3Run(nextRun));
    persistRun(hydrated);
    syncRunCopies(hydrated);
    refreshResumeFor(hydrated);
    setM2Revision(value => value + 1);
  };

  const updateMissionState = nextRun => {
    if (!renderedCampaignId || renderedCampaignId !== activeCampaignId.current) return;
    const hydrated = hydrateM3Run(nextRun);
    persistRun(hydrated);
    syncRunCopies(hydrated);
    refreshResumeFor(hydrated);
    setM2Revision(value => value + 1);
  };

  const claimMissionObjectiveChest = (missionId, objectiveId, action) => {
    if (!renderedCampaignId || renderedCampaignId !== activeCampaignId.current) {
      return { ok: false, reason: 'This campaign is no longer active.' };
    }
    // A second action must resolve against the most recent saved chest receipt.
    const latest = loadSavedRun(renderedCampaignId);
    if (!latest || combatCheckpointStatus(latest, renderedCampaignId)) {
      return { ok: false, reason: 'Rewards can be opened after returning to Dawn.' };
    }
    const result = action === 'store'
      ? storeObjectiveChestContents(latest, missionId, objectiveId)
      : openObjectiveChest(latest, missionId, objectiveId);
    if (result.ok) {
      updateMissionState(result.run);
    } else if (latest !== missionRun) {
      syncRunCopies(latest);
    }
    return result;
  };

  const openMapBriefing = missionId => {
    if (!renderedCampaignId || renderedCampaignId !== activeCampaignId.current) return;
    const latest = loadSavedRun();
    if (!latest || latest.missions?.activeMission || combatCheckpointStatus(latest, activeCampaignId.current)) return;
    const report = latest.lastMissionReport;
    const next = report?.finalized && !report.acknowledged ? acknowledgeMissionReport(latest) : latest;
    if (next !== latest) persistRun(next);
    setMapRoomRun(null);
    setMissionBriefingId(missionId);
    setMissionRun(next);
    setMissionOpen(true);
  };

  const openMissionCombat = nextRun => {
    if (!renderedCampaignId || renderedCampaignId !== activeCampaignId.current) return;
    const hydrated = hydrateM3Run(nextRun);
    persistRun(hydrated);
    syncRunCopies(hydrated);
    const id = activeCampaignId.current;
    const checkpoint = id ? loadCombatCheckpoint(hydrated, id) : null;
    setCombatCampaignId(id);
    setCombatCheckpoint(checkpoint);
    setResumeStatus(checkpoint ? combatCheckpointStatus(hydrated, id) : null);
    setMissionOpen(false);
    setMissionCombatOpen(true);
    setCombatRun(hydrated);
    setCombatOpen(true);
  };

  const closeCombat = () => {
    setCombatOpen(false);
    setCombatCampaignId(null);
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
    if (!combatCampaignId || activeCampaignId.current !== combatCampaignId) return;
    const baseRun = loadSavedRun() || combatRun;
    if (!baseRun || !snapshot) return;
    const updated = hydrateM3Run(recordBingoBookAnalysis(baseRun, snapshot));
    persistRun(updated);
    syncRunCopies(updated);
  };

  const checkpointCombat = useCallback(snapshot => {
    if (!combatCampaignId || activeCampaignId.current !== combatCampaignId) return;
    const baseRun = snapshot?.battle?.missionEncounter ? loadSavedRun(combatCampaignId) : combatRun || loadSavedRun(combatCampaignId);
    if (!baseRun || !snapshot?.battle || snapshot.battle.winner) return;
    const saved = saveCombatCheckpoint(baseRun, snapshot, combatCampaignId);
    if (saved) {
      setResumeStatus({
        round: Number(snapshot.battle.round || 1),
        missionEncounter: snapshot.battle.missionEncounter || null,
        savedAt: new Date().toISOString()
      });
    }
  }, [combatCampaignId, combatRun, loadSavedRun]);

  const clearCurrentCombatCheckpoint = useCallback(() => {
    if (!combatCampaignId || activeCampaignId.current !== combatCampaignId) return;
    const baseRun = combatRun || loadSavedRun(combatCampaignId);
    if (!pendingSave.current?.checkpointToClear) clearCombatCheckpoint(baseRun || null, combatCampaignId);
    setCombatCheckpoint(null);
    setResumeStatus(null);
  }, [combatCampaignId, combatRun, loadSavedRun]);

  const recordCombatResult = report => {
    if (!combatCampaignId || activeCampaignId.current !== combatCampaignId) return null;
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
    persistRun(updated, baseRun);
    syncRunCopies(updated);
    setCombatCheckpoint(null);
    setResumeStatus(null);
    if (result.applied) setM2Revision(value => value + 1);
    return result.summary;
  };

  const resumeLabel = resumeStatus?.missionEncounter?.title || 'Combat in Progress';

  return (
    <>
      <AppM2 key={m2Revision} initialScreen={m2Revision > 0 || initialCampaignRun ? 'squad' : 'title'} onScreenChange={handleHubScreenChange}
        initialCampaign={resolveCampaign()} onCampaignChange={handleCampaignChange} canChangeCampaign={canChangeCampaign}
        resolveCampaign={resolveCampaign}
        onCombat={openCombat} onDevelopment={openDevelopment}
        resumeBattle={resumeStatus ? { round: resumeStatus.round, label: resumeLabel, onResume: resumeBattle } : null}
        onNavigate={{ missions: openMissionBoard, bingo: openBingoBook, relationships: openBonds, equipment: openEquipment, pairPractice: () => setPairPracticeRun(loadSavedRun()), travel: () => setTravelRun(loadSavedRun()), hospital: () => setHospitalRun(loadSavedRun()), mapRoom: () => setMapRoomRun(loadSavedRun()) }}/>



      {travelRun && <TravelMenu run={travelRun} battlePending={!!resumeStatus} onClose={() => setTravelRun(null)} />}
      {equipmentSource === 'squad' && equipmentRun && <EquipmentManager run={equipmentRun}
        readOnly={equipmentReadOnly} onChange={updateEquipment} onClose={closeEquipment} />}
      {bingoOpen && bingoRun && <BingoBookDialog run={bingoRun} onClose={() => setBingoOpen(false)} />}
      {pairPracticeRun && <IntegratedTraining run={pairPracticeRun} onChange={updateMissionState} onClose={() => setPairPracticeRun(null)} />}
      {developmentOpen && developmentRun && <NinjaDevelopment run={developmentRun} initialStudentId={developmentStudentId} onClose={() => setDevelopmentOpen(false)} />}
      {bondsOpen && bondsRun && <SquadBonds run={bondsRun} onClose={() => setBondsOpen(false)} />}
      {hospitalRun && <HospitalCare run={hospitalRun} battlePending={!!resumeStatus} onChange={updateMissionState} onClose={() => setHospitalRun(null)} />}
      {mapRoomRun && <MapRoom run={mapRoomRun} battlePending={!!resumeStatus} onChange={updateMissionState} onBriefing={openMapBriefing} onClose={() => setMapRoomRun(null)} />}
      {missionOpen && missionRun && <MissionBoard run={missionRun} initialMissionId={missionBriefingId || initialBoardMissionId} initialBriefing={!!missionBriefingId} onChange={updateMissionState} onOpenObjectiveChest={claimMissionObjectiveChest} onOpenCombat={openMissionCombat} onOpenBingoBook={openBingoBook} onReviewEquipment={openBriefingEquipment} onClose={() => setMissionOpen(false)} />}
      {equipmentSource === 'briefing' && equipmentRun && <BriefingEquipmentDialog run={equipmentRun}
        initialCharacterId={equipmentCharacterId} readOnly={equipmentReadOnly}
        onChange={updateEquipment} onClose={closeEquipment} />}
      {combatOpen && <CombatSandbox
        run={combatRun}
        initialCheckpoint={combatCheckpoint}
        onCheckpoint={checkpointCombat}
        onCheckpointClear={clearCurrentCombatCheckpoint}
        onAnalyze={recordAnalysis}
        onCombatComplete={recordCombatResult}
        onClose={closeCombat}
      />}
      {hasPendingSave && <aside className="dv-campaign-save-warning" role="alert">
        <span>This campaign has unsaved progress. Free up browser storage and retry saving.</span>
        <button type="button" onClick={retryPendingSave}>Retry save</button>
      </aside>}
    </>
  );
}
