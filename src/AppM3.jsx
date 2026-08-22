import React, { useState } from 'react';
import AppM2 from './AppM2.jsx';
import CombatSandbox from './MissionAwareCombatSandbox.jsx';
import EquipmentManager from './EquipmentManager.jsx';
import BingoBook from './BingoBook.jsx';
import MasteryTraining from './MasteryTraining.jsx';
import NinjaDevelopment from './NinjaDevelopment.jsx';
import MissionBoard from './MissionBoard.jsx';
import SquadBonds from './SquadBonds.jsx';
import { ensureRunDevelopment } from './training.js';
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
import { updateMissionResourcesFromCombatReport } from './missionPersistence.js';
import {
  clearCombatCheckpoint,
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
                ensureRunDevelopment(run)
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
    return save?.run ? hydrateM3Run(save.run) : null;
  } catch {
    return null;
  }
}

function persistRun(run) {
  try {
    const save = JSON.parse(localStorage.getItem(SAVE_KEY)) || {};
    localStorage.setItem(SAVE_KEY, JSON.stringify({ ...save, run }));
  } catch {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ screen: 'squad', run }));
  }
}

export default function AppM3() {
  const [m2Revision, setM2Revision] = useState(0);
  const [combatOpen, setCombatOpen] = useState(false);
  const [combatRun, setCombatRun] = useState(null);
  const [combatCheckpoint, setCombatCheckpoint] = useState(null);
  const [missionCombatOpen, setMissionCombatOpen] = useState(false);
  const [equipmentOpen, setEquipmentOpen] = useState(false);
  const [equipmentRun, setEquipmentRun] = useState(null);
  const [bingoOpen, setBingoOpen] = useState(false);
  const [bingoRun, setBingoRun] = useState(null);
  const [masteryOpen, setMasteryOpen] = useState(false);
  const [masteryRun, setMasteryRun] = useState(null);
  const [developmentOpen, setDevelopmentOpen] = useState(false);
  const [developmentRun, setDevelopmentRun] = useState(null);
  const [missionOpen, setMissionOpen] = useState(false);
  const [missionRun, setMissionRun] = useState(null);
  const [bondsOpen, setBondsOpen] = useState(false);
  const [bondsRun, setBondsRun] = useState(null);

  const openCombat = () => {
    const savedRun = loadSavedRun();
    setCombatRun(savedRun);
    setCombatCheckpoint(savedRun ? loadCombatCheckpoint(savedRun) : null);
    setMissionCombatOpen(false);
    setCombatOpen(true);
  };
  const openEquipment = () => { setEquipmentRun(loadSavedRun()); setEquipmentOpen(true); };
  const openBingoBook = () => { setBingoRun(loadSavedRun()); setBingoOpen(true); };
  const openMasteryTraining = () => { setMasteryRun(loadSavedRun()); setMasteryOpen(true); };
  const openDevelopment = () => { setDevelopmentRun(loadSavedRun()); setDevelopmentOpen(true); };
  const openMissionBoard = () => { setMissionRun(loadSavedRun()); setMissionOpen(true); };
  const openBonds = () => { setBondsRun(loadSavedRun()); setBondsOpen(true); };

  const syncRunCopies = updated => {
    setCombatRun(updated);
    setEquipmentRun(current => current ? updated : current);
    setBingoRun(current => current ? updated : current);
    setMasteryRun(current => current ? updated : current);
    setDevelopmentRun(current => current ? updated : current);
    setMissionRun(current => current ? updated : current);
    setBondsRun(current => current ? updated : current);
  };

  const updateEquipment = nextRun => {
    const hydrated = hydrateM3Run(nextRun);
    setEquipmentRun(hydrated); setCombatRun(hydrated);
    setBingoRun(current => current ? hydrated : current);
    setMasteryRun(current => current ? hydrated : current);
    setDevelopmentRun(current => current ? hydrated : current);
    setMissionRun(current => current ? hydrated : current);
    setBondsRun(current => current ? hydrated : current);
    persistRun(hydrated);
  };

  const updateMasteryTraining = nextRun => {
    const hydrated = hydrateM3Run(nextRun);
    persistRun(hydrated); syncRunCopies(hydrated); setM2Revision(value => value + 1);
  };

  const updateMissionState = nextRun => {
    const hydrated = hydrateM3Run(nextRun);
    persistRun(hydrated); syncRunCopies(hydrated); setM2Revision(value => value + 1);
  };

  const openMissionCombat = nextRun => {
    const hydrated = hydrateM3Run(nextRun);
    persistRun(hydrated);
    syncRunCopies(hydrated);
    setCombatCheckpoint(loadCombatCheckpoint(hydrated));
    setMissionOpen(false);
    setMissionCombatOpen(true);
    setCombatRun(hydrated);
    setCombatOpen(true);
  };

  const closeCombat = () => {
    setCombatOpen(false);
    setCombatCheckpoint(null);
    if (!missionCombatOpen) return;
    const latest = loadSavedRun() || combatRun;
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
    persistRun(updated); syncRunCopies(updated);
  };

  const checkpointCombat = snapshot => {
    const baseRun = combatRun || loadSavedRun();
    if (!baseRun || !snapshot?.battle || snapshot.battle.winner) return;
    saveCombatCheckpoint(baseRun, snapshot);
  };

  const clearCurrentCombatCheckpoint = () => {
    const baseRun = combatRun || loadSavedRun();
    clearCombatCheckpoint(baseRun || null);
    setCombatCheckpoint(null);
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
    persistRun(updated); syncRunCopies(updated);
    clearCombatCheckpoint(baseRun);
    setCombatCheckpoint(null);
    if (result.applied) setM2Revision(value => value + 1);
    return result.summary;
  };

  return (
    <>
      <AppM2 key={m2Revision} />
      <button className="m40a-launcher" onClick={openMissionBoard} type="button"><span>M4.1B</span>Mission Board</button>
      <button className="m42a-launcher" onClick={openBonds} type="button"><span>M4.2B</span>Squad Bonds</button>
      <button className="m32f-bingo-launcher" onClick={openBingoBook} type="button"><span>M3.2F</span>Bingo Book</button>
      <button className="m32d-launcher" onClick={openEquipment} type="button"><span>M3.2D</span>Equipment</button>
      <button className="m33d-training-launcher" onClick={openMasteryTraining} type="button"><span>M3.3D</span>Mastery Training</button>
      <button className="m33e-development-launcher" onClick={openDevelopment} type="button"><span>M3.3E</span>Development Records</button>
      <button className="m3-launcher" onClick={openCombat} type="button"><span>M3.3C</span>Combat Test</button>
      {equipmentOpen && equipmentRun && <EquipmentManager run={equipmentRun} onChange={updateEquipment} onClose={() => setEquipmentOpen(false)} />}
      {bingoOpen && bingoRun && <BingoBook run={bingoRun} onClose={() => setBingoOpen(false)} />}
      {masteryOpen && masteryRun && <MasteryTraining run={masteryRun} onChange={updateMasteryTraining} onClose={() => setMasteryOpen(false)} />}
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
