import React, { useCallback, useRef, useState } from 'react';
import DawnVillageCrest from './DawnVillageCrest.jsx';
import MissionBoard from './MissionBoard.jsx';
import MissionAwareCombatSandbox from './MissionAwareCombatSandbox.jsx';
import { activeMissionCombatSpec } from './combat.js';
import { canApplyCombatReport } from './combatCheckpoint.js';
import { applyCombatGrowth, ensureCombatGrowthState } from './combatGrowth.js';
import { applyCombatRelationshipEvents } from './combatRelationshipPersistence.js';
import { applyDevelopmentTelemetry, ensureDevelopmentTelemetryState } from './developmentTelemetry.js';
import { ensureBingoBookState, recordBingoBookAnalysis } from './bingoBook.js';
import { ensureChestLootDiscoveries } from './chestLootDiscovery.js';
import { ensureEquipmentState } from './equipment.js';
import { ensurePrototypeVisuals } from './geninAssets.js';
import { generateSquad } from './generator.js';
import { ensureHospitalCareState } from './hospitalCare.js';
import { finalizeCreator, freshCreator } from './joninCreation.js';
import { ensureMasteryTrainingState } from './masteryTraining.js';
import { applyMissionEncounterCombatResult } from './missionEncounter.js';
import { ensureMissionState, lanternRunContract } from './missionGeneration.js';
import { ensureMissionObjectiveState } from './missionObjectives.js';
import { updateMissionResourcesFromCombatReport } from './missionPersistence.js';
import { recordCombatRelationshipSeeds } from './relationshipSeeds.js';
import { applyMissionRelationshipReport, ensureRelationshipState } from './relationships.js';
import { applyRoutineEncounterCombatResult, ensureRoutineEncounterState } from './routineEncounter.js';
import { applyCatCombatResult } from './catEscalation.js';
import { applyHerbCombatResult } from './herbMission.js';
import { applySupplyCombatResult } from './supplyMission.js';
import { ensureIntegratedRun } from './trainingIntegration.js';
import './lanternRewardsPlaytest.css';

// This playtest shares gameplay code with the campaign, but does not mount AppM3
// or call any campaign-save or combat-checkpoint storage API.
const SEED = 'lantern-campaign-0';

function prepareRun(run) {
  let next = ensureIntegratedRun(run);
  next = ensureEquipmentState(next);
  next = ensurePrototypeVisuals(next);
  next = ensureBingoBookState(next);
  next = ensureCombatGrowthState(next);
  next = ensureMasteryTrainingState(next);
  next = ensureDevelopmentTelemetryState(next);
  next = ensureMissionState(next);
  next = ensureRoutineEncounterState(next);
  next = ensureMissionObjectiveState(next);
  next = ensureRelationshipState(next);
  if (next.lastMissionReport?.finalized) next = applyMissionRelationshipReport(next, next.lastMissionReport);
  return ensureChestLootDiscoveries(ensureHospitalCareState(next));
}

function newRun() {
  const jonin = finalizeCreator({ ...freshCreator(), name: 'Rin', affinity: 'Fire',
    primary: 'Ninjutsu', secondary: 'Taijutsu', specialty: 'Generalist', selectedTechniqueIds: ['ember-shot'] });
  // The successful patrol unlocks the genuine posted contract. The player still
  // has to accept, deploy, extract the courier, and file the debrief normally.
  return prepareRun({ seed: SEED, day: 3, ryo: 150, squadNumber: 1, jonin,
    squad: generateSquad(SEED), missions: { lanternRoadPatrolCleared: true } });
}

function applyEncounter(run, report) {
  switch (report.missionEncounterKind) {
    case 'routine': return applyRoutineEncounterCombatResult(run, report);
    case 'herb-v28': return applyHerbCombatResult(run, report);
    case 'supply-v24': return applySupplyCombatResult(run, report);
    case 'mutant-cat': return applyCatCombatResult(run, report);
    default: return applyMissionEncounterCombatResult(run, report);
  }
}

export default function LanternRewardsPlaytest() {
  const [run, setRun] = useState(newRun);
  const latest = useRef(run);
  const checkpoint = useRef(null);
  const [combat, setCombat] = useState(null);
  const [boardOpen, setBoardOpen] = useState(true);

  const commit = useCallback(next => {
    const prepared = prepareRun(next);
    latest.current = prepared;
    setRun(prepared);
    return prepared;
  }, []);

  const openCombat = useCallback(next => {
    const clean = commit(next);
    const encounter = activeMissionCombatSpec(clean);
    if (!encounter) return;
    const stored = checkpoint.current;
    const same = stored?.battle?.missionEncounter?.id === encounter.id &&
      stored.battle.missionEncounter.missionId === encounter.missionId;
    setCombat({ run: clean, checkpoint: same ? stored : null, encounterId: encounter.id });
  }, [commit]);

  const recordResult = useCallback(report => {
    const base = latest.current;
    if (!canApplyCombatReport(base, report)) return null;
    const growth = applyCombatGrowth(base, report, { day: base.day });
    let next = growth.applied ? applyDevelopmentTelemetry(growth.run, report) : growth.run;
    if (report.missionEncounterId) {
      next = applyCombatRelationshipEvents(next, report);
      next = updateMissionResourcesFromCombatReport(next, report);
      next = recordCombatRelationshipSeeds(next, report);
      next = applyEncounter(next, report);
    }
    commit(next);
    checkpoint.current = null;
    return growth.summary;
  }, [commit]);

  const recordAnalysis = useCallback(snapshot => {
    if (snapshot) commit(recordBingoBookAnalysis(latest.current, snapshot));
  }, [commit]);

  const recordCheckpoint = useCallback(snapshot => {
    if (snapshot?.battle && !snapshot.battle.winner) checkpoint.current = structuredClone(snapshot);
  }, []);

  const clearCheckpoint = useCallback(() => { checkpoint.current = null; }, []);

  function reset() {
    const fresh = newRun();
    latest.current = fresh;
    checkpoint.current = null;
    setRun(fresh);
    setCombat(null);
    setBoardOpen(true);
  }

  if (combat) return <MissionAwareCombatSandbox key={combat.encounterId}
    run={combat.run} initialCheckpoint={combat.checkpoint} onCheckpoint={recordCheckpoint}
    onCheckpointClear={clearCheckpoint} onAnalyze={recordAnalysis} onCombatComplete={recordResult}
    onClose={() => setCombat(null)} />;

  if (boardOpen) return <>
    <MissionBoard run={run} initialMissionId={lanternRunContract(run)?.id}
      onChange={commit} onOpenCombat={openCombat} onClose={() => setBoardOpen(false)} />
    <div className="lr-playtest-tag" role="note">Lantern Run playtest · No campaign saves</div>
  </>;

  return <main className="lr-playtest-home">
    <section aria-labelledby="lr-playtest-title">
      <DawnVillageCrest className="lr-playtest-crest" />
      <p className="lr-playtest-kicker">Dawn Village · Playtest</p>
      <h1 id="lr-playtest-title">Lantern Run Rewards</h1>
      <p>Lantern Run is posted in this temporary campaign. Accept it, extract the courier, and file the debrief to see which optional objectives you earned.</p>
      <p>Your regular campaign saves are untouched. Reloading resets this playtest.</p>
      <div className="lr-playtest-actions">
        <button type="button" onClick={() => setBoardOpen(true)}>Open Mission Board</button>
        <button type="button" onClick={reset}>Reset playtest</button>
        <a href={import.meta.env.BASE_URL}>Return to game</a>
      </div>
    </section>
  </main>;
}
