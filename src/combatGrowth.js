import { applyTerrainFollowupBattleLearning, terrainFollowupLearningEvidence } from './terrainFollowupLearning.js';
import { applyQueuedFusionBattleLearning, queuedFusionLearningEvidence } from './queuedFusionLearning.js';
import {settleSealedInventory} from './sealedInventory.js';
import {persistentPuppet,normalizePuppets} from './puppetry.js';
import { serializeSummonState, syncSummonStateFromBattle } from './summoning.js';
import { endingMedicalEvidence, medicalStartByActor, observeCombatInjuries } from './campaignInjuries.js';
import { clinicalBleed } from './medicalSupport.js';
import { applyFirestormBattleLearning, firestormLearningEvidence } from './firestormLearning.js';
import { recordMissionAttributeEvidence } from './missionAttributeEvidence.js';
import { missionComboDrill, missionComboSuccesses } from './missionComboDrill.js';
import { FIELD_ITEM_LIBRARY } from './fieldInventory.js';
import { roadblockHasNoConsumablesObjective } from './roadblockEscapePreviewRules.js';
import * as base from './combatGrowthBase.js';

// Count stock actually spent, not opening an Items menu, an invalid action,
// retrieving a sealed item, or using a ninja's normal projectile supply.
function spentConsumables(before, after) {
  return Object.keys(FIELD_ITEM_LIBRARY).reduce((total, id) =>
    total + Math.max(0, Number(before?.[id] || 0) - Number(after?.[id] || 0)), 0);
}

export const appendedCombatLogs = base.appendedCombatLogs;
export function recordCombatResolution(telemetry, details) {
  const result = base.recordCombatResolution(telemetry, details);
  const tracked = Number.isSafeInteger(telemetry?.consumablesUsed) &&
    details?.actor?.side === 'ally' && details.beforeState && details.afterState;
  return observeCombatInjuries(tracked ? {
    ...result,
    consumablesUsed: telemetry.consumablesUsed + spentConsumables(details.beforeState.inventory, details.afterState.inventory)
  } : result, details?.afterState, clinicalBleed);
}
export const ensureCombatGrowthState = base.ensureCombatGrowthState;
export function applyCombatGrowth(run, report, context = {}) {
  const result = base.applyCombatGrowth(run, report, context);
  if (!result.applied) return result;

  const drill = missionComboDrill(result.run, report);
  let learned = applyFirestormBattleLearning(result.run, report, drill?.award);
  if (drill && report.comboSuccesses?.length) {
    learned = { ...learned, comboKnowledge: { ...learned.comboKnowledge } };
    for (const { recipeId, firstId, secondId } of report.comboSuccesses) {
      drill.award(learned, recipeId, firstId, secondId);
    }
  }
  const terrain = applyTerrainFollowupBattleLearning(learned, report, drill?.award);
  const queued = applyQueuedFusionBattleLearning(terrain.run, report, drill?.award);
  const nextRun = drill?.commit(queued.run) ?? queued.run;
  const discoveries = [...terrain.discoveries, ...queued.discoveries];
  if (!discoveries.length && !drill?.gains.length) return { ...result, run: nextRun };

  const summary = {
    ...result.summary,
    discoveries: [...result.summary.discoveries, ...discoveries],
    ...(drill?.gains.length ? { comboDrill: drill.gains } : {})
  };
  return {
    ...result,
    summary,
    run: { ...nextRun, combatGrowth: { ...nextRun.combatGrowth, lastResult: summary } }
  };
}

export function createCombatTelemetry(run, battle) {
  const missionId = battle?.missionEncounter?.missionId || null;
  const mission = run?.missions?.activeMission;
  const tracked = missionId && missionId === mission?.id && roadblockHasNoConsumablesObjective(mission);
  return {
    ...base.createCombatTelemetry(run, battle?.storageAccess?{...battle,inventory:settleSealedInventory(battle).inventory}:battle),
    missionEncounterId: battle?.missionEncounter?.id || null,
    missionEncounterKind: battle?.missionEncounter?.kind || null,
    missionId,
    ...(tracked ? { consumablesUsed: 0 } : {}),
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
  let evidence = {};
  for (const actor of battle.combatants || []) {
    if (actor.side !== 'ally' || !['genin', 'jonin'].includes(actor.kind) ||
        !Object.hasOwn(report.startingAllies || {}, actor.id)) continue;

    for (const attribute of ['Strength', 'Agility', 'Resolve', 'Control', 'Chakra', 'Vitality']) {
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
  const encounter = battle.missionEncounter;
  const matchesEncounter = report.missionId && report.missionId === encounter?.missionId &&
    report.missionEncounterId && report.missionEncounterId === encounter.id;
  const attributeEvidence = matchesEncounter ? missionCombatAttributeEvidence(report, battle) : {};
  const comboSuccesses = matchesEncounter ? missionComboSuccesses(battle) : [];
  return {
    ...report,
    ...(matchesEncounter && Number.isSafeInteger(telemetry.consumablesUsed) ? {
      // Net spend also covers supply costs resolved later by a queued action.
      // It cannot erase a use when a later pickup replenishes the same item.
      consumablesUsed: Math.max(telemetry.consumablesUsed, spentConsumables(report.itemSpent, {}))
    } : {}),
    ...(battle.outcomeReason ? { outcomeReason: battle.outcomeReason } : {}),
    ...(matchesEncounter ? { missionComboVerified: true } : {}),
    ...(Object.keys(attributeEvidence).length ? { attributeEvidence } : {}),
    ...(comboSuccesses.length ? { comboSuccesses } : {}),
    firestormLearning:firestormLearningEvidence(battle),
    terrainFollowupLearning: terrainFollowupLearningEvidence(battle),
    queuedFusionLearning: queuedFusionLearningEvidence(battle),
    herbalIrritantObserved: (battle.combatants||[]).some(a=>a.aiType==='herb-claimant'&&a.herbIrritantUsed===true),
    relationshipEvents: [...(battle.relationshipEvents || [])],
    endingState: {
      allies: (battle.combatants || []).filter(actor => actor.side === 'ally').map(actor => endingActorSnapshot(actor, telemetry)),
      ...settleSealedInventory(battle),
      ...(matchesEncounter && battle.chartedBattlefield?.fieldReceipts?.length
        ? { fieldReceipts: structuredClone(battle.chartedBattlefield.fieldReceipts) } : {}),
      ...(battle.summonState ? { summons: serializeSummonState(syncSummonStateFromBattle(battle)) } : {})
    }
  };
}
