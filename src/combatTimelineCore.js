import {lanternEscortWinner, reconcileLanternEscort, recordLanternSupplyCommit} from './lanternEscort.js';
import {cocoonEligible,expireCocoons} from './sanctuarySlug.js';
import {chartedAttackCover,chartedCoverPoint,isChartedBattlefield,chartedMovePlan,chartedVisible} from './chartedBattlefield.js';
import {chartedBreachAttack,chartedClearPressure,chartedEarthWallResponse,directChartedAttack,isChartedEarthWallResponse} from './chartedAI.js';
import {
  adaptChartedAction,chartedActionUnavailable,chartedApproach,chartedAreaPlan,chartedPointFromTarget,
  commitChartedMove,getChartedDisplacementPreview
} from './chartedCombat.js';
import {anchoredGroundRecipients,anchorGroundBand,earthControlTarget,earthTechniqueReason} from './canonicalEarth.js';
import {bodyFlickerDestinations,bodyFlickerPlan,commitFlickerAim,expireFlickerEvasion,isBandMovementAction} from './bodyFlicker.js';
import {supportPlan as summonSupportPlan} from './summonSupport.js';
import {snarePlan} from './renga.js';
import {frogPlan} from './frogTransport.js';
import {oilChoice} from './oilTerrain.js';
import {withdrawalPlan} from './smokeWithdrawal.js';
import {arsenalReason,spendArsenal} from './arsenalCombat.js';
import {storageDrawSelection} from './arsenalScrolls.js';
import {fanScreenChoice} from './warFanDefense.js';
import {chainSlowed} from './chainSequences.js';
import {tagBlastPlan,isTagBlast} from './tagKunai.js';
import {withProjectileChoice} from './canonicalWeaponArts.js';
import {commitSenbon} from './senbonTechniques.js';
import {spendProjectileSupply} from './fieldInventory.js';
import {ricochetPath} from './ricochet.js';
import {swapReadyWeapon,quickSwapSelection} from './readyWeapons.js';
import {toolFieldChoice,resolveToolMovement} from './toolFields.js';
import {retrieveSealedItem} from './sealedInventory.js';
import {chakraLockTarget,chakraLocked,lockedTechnique,lockdownBand,lockdownTargets} from './sealingCapstones.js';
import {dampeningChoice} from './sealing.js';
import {selectedSealBreak} from './sealBreak.js';
import {sealingActionCost} from './sealing.js';
import {castReadReport,castReadText,castReadInterruptChance,interruptibleCast,predictionRecipient} from './advancedSensory.js';
import {stealthTargetValid,blindspotBand,commitStealthAction,suppressionTurnStart,resolveStealthEvents,squadVeilChoice,squadVeilPlan} from './stealth.js';
import {canonicalPulseContact,concealed,detectedFor,groupConcealmentActive} from './sensory.js';
import {relayTargetValid} from './sensoryRelay.js';
import {resolveSensoryEvents,sensoryTargetValid,sensoryVisibleTo} from './sensory.js';
import {puppetBindEscape} from './puppetEffects.js';
import {activePuppet,puppetReason,normalizePuppets,puppetTurnStart} from './puppetry.js';
import {tetherPlan,threadPlan} from './chakraThread.js';
import {gustStepPlan,gustStepBand,moveThroughWindPath} from './windMovement.js';
import {wallAction,wallBand,wallReason} from './bandWalls.js';
import {chosenToxinCarrier,toxinMaterialCost,coatingAttempt} from './toxinState.js';
import {medicalTurnStart} from './medicalTurnStart.js';
import {isAdvancedGenjutsu,genjutsuTargetEligible} from './advancedGenjutsu.js';
import {contradictCorridors} from './canonicalGenjutsu.js';
import {focusPreparation} from './canonicalGenjutsuInterruption.js';
import {recordCompletedMissionCast,recordHeldMissionCast} from './missionAttributeEvidence.js';
import {isBandAttack,commitBandTargets,remainingBandTargets,bandTargetEligible,bandChoices} from './bandTargets.js';
import {medicalExtractionPlan} from './medicalSupport.js';
import {chooseClinicalTreatment} from './canonicalMedicalSupport.js';
import {choosePrecisionMedicine} from './medicalPrecision.js';
import {prepareWaterAction,reconcileWaterPrisons,settleWaterPrisonTurn,waterDisplacementTo,
  waterPrisonActionBlocked,waterPrisonCommands,waterTargetValid} from './waterCombat.js';
import {isShurikenFan,validFanTargets} from './shurikenFan.js';
import {elementalTargetReason} from './elementalInteractions.js';
import {disguiseChoice,disguiseContext} from './transformation.js';
import {clonePriority,expireAcademyPreparations} from './academyDefenses.js';
import {breakQuietPreparations,expireContactCoverAtOwnTurn,expireFootingAtOwnTurn,expireOwnTurnStartConditions,needsLockCheck,lockToken,controlSkips,supportTargetValid} from './combatConditions.js';
import {initializeGauge,advanceGauge,meterSpeed,orderGauge,hasCondition,canCure,cureCondition,startCooldown,endConditionTurn,paralysisSkips} from './combatConditions.js';
import {resolveHerbMedic} from './herbThreat.js';
import {resolveSupplyBandit} from './supplyBandits.js';
import { projectedTimeline, castProjectionForAction, rebuildTimelineOrder } from './stableTimeline.js';
import { MUTANT_CAT_ID, resolveMutantCatTurn } from './mutantCat.js';
import { callSummonIntoBattle, dismissSummonFromBattle } from './summoning.js';
import { applyFormationPlan as rawApplyFormationPlan, formationActionAvailabilityReason, formationMode, formationPlanForAction, legalFormationTargets, shiftFormationActor } from './formation.js';
const applyFormationPlan=(state,id,plan,options)=>base.resolveQuickdrawEntry(state,rawApplyFormationPlan(state,id,plan,options),id);
import * as base from './combatBase.js';
import {
  decorateCombatStateWithProficiency,
  getJutsuProficiencyProfile,
  rollJutsuExecutionForActor
} from './jutsuProficiency.js';
import {
  castProfileForAction,
  decorateActionWithHandSigns,
  handSignSpeedForActor,
  interruptionChanceForCast,
  castRiderInterruptChance,
  refundInterruptedCast,
} from './handSignTimeline.js';

export const actionById = base.actionById;
export const getAvailableItems = base.getAvailableItems;
export const getItemPreview = base.getItemPreview;

function clamp(value, min = 0, max = 9999) {
  return Math.max(min, Math.min(max, value));
}

function living(combatants, side) {
  return (combatants || []).filter(actor => actor.side === side && actor.hp > 0 && !actor.noIndependentTurn);
}

function winnerFor(state, combatants = state.combatants) {
  const escortWinner = lanternEscortWinner(state, combatants);
  if (escortWinner !== undefined) return escortWinner;
  if (!living(combatants, 'enemy').length) return 'ally';
  if (!living(combatants, 'ally').length) return 'enemy';
  return null;
}

const rebuildOrder = rebuildTimelineOrder;

function normalizeTimeline(inputState) {
  if (!inputState) return inputState;
  let state = reconcileWaterPrisons(normalizePuppets({ ...inputState }));
  for(const actor of state.combatants){if(actor.casting&&hasCondition(actor,'water-prison'))state=refundInterruptedCast(state,actor.id);}
  state={...state,combatants:state.combatants.map(a=>a.actions?.some(t=>t.effect==='toxin-coat'&&t.targetType==='self')?{...a,actions:a.actions.map(t=>t.effect==='toxin-coat'?{...t,targetType:'ally'}:t)}:a)};
  state = reconcileLanternEscort(state);
  const winner = winnerFor(state);
  if (!winner && state.winner && state.chartedBattlefield?.lanternEscort) state = { ...state, winner:null };
  for (const actor of state.combatants) {
    if (!actor.casting?.terrainFollowupId) continue;
    if (actor.hp <= 0) state = endTerrainCast(state, actor, 'The caster was knocked out.');
    else if (winner) state = endTerrainCast(state, actor, 'The battle ended.');
  }
  if (winner) {
    return normalizePuppets({ ...state, winner, combatants:state.combatants.map(a=>({...a,cloneDecoy:null,substitutionPrepared:null})) });
  }

  let safety = 0;
  while (safety++ < 40) {
    if (!state.order?.length || state.turnIndex >= state.order.length) {
      state = {
        ...state,
        round: (state.round || 1) + 1,
        order: rebuildOrder(state.combatants),
        turnIndex: 0
      };
    }
    const actor = state.combatants.find(candidate => candidate.id === state.order[state.turnIndex]);
    if (actor?.hp > 0) return replaceActor(state,expireFlickerEvasion(expireOwnTurnStartConditions(expireContactCoverAtOwnTurn(expireFootingAtOwnTurn(expireAcademyPreparations(actor))))));
    state = { ...state, turnIndex: state.turnIndex + 1 };
  }
  return state;
}

export function getCurrentActor(inputState) {
  const state = normalizeTimeline(inputState);
  if (!state || state.winner) return null;
  return state.combatants.find(candidate => candidate.id === state.order[state.turnIndex] && candidate.hp > 0) || null;
}

function replaceActor(state, nextActor) {
  if (!state || !nextActor) return state;
  return {
    ...state,
    combatants: state.combatants.map(actor => actor.id === nextActor.id ? nextActor : actor)
  };
}

// A slip postpones the open main action. It is not a finished turn and must
// not tick conditions, cooldowns, pending casts, or grant another movement.
function postponeShallowsAction(state, actorId, check) {
  if (!check || check.passed || !state.gauge || !Number.isFinite(state.gauge.readyAt[actorId])) return state;
  const actor = state.combatants.find(unit => unit.id === actorId);
  const previousReadyAt = state.gauge.readyAt[actorId];
  const readyAt = Math.max(state.gauge.clock, previousReadyAt) + check.delay / meterSpeed(actor);
  return orderGauge({
    ...replaceActor(state, { ...actor, shallowsActionDelay: { tile: check.tile, amount: check.delay,
      conditionTurn: Number(actor.conditionTurn || 0), previousReadyAt, readyAt } }),
    gauge: { ...state.gauge, readyAt: { ...state.gauge.readyAt, [actorId]: readyAt } }
  });
}

function appendedLogs(beforeLog = [], afterLog = []) {
  const max = Math.min(beforeLog.length, afterLog.length);
  for (let retained = max; retained >= 0; retained -= 1) {
    const oldTail = beforeLog.slice(beforeLog.length - retained);
    const newHead = afterLog.slice(0, retained);
    if (oldTail.length === newHead.length && oldTail.every((line, index) => line === newHead[index])) {
      return afterLog.slice(retained);
    }
  }
  return afterLog;
}

function decorateActionRow(actor, row) {
  if (!row) return row;
  let next = row;
  if (row.proficiency) {
    const profile = getJutsuProficiencyProfile(actor, row) || row.proficiency;
    if (profile) {
      const normalCost = row.cost || 0;
      const rawBase = row.proficiency?.normalCost || normalCost;
      const rawSpike = row.proficiency?.spikeCost || rawBase;
      const affinityRatio = rawBase > 0 ? normalCost / rawBase : 1;
      const spikeCost = rawSpike > 0 ? Math.max(normalCost, Math.round(rawSpike * affinityRatio)) : 0;
      const instability = profile.spikeChance > 0
        ? ` Chakra instability: ${profile.spikeChance}% chance to rise from ${normalCost} to as much as ${spikeCost}.`
        : ' Chakra cost is stable.';
      const proficiencyText = `Proficiency: ${profile.tier} (${profile.score}%). ${profile.uses} recorded use${profile.uses === 1 ? '' : 's'}. Execution reliability ${profile.executionReliability}%.${instability}`;
      next = {
        ...row,
        description: `${row.description} ${proficiencyText}`,
        proficiency: {
          ...profile,
          effectiveNormalCost: normalCost,
          effectiveSpikeCost: spikeCost
        }
      };
    }
  }

  const withSigns = decorateActionWithHandSigns(actor, next);
  const cast = withSigns.handSignCast;
  if (!cast || cast.handSigns <= 0) return withSigns;
  return {
    ...withSigns,
    description: `${withSigns.description} Hand signs: ${cast.handSigns}; current cast burden: ${cast.burden} at Hand Sign Speed ${cast.handSignSpeed}.`
  };
}

export function getAvailableActions(actor,state=null) {
  return base.getAvailableActions(actor,state).map(row => {
    const decorated = adaptChartedAction(state, decorateActionRow(actor, row));
    const formationReason = isChartedBattlefield(state)
      ? chartedActionUnavailable(state, decorated)
      : formationActionAvailabilityReason(decorated.puppetCommand?activePuppet(state,actor)||actor:actor,decorated);
    return formationReason && (!decorated.disabled || isChartedBattlefield(state))
      ? { ...decorated, disabled: true, disabledReason: formationReason } : decorated;
  });
}

export function getCastProjection(state, actorId, actionId) {
  const actor = state?.combatants?.find(candidate => candidate.id === actorId);
  if (!actor) return null;
  const action = getAvailableActions(actor).find(candidate => candidate.id === actionId);
  if (!action) return null;
  return castProjectionForAction(state, actor, action);
}

export function getTimelineEntries(state, proposedActionId = null, actorId = null, limit = 12) {
  if (!state) return [];
  if (proposedActionId && actorId) {
    const actor = state.combatants.find(candidate => candidate.id === actorId);
    const action = actor ? getAvailableActions(actor).find(candidate => candidate.id === proposedActionId) : null;
    if (actor && action) {
      const cast = castProfileForAction(actor, action);
      return projectedTimeline(state, cast.delaySteps > 0 ? {
        actorId: actor.id,
        label: action.label,
        delaySteps: cast.delaySteps
      } : null, limit);
    }
  }
  return projectedTimeline(state, null, limit);
}

export function getActionPreview(state, actorId, actionId, targetId, options) {
  const actor = state?.combatants?.find(candidate => candidate.id === actorId);
  const actionRow=actor?getAvailableActions(actor,state).find(candidate=>candidate.id===actionId):null;
  const target=state?.combatants?.find(candidate=>candidate.id===targetId);
  if(isChartedBattlefield(state)&&(!actionRow||actionRow.disabled||actionRow.chartedArea))return null;
  const formation=actionRow&&target?formationPlanForAction(state,actionRow.puppetCommand?activePuppet(state,actor)||actor:actor,actionRow,target):null;
  if(formation&&!formation.legal)return null;
  const preview = base.getActionPreview(state, actorId, actionId, targetId, options);
  if (!preview) return null;
  const action = adaptChartedAction(state, decorateActionRow(actor, preview.action));
  const displacement = isChartedBattlefield(state) && !preview.cover ? getChartedDisplacementPreview(state,actor,action,preview.target) : null;
  return {
    ...preview,
    action,
    ...(displacement ? { displacement, charted: { displacement } } : {}),
    proficiency: action?.proficiency || null,
    castProjection: actor && action ? castProjectionForAction(state, actor, action) : null,
    ...(formation?.relevant?{formation}: {})
  };
}

function firstUsable(actor, predicate = () => true) {
  return getAvailableActions(actor).find(action => !action.disabled && predicate(action)) || null;
}

function impulseOverride(actor, chosenActionId, state) {
  if (actor.kind !== 'genin' || Math.random() >= 0.14) return null;
  const lowAlly = living(state.combatants, 'ally').some(a => a.hp / a.maxHp < 0.35);
  let override = null;

  if (actor.coreTrait === 'Protective' && lowAlly) override = firstUsable(actor, action => action.id === 'guard');
  else if (actor.coreTrait === 'Reckless') override = firstUsable(actor, action => action.category === 'Taijutsu' && action.targetType === 'enemy');
  else if (actor.coreTrait === 'Cautious') override = firstUsable(actor, action => action.id === 'guard');
  else if (['Competitive', 'Ambitious', 'Proud'].includes(actor.coreTrait)) {
    override = getAvailableActions(actor)
      .filter(action => !action.disabled && action.targetType === 'enemy')
      .sort((a, b) => (b.basePower || 0) - (a.basePower || 0))[0] || null;
  } else if (actor.coreTrait === 'Independent') override = firstUsable(actor, action => action.category === 'Weapon Arts');
  else if (actor.coreTrait === 'Curious') {
    override = firstUsable(actor, action => action.element && action.targetType === 'enemy')
      || firstUsable(actor, action => action.category === 'Genjutsu')
      || firstUsable(actor, action => action.category === 'Ninjutsu');
  }

  if (!override || override.id === chosenActionId) return null;
  return override.id;
}

function effectiveRolledCost(actor, action) { return sealingActionCost(actor,action); }

function mergeTempCombatants(originalState, resultState, restore = {}) {
  const originalById = new Map(originalState.combatants.map(actor => [actor.id, actor]));
  return resultState.combatants.map(resultActor => {
    const original = originalById.get(resultActor.id);
    if (!original) return resultActor;
    return {
      ...resultActor,
      side: original.side,
      kind: restore.kindActorId === resultActor.id ? original.kind : resultActor.kind,
      actions: restore.actionsActorId === resultActor.id ? original.actions : resultActor.actions
    };
  });
}

function resolveAllySingle(state, actor, action, targetId, executionClock = terrainFollowupClock(state)) {
  const generatedWireLine=action.effect==='wire-snare-field'&&!actor.actions.some(row=>row.id===action.id);
  const restoreLearnedActions=action.canonicalWater||action.projectileChoices||action.finesseDisruption||action.canonicalTaijutsu||action.canonicalGenjutsu||action.phoenixVolley||action.canonicalEarth||
    action.chakraShockwave||action.groupConcealment||action.signatureSuppression||action.canonicalChakraPulse||action.effect==='static-field'||action.chartedArea||action.chartedPush;
  const tempCombatants = state.combatants.map(candidate => {
    if (candidate.id !== actor.id) return candidate;
    const forcedActions = candidate.actions.map(row => row.id === action.id ? { ...action } : row);
    if(generatedWireLine)forcedActions.push(action);
    return { ...candidate, kind: candidate.kind === 'genin' ? 'jonin' : candidate.kind, actions: forcedActions };
  });
  const tempState = {
    ...state, combatants: tempCombatants, order: [actor.id, actor.id], turnIndex: 0, winner: null,
    terrainObservationClock: executionClock,
  };
  const { terrainObservationClock: _executionClock, ...result } = base.playerAct(tempState, action.id, targetId);
  const combatants = mergeTempCombatants(state, result, { kindActorId: actor.id, ...(restoreLearnedActions?{actionsActorId:actor.id}:{}) });
  return {
    ...result,
    combatants,
    winner: winnerFor(state, combatants),
    order: state.order,
    turnIndex: state.turnIndex + 1,
    round: state.round
  };
}

function resolveEnemySingle(state, actor, action, targetId) {
  if (isChartedEarthWallResponse(state) && chartedCoverPoint(targetId)) {
    const cover = chartedAttackCover(state, actor, action, targetId);
    if (cover?.kind !== 'earth-wall' || cover.id !== targetId) return state;
    const actions = [action, ...actor.actions.filter(move => move.id !== action.id)];
    const tempState = replaceActor(state, { ...actor, actions });
    const result = base.resolveSingleAction(tempState, actor.id, action.id, targetId);
    const combatants = mergeTempCombatants(state, result, { actionsActorId: actor.id });
    return { ...result, combatants, winner: winnerFor(state, combatants), order: state.order,
      turnIndex: state.turnIndex + 1, round: state.round };
  }
  if(action.waterPrisonCommand||action.effect==='flowing-guard-current'){
    const target=action.waterPrisonCommand?actor:state.combatants.find(member=>member.id===targetId);
    if(!waterTargetValid(actor,target,action))return state;
    const tempState=replaceActor(state,{...actor,actions:[action,...actor.actions.filter(move=>move.id!==action.id)]});
    const result=base.resolveSingleAction(tempState,actor.id,action.id,target.id);
    const combatants=mergeTempCombatants(state,result,{actionsActorId:actor.id});
    return {...result,combatants,winner:winnerFor(state, combatants),order:state.order,turnIndex:state.turnIndex+1,round:state.round};
  }
  if (action.signatureSuppression || action.canonicalChakraPulse || action.groupConcealment) {
    const actions=[action,...actor.actions.filter(move=>move.id!==action.id)];
    const tempState=replaceActor(state,{...actor,actions});
    const result=base.resolveSingleAction(tempState,actor.id,action.id,null);
    const combatants=mergeTempCombatants(state,result,{actionsActorId:actor.id});
    return {...result,combatants,winner:winnerFor(state, combatants),order:state.order,turnIndex:state.turnIndex+1,round:state.round};
  }
  if (action.clinicalTreatment || action.medicalDiagnostic || action.medicalPrecisionHeal || action.id==='ally-release') {
    const target = state.combatants.find(candidate => candidate.id === targetId && candidate.side === actor.side);
    if (!supportTargetValid(actor,target,action,state)) return state;
    const actions=action.id==='ally-release'||action.medicalDiagnostic?[action,...actor.actions.filter(move=>move.id!==action.id)]:[action];
    const tempState = replaceActor({...state,terrainObservationClock:terrainFollowupClock(state)},{...actor,actions});
    const {terrainObservationClock:_clock,...result} = base.resolveSingleAction(tempState,actor.id,action.id,target.id);
    const combatants = mergeTempCombatants(state,result,{actionsActorId:actor.id});
    return {...result,combatants,winner:winnerFor(state, combatants),order:state.order,turnIndex:state.turnIndex+1,round:state.round};
  }
  if (isBandMovementAction(action) || action.effect==='static-field' || action.canonicalEarth && action.targetType === 'self') {
    const tempActor = {...actor, actions: [action]};
    const tempState = replaceActor({...state, terrainObservationClock: terrainFollowupClock(state)},tempActor);
    const {terrainObservationClock: _clock, ...result} = base.resolveSingleAction(tempState, actor.id, action.id, targetId);
    const combatants = mergeTempCombatants(state,result,{actionsActorId:actor.id});
    return {...result,combatants,winner:winnerFor(state, combatants),order:state.order,turnIndex:state.turnIndex+1,round:state.round};
  }
  // v83: retain real sides and all possible interceptors for physical controls.
  // The outer timeline remains the only owner of turn completion.
  if (base.isPhysicalSummonControl(actor, action.id)) {
    const resolved = base.resolvePhysicalSummonControl(state, actor.id, action.id, targetId);
    return resolved.ok ? resolved.state : state;
  }
  const retainPrerequisites=action.projectileChoices||action.finesseDisruption||action.canonicalGenjutsu||action.medicalPrecisionStrike||action.canonicalEarth;
  const actionContext=retainPrerequisites?actor:{...actor,actions:[action]};
  if(base.getAvailableActions(actionContext,state).find(row=>row.id===action.id)?.disabled) action=base.actionById('straight-punch',actor);
  const livingAllies = living(state.combatants, 'ally');
  const legalAllies=legalFormationTargets(state,actor,action,livingAllies);
  const target = legalAllies.find(candidate => candidate.id === targetId) || legalAllies[0];
  if (!target) return state;
  const formation=formationPlanForAction(state,actor,action,target);
  if(!formation.legal)return state;
  state=applyFormationPlan(state,actor.id,formation);
  actor=state.combatants.find(candidate=>candidate.id===actor.id)||actor;
  if(actor.hp<=0)return state;
  if(formation.bandsMoved&&formationMode(action)==='contact'&&(actor.formationBand||'Front')!==formation.destinationBand)return {...state,turnIndex:state.turnIndex+1,log:[...state.log,'Interception stops the Contact advance.'].slice(-18)};

  const tempCombatants = state.combatants.map(candidate => {
    if (candidate.id === actor.id) return { ...candidate, actions: retainPrerequisites?
      [{...action},...candidate.actions.filter(row=>row.id!==action.id)]:[{...action}] };

    return candidate;
  });
  const tempState = { ...state, combatants: tempCombatants, order: [actor.id, target.id], turnIndex: 0, winner: null };
  const result = base.resolveSingleAction(tempState, actor.id, action.id, target.id);
  const combatants = mergeTempCombatants(state, result, { actionsActorId: actor.id }).map(a=>a.id===actor.id&&!actor.casting?startCooldown(a,action):a);
  return {
    ...result,
    combatants,
    winner: winnerFor(state, combatants),
    order: state.order,
    turnIndex: state.turnIndex + 1,
    round: state.round
  };
}

function castSnapshot(action, cast, targetId, reservedChakra) {
  return {
    actionId: action.id,
    label: action.label,
    targetId: targetId || null,
    targetType: action.targetType,
    rank: action.rank || null,
    handSigns: cast.handSigns,
    effectiveSigns: cast.effectiveSigns,
    handSignSpeed: cast.handSignSpeed,
    totalSteps: cast.delaySteps,
    remainingSteps: cast.delaySteps,
    reservedChakra,
    ...(action.material?{spentMaterial:action.material}:{}),
    proficiencyScore: Number(action.proficiency?.score || 0),
    proficiencyFailureApplied: !!action.proficiencyFailureApplied,
    proficiencySpikeApplied: !!action.proficiencySpikeApplied,
    rolledAction: { ...action }
  };
}

function startCast(state, actor, action, targetId, impulse = false) {
  if(action.chainSequence&&action.sequenceWasSlowed===undefined)action={...action,sequenceWasSlowed:chainSlowed(state.combatants.find(a=>a.id===targetId))};
  if(!action.quickdrawChecked&&!action.counterattack&&!action.noReactions&&action.basePower>0&&!action.area&&!action.bandTargets&&formationMode(action)==='contact'){const beforeBand=actor.formationBand||'Front';state=base.resolveQuickdrawCounters(state,actor.id);actor=state.combatants.find(a=>a.id===actor.id);if(actor.hp<=0)return state;const plan=formationPlanForAction(state,actor,action,state.combatants.find(a=>a.id===targetId));if(beforeBand!==(actor.formationBand||'Front')&&(!plan.legal||plan.bandsMoved))return {...state,turnIndex:state.turnIndex+1,log:[...state.log,'Interception displacement prevents the Contact cast.'].slice(-18)};action={...action,quickdrawChecked:true};}
  const prepared={...actor};action=commitFlickerAim(prepared,commitStealthAction(prepared,action));state=replaceActor(state,prepared);actor=prepared;
  const cast = castProfileForAction(actor, action);
  const cost = effectiveRolledCost(actor, action);
  const nextCombatants = state.combatants.map(candidate => candidate.id === actor.id ? {
    ...candidate,
    chakra: clamp(candidate.chakra - cost, 0, candidate.maxChakra),
    castSequence: (Number(candidate.castSequence) || 0) + 1,
    casting: castSnapshot(action, cast, targetId, cost),
    reservedChakra: cost,
    pose: action.pose || candidate.pose
  } : candidate);
  const logs = [];
  const pending=nextCombatants.find(a=>a.id===actor.id),read=castReadReport({...state,combatants:nextCombatants},'ally',pending);
  if(read&&actor.side==='enemy'){pending.casting.publicLabel=read.name||'Unidentified technique';logs.push(castReadText(read));}
  const castLabel=pending.casting.publicLabel||action.label;
  if (impulse) logs.push(`${actor.name} acts on instinct instead of following the original command.`);
  logs.push(`${actor.name} uses ${castLabel}, beginning ${cast.handSigns} hand sign${cast.handSigns === 1 ? '' : 's'}. ${cost} Chakra is reserved.`);
  if (action.proficiencySpikeApplied) logs.push(`${actor.name}'s chakra control wavers while forming ${castLabel}; extra Chakra is tied up in the cast.`);
  return {
    ...state,
    inventory:action.material?{...state.inventory,[action.material]:state.inventory[action.material]-toxinMaterialCost(action)}:state.inventory,
    combatants: nextCombatants,
    log: [...(state.log || []), ...logs].slice(-18),
    lastImpulse: impulse ? actor.name : null,
    turnIndex: state.turnIndex + 1
  };
}

function failImmediateJutsu(state, actor, action, impulse = false) {
  const cost = effectiveRolledCost(actor, action);
  const combatants = state.combatants.map(candidate => candidate.id === actor.id ? {
    ...candidate,
    chakra: clamp(candidate.chakra - cost, 0, candidate.maxChakra),
    pose: action.pose || candidate.pose
  } : candidate);
  const logs = [];
  if (impulse) logs.push(`${actor.name} acts on instinct instead of following the original command.`);
  logs.push(`${actor.name} uses ${action.label}, but the technique breaks down during execution.`);
  if (action.proficiencySpikeApplied) logs.push(`${actor.name}'s chakra control wavers; the failed attempt still costs extra chakra.`);
  return {
    ...state,
    inventory:action.material?{...state.inventory,[action.material]:state.inventory[action.material]-toxinMaterialCost(action)}:state.inventory,
    combatants,
    log: [...(state.log || []), ...logs].slice(-18),
    lastImpulse: impulse ? actor.name : null,
    turnIndex: state.turnIndex + 1
  };
}

export function applyCastInterruptions(beforeState, afterState, pressureActor) {
  let state = afterState;
  for (const beforeActor of beforeState.combatants.filter(actor => actor.hp > 0 && actor.casting)) {
    const afterActor = state.combatants.find(candidate => candidate.id === beforeActor.id);
    if (!afterActor?.casting) continue;
    const waterCaptured=hasCondition(afterActor,'water-prison')&&afterActor.conditions['water-prison'].revision!==beforeActor.conditions?.['water-prison']?.revision;
    if(afterActor.hp>0&&!interruptibleCast(beforeActor)&&!waterCaptured)continue;
    const damage = Math.max(0, beforeActor.hp - afterActor.hp);
    const offBalance=hasCondition(afterActor,'off-balance')&&afterActor.conditions['off-balance'].revision!==beforeActor.conditions?.['off-balance']?.revision;
    const sensoryStatic=hasCondition(afterActor,'sensory-noise')&&afterActor.conditions['sensory-noise'].sourceAction==='sensory-static'&&afterActor.conditions['sensory-noise'].revision!==beforeActor.conditions?.['sensory-noise']?.revision;
    if (damage <= 0&&!offBalance&&!sensoryStatic&&!waterCaptured) continue;

    const footingChance=offBalance?clamp(40-(Number(afterActor.stats?.Resolve||50)-50)*.15-(Number(afterActor.stats?.Control||50)-50)*.15-Number(beforeActor.casting.proficiencyScore||0)*.1,10,65):0;
    const hasTaggedSource=Number(afterActor.interruptSource?.revision||0)!==Number(beforeActor.interruptSource?.revision||0);
    const source=hasTaggedSource?afterActor.interruptSource:beforeState.combatants.find(a=>a.id===beforeState.order?.[beforeState.turnIndex]);
    const rider=damage>0&&source?.riderInterrupt;
    const damageChance=rider&&Number.isFinite(rider.execution)&&Number.isFinite(rider.power)
      ?castRiderInterruptChance(afterActor,rider.execution,rider.power):interruptionChanceForCast(beforeActor,beforeActor.casting,damage,afterActor);
    const baseChance = afterActor.hp <= 0 ? 100 : Math.max(sensoryStatic?clamp(40-(Number(afterActor.stats?.Resolve||50)-50)*.15-(Number(afterActor.stats?.Control||50)-50)*.15-Number(beforeActor.casting.proficiencyScore||0)*.1,10,65):0,footingChance,damageChance);
    const chance=castReadInterruptChance(baseChance,source,afterActor);
    const interrupted = afterActor.hp <= 0 || waterCaptured || Math.random() * 100 < chance;
    if (!interrupted) {
      if (chance > 0) {
        const hostileSource = hasTaggedSource || pressureActor === undefined ? source : pressureActor;
        const held = recordHeldMissionCast(state, afterActor, hostileSource);
        if (held !== afterActor) state = replaceActor(state, held);
      }
      state = {
        ...state,
        log: [...(state.log || []), `${afterActor.name} holds the hand signs for ${afterActor.casting.publicLabel||afterActor.casting.label} through the hit.`].slice(-18)
      };
      continue;
    }

    state = refundInterruptedCast(state,afterActor.id);
  }
  return state;
}

function forceCastAction(actor, cast) {
  const rolled = cast.rolledAction || actor.actions.find(action => action.id === cast.actionId) || base.actionById(cast.actionId, actor);
  if (!rolled) return null;
  return {
    ...rolled,
    cost: 0,
    reservedExecution:true,
    ...(cast.spentMaterial?{material:null}:{}),
    proficiencyFailureApplied: false,
    proficiencySpikeApplied: false
  };
}

function clearCastingActor(state, actorId, pose = 'idle') {
  return {
    ...state,
    combatants: state.combatants.map(candidate => candidate.id === actorId ? {
      ...candidate,
      casting: null,
      reservedChakra: 0,
      pose: candidate.hp <= 0 ? 'ko' : pose
    } : candidate)
  };
}

function recordTerrainInterruption(state, id, reason) {
  const settled = settleTerrainFollowup(state, id, { interrupted: true, reason });
  return settled.ok ? settled.state : state;
}

function endTerrainCast(state, actor, reason) {
  const cleared = clearCastingActor(state, actor.id);
  return recordTerrainInterruption(cleared, actor.casting.terrainFollowupId, reason);
}

function resolveTerrainCast(state, actor, executionClock, checkInterruptions = true) {
  const cast = actor.casting;
  const record = state.terrainFollowups?.find(row => row.id === cast.terrainFollowupId);
  if (!record || record.actorId !== actor.id) return clearCastingActor(state, actor.id);
  if (winnerFor(state)) return endTerrainCast(state, actor, 'The battle ended.');
  if (actor.hp <= 0 || actor.incapacitated || actor.actionLocked || chakraLocked(actor)
    || ['sleep', 'freeze', 'paralysis', 'stun'].some(id => hasCondition(actor, id))) {
    return endTerrainCast(state, actor, 'The caster can no longer finish the technique.');
  }
  const cleared = clearCastingActor(state, actor.id, cast.rolledAction?.pose);
  const timed = cleared.gauge ? { ...cleared, gauge: { ...cleared.gauge, clock: executionClock } } : cleared;
  const settled = settleTerrainFollowup(timed, record.id);
  if (!settled.ok) {
    return endTerrainCast(state, actor, 'The committed technique could not resolve.');
  }
  if (!settled.alreadyApplied && settled.receipt.status === 'succeeded') {
    const caster = settled.state.combatants.find(member => member.id === actor.id);
    recordCompletedMissionCast(settled.state, caster, cast);
  }
  const outcome = describeTerrainFollowupEnd(record, settled.receipt);
  const message = settled.receipt.status === 'succeeded'
    ? `${actor.name} completes ${cast.label}.`
    : outcome ? `${actor.name} · ${outcome.title}. ${outcome.detail}` : `${actor.name}'s ${cast.label} loses synchronization.`;
  const resolved = settled.alreadyApplied ? settled.state : {
    ...settled.state,
    log: [...(settled.state.log || []), message].slice(-18),
  };
  return checkInterruptions ? applyCastInterruptions(state, resolved, actor) : resolved;
}

function executePendingCast(inputState, actorId, executionClock) {
  let state = inputState;
  const actor = state.combatants.find(candidate => candidate.id === actorId);
  const cast = actor?.casting;
  if (!actor || !cast) return state;
  if (cast.terrainFollowupId) return resolveTerrainCast(state, actor, executionClock);
  if (actor.hp <= 0) return clearCastingActor(state, actorId);

  const tileCast = isChartedBattlefield(state) && cast.rolledAction?.chartedArea;
  const tilePlan = tileCast ? chartedAreaPlan(state,actor,cast.rolledAction,cast.rolledAction.chartedCenter) : null;
  const survivingBandIds=isBandAttack(cast.rolledAction)?remainingBandTargets(state,actor,cast.rolledAction):null;
  const executionTargetId=survivingBandIds?survivingBandIds[0]:cast.targetId;
  const cover = chartedAttackCover(state, actor, cast.rolledAction, executionTargetId);
  const target = cast.targetType === 'self' || tileCast
    ? actor
    : cover || state.combatants.find(candidate => candidate.id === executionTargetId && waterTargetValid(actor,candidate,cast.rolledAction) &&
      (candidate.hp > 0 || ['kanna-network','kanna-cocoon','emergency-stabilization','field-extraction','chakra-tether-rescue'].includes(cast.actionId)));

  const directPlan = !cover && isChartedBattlefield(state) && !tileCast && cast.targetType === 'enemy' && target
    ? formationPlanForAction(state,actor,cast.rolledAction,target) : null;
  if ((cast.targetType !== 'self' && !target) || (tilePlan && !tilePlan.legal) || (directPlan && !directPlan.legal)) {
    const partialRefund = Math.round((cast.reservedChakra || 0) * 0.25);
    return {
      ...state,
      combatants: state.combatants.map(candidate => candidate.id === actor.id ? {
        ...candidate,
        chakra: clamp(candidate.chakra + partialRefund, 0, candidate.maxChakra),
        casting: null,
        reservedChakra: 0,
        pose: 'idle'
      } : candidate),
      log: [...(state.log || []), `${actor.name} completes the signs for ${cast.publicLabel||cast.label}, but the committed target is no longer valid. The jutsu dissipates.`].slice(-18)
    };
  }

  if (cast.proficiencyFailureApplied) {
    return {
      ...clearCastingActor(state, actor.id),
      log: [...(state.log || []), `${actor.name} completes the hand signs for ${cast.publicLabel||cast.label}, but the technique breaks down at execution.`].slice(-18)
    };
  }

  if(chakraLocked(actor)&&Number(cast.reservedChakra||cast.rolledAction?.cost||0)>0)return {...clearCastingActor(state,actor.id),log:[...state.log,`${actor.name}'s paid cast dissipates under Chakra Seal.`].slice(-18)};
  const action = forceCastAction(actor, cast);
  if (!action) return clearCastingActor(state, actor.id);
  if(elementalTargetReason(target,action)||isAdvancedGenjutsu(action)&&!genjutsuTargetEligible(actor,target))return {...clearCastingActor(state,actor.id),log:[...state.log,`${actor.name} completes the signs for ${action.label}, but the committed target is no longer valid.`].slice(-18)};
  if(['sealing-barrier','sealing-fortify','sealing-anchor','cure','wake','release','buff','heal','rinse','clearing-gust','quiet-footfall','call-opening','formation-shift-ally','cleanse-one','medical-stabilize','medical-extraction','medical-triage','medical-tempo','medical-stimulant','medical-purify','medical-regenerate','medical-party-heal','medical-party-buff','toxin-coat','toxin-assess','toxin-suppress','toxin-antidote','puppet-shelter','puppet-fortress','chakra-guard','chakra-barrier','wind-screen','wind-deflection'].includes(action.effect)&&!supportTargetValid(actor,target,action,state))return {...clearCastingActor(state,actor.id),log:[...state.log,`${actor.name}'s ${action.label} ends; the condition is no longer present.`].slice(-18)};
  if(action.effect==='chakra-tether'&&!tetherPlan(state,actor,target,action)||action.effect==='chakra-thread'&&!threadPlan(state,actor,action))return {...clearCastingActor(state,actor.id),log:[...state.log,`${actor.name}'s ${action.label} ends; the committed interaction is no longer legal.`].slice(-18)};
  if(action.effect==='sealing-lock'&&!chakraLockTarget(actor,target))return clearCastingActor(state,actor.id);
  if(action.effect==='seal-break'&&!selectedSealBreak(state,actor,target,action))return clearCastingActor(state,actor.id);
  if(action.effect==='sealing-status'&&!relayTargetValid(actor,target))return clearCastingActor(state,actor.id);
  if(action.effect==='advanced-relay'&&!relayTargetValid(actor,target)||action.effect==='predicted-counter'&&(!supportTargetValid(actor,target,action,state)||!predictionRecipient(target)))return {...clearCastingActor(state,actor.id),log:[...state.log,`${actor.name}'s ${action.label} ends; target no longer valid.`].slice(-18)};
  if(action.effect?.startsWith('sensory-')&&action.targetType==='enemy'&&!sensoryTargetValid(actor,target))return clearCastingActor(state,actor.id);
  if(puppetReason(state,actor,action))return {...clearCastingActor(state,actor.id),log:[...state.log,`${action.label} ends: ${puppetReason(state,actor,action)}`].slice(-18)};
  if(action.effect?.startsWith('stealth-')&&!stealthTargetValid(state,actor,action,target))return {...clearCastingActor(state,actor.id),log:[...state.log,`${actor.name}'s ${action.label} ends; the committed target or movement is no longer legal.`].slice(-18)};
  if(action.effect==='gust-step'&&!gustStepPlan(state,actor,action))return {...clearCastingActor(state,actor.id),log:[...state.log,`${actor.name}'s Gust Step has no legal destination.`].slice(-18)};
  const beforeExecution = state;
  const tempActor = { ...actor, actions: actor.actions.map(row => row.id === action.id ? action : row) };
  const executionState = replaceActor(state, tempActor);
  let resolved = actor.side === 'ally'
    ? resolveAllySingle(executionState, tempActor, action, executionTargetId, executionClock)
    : resolveEnemySingle(executionState, tempActor, action, executionTargetId);

  resolved = {
    ...resolved,
    order: state.order,
    turnIndex: state.turnIndex,
    round: state.round,
    log: [...(resolved.log || []), `${actor.name}'s ${cast.publicLabel||cast.label} finishes casting.`].slice(-18)
  };
  resolved = clearCastingActor(resolved, actor.id, action.pose || 'idle');
  resolved=replaceActor(resolved,{...resolved.combatants.find(a=>a.id===actor.id),actions:actor.actions});
  resolved = applyCastInterruptions(beforeExecution, resolved, actor);
  return resolved;
}

function tickPendingCasts(beforeState, afterState) {
  const executionClock = terrainFollowupClock(beforeState);
  const activeBefore = new Set(beforeState.combatants.filter(actor => actor.casting).map(actor => actor.id));
  let state = {
    ...afterState,
    combatants: afterState.combatants.map(actor => {
      if (!actor.casting || !activeBefore.has(actor.id)) return actor;
      return {
        ...actor,
        casting: {
          ...actor.casting,
          remainingSteps: Math.max(0, Number(actor.casting.remainingSteps || 0) - 1)
        }
      };
    })
  };

  let safety = 0;
  while (safety++ < 8) {
    const due = state.combatants.find(actor => actor.hp > 0 && actor.casting && actor.casting.remainingSteps <= 0);
    if (!due) break;
    state = recordLanternSupplyCommit(state, executePendingCast(state, due.id, executionClock), due.id);
    state = normalizeTimeline(state);
    if (state.winner) break;
  }
  return state;
}

function finishTimelineStep(beforeState, afterState) {
  const actingId=beforeState.order?.[beforeState.turnIndex];
  afterState=recordLanternSupplyCommit(beforeState,afterState,actingId);
  afterState=settleWaterPrisonTurn(beforeState,afterState,actingId);
  if(firestormReserved(beforeState,actingId)&&firestormReserved(afterState,actingId))afterState=abandonFirestorm(afterState,actingId);
  const activeFusion = activeQueuedFusion(beforeState, actingId);
  if (activeFusion && activeFusion.id === activeQueuedFusion(afterState, actingId)?.id) {
    afterState = abandonQueuedFusion(afterState, actingId);
  }
  let state = reconcileLanternEscort(reconcileQueuedFusions(beforeState, applyCastInterruptions(beforeState, contradictCorridors(beforeState,resolveToolMovement(beforeState,afterState)))));
  const beforeCasts = state;
  state = tickPendingCasts(beforeState, state);
  state = reconcileQueuedFusions(beforeCasts, state);
  const actor=beforeState.combatants.find(a=>a.id===beforeState.order[beforeState.turnIndex]);
  if(actor?.packGuard&&state.combatants.find(a=>a.id===actor.id)?.packGuard?.serial===actor.packGuard.serial){state={...state,combatants:structuredClone(state.combatants)};clearPackGuard(state.combatants,actor.id);}
  if(actor){const current={...state.combatants.find(a=>a.id===actor.id)};if(actor.braceCommandGuard&&current.braceCommandGuard&&actor.braceCommandSerial===current.braceCommandSerial){current.guarding=false;current.guardSource=null;current.braceCommandGuard=false;}const ended=endConditionTurn(actor,current,state);state=replaceActor(state,ended.actor);if(ended.burnDamage)state={...state,log:[...state.log,`${actor.name} takes ${ended.burnDamage} Burn damage.`].slice(-18)};if(ended.poisonDamage)state={...state,log:[...state.log,`${actor.name} takes ${ended.poisonDamage} Poison damage.`].slice(-18)};if(ended.regenerationHealing)state={...state,log:[...state.log,`${actor.name} regenerates ${ended.regenerationHealing} HP.`].slice(-18)};state=reconcileLanternEscort(state,{actorId:actor.id,hpDamage:ended.burnDamage+ended.poisonDamage});state=advanceGauge(beforeState,state,actor.id);}
  const updated = normalizeTimeline(updateFirestorms(beforeState,expireCocoons(state)));
  return resolveSensoryEvents(resolveStealthEvents(reconcileQueuedFusions(state, updated)));
}

function skipCastingTurn(state, actor) {
  const next = {
    ...state,
    log: [...(state.log || []), `${actor.name} continues forming hand signs for ${actor.casting.publicLabel||actor.casting.label}.`].slice(-18),
    turnIndex: state.turnIndex + 1
  };
  return finishTimelineStep(state, next);
}

function chooseEnemyIntent(state, actor) {
  const allies = living(state.combatants, 'ally');
  if (!allies.length) return null;
  const weakest = [...allies].sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp))[0];
  const available = getAvailableActions(actor,state).filter(action => !action.disabled);
  const scan=available.find(action=>action.canonicalChakraPulse);
  if(scan&&allies.some(target=>canonicalPulseContact(actor,target,state)&&concealed(target)&&!detectedFor(actor,target)))
    return {action:scan,targetId:null};
  const burst=available.find(action=>action.chakraShockwave);
  const burstTargets=burst?bandChoices(state,actor,burst):[];
  if(burstTargets.length>=2)return {action:burst,targetId:burstTargets[0]};
  const veil=available.find(action=>action.groupConcealment);
  if(veil&&actor.hp<actor.maxHp*.5&&squadVeilPlan(state,actor,veil)?.recipients.some(member=>!groupConcealmentActive(member)))
    return {action:veil,targetId:null};
  const suppression=available.find(action=>action.signatureSuppression);
  if(suppression&&actor.directlyObserved===false&&!actor.suppressionMaintenance)
    return {action:suppression,targetId:null};
  const flowingGuard=available.find(action=>action.id==='flowing-guard-current');
  const threatened=flowingGuard&&state.combatants.find(target=>waterTargetValid(actor,target,flowingGuard)&&
    !hasCondition(target,'flowing-guard-current')&&(hasCondition(target,'burn')||target.hp/target.maxHp<.4));
  if(threatened)return {action:flowingGuard,targetId:threatened.id};
  const treatment = chooseClinicalTreatment(state,actor,available);
  if (treatment) return treatment;
  const focus = available.find(action => action.id === 'shattered-focus');
  const channeler = focus && allies.find(target => genjutsuTargetEligible(actor,target) && focusPreparation(state,target));
  if (channeler) return {action:focus,targetId:channeler.id};
  const allyRelease = available.find(action => action.id === 'ally-release');
  const distressed = allyRelease && state.combatants.find(target => supportTargetValid(actor,target,allyRelease,state));
  if (distressed) return {action:allyRelease,targetId:distressed.id};
  const mobility = (actor.actions || []).filter(action => isBandMovementAction(action) && available.some(ready => ready.id === action.id));
  const rescue = mobility.find(action => action.id === 'body-flicker-rescue-dash');
  if (rescue) {
    const endangered = state.combatants.filter(target => target.side === actor.side &&
      target.id !== actor.id && target.hp / Math.max(1,target.maxHp) <= .35);
    endangered.sort((a,b) => a.hp / a.maxHp - b.hp / b.maxHp);
    for (const target of endangered) {
      const band = bodyFlickerDestinations(state,actor,rescue,target.id)
        .find(to => to !== 'Front' && !knownMineOnPath(state,actor,to) && !knownMineOnPath(state,target,to));
      if (!band) continue;
      const action = {...rescue,committedFlickerBand:band};
      const plan = bodyFlickerPlan(state,actor,action,target.id);
      if (actor.chakra >= effectiveRolledCost(actor,{...action,cost:action.cost+plan.extraCost})) return {action,targetId:target.id};
    }
  }
  if (actor.hp / actor.maxHp < .45) {
    for (const move of mobility.filter(action => action.targetType === 'self')) {
      const band = bodyFlickerDestinations(state,actor,move).slice().reverse().find(to => {
        if(to==='Front'||knownMineOnPath(state,actor,to))return false;
        const plan=bodyFlickerPlan(state,actor,{...move,committedFlickerBand:to});
        return !plan.strain||plan.strain.chance<=40||actor.hp/actor.maxHp<.25;
      });
      if (band) return {action:{...move,committedFlickerBand:band},targetId:null};
    }
  }
  const medicine=choosePrecisionMedicine(actor,living(state.combatants,actor.side),available,
    (move,patient)=>getActionPreview(state,actor.id,move.id,patient.id));
  if(medicine)return medicine;
  const scalpel=available.find(action=>action.medicalPrecisionStrike);
  if(scalpel){
    const caster=allies.find(target=>target.casting&&!target.guarding&&
      !target.conditions?.barrier?.remaining&&legalFormationTargets(state,actor,scalpel,[target]).length&&
      !knownMineOnPath(state,actor,formationPlanForAction(state,actor,scalpel,target).destinationBand));
    if(caster)return {action:scalpel,targetId:caster.id};
  }
  const targeted = available.filter(action => action.targetType === 'enemy' && !action.chartedArea &&
    (!isChartedBattlefield(state) || legalFormationTargets(state,actor,action,allies).length));
  const armor=available.find(action=>action.id==='stone-armor');
  if(armor&&!actor.conditions?.['stone-armor']?.remaining&&actor.hp<actor.maxHp*.65&&
    allies.some(target=>target.actions?.some(move=>move.basePower>0&&['taijutsu','weapon'].includes(move.formula))))return {action:armor,targetId:null};
  const rampart=available.find(action=>action.id==='stone-rampart');
  if(rampart&&allies.some(target=>target.actions?.some(move=>move.basePower>0&&move.tags?.includes('Ranged')&&!move.area))){
    const ward=living(state.combatants,actor.side).find(member=>{
      const band=member.formationBand||'Front',wall=state.bandWalls?.[`${actor.side}:${band}`];
      return member.hp<member.maxHp*.6&&(!wall||wall.integrity<=0||wall.expiresAt<=Number(state.gauge?.clock||0))&&
        !wallReason(state,actor,{...rampart,committedWallBand:band});
    });
    if(ward)return {action:{...rampart,committedWallBand:ward.formationBand||'Front'},targetId:null};
  }
  const anchors=available.find(action=>action.id==='anchored-ground');
  if(anchors&&allies.some(target=>target.actions?.some(move=>move.pushChance||move.pullChance||move.sealDirection||move.wirePull))){
    const band=['Front','Mid','Back'].find(candidate=>anchoredGroundRecipients(state,actor,candidate)
      .filter(member=>!member.conditions?.['sealing-anchor']?.remaining).length>=2);
    if(band)return {action:{...anchors,committedEarthBand:band},targetId:null};
  }
  const guard = available.find(action => action.id === 'guard');
  const elemental = targeted.filter(action => action.element);
  const field=available.find(action=>action.effect==='static-field');
  if(field){
    const eligible=['Front','Mid','Back'].map(band=>staticFieldPlan(state,actor,{...field,committedStaticBand:band}))
      .filter(plan=>plan&&plan.targets.length>0&&plan.targets.every(target=>target.side!==actor.side))
      .map(plan=>({...plan,pressure:plan.targets.reduce((value,target)=>value+1+(lightningConductive(state,target,plan.band)?1:0),0)}))
      .sort((a,b)=>b.pressure-a.pressure)[0];
    if(eligible?.pressure>=2)return {action:{...field,committedStaticBand:eligible.band},targetId:null};
  }
  const spark=targeted.find(action=>action.sparkPrecision);
  const conductiveTarget=spark&&legalFormationTargets(state,actor,spark,allies)
    .find(target=>lightningConductive(state,target)&&target.conditions?.wet?.remaining>0);
  if(conductiveTarget)return {action:spark,targetId:conductiveTarget.id};

  // Scripted practice openings still use the normal available techniques,
  // target checks, cast execution, and gauge. Subsequent turns use normal AI.
  const opening = state.missionEncounter?.kind === 'practice' &&
    state.practiceOpening?.actorId === actor.id && !state.gauge?.turns?.[actor.id] ? state.practiceOpening : null;
  const openingArea = opening?.center && available.find(move => move.id === opening.actionId && move.chartedArea);
  if (openingArea && chartedAreaPlan(state, actor, openingArea, opening.center).legal) {
    return {action:{...openingArea, chartedCenter:opening.center}, targetId:null};
  }
  let action = opening ? targeted.find(move => move.id === opening.actionId) : null;
  if (!action) {
    if (actor.hp / actor.maxHp < 0.3 && guard && Math.random() < 0.28) action = guard;
    else if (actor.role === 'Trickster' && Math.random() < 0.45) action = targeted.find(item => item.category === 'Genjutsu');
    else if (actor.role === 'Scout' && Math.random() < 0.42) action = targeted.find(item => item.category === 'Weapon Arts');
    else if (actor.role === 'Bruiser' && Math.random() < 0.55) action = targeted.find(item => item.label === 'Driving Strike');
    else if (elemental.length && Math.random() < 0.3) action = elemental[Math.floor(Math.random() * elemental.length)];
  }
  if (!action) action = targeted[Math.floor(Math.random() * targeted.length)] || guard ||
    available.find(move=>move.effect!=='static-field'&&move.effect!=='lightning-step');
  if (!action) return null;

  let targetId = null;
  if (action.targetType === 'enemy') {
    const legal=legalFormationTargets(state,actor,action,allies).filter(target => waterTargetValid(actor,target,action)&&(!action.canonicalGenjutsu||genjutsuTargetEligible(actor,target))&&
      (!action.earthRestraint||earthControlTarget(actor,target))&&
      !knownMineOnPath(state,actor,formationPlanForAction(state,actor,action,target).destinationBand)&&
      (!action.cinderUtility||!!detonationTarget(state,actor,target))&&(!base.isPhysicalSummonControl(actor, action.id) || base.previewPhysicalSummonControl(state, actor.id, action.id, target.id).legal));
    if(!legal.length)return guard?{action:guard,targetId:null}:null;
    const legalWeakest=[...legal].sort((a,b)=>(a.hp/a.maxHp)-(b.hp/b.maxHp))[0];
    const practiceTarget = action.id === opening?.actionId && legal.find(member => member.id === opening.targetId);
    targetId = practiceTarget ? practiceTarget.id
      : Math.random() < 0.38 ? legalWeakest?.id : legal[Math.floor(Math.random() * legal.length)]?.id;
    if((action.canonicalGenjutsu||action.earthRestraint||action.canonicalWater)&&action.bandTargets||action.phoenixVolley){
      const eligible=action.phoenixVolley?legal.filter(target=>bandTargetEligible(actor,action,target)):legal;
      if(!eligible.length)return guard?{action:guard,targetId:null}:null;
      const dry=action.phoenixVolley?eligible.filter(target=>!hasCondition(target,'wet')):eligible;
      const candidates=dry.length?dry:eligible;
      const chosen=candidates.find(target=>target.id===targetId)||candidates[0],band=chosen.formationBand||'Front';
      const neighbors=candidates.filter(target=>target.id!==chosen.id&&(target.formationBand||'Front')===band);
      const committedTargetIds=[chosen,...neighbors].slice(0,action.maxTargets).map(target=>target.id);
      return {action:{...action,committedBand:band,committedTargetIds},targetId:chosen.id};
    }
    if(action.id==='water-whip'){
      const target=legal.find(member=>member.id===targetId);
      const tether=target.hp>target.maxHp*.55&&waterDisplacementTo(state,target,'Front')&&state.combatants.some(member=>
        member.id!==actor.id&&member.side===actor.side&&member.hp>0&&member.actions?.some(attack=>formationMode(attack)==='contact'));
      action=prepareWaterAction(actor,{...action,committedWaterWhipMode:tether?'tether':'strike'});
    }
  }
  return { action, targetId };
}

function resolveEnemyTurn(state, actor) {
  if(waterPrisonCommands(actor).length){
    const command=getAvailableActions(actor,state).find(action=>action.waterPrisonCommand&&!action.disabled);
    return finishTimelineStep(state,command?resolveEnemySingle(state,actor,command,null):{...state,turnIndex:state.turnIndex+1});
  }
  const usesBands = !isChartedBattlefield(state);
  const queued = usesBands ? chooseQueuedFusionIntent(state, actor) : null;
  if (queued) {
    const result = actQueuedFusion(state, actor.id, queued.command, queued.choice, { allowEnemy: true });
    if (result.spentAction) return finishTimelineStep(state, { ...result.state, turnIndex: state.turnIndex + 1 });
    if (result.state !== state) {
      state = result.state;
      actor = state.combatants.find(candidate => candidate.id === actor.id);
    }
  }
  const combo=usesBands?runFirestormAI(state,actor):null;
  if(combo?.spentAction)return finishTimelineStep(state,{...combo.state,turnIndex:combo.state.turnIndex+1});
  if(combo){state=combo.state;actor=state.combatants.find(a=>a.id===actor.id);}
  if(actor.aiType==='herb-claimant')return finishTimelineStep(state,resolveHerbMedic(state,actor,resolveEnemySingle));
  if (['supply-scout','supply-bruiser'].includes(actor.aiType)) return finishTimelineStep(state, resolveSupplyBandit(state, actor, resolveEnemySingle));
  if (actor.aiType === MUTANT_CAT_ID) return finishTimelineStep(state, resolveMutantCatTurn(state, actor, resolveEnemySingle));
  const followup = usesBands ? chooseTerrainFollowup(state, actor) : null;
  if (followup) {
    const after = startTerrainFollowup(state, actor, followup);
    if (after) return finishTimelineStep(state, after);
  }
  let wallResponse = null;
  if (isChartedBattlefield(state)) {
    const targets = living(state.combatants, 'ally');
    const available = getAvailableActions(actor,state);
    const ready = available.some(action => action.targetType === 'enemy' &&
      !action.disabled && !action.chartedArea && legalFormationTargets(state,actor,action,targets).length);
    const ordinaryDestination = ready ? null : chartedApproach(state,actor);
    wallResponse = chartedEarthWallResponse(state, actor, available, targets, ordinaryDestination);
    const next = wallResponse ? wallResponse.destination : ordinaryDestination;
    if (next) {
      const movement = commitChartedMove(state,actor,next);
      if (movement.ok) {
        state = resolveSensoryEvents(resolveStealthEvents(movement.battle));
        actor = state.combatants.find(candidate => candidate.id === actor.id);
        if (movement.shallowsCheck?.passed === false && state.gauge) {
          return postponeShallowsAction(state, actor.id, movement.shallowsCheck);
        }
        if (wallResponse?.kind === 'detour' && movement.path.length && chartedVisible(state, 'ally', actor)) {
          state = { ...state, log: [...state.log, `${actor.name} goes around the Earth Wall.`].slice(-18) };
        }
      }
    }
    if (actor.hp <= 0) return finishTimelineStep(state,{ ...state,turnIndex:state.turnIndex+1 });
  }
  let intent = null;
  if (wallResponse) {
    const available = getAvailableActions(actor,state);
    const clear = wallResponse.intent && wallResponse.kind === 'pressure' ? wallResponse.intent
      : chartedClearPressure(state, actor, available, living(state.combatants, 'ally'));
    if (clear) {
      const usual = chooseEnemyIntent(state, actor);
      const target = state.combatants.find(candidate => candidate.id === usual?.targetId);
      intent = directChartedAttack(state, actor, usual?.action, target) ? usual : clear;
    } else if (wallResponse.kind === 'breach') {
      intent = chartedBreachAttack(state, actor, available, wallResponse.wallId);
    }
    if (!intent) {
      const guard = available.find(action => action.id === 'guard' && !action.disabled);
      if (guard) intent = { action: guard, targetId: null };
    }
  } else {
    intent = chooseEnemyIntent(state, actor);
  }
  if (!intent) return finishTimelineStep(state,{ ...state, turnIndex: state.turnIndex + 1 });
  const { action, targetId } = intent;
  if(action.targetType==='enemy' && !(wallResponse?.kind === 'breach' && targetId === wallResponse.wallId)){
    const target=state.combatants.find(candidate=>candidate.id===targetId&&candidate.hp>0);
    const formation=formationPlanForAction(state,actor,action,target);
    if(!formation.legal)return finishTimelineStep(state,{...state,turnIndex:state.turnIndex+1});
    if(formation.bandsMoved){
      state=applyFormationPlan(state,actor.id,formation);
      actor=state.combatants.find(candidate=>candidate.id===actor.id)||actor;
    }
  }
  if(actor.hp<=0||!isChartedBattlefield(state)&&formationMode(action)==='contact'&&(actor.formationBand||'Front')!=='Front')return finishTimelineStep(state,{...state,turnIndex:state.turnIndex+1});
  const cast = castProfileForAction(actor, action);
  const after = cast.delaySteps > 0
    ? startCast(state, actor, action, targetId, false)
    : resolveEnemySingle(state, actor, action, targetId);
  return finishTimelineStep(state,replaceActor(after,startCooldown(after.combatants.find(a=>a.id===actor.id),action)));
}

function processMedicalStart(state,actor){
 if(state.steamZones?.length){
   const before=state;
   state=structuredClone(state);
   actor=state.combatants.find(a=>a.id===actor.id);
   exposeSteamZones(state,actor,Math.random,terrainFollowupClock(state));
   state=reconcileQueuedFusions(before,state);
   actor=state.combatants.find(a=>a.id===actor.id);
 }
 if(activeElementalTerrain(state).length){
   const before=state,logs=[];
   state=structuredClone(state);
   actor=state.combatants.find(a=>a.id===actor.id);
   exposeElementalTerrain({...state,terrainObservationClock:terrainFollowupClock(state)},actor,Math.random,logs);
   if(logs.length){
     state=applyCastInterruptions(before,{...state,log:[...(state.log||[]),...logs].slice(-18),winner:winnerFor(state)},null);
     state=reconcileQueuedFusions(before,state);
     actor=state.combatants.find(a=>a.id===actor.id);
   }
 }
 state=updateFirestorms(state,state,{beginningActorId:actor.id});actor=state.combatants.find(a=>a.id===actor.id);
 state=suppressionTurnStart(state,actor.id);actor=state.combatants.find(a=>a.id===actor.id);
 const escaped=puppetBindEscape(actor);if(escaped!==actor)state=replaceActor(state,escaped);
 state=puppetTurnStart(state,actor.id);actor=state.combatants.find(a=>a.id===actor.id);
 state=reconcileLanternEscort(state);
 const start=medicalTurnStart(actor);if(start.actor===actor)return state;
 return reconcileLanternEscort({...replaceActor(state,start.actor),log:[...(state.log||[]),...start.logs].slice(-18)},
   {actorId:actor.id,hpDamage:start.hpDamage});
}
export function advanceEnemies(inputState) {
  let state = normalizeTimeline(resolveSensoryEvents(resolveStealthEvents(inputState)));
  state = reconcileQueuedFusions(state, state);
  let safety = 0;
  while (!state?.winner && safety++ < 40) {
    let actor = getCurrentActor(state);
    if (!actor) break;
    if (actor.shallowsActionDelay?.conditionTurn !== Number(actor.conditionTurn || 0)) {
      state=processMedicalStart(state,actor);actor=state.combatants.find(a=>a.id===actor.id);
    }
    if(actor.hp<=0){
      if(actor.casting?.terrainFollowupId) state=endTerrainCast(state,actor,'The caster was knocked out.');
      state=normalizeTimeline({...state,turnIndex:state.turnIndex+1});continue;
    }
    if(needsLockCheck(actor)){const skipped=controlSkips(actor);const prepared={...actor,controlProtected:skipped,paralysisProtected:skipped,controlCheckedAt:lockToken(actor),...(skipped?{controlSkippedTurn:actor.conditionTurn||0,controlRecovery:1}:{})};if(skipped){state=finishTimelineStep(state,{...replaceActor(state,prepared),turnIndex:state.turnIndex+1,log:[...state.log,`${actor.name} loses this action to ${hasCondition(actor,'sleep')?'Sleep':hasCondition(actor,'freeze')?'Freeze':'Paralysis'}.`].slice(-18)});continue;}state=replaceActor(state,prepared);}
    if (actor.casting) {
      state = skipCastingTurn(state, actor);
      continue;
    }
    if (actor.side === 'ally') break;
    state = resolveEnemyTurn(state, actor);
  }
  return state;
}

export function completeManualTurn(beforeState, steppedState) {
  return advanceEnemies(finishTimelineStep(beforeState, steppedState));
}

function startTerrainFollowup(state, actor, request) {
  const recipe = FOLLOWUP_RECIPES[request.recipeId];
  if (!recipe?.runtimeReady) return null;
  const result = commitTerrainFollowup(state, request);
  if (!result.ok) return null;

  const record = result.state.terrainFollowups.find(row => row.id === result.id);
  const action = { ...record.component, label: recipe.label };
  const cast = castProfileForAction(actor, action);
  const payer = result.state.combatants.find(member => member.id === actor.id);
  const casting = {
    ...castSnapshot(action, cast, record.targetIds[0], record.paid),
    terrainFollowupId: result.id,
  };
  const queued = {
    ...replaceActor(result.state, { ...payer, castSequence:(Number(payer.castSequence) || 0) + 1, casting, reservedChakra: record.paid, pose: action.pose }),
    turnIndex: state.turnIndex + 1,
    log: [...(state.log || []), `${actor.name} begins ${recipe.label}. ${record.paid} Chakra is reserved.`].slice(-18),
  };
  if (cast.delaySteps > 0) return queued;
  // The turn finisher detects interruptions caused by immediate resolution.
  return resolveTerrainCast(queued, { ...payer, casting }, terrainFollowupClock(state), false);
}

export function playerTerrainFollowup(inputState, request) {
  if (isChartedBattlefield(inputState) || !request || !FOLLOWUP_RECIPES[request.recipeId]?.runtimeReady) return inputState;
  if (activeQueuedFusion(inputState, request.actorId)) return inputState;
  let state = normalizeTimeline(inputState);
  let actor = getCurrentActor(state);
  if (!actor || actor.side !== 'ally' || actor.casting || actor.id !== request.actorId) return inputState;
  if(waterPrisonActionBlocked(actor))return inputState;
  if (needsLockCheck(actor)) {
    const turn = actor.conditionTurn || 0;
    state = advanceEnemies(state);
    const next = getCurrentActor(state);
    if (!next || next.id !== actor.id || (next.conditionTurn || 0) !== turn) return state;
    actor = next;
  } else {
    state = processMedicalStart(state, actor);
    actor = state.combatants.find(member => member.id === actor.id);
    if (actor.hp <= 0) return advanceEnemies({ ...state, turnIndex: state.turnIndex + 1 });
  }
  const after = startTerrainFollowup(state, actor, request);
  return after ? completeManualTurn(state, after) : inputState;
}

export function playerCancelTerrainFollowup(inputState, actorId) {
  const active = getCurrentActor(inputState);
  const caster = inputState.combatants.find(member => member.id === actorId && member.side === 'ally');
  if (active?.side !== 'ally' || !caster?.casting?.terrainFollowupId) return inputState;
  return endTerrainCast({
    ...inputState,
    log: [...(inputState.log || []), `${caster.name} abandons ${caster.casting.label}.`].slice(-18),
  }, caster, 'Cancelled by player.');
}

export function playerQueuedFusion(inputState, command, choice) {
  if (isChartedBattlefield(inputState)) return inputState;
  let state = normalizeTimeline(inputState);
  let actor = getCurrentActor(state);
  if (!actor || actor.side !== 'ally') return inputState;
  if(waterPrisonActionBlocked(actor))return inputState;
  if (command !== 'cancel') {
    const turn = actor.conditionTurn || 0;
    if (needsLockCheck(actor)) {
      state = advanceEnemies(state);
      const next = getCurrentActor(state);
      if (!next || next.id !== actor.id || (next.conditionTurn || 0) !== turn) return state;
      actor = next;
    } else {
      state = processMedicalStart(state, actor);
      actor = state.combatants.find(candidate => candidate.id === actor.id);
      if (actor.hp <= 0) return advanceEnemies({ ...state, turnIndex: state.turnIndex + 1 });
    }
  }
  const result = actQueuedFusion(state, actor.id, command, choice);
  if (result.spentAction) return completeManualTurn(state, { ...result.state, turnIndex: state.turnIndex + 1 });
  return result.state === state ? inputState : result.state;
}

function defaultEnemyTarget(state,actor=null,action=null) {
  const enemies = living(state.combatants, 'enemy');
  const legal=actor&&action?legalFormationTargets(state,actor,action,enemies):enemies;
  return legal.length ? legal[Math.floor(Math.random() * legal.length)].id : null;
}


function summonerTurnToken(state,ownerId){
 if(state?.gauge)return `${ownerId}:${Number(state.gauge.turns?.[ownerId]||0)}:${Number(state.gauge.readyAt?.[ownerId]||0)}`;
 return `${ownerId}:${Number(state?.round||1)}:${Number(state?.turnIndex||0)}`;
}
export function getChartedMovePreview(battle,actorId,destination){
 const current = getCurrentActor(battle);
 if(!isChartedBattlefield(battle)||!current||current.id!==actorId||current.side!=='ally'||current.casting||
   needsLockCheck(current)||hasCombinationHold(battle,actorId))return {legal:false,path:[],reason:'This shinobi cannot move now.'};
 return chartedMovePlan(battle,actorId,destination);
}

export function playerMoveOnChart(inputState,destination,{actorId=null}={}){
 if(inputState?.chartedMovePreview)return {ok:false,state:inputState,reason:'Commit movement from the current battlefield.'};
 const current = getCurrentActor(inputState);
 const preview = getChartedMovePreview(inputState,actorId||current?.id,destination);
 if(!preview.legal)return {ok:false,state:inputState,reason:preview.reason};
 const state = normalizeTimeline(inputState), actor = getCurrentActor(state);
 const moved = commitChartedMove(state,actor,destination);
 if(!moved.ok)return {ok:false,state:inputState,reason:moved.reason};
 const traveler = moved.battle.combatants.find(unit=>unit.id===actor.id);
  let result = traveler.hp<=0
   ? advanceEnemies(finishTimelineStep(state,{...moved.battle,turnIndex:state.turnIndex+1}))
   : resolveSensoryEvents(resolveStealthEvents(reconcileLanternEscort(moved.battle)));
  if (moved.shallowsCheck?.passed === false && traveler.hp > 0) {
    result = postponeShallowsAction(result, actor.id, moved.shallowsCheck);
    if (getCurrentActor(result)?.side === 'enemy') result = advanceEnemies(result);
  }
 return {...moved,state:result};
}

export function getChartedActionPreview(battle,actorId,actionId,destination,{forecast=false}={}){
 const actor = battle?.combatants?.find(unit=>unit.id===actorId);
 const action = actor && getAvailableActions(actor,battle).find(row=>row.id===actionId);
 if(!isChartedBattlefield(battle)||!action?.chartedArea||action.disabled||getCurrentActor(battle)?.id!==actorId||actor.casting){
  return {legal:false,reason:action?.disabledReason||'Choose an available tile technique.',tiles:[],displacements:[]};
 }
 const plan=chartedAreaPlan(battle,actor,action,destination);
 return {...plan,action,...(forecast ? {targets:base.forecastChartedAreaTargets(battle,actor,action,destination,plan)} : {})};
}

export function playerShiftFormation(inputState,destination,{actorId=null}={}){
 if(hasCombinationHold(inputState,inputState.order?.[inputState.turnIndex]))return inputState;
 const state=normalizeTimeline(inputState),actor=getCurrentActor(state);
 if(!actor||state.winner||actor.side!=='ally'||actor.casting||actorId&&actor.id!==actorId)return inputState;
 const shifted=shiftFormationActor(state,actor.id,destination);if(!shifted.ok)return inputState;
 if(!shifted.bandsMoved)return state;
 const reacted=base.resolveQuickdrawEntry(state,contradictCorridors(state,shifted.state),actor.id);
 return normalizeTimeline({...reacted,log:[...(reacted.log||[]),`${actor.name} shifts ${shifted.originBand} → ${shifted.destinationBand} (+${shifted.recoveryAdded} recovery).`].slice(-18)});
}
export function playerCallSummon(inputState,summonId,{ownerId='player-jonin',spaceEligible=true}={}){
 if(isChartedBattlefield(inputState))return inputState;
 if(hasCombinationHold(inputState,ownerId))return inputState;
 let state=normalizeTimeline(inputState);const actor=getCurrentActor(state);
 if(!actor||state.winner||actor.id!==ownerId||actor.side!=='ally'||actor.casting||waterPrisonActionBlocked(actor))return inputState;
 const called=callSummonIntoBattle(state,summonId,{ownerId,ownerTurnToken:summonerTurnToken(state,ownerId),spaceEligible});if(!called.ok)return inputState;
 const after={...called.state,turnIndex:state.turnIndex+1,log:[...(state.log||[]),`${actor.name} calls ${called.actor.name}. ${called.callCost} Chakra is spent.`].slice(-18)};
 state=finishTimelineStep(state,after);return advanceEnemies(state);
}
export function playerDismissSummon(inputState,{ownerId='player-jonin'}={}){
 if(hasCombinationHold(inputState,ownerId))return inputState;
 const state=normalizeTimeline(inputState),actor=getCurrentActor(state);
 if(!actor||state.winner||actor.id!==ownerId||actor.side!=='ally'||actor.casting||waterPrisonActionBlocked(actor))return inputState;
 const activeId=state.summonState?.activeSummonId,summonName=activeId?state.combatants.find(candidate=>candidate.kind==='summon'&&candidate.summonId===activeId)?.name:null;
 const dismissed=dismissSummonFromBattle(state,{ownerTurnToken:summonerTurnToken(state,ownerId)});if(!dismissed.ok)return inputState;
 return normalizeTimeline({...dismissed.state,log:[...(state.log||[]),`${summonName||'The summon'} returns to the contract realm.`].slice(-18)});
}

export function playerAct(inputState, actionId, targetId) {
  if(actionId==='quick-swap')return playerQuickSwap(inputState,quickSwapSelection(inputState.combatants.find(a=>a.id===inputState.order?.[inputState.turnIndex])));
  let state = normalizeTimeline(inputState);
  let actor = getCurrentActor(state);
  if (!actor || state.winner || actor.side !== 'ally' || actor.casting) return state;
  if(waterPrisonActionBlocked(actor,actionId))return inputState;
  state=processMedicalStart(state,actor);actor=state.combatants.find(a=>a.id===actor.id);
  if(actor.hp<=0)return advanceEnemies({...state,turnIndex:state.turnIndex+1});
  if(needsLockCheck(actor)){const turn=actor.conditionTurn||0;state=advanceEnemies(state);const next=getCurrentActor(state);if(!next||next.id!==actor.id||(next.conditionTurn||0)!==turn)return state;actor=next;}

  if(isChartedBattlefield(state)&&actionId.startsWith('firestorm-'))return inputState;
  if(actionId.startsWith('firestorm-')){
    const after=actFirestorm(state,actor.id,actionId);if(after===state)return inputState;
    const ended=actionId==='firestorm-prime'||actionId==='firestorm-complete'&&after.firestormSettlements?.at(-1)?.status!=='cancelled';
    return ended?advanceEnemies(finishTimelineStep(state,{...after,turnIndex:after.turnIndex+1})):after;
  }
  const selected=getAvailableActions(actor,state).find(a=>a.id===actionId);
  if(selected?.cinderUtility&&(cinderReason(state,actor,selected,selected.targetType==='enemy'?state.combatants.find(t=>t.id===targetId):null)||selected.targetType==='enemy'&&!detonationTarget(state,actor,state.combatants.find(t=>t.id===targetId))))return inputState;
  if(selected?.effect==='toxin-coat'&&!targetId)targetId=actor.id;
  if(!selected||selected.disabled)return inputState;
  const chartedCenter = isChartedBattlefield(state) ? chartedPointFromTarget(targetId) : null;
  if(selected.chartedArea && !chartedAreaPlan(state,actor,selected,chartedCenter,
    selected.chartedPlacement ? {knownOnly:false} : undefined).legal)return inputState;
  if(chartedCenter&&!selected.chartedArea)return inputState;
  const selectedCover = chartedAttackCover(state, actor, selected, targetId);
  if (chartedCoverPoint(targetId) && !selectedCover) return inputState;
  if(!selectedCover&&selected.targetType==='enemy'&&!selected.chartedArea&&isChartedBattlefield(state)){
    const target=state.combatants.find(unit=>unit.id===targetId);
    if(!target||!formationPlanForAction(state,actor,selected,target).legal)return inputState;
  }
  if(selected.effect==='anchored-ground'&&!anchoredGroundRecipients(state,actor,anchorGroundBand(actor,selected)).length)return inputState;
  if(!selectedCover&&selected.canonicalEarth&&selected.targetType==='enemy'&&(targetId!=null||!selected.bandTargets)){
    const intended=state.combatants.find(member=>member.id===targetId);
    if(!intended||intended.hp<=0||intended.side===actor.side||!sensoryVisibleTo(actor,intended)||
       selected.earthRestraint&&!earthControlTarget(actor,intended))return inputState;
  }
  if(selected.clinicalTreatment&&!supportTargetValid(actor,state.combatants.find(candidate=>candidate.id===targetId),selected,state))return inputState;
  if(selected.medicalDiagnostic&&!supportTargetValid(actor,state.combatants.find(member=>member.id===targetId),selected,state))return inputState;
  if(isBandMovementAction(selected)&&!bodyFlickerPlan(state,actor,selected,targetId))return inputState;
  if(selected.effect==='sanctuary-cocoon'&&!cocoonEligible(actor,state.combatants.find(a=>a.id===targetId)))return inputState;
  if((selected.colonySupport||selected.commandSupport)&&!selected.bandTargets&&!summonSupportPlan(actor,state.combatants.find(a=>a.id===targetId),selected,state))return inputState;
  if(selected.effect==='renga-snare'&&!snarePlan(state,actor,state.combatants.find(a=>a.id===targetId),selected))return inputState;
  if(selected.effect==='chakra-tether'&&!tetherPlan(state,actor,state.combatants.find(a=>a.id===targetId),selected,state)||selected.effect==='chakra-thread'&&!threadPlan(state,actor,selected))return inputState;
  if(selected.effect==='medical-extraction'&&!medicalExtractionPlan(actor,state.combatants.find(a=>a.id===targetId),state))return inputState;
  if(elementalTargetReason(state.combatants.find(a=>a.id===targetId),selected,state))return inputState;
  // A conditional recovery retains this action window. Do not tick the timeline,
  // damage-over-time, pending casts, control checks or other cooldowns twice.
  if(selected.effect==='pivot'){
    if(!supportTargetValid(actor,actor,selected))return inputState;
    const recovered=startCooldown({...cureCondition(actor,'off-balance'),footingProtection:{armedAt:Number(actor.conditionTurn||0)},pose:'dodge'},selected);
    return {...replaceActor(state,recovered),log:[...(state.log||[]),`${actor.name} uses Heel Pivot and recovers footing; act again immediately.`].slice(-18)};
  }
  if(isShurikenFan(selected)&&!validFanTargets(state,actor))return inputState;
  if(['sealing-barrier','sealing-fortify','sealing-anchor','cure','wake','release','buff','heal','rinse','clearing-gust','quiet-footfall','call-opening','formation-shift-ally','cleanse-one','medical-stabilize','medical-extraction','medical-triage','medical-tempo','medical-stimulant','medical-purify','medical-regenerate','medical-party-heal','medical-party-buff','toxin-coat','toxin-assess','toxin-suppress','toxin-antidote','puppet-shelter','puppet-fortress','chakra-guard','chakra-barrier','wind-screen','wind-deflection'].includes(selected.effect)&&!supportTargetValid(actor,selected.targetType==='self'?actor:state.combatants.find(a=>a.id===targetId),selected,state))return inputState;
  state=abandonFirestorm(state,actor.id);actor=state.combatants.find(a=>a.id===actor.id);
  let rolledActor = rollJutsuExecutionForActor(actor);
  state = replaceActor(state, rolledActor);
  const requested = rolledActor.actions?.find(action => action.id === actionId) || base.actionById(actionId, rolledActor);
  if (!requested) return state;

  const overrideId = impulseOverride(rolledActor, actionId, state);
  let actualAction = adaptChartedAction(state,prepareWaterAction(rolledActor,withProjectileChoice(rolledActor,rolledActor.actions?.find(action => action.id === (overrideId || actionId)) || requested)));
  if(chartedActionUnavailable(state,actualAction))return inputState;
  if(actualAction.chartedArea){
    if(!chartedAreaPlan(state,rolledActor,actualAction,chartedCenter,
      actualAction.chartedPlacement ? {knownOnly:false} : undefined).legal)return inputState;
    actualAction={...actualAction,chartedCenter};
  }else if(chartedCenter){
    targetId=defaultEnemyTarget(state,rolledActor,actualAction);
  }
  if(waterPrisonActionBlocked(rolledActor,actualAction.id))return inputState;
  if(actualAction.clinicalTreatment&&!supportTargetValid(rolledActor,state.combatants.find(candidate=>candidate.id===targetId),actualAction,state))return inputState;
  const impulse = !!overrideId;
  if(earthTechniqueReason(state,rolledActor,actualAction))return inputState;
  if(actualAction.effect==='anchored-ground'){
    const band=anchorGroundBand(rolledActor,actualAction);
    if(!anchoredGroundRecipients(state,rolledActor,band).length)return inputState;
    actualAction={...actualAction,committedEarthBand:band};
  }
  if(isTagBlast(actualAction)){const plan=tagBlastPlan(state,rolledActor,actualAction,targetId);if(!plan)return inputState;actualAction={...actualAction,committedBlast:plan};}
  actualAction=commitSenbon(rolledActor,actualAction);
  if(actualAction.effect==='smoke-withdrawal'&&!withdrawalPlan(state,rolledActor,state.combatants.find(a=>a.id===targetId)))return inputState;
  if(actualAction.effect==='frog-transport'||actualAction.landingCrash){const plan=frogPlan(state,rolledActor,actualAction);if(!plan)return inputState;actualAction={...actualAction,committedFrog:plan};}
  if(actualAction.houndingRush)actualAction={...actualAction,houndingRetreat:!!rolledActor.summonReactions?.houndingRetreat};
  if(actualAction.id==='retreating-kick')actualAction={...actualAction,settings:{...actualAction.settings,retreatAfterHit:rolledActor.retreatAfterKick===true}};
  if(actualAction.effect==='oil-slick')actualAction={...actualAction,committedOil:oilChoice(rolledActor)};
  if(['slick-ground','ground-shift'].includes(actualAction.effect))actualAction={...actualAction,committedTerrain:terrainChoice(rolledActor)};
  if(actualAction.effect==='static-field'){
    actualAction={...actualAction,committedStaticBand:staticFieldBand(rolledActor)};
    if(staticFieldReason(state,rolledActor,actualAction))return inputState;
  }
  if(actualAction.effect==='storage-draw')actualAction={...actualAction,committedDrawId:storageDrawSelection(rolledActor,actualAction)};
  if(actualAction.effect==='fan-screen')actualAction={...actualAction,committedFanScreen:fanScreenChoice(rolledActor,state.combatants.find(a=>a.id===targetId))};
  if(actualAction.effect==='cinder-mine')actualAction={...actualAction,committedCinderBand:cinderBand(rolledActor)};
  if(actualAction.effect==='fire-wall')actualAction={...actualAction,committedFireBoundary:fireBoundaryChoice(rolledActor)};
  if(['tool-smoke','tool-caltrops','tool-trapline','tool-kill-zone','wire-snare-field'].includes(actualAction.effect))actualAction={...actualAction,committedToolField:toolFieldChoice(rolledActor,actualAction,state)};
  if(isBandAttack(actualAction)){actualAction=commitBandTargets(state,rolledActor,actualAction,targetId);if(!actualAction)return inputState;targetId=actualAction.committedTargetIds[0];}
  if(actualAction.effect==='toxin-coat')actualAction={...actualAction,committedCarrier:chosenToxinCarrier(state.combatants.find(a=>a.id===targetId)||rolledActor)};
  if(actualAction.medicalDiagnostic&&!supportTargetValid(rolledActor,state.combatants.find(member=>member.id===targetId),actualAction,state))return inputState;
  if(actualAction.material&&Number(state.inventory?.[actualAction.material]||0)<toxinMaterialCost(actualAction))return inputState;
  if(['cure','buff','heal','wake','release','rinse','clearing-gust','quiet-footfall','call-opening','formation-shift-ally','cleanse-one','medical-stabilize','medical-extraction','medical-triage','medical-tempo','medical-stimulant','medical-purify','medical-regenerate','medical-party-heal','medical-party-buff','toxin-coat','toxin-assess','toxin-suppress','toxin-antidote','puppet-shelter','puppet-fortress','chakra-guard','chakra-barrier','wind-screen','wind-deflection','fan-screen'].includes(actualAction.effect)&&!supportTargetValid(rolledActor,actualAction.targetType==='self'?rolledActor:state.combatants.find(a=>a.id===targetId),actualAction,state))return inputState;
  if(actualAction.targetType==='ally'&&!state.combatants.some(a=>a.id===targetId&&a.side===actor.side&&(a.hp>0||['summon-purify','sanctuary-cocoon','medical-stabilize','medical-extraction','chakra-tether','body-flicker-rescue-dash'].includes(actualAction.effect))))return inputState;
  if(actualAction.effect==='cure'&&!state.combatants.some(a=>a.id===targetId&&canCure(a,actualAction.cure)))return inputState;
  if(actualAction.effect==='transformation'){actualAction.disguiseChoice=disguiseChoice(state,rolledActor);if(!disguiseContext(state,rolledActor,actualAction.disguiseChoice))return inputState;}
  if(actualAction.effect==='clone')actualAction={...actualAction,committedClonePriority:clonePriority(rolledActor.clonePriority)};

  if(isAdvancedGenjutsu(actualAction)&&!genjutsuTargetEligible(rolledActor,state.combatants.find(a=>a.id===targetId)))return inputState;
  if(actualAction.effect==='opening-call'&&!relayTargetValid(rolledActor,state.combatants.find(a=>a.id===targetId))||actualAction.effect==='route-callout'&&!supportTargetValid(rolledActor,state.combatants.find(a=>a.id===targetId),actualAction,state))return inputState;
  if(actualAction.effect==='advanced-relay'&&!relayTargetValid(rolledActor,state.combatants.find(a=>a.id===targetId))||actualAction.effect==='predicted-counter'&&(!supportTargetValid(rolledActor,state.combatants.find(a=>a.id===targetId),actualAction,state)||!predictionRecipient(state.combatants.find(a=>a.id===targetId))))return inputState;
  if(actualAction.effect?.startsWith('relay-')&&!relayTargetValid(rolledActor,state.combatants.find(a=>a.id===targetId)))return inputState;
  if(actualAction.effect==='sealing-status'&&!relayTargetValid(rolledActor,state.combatants.find(a=>a.id===targetId)))return inputState;
  if(actualAction.effect?.startsWith('sensory-')&&actualAction.targetType==='enemy'&&!sensoryTargetValid(rolledActor,state.combatants.find(a=>a.id===targetId)))return inputState;
  if(puppetReason(state,rolledActor,actualAction))return inputState;
  if(actualAction.puppetCommand)actualAction={...actualAction,committedPuppetId:activePuppet(state,rolledActor)?.id,...(actualAction.effect==='puppet-step'?{committedPuppetBand:rolledActor.puppetBandChoice}:{})};
  actualAction=wallAction(actualAction,state);
  if(wallReason(state,rolledActor,actualAction))return inputState;
  if(actualAction.effect==='stealth-entry')actualAction={...actualAction,committedBlindspotBand:blindspotBand(rolledActor)};
  if(actualAction.groupConcealment)actualAction={...actualAction,committedSquadVeilChoice:squadVeilChoice(rolledActor)};
  if(actualAction.effect?.startsWith('stealth-')&&!stealthTargetValid(state,rolledActor,actualAction,state.combatants.find(a=>a.id===targetId)))return inputState;
  if(actualAction.effect==='gust-step'){actualAction={...actualAction,committedGustBand:gustStepBand(rolledActor)};if(!gustStepPlan(state,rolledActor,actualAction))return inputState;}
  if(actualAction.effect==='chakra-tether'){const plan=tetherPlan(state,rolledActor,state.combatants.find(a=>a.id===targetId),actualAction,state);if(!plan)return inputState;actualAction={...actualAction,committedTether:plan};}
  if(actualAction.effect==='chakra-thread'){const plan=threadPlan(state,rolledActor,actualAction);if(!plan)return inputState;actualAction={...actualAction,committedThread:{objectId:plan.objectId,interactionId:plan.interactionId}};}
  if(['band-wall','sanctuary-ward'].includes(actualAction.effect))actualAction={...actualAction,committedWallBand:wallBand(rolledActor,actualAction)};
  if(lockedTechnique(rolledActor,actualAction))return inputState;
  if(actualAction.effect==='sealing-lock'&&!chakraLockTarget(rolledActor,state.combatants.find(a=>a.id===targetId)))return inputState;
  if(actualAction.effect==='sealing-lockdown'){actualAction={...actualAction,committedLockdownBand:lockdownBand(rolledActor)};if(!lockdownTargets(state,rolledActor,actualAction).length)return inputState;}
  if(actualAction.effect==='sealing-dampening')actualAction={...actualAction,committedDampening:dampeningChoice(rolledActor)};
  if(actualAction.effect==='seal-break'){const choice=selectedSealBreak(state,rolledActor,state.combatants.find(a=>a.id===targetId),actualAction,state);if(!choice)return inputState;actualAction={...actualAction,committedSealBreakKey:choice.key};}
  const flickerPlan=isBandMovementAction(actualAction)?bodyFlickerPlan(state,rolledActor,actualAction,targetId):null;
  if(isBandMovementAction(actualAction)&&!flickerPlan)return inputState;
  const payingAction=flickerPlan?{...actualAction,cost:Number(actualAction.cost||0)+flickerPlan.extraCost}:actualAction;
  if(rolledActor.chakra<effectiveRolledCost(rolledActor,payingAction))return inputState;
  const cast = castProfileForAction(rolledActor, actualAction);
  const actualTargetId = actualAction.targetType === 'self' || actualAction.chartedArea ? null : (targetId || defaultEnemyTarget(state,rolledActor,actualAction));
  const attackCover = chartedAttackCover(state, rolledActor, actualAction, actualTargetId);
  if (chartedCoverPoint(actualTargetId) && !attackCover) return inputState;
  const formationTarget=state.combatants.find(a=>a.id===actualTargetId) || attackCover;
  if(!waterTargetValid(rolledActor,formationTarget,actualAction))return inputState;
  if(actualAction.chainSequence)actualAction={...actualAction,sequenceWasSlowed:chainSlowed(formationTarget)};
  const formation=!attackCover&&actualAction.targetType==='enemy'&&!actualAction.chartedArea?formationPlanForAction(state,actualAction.puppetCommand?activePuppet(state,rolledActor)||rolledActor:rolledActor,actualAction,formationTarget):null;
  if((formation&&!formation.legal)||(isChartedBattlefield(state)&&actualAction.targetType==='enemy'&&!actualAction.chartedArea&&!formationTarget))return inputState;
  if(formation?.bandsMoved){
    if(actualAction.puppetCommand){const beforeMove=state,puppet={...activePuppet(state,rolledActor)},logs=[];const crossed=moveThroughWindPath(state,puppet,formation.destinationBand,logs);state={...state,combatants:state.combatants.map(a=>a.id===puppet.id?puppet:a.id===rolledActor.id?{...a,pendingFormationRecovery:Number(a.pendingFormationRecovery||0)+formation.recoveryAdded*crossed/formation.bandsMoved}:a),log:[...state.log,...logs].slice(-18)};if(puppet.hp<=0)return advanceEnemies(finishTimelineStep(beforeMove,normalizePuppets(state)));}else state=applyFormationPlan(state,rolledActor.id,formation);
    rolledActor=state.combatants.find(a=>a.id===rolledActor.id)||rolledActor;
    if(rolledActor.hp<=0)return advanceEnemies(finishTimelineStep(inputState,state));
    if(formationMode(actualAction)==='contact'&&(rolledActor.formationBand||'Front')!=='Front')return advanceEnemies(finishTimelineStep(inputState,{...state,turnIndex:state.turnIndex+1,log:[...state.log,'Interception stops the advance and Contact action.'].slice(-18)}));
  }
  if(elementalTargetReason(state.combatants.find(a=>a.id===actualTargetId),actualAction))return inputState;

  if(actualAction.puppetAmmo){rolledActor={...rolledActor,supplies:{...rolledActor.supplies,Senbon:rolledActor.supplies.Senbon-actualAction.puppetAmmo}};state=replaceActor(state,rolledActor);actualAction={...actualAction,puppetAmmoPaid:true};}
  if(actualAction.puppetCommand&&actualAction.targetType==='enemy')actualAction={...actualAction,committedPuppetOrigin:activePuppet(state,rolledActor)?.formationBand||'Front'};
  if(!attackCover&&actualAction.ricochet&&!ricochetPath(state,rolledActor,state.combatants.find(a=>a.id===actualTargetId)))return inputState;
  if(actualAction.arsenalAttack){if(arsenalReason(state,rolledActor,actualAction))return inputState;state=spendArsenal(state,rolledActor,actualAction);actualAction={...actualAction,arsenalPaid:true};}
  if(actualAction.projectileCopies){actualAction={...actualAction,originalTargetId:actualAction.committedTargetIds?.[0]||actualTargetId,projectilePaid:true};rolledActor={...rolledActor,supplies:spendProjectileSupply(rolledActor.supplies,actualAction)};state=replaceActor(state,rolledActor);}
  const coating=coatingAttempt(actualAction.projectileCopies?{...rolledActor,supplies:{...rolledActor.supplies,Shuriken:Number(rolledActor.supplies.Shuriken||0)+1}}:rolledActor,actualAction);
  if(coating){actualAction={...actualAction,toxinAttemptCommitted:true,toxinDelivery:{...coating}};rolledActor={...rolledActor,toxinCoating:null};state=replaceActor(state,rolledActor);if(actualAction.puppetCommand){state={...state,combatants:state.combatants.map(a=>a.kind==='puppet'&&a.ownerId===rolledActor.id?{...a,moduleCoatings:Object.fromEntries(Object.entries(a.moduleCoatings||{}).filter(([k])=>k!==coating.carrier))}:a)};rolledActor={...rolledActor,puppetState:{...rolledActor.puppetState,modulePayload:Object.fromEntries(Object.entries(rolledActor.puppetState.modulePayload||{}).filter(([k])=>k!==coating.carrier))}};state=replaceActor(state,rolledActor);}}
  rolledActor={...rolledActor};actualAction=commitStealthAction(rolledActor,actualAction);state=replaceActor(state,rolledActor);
  state={...state,combatants:breakQuietPreparations(state.combatants,rolledActor,actualAction)};
  state={...state,combatants:structuredClone(state.combatants)};clearPackGuard(state.combatants,rolledActor.id);rolledActor=state.combatants.find(a=>a.id===rolledActor.id);
  if(rolledActor.braceCommandGuard){rolledActor={...rolledActor,guarding:false,guardSource:null,braceCommandGuard:false};state=replaceActor(state,rolledActor);}
  let after;
  if (cast.delaySteps > 0) {
    after = startCast(state, rolledActor, actualAction, actualTargetId, impulse);
  } else if (actualAction.proficiencyFailureApplied) {
    after = failImmediateJutsu(state, rolledActor, actualAction, impulse);
  } else {
    after = resolveAllySingle(state, rolledActor, actualAction, actualTargetId);
    if (impulse) {
      if (actualAction.id === 'guard') {
        const guarded = after.combatants.find(member => member.id === rolledActor.id);
        after = replaceActor(after, { ...guarded, deliberateGuard: false });
      }
      const newLogs = appendedLogs(state.log || [], after.log || []);
      after = {
        ...after,
        log: [...(state.log || []), `${rolledActor.name} acts on instinct instead of following the original command.`, ...newLogs].slice(-18),
        lastImpulse: rolledActor.name
      };
    }
    if (actualAction.proficiencySpikeApplied) {
      after = {
        ...after,
        log: [...(after.log || []), `${rolledActor.name}'s chakra control wavers while forming ${actualAction.label}; the technique costs extra chakra.`].slice(-18)
      };
    }
  }

  after=replaceActor(after,startCooldown(after.combatants.find(a=>a.id===actor.id),actualAction));
  state = finishTimelineStep(state, after);
  return advanceEnemies(state);
}

export function playerRetrieveStorage(inputState,itemId,{quick=false}={}){
 if(hasCombinationHold(inputState,inputState.order?.[inputState.turnIndex]))return inputState;
 let state=normalizeTimeline(inputState),actor=getCurrentActor(state);
 if(!actor||actor.side!=='ally'||actor.casting||state.winner||waterPrisonActionBlocked(actor))return inputState;
 // Validate before processing turn effects; a rejected click cannot advance time.
 if(!retrieveSealedItem(state,actor.id,itemId,{quick}))return inputState;
 state=processMedicalStart(state,actor);actor=state.combatants.find(a=>a.id===actor.id);
 if(actor.hp<=0)return advanceEnemies({...state,turnIndex:state.turnIndex+1});
 if(needsLockCheck(actor)){const turn=actor.conditionTurn||0;state=advanceEnemies(state);const next=getCurrentActor(state);if(!next||next.id!==actor.id||(next.conditionTurn||0)!==turn)return state;actor=next;}
 const after=retrieveSealedItem(state,actor.id,itemId,{quick});if(!after)return state;
 return quick?after:completeManualTurn(state,{...after,turnIndex:state.turnIndex+1});
}

export function playerUseItem(inputState, itemId, targetId) {
  if(hasCombinationHold(inputState,inputState.order?.[inputState.turnIndex]))return inputState;
  let state = normalizeTimeline(inputState);
  let actor = getCurrentActor(state);
  if (!actor || actor.side !== 'ally' || actor.casting) return state;
  if(waterPrisonActionBlocked(actor))return inputState;
  if(isChartedBattlefield(state)&&!getItemPreview(state,actor.id,itemId,targetId))return inputState;
  state=processMedicalStart(state,actor);actor=state.combatants.find(a=>a.id===actor.id);
  if(actor.hp<=0)return advanceEnemies({...state,turnIndex:state.turnIndex+1});
  if(needsLockCheck(actor)){const turn=actor.conditionTurn||0;state=advanceEnemies(state);const next=getCurrentActor(state);if(!next||next.id!==actor.id||(next.conditionTurn||0)!==turn)return state;actor=next;}

  const tempState = { ...state, order: [actor.id, actor.id], turnIndex: 0, winner: null };
  const result = base.playerUseItem(tempState, itemId, targetId);
  const combatants = mergeTempCombatants(state, result);
  const after = {
    ...result,
    combatants,
    winner: winnerFor(state, combatants),
    order: state.order,
    turnIndex: state.turnIndex + 1,
    round: state.round
  };
  state = finishTimelineStep(state, after);
  return advanceEnemies(state);
}

function attachHandSignSpeed(state) {
  return {
    ...state,
    combatants: state.combatants.map(actor => ({
      ...actor,
      handSignSpeed: handSignSpeedForActor(actor),
      casting: actor.casting || null,
      reservedChakra: actor.reservedChakra || 0
    }))
  };
}

export function createCombat(run) {
  const created = attachHandSignSpeed(decorateCombatStateWithProficiency(base.createCombat(run)));
  const order = rebuildOrder(created.combatants);
  return resolveSensoryEvents(normalizeTimeline(initializeGauge({ ...created, comboKnowledge:structuredClone(run.comboKnowledge||{}),pairChemistry:{...run.pairChemistry}, order, turnIndex: 0, round: 1, winner: null })));
}

export function restartCombat(run) {
  return advanceEnemies(createCombat(run));
}


export function playerQuickSwap(inputState,itemId){
 if(hasCombinationHold(inputState,inputState.order?.[inputState.turnIndex]))return inputState;
 if(!swapReadyWeapon(inputState,itemId))return inputState;
 let state=normalizeTimeline(inputState),actor=getCurrentActor(state);
 if(waterPrisonActionBlocked(actor))return inputState;
 if(!swapReadyWeapon(state,itemId))return inputState;
 state=processMedicalStart(state,actor);actor=state.combatants.find(a=>a.id===actor.id);
 if(actor.hp<=0)return advanceEnemies({...state,turnIndex:state.turnIndex+1});
 if(needsLockCheck(actor)){const turn=actor.conditionTurn||0;state=advanceEnemies(state);const next=getCurrentActor(state);if(!next||next.id!==actor.id||(next.conditionTurn||0)!==turn)return state;}
 return swapReadyWeapon(state,itemId)||state;
}
import {cinderBand,detonationTarget,cinderReason,knownMineOnPath} from './cinderMines.js';
import {fireBoundaryChoice} from './fireWall.js';
import {clearPackGuard} from './dogAdvanced.js';
import {actFirestorm,updateFirestorms,abandonFirestorm,firestormReserved} from './firestormCombat.js';
import {runFirestormAI} from './firestormAI.js';
import {activeElementalTerrain,exposeElementalTerrain,terrainChoice,staticFieldBand,staticFieldPlan,staticFieldReason} from './elementalTerrain.js';
import {lightningConductive} from './canonicalLightning.js';
import {FOLLOWUP_RECIPES,commitTerrainFollowup,settleTerrainFollowup,terrainFollowupClock} from './terrainFollowups.js';
import {describeTerrainFollowupEnd} from './terrainFollowupOutcome.js';
import {chooseTerrainFollowup} from './terrainFollowupAI.js';
import {activeQueuedFusion,actQueuedFusion,abandonQueuedFusion,reconcileQueuedFusions} from './queuedFusions.js';
import {chooseQueuedFusionIntent} from './queuedFusionAI.js';
import {exposeSteamZones} from './queuedFusionEffects.js';

function hasCombinationHold(state, actorId) {
  return firestormReserved(state, actorId) || !!activeQueuedFusion(state, actorId);
}
