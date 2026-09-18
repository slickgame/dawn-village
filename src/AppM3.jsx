import React, { useState } from 'react';
import AppM2 from './AppM2.jsx';
import CombatSandbox from './MissionAwareCombatSandbox.jsx';
import EquipmentManager from './EquipmentManager.jsx';
import BingoBook from './BingoBook.jsx';
import UnifiedTraining from './UnifiedTraining.jsx';
import NinjaDevelopment from './NinjaDevelopment.jsx';
import MissionBoard from './MissionBoard.jsx';
import SquadBonds from './SquadBonds.jsx';
import { ensureRunDevelopment } from './training.js';
import { ensurePrototypeVisuals } from './geninAssets.js';
import { ensureAdultGeninRun } from './generator.js';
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
import { updateMissionResourcesFromCombatReport } from './missionPersistence.js';
import {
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
                ensureRunDevelopment(ensureAdultGeninRun(run))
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
  return withRelationships;
}

function loadSavedRun() {
  try {
    const save = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!save?.run) return null;
    const hydrated = hydrateM3Run(save.run);
    localStorage.setItem(SAVE_KEY, JSON.stringify({ ...save, run: hydrated }));
    return hydrated;
  } catch {
    return null;
  }
}

function persistRun(run) {
  try {
    const save = JSON.parse(localStorage.getItem(SAVE_KEY)) || {};
    // Any M3/M4 player-facing flow happens after an assignment exists. Persist the
    // underlying M2 screen as the squad hub so closing missions/training/combat does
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
  const [combatOpen, setCombatOpen] = useState(false);
  const [combatRun, setCombatRun] = useState(null);
  const [combatCheckpoint, setCombatCheckpoint] = useState(null);
  const [resumeStatus, setResumeStatus] = useState(initialResumeStatus);
  const [missionCombatOpen, setMissionCombatOpen] = useState(false);
  const [equipmentOpen, setEquipmentOpen] = useState(false);
  const [equipmentRun, setEquipmentRun] = useState(null);
  const [bingoOpen, setBingoOpen] = useState(false);
  const [bingoRun, setBingoRun] = useState(null);
  const [trainingOpen, setTrainingOpen] = useState(false);
  const [trainingRun, setTrainingRun] = useState(null);
  const [developmentOpen, setDevelopmentOpen] = useState(false);
  const [developmentRun, setDevelopmentRun] = useState(null);
  const [missionOpen, setMissionOpen] = useState(false);
  const [missionRun, setMissionRun] = useState(null);
  const [bondsOpen, setBondsOpen] = useState(false);
  const [bondsRun, setBondsRun] = useState(null);
  const [devOpen, setDevOpen] = useState(false);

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
  const openTraining = () => { setTrainingRun(loadSavedRun()); setTrainingOpen(true); };
  const openDevelopment = () => { setDevelopmentRun(loadSavedRun()); setDevelopmentOpen(true); };
  const openMissionBoard = () => { setMissionRun(loadSavedRun()); setMissionOpen(true); };
  const openBonds = () => { setBondsRun(loadSavedRun()); setBondsOpen(true); };

  const syncRunCopies = updated => {
    setCombatRun(updated);
    setEquipmentRun(current => current ? updated : current);
    setBingoRun(current => current ? updated : current);
    setTrainingRun(current => current ? updated : current);
    setDevelopmentRun(current => current ? updated : current);
    setMissionRun(current => current ? updated : current);
    setBondsRun(current => current ? updated : current);
  };

  const refreshResumeFor = run => setResumeStatus(run ? combatCheckpointStatus(run) : null);

  const updateEquipment = nextRun => {
    const hydrated = hydrateM3Run(nextRun);
    persistRun(hydrated);
    syncRunCopies(hydrated);
    refreshResumeFor(hydrated);
  };

  const updateTraining = nextRun => {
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

  const checkpointCombat = snapshot => {
    const baseRun = combatRun || loadSavedRun();
    if (!baseRun || !snapshot?.battle || snapshot.battle.winner) return;
    const saved = saveCombatCheckpoint(baseRun, snapshot);
    if (saved) {
      setResumeStatus({
        round: Number(snapshot.battle.round || 1),
        missionEncounter: snapshot.battle.missionEncounter || null,
        savedAt: new Date().toISOString()
      });
    }
  };

  const clearCurrentCombatCheckpoint = () => {
    const baseRun = combatRun || loadSavedRun();
    clearCombatCheckpoint(baseRun || null);
    setCombatCheckpoint(null);
    setResumeStatus(null);
  };

  const recordCombatResult = report => {
    const baseRun = loadSavedRun() || combatRun;
    if (!baseRun || !report) return null;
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
      if (report.missionEncounterKind === 'routine') {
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
      <AppM2 key={m2Revision} initialScreen={m2Revision > 0 ? 'squad' : 'title'} />

      {resumeStatus && <button className="m4-resume-battle" type="button" onClick={resumeBattle}>
        <span>Autosave available · Round {resumeStatus.round}</span>
        <b>Resume {resumeLabel}</b>
      </button>}

      <nav className="m4-player-nav" aria-label="Prototype game navigation">
        <button type="button" onClick={openMissionBoard}>Mission Board</button>
        <button type="button" onClick={openTraining}>Training</button>
        <button type="button" onClick={openBonds}>Squad Bonds</button>
        <button type="button" onClick={openEquipment}>Equipment</button>
        <button type="button" onClick={openDevelopment}>Development</button>
        <button type="button" onClick={openBingoBook}>Bingo Book</button>
      </nav>

      <button className="m4-dev-toggle" type="button" onClick={() => setDevOpen(value => !value)}>DEV</button>
      {devOpen && <aside className="m4-dev-panel">
        <small>Prototype shortcuts kept separate from player-facing navigation.</small>
        <button type="button" onClick={openCombat}>Combat Test</button>
      </aside>}

      {equipmentOpen && equipmentRun && <EquipmentManager run={equipmentRun} onChange={updateEquipment} onClose={() => setEquipmentOpen(false)} />}
      {bingoOpen && bingoRun && <BingoBook run={bingoRun} onClose={() => setBingoOpen(false)} />}
      {trainingOpen && trainingRun && <UnifiedTraining run={trainingRun} onChange={updateTraining} onClose={() => setTrainingOpen(false)} />}
      {developmentOpen && developmentRun && <NinjaDevelopment run={developmentRun} onClose={() => setDevelopmentOpen(false)} />}
      {bondsOpen && bondsRun && <SquadBonds run={bondsRun} onClose={() => setBondsOpen(false)} />}
      {missionOpen && missionRun && <MissionBoard run={missionRun} onChange={updateMissionState} onOpenCombat={openMissionCombat} onClose={() => setMissionOpen(false)} />}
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
