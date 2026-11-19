import { applyTerrainFollowupBattleLearning, terrainFollowupLearningEvidence } from './terrainFollowupLearning.js';
import { applyQueuedFusionBattleLearning, queuedFusionLearningEvidence } from './queuedFusionLearning.js';
import {settleSealedInventory} from './sealedInventory.js';
import {persistentPuppet,normalizePuppets} from './puppetry.js';
import { serializeSummonState, syncSummonStateFromBattle } from './summoning.js';
import { endingMedicalEvidence, medicalStartByActor, observeCombatInjuries } from './campaignInjuries.js';
import { clinicalBleed } from './medicalSupport.js';
import { recordMissionAttributeEvidence } from './missionAttributeEvidence.js';
import * as base from './combatGrowthBase.js';

export const appendedCombatLogs = base.appendedCombatLogs;
export function recordCombatResolution(telemetry, details) {
  const result = base.recordCombatResolution(telemetry, details);
  return observeCombatInjuries(result, details?.afterState, clinicalBleed);
}
export const ensureCombatGrowthState = base.ensureCombatGrowthState;
export function applyCombatGrowth(run, report, context = {}) {
  const result = base.applyCombatGrowth(run, report, context);
  if (!result.applied) return result;

  const firestormRun = applyFirestormBattleLearning(result.run, report);
  const terrain = applyTerrainFollowupBattleLearning(firestormRun, report);
  const queued = applyQueuedFusionBattleLearning(terrain.run, report);
  const discoveries = [...terrain.discoveries, ...queued.discoveries];
  if (!discoveries.length) return { ...result, run: queued.run };

  const summary = { ...result.summary, discoveries: [...result.summary.discoveries, ...discoveries] };
  return {
    ...result,
    summary,
    run: { ...queued.run, combatGrowth: { ...queued.run.combatGrowth, lastResult: summary } }
  };
}

export function createCombatTelemetry(run, battle) {
  const missionId = battle?.missionEncounter?.missionId || null;
  return {
    ...base.createCombatTelemetry(run, battle?.storageAccess?{...battle,inventory:settleSealedInventory(battle).inventory}:battle),
    missionEncounterId: battle?.missionEncounter?.id || null,
    missionEncounterKind: battle?.missionEncounter?.kind || null,
    missionId,
    ...(missionId ? { medicalStartByActor: battle.medicalStartByActor || medicalStartByActor(battle.combatants) } : {})
  };
}

function endingActorSnapshot(actor, telemetry) {
  const medicalEvidence = endingMedicalEvidence(actor, telemetry);
  return {
    id: actor.id,
    name: actor.name,
    kind: actor.kind,
    hp: Math.max(0, Number(actor.hp || 0)),
    maxHp: Math.max(1, Number(actor.maxHp || 1)),
    chakra: Math.max(0, Number(actor.chakra || 0)),
    maxChakra: Math.max(1, Number(actor.maxChakra || 1)),
    ...(actor.arsenalScroll?{arsenalScroll:structuredClone(actor.arsenalScroll)}:{}),
    ...(actor.weaponState?{weaponState:structuredClone(actor.weaponState)}:{}),
    ...(actor.chakraReserve?{chakraReserve:{...actor.chakraReserve}}:{}),
    ...(actor.puppetState?{puppetState:persistentPuppet(actor)}:{}),
    ...(medicalEvidence ? { medicalEvidence } : {}),
    supplies: { ...(actor.supplies || {}) }
  };
}

function missionCombatAttributeEvidence(report, battle) {
  const encounter = battle.missionEncounter;
  if (!report.missionId || report.missionId !== encounter?.missionId ||
      !report.missionEncounterId || report.missionEncounterId !== encounter.id) return {};

  let evidence = {};
  for (const actor of battle.combatants || []) {
    if (actor.side !== 'ally' || !['genin', 'jonin'].includes(actor.kind) ||
        !Object.hasOwn(report.startingAllies || {}, actor.id)) continue;

    for (const attribute of ['Strength', 'Agility']) {
      if (actor.missionAttributeEvidence?.[attribute] === true) {
        evidence = recordMissionAttributeEvidence(evidence, actor.id, attribute);
      }
    }
  }
  return evidence;
}

export function finalizeCombatTelemetry(telemetry, battle) {
  battle=normalizePuppets(battle);
  telemetry=observeCombatInjuries(telemetry,battle,clinicalBleed);
  const report = base.finalizeCombatTelemetry(telemetry, battle?.storageAccess?{...battle,inventory:settleSealedInventory(battle).inventory}:battle);
  if (!report || !battle) return report;
  const attributeEvidence = missionCombatAttributeEvidence(report, battle);
  return {
    ...report,
    ...(Object.keys(attributeEvidence).length ? { attributeEvidence } : {}),
    firestormLearning:firestormLearningEvidence(battle),
    terrainFollowupLearning: terrainFollowupLearningEvidence(battle),
    queuedFusionLearning: queuedFusionLearningEvidence(battle),
    herbalIrritantObserved: (battle.combatants||[]).some(a=>a.aiType==='herb-claimant'&&a.herbIrritantUsed===true),
    relationshipEvents: [...(battle.relationshipEvents || [])],
    endingState: {
      allies: (battle.combatants || []).filter(actor => actor.side === 'ally').map(actor => endingActorSnapshot(actor, telemetry)),
      ...settleSealedInventory(battle),
      ...(battle.summonState ? { summons: serializeSummonState(syncSummonStateFromBattle(battle)) } : {})
    }
  };
}

import {applyFirestormBattleLearning,firestormLearningEvidence} from './firestormLearning.js';

